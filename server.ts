import express from 'express';
import http from 'http';
import crypto from 'crypto';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import { fileURLToPath } from 'url';
import { RoomState, SocketMessage, Nation, GameAction } from './src/types/game';
import { createInitialRoom, applyGameAction, logEvent } from './src/utils/gameLogic';
import { PREBUILT_DECKS } from './src/data/decks';
import { CARD_DATABASE } from './src/data/cards';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const rawPort = process.env.PORT;
const portBlockedByNginx = Boolean(process.env.NGINX_PORT && rawPort === process.env.NGINX_PORT);
const PORT = Number((!portBlockedByNginx && rawPort) || process.env.DEFAULT_APP_PORT || 3000);
const server = http.createServer(app);
const wss = new WebSocketServer({
  server,
  path: '/ws',
  maxPayload: 4 * 1024 * 1024,
});

app.use(express.json({ limit: '4mb' }));

interface CustomDeckPayload {
  rideDeckCardIds: string[];
  mainDeckCardIds: string[];
  gDeckCardIds?: string[];
  crestCardIds?: string[];
  markerCardIds?: string[];
  tokenCardIds?: string[];
}

interface StoredPlayerDeck {
  playerName: string;
  deckId: string;
  deckName: string;
  nation: Nation;
  customDeckData?: CustomDeckPayload;
}

interface ActiveRoom {
  state: RoomState;
  stateVersion: number;
  clients: Map<string, WebSocket>; // playerId -> ws
  httpLastSeen: Map<string, number>; // playerId -> timestamp (HTTP polling fallback)
  reconnectTokens: Map<string, string>; // playerId -> secret token
  playerDecks: Map<string, StoredPlayerDeck>; // playerId -> deck metadata
  hostOrder: string[]; // [p1Id, p2Id]
  createdAt: number;
  rematchVotes: Set<string>;
  disconnectTimers: Map<string, ReturnType<typeof setTimeout>>;
  endTurnTimer?: ReturnType<typeof setTimeout>;
  checkRevealTimer?: ReturnType<typeof setTimeout>;
  checkRevealId?: string;
}

interface AliveWebSocket extends WebSocket {
  isAlive?: boolean;
}

const rooms = new Map<string, ActiveRoom>();

const RECONNECT_GRACE_MS = 35000;
const WAITING_DISCONNECT_GRACE_MS = 45000;
const HTTP_CLIENT_ACTIVE_WINDOW_MS = 12000;
const CHECK_REVEAL_FALLBACK_MS = 5600;

function sanitizePlayerName(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 24);
  return cleaned || fallback;
}

function sanitizeRoomCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 12);
}

function sanitizeChatText(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, 300);
}

function sanitizeDeckName(raw: unknown, deckId: string): string {
  if (typeof raw === 'string' && raw.trim()) {
    return raw.trim().slice(0, 60);
  }
  const prebuilt = PREBUILT_DECKS.find((d) => d.id === deckId);
  return prebuilt?.name || 'Custom Deck';
}

function resolveDeckNation(deckId: string, customDeckData?: CustomDeckPayload): Nation {
  if (customDeckData?.rideDeckCardIds?.length) {
    for (let i = customDeckData.rideDeckCardIds.length - 1; i >= 0; i--) {
      const card = CARD_DATABASE[customDeckData.rideDeckCardIds[i]];
      if (card && card.nation && card.nation !== 'None') {
        return card.nation;
      }
    }
  }
  if (customDeckData?.mainDeckCardIds?.length) {
    for (const id of customDeckData.mainDeckCardIds) {
      const card = CARD_DATABASE[id];
      if (card && card.nation && card.nation !== 'None') {
        return card.nation;
      }
    }
  }
  const prebuilt = PREBUILT_DECKS.find((d) => d.id === deckId);
  return prebuilt?.nation || 'Dragon Empire';
}

function generateReconnectToken(): string {
  return crypto.randomBytes(16).toString('hex');
}

function sendJson(ws: WebSocket | undefined, msg: SocketMessage): void {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

function isPlayerConnected(room: ActiveRoom, playerId: string, now = Date.now()): boolean {
  const ws = room.clients.get(playerId);
  if (ws && ws.readyState === WebSocket.OPEN) return true;
  const lastHttp = room.httpLastSeen.get(playerId);
  return Boolean(lastHttp && now - lastHttp < HTTP_CLIENT_ACTIVE_WINDOW_MS);
}

function countConnectedPlayers(room: ActiveRoom): number {
  const ids = new Set<string>([
    ...room.clients.keys(),
    ...room.httpLastSeen.keys(),
  ]);
  let count = 0;
  const now = Date.now();
  ids.forEach((id) => {
    if (isPlayerConnected(room, id, now)) count++;
  });
  return count;
}

function broadcastRoomState(room: ActiveRoom): void {
  room.stateVersion += 1;
  const payload = JSON.stringify({ type: 'ROOM_STATE', payload: room.state });
  room.clients.forEach((clientWs) => {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(payload);
    }
  });
}

function clearRoomTimers(room: ActiveRoom): void {
  if (room.endTurnTimer) {
    clearTimeout(room.endTurnTimer);
    room.endTurnTimer = undefined;
  }
  if (room.checkRevealTimer) {
    clearTimeout(room.checkRevealTimer);
    room.checkRevealTimer = undefined;
    room.checkRevealId = undefined;
  }
  room.disconnectTimers.forEach((t) => clearTimeout(t));
  room.disconnectTimers.clear();
}

function scheduleEndPhaseCompletion(roomCode: string, room: ActiveRoom): void {
  if (room.endTurnTimer) {
    clearTimeout(room.endTurnTimer);
    room.endTurnTimer = undefined;
  }
  if (room.state.status !== 'PLAYING' || room.state.phase !== 'END') return;

  const delay = room.state.endPhaseFreezeUntil
    ? Math.max(0, Math.min(1500, room.state.endPhaseFreezeUntil - Date.now()))
    : 1500;

  room.endTurnTimer = setTimeout(() => {
    const activeRoom = rooms.get(roomCode);
    if (!activeRoom) return;
    activeRoom.endTurnTimer = undefined;
    if (activeRoom.state.status !== 'PLAYING' || activeRoom.state.phase !== 'END') return;
    try {
      activeRoom.state = applyGameAction(
        activeRoom.state,
        activeRoom.state.activePlayerId,
        { type: 'COMPLETE_END_TURN' }
      );
      broadcastRoomState(activeRoom);
      scheduleCheckRevealFallback(roomCode, activeRoom);
    } catch (err) {
      console.error('COMPLETE_END_TURN error:', err);
    }
  }, delay);
}

function scheduleCheckRevealFallback(roomCode: string, room: ActiveRoom): void {
  const pending = room.state.pendingCheckReveal;
  if (!pending) {
    if (room.checkRevealTimer) {
      clearTimeout(room.checkRevealTimer);
      room.checkRevealTimer = undefined;
      room.checkRevealId = undefined;
    }
    return;
  }

  if (room.checkRevealId === pending.id && room.checkRevealTimer) {
    return;
  }

  if (room.checkRevealTimer) {
    clearTimeout(room.checkRevealTimer);
    room.checkRevealTimer = undefined;
  }

  const targetRevealId = pending.id;
  const targetPlayerId = pending.playerId;
  room.checkRevealId = targetRevealId;

  room.checkRevealTimer = setTimeout(() => {
    const activeRoom = rooms.get(roomCode);
    if (!activeRoom) return;
    activeRoom.checkRevealTimer = undefined;
    activeRoom.checkRevealId = undefined;
    if (activeRoom.state.pendingCheckReveal?.id !== targetRevealId) return;
    try {
      activeRoom.state = applyGameAction(activeRoom.state, targetPlayerId, {
        type: 'COMPLETE_CHECK_REVEAL',
        revealId: targetRevealId,
      });
      broadcastRoomState(activeRoom);
      scheduleEndPhaseCompletion(roomCode, activeRoom);
      scheduleCheckRevealFallback(roomCode, activeRoom);
    } catch (err) {
      console.error('COMPLETE_CHECK_REVEAL fallback error:', err);
    }
  }, CHECK_REVEAL_FALLBACK_MS);
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 20; attempt++) {
    let code = 'VG-';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    if (!rooms.has(code)) return code;
  }
  return `VG-${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

function cleanupRoomIfEmpty(roomCode: string, room: ActiveRoom): void {
  if (
    room.clients.size === 0 &&
    room.httpLastSeen.size === 0 &&
    room.disconnectTimers.size === 0
  ) {
    clearRoomTimers(room);
    rooms.delete(roomCode);
  }
}

function markPlayerActiveHttp(room: ActiveRoom, playerId: string): void {
  room.httpLastSeen.set(playerId, Date.now());
  const pendingTimer = room.disconnectTimers.get(playerId);
  if (pendingTimer) {
    clearTimeout(pendingTimer);
    room.disconnectTimers.delete(playerId);
  }
  const prevDisconnected = room.state.disconnectedPlayerIds || [];
  if (prevDisconnected.includes(playerId)) {
    room.state.disconnectedPlayerIds = prevDisconnected.filter((id) => id !== playerId);
    const pName = room.state.players[playerId]?.name || 'ผู้เล่น';
    room.state.logs = logEvent(
      room.state.logs,
      'system',
      'System',
      `${pName} กลับเข้าสู่ห้องแข่งขันแล้ว`,
      'PHASE'
    );
    broadcastRoomState(room);
  }
}

function handlePlayerLeaveOrDrop(
  roomCode: string,
  playerId: string,
  treatAsExplicitLeave: boolean
): void {
  const room = rooms.get(roomCode);
  if (!room) return;

  if (treatAsExplicitLeave) {
    const existingTimer = room.disconnectTimers.get(playerId);
    if (existingTimer) {
      clearTimeout(existingTimer);
      room.disconnectTimers.delete(playerId);
    }
    room.httpLastSeen.delete(playerId);
    room.reconnectTokens.delete(playerId);
    room.rematchVotes.delete(playerId);

    if (room.state.status === 'WAITING') {
      clearRoomTimers(room);
      rooms.delete(roomCode);
      return;
    }

    const otherId = room.state.playerOrder.find((id) => id !== playerId);
    const leavingPlayer = room.state.players[playerId];
    const disconnectedSet = new Set(room.state.disconnectedPlayerIds || []);
    disconnectedSet.add(playerId);
    room.state.disconnectedPlayerIds = Array.from(disconnectedSet);
    room.state.rematchRequestedBy = Array.from(room.rematchVotes);

    if (
      (room.state.status === 'MULLIGAN' || room.state.status === 'PLAYING') &&
      otherId &&
      room.state.players[otherId]
    ) {
      room.state.status = 'FINISHED';
      room.state.winnerPlayerId = otherId;
      room.state.winReason = `${leavingPlayer?.name || 'คู่ต่อสู้'} ออกจากห้องแข่งขัน`;
      room.state.logs = logEvent(
        room.state.logs,
        'system',
        'System',
        `${leavingPlayer?.name || 'คู่ต่อสู้'} ออกจากห้องแข่งขัน — ${room.state.players[otherId].name} เป็นฝ่ายชนะ!`,
        'PHASE'
      );
    } else if (leavingPlayer) {
      room.state.logs = logEvent(
        room.state.logs,
        'system',
        'System',
        `${leavingPlayer.name} ออกจากห้องแล้ว`,
        'PHASE'
      );
    }

    broadcastRoomState(room);
    if (countConnectedPlayers(room) === 0 && room.clients.size === 0 && room.httpLastSeen.size === 0) {
      clearRoomTimers(room);
      rooms.delete(roomCode);
    }
    return;
  }

  // Unexpected drop -> grace period to rejoin (WS or HTTP)
  if (room.state.status === 'WAITING') {
    const existingTimer = room.disconnectTimers.get(playerId);
    if (existingTimer) clearTimeout(existingTimer);
    const timer = setTimeout(() => {
      const latestRoom = rooms.get(roomCode);
      if (!latestRoom) return;
      latestRoom.disconnectTimers.delete(playerId);
      if (!isPlayerConnected(latestRoom, playerId) && latestRoom.state.status === 'WAITING') {
        latestRoom.httpLastSeen.delete(playerId);
        clearRoomTimers(latestRoom);
        rooms.delete(roomCode);
      }
    }, WAITING_DISCONNECT_GRACE_MS);
    room.disconnectTimers.set(playerId, timer);
    return;
  }

  const disconnectedSet = new Set(room.state.disconnectedPlayerIds || []);
  disconnectedSet.add(playerId);
  room.state.disconnectedPlayerIds = Array.from(disconnectedSet);
  const playerName = room.state.players[playerId]?.name || 'ผู้เล่น';

  if (countConnectedPlayers(room) > 0) {
    room.state.logs = logEvent(
      room.state.logs,
      'system',
      'System',
      `${playerName} ขาดการเชื่อมต่อชั่วคราว (กำลังรอเชื่อมต่อใหม่...)`,
      'PHASE'
    );
    broadcastRoomState(room);
  }

  const existingTimer = room.disconnectTimers.get(playerId);
  if (existingTimer) clearTimeout(existingTimer);

  const timer = setTimeout(() => {
    const latestRoom = rooms.get(roomCode);
    if (!latestRoom) return;
    latestRoom.disconnectTimers.delete(playerId);
    if (isPlayerConnected(latestRoom, playerId)) return;

    latestRoom.httpLastSeen.delete(playerId);
    const otherId = latestRoom.state.playerOrder.find((id) => id !== playerId);
    if (
      (latestRoom.state.status === 'MULLIGAN' || latestRoom.state.status === 'PLAYING') &&
      otherId &&
      latestRoom.state.players[otherId]
    ) {
      latestRoom.state.status = 'FINISHED';
      latestRoom.state.winnerPlayerId = otherId;
      latestRoom.state.winReason = `${playerName} ขาดการเชื่อมต่อเกินกำหนด`;
      latestRoom.state.logs = logEvent(
        latestRoom.state.logs,
        'system',
        'System',
        `${playerName} ไม่ได้เชื่อมต่อกลับมาในเวลาที่กำหนด — ${latestRoom.state.players[otherId].name} เป็นฝ่ายชนะ!`,
        'PHASE'
      );
      broadcastRoomState(latestRoom);
    }

    cleanupRoomIfEmpty(roomCode, latestRoom);
  }, RECONNECT_GRACE_MS);

  room.disconnectTimers.set(playerId, timer);
}

function createNewRoomSession(
  payload: any,
  ws?: WebSocket
): { playerId: string; roomCode: string; reconnectToken: string; state: RoomState } {
  const playerName = sanitizePlayerName(payload?.playerName, 'Player 1');
  const deckId =
    typeof payload?.deckId === 'string' && payload.deckId.trim()
      ? payload.deckId.trim()
      : 'deck-valstrax';
  const customDeckData = payload?.customDeckData;
  const deckName = sanitizeDeckName(payload?.deckName, deckId);
  const nation = resolveDeckNation(deckId, customDeckData);

  const roomCode = generateRoomCode();
  const roomId = `room-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const playerId = `player-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const reconnectToken = generateReconnectToken();

  const roomState: RoomState = {
    roomId,
    roomCode,
    status: 'WAITING',
    currentTurn: 1,
    activePlayerId: playerId,
    firstPlayerId: playerId,
    phase: 'STAND_DRAW',
    players: {
      [playerId]: {
        id: playerId,
        name: playerName,
        nation,
        deck: [],
        rideDeck: [],
        hand: [],
        vanguard: null,
        soul: [],
        rearguards: {
          RC_FRONT_LEFT: null,
          RC_FRONT_RIGHT: null,
          RC_BACK_LEFT: null,
          RC_BACK_CENTER: null,
          RC_BACK_RIGHT: null,
        },
        damage: [],
        drop: [],
        guardianZone: [],
        orderZone: [],
        triggerZone: null,
        bindZone: [],
        removedFromGameZone: [],
        personaRideActive: false,
        finalRushActive: false,
        hasRiddenThisTurn: false,
      },
    },
    playerOrder: [playerId],
    currentAttack: null,
    activeTrigger: null,
    rematchRequestedBy: [],
    disconnectedPlayerIds: [],
    logs: [
      {
        id: `log-${Date.now()}`,
        timestamp: Date.now(),
        playerId: 'system',
        playerName: 'System',
        message: `สร้างห้อง ${roomCode} แล้ว กำลังรอคู่ต่อสู้เข้าร่วม...`,
        type: 'PHASE',
      },
    ],
    mulliganDone: {
      [playerId]: false,
    },
  };

  const clients = new Map<string, WebSocket>();
  const httpLastSeen = new Map<string, number>();
  if (ws) {
    clients.set(playerId, ws);
  } else {
    httpLastSeen.set(playerId, Date.now());
  }

  const reconnectTokens = new Map<string, string>();
  reconnectTokens.set(playerId, reconnectToken);
  const playerDecks = new Map<string, StoredPlayerDeck>();
  playerDecks.set(playerId, {
    playerName,
    deckId,
    deckName,
    nation,
    customDeckData,
  });

  rooms.set(roomCode, {
    state: roomState,
    stateVersion: 1,
    clients,
    httpLastSeen,
    reconnectTokens,
    playerDecks,
    hostOrder: [playerId],
    createdAt: Date.now(),
    rematchVotes: new Set(),
    disconnectTimers: new Map(),
  });

  return { playerId, roomCode, reconnectToken, state: roomState };
}

function joinExistingRoomSession(
  payload: any,
  ws?: WebSocket
):
  | { ok: true; playerId: string; roomCode: string; reconnectToken: string; room: ActiveRoom }
  | { ok: false; message: string } {
  const normalizedCode = sanitizeRoomCode(payload?.roomCode);
  const room = rooms.get(normalizedCode);

  if (!room) {
    return { ok: false, message: `ไม่พบห้องรหัส "${normalizedCode}" กรุณาตรวจสอบรหัสห้องอีกครั้ง` };
  }

  if (room.state.status !== 'WAITING' || room.state.playerOrder.length >= 2) {
    return { ok: false, message: `ห้อง "${normalizedCode}" มีผู้เล่นครบ 2 คนหรือเริ่มเกมไปแล้ว` };
  }

  const p1Id = room.hostOrder[0];
  const p1Deck = room.playerDecks.get(p1Id);
  if (!p1Deck) {
    return { ok: false, message: `ข้อมูลห้อง "${normalizedCode}" ไม่สมบูรณ์` };
  }

  const p2Id = `player-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const p2Name = sanitizePlayerName(payload?.playerName, 'Player 2');
  const p2DeckId =
    typeof payload?.deckId === 'string' && payload.deckId.trim()
      ? payload.deckId.trim()
      : 'deck-dark-states';
  const p2CustomDeck = payload?.customDeckData;
  const p2DeckName = sanitizeDeckName(payload?.deckName, p2DeckId);
  const p2Nation = resolveDeckNation(p2DeckId, p2CustomDeck);
  const p2Token = generateReconnectToken();

  room.playerDecks.set(p2Id, {
    playerName: p2Name,
    deckId: p2DeckId,
    deckName: p2DeckName,
    nation: p2Nation,
    customDeckData: p2CustomDeck,
  });
  room.reconnectTokens.set(p2Id, p2Token);
  room.hostOrder = [p1Id, p2Id];
  if (ws) {
    room.clients.set(p2Id, ws);
  } else {
    room.httpLastSeen.set(p2Id, Date.now());
  }

  const p1DisconnectTimer = room.disconnectTimers.get(p1Id);
  if (p1DisconnectTimer) {
    clearTimeout(p1DisconnectTimer);
    room.disconnectTimers.delete(p1Id);
  }

  const initializedState = createInitialRoom(
    room.state.roomId,
    normalizedCode,
    p1Id,
    p1Deck.playerName,
    p1Deck.deckId,
    p2Id,
    p2Name,
    p2DeckId,
    p1Deck.customDeckData,
    p2CustomDeck
  );
  initializedState.rematchRequestedBy = [];
  initializedState.disconnectedPlayerIds = [];

  room.state = initializedState;
  room.rematchVotes.clear();

  return {
    ok: true,
    playerId: p2Id,
    roomCode: normalizedCode,
    reconnectToken: p2Token,
    room,
  };
}

function handleRoomRematchRequest(
  roomCode: string,
  room: ActiveRoom,
  playerId: string
): { ok: true; state: RoomState } | { ok: false; message: string } {
  if (room.state.status !== 'FINISHED') {
    return { ok: false, message: 'เกมยังไม่จบ ไม่สามารถ Rematch ได้' };
  }
  if (!room.state.players[playerId]) {
    return { ok: false, message: 'ไม่พบข้อมูลผู้เล่นในห้อง' };
  }

  const [p1Id, p2Id] = room.hostOrder;
  if (!p1Id || !p2Id || !isPlayerConnected(room, p1Id) || !isPlayerConnected(room, p2Id)) {
    return { ok: false, message: 'คู่ต่อสู้ออกจากห้องไปแล้ว ไม่สามารถ Rematch ได้' };
  }

  room.rematchVotes.add(playerId);
  room.state.rematchRequestedBy = Array.from(room.rematchVotes);

  if (room.rematchVotes.size >= 2) {
    const p1Deck = room.playerDecks.get(p1Id);
    const p2Deck = room.playerDecks.get(p2Id);
    if (!p1Deck || !p2Deck) {
      return { ok: false, message: 'ข้อมูลเด็คไม่สมบูรณ์' };
    }

    clearRoomTimers(room);
    room.rematchVotes.clear();

    const nextRoomId = `room-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const rematchState = createInitialRoom(
      nextRoomId,
      roomCode,
      p1Id,
      p1Deck.playerName,
      p1Deck.deckId,
      p2Id,
      p2Deck.playerName,
      p2Deck.deckId,
      p1Deck.customDeckData,
      p2Deck.customDeckData
    );
    rematchState.rematchRequestedBy = [];
    rematchState.disconnectedPlayerIds = [];
    rematchState.logs = logEvent(
      rematchState.logs,
      'system',
      'System',
      '🔥 ทั้งสองฝ่ายตอบรับ Rematch! เริ่มเกมใหม่ทันที!',
      'PHASE'
    );
    room.state = rematchState;
    broadcastRoomState(room);
  } else {
    const requesterName = room.state.players[playerId]?.name || 'ผู้เล่น';
    room.state.logs = logEvent(
      room.state.logs,
      playerId,
      requesterName,
      'ขอท้าดวลใหม่ (Rematch)! กำลังรอคู่ต่อสู้ตอบรับ...',
      'PHASE'
    );
    broadcastRoomState(room);
  }

  return { ok: true, state: room.state };
}

// Keep WebSocket connections alive behind proxies (Cloud Run / nginx)
const heartbeatInterval = setInterval(() => {
  wss.clients.forEach((client) => {
    const aliveClient = client as AliveWebSocket;
    if (aliveClient.isAlive === false) {
      aliveClient.terminate();
      return;
    }
    aliveClient.isAlive = false;
    aliveClient.ping();
  });

  // Also check stale HTTP-polling clients that have no open WebSocket
  const now = Date.now();
  rooms.forEach((room, roomCode) => {
    room.httpLastSeen.forEach((lastSeen, pid) => {
      if (room.clients.has(pid)) return;
      const staleLimit =
        room.state.status === 'WAITING' ? WAITING_DISCONNECT_GRACE_MS : HTTP_CLIENT_ACTIVE_WINDOW_MS;
      if (now - lastSeen > staleLimit && !room.disconnectTimers.has(pid)) {
        room.httpLastSeen.delete(pid);
        handlePlayerLeaveOrDrop(roomCode, pid, false);
      }
    });
  });
}, 10000);

wss.on('close', () => {
  clearInterval(heartbeatInterval);
});

wss.on('connection', (rawWs: WebSocket) => {
  const ws = rawWs as AliveWebSocket;
  ws.isAlive = true;
  ws.on('pong', () => {
    ws.isAlive = true;
  });

  let boundPlayerId: string | null = null;
  let boundRoomCode: string | null = null;

  const detachCurrentSocket = (treatAsExplicitLeave: boolean) => {
    if (!boundRoomCode || !boundPlayerId) return;
    const roomCode = boundRoomCode;
    const playerId = boundPlayerId;
    boundRoomCode = null;
    boundPlayerId = null;

    const room = rooms.get(roomCode);
    if (!room) return;

    if (room.clients.get(playerId) === ws) {
      room.clients.delete(playerId);
    }

    handlePlayerLeaveOrDrop(roomCode, playerId, treatAsExplicitLeave);
  };

  ws.on('message', (data: Buffer | string) => {
    try {
      const msg: SocketMessage = JSON.parse(data.toString());
      if (!msg || typeof msg.type !== 'string') return;

      if (msg.type === 'PING') {
        ws.isAlive = true;
        sendJson(ws, { type: 'PONG' });
        return;
      }

      if (msg.type === 'CREATE_ROOM') {
        if (boundRoomCode && boundPlayerId) {
          detachCurrentSocket(true);
        }

        const created = createNewRoomSession(msg.payload || {}, ws);
        boundPlayerId = created.playerId;
        boundRoomCode = created.roomCode;

        sendJson(ws, {
          type: 'SESSION_ASSIGNED',
          payload: {
            playerId: created.playerId,
            roomCode: created.roomCode,
            reconnectToken: created.reconnectToken,
          },
        });
        sendJson(ws, { type: 'ROOM_STATE', payload: created.state });
        return;
      }

      if (msg.type === 'JOIN_ROOM') {
        if (boundRoomCode && boundPlayerId) {
          detachCurrentSocket(true);
        }

        const joined = joinExistingRoomSession(msg.payload || {}, ws);
        if (!joined.ok) {
          sendJson(ws, {
            type: 'ERROR',
            payload: { message: joined.message },
          });
          return;
        }

        boundPlayerId = joined.playerId;
        boundRoomCode = joined.roomCode;

        sendJson(ws, {
          type: 'SESSION_ASSIGNED',
          payload: {
            playerId: joined.playerId,
            roomCode: joined.roomCode,
            reconnectToken: joined.reconnectToken,
          },
        });
        broadcastRoomState(joined.room);
        return;
      }

      if (msg.type === 'REJOIN_ROOM') {
        const payload = msg.payload || ({} as any);
        const normalizedCode = sanitizeRoomCode(payload.roomCode);
        const playerId = typeof payload.playerId === 'string' ? payload.playerId : '';
        const reconnectToken = typeof payload.reconnectToken === 'string' ? payload.reconnectToken : '';

        const room = rooms.get(normalizedCode);
        if (!room || !playerId || !reconnectToken) {
          sendJson(ws, {
            type: 'ROOM_CLOSED',
            payload: { message: 'ห้องแข่งขันนี้ปิดลงแล้ว' },
          });
          return;
        }

        const expectedToken = room.reconnectTokens.get(playerId);
        if (!expectedToken || expectedToken !== reconnectToken) {
          sendJson(ws, {
            type: 'ROOM_CLOSED',
            payload: { message: 'เซสชันการเชื่อมต่อหมดอายุ กรุณาเข้าห้องใหม่' },
          });
          return;
        }

        const pendingTimer = room.disconnectTimers.get(playerId);
        if (pendingTimer) {
          clearTimeout(pendingTimer);
          room.disconnectTimers.delete(playerId);
        }

        boundPlayerId = playerId;
        boundRoomCode = normalizedCode;
        room.clients.set(playerId, ws);

        const prevDisconnected = room.state.disconnectedPlayerIds || [];
        if (prevDisconnected.includes(playerId)) {
          room.state.disconnectedPlayerIds = prevDisconnected.filter((id) => id !== playerId);
          const pName = room.state.players[playerId]?.name || 'ผู้เล่น';
          room.state.logs = logEvent(
            room.state.logs,
            'system',
            'System',
            `${pName} กลับเข้าสู่ห้องแข่งขันแล้ว`,
            'PHASE'
          );
        }

        sendJson(ws, {
          type: 'SESSION_ASSIGNED',
          payload: { playerId, roomCode: normalizedCode, reconnectToken },
        });
        broadcastRoomState(room);
        return;
      }

      if (msg.type === 'LEAVE_ROOM') {
        detachCurrentSocket(true);
        return;
      }

      if (msg.type === 'PLAYER_ACTION') {
        if (!boundRoomCode || !boundPlayerId) return;
        const room = rooms.get(boundRoomCode);
        if (!room || !room.state.players[boundPlayerId]) return;

        const action = msg.payload?.action;
        if (!action || typeof action.type !== 'string') return;

        try {
          const updatedState = applyGameAction(room.state, boundPlayerId, action);
          room.state = updatedState;
          scheduleEndPhaseCompletion(boundRoomCode, room);
          scheduleCheckRevealFallback(boundRoomCode, room);
          broadcastRoomState(room);
        } catch (err) {
          console.error('PLAYER_ACTION error:', err);
          sendJson(ws, {
            type: 'ERROR',
            payload: { message: 'ไม่สามารถดำเนินการคำสั่งนี้ได้' },
          });
        }
        return;
      }

      if (msg.type === 'CHAT_MESSAGE') {
        if (!boundRoomCode || !boundPlayerId) return;
        const room = rooms.get(boundRoomCode);
        if (!room || !room.state.players[boundPlayerId]) return;

        const cleanText = sanitizeChatText(msg.payload?.text);
        if (!cleanText) return;

        const player = room.state.players[boundPlayerId];
        room.state.logs = logEvent(
          room.state.logs,
          boundPlayerId,
          player.name,
          cleanText,
          'CHAT'
        );
        broadcastRoomState(room);
        return;
      }

      if (msg.type === 'REQUEST_REMATCH') {
        if (!boundRoomCode || !boundPlayerId) return;
        const room = rooms.get(boundRoomCode);
        if (!room) return;
        const res = handleRoomRematchRequest(boundRoomCode, room, boundPlayerId);
        if (!res.ok) {
          sendJson(ws, { type: 'ERROR', payload: { message: res.message } });
        }
        return;
      }

      if (msg.type === 'CANCEL_REMATCH') {
        if (!boundRoomCode || !boundPlayerId) return;
        const room = rooms.get(boundRoomCode);
        if (!room || room.state.status !== 'FINISHED') return;
        room.rematchVotes.delete(boundPlayerId);
        room.state.rematchRequestedBy = Array.from(room.rematchVotes);
        broadcastRoomState(room);
      }
    } catch (err) {
      console.error('WebSocket message parsing error:', err);
    }
  });

  ws.on('close', () => {
    detachCurrentSocket(false);
  });
});

// Helper to authenticate HTTP multiplayer requests
function authenticateHttpRoomRequest(
  req: express.Request,
  res: express.Response
): { roomCode: string; playerId: string; room: ActiveRoom } | null {
  const roomCode = sanitizeRoomCode(req.body?.roomCode);
  const playerId = typeof req.body?.playerId === 'string' ? req.body.playerId : '';
  const reconnectToken = typeof req.body?.reconnectToken === 'string' ? req.body.reconnectToken : '';

  const room = rooms.get(roomCode);
  if (!room || !playerId || !reconnectToken) {
    res.status(404).json({ closed: true, message: 'ห้องแข่งขันนี้ปิดลงแล้ว' });
    return null;
  }

  const expectedToken = room.reconnectTokens.get(playerId);
  if (!expectedToken || expectedToken !== reconnectToken) {
    res.status(403).json({ closed: true, message: 'เซสชันการเชื่อมต่อหมดอายุ กรุณาเข้าห้องใหม่' });
    return null;
  }

  markPlayerActiveHttp(room, playerId);
  return { roomCode, playerId, room };
}

// HTTP Multiplayer Endpoints (automatic fallback when WebSocket /ws is blocked by proxy/auth)
app.post('/api/mp/create', (req, res) => {
  try {
    const created = createNewRoomSession(req.body || {});
    const room = rooms.get(created.roomCode);
    res.json({
      playerId: created.playerId,
      roomCode: created.roomCode,
      reconnectToken: created.reconnectToken,
      state: created.state,
      version: room?.stateVersion || 1,
    });
  } catch (err) {
    console.error('HTTP create room error:', err);
    res.status(500).json({ message: 'ไม่สามารถสร้างห้องออนไลน์ได้' });
  }
});

app.post('/api/mp/join', (req, res) => {
  try {
    const joined = joinExistingRoomSession(req.body || {});
    if (!joined.ok) {
      res.status(400).json({ message: joined.message });
      return;
    }
    broadcastRoomState(joined.room);
    res.json({
      playerId: joined.playerId,
      roomCode: joined.roomCode,
      reconnectToken: joined.reconnectToken,
      state: joined.room.state,
      version: joined.room.stateVersion,
    });
  } catch (err) {
    console.error('HTTP join room error:', err);
    res.status(500).json({ message: 'ไม่สามารถเข้าร่วมห้องออนไลน์ได้' });
  }
});

app.post('/api/mp/poll', (req, res) => {
  const auth = authenticateHttpRoomRequest(req, res);
  if (!auth) return;
  const knownVersion = typeof req.body?.version === 'number' ? req.body.version : -1;
  if (knownVersion === auth.room.stateVersion) {
    res.json({ unchanged: true, version: auth.room.stateVersion });
    return;
  }
  res.json({
    unchanged: false,
    version: auth.room.stateVersion,
    state: auth.room.state,
  });
});

app.post('/api/mp/action', (req, res) => {
  const auth = authenticateHttpRoomRequest(req, res);
  if (!auth) return;
  const { roomCode, playerId, room } = auth;
  if (!room.state.players[playerId]) {
    res.status(400).json({ message: 'ไม่พบข้อมูลผู้เล่นในห้อง' });
    return;
  }
  const action = req.body?.action as GameAction | undefined;
  if (!action || typeof action.type !== 'string') {
    res.status(400).json({ message: 'คำสั่งไม่ถูกต้อง' });
    return;
  }

  try {
    const updatedState = applyGameAction(room.state, playerId, action);
    room.state = updatedState;
    scheduleEndPhaseCompletion(roomCode, room);
    scheduleCheckRevealFallback(roomCode, room);
    broadcastRoomState(room);
    res.json({ state: room.state, version: room.stateVersion });
  } catch (err) {
    console.error('HTTP PLAYER_ACTION error:', err);
    res.status(400).json({ message: 'ไม่สามารถดำเนินการคำสั่งนี้ได้' });
  }
});

app.post('/api/mp/chat', (req, res) => {
  const auth = authenticateHttpRoomRequest(req, res);
  if (!auth) return;
  const { playerId, room } = auth;
  const player = room.state.players[playerId];
  if (!player) {
    res.status(400).json({ message: 'ไม่พบข้อมูลผู้เล่น' });
    return;
  }
  const cleanText = sanitizeChatText(req.body?.text);
  if (!cleanText) {
    res.json({ state: room.state, version: room.stateVersion });
    return;
  }
  room.state.logs = logEvent(room.state.logs, playerId, player.name, cleanText, 'CHAT');
  broadcastRoomState(room);
  res.json({ state: room.state, version: room.stateVersion });
});

app.post('/api/mp/rematch', (req, res) => {
  const auth = authenticateHttpRoomRequest(req, res);
  if (!auth) return;
  const result = handleRoomRematchRequest(auth.roomCode, auth.room, auth.playerId);
  if (!result.ok) {
    res.status(400).json({ message: result.message });
    return;
  }
  res.json({ state: result.state, version: auth.room.stateVersion });
});

app.post('/api/mp/cancel-rematch', (req, res) => {
  const auth = authenticateHttpRoomRequest(req, res);
  if (!auth) return;
  if (auth.room.state.status !== 'FINISHED') {
    res.json({ state: auth.room.state, version: auth.room.stateVersion });
    return;
  }
  auth.room.rematchVotes.delete(auth.playerId);
  auth.room.state.rematchRequestedBy = Array.from(auth.room.rematchVotes);
  broadcastRoomState(auth.room);
  res.json({ state: auth.room.state, version: auth.room.stateVersion });
});

app.post('/api/mp/leave', (req, res) => {
  const auth = authenticateHttpRoomRequest(req, res);
  if (!auth) return;
  handlePlayerLeaveOrDrop(auth.roomCode, auth.playerId, true);
  res.json({ ok: true });
});

// REST Endpoints
app.get('/api/rooms', (req, res) => {
  const publicRooms = Array.from(rooms.values())
    .filter((r) => r.state.status === 'WAITING' && r.state.playerOrder.length < 2)
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((r) => {
      const hostId = r.hostOrder[0];
      const hostDeck = hostId ? r.playerDecks.get(hostId) : undefined;
      const hostPlayer = hostId ? r.state.players[hostId] : undefined;
      return {
        roomCode: r.state.roomCode,
        hostName: hostPlayer?.name || hostDeck?.playerName || 'Unknown',
        nation: hostDeck?.nation || hostPlayer?.nation || 'Dragon Empire',
        deckName: hostDeck?.deckName || 'Custom Deck',
        createdAt: r.createdAt,
      };
    });
  res.json({ rooms: publicRooms });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', activeRooms: rooms.size, websocket: true, httpFallback: true });
});

// Vite middleware in dev or static files in production
async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/') || req.path === '/ws') {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Vanguard OverDress Simulator listening on port ${PORT}`);
  });
}

startServer();
