import { 
  RoomState, 
  PlayerField, 
  Card, 
  FieldUnit, 
  UnitZone, 
  GameAction, 
  GameLogEntry,
  AttackDeclaration,
  TriggerResolution,
  BotDifficulty,
  CostStep,
  PendingCostPrompt,
  ResolvedCostSelection,
  SimultaneousSkillEntry,
  SimultaneousSkillKind,
  HandRevealEvent,
  VisualCardEventKind,
  VisualHandSourceZone
} from '../types/game';
import { CARD_DATABASE } from '../data/cards';
import { buildDeckCards, PREBUILT_DECKS } from '../data/decks';

export function isCyberDragonName(card: Card | null | undefined): boolean {
  if (!card) return false;
  if (
    card.name.includes('ไซเบอร์ ดราก้อน') ||
    card.name.includes('ไซเบอร์ดราก้อน') ||
    card.id.startsWith('bg-cyber-nachster')
  ) {
    return true;
  }
  if (
    card.id.startsWith('gunit-heoswarog') ||
    card.name.includes('เฮออสวาร็อก') ||
    card.id.startsWith('bg-cyber-jormungandr') ||
    card.name.includes('จอร์มุงการ์ดร์') ||
    card.id.startsWith('bg-chimeratech-megafleet') ||
    card.name.includes('คิเมราเทค เมก้าฟลีต') ||
    card.id.startsWith('bg-cyber-end-dragon') ||
    card.name.includes('ไซเบอร์ เอนด์ ดราก้อน') ||
    card.id.startsWith('bg-cyber-eternity') ||
    card.name.includes('ไซเบอร์ เอเทอร์นิตี้ ดราก้อน') ||
    card.id.startsWith('bg-cyber-twin') ||
    card.name.includes('ไซเบอร์ ทวิน ดราก้อน') ||
    card.id.startsWith('gunit-chimeratech-rampage') ||
    card.name.includes('คิเมราเทค แรมเพจ')
  ) {
    return true;
  }
  return false;
}

export function hasCyberDragonClanOrName(card: Card | null | undefined): boolean {
  if (!card) return false;
  return isCyberDragonName(card) || (typeof card.race === 'string' && card.race.includes('ไซเบอร์ ดราก้อน'));
}

export function isCyberName(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.name.includes('ไซเบอร์') || isCyberDragonName(card);
}

export function hasCyberEndCrest(player: PlayerField | null | undefined): boolean {
  if (!player) return false;
  if (player.activeCrest && (player.activeCrest.id.startsWith('crest-cyber-end') || player.activeCrest.name === 'ไซเบอร์ เอนด์ ดราก้อน')) {
    return true;
  }
  if (player.activeCrests && player.activeCrests.some((c) => c.id.startsWith('crest-cyber-end') || c.name === 'ไซเบอร์ เอนด์ ดราก้อน')) {
    return true;
  }
  if (player.orderZone && player.orderZone.some((c) => c.cardType === 'CREST' && (c.id.startsWith('crest-cyber-end') || c.name === 'ไซเบอร์ เอนด์ ดราก้อน'))) {
    return true;
  }
  return false;
}

export function isAlmajestarName(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.name.includes('อัลมาเจสต้า');
}

export function isAstroeaName(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.name.includes('แอสโทรอา');
}

export function isMasquesName(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.name.includes('มาสก์ส');
}

export function isDragontreeName(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.name.includes('พฤกษามังกร');
}

export function isMaskOfHydragrum(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.id.startsWith('order-mask-of-hydragrum') || card.name === 'มาสก์•ออฟ•ฮิวดรากรัม';
}

export function isBicoMasquesCard(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.id.startsWith('ds-astroea-bico-masques') || card.name.includes('ไบโค•มาสก์ส') || card.name.includes('ไบโค มาสก์ส');
}

export function isUnicaCard(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.id.startsWith('ds-astroea-unica') || card.name.includes('แอสโทรอา=ยูนิก้า');
}

export function isHydragrumRace(card: Card | null | undefined): boolean {
  if (!card) return false;
  return typeof card.race === 'string' && card.race.includes('ฮิวดรากรัม');
}

export function isTriggerCard(card: Card | null | undefined): boolean {
  if (!card) return false;
  return Boolean(card.triggerType) || card.cardType === 'TRIGGER_UNIT';
}

export function isUnitInUnisonDress(unit: FieldUnit | null | undefined): boolean {
  return Boolean(unit?.isUnisonDressed);
}

export function isPlayerVanguardInUnisonDress(player: PlayerField | null | undefined): boolean {
  return isUnitInUnisonDress(player?.vanguard);
}

export function isLianornName(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.name.includes('เลียร์นอร์น');
}

export function isGranfiaName(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.name.includes('แกรนเฟีย');
}

export function isLianornG3Card(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.id.startsWith('sto-lianorn-g3') || card.name === 'มหาขบวนพาเหรดแห่งดอกไม้ที่บานสะพรั่ง เลียร์นอร์น';
}

export function isLianornMasquesCard(card: Card | null | undefined): boolean {
  if (!card) return false;
  return (
    card.id.startsWith('sto-lianorn-masques') ||
    card.name.includes('เลียร์นอร์น·มาสก์ส') ||
    card.name.includes('เลียร์นอร์น•มาสก์ส')
  );
}

export function isLianornVivaceCard(card: Card | null | undefined): boolean {
  if (!card) return false;
  return (
    card.id.startsWith('sto-lianorn-vivace') ||
    card.name.includes('เลียร์นอร์น·วิวาเช่') ||
    card.name.includes('เลียร์นอร์น•วิวาเช่')
  );
}

export function isPlantTokenCard(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.cardType === 'TOKEN_UNIT' || card.id.startsWith('sto-plant-token');
}

export function isElmedaCard(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.id.startsWith('sto-elmeda') || card.name === 'สัตว์อัญมณีเขียว เอลเมด้า';
}

export function isMystiarkHabitat(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.id.startsWith('sto-order-mystiark-habitat') || card.name === 'มิสทีอาร์ค·ฮาบิแทท';
}

export function isLenaTriggerCard(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.id.startsWith('sto-tr-lena') || card.name === 'สาวน้อยผู้ปลอดโปร่ง เลนา';
}

export function isAlanaTriggerCard(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.id.startsWith('sto-tr-alana') || card.name === 'สาวน้อยผู้ทะเยอทะยาน อลาน่า';
}

export function isBlessfavorOt(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.id.startsWith('sto-tr-ot-blessfavor') || card.name.includes('เบลสเฟเวอร์');
}

export function countBackRowGrade1OrLessRgs(player: PlayerField | null | undefined): number {
  if (!player) return 0;
  return (['RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).filter((z) => {
    const u = player.rearguards[z as keyof typeof player.rearguards];
    return Boolean(u && u.card.grade <= 1);
  }).length;
}

export function createPlantTokenCard(): Card {
  const base = CARD_DATABASE['sto-plant-token'] || {
    id: 'sto-plant-token',
    name: 'แพลนท์',
    grade: 0,
    power: 5000,
    shield: 0,
    critical: 1,
    nation: 'Stoicheia',
    nationFull: 'Stoicheia',
    nationThai: 'เขียว',
    cardType: 'TOKEN_UNIT',
    race: 'แพลนท์',
    skillText: '[บูสต์] (Boost)\nโทเคนยูนิต: เกรด 0 / พาวเวอร์ 5,000 / คริติคอล 1 / มีความสามารถ "บูสท์"',
    artPlaceholderGradient: 'from-emerald-600 via-teal-700 to-slate-950',
    image: '/assets/aistudio/D-PR-517TH__28Sample_29_fdfb7d53.webp',
  };
  return {
    ...base,
    id: `sto-plant-token-inst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  };
}

export function isDragontreeMarkerCard(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.cardType === 'MARKER' || card.id.startsWith('marker-dragontree');
}

export function getAvailableDragontreeMarkers(player: PlayerField | null | undefined): Card[] {
  if (!player || !player.markerDeck) return [];
  return player.markerDeck.filter((c) => isDragontreeMarkerCard(c));
}

export function getAvailablePlantTokens(player: PlayerField | null | undefined): Card[] {
  if (!player || !player.markerDeck) return [];
  return player.markerDeck.filter((c) => isPlantTokenCard(c));
}

export function disposeLeavingRcUnit(
  nextState: RoomState,
  playerId: string,
  unit: FieldUnit,
  destination: 'DROP' | 'SOUL' | 'BIND' | 'HAND' | 'DECK_BOTTOM' = 'DROP'
): boolean {
  const player = nextState.players[playerId];
  if (!player) return false;
  if (isPlantTokenCard(unit.card)) {
    // Token Units vanish from the game when leaving (RC) — return reserve slot under Ride Deck, never move to Drop/Soul/Bind/Hand/Deck
    if (!player.markerDeck) player.markerDeck = [];
    if (getAvailablePlantTokens(player).length < 10) {
      const baseToken = CARD_DATABASE['sto-plant-token'] || unit.card;
      player.markerDeck.push({ ...baseToken, id: 'sto-plant-token' });
    }
    return false;
  }
  if (unit.originalDressUnits && unit.originalDressUnits.length > 0) {
    player.drop.push(...unit.originalDressUnits);
  } else if (unit.originalDressUnit) {
    player.drop.push(unit.originalDressUnit);
  }
  if (destination === 'DROP') {
    player.drop.push(unit.card);
  } else if (destination === 'SOUL') {
    player.soul.push(unit.card);
  } else if (destination === 'BIND') {
    addToPlayerBind(player, unit.card);
  } else if (destination === 'HAND') {
    player.hand.push(unit.card);
  } else if (destination === 'DECK_BOTTOM') {
    putCardOnDeckBottom(player, unit.card, nextState, playerId);
  }
  return true;
}

export function summonPlantTokens(
  nextState: RoomState,
  playerId: string,
  zones: UnitZone[],
  sourceName: string
): UnitZone[] {
  const player = nextState.players[playerId];
  if (!player) return [];
  const calledZones: UnitZone[] = [];
  for (const z of zones) {
    if (z === 'VC') continue;
    const existing = player.rearguards[z as keyof typeof player.rearguards];
    if (existing) {
      const movedNonToken = disposeLeavingRcUnit(nextState, playerId, existing, 'DROP');
      if (movedNonToken) {
        triggerLeaveRcCyberDraw(nextState, playerId, existing);
        triggerLuminosityRetire(nextState, playerId, existing);
      }
    }
    let reserveToken: Card | undefined;
    if (player.markerDeck && player.markerDeck.length > 0) {
      const tokIdx = player.markerDeck.findIndex((c) => isPlantTokenCard(c));
      if (tokIdx !== -1) {
        reserveToken = player.markerDeck.splice(tokIdx, 1)[0];
      }
    }
    const tokenCard = reserveToken
      ? { ...reserveToken, id: `sto-plant-token-inst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` }
      : createPlantTokenCard();
    const newTokenUnit: FieldUnit = {
      instanceId: `unit-plant-${playerId}-${z}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      card: tokenCard,
      zone: z,
      isRested: false,
      tempPower: 0,
      tempCritical: 0,
      placedThisTurn: true,
    };
    cancelActiveAttackIfOverCalled(nextState, playerId, z, newTokenUnit.instanceId);
    player.rearguards[z as keyof typeof player.rearguards] = newTokenUnit;
    calledZones.push(z);
  }
  if (calledZones.length > 0) {
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `🌱 [${sourceName}]: คอล แพลนท์·โทเคน (G0 / Power 5,000 / Boost) ${calledZones.length} ใบลง ${calledZones.map((z) => z.replace('RC_', '')).join(', ')}!`,
      'CALL'
    );
  }
  return calledZones;
}

function queueLusterImpartOnStand(
  nextState: RoomState,
  playerId: string,
  stoodFromRestZones: UnitZone[],
  sourceVgCard: Card | null | undefined,
  currentBattleVgPowerOverride?: number
): void {
  const player = nextState.players[playerId];
  if (!player || !sourceVgCard) return;
  if (!isGranfiaName(sourceVgCard) && !isLianornName(sourceVgCard)) return;
  const vgPower = Math.max(
    player.vanguard ? calculateUnitPower(player.vanguard, 'VC', player, true) : 0,
    currentBattleVgPowerOverride || 0
  );
  if (vgPower < 33000) return;

  for (const z of stoodFromRestZones) {
    if (z === 'VC') continue;
    const u = player.rearguards[z as keyof typeof player.rearguards];
    if (
      !u ||
      u.isRested ||
      u.lusterStoodUsedThisTurn ||
      (!u.card.id.startsWith('sto-luster-impart') && !u.card.name.includes('ลัสเตอร์·อิมพาร์ท'))
    ) {
      continue;
    }
    if (player.soul.length < 1) continue;
    if (playerId === 'bot-player') {
      const sbIdx = player.soul.findIndex((c) => !c.triggerType);
      applySoulBlast(player, 1, [sbIdx !== -1 ? sbIdx : player.soul.length - 1]);
      u.lusterStoodUsedThisTurn = true;
      u.tempPower += 5000;
      const drawn = drawCardFromDeckToHand(nextState, playerId);
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล [AUTO][RC] 1/Turn ของ [${u.card.name}]: ถูก [Stand] ขณะ VG พาวเวอร์ ${vgPower.toLocaleString()} (33,000+) ➔ จ่าย [SB(1)] จั่ว 1 ใบ${drawn ? ` (${drawn.name})` : ''} และได้รับ [Power]+5,000!`,
        'SKILL'
      );
    } else {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'STO_LUSTER_STAND',
        card: u.card,
        title: `${u.card.name} — [AUTO][RC] 1/Turn (VG Power 33,000+)`,
        subtitle: 'จ่าย [SB(1)] ➔ จั่วการ์ด 1 ใบ และยูนิตนี้ได้รับ [Power]+5,000 จนจบเทิร์น',
        meta: { zone: z, vgBattlePower: vgPower },
      });
    }
  }
}

export function hasCriticalInBindZone(player: PlayerField | null | undefined): boolean {
  if (!player || !player.bindZone) return false;
  return player.bindZone.some((c) => c.triggerType === 'CRITICAL');
}

export function countCriticalInBindZone(player: PlayerField | null | undefined): number {
  if (!player || !player.bindZone) return 0;
  return player.bindZone.filter((c) => c.triggerType === 'CRITICAL').length;
}

export function getUnitCritical(
  unit: FieldUnit | null | undefined,
  zone: UnitZone,
  player: PlayerField | null | undefined,
  isMyTurn: boolean = true,
  attack?: AttackDeclaration | null
): number {
  if (!unit) return 0;
  let crit = (unit.card.critical || 1) + (unit.tempCritical || 0);
  if (zone === 'VC' && isMyTurn && player?.darkStatesOtVgBuffActive) {
    crit += 1;
  }
  if (attack && isMyTurn && attack.step !== 'DONE' && attack.attackerZone === zone) {
    if (!attack.unicaAttackerInstanceId || attack.unicaAttackerInstanceId === unit.instanceId) {
      crit += attack.unicaCritBonus || 0;
    }
    crit += attack.dragstriderCritBonus || 0;
    crit += attack.junglePocketCritBonus || 0;
  }
  return Math.max(0, crit);
}

export function getSameColumnRcZones(zone: UnitZone): UnitZone[] {
  if (zone === 'RC_FRONT_LEFT' || zone === 'RC_BACK_LEFT') return ['RC_FRONT_LEFT', 'RC_BACK_LEFT'];
  if (zone === 'RC_FRONT_RIGHT' || zone === 'RC_BACK_RIGHT') return ['RC_FRONT_RIGHT', 'RC_BACK_RIGHT'];
  if (zone === 'RC_BACK_CENTER') return ['RC_BACK_CENTER'];
  return [];
}

export function getEmptyDragontreeMarkerZones(player: PlayerField | null | undefined): UnitZone[] {
  if (!player) return [];
  const rcZones: UnitZone[] = ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'];
  return rcZones.filter((z) => !(player.rcMarkers?.[z] && player.rcMarkers[z]!.length > 0));
}

export function hasDragontreeMarkerOnZone(player: PlayerField | null | undefined, zone: UnitZone): boolean {
  if (!player || zone === 'VC') return false;
  return Boolean(player.rcMarkers?.[zone] && player.rcMarkers[zone]!.length > 0);
}

export function canActivateMaskFromDrop(player: PlayerField | null | undefined): boolean {
  if (!player || !player.vanguard) return false;
  if (player.vanguard.card.grade !== 3 || isMasquesName(player.vanguard.card)) return false;
  if (!player.drop.some((c) => isMaskOfHydragrum(c))) return false;
  return player.hand.some((c) => {
    if (c.grade !== 3 || c.cardType.includes('ORDER') || c.cardType === 'CREST' || c.cardType === 'G_UNIT' || c.cardType === 'MARKER') return false;
    if (!isMasquesName(c)) return false;
    if (isBicoMasquesCard(c) && !isAstroeaName(player.vanguard!.card)) return false;
    if (isLianornMasquesCard(c) && !isLianornName(player.vanguard!.card)) return false;
    return true;
  });
}

function placeDragontreeMarker(nextState: RoomState, playerId: string, targetZone: UnitZone): Card | null {
  const player = nextState.players[playerId];
  if (!player || targetZone === 'VC') return null;
  if (!player.markerDeck || player.markerDeck.length === 0) return null;
  const markerIdx = player.markerDeck.findIndex((c) => isDragontreeMarkerCard(c));
  if (markerIdx === -1) return null;
  if (!player.rcMarkers) player.rcMarkers = {};
  if ((player.rcMarkers[targetZone]?.length || 0) > 0) return null;
  const marker = player.markerDeck.splice(markerIdx, 1)[0];
  player.rcMarkers[targetZone] = [marker];
  return marker;
}

function pushVisualEvent(
  nextState: RoomState,
  kind: VisualCardEventKind,
  playerId: string,
  cards: Card[],
  fromZone?: UnitZone,
  sourceZone?: VisualHandSourceZone,
  isPublic?: boolean
): void {
  if (!cards || cards.length === 0) return;
  const now = Date.now();
  const existing = (nextState.recentVisualEvents || []).filter((e) => now - e.createdAt < 10000);
  existing.push({
    id: `vfx-${now}-${Math.random().toString(36).slice(2, 7)}`,
    kind,
    playerId,
    cards,
    fromZone,
    sourceZone,
    isPublic,
    createdAt: now,
  });
  nextState.recentVisualEvents = existing.slice(-16);
}

export function shufflePlayerDeck(nextState: RoomState, playerId: string): void {
  const player = nextState.players[playerId];
  if (!player) return;
  for (let i = player.deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [player.deck[i], player.deck[j]] = [player.deck[j], player.deck[i]];
  }
  if (player.deck.length > 0) {
    pushVisualEvent(nextState, 'SHUFFLE', playerId, [player.deck[0]], undefined, 'DECK', false);
  }
}

interface ExplicitHandGainEntry {
  playerId: string;
  card: Card;
  sourceZone: VisualHandSourceZone;
  isPublic: boolean;
}

function recordExplicitHandGain(
  nextState: RoomState,
  playerId: string,
  card: Card,
  sourceZone: VisualHandSourceZone = 'DECK',
  isPublic: boolean = false
): void {
  const transient = nextState as RoomState & { __explicitHandGains?: ExplicitHandGainEntry[] };
  if (!transient.__explicitHandGains) transient.__explicitHandGains = [];
  transient.__explicitHandGains.push({ playerId, card, sourceZone, isPublic });
}

export function emitHandReveal(
  nextState: RoomState,
  playerId: string,
  cards: Card[],
  sourceZone: VisualHandSourceZone | null = 'DECK'
): void {
  if (!cards || cards.length === 0) return;
  const now = Date.now();
  const event: HandRevealEvent = {
    id: `hr-${playerId}-${now}-${Math.random().toString(36).slice(2, 7)}`,
    playerId,
    cards: [...cards],
    createdAt: now,
    sourceZone,
  };
  nextState.recentHandReveal = event;
  const queue = (nextState.recentHandReveals || []).filter((e) => now - e.createdAt < 15000);
  queue.push(event);
  nextState.recentHandReveals = queue.slice(-20);
  if (sourceZone !== null) {
    for (const card of cards) {
      recordExplicitHandGain(nextState, playerId, card, sourceZone, true);
    }
  }
}

function drawCardFromDeckToHand(
  nextState: RoomState,
  playerId: string,
  isPublic: boolean = false
): Card | null {
  const player = nextState.players[playerId];
  if (!player || player.deck.length === 0) return null;
  const drawn = player.deck.shift()!;
  player.hand.push(drawn);
  recordExplicitHandGain(nextState, playerId, drawn, 'DECK', isPublic);
  return drawn;
}

function drawCardsFromDeckToHand(
  nextState: RoomState,
  playerId: string,
  count: number,
  isPublic: boolean = false
): Card[] {
  const drawnCards: Card[] = [];
  for (let i = 0; i < count; i++) {
    const drawn = drawCardFromDeckToHand(nextState, playerId, isPublic);
    if (!drawn) break;
    drawnCards.push(drawn);
  }
  return drawnCards;
}

function findAddedHandIndices(prevIds: string[], nextIds: string[]): number[] {
  const m = prevIds.length;
  const n = nextIds.length;
  if (n === 0) return [];
  if (m === 0) return Array.from({ length: n }, (_, k) => k);

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (prevIds[i] === nextIds[j]) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const matchedNext = new Set<number>();
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (prevIds[i] === nextIds[j] && dp[i][j] === 1 + dp[i + 1][j + 1]) {
      matchedNext.add(j);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }

  const added: number[] = [];
  for (let k = 0; k < n; k++) {
    if (!matchedNext.has(k)) added.push(k);
  }
  return added;
}

function countCardsById(cards: Card[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const c of cards) {
    counts[c.id] = (counts[c.id] || 0) + 1;
  }
  return counts;
}

function recordHandGainVisualEvents(
  prevState: RoomState,
  nextState: RoomState,
  action: GameAction
): void {
  const transient = nextState as RoomState & { __explicitHandGains?: ExplicitHandGainEntry[] };
  const explicitAll = transient.__explicitHandGains || [];
  delete transient.__explicitHandGains;

  if (prevState.status !== 'PLAYING') return;
  const rcZones: UnitZone[] = [
    'RC_FRONT_LEFT',
    'RC_FRONT_RIGHT',
    'RC_BACK_LEFT',
    'RC_BACK_CENTER',
    'RC_BACK_RIGHT',
  ];

  for (const pid of nextState.playerOrder) {
    const prevP = prevState.players[pid];
    const nextP = nextState.players[pid];
    if (!prevP || !nextP) continue;

    const explicitForPid = explicitAll.filter((g) => g.playerId === pid);
    if (nextP.hand.length === 0 && explicitForPid.length === 0) continue;

    let addedIndices = findAddedHandIndices(
      prevP.hand.map((c) => c.id),
      nextP.hand.map((c) => c.id)
    );

    // Fallback for exact same-ID swap (e.g. riding/discarding Card X and drawing another copy of Card X)
    if (addedIndices.length === 0 && explicitForPid.length === 0 && prevP.deck.length > nextP.deck.length) {
      let knownOutCount = 0;
      if (
        (action.type === 'RIDE_FROM_HAND' || action.type === 'RIDE_FROM_RIDE_DECK' || action.type === 'ACTIVATE_ORDER') &&
        prevState.activePlayerId === pid
      ) {
        knownOutCount = 1;
      } else if (action.type === 'PERFORM_STRIDE' && prevState.activePlayerId === pid) {
        knownOutCount = action.discardHandIndices.length;
      }
      if (knownOutCount > 0) {
        const needed = nextP.hand.length - (prevP.hand.length - knownOutCount);
        if (needed > 0) {
          const startIdx = Math.max(0, nextP.hand.length - needed);
          addedIndices = Array.from({ length: nextP.hand.length - startIdx }, (_, offset) => startIdx + offset);
        }
      }
    }

    if (addedIndices.length === 0 && explicitForPid.length === 0) continue;

    const addedCards = addedIndices.map((idx) => nextP.hand[idx]);
    const explicitMatchedByAddedIdx = new Map<number, ExplicitHandGainEntry>();
    const unmatchedExplicit: ExplicitHandGainEntry[] = [];

    for (const exp of explicitForPid) {
      let matchedAddedPos = -1;
      for (let idx = addedCards.length - 1; idx >= 0; idx--) {
        if (!explicitMatchedByAddedIdx.has(idx) && addedCards[idx].id === exp.card.id) {
          matchedAddedPos = idx;
          break;
        }
      }
      if (matchedAddedPos !== -1) {
        explicitMatchedByAddedIdx.set(matchedAddedPos, exp);
      } else {
        unmatchedExplicit.push(exp);
      }
    }

    const prevDropCounts = countCardsById(prevP.drop);
    const nextDropCounts = countCardsById(nextP.drop);
    const prevSoulCounts = countCardsById(prevP.soul);
    const nextSoulCounts = countCardsById(nextP.soul);
    const prevBindCounts = countCardsById(prevP.bindZone || []);
    const nextBindCounts = countCardsById(nextP.bindZone || []);
    const prevDmgCounts = countCardsById(prevP.damage.map((d) => d.card));
    const nextDmgCounts = countCardsById(nextP.damage.map((d) => d.card));

    const dropNetRemoved: Record<string, number> = {};
    const soulNetRemoved: Record<string, number> = {};
    const bindNetRemoved: Record<string, number> = {};
    const dmgNetRemoved: Record<string, number> = {};

    for (let idx = 0; idx < addedCards.length; idx++) {
      if (explicitMatchedByAddedIdx.has(idx)) continue;
      const c = addedCards[idx];
      const id = c.id;
      if (dropNetRemoved[id] === undefined) {
        dropNetRemoved[id] = Math.max(0, (prevDropCounts[id] || 0) - (nextDropCounts[id] || 0));
      }
      if (soulNetRemoved[id] === undefined) {
        const dropGain = Math.max(0, (nextDropCounts[id] || 0) - (prevDropCounts[id] || 0));
        soulNetRemoved[id] = Math.max(0, (prevSoulCounts[id] || 0) - (nextSoulCounts[id] || 0) - dropGain);
      }
      if (bindNetRemoved[id] === undefined) {
        bindNetRemoved[id] = Math.max(0, (prevBindCounts[id] || 0) - (nextBindCounts[id] || 0));
      }
      if (dmgNetRemoved[id] === undefined) {
        dmgNetRemoved[id] = Math.max(0, (prevDmgCounts[id] || 0) - (nextDmgCounts[id] || 0));
      }
    }

    const rcBouncedZoneById: Record<string, UnitZone[]> = {};
    for (const z of rcZones) {
      const prevUnit = prevP.rearguards[z as keyof typeof prevP.rearguards];
      const nextUnit = nextP.rearguards[z as keyof typeof nextP.rearguards];
      if (prevUnit && nextUnit?.instanceId !== prevUnit.instanceId) {
        const id = prevUnit.card.id;
        const dropGain = Math.max(0, (nextDropCounts[id] || 0) - (prevDropCounts[id] || 0));
        const soulGain = Math.max(0, (nextSoulCounts[id] || 0) - (prevSoulCounts[id] || 0));
        const bindGain = Math.max(0, (nextBindCounts[id] || 0) - (prevBindCounts[id] || 0));
        if (dropGain === 0 && soulGain === 0 && bindGain === 0) {
          if (!rcBouncedZoneById[id]) rcBouncedZoneById[id] = [];
          rcBouncedZoneById[id].push(z);
        }
      }
    }

    const prevRevealIds = new Set((prevState.recentHandReveals || []).map((ev) => ev.id));
    const newlyEmittedReveals = (nextState.recentHandReveals || []).filter(
      (ev) => ev.playerId === pid && !prevRevealIds.has(ev.id)
    );
    const revealedHandCardCounts: Record<string, number> = {};
    if (newlyEmittedReveals.length > 0) {
      for (const ev of newlyEmittedReveals) {
        for (const rc of ev.cards) {
          revealedHandCardCounts[rc.id] = (revealedHandCardCounts[rc.id] || 0) + 1;
        }
      }
    } else if (
      nextState.recentHandReveal &&
      nextState.recentHandReveal.playerId === pid &&
      nextState.recentHandReveal.id !== prevState.recentHandReveal?.id
    ) {
      for (const rc of nextState.recentHandReveal.cards) {
        revealedHandCardCounts[rc.id] = (revealedHandCardCounts[rc.id] || 0) + 1;
      }
    }

    const canMatchTriggerToHand = Boolean(
      prevState.activeTrigger &&
        prevState.activeTrigger.recipientPlayerId === pid &&
        !prevState.activeTrigger.isDamageCheck &&
        prevState.activeTrigger.triggerType !== 'OVER' &&
        !nextState.activeTrigger
    );
    let triggerMatchedIdx = -1;
    if (canMatchTriggerToHand && prevState.activeTrigger) {
      const trigId = prevState.activeTrigger.triggerCard.id;
      for (let idx = addedCards.length - 1; idx >= 0; idx--) {
        if (!explicitMatchedByAddedIdx.has(idx) && addedCards[idx].id === trigId) {
          triggerMatchedIdx = idx;
          break;
        }
      }
    }

    const canMatchDriveNormalToHand = Boolean(
      prevState.pendingCheckReveal &&
        prevState.pendingCheckReveal.playerId === pid &&
        !prevState.pendingCheckReveal.isDamageCheck &&
        !prevState.pendingCheckReveal.isSoulCharge &&
        !prevState.pendingCheckReveal.card.triggerType &&
        !nextState.pendingCheckReveal
    );
    let driveNormalMatchedIdx = -1;
    if (canMatchDriveNormalToHand && prevState.pendingCheckReveal) {
      const revId = prevState.pendingCheckReveal.card.id;
      for (let idx = addedCards.length - 1; idx >= 0; idx--) {
        if (!explicitMatchedByAddedIdx.has(idx) && idx !== triggerMatchedIdx && addedCards[idx].id === revId) {
          driveNormalMatchedIdx = idx;
          break;
        }
      }
    }

    const resolvedItems: Array<{ card: Card; sourceZone: VisualHandSourceZone; isPublic: boolean }> = [];
    for (let idx = 0; idx < addedCards.length; idx++) {
      const card = addedCards[idx];
      const id = card.id;
      const explicitEntry = explicitMatchedByAddedIdx.get(idx);
      let sourceZone: VisualHandSourceZone = 'DECK';
      let isPublic = false;

      if (explicitEntry) {
        sourceZone = explicitEntry.sourceZone;
        isPublic = explicitEntry.isPublic;
      } else if (idx === triggerMatchedIdx) {
        sourceZone = 'TRIGGER_ZONE';
        isPublic = true;
      } else if (idx === driveNormalMatchedIdx) {
        sourceZone = 'DECK';
        isPublic = true;
      } else if ((dropNetRemoved[id] || 0) > 0) {
        dropNetRemoved[id]--;
        sourceZone = 'DROP';
        isPublic = true;
      } else if ((bindNetRemoved[id] || 0) > 0) {
        bindNetRemoved[id]--;
        sourceZone = 'BIND';
        isPublic = true;
      } else if ((dmgNetRemoved[id] || 0) > 0) {
        dmgNetRemoved[id]--;
        sourceZone = 'DAMAGE';
        isPublic = true;
      } else if ((soulNetRemoved[id] || 0) > 0) {
        soulNetRemoved[id]--;
        sourceZone = 'SOUL';
        isPublic = false;
      } else if (rcBouncedZoneById[id] && rcBouncedZoneById[id].length > 0) {
        sourceZone = rcBouncedZoneById[id].shift()!;
        isPublic = true;
      } else {
        sourceZone = 'DECK';
        isPublic = false;
      }

      if ((revealedHandCardCounts[id] || 0) > 0) {
        revealedHandCardCounts[id]--;
        isPublic = true;
      }

      resolvedItems.push({ card, sourceZone, isPublic });
    }

    for (const exp of unmatchedExplicit) {
      let isPublic = exp.isPublic;
      if ((revealedHandCardCounts[exp.card.id] || 0) > 0) {
        revealedHandCardCounts[exp.card.id]--;
        isPublic = true;
      }
      resolvedItems.push({ card: exp.card, sourceZone: exp.sourceZone, isPublic });
    }

    let groupSource: VisualHandSourceZone | null = null;
    let groupPublic = false;
    let groupCards: Card[] = [];

    const flushGroup = () => {
      if (groupCards.length > 0 && groupSource) {
        pushVisualEvent(nextState, 'DRAW', pid, groupCards, undefined, groupSource, groupPublic);
      }
      groupCards = [];
    };

    for (const item of resolvedItems) {
      if (groupSource !== item.sourceZone || groupPublic !== item.isPublic) {
        flushGroup();
        groupSource = item.sourceZone;
        groupPublic = item.isPublic;
      }
      groupCards.push(item.card);
    }
    flushGroup();
  }
}

export function isFrontRowZone(zone: UnitZone): boolean {
  return zone === 'VC' || zone === 'RC_FRONT_LEFT' || zone === 'RC_FRONT_RIGHT';
}

export function canAttackerTargetZone(
  attacker: FieldUnit | null | undefined,
  targetZone: UnitZone
): boolean {
  if (!attacker) return false;
  if (isFrontRowZone(targetZone)) return true;
  if (
    attacker.card.skillText.includes('โจมตีแถวหลัง') ||
    attacker.card.skillText.includes('โจมตียูนิทแถวหลัง')
  ) {
    return true;
  }
  return false;
}

export function isLuardName(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.name.includes('ลูอาร์ด');
}

export function hasLuardCrest(player: PlayerField | null | undefined): boolean {
  if (!player) return false;
  if (
    player.activeCrest &&
    (player.activeCrest.id.startsWith('crest-dragheart-luard') ||
      (player.activeCrest.cardType === 'CREST' && player.activeCrest.name === 'แดรกฮาร์ต, ลูอาร์ด'))
  ) {
    return true;
  }
  if (
    player.activeCrests &&
    player.activeCrests.some(
      (c) =>
        c.id.startsWith('crest-dragheart-luard') ||
        (c.cardType === 'CREST' && c.name === 'แดรกฮาร์ต, ลูอาร์ด')
    )
  ) {
    return true;
  }
  if (
    player.orderZone &&
    player.orderZone.some(
      (c) =>
        c.cardType === 'CREST' &&
        (c.id.startsWith('crest-dragheart-luard') || c.name === 'แดรกฮาร์ต, ลูอาร์ด')
    )
  ) {
    return true;
  }
  return false;
}

export function getEffectiveDropGrade(card: Card | null | undefined): number {
  if (!card) return 0;
  if (card.id.startsWith('keter-morfessa') || card.name === 'แดรกวิซาร์ด, โมลเฟสซ่า') {
    return Math.max(0, card.grade - 1);
  }
  return card.grade;
}

export function countRitualGrade1InDrop(player: PlayerField | null | undefined): number {
  if (!player || !player.drop) return 0;
  return player.drop.filter((c) => getEffectiveDropGrade(c) === 1).length;
}

export function hasRitual(player: PlayerField | null | undefined, level: number): boolean {
  return countRitualGrade1InDrop(player) >= level;
}

export function hasRitualAbility(card: Card | null | undefined): boolean {
  if (!card || !card.skillText) return false;
  return card.skillText.includes('ริชวล');
}

export function isLuardOrRitualPlayer(player: PlayerField | null | undefined): boolean {
  if (!player) return false;
  if (hasLuardCrest(player)) return true;
  if (
    player.crestDeck?.some(
      (c) => c.id.startsWith('crest-dragheart-luard') || (c.cardType === 'CREST' && c.name === 'แดรกฮาร์ต, ลูอาร์ด')
    ) ||
    player.crestZone?.some(
      (c) => c.id.startsWith('crest-dragheart-luard') || (c.cardType === 'CREST' && c.name === 'แดรกฮาร์ต, ลูอาร์ด')
    )
  ) {
    return true;
  }
  const hasMatch = (c: Card | null | undefined) => Boolean(c && (isLuardName(c) || hasRitualAbility(c)));
  if (hasMatch(player.vanguard?.card) || hasMatch(player.vanguard?.heartCard)) return true;
  if (Object.values(player.rearguards || {}).some((u) => hasMatch(u?.card))) return true;
  if (
    player.rideDeck?.some(hasMatch) ||
    player.gZone?.some(hasMatch) ||
    player.hand?.some(hasMatch) ||
    player.drop?.some(hasMatch) ||
    player.soul?.some(hasMatch) ||
    player.bindZone?.some(hasMatch) ||
    player.deck?.some(hasMatch)
  ) {
    return true;
  }
  return false;
}

export function isStrideGrade3Card(card: Card | null | undefined): boolean {
  if (!card || card.grade !== 3 || card.cardType === 'G_UNIT') return false;
  return (
    card.id.startsWith('keter-luard-g3') ||
    card.name === 'แดรกฮาร์ต, ลูอาร์ด' ||
    card.id.startsWith('bg-cyber-end-dragon') ||
    card.name === 'มังกรจักรกลแห่งจุดจบ ไซเบอร์ เอนด์ ดราก้อน' ||
    card.skillText.includes('คุณสามารถ [STRIDE]')
  );
}

export function canTriggerPersonaRide(card: Card | null | undefined): boolean {
  if (!card || card.grade !== 3 || card.cardType === 'G_UNIT') return false;
  return !isStrideGrade3Card(card);
}

export function countFieldRitualUnits(player: PlayerField | null | undefined): number {
  if (!player) return 0;
  let count = 0;
  if (player.vanguard && hasRitualAbility(player.vanguard.card)) count += 1;
  Object.values(player.rearguards).forEach((u) => {
    if (u && hasRitualAbility(u.card)) count += 1;
  });
  return count;
}

export function getCardSingleClan(card: Card | null | undefined): string | null {
  if (!card) return null;
  if (card.race && card.race.includes('ชาโดว์ พาลาดิน')) return 'ชาโดว์ พาลาดิน';
  if (isCyberDragonName(card) || (card.race && card.race.includes('ไซเบอร์ ดราก้อน'))) {
    return 'ไซเบอร์ ดราก้อน';
  }
  return null;
}

export function getTolpazEligibleRideDeckCards(
  player: PlayerField | null | undefined
): { source: 'SOUL' | 'DROP'; index: number; card: Card }[] {
  if (!player) return [];
  const items: { source: 'SOUL' | 'DROP'; index: number; card: Card }[] = [];
  player.soul.forEach((card, index) => {
    if (card.isOriginallyRideDeck) items.push({ source: 'SOUL', index, card });
  });
  player.drop.forEach((card, index) => {
    if (card.isOriginallyRideDeck) items.push({ source: 'DROP', index, card });
  });
  return items;
}

function putCardOnDeckBottom(
  player: PlayerField,
  card: Card,
  nextState?: RoomState,
  playerId?: string
): void {
  if (card.isOriginallyRideDeck) {
    player.rideDeck.push({ ...card, isFaceUp: true });
    if (nextState && playerId) {
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `↩️ [${card.name}] (การ์ด Rideline) ไม่ถูกนำไปไว้ใต้กอง แต่ถูกนำกลับเข้า Ride Deck ในสภาพหงายหน้า (ไม่สามารถไรด์ได้อีก)!`,
        'SKILL'
      );
    }
  } else {
    player.deck.push(card);
  }
}

function cancelActiveAttackIfOverCalled(
  nextState: RoomState,
  playerId: string,
  targetZone: UnitZone,
  newUnitInstanceId: string
): boolean {
  const atk = nextState.currentAttack;
  if (!atk || atk.step === 'DONE') return false;
  if (nextState.activePlayerId !== playerId) return false;
  if (atk.attackerZone === 'VC' || targetZone !== atk.attackerZone) return false;
  if (atk.attackerUnitInstanceId && atk.attackerUnitInstanceId === newUnitInstanceId) return false;

  const player = nextState.players[playerId];
  const defenderId = nextState.playerOrder.find((id) => id !== playerId) || '';
  const defender = defenderId ? nextState.players[defenderId] : null;

  let clearedGuards = 0;
  if (defender && defender.guardianZone.length > 0) {
    clearedGuards = defender.guardianZone.length;
    defender.drop.push(...defender.guardianZone);
    defender.guardianZone = [];
  }

  if (player && (player.battleCountThisTurn || 0) > 0) {
    player.battleCountThisTurn = Math.max(0, (player.battleCountThisTurn || 0) - 1);
  }

  nextState.currentAttack = null;
  if (atk.step === 'DRIVE_STEP' || atk.step === 'DAMAGE_STEP') {
    nextState.pendingCheckReveal = null;
  }
  nextState.pendingParilisGuard = null;
  nextState.pendingMapleAttack = null;
  nextState.pendingMorfessaAttack = null;
  nextState.pendingKingLudrothAttack = null;

  nextState.logs = logEvent(
    nextState.logs,
    playerId,
    player?.name || playerId,
    `⚔️ ยกเลิกการต่อสู้! มีการคอลการ์ดทับเรียร์การ์ดที่กำลังโจมตี (${targetZone.replace('RC_', '')}) ➔ ถือว่าการโจมตีในแบทเทิลนี้ไม่เคยเกิดขึ้น${
      clearedGuards > 0 ? ` และนำการ์ดบน (GC) ${clearedGuards} ใบลงดรอป` : ''
    }!`,
    'ATTACK'
  );
  return true;
}

function triggerTolpazOnRcPlace(
  nextState: RoomState,
  playerId: string,
  calledCard: Card,
  zone: UnitZone
): void {
  const player = nextState.players[playerId];
  if (!player) return;
  if (!calledCard.id.startsWith('keter-tolpaz') && calledCard.name !== 'สัตว์อัญมณีเหลือง ทอลพาส') {
    return;
  }
  const eligibleRd = getTolpazEligibleRideDeckCards(player);
  if (player.deck.length === 0) return;
  if (playerId === 'bot-player' && eligibleRd.length < 2) return;

  if (playerId === 'bot-player') {
    const pickTwo = eligibleRd.slice(0, 2);
    const soulIdx = pickTwo
      .filter((x) => x.source === 'SOUL')
      .map((x) => x.index)
      .sort((a, b) => b - a);
    const dropIdx = pickTwo
      .filter((x) => x.source === 'DROP')
      .map((x) => x.index)
      .sort((a, b) => b - a);
    soulIdx.forEach((i) => {
      const c = player.soul.splice(i, 1)[0];
      player.rideDeck.push({ ...c, isFaceUp: true });
    });
    dropIdx.forEach((i) => {
      const c = player.drop.splice(i, 1)[0];
      player.rideDeck.push({ ...c, isFaceUp: true });
    });
    const vgGrade = player.vanguard?.card.grade || 0;
    const top5 = player.deck.splice(0, Math.min(5, player.deck.length));
    const uCands = top5
      .map((c, idx) => ({ c, idx }))
      .filter(
        ({ c }) =>
          !c.cardType.includes('ORDER') &&
          c.cardType !== 'CREST' &&
          c.cardType !== 'G_UNIT' &&
          c.grade <= vgGrade
      )
      .sort(
        (a, b) =>
          scoreBotCalledUnit(b.c, nextState.phase === 'BATTLE') -
          scoreBotCalledUnit(a.c, nextState.phase === 'BATTLE')
      );
    const uIdx = uCands.length > 0 ? uCands[0].idx : -1;
    if (uIdx !== -1) {
      const called = top5.splice(uIdx, 1)[0];
      const protectZones: UnitZone[] = [zone];
      if (nextState.currentAttack && nextState.currentAttack.attackerZone !== 'VC') {
        protectZones.push(nextState.currentAttack.attackerZone);
      }
      const emptyRc =
        pickSmartBotCallZone(player, called, nextState.phase === 'BATTLE', {
          preferBackRow: shouldPreferBackRowForCard(called),
          protectZones,
          onlyOverwriteIfNeededOrUpgrade: nextState.phase === 'BATTLE',
        }) || (zone !== 'RC_FRONT_LEFT' ? 'RC_FRONT_LEFT' : 'RC_FRONT_RIGHT');
      const callRested = nextState.phase !== 'MAIN';
      overwriteRcByAbility(nextState, playerId, emptyRc, {
        instanceId: `unit-tolpaz-${playerId}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        card: called,
        zone: emptyRc,
        isRested: callRested,
        tempPower: 0,
        tempCritical: 0,
        placedThisTurn: true,
      });
      triggerRcCallByAbilitySkills(nextState, playerId, called, emptyRc, false);
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล [AUTO][RC] ของ [${calledCard.name}]: คืนการ์ดไรด์เด็ค 2 ใบ ➔ ดู 5 ใบบนสุด คอล [${called.name}] ลง ${emptyRc.replace('RC_', '')}${callRested ? ' (Rest)' : ''} และสับกอง!`,
        'SKILL'
      );
    } else {
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล [AUTO][RC] ของ [${calledCard.name}]: คืนการ์ดไรด์เด็ค 2 ใบ ➔ ดู 5 ใบบนสุด ไม่มียูนิตที่คอลได้ สับกองการ์ด!`,
        'SKILL'
      );
    }
    player.deck.push(...top5);
    shufflePlayerDeck(nextState, playerId);
  } else {
    enqueueSimultaneousSkill(nextState, {
      playerId,
      kind: 'TOLPAZ_RESOLVE',
      card: calledCard,
      title: `${calledCard.name} — [AUTO][RC] คืน Ride Deck 2 ใบ`,
      subtitle: 'คืนการ์ดที่เดิมมาจาก Ride Deck 2 ใบ ➔ เปิดดู 5 ใบบนสุดแล้วคอลเกรด ≤ VG 1 ใบลง (RC)',
      meta: { mode: 'RC', zone },
    });
  }
}

function syncActiveAttackBoost(state: RoomState): void {
  const atk = state.currentAttack;
  if (!atk || atk.step === 'DONE' || !atk.boostZone || !atk.boostUnitInstanceId || !atk.boostPowerContributed) {
    return;
  }
  const atkPlayer = state.players[state.activePlayerId];
  if (!atkPlayer) return;
  const booster = atkPlayer.rearguards[atk.boostZone as keyof typeof atkPlayer.rearguards];
  if (!booster || booster.instanceId !== atk.boostUnitInstanceId) {
    const deducted = atk.boostPowerContributed;
    atk.totalAttackerPower = Math.max(0, atk.totalAttackerPower - deducted);
    atk.boostPowerContributed = 0;
    atk.boostUnitInstanceId = undefined;
    atk.boostZone = undefined;
    state.logs = logEvent(
      state.logs,
      state.activePlayerId,
      atkPlayer.name,
      `⚡ ยูนิตที่กำลังบูสต์ออกจากช่อง RC ระหว่างการต่อสู้ ➔ หักพลังบูสต์ -${deducted.toLocaleString()} พาวเวอร์ทันที!`,
      'SKILL'
    );
  }
}

function triggerLuminosityRetire(
  nextState: RoomState,
  playerId: string,
  unit: FieldUnit | null | undefined,
  fromEndTurn = false
): boolean {
  if (nextState.activePlayerId !== playerId) return false;
  if (
    !unit ||
    (!unit.card.id.startsWith('keter-luminosity-wizard') && unit.card.name !== 'ลูมินอซิตี้•วิซาร์ด')
  ) {
    return false;
  }
  const player = nextState.players[playerId];
  if (!player || !hasLuardCrest(player)) return false;

  if (playerId === 'bot-player') {
    let scMsg = '';
    if (player.deck.length > 0) {
      const sc = player.deck.shift()!;
      player.soul.push(sc);
      pushVisualEvent(nextState, 'SC_REVEAL', playerId, [sc]);
      scMsg = 'S-Charge(1) และ ';
    }
    if (player.vanguard) {
      player.vanguard.tempPower += 5000;
      if (
        nextState.currentAttack &&
        nextState.currentAttack.step !== 'DONE' &&
        nextState.activePlayerId === playerId &&
        nextState.currentAttack.attackerZone === 'VC'
      ) {
        nextState.currentAttack.totalAttackerPower += 5000;
      }
    }
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `✦ สกิล [AUTO] ของ [${unit.card.name}]: ถูกรีไทร์จาก (RC) ➔ ${scMsg}มอบ [Power]+5,000 ให้แวนการ์ดจนจบเทิร์น!`,
      'SKILL'
    );
    return false;
  }

  enqueueSimultaneousSkill(nextState, {
    playerId,
    kind: 'LUMINOSITY_RETIRE',
    card: unit.card,
    title: `${unit.card.name} — [AUTO] ถูกรีไทร์จาก (RC)`,
    subtitle: 'เลือก SC(1) ได้ และแวนการ์ดของคุณได้รับ [Power]+5,000 จนจบเทิร์น',
    meta: { cardName: unit.card.name, fromEndTurn },
  });
  return true;
}

function hasFieldUnitWithName(player: PlayerField, substring: string): boolean {
  if (player.vanguard && player.vanguard.card.name.includes(substring)) return true;
  return Object.values(player.rearguards).some((u) => Boolean(u && u.card.name.includes(substring)));
}

function maybeQueueMapleDropCall(nextState: RoomState, playerId: string): boolean {
  const player = nextState.players[playerId];
  if (!player || nextState.phase !== 'RIDE') return false;
  if (!player.vanguard || player.vanguard.card.grade < 3) return false;
  if (hasFieldUnitWithName(player, 'เมเปิล')) return false;
  const dropIndex = player.drop.findIndex(
    (c) => c.id.startsWith('sto-keter-maple') || c.name.includes('เมเปิล')
  );
  if (dropIndex === -1) return false;

  if (playerId === 'bot-player') {
    const mapleCard = player.drop[dropIndex];
    const targetZone = pickSmartBotCallZone(player, mapleCard, false, {
      preferBackRow: false,
      onlyOverwriteIfNeededOrUpgrade: true,
    });
    if (!targetZone) return false;
    player.drop.splice(dropIndex, 1);
    overwriteRcByAbility(nextState, playerId, targetZone, {
      instanceId: `unit-maple-drop-${playerId}-${Date.now()}`,
      card: mapleCard,
      zone: targetZone,
      isRested: false,
      tempPower: 0,
      tempCritical: 0,
      placedThisTurn: true,
    });
    triggerRcCallByAbilitySkills(nextState, playerId, mapleCard, targetZone, false);
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `✦ สกิล [AUTO][Drop] ของ [${mapleCard.name}]: วางเกรด 3+ บน (VC) และไม่มี "เมเปิล" ในสนาม ➔ คอลลง ${targetZone.replace('RC_', '')}!`,
      'SKILL'
    );
    return false;
  }

  enqueueSimultaneousSkill(nextState, {
    playerId,
    kind: 'MAPLE_DROP_CALL',
    card: player.drop[dropIndex],
    title: `${player.drop[dropIndex].name} — [AUTO][Drop] คอลลง (RC)`,
    subtitle: 'มียูนิทเกรด 3+ วางบน (VC) ใน Ride Phase และไม่มี "เมเปิล" บนสนาม ➔ คอลจาก Drop ลง (RC)',
    meta: { cardId: player.drop[dropIndex].id, cardName: player.drop[dropIndex].name },
  });
  return true;
}

export function hasAnyIndividualSkillPrompt(state: RoomState): boolean {
  return Boolean(
    state.pendingCostPrompt ||
      state.pendingSoulCharge ||
      state.pendingCheckReveal ||
      state.activeTrigger ||
      state.revealedCard ||
      state.pendingDeckSearch ||
      state.pendingVairinaRetire ||
      state.pendingValienteRestand ||
      state.pendingBurningFlail ||
      state.pendingArcsSkill ||
      state.pendingHimenaSearch ||
      state.pendingRetsuji ||
      state.pendingEsperarideaStand ||
      state.pendingTachyonG3Act ||
      state.pendingTachyonG3Attack ||
      state.pendingTachyonG2Ride ||
      state.pendingTachyonExpRide ||
      state.pendingTachyonExpAttack ||
      state.pendingSatsukiShoStand ||
      state.pendingUmaFieldSearch ||
      state.pendingTachyonSugar ||
      state.pendingPocketSearch ||
      state.pendingScarletCall ||
      state.pendingHopefulStakes ||
      state.pendingDaiwaScarletAct ||
      state.pendingDaiwaScarletBoost ||
      state.pendingEdwidgeBoost ||
      state.pendingMedicineSelectRc ||
      state.pendingMaxSpeedOrder ||
      state.pendingArimaKinen ||
      state.pendingHelpMeCafePlace ||
      state.pendingHelpMeCafeAct ||
      state.pendingHeoswarogAttack ||
      state.pendingHeoswarogTop5 ||
      state.pendingHeoswarogEndTurn ||
      state.pendingCyberEndOnStride ||
      state.pendingCyberSoulCall ||
      state.pendingCyberTwinCall ||
      state.pendingCyberJormungandrCall ||
      state.pendingCyberTop7 ||
      state.pendingChimeratechRampagePlace ||
      state.pendingChimeratechRampageAttack ||
      state.pendingEternalSunOrder ||
      state.pendingCyberEternalLightCc ||
      state.pendingMegafleetAttack ||
      state.pendingCyberTwinAttack ||
      state.pendingCyberEndCrestRecycle ||
      state.pendingEternalSunDiscard ||
      state.pendingNachsterCall ||
      state.pendingMikaniAutoSc ||
      state.pendingMikaniAct ||
      state.pendingForbidollSurrogate ||
      state.pendingValstraxG1Search ||
      state.pendingValstraxG2Rode ||
      state.pendingValstraxG3Place ||
      state.pendingValstraxG3Divine ||
      state.pendingValstraxWrathAct ||
      state.pendingValstraxVgAttack ||
      state.pendingValstraxSoulSkills ||
      state.pendingValstraxWrathRestand ||
      state.pendingVelocidromeSoulCall ||
      state.pendingVelocidromeEndBattle ||
      state.pendingKingLudrothAttack ||
      state.pendingRuinedPinnacleAct ||
      state.pendingDierinDrop ||
      state.pendingThesfaltLook ||
      state.pendingPrimordialWisdom ||
      state.pendingPainkillerBoost ||
      state.pendingTolpazResolve ||
      state.pendingMapleDropCall ||
      state.pendingMapleAttack ||
      state.pendingParilisGuard ||
      state.pendingCalibreLook ||
      state.pendingBladeFeatherBoost ||
      state.pendingLuardG2Rode ||
      state.pendingLuardG2DropCall ||
      state.pendingLuardFreeStride ||
      state.pendingCyberEndFreeStride ||
      state.pendingLuardOnStride ||
      state.pendingDragdriverAttack ||
      state.pendingDragstriderAttack ||
      state.pendingLuminosityRetire ||
      state.pendingSemiasPlace ||
      state.pendingAbyssalOwlAct ||
      state.pendingAbyssalOwlEot ||
      state.pendingMorfessaAttack ||
      state.pendingLuardCrestEot ||
      state.pendingValnoutHandCall ||
      state.pendingDarkStatesSkill ||
      state.pendingStoicheiaSkill
  );
}

function enqueueSimultaneousSkill(
  state: RoomState,
  entry: Omit<SimultaneousSkillEntry, 'id'>
): SimultaneousSkillEntry {
  if (!state.pendingSimultaneousSkills) {
    state.pendingSimultaneousSkills = [];
  }
  const created: SimultaneousSkillEntry = {
    ...entry,
    id: `sim-${entry.kind}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  };
  state.pendingSimultaneousSkills.push(created);
  return created;
}

export function evaluateSimultaneousSkillReadiness(
  state: RoomState,
  entry: SimultaneousSkillEntry
): { canActivate: boolean; reason?: string } {
  const player = state.players[entry.playerId];
  const oppId = state.playerOrder.find((id) => id !== entry.playerId) || '';
  const opp = state.players[oppId];
  if (!player) return { canActivate: false, reason: 'ไม่พบข้อมูลผู้เล่น' };

  switch (entry.kind) {
    case 'LUMINOSITY_RETIRE':
      return hasLuardCrest(player)
        ? { canActivate: true }
        : { canActivate: false, reason: 'ไม่มีเครสต์ แดรกฮาร์ต, ลูอาร์ด' };
    case 'ETERNAL_SUN_DISCARD':
      return { canActivate: true };
    case 'CYBER_END_ON_STRIDE': {
      if (!canPayCbWithDiscount(player, 1, 'HEART')) {
        return { canActivate: false, reason: 'Damage หงายไม่พอจ่าย CB(1)' };
      }
      const hasDrop = player.drop.some(
        (c) => hasCyberDragonClanOrName(c) && c.cardType !== 'G_UNIT' && c.cardType !== 'CREST'
      );
      return hasDrop
        ? { canActivate: true }
        : { canActivate: false, reason: 'ไม่มี <ไซเบอร์ ดราก้อน> ใน Drop Zone' };
    }
    case 'CYBER_SOUL_CALL': {
      if (player.cyberEternalLightSoulUsedThisTurn) {
        return { canActivate: false, reason: 'ใช้งานสกิลไปแล้วในเทิร์นนี้' };
      }
      if (hasSameNameRearguard(player, 'จักรกลแสงนิรันดร์ ไซเบอร์ ดราก้อน')) {
        return { canActivate: false, reason: 'มี จักรกลแสงนิรันดร์ ไซเบอร์ ดราก้อน บน (RC) แล้ว' };
      }
      if (player.soul.length < 2) {
        return { canActivate: false, reason: 'Soul ไม่พอ (ต้องการอย่างน้อย 2 ใบ)' };
      }
      const hasEternal = player.soul.some(
        (c) => c.id.startsWith('bg-cyber-eternal-light') || c.name === 'จักรกลแสงนิรันดร์ ไซเบอร์ ดราก้อน'
      );
      return hasEternal ? { canActivate: true } : { canActivate: false, reason: 'ไม่พบการ์ดในโซล' };
    }
    case 'CHIMERATECH_RAMPAGE_PLACE': {
      if (player.chimeratechRampagePlaceResolvedThisTurn) {
        return { canActivate: false, reason: 'ใช้สกิลนี้ไปแล้ว' };
      }
      if (!canPayCbWithDiscount(player, 1, 'VANGUARD')) {
        return { canActivate: false, reason: 'Damage หงายไม่พอจ่าย CB(1)' };
      }
      const isChimeraTarget = (c: Card) => c.name.includes('คิเมราเทค') && c.cardType !== 'G_UNIT' && c.cardType !== 'CREST';
      const hasTarget =
        player.deck.some(isChimeraTarget) ||
        player.drop.some(isChimeraTarget) ||
        (player.bindZone || []).some(isChimeraTarget);
      return hasTarget ? { canActivate: true } : { canActivate: false, reason: 'ไม่มี คิเมราเทค ในกอง/ดรอป/ไบนด์' };
    }
    case 'MAPLE_DROP_CALL': {
      if (hasFieldUnitWithName(player, 'เมเปิล')) {
        return { canActivate: false, reason: 'มี "เมเปิล" อยู่บนสนามแล้ว' };
      }
      const hasMaple = player.drop.some((c) => c.id.startsWith('sto-keter-maple') || c.name.includes('เมเปิล'));
      return hasMaple ? { canActivate: true } : { canActivate: false, reason: 'ไม่พบเมเปิลใน Drop Zone' };
    }
    case 'LUARD_ON_STRIDE': {
      if (!canPayCbWithDiscount(player, 1, 'HEART')) {
        return { canActivate: false, reason: 'Damage หงายไม่พอจ่าย CB(1)' };
      }
      if (getOccupiedRcZones(player).length === 0) {
        return { canActivate: false, reason: 'ยังไม่มี RG บนสนามสำหรับรีไทร์ (เลือกสกิลคอลตัวอื่นก่อนได้)' };
      }
      return { canActivate: true };
    }
    case 'LUARD_G2_DROP_CALL': {
      if (!hasRitual(player, 3)) {
        return { canActivate: false, reason: `ยังไม่ถึง Ritual 3 (ตอนนี้มี G1 ในดรอป ${countRitualGrade1InDrop(player)} ใบ)` };
      }
      if (player.hand.length < 1) {
        return { canActivate: false, reason: 'ไม่มีการ์ดบนมือสำหรับทิ้งเป็นคอส' };
      }
      const hasLia = player.drop.some((c) => c.id.startsWith('keter-luard-g2') || c.name === 'แดรกวิซาร์ด, เลียร์•ฟาล');
      return hasLia ? { canActivate: true } : { canActivate: false, reason: 'ไม่พบ เลียร์•ฟาล ใน Drop Zone' };
    }
    case 'LUARD_G2_RODE':
      return player.soul.length >= 1
        ? { canActivate: true }
        : { canActivate: false, reason: 'Soul ไม่พอจ่าย SB(1)' };
    case 'RINO_SEARCH_TRICKSTAR':
    case 'VALSTRAX_G1_SEARCH':
    case 'CYBER_TOP7':
    case 'MIKANI_AUTO_SC':
    case 'POCKET_SEARCH':
      if (entry.kind === 'POCKET_SEARCH') {
        const ordCount = player.orderZone.filter((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma').length;
        if (ordCount === 0) return { canActivate: false, reason: 'ไม่มีการ์ดใน Order Zone' };
      }
      return player.deck.length > 0 ? { canActivate: true } : { canActivate: false, reason: 'กองการ์ดว่างเปล่า' };
    case 'REIYU_SEARCH_VAIRINA':
      return player.soul.length >= 1 ? { canActivate: true } : { canActivate: false, reason: 'Soul ไม่พอจ่าย SB(1)' };
    case 'TACHYON_G2_RIDE':
      return player.damage.some((d) => d.isFaceUp) && player.deck.length > 0
        ? { canActivate: true }
        : { canActivate: false, reason: 'Damage หงายไม่พอจ่าย CB(1)' };
    case 'TACHYON_EXP_RIDE':
    case 'UMA_FIELD_SEARCH':
      return { canActivate: true };
    case 'VALSTRAX_G2_RODE': {
      if (player.soul.length < 1) return { canActivate: false, reason: 'Soul ไม่พอจ่าย SB(1)' };
      const hasPin =
        player.deck.some((c) => c.cardType === 'SET_ORDER' && isRuinedPinnacleName(c)) ||
        player.hand.some((c) => c.cardType === 'SET_ORDER' && isRuinedPinnacleName(c));
      return hasPin ? { canActivate: true } : { canActivate: false, reason: 'ไม่พบ Set Order ยอดผาทลาย' };
    }
    case 'VALSTRAX_G3_PLACE':
      return player.soul.length >= 1 && player.drop.some((c) => c.grade === 1 && isEpiothOrLudrothName(c))
        ? { canActivate: true }
        : { canActivate: false, reason: 'Soul ไม่พอ SB(1) หรือไม่มี G1 เอพิออธ/ลูดรอธ ในดรอป' };
    case 'HIMENA_SEARCH':
      return player.damage.some((d) => d.isFaceUp) && player.deck.length > 0
        ? { canActivate: true }
        : { canActivate: false, reason: 'Damage หงายไม่พอจ่าย CB(1)' };
    case 'RETSUJI_RECOVERY':
      return player.damage.some((d) => d.isFaceUp) && player.drop.some((c) => c.canOverDress || c.skillText.includes('overDress'))
        ? { canActivate: true }
        : { canActivate: false, reason: 'CB(1) หรือการ์ด overDress ในดรอปไม่พอ' };
    case 'SCARLET_CALL': {
      const ordCount = player.orderZone.filter((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma').length;
      return ordCount >= 4 && player.soul.length >= 2
        ? { canActivate: true }
        : { canActivate: false, reason: 'Order Zone < 4 หรือ Soul < 2' };
    }
    case 'NACHSTER_CALL': {
      const vgG = player.vanguard?.card.grade || 0;
      const hasDrop = player.drop.some((c) => c.cardType === 'NORMAL_UNIT' && isCyberDragonName(c) && c.grade <= vgG);
      return hasCyberEndCrest(player) && player.soul.length >= 2 && hasDrop
        ? { canActivate: true }
        : { canActivate: false, reason: 'Soul < 2 หรือไม่มีเป้าหมายในดรอป' };
    }
    case 'DIERIN_DROP': {
      const vgClan = getCardSingleClan(player.vanguard?.card);
      const hasTarget = vgClan ? player.drop.some((c) => getCardSingleClan(c) === vgClan) : false;
      return vgClan && player.soul.length >= 1 && player.hand.length >= 1 && hasTarget
        ? { canActivate: true }
        : { canActivate: false, reason: 'Soul / มือ / เป้าหมายในดรอปไม่พอ' };
    }
    case 'THESFALT_LOOK':
      return player.playedNormalOrderThisTurn && player.soul.length >= 1 && player.deck.length > 0
        ? { canActivate: true }
        : { canActivate: false, reason: 'Soul < 1 หรือยังไม่ได้เล่น Normal Order' };
    case 'CALIBRE_LOOK':
      return canPayCbWithDiscount(player, 1, 'OTHER') && player.soul.length >= 1 && player.deck.length > 0
        ? { canActivate: true }
        : { canActivate: false, reason: 'CB(1) หรือ SB(1) ไม่พอ' };
    case 'TOLPAZ_RESOLVE':
      return getTolpazEligibleRideDeckCards(player).length >= 2 && player.deck.length > 0
        ? { canActivate: true }
        : { canActivate: false, reason: 'การ์ด Ride Deck ใน Soul/Drop น้อยกว่า 2 ใบ' };
    case 'SEMIAS_PLACE':
      return getGenerationBreakCount(player) >= 1 && Boolean(player.vanguard && isLuardName(player.vanguard.card)) && player.deck.length > 0
        ? { canActivate: true }
        : { canActivate: false, reason: 'ไม่ครบเงื่อนไข GB1 / ลูอาร์ด / กองการ์ด' };
    case 'CYBER_TWIN_CALL':
      return hasCyberEndCrest(player) && canPayCbWithDiscount(player, 1) && (player.bindZone || []).some((c) => !isSentinelCard(c))
        ? { canActivate: true }
        : { canActivate: false, reason: 'CB(1) หรือการ์ดใน Bind Zone ไม่พอ' };
    case 'CYBER_JORMUNGANDR_CALL':
      return hasCyberEndCrest(player) && player.drop.some((c) => hasCyberDragonClanOrName(c))
        ? { canActivate: true }
        : { canActivate: false, reason: 'ไม่มี <ไซเบอร์ ดราก้อน> ใน Drop Zone' };
    case 'VELOCIDROME_SOUL_CALL':
      return !hasSameNameRearguard(player, 'ราชันนักล่าแห่งพงไพร เวโลซิโดรม') && player.soul.some((c) => isVelocidrome(c))
        ? { canActivate: true }
        : { canActivate: false, reason: 'มีเวโลซิโดรมบนสนามแล้ว หรือไม่อยู่ในโซล' };
    case 'VALSTRAX_VG_ATTACK': {
      const minRgs = Number(entry.meta?.minRgs ?? 2);
      if (!canPayCbWithDiscount(player, 1, 'VANGUARD')) {
        return { canActivate: false, reason: 'Damage หงายไม่พอจ่าย CB(1)' };
      }
      return getOccupiedRcZones(player).length >= minRgs
        ? { canActivate: true }
        : { canActivate: false, reason: `ต้องการ RG บนสนามอย่างน้อย ${minRgs} ใบ` };
    }
    case 'KING_LUDROTH_ATTACK':
      return player.soul.length >= 1 && player.drop.some((c) => isLudrothG1(c))
        ? { canActivate: true }
        : { canActivate: false, reason: 'Soul < 1 หรือไม่มี ลูดรอธ G1 ในดรอป' };
    case 'ESPERARIDEA_STAND':
      return player.soul.length >= 1 ? { canActivate: true } : { canActivate: false, reason: 'Soul < 1' };
    case 'SATSUKI_SHO_STAND': {
      const cbOk = player.damage.filter((d) => d.isFaceUp).length >= 2;
      const hasRested = getOccupiedRcZones(player).some((z) => player.rearguards[z as keyof typeof player.rearguards]?.isRested);
      return cbOk && player.soul.length >= 1 && hasRested
        ? { canActivate: true }
        : { canActivate: false, reason: 'CB(2), SB(1) หรือเรียร์การ์ดสภาพ Rest ไม่พอ' };
    }
    case 'TACHYON_G3_ATTACK':
      return player.soul.length >= 1 ? { canActivate: true } : { canActivate: false, reason: 'Soul < 1' };
    case 'TACHYON_EXP_ATTACK':
      return player.soul.some((c) => c.name.includes('ทาคิออน') || c.name.toLowerCase().includes('tachyon'))
        ? { canActivate: true }
        : { canActivate: false, reason: 'ไม่มี ทาคิออน ในโซล' };
    case 'HEOSWAROG_ATTACK':
      return !player.heoswarogAttackUsedThisTurn && canPayCbWithDiscount(player, 1, 'VANGUARD') && (player.gZone?.some((c) => !c.isFaceUp) ?? false)
        ? { canActivate: true }
        : { canActivate: false, reason: 'CB(1) หรือ G Zone คว่ำหน้าไม่พอ' };
    case 'CYBER_TWIN_ATTACK':
      return (player.bindZone?.length || 0) >= 2 ? { canActivate: true } : { canActivate: false, reason: 'Bind Zone < 2' };
    case 'MEGAFLEET_ATTACK':
      return canPayCbWithDiscount(player, 1, 'OTHER') &&
        player.drop.some((c) => (c.cardType === 'NORMAL_UNIT' || c.cardType === 'TRIGGER_UNIT') && hasCyberDragonClanOrName(c))
        ? { canActivate: true }
        : { canActivate: false, reason: 'CB(1) หรือเป้าหมายในดรอปไม่พอ' };
    case 'CHIMERATECH_RAMPAGE_ATTACK':
      return !player.chimeratechRampageUsedThisTurn &&
        countDistinctSoulNames(player.soul) >= 2 &&
        (player.gZone?.some((c) => !c.isFaceUp) ?? false) &&
        player.hand.some((c) => isCyberDragonName(c))
        ? { canActivate: true }
        : { canActivate: false, reason: 'SB(2 ต่างชื่อ) / G Zone / มือไม่พอ' };
    case 'DRAGDRIVER_ATTACK':
      return !player.dragdriverUsedThisTurn &&
        canPayCbWithDiscount(player, 1, 'VANGUARD') &&
        (player.gZone?.some((c) => !c.isFaceUp) ?? false)
        ? { canActivate: true }
        : { canActivate: false, reason: 'Damage หงายไม่พอจ่าย CB(1) หรือไม่มี G-Unit คว่ำหน้า' };
    case 'DRAGSTRIDER_ATTACK':
      return getOccupiedRcZones(player).length >= 2 && player.hand.some((c) => c.grade === 3 && isLuardName(c))
        ? { canActivate: true }
        : { canActivate: false, reason: 'ต้องการ RG บนสนาม ≥ 2 ใบ และ G3 ลูอาร์ดบนมือ ≥ 1 ใบ' };
    case 'MORFESSA_ATTACK':
      return getFaceUpGZoneCount(player) >= 2 &&
        canPayCbWithDiscount(player, 1, 'OTHER') &&
        player.deck.some((c) => hasRitualAbility(c) && c.name !== 'แดรกวิซาร์ด, โมลเฟสซ่า' && !c.cardType.includes('ORDER') && c.cardType !== 'G_UNIT')
        ? { canActivate: true }
        : { canActivate: false, reason: 'G Zone หงาย < 2 หรือ CB(1) ไม่พอ' };
    case 'PARILIS_GUARD': {
      const pz = entry.meta?.parilisZone as UnitZone | undefined;
      const u = pz && pz !== 'VC' ? player.rearguards[pz as keyof typeof player.rearguards] : null;
      return state.currentAttack && state.currentAttack.step === 'GUARD_STEP' && u && (u.card.id.startsWith('keter-parilis') || u.card.name === 'เวทมนตร์แห่งลมหมุน พาริริส')
        ? { canActivate: true }
        : { canActivate: false, reason: 'พาริริสไม่ได้อยู่บน (RC) หรือพ้นช่วงป้องกันแล้ว' };
    }
    case 'ABYSSAL_OWL_EOT': {
      const owls = player.drop.filter((c) => c.id.startsWith('keter-abyssal-owl') || c.name === 'อบิซัล•โอล');
      return hasRitual(player, 3) && owls.length >= 2 && player.damage.some((d) => !d.isFaceUp)
        ? { canActivate: true }
        : { canActivate: false, reason: 'Ritual < 3 / อบิซัล•โอล ในดรอป < 2 / ไม่มี Damage คว่ำ' };
    }
    case 'LUARD_CREST_EOT':
      return !player.luardCrestEotUsedThisTurn && player.drop.some((c) => c.triggerType === 'CRITICAL')
        ? { canActivate: true }
        : { canActivate: false, reason: 'ไม่มี Critical ทริกเกอร์ใน Drop Zone' };
    case 'CYBER_END_CREST_RECYCLE':
      return !player.cyberEndCrestRecycleUsedThisTurn && player.drop.some((c) => isCyberDragonName(c))
        ? { canActivate: true }
        : { canActivate: false, reason: 'ไม่มีไซเบอร์ ดราก้อนใน Drop Zone' };
    case 'DS_SCHWART_SPARDA_RIDE':
      return player.deck.length > 0
        ? { canActivate: true }
        : { canActivate: false, reason: 'กองการ์ดว่างเปล่า' };
    case 'DS_TURAN_DYNA_RIDE':
      return player.soul.some(
        (c) =>
          c.id.startsWith('ds-astroea-g1') ||
          c.id.startsWith('ds-astroea-g2') ||
          c.name.includes('ชวาร์ต=สปาร์ด้า') ||
          c.name.includes('ทูรัน=ไดน่า')
      )
        ? { canActivate: true }
        : { canActivate: false, reason: 'ไม่มีการ์ดเป้าหมายในโซล' };
    case 'DS_UNICA_ATTACK':
      return player.soul.length >= 3
        ? { canActivate: true }
        : { canActivate: false, reason: 'Soul ไม่พอจ่าย SB(3)' };
    case 'DS_BICO_MASQUES_ATTACK':
      return canPayCbWithDiscount(player, 1, 'VANGUARD') && player.soul.length >= 3
        ? { canActivate: true }
        : { canActivate: false, reason: 'CB(1) หรือ SB(3) ไม่พอ' };
    case 'DS_IRUM_BOOST':
      return player.vanguard && isAlmajestarName(player.vanguard.card) && (player.hand.some(isTriggerCard) || player.drop.some(isTriggerCard))
        ? { canActivate: true }
        : { canActivate: false, reason: 'ไม่มีทริกเกอร์ในมือ/ดรอป หรือ VG ไม่ใช่ อัลมาเจสต้า' };
    case 'DS_FALCRACIA_ATTACK':
      return player.drop.some((c) => c.nation === 'Dark States' || c.secondaryNation === 'Dark States')
        ? { canActivate: true }
        : { canActivate: false, reason: 'ไม่มีการ์ด Dark States ในดรอปโซน' };
    case 'DS_FALCRACIA_EOT': {
      const fz = entry.meta?.zone as UnitZone | undefined;
      const fu = fz && fz !== 'VC' ? player.rearguards[fz as keyof typeof player.rearguards] : null;
      return fu && (fu.card.id.startsWith('ds-servant-falcracia') || fu.card.name.includes('ฟาลคราเซีย')) && (player.vanguard?.card.grade || 0) >= 4
        ? { canActivate: true }
        : { canActivate: false, reason: 'VG ไม่ใช่ G4+ หรือยูนิตไม่อยู่บนสนาม' };
    }
    case 'DS_LAMINA_RIDE_DISCARD': {
      const hasLamina = player.drop.some((c) => c.id.startsWith('ds-lamina') || c.name.includes('เลมีนา'));
      return player.soul.length >= 1 && hasLamina
        ? { canActivate: true }
        : { canActivate: false, reason: 'Soul ไม่พอ SB(1) หรือไม่มีเลมีนาในดรอป' };
    }
    case 'DS_LAMINA_PLACE_HAND': {
      const vgG = player.vanguard?.card.grade || 0;
      const hasCallableSoul = player.soul.some(
        (c) => !c.cardType.includes('ORDER') && c.cardType !== 'CREST' && c.cardType !== 'G_UNIT' && c.cardType !== 'MARKER' && c.grade <= vgG
      );
      return player.personaRideUsedThisTurn && canPayCbWithDiscount(player, 1, 'OTHER') && hasCallableSoul
        ? { canActivate: true }
        : { canActivate: false, reason: 'CB(1) ไม่พอ หรือไม่มีการ์ดคอลได้ในโซล' };
    }
    case 'DS_DEMON_SHERIDDER_PLACE':
      return canPayCbWithDiscount(player, 1, 'OTHER') && getAvailableDragontreeMarkers(player).length > 0 && getEmptyDragontreeMarkerZones(player).length > 0
        ? { canActivate: true }
        : { canActivate: false, reason: 'CB(1) ไม่พอ หรือไม่มี Marker / RC ว่าง' };
    case 'DS_SKULL_CHEMDA_PLACE':
      return canPayCbWithDiscount(player, 1, 'OTHER') && player.soul.length >= 1
        ? { canActivate: true }
        : { canActivate: false, reason: 'CB(1) หรือ SB(1) ไม่พอ' };
    case 'DS_GRIFFON_PLACE':
      return player.vanguard && isAlmajestarName(player.vanguard.card) && player.drop.some(isTriggerCard)
        ? { canActivate: true }
        : { canActivate: false, reason: 'ไม่มีทริกเกอร์ในดรอป หรือ VG ไม่ใช่ อัลมาเจสต้า' };
    case 'STO_ROROWA_G1_TOKEN':
      return { canActivate: true };
    case 'STO_ROROWA_G2_TOKEN':
      return getOccupiedRcZones(player).length >= 1
        ? { canActivate: true }
        : { canActivate: false, reason: 'ไม่มีเรียร์การ์ดบนสนามสำหรับรีไทร์' };
    case 'STO_BLACK_TEARS_VC':
      return player.drop.some((c) => c.cardType === 'NORMAL_ORDER' || c.cardType === 'ORDER')
        ? { canActivate: true }
        : { canActivate: false, reason: 'ไม่มีนอมอลออเดอร์ในดรอปโซน' };
    case 'STO_ELMEDA_PLACE':
      return getTolpazEligibleRideDeckCards(player).length >= 2
        ? { canActivate: true }
        : { canActivate: false, reason: 'มีการ์ดที่เคยอยู่ใน Ride Deck ไม่ถึง 2 ใบใน Soul/Drop' };
    case 'STO_DIANTHA_PLACE': {
      const hasCallableDrop = player.drop.some(
        (c) =>
          !c.cardType.includes('ORDER') &&
          c.cardType !== 'CREST' &&
          c.cardType !== 'G_UNIT' &&
          c.cardType !== 'MARKER' &&
          c.grade <= 3
      );
      return (player.vanguard?.card.grade || 0) >= 3 && canPayCbWithDiscount(player, 1, 'OTHER') && hasCallableDrop
        ? { canActivate: true }
        : { canActivate: false, reason: 'VG < G3 / CB(1) ไม่พอ / ไม่มีเป้าหมายเกรด 3- ใน Drop' };
    }
    case 'STO_ROSARIUM_PLACE':
      return getOccupiedRcZones(player).filter((z) => z !== entry.meta?.zone).length >= 1
        ? { canActivate: true }
        : { canActivate: false, reason: 'ไม่มีเรียร์การ์ดใบอื่นสำหรับรีไทร์' };
    case 'STO_SALVIA_PLACE':
      return (player.vanguard?.card.grade || 0) >= 3
        ? { canActivate: true }
        : { canActivate: false, reason: 'VG ยังไม่เป็นเกรด 3 หรือสูงกว่า' };
    case 'STO_RAPHAELOS_PLACE':
      return canPayCbWithDiscount(player, 1, 'OTHER')
        ? { canActivate: true }
        : { canActivate: false, reason: 'CB(1) ไม่พอ' };
    case 'STO_MARGARET_DISCARD':
      return player.soul.length >= 1 && player.drop.some((c) => c.id.startsWith('sto-margaret') || c.name.includes('มาร์กาเร็ต'))
        ? { canActivate: true }
        : { canActivate: false, reason: 'Soul ไม่พอ SB(1) หรือมาร์กาเร็ตไม่อยู่ใน Drop' };
    case 'STO_MARGARET_PLACE':
      return Boolean(player.personaRideUsedThisTurn) && canPayCbWithDiscount(player, 1, 'OTHER')
        ? { canActivate: true }
        : { canActivate: false, reason: 'ยังไม่ Persona Ride หรือ CB(1) ไม่พอ' };
    case 'STO_FESTOSO_PLACE':
      return Boolean(player.vanguard && isLianornName(player.vanguard.card)) && canPayCbWithDiscount(player, 1, 'OTHER') && player.deck.length > 0
        ? { canActivate: true }
        : { canActivate: false, reason: 'VG ไม่ใช่เลียร์นอร์น / CB(1) ไม่พอ / กองหมด' };
    case 'STO_DEPS_ELI_PLACE':
      return canPayCbWithDiscount(player, 1, 'OTHER') &&
        player.soul.length >= 1 &&
        getAvailableDragontreeMarkers(player).length > 0 &&
        getEmptyDragontreeMarkerZones(player).length > 0
        ? { canActivate: true }
        : { canActivate: false, reason: 'CB(1)/SB(1) ไม่พอ หรือไม่มีมาร์คเกอร์/ช่องว่าง' };
    case 'STO_LIANORN_G3_ATTACK':
      return player.soul.length >= 1 && player.hand.length >= 1
        ? { canActivate: true }
        : { canActivate: false, reason: 'Soul หรือ Hand ไม่พอจ่าย Cost' };
    case 'STO_LIANORN_G3_STAND_END':
      return (['RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).some((z) =>
        Boolean(player.rearguards[z as keyof typeof player.rearguards])
      )
        ? { canActivate: true }
        : { canActivate: false, reason: 'ไม่มีเรียร์การ์ดแถวหลัง' };
    case 'STO_LIANORN_MASQUES_ATTACK':
      return (['RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).some((z) => {
        const u = player.rearguards[z as keyof typeof player.rearguards];
        return Boolean(u && !u.isRested && canUnitBoost(u, player.vanguard, player));
      })
        ? { canActivate: true }
        : { canActivate: false, reason: 'ไม่มีเรียร์การ์ดแถวหลังที่ Stand และ Boost ได้' };
    case 'STO_LIANORN_MASQUES_STAND_END':
    case 'STO_LIANORN_VIVACE_STAND_END':
      return canPayCbWithDiscount(player, 1, 'VANGUARD')
        ? { canActivate: true }
        : { canActivate: false, reason: 'ไม่มีดาเมจหงายสำหรับจ่าย CB(1)' };
    case 'STO_ROSARIUM_ATTACK':
      return (['RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).some(
        (z) => z !== entry.meta?.attackerZone && Boolean(player.rearguards[z as keyof typeof player.rearguards])
      )
        ? { canActivate: true }
        : { canActivate: false, reason: 'ไม่มีเรียร์การ์ดแถวหลังใบอื่น' };
    case 'STO_LUSTER_STAND': {
      const lz = entry.meta?.zone as UnitZone | undefined;
      const lu = lz && lz !== 'VC' ? player.rearguards[lz as keyof typeof player.rearguards] : null;
      return lu && !lu.lusterStoodUsedThisTurn && player.soul.length >= 1
        ? { canActivate: true }
        : { canActivate: false, reason: 'Soul ไม่พอ SB(1) หรือใช้สกิลนี้แล้ว' };
    }
    case 'STO_ALANA_BOOST_END': {
      const az = entry.meta?.zone as UnitZone | undefined;
      const au = az && az !== 'VC' ? player.rearguards[az as keyof typeof player.rearguards] : null;
      return au
        ? { canActivate: true }
        : { canActivate: false, reason: 'อลาน่าไม่อยู่บนสนามแล้ว' };
    }
    case 'STO_ELENTIS_EOT': {
      const ez = entry.meta?.zone as UnitZone | undefined;
      const eu = ez && ez !== 'VC' ? player.rearguards[ez as keyof typeof player.rearguards] : null;
      return eu && (player.vgBoostCountThisTurn || 0) >= 3
        ? { canActivate: true }
        : { canActivate: false, reason: 'VG ยังถูกบูสต์ไม่ครบ 3 ครั้งในเทิร์นนี้' };
    }
    default:
      return opp ? { canActivate: true } : { canActivate: true };
  }
}

function activateSimultaneousSkillEntry(state: RoomState, entry: SimultaneousSkillEntry): boolean {
  const player = state.players[entry.playerId];
  if (!player) return false;
  const pid = entry.playerId;

  switch (entry.kind) {
    case 'LUMINOSITY_RETIRE': {
      state.pendingLuminosityRetire = {
        playerId: pid,
        cardName: String(entry.meta?.cardName || entry.card.name),
        fromEndTurn: Boolean(entry.meta?.fromEndTurn),
      };
      return true;
    }
    case 'ETERNAL_SUN_DISCARD': {
      state.pendingEternalSunDiscard = {
        playerId: pid,
        remainingPicks: Number(entry.meta?.remainingPicks ?? 1),
        vanguardCard: (entry.meta?.vanguardCard as Card) || player.vanguard?.card || entry.card,
        heartCard: (entry.meta?.heartCard as Card) || player.vanguard?.heartCard || entry.card,
      };
      return true;
    }
    case 'CYBER_END_ON_STRIDE': {
      state.pendingCyberEndOnStride = { playerId: pid };
      return true;
    }
    case 'CYBER_SOUL_CALL': {
      const sIdx = player.soul.findIndex(
        (c) => c.id.startsWith('bg-cyber-eternal-light') || c.name === 'จักรกลแสงนิรันดร์ ไซเบอร์ ดราก้อน'
      );
      if (sIdx === -1) return false;
      player.cyberEternalLightPromptedThisTurn = true;
      state.pendingCyberSoulCall = { playerId: pid, soulIndex: sIdx, card: player.soul[sIdx] };
      return true;
    }
    case 'CHIMERATECH_RAMPAGE_PLACE': {
      player.chimeratechRampagePlaceResolvedThisTurn = true;
      state.pendingChimeratechRampagePlace = { playerId: pid };
      return true;
    }
    case 'MAPLE_DROP_CALL': {
      const dIdx = player.drop.findIndex((c) => c.id.startsWith('sto-keter-maple') || c.name.includes('เมเปิล'));
      if (dIdx === -1 || hasFieldUnitWithName(player, 'เมเปิล')) return false;
      state.pendingMapleDropCall = { playerId: pid, dropIndex: dIdx };
      return true;
    }
    case 'LUARD_ON_STRIDE': {
      state.pendingLuardOnStride = { playerId: pid };
      return true;
    }
    case 'LUARD_G2_DROP_CALL': {
      const liaIdx = player.drop.findIndex(
        (c) => c.id.startsWith('keter-luard-g2') || c.name === 'แดรกวิซาร์ด, เลียร์•ฟาล'
      );
      if (liaIdx === -1) return false;
      state.pendingLuardG2DropCall = { playerId: pid, dropIndex: liaIdx };
      return true;
    }
    case 'LUARD_G2_RODE': {
      state.pendingLuardG2Rode = { playerId: pid };
      return true;
    }
    case 'RINO_SEARCH_TRICKSTAR': {
      state.pendingDeckSearch = {
        id: `search-${Date.now()}`,
        playerId: pid,
        purpose: 'RINO_SEARCH_TRICKSTAR',
        title: 'ค้นหา "ทริกสตาร์" จากกองการ์ดเพื่อคอลลง RC',
        targetCardName: 'ทริกสตาร์',
        actionType: 'CALL_TO_RC',
      };
      return true;
    }
    case 'REIYU_SEARCH_VAIRINA': {
      state.pendingDeckSearch = {
        id: `search-${Date.now()}`,
        playerId: pid,
        purpose: 'REIYU_SEARCH_VAIRINA',
        title: 'COST[SB1]: ค้นหา "เวลรีนา" จากกองการ์ดขึ้นมือ',
        targetCardName: 'เวลรีนา',
        actionType: 'ADD_TO_HAND',
        requiresSb1: true,
      };
      return true;
    }
    case 'TACHYON_G2_RIDE': {
      const top5 = player.deck.slice(0, 5);
      if (top5.length === 0) return false;
      state.pendingTachyonG2Ride = { playerId: pid, top5Cards: top5 };
      return true;
    }
    case 'TACHYON_EXP_RIDE': {
      const isNonRegalisOrder = (c: Card) => {
        const isResearchOrField = c.race === 'งานวิจัย' || c.race === 'สนาม' || c.name.includes('Sho') || c.name.includes('วิจัย') || c.name.includes('สนาม') || c.id.includes('order-');
        const isRegalis = c.skillText.includes('Regalis Piece') || c.skillText.includes('เรกาลิส');
        return isResearchOrField && !isRegalis;
      };
      const candidates = [
        ...player.deck.map((c, i) => ({ source: 'DECK' as const, index: i, card: c })).filter((x) => isNonRegalisOrder(x.card)),
        ...player.drop.map((c, i) => ({ source: 'DROP' as const, index: i, card: c })).filter((x) => isNonRegalisOrder(x.card)),
      ];
      if (candidates.length === 0) return false;
      state.pendingTachyonExpRide = { playerId: pid, candidates };
      return true;
    }
    case 'UMA_FIELD_SEARCH': {
      const isFieldOrder = (c: Card) =>
        c.race === 'สนาม' ||
        c.id.startsWith('order-yayoi-sho') ||
        c.id.startsWith('order-satsuki-sho') ||
        c.id.startsWith('order-hopeful-stakes') ||
        c.name.includes('Yayoi') ||
        c.name.includes('Satsuki') ||
        c.name.includes('Hopeful') ||
        c.name.includes('โฮปฟูล');
      const candidates = [
        ...player.deck.map((c, i) => ({ source: 'DECK' as const, index: i, card: c })).filter((x) => isFieldOrder(x.card)),
        ...player.hand.map((c, i) => ({ source: 'HAND' as const, index: i, card: c })).filter((x) => isFieldOrder(x.card)),
        ...player.drop.map((c, i) => ({ source: 'DROP' as const, index: i, card: c })).filter((x) => isFieldOrder(x.card)),
      ];
      if (candidates.length === 0) return false;
      state.pendingUmaFieldSearch = { playerId: pid, candidates };
      return true;
    }
    case 'CYBER_TOP7': {
      const top7 = player.deck.slice(0, Math.min(7, player.deck.length));
      if (top7.length === 0) return false;
      state.pendingCyberTop7 = { playerId: pid, top7Cards: top7 };
      return true;
    }
    case 'VALSTRAX_G1_SEARCH': {
      state.pendingValstraxG1Search = { playerId: pid };
      return true;
    }
    case 'VALSTRAX_G2_RODE': {
      state.pendingValstraxG2Rode = { playerId: pid, chainG3Place: Boolean(entry.meta?.chainG3Place) };
      return true;
    }
    case 'VALSTRAX_G3_PLACE': {
      state.pendingValstraxG3Place = { playerId: pid };
      return true;
    }
    case 'HIMENA_SEARCH': {
      state.pendingHimenaSearch = { playerId: pid, cards: player.deck.slice(0, 7) };
      return true;
    }
    case 'RETSUJI_RECOVERY': {
      state.pendingRetsuji = { playerId: pid };
      return true;
    }
    case 'POCKET_SEARCH': {
      const ordCount = player.orderZone.filter((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma').length;
      const topCards = player.deck.slice(0, Math.min(ordCount, player.deck.length));
      if (topCards.length === 0) return false;
      state.pendingPocketSearch = { playerId: pid, topCards };
      return true;
    }
    case 'SCARLET_CALL': {
      state.pendingScarletCall = { playerId: pid, zone: (entry.meta?.zone as UnitZone) || 'RC_FRONT_LEFT' };
      return true;
    }
    case 'NACHSTER_CALL': {
      state.pendingNachsterCall = { playerId: pid, zone: (entry.meta?.zone as UnitZone) || 'RC_FRONT_LEFT' };
      return true;
    }
    case 'MIKANI_AUTO_SC': {
      state.pendingMikaniAutoSc = { playerId: pid, zone: (entry.meta?.zone as UnitZone) || 'RC_BACK_CENTER' };
      return true;
    }
    case 'DIERIN_DROP': {
      const singleClan = getCardSingleClan(player.vanguard?.card) || String(entry.meta?.singleClan || '');
      if (!singleClan) return false;
      state.pendingDierinDrop = { playerId: pid, singleClan };
      return true;
    }
    case 'THESFALT_LOOK': {
      const top5Cards = player.deck.slice(0, Math.min(5, player.deck.length));
      if (top5Cards.length === 0) return false;
      state.pendingThesfaltLook = { playerId: pid, top5Cards };
      return true;
    }
    case 'CALIBRE_LOOK': {
      const top3Cards = player.deck.slice(0, Math.min(3, player.deck.length));
      if (top3Cards.length === 0) return false;
      state.pendingCalibreLook = { playerId: pid, top3Cards };
      return true;
    }
    case 'TOLPAZ_RESOLVE': {
      const top5Cards = player.deck.slice(0, Math.min(5, player.deck.length));
      if (top5Cards.length === 0) return false;
      state.pendingTolpazResolve = {
        playerId: pid,
        mode: (entry.meta?.mode as 'RC' | 'GC') || 'RC',
        zone: entry.meta?.zone as UnitZone | undefined,
        top5Cards,
      };
      return true;
    }
    case 'SEMIAS_PLACE': {
      const top2Cards = player.deck.slice(0, Math.min(2, player.deck.length));
      if (top2Cards.length === 0) return false;
      state.pendingSemiasPlace = { playerId: pid, top2Cards };
      return true;
    }
    case 'CYBER_TWIN_CALL': {
      state.pendingCyberTwinCall = { playerId: pid };
      return true;
    }
    case 'CYBER_JORMUNGANDR_CALL': {
      state.pendingCyberJormungandrCall = { playerId: pid, zone: (entry.meta?.zone as UnitZone) || 'RC_FRONT_LEFT' };
      return true;
    }
    case 'VELOCIDROME_SOUL_CALL': {
      if (state.currentAttack) state.currentAttack.velocidromeSoulEligibleAtAttack = false;
      state.pendingVelocidromeSoulCall = { playerId: pid };
      return true;
    }
    case 'VALSTRAX_VG_ATTACK': {
      state.pendingValstraxVgAttack = {
        playerId: pid,
        variant: (entry.meta?.variant as 'BASE_G3' | 'WRATH_G3') || 'BASE_G3',
        minRgs: Number(entry.meta?.minRgs ?? 2),
      };
      return true;
    }
    case 'KING_LUDROTH_ATTACK': {
      state.pendingKingLudrothAttack = {
        playerId: pid,
        attackerZone: (entry.meta?.attackerZone as UnitZone) || state.currentAttack?.attackerZone || 'RC_FRONT_LEFT',
      };
      return true;
    }
    case 'ESPERARIDEA_STAND': {
      const candidateZones = ((entry.meta?.candidateZones as UnitZone[]) || []).filter((z) => {
        const u = player.rearguards[z as keyof typeof player.rearguards];
        return u && u.isRested;
      });
      if (candidateZones.length === 0) return false;
      state.pendingEsperarideaStand = {
        playerId: pid,
        zone: candidateZones[0],
        candidateZones,
        maxSelectable: candidateZones.length,
      };
      return true;
    }
    case 'SATSUKI_SHO_STAND': {
      const orderCards = player.orderZone.filter((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma');
      state.pendingSatsukiShoStand = { playerId: pid, maxSelectable: Math.floor(orderCards.length / 2) };
      return true;
    }
    case 'TACHYON_G3_ATTACK': {
      const orderCards = player.orderZone.filter((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma');
      const researchCards = orderCards.filter(
        (c) =>
          c.race === 'งานวิจัย' ||
          c.name.includes('วิจัย') ||
          c.id.includes('research') ||
          c.id.includes('medicine') ||
          c.id.includes('sugar') ||
          c.id.includes('max-speed') ||
          c.id.includes('help-me-cafe')
      );
      state.pendingTachyonG3Attack = {
        playerId: pid,
        soulCards: [...player.soul],
        orderCount: orderCards.length,
        researchCount: researchCards.length,
      };
      return true;
    }
    case 'TACHYON_EXP_ATTACK': {
      const tIdx = player.soul.findIndex((c) => c.name.includes('ทาคิออน') || c.name.toLowerCase().includes('tachyon'));
      if (tIdx === -1) return false;
      const orderCards = player.orderZone.filter((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma');
      const maxCrit = orderCards.length >= 6 ? 2 : orderCards.length >= 5 ? 1 : 0;
      state.pendingTachyonExpAttack = {
        playerId: pid,
        soulCard: player.soul[tIdx],
        soulIndex: tIdx,
        orderCount: orderCards.length,
        maxCritTargets: maxCrit,
      };
      return true;
    }
    case 'HEOSWAROG_ATTACK': {
      state.pendingHeoswarogAttack = { playerId: pid };
      return true;
    }
    case 'CYBER_TWIN_ATTACK': {
      state.pendingCyberTwinAttack = {
        playerId: pid,
        attackerZone: (entry.meta?.attackerZone as UnitZone) || state.currentAttack?.attackerZone || 'RC_FRONT_LEFT',
      };
      return true;
    }
    case 'MEGAFLEET_ATTACK': {
      state.pendingMegafleetAttack = {
        playerId: pid,
        attackerZone: (entry.meta?.attackerZone as UnitZone) || state.currentAttack?.attackerZone || 'RC_FRONT_LEFT',
      };
      return true;
    }
    case 'CHIMERATECH_RAMPAGE_ATTACK': {
      state.pendingChimeratechRampageAttack = { playerId: pid };
      return true;
    }
    case 'DRAGDRIVER_ATTACK': {
      state.pendingDragdriverAttack = { playerId: pid };
      return true;
    }
    case 'DRAGSTRIDER_ATTACK': {
      state.pendingDragstriderAttack = { playerId: pid };
      return true;
    }
    case 'MORFESSA_ATTACK': {
      state.pendingMorfessaAttack = {
        playerId: pid,
        attackerZone: (entry.meta?.attackerZone as UnitZone) || state.currentAttack?.attackerZone || 'RC_FRONT_LEFT',
      };
      return true;
    }
    case 'PARILIS_GUARD': {
      const pz = entry.meta?.parilisZone as UnitZone | undefined;
      if (!pz) return false;
      state.pendingParilisGuard = { playerId: pid, parilisZone: pz };
      return true;
    }
    case 'ABYSSAL_OWL_EOT': {
      state.pendingAbyssalOwlEot = { playerId: pid };
      return true;
    }
    case 'LUARD_CREST_EOT': {
      state.pendingLuardCrestEot = { playerId: pid };
      return true;
    }
    case 'CYBER_END_CREST_RECYCLE': {
      state.pendingCyberEndCrestRecycle = { playerId: pid };
      return true;
    }
    case 'DS_SCHWART_SPARDA_RIDE': {
      startSoulChargeSequence(state, pid, 2, 'SCHWART_SPARDA_RIDE');
      return true;
    }
    case 'DS_TURAN_DYNA_RIDE': {
      state.pendingDarkStatesSkill = { playerId: pid, kind: 'TURAN_DYNA_RIDE', card: entry.card };
      return true;
    }
    case 'DS_UNICA_ATTACK': {
      state.pendingDarkStatesSkill = { playerId: pid, kind: 'UNICA_ATTACK', card: entry.card };
      return true;
    }
    case 'DS_BICO_MASQUES_ATTACK': {
      if (pid !== 'bot-player') {
        const effCb = getEffectiveCbCost(player, 1, 'VANGUARD');
        const steps: CostStep[] = [];
        if (effCb > 0) {
          steps.push({ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` });
        }
        steps.push({ kind: 'SB', count: 3, label: 'Soul Blast (3)' });
        state.pendingDarkStatesSkill = { playerId: pid, kind: 'BICO_MASQUES_COST', card: entry.card };
        state.pendingCostPrompt = buildCostPrompt(
          pid,
          `จ่าย COST: ${entry.card.name}`,
          'ขั้นตอนที่ 1: จ่าย Cost [CB(1) -> SB(3)] (คริติคอลทริกเกอร์ที่ถูก SB จะถูกไบนด์)',
          steps,
          { type: 'DS_SKILL_CONFIRM', confirm: true },
          true
        );
        return true;
      }
      state.pendingDarkStatesSkill = { playerId: pid, kind: 'BICO_MASQUES_ATTACK', card: entry.card };
      return true;
    }
    case 'DS_IRUM_BOOST': {
      const iz = entry.meta?.zone as UnitZone | undefined;
      state.pendingDarkStatesSkill = {
        playerId: pid,
        kind: 'IRUM_CAPRICORNUS_BOOST',
        card: entry.card,
        zone: iz,
        sourceZone: iz,
      };
      return true;
    }
    case 'DS_FALCRACIA_ATTACK': {
      const fz = (entry.meta?.attackerZone as UnitZone) || state.currentAttack?.attackerZone;
      state.pendingDarkStatesSkill = {
        playerId: pid,
        kind: 'FALCRACIA_ATTACK',
        card: entry.card,
        zone: fz,
        sourceZone: fz,
      };
      return true;
    }
    case 'DS_FALCRACIA_EOT': {
      const fz = entry.meta?.zone as UnitZone | undefined;
      state.pendingDarkStatesSkill = {
        playerId: pid,
        kind: 'FALCRACIA_EOT',
        card: entry.card,
        zone: fz,
        sourceZone: fz,
      };
      return true;
    }
    case 'DS_LAMINA_RIDE_DISCARD': {
      state.pendingDarkStatesSkill = { playerId: pid, kind: 'LAMINA_RIDE_DISCARD', card: entry.card };
      return true;
    }
    case 'DS_LAMINA_PLACE_HAND': {
      const lz = entry.meta?.zone as UnitZone | undefined;
      state.pendingDarkStatesSkill = {
        playerId: pid,
        kind: 'LAMINA_PLACE_HAND',
        card: entry.card,
        zone: lz,
        sourceZone: lz,
      };
      return true;
    }
    case 'DS_DEMON_SHERIDDER_PLACE': {
      const dz = entry.meta?.zone as UnitZone | undefined;
      state.pendingDarkStatesSkill = {
        playerId: pid,
        kind: 'DEMON_SHERIDDER_PLACE',
        card: entry.card,
        zone: dz,
        sourceZone: dz,
      };
      return true;
    }
    case 'DS_SKULL_CHEMDA_PLACE': {
      const sz = entry.meta?.zone as UnitZone | undefined;
      if (pid !== 'bot-player') {
        const effCb = getEffectiveCbCost(player, 1, 'OTHER');
        const steps: CostStep[] = [];
        if (effCb > 0) {
          steps.push({ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` });
        }
        steps.push({ kind: 'SB', count: 1, label: 'Soul Blast (1)' });
        state.pendingDarkStatesSkill = {
          playerId: pid,
          kind: 'SKULL_CHEMDA_COST',
          card: entry.card,
          zone: sz,
          sourceZone: sz,
        };
        state.pendingCostPrompt = buildCostPrompt(
          pid,
          `จ่าย COST: ${entry.card.name}`,
          'ขั้นตอนที่ 1: จ่าย Cost [CB(1) -> SB(1)] ก่อนวางมาร์คเกอร์และค้นหามาสก์•ออฟ•ฮิวดรากรัม',
          steps,
          { type: 'DS_SKILL_CONFIRM', confirm: true },
          true
        );
        return true;
      }
      state.pendingDarkStatesSkill = {
        playerId: pid,
        kind: 'SKULL_CHEMDA_PLACE',
        card: entry.card,
        zone: sz,
        sourceZone: sz,
      };
      return true;
    }
    case 'DS_GRIFFON_PLACE': {
      const gz = entry.meta?.zone as UnitZone | undefined;
      state.pendingDarkStatesSkill = {
        playerId: pid,
        kind: 'GRIFFON_PLACE',
        card: entry.card,
        zone: gz,
        sourceZone: gz,
      };
      return true;
    }
    case 'STO_ROROWA_G1_TOKEN':
      state.pendingStoicheiaSkill = { playerId: pid, kind: 'ROROWA_G1_TOKEN', card: entry.card };
      return true;
    case 'STO_ROROWA_G2_TOKEN':
      state.pendingStoicheiaSkill = { playerId: pid, kind: 'ROROWA_G2_TOKEN', card: entry.card };
      return true;
    case 'STO_BLACK_TEARS_VC':
      state.pendingStoicheiaSkill = { playerId: pid, kind: 'BLACK_TEARS_VC', card: entry.card };
      return true;
    case 'STO_ELMEDA_PLACE': {
      const ez = entry.meta?.zone as UnitZone | undefined;
      state.pendingStoicheiaSkill = { playerId: pid, kind: 'ELMEDA_PLACE', card: entry.card, zone: ez, sourceZone: ez };
      return true;
    }
    case 'STO_DIANTHA_PLACE': {
      const dz = entry.meta?.zone as UnitZone | undefined;
      state.pendingStoicheiaSkill = { playerId: pid, kind: 'DIANTHA_PLACE', card: entry.card, zone: dz, sourceZone: dz };
      return true;
    }
    case 'STO_ROSARIUM_PLACE': {
      const rz = entry.meta?.zone as UnitZone | undefined;
      state.pendingStoicheiaSkill = { playerId: pid, kind: 'ROSARIUM_PLACE', card: entry.card, zone: rz, sourceZone: rz };
      return true;
    }
    case 'STO_SALVIA_PLACE': {
      const sz = entry.meta?.zone as UnitZone | undefined;
      state.pendingStoicheiaSkill = { playerId: pid, kind: 'SALVIA_PLACE', card: entry.card, zone: sz, sourceZone: sz };
      return true;
    }
    case 'STO_RAPHAELOS_PLACE': {
      const rz = entry.meta?.zone as UnitZone | undefined;
      state.pendingStoicheiaSkill = { playerId: pid, kind: 'RAPHAELOS_PLACE', card: entry.card, zone: rz, sourceZone: rz };
      return true;
    }
    case 'STO_MARGARET_DISCARD':
      state.pendingStoicheiaSkill = { playerId: pid, kind: 'MARGARET_DISCARD', card: entry.card };
      return true;
    case 'STO_MARGARET_PLACE': {
      const mz = entry.meta?.zone as UnitZone | undefined;
      state.pendingStoicheiaSkill = { playerId: pid, kind: 'MARGARET_PLACE', card: entry.card, zone: mz, sourceZone: mz };
      return true;
    }
    case 'STO_FESTOSO_PLACE': {
      const fz = entry.meta?.zone as UnitZone | undefined;
      state.pendingStoicheiaSkill = { playerId: pid, kind: 'FESTOSO_PLACE', card: entry.card, zone: fz, sourceZone: fz };
      return true;
    }
    case 'STO_DEPS_ELI_PLACE': {
      const ez = entry.meta?.zone as UnitZone | undefined;
      if (pid !== 'bot-player') {
        const effCb = getEffectiveCbCost(player, 1, 'OTHER');
        const steps: CostStep[] = [];
        if (effCb > 0) {
          steps.push({ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` });
        }
        steps.push({ kind: 'SB', count: 1, label: 'Soul Blast (1)' });
        state.pendingStoicheiaSkill = {
          playerId: pid,
          kind: 'DEPS_ELI_COST',
          card: entry.card,
          zone: ez,
          sourceZone: ez,
        };
        state.pendingCostPrompt = buildCostPrompt(
          pid,
          `จ่าย COST: ${entry.card.name}`,
          'จ่าย [CB(1), SB(1)] เพื่อวางมาร์คเกอร์พฤกษามังกรและค้นหา "มาสก์•ออฟ•ฮิวดรากรัม"',
          steps,
          { type: 'STO_SKILL_CONFIRM', confirm: true },
          true
        );
        return true;
      }
      state.pendingStoicheiaSkill = { playerId: pid, kind: 'DEPS_ELI_PLACE', card: entry.card, zone: ez, sourceZone: ez };
      return true;
    }
    case 'STO_LIANORN_G3_ATTACK':
      state.pendingStoicheiaSkill = { playerId: pid, kind: 'LIANORN_G3_ATTACK', card: entry.card, zone: 'VC', sourceZone: 'VC' };
      return true;
    case 'STO_LIANORN_G3_STAND_END':
      state.pendingStoicheiaSkill = {
        playerId: pid,
        kind: 'LIANORN_G3_STAND_END',
        card: entry.card,
        zone: 'VC',
        sourceZone: 'VC',
        vgBattlePower: typeof entry.meta?.vgBattlePower === 'number' ? entry.meta.vgBattlePower : undefined,
      };
      return true;
    case 'STO_LIANORN_MASQUES_ATTACK':
      state.pendingStoicheiaSkill = { playerId: pid, kind: 'LIANORN_MASQUES_ATTACK', card: entry.card, zone: 'VC', sourceZone: 'VC' };
      return true;
    case 'STO_LIANORN_MASQUES_STAND_END':
      state.pendingStoicheiaSkill = {
        playerId: pid,
        kind: 'LIANORN_MASQUES_STAND_END',
        card: entry.card,
        zone: 'VC',
        sourceZone: 'VC',
        vgBattlePower: typeof entry.meta?.vgBattlePower === 'number' ? entry.meta.vgBattlePower : undefined,
      };
      return true;
    case 'STO_LIANORN_VIVACE_STAND_END':
      state.pendingStoicheiaSkill = {
        playerId: pid,
        kind: 'LIANORN_VIVACE_STAND_END',
        card: entry.card,
        zone: 'VC',
        sourceZone: 'VC',
        vgBattlePower: typeof entry.meta?.vgBattlePower === 'number' ? entry.meta.vgBattlePower : undefined,
      };
      return true;
    case 'STO_ROSARIUM_ATTACK': {
      const az = entry.meta?.attackerZone as UnitZone | undefined;
      state.pendingStoicheiaSkill = { playerId: pid, kind: 'ROSARIUM_ATTACK', card: entry.card, zone: az, sourceZone: az };
      return true;
    }
    case 'STO_LUSTER_STAND': {
      const lz = entry.meta?.zone as UnitZone | undefined;
      state.pendingStoicheiaSkill = {
        playerId: pid,
        kind: 'LUSTER_STAND',
        card: entry.card,
        zone: lz,
        sourceZone: lz,
        vgBattlePower: typeof entry.meta?.vgBattlePower === 'number' ? entry.meta.vgBattlePower : undefined,
      };
      return true;
    }
    case 'STO_ALANA_BOOST_END': {
      const az = entry.meta?.zone as UnitZone | undefined;
      state.pendingStoicheiaSkill = { playerId: pid, kind: 'ALANA_BOOST_END', card: entry.card, zone: az, sourceZone: az, boostedZone: az };
      return true;
    }
    case 'STO_ELENTIS_EOT': {
      const ez = entry.meta?.zone as UnitZone | undefined;
      state.pendingStoicheiaSkill = { playerId: pid, kind: 'ELENTIS_EOT', card: entry.card, zone: ez, sourceZone: ez };
      return true;
    }
    default:
      return false;
  }
}

function flushSimultaneousSkillQueue(state: RoomState): void {
  let safety = 0;
  while (safety < 30) {
    safety++;
    if (hasAnyIndividualSkillPrompt(state)) {
      return;
    }
    const queue = state.pendingSimultaneousSkills || [];
    if (queue.length === 0) {
      if (state.pendingEotContinuationPlayerId) {
        const eotPid = state.pendingEotContinuationPlayerId;
        state.pendingEotContinuationPlayerId = null;
        enterEndPhaseFreeze(state, eotPid);
        if (state.phase === 'END') return;
      }
      return;
    }

    const priorityPid = queue.some((s) => s.playerId === state.activePlayerId)
      ? state.activePlayerId
      : queue[0].playerId;
    const pidEntries = queue.filter((s) => s.playerId === priorityPid);

    if (priorityPid === 'bot-player') {
      return;
    }

    if (pidEntries.length >= 2) {
      // Stamp every entry in this 2+ simultaneous batch so the final remaining skill still requires user confirmation
      pidEntries.forEach((entry) => {
        entry.confirmLastInBatch = true;
      });
      // Wait for user order choice in SimultaneousSkillsModal
      return;
    }

    // Only 1 ability in queue for this player
    const sole = pidEntries[0];
    if (sole.confirmLastInBatch) {
      // Wait for explicit confirmation/skip in SimultaneousSkillsModal even on the final skill of a 2+ batch
      return;
    }
    const readiness = evaluateSimultaneousSkillReadiness(state, sole);
    if (!readiness.canActivate) {
      // Keep insufficient-cost/condition skill in queue so SimultaneousSkillsModal displays it disabled until the user skips
      return;
    }
    const idxInQueue = queue.findIndex((s) => s.id === sole.id);
    if (idxInQueue !== -1) {
      queue.splice(idxInQueue, 1);
    }
    const opened = activateSimultaneousSkillEntry(state, sole);
    if (opened) {
      return;
    }
  }
}

export function isSentinelCard(card: Card | null | undefined): boolean {
  if (!card) return false;
  if (card.isSentinel) return true;
  if (card.name.includes('พิทักษ์')) return true;
  if (
    card.skillText.startsWith('พิทักษ์') ||
    card.skillText.includes('\nพิทักษ์') ||
    card.skillText.includes('[พิทักษ์]') ||
    card.skillText.includes('CONT : พิทักษ์') ||
    card.skillText.includes('CONT: พิทักษ์')
  ) {
    return true;
  }
  return false;
}

export function hasTripleDrive(unit: FieldUnit | null | undefined): boolean {
  if (!unit) return false;
  if (unit.card.grade >= 4) return true;
  if (
    unit.card.skillText.includes('ทริปเปิลไดรฟ์') ||
    unit.card.skillText.toLowerCase().includes('triple drive')
  ) {
    return true;
  }
  return false;
}

export function isElementariaSanctitude(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.id.startsWith('order-elementaria-sanctitude') || card.name.includes('เอเลเมนทาเรีย');
}

export function resolveBaseCardId(cardId: string): string {
  return cardId
    .replace(/-inst-clone-[a-z0-9-]+$/i, '')
    .replace(/-inst-\d+-\d+$/i, '')
    .replace(/-inst-.*$/i, '');
}

export function findBaseCardById(cardId: string): Card | undefined {
  if (CARD_DATABASE[cardId]) return CARD_DATABASE[cardId];
  const baseId = resolveBaseCardId(cardId);
  if (CARD_DATABASE[baseId]) return CARD_DATABASE[baseId];
  return undefined;
}

export function canPlayElementariaSanctitude(
  defender: PlayerField | null | undefined,
  attacker: PlayerField | null | undefined
): { canPlay: boolean; isFree: boolean; reason?: string } {
  if (!defender) return { canPlay: false, isFree: false, reason: 'ไม่พบข้อมูลผู้เล่น' };
  if (defender.playedBlitzOrderThisTurn) {
    return { canPlay: false, isFree: false, reason: 'เล่น Blitz Order ได้เพียงเทิร์นละ 1 ใบเท่านั้น' };
  }
  const myVgGrade = defender.vanguard?.card.grade || 0;
  if (myVgGrade < 1) {
    return { canPlay: false, isFree: false, reason: 'แวนการ์ดของคุณต้องเป็นเกรด 1 ขึ้นไป' };
  }
  const oppTriple = hasTripleDrive(attacker?.vanguard);
  if (oppTriple) {
    return { canPlay: true, isFree: true };
  }
  if (myVgGrade <= 3) {
    if (defender.hand.length >= 2) {
      return { canPlay: true, isFree: false };
    }
    return { canPlay: false, isFree: false, reason: 'ต้องมีการ์ดบนมืออีก 1 ใบเพื่อทิ้งเป็น COST' };
  }
  return {
    canPlay: false,
    isFree: false,
    reason: 'แวนการ์ดของคุณเป็นเกรด 4+ และคู่แข่งไม่มีทริปเปิลไดรฟ์',
  };
}

export function isGoAheadMikani(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.id.startsWith('dual-go-ahead-mikani') || card.name === 'โก·อเฮด มิคานิ';
}

export function countDistinctSoulNames(soul: Card[] | null | undefined): number {
  if (!soul || soul.length === 0) return 0;
  const seen = new Set<string>();
  soul.forEach((card, idx) => {
    if (isGoAheadMikani(card)) {
      seen.add(`__go_ahead_mikani_${idx}`);
    } else {
      seen.add(card.name);
    }
  });
  return seen.size;
}

export function areDistinctSoulCards(cards: Card[]): boolean {
  const seen = new Set<string>();
  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    if (isGoAheadMikani(card)) continue; // Each Go Ahead Mikani in soul counts as a distinct card name
    if (seen.has(card.name)) return false;
    seen.add(card.name);
  }
  return true;
}

export function getFaceUpGZoneCount(player: PlayerField | null | undefined): number {
  if (!player || !player.gZone) return 0;
  return player.gZone.filter((c) => c.isFaceUp).length;
}

export function getGenerationBreakCount(player: PlayerField | null | undefined): number {
  if (!player) return 0;
  return getFaceUpGZoneCount(player) + (player.vanguard?.card.cardType === 'G_UNIT' ? 1 : 0);
}

export function isValstraxName(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.name.includes('วัลสแตรกซ์');
}

export function isWrathValstrax(card: Card | null | undefined): boolean {
  if (!card) return false;
  return (
    card.id.startsWith('de-valstrax-g3-wrath') ||
    card.name === 'มังกรเพลิงพิโรธ ผู้เผาผลาญนภา วัลสแตรกซ์'
  );
}

export function isBaseG3Valstrax(card: Card | null | undefined): boolean {
  if (!card) return false;
  return (
    (card.id.startsWith('de-valstrax-g3') && !card.id.startsWith('de-valstrax-g3-wrath')) ||
    card.name === 'มังกรอุกกาบาตเพลิงสีชาด ผู้แหวกม่านฟ้า วัลสแตรกซ์'
  );
}

export function isEpiothOrLudrothName(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.name.includes('เอพิออธ') || card.name.includes('ลูดรอธ');
}

export function isRuinedPinnacleName(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.name.includes('รูนด์ เพนนาเคิล');
}

export function isLudrothG1(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.id.startsWith('de-ludroth-g1') || card.name === 'อสูรธาราวารี ลูดรอธ';
}

export function isEpiothG1(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.id.startsWith('de-epioth-g1') || card.name === 'มัจฉาวารี เอพิออธ';
}

export function isKingLudroth(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.id.startsWith('de-ludroth-king') || card.name === 'ราชันอสูรวารีเกล็ดทอง ลูดรอธ';
}

export function isVelocidrome(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.id.startsWith('de-velocidrome') || card.name === 'ราชันนักล่าแห่งพงไพร เวโลซิโดรม';
}

export function isRuinedPinnacleG3(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.id.startsWith('de-ruined-pinnacle-g3') || card.name === 'ยอดปราการสูญสิ้นแห่งบรรพกาล รูนด์ เพนนาเคิล';
}

export function isRuinedPinnacleG2(card: Card | null | undefined): boolean {
  if (!card) return false;
  return card.id.startsWith('de-ruined-pinnacle-g2') || card.name === 'ปราสาทร้างบนยอดผา สะพานข้ามเมฆา รูนด์ เพนนาเคิล';
}

export type CbDiscountSource = 'VANGUARD' | 'HEART' | 'OTHER';

export function getOrderZoneVgCbDiscount(player: PlayerField | null | undefined): number {
  if (!player || player.damage.length !== 5) return 0;
  if (!player.vanguard || !isValstraxName(player.vanguard.card)) return 0;
  return (player.orderZone || []).filter((c) => isRuinedPinnacleG2(c)).length;
}

function maybeLogRuinedPinnacleAutoDiscount(nextState: RoomState, playerId: string): void {
  const p = nextState.players[playerId];
  if (!p || getOrderZoneVgCbDiscount(p) <= 0 || !p.vanguard) return;
  nextState.logs = logEvent(
    nextState.logs,
    playerId,
    p.name,
    `⚡ [AUTO][ออเดอร์โซน] ปราสาทร้างบนยอดผา สะพานข้ามเมฆา รูนด์ เพนนาเคิล ทำงานอัตโนมัติ (ดาเมจครบ 5 ใบ): ค่าคอสต์ของ [${p.vanguard.card.name}] ลดลง CB(1)!`,
    'SKILL'
  );
}

export function getCbDiscountForSource(player: PlayerField, source: CbDiscountSource): number {
  if (source === 'VANGUARD') {
    return (player.cbDiscountVgThisTurn || 0) + (player.cbDiscountThisTurn || 0) + getOrderZoneVgCbDiscount(player);
  }
  if (source === 'HEART') {
    return (player.cbDiscountHeartThisTurn || 0) + (player.cbDiscountThisTurn || 0);
  }
  return 0;
}

export function getEffectiveCbCost(
  player: PlayerField,
  baseCost: number,
  source: CbDiscountSource = 'OTHER'
): number {
  return Math.max(0, baseCost - getCbDiscountForSource(player, source));
}

export function canPayCbWithDiscount(
  player: PlayerField,
  baseCost: number,
  source: CbDiscountSource = 'OTHER'
): boolean {
  const effectiveCost = getEffectiveCbCost(player, baseCost, source);
  if (effectiveCost === 0) return true;
  const faceUpCount = player.damage.filter((d) => d.isFaceUp).length;
  return faceUpCount >= effectiveCost;
}

export function payCbWithDiscount(
  player: PlayerField,
  baseCost: number,
  source: CbDiscountSource = 'OTHER',
  chosenDamageIndices?: number[]
): boolean {
  if (!canPayCbWithDiscount(player, baseCost, source)) return false;

  const expectedEffectiveCost = getEffectiveCbCost(player, baseCost, source);
  if (chosenDamageIndices !== undefined && expectedEffectiveCost > 0) {
    const unique = Array.from(new Set(chosenDamageIndices)).filter(
      (idx) => idx >= 0 && idx < player.damage.length && player.damage[idx].isFaceUp
    );
    if (unique.length !== expectedEffectiveCost) return false;
  }

  let remainingDiscountBudget = baseCost;
  let discountUsed = 0;

  if (source === 'VANGUARD') {
    const orderDiscount = getOrderZoneVgCbDiscount(player);
    if (orderDiscount > 0 && remainingDiscountBudget > 0) {
      const used = Math.min(remainingDiscountBudget, orderDiscount);
      remainingDiscountBudget -= used;
      discountUsed += used;
    }
  }

  if (source === 'VANGUARD' && remainingDiscountBudget > 0 && (player.cbDiscountVgThisTurn || 0) > 0) {
    const used = Math.min(remainingDiscountBudget, player.cbDiscountVgThisTurn || 0);
    player.cbDiscountVgThisTurn = (player.cbDiscountVgThisTurn || 0) - used;
    remainingDiscountBudget -= used;
    discountUsed += used;
  } else if (source === 'HEART' && (player.cbDiscountHeartThisTurn || 0) > 0) {
    const used = Math.min(remainingDiscountBudget, player.cbDiscountHeartThisTurn || 0);
    player.cbDiscountHeartThisTurn = (player.cbDiscountHeartThisTurn || 0) - used;
    remainingDiscountBudget -= used;
    discountUsed += used;
  }

  if (source !== 'OTHER' && remainingDiscountBudget > 0 && (player.cbDiscountThisTurn || 0) > 0) {
    const used = Math.min(remainingDiscountBudget, player.cbDiscountThisTurn || 0);
    player.cbDiscountThisTurn = (player.cbDiscountThisTurn || 0) - used;
    discountUsed += used;
  }

  let remaining = baseCost - discountUsed;
  if (remaining <= 0) return true;

  if (chosenDamageIndices !== undefined) {
    const unique = Array.from(new Set(chosenDamageIndices)).filter(
      (idx) => idx >= 0 && idx < player.damage.length && player.damage[idx].isFaceUp
    );
    unique.slice(0, remaining).forEach((idx) => {
      player.damage[idx].isFaceUp = false;
    });
    return true;
  }

  const normalFirstIndices = pickNormalFirstFaceUpDamageIndices(player, remaining);
  normalFirstIndices.forEach((idx) => {
    player.damage[idx].isFaceUp = false;
    remaining--;
  });
  return remaining === 0;
}

export function applyCounterCharge(
  player: PlayerField,
  count: number,
  chosenDamageIndices?: number[]
): Card[] {
  const faceDownCount = player.damage.filter((d) => !d.isFaceUp).length;
  const needed = Math.min(count, faceDownCount);
  if (needed <= 0) return [];

  const flipped: Card[] = [];
  if (chosenDamageIndices && chosenDamageIndices.length > 0) {
    const unique = Array.from(new Set(chosenDamageIndices)).filter(
      (idx) => idx >= 0 && idx < player.damage.length && !player.damage[idx].isFaceUp
    );
    unique.slice(0, needed).forEach((idx) => {
      player.damage[idx].isFaceUp = true;
      flipped.push(player.damage[idx].card);
    });
    if (flipped.length === needed) return flipped;
  }

  for (let i = 0; i < player.damage.length && flipped.length < needed; i++) {
    if (!player.damage[i].isFaceUp) {
      player.damage[i].isFaceUp = true;
      flipped.push(player.damage[i].card);
    }
  }
  return flipped;
}

export function applySoulBlast(
  player: PlayerField,
  count: number,
  chosenSoulIndices?: number[],
  options?: {
    distinctNames?: boolean;
    excludeSoulIndices?: number[];
    requiredNameKeywords?: string[];
  }
): Card[] | null {
  if (count <= 0) return [];
  if (player.soul.length < count) return null;

  const excluded = new Set(options?.excludeSoulIndices || []);
  const keywords = options?.requiredNameKeywords;

  const isEligibleCard = (idx: number): boolean => {
    if (idx < 0 || idx >= player.soul.length || excluded.has(idx)) return false;
    const card = player.soul[idx];
    if (keywords && keywords.length > 0) {
      const lower = card.name.toLowerCase();
      if (!keywords.some((kw) => lower.includes(kw.toLowerCase()))) return false;
    }
    return true;
  };

  if (chosenSoulIndices !== undefined) {
    const unique = Array.from(new Set(chosenSoulIndices)).filter(isEligibleCard);
    if (unique.length !== count) return null;
    const pickedCards = unique.map((i) => player.soul[i]);
    if (options?.distinctNames && !areDistinctSoulCards(pickedCards)) return null;

    const blasted: Card[] = [];
    unique.sort((a, b) => b - a).forEach((idx) => {
      const card = player.soul.splice(idx, 1)[0];
      discardSoulBlastedCard(player, card);
      blasted.push(card);
    });
    return blasted;
  }

  // Fallback automatic selection (for bot or legacy)
  const fallbackIndices: number[] = [];
  const seen = new Set<string>();
  for (let i = player.soul.length - 1; i >= 0 && fallbackIndices.length < count; i--) {
    if (!isEligibleCard(i)) continue;
    const c = player.soul[i];
    if (options?.distinctNames && !isGoAheadMikani(c)) {
      if (seen.has(c.name)) continue;
      seen.add(c.name);
    }
    fallbackIndices.push(i);
  }
  if (fallbackIndices.length < count) return null;

  const blasted: Card[] = [];
  fallbackIndices.sort((a, b) => b - a).forEach((idx) => {
    const card = player.soul.splice(idx, 1)[0];
    discardSoulBlastedCard(player, card);
    blasted.push(card);
  });
  return blasted;
}

export function discardSoulBlastedCard(player: PlayerField, card: Card): void {
  if (!card.isTestClone) {
    player.drop.push(card);
  }
}

function finalizeSoulChargeSequence(
  nextState: RoomState,
  playerId: string,
  purpose: NonNullable<RoomState['pendingSoulCharge']>['purpose'],
  chargedCards: Card[],
  meta?: NonNullable<RoomState['pendingSoulCharge']>['meta']
): void {
  const player = nextState.players[playerId];
  if (!player) return;

  if (purpose === 'SCHWART_SPARDA_RIDE') {
    const hasCritTrig = chargedCards.some((c) => c.triggerType === 'CRITICAL');
    let drawMsg = '';
    if (hasCritTrig && player.deck.length > 0) {
      drawCardFromDeckToHand(nextState, playerId);
      drawMsg = ` (SC พบคริติคอลทริกเกอร์ ➔ จั่วการ์ด 1 ใบ!)`;
    }
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `✦ สกิล [AUTO] ของ [อัลมาเจสต้า ชวาร์ต=สปาร์ด้า]: S-Charge (${chargedCards.length}) [${chargedCards.map((c) => c.name).join(', ')}]${drawMsg}`,
      'SKILL'
    );
  } else if (purpose === 'GRUDGE_CAGE') {
    const scName = chargedCards.map((c) => c.name).join(', ');
    const maxCallGrade = Math.min(3, player.vanguard?.card.grade ?? 3);
    const eligibleSoul = player.soul.filter(
      (c) =>
        !c.cardType.includes('ORDER') &&
        c.cardType !== 'CREST' &&
        c.cardType !== 'G_UNIT' &&
        c.cardType !== 'MARKER' &&
        c.grade <= maxCallGrade
    );
    if (eligibleSoul.length === 0) {
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `📜 เล่น Order [${meta?.orderCard?.name || 'กรงแห่งดาวชั่วร้าย'}]: [S-Charge(${chargedCards.length})]${scName ? ` (${scName})` : ''} (ไม่มียูนิตเกรด 3 หรือต่ำกว่าในโซลสำหรับคอล)`,
        'SKILL'
      );
    } else {
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `📜 เล่น Order [${meta?.orderCard?.name || 'กรงแห่งดาวชั่วร้าย'}]: [S-Charge(${chargedCards.length})]${scName ? ` (${scName})` : ''} ➔ เลือกยูนิตเกรด 3 หรือต่ำกว่าจากโซล 1 ใบเพื่อคอล!`,
        'SKILL'
      );
      nextState.pendingDarkStatesSkill = {
        playerId,
        kind: 'GRUDGE_CAGE_ORDER',
        orderCard: meta?.orderCard,
      };
    }
  } else if (purpose === 'LAMINA_SC') {
    const scName = chargedCards.map((c) => c.name).join(', ');
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `⚡ สกิล [AUTO][RC] ของ [${meta?.cardName || 'เลมีนา'}]: [S-Charge(${chargedCards.length})]${scName ? ` (${scName})` : ''}!`,
      'SKILL'
    );
  } else if (purpose === 'MIKANI_SC') {
    const scName = chargedCards.map((c) => c.name).join(', ');
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `✦ สกิล [AUTO][R] ของ [โก·อเฮด มิคานิ]: [S-Charge ${chargedCards.length}]${scName ? ` นำ [${scName}]` : ''} เข้าโซล!`,
      'SKILL'
    );
  } else if (purpose === 'LUMINOSITY_SC') {
    const scMsg = chargedCards.length > 0 ? `S-Charge(${chargedCards.length}) [${chargedCards.map((c) => c.name).join(', ')}] และ ` : '';
    if (player.vanguard) {
      player.vanguard.tempPower += 5000;
      if (
        nextState.currentAttack &&
        nextState.currentAttack.step !== 'DONE' &&
        nextState.activePlayerId === playerId &&
        nextState.currentAttack.attackerZone === 'VC'
      ) {
        nextState.currentAttack.totalAttackerPower += 5000;
      }
    }
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `✦ สกิล [AUTO] ของ [${meta?.cardName || 'ลูมินอซิตี้'}]: ${scMsg}แวนการ์ดได้รับ [Power]+5,000 จนจบเทิร์น!`,
      'SKILL'
    );
    if (meta?.fromEndTurn && !nextState.pendingEotContinuationPlayerId) {
      proceedAfterHeoswarogEndTurn(nextState, playerId);
    }
  } else if (purpose === 'STO_ELMEDA_SC') {
    const scMsg =
      chargedCards.length > 0
        ? `S-Charge(${chargedCards.length}) [${chargedCards.map((c) => c.name).join(', ')}]`
        : 'กองการ์ดว่างเปล่า';
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `💎 สกิล [AUTO][RC] ของ [สัตว์อัญมณีเขียว เอลเมด้า]: ${scMsg}!`,
      'SKILL'
    );
    if (playerId === 'bot-player') {
      const vg = player.vanguard;
      if (vg) vg.tempPower += 5000;
    } else {
      nextState.pendingStoicheiaSkill = {
        playerId,
        kind: 'ELMEDA_BUFF_PICK',
        card: CARD_DATABASE['sto-elmeda'],
      };
    }
  } else {
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `[Soul Charge ${chargedCards.length}]: Charged ${chargedCards.map((c) => c.name).join(', ')}.`,
      'SKILL'
    );
  }
}

export function startSoulChargeSequence(
  nextState: RoomState,
  playerId: string,
  count: number,
  purpose: NonNullable<RoomState['pendingSoulCharge']>['purpose'],
  meta?: NonNullable<RoomState['pendingSoulCharge']>['meta']
): void {
  const player = nextState.players[playerId];
  if (!player) return;
  const actualCount = Math.min(count, player.deck.length);
  if (actualCount <= 0) {
    nextState.pendingSoulCharge = null;
    finalizeSoulChargeSequence(nextState, playerId, purpose, [], meta);
    return;
  }

  if (playerId === 'bot-player') {
    const charged = player.deck.splice(0, actualCount);
    player.soul.push(...charged);
    pushVisualEvent(nextState, 'SC_REVEAL', playerId, charged);
    nextState.pendingSoulCharge = null;
    finalizeSoulChargeSequence(nextState, playerId, purpose, charged, meta);
    return;
  }

  const firstCard = player.deck.shift()!;
  player.triggerZone = firstCard;
  nextState.pendingSoulCharge = {
    id: `psc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    playerId,
    remainingCount: actualCount - 1,
    totalCount: actualCount,
    chargedCards: [],
    purpose,
    meta,
  };
  nextState.pendingCheckReveal = {
    id: `sc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    playerId,
    card: firstCard,
    isDamageCheck: false,
    isSoulCharge: true,
    checkIndex: 1,
    totalChecks: actualCount,
  };
}

export function applyDamageHeal(
  player: PlayerField,
  count: number,
  chosenDamageIndices?: number[]
): { card: Card; slotIndex: number }[] {
  const needed = Math.min(count, player.damage.length);
  if (needed <= 0) return [];

  let indices: number[] = [];
  if (chosenDamageIndices && chosenDamageIndices.length > 0) {
    indices = Array.from(new Set(chosenDamageIndices))
      .filter((idx) => idx >= 0 && idx < player.damage.length)
      .slice(0, needed);
  }
  if (indices.length < needed) {
    for (let i = player.damage.length - 1; i >= 0 && indices.length < needed; i--) {
      if (!indices.includes(i)) indices.push(i);
    }
  }

  const healed: { card: Card; slotIndex: number }[] = [];
  indices.sort((a, b) => b - a).forEach((idx) => {
    const removed = player.damage.splice(idx, 1)[0];
    player.drop.push(removed.card);
    healed.push({ card: removed.card, slotIndex: idx });
  });
  return healed;
}

function buildCostPrompt(
  playerId: string,
  title: string,
  description: string,
  steps: CostStep[],
  pendingAction: GameAction,
  canCancel: boolean = true
): PendingCostPrompt {
  return {
    id: `cost-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    playerId,
    title,
    description,
    steps,
    pendingAction,
    canCancel,
  };
}

export function addToPlayerBind(player: PlayerField, ...cards: Card[]): void {
  if (!player.bindZone) player.bindZone = [];
  player.bindZone.push(...cards);
  player.boundThisTurnCount = (player.boundThisTurnCount || 0) + cards.length;
}

export function isProtectedByCyberEternity(defenderPlayer: PlayerField | null | undefined, targetZone: UnitZone): boolean {
  if (!defenderPlayer || !hasCyberEndCrest(defenderPlayer)) return false;
  const columnZones: UnitZone[] =
    targetZone === 'RC_FRONT_LEFT' || targetZone === 'RC_BACK_LEFT'
      ? ['RC_FRONT_LEFT', 'RC_BACK_LEFT']
      : targetZone === 'RC_FRONT_RIGHT' || targetZone === 'RC_BACK_RIGHT'
        ? ['RC_FRONT_RIGHT', 'RC_BACK_RIGHT']
        : targetZone === 'RC_BACK_CENTER'
          ? ['RC_BACK_CENTER']
          : [];
  return columnZones.some((z) => {
    const u = defenderPlayer.rearguards[z as keyof typeof defenderPlayer.rearguards];
    return !!u?.card && (u.card.id.startsWith('bg-cyber-eternity') || u.card.name.includes('เอเทอร์นิตี้'));
  });
}

export function isProtectedFromOpponentChoice(
  defenderPlayer: PlayerField | null | undefined,
  targetZone: UnitZone
): boolean {
  if (!defenderPlayer || targetZone === 'VC') return false;
  const unit = defenderPlayer.rearguards[targetZone as keyof typeof defenderPlayer.rearguards];
  if (!unit || !unit.card) return false;
  if (unit.card.id === 'de-005' || unit.card.name === 'ทริคสตาร์' || unit.card.name === 'ทริกสตาร์' || unit.card.name === 'Trickstar') {
    return true;
  }
  const oppHasSugar = defenderPlayer.orderZone.some(
    (c) => c.id === 'order-tachyon-sugar' || c.name.includes('นํ้าตาลจะช่วยเพิ่มความเร็ว')
  );
  if (
    oppHasSugar &&
    (unit.card.name.includes('พ็อกเก็จ') ||
      unit.card.name.includes('คาเฟ่') ||
      unit.card.name.includes('Pocket') ||
      unit.card.name.includes('Cafe'))
  ) {
    return true;
  }
  if (isProtectedByCyberEternity(defenderPlayer, targetZone)) {
    return true;
  }
  if ((unit.cannotBeChosenOppTurns || 0) > 0) {
    return true;
  }
  return false;
}

function triggerLeaveRcCyberDraw(nextState: RoomState, playerId: string, unit: FieldUnit | null | undefined): void {
  if (!unit || !unit.cyberDrawOnLeave) return;
  const player = nextState.players[playerId];
  if (!player) return;
  const drawn = drawCardFromDeckToHand(nextState, playerId);
  if (drawn) {
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `✦ สกิลจาก [ไซเบอร์ เอนด์ ดราก้อน]: [${unit.card.name}] ออกจากช่อง RC ด้วยความสามารถการ์ดคุณ ➔ จั่วการ์ด 1 ใบ (${drawn.name})!`,
      'SKILL'
    );
  }
}

function overwriteRcByAbility(
  nextState: RoomState,
  playerId: string,
  targetZone: UnitZone,
  newUnit: FieldUnit
): void {
  const player = nextState.players[playerId];
  if (!player || targetZone === 'VC') return;
  const existing = player.rearguards[targetZone as keyof typeof player.rearguards];
  if (existing) {
    const movedNonToken = disposeLeavingRcUnit(nextState, playerId, existing, 'DROP');
    if (movedNonToken) {
      triggerLeaveRcCyberDraw(nextState, playerId, existing);
      triggerLuminosityRetire(nextState, playerId, existing);
    }
  }
  cancelActiveAttackIfOverCalled(nextState, playerId, targetZone, newUnit.instanceId);
  player.rearguards[targetZone as keyof typeof player.rearguards] = newUnit;
}

export function pickNormalFirstFaceUpDamageIndices(player: PlayerField, count: number): number[] {
  if (count <= 0) return [];
  const faceUp = player.damage
    .map((d, idx) => ({ d, idx }))
    .filter(({ d }) => d.isFaceUp);
  faceUp.sort((a, b) => {
    const aIsTrigger = a.d.card.cardType === 'TRIGGER_UNIT' || Boolean(a.d.card.triggerType) ? 1 : 0;
    const bIsTrigger = b.d.card.cardType === 'TRIGGER_UNIT' || Boolean(b.d.card.triggerType) ? 1 : 0;
    if (aIsTrigger !== bIsTrigger) return aIsTrigger - bIsTrigger;
    return a.idx - b.idx;
  });
  return faceUp.slice(0, count).map((x) => x.idx);
}

export function shouldPreferBackRowForCard(card: Card): boolean {
  if (card.id.startsWith('keter-semias') || card.name === 'แดรกวิซาร์ด, เซมิอัส') return false;
  if (card.id === 'de-005' || card.name.includes('ทริกสตาร์') || card.name.includes('ทริคสตาร์')) return false;
  if (
    card.id.startsWith('ds-demon-sheridder') ||
    card.id.startsWith('ds-salgon') ||
    card.id.startsWith('ds-irum-capricornus') ||
    card.id.startsWith('ds-astroea-g1')
  ) {
    return true;
  }
  if (card.grade <= 1) return true;
  if (card.id.startsWith('manhattan-cafe') || card.name.includes('แมนฮัตตัน คาเฟ่')) return true;
  return false;
}

export function scoreBotCalledUnit(card: Card, isBattlePhase: boolean = false): number {
  if (card.cardType.includes('ORDER') || card.cardType === 'CREST' || card.cardType === 'G_UNIT') return -1000;
  if (card.triggerType || card.cardType === 'TRIGGER_UNIT') return -80 + Math.round((card.power || 0) / 1000);
  if (isSentinelCard(card)) return -40;

  let s = Math.round((card.power || 0) / 100);
  if (card.grade >= 2) s += 18;
  else if (card.grade === 1) s += 8;

  const id = card.id || '';
  const name = card.name || '';

  // Keter Sanctuary / Luard
  if (id.startsWith('keter-morfessa') || name === 'แดรกวิซาร์ด, โมลเฟสซ่า') s += isBattlePhase ? 130 : 120;
  else if (id.startsWith('keter-solemnize-dragon') || name === 'โซเลมคลาซ์•ดราก้อน') s += isBattlePhase ? 125 : 105;
  else if (id.startsWith('keter-thesfalt') || name === 'อัศวินผู้นำทัพ เทสฟอลต์') s += 95;
  else if (id.startsWith('keter-calibre') || name === 'อัศวินแห่งการผ่าประกาย คัลเบร') s += 78;
  else if (id.startsWith('keter-semias') || name === 'แดรกวิซาร์ด, เซมิอัส') s += isBattlePhase ? 52 : 85;
  else if (id.startsWith('keter-luminosity-wizard') || name === 'ลูมินอซิตี้•วิซาร์ด') s += isBattlePhase ? 95 : 58;
  else if (id.startsWith('keter-parilis') || name === 'เวทมนตร์แห่งลมหมุน พาริริส') s += isBattlePhase ? 30 : 62;
  else if (id.startsWith('keter-abyssal-owl') || name === 'อบิซัล•โอล') s += 42;
  else if (id.startsWith('keter-painkiller-angel') || name === 'เพนคิลเลอร์•แองเจิล') s += 48;
  else if (id.startsWith('keter-preservation-angel') || name === 'พรีเซอเวชั่น•แองเจิล') s += 55;
  else if (id.startsWith('keter-tolpaz') || name === 'สัตว์อัญมณีเหลือง ทอลพาส') s += isBattlePhase ? 50 : 64;
  // Dragon Empire / OverDress / Valstrax
  else if (id === 'de-008' || name.includes('เอ็กซ์เปคเตอร์')) s += 115;
  else if (id === 'de-007' || name.includes('วาริเอนเต้')) s += 110;
  else if (id === 'de-013' || name.includes('เอสเพรัล')) s += 110;
  else if (id === 'de-006' || name === 'เวลรีนา') s += 85;
  else if (id === 'de-005' || name.includes('ทริกสตาร์') || name.includes('ทริคสตาร์')) s += isBattlePhase ? 35 : 70;
  else if (isVelocidrome(card)) s += 115;
  else if (isKingLudroth(card)) s += 105;
  else if (isLudrothG1(card) || isEpiothG1(card)) s += 55;
  // Brandt Gate / Cyber Dragon
  else if (id.startsWith('bg-cyber-twin') || name === 'ไซเบอร์ ทวิน ดราก้อน') s += 105;
  else if (id.startsWith('bg-cyber-jormungandr') || name.includes('จอร์มุงการ์ดร์')) s += 102;
  else if (id.startsWith('bg-cyber-megafleet') || name.includes('เมกาฟลีท')) s += 112;
  else if (id.startsWith('bg-cyber-eternal-light') || name.includes('จักรกลแสงนิรันดร์')) s += 112;
  else if (id.startsWith('bg-cyber-nachster') || name.includes('นัคซ์สเตอร์')) s += 85;
  else if (id.startsWith('bg-cyber-eternity') || name.includes('เอเทอร์นิตี้')) s += 70;
  // Uma Musume / Stoicheia
  else if (id.startsWith('jungle-pocket') || name.includes('พ็อกเก็จ')) s += 105;
  else if (id.startsWith('daiwa-scarlet') || name.includes('สกาเล็ต')) s += 88;
  else if (id.startsWith('sto-keter-maple') || name.includes('เมเปิล')) s += 82;
  // Dark States / Almajestar / Masques
  else if (id.startsWith('ds-clean-sweep-dragon') || name.includes('คลีนสวีป')) s += 118;
  else if (id.startsWith('ds-kitschpeak-griffon') || name.includes('คิทช์พีค')) s += 112;
  else if (id.startsWith('ds-skull-chemda') || name.includes('สกัล•เคมด้า')) s += isBattlePhase ? 70 : 108;
  else if (id.startsWith('ds-servant-falcracia') || name.includes('ฟาลคราเซีย')) s += 105;
  else if (id.startsWith('ds-lamina') || name.includes('เลมีนา')) s += isBattlePhase ? 78 : 96;
  else if (id.startsWith('ds-demon-sheridder') || name.includes('เดม่อน•เชริเดอร์')) s += isBattlePhase ? 40 : 88;
  else if (id.startsWith('ds-irum-capricornus') || name.includes('ไอร์ม•แคพริคอร์นัส')) s += 68;
  else if (id.startsWith('ds-salgon') || name.includes('ซัลกอน')) s += 62;
  else if (id.startsWith('ds-astroea-g2') || name.includes('ทูรัน=ไดน่า')) s += 74;
  else if (id.startsWith('ds-astroea-g1') || name.includes('ชวาร์ต=สปาร์ด้า')) s += 66;

  return s;
}

export function pickSmartBotCallZone(
  player: PlayerField,
  cardToCall: Card,
  isBattlePhase: boolean,
  options?: {
    preferBackRow?: boolean;
    protectZones?: UnitZone[];
    onlyOverwriteIfNeededOrUpgrade?: boolean;
  }
): UnitZone | null {
  const protectSet = new Set<UnitZone>(options?.protectZones || []);
  const frontZones: UnitZone[] = ['RC_FRONT_RIGHT', 'RC_FRONT_LEFT'];
  const backZones: UnitZone[] = ['RC_BACK_CENTER', 'RC_BACK_LEFT', 'RC_BACK_RIGHT'];

  const getBoosterBehind = (fz: UnitZone): UnitZone =>
    fz === 'RC_FRONT_LEFT' ? 'RC_BACK_LEFT' : 'RC_BACK_RIGHT';
  const getFrontOfBooster = (bz: UnitZone): UnitZone =>
    bz === 'RC_BACK_LEFT' ? 'RC_FRONT_LEFT' : bz === 'RC_BACK_RIGHT' ? 'RC_FRONT_RIGHT' : 'VC';

  const isAttackerUnit =
    cardToCall.grade >= 2 ||
    cardToCall.power >= 9000 ||
    (isBattlePhase && cardToCall.power >= 8000 && !options?.preferBackRow);
  const canBoostCard =
    cardToCall.grade <= 1 ||
    cardToCall.skillText.includes('Boost') ||
    cardToCall.skillText.includes('บูสต์');

  const newScore = scoreBotCalledUnit(cardToCall, isBattlePhase);

  if (isBattlePhase) {
    // 1. Empty Front Row (prefer slot with a standing booster behind it)
    const emptyFront = frontZones
      .filter((z) => !protectSet.has(z) && !player.rearguards[z as keyof typeof player.rearguards])
      .sort((a, b) => {
        const ba = player.rearguards[getBoosterBehind(a) as keyof typeof player.rearguards];
        const bb = player.rearguards[getBoosterBehind(b) as keyof typeof player.rearguards];
        return (bb && !bb.isRested ? 1 : 0) - (ba && !ba.isRested ? 1 : 0);
      });
    if (emptyFront.length > 0 && (isAttackerUnit || !options?.preferBackRow)) {
      return emptyFront[0];
    }

    // 2. If calling a booster behind a standing front attacker/VG, prefer that empty Back Row slot
    if (options?.preferBackRow || !isAttackerUnit) {
      const emptyBackWithStandingFront = backZones
        .filter((z) => !protectSet.has(z) && !player.rearguards[z as keyof typeof player.rearguards])
        .sort((a, b) => {
          const fa = a === 'RC_BACK_CENTER' ? player.vanguard : player.rearguards[getFrontOfBooster(a) as keyof typeof player.rearguards];
          const fb = b === 'RC_BACK_CENTER' ? player.vanguard : player.rearguards[getFrontOfBooster(b) as keyof typeof player.rearguards];
          return (fb && !fb.isRested ? 2 : fb ? 1 : 0) - (fa && !fa.isRested ? 2 : fa ? 1 : 0);
        });
      if (emptyBackWithStandingFront.length > 0) {
        const bestBz = emptyBackWithStandingFront[0];
        const frontTarget =
          bestBz === 'RC_BACK_CENTER'
            ? player.vanguard
            : player.rearguards[getFrontOfBooster(bestBz) as keyof typeof player.rearguards];
        if (frontTarget && !frontTarget.isRested) {
          return bestBz;
        }
      }
    }

    // 3. Battle Phase OVER-CALL: Overwrite any RESTED front-row RG even if back-row slots are open,
    //    so strong attackers like Solemnize Dragon / Morfessa grant a brand-new attack wave!
    const restedFront = frontZones
      .filter((z) => {
        if (protectSet.has(z)) return false;
        const u = player.rearguards[z as keyof typeof player.rearguards];
        return Boolean(u && u.isRested);
      })
      .sort((a, b) => {
        const ua = player.rearguards[a as keyof typeof player.rearguards]!;
        const ub = player.rearguards[b as keyof typeof player.rearguards]!;
        const ba = player.rearguards[getBoosterBehind(a) as keyof typeof player.rearguards];
        const bb = player.rearguards[getBoosterBehind(b) as keyof typeof player.rearguards];
        const valA = scoreBotCalledUnit(ua.card, true) - (ba && !ba.isRested ? 40 : 0);
        const valB = scoreBotCalledUnit(ub.card, true) - (bb && !bb.isRested ? 40 : 0);
        return valA - valB;
      });
    if (restedFront.length > 0 && isAttackerUnit) {
      return restedFront[0];
    }

    // 4. Empty Back Row fallback
    const emptyBack = backZones.find((z) => !protectSet.has(z) && !player.rearguards[z as keyof typeof player.rearguards]);
    if (emptyBack) return emptyBack;

    // 5. All RCs full in Battle Phase: overwrite rested front, rested back (if booster), or strictly weaker front unit
    if (restedFront.length > 0) return restedFront[0];
    const restedBack = backZones
      .filter((z) => !protectSet.has(z) && player.rearguards[z as keyof typeof player.rearguards]?.isRested)
      .sort((a, b) => {
        const ua = player.rearguards[a as keyof typeof player.rearguards]!;
        const ub = player.rearguards[b as keyof typeof player.rearguards]!;
        return scoreBotCalledUnit(ua.card, true) - scoreBotCalledUnit(ub.card, true);
      });
    if (restedBack.length > 0 && canBoostCard) return restedBack[0];

    const weakerFront = frontZones
      .filter((z) => {
        if (protectSet.has(z)) return false;
        const u = player.rearguards[z as keyof typeof player.rearguards];
        return u && !u.isOverDressed && scoreBotCalledUnit(u.card, true) + 15 < newScore;
      })
      .sort((a, b) => {
        const ua = player.rearguards[a as keyof typeof player.rearguards]!;
        const ub = player.rearguards[b as keyof typeof player.rearguards]!;
        return scoreBotCalledUnit(ua.card, true) - scoreBotCalledUnit(ub.card, true);
      });
    if (weakerFront.length > 0) return weakerFront[0];

    return options?.onlyOverwriteIfNeededOrUpgrade ? null : frontZones[0];
  }

  // Main / Ride Phase
  if (options?.preferBackRow || (!isAttackerUnit && canBoostCard)) {
    const emptyBack = backZones
      .filter((z) => !protectSet.has(z) && !player.rearguards[z as keyof typeof player.rearguards])
      .sort((a, b) => {
        const hasFa =
          a === 'RC_BACK_CENTER'
            ? player.vanguard
              ? 2
              : 0
            : player.rearguards[getFrontOfBooster(a) as keyof typeof player.rearguards]
              ? 1
              : 0;
        const hasFb =
          b === 'RC_BACK_CENTER'
            ? player.vanguard
              ? 2
              : 0
            : player.rearguards[getFrontOfBooster(b) as keyof typeof player.rearguards]
              ? 1
              : 0;
        return hasFb - hasFa;
      });
    if (emptyBack.length > 0) return emptyBack[0];

    const weakerBack = backZones
      .filter((z) => {
        if (protectSet.has(z)) return false;
        const u = player.rearguards[z as keyof typeof player.rearguards];
        return (
          u &&
          (Boolean(u.card.triggerType) ||
            (u.card.grade === 0 && u.card.id !== 'de-005') ||
            scoreBotCalledUnit(u.card, false) + 25 < newScore)
        );
      })
      .sort((a, b) => {
        const ua = player.rearguards[a as keyof typeof player.rearguards]!;
        const ub = player.rearguards[b as keyof typeof player.rearguards]!;
        return scoreBotCalledUnit(ua.card, false) - scoreBotCalledUnit(ub.card, false);
      });
    if (weakerBack.length > 0) return weakerBack[0];

    const emptyFront = frontZones.find((z) => !protectSet.has(z) && !player.rearguards[z as keyof typeof player.rearguards]);
    if (emptyFront) return emptyFront;
  } else {
    const emptyFront = frontZones
      .filter((z) => !protectSet.has(z) && !player.rearguards[z as keyof typeof player.rearguards])
      .sort((a, b) => {
        const ba = player.rearguards[getBoosterBehind(a) as keyof typeof player.rearguards];
        const bb = player.rearguards[getBoosterBehind(b) as keyof typeof player.rearguards];
        return (bb ? 1 : 0) - (ba ? 1 : 0);
      });
    if (emptyFront.length > 0) return emptyFront[0];

    // Over-call weak Front Row placeholders (Triggers / G1 boosters / non-key weaklings) with strong attackers
    const weakerFront = frontZones
      .filter((z) => {
        if (protectSet.has(z)) return false;
        const u = player.rearguards[z as keyof typeof player.rearguards];
        if (!u || u.isOverDressed) return false;
        const existingScore = scoreBotCalledUnit(u.card, false);
        const isWeakPlaceholder =
          Boolean(u.card.triggerType) || (u.card.grade <= 1 && cardToCall.grade >= 2 && u.card.id !== 'de-005');
        return isWeakPlaceholder || existingScore + 25 < newScore;
      })
      .sort((a, b) => {
        const ua = player.rearguards[a as keyof typeof player.rearguards]!;
        const ub = player.rearguards[b as keyof typeof player.rearguards]!;
        return scoreBotCalledUnit(ua.card, false) - scoreBotCalledUnit(ub.card, false);
      });
    if (weakerFront.length > 0) return weakerFront[0];

    if (!options?.onlyOverwriteIfNeededOrUpgrade) {
      const emptyBack = backZones.find((z) => !protectSet.has(z) && !player.rearguards[z as keyof typeof player.rearguards]);
      if (emptyBack) return emptyBack;
    }
  }

  return options?.onlyOverwriteIfNeededOrUpgrade ? null : frontZones[0];
}

export function pickSmartBotRitualDeckIndex(
  player: PlayerField,
  excludeName?: string,
  preferAttacker: boolean = true
): number {
  const candidates = player.deck
    .map((c, idx) => ({ c, idx }))
    .filter(
      ({ c }) =>
        hasRitualAbility(c) &&
        !c.cardType.includes('ORDER') &&
        c.cardType !== 'CREST' &&
        c.cardType !== 'G_UNIT' &&
        (!excludeName || c.name !== excludeName)
    );
  if (candidates.length === 0) return -1;
  candidates.sort((a, b) => scoreBotCalledUnit(b.c, preferAttacker) - scoreBotCalledUnit(a.c, preferAttacker));
  return candidates[0].idx;
}

export function pickSmartBotGrade1OrLessDeckIndex(
  player: PlayerField,
  isBattlePhase: boolean = false
): number {
  const candidates = player.deck
    .map((c, idx) => ({ c, idx }))
    .filter(({ c }) => !c.cardType.includes('ORDER') && c.cardType !== 'CREST' && c.cardType !== 'G_UNIT' && c.grade <= 1);
  if (candidates.length === 0) return -1;
  candidates.sort((a, b) => scoreBotCalledUnit(b.c, isBattlePhase) - scoreBotCalledUnit(a.c, isBattlePhase));
  return candidates[0].idx;
}

function pickSmartBotDiscardIndex(hand: Card[], player: PlayerField): number {
  if (hand.length === 0) return -1;
  const g3LuardCount = hand.filter((c) => c.grade === 3 && isLuardName(c)).length;
  let bestIdx = 0;
  let lowestScore = Infinity;
  hand.forEach((c, idx) => {
    let keep = 200;
    if (isSentinelCard(c)) keep = 1000;
    else if (c.triggerType === 'OVER') keep = 920;
    else if (c.grade === 3 && isLuardName(c) && hasLuardCrest(player) && g3LuardCount <= 1) keep = 750;
    else if (c.triggerType === 'HEAL') keep = 560;
    else if (c.triggerType === 'CRITICAL' || c.triggerType === 'FRONT') keep = 450;
    else if (c.triggerType === 'DRAW') keep = 350;
    else if (c.id.startsWith('keter-solemnize-dragon')) keep = 320;
    else keep = 180 + Math.round((c.shield || 0) / 100);
    if (keep < lowestScore) {
      lowestScore = keep;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

export function calculateUnitPower(
  unit: FieldUnit, 
  zone: UnitZone, 
  player: PlayerField, 
  isMyTurn: boolean = true
): number {
  let power = unit.card.power + (unit.heartCard?.power || 0) + unit.tempPower;

  // Persona Ride: Front row +10000 in your turn
  const isFrontRow = zone === 'VC' || zone === 'RC_FRONT_LEFT' || zone === 'RC_FRONT_RIGHT';
  if (isFrontRow && player.personaRideActive && isMyTurn) {
    power += 10000;
  }

  // Crest bonus on Vanguard: e.g. Dragon Empire G-Zone cards count * 5000
  if (zone === 'VC' && player.activeCrests && player.activeCrests.length > 0) {
    const hasDragonCrest = player.activeCrests.some(c => c.id.startsWith('crest-dragon-empire'));
    if (hasDragonCrest) {
      const gZoneBonus = Math.max(1, player.gZone?.length || 0) * 5000;
      power += gZoneBonus;
    }
  }

  // Crest [Cyber End Dragon]: In your turn, if VG is G3+ with "ไซเบอร์ ดราก้อน" in name, all front-row units +5000 per face-up card in G Zone
  if (
    hasCyberEndCrest(player) &&
    isMyTurn &&
    isFrontRow &&
    player.vanguard &&
    player.vanguard.card.grade >= 3 &&
    isCyberDragonName(player.vanguard.card)
  ) {
    power += getFaceUpGZoneCount(player) * 5000;
  }

  // Crest [Uma Musume Pretty Derby]: In your turn, for every 2 cards in your Order Zone, all your front-row units get [Power]+5000
  // Note: Crest card itself is NOT counted in Order Zone!
  const hasUmaCrest = (player.activeCrest && (player.activeCrest.id === 'crest-uma' || player.activeCrest.name.includes('Uma Musume'))) ||
    (player.activeCrests && player.activeCrests.some(c => c.id === 'crest-uma' || c.name.includes('Uma Musume'))) ||
    player.orderZone.some(c => c.id === 'crest-uma');

  if (hasUmaCrest && isFrontRow && isMyTurn) {
    const orderCountWithoutCrest = player.orderZone.filter(c => c.cardType !== 'CREST' && c.id !== 'crest-uma').length;
    const umaBonus = Math.floor(orderCountWithoutCrest / 2) * 5000;
    power += umaBonus;
  }

  // Yayoi Sho (order-yayoi-sho): CONT[Order Zone]: If your VG is G2 or greater, all <สาวม้า> rear-guards get [Power]+5000 (active in opponent turn too!)
  const hasYayoiSho = player.orderZone.some(c => c.id === 'order-yayoi-sho' || c.name.includes('Yayoi Sho'));
  if (hasYayoiSho && player.vanguard && player.vanguard.card.grade >= 2 && zone !== 'VC') {
    const isUmaRearguard = unit.card.race.includes('สาวม้า');
    if (isUmaRearguard) {
      power += 5000;
    }
  }

  // Maha Nirvana (de-012) CONT[VC]: In YOUR TURN, if you have an overDressed unit, all your front-row overDressed units get [Power]+10,000
  // When it enters opponent's turn, this buff disappears, but returns when your turn starts again!
  if (isMyTurn && player.vanguard && (player.vanguard.card.id === 'de-012' || player.vanguard.card.name.includes('มหาเนอร์วานา') || player.vanguard.card.name.includes('Maha Nirvana'))) {
    const hasAnyOverDressed = Object.values(player.rearguards).some(u => u && u.isOverDressed);
    if (hasAnyOverDressed && isFrontRow && (unit.isOverDressed || unit.card.canOverDress || unit.card.skillText.includes('overDress') || unit.card.skillText.includes('OverDess') || unit.card.name.includes('เวลรีนา') || unit.card.name.includes('Vairina'))) {
      power += 10000;
    }
  }

  // OverDress specific continuous buffs:
  if (unit.isOverDressed) {
    const dresses = unit.originalDressUnits && unit.originalDressUnits.length > 0 
      ? unit.originalDressUnits 
      : (unit.originalDressUnit ? [unit.originalDressUnit] : []);

    // de-007 (Valiente): CONT[RC]: In overDress, gets +5000 for each of its original dress units
    if (unit.card.id === 'de-007' || unit.card.name.includes('วาริเอนเต้') || unit.card.name.includes('Valiente')) {
      power += dresses.length * 5000;
    }

    // de-008 (Expector): CONT[RC]: In overDress, gets [Power] equal to the original [Power] of all of its original dress units
    if (unit.card.id === 'de-008' || unit.card.name.includes('เอ็กซ์เปคเตอร์') || unit.card.name.includes('Expector')) {
      const dressPowerSum = dresses.reduce((sum, d) => sum + (d.power || 0), 0);
      power += dressPowerSum;
    }
  }

  // Ruined Pinnacle G3 (de-ruined-pinnacle-g3): AUTO[Order Zone]: If you Persona Rode this turn, Valstrax VG gets +5000 Power until EOT
  if (zone === 'VC' && isMyTurn && player.personaRideUsedThisTurn && isValstraxName(unit.card)) {
    const g3PinnacleCount = (player.orderZone || []).filter((c) => isRuinedPinnacleG3(c)).length;
    power += g3PinnacleCount * 5000;
  }

  // Crest [แดรกฮาร์ต, ลูอาร์ด]:
  // CONT: G3 with "ลูอาร์ด" in name has original Power 13000 (11000 + 2000) on BOTH VC & RC + Heart
  // CONT: In your turn, if VG is G3+ with "ลูอาร์ด", all front-row units +5000 per face-up card in G Zone
  if (hasLuardCrest(player)) {
    if (unit.card.grade === 3 && isLuardName(unit.card) && unit.card.power < 13000) {
      power += 13000 - unit.card.power;
    }
    if (
      zone === 'VC' &&
      unit.card.cardType === 'G_UNIT' &&
      unit.heartCard &&
      unit.heartCard.grade === 3 &&
      isLuardName(unit.heartCard) &&
      unit.heartCard.power < 13000
    ) {
      power += 13000 - unit.heartCard.power;
    }
    if (
      isMyTurn &&
      isFrontRow &&
      player.vanguard &&
      player.vanguard.card.grade >= 3 &&
      isLuardName(player.vanguard.card)
    ) {
      power += getFaceUpGZoneCount(player) * 5000;
    }
  }

  // Solemnize Dragon (keter-solemnize-dragon): CONT[RC] GB2 Ritual 3: During your turn, +10000 Power
  if (
    zone !== 'VC' &&
    isMyTurn &&
    (unit.card.id.startsWith('keter-solemnize-dragon') || unit.card.name === 'โซเลมคลาซ์•ดราก้อน') &&
    getGenerationBreakCount(player) >= 2 &&
    hasRitual(player, 3)
  ) {
    power += 10000;
  }

  // Dragwizard, Semias (keter-semias): CONT[RC] Ritual 3: During your turn with Crest "แดรกฮาร์ต, ลูอาร์ด", +2000 Power
  if (
    zone !== 'VC' &&
    isMyTurn &&
    (unit.card.id.startsWith('keter-semias') || unit.card.name === 'แดรกวิซาร์ด, เซมิอัส') &&
    hasRitual(player, 3) &&
    hasLuardCrest(player)
  ) {
    power += 2000;
  }

  // Luminosity Wizard (keter-luminosity-wizard): CONT[RC] GB1 Ritual 3: If placed this turn, +10000 Power
  if (
    zone !== 'VC' &&
    unit.placedThisTurn &&
    (unit.card.id.startsWith('keter-luminosity-wizard') || unit.card.name === 'ลูมินอซิตี้•วิซาร์ด') &&
    getGenerationBreakCount(player) >= 1 &&
    hasRitual(player, 3)
  ) {
    power += 10000;
  }

  // Dark States OverTrigger (Galmage): During your turn, all of your Vanguards get +10,000 Power until end of fight
  if (zone === 'VC' && isMyTurn && player.darkStatesOtVgBuffActive) {
    power += 10000;
  }

  // Dragontree Marker: During your turn, if VG has "พฤกษามังกร" or "มาสก์ส", all units on this circle get +5,000 Power
  if (
    zone !== 'VC' &&
    isMyTurn &&
    hasDragontreeMarkerOnZone(player, zone) &&
    player.vanguard &&
    (isDragontreeName(player.vanguard.card) || isMasquesName(player.vanguard.card))
  ) {
    power += 5000;
  }

  // Kitschpeak Griffon (ds-kitschpeak-griffon): CONT[RC]: If Critical Trigger in Bind Zone, +5,000 Power
  if (
    zone !== 'VC' &&
    (unit.card.id.startsWith('ds-kitschpeak-griffon') || unit.card.name.includes('คิทช์พีค')) &&
    hasCriticalInBindZone(player)
  ) {
    power += 5000;
  }

  // Stoicheia CONT[RC] skills:
  // 1. Black Tears Dragon (sto-black-tears-dragon): CONT[RC]: If played an Order this turn, +5,000 Power
  if (
    zone !== 'VC' &&
    (unit.card.id.startsWith('sto-black-tears-dragon') || unit.card.name === 'มังกรกระดูกน้ำตาทมิฬ') &&
    (player.playedNormalOrderThisTurn || player.hasPlayedSetOrderThisTurn)
  ) {
    power += 5000;
  }
  // 2. Diantha (sto-diantha): CONT[RC]: Your turn, if 2+ back-row G1- RGs, +5,000 Power
  if (
    zone !== 'VC' &&
    isMyTurn &&
    (unit.card.id.startsWith('sto-diantha') || unit.card.name === 'เพอร์ฟอร์มมิ่งเพทัล ไดอันธา') &&
    countBackRowGrade1OrLessRgs(player) >= 2
  ) {
    power += 5000;
  }
  // 3. Elentis (sto-elentis): CONT[RC]: Your turn with "เลียร์นอร์น" VG -> +2,000 Power (+5,000 if VG in UnisonDress)
  if (
    zone !== 'VC' &&
    isMyTurn &&
    (unit.card.id.startsWith('sto-elentis') || unit.card.name.includes('เอเลนทีส')) &&
    player.vanguard &&
    isLianornName(player.vanguard.card)
  ) {
    power += isPlayerVanguardInUnisonDress(player) ? 5000 : 2000;
  }
  // 4. Luster Impart Dragon (sto-luster-impart): CONT[RC]: Your turn, if 2+ back-row G1- RGs -> +5,000 Power
  if (
    zone !== 'VC' &&
    isMyTurn &&
    (unit.card.id.startsWith('sto-luster-impart') || unit.card.name.includes('ลัสเตอร์·อิมพาร์ท')) &&
    countBackRowGrade1OrLessRgs(player) >= 2
  ) {
    power += 5000;
  }

  return Math.max(0, power);
}

export function canUnitBoost(
  unit: FieldUnit | null | undefined,
  vanguard: FieldUnit | null | undefined,
  player?: PlayerField | null
): boolean {
  if (!unit) return false;
  if (unit.card.grade <= 1 || unit.card.cardType === 'TOKEN_UNIT') return true;
  if (unit.hasTemporaryBoostUntilEot) return true;
  if (
    (unit.card.id.startsWith('sto-luster-impart') || unit.card.name.includes('ลัสเตอร์·อิมพาร์ท')) &&
    player &&
    countBackRowGrade1OrLessRgs(player) >= 2
  ) {
    return true;
  }
  if (unit.card.skillText.includes('[Boost]') || unit.card.skillText.includes('[บูสต์]')) return true;
  const vgHasTachyon = vanguard && (vanguard.card.name.includes('ทาคิออน') || vanguard.card.name.toLowerCase().includes('tachyon'));
  if (vgHasTachyon) {
    if (unit.card.id.startsWith('tachyon-daughter-scarlet') || unit.card.id.startsWith('daiwa-scarlet-perfect') || unit.card.name.includes('สกาเล็ต')) {
      return true;
    }
  }
  if (
    (unit.card.id.startsWith('bg-cyber-eternity') || unit.card.name.includes('เอเทอร์นิตี้')) &&
    player &&
    hasCyberEndCrest(player)
  ) {
    return true;
  }
  return false;
}

export function createPlayerField(
  playerId: string, 
  playerName: string, 
  deckId: string, 
  customDeckData?: { rideDeckCardIds: string[]; mainDeckCardIds: string[]; gDeckCardIds?: string[]; crestCardIds?: string[]; markerCardIds?: string[]; tokenCardIds?: string[] }
): PlayerField {
  const { rideDeck, mainDeck, gDeck, crestCards, markerDeck } = buildDeckCards(deckId, customDeckData);
  const preset = PREBUILT_DECKS.find((d) => d.id === deckId) || PREBUILT_DECKS[0];
  const detectedNation = rideDeck[0]?.nation || preset.nation;

  // Ride deck has 4 cards: G0, G1, G2, G3
  // G0 starts on Vanguard Circle face down (First Vanguard)
  const g0Card = rideDeck.find((c) => c.grade === 0) || rideDeck[0];
  const remainingRideDeck = rideDeck.filter((c) => c !== g0Card);

  const initialVanguard: FieldUnit = {
    instanceId: `unit-vg-${playerId}-${Date.now()}`,
    card: g0Card,
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };

  // Draw initial 5 cards
  const hand = mainDeck.splice(0, 5);

  return {
    id: playerId,
    name: playerName,
    nation: detectedNation,
    deck: mainDeck,
    rideDeck: remainingRideDeck,
    gZone: gDeck.map((c) => ({ ...c, isFaceUp: false })),
    crestZone: crestCards,
    crestDeck: crestCards,
    markerDeck,
    rcMarkers: {},
    activeCrests: [],
    activeCrest: null,
    hand,
    vanguard: initialVanguard,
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
    nirvanaActUsedThisTurn: false,
    mahaNirvanaActUsedThisTurn: false,
    tachyonG3ActUsedThisTurn: false,
    tachyonMedicineUsedThisTurn: false,
    hasPlayedSetOrderThisTurn: false,
    playedNormalOrderThisTurn: false,
    playedBlitzOrderThisTurn: false,
    hasStriddenThisTurn: false,
    freeStrideThisTurn: false,
    cbDiscountThisTurn: 0,
    cbDiscountVgThisTurn: 0,
    cbDiscountHeartThisTurn: 0,
    boundThisTurnCount: 0,
    heoswarogAttackUsedThisTurn: false,
    heoswarogEndTurnUsedThisTurn: false,
    chimeratechRampageUsedThisTurn: false,
    chimeratechRampagePlaceResolvedThisTurn: false,
    cyberEternalLightSoulUsedThisTurn: false,
    cyberEndCrestRecycleUsedThisTurn: false,
    darkStatesOtVgBuffActive: false,
    astroeaRemovedThisTurn: false,
    schwartSpardaActUsedThisTurn: false,
    turanDynaActUsedThisTurn: false,
    demonSheridderActUsedThisTurn: false,
    cleanSweepActUsedThisTurn: false,
    bicoMasquesActUsedThisTurn: false,
    lianornG3ActUsedThisTurn: false,
    lianornMasquesActUsedThisTurn: false,
    vivaceAttackUsedThisTurn: false,
    vgBoostCountThisTurn: 0,
    cannotInterceptThisTurn: false,
  };
}

export function createInitialRoom(
  roomId: string, 
  roomCode: string, 
  p1Id: string, 
  p1Name: string, 
  p1DeckId: string, 
  p2Id: string, 
  p2Name: string, 
  p2DeckId: string,
  p1CustomDeck?: { rideDeckCardIds: string[]; mainDeckCardIds: string[]; gDeckCardIds?: string[]; crestCardIds?: string[]; markerCardIds?: string[]; tokenCardIds?: string[] },
  p2CustomDeck?: { rideDeckCardIds: string[]; mainDeckCardIds: string[]; gDeckCardIds?: string[]; crestCardIds?: string[]; markerCardIds?: string[]; tokenCardIds?: string[] },
  botDifficulty: BotDifficulty = 'NORMAL'
): RoomState {
  const p1Field = createPlayerField(p1Id, p1Name, p1DeckId, p1CustomDeck);
  const p2Field = createPlayerField(p2Id, p2Name, p2DeckId, p2CustomDeck);

  // Coin Toss: Heads (ออกหัว) -> p1 starts first, Tails (ออกก้อย) -> p2 starts first
  const isHeads = Math.random() < 0.5;
  const coinResult: 'HEADS' | 'TAILS' = isHeads ? 'HEADS' : 'TAILS';
  const firstPlayerId = isHeads ? p1Id : p2Id;
  const firstPlayerName = isHeads ? p1Name : p2Name;

  return {
    roomId,
    roomCode,
    status: 'MULLIGAN',
    currentTurn: 1,
    activePlayerId: firstPlayerId,
    firstPlayerId: firstPlayerId,
    phase: 'STAND_DRAW',
    players: {
      [p1Id]: p1Field,
      [p2Id]: p2Field,
    },
    playerOrder: isHeads ? [p1Id, p2Id] : [p2Id, p1Id],
    currentAttack: null,
    activeTrigger: null,
    pendingCostPrompt: null,
    botDifficulty,
    coinToss: {
      result: coinResult,
      firstPlayerId,
      tossedByName: p1Name,
    },
    logs: [
      {
        id: `log-${Date.now()}-1`,
        timestamp: Date.now(),
        playerId: 'system',
        playerName: 'System',
        message: `🪙 ผลการทอยเหรียญ: ${coinResult === 'HEADS' ? 'ออกหัว (Heads)' : 'ออกก้อย (Tails)'}! ${firstPlayerName} ได้สิทธิ์เริ่มเล่นก่อน (First Turn).`,
        type: 'PHASE',
      },
      {
        id: `log-${Date.now()}-2`,
        timestamp: Date.now(),
        playerId: 'system',
        playerName: 'System',
        message: `Stand up, The Vanguard! การประลองระหว่าง ${p1Name} และ ${p2Name} เริ่มขึ้นแล้ว`,
        type: 'PHASE',
      },
    ],
    mulliganDone: {
      [p1Id]: false,
      [p2Id]: false,
    },
  };
}

export function createTestModeRoom(
  roomId: string,
  playerName: string,
  deckId: string,
  customDeck?: { rideDeckCardIds: string[]; mainDeckCardIds: string[]; gDeckCardIds?: string[]; crestCardIds?: string[]; markerCardIds?: string[]; tokenCardIds?: string[] }
): RoomState {
  const p1Id = 'player-human';
  const dummyId = 'test-dummy';
  const p1Field = createPlayerField(p1Id, playerName || 'Tester', deckId, customDeck);

  // Immediately seed 8 cards into Soul and 6 face-up cards into Damage Zone from main deck
  const seededSoul = p1Field.deck.splice(0, Math.min(8, p1Field.deck.length));
  p1Field.soul.push(...seededSoul);
  const seededDmg = p1Field.deck.splice(0, Math.min(6, p1Field.deck.length));
  p1Field.damage.push(...seededDmg.map((card) => ({ card, isFaceUp: true })));

  const dummyField = createPlayerField(dummyId, 'หุ่นซ้อม (Dummy Target)', 'deck-valstrax');
  const dummyVgCard =
    CARD_DATABASE['de-valstrax-g3'] ||
    Object.values(CARD_DATABASE).find((c) => c.grade === 3 && c.power >= 13000) ||
    dummyField.vanguard!.card;
  dummyField.vanguard = {
    instanceId: `unit-vg-${dummyId}-target`,
    card: dummyVgCard,
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  dummyField.hand = [];
  dummyField.damage = [];
  dummyField.soul = [];
  dummyField.drop = [];
  dummyField.rearguards = {
    RC_FRONT_LEFT: null,
    RC_FRONT_RIGHT: null,
    RC_BACK_LEFT: null,
    RC_BACK_CENTER: null,
    RC_BACK_RIGHT: null,
  };

  const room: RoomState = {
    roomId,
    roomCode: 'TEST',
    status: 'PLAYING',
    currentTurn: 1,
    activePlayerId: p1Id,
    firstPlayerId: p1Id,
    phase: 'RIDE',
    isTestMode: true,
    players: {
      [p1Id]: p1Field,
      [dummyId]: dummyField,
    },
    playerOrder: [p1Id, dummyId],
    currentAttack: null,
    activeTrigger: null,
    pendingCostPrompt: null,
    pendingSoulCharge: null,
    logs: [
      {
        id: `log-test-${Date.now()}`,
        timestamp: Date.now(),
        playerId: 'system',
        playerName: 'Test Sandbox',
        message: `🧪 เข้าสู่โหมดทดสอบการ์ด (${p1Field.name}): จัดวาง Soul 8 ใบ & Damage Zone 6 ใบเรียบร้อย! (ไม่แพ้เมื่อดาเมจครบ 6 / ทดสอบได้อิสระ)`,
        type: 'PHASE',
      },
    ],
    mulliganDone: {
      [p1Id]: true,
      [dummyId]: true,
    },
  };
  room.testInitialSnapshot = JSON.stringify(room);
  return room;
}

export function logEvent(
  logs: GameLogEntry[], 
  playerId: string, 
  playerName: string, 
  message: string, 
  type: GameLogEntry['type']
): GameLogEntry[] {
  return [
    ...logs,
    {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
      playerId,
      playerName,
      message,
      type,
    },
  ];
}

export function checkOrderZonePlacementTriggers(nextState: RoomState, playerId: string, placedCard: Card): void {
  const player = nextState.players[playerId];
  if (!player) return;

  if (isRuinedPinnacleG2(placedCard)) {
    maybeLogRuinedPinnacleAutoDiscount(nextState, playerId);
  }

  // 1. Hopeful Stakes: When placed, optional COST[SB(1)] -> Draw 1
  const isHopeful = placedCard.id.startsWith('order-hopeful-stakes') || placedCard.name === 'Hopeful Stakes' || placedCard.name.includes('Hopeful Stakes');
  if (isHopeful && player.soul.length >= 1) {
    if (playerId === 'bot-player') {
      player.drop.push(player.soul.pop()!);
      drawCardFromDeckToHand(nextState, playerId);
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✨ สกิล [AUTO] ของ [Hopeful Stakes]: จ่าย [SB(1)] ➔ จั่วการ์ด 1 ใบ!`,
        'SKILL'
      );
    } else {
      nextState.pendingHopefulStakes = { playerId };
    }
  }

  // 2. มาช่วยฉันหน่อยสิ คาเฟ่จางงงงง~: AUTO: เมื่อการ์ดนี้เข้าสู่ออเดอร์โซน, เลือก Normal Unit จากดรอปโซนไม่เกิน 1 ใบ นำขึ้นมือ
  const isHelpMeCafe = placedCard.id.startsWith('order-help-me-cafe') || placedCard.name.includes('มาช่วยฉันหน่อยสิ คาเฟ่จางงงงง~');
  if (isHelpMeCafe) {
    const normalInDrop = player.drop
      .map((c, i) => ({ card: c, dropIndex: i }))
      .filter((item) => item.card.cardType === 'NORMAL_UNIT');
    if (normalInDrop.length > 0) {
      if (playerId === 'bot-player') {
        const picked = player.drop.splice(normalInDrop[0].dropIndex, 1)[0];
        player.hand.push(picked);
        emitHandReveal(nextState, playerId, [picked], 'DROP');
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✨ สกิล [AUTO] ของ [มาช่วยฉันหน่อยสิ คาเฟ่จางงงงง~]: นำ Normal Unit [${picked.name}] จากดรอปโซนขึ้นมือ!`,
          'SKILL'
        );
      } else {
        nextState.pendingHelpMeCafePlace = {
          playerId,
          dropCards: normalInDrop,
        };
      }
    }
  }
}

export function checkAndQueuePostAttackSkills(nextState: RoomState, playerId: string): void {
  const player = nextState.players[playerId];
  if (!player) return;

  // 1. Satsuki Sho (order-satsuki-sho)
  const hasSatsuki = player.orderZone.some(c => c.id.startsWith('order-satsuki-sho') || c.name.includes('Satsuki Sho'));
  const vgGrade = player.vanguard?.card.grade || 0;
  if (hasSatsuki && vgGrade >= 3 && player.personaRideActive && !nextState.pendingSatsukiShoStand) {
    const orderCards = player.orderZone.filter(c => c.cardType !== 'CREST' && c.id !== 'crest-uma');
    const fieldResearchCount = orderCards.filter(c => c.race === 'สนาม' || c.race === 'งานวิจัย' || c.id.includes('sho') || c.id.includes('medicine') || c.id.includes('sugar') || c.id.includes('research') || c.id.includes('hopeful') || c.name.includes('สนาม') || c.name.includes('วิจัย')).length;
    const cbFaceUp = player.damage.filter(d => d.isFaceUp).length;
    const restedRgs = (Object.keys(player.rearguards) as UnitZone[]).filter(z => player.rearguards[z as keyof typeof player.rearguards]?.isRested);
    if (fieldResearchCount >= 5 && (playerId !== 'bot-player' || (cbFaceUp >= 2 && player.soul.length >= 1 && restedRgs.length > 0))) {
      if (playerId === 'bot-player') {
        const cbIndices = pickNormalFirstFaceUpDamageIndices(player, 2);
        cbIndices.forEach((idx) => {
          player.damage[idx].isFaceUp = false;
        });
        player.drop.push(player.soul.pop()!);
        const maxStand = Math.floor(orderCards.length / 2);
        restedRgs.slice(0, maxStand).forEach(z => {
          const u = player.rearguards[z as keyof typeof player.rearguards];
          if (u) u.isRested = false;
        });
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🏆 สกิล [Satsuki Sho]: จ่าย [CB(2), SB(1)] ➔ สั่ง [Stand] เรียร์การ์ด ${Math.min(restedRgs.length, maxStand)} ใบ!`,
          'SKILL'
        );
      } else {
        const satsukiCard = player.orderZone.find((c) => c.id.startsWith('order-satsuki-sho') || c.name.includes('Satsuki Sho')) || player.vanguard!.card;
        enqueueSimultaneousSkill(nextState, {
          playerId,
          kind: 'SATSUKI_SHO_STAND',
          card: satsukiCard,
          title: `${satsukiCard.name} — [AUTO] สั่ง [Stand] เรียร์การ์ด`,
          subtitle: `จ่าย [CB(2), SB(1)] ➔ [Stand] เรียร์การ์ดได้สูงสุด ${Math.floor(orderCards.length / 2)} ใบ`,
        });
      }
    }
  }

  // 2. Esperaridea (de-013)
  if (!nextState.pendingEsperarideaStand) {
    const restedEsperarideas = (Object.keys(player.rearguards) as UnitZone[]).filter(z => {
      const u = player.rearguards[z as keyof typeof player.rearguards];
      return u && u.isRested && (u.card.id.startsWith('de-013') || u.card.name.includes('เอสเพรัลอีเดีย') || u.card.name.includes('Esperaridea'));
    });
    if (restedEsperarideas.length > 0 && (playerId !== 'bot-player' || player.soul.length >= 1)) {
      if (playerId === 'bot-player') {
        const toStandCount = Math.min(player.soul.length, restedEsperarideas.length);
        for (let i = 0; i < toStandCount; i++) {
          const sCard = player.soul.pop()!;
          player.drop.push(sCard);
          const z = restedEsperarideas[i];
          const espUnit = player.rearguards[z as keyof typeof player.rearguards]!;
          espUnit.isRested = false;
          const dressCount = espUnit.originalDressUnits?.length || (espUnit.originalDressUnit ? 1 : 0);
          const powerBonus = dressCount * 5000;
          espUnit.tempPower += powerBonus;
        }
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO][RC] ของ เวลรีนา•เอสเพรัลอีเดีย: จ่าย [SB(${toStandCount})] ➔ [Stand] ${toStandCount} ใบ!`,
          'SKILL'
        );
      } else {
        const espCard = player.rearguards[restedEsperarideas[0] as keyof typeof player.rearguards]!.card;
        enqueueSimultaneousSkill(nextState, {
          playerId,
          kind: 'ESPERARIDEA_STAND',
          card: espCard,
          title: `${espCard.name} — [AUTO][RC] สั่ง [Stand]`,
          subtitle: 'เมื่อ VG โจมตี: จ่าย [SB(1)] ➔ [Stand] ยูนิตนี้ & รับ +5,000 ต่อเดรสตั้งต้น',
          meta: { candidateZones: restedEsperarideas },
        });
      }
    }
  }
}

export function handleRideUponTriggers(
  nextState: RoomState,
  playerId: string,
  oldVanguard: FieldUnit | null,
  rideCard: Card
): void {
  const player = nextState.players[playerId];
  if (!player) return;

  const isBot = playerId === 'bot-player';

  // 1. Grade 0 Ride Line "All Cards" rule: When rode upon, if went second, draw 1 card!
  if (oldVanguard && oldVanguard.card.grade === 0 && nextState.firstPlayerId !== playerId) {
    const drawnCard = drawCardFromDeckToHand(nextState, playerId);
    if (drawnCard) {
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล First Vanguard [${oldVanguard.card.name}]: เริ่มหลัง จั่วการ์ด 1 ใบ (${drawnCard.name}) ขึ้นมือ!`,
        'SKILL'
      );
    }
  }

  // 2. Blaze Maiden Rino (G1 Ride Line): When rode upon by Blaze Maiden Reiyu
  // Search deck for up to 1 "ทริกสตาร์", call it to RC, and shuffle deck
  const isRino = oldVanguard && (oldVanguard.card.id === 'de-002' || oldVanguard.card.name.includes('ริโนะ') || oldVanguard.card.name.includes('Rino'));
  const isReiyu = rideCard.id === 'de-003' || rideCard.name.includes('เรยุ') || rideCard.name.includes('Reiyu');

  if (isRino && isReiyu) {
    if (isBot) {
      // Bot auto searches Trickstar and calls to RC
      const trickstarIdx = player.deck.findIndex((c) => c.id === 'de-005' || c.name.includes('ทริกสตาร์') || c.name.includes('Trickstar'));
      if (trickstarIdx !== -1) {
        const trickstarCard = player.deck.splice(trickstarIdx, 1)[0];
        const emptyZones: UnitZone[] = ['RC_BACK_CENTER', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_RIGHT'];
        const targetZone = emptyZones.find((z) => !player.rearguards[z as keyof typeof player.rearguards]) || 'RC_BACK_CENTER';
        
        const existing = player.rearguards[targetZone as keyof typeof player.rearguards];
        if (existing) {
          player.drop.push(existing.card);
          if (existing.originalDressUnit) player.drop.push(existing.originalDressUnit);
        }

        player.rearguards[targetZone as keyof typeof player.rearguards] = {
          instanceId: `unit-rc-${playerId}-${Date.now()}`,
          card: trickstarCard,
          zone: targetZone,
          isRested: false,
          tempPower: 0,
          tempCritical: 0,
        };

        // Shuffle deck
        shufflePlayerDeck(nextState, playerId);

        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล AUTO ของ [มิโกะแห่งเปลวเพลิง ริโนะ]: ค้นพบ "${trickstarCard.name}" คอลลงช่อง ${targetZone.replace('RC_', '')} และสับกองการ์ดเรียบร้อย!`,
          'SKILL'
        );
      }
    } else {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'RINO_SEARCH_TRICKSTAR',
        card: oldVanguard!.card,
        title: `${oldVanguard!.card.name} — ค้นหา "ทริกสตาร์"`,
        subtitle: 'ค้นหา "ทริกสตาร์" จากกองการ์ดเพื่อคอลลง (RC) และสับกองการ์ด',
        isMandatory: true,
      });
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล AUTO ของ [มิโกะแห่งเปลวเพลิง ริโนะ] ทำงาน! เปิดค้นหากองการ์ดเพื่อเลือก "ทริกสตาร์" คอลลง RC`,
        'SKILL'
      );
    }
  }

  // 3. Blaze Maiden Reiyu (G2 Ride Line): When rode upon by Chakrabarthi Divine Dragon, Nirvana
  // COST[SB1]: search deck for 1 "เวลรีนา", reveal, add to hand, shuffle deck
  const isReiyuOld = oldVanguard && (oldVanguard.card.id === 'de-003' || oldVanguard.card.name.includes('เรยุ') || oldVanguard.card.name.includes('Reiyu'));
  const isNirvanaRide = rideCard.id === 'de-004' || rideCard.name.includes('เนอร์วานา') || rideCard.name.includes('Nirvana');

  if (isReiyuOld && isNirvanaRide) {
    if (!isBot || player.soul.length >= 1) {
      if (isBot) {
        // Bot pays SB1 and searches Vairina
        const soulRemoved = player.soul.pop()!;
        player.drop.push(soulRemoved);

        const vairinaIdx = player.deck.findIndex((c) => c.id === 'de-006' || c.name.includes('เวลรีนา') || c.name.includes('Vairina'));
        if (vairinaIdx !== -1) {
          const vairinaCard = player.deck.splice(vairinaIdx, 1)[0];
          player.hand.push(vairinaCard);
          emitHandReveal(nextState, playerId, [vairinaCard], 'DECK');
          // Shuffle deck
          shufflePlayerDeck(nextState, playerId);

          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล AUTO ของ [มิโกะแห่งเพลวเพลิง เรยุ]: จ่าย [SB(1)] ค้นหา "${vairinaCard.name}" ขึ้นมือ และสับกองการ์ดเรียบร้อย!`,
            'SKILL'
          );
        }
      } else {
        enqueueSimultaneousSkill(nextState, {
          playerId,
          kind: 'REIYU_SEARCH_VAIRINA',
          card: oldVanguard!.card,
          title: `${oldVanguard!.card.name} — ค้นหา "เวลรีนา"`,
          subtitle: 'จ่าย [SB(1)] ➔ ค้นหา "เวลรีนา" จากกองการ์ดขึ้นมือ',
          isMandatory: true,
        });
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล AUTO ของ [มิโกะแห่งเพลวเพลิง เรยุ] ทำงาน! เปิดค้นหากองการ์ดสำหรับ "เวลรีนา"`,
          'SKILL'
        );
      }
    } else {
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ [มิโกะแห่งเพลวเพลิง เรยุ]: การ์ดในโซลไม่เพียงพอสำหรับจ่าย COST [SB(1)]`,
        'SKILL'
      );
    }
  }

  // 4. Tachyon Newface (G1): When rode upon "uma-pretty-derby"
  // Draw 1 card, install Crest [Uma Musume Pretty Derby]
  if (oldVanguard && oldVanguard.card.id === 'uma-pretty-derby' && rideCard.id === 'tachyon-newface') {
    drawCardFromDeckToHand(nextState, playerId);
    const crest = CARD_DATABASE['crest-uma'];
    if (crest) {
      player.activeCrest = crest;
      if (!player.activeCrests) player.activeCrests = [];
      if (!player.activeCrests.some(c => c.id === 'crest-uma')) {
        player.activeCrests.push(crest);
      }
      if (player.crestDeck) {
        player.crestDeck = player.crestDeck.filter(c => c.id !== 'crest-uma');
      }
    }
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `✦ สกิล [AUTO] ของ [${rideCard.name}]: จั่วการ์ด 1 ใบ และติดตั้ง เครสต์ [Uma Musume Pretty Derby] สำเร็จ!`,
      'SKILL'
    );
  }

  // 5. Tachyon Researcher (G2 Ride Line): When rode upon
  // COST[CB(1)] Look at top 5 cards, choose up to 1 "ทาคิออน" to hand; if not added, CC(1)
  if (oldVanguard && oldVanguard.card.id === 'tachyon-researcher') {
    const top5 = player.deck.slice(0, 5);
    if (top5.length > 0) {
      if (isBot) {
        const canPay = player.damage.some((d) => d.isFaceUp);
        if (canPay) {
          const faceUpIdx = player.damage.findIndex((d) => d.isFaceUp);
          player.damage[faceUpIdx].isFaceUp = false;
          const tachIdx = top5.findIndex((c) => c.name.includes('ทาคิออน') || c.name.toLowerCase().includes('tachyon'));
          if (tachIdx !== -1) {
            const chosen = player.deck.splice(tachIdx, 1)[0];
            player.hand.push(chosen);
            emitHandReveal(nextState, playerId, [chosen], 'DECK');
            shufflePlayerDeck(nextState, playerId);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `✦ สกิล AUTO ของ [สาวม้านักวิจัย ทาคิออน]: จ่าย [CB(1)] นำ [${chosen.name}] ขึ้นมือ และสับเด็ค!`,
              'SKILL'
            );
          } else {
            // CC(1)
            const faceDownIdx = player.damage.findIndex((d) => !d.isFaceUp);
            if (faceDownIdx !== -1) player.damage[faceDownIdx].isFaceUp = true;
            shufflePlayerDeck(nextState, playerId);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `✦ สกิล AUTO ของ [สาวม้านักวิจัย ทาคิออน]: ไม่พบทาคิออน ได้รับ [CC(1)] คืนดาเมจ!`,
              'SKILL'
            );
          }
        }
      } else {
        enqueueSimultaneousSkill(nextState, {
          playerId,
          kind: 'TACHYON_G2_RIDE',
          card: oldVanguard.card,
          title: `${oldVanguard.card.name} — ดู 5 ใบบนสุด`,
          subtitle: 'จ่าย [CB(1)] ➔ เปิดดู 5 ใบบนสุด นำ "ทาคิออน" ขึ้นมือ (ถ้าไม่นำขึ้นมือ CC 1)',
          isMandatory: true,
        });
      }
    }
  }

  // 6. [∑ Experiment] Agnes Tachyon (G3): When placed by riding upon "agnes-tachyon"
  // Search Research/Field without Regalis Piece from deck/drop into Order Zone, and trigger Persona Ride!
  const isOldAgnes = oldVanguard && (oldVanguard.card.id.startsWith('agnes-tachyon') || oldVanguard.card.name.includes('สาวม้าเร็วเหนือแสง แอคเนส ทาคิออน'));
  const isRideDressup = rideCard.id.startsWith('dressup-agnes') || rideCard.name.includes('Experiment') || rideCard.name.includes('อณุภาคเร็วเหนือแสง');
  if (isOldAgnes && isRideDressup) {
    player.personaRideActive = true;
    drawCardFromDeckToHand(nextState, playerId);
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `✦ สกิล AUTO ของ [${rideCard.name}]: สั่งใช้งาน PERSONA RIDE! (แถวหน้า +10,000 & จั่ว 1 ใบ)`,
      'SKILL'
    );

    const isNonRegalisOrder = (c: Card) => {
      const isResearchOrField = c.race === 'งานวิจัย' || c.race === 'สนาม' || c.name.includes('Sho') || c.name.includes('วิจัย') || c.name.includes('สนาม') || c.id.includes('order-');
      const isRegalis = c.skillText.includes('Regalis Piece') || c.skillText.includes('เรกาลิส');
      return isResearchOrField && !isRegalis;
    };

    const deckCandidates = player.deck
      .map((c, i) => ({ source: 'DECK' as const, index: i, card: c }))
      .filter((item) => isNonRegalisOrder(item.card));
    const dropCandidates = player.drop
      .map((c, i) => ({ source: 'DROP' as const, index: i, card: c }))
      .filter((item) => isNonRegalisOrder(item.card));
    const allCandidates = [...deckCandidates, ...dropCandidates];

    if (allCandidates.length > 0) {
      if (isBot) {
        const pick = allCandidates[0];
        let placed: Card;
        if (pick.source === 'DECK') {
          placed = player.deck.splice(pick.index, 1)[0];
          player.orderZone.push(placed);
          shufflePlayerDeck(nextState, playerId);
        } else {
          placed = player.drop.splice(pick.index, 1)[0];
          player.orderZone.push(placed);
        }
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ [∑ Experiment] นำ [${placed.name}] เข้า Order Zone เรียบร้อย!`,
          'SKILL'
        );
        checkOrderZonePlacementTriggers(nextState, playerId, placed);
      } else {
        enqueueSimultaneousSkill(nextState, {
          playerId,
          kind: 'TACHYON_EXP_RIDE',
          card: rideCard,
          title: `${rideCard.name} — นำออเดอร์เข้า Order Zone`,
          subtitle: 'ค้นหาการ์ด "งานวิจัย/สนาม" (ที่ไม่ใช่ Regalis Piece) เข้า Order Zone',
          isMandatory: true,
        });
      }
    }
  }

  // 7. Crest [Uma Musume Pretty Derby] AUTO: When installed or ride higher/equal grade, fetch Field order
  const hasUmaCrestActive = (player.activeCrest && (player.activeCrest.id === 'crest-uma' || player.activeCrest.name.includes('Uma Musume'))) ||
    player.orderZone.some(c => c.id === 'crest-uma');

  if (hasUmaCrestActive && oldVanguard && rideCard.grade >= oldVanguard.card.grade) {
    const isFieldOrder = (c: Card) => c.race === 'สนาม' || c.id.startsWith('order-yayoi-sho') || c.id.startsWith('order-satsuki-sho') || c.id.startsWith('order-hopeful-stakes') || c.name.includes('Yayoi') || c.name.includes('Satsuki') || c.name.includes('Hopeful') || c.name.includes('โฮปฟูล');
    const fieldInDeck = player.deck.map((c, i) => ({ source: 'DECK' as const, index: i, card: c })).filter(x => isFieldOrder(x.card));
    const fieldInHand = player.hand.map((c, i) => ({ source: 'HAND' as const, index: i, card: c })).filter(x => isFieldOrder(x.card));
    const fieldInDrop = player.drop.map((c, i) => ({ source: 'DROP' as const, index: i, card: c })).filter(x => isFieldOrder(x.card));
    const allFieldCandidates = [...fieldInDeck, ...fieldInHand, ...fieldInDrop];

    if (allFieldCandidates.length > 0) {
      if (isBot) {
        const pick = allFieldCandidates[0];
        let placed: Card;
        if (pick.source === 'DECK') {
          placed = player.deck.splice(pick.index, 1)[0];
          player.orderZone.push(placed);
          shufflePlayerDeck(nextState, playerId);
        } else if (pick.source === 'HAND') {
          placed = player.hand.splice(pick.index, 1)[0];
          player.orderZone.push(placed);
        } else {
          placed = player.drop.splice(pick.index, 1)[0];
          player.orderZone.push(placed);
        }
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO] เครสต์ Uma Musume: นำเซ็ทออเดอร์ "สนาม" [${placed.name}] เข้า Order Zone!`,
          'SKILL'
        );
        checkOrderZonePlacementTriggers(nextState, playerId, placed);
      } else {
        const umaCrestCard = player.orderZone.find((c) => c.id === 'crest-uma') || player.activeCrest || rideCard;
        enqueueSimultaneousSkill(nextState, {
          playerId,
          kind: 'UMA_FIELD_SEARCH',
          card: umaCrestCard,
          title: `เครสต์ Uma Musume — นำออเดอร์ "สนาม" เข้า Order Zone`,
          subtitle: 'เลือกเซ็ทออเดอร์ "สนาม" จากกอง/มือ/ดรอป 1 ใบเข้าสู่ Order Zone',
          isMandatory: true,
        });
      }
    }
  }

  // 7b. Cyber Dragon (bg-cyber-dragon): When rode upon "ไซเบอร์ ดราก้อน คอร์"
  // Draw 1 card and install Crest "ไซเบอร์ เอนด์ ดราก้อน"
  const isCyberCoreOld =
    oldVanguard &&
    (oldVanguard.card.id.startsWith('bg-cyber-core') || oldVanguard.card.name === 'ไซเบอร์ ดราก้อน คอร์');
  const isCyberDragonG1Ride =
    rideCard.id.startsWith('bg-cyber-dragon') || rideCard.name === 'ไซเบอร์ ดราก้อน';
  if (isCyberCoreOld && isCyberDragonG1Ride) {
    drawCardFromDeckToHand(nextState, playerId);
    const cyberCrest = CARD_DATABASE['crest-cyber-end'];
    if (cyberCrest) {
      player.activeCrest = cyberCrest;
      if (!player.activeCrests) player.activeCrests = [];
      if (!player.activeCrests.some((c) => c.id.startsWith('crest-cyber-end') || c.name === 'ไซเบอร์ เอนด์ ดราก้อน')) {
        player.activeCrests.push(cyberCrest);
      }
      if (player.crestDeck) {
        player.crestDeck = player.crestDeck.filter((c) => !c.id.startsWith('crest-cyber-end') && c.name !== 'ไซเบอร์ เอนด์ ดราก้อน');
      }
    }
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `✦ สกิล [AUTO] ของ [${rideCard.name}]: จั่วการ์ด 1 ใบ และติดตั้งเครสต์ [ไซเบอร์ เอนด์ ดราก้อน] ลงสนามสำเร็จ!`,
      'SKILL'
    );
  }

  // 7c. Eternal Light Cyber Dragon (bg-cyber-eternal-light): When rode upon "ไซเบอร์ ดราก้อน"
  // Look top 7 cards, choose <=1 Normal Unit with "ไซเบอร์ ดราก้อน" in card name -> add to hand, shuffle deck
  const isCyberG1Old =
    oldVanguard &&
    (oldVanguard.card.id.startsWith('bg-cyber-dragon') || oldVanguard.card.name === 'ไซเบอร์ ดราก้อน');
  const isEternalLightRide =
    rideCard.id.startsWith('bg-cyber-eternal-light') || rideCard.name === 'จักรกลแสงนิรันดร์ ไซเบอร์ ดราก้อน';
  if (isCyberG1Old && isEternalLightRide && player.deck.length > 0) {
    const top7 = player.deck.slice(0, Math.min(7, player.deck.length));
    if (isBot && nextState.botDifficulty !== 'HARD') {
      const idx = top7.findIndex((c) => c.cardType === 'NORMAL_UNIT' && isCyberDragonName(c));
      if (idx !== -1) {
        const picked = player.deck.splice(idx, 1)[0];
        player.hand.push(picked);
        emitHandReveal(nextState, playerId, [picked], 'DECK');
        shufflePlayerDeck(nextState, playerId);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO] ของ [${rideCard.name}]: เปิด 7 ใบบนสุด นำ [${picked.name}] ขึ้นมือ และสับกองการ์ด!`,
          'SKILL'
        );
      } else {
        shufflePlayerDeck(nextState, playerId);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO] ของ [${rideCard.name}]: เปิด 7 ใบบนสุด ไม่เลือกการ์ด สับกองการ์ด!`,
          'SKILL'
        );
      }
    } else {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'CYBER_TOP7',
        card: rideCard,
        title: `${rideCard.name} — เปิด 7 ใบบนสุด`,
        subtitle: 'เลือก Normal Unit "ไซเบอร์ ดราก้อน" 1 ใบขึ้นมือ และสับกองการ์ด',
        isMandatory: true,
      });
    }
  }

  // 7d. Valstrax G1 (de-valstrax-g1): AUTO when placed on VC -> search Deck <=1 G1 "เอพิออธ" or "ลูดรอธ" -> call to RC, shuffle Deck, protected from opp choices until end of opp next turn
  if (rideCard.id.startsWith('de-valstrax-g1') || rideCard.name === 'มังกรผู้พิชิตท้องนภา วัลสแตรกซ์') {
    const isTarget = (c: Card) => c.grade === 1 && isEpiothOrLudrothName(c);
    if (player.deck.some(isTarget)) {
      if (isBot) {
        const idx = player.deck.findIndex(isTarget);
        if (idx !== -1) {
          const picked = player.deck.splice(idx, 1)[0];
          const emptyRc = pickSmartBotCallZone(player, picked, false, { preferBackRow: true }) || 'RC_BACK_CENTER';
          overwriteRcByAbility(nextState, playerId, emptyRc, {
            instanceId: `unit-valstrax-g1-${playerId}-${Date.now()}`,
            card: picked,
            zone: emptyRc,
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
            cannotBeChosenOppTurns: 1,
          });
          shufflePlayerDeck(nextState, playerId);
          triggerRcCallByAbilitySkills(nextState, playerId, picked, emptyRc, true);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] ของ [${rideCard.name}]: ค้นหา [${picked.name}] คอลลง ${emptyRc.replace('RC_', '')} (ไม่ถูกเลือกจากความสามารถคู่แข่งจนจบเทิร์นถัดไปของคู่แข่ง) และสับกอง!`,
            'SKILL'
          );
        }
      } else {
        enqueueSimultaneousSkill(nextState, {
          playerId,
          kind: 'VALSTRAX_G1_SEARCH',
          card: rideCard,
          title: `${rideCard.name} — ค้นหา G1 เอพิออธ/ลูดรอธ`,
          subtitle: 'ค้นหา G1 "เอพิออธ" หรือ "ลูดรอธ" จากกองคอลลง (RC) (กันเลือก)',
          isMandatory: true,
        });
      }
    }
  }

  // 7e. Valstrax G2 rode upon by Base G3 Valstrax AND Base G3 Valstrax placed on VC
  const isValstraxG2Old =
    oldVanguard &&
    (oldVanguard.card.id.startsWith('de-valstrax-g2') || oldVanguard.card.name === 'มังกรบรรพกาลผู้ย้อมท้องนภาให้แดงฉาน วัลสแตรกซ์');
  const isValstraxG3New = isBaseG3Valstrax(rideCard);

  if (isValstraxG2Old && isValstraxG3New) {
    const hasPinnacleDeck = player.deck.some((c) => c.cardType === 'SET_ORDER' && isRuinedPinnacleName(c));
    const hasPinnacleHand = player.hand.some((c) => c.cardType === 'SET_ORDER' && isRuinedPinnacleName(c));
    if (!isBot || (player.soul.length >= 1 && (hasPinnacleDeck || hasPinnacleHand))) {
      if (isBot) {
        player.drop.push(player.soul.pop()!);
        let placed: Card | null = null;
        const deckIdx = player.deck.findIndex((c) => c.cardType === 'SET_ORDER' && isRuinedPinnacleName(c));
        const handIdx = player.hand.findIndex((c) => c.cardType === 'SET_ORDER' && isRuinedPinnacleName(c));
        if (handIdx !== -1) {
          placed = player.hand.splice(handIdx, 1)[0];
          player.orderZone.push(placed);
          drawCardFromDeckToHand(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] ของ [${oldVanguard.card.name}]: จ่าย [SB(1)] นำ [${placed.name}] จากมือเข้าออเดอร์โซน และจั่วการ์ด 1 ใบ!`,
            'SKILL'
          );
        } else if (deckIdx !== -1) {
          placed = player.deck.splice(deckIdx, 1)[0];
          player.orderZone.push(placed);
          shufflePlayerDeck(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] ของ [${oldVanguard.card.name}]: จ่าย [SB(1)] ค้นหา [${placed.name}] จากกองเข้าออเดอร์โซน และสับกอง!`,
            'SKILL'
          );
        }
        if (placed) checkOrderZonePlacementTriggers(nextState, playerId, placed);
      } else {
        enqueueSimultaneousSkill(nextState, {
          playerId,
          kind: 'VALSTRAX_G2_RODE',
          card: oldVanguard.card,
          title: `${oldVanguard.card.name} — นำ "ยอดผาทลาย" เข้า Order Zone`,
          subtitle: 'จ่าย [SB(1)] ➔ นำ Set Order "ยอดผาทลาย" จากมือหรือกองเข้า Order Zone',
          meta: { chainG3Place: false },
          isMandatory: true,
        });
      }
    }
  }

  if (isValstraxG3New) {
    queueValstraxG3PlaceTrigger(nextState, playerId);
  }

  // 8. Final Rush for Bruce
  if (rideCard.name.includes('Bruce') && nextState.currentTurn >= 4) {
    player.finalRushActive = true;
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `⚡ Entered FINAL RUSH!`,
      'SKILL'
    );
  }

  // 9. Keter Sanctuary / Dragheart, Luard Ride Line Triggers
  // 9a. Dragwizard, Knies (keter-luard-g1) rode upon Dragprince, Rute (keter-luard-g0): Draw 1 + Crest "แดรกฮาร์ต, ลูอาร์ด"
  const isLuardG0Old =
    oldVanguard &&
    (oldVanguard.card.id.startsWith('keter-luard-g0') || oldVanguard.card.name === 'แดรกพรินซ์, รูต');
  const isLuardG1Ride =
    rideCard.id.startsWith('keter-luard-g1') || rideCard.name === 'แดรกวิซาร์ด, นีช';
  if (isLuardG0Old && isLuardG1Ride) {
    drawCardFromDeckToHand(nextState, playerId);
    const luardCrest = CARD_DATABASE['crest-dragheart-luard'];
    if (luardCrest) {
      player.activeCrest = luardCrest;
      if (!player.activeCrests) player.activeCrests = [];
      if (
        !player.activeCrests.some(
          (c) => c.id.startsWith('crest-dragheart-luard') || c.name === 'แดรกฮาร์ต, ลูอาร์ด'
        )
      ) {
        player.activeCrests.push(luardCrest);
      }
      if (player.crestDeck) {
        player.crestDeck = player.crestDeck.filter(
          (c) => !c.id.startsWith('crest-dragheart-luard') && c.name !== 'แดรกฮาร์ต, ลูอาร์ด'
        );
      }
    }
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `✦ สกิล [AUTO] ของ [${rideCard.name}]: จั่วการ์ด 1 ใบ และได้รับเครสต์ [แดรกฮาร์ต, ลูอาร์ด] ลงสนาม!`,
      'SKILL'
    );
  }

  // 9b. Dragwizard, Liafall (keter-luard-g2) rode upon by G3 with "ลูอาร์ด" in name: COST[SB(1)] -> Draw 1
  const isLuardG2Old =
    oldVanguard &&
    (oldVanguard.card.id.startsWith('keter-luard-g2') || oldVanguard.card.name === 'แดรกวิซาร์ด, เลียร์•ฟาล');
  if (isLuardG2Old && rideCard.grade === 3 && isLuardName(rideCard) && (!isBot || player.soul.length >= 1)) {
    if (isBot) {
      const sb = player.soul.pop()!;
      player.drop.push(sb);
      drawCardFromDeckToHand(nextState, playerId);
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล [AUTO] ของ [${oldVanguard!.card.name}]: จ่าย [SB(1) - ${sb.name}] ➔ จั่วการ์ด 1 ใบ!`,
        'SKILL'
      );
    } else {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'LUARD_G2_RODE',
        card: oldVanguard!.card,
        title: `${oldVanguard!.card.name} — [AUTO] จ่าย [SB(1)] จั่ว 1 ใบ`,
        subtitle: 'ถูกไรด์ทับโดยเกรด 3 "ลูอาร์ด" ➔ จ่าย [SB(1)] จั่วการ์ด 1 ใบ',
        isMandatory: true,
      });
    }
  }

  // 9c. Morgirl, Wicked? Maple (sto-keter-maple): AUTO[Drop] In Ride Phase when G3+ is placed on VC & no Maple on field
  maybeQueueMapleDropCall(nextState, playerId);

  // 10. Dark States / Almajestar Ride Line Triggers
  // 10a. Schwart=Sparda (ds-astroea-g1): Mandatory when rode upon by "ทูรัน=ไดน่า" -> SC(2); if Critical Trigger SC'd -> Draw 1
  const isSchwartSpardaOld =
    oldVanguard &&
    (oldVanguard.card.id.startsWith('ds-astroea-g1') || oldVanguard.card.name.includes('ชวาร์ต=สปาร์ด้า'));
  const isTuranDynaRide =
    rideCard.id.startsWith('ds-astroea-g2') || rideCard.name.includes('ทูรัน=ไดน่า');
  if (isSchwartSpardaOld && isTuranDynaRide && player.deck.length > 0) {
    if (isBot) {
      const count = Math.min(2, player.deck.length);
      const charged = player.deck.splice(0, count);
      player.soul.push(...charged);
      pushVisualEvent(nextState, 'SC_REVEAL', playerId, charged);
      const hitCrit = charged.some((c) => c.triggerType === 'CRITICAL');
      let drawText = '';
      if (hitCrit && player.deck.length > 0) {
        const dCard = drawCardFromDeckToHand(nextState, playerId)!;
        drawText = ` และพบคริติคอลทริกเกอร์ ➔ จั่วการ์ด 1 ใบ (${dCard.name})!`;
      }
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล [AUTO] ของ [${oldVanguard!.card.name}]: [S-Charge (${count})] (${charged.map((c) => c.name).join(', ')})${drawText}`,
        'SKILL'
      );
    } else {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'DS_SCHWART_SPARDA_RIDE',
        card: oldVanguard!.card,
        title: `${oldVanguard!.card.name} — [AUTO] S-Charge (2)`,
        subtitle: 'ถูกไรด์ทับโดย "ทูรัน=ไดน่า" ➔ S-Charge (2) (บังคับทำงาน — ถ้าพบคริติคอลทริกเกอร์ จั่ว 1 ใบ)',
        isMandatory: true,
      });
    }
  }

  // 10b. Turan=Dyna (ds-astroea-g2): When rode upon by unit with "แอสโทรอา" -> call <=1 "ชวาร์ต=สปาร์ด้า" from Soul and this card from Soul to [RC]
  const isTuranDynaOld =
    oldVanguard &&
    (oldVanguard.card.id.startsWith('ds-astroea-g2') || oldVanguard.card.name.includes('ทูรัน=ไดน่า'));
  if (isTuranDynaOld && isAstroeaName(rideCard)) {
    const turanIdx = player.soul.findIndex(
      (c) => c.id.startsWith('ds-astroea-g2') || c.name.includes('ทูรัน=ไดน่า')
    );
    const schwartIdx = player.soul.findIndex(
      (c) => c.id.startsWith('ds-astroea-g1') || c.name.includes('ชวาร์ต=สปาร์ด้า')
    );
    if (turanIdx !== -1 || schwartIdx !== -1) {
      if (isBot) {
        const calledNames: string[] = [];
        if (turanIdx !== -1) {
          const turanCard = player.soul.splice(turanIdx, 1)[0];
          const fz =
            pickSmartBotCallZone(player, turanCard, false, { preferBackRow: false }) || 'RC_FRONT_LEFT';
          overwriteRcByAbility(nextState, playerId, fz, {
            instanceId: `unit-turan-ride-${playerId}-${Date.now()}`,
            card: turanCard,
            zone: fz,
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
            placedThisTurn: true,
          });
          triggerRcCallByAbilitySkills(nextState, playerId, turanCard, fz, false);
          calledNames.push(`${turanCard.name} (${fz.replace('RC_', '')})`);
        }
        const sIdxAfter = player.soul.findIndex(
          (c) => c.id.startsWith('ds-astroea-g1') || c.name.includes('ชวาร์ต=สปาร์ด้า')
        );
        if (sIdxAfter !== -1) {
          const sCard = player.soul.splice(sIdxAfter, 1)[0];
          const bz =
            pickSmartBotCallZone(player, sCard, false, { preferBackRow: true }) || 'RC_BACK_LEFT';
          overwriteRcByAbility(nextState, playerId, bz, {
            instanceId: `unit-schwart-ride-${playerId}-${Date.now()}`,
            card: sCard,
            zone: bz,
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
            placedThisTurn: true,
          });
          triggerRcCallByAbilitySkills(nextState, playerId, sCard, bz, false);
          calledNames.push(`${sCard.name} (${bz.replace('RC_', '')})`);
        }
        if (calledNames.length > 0) {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] ของ [${oldVanguard!.card.name}]: คอล [${calledNames.join(' & ')}] จากโซลลง (RC)!`,
            'SKILL'
          );
        }
      } else {
        enqueueSimultaneousSkill(nextState, {
          playerId,
          kind: 'DS_TURAN_DYNA_RIDE',
          card: oldVanguard!.card,
          title: `${oldVanguard!.card.name} — [AUTO] คอลจาก Soul ลง (RC)`,
          subtitle: 'เลือก "ชวาร์ต=สปาร์ด้า" (ไม่เกิน 1 ใบ) และ "ทูรัน=ไดน่า" จากโซล คอลลง (RC)',
          isMandatory: true,
        });
      }
    }
  }

  // 11. Stoicheia Ride Line & UnisonDress Triggers
  // 11a. Rorowa G1 (sto-rorowa-g1): When rode upon "เด็กหนุ่มแห่งไบโอรอยด์ โรโรวา", call <=1 Plant Token to RC_BACK_CENTER
  const isRorowaG0Old = oldVanguard && (oldVanguard.card.id.startsWith('sto-rorowa-g0') || oldVanguard.card.name.includes('เด็กหนุ่มแห่งไบโอรอยด์ โรโรวา'));
  const isRorowaG1Ride = rideCard.id.startsWith('sto-rorowa-g1') || rideCard.name.includes('ลืมตาตื่นจากการหลับใหล โรโรวา');
  if (isRorowaG0Old && isRorowaG1Ride) {
    if (isBot) {
      summonPlantTokens(nextState, playerId, ['RC_BACK_CENTER'], rideCard.name);
    } else {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'STO_ROROWA_G1_TOKEN',
        card: rideCard,
        title: `${rideCard.name} — [AUTO] คอลแพลนท์·โทเคน`,
        subtitle: 'ไรด์ทับ โรโรวา G0 ➔ คอลแพลนท์·โทเคนไม่เกิน 1 ใบลงช่องกลางแถวหลัง',
      });
    }
  }

  // 11b. Rorowa G2 (sto-rorowa-g2): When placed on [V], COST[Retire 1 RG] -> call <=2 Plant Tokens to [R]
  const isRorowaG2Ride = rideCard.id.startsWith('sto-rorowa-g2') || rideCard.name.includes('สู่โลก3000ปีให้หลัง โรโรวา');
  if (isRorowaG2Ride && getOccupiedRcZones(player).length >= 1) {
    if (isBot) {
      const retZone = getOccupiedRcZones(player)[0];
      const u = retZone ? player.rearguards[retZone as keyof typeof player.rearguards] : null;
      if (u && retZone) {
        disposeLeavingRcUnit(nextState, playerId, u, 'DROP');
        player.rearguards[retZone as keyof typeof player.rearguards] = null;
        const emptyOrder: UnitZone[] = ['RC_BACK_CENTER', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_RIGHT'];
        const open = emptyOrder.filter((z) => !player.rearguards[z as keyof typeof player.rearguards]).slice(0, 2);
        summonPlantTokens(nextState, playerId, open.length > 0 ? open : [retZone], rideCard.name);
      }
    } else {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'STO_ROROWA_G2_TOKEN',
        card: rideCard,
        title: `${rideCard.name} — [AUTO][V] รีไทร์ 1 RG คอล 2 โทเคน`,
        subtitle: 'รีไทร์เรียร์การ์ด 1 ใบ ➔ คอลแพลนท์·โทเคนไม่เกิน 2 ใบลง (RC)',
      });
    }
  }

  // 11c. Black Tears Dragon (sto-black-tears-dragon): When placed on [V], choose <=1 Normal Order from Drop -> Hand
  const isBlackTearsRide = rideCard.id.startsWith('sto-black-tears-dragon') || rideCard.name === 'มังกรกระดูกน้ำตาทมิฬ';
  if (isBlackTearsRide && player.drop.some((c) => c.cardType === 'NORMAL_ORDER' || c.cardType === 'ORDER')) {
    if (isBot) {
      const ordIdx = player.drop.findIndex((c) => c.cardType === 'NORMAL_ORDER' || c.cardType === 'ORDER');
      if (ordIdx !== -1) {
        const picked = player.drop.splice(ordIdx, 1)[0];
        player.hand.push(picked);
        emitHandReveal(nextState, playerId, [picked], 'DROP');
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO] ของ [${rideCard.name}]: นำนอมอลออเดอร์ [${picked.name}] จากดรอปโซนขึ้นมือ!`,
          'SKILL'
        );
      }
    } else {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'STO_BLACK_TEARS_VC',
        card: rideCard,
        title: `${rideCard.name} — [AUTO][V] เก็บนอมอลออเดอร์`,
        subtitle: 'เลือกนอมอลออเดอร์จาก Drop Zone ไม่เกิน 1 ใบ ขึ้นมือ',
      });
    }
  }

  // 11d. Marche Fleur, Lianorn·Vivace (sto-lianorn-vivace): <UnisonDress>
  // AUTO: When placed by riding over differently named "เลียร์นอร์น" OR unit in <UnisonDress> -> Draw 1 & enter <UnisonDress> until end of fight
  if (
    isLianornVivaceCard(rideCard) &&
    oldVanguard &&
    ((isLianornName(oldVanguard.card) && oldVanguard.card.name !== rideCard.name) || Boolean(oldVanguard.isUnisonDressed))
  ) {
    if (player.vanguard) {
      player.vanguard.isUnisonDressed = true;
    }
    const drawn = drawCardFromDeckToHand(nextState, playerId);
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `🌸 <UnisonDress> [${rideCard.name}]: จั่วการ์ด 1 ใบ${drawn ? ` (${drawn.name})` : ''} และเข้าสู่สถานะ <UnisonDress> จนจบไฟท์!`,
      'SKILL'
    );
  }
}

export function queueValstraxG3PlaceTrigger(nextState: RoomState, playerId: string): void {
  const player = nextState.players[playerId];
  if (!player) return;
  const isTarget = (c: Card) => c.grade === 1 && isEpiothOrLudrothName(c);
  if (playerId === 'bot-player' && (player.soul.length < 1 || !player.drop.some(isTarget))) return;

  if (playerId === 'bot-player') {
    player.drop.push(player.soul.pop()!);
    const idx = player.drop.findIndex(isTarget);
    if (idx !== -1) {
      const picked = player.drop.splice(idx, 1)[0];
      const emptyRc = pickSmartBotCallZone(player, picked, false, { preferBackRow: true }) || 'RC_BACK_CENTER';
      overwriteRcByAbility(nextState, playerId, emptyRc, {
        instanceId: `unit-valstrax-g3-place-${playerId}-${Date.now()}`,
        card: picked,
        zone: emptyRc,
        isRested: false,
        tempPower: 0,
        tempCritical: 0,
      });
      triggerRcCallByAbilitySkills(nextState, playerId, picked, emptyRc, true);
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล [AUTO] ของ [มังกรอุกกาบาตเพลิงสีชาด ผู้แหวกม่านฟ้า วัลสแตรกซ์]: จ่าย [SB(1)] คอล [${picked.name}] จาก Drop ลง ${emptyRc.replace('RC_', '')}!`,
        'SKILL'
      );
    }
  } else {
    const vgCard = player.vanguard?.card;
    if (vgCard) {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'VALSTRAX_G3_PLACE',
        card: vgCard,
        title: `${vgCard.name} — คอล G1 เอพิออธ/ลูดรอธ จาก Drop`,
        subtitle: 'จ่าย [SB(1)] ➔ คอล G1 "เอพิออธ" หรือ "ลูดรอธ" จาก Drop ลง (RC)',
        isMandatory: true,
      });
    }
  }
}

function drawNextDamageCheck(
  nextState: RoomState,
  defendingPlayerId: string,
  attackingPlayerId: string
): void {
  const defendingPlayer = nextState.players[defendingPlayerId];
  if (!defendingPlayer) return;

  if (defendingPlayer.deck.length === 0) {
    if (nextState.isTestMode) {
      if (defendingPlayerId === 'test-dummy') {
        const recycled = [
          ...defendingPlayer.damage.map((d) => d.card),
          ...defendingPlayer.drop.splice(0, defendingPlayer.drop.length),
        ];
        defendingPlayer.damage = [];
        if (recycled.length > 0) {
          defendingPlayer.deck.push(...recycled);
        }
      }
      if (defendingPlayer.deck.length === 0) {
        nextState.pendingCheckReveal = null;
        defendingPlayer.triggerZone = null;
        if (nextState.currentAttack) nextState.currentAttack.step = 'DONE';
        return;
      }
    } else {
      nextState.winnerPlayerId = attackingPlayerId;
      nextState.winReason = `${defendingPlayer.name} ran out of cards!`;
      nextState.status = 'FINISHED';
      defendingPlayer.triggerZone = null;
      nextState.pendingCheckReveal = null;
      defendingPlayer.drop.push(...defendingPlayer.guardianZone);
      defendingPlayer.guardianZone = [];
      if (nextState.currentAttack) nextState.currentAttack.step = 'DONE';
      return;
    }
  }

  let dmgCard = defendingPlayer.deck.shift()!;

  // Uma Musume Crest AUTO: When damage check reveals a Set Order "สนาม", put that card into drop zone, then put top card of deck into damage zone instead!
  const hasUmaCrest =
    (defendingPlayer.activeCrest && (defendingPlayer.activeCrest.id === 'crest-uma' || defendingPlayer.activeCrest.name.includes('Uma Musume'))) ||
    (defendingPlayer.activeCrests && defendingPlayer.activeCrests.some((c) => c.id === 'crest-uma' || c.name.includes('Uma Musume'))) ||
    defendingPlayer.orderZone.some((c) => c.id === 'crest-uma');

  const isFieldOrder =
    dmgCard.race === 'สนาม' ||
    dmgCard.id === 'order-yayoi-sho' ||
    dmgCard.id === 'order-satsuki-sho' ||
    dmgCard.name.includes('Yayoi') ||
    dmgCard.name.includes('Satsuki');

  if (hasUmaCrest && isFieldOrder) {
    defendingPlayer.drop.push(dmgCard);
    nextState.logs = logEvent(
      nextState.logs,
      defendingPlayerId,
      defendingPlayer.name,
      `✦ สกิล [AUTO] ของ เครสต์ [Uma Musume Pretty Derby]: ดาเมจเช็คพบออเดอร์ "สนาม" [${dmgCard.name}] ➔ นำลงช่องดรอป แล้วนำใบบนสุดจากกองเข้าดาเมจโซนแทน!`,
      'SKILL'
    );
    if (defendingPlayer.deck.length === 0) {
      if (nextState.isTestMode) {
        nextState.pendingCheckReveal = null;
        defendingPlayer.triggerZone = null;
        if (nextState.currentAttack) nextState.currentAttack.step = 'DONE';
        return;
      }
      nextState.winnerPlayerId = attackingPlayerId;
      nextState.winReason = `${defendingPlayer.name} ran out of cards!`;
      nextState.status = 'FINISHED';
      defendingPlayer.triggerZone = null;
      nextState.pendingCheckReveal = null;
      defendingPlayer.drop.push(...defendingPlayer.guardianZone);
      defendingPlayer.guardianZone = [];
      if (nextState.currentAttack) nextState.currentAttack.step = 'DONE';
      return;
    }
    dmgCard = defendingPlayer.deck.shift()!;
  }

  if (nextState.currentAttack && typeof nextState.currentAttack.pendingDamageCount === 'number' && nextState.currentAttack.pendingDamageCount > 0) {
    nextState.currentAttack.pendingDamageCount -= 1;
  }

  const totalChecks = nextState.currentAttack?.totalDamageCount || 1;
  const remainingAfter = nextState.currentAttack?.pendingDamageCount || 0;
  const checkIndex = Math.max(1, totalChecks - remainingAfter);

  defendingPlayer.triggerZone = dmgCard;
  nextState.pendingCheckReveal = {
    id: `dmg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    playerId: defendingPlayerId,
    card: dmgCard,
    isDamageCheck: true,
    checkIndex,
    totalChecks,
  };

  if (dmgCard.triggerType) {
    nextState.logs = logEvent(
      nextState.logs,
      defendingPlayerId,
      defendingPlayer.name,
      `✦ DAMAGE CHECK (${checkIndex}/${totalChecks}): [${dmgCard.triggerType} TRIGGER] ${dmgCard.name}!`,
      'TRIGGER'
    );
  } else {
    nextState.logs = logEvent(
      nextState.logs,
      defendingPlayerId,
      defendingPlayer.name,
      `✦ Damage Check (${checkIndex}/${totalChecks}): ${dmgCard.name}`,
      'DAMAGE'
    );
  }
}

function hasSameNameRearguard(player: PlayerField, cardName: string): boolean {
  return Object.values(player.rearguards).some((u) => u && u.card.name === cardName);
}

function triggerRcCallByAbilitySkills(
  nextState: RoomState,
  playerId: string,
  calledCard: Card,
  zone: UnitZone,
  viaVanguardAbility: boolean
): void {
  const player = nextState.players[playerId];
  if (!player) return;

  // 1. Cyber Twin Dragon AUTO: When placed on RC by card ability, if Crest "ไซเบอร์ เอนด์ ดราก้อน", COST[CB(1)], choose <=1 non-Sentinel in Bind -> to hand
  if (
    (calledCard.id.startsWith('bg-cyber-twin') || calledCard.name === 'ไซเบอร์ ทวิน ดราก้อน') &&
    hasCyberEndCrest(player)
  ) {
    const nonSentinelBindIndices = (player.bindZone || [])
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => !isSentinelCard(c));
    if (playerId !== 'bot-player' || (canPayCbWithDiscount(player, 1) && nonSentinelBindIndices.length > 0)) {
      if (playerId === 'bot-player' && nextState.botDifficulty !== 'HARD') {
        payCbWithDiscount(player, 1);
        const pickIdx = nonSentinelBindIndices[0].idx;
        const picked = player.bindZone.splice(pickIdx, 1)[0];
        player.hand.push(picked);
        emitHandReveal(nextState, playerId, [picked], 'BIND');
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO] ของ [ไซเบอร์ ทวิน ดราก้อน]: จ่าย [CB(1)] นำ [${picked.name}] จากไบนด์โซนขึ้นมือ!`,
          'SKILL'
        );
      } else if (!nextState.pendingCyberTwinCall) {
        enqueueSimultaneousSkill(nextState, {
          playerId,
          kind: 'CYBER_TWIN_CALL',
          card: calledCard,
          title: `${calledCard.name} — นำการ์ดจาก Bind ขึ้นมือ`,
          subtitle: 'จ่าย [CB(1)] ➔ เลือกการ์ดไม่ใช่พิทักษ์ 1 ใบจาก Bind Zone ขึ้นมือ',
        });
      }
    }
  }

  // 2. Cyber Jormungandr AUTO: When placed on RC by VG ability with Crest "ไซเบอร์ เอนด์ ดราก้อน", COST[Bind 1 <ไซเบอร์ ดราก้อน> from Drop] -> +10,000 Power until end of turn
  if (
    viaVanguardAbility &&
    (calledCard.id.startsWith('bg-cyber-jormungandr') || calledCard.name.includes('จอร์มุงการ์ดร์')) &&
    hasCyberEndCrest(player)
  ) {
    const dropCyberIdx = player.drop.findIndex((c) => hasCyberDragonClanOrName(c));
    if (playerId !== 'bot-player' || dropCyberIdx !== -1) {
      if (playerId === 'bot-player' && nextState.botDifficulty !== 'HARD') {
        const bound = player.drop.splice(dropCyberIdx, 1)[0];
        addToPlayerBind(player, bound);
        const unit = player.rearguards[zone as keyof typeof player.rearguards];
        if (unit) unit.tempPower += 10000;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO] ของ [ไซเบอร์ จอร์มุงการ์ดร์]: ไบนด์ [${bound.name}] จากดรอปโซน ➔ ได้รับ [Power]+10,000 จนจบเทิร์น!`,
          'SKILL'
        );
      } else if (!nextState.pendingCyberJormungandrCall) {
        enqueueSimultaneousSkill(nextState, {
          playerId,
          kind: 'CYBER_JORMUNGANDR_CALL',
          card: calledCard,
          title: `${calledCard.name} — ไบนด์รับ +10,000 Power`,
          subtitle: 'ไบนด์ <ไซเบอร์ ดราก้อน> จาก Drop 1 ใบ ➔ รับ [Power]+10,000 จนจบเทิร์น',
          meta: { zone },
        });
      }
    }
  }

  // 3. Go Ahead Mikani AUTO [R]: When placed on [R], you may SC(1)
  if (isGoAheadMikani(calledCard) && player.deck.length > 0) {
    if (playerId === 'bot-player') {
      const sc = player.deck.shift()!;
      player.soul.push(sc);
      pushVisualEvent(nextState, 'SC_REVEAL', playerId, [sc]);
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล [AUTO][R] ของ [${calledCard.name}]: [S-Charge 1] นำการ์ด 1 ใบเข้าโซล!`,
        'SKILL'
      );
    } else if (!nextState.pendingMikaniAutoSc) {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'MIKANI_AUTO_SC',
        card: calledCard,
        title: `${calledCard.name} — [AUTO][R] S-Charge (1)`,
        subtitle: 'เมื่อถูกวางบน (RC) ➔ สามารถ [S-Charge 1] นำใบบนสุดกองเข้าโซล',
        meta: { zone },
      });
    }
  }

  // 4. Semias AUTO [GB1] outside Battle Phase
  if (
    nextState.phase !== 'BATTLE' &&
    (calledCard.id.startsWith('keter-semias') || calledCard.name === 'แดรกวิซาร์ด, เซมิอัส') &&
    getGenerationBreakCount(player) >= 1 &&
    player.vanguard &&
    isLuardName(player.vanguard.card) &&
    player.deck.length > 0
  ) {
    if (playerId === 'bot-player') {
      const top2 = player.deck.splice(0, Math.min(2, player.deck.length));
      const unitCands = top2
        .map((c, idx) => ({ c, idx }))
        .filter(({ c }) => !c.cardType.includes('ORDER') && c.cardType !== 'CREST' && c.cardType !== 'G_UNIT' && c.grade <= (player.vanguard?.card.grade || 0))
        .sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
      const uIdx = unitCands.length > 0 ? unitCands[0].idx : -1;
      if (uIdx !== -1) {
        const candidateCard = top2[uIdx];
        const targetRc = pickSmartBotCallZone(player, candidateCard, false, {
          preferBackRow: shouldPreferBackRowForCard(candidateCard),
          onlyOverwriteIfNeededOrUpgrade: true,
        });
        if (targetRc) {
          const picked = top2.splice(uIdx, 1)[0];
          overwriteRcByAbility(nextState, playerId, targetRc, {
            instanceId: `unit-semias-ability-${playerId}-${Date.now()}`,
            card: picked,
            zone: targetRc,
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
            placedThisTurn: true,
            retireEndOfTurn: true,
          });
          triggerRcCallByAbilitySkills(nextState, playerId, picked, targetRc, false);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO][GB1] ของ [${calledCard.name}]: ดู 2 ใบบนสุด คอล [${picked.name}] ลง ${targetRc.replace('RC_', '')} (รีไทร์จบเทิร์น) และที่เหลือวางใต้กอง!`,
            'SKILL'
          );
        }
      }
      top2.forEach((c) => putCardOnDeckBottom(player, c, nextState, playerId));
    } else if (!nextState.pendingSemiasPlace) {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'SEMIAS_PLACE',
        card: calledCard,
        title: `${calledCard.name} — [AUTO][GB1] ดู 2 ใบบนสุด`,
        subtitle: 'ดู 2 ใบบนสุด คอลยูนิตไม่เกิน 1 ใบ (รีไทร์จบเทิร์น) ที่เหลือวางใต้กอง',
        meta: { zone },
      });
    }
  }

  // 5. Tolpaz (keter-tolpaz) AUTO [RC] when called by card ability
  triggerTolpazOnRcPlace(nextState, playerId, calledCard, zone);

  // 6. Dark States & Stoicheia RC on-place abilities (by card ability)
  triggerDarkStatesRcPlaceSkills(nextState, playerId, calledCard, zone, false);
  triggerStoicheiaRcPlaceSkills(nextState, playerId, calledCard, zone, false);
}

function triggerStoicheiaRcPlaceSkills(
  nextState: RoomState,
  playerId: string,
  calledCard: Card,
  zone: UnitZone,
  fromHand: boolean
): void {
  const player = nextState.players[playerId];
  if (!player) return;
  const isBot = playerId === 'bot-player';

  // 1. Elmeda (sto-elmeda): AUTO [R] On place, COST[return 2 originally Ride Deck cards from Soul/Drop face-up to Ride Deck] -> SC(2), choose 1 unit +5000 EOT
  if (isElmedaCard(calledCard) && getTolpazEligibleRideDeckCards(player).length >= 2) {
    if (isBot) {
      const eligible = getTolpazEligibleRideDeckCards(player).slice(0, 2);
      const soulIdxs = eligible.filter((x) => x.source === 'SOUL').map((x) => x.index).sort((a, b) => b - a);
      const dropIdxs = eligible.filter((x) => x.source === 'DROP').map((x) => x.index).sort((a, b) => b - a);
      const returned: string[] = [];
      soulIdxs.forEach((i) => {
        const c = player.soul.splice(i, 1)[0];
        player.rideDeck.push({ ...c, isFaceUp: true });
        returned.push(c.name);
      });
      dropIdxs.forEach((i) => {
        const c = player.drop.splice(i, 1)[0];
        player.rideDeck.push({ ...c, isFaceUp: true });
        returned.push(c.name);
      });
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `💎 สกิล [AUTO][RC] ของ [${calledCard.name}]: คืนการ์ดไรด์เด็ค [${returned.join(', ')}] ➔ S-Charge(2) และมอบ +5,000 Power!`,
        'SKILL'
      );
      startSoulChargeSequence(nextState, playerId, 2, 'STO_ELMEDA_SC');
    } else {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'STO_ELMEDA_PLACE',
        card: calledCard,
        title: `${calledCard.name} — [AUTO][R] คืน Ride Deck & SC(2)`,
        subtitle: 'คืนการ์ดที่เคยอยู่ใน Ride Deck 2 ใบเข้า Ride Deck ➔ SC(2) และ 1 ยูนิต +5,000',
        meta: { zone },
      });
    }
  }

  // 2. Diantha (sto-diantha): AUTO On place from Hand, if VG G3+, COST[CB(1)] -> call 1 G3- from Drop to [R]
  if (
    fromHand &&
    (calledCard.id.startsWith('sto-diantha') || calledCard.name === 'เพอร์ฟอร์มมิ่งเพทัล ไดอันธา') &&
    (player.vanguard?.card.grade || 0) >= 3 &&
    canPayCbWithDiscount(player, 1, 'OTHER')
  ) {
    const callableDrop = player.drop
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => !c.cardType.includes('ORDER') && c.cardType !== 'CREST' && c.cardType !== 'G_UNIT' && c.cardType !== 'MARKER' && c.grade <= 3);
    if (callableDrop.length > 0) {
      if (isBot) {
        callableDrop.sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
        const pick = callableDrop[0];
        const targetRc = pickSmartBotCallZone(player, pick.c, false, {
          preferBackRow: shouldPreferBackRowForCard(pick.c),
          protectZones: [zone],
          onlyOverwriteIfNeededOrUpgrade: true,
        });
        if (targetRc) {
          payCbWithDiscount(player, 1, 'OTHER');
          const called = player.drop.splice(pick.idx, 1)[0];
          overwriteRcByAbility(nextState, playerId, targetRc, {
            instanceId: `unit-diantha-${playerId}-${Date.now()}`,
            card: called,
            zone: targetRc,
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
            placedThisTurn: true,
          });
          triggerRcCallByAbilitySkills(nextState, playerId, called, targetRc, false);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🌸 สกิล [AUTO] ของ [${calledCard.name}]: จ่าย [CB(1)] คอล [${called.name}] จาก Drop ลง ${targetRc.replace('RC_', '')}!`,
            'CALL'
          );
        }
      } else {
        enqueueSimultaneousSkill(nextState, {
          playerId,
          kind: 'STO_DIANTHA_PLACE',
          card: calledCard,
          title: `${calledCard.name} — [AUTO] คอล G3- จาก Drop`,
          subtitle: 'จ่าย [CB(1)] ➔ เลือกการ์ดเกรด 3 หรือต่ำกว่าจาก Drop 1 ใบ คอลลง (RC)',
          meta: { zone },
        });
      }
    }
  }

  // 3. Rosarium Fairy (sto-rosarium-fairy): AUTO On place on [R], COST[retire 1 OTHER RG] -> call <=2 Plant Tokens to [R]
  if (
    (calledCard.id.startsWith('sto-rosarium-fairy') || calledCard.name === 'โรซาเรียม·แฟรี่') &&
    getOccupiedRcZones(player).filter((z) => z !== zone).length >= 1
  ) {
    if (isBot) {
      const otherRgs = getOccupiedRcZones(player).filter((z) => z !== zone);
      const tokenPriority = otherRgs.find((z) => {
        const u = player.rearguards[z as keyof typeof player.rearguards];
        return u && (isPlantTokenCard(u.card) || Boolean(u.card.triggerType));
      });
      if (tokenPriority) {
        const sacrificed = player.rearguards[tokenPriority as keyof typeof player.rearguards]!;
        disposeLeavingRcUnit(nextState, playerId, sacrificed, 'DROP');
        player.rearguards[tokenPriority as keyof typeof player.rearguards] = null;
        const emptyOrder: UnitZone[] = ['RC_BACK_CENTER', 'RC_BACK_LEFT', 'RC_BACK_RIGHT', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT'];
        const open = emptyOrder.filter((z) => z !== zone && !player.rearguards[z as keyof typeof player.rearguards]).slice(0, 2);
        summonPlantTokens(nextState, playerId, open.length > 0 ? open : [tokenPriority], calledCard.name);
      }
    } else {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'STO_ROSARIUM_PLACE',
        card: calledCard,
        title: `${calledCard.name} — [AUTO] รีไทร์ RG อื่น คอล 2 โทเคน`,
        subtitle: 'รีไทร์เรียร์การ์ดใบอื่น 1 ใบ ➔ คอลแพลนท์·โทเคนไม่เกิน 2 ใบลง (RC)',
        meta: { zone },
      });
    }
  }

  // 4. Salvia (sto-salvia): AUTO On place on [R], if VG G3+, may call 1 Plant Token to [R]
  if (
    (calledCard.id.startsWith('sto-salvia') || calledCard.name === 'สเต็ปปิ้งเคลิกซ์ ซัลเวีย') &&
    (player.vanguard?.card.grade || 0) >= 3
  ) {
    if (isBot) {
      const open = (['RC_BACK_CENTER', 'RC_BACK_LEFT', 'RC_BACK_RIGHT', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).find(
        (z) => !player.rearguards[z as keyof typeof player.rearguards]
      );
      if (open) summonPlantTokens(nextState, playerId, [open], calledCard.name);
    } else {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'STO_SALVIA_PLACE',
        card: calledCard,
        title: `${calledCard.name} — [AUTO] คอลแพลนท์·โทเคน`,
        subtitle: 'VG เกรด 3+ ➔ สามารถคอลแพลนท์·โทเคน 1 ใบลง (RC)',
        meta: { zone },
      });
    }
  }

  // 5. Raphaelos (sto-raphaelos): AUTO On place on [R], COST[CB(1)] -> call <=2 Plant Tokens to [R]
  if (
    (calledCard.id.startsWith('sto-raphaelos') || calledCard.name === 'พลัดพาลัน ราฟีรอส') &&
    canPayCbWithDiscount(player, 1, 'OTHER')
  ) {
    if (isBot) {
      const open = (['RC_BACK_CENTER', 'RC_BACK_LEFT', 'RC_BACK_RIGHT', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).filter(
        (z) => !player.rearguards[z as keyof typeof player.rearguards]
      );
      if (open.length > 0) {
        payCbWithDiscount(player, 1, 'OTHER');
        summonPlantTokens(nextState, playerId, open.slice(0, 2), calledCard.name);
      }
    } else {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'STO_RAPHAELOS_PLACE',
        card: calledCard,
        title: `${calledCard.name} — [AUTO] CB(1) คอล 2 โทเคน`,
        subtitle: 'จ่าย [CB(1)] ➔ คอลแพลนท์·โทเคนไม่เกิน 2 ใบลง (RC)',
        meta: { zone },
      });
    }
  }

  // 6. Margaret (sto-margaret): AUTO On place on [R], if Persona Ride this turn, COST[CB(1)] -> opp cannot Intercept EOT & opp front RGs cannot Stand next Stand Phase
  if (
    (calledCard.id.startsWith('sto-margaret') || calledCard.name.includes('มาร์กาเร็ต')) &&
    player.personaRideUsedThisTurn &&
    canPayCbWithDiscount(player, 1, 'OTHER')
  ) {
    if (isBot) {
      const oppId = nextState.playerOrder.find((id) => id !== playerId) || '';
      const opp = nextState.players[oppId];
      if (opp) {
        payCbWithDiscount(player, 1, 'OTHER');
        opp.cannotInterceptThisTurn = true;
        (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).forEach((fz) => {
          const u = opp.rearguards[fz as keyof typeof opp.rearguards];
          if (u) u.cannotStandNextStandPhase = true;
        });
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🌹 สกิล [AUTO] ของ [${calledCard.name}]: จ่าย [CB(1)] คู่แข่งห้าม Intercept เทิร์นนี้ และเรียร์การ์ดแถวหน้าคู่แข่งทั้งหมดจะไม่ Stand ใน Stand Phase ถัดไป!`,
          'SKILL'
        );
      }
    } else {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'STO_MARGARET_PLACE',
        card: calledCard,
        title: `${calledCard.name} — [AUTO] ล็อค Intercept & Front Stand`,
        subtitle: 'เพอร์โซน่าไรด์แล้ว ➔ จ่าย [CB(1)] ห้ามคู่แข่ง Intercept & แถวหน้าคู่แข่งไม่ Stand รอบหน้า',
        meta: { zone },
      });
    }
  }

  // 7. Festoso Dragon (sto-festoso-dragon): AUTO On place on [R] from Hand, if VG "เลียร์นอร์น", COST[CB(1)] -> top 3, pick <=1 G3- (or Mystiark Habitat) call to [R] & gain Boost EOT, discard rest
  if (
    fromHand &&
    (calledCard.id.startsWith('sto-festoso-dragon') || calledCard.name.includes('เฟสโทโซ')) &&
    player.vanguard &&
    isLianornName(player.vanguard.card) &&
    canPayCbWithDiscount(player, 1, 'OTHER') &&
    player.deck.length > 0
  ) {
    if (isBot) {
      payCbWithDiscount(player, 1, 'OTHER');
      const top3 = player.deck.splice(0, Math.min(3, player.deck.length));
      const cands = top3
        .map((c, idx) => ({ c, idx }))
        .filter(({ c }) => isMystiarkHabitat(c) || (!c.cardType.includes('ORDER') && c.cardType !== 'CREST' && c.cardType !== 'G_UNIT' && c.cardType !== 'MARKER' && c.grade <= 3));
      if (cands.length > 0) {
        cands.sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
        const pick = cands[0];
        if (isMystiarkHabitat(pick.c)) {
          const picked = top3.splice(pick.idx, 1)[0];
          player.hand.push(picked);
          emitHandReveal(nextState, playerId, [picked], 'DECK');
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🎵 สกิล [AUTO] ของ [${calledCard.name}]: จ่าย [CB(1)] ดู 3 ใบ ➔ [${picked.name}] (CONT: นำขึ้นมือแทน) และทิ้งที่เหลือ!`,
            'SKILL'
          );
        } else {
          const targetRc = pickSmartBotCallZone(player, pick.c, false, {
            preferBackRow: true,
            protectZones: [zone],
            onlyOverwriteIfNeededOrUpgrade: true,
          });
          if (targetRc) {
            const picked = top3.splice(pick.idx, 1)[0];
            overwriteRcByAbility(nextState, playerId, targetRc, {
              instanceId: `unit-festoso-${playerId}-${Date.now()}`,
              card: picked,
              zone: targetRc,
              isRested: false,
              tempPower: 0,
              tempCritical: 0,
              placedThisTurn: true,
              hasTemporaryBoostUntilEot: true,
            });
            triggerRcCallByAbilitySkills(nextState, playerId, picked, targetRc, false);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `🎵 สกิล [AUTO] ของ [${calledCard.name}]: จ่าย [CB(1)] ดู 3 ใบ ➔ คอล [${picked.name}] ลง ${targetRc.replace('RC_', '')} (ได้รับ "บูสท์" จนจบเทิร์น) และทิ้งที่เหลือ!`,
              'CALL'
            );
          }
        }
      }
      if (top3.length > 0) player.drop.push(...top3);
    } else {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'STO_FESTOSO_PLACE',
        card: calledCard,
        title: `${calledCard.name} — [AUTO] ดู 3 ใบบนสุด`,
        subtitle: 'จ่าย [CB(1)] ➔ ดู 3 ใบ คอลเกรด 3- ไม่เกิน 1 ใบ (ได้ "บูสท์" จบเทิร์น) ที่เหลือลงดรอป',
        meta: { zone },
      });
    }
  }

  // 8. Depths Eli (sto-depths-eli): AUTO On place on [R], COST[CB(1), SB(1)] -> place 1 Dragontree Marker on empty RC, search <=1 "มาสก์•ออฟ•ฮิวดรากรัม" from Deck to Hand, shuffle
  if (
    (calledCard.id.startsWith('sto-depths-eli') || calledCard.name.includes('เดปส์·เอลี')) &&
    canPayCbWithDiscount(player, 1, 'OTHER') &&
    player.soul.length >= 1 &&
    getAvailableDragontreeMarkers(player).length > 0 &&
    getEmptyDragontreeMarkerZones(player).length > 0
  ) {
    if (isBot) {
      payCbWithDiscount(player, 1, 'OTHER');
      applySoulBlast(player, 1, [player.soul.length - 1]);
      const emptyMarker = getEmptyDragontreeMarkerZones(player)[0];
      if (emptyMarker) placeDragontreeMarker(nextState, playerId, emptyMarker);
      const maskIdx = player.deck.findIndex((c) => isMaskOfHydragrum(c));
      let searchMsg = '';
      if (maskIdx !== -1) {
        const picked = player.deck.splice(maskIdx, 1)[0];
        player.hand.push(picked);
        emitHandReveal(nextState, playerId, [picked], 'DECK');
        searchMsg = ` และค้นหา [${picked.name}] ขึ้นมือ`;
      }
      shufflePlayerDeck(nextState, playerId);
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `🌿 สกิล [AUTO] ของ [${calledCard.name}]: จ่าย [CB(1), SB(1)] วางมาร์คเกอร์พฤกษามังกรบน ${emptyMarker?.replace('RC_', '')}${searchMsg} และสับกอง!`,
        'SKILL'
      );
    } else {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'STO_DEPS_ELI_PLACE',
        card: calledCard,
        title: `${calledCard.name} — [AUTO] วางมาร์คเกอร์ & ค้นหา Mask`,
        subtitle: 'จ่าย [CB(1), SB(1)] ➔ วางมาร์คเกอร์พฤกษามังกร + ค้นหา "มาสก์•ออฟ•ฮิวดรากรัม" ขึ้นมือ',
        meta: { zone },
      });
    }
  }
}

function triggerDarkStatesRcPlaceSkills(
  nextState: RoomState,
  playerId: string,
  calledCard: Card,
  zone: UnitZone,
  isFromHand: boolean
): void {
  const player = nextState.players[playerId];
  if (!player) return;
  const isBot = playerId === 'bot-player';

  // A. Kitschpeak Griffon (ds-kitschpeak-griffon): AUTO On RC place, if VG has "อัลมาเจสต้า", choose <=2 Triggers Drop -> Soul
  if (
    (calledCard.id.startsWith('ds-kitschpeak-griffon') || calledCard.name.includes('คิทช์พีค')) &&
    player.vanguard &&
    isAlmajestarName(player.vanguard.card) &&
    player.drop.some((c) => isTriggerCard(c))
  ) {
    if (isBot) {
      const picked: Card[] = [];
      for (let k = 0; k < 2; k++) {
        const critIdx = player.drop.findIndex((c) => c.triggerType === 'CRITICAL');
        const trigIdx = critIdx !== -1 ? critIdx : player.drop.findIndex((c) => isTriggerCard(c));
        if (trigIdx === -1) break;
        const c = player.drop.splice(trigIdx, 1)[0];
        player.soul.push(c);
        picked.push(c);
      }
      if (picked.length > 0) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO][RC] ของ [${calledCard.name}]: นำทริกเกอร์จากดรอปโซน [${picked.map((c) => c.name).join(', ')}] เข้าสู่โซล!`,
          'SKILL'
        );
      }
    } else {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'DS_GRIFFON_PLACE',
        card: calledCard,
        title: `${calledCard.name} — [AUTO][RC] นำทริกเกอร์เข้าโซล`,
        subtitle: 'แวนการ์ดมี "อัลมาเจสต้า" ➔ เลือกทริกเกอร์ยูนิตจากดรอปไม่เกิน 2 ใบเข้าโซล',
        meta: { zone },
      });
    }
  }

  // B. Demon Sheridder (ds-demon-sheridder): AUTO On RC place, COST[CB(1)] -> place 1 Dragontree Marker on empty-marker RC
  if (
    (calledCard.id.startsWith('ds-demon-sheridder') || calledCard.name.includes('เดม่อน•เชริเดอร์')) &&
    (!isBot || (canPayCbWithDiscount(player, 1, 'OTHER') && getAvailableDragontreeMarkers(player).length > 0 && getEmptyDragontreeMarkerZones(player).length > 0))
  ) {
    if (isBot) {
      payCbWithDiscount(player, 1, 'OTHER');
      const emptyM = getEmptyDragontreeMarkerZones(player);
      const prefOrder: UnitZone[] = ['RC_FRONT_RIGHT', 'RC_FRONT_LEFT', 'RC_BACK_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER'];
      const chosenZ = prefOrder.find((z) => emptyM.includes(z)) || emptyM[0];
      const m = placeDragontreeMarker(nextState, playerId, chosenZ);
      if (m) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🌿 สกิล [AUTO][RC] ของ [${calledCard.name}]: จ่าย [CB(1)] ➔ วางมาร์คเกอร์พฤกษามังกรบนช่อง ${chosenZ.replace('RC_', '')}!`,
          'SKILL'
        );
      }
    } else {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'DS_DEMON_SHERIDDER_PLACE',
        card: calledCard,
        title: `${calledCard.name} — [AUTO][RC] วางมาร์คเกอร์พฤกษามังกร`,
        subtitle: 'จ่าย [CB(1)] ➔ เลือก (RC) ที่ไม่มีมาร์คเกอร์ 1 ช่องแล้ววางมาร์คเกอร์พฤกษามังกร',
        meta: { zone },
      });
    }
  }

  // C. Skull Chemda (ds-skull-chemda): AUTO On RC place, COST[CB(1), SB(1)] -> place 1 Dragontree Marker on empty-marker RC, search deck <=1 Mask of Hydragrum to hand, shuffle
  if (
    (calledCard.id.startsWith('ds-skull-chemda') || calledCard.name.includes('สกัล•เคมด้า')) &&
    (!isBot || (canPayCbWithDiscount(player, 1, 'OTHER') && player.soul.length >= 1))
  ) {
    if (isBot) {
      const canGetMarker = getAvailableDragontreeMarkers(player).length > 0 && getEmptyDragontreeMarkerZones(player).length > 0;
      const hasMaskDeck = player.deck.some((c) => isMaskOfHydragrum(c));
      if (canGetMarker || hasMaskDeck) {
        payCbWithDiscount(player, 1, 'OTHER');
        // Avoid SBing Critical triggers or Astroeas if non-crit/non-astroea cards exist
        const sbPrefIdx = player.soul.findIndex((c) => c.triggerType !== 'CRITICAL' && !isAstroeaName(c));
        const sbFallback = player.soul.findIndex((c) => c.triggerType !== 'CRITICAL');
        const chosenSbIdx = sbPrefIdx !== -1 ? sbPrefIdx : sbFallback !== -1 ? sbFallback : player.soul.length - 1;
        applySoulBlast(player, 1, [chosenSbIdx]);

        let markerLog = '';
        if (canGetMarker) {
          const emptyM = getEmptyDragontreeMarkerZones(player);
          const prefOrder: UnitZone[] = ['RC_FRONT_RIGHT', 'RC_FRONT_LEFT', 'RC_BACK_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER'];
          const chosenZ = prefOrder.find((z) => emptyM.includes(z)) || emptyM[0];
          if (placeDragontreeMarker(nextState, playerId, chosenZ)) {
            markerLog = `วางมาร์คเกอร์พฤกษามังกรบน ${chosenZ.replace('RC_', '')}`;
          }
        }
        let maskLog = '';
        const mIdx = player.deck.findIndex((c) => isMaskOfHydragrum(c));
        if (mIdx !== -1) {
          const maskCard = player.deck.splice(mIdx, 1)[0];
          player.hand.push(maskCard);
          emitHandReveal(nextState, playerId, [maskCard], 'DECK');
          maskLog = `ค้นหา [${maskCard.name}] ขึ้นมือ`;
        }
        shufflePlayerDeck(nextState, playerId);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🌿 สกิล [AUTO][RC] ของ [${calledCard.name}]: จ่าย [CB(1), SB(1)] ➔ ${[markerLog, maskLog].filter(Boolean).join(' และ ') || 'สับกองการ์ด'}!`,
          'SKILL'
        );
      }
    } else {
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'DS_SKULL_CHEMDA_PLACE',
        card: calledCard,
        title: `${calledCard.name} — [AUTO][RC] วางมาร์คเกอร์ & ค้นหา Mask`,
        subtitle: 'จ่าย [CB(1), SB(1)] ➔ วางมาร์คเกอร์พฤกษามังกร และค้นหา "มาสก์•ออฟ•ฮิวดรากรัม" ขึ้นมือ',
        meta: { zone },
      });
    }
  }

  // D. Lamina (ds-lamina): AUTO When placed on RC FROM HAND, if Persona Rode this turn -> COST[CB(1)] call 1 card from Soul to RC, and if called, may SC(1)
  if (
    isFromHand &&
    (calledCard.id.startsWith('ds-lamina') || calledCard.name.includes('เลมีนา')) &&
    player.personaRideUsedThisTurn
  ) {
    const vgGrade = player.vanguard?.card.grade || 0;
    const callableSoul = player.soul
      .map((c, idx) => ({ c, idx }))
      .filter(
        ({ c }) =>
          !c.cardType.includes('ORDER') &&
          c.cardType !== 'CREST' &&
          c.cardType !== 'G_UNIT' &&
          c.cardType !== 'MARKER' &&
          c.grade <= vgGrade
      );
    if (!isBot || (canPayCbWithDiscount(player, 1, 'OTHER') && callableSoul.length > 0)) {
      if (isBot) {
        payCbWithDiscount(player, 1, 'OTHER');
        callableSoul.sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
        const pick = callableSoul[0];
        const targetRc = pickSmartBotCallZone(player, pick.c, false, {
          preferBackRow: shouldPreferBackRowForCard(pick.c),
          protectZones: [zone],
        });
        if (targetRc) {
          const called = player.soul.splice(pick.idx, 1)[0];
          overwriteRcByAbility(nextState, playerId, targetRc, {
            instanceId: `unit-lamina-soul-${playerId}-${Date.now()}`,
            card: called,
            zone: targetRc,
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
            placedThisTurn: true,
          });
          triggerRcCallByAbilitySkills(nextState, playerId, called, targetRc, false);
          let scMsg = '';
          if (player.deck.length > 0) {
            const sc = player.deck.shift()!;
            player.soul.push(sc);
            pushVisualEvent(nextState, 'SC_REVEAL', playerId, [sc]);
            scMsg = ` และ [S-Charge(1)] (${sc.name})`;
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `⚡ สกิล [AUTO][RC] ของ [${calledCard.name}]: จ่าย [CB(1)] คอล [${called.name}] จากโซลลง ${targetRc.replace('RC_', '')}${scMsg}!`,
            'SKILL'
          );
        }
      } else {
        enqueueSimultaneousSkill(nextState, {
          playerId,
          kind: 'DS_LAMINA_PLACE_HAND',
          card: calledCard,
          title: `${calledCard.name} — [AUTO][RC] คอลจากโซล & SC(1)`,
          subtitle: 'เพอร์โซน่าไรด์ในเทิร์นนี้ ➔ จ่าย [CB(1)] คอลการ์ดจากโซล 1 ใบลง (RC) และอาจ SC(1)',
          meta: { zone },
        });
      }
    }
  }
}

function queuePostStrideFollowups(nextState: RoomState, playerId: string): void {
  const player = nextState.players[playerId];
  if (!player) return;

  const vgCard = player.vanguard?.card;
  if (!vgCard) return;

  // Eternal Light Cyber Dragon AUTO [Soul]
  const alreadyQueuedSoulCall = Boolean(
    nextState.pendingSimultaneousSkills?.some((s) => s.kind === 'CYBER_SOUL_CALL' && s.playerId === playerId)
  );
  if (
    !player.cyberEternalLightSoulUsedThisTurn &&
    !player.cyberEternalLightPromptedThisTurn &&
    !alreadyQueuedSoulCall &&
    vgCard.grade >= 4 &&
    isCyberDragonName(vgCard) &&
    !hasSameNameRearguard(player, 'จักรกลแสงนิรันดร์ ไซเบอร์ ดราก้อน') &&
    (playerId !== 'bot-player' || player.soul.length >= 2)
  ) {
    const soulIdx = player.soul.findIndex(
      (c) => c.id.startsWith('bg-cyber-eternal-light') || c.name === 'จักรกลแสงนิรันดร์ ไซเบอร์ ดราก้อน'
    );
    if (soulIdx !== -1) {
      player.cyberEternalLightPromptedThisTurn = true;
      if (playerId === 'bot-player' && nextState.botDifficulty !== 'HARD') {
        const otherIdx = player.soul.findIndex((_, i) => i !== soulIdx);
        if (otherIdx !== -1) {
          const calledCard = player.soul[soulIdx];
          const sbCard = player.soul[otherIdx];
          const hi = Math.max(soulIdx, otherIdx);
          const lo = Math.min(soulIdx, otherIdx);
          player.soul.splice(hi, 1);
          player.soul.splice(lo, 1);
          player.drop.push(sbCard);
          const emptyRc = pickSmartBotCallZone(player, calledCard, false, { preferBackRow: false }) || 'RC_FRONT_RIGHT';
          const newUnit: FieldUnit = {
            instanceId: `unit-soul-${playerId}-${Date.now()}`,
            card: calledCard,
            zone: emptyRc,
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
          };
          overwriteRcByAbility(nextState, playerId, emptyRc, newUnit);
          player.cyberEternalLightSoulUsedThisTurn = true;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO][โซล] ของ [${calledCard.name}]: จ่าย [SB(1) - ${sbCard.name}] ➔ คอลลงช่อง ${emptyRc.replace('RC_', '')}!`,
            'SKILL'
          );
          triggerRcCallByAbilitySkills(nextState, playerId, calledCard, emptyRc, false);
        }
      } else {
        enqueueSimultaneousSkill(nextState, {
          playerId,
          kind: 'CYBER_SOUL_CALL',
          card: player.soul[soulIdx],
          title: `${player.soul[soulIdx].name} — [AUTO][Soul] คอลลง (RC)`,
          subtitle: 'จ่าย [SB(1)] ➔ คอลตนเองจากโซลลงช่อง (RC)',
        });
      }
    }
  }

  // Chimeratech Rampage Dragon AUTO [GB2] On VC Place
  const alreadyQueuedRampage = Boolean(
    nextState.pendingSimultaneousSkills?.some((s) => s.kind === 'CHIMERATECH_RAMPAGE_PLACE' && s.playerId === playerId)
  );
  if (
    !player.chimeratechRampagePlaceResolvedThisTurn &&
    !alreadyQueuedRampage &&
    (vgCard.id.startsWith('gunit-chimeratech-rampage') || vgCard.name.includes('คิเมราเทค แรมเพจ')) &&
    getGenerationBreakCount(player) >= 2 &&
    (playerId !== 'bot-player' || canPayCbWithDiscount(player, 1, 'VANGUARD'))
  ) {
    const isChimeraTarget = (c: Card) => c.name.includes('คิเมราเทค') && c.cardType !== 'G_UNIT' && c.cardType !== 'CREST';
    const hasTarget =
      player.deck.some(isChimeraTarget) ||
      player.drop.some(isChimeraTarget) ||
      (player.bindZone || []).some(isChimeraTarget);
    if (playerId !== 'bot-player' || hasTarget) {
      if (playerId === 'bot-player') {
        player.chimeratechRampagePlaceResolvedThisTurn = true;
        payCbWithDiscount(player, 1, 'VANGUARD');
        let picked: Card | null = null;
        let searchedDeck = false;
        const dropIdx = player.drop.findIndex(isChimeraTarget);
        if (dropIdx !== -1) {
          picked = player.drop.splice(dropIdx, 1)[0];
        } else {
          const bindIdx = (player.bindZone || []).findIndex(isChimeraTarget);
          if (bindIdx !== -1) {
            picked = player.bindZone.splice(bindIdx, 1)[0];
          } else {
            const deckIdx = player.deck.findIndex(isChimeraTarget);
            if (deckIdx !== -1) {
              picked = player.deck.splice(deckIdx, 1)[0];
              searchedDeck = true;
            }
          }
        }
        if (searchedDeck) {
          shufflePlayerDeck(nextState, playerId);
        }
        if (picked) {
          const emptyRc = pickSmartBotCallZone(player, picked, false, { preferBackRow: shouldPreferBackRowForCard(picked) }) || 'RC_FRONT_LEFT';
          overwriteRcByAbility(nextState, playerId, emptyRc, {
            instanceId: `unit-rampage-place-${playerId}-${Date.now()}`,
            card: picked,
            zone: emptyRc,
            isRested: false,
            tempPower: 5000,
            tempCritical: 0,
          });
          if (player.vanguard) player.vanguard.tempPower += 5000;
          triggerRcCallByAbilitySkills(nextState, playerId, picked, emptyRc, true);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO][GB2] ของ [${vgCard.name}]: จ่าย [CB(1)] คอล [${picked.name}] ลงช่อง ${emptyRc.replace('RC_', '')} ทั้งคู่ได้รับ [Power]+5,000!`,
            'SKILL'
          );
        }
      } else {
        enqueueSimultaneousSkill(nextState, {
          playerId,
          kind: 'CHIMERATECH_RAMPAGE_PLACE',
          card: vgCard,
          title: `${vgCard.name} — [AUTO][GB2] คอล "คิเมราเทค"`,
          subtitle: 'จ่าย [CB(1)] ➔ ค้นหา "คิเมราเทค" จากกอง/ดรอป/ไบนด์ คอลลง RC (+5,000 ทั้งคู่)',
        });
      }
    }
  }
}

function proceedAfterHeoswarogEndTurn(nextState: RoomState, playerId: string): void {
  const player = nextState.players[playerId];
  if (!player) {
    enterEndPhaseFreeze(nextState, playerId);
    return;
  }

  // A. Retire ALL units marked with retireEndOfTurn (e.g. Dragwizard, Semias)
  (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).forEach(
    (z) => {
      const unit = player.rearguards[z as keyof typeof player.rearguards];
      if (unit && unit.retireEndOfTurn) {
        player.drop.push(unit.card);
        if (unit.originalDressUnits) player.drop.push(...unit.originalDressUnits);
        else if (unit.originalDressUnit) player.drop.push(unit.originalDressUnit);
        player.rearguards[z as keyof typeof player.rearguards] = null;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ จบเทิร์น: [${unit.card.name}] ที่คอลโดย [แดรกวิซาร์ด, เซมิอัส] ถูกรีไทร์จาก ${z.replace('RC_', '')}!`,
          'SKILL'
        );
        triggerLuminosityRetire(nextState, playerId, unit, true);
      }
    }
  );

  // B. Abyssal Owl (keter-abyssal-owl): AUTO[Drop] Ritual 3: End of turn if VG has "ลูอาร์ด", COST[Bind 2 "อบิซัล•โอล" from Drop] -> CC(1)
  const owlDropIndices = player.drop
    .map((c, idx) => ({ c, idx }))
    .filter(({ c }) => c.id.startsWith('keter-abyssal-owl') || c.name === 'อบิซัล•โอล')
    .map((x) => x.idx);
  if (
    !player.abyssalOwlEotCheckedThisTurn &&
    hasRitual(player, 3) &&
    player.vanguard &&
    isLuardName(player.vanguard.card) &&
    owlDropIndices.length >= 2 &&
    player.damage.some((d) => !d.isFaceUp)
  ) {
    player.abyssalOwlEotCheckedThisTurn = true;
    if (playerId === 'bot-player') {
      const bindTwo = owlDropIndices.slice(0, 2).sort((a, b) => b - a);
      bindTwo.forEach((idx) => {
        const bound = player.drop.splice(idx, 1)[0];
        addToPlayerBind(player, bound);
      });
      const fdIdx = player.damage.findIndex((d) => !d.isFaceUp);
      if (fdIdx !== -1) player.damage[fdIdx].isFaceUp = true;
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล [AUTO][Drop] ริชวล 3 ของ [อบิซัล•โอล]: จบเทิร์น ไบนด์ "อบิซัล•โอล" 2 ใบจากดรอป ➔ [C-Charge(1)]!`,
        'SKILL'
      );
    } else {
      const owlCard = player.drop[owlDropIndices[0]];
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'ABYSSAL_OWL_EOT',
        card: owlCard,
        title: `${owlCard.name} — [AUTO][Drop] ริชวล 3 (จบเทิร์น)`,
        subtitle: 'ไบนด์ "อบิซัล•โอล" 2 ใบจาก Drop ➔ [Counter Charge 1]',
      });
    }
  }

  // C. Crest [แดรกฮาร์ต, ลูอาร์ด] AUTO: End of turn if Stridden for free this turn -> bottom-deck <=1 CRITICAL trigger from Drop
  if (
    hasLuardCrest(player) &&
    player.usedFreeStrideLuardThisTurn &&
    !player.luardCrestEotUsedThisTurn &&
    player.drop.some((c) => c.triggerType === 'CRITICAL')
  ) {
    if (playerId === 'bot-player') {
      const trigCandidates = player.drop
        .map((c, idx) => ({ c, idx }))
        .filter(({ c }) => c.triggerType === 'CRITICAL');
      if (trigCandidates.length > 0) {
        const picked = player.drop.splice(trigCandidates[0].idx, 1)[0];
        putCardOnDeckBottom(player, picked, nextState, playerId);
        player.luardCrestEotUsedThisTurn = true;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `⚜️ เครสต์ [แดรกฮาร์ต, ลูอาร์ด] AUTO: สไตรด์ฟรีในเทิร์นนี้ ➔ นำ Critical ทริกเกอร์ [${picked.name}] จากดรอปวางไว้ใต้กองการ์ด!`,
          'SKILL'
        );
      }
    } else {
      const luardCrestCard =
        player.orderZone.find((c) => c.id.startsWith('crest-dragheart-luard') || c.name === 'แดรกฮาร์ต, ลูอาร์ด') ||
        player.vanguard?.card ||
        player.drop.find((c) => c.triggerType === 'CRITICAL')!;
      enqueueSimultaneousSkill(nextState, {
        playerId,
        kind: 'LUARD_CREST_EOT',
        card: luardCrestCard,
        title: `เครสต์ [แดรกฮาร์ต, ลูอาร์ด] — จบเทิร์นคืน Critical ใต้กอง`,
        subtitle: 'สไตรด์ฟรีในเทิร์นนี้ ➔ เลือก Critical ทริกเกอร์ไม่เกิน 1 ใบจาก Drop วางใต้กอง',
      });
    }
  }

  if (
    player &&
    (playerId !== 'bot-player' || nextState.botDifficulty === 'HARD') &&
    hasCyberEndCrest(player) &&
    (player.boundThisTurnCount || 0) >= 3 &&
    !player.cyberEndCrestRecycleUsedThisTurn &&
    player.drop.some((c) => isCyberDragonName(c))
  ) {
    const cyberCrestCard =
      player.orderZone.find((c) => c.id.startsWith('crest-cyber-end') || c.name === 'ไซเบอร์ เอนด์ ดราก้อน') ||
      player.vanguard?.card ||
      player.drop.find((c) => isCyberDragonName(c))!;
    enqueueSimultaneousSkill(nextState, {
      playerId,
      kind: 'CYBER_END_CREST_RECYCLE',
      card: cyberCrestCard,
      title: `เครสต์ [ไซเบอร์ เอนด์ ดราก้อน] — จบเทิร์นรีไซเคิลจาก Drop`,
      subtitle: 'ไบนด์ 3+ ใบในเทิร์นนี้ ➔ นำ "ไซเบอร์ ดราก้อน" วางใต้กอง + นำการ์ดในดรอปเข้าโซล',
    });
  }

  // D. Servant Falcracia (ds-servant-falcracia): AUTO[RC] End of turn if VG G4+, COST[put this into Soul] -> Draw 1
  if (player && player.vanguard && player.vanguard.card.grade >= 4) {
    (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).forEach((z) => {
      const fu = player.rearguards[z as keyof typeof player.rearguards];
      if (fu && (fu.card.id.startsWith('ds-servant-falcracia') || fu.card.name.includes('ฟาลคราเซีย'))) {
        if (playerId === 'bot-player') {
          player.soul.push(fu.card);
          player.rearguards[z as keyof typeof player.rearguards] = null;
          drawCardFromDeckToHand(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO][RC] ของ [${fu.card.name}]: จบเทิร์นและ VG เป็น G4+ ➔ นำตนเองเข้าโซล และจั่วการ์ด 1 ใบ!`,
            'SKILL'
          );
        } else {
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'DS_FALCRACIA_EOT',
            card: fu.card,
            title: `${fu.card.name} — [AUTO][RC] จบเทิร์น (VG G4+)`,
            subtitle: 'นำยูนิตนี้เข้าโซล ➔ จั่วการ์ด 1 ใบ',
            meta: { zone: z },
          });
        }
      }
    });
  }

  // E. Elentis (sto-elentis): AUTO[RC] End of turn if VG was boosted 3+ times this turn -> COST[Retire self] -> Draw 1 & if no face-up damage CC(1)
  if (player && (player.vgBoostCountThisTurn || 0) >= 3) {
    (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).forEach((z) => {
      const eu = player.rearguards[z as keyof typeof player.rearguards];
      if (eu && (eu.card.id.startsWith('sto-elentis') || eu.card.name.includes('เอเลนทีส'))) {
        if (playerId === 'bot-player') {
          disposeLeavingRcUnit(nextState, playerId, eu, 'DROP');
          player.rearguards[z as keyof typeof player.rearguards] = null;
          const drawn = drawCardFromDeckToHand(nextState, playerId);
          let ccMsg = '';
          if (!player.damage.some((d) => d.isFaceUp) && player.damage.some((d) => !d.isFaceUp)) {
            const flipped = applyCounterCharge(player, 1);
            if (flipped.length > 0) ccMsg = ' และไม่มีดาเมจหงาย ➔ [C-Charge(1)]!';
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🎶 สกิล [AUTO][RC] ของ [${eu.card.name}]: VG ถูกบูสต์ ${player.vgBoostCountThisTurn} ครั้ง ➔ รีไทร์ตนเอง จั่วการ์ด 1 ใบ${drawn ? ` (${drawn.name})` : ''}${ccMsg}`,
            'SKILL'
          );
        } else {
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'STO_ELENTIS_EOT',
            card: eu.card,
            title: `${eu.card.name} — [AUTO][RC] จบเทิร์น (VG บูสต์ 3+ ครั้ง)`,
            subtitle: 'รีไทร์ตนเอง ➔ จั่วการ์ด 1 ใบ (หากไม่มีดาเมจหงายหน้า ทำ C-Charge 1)',
            meta: { zone: z },
          });
        }
      }
    });
  }

  if ((nextState.pendingSimultaneousSkills?.length || 0) > 0) {
    nextState.pendingEotContinuationPlayerId = playerId;
    return;
  }

  enterEndPhaseFreeze(nextState, playerId);
}

function enterEndPhaseFreeze(nextState: RoomState, playerId: string): void {
  const player = nextState.players[playerId];
  nextState.phase = 'END';
  nextState.endPhaseFreezeUntil = Date.now() + 1500;
  nextState.logs = logEvent(
    nextState.logs,
    playerId,
    player?.name || 'Player',
    `🌙 End Phase (จบเทิร์น) — พักชั่วครู่ก่อนเริ่มเทิร์นถัดไป`,
    'PHASE'
  );
}

function finalizeEndTurn(nextState: RoomState, playerId: string): void {
  const player = nextState.players[playerId];
  const opponentId = nextState.playerOrder.find((id) => id !== playerId) || '';
  const opponent = nextState.players[opponentId];
  if (!player || !opponent) return;

  // 1. Cyber End Dragon Crest AUTO 1/Turn: Bot auto-recycle if not already resolved via prompt
  const botCyberDropIdx = player.drop.findIndex((c) => isCyberDragonName(c));
  if (
    playerId === 'bot-player' &&
    hasCyberEndCrest(player) &&
    (player.boundThisTurnCount || 0) >= 3 &&
    !player.cyberEndCrestRecycleUsedThisTurn &&
    botCyberDropIdx !== -1 &&
    player.drop.length >= 2
  ) {
    const bottomCard = player.drop.splice(botCyberDropIdx, 1)[0];
    putCardOnDeckBottom(player, bottomCard, nextState, playerId);
    const soulCard = player.drop.pop()!;
    player.soul.push(soulCard);
    player.cyberEndCrestRecycleUsedThisTurn = true;
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `⚜️ เครสต์ [ไซเบอร์ เอนด์ ดราก้อน] AUTO 1/Turn: ไบนด์ครบ 3+ ใบในเทิร์นนี้ ➔ นำ [${bottomCard.name}] ไปใต้กอง และนำ [${soulCard.name}] จาก Drop เข้าโซล!`,
      'SKILL'
    );
  }

  // 2. End-of-Turn Stride De-Stride: G Unit on VC returns to G-Zone face-up, Heart returns to VC
  if (player.vanguard && player.vanguard.card.cardType === 'G_UNIT' && player.vanguard.heartCard) {
    const gUnitCard = { ...player.vanguard.card, isFaceUp: true };
    const heartCard = player.vanguard.heartCard;
    if (!player.gZone) player.gZone = [];
    player.gZone.push(gUnitCard);
    player.vanguard = {
      instanceId: `unit-vg-${playerId}-${Date.now()}`,
      card: heartCard,
      zone: 'VC',
      isRested: player.vanguard.isRested,
      tempPower: 0,
      tempCritical: 0,
    };
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `✦ จบเทิร์น: [${gUnitCard.name}] กลับสู่ G โซนในสภาพหงายหน้า และ [${heartCard.name}] กลับขึ้นมาเป็นแวนการ์ด!`,
      'SKILL'
    );
  }

  // 3. If boundTachyonForReturn exists for player ending turn, return it to VC in [Rest] and put previous VG to soul
  if (nextState.boundTachyonForReturn && nextState.boundTachyonForReturn.playerId === playerId) {
    const { card: returnCard } = nextState.boundTachyonForReturn;
    const bIdx = player.bindZone.findIndex((c) => c === returnCard || c.id === returnCard.id);
    if (bIdx !== -1) {
      player.bindZone.splice(bIdx, 1);
    }
    if (player.vanguard) {
      player.soul.push(player.vanguard.card);
    }
    player.vanguard = {
      instanceId: `unit-vg-${playerId}-${Date.now()}`,
      card: returnCard,
      zone: 'VC',
      isRested: true,
      tempPower: 0,
      tempCritical: 0,
    };
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `✦ เมื่อเริ่มเทิร์นคู่แข่ง: นำ [${returnCard.name}] ที่ไบนด์ไว้กลับมาไรด์ลงช่อง VG ในสภาพ [Rest] พร้อมนำการ์ดเดิมเข้าโซล!`,
      'SKILL'
    );
    nextState.boundTachyonForReturn = null;
  }

  // 4. Units called by Cyber Dragon Nachster that are still on [R] return to bottom of deck at end of turn
  (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).forEach((rcZone) => {
    const unit = player.rearguards[rcZone as keyof typeof player.rearguards];
    if (unit && unit.returnToBottomDeckEndTurn) {
      putCardOnDeckBottom(player, unit.card, nextState, playerId);
      if (unit.originalDressUnits) {
        player.drop.push(...unit.originalDressUnits);
      } else if (unit.originalDressUnit) {
        player.drop.push(unit.originalDressUnit);
      }
      player.rearguards[rcZone as keyof typeof player.rearguards] = null;
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `↩️ จบเทิร์น: [${unit.card.name}] ที่คอลจากความสามารถของ [ไซเบอร์ดราก้อน นัคซ์สเตอร์] กลับเข้าใต้กองการ์ด!`,
        'SKILL'
      );
      triggerLeaveRcCyberDraw(nextState, playerId, unit);
    }
  });

  // Reset temporary power and critical boosts
  resetTurnFlagsAndUnits(player, opponent);

  nextState.pendingCyberSoulCall = null;
  nextState.pendingDarkStatesSkill = null;
  nextState.pendingLuardFreeStride = null;
  nextState.pendingCyberEndFreeStride = null;
  nextState.currentAttack = null;
  nextState.activePlayerId = opponentId;
  nextState.phase = 'STAND_DRAW';
  nextState.currentTurn++;

  nextState.logs = logEvent(
    nextState.logs,
    playerId,
    player.name,
    `Ended turn. Turn ${nextState.currentTurn}: ${opponent.name}'s turn starts!`,
    'PHASE'
  );
}

function resetTurnFlagsAndUnits(player: PlayerField, opponent: PlayerField): void {
  const resetUnits = (p: PlayerField, isEndingPlayer: boolean) => {
    if (p.vanguard) {
      p.vanguard.tempPower = 0;
      p.vanguard.tempCritical = 0;
    }
    Object.keys(p.rearguards).forEach((k) => {
      const unit = p.rearguards[k as keyof typeof p.rearguards];
      if (unit) {
        unit.tempPower = 0;
        unit.tempCritical = 0;
        unit.valienteRestoodThisTurn = false;
        unit.hasValnoutRestand = false;
        unit.valnoutUsedThisTurn = false;
        unit.cyberDrawOnLeave = false;
        unit.megafleetUsedThisTurn = false;
        unit.returnToBottomDeckEndTurn = false;
        unit.kingLudrothAttackUsedThisTurn = false;
        unit.placedThisTurn = false;
        unit.retireEndOfTurn = false;
        unit.salgonHitTriggerGranted = false;
        unit.hasTemporaryBoostUntilEot = false;
        unit.grantedBudBlessingUntilEot = false;
        unit.lusterStoodUsedThisTurn = false;
        if (!isEndingPlayer && unit.cannotBeChosenOppTurns && unit.cannotBeChosenOppTurns > 0) {
          unit.cannotBeChosenOppTurns -= 1;
        }
      }
    });
    if (p.vanguard) {
      p.vanguard.salgonHitTriggerGranted = false;
      p.vanguard.grantedBudBlessingUntilEot = false;
    }
    p.guardianZone = [];
  };

  resetUnits(player, true);
  resetUnits(opponent, false);

  player.personaRideActive = false;
  opponent.personaRideActive = false;
  player.personaRideUsedThisTurn = false;
  opponent.personaRideUsedThisTurn = false;
  player.nirvanaActUsedThisTurn = false;
  opponent.nirvanaActUsedThisTurn = false;
  player.mahaNirvanaActUsedThisTurn = false;
  opponent.mahaNirvanaActUsedThisTurn = false;
  player.tachyonG3ActUsedThisTurn = false;
  opponent.tachyonG3ActUsedThisTurn = false;
  player.tachyonMedicineUsedThisTurn = false;
  opponent.tachyonMedicineUsedThisTurn = false;
  player.usedMedicineCardIds = [];
  opponent.usedMedicineCardIds = [];
  player.usedMaxSpeedOrderIds = [];
  opponent.usedMaxSpeedOrderIds = [];
  player.usedArimaKinenOrderIds = [];
  opponent.usedArimaKinenOrderIds = [];
  player.daiwaScarletActUsedThisTurn = false;
  opponent.daiwaScarletActUsedThisTurn = false;
  player.hasPlayedSetOrderThisTurn = false;
  opponent.hasPlayedSetOrderThisTurn = false;
  player.hasStriddenThisTurn = false;
  opponent.hasStriddenThisTurn = false;
  player.freeStrideThisTurn = false;
  opponent.freeStrideThisTurn = false;
  player.cbDiscountThisTurn = 0;
  opponent.cbDiscountThisTurn = 0;
  player.cbDiscountVgThisTurn = 0;
  opponent.cbDiscountVgThisTurn = 0;
  player.cbDiscountHeartThisTurn = 0;
  opponent.cbDiscountHeartThisTurn = 0;
  player.boundThisTurnCount = 0;
  opponent.boundThisTurnCount = 0;
  player.heoswarogAttackUsedThisTurn = false;
  opponent.heoswarogAttackUsedThisTurn = false;
  player.heoswarogEndTurnUsedThisTurn = false;
  opponent.heoswarogEndTurnUsedThisTurn = false;
  player.chimeratechRampageUsedThisTurn = false;
  opponent.chimeratechRampageUsedThisTurn = false;
  player.chimeratechRampagePlaceResolvedThisTurn = false;
  opponent.chimeratechRampagePlaceResolvedThisTurn = false;
  player.cyberEternalLightSoulUsedThisTurn = false;
  opponent.cyberEternalLightSoulUsedThisTurn = false;
  player.cyberEternalLightPromptedThisTurn = false;
  opponent.cyberEternalLightPromptedThisTurn = false;
  player.cyberEndCrestRecycleUsedThisTurn = false;
  opponent.cyberEndCrestRecycleUsedThisTurn = false;
  player.epiothCcUsedThisTurn = false;
  opponent.epiothCcUsedThisTurn = false;
  player.valstraxG3AttackUsedThisTurn = false;
  opponent.valstraxG3AttackUsedThisTurn = false;
  player.valstraxWrathActUsedThisTurn = false;
  opponent.valstraxWrathActUsedThisTurn = false;
  player.valstraxWrathAttackUsedThisTurn = false;
  opponent.valstraxWrathAttackUsedThisTurn = false;
  player.ruinedPinnacleG3UsedThisTurn = false;
  opponent.ruinedPinnacleG3UsedThisTurn = false;
  player.ruinedPinnacleG2UsedThisTurn = false;
  opponent.ruinedPinnacleG2UsedThisTurn = false;
  player.lianornG3ActUsedThisTurn = false;
  opponent.lianornG3ActUsedThisTurn = false;
  player.lianornMasquesActUsedThisTurn = false;
  opponent.lianornMasquesActUsedThisTurn = false;
  player.vivaceAttackUsedThisTurn = false;
  opponent.vivaceAttackUsedThisTurn = false;
  player.vgBoostCountThisTurn = 0;
  opponent.vgBoostCountThisTurn = 0;
  player.cannotInterceptThisTurn = false;
  opponent.cannotInterceptThisTurn = false;
  player.guardMinHandCardsThisTurn = 0;
  opponent.guardMinHandCardsThisTurn = 0;
  player.vgDriveModifierThisTurn = 0;
  opponent.vgDriveModifierThisTurn = 0;
  player.velocidromeSbForWrathCount = 0;
  opponent.velocidromeSbForWrathCount = 0;
  player.playedNormalOrderThisTurn = false;
  opponent.playedNormalOrderThisTurn = false;
  player.playedBlitzOrderThisTurn = false;
  opponent.playedBlitzOrderThisTurn = false;
  player.battleCountThisTurn = 0;
  opponent.battleCountThisTurn = 0;
  player.usedFreeStrideLuardThisTurn = false;
  opponent.usedFreeStrideLuardThisTurn = false;
  player.dragdriverUsedThisTurn = false;
  opponent.dragdriverUsedThisTurn = false;
  player.dragstriderUsedThisTurn = false;
  opponent.dragstriderUsedThisTurn = false;
  player.luardCrestEotUsedThisTurn = false;
  opponent.luardCrestEotUsedThisTurn = false;
  player.abyssalOwlEotCheckedThisTurn = false;
  opponent.abyssalOwlEotCheckedThisTurn = false;
  player.astroeaRemovedThisTurn = false;
  opponent.astroeaRemovedThisTurn = false;
  player.schwartSpardaActUsedThisTurn = false;
  opponent.schwartSpardaActUsedThisTurn = false;
  player.turanDynaActUsedThisTurn = false;
  opponent.turanDynaActUsedThisTurn = false;
  player.demonSheridderActUsedThisTurn = false;
  opponent.demonSheridderActUsedThisTurn = false;
  player.cleanSweepActUsedThisTurn = false;
  opponent.cleanSweepActUsedThisTurn = false;
  player.bicoMasquesActUsedThisTurn = false;
  opponent.bicoMasquesActUsedThisTurn = false;
}

function getOccupiedRcZones(player: PlayerField): UnitZone[] {
  return (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).filter(
    (z) => !!player.rearguards[z as keyof typeof player.rearguards]
  );
}

function processRgsToSoulForValstrax(nextState: RoomState, playerId: string, movedCards: Card[]): void {
  const player = nextState.players[playerId];
  const opponentId = nextState.playerOrder.find((id) => id !== playerId) || '';
  const opponent = nextState.players[opponentId];
  if (!player || !opponent || movedCards.length === 0) return;

  const oppVgGrade = opponent.vanguard?.card.grade || 0;
  const soulSkillItems: { skillType: 'EPIOTH' | 'KING_LUDROTH'; cardId: string; cardName: string }[] = [];

  movedCards.forEach((card) => {
    // Ludroth G1 AUTO: Draw 1; if opp VG G3+, VG gets +5000 Power EOT
    if (isLudrothG1(card)) {
      drawCardFromDeckToHand(nextState, playerId);
      let pwrMsg = '';
      if (oppVgGrade >= 3 && player.vanguard) {
        player.vanguard.tempPower += 5000;
        if (nextState.currentAttack && nextState.activePlayerId === playerId && nextState.currentAttack.attackerZone === 'VC') {
          nextState.currentAttack.totalAttackerPower += 5000;
        }
        pwrMsg = ' และแวนการ์ดได้รับ [Power]+5,000 จนจบเทิร์น';
      }
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล [AUTO] ของ [${card.name}]: ถูกนำเข้าโซลจาก RC ➔ จั่วการ์ด 1 ใบ${pwrMsg}!`,
        'SKILL'
      );
    }

    if (isEpiothG1(card)) {
      soulSkillItems.push({ skillType: 'EPIOTH', cardId: card.id, cardName: card.name });
    }

    if (isKingLudroth(card) && oppVgGrade >= 3) {
      soulSkillItems.push({ skillType: 'KING_LUDROTH', cardId: card.id, cardName: card.name });
    }
  });

  if (soulSkillItems.length > 0) {
    if (playerId === 'bot-player') {
      soulSkillItems.forEach((item) => {
        if (item.skillType === 'EPIOTH' && player.soul.length >= 2) {
          for (let i = 0; i < 2; i++) {
            const sbCard = player.soul.pop()!;
            player.drop.push(sbCard);
          }
          if (player.vanguard) {
            player.vanguard.tempPower += 5000;
            if (nextState.currentAttack && nextState.activePlayerId === playerId && nextState.currentAttack.attackerZone === 'VC') {
              nextState.currentAttack.totalAttackerPower += 5000;
            }
          }
          let ccMsg = '';
          if (!player.epiothCcUsedThisTurn) {
            player.epiothCcUsedThisTurn = true;
            const fdIdx = player.damage.findIndex((d) => !d.isFaceUp);
            if (fdIdx !== -1) {
              player.damage[fdIdx].isFaceUp = true;
              ccMsg = ' และ CC(1)';
            }
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] ของ [${item.cardName}]: จ่าย [SB(2)] ➔ แวนการ์ด +5,000 Power${ccMsg}!`,
            'SKILL'
          );
        } else if (
          item.skillType === 'KING_LUDROTH' &&
          (opponent.guardMinHandCardsThisTurn || 0) < 2 &&
          canPayCbWithDiscount(player, 1, 'OTHER')
        ) {
          payCbWithDiscount(player, 1, 'OTHER');
          opponent.guardMinHandCardsThisTurn = 2;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] ของ [${item.cardName}]: จ่าย [CB(1)] ➔ จนจบเทิร์น คู่แข่งต้องคอลการ์ดจากมือลง GC พร้อมกัน 2 ใบขึ้นไป!`,
            'SKILL'
          );
        }
      });
    } else {
      nextState.pendingValstraxSoulSkills = { playerId, items: soulSkillItems };
    }
  }
}

function applyValstraxVgAttackSkill(
  nextState: RoomState,
  playerId: string,
  rcZones: UnitZone[],
  chosenCbIndices?: number[]
): void {
  const player = nextState.players[playerId];
  const opponentId = nextState.playerOrder.find((id) => id !== playerId) || '';
  const opponent = nextState.players[opponentId];
  if (!player || !opponent || !player.vanguard) return;

  const vg = player.vanguard;
  const uniqueZones = Array.from(new Set(rcZones)).filter(
    (z) => z !== 'VC' && !!player.rearguards[z as keyof typeof player.rearguards]
  );

  if (isBaseG3Valstrax(vg.card)) {
    if (player.valstraxG3AttackUsedThisTurn || uniqueZones.length < 2 || !canPayCbWithDiscount(player, 1, 'VANGUARD')) {
      return;
    }
    if (!payCbWithDiscount(player, 1, 'VANGUARD', chosenCbIndices)) return;
    player.valstraxG3AttackUsedThisTurn = true;

    const movedCards: Card[] = [];
    uniqueZones.forEach((z) => {
      const u = player.rearguards[z as keyof typeof player.rearguards]!;
      player.soul.push(u.card);
      movedCards.push(u.card);
      if (u.originalDressUnits) player.drop.push(...u.originalDressUnits);
      else if (u.originalDressUnit) player.drop.push(u.originalDressUnit);
      player.rearguards[z as keyof typeof player.rearguards] = null;
      triggerLeaveRcCyberDraw(nextState, playerId, u);
    });

    const count = movedCards.length;
    const bonusLogs: string[] = [];
    if (count >= 2) {
      vg.tempPower += 10000;
      if (nextState.currentAttack && nextState.currentAttack.attackerZone === 'VC') {
        nextState.currentAttack.totalAttackerPower += 10000;
      }
      bonusLogs.push('Power +10,000');
    }
    if (count >= 4) {
      const backZones: UnitZone[] = ['RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'];
      const retiredNames: string[] = [];
      backZones.forEach((bz) => {
        const oppU = opponent.rearguards[bz as keyof typeof opponent.rearguards];
        if (oppU) {
          opponent.drop.push(oppU.card);
          if (oppU.originalDressUnits) opponent.drop.push(...oppU.originalDressUnits);
          else if (oppU.originalDressUnit) opponent.drop.push(oppU.originalDressUnit);
          opponent.rearguards[bz as keyof typeof opponent.rearguards] = null;
          retiredNames.push(oppU.card.name);
          triggerLeaveRcCyberDraw(nextState, opponentId, oppU);
        }
      });
      bonusLogs.push(`รีไทร์แถวหลังคู่แข่งทั้งหมด (${retiredNames.length} ใบ)`);
    }
    if (count >= 5) {
      player.vgDriveModifierThisTurn = (player.vgDriveModifierThisTurn || 0) + 1;
      if (nextState.currentAttack && nextState.currentAttack.attackerZone === 'VC') {
        nextState.currentAttack.driveCount = (nextState.currentAttack.driveCount || 0) + 1;
        nextState.currentAttack.remainingDrives = (nextState.currentAttack.remainingDrives || 0) + 1;
      }
      bonusLogs.push('Drive +1 จนจบเทิร์น');
    }

    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `🔥 สกิล [AUTO][VC] ของ [${vg.card.name}]: จ่าย [CB(1), นำ RG ${count} ใบเข้าโซล] ➔ ${bonusLogs.join(' + ')}!`,
      'SKILL'
    );
    processRgsToSoulForValstrax(nextState, playerId, movedCards);
  } else if (isWrathValstrax(vg.card)) {
    const oppVgGrade = opponent.vanguard?.card.grade || 0;
    if (
      player.valstraxWrathAttackUsedThisTurn ||
      oppVgGrade < 3 ||
      uniqueZones.length < 3 ||
      !canPayCbWithDiscount(player, 1, 'VANGUARD')
    ) {
      return;
    }
    if (!payCbWithDiscount(player, 1, 'VANGUARD', chosenCbIndices)) return;
    player.valstraxWrathAttackUsedThisTurn = true;

    const movedCards: Card[] = [];
    uniqueZones.forEach((z) => {
      const u = player.rearguards[z as keyof typeof player.rearguards]!;
      player.soul.push(u.card);
      movedCards.push(u.card);
      if (u.originalDressUnits) player.drop.push(...u.originalDressUnits);
      else if (u.originalDressUnit) player.drop.push(u.originalDressUnit);
      player.rearguards[z as keyof typeof player.rearguards] = null;
      triggerLeaveRcCyberDraw(nextState, playerId, u);
    });

    const count = movedCards.length;
    const bonusLogs: string[] = [];
    if (count >= 3) {
      vg.tempPower += 15000;
      if (nextState.currentAttack && nextState.currentAttack.attackerZone === 'VC') {
        nextState.currentAttack.totalAttackerPower += 15000;
      }
      bonusLogs.push('Power +15,000');
    }
    if (count >= 4) {
      vg.tempCritical += 1;
      bonusLogs.push('Critical +1');
    }
    if (count >= 5 && nextState.currentAttack) {
      nextState.currentAttack.valstraxWrathCanRestand = true;
      bonusLogs.push('ปลดล็อค Restand จบการต่อสู้ (SB5)');
    }

    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `🔥 สกิล [AUTO][VC] ของ [${vg.card.name}]: จ่าย [CB(1), นำ RG ${count} ใบเข้าโซล] ➔ ${bonusLogs.join(' + ')}!`,
      'SKILL'
    );
    processRgsToSoulForValstrax(nextState, playerId, movedCards);
  }
}

function maybePromptVelocidromeSoulCall(nextState: RoomState, playerId: string): boolean {
  const player = nextState.players[playerId];
  if (!player || !player.vanguard || !isValstraxName(player.vanguard.card)) return false;
  if (nextState.currentAttack && !nextState.currentAttack.velocidromeSoulEligibleAtAttack) return false;
  if (hasSameNameRearguard(player, 'ราชันนักล่าแห่งพงไพร เวโลซิโดรม')) return false;
  const soulIdx = player.soul.findIndex((c) => isVelocidrome(c));
  if (soulIdx === -1) return false;

  if (nextState.currentAttack) {
    nextState.currentAttack.velocidromeSoulEligibleAtAttack = false;
  }

  if (playerId === 'bot-player') {
    const calledCard = player.soul[soulIdx];
    const targetRc = pickSmartBotCallZone(player, calledCard, true, {
      preferBackRow: false,
      onlyOverwriteIfNeededOrUpgrade: true,
    });
    if (!targetRc) return false;
    const called = player.soul.splice(soulIdx, 1)[0];
    overwriteRcByAbility(nextState, playerId, targetRc, {
      instanceId: `unit-velocidrome-soul-${playerId}-${Date.now()}`,
      card: called,
      zone: targetRc,
      isRested: false,
      tempPower: 5000,
      tempCritical: 0,
    });
    triggerRcCallByAbilitySkills(nextState, playerId, called, targetRc, false);
    nextState.logs = logEvent(
      nextState.logs,
      playerId,
      player.name,
      `⚡ สกิล [AUTO][โซล] ของ [${called.name}]: คอลตนเองลงช่อง ${targetRc.replace('RC_', '')} ได้รับ [Power]+5,000 จนจบเทิร์น!`,
      'SKILL'
    );
    return false;
  }

  enqueueSimultaneousSkill(nextState, {
    playerId,
    kind: 'VELOCIDROME_SOUL_CALL',
    card: player.soul[soulIdx],
    title: `${player.soul[soulIdx].name} — [AUTO][Soul] คอลลง (RC)`,
    subtitle: 'เมื่อ "วัลสแตรกซ์" โจมตี ➔ คอลตนเองจากโซลลง (RC) รับ +5,000 Power',
  });
  return true;
}

function maybePromptValstraxVgAttackSkill(nextState: RoomState, playerId: string): boolean {
  const player = nextState.players[playerId];
  const opponentId = nextState.playerOrder.find((id) => id !== playerId) || '';
  const opponent = nextState.players[opponentId];
  if (!player || !opponent || !player.vanguard || !nextState.currentAttack) return false;
  if (nextState.currentAttack.targetZone !== 'VC') return false;

  const vg = player.vanguard;
  const occupied = getOccupiedRcZones(player);
  const oppVgGrade = opponent.vanguard?.card.grade || 0;

  if (
    isBaseG3Valstrax(vg.card) &&
    !player.valstraxG3AttackUsedThisTurn &&
    (playerId !== 'bot-player' || (canPayCbWithDiscount(player, 1, 'VANGUARD') && occupied.length >= 2))
  ) {
    if (playerId === 'bot-player') {
      const sorted = [...occupied].sort((a, b) => {
        const score = (z: UnitZone) => {
          const u = player.rearguards[z as keyof typeof player.rearguards]!;
          let s = 0;
          if (z.startsWith('RC_BACK') || u.isRested) s += 50;
          if (isLudrothG1(u.card) || isEpiothG1(u.card) || isKingLudroth(u.card)) s += 30;
          if (z === 'RC_FRONT_RIGHT' && !u.isRested) s -= 40;
          return s;
        };
        return score(b) - score(a);
      });
      const takeCount = sorted.length >= 5 ? 5 : sorted.length >= 4 ? 4 : Math.min(2, sorted.length);
      applyValstraxVgAttackSkill(nextState, playerId, sorted.slice(0, takeCount));
      return false;
    }
    enqueueSimultaneousSkill(nextState, {
      playerId,
      kind: 'VALSTRAX_VG_ATTACK',
      card: vg.card,
      title: `${vg.card.name} — [AUTO][VC] นำ RG เข้าโซล`,
      subtitle: 'จ่าย [CB(1), นำ RG 2-5 ใบเข้าโซล] ➔ +10k / รีไทร์แถวหลัง / +1 Drive',
      meta: { variant: 'BASE_G3', minRgs: 2 },
    });
    return true;
  }

  if (
    isWrathValstrax(vg.card) &&
    oppVgGrade >= 3 &&
    !player.valstraxWrathAttackUsedThisTurn &&
    (playerId !== 'bot-player' || (canPayCbWithDiscount(player, 1, 'VANGUARD') && occupied.length >= 3))
  ) {
    if (playerId === 'bot-player') {
      const sorted = [...occupied].sort((a, b) => {
        const score = (z: UnitZone) => {
          const u = player.rearguards[z as keyof typeof player.rearguards]!;
          let s = 0;
          if (z.startsWith('RC_BACK') || u.isRested) s += 50;
          if (isLudrothG1(u.card) || isEpiothG1(u.card) || isKingLudroth(u.card)) s += 30;
          if (z === 'RC_FRONT_RIGHT' && !u.isRested) s -= 40;
          return s;
        };
        return score(b) - score(a);
      });
      const canRestandWith5 = sorted.length >= 5 && player.soul.length + 5 >= 5;
      const takeCount = canRestandWith5 ? 5 : sorted.length >= 4 ? 4 : 3;
      applyValstraxVgAttackSkill(nextState, playerId, sorted.slice(0, takeCount));
      return false;
    }
    enqueueSimultaneousSkill(nextState, {
      playerId,
      kind: 'VALSTRAX_VG_ATTACK',
      card: vg.card,
      title: `${vg.card.name} — [AUTO][VC] นำ RG เข้าโซล`,
      subtitle: 'จ่าย [CB(1), นำ RG 3-5 ใบเข้าโซล] ➔ +15k / +1 Crit / ปลดล็อค Restand',
      meta: { variant: 'WRATH_G3', minRgs: 3 },
    });
    return true;
  }

  return false;
}

function finishEndAttackStepValstrax(nextState: RoomState, attackingPlayerId: string): RoomState {
  const attackingPlayer = nextState.players[attackingPlayerId];
  const atk = nextState.currentAttack;
  if (!attackingPlayer || !atk) {
    nextState.currentAttack = null;
    return nextState;
  }

  const attackerUnit =
    atk.attackerZone === 'VC'
      ? attackingPlayer.vanguard
      : attackingPlayer.rearguards[atk.attackerZone as keyof typeof attackingPlayer.rearguards];

  if (
    atk.attackerZone === 'VC' &&
    attackerUnit &&
    isWrathValstrax(attackerUnit.card) &&
    atk.valstraxWrathCanRestand &&
    !atk.wrathRestandResolved &&
    attackingPlayer.soul.length >= 5
  ) {
    if (attackingPlayerId === 'bot-player') {
      const sortedIdx = attackingPlayer.soul
        .map((c, idx) => ({ c, idx }))
        .sort((a, b) => (isVelocidrome(b.c) ? 1 : 0) - (isVelocidrome(a.c) ? 1 : 0))
        .slice(0, 5)
        .map((x) => x.idx)
        .sort((a, b) => b - a);
      sortedIdx.forEach((idx) => {
        const sbCard = attackingPlayer.soul.splice(idx, 1)[0];
        attackingPlayer.drop.push(sbCard);
        if (isVelocidrome(sbCard)) {
          attackingPlayer.velocidromeSbForWrathCount = (attackingPlayer.velocidromeSbForWrathCount || 0) + 1;
        }
      });
      attackerUnit.isRested = false;
      attackingPlayer.vgDriveModifierThisTurn = (attackingPlayer.vgDriveModifierThisTurn || 0) - 1;
      atk.wrathRestandResolved = true;
      nextState.logs = logEvent(
        nextState.logs,
        attackingPlayerId,
        attackingPlayer.name,
        `🔥 สกิล [AUTO][VC] ของ [${attackerUnit.card.name}]: จบการต่อสู้ จ่าย [SB(5)] ➔ [Stand] แวนการ์ด และไดรฟ์ -1 จนจบเทิร์น!`,
        'SKILL'
      );
    } else {
      nextState.pendingValstraxWrathRestand = {
        playerId: attackingPlayerId,
        attackerZone: atk.attackerZone,
      };
      return nextState;
    }
  }

  if (
    atk.attackerZone === 'VC' &&
    attackerUnit &&
    isWrathValstrax(attackerUnit.card) &&
    (attackingPlayer.velocidromeSbForWrathCount || 0) > 0 &&
    !atk.velocidromeEndResolved &&
    canPayCbWithDiscount(attackingPlayer, 1, 'OTHER')
  ) {
    if (attackingPlayerId === 'bot-player') {
      let activatedTimes = 0;
      while ((attackingPlayer.velocidromeSbForWrathCount || 0) > 0 && canPayCbWithDiscount(attackingPlayer, 1, 'OTHER')) {
        payCbWithDiscount(attackingPlayer, 1, 'OTHER');
        attackingPlayer.vgDriveModifierThisTurn = (attackingPlayer.vgDriveModifierThisTurn || 0) + 1;
        attackingPlayer.velocidromeSbForWrathCount = (attackingPlayer.velocidromeSbForWrathCount || 1) - 1;
        activatedTimes++;
      }
      attackingPlayer.velocidromeSbForWrathCount = 0;
      atk.velocidromeEndResolved = true;
      if (activatedTimes > 0) {
        nextState.logs = logEvent(
          nextState.logs,
          attackingPlayerId,
          attackingPlayer.name,
          `⚡ สกิล [AUTO] ของ [ราชันนักล่าแห่งพงไพร เวโลซิโดรม] (${activatedTimes} ใบ): จ่าย [CB(${activatedTimes})] ➔ [${attackerUnit.card.name}] ได้รับ ไดรฟ์ +${activatedTimes} จนจบเทิร์น!`,
          'SKILL'
        );
      }
    } else {
      nextState.pendingVelocidromeEndBattle = {
        playerId: attackingPlayerId,
        count: attackingPlayer.velocidromeSbForWrathCount || 1,
      };
      return nextState;
    }
  }

  nextState.currentAttack = null;
  return nextState;
}

function hasBlockingRideSkillPrompt(state: RoomState): boolean {
  return Boolean(
    (state.pendingSimultaneousSkills?.length || 0) > 0 ||
      state.pendingEotContinuationPlayerId ||
      state.pendingCostPrompt ||
      state.pendingSoulCharge ||
      state.pendingCheckReveal ||
      state.activeTrigger ||
      state.pendingDeckSearch ||
      state.pendingTachyonG2Ride ||
      state.pendingTachyonExpRide ||
      state.pendingUmaFieldSearch ||
      state.pendingPocketSearch ||
      state.pendingScarletCall ||
      state.pendingCyberEndOnStride ||
      state.pendingCyberSoulCall ||
      state.pendingCyberTwinCall ||
      state.pendingCyberJormungandrCall ||
      state.pendingCyberTop7 ||
      state.pendingChimeratechRampagePlace ||
      state.pendingEternalSunDiscard ||
      state.pendingNachsterCall ||
      state.pendingMikaniAutoSc ||
      state.pendingValstraxG1Search ||
      state.pendingValstraxG2Rode ||
      state.pendingValstraxG3Place ||
      state.pendingLuardFreeStride ||
      state.pendingCyberEndFreeStride ||
      state.pendingLuardG2Rode ||
      state.pendingLuardG2DropCall ||
      state.pendingLuardOnStride ||
      state.pendingMapleDropCall ||
      state.pendingLuminosityRetire ||
      state.pendingSemiasPlace ||
      state.pendingDierinDrop ||
      state.pendingThesfaltLook ||
      state.pendingCalibreLook ||
      state.pendingTolpazResolve ||
      state.pendingDarkStatesSkill ||
      state.pendingStoicheiaSkill
  );
}

function hasPendingAttackSkillPrompts(state: RoomState): boolean {
  return Boolean(
    (state.pendingSimultaneousSkills?.length || 0) > 0 ||
      state.pendingCostPrompt ||
      state.pendingSoulCharge ||
      state.pendingCheckReveal ||
      state.pendingMorfessaAttack ||
      state.pendingDragdriverAttack ||
      state.pendingDragstriderAttack ||
      state.pendingSemiasPlace ||
      state.pendingLuminosityRetire ||
      state.pendingThesfaltLook ||
      state.pendingCalibreLook ||
      state.pendingDierinDrop ||
      state.pendingTolpazResolve ||
      state.pendingDarkStatesSkill ||
      state.pendingStoicheiaSkill
  );
}

function canPlayerStrideNow(state: RoomState, playerId: string): boolean {
  const player = state.players[playerId];
  const oppId = state.playerOrder.find((id) => id !== playerId) || '';
  const opp = state.players[oppId];
  if (!player || !player.vanguard) return false;
  return Boolean(
    player.vanguard.card.grade >= 3 &&
      player.vanguard.card.cardType !== 'G_UNIT' &&
      !player.hasStriddenThisTurn &&
      (opp?.vanguard?.card.grade ?? 0) >= 3 &&
      (player.gZone?.some((c) => !c.isFaceUp) ?? false)
  );
}

function maybeAutoAdvanceRideToMain(state: RoomState, playerId: string): RoomState {
  if (state.status !== 'PLAYING' || state.phase !== 'RIDE' || state.activePlayerId !== playerId) {
    return state;
  }
  const activeP = state.players[playerId];
  if (!activeP || (!activeP.hasRiddenThisTurn && !activeP.hasStriddenThisTurn)) {
    return state;
  }
  if (hasBlockingRideSkillPrompt(state) || canPlayerStrideNow(state, playerId)) {
    return state;
  }
  state.phase = 'MAIN';
  state.logs = logEvent(
    state.logs,
    playerId,
    activeP.name,
    `Entered Main Phase (อัตโนมัติหลัง Ride).`,
    'PHASE'
  );
  return state;
}

function autoAdvanceDummyGuardInTestMode(state: RoomState): void {
  if (!state.isTestMode || !state.currentAttack || state.currentAttack.step !== 'GUARD_STEP') return;
  const defenderId = state.playerOrder.find((id) => id !== state.activePlayerId);
  if (defenderId !== 'test-dummy') return;
  if (hasAnyIndividualSkillPrompt(state) || hasPendingAttackSkillPrompts(state)) return;
  if (state.pendingParilisGuard) return;
  if (state.currentAttack.remainingDrives > 0) {
    state.currentAttack.step = 'DRIVE_STEP';
  } else {
    state.currentAttack.step = 'DAMAGE_STEP';
  }
}

function triggerStartOfRidePhaseSkills(nextState: RoomState, playerId: string): void {
  if (playerId === 'bot-player') return;
  const player = nextState.players[playerId];
  const opponentId = nextState.playerOrder.find((id) => id !== playerId) || '';
  const opponent = nextState.players[opponentId];
  if (!player || !player.vanguard) return;

  // Dragheart, Luard G3 (keter-luard-g3) AUTO[VC] Ritual 3: At start of Ride Phase, COST[put 2 Normal Units from Drop to bottom of deck] -> Stride free this turn
  if (
    (player.vanguard.card.id.startsWith('keter-luard-g3') || player.vanguard.card.name === 'แดรกฮาร์ต, ลูอาร์ด') &&
    player.vanguard.card.grade === 3 &&
    hasRitual(player, 3) &&
    (opponent?.vanguard?.card.grade ?? 0) >= 3 &&
    (player.gZone?.some((c) => !c.isFaceUp) ?? false) &&
    player.drop.filter((c) => c.cardType === 'NORMAL_UNIT').length >= 2 &&
    !player.freeStrideThisTurn
  ) {
    nextState.pendingLuardFreeStride = { playerId };
  }

  // Cyber End Dragon (bg-cyber-end-dragon) AUTO[VC]: At start of Ride Phase, COST[put 2 <Cyber Dragon> Normal Units from Drop to bottom of deck] -> Stride free this turn
  if (
    (player.vanguard.card.id.startsWith('bg-cyber-end-dragon') ||
      player.vanguard.card.name === 'มังกรจักรกลแห่งจุดจบ ไซเบอร์ เอนด์ ดราก้อน') &&
    player.vanguard.card.grade === 3 &&
    (opponent?.vanguard?.card.grade ?? 0) >= 3 &&
    (player.gZone?.some((c) => !c.isFaceUp) ?? false) &&
    player.drop.filter((c) => c.cardType === 'NORMAL_UNIT' && hasCyberDragonClanOrName(c)).length >= 2 &&
    !player.freeStrideThisTurn
  ) {
    nextState.pendingCyberEndFreeStride = { playerId };
  }
}

export function applyGameAction(state: RoomState, playerId: string, action: GameAction): RoomState {
  if (state.phase === 'END' && action.type !== 'COMPLETE_END_TURN' && action.type !== 'CONCEDE') {
    return state;
  }

  if (action.type === 'RESOLVE_COST_PROMPT') {
    if (!state.pendingCostPrompt || state.pendingCostPrompt.playerId !== playerId) return state;
    const baseState: RoomState = JSON.parse(JSON.stringify(state));
    const prompt = baseState.pendingCostPrompt!;
    baseState.pendingCostPrompt = null;
    const resolved = applyGameActionInternal(baseState, playerId, prompt.pendingAction, action.selection);
    if (resolved !== baseState) {
      flushSimultaneousSkillQueue(resolved);
      autoAdvanceDummyGuardInTestMode(resolved);
      syncActiveAttackBoost(resolved);
      recordHandGainVisualEvents(state, resolved, prompt.pendingAction);
      return maybeAutoAdvanceRideToMain(resolved, playerId);
    }
    return state;
  }

  if (action.type === 'CANCEL_COST_PROMPT') {
    if (!state.pendingCostPrompt || state.pendingCostPrompt.playerId !== playerId) return state;
    if (state.pendingCostPrompt.canCancel === false) return state;
    const nextState: RoomState = JSON.parse(JSON.stringify(state));
    nextState.pendingCostPrompt = null;
    if (
      nextState.pendingDarkStatesSkill?.playerId === playerId &&
      (nextState.pendingDarkStatesSkill.kind === 'SKULL_CHEMDA_COST' ||
        nextState.pendingDarkStatesSkill.kind === 'BICO_MASQUES_COST')
    ) {
      nextState.pendingDarkStatesSkill = null;
    }
    flushSimultaneousSkillQueue(nextState);
    autoAdvanceDummyGuardInTestMode(nextState);
    return maybeAutoAdvanceRideToMain(nextState, playerId);
  }

  if (state.pendingCostPrompt) {
    return state;
  }

  const next = applyGameActionInternal(state, playerId, action);
  if (next !== state) {
    flushSimultaneousSkillQueue(next);
    autoAdvanceDummyGuardInTestMode(next);
    syncActiveAttackBoost(next);
    recordHandGainVisualEvents(state, next, action);
    return maybeAutoAdvanceRideToMain(next, playerId);
  }
  return state;
}

function applyGameActionInternal(
  state: RoomState,
  playerId: string,
  action: GameAction,
  incomingCostSelection?: ResolvedCostSelection
): RoomState {
  const rawPaidCost = (action as { paidCost?: ResolvedCostSelection }).paidCost;
  const hasPaidCostKeys = Boolean(
    rawPaidCost &&
      ((rawPaidCost.cbIndices && rawPaidCost.cbIndices.length > 0) ||
        (rawPaidCost.sbIndices && rawPaidCost.sbIndices.length > 0) ||
        (rawPaidCost.ccIndices && rawPaidCost.ccIndices.length > 0) ||
        (rawPaidCost.healIndices && rawPaidCost.healIndices.length > 0))
  );
  const costSelection = incomingCostSelection ?? (hasPaidCostKeys ? rawPaidCost : undefined);
  const nextState: RoomState = JSON.parse(JSON.stringify(state));
  const player = nextState.players[playerId];
  if (!player) return state;

  const opponentId = nextState.playerOrder.find((id) => id !== playerId) || '';
  const opponent = nextState.players[opponentId];

  switch (action.type) {
    case 'MULLIGAN_SUBMIT': {
      if (nextState.mulliganDone[playerId]) return state;
      const { cardIndicesToMulligan } = action;

      if (cardIndicesToMulligan.length > 0) {
        const returnedCards: Card[] = [];
        const newHand: Card[] = [];

        player.hand.forEach((card, idx) => {
          if (cardIndicesToMulligan.includes(idx)) {
            returnedCards.push(card);
          } else {
            newHand.push(card);
          }
        });

        // Draw same amount from deck
        const drawnCards = player.deck.splice(0, returnedCards.length);
        player.hand = [...newHand, ...drawnCards];
        // Put returned cards into bottom or shuffle deck
        player.deck = [...player.deck, ...returnedCards];
        // Shuffle
        shufflePlayerDeck(nextState, playerId);

        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `Mulliganed ${cardIndicesToMulligan.length} card(s) and redrew.`,
          'PHASE'
        );
      } else {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `Kept initial hand without mulligan.`,
          'PHASE'
        );
      }

      nextState.mulliganDone[playerId] = true;

      // If both done, enter PLAYING
      if (Object.values(nextState.mulliganDone).every(Boolean)) {
        nextState.status = 'PLAYING';
        nextState.phase = 'STAND_DRAW';
        nextState.activePlayerId = nextState.firstPlayerId;
        nextState.logs = logEvent(
          nextState.logs,
          'system',
          'System',
          `Turn 1: ${nextState.players[nextState.firstPlayerId].name}'s turn starts!`,
          'PHASE'
        );
      }
      return nextState;
    }

    case 'STAND_AND_DRAW': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'STAND_DRAW') return state;

      // Stand all units (honoring Margaret's cannotStandNextStandPhase lock on front-row RGs)
      if (player.vanguard) player.vanguard.isRested = false;
      const blockedStandNames: string[] = [];
      Object.keys(player.rearguards).forEach((k) => {
        const unit = player.rearguards[k as keyof typeof player.rearguards];
        if (unit) {
          if (unit.cannotStandNextStandPhase) {
            unit.cannotStandNextStandPhase = false;
            blockedStandNames.push(unit.card.name);
          } else {
            unit.isRested = false;
          }
        }
      });

      // Always draw 1 card
      const drawn = drawCardFromDeckToHand(nextState, playerId);
      if (drawn) {
        const lockNote = blockedStandNames.length > 0 ? ` (🚫 ${blockedStandNames.join(', ')} ไม่สามารถ [Stand] ได้จากผลของ มาร์กาเร็ต!)` : '';
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `ยูนิตทั้งหมด [Stand]! จั่วการ์ด 1 ใบ (${drawn.name}) ขึ้นมือ${lockNote}`,
          'PHASE'
        );
      } else if (!nextState.isTestMode) {
        // Deck out
        nextState.winnerPlayerId = opponentId;
        nextState.winReason = `${player.name} ran out of cards in deck!`;
        nextState.status = 'FINISHED';
      } else {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🧪 [Test Mode] กองการ์ดหมดแล้ว (สามารถทดสอบต่อได้โดยไม่จบเกม)`,
          'PHASE'
        );
      }

      player.hasRiddenThisTurn = false;
      player.personaRideActive = false;
      player.nirvanaActUsedThisTurn = false;
      player.hasPlayedSetOrderThisTurn = false;
      player.playedNormalOrderThisTurn = false;
      player.playedBlitzOrderThisTurn = false;
      nextState.phase = 'RIDE';
      triggerStartOfRidePhaseSkills(nextState, playerId);

      return nextState;
    }

    case 'RIDE_FROM_RIDE_DECK': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'RIDE' || player.hasRiddenThisTurn) return state;
      const { rideDeckIndex, discardHandIndex } = action;
      if (rideDeckIndex < 0 || rideDeckIndex >= player.rideDeck.length) return state;
      if (discardHandIndex < 0 || discardHandIndex >= player.hand.length) return state;

      const candidateRideCard = player.rideDeck[rideDeckIndex];
      if (candidateRideCard.isFaceUp) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ [${candidateRideCard.name}] อยู่ใน Ride Deck สภาพหงายหน้า จึงไม่สามารถไรด์ได้อีก!`,
          'RIDE'
        );
        return state;
      }
      if (isWrathValstrax(candidateRideCard) && !player.hasRiddenWrathValstrax) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ [${candidateRideCard.name}] CONT: ไม่สามารถไรด์แบบปกติได้จนกว่าจะถูกไรด์ด้วย Divine Skill ของ "มังกรอุกกาบาตเพลิงสีชาด ผู้แหวกม่านฟ้า วัลสแตรกซ์"!`,
          'RIDE'
        );
        return state;
      }
      if (hasCyberEndCrest(player) && candidateRideCard.grade >= 3 && !isCyberDragonName(candidateRideCard)) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ เครสต์ "ไซเบอร์ เอนด์ ดราก้อน" CONT: ไม่สามารถไรด์เกรด 3 หรือสูงกว่าที่ไม่มี "ไซเบอร์ ดราก้อน" ในชื่อการ์ดได้!`,
          'RIDE'
        );
        return state;
      }
      if (hasLuardCrest(player) && candidateRideCard.grade >= 3 && !isLuardName(candidateRideCard)) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ เครสต์ "แดรกฮาร์ต, ลูอาร์ด" CONT: ไม่สามารถไรด์การ์ดเกรด 3 หรือสูงกว่าที่ไม่มี "ลูอาร์ด" ในชื่อการ์ดได้!`,
          'RIDE'
        );
        return state;
      }
      if (isBicoMasquesCard(candidateRideCard)) {
        const curVg = player.vanguard;
        if (!curVg || curVg.card.grade !== 3 || !isAstroeaName(curVg.card)) {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `❌ [${candidateRideCard.name}] CONT: สามารถไรด์ทับได้เพียงเกรด 3 ที่มี "แอสโทรอา" ในชื่อการ์ดเท่านั้น!`,
            'RIDE'
          );
          return state;
        }
      }
      if (isLianornMasquesCard(candidateRideCard)) {
        const curVg = player.vanguard;
        if (!curVg || curVg.card.grade !== 3 || !isLianornName(curVg.card)) {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `❌ [${candidateRideCard.name}] CONT: สามารถไรด์ทับได้เพียงเกรด 3 ที่มี "เลียร์นอร์น" ในชื่อการ์ดเท่านั้น!`,
            'RIDE'
          );
          return state;
        }
      }

      const rideCard = player.rideDeck.splice(rideDeckIndex, 1)[0];
      const discardedCard = player.hand.splice(discardHandIndex, 1)[0];
      player.drop.push(discardedCard);

      // Old vanguard moves into soul
      const oldVanguard = player.vanguard;
      if (oldVanguard) {
        player.soul.push(oldVanguard.card);
      }

      player.vanguard = {
        instanceId: `unit-vg-${playerId}-${Date.now()}`,
        card: rideCard,
        zone: 'VC',
        isRested: false,
        tempPower: 0,
        tempCritical: 0,
      };

      player.hasRiddenThisTurn = true;

      // Check Persona Ride (Grade 3 units with <Stride> cannot activate Persona Ride)
      const isPersonaEligible = oldVanguard && oldVanguard.card.grade === 3 && rideCard.grade === 3 &&
        canTriggerPersonaRide(rideCard) &&
        (oldVanguard.card.name === rideCard.name || (rideCard.id === 'dressup-agnes' && oldVanguard.card.id === 'agnes-tachyon'));

      if (isPersonaEligible) {
        player.personaRideActive = true;
        player.personaRideUsedThisTurn = true;
        drawCardFromDeckToHand(nextState, playerId);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `★ PERSONA RIDE! ไรด์ ${rideCard.name}! แถวหน้าทั้งหมดได้รับ [Power]+10000 และจั่วการ์ด 1 ใบ!`,
          'RIDE'
        );
      } else {
        const isBlockedStridePersona =
          oldVanguard && oldVanguard.card.grade === 3 && rideCard.grade === 3 && !canTriggerPersonaRide(rideCard);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          isBlockedStridePersona
            ? `Rode from Ride Deck: ${rideCard.name} (G3 สกิล [STRIDE] ไม่เกิด Persona Ride ตามกติกา).`
            : `Rode from Ride Deck: ${rideCard.name} (G${rideCard.grade}), discarded ${discardedCard.name}.`,
          'RIDE'
        );
      }

      // Trigger ride skills
      handleRideUponTriggers(nextState, playerId, oldVanguard, rideCard);

      // Lamina (ds-lamina): AUTO When discarded from hand during your Ride Phase, COST[SB(1) & bottom-deck this from drop] -> Draw 1
      if (
        (discardedCard.id.startsWith('ds-lamina') || discardedCard.name.includes('เลมีนา')) &&
        (playerId !== 'bot-player' || player.soul.length >= 1)
      ) {
        if (playerId === 'bot-player') {
          const sbPref = player.soul.findIndex((c) => c.triggerType !== 'CRITICAL' && !isAstroeaName(c));
          const sbIdx = sbPref !== -1 ? sbPref : player.soul.length - 1;
          applySoulBlast(player, 1, [sbIdx]);
          const dropIdx = player.drop.lastIndexOf(discardedCard);
          if (dropIdx !== -1) {
            const laminaCard = player.drop.splice(dropIdx, 1)[0];
            putCardOnDeckBottom(player, laminaCard, nextState, playerId);
          }
          drawCardFromDeckToHand(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `⚡ สกิล [AUTO] ของ [${discardedCard.name}]: ถูกทิ้งใน Ride Phase ➔ จ่าย [SB(1)] & วางตนเองใต้กอง จั่วการ์ด 1 ใบ!`,
            'SKILL'
          );
        } else {
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'DS_LAMINA_RIDE_DISCARD',
            card: discardedCard,
            title: `${discardedCard.name} — [AUTO] ถูกทิ้งใน Ride Phase`,
            subtitle: 'จ่าย [SB(1) & นำการ์ดนี้จากดรอปไว้ใต้กอง] ➔ จั่วการ์ด 1 ใบ',
          });
        }
      }

      // Margaret (sto-margaret): AUTO When discarded from hand during your Ride Phase, COST[SB(1) & bottom-deck this from drop] -> Draw 1
      if (
        (discardedCard.id.startsWith('sto-margaret') || discardedCard.name.includes('มาร์กาเร็ต')) &&
        (playerId !== 'bot-player' || player.soul.length >= 1)
      ) {
        if (playerId === 'bot-player') {
          const sbPref = player.soul.findIndex((c) => !c.triggerType && c.grade <= 1);
          const sbIdx = sbPref !== -1 ? sbPref : player.soul.length - 1;
          applySoulBlast(player, 1, [sbIdx]);
          const dropIdx = player.drop.lastIndexOf(discardedCard);
          if (dropIdx !== -1) {
            const margaretCard = player.drop.splice(dropIdx, 1)[0];
            putCardOnDeckBottom(player, margaretCard, nextState, playerId);
          }
          const drawn = drawCardFromDeckToHand(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🌸 สกิล [AUTO] ของ [${discardedCard.name}]: ถูกทิ้งใน Ride Phase ➔ จ่าย [SB(1)] & วางตนเองใต้กอง จั่วการ์ด 1 ใบ${drawn ? ` (${drawn.name})` : ''}!`,
            'SKILL'
          );
        } else {
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'STO_MARGARET_DISCARD',
            card: discardedCard,
            title: `${discardedCard.name} — [AUTO] ถูกทิ้งใน Ride Phase`,
            subtitle: 'จ่าย [SB(1) & นำการ์ดนี้จากดรอปไว้ใต้กอง] ➔ จั่วการ์ด 1 ใบ',
          });
        }
      }

      return nextState;
    }

    case 'RIDE_FROM_HAND': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'RIDE' || player.hasRiddenThisTurn) return state;
      const { handIndex } = action;
      if (handIndex < 0 || handIndex >= player.hand.length) return state;

      const rideCard = player.hand[handIndex];
      const oldVanguard = player.vanguard;
      const hasUnriddenRideDeck = player.rideDeck.some((c) => !c.isFaceUp);

      if (hasUnriddenRideDeck) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ ต้องไรด์การ์ดจาก Ride Deck ให้ครบทุกใบก่อน จึงจะสามารถไรด์จากบนมือได้!`,
          'RIDE'
        );
        return state;
      }

      if (rideCard.grade <= 2) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ ไม่สามารถนำการ์ดเกรด ${rideCard.grade} (${rideCard.name}) จากบนมือมาไรด์ทับแวนการ์ดได้ (ต้องไรด์จาก Ride Deck เท่านั้น)!`,
          'RIDE'
        );
        return state;
      }

      if (isWrathValstrax(rideCard) && !player.hasRiddenWrathValstrax) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ [${rideCard.name}] CONT: ไม่สามารถไรด์แบบปกติได้จนกว่าจะถูกไรด์ด้วย Divine Skill ของ "มังกรอุกกาบาตเพลิงสีชาด ผู้แหวกม่านฟ้า วัลสแตรกซ์"!`,
          'RIDE'
        );
        return state;
      }

      if (hasCyberEndCrest(player) && rideCard.grade >= 3 && !isCyberDragonName(rideCard)) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ เครสต์ "ไซเบอร์ เอนด์ ดราก้อน" CONT: ไม่สามารถไรด์เกรด 3 หรือสูงกว่าที่ไม่มี "ไซเบอร์ ดราก้อน" ในชื่อการ์ดได้!`,
          'RIDE'
        );
        return state;
      }
      if (hasLuardCrest(player) && rideCard.grade >= 3 && !isLuardName(rideCard)) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ เครสต์ "แดรกฮาร์ต, ลูอาร์ด" CONT: ไม่สามารถไรด์การ์ดเกรด 3 หรือสูงกว่าที่ไม่มี "ลูอาร์ด" ในชื่อการ์ดได้!`,
          'RIDE'
        );
        return state;
      }

      // dressup-agnes can only ride upon agnes-tachyon
      if (rideCard.id.startsWith('dressup-agnes') || rideCard.name.includes('Experiment') || rideCard.name.includes('อณุภาคเร็วเหนือแสง')) {
        const isAgnesOld = oldVanguard && (oldVanguard.card.id.startsWith('agnes-tachyon') || oldVanguard.card.name.includes('สาวม้าเร็วเหนือแสง แอคเนส ทาคิออน'));
        if (!isAgnesOld) {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `❌ "อณุภาคเร็วเหนือแสง [∑ Experiment] แอคเนส ทาคิออน" สามารถไรด์ทับได้แค่ "สาวม้าเร็วเหนือแสง แอคเนส ทาคิออน" ได้เท่านั้น!`,
            'RIDE'
          );
          return state;
        }
      }
      if (isBicoMasquesCard(rideCard)) {
        if (!oldVanguard || oldVanguard.card.grade !== 3 || !isAstroeaName(oldVanguard.card)) {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `❌ [${rideCard.name}] CONT: สามารถไรด์ทับได้เพียงเกรด 3 ที่มี "แอสโทรอา" ในชื่อการ์ดเท่านั้น!`,
            'RIDE'
          );
          return state;
        }
      }
      if (isLianornMasquesCard(rideCard)) {
        if (!oldVanguard || oldVanguard.card.grade !== 3 || !isLianornName(oldVanguard.card)) {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `❌ [${rideCard.name}] CONT: สามารถไรด์ทับได้เพียงเกรด 3 ที่มี "เลียร์นอร์น" ในชื่อการ์ดเท่านั้น!`,
            'RIDE'
          );
          return state;
        }
      }

      player.hand.splice(handIndex, 1);
      if (oldVanguard) {
        player.soul.push(oldVanguard.card);
      }

      player.vanguard = {
        instanceId: `unit-vg-${playerId}-${Date.now()}`,
        card: rideCard,
        zone: 'VC',
        isRested: false,
        tempPower: 0,
        tempCritical: 0,
      };

      player.hasRiddenThisTurn = true;

      const isDressupRidingAgnes = (rideCard.id.startsWith('dressup-agnes') || rideCard.name.includes('Experiment') || rideCard.name.includes('อณุภาคเร็วเหนือแสง')) &&
        (oldVanguard && (oldVanguard.card.id.startsWith('agnes-tachyon') || oldVanguard.card.name.includes('สาวม้าเร็วเหนือแสง แอคเนส ทาคิออน')));

      const isHandPersonaEligible = oldVanguard && oldVanguard.card.grade === 3 && rideCard.grade === 3 &&
        canTriggerPersonaRide(rideCard) &&
        (oldVanguard.card.name === rideCard.name || isDressupRidingAgnes);

      if (isHandPersonaEligible) {
        player.personaRideActive = true;
        player.personaRideUsedThisTurn = true;
        drawCardFromDeckToHand(nextState, playerId);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `★ PERSONA RIDE จากมือ! ไรด์ ${rideCard.name}! แถวหน้าทั้งหมดได้รับ [Power]+10000 และจั่วการ์ด 1 ใบ!`,
          'RIDE'
        );
      } else {
        const isBlockedStridePersona =
          oldVanguard && oldVanguard.card.grade === 3 && rideCard.grade === 3 && !canTriggerPersonaRide(rideCard);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          isBlockedStridePersona
            ? `Rode from hand: ${rideCard.name} (G3 สกิล [STRIDE] ไม่เกิด Persona Ride ตามกติกา).`
            : `Rode from hand: ${rideCard.name} (G${rideCard.grade}).`,
          'RIDE'
        );
      }

      // Trigger ride skills
      handleRideUponTriggers(nextState, playerId, oldVanguard, rideCard);

      return nextState;
    }

    case 'CALL_REARGUARD': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      const { handIndex, targetZone } = action;
      if (targetZone === 'VC') return state;
      if (handIndex < 0 || handIndex >= player.hand.length) return state;

      const card = player.hand[handIndex];

      // Enforce Vanguard Grade rule: Rear-guard grade cannot exceed current Vanguard grade
      if (player.vanguard && card.grade > player.vanguard.card.grade) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ ไม่สามารถคอล ${card.name} (Grade ${card.grade}) ได้เนื่องจากเกรดสูงกว่าแวนการ์ด (Grade ${player.vanguard.card.grade})!`,
          'CALL'
        );
        return state;
      }

      player.hand.splice(handIndex, 1);
      const currentUnit = player.rearguards[targetZone as keyof typeof player.rearguards];
      if (currentUnit) {
        const moved = disposeLeavingRcUnit(nextState, playerId, currentUnit, 'DROP');
        if (moved) {
          triggerLuminosityRetire(nextState, playerId, currentUnit);
        }
      }

      const newRcUnit: FieldUnit = {
        instanceId: `unit-rc-${playerId}-${Date.now()}-${Math.random().toString(36).slice(2, 4)}`,
        card,
        zone: targetZone,
        isRested: false,
        tempPower: 0,
        tempCritical: 0,
        placedThisTurn: true,
      };
      cancelActiveAttackIfOverCalled(nextState, playerId, targetZone, newRcUnit.instanceId);
      player.rearguards[targetZone as keyof typeof player.rearguards] = newRcUnit;

      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `Called ${card.name} (G${card.grade}) to ${targetZone.replace('RC_', '')}.`,
        'CALL'
      );

      // Check Himena (de-014): AUTO[RC] On call from hand, CB(1) look top 7, pick 1 overDress to hand, shuffle
      if (card.id === 'de-014' || card.name.includes('ฮิเมนะ') || card.name.includes('Himena')) {
        const canPay = player.damage.some((d) => d.isFaceUp);
        if (player.deck.length > 0 && (playerId !== 'bot-player' || canPay)) {
          if (playerId === 'bot-player') {
            const faceUpIdx = pickNormalFirstFaceUpDamageIndices(player, 1)[0] ?? -1;
            if (faceUpIdx !== -1) player.damage[faceUpIdx].isFaceUp = false;
            const top7 = player.deck.splice(0, Math.min(7, player.deck.length));
            const odIdx = top7.findIndex((c) => c.canOverDress || c.skillText.includes('overDress') || c.id === 'de-005' || c.name.includes('ทริกสตาร์'));
            if (odIdx !== -1) {
              const picked = top7.splice(odIdx, 1)[0];
              player.hand.push(picked);
              emitHandReveal(nextState, playerId, [picked], 'DECK');
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิลของ [มิโกะแห่งเปลวเพลิง ฮิเมนะ]: จ่าย [CB(1)] ค้นพบ [${picked.name}] ขึ้นมือ และสับกองการ์ด!`,
                'SKILL'
              );
            }
            player.deck.push(...top7);
            shufflePlayerDeck(nextState, playerId);
          } else {
            enqueueSimultaneousSkill(nextState, {
              playerId,
              kind: 'HIMENA_SEARCH',
              card,
              title: `${card.name} — [AUTO][RC] ค้นหา <overDress>`,
              subtitle: 'จ่าย [CB(1)] ดู 7 ใบบนสุด นำการ์ด <overDress> ขึ้นมือ',
            });
          }
        }
      }

      // Check Retsuji (de-011): AUTO[RC] On call, CB(1) return 1 overDress from Drop to hand; if VG is G4, CC(1)
      if (card.id === 'de-011' || card.name.includes('เรทสึจิ') || card.name.includes('Retsuji')) {
        const canPay = player.damage.some((d) => d.isFaceUp);
        const hasOdInDrop = player.drop.some((c) => c.canOverDress || c.skillText.includes('overDress'));
        if (playerId !== 'bot-player' || (canPay && hasOdInDrop)) {
          if (playerId === 'bot-player') {
            const faceUpIdx = pickNormalFirstFaceUpDamageIndices(player, 1)[0] ?? -1;
            if (faceUpIdx !== -1) player.damage[faceUpIdx].isFaceUp = false;
            const dropIdx = player.drop.findIndex((c) => c.canOverDress || c.skillText.includes('overDress'));
            if (dropIdx !== -1) {
              const picked = player.drop.splice(dropIdx, 1)[0];
              player.hand.push(picked);
              emitHandReveal(nextState, playerId, [picked], 'DROP');
              let ccMsg = '';
              if (player.vanguard && player.vanguard.card.grade >= 4) {
                const faceDownIdx = player.damage.findIndex((d) => !d.isFaceUp);
                if (faceDownIdx !== -1) {
                  player.damage[faceDownIdx].isFaceUp = true;
                  ccMsg = ' & ได้รับ CC(1)!';
                }
              }
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิลของ [พระคทาแห่งเปลวเพลิง เรทสึจิ]: จ่าย [CB(1)] นำ [${picked.name}] จาก Drop Zone ขึ้นมือ${ccMsg}`,
                'SKILL'
              );
            }
          } else {
            enqueueSimultaneousSkill(nextState, {
              playerId,
              kind: 'RETSUJI_RECOVERY',
              card,
              title: `${card.name} — [AUTO][RC] เก็บ <overDress> จาก Drop`,
              subtitle: 'จ่าย [CB(1)] นำการ์ด <overDress> จาก Drop ขึ้นมือ (ถ้า VG G4+ ➔ CC 1)',
            });
          }
        }
      }

      // Check Jungle Pocket (jungle-pocket): AUTO[RC] On call, look top X (X = Order Zone cards), pick up to 1 Normal Unit without Sentinel or Set Order to hand, shuffle
      if (card.id === 'jungle-pocket' || card.name.includes('จังเกิล พ็อกเก็จ')) {
        const orderCards = player.orderZone.filter(c => c.cardType !== 'CREST' && c.id !== 'crest-uma');
        const count = orderCards.length;
        if (count > 0 && player.deck.length > 0) {
          const topCount = Math.min(count, player.deck.length);
          const topCards = player.deck.slice(0, topCount);
          if (playerId === 'bot-player') {
            const isEligible = (c: Card) => (c.cardType === 'NORMAL_UNIT' && !isSentinelCard(c)) || c.cardType === 'SET_ORDER';
            const eligibleIdx = topCards.findIndex(isEligible);
            if (eligibleIdx !== -1) {
              const picked = player.deck.splice(eligibleIdx, 1)[0];
              player.hand.push(picked);
              emitHandReveal(nextState, playerId, [picked], 'DECK');
              shufflePlayerDeck(nextState, playerId);
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิล [AUTO] ของ [สาวม้าผู้โค่นล้มจอมเผด็จการ จังเกิล พ็อกเก็จ]: เปิดดู ${topCount} ใบบนสุด ➔ นำ [${picked.name}] ขึ้นมือ และสับเด็ค!`,
                'SKILL'
              );
            } else {
              shufflePlayerDeck(nextState, playerId);
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิล [AUTO] ของ [สาวม้าผู้โค่นล้มจอมเผด็จการ จังเกิล พ็อกเก็จ]: เปิดดู ${topCount} ใบบนสุด ไม่พบการ์ดที่ต้องการ สับเด็ค!`,
                'SKILL'
              );
            }
          } else {
            enqueueSimultaneousSkill(nextState, {
              playerId,
              kind: 'POCKET_SEARCH',
              card,
              title: `${card.name} — [AUTO][RC] เปิดดูใบบนสุด`,
              subtitle: `เปิดดู ${topCount} ใบบนสุด เลือก Normal Unit/Set Order ขึ้นมือ`,
            });
          }
        }
      }

      // Check Daughter Scarlet (tachyon-daughter-scarlet):
      // AUTO: When placed on [RC], if you have 4+ cards in Order Zone, optional COST[SB(2)] -> Draw 2 cards
      if (card.id.startsWith('tachyon-daughter-scarlet') || (card.name.includes('สกาเล็ต') && card.grade === 2)) {
        const orderCards = player.orderZone.filter(c => c.cardType !== 'CREST' && c.id !== 'crest-uma');
        if (orderCards.length >= 4 && (playerId !== 'bot-player' || player.soul.length >= 2)) {
          if (playerId === 'bot-player') {
            player.drop.push(player.soul.pop()!);
            player.drop.push(player.soul.pop()!);
            drawCardsFromDeckToHand(nextState, playerId, 2);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `💖 สกิล [AUTO] ของ [ลูกสาวผู้น่ารักของทาคิออน สกาเล็ต]: จ่าย [SB(2)] ➔ จั่วการ์ด 2 ใบ!`,
              'SKILL'
            );
          } else {
            enqueueSimultaneousSkill(nextState, {
              playerId,
              kind: 'SCARLET_CALL',
              card,
              title: `${card.name} — [AUTO][RC] จั่ว 2 ใบ`,
              subtitle: 'จ่าย [SB(2)] ➔ จั่วการ์ด 2 ใบ',
              meta: { zone: targetZone },
            });
          }
        }
      }

      // Check Cyber Dragon Nachster (bg-cyber-nachster):
      // AUTO: On hand-to-RC call, if Crest "ไซเบอร์ เอนด์ ดราก้อน", COST[SB(2)] -> call G<=VG Normal Cyber Dragon from Drop to RC (return to bottom of deck at end turn)
      if (
        (card.id.startsWith('bg-cyber-nachster') || card.name.includes('นัคซ์สเตอร์')) &&
        hasCyberEndCrest(player)
      ) {
        const vgGrade = player.vanguard?.card.grade || 0;
        const dropCandidates = player.drop
          .map((c, idx) => ({ c, idx }))
          .filter(({ c }) => c.cardType === 'NORMAL_UNIT' && isCyberDragonName(c) && c.grade <= vgGrade);
        if (playerId !== 'bot-player' || (player.soul.length >= 2 && dropCandidates.length > 0)) {
          if (playerId === 'bot-player') {
            const sb1 = player.soul.pop()!;
            const sb2 = player.soul.pop()!;
            player.drop.push(sb1, sb2);
            dropCandidates.sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
            const pick = dropCandidates[0];
            const called = player.drop.splice(pick.idx, 1)[0];
            const emptyRc = pickSmartBotCallZone(player, called, false, {
              preferBackRow: shouldPreferBackRowForCard(called),
              protectZones: [targetZone],
            }) || 'RC_FRONT_RIGHT';
            overwriteRcByAbility(nextState, playerId, emptyRc, {
              instanceId: `unit-nachster-${playerId}-${Date.now()}`,
              card: called,
              zone: emptyRc,
              isRested: false,
              tempPower: 0,
              tempCritical: 0,
              returnToBottomDeckEndTurn: true,
            });
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `⚡ สกิล [AUTO][R] ของ [${card.name}]: จ่าย [SB(2)] ➔ คอล [${called.name}] จาก Drop ลงช่อง ${emptyRc.replace('RC_', '')} (จบเทิร์นนำกลับเข้าใต้กอง)!`,
              'SKILL'
            );
            triggerRcCallByAbilitySkills(nextState, playerId, called, emptyRc, false);
          } else {
            enqueueSimultaneousSkill(nextState, {
              playerId,
              kind: 'NACHSTER_CALL',
              card,
              title: `${card.name} — [AUTO][R] คอล <ไซเบอร์ ดราก้อน> จาก Drop`,
              subtitle: 'จ่าย [SB(2)] ➔ คอล Normal Unit "ไซเบอร์ ดราก้อน" จาก Drop ลง (RC)',
              meta: { zone: targetZone },
            });
          }
        }
      }

      // Check Go Ahead Mikani (dual-go-ahead-mikani):
      // AUTO: When placed on [R], you may [S-Charge 1]
      if (isGoAheadMikani(card) && player.deck.length > 0) {
        if (playerId === 'bot-player') {
          const sc = player.deck.shift()!;
          player.soul.push(sc);
          pushVisualEvent(nextState, 'SC_REVEAL', playerId, [sc]);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO][R] ของ [${card.name}]: [S-Charge 1] นำการ์ด 1 ใบเข้าโซล!`,
            'SKILL'
          );
        } else {
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'MIKANI_AUTO_SC',
            card,
            title: `${card.name} — [AUTO][R] S-Charge (1)`,
            subtitle: 'เมื่อถูกวางบน (RC) ➔ สามารถ [S-Charge 1] นำใบบนสุดกองเข้าโซล',
            meta: { zone: targetZone },
          });
        }
      }

      // Check Keter Sanctuary on-call skills
      // K1. Dierin (keter-dierin): AUTO When placed on RC, if VG has single clan, COST[SB(1), Discard 1] -> return same single-clan card from Drop to hand
      if (card.id.startsWith('keter-dierin') || card.name === 'อัศวินแห่งการตัดแยก เดียลิน') {
        const vgClan = getCardSingleClan(player.vanguard?.card);
        const eligibleDrop = vgClan
          ? player.drop.filter((c) => getCardSingleClan(c) === vgClan)
          : [];
        if (vgClan && (playerId !== 'bot-player' || (player.soul.length >= 1 && player.hand.length >= 1 && eligibleDrop.length > 0))) {
          if (playerId === 'bot-player') {
            const sb = player.soul.pop()!;
            player.drop.push(sb);
            const discIdx = pickSmartBotDiscardIndex(player.hand, player);
            const discarded = player.hand.splice(discIdx, 1)[0];
            player.drop.push(discarded);
            const dIdx = player.drop.findIndex((c) => getCardSingleClan(c) === vgClan && c !== discarded);
            const pickIdx = dIdx !== -1 ? dIdx : player.drop.findIndex((c) => getCardSingleClan(c) === vgClan);
            if (pickIdx !== -1) {
              const recovered = player.drop.splice(pickIdx, 1)[0];
              player.hand.push(recovered);
              emitHandReveal(nextState, playerId, [recovered], 'DROP');
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิล [AUTO] ของ [${card.name}]: จ่าย [SB(1), ทิ้ง ${discarded.name}] ➔ นำ [${recovered.name}] จาก Drop ขึ้นมือ!`,
                'SKILL'
              );
            }
          } else {
            enqueueSimultaneousSkill(nextState, {
              playerId,
              kind: 'DIERIN_DROP',
              card,
              title: `${card.name} — [AUTO][RC] เก็บการ์ดแคลนเดียวกับ VG`,
              subtitle: 'จ่าย [SB(1), ทิ้งการ์ด 1 ใบ] ➔ นำการ์ดจาก Drop ขึ้นมือ',
              meta: { singleClan: vgClan },
            });
          }
        }
      }

      // K2. Thesfalt (keter-thesfalt): AUTO When placed on RC NOT by card cost/ability (from hand call), if played Normal Order this turn, COST[SB(1)] -> top 5 call unit or add Normal Order
      if (
        (card.id.startsWith('keter-thesfalt') || card.name === 'อัศวินผู้นำทัพ เทสฟอลต์') &&
        player.playedNormalOrderThisTurn &&
        (playerId !== 'bot-player' || player.soul.length >= 1) &&
        player.deck.length > 0
      ) {
        if (playerId === 'bot-player') {
          const sb = player.soul.pop()!;
          player.drop.push(sb);
          const vgGrade = player.vanguard?.card.grade || 0;
          const top5 = player.deck.splice(0, Math.min(5, player.deck.length));
          const cands = top5
            .map((c, idx) => ({ c, idx }))
            .filter(
              ({ c }) =>
                c.grade <= vgGrade &&
                (c.cardType === 'NORMAL_ORDER' || (c.cardType !== 'CREST' && !c.cardType.includes('ORDER') && c.cardType !== 'G_UNIT'))
            )
            .sort((a, b) => {
              const sa = a.c.cardType === 'NORMAL_ORDER' ? 75 : scoreBotCalledUnit(a.c, false);
              const sbScore = b.c.cardType === 'NORMAL_ORDER' ? 75 : scoreBotCalledUnit(b.c, false);
              return sbScore - sa;
            });
          const candIdx = cands.length > 0 ? cands[0].idx : -1;
          if (candIdx !== -1) {
            const picked = top5.splice(candIdx, 1)[0];
            if (picked.cardType === 'NORMAL_ORDER') {
              player.hand.push(picked);
              emitHandReveal(nextState, playerId, [picked], 'DECK');
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิล [AUTO] ของ [${card.name}]: จ่าย [SB(1)] ดู 5 ใบบนสุด ➔ นำ [${picked.name}] ขึ้นมือ และสับกองการ์ด!`,
                'SKILL'
              );
            } else {
              const emptyRc = pickSmartBotCallZone(player, picked, false, {
                preferBackRow: shouldPreferBackRowForCard(picked),
                protectZones: [targetZone],
              }) || 'RC_FRONT_LEFT';
              overwriteRcByAbility(nextState, playerId, emptyRc, {
                instanceId: `unit-thesfalt-${playerId}-${Date.now()}`,
                card: picked,
                zone: emptyRc,
                isRested: false,
                tempPower: 0,
                tempCritical: 0,
                placedThisTurn: true,
              });
              triggerRcCallByAbilitySkills(nextState, playerId, picked, emptyRc, false);
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิล [AUTO] ของ [${card.name}]: จ่าย [SB(1)] ดู 5 ใบบนสุด ➔ คอล [${picked.name}] ลง ${emptyRc.replace('RC_', '')} และสับกองการ์ด!`,
                'SKILL'
              );
            }
          }
          player.deck.push(...top5);
          shufflePlayerDeck(nextState, playerId);
        } else {
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'THESFALT_LOOK',
            card,
            title: `${card.name} — [AUTO][RC] ดู 5 ใบบนสุด`,
            subtitle: 'จ่าย [SB(1)] ดู 5 ใบบนสุด คอลยูนิตหรือนำ Normal Order ขึ้นมือ',
          });
        }
      }

      // K3. Calibre (keter-calibre): AUTO When placed on RC, COST[CB(1), SB(1)] -> top 3 pick 1 (G<=2 unit call RC, else to hand)
      if (
        (card.id.startsWith('keter-calibre') || card.name === 'อัศวินแห่งการผ่าประกาย คัลเบร') &&
        player.deck.length > 0 &&
        (playerId !== 'bot-player' || (canPayCbWithDiscount(player, 1, 'OTHER') && player.soul.length >= 1))
      ) {
        if (playerId === 'bot-player') {
          payCbWithDiscount(player, 1, 'OTHER');
          player.drop.push(player.soul.pop()!);
          const top3 = player.deck.splice(0, Math.min(3, player.deck.length));
          const unitCands = top3
            .map((c, idx) => ({ c, idx }))
            .filter(({ c }) => !c.cardType.includes('ORDER') && c.cardType !== 'CREST' && c.cardType !== 'G_UNIT' && c.grade <= 2)
            .sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
          const pickIdx = unitCands.length > 0 ? unitCands[0].idx : 0;
          if (top3.length > 0) {
            const picked = top3.splice(pickIdx, 1)[0];
            if (!picked.cardType.includes('ORDER') && picked.cardType !== 'CREST' && picked.cardType !== 'G_UNIT' && picked.grade <= 2) {
              const emptyRc = pickSmartBotCallZone(player, picked, false, {
                preferBackRow: shouldPreferBackRowForCard(picked),
                protectZones: [targetZone],
              }) || 'RC_BACK_CENTER';
              overwriteRcByAbility(nextState, playerId, emptyRc, {
                instanceId: `unit-calibre-${playerId}-${Date.now()}`,
                card: picked,
                zone: emptyRc,
                isRested: false,
                tempPower: 0,
                tempCritical: 0,
                placedThisTurn: true,
              });
              triggerRcCallByAbilitySkills(nextState, playerId, picked, emptyRc, false);
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิล [AUTO] ของ [${card.name}]: จ่าย [CB(1), SB(1)] ดู 3 ใบบนสุด ➔ คอล [${picked.name}] ลง ${emptyRc.replace('RC_', '')} และสับกอง!`,
                'SKILL'
              );
            } else {
              player.hand.push(picked);
              emitHandReveal(nextState, playerId, [picked], 'DECK');
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิล [AUTO] ของ [${card.name}]: จ่าย [CB(1), SB(1)] ดู 3 ใบบนสุด ➔ นำ [${picked.name}] ขึ้นมือ และสับกอง!`,
                'SKILL'
              );
            }
          }
          player.deck.push(...top3);
          shufflePlayerDeck(nextState, playerId);
        } else {
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'CALIBRE_LOOK',
            card,
            title: `${card.name} — [AUTO][RC] ดู 3 ใบบนสุด`,
            subtitle: 'จ่าย [CB(1), SB(1)] ดู 3 ใบบนสุด คอล G2- หรือนำขึ้นมือ',
          });
        }
      }

      // K4. Tolpaz (keter-tolpaz): AUTO When placed on RC, COST[return 2 originally Ride Deck cards from Soul/Drop to Ride Deck face-up] -> top 5 call G<=VG
      triggerTolpazOnRcPlace(nextState, playerId, card, targetZone);

      // K5. Dragwizard, Semias (keter-semias): AUTO GB1 When placed on RC outside battle phase with Luard VG -> top 2 call <=1 (retire end of turn), rest bottom deck
      if (
        (card.id.startsWith('keter-semias') || card.name === 'แดรกวิซาร์ด, เซมิอัส') &&
        getGenerationBreakCount(player) >= 1 &&
        player.vanguard &&
        isLuardName(player.vanguard.card) &&
        player.deck.length > 0
      ) {
        if (playerId === 'bot-player') {
          const top2 = player.deck.splice(0, Math.min(2, player.deck.length));
          const uCands = top2
            .map((c, idx) => ({ c, idx }))
            .filter(({ c }) => !c.cardType.includes('ORDER') && c.cardType !== 'CREST' && c.cardType !== 'G_UNIT' && c.grade <= (player.vanguard?.card.grade || 0))
            .sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
          const uIdx = uCands.length > 0 ? uCands[0].idx : -1;
          if (uIdx !== -1) {
            const candidateCard = top2[uIdx];
            const targetRc = pickSmartBotCallZone(player, candidateCard, false, {
              preferBackRow: shouldPreferBackRowForCard(candidateCard),
              protectZones: [targetZone],
              onlyOverwriteIfNeededOrUpgrade: true,
            });
            if (targetRc) {
              const called = top2.splice(uIdx, 1)[0];
              overwriteRcByAbility(nextState, playerId, targetRc, {
                instanceId: `unit-semias-${playerId}-${Date.now()}`,
                card: called,
                zone: targetRc,
                isRested: false,
                tempPower: 0,
                tempCritical: 0,
                placedThisTurn: true,
                retireEndOfTurn: true,
              });
              triggerRcCallByAbilitySkills(nextState, playerId, called, targetRc, false);
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิล [AUTO][GB1] ของ [${card.name}]: ดู 2 ใบบนสุด คอล [${called.name}] ลง ${targetRc.replace('RC_', '')} (รีไทร์จบเทิร์น) และที่เหลือวางใต้กอง!`,
                'SKILL'
              );
            }
          }
          top2.forEach((c) => putCardOnDeckBottom(player, c, nextState, playerId));
        } else {
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'SEMIAS_PLACE',
            card,
            title: `${card.name} — [AUTO][GB1] ดู 2 ใบบนสุด`,
            subtitle: 'ดู 2 ใบบนสุด คอลยูนิตไม่เกิน 1 ใบ (รีไทร์จบเทิร์น) ที่เหลือวางใต้กอง',
            meta: { zone: targetZone },
          });
        }
      }

      triggerDarkStatesRcPlaceSkills(nextState, playerId, card, targetZone, true);
      triggerStoicheiaRcPlaceSkills(nextState, playerId, card, targetZone, true);

      return nextState;
    }

    case 'PLAY_ORDER_FROM_HAND': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      const { handIndex } = action;
      if (handIndex < 0 || handIndex >= player.hand.length) return state;

      const card = player.hand[handIndex];
      if (!card) return state;
      const isOrder = card.cardType.includes('ORDER') || card.cardType === 'CREST';
      if (!isOrder) return state;

      if (card.cardType === 'BLITZ_ORDER') {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ [${card.name}] เป็นบลิทซ์ออเดอร์ (Blitz Order) สามารถเล่นได้เฉพาะใน Guard Step เมื่อถูกโจมตีเท่านั้น!`,
          'SKILL'
        );
        return state;
      }

      // Iron Rule: 1 Order per turn from hand (shared across Normal Order and Set Order)
      if (card.cardType !== 'CREST' && (player.playedNormalOrderThisTurn || player.hasPlayedSetOrderThisTurn)) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ กฎเหล็กการเล่น Order: คุณสามารถเล่น Order จากบนมือได้เพียงเทิร์นละ 1 ใบเท่านั้น (รวม Normal Order และ Set Order)!`,
          'SKILL'
        );
        return state;
      }

      if (player.vanguard && card.grade > player.vanguard.card.grade) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ ไม่สามารถเล่น Order ${card.name} (G${card.grade}) ได้เนื่องจากเกรดสูงกว่าแวนการ์ด (G${player.vanguard.card.grade})!`,
          'SKILL'
        );
        return state;
      }

      if (card.cardType === 'SET_ORDER') {
        // Cannot play Yayoi Sho, Satsuki Sho, or Hopeful Stakes from hand
        if (
          card.id.startsWith('order-hopeful-stakes') ||
          card.id.startsWith('order-yayoi-sho') ||
          card.id.startsWith('order-satsuki-sho') ||
          card.name.includes('Hopeful Stakes') ||
          card.name.includes('โฮปฟูล') ||
          card.name.includes('Yayoi Sho') ||
          card.name.includes('Satsuki Sho')
        ) {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `❌ การ์ด [${card.name}] มีความสามารถ CONT: ไม่สามารถเล่นการ์ดนี้จากบนมือได้ (ต้องนำเข้าออเดอร์โซนด้วยความสามารถการ์ดเท่านั้น)!`,
            'SKILL'
          );
          return state;
        }

        // Check if Tachyon Sugar requires Tachyon Vanguard
        if (card.id === 'order-tachyon-sugar' || card.name.includes('นํ้าตาลจะช่วยเพิ่มความเร็ว')) {
          const vgHasTachyon = player.vanguard && (player.vanguard.card.name.includes('ทาคิออน') || player.vanguard.card.name.toLowerCase().includes('tachyon'));
          if (!vgHasTachyon) {
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `❌ สามารถเล่น [${card.name}] ได้เฉพาะเมื่อแวนการ์ดของคุณมี "ทาคิออน" ในชื่อการ์ดเท่านั้น!`,
              'SKILL'
            );
            return state;
          }
        }

        // Check Ruined Pinnacle orders require Valstrax Vanguard
        if (isRuinedPinnacleG3(card) || isRuinedPinnacleG2(card)) {
          const vgHasValstrax = player.vanguard && isValstraxName(player.vanguard.card);
          if (!vgHasValstrax) {
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `❌ สามารถเล่น [${card.name}] ได้เฉพาะเมื่อแวนการ์ดของคุณมี "วัลสแตรกซ์" ในชื่อการ์ดเท่านั้น!`,
              'SKILL'
            );
            return state;
          }
        }

        player.hasPlayedSetOrderThisTurn = true;
      }

      // Validate Normal Order card-specific requirements BEFORE consuming card from hand or flagging play
      if (card.id.startsWith('bg-order-eternal-sun') || card.name === 'มหาสุริยันประสานดารานิรันดร์') {
        if (!hasCyberEndCrest(player)) {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `❌ ต้องมีเครสต์ "ไซเบอร์ เอนด์ ดราก้อน" จึงจะสามารถใช้งาน [${card.name}] ได้!`,
            'SKILL'
          );
          return state;
        }
        if (!canPayCbWithDiscount(player, 1, 'OTHER')) {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `❌ ดาเมจหงายไม่เพียงพอสำหรับจ่าย [CB(1)] ของ [${card.name}]!`,
            'SKILL'
          );
          return state;
        }
        const effCbCost = getEffectiveCbCost(player, 1, 'OTHER');
        if (playerId !== 'bot-player' && !costSelection && effCbCost > 0) {
          nextState.pendingCostPrompt = buildCostPrompt(
            playerId,
            `จ่าย COST: ${card.name}`,
            `เลือกการ์ดหงายใน Damage Zone จำนวน ${effCbCost} ใบเพื่อจ่าย Counter Blast (${effCbCost})`,
            [{ kind: 'CB', count: effCbCost, label: `Counter Blast (${effCbCost})` }],
            action,
            true
          );
          return nextState;
        }
      }

      if (card.id.startsWith('ds-order-celesphere') || card.name === 'อัลมาเจสต์•เซเลสสเฟียร์') {
        if (!player.vanguard || !isAstroeaName(player.vanguard.card)) {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `❌ ไม่สามารถเล่น [${card.name}] ได้: แวนการ์ดของคุณต้องมี "แอสโทรอา" ในชื่อการ์ด!`,
            'SKILL'
          );
          return state;
        }
      }

      if (card.id.startsWith('keter-order-primordial-wisdom') || card.name === 'ปฐมปัญญาแห่งการเปิดโลก') {
        if (!canPayCbWithDiscount(player, 1, 'OTHER')) {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `❌ ไม่สามารถเล่น [${card.name}] ได้: ต้องมี Counter Blast (1) ที่หงายหน้า!`,
            'SKILL'
          );
          return state;
        }
        const effWisdomCb = getEffectiveCbCost(player, 1, 'OTHER');
        if (playerId !== 'bot-player' && !costSelection && effWisdomCb > 0) {
          nextState.pendingCostPrompt = buildCostPrompt(
            playerId,
            `จ่าย COST: ${card.name}`,
            `เลือกการ์ดหงายใน Damage Zone ${effWisdomCb} ใบเพื่อจ่าย CB(${effWisdomCb}) แล้วจั่ว 2 ใบ`,
            [{ kind: 'CB', count: effWisdomCb, label: `Counter Blast (${effWisdomCb})` }],
            action,
            true
          );
          return nextState;
        }
      }

      player.hand.splice(handIndex, 1);

      if (card.cardType === 'CREST') {
        player.activeCrest = card;
        if (!player.activeCrests) player.activeCrests = [];
        if (!player.activeCrests.some((c) => c.id === card.id)) {
          player.activeCrests.push(card);
        }
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `📜 ติดตั้งเครสต์ ${card.name} สำเร็จ!`,
          'SKILL'
        );
      } else if (card.cardType === 'SET_ORDER') {
        player.orderZone.push(card);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `📜 ติดตั้ง ${card.name} เข้าสู่ Order Zone!`,
          'SKILL'
        );
        if (isRuinedPinnacleG2(card)) {
          maybeLogRuinedPinnacleAutoDiscount(nextState, playerId);
        }
      } else {
        player.playedNormalOrderThisTurn = true;
        // Normal Order: resolve effect
        if (card.id.startsWith('bg-order-eternal-sun') || card.name === 'มหาสุริยันประสานดารานิรันดร์') {
          if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
          player.drop.push(card);
          const vgGrade = player.vanguard?.card.grade || 0;
          const isEligibleCyberCall = (c: Card) =>
            c.cardType === 'NORMAL_UNIT' && isCyberDragonName(c) && c.grade <= vgGrade;
          const bindCandidates = (player.bindZone || []).filter(isEligibleCyberCall);
          const dropCandidates = player.drop.filter(isEligibleCyberCall);

          if (playerId === 'bot-player') {
            let called: Card | null = null;
            if (dropCandidates.length > 0) {
              const idx = player.drop.findIndex(isEligibleCyberCall);
              if (idx !== -1) called = player.drop.splice(idx, 1)[0];
            } else if (bindCandidates.length > 0) {
              const idx = player.bindZone.findIndex(isEligibleCyberCall);
              if (idx !== -1) called = player.bindZone.splice(idx, 1)[0];
            }
            if (called) {
              const emptyRc = pickSmartBotCallZone(player, called, false, { preferBackRow: shouldPreferBackRowForCard(called) }) || 'RC_FRONT_LEFT';
              overwriteRcByAbility(nextState, playerId, emptyRc, {
                instanceId: `unit-order-${playerId}-${Date.now()}`,
                card: called,
                zone: emptyRc,
                isRested: false,
                tempPower: 0,
                tempCritical: 0,
              });
              triggerRcCallByAbilitySkills(nextState, playerId, called, emptyRc, false);
            }
            if (player.vanguard) player.vanguard.tempPower += 5000;
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `📜 เล่น Order [${card.name}]: จ่าย [CB(1)]${called ? ` คอล [${called.name}] ลง RC` : ''} และแวนการ์ดได้รับ [Power]+5,000 จนจบเทิร์น!`,
              'SKILL'
            );
            return nextState;
          }

          if (bindCandidates.length > 0 || dropCandidates.length > 0) {
            nextState.pendingEternalSunOrder = { playerId };
          } else {
            if (player.vanguard) player.vanguard.tempPower += 5000;
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `📜 เล่น Order [${card.name}]: จ่าย [CB(1)] ไม่มียูนิตเป้าหมาย ➔ แวนการ์ดได้รับ [Power]+5,000 จนจบเทิร์น!`,
              'SKILL'
            );
          }
          return nextState;
        }

        if (card.id.startsWith('order-forbidoll-surrogate') || card.name.includes('ฟอร์บิดดอล')) {
          player.drop.push(card);
          const isG3OrG4Unit = (c: Card) =>
            !c.cardType.includes('ORDER') &&
            c.cardType !== 'CREST' &&
            (c.grade === 3 || c.grade === 4);

          if (playerId === 'bot-player') {
            const candidates: { source: 'DECK' | 'DROP'; index: number; card: Card }[] = [
              ...player.drop
                .map((c, index) => ({ source: 'DROP' as const, index, card: c }))
                .filter((x) => isG3OrG4Unit(x.card)),
              ...player.deck
                .map((c, index) => ({ source: 'DECK' as const, index, card: c }))
                .filter((x) => isG3OrG4Unit(x.card)),
            ];
            const pickedItems: { source: 'DECK' | 'DROP'; index: number; card: Card }[] = [];
            const seenNames = new Set<string>();
            for (const item of candidates) {
              if (pickedItems.length >= 2) break;
              if (seenNames.has(item.card.name)) continue;
              seenNames.add(item.card.name);
              pickedItems.push(item);
            }
            const deckIndices = pickedItems.filter((p) => p.source === 'DECK').map((p) => p.index).sort((a, b) => b - a);
            const dropIndices = pickedItems.filter((p) => p.source === 'DROP').map((p) => p.index).sort((a, b) => b - a);
            const resolvedCards: { card: Card; source: 'DECK' | 'DROP' }[] = [];
            deckIndices.forEach((idx) => resolvedCards.push({ card: player.deck.splice(idx, 1)[0], source: 'DECK' }));
            dropIndices.forEach((idx) => resolvedCards.push({ card: player.drop.splice(idx, 1)[0], source: 'DROP' }));

            const calledNames: string[] = [];
            const handNames: string[] = [];
            const addedHandCards: Card[] = [];
            resolvedCards.forEach(({ card: picked, source }) => {
              if (picked.grade === 3) {
                const emptyRc = pickSmartBotCallZone(player, picked, false, { preferBackRow: false }) || 'RC_FRONT_LEFT';
                overwriteRcByAbility(nextState, playerId, emptyRc, {
                  instanceId: `unit-forbidoll-${playerId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  card: picked,
                  zone: emptyRc,
                  isRested: false,
                  tempPower: 0,
                  tempCritical: 0,
                });
                calledNames.push(picked.name);
                triggerRcCallByAbilitySkills(nextState, playerId, picked, emptyRc, false);
              } else if (picked.grade === 4) {
                player.hand.push(picked);
                handNames.push(picked.name);
                addedHandCards.push(picked);
                recordExplicitHandGain(nextState, playerId, picked, source, true);
              }
            });
            if (addedHandCards.length > 0) {
              emitHandReveal(nextState, playerId, addedHandCards, null);
            }
            const didSearchDeck = deckIndices.length > 0;
            if (didSearchDeck) {
              shufflePlayerDeck(nextState, playerId);
            }
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `📜 เล่น Regalis Piece [${card.name}]:${calledNames.length ? ` คอล [${calledNames.join(', ')}] ลง RC` : ''}${handNames.length ? ` นำ [${handNames.join(', ')}] ขึ้นมือ` : ''}${calledNames.length === 0 && handNames.length === 0 ? ' ไม่เลือกการ์ดเป้าหมาย' : ''}${didSearchDeck ? ' และสับกองการ์ด!' : '!'}`,
              'SKILL'
            );
            return nextState;
          }

          const hasDeckTarget = player.deck.some(isG3OrG4Unit);
          const hasDropTarget = player.drop.some(isG3OrG4Unit);
          if (hasDeckTarget || hasDropTarget) {
            nextState.pendingForbidollSurrogate = { playerId };
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `📜 เล่น Regalis Piece [${card.name}]: เลือกการ์ดยูนิตเกรด 3 หรือเกรด 4 ชื่อแตกต่างกันรวมไม่เกิน 2 ใบจากกองการ์ดหรือดรอปโซน!`,
              'SKILL'
            );
          } else {
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `📜 เล่น Regalis Piece [${card.name}]: ไม่พบยูนิตเกรด 3 หรือเกรด 4 ในกองการ์ดหรือดรอปโซน`,
              'SKILL'
            );
          }
          return nextState;
        }

        // Mask of Hydragrum (order-mask-of-hydragrum): Look top 5, add <=1 "พฤกษามังกร" or "มาสก์ส" unit to hand, shuffle
        if (isMaskOfHydragrum(card)) {
          player.drop.push(card);
          const topCount = Math.min(5, player.deck.length);
          const top5 = player.deck.splice(0, topCount);
          if (top5.length === 0) {
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `📜 เล่น Order [${card.name}]: กองการ์ดว่างเปล่า`,
              'SKILL'
            );
            return nextState;
          }
          if (playerId === 'bot-player') {
            const matchIdx = top5.findIndex(
              (c) => !c.cardType.includes('ORDER') && c.cardType !== 'MARKER' && (isDragontreeName(c) || isMasquesName(c))
            );
            if (matchIdx !== -1) {
              const picked = top5.splice(matchIdx, 1)[0];
              player.hand.push(picked);
              emitHandReveal(nextState, playerId, [picked], 'DECK');
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `📜 เล่น Order [${card.name}]: ดู ${topCount} ใบบนสุด ➔ แสดงและนำ [${picked.name}] ขึ้นมือ แล้วสับกองการ์ด!`,
                'SKILL'
              );
            } else {
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `📜 เล่น Order [${card.name}]: ดู ${topCount} ใบบนสุด ไม่พบการ์ดเป้าหมาย สับกองการ์ด`,
                'SKILL'
              );
            }
            player.deck.push(...top5);
            shufflePlayerDeck(nextState, playerId);
            return nextState;
          }
          nextState.pendingDarkStatesSkill = {
            playerId,
            kind: 'MASK_HYDRAGRUM_ORDER',
            orderCard: card,
            top5Cards: top5,
          };
          return nextState;
        }

        // Almajest Celesphere (ds-order-celesphere): Only playable if VG has "แอสโทรอา".
        // CC(1), choose <=3 Trigger Units from Drop -> Soul; if Astroea removed from game this turn, VG +1 Critical EOT
        if (card.id.startsWith('ds-order-celesphere') || card.name === 'อัลมาเจสต์•เซเลสสเฟียร์') {
          player.drop.push(card);
          const hasFaceDownDmg = player.damage.some((d) => !d.isFaceUp);
          const hasDropTriggers = player.drop.some((c) => isTriggerCard(c));
          if (playerId === 'bot-player') {
            const ccCards = applyCounterCharge(player, 1);
            const moved: string[] = [];
            for (let k = 0; k < 3; k++) {
              const critIdx = player.drop.findIndex((c) => c.triggerType === 'CRITICAL');
              const trigIdx = critIdx !== -1 ? critIdx : player.drop.findIndex((c) => isTriggerCard(c));
              if (trigIdx === -1) break;
              const picked = player.drop.splice(trigIdx, 1)[0];
              player.soul.push(picked);
              moved.push(picked.name);
            }
            let critMsg = '';
            if (player.astroeaRemovedThisTurn && player.vanguard) {
              player.vanguard.tempCritical += 1;
              critMsg = ' และแวนการ์ดได้รับ [Critical]+1 จนจบเทิร์น!';
            }
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `📜 เล่น Order [${card.name}]:${ccCards.length > 0 ? ' [C-Charge(1)],' : ''} นำทริกเกอร์ [${moved.join(', ') || '-'}] จากดรอปเข้าโซล${critMsg}`,
              'SKILL'
            );
            return nextState;
          }
          if (!hasFaceDownDmg && !hasDropTriggers) {
            let critMsg = '';
            if (player.astroeaRemovedThisTurn && player.vanguard) {
              player.vanguard.tempCritical += 1;
              critMsg = ' และแวนการ์ดได้รับ [Critical]+1 จนจบเทิร์น!';
            }
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `📜 เล่น Order [${card.name}]: ไม่มีดาเมจคว่ำหรือทริกเกอร์ในดรอป${critMsg}`,
              'SKILL'
            );
            return nextState;
          }
          nextState.pendingDarkStatesSkill = {
            playerId,
            kind: 'CELESPHERE_ORDER',
            orderCard: card,
          };
          return nextState;
        }

        // Bud Blessing (sto-order-bud-blessing): Normal Order: All your units with base Power <= 5000 get +10000 Power & "AUTO[R]: On hit, may return to hand" until EOT
        if (card.id.startsWith('sto-order-bud-blessing') || card.name === 'คำอวยพรแก่เหล่าดอกตูม') {
          player.drop.push(card);
          let buffedCount = 0;
          if (player.vanguard && player.vanguard.card.power <= 5000) {
            player.vanguard.tempPower += 10000;
            player.vanguard.grantedBudBlessingUntilEot = true;
            buffedCount++;
          }
          (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).forEach((z) => {
            const u = player.rearguards[z as keyof typeof player.rearguards];
            if (u && u.card.power <= 5000) {
              u.tempPower += 10000;
              u.grantedBudBlessingUntilEot = true;
              buffedCount++;
            }
          });
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🌱 เล่น Order [${card.name}]: ยูนิตที่มี Power พื้นฐาน 5,000 หรือต่ำกว่า (${buffedCount} ใบ) ได้รับ [Power]+10,000 และสกิล "เมื่อโจมตีฮิท นำกลับขึ้นมือ" จนจบเทิร์น!`,
            'SKILL'
          );
          return nextState;
        }

        // Mystiark Habitat (sto-order-mystiark-habitat): Normal Order: Look top 7, call <=1 unit (or Mystiark Habitat -> Hand) with grade <= VG grade to RC, shuffle
        if (isMystiarkHabitat(card)) {
          player.drop.push(card);
          const topCount = Math.min(7, player.deck.length);
          const top7 = player.deck.splice(0, topCount);
          if (top7.length === 0) {
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `🌿 เล่น Order [${card.name}]: กองการ์ดว่างเปล่า`,
              'SKILL'
            );
            return nextState;
          }
          const vgGrade = player.vanguard?.card.grade ?? 0;
          if (playerId === 'bot-player') {
            const eligible = top7
              .map((c, idx) => ({ c, idx }))
              .filter(
                ({ c }) =>
                  c.grade <= vgGrade &&
                  (isMystiarkHabitat(c) ||
                    (!c.cardType.includes('ORDER') && c.cardType !== 'CREST' && c.cardType !== 'G_UNIT' && c.cardType !== 'MARKER'))
              );
            if (eligible.length > 0) {
              eligible.sort((a, b) => {
                const sa = isMystiarkHabitat(a.c) ? 60 : scoreBotCalledUnit(a.c, false);
                const sb = isMystiarkHabitat(b.c) ? 60 : scoreBotCalledUnit(b.c, false);
                return sb - sa;
              });
              const pick = eligible[0];
              const chosen = top7.splice(pick.idx, 1)[0];
              if (isMystiarkHabitat(chosen)) {
                player.hand.push(chosen);
                emitHandReveal(nextState, playerId, [chosen], 'DECK');
                nextState.logs = logEvent(
                  nextState.logs,
                  playerId,
                  player.name,
                  `🌿 เล่น Order [${card.name}]: ดู ${topCount} ใบบนสุด ➔ เลือก [${chosen.name}] (CONT: นำขึ้นมือแทน) และสับกองการ์ด!`,
                  'SKILL'
                );
              } else {
                const targetRc = pickSmartBotCallZone(player, chosen, false, {
                  preferBackRow: shouldPreferBackRowForCard(chosen),
                  onlyOverwriteIfNeededOrUpgrade: true,
                }) || 'RC_BACK_CENTER';
                overwriteRcByAbility(nextState, playerId, targetRc, {
                  instanceId: `unit-mystiark-${playerId}-${Date.now()}`,
                  card: chosen,
                  zone: targetRc,
                  isRested: false,
                  tempPower: 0,
                  tempCritical: 0,
                  placedThisTurn: true,
                });
                triggerRcCallByAbilitySkills(nextState, playerId, chosen, targetRc, false);
                nextState.logs = logEvent(
                  nextState.logs,
                  playerId,
                  player.name,
                  `🌿 เล่น Order [${card.name}]: ดู ${topCount} ใบบนสุด ➔ คอล [${chosen.name}] ลง ${targetRc.replace('RC_', '')} และสับกองการ์ด!`,
                  'CALL'
                );
              }
            } else {
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `🌿 เล่น Order [${card.name}]: ดู ${topCount} ใบบนสุด ไม่พบเป้าหมายที่คอลได้ สับกองการ์ด!`,
                'SKILL'
              );
            }
            player.deck.push(...top7);
            shufflePlayerDeck(nextState, playerId);
            return nextState;
          }
          nextState.pendingStoicheiaSkill = {
            playerId,
            kind: 'MYSTIARK_HABITAT_ORDER',
            orderCard: card,
            topCards: top7,
          };
          return nextState;
        }

        // Cage of Wicked Stars (ds-order-grudge-cage): SC(1), choose <=1 G3- card from Soul -> call RC (+5000 Power EOT)
        if (card.id.startsWith('ds-order-grudge-cage') || card.name === 'กรงแห่งดาวชั่วร้าย') {
          player.drop.push(card);
          if (playerId === 'bot-player') {
            let scName = '';
            if (player.deck.length > 0) {
              const sc = player.deck.shift()!;
              player.soul.push(sc);
              pushVisualEvent(nextState, 'SC_REVEAL', playerId, [sc]);
              scName = sc.name;
            }
            const maxCallGrade = Math.min(3, player.vanguard?.card.grade ?? 3);
            const eligibleSoul = player.soul
              .map((c, idx) => ({ c, idx }))
              .filter(
                ({ c }) =>
                  !c.cardType.includes('ORDER') &&
                  c.cardType !== 'CREST' &&
                  c.cardType !== 'G_UNIT' &&
                  c.cardType !== 'MARKER' &&
                  c.grade <= maxCallGrade
              );
            let callLog = '';
            if (eligibleSoul.length > 0) {
              eligibleSoul.sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
              const pick = eligibleSoul[0];
              const targetRc = pickSmartBotCallZone(player, pick.c, false, {
                preferBackRow: shouldPreferBackRowForCard(pick.c),
                onlyOverwriteIfNeededOrUpgrade: true,
              });
              if (targetRc) {
                const called = player.soul.splice(pick.idx, 1)[0];
                overwriteRcByAbility(nextState, playerId, targetRc, {
                  instanceId: `unit-grudge-${playerId}-${Date.now()}`,
                  card: called,
                  zone: targetRc,
                  isRested: false,
                  tempPower: 5000,
                  tempCritical: 0,
                  placedThisTurn: true,
                });
                triggerRcCallByAbilitySkills(nextState, playerId, called, targetRc, false);
                callLog = ` คอล [${called.name}] จากโซลลง ${targetRc.replace('RC_', '')} (+5,000 Power)!`;
              }
            }
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `📜 เล่น Order [${card.name}]: [S-Charge(1)]${scName ? ` (${scName})` : ''}${callLog || ' เสร็จสิ้น!'}`,
              'SKILL'
            );
            return nextState;
          }
          startSoulChargeSequence(nextState, playerId, 1, 'GRUDGE_CAGE', { orderCard: card });
          return nextState;
        }

        // Primordial Wisdom of World Opening (keter-order-primordial-wisdom): COST[CB(1)] Draw 2 -> choose 2 from hand (if <= VG grade call RC, else discard)
        if (card.id.startsWith('keter-order-primordial-wisdom') || card.name === 'ปฐมปัญญาแห่งการเปิดโลก') {
          if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) {
            return state;
          }
          player.drop.push(card);
          drawCardsFromDeckToHand(nextState, playerId, 2);

          if (playerId === 'bot-player') {
            const vgGrade = player.vanguard?.card.grade || 0;
            const pickCount = Math.min(2, player.hand.length);
            const g3LuardCount = player.hand.filter((c) => c.grade === 3 && isLuardName(c)).length;
            const sortedIndices = player.hand
              .map((hc, idx) => ({ hc, idx }))
              .sort((a, b) => {
                const scoreWisdomPick = (hc: Card) => {
                  if (isSentinelCard(hc)) return -200;
                  if (hc.triggerType === 'OVER') return -180;
                  if (hc.grade === 3 && isLuardName(hc) && hasLuardCrest(player)) {
                    return g3LuardCount <= 1 ? -160 : -110;
                  }
                  if (hc.triggerType === 'HEAL') return -120;
                  if (hc.triggerType === 'CRITICAL' || hc.triggerType === 'FRONT') return -90;
                  if (hc.id.startsWith('keter-solemnize-dragon')) return -40;
                  if (!hc.cardType.includes('ORDER') && hc.cardType !== 'CREST' && hc.cardType !== 'G_UNIT' && hc.grade <= vgGrade) {
                    return 40 + scoreBotCalledUnit(hc, false) * 0.25;
                  }
                  if (hc.cardType.includes('ORDER') && hc.grade > vgGrade) return 20;
                  return -15;
                };
                return scoreWisdomPick(b.hc) - scoreWisdomPick(a.hc);
              })
              .slice(0, pickCount)
              .map((x) => x.idx)
              .sort((a, b) => b - a);
            const pickedCards: Card[] = sortedIndices.map((idx) => player.hand.splice(idx, 1)[0]);
            const logParts: string[] = [];
            pickedCards.forEach((pc) => {
              if (
                !pc.cardType.includes('ORDER') &&
                pc.cardType !== 'CREST' &&
                pc.cardType !== 'G_UNIT' &&
                pc.grade <= vgGrade &&
                !(pc.grade === 3 && isLuardName(pc) && hasLuardCrest(player))
              ) {
                const emptyRc =
                  pickSmartBotCallZone(player, pc, false, {
                    preferBackRow: shouldPreferBackRowForCard(pc),
                    onlyOverwriteIfNeededOrUpgrade: true,
                  }) || 'RC_BACK_CENTER';
                overwriteRcByAbility(nextState, playerId, emptyRc, {
                  instanceId: `unit-wisdom-${playerId}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                  card: pc,
                  zone: emptyRc,
                  isRested: false,
                  tempPower: 0,
                  tempCritical: 0,
                  placedThisTurn: true,
                });
                triggerRcCallByAbilitySkills(nextState, playerId, pc, emptyRc, false);
                logParts.push(`คอล [${pc.name}] ลง ${emptyRc.replace('RC_', '')}`);
              } else {
                player.drop.push(pc);
                logParts.push(`ทิ้ง [${pc.name}]`);
              }
            });
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `📜 เล่น Order [${card.name}]: จ่าย [CB(1)] จั่ว 2 ใบ ➔ ${logParts.join(', ')}!`,
              'SKILL'
            );
          } else {
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `📜 เล่น Order [${card.name}]: จ่าย [CB(1)] จั่วการ์ด 2 ใบ! เลือกการ์ดบนมือ 2 ใบเพื่อคอลลง (RC) หรือทิ้ง`,
              'SKILL'
            );
            if (player.hand.length > 0) {
              nextState.pendingPrimordialWisdom = { playerId };
            }
          }
          return nextState;
        }

        if (card.id === 'order-research-plan') {
          const top5 = player.deck.splice(0, Math.min(5, player.deck.length));
          const umaCardIdx = top5.findIndex((c) => c.race.includes('สาวม้า') || c.name.includes('ทาคิออน') || c.name.includes('Uma'));
          if (umaCardIdx !== -1) {
            const added = top5.splice(umaCardIdx, 1)[0];
            player.hand.push(added);
            emitHandReveal(nextState, playerId, [added], 'DECK');
            player.deck.push(...top5);
            shufflePlayerDeck(nextState, playerId);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `📜 เล่น Order: ${card.name}! ค้นหา ${added.name} ขึ้นมือ และสับกองการ์ด`,
              'SKILL'
            );
          } else {
            player.deck.push(...top5);
            shufflePlayerDeck(nextState, playerId);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `📜 เล่น Order: ${card.name}! ไม่พบการ์ดเป้าหมาย สับการ์ด 5 ใบคืนกอง`,
              'SKILL'
            );
          }
        }
        player.drop.push(card);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `📜 เล่น Normal Order: ${card.name} สำเร็จและส่งลง Drop Zone!`,
          'SKILL'
        );
      }

      return nextState;
    }

    case 'CALL_FROM_DROP': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      const { dropIndex, targetZone } = action;
      if (targetZone === 'VC') return state;
      if (dropIndex < 0 || dropIndex >= player.drop.length) return state;

      const card = player.drop[dropIndex];
      if (player.vanguard && card.grade > player.vanguard.card.grade) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ ไม่สามารถคอล ${card.name} จากดรอปได้เนื่องจากเกรดเกินแวนการ์ด!`,
          'CALL'
        );
        return state;
      }

      player.drop.splice(dropIndex, 1);
      const currentUnit = player.rearguards[targetZone as keyof typeof player.rearguards];
      if (currentUnit) {
        player.drop.push(currentUnit.card);
        if (currentUnit.originalDressUnits) player.drop.push(...currentUnit.originalDressUnits);
        else if (currentUnit.originalDressUnit) player.drop.push(currentUnit.originalDressUnit);
        triggerLeaveRcCyberDraw(nextState, playerId, currentUnit);
        triggerLuminosityRetire(nextState, playerId, currentUnit);
      }

      const dropUnit: FieldUnit = {
        instanceId: `unit-drop-${playerId}-${Date.now()}`,
        card,
        zone: targetZone,
        isRested: false,
        tempPower: 0,
        tempCritical: 0,
      };
      cancelActiveAttackIfOverCalled(nextState, playerId, targetZone, dropUnit.instanceId);
      player.rearguards[targetZone as keyof typeof player.rearguards] = dropUnit;

      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ ใช้สกิลคอล ${card.name} (G${card.grade}) จาก Drop Zone ลง ${targetZone.replace('RC_', '')}!`,
        'CALL'
      );
      return nextState;
    }

    case 'OVERDRESS_CALL': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      const { handIndex, targetZone, payArcsCost } = action;
      if (targetZone === 'VC') return state;
      if (handIndex < 0 || handIndex >= player.hand.length) return state;

      const candidateCard = player.hand[handIndex];
      const existingUnit = player.rearguards[targetZone as keyof typeof player.rearguards];
      if (!existingUnit) return state;

      const isArcs = candidateCard.id === 'de-009' || candidateCard.name.includes('อารุคซ์') || candidateCard.name.includes('Arcs');
      if (isArcs && payArcsCost === true && playerId !== 'bot-player' && !costSelection && player.damage.some((d) => d.isFaceUp)) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'จ่าย COST: เวลรีนา•อารุคซ์',
          'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย CB(1) (จั่ว 2 ใบ & +5,000 Power)',
          [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }],
          action,
          true
        );
        return nextState;
      }

      const card = player.hand.splice(handIndex, 1)[0];

      // Collect all stacked original dress units
      const stackedDresses: Card[] = [];
      if (existingUnit.originalDressUnits && existingUnit.originalDressUnits.length > 0) {
        stackedDresses.push(...existingUnit.originalDressUnits);
      } else if (existingUnit.originalDressUnit) {
        stackedDresses.push(existingUnit.originalDressUnit);
      }
      stackedDresses.push(existingUnit.card);

      // Check Esperaridea (de-013): AUTO[RC] On overDress: attach Trickstar and ALL cards with overDress from Drop Zone
      const isEsperaridea = card.id === 'de-013' || card.name.includes('เอสเพรัลอีเดีย') || card.name.includes('Esperaridea');
      if (isEsperaridea) {
        const fromDrop = player.drop.filter((c) => c.id === 'de-005' || c.name.includes('ทริกสตาร์') || c.canOverDress || c.skillText.includes('overDress'));
        if (fromDrop.length > 0) {
          player.drop = player.drop.filter((c) => !fromDrop.includes(c));
          stackedDresses.push(...fromDrop);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิลของ [${card.name}]: ดึงดูดการ์ด <overDress> และทริกสตาร์ทั้งหมด (${fromDrop.length} ใบ) จาก Drop Zone มาเป็นเดรสตั้งต้นใต้การ์ดนี้!`,
            'SKILL'
          );
        }
      }

      // Rule: OverDress does NOT automatically add Trickstar's or dress units' power
      // Base power is just the card's printed power!
      let extraPower = 0;

      // Check "เวลรีนา•อารุคซ์" (Vairina Arcs) skill:
      // AUTO: When placed on RC in overDress state: can pay COST[CB1] (optional), draw 2 cards, and get +5000 Power until end of turn!
      let arcsCbPaid = false;
      if (isArcs) {
        if (payArcsCost === true) {
          if (payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) {
            arcsCbPaid = true;
            drawCardsFromDeckToHand(nextState, playerId, 2);
            extraPower += 5000;
          }
        } else if (payArcsCost === undefined) {
          if (playerId === 'bot-player') {
            if (payCbWithDiscount(player, 1, 'OTHER')) {
              arcsCbPaid = true;
              drawCardsFromDeckToHand(nextState, playerId, 2);
              extraPower += 5000;
            }
          } else {
            // Human player: trigger modal prompt
            if (player.damage.some((d) => d.isFaceUp)) {
              nextState.pendingArcsSkill = { playerId, zone: targetZone };
            }
          }
        }
      }

      player.rearguards[targetZone as keyof typeof player.rearguards] = {
        instanceId: `unit-od-${playerId}-${Date.now()}`,
        card,
        zone: targetZone,
        isRested: false,
        tempPower: extraPower,
        tempCritical: 0,
        isOverDressed: true,
        originalDressUnit: stackedDresses[0],
        originalDressUnits: stackedDresses,
      };

      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `🔥 <overDress> สำเร็จ! คอล ${card.name} ทับ ${existingUnit.card.name} (มีเดรสตั้งต้นสะสม ${stackedDresses.length} ใบใต้การ์ดนี้)`,
        'SKILL'
      );

      if (isArcs && arcsCbPaid) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `⚡ สกิล [AUTO] ของ ${card.name}: จ่าย [CB(1)] ➔ จั่วการ์ด 2 ใบ และได้รับ [Power]+5000 จนจบเทิร์น!`,
          'SKILL'
        );
      }

      return nextState;
    }

    case 'MOVE_REARGUARD': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      const { fromZone, toZone } = action;
      if (fromZone === 'VC' || toZone === 'VC') return state;

      // STRICT COLUMN CHECK:
      // Can only switch between Front-Left <-> Back-Left OR Front-Right <-> Back-Right
      const isLeftColumn = (fromZone === 'RC_FRONT_LEFT' && toZone === 'RC_BACK_LEFT') || (fromZone === 'RC_BACK_LEFT' && toZone === 'RC_FRONT_LEFT');
      const isRightColumn = (fromZone === 'RC_FRONT_RIGHT' && toZone === 'RC_BACK_RIGHT') || (fromZone === 'RC_BACK_RIGHT' && toZone === 'RC_FRONT_RIGHT');

      if (!isLeftColumn && !isRightColumn) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ ตามกฎแวนการ์ด สามารถสลับได้เฉพาะแถวบน-ล่างในคอลัมน์เดียวกันเท่านั้น (ซ้ายบน ↔ ซ้ายล่าง หรือ ขวาบน ↔ ขวาล่าง)`,
          'CALL'
        );
        return nextState;
      }

      const unitA = player.rearguards[fromZone as keyof typeof player.rearguards];
      const unitB = player.rearguards[toZone as keyof typeof player.rearguards];

      if (unitA) unitA.zone = toZone;
      if (unitB) unitB.zone = fromZone;

      player.rearguards[fromZone as keyof typeof player.rearguards] = unitB;
      player.rearguards[toZone as keyof typeof player.rearguards] = unitA;

      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `⇅ สลับตำแหน่งยูนิตระหว่าง ${fromZone.replace('RC_', '')} ↔ ${toZone.replace('RC_', '')} ในคอลัมน์เดียวกัน`,
        'CALL'
      );
      return nextState;
    }

    case 'RETIRE_REARGUARD': {
      const { zone } = action;
      if (zone === 'VC') return state;
      const unit = player.rearguards[zone as keyof typeof player.rearguards];
      if (!unit) return state;

      player.drop.push(unit.card);
      if (unit.originalDressUnit) {
        player.drop.push(unit.originalDressUnit);
      }
      player.rearguards[zone as keyof typeof player.rearguards] = null;

      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `Retired ${unit.card.name} from ${zone.replace('RC_', '')}.`,
        'CALL'
      );
      triggerLuminosityRetire(nextState, playerId, unit);
      return nextState;
    }

    case 'SOUL_CHARGE': {
      startSoulChargeSequence(nextState, playerId, action.count, 'MANUAL');
      return nextState;
    }

    case 'SOUL_BLAST': {
      const { soulIndices } = action;
      const blasted: Card[] = [];
      const newSoul: Card[] = [];

      player.soul.forEach((card, idx) => {
        if (soulIndices.includes(idx)) {
          blasted.push(card);
        } else {
          newSoul.push(card);
        }
      });

      player.soul = newSoul;
      blasted.forEach((c) => discardSoulBlastedCard(player, c));

      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `[Soul Blast ${blasted.length}]: Sent ${blasted.map((c) => c.name).join(', ')} to drop.`,
        'SKILL'
      );
      return nextState;
    }

    case 'TOGGLE_COUNTER_BLAST': {
      const { damageIndex } = action;
      if (damageIndex >= 0 && damageIndex < player.damage.length) {
        player.damage[damageIndex].isFaceUp = !player.damage[damageIndex].isFaceUp;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `Toggled damage #${damageIndex + 1} (${player.damage[damageIndex].isFaceUp ? 'Counter Charged Face-Up' : 'Counter Blasted Face-Down'}).`,
          'SKILL'
        );
      }
      return nextState;
    }

    case 'START_ATTACK': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'BATTLE') return state;

      // First player cannot attack on Turn 1 (except in Sandbox Card Test Mode)
      if (!nextState.isTestMode && nextState.currentTurn === 1 && nextState.firstPlayerId === playerId) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ ผู้เล่นที่เริ่มก่อนไม่สามารถสั่งโจมตีได้ในเทิร์นแรก! (First player cannot attack on turn 1)`,
          'ATTACK'
        );
        return nextState;
      }

      const { attackerZone, targetZone, boostZone, payNirvanaCb1 } = action;

      // Find attacker
      const attackerUnit = attackerZone === 'VC' ? player.vanguard : player.rearguards[attackerZone as keyof typeof player.rearguards];
      if (!attackerUnit || attackerUnit.isRested) return state;

      // Find target
      const targetUnit = targetZone === 'VC' ? opponent.vanguard : opponent.rearguards[targetZone as keyof typeof opponent.rearguards];
      if (!targetUnit) return state;

      // Enforce back-row attack prohibition unless attacker explicitly has a back-row attack skill
      if (!canAttackerTargetZone(attackerUnit, targetZone)) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ [${attackerUnit.card.name}] ไม่สามารถโจมตียูนิทแถวหลัง (${targetZone.replace('RC_', '')}) ได้ (ต้องโจมตีเฉพาะแถวหน้าเท่านั้น)!`,
          'ATTACK'
        );
        return nextState;
      }

      // Pre-cost prompt check BEFORE resting attacker
      const isNirvanaAtk = attackerZone === 'VC' && (attackerUnit.card.name.includes('เนอร์วานา') || attackerUnit.card.name.includes('Nirvana'));
      const isExpectorAtk = (attackerUnit.card.id === 'de-008' || attackerUnit.card.name.includes('เอ็กซ์เปคเตอร์') || attackerUnit.card.name.includes('Expector')) && attackerUnit.isOverDressed;
      const oppVgGradeForPreCost = opponent.vanguard?.card.grade || 0;
      const needsNirvanaCb = Boolean(payNirvanaCb1 && isNirvanaAtk && player.damage.some((d) => d.isFaceUp));
      const needsExpectaCb = Boolean(action.payExpectaCb1 && isExpectorAtk && targetZone === 'VC' && oppVgGradeForPreCost >= 3 && player.damage.some((d) => d.isFaceUp));
      if (playerId !== 'bot-player' && !costSelection && (needsNirvanaCb || needsExpectaCb)) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          `จ่าย COST: ${attackerUnit.card.name}`,
          'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย Counter Blast (1)',
          [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }],
          action,
          true
        );
        return nextState;
      }

      // Defensive safeguard: flush any leftover guardianZone cards before a new attack begins
      if (player.guardianZone.length > 0) {
        player.drop.push(...player.guardianZone);
        player.guardianZone = [];
      }
      if (opponent.guardianZone.length > 0) {
        opponent.drop.push(...opponent.guardianZone);
        opponent.guardianZone = [];
      }

      attackerUnit.isRested = true;

      // 1. Nirvana AUTO skill [VC]: When attacks, COST[CB(1)], this unit and ALL units with <overDress> on field get [Power]+10,000 until end of turn!
      if (payNirvanaCb1 && attackerZone === 'VC') {
        const isNirvana = attackerUnit.card.name.includes('เนอร์วานา') || attackerUnit.card.name.includes('Nirvana');
        const chosenCbIdx = costSelection?.cbIndices?.[0];
        const payIdx = (chosenCbIdx !== undefined && chosenCbIdx >= 0 && chosenCbIdx < player.damage.length && player.damage[chosenCbIdx].isFaceUp)
          ? chosenCbIdx
          : (pickNormalFirstFaceUpDamageIndices(player, 1)[0] ?? -1);
        if (isNirvana && payIdx !== -1) {
          player.damage[payIdx].isFaceUp = false;
          attackerUnit.tempPower += 10000;
          
          // Give all units with overDress +10,000 until end of turn
          Object.values(player.rearguards).forEach((u) => {
            if (u && (u.card.canOverDress || u.isOverDressed || u.card.name.includes('เวลรีนา') || u.card.name.includes('Vairina') || u.card.skillText.includes('overDress') || u.card.skillText.includes('OverDess'))) {
              u.tempPower += 10000;
            }
          });

          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ ความสามารถ [AUTO][VC] ของ ${attackerUnit.card.name}: จ่าย [CB(1)] (คว่ำ ${player.damage[payIdx].card.name}) ➔ ยูนิตนี้และยูนิต <overDress> ทั้งหมดในสนามได้รับ [Power]+10,000 จนจบเทิร์น!`,
            'SKILL'
          );
        }
      }

      // 2. CONT skills: Rino and Reiyu attack power bonus
      const isRinoAttacker = attackerUnit.card.id === 'de-002' || attackerUnit.card.name.includes('ริโนะ') || attackerUnit.card.name.includes('Rino');
      if (isRinoAttacker) {
        attackerUnit.tempPower += 2000;
      }
      const isReiyuAttacker = attackerUnit.card.id === 'de-003' || attackerUnit.card.name.includes('เรยุ') || attackerUnit.card.name.includes('Reiyu');
      if (isReiyuAttacker) {
        attackerUnit.tempPower += 2000;
      }

      // 3. Vairina AUTO skill: OverDress unit attacks Vanguard
      // [Power]+10,000 until end of battle, then COST[SB(2)] to retire 1 opponent rear-guard
      // Strictly ONLY exact "เวลรีนา" (de-006), NOT Arcs, Valiente, or Expector!
      const isExactVairina = attackerUnit.card.id === 'de-006' || attackerUnit.card.name === 'เวลรีนา' || attackerUnit.card.name.toLowerCase() === 'vairina';
      if (isExactVairina && attackerUnit.isOverDressed && targetZone === 'VC') {
        attackerUnit.tempPower += 10000;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🔥 สกิล [AUTO][RC] ของ [${attackerUnit.card.name}]: อยู่ในสภาพ <overDress> โจมตีแวนการ์ด ได้รับ [Power]+10,000!`,
          'SKILL'
        );

        if (player.soul.length >= 2) {
          if (playerId === 'bot-player') {
            // Bot pays SB2 and retires opponent rear-guard that isn't protected Trickstar
            const targetOppZone = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_CENTER', 'RC_BACK_LEFT', 'RC_BACK_RIGHT'] as UnitZone[]).find((z) => {
              const u = opponent.rearguards[z as keyof typeof opponent.rearguards];
              return u && u.card.name !== 'ทริกสตาร์' && u.card.name !== 'Trickstar' && !isSentinelCard(u.card);
            });
            if (targetOppZone) {
              const victim = opponent.rearguards[targetOppZone as keyof typeof opponent.rearguards]!;
              player.drop.push(player.soul.pop()!);
              player.drop.push(player.soul.pop()!);
              opponent.drop.push(victim.card);
              if (victim.originalDressUnit) opponent.drop.push(victim.originalDressUnit);
              opponent.rearguards[targetOppZone as keyof typeof opponent.rearguards] = null;
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `🔥 [เวลรีนา] จ่าย [SB(2)] รีไทร์ ${victim.card.name} ของคู่แข่งลง Drop Zone!`,
                'SKILL'
              );
            }
          } else {
            // Human player: trigger retire selection
            nextState.pendingVairinaRetire = {
              attackerPlayerId: playerId,
              opponentPlayerId: opponentId,
              attackerZone,
            };
          }
        }
      }

      // 4. Vairina Valiente CONT skill: [CONT][RC]: +5000 Power per original dress unit!
      const isValiente = attackerUnit.card.id === 'de-007' || attackerUnit.card.name.includes('วาริเอนเต้') || attackerUnit.card.name.includes('Valiente');
      let valienteBonus = 0;
      if (isValiente && attackerUnit.isOverDressed) {
        const dressCount = attackerUnit.originalDressUnits?.length || (attackerUnit.originalDressUnit ? 1 : 0);
        valienteBonus = dressCount * 5000;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [CONT][RC] ของ [${attackerUnit.card.name}]: ได้รับ [Power]+${valienteBonus.toLocaleString()} (มีเดรสตั้งต้น ${dressCount} ใบ)!`,
          'SKILL'
        );
      }

      // 5. Vairina Expector CONT & AUTO skill
      const isExpector = attackerUnit.card.id === 'de-008' || attackerUnit.card.name.includes('เอ็กซ์เปคเตอร์') || attackerUnit.card.name.includes('Expector');
      let expectaBonus = 0;
      let expectaCostPaid = false;
      if (isExpector && attackerUnit.isOverDressed) {
        const dressUnits = attackerUnit.originalDressUnits || (attackerUnit.originalDressUnit ? [attackerUnit.originalDressUnit] : []);
        expectaBonus = dressUnits.reduce((sum, c) => sum + (c.power || 0), 0);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [CONT][RC] ของ [${attackerUnit.card.name}]: ได้รับ [Power]+${expectaBonus.toLocaleString()} ตามพลังพื้นฐานของเดรสตั้งต้นทั้งหมด!`,
          'SKILL'
        );

        const oppVgGrade = opponent.vanguard?.card.grade || 0;
        const canPayExpecta = (action.payExpectaCb1 || playerId === 'bot-player') && targetZone === 'VC' && oppVgGrade >= 3;
        if (canPayExpecta) {
          const chosenExpCb = costSelection?.cbIndices?.[0];
          const faceUpIdx = (chosenExpCb !== undefined && chosenExpCb >= 0 && chosenExpCb < player.damage.length && player.damage[chosenExpCb].isFaceUp)
            ? chosenExpCb
            : player.damage.findIndex((d) => d.isFaceUp);
          if (faceUpIdx !== -1) {
            player.damage[faceUpIdx].isFaceUp = false;
            attackerUnit.tempPower += 15000;
            attackerUnit.tempCritical += 1;
            expectaCostPaid = true;
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `⚡ สกิล [AUTO][RC] ของ [${attackerUnit.card.name}]: จ่าย [CB(1)] โจมตีแวนการ์ดเกรด 3+ ➔ ได้รับ [Power]+15,000 / [Critical]+1 จนจบการต่อสู้นี้!`,
              'SKILL'
            );
          }
        }
      }

      // 6. Jungle Pocket skill: AUTO[RC]: When attacks [Power]+5000 until end of turn. CONT[RC]: If order zone has 6+ Field/Research orders and VG has Tachyon, [Critical]+1 during this battle only!
      let junglePocketBattleCrit = 0;
      if (attackerUnit.card.id === 'jungle-pocket' || attackerUnit.card.name.includes('จังเกิล พ็อกเก็จ')) {
        const vgHasTachyon = player.vanguard && (player.vanguard.card.name.includes('ทาคิออน') || player.vanguard.card.name.toLowerCase().includes('tachyon'));
        if (vgHasTachyon) {
          attackerUnit.tempPower += 5000;
          const orderCards = player.orderZone.filter(c => c.cardType !== 'CREST' && c.id !== 'crest-uma');
          const fieldResearchCount = orderCards.filter(c => c.race === 'สนาม' || c.race === 'งานวิจัย' || c.id.includes('sho') || c.id.includes('medicine') || c.id.includes('sugar') || c.id.includes('research') || c.id.includes('arima')).length;
          let critBonusMsg = '';
          if (fieldResearchCount >= 6) {
            junglePocketBattleCrit = 1;
            critBonusMsg = ' และได้รับ CONT[RC] [Critical]+1 จนจบการต่อสู้นี้!';
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `⚡ สกิล Glitter ของ [สาวม้าผู้โค่นล้มจอมเผด็จการ จังเกิล พ็อกเก็จ]: [Power]+5000${critBonusMsg}`,
            'SKILL'
          );
        }
      }

      // 7. Manhattan Cafe skill: AUTO[RC]: When attacks, if order zone has cards +5000; if order zone >= 6 +10000 instead!
      if (attackerUnit.card.id === 'manhattan-cafe' || attackerUnit.card.name.includes('แมนฮัตตัน คาเฟ่')) {
        const orderCards = player.orderZone.filter(c => c.cardType !== 'CREST' && c.id !== 'crest-uma');
        if (orderCards.length >= 6) {
          attackerUnit.tempPower += 10000;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `⚡ สกิล [AUTO] ของ [สาวม้าความมืดที่คุกคาม แมนฮัตตัน คาเฟ่]: มีการ์ดในออเดอร์โซน ≥ 6 ใบ ➔ ได้รับ [Power]+10000 จนจบเทิร์นคุณ!`,
            'SKILL'
          );
        } else if (orderCards.length >= 1) {
          attackerUnit.tempPower += 5000;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `⚡ สกิล [AUTO] ของ [สาวม้าความมืดที่คุกคาม แมนฮัตตัน คาเฟ่]: มีการ์ดในออเดอร์โซน ➔ ได้รับ [Power]+5000 จนจบเทิร์นคุณ!`,
            'SKILL'
          );
        }
      }

      // 8. Cyber Dragon & Chimeratech attack skills
      let cyberTwinActivated = false;
      let megafleetActivated = false;
      let heoswarogTriggered = false;
      let rampageAttackTriggered = false;

      // 8a. Chimeratech Megafleet Dragon AUTO [RC] 1/Turn [GB1]
      if (
        attackerZone !== 'VC' &&
        (attackerUnit.card.id.startsWith('bg-chimeratech-megafleet') || attackerUnit.card.name.includes('คิเมราเทค เมก้าฟลีต')) &&
        getGenerationBreakCount(player) >= 1 &&
        hasCyberEndCrest(player) &&
        !attackerUnit.megafleetUsedThisTurn
      ) {
        const dropCyberIdx = player.drop.findIndex(
          (c) => (c.cardType === 'NORMAL_UNIT' || c.cardType === 'TRIGGER_UNIT') && hasCyberDragonClanOrName(c)
        );
        if (playerId !== 'bot-player' || (canPayCbWithDiscount(player, 1, 'OTHER') && dropCyberIdx !== -1)) {
          if (playerId === 'bot-player') {
            attackerUnit.megafleetUsedThisTurn = true;
            payCbWithDiscount(player, 1, 'OTHER');
            const boundCard = player.drop.splice(dropCyberIdx, 1)[0];
            addToPlayerBind(player, boundCard);
            const bonus = Math.floor((player.bindZone?.length || 0) / 2) * 5000;
            attackerUnit.tempPower += bonus;
            megafleetActivated = true;
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `⚡ สกิล [AUTO][RC][GB1] ของ [${attackerUnit.card.name}]: จ่าย [CB(1)] & ไบนด์ [${boundCard.name}] จาก Drop ➔ ได้รับ [Power]+${bonus.toLocaleString()} จนจบการต่อสู้!`,
              'SKILL'
            );
          } else {
            enqueueSimultaneousSkill(nextState, {
              playerId,
              kind: 'MEGAFLEET_ATTACK',
              card: attackerUnit.card,
              title: `${attackerUnit.card.name} — [AUTO][RC][GB1] ไบนด์รับพลัง`,
              subtitle: 'จ่าย [CB(1)] & ไบนด์จาก Drop 1 ใบ ➔ +5,000 ต่อ 2 ใบใน Bind Zone',
              meta: { attackerZone },
            });
          }
        }
      }

      // 8b. Cyber Twin Dragon AUTO [RC] [GB1] (Optional: MAY get +5000 & retire/draw at end of battle)
      if (
        attackerZone !== 'VC' &&
        (attackerUnit.card.id.startsWith('bg-cyber-twin') || attackerUnit.card.name === 'ไซเบอร์ ทวิน ดราก้อน') &&
        getGenerationBreakCount(player) >= 1 &&
        (player.bindZone?.length || 0) >= 2
      ) {
        if (playerId === 'bot-player') {
          attackerUnit.tempPower += 5000;
          cyberTwinActivated = true;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `⚡ สกิล [AUTO][RC][GB1] ของ [${attackerUnit.card.name}]: มีไบนด์โซน 2+ ใบ ➔ ได้รับ [Power]+5,000 จนจบการต่อสู้ (จบการต่อสู้จะรีไทร์ตนเองเพื่อจั่ว 1 ใบ)!`,
            'SKILL'
          );
        } else {
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'CYBER_TWIN_ATTACK',
            card: attackerUnit.card,
            title: `${attackerUnit.card.name} — [AUTO][RC][GB1] +5,000 & จั่ว 1`,
            subtitle: 'รับ [Power]+5,000 จนจบการต่อสู้ และรีไทร์ตนเองเพื่อจั่ว 1 ใบ',
            meta: { attackerZone },
          });
        }
      }

      // 8c. Heoswarog G-Unit AUTO [VC] 1/Turn
      if (
        attackerZone === 'VC' &&
        (attackerUnit.card.id.startsWith('gunit-heoswarog') || attackerUnit.card.name.includes('เฮออสวาร็อก')) &&
        !player.heoswarogAttackUsedThisTurn &&
        (playerId !== 'bot-player' || (canPayCbWithDiscount(player, 1, 'VANGUARD') && (player.gZone?.some((c) => !c.isFaceUp) ?? false)))
      ) {
        if (playerId === 'bot-player' && nextState.botDifficulty !== 'HARD') {
          player.heoswarogAttackUsedThisTurn = true;
          payCbWithDiscount(player, 1, 'VANGUARD');
          const toBind = player.drop.splice(0, Math.min(2, player.drop.length));
          if (toBind.length > 0) addToPlayerBind(player, ...toBind);
          const fdIdx = player.gZone!.findIndex((c) => !c.isFaceUp);
          if (fdIdx !== -1) player.gZone![fdIdx].isFaceUp = true;

          const top5 = player.deck.splice(0, Math.min(5, player.deck.length));
          const cyberCands = top5
            .map((c, idx) => ({ c, idx }))
            .filter(({ c }) => c.cardType === 'NORMAL_UNIT' && isCyberName(c))
            .sort((a, b) => scoreBotCalledUnit(b.c, true) - scoreBotCalledUnit(a.c, true));
          const cyberIdx = cyberCands.length > 0 ? cyberCands[0].idx : -1;
          if (cyberIdx !== -1) {
            const picked = top5.splice(cyberIdx, 1)[0];
            const emptyRc = pickSmartBotCallZone(player, picked, true, { preferBackRow: shouldPreferBackRowForCard(picked) }) || 'RC_FRONT_LEFT';
            overwriteRcByAbility(nextState, playerId, emptyRc, {
              instanceId: `unit-heos-top5-${playerId}-${Date.now()}`,
              card: picked,
              zone: emptyRc,
              isRested: false,
              tempPower: 5000,
              tempCritical: 0,
            });
            triggerRcCallByAbilitySkills(nextState, playerId, picked, emptyRc, true);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `☀️ สกิล [AUTO][VC] ของ [${attackerUnit.card.name}]: จ่าย [CB(1)], ไบนด์ Drop ${toBind.length} ใบ, หงาย G โซน 1 ใบ ➔ เปิด 5 ใบบนสุด คอล [${picked.name}] ลง RC (+5,000 Power)!`,
              'SKILL'
            );
          } else {
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `☀️ สกิล [AUTO][VC] ของ [${attackerUnit.card.name}]: จ่าย [CB(1)], ไบนด์ Drop ${toBind.length} ใบ, หงาย G โซน 1 ใบ (ไม่พบยูนิตไซเบอร์ใน 5 ใบบนสุด)`,
              'SKILL'
            );
          }
          player.deck.push(...top5);
          shufflePlayerDeck(nextState, playerId);
        } else {
          heoswarogTriggered = true;
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'HEOSWAROG_ATTACK',
            card: attackerUnit.card,
            title: `${attackerUnit.card.name} — [AUTO][VC] หงาย G-Zone & เปิด 5 ใบ`,
            subtitle: 'จ่าย [CB(1)], ไบนด์จาก Drop 2 ใบ & หงาย G-Zone ➔ ดู 5 ใบบนสุดคอลไซเบอร์',
          });
        }
      }

      // 8d. Chimeratech Rampage Dragon G-Unit AUTO [VC] [GB2] 1/Turn
      if (
        attackerZone === 'VC' &&
        (attackerUnit.card.id.startsWith('gunit-chimeratech-rampage') || attackerUnit.card.name.includes('คิเมราเทค แรมเพจ')) &&
        !player.chimeratechRampageUsedThisTurn &&
        getGenerationBreakCount(player) >= 2 &&
        (playerId !== 'bot-player' ||
          (countDistinctSoulNames(player.soul) >= 2 &&
            (player.gZone?.some((c) => !c.isFaceUp) ?? false) &&
            player.hand.some((c) => isCyberDragonName(c))))
      ) {
        if (playerId === 'bot-player') {
          player.chimeratechRampageUsedThisTurn = true;
          const seenNames = new Set<string>();
          const soulPaidIndices: number[] = [];
          for (let i = player.soul.length - 1; i >= 0 && soulPaidIndices.length < 2; i--) {
            const c = player.soul[i];
            if (isGoAheadMikani(c) || !seenNames.has(c.name)) {
              if (!isGoAheadMikani(c)) seenNames.add(c.name);
              soulPaidIndices.push(i);
            }
          }
          soulPaidIndices.sort((a, b) => b - a).forEach((idx) => player.drop.push(player.soul.splice(idx, 1)[0]));
          const fdIdx = player.gZone!.findIndex((c) => !c.isFaceUp);
          if (fdIdx !== -1) player.gZone![fdIdx].isFaceUp = true;
          const handDiscardIdx = player.hand.findIndex((c) => isCyberDragonName(c));
          if (handDiscardIdx !== -1) player.drop.push(player.hand.splice(handDiscardIdx, 1)[0]);

          if (player.bindZone.length > 0) {
            player.soul.push(player.bindZone.shift()!);
          }
          const isChimeraCard = (c: Card) => c.name.includes('คิเมราเทค') && c.cardType !== 'G_UNIT';
          let calledCount = 0;
          let searchedDeck = false;
          const callSlots: UnitZone[] = ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_RIGHT', 'RC_BACK_CENTER'];
          for (let k = 0; k < 2; k++) {
            let picked: Card | null = null;
            const dIdx = player.drop.findIndex(isChimeraCard);
            if (dIdx !== -1) picked = player.drop.splice(dIdx, 1)[0];
            else {
              const bIdx = player.bindZone.findIndex(isChimeraCard);
              if (bIdx !== -1) picked = player.bindZone.splice(bIdx, 1)[0];
              else {
                const dkIdx = player.deck.findIndex(isChimeraCard);
                if (dkIdx !== -1) {
                  picked = player.deck.splice(dkIdx, 1)[0];
                  searchedDeck = true;
                }
              }
            }
            if (!picked) break;
            const targetRc = pickSmartBotCallZone(player, picked, true, { preferBackRow: shouldPreferBackRowForCard(picked) }) || callSlots[k];
            overwriteRcByAbility(nextState, playerId, targetRc, {
              instanceId: `unit-rampage-atk-${playerId}-${Date.now()}-${k}`,
              card: picked,
              zone: targetRc,
              isRested: false,
              tempPower: 0,
              tempCritical: 0,
            });
            triggerRcCallByAbilitySkills(nextState, playerId, picked, targetRc, true);
            calledCount++;
          }
          if (searchedDeck) shufflePlayerDeck(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🔥 สกิล [AUTO][VC][GB2] ของ [${attackerUnit.card.name}]: จ่าย [SB(2) ชื่อต่างกัน, หงาย G โซน, ทิ้งไซเบอร์ ดราก้อน] ➔ คอล คิเมราเทค ${calledCount} ใบลงสนาม!`,
            'SKILL'
          );
        } else {
          rampageAttackTriggered = true;
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'CHIMERATECH_RAMPAGE_ATTACK',
            card: attackerUnit.card,
            title: `${attackerUnit.card.name} — [AUTO][VC][GB2] คอล "คิเมราเทค" สูงสุด 2 ใบ`,
            subtitle: 'จ่าย [SB(2) ต่างชื่อ, หงาย G-Zone, ทิ้งไซเบอร์ ดราก้อน] ➔ คอลคิเมราเทค 2 ใบ',
          });
        }
      }

      // Calculate attacker power using centralized calculateUnitPower
      let totalPower = calculateUnitPower(attackerUnit, attackerZone, player);

      // Handle booster: G0, G1, or units with Boost skill, and MUST be in the same column!
      let validBoosterName = '';
      let boostUnitInstanceId: string | undefined;
      let boostPowerContributed = 0;
      const multiBoostZones: UnitZone[] = [];
      const multiBoostInstanceIds: string[] = [];
      if (boostZone) {
        const allowedBoosterZone = 
          attackerZone === 'VC' ? 'RC_BACK_CENTER' :
          attackerZone === 'RC_FRONT_LEFT' ? 'RC_BACK_LEFT' :
          attackerZone === 'RC_FRONT_RIGHT' ? 'RC_BACK_RIGHT' : null;

        if (boostZone === allowedBoosterZone) {
          const booster = player.rearguards[boostZone as keyof typeof player.rearguards];
          if (booster && !booster.isRested && canUnitBoost(booster, player.vanguard, player)) {
            booster.isRested = true;
            let boostPwr = calculateUnitPower(booster, boostZone, player, true);
            // Rino booster CONT: +2000
            if (booster.card.id === 'de-002' || booster.card.name.includes('ริโนะ') || booster.card.name.includes('Rino')) {
              boostPwr += 2000;
              booster.tempPower += 2000;
            }
            totalPower += boostPwr;
            boostUnitInstanceId = booster.instanceId;
            boostPowerContributed = boostPwr;
            validBoosterName = `${booster.card.name} (+${boostPwr.toLocaleString()})`;
            multiBoostZones.push(boostZone);
            multiBoostInstanceIds.push(booster.instanceId);
            if (attackerZone === 'VC') {
              player.vgBoostCountThisTurn = (player.vgBoostCountThisTurn || 0) + 1;
            }

            // Salgon (ds-salgon) AUTO[RC]: When boosts, boosted unit gains "on hit VG -> <=2 Drop to Soul" until end of turn
            if (booster.card.id.startsWith('ds-salgon') || booster.card.name.includes('ซัลกอน')) {
              attackerUnit.salgonHitTriggerGranted = true;
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `⚡ สกิล [AUTO][RC] ของ [${booster.card.name}]: มอบสกิล "เมื่อโจมตีฮิทแวนการ์ด นำการ์ดจากดรอป <=2 ใบเข้าโซล" ให้ [${attackerUnit.card.name}] จนจบเทิร์น!`,
                'SKILL'
              );
            }

            // Irum Capricornus (ds-irum-capricornus) AUTO[RC]: When boosts, if VG has "อัลมาเจสต้า", choose <=1 Trigger from Hand or Drop -> Soul (if from hand, Draw 1)
            if (
              (booster.card.id.startsWith('ds-irum-capricornus') || booster.card.name.includes('ไอร์ม•แคพริคอร์นัส')) &&
              player.vanguard &&
              isAlmajestarName(player.vanguard.card) &&
              (player.hand.some(isTriggerCard) || player.drop.some(isTriggerCard))
            ) {
              if (playerId === 'bot-player') {
                const handCritIdx = player.hand.findIndex((c) => c.triggerType === 'CRITICAL');
                const dropCritIdx = player.drop.findIndex((c) => c.triggerType === 'CRITICAL');
                const dropTrigIdx = player.drop.findIndex((c) => isTriggerCard(c));
                if (handCritIdx !== -1 && (countCriticalInBindZone(player) < 3 || player.hand.length <= 4)) {
                  const picked = player.hand.splice(handCritIdx, 1)[0];
                  player.soul.push(picked);
                  drawCardFromDeckToHand(nextState, playerId);
                  nextState.logs = logEvent(
                    nextState.logs,
                    playerId,
                    player.name,
                    `✦ สกิล [AUTO][RC] ของ [${booster.card.name}]: นำ [${picked.name}] จากมือเข้าโซล ➔ จั่วการ์ด 1 ใบ!`,
                    'SKILL'
                  );
                } else if (dropCritIdx !== -1 || dropTrigIdx !== -1) {
                  const dIdx = dropCritIdx !== -1 ? dropCritIdx : dropTrigIdx;
                  const picked = player.drop.splice(dIdx, 1)[0];
                  player.soul.push(picked);
                  nextState.logs = logEvent(
                    nextState.logs,
                    playerId,
                    player.name,
                    `✦ สกิล [AUTO][RC] ของ [${booster.card.name}]: นำทริกเกอร์ [${picked.name}] จากดรอปโซนเข้าโซล!`,
                    'SKILL'
                  );
                }
              } else {
                enqueueSimultaneousSkill(nextState, {
                  playerId,
                  kind: 'DS_IRUM_BOOST',
                  card: booster.card,
                  title: `${booster.card.name} — [AUTO][RC] นำทริกเกอร์เข้าโซล`,
                  subtitle: 'เลือกทริกเกอร์จากมือ (จั่ว 1) หรือดรอปโซนไม่เกิน 1 ใบเข้าโซล',
                  meta: { zone: boostZone },
                });
              }
            }
          }
        }
      }

      // Track battle count for this turn
      player.battleCountThisTurn = (player.battleCountThisTurn || 0) + 1;

      // Thesfalt (keter-thesfalt) AUTO[RC]: When attacking G3+, if you have 4+ units -> +10000 Power until end of battle
      if (
        attackerZone !== 'VC' &&
        (attackerUnit.card.id.startsWith('keter-thesfalt') || attackerUnit.card.name === 'อัศวินผู้นำทัพ เทสฟอลต์') &&
        targetUnit.card.grade >= 3
      ) {
        const myUnitCount = (player.vanguard ? 1 : 0) + getOccupiedRcZones(player).length;
        if (myUnitCount >= 4) {
          attackerUnit.tempPower += 10000;
          totalPower += 10000;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO][RC] ของ [${attackerUnit.card.name}]: มียูนิตในสนาม ${myUnitCount} ใบ ➔ ได้รับ [Power]+10,000 จนจบการต่อสู้นี้!`,
            'SKILL'
          );
        }
      }

      // Calculate defender power using centralized calculateUnitPower (defender is NOT the turn player)
      const defenderPower = calculateUnitPower(targetUnit, targetZone, opponent, false);

      // Determine drive checks: G4 has Triple Drive (3), G3 has Twin Drive (2), others have 1, plus per-turn VG drive modifiers
      let driveCount = 0;
      if (attackerZone === 'VC') {
        const baseDrive = attackerUnit.card.grade >= 4 ? 3 : (attackerUnit.card.grade >= 3 ? 2 : 1);
        driveCount = Math.max(0, baseDrive + (player.vgDriveModifierThisTurn || 0));
      }

      // Uma Musume Agnes Tachyon (G3) AUTO[VC]: When attacks, can pay COST[SB(1)]:
      // If Order Zone >= 4, Drive+1; if Research in Order Zone >= 5, Crit+1
      let g3TachyonTriggered = false;
      if (attackerZone === 'VC' && (attackerUnit.card.id.startsWith('agnes-tachyon') || attackerUnit.card.name === 'สาวม้าเร็วเหนือแสง แอคเนส ทาคิออน')) {
        const orderCards = player.orderZone.filter(c => c.cardType !== 'CREST' && c.id !== 'crest-uma');
        const researchCards = orderCards.filter(c => c.race === 'งานวิจัย' || c.name.includes('วิจัย') || c.id.includes('research') || c.id.includes('medicine') || c.id.includes('sugar') || c.id.includes('max-speed') || c.id.includes('help-me-cafe'));
        
        if (playerId !== 'bot-player' || player.soul.length >= 1) {
          if (playerId === 'bot-player') {
            const soulCard = player.soul.pop()!;
            player.drop.push(soulCard);
            let bonusText = '';
            if (orderCards.length >= 4) {
              driveCount += 1;
              bonusText += ' [ไดรฟ์+1]';
            }
            if (researchCards.length >= 5) {
              attackerUnit.tempCritical += 1;
              bonusText += ' [Critical+1]';
            }
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `✦ สกิล [AUTO][VC] ของ [${attackerUnit.card.name}]: จ่าย [SB(1) - ${soulCard.name}] ➔ ออเดอร์โซน (${orderCards.length} ใบ, งานวิจัย ${researchCards.length} ใบ) ได้รับ${bonusText}!`,
              'SKILL'
            );
          } else {
            g3TachyonTriggered = true;
            enqueueSimultaneousSkill(nextState, {
              playerId,
              kind: 'TACHYON_G3_ATTACK',
              card: attackerUnit.card,
              title: `${attackerUnit.card.name} — [AUTO][VC] จ่าย [SB(1)] รับไดรฟ์/คริติคอล`,
              subtitle: `จ่าย [SB(1)] (ออเดอร์ ${orderCards.length} / งานวิจัย ${researchCards.length})`,
            });
          }
        }
      }

      // Dark States / Almajestar Attack Triggers
      let falcraciaBattlePowerBonus = 0;
      let unicaCritBonus = 0;

      // D1. Servant Falcracia (ds-servant-falcracia): AUTO[RC] Attacking G3+ VG -> <=1 Dark States from Drop -> +5000 * grade EOB & put into Soul
      if (
        attackerZone !== 'VC' &&
        targetZone === 'VC' &&
        targetUnit.card.grade >= 3 &&
        (attackerUnit.card.id.startsWith('ds-servant-falcracia') || attackerUnit.card.name.includes('ฟาลคราเซีย')) &&
        player.drop.some((c) => c.nation === 'Dark States' || c.secondaryNation === 'Dark States')
      ) {
        if (playerId === 'bot-player') {
          const dsDropCands = player.drop
            .map((c, idx) => ({ c, idx }))
            .filter((x) => x.c.nation === 'Dark States' || x.c.secondaryNation === 'Dark States')
            .sort((a, b) => b.c.grade - a.c.grade);
          if (dsDropCands.length > 0) {
            const pick = dsDropCands[0];
            const picked = player.drop.splice(pick.idx, 1)[0];
            player.soul.push(picked);
            const gain = picked.grade * 5000;
            attackerUnit.tempPower += gain;
            totalPower += gain;
            falcraciaBattlePowerBonus = gain;
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `✦ สกิล [AUTO][RC] ของ [${attackerUnit.card.name}]: นำ [${picked.name}] (G${picked.grade}) จากดรอปเข้าโซล ➔ ได้รับ [Power]+${gain.toLocaleString()} จนจบการต่อสู้!`,
              'SKILL'
            );
          }
        } else {
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'DS_FALCRACIA_ATTACK',
            card: attackerUnit.card,
            title: `${attackerUnit.card.name} — [AUTO][RC] +Power จากดรอป`,
            subtitle: 'เลือกการ์ด Dark States จากดรอปไม่เกิน 1 ใบเข้าโซล ➔ +5,000 x เกรด จนจบการต่อสู้',
            meta: { attackerZone },
          });
        }
      }

      // D2. Almajestar, Astroea = Unica (ds-astroea-unica): AUTO[VC] When attacking VG, SB(3), bind all Crit triggers S-blasted -> +5k unit per trigger S-blasted + bind zone thresholds
      if (
        attackerZone === 'VC' &&
        targetZone === 'VC' &&
        (attackerUnit.card.id.startsWith('ds-astroea-unica') || attackerUnit.card.name === 'อัลมาเจสต้า แอสโทรอา=ยูนิก้า') &&
        (playerId !== 'bot-player' || player.soul.length >= 3)
      ) {
        if (playerId === 'bot-player') {
          const critIndices = player.soul
            .map((c, i) => ({ c, i }))
            .filter((x) => x.c.triggerType === 'CRITICAL')
            .map((x) => x.i);
          const otherTrigIndices = player.soul
            .map((c, i) => ({ c, i }))
            .filter((x) => x.c.triggerType !== 'CRITICAL' && isTriggerCard(x.c))
            .map((x) => x.i);
          const restIndices = player.soul
            .map((c, i) => ({ c, i }))
            .filter((x) => !isTriggerCard(x.c))
            .map((x) => x.i);
          const chosenSb = [...critIndices, ...otherTrigIndices, ...restIndices].slice(0, 3);
          const sbCards = applySoulBlast(player, 3, chosenSb) || [];
          const trigCount = sbCards.filter((c) => isTriggerCard(c)).length;
          const critCardsToBind = sbCards.filter((c) => c.triggerType === 'CRITICAL' && !c.isTestClone);
          critCardsToBind.forEach((c) => {
            const dIdx = player.drop.lastIndexOf(c);
            if (dIdx !== -1) player.drop.splice(dIdx, 1);
            addToPlayerBind(player, c);
          });
          // Buff units for each Trigger S-blasted (+5000 each)
          if (trigCount > 0) {
            const buffPerHit = 5000 * trigCount;
            attackerUnit.tempPower += buffPerHit;
            totalPower += buffPerHit;
          }
          const totalBindCrits = countCriticalInBindZone(player);
          let effMsg = '';
          if (totalBindCrits >= 1) {
            const oppRc = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_CENTER', 'RC_BACK_LEFT', 'RC_BACK_RIGHT'] as UnitZone[]).find((z) => {
              const u = opponent.rearguards[z as keyof typeof opponent.rearguards];
              return u && !isProtectedFromOpponentChoice(opponent, z);
            });
            if (oppRc) {
              const victim = opponent.rearguards[oppRc as keyof typeof opponent.rearguards]!;
              opponent.drop.push(victim.card);
              if (victim.originalDressUnits) opponent.drop.push(...victim.originalDressUnits);
              else if (victim.originalDressUnit) opponent.drop.push(victim.originalDressUnit);
              opponent.rearguards[oppRc as keyof typeof opponent.rearguards] = null;
              effMsg += ` • รีไทร์ [${victim.card.name}]!`;
            }
          }
          if (totalBindCrits >= 2) {
            unicaCritBonus += 1;
            effMsg += ' • [Critical]+1!';
          }
          if (totalBindCrits >= 3) {
            driveCount += 1;
            effMsg += ' • [Drive]+1!';
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `☄️ สกิล [AUTO][VC] ของ [${attackerUnit.card.name}]: จ่าย [SB(3)], ไบนด์คริติคอล ${critCardsToBind.length} ใบ (รวมไบนด์คริ ${totalBindCrits} ใบ)${trigCount > 0 ? `, +${(trigCount * 5000).toLocaleString()} Power จากทริกเกอร์ที่ SB` : ''}${effMsg}`,
            'SKILL'
          );
        } else {
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'DS_UNICA_ATTACK',
            card: attackerUnit.card,
            title: `${attackerUnit.card.name} — [AUTO][VC] ไบนด์คริ & เอฟเฟกต์`,
            subtitle: 'จ่าย [SB(3)] ไบนด์คริติคอลที่ถูก SB ➔ รีไทร์ / +1 Critical / +1 Drive ตามจำนวนคริในไบนด์',
          });
        }
      }

      // D3. Xeno Almajestar, Astroea = Bico Masques (ds-astroea-bico-masques): AUTO[VC] When attacking, COST[CB(1), SB(3)] -> bind all Crits S-blasted, Stand 1 RG, that RG & VG +5000 per 2 Crits in Bind EOT
      if (
        attackerZone === 'VC' &&
        isBicoMasquesCard(attackerUnit.card) &&
        (playerId !== 'bot-player' || (canPayCbWithDiscount(player, 1, 'VANGUARD') && player.soul.length >= 3))
      ) {
        if (playerId === 'bot-player') {
          payCbWithDiscount(player, 1, 'VANGUARD');
          const critIndices = player.soul
            .map((c, i) => ({ c, i }))
            .filter((x) => x.c.triggerType === 'CRITICAL')
            .map((x) => x.i);
          const otherTrigIndices = player.soul
            .map((c, i) => ({ c, i }))
            .filter((x) => x.c.triggerType !== 'CRITICAL' && isTriggerCard(x.c))
            .map((x) => x.i);
          const restIndices = player.soul
            .map((c, i) => ({ c, i }))
            .filter((x) => !isTriggerCard(x.c))
            .map((x) => x.i);
          const chosenSb = [...critIndices, ...otherTrigIndices, ...restIndices].slice(0, 3);
          const sbCards = applySoulBlast(player, 3, chosenSb) || [];
          const critCardsToBind = sbCards.filter((c) => c.triggerType === 'CRITICAL');
          critCardsToBind.forEach((c) => {
            const dIdx = player.drop.lastIndexOf(c);
            if (dIdx !== -1) player.drop.splice(dIdx, 1);
            addToPlayerBind(player, c);
          });
          const bonusPower = Math.floor(countCriticalInBindZone(player) / 2) * 5000;
          const rgZones: UnitZone[] = ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_RIGHT', 'RC_BACK_CENTER'];
          const occupiedRgs = rgZones
            .map((z) => ({ z, u: player.rearguards[z as keyof typeof player.rearguards] }))
            .filter((x): x is { z: UnitZone; u: FieldUnit } => Boolean(x.u))
            .sort((a, b) => {
              const ra = (a.u.isRested ? 1000 : 0) + (a.z.startsWith('RC_FRONT') ? 200 : 0) + calculateUnitPower(a.u, a.z, player, true) / 1000;
              const rb = (b.u.isRested ? 1000 : 0) + (b.z.startsWith('RC_FRONT') ? 200 : 0) + calculateUnitPower(b.u, b.z, player, true) / 1000;
              return rb - ra;
            });
          let standMsg = '';
          if (occupiedRgs.length > 0) {
            const bestRg = occupiedRgs[0];
            bestRg.u.isRested = false;
            bestRg.u.tempPower += bonusPower;
            standMsg = ` สั่ง [Stand] [${bestRg.u.card.name}] (+${bonusPower.toLocaleString()} Power)`;
          }
          attackerUnit.tempPower += bonusPower;
          totalPower += bonusPower;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `☄️ สกิล [AUTO][VC] ของ [${attackerUnit.card.name}]: จ่าย [CB(1), SB(3)], ไบนด์คริ ${critCardsToBind.length} ใบ (รวม ${countCriticalInBindZone(player)} ใบ) ➔${standMsg} และ VG ได้รับ [Power]+${bonusPower.toLocaleString()} จนจบเทิร์น!`,
            'SKILL'
          );
        } else {
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'DS_BICO_MASQUES_ATTACK',
            card: attackerUnit.card,
            title: `${attackerUnit.card.name} — [AUTO][VC] Stand RG & +Power`,
            subtitle: 'จ่าย [CB(1), SB(3)] ไบนด์คริที่ SB ➔ Stand 1 RG และทั้งคู่ +5,000 ต่อทุก 2 คริในไบนด์',
          });
        }
      }

      // Stoicheia Attack Triggers
      let rosariumBattlePowerBonus = 0;
      let lianornMultiBoostKind: 'LIANORN_G3' | 'LIANORN_MASQUES' | 'LIANORN_VIVACE' | undefined;
      let lianornBoostCount = 0;

      // S1. Rosarium Fairy (sto-rosarium-fairy): AUTO[R] On attack, if VG is Granfia/Lianorn & opp VG is G3+, gain Power equal to another back-row RG until EOB
      if (
        attackerZone !== 'VC' &&
        (attackerUnit.card.id.startsWith('sto-rosarium-fairy') || attackerUnit.card.name.includes('โรซาเรียม·แฟรี่')) &&
        player.vanguard &&
        (isGranfiaName(player.vanguard.card) || isLianornName(player.vanguard.card)) &&
        (opponent.vanguard?.card.grade || 0) >= 3
      ) {
        const otherBackZones = (['RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).filter(
          (z) => z !== attackerZone && Boolean(player.rearguards[z as keyof typeof player.rearguards])
        );
        if (otherBackZones.length > 0) {
          if (playerId === 'bot-player') {
            otherBackZones.sort((za, zb) => {
              const ua = player.rearguards[za as keyof typeof player.rearguards]!;
              const ub = player.rearguards[zb as keyof typeof player.rearguards]!;
              return calculateUnitPower(ub, zb, player, true) - calculateUnitPower(ua, za, player, true);
            });
            const pickZ = otherBackZones[0];
            const pickU = player.rearguards[pickZ as keyof typeof player.rearguards]!;
            const gain = calculateUnitPower(pickU, pickZ, player, true);
            attackerUnit.tempPower += gain;
            totalPower += gain;
            rosariumBattlePowerBonus = gain;
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `🌹 สกิล [AUTO][RC] ของ [${attackerUnit.card.name}]: เลือก [${pickU.card.name}] แถวหลัง ➔ ได้รับ [Power]+${gain.toLocaleString()} จนจบการต่อสู้นี้!`,
              'SKILL'
            );
          } else {
            enqueueSimultaneousSkill(nextState, {
              playerId,
              kind: 'STO_ROSARIUM_ATTACK',
              card: attackerUnit.card,
              title: `${attackerUnit.card.name} — [AUTO][RC] รับ Power จากแถวหลัง`,
              subtitle: 'เลือกเรียร์การ์ดแถวหลังใบอื่น 1 ใบ ➔ รับ [Power] เท่ากับยูนิตนั้นจนจบการต่อสู้',
              meta: { attackerZone },
            });
          }
        }
      }

      // S2. Lianorn G3 (sto-lianorn-g3): AUTO[V] On attack, COST[SB(1), Discard 1] -> boost with ALL standing Boost back-row RGs; 3+ boosters -> +1 Drive & Stand 2 back-row EOB
      if (
        attackerZone === 'VC' &&
        isLianornG3Card(attackerUnit.card) &&
        player.soul.length >= 1 &&
        player.hand.length >= 1
      ) {
        const backZones: UnitZone[] = ['RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'];
        const standingBoostBack = backZones.filter((z) => {
          const u = player.rearguards[z as keyof typeof player.rearguards];
          return Boolean(u && !u.isRested && canUnitBoost(u, attackerUnit, player));
        });
        if (playerId === 'bot-player') {
          if (standingBoostBack.length >= 1 && (multiBoostZones.length + standingBoostBack.length >= 3 || player.hand.length >= 3)) {
            const sbPref = player.soul.findIndex((c) => !c.triggerType && c.grade <= 1);
            const sbIdx = sbPref !== -1 ? sbPref : player.soul.length - 1;
            applySoulBlast(player, 1, [sbIdx]);
            const discOrder = player.hand
              .map((c, i) => ({ c, i }))
              .sort((a, b) => (a.c.shield || 0) - (b.c.shield || 0));
            const discarded = player.hand.splice(discOrder[0].i, 1)[0];
            player.drop.push(discarded);
            let addedBoostPwr = 0;
            standingBoostBack.forEach((bz) => {
              const bu = player.rearguards[bz as keyof typeof player.rearguards];
              if (bu && !bu.isRested && canUnitBoost(bu, attackerUnit, player)) {
                bu.isRested = true;
                const bp = calculateUnitPower(bu, bz, player, true);
                addedBoostPwr += bp;
                totalPower += bp;
                boostPowerContributed += bp;
                if (!multiBoostZones.includes(bz)) multiBoostZones.push(bz);
                if (!multiBoostInstanceIds.includes(bu.instanceId)) multiBoostInstanceIds.push(bu.instanceId);
                player.vgBoostCountThisTurn = (player.vgBoostCountThisTurn || 0) + 1;
              }
            });
            lianornMultiBoostKind = 'LIANORN_G3';
            lianornBoostCount = multiBoostZones.length;
            if (lianornBoostCount >= 3) driveCount += 1;
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `🌸 สกิล [AUTO][VC] ของ [${attackerUnit.card.name}]: จ่าย [SB(1), ทิ้ง ${discarded.name}] ➔ บูสต์ด้วยแถวหลังทั้งหมด ${lianornBoostCount} ใบ (+${addedBoostPwr.toLocaleString()})${lianornBoostCount >= 3 ? ' & [Drive+1]!' : '!'}`,
              'SKILL'
            );
          }
        } else if (standingBoostBack.length > 0) {
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'STO_LIANORN_G3_ATTACK',
            card: attackerUnit.card,
            title: `${attackerUnit.card.name} — [AUTO][V] บูสต์ทั้งแถวหลัง`,
            subtitle: 'จ่าย [SB(1), ทิ้ง 1 ใบ] ➔ บูสต์ด้วยแถวหลังทุกใบที่ Stand & มี Boost (3+ ใบ: Drive+1, จบสู้ Stand 2)',
          });
        }
      }

      // S3. Lianorn Masques (sto-lianorn-masques): AUTO[V] On attack, choose <=3 standing back-row Boost RGs -> boost VG; 3+ boosters -> EOB COST[CB(1)] Stand 2 RGs
      if (attackerZone === 'VC' && isLianornMasquesCard(attackerUnit.card)) {
        const backZones: UnitZone[] = ['RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'];
        const standingBoostBack = backZones.filter((z) => {
          const u = player.rearguards[z as keyof typeof player.rearguards];
          return Boolean(u && !u.isRested && canUnitBoost(u, attackerUnit, player));
        });
        if (playerId === 'bot-player') {
          const slotsLeft = Math.max(0, 3 - multiBoostZones.length);
          const toPick = standingBoostBack.slice(0, slotsLeft);
          let addedBoostPwr = 0;
          toPick.forEach((bz) => {
            const bu = player.rearguards[bz as keyof typeof player.rearguards];
            if (bu && !bu.isRested && canUnitBoost(bu, attackerUnit, player)) {
              bu.isRested = true;
              const bp = calculateUnitPower(bu, bz, player, true);
              addedBoostPwr += bp;
              totalPower += bp;
              boostPowerContributed += bp;
              if (!multiBoostZones.includes(bz)) multiBoostZones.push(bz);
              if (!multiBoostInstanceIds.includes(bu.instanceId)) multiBoostInstanceIds.push(bu.instanceId);
              player.vgBoostCountThisTurn = (player.vgBoostCountThisTurn || 0) + 1;
            }
          });
          lianornMultiBoostKind = 'LIANORN_MASQUES';
          lianornBoostCount = multiBoostZones.length;
          if (toPick.length > 0) {
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `🎭 สกิล [AUTO][VC] ของ [${attackerUnit.card.name}]: บูสต์ด้วยยูนิตแถวหลัง ${toPick.length} ใบ (+${addedBoostPwr.toLocaleString()} Power)!`,
              'SKILL'
            );
          }
        } else if (standingBoostBack.length > 0 && multiBoostZones.length < 3) {
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'STO_LIANORN_MASQUES_ATTACK',
            card: attackerUnit.card,
            title: `${attackerUnit.card.name} — [AUTO][V] บูสต์ไม่เกิน 3 ใบ`,
            subtitle: 'เลือกแถวหลังที่ Stand & มี Boost ไม่เกิน 3 ใบเพื่อบูสต์ (3+ ใบ: จบสู้ CB1 Stand 2)',
          });
        } else if (multiBoostZones.length > 0) {
          lianornMultiBoostKind = 'LIANORN_MASQUES';
          lianornBoostCount = multiBoostZones.length;
        }
      }

      // S4. Lianorn Vivace (sto-lianorn-vivace): <UnisonDress> AUTO[V] 1/Turn On attack while NOT boosted: Stand ALL RGs, boost VG with ALL RGs (even non-Boost); 3+ boosters -> EOB COST[CB(1)] Stand 3 units (+5k/Drive-1)
      if (
        attackerZone === 'VC' &&
        isLianornVivaceCard(attackerUnit.card) &&
        isUnitInUnisonDress(attackerUnit) &&
        !player.vivaceAttackUsedThisTurn &&
        !boostZone
      ) {
        const allRcZones = getOccupiedRcZones(player);
        player.vivaceAttackUsedThisTurn = true;
        const stoodFromRestZones: UnitZone[] = [];
        allRcZones.forEach((z) => {
          const u = player.rearguards[z as keyof typeof player.rearguards];
          if (u) {
            if (u.isRested) stoodFromRestZones.push(z);
            u.isRested = false;
          }
        });
        let addedBoostPwr = 0;
        allRcZones.forEach((z) => {
          const u = player.rearguards[z as keyof typeof player.rearguards];
          if (u) {
            u.isRested = true;
            const bp = calculateUnitPower(u, z, player, true);
            addedBoostPwr += bp;
            totalPower += bp;
            boostPowerContributed += bp;
            if (!multiBoostZones.includes(z)) multiBoostZones.push(z);
            if (!multiBoostInstanceIds.includes(u.instanceId)) multiBoostInstanceIds.push(u.instanceId);
            player.vgBoostCountThisTurn = (player.vgBoostCountThisTurn || 0) + 1;
          }
        });
        lianornMultiBoostKind = 'LIANORN_VIVACE';
        lianornBoostCount = multiBoostZones.length;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🌸 <UnisonDress> [AUTO][VC] 1/Turn [${attackerUnit.card.name}]: [Stand] เรียร์การ์ดทั้งหมด (${allRcZones.length} ใบ) และบูสต์แวนการ์ดรวมทั้งหมด (+${addedBoostPwr.toLocaleString()} Power)!`,
          'SKILL'
        );
        if (stoodFromRestZones.length > 0) {
          queueLusterImpartOnStand(nextState, playerId, stoodFromRestZones, attackerUnit.card, totalPower);
        }
      }

      nextState.currentAttack = {
        attackerZone,
        attackerUnitInstanceId: attackerUnit.instanceId,
        targetZone,
        boostZone,
        boostUnitInstanceId,
        boostPowerContributed,
        boostZones: multiBoostZones.length > 0 ? multiBoostZones : undefined,
        boostUnitInstanceIds: multiBoostInstanceIds.length > 0 ? multiBoostInstanceIds : undefined,
        lianornMultiBoostKind,
        lianornBoostCount,
        rosariumBattlePowerBonus,
        rosariumAttackerInstanceId: rosariumBattlePowerBonus > 0 ? attackerUnit.instanceId : undefined,
        totalAttackerPower: totalPower,
        totalDefenderPower: defenderPower,
        driveCount,
        remainingDrives: driveCount,
        step: 'GUARD_STEP',
        guardedAmount: 0,
        expectaCostPaid,
        junglePocketCritBonus: junglePocketBattleCrit,
        cyberTwinActivated,
        megafleetActivated,
        falcraciaBattlePowerBonus,
        falcraciaAttackerInstanceId: falcraciaBattlePowerBonus > 0 ? attackerUnit.instanceId : undefined,
        unicaCritBonus,
        unicaAttackerInstanceId: unicaCritBonus > 0 ? attackerUnit.instanceId : undefined,
      };

      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `⚔️ ${attackerUnit.card.name} attacks ${targetUnit.card.name} with ${totalPower.toLocaleString()} Power! (Defender: ${defenderPower.toLocaleString()})`,
        'ATTACK'
      );

      // Uma Musume [∑ Experiment] Agnes Tachyon AUTO[VC]:
      // When attacks, COST[Bind any "ทาคิออน" from soul]:
      // If Order Zone >= 4: Drive+1.
      // If Order Zone >= 5: Choose 1 <สาวม้า> unit (+1 Crit); if >= 6, choose another <สาวม้า> (+1 Crit)!
      // Returns bound Tachyon in [Rest] position when entering opponent's turn!
      let dressupSkillTriggered = false;
      if (attackerZone === 'VC' && (attackerUnit.card.id.startsWith('dressup-agnes') || attackerUnit.card.name.includes('Experiment') || attackerUnit.card.name.includes('อณุภาคเร็วเหนือแสง'))) {
        const tachyonSoulIndices = player.soul
          .map((c, i) => ({ card: c, index: i }))
          .filter((item) => item.card.name.includes('ทาคิออน') || item.card.name.toLowerCase().includes('tachyon'));

        if (tachyonSoulIndices.length > 0) {
          const orderCards = player.orderZone.filter(c => c.cardType !== 'CREST' && c.id !== 'crest-uma');
          const maxCrit = orderCards.length >= 6 ? 2 : (orderCards.length >= 5 ? 1 : 0);

          if (playerId === 'bot-player') {
            const boundAgnes = player.soul.splice(tachyonSoulIndices[0].index, 1)[0];
            player.bindZone.push(boundAgnes);
            nextState.boundTachyonForReturn = { playerId, card: boundAgnes };
            if (orderCards.length >= 4) {
              driveCount += 1;
              if (nextState.currentAttack) {
                nextState.currentAttack.driveCount = driveCount;
                nextState.currentAttack.remainingDrives = driveCount;
              }
            }
            if (maxCrit > 0) {
              const rgs = Object.values(player.rearguards).filter((u): u is FieldUnit => !!u && (u.card.race.includes('สาวม้า') || u.card.nation === 'Lyrical Monasterio'));
              rgs.slice(0, maxCrit).forEach(u => { u.tempCritical += 1; });
            }
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `⚡ สกิล [AUTO][VC] [∑ Experiment]: ไบนด์ [${boundAgnes.name}] ➔ ได้รับโบนัสไดรฟ์/คริติคอล! (จะไรด์ [${boundAgnes.name}] ในสภาพ Rest เมื่อเริ่มเทิร์นคู่แข่ง)`,
              'SKILL'
            );
          } else {
            dressupSkillTriggered = true;
            enqueueSimultaneousSkill(nextState, {
              playerId,
              kind: 'TACHYON_EXP_ATTACK',
              card: attackerUnit.card,
              title: `${attackerUnit.card.name} — [AUTO][VC] ไบนด์ "ทาคิออน"`,
              subtitle: 'ไบนด์ "ทาคิออน" จากโซล ➔ รับ Drive+1 / มอบ Critical+1',
            });
          }
        }
      }

      // 9. King Ludroth (de-ludroth-king) AUTO [RC] 1/Turn when attacking VG with G3+ Valstrax VG
      if (
        attackerZone !== 'VC' &&
        targetZone === 'VC' &&
        isKingLudroth(attackerUnit.card) &&
        !attackerUnit.kingLudrothAttackUsedThisTurn &&
        player.vanguard &&
        player.vanguard.card.grade >= 3 &&
        isValstraxName(player.vanguard.card) &&
        (playerId !== 'bot-player' || (player.soul.length >= 1 && player.drop.some((c) => isLudrothG1(c))))
      ) {
        if (playerId === 'bot-player') {
          const sbCard = player.soul.pop()!;
          player.drop.push(sbCard);
          const ludIdx = player.drop.findIndex((c) => isLudrothG1(c));
          if (ludIdx !== -1) {
            const candidateCard = player.drop[ludIdx];
            const targetRc = pickSmartBotCallZone(player, candidateCard, true, {
              preferBackRow: true,
              protectZones: [attackerZone],
              onlyOverwriteIfNeededOrUpgrade: true,
            });
            if (targetRc) {
              const picked = player.drop.splice(ludIdx, 1)[0];
              overwriteRcByAbility(nextState, playerId, targetRc, {
                instanceId: `unit-king-ludroth-${playerId}-${Date.now()}`,
                card: picked,
                zone: targetRc,
                isRested: false,
                tempPower: 0,
                tempCritical: 0,
              });
              attackerUnit.kingLudrothAttackUsedThisTurn = true;
              triggerRcCallByAbilitySkills(nextState, playerId, picked, targetRc, false);
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิล [AUTO][RC] 1/Turn ของ [${attackerUnit.card.name}]: จ่าย [SB(1)] คอล [${picked.name}] จาก Drop ลง ${targetRc.replace('RC_', '')}!`,
                'SKILL'
              );
            }
          }
        } else {
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'KING_LUDROTH_ATTACK',
            card: attackerUnit.card,
            title: `${attackerUnit.card.name} — [AUTO][RC] คอล "ลูดรอธ G1"`,
            subtitle: 'จ่าย [SB(1)] ➔ คอล G1 "ลูดรอธ" จาก Drop ลง (RC)',
            meta: { attackerZone },
          });
        }
      }

      // 10. Valstrax VG Attack Skills & Velocidrome Soul Call
      if (attackerZone === 'VC' && isValstraxName(attackerUnit.card) && nextState.currentAttack) {
        const veloAlreadyEligibleAtAttack =
          !hasSameNameRearguard(player, 'ราชันนักล่าแห่งพงไพร เวโลซิโดรม') &&
          player.soul.some((c) => isVelocidrome(c));
        nextState.currentAttack.velocidromeSoulEligibleAtAttack = veloAlreadyEligibleAtAttack;

        if (playerId === 'bot-player') {
          const occupiedBefore = getOccupiedRcZones(player);
          if (occupiedBefore.length < 5 && veloAlreadyEligibleAtAttack) {
            maybePromptVelocidromeSoulCall(nextState, playerId);
            maybePromptValstraxVgAttackSkill(nextState, playerId);
          } else {
            maybePromptValstraxVgAttackSkill(nextState, playerId);
            if (nextState.currentAttack.velocidromeSoulEligibleAtAttack) {
              maybePromptVelocidromeSoulCall(nextState, playerId);
            }
          }
        } else {
          if (veloAlreadyEligibleAtAttack) {
            maybePromptVelocidromeSoulCall(nextState, playerId);
          }
          maybePromptValstraxVgAttackSkill(nextState, playerId);
        }
      }

      if (attackerZone === 'VC') {
        checkAndQueuePostAttackSkills(nextState, playerId);
      }

      // Keter Sanctuary / Luard Attack Triggers
      // K1. Dragdriver, Luard (gunit-dragdriver-luard): AUTO[VC] Ritual 3: On attack, COST[CB(1), G-Flip 1] -> search <=1 Ritual unit from deck, call RC, shuffle
      if (
        attackerZone === 'VC' &&
        (attackerUnit.card.id.startsWith('gunit-dragdriver-luard') || attackerUnit.card.name === 'แดรกไดรเวอร์, ลูอาร์ด') &&
        hasRitual(player, 3) &&
        !player.dragdriverUsedThisTurn &&
        (playerId !== 'bot-player' || (canPayCbWithDiscount(player, 1, 'VANGUARD') && (player.gZone?.some((c) => !c.isFaceUp) ?? false)))
      ) {
        if (playerId === 'bot-player') {
          player.dragdriverUsedThisTurn = true;
          payCbWithDiscount(player, 1, 'VANGUARD');
          const fdIdx = player.gZone!.findIndex((c) => !c.isFaceUp);
          if (fdIdx !== -1) player.gZone![fdIdx].isFaceUp = true;
          const rIdx = pickSmartBotRitualDeckIndex(player, undefined, true);
          if (rIdx !== -1) {
            const picked = player.deck.splice(rIdx, 1)[0];
            const emptyRc = pickSmartBotCallZone(player, picked, true, { preferBackRow: shouldPreferBackRowForCard(picked) }) || 'RC_FRONT_RIGHT';
            overwriteRcByAbility(nextState, playerId, emptyRc, {
              instanceId: `unit-dragdriver-${playerId}-${Date.now()}`,
              card: picked,
              zone: emptyRc,
              isRested: false,
              tempPower: 0,
              tempCritical: 0,
              placedThisTurn: true,
            });
            triggerRcCallByAbilitySkills(nextState, playerId, picked, emptyRc, true);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `⚡ สกิล [AUTO][VC] ริชวล 3 ของ [${attackerUnit.card.name}]: จ่าย [CB(1), หงาย G โซน 1] ➔ คอล [${picked.name}] จากกองลง ${emptyRc.replace('RC_', '')} และสับกองการ์ด!`,
              'SKILL'
            );
          }
          shufflePlayerDeck(nextState, playerId);
        } else {
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'DRAGDRIVER_ATTACK',
            card: attackerUnit.card,
            title: `${attackerUnit.card.name} — [AUTO][VC] ริชวล 3 คอลจากกอง`,
            subtitle: 'จ่าย [CB(1), หงาย G-Zone 1] ➔ ค้นหายูนิต Ritual จากกองคอลลง (RC)',
          });
        }
      }

      // K2. Dragstrider, Luard (gunit-dragstrider-luard): AUTO[VC] GB2 Ritual 7: On attack, if 5+ Ritual units on field -> +10000/+1 Crit, and optional COST[Retire 2 RGs, Discard 1 G3 Luard] -> +1 Drive & block G1+ hand guard
      if (
        attackerZone === 'VC' &&
        (attackerUnit.card.id.startsWith('gunit-dragstrider-luard') || attackerUnit.card.name === 'แดรกสไตรเดอร์, ลูอาร์ด') &&
        !player.dragstriderUsedThisTurn &&
        getGenerationBreakCount(player) >= 2 &&
        hasRitual(player, 7) &&
        countFieldRitualUnits(player) >= 5
      ) {
        player.dragstriderUsedThisTurn = true;
        if (nextState.currentAttack) {
          nextState.currentAttack.totalAttackerPower += 10000;
          nextState.currentAttack.dragstriderPowerBonus = (nextState.currentAttack.dragstriderPowerBonus || 0) + 10000;
          nextState.currentAttack.dragstriderCritBonus = (nextState.currentAttack.dragstriderCritBonus || 0) + 1;
        }
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🔥 สกิล [AUTO][VC] GB2 ริชวล 7 ของ [${attackerUnit.card.name}]: มียูนิต "ริชวล" ${countFieldRitualUnits(player)} ใบ ➔ ได้รับ [Power]+10,000 และ [Critical]+1 จนจบการต่อสู้!`,
          'SKILL'
        );
        const occupiedRcs = getOccupiedRcZones(player);
        const hasG3LuardInHand = player.hand.some((c) => c.grade === 3 && isLuardName(c));
        if (playerId !== 'bot-player' || (occupiedRcs.length >= 2 && hasG3LuardInHand)) {
          if (playerId === 'bot-player') {
            const retSorted = [...occupiedRcs].sort((a, b) => {
              const ua = player.rearguards[a as keyof typeof player.rearguards]!;
              const ub = player.rearguards[b as keyof typeof player.rearguards]!;
              const scoreRetire = (u: FieldUnit, z: UnitZone) =>
                (u.isRested ? 80 : 0) +
                (u.card.id.startsWith('keter-luminosity-wizard') ? 45 : 0) +
                (z.startsWith('RC_BACK') ? 25 : -35);
              return scoreRetire(ub, b) - scoreRetire(ua, a);
            });
            retSorted.slice(0, 2).forEach((z) => {
              const u = player.rearguards[z as keyof typeof player.rearguards];
              if (u) {
                player.drop.push(u.card);
                if (u.originalDressUnits) player.drop.push(...u.originalDressUnits);
                else if (u.originalDressUnit) player.drop.push(u.originalDressUnit);
                player.rearguards[z as keyof typeof player.rearguards] = null;
                triggerLuminosityRetire(nextState, playerId, u);
              }
            });
            const discIdx = player.hand.findIndex((c) => c.grade === 3 && isLuardName(c));
            if (discIdx !== -1) {
              player.drop.push(player.hand.splice(discIdx, 1)[0]);
            }
            if (nextState.currentAttack) {
              nextState.currentAttack.driveCount += 1;
              nextState.currentAttack.remainingDrives += 1;
              nextState.currentAttack.guardBlockMinGrade = 1;
              nextState.currentAttack.dragstriderCostPaid = true;
            }
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `🔥 สกิลต่อเนื่อง [${attackerUnit.card.name}]: รีไทร์เรียร์การ์ด 2 ใบ + ทิ้ง G3 "ลูอาร์ด" ➔ [Drive]+1 และคู่แข่งห้ามคอลเกรด 1 ขึ้นไปจากมือลง (GC)!`,
              'SKILL'
            );
          } else {
            enqueueSimultaneousSkill(nextState, {
              playerId,
              kind: 'DRAGSTRIDER_ATTACK',
              card: attackerUnit.card,
              title: `${attackerUnit.card.name} — [Drive]+1 & ห้ามคอล G1+ ป้องกัน`,
              subtitle: 'รีไทร์ RG 2 ใบ + ทิ้ง G3 "ลูอาร์ด" ➔ [Drive]+1 และคู่แข่งห้ามคอล G1+ จากมือลง GC',
            });
          }
        }
      }

      // K3. Dragwizard, Morfessa (keter-morfessa): AUTO[RC] Ritual 3: When attacking VG with Luard Crest -> +5000 Power, and if >=2 face-up G Zone, optional CB(1) search Ritual unit != Morfessa
      if (
        attackerZone !== 'VC' &&
        targetZone === 'VC' &&
        (attackerUnit.card.id.startsWith('keter-morfessa') || attackerUnit.card.name === 'แดรกวิซาร์ด, โมลเฟสซ่า') &&
        hasRitual(player, 3) &&
        hasLuardCrest(player)
      ) {
        attackerUnit.tempPower += 5000;
        if (nextState.currentAttack) {
          nextState.currentAttack.totalAttackerPower += 5000;
          nextState.currentAttack.morfessaBattlePowerBonus =
            (nextState.currentAttack.morfessaBattlePowerBonus || 0) + 5000;
          nextState.currentAttack.morfessaAttackerInstanceId = attackerUnit.instanceId;
        }
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO][RC] ริชวล 3 ของ [${attackerUnit.card.name}]: โจมตีแวนการ์ด (มีเครสต์ลูอาร์ด) ➔ ได้รับ [Power]+5,000 จนจบการต่อสู้!`,
          'SKILL'
        );
        if (
          getFaceUpGZoneCount(player) >= 2 &&
          (playerId !== 'bot-player' ||
            (canPayCbWithDiscount(player, 1, 'OTHER') &&
              player.deck.some((c) => hasRitualAbility(c) && c.name !== 'แดรกวิซาร์ด, โมลเฟสซ่า' && !c.cardType.includes('ORDER') && c.cardType !== 'G_UNIT')))
        ) {
          if (playerId === 'bot-player') {
            payCbWithDiscount(player, 1, 'OTHER');
            const mIdx = pickSmartBotRitualDeckIndex(player, 'แดรกวิซาร์ด, โมลเฟสซ่า', true);
            if (mIdx !== -1) {
              const picked = player.deck.splice(mIdx, 1)[0];
              const emptyRc = pickSmartBotCallZone(player, picked, true, {
                preferBackRow: shouldPreferBackRowForCard(picked),
                protectZones: [attackerZone],
              }) || 'RC_FRONT_RIGHT';
              overwriteRcByAbility(nextState, playerId, emptyRc, {
                instanceId: `unit-morfessa-${playerId}-${Date.now()}`,
                card: picked,
                zone: emptyRc,
                isRested: false,
                tempPower: 0,
                tempCritical: 0,
                placedThisTurn: true,
              });
              triggerRcCallByAbilitySkills(nextState, playerId, picked, emptyRc, false);
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิลต่อเนื่อง [${attackerUnit.card.name}]: จ่าย [CB(1)] ค้นหา [${picked.name}] จากกอง คอลลง ${emptyRc.replace('RC_', '')} และสับกองการ์ด!`,
                'SKILL'
              );
            }
            shufflePlayerDeck(nextState, playerId);
          } else {
            enqueueSimultaneousSkill(nextState, {
              playerId,
              kind: 'MORFESSA_ATTACK',
              card: attackerUnit.card,
              title: `${attackerUnit.card.name} — [AUTO][RC] ค้นหายูนิต Ritual`,
              subtitle: 'จ่าย [CB(1)] ➔ ค้นหายูนิต Ritual ชื่ออื่นจากกองคอลลง (RC)',
              meta: { attackerZone },
            });
          }
        }
      }

      // K4. Defender Parilis (keter-parilis): AUTO[RC] When your VG is attacked in 5th+ battle of turn, COST[Bind this] -> Sentinel guard!
      if (targetZone === 'VC' && (player.battleCountThisTurn || 0) >= 5 && opponent) {
        const parilisZone = (
          ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]
        ).find((z) => {
          const u = opponent.rearguards[z as keyof typeof opponent.rearguards];
          return u && (u.card.id.startsWith('keter-parilis') || u.card.name === 'เวทมนตร์แห่งลมหมุน พาริริส');
        });
        if (parilisZone) {
          if (opponentId === 'bot-player') {
            const incomingCrit = Math.max(
              1,
              (attackerUnit.card.critical || 1) + attackerUnit.tempCritical + (nextState.currentAttack?.dragstriderCritBonus || 0)
            );
            const oppHasSentinel = opponent.hand.some((c) => isSentinelCard(c));
            const shouldUseParilis =
              opponent.damage.length + incomingCrit >= 6 ||
              (opponent.damage.length >= 4 && !oppHasSentinel) ||
              (nextState.currentAttack?.totalAttackerPower || 0) >= 35000;
            if (shouldUseParilis && nextState.currentAttack) {
              const pUnit = opponent.rearguards[parilisZone as keyof typeof opponent.rearguards]!;
              addToPlayerBind(opponent, pUnit.card);
              opponent.rearguards[parilisZone as keyof typeof opponent.rearguards] = null;
              nextState.currentAttack.isProtectedBySentinel = true;
              nextState.currentAttack.sentinelCardName = pUnit.card.name;
              nextState.logs = logEvent(
                nextState.logs,
                opponentId,
                opponent.name,
                `🛡️ สกิล [AUTO][RC] ของ [${pUnit.card.name}]: ถูกโจมตีในการต่อสู้ครั้งที่ ${player.battleCountThisTurn} ➔ ไบนด์ตนเอง แวนการ์ดจะไม่ถูกฮิทในการต่อสู้นี้!`,
                'SKILL'
              );
            }
          } else {
            const pCard = opponent.rearguards[parilisZone as keyof typeof opponent.rearguards]!.card;
            enqueueSimultaneousSkill(nextState, {
              playerId: opponentId,
              kind: 'PARILIS_GUARD',
              card: pCard,
              title: `${pCard.name} — [AUTO][RC] ป้องกันสมบูรณ์`,
              subtitle: `การต่อสู้ครั้งที่ ${player.battleCountThisTurn}: ไบนด์ตนเอง ➔ ไม่ถูกฮิทในการต่อสู้นี้`,
              meta: { parilisZone },
            });
          }
        }
      }

      return nextState;
    }

    case 'RESOLVE_DECK_SEARCH': {
      if (!nextState.pendingDeckSearch || nextState.pendingDeckSearch.playerId !== playerId) return state;
      const { chosenDeckIndex, targetRcZone, cancel } = action;

      if (cancel) {
        // Player skipped or cancelled search
        shufflePlayerDeck(nextState, playerId); // shuffle
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `ข้ามการค้นหากองการ์ด และสับกองการ์ดเรียบร้อย`,
          'SKILL'
        );
        nextState.pendingDeckSearch = null;
        return nextState;
      }

      if (chosenDeckIndex === undefined || chosenDeckIndex < 0 || chosenDeckIndex >= player.deck.length) {
        return state;
      }

      if (nextState.pendingDeckSearch.requiresSb1 && player.soul.length > 0 && playerId !== 'bot-player' && !costSelection) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'จ่าย COST: Soul Blast (1)',
          'เลือกการ์ดในโซล 1 ใบเพื่อจ่าย SB(1) สำหรับค้นหาการ์ดจากกอง',
          [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }],
          action,
          true
        );
        return nextState;
      }

      // Pay SB1 if required (e.g. Reiyu's skill)
      if (nextState.pendingDeckSearch.requiresSb1 && player.soul.length > 0) {
        const sbRes = applySoulBlast(player, 1, costSelection?.sbIndices);
        if (!sbRes) return state;
      }

      const foundCard = player.deck.splice(chosenDeckIndex, 1)[0];

      if (nextState.pendingDeckSearch.actionType === 'CALL_TO_RC') {
        if (isMystiarkHabitat(foundCard)) {
          player.hand.push(foundCard);
          emitHandReveal(nextState, playerId, [foundCard], 'DECK');
          shufflePlayerDeck(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🌿 ค้นพบ [${foundCard.name}] จากกองการ์ด ➔ [CONT]: นำขึ้นมือคุณแทนการคอลลงสนาม และสับกองการ์ด!`,
            'SKILL'
          );
          nextState.pendingDeckSearch = null;
          return nextState;
        }
        // Show revealed card modal for RC search
        nextState.revealedCard = {
          card: foundCard,
          message: `ค้นหา "${foundCard.name}" จากกองการ์ด และแสดงให้เห็น!`,
          sourcePlayerId: playerId,
        };
        const rcZone = targetRcZone || 'RC_BACK_CENTER';
        const existingUnit = player.rearguards[rcZone as keyof typeof player.rearguards];
        if (existingUnit) {
          player.drop.push(existingUnit.card);
          if (existingUnit.originalDressUnits) player.drop.push(...existingUnit.originalDressUnits);
          else if (existingUnit.originalDressUnit) player.drop.push(existingUnit.originalDressUnit);
          triggerLeaveRcCyberDraw(nextState, playerId, existingUnit);
          triggerLuminosityRetire(nextState, playerId, existingUnit);
        }

        const searchUnit: FieldUnit = {
          instanceId: `unit-rc-${playerId}-${Date.now()}`,
          card: foundCard,
          zone: rcZone,
          isRested: false,
          tempPower: 0,
          tempCritical: 0,
        };
        cancelActiveAttackIfOverCalled(nextState, playerId, rcZone, searchUnit.instanceId);
        player.rearguards[rcZone as keyof typeof player.rearguards] = searchUnit;

        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ ค้นพบ "${foundCard.name}" จากกองการ์ด คอลลงช่อง ${rcZone.replace('RC_', '')} และสับกองการ์ดเรียบร้อย!`,
          'SKILL'
        );
      } else if (nextState.pendingDeckSearch.actionType === 'ADD_TO_HAND') {
        player.hand.push(foundCard);
        emitHandReveal(nextState, playerId, [foundCard], 'DECK');
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ ค้นพบ "${foundCard.name}" จากกองการ์ด แสดงการ์ด และนำขึ้นมือ และสับกองการ์ดเรียบร้อย!`,
          'SKILL'
        );
      }

      // Shuffle deck
      shufflePlayerDeck(nextState, playerId);
      nextState.pendingDeckSearch = null;
      return nextState;
    }

    case 'CLOSE_REVEALED_CARD': {
      nextState.revealedCard = null;
      return nextState;
    }

    case 'VAIRINA_RETIRE_CONFIRM': {
      if (!nextState.pendingVairinaRetire || nextState.pendingVairinaRetire.attackerPlayerId !== playerId) return state;
      const { soulIndices, targetOpponentRcZone } = action;

      if (player.soul.length < 2) {
        nextState.pendingVairinaRetire = null;
        return state;
      }

      const targetUnit = opponent.rearguards[targetOpponentRcZone as keyof typeof opponent.rearguards];
      if (!targetUnit) {
        nextState.pendingVairinaRetire = null;
        return state;
      }

      // Resist / Protect Check: "ทริกสตาร์", "นํ้าตาล", "ไซเบอร์ เอเทอร์นิตี้ ดราก้อน", Valstrax G1 protection
      if (isProtectedFromOpponentChoice(opponent, targetOpponentRcZone)) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🚫 ไม่สามารถเลือก ${targetUnit.card.name} ได้เนื่องจากมีความสามารถป้องกันการเลือก (Resist / Cannot be chosen)!`,
          'SKILL'
        );
        return nextState;
      }

      const hasExplicitSoul = Boolean(
        soulIndices &&
          soulIndices.length === 2 &&
          soulIndices[0] !== soulIndices[1] &&
          soulIndices.every((i) => i >= 0 && i < player.soul.length)
      );
      if (playerId !== 'bot-player' && !costSelection && !hasExplicitSoul) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'จ่าย COST: เวลรีนา (SB 2)',
          'เลือกการ์ดในโซล 2 ใบเพื่อจ่าย Soul Blast (2) รีไทร์เรียร์การ์ดคู่แข่ง',
          [{ kind: 'SB', count: 2, label: 'Soul Blast (2)' }],
          action,
          true
        );
        return nextState;
      }

      const sbRes = applySoulBlast(player, 2, costSelection?.sbIndices ?? (soulIndices && soulIndices.length === 2 ? soulIndices : undefined));
      if (!sbRes) return state;

      // Retire opponent's rear-guard
      opponent.drop.push(targetUnit.card);
      if (targetUnit.originalDressUnit) {
        opponent.drop.push(targetUnit.originalDressUnit);
      }
      opponent.rearguards[targetOpponentRcZone as keyof typeof opponent.rearguards] = null;

      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `🔥 [เวลรีนา] จ่าย [SB(2)] ➔ รีไทร์ ${targetUnit.card.name} จาก ${targetOpponentRcZone.replace('RC_', '')} ของคู่แข่งลง Drop Zone!`,
        'SKILL'
      );

      nextState.pendingVairinaRetire = null;
      return nextState;
    }

    case 'VAIRINA_RETIRE_CANCEL': {
      nextState.pendingVairinaRetire = null;
      return nextState;
    }

    case 'DECLARE_GUARD': {
      if (!nextState.currentAttack || nextState.currentAttack.step !== 'GUARD_STEP') return state;
      if (nextState.activePlayerId === playerId) return state; // Defender guards
      if (hasPendingAttackSkillPrompts(nextState)) return state;

      const { handCardIndices, interceptZones, discardForSentinelIndex, tolpazPayRideDeckCost, tolpazCostSources, elmedaPayRideDeckCost, elmedaCostSources } = action;
      if (player.cannotInterceptThisTurn && interceptZones && interceptZones.length > 0) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🚫 เอฟเฟกต์ของ [สาวน้อยผู้ผูกมัดความรัก มาร์กาเร็ต]: คุณไม่สามารถอินเตอร์เซปต์ได้ในเทิร์นนี้!`,
          'ATTACK'
        );
      }
      const minHandGuard = player.guardMinHandCardsThisTurn || 0;
      if (minHandGuard > 0 && handCardIndices.length > 0 && handCardIndices.length < minHandGuard) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🚫 เอฟเฟกต์ของ [ราชันอสูรวารีเกล็ดทอง ลูดรอธ]: ต้องคอลการ์ดจากบนมือลง GC พร้อมกันอย่างน้อย ${minHandGuard} ใบ!`,
          'ATTACK'
        );
        return state;
      }

      // Check Dragstrider guard restriction: cannot call Grade 1+ from hand to GC
      const guardBlockMinGrade = nextState.currentAttack.guardBlockMinGrade;
      if (typeof guardBlockMinGrade === 'number') {
        const blockedCardIdx = handCardIndices.find((idx) => {
          const c = player.hand[idx];
          return c && c.cardType !== 'BLITZ_ORDER' && c.grade >= guardBlockMinGrade;
        });
        if (blockedCardIdx !== undefined) {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🚫 เอฟเฟกต์ของ [แดรกสไตรเดอร์, ลูอาร์ด]: ไม่สามารถคอลการ์ดเกรด ${guardBlockMinGrade} ขึ้นไปจากบนมือลงบน (GC) ได้!`,
            'ATTACK'
          );
          return state;
        }
      }

      let totalShieldAdded = 0;
      const guardedCards: Card[] = [];

      // Check opponent vanguard grade
      const oppVgGrade = opponent.vanguard?.card.grade || 0;
      const hasRitual3 = hasRitual(player, 3);

      // Intercept from front-row G2 rear-guards, Manhattan Cafe with Tachyon VG, Cyber Eternity Dragon (GB2 + Cyber Crest), or Preservation Angel (Ritual 3)
      if (!player.cannotInterceptThisTurn && interceptZones && interceptZones.length > 0) {
        const vgHasTachyon = player.vanguard && (player.vanguard.card.name.includes('ทาคิออน') || player.vanguard.card.name.toLowerCase().includes('tachyon'));
        const hasCyberCrest = hasCyberEndCrest(player);
        const gbCount = getGenerationBreakCount(player);
        const faceDownDamageCount = player.damage.filter((d) => !d.isFaceUp).length;
        interceptZones.forEach((z) => {
          const unit = player.rearguards[z as keyof typeof player.rearguards];
          if (!unit) return;
          const isCafe = (unit.card.id === 'manhattan-cafe' || unit.card.name.includes('แมนฮัตตัน คาเฟ่')) && vgHasTachyon;
          const isCyberEternity =
            (unit.card.id.startsWith('bg-cyber-eternity') || unit.card.name.includes('เอเทอร์นิตี้')) &&
            hasCyberCrest &&
            gbCount >= 2;
          const isPreservationAngel =
            (unit.card.id.startsWith('keter-preservation-angel') || unit.card.name === 'พรีเซอเวชั่น•แองเจิล') &&
            hasRitual3 &&
            isFrontRowZone(z);
          const isG2Front = (z === 'RC_FRONT_LEFT' || z === 'RC_FRONT_RIGHT') && unit.card.grade === 2;

          if (isCafe || isCyberEternity || isPreservationAngel || isG2Front) {
            let shieldVal = isCafe
              ? 10000
              : isPreservationAngel
                ? (unit.card.shield || 5000) + 5000
                : isCyberEternity
                  ? 5000 + (faceDownDamageCount >= 2 ? 5000 : 0)
                  : 5000;
            if (isKingLudroth(unit.card) && oppVgGrade >= 3) {
              shieldVal += 5000;
            }
            if ((unit.card.id.startsWith('ds-kitschpeak-griffon') || unit.card.name.includes('คิทช์พีค')) && hasCriticalInBindZone(player)) {
              shieldVal += 5000;
            }
            const interceptCard: Card = { ...unit.card, shield: shieldVal };
            guardedCards.push(interceptCard);
            totalShieldAdded += shieldVal;
            if (unit.originalDressUnits) player.drop.push(...unit.originalDressUnits);
            else if (unit.originalDressUnit) player.drop.push(unit.originalDressUnit);
            player.rearguards[z as keyof typeof player.rearguards] = null;
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `🛡️ [อินเตอร์เซปต์ (Intercept)] ${unit.card.name} เคลื่อนพลจาก ${z.replace('RC_', '')} ขึ้นมาเป็นการ์เดียน (+${shieldVal.toLocaleString()} Shield)!`,
              'ATTACK'
            );
          }
        });
      }

      // Guard from hand
      const selectedHandCards = handCardIndices
        .filter((i) => i >= 0 && i < player.hand.length)
        .map((i) => player.hand[i]);
      const blitzOrdersSelected = selectedHandCards.filter((c) => c.cardType === 'BLITZ_ORDER');
      if (blitzOrdersSelected.length > 0) {
        if (player.playedBlitzOrderThisTurn || blitzOrdersSelected.length > 1) {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `❌ กฎเหล็กการเล่น Order: คุณสามารถเล่น Blitz Order ได้เพียงเทิร์นละ 1 ใบเท่านั้น!`,
            'SKILL'
          );
          return state;
        }
      }
      const elementariaInSelection = selectedHandCards.find((c) => isElementariaSanctitude(c));
      if (elementariaInSelection) {
        const elemCheck = canPlayElementariaSanctitude(player, opponent);
        if (!elemCheck.canPlay) {
          return state;
        }
        if (
          !elemCheck.isFree &&
          (discardForSentinelIndex === undefined ||
            discardForSentinelIndex < 0 ||
            discardForSentinelIndex >= player.hand.length - handCardIndices.length)
        ) {
          return state;
        }
      }

      // Optional Tolpaz / Elmeda GC skill payment (return 2 originally Ride Deck cards from Soul/Drop -> +15000 Shield)
      let tolpazPaidCount = 0;
      const tolpazGuardingCount = selectedHandCards.filter(
        (c) => c.id.startsWith('keter-tolpaz') || c.name === 'สัตว์อัญมณีเหลือง ทอลพาส'
      ).length;
      if (tolpazGuardingCount > 0 && tolpazPayRideDeckCost) {
        const eligible = getTolpazEligibleRideDeckCards(player);
        const chosenSources =
          tolpazCostSources && tolpazCostSources.length >= 2
            ? tolpazCostSources.slice(0, 2)
            : eligible.slice(0, 2).map((x) => ({ source: x.source, index: x.index }));
        if (chosenSources.length >= 2) {
          const validChosen = chosenSources.filter((s) =>
            s.source === 'SOUL'
              ? s.index >= 0 && s.index < player.soul.length && player.soul[s.index].isOriginallyRideDeck
              : s.index >= 0 && s.index < player.drop.length && player.drop[s.index].isOriginallyRideDeck
          );
          if (validChosen.length >= 2) {
            const soulIdxs = Array.from(new Set(validChosen.filter((x) => x.source === 'SOUL').map((x) => x.index))).sort((a, b) => b - a);
            const dropIdxs = Array.from(new Set(validChosen.filter((x) => x.source === 'DROP').map((x) => x.index))).sort((a, b) => b - a);
            if (soulIdxs.length + dropIdxs.length >= 2) {
              const returnedNames: string[] = [];
              soulIdxs.forEach((i) => {
                const c = player.soul.splice(i, 1)[0];
                player.rideDeck.push({ ...c, isFaceUp: true });
                returnedNames.push(c.name);
              });
              dropIdxs.forEach((i) => {
                const c = player.drop.splice(i, 1)[0];
                player.rideDeck.push({ ...c, isFaceUp: true });
                returnedNames.push(c.name);
              });
              tolpazPaidCount = 1;
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✨ สกิล [AUTO][GC] ของ [สัตว์อัญมณีเหลือง ทอลพาส]: คืนการ์ดไรด์เด็ค [${returnedNames.join(', ')}] ➔ ได้รับ [Shield]+15,000!`,
                'SKILL'
              );
            }
          }
        }
      }

      let elmedaPaidCount = 0;
      const elmedaGuardingCount = selectedHandCards.filter((c) => isElmedaCard(c)).length;
      if (elmedaGuardingCount > 0 && elmedaPayRideDeckCost) {
        const eligible = getTolpazEligibleRideDeckCards(player);
        const chosenSources =
          elmedaCostSources && elmedaCostSources.length >= 2
            ? elmedaCostSources.slice(0, 2)
            : eligible.slice(0, 2).map((x) => ({ source: x.source, index: x.index }));
        if (chosenSources.length >= 2) {
          const validChosen = chosenSources.filter((s) =>
            s.source === 'SOUL'
              ? s.index >= 0 && s.index < player.soul.length && player.soul[s.index].isOriginallyRideDeck
              : s.index >= 0 && s.index < player.drop.length && player.drop[s.index].isOriginallyRideDeck
          );
          if (validChosen.length >= 2) {
            const soulIdxs = Array.from(new Set(validChosen.filter((x) => x.source === 'SOUL').map((x) => x.index))).sort((a, b) => b - a);
            const dropIdxs = Array.from(new Set(validChosen.filter((x) => x.source === 'DROP').map((x) => x.index))).sort((a, b) => b - a);
            if (soulIdxs.length + dropIdxs.length >= 2) {
              const returnedNames: string[] = [];
              soulIdxs.forEach((i) => {
                const c = player.soul.splice(i, 1)[0];
                player.rideDeck.push({ ...c, isFaceUp: true });
                returnedNames.push(c.name);
              });
              dropIdxs.forEach((i) => {
                const c = player.drop.splice(i, 1)[0];
                player.rideDeck.push({ ...c, isFaceUp: true });
                returnedNames.push(c.name);
              });
              elmedaPaidCount = 1;
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `💚 สกิล [AUTO][GC] ของ [สัตว์อัญมณีเขียว เอลเมด้า]: คืนการ์ดไรด์เด็ค [${returnedNames.join(', ')}] ➔ ได้รับ [Shield]+15,000!`,
                'SKILL'
              );
            }
          }
        }
      }

      const remainingHand: Card[] = [];
      const guardedLogLabels: string[] = [];
      const elementariaCards: Card[] = [];
      const hasCyberCrestGuard = hasCyberEndCrest(player);
      const gbCountGuard = getGenerationBreakCount(player);
      const faceDownDmgGuard = player.damage.filter((d) => !d.isFaceUp).length;
      let tolpazBonusApplied = 0;
      let elmedaBonusApplied = 0;
      player.hand.forEach((card, idx) => {
        if (handCardIndices.includes(idx)) {
          if (isElementariaSanctitude(card)) {
            elementariaCards.push(card);
            guardedLogLabels.push(`${card.name} (Blitz Order)`);
            return;
          }
          let effShield = card.shield || 0;
          // Front trigger CONT [G] skill (Parama / Enpyro / Alpacc / Natalia / Madlady): If opponent VG is G3+, +5000 Shield
          if (
            oppVgGrade >= 3 &&
            (card.id === 'de-tr-02' ||
              card.id === 'bg-tr-enpyro' ||
              card.id.startsWith('keter-tr-alpacc') ||
              card.id.startsWith('ds-tr-natalia') ||
              card.name.includes('พราม่า') ||
              card.name.includes('เอนไพโอ') ||
              card.name.includes('อัลแพค') ||
              card.name.includes('นาตาเลีย') ||
              card.triggerType === 'FRONT')
          ) {
            effShield += 5000;
          }
          // Flare Veil Dragon (de-tr-03), Ameliorate Connector (bg-tr-ameliorate), Prolobi (keter-tr-prolobi), Rylee (ds-tr-rylee), Lena (sto-tr-lena): CONT[GC]: If opponent VG is G3+, +5000 Shield
          if (
            oppVgGrade >= 3 &&
            (card.id.startsWith('de-tr-03') ||
              card.name.includes('แฟลร์เวล') ||
              card.name.includes('Flare Veil') ||
              card.id.startsWith('bg-tr-ameliorate') ||
              card.name.includes('อาเมลิโอเรท') ||
              card.id.startsWith('keter-tr-prolobi') ||
              card.name.includes('โพรโรบิ') ||
              card.id.startsWith('ds-tr-rylee') ||
              card.name.includes('ไรลี') ||
              isLenaTriggerCard(card))
          ) {
            effShield += 5000;
          }
          // Kitschpeak Griffon (ds-kitschpeak-griffon): CONT[GC]: If Critical trigger in bind zone -> +5000 Shield
          if (
            hasCriticalInBindZone(player) &&
            (card.id.startsWith('ds-kitschpeak-griffon') || card.name.includes('คิทช์พีค'))
          ) {
            effShield += 5000;
          }
          if (
            hasCyberCrestGuard &&
            gbCountGuard >= 2 &&
            faceDownDmgGuard >= 2 &&
            (card.id.startsWith('bg-cyber-eternity') || card.name.includes('เอเทอร์นิตี้'))
          ) {
            effShield += 5000;
          }
          // King Ludroth (de-ludroth-king): CONT[GC]: If opponent VG is G3+, +5000 Shield
          if (oppVgGrade >= 3 && isKingLudroth(card)) {
            effShield += 5000;
          }
          // Preservation Angel (keter-preservation-angel): CONT[GC] Ritual 3: +5000 Shield
          if (
            hasRitual3 &&
            (card.id.startsWith('keter-preservation-angel') || card.name === 'พรีเซอเวชั่น•แองเจิล')
          ) {
            effShield += 5000;
          }
          // Tolpaz (keter-tolpaz): AUTO[GC] +15000 Shield when cost paid
          if (
            tolpazBonusApplied < tolpazPaidCount &&
            (card.id.startsWith('keter-tolpaz') || card.name === 'สัตว์อัญมณีเหลือง ทอลพาส')
          ) {
            effShield += 15000;
            tolpazBonusApplied++;
          }
          // Elmeda (sto-elmeda): AUTO[GC] +15000 Shield when cost paid
          if (elmedaBonusApplied < elmedaPaidCount && isElmedaCard(card)) {
            effShield += 15000;
            elmedaBonusApplied++;
          }
          totalShieldAdded += effShield;
          guardedCards.push(card);
          guardedLogLabels.push(`${card.name} (+${effShield.toLocaleString()})`);
        } else {
          remainingHand.push(card);
        }
      });
      player.hand = remainingHand;
      player.guardianZone.push(...guardedCards);
      if (blitzOrdersSelected.length > 0) {
        player.playedBlitzOrderThisTurn = true;
      }
      if (elementariaCards.length > 0) {
        player.removedFromGameZone.push(...elementariaCards);
      }

      // Check Sentinel (พิทักษ์)
      const sentinelCard = elementariaCards[0] || guardedCards.find((c) => isSentinelCard(c));
      const hasSentinel = Boolean(sentinelCard);
      const sentinelName = sentinelCard?.name || 'พิทักษ์';
      let sentinelActivated = false;
      if (hasSentinel) {
        if (elementariaCards.length > 0 && hasTripleDrive(opponent?.vanguard)) {
          nextState.currentAttack.isProtectedBySentinel = true;
          nextState.currentAttack.sentinelCardName = sentinelName;
          sentinelActivated = true;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🛡️ เล่น Blitz Order [${sentinelName}]: แวนการ์ดคู่แข่งมีทริปเปิลไดรฟ์ ใช้งานฟรี! ยูนิตที่ถูกโจมตีจะไม่ถูกฮิท และนำการ์ดใบนี้ออกจากเกม!`,
            'SKILL'
          );
        } else if (discardForSentinelIndex !== undefined && discardForSentinelIndex >= 0 && discardForSentinelIndex < player.hand.length) {
          const costCard = player.hand.splice(discardForSentinelIndex, 1)[0];
          player.drop.push(costCard);
          nextState.currentAttack.isProtectedBySentinel = true;
          nextState.currentAttack.sentinelCardName = sentinelName;
          sentinelActivated = true;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            elementariaCards.length > 0
              ? `🛡️ เล่น Blitz Order [${sentinelName}]: จ่าย COST ทิ้ง [${costCard.name}] ➔ ป้องกัน 100% ยูนิตที่ถูกโจมตีจะไม่ถูกฮิท และนำการ์ดใบนี้ออกจากเกม!`
              : `🛡️ สกิล [พิทักษ์] ของ ${sentinelName}: จ่าย COST ทิ้ง [${costCard.name}] ➔ ป้องกัน 100% ยูนิตที่ถูกโจมตีจะไม่ถูกฮิท!`,
            'SKILL'
          );
        } else if (elementariaCards.length === 0 && player.hand.length === 0) {
          nextState.currentAttack.isProtectedBySentinel = true;
          nextState.currentAttack.sentinelCardName = sentinelName;
          sentinelActivated = true;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🛡️ สกิล [พิทักษ์] ของ ${sentinelName}: ป้องกัน 100% ยูนิตที่ถูกโจมตีจะไม่ถูกฮิท!`,
            'SKILL'
          );
        }
      }

      nextState.currentAttack.guardedAmount += totalShieldAdded;
      nextState.currentAttack.totalDefenderPower += totalShieldAdded;

      if (!sentinelActivated) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🛡️ Guarded with ${guardedLogLabels.join(', ')}. Defender total power: ${nextState.currentAttack.totalDefenderPower.toLocaleString()}.`,
          'ATTACK'
        );
      }

      // Proceed to Drive step if attacker is VC, else Damage step
      if (nextState.currentAttack.remainingDrives > 0) {
        nextState.currentAttack.step = 'DRIVE_STEP';
      } else {
        nextState.currentAttack.step = 'DAMAGE_STEP';
      }

      return nextState;
    }

    case 'PASS_GUARD': {
      if (!nextState.currentAttack || nextState.currentAttack.step !== 'GUARD_STEP') return state;
      if (nextState.activePlayerId === playerId) return state;
      if (hasPendingAttackSkillPrompts(nextState) || nextState.pendingParilisGuard) return state;

      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `No guard declared. (Defender power: ${nextState.currentAttack.totalDefenderPower.toLocaleString()})`,
        'ATTACK'
      );

      if (nextState.currentAttack.remainingDrives > 0) {
        nextState.currentAttack.step = 'DRIVE_STEP';
      } else {
        nextState.currentAttack.step = 'DAMAGE_STEP';
      }

      return nextState;
    }

    case 'PERFORM_DRIVE_CHECK': {
      if (!nextState.currentAttack || nextState.currentAttack.step !== 'DRIVE_STEP') return state;
      if (nextState.activePlayerId !== playerId) return state;
      if (nextState.pendingCheckReveal || nextState.activeTrigger) return state;

      if (player.deck.length === 0) {
        if (nextState.isTestMode) {
          nextState.currentAttack.remainingDrives = 0;
          nextState.currentAttack.step = 'DAMAGE_STEP';
          return nextState;
        }
        nextState.winnerPlayerId = opponentId;
        nextState.winReason = `${player.name} decked out during Drive Check!`;
        nextState.status = 'FINISHED';
        return nextState;
      }

      const revealedCard = player.deck.shift()!;
      player.triggerZone = revealedCard;
      nextState.currentAttack.remainingDrives--;

      const totalDrives = nextState.currentAttack.driveCount || 1;
      const checkIndex = Math.max(1, totalDrives - nextState.currentAttack.remainingDrives);

      nextState.pendingCheckReveal = {
        id: `drive-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        playerId,
        card: revealedCard,
        isDamageCheck: false,
        checkIndex,
        totalChecks: totalDrives,
      };

      if (revealedCard.triggerType) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ DRIVE CHECK (${checkIndex}/${totalDrives}): [${revealedCard.triggerType} TRIGGER] ${revealedCard.name}!`,
          'TRIGGER'
        );
      } else {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ Drive Check (${checkIndex}/${totalDrives}): ${revealedCard.name} (G${revealedCard.grade}, Normal unit).`,
          'ATTACK'
        );
      }
      return nextState;
    }

    case 'COMPLETE_CHECK_REVEAL': {
      if (!nextState.pendingCheckReveal) return state;
      if (action.revealId && action.revealId !== nextState.pendingCheckReveal.id) return state;

      const reveal = nextState.pendingCheckReveal;
      nextState.pendingCheckReveal = null;

      const recipient = nextState.players[reveal.playerId];
      if (!recipient) return nextState;
      const oppId = nextState.playerOrder.find((id) => id !== reveal.playerId) || '';
      const card = reveal.card;

      if (reveal.isSoulCharge) {
        recipient.soul.push(card);
        recipient.triggerZone = null;

        const psc = nextState.pendingSoulCharge;
        if (psc && psc.playerId === reveal.playerId) {
          psc.chargedCards.push(card);
          if (psc.remainingCount > 0 && recipient.deck.length > 0) {
            psc.remainingCount -= 1;
            const nextCard = recipient.deck.shift()!;
            recipient.triggerZone = nextCard;
            nextState.pendingCheckReveal = {
              id: `sc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              playerId: reveal.playerId,
              card: nextCard,
              isDamageCheck: false,
              isSoulCharge: true,
              checkIndex: psc.chargedCards.length + 1,
              totalChecks: psc.totalCount,
            };
            return nextState;
          }
          const { purpose, chargedCards, meta } = psc;
          nextState.pendingSoulCharge = null;
          finalizeSoulChargeSequence(nextState, reveal.playerId, purpose, chargedCards, meta);
        }
        return nextState;
      }

      if (card.triggerType) {
        recipient.triggerZone = card;
        nextState.activeTrigger = {
          triggerCard: card,
          triggerType: card.triggerType,
          isDamageCheck: reveal.isDamageCheck,
          recipientPlayerId: reveal.playerId,
        };
        return nextState;
      }

      // Normal card (no trigger effect)
      if (!reveal.isDamageCheck) {
        recipient.hand.push(card);
        recipient.triggerZone = null;

        if (nextState.currentAttack && nextState.currentAttack.step === 'DRIVE_STEP') {
          if (nextState.currentAttack.remainingDrives === 0) {
            nextState.currentAttack.step = 'DAMAGE_STEP';
          }
        }
        return nextState;
      }

      // Damage check normal card -> place face-up into Damage Zone
      const hadFiveBeforePush = recipient.damage.length === 5;
      recipient.damage.push({ card, isFaceUp: true });
      recipient.triggerZone = null;
      nextState.logs = logEvent(
        nextState.logs,
        reveal.playerId,
        recipient.name,
        `Damage check: ${card.name} placed into Damage Zone (${recipient.damage.length}/6).`,
        'DAMAGE'
      );
      if (!hadFiveBeforePush && recipient.damage.length === 5) {
        maybeLogRuinedPinnacleAutoDiscount(nextState, reveal.playerId);
      }

      if (!nextState.isTestMode && recipient.damage.length >= 6) {
        nextState.winnerPlayerId = oppId;
        nextState.winReason = `${recipient.name} has taken 6 damage!`;
        nextState.status = 'FINISHED';
        recipient.drop.push(...recipient.guardianZone);
        recipient.guardianZone = [];
        if (nextState.currentAttack) nextState.currentAttack.step = 'DONE';
        return nextState;
      }

      if (!reveal.isSkillDamage && nextState.currentAttack && nextState.currentAttack.step === 'DAMAGE_STEP') {
        if ((nextState.currentAttack.pendingDamageCount || 0) <= 0) {
          nextState.currentAttack.step = 'DONE';
        }
      }

      return nextState;
    }

    case 'RESOLVE_TRIGGER_TARGET': {
      if (!nextState.activeTrigger) return state;
      const trigger = nextState.activeTrigger;
      const recipient = nextState.players[trigger.recipientPlayerId];
      if (!recipient) return state;

      const { powerZone, criticalZone } = action;
      const triggerType = trigger.triggerType;
      const card = trigger.triggerCard;

      const addTriggerPowerToActiveBattle = (zone: UnitZone, bonus: number) => {
        const atk = nextState.currentAttack;
        if (!atk || nextState.activePlayerId !== trigger.recipientPlayerId || bonus === 0) return;
        if (atk.attackerZone === zone) {
          atk.totalAttackerPower += bonus;
        } else if (atk.boostZone === zone || atk.boostZones?.includes(zone)) {
          atk.totalAttackerPower += bonus;
          atk.boostPowerContributed = (atk.boostPowerContributed || 0) + bonus;
        }
      };

      // 1. FRONT TRIGGER: +10,000 Power to all front row units
      if (triggerType === 'FRONT') {
        if (recipient.vanguard) recipient.vanguard.tempPower += 10000;
        if (recipient.rearguards.RC_FRONT_LEFT) recipient.rearguards.RC_FRONT_LEFT.tempPower += 10000;
        if (recipient.rearguards.RC_FRONT_RIGHT) recipient.rearguards.RC_FRONT_RIGHT.tempPower += 10000;

        if (recipient.vanguard) addTriggerPowerToActiveBattle('VC', 10000);
        if (recipient.rearguards.RC_FRONT_LEFT) addTriggerPowerToActiveBattle('RC_FRONT_LEFT', 10000);
        if (recipient.rearguards.RC_FRONT_RIGHT) addTriggerPowerToActiveBattle('RC_FRONT_RIGHT', 10000);

        nextState.logs = logEvent(
          nextState.logs,
          trigger.recipientPlayerId,
          recipient.name,
          `✦ FRONT TRIGGER: ${card.name}! เพิ่มพลัง +10,000 ให้กับยูนิตแถวหน้าทั้งหมดในสนาม!`,
          'TRIGGER'
        );
      } else {
        // Check Heal cost prompt BEFORE mutating tempPower / totalAttackerPower so power buff is never applied twice
        const isBlessfavorDrive = triggerType === 'OVER' && !trigger.isDamageCheck && isBlessfavorOt(card);
        if (triggerType === 'HEAL' || isBlessfavorDrive) {
          const oppIdCheck = nextState.playerOrder.find((id) => id !== trigger.recipientPlayerId) || '';
          const oppCheck = nextState.players[oppIdCheck];
          const canHealNow = isBlessfavorDrive
            ? recipient.damage.length > 0
            : Boolean(oppCheck && recipient.damage.length >= oppCheck.damage.length && recipient.damage.length > 0);
          if (
            canHealNow &&
            trigger.recipientPlayerId !== 'bot-player' &&
            !costSelection
          ) {
            nextState.pendingCostPrompt = buildCostPrompt(
              trigger.recipientPlayerId,
              triggerType === 'OVER' ? `${card.name}: เลือกดาเมจที่ต้องการฟื้นฟู` : `HEAL TRIGGER: เลือกดาเมจที่ต้องการฟื้นฟู`,
              `เลือกการ์ดใน Damage Zone 1 ใบ (หงายหรือคว่ำก็ได้) เพื่อส่งลง Drop Zone`,
              [{ kind: 'HEAL', count: 1, label: 'Heal Damage (1)' }],
              action,
              false
            );
            return nextState;
          }
        }

        // All other triggers: Choose 1 unit on field for Power buff
        const pZone: UnitZone = powerZone || 'VC';
        const pUnit = pZone === 'VC' ? recipient.vanguard : recipient.rearguards[pZone as keyof typeof recipient.rearguards];
        const powerBonus = triggerType === 'OVER' ? 100000000 : 10000;

        if (pUnit) {
          pUnit.tempPower += powerBonus;
          addTriggerPowerToActiveBattle(pZone, powerBonus);
        } else if (recipient.vanguard) {
          recipient.vanguard.tempPower += powerBonus;
          addTriggerPowerToActiveBattle('VC', powerBonus);
        }

        const pUnitName = pUnit ? pUnit.card.name : (recipient.vanguard?.card.name || 'แวนการ์ด');
        const pZoneLabel = pZone === 'VC' ? 'แวนการ์ด (VC)' : pZone.replace('RC_', '');

        if (triggerType === 'CRITICAL') {
          // CRITICAL TRIGGER: Must select 1 unit for +10,000 Power AND 1 unit (can be same) for +1 Critical
          const cZone: UnitZone = criticalZone || pZone || 'VC';
          const cUnit = cZone === 'VC' ? recipient.vanguard : recipient.rearguards[cZone as keyof typeof recipient.rearguards];
          if (cUnit) {
            cUnit.tempCritical += 1;
          } else if (recipient.vanguard) {
            recipient.vanguard.tempCritical += 1;
          }

          const cUnitName = cUnit ? cUnit.card.name : (recipient.vanguard?.card.name || 'แวนการ์ด');
          const cZoneLabel = cZone === 'VC' ? 'แวนการ์ด (VC)' : cZone.replace('RC_', '');

          nextState.logs = logEvent(
            nextState.logs,
            trigger.recipientPlayerId,
            recipient.name,
            `✦ CRITICAL TRIGGER: ${card.name}! มอบ +10,000 Power ให้ [${pZoneLabel}] ${pUnitName} และมอบ +1 Critical ให้ [${cZoneLabel}] ${cUnitName}!`,
            'TRIGGER'
          );
        } else if (triggerType === 'DRAW') {
          drawCardFromDeckToHand(nextState, trigger.recipientPlayerId);
          nextState.logs = logEvent(
            nextState.logs,
            trigger.recipientPlayerId,
            recipient.name,
            `✦ DRAW TRIGGER: ${card.name}! มอบ +10,000 Power ให้ [${pZoneLabel}] ${pUnitName} และจั่วการ์ด 1 ใบขึ้นมือ!`,
            'TRIGGER'
          );
        } else if (triggerType === 'HEAL') {
          const oppId = nextState.playerOrder.find((id) => id !== trigger.recipientPlayerId) || '';
          const opp = nextState.players[oppId];
          if (opp && recipient.damage.length >= opp.damage.length && recipient.damage.length > 0) {
            let healIdx = costSelection?.healIndices?.[0] ?? action.healDamageIndex ?? (recipient.damage.length - 1);
            if (healIdx < 0 || healIdx >= recipient.damage.length) {
              healIdx = recipient.damage.length - 1;
            }
            const healed = recipient.damage.splice(healIdx, 1)[0];
            recipient.drop.push(healed.card);
            nextState.logs = logEvent(
              nextState.logs,
              trigger.recipientPlayerId,
              recipient.name,
              `✦ HEAL TRIGGER: ${card.name}! มอบ +10,000 Power ให้ [${pZoneLabel}] ${pUnitName} และฟื้นฟู 1 ดาเมจ (เลือกส่ง ${healed.card.name} สล็อต #${healIdx + 1} ลงดรอปโซน)!`,
              'TRIGGER'
            );
          } else {
            nextState.logs = logEvent(
              nextState.logs,
              trigger.recipientPlayerId,
              recipient.name,
              `✦ HEAL TRIGGER: ${card.name}! มอบ +10,000 Power ให้ [${pZoneLabel}] ${pUnitName} (จำนวนดาเมจไม่มากกว่าคู่แข่ง จึงไม่ฟื้นฟู)`,
              'TRIGGER'
            );
          }
        } else if (triggerType === 'OVER') {
          // Common Over Trigger effects (both Drive and Damage Check):
          // 1. +100,000,000 Power to chosen unit (already applied above)
          // 2. Draw 1 card from deck
          drawCardFromDeckToHand(nextState, trigger.recipientPlayerId);

          let extraEffectMsg = '';

          // 1. Dragon Empire specific effect (Olbaria / Dragon Empire OT):
          // ONLY on Drive Check: Stand Vanguard! (Damage check does NOT stand)
          const isDragonEmpire =
            card.nation === 'Dragon Empire' ||
            (recipient.nation === 'Dragon Empire' && card.nation === 'None' && !card.id.startsWith('ot-'));
          const canStand = !trigger.isDamageCheck && isDragonEmpire;
          if (canStand && recipient.vanguard) {
            recipient.vanguard.isRested = false;
            extraEffectMsg += ' และสั่ง [Stand] แวนการ์ด (ความสามารถเสริม Dragon Empire)!';
          }

          // 1b. Brandt Gate OT: Star Aggression, Eldobreath (bg-tr-eldobreath):
          // ONLY on Drive Check: Double Power and Critical of ALL your front-row units until end of turn!
          if (!trigger.isDamageCheck && (card.id === 'bg-tr-eldobreath' || card.name.includes('เอล่า') || card.name.includes('กองยานสุริยะ'))) {
            const frontZones: UnitZone[] = ['VC', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT'];
            const doubledNames: string[] = [];
            frontZones.forEach((fz) => {
              const unit = fz === 'VC' ? recipient.vanguard : recipient.rearguards[fz as keyof typeof recipient.rearguards];
              if (unit) {
                const currentPower = unit.card.power + (unit.heartCard?.power || 0) + unit.tempPower;
                const currentCrit = (unit.card.critical || 1) + unit.tempCritical;
                unit.tempPower += currentPower;
                unit.tempCritical += currentCrit;
                addTriggerPowerToActiveBattle(fz, currentPower);
                doubledNames.push(unit.card.name);
              }
            });
            if (doubledNames.length > 0) {
              extraEffectMsg += ` และเพิ่ม [Power] และ [Critical] ของยูนิตแถวหน้าทั้งหมด (${doubledNames.length} ใบ) เป็น 2 เท่า จนจบเทิร์น!`;
            }
          }

          // 2. Spiritual King of Ignition, Valnout (ot-valnout):
          // ONLY on Drive Check: Choose 1 standing RG on RC -> gains "AUTO[RC] 1/Turn: at end of battle attacks, Stand this unit"
          if (!trigger.isDamageCheck && (card.id === 'ot-valnout' || card.name.includes('วอลเนาท์'))) {
            const standingRgZones = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_RIGHT', 'RC_BACK_CENTER'] as UnitZone[]).filter(
              (z) => recipient.rearguards[z as keyof typeof recipient.rearguards] && !recipient.rearguards[z as keyof typeof recipient.rearguards]!.isRested
            );
            if (standingRgZones.length > 0) {
              const preferredZone = action.overTriggerSecondaryZone;
              const targetZone = (preferredZone && standingRgZones.includes(preferredZone))
                ? preferredZone
                : standingRgZones[0];
              const rg = recipient.rearguards[targetZone as keyof typeof recipient.rearguards]!;
              rg.hasValnoutRestand = true;
              rg.valnoutUsedThisTurn = false;
              extraEffectMsg += ` และมอบความสามารถ [AUTO[RC] 1/Turn: Stand หลังจบการต่อสู้ที่โจมตี] ให้กับ [${rg.card.name}] บนช่อง ${targetZone.replace('RC_', '')}!`;
            } else {
              // Fallback: draw 1 card, then let player choose up to 1 unit from hand to call to RC
              drawCardFromDeckToHand(nextState, trigger.recipientPlayerId);
              const vgGradeVal = recipient.vanguard?.card.grade ?? 0;
              const callableEntries = recipient.hand
                .map((c, idx) => ({ c, idx }))
                .filter(
                  ({ c }) =>
                    !c.cardType.includes('ORDER') &&
                    c.cardType !== 'CREST' &&
                    c.cardType !== 'G_UNIT' &&
                    c.grade <= vgGradeVal
                );

              if (trigger.recipientPlayerId === 'bot-player') {
                if (callableEntries.length > 0) {
                  callableEntries.sort(
                    (a, b) =>
                      scoreBotCalledUnit(b.c, nextState.phase === 'BATTLE') -
                      scoreBotCalledUnit(a.c, nextState.phase === 'BATTLE')
                  );
                  const bestEntry = callableEntries[0];
                  const targetRc = pickSmartBotCallZone(
                    recipient,
                    bestEntry.c,
                    nextState.phase === 'BATTLE',
                    {
                      preferBackRow: shouldPreferBackRowForCard(bestEntry.c),
                      onlyOverwriteIfNeededOrUpgrade: true,
                    }
                  );
                  if (targetRc) {
                    const called = recipient.hand.splice(bestEntry.idx, 1)[0];
                    overwriteRcByAbility(nextState, trigger.recipientPlayerId, targetRc, {
                      instanceId: `unit-valnout-${trigger.recipientPlayerId}-${Date.now()}`,
                      card: called,
                      zone: targetRc,
                      isRested: false,
                      tempPower: 0,
                      tempCritical: 0,
                      placedThisTurn: true,
                    });
                    triggerRcCallByAbilitySkills(
                      nextState,
                      trigger.recipientPlayerId,
                      called,
                      targetRc,
                      false
                    );
                    extraEffectMsg += ` และจั่วการ์ด 1 ใบ พร้อมคอล [${called.name}] ลงช่อง ${targetRc.replace('RC_', '')}!`;
                  } else {
                    extraEffectMsg += ' และจั่วการ์ดเพิ่ม 1 ใบ!';
                  }
                } else {
                  extraEffectMsg += ' และจั่วการ์ดเพิ่ม 1 ใบ!';
                }
              } else if (callableEntries.length > 0) {
                nextState.pendingValnoutHandCall = { playerId: trigger.recipientPlayerId };
                extraEffectMsg += ' และจั่วการ์ด 1 ใบ (รอเลือกคอลการ์ดจากมือไม่เกิน 1 ใบลงช่อง RC)!';
              } else {
                extraEffectMsg += ' และจั่วการ์ดเพิ่ม 1 ใบ (ไม่มีการ์ดยูนิทที่คอลได้บนมือ)!';
              }
            }
          }

          // 3. Spiritual King of Aqua, Idosfaro (ot-idosfaro):
          // ONLY on Drive Check: Choose 1 card from Drop Zone to hand, and choose 1 unit to gain +1 Critical until end of turn!
          if (!trigger.isDamageCheck && (card.id === 'ot-idosfaro' || card.name.includes('อิดอสฟาโร'))) {
            let dropCardName = '';
            if (recipient.drop.length > 0) {
              const dropIdx = (action.overTriggerDropIndex !== undefined && action.overTriggerDropIndex >= 0 && action.overTriggerDropIndex < recipient.drop.length)
                ? action.overTriggerDropIndex
                : recipient.drop.length - 1;
              const picked = recipient.drop.splice(dropIdx, 1)[0];
              recipient.hand.push(picked);
              emitHandReveal(nextState, trigger.recipientPlayerId, [picked], 'DROP');
              dropCardName = picked.name;
            }
            const critZone: UnitZone = action.overTriggerSecondaryZone || pZone;
            const critUnit = critZone === 'VC' ? recipient.vanguard : recipient.rearguards[critZone as keyof typeof recipient.rearguards];
            const targetCritUnit = critUnit || pUnit || recipient.vanguard;
            if (targetCritUnit) {
              targetCritUnit.tempCritical += 1;
            }
            const critName = targetCritUnit?.card.name || pUnitName;
            extraEffectMsg += ` และเก็บ [${dropCardName || 'การ์ด'}] จาก Drop Zone ขึ้นมือ พร้อมมอบ [Critical]+1 ให้ [${critName}] จนจบเทิร์น!`;
          }

          // 4. Dark States OT: Galmage (ds-tr-ot-galmage):
          // ONLY on Drive Check: All your VGs get +10000 Power / +1 Critical during your turn for rest of fight!
          if (!trigger.isDamageCheck && (card.id.startsWith('ds-tr-ot-galmage') || card.name.includes('กอลเมจ'))) {
            if (!recipient.darkStatesOtVgBuffActive) {
              recipient.darkStatesOtVgBuffActive = true;
              if (nextState.currentAttack && nextState.activePlayerId === trigger.recipientPlayerId && nextState.currentAttack.attackerZone === 'VC') {
                nextState.currentAttack.totalAttackerPower += 10000;
              }
            }
            extraEffectMsg += ' และในเทิร์นของคุณ แวนการ์ดทั้งหมดของคุณได้รับ [Power]+10,000 / [Critical]+1 ตลอดทั้งไฟท์นี้!';
          }

          // 5. Stoicheia OT: Source Dragon Deity of Blessings, Blessfavor (sto-tr-ot-blessfavor):
          // ONLY on Drive Check: Draw +1 (total 2), chosen unit +1 Critical EOT, all front-row +10,000 Power EOT, if dmg > 0 -> Heal 1!
          if (!trigger.isDamageCheck && isBlessfavorOt(card)) {
            drawCardFromDeckToHand(nextState, trigger.recipientPlayerId);
            const critZone: UnitZone = action.overTriggerSecondaryZone || pZone;
            const critUnit = critZone === 'VC' ? recipient.vanguard : recipient.rearguards[critZone as keyof typeof recipient.rearguards];
            const targetCritUnit = critUnit || pUnit || recipient.vanguard;
            if (targetCritUnit) {
              targetCritUnit.tempCritical += 1;
            }
            const frontZones: UnitZone[] = ['VC', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT'];
            let buffedFrontCount = 0;
            frontZones.forEach((fz) => {
              const fu = fz === 'VC' ? recipient.vanguard : recipient.rearguards[fz as keyof typeof recipient.rearguards];
              if (fu) {
                fu.tempPower += 10000;
                buffedFrontCount++;
                addTriggerPowerToActiveBattle(fz, 10000);
              }
            });
            let healText = '';
            if (recipient.damage.length > 0) {
              let healIdx = costSelection?.healIndices?.[0] ?? action.healDamageIndex ?? (recipient.damage.length - 1);
              if (healIdx < 0 || healIdx >= recipient.damage.length) healIdx = recipient.damage.length - 1;
              const healed = recipient.damage.splice(healIdx, 1)[0];
              recipient.drop.push(healed.card);
              healText = ` และฟื้นฟู 1 ดาเมจ (${healed.card.name})`;
            }
            const critName = targetCritUnit?.card.name || pUnitName;
            extraEffectMsg += ` + ความสามารถเสริม Drive Check: จั่วเพิ่ม 1 ใบ (รวม 2 ใบ), มอบ [Critical]+1 ให้ [${critName}], แถวหน้าทั้งหมด (${buffedFrontCount} ใบ) +10,000 Power${healText}!`;
          }

          if (trigger.isDamageCheck && !extraEffectMsg) {
            extraEffectMsg = ' (Damage Check: ความสามารถเสริมไม่ทำงาน)';
          }

          nextState.logs = logEvent(
            nextState.logs,
            trigger.recipientPlayerId,
            recipient.name,
            `💥💥 OVER TRIGGER: ${card.name}! มอบ +100,000,000 Power ให้ [${pZoneLabel}] ${pUnitName}, จั่วการ์ด 1 ใบ${extraEffectMsg || '!'}`,
            'TRIGGER'
          );
        }
      }

      // Card movement after trigger resolution:
      // If OVER Trigger -> Banish to removedFromGameZone
      // If other Trigger -> Add to hand (if Drive Check) or Damage Zone face-up (if Damage Check)
      if (card.triggerType === 'OVER') {
        recipient.removedFromGameZone.push(card);
        recipient.triggerZone = null;
        nextState.logs = logEvent(
          nextState.logs,
          trigger.recipientPlayerId,
          recipient.name,
          `⛔ [OVER TRIGGER]: ${card.name} ถูกนำออกจากเกม (Removed from Game) ไม่สามารถใช้งานได้อีกตลอดเกม!`,
          'TRIGGER'
        );
      } else {
        if (!trigger.isDamageCheck) {
          recipient.hand.push(card);
          recipient.triggerZone = null;
        } else {
          const hadFiveBeforePush = recipient.damage.length === 5;
          recipient.damage.push({ card, isFaceUp: true });
          recipient.triggerZone = null;
          if (!hadFiveBeforePush && recipient.damage.length === 5) {
            maybeLogRuinedPinnacleAutoDiscount(nextState, trigger.recipientPlayerId);
          }
        }
      }

      // Clear the active trigger!
      nextState.activeTrigger = null;

      const oppId = nextState.playerOrder.find((id) => id !== trigger.recipientPlayerId) || '';

      if (!nextState.isTestMode && trigger.isDamageCheck && recipient.damage.length >= 6) {
        nextState.winnerPlayerId = oppId;
        nextState.winReason = `${recipient.name} has taken 6 damage!`;
        nextState.status = 'FINISHED';
        recipient.drop.push(...recipient.guardianZone);
        recipient.guardianZone = [];
        if (nextState.currentAttack) nextState.currentAttack.step = 'DONE';
        return nextState;
      }

      // Check if drive checks are complete or more damage checks remain
      if (nextState.currentAttack && nextState.currentAttack.step === 'DRIVE_STEP') {
        if (nextState.currentAttack.remainingDrives === 0) {
          nextState.currentAttack.step = 'DAMAGE_STEP';
        }
      } else if (trigger.isDamageCheck && nextState.currentAttack && nextState.currentAttack.step === 'DAMAGE_STEP') {
        if ((nextState.currentAttack.pendingDamageCount || 0) <= 0) {
          nextState.currentAttack.step = 'DONE';
        }
      }

      return nextState;
    }

    case 'NIRVANA_ACT': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ ความสามารถนี้ ใช้ได้เฉพาะในเมนเฟสของตนเองเท่านั้น!`,
          'SKILL'
        );
        return state;
      }

      if (player.nirvanaActUsedThisTurn) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ ความสามารถนี้ ใช้ได้แค่ 1ครั้ง ต่อเทิร์นเท่านั้น`,
          'SKILL'
        );
        return nextState;
      }

      if (!player.vanguard || (!player.vanguard.card.name.includes('เนอร์วานา') && !player.vanguard.card.name.includes('Nirvana'))) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ เฉพาะแวนการ์ด "มังกรศักดิ์สิทธิ์วงแหวนสวรรค์ เนอร์วานา" บนช่อง VC เท่านั้นที่ใช้ความสามารถนี้ได้!`,
          'SKILL'
        );
        return state;
      }

      const { discardHandIndex, dropIndex, targetZone } = action;
      if (targetZone === 'VC') return state; // cannot call to VC
      if (discardHandIndex < 0 || discardHandIndex >= player.hand.length) return state;
      if (dropIndex < 0 || dropIndex >= player.drop.length) return state;

      const revivedCard = player.drop[dropIndex];
      if (revivedCard.grade !== 0) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ สามารถเลือกชุบชีวิตได้เฉพาะการ์ดเกรด 0 เท่านั้น!`,
          'SKILL'
        );
        return state;
      }

      // Cost: Discard 1 card from hand
      const discarded = player.hand.splice(discardHandIndex, 1)[0];
      player.drop.push(discarded);

      // Effect: Choose 1 Grade 0 from drop and call to RC
      // Take revived card from drop (note: drop length changed by push above, find revivedCard or re-index)
      const actualDropIdx = player.drop.findIndex((c) => c === revivedCard);
      if (actualDropIdx === -1) return state;
      player.drop.splice(actualDropIdx, 1);

      // If target RC already has a unit, retire it to drop
      const existing = player.rearguards[targetZone as keyof typeof player.rearguards];
      if (existing) {
        player.drop.push(existing.card);
        if (existing.originalDressUnits) player.drop.push(...existing.originalDressUnits);
        else if (existing.originalDressUnit) player.drop.push(existing.originalDressUnit);
        triggerLeaveRcCyberDraw(nextState, playerId, existing);
        triggerLuminosityRetire(nextState, playerId, existing);
      }

      const nirvanaReviveUnit: FieldUnit = {
        instanceId: `unit-nirvana-act-${playerId}-${Date.now()}`,
        card: revivedCard,
        zone: targetZone,
        isRested: false,
        tempPower: 0,
        tempCritical: 0,
      };
      cancelActiveAttackIfOverCalled(nextState, playerId, targetZone, nirvanaReviveUnit.instanceId);
      player.rearguards[targetZone as keyof typeof player.rearguards] = nirvanaReviveUnit;

      player.nirvanaActUsedThisTurn = true;
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ ความสามารถ [ACT][VC] 1/Turn ของ ${player.vanguard.card.name}: ทิ้ง ${discarded.name} จากมือ ➔ ชุบชีวิต ${revivedCard.name} (เกรด 0) จากดรอปโซนลง ${targetZone.replace('RC_', '')}!`,
        'SKILL'
      );
      return nextState;
    }

    case 'PERFORM_DAMAGE_CHECK': {
      if (!nextState.currentAttack || nextState.currentAttack.step !== 'DAMAGE_STEP') return state;
      if (nextState.pendingCheckReveal || nextState.activeTrigger) return state;

      const attackingPlayerId = nextState.activePlayerId;
      const defendingPlayerId = nextState.playerOrder.find((id) => id !== attackingPlayerId) || '';
      const attackingPlayer = nextState.players[attackingPlayerId];
      const defendingPlayer = nextState.players[defendingPlayerId];

      if (
        nextState.currentAttack.pendingDamageCount !== undefined &&
        nextState.currentAttack.pendingDamageCount > 0
      ) {
        drawNextDamageCheck(nextState, defendingPlayerId, attackingPlayerId);
        return nextState;
      }

      const { attackerZone, targetZone, totalAttackerPower, totalDefenderPower } = nextState.currentAttack;
      const attackerUnit = attackerZone === 'VC' ? attackingPlayer.vanguard : attackingPlayer.rearguards[attackerZone as keyof typeof attackingPlayer.rearguards];
      const isSentinelProtected = nextState.currentAttack.isProtectedBySentinel;
      const isHit = !isSentinelProtected && totalAttackerPower >= totalDefenderPower;
      nextState.currentAttack.isHit = isHit;

      if (!isHit) {
        if (isSentinelProtected) {
          const sentinelName = nextState.currentAttack.sentinelCardName || 'พิทักษ์';
          nextState.logs = logEvent(
            nextState.logs,
            defendingPlayerId,
            defendingPlayer.name,
            `🛡️ [พิทักษ์] สกิลของ ${sentinelName}: ป้องกัน 100%! ไม่ถูกฮิทในการต่อสู้นี้!`,
            'ATTACK'
          );
        } else {
          nextState.logs = logEvent(
            nextState.logs,
            defendingPlayerId,
            defendingPlayer.name,
            `Attack was guarded! (${totalDefenderPower.toLocaleString()} vs ${totalAttackerPower.toLocaleString()})`,
            'ATTACK'
          );
        }
        // Keep guardians visible on GC until END_ATTACK_STEP moves them to Drop Zone
        nextState.currentAttack.step = 'DONE';
        return nextState;
      }

      // Check Vairina Valiente AUTO restand on hit:
      // AUTO[RC] 1/Turn: When in overDress and attack hits, Cost[CB1 & discard 1 hand] -> Stand this unit!
      if (attackerUnit && (attackerUnit.card.id === 'de-007' || attackerUnit.card.name.includes('วาริเอนเต้') || attackerUnit.card.name.includes('Valiente')) && attackerUnit.isOverDressed && !attackerUnit.valienteRestoodThisTurn) {
        if (attackingPlayerId === 'bot-player') {
          const faceUpIdx = attackingPlayer.damage.findIndex((d) => d.isFaceUp);
          if (faceUpIdx !== -1 && attackingPlayer.hand.length > 0) {
            attackingPlayer.damage[faceUpIdx].isFaceUp = false;
            const discarded = attackingPlayer.hand.pop()!;
            attackingPlayer.drop.push(discarded);
            attackerUnit.isRested = false;
            attackerUnit.valienteRestoodThisTurn = true;
            nextState.logs = logEvent(
              nextState.logs,
              attackingPlayerId,
              attackingPlayer.name,
              `🔥 สกิล [AUTO][RC] 1/Turn ของ [${attackerUnit.card.name}]: โจมตีฮิท! จ่าย [CB(1)] & ทิ้ง [${discarded.name}] ➔ [Stand] ยูนิตนี้ พร้อมโจมตีอีกครั้ง!`,
              'SKILL'
            );
          }
        } else {
          nextState.pendingValienteRestand = {
            attackerPlayerId: attackingPlayerId,
            attackerZone,
          };
        }
      }

      // Check Hopeful Stakes (order-hopeful-stakes) AUTO[Order Zone]:
      // When a unit with <สาวม้า> attacks and hits, Counter Charge 1 (turn 1 face-down damage face-up)!
      const hasHopefulStakes = attackingPlayer.orderZone.some(c => c.id.startsWith('order-hopeful-stakes') || c.name.includes('Hopeful Stakes') || c.name.includes('โฮปฟูล'));
      if (hasHopefulStakes && attackerUnit) {
        const isUma = attackerUnit.card.race.includes('สาวม้า') || attackerUnit.card.name.includes('ทาคิออน') || attackerUnit.card.name.includes('แอคเนส') || attackerUnit.card.name.includes('สกาเล็ต') || attackerUnit.card.name.includes('พ็อกเก็จ') || attackerUnit.card.name.includes('คาเฟ่') || attackerUnit.card.nation === 'Lyrical Monasterio';
        if (isUma && attackingPlayer.damage.some(d => !d.isFaceUp)) {
          if (attackingPlayerId !== 'bot-player' && !costSelection) {
            nextState.pendingCostPrompt = buildCostPrompt(
              attackingPlayerId,
              'Hopeful Stakes: Counter Charge (1)',
              'เลือกการ์ดคว่ำใน Damage Zone 1 ใบเพื่อหงายคืน (CC 1)',
              [{ kind: 'CC', count: 1, label: 'Counter Charge (1)' }],
              action,
              false
            );
            return nextState;
          }
          const flipped = applyCounterCharge(attackingPlayer, 1, costSelection?.ccIndices);
          if (flipped.length > 0) {
            nextState.logs = logEvent(
              nextState.logs,
              attackingPlayerId,
              attackingPlayer.name,
              `✨ สกิล [AUTO][Order Zone] ของ [Hopeful Stakes]: ยูนิต <สาวม้า> โจมตีฮิต ➔ [CC(1)] หงายดาเมจ [${flipped[0].name}]!`,
              'SKILL'
            );
          }
        }
      }

      // Hit resolved
      if (targetZone !== 'VC') {
        // Hit on Rear-guard -> retire rear-guard
        const targetUnit = defendingPlayer.rearguards[targetZone as keyof typeof defendingPlayer.rearguards];
        if (targetUnit) {
          const moved = disposeLeavingRcUnit(nextState, defendingPlayerId, targetUnit, 'DROP');
          if (moved) {
            triggerLeaveRcCyberDraw(nextState, defendingPlayerId, targetUnit);
            triggerLuminosityRetire(nextState, defendingPlayerId, targetUnit);
          }
          defendingPlayer.rearguards[targetZone as keyof typeof defendingPlayer.rearguards] = null;
          nextState.logs = logEvent(
            nextState.logs,
            attackingPlayerId,
            attackingPlayer.name,
            `⚔️ Attack hit! Opponent's ${targetUnit.card.name} on ${targetZone.replace('RC_', '')} was retired!`,
            'ATTACK'
          );
        }
        // Bud Blessing (sto-order-bud-blessing): AUTO[R]: On hit -> may return attacking unit to hand
        if (attackerUnit && attackerZone !== 'VC' && attackerUnit.grantedBudBlessingUntilEot) {
          if (attackingPlayerId === 'bot-player') {
            if (!isPlantTokenCard(attackerUnit.card)) {
              const curUnit = attackingPlayer.rearguards[attackerZone as keyof typeof attackingPlayer.rearguards];
              if (curUnit && curUnit.instanceId === attackerUnit.instanceId) {
                disposeLeavingRcUnit(nextState, attackingPlayerId, curUnit, 'HAND');
                attackingPlayer.rearguards[attackerZone as keyof typeof attackingPlayer.rearguards] = null;
                nextState.logs = logEvent(
                  nextState.logs,
                  attackingPlayerId,
                  attackingPlayer.name,
                  `🌱 สกิล [คำอวยพรแก่เหล่าดอกตูม]: [${curUnit.card.name}] โจมตีฮิท ➔ นำกลับขึ้นมือ!`,
                  'SKILL'
                );
              }
            }
          } else {
            nextState.pendingStoicheiaSkill = {
              playerId: attackingPlayerId,
              kind: 'BUD_BLESSING_HIT',
              zone: attackerZone,
              sourceZone: attackerZone,
              card: attackerUnit.card,
            };
          }
        }
        nextState.currentAttack.step = 'DONE';
        return nextState;
      }

      // Bud Blessing (sto-order-bud-blessing) on VG hit
      if (attackerUnit && attackerZone !== 'VC' && attackerUnit.grantedBudBlessingUntilEot) {
        if (attackingPlayerId === 'bot-player') {
          if (!isPlantTokenCard(attackerUnit.card)) {
            const curUnit = attackingPlayer.rearguards[attackerZone as keyof typeof attackingPlayer.rearguards];
            if (curUnit && curUnit.instanceId === attackerUnit.instanceId) {
              disposeLeavingRcUnit(nextState, attackingPlayerId, curUnit, 'HAND');
              attackingPlayer.rearguards[attackerZone as keyof typeof attackingPlayer.rearguards] = null;
              nextState.logs = logEvent(
                nextState.logs,
                attackingPlayerId,
                attackingPlayer.name,
                `🌱 สกิล [คำอวยพรแก่เหล่าดอกตูม]: [${curUnit.card.name}] โจมตีฮิท ➔ นำกลับขึ้นมือ!`,
                'SKILL'
              );
            }
          }
        } else {
          nextState.pendingStoicheiaSkill = {
            playerId: attackingPlayerId,
            kind: 'BUD_BLESSING_HIT',
            zone: attackerZone,
            sourceZone: attackerZone,
            card: attackerUnit.card,
          };
        }
      }

      // Salgon on-hit VG skill (granted to attacking unit until end of turn)
      if (attackerUnit?.salgonHitTriggerGranted && attackingPlayer.drop.length > 0) {
        if (attackingPlayerId === 'bot-player') {
          const moved: string[] = [];
          for (let k = 0; k < 2; k++) {
            const cIdx = attackingPlayer.drop.findIndex((c) => c.triggerType === 'CRITICAL');
            const tIdx = cIdx !== -1 ? cIdx : attackingPlayer.drop.findIndex((c) => isTriggerCard(c));
            const pickIdx = tIdx !== -1 ? tIdx : attackingPlayer.drop.length - 1;
            if (pickIdx < 0 || pickIdx >= attackingPlayer.drop.length) break;
            const picked = attackingPlayer.drop.splice(pickIdx, 1)[0];
            attackingPlayer.soul.push(picked);
            moved.push(picked.name);
          }
          if (moved.length > 0) {
            nextState.logs = logEvent(
              nextState.logs,
              attackingPlayerId,
              attackingPlayer.name,
              `⚡ สกิล [ซัลกอน] (โจมตีฮิทแวนการ์ด): นำ [${moved.join(', ')}] จากดรอปโซนเข้าสู่โซล!`,
              'SKILL'
            );
          }
        } else {
          nextState.pendingDarkStatesSkill = {
            playerId: attackingPlayerId,
            kind: 'SALGON_ON_HIT_VG',
            card: attackerUnit.card,
          };
        }
      }

      // Hit on Vanguard -> deal damage sequentially one card at a time equal to critical
      const crit = Math.max(
        0,
        getUnitCritical(attackerUnit, attackerZone, attackingPlayer, true, nextState.currentAttack)
      );
      nextState.logs = logEvent(
        nextState.logs,
        attackingPlayerId,
        attackingPlayer.name,
        `💥 Vanguard attack hit! ${defendingPlayer.name} takes ${crit} damage!`,
        'DAMAGE'
      );

      if (crit === 0) {
        nextState.currentAttack.step = 'DONE';
        return nextState;
      }

      nextState.currentAttack.totalDamageCount = crit;
      nextState.currentAttack.pendingDamageCount = crit;
      drawNextDamageCheck(nextState, defendingPlayerId, attackingPlayerId);

      return nextState;
    }

    case 'END_ATTACK_STEP': {
      if (!nextState.currentAttack) return state;

      const attackingPlayerId = nextState.activePlayerId;
      const attackingPlayer = nextState.players[attackingPlayerId];
      const { attackerZone, boostZone, expectaCostPaid } = nextState.currentAttack;
      const attackerUnit = attackerZone === 'VC' ? attackingPlayer.vanguard : attackingPlayer.rearguards[attackerZone as keyof typeof attackingPlayer.rearguards];

      if (
        attackerUnit &&
        nextState.currentAttack.morfessaBattlePowerBonus &&
        (!nextState.currentAttack.morfessaAttackerInstanceId ||
          attackerUnit.instanceId === nextState.currentAttack.morfessaAttackerInstanceId)
      ) {
        attackerUnit.tempPower = Math.max(0, attackerUnit.tempPower - nextState.currentAttack.morfessaBattlePowerBonus);
        nextState.currentAttack.morfessaBattlePowerBonus = 0;
      }

      if (
        attackerUnit &&
        nextState.currentAttack.falcraciaBattlePowerBonus &&
        (!nextState.currentAttack.falcraciaAttackerInstanceId ||
          attackerUnit.instanceId === nextState.currentAttack.falcraciaAttackerInstanceId)
      ) {
        attackerUnit.tempPower = Math.max(0, attackerUnit.tempPower - nextState.currentAttack.falcraciaBattlePowerBonus);
        nextState.currentAttack.falcraciaBattlePowerBonus = 0;
      }
      if (
        attackerUnit &&
        nextState.currentAttack.rosariumBattlePowerBonus &&
        (!nextState.currentAttack.rosariumAttackerInstanceId ||
          attackerUnit.instanceId === nextState.currentAttack.rosariumAttackerInstanceId)
      ) {
        attackerUnit.tempPower = Math.max(0, attackerUnit.tempPower - nextState.currentAttack.rosariumBattlePowerBonus);
        nextState.currentAttack.rosariumBattlePowerBonus = 0;
      }
      nextState.currentAttack.unicaCritBonus = 0;

      // Jungle Pocket's battle-only critical was tracked via currentAttack.junglePocketCritBonus and expires with the attack!

      // Valnout Over Trigger: AUTO[RC] 1/Turn at end of battle this unit attacked -> Stand!
      if (attackerUnit && attackerZone !== 'VC' && attackerUnit.hasValnoutRestand && !attackerUnit.valnoutUsedThisTurn) {
        attackerUnit.isRested = false;
        attackerUnit.valnoutUsedThisTurn = true;
        nextState.logs = logEvent(
          nextState.logs,
          attackingPlayerId,
          attackingPlayer.name,
          `💥 ความสามารถ [วอลเนาท์ OT]: จบการต่อสู้ที่ [${attackerUnit.card.name}] โจมตี ➔ ทำการ [Stand] ยูนิตนี้ (1/Turn)!`,
          'SKILL'
        );
      }

      // 1. Expector: At the end of battle, send all original dress units to drop!
      if (attackerUnit && expectaCostPaid) {
        const dresses = attackerUnit.originalDressUnits || (attackerUnit.originalDressUnit ? [attackerUnit.originalDressUnit] : []);
        attackingPlayer.drop.push(...dresses);
        attackerUnit.originalDressUnits = [];
        attackerUnit.originalDressUnit = undefined;
        attackerUnit.isOverDressed = false;
        nextState.logs = logEvent(
          nextState.logs,
          attackingPlayerId,
          attackingPlayer.name,
          `✦ สกิลของ [${attackerUnit.card.name}]: จบการต่อสู้ นำเดรสตั้งต้นทั้งหมด (${dresses.length} ใบ) ลง Drop Zone และสิ้นสุดสภาพ OverDress!`,
          'SKILL'
        );
      }

      // 1b. Cyber Dragon End-of-Battle abilities (Eternal Light, Cyber Twin, Megafleet)
      if (attackerUnit && attackerZone !== 'VC') {
        const currentRcUnit = attackingPlayer.rearguards[attackerZone as keyof typeof attackingPlayer.rearguards];
        const isEternalLightAttacker =
          currentRcUnit &&
          (currentRcUnit.card.id.startsWith('bg-cyber-eternal-light') || currentRcUnit.card.name === 'จักรกลแสงนิรันดร์ ไซเบอร์ ดราก้อน');
        if (
          isEternalLightAttacker &&
          hasCyberEndCrest(attackingPlayer) &&
          attackingPlayer.damage.filter((d) => !d.isFaceUp).length >= 2
        ) {
          if (attackingPlayerId === 'bot-player') {
            attackingPlayer.soul.push(currentRcUnit.card);
            attackingPlayer.rearguards[attackerZone as keyof typeof attackingPlayer.rearguards] = null;
            triggerLeaveRcCyberDraw(nextState, attackingPlayerId, currentRcUnit);
            const fdIdx = attackingPlayer.damage.findIndex((d) => !d.isFaceUp);
            if (fdIdx !== -1) attackingPlayer.damage[fdIdx].isFaceUp = true;
            nextState.logs = logEvent(
              nextState.logs,
              attackingPlayerId,
              attackingPlayer.name,
              `⚡ สกิล [AUTO][RC] ของ [${currentRcUnit.card.name}]: เข้าสู่โซล ➔ ได้รับ [CC(1)]!`,
              'SKILL'
            );
          } else {
            nextState.pendingCyberEternalLightCc = {
              playerId: attackingPlayerId,
              zone: attackerZone,
              card: currentRcUnit.card,
            };
          }
        } else if (currentRcUnit && nextState.currentAttack.cyberTwinActivated) {
          attackingPlayer.drop.push(currentRcUnit.card);
          attackingPlayer.rearguards[attackerZone as keyof typeof attackingPlayer.rearguards] = null;
          triggerLeaveRcCyberDraw(nextState, attackingPlayerId, currentRcUnit);
          drawCardFromDeckToHand(nextState, attackingPlayerId);
          nextState.logs = logEvent(
            nextState.logs,
            attackingPlayerId,
            attackingPlayer.name,
            `⚡ สกิล [AUTO][RC][GB1] ของ [${currentRcUnit.card.name}]: รีไทร์ตนเอง ➔ จั่วการ์ด 1 ใบ!`,
            'SKILL'
          );
        } else if (currentRcUnit && nextState.currentAttack.megafleetActivated) {
          putCardOnDeckBottom(attackingPlayer, currentRcUnit.card, nextState, attackingPlayerId);
          attackingPlayer.rearguards[attackerZone as keyof typeof attackingPlayer.rearguards] = null;
          triggerLeaveRcCyberDraw(nextState, attackingPlayerId, currentRcUnit);
          nextState.logs = logEvent(
            nextState.logs,
            attackingPlayerId,
            attackingPlayer.name,
            `⚡ สกิล [AUTO][RC] ของ [${currentRcUnit.card.name}]: จบการต่อสู้ นำกลับไปไว้ใต้กองการ์ด!`,
            'SKILL'
          );
        }
      }

      // 2. Boost skills at end of battle
      if (boostZone) {
        const booster = attackingPlayer.rearguards[boostZone as keyof typeof attackingPlayer.rearguards];
        
        // Burning Flail Dragon
        if (booster && (booster.card.id === 'de-tr-01' || booster.card.name.includes('เบิร์นนิ่งเฟรล') || booster.card.name.includes('Burning Flail'))) {
          if (attackingPlayerId === 'bot-player') {
            attackingPlayer.soul.push(booster.card);
            attackingPlayer.rearguards[boostZone as keyof typeof attackingPlayer.rearguards] = null;
            triggerLeaveRcCyberDraw(nextState, attackingPlayerId, booster);
            if (attackingPlayer.vanguard) attackingPlayer.vanguard.tempPower += 2000;
            nextState.logs = logEvent(
              nextState.logs,
              attackingPlayerId,
              attackingPlayer.name,
              `✦ สกิลของ [เบิร์นนิ่งเฟรล•ดราก้อน]: จ่าย [นำยูนิตนี้เข้าโซล] ➔ มอบ [Power]+2000 ให้แวนการ์ดจนจบเทิร์น!`,
              'SKILL'
            );
          } else {
            nextState.pendingBurningFlail = {
              playerId: attackingPlayerId,
              boosterZone: boostZone,
            };
          }
        }

        // Precious June Edwidge (lm-tr-crit-edwidge) & Patrol Robo, Degarcop (bg-tr-degarcop): AUTO[RC]: After boosting, COST[put into soul] -> 1 unit +2000 Power
        if (
          booster &&
          (booster.card.id.startsWith('lm-tr-crit-edwidge') ||
            booster.card.name.includes('เอดวิดจ์') ||
            booster.card.name.includes('Edwidge') ||
            booster.card.id.startsWith('bg-tr-degarcop') ||
            booster.card.name.includes('เดการ์คอป'))
        ) {
          if (attackingPlayerId === 'bot-player') {
            attackingPlayer.soul.push(booster.card);
            attackingPlayer.rearguards[boostZone as keyof typeof attackingPlayer.rearguards] = null;
            triggerLeaveRcCyberDraw(nextState, attackingPlayerId, booster);
            if (attackingPlayer.vanguard) attackingPlayer.vanguard.tempPower += 2000;
            nextState.logs = logEvent(
              nextState.logs,
              attackingPlayerId,
              attackingPlayer.name,
              `✦ สกิล [AUTO] [${booster.card.name}]: จ่าย [นำยูนิตนี้เข้าโซล] ➔ มอบ [Power]+2000 ให้แวนการ์ดจนจบเทิร์น!`,
              'SKILL'
            );
          } else {
            nextState.pendingEdwidgeBoost = {
              playerId: attackingPlayerId,
              boosterZone: boostZone,
            };
          }
        }

        // 3. Daiwa Scarlet: AUTO[Back row RC]: At end of battle that this unit boosted, choose 1 card from Drop to Soul, then Counter Charge 1 (CC(1))
        if (booster && (booster.card.id.startsWith('daiwa-scarlet-perfect') || booster.card.name.includes('ไดวะ สกาเล็ต'))) {
          const isBackRow = boostZone === 'RC_BACK_LEFT' || boostZone === 'RC_BACK_CENTER' || boostZone === 'RC_BACK_RIGHT';
          if (isBackRow) {
            if (attackingPlayerId === 'bot-player') {
              let soulCardName = '';
              if (attackingPlayer.drop.length > 0) {
                const soulCard = attackingPlayer.drop.pop()!;
                attackingPlayer.soul.push(soulCard);
                soulCardName = soulCard.name;
              }
              let ccMsg = '';
              const faceDownIdx = attackingPlayer.damage.findIndex((d) => !d.isFaceUp);
              if (faceDownIdx !== -1) {
                attackingPlayer.damage[faceDownIdx].isFaceUp = true;
                ccMsg = ` และ [CC(1)] หงายดาเมจ [${attackingPlayer.damage[faceDownIdx].card.name}]!`;
              }
              nextState.logs = logEvent(
                nextState.logs,
                attackingPlayerId,
                attackingPlayer.name,
                `👑 สกิล [AUTO] ของ [สาวม้ามิสเพอร์เฟกต์ ไดวะ สกาเล็ต]: บูสต์จบการต่อสู้ ➔ ${soulCardName ? `นำ [${soulCardName}] จาก Drop เข้าสู่ Soul` : 'ไม่มีการ์ดใน Drop'}${ccMsg}`,
                'SKILL'
              );
            } else {
              nextState.pendingDaiwaScarletBoost = {
                playerId: attackingPlayerId,
                boosterZone: boostZone,
              };
            }
          }
        }

        // 4. Painkiller Angel (keter-painkiller-angel): AUTO[RC] End of battle that this unit boosted, COST[SB(1), Retire this unit] -> Draw 1
        if (
          booster &&
          (booster.card.id.startsWith('keter-painkiller-angel') || booster.card.name === 'เพนคิลเลอร์•แองเจิล') &&
          attackingPlayer.soul.length >= 1
        ) {
          if (attackingPlayerId === 'bot-player') {
            attackingPlayer.drop.push(attackingPlayer.soul.pop()!);
            attackingPlayer.drop.push(booster.card);
            attackingPlayer.rearguards[boostZone as keyof typeof attackingPlayer.rearguards] = null;
            triggerLeaveRcCyberDraw(nextState, attackingPlayerId, booster);
            triggerLuminosityRetire(nextState, attackingPlayerId, booster);
            drawCardFromDeckToHand(nextState, attackingPlayerId);
            nextState.logs = logEvent(
              nextState.logs,
              attackingPlayerId,
              attackingPlayer.name,
              `✦ สกิล [AUTO][RC] ของ [${booster.card.name}]: จ่าย [SB(1), รีไทร์ตนเอง] ➔ จั่วการ์ด 1 ใบ!`,
              'SKILL'
            );
          } else {
            nextState.pendingPainkillerBoost = {
              playerId: attackingPlayerId,
              boosterZone: boostZone,
            };
          }
        }

        // 5. Blade Feather Dragon (keter-tr-blade-feather): AUTO[RC] End of battle that this unit boosted, COST[put into soul] -> 1 unit +2000 Power
        if (
          booster &&
          (booster.card.id.startsWith('keter-tr-blade-feather') || booster.card.name === 'เบลดฟีทเธอร์•ดราก้อน')
        ) {
          if (attackingPlayerId === 'bot-player') {
            attackingPlayer.soul.push(booster.card);
            attackingPlayer.rearguards[boostZone as keyof typeof attackingPlayer.rearguards] = null;
            triggerLeaveRcCyberDraw(nextState, attackingPlayerId, booster);
            if (attackingPlayer.vanguard) attackingPlayer.vanguard.tempPower += 2000;
            nextState.logs = logEvent(
              nextState.logs,
              attackingPlayerId,
              attackingPlayer.name,
              `✦ สกิล [AUTO][RC] ของ [${booster.card.name}]: นำตนเองเข้าสู่โซล ➔ มอบ [Power]+2,000 ให้แวนการ์ดจนจบเทิร์น!`,
              'SKILL'
            );
          } else {
            nextState.pendingBladeFeatherBoost = {
              playerId: attackingPlayerId,
              boosterZone: boostZone,
            };
          }
        }

        // 6. Stem Deviate Dragon (ds-tr-stem-deviate): AUTO[RC] End of battle boosted -> put self into Soul, 1 unit +2000 Power EOT
        if (
          booster &&
          (booster.card.id.startsWith('ds-tr-stem-deviate') || booster.card.name.includes('สเต็มดีวิเอท'))
        ) {
          if (attackingPlayerId === 'bot-player') {
            attackingPlayer.soul.push(booster.card);
            attackingPlayer.rearguards[boostZone as keyof typeof attackingPlayer.rearguards] = null;
            triggerLeaveRcCyberDraw(nextState, attackingPlayerId, booster);
            if (attackingPlayer.vanguard) attackingPlayer.vanguard.tempPower += 2000;
            nextState.logs = logEvent(
              nextState.logs,
              attackingPlayerId,
              attackingPlayer.name,
              `✦ สกิล [AUTO][RC] ของ [${booster.card.name}]: นำตนเองเข้าสู่โซล ➔ มอบ [Power]+2,000 ให้แวนการ์ดจนจบเทิร์น!`,
              'SKILL'
            );
          } else {
            nextState.pendingDarkStatesSkill = {
              playerId: attackingPlayerId,
              kind: 'STEM_DEVIATE_BOOST_END',
              boostedZone: boostZone,
              zone: boostZone,
              sourceZone: boostZone,
              card: booster.card,
            };
          }
        }
      }

      // 2a. Stoicheia multi-booster Alana (sto-tr-alana-sir / sto-tr-alana-tpr) check across ALL boosters (boostZone + boostZones)
      const allBoosterZones = Array.from(
        new Set<UnitZone>([
          ...(boostZone ? [boostZone] : []),
          ...(nextState.currentAttack.boostZones || []),
        ])
      );
      allBoosterZones.forEach((bz) => {
        if (bz === 'VC') return;
        const bUnit = attackingPlayer.rearguards[bz as keyof typeof attackingPlayer.rearguards];
        if (bUnit && isAlanaTriggerCard(bUnit.card)) {
          if (attackingPlayerId === 'bot-player') {
            attackingPlayer.soul.push(bUnit.card);
            attackingPlayer.rearguards[bz as keyof typeof attackingPlayer.rearguards] = null;
            triggerLeaveRcCyberDraw(nextState, attackingPlayerId, bUnit);
            const targetBuff = attackingPlayer.vanguard;
            if (targetBuff) targetBuff.tempPower += 2000;
            nextState.logs = logEvent(
              nextState.logs,
              attackingPlayerId,
              attackingPlayer.name,
              `🌸 สกิล [AUTO][RC] ของ [${bUnit.card.name}]: นำตนเองเข้าสู่โซล ➔ มอบ [Power]+2,000 ให้แวนการ์ดจนจบเทิร์น!`,
              'SKILL'
            );
          } else {
            enqueueSimultaneousSkill(nextState, {
              playerId: attackingPlayerId,
              kind: 'STO_ALANA_BOOST_END',
              card: bUnit.card,
              title: `${bUnit.card.name} — [AUTO][RC] จบการต่อสู้ที่บูสต์`,
              subtitle: 'นำยูนิตนี้เข้าโซล ➔ เลือกยูนิต 1 ใบได้รับ [Power]+2,000 จนจบเทิร์น',
              meta: { zone: bz },
            });
          }
        }
      });

      // 2a-bis. Lianorn End-of-Battle Stand Triggers (when boosted by 3+ units)
      const battleVgPowerSnapshot = nextState.currentAttack.totalAttackerPower;
      const multiKind = nextState.currentAttack.lianornMultiBoostKind;
      const multiCount = nextState.currentAttack.lianornBoostCount || 0;
      if (attackerZone === 'VC' && attackerUnit && multiKind && multiCount >= 3) {
        if (multiKind === 'LIANORN_G3') {
          const backZones: UnitZone[] = ['RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'];
          if (attackingPlayerId === 'bot-player') {
            const cands = backZones
              .map((z) => ({ z, u: attackingPlayer.rearguards[z as keyof typeof attackingPlayer.rearguards] }))
              .filter((x): x is { z: UnitZone; u: FieldUnit } => Boolean(x.u && x.u.isRested))
              .sort((a, b) => {
                const sa = a.u.card.id.startsWith('sto-luster') ? 100 : calculateUnitPower(a.u, a.z, attackingPlayer, true) / 1000;
                const sb = b.u.card.id.startsWith('sto-luster') ? 100 : calculateUnitPower(b.u, b.z, attackingPlayer, true) / 1000;
                return sb - sa;
              })
              .slice(0, 2);
            const stoodZones: UnitZone[] = [];
            cands.forEach(({ z, u }) => {
              u.isRested = false;
              stoodZones.push(z);
            });
            if (stoodZones.length > 0) {
              nextState.logs = logEvent(
                nextState.logs,
                attackingPlayerId,
                attackingPlayer.name,
                `🌸 สกิล [AUTO][VC] ของ [${attackerUnit.card.name}]: บูสต์ครบ ${multiCount} ใบ ➔ [Stand] แถวหลัง ${stoodZones.length} ใบ (${stoodZones.map((z) => z.replace('RC_', '')).join(', ')})!`,
                'SKILL'
              );
              queueLusterImpartOnStand(nextState, attackingPlayerId, stoodZones, attackerUnit.card, battleVgPowerSnapshot);
            }
          } else {
            enqueueSimultaneousSkill(nextState, {
              playerId: attackingPlayerId,
              kind: 'STO_LIANORN_G3_STAND_END',
              card: attackerUnit.card,
              title: `${attackerUnit.card.name} — [AUTO][V] Stand แถวหลัง 2 ใบ`,
              subtitle: `บูสต์ด้วย ${multiCount} ใบ ➔ เลือกเรียร์การ์ดแถวหลัง 2 ใบเพื่อ [Stand]`,
              meta: { vgBattlePower: battleVgPowerSnapshot },
            });
          }
        } else if (multiKind === 'LIANORN_MASQUES' && canPayCbWithDiscount(attackingPlayer, 1, 'VANGUARD')) {
          if (attackingPlayerId === 'bot-player') {
            payCbWithDiscount(attackingPlayer, 1, 'VANGUARD');
            const allRc: UnitZone[] = ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'];
            const cands = allRc
              .map((z) => ({ z, u: attackingPlayer.rearguards[z as keyof typeof attackingPlayer.rearguards] }))
              .filter((x): x is { z: UnitZone; u: FieldUnit } => Boolean(x.u))
              .sort((a, b) => {
                const sa = (a.u.isRested ? 500 : 0) + (a.z.startsWith('RC_FRONT') ? 200 : 0) + calculateUnitPower(a.u, a.z, attackingPlayer, true) / 1000;
                const sb = (b.u.isRested ? 500 : 0) + (b.z.startsWith('RC_FRONT') ? 200 : 0) + calculateUnitPower(b.u, b.z, attackingPlayer, true) / 1000;
                return sb - sa;
              })
              .slice(0, 2);
            const stoodZones: UnitZone[] = [];
            cands.forEach(({ z, u }) => {
              if (u.isRested) stoodZones.push(z);
              u.isRested = false;
            });
            nextState.logs = logEvent(
              nextState.logs,
              attackingPlayerId,
              attackingPlayer.name,
              `🎭 สกิล [AUTO][VC] ของ [${attackerUnit.card.name}]: จ่าย [CB(1)] ➔ [Stand] เรียร์การ์ด 2 ใบ (${cands.map((x) => x.u.card.name).join(', ')})!`,
              'SKILL'
            );
            if (stoodZones.length > 0) {
              queueLusterImpartOnStand(nextState, attackingPlayerId, stoodZones, attackerUnit.card, battleVgPowerSnapshot);
            }
          } else {
            enqueueSimultaneousSkill(nextState, {
              playerId: attackingPlayerId,
              kind: 'STO_LIANORN_MASQUES_STAND_END',
              card: attackerUnit.card,
              title: `${attackerUnit.card.name} — [AUTO][V] Stand เรียร์การ์ด 2 ใบ`,
              subtitle: 'จ่าย [CB(1)] ➔ เลือกเรียร์การ์ด 2 ใบเพื่อ [Stand]',
              meta: { vgBattlePower: battleVgPowerSnapshot },
            });
          }
        } else if (multiKind === 'LIANORN_VIVACE' && canPayCbWithDiscount(attackingPlayer, 1, 'VANGUARD')) {
          if (attackingPlayerId === 'bot-player') {
            payCbWithDiscount(attackingPlayer, 1, 'VANGUARD');
            const rcList = getOccupiedRcZones(attackingPlayer)
              .map((z) => ({ z, u: attackingPlayer.rearguards[z as keyof typeof attackingPlayer.rearguards]! }))
              .sort((a, b) => {
                const sa = (a.z.startsWith('RC_FRONT') ? 250 : 0) + (a.u.card.id.startsWith('sto-luster') ? 150 : 0) + calculateUnitPower(a.u, a.z, attackingPlayer, true) / 1000;
                const sb = (b.z.startsWith('RC_FRONT') ? 250 : 0) + (b.u.card.id.startsWith('sto-luster') ? 150 : 0) + calculateUnitPower(b.u, b.z, attackingPlayer, true) / 1000;
                return sb - sa;
              });
            const pickedUnits: { z: UnitZone; u: FieldUnit }[] = [];
            if (attackingPlayer.vanguard) {
              pickedUnits.push({ z: 'VC', u: attackingPlayer.vanguard });
            }
            rcList.slice(0, 3 - pickedUnits.length).forEach((item) => pickedUnits.push(item));
            const stoodZones: UnitZone[] = [];
            pickedUnits.forEach(({ z, u }) => {
              if (u.isRested && z !== 'VC') stoodZones.push(z);
              u.isRested = false;
              u.tempPower += 5000;
              if (z === 'VC') {
                attackingPlayer.vgDriveModifierThisTurn = (attackingPlayer.vgDriveModifierThisTurn || 0) - 1;
              }
            });
            nextState.logs = logEvent(
              nextState.logs,
              attackingPlayerId,
              attackingPlayer.name,
              `🌸 <UnisonDress> [${attackerUnit.card.name}]: จ่าย [CB(1)] ➔ [Stand] ยูนิต 3 ใบ (${pickedUnits.map((x) => x.u.card.name).join(', ')}), รับ [Power]+5,000 / ไดรฟ์-1 จนจบเทิร์น!`,
              'SKILL'
            );
            if (stoodZones.length > 0) {
              queueLusterImpartOnStand(nextState, attackingPlayerId, stoodZones, attackerUnit.card, battleVgPowerSnapshot);
            }
          } else {
            enqueueSimultaneousSkill(nextState, {
              playerId: attackingPlayerId,
              kind: 'STO_LIANORN_VIVACE_STAND_END',
              card: attackerUnit.card,
              title: `${attackerUnit.card.name} — [AUTO][V] Stand ยูนิต 3 ใบ`,
              subtitle: 'จ่าย [CB(1)] ➔ เลือกยูนิต 3 ใบเพื่อ [Stand], รับ [Power]+5,000 และไดรฟ์-1 จนจบเทิร์น',
              meta: { vgBattlePower: battleVgPowerSnapshot },
            });
          }
        }
      }

      // 2b. Morgirl, Wicked? Maple (sto-keter-maple): <Glitter>-"เธเกรีย" End of battle this unit attacked
      if (
        attackerUnit &&
        attackerZone !== 'VC' &&
        (attackerUnit.card.id.startsWith('sto-keter-maple') || attackerUnit.card.name.includes('เมเปิล')) &&
        attackingPlayer.vanguard &&
        attackingPlayer.vanguard.card.name.includes('เธเกรีย') &&
        attackingPlayer.soul.length >= 1
      ) {
        if (attackingPlayerId !== 'bot-player') {
          nextState.pendingMapleAttack = {
            playerId: attackingPlayerId,
            attackerZone,
          };
        }
      }

      // Clear expectaCostPaid and boostZone so re-entry into END_ATTACK_STEP after Valstrax prompts won't re-run them
      nextState.currentAttack.expectaCostPaid = false;
      nextState.currentAttack.boostZone = undefined;
      nextState.currentAttack.boostZones = undefined;
      nextState.currentAttack.boostUnitInstanceIds = undefined;
      nextState.currentAttack.lianornMultiBoostKind = undefined;
      nextState.currentAttack.lianornBoostCount = 0;

      const defendingPlayerId = nextState.playerOrder.find((id) => id !== attackingPlayerId) || '';
      const defendingPlayer = nextState.players[defendingPlayerId];
      if (defendingPlayer && defendingPlayer.guardianZone.length > 0) {
        const movedCount = defendingPlayer.guardianZone.length;
        defendingPlayer.drop.push(...defendingPlayer.guardianZone);
        defendingPlayer.guardianZone = [];
        nextState.logs = logEvent(
          nextState.logs,
          defendingPlayerId,
          defendingPlayer.name,
          `🛡️ จบการโจมตี: การ์ดป้องกันบน GC (${movedCount} ใบ) ถูกส่งลง Drop Zone`,
          'ATTACK'
        );
      }

      return finishEndAttackStepValstrax(nextState, attackingPlayerId);
    }

    case 'VALIENTE_RESTAND_CONFIRM': {
      if (!nextState.pendingValienteRestand || nextState.pendingValienteRestand.attackerPlayerId !== playerId) return state;
      const { discardHandIndex } = action;
      if (player.damage.some((d) => d.isFaceUp) && discardHandIndex >= 0 && discardHandIndex < player.hand.length) {
        if (playerId !== 'bot-player' && !costSelection) {
          nextState.pendingCostPrompt = buildCostPrompt(
            playerId,
            'จ่าย COST: เวลรีนา•วาริเอนเต้ (CB 1)',
            'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย CB(1) และ [Stand]',
            [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }],
            action,
            true
          );
          return nextState;
        }
        if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
        const discarded = player.hand.splice(discardHandIndex, 1)[0];
        player.drop.push(discarded);

        const atkZone = nextState.pendingValienteRestand.attackerZone;
        const u = atkZone === 'VC' ? player.vanguard : player.rearguards[atkZone as keyof typeof player.rearguards];
        if (u) {
          u.isRested = false;
          u.valienteRestoodThisTurn = true;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🔥 สกิล [AUTO][RC] 1/Turn ของ [${u.card.name}]: จ่าย [CB(1)] & ทิ้ง [${discarded.name}] ➔ [Stand] ยูนิตนี้ พร้อมโจมตีอีกครั้ง!`,
            'SKILL'
          );
        }
      }
      nextState.pendingValienteRestand = null;
      return nextState;
    }

    case 'VALIENTE_RESTAND_CANCEL': {
      nextState.pendingValienteRestand = null;
      return nextState;
    }

    case 'BURNING_FLAIL_CONFIRM': {
      if (!nextState.pendingBurningFlail || nextState.pendingBurningFlail.playerId !== playerId) return state;
      const { boosterZone } = nextState.pendingBurningFlail;
      const booster = player.rearguards[boosterZone as keyof typeof player.rearguards];
      if (booster) {
        player.soul.push(booster.card);
        player.rearguards[boosterZone as keyof typeof player.rearguards] = null;
        triggerLeaveRcCyberDraw(nextState, playerId, booster);
        const targetUnit = action.targetPowerZone === 'VC' ? player.vanguard : player.rearguards[action.targetPowerZone as keyof typeof player.rearguards];
        if (targetUnit) {
          targetUnit.tempPower += 2000;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิลของ [เบิร์นนิ่งเฟรล•ดราก้อน]: จ่าย [นำยูนิตนี้เข้าโซล] ➔ มอบ [Power]+2000 ให้ [${targetUnit.card.name}] จนจบเทิร์น!`,
            'SKILL'
          );
        }
      }
      nextState.pendingBurningFlail = null;
      return nextState;
    }

    case 'BURNING_FLAIL_CANCEL': {
      nextState.pendingBurningFlail = null;
      return nextState;
    }

    case 'INTERCEPT': {
      if (!nextState.currentAttack || nextState.currentAttack.step !== 'GUARD_STEP') return state;
      if (nextState.activePlayerId === playerId) return state; // Only defender can intercept
      if (hasPendingAttackSkillPrompts(nextState)) return state;
      if (player.cannotInterceptThisTurn) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🚫 เอฟเฟกต์ของ [สาวน้อยผู้ผูกมัดความรัก มาร์กาเร็ต]: คุณไม่สามารถอินเตอร์เซปต์ได้ในเทิร์นนี้!`,
          'ATTACK'
        );
        return state;
      }
      const { zone } = action;

      const unit = player.rearguards[zone as keyof typeof player.rearguards];
      if (!unit) return state;

      const vgHasTachyon = player.vanguard && (player.vanguard.card.name.includes('ทาคิออน') || player.vanguard.card.name.toLowerCase().includes('tachyon'));
      const isCafe = (unit.card.id === 'manhattan-cafe' || unit.card.name.includes('แมนฮัตตัน คาเฟ่')) && vgHasTachyon;
      const isCyberEternity =
        (unit.card.id.startsWith('bg-cyber-eternity') || unit.card.name.includes('เอเทอร์นิตี้')) &&
        hasCyberEndCrest(player) &&
        getGenerationBreakCount(player) >= 2;
      const isPreservationAngel =
        (unit.card.id.startsWith('keter-preservation-angel') || unit.card.name === 'พรีเซอเวชั่น•แองเจิล') &&
        hasRitual(player, 3) &&
        isFrontRowZone(zone);
      const isG2Front = (zone === 'RC_FRONT_LEFT' || zone === 'RC_FRONT_RIGHT') && unit.card.grade === 2;
      if (!isCafe && !isCyberEternity && !isPreservationAngel && !isG2Front) return state;

      const faceDownDmgCount = player.damage.filter((d) => !d.isFaceUp).length;
      const oppVgGrade = opponent?.vanguard?.card.grade || 0;
      let shieldVal = isCafe
        ? 10000
        : isPreservationAngel
          ? (unit.card.shield || 5000) + 5000
          : isCyberEternity
            ? 5000 + (faceDownDmgCount >= 2 ? 5000 : 0)
            : 5000;
      if (isKingLudroth(unit.card) && oppVgGrade >= 3) {
        shieldVal += 5000;
      }
      if ((unit.card.id.startsWith('ds-kitschpeak-griffon') || unit.card.name.includes('คิทช์พีค')) && hasCriticalInBindZone(player)) {
        shieldVal += 5000;
      }
      const interceptCard: Card = { ...unit.card, shield: shieldVal };
      player.guardianZone.push(interceptCard);

      if (unit.originalDressUnits) player.drop.push(...unit.originalDressUnits);
      else if (unit.originalDressUnit) player.drop.push(unit.originalDressUnit);
      player.rearguards[zone as keyof typeof player.rearguards] = null;

      nextState.currentAttack.guardedAmount += shieldVal;
      nextState.currentAttack.totalDefenderPower += shieldVal;

      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `🛡️ [อินเตอร์เซปต์ (Intercept)] ${unit.card.name} เคลื่อนพลจาก (${zone.replace('RC_', '')}) ขึ้นมาเป็นการ์เดียน (+${shieldVal.toLocaleString()} Shield)! รวมพลังป้องกัน: ${nextState.currentAttack.totalDefenderPower.toLocaleString()}`,
        'ATTACK'
      );
      return nextState;
    }

    case 'ARCS_SKILL_CONFIRM': {
      if (!nextState.pendingArcsSkill || nextState.pendingArcsSkill.playerId !== playerId) return state;
      const zone = nextState.pendingArcsSkill.zone;
      const unit = player.rearguards[zone as keyof typeof player.rearguards];
      if (player.damage.some((d) => d.isFaceUp) && unit) {
        if (playerId !== 'bot-player' && !costSelection) {
          nextState.pendingCostPrompt = buildCostPrompt(
            playerId,
            'จ่าย COST: เวลรีนา•อารุคซ์ (CB 1)',
            'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย CB(1) (จั่ว 2 ใบ & +5,000 Power)',
            [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }],
            action,
            true
          );
          return nextState;
        }
        if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
        drawCardsFromDeckToHand(nextState, playerId, 2);
        unit.tempPower += 5000;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `⚡ สกิล [AUTO] ของ ${unit.card.name}: จ่าย [CB(1)] ➔ จั่วการ์ด 2 ใบ และได้รับ [Power]+5000 จนจบเทิร์น!`,
          'SKILL'
        );
      }
      nextState.pendingArcsSkill = null;
      return nextState;
    }

    case 'ARCS_SKILL_CANCEL': {
      nextState.pendingArcsSkill = null;
      return nextState;
    }

    case 'HIMENA_SEARCH_CONFIRM': {
      if (!nextState.pendingHimenaSearch || nextState.pendingHimenaSearch.playerId !== playerId) return state;
      const { chosenCardIndex } = action;
      if (player.damage.some((d) => d.isFaceUp)) {
        if (playerId !== 'bot-player' && !costSelection) {
          nextState.pendingCostPrompt = buildCostPrompt(
            playerId,
            'จ่าย COST: ฮิเมนะ (CB 1)',
            'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย CB(1) ค้นหาการ์ด <overDress>',
            [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }],
            action,
            true
          );
          return nextState;
        }
        if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
        if (chosenCardIndex !== undefined && chosenCardIndex >= 0 && chosenCardIndex < 7 && chosenCardIndex < player.deck.length) {
          const pickedCard = player.deck.splice(chosenCardIndex, 1)[0];
          player.hand.push(pickedCard);
          emitHandReveal(nextState, playerId, [pickedCard], 'DECK');
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิลของ [มิโกะแห่งเปลวเพลิง ฮิเมนะ]: จ่าย [CB(1)] ค้นพบ [${pickedCard.name}] แสดงการ์ด และนำขึ้นมือ และสับกองการ์ด!`,
            'SKILL'
          );
        }
      }
      shufflePlayerDeck(nextState, playerId); // shuffle
      nextState.pendingHimenaSearch = null;
      return nextState;
    }

    case 'HIMENA_SEARCH_CANCEL': {
      if (nextState.pendingHimenaSearch && nextState.pendingHimenaSearch.playerId === playerId) {
        shufflePlayerDeck(nextState, playerId);
      }
      nextState.pendingHimenaSearch = null;
      return nextState;
    }

    case 'RETSUJI_CONFIRM': {
      if (!nextState.pendingRetsuji || nextState.pendingRetsuji.playerId !== playerId) return state;
      const { dropCardIndex } = action;
      if (player.damage.some((d) => d.isFaceUp) && dropCardIndex >= 0 && dropCardIndex < player.drop.length) {
        if (playerId !== 'bot-player' && !costSelection) {
          nextState.pendingCostPrompt = buildCostPrompt(
            playerId,
            'จ่าย COST: เรทสึจิ (CB 1)',
            'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย CB(1) เก็บการ์ด <overDress> จาก Drop',
            [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }],
            action,
            true
          );
          return nextState;
        }
        if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
        const picked = player.drop.splice(dropCardIndex, 1)[0];
        player.hand.push(picked);
        emitHandReveal(nextState, playerId, [picked], 'DROP');

        const isG4Vg = Boolean(player.vanguard && player.vanguard.card.grade >= 4);
        const hasFaceDown = player.damage.some((d) => !d.isFaceUp);

        if (isG4Vg && hasFaceDown && playerId !== 'bot-player') {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิลของ [พระคทาแห่งเปลวเพลิง เรทสึจิ]: จ่าย [CB(1)] นำ [${picked.name}] จาก Drop Zone ขึ้นมือ (เลือกการ์ดคว่ำ 1 ใบเพื่อ CC 1)`,
            'SKILL'
          );
          nextState.pendingRetsuji = null;
          nextState.pendingCostPrompt = buildCostPrompt(
            playerId,
            'เรทสึจิ: Counter Charge (1)',
            'แวนการ์ดเป็นเกรด 4+ เลือกการ์ดคว่ำใน Damage Zone 1 ใบเพื่อหงายคืน (CC 1)',
            [{ kind: 'CC', count: 1, label: 'Counter Charge (1)' }],
            { type: 'RESOLVE_PENDING_CC', count: 1, reason: 'พระคทาแห่งเปลวเพลิง เรทสึจิ' },
            false
          );
          return nextState;
        }

        let ccText = '';
        if (isG4Vg && hasFaceDown) {
          const flipped = applyCounterCharge(player, 1);
          if (flipped.length > 0) ccText = ' และแวนการ์ดเป็นเกรด 4 ➔ ได้รับ CC(1) หงายดาเมจ 1 ใบ!';
        }
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิลของ [พระคทาแห่งเปลวเพลิง เรทสึจิ]: จ่าย [CB(1)] นำ [${picked.name}] จาก Drop Zone ขึ้นมือ${ccText}`,
          'SKILL'
        );
      }
      nextState.pendingRetsuji = null;
      return nextState;
    }

    case 'RETSUJI_CANCEL': {
      nextState.pendingRetsuji = null;
      return nextState;
    }

    case 'ESPERARIDEA_STAND_CONFIRM': {
      if (!nextState.pendingEsperarideaStand || nextState.pendingEsperarideaStand.playerId !== playerId) return state;
      const { zone, soulIndex } = action;
      const unit = player.rearguards[zone as keyof typeof player.rearguards];
      if (unit && player.soul.length >= 1) {
        const hasExplicitSoul = soulIndex >= 0 && soulIndex < player.soul.length;
        if (playerId !== 'bot-player' && !costSelection && !hasExplicitSoul) {
          nextState.pendingCostPrompt = buildCostPrompt(
            playerId,
            'จ่าย COST: เอสเพรัลอีเดีย (SB 1)',
            'เลือกการ์ดในโซล 1 ใบเพื่อจ่าย Soul Blast (1) และ [Stand]',
            [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }],
            action,
            true
          );
          return nextState;
        }
        const blasted = applySoulBlast(player, 1, costSelection?.sbIndices ?? (hasExplicitSoul ? [soulIndex] : undefined));
        if (!blasted) return state;
        const soulCard = blasted[0];
        unit.isRested = false;
        const dresses = unit.originalDressUnits?.length || (unit.originalDressUnit ? 1 : 0);
        const powerBonus = dresses * 5000;
        unit.tempPower += powerBonus;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🔥 สกิล [AUTO][RC] 1/Turn ของ [${unit.card.name}]: เมื่อแวนการ์ดโจมตี จ่าย [SB(1) - ${soulCard.name}] ➔ [Stand] ยูนิตนี้ และได้รับ [Power]+${powerBonus.toLocaleString()} (เดรสตั้งต้น ${dresses} ใบ) จนจบเทิร์น!`,
          'SKILL'
        );
      }
      nextState.pendingEsperarideaStand = null;
      return nextState;
    }

    case 'ESPERARIDEA_STAND_CONFIRM_MULTI': {
      if (!nextState.pendingEsperarideaStand || nextState.pendingEsperarideaStand.playerId !== playerId) return state;
      const { chosenZones, soulIndices: explicitSoulIndices } = action;
      if (chosenZones && chosenZones.length > 0 && player.soul.length > 0) {
        const count = Math.min(chosenZones.length, player.soul.length);
        const hasExplicitSoul = Boolean(
          explicitSoulIndices &&
            explicitSoulIndices.length >= count &&
            new Set(explicitSoulIndices.slice(0, count)).size === count &&
            explicitSoulIndices.slice(0, count).every((i) => i >= 0 && i < player.soul.length)
        );
        if (playerId !== 'bot-player' && !costSelection && !hasExplicitSoul) {
          nextState.pendingCostPrompt = buildCostPrompt(
            playerId,
            `จ่าย COST: เอสเพรัลอีเดีย (SB ${count})`,
            `เลือกการ์ดในโซล ${count} ใบเพื่อจ่าย Soul Blast (${count}) และ [Stand] ${count} ยูนิต`,
            [{ kind: 'SB', count, label: `Soul Blast (${count})` }],
            action,
            true
          );
          return nextState;
        }
        const blasted = applySoulBlast(player, count, costSelection?.sbIndices ?? (hasExplicitSoul ? explicitSoulIndices.slice(0, count) : undefined));
        if (!blasted) return state;
        const stoodNames: string[] = [];
        for (let i = 0; i < count; i++) {
          const z = chosenZones[i];
          const unit = player.rearguards[z as keyof typeof player.rearguards];
          if (unit) {
            unit.isRested = false;
            const dresses = unit.originalDressUnits?.length || (unit.originalDressUnit ? 1 : 0);
            const powerBonus = dresses * 5000;
            unit.tempPower += powerBonus;
            stoodNames.push(`${unit.card.name} (+${powerBonus.toLocaleString()})`);
          }
        }
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🔥 สกิล [AUTO][RC] 1/Turn ของ เวลรีนา•เอสเพรัลอีเดีย: จ่าย [SB(${count})] ➔ [Stand] ${count} ใบ (${stoodNames.join(', ')}) จนจบเทิร์น!`,
          'SKILL'
        );
      }
      nextState.pendingEsperarideaStand = null;
      return nextState;
    }

    case 'ESPERARIDEA_STAND_CANCEL': {
      nextState.pendingEsperarideaStand = null;
      return nextState;
    }

    case 'MAHA_NIRVANA_ACT': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      if (player.mahaNirvanaActUsedThisTurn) return state;
      const isMaha = player.vanguard && (player.vanguard.card.id === 'de-012' || player.vanguard.card.name.includes('มหาเนอร์วานา') || player.vanguard.card.name.includes('Maha Nirvana'));
      if (!isMaha) return state;

      if (!player.damage.some((d) => d.isFaceUp)) return state;

      const { dropG0Index, fromSoul, handIndex, soulIndex, targetZone } = action;
      if (dropG0Index < 0 || dropG0Index >= player.drop.length) return state;
      const g0Card = player.drop[dropG0Index];
      if (!g0Card || g0Card.grade !== 0) return state;

      const hasNirvanaInSoul = player.soul.some((sCard) => sCard.name.includes('เนอร์วานา') || sCard.name.includes('Nirvana'));
      if (fromSoul && !hasNirvanaInSoul) return state;
      if (!fromSoul) {
        if (handIndex === undefined || handIndex < 0 || handIndex >= player.hand.length) return state;
        const hCard = player.hand[handIndex];
        if (!hCard.name.includes('เนอร์วานา') && !hCard.name.includes('Nirvana')) return state;
      }

      if (playerId !== 'bot-player' && !costSelection) {
        const steps: CostStep[] = [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }];
        if (fromSoul) {
          steps.push({
            kind: 'SB',
            count: 1,
            requiredNameKeywords: ['เนอร์วานา', 'Nirvana'],
            label: 'Soul Blast (เนอร์วานา 1 ใบ)',
          });
        }
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'จ่าย COST: มหาเนอร์วานา',
          fromSoul
            ? 'เลือกการ์ดใน Damage Zone (CB 1) และการ์ด "เนอร์วานา" ในโซล (SB 1)'
            : 'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย CB(1)',
          steps,
          action,
          true
        );
        return nextState;
      }

      let costCardName = '';
      if (fromSoul) {
        const blasted = applySoulBlast(
          player,
          1,
          costSelection?.sbIndices ?? (soulIndex !== undefined ? [soulIndex] : undefined),
          { requiredNameKeywords: ['เนอร์วานา', 'Nirvana'] }
        );
        if (!blasted || blasted.length === 0) return state;
        costCardName = blasted[0].name;
      } else if (handIndex !== undefined) {
        const hCard = player.hand[handIndex];
        costCardName = hCard.name;
        player.drop.push(player.hand.splice(handIndex, 1)[0]);
      }

      if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
      player.mahaNirvanaActUsedThisTurn = true;

      // Revive G0 from drop to RC (find actual index of g0Card since drop was modified)
      const actualDropIdx = player.drop.findIndex((c) => c === g0Card);
      if (actualDropIdx !== -1) {
        player.drop.splice(actualDropIdx, 1);
        const emptyRc = (['RC_BACK_CENTER', 'RC_BACK_LEFT', 'RC_BACK_RIGHT', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).find((z) => !player.rearguards[z as keyof typeof player.rearguards]) || 'RC_BACK_CENTER';
        const destZone = targetZone || emptyRc;
        const existing = player.rearguards[destZone as keyof typeof player.rearguards];
        if (existing) {
          player.drop.push(existing.card);
          if (existing.originalDressUnits) player.drop.push(...existing.originalDressUnits);
          else if (existing.originalDressUnit) player.drop.push(existing.originalDressUnit);
          triggerLeaveRcCyberDraw(nextState, playerId, existing);
          triggerLuminosityRetire(nextState, playerId, existing);
        }
        const mahaUnit: FieldUnit = {
          instanceId: `unit-maha-act-${playerId}-${Date.now()}`,
          card: g0Card,
          zone: destZone,
          isRested: false,
          tempPower: 0,
          tempCritical: 0,
        };
        cancelActiveAttackIfOverCalled(nextState, playerId, destZone, mahaUnit.instanceId);
        player.rearguards[destZone as keyof typeof player.rearguards] = mahaUnit;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [ACT][VC] 1/Turn ของ [มหาเนอร์วานา]: จ่าย CB(1) & ทิ้ง [${costCardName}] ➔ ชุบชีวิต [${g0Card.name}] ลงช่อง ${destZone.replace('RC_', '')}!`,
          'SKILL'
        );
      }

      // Check opponent damage <= 4 -> deal 1 damage via Trigger Zone reveal
      if (opponent.damage.length <= 4 && opponent.deck.length > 0) {
        const dmgCard = opponent.deck.shift()!;
        opponent.triggerZone = dmgCard;
        nextState.pendingCheckReveal = {
          id: `skill-dmg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          playerId: opponentId,
          card: dmgCard,
          isDamageCheck: true,
          checkIndex: 1,
          totalChecks: 1,
          isSkillDamage: true,
        };
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `💥 สกิล [มหาเนอร์วานา]: คู่แข่งมีดาเมจ <= 4 ใบ ➔ ยิง 1 ดาเมจใส่แวนการ์ดคู่แข่ง (${dmgCard.name})!`,
          'DAMAGE'
        );
      } else if (opponent.damage.length > 4) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [มหาเนอร์วานา]: คู่แข่งมีดาเมจ ${opponent.damage.length} ใบ (5 ใบขึ้นไป) ➔ สกิลนี้จึงไม่สร้างความเสียหายเพิ่มเติม`,
          'SKILL'
        );
      }

      return nextState;
    }

    case 'ADVANCE_PHASE': {
      if (nextState.activePlayerId !== playerId) return state;

      if (nextState.phase === 'RIDE') {
        nextState.phase = 'MAIN';
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `Entered Main Phase. Call rear-guards and activate skills.`,
          'PHASE'
        );
      } else if (nextState.phase === 'MAIN') {
        nextState.phase = 'BATTLE';
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `Entered Battle Phase! Declare attacks.`,
          'PHASE'
        );
      }
      return nextState;
    }

    case 'INSTALL_CREST': {
      const { crestIndex } = action;
      const crestCards = player.crestDeck || player.crestZone || [];
      if (crestIndex < 0 || crestIndex >= crestCards.length) return state;

      const chosenCrest = crestCards[crestIndex];
      player.activeCrest = chosenCrest;
      if (!player.activeCrests) player.activeCrests = [];
      if (!player.activeCrests.some(c => c.id === chosenCrest.id)) {
        player.activeCrests.push(chosenCrest);
      }
      if (player.crestDeck) {
        player.crestDeck = player.crestDeck.filter((_, i) => i !== crestIndex);
      }

      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ ติดตั้ง [${chosenCrest.name}] จากเด็คเครสต์ในสภาพแนวนอนเรียบร้อย!`,
        'SKILL'
      );

      // Trigger field fetch if Crest has that AUTO
      if (chosenCrest.id === 'crest-uma' || chosenCrest.name.includes('Uma Musume')) {
        const isFieldOrder = (c: Card) => c.race === 'สนาม' || c.id === 'order-yayoi-sho' || c.id === 'order-satsuki-sho' || c.name.includes('Yayoi') || c.name.includes('Satsuki');
        const fieldInDeck = player.deck.map((c, i) => ({ source: 'DECK' as const, index: i, card: c })).filter(x => isFieldOrder(x.card));
        const fieldInHand = player.hand.map((c, i) => ({ source: 'HAND' as const, index: i, card: c })).filter(x => isFieldOrder(x.card));
        const fieldInDrop = player.drop.map((c, i) => ({ source: 'DROP' as const, index: i, card: c })).filter(x => isFieldOrder(x.card));
        const allFieldCandidates = [...fieldInDeck, ...fieldInHand, ...fieldInDrop];

        if (allFieldCandidates.length > 0) {
          if (playerId === 'bot-player') {
            const pick = allFieldCandidates[0];
            if (pick.source === 'DECK') {
              const removed = player.deck.splice(pick.index, 1)[0];
              player.orderZone.push(removed);
              shufflePlayerDeck(nextState, playerId);
            } else if (pick.source === 'HAND') {
              const removed = player.hand.splice(pick.index, 1)[0];
              player.orderZone.push(removed);
            } else {
              const removed = player.drop.splice(pick.index, 1)[0];
              player.orderZone.push(removed);
            }
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `✦ สกิล [AUTO] เครสต์ Uma Musume: นำเซ็ทออเดอร์ "สนาม" [${pick.card.name}] เข้า Order Zone!`,
              'SKILL'
            );
          } else {
            nextState.pendingUmaFieldSearch = {
              playerId,
              candidates: allFieldCandidates,
            };
          }
        }
      }

      return nextState;
    }

    case 'TACHYON_G3_ACT_CONFIRM': {
      if (!player.damage.some((d) => d.isFaceUp)) return state;
      const { chosenTopIndex, chosenDropIndex } = action;

      if (playerId !== 'bot-player' && !costSelection) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'จ่าย COST: แอคเนส ทาคิออน (CB 1)',
          'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย CB(1)',
          [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }],
          action,
          true
        );
        return nextState;
      }

      if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
      player.tachyonG3ActUsedThisTurn = true;

      if (chosenTopIndex !== undefined && nextState.pendingTachyonG3Act) {
        const top5 = nextState.pendingTachyonG3Act.top5Cards;
        const targetCard = top5[chosenTopIndex];
        if (targetCard) {
          const deckIdx = player.deck.findIndex((c) => c === targetCard);
          if (deckIdx !== -1) {
            player.deck.splice(deckIdx, 1);
          }
          player.orderZone.push(targetCard);
          shufflePlayerDeck(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [ACT][VC] 1/Turn ของ [สาวม้าเร็วเหนือแสง แอคเนส ทาคิออน]: จ่าย [CB(1)] นำการ์ดงานวิจัย [${targetCard.name}] จาก 5 ใบบนเข้า Order Zone และสับเด็ค!`,
            'SKILL'
          );
        }
      } else if (chosenDropIndex !== undefined) {
        if (chosenDropIndex >= 0 && chosenDropIndex < player.drop.length) {
          const targetCard = player.drop.splice(chosenDropIndex, 1)[0];
          player.orderZone.push(targetCard);
          shufflePlayerDeck(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [ACT][VC] 1/Turn ของ [สาวม้าเร็วเหนือแสง แอคเนส ทาคิออน]: จ่าย [CB(1)] นำการ์ดงานวิจัย [${targetCard.name}] จาก Drop Zone เข้า Order Zone!`,
            'SKILL'
          );
        }
      }

      nextState.pendingTachyonG3Act = null;
      return nextState;
    }

    case 'TACHYON_G3_ACT_CANCEL': {
      nextState.pendingTachyonG3Act = null;
      return nextState;
    }

    case 'TACHYON_G2_RIDE_CONFIRM': {
      if (!player.damage.some((d) => d.isFaceUp)) return state;
      if (playerId !== 'bot-player' && !costSelection) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'จ่าย COST: สาวม้านักวิจัย ทาคิออน (CB 1)',
          'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย CB(1)',
          [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }],
          action,
          true
        );
        return nextState;
      }

      if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
      const { chosenTopIndex } = action;

      if (chosenTopIndex !== undefined && nextState.pendingTachyonG2Ride) {
        const top5 = nextState.pendingTachyonG2Ride.top5Cards;
        const targetCard = top5[chosenTopIndex];
        if (targetCard) {
          let deckIdx = player.deck.slice(0, 5).findIndex((c) => c.id === targetCard.id && c.name === targetCard.name);
          if (deckIdx === -1) {
            deckIdx = player.deck.findIndex((c) => c.id === targetCard.id);
          }
          let cardToAdd: Card = targetCard;
          if (deckIdx !== -1) {
            cardToAdd = player.deck.splice(deckIdx, 1)[0];
          } else if (player.deck.length > 0) {
            player.deck.splice(0, 1);
          }
          player.hand.push(cardToAdd);
          emitHandReveal(nextState, playerId, [cardToAdd], 'DECK');
          shufflePlayerDeck(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] [สาวม้านักวิจัย ทาคิออน]: จ่าย [CB(1)] นำ [${cardToAdd.name}] ขึ้นมือ และสับเด็ค!`,
            'SKILL'
          );
        }
      } else {
        shufflePlayerDeck(nextState, playerId);
        nextState.pendingTachyonG2Ride = null;
        if (player.damage.some((d) => !d.isFaceUp) && playerId !== 'bot-player') {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] [สาวม้านักวิจัย ทาคิออน]: ไม่ได้นำการ์ดขึ้นมือ ➔ เลือกการ์ดคว่ำ 1 ใบเพื่อ [CC(1)]!`,
            'SKILL'
          );
          nextState.pendingCostPrompt = buildCostPrompt(
            playerId,
            'ทาคิออน: Counter Charge (1)',
            'เลือกการ์ดคว่ำใน Damage Zone 1 ใบเพื่อหงายคืน (CC 1)',
            [{ kind: 'CC', count: 1, label: 'Counter Charge (1)' }],
            { type: 'RESOLVE_PENDING_CC', count: 1, reason: 'สาวม้านักวิจัย ทาคิออน' },
            false
          );
          return nextState;
        }
        applyCounterCharge(player, 1);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO] [สาวม้านักวิจัย ทาคิออน]: ไม่ได้นำการ์ดขึ้นมือ ➔ ได้รับ [CC(1)] หงายดาเมจคืน 1 ใบ!`,
          'SKILL'
        );
      }

      nextState.pendingTachyonG2Ride = null;
      return nextState;
    }

    case 'TACHYON_G2_RIDE_CANCEL': {
      nextState.pendingTachyonG2Ride = null;
      return nextState;
    }

    case 'TACHYON_EXP_RIDE_CONFIRM': {
      if (!nextState.pendingTachyonExpRide) return state;
      const { candidateIndex } = action;
      const cand = nextState.pendingTachyonExpRide.candidates[candidateIndex];

      if (cand) {
        if (cand.source === 'DECK') {
          const removed = player.deck.splice(cand.index, 1)[0];
          player.orderZone.push(removed);
          shufflePlayerDeck(nextState, playerId);
          checkOrderZonePlacementTriggers(nextState, playerId, removed);
        } else {
          const removed = player.drop.splice(cand.index, 1)[0];
          player.orderZone.push(removed);
          checkOrderZonePlacementTriggers(nextState, playerId, removed);
        }
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ [∑ Experiment] นำ [${cand.card.name}] เข้า Order Zone เรียบร้อย!`,
          'SKILL'
        );
      }

      nextState.pendingTachyonExpRide = null;
      return nextState;
    }

    case 'TACHYON_EXP_RIDE_CANCEL': {
      nextState.pendingTachyonExpRide = null;
      return nextState;
    }

    case 'TACHYON_G3_ATTACK_CONFIRM': {
      if (!nextState.pendingTachyonG3Attack || nextState.pendingTachyonG3Attack.playerId !== playerId) return state;
      if (action.paySb1 !== false && player.soul.length >= 1) {
        const hasExplicitSoul = action.soulIndex !== undefined && action.soulIndex >= 0 && action.soulIndex < player.soul.length;
        if (playerId !== 'bot-player' && !costSelection && !hasExplicitSoul) {
          nextState.pendingCostPrompt = buildCostPrompt(
            playerId,
            'จ่าย COST: แอคเนส ทาคิออน (SB 1)',
            'เลือกการ์ดในโซล 1 ใบเพื่อจ่าย Soul Blast (1) รับไดรฟ์ +1 / Critical +1',
            [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }],
            action,
            true
          );
          return nextState;
        }
        const blasted = applySoulBlast(player, 1, costSelection?.sbIndices ?? (action.soulIndex !== undefined ? [action.soulIndex] : undefined));
        if (!blasted) return state;
        const soulCard = blasted[0];
        const orderCards = player.orderZone.filter(c => c.cardType !== 'CREST' && c.id !== 'crest-uma');
        const researchCards = orderCards.filter(c => c.race === 'งานวิจัย' || c.name.includes('วิจัย') || c.id.includes('research') || c.id.includes('medicine') || c.id.includes('sugar') || c.id.includes('max-speed') || c.id.includes('help-me-cafe'));
        
        let bonusText = '';
        if (orderCards.length >= 4 && nextState.currentAttack) {
          nextState.currentAttack.driveCount += 1;
          nextState.currentAttack.remainingDrives += 1;
          bonusText += ' [ไดรฟ์+1]';
        }
        if (researchCards.length >= 5 && player.vanguard) {
          player.vanguard.tempCritical += 1;
          bonusText += ' [Critical+1]';
        }

        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO][VC] ของ [สาวม้าเร็วเหนือแสง แอคเนส ทาคิออน]: จ่าย [SB(1) - ${soulCard.name}] ➔ ออเดอร์โซน (${orderCards.length} ใบ, งานวิจัย ${researchCards.length} ใบ) ได้รับ${bonusText}!`,
          'SKILL'
        );
      }
      nextState.pendingTachyonG3Attack = null;
      checkAndQueuePostAttackSkills(nextState, playerId);
      return nextState;
    }

    case 'TACHYON_G3_ATTACK_CANCEL': {
      nextState.pendingTachyonG3Attack = null;
      checkAndQueuePostAttackSkills(nextState, playerId);
      return nextState;
    }

    case 'DAIWA_SCARLET_BOOST_CONFIRM': {
      if (!nextState.pendingDaiwaScarletBoost || nextState.pendingDaiwaScarletBoost.playerId !== playerId) return state;
      const dropIndex = action.chosenDropIndex !== undefined ? action.chosenDropIndex : action.dropIndex;
      const explicitDmgIdx = action.chosenDamageIndex ?? action.damageIndex;
      const hasFaceDown = player.damage.some((d) => !d.isFaceUp);
      const hasExplicitDmg =
        explicitDmgIdx !== undefined &&
        explicitDmgIdx >= 0 &&
        explicitDmgIdx < player.damage.length &&
        !player.damage[explicitDmgIdx].isFaceUp;
      if (hasFaceDown && playerId !== 'bot-player' && !costSelection && !hasExplicitDmg) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'ไดวะ สกาเล็ต: Counter Charge (1)',
          'เลือกการ์ดคว่ำใน Damage Zone 1 ใบเพื่อหงายคืน (CC 1)',
          [{ kind: 'CC', count: 1, label: 'Counter Charge (1)' }],
          action,
          true
        );
        return nextState;
      }

      let soulMsg = '';
      if (dropIndex !== undefined && dropIndex >= 0 && dropIndex < player.drop.length) {
        const soulCard = player.drop.splice(dropIndex, 1)[0];
        player.soul.push(soulCard);
        soulMsg = `นำ [${soulCard.name}] เข้าสู่ Soul`;
      }
      let ccMsg = '';
      if (hasFaceDown) {
        const flipped = applyCounterCharge(player, 1, costSelection?.ccIndices ?? (action.chosenDamageIndex !== undefined || action.damageIndex !== undefined ? [action.chosenDamageIndex ?? action.damageIndex!] : undefined));
        if (flipped.length > 0) {
          ccMsg = ` และ [CC(1)] หงายดาเมจ [${flipped[0].name}]`;
        }
      }
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `👑 สกิล [AUTO] ของ [สาวม้ามิสเพอร์เฟกต์ ไดวะ สกาเล็ต]: ${soulMsg || 'ไม่เลือกการ์ดเข้าโซล'}${ccMsg || ''}!`,
        'SKILL'
      );
      nextState.pendingDaiwaScarletBoost = null;
      return nextState;
    }

    case 'DAIWA_SCARLET_BOOST_CANCEL': {
      nextState.pendingDaiwaScarletBoost = null;
      return nextState;
    }

    case 'EDWIDGE_BOOST_CONFIRM': {
      if (!nextState.pendingEdwidgeBoost || nextState.pendingEdwidgeBoost.playerId !== playerId) return state;
      const { boosterZone } = nextState.pendingEdwidgeBoost;
      const booster = player.rearguards[boosterZone as keyof typeof player.rearguards];
      if (booster) {
        player.soul.push(booster.card);
        player.rearguards[boosterZone as keyof typeof player.rearguards] = null;
        triggerLeaveRcCyberDraw(nextState, playerId, booster);
        const targetZone = action.targetUnitZone || action.targetPowerZone || 'VC';
        const targetUnit = targetZone === 'VC' ? player.vanguard : player.rearguards[targetZone as keyof typeof player.rearguards];
        if (targetUnit) {
          targetUnit.tempPower += 2000;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิลของ [${booster.card.name}]: จ่าย [นำยูนิตนี้เข้าโซล] ➔ มอบ [Power]+2000 ให้ [${targetUnit.card.name}] จนจบเทิร์น!`,
            'SKILL'
          );
        }
      }
      nextState.pendingEdwidgeBoost = null;
      return nextState;
    }

    case 'EDWIDGE_BOOST_CANCEL': {
      nextState.pendingEdwidgeBoost = null;
      return nextState;
    }

    case 'TACHYON_EXP_ATTACK_CONFIRM': {
      if (!nextState.pendingTachyonExpAttack) return state;
      const { soulIndex, targetUnitZones } = action;

      if (soulIndex >= 0 && soulIndex < player.soul.length) {
        const boundAgnes = player.soul.splice(soulIndex, 1)[0];
        player.bindZone.push(boundAgnes);

        const orderCards = player.orderZone.filter(c => c.cardType !== 'CREST' && c.id !== 'crest-uma');
        if (orderCards.length >= 4 && nextState.currentAttack) {
          nextState.currentAttack.driveCount += 1;
          nextState.currentAttack.remainingDrives += 1;
        }

        const maxCrit = nextState.pendingTachyonExpAttack.maxCritTargets;
        const effectiveTargets = (targetUnitZones || []).slice(0, maxCrit);
        effectiveTargets.forEach((z) => {
          const unit = player.rearguards[z as keyof typeof player.rearguards];
          if (unit) {
            unit.tempCritical += 1;
          }
        });

        // Store bound Tachyon to return to VC in [Rest] when entering opponent's turn (END_TURN)
        nextState.boundTachyonForReturn = {
          playerId,
          card: boundAgnes,
        };

        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `⚡ สกิล [AUTO][VC] [∑ Experiment]: ไบนด์ [${boundAgnes.name}] ➔ ${orderCards.length >= 4 ? 'ไดร์ฟ+1, ' : ''}มอบ Critical+1 แก่ ${effectiveTargets.length} ยูนิต! (การ์ดที่ไบนด์จะกลับมาไรด์ในสภาพ Rest เมื่อเข้าเทิร์นคู่แข่ง)`,
          'SKILL'
        );
      }

      nextState.pendingTachyonExpAttack = null;
      checkAndQueuePostAttackSkills(nextState, playerId);
      return nextState;
    }

    case 'TACHYON_EXP_ATTACK_CANCEL': {
      nextState.pendingTachyonExpAttack = null;
      checkAndQueuePostAttackSkills(nextState, playerId);
      return nextState;
    }

    case 'TACHYON_MEDICINE_ACT': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      const { cardId, handDiscardIndex } = action;

      if (!player.usedMedicineCardIds) player.usedMedicineCardIds = [];
      const targetId = cardId || 'order-tachyon-medicine';
      if (player.usedMedicineCardIds.includes(targetId)) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `⚠️ ยาปริศนาใบนี้ถูกใช้งานไปแล้วในเทิร์นนี้!`,
          'SKILL'
        );
        return state;
      }

      if (!player.damage.some((d) => d.isFaceUp)) {
        nextState.logs = logEvent(nextState.logs, playerId, player.name, `❌ ดาเมจหงายไม่พอสำหรับ CB(1)!`, 'SKILL');
        return state;
      }
      if (handDiscardIndex < 0 || handDiscardIndex >= player.hand.length) return state;

      if (playerId !== 'bot-player' && !costSelection) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'จ่าย COST: ยาปริศนาของทาคิออน (CB 1)',
          'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย CB(1)',
          [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }],
          action,
          true
        );
        return nextState;
      }

      if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
      const discarded = player.hand.splice(handDiscardIndex, 1)[0];
      player.drop.push(discarded);
      player.usedMedicineCardIds.push(targetId);

      if (player.deck.length === 0) return nextState;
      const topCard = player.deck.shift()!;

      if (topCard.cardType === 'TRIGGER_UNIT' && topCard.triggerType) {
        let chainManualHeal = false;
        if (topCard.triggerType === 'CRITICAL') {
          if (player.vanguard) {
            player.vanguard.tempCritical += 1;
            player.vanguard.tempPower += 10000;
          }
        } else if (topCard.triggerType === 'DRAW') {
          if (player.vanguard) player.vanguard.tempPower += 10000;
          drawCardFromDeckToHand(nextState, playerId);
        } else if (topCard.triggerType === 'FRONT') {
          ['VC', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT'].forEach((z) => {
            const u = z === 'VC' ? player.vanguard : player.rearguards[z as keyof typeof player.rearguards];
            if (u) u.tempPower += 10000;
          });
        } else if (topCard.triggerType === 'HEAL') {
          if (player.vanguard) player.vanguard.tempPower += 10000;
          if (player.damage.length >= opponent.damage.length && player.damage.length > 0) {
            if (playerId === 'bot-player') {
              const healed = player.damage.pop()!;
              player.drop.push(healed.card);
            } else {
              chainManualHeal = true;
            }
          }
        } else if (topCard.triggerType === 'OVER') {
          if (player.vanguard) player.vanguard.tempPower += 100000000;
          drawCardFromDeckToHand(nextState, playerId);
        }

        player.hand.push(topCard);
        emitHandReveal(nextState, playerId, [topCard], 'DECK');
        nextState.revealedCard = {
          card: topCard,
          message: `ยาปริศนาเปิดเจอ [${topCard.triggerType} TRIGGER] ${topCard.name}! แสดงผลทริกเกอร์และนำขึ้นมือ!`,
          sourcePlayerId: playerId,
        };

        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🧪 สกิล [ACT 1/Turn] [ยาปริศนาของทาคิออน]: เปิดเจอ [${topCard.triggerType} TRIGGER] [${topCard.name}] ➔ ใช้งานผลของทริกเกอร์และนำขึ้นมือ!`,
          'SKILL'
        );

        if (chainManualHeal) {
          nextState.revealedCard = null;
          nextState.pendingCostPrompt = buildCostPrompt(
            playerId,
            'ยาปริศนา: HEAL TRIGGER (ฟื้นฟู 1 ดาเมจ)',
            'เลือกการ์ดใน Damage Zone 1 ใบ (หงายหรือคว่ำก็ได้) เพื่อส่งลง Drop Zone',
            [{ kind: 'HEAL', count: 1, label: 'Heal Damage (1)' }],
            { type: 'RESOLVE_PENDING_HEAL', count: 1, reason: 'ยาปริศนาของทาคิออน (Heal Trigger)' },
            false
          );
        }
      } else {
        // Not a trigger unit -> Add to hand & open select RC modal for +5000 Power
        player.hand.push(topCard);
        emitHandReveal(nextState, playerId, [topCard], 'DECK');
        const hasRgs = Object.values(player.rearguards).some(u => !!u);
        if (playerId === 'bot-player' || !hasRgs) {
          const firstRg = Object.values(player.rearguards).find((u): u is FieldUnit => !!u);
          if (firstRg) firstRg.tempPower += 5000;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🧪 สกิล [ACT 1/Turn] [ยาปริศนาของทาคิออน]: เปิดเจอ [${topCard.name}] (ไม่ใช่ทริกเกอร์) ➔ มอบ [Power]+5000 ให้ [${firstRg?.card.name || 'สนาม'}] และนำการ์ดขึ้นมือ!`,
            'SKILL'
          );
        } else {
          nextState.pendingMedicineSelectRc = {
            playerId,
            revealedCard: topCard,
            cardId: targetId,
          };
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🧪 สกิล [ACT 1/Turn] [ยาปริศนาของทาคิออน]: เปิดเจอ [${topCard.name}] (ไม่ใช่ทริกเกอร์) ➔ กรุณาเลือกเรียร์การ์ด 1 ใบรับ [Power]+5000 จนจบเทิร์น!`,
            'SKILL'
          );
        }
      }

      return nextState;
    }

    case 'TACHYON_MEDICINE_BUFF_RC': {
      if (!nextState.pendingMedicineSelectRc || nextState.pendingMedicineSelectRc.playerId !== playerId) return state;
      const { targetRcZone } = action;
      const u = player.rearguards[targetRcZone as keyof typeof player.rearguards];
      if (u) {
        u.tempPower += 5000;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🧪 ยาปริศนาของทาคิออน: มอบ [Power]+5000 ให้แก่ [${u.card.name}] จนจบเทิร์น!`,
          'SKILL'
        );
      }
      nextState.pendingMedicineSelectRc = null;
      return nextState;
    }

    case 'MAX_SPEED_ORDER_PROMPT': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      const orderCardId = action.orderCardId || (action.orderIndex !== undefined && player.orderZone[action.orderIndex] ? player.orderZone[action.orderIndex].id : 'order-max-speed-limit');
      if (!player.usedMaxSpeedOrderIds) player.usedMaxSpeedOrderIds = [];
      if (player.usedMaxSpeedOrderIds.includes(orderCardId)) {
        nextState.logs = logEvent(nextState.logs, playerId, player.name, `⚠️ การ์ดนี้ใช้งานไปแล้วในเทิร์นนี้!`, 'SKILL');
        return state;
      }
      if (player.soul.length < 1) {
        nextState.logs = logEvent(nextState.logs, playerId, player.name, `❌ โซลไม่เพียงพอ (ต้องการ SB 1)!`, 'SKILL');
        return state;
      }
      const orderCards = player.orderZone.filter(c => c.cardType !== 'CREST' && c.id !== 'crest-uma');
      const oppRgs = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[])
        .filter(z => !!opponent.rearguards[z as keyof typeof opponent.rearguards] && !isProtectedFromOpponentChoice(opponent, z));

      if (playerId === 'bot-player') {
        const s = player.soul.pop()!;
        player.drop.push(s);
        player.usedMaxSpeedOrderIds.push(orderCardId);
        drawCardFromDeckToHand(nextState, playerId);
        if (orderCards.length >= 5 && oppRgs.length > 0) {
          const oppUnit = opponent.rearguards[oppRgs[0] as keyof typeof opponent.rearguards]!;
          opponent.bindZone.push(oppUnit.card);
          opponent.rearguards[oppRgs[0] as keyof typeof opponent.rearguards] = null;
          nextState.logs = logEvent(nextState.logs, playerId, player.name, `⚡ [ก้าวข้ามขีดจํากัดความเร็วสูงสุด]: จ่าย SB1 ➔ จั่ว 1 ใบ และไบนด์ ${oppUnit.card.name}!`, 'SKILL');
        } else {
          drawCardFromDeckToHand(nextState, playerId);
          if (player.vanguard) player.vanguard.tempPower += 5000;
          nextState.logs = logEvent(nextState.logs, playerId, player.name, `⚡ [ก้าวข้ามขีดจํากัดความเร็วสูงสุด]: จ่าย SB1 ➔ จั่วรวม 2 ใบ และแวนการ์ด +5000!`, 'SKILL');
        }
        return nextState;
      }

      nextState.pendingMaxSpeedOrder = {
        playerId,
        orderCardId,
        orderIndex: action.orderIndex ?? player.orderZone.findIndex(c => c.id === orderCardId),
        orderCount: orderCards.length,
        opponentRearguards: oppRgs.map(z => ({ zone: z, unit: opponent.rearguards[z as keyof typeof opponent.rearguards]! })),
        opponentRearguardZones: oppRgs,
        soulCards: player.soul.map((card, soulIndex) => ({ card, soulIndex })),
      };
      return nextState;
    }

    case 'MAX_SPEED_ORDER_CONFIRM': {
      if (!nextState.pendingMaxSpeedOrder || nextState.pendingMaxSpeedOrder.playerId !== playerId) return state;
      const orderCardId = action.orderCardId || (action.orderIndex !== undefined && player.orderZone[action.orderIndex] ? player.orderZone[action.orderIndex].id : 'order-max-speed-limit');
      const { soulIndex, targetOpponentRcZone, didNotBind } = action;
      if (player.soul.length < 1) return state;
      const hasExplicitSoul = soulIndex >= 0 && soulIndex < player.soul.length;
      if (playerId !== 'bot-player' && !costSelection && !hasExplicitSoul) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'จ่าย COST: ก้าวข้ามขีดจำกัดความเร็วสูงสุด (SB 1)',
          'เลือกการ์ดในโซล 1 ใบเพื่อจ่าย Soul Blast (1)',
          [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }],
          action,
          true
        );
        return nextState;
      }

      const blasted = applySoulBlast(player, 1, costSelection?.sbIndices ?? (soulIndex >= 0 && soulIndex < player.soul.length ? [soulIndex] : undefined));
      if (!blasted) return state;
      const s = blasted[0];
      if (!player.usedMaxSpeedOrderIds) player.usedMaxSpeedOrderIds = [];
      player.usedMaxSpeedOrderIds.push(orderCardId);

      // Always Draw 1
      drawCardFromDeckToHand(nextState, playerId);

      const orderCards = player.orderZone.filter(c => c.cardType !== 'CREST' && c.id !== 'crest-uma');
      let boundUnitName = '';
      if (orderCards.length >= 5 && targetOpponentRcZone && !didNotBind) {
        const oppUnit = opponent.rearguards[targetOpponentRcZone as keyof typeof opponent.rearguards];
        if (oppUnit && !isProtectedFromOpponentChoice(opponent, targetOpponentRcZone)) {
          addToPlayerBind(opponent, oppUnit.card);
          if (oppUnit.originalDressUnits) addToPlayerBind(opponent, ...oppUnit.originalDressUnits);
          opponent.rearguards[targetOpponentRcZone as keyof typeof opponent.rearguards] = null;
          boundUnitName = oppUnit.card.name;
        }
      }

      if (boundUnitName) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `⚡ สกิล [ก้าวข้ามขีดจํากัดความเร็วสูงสุด]: จ่าย [SB(1) - ${s.name}] ➔ จั่วการ์ด 1 ใบ และไบนด์ [${boundUnitName}] ของคู่แข่ง!`,
          'SKILL'
        );
      } else {
        drawCardFromDeckToHand(nextState, playerId);
        if (player.vanguard) {
          player.vanguard.tempPower += 5000;
        }
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `⚡ สกิล [ก้าวข้ามขีดจํากัดความเร็วสูงสุด]: จ่าย [SB(1) - ${s.name}] ➔ จั่วการ์ด 1 ใบ (ไม่ได้ไบนด์) จั่วการ์ดเพิ่มอีก 1 ใบ และแวนการ์ด [Power]+5000 จนจบเทิร์น!`,
          'SKILL'
        );
      }

      nextState.pendingMaxSpeedOrder = null;
      return nextState;
    }

    case 'MAX_SPEED_ORDER_CANCEL': {
      nextState.pendingMaxSpeedOrder = null;
      return nextState;
    }

    case 'ARIMA_KINEN_PROMPT': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      const orderCardId = action.orderCardId || (action.orderIndex !== undefined && player.orderZone[action.orderIndex] ? player.orderZone[action.orderIndex].id : 'order-arima-kinen');
      if (!player.usedArimaKinenOrderIds) player.usedArimaKinenOrderIds = [];
      if (player.usedArimaKinenOrderIds.includes(orderCardId)) {
        nextState.logs = logEvent(nextState.logs, playerId, player.name, `⚠️ Arima Kinen ใช้งานไปแล้วในเทิร์นนี้!`, 'SKILL');
        return state;
      }
      const fieldOrders = player.orderZone.filter(c => c.race === 'สนาม' || c.id.includes('sho') || c.id.includes('arima') || c.name.includes('Arima'));
      if (fieldOrders.length < 3) {
        nextState.logs = logEvent(nextState.logs, playerId, player.name, `❌ ต้องมีการ์ดสนาม 3 ใบขึ้นไปใน Order Zone (ปัจจุบันมี ${fieldOrders.length} ใบ)!`, 'SKILL');
        return state;
      }
      const faceUpIdx = player.damage.findIndex(d => d.isFaceUp);
      if (faceUpIdx === -1) {
        nextState.logs = logEvent(nextState.logs, playerId, player.name, `❌ ดาเมจหงายไม่เพียงพอสำหรับ CB(1)!`, 'SKILL');
        return state;
      }

      if (playerId === 'bot-player') {
        player.damage[faceUpIdx].isFaceUp = false;
        player.usedArimaKinenOrderIds.push(orderCardId);
        const buffedNames: string[] = [];
        if (player.vanguard && (player.vanguard.card.race.includes('สาวม้า') || player.vanguard.card.nation === 'Lyrical Monasterio')) {
          player.vanguard.tempPower += 5000;
          buffedNames.push(player.vanguard.card.name);
        }
        Object.values(player.rearguards).forEach(u => {
          if (u && (u.card.race.includes('สาวม้า') || u.card.nation === 'Lyrical Monasterio')) {
            u.tempPower += 5000;
            buffedNames.push(u.card.name);
          }
        });
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🏆 สกิล [ACT] [Arima Kinen]: จ่าย [CB(1)] ➔ ยูนิต <สาวม้า> ทั้งหมด (${buffedNames.join(', ')}) ได้รับ [Power]+5000 จนจบเทิร์น!`,
          'SKILL'
        );
        return nextState;
      }

      nextState.pendingArimaKinen = {
        playerId,
        orderCardId,
        orderIndex: action.orderIndex ?? player.orderZone.findIndex(c => c.id === orderCardId),
        fieldCount: fieldOrders.length,
        faceUpDamageCount: player.damage.filter(d => d.isFaceUp).length,
      };
      return nextState;
    }

    case 'ARIMA_KINEN_CONFIRM': {
      if (!nextState.pendingArimaKinen || nextState.pendingArimaKinen.playerId !== playerId) return state;
      const orderCardId = action.orderCardId || (action.orderIndex !== undefined && player.orderZone[action.orderIndex] ? player.orderZone[action.orderIndex].id : 'order-arima-kinen');
      if (!player.damage.some(d => d.isFaceUp)) return state;
      const { damageIndex } = action;
      const hasExplicitDmg =
        damageIndex !== undefined &&
        damageIndex >= 0 &&
        damageIndex < player.damage.length &&
        player.damage[damageIndex].isFaceUp;
      if (playerId !== 'bot-player' && !costSelection && !hasExplicitDmg) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'จ่าย COST: Arima Kinen (CB 1)',
          'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย CB(1)',
          [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }],
          action,
          true
        );
        return nextState;
      }
      if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices ?? (hasExplicitDmg ? [damageIndex!] : undefined))) return state;
      if (!player.usedArimaKinenOrderIds) player.usedArimaKinenOrderIds = [];
      player.usedArimaKinenOrderIds.push(orderCardId);

      const buffedNames: string[] = [];
      if (player.vanguard && (player.vanguard.card.race.includes('สาวม้า') || player.vanguard.card.nation === 'Lyrical Monasterio')) {
        player.vanguard.tempPower += 5000;
        buffedNames.push(player.vanguard.card.name);
      }
      Object.values(player.rearguards).forEach(u => {
        if (u && (u.card.race.includes('สาวม้า') || u.card.nation === 'Lyrical Monasterio')) {
          u.tempPower += 5000;
          buffedNames.push(u.card.name);
        }
      });

      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `🏆 สกิล [ACT] [Arima Kinen]: จ่าย [CB(1)] ➔ ยูนิต <สาวม้า> ทั้งหมด (${buffedNames.join(', ')}) ได้รับ [Power]+5000 จนจบเทิร์น!`,
        'SKILL'
      );
      nextState.pendingArimaKinen = null;
      return nextState;
    }

    case 'ARIMA_KINEN_CANCEL': {
      nextState.pendingArimaKinen = null;
      return nextState;
    }

    case 'HELP_ME_CAFE_PLACE_CONFIRM': {
      if (!nextState.pendingHelpMeCafePlace || nextState.pendingHelpMeCafePlace.playerId !== playerId) return state;
      const { dropIndex } = action;
      if (dropIndex !== undefined && dropIndex >= 0 && dropIndex < player.drop.length) {
        const pickedCard = player.drop.splice(dropIndex, 1)[0];
        player.hand.push(pickedCard);
        emitHandReveal(nextState, playerId, [pickedCard], 'DROP');
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `☕ สกิล [AUTO] [มาช่วยฉันหน่อยสิ คาเฟ่จางงงงง~]: นำ Normal Unit [${pickedCard.name}] จากดรอปโซนขึ้นมือ!`,
          'SKILL'
        );
      }
      nextState.pendingHelpMeCafePlace = null;
      return nextState;
    }

    case 'HELP_ME_CAFE_PLACE_CANCEL': {
      nextState.pendingHelpMeCafePlace = null;
      return nextState;
    }

    case 'HELP_ME_CAFE_ACT_PROMPT': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      const orderCardId = action.orderCardId || (action.orderIndex !== undefined && player.orderZone[action.orderIndex] ? player.orderZone[action.orderIndex].id : 'order-help-me-cafe');
      const oIdx = player.orderZone.findIndex(c => c.id === orderCardId || c.name.includes('มาช่วยฉันหน่อยสิ คาเฟ่'));
      if (oIdx === -1) return state;

      const vgGrade = player.vanguard?.card.grade || 0;
      const dropCandidates = player.drop
        .map((c, i) => ({ card: c, dropIndex: i }))
        .filter(x => x.card.cardType === 'NORMAL_UNIT' && x.card.grade <= vgGrade);

      if (dropCandidates.length < 2) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ มี Normal Unit ที่เกรด ≤ แวนการ์ดในดรอปโซนไม่ถึง 2 ใบ (ปัจจุบันมี ${dropCandidates.length} ใบ)!`,
          'SKILL'
        );
        return state;
      }

      const openRcs = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[])
        .filter(z => !player.rearguards[z as keyof typeof player.rearguards]);

      if (playerId === 'bot-player') {
        const oCard = player.orderZone.splice(oIdx, 1)[0];
        player.drop.push(oCard);
        const sortedCand = [...dropCandidates].sort((a, b) => b.dropIndex - a.dropIndex);
        const c1 = player.drop.splice(sortedCand[0].dropIndex, 1)[0];
        const c2 = player.drop.splice(sortedCand[1].dropIndex, 1)[0];
        if (openRcs.length > 0) {
          player.rearguards[openRcs[0] as keyof typeof player.rearguards] = {
            instanceId: `unit-cafe-${playerId}-${Date.now()}`,
            card: c1,
            zone: openRcs[0],
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
          };
          putCardOnDeckBottom(player, c2, nextState, playerId);
        } else {
          [c1, c2].forEach((c) => putCardOnDeckBottom(player, c, nextState, playerId));
        }
        nextState.logs = logEvent(nextState.logs, playerId, player.name, `☕ [มาช่วยฉันหน่อยสิ คาเฟ่จางงงงง~]: ส่งการ์ดลงดรอป คอล ${c1.name} และวาง ${c2.name} ไว้ใต้กอง!`, 'SKILL');
        return nextState;
      }

      nextState.pendingHelpMeCafeAct = {
        playerId,
        orderCardId,
        orderIndex: action.orderIndex ?? oIdx,
        candidates: dropCandidates,
        eligibleDropCards: dropCandidates,
        openRcZones: openRcs,
      };
      return nextState;
    }

    case 'HELP_ME_CAFE_ACT_CONFIRM': {
      if (!nextState.pendingHelpMeCafeAct || nextState.pendingHelpMeCafeAct.playerId !== playerId) return state;
      const orderCardId = action.orderCardId || (action.orderIndex !== undefined && player.orderZone[action.orderIndex] ? player.orderZone[action.orderIndex].id : 'order-help-me-cafe');
      const { callDropIndex, targetRcZone, bottomDeckDropIndex } = action;

      const oIdx = player.orderZone.findIndex(c => c.id === orderCardId || c.name.includes('มาช่วยฉันหน่อยสิ คาเฟ่'));
      if (oIdx !== -1) {
        const oCard = player.orderZone.splice(oIdx, 1)[0];
        player.drop.push(oCard);
      }

      const indices = [
        { type: 'CALL', idx: callDropIndex },
        { type: 'BOTTOM', idx: bottomDeckDropIndex },
      ].filter(x => x.idx !== undefined && x.idx >= 0 && x.idx < player.drop.length)
       .sort((a, b) => b.idx! - a.idx!);

      let calledCard: Card | null = null;
      let bottomCard: Card | null = null;

      for (const item of indices) {
        const spliced = player.drop.splice(item.idx!, 1)[0];
        if (item.type === 'CALL') calledCard = spliced;
        else bottomCard = spliced;
      }

      if (calledCard && targetRcZone && !player.rearguards[targetRcZone as keyof typeof player.rearguards]) {
        player.rearguards[targetRcZone as keyof typeof player.rearguards] = {
          instanceId: `unit-cafe-act-${playerId}-${Date.now()}`,
          card: calledCard,
          zone: targetRcZone,
          isRested: false,
          tempPower: 0,
          tempCritical: 0,
        };
      } else if (calledCard) {
        putCardOnDeckBottom(player, calledCard, nextState, playerId);
      }

      if (bottomCard) {
        putCardOnDeckBottom(player, bottomCard, nextState, playerId);
      }

      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `☕ สกิล [ACT] [มาช่วยฉันหน่อยสิ คาเฟ่จางงงงง~]: ส่งการ์ดลงดรอป ➔ ${calledCard ? `คอล [${calledCard.name}] ลงช่อง ${targetRcZone?.replace('RC_', '')}` : ''}${bottomCard ? ` และนำ [${bottomCard.name}] วางไว้ใต้กองการ์ด!` : '!' }`,
        'SKILL'
      );

      nextState.pendingHelpMeCafeAct = null;
      return nextState;
    }

    case 'HELP_ME_CAFE_ACT_CANCEL': {
      nextState.pendingHelpMeCafeAct = null;
      return nextState;
    }

    case 'TACHYON_SUGAR_PROMPT': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      const orderCards = player.orderZone.filter(c => c.cardType !== 'CREST' && c.id !== 'crest-uma');
      if (orderCards.length < 4) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ ต้องมีการ์ดในออเดอร์โซน 4 ใบหรือมากกว่า จึงจะใช้ความสามารถนี้ได้ (ปัจจุบันมี ${orderCards.length} ใบ)`,
          'SKILL'
        );
        return state;
      }
      let targetOrderIdx = action.orderIndex !== undefined 
        ? action.orderIndex 
        : player.orderZone.findIndex(c => c.id === 'order-tachyon-sugar' || c.id.includes('sugar') || c.name.includes('ตาล'));
      if (targetOrderIdx < 0 || targetOrderIdx >= player.orderZone.length || (!player.orderZone[targetOrderIdx].id.includes('sugar') && !player.orderZone[targetOrderIdx].name.includes('ตาล'))) {
        targetOrderIdx = player.orderZone.findIndex(c => c.id === 'order-tachyon-sugar' || c.id.includes('sugar') || c.name.includes('ตาล'));
      }
      if (targetOrderIdx < 0) return state;

      const dropCandidates = player.drop
        .map((card, dropIndex) => ({ card, dropIndex }))
        .filter(({ card }) => card.name.includes('พ็อกเก็จ') || card.name.includes('คาเฟ่') || card.name.includes('Pocket') || card.name.includes('Cafe'));

      if (playerId === 'bot-player') {
        if (dropCandidates.length > 0) {
          const sugarCard = player.orderZone.splice(targetOrderIdx, 1)[0];
          player.soul.push(sugarCard);
          const targetCard = player.drop.splice(dropCandidates[0].dropIndex, 1)[0];
          player.hand.push(targetCard);
          emitHandReveal(nextState, playerId, [targetCard], 'DROP');
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [ACT] [นํ้าตาลจะช่วยเพิ่มความเร็วได้ไหมน้าา~]: นำเข้าโซล ➔ เก็บ [${targetCard.name}] จาก Drop Zone ขึ้นมือ!`,
            'SKILL'
          );
        }
        return nextState;
      }

      nextState.pendingTachyonSugar = {
        playerId,
        orderIndex: targetOrderIdx,
        candidates: dropCandidates,
      };
      return nextState;
    }

    case 'TACHYON_SUGAR_CONFIRM': {
      if (!nextState.pendingTachyonSugar || nextState.pendingTachyonSugar.playerId !== playerId) return state;
      const { orderIndex, dropIndex } = action;

      let sugarIdx = (orderIndex >= 0 && orderIndex < player.orderZone.length && (player.orderZone[orderIndex].id.includes('sugar') || player.orderZone[orderIndex].name.includes('ตาล')))
        ? orderIndex
        : player.orderZone.findIndex(c => c.id.includes('sugar') || c.name.includes('ตาล'));

      if (sugarIdx === -1) return state;
      const sugarCard = player.orderZone.splice(sugarIdx, 1)[0];
      player.soul.push(sugarCard);

      if (dropIndex !== undefined && dropIndex >= 0 && dropIndex < player.drop.length) {
        const targetCard = player.drop.splice(dropIndex, 1)[0];
        player.hand.push(targetCard);
        emitHandReveal(nextState, playerId, [targetCard], 'DROP');

        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [ACT] [${sugarCard.name}]: นำเข้าโซล ➔ เก็บ [${targetCard.name}] จาก Drop Zone ขึ้นมือ!`,
          'SKILL'
        );
      } else {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [ACT] [${sugarCard.name}]: นำการ์ดเข้าสู่โซลสำเร็จ!`,
          'SKILL'
        );
      }
      nextState.pendingTachyonSugar = null;
      return nextState;
    }

    case 'TACHYON_SUGAR_CANCEL': {
      nextState.pendingTachyonSugar = null;
      return nextState;
    }

    case 'TACHYON_SUGAR_ACT': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      const orderCards = player.orderZone.filter(c => c.cardType !== 'CREST' && c.id !== 'crest-uma');
      if (orderCards.length < 4) return state;

      const orderIndex = action.orderIndex ?? player.orderZone.findIndex((c) => c.id === 'order-tachyon-sugar' || c.name.includes('นํ้าตาลจะช่วยเพิ่มความเร็ว'));
      if (orderIndex < 0) return state;

      const dropCandidates = player.drop
        .map((card, dropIndex) => ({ card, dropIndex }))
        .filter(({ card }) => card.name.includes('พ็อกเก็จ') || card.name.includes('คาเฟ่') || card.name.includes('Pocket') || card.name.includes('Cafe'));

      if (dropCandidates.length === 0) return state;

      const sugarCard = player.orderZone.splice(orderIndex, 1)[0];
      player.soul.push(sugarCard);

      const dropIdx = action.dropIndex ?? dropCandidates[0].dropIndex;
      const targetCard = player.drop.splice(dropIdx, 1)[0];
      player.hand.push(targetCard);
      emitHandReveal(nextState, playerId, [targetCard], 'DROP');

      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล [ACT] [นํ้าตาลจะช่วยเพิ่มความเร็วได้ไหมน้าา~]: นำเข้าโซล ➔ เก็บ [${targetCard.name}] จาก Drop Zone ขึ้นมือ!`,
        'SKILL'
      );
      return nextState;
    }

    case 'POCKET_SEARCH_CONFIRM': {
      if (!nextState.pendingPocketSearch || nextState.pendingPocketSearch.playerId !== playerId) return state;
      const { chosenDeckCardIndex } = action;
      if (chosenDeckCardIndex !== undefined && chosenDeckCardIndex >= 0 && chosenDeckCardIndex < player.deck.length) {
        const pickedCard = player.deck.splice(chosenDeckCardIndex, 1)[0];
        player.hand.push(pickedCard);
        emitHandReveal(nextState, playerId, [pickedCard], 'DECK');
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO] ของ [สาวม้าผู้โค่นล้มจอมเผด็จการ จังเกิล พ็อกเก็จ]: นำ [${pickedCard.name}] ขึ้นมือ และสับเด็ค!`,
          'SKILL'
        );
      }
      shufflePlayerDeck(nextState, playerId);
      nextState.pendingPocketSearch = null;
      return nextState;
    }

    case 'POCKET_SEARCH_CANCEL': {
      if (nextState.pendingPocketSearch && nextState.pendingPocketSearch.playerId === playerId) {
        shufflePlayerDeck(nextState, playerId);
      }
      nextState.pendingPocketSearch = null;
      return nextState;
    }

    case 'SATSUKI_SHO_STAND_CONFIRM': {
      if (!nextState.pendingSatsukiShoStand || nextState.pendingSatsukiShoStand.playerId !== playerId) return state;
      const faceUpCount = player.damage.filter((d) => d.isFaceUp).length;
      if (faceUpCount < 2 || player.soul.length < 1) return state;

      if (playerId !== 'bot-player' && !costSelection) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'จ่าย COST: Satsuki Sho (CB 2, SB 1)',
          'เลือกการ์ดหงายใน Damage Zone 2 ใบ และการ์ดในโซล 1 ใบเพื่อสั่ง [Stand] เรียร์การ์ด',
          [
            { kind: 'CB', count: 2, label: 'Counter Blast (2)' },
            { kind: 'SB', count: 1, label: 'Soul Blast (1)' },
          ],
          action,
          true
        );
        return nextState;
      }

      if (!payCbWithDiscount(player, 2, 'OTHER', costSelection?.cbIndices)) return state;
      if (!applySoulBlast(player, 1, costSelection?.sbIndices)) return state;

      const orderCards = player.orderZone.filter(c => c.cardType !== 'CREST' && c.id !== 'crest-uma');
      const vgHasTachyon = player.vanguard && (player.vanguard.card.name.includes('ทาคิออน') || player.vanguard.card.name.toLowerCase().includes('tachyon'));

      const { rearguardZones } = action;
      rearguardZones.forEach((z) => {
        const u = player.rearguards[z as keyof typeof player.rearguards];
        if (u) {
          u.isRested = false;
          // Manhattan Cafe Stand buff!
          if ((u.card.id === 'manhattan-cafe' || u.card.name.includes('แมนฮัตตัน คาเฟ่')) && vgHasTachyon) {
            const standBonus = orderCards.length >= 5 ? 10000 : 5000;
            u.tempPower += standBonus;
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `⚡ สกิล Glitter ของ [สาวม้าความมืดที่คุกคาม แมนฮัตตัน คาเฟ่]: เมื่อ Stand ด้วยความสามารถการ์ด ➔ ได้รับ [Power]+${standBonus.toLocaleString()} จนจบเทิร์นคุณ!`,
              'SKILL'
            );
          }
        }
      });

      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `🏆 สกิล [AUTO] Set Order "Satsuki Sho": จ่าย [CB(2), SB(1)] ➔ สั่ง [Stand] เรียร์การ์ด ${rearguardZones.length} ใบ!`,
        'SKILL'
      );

      nextState.pendingSatsukiShoStand = null;
      checkAndQueuePostAttackSkills(nextState, playerId);
      return nextState;
    }

    case 'SATSUKI_SHO_STAND_CANCEL': {
      nextState.pendingSatsukiShoStand = null;
      checkAndQueuePostAttackSkills(nextState, playerId);
      return nextState;
    }

    case 'UMA_FIELD_FETCH_CONFIRM': {
      if (!nextState.pendingUmaFieldSearch) return state;
      const { candidateIndex } = action;
      const cand = nextState.pendingUmaFieldSearch.candidates[candidateIndex];

      if (cand) {
        let placedCard: Card;
        if (cand.source === 'DECK') {
          placedCard = player.deck.splice(cand.index, 1)[0];
          player.orderZone.push(placedCard);
          shufflePlayerDeck(nextState, playerId);
        } else if (cand.source === 'HAND') {
          placedCard = player.hand.splice(cand.index, 1)[0];
          player.orderZone.push(placedCard);
        } else {
          placedCard = player.drop.splice(cand.index, 1)[0];
          player.orderZone.push(placedCard);
        }
        checkOrderZonePlacementTriggers(nextState, playerId, placedCard);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO] เครสต์ Uma Musume: นำเซ็ทออเดอร์ "สนาม" [${cand.card.name}] เข้า Order Zone!`,
          'SKILL'
        );
      }

      nextState.pendingUmaFieldSearch = null;
      return nextState;
    }

    case 'UMA_FIELD_FETCH_CANCEL': {
      nextState.pendingUmaFieldSearch = null;
      return nextState;
    }

    case 'SCARLET_G2_CALL_CONFIRM': {
      if (!nextState.pendingScarletCall || nextState.pendingScarletCall.playerId !== playerId) return state;
      const { payCost } = action;
      if (payCost) {
        if (player.soul.length >= 2) {
          if (playerId !== 'bot-player' && !costSelection) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              'จ่าย COST: ลูกสาวผู้น่ารักของทาคิออน สกาเล็ต (SB 2)',
              'เลือกการ์ดในโซล 2 ใบเพื่อจ่าย Soul Blast (2) จั่วการ์ด 2 ใบ',
              [{ kind: 'SB', count: 2, label: 'Soul Blast (2)' }],
              action,
              true
            );
            return nextState;
          }
          if (!applySoulBlast(player, 2, costSelection?.sbIndices)) return state;
          drawCardsFromDeckToHand(nextState, playerId, 2);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] [ลูกสาวผู้น่ารักของทาคิออน สกาเล็ต]: จ่าย [SB(2)] ➔ จั่วการ์ด 2 ใบ!`,
            'SKILL'
          );
        }
      }
      nextState.pendingScarletCall = null;
      return nextState;
    }

    case 'HOPEFUL_STAKES_PAY': {
      if (!nextState.pendingHopefulStakes || nextState.pendingHopefulStakes.playerId !== playerId) return state;
      const { payCost } = action;
      if (payCost) {
        if (player.soul.length >= 1) {
          if (playerId !== 'bot-player' && !costSelection) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              'จ่าย COST: Hopeful Stakes (SB 1)',
              'เลือกการ์ดในโซล 1 ใบเพื่อจ่าย Soul Blast (1) จั่วการ์ด 1 ใบ',
              [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }],
              action,
              true
            );
            return nextState;
          }
          if (!applySoulBlast(player, 1, costSelection?.sbIndices)) return state;
          drawCardFromDeckToHand(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] Set Order "Hopeful Stakes": จ่าย [SB(1)] ➔ จั่วการ์ด 1 ใบ!`,
            'SKILL'
          );
        }
      }
      nextState.pendingHopefulStakes = null;
      return nextState;
    }

    case 'DAIWA_SCARLET_ACT_PROMPT': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      if (player.daiwaScarletActUsedThisTurn) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `⚠️ ความสามารถ [ACT 1/Turn] ของ [สาวม้ามิสเพอร์เฟกต์ ไดวะ สกาเล็ต] ถูกใช้งานไปแล้วในเทิร์นนี้`,
          'SKILL'
        );
        return state;
      }

      const orderCards = player.orderZone.filter(c => c.cardType !== 'CREST' && c.id !== 'crest-uma');
      if (orderCards.length === 0) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `❌ ต้องมีการ์ด Set Order ใน Order Zone สำหรับไบนด์เพื่อจ่ายคอส!`,
          'SKILL'
        );
        return state;
      }

      const deckCandidates = player.deck
        .map((card, deckIndex) => ({ card, deckIndex }))
        .filter(({ card }) => card.name.includes('ทาคิออน') || card.name.toLowerCase().includes('tachyon'));

      nextState.pendingDaiwaScarletAct = {
        playerId,
        orderCards,
        deckCandidates,
      };
      return nextState;
    }

    case 'DAIWA_SCARLET_ACT_CONFIRM': {
      if (!nextState.pendingDaiwaScarletAct || nextState.pendingDaiwaScarletAct.playerId !== playerId) return state;
      const { chosenOrderIndex, chosenDeckCardIndex } = action;

      // chosenOrderIndex may be an index into pendingDaiwaScarletAct.orderCards (which excludes CREST)
      const targetOrderCard = nextState.pendingDaiwaScarletAct.orderCards[chosenOrderIndex];
      let realOrderIdx = -1;
      if (targetOrderCard) {
        realOrderIdx = player.orderZone.findIndex(
          (c) => c.cardType !== 'CREST' && c.id !== 'crest-uma' && c.id === targetOrderCard.id
        );
      }
      if (realOrderIdx === -1) {
        realOrderIdx = player.orderZone.findIndex((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma');
      }

      if (realOrderIdx >= 0 && realOrderIdx < player.orderZone.length) {
        const boundOrder = player.orderZone.splice(realOrderIdx, 1)[0];
        addToPlayerBind(player, boundOrder);

        const cand = nextState.pendingDaiwaScarletAct.deckCandidates.find(
          (c) => c.deckIndex === chosenDeckCardIndex
        );
        let realDeckIdx =
          chosenDeckCardIndex !== undefined &&
          chosenDeckCardIndex >= 0 &&
          chosenDeckCardIndex < player.deck.length
            ? chosenDeckCardIndex
            : -1;
        if (cand && (realDeckIdx === -1 || player.deck[realDeckIdx]?.id !== cand.card.id)) {
          realDeckIdx = player.deck.findIndex((c) => c.id === cand.card.id);
        }

        if (realDeckIdx >= 0 && realDeckIdx < player.deck.length) {
          const pickedCard = player.deck.splice(realDeckIdx, 1)[0];
          player.hand.push(pickedCard);
          emitHandReveal(nextState, playerId, [pickedCard], 'DECK');
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [ACT] [สาวม้ามิสเพอร์เฟกต์ ไดวะ สกาเล็ต]: ไบนด์ [${boundOrder.name}] จาก Order Zone ➔ นำ [${pickedCard.name}] ขึ้นมือ และสับเด็ค!`,
            'SKILL'
          );
        } else {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [ACT] [สาวม้ามิสเพอร์เฟกต์ ไดวะ สกาเล็ต]: ไบนด์ [${boundOrder.name}] จาก Order Zone และสับเด็ค!`,
            'SKILL'
          );
        }
        shufflePlayerDeck(nextState, playerId);
        player.daiwaScarletActUsedThisTurn = true;
      }

      nextState.pendingDaiwaScarletAct = null;
      return nextState;
    }

    case 'DAIWA_SCARLET_ACT_CANCEL': {
      nextState.pendingDaiwaScarletAct = null;
      return nextState;
    }

    case 'ACTIVATE_CYBER_END_FREE_STRIDE': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'RIDE') return state;
      if (player.hasStriddenThisTurn || player.freeStrideThisTurn) return state;
      const vg = player.vanguard;
      if (!vg || (!vg.card.id.startsWith('bg-cyber-end-dragon') && vg.card.name !== 'มังกรจักรกลแห่งจุดจบ ไซเบอร์ เอนด์ ดราก้อน')) {
        return state;
      }
      const uniqueIndices = Array.from(new Set(action.dropIndices)).filter(
        (idx) => idx >= 0 && idx < player.drop.length
      );
      if (uniqueIndices.length !== 2) return state;
      const validAll = uniqueIndices.every(
        (idx) => player.drop[idx].cardType === 'NORMAL_UNIT' && hasCyberDragonClanOrName(player.drop[idx])
      );
      if (!validAll) return state;

      const sortedDesc = [...uniqueIndices].sort((a, b) => b - a);
      const returnedNames: string[] = [];
      sortedDesc.forEach((idx) => {
        const c = player.drop.splice(idx, 1)[0];
        putCardOnDeckBottom(player, c, nextState, playerId);
        returnedNames.push(c.name);
      });
      player.freeStrideThisTurn = true;
      nextState.pendingCyberEndFreeStride = null;
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `⚡ สกิล [AUTO][VC] ของ [${vg.card.name}]: นำ Normal Unit <ไซเบอร์ ดราก้อน> 2 ใบ (${returnedNames.join(', ')}) จาก Drop ไปใต้กอง ➔ การ [STRIDE] ครั้งถัดไปในเทิร์นนี้ไม่ต้องจ่ายค่าคอส!`,
        'SKILL'
      );
      return nextState;
    }

    case 'CYBER_END_FREE_STRIDE_CONFIRM': {
      if (!nextState.pendingCyberEndFreeStride || nextState.pendingCyberEndFreeStride.playerId !== playerId) {
        return state;
      }
      if (!action.confirm) {
        nextState.pendingCyberEndFreeStride = null;
        return nextState;
      }
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'RIDE') return state;
      if (player.hasStriddenThisTurn || player.freeStrideThisTurn) {
        nextState.pendingCyberEndFreeStride = null;
        return nextState;
      }
      const vg = player.vanguard;
      if (
        !vg ||
        (!vg.card.id.startsWith('bg-cyber-end-dragon') &&
          vg.card.name !== 'มังกรจักรกลแห่งจุดจบ ไซเบอร์ เอนด์ ดราก้อน')
      ) {
        nextState.pendingCyberEndFreeStride = null;
        return nextState;
      }
      const uniqDropIdxs = Array.from(new Set(action.dropIndices || [])).filter(
        (i) =>
          i >= 0 &&
          i < player.drop.length &&
          player.drop[i].cardType === 'NORMAL_UNIT' &&
          hasCyberDragonClanOrName(player.drop[i])
      );
      if (uniqDropIdxs.length !== 2) return state;
      const returnedNames: string[] = [];
      uniqDropIdxs
        .sort((a, b) => b - a)
        .forEach((i) => {
          const c = player.drop.splice(i, 1)[0];
          putCardOnDeckBottom(player, c, nextState, playerId);
          returnedNames.push(c.name);
        });
      player.freeStrideThisTurn = true;
      nextState.pendingCyberEndFreeStride = null;
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `⚡ สกิล [AUTO][VC] ของ [${vg.card.name}]: นำ Normal Unit <ไซเบอร์ ดราก้อน> 2 ใบ (${returnedNames.join(', ')}) จาก Drop ไปใต้กอง ➔ การ [STRIDE] ครั้งถัดไปในเทิร์นนี้ไม่ต้องจ่ายค่าคอส!`,
        'SKILL'
      );
      return nextState;
    }

    case 'PERFORM_STRIDE': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'RIDE') return state;
      if (player.hasStriddenThisTurn) return state;
      if (!player.vanguard || player.vanguard.card.grade < 3 || player.vanguard.card.cardType === 'G_UNIT') return state;
      if (!opponent?.vanguard || opponent.vanguard.card.grade < 3) return state;

      const gZone = player.gZone || [];
      const { gZoneIndex, discardHandIndices } = action;
      if (gZoneIndex < 0 || gZoneIndex >= gZone.length) return state;
      const targetGUnit = gZone[gZoneIndex];
      if (!targetGUnit || targetGUnit.isFaceUp) return state;

      const isRampageStride =
        targetGUnit.id.startsWith('gunit-chimeratech-rampage') || targetGUnit.name.includes('คิเมราเทค แรมเพจ');
      const isDragstriderStride =
        targetGUnit.id.startsWith('gunit-dragstrider-luard') || targetGUnit.name === 'แดรกสไตรเดอร์, ลูอาร์ด';

      const discardedCards: Card[] = [];
      if (player.freeStrideThisTurn) {
        player.freeStrideThisTurn = false;
        player.usedFreeStrideLuardThisTurn = true;
      } else {
        const uniqueHandIndices = Array.from(new Set(discardHandIndices || [])).filter(
          (i) => i >= 0 && i < player.hand.length
        );
        if (uniqueHandIndices.length === 0) return state;
        const selectedCards = uniqueHandIndices.map((i) => player.hand[i]);
        if (isRampageStride && selectedCards.some((c) => !isCyberDragonName(c))) return state;
        if (
          isDragstriderStride &&
          (selectedCards.length !== 1 || selectedCards[0].grade !== 3 || !isLuardName(selectedCards[0]))
        ) {
          return state;
        }
        const gradeSum = selectedCards.reduce((sum, c) => sum + (c.grade || 0), 0);
        if (!isDragstriderStride && gradeSum < 3) return state;

        const sortedDesc = [...uniqueHandIndices].sort((a, b) => b - a);
        sortedDesc.forEach((idx) => {
          const d = player.hand.splice(idx, 1)[0];
          player.drop.push(d);
          discardedCards.push(d);
        });
      }

      // Resolve discard-for-Stride abilities
      let eternalSunDiscardedCount = 0;
      discardedCards.forEach((dc) => {
        if (dc.id.startsWith('bg-cyber-jormungandr') || dc.name.includes('จอร์มุงการ์ดร์')) {
          const drawn = drawCardFromDeckToHand(nextState, playerId);
          if (drawn) {
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `✦ สกิล [AUTO] ของ [${dc.name}]: ถูกทิ้งเพื่อค่าคอสต์ [STRIDE] ➔ จั่วการ์ด 1 ใบ (${drawn.name})!`,
              'SKILL'
            );
          }
        }
        if (dc.id.startsWith('keter-solemnize-dragon') || dc.name === 'โซเลมคลาซ์•ดราก้อน') {
          const drawn = drawCardFromDeckToHand(nextState, playerId);
          if (drawn) {
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `✦ สกิล [AUTO] ของ [${dc.name}]: ถูกทิ้งเพื่อค่าคอสต์ [STRIDE] ➔ จั่วการ์ด 1 ใบ (${drawn.name})!`,
              'SKILL'
            );
          }
        }
        if (dc.id.startsWith('bg-order-eternal-sun') || dc.name === 'มหาสุริยันประสานดารานิรันดร์') {
          eternalSunDiscardedCount++;
        }
        if (dc.id.startsWith('sto-margaret') || dc.name.includes('มาร์กาเร็ต')) {
          if (playerId === 'bot-player') {
            if (player.soul.length >= 1) {
              const sbPref = player.soul.findIndex((c) => !c.triggerType && c.grade <= 1);
              const sbIdx = sbPref !== -1 ? sbPref : player.soul.length - 1;
              applySoulBlast(player, 1, [sbIdx]);
              const dropIdx = player.drop.lastIndexOf(dc);
              if (dropIdx !== -1) {
                const margaretCard = player.drop.splice(dropIdx, 1)[0];
                putCardOnDeckBottom(player, margaretCard, nextState, playerId);
              }
              const drawn = drawCardFromDeckToHand(nextState, playerId);
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `🌸 สกิล [AUTO] ของ [${dc.name}]: ถูกทิ้งใน Ride Phase ➔ จ่าย [SB(1)] & วางตนเองใต้กอง จั่วการ์ด 1 ใบ${drawn ? ` (${drawn.name})` : ''}!`,
                'SKILL'
              );
            }
          } else {
            enqueueSimultaneousSkill(nextState, {
              playerId,
              kind: 'STO_MARGARET_DISCARD',
              card: dc,
              title: `${dc.name} — [AUTO] ถูกทิ้งใน Ride Phase`,
              subtitle: 'จ่าย [SB(1) & นำการ์ดนี้จากดรอปไว้ใต้กอง] ➔ จั่วการ์ด 1 ใบ',
            });
          }
        }
      });

      const stridingUnit = gZone.splice(gZoneIndex, 1)[0];
      const heartCard = player.vanguard.card;
      player.vanguard = {
        instanceId: `unit-stride-${playerId}-${Date.now()}`,
        card: { ...stridingUnit, isFaceUp: true },
        zone: 'VC',
        isRested: false,
        tempPower: 0,
        tempCritical: 0,
        heartCard,
      };
      player.hasStriddenThisTurn = true;
      player.chimeratechRampagePlaceResolvedThisTurn = false;
      nextState.pendingCyberEndFreeStride = null;
      nextState.pendingLuardFreeStride = null;

      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `🌟 STRIDE GENERATION!! สไตรด์ [${stridingUnit.name}] ทับบนฮาร์ท [${heartCard.name}]! (Power รวม ${(stridingUnit.power + heartCard.power).toLocaleString()}, Triple Drive)`,
        'RIDE'
      );

      if (eternalSunDiscardedCount > 0) {
        if (playerId === 'bot-player' && nextState.botDifficulty !== 'HARD') {
          const isCyberEndHeartBot =
            heartCard.id.startsWith('bg-cyber-end-dragon') || heartCard.name === 'มังกรจักรกลแห่งจุดจบ ไซเบอร์ เอนด์ ดราก้อน';
          const hasDropTargetBot = player.drop.some(
            (c) => hasCyberDragonClanOrName(c) && c.cardType !== 'G_UNIT' && c.cardType !== 'CREST'
          );
          for (let i = 0; i < eternalSunDiscardedCount; i++) {
            if (isCyberEndHeartBot && hasDropTargetBot && (player.cbDiscountHeartThisTurn || 0) === 0 && !player.damage.some((d) => d.isFaceUp)) {
              player.cbDiscountHeartThisTurn = (player.cbDiscountHeartThisTurn || 0) + 1;
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิล [AUTO] ของ [มหาสุริยันประสานดารานิรันดร์]: เลือกฮาร์ท [${heartCard.name}] ➔ ลดค่า CB(1) ครั้งถัดไปจนจบเทิร์น!`,
                'SKILL'
              );
            } else {
              player.cbDiscountVgThisTurn = (player.cbDiscountVgThisTurn || 0) + 1;
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิล [AUTO] ของ [มหาสุริยันประสานดารานิรันดร์]: เลือกแวนการ์ด [${stridingUnit.name}] ➔ ลดค่า CB(1) ครั้งถัดไปจนจบเทิร์น!`,
                'SKILL'
              );
            }
          }
        } else {
          const esCard =
            discardedCards.find((dc) => dc.id.startsWith('bg-order-eternal-sun') || dc.name === 'มหาสุริยันประสานดารานิรันดร์') ||
            stridingUnit;
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'ETERNAL_SUN_DISCARD',
            card: esCard,
            title: `${esCard.name} — ลดค่า [CB(1)]`,
            subtitle: `ทิ้งเพื่อ Stride ➔ เลือก Vanguard หรือ Heart ลดค่า CB(1) (${eternalSunDiscardedCount} ครั้ง)`,
            meta: {
              remainingPicks: eternalSunDiscardedCount,
              vanguardCard: stridingUnit,
              heartCard,
            },
          });
        }
      }

      // Bot Stride: call Drop units (Liafall & Maple) FIRST so Luard On-Stride can retire Maple even on an empty board
      if (playerId === 'bot-player') {
        if (stridingUnit.grade === 4 && isLuardName(stridingUnit) && hasRitual(player, 3) && player.hand.length >= 1) {
          const liaDropIdxBot = player.drop.findIndex(
            (c) => c.id.startsWith('keter-luard-g2') || c.name === 'แดรกวิซาร์ด, เลียร์•ฟาล'
          );
          if (liaDropIdxBot !== -1) {
            const liaCandidate = player.drop[liaDropIdxBot];
            const targetRc = pickSmartBotCallZone(player, liaCandidate, false, {
              preferBackRow: false,
              onlyOverwriteIfNeededOrUpgrade: true,
            });
            if (targetRc) {
              const discIdx = pickSmartBotDiscardIndex(player.hand, player);
              const disc = player.hand.splice(discIdx, 1)[0];
              player.drop.push(disc);
              const lia = player.drop.splice(liaDropIdxBot, 1)[0];
              overwriteRcByAbility(nextState, playerId, targetRc, {
                instanceId: `unit-liafall-drop-${playerId}-${Date.now()}`,
                card: lia,
                zone: targetRc,
                isRested: false,
                tempPower: 0,
                tempCritical: 0,
                placedThisTurn: true,
              });
              triggerRcCallByAbilitySkills(nextState, playerId, lia, targetRc, true);
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิล [AUTO][Drop] ริชวล 3 ของ [${lia.name}]: ทิ้ง [${disc.name}] ➔ คอลลง ${targetRc.replace('RC_', '')}!`,
                'SKILL'
              );
            }
          }
        }
        maybeQueueMapleDropCall(nextState, playerId);
      }

      // Post-Stride Trigger 1: Heart bg-cyber-end-dragon AUTO [VC] CB(1) call <ไซเบอร์ ดราก้อน> from Drop (+5000 & leave-draw)
      const isCyberEndHeart =
        heartCard.id.startsWith('bg-cyber-end-dragon') || heartCard.name === 'มังกรจักรกลแห่งจุดจบ ไซเบอร์ เอนด์ ดราก้อน';
      if (
        isCyberEndHeart &&
        (playerId !== 'bot-player' ||
          (nextState.botDifficulty === 'HARD' &&
            (eternalSunDiscardedCount > 0 || canPayCbWithDiscount(player, 1, 'HEART'))) ||
          canPayCbWithDiscount(player, 1, 'HEART'))
      ) {
        const hasDropTarget = player.drop.some(
          (c) => hasCyberDragonClanOrName(c) && c.cardType !== 'G_UNIT' && c.cardType !== 'CREST'
        );
        if (playerId !== 'bot-player' || hasDropTarget) {
          if (playerId === 'bot-player' && nextState.botDifficulty !== 'HARD') {
            payCbWithDiscount(player, 1, 'HEART');
            const dropCyberCands = player.drop
              .map((c, idx) => ({ c, idx }))
              .filter(({ c }) => hasCyberDragonClanOrName(c) && c.cardType !== 'G_UNIT' && c.cardType !== 'CREST')
              .sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
            const idx = dropCyberCands.length > 0 ? dropCyberCands[0].idx : -1;
            if (idx !== -1) {
              const picked = player.drop.splice(idx, 1)[0];
              const emptyRc = pickSmartBotCallZone(player, picked, false, { preferBackRow: shouldPreferBackRowForCard(picked) }) || 'RC_FRONT_LEFT';
              overwriteRcByAbility(nextState, playerId, emptyRc, {
                instanceId: `unit-heart-stride-${playerId}-${Date.now()}`,
                card: picked,
                zone: emptyRc,
                isRested: false,
                tempPower: 5000,
                tempCritical: 0,
                cyberDrawOnLeave: true,
              });
              triggerRcCallByAbilitySkills(nextState, playerId, picked, emptyRc, true);
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิล [AUTO][VC] ของฮาร์ท [${heartCard.name}]: จ่าย [CB(1)] คอล [${picked.name}] จาก Drop ลงช่อง ${emptyRc.replace('RC_', '')} (+5,000 Power & จั่วเมื่อออกจาก RC)!`,
                'SKILL'
              );
            }
          } else {
            enqueueSimultaneousSkill(nextState, {
              playerId,
              kind: 'CYBER_END_ON_STRIDE',
              card: heartCard,
              title: `${heartCard.name} — [AUTO][VC] On Stride คอลจาก Drop`,
              subtitle: 'จ่าย [CB(1)] ➔ คอล <ไซเบอร์ ดราก้อน> จาก Drop ลง RC (+5,000 Power)',
              isMandatory: true,
            });
          }
        }
      }

      // Post-Stride Trigger 2: Heart Dragheart, Luard (keter-luard-g3) AUTO[VC] When your G-Unit Strides -> CB(1), retire 1 RG -> search <=2 G<=1 call RC & shuffle
      const isLuardHeart =
        heartCard.id.startsWith('keter-luard-g3') || heartCard.name === 'แดรกฮาร์ต, ลูอาร์ด';
      if (isLuardHeart) {
        if (playerId === 'bot-player') {
          if (getOccupiedRcZones(player).length > 0 && canPayCbWithDiscount(player, 1, 'HEART')) {
            payCbWithDiscount(player, 1, 'HEART');
            const rZones = getOccupiedRcZones(player).sort((a, b) => {
              const ua = player.rearguards[a as keyof typeof player.rearguards]!;
              const ub = player.rearguards[b as keyof typeof player.rearguards]!;
              const sa = ua.card.id.startsWith('keter-luminosity-wizard') ? 50 : ua.card.grade === 0 ? 40 : 10;
              const sb = ub.card.id.startsWith('keter-luminosity-wizard') ? 50 : ub.card.grade === 0 ? 40 : 10;
              return sb - sa;
            });
            const retZone = rZones[0];
            const retUnit = player.rearguards[retZone as keyof typeof player.rearguards]!;
            player.drop.push(retUnit.card);
            player.rearguards[retZone as keyof typeof player.rearguards] = null;
            triggerLuminosityRetire(nextState, playerId, retUnit);
            const calledNames: string[] = [];
            for (let k = 0; k < 2; k++) {
              const dIdx = pickSmartBotGrade1OrLessDeckIndex(player, false);
              if (dIdx === -1) break;
              const candidateCard = player.deck[dIdx];
              const targetRc = pickSmartBotCallZone(player, candidateCard, false, {
                preferBackRow: shouldPreferBackRowForCard(candidateCard),
                onlyOverwriteIfNeededOrUpgrade: true,
              });
              if (!targetRc) break;
              const picked = player.deck.splice(dIdx, 1)[0];
              overwriteRcByAbility(nextState, playerId, targetRc, {
                instanceId: `unit-luard-stride-${playerId}-${Date.now()}-${k}`,
                card: picked,
                zone: targetRc,
                isRested: false,
                tempPower: 0,
                tempCritical: 0,
                placedThisTurn: true,
              });
              triggerRcCallByAbilitySkills(nextState, playerId, picked, targetRc, true);
              calledNames.push(picked.name);
            }
            shufflePlayerDeck(nextState, playerId);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `✦ สกิล [AUTO][VC] ของฮาร์ท [${heartCard.name}]: จ่าย [CB(1), รีไทร์ ${retUnit.card.name}] ➔ ค้นหา G1- [${calledNames.join(', ') || 'ไม่เลือก'}] คอลลง (RC) และสับกอง!`,
              'SKILL'
            );
          }
        } else {
          enqueueSimultaneousSkill(nextState, {
            playerId,
            kind: 'LUARD_ON_STRIDE',
            card: heartCard,
            title: `${heartCard.name} — [AUTO][VC] On Stride คอล G1- จากกอง 2 ใบ`,
            subtitle: 'จ่าย [CB(1), รีไทร์ RG 1 ใบ] ➔ ค้นหา G1- ไม่เกิน 2 ใบจากกองคอลลง (RC)',
            isMandatory: true,
          });
        }
      }

      // Post-Stride Trigger 3 & 4 (Human): Liafall Drop Call & Maple Drop Call queued simultaneously
      if (playerId !== 'bot-player') {
        if (stridingUnit.grade === 4 && isLuardName(stridingUnit) && hasRitual(player, 3)) {
          const liaDropIdx = player.drop.findIndex(
            (c) => c.id.startsWith('keter-luard-g2') || c.name === 'แดรกวิซาร์ด, เลียร์•ฟาล'
          );
          if (liaDropIdx !== -1) {
            enqueueSimultaneousSkill(nextState, {
              playerId,
              kind: 'LUARD_G2_DROP_CALL',
              card: player.drop[liaDropIdx],
              title: `${player.drop[liaDropIdx].name} — [AUTO][Drop] ริชวล 3 คอลลง (RC)`,
              subtitle: 'ทิ้งการ์ด 1 ใบ ➔ คอล เลียร์•ฟาล จาก Drop ลงช่อง (RC)',
            });
          }
        }
        maybeQueueMapleDropCall(nextState, playerId);
      }

      queuePostStrideFollowups(nextState, playerId);
      return nextState;
    }

    case 'ETERNAL_SUN_DISCARD_CONFIRM': {
      if (!nextState.pendingEternalSunDiscard || nextState.pendingEternalSunDiscard.playerId !== playerId) return state;
      const { target } = action;
      const { vanguardCard, heartCard, remainingPicks } = nextState.pendingEternalSunDiscard;

      if (target === 'VANGUARD') {
        player.cbDiscountVgThisTurn = (player.cbDiscountVgThisTurn || 0) + 1;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO] ของ [มหาสุริยันประสานดารานิรันดร์]: เลือกแวนการ์ด [${vanguardCard.name}] ➔ ค่าคอสต์ CB ครั้งถัดไปลดลง CB(1) จนจบเทิร์น!`,
          'SKILL'
        );
      } else if (target === 'HEART') {
        player.cbDiscountHeartThisTurn = (player.cbDiscountHeartThisTurn || 0) + 1;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO] ของ [มหาสุริยันประสานดารานิรันดร์]: เลือกฮาร์ท [${heartCard.name}] ➔ ค่าคอสต์ CB ครั้งถัดไปลดลง CB(1) จนจบเทิร์น!`,
          'SKILL'
        );
      }

      if (remainingPicks > 1) {
        nextState.pendingEternalSunDiscard = {
          ...nextState.pendingEternalSunDiscard,
          remainingPicks: remainingPicks - 1,
        };
        return nextState;
      }

      nextState.pendingEternalSunDiscard = null;
      return nextState;
    }

    case 'CYBER_TOP7_CONFIRM': {
      if (!nextState.pendingCyberTop7 || nextState.pendingCyberTop7.playerId !== playerId) return state;
      const { chosenTopIndex } = action;
      if (chosenTopIndex !== undefined && chosenTopIndex >= 0 && chosenTopIndex < 7 && chosenTopIndex < player.deck.length) {
        const target = nextState.pendingCyberTop7.top7Cards[chosenTopIndex];
        const actualIdx = target ? player.deck.findIndex((c) => c === target || c.id === target.id) : chosenTopIndex;
        if (actualIdx !== -1) {
          const picked = player.deck.splice(actualIdx, 1)[0];
          player.hand.push(picked);
          emitHandReveal(nextState, playerId, [picked], 'DECK');
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] ของ [จักรกลแสงนิรันดร์ ไซเบอร์ ดราก้อน]: นำ [${picked.name}] ขึ้นมือ และสับกองการ์ด!`,
            'SKILL'
          );
        }
      } else {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO] ของ [จักรกลแสงนิรันดร์ ไซเบอร์ ดราก้อน]: ไม่เลือกการ์ด สับกองการ์ด!`,
          'SKILL'
        );
      }
      shufflePlayerDeck(nextState, playerId);
      nextState.pendingCyberTop7 = null;
      return nextState;
    }

    case 'CYBER_END_ON_STRIDE_CONFIRM': {
      if (!nextState.pendingCyberEndOnStride || nextState.pendingCyberEndOnStride.playerId !== playerId) return state;
      const { dropIndex, targetRcZone } = action;
      if (dropIndex !== undefined && dropIndex >= 0 && dropIndex < player.drop.length && targetRcZone && targetRcZone !== 'VC') {
        const targetCard = player.drop[dropIndex];
        if (hasCyberDragonClanOrName(targetCard) && canPayCbWithDiscount(player, 1, 'HEART')) {
          const effCb = getEffectiveCbCost(player, 1, 'HEART');
          if (effCb > 0 && playerId !== 'bot-player' && !costSelection) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ไซเบอร์ เอนด์ ดราก้อน (CB ${effCb})`,
              `เลือกการ์ดหงายใน Damage Zone ${effCb} ใบเพื่อคอล ${targetCard.name} จาก Drop`,
              [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }],
              action,
              true
            );
            return nextState;
          }
          if (!payCbWithDiscount(player, 1, 'HEART', costSelection?.cbIndices)) return state;
          const calledCard = player.drop.splice(dropIndex, 1)[0];
          overwriteRcByAbility(nextState, playerId, targetRcZone, {
            instanceId: `unit-cyberend-stride-${playerId}-${Date.now()}`,
            card: calledCard,
            zone: targetRcZone,
            isRested: false,
            tempPower: 5000,
            tempCritical: 0,
            cyberDrawOnLeave: true,
          });
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO][VC] ของ [ไซเบอร์ เอนด์ ดราก้อน]: จ่าย [CB(1)] คอล [${calledCard.name}] ลงช่อง ${targetRcZone.replace('RC_', '')} (+5,000 Power & จั่วเมื่อออกจาก RC)!`,
            'SKILL'
          );
          triggerRcCallByAbilitySkills(nextState, playerId, calledCard, targetRcZone, true);
        }
      }
      nextState.pendingCyberEndOnStride = null;
      return nextState;
    }

    case 'CYBER_SOUL_CALL_CONFIRM': {
      if (!nextState.pendingCyberSoulCall || nextState.pendingCyberSoulCall.playerId !== playerId) return state;
      const { soulIndex } = nextState.pendingCyberSoulCall;
      const { otherSoulIndex, targetRcZone, confirm } = action;
      if (
        confirm !== false &&
        soulIndex >= 0 &&
        soulIndex < player.soul.length &&
        player.soul.length >= 2 &&
        targetRcZone &&
        targetRcZone !== 'VC' &&
        !player.cyberEternalLightSoulUsedThisTurn
      ) {
        const hasExplicitOther =
          otherSoulIndex !== undefined &&
          otherSoulIndex !== soulIndex &&
          otherSoulIndex >= 0 &&
          otherSoulIndex < player.soul.length;
        if (playerId !== 'bot-player' && !costSelection && !hasExplicitOther) {
          nextState.pendingCostPrompt = buildCostPrompt(
            playerId,
            `จ่าย COST: ${player.soul[soulIndex].name} (SB 1)`,
            `เลือกการ์ดในโซลอีก 1 ใบ (นอกเหนือจากใบที่จะคอล) เพื่อจ่าย Soul Blast (1)`,
            [{ kind: 'SB', count: 1, label: 'Soul Blast (1)', excludeSoulIndices: [soulIndex] }],
            action,
            true
          );
          return nextState;
        }
        const effOtherIdx = costSelection?.sbIndices?.[0] ?? otherSoulIndex;
        if (effOtherIdx !== undefined && effOtherIdx !== soulIndex && effOtherIdx >= 0 && effOtherIdx < player.soul.length) {
          const calledCard = player.soul[soulIndex];
          const costCard = player.soul[effOtherIdx];
          const hi = Math.max(soulIndex, effOtherIdx);
          const lo = Math.min(soulIndex, effOtherIdx);
          player.soul.splice(hi, 1);
          player.soul.splice(lo, 1);
          discardSoulBlastedCard(player, costCard);

          overwriteRcByAbility(nextState, playerId, targetRcZone, {
            instanceId: `unit-cyber-soul-${playerId}-${Date.now()}`,
            card: calledCard,
            zone: targetRcZone,
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
          });
          player.cyberEternalLightSoulUsedThisTurn = true;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO][โซล] ของ [${calledCard.name}]: จ่าย [SB(1) - ${costCard.name}] คอลลงช่อง ${targetRcZone.replace('RC_', '')}!`,
            'SKILL'
          );
          triggerRcCallByAbilitySkills(nextState, playerId, calledCard, targetRcZone, false);
        }
      }
      player.cyberEternalLightPromptedThisTurn = true;
      nextState.pendingCyberSoulCall = null;
      return nextState;
    }

    case 'CYBER_TWIN_CALL_CONFIRM': {
      if (!nextState.pendingCyberTwinCall || nextState.pendingCyberTwinCall.playerId !== playerId) return state;
      const { bindIndex } = action;
      if (bindIndex !== undefined && bindIndex >= 0 && bindIndex < player.bindZone.length && canPayCbWithDiscount(player, 1, 'OTHER')) {
        const picked = player.bindZone[bindIndex];
        if (!isSentinelCard(picked)) {
          const effCb = getEffectiveCbCost(player, 1, 'OTHER');
          if (effCb > 0 && playerId !== 'bot-player' && !costSelection) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ไซเบอร์ ทวิน ดราก้อน (CB ${effCb})`,
              `เลือกการ์ดหงายใน Damage Zone ${effCb} ใบเพื่อนำ ${picked.name} จาก Bind ขึ้นมือ`,
              [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }],
              action,
              true
            );
            return nextState;
          }
          if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
          player.bindZone.splice(bindIndex, 1);
          player.hand.push(picked);
          emitHandReveal(nextState, playerId, [picked], 'BIND');
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] ของ [ไซเบอร์ ทวิน ดราก้อน]: จ่าย [CB(1)] นำ [${picked.name}] จากไบนด์โซนขึ้นมือ!`,
            'SKILL'
          );
        }
      }
      nextState.pendingCyberTwinCall = null;
      return nextState;
    }

    case 'CYBER_JORMUNGANDR_CONFIRM': {
      if (!nextState.pendingCyberJormungandrCall || nextState.pendingCyberJormungandrCall.playerId !== playerId) return state;
      const { dropIndex, zone } = action;
      const unit = player.rearguards[zone as keyof typeof player.rearguards];
      if (dropIndex !== undefined && dropIndex >= 0 && dropIndex < player.drop.length && unit) {
        const candidate = player.drop[dropIndex];
        if (hasCyberDragonClanOrName(candidate)) {
          const bound = player.drop.splice(dropIndex, 1)[0];
          addToPlayerBind(player, bound);
          unit.tempPower += 10000;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] ของ [${unit.card.name}]: ไบนด์ [${bound.name}] จาก Drop ➔ ได้รับ [Power]+10,000 จนจบเทิร์น!`,
            'SKILL'
          );
        }
      }
      nextState.pendingCyberJormungandrCall = null;
      return nextState;
    }

    case 'CHIMERATECH_RAMPAGE_PLACE_CONFIRM': {
      if (!nextState.pendingChimeratechRampagePlace || nextState.pendingChimeratechRampagePlace.playerId !== playerId) return state;
      const { source, sourceIndex, targetRcZone } = action;
      if (source && sourceIndex !== undefined && targetRcZone && targetRcZone !== 'VC' && canPayCbWithDiscount(player, 1, 'VANGUARD')) {
        const arr = source === 'DECK' ? player.deck : source === 'DROP' ? player.drop : player.bindZone;
        if (sourceIndex >= 0 && sourceIndex < arr.length) {
          const targetCard = arr[sourceIndex];
          if (targetCard.name.includes('คิเมราเทค') && targetCard.cardType !== 'G_UNIT' && targetCard.cardType !== 'CREST') {
            const effCb = getEffectiveCbCost(player, 1, 'VANGUARD');
            if (effCb > 0 && playerId !== 'bot-player' && !costSelection) {
              nextState.pendingCostPrompt = buildCostPrompt(
                playerId,
                `จ่าย COST: คิเมราเทค แรมเพจ (CB ${effCb})`,
                `เลือกการ์ดหงายใน Damage Zone ${effCb} ใบเพื่อคอล ${targetCard.name}`,
                [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }],
                action,
                true
              );
              return nextState;
            }
            if (!payCbWithDiscount(player, 1, 'VANGUARD', costSelection?.cbIndices)) return state;
            const picked = arr.splice(sourceIndex, 1)[0];
            if (source === 'DECK') shufflePlayerDeck(nextState, playerId);
            overwriteRcByAbility(nextState, playerId, targetRcZone, {
              instanceId: `unit-rampage-place-${playerId}-${Date.now()}`,
              card: picked,
              zone: targetRcZone,
              isRested: false,
              tempPower: 5000,
              tempCritical: 0,
            });
            if (player.vanguard) player.vanguard.tempPower += 5000;
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `✦ สกิล [AUTO][GB2] ของ [คิเมราเทค แรมเพจ]: จ่าย [CB(1)] คอล [${picked.name}] จาก ${source} ลงช่อง ${targetRcZone.replace('RC_', '')} ทั้งคู่ได้รับ [Power]+5,000!${source === 'DECK' ? ' (สับกองการ์ดแล้ว)' : ''}`,
              'SKILL'
            );
            triggerRcCallByAbilitySkills(nextState, playerId, picked, targetRcZone, true);
          }
        }
      }
      player.chimeratechRampagePlaceResolvedThisTurn = true;
      nextState.pendingChimeratechRampagePlace = null;
      return nextState;
    }

    case 'CHIMERATECH_RAMPAGE_ATTACK_CONFIRM': {
      if (!nextState.pendingChimeratechRampageAttack || nextState.pendingChimeratechRampageAttack.playerId !== playerId) return state;
      const { soulIndices, flipGZoneIndex, discardHandIndex, bindToSoulIndex, callChoices } = action;
      const distinctSoulAvailable =
        new Set(player.soul.filter((c) => !isGoAheadMikani(c)).map((c) => c.name)).size +
        player.soul.filter((c) => isGoAheadMikani(c)).length;

      if (
        flipGZoneIndex !== undefined &&
        discardHandIndex !== undefined &&
        player.gZone &&
        flipGZoneIndex >= 0 &&
        flipGZoneIndex < player.gZone.length &&
        !player.gZone[flipGZoneIndex].isFaceUp &&
        discardHandIndex >= 0 &&
        discardHandIndex < player.hand.length &&
        isCyberDragonName(player.hand[discardHandIndex]) &&
        distinctSoulAvailable >= 2
      ) {
        const explicitSoulOk = Boolean(
          Array.isArray(soulIndices) &&
            soulIndices.length === 2 &&
            soulIndices[0] !== soulIndices[1] &&
            soulIndices.every((i) => i >= 0 && i < player.soul.length) &&
            areDistinctSoulCards([player.soul[soulIndices[0]], player.soul[soulIndices[1]]])
        );
        if (playerId !== 'bot-player' && !costSelection && !explicitSoulOk) {
          nextState.pendingCostPrompt = buildCostPrompt(
            playerId,
            'จ่าย COST: คิเมราเทค แรมเพจ (SB 2 ต่างชื่อ)',
            'เลือกการ์ดในโซลที่มีชื่อต่างกัน 2 ใบเพื่อจ่าย Soul Blast (2)',
            [{ kind: 'SB', count: 2, label: 'Soul Blast (2) — ชื่อต่างกัน', distinctNames: true }],
            action,
            true
          );
          return nextState;
        }
        const sIdx = Array.from(new Set(costSelection?.sbIndices ?? soulIndices ?? [])).filter(
          (i) => i >= 0 && i < player.soul.length
        );
        if (sIdx.length === 2 && areDistinctSoulCards([player.soul[sIdx[0]], player.soul[sIdx[1]]])) {
          player.chimeratechRampageUsedThisTurn = true;
          sIdx.sort((a, b) => b - a).forEach((i) => discardSoulBlastedCard(player, player.soul.splice(i, 1)[0]));
          player.gZone[flipGZoneIndex].isFaceUp = true;
          const discarded = player.hand.splice(discardHandIndex, 1)[0];
          player.drop.push(discarded);

          // Crest front-row bonus updates immediately on currentAttack if VG attack active
          if (nextState.currentAttack && nextState.currentAttack.attackerZone === 'VC' && hasCyberEndCrest(player)) {
            nextState.currentAttack.totalAttackerPower += 5000;
          }

          if (bindToSoulIndex !== undefined && bindToSoulIndex >= 0 && bindToSoulIndex < player.bindZone.length) {
            const movedToSoul = player.bindZone.splice(bindToSoulIndex, 1)[0];
            player.soul.push(movedToSoul);
          }

          let searchedDeck = false;
          const calledNames: string[] = [];
          if (callChoices && callChoices.length > 0) {
            // Resolve references before splicing so indices stay valid
            const resolvedCalls = callChoices
              .slice(0, 2)
              .map((ch) => {
                const arr = ch.source === 'DECK' ? player.deck : ch.source === 'DROP' ? player.drop : player.bindZone;
                const cardObj = arr[ch.index];
                return cardObj && cardObj.name.includes('คิเมราเทค') && cardObj.cardType !== 'G_UNIT'
                  ? { source: ch.source, cardObj, targetRcZone: ch.targetRcZone }
                  : null;
              })
              .filter((x): x is { source: 'DECK' | 'DROP' | 'BIND'; cardObj: Card; targetRcZone: UnitZone } => x !== null);

            resolvedCalls.forEach(({ source, cardObj, targetRcZone }, i) => {
              if (targetRcZone === 'VC') return;
              const arr = source === 'DECK' ? player.deck : source === 'DROP' ? player.drop : player.bindZone;
              const actualIdx = arr.findIndex((c) => c === cardObj);
              if (actualIdx === -1) return;
              const picked = arr.splice(actualIdx, 1)[0];
              if (source === 'DECK') searchedDeck = true;
              const prev = player.rearguards[targetRcZone as keyof typeof player.rearguards];
              if (prev) {
                player.drop.push(prev.card);
                if (prev.originalDressUnits) player.drop.push(...prev.originalDressUnits);
                else if (prev.originalDressUnit) player.drop.push(prev.originalDressUnit);
                triggerLeaveRcCyberDraw(nextState, playerId, prev);
                triggerLuminosityRetire(nextState, playerId, prev);
              }
              const rampageUnit: FieldUnit = {
                instanceId: `unit-rampage-atk-${playerId}-${Date.now()}-${i}`,
                card: picked,
                zone: targetRcZone,
                isRested: false,
                tempPower: 0,
                tempCritical: 0,
              };
              cancelActiveAttackIfOverCalled(nextState, playerId, targetRcZone, rampageUnit.instanceId);
              player.rearguards[targetRcZone as keyof typeof player.rearguards] = rampageUnit;
              calledNames.push(picked.name);
              triggerRcCallByAbilitySkills(nextState, playerId, picked, targetRcZone, true);
            });
          }
          if (searchedDeck) shufflePlayerDeck(nextState, playerId);

          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🔥 สกิล [AUTO][VC][GB2] ของ [คิเมราเทค แรมเพจ]: หงาย G โซน & ทิ้ง [${discarded.name}]${calledNames.length > 0 ? ` ➔ คอล [${calledNames.join(', ')}] ลง RC!` : '!'}`,
            'SKILL'
          );
        }
      }

      nextState.pendingChimeratechRampageAttack = null;
      return nextState;
    }

    case 'HEOSWAROG_ATTACK_CONFIRM': {
      if (!nextState.pendingHeoswarogAttack || nextState.pendingHeoswarogAttack.playerId !== playerId) return state;
      const { bindDropIndices, flipGZoneIndex } = action;
      if (
        player.gZone &&
        flipGZoneIndex >= 0 &&
        flipGZoneIndex < player.gZone.length &&
        !player.gZone[flipGZoneIndex].isFaceUp &&
        canPayCbWithDiscount(player, 1, 'VANGUARD')
      ) {
        const effCb = getEffectiveCbCost(player, 1, 'VANGUARD');
        if (effCb > 0 && playerId !== 'bot-player' && !costSelection) {
          nextState.pendingCostPrompt = buildCostPrompt(
            playerId,
            `จ่าย COST: เฮออสวาร็อก (CB ${effCb})`,
            `เลือกการ์ดหงายใน Damage Zone ${effCb} ใบเพื่อใช้งานสกิลโจมตีของเฮออสวาร็อก`,
            [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }],
            action,
            true
          );
          return nextState;
        }
        if (!payCbWithDiscount(player, 1, 'VANGUARD', costSelection?.cbIndices)) return state;
        player.heoswarogAttackUsedThisTurn = true;

        const uniqueBind = Array.from(new Set(bindDropIndices || []))
          .filter((i) => i >= 0 && i < player.drop.length)
          .slice(0, 2)
          .sort((a, b) => b - a);
        const boundNames: string[] = [];
        uniqueBind.forEach((idx) => {
          const b = player.drop.splice(idx, 1)[0];
          addToPlayerBind(player, b);
          boundNames.push(b.name);
        });

        player.gZone[flipGZoneIndex].isFaceUp = true;
        // Crest front-row +5000 applies dynamically; update active VC attack snapshot too
        if (nextState.currentAttack && nextState.currentAttack.attackerZone === 'VC' && hasCyberEndCrest(player)) {
          nextState.currentAttack.totalAttackerPower += 5000;
        }

        const top5 = player.deck.slice(0, Math.min(5, player.deck.length));
        nextState.pendingHeoswarogTop5 = {
          playerId,
          top5Cards: top5,
        };
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `☀️ [เฮออสวาร็อก] จ่าย [CB(1)]${boundNames.length > 0 ? `, ไบนด์จาก Drop (${boundNames.join(', ')})` : ''} และหงาย G โซน 1 ใบ ➔ เปิดดูการ์ด 5 ใบบนสุด!`,
          'SKILL'
        );
      }
      nextState.pendingHeoswarogAttack = null;
      return nextState;
    }

    case 'HEOSWAROG_ATTACK_CANCEL': {
      nextState.pendingHeoswarogAttack = null;
      return nextState;
    }

    case 'HEOSWAROG_TOP5_CONFIRM': {
      if (!nextState.pendingHeoswarogTop5 || nextState.pendingHeoswarogTop5.playerId !== playerId) return state;
      const { chosenTopIndex, targetRcZone } = action;
      const topCount = nextState.pendingHeoswarogTop5.top5Cards.length;
      const top5 = player.deck.splice(0, Math.min(topCount, player.deck.length));

      if (chosenTopIndex !== undefined && chosenTopIndex >= 0 && chosenTopIndex < top5.length && targetRcZone && targetRcZone !== 'VC') {
        const chosen = top5[chosenTopIndex];
        if (chosen.cardType === 'NORMAL_UNIT' && isCyberName(chosen)) {
          top5.splice(chosenTopIndex, 1);
          overwriteRcByAbility(nextState, playerId, targetRcZone, {
            instanceId: `unit-heos-top5-${playerId}-${Date.now()}`,
            card: chosen,
            zone: targetRcZone,
            isRested: false,
            tempPower: 5000,
            tempCritical: 0,
          });
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `☀️ [เฮออสวาร็อก] คอล [${chosen.name}] จาก 5 ใบบนสุดลงช่อง ${targetRcZone.replace('RC_', '')} และได้รับ [Power]+5,000 จนจบเทิร์น!`,
            'SKILL'
          );
          triggerRcCallByAbilitySkills(nextState, playerId, chosen, targetRcZone, true);
        }
      } else {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `☀️ [เฮออสวาร็อก] ไม่คอลยูนิตจาก 5 ใบบนสุด นำกลับเข้ากองและสับกองการ์ด`,
          'SKILL'
        );
      }

      player.deck.push(...top5);
      shufflePlayerDeck(nextState, playerId);
      nextState.pendingHeoswarogTop5 = null;
      return nextState;
    }

    case 'HEOSWAROG_ENDTURN_CONFIRM': {
      if (!nextState.pendingHeoswarogEndTurn || nextState.pendingHeoswarogEndTurn.playerId !== playerId) return state;
      const { mode, myRcZones, oppRcZone, bindIndex, soulFromBoundRcZone } = action;
      player.heoswarogEndTurnUsedThisTurn = true;

      const uniqueMyRcs = Array.from(new Set(myRcZones || [])).filter(
        (z) => z !== 'VC' && !!player.rearguards[z as keyof typeof player.rearguards]
      );

      if (mode === 'BIND_OPP' && uniqueMyRcs.length === 2 && oppRcZone && oppRcZone !== 'VC') {
        const oppUnit = opponent.rearguards[oppRcZone as keyof typeof opponent.rearguards];
        const isResist = !oppUnit || isProtectedFromOpponentChoice(opponent, oppRcZone);

        if (!isResist) {
          const myNames: string[] = [];
          uniqueMyRcs.forEach((z) => {
            const u = player.rearguards[z as keyof typeof player.rearguards]!;
            addToPlayerBind(player, u.card);
            myNames.push(u.card.name);
            player.rearguards[z as keyof typeof player.rearguards] = null;
            triggerLeaveRcCyberDraw(nextState, playerId, u);
          });
          addToPlayerBind(opponent, oppUnit.card);
          if (oppUnit.originalDressUnits) addToPlayerBind(opponent, ...oppUnit.originalDressUnits);
          opponent.rearguards[oppRcZone as keyof typeof opponent.rearguards] = null;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `☀️ [เฮออสวาร็อก] จบเทิร์น: ไบนด์ยูนิตตนเอง 2 ใบ (${myNames.join(', ')}) ➔ ไบนด์เรียร์การ์ดแถวหน้าคู่แข่ง [${oppUnit.card.name}]!`,
            'SKILL'
          );
        }
      } else if (mode === 'SOUL_DRAW' && uniqueMyRcs.length === 2) {
        // Must pay COST: bind 2 of your RGs first before Bind-to-Soul + Draw 1 can happen!
        const myNames: string[] = [];
        let boundTargetForSoul: Card | null = null;
        uniqueMyRcs.forEach((z) => {
          const u = player.rearguards[z as keyof typeof player.rearguards]!;
          addToPlayerBind(player, u.card);
          myNames.push(u.card.name);
          if (soulFromBoundRcZone && z === soulFromBoundRcZone) {
            boundTargetForSoul = u.card;
          }
          player.rearguards[z as keyof typeof player.rearguards] = null;
          triggerLeaveRcCyberDraw(nextState, playerId, u);
        });

        let picked: Card | null = null;
        if (boundTargetForSoul) {
          const idx = player.bindZone.findIndex((c) => c === boundTargetForSoul);
          if (idx !== -1) picked = player.bindZone.splice(idx, 1)[0];
        } else if (bindIndex !== undefined && bindIndex >= 0 && bindIndex < player.bindZone.length) {
          picked = player.bindZone.splice(bindIndex, 1)[0];
        }

        if (picked) {
          player.soul.push(picked);
        }
        drawCardFromDeckToHand(nextState, playerId);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `☀️ [เฮออสวาร็อก] จบเทิร์น: จ่าย COST ไบนด์ยูนิตตนเอง 2 ใบ (${myNames.join(', ')}) (ไม่ได้ไบนด์คู่แข่ง) ➔ ${picked ? `นำ [${picked.name}] เข้าโซล` : ''} และจั่วการ์ด 1 ใบ!`,
          'SKILL'
        );
      }

      nextState.pendingHeoswarogEndTurn = null;
      proceedAfterHeoswarogEndTurn(nextState, playerId);
      return nextState;
    }

    case 'CYBER_CREST_RECYCLE_CONFIRM': {
      if (!nextState.pendingCyberEndCrestRecycle || nextState.pendingCyberEndCrestRecycle.playerId !== playerId) return state;
      const { bottomDropIndex, soulDropIndex } = action;

      if (bottomDropIndex !== undefined) {
        if (bottomDropIndex < 0 || bottomDropIndex >= player.drop.length) return state;
        const bottomCardObj = player.drop[bottomDropIndex];
        if (!isCyberDragonName(bottomCardObj)) return state;

        const soulCardObj =
          soulDropIndex !== undefined && soulDropIndex !== bottomDropIndex && soulDropIndex >= 0 && soulDropIndex < player.drop.length
            ? player.drop[soulDropIndex]
            : null;

        const actualBottomIdx = player.drop.findIndex((c) => c === bottomCardObj);
        if (actualBottomIdx !== -1) {
          const bottomCard = player.drop.splice(actualBottomIdx, 1)[0];
          putCardOnDeckBottom(player, bottomCard, nextState, playerId);

          let soulMsg = '';
          if (soulCardObj) {
            const actualSoulIdx = player.drop.findIndex((c) => c === soulCardObj);
            if (actualSoulIdx !== -1) {
              const soulCard = player.drop.splice(actualSoulIdx, 1)[0];
              player.soul.push(soulCard);
              soulMsg = ` และนำ [${soulCard.name}] เข้าโซล`;
            }
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `⚜️ เครสต์ [ไซเบอร์ เอนด์ ดราก้อน] AUTO 1/Turn: นำ [${bottomCard.name}] จาก Drop ไปใต้กอง${soulMsg}!`,
            'SKILL'
          );
        }
      }

      player.cyberEndCrestRecycleUsedThisTurn = true;
      nextState.pendingCyberEndCrestRecycle = null;
      if (!nextState.pendingEotContinuationPlayerId && (nextState.pendingSimultaneousSkills?.length || 0) === 0) {
        enterEndPhaseFreeze(nextState, playerId);
      }
      return nextState;
    }

    case 'ETERNAL_SUN_ORDER_CONFIRM': {
      if (!nextState.pendingEternalSunOrder || nextState.pendingEternalSunOrder.playerId !== playerId) return state;
      const { source, sourceIndex, targetRcZone } = action;
      const vgGrade = player.vanguard?.card.grade || 0;
      let calledName = '';

      if (source && sourceIndex !== undefined && targetRcZone && targetRcZone !== 'VC') {
        const arr = source === 'BIND' ? player.bindZone : player.drop;
        if (sourceIndex >= 0 && sourceIndex < arr.length) {
          const candidate = arr[sourceIndex];
          if (candidate.cardType === 'NORMAL_UNIT' && isCyberDragonName(candidate) && candidate.grade <= vgGrade) {
            const picked = arr.splice(sourceIndex, 1)[0];
            overwriteRcByAbility(nextState, playerId, targetRcZone, {
              instanceId: `unit-order-${playerId}-${Date.now()}`,
              card: picked,
              zone: targetRcZone,
              isRested: false,
              tempPower: 0,
              tempCritical: 0,
            });
            calledName = picked.name;
            triggerRcCallByAbilitySkills(nextState, playerId, picked, targetRcZone, false);
          }
        }
      }

      if (player.vanguard) player.vanguard.tempPower += 5000;
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `📜 [มหาสุริยันประสานดารานิรันดร์]: ${calledName ? `คอล [${calledName}] ลง RC และ ` : ''}มอบ [Power]+5,000 ให้แวนการ์ดจนจบเทิร์น!`,
        'SKILL'
      );
      nextState.pendingEternalSunOrder = null;
      return nextState;
    }

    case 'CYBER_ETERNAL_LIGHT_CC_CONFIRM': {
      if (!nextState.pendingCyberEternalLightCc || nextState.pendingCyberEternalLightCc.playerId !== playerId) return state;
      const { zone } = nextState.pendingCyberEternalLightCc;
      if (action.confirm && zone !== 'VC') {
        const unit = player.rearguards[zone as keyof typeof player.rearguards];
        if (unit && (unit.card.id.startsWith('bg-cyber-eternal-light') || unit.card.name === 'จักรกลแสงนิรันดร์ ไซเบอร์ ดราก้อน')) {
          if (player.damage.some((d) => !d.isFaceUp) && playerId !== 'bot-player' && !costSelection) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย/หงาย CC: ${unit.card.name} (CC 1)`,
              'เลือกการ์ดคว่ำใน Damage Zone 1 ใบเพื่อหงายคืน (Counter Charge 1)',
              [{ kind: 'CC', count: 1, label: 'Counter Charge (1)' }],
              action,
              true
            );
            return nextState;
          }
          player.soul.push(unit.card);
          player.rearguards[zone as keyof typeof player.rearguards] = null;
          triggerLeaveRcCyberDraw(nextState, playerId, unit);
          applyCounterCharge(player, 1, costSelection?.ccIndices);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `⚡ สกิล [AUTO][RC] ของ [${unit.card.name}]: เข้าสู่โซล ➔ ได้รับ [CC(1)]!`,
            'SKILL'
          );
        }
      }
      nextState.pendingCyberEternalLightCc = null;
      return nextState;
    }

    case 'MEGAFLEET_ATTACK_CONFIRM': {
      if (!nextState.pendingMegafleetAttack || nextState.pendingMegafleetAttack.playerId !== playerId) return state;
      const { attackerZone } = nextState.pendingMegafleetAttack;
      const { dropIndex } = action;
      const unit = attackerZone !== 'VC' ? player.rearguards[attackerZone as keyof typeof player.rearguards] : null;
      if (
        unit &&
        dropIndex !== undefined &&
        dropIndex >= 0 &&
        dropIndex < player.drop.length &&
        canPayCbWithDiscount(player, 1, 'OTHER')
      ) {
        const candidate = player.drop[dropIndex];
        if ((candidate.cardType === 'NORMAL_UNIT' || candidate.cardType === 'TRIGGER_UNIT') && hasCyberDragonClanOrName(candidate)) {
          const effCb = getEffectiveCbCost(player, 1, 'OTHER');
          if (effCb > 0 && playerId !== 'bot-player' && !costSelection) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ${unit.card.name} (CB ${effCb})`,
              `เลือกการ์ดหงายใน Damage Zone ${effCb} ใบเพื่อไบนด์ ${candidate.name} และรับ Power`,
              [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }],
              action,
              true
            );
            return nextState;
          }
          if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
          unit.megafleetUsedThisTurn = true;
          const boundCard = player.drop.splice(dropIndex, 1)[0];
          addToPlayerBind(player, boundCard);
          const bonus = Math.floor((player.bindZone?.length || 0) / 2) * 5000;
          unit.tempPower += bonus;
          if (nextState.currentAttack && nextState.currentAttack.attackerZone === attackerZone) {
            nextState.currentAttack.megafleetActivated = true;
            nextState.currentAttack.totalAttackerPower += bonus;
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `⚡ สกิล [AUTO][RC][GB1] ของ [${unit.card.name}]: จ่าย [CB(1)] & ไบนด์ [${boundCard.name}] จาก Drop ➔ ได้รับ [Power]+${bonus.toLocaleString()} จนจบการต่อสู้!`,
            'SKILL'
          );
        }
      }
      nextState.pendingMegafleetAttack = null;
      return nextState;
    }

    case 'CYBER_TWIN_ATTACK_CONFIRM': {
      if (!nextState.pendingCyberTwinAttack || nextState.pendingCyberTwinAttack.playerId !== playerId) return state;
      const { attackerZone } = nextState.pendingCyberTwinAttack;
      const unit = attackerZone !== 'VC' ? player.rearguards[attackerZone as keyof typeof player.rearguards] : null;
      if (action.confirm && unit) {
        unit.tempPower += 5000;
        if (nextState.currentAttack && nextState.currentAttack.attackerZone === attackerZone) {
          nextState.currentAttack.cyberTwinActivated = true;
          nextState.currentAttack.totalAttackerPower += 5000;
        }
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `⚡ สกิล [AUTO][RC][GB1] ของ [${unit.card.name}]: มีไบนด์โซน 2+ ใบ ➔ ได้รับ [Power]+5,000 จนจบการต่อสู้ (จบการต่อสู้จะรีไทร์ตนเองเพื่อจั่ว 1 ใบ)!`,
          'SKILL'
        );
      }
      nextState.pendingCyberTwinAttack = null;
      return nextState;
    }

    case 'END_TURN': {
      if (nextState.activePlayerId !== playerId) return state;

      // Check Heoswarog End-of-Turn AUTO [VC] 1/Turn before finalizing End Turn
      const vg = player.vanguard;
      if (vg && (vg.card.id.startsWith('gunit-heoswarog') || vg.card.name.includes('เฮออสวาร็อก')) && !player.heoswarogEndTurnUsedThisTurn) {
        const myRcZones = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).filter(
          (z) => !!player.rearguards[z as keyof typeof player.rearguards]
        );
        const oppFrontTargets = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).filter((z) => {
          const u = opponent.rearguards[z as keyof typeof opponent.rearguards];
          return !!u && !isProtectedFromOpponentChoice(opponent, z);
        });

        if (playerId === 'bot-player' && nextState.botDifficulty !== 'HARD') {
          if (myRcZones.length >= 3 && oppFrontTargets.length > 0) {
            player.heoswarogEndTurnUsedThisTurn = true;
            const sacrifice = myRcZones.slice(0, 2);
            sacrifice.forEach((z) => {
              const u = player.rearguards[z as keyof typeof player.rearguards]!;
              addToPlayerBind(player, u.card);
              player.rearguards[z as keyof typeof player.rearguards] = null;
              triggerLeaveRcCyberDraw(nextState, playerId, u);
            });
            const targetZ = oppFrontTargets[0];
            const oppU = opponent.rearguards[targetZ as keyof typeof opponent.rearguards]!;
            addToPlayerBind(opponent, oppU.card);
            if (oppU.originalDressUnits) addToPlayerBind(opponent, ...oppU.originalDressUnits);
            opponent.rearguards[targetZ as keyof typeof opponent.rearguards] = null;
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `☀️ [เฮออสวาร็อก] จบเทิร์น: ไบนด์ RGs 2 ใบ ➔ ไบนด์ [${oppU.card.name}] แถวหน้าคู่แข่ง!`,
              'SKILL'
            );
          }
        } else if (myRcZones.length >= 2) {
          // COST requires binding 2 of your own RGs — only prompt if player actually has 2+ RGs!
          nextState.pendingHeoswarogEndTurn = { playerId };
          return nextState;
        }
      }

      proceedAfterHeoswarogEndTurn(nextState, playerId);
      return nextState;
    }

    case 'COMPLETE_END_TURN': {
      if (nextState.phase !== 'END') return state;
      const endingPid = nextState.activePlayerId;
      nextState.endPhaseFreezeUntil = null;
      finalizeEndTurn(nextState, endingPid);
      return nextState;
    }

    case 'NACHSTER_CALL_CONFIRM': {
      if (!nextState.pendingNachsterCall || nextState.pendingNachsterCall.playerId !== playerId) return state;
      const { soulIndices, dropIndex, targetRcZone } = action;
      const vgGrade = player.vanguard?.card.grade || 0;

      if (
        hasCyberEndCrest(player) &&
        player.soul.length >= 2 &&
        dropIndex !== undefined &&
        dropIndex >= 0 &&
        dropIndex < player.drop.length &&
        targetRcZone &&
        targetRcZone !== 'VC'
      ) {
        const candidate = player.drop[dropIndex];
        if (candidate.cardType === 'NORMAL_UNIT' && isCyberDragonName(candidate) && candidate.grade <= vgGrade) {
          const hasExplicitSoul = Boolean(
            Array.isArray(soulIndices) &&
              soulIndices.length === 2 &&
              soulIndices[0] !== soulIndices[1] &&
              soulIndices.every((i) => i >= 0 && i < player.soul.length)
          );
          if (playerId !== 'bot-player' && !costSelection && !hasExplicitSoul) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              'จ่าย COST: ไซเบอร์ดราก้อน นัคซ์สเตอร์ (SB 2)',
              `เลือกการ์ดในโซล 2 ใบเพื่อจ่าย Soul Blast (2) และคอล ${candidate.name}`,
              [{ kind: 'SB', count: 2, label: 'Soul Blast (2)' }],
              action,
              true
            );
            return nextState;
          }
          const blasted = applySoulBlast(player, 2, costSelection?.sbIndices ?? soulIndices);
          if (!blasted) return state;
          const actualDropIdx = player.drop.findIndex((c) => c === candidate);
          if (actualDropIdx !== -1) {
            const picked = player.drop.splice(actualDropIdx, 1)[0];
            overwriteRcByAbility(nextState, playerId, targetRcZone, {
              instanceId: `unit-nachster-${playerId}-${Date.now()}`,
              card: picked,
              zone: targetRcZone,
              isRested: false,
              tempPower: 0,
              tempCritical: 0,
              returnToBottomDeckEndTurn: true,
            });
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `⚡ สกิล [AUTO][R] ของ [ไซเบอร์ดราก้อน นัคซ์สเตอร์]: จ่าย [SB(2)] ➔ คอล [${picked.name}] จาก Drop ลงช่อง ${targetRcZone.replace('RC_', '')} (จบเทิร์นนำกลับเข้าใต้กอง)!`,
              'SKILL'
            );
            triggerRcCallByAbilitySkills(nextState, playerId, picked, targetRcZone, false);
          }
        }
      }
      nextState.pendingNachsterCall = null;
      return nextState;
    }

    case 'NACHSTER_CALL_CANCEL': {
      nextState.pendingNachsterCall = null;
      return nextState;
    }

    case 'MIKANI_SC_CONFIRM': {
      if (!nextState.pendingMikaniAutoSc || nextState.pendingMikaniAutoSc.playerId !== playerId) return state;
      nextState.pendingMikaniAutoSc = null;
      if (action.confirm && player.deck.length > 0) {
        startSoulChargeSequence(nextState, playerId, 1, 'MIKANI_SC');
      }
      return nextState;
    }

    case 'MIKANI_ACT_PROMPT': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      const { zone } = action;
      if (zone === 'VC') return state;
      const unit = player.rearguards[zone as keyof typeof player.rearguards];
      if (!unit || !isGoAheadMikani(unit.card)) return state;
      if (!player.vanguard || player.vanguard.card.grade < 3) return state;
      nextState.pendingMikaniAct = { playerId, zone };
      return nextState;
    }

    case 'MIKANI_ACT_CONFIRM': {
      if (!nextState.pendingMikaniAct || nextState.pendingMikaniAct.playerId !== playerId) return state;
      const { zone } = nextState.pendingMikaniAct;
      const unit = zone !== 'VC' ? player.rearguards[zone as keyof typeof player.rearguards] : null;
      if (unit && isGoAheadMikani(unit.card) && player.vanguard && player.vanguard.card.grade >= 3) {
        player.soul.push(unit.card);
        if (unit.originalDressUnits) player.drop.push(...unit.originalDressUnits);
        else if (unit.originalDressUnit) player.drop.push(unit.originalDressUnit);
        player.rearguards[zone as keyof typeof player.rearguards] = null;
        triggerLeaveRcCyberDraw(nextState, playerId, unit);

        const { soulIndex, targetRcZone } = action;
        if (
          soulIndex !== undefined &&
          soulIndex >= 0 &&
          soulIndex < player.soul.length &&
          targetRcZone &&
          targetRcZone !== 'VC'
        ) {
          const candidate = player.soul[soulIndex];
          if (candidate.grade === 3 && candidate.name.includes('มิคานิ')) {
            const picked = player.soul.splice(soulIndex, 1)[0];
            overwriteRcByAbility(nextState, playerId, targetRcZone, {
              instanceId: `unit-mikani-act-${playerId}-${Date.now()}`,
              card: picked,
              zone: targetRcZone,
              isRested: false,
              tempPower: 0,
              tempCritical: 0,
            });
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `✦ สกิล [ACT][R] ของ [โก·อเฮด มิคานิ]: นำตนเองเข้าโซล ➔ คอล [${picked.name}] จากโซลลงช่อง ${targetRcZone.replace('RC_', '')}!`,
              'SKILL'
            );
            triggerRcCallByAbilitySkills(nextState, playerId, picked, targetRcZone, false);
          } else {
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `✦ สกิล [ACT][R] ของ [โก·อเฮด มิคานิ]: นำตนเองเข้าสู่โซล!`,
              'SKILL'
            );
          }
        } else {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [ACT][R] ของ [โก·อเฮด มิคานิ]: นำตนเองเข้าสู่โซล!`,
            'SKILL'
          );
        }
      }
      nextState.pendingMikaniAct = null;
      return nextState;
    }

    case 'MIKANI_ACT_CANCEL': {
      nextState.pendingMikaniAct = null;
      return nextState;
    }

    case 'FORBIDOLL_SURROGATE_CONFIRM': {
      if (!nextState.pendingForbidollSurrogate || nextState.pendingForbidollSurrogate.playerId !== playerId) return state;
      const selections = (action.selections || []).slice(0, 2);
      const isG3OrG4Unit = (c: Card) =>
        !c.cardType.includes('ORDER') &&
        c.cardType !== 'CREST' &&
        (c.grade === 3 || c.grade === 4);

      const seenNames = new Set<string>();
      const seenKeys = new Set<string>();
      const validSelections: { source: 'DECK' | 'DROP'; index: number; targetRcZone?: UnitZone; card: Card }[] = [];

      for (const sel of selections) {
        const key = `${sel.source}-${sel.index}`;
        if (seenKeys.has(key)) return state;
        const arr = sel.source === 'DECK' ? player.deck : player.drop;
        if (sel.index < 0 || sel.index >= arr.length) return state;
        const candidate = arr[sel.index];
        if (!isG3OrG4Unit(candidate)) return state;
        if (seenNames.has(candidate.name)) return state;
        seenKeys.add(key);
        seenNames.add(candidate.name);
        validSelections.push({ ...sel, card: candidate });
      }

      const deckIndices = validSelections.filter((s) => s.source === 'DECK').map((s) => s.index).sort((a, b) => b - a);
      const dropIndices = validSelections.filter((s) => s.source === 'DROP').map((s) => s.index).sort((a, b) => b - a);

      const pickedWithZone: { card: Card; source: 'DECK' | 'DROP'; targetRcZone?: UnitZone }[] = validSelections.map((s) => ({
        card: s.card,
        source: s.source,
        targetRcZone: s.targetRcZone,
      }));

      deckIndices.forEach((idx) => player.deck.splice(idx, 1));
      dropIndices.forEach((idx) => player.drop.splice(idx, 1));

      const calledNames: string[] = [];
      const handNames: string[] = [];
      const addedHandCards: Card[] = [];

      pickedWithZone.forEach(({ card: picked, source, targetRcZone }) => {
        if (picked.grade === 3) {
          const zone: UnitZone =
            targetRcZone && targetRcZone !== 'VC'
              ? targetRcZone
              : (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).find(
                  (z) => !player.rearguards[z as keyof typeof player.rearguards]
                ) || 'RC_FRONT_LEFT';
          overwriteRcByAbility(nextState, playerId, zone, {
            instanceId: `unit-forbidoll-${playerId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            card: picked,
            zone,
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
          });
          calledNames.push(picked.name);
          triggerRcCallByAbilitySkills(nextState, playerId, picked, zone, false);
        } else if (picked.grade === 4) {
          player.hand.push(picked);
          handNames.push(picked.name);
          addedHandCards.push(picked);
          recordExplicitHandGain(nextState, playerId, picked, source, true);
        }
      });

      if (addedHandCards.length > 0) {
        emitHandReveal(nextState, playerId, addedHandCards, null);
      }

      const didSearchDeck = Boolean(action.searchedDeck) || deckIndices.length > 0;
      if (didSearchDeck) {
        shufflePlayerDeck(nextState, playerId);
      }

      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `📜 [ฟอร์บิดดอล·ซาราเกท]:${calledNames.length ? ` คอล [${calledNames.join(', ')}] ลง RC` : ''}${handNames.length ? ` นำ [${handNames.join(', ')}] ขึ้นมือ` : ''}${calledNames.length === 0 && handNames.length === 0 ? ' ไม่เลือกการ์ดเป้าหมาย' : ''}${didSearchDeck ? ' และสับกองการ์ด!' : '!'}`,
        'SKILL'
      );

      nextState.pendingForbidollSurrogate = null;
      return nextState;
    }

    case 'VALSTRAX_G1_SEARCH_CONFIRM': {
      if (!nextState.pendingValstraxG1Search || nextState.pendingValstraxG1Search.playerId !== playerId) return state;
      const { deckIndex, targetRcZone } = action;
      if (deckIndex !== undefined && deckIndex >= 0 && deckIndex < player.deck.length && targetRcZone && targetRcZone !== 'VC') {
        const candidate = player.deck[deckIndex];
        if (candidate.grade === 1 && isEpiothOrLudrothName(candidate)) {
          const picked = player.deck.splice(deckIndex, 1)[0];
          overwriteRcByAbility(nextState, playerId, targetRcZone, {
            instanceId: `unit-valstrax-g1-${playerId}-${Date.now()}`,
            card: picked,
            zone: targetRcZone,
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
            cannotBeChosenOppTurns: 1,
          });
          triggerRcCallByAbilitySkills(nextState, playerId, picked, targetRcZone, true);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] ของ [มังกรผู้พิชิตท้องนภา วัลสแตรกซ์]: ค้นพบ [${picked.name}] คอลลง ${targetRcZone.replace('RC_', '')} (ป้องกันการเลือกจากความสามารถคู่แข่งจนจบเทิร์นถัดไปของคู่แข่ง)!`,
            'SKILL'
          );
        }
      }
      shufflePlayerDeck(nextState, playerId);
      nextState.pendingValstraxG1Search = null;
      return nextState;
    }

    case 'VALSTRAX_G2_RODE_CONFIRM': {
      if (!nextState.pendingValstraxG2Rode || nextState.pendingValstraxG2Rode.playerId !== playerId) return state;
      const { chainG3Place } = nextState.pendingValstraxG2Rode;
      const { source, index } = action;
      if (source && index !== undefined && player.soul.length >= 1) {
        if (source === 'DECK' && index >= 0 && index < player.deck.length) {
          const candidate = player.deck[index];
          if (candidate.cardType === 'SET_ORDER' && isRuinedPinnacleName(candidate)) {
            if (playerId !== 'bot-player' && !costSelection) {
              nextState.pendingCostPrompt = buildCostPrompt(
                playerId,
                'จ่าย COST: วัลสแตรกซ์ G2 (SB 1)',
                `เลือกการ์ดในโซล 1 ใบเพื่อนำ ${candidate.name} เข้า Order Zone`,
                [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }],
                action,
                true
              );
              return nextState;
            }
            if (!applySoulBlast(player, 1, costSelection?.sbIndices)) return state;
            const placed = player.deck.splice(index, 1)[0];
            player.orderZone.push(placed);
            shufflePlayerDeck(nextState, playerId);
            checkOrderZonePlacementTriggers(nextState, playerId, placed);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `✦ สกิล [AUTO] ของ [มังกรบรรพกาลผู้ย้อมท้องนภาให้แดงฉาน วัลสแตรกซ์]: จ่าย [SB(1)] ค้นหา [${placed.name}] จากกองเข้า Order Zone และสับกอง!`,
              'SKILL'
            );
          }
        } else if (source === 'HAND' && index >= 0 && index < player.hand.length) {
          const candidate = player.hand[index];
          if (candidate.cardType === 'SET_ORDER' && isRuinedPinnacleName(candidate)) {
            if (playerId !== 'bot-player' && !costSelection) {
              nextState.pendingCostPrompt = buildCostPrompt(
                playerId,
                'จ่าย COST: วัลสแตรกซ์ G2 (SB 1)',
                `เลือกการ์ดในโซล 1 ใบเพื่อนำ ${candidate.name} จากมือเข้า Order Zone`,
                [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }],
                action,
                true
              );
              return nextState;
            }
            if (!applySoulBlast(player, 1, costSelection?.sbIndices)) return state;
            const placed = player.hand.splice(index, 1)[0];
            player.orderZone.push(placed);
            drawCardFromDeckToHand(nextState, playerId);
            checkOrderZonePlacementTriggers(nextState, playerId, placed);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `✦ สกิล [AUTO] ของ [มังกรบรรพกาลผู้ย้อมท้องนภาให้แดงฉาน วัลสแตรกซ์]: จ่าย [SB(1)] นำ [${placed.name}] จากมือเข้า Order Zone และจั่วการ์ด 1 ใบ!`,
              'SKILL'
            );
          }
        }
      }
      nextState.pendingValstraxG2Rode = null;
      if (chainG3Place) {
        queueValstraxG3PlaceTrigger(nextState, playerId);
      }
      return nextState;
    }

    case 'VALSTRAX_G3_PLACE_CONFIRM': {
      if (!nextState.pendingValstraxG3Place || nextState.pendingValstraxG3Place.playerId !== playerId) return state;
      const { dropIndex, targetRcZone } = action;
      if (
        dropIndex !== undefined &&
        dropIndex >= 0 &&
        dropIndex < player.drop.length &&
        targetRcZone &&
        targetRcZone !== 'VC' &&
        player.soul.length >= 1
      ) {
        const candidate = player.drop[dropIndex];
        if (candidate.grade === 1 && isEpiothOrLudrothName(candidate)) {
          if (playerId !== 'bot-player' && !costSelection) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              'จ่าย COST: วัลสแตรกซ์ G3 (SB 1)',
              `เลือกการ์ดในโซล 1 ใบเพื่อคอล ${candidate.name} จาก Drop`,
              [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }],
              action,
              true
            );
            return nextState;
          }
          if (!applySoulBlast(player, 1, costSelection?.sbIndices)) return state;
          const actualIdx = player.drop.findIndex((c) => c === candidate);
          if (actualIdx !== -1) {
            const picked = player.drop.splice(actualIdx, 1)[0];
            overwriteRcByAbility(nextState, playerId, targetRcZone, {
              instanceId: `unit-valstrax-g3-place-${playerId}-${Date.now()}`,
              card: picked,
              zone: targetRcZone,
              isRested: false,
              tempPower: 0,
              tempCritical: 0,
            });
            triggerRcCallByAbilitySkills(nextState, playerId, picked, targetRcZone, true);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `✦ สกิล [AUTO] ของ [มังกรอุกกาบาตเพลิงสีชาด ผู้แหวกม่านฟ้า วัลสแตรกซ์]: จ่าย [SB(1)] คอล [${picked.name}] จาก Drop ลง ${targetRcZone.replace('RC_', '')}!`,
              'SKILL'
            );
          }
        }
      }
      nextState.pendingValstraxG3Place = null;
      return nextState;
    }

    case 'VALSTRAX_DIVINE_SKILL_PROMPT': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      if (player.divineSkillUsedThisGame) return state;
      if (!player.vanguard || !isBaseG3Valstrax(player.vanguard.card)) return state;
      if (player.damage.length < 4) return state;
      const deckWrathIdx = player.deck.findIndex((c) => isWrathValstrax(c));
      const dropWrathIdx = player.drop.findIndex((c) => isWrathValstrax(c));
      if (deckWrathIdx === -1 && dropWrathIdx === -1) return state;

      if (action.instant) {
        const source = deckWrathIdx !== -1 ? 'DECK' : 'DROP';
        const index = deckWrathIdx !== -1 ? deckWrathIdx : dropWrathIdx;
        const arr = source === 'DECK' ? player.deck : player.drop;
        const wrathCard = arr.splice(index, 1)[0];
        if (source === 'DECK') shufflePlayerDeck(nextState, playerId);
        player.soul.push(player.vanguard.card);
        player.vanguard = {
          instanceId: `unit-vg-wrath-${playerId}-${Date.now()}`,
          card: wrathCard,
          zone: 'VC',
          isRested: false,
          tempPower: 0,
          tempCritical: 0,
        };
        player.divineSkillUsedThisGame = true;
        player.hasRiddenWrathValstrax = true;

        let personaMsg = '';
        const oppVgGrade = opponent?.vanguard?.card.grade || 0;
        if (oppVgGrade >= 3 && !player.personaRideUsedThisTurn) {
          player.personaRideActive = true;
          player.personaRideUsedThisTurn = true;
          drawCardFromDeckToHand(nextState, playerId);
          personaMsg = ' และสั่งใช้งาน [PERSONA RIDE!] (แถวหน้า +10,000 Power & จั่ว 1 ใบ)';
        }

        nextState.pendingValstraxG3Divine = null;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🔥 [DIVINE SKILL] ของ [มังกรอุกกาบาตเพลิงสีชาด ผู้แหวกม่านฟ้า วัลสแตรกซ์]: ไรด์ [${wrathCard.name}] ในสภาพ [Stand]${personaMsg}!`,
          'RIDE'
        );
        return nextState;
      }

      nextState.pendingValstraxG3Divine = { playerId };
      return nextState;
    }

    case 'VALSTRAX_DIVINE_SKILL_CONFIRM': {
      if (!nextState.pendingValstraxG3Divine || nextState.pendingValstraxG3Divine.playerId !== playerId) return state;
      if (player.divineSkillUsedThisGame || !player.vanguard || !isBaseG3Valstrax(player.vanguard.card) || player.damage.length < 4) {
        nextState.pendingValstraxG3Divine = null;
        return state;
      }
      const { source, index } = action;
      if (source && index !== undefined) {
        const arr = source === 'DECK' ? player.deck : player.drop;
        if (index >= 0 && index < arr.length && isWrathValstrax(arr[index])) {
          const wrathCard = arr.splice(index, 1)[0];
          if (source === 'DECK') shufflePlayerDeck(nextState, playerId);
          player.soul.push(player.vanguard.card);
          player.vanguard = {
            instanceId: `unit-vg-wrath-${playerId}-${Date.now()}`,
            card: wrathCard,
            zone: 'VC',
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
          };
          player.divineSkillUsedThisGame = true;
          player.hasRiddenWrathValstrax = true;

          let personaMsg = '';
          const oppVgGrade = opponent?.vanguard?.card.grade || 0;
          if (oppVgGrade >= 3 && !player.personaRideUsedThisTurn) {
            player.personaRideActive = true;
            player.personaRideUsedThisTurn = true;
            drawCardFromDeckToHand(nextState, playerId);
            personaMsg = ' และสั่งใช้งาน [PERSONA RIDE!] (แถวหน้า +10,000 Power & จั่ว 1 ใบ)';
          }

          if (!action.skipRevealModal) {
            nextState.revealedCard = {
              card: wrathCard,
              message: `Divine Skill: แสดงและไรด์ "${wrathCard.name}" ในสภาพ [Stand]!`,
              sourcePlayerId: playerId,
            };
          }

          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🔥 [DIVINE SKILL] ของ [มังกรอุกกาบาตเพลิงสีชาด ผู้แหวกม่านฟ้า วัลสแตรกซ์]: ไรด์ [${wrathCard.name}] ในสภาพ [Stand]${personaMsg}!`,
            'RIDE'
          );
        }
      }
      nextState.pendingValstraxG3Divine = null;
      return nextState;
    }

    case 'VALSTRAX_WRATH_ACT_PROMPT': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      if (player.valstraxWrathActUsedThisTurn) return state;
      if (!player.vanguard || !isWrathValstrax(player.vanguard.card)) return state;
      if (!canPayCbWithDiscount(player, 1, 'VANGUARD') || player.soul.length < 1) return state;
      nextState.pendingValstraxWrathAct = { playerId };
      return nextState;
    }

    case 'VALSTRAX_WRATH_ACT_CONFIRM': {
      if (!nextState.pendingValstraxWrathAct || nextState.pendingValstraxWrathAct.playerId !== playerId) return state;
      const { source, index, targetRcZone } = action;
      if (
        source &&
        index !== undefined &&
        targetRcZone &&
        targetRcZone !== 'VC' &&
        !player.valstraxWrathActUsedThisTurn &&
        player.vanguard &&
        isWrathValstrax(player.vanguard.card) &&
        canPayCbWithDiscount(player, 1, 'VANGUARD') &&
        player.soul.length >= 1
      ) {
        const arr = source === 'DECK' ? player.deck : player.drop;
        if (index >= 0 && index < arr.length && isEpiothOrLudrothName(arr[index])) {
          const effCb = getEffectiveCbCost(player, 1, 'VANGUARD');
          if (playerId !== 'bot-player' && !costSelection) {
            const steps: CostStep[] = [
              ...(effCb > 0 ? [{ kind: 'CB' as const, count: effCb, label: `Counter Blast (${effCb})` }] : []),
              { kind: 'SB' as const, count: 1, label: 'Soul Blast (1)' },
            ];
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ${player.vanguard.card.name} [ACT]`,
              `เลือกการ์ดสำหรับจ่าย CB(${effCb}) และ SB(1) เพื่อคอล ${arr[index].name}`,
              steps,
              action,
              true
            );
            return nextState;
          }
          if (!payCbWithDiscount(player, 1, 'VANGUARD', costSelection?.cbIndices)) return state;
          const blasted = applySoulBlast(player, 1, costSelection?.sbIndices);
          if (!blasted || blasted.length === 0) return state;
          if (isVelocidrome(blasted[0])) {
            player.velocidromeSbForWrathCount = (player.velocidromeSbForWrathCount || 0) + 1;
          }
          const picked = arr.splice(index, 1)[0];
          if (source === 'DECK') shufflePlayerDeck(nextState, playerId);
          overwriteRcByAbility(nextState, playerId, targetRcZone, {
            instanceId: `unit-wrath-act-${playerId}-${Date.now()}`,
            card: picked,
            zone: targetRcZone,
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
          });
          player.valstraxWrathActUsedThisTurn = true;
          triggerRcCallByAbilitySkills(nextState, playerId, picked, targetRcZone, true);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🔥 สกิล [ACT][VC] 1/Turn ของ [${player.vanguard.card.name}]: จ่าย [CB(1), SB(1)] คอล [${picked.name}] ลง ${targetRcZone.replace('RC_', '')}!`,
            'SKILL'
          );
        }
      }
      nextState.pendingValstraxWrathAct = null;
      return nextState;
    }

    case 'VALSTRAX_VG_ATTACK_CONFIRM': {
      if (!nextState.pendingValstraxVgAttack || nextState.pendingValstraxVgAttack.playerId !== playerId) return state;
      const { minRgs } = nextState.pendingValstraxVgAttack;
      const { rcZones } = action;
      if (rcZones && rcZones.length >= minRgs && canPayCbWithDiscount(player, 1, 'VANGUARD')) {
        const effCb = getEffectiveCbCost(player, 1, 'VANGUARD');
        if (effCb > 0 && playerId !== 'bot-player' && !costSelection) {
          nextState.pendingCostPrompt = buildCostPrompt(
            playerId,
            `จ่าย COST: ${player.vanguard?.card.name || 'วัลสแตรกซ์'} [โจมตี]`,
            `เลือกการ์ดหงายใน Damage Zone ${effCb} ใบเพื่อจ่าย Counter Blast (${effCb})`,
            [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }],
            action,
            true
          );
          return nextState;
        }
        applyValstraxVgAttackSkill(nextState, playerId, rcZones, costSelection?.cbIndices);
      }
      nextState.pendingValstraxVgAttack = null;
      if (!nextState.pendingCostPrompt && !nextState.pendingValstraxSoulSkills && nextState.currentAttack?.velocidromeSoulEligibleAtAttack) {
        maybePromptVelocidromeSoulCall(nextState, playerId);
      }
      return nextState;
    }

    case 'VALSTRAX_SOUL_SKILL_CONFIRM': {
      if (!nextState.pendingValstraxSoulSkills || nextState.pendingValstraxSoulSkills.playerId !== playerId) return state;
      const choices = action.choices || [];
      const oppVgGrade = opponent?.vanguard?.card.grade || 0;

      let simSoul = player.soul.length;
      let epiothActivations = 0;
      let kingWillActivate = false;

      choices.forEach((choice) => {
        if (!choice.activate) return;
        if (choice.skillType === 'EPIOTH' && simSoul >= 2) {
          simSoul -= 2;
          epiothActivations++;
        } else if (
          choice.skillType === 'KING_LUDROTH' &&
          !kingWillActivate &&
          oppVgGrade >= 3 &&
          canPayCbWithDiscount(player, 1, 'OTHER')
        ) {
          kingWillActivate = true;
        }
      });

      const effKingCb = kingWillActivate ? getEffectiveCbCost(player, 1, 'OTHER') : 0;
      const totalSbNeeded = epiothActivations * 2;

      if (playerId !== 'bot-player' && !costSelection && (effKingCb > 0 || totalSbNeeded > 0)) {
        const steps: CostStep[] = [
          ...(effKingCb > 0 ? [{ kind: 'CB' as const, count: effKingCb, label: `Counter Blast (${effKingCb}) — ลูดรอธ` }] : []),
          ...(totalSbNeeded > 0 ? [{ kind: 'SB' as const, count: totalSbNeeded, label: `Soul Blast (${totalSbNeeded}) — เอพิออธ` }] : []),
        ];
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'จ่าย COST: สกิลในโซล (เอพิออธ / ลูดรอธ)',
          'เลือกการ์ดสำหรับจ่ายค่าคอสสกิลที่เปิดใช้งาน',
          steps,
          action,
          true
        );
        return nextState;
      }

      if (kingWillActivate) {
        if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
        opponent.guardMinHandCardsThisTurn = 2;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO] ของ [ราชันอสูรวารีเกล็ดทอง ลูดรอธ]: จ่าย [CB(1)] ➔ จนจบเทิร์น คู่แข่งต้องคอลการ์ดจากบนมือลง GC พร้อมกัน 2 ใบขึ้นไป!`,
          'SKILL'
        );
      }

      let epiothCcPendingHuman = false;
      if (totalSbNeeded > 0) {
        const blasted = applySoulBlast(player, totalSbNeeded, costSelection?.sbIndices);
        if (!blasted) return state;
        for (let k = 0; k < epiothActivations; k++) {
          if (player.vanguard) {
            player.vanguard.tempPower += 5000;
            if (nextState.currentAttack && nextState.activePlayerId === playerId && nextState.currentAttack.attackerZone === 'VC') {
              nextState.currentAttack.totalAttackerPower += 5000;
            }
          }
          let ccMsg = '';
          if (!player.epiothCcUsedThisTurn) {
            player.epiothCcUsedThisTurn = true;
            if (player.damage.some((d) => !d.isFaceUp)) {
              if (playerId === 'bot-player') {
                applyCounterCharge(player, 1);
                ccMsg = ' และ CC(1)';
              } else {
                epiothCcPendingHuman = true;
              }
            }
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] ของ [มัจฉาวารี เอพิออธ]: จ่าย [SB(2)] ➔ แวนการ์ดได้รับ [Power]+5,000 จนจบเทิร์น${ccMsg}!`,
            'SKILL'
          );
        }
      }

      nextState.pendingValstraxSoulSkills = null;
      if (epiothCcPendingHuman) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'มัจฉาวารี เอพิออธ: Counter Charge (1)',
          'เลือกการ์ดคว่ำใน Damage Zone 1 ใบเพื่อหงายคืน (CC 1)',
          [{ kind: 'CC', count: 1, label: 'Counter Charge (1)' }],
          {
            type: 'RESOLVE_PENDING_CC',
            count: 1,
            reason: 'สกิล [AUTO] ของ [มัจฉาวารี เอพิออธ]',
            followUpVelocidrome: Boolean(nextState.currentAttack?.velocidromeSoulEligibleAtAttack),
          },
          false
        );
        return nextState;
      }

      if (nextState.currentAttack?.velocidromeSoulEligibleAtAttack) {
        maybePromptVelocidromeSoulCall(nextState, playerId);
      }
      return nextState;
    }

    case 'VELOCIDROME_SOUL_CALL_CONFIRM': {
      if (!nextState.pendingVelocidromeSoulCall || nextState.pendingVelocidromeSoulCall.playerId !== playerId) return state;
      const { soulIndex, targetRcZone } = action;
      if (
        soulIndex !== undefined &&
        soulIndex >= 0 &&
        soulIndex < player.soul.length &&
        targetRcZone &&
        targetRcZone !== 'VC' &&
        player.vanguard &&
        isValstraxName(player.vanguard.card) &&
        !hasSameNameRearguard(player, 'ราชันนักล่าแห่งพงไพร เวโลซิโดรม')
      ) {
        const candidate = player.soul[soulIndex];
        if (isVelocidrome(candidate)) {
          const called = player.soul.splice(soulIndex, 1)[0];
          overwriteRcByAbility(nextState, playerId, targetRcZone, {
            instanceId: `unit-velocidrome-soul-${playerId}-${Date.now()}`,
            card: called,
            zone: targetRcZone,
            isRested: false,
            tempPower: 5000,
            tempCritical: 0,
          });
          triggerRcCallByAbilitySkills(nextState, playerId, called, targetRcZone, false);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `⚡ สกิล [AUTO][โซล] ของ [${called.name}]: คอลตนเองลงช่อง ${targetRcZone.replace('RC_', '')} ได้รับ [Power]+5,000 จนจบเทิร์น!`,
            'SKILL'
          );
        }
      }
      nextState.pendingVelocidromeSoulCall = null;
      if (
        nextState.currentAttack &&
        nextState.currentAttack.attackerZone === 'VC' &&
        player.vanguard &&
        isValstraxName(player.vanguard.card)
      ) {
        maybePromptValstraxVgAttackSkill(nextState, playerId);
      }
      return nextState;
    }

    case 'VALSTRAX_WRATH_RESTAND_CONFIRM': {
      if (!nextState.pendingValstraxWrathRestand || nextState.pendingValstraxWrathRestand.playerId !== playerId) return state;
      const { confirm, soulIndices } = action;
      if (confirm && player.soul.length >= 5 && player.vanguard && isWrathValstrax(player.vanguard.card)) {
        const hasExplicitSoul = Boolean(
          Array.isArray(soulIndices) &&
            soulIndices.length === 5 &&
            new Set(soulIndices).size === 5 &&
            soulIndices.every((i) => i >= 0 && i < player.soul.length)
        );
        if (playerId !== 'bot-player' && !costSelection && !hasExplicitSoul) {
          nextState.pendingCostPrompt = buildCostPrompt(
            playerId,
            `จ่าย COST: ${player.vanguard.card.name} (SB 5)`,
            'เลือกการ์ดในโซล 5 ใบเพื่อจ่าย Soul Blast (5) และ [Stand] แวนการ์ด!',
            [{ kind: 'SB', count: 5, label: 'Soul Blast (5)' }],
            action,
            true
          );
          return nextState;
        }
        const blasted = applySoulBlast(player, 5, costSelection?.sbIndices ?? soulIndices);
        if (!blasted) return state;
        blasted.forEach((sbCard) => {
          if (isVelocidrome(sbCard)) {
            player.velocidromeSbForWrathCount = (player.velocidromeSbForWrathCount || 0) + 1;
          }
        });
        player.vanguard.isRested = false;
        player.vgDriveModifierThisTurn = (player.vgDriveModifierThisTurn || 0) - 1;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🔥 สกิล [AUTO][VC] ของ [${player.vanguard.card.name}]: จบการต่อสู้ จ่าย [SB(5)] ➔ [Stand] แวนการ์ด และไดรฟ์ -1 จนจบเทิร์น!`,
          'SKILL'
        );
      }
      if (nextState.currentAttack) {
        nextState.currentAttack.wrathRestandResolved = true;
      }
      nextState.pendingValstraxWrathRestand = null;
      return finishEndAttackStepValstrax(nextState, playerId);
    }

    case 'VELOCIDROME_END_BATTLE_CONFIRM': {
      if (!nextState.pendingVelocidromeEndBattle || nextState.pendingVelocidromeEndBattle.playerId !== playerId) return state;
      const pendingCount = Math.max(1, nextState.pendingVelocidromeEndBattle.count || 1);
      const isBatchChoice = action.activateCount !== undefined;
      const requestedCount = !action.confirm
        ? 0
        : isBatchChoice
          ? Math.max(0, Math.min(action.activateCount!, pendingCount))
          : 1;

      const affordableFaceUp = player.damage.filter((d) => d.isFaceUp).length;
      const effectiveReq = player.vanguard ? Math.min(requestedCount, affordableFaceUp) : 0;

      if (effectiveReq > 0 && playerId !== 'bot-player' && !costSelection) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          `จ่าย COST: เวโลซิโดรม (CB ${effectiveReq})`,
          `เลือกการ์ดหงายใน Damage Zone ${effectiveReq} ใบเพื่อเพิ่ม Drive +${effectiveReq} ให้แวนการ์ด`,
          [{ kind: 'CB', count: effectiveReq, label: `Counter Blast (${effectiveReq})` }],
          action,
          true
        );
        return nextState;
      }

      let activatedTimes = 0;
      if (player.vanguard && effectiveReq > 0) {
        if (costSelection?.cbIndices) {
          const validCb = Array.from(new Set(costSelection.cbIndices)).filter(
            (i) => i >= 0 && i < player.damage.length && player.damage[i].isFaceUp
          );
          if (validCb.length < effectiveReq) return state;
          validCb.slice(0, effectiveReq).forEach((i) => {
            player.damage[i].isFaceUp = false;
          });
          player.vgDriveModifierThisTurn = (player.vgDriveModifierThisTurn || 0) + effectiveReq;
          activatedTimes = effectiveReq;
        } else {
          for (let i = 0; i < effectiveReq; i++) {
            if (!payCbWithDiscount(player, 1, 'OTHER')) break;
            player.vgDriveModifierThisTurn = (player.vgDriveModifierThisTurn || 0) + 1;
            activatedTimes++;
          }
        }
        if (activatedTimes > 0) {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `⚡ สกิล [AUTO] ของ [ราชันนักล่าแห่งพงไพร เวโลซิโดรม]${activatedTimes > 1 ? ` (${activatedTimes} ใบ)` : ''}: จ่าย [CB(${activatedTimes})] ➔ [${player.vanguard.card.name}] ได้รับ ไดรฟ์ +${activatedTimes} จนจบเทิร์น!`,
            'SKILL'
          );
        }
      }

      const remaining = pendingCount - activatedTimes;
      if (!isBatchChoice && action.confirm && activatedTimes > 0 && remaining > 0 && canPayCbWithDiscount(player, 1, 'OTHER')) {
        player.velocidromeSbForWrathCount = remaining;
        nextState.pendingVelocidromeEndBattle = {
          playerId,
          count: remaining,
        };
        return nextState;
      }

      player.velocidromeSbForWrathCount = 0;
      if (nextState.currentAttack) {
        nextState.currentAttack.velocidromeEndResolved = true;
      }
      nextState.pendingVelocidromeEndBattle = null;
      return finishEndAttackStepValstrax(nextState, playerId);
    }

    case 'KING_LUDROTH_ATTACK_CONFIRM': {
      if (!nextState.pendingKingLudrothAttack || nextState.pendingKingLudrothAttack.playerId !== playerId) return state;
      const { attackerZone } = nextState.pendingKingLudrothAttack;
      const attackerUnit = attackerZone !== 'VC' ? player.rearguards[attackerZone as keyof typeof player.rearguards] : null;
      const { dropIndex, targetRcZone } = action;
      if (
        attackerUnit &&
        isKingLudroth(attackerUnit.card) &&
        !attackerUnit.kingLudrothAttackUsedThisTurn &&
        dropIndex !== undefined &&
        dropIndex >= 0 &&
        dropIndex < player.drop.length &&
        targetRcZone &&
        targetRcZone !== 'VC' &&
        player.soul.length >= 1
      ) {
        const candidate = player.drop[dropIndex];
        if (isLudrothG1(candidate)) {
          if (playerId !== 'bot-player' && !costSelection) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ${attackerUnit.card.name} (SB 1)`,
              `เลือกการ์ดในโซล 1 ใบเพื่อคอล ${candidate.name} จาก Drop`,
              [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }],
              action,
              true
            );
            return nextState;
          }
          if (!applySoulBlast(player, 1, costSelection?.sbIndices)) return state;
          const actualIdx = player.drop.findIndex((c) => c === candidate);
          if (actualIdx !== -1) {
            const picked = player.drop.splice(actualIdx, 1)[0];
            overwriteRcByAbility(nextState, playerId, targetRcZone, {
              instanceId: `unit-king-ludroth-${playerId}-${Date.now()}`,
              card: picked,
              zone: targetRcZone,
              isRested: false,
              tempPower: 0,
              tempCritical: 0,
            });
            attackerUnit.kingLudrothAttackUsedThisTurn = true;
            triggerRcCallByAbilitySkills(nextState, playerId, picked, targetRcZone, false);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `✦ สกิล [AUTO][RC] 1/Turn ของ [${attackerUnit.card.name}]: จ่าย [SB(1)] คอล [${picked.name}] จาก Drop ลง ${targetRcZone.replace('RC_', '')}!`,
              'SKILL'
            );
          }
        }
      }
      nextState.pendingKingLudrothAttack = null;
      return nextState;
    }

    case 'RUINED_PINNACLE_ACT_PROMPT': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      if (!player.vanguard || !isValstraxName(player.vanguard.card)) return state;
      if (action.variant === 'G3') {
        if (player.ruinedPinnacleG3UsedThisTurn) return state;
        if (!player.orderZone.some((c) => isRuinedPinnacleG3(c))) return state;
        if (player.soul.length < 2) return state;
        nextState.pendingRuinedPinnacleAct = { playerId, variant: 'G3' };
        return nextState;
      } else {
        if (player.ruinedPinnacleG2UsedThisTurn) return state;
        if (!player.orderZone.some((c) => isRuinedPinnacleG2(c))) return state;
        if (!canPayCbWithDiscount(player, 1, 'OTHER')) return state;
        nextState.pendingRuinedPinnacleAct = { playerId, variant: 'G2' };
        return nextState;
      }
    }

    case 'RUINED_PINNACLE_ACT_CONFIRM': {
      if (!nextState.pendingRuinedPinnacleAct || nextState.pendingRuinedPinnacleAct.playerId !== playerId) return state;
      const { variant, dropIndex, targetRcZone } = action;
      if (dropIndex !== undefined && dropIndex >= 0 && dropIndex < player.drop.length && targetRcZone && targetRcZone !== 'VC') {
        const candidate = player.drop[dropIndex];
        const isUnitCard = !candidate.cardType.includes('ORDER') && candidate.cardType !== 'CREST' && candidate.cardType !== 'G_UNIT';
        if (variant === 'G3' && isUnitCard && candidate.grade <= 1 && !player.ruinedPinnacleG3UsedThisTurn && player.soul.length >= 2) {
          if (playerId !== 'bot-player' && !costSelection) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              'จ่าย COST: ยอดปราการฯ รูนด์ เพนนาเคิล (SB 2)',
              `เลือกการ์ดในโซล 2 ใบเพื่อคอล ${candidate.name} จาก Drop`,
              [{ kind: 'SB', count: 2, label: 'Soul Blast (2)' }],
              action,
              true
            );
            return nextState;
          }
          if (!applySoulBlast(player, 2, costSelection?.sbIndices)) return state;
          const actualIdx = player.drop.findIndex((c) => c === candidate);
          if (actualIdx !== -1) {
            const picked = player.drop.splice(actualIdx, 1)[0];
            overwriteRcByAbility(nextState, playerId, targetRcZone, {
              instanceId: `unit-pinnacle-g3-${playerId}-${Date.now()}`,
              card: picked,
              zone: targetRcZone,
              isRested: false,
              tempPower: 0,
              tempCritical: 0,
            });
            player.ruinedPinnacleG3UsedThisTurn = true;
            triggerRcCallByAbilitySkills(nextState, playerId, picked, targetRcZone, false);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `📜 สกิล [ACT][ออเดอร์โซน] ของ [ยอดปราการสูญสิ้นแห่งบรรพกาล รูนด์ เพนนาเคิล]: จ่าย [SB(2)] คอล [${picked.name}] (G${picked.grade}) จาก Drop ลง ${targetRcZone.replace('RC_', '')}!`,
              'SKILL'
            );
          }
        } else if (variant === 'G2' && isUnitCard && candidate.grade >= 2 && !player.ruinedPinnacleG2UsedThisTurn && canPayCbWithDiscount(player, 1, 'OTHER')) {
          const effCb = getEffectiveCbCost(player, 1, 'OTHER');
          if (effCb > 0 && playerId !== 'bot-player' && !costSelection) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ปราสาทร้างฯ รูนด์ เพนนาเคิล (CB ${effCb})`,
              `เลือกการ์ดหงายใน Damage Zone ${effCb} ใบเพื่อคอล ${candidate.name} จาก Drop`,
              [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }],
              action,
              true
            );
            return nextState;
          }
          if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
          const actualIdx = player.drop.findIndex((c) => c === candidate);
          if (actualIdx !== -1) {
            const picked = player.drop.splice(actualIdx, 1)[0];
            overwriteRcByAbility(nextState, playerId, targetRcZone, {
              instanceId: `unit-pinnacle-g2-${playerId}-${Date.now()}`,
              card: picked,
              zone: targetRcZone,
              isRested: false,
              tempPower: 0,
              tempCritical: 0,
            });
            player.ruinedPinnacleG2UsedThisTurn = true;
            triggerRcCallByAbilitySkills(nextState, playerId, picked, targetRcZone, false);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `📜 สกิล [ACT][ออเดอร์โซน] ของ [ปราสาทร้างบนยอดผา สะพานข้ามเมฆา รูนด์ เพนนาเคิล]: จ่าย [CB(1)] คอล [${picked.name}] (G${picked.grade}) จาก Drop ลง ${targetRcZone.replace('RC_', '')}!`,
              'SKILL'
            );
          }
        }
      }
      nextState.pendingRuinedPinnacleAct = null;
      return nextState;
    }

    case 'RESOLVE_PENDING_CC': {
      const flipped = applyCounterCharge(player, action.count || 1, costSelection?.ccIndices);
      if (flipped.length > 0) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✨ ${action.reason}: Counter Charge (${flipped.length}) หงายดาเมจ [${flipped.map((c) => c.name).join(', ')}]!`,
          'SKILL'
        );
      }
      if (action.followUpVelocidrome && nextState.currentAttack?.velocidromeSoulEligibleAtAttack) {
        maybePromptVelocidromeSoulCall(nextState, playerId);
      }
      return nextState;
    }

    case 'RESOLVE_PENDING_HEAL': {
      const healed = applyDamageHeal(player, action.count || 1, costSelection?.healIndices);
      if (healed.length > 0) {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `💚 ${action.reason}: ฮีลการ์ด [${healed.map((h) => h.card.name).join(', ')}] ออกจาก Damage Zone!`,
          'TRIGGER'
        );
      }
      return nextState;
    }

    case 'CONCEDE': {
      nextState.winnerPlayerId = opponentId;
      nextState.winReason = `${player.name} conceded the fight.`;
      nextState.status = 'FINISHED';
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `Conceded the fight.`,
        'PHASE'
      );
      return nextState;
    }

    case 'TEST_MODE_NEW_TURN': {
      if (!nextState.isTestMode || !opponent) return state;
      nextState.currentAttack = null;
      nextState.pendingCheckReveal = null;
      nextState.activeTrigger = null;
      nextState.pendingSoulCharge = null;
      nextState.pendingCostPrompt = null;
      nextState.pendingDarkStatesSkill = null;
      nextState.pendingLuardFreeStride = null;
      nextState.pendingCyberEndFreeStride = null;
      nextState.pendingSimultaneousSkills = [];

      // De-stride G-Unit if stridden
      if (player.vanguard && player.vanguard.card.cardType === 'G_UNIT' && player.vanguard.heartCard) {
        const gUnitCard = { ...player.vanguard.card, isFaceUp: true };
        const heartCard = player.vanguard.heartCard;
        if (!player.gZone) player.gZone = [];
        player.gZone.push(gUnitCard);
        player.vanguard = {
          instanceId: `unit-vg-${playerId}-${Date.now()}`,
          card: heartCard,
          zone: 'VC',
          isRested: false,
          tempPower: 0,
          tempCritical: 0,
        };
      }

      if (player.vanguard) player.vanguard.isRested = false;
      Object.values(player.rearguards).forEach((u) => {
        if (u) u.isRested = false;
      });
      resetTurnFlagsAndUnits(player, opponent);
      player.hasRiddenThisTurn = false;
      player.nirvanaActUsedThisTurn = false;

      drawCardFromDeckToHand(nextState, playerId);
      nextState.currentTurn += 1;
      nextState.activePlayerId = playerId;
      nextState.phase = 'RIDE';
      nextState.endPhaseFreezeUntil = null;
      triggerStartOfRidePhaseSkills(nextState, playerId);
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `🔄 [Test Mode] เริ่มเทิร์นใหม่ (Turn ${nextState.currentTurn}) — [Stand] ยูนิตทั้งหมด + รีเซ็ตสกิล 1/Turn + จั่วการ์ด 1 ใบ!`,
        'PHASE'
      );
      return nextState;
    }

    case 'TEST_MODE_RESET_FIELD': {
      if (!nextState.isTestMode || !nextState.testInitialSnapshot) return state;
      const snap = nextState.testInitialSnapshot;
      const restored: RoomState = JSON.parse(snap);
      restored.testInitialSnapshot = snap;
      restored.logs = logEvent(
        restored.logs,
        playerId,
        restored.players[playerId]?.name || player.name,
        `🔄 [Test Mode] รีเซ็ตสนามกลับสู่จุดเริ่มต้น (Soul 8 / Damage 6)!`,
        'PHASE'
      );
      return restored;
    }

    case 'TEST_MODE_RIDE_FROM_RIDE_DECK': {
      if (!nextState.isTestMode) return state;
      const { rideDeckIndex } = action;
      if (rideDeckIndex < 0 || rideDeckIndex >= player.rideDeck.length) return state;
      const rideCard = player.rideDeck.splice(rideDeckIndex, 1)[0];
      rideCard.isFaceUp = false;
      const oldVanguard = player.vanguard;
      if (oldVanguard) {
        if (oldVanguard.card.cardType === 'G_UNIT' && oldVanguard.heartCard) {
          if (!player.gZone) player.gZone = [];
          player.gZone.push({ ...oldVanguard.card, isFaceUp: true });
          player.soul.push(oldVanguard.heartCard);
        } else {
          player.soul.push(oldVanguard.card);
        }
      }
      player.vanguard = {
        instanceId: `unit-vg-${playerId}-${Date.now()}`,
        card: rideCard,
        zone: 'VC',
        isRested: false,
        tempPower: 0,
        tempCritical: 0,
      };
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `🧪 [Test Mode] ไรด์ [${rideCard.name}] (G${rideCard.grade}) จาก Ride Deck (ไม่เสียการ์ดบนมือ)!`,
        'RIDE'
      );
      handleRideUponTriggers(nextState, playerId, oldVanguard, rideCard);
      return nextState;
    }

    case 'TEST_MODE_RETURN_TO_RIDE_DECK': {
      if (!nextState.isTestMode) return state;
      if (action.source === 'VC') {
        if (!player.vanguard) return state;
        const removedVg = player.vanguard.card;
        if (!removedVg.isTestClone) {
          player.rideDeck.push({ ...removedVg, isFaceUp: false });
        }
        const prevSoulCard = player.soul.pop();
        player.vanguard = prevSoulCard
          ? {
              instanceId: `unit-vg-${playerId}-${Date.now()}`,
              card: prevSoulCard,
              zone: 'VC',
              isRested: false,
              tempPower: 0,
              tempCritical: 0,
            }
          : null;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🧪 [Test Mode] นำ [${removedVg.name}] จาก (VC) กลับสู่ Ride Deck แบบคว่ำ${prevSoulCard ? ` (นำ ${prevSoulCard.name} จากโซลขึ้น VC)` : ''}!`,
          'RIDE'
        );
        return nextState;
      }
      const sIdx = action.soulIndex;
      if (sIdx === undefined || sIdx < 0 || sIdx >= player.soul.length) return state;
      const soulCard = player.soul.splice(sIdx, 1)[0];
      if (!soulCard.isTestClone) {
        player.rideDeck.push({ ...soulCard, isFaceUp: false });
      }
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `🧪 [Test Mode] นำ [${soulCard.name}] จากโซลกลับสู่ Ride Deck แบบคว่ำ!`,
        'RIDE'
      );
      return nextState;
    }

    case 'TEST_MODE_CLONE_TO_SOUL': {
      if (!nextState.isTestMode) return state;
      const baseCard = findBaseCardById(action.cardId);
      if (!baseCard) return state;
      const cloneCard: Card = {
        ...JSON.parse(JSON.stringify(baseCard)),
        id: `${baseCard.id}-inst-clone-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        isTestClone: true,
      };
      player.soul.push(cloneCard);
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `🧪 [Test Mode] โคลน [${cloneCard.name}] เข้าสู่โซล (รวม ${player.soul.length} ใบ)!`,
        'SKILL'
      );
      return nextState;
    }

    case 'TEST_MODE_CLONE_TO_DAMAGE': {
      if (!nextState.isTestMode) return state;
      const baseCard = findBaseCardById(action.cardId);
      if (!baseCard) return state;
      const cloneCard: Card = {
        ...JSON.parse(JSON.stringify(baseCard)),
        id: `${baseCard.id}-inst-clone-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        isTestClone: true,
      };
      const isFaceUp = action.isFaceUp !== false;
      const hadFiveBeforeClone = player.damage.length === 5;
      player.damage.push({ card: cloneCard, isFaceUp });
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `🧪 [Test Mode] โคลน [${cloneCard.name}] เข้าสู่ Damage Zone แบบ${isFaceUp ? 'หงายหน้า' : 'คว่ำหน้า'} (${player.damage.length} ใบ)!`,
        'DAMAGE'
      );
      if (!hadFiveBeforeClone && player.damage.length === 5) {
        maybeLogRuinedPinnacleAutoDiscount(nextState, playerId);
      }
      return nextState;
    }

    case 'TEST_MODE_TOGGLE_DAMAGE_FLIP': {
      if (!nextState.isTestMode) return state;
      const dIdx = action.damageIndex;
      if (dIdx < 0 || dIdx >= player.damage.length) return state;
      player.damage[dIdx].isFaceUp = !player.damage[dIdx].isFaceUp;
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `🧪 [Test Mode] พลิก Damage #${dIdx + 1} (${player.damage[dIdx].card.name}) เป็น ${player.damage[dIdx].isFaceUp ? 'หงายหน้า' : 'คว่ำหน้า'}!`,
        'SKILL'
      );
      return nextState;
    }

    case 'TEST_MODE_REMOVE_DAMAGE': {
      if (!nextState.isTestMode) return state;
      const dIdx = action.damageIndex;
      if (dIdx < 0 || dIdx >= player.damage.length) return state;
      const hadFiveBeforeRemove = player.damage.length === 5;
      const removed = player.damage.splice(dIdx, 1)[0];
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `🧪 [Test Mode] นำ [${removed.card.name}] ออกจาก Damage Zone (เหลือ ${player.damage.length} ใบ)!`,
        'DAMAGE'
      );
      if (!hadFiveBeforeRemove && player.damage.length === 5) {
        maybeLogRuinedPinnacleAutoDiscount(nextState, playerId);
      }
      return nextState;
    }

    case 'TEST_MODE_DECK_TO_HAND': {
      if (!nextState.isTestMode) return state;
      const dkIdx = action.deckIndex;
      if (dkIdx < 0 || dkIdx >= player.deck.length) return state;
      const picked = player.deck.splice(dkIdx, 1)[0];
      player.hand.push(picked);
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `🧪 [Test Mode] นำ [${picked.name}] จาก Deck ขึ้นมือ!`,
        'SKILL'
      );
      return nextState;
    }

    case 'TEST_MODE_DECK_TO_TOP': {
      if (!nextState.isTestMode) return state;
      const dkIdx = action.deckIndex;
      if (dkIdx < 0 || dkIdx >= player.deck.length) return state;
      const picked = player.deck.splice(dkIdx, 1)[0];
      player.deck.unshift(picked);
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `🧪 [Test Mode] ย้าย [${picked.name}] มาไว้ใบบนสุดของ Deck!`,
        'SKILL'
      );
      return nextState;
    }

    case 'KETER_DIERIN_CONFIRM': {
      if (!nextState.pendingDierinDrop || nextState.pendingDierinDrop.playerId !== playerId) return state;
      const { singleClan } = nextState.pendingDierinDrop;
      if (!action.confirm) {
        nextState.pendingDierinDrop = null;
        return nextState;
      }
      if (player.soul.length < 1 || player.hand.length < 1) {
        nextState.pendingDierinDrop = null;
        return nextState;
      }
      if (playerId !== 'bot-player' && !costSelection) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'จ่าย COST: อัศวินแห่งการตัดแยก เดียลิน',
          'เลือกการ์ดใน Soul 1 ใบเพื่อจ่าย SB(1)',
          [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }],
          action,
          true
        );
        return nextState;
      }
      const { discardHandIndex, dropIndex } = action;
      if (
        discardHandIndex === undefined ||
        discardHandIndex < 0 ||
        discardHandIndex >= player.hand.length ||
        dropIndex === undefined ||
        dropIndex < 0 ||
        dropIndex >= player.drop.length
      ) {
        return state;
      }
      if (getCardSingleClan(player.drop[dropIndex]) !== singleClan) return state;
      const sbRes = applySoulBlast(player, 1, costSelection?.sbIndices);
      if (!sbRes) return state;
      const picked = player.drop.splice(dropIndex, 1)[0];
      const discarded = player.hand.splice(discardHandIndex, 1)[0];
      player.drop.push(discarded);
      player.hand.push(picked);
      emitHandReveal(nextState, playerId, [picked], 'DROP');
      nextState.pendingDierinDrop = null;
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล [AUTO] ของ [อัศวินแห่งการตัดแยก เดียลิน]: จ่าย [SB(1)] & ทิ้ง [${discarded.name}] ➔ นำ [${picked.name}] จาก Drop ขึ้นมือ!`,
        'SKILL'
      );
      return nextState;
    }

    case 'KETER_THESFALT_CONFIRM': {
      if (!nextState.pendingThesfaltLook || nextState.pendingThesfaltLook.playerId !== playerId) return state;
      if (!action.confirm) {
        nextState.pendingThesfaltLook = null;
        return nextState;
      }
      if (player.soul.length < 1) {
        nextState.pendingThesfaltLook = null;
        return nextState;
      }
      if (playerId !== 'bot-player' && !costSelection) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'จ่าย COST: อัศวินผู้นำทัพ เทสฟอลต์',
          'เลือกการ์ดใน Soul 1 ใบเพื่อจ่าย SB(1) แล้วดู 5 ใบบนสุด',
          [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }],
          action,
          true
        );
        return nextState;
      }
      const sbRes = applySoulBlast(player, 1, costSelection?.sbIndices);
      if (!sbRes) return state;
      const top5Count = Math.min(5, player.deck.length);
      const top5 = player.deck.splice(0, top5Count);
      const vgGrade = player.vanguard?.card.grade || 0;
      const idx = action.chosenTopIndex;
      if (idx !== undefined && idx >= 0 && idx < top5.length && top5[idx].grade <= vgGrade) {
        const picked = top5.splice(idx, 1)[0];
        if (picked.cardType === 'NORMAL_ORDER') {
          player.hand.push(picked);
          emitHandReveal(nextState, playerId, [picked], 'DECK');
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] ของ [อัศวินผู้นำทัพ เทสฟอลต์]: จ่าย [SB(1)] ดู ${top5Count} ใบบนสุด ➔ นำ [${picked.name}] ขึ้นมือ และสับกองการ์ด!`,
            'SKILL'
          );
        } else if (!picked.cardType.includes('ORDER') && picked.cardType !== 'CREST' && picked.cardType !== 'G_UNIT') {
          const tz =
            action.targetRcZone && action.targetRcZone !== 'VC'
              ? action.targetRcZone
              : (
                  ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]
                ).find((z) => !player.rearguards[z as keyof typeof player.rearguards]) || 'RC_FRONT_LEFT';
          overwriteRcByAbility(nextState, playerId, tz, {
            instanceId: `unit-thesfalt-${playerId}-${Date.now()}`,
            card: picked,
            zone: tz,
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
            placedThisTurn: true,
          });
          triggerRcCallByAbilitySkills(nextState, playerId, picked, tz, false);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] ของ [อัศวินผู้นำทัพ เทสฟอลต์]: จ่าย [SB(1)] ดู ${top5Count} ใบบนสุด ➔ คอล [${picked.name}] ลง ${tz.replace('RC_', '')} และสับกองการ์ด!`,
            'SKILL'
          );
        } else {
          top5.push(picked);
        }
      } else {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO] ของ [อัศวินผู้นำทัพ เทสฟอลต์]: จ่าย [SB(1)] ดู ${top5Count} ใบบนสุด ไม่เลือกการ์ด ➔ สับกองการ์ด!`,
          'SKILL'
        );
      }
      player.deck.push(...top5);
      shufflePlayerDeck(nextState, playerId);
      nextState.pendingThesfaltLook = null;
      return nextState;
    }

    case 'KETER_PRIMORDIAL_WISDOM_CONFIRM': {
      if (!nextState.pendingPrimordialWisdom || nextState.pendingPrimordialWisdom.playerId !== playerId) return state;
      const uniqueIndices = Array.from(new Set(action.chosenHandIndices || []))
        .filter((i) => i >= 0 && i < player.hand.length)
        .slice(0, 2);
      const vgGrade = player.vanguard?.card.grade || 0;
      const pickedList = uniqueIndices.map((idx) => ({ idx, card: player.hand[idx] }));
      const descIndices = [...uniqueIndices].sort((a, b) => b - a);
      descIndices.forEach((idx) => player.hand.splice(idx, 1));

      const logMsgs: string[] = [];
      pickedList.forEach(({ idx, card: pc }) => {
        const canCall = !pc.cardType.includes('ORDER') && pc.cardType !== 'CREST' && pc.cardType !== 'G_UNIT' && pc.grade <= vgGrade;
        if (canCall) {
          const requestedZone = action.targetRcZones?.[idx];
          const tz =
            requestedZone && requestedZone !== 'VC'
              ? requestedZone
              : (
                  ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_RIGHT', 'RC_BACK_CENTER'] as UnitZone[]
                ).find((z) => !player.rearguards[z as keyof typeof player.rearguards]) || 'RC_FRONT_LEFT';
          overwriteRcByAbility(nextState, playerId, tz, {
            instanceId: `unit-wisdom-${playerId}-${Date.now()}-${idx}`,
            card: pc,
            zone: tz,
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
            placedThisTurn: true,
          });
          triggerRcCallByAbilitySkills(nextState, playerId, pc, tz, false);
          logMsgs.push(`คอล [${pc.name}] ลง ${tz.replace('RC_', '')}`);
        } else {
          player.drop.push(pc);
          logMsgs.push(`ทิ้ง [${pc.name}]`);
        }
      });

      nextState.pendingPrimordialWisdom = null;
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `📜 ผลของ [ปฐมปัญญาแห่งการเปิดโลก]: ${logMsgs.join(', ') || 'ไม่มีการ์ดถูกเลือก'}!`,
        'SKILL'
      );
      return nextState;
    }

    case 'KETER_PAINKILLER_CONFIRM': {
      if (!nextState.pendingPainkillerBoost || nextState.pendingPainkillerBoost.playerId !== playerId) return state;
      const { boosterZone } = nextState.pendingPainkillerBoost;
      if (!action.confirm) {
        nextState.pendingPainkillerBoost = null;
        return nextState;
      }
      const booster = player.rearguards[boosterZone as keyof typeof player.rearguards];
      if (!booster || player.soul.length < 1) {
        nextState.pendingPainkillerBoost = null;
        return nextState;
      }
      if (playerId !== 'bot-player' && !costSelection) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'จ่าย COST: เพนคิลเลอร์•แองเจิล',
          'เลือกการ์ดใน Soul 1 ใบเพื่อจ่าย SB(1) แล้วรีไทร์ตนเองเพื่อจั่ว 1 ใบ',
          [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }],
          action,
          true
        );
        return nextState;
      }
      const sbRes = applySoulBlast(player, 1, costSelection?.sbIndices);
      if (!sbRes) return state;
      player.drop.push(booster.card);
      player.rearguards[boosterZone as keyof typeof player.rearguards] = null;
      triggerLeaveRcCyberDraw(nextState, playerId, booster);
      drawCardFromDeckToHand(nextState, playerId);
      nextState.pendingPainkillerBoost = null;
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล [AUTO][RC] ของ [${booster.card.name}]: จ่าย [SB(1), รีไทร์ตนเอง] ➔ จั่วการ์ด 1 ใบ!`,
        'SKILL'
      );
      triggerLuminosityRetire(nextState, playerId, booster);
      return nextState;
    }

    case 'KETER_TOLPAZ_CONFIRM': {
      if (!nextState.pendingTolpazResolve || nextState.pendingTolpazResolve.playerId !== playerId) return state;
      const { mode } = nextState.pendingTolpazResolve;
      if (!action.confirm) {
        nextState.pendingTolpazResolve = null;
        return nextState;
      }
      const soulIdxs = Array.from(new Set(action.soulIndices || [])).filter(
        (i) => i >= 0 && i < player.soul.length && player.soul[i].isOriginallyRideDeck
      );
      const dropIdxs = Array.from(new Set(action.dropIndices || [])).filter(
        (i) => i >= 0 && i < player.drop.length && player.drop[i].isOriginallyRideDeck
      );
      if (soulIdxs.length + dropIdxs.length !== 2) return state;
      const returnedNames: string[] = [];
      soulIdxs
        .sort((a, b) => b - a)
        .forEach((i) => {
          const c = player.soul.splice(i, 1)[0];
          player.rideDeck.push({ ...c, isFaceUp: true });
          returnedNames.push(c.name);
        });
      dropIdxs
        .sort((a, b) => b - a)
        .forEach((i) => {
          const c = player.drop.splice(i, 1)[0];
          player.rideDeck.push({ ...c, isFaceUp: true });
          returnedNames.push(c.name);
        });

      nextState.pendingTolpazResolve = null;

      if (mode === 'RC') {
        const top5Count = Math.min(5, player.deck.length);
        const top5 = player.deck.splice(0, top5Count);
        const vgGrade = player.vanguard?.card.grade || 0;
        const idx = action.chosenTopIndex;
        if (
          idx !== undefined &&
          idx >= 0 &&
          idx < top5.length &&
          !top5[idx].cardType.includes('ORDER') &&
          top5[idx].cardType !== 'CREST' &&
          top5[idx].cardType !== 'G_UNIT' &&
          top5[idx].grade <= vgGrade
        ) {
          const picked = top5.splice(idx, 1)[0];
          const tz =
            action.targetRcZone && action.targetRcZone !== 'VC'
              ? action.targetRcZone
              : (
                  ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]
                ).find((z) => !player.rearguards[z as keyof typeof player.rearguards]) || 'RC_FRONT_LEFT';
          const callRested = nextState.phase !== 'MAIN';
          overwriteRcByAbility(nextState, playerId, tz, {
            instanceId: `unit-tolpaz-${playerId}-${Date.now()}`,
            card: picked,
            zone: tz,
            isRested: callRested,
            tempPower: 0,
            tempCritical: 0,
            placedThisTurn: true,
          });
          triggerRcCallByAbilitySkills(nextState, playerId, picked, tz, false);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO][RC] ของ [สัตว์อัญมณีเหลือง ทอลพาส]: คืน [${returnedNames.join(', ')}] ➔ ดู 5 ใบบนสุด คอล [${picked.name}] ลง ${tz.replace('RC_', '')}${callRested ? ' (Rest)' : ''} และสับกอง!`,
            'SKILL'
          );
        } else {
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO][RC] ของ [สัตว์อัญมณีเหลือง ทอลพาส]: คืน [${returnedNames.join(', ')}] ➔ ไม่ได้คอลการ์ด สับกองการ์ด!`,
            'SKILL'
          );
        }
        player.deck.push(...top5);
        shufflePlayerDeck(nextState, playerId);
      } else if (nextState.currentAttack) {
        nextState.currentAttack.guardedAmount += 15000;
        nextState.currentAttack.totalDefenderPower += 15000;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🛡️ สกิล [AUTO][GC] ของ [สัตว์อัญมณีเหลือง ทอลพาส]: คืน [${returnedNames.join(', ')}] ➔ ได้รับ [Shield]+15,000!`,
          'SKILL'
        );
      }
      return nextState;
    }

    case 'KETER_MAPLE_DROP_CALL_CONFIRM': {
      if (!nextState.pendingMapleDropCall || nextState.pendingMapleDropCall.playerId !== playerId) return state;
      const { dropIndex } = nextState.pendingMapleDropCall;
      if (!action.confirm) {
        nextState.pendingMapleDropCall = null;
        return nextState;
      }
      if (dropIndex < 0 || dropIndex >= player.drop.length) {
        nextState.pendingMapleDropCall = null;
        return nextState;
      }
      const tz =
        action.targetRcZone && action.targetRcZone !== 'VC'
          ? action.targetRcZone
          : (
              ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_RIGHT', 'RC_BACK_CENTER'] as UnitZone[]
            ).find((z) => !player.rearguards[z as keyof typeof player.rearguards]) || 'RC_FRONT_LEFT';
      const mapleCard = player.drop.splice(dropIndex, 1)[0];
      overwriteRcByAbility(nextState, playerId, tz, {
        instanceId: `unit-maple-drop-${playerId}-${Date.now()}`,
        card: mapleCard,
        zone: tz,
        isRested: false,
        tempPower: 0,
        tempCritical: 0,
        placedThisTurn: true,
      });
      nextState.pendingMapleDropCall = null;
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล [AUTO][Drop] ของ [${mapleCard.name}]: คอลลง ${tz.replace('RC_', '')}!`,
        'SKILL'
      );
      return nextState;
    }

    case 'KETER_MAPLE_ATTACK_CONFIRM': {
      if (!nextState.pendingMapleAttack || nextState.pendingMapleAttack.playerId !== playerId) return state;
      const { attackerZone } = nextState.pendingMapleAttack;
      const sbIdxs = Array.from(new Set(action.soulIndices || []))
        .filter((i) => i >= 0 && i < player.soul.length)
        .sort((a, b) => b - a);
      if (sbIdxs.length === 0) {
        nextState.pendingMapleAttack = null;
        return nextState;
      }
      const gradeSum = sbIdxs.reduce((s, i) => s + player.soul[i].grade, 0);
      sbIdxs.forEach((i) => discardSoulBlastedCard(player, player.soul.splice(i, 1)[0]));
      let returnedName = '';
      if (action.returnSoulIndex !== undefined) {
        const matchIdx = player.soul.findIndex((c) => c.grade === gradeSum);
        const pickIdx =
          action.returnSoulIndex >= 0 &&
          action.returnSoulIndex < player.soul.length &&
          player.soul[action.returnSoulIndex].grade === gradeSum
            ? action.returnSoulIndex
            : matchIdx;
        if (pickIdx !== -1) {
          const picked = player.soul.splice(pickIdx, 1)[0];
          player.hand.push(picked);
          returnedName = picked.name;
        }
      }
      const mapleUnit = player.rearguards[attackerZone as keyof typeof player.rearguards];
      if (mapleUnit) {
        player.soul.push(mapleUnit.card);
        player.rearguards[attackerZone as keyof typeof player.rearguards] = null;
      }
      nextState.pendingMapleAttack = null;
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ <Glitter>-"เธเกรีย" ของ [${mapleUnit?.card.name || 'เมเปิล'}]: จ่าย SB รวมเกรด ${gradeSum}${returnedName ? ` ➔ นำ [${returnedName}] ขึ้นมือ` : ''} และนำเมเปิลเข้าโซล!`,
        'SKILL'
      );
      return nextState;
    }

    case 'KETER_PARILIS_GUARD_CONFIRM': {
      if (!nextState.pendingParilisGuard || nextState.pendingParilisGuard.playerId !== playerId) return state;
      const { parilisZone } = nextState.pendingParilisGuard;
      if (!action.confirm || !nextState.currentAttack) {
        nextState.pendingParilisGuard = null;
        return nextState;
      }
      const pUnit = player.rearguards[parilisZone as keyof typeof player.rearguards];
      if (pUnit) {
        addToPlayerBind(player, pUnit.card);
        player.rearguards[parilisZone as keyof typeof player.rearguards] = null;
        nextState.currentAttack.isProtectedBySentinel = true;
        nextState.currentAttack.sentinelCardName = pUnit.card.name;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🛡️ สกิล [AUTO][RC] ของ [${pUnit.card.name}]: ไบนด์ตนเอง ➔ ยูนิตของคุณจะไม่ถูกฮิทในการต่อสู้นี้!`,
          'SKILL'
        );
      }
      nextState.pendingParilisGuard = null;
      return nextState;
    }

    case 'KETER_CALIBRE_CONFIRM': {
      if (!nextState.pendingCalibreLook || nextState.pendingCalibreLook.playerId !== playerId) return state;
      if (!action.confirm) {
        nextState.pendingCalibreLook = null;
        return nextState;
      }
      if (!canPayCbWithDiscount(player, 1, 'OTHER') || player.soul.length < 1) {
        nextState.pendingCalibreLook = null;
        return nextState;
      }
      const needCb = getEffectiveCbCost(player, 1, 'OTHER');
      if (playerId !== 'bot-player' && !costSelection) {
        const calibreSteps: CostStep[] = [
          ...(needCb > 0 ? [{ kind: 'CB' as const, count: needCb, label: `Counter Blast (${needCb})` }] : []),
          { kind: 'SB' as const, count: 1, label: 'Soul Blast (1)' },
        ];
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'จ่าย COST: อัศวินแห่งการผ่าประกาย คัลเบร',
          needCb > 0
            ? 'เลือกการ์ดสำหรับจ่าย CB(1) และ SB(1) เพื่อดู 3 ใบบนสุด'
            : 'เลือกการ์ดใน Soul 1 ใบเพื่อจ่าย SB(1) เพื่อดู 3 ใบบนสุด',
          calibreSteps,
          action,
          true
        );
        return nextState;
      }
      if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
      const sbRes = applySoulBlast(player, 1, costSelection?.sbIndices);
      if (!sbRes) return state;
      const top3 = player.deck.splice(0, Math.min(3, player.deck.length));
      const idx = action.chosenTopIndex;
      if (idx !== undefined && idx >= 0 && idx < top3.length) {
        const picked = top3.splice(idx, 1)[0];
        if (!picked.cardType.includes('ORDER') && picked.cardType !== 'CREST' && picked.cardType !== 'G_UNIT' && picked.grade <= 2) {
          const tz =
            action.targetRcZone && action.targetRcZone !== 'VC'
              ? action.targetRcZone
              : (
                  ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]
                ).find((z) => !player.rearguards[z as keyof typeof player.rearguards]) || 'RC_FRONT_LEFT';
          overwriteRcByAbility(nextState, playerId, tz, {
            instanceId: `unit-calibre-${playerId}-${Date.now()}`,
            card: picked,
            zone: tz,
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
            placedThisTurn: true,
          });
          triggerRcCallByAbilitySkills(nextState, playerId, picked, tz, false);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] ของ [อัศวินแห่งการผ่าประกาย คัลเบร]: จ่าย [CB(1), SB(1)] ดู 3 ใบบนสุด ➔ คอล [${picked.name}] ลง ${tz.replace('RC_', '')} และสับกอง!`,
            'SKILL'
          );
        } else {
          player.hand.push(picked);
          emitHandReveal(nextState, playerId, [picked], 'DECK');
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] ของ [อัศวินแห่งการผ่าประกาย คัลเบร]: จ่าย [CB(1), SB(1)] ดู 3 ใบบนสุด ➔ นำ [${picked.name}] ขึ้นมือ และสับกอง!`,
            'SKILL'
          );
        }
      }
      player.deck.push(...top3);
      shufflePlayerDeck(nextState, playerId);
      nextState.pendingCalibreLook = null;
      return nextState;
    }

    case 'KETER_BLADE_FEATHER_CONFIRM': {
      if (!nextState.pendingBladeFeatherBoost || nextState.pendingBladeFeatherBoost.playerId !== playerId) return state;
      const { boosterZone } = nextState.pendingBladeFeatherBoost;
      if (!action.confirm) {
        nextState.pendingBladeFeatherBoost = null;
        return nextState;
      }
      const booster = player.rearguards[boosterZone as keyof typeof player.rearguards];
      if (booster) {
        player.soul.push(booster.card);
        player.rearguards[boosterZone as keyof typeof player.rearguards] = null;
        triggerLeaveRcCyberDraw(nextState, playerId, booster);
        const tz = action.targetUnitZone || 'VC';
        const target = tz === 'VC' ? player.vanguard : player.rearguards[tz as keyof typeof player.rearguards];
        if (target) {
          target.tempPower += 2000;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO][RC] ของ [${booster.card.name}]: นำตนเองเข้าสู่โซล ➔ มอบ [Power]+2,000 ให้ [${target.card.name}] จนจบเทิร์น!`,
            'SKILL'
          );
        }
      }
      nextState.pendingBladeFeatherBoost = null;
      return nextState;
    }

    case 'KETER_LUARD_G2_RODE_CONFIRM': {
      if (!nextState.pendingLuardG2Rode || nextState.pendingLuardG2Rode.playerId !== playerId) return state;
      if (!action.confirm) {
        nextState.pendingLuardG2Rode = null;
        return nextState;
      }
      if (player.soul.length < 1) {
        nextState.pendingLuardG2Rode = null;
        return nextState;
      }
      if (playerId !== 'bot-player' && !costSelection) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'จ่าย COST: แดรกวิซาร์ด, เลียร์•ฟาล',
          'เลือกการ์ดใน Soul 1 ใบเพื่อจ่าย SB(1) แล้วจั่วการ์ด 1 ใบ',
          [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }],
          action,
          true
        );
        return nextState;
      }
      const sbRes = applySoulBlast(player, 1, costSelection?.sbIndices);
      if (!sbRes) return state;
      drawCardFromDeckToHand(nextState, playerId);
      nextState.pendingLuardG2Rode = null;
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล [AUTO] ของ [แดรกวิซาร์ด, เลียร์•ฟาล]: จ่าย [SB(1)] ➔ จั่วการ์ด 1 ใบ!`,
        'SKILL'
      );
      return nextState;
    }

    case 'KETER_LUARD_G2_DROP_CALL_CONFIRM': {
      if (!nextState.pendingLuardG2DropCall || nextState.pendingLuardG2DropCall.playerId !== playerId) return state;
      const { dropIndex } = nextState.pendingLuardG2DropCall;
      if (!action.confirm || player.hand.length < 1 || dropIndex < 0 || dropIndex >= player.drop.length) {
        nextState.pendingLuardG2DropCall = null;
        return nextState;
      }
      const dIdx = action.discardHandIndex;
      if (dIdx === undefined || dIdx < 0 || dIdx >= player.hand.length) return state;
      const discarded = player.hand.splice(dIdx, 1)[0];
      player.drop.push(discarded);
      const lia = player.drop.splice(dropIndex, 1)[0];
      const tz =
        action.targetRcZone && action.targetRcZone !== 'VC'
          ? action.targetRcZone
          : (
              ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_RIGHT', 'RC_BACK_CENTER'] as UnitZone[]
            ).find((z) => !player.rearguards[z as keyof typeof player.rearguards]) || 'RC_FRONT_LEFT';
      overwriteRcByAbility(nextState, playerId, tz, {
        instanceId: `unit-liafall-drop-${playerId}-${Date.now()}`,
        card: lia,
        zone: tz,
        isRested: false,
        tempPower: 0,
        tempCritical: 0,
        placedThisTurn: true,
      });
      nextState.pendingLuardG2DropCall = null;
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล [AUTO][Drop] ริชวล 3 ของ [${lia.name}]: ทิ้ง [${discarded.name}] ➔ คอลลง ${tz.replace('RC_', '')}!`,
        'SKILL'
      );
      triggerRcCallByAbilitySkills(nextState, playerId, lia, tz, true);
      return nextState;
    }

    case 'KETER_LUARD_FREE_STRIDE_CONFIRM': {
      const isBotDirectFreeStride =
        playerId === 'bot-player' &&
        nextState.activePlayerId === playerId &&
        nextState.phase === 'RIDE' &&
        !player.freeStrideThisTurn &&
        !!player.vanguard &&
        player.vanguard.card.grade === 3 &&
        (player.vanguard.card.id.startsWith('keter-luard-g3') || player.vanguard.card.name === 'แดรกฮาร์ต, ลูอาร์ด') &&
        hasRitual(player, 3) &&
        (opponent?.vanguard?.card.grade ?? 0) >= 3 &&
        (player.gZone?.some((c) => !c.isFaceUp) ?? false);
      if (
        (!nextState.pendingLuardFreeStride || nextState.pendingLuardFreeStride.playerId !== playerId) &&
        !isBotDirectFreeStride
      ) {
        return state;
      }
      if (!action.confirm) {
        nextState.pendingLuardFreeStride = null;
        return nextState;
      }
      const uniqDropIdxs = Array.from(new Set(action.dropIndices || [])).filter(
        (i) => i >= 0 && i < player.drop.length && player.drop[i].cardType === 'NORMAL_UNIT'
      );
      if (uniqDropIdxs.length !== 2) return state;
      const returnedNames: string[] = [];
      uniqDropIdxs
        .sort((a, b) => b - a)
        .forEach((i) => {
          const c = player.drop.splice(i, 1)[0];
          putCardOnDeckBottom(player, c, nextState, playerId);
          returnedNames.push(c.name);
        });
      player.freeStrideThisTurn = true;
      nextState.pendingLuardFreeStride = null;
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล [AUTO][VC] ริชวล 3 ของ [แดรกฮาร์ต, ลูอาร์ด]: นำนอมอลยูนิต 2 ใบ [${returnedNames.join(', ')}] วางใต้กองการ์ด ➔ เทิร์นนี้สามารถ [STRIDE] ฟรี!`,
        'SKILL'
      );
      return nextState;
    }

    case 'KETER_LUARD_ON_STRIDE_CONFIRM': {
      if (!nextState.pendingLuardOnStride || nextState.pendingLuardOnStride.playerId !== playerId) return state;
      if (!action.confirm) {
        nextState.pendingLuardOnStride = null;
      } else {
        const retZone = action.retireRcZone;
        if (!retZone || retZone === 'VC' || !player.rearguards[retZone as keyof typeof player.rearguards]) return state;
        if (!canPayCbWithDiscount(player, 1, 'HEART')) {
          nextState.pendingLuardOnStride = null;
        } else {
          const needCb = getEffectiveCbCost(player, 1, 'HEART');
          if (playerId !== 'bot-player' && needCb > 0 && !costSelection) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              'จ่าย COST: แดรกฮาร์ต, ลูอาร์ด (On Stride)',
              'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย CB(1) แล้วค้นหาการ์ดเกรด <=1 คอลจากกอง',
              [{ kind: 'CB', count: needCb, label: `Counter Blast (${needCb})` }],
              action,
              true
            );
            return nextState;
          }
          if (!payCbWithDiscount(player, 1, 'HEART', costSelection?.cbIndices)) return state;
          const retUnit = player.rearguards[retZone as keyof typeof player.rearguards]!;
          player.drop.push(retUnit.card);
          if (retUnit.originalDressUnits) player.drop.push(...retUnit.originalDressUnits);
          else if (retUnit.originalDressUnit) player.drop.push(retUnit.originalDressUnit);
          player.rearguards[retZone as keyof typeof player.rearguards] = null;

          const pickedIdxs = Array.from(new Set(action.chosenDeckIndices || []))
            .filter(
              (i) =>
                i >= 0 &&
                i < player.deck.length &&
                !player.deck[i].cardType.includes('ORDER') &&
                player.deck[i].cardType !== 'CREST' &&
                player.deck[i].cardType !== 'G_UNIT' &&
                player.deck[i].grade <= 1
            )
            .slice(0, 2);
          const chosenCards = pickedIdxs.map((idx, pos) => ({
            card: player.deck[idx],
            zone: action.targetRcZones?.[pos],
          }));
          pickedIdxs
            .sort((a, b) => b - a)
            .forEach((i) => {
              player.deck.splice(i, 1);
            });
          const calledNames: string[] = [];
          chosenCards.forEach(({ card: cc, zone }) => {
            const tz =
              zone && zone !== 'VC'
                ? zone
                : (
                    ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]
                  ).find((z) => !player.rearguards[z as keyof typeof player.rearguards]) || 'RC_FRONT_LEFT';
            overwriteRcByAbility(nextState, playerId, tz, {
              instanceId: `unit-luard-stride-${playerId}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              card: cc,
              zone: tz,
              isRested: false,
              tempPower: 0,
              tempCritical: 0,
              placedThisTurn: true,
            });
            triggerRcCallByAbilitySkills(nextState, playerId, cc, tz, true);
            calledNames.push(`${cc.name} (${tz.replace('RC_', '')})`);
          });
          shufflePlayerDeck(nextState, playerId);
          nextState.pendingLuardOnStride = null;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO][VC] ของ [แดรกฮาร์ต, ลูอาร์ด]: จ่าย [CB(1), รีไทร์ ${retUnit.card.name}] ➔ คอล [${calledNames.join(', ') || 'ไม่เลือก'}] และสับกองการ์ด!`,
            'SKILL'
          );
          triggerLuminosityRetire(nextState, playerId, retUnit);
        }
      }

      nextState.pendingLuardOnStride = null;
      return nextState;
    }

    case 'KETER_DRAGDRIVER_CONFIRM': {
      if (!nextState.pendingDragdriverAttack || nextState.pendingDragdriverAttack.playerId !== playerId) return state;
      if (!action.confirm) {
        nextState.pendingDragdriverAttack = null;
        return nextState;
      }
      const gIdx = action.flipGZoneIndex;
      if (
        gIdx === undefined ||
        gIdx < 0 ||
        gIdx >= (player.gZone?.length || 0) ||
        player.gZone![gIdx].isFaceUp ||
        !canPayCbWithDiscount(player, 1, 'VANGUARD')
      ) {
        return state;
      }
      const needCb = getEffectiveCbCost(player, 1, 'VANGUARD');
      if (playerId !== 'bot-player' && needCb > 0 && !costSelection) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'จ่าย COST: แดรกไดรเวอร์, ลูอาร์ด',
          'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย CB(1) แล้วหงาย G โซนและคอลยูนิตริชวลจากกอง',
          [{ kind: 'CB', count: needCb, label: `Counter Blast (${needCb})` }],
          action,
          true
        );
        return nextState;
      }
      if (!payCbWithDiscount(player, 1, 'VANGUARD', costSelection?.cbIndices)) return state;
      player.gZone![gIdx].isFaceUp = true;
      player.dragdriverUsedThisTurn = true;
      const dIdx = action.chosenDeckIndex;
      if (
        dIdx !== undefined &&
        dIdx >= 0 &&
        dIdx < player.deck.length &&
        hasRitualAbility(player.deck[dIdx]) &&
        !player.deck[dIdx].cardType.includes('ORDER') &&
        player.deck[dIdx].cardType !== 'G_UNIT'
      ) {
        const picked = player.deck.splice(dIdx, 1)[0];
        const tz =
          action.targetRcZone && action.targetRcZone !== 'VC'
            ? action.targetRcZone
            : (
                ['RC_FRONT_RIGHT', 'RC_FRONT_LEFT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]
              ).find((z) => !player.rearguards[z as keyof typeof player.rearguards]) || 'RC_FRONT_RIGHT';
        overwriteRcByAbility(nextState, playerId, tz, {
          instanceId: `unit-dragdriver-${playerId}-${Date.now()}`,
          card: picked,
          zone: tz,
          isRested: false,
          tempPower: 0,
          tempCritical: 0,
          placedThisTurn: true,
        });
        triggerRcCallByAbilitySkills(nextState, playerId, picked, tz, true);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `⚡ สกิล [AUTO][VC] ริชวล 3 ของ [แดรกไดรเวอร์, ลูอาร์ด]: จ่าย [CB(1), หงาย ${player.gZone![gIdx].name}] ➔ คอล [${picked.name}] ลง ${tz.replace('RC_', '')} และสับกองการ์ด!`,
          'SKILL'
        );
      } else {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `⚡ สกิล [AUTO][VC] ริชวล 3 ของ [แดรกไดรเวอร์, ลูอาร์ด]: จ่าย [CB(1), หงาย ${player.gZone![gIdx].name}] ไม่เลือกคอลการ์ด สับกองการ์ด!`,
          'SKILL'
        );
      }
      shufflePlayerDeck(nextState, playerId);
      nextState.pendingDragdriverAttack = null;
      return nextState;
    }

    case 'KETER_DRAGSTRIDER_CONFIRM': {
      if (!nextState.pendingDragstriderAttack || nextState.pendingDragstriderAttack.playerId !== playerId) return state;
      if (!action.confirm) {
        nextState.pendingDragstriderAttack = null;
        return nextState;
      }
      const rZones = Array.from(new Set(action.retireRcZones || [])).filter(
        (z) => z !== 'VC' && Boolean(player.rearguards[z as keyof typeof player.rearguards])
      );
      const dIdx = action.discardHandIndex;
      if (
        rZones.length !== 2 ||
        dIdx === undefined ||
        dIdx < 0 ||
        dIdx >= player.hand.length ||
        player.hand[dIdx].grade !== 3 ||
        !isLuardName(player.hand[dIdx])
      ) {
        return state;
      }
      const retiredUnits: FieldUnit[] = [];
      rZones.forEach((z) => {
        const u = player.rearguards[z as keyof typeof player.rearguards]!;
        retiredUnits.push(u);
        player.drop.push(u.card);
        if (u.originalDressUnits) player.drop.push(...u.originalDressUnits);
        else if (u.originalDressUnit) player.drop.push(u.originalDressUnit);
        player.rearguards[z as keyof typeof player.rearguards] = null;
      });
      const discarded = player.hand.splice(dIdx, 1)[0];
      player.drop.push(discarded);
      if (nextState.currentAttack) {
        nextState.currentAttack.driveCount += 1;
        nextState.currentAttack.remainingDrives += 1;
        nextState.currentAttack.guardBlockMinGrade = 1;
        nextState.currentAttack.dragstriderCostPaid = true;
      }
      nextState.pendingDragstriderAttack = null;
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `🔥 สกิลต่อเนื่อง [แดรกสไตรเดอร์, ลูอาร์ด]: รีไทร์ [${retiredUnits.map((u) => u.card.name).join(', ')}] + ทิ้ง [${discarded.name}] ➔ [Drive]+1 และคู่แข่งห้ามคอลเกรด 1 ขึ้นไปจากมือลง (GC)!`,
        'SKILL'
      );
      retiredUnits.forEach((u) => {
        triggerLuminosityRetire(nextState, playerId, u);
      });
      return nextState;
    }

    case 'KETER_LUMINOSITY_CONFIRM': {
      if (!nextState.pendingLuminosityRetire || nextState.pendingLuminosityRetire.playerId !== playerId) return state;
      const { cardName, fromEndTurn } = nextState.pendingLuminosityRetire;
      nextState.pendingLuminosityRetire = null;
      startSoulChargeSequence(nextState, playerId, action.scConfirm ? 1 : 0, 'LUMINOSITY_SC', {
        cardName,
        fromEndTurn,
      });
      return nextState;
    }

    case 'KETER_SEMIAS_PLACE_CONFIRM': {
      if (!nextState.pendingSemiasPlace || nextState.pendingSemiasPlace.playerId !== playerId) return state;
      nextState.pendingSemiasPlace = null;
      const top2 = player.deck.splice(0, Math.min(2, player.deck.length));
      const idx = action.chosenTopIndex;
      if (
        idx !== undefined &&
        idx >= 0 &&
        idx < top2.length &&
        !top2[idx].cardType.includes('ORDER') &&
        top2[idx].cardType !== 'CREST' &&
        top2[idx].cardType !== 'G_UNIT' &&
        top2[idx].grade <= (player.vanguard?.card.grade || 0)
      ) {
        const picked = top2.splice(idx, 1)[0];
        const tz =
          action.targetRcZone && action.targetRcZone !== 'VC'
            ? action.targetRcZone
            : (
                ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_RIGHT', 'RC_BACK_CENTER'] as UnitZone[]
              ).find((z) => !player.rearguards[z as keyof typeof player.rearguards]) || 'RC_FRONT_LEFT';
        overwriteRcByAbility(nextState, playerId, tz, {
          instanceId: `unit-semias-${playerId}-${Date.now()}`,
          card: picked,
          zone: tz,
          isRested: false,
          tempPower: 0,
          tempCritical: 0,
          placedThisTurn: true,
          retireEndOfTurn: true,
        });
        triggerRcCallByAbilitySkills(nextState, playerId, picked, tz, false);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO][GB1] ของ [แดรกวิซาร์ด, เซมิอัส]: ดู 2 ใบบนสุด คอล [${picked.name}] ลง ${tz.replace('RC_', '')} (รีไทร์จบเทิร์น) และที่เหลือวางใต้กอง!`,
          'SKILL'
        );
      } else {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO][GB1] ของ [แดรกวิซาร์ด, เซมิอัส]: ดู 2 ใบบนสุด ไม่เลือกคอล นำการ์ดทั้งหมดวางใต้กอง!`,
          'SKILL'
        );
      }
      top2.forEach((c) => putCardOnDeckBottom(player, c, nextState, playerId));
      return nextState;
    }

    case 'KETER_ABYSSAL_OWL_ACT_PROMPT': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      const hIdx = action.handIndex;
      if (hIdx < 0 || hIdx >= player.hand.length) return state;
      const card = player.hand[hIdx];
      if (!card.id.startsWith('keter-abyssal-owl') && card.name !== 'อบิซัล•โอล') return state;
      if (!hasLuardCrest(player)) return state;
      nextState.pendingAbyssalOwlAct = { playerId, handIndex: hIdx };
      return nextState;
    }

    case 'KETER_ABYSSAL_OWL_ACT_CONFIRM': {
      if (!nextState.pendingAbyssalOwlAct || nextState.pendingAbyssalOwlAct.playerId !== playerId) return state;
      const { handIndex } = nextState.pendingAbyssalOwlAct;
      if (!action.source || action.index === undefined) {
        nextState.pendingAbyssalOwlAct = null;
        return nextState;
      }
      if (handIndex < 0 || handIndex >= player.hand.length) {
        nextState.pendingAbyssalOwlAct = null;
        return nextState;
      }
      const srcArr = action.source === 'DECK' ? player.deck : player.drop;
      if (action.index < 0 || action.index >= srcArr.length) return state;
      const targetCard = srcArr[action.index];
      if (targetCard.grade !== 3 || !isLuardName(targetCard)) return state;

      const owlCard = player.hand.splice(handIndex, 1)[0];
      player.drop.push(owlCard);
      const picked = srcArr.splice(action.index, 1)[0];
      player.hand.push(picked);
      emitHandReveal(nextState, playerId, [picked], action.source === 'DECK' ? 'DECK' : 'DROP');
      if (action.source === 'DECK') {
        shufflePlayerDeck(nextState, playerId);
      }
      nextState.pendingAbyssalOwlAct = null;
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล [ACT][Hand] ของ [${owlCard.name}]: ทิ้งตนเอง ➔ นำ [${picked.name}] จาก${action.source === 'DECK' ? 'กองการ์ด' : 'ดรอปโซน'}ขึ้นมือ${action.source === 'DECK' ? ' และสับกองการ์ด' : ''}!`,
        'SKILL'
      );
      return nextState;
    }

    case 'KETER_ABYSSAL_OWL_EOT_CONFIRM': {
      if (!nextState.pendingAbyssalOwlEot || nextState.pendingAbyssalOwlEot.playerId !== playerId) return state;
      if (action.confirm) {
        const dropIdxs = Array.from(new Set(action.dropIndices || [])).filter(
          (i) => i >= 0 && i < player.drop.length && (player.drop[i].id.startsWith('keter-abyssal-owl') || player.drop[i].name === 'อบิซัล•โอล')
        );
        if (dropIdxs.length !== 2) return state;
        const hasFaceDownDmg = player.damage.some((d) => !d.isFaceUp);
        let ccIdx = action.ccIndex;
        if (hasFaceDownDmg) {
          if (playerId !== 'bot-player') {
            if (ccIdx === undefined || ccIdx < 0 || ccIdx >= player.damage.length || player.damage[ccIdx].isFaceUp) {
              return state;
            }
          } else if (ccIdx === undefined || ccIdx < 0 || ccIdx >= player.damage.length || player.damage[ccIdx].isFaceUp) {
            ccIdx = player.damage.findIndex((d) => !d.isFaceUp);
          }
          dropIdxs
            .sort((a, b) => b - a)
            .forEach((i) => {
              addToPlayerBind(player, player.drop.splice(i, 1)[0]);
            });
          if (ccIdx !== undefined && ccIdx !== -1) {
            player.damage[ccIdx].isFaceUp = true;
          }
        } else {
          dropIdxs
            .sort((a, b) => b - a)
            .forEach((i) => {
              addToPlayerBind(player, player.drop.splice(i, 1)[0]);
            });
        }
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO][Drop] ริชวล 3 ของ [อบิซัล•โอล]: ไบนด์ "อบิซัล•โอล" 2 ใบจากดรอป ➔ [C-Charge(1)]!`,
          'SKILL'
        );
      }
      nextState.pendingAbyssalOwlEot = null;
      if (!nextState.pendingEotContinuationPlayerId) {
        proceedAfterHeoswarogEndTurn(nextState, playerId);
      }
      return nextState;
    }

    case 'KETER_MORFESSA_CONFIRM': {
      if (!nextState.pendingMorfessaAttack || nextState.pendingMorfessaAttack.playerId !== playerId) return state;
      if (!action.confirm) {
        nextState.pendingMorfessaAttack = null;
        return nextState;
      }
      if (!canPayCbWithDiscount(player, 1, 'OTHER')) {
        nextState.pendingMorfessaAttack = null;
        return nextState;
      }
      const needCb = getEffectiveCbCost(player, 1, 'OTHER');
      if (playerId !== 'bot-player' && needCb > 0 && !costSelection) {
        nextState.pendingCostPrompt = buildCostPrompt(
          playerId,
          'จ่าย COST: แดรกวิซาร์ด, โมลเฟสซ่า',
          'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย CB(1) แล้วคอลยูนิตริชวลจากกอง',
          [{ kind: 'CB', count: needCb, label: `Counter Blast (${needCb})` }],
          action,
          true
        );
        return nextState;
      }
      if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
      const dIdx = action.chosenDeckIndex;
      if (
        dIdx !== undefined &&
        dIdx >= 0 &&
        dIdx < player.deck.length &&
        hasRitualAbility(player.deck[dIdx]) &&
        player.deck[dIdx].name !== 'แดรกวิซาร์ด, โมลเฟสซ่า' &&
        !player.deck[dIdx].cardType.includes('ORDER') &&
        player.deck[dIdx].cardType !== 'G_UNIT'
      ) {
        const picked = player.deck.splice(dIdx, 1)[0];
        const tz =
          action.targetRcZone && action.targetRcZone !== 'VC'
            ? action.targetRcZone
            : (
                ['RC_FRONT_RIGHT', 'RC_FRONT_LEFT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]
              ).find((z) => !player.rearguards[z as keyof typeof player.rearguards]) || 'RC_FRONT_RIGHT';
        overwriteRcByAbility(nextState, playerId, tz, {
          instanceId: `unit-morfessa-${playerId}-${Date.now()}`,
          card: picked,
          zone: tz,
          isRested: false,
          tempPower: 0,
          tempCritical: 0,
          placedThisTurn: true,
        });
        triggerRcCallByAbilitySkills(nextState, playerId, picked, tz, false);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO][RC] ของ [แดรกวิซาร์ด, โมลเฟสซ่า]: จ่าย [CB(1)] ค้นหา [${picked.name}] จากกอง คอลลง ${tz.replace('RC_', '')} และสับกองการ์ด!`,
          'SKILL'
        );
      } else {
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `✦ สกิล [AUTO][RC] ของ [แดรกวิซาร์ด, โมลเฟสซ่า]: จ่าย [CB(1)] ไม่เลือกคอลการ์ด สับกองการ์ด!`,
          'SKILL'
        );
      }
      shufflePlayerDeck(nextState, playerId);
      nextState.pendingMorfessaAttack = null;
      return nextState;
    }

    case 'KETER_LUARD_CREST_EOT_CONFIRM': {
      if (!nextState.pendingLuardCrestEot || nextState.pendingLuardCrestEot.playerId !== playerId) return state;
      const dIdx = action.dropIndex;
      if (dIdx !== undefined) {
        if (dIdx < 0 || dIdx >= player.drop.length || player.drop[dIdx].triggerType !== 'CRITICAL') {
          return state;
        }
        const picked = player.drop.splice(dIdx, 1)[0];
        putCardOnDeckBottom(player, picked, nextState, playerId);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `⚜️ เครสต์ [แดรกฮาร์ต, ลูอาร์ด] AUTO: สไตรด์ฟรีในเทิร์นนี้ ➔ นำ Critical ทริกเกอร์ [${picked.name}] จากดรอปวางไว้ใต้กองการ์ด!`,
          'SKILL'
        );
      }
      player.luardCrestEotUsedThisTurn = true;
      nextState.pendingLuardCrestEot = null;
      if (!nextState.pendingEotContinuationPlayerId) {
        proceedAfterHeoswarogEndTurn(nextState, playerId);
      }
      return nextState;
    }

    case 'VALNOUT_HAND_CALL_CONFIRM': {
      if (!nextState.pendingValnoutHandCall || nextState.pendingValnoutHandCall.playerId !== playerId) {
        return state;
      }

      if (action.cancel || action.handIndex === undefined) {
        nextState.pendingValnoutHandCall = null;
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          '✦ สกิล [ราชาภูตแห่งการระเบิดปะทุ วอลเนาท์]: เลือกไม่คอลการ์ดจากมือเพิ่ม (จั่วการ์ดอย่างเดียว)',
          'SKILL'
        );
        return nextState;
      }

      const hIdx = action.handIndex;
      if (hIdx < 0 || hIdx >= player.hand.length) return state;

      const candidate = player.hand[hIdx];
      const vgGradeVal = player.vanguard?.card.grade ?? 0;
      const isCallableUnit =
        !candidate.cardType.includes('ORDER') &&
        candidate.cardType !== 'CREST' &&
        candidate.cardType !== 'G_UNIT' &&
        candidate.grade <= vgGradeVal;
      if (!isCallableUnit) return state;

      const fallbackEmptyZone =
        (
          [
            'RC_FRONT_LEFT',
            'RC_FRONT_RIGHT',
            'RC_BACK_LEFT',
            'RC_BACK_CENTER',
            'RC_BACK_RIGHT',
          ] as UnitZone[]
        ).find((z) => !player.rearguards[z as keyof typeof player.rearguards]) || 'RC_FRONT_LEFT';

      const targetRcZone: UnitZone =
        action.targetRcZone && action.targetRcZone !== 'VC'
          ? action.targetRcZone
          : fallbackEmptyZone;

      const called = player.hand.splice(hIdx, 1)[0];
      overwriteRcByAbility(nextState, playerId, targetRcZone, {
        instanceId: `unit-valnout-${playerId}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        card: called,
        zone: targetRcZone,
        isRested: false,
        tempPower: 0,
        tempCritical: 0,
        placedThisTurn: true,
      });
      triggerRcCallByAbilitySkills(nextState, playerId, called, targetRcZone, false);
      nextState.pendingValnoutHandCall = null;
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ สกิล [ราชาภูตแห่งการระเบิดปะทุ วอลเนาท์]: คอล [${called.name}] (G${called.grade}) จากมือลงช่อง ${targetRcZone.replace('RC_', '')}!`,
        'CALL'
      );
      return nextState;
    }

    case 'SELECT_SIMULTANEOUS_SKILL': {
      if (hasAnyIndividualSkillPrompt(nextState)) return state;
      const queue = nextState.pendingSimultaneousSkills || [];
      const idx = queue.findIndex((s) => s.id === action.skillId && s.playerId === playerId);
      if (idx === -1) return state;
      const entry = queue[idx];
      const readiness = evaluateSimultaneousSkillReadiness(nextState, entry);
      if (!readiness.canActivate) return state;
      queue.splice(idx, 1);
      activateSimultaneousSkillEntry(nextState, entry);
      return nextState;
    }

    case 'SKIP_SIMULTANEOUS_SKILL': {
      const queue = nextState.pendingSimultaneousSkills || [];
      const idx = queue.findIndex((s) => s.id === action.skillId && s.playerId === playerId);
      if (idx === -1) return state;
      if (
        (queue[idx].kind === 'DS_SCHWART_SPARDA_RIDE' || queue[idx].isMandatory) &&
        evaluateSimultaneousSkillReadiness(nextState, queue[idx]).canActivate
      ) {
        return state;
      }
      const [entry] = queue.splice(idx, 1);
      if (entry.kind === 'LUARD_CREST_EOT') {
        player.luardCrestEotUsedThisTurn = true;
      }
      if (entry.kind === 'CYBER_END_CREST_RECYCLE') {
        player.cyberEndCrestRecycleUsedThisTurn = true;
      }
      nextState.logs = logEvent(
        nextState.logs,
        playerId,
        player.name,
        `✦ เลือกข้ามสกิล [${entry.card.name}]`,
        'SKILL'
      );
      return nextState;
    }

    case 'DS_ACT_PROMPT': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      if (hasAnyIndividualSkillPrompt(nextState)) return state;
      const { kind, zone } = action;
      const unit = zone === 'VC' ? player.vanguard : player.rearguards[zone as keyof typeof player.rearguards];
      if (!unit) return state;

      if (kind === 'SCHWART_SPARDA_ACT') {
        if (
          zone === 'VC' ||
          player.schwartSpardaActUsedThisTurn ||
          (opponent?.vanguard?.card.grade || 0) < 3 ||
          !player.soul.some((c) => isTriggerCard(c))
        ) {
          return state;
        }
        nextState.pendingDarkStatesSkill = { playerId, kind, zone, sourceZone: zone, card: unit.card };
        return nextState;
      }

      if (kind === 'TURAN_DYNA_ACT') {
        if (
          zone === 'VC' ||
          player.turanDynaActUsedThisTurn ||
          !player.vanguard ||
          !isAlmajestarName(player.vanguard.card) ||
          !canPayCbWithDiscount(player, 1, 'OTHER') ||
          player.drop.filter((c) => isTriggerCard(c)).length < 2
        ) {
          return state;
        }
        nextState.pendingDarkStatesSkill = { playerId, kind, zone, sourceZone: zone, card: unit.card };
        return nextState;
      }

      if (kind === 'DEMON_SHERIDDER_ACT') {
        if (
          zone === 'VC' ||
          player.demonSheridderActUsedThisTurn ||
          (player.vanguard?.card.grade || 0) < 3 ||
          player.soul.length < 2
        ) {
          return state;
        }
        nextState.pendingDarkStatesSkill = { playerId, kind, zone, sourceZone: zone, card: unit.card };
        return nextState;
      }

      if (kind === 'CLEAN_SWEEP_ACT') {
        if (
          zone === 'VC' ||
          player.cleanSweepActUsedThisTurn ||
          !player.personaRideUsedThisTurn ||
          !canPayCbWithDiscount(player, 1, 'OTHER')
        ) {
          return state;
        }
        nextState.pendingDarkStatesSkill = { playerId, kind, zone, sourceZone: zone, card: unit.card };
        return nextState;
      }

      if (kind === 'BICO_MASQUES_ACT') {
        if (
          zone !== 'VC' ||
          player.bicoMasquesActUsedThisTurn ||
          !isBicoMasquesCard(unit.card)
        ) {
          return state;
        }
        const hasOtherAstroea =
          player.hand.some((c) => isAstroeaName(c) && c.name !== unit.card.name) ||
          player.soul.some((c) => isAstroeaName(c) && c.name !== unit.card.name) ||
          player.drop.some((c) => isAstroeaName(c) && c.name !== unit.card.name);
        if (!hasOtherAstroea) return state;
        nextState.pendingDarkStatesSkill = { playerId, kind, zone, sourceZone: zone, card: unit.card };
        return nextState;
      }

      return state;
    }

    case 'DS_MASK_DROP_ACT_PROMPT': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      if (hasAnyIndividualSkillPrompt(nextState)) return state;
      if (!canActivateMaskFromDrop(player)) return state;
      const maskCard = player.drop.find((c) => isMaskOfHydragrum(c));
      nextState.pendingDarkStatesSkill = {
        playerId,
        kind: 'MASK_HYDRAGRUM_DROP_ACT',
        card: maskCard,
      };
      return nextState;
    }

    case 'DS_SKILL_CONFIRM': {
      const pending = nextState.pendingDarkStatesSkill;
      if (!pending || pending.playerId !== playerId) return state;
      const pZone = pending.zone || pending.sourceZone;

      switch (pending.kind) {
        case 'SCHWART_SPARDA_RIDE': {
          nextState.pendingDarkStatesSkill = null;
          startSoulChargeSequence(nextState, playerId, 2, 'SCHWART_SPARDA_RIDE');
          return nextState;
        }

        case 'TURAN_DYNA_RIDE': {
          const turanIdx = player.soul.findIndex((c) => c.id.startsWith('ds-astroea-g2') || c.name.includes('ทูรัน=ไดน่า'));
          if (turanIdx !== -1 && action.targetRcZone && action.targetRcZone !== 'VC') {
            const turan = player.soul.splice(turanIdx, 1)[0];
            overwriteRcByAbility(nextState, playerId, action.targetRcZone, {
              instanceId: `unit-turan-${playerId}-${Date.now()}`,
              card: turan,
              zone: action.targetRcZone,
              isRested: false,
              tempPower: 0,
              tempCritical: 0,
              placedThisTurn: true,
            });
            triggerRcCallByAbilitySkills(nextState, playerId, turan, action.targetRcZone, false);
          }
          const schwartIdx = player.soul.findIndex((c) => c.id.startsWith('ds-astroea-g1') || c.name.includes('ชวาร์ต=สปาร์ด้า'));
          if (schwartIdx !== -1 && action.targetRcZone2 && action.targetRcZone2 !== 'VC' && action.targetRcZone2 !== action.targetRcZone) {
            const schwart = player.soul.splice(schwartIdx, 1)[0];
            overwriteRcByAbility(nextState, playerId, action.targetRcZone2, {
              instanceId: `unit-schwart-${playerId}-${Date.now() + 1}`,
              card: schwart,
              zone: action.targetRcZone2,
              isRested: false,
              tempPower: 0,
              tempCritical: 0,
              placedThisTurn: true,
            });
            triggerRcCallByAbilitySkills(nextState, playerId, schwart, action.targetRcZone2, false);
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO] ของ [อัลมาเจสต้า ทูรัน=ไดน่า]: คอลจากโซลลง (RC) เรียบร้อย!`,
            'CALL'
          );
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'SCHWART_SPARDA_ACT': {
          if (!pZone || pZone === 'VC') return state;
          const unit = player.rearguards[pZone as keyof typeof player.rearguards];
          const sIdx = action.soulIndices?.[0];
          if (!unit || sIdx === undefined || sIdx < 0 || sIdx >= player.soul.length || !isTriggerCard(player.soul[sIdx])) return state;
          const bound = player.soul.splice(sIdx, 1)[0];
          addToPlayerBind(player, bound);
          unit.tempPower += 10000;
          player.schwartSpardaActUsedThisTurn = true;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `⚡ สกิล [ACT][RC] ของ [${unit.card.name}]: ไบนด์ [${bound.name}] จากโซล ➔ ได้รับ [Power]+10,000 จนจบเทิร์น!`,
            'SKILL'
          );
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'TURAN_DYNA_ACT': {
          if (!pZone || pZone === 'VC') return state;
          const unit = player.rearguards[pZone as keyof typeof player.rearguards];
          const dIndices = Array.from(new Set(action.dropIndices || [])).filter(
            (i) => i >= 0 && i < player.drop.length && isTriggerCard(player.drop[i])
          );
          if (!unit || dIndices.length !== 2) return state;
          if (!costSelection) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ${unit.card.name}`,
              'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย Counter Blast (1)',
              [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }],
              action,
              true
            );
            return nextState;
          }
          if (!payCbWithDiscount(player, 1, 'OTHER', costSelection.cbIndices)) return state;
          const moved: Card[] = [];
          dIndices.sort((a, b) => b - a).forEach((i) => {
            const c = player.drop.splice(i, 1)[0];
            player.soul.push(c);
            moved.push(c);
          });
          unit.tempPower += 5000;
          player.turanDynaActUsedThisTurn = true;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `⚡ สกิล [ACT][RC] ของ [${unit.card.name}]: จ่าย [CB(1)], นำทริกเกอร์ [${moved.map((c) => c.name).join(', ')}] เข้าโซล ➔ ได้รับ [Power]+5,000 จนจบเทิร์น!`,
            'SKILL'
          );
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'UNICA_ATTACK': {
          const sIndices = Array.from(new Set(action.soulIndices || [])).filter((i) => i >= 0 && i < player.soul.length);
          if (sIndices.length !== 3) return state;
          const sbCards = applySoulBlast(player, 3, sIndices);
          if (!sbCards) return state;
          const trigCount = sbCards.filter((c) => isTriggerCard(c)).length;
          const critCards = sbCards.filter((c) => c.triggerType === 'CRITICAL' && !c.isTestClone);
          critCards.forEach((c) => {
            const dIdx = player.drop.lastIndexOf(c);
            if (dIdx !== -1) player.drop.splice(dIdx, 1);
            addToPlayerBind(player, c);
          });
          const totalBindCrits = countCriticalInBindZone(player);
          const vg = player.vanguard;
          let bonusMsgs: string[] = [];
          if (totalBindCrits >= 2 && nextState.currentAttack) {
            nextState.currentAttack.unicaCritBonus = (nextState.currentAttack.unicaCritBonus || 0) + 1;
            nextState.currentAttack.unicaAttackerInstanceId = vg?.instanceId;
            bonusMsgs.push('[Critical]+1');
          }
          if (totalBindCrits >= 3 && nextState.currentAttack) {
            nextState.currentAttack.driveCount += 1;
            nextState.currentAttack.remainingDrives += 1;
            bonusMsgs.push('[Drive]+1');
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `☄️ สกิล [AUTO][VC] ของ [อัลมาเจสต้า แอสโทรอา=ยูนิก้า]: จ่าย [SB(3)], ไบนด์คริ ${critCards.length} ใบ (รวม ${totalBindCrits} ใบ)${bonusMsgs.length > 0 ? ` ➔ ${bonusMsgs.join(' / ')}` : ''}`,
            'SKILL'
          );

          const oppHasTargetableRg = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).some(
            (z) => opponent.rearguards[z as keyof typeof opponent.rearguards] && !isProtectedFromOpponentChoice(opponent, z)
          );
          if (totalBindCrits >= 1 && oppHasTargetableRg) {
            nextState.pendingDarkStatesSkill = {
              playerId,
              kind: 'UNICA_RETIRE',
              card: vg?.card || pending.card,
              followUpUnicaBuffCount: trigCount,
            };
          } else if (trigCount > 0) {
            nextState.pendingDarkStatesSkill = {
              playerId,
              kind: 'UNICA_SB_BUFF',
              card: vg?.card || pending.card,
              remainingBuffPicks: trigCount,
            };
          } else {
            nextState.pendingDarkStatesSkill = null;
          }
          return nextState;
        }

        case 'UNICA_RETIRE': {
          const tOppZone = action.targetOppRcZone;
          if (tOppZone && tOppZone !== 'VC') {
            const victim = opponent.rearguards[tOppZone as keyof typeof opponent.rearguards];
            if (!victim || isProtectedFromOpponentChoice(opponent, tOppZone)) return state;
            opponent.drop.push(victim.card);
            if (victim.originalDressUnits) opponent.drop.push(...victim.originalDressUnits);
            else if (victim.originalDressUnit) opponent.drop.push(victim.originalDressUnit);
            opponent.rearguards[tOppZone as keyof typeof opponent.rearguards] = null;
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `☄️ สกิล [ยูนิก้า]: เลือกรีไทร์ [${victim.card.name}] ของคู่แข่ง!`,
              'SKILL'
            );
          }
          const followBuff = pending.followUpUnicaBuffCount || 0;
          if (followBuff > 0) {
            nextState.pendingDarkStatesSkill = {
              playerId,
              kind: 'UNICA_SB_BUFF',
              card: pending.card,
              remainingBuffPicks: followBuff,
            };
          } else {
            nextState.pendingDarkStatesSkill = null;
          }
          return nextState;
        }

        case 'UNICA_SB_BUFF': {
          const targetZ = action.targetUnitZone || 'VC';
          const targetU = targetZ === 'VC' ? player.vanguard : player.rearguards[targetZ as keyof typeof player.rearguards];
          if (!targetU) return state;
          targetU.tempPower += 5000;
          if (nextState.currentAttack && nextState.activePlayerId === playerId && nextState.currentAttack.attackerZone === targetZ) {
            nextState.currentAttack.totalAttackerPower += 5000;
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO][VC] ของ [ยูนิก้า]: ทริกเกอร์ถูก S-Blast ➔ มอบ [Power]+5,000 ให้ [${targetU.card.name}] จนจบเทิร์น!`,
            'SKILL'
          );
          const rem = (pending.remainingBuffPicks || 1) - 1;
          if (rem > 0) {
            nextState.pendingDarkStatesSkill = {
              ...pending,
              remainingBuffPicks: rem,
            };
          } else {
            nextState.pendingDarkStatesSkill = null;
          }
          return nextState;
        }

        case 'MASK_HYDRAGRUM_ORDER': {
          const top5 = [...(pending.top5Cards || [])];
          let pickedMsg = 'ไม่เลือกการ์ด';
          if (action.topIndex !== undefined && action.topIndex >= 0 && action.topIndex < top5.length) {
            const candidate = top5[action.topIndex];
            if (!candidate.cardType.includes('ORDER') && candidate.cardType !== 'MARKER' && (isDragontreeName(candidate) || isMasquesName(candidate))) {
              const picked = top5.splice(action.topIndex, 1)[0];
              player.hand.push(picked);
              emitHandReveal(nextState, playerId, [picked], 'DECK');
              pickedMsg = `แสดงและนำ [${picked.name}] ขึ้นมือ`;
            }
          }
          player.deck.push(...top5);
          shufflePlayerDeck(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `📜 เล่น Order [${pending.orderCard?.name || 'มาสก์•ออฟ•ฮิวดรากรัม'}]: ${pickedMsg} และสับกองการ์ด!`,
            'SKILL'
          );
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'MASK_HYDRAGRUM_DROP_ACT': {
          const hIdx = action.handIndex;
          if (hIdx === undefined || hIdx < 0 || hIdx >= player.hand.length) return state;
          const targetRide = player.hand[hIdx];
          if (!canActivateMaskFromDrop(player) || targetRide.grade !== 3 || !isMasquesName(targetRide)) return state;
          if (isBicoMasquesCard(targetRide) && (!player.vanguard || !isAstroeaName(player.vanguard.card))) return state;
          if (isLianornMasquesCard(targetRide) && (!player.vanguard || !isLianornName(player.vanguard.card))) return state;

          const dropMaskIdx = player.drop.findIndex((c) => isMaskOfHydragrum(c));
          if (dropMaskIdx === -1) return state;

          player.hand.splice(hIdx, 1);
          const oldVg = player.vanguard;
          if (oldVg) player.soul.push(oldVg.card);
          player.vanguard = {
            instanceId: `unit-mask-ride-${playerId}-${Date.now()}`,
            card: targetRide,
            zone: 'VC',
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
          };
          const maskCard = player.drop.splice(dropMaskIdx, 1)[0];
          player.soul.push(maskCard);

          const oppVgGrade = opponent?.vanguard?.card.grade || 0;
          let personaMsg = '';
          if (oppVgGrade >= 3 && !player.personaRideUsedThisTurn) {
            player.personaRideActive = true;
            player.personaRideUsedThisTurn = true;
            drawCardFromDeckToHand(nextState, playerId);
            personaMsg = ' ★ PERSONA RIDE! แถวหน้าทั้งหมด +10,000 Power และจั่วการ์ด 1 ใบ!';
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🎭 สกิล [ACT][Drop] ของ [${maskCard.name}]: ไรด์ [${targetRide.name}] ในสภาพ [Stand] และนำการ์ดนี้เข้าโซล!${personaMsg}`,
            'RIDE'
          );
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'CELESPHERE_ORDER': {
          const dIndices = Array.from(new Set(action.dropIndices || []))
            .filter((i) => i >= 0 && i < player.drop.length && isTriggerCard(player.drop[i]))
            .slice(0, 3);
          if (playerId !== 'bot-player' && !costSelection && player.damage.some((d) => !d.isFaceUp)) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `${pending.orderCard?.name || 'อัลมาเจสต์•เซเลสสเฟียร์'}: Counter Charge (1)`,
              'เลือกการ์ดคว่ำใน Damage Zone 1 ใบเพื่อหงายคืน (C-Charge 1)',
              [{ kind: 'CC', count: 1, label: 'Counter Charge (1)' }],
              action,
              false
            );
            return nextState;
          }
          const ccFlipped = applyCounterCharge(player, 1, costSelection?.ccIndices);
          const moved: Card[] = [];
          dIndices.sort((a, b) => b - a).forEach((i) => {
            const c = player.drop.splice(i, 1)[0];
            player.soul.push(c);
            moved.push(c);
          });
          let critMsg = '';
          if (player.astroeaRemovedThisTurn && player.vanguard) {
            player.vanguard.tempCritical += 1;
            critMsg = ' และแวนการ์ดได้รับ [Critical]+1 จนจบเทิร์น!';
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `📜 เล่น Order [${pending.orderCard?.name || 'อัลมาเจสต์•เซเลสสเฟียร์'}]:${ccFlipped.length > 0 ? ' [C-Charge(1)],' : ''} นำทริกเกอร์ [${moved.map((c) => c.name).join(', ') || '-'}] จากดรอปเข้าโซล${critMsg}`,
            'SKILL'
          );
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'DEMON_SHERIDDER_PLACE': {
          const targetZ = action.targetRcZone;
          if (!targetZ || targetZ === 'VC' || hasDragontreeMarkerOnZone(player, targetZ) || getAvailableDragontreeMarkers(player).length === 0) return state;
          if (!costSelection) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ${pending.card?.name || 'เดม่อน•เชริเดอร์'}`,
              'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย Counter Blast (1)',
              [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }],
              action,
              true
            );
            return nextState;
          }
          if (!payCbWithDiscount(player, 1, 'OTHER', costSelection.cbIndices)) return state;
          const m = placeDragontreeMarker(nextState, playerId, targetZ);
          if (m) {
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `🌿 สกิล [AUTO][RC] ของ [${pending.card?.name || 'เดม่อน•เชริเดอร์'}]: จ่าย [CB(1)] ➔ วางมาร์คเกอร์พฤกษามังกรบนช่อง ${targetZ.replace('RC_', '')}!`,
              'SKILL'
            );
          }
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'DEMON_SHERIDDER_ACT': {
          if (!pZone || pZone === 'VC') return state;
          const unit = player.rearguards[pZone as keyof typeof player.rearguards];
          const sameColZones = getSameColumnRcZones(pZone);
          const sIndices = Array.from(new Set(action.soulIndices || [])).filter((i) => i >= 0 && i < player.soul.length);
          if (!unit || sIndices.length !== 2) return state;
          const sbCards = applySoulBlast(player, 2, sIndices);
          if (!sbCards) return state;

          // Call G1- from remaining Soul (if specified)
          let callMsg = 'ไม่เลือกการ์ดคอล';
          if (action.deckIndex !== undefined && action.deckIndex >= 0) {
            // Compute actual index in post-SB soul using remaining card reference or deckIndex against remaining soul
            const targetCallIdx = action.deckIndex;
            const destZ = action.targetRcZone && sameColZones.includes(action.targetRcZone) ? action.targetRcZone : pZone;
            if (targetCallIdx < player.soul.length && destZ !== 'VC') {
              const cand = player.soul[targetCallIdx];
              if (!cand.cardType.includes('ORDER') && cand.cardType !== 'CREST' && cand.cardType !== 'G_UNIT' && cand.cardType !== 'MARKER' && cand.grade <= 1) {
                const called = player.soul.splice(targetCallIdx, 1)[0];
                overwriteRcByAbility(nextState, playerId, destZ, {
                  instanceId: `unit-sheridder-${playerId}-${Date.now()}`,
                  card: called,
                  zone: destZ,
                  isRested: false,
                  tempPower: 0,
                  tempCritical: 0,
                  placedThisTurn: true,
                });
                triggerRcCallByAbilitySkills(nextState, playerId, called, destZ, false);
                callMsg = `คอล [${called.name}] ลง ${destZ.replace('RC_', '')}`;
              }
            }
          }
          player.demonSheridderActUsedThisTurn = true;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `⚡ สกิล [ACT][RC] ของ [${unit.card.name}]: จ่าย [SB(2)] ➔ ${callMsg}!`,
            'SKILL'
          );
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'GRIFFON_PLACE': {
          const dIndices = Array.from(new Set(action.dropIndices || []))
            .filter((i) => i >= 0 && i < player.drop.length && isTriggerCard(player.drop[i]))
            .slice(0, 2);
          const moved: Card[] = [];
          dIndices.sort((a, b) => b - a).forEach((i) => {
            const c = player.drop.splice(i, 1)[0];
            player.soul.push(c);
            moved.push(c);
          });
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO][RC] ของ [${pending.card?.name || 'คิทช์พีค•กริฟฟอน'}]: นำทริกเกอร์ [${moved.map((c) => c.name).join(', ') || '-'}] จากดรอปเข้าโซล!`,
            'SKILL'
          );
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'CLEAN_SWEEP_ACT': {
          if (!pZone || pZone === 'VC') return state;
          const unit = player.rearguards[pZone as keyof typeof player.rearguards];
          const myZs = Array.from(new Set(action.cleanSweepMyZones || [])).filter(
            (z) => z !== 'VC' && Boolean(player.rearguards[z as keyof typeof player.rearguards])
          );
          const oppZs = Array.from(new Set(action.cleanSweepOppZones || [])).filter(
            (z) =>
              z !== 'VC' &&
              Boolean(opponent.rearguards[z as keyof typeof opponent.rearguards]) &&
              !isProtectedFromOpponentChoice(opponent, z)
          );
          if (!unit || myZs.length + oppZs.length > 3) return state;
          if (!costSelection) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ${unit.card.name}`,
              'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย Counter Blast (1)',
              [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }],
              action,
              true
            );
            return nextState;
          }
          if (!payCbWithDiscount(player, 1, 'OTHER', costSelection.cbIndices)) return state;
          let movedCount = 0;
          myZs.forEach((z) => {
            const u = player.rearguards[z as keyof typeof player.rearguards];
            if (u) {
              player.soul.push(u.card);
              if (u.originalDressUnits) player.drop.push(...u.originalDressUnits);
              else if (u.originalDressUnit) player.drop.push(u.originalDressUnit);
              player.rearguards[z as keyof typeof player.rearguards] = null;
              movedCount++;
            }
          });
          oppZs.forEach((z) => {
            const u = opponent.rearguards[z as keyof typeof opponent.rearguards];
            if (u) {
              opponent.soul.push(u.card);
              if (u.originalDressUnits) opponent.drop.push(...u.originalDressUnits);
              else if (u.originalDressUnit) opponent.drop.push(u.originalDressUnit);
              opponent.rearguards[z as keyof typeof opponent.rearguards] = null;
              movedCount++;
            }
          });
          const bonus = movedCount * 5000;
          if (player.rearguards[pZone as keyof typeof player.rearguards] === unit) {
            unit.tempPower += bonus;
          }
          player.cleanSweepActUsedThisTurn = true;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `⚡ สกิล [ACT][RC] ของ [${unit.card.name}]: จ่าย [CB(1)], นำเรียร์การ์ด ${movedCount} ใบเข้าโซลของเจ้าของ ➔ ได้รับ [Power]+${bonus.toLocaleString()} จนจบเทิร์น!`,
            'SKILL'
          );
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'LAMINA_RIDE_DISCARD': {
          const sIdx = action.soulIndices?.[0];
          const dropIdx = player.drop.findIndex((c) => c.id.startsWith('ds-lamina') || c.name.includes('เลมีนา'));
          if (sIdx === undefined || sIdx < 0 || sIdx >= player.soul.length || dropIdx === -1) return state;
          applySoulBlast(player, 1, [sIdx]);
          const newDropIdx = player.drop.findIndex((c) => c.id.startsWith('ds-lamina') || c.name.includes('เลมีนา'));
          if (newDropIdx !== -1) {
            const laminaCard = player.drop.splice(newDropIdx, 1)[0];
            putCardOnDeckBottom(player, laminaCard, nextState, playerId);
          }
          drawCardFromDeckToHand(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `⚡ สกิล [AUTO] ของ [เลมีนา]: จ่าย [SB(1)] & วางตนเองใต้กอง ➔ จั่วการ์ด 1 ใบ!`,
            'SKILL'
          );
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'LAMINA_PLACE_HAND': {
          const sIdx = action.soulIndices?.[0];
          const targetZ = action.targetRcZone;
          if (sIdx === undefined || sIdx < 0 || sIdx >= player.soul.length || !targetZ || targetZ === 'VC') return state;
          const cand = player.soul[sIdx];
          if (cand.cardType.includes('ORDER') || cand.cardType === 'CREST' || cand.cardType === 'G_UNIT' || cand.cardType === 'MARKER' || cand.grade > (player.vanguard?.card.grade || 0)) {
            return state;
          }
          if (!costSelection) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ${pending.card?.name || 'เลมีนา'}`,
              'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย Counter Blast (1)',
              [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }],
              action,
              true
            );
            return nextState;
          }
          if (!payCbWithDiscount(player, 1, 'OTHER', costSelection.cbIndices)) return state;
          const called = player.soul.splice(sIdx, 1)[0];
          overwriteRcByAbility(nextState, playerId, targetZ, {
            instanceId: `unit-lamina-${playerId}-${Date.now()}`,
            card: called,
            zone: targetZ,
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
            placedThisTurn: true,
          });
          triggerRcCallByAbilitySkills(nextState, playerId, called, targetZ, false);
          nextState.pendingDarkStatesSkill = null;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `⚡ สกิล [AUTO][RC] ของ [${pending.card?.name || 'เลมีนา'}]: จ่าย [CB(1)] คอล [${called.name}] จากโซลลง ${targetZ.replace('RC_', '')}!`,
            'SKILL'
          );
          if (action.extraSc && player.deck.length > 0) {
            startSoulChargeSequence(nextState, playerId, 1, 'LAMINA_SC', {
              cardName: pending.card?.name || 'เลมีนา',
            });
          }
          return nextState;
        }

        case 'SKULL_CHEMDA_COST': {
          if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
          const sbCards = applySoulBlast(player, 1, costSelection?.sbIndices);
          if (!sbCards) return state;
          const cardName = pending.card?.name || 'สกัล•เคมด้า';
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🌿 สกิล [AUTO][RC] ของ [${cardName}]: จ่าย COST [CB(1), SB(1)] เรียบร้อย!`,
            'SKILL'
          );
          if (getAvailableDragontreeMarkers(player).length > 0 && getEmptyDragontreeMarkerZones(player).length > 0) {
            nextState.pendingDarkStatesSkill = {
              playerId,
              kind: 'SKULL_CHEMDA_MARKER',
              card: pending.card,
              zone: pZone,
              sourceZone: pZone,
            };
            return nextState;
          }
          nextState.pendingDarkStatesSkill = {
            playerId,
            kind: 'SKULL_CHEMDA_SEARCH',
            card: pending.card,
            zone: pZone,
            sourceZone: pZone,
          };
          return nextState;
        }

        case 'SKULL_CHEMDA_MARKER': {
          const cardName = pending.card?.name || 'สกัล•เคมด้า';
          if (
            action.targetRcZone &&
            action.targetRcZone !== 'VC' &&
            !hasDragontreeMarkerOnZone(player, action.targetRcZone) &&
            getAvailableDragontreeMarkers(player).length > 0
          ) {
            if (placeDragontreeMarker(nextState, playerId, action.targetRcZone)) {
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `🌿 สกิลของ [${cardName}]: วางมาร์คเกอร์พฤกษามังกรลงบนช่อง ${action.targetRcZone.replace('RC_', '')}!`,
                'SKILL'
              );
            }
          }
          nextState.pendingDarkStatesSkill = {
            playerId,
            kind: 'SKULL_CHEMDA_SEARCH',
            card: pending.card,
            zone: pZone,
            sourceZone: pZone,
          };
          return nextState;
        }

        case 'SKULL_CHEMDA_SEARCH': {
          const cardName = pending.card?.name || 'สกัล•เคมด้า';
          let maskMsg = 'ไม่หยิบการ์ดจากกอง';
          if (
            action.deckIndex !== undefined &&
            action.deckIndex >= 0 &&
            action.deckIndex < player.deck.length &&
            isMaskOfHydragrum(player.deck[action.deckIndex])
          ) {
            const maskCard = player.deck.splice(action.deckIndex, 1)[0];
            player.hand.push(maskCard);
            emitHandReveal(nextState, playerId, [maskCard], 'DECK');
            maskMsg = `ค้นหา [${maskCard.name}] ขึ้นมือ`;
          }
          shufflePlayerDeck(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🌿 สกิลของ [${cardName}]: ${maskMsg} และสับกองการ์ด!`,
            'SKILL'
          );
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'SKULL_CHEMDA_PLACE': {
          const sIdx = action.soulIndices?.[0];
          if (sIdx === undefined || sIdx < 0 || sIdx >= player.soul.length) return state;
          if (!costSelection) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ${pending.card?.name || 'สกัล•เคมด้า'}`,
              'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย Counter Blast (1)',
              [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }],
              action,
              true
            );
            return nextState;
          }
          if (!payCbWithDiscount(player, 1, 'OTHER', costSelection.cbIndices)) return state;
          if (!applySoulBlast(player, 1, [sIdx])) return state;

          let markerMsg = '';
          if (action.targetRcZone && action.targetRcZone !== 'VC' && !hasDragontreeMarkerOnZone(player, action.targetRcZone) && getAvailableDragontreeMarkers(player).length > 0) {
            if (placeDragontreeMarker(nextState, playerId, action.targetRcZone)) {
              markerMsg = `วางมาร์คเกอร์พฤกษามังกรบน ${action.targetRcZone.replace('RC_', '')}`;
            }
          }
          let maskMsg = '';
          if (action.deckIndex !== undefined && action.deckIndex >= 0 && action.deckIndex < player.deck.length && isMaskOfHydragrum(player.deck[action.deckIndex])) {
            const maskCard = player.deck.splice(action.deckIndex, 1)[0];
            player.hand.push(maskCard);
            emitHandReveal(nextState, playerId, [maskCard], 'DECK');
            maskMsg = `ค้นหา [${maskCard.name}] ขึ้นมือ`;
          }
          shufflePlayerDeck(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🌿 สกิล [AUTO][RC] ของ [${pending.card?.name || 'สกัล•เคมด้า'}]: จ่าย [CB(1), SB(1)] ➔ ${[markerMsg, maskMsg].filter(Boolean).join(' และ ') || 'สับกองการ์ด'}!`,
            'SKILL'
          );
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'GRUDGE_CAGE_ORDER': {
          const sIdx = action.soulIndices?.[0];
          const targetZ = action.targetRcZone;
          if (sIdx !== undefined && sIdx >= 0 && sIdx < player.soul.length && targetZ && targetZ !== 'VC') {
            const cand = player.soul[sIdx];
            const maxG = Math.min(3, player.vanguard?.card.grade ?? 3);
            if (!cand.cardType.includes('ORDER') && cand.cardType !== 'CREST' && cand.cardType !== 'G_UNIT' && cand.cardType !== 'MARKER' && cand.grade <= maxG) {
              const called = player.soul.splice(sIdx, 1)[0];
              overwriteRcByAbility(nextState, playerId, targetZ, {
                instanceId: `unit-grudge-${playerId}-${Date.now()}`,
                card: called,
                zone: targetZ,
                isRested: false,
                tempPower: 5000,
                tempCritical: 0,
                placedThisTurn: true,
              });
              triggerRcCallByAbilitySkills(nextState, playerId, called, targetZ, false);
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `📜 สกิล Order [กรงแห่งดาวชั่วร้าย]: คอล [${called.name}] จากโซลลง ${targetZ.replace('RC_', '')} (+5,000 Power)!`,
                'CALL'
              );
            }
          }
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'IRUM_CAPRICORNUS_BOOST': {
          if (action.handIndex !== undefined && action.handIndex >= 0 && action.handIndex < player.hand.length && isTriggerCard(player.hand[action.handIndex])) {
            const picked = player.hand.splice(action.handIndex, 1)[0];
            player.soul.push(picked);
            drawCardFromDeckToHand(nextState, playerId);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `✦ สกิล [AUTO][RC] ของ [${pending.card?.name || 'ไอร์ม•แคพริคอร์นัส'}]: นำ [${picked.name}] จากมือเข้าโซล ➔ จั่วการ์ด 1 ใบ!`,
              'SKILL'
            );
          } else if (action.dropIndices?.[0] !== undefined) {
            const di = action.dropIndices[0];
            if (di >= 0 && di < player.drop.length && isTriggerCard(player.drop[di])) {
              const picked = player.drop.splice(di, 1)[0];
              player.soul.push(picked);
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิล [AUTO][RC] ของ [${pending.card?.name || 'ไอร์ม•แคพริคอร์นัส'}]: นำ [${picked.name}] จากดรอปโซนเข้าโซล!`,
                'SKILL'
              );
            }
          }
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'FALCRACIA_ATTACK': {
          const di = action.dropIndices?.[0];
          const atkZone = pZone || nextState.currentAttack?.attackerZone;
          if (di !== undefined && di >= 0 && di < player.drop.length && (player.drop[di].nation === 'Dark States' || player.drop[di].secondaryNation === 'Dark States')) {
            const picked = player.drop.splice(di, 1)[0];
            player.soul.push(picked);
            const gain = picked.grade * 5000;
            const atkUnit = atkZone && atkZone !== 'VC' ? player.rearguards[atkZone as keyof typeof player.rearguards] : null;
            if (atkUnit) {
              atkUnit.tempPower += gain;
              if (nextState.currentAttack && nextState.currentAttack.attackerZone === atkZone) {
                nextState.currentAttack.totalAttackerPower += gain;
                nextState.currentAttack.falcraciaBattlePowerBonus = (nextState.currentAttack.falcraciaBattlePowerBonus || 0) + gain;
                nextState.currentAttack.falcraciaAttackerInstanceId = atkUnit.instanceId;
              }
            }
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `✦ สกิล [AUTO][RC] ของ [${pending.card?.name || 'ฟาลคราเซีย'}]: นำ [${picked.name}] (G${picked.grade}) เข้าโซล ➔ ได้รับ [Power]+${gain.toLocaleString()} จนจบการต่อสู้!`,
              'SKILL'
            );
          }
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'FALCRACIA_EOT': {
          if (pZone && pZone !== 'VC' && action.confirm) {
            const u = player.rearguards[pZone as keyof typeof player.rearguards];
            if (u && (player.vanguard?.card.grade || 0) >= 4) {
              player.soul.push(u.card);
              player.rearguards[pZone as keyof typeof player.rearguards] = null;
              drawCardFromDeckToHand(nextState, playerId);
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิล [AUTO][RC] จบเทิร์นของ [${u.card.name}]: นำตนเองเข้าโซล ➔ จั่วการ์ด 1 ใบ!`,
                'SKILL'
              );
            }
          }
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'BICO_MASQUES_ACT': {
          const vg = player.vanguard;
          if (!vg || !isBicoMasquesCard(vg.card) || player.bicoMasquesActUsedThisTurn) return state;
          const src = action.removeSource;
          const idx = action.removeIndex;
          if (!src || idx === undefined || idx < 0) return state;
          let removedCard: Card | null = null;
          if (src === 'HAND' && idx < player.hand.length) {
            const c = player.hand[idx];
            if (isAstroeaName(c) && c.name !== vg.card.name) removedCard = player.hand.splice(idx, 1)[0];
          } else if (src === 'SOUL' && idx < player.soul.length) {
            const c = player.soul[idx];
            if (isAstroeaName(c) && c.name !== vg.card.name) removedCard = player.soul.splice(idx, 1)[0];
          } else if (src === 'DROP' && idx < player.drop.length) {
            const c = player.drop[idx];
            if (isAstroeaName(c) && c.name !== vg.card.name) removedCard = player.drop.splice(idx, 1)[0];
          }
          if (!removedCard) return state;
          player.removedFromGameZone.push(removedCard);
          player.astroeaRemovedThisTurn = true;

          let retireMsg = '';
          if (action.targetOppRcZone && action.targetOppRcZone !== 'VC') {
            const victim = opponent.rearguards[action.targetOppRcZone as keyof typeof opponent.rearguards];
            if (victim && !isProtectedFromOpponentChoice(opponent, action.targetOppRcZone)) {
              opponent.drop.push(victim.card);
              if (victim.originalDressUnits) opponent.drop.push(...victim.originalDressUnits);
              else if (victim.originalDressUnit) opponent.drop.push(victim.originalDressUnit);
              opponent.rearguards[action.targetOppRcZone as keyof typeof opponent.rearguards] = null;
              retireMsg = ` และรีไทร์ [${victim.card.name}] ของคู่แข่ง`;
            }
          }
          player.vgDriveModifierThisTurn = (player.vgDriveModifierThisTurn || 0) + 1;
          player.bicoMasquesActUsedThisTurn = true;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `☄️ สกิล [ACT][VC] ของ [${vg.card.name}]: นำ [${removedCard.name}] ออกจากเกม (Removed)${retireMsg} ➔ ยูนิตนี้ได้รับ Drive+1 จนจบเทิร์น!`,
            'SKILL'
          );
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'BICO_MASQUES_COST': {
          const vg = player.vanguard;
          if (!vg) return state;
          if (!payCbWithDiscount(player, 1, 'VANGUARD', costSelection?.cbIndices)) return state;
          const sbCards = applySoulBlast(player, 3, costSelection?.sbIndices);
          if (!sbCards) return state;
          const critCards = sbCards.filter((c) => c.triggerType === 'CRITICAL' && !c.isTestClone);
          critCards.forEach((c) => {
            const dIdx = player.drop.lastIndexOf(c);
            if (dIdx !== -1) player.drop.splice(dIdx, 1);
            addToPlayerBind(player, c);
          });
          const totalBindCrits = countCriticalInBindZone(player);
          const hasAnyRg = Object.values(player.rearguards).some(Boolean);
          if (hasAnyRg) {
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `☄️ สกิล [AUTO][VC] ของ [${vg.card.name}]: จ่าย [CB(1), SB(3)] และไบนด์คริ ${critCards.length} ใบ (รวม ${totalBindCrits} ใบ) ➔ เลือกเรียร์การ์ด 1 ใบเพื่อ [Stand]!`,
              'SKILL'
            );
            nextState.pendingDarkStatesSkill = {
              playerId,
              kind: 'BICO_MASQUES_STAND_PICK',
              card: vg.card,
            };
            return nextState;
          }
          const bonusPower = Math.floor(totalBindCrits / 2) * 5000;
          vg.tempPower += bonusPower;
          if (nextState.currentAttack && nextState.currentAttack.attackerZone === 'VC') {
            nextState.currentAttack.totalAttackerPower += bonusPower;
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `☄️ สกิล [AUTO][VC] ของ [${vg.card.name}]: จ่าย [CB(1), SB(3)], ไบนด์คริ ${critCards.length} ใบ (รวม ${totalBindCrits} ใบ) ➔ ไม่มีเรียร์การ์ดบนสนาม แวนการ์ดได้รับ [Power]+${bonusPower.toLocaleString()} จนจบเทิร์น!`,
            'SKILL'
          );
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'BICO_MASQUES_STAND_PICK': {
          const vg = player.vanguard;
          if (!vg) return state;
          const tz = action.targetUnitZone;
          if (!tz || tz === 'VC') return state;
          const rg = player.rearguards[tz as keyof typeof player.rearguards];
          if (!rg) return state;
          const totalBindCrits = countCriticalInBindZone(player);
          const bonusPower = Math.floor(totalBindCrits / 2) * 5000;
          rg.isRested = false;
          rg.tempPower += bonusPower;
          vg.tempPower += bonusPower;
          if (nextState.currentAttack && nextState.currentAttack.attackerZone === 'VC') {
            nextState.currentAttack.totalAttackerPower += bonusPower;
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `☄️ สกิล [AUTO][VC] ของ [${vg.card.name}]: เลือก [Stand] [${rg.card.name}] ➔ ทั้ง [${rg.card.name}] และ [${vg.card.name}] ได้รับ [Power]+${bonusPower.toLocaleString()} จนจบเทิร์น (คริในไบนด์ ${totalBindCrits} ใบ)!`,
            'SKILL'
          );
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'BICO_MASQUES_ATTACK': {
          const vg = player.vanguard;
          const sIndices = Array.from(new Set(action.soulIndices || [])).filter((i) => i >= 0 && i < player.soul.length);
          if (!vg || sIndices.length !== 3) return state;
          if (!costSelection) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ${vg.card.name}`,
              'เลือกการ์ดหงายใน Damage Zone 1 ใบเพื่อจ่าย Counter Blast (1)',
              [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }],
              action,
              true
            );
            return nextState;
          }
          if (!payCbWithDiscount(player, 1, 'VANGUARD', costSelection.cbIndices)) return state;
          const sbCards = applySoulBlast(player, 3, sIndices);
          if (!sbCards) return state;
          const critCards = sbCards.filter((c) => c.triggerType === 'CRITICAL' && !c.isTestClone);
          critCards.forEach((c) => {
            const dIdx = player.drop.lastIndexOf(c);
            if (dIdx !== -1) player.drop.splice(dIdx, 1);
            addToPlayerBind(player, c);
          });
          const bonusPower = Math.floor(countCriticalInBindZone(player) / 2) * 5000;
          let standMsg = '';
          if (action.targetUnitZone && action.targetUnitZone !== 'VC') {
            const rg = player.rearguards[action.targetUnitZone as keyof typeof player.rearguards];
            if (rg) {
              rg.isRested = false;
              rg.tempPower += bonusPower;
              standMsg = ` สั่ง [Stand] [${rg.card.name}] (+${bonusPower.toLocaleString()} Power)`;
            }
          }
          vg.tempPower += bonusPower;
          if (nextState.currentAttack && nextState.currentAttack.attackerZone === 'VC') {
            nextState.currentAttack.totalAttackerPower += bonusPower;
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `☄️ สกิล [AUTO][VC] ของ [${vg.card.name}]: จ่าย [CB(1), SB(3)], ไบนด์คริ ${critCards.length} ใบ (รวม ${countCriticalInBindZone(player)} ใบ) ➔${standMsg} และแวนการ์ดได้รับ [Power]+${bonusPower.toLocaleString()} จนจบเทิร์น!`,
            'SKILL'
          );
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'STEM_DEVIATE_BOOST_END': {
          const bz = pending.boostedZone || pZone;
          if (bz && bz !== 'VC') {
            const booster = player.rearguards[bz as keyof typeof player.rearguards];
            if (booster) {
              player.soul.push(booster.card);
              player.rearguards[bz as keyof typeof player.rearguards] = null;
              triggerLeaveRcCyberDraw(nextState, playerId, booster);
              const targetZ = action.targetUnitZone || 'VC';
              const targetU = targetZ === 'VC' ? player.vanguard : player.rearguards[targetZ as keyof typeof player.rearguards];
              if (targetU) {
                targetU.tempPower += 2000;
                nextState.logs = logEvent(
                  nextState.logs,
                  playerId,
                  player.name,
                  `✦ สกิล [AUTO][RC] ของ [${booster.card.name}]: นำตนเองเข้าสู่โซล ➔ มอบ [Power]+2,000 ให้ [${targetU.card.name}] จนจบเทิร์น!`,
                  'SKILL'
                );
              }
            }
          }
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }

        case 'SALGON_ON_HIT_VG': {
          const dIndices = Array.from(new Set(action.dropIndices || []))
            .filter((i) => i >= 0 && i < player.drop.length)
            .slice(0, 2);
          const moved: Card[] = [];
          dIndices.sort((a, b) => b - a).forEach((i) => {
            const c = player.drop.splice(i, 1)[0];
            player.soul.push(c);
            moved.push(c);
          });
          if (moved.length > 0) {
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `⚡ สกิล [ซัลกอน] (โจมตีฮิทแวนการ์ด): นำ [${moved.map((c) => c.name).join(', ')}] จากดรอปโซนเข้าสู่โซล!`,
              'SKILL'
            );
          }
          nextState.pendingDarkStatesSkill = null;
          return nextState;
        }
      }
      nextState.pendingDarkStatesSkill = null;
      return nextState;
    }

    case 'DS_SKILL_CANCEL': {
      const pending = nextState.pendingDarkStatesSkill;
      if (!pending || pending.playerId !== playerId) return state;
      if (pending.kind === 'MASK_HYDRAGRUM_ORDER' && pending.top5Cards && pending.top5Cards.length > 0) {
        player.deck.push(...pending.top5Cards);
        shufflePlayerDeck(nextState, playerId);
      }
      if (pending.kind === 'SKULL_CHEMDA_MARKER') {
        nextState.pendingDarkStatesSkill = {
          playerId,
          kind: 'SKULL_CHEMDA_SEARCH',
          card: pending.card,
          zone: pending.zone,
          sourceZone: pending.sourceZone,
        };
        return nextState;
      }
      if (pending.kind === 'SKULL_CHEMDA_SEARCH') {
        shufflePlayerDeck(nextState, playerId);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🌿 สกิลของ [${pending.card?.name || 'สกัล•เคมด้า'}]: ไม่หยิบการ์ดจากกอง และสับกองการ์ด!`,
          'SKILL'
        );
        nextState.pendingDarkStatesSkill = null;
        return nextState;
      }
      if (pending.kind === 'BICO_MASQUES_STAND_PICK') {
        const vg = player.vanguard;
        if (vg) {
          const totalBindCrits = countCriticalInBindZone(player);
          const bonusPower = Math.floor(totalBindCrits / 2) * 5000;
          vg.tempPower += bonusPower;
          if (nextState.currentAttack && nextState.currentAttack.attackerZone === 'VC') {
            nextState.currentAttack.totalAttackerPower += bonusPower;
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `☄️ สกิลของ [${vg.card.name}]: ข้ามเลือก [Stand] ➔ แวนการ์ดได้รับ [Power]+${bonusPower.toLocaleString()} จนจบเทิร์น!`,
            'SKILL'
          );
        }
        nextState.pendingDarkStatesSkill = null;
        return nextState;
      }
      if (pending.kind === 'UNICA_RETIRE' && (pending.followUpUnicaBuffCount || 0) > 0) {
        nextState.pendingDarkStatesSkill = {
          playerId,
          kind: 'UNICA_SB_BUFF',
          card: pending.card,
          remainingBuffPicks: pending.followUpUnicaBuffCount,
        };
        return nextState;
      }
      if (pending.kind === 'CELESPHERE_ORDER') {
        if (playerId !== 'bot-player' && !costSelection && player.damage.some((d) => !d.isFaceUp)) {
          nextState.pendingCostPrompt = buildCostPrompt(
            playerId,
            `${pending.orderCard?.name || 'อัลมาเจสต์•เซเลสสเฟียร์'}: Counter Charge (1)`,
            'เลือกการ์ดคว่ำใน Damage Zone 1 ใบเพื่อหงายคืน (C-Charge 1)',
            [{ kind: 'CC', count: 1, label: 'Counter Charge (1)' }],
            action,
            false
          );
          return nextState;
        }
        const ccFlipped = applyCounterCharge(player, 1, costSelection?.ccIndices);
        let critMsg = '';
        if (player.astroeaRemovedThisTurn && player.vanguard) {
          player.vanguard.tempCritical += 1;
          critMsg = ' และแวนการ์ดได้รับ [Critical]+1 จนจบเทิร์น!';
        }
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `📜 เล่น Order [${pending.orderCard?.name || 'อัลมาเจสต์•เซเลสสเฟียร์'}]:${ccFlipped.length > 0 ? ' [C-Charge(1)]' : ''} ข้ามเลือกทริกเกอร์จากดรอป${critMsg}`,
          'SKILL'
        );
      }
      nextState.pendingDarkStatesSkill = null;
      return nextState;
    }

    case 'STO_ACT_PROMPT': {
      if (nextState.activePlayerId !== playerId || nextState.phase !== 'MAIN') return state;
      const { kind, zone } = action;
      if (kind === 'LIANORN_G3_ACT') {
        const vg = player.vanguard;
        if (!vg || !isLianornG3Card(vg.card) || player.lianornG3ActUsedThisTurn) return state;
        if (!canPayCbWithDiscount(player, 1, 'VANGUARD')) return state;
        if (playerId !== 'bot-player' && !costSelection) {
          const effCb = getEffectiveCbCost(player, 1, 'VANGUARD');
          if (effCb > 0) {
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ${vg.card.name}`,
              `จ่าย Counter Blast (${effCb}) เพื่อจั่วการ์ด 1 ใบ แล้วคอลหรือทิ้งการ์ดจากมือ 1 ใบ`,
              [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }],
              action,
              true
            );
            return nextState;
          }
        }
        if (!payCbWithDiscount(player, 1, 'VANGUARD', costSelection?.cbIndices)) return state;
        player.lianornG3ActUsedThisTurn = true;
        const drawn = drawCardFromDeckToHand(nextState, playerId);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🌸 สกิล [ACT][VC] 1/Turn ของ [${vg.card.name}]: จ่าย [CB(1)] จั่วการ์ด 1 ใบ${drawn ? ` (${drawn.name})` : ''} ➔ เลือกการ์ดบนมือ 1 ใบเพื่อคอลลง (RC) หรือทิ้ง!`,
          'SKILL'
        );
        nextState.pendingStoicheiaSkill = {
          playerId,
          kind: 'LIANORN_G3_ACT',
          zone: 'VC',
          sourceZone: 'VC',
          card: vg.card,
        };
        return nextState;
      }
      if (kind === 'LIANORN_MASQUES_ACT') {
        const vg = player.vanguard;
        if (!vg || !isLianornMasquesCard(vg.card) || player.lianornMasquesActUsedThisTurn) return state;
        const hasOtherLianorn =
          player.hand.some((c) => isLianornName(c) && c.name !== vg.card.name) ||
          player.soul.some((c) => isLianornName(c) && c.name !== vg.card.name) ||
          player.drop.some((c) => isLianornName(c) && c.name !== vg.card.name);
        if (!hasOtherLianorn) return state;
        nextState.pendingStoicheiaSkill = {
          playerId,
          kind: 'LIANORN_MASQUES_ACT',
          zone: 'VC',
          sourceZone: 'VC',
          card: vg.card,
        };
        return nextState;
      }
      if (kind === 'HORUHORU_ACT') {
        if (!zone || zone === 'VC') return state;
        const unit = player.rearguards[zone as keyof typeof player.rearguards];
        if (!unit || (!unit.card.id.startsWith('sto-horuhoru-mushroom') && !unit.card.name.includes('โฮรุโฮรุ'))) return state;
        nextState.pendingStoicheiaSkill = {
          playerId,
          kind: 'HORUHORU_ACT',
          zone,
          sourceZone: zone,
          card: unit.card,
        };
        return nextState;
      }
      return state;
    }

    case 'STO_SKILL_CONFIRM': {
      const pending = nextState.pendingStoicheiaSkill;
      if (!pending || pending.playerId !== playerId) return state;
      const pZone = pending.zone || pending.sourceZone;

      switch (pending.kind) {
        case 'ROROWA_G1_TOKEN': {
          const targetZ = action.targetRcZone === 'RC_BACK_CENTER' ? 'RC_BACK_CENTER' : 'RC_BACK_CENTER';
          if (action.confirm !== false) {
            summonPlantTokens(nextState, playerId, [targetZ], pending.card?.name || 'โรโรวา G1');
          }
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'ROROWA_G2_TOKEN': {
          const retZ = action.targetUnitZone;
          if (!retZ || retZ === 'VC') return state;
          const victim = player.rearguards[retZ as keyof typeof player.rearguards];
          if (!victim) return state;
          const moved = disposeLeavingRcUnit(nextState, playerId, victim, 'DROP');
          if (moved) {
            triggerLeaveRcCyberDraw(nextState, playerId, victim);
            triggerLuminosityRetire(nextState, playerId, victim);
          }
          player.rearguards[retZ as keyof typeof player.rearguards] = null;
          const rawZones = Array.from(new Set(action.targetRcZones || [])).filter((z) => z !== 'VC').slice(0, 2);
          const chosenZones = rawZones.length > 0 ? rawZones : [retZ];
          summonPlantTokens(nextState, playerId, chosenZones, `${pending.card?.name || 'โรโรวา G2'} (รีไทร์ ${victim.card.name})`);
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'BLACK_TEARS_VC': {
          const di = action.dropIndex ?? action.dropIndices?.[0];
          if (di !== undefined && di >= 0 && di < player.drop.length) {
            const cand = player.drop[di];
            if (cand.cardType === 'NORMAL_ORDER' || cand.cardType === 'ORDER') {
              const picked = player.drop.splice(di, 1)[0];
              player.hand.push(picked);
              emitHandReveal(nextState, playerId, [picked], 'DROP');
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `✦ สกิล [AUTO][V] ของ [${pending.card?.name || 'มังกรกระดูกน้ำตาทมิฬ'}]: นำนอมอลออเดอร์ [${picked.name}] จากดรอปโซนขึ้นมือ!`,
                'SKILL'
              );
            }
          }
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'ELMEDA_PLACE': {
          const sources = action.rideDeckPickSources || [];
          const validSources = sources.filter((s) =>
            s.source === 'SOUL'
              ? s.index >= 0 && s.index < player.soul.length && player.soul[s.index].isOriginallyRideDeck
              : s.index >= 0 && s.index < player.drop.length && player.drop[s.index].isOriginallyRideDeck
          );
          if (validSources.length < 2) return state;
          const soulIdxs = Array.from(new Set(validSources.filter((s) => s.source === 'SOUL').map((s) => s.index))).sort((a, b) => b - a);
          const dropIdxs = Array.from(new Set(validSources.filter((s) => s.source === 'DROP').map((s) => s.index))).sort((a, b) => b - a);
          if (soulIdxs.length + dropIdxs.length < 2) return state;
          const returnedNames: string[] = [];
          soulIdxs.forEach((i) => {
            const c = player.soul.splice(i, 1)[0];
            player.rideDeck.push({ ...c, isFaceUp: true });
            returnedNames.push(c.name);
          });
          dropIdxs.forEach((i) => {
            const c = player.drop.splice(i, 1)[0];
            player.rideDeck.push({ ...c, isFaceUp: true });
            returnedNames.push(c.name);
          });
          const scCards: Card[] = [];
          for (let k = 0; k < 2; k++) {
            if (player.deck.length > 0) {
              const sc = player.deck.shift()!;
              player.soul.push(sc);
              scCards.push(sc);
            }
          }
          if (scCards.length > 0) pushVisualEvent(nextState, 'SC_REVEAL', playerId, scCards);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `💚 สกิล [AUTO][RC] ของ [${pending.card?.name || 'เอลเมด้า'}]: คืนการ์ดไรด์เด็ค [${returnedNames.join(', ')}] และ [S-Charge(${scCards.length})] ➔ เลือกยูนิตของคุณ 1 ใบรับ [Power]+5,000!`,
            'SKILL'
          );
          nextState.pendingStoicheiaSkill = {
            playerId,
            kind: 'ELMEDA_BUFF_PICK',
            card: pending.card,
            zone: pZone,
            sourceZone: pZone,
          };
          return nextState;
        }

        case 'ELMEDA_BUFF_PICK': {
          const tz = action.targetUnitZone || 'VC';
          const tu = tz === 'VC' ? player.vanguard : player.rearguards[tz as keyof typeof player.rearguards];
          if (tu) {
            tu.tempPower += 5000;
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `💚 สกิลของ [${pending.card?.name || 'เอลเมด้า'}]: มอบ [Power]+5,000 ให้ [${tu.card.name}] จนจบเทิร์น!`,
              'SKILL'
            );
          }
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'DIANTHA_PLACE': {
          const di = action.dropIndex ?? action.dropIndices?.[0];
          const destZ = action.targetRcZone;
          if (di === undefined || di < 0 || di >= player.drop.length || !destZ || destZ === 'VC') return state;
          const cand = player.drop[di];
          if (cand.cardType.includes('ORDER') || cand.cardType === 'CREST' || cand.cardType === 'G_UNIT' || cand.cardType === 'MARKER' || cand.grade > 3) {
            return state;
          }
          if (!costSelection && getEffectiveCbCost(player, 1, 'OTHER') > 0) {
            const effCb = getEffectiveCbCost(player, 1, 'OTHER');
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ${pending.card?.name || 'ไดอันธา'}`,
              `จ่าย Counter Blast (${effCb}) เพื่อคอล [${cand.name}] จากดรอปลง ${destZ.replace('RC_', '')}`,
              [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }],
              action,
              true
            );
            return nextState;
          }
          if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
          const called = player.drop.splice(di, 1)[0];
          overwriteRcByAbility(nextState, playerId, destZ, {
            instanceId: `unit-diantha-${playerId}-${Date.now()}`,
            card: called,
            zone: destZ,
            isRested: false,
            tempPower: 0,
            tempCritical: 0,
            placedThisTurn: true,
          });
          triggerRcCallByAbilitySkills(nextState, playerId, called, destZ, false);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🌸 สกิล [AUTO][RC] ของ [${pending.card?.name || 'ไดอันธา'}]: จ่าย [CB(1)] คอล [${called.name}] จากดรอปโซนลง ${destZ.replace('RC_', '')}!`,
            'CALL'
          );
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'ROSARIUM_PLACE': {
          const retZ = action.targetUnitZone;
          if (!retZ || retZ === 'VC' || retZ === pZone) return state;
          const victim = player.rearguards[retZ as keyof typeof player.rearguards];
          if (!victim) return state;
          const moved = disposeLeavingRcUnit(nextState, playerId, victim, 'DROP');
          if (moved) {
            triggerLeaveRcCyberDraw(nextState, playerId, victim);
            triggerLuminosityRetire(nextState, playerId, victim);
          }
          player.rearguards[retZ as keyof typeof player.rearguards] = null;
          const rawZones = Array.from(new Set(action.targetRcZones || [])).filter((z) => z !== 'VC').slice(0, 2);
          const chosenZones = rawZones.length > 0 ? rawZones : [retZ];
          summonPlantTokens(nextState, playerId, chosenZones, `${pending.card?.name || 'โรซาเรียม·แฟรี่'} (รีไทร์ ${victim.card.name})`);
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'SALVIA_PLACE': {
          const targetZ = action.targetRcZone || action.targetRcZones?.[0];
          if (targetZ && targetZ !== 'VC') {
            summonPlantTokens(nextState, playerId, [targetZ], pending.card?.name || 'ซัลเวีย');
          }
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'RAPHAELOS_PLACE': {
          const zones = Array.from(new Set(action.targetRcZones || [])).filter((z) => z !== 'VC').slice(0, 2);
          if (zones.length === 0) return state;
          if (!costSelection && getEffectiveCbCost(player, 1, 'OTHER') > 0) {
            const effCb = getEffectiveCbCost(player, 1, 'OTHER');
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ${pending.card?.name || 'ราฟีรอส'}`,
              `จ่าย Counter Blast (${effCb}) เพื่อคอลแพลนท์·โทเคน ${zones.length} ใบ`,
              [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }],
              action,
              true
            );
            return nextState;
          }
          if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
          summonPlantTokens(nextState, playerId, zones, pending.card?.name || 'ราฟีรอส');
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'HORUHORU_ACT': {
          if (!pZone || pZone === 'VC') return state;
          const unit = player.rearguards[pZone as keyof typeof player.rearguards];
          if (!unit) return state;
          const zones = Array.from(new Set(action.targetRcZones || [])).filter((z) => z !== 'VC').slice(0, 2);
          player.soul.push(unit.card);
          player.rearguards[pZone as keyof typeof player.rearguards] = null;
          triggerLeaveRcCyberDraw(nextState, playerId, unit);
          if (zones.length > 0) {
            summonPlantTokens(nextState, playerId, zones, unit.card.name);
          }
          let buffMsg = '';
          if (player.vanguard && player.vanguard.card.grade >= 3 && isGranfiaName(player.vanguard.card)) {
            const buffZ = action.targetUnitZone || zones[0];
            if (buffZ && buffZ !== 'VC') {
              const buffU = player.rearguards[buffZ as keyof typeof player.rearguards];
              if (buffU) {
                buffU.tempPower += 5000;
                buffMsg = ` และมอบ [Power]+5,000 ให้ [${buffU.card.name}] จนจบเทิร์น!`;
              }
            }
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🍄 สกิล [ACT][RC] ของ [${unit.card.name}]: นำตนเองเข้าสู่โซล ➔ คอลแพลนท์·โทเคน ${zones.length} ใบ${buffMsg}`,
            'SKILL'
          );
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'MARGARET_DISCARD': {
          const sIdx = action.soulIndices?.[0];
          const dropIdx = player.drop.findIndex((c) => c.id.startsWith('sto-margaret') || c.name.includes('มาร์กาเร็ต'));
          if (sIdx === undefined || sIdx < 0 || sIdx >= player.soul.length || dropIdx === -1) return state;
          applySoulBlast(player, 1, [sIdx]);
          const newDropIdx = player.drop.findIndex((c) => c.id.startsWith('sto-margaret') || c.name.includes('มาร์กาเร็ต'));
          if (newDropIdx !== -1) {
            const margaretCard = player.drop.splice(newDropIdx, 1)[0];
            putCardOnDeckBottom(player, margaretCard, nextState, playerId);
          }
          const drawn = drawCardFromDeckToHand(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🌸 สกิล [AUTO] ของ [สาวน้อยผู้ผูกมัดความรัก มาร์กาเร็ต]: จ่าย [SB(1)] & วางตนเองใต้กอง ➔ จั่วการ์ด 1 ใบ${drawn ? ` (${drawn.name})` : ''}!`,
            'SKILL'
          );
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'MARGARET_PLACE': {
          if (!player.personaRideUsedThisTurn) return state;
          if (!costSelection && getEffectiveCbCost(player, 1, 'OTHER') > 0) {
            const effCb = getEffectiveCbCost(player, 1, 'OTHER');
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ${pending.card?.name || 'มาร์กาเร็ต'}`,
              `จ่าย Counter Blast (${effCb}) เพื่อปิดอินเตอร์เซปต์คู่แข่งและล็อกแถวหน้าคู่แข่งไม่ให้ Stand ในเทิร์นถัดไป`,
              [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }],
              action,
              true
            );
            return nextState;
          }
          if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
          opponent.cannotInterceptThisTurn = true;
          const lockedNames: string[] = [];
          (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).forEach((fz) => {
            const fu = opponent.rearguards[fz as keyof typeof opponent.rearguards];
            if (fu) {
              fu.cannotStandNextStandPhase = true;
              lockedNames.push(fu.card.name);
            }
          });
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🔒 สกิล [AUTO][RC] ของ [${pending.card?.name || 'มาร์กาเร็ต'}]: จ่าย [CB(1)] ➔ คู่แข่งห้ามอินเตอร์เซปต์ในเทิร์นนี้ และแถวหน้าคู่แข่ง (${lockedNames.join(', ') || 'ไม่มี'}) จะไม่สามารถ [Stand] ใน Stand Phase ถัดไป!`,
            'SKILL'
          );
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'FESTOSO_PLACE': {
          // Step 1: If topCards not yet peeked, pay CB(1) and reveal top 3
          if (!pending.topCards) {
            if (!costSelection && getEffectiveCbCost(player, 1, 'OTHER') > 0) {
              const effCb = getEffectiveCbCost(player, 1, 'OTHER');
              nextState.pendingCostPrompt = buildCostPrompt(
                playerId,
                `จ่าย COST: ${pending.card?.name || 'เฟสโทโซ·ดราก้อน'}`,
                `จ่าย Counter Blast (${effCb}) เพื่อดูการ์ดใบบนสุดของกอง 3 ใบ`,
                [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }],
                action,
                true
              );
              return nextState;
            }
            if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
            const top3 = player.deck.splice(0, Math.min(3, player.deck.length));
            if (top3.length === 0) {
              nextState.pendingStoicheiaSkill = null;
              return nextState;
            }
            nextState.pendingStoicheiaSkill = {
              ...pending,
              topCards: top3,
            };
            return nextState;
          }

          // Step 2: Pick <=1 unit grade<=3 (or Mystiark Habitat -> Hand) from pending.topCards
          const top3 = [...pending.topCards];
          const tIdx = action.topIndex;
          if (tIdx !== undefined && tIdx >= 0 && tIdx < top3.length) {
            const picked = top3[tIdx];
            if (isMystiarkHabitat(picked)) {
              top3.splice(tIdx, 1);
              player.hand.push(picked);
              emitHandReveal(nextState, playerId, [picked], 'DECK');
              if (top3.length > 0) player.drop.push(...top3);
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `🎵 สกิล [AUTO] ของ [${pending.card?.name || 'เฟสโทโซ·ดราก้อน'}]: เลือก [${picked.name}] (CONT: นำขึ้นมือแทน) และทิ้งที่เหลือ ${top3.length} ใบ!`,
                'SKILL'
              );
              nextState.pendingStoicheiaSkill = null;
              return nextState;
            }
            if (!picked.cardType.includes('ORDER') && picked.cardType !== 'CREST' && picked.cardType !== 'G_UNIT' && picked.cardType !== 'MARKER' && picked.grade <= 3) {
              const destZ = action.targetRcZone;
              if (!destZ || destZ === 'VC') return state;
              top3.splice(tIdx, 1);
              if (top3.length > 0) player.drop.push(...top3);
              overwriteRcByAbility(nextState, playerId, destZ, {
                instanceId: `unit-festoso-${playerId}-${Date.now()}`,
                card: picked,
                zone: destZ,
                isRested: false,
                tempPower: 0,
                tempCritical: 0,
                placedThisTurn: true,
                hasTemporaryBoostUntilEot: true,
              });
              triggerRcCallByAbilitySkills(nextState, playerId, picked, destZ, false);
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `🎵 สกิล [AUTO] ของ [${pending.card?.name || 'เฟสโทโซ·ดราก้อน'}]: คอล [${picked.name}] ลง ${destZ.replace('RC_', '')} (ได้รับ "บูสท์" จนจบเทิร์น) และทิ้งที่เหลือ ${top3.length} ใบ!`,
                'CALL'
              );
              nextState.pendingStoicheiaSkill = null;
              return nextState;
            }
            return state;
          }
          // Chosen none: discard all top 3
          if (top3.length > 0) player.drop.push(...top3);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🎵 สกิล [AUTO] ของ [${pending.card?.name || 'เฟสโทโซ·ดราก้อน'}]: ไม่เลือกคอลการ์ดใด ทิ้งการ์ดที่ดูทั้งหมดลง Drop Zone`,
            'SKILL'
          );
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'DEPS_ELI_COST': {
          if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
          const sbCards = applySoulBlast(player, 1, costSelection?.sbIndices);
          if (!sbCards) return state;
          const cardName = pending.card?.name || 'เดปส์·เอลี';
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🌿 สกิล [AUTO][RC] ของ [${cardName}]: จ่าย COST [CB(1), SB(1)] เรียบร้อย!`,
            'SKILL'
          );
          if (getAvailableDragontreeMarkers(player).length > 0 && getEmptyDragontreeMarkerZones(player).length > 0) {
            nextState.pendingStoicheiaSkill = {
              playerId,
              kind: 'DEPS_ELI_MARKER',
              card: pending.card,
              zone: pZone,
              sourceZone: pZone,
            };
            return nextState;
          }
          nextState.pendingStoicheiaSkill = {
            playerId,
            kind: 'DEPS_ELI_SEARCH',
            card: pending.card,
            zone: pZone,
            sourceZone: pZone,
          };
          return nextState;
        }

        case 'DEPS_ELI_MARKER': {
          const cardName = pending.card?.name || 'เดปส์·เอลี';
          if (
            action.targetRcZone &&
            action.targetRcZone !== 'VC' &&
            !hasDragontreeMarkerOnZone(player, action.targetRcZone) &&
            getAvailableDragontreeMarkers(player).length > 0
          ) {
            if (placeDragontreeMarker(nextState, playerId, action.targetRcZone)) {
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `🌿 สกิลของ [${cardName}]: วางมาร์คเกอร์พฤกษามังกรลงบนช่อง ${action.targetRcZone.replace('RC_', '')}!`,
                'SKILL'
              );
            }
          }
          nextState.pendingStoicheiaSkill = {
            playerId,
            kind: 'DEPS_ELI_SEARCH',
            card: pending.card,
            zone: pZone,
            sourceZone: pZone,
          };
          return nextState;
        }

        case 'DEPS_ELI_SEARCH': {
          const cardName = pending.card?.name || 'เดปส์·เอลี';
          let maskMsg = 'ไม่หยิบการ์ดจากกอง';
          if (
            action.deckIndex !== undefined &&
            action.deckIndex >= 0 &&
            action.deckIndex < player.deck.length &&
            isMaskOfHydragrum(player.deck[action.deckIndex])
          ) {
            const maskCard = player.deck.splice(action.deckIndex, 1)[0];
            player.hand.push(maskCard);
            emitHandReveal(nextState, playerId, [maskCard], 'DECK');
            maskMsg = `ค้นหา [${maskCard.name}] ขึ้นมือ`;
          }
          shufflePlayerDeck(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🌿 สกิลของ [${cardName}]: ${maskMsg} และสับกองการ์ด!`,
            'SKILL'
          );
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'DEPS_ELI_PLACE': {
          const sIdx = action.soulIndices?.[0];
          if (sIdx === undefined || sIdx < 0 || sIdx >= player.soul.length) return state;
          if (!costSelection && getEffectiveCbCost(player, 1, 'OTHER') > 0) {
            const effCb = getEffectiveCbCost(player, 1, 'OTHER');
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ${pending.card?.name || 'เดปส์·เอลี'}`,
              `เลือกการ์ดหงายใน Damage Zone ${effCb} ใบเพื่อจ่าย Counter Blast (${effCb})`,
              [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }],
              action,
              true
            );
            return nextState;
          }
          if (!payCbWithDiscount(player, 1, 'OTHER', costSelection?.cbIndices)) return state;
          if (!applySoulBlast(player, 1, [sIdx])) return state;

          let markerMsg = '';
          if (action.targetRcZone && action.targetRcZone !== 'VC' && !hasDragontreeMarkerOnZone(player, action.targetRcZone) && getAvailableDragontreeMarkers(player).length > 0) {
            if (placeDragontreeMarker(nextState, playerId, action.targetRcZone)) {
              markerMsg = `วางมาร์คเกอร์พฤกษามังกรบน ${action.targetRcZone.replace('RC_', '')}`;
            }
          }
          let maskMsg = '';
          if (action.deckIndex !== undefined && action.deckIndex >= 0 && action.deckIndex < player.deck.length && isMaskOfHydragrum(player.deck[action.deckIndex])) {
            const maskCard = player.deck.splice(action.deckIndex, 1)[0];
            player.hand.push(maskCard);
            emitHandReveal(nextState, playerId, [maskCard], 'DECK');
            maskMsg = `ค้นหา [${maskCard.name}] ขึ้นมือ`;
          }
          shufflePlayerDeck(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🌿 สกิล [AUTO][RC] ของ [${pending.card?.name || 'เดปส์·เอลี'}]: จ่าย [CB(1), SB(1)] ➔ ${[markerMsg, maskMsg].filter(Boolean).join(' และ ') || 'สับกองการ์ด'}!`,
            'SKILL'
          );
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'MYSTIARK_HABITAT_ORDER': {
          const top7 = [...(pending.topCards || [])];
          const tIdx = action.topIndex;
          const vgGrade = player.vanguard?.card.grade ?? 0;
          if (tIdx !== undefined && tIdx >= 0 && tIdx < top7.length) {
            const cand = top7[tIdx];
            const validTarget =
              cand.grade <= vgGrade &&
              (isMystiarkHabitat(cand) ||
                (!cand.cardType.includes('ORDER') && cand.cardType !== 'CREST' && cand.cardType !== 'G_UNIT' && cand.cardType !== 'MARKER'));
            if (!validTarget) return state;
            if (isMystiarkHabitat(cand)) {
              top7.splice(tIdx, 1);
              player.hand.push(cand);
              emitHandReveal(nextState, playerId, [cand], 'DECK');
              player.deck.push(...top7);
              shufflePlayerDeck(nextState, playerId);
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `🌿 เล่น Order [${pending.orderCard?.name || 'มิสทีอาร์ค·ฮาบิแทท'}]: เลือก [${cand.name}] (CONT: นำขึ้นมือแทน) และสับกองการ์ด!`,
                'SKILL'
              );
              nextState.pendingStoicheiaSkill = null;
              return nextState;
            }
            const destZ = action.targetRcZone;
            if (!destZ || destZ === 'VC') return state;
            top7.splice(tIdx, 1);
            player.deck.push(...top7);
            shufflePlayerDeck(nextState, playerId);
            overwriteRcByAbility(nextState, playerId, destZ, {
              instanceId: `unit-mystiark-${playerId}-${Date.now()}`,
              card: cand,
              zone: destZ,
              isRested: false,
              tempPower: 0,
              tempCritical: 0,
              placedThisTurn: true,
            });
            triggerRcCallByAbilitySkills(nextState, playerId, cand, destZ, false);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `🌿 เล่น Order [${pending.orderCard?.name || 'มิสทีอาร์ค·ฮาบิแทท'}]: คอล [${cand.name}] ลง ${destZ.replace('RC_', '')} และสับกองการ์ด!`,
              'CALL'
            );
            nextState.pendingStoicheiaSkill = null;
            return nextState;
          }
          player.deck.push(...top7);
          shufflePlayerDeck(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🌿 เล่น Order [${pending.orderCard?.name || 'มิสทีอาร์ค·ฮาบิแทท'}]: ไม่เลือกคอลการ์ดใด และสับกองการ์ด!`,
            'SKILL'
          );
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'LIANORN_G3_ACT': {
          const hIdx = action.handIndex;
          if (hIdx === undefined || hIdx < 0 || hIdx >= player.hand.length) return state;
          const chosenCard = player.hand[hIdx];
          const vgGrade = player.vanguard?.card.grade ?? 3;
          const isCallMode = action.callOrDiscardMode === 'CALL';
          if (isCallMode) {
            const destZ = action.targetRcZone;
            if (
              !destZ ||
              destZ === 'VC' ||
              chosenCard.cardType.includes('ORDER') ||
              chosenCard.cardType === 'CREST' ||
              chosenCard.cardType === 'G_UNIT' ||
              chosenCard.cardType === 'MARKER' ||
              chosenCard.grade > vgGrade
            ) {
              return state;
            }
            player.hand.splice(hIdx, 1);
            overwriteRcByAbility(nextState, playerId, destZ, {
              instanceId: `unit-lianorn-act-${playerId}-${Date.now()}`,
              card: chosenCard,
              zone: destZ,
              isRested: false,
              tempPower: 0,
              tempCritical: 0,
              placedThisTurn: true,
            });
            triggerRcCallByAbilitySkills(nextState, playerId, chosenCard, destZ, true);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `🌸 สกิล [ACT][VC] ของ [เลียร์นอร์น]: คอล [${chosenCard.name}] จากมือลง ${destZ.replace('RC_', '')}!`,
              'CALL'
            );
          } else {
            player.hand.splice(hIdx, 1);
            player.drop.push(chosenCard);
            nextState.logs = logEvent(
              nextState.logs,
              playerId,
              player.name,
              `🌸 สกิล [ACT][VC] ของ [เลียร์นอร์น]: ทิ้ง [${chosenCard.name}] จากบนมือลง Drop Zone`,
              'SKILL'
            );
          }
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'LIANORN_G3_ATTACK': {
          const sIdx = action.soulIndices?.[0];
          const hIdx = action.handIndex;
          const vg = player.vanguard;
          if (!vg || !nextState.currentAttack || sIdx === undefined || hIdx === undefined) return state;
          if (sIdx < 0 || sIdx >= player.soul.length || hIdx < 0 || hIdx >= player.hand.length) return state;
          applySoulBlast(player, 1, [sIdx]);
          const discarded = player.hand.splice(hIdx, 1)[0];
          player.drop.push(discarded);

          const existingBoosters = new Set<UnitZone>(nextState.currentAttack.boostZones || []);
          const existingIds = new Set<string>(nextState.currentAttack.boostUnitInstanceIds || []);
          let addedPwr = 0;
          (['RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).forEach((bz) => {
            const bu = player.rearguards[bz as keyof typeof player.rearguards];
            if (bu && !bu.isRested && canUnitBoost(bu, vg, player)) {
              bu.isRested = true;
              const bp = calculateUnitPower(bu, bz, player, true);
              addedPwr += bp;
              nextState.currentAttack!.totalAttackerPower += bp;
              nextState.currentAttack!.boostPowerContributed = (nextState.currentAttack!.boostPowerContributed || 0) + bp;
              existingBoosters.add(bz);
              existingIds.add(bu.instanceId);
              player.vgBoostCountThisTurn = (player.vgBoostCountThisTurn || 0) + 1;
            }
          });
          const totalBoostCount = existingBoosters.size;
          nextState.currentAttack.boostZones = Array.from(existingBoosters);
          nextState.currentAttack.boostUnitInstanceIds = Array.from(existingIds);
          nextState.currentAttack.lianornMultiBoostKind = 'LIANORN_G3';
          nextState.currentAttack.lianornBoostCount = totalBoostCount;
          let driveBonusLog = '';
          if (totalBoostCount >= 3) {
            nextState.currentAttack.driveCount += 1;
            nextState.currentAttack.remainingDrives += 1;
            driveBonusLog = ' และได้รับ [Drive]+1!';
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🌸 สกิล [AUTO][VC] ของ [${vg.card.name}]: จ่าย [SB(1), ทิ้ง ${discarded.name}] ➔ บูสต์ด้วยแถวหลังรวม ${totalBoostCount} ใบ (+${addedPwr.toLocaleString()} Power)${driveBonusLog}`,
            'SKILL'
          );
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'LIANORN_G3_STAND_END': {
          const backZones: UnitZone[] = ['RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'];
          const chosenZones = Array.from(new Set(action.targetUnitZones || []))
            .filter((z) => backZones.includes(z) && Boolean(player.rearguards[z as keyof typeof player.rearguards]))
            .slice(0, 2);
          const stoodFromRest: UnitZone[] = [];
          chosenZones.forEach((z) => {
            const u = player.rearguards[z as keyof typeof player.rearguards];
            if (u) {
              if (u.isRested) stoodFromRest.push(z);
              u.isRested = false;
            }
          });
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🌸 สกิล [AUTO][VC] ของ [${pending.card?.name || 'เลียร์นอร์น'}]: สั่ง [Stand] เรียร์การ์ดแถวหลัง (${chosenZones.map((z) => z.replace('RC_', '')).join(', ') || 'ไม่ได้เลือก'})!`,
            'SKILL'
          );
          if (stoodFromRest.length > 0 && pending.card) {
            queueLusterImpartOnStand(nextState, playerId, stoodFromRest, pending.card, pending.vgBattlePower);
          }
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'LIANORN_MASQUES_ACT': {
          const vg = player.vanguard;
          if (!vg || !isLianornMasquesCard(vg.card) || player.lianornMasquesActUsedThisTurn) return state;
          const src = action.removeSource;
          const idx = action.removeIndex;
          if (!src || idx === undefined || idx < 0) return state;
          let removedCard: Card | null = null;
          if (src === 'HAND' && idx < player.hand.length) {
            const c = player.hand[idx];
            if (isLianornName(c) && c.name !== vg.card.name) removedCard = player.hand.splice(idx, 1)[0];
          } else if (src === 'SOUL' && idx < player.soul.length) {
            const c = player.soul[idx];
            if (isLianornName(c) && c.name !== vg.card.name) removedCard = player.soul.splice(idx, 1)[0];
          } else if (src === 'DROP' && idx < player.drop.length) {
            const c = player.drop[idx];
            if (isLianornName(c) && c.name !== vg.card.name) removedCard = player.drop.splice(idx, 1)[0];
          }
          if (!removedCard) return state;
          player.removedFromGameZone.push(removedCard);

          let callMsg = '';
          const di = action.dropIndex;
          const destZ = action.targetRcZone;
          if (di !== undefined && di >= 0 && di < player.drop.length && destZ && destZ !== 'VC') {
            const cand = player.drop[di];
            if (!cand.cardType.includes('ORDER') && cand.cardType !== 'CREST' && cand.cardType !== 'G_UNIT' && cand.cardType !== 'MARKER' && cand.grade <= 1) {
              const called = player.drop.splice(di, 1)[0];
              overwriteRcByAbility(nextState, playerId, destZ, {
                instanceId: `unit-lianorn-masques-call-${playerId}-${Date.now()}`,
                card: called,
                zone: destZ,
                isRested: false,
                tempPower: 0,
                tempCritical: 0,
                placedThisTurn: true,
              });
              triggerRcCallByAbilitySkills(nextState, playerId, called, destZ, false);
              callMsg = `, คอล [${called.name}] จากดรอปลง ${destZ.replace('RC_', '')}`;
            }
          }

          let retireMsg = '';
          if (action.targetOppRcZone && action.targetOppRcZone !== 'VC') {
            const victim = opponent.rearguards[action.targetOppRcZone as keyof typeof opponent.rearguards];
            if (victim && !isProtectedFromOpponentChoice(opponent, action.targetOppRcZone)) {
              const moved = disposeLeavingRcUnit(nextState, opponentId, victim, 'DROP');
              if (moved) {
                triggerLeaveRcCyberDraw(nextState, opponentId, victim);
                triggerLuminosityRetire(nextState, opponentId, victim);
              }
              opponent.rearguards[action.targetOppRcZone as keyof typeof opponent.rearguards] = null;
              retireMsg = ` และรีไทร์ [${victim.card.name}] ของคู่แข่ง`;
            }
          }
          player.lianornMasquesActUsedThisTurn = true;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🎭 สกิล [ACT][VC] ของ [${vg.card.name}]: นำ [${removedCard.name}] ออกจากเกม${callMsg}${retireMsg}!`,
            'SKILL'
          );
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'LIANORN_MASQUES_ATTACK': {
          const vg = player.vanguard;
          if (!vg || !nextState.currentAttack) return state;
          const existingBoosters = new Set<UnitZone>(nextState.currentAttack.boostZones || []);
          const existingIds = new Set<string>(nextState.currentAttack.boostUnitInstanceIds || []);
          const slotsLeft = Math.max(0, 3 - existingBoosters.size);
          const pickedZones = Array.from(new Set(action.targetUnitZones || []))
            .filter((z) => {
              const u = player.rearguards[z as keyof typeof player.rearguards];
              return (
                (z === 'RC_BACK_LEFT' || z === 'RC_BACK_CENTER' || z === 'RC_BACK_RIGHT') &&
                !existingBoosters.has(z) &&
                Boolean(u && !u.isRested && canUnitBoost(u, vg, player))
              );
            })
            .slice(0, slotsLeft);
          let addedPwr = 0;
          pickedZones.forEach((bz) => {
            const bu = player.rearguards[bz as keyof typeof player.rearguards];
            if (bu && !bu.isRested) {
              bu.isRested = true;
              const bp = calculateUnitPower(bu, bz, player, true);
              addedPwr += bp;
              nextState.currentAttack!.totalAttackerPower += bp;
              nextState.currentAttack!.boostPowerContributed = (nextState.currentAttack!.boostPowerContributed || 0) + bp;
              existingBoosters.add(bz);
              existingIds.add(bu.instanceId);
              player.vgBoostCountThisTurn = (player.vgBoostCountThisTurn || 0) + 1;
            }
          });
          nextState.currentAttack.boostZones = Array.from(existingBoosters);
          nextState.currentAttack.boostUnitInstanceIds = Array.from(existingIds);
          nextState.currentAttack.lianornMultiBoostKind = 'LIANORN_MASQUES';
          nextState.currentAttack.lianornBoostCount = existingBoosters.size;
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🎭 สกิล [AUTO][VC] ของ [${vg.card.name}]: บูสต์ด้วยยูนิตแถวหลัง ${pickedZones.length} ใบ (รวม ${existingBoosters.size} ใบ / +${addedPwr.toLocaleString()} Power)!`,
            'SKILL'
          );
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'LIANORN_MASQUES_STAND_END': {
          const allRc: UnitZone[] = ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'];
          const chosenZones = Array.from(new Set(action.targetUnitZones || []))
            .filter((z) => allRc.includes(z) && Boolean(player.rearguards[z as keyof typeof player.rearguards]))
            .slice(0, 2);
          if (chosenZones.length === 0) return state;
          if (!costSelection && getEffectiveCbCost(player, 1, 'VANGUARD') > 0) {
            const effCb = getEffectiveCbCost(player, 1, 'VANGUARD');
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ${pending.card?.name || 'เลียร์นอร์น·มาสก์ส'}`,
              `จ่าย Counter Blast (${effCb}) เพื่อ [Stand] เรียร์การ์ด ${chosenZones.length} ใบ`,
              [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }],
              action,
              true
            );
            return nextState;
          }
          if (!payCbWithDiscount(player, 1, 'VANGUARD', costSelection?.cbIndices)) return state;
          const stoodFromRest: UnitZone[] = [];
          chosenZones.forEach((z) => {
            const u = player.rearguards[z as keyof typeof player.rearguards];
            if (u) {
              if (u.isRested) stoodFromRest.push(z);
              u.isRested = false;
            }
          });
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🎭 สกิล [AUTO][VC] ของ [${pending.card?.name || 'เลียร์นอร์น·มาสก์ส'}]: จ่าย [CB(1)] ➔ [Stand] เรียร์การ์ด ${chosenZones.map((z) => z.replace('RC_', '')).join(', ')}!`,
            'SKILL'
          );
          if (stoodFromRest.length > 0 && pending.card) {
            queueLusterImpartOnStand(nextState, playerId, stoodFromRest, pending.card, pending.vgBattlePower);
          }
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'LIANORN_VIVACE_STAND_END': {
          const allUnitsZones: UnitZone[] = ['VC', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'];
          const chosenZones = Array.from(new Set(action.targetUnitZones || []))
            .filter((z) => allUnitsZones.includes(z) && Boolean(z === 'VC' ? player.vanguard : player.rearguards[z as keyof typeof player.rearguards]))
            .slice(0, 3);
          if (chosenZones.length === 0) return state;
          if (!costSelection && getEffectiveCbCost(player, 1, 'VANGUARD') > 0) {
            const effCb = getEffectiveCbCost(player, 1, 'VANGUARD');
            nextState.pendingCostPrompt = buildCostPrompt(
              playerId,
              `จ่าย COST: ${pending.card?.name || 'เลียร์นอร์น·วิวาเช่'}`,
              `จ่าย Counter Blast (${effCb}) เพื่อ [Stand] ยูนิต ${chosenZones.length} ใบ (+5,000 / ไดรฟ์-1)`,
              [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }],
              action,
              true
            );
            return nextState;
          }
          if (!payCbWithDiscount(player, 1, 'VANGUARD', costSelection?.cbIndices)) return state;
          const stoodFromRest: UnitZone[] = [];
          const stoodNames: string[] = [];
          chosenZones.forEach((z) => {
            const u = z === 'VC' ? player.vanguard : player.rearguards[z as keyof typeof player.rearguards];
            if (u) {
              if (u.isRested && z !== 'VC') stoodFromRest.push(z);
              u.isRested = false;
              u.tempPower += 5000;
              if (z === 'VC') {
                player.vgDriveModifierThisTurn = (player.vgDriveModifierThisTurn || 0) - 1;
              }
              stoodNames.push(u.card.name);
            }
          });
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🌸 <UnisonDress> [${pending.card?.name || 'เลียร์นอร์น·วิวาเช่'}]: จ่าย [CB(1)] ➔ [Stand] [${stoodNames.join(', ')}], ทั้งหมดได้รับ [Power]+5,000 / ไดรฟ์-1 จนจบเทิร์น!`,
            'SKILL'
          );
          if (stoodFromRest.length > 0 && pending.card) {
            queueLusterImpartOnStand(nextState, playerId, stoodFromRest, pending.card, pending.vgBattlePower);
          }
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'ROSARIUM_ATTACK': {
          const atkZone = pZone || nextState.currentAttack?.attackerZone;
          const backZ = action.targetUnitZone;
          if (!atkZone || atkZone === 'VC' || !backZ || backZ === atkZone) return state;
          const atkUnit = player.rearguards[atkZone as keyof typeof player.rearguards];
          const backUnit = player.rearguards[backZ as keyof typeof player.rearguards];
          if (!atkUnit || !backUnit) return state;
          const gain = calculateUnitPower(backUnit, backZ, player, true);
          atkUnit.tempPower += gain;
          if (nextState.currentAttack && nextState.currentAttack.attackerZone === atkZone) {
            nextState.currentAttack.totalAttackerPower += gain;
            nextState.currentAttack.rosariumBattlePowerBonus = (nextState.currentAttack.rosariumBattlePowerBonus || 0) + gain;
            nextState.currentAttack.rosariumAttackerInstanceId = atkUnit.instanceId;
          }
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `🌹 สกิล [AUTO][RC] ของ [${atkUnit.card.name}]: เลือก [${backUnit.card.name}] ➔ ได้รับ [Power]+${gain.toLocaleString()} จนจบการต่อสู้!`,
            'SKILL'
          );
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'LUSTER_STAND': {
          const lz = pZone;
          const sIdx = action.soulIndices?.[0];
          if (!lz || lz === 'VC' || sIdx === undefined || sIdx < 0 || sIdx >= player.soul.length) return state;
          const lu = player.rearguards[lz as keyof typeof player.rearguards];
          if (!lu || lu.lusterStoodUsedThisTurn) return state;
          applySoulBlast(player, 1, [sIdx]);
          lu.lusterStoodUsedThisTurn = true;
          lu.tempPower += 5000;
          const drawn = drawCardFromDeckToHand(nextState, playerId);
          nextState.logs = logEvent(
            nextState.logs,
            playerId,
            player.name,
            `✦ สกิล [AUTO][RC] 1/Turn ของ [${lu.card.name}]: จ่าย [SB(1)] ➔ จั่วการ์ด 1 ใบ${drawn ? ` (${drawn.name})` : ''} และได้รับ [Power]+5,000 จนจบเทิร์น!`,
            'SKILL'
          );
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'ALANA_BOOST_END': {
          const az = pending.boostedZone || pZone;
          if (az && az !== 'VC') {
            const booster = player.rearguards[az as keyof typeof player.rearguards];
            if (booster) {
              player.soul.push(booster.card);
              player.rearguards[az as keyof typeof player.rearguards] = null;
              triggerLeaveRcCyberDraw(nextState, playerId, booster);
              const tz = action.targetUnitZone || 'VC';
              const tu = tz === 'VC' ? player.vanguard : player.rearguards[tz as keyof typeof player.rearguards];
              if (tu) {
                tu.tempPower += 2000;
                nextState.logs = logEvent(
                  nextState.logs,
                  playerId,
                  player.name,
                  `🌸 สกิล [AUTO][RC] ของ [${booster.card.name}]: นำตนเองเข้าสู่โซล ➔ มอบ [Power]+2,000 ให้ [${tu.card.name}] จนจบเทิร์น!`,
                  'SKILL'
                );
              }
            }
          }
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'ELENTIS_EOT': {
          if (pZone && pZone !== 'VC' && action.confirm !== false) {
            const eu = player.rearguards[pZone as keyof typeof player.rearguards];
            if (eu && (player.vgBoostCountThisTurn || 0) >= 3) {
              const moved = disposeLeavingRcUnit(nextState, playerId, eu, 'DROP');
              if (moved) {
                triggerLeaveRcCyberDraw(nextState, playerId, eu);
                triggerLuminosityRetire(nextState, playerId, eu);
              }
              player.rearguards[pZone as keyof typeof player.rearguards] = null;
              const drawn = drawCardFromDeckToHand(nextState, playerId);
              let ccMsg = '';
              if (!player.damage.some((d) => d.isFaceUp) && player.damage.some((d) => !d.isFaceUp)) {
                const ccIdx = action.damageIndex !== undefined && action.damageIndex >= 0 && action.damageIndex < player.damage.length && !player.damage[action.damageIndex].isFaceUp
                  ? [action.damageIndex]
                  : undefined;
                const flipped = applyCounterCharge(player, 1, ccIdx);
                if (flipped.length > 0) ccMsg = ' และไม่มีดาเมจหงาย ➔ [C-Charge(1)]!';
              }
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                `🎶 สกิล [AUTO][RC] ของ [${eu.card.name}]: รีไทร์ตนเอง ➔ จั่วการ์ด 1 ใบ${drawn ? ` (${drawn.name})` : ''}${ccMsg}`,
                'SKILL'
              );
            }
          }
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }

        case 'BUD_BLESSING_HIT': {
          if (pZone && pZone !== 'VC' && action.confirm !== false) {
            const unit = player.rearguards[pZone as keyof typeof player.rearguards];
            if (unit && unit.grantedBudBlessingUntilEot) {
              const moved = disposeLeavingRcUnit(nextState, playerId, unit, 'HAND');
              player.rearguards[pZone as keyof typeof player.rearguards] = null;
              nextState.logs = logEvent(
                nextState.logs,
                playerId,
                player.name,
                moved
                  ? `🌱 สกิล [คำอวยพรแก่เหล่าดอกตูม]: [${unit.card.name}] โจมตีฮิท ➔ นำกลับขึ้นมือ!`
                  : `🌱 สกิล [คำอวยพรแก่เหล่าดอกตูม]: [${unit.card.name}] ออกจากสนาม (โทเคนถูกลบออก)!`,
                'SKILL'
              );
            }
          }
          nextState.pendingStoicheiaSkill = null;
          return nextState;
        }
      }
      nextState.pendingStoicheiaSkill = null;
      return nextState;
    }

    case 'STO_SKILL_CANCEL': {
      const pending = nextState.pendingStoicheiaSkill;
      if (!pending || pending.playerId !== playerId) return state;
      if (pending.kind === 'MYSTIARK_HABITAT_ORDER' && pending.topCards && pending.topCards.length > 0) {
        player.deck.push(...pending.topCards);
        shufflePlayerDeck(nextState, playerId);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🌿 เล่น Order [${pending.orderCard?.name || 'มิสทีอาร์ค·ฮาบิแทท'}]: ไม่เลือกคอลการ์ดใด และสับกองการ์ด!`,
          'SKILL'
        );
      }
      if (pending.kind === 'FESTOSO_PLACE' && pending.topCards && pending.topCards.length > 0) {
        player.drop.push(...pending.topCards);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🎵 สกิลของ [${pending.card?.name || 'เฟสโทโซ·ดราก้อน'}]: ไม่เลือกคอลการ์ดใด ทิ้งการ์ดที่ดูทั้งหมดลง Drop Zone`,
          'SKILL'
        );
      }
      if (pending.kind === 'DEPS_ELI_MARKER') {
        nextState.pendingStoicheiaSkill = {
          playerId,
          kind: 'DEPS_ELI_SEARCH',
          card: pending.card,
          zone: pending.zone,
          sourceZone: pending.sourceZone,
        };
        return nextState;
      }
      if (pending.kind === 'DEPS_ELI_SEARCH') {
        shufflePlayerDeck(nextState, playerId);
        nextState.logs = logEvent(
          nextState.logs,
          playerId,
          player.name,
          `🌿 สกิลของ [${pending.card?.name || 'เดปส์·เอลี'}]: ไม่หยิบการ์ดจากกอง และสับกองการ์ด!`,
          'SKILL'
        );
      }
      if (pending.kind === 'LIANORN_G3_ATTACK' && nextState.currentAttack && nextState.currentAttack.boostZones && nextState.currentAttack.boostZones.length >= 1) {
        nextState.currentAttack.lianornMultiBoostKind = 'LIANORN_G3';
        nextState.currentAttack.lianornBoostCount = nextState.currentAttack.boostZones.length;
      }
      if (pending.kind === 'LIANORN_MASQUES_ATTACK' && nextState.currentAttack && nextState.currentAttack.boostZones && nextState.currentAttack.boostZones.length >= 1) {
        nextState.currentAttack.lianornMultiBoostKind = 'LIANORN_MASQUES';
        nextState.currentAttack.lianornBoostCount = nextState.currentAttack.boostZones.length;
      }
      nextState.pendingStoicheiaSkill = null;
      return nextState;
    }

    default:
      return state;
  }
}
