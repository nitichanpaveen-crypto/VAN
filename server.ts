import express from 'express';
import http from 'http';
import crypto from 'crypto';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import { fileURLToPath } from 'url';
import { RoomState, SocketMessage, Nation } from './src/types/game';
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
  maxPayload: 512 * 1024,
});

app.use(express.json());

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
  clients: Map<string, WebSocket>; // playerId -> ws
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

const RECONNECT_GRACE_MS = 30000;
const WAITING_DISCONNECT_GRACE_MS = 15000;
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

function broadcastRoomState(room: ActiveRoom): void {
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
  if (room.clients.size === 0 && room.disconnectTimers.size === 0) {
    clearRoomTimers(room);
    rooms.delete(roomCode);
  }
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
}, 25000);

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

    // Only detach if this socket is still the active socket for playerId
    if (room.clients.get(playerId) === ws) {
      room.clients.delete(playerId);
    }

    if (treatAsExplicitLeave) {
      const existingTimer = room.disconnectTimers.get(playerId);
      if (existingTimer) {
        clearTimeout(existingTimer);
        room.disconnectTimers.delete(playerId);
      }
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
      if (room.clients.size === 0) {
        clearRoomTimers(room);
        rooms.delete(roomCode);
      }
      return;
    }

    // Unexpected socket drop -> allow grace period to rejoin
    if (room.state.status === 'WAITING') {
      const timer = setTimeout(() => {
        const latestRoom = rooms.get(roomCode);
        if (!latestRoom) return;
        latestRoom.disconnectTimers.delete(playerId);
        if (!latestRoom.clients.has(playerId) && latestRoom.state.status === 'WAITING') {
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

    if (room.clients.size > 0) {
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
      if (latestRoom.clients.has(playerId)) return;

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
  };

  ws.on('message', (data: Buffer | string) => {
    try {
      const msg: SocketMessage = JSON.parse(data.toString());
      if (!msg || typeof msg.type !== 'string') return;

      if (msg.type === 'CREATE_ROOM') {
        if (boundRoomCode && boundPlayerId) {
          detachCurrentSocket(true);
        }

        const payload = msg.payload || ({} as any);
        const playerName = sanitizePlayerName(payload.playerName, 'Player 1');
        const deckId = typeof payload.deckId === 'string' && payload.deckId.trim() ? payload.deckId.trim() : 'deck-valstrax';
        const customDeckData = payload.customDeckData;
        const deckName = sanitizeDeckName(payload.deckName, deckId);
        const nation = resolveDeckNation(deckId, customDeckData);

        const roomCode = generateRoomCode();
        const roomId = `room-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const playerId = `player-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const reconnectToken = generateReconnectToken();

        boundPlayerId = playerId;
        boundRoomCode = roomCode;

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
        clients.set(playerId, ws);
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
          clients,
          reconnectTokens,
          playerDecks,
          hostOrder: [playerId],
          createdAt: Date.now(),
          rematchVotes: new Set(),
          disconnectTimers: new Map(),
        });

        sendJson(ws, {
          type: 'SESSION_ASSIGNED',
          payload: { playerId, roomCode, reconnectToken },
        });
        sendJson(ws, { type: 'ROOM_STATE', payload: roomState });
        return;
      }

      if (msg.type === 'JOIN_ROOM') {
        if (boundRoomCode && boundPlayerId) {
          detachCurrentSocket(true);
        }

        const payload = msg.payload || ({} as any);
        const normalizedCode = sanitizeRoomCode(payload.roomCode);
        const room = rooms.get(normalizedCode);

        if (!room) {
          sendJson(ws, {
            type: 'ERROR',
            payload: { message: `ไม่พบห้องรหัส "${normalizedCode}" กรุณาตรวจสอบรหัสห้องอีกครั้ง` },
          });
          return;
        }

        if (room.state.status !== 'WAITING' || room.state.playerOrder.length >= 2) {
          sendJson(ws, {
            type: 'ERROR',
            payload: { message: `ห้อง "${normalizedCode}" มีผู้เล่นครบ 2 คนหรือเริ่มเกมไปแล้ว` },
          });
          return;
        }

        const p1Id = room.hostOrder[0];
        const p1Deck = room.playerDecks.get(p1Id);
        if (!p1Deck) {
          sendJson(ws, {
            type: 'ERROR',
            payload: { message: `ข้อมูลห้อง "${normalizedCode}" ไม่สมบูรณ์` },
          });
          return;
        }

        const p2Id = `player-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const p2Name = sanitizePlayerName(payload.playerName, 'Player 2');
        const p2DeckId =
          typeof payload.deckId === 'string' && payload.deckId.trim()
            ? payload.deckId.trim()
            : 'deck-dark-states';
        const p2CustomDeck = payload.customDeckData;
        const p2DeckName = sanitizeDeckName(payload.deckName, p2DeckId);
        const p2Nation = resolveDeckNation(p2DeckId, p2CustomDeck);
        const p2Token = generateReconnectToken();

        boundPlayerId = p2Id;
        boundRoomCode = normalizedCode;

        room.playerDecks.set(p2Id, {
          playerName: p2Name,
          deckId: p2DeckId,
          deckName: p2DeckName,
          nation: p2Nation,
          customDeckData: p2CustomDeck,
        });
        room.reconnectTokens.set(p2Id, p2Token);
        room.hostOrder = [p1Id, p2Id];
        room.clients.set(p2Id, ws);

        // Cancel any temporary waiting-room grace timer on P1 if P1 was briefly reconnecting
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

        sendJson(ws, {
          type: 'SESSION_ASSIGNED',
          payload: { playerId: p2Id, roomCode: normalizedCode, reconnectToken: p2Token },
        });
        broadcastRoomState(room);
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
        if (!room || room.state.status !== 'FINISHED') return;
        if (!room.state.players[boundPlayerId]) return;

        const [p1Id, p2Id] = room.hostOrder;
        if (!p1Id || !p2Id || !room.clients.has(p1Id) || !room.clients.has(p2Id)) {
          sendJson(ws, {
            type: 'ERROR',
            payload: { message: 'คู่ต่อสู้ออกจากห้องไปแล้ว ไม่สามารถ Rematch ได้' },
          });
          return;
        }

        room.rematchVotes.add(boundPlayerId);
        room.state.rematchRequestedBy = Array.from(room.rematchVotes);

        if (room.rematchVotes.size >= 2) {
          const p1Deck = room.playerDecks.get(p1Id);
          const p2Deck = room.playerDecks.get(p2Id);
          if (!p1Deck || !p2Deck) return;

          clearRoomTimers(room);
          room.rematchVotes.clear();

          const nextRoomId = `room-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          const rematchState = createInitialRoom(
            nextRoomId,
            boundRoomCode,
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
          const requesterName = room.state.players[boundPlayerId]?.name || 'ผู้เล่น';
          room.state.logs = logEvent(
            room.state.logs,
            boundPlayerId,
            requesterName,
            'ขอท้าดวลใหม่ (Rematch)! กำลังรอคู่ต่อสู้ตอบรับ...',
            'PHASE'
          );
          broadcastRoomState(room);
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
  res.json({ status: 'ok', activeRooms: rooms.size });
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
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Vanguard OverDress Simulator listening on port ${PORT}`);
  });
}

startServer();
