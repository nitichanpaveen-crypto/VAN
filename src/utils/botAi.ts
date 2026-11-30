import {
  RoomState,
  GameAction,
  UnitZone,
  Card,
  FieldUnit,
  PlayerField,
  PendingCostPrompt,
  ResolvedCostSelection,
  SimultaneousSkillEntry,
  SimultaneousSkillKind,
} from '../types/game';
import {
  calculateUnitPower,
  evaluateSimultaneousSkillReadiness,
  canUnitBoost,
  hasCyberEndCrest,
  hasCyberDragonClanOrName,
  isCyberDragonName,
  isCyberName,
  isGoAheadMikani,
  getGenerationBreakCount,
  isProtectedFromOpponentChoice,
  isValstraxName,
  isWrathValstrax,
  isBaseG3Valstrax,
  isEpiothOrLudrothName,
  isRuinedPinnacleName,
  isRuinedPinnacleG3,
  isRuinedPinnacleG2,
  isLudrothG1,
  isKingLudroth,
  isVelocidrome,
  canPayCbWithDiscount,
  isSentinelCard,
  isElementariaSanctitude,
  canPlayElementariaSanctitude,
  hasTripleDrive,
  isFrontRowZone,
  canAttackerTargetZone,
  isLuardName,
  hasLuardCrest,
  hasRitual,
  hasRitualAbility,
  countFieldRitualUnits,
  countRitualGrade1InDrop,
  getTolpazEligibleRideDeckCards,
  getEffectiveDropGrade,
  getFaceUpGZoneCount,
  canTriggerPersonaRide,
  pickNormalFirstFaceUpDamageIndices,
  pickSmartBotCallZone,
  scoreBotCalledUnit,
  shouldPreferBackRowForCard,
  isAlmajestarName,
  isAstroeaName,
  isMasquesName,
  isDragontreeName,
  isMaskOfHydragrum,
  isBicoMasquesCard,
  isUnicaCard,
  isTriggerCard,
  hasCriticalInBindZone,
  getUnitCritical,
  getEmptyDragontreeMarkerZones,
  hasDragontreeMarkerOnZone,
  getSameColumnRcZones,
  canActivateMaskFromDrop,
  isLianornName,
  isGranfiaName,
  isLianornG3Card,
  isLianornMasquesCard,
  isLianornVivaceCard,
  isUnitInUnisonDress,
  isPlantTokenCard,
  isElmedaCard,
  isMystiarkHabitat,
  isLenaTriggerCard,
  isBlessfavorOt,
  getAvailableDragontreeMarkers,
  getAvailablePlantTokens,
} from './gameLogic';

export interface BotMemory {
  gamesPlayed: number;
  botWins: number;
  botLosses: number;
  playerAvgDamageTaken: number;
  playerHighPowerThreatCount: number;
  playerCritThreatSeen: number;
  lastResult: 'BOT_WIN' | 'PLAYER_WIN' | null;
}

const BOT_MEMORY_KEY = 'vanguard_bot_memory_v1';

const DEFAULT_BOT_MEMORY: BotMemory = {
  gamesPlayed: 0,
  botWins: 0,
  botLosses: 0,
  playerAvgDamageTaken: 0,
  playerHighPowerThreatCount: 0,
  playerCritThreatSeen: 0,
  lastResult: null,
};

export function loadBotMemory(): BotMemory {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ...DEFAULT_BOT_MEMORY };
    }
    const raw = window.localStorage.getItem(BOT_MEMORY_KEY);
    if (!raw) return { ...DEFAULT_BOT_MEMORY };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_BOT_MEMORY, ...parsed };
  } catch {
    return { ...DEFAULT_BOT_MEMORY };
  }
}

export function saveBotMemory(memory: BotMemory): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(BOT_MEMORY_KEY, JSON.stringify(memory));
  } catch {
    // ignore storage quota errors
  }
}

export function recordBotMatchResult(
  botWon: boolean,
  botDamage: number,
  playerDamage: number,
  sawCritOrHighPower: boolean = false
): BotMemory {
  const prev = loadBotMemory();
  const nextGames = prev.gamesPlayed + 1;
  const totalPlayerDmg = prev.playerAvgDamageTaken * prev.gamesPlayed + playerDamage;
  const updated: BotMemory = {
    gamesPlayed: nextGames,
    botWins: prev.botWins + (botWon ? 1 : 0),
    botLosses: prev.botLosses + (botWon ? 0 : 1),
    playerAvgDamageTaken: Number((totalPlayerDmg / nextGames).toFixed(2)),
    playerHighPowerThreatCount: prev.playerHighPowerThreatCount + (sawCritOrHighPower || botDamage >= 5 ? 1 : 0),
    playerCritThreatSeen: prev.playerCritThreatSeen + (sawCritOrHighPower ? 1 : 0),
    lastResult: botWon ? 'BOT_WIN' : 'PLAYER_WIN',
  };
  saveBotMemory(updated);
  return updated;
}

// ============================================================================
// MASTER BOT AI MODULES (1-7)
// ============================================================================

export interface InferredOpponentHandInfo {
  handCount: number;
  knownNonSentinelCards: number;
  knownSentinels: number;
  observedSentinelsSpent: number;
  estimatedSentinelProbability: number;
  estimatedShieldValue: number;
  knownPersonaThreat: boolean;
}

/**
 * Module 1: Opponent Hand & Public Information Tracker
 * Infers known cards held in opponent's hand from logs and visible public zones
 * (drop, bind, damage, field, soul, removed) without peeking at hidden cards.
 */
export function inferOpponentHand(
  state: RoomState,
  botPlayerId: string,
  opponentField: PlayerField
): InferredOpponentHandInfo {
  const oppId = opponentField.id;
  const handCount = opponentField.hand.length;

  const sentinelSpentCount =
    opponentField.drop.filter((c) => isSentinelCard(c)).length +
    opponentField.removedFromGameZone.filter((c) => isSentinelCard(c)).length +
    opponentField.damage.filter((d) => isSentinelCard(d.card)).length +
    opponentField.bindZone.filter((c) => isSentinelCard(c)).length +
    opponentField.guardianZone.filter((c) => isSentinelCard(c)).length;

  let knownSentinels = 0;
  let knownPersonaThreat = false;
  let knownShieldKnown = 0;
  let knownCount = 0;

  const oppVgName = opponentField.vanguard?.card.name || '';
  const oppLogs = state.logs.filter((l) => l.playerId === oppId);
  for (const entry of oppLogs.slice(-24)) {
    const msg = entry.message;
    if (msg.includes('นำขึ้นมือ') || msg.includes('เพิ่มเข้ามือ') || msg.includes('เข้าสู่มือ')) {
      knownCount = Math.min(handCount, knownCount + 1);
      if (msg.includes('TRIGGER') || msg.includes('ทริกเกอร์')) {
        knownShieldKnown += 15000;
      }
      if (oppVgName && msg.includes(oppVgName)) {
        knownPersonaThreat = true;
      }
      if (
        msg.includes('สปาร์คเคิล') ||
        msg.includes('เอเลเมนทาเรีย') ||
        msg.includes('รีเพลมาลิส') ||
        msg.includes('พิทักษ์')
      ) {
        knownSentinels = Math.min(4 - sentinelSpentCount, knownSentinels + 1);
      }
    }
  }

  const remainingSentinelsInPool = Math.max(0, 4 - sentinelSpentCount);
  const hiddenSlots = Math.max(0, handCount - knownCount);
  const deckPlusHand = Math.max(1, opponentField.deck.length + hiddenSlots);
  const rawProb =
    knownSentinels > 0
      ? 0.95
      : remainingSentinelsInPool > 0 && hiddenSlots > 0
        ? Math.min(0.85, 1 - Math.pow(1 - remainingSentinelsInPool / deckPlusHand, hiddenSlots))
        : 0;

  // Average vanguard hand card shield ~ 7,500 if unknown, plus known triggers
  const estimatedShieldValue = knownShieldKnown + hiddenSlots * 7500;

  return {
    handCount,
    knownNonSentinelCards: Math.max(0, knownCount - knownSentinels),
    knownSentinels,
    observedSentinelsSpent: sentinelSpentCount,
    estimatedSentinelProbability: Number(rawProb.toFixed(2)),
    estimatedShieldValue,
    knownPersonaThreat,
  };
}

export interface DeckTriggerStats {
  remainingDeck: number;
  remainingTriggers: number;
  remainingCrits: number;
  remainingFronts: number;
  remainingDraws: number;
  remainingHeals: number;
  hasOverTrigger: boolean;
  triggerRatio: number;
  critOrFrontRatio: number;
}

/**
 * Module 2: Deck Trigger Density & Probability Tracker
 */
export function computeDeckTriggerStats(botField: PlayerField): DeckTriggerStats {
  const deck = botField.deck;
  const remainingDeck = deck.length;
  let remainingCrits = 0;
  let remainingFronts = 0;
  let remainingDraws = 0;
  let remainingHeals = 0;
  let hasOverTrigger = false;

  for (const c of deck) {
    if (c.triggerType === 'CRITICAL') remainingCrits++;
    else if (c.triggerType === 'FRONT') remainingFronts++;
    else if (c.triggerType === 'DRAW') remainingDraws++;
    else if (c.triggerType === 'HEAL') remainingHeals++;
    else if (c.triggerType === 'OVER') hasOverTrigger = true;
  }

  const remainingTriggers =
    remainingCrits + remainingFronts + remainingDraws + remainingHeals + (hasOverTrigger ? 1 : 0);

  return {
    remainingDeck,
    remainingTriggers,
    remainingCrits,
    remainingFronts,
    remainingDraws,
    remainingHeals,
    hasOverTrigger,
    triggerRatio: remainingDeck > 0 ? remainingTriggers / remainingDeck : 0,
    critOrFrontRatio: remainingDeck > 0 ? (remainingCrits + remainingFronts + (hasOverTrigger ? 1 : 0)) / remainingDeck : 0,
  };
}

/**
 * Module 3: Archetype-Aware Board Unit Evaluation
 */
export function scoreBoardUnit(
  unit: FieldUnit,
  zone: UnitZone,
  field: PlayerField,
  isOwnerTurn: boolean
): number {
  const c = unit.card;
  let score = 20 + Math.round(calculateUnitPower(unit, zone, field, isOwnerTurn) / 1000);
  const name = c.name;
  const id = c.id;

  // Dragon Empire: Maha Nirvana / OverDress
  if (id === 'de-008' || name.includes('เอ็กซ์เปคเตอร์')) score += unit.isOverDressed ? 120 : 35;
  if (id === 'de-007' || name.includes('วาริเอนเต้')) score += unit.isOverDressed ? 110 : 35;
  if (id === 'de-013' || name.includes('เอสเพรัล')) score += unit.isOverDressed ? 105 : 30;
  if (id === 'de-006' || name === 'เวลรีนา') score += unit.isOverDressed ? 85 : 25;
  if (id === 'de-005' || name.includes('ทริคสตาร์') || name.includes('ทริกสตาร์')) score += 65;

  // Dragon Empire: Valstrax
  if (isWrathValstrax(c)) score += 130;
  if (isVelocidrome(c)) score += 90;
  if (isKingLudroth(c)) score += 85;
  if (isLudrothG1(c) || c.id.startsWith('de-epioth')) score += 55;

  // Uma Musume / Tachyon
  if (id.startsWith('jungle-pocket') || name.includes('พ็อกเก็จ')) score += 95;
  if (id.startsWith('daiwa-scarlet') || name.includes('สกาเล็ต')) score += 78;
  if (id.startsWith('manhattan-cafe') || name.includes('คาเฟ่')) score += 72;

  // Brandt Gate / Cyber Dragon
  if (id.startsWith('bg-cyber-jormungandr') || name.includes('จอร์มุงการ์ดร์')) score += 80;
  if (id.startsWith('bg-cyber-twin') || name === 'ไซเบอร์ ทวิน ดราก้อน') score += 78;
  if (id.startsWith('bg-chimeratech-megafleet') || name.includes('คิเมราเทค เมก้าฟลีต')) score += 74;
  if (id.startsWith('bg-cyber-nachster') || name.includes('แน็คสเตอร์')) score += 75;
  if (id.startsWith('bg-cyber-eternity') || name.includes('เอเทอร์นิตี้')) score += 72;

  // Keter Sanctuary / Dragheart, Luard
  if (id.startsWith('keter-morfessa') || name === 'แดรกวิซาร์ด, โมลเฟสซ่า') score += 92;
  if (id.startsWith('keter-solemnize-dragon') || name === 'โซเลมคลาซ์•ดราก้อน') score += 85;
  if (id.startsWith('keter-thesfalt') || name === 'อัศวินผู้นำทัพ เทสฟอลต์') score += 82;
  if (id.startsWith('keter-parilis') || name === 'เวทมนตร์แห่งลมหมุน พาริริส') score += 88;
  if (id.startsWith('keter-semias') || name === 'แดรกวิซาร์ด, เซมิอัส') score += 74;
  if (id.startsWith('keter-luminosity-wizard') || name === 'ลูมินอซิตี้•วิซาร์ด') score += unit.placedThisTurn ? 60 : 35;

  // Dark States / Almajestar & Masques
  if (id.startsWith('ds-servant-falcracia') || name.includes('ฟาลคราเซีย')) score += 92;
  if (id.startsWith('ds-clean-sweep') || name.includes('คลีนสวีป•ดราก้อน')) score += 88;
  if (id.startsWith('ds-astroea-g1') || name.includes('ชวาร์ต=สปาร์ด้า')) score += 78;
  if (id.startsWith('ds-demon-sheridder') || name.includes('เดม่อน•เชริเดอร์')) score += 76;
  if (id.startsWith('ds-skull-chemda') || name.includes('สกัล•เคมด้า')) score += 72;
  if (id.startsWith('ds-salgon') || name.includes('ซัลกอน')) score += 70;
  if (id.startsWith('ds-astroea-g2') || name.includes('ทูรัน=ไดน่า')) score += 68;
  if (id.startsWith('ds-irum-capricornus') || name.includes('แคพริคอร์นัส')) score += 65;
  if (id.startsWith('ds-kitschpeak-griffon') || name.includes('คิทช์พีค•กริฟฟอน')) score += 66;

  // Stoicheia / Lianorn & Plant Tokens
  if (id.startsWith('sto-luster-impart') || name.includes('ลัสเตอร์·อิมพาร์ท')) score += 90;
  if (id.startsWith('sto-rosarium-fairy') || name.includes('โรซาเรียม')) score += 82;
  if (id.startsWith('sto-elentis') || name.includes('เอเลนทีส')) score += 78;
  if (id.startsWith('sto-festoso-dragon') || name.includes('เฟสโทโซ')) score += 76;
  if (id.startsWith('sto-diantha') || name.includes('ไดอันธา')) score += 74;
  if (id.startsWith('sto-margaret') || name.includes('มาร์กาเร็ต')) score += 72;
  if (id.startsWith('sto-depths-eli') || name.includes('เดปส์·เอลี')) score += 72;
  if (id.startsWith('sto-raphaelos') || name.includes('ราฟีรอส')) score += 68;
  if (id.startsWith('sto-horuhoru-mushroom') || name.includes('โฮรุโฮรุ')) score += 60;
  if (isPlantTokenCard(c)) score += 48;

  if (unit.isOverDressed) score += 35;
  if (c.critical + unit.tempCritical >= 2) score += 45;
  if (zone === 'RC_FRONT_LEFT' || zone === 'RC_FRONT_RIGHT') score += 15;
  if (unit.isRested) score -= 20;

  return score;
}

function scoreDropRecoveryCard(card: Card): number {
  let score = 0;
  if (isSentinelCard(card)) score += 110;
  if (card.grade === 4) score += 90;
  if (isWrathValstrax(card)) score += 88;
  if (card.grade === 3 && !card.triggerType) score += 75;
  if (card.triggerType === 'HEAL') score += 68;
  if (card.triggerType === 'CRITICAL' || card.triggerType === 'FRONT') score += 55;
  if (card.cardType === 'SET_ORDER' || card.cardType === 'ORDER') score += 45;
  if (card.grade === 2) score += 40;
  if (card.grade === 1) score += 30;
  return score + (card.shield || 0) / 1000;
}

function scoreOpponentRearguardThreat(unit: FieldUnit, zone: UnitZone, opponentField: PlayerField): number {
  let score = scoreBoardUnit(unit, zone, opponentField, false);
  if (zone === 'RC_FRONT_LEFT' || zone === 'RC_FRONT_RIGHT') score += 25;
  return score;
}

/**
 * Module 4: Value-Preserving Discard Scoring (Higher = MORE valuable to KEEP, lower = BETTER to discard)
 */
function handKeepValueScore(card: Card, field: PlayerField, opponentField: PlayerField, isDesperate: boolean): number {
  const vg = field.vanguard?.card;
  const vgGrade = vg?.grade ?? 0;

  // Strictly protect Sentinels unless forced
  if (isSentinelCard(card)) {
    if (isElementariaSanctitude(card) && !canPlayElementariaSanctitude(field, opponentField).canPlay) {
      return isDesperate ? 120 : 180;
    }
    return 1000;
  }

  // OverTrigger: massive 50k shield & emergency guard
  if (card.triggerType === 'OVER') return 920;

  // Key Grade 4 or Persona Ride target (Grade 3 units with <Stride> cannot Persona Ride!)
  if (card.grade === 4 && (card.id === 'de-012' || card.name.includes('มหาเนอร์วานา'))) return 880;
  if (vg && card.grade === 3 && vgGrade === 3 && card.name === vg.name && canTriggerPersonaRide(card)) return 840;
  if (!isWrathValstrax(card) && card.grade === 3 && canTriggerPersonaRide(card) && field.rideDeck.some((r) => !r.isFaceUp && r.grade === 3 && r.name === card.name)) return 640;
  if (vg && (card.id === 'dressup-agnes' || card.name.includes('Experiment')) && vg.name.includes('ทาคิออน')) {
    return 850;
  }
  if (isWrathValstrax(card)) return field.hasRiddenWrathValstrax ? 830 : 250;

  // Active combo overDress pieces
  const hasTrickstarOrOd = Object.values(field.rearguards).some(
    (u) => u && (u.isOverDressed || u.card.id === 'de-005' || u.card.name.includes('ทริคสตาร์') || u.card.name.includes('ทริกสตาร์'))
  );
  if (card.id === 'de-008' && hasTrickstarOrOd) return 760;
  if ((card.id === 'de-007' || card.id === 'de-013') && hasTrickstarOrOd) return 720;

  // Stride fodder bonuses (Jormungandr / Eternal Sun / Solemnize Dragon give bonus when discarded for Stride cost)
  if (
    card.id.startsWith('bg-cyber-jormungandr') ||
    card.id.startsWith('bg-order-eternal-sun') ||
    card.id.startsWith('keter-solemnize-dragon')
  ) {
    return 145;
  }
  if (hasLuardCrest(field) && card.grade === 3 && isLuardName(card)) {
    const g3LuardCount = field.hand.filter((c) => c.grade === 3 && isLuardName(c)).length;
    // Keep 1 copy for Dragstrider's finisher cost if Dragstrider is still face-down; duplicates are lower priority
    const dragstriderStillAvailable = (field.gZone || []).some(
      (g) => !g.isFaceUp && (g.id.startsWith('gunit-dragstrider-luard') || g.name === 'แดรกสไตรเดอร์, ลูอาร์ด')
    );
    return dragstriderStillAvailable && g3LuardCount <= 1 ? 740 : 340;
  }
  // Dark States key pieces
  if (isBicoMasquesCard(card)) {
    const hasMask = field.hand.some(isMaskOfHydragrum) || field.drop.some(isMaskOfHydragrum);
    return vg && isBicoMasquesCard(vg) ? 850 : hasMask ? 870 : 690;
  }
  if (isMaskOfHydragrum(card)) {
    return vg && isBicoMasquesCard(vg) ? 310 : 750;
  }
  if (card.id.startsWith('ds-lamina') || card.name.includes('เลมีนา')) {
    return 470;
  }
  if (card.id.startsWith('ds-kitschpeak-griffon') && hasCriticalInBindZone(field)) {
    return 560;
  }
  if (
    card.id.startsWith('ds-astroea-g1') ||
    card.id.startsWith('ds-clean-sweep') ||
    card.id.startsWith('ds-servant-falcracia') ||
    card.id.startsWith('ds-demon-sheridder')
  ) {
    return 430;
  }
  if (isRuinedPinnacleName(card)) {
    return field.orderZone.some(isRuinedPinnacleName) ? 120 : 660;
  }

  // Stoicheia key pieces
  if (isLianornVivaceCard(card)) {
    return vg && isLianornName(vg) ? 890 : 710;
  }
  if (isLianornMasquesCard(card)) {
    const hasMask = field.hand.some(isMaskOfHydragrum) || field.drop.some(isMaskOfHydragrum);
    return vg && isLianornMasquesCard(vg) ? 850 : vg && isLianornName(vg) && hasMask ? 865 : 670;
  }
  if (card.id.startsWith('sto-margaret') || card.name.includes('มาร์กาเร็ต')) {
    return 475;
  }
  if (
    card.id.startsWith('sto-festoso-dragon') ||
    card.id.startsWith('sto-diantha') ||
    card.id.startsWith('sto-luster-impart') ||
    card.id.startsWith('sto-rosarium-fairy')
  ) {
    return 440;
  }
  if (isMystiarkHabitat(card)) return 435;
  if (card.id.startsWith('sto-order-bud-blessing') || card.name === 'คำอวยพรแก่เหล่าดอกตูม') return 410;

  // Triggers (keep shield value weighted — especially 15k+ guards vs G3 VG)
  if (card.triggerType === 'HEAL') return 600;
  if (card.triggerType === 'CRITICAL' || card.triggerType === 'FRONT') {
    const bonusShield = opponentField.vanguard && opponentField.vanguard.card.grade >= 3 && card.triggerType === 'FRONT' ? 85 : 15;
    return 490 + bonusShield;
  }
  if (card.triggerType === 'DRAW') {
    if (isLenaTriggerCard(card) && opponentField.vanguard && opponentField.vanguard.card.grade >= 3) return 495;
    return 350;
  }

  // Duplicate Set Order if we already have >= 2 in order zone
  if (card.cardType === 'SET_ORDER') {
    return field.orderZone.some((o) => o.id === card.id) ? 140 : 410;
  }
  if (card.cardType.includes('ORDER')) {
    return card.grade > vgGrade ? 210 : 430;
  }

  // Normal units: keep high shield / Velocidrome / King Ludroth / Trickstar / 15k-20k conditional guards
  if (isVelocidrome(card)) return 635;
  if (isKingLudroth(card)) return 610;
  if (
    (card.id.startsWith('keter-tolpaz') || card.name === 'สัตว์อัญมณีเหลือง ทอลพาส' || isElmedaCard(card)) &&
    getTolpazEligibleRideDeckCards(field).length >= 2
  ) {
    return 600;
  }
  if (card.id.startsWith('keter-preservation-angel') || card.name === 'พรีเซอเวชั่น•แองเจิล') return 585;
  if (card.id.startsWith('ds-kitschpeak-griffon') || card.name.includes('คิทช์พีค')) return 575;
  if (card.id === 'de-005') return 540;
  if (card.grade > vgGrade && vgGrade >= 2) return 220;

  return 260 + Math.round((card.shield || 0) / 100);
}

function pickBestHandDiscardIndex(
  hand: Card[],
  field: PlayerField,
  opponentField: PlayerField,
  excludeIndices: number[] = []
): number {
  const excluded = new Set(excludeIndices);
  let bestIdx = -1;
  let lowestKeep = Infinity;
  hand.forEach((c, idx) => {
    if (excluded.has(idx)) return;
    const score = handKeepValueScore(c, field, opponentField, false);
    if (score < lowestKeep) {
      lowestKeep = score;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

function isOrderPlayableFromHand(card: Card, vgGrade: number, vanguardCard?: Card): boolean {
  if (!card.cardType.includes('ORDER')) return false;
  if (card.grade > vgGrade) return false;
  if (
    card.id.startsWith('order-hopeful-stakes') ||
    card.id.startsWith('order-yayoi-sho') ||
    card.id.startsWith('order-satsuki-sho') ||
    card.name.includes('Hopeful Stakes') ||
    card.name.includes('Yayoi Sho') ||
    card.name.includes('Satsuki Sho')
  ) {
    return false;
  }
  if (card.id === 'order-tachyon-sugar' || card.name.includes('นํ้าตาลจะช่วยเพิ่มความเร็ว')) {
    const vgHasTachyon =
      vanguardCard &&
      (vanguardCard.name.includes('ทาคิออน') || vanguardCard.name.toLowerCase().includes('tachyon'));
    if (!vgHasTachyon) return false;
  }
  if (isRuinedPinnacleName(card)) {
    if (!vanguardCard || !isValstraxName(vanguardCard)) return false;
  }
  if (card.id.startsWith('ds-order-celesphere') || card.name === 'อัลมาเจสต์•เซเลสสเฟียร์') {
    if (!vanguardCard || !isAstroeaName(vanguardCard)) return false;
  }
  return true;
}

function buildBotCostSelection(
  prompt: PendingCostPrompt,
  botField: PlayerField,
  isHard: boolean
): ResolvedCostSelection {
  const selection: ResolvedCostSelection = {};

  for (const step of prompt.steps) {
    if (step.kind === 'CB') {
      selection.cbIndices = pickNormalFirstFaceUpDamageIndices(botField, step.count);
    } else if (step.kind === 'CC') {
      const faceDown = botField.damage
        .map((d, idx) => ({ d, idx }))
        .filter(({ d }) => !d.isFaceUp);
      const count = Math.min(step.count, faceDown.length);
      selection.ccIndices = faceDown.slice(0, count).map((x) => x.idx);
    } else if (step.kind === 'HEAL') {
      // Heal face-down damage first in BOTH Normal and Hard modes so face-up CB stays available!
      const allDmg = botField.damage.map((d, idx) => ({ d, idx }));
      allDmg.sort((a, b) => (a.d.isFaceUp === b.d.isFaceUp ? 0 : a.d.isFaceUp ? 1 : -1));
      const count = Math.min(step.count, allDmg.length);
      selection.healIndices = allDmg.slice(0, count).map((x) => x.idx);
    } else if (step.kind === 'SB') {
      const excluded = new Set(step.excludeSoulIndices || []);
      const keywords = step.requiredNameKeywords;
      const candidates = botField.soul
        .map((c, idx) => ({ c, idx }))
        .filter(({ c, idx }) => {
          if (excluded.has(idx)) return false;
          if (keywords && keywords.length > 0) {
            const lower = c.name.toLowerCase();
            if (!keywords.some((kw) => lower.includes(kw.toLowerCase()))) return false;
          }
          return true;
        });

      candidates.sort((a, b) => {
        const keepScore = (c: Card) => {
          if (isVelocidrome(c)) return 100;
          if (isEpiothOrLudrothName(c)) return 80;
          if (c.name.includes('เนอร์วานา') || c.name.includes('Nirvana')) return 65;
          if (c.name.includes('ทาคิออน') || c.name.toLowerCase().includes('tachyon')) return 55;
          if (c.triggerType) return -25;
          return c.grade * 5;
        };
        return keepScore(a.c) - keepScore(b.c);
      });

      const picked: number[] = [];
      const seenNames = new Set<string>();
      for (const item of candidates) {
        if (picked.length >= step.count) break;
        if (step.distinctNames && !isGoAheadMikani(item.c)) {
          if (seenNames.has(item.c.name)) continue;
          seenNames.add(item.c.name);
        }
        picked.push(item.idx);
      }
      selection.sbIndices = picked;
    }
  }

  return selection;
}

/**
 * Module 6: Wave-Survival & Lethal Guard Math Helpers
 */
function estimateRemainingIncomingEnemyThreats(
  state: RoomState,
  opponentField: PlayerField
): { standingAttackers: number; totalIncomingCritPotential: number; hasRestandThreat: boolean } {
  const activeAtkZone = state.currentAttack?.attackerZone;
  let standingAttackers = 0;
  let totalIncomingCritPotential = 0;
  let hasRestandThreat = false;

  (['VC', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).forEach((z) => {
    if (z === activeAtkZone) return;
    const u = z === 'VC' ? opponentField.vanguard : opponentField.rearguards[z as keyof typeof opponentField.rearguards];
    if (!u || u.isRested) return;
    standingAttackers++;
    totalIncomingCritPotential += u.card.critical + u.tempCritical;
    if (z === 'VC' && isWrathValstrax(u.card) && opponentField.soul.length >= 5) {
      hasRestandThreat = true;
      standingAttackers++;
      totalIncomingCritPotential += 1;
    }
    if (z !== 'VC' && (u.card.id === 'de-007' || u.card.id === 'de-013')) {
      hasRestandThreat = true;
    }
  });

  return { standingAttackers, totalIncomingCritPotential, hasRestandThreat };
}

function getBotInterceptables(botField: PlayerField, opponentField: PlayerField): { zone: UnitZone; shield: number }[] {
  if (botField.cannotInterceptThisTurn) return [];
  const vgHasTachyon =
    botField.vanguard &&
    (botField.vanguard.card.name.includes('ทาคิออน') || botField.vanguard.card.name.toLowerCase().includes('tachyon'));
  const hasCyberCrest = hasCyberEndCrest(botField);
  const gbCount = getGenerationBreakCount(botField);
  const faceDownDmg = botField.damage.filter((d) => !d.isFaceUp).length;
  const oppVgGrade = opponentField.vanguard?.card.grade || 0;
  const hasRitual3 = hasRitual(botField, 3);
  const out: { zone: UnitZone; shield: number }[] = [];

  (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).forEach((z) => {
    const u = botField.rearguards[z as keyof typeof botField.rearguards];
    if (!u) return;
    const isCafe = (u.card.id === 'manhattan-cafe' || u.card.name.includes('แมนฮัตตัน คาเฟ่')) && vgHasTachyon;
    const isCyberEternity =
      (u.card.id.startsWith('bg-cyber-eternity') || u.card.name.includes('เอเทอร์นิตี้')) &&
      hasCyberCrest &&
      gbCount >= 2;
    const isPreservationAngel =
      (u.card.id.startsWith('keter-preservation-angel') || u.card.name === 'พรีเซอเวชั่น•แองเจิล') &&
      hasRitual3 &&
      isFrontRowZone(z);
    const isKitschpeak =
      (u.card.id.startsWith('ds-kitschpeak-griffon') || u.card.name.includes('คิทช์พีค•กริฟฟอน')) &&
      isFrontRowZone(z);
    const isG2Front = (z === 'RC_FRONT_LEFT' || z === 'RC_FRONT_RIGHT') && u.card.grade === 2;
    if (isCafe || isCyberEternity || isPreservationAngel || isKitschpeak || isG2Front) {
      let sh = isCafe
        ? 10000
        : isPreservationAngel
          ? (u.card.shield || 5000) + 5000
          : isKitschpeak
            ? 5000 + (hasCriticalInBindZone(botField) ? 5000 : 0)
            : isCyberEternity
              ? 5000 + (faceDownDmg >= 2 ? 5000 : 0)
              : 5000;
      if (isKingLudroth(u.card) && oppVgGrade >= 3) sh += 5000;
      out.push({ zone: z, shield: sh });
    }
  });

  return out;
}

/**
 * Module 6B: Hard-Mode Exact Combinatorial Guard & Sentinel Optimizer
 */
function solveExactHardGuard(
  neededShield: number,
  minHandGuard: number,
  shieldCandidates: { idx: number; effShield: number; keep: number }[],
  interceptables: { zone: UnitZone; shield: number; keep: number }[],
  maxHandCards: number
): { handIndices: number[]; interceptZones: UnitZone[]; totalCost: number } | null {
  type GuardOption =
    | { kind: 'HAND'; idx: number; shield: number; keep: number }
    | { kind: 'INT'; zone: UnitZone; shield: number; keep: number };

  const pool: GuardOption[] = [
    ...interceptables.map((i) => ({ kind: 'INT' as const, zone: i.zone, shield: i.shield, keep: i.keep })),
    ...shieldCandidates.slice(0, 12).map((h) => ({ kind: 'HAND' as const, idx: h.idx, shield: h.effShield, keep: h.keep })),
  ];

  // Suffix max shield bound for instant branch-and-bound pruning
  const suffixShield = new Array<number>(pool.length + 1).fill(0);
  for (let i = pool.length - 1; i >= 0; i--) {
    suffixShield[i] = suffixShield[i + 1] + pool[i].shield;
  }
  if (suffixShield[0] < neededShield) return null;

  let bestCost = Infinity;
  let bestHand: number[] = [];
  let bestInt: UnitZone[] = [];
  const curHand: number[] = [];
  const curInt: UnitZone[] = [];

  const dfs = (pos: number, curShield: number, curCost: number) => {
    if (curCost >= bestCost) return;

    if (curShield >= neededShield) {
      if ((curHand.length > 0 || curInt.length > 0) && (curHand.length === 0 || curHand.length >= minHandGuard)) {
        // Tiny tie-breaker penalty on wasted excess shield so exact shield matches beat over-guarding
        const overGuardPenalty = (curShield - neededShield) * 0.012;
        const totalCost = curCost + overGuardPenalty;
        if (totalCost < bestCost) {
          bestCost = totalCost;
          bestHand = [...curHand];
          bestInt = [...curInt];
        }
      }
      return;
    }

    if (pos >= pool.length || curShield + suffixShield[pos] < neededShield) return;

    const item = pool[pos];
    // Branch 1: Include item (respecting maxHandCards budget)
    if (item.kind === 'HAND') {
      if (curHand.length < maxHandCards) {
        curHand.push(item.idx);
        dfs(pos + 1, curShield + item.shield, curCost + item.keep);
        curHand.pop();
      }
    } else {
      curInt.push(item.zone);
      dfs(pos + 1, curShield + item.shield, curCost + item.keep);
      curInt.pop();
    }

    // Branch 2: Skip item
    dfs(pos + 1, curShield, curCost);
  };

  dfs(0, 0, 0);
  if (bestCost === Infinity) return null;
  return { handIndices: bestHand, interceptZones: bestInt, totalCost: bestCost };
}

type BotDeckArchetype = 'G3_SCALING' | 'EARLY_ORDER';

interface BotTacticalProfile {
  archetype: BotDeckArchetype;
  isValstraxDeck: boolean;
  isLuardDeck: boolean;
  isDarkStatesDeck: boolean;
  isCyberDeck: boolean;
  isOverDressDeck: boolean;
  isUmaDeck: boolean;
  isStoicheiaDeck: boolean;
  vgGrade: number;
  oppVgGrade: number;
  myDamage: number;
  oppDamage: number;
  faceUpCb: number;
  totalHandShield: number;
  sentinelsInHand: number;
  minCardsToReserveInHand: number;
  minShieldToReserveInHand: number;
  reservedCbForFinishers: number;
  reservedSoulForFinishers: number;
  isLethalPushWindow: boolean;
  dangerLevel: 'SAFE' | 'ELEVATED' | 'CRITICAL';
}

function estimateCardDefenseShield(card: Card, field: PlayerField, opponentField: PlayerField): number {
  if (isSentinelCard(card)) return 30000;
  if (card.triggerType === 'OVER') return 50000;
  let sh = card.shield || 0;
  const oppVgGrade = opponentField.vanguard?.card.grade || 0;
  if (
    oppVgGrade >= 3 &&
    (card.id.startsWith('de-tr-02') ||
      card.id.startsWith('keter-tr-alpacc') ||
      card.id.startsWith('de-tr-03') ||
      card.id.startsWith('bg-tr-ameliorate') ||
      card.id.startsWith('keter-tr-prolobi') ||
      card.id.startsWith('ds-tr-natalia') ||
      card.id.startsWith('ds-tr-rylee') ||
      isLenaTriggerCard(card) ||
      card.triggerType === 'FRONT' ||
      isKingLudroth(card))
  ) {
    sh += 5000;
  }
  if (hasCriticalInBindZone(field) && (card.id.startsWith('ds-kitschpeak-griffon') || card.name.includes('คิทช์พีค'))) {
    sh += 5000;
  }
  if (hasRitual(field, 3) && (card.id.startsWith('keter-preservation-angel') || card.name === 'พรีเซอเวชั่น•แองเจิล')) {
    sh += 5000;
  }
  if (
    (card.id.startsWith('keter-tolpaz') || card.name === 'สัตว์อัญมณีเหลือง ทอลพาส' || isElmedaCard(card)) &&
    getTolpazEligibleRideDeckCards(field).length >= 2
  ) {
    sh += 15000;
  }
  return sh;
}

function computeBotTacticalProfile(
  state: RoomState,
  botField: PlayerField,
  opponentField: PlayerField,
  oppHandInfo: InferredOpponentHandInfo
): BotTacticalProfile {
  const vgCard = botField.vanguard?.card;
  const vgGrade = vgCard?.grade ?? 0;
  const oppVgGrade = opponentField.vanguard?.card.grade ?? 0;
  const myDamage = botField.damage.length;
  const oppDamage = opponentField.damage.length;
  const faceUpCb = botField.damage.filter((d) => d.isFaceUp).length;

  const sampleCards = [
    ...(vgCard ? [vgCard] : []),
    ...botField.rideDeck.slice(0, 4),
    ...botField.hand.slice(0, 6),
    ...botField.orderZone.slice(0, 4),
  ];

  const isValstraxDeck = sampleCards.some((c) => isValstraxName(c) || isRuinedPinnacleName(c));
  const isLuardDeck = hasLuardCrest(botField) || sampleCards.some((c) => isLuardName(c));
  const isDarkStatesDeck = sampleCards.some(
    (c) => isAlmajestarName(c) || isBicoMasquesCard(c) || isAstroeaName(c) || isMaskOfHydragrum(c)
  );
  const isCyberDeck = hasCyberEndCrest(botField) || sampleCards.some((c) => isCyberDragonName(c));
  const isOverDressDeck = sampleCards.some(
    (c) => c.id === 'de-012' || c.id === 'de-005' || c.name.includes('เนอร์วานา') || c.name.includes('Nirvana')
  );
  const isUmaDeck = sampleCards.some(
    (c) =>
      c.id === 'crest-uma' ||
      c.id.startsWith('agnes-tachyon') ||
      c.id.startsWith('order-tachyon') ||
      c.name.includes('ทาคิออน')
  );
  const isStoicheiaDeck =
    botField.nation === 'Stoicheia' ||
    sampleCards.some((c) => c.nation === 'Stoicheia' || isLianornName(c) || c.id.startsWith('sto-'));

  const archetype: BotDeckArchetype = isUmaDeck ? 'EARLY_ORDER' : 'G3_SCALING';

  let totalHandShield = 0;
  let sentinelsInHand = 0;
  for (const c of botField.hand) {
    if (isSentinelCard(c)) sentinelsInHand++;
    totalHandShield += estimateCardDefenseShield(c, botField, opponentField);
  }

  const isLethalPushWindow =
    oppDamage >= 4 &&
    (oppHandInfo.handCount <= 3 || (vgGrade >= 3 && oppHandInfo.estimatedSentinelProbability <= 0.35));

  const dangerLevel: 'SAFE' | 'ELEVATED' | 'CRITICAL' =
    myDamage >= 4 || (myDamage >= 3 && oppVgGrade >= 3 && totalHandShield < 30000)
      ? 'CRITICAL'
      : myDamage >= 3 || (oppVgGrade >= 3 && botField.hand.length <= 4)
        ? 'ELEVATED'
        : 'SAFE';

  let minCardsToReserveInHand = 0;
  let minShieldToReserveInHand = 0;
  if (isLethalPushWindow) {
    minCardsToReserveInHand = myDamage >= 4 ? 1 : 0;
    minShieldToReserveInHand = myDamage >= 4 ? 10000 : 0;
  } else if (dangerLevel === 'CRITICAL') {
    minCardsToReserveInHand = 3;
    minShieldToReserveInHand = 25000;
  } else if (dangerLevel === 'ELEVATED') {
    minCardsToReserveInHand = 2;
    minShieldToReserveInHand = 15000;
  } else if (archetype === 'G3_SCALING' && vgGrade <= 2) {
    minCardsToReserveInHand = 3;
    minShieldToReserveInHand = 10000;
  }

  // Reserve CB / Soul for signature finisher waves so early ACTs never starve key Battle turns
  let reservedCbForFinishers = 0;
  let reservedSoulForFinishers = 0;
  if (isValstraxDeck && vgGrade >= 3) {
    const hasWrathPlan =
      Boolean(vgCard && isWrathValstrax(vgCard)) ||
      (!botField.divineSkillUsedThisGame && myDamage >= 4);
    if (hasWrathPlan) {
      reservedSoulForFinishers = 5;
      if (
        botField.soul.some(isVelocidrome) ||
        Object.values(botField.rearguards).some((u) => u && isVelocidrome(u.card))
      ) {
        reservedCbForFinishers += 1;
      }
    }
  }
  if (isLuardDeck && vgGrade >= 3) {
    if (hasRitual(botField, 3)) {
      reservedCbForFinishers = Math.max(reservedCbForFinishers, 1);
    }
  }
  if (isDarkStatesDeck && vgGrade >= 3) {
    if (vgCard && isBicoMasquesCard(vgCard)) {
      reservedCbForFinishers = Math.max(reservedCbForFinishers, 1);
      reservedSoulForFinishers = Math.max(reservedSoulForFinishers, 3);
    }
  }
  if (isUmaDeck && vgGrade >= 3 && botField.orderZone.some((c) => c.id === 'order-arima-kinen')) {
    reservedCbForFinishers = Math.max(reservedCbForFinishers, 1);
  }
  if (isStoicheiaDeck && vgGrade >= 3 && vgCard && (isLianornVivaceCard(vgCard) || isLianornMasquesCard(vgCard))) {
    reservedCbForFinishers = Math.max(reservedCbForFinishers, 1);
  }
  if (
    isCyberDeck &&
    vgGrade >= 3 &&
    vgCard &&
    isHeoswarogCard(vgCard) &&
    !botField.heoswarogAttackUsedThisTurn &&
    (botField.gZone || []).some((g) => !g.isFaceUp)
  ) {
    reservedCbForFinishers = Math.max(reservedCbForFinishers, 1);
  }

  return {
    archetype,
    isValstraxDeck,
    isLuardDeck,
    isDarkStatesDeck,
    isCyberDeck,
    isOverDressDeck,
    isUmaDeck,
    isStoicheiaDeck,
    vgGrade,
    oppVgGrade,
    myDamage,
    oppDamage,
    faceUpCb,
    totalHandShield,
    sentinelsInHand,
    minCardsToReserveInHand,
    minShieldToReserveInHand,
    reservedCbForFinishers,
    reservedSoulForFinishers,
    isLethalPushWindow,
    dangerLevel,
  };
}

interface BotCallReadiness {
  allowCall: boolean;
  allowFront: boolean;
  allowBack: boolean;
  role: 'VALUE' | 'HEART_SACRIFICE' | 'FINISHER_SETUP' | 'HOLD';
  scoreAdjust: number;
}

function evaluateBotUnitCallReadiness(
  card: Card,
  botField: PlayerField,
  opponentField: PlayerField,
  profile: BotTacticalProfile,
  opts: {
    currentOccupiedRcs: number;
    currentFrontRcs: number;
    needsHeartSacrifice: boolean;
    needsDragstriderBoard: boolean;
    canSpendMainCb1: boolean;
  }
): BotCallReadiness {
  const hold: BotCallReadiness = { allowCall: false, allowFront: false, allowBack: false, role: 'HOLD', scoreAdjust: -500 };
  const vg = botField.vanguard?.card;
  const vgGrade = vg?.grade ?? 0;
  const oppVgGrade = opponentField.vanguard?.card.grade ?? 0;
  const gbCount = getGenerationBreakCount(botField);
  const id = card.id || '';
  const name = card.name || '';
  const isLethal = profile.isLethalPushWindow;

  // 1. Universal Hard Protection: NEVER drop G3 Bosses/Stride Fodder/Persona Ride fodder onto RC
  if (card.grade === 3 && isLuardName(card) && (hasLuardCrest(botField) || Boolean(vg && isLuardName(vg)))) {
    return hold;
  }
  if (isWrathValstrax(card) && vgGrade >= 3) {
    return hold;
  }
  if (vgGrade === 3 && card.grade === 3 && vg && card.name === vg.name && canTriggerPersonaRide(card)) {
    return hold;
  }
  if ((id === 'dressup-agnes' || name.includes('Experiment')) && vg?.name.includes('ทาคิออน')) {
    return hold;
  }
  if ((isBicoMasquesCard(card) || isUnicaCard(card)) && vg && isAstroeaName(vg)) {
    return hold;
  }

  // 2. Keter Sanctuary / Luard Skill-Reading & Pre-GB / Pre-Stride Restraint
  if (hasLuardCrest(botField) || profile.isLuardDeck) {
    const ritual3 = hasRitual(botField, 3);
    const faceUpG = getFaceUpGZoneCount(botField);
    const g3LuardsInHand = botField.hand.filter((c) => c.grade === 3 && isLuardName(c)).length;

    // 2a. Dragheart, Luard (G3 Heart) sacrifice slot: ONLY call 1 cheap sacrifice RG if board is empty & Stride needs 1 RG to retire
    const isCheapSacrificeFodder =
      id.startsWith('keter-luminosity-wizard') ||
      name === 'ลูมินอซิตี้•วิซาร์ด' ||
      id.startsWith('keter-painkiller-angel') ||
      name === 'เพนคิลเลอร์•แองเจิล' ||
      id.startsWith('sto-keter-maple') ||
      name.includes('เมเปิล') ||
      (id.startsWith('keter-abyssal-owl') && g3LuardsInHand >= 1);

    if (opts.needsHeartSacrifice && opts.currentOccupiedRcs === 0 && isCheapSacrificeFodder) {
      return {
        allowCall: true,
        allowFront: !shouldPreferBackRowForCard(card),
        allowBack: true,
        role: 'HEART_SACRIFICE',
        scoreAdjust: id.startsWith('keter-luminosity-wizard') ? 140 : 95,
      };
    }

    // 2b. Dragstrider Board Setup Override: must reach 5+ Ritual units on field & 2+ RGs to unlock +1 Drive & Anti-PG!
    if (opts.needsDragstriderBoard && hasRitualAbility(card)) {
      return {
        allowCall: true,
        allowFront: !id.startsWith('keter-abyssal-owl') && !id.startsWith('keter-preservation-angel'),
        allowBack: true,
        role: 'FINISHER_SETUP',
        scoreAdjust: 120,
      };
    }

    // G3 Solemnize Dragon: GB2 Ritual 3 (+10k) & Draw 1 when discarded for Stride -> NEVER call before GB2+Ritual 3 unless lethal or replacing weak Trigger on Front RC
    const hasTriggerFillerOnFront = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).some((z) =>
      Boolean(botField.rearguards[z as keyof typeof botField.rearguards]?.card.triggerType)
    );
    if (id.startsWith('keter-solemnize-dragon') || name === 'โซเลมคลาซ์•ดราก้อน') {
      if ((gbCount < 2 || !ritual3) && !isLethal && !(hasTriggerFillerOnFront && vgGrade >= 3)) return hold;
      return { allowCall: true, allowFront: true, allowBack: false, role: 'VALUE', scoreAdjust: 40 };
    }

    // Abyssal Owl: Hand ACT searches G3 Luard; Drop Ritual 3 binds 2 for CC1 -> NEVER dump onto Front RC prematurely
    if (id.startsWith('keter-abyssal-owl') || name === 'อบิซัล•โอล') {
      if (g3LuardsInHand === 0) return hold;
      const canSetUpEotCc1 =
        gbCount >= 1 &&
        ritual3 &&
        botField.damage.some((d) => !d.isFaceUp) &&
        botField.drop.some((c) => c.id.startsWith('keter-abyssal-owl') || c.name === 'อบิซัล•โอล');
      if (!canSetUpEotCc1 && !isLethal) return hold;
      return { allowCall: true, allowFront: false, allowBack: true, role: 'VALUE', scoreAdjust: 15 };
    }

    // Dragwizard, Semias: Top 2 call ONLY works at GB1+ with Luard VG! Hold pre-GB!
    if (id.startsWith('keter-semias') || name === 'แดรกวิซาร์ด, เซมิอัส') {
      if (gbCount === 0 && !isLethal) return hold;
      return {
        allowCall: true,
        allowFront: opts.currentFrontRcs < 2 && gbCount >= 1,
        allowBack: true,
        role: 'VALUE',
        scoreAdjust: gbCount >= 1 && vg && isLuardName(vg) ? 70 : 0,
      };
    }

    // Luminosity Wizard: +10k requires GB1 + Ritual 3, and gives SC1 + VG +5k when retired! Hold pre-GB unless sacrifice above
    if (id.startsWith('keter-luminosity-wizard') || name === 'ลูมินอซิตี้•วิซาร์ด') {
      if ((gbCount === 0 || !ritual3) && !isLethal) return hold;
      return { allowCall: true, allowFront: opts.currentFrontRcs < 2, allowBack: true, role: 'VALUE', scoreAdjust: 65 };
    }

    // Dragwizard, Morfessa: Ritual 3 (+5k) + G Zone 2+ (CB1 multi-call)! Hold pre-G3 or pre-Ritual 3 unless lethal
    if (id.startsWith('keter-morfessa') || name === 'แดรกวิซาร์ด, โมลเฟสซ่า') {
      if ((vgGrade <= 2 || (!ritual3 && gbCount === 0)) && !isLethal) return hold;
      const multiCallReady = faceUpG >= 2 && ritual3 && opts.canSpendMainCb1;
      return {
        allowCall: true,
        allowFront: true,
        allowBack: false,
        role: 'VALUE',
        scoreAdjust: multiCallReady ? 90 : 25,
      };
    }

    // Tolpaz: Needs 2+ originally Ride Deck cards in Soul/Drop AND throws away a 20,000 Shield! Hold pre-GB unless desperate push
    if (id.startsWith('keter-tolpaz') || name === 'สัตว์อัญมณีเหลือง ทอลพาส') {
      const rdEligible = getTolpazEligibleRideDeckCards(botField).length;
      if ((rdEligible < 2 || gbCount === 0) && !isLethal) return hold;
      return {
        allowCall: true,
        allowFront: opts.currentFrontRcs === 0,
        allowBack: true,
        role: 'VALUE',
        scoreAdjust: rdEligible >= 2 && botField.deck.length >= 5 ? 35 : -30,
      };
    }

    // Preservation Angel: Ritual 3 gives Intercept + 10k Shield -> keep 10k shield unless Ritual 3 Front attacker needed or lethal
    if (id.startsWith('keter-preservation-angel') || name === 'พรีเซอเวชั่น•แองเจิล') {
      if ((!ritual3 || gbCount === 0) && !isLethal) return hold;
      return { allowCall: true, allowFront: opts.currentFrontRcs < 2, allowBack: false, role: 'VALUE', scoreAdjust: -10 };
    }

    // Thesfalt: Top-5 skill requires Normal Order played this turn + SB1, and +10k requires 4+ units vs G3+
    if (id.startsWith('keter-thesfalt') || name === 'อัศวินผู้นำทัพ เทสฟอลต์') {
      const canTriggerSearch = Boolean(botField.playedNormalOrderThisTurn) && botField.soul.length >= 1;
      if (!canTriggerSearch && (gbCount === 0 || botField.hand.some((c) => c.cardType === 'NORMAL_ORDER')) && !isLethal) {
        return hold;
      }
      return { allowCall: true, allowFront: true, allowBack: false, role: 'VALUE', scoreAdjust: canTriggerSearch ? 85 : -10 };
    }

    // Calibre: [CB1, SB1] Top 3 call -> hold if can't pay cost or pre-GB without pressure
    if (id.startsWith('keter-calibre') || name === 'อัศวินแห่งการผ่าประกาย คัลเบร') {
      const canPayCalibre = opts.canSpendMainCb1 && canPayCbWithDiscount(botField, 1, 'OTHER') && botField.soul.length >= 1;
      if (!canPayCalibre && gbCount === 0 && !isLethal) return hold;
      return { allowCall: true, allowFront: true, allowBack: false, role: 'VALUE', scoreAdjust: canPayCalibre ? 60 : -20 };
    }

    // Dierin: [SB1, Discard 1] recover Drop card -> hold if Drop has no key non-trigger targets or low hand/soul
    if (id.startsWith('keter-dierin') || name === 'อัศวินแห่งการตัดแยก เดียลิน') {
      const hasWorthwhileDrop = botField.drop.some(
        (c) => (c.grade === 3 && isLuardName(c)) || c.id.startsWith('keter-morfessa') || c.cardType === 'NORMAL_ORDER'
      );
      if ((!hasWorthwhileDrop || botField.soul.length < 1 || botField.hand.length < 3) && gbCount === 0 && !isLethal) {
        return hold;
      }
      return { allowCall: true, allowFront: true, allowBack: false, role: 'VALUE', scoreAdjust: hasWorthwhileDrop ? 30 : -25 };
    }

    // Parilis: battle 5+ guard nullifier -> dead weight before opponent reaches G3
    if (id.startsWith('keter-parilis') || name === 'เวทมนตร์แห่งลมหมุน พาริริส') {
      if (oppVgGrade < 3 && !isLethal) return hold;
      return { allowCall: true, allowFront: false, allowBack: true, role: 'VALUE', scoreAdjust: 10 };
    }

    // Other pre-GB Keter restraint: don't burn hand onto empty board before Stride unless 1-RG sacrifice or lethal
    if (gbCount === 0 && vgGrade <= 2 && opts.currentOccupiedRcs >= 1 && !isLethal) {
      return hold;
    }
  }

  // 3. Dragon Empire / Valstrax Skill-Reading
  if (profile.isValstraxDeck) {
    const alreadyHasVelocidrome = Object.values(botField.rearguards).some((u) => u && isVelocidrome(u.card));
    if (isVelocidrome(card)) {
      if (alreadyHasVelocidrome) return hold;
      if (vgGrade <= 1 || (vgGrade === 2 && !isLethal && profile.oppDamage < 3)) return hold;
      return { allowCall: true, allowFront: true, allowBack: false, role: 'VALUE', scoreAdjust: vgGrade >= 3 ? 65 : 10 };
    }
    if (isKingLudroth(card)) {
      if (vgGrade <= 2 && botField.hand.length <= 5 && !isLethal) return hold;
      return { allowCall: true, allowFront: true, allowBack: false, role: 'VALUE', scoreAdjust: vgGrade >= 3 ? 45 : 0 };
    }
  }

  // 4. Dragon Empire / OverDress Skill-Reading
  if (profile.isOverDressDeck) {
    const hasTrickstarOnBoard = Object.values(botField.rearguards).some(
      (u) => u && (u.isOverDressed || u.card.id === 'de-005' || u.card.name.includes('ทริคสตาร์') || u.card.name.includes('ทริกสตาร์'))
    );
    if ((id === 'de-008' || id === 'de-007' || id === 'de-013') && !hasTrickstarOnBoard && vgGrade <= 2 && !isLethal) {
      return hold;
    }
  }

  // 5. Dark States (Almajestar / Masques) Skill-Reading
  if (profile.isDarkStatesDeck) {
    if (id.startsWith('ds-clean-sweep') || name.includes('คลีนสวีป')) {
      if (!botField.personaRideUsedThisTurn && !isLethal && vgGrade <= 3 && opts.currentFrontRcs > 0) return hold;
      return {
        allowCall: true,
        allowFront: true,
        allowBack: false,
        role: 'VALUE',
        scoreAdjust: botField.personaRideUsedThisTurn ? 80 : -15,
      };
    }
    if (id.startsWith('ds-kitschpeak-griffon') || name.includes('คิทช์พีค')) {
      if ((vgGrade <= 2 || !hasCriticalInBindZone(botField)) && !isLethal) return hold;
    }
    if (id.startsWith('ds-servant-falcracia') || name.includes('ฟอลคราเซีย')) {
      if (vgGrade <= 2 && !isLethal) return hold;
      return {
        allowCall: true,
        allowFront: true,
        allowBack: false,
        role: 'VALUE',
        scoreAdjust: vgGrade >= 4 || botField.personaRideUsedThisTurn ? 65 : 15,
      };
    }
    if ((id.startsWith('ds-astroea-g1') || name.includes('ชวาร์ต=สปาร์ด้า')) && vgGrade <= 2) {
      if (!botField.soul.some((c) => isTriggerCard(c)) && !isLethal) return hold;
    }
  }

  // 6. Brandt Gate (Cyber Dragon) Skill-Reading
  if (profile.isCyberDeck) {
    if (id.startsWith('bg-cyber-eternity') || name.includes('เอเทอร์นิตี้')) {
      if (gbCount < 2 && !isLethal) return hold;
    }
    if (id.startsWith('bg-cyber-jormungandr') || name.includes('จอร์มุงการ์ดร์')) {
      if ((gbCount === 0 && !botField.freeStrideThisTurn && !isLethal) || (vgGrade >= 3 && !isLethal)) return hold;
    }
    if (id.startsWith('bg-cyber-twin') || name === 'ไซเบอร์ ทวิน ดราก้อน') {
      if (vgGrade <= 2 && botField.bindZone.length === 0 && !isLethal) return hold;
    }
  }

  // 7. Uma Musume Skill-Reading
  if (profile.isUmaDeck) {
    const nonCrestOrderCount = botField.orderZone.filter((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma').length;
    if ((id.startsWith('jungle-pocket') || name.includes('พ็อกเก็จ')) && nonCrestOrderCount === 0 && vgGrade <= 2 && !isLethal) {
      return hold;
    }
  }

  // 8. Stoicheia (Lianorn / Granfia / Plant Tokens) Skill-Reading
  if (profile.isStoicheiaDeck) {
    if (isLianornVivaceCard(card) || isLianornMasquesCard(card)) {
      if (vg && isLianornName(vg) && !isLianornVivaceCard(vg)) return hold;
      if (vgGrade <= 2) return hold;
    }
    if (id.startsWith('sto-margaret') || name.includes('มาร์กาเร็ต')) {
      if (!botField.personaRideUsedThisTurn && vgGrade <= 2 && !isLethal) return hold;
      return {
        allowCall: true,
        allowFront: true,
        allowBack: false,
        role: 'VALUE',
        scoreAdjust: botField.personaRideUsedThisTurn ? 85 : -10,
      };
    }
    if (id.startsWith('sto-diantha') || name.includes('ไดอันธา')) {
      const hasDropUnit = botField.drop.some(
        (c) => !c.cardType.includes('ORDER') && c.cardType !== 'CREST' && c.cardType !== 'G_UNIT' && c.grade <= 3
      );
      if ((vgGrade < 3 || !opts.canSpendMainCb1 || !hasDropUnit) && !isLethal) return hold;
      return { allowCall: true, allowFront: false, allowBack: true, role: 'VALUE', scoreAdjust: 70 };
    }
    if (id.startsWith('sto-festoso-dragon') || name.includes('เฟสโทโซ')) {
      if ((!vg || !isLianornName(vg) || !opts.canSpendMainCb1) && !isLethal) return hold;
      return { allowCall: true, allowFront: true, allowBack: false, role: 'VALUE', scoreAdjust: 72 };
    }
    if (id.startsWith('sto-salvia') || name.includes('ซัลเวีย')) {
      if (vgGrade < 3 && !isLethal) return hold;
      return { allowCall: true, allowFront: false, allowBack: true, role: 'VALUE', scoreAdjust: 60 };
    }
    if (isElmedaCard(card)) {
      const eligibleRd = getTolpazEligibleRideDeckCards(botField).length >= 2;
      if (!eligibleRd && !isLethal) return hold;
      return { allowCall: true, allowFront: false, allowBack: true, role: 'VALUE', scoreAdjust: eligibleRd ? 40 : -30 };
    }
    if (id.startsWith('sto-rosarium-fairy') || name.includes('โรซาเรียม')) {
      return {
        allowCall: true,
        allowFront: true,
        allowBack: false,
        role: 'VALUE',
        scoreAdjust: vg && (isLianornName(vg) || isGranfiaName(vg)) ? 65 : 20,
      };
    }
    if (id.startsWith('sto-luster-impart') || name.includes('ลัสเตอร์·อิมพาร์ท')) {
      return {
        allowCall: true,
        allowFront: true,
        allowBack: false,
        role: 'VALUE',
        scoreAdjust: vg && (isLianornName(vg) || isGranfiaName(vg)) ? 75 : 20,
      };
    }
    if (id.startsWith('sto-elentis') || name.includes('เอเลนทีส')) {
      return {
        allowCall: true,
        allowFront: false,
        allowBack: true,
        role: 'VALUE',
        scoreAdjust: vg && isLianornName(vg) ? 65 : 10,
      };
    }
    if (id.startsWith('sto-horuhoru-mushroom') || name.includes('โฮรุโฮรุ')) {
      return {
        allowCall: getAvailablePlantTokens(botField).length > 0,
        allowFront: true,
        allowBack: true,
        role: 'VALUE',
        scoreAdjust: 50,
      };
    }
  }

  return {
    allowCall: true,
    allowFront: !shouldPreferBackRowForCard(card),
    allowBack: card.grade <= 1,
    role: 'VALUE',
    scoreAdjust: 0,
  };
}

function isCyberEndDeckField(field: PlayerField): boolean {
  if (hasCyberEndCrest(field)) return true;
  const vg = field.vanguard?.card;
  if (
    vg &&
    (vg.id.startsWith('bg-cyber-') || vg.id.startsWith('gunit-heoswarog') || vg.id.startsWith('gunit-chimeratech-rampage'))
  ) {
    return true;
  }
  return field.rideDeck.some((c) => c.id.startsWith('bg-cyber-'));
}

function isHardCyberEndBot(state: RoomState, botField: PlayerField): boolean {
  return state.botDifficulty === 'HARD' && isCyberEndDeckField(botField);
}

function isHeoswarogCard(card?: Card | null): boolean {
  return Boolean(card && (card.id.startsWith('gunit-heoswarog') || card.name.includes('เฮออสวาร็อก')));
}

function isRampageGUnitCard(card?: Card | null): boolean {
  return Boolean(card && (card.id.startsWith('gunit-chimeratech-rampage') || card.name.includes('คิเมราเทค แรมเพจ')));
}

function isJormungandrCard(card?: Card | null): boolean {
  return Boolean(card && (card.id.startsWith('bg-cyber-jormungandr') || card.name.includes('จอร์มุงการ์ดร์')));
}

function isCyberTwinCard(card?: Card | null): boolean {
  return Boolean(card && (card.id.startsWith('bg-cyber-twin') || card.name === 'ไซเบอร์ ทวิน ดราก้อน'));
}

function isMegafleetCard(card?: Card | null): boolean {
  return Boolean(card && (card.id.startsWith('bg-chimeratech-megafleet') || card.name.includes('คิเมราเทค เมก้าฟลีต')));
}

function isCyberEternityCard(card?: Card | null): boolean {
  return Boolean(card && (card.id.startsWith('bg-cyber-eternity') || card.name.includes('เอเทอร์นิตี้')));
}

function isEternalSunOrderCard(card?: Card | null): boolean {
  return Boolean(card && (card.id.startsWith('bg-order-eternal-sun') || card.name === 'มหาสุริยันประสานดารานิรันดร์'));
}

export function getBotAction(state: RoomState, botPlayerId: string): GameAction | null {
  const memory = loadBotMemory();
  const isHard = state.botDifficulty === 'HARD';

  if (state.status === 'MULLIGAN') {
    if (!state.mulliganDone[botPlayerId]) {
      const botField = state.players[botPlayerId];
      const indicesToMulligan: number[] = [];
      let g3Count = 0;
      let g1Count = 0;
      let orderCount = 0;
      const hasTrickstar = botField.hand.some((c) => c.id === 'de-005' || c.name.includes('ทริคสตาร์'));
      botField.hand.forEach((card, idx) => {
        if (isSentinelCard(card)) return; // Master AI always keeps Sentinels in opening hand!
        if (card.triggerType || (card.grade === 0 && card.id !== 'de-005')) {
          indicesToMulligan.push(idx);
          return;
        }
        if (isHard) {
          if (card.cardType.includes('ORDER')) {
            orderCount++;
            // Keep first Set Order / Forbidoll / Mask of Hydragrum / Grudge Cage / Ruined Pinnacle, return duplicate/high-grade brick orders
            const keepSpecialOrder =
              card.id.startsWith('order-forbidoll') ||
              isMaskOfHydragrum(card) ||
              card.id.startsWith('ds-order-grudge-cage') ||
              isRuinedPinnacleName(card);
            if (orderCount > 1 || (card.grade >= 3 && !keepSpecialOrder)) {
              indicesToMulligan.push(idx);
            }
            return;
          }
          if (card.id === 'de-008' && !hasTrickstar) {
            indicesToMulligan.push(idx);
            return;
          }
          if (card.grade === 1) {
            g1Count++;
            if (g1Count > 2) indicesToMulligan.push(idx);
            return;
          }
        }
        if (card.grade === 3 && !isRuinedPinnacleG3(card)) {
          g3Count++;
          if (g3Count > 1) indicesToMulligan.push(idx);
        }
      });
      return { type: 'MULLIGAN_SUBMIT', cardIndicesToMulligan: indicesToMulligan.slice(0, isHard ? 5 : 4) };
    }
    return null;
  }

  if (state.status !== 'PLAYING' || state.phase === 'END') return null;

  const botField = state.players[botPlayerId];
  const opponentId = state.playerOrder.find((id) => id !== botPlayerId) || '';
  const opponentField = state.players[opponentId];
  const oppHandInfo = inferOpponentHand(state, botPlayerId, opponentField);
  const deckStats = computeDeckTriggerStats(botField);

  // Pause bot while Trigger Zone zoom animation or human skill modals are open
  if (state.pendingCheckReveal) {
    return null;
  }

  // Handle pendingCostPrompt first: resolve for bot, pause for human
  if (state.pendingCostPrompt) {
    if (state.pendingCostPrompt.playerId === botPlayerId) {
      return {
        type: 'RESOLVE_COST_PROMPT',
        selection: buildBotCostSelection(state.pendingCostPrompt, botField, isHard),
      };
    }
    return null;
  }

  const simSkills: SimultaneousSkillEntry[] = state.pendingSimultaneousSkills || [];
  const simPriorityPid = simSkills.some((s) => s.playerId === state.activePlayerId)
    ? state.activePlayerId
    : simSkills[0]?.playerId;

  const humanHasPendingPrompt =
    (simSkills.length > 0 && simPriorityPid !== botPlayerId) ||
    (state.pendingHeoswarogAttack && state.pendingHeoswarogAttack.playerId !== botPlayerId) ||
    (state.pendingHeoswarogTop5 && state.pendingHeoswarogTop5.playerId !== botPlayerId) ||
    (state.pendingHeoswarogEndTurn && state.pendingHeoswarogEndTurn.playerId !== botPlayerId) ||
    (state.pendingCyberEndOnStride && state.pendingCyberEndOnStride.playerId !== botPlayerId) ||
    (state.pendingCyberSoulCall && state.pendingCyberSoulCall.playerId !== botPlayerId) ||
    (state.pendingCyberTwinCall && state.pendingCyberTwinCall.playerId !== botPlayerId) ||
    (state.pendingCyberJormungandrCall && state.pendingCyberJormungandrCall.playerId !== botPlayerId) ||
    (state.pendingCyberTop7 && state.pendingCyberTop7.playerId !== botPlayerId) ||
    (state.pendingChimeratechRampagePlace && state.pendingChimeratechRampagePlace.playerId !== botPlayerId) ||
    (state.pendingChimeratechRampageAttack && state.pendingChimeratechRampageAttack.playerId !== botPlayerId) ||
    (state.pendingEternalSunOrder && state.pendingEternalSunOrder.playerId !== botPlayerId) ||
    (state.pendingCyberEternalLightCc && state.pendingCyberEternalLightCc.playerId !== botPlayerId) ||
    (state.pendingMegafleetAttack && state.pendingMegafleetAttack.playerId !== botPlayerId) ||
    (state.pendingCyberTwinAttack && state.pendingCyberTwinAttack.playerId !== botPlayerId) ||
    (state.pendingCyberEndCrestRecycle && state.pendingCyberEndCrestRecycle.playerId !== botPlayerId) ||
    (state.pendingEternalSunDiscard && state.pendingEternalSunDiscard.playerId !== botPlayerId) ||
    (state.pendingNachsterCall && state.pendingNachsterCall.playerId !== botPlayerId) ||
    (state.pendingMikaniAutoSc && state.pendingMikaniAutoSc.playerId !== botPlayerId) ||
    (state.pendingMikaniAct && state.pendingMikaniAct.playerId !== botPlayerId) ||
    (state.pendingForbidollSurrogate && state.pendingForbidollSurrogate.playerId !== botPlayerId) ||
    (state.pendingValstraxG1Search && state.pendingValstraxG1Search.playerId !== botPlayerId) ||
    (state.pendingValstraxG2Rode && state.pendingValstraxG2Rode.playerId !== botPlayerId) ||
    (state.pendingValstraxG3Place && state.pendingValstraxG3Place.playerId !== botPlayerId) ||
    (state.pendingValstraxG3Divine && state.pendingValstraxG3Divine.playerId !== botPlayerId) ||
    (state.pendingValstraxWrathAct && state.pendingValstraxWrathAct.playerId !== botPlayerId) ||
    (state.pendingValstraxVgAttack && state.pendingValstraxVgAttack.playerId !== botPlayerId) ||
    (state.pendingValstraxSoulSkills && state.pendingValstraxSoulSkills.playerId !== botPlayerId) ||
    (state.pendingVelocidromeSoulCall && state.pendingVelocidromeSoulCall.playerId !== botPlayerId) ||
    (state.pendingKingLudrothAttack && state.pendingKingLudrothAttack.playerId !== botPlayerId) ||
    (state.pendingValstraxWrathRestand && state.pendingValstraxWrathRestand.playerId !== botPlayerId) ||
    (state.pendingVelocidromeEndBattle && state.pendingVelocidromeEndBattle.playerId !== botPlayerId) ||
    (state.pendingRuinedPinnacleAct && state.pendingRuinedPinnacleAct.playerId !== botPlayerId) ||
    (state.pendingDierinDrop && state.pendingDierinDrop.playerId !== botPlayerId) ||
    (state.pendingThesfaltLook && state.pendingThesfaltLook.playerId !== botPlayerId) ||
    (state.pendingPrimordialWisdom && state.pendingPrimordialWisdom.playerId !== botPlayerId) ||
    (state.pendingPainkillerBoost && state.pendingPainkillerBoost.playerId !== botPlayerId) ||
    (state.pendingTolpazResolve && state.pendingTolpazResolve.playerId !== botPlayerId) ||
    (state.pendingMapleDropCall && state.pendingMapleDropCall.playerId !== botPlayerId) ||
    (state.pendingMapleAttack && state.pendingMapleAttack.playerId !== botPlayerId) ||
    (state.pendingParilisGuard && state.pendingParilisGuard.playerId !== botPlayerId) ||
    (state.pendingCalibreLook && state.pendingCalibreLook.playerId !== botPlayerId) ||
    (state.pendingBladeFeatherBoost && state.pendingBladeFeatherBoost.playerId !== botPlayerId) ||
    (state.pendingLuardG2Rode && state.pendingLuardG2Rode.playerId !== botPlayerId) ||
    (state.pendingLuardG2DropCall && state.pendingLuardG2DropCall.playerId !== botPlayerId) ||
    (state.pendingLuardFreeStride && state.pendingLuardFreeStride.playerId !== botPlayerId) ||
    (state.pendingCyberEndFreeStride && state.pendingCyberEndFreeStride.playerId !== botPlayerId) ||
    (state.pendingLuardOnStride && state.pendingLuardOnStride.playerId !== botPlayerId) ||
    (state.pendingDragdriverAttack && state.pendingDragdriverAttack.playerId !== botPlayerId) ||
    (state.pendingDragstriderAttack && state.pendingDragstriderAttack.playerId !== botPlayerId) ||
    (state.pendingLuminosityRetire && state.pendingLuminosityRetire.playerId !== botPlayerId) ||
    (state.pendingSemiasPlace && state.pendingSemiasPlace.playerId !== botPlayerId) ||
    (state.pendingAbyssalOwlAct && state.pendingAbyssalOwlAct.playerId !== botPlayerId) ||
    (state.pendingAbyssalOwlEot && state.pendingAbyssalOwlEot.playerId !== botPlayerId) ||
    (state.pendingMorfessaAttack && state.pendingMorfessaAttack.playerId !== botPlayerId) ||
    (state.pendingLuardCrestEot && state.pendingLuardCrestEot.playerId !== botPlayerId) ||
    (state.pendingDarkStatesSkill && state.pendingDarkStatesSkill.playerId !== botPlayerId) ||
    (state.pendingStoicheiaSkill && state.pendingStoicheiaSkill.playerId !== botPlayerId);
  if (humanHasPendingPrompt) {
    return null;
  }

  // Handle pendingDarkStatesSkill for bot
  if (state.pendingDarkStatesSkill && state.pendingDarkStatesSkill.playerId === botPlayerId) {
    const pds = state.pendingDarkStatesSkill;
    const vg = botField.vanguard?.card;
    const emptyMarkerZones = getEmptyDragontreeMarkerZones(botField);
    const allRcZones: UnitZone[] = [
      'RC_FRONT_LEFT',
      'RC_FRONT_RIGHT',
      'RC_BACK_LEFT',
      'RC_BACK_CENTER',
      'RC_BACK_RIGHT',
    ];
    const unprotectedOppRcs = allRcZones
      .map((z) => ({ z, u: opponentField.rearguards[z as keyof typeof opponentField.rearguards] }))
      .filter(
        (x): x is { z: UnitZone; u: FieldUnit } =>
          Boolean(x.u && !isProtectedFromOpponentChoice(opponentField, x.z))
      )
      .sort(
        (a, b) =>
          scoreOpponentRearguardThreat(b.u, b.z, opponentField) -
          scoreOpponentRearguardThreat(a.u, a.z, opponentField)
      );

    switch (pds.kind) {
      case 'SCHWART_SPARDA_RIDE': {
        return { type: 'DS_SKILL_CONFIRM', confirm: true };
      }
      case 'TURAN_DYNA_RIDE': {
        const turanCard = botField.soul.find(
          (c) => c.id.startsWith('ds-astroea-g2') || c.name.includes('ทูรัน=ไดน่า')
        );
        const schwartCard = botField.soul.find(
          (c) => c.id.startsWith('ds-astroea-g1') || c.name.includes('ชวาร์ต=สปาร์ด้า')
        );
        const zone1 =
          (turanCard &&
            pickSmartBotCallZone(botField, turanCard, false, {
              preferBackRow: false,
              onlyOverwriteIfNeededOrUpgrade: true,
            })) ||
          allRcZones.find((z) => !botField.rearguards[z as keyof typeof botField.rearguards]) ||
          'RC_FRONT_RIGHT';
        const zone2 = schwartCard
          ? allRcZones.find(
              (z) => z !== zone1 && !botField.rearguards[z as keyof typeof botField.rearguards]
            ) || (zone1 === 'RC_BACK_RIGHT' ? 'RC_BACK_LEFT' : 'RC_BACK_RIGHT')
          : undefined;
        return {
          type: 'DS_SKILL_CONFIRM',
          targetRcZone: zone1,
          targetRcZone2: zone2 && zone2 !== zone1 ? zone2 : undefined,
        };
      }
      case 'SCHWART_SPARDA_ACT': {
        const critSoulIdx = botField.soul.findIndex((c) => c.triggerType === 'CRITICAL');
        const anyTrigSoulIdx = botField.soul.findIndex((c) => isTriggerCard(c));
        const pickIdx = critSoulIdx !== -1 ? critSoulIdx : anyTrigSoulIdx;
        if (pickIdx !== -1) {
          return { type: 'DS_SKILL_CONFIRM', soulIndices: [pickIdx] };
        }
        return { type: 'DS_SKILL_CANCEL' };
      }
      case 'TURAN_DYNA_ACT': {
        const trigDrops = botField.drop
          .map((c, idx) => ({ c, idx }))
          .filter(({ c }) => isTriggerCard(c))
          .sort(
            (a, b) =>
              (b.c.triggerType === 'CRITICAL' ? 1 : 0) -
              (a.c.triggerType === 'CRITICAL' ? 1 : 0)
          );
        if (trigDrops.length >= 2) {
          return {
            type: 'DS_SKILL_CONFIRM',
            dropIndices: [trigDrops[0].idx, trigDrops[1].idx],
          };
        }
        return { type: 'DS_SKILL_CANCEL' };
      }
      case 'UNICA_ATTACK': {
        if (botField.soul.length < 3) return { type: 'DS_SKILL_CANCEL' };
        const sbIndices = botField.soul
          .map((c, idx) => ({ c, idx }))
          .sort((a, b) => {
            const score = (x: Card) => (x.triggerType === 'CRITICAL' ? 10 : isTriggerCard(x) ? 5 : 0);
            return score(b.c) - score(a.c);
          })
          .slice(0, 3)
          .map(({ idx }) => idx);
        return { type: 'DS_SKILL_CONFIRM', soulIndices: sbIndices };
      }
      case 'UNICA_RETIRE': {
        if (unprotectedOppRcs.length > 0) {
          return { type: 'DS_SKILL_CONFIRM', targetOppRcZone: unprotectedOppRcs[0].z };
        }
        return { type: 'DS_SKILL_CANCEL' };
      }
      case 'UNICA_SB_BUFF':
      case 'STEM_DEVIATE_BOOST_END': {
        const standingFront = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).find(
          (z) =>
            z !== pds.boostedZone &&
            botField.rearguards[z as keyof typeof botField.rearguards] &&
            !botField.rearguards[z as keyof typeof botField.rearguards]!.isRested
        );
        const anyRg = allRcZones.find(
          (z) => z !== pds.boostedZone && Boolean(botField.rearguards[z as keyof typeof botField.rearguards])
        );
        return { type: 'DS_SKILL_CONFIRM', targetUnitZone: standingFront || anyRg || 'VC' };
      }
      case 'MASK_HYDRAGRUM_ORDER': {
        const top5 = pds.top5Cards || [];
        const unitFilter = (c: Card) =>
          !c.cardType.includes('ORDER') &&
          c.cardType !== 'MARKER' &&
          (isDragontreeName(c) || isMasquesName(c));
        const masqIdx = top5.findIndex((c) => unitFilter(c) && isMasquesName(c));
        const dtIdx = top5.findIndex((c) => unitFilter(c) && isDragontreeName(c));
        const chosen = masqIdx !== -1 ? masqIdx : dtIdx;
        return {
          type: 'DS_SKILL_CONFIRM',
          topIndex: chosen !== -1 ? chosen : undefined,
        };
      }
      case 'MASK_HYDRAGRUM_DROP_ACT': {
        const vgName = vg?.name || '';
        const masqIdx = botField.hand.findIndex(
          (c) =>
            c.grade === 3 &&
            !c.cardType.includes('ORDER') &&
            c.cardType !== 'CREST' &&
            c.cardType !== 'G_UNIT' &&
            c.cardType !== 'MARKER' &&
            isMasquesName(c) &&
            c.name !== vgName &&
            (!isBicoMasquesCard(c) || Boolean(vg && isAstroeaName(vg))) &&
            (!isLianornMasquesCard(c) || Boolean(vg && isLianornName(vg)))
        );
        if (masqIdx !== -1) {
          return { type: 'DS_SKILL_CONFIRM', handIndex: masqIdx };
        }
        return { type: 'DS_SKILL_CANCEL' };
      }
      case 'CELESPHERE_ORDER': {
        const trigIndices = botField.drop
          .map((c, idx) => ({ c, idx }))
          .filter(({ c }) => isTriggerCard(c))
          .sort((a, b) => {
            const critA = a.c.triggerType === 'CRITICAL' ? 1 : 0;
            const critB = b.c.triggerType === 'CRITICAL' ? 1 : 0;
            return critB - critA;
          })
          .slice(0, 3)
          .map(({ idx }) => idx);
        return { type: 'DS_SKILL_CONFIRM', dropIndices: trigIndices };
      }
      case 'DEMON_SHERIDDER_PLACE': {
        if (!canPayCbWithDiscount(botField, 1, 'OTHER') || emptyMarkerZones.length === 0 || getAvailableDragontreeMarkers(botField).length === 0) {
          return { type: 'DS_SKILL_CANCEL' };
        }
        const prefOrder: UnitZone[] = ['RC_FRONT_RIGHT', 'RC_FRONT_LEFT', 'RC_BACK_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER'];
        const chosenZ = prefOrder.find((z) => emptyMarkerZones.includes(z)) || emptyMarkerZones[0];
        return { type: 'DS_SKILL_CONFIRM', targetRcZone: chosenZ };
      }
      case 'DEMON_SHERIDDER_ACT': {
        const srcZone = pds.zone || pds.sourceZone;
        if (!srcZone || srcZone === 'VC' || botField.soul.length < 2) {
          return { type: 'DS_SKILL_CANCEL' };
        }
        const sameCol = getSameColumnRcZones(srcZone);
        const callableAll = botField.soul
          .map((c, idx) => ({ c, idx }))
          .filter(
            ({ c }) =>
              !c.cardType.includes('ORDER') &&
              c.cardType !== 'CREST' &&
              c.cardType !== 'G_UNIT' &&
              c.cardType !== 'MARKER' &&
              c.grade <= 1
          )
          .sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
        const targetToKeep = botField.soul.length >= 3 ? callableAll[0] : undefined;
        const sbIndices = botField.soul
          .map((c, idx) => ({ c, idx }))
          .filter(({ idx }) => idx !== targetToKeep?.idx)
          .sort((a, b) => {
            const pA = a.c.triggerType === 'CRITICAL' ? 1 : 0;
            const pB = b.c.triggerType === 'CRITICAL' ? 1 : 0;
            return pA - pB || a.c.grade - b.c.grade;
          })
          .slice(0, 2)
          .map(({ idx }) => idx);
        if (sbIndices.length < 2) return { type: 'DS_SKILL_CANCEL' };
        const postSbSoul = botField.soul.filter((_, idx) => !sbIndices.includes(idx));
        const postCallIdx = targetToKeep ? postSbSoul.findIndex((c) => c.id === targetToKeep.c.id) : -1;
        const openSameColZone = sameCol.find((z) => !botField.rearguards[z as keyof typeof botField.rearguards]);
        if (postCallIdx !== -1 && openSameColZone) {
          return {
            type: 'DS_SKILL_CONFIRM',
            soulIndices: sbIndices,
            deckIndex: postCallIdx,
            targetRcZone: openSameColZone,
          };
        }
        return {
          type: 'DS_SKILL_CONFIRM',
          soulIndices: sbIndices,
        };
      }
      case 'GRIFFON_PLACE': {
        const trigDrops = botField.drop
          .map((c, idx) => ({ c, idx }))
          .filter(({ c }) => isTriggerCard(c))
          .sort(
            (a, b) =>
              (b.c.triggerType === 'CRITICAL' ? 1 : 0) -
              (a.c.triggerType === 'CRITICAL' ? 1 : 0)
          )
          .slice(0, 2)
          .map(({ idx }) => idx);
        return { type: 'DS_SKILL_CONFIRM', dropIndices: trigDrops };
      }
      case 'CLEAN_SWEEP_ACT': {
        if (!canPayCbWithDiscount(botField, 1, 'OTHER') || unprotectedOppRcs.length === 0) {
          return { type: 'DS_SKILL_CANCEL' };
        }
        return {
          type: 'DS_SKILL_CONFIRM',
          cleanSweepMyZones: [],
          cleanSweepOppZones: unprotectedOppRcs.slice(0, 3).map((x) => x.z),
        };
      }
      case 'LAMINA_RIDE_DISCARD': {
        if (botField.soul.length === 0) return { type: 'DS_SKILL_CANCEL' };
        const sbPref = botField.soul
          .map((c, idx) => ({ c, idx }))
          .sort((a, b) => {
            const pA = a.c.triggerType === 'CRITICAL' ? 1 : 0;
            const pB = b.c.triggerType === 'CRITICAL' ? 1 : 0;
            return pA - pB || a.c.grade - b.c.grade;
          })[0];
        return { type: 'DS_SKILL_CONFIRM', soulIndices: [sbPref.idx] };
      }
      case 'LAMINA_PLACE_HAND': {
        const vgGrade = vg?.grade || 0;
        const callable = botField.soul
          .map((c, idx) => ({ c, idx }))
          .filter(
            ({ c }) =>
              !c.cardType.includes('ORDER') &&
              c.cardType !== 'CREST' &&
              c.cardType !== 'G_UNIT' &&
              c.cardType !== 'MARKER' &&
              c.grade <= vgGrade
          )
          .sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
        for (const item of callable) {
          const z = pickSmartBotCallZone(botField, item.c, false, {
            preferBackRow: shouldPreferBackRowForCard(item.c),
            protectZones: pds.zone ? [pds.zone] : [],
            onlyOverwriteIfNeededOrUpgrade: true,
          });
          if (z) {
            return {
              type: 'DS_SKILL_CONFIRM',
              soulIndices: [item.idx],
              targetRcZone: z,
              extraSc: botField.deck.length >= 4,
            };
          }
        }
        return { type: 'DS_SKILL_CANCEL' };
      }
      case 'SKULL_CHEMDA_PLACE': {
        if (botField.soul.length === 0 || !canPayCbWithDiscount(botField, 1, 'OTHER')) {
          return { type: 'DS_SKILL_CANCEL' };
        }
        const sbPrefIdx = botField.soul.findIndex((c) => c.triggerType !== 'CRITICAL' && !isAstroeaName(c));
        const sbFallbackIdx = botField.soul.findIndex((c) => c.triggerType !== 'CRITICAL');
        const pickSoulIdx = sbPrefIdx !== -1 ? sbPrefIdx : sbFallbackIdx !== -1 ? sbFallbackIdx : botField.soul.length - 1;
        const prefOrder: UnitZone[] = ['RC_FRONT_RIGHT', 'RC_FRONT_LEFT', 'RC_BACK_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER'];
        const markerZone =
          getAvailableDragontreeMarkers(botField).length > 0
            ? prefOrder.find((z) => emptyMarkerZones.includes(z)) || emptyMarkerZones[0]
            : undefined;
        const maskDeckIdx = botField.deck.findIndex((c) => isMaskOfHydragrum(c));
        return {
          type: 'DS_SKILL_CONFIRM',
          soulIndices: [pickSoulIdx],
          targetRcZone: markerZone,
          deckIndex: maskDeckIdx !== -1 ? maskDeckIdx : undefined,
        };
      }
      case 'GRUDGE_CAGE_ORDER': {
        const maxG = Math.min(3, vg?.grade || 3);
        const soulPool = botField.soul
          .map((c, idx) => ({ c, idx }))
          .filter(
            ({ c }) =>
              !c.cardType.includes('ORDER') &&
              c.cardType !== 'CREST' &&
              c.cardType !== 'G_UNIT' &&
              c.cardType !== 'MARKER' &&
              c.grade <= maxG &&
              c.triggerType !== 'CRITICAL'
          )
          .sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
        for (const item of soulPool) {
          const z = pickSmartBotCallZone(botField, item.c, false, {
            preferBackRow: shouldPreferBackRowForCard(item.c),
            onlyOverwriteIfNeededOrUpgrade: true,
          });
          if (z) {
            return { type: 'DS_SKILL_CONFIRM', soulIndices: [item.idx], targetRcZone: z };
          }
        }
        return { type: 'DS_SKILL_CONFIRM', soulIndices: [] };
      }
      case 'IRUM_CAPRICORNUS_BOOST': {
        const dropTrigs = botField.drop
          .map((c, idx) => ({ c, idx }))
          .filter(({ c }) => isTriggerCard(c))
          .sort((a, b) => (b.c.triggerType === 'CRITICAL' ? 1 : 0) - (a.c.triggerType === 'CRITICAL' ? 1 : 0));
        if (dropTrigs.length > 0) {
          return { type: 'DS_SKILL_CONFIRM', dropIndices: [dropTrigs[0].idx] };
        }
        const handDrawIdx = botField.hand.findIndex((c) => c.triggerType === 'DRAW');
        if (handDrawIdx !== -1 && botField.deck.length >= 2) {
          return { type: 'DS_SKILL_CONFIRM', handIndex: handDrawIdx };
        }
        return { type: 'DS_SKILL_CANCEL' };
      }
      case 'FALCRACIA_ATTACK': {
        const dsDrops = botField.drop
          .map((c, idx) => ({ c, idx }))
          .filter(({ c }) => c.nation === 'Dark States' || c.secondaryNation === 'Dark States')
          .sort((a, b) => b.c.grade - a.c.grade);
        if (dsDrops.length > 0) {
          return { type: 'DS_SKILL_CONFIRM', dropIndices: [dsDrops[0].idx] };
        }
        return { type: 'DS_SKILL_CANCEL' };
      }
      case 'FALCRACIA_EOT': {
        return { type: 'DS_SKILL_CONFIRM', confirm: true };
      }
      case 'BICO_MASQUES_ACT': {
        const vgName = vg?.name || '';
        const dropIdx = botField.drop.findIndex((c) => isAstroeaName(c) && c.name !== vgName);
        const soulIdx = botField.soul.findIndex((c) => isAstroeaName(c) && c.name !== vgName);
        const handIdx = botField.hand.findIndex((c) => isAstroeaName(c) && c.name !== vgName);
        const oppTarget = unprotectedOppRcs[0]?.z;
        if (dropIdx !== -1) {
          return {
            type: 'DS_SKILL_CONFIRM',
            removeSource: 'DROP',
            removeIndex: dropIdx,
            targetOppRcZone: oppTarget,
          };
        }
        if (soulIdx !== -1) {
          return {
            type: 'DS_SKILL_CONFIRM',
            removeSource: 'SOUL',
            removeIndex: soulIdx,
            targetOppRcZone: oppTarget,
          };
        }
        if (handIdx !== -1) {
          return {
            type: 'DS_SKILL_CONFIRM',
            removeSource: 'HAND',
            removeIndex: handIdx,
            targetOppRcZone: oppTarget,
          };
        }
        return { type: 'DS_SKILL_CANCEL' };
      }
      case 'BICO_MASQUES_ATTACK': {
        if (botField.soul.length < 3 || !canPayCbWithDiscount(botField, 1, 'VANGUARD')) {
          return { type: 'DS_SKILL_CANCEL' };
        }
        const sbIndices = botField.soul
          .map((c, idx) => ({ c, idx }))
          .sort((a, b) => (b.c.triggerType === 'CRITICAL' ? 1 : 0) - (a.c.triggerType === 'CRITICAL' ? 1 : 0))
          .slice(0, 3)
          .map(({ idx }) => idx);
        const restedFront = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[])
          .filter((z) => botField.rearguards[z as keyof typeof botField.rearguards]?.isRested)
          .sort((a, b) => {
            const ua = botField.rearguards[a as keyof typeof botField.rearguards]!;
            const ub = botField.rearguards[b as keyof typeof botField.rearguards]!;
            return calculateUnitPower(ub, b, botField, true) - calculateUnitPower(ua, a, botField, true);
          })[0];
        const anyRg = allRcZones.find((z) => Boolean(botField.rearguards[z as keyof typeof botField.rearguards]));
        return {
          type: 'DS_SKILL_CONFIRM',
          soulIndices: sbIndices,
          targetUnitZone: restedFront || anyRg || 'VC',
        };
      }
      case 'SALGON_ON_HIT_VG': {
        const dropPicks = botField.drop
          .map((c, idx) => ({ c, idx }))
          .filter(({ c }) => !isMaskOfHydragrum(c))
          .sort((a, b) => {
            const s = (c: Card) => (c.triggerType === 'CRITICAL' ? 10 : isTriggerCard(c) ? 5 : 0);
            return s(b.c) - s(a.c);
          })
          .slice(0, 2)
          .map(({ idx }) => idx);
        return { type: 'DS_SKILL_CONFIRM', dropIndices: dropPicks };
      }
      default:
        return { type: 'DS_SKILL_CANCEL' };
    }
  }

  // Handle pendingStoicheiaSkill for bot
  if (state.pendingStoicheiaSkill && state.pendingStoicheiaSkill.playerId === botPlayerId) {
    const psto = state.pendingStoicheiaSkill;
    const vg = botField.vanguard?.card;
    const allRcZones: UnitZone[] = [
      'RC_FRONT_LEFT',
      'RC_FRONT_RIGHT',
      'RC_BACK_LEFT',
      'RC_BACK_CENTER',
      'RC_BACK_RIGHT',
    ];
    const backRcZones: UnitZone[] = ['RC_BACK_CENTER', 'RC_BACK_LEFT', 'RC_BACK_RIGHT'];
    const tokenPrefOrder: UnitZone[] = [
      'RC_BACK_CENTER',
      'RC_BACK_LEFT',
      'RC_BACK_RIGHT',
      'RC_FRONT_RIGHT',
      'RC_FRONT_LEFT',
    ];
    const emptyTokenZones = tokenPrefOrder.filter(
      (z) => !botField.rearguards[z as keyof typeof botField.rearguards]
    );
    const unprotectedOppRcs = allRcZones
      .map((z) => ({ z, u: opponentField.rearguards[z as keyof typeof opponentField.rearguards] }))
      .filter(
        (x): x is { z: UnitZone; u: FieldUnit } =>
          Boolean(x.u && !isProtectedFromOpponentChoice(opponentField, x.z))
      )
      .sort(
        (a, b) =>
          scoreOpponentRearguardThreat(b.u, b.z, opponentField) -
          scoreOpponentRearguardThreat(a.u, a.z, opponentField)
      );

    switch (psto.kind) {
      case 'ROROWA_G1_TOKEN': {
        return { type: 'STO_SKILL_CONFIRM', targetRcZone: 'RC_BACK_CENTER', confirm: true };
      }
      case 'ROROWA_G2_TOKEN': {
        const sacrificeCandidates = allRcZones
          .map((z) => ({ z, u: botField.rearguards[z as keyof typeof botField.rearguards] }))
          .filter((x): x is { z: UnitZone; u: FieldUnit } => Boolean(x.u))
          .sort((a, b) => scoreBoardUnit(a.u, a.z, botField, true) - scoreBoardUnit(b.u, b.z, botField, true));
        if (sacrificeCandidates.length === 0) return { type: 'STO_SKILL_CANCEL' };
        const victimZone = sacrificeCandidates[0].z;
        const availableAfterSacrifice = tokenPrefOrder.filter(
          (z) => z === victimZone || !botField.rearguards[z as keyof typeof botField.rearguards]
        );
        const summonZones = availableAfterSacrifice.slice(0, Math.min(2, Math.max(1, getAvailablePlantTokens(botField).length)));
        return {
          type: 'STO_SKILL_CONFIRM',
          targetUnitZone: victimZone,
          targetRcZones: summonZones,
        };
      }
      case 'BLACK_TEARS_VC': {
        const orderIdx = botField.drop.findIndex((c) => c.cardType === 'NORMAL_ORDER' || c.cardType === 'ORDER');
        if (orderIdx !== -1) {
          return { type: 'STO_SKILL_CONFIRM', dropIndex: orderIdx };
        }
        return { type: 'STO_SKILL_CANCEL' };
      }
      case 'ELMEDA_PLACE': {
        const eligible = getTolpazEligibleRideDeckCards(botField);
        if (eligible.length >= 2) {
          return {
            type: 'STO_SKILL_CONFIRM',
            rideDeckPickSources: eligible.slice(0, 2).map((x) => ({ source: x.source, index: x.index })),
          };
        }
        return { type: 'STO_SKILL_CANCEL' };
      }
      case 'ELMEDA_BUFF_PICK': {
        const standingFront = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).find((z) => {
          const u = botField.rearguards[z as keyof typeof botField.rearguards];
          return u && !u.isRested;
        });
        return { type: 'STO_SKILL_CONFIRM', targetUnitZone: standingFront || 'VC' };
      }
      case 'DIANTHA_PLACE': {
        const callable = botField.drop
          .map((c, idx) => ({ c, idx }))
          .filter(
            ({ c }) =>
              !c.cardType.includes('ORDER') &&
              c.cardType !== 'CREST' &&
              c.cardType !== 'G_UNIT' &&
              c.cardType !== 'MARKER' &&
              c.grade <= 3
          )
          .sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
        for (const item of callable) {
          const destZ = pickSmartBotCallZone(botField, item.c, false, {
            preferBackRow: shouldPreferBackRowForCard(item.c),
            onlyOverwriteIfNeededOrUpgrade: true,
          });
          if (destZ) {
            return { type: 'STO_SKILL_CONFIRM', dropIndex: item.idx, targetRcZone: destZ };
          }
        }
        return { type: 'STO_SKILL_CANCEL' };
      }
      case 'ROSARIUM_PLACE': {
        const pZone = psto.zone || psto.sourceZone;
        const sacrificeCandidates = allRcZones
          .filter((z) => z !== pZone)
          .map((z) => ({ z, u: botField.rearguards[z as keyof typeof botField.rearguards] }))
          .filter((x): x is { z: UnitZone; u: FieldUnit } => Boolean(x.u))
          .sort((a, b) => scoreBoardUnit(a.u, a.z, botField, true) - scoreBoardUnit(b.u, b.z, botField, true));
        if (sacrificeCandidates.length === 0) return { type: 'STO_SKILL_CANCEL' };
        const victimZone = sacrificeCandidates[0].z;
        const availableAfterSacrifice = tokenPrefOrder.filter(
          (z) => z !== pZone && (z === victimZone || !botField.rearguards[z as keyof typeof botField.rearguards])
        );
        const summonZones = availableAfterSacrifice.slice(0, 2);
        return {
          type: 'STO_SKILL_CONFIRM',
          targetUnitZone: victimZone,
          targetRcZones: summonZones.length > 0 ? summonZones : [victimZone],
        };
      }
      case 'SALVIA_PLACE': {
        const z = emptyTokenZones[0] || tokenPrefOrder.find((tz) => tz !== (psto.zone || psto.sourceZone));
        if (z) {
          return { type: 'STO_SKILL_CONFIRM', targetRcZone: z };
        }
        return { type: 'STO_SKILL_CANCEL' };
      }
      case 'RAPHAELOS_PLACE': {
        if (!canPayCbWithDiscount(botField, 1, 'OTHER')) return { type: 'STO_SKILL_CANCEL' };
        const zones = emptyTokenZones.slice(0, 2);
        if (zones.length > 0) {
          return { type: 'STO_SKILL_CONFIRM', targetRcZones: zones };
        }
        return { type: 'STO_SKILL_CANCEL' };
      }
      case 'HORUHORU_ACT': {
        const pZone = psto.zone || psto.sourceZone;
        const openAfterSelf = tokenPrefOrder.filter(
          (z) => z === pZone || !botField.rearguards[z as keyof typeof botField.rearguards]
        );
        const zones = openAfterSelf.slice(0, 2);
        const granfiaTarget =
          vg && vg.grade >= 3 && isGranfiaName(vg)
            ? (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).find((z) =>
                Boolean(botField.rearguards[z as keyof typeof botField.rearguards])
              ) || zones[0]
            : undefined;
        if (zones.length > 0) {
          return {
            type: 'STO_SKILL_CONFIRM',
            targetRcZones: zones,
            targetUnitZone: granfiaTarget,
          };
        }
        return { type: 'STO_SKILL_CANCEL' };
      }
      case 'MARGARET_DISCARD': {
        if (botField.soul.length === 0) return { type: 'STO_SKILL_CANCEL' };
        const sbPref = botField.soul
          .map((c, idx) => ({ c, idx }))
          .sort((a, b) => {
            const keepA = (isLianornName(a.c) ? 20 : 0) + a.c.grade * 5;
            const keepB = (isLianornName(b.c) ? 20 : 0) + b.c.grade * 5;
            return keepA - keepB;
          })[0];
        return { type: 'STO_SKILL_CONFIRM', soulIndices: [sbPref.idx] };
      }
      case 'MARGARET_PLACE': {
        if (!botField.personaRideUsedThisTurn || !canPayCbWithDiscount(botField, 1, 'OTHER')) {
          return { type: 'STO_SKILL_CANCEL' };
        }
        return { type: 'STO_SKILL_CONFIRM', confirm: true };
      }
      case 'FESTOSO_PLACE': {
        if (!psto.topCards) {
          if (!canPayCbWithDiscount(botField, 1, 'OTHER') || botField.deck.length === 0) {
            return { type: 'STO_SKILL_CANCEL' };
          }
          return { type: 'STO_SKILL_CONFIRM', confirm: true };
        }
        const top3 = psto.topCards;
        const mystIdx = top3.findIndex(isMystiarkHabitat);
        if (mystIdx !== -1) {
          return { type: 'STO_SKILL_CONFIRM', topIndex: mystIdx };
        }
        const unitCands = top3
          .map((c, idx) => ({ c, idx }))
          .filter(
            ({ c }) =>
              !c.cardType.includes('ORDER') &&
              c.cardType !== 'CREST' &&
              c.cardType !== 'G_UNIT' &&
              c.cardType !== 'MARKER' &&
              c.grade <= 3
          )
          .sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
        for (const item of unitCands) {
          const destZ = pickSmartBotCallZone(botField, item.c, false, {
            preferBackRow: shouldPreferBackRowForCard(item.c),
            onlyOverwriteIfNeededOrUpgrade: true,
          });
          if (destZ) {
            return { type: 'STO_SKILL_CONFIRM', topIndex: item.idx, targetRcZone: destZ };
          }
        }
        return { type: 'STO_SKILL_CONFIRM' };
      }
      case 'DEPS_ELI_PLACE': {
        const emptyMarkers = getEmptyDragontreeMarkerZones(botField);
        if (
          botField.soul.length === 0 ||
          !canPayCbWithDiscount(botField, 1, 'OTHER') ||
          getAvailableDragontreeMarkers(botField).length === 0 ||
          emptyMarkers.length === 0
        ) {
          return { type: 'STO_SKILL_CANCEL' };
        }
        const sbIdx = botField.soul.findIndex((c) => !isLianornName(c));
        const pickedSoul = sbIdx !== -1 ? sbIdx : botField.soul.length - 1;
        const prefMarker: UnitZone[] = ['RC_FRONT_RIGHT', 'RC_FRONT_LEFT', 'RC_BACK_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER'];
        const markerZone = prefMarker.find((z) => emptyMarkers.includes(z)) || emptyMarkers[0];
        const maskIdx = botField.deck.findIndex((c) => isMaskOfHydragrum(c));
        return {
          type: 'STO_SKILL_CONFIRM',
          soulIndices: [pickedSoul],
          targetRcZone: markerZone,
          deckIndex: maskIdx !== -1 ? maskIdx : undefined,
        };
      }
      case 'DEPS_ELI_MARKER': {
        const emptyMarkers = getEmptyDragontreeMarkerZones(botField);
        const prefMarker: UnitZone[] = ['RC_FRONT_RIGHT', 'RC_FRONT_LEFT', 'RC_BACK_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER'];
        const markerZone = prefMarker.find((z) => emptyMarkers.includes(z)) || emptyMarkers[0];
        return { type: 'STO_SKILL_CONFIRM', targetRcZone: markerZone };
      }
      case 'DEPS_ELI_SEARCH': {
        const maskIdx = botField.deck.findIndex((c) => isMaskOfHydragrum(c));
        return { type: 'STO_SKILL_CONFIRM', deckIndex: maskIdx !== -1 ? maskIdx : undefined };
      }
      case 'MYSTIARK_HABITAT_ORDER': {
        const top7 = psto.topCards || [];
        const vgGrade = vg?.grade ?? 0;
        const mystIdx = top7.findIndex((c) => isMystiarkHabitat(c) && c.grade <= vgGrade);
        if (mystIdx !== -1) {
          return { type: 'STO_SKILL_CONFIRM', topIndex: mystIdx };
        }
        const unitCands = top7
          .map((c, idx) => ({ c, idx }))
          .filter(
            ({ c }) =>
              !c.cardType.includes('ORDER') &&
              c.cardType !== 'CREST' &&
              c.cardType !== 'G_UNIT' &&
              c.cardType !== 'MARKER' &&
              c.grade <= vgGrade &&
              !c.triggerType &&
              !isSentinelCard(c)
          )
          .sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
        for (const item of unitCands) {
          const destZ = pickSmartBotCallZone(botField, item.c, false, {
            preferBackRow: shouldPreferBackRowForCard(item.c),
            onlyOverwriteIfNeededOrUpgrade: true,
          });
          if (destZ) {
            return { type: 'STO_SKILL_CONFIRM', topIndex: item.idx, targetRcZone: destZ };
          }
        }
        return { type: 'STO_SKILL_CONFIRM' };
      }
      case 'LIANORN_G3_ACT': {
        const vgGrade = vg?.grade ?? 3;
        const callable = botField.hand
          .map((c, idx) => ({ c, idx }))
          .filter(
            ({ c }) =>
              c.cardType === 'NORMAL_UNIT' &&
              !c.triggerType &&
              !isSentinelCard(c) &&
              !isLianornVivaceCard(c) &&
              !isLianornMasquesCard(c) &&
              c.grade <= vgGrade
          )
          .sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
        for (const item of callable) {
          const destZ = pickSmartBotCallZone(botField, item.c, false, {
            preferBackRow: shouldPreferBackRowForCard(item.c),
            onlyOverwriteIfNeededOrUpgrade: true,
          });
          if (destZ && !botField.rearguards[destZ as keyof typeof botField.rearguards]) {
            return {
              type: 'STO_SKILL_CONFIRM',
              callOrDiscardMode: 'CALL',
              handIndex: item.idx,
              targetRcZone: destZ,
            };
          }
        }
        const discardIdx = pickBestHandDiscardIndex(botField.hand, botField, opponentField);
        return {
          type: 'STO_SKILL_CONFIRM',
          callOrDiscardMode: 'DISCARD',
          handIndex: discardIdx !== -1 ? discardIdx : 0,
        };
      }
      case 'LIANORN_G3_ATTACK': {
        const standingBoosters = backRcZones.filter((z) => {
          const u = botField.rearguards[z as keyof typeof botField.rearguards];
          return Boolean(u && !u.isRested && canUnitBoost(u, botField.vanguard, botField));
        });
        if (botField.soul.length === 0 || botField.hand.length === 0 || standingBoosters.length === 0) {
          return { type: 'STO_SKILL_CANCEL' };
        }
        const discardIdx = pickBestHandDiscardIndex(botField.hand, botField, opponentField);
        if (discardIdx === -1) return { type: 'STO_SKILL_CANCEL' };
        const discardKeep = handKeepValueScore(botField.hand[discardIdx], botField, opponentField, false);
        const totalBoostCount = standingBoosters.length + (state.currentAttack?.boostZones?.length || 0);
        if (discardKeep >= 820 && opponentField.damage.length < 4 && totalBoostCount < 3) {
          return { type: 'STO_SKILL_CANCEL' };
        }
        const sbIdx = botField.soul.findIndex((c) => !isLianornName(c));
        return {
          type: 'STO_SKILL_CONFIRM',
          soulIndices: [sbIdx !== -1 ? sbIdx : botField.soul.length - 1],
          handIndex: discardIdx,
        };
      }
      case 'LIANORN_G3_STAND_END': {
        const cands = backRcZones
          .filter((z) => Boolean(botField.rearguards[z as keyof typeof botField.rearguards]))
          .sort((a, b) => {
            const ua = botField.rearguards[a as keyof typeof botField.rearguards]!;
            const ub = botField.rearguards[b as keyof typeof botField.rearguards]!;
            const la = ua.card.id.startsWith('sto-luster-impart') ? 1 : 0;
            const lb = ub.card.id.startsWith('sto-luster-impart') ? 1 : 0;
            if (la !== lb) return lb - la;
            const ra = ua.isRested ? 1 : 0;
            const rb = ub.isRested ? 1 : 0;
            if (ra !== rb) return rb - ra;
            return calculateUnitPower(ub, b, botField, true) - calculateUnitPower(ua, a, botField, true);
          });
        return { type: 'STO_SKILL_CONFIRM', targetUnitZones: cands.slice(0, 2) };
      }
      case 'LIANORN_MASQUES_ACT': {
        const vgName = vg?.name || '';
        let removeSource: 'HAND' | 'SOUL' | 'DROP' | undefined;
        let removeIndex = -1;
        const dropLiaIdx = botField.drop.findIndex((c) => isLianornName(c) && c.name !== vgName);
        const soulLiaIdx = botField.soul.findIndex((c) => isLianornName(c) && c.name !== vgName);
        const handLiaIdx = botField.hand.findIndex((c) => isLianornName(c) && c.name !== vgName);
        if (dropLiaIdx !== -1) {
          removeSource = 'DROP';
          removeIndex = dropLiaIdx;
        } else if (soulLiaIdx !== -1) {
          removeSource = 'SOUL';
          removeIndex = soulLiaIdx;
        } else if (handLiaIdx !== -1) {
          removeSource = 'HAND';
          removeIndex = handLiaIdx;
        }
        if (!removeSource || removeIndex === -1) return { type: 'STO_SKILL_CANCEL' };
        const g1Drops = botField.drop
          .map((c, idx) => ({ c, idx }))
          .filter(
            ({ c }) =>
              !c.cardType.includes('ORDER') &&
              c.cardType !== 'CREST' &&
              c.cardType !== 'G_UNIT' &&
              c.cardType !== 'MARKER' &&
              c.grade <= 1
          )
          .sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
        let dropIndex: number | undefined;
        let targetRcZone: UnitZone | undefined;
        for (const item of g1Drops) {
          const destZ = pickSmartBotCallZone(botField, item.c, false, {
            preferBackRow: shouldPreferBackRowForCard(item.c),
            onlyOverwriteIfNeededOrUpgrade: true,
          });
          if (destZ) {
            dropIndex = item.idx;
            targetRcZone = destZ;
            break;
          }
        }
        return {
          type: 'STO_SKILL_CONFIRM',
          removeSource,
          removeIndex,
          dropIndex,
          targetRcZone,
          targetOppRcZone: unprotectedOppRcs[0]?.z,
        };
      }
      case 'LIANORN_MASQUES_ATTACK': {
        const standingBoosters = backRcZones.filter((z) => {
          const u = botField.rearguards[z as keyof typeof botField.rearguards];
          return Boolean(
            u &&
              !u.isRested &&
              !(state.currentAttack?.boostZones || []).includes(z) &&
              canUnitBoost(u, botField.vanguard, botField)
          );
        });
        if (standingBoosters.length > 0) {
          return { type: 'STO_SKILL_CONFIRM', targetUnitZones: standingBoosters.slice(0, 3) };
        }
        return { type: 'STO_SKILL_CANCEL' };
      }
      case 'LIANORN_MASQUES_STAND_END': {
        if (!canPayCbWithDiscount(botField, 1, 'VANGUARD')) return { type: 'STO_SKILL_CANCEL' };
        const cands = allRcZones
          .filter((z) => Boolean(botField.rearguards[z as keyof typeof botField.rearguards]))
          .sort((a, b) => {
            const ua = botField.rearguards[a as keyof typeof botField.rearguards]!;
            const ub = botField.rearguards[b as keyof typeof botField.rearguards]!;
            const frontDiff = (isFrontRowZone(b) ? 1 : 0) - (isFrontRowZone(a) ? 1 : 0);
            if (frontDiff !== 0) return frontDiff;
            const la = ua.card.id.startsWith('sto-luster-impart') ? 1 : 0;
            const lb = ub.card.id.startsWith('sto-luster-impart') ? 1 : 0;
            if (la !== lb) return lb - la;
            return calculateUnitPower(ub, b, botField, true) - calculateUnitPower(ua, a, botField, true);
          });
        if (cands.length > 0) {
          return { type: 'STO_SKILL_CONFIRM', targetUnitZones: cands.slice(0, 2) };
        }
        return { type: 'STO_SKILL_CANCEL' };
      }
      case 'LIANORN_VIVACE_STAND_END': {
        if (!canPayCbWithDiscount(botField, 1, 'VANGUARD')) return { type: 'STO_SKILL_CANCEL' };
        const frontCands = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).filter((z) =>
          Boolean(botField.rearguards[z as keyof typeof botField.rearguards])
        );
        const backCands = (['RC_BACK_LEFT', 'RC_BACK_RIGHT', 'RC_BACK_CENTER'] as UnitZone[])
          .filter((z) => Boolean(botField.rearguards[z as keyof typeof botField.rearguards]))
          .sort((a, b) => {
            const ua = botField.rearguards[a as keyof typeof botField.rearguards]!;
            const ub = botField.rearguards[b as keyof typeof botField.rearguards]!;
            const pairA =
              (a === 'RC_BACK_LEFT' && botField.rearguards.RC_FRONT_LEFT) ||
              (a === 'RC_BACK_RIGHT' && botField.rearguards.RC_FRONT_RIGHT)
                ? 1
                : 0;
            const pairB =
              (b === 'RC_BACK_LEFT' && botField.rearguards.RC_FRONT_LEFT) ||
              (b === 'RC_BACK_RIGHT' && botField.rearguards.RC_FRONT_RIGHT)
                ? 1
                : 0;
            if (pairA !== pairB) return pairB - pairA;
            return calculateUnitPower(ub, b, botField, true) - calculateUnitPower(ua, a, botField, true);
          });
        const picked: UnitZone[] = [];
        for (const z of frontCands) {
          if (picked.length < 3) picked.push(z);
        }
        if (picked.length < 2 && botField.vanguard && botField.deck.length >= 2) {
          picked.push('VC');
        }
        for (const z of backCands) {
          if (picked.length < 3 && !picked.includes(z)) picked.push(z);
        }
        if (picked.length < 3 && botField.vanguard && !picked.includes('VC') && botField.deck.length >= 2) {
          picked.push('VC');
        }
        if (picked.length > 0) {
          return { type: 'STO_SKILL_CONFIRM', targetUnitZones: picked.slice(0, 3) };
        }
        return { type: 'STO_SKILL_CANCEL' };
      }
      case 'ROSARIUM_ATTACK': {
        const pZone = psto.zone || psto.sourceZone;
        const backCands = backRcZones
          .filter((z) => z !== pZone && Boolean(botField.rearguards[z as keyof typeof botField.rearguards]))
          .sort((a, b) => {
            const ua = botField.rearguards[a as keyof typeof botField.rearguards]!;
            const ub = botField.rearguards[b as keyof typeof botField.rearguards]!;
            return calculateUnitPower(ub, b, botField, true) - calculateUnitPower(ua, a, botField, true);
          });
        if (backCands.length > 0) {
          return { type: 'STO_SKILL_CONFIRM', targetUnitZone: backCands[0] };
        }
        return { type: 'STO_SKILL_CANCEL' };
      }
      case 'LUSTER_STAND': {
        if (botField.soul.length === 0) return { type: 'STO_SKILL_CANCEL' };
        const sbIdx = botField.soul.findIndex((c) => !isLianornName(c));
        return {
          type: 'STO_SKILL_CONFIRM',
          soulIndices: [sbIdx !== -1 ? sbIdx : botField.soul.length - 1],
        };
      }
      case 'ALANA_BOOST_END': {
        const standingFront = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).find((z) => {
          const u = botField.rearguards[z as keyof typeof botField.rearguards];
          return Boolean(u && !u.isRested);
        });
        return { type: 'STO_SKILL_CONFIRM', targetUnitZone: standingFront || 'VC' };
      }
      case 'ELENTIS_EOT': {
        if ((botField.vgBoostCountThisTurn || 0) >= 3) {
          const fdIdx = botField.damage.findIndex((d) => !d.isFaceUp);
          return {
            type: 'STO_SKILL_CONFIRM',
            confirm: true,
            damageIndex: fdIdx !== -1 ? fdIdx : undefined,
          };
        }
        return { type: 'STO_SKILL_CANCEL' };
      }
      case 'BUD_BLESSING_HIT': {
        const pZone = psto.zone || psto.sourceZone;
        const hitUnit = pZone && pZone !== 'VC' ? botField.rearguards[pZone as keyof typeof botField.rearguards] : null;
        if (hitUnit && !isPlantTokenCard(hitUnit.card)) {
          return { type: 'STO_SKILL_CONFIRM', confirm: true };
        }
        return { type: 'STO_SKILL_CANCEL' };
      }
      default:
        return { type: 'STO_SKILL_CANCEL' };
    }
  }

  // Close revealed card modal
  if (state.revealedCard && state.revealedCard.sourcePlayerId === botPlayerId) {
    return { type: 'CLOSE_REVEALED_CARD' };
  }

  // Pending Deck Search for Bot
  if (state.pendingDeckSearch && state.pendingDeckSearch.playerId === botPlayerId) {
    const purpose = state.pendingDeckSearch.purpose;
    const cardIdx = botField.deck.findIndex((c) => {
      if (purpose === 'REIYU_SEARCH_VAIRINA') {
        return c.id === 'de-006' || c.name === 'เวลรีนา' || c.name.toLowerCase() === 'vairina';
      }
      if (purpose === 'RINO_SEARCH_TRICKSTAR') {
        return c.id === 'de-005' || c.name.includes('ทริคสตาร์') || c.name.includes('ทริกสตาร์') || c.name.toLowerCase() === 'trickstar';
      }
      return c.name.includes(state.pendingDeckSearch!.targetCardName);
    });

    if (cardIdx !== -1) {
      const calledCard = botField.deck[cardIdx];
      const smartZone =
        pickSmartBotCallZone(botField, calledCard, state.phase === 'BATTLE', {
          preferBackRow: purpose !== 'RINO_SEARCH_TRICKSTAR' && shouldPreferBackRowForCard(calledCard),
        }) || 'RC_FRONT_LEFT';
      return {
        type: 'RESOLVE_DECK_SEARCH',
        chosenDeckIndex: cardIdx,
        targetRcZone: smartZone,
      };
    }
    return { type: 'RESOLVE_DECK_SEARCH', cancel: true };
  }

  // Pending Vairina Retire for Bot (strictly avoids protected units)
  if (state.pendingVairinaRetire && state.pendingVairinaRetire.attackerPlayerId === botPlayerId) {
    const candidateTargets = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_CENTER', 'RC_BACK_LEFT', 'RC_BACK_RIGHT'] as UnitZone[])
      .map((z) => ({ zone: z, unit: opponentField.rearguards[z as keyof typeof opponentField.rearguards] }))
      .filter(
        (item): item is { zone: UnitZone; unit: FieldUnit } =>
          !!item.unit &&
          item.unit.card.name !== 'ทริคสตาร์' &&
          item.unit.card.name !== 'ทริกสตาร์' &&
          item.unit.card.name !== 'Trickstar' &&
          item.unit.card.id !== 'de-005' &&
          !isProtectedFromOpponentChoice(opponentField, item.zone)
      )
      .sort((a, b) => scoreOpponentRearguardThreat(b.unit, b.zone, opponentField) - scoreOpponentRearguardThreat(a.unit, a.zone, opponentField));

    if (candidateTargets.length > 0 && botField.soul.length >= 2) {
      const sb = buildBotCostSelection(
        {
          id: 'bot-vret',
          playerId: botPlayerId,
          title: '',
          description: '',
          steps: [{ kind: 'SB', count: 2 }],
          pendingAction: { type: 'END_TURN' },
          canCancel: true,
        },
        botField,
        true
      );
      return {
        type: 'VAIRINA_RETIRE_CONFIRM',
        soulIndices: sb.sbIndices && sb.sbIndices.length === 2 ? sb.sbIndices : [0, 1],
        targetOpponentRcZone: candidateTargets[0].zone,
      };
    }
    return { type: 'VAIRINA_RETIRE_CANCEL' };
  }

  // Pending Valiente Restand for Bot (never discard Sentinel/G4 unless lethal)
  if (state.pendingValienteRestand && state.pendingValienteRestand.attackerPlayerId === botPlayerId) {
    const hasFaceUpDamage = botField.damage.some((d) => d.isFaceUp);
    if (hasFaceUpDamage && botField.hand.length > 0) {
      const discardIdx = pickBestHandDiscardIndex(botField.hand, botField, opponentField);
      const discardScore = discardIdx !== -1 ? handKeepValueScore(botField.hand[discardIdx], botField, opponentField, false) : 9999;
      if (discardIdx !== -1 && (discardScore < 900 || opponentField.damage.length >= 4)) {
        return {
          type: 'VALIENTE_RESTAND_CONFIRM',
          discardHandIndex: discardIdx,
        };
      }
    }
    return { type: 'VALIENTE_RESTAND_CANCEL' };
  }

  // Pending Esperaridea Restand for Bot — supports multi-Esperaridea standing!
  if (state.pendingEsperarideaStand && state.pendingEsperarideaStand.playerId === botPlayerId) {
    const candidates = (state.pendingEsperarideaStand.candidateZones && state.pendingEsperarideaStand.candidateZones.length > 0)
      ? state.pendingEsperarideaStand.candidateZones
      : state.pendingEsperarideaStand.zone
        ? [state.pendingEsperarideaStand.zone]
        : [];
    const maxAffordable = Math.min(candidates.length, botField.soul.length);
    if (maxAffordable > 1) {
      const sb = buildBotCostSelection(
        {
          id: 'bot-esp',
          playerId: botPlayerId,
          title: '',
          description: '',
          steps: [{ kind: 'SB', count: maxAffordable }],
          pendingAction: { type: 'END_TURN' },
          canCancel: true,
        },
        botField,
        true
      );
      return {
        type: 'ESPERARIDEA_STAND_CONFIRM_MULTI',
        chosenZones: candidates.slice(0, maxAffordable),
        soulIndices: sb.sbIndices || [],
      };
    } else if (maxAffordable === 1 && candidates[0]) {
      const sb = buildBotCostSelection(
        {
          id: 'bot-esp1',
          playerId: botPlayerId,
          title: '',
          description: '',
          steps: [{ kind: 'SB', count: 1 }],
          pendingAction: { type: 'END_TURN' },
          canCancel: true,
        },
        botField,
        true
      );
      return {
        type: 'ESPERARIDEA_STAND_CONFIRM',
        zone: candidates[0],
        soulIndex: sb.sbIndices?.[0] ?? botField.soul.length - 1,
      };
    }
    return { type: 'ESPERARIDEA_STAND_CANCEL' };
  }

  // Pending Himena Top 7 Search for Bot
  if (state.pendingHimenaSearch && state.pendingHimenaSearch.playerId === botPlayerId) {
    const hasFaceUpDamage = botField.damage.some((d) => d.isFaceUp);
    if (hasFaceUpDamage && state.pendingHimenaSearch.cards.length > 0) {
      const ranked = state.pendingHimenaSearch.cards
        .map((c, idx) => ({
          c,
          idx,
          prio:
            c.id === 'de-008'
              ? 100
              : c.id === 'de-007' || c.id === 'de-013'
                ? 90
                : c.canOverDress
                  ? 70
                  : c.id === 'de-005' || c.name.includes('ทริคสตาร์') || c.name.includes('ทริกสตาร์')
                    ? 65
                    : 0,
        }))
        .filter((x) => x.prio > 0)
        .sort((a, b) => b.prio - a.prio);
      if (ranked.length > 0) {
        return { type: 'HIMENA_SEARCH_CONFIRM', chosenCardIndex: ranked[0].idx };
      }
    }
    return { type: 'HIMENA_SEARCH_CANCEL' };
  }

  // Pending Retsuji Drop Retrieve for Bot
  if (state.pendingRetsuji && state.pendingRetsuji.playerId === botPlayerId) {
    const hasFaceUpDamage = botField.damage.some((d) => d.isFaceUp);
    if (hasFaceUpDamage && botField.drop.length > 0) {
      const ranked = botField.drop
        .map((c, idx) => ({
          c,
          idx,
          prio:
            c.id === 'de-008'
              ? 100
              : c.id === 'de-007' || c.id === 'de-013'
                ? 90
                : c.canOverDress
                  ? 75
                  : c.id === 'de-005' || c.name.includes('ทริคสตาร์') || c.name.includes('ทริกสตาร์')
                    ? 60
                    : 0,
        }))
        .filter((x) => x.prio > 0)
        .sort((a, b) => b.prio - a.prio);
      if (ranked.length > 0) {
        return { type: 'RETSUJI_CONFIRM', dropCardIndex: ranked[0].idx };
      }
    }
    return { type: 'RETSUJI_CANCEL' };
  }

  // Pending Arcs Skill for Bot
  if (state.pendingArcsSkill && state.pendingArcsSkill.playerId === botPlayerId) {
    const hasFaceUpDamage = botField.damage.some((d) => d.isFaceUp);
    if (hasFaceUpDamage) {
      return { type: 'ARCS_SKILL_CONFIRM', zone: state.pendingArcsSkill.zone };
    }
    return { type: 'ARCS_SKILL_CANCEL' };
  }

  // Pending Burning Flail put-to-soul boost for Bot
  if (state.pendingBurningFlail && state.pendingBurningFlail.playerId === botPlayerId) {
    const standingFront = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'VC'] as UnitZone[]).find((z) => {
      const u = z === 'VC' ? botField.vanguard : botField.rearguards[z as keyof typeof botField.rearguards];
      return u && !u.isRested;
    }) || 'VC';
    return {
      type: 'BURNING_FLAIL_CONFIRM',
      targetPowerZone: standingFront,
    };
  }

  // Pending Tachyon G2 Ride Search for Bot
  if (state.pendingTachyonG2Ride && state.pendingTachyonG2Ride.playerId === botPlayerId) {
    const top5 = botField.deck.slice(0, 5);
    const tachyonIdx = top5.findIndex((c) => c.name.includes('ทาคิออน') || c.id.includes('tachyon'));
    if (botField.damage.some((d) => d.isFaceUp)) {
      return { type: 'TACHYON_G2_RIDE_CONFIRM', chosenTopIndex: tachyonIdx !== -1 ? tachyonIdx : undefined };
    }
    return { type: 'TACHYON_G2_RIDE_CANCEL' };
  }

  // Pending Experiment Agnes Tachyon Ride Skill for Bot
  if (state.pendingTachyonExpRide && state.pendingTachyonExpRide.playerId === botPlayerId) {
    if (state.pendingTachyonExpRide.candidates.length > 0) {
      return { type: 'TACHYON_EXP_RIDE_CONFIRM', candidateIndex: 0 };
    }
    return { type: 'TACHYON_EXP_RIDE_CANCEL' };
  }

  // Pending Experiment Agnes Attack Soul Bind & Crit Target for Bot
  if (state.pendingTachyonExpAttack && state.pendingTachyonExpAttack.playerId === botPlayerId) {
    const soulIdx = state.pendingTachyonExpAttack.soulIndex;
    const umaZones = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_CENTER', 'RC_BACK_LEFT', 'RC_BACK_RIGHT'] as UnitZone[])
      .map((z) => ({ z, u: botField.rearguards[z as keyof typeof botField.rearguards] }))
      .filter(({ u }) => u && (u.card.race.includes('สาวม้า') || u.card.race.includes('ม้า')))
      .sort((a, b) => (a.u!.isRested ? 1 : 0) - (b.u!.isRested ? 1 : 0) || scoreBoardUnit(b.u!, b.z, botField, true) - scoreBoardUnit(a.u!, a.z, botField, true))
      .map((x) => x.z);
    if (botField.vanguard && botField.vanguard.card.race.includes('สาวม้า')) {
      umaZones.push('VC');
    }
    return {
      type: 'TACHYON_EXP_ATTACK_CONFIRM',
      soulIndex: soulIdx,
      targetUnitZones: umaZones.slice(0, state.pendingTachyonExpAttack.maxCritTargets),
    };
  }

  // Pending Satsuki Sho Stand Selector for Bot
  if (state.pendingSatsukiShoStand && state.pendingSatsukiShoStand.playerId === botPlayerId) {
    const canPay = botField.damage.filter((d) => d.isFaceUp).length >= 2 && botField.soul.length >= 1;
    if (canPay) {
      const restedZones = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[])
        .filter((z) => botField.rearguards[z as keyof typeof botField.rearguards]?.isRested)
        .sort(
          (a, b) =>
            scoreBoardUnit(botField.rearguards[b as keyof typeof botField.rearguards]!, b, botField, true) -
            scoreBoardUnit(botField.rearguards[a as keyof typeof botField.rearguards]!, a, botField, true)
        );
      if (restedZones.length > 0) {
        return {
          type: 'SATSUKI_SHO_STAND_CONFIRM',
          rearguardZones: restedZones.slice(0, state.pendingSatsukiShoStand.maxSelectable),
        };
      }
    }
    return { type: 'SATSUKI_SHO_STAND_CANCEL' };
  }

  // Pending Uma Crest Field Search for Bot
  if (state.pendingUmaFieldSearch && state.pendingUmaFieldSearch.playerId === botPlayerId) {
    if (state.pendingUmaFieldSearch.candidates.length > 0) {
      return { type: 'UMA_FIELD_FETCH_CONFIRM', candidateIndex: 0 };
    }
    return { type: 'UMA_FIELD_FETCH_CANCEL' };
  }

  // Pending Jungle Pocket Search for Bot
  if (state.pendingPocketSearch && state.pendingPocketSearch.playerId === botPlayerId) {
    const isEligible = (c: Card) => (c.cardType === 'NORMAL_UNIT' && !isSentinelCard(c)) || c.cardType === 'SET_ORDER';
    const topCards = state.pendingPocketSearch.topCards;
    const orderIdx = topCards.findIndex((c) => isEligible(c) && c.cardType === 'SET_ORDER');
    const eligibleIdx = orderIdx !== -1 ? orderIdx : topCards.findIndex(isEligible);
    if (eligibleIdx !== -1) {
      return { type: 'POCKET_SEARCH_CONFIRM', chosenDeckCardIndex: eligibleIdx };
    }
    return { type: 'POCKET_SEARCH_CANCEL' };
  }

  // Pending Tachyon G3 Attack for Bot
  if (state.pendingTachyonG3Attack && state.pendingTachyonG3Attack.playerId === botPlayerId) {
    if (botField.soul.length > 0) {
      const sb = buildBotCostSelection(
        {
          id: 'bot-tg3',
          playerId: botPlayerId,
          title: '',
          description: '',
          steps: [{ kind: 'SB', count: 1 }],
          pendingAction: { type: 'END_TURN' },
          canCancel: true,
        },
        botField,
        true
      );
      return { type: 'TACHYON_G3_ATTACK_CONFIRM', paySb1: true, soulIndex: sb.sbIndices?.[0] ?? botField.soul.length - 1 };
    }
    return { type: 'TACHYON_G3_ATTACK_CANCEL' };
  }

  // Pending Daiwa Scarlet ACT Search for Bot
  if (state.pendingDaiwaScarletAct && state.pendingDaiwaScarletAct.playerId === botPlayerId) {
    const { orderCards, deckCandidates } = state.pendingDaiwaScarletAct;
    if (orderCards.length > 0 && deckCandidates.length > 0) {
      const expCand = deckCandidates.find((c) => c.card.id === 'dressup-agnes' || c.card.name.includes('Experiment'));
      const chosenCand = expCand || deckCandidates[0];
      return {
        type: 'DAIWA_SCARLET_ACT_CONFIRM',
        chosenOrderIndex: 0,
        chosenDeckCardIndex: chosenCand.deckIndex,
      };
    }
    return { type: 'DAIWA_SCARLET_ACT_CANCEL' };
  }

  // Pending Daiwa Scarlet Boost for Bot
  if (state.pendingDaiwaScarletBoost && state.pendingDaiwaScarletBoost.playerId === botPlayerId) {
    const dropIdx = botField.drop.length > 0 ? botField.drop.length - 1 : undefined;
    const dmgIdx = botField.damage.findIndex((d) => !d.isFaceUp);
    return {
      type: 'DAIWA_SCARLET_BOOST_CONFIRM',
      chosenDropIndex: dropIdx,
      chosenDamageIndex: dmgIdx !== -1 ? dmgIdx : undefined,
      dropIndex: dropIdx,
      damageIndex: dmgIdx !== -1 ? dmgIdx : undefined,
    };
  }

  // Pending Daughter Scarlet G2 Call for Bot
  if (state.pendingScarletCall && state.pendingScarletCall.playerId === botPlayerId) {
    const hasSoul = botField.soul.length >= 1;
    const orderCount = botField.orderZone.filter((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma').length;
    return { type: 'SCARLET_G2_CALL_CONFIRM', payCost: hasSoul || orderCount >= 2 };
  }

  // Pending Hopeful Stakes for Bot
  if (state.pendingHopefulStakes && state.pendingHopefulStakes.playerId === botPlayerId) {
    return { type: 'HOPEFUL_STAKES_PAY', payCost: botField.soul.length >= 1 };
  }

  // Pending Edwidge Boost for Bot
  if (state.pendingEdwidgeBoost && state.pendingEdwidgeBoost.playerId === botPlayerId) {
    const standingFront = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'VC'] as UnitZone[]).find((z) => {
      const u = z === 'VC' ? botField.vanguard : botField.rearguards[z as keyof typeof botField.rearguards];
      return u && !u.isRested;
    }) || 'VC';
    return {
      type: 'EDWIDGE_BOOST_CONFIRM',
      targetUnitZone: standingFront,
      targetPowerZone: standingFront,
    };
  }

  // Pending Medicine Select RC for Bot
  if (state.pendingMedicineSelectRc && state.pendingMedicineSelectRc.playerId === botPlayerId) {
    const rcZone = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_CENTER', 'RC_BACK_LEFT', 'RC_BACK_RIGHT'] as UnitZone[]).find(
      (z) => !!botField.rearguards[z as keyof typeof botField.rearguards]
    ) || 'RC_FRONT_LEFT';
    return {
      type: 'TACHYON_MEDICINE_BUFF_RC',
      targetRcZone: rcZone,
    };
  }

  // Pending Max Speed Order for Bot (respects opponent protection)
  if (state.pendingMaxSpeedOrder && state.pendingMaxSpeedOrder.playerId === botPlayerId) {
    const soulIdx = botField.soul.length > 0 ? botField.soul.length - 1 : 0;
    const oppRgs = (state.pendingMaxSpeedOrder.opponentRearguards || []).filter(
      (r) => !isProtectedFromOpponentChoice(opponentField, r.zone)
    );
    const bestOpp = [...oppRgs].sort(
      (a, b) => scoreOpponentRearguardThreat(b.unit, b.zone, opponentField) - scoreOpponentRearguardThreat(a.unit, a.zone, opponentField)
    )[0];
    return {
      type: 'MAX_SPEED_ORDER_CONFIRM',
      orderIndex: state.pendingMaxSpeedOrder.orderIndex,
      orderCardId: state.pendingMaxSpeedOrder.orderCardId,
      soulIndex: soulIdx,
      targetOpponentRcZone: bestOpp?.zone,
      didNotBind: !bestOpp?.zone,
    };
  }

  // Pending Arima Kinen for Bot
  if (state.pendingArimaKinen && state.pendingArimaKinen.playerId === botPlayerId) {
    const dmgIdx = pickNormalFirstFaceUpDamageIndices(botField, 1)[0] ?? -1;
    if (dmgIdx !== -1) {
      return {
        type: 'ARIMA_KINEN_CONFIRM',
        orderIndex: state.pendingArimaKinen.orderIndex,
        orderCardId: state.pendingArimaKinen.orderCardId,
        damageIndex: dmgIdx,
      };
    }
    return { type: 'ARIMA_KINEN_CANCEL' };
  }

  // Pending Help Me Cafe Place for Bot
  if (state.pendingHelpMeCafePlace && state.pendingHelpMeCafePlace.playerId === botPlayerId) {
    const dropCards = state.pendingHelpMeCafePlace.dropCards || [];
    if (dropCards.length > 0) {
      const sorted = [...dropCards].sort((a, b) => scoreDropRecoveryCard(b.card) - scoreDropRecoveryCard(a.card));
      return {
        type: 'HELP_ME_CAFE_PLACE_CONFIRM',
        dropIndex: sorted[0].dropIndex,
      };
    }
    return { type: 'HELP_ME_CAFE_PLACE_CANCEL' };
  }

  // Pending Help Me Cafe Act for Bot
  if (state.pendingHelpMeCafeAct && state.pendingHelpMeCafeAct.playerId === botPlayerId) {
    const cands = [...(state.pendingHelpMeCafeAct.eligibleDropCards || state.pendingHelpMeCafeAct.candidates || [])].sort(
      (a, b) => scoreBotCalledUnit(b.card, false) - scoreBotCalledUnit(a.card, false)
    );
    const openZones = state.pendingHelpMeCafeAct.openRcZones || [];
    if (cands.length >= 2 && openZones.length > 0) {
      const callCard = cands[0].card;
      const preferBack = shouldPreferBackRowForCard(callCard);
      const preferredZones: UnitZone[] = preferBack
        ? ['RC_BACK_CENTER', 'RC_BACK_LEFT', 'RC_BACK_RIGHT', 'RC_FRONT_RIGHT', 'RC_FRONT_LEFT']
        : ['RC_FRONT_RIGHT', 'RC_FRONT_LEFT', 'RC_BACK_CENTER', 'RC_BACK_LEFT', 'RC_BACK_RIGHT'];
      const openRc = preferredZones.find((z) => openZones.includes(z)) || openZones[0];
      return {
        type: 'HELP_ME_CAFE_ACT_CONFIRM',
        orderIndex: state.pendingHelpMeCafeAct.orderIndex,
        orderCardId: state.pendingHelpMeCafeAct.orderCardId,
        callDropIndex: cands[0].dropIndex,
        targetRcZone: openRc,
        bottomDeckDropIndex: cands[cands.length - 1].dropIndex,
      };
    }
    return { type: 'HELP_ME_CAFE_ACT_CANCEL' };
  }

  // Pending Tachyon Sugar for Bot
  if (state.pendingTachyonSugar && state.pendingTachyonSugar.playerId === botPlayerId) {
    if (state.pendingTachyonSugar.candidates.length > 0) {
      const sorted = [...state.pendingTachyonSugar.candidates].sort(
        (a, b) => scoreDropRecoveryCard(b.card) - scoreDropRecoveryCard(a.card)
      );
      return {
        type: 'TACHYON_SUGAR_CONFIRM',
        orderIndex: state.pendingTachyonSugar.orderIndex,
        dropIndex: sorted[0].dropIndex,
      };
    }
    return { type: 'TACHYON_SUGAR_CANCEL' };
  }

  const hardCyber = isHardCyberEndBot(state, botField);

  if (state.pendingCyberEndFreeStride && state.pendingCyberEndFreeStride.playerId === botPlayerId) {
    if (hardCyber) {
      const jormInHand = botField.hand.some(isJormungandrCard);
      const eternalSunInHand = botField.hand.some(isEternalSunOrderCard);
      const faceUpDmgNow = botField.damage.filter((d) => d.isFaceUp).length;
      const dropCyberEntries = botField.drop
        .map((c, idx) => ({ c, idx }))
        .filter(({ c }) => c.cardType === 'NORMAL_UNIT' && hasCyberDragonClanOrName(c));
      const jormDropCount = dropCyberEntries.filter(({ c }) => isJormungandrCard(c)).length;
      const nonJormDropEntries = dropCyberEntries
        .filter(({ c }) => !isJormungandrCard(c))
        .sort((a, b) => a.c.grade - b.c.grade);
      const skipFreeForJormDiscard = jormInHand && jormDropCount === 0;
      const skipFreeForEternalSunCb =
        !jormInHand &&
        faceUpDmgNow === 0 &&
        (botField.cbDiscountHeartThisTurn || 0) === 0 &&
        eternalSunInHand &&
        dropCyberEntries.length >= 1;
      const canPreserveDropJormAndBind =
        nonJormDropEntries.length >= 2 &&
        (jormDropCount === 0 ||
          botField.drop.some(
            (c, i) => hasCyberDragonClanOrName(c) && i !== nonJormDropEntries[0].idx && i !== nonJormDropEntries[1].idx
          ));
      if (!skipFreeForJormDiscard && !skipFreeForEternalSunCb && canPreserveDropJormAndBind) {
        return {
          type: 'CYBER_END_FREE_STRIDE_CONFIRM',
          confirm: true,
          dropIndices: [nonJormDropEntries[0].idx, nonJormDropEntries[1].idx],
        };
      }
      return { type: 'CYBER_END_FREE_STRIDE_CONFIRM', confirm: false };
    }
    const eligibleDropIndices = botField.drop
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => c.cardType === 'NORMAL_UNIT' && hasCyberDragonClanOrName(c))
      .sort((a, b) => a.c.grade - b.c.grade)
      .map(({ idx }) => idx);
    if (eligibleDropIndices.length >= 2) {
      return { type: 'CYBER_END_FREE_STRIDE_CONFIRM', confirm: true, dropIndices: eligibleDropIndices.slice(0, 2) };
    }
    return { type: 'CYBER_END_FREE_STRIDE_CONFIRM', confirm: false };
  }

  // Pending Heoswarog & Cyber Dragon prompts for Bot
  if (state.pendingHeoswarogAttack && state.pendingHeoswarogAttack.playerId === botPlayerId) {
    const gZoneList = botField.gZone || [];
    const rampageFdIdx = hardCyber ? gZoneList.findIndex((c) => !c.isFaceUp && isRampageGUnitCard(c)) : -1;
    const fdIdx = rampageFdIdx !== -1 ? rampageFdIdx : gZoneList.findIndex((c) => !c.isFaceUp);
    if (fdIdx !== -1) {
      const bindIndices = botField.drop
        .map((c, idx) => ({ c, idx }))
        .sort((a, b) => {
          if (hardCyber) {
            const bindScore = (c: Card) => {
              if (isTriggerCard(c) || c.cardType.includes('ORDER')) return -300 + scoreDropRecoveryCard(c);
              if (isJormungandrCard(c)) return 300;
              return scoreDropRecoveryCard(c);
            };
            return bindScore(a.c) - bindScore(b.c);
          }
          return scoreDropRecoveryCard(a.c) - scoreDropRecoveryCard(b.c);
        })
        .slice(0, 2)
        .map((x) => x.idx);
      return { type: 'HEOSWAROG_ATTACK_CONFIRM', bindDropIndices: bindIndices, flipGZoneIndex: fdIdx };
    }
    return { type: 'HEOSWAROG_ATTACK_CANCEL' };
  }

  if (state.pendingHeoswarogTop5 && state.pendingHeoswarogTop5.playerId === botPlayerId) {
    const cyberCandidates = state.pendingHeoswarogTop5.top5Cards
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => c.cardType === 'NORMAL_UNIT' && isCyberName(c))
      .sort((a, b) => {
        if (hardCyber) {
          const hasDropCyber = botField.drop.some((dc) => hasCyberDragonClanOrName(dc));
          const rankTop5 = (c: Card) => {
            if (isCyberTwinCard(c)) return 1000;
            if (isJormungandrCard(c)) return hasDropCyber ? 980 : 920;
            if (isMegafleetCard(c)) return 500;
            if (c.id.startsWith('bg-cyber-eternal-light')) return 400;
            if (c.id.startsWith('bg-cyber-dragon')) return 200;
            if (isCyberEternityCard(c)) return 150;
            return 100;
          };
          return rankTop5(b.c) - rankTop5(a.c);
        }
        return scoreBotCalledUnit(b.c, state.phase === 'BATTLE') - scoreBotCalledUnit(a.c, state.phase === 'BATTLE');
      });
    if (cyberCandidates.length > 0) {
      const chosenCard = cyberCandidates[0].c;
      let targetRcZone: UnitZone | undefined;
      if (hardCyber) {
        const frontZones: UnitZone[] = ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'];
        const drawOnLeaveRested = frontZones.find((z) => {
          const u = botField.rearguards[z as keyof typeof botField.rearguards];
          return Boolean(u && u.isRested && u.cyberDrawOnLeave);
        });
        const restedJorm = frontZones.find((z) => {
          const u = botField.rearguards[z as keyof typeof botField.rearguards];
          return Boolean(u && u.isRested && isJormungandrCard(u.card));
        });
        const emptyFront = frontZones.find((z) => !botField.rearguards[z as keyof typeof botField.rearguards]);
        targetRcZone = drawOnLeaveRested || restedJorm || emptyFront;
      }
      const smartZone =
        targetRcZone ||
        pickSmartBotCallZone(botField, chosenCard, state.phase === 'BATTLE', {
          preferBackRow: shouldPreferBackRowForCard(chosenCard),
        }) ||
        'RC_FRONT_LEFT';
      return { type: 'HEOSWAROG_TOP5_CONFIRM', chosenTopIndex: cyberCandidates[0].idx, targetRcZone: smartZone };
    }
    return { type: 'HEOSWAROG_TOP5_CONFIRM' };
  }

  if (state.pendingHeoswarogEndTurn && state.pendingHeoswarogEndTurn.playerId === botPlayerId) {
    const myRcs = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_RIGHT', 'RC_BACK_CENTER'] as UnitZone[])
      .map((z) => ({ zone: z, unit: botField.rearguards[z as keyof typeof botField.rearguards] }))
      .filter((x): x is { zone: UnitZone; unit: FieldUnit } => !!x.unit)
      .sort((a, b) => {
        if (hardCyber) {
          const sacScore = (x: { zone: UnitZone; unit: FieldUnit }) =>
            (x.unit.cyberDrawOnLeave ? 100 : 0) +
            (x.unit.isRested ? 50 : 0) +
            (isFrontRowZone(x.zone) ? 20 : 0) -
            (isCyberEternityCard(x.unit.card) ? 30 : 0);
          return sacScore(b) - sacScore(a);
        }
        return 0;
      })
      .map((x) => x.zone);
    const oppTargets = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_CENTER', 'RC_BACK_LEFT', 'RC_BACK_RIGHT'] as UnitZone[])
      .map((z) => ({ zone: z, unit: opponentField.rearguards[z as keyof typeof opponentField.rearguards] }))
      .filter(
        (x): x is { zone: UnitZone; unit: FieldUnit } =>
          !!x.unit &&
          x.unit.card.id !== 'de-005' &&
          x.unit.card.name !== 'ทริกสตาร์' &&
          x.unit.card.name !== 'ทริคสตาร์' &&
          !isProtectedFromOpponentChoice(opponentField, x.zone)
      )
      .sort((a, b) => scoreOpponentRearguardThreat(b.unit, b.zone, opponentField) - scoreOpponentRearguardThreat(a.unit, a.zone, opponentField));
    const minReqRcs = hardCyber ? 2 : 3;
    if (myRcs.length >= minReqRcs && oppTargets.length > 0) {
      return {
        type: 'HEOSWAROG_ENDTURN_CONFIRM',
        mode: 'BIND_OPP',
        myRcZones: myRcs.slice(0, 2),
        oppRcZone: oppTargets[0].zone,
      };
    }
    if (myRcs.length >= minReqRcs && oppTargets.length === 0) {
      return {
        type: 'HEOSWAROG_ENDTURN_CONFIRM',
        mode: 'SOUL_DRAW',
        myRcZones: myRcs.slice(0, 2),
        bindIndex: botField.bindZone.length > 0 ? 0 : undefined,
        soulFromBoundRcZone: botField.bindZone.length === 0 ? myRcs[0] : undefined,
      };
    }
    return { type: 'HEOSWAROG_ENDTURN_CONFIRM', mode: 'SKIP' };
  }

  if (state.pendingCyberTop7 && state.pendingCyberTop7.playerId === botPlayerId) {
    if (hardCyber) {
      const oppLargeHand = opponentField.hand.length >= 6;
      const ranked = state.pendingCyberTop7.top7Cards
        .map((c, idx) => ({ c, idx }))
        .filter(({ c }) => c.cardType === 'NORMAL_UNIT' && isCyberDragonName(c))
        .sort((a, b) => {
          const rankTop7 = (c: Card) => {
            if (isJormungandrCard(c)) return 1000;
            if (isCyberTwinCard(c)) return 900;
            if (isMegafleetCard(c)) return oppLargeHand ? 800 : 500;
            if (isCyberEternityCard(c)) return 700;
            return 300;
          };
          return rankTop7(b.c) - rankTop7(a.c);
        });
      return { type: 'CYBER_TOP7_CONFIRM', chosenTopIndex: ranked.length > 0 ? ranked[0].idx : undefined };
    }
    const idx = state.pendingCyberTop7.top7Cards.findIndex((c) => c.cardType === 'NORMAL_UNIT' && isCyberDragonName(c));
    return { type: 'CYBER_TOP7_CONFIRM', chosenTopIndex: idx !== -1 ? idx : undefined };
  }

  if (state.pendingCyberEndOnStride && state.pendingCyberEndOnStride.playerId === botPlayerId) {
    const cands = botField.drop
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => hasCyberDragonClanOrName(c) && c.cardType !== 'G_UNIT' && c.cardType !== 'CREST')
      .sort((a, b) => {
        if (hardCyber) {
          const rankOnStride = (c: Card) => {
            if (isJormungandrCard(c)) return 1000;
            if (isCyberTwinCard(c)) return 800;
            if (isMegafleetCard(c)) return 600;
            return scoreBotCalledUnit(c, false);
          };
          return rankOnStride(b.c) - rankOnStride(a.c);
        }
        return scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false);
      });
    const dropIdx = cands.length > 0 ? cands[0].idx : -1;
    const chosenCard = dropIdx !== -1 ? cands[0].c : null;
    const smartZone =
      chosenCard && hardCyber && isJormungandrCard(chosenCard)
        ? (!botField.rearguards.RC_FRONT_LEFT ? 'RC_FRONT_LEFT' : !botField.rearguards.RC_FRONT_RIGHT ? 'RC_FRONT_RIGHT' : 'RC_FRONT_LEFT')
        : chosenCard
          ? pickSmartBotCallZone(botField, chosenCard, false, {
              preferBackRow: shouldPreferBackRowForCard(chosenCard),
            }) || 'RC_FRONT_LEFT'
          : undefined;
    return {
      type: 'CYBER_END_ON_STRIDE_CONFIRM',
      dropIndex: dropIdx !== -1 ? dropIdx : undefined,
      targetRcZone: smartZone,
    };
  }

  if (state.pendingCyberSoulCall && state.pendingCyberSoulCall.playerId === botPlayerId) {
    if (hardCyber && (isHeoswarogCard(botField.vanguard?.card) || getFaceUpGZoneCount(botField) <= 1)) {
      return { type: 'CYBER_SOUL_CALL_CONFIRM', confirm: false };
    }
    const otherCands = botField.soul
      .map((c, i) => ({ c, i }))
      .filter(({ i }) => i !== state.pendingCyberSoulCall!.soulIndex)
      .sort((a, b) => scoreBotCalledUnit(b.c, state.phase === 'BATTLE') - scoreBotCalledUnit(a.c, state.phase === 'BATTLE'));
    const bestOther = otherCands[0];
    const smartZone = bestOther
      ? pickSmartBotCallZone(botField, bestOther.c, state.phase === 'BATTLE', {
          preferBackRow: shouldPreferBackRowForCard(bestOther.c),
          onlyOverwriteIfNeededOrUpgrade: true,
        })
      : null;
    return {
      type: 'CYBER_SOUL_CALL_CONFIRM',
      confirm: Boolean(bestOther && smartZone),
      otherSoulIndex: bestOther && smartZone ? bestOther.i : undefined,
      targetRcZone: bestOther && smartZone ? smartZone : undefined,
    };
  }

  if (state.pendingCyberTwinCall && state.pendingCyberTwinCall.playerId === botPlayerId) {
    if (hardCyber) {
      const reserveHeosCb =
        isHeoswarogCard(botField.vanguard?.card) && !botField.heoswarogAttackUsedThisTurn ? 1 : 0;
      const openCb = botField.damage.filter((d) => d.isFaceUp).length;
      const standingTwinOnRc = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).some((z) => {
        const u = botField.rearguards[z as keyof typeof botField.rearguards];
        return Boolean(u && !u.isRested && isCyberTwinCard(u.card));
      });
      // Keep >=2 bind cards if a standing Cyber Twin needs GB1 draw, unless taking 1 leaves >=2!
      const allowTakeFromBind =
        openCb - 1 >= reserveHeosCb &&
        (botField.bindZone.length >= 3 || !standingTwinOnRc);
      if (!allowTakeFromBind) {
        return { type: 'CYBER_TWIN_CALL_CONFIRM' };
      }
      const rankedBind = botField.bindZone
        .map((c, idx) => ({ c, idx }))
        .filter(({ c }) => !isSentinelCard(c))
        .sort((a, b) => scoreDropRecoveryCard(b.c) - scoreDropRecoveryCard(a.c));
      return {
        type: 'CYBER_TWIN_CALL_CONFIRM',
        bindIndex: rankedBind.length > 0 ? rankedBind[0].idx : undefined,
      };
    }
    const bindIdx = botField.bindZone.findIndex((c) => !isSentinelCard(c));
    return { type: 'CYBER_TWIN_CALL_CONFIRM', bindIndex: bindIdx !== -1 ? bindIdx : undefined };
  }

  if (state.pendingCyberJormungandrCall && state.pendingCyberJormungandrCall.playerId === botPlayerId) {
    const cands = botField.drop
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => hasCyberDragonClanOrName(c))
      .sort((a, b) => {
        if (hardCyber) {
          const bindDropKeep = (c: Card) => {
            if (isTriggerCard(c)) return -100;
            if (isJormungandrCard(c)) return 500;
            if (c.cardType === 'NORMAL_UNIT' && c.grade <= 1) return 10;
            return 50 + scoreBotCalledUnit(c, false);
          };
          return bindDropKeep(a.c) - bindDropKeep(b.c);
        }
        return scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false);
      });
    const dropIdx = cands.length > 0 ? cands[0].idx : -1;
    return {
      type: 'CYBER_JORMUNGANDR_CONFIRM',
      dropIndex: dropIdx !== -1 ? dropIdx : undefined,
      zone: state.pendingCyberJormungandrCall.zone,
    };
  }

  if (state.pendingChimeratechRampagePlace && state.pendingChimeratechRampagePlace.playerId === botPlayerId) {
    const isChim = (c: Card) => c.name.includes('คิเมราเทค') && c.cardType !== 'G_UNIT';
    const dIdx = botField.drop.findIndex(isChim);
    const bIdx = botField.bindZone.findIndex(isChim);
    const dkIdx = botField.deck.findIndex(isChim);
    const pickedCard =
      dIdx !== -1 ? botField.drop[dIdx] : bIdx !== -1 ? botField.bindZone[bIdx] : dkIdx !== -1 ? botField.deck[dkIdx] : null;
    const smartZone = pickedCard
      ? pickSmartBotCallZone(botField, pickedCard, false, {
          preferBackRow: shouldPreferBackRowForCard(pickedCard),
        }) || 'RC_FRONT_LEFT'
      : 'RC_FRONT_LEFT';
    if (dIdx !== -1) return { type: 'CHIMERATECH_RAMPAGE_PLACE_CONFIRM', source: 'DROP', sourceIndex: dIdx, targetRcZone: smartZone };
    if (bIdx !== -1) return { type: 'CHIMERATECH_RAMPAGE_PLACE_CONFIRM', source: 'BIND', sourceIndex: bIdx, targetRcZone: smartZone };
    if (dkIdx !== -1) return { type: 'CHIMERATECH_RAMPAGE_PLACE_CONFIRM', source: 'DECK', sourceIndex: dkIdx, targetRcZone: smartZone };
    return { type: 'CHIMERATECH_RAMPAGE_PLACE_CONFIRM' };
  }

  if (state.pendingChimeratechRampageAttack && state.pendingChimeratechRampageAttack.playerId === botPlayerId) {
    const seen = new Set<string>();
    const soulIndices: number[] = [];
    for (let i = botField.soul.length - 1; i >= 0 && soulIndices.length < 2; i--) {
      const c = botField.soul[i];
      if (isGoAheadMikani(c) || !seen.has(c.name)) {
        if (!isGoAheadMikani(c)) seen.add(c.name);
        soulIndices.push(i);
      }
    }
    const fdIdx = (botField.gZone || []).findIndex((c) => !c.isFaceUp);
    const handCandidates = botField.hand
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => isCyberDragonName(c) && !isSentinelCard(c))
      .sort((a, b) => handKeepValueScore(a.c, botField, opponentField, false) - handKeepValueScore(b.c, botField, opponentField, false));
    const handIdx = handCandidates.length > 0 ? handCandidates[0].idx : -1;
    if (soulIndices.length === 2 && fdIdx !== -1 && handIdx !== -1) {
      return {
        type: 'CHIMERATECH_RAMPAGE_ATTACK_CONFIRM',
        soulIndices,
        flipGZoneIndex: fdIdx,
        discardHandIndex: handIdx,
        bindToSoulIndex: botField.bindZone.length > 0 ? 0 : undefined,
        callChoices: [],
      };
    }
    return { type: 'CHIMERATECH_RAMPAGE_ATTACK_CONFIRM' };
  }

  if (state.pendingEternalSunOrder && state.pendingEternalSunOrder.playerId === botPlayerId) {
    const vgGrade = botField.vanguard?.card.grade || 0;
    const isOk = (c: Card) => c.cardType === 'NORMAL_UNIT' && isCyberDragonName(c) && c.grade <= vgGrade;
    const dropCands = botField.drop
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => isOk(c))
      .sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
    const bindCands = botField.bindZone
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => isOk(c))
      .sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
    const chosen = dropCands[0]
      ? { source: 'DROP' as const, c: dropCands[0].c, idx: dropCands[0].idx }
      : bindCands[0]
        ? { source: 'BIND' as const, c: bindCands[0].c, idx: bindCands[0].idx }
        : null;
    if (chosen) {
      const smartZone =
        pickSmartBotCallZone(botField, chosen.c, false, {
          preferBackRow: shouldPreferBackRowForCard(chosen.c),
        }) || 'RC_FRONT_LEFT';
      return { type: 'ETERNAL_SUN_ORDER_CONFIRM', source: chosen.source, sourceIndex: chosen.idx, targetRcZone: smartZone };
    }
    return { type: 'ETERNAL_SUN_ORDER_CONFIRM' };
  }

  if (state.pendingEternalSunDiscard && state.pendingEternalSunDiscard.playerId === botPlayerId) {
    if (hardCyber) {
      const heart = state.pendingEternalSunDiscard.heartCard;
      const isCyberEndHeart =
        heart.id.startsWith('bg-cyber-end-dragon') || heart.name === 'มังกรจักรกลแห่งจุดจบ ไซเบอร์ เอนด์ ดราก้อน';
      const hasDropTarget = botField.drop.some(
        (c) => hasCyberDragonClanOrName(c) && c.cardType !== 'G_UNIT' && c.cardType !== 'CREST'
      );
      if (isCyberEndHeart && hasDropTarget && (botField.cbDiscountHeartThisTurn || 0) === 0) {
        return { type: 'ETERNAL_SUN_DISCARD_CONFIRM', target: 'HEART' };
      }
    }
    return { type: 'ETERNAL_SUN_DISCARD_CONFIRM', target: 'VANGUARD' };
  }

  if (state.pendingCyberEternalLightCc && state.pendingCyberEternalLightCc.playerId === botPlayerId) {
    return { type: 'CYBER_ETERNAL_LIGHT_CC_CONFIRM', confirm: true };
  }

  if (state.pendingMegafleetAttack && state.pendingMegafleetAttack.playerId === botPlayerId) {
    const dIdx = botField.drop.findIndex(
      (c) => (c.cardType === 'NORMAL_UNIT' || c.cardType === 'TRIGGER_UNIT') && hasCyberDragonClanOrName(c)
    );
    return { type: 'MEGAFLEET_ATTACK_CONFIRM', dropIndex: dIdx !== -1 ? dIdx : undefined };
  }

  if (state.pendingCyberTwinAttack && state.pendingCyberTwinAttack.playerId === botPlayerId) {
    return { type: 'CYBER_TWIN_ATTACK_CONFIRM', confirm: true };
  }

  if (state.pendingCyberEndCrestRecycle && state.pendingCyberEndCrestRecycle.playerId === botPlayerId) {
    const cyberDropCands = botField.drop
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => isCyberDragonName(c))
      .sort((a, b) => {
        if (hardCyber) {
          const keepDrop = (c: Card) => (isJormungandrCard(c) ? 500 : c.grade <= 1 ? 10 : 50);
          return keepDrop(a.c) - keepDrop(b.c);
        }
        return 0;
      });
    const cyberIdx = cyberDropCands.length > 0 ? cyberDropCands[0].idx : -1;
    const soulCands = botField.drop
      .map((c, idx) => ({ c, idx }))
      .filter(({ idx }) => idx !== cyberIdx)
      .sort((a, b) => {
        if (hardCyber) {
          const keepDrop = (c: Card) => (isJormungandrCard(c) ? 500 : isTriggerCard(c) ? 10 : 50);
          return keepDrop(a.c) - keepDrop(b.c);
        }
        return 0;
      });
    const soulIdx = soulCands.length > 0 ? soulCands[0].idx : -1;
    return {
      type: 'CYBER_CREST_RECYCLE_CONFIRM',
      bottomDropIndex: cyberIdx !== -1 ? cyberIdx : undefined,
      soulDropIndex: soulIdx !== -1 ? soulIdx : undefined,
    };
  }

  if (state.pendingNachsterCall && state.pendingNachsterCall.playerId === botPlayerId) {
    const vgGrade = botField.vanguard?.card.grade || 0;
    const dropCands = botField.drop
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => c.cardType === 'NORMAL_UNIT' && isCyberDragonName(c) && c.grade <= vgGrade)
      .sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
    if (dropCands.length > 0 && botField.soul.length >= 2) {
      const chosen = dropCands[0];
      const smartZone =
        pickSmartBotCallZone(botField, chosen.c, false, {
          preferBackRow: shouldPreferBackRowForCard(chosen.c),
          onlyOverwriteIfNeededOrUpgrade: true,
        }) || 'RC_FRONT_RIGHT';
      return {
        type: 'NACHSTER_CALL_CONFIRM',
        soulIndices: [0, 1],
        dropIndex: chosen.idx,
        targetRcZone: smartZone,
      };
    }
    return { type: 'NACHSTER_CALL_CANCEL' };
  }

  if (state.pendingMikaniAutoSc && state.pendingMikaniAutoSc.playerId === botPlayerId) {
    return { type: 'MIKANI_SC_CONFIRM', confirm: true };
  }

  if (state.pendingMikaniAct && state.pendingMikaniAct.playerId === botPlayerId) {
    return { type: 'MIKANI_ACT_CANCEL' };
  }

  // Pending Valstrax / Ruined Pinnacle / Ludroth / Velocidrome prompts for Bot
  if (state.pendingValstraxG1Search && state.pendingValstraxG1Search.playerId === botPlayerId) {
    const deckIdx = botField.deck.findIndex((c) => c.grade === 1 && isEpiothOrLudrothName(c));
    const smartZone =
      deckIdx !== -1
        ? pickSmartBotCallZone(botField, botField.deck[deckIdx], false, { preferBackRow: true }) || 'RC_BACK_LEFT'
        : undefined;
    return {
      type: 'VALSTRAX_G1_SEARCH_CONFIRM',
      deckIndex: deckIdx !== -1 ? deckIdx : undefined,
      targetRcZone: smartZone,
    };
  }

  if (state.pendingValstraxG2Rode && state.pendingValstraxG2Rode.playerId === botPlayerId) {
    if (botField.soul.length >= 1) {
      const handG3 = botField.hand.findIndex((c) => isRuinedPinnacleG3(c));
      if (handG3 !== -1) return { type: 'VALSTRAX_G2_RODE_CONFIRM', source: 'HAND', index: handG3 };
      const deckG3 = botField.deck.findIndex((c) => isRuinedPinnacleG3(c));
      if (deckG3 !== -1) return { type: 'VALSTRAX_G2_RODE_CONFIRM', source: 'DECK', index: deckG3 };
      const handAny = botField.hand.findIndex((c) => isRuinedPinnacleName(c));
      if (handAny !== -1) return { type: 'VALSTRAX_G2_RODE_CONFIRM', source: 'HAND', index: handAny };
      const deckAny = botField.deck.findIndex((c) => isRuinedPinnacleName(c));
      if (deckAny !== -1) return { type: 'VALSTRAX_G2_RODE_CONFIRM', source: 'DECK', index: deckAny };
    }
    return { type: 'VALSTRAX_G2_RODE_CONFIRM' };
  }

  if (state.pendingValstraxG3Place && state.pendingValstraxG3Place.playerId === botPlayerId) {
    if (botField.soul.length >= 1) {
      const dropIdx = botField.drop.findIndex((c) => c.grade === 1 && isEpiothOrLudrothName(c));
      if (dropIdx !== -1) {
        const smartZone =
          pickSmartBotCallZone(botField, botField.drop[dropIdx], false, { preferBackRow: true }) || 'RC_BACK_RIGHT';
        return { type: 'VALSTRAX_G3_PLACE_CONFIRM', dropIndex: dropIdx, targetRcZone: smartZone };
      }
    }
    return { type: 'VALSTRAX_G3_PLACE_CONFIRM' };
  }

  if (state.pendingValstraxG3Divine && state.pendingValstraxG3Divine.playerId === botPlayerId) {
    const deckIdx = botField.deck.findIndex((c) => isWrathValstrax(c));
    if (deckIdx !== -1) return { type: 'VALSTRAX_DIVINE_SKILL_CONFIRM', source: 'DECK', index: deckIdx };
    const dropIdx = botField.drop.findIndex((c) => isWrathValstrax(c));
    if (dropIdx !== -1) return { type: 'VALSTRAX_DIVINE_SKILL_CONFIRM', source: 'DROP', index: dropIdx };
    return { type: 'VALSTRAX_DIVINE_SKILL_CONFIRM' };
  }

  if (state.pendingValstraxWrathAct && state.pendingValstraxWrathAct.playerId === botPlayerId) {
    if (canPayCbWithDiscount(botField, 1, 'VANGUARD') && botField.soul.length >= 1) {
      const dropIdx = botField.drop.findIndex((c) => isEpiothOrLudrothName(c));
      const deckIdx = botField.deck.findIndex((c) => isEpiothOrLudrothName(c));
      const pickedCard = dropIdx !== -1 ? botField.drop[dropIdx] : deckIdx !== -1 ? botField.deck[deckIdx] : null;
      const smartZone = pickedCard
        ? pickSmartBotCallZone(botField, pickedCard, false, {
            preferBackRow: true,
            onlyOverwriteIfNeededOrUpgrade: true,
          })
        : null;
      if (smartZone) {
        if (dropIdx !== -1) {
          return { type: 'VALSTRAX_WRATH_ACT_CONFIRM', source: 'DROP', index: dropIdx, targetRcZone: smartZone };
        }
        if (deckIdx !== -1) {
          return { type: 'VALSTRAX_WRATH_ACT_CONFIRM', source: 'DECK', index: deckIdx, targetRcZone: smartZone };
        }
      }
    }
    return { type: 'VALSTRAX_WRATH_ACT_CONFIRM' };
  }

  if (state.pendingValstraxVgAttack && state.pendingValstraxVgAttack.playerId === botPlayerId) {
    const minRgs = state.pendingValstraxVgAttack.minRgs;
    const myRcs = (['RC_BACK_LEFT', 'RC_BACK_RIGHT', 'RC_BACK_CENTER', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[])
      .map((z) => ({ zone: z, unit: botField.rearguards[z as keyof typeof botField.rearguards] }))
      .filter((x): x is { zone: UnitZone; unit: FieldUnit } => !!x.unit)
      .sort((a, b) => {
        // Absorb rested RGs and Epioth/Ludroth first; preserve Velocidrome on RC if other options exist!
        const aScore =
          (isLudrothG1(a.unit.card) || isKingLudroth(a.unit.card) || a.unit.card.id.startsWith('de-epioth') ? 4 : 0) +
          (a.unit.isRested ? 2 : 0) -
          (isVelocidrome(a.unit.card) ? 3 : 0);
        const bScore =
          (isLudrothG1(b.unit.card) || isKingLudroth(b.unit.card) || b.unit.card.id.startsWith('de-epioth') ? 4 : 0) +
          (b.unit.isRested ? 2 : 0) -
          (isVelocidrome(b.unit.card) ? 3 : 0);
        return bScore - aScore;
      });
    return {
      type: 'VALSTRAX_VG_ATTACK_CONFIRM',
      rcZones: myRcs.length >= minRgs ? myRcs.slice(0, minRgs).map((x) => x.zone) : [],
    };
  }

  if (state.pendingValstraxSoulSkills && state.pendingValstraxSoulSkills.playerId === botPlayerId) {
    let remSoul = botField.soul.length;
    const vgIsWrath = botField.vanguard && isWrathValstrax(botField.vanguard.card);
    // Keep at least 5 soul for Wrath Valstrax restand if Wrath is attacking & hasn't restood yet!
    const soulReserveForWrath =
      vgIsWrath &&
      !state.currentAttack?.wrathRestandResolved &&
      (state.currentAttack?.valstraxWrathCanRestand || !botField.valstraxWrathAttackUsedThisTurn)
        ? 5
        : 0;
    let kingUsed = false;
    const oppVgGrade = opponentField.vanguard?.card.grade || 0;
    const shouldPushKing = oppHandInfo.handCount >= 2 || opponentField.damage.length >= 4;
    const choices = state.pendingValstraxSoulSkills.items.map((item) => {
      if (item.skillType === 'EPIOTH' && remSoul - 2 >= soulReserveForWrath) {
        remSoul -= 2;
        return { skillType: item.skillType, cardId: item.cardId, activate: true };
      }
      if (item.skillType === 'KING_LUDROTH' && !kingUsed && oppVgGrade >= 3 && shouldPushKing && canPayCbWithDiscount(botField, 1, 'OTHER')) {
        kingUsed = true;
        return { skillType: item.skillType, cardId: item.cardId, activate: true };
      }
      return { skillType: item.skillType, cardId: item.cardId, activate: false };
    });
    return { type: 'VALSTRAX_SOUL_SKILL_CONFIRM', choices };
  }

  if (state.pendingVelocidromeSoulCall && state.pendingVelocidromeSoulCall.playerId === botPlayerId) {
    const soulIdx = botField.soul.findIndex((c) => isVelocidrome(c));
    const alreadyOnField = Object.values(botField.rearguards).some((u) => u && isVelocidrome(u.card));
    const smartZone =
      soulIdx !== -1
        ? pickSmartBotCallZone(botField, botField.soul[soulIdx], state.phase === 'BATTLE', {
            preferBackRow: false,
            onlyOverwriteIfNeededOrUpgrade: true,
          })
        : null;
    if (soulIdx !== -1 && !alreadyOnField && smartZone) {
      return { type: 'VELOCIDROME_SOUL_CALL_CONFIRM', soulIndex: soulIdx, targetRcZone: smartZone };
    }
    return { type: 'VELOCIDROME_SOUL_CALL_CONFIRM' };
  }

  if (state.pendingKingLudrothAttack && state.pendingKingLudrothAttack.playerId === botPlayerId) {
    const dropIdx = botField.drop.findIndex((c) => isLudrothG1(c));
    const attackerZone = state.pendingKingLudrothAttack.attackerZone;
    const smartZone =
      dropIdx !== -1
        ? pickSmartBotCallZone(botField, botField.drop[dropIdx], state.phase === 'BATTLE', {
            preferBackRow: true,
            protectZones: attackerZone !== 'VC' ? [attackerZone] : undefined,
            onlyOverwriteIfNeededOrUpgrade: true,
          })
        : null;
    if (dropIdx !== -1 && smartZone && botField.soul.length >= 1) {
      return { type: 'KING_LUDROTH_ATTACK_CONFIRM', dropIndex: dropIdx, targetRcZone: smartZone };
    }
    return { type: 'KING_LUDROTH_ATTACK_CONFIRM' };
  }

  if (state.pendingValstraxWrathRestand && state.pendingValstraxWrathRestand.playerId === botPlayerId) {
    if (botField.soul.length >= 5) {
      const sortedIndices = botField.soul
        .map((c, idx) => ({ c, idx }))
        .sort((a, b) => (isVelocidrome(b.c) ? 1 : 0) - (isVelocidrome(a.c) ? 1 : 0))
        .slice(0, 5)
        .map((x) => x.idx);
      return { type: 'VALSTRAX_WRATH_RESTAND_CONFIRM', confirm: true, soulIndices: sortedIndices };
    }
    return { type: 'VALSTRAX_WRATH_RESTAND_CONFIRM', confirm: false, soulIndices: [] };
  }

  if (state.pendingVelocidromeEndBattle && state.pendingVelocidromeEndBattle.playerId === botPlayerId) {
    let maxAffordable = 0;
    while (
      maxAffordable < state.pendingVelocidromeEndBattle.count &&
      canPayCbWithDiscount(botField, maxAffordable + 1, 'OTHER')
    ) {
      maxAffordable++;
    }
    return {
      type: 'VELOCIDROME_END_BATTLE_CONFIRM',
      confirm: maxAffordable > 0,
      activateCount: maxAffordable,
    };
  }

  if (state.pendingRuinedPinnacleAct && state.pendingRuinedPinnacleAct.playerId === botPlayerId) {
    const variant = state.pendingRuinedPinnacleAct.variant;
    const isUnit = (c: Card) => !c.cardType.includes('ORDER') && c.cardType !== 'CREST' && c.cardType !== 'G_UNIT';
    const cands = botField.drop
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => isUnit(c) && (variant === 'G3' ? c.grade <= 1 : c.grade >= 2))
      .sort((a, b) => scoreBotCalledUnit(b.c, false) - scoreBotCalledUnit(a.c, false));
    if (cands.length > 0) {
      const smartZone = pickSmartBotCallZone(botField, cands[0].c, false, {
        preferBackRow: shouldPreferBackRowForCard(cands[0].c),
        onlyOverwriteIfNeededOrUpgrade: true,
      });
      if (smartZone) {
        return { type: 'RUINED_PINNACLE_ACT_CONFIRM', variant, dropIndex: cands[0].idx, targetRcZone: smartZone };
      }
    }
    return { type: 'RUINED_PINNACLE_ACT_CONFIRM', variant };
  }

  if (state.pendingAbyssalOwlAct && state.pendingAbyssalOwlAct.playerId === botPlayerId) {
    const dropIdx = botField.drop.findIndex((c) => c.grade === 3 && isLuardName(c));
    if (dropIdx !== -1) {
      return { type: 'KETER_ABYSSAL_OWL_ACT_CONFIRM', source: 'DROP', index: dropIdx };
    }
    const deckIdx = botField.deck.findIndex((c) => c.grade === 3 && isLuardName(c));
    if (deckIdx !== -1) {
      return { type: 'KETER_ABYSSAL_OWL_ACT_CONFIRM', source: 'DECK', index: deckIdx };
    }
    return { type: 'KETER_ABYSSAL_OWL_ACT_CONFIRM' };
  }

  if (simSkills.length > 0 && simPriorityPid === botPlayerId) {
    const priorityOrder: Partial<Record<SimultaneousSkillKind, number>> = {
      ETERNAL_SUN_DISCARD: 100,
      LUMINOSITY_RETIRE: 98,
      MAPLE_DROP_CALL: 95,
      DS_SCHWART_SPARDA_RIDE: 94,
      DS_TURAN_DYNA_RIDE: 92,
      STO_ROROWA_G1_TOKEN: 91,
      STO_ROROWA_G2_TOKEN: 91,
      STO_BLACK_TEARS_VC: 91,
      STO_MARGARET_DISCARD: 90,
      LUARD_G2_DROP_CALL: 90,
      DS_LAMINA_PLACE_HAND: 88,
      DS_LAMINA_RIDE_DISCARD: 86,
      STO_ELMEDA_PLACE: 85,
      CYBER_SOUL_CALL: 85,
      DS_GRIFFON_PLACE: 84,
      STO_SALVIA_PLACE: 84,
      STO_RAPHAELOS_PLACE: 84,
      STO_ROSARIUM_PLACE: 83,
      STO_DIANTHA_PLACE: 83,
      STO_FESTOSO_PLACE: 82,
      CHIMERATECH_RAMPAGE_PLACE: 82,
      DS_DEMON_SHERIDDER_PLACE: 82,
      STO_MARGARET_PLACE: 81,
      CYBER_END_ON_STRIDE: 80,
      LUARD_G2_RODE: 78,
      STO_DEPS_ELI_PLACE: 76,
      DS_SKULL_CHEMDA_PLACE: 75,
      STO_LIANORN_G3_ATTACK: 74,
      STO_LIANORN_MASQUES_ATTACK: 74,
      STO_ROSARIUM_ATTACK: 74,
      DS_UNICA_ATTACK: 74,
      DS_BICO_MASQUES_ATTACK: 74,
      DS_FALCRACIA_ATTACK: 72,
      STO_LUSTER_STAND: 72,
      STO_LIANORN_G3_STAND_END: 71,
      STO_LIANORN_MASQUES_STAND_END: 71,
      STO_LIANORN_VIVACE_STAND_END: 71,
      STO_ALANA_BOOST_END: 70,
      DS_IRUM_BOOST: 70,
      STO_ELENTIS_EOT: 66,
      DS_FALCRACIA_EOT: 66,
      LUARD_ON_STRIDE: 40,
    };
    const botEntries = simSkills
      .filter((s) => s.playerId === botPlayerId)
      .sort((a, b) => (priorityOrder[b.kind] ?? 60) - (priorityOrder[a.kind] ?? 60));
    for (const entry of botEntries) {
      if (
        hardCyber &&
        entry.kind === 'CYBER_SOUL_CALL' &&
        (isHeoswarogCard(botField.vanguard?.card) || getFaceUpGZoneCount(botField) <= 1)
      ) {
        continue;
      }
      if (evaluateSimultaneousSkillReadiness(state, entry).canActivate) {
        return { type: 'SELECT_SIMULTANEOUS_SKILL', skillId: entry.id };
      }
    }
    if (botEntries[0]) {
      return { type: 'SKIP_SIMULTANEOUS_SKILL', skillId: botEntries[0].id };
    }
  }

  // Module 7: Optimal Active Trigger Assignment
  if (state.activeTrigger && state.activeTrigger.recipientPlayerId === botPlayerId) {
    const trigCard = state.activeTrigger.triggerCard;
    const standingFrontRgs = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[])
      .filter((z) => {
        const u = botField.rearguards[z as keyof typeof botField.rearguards];
        return u && !u.isRested;
      })
      .sort(
        (a, b) =>
          scoreBoardUnit(botField.rearguards[b as keyof typeof botField.rearguards]!, b, botField, true) -
          scoreBoardUnit(botField.rearguards[a as keyof typeof botField.rearguards]!, a, botField, true)
      );

    let powerZone: UnitZone = 'VC';
    let criticalZone: UnitZone = 'VC';

    if (state.activeTrigger.isDamageCheck) {
      // Defensive trigger buffs VG so opponent follow-up swings struggle
      powerZone = 'VC';
      criticalZone = 'VC';
    } else if (state.currentAttack) {
      const currentAttacker = state.currentAttack.attackerZone;
      const oppVgPower = opponentField.vanguard ? calculateUnitPower(opponentField.vanguard, 'VC', opponentField, false) : 13000;
      const wasGuarded = Boolean(
        state.currentAttack.guardedAmount > 0 ||
          state.currentAttack.isProtectedBySentinel ||
          opponentField.guardianZone.length > 0
      );
      const vgIsWrathPendingRestand =
        botField.vanguard &&
        isWrathValstrax(botField.vanguard.card) &&
        !state.currentAttack.wrathRestandResolved &&
        (state.currentAttack.valstraxWrathCanRestand || !botField.valstraxWrathAttackUsedThisTurn) &&
        botField.soul.length >= 5;

      const critCountOf = (z: UnitZone): number => {
        const u = z === 'VC' ? botField.vanguard : botField.rearguards[z as keyof typeof botField.rearguards];
        return u ? (u.card.critical || 1) + u.tempCritical : 1;
      };

      const scoreRgEv = (z: UnitZone): number => {
        const u = z === 'VC' ? botField.vanguard : botField.rearguards[z as keyof typeof botField.rearguards];
        if (!u) return -Infinity;
        const bZone: UnitZone | undefined =
          z === 'VC' ? 'RC_BACK_CENTER' : z === 'RC_FRONT_LEFT' ? 'RC_BACK_LEFT' : z === 'RC_FRONT_RIGHT' ? 'RC_BACK_RIGHT' : undefined;
        const bUnit = bZone ? botField.rearguards[bZone as keyof typeof botField.rearguards] : null;
        const lanePow =
          calculateUnitPower(u, z, botField, true) +
          (bUnit && !bUnit.isRested && canUnitBoost(bUnit, botField.vanguard, botField)
            ? calculateUnitPower(bUnit, bZone!, botField, true)
            : 0);
        let ev = scoreBoardUnit(u, z, botField, true);
        if (isHard) {
          if (lanePow < oppVgPower && lanePow + 10000 >= oppVgPower) ev += 140;
          else if (lanePow >= oppVgPower && lanePow + 10000 <= oppVgPower + 30000) ev += 85;
          else if (lanePow >= oppVgPower + 40000) ev -= 40;
          if (u.card.id === 'de-007' || u.card.id === 'de-013' || u.card.id === 'de-008') ev += 65;
        }
        return ev;
      };

      const otherStandingFrontRgs = standingFrontRgs.filter((z) => z !== currentAttacker);
      const bestPowerRg = [...otherStandingFrontRgs].sort((a, b) => scoreRgEv(b) - scoreRgEv(a))[0];

      if (state.activeTrigger.triggerType === 'CRITICAL') {
        if (currentAttacker === 'VC' && !wasGuarded) {
          // Opponent did NOT guard Vanguard -> Power to Rear-guard, Critical to Vanguard!
          powerZone = bestPowerRg || 'VC';
          criticalZone = 'VC';
        } else {
          // Opponent GUARDED Vanguard (or RG attacked) -> give BOTH Power & Crit to a standing front-row RG,
          // spreading 2nd+ Crits across different RGs (lowest Crit first) to create dual 2-Crit lanes!
          const rankedRgsForCrit = [...otherStandingFrontRgs].sort((a, b) => {
            const cDiff = critCountOf(a) - critCountOf(b);
            if (cDiff !== 0) return cDiff;
            return scoreRgEv(b) - scoreRgEv(a);
          });
          if (rankedRgsForCrit.length > 0) {
            powerZone = rankedRgsForCrit[0];
            criticalZone = rankedRgsForCrit[0];
          } else if (
            !state.currentAttack.isProtectedBySentinel &&
            (vgIsWrathPendingRestand || state.currentAttack.totalAttackerPower + 10000 > state.currentAttack.totalDefenderPower)
          ) {
            powerZone = currentAttacker;
            criticalZone = currentAttacker;
          } else {
            powerZone = standingFrontRgs[0] || currentAttacker;
            criticalZone = standingFrontRgs[0] || currentAttacker;
          }
        }
      } else {
        // Non-Critical Trigger (DRAW / HEAL / FRONT / OVER)
        if (vgIsWrathPendingRestand && !state.currentAttack.isProtectedBySentinel) {
          powerZone = 'VC';
          criticalZone = 'VC';
        } else if (bestPowerRg) {
          powerZone = bestPowerRg;
          criticalZone = bestPowerRg;
        } else if (
          !state.currentAttack.isProtectedBySentinel &&
          state.currentAttack.totalAttackerPower + 10000 > state.currentAttack.totalDefenderPower &&
          oppVgPower > 0
        ) {
          powerZone = currentAttacker;
          criticalZone = currentAttacker;
        } else {
          powerZone = standingFrontRgs[0] || currentAttacker;
          criticalZone = standingFrontRgs[0] || currentAttacker;
        }
      }
    }

    let overTriggerSecondaryZone: UnitZone | undefined;
    let overTriggerDropIndex: number | undefined;
    if (state.activeTrigger.triggerType === 'OVER' && !state.activeTrigger.isDamageCheck) {
      if (trigCard.id === 'ot-valnout' || trigCard.name.includes('วอลเนาท์')) {
        overTriggerSecondaryZone =
          standingFrontRgs[0] ||
          (['RC_BACK_LEFT', 'RC_BACK_RIGHT', 'RC_BACK_CENTER'] as UnitZone[]).find(
            (z) => botField.rearguards[z as keyof typeof botField.rearguards] && !botField.rearguards[z as keyof typeof botField.rearguards]!.isRested
          );
      } else if (trigCard.id === 'ot-idosfaro' || trigCard.name.includes('อิดอสฟาโร')) {
        if (botField.drop.length > 0) {
          let bestIdx = 0;
          let bestScore = -1;
          botField.drop.forEach((c, idx) => {
            const s = scoreDropRecoveryCard(c);
            if (s > bestScore) {
              bestScore = s;
              bestIdx = idx;
            }
          });
          overTriggerDropIndex = bestIdx;
        }
        overTriggerSecondaryZone = standingFrontRgs[0] || powerZone;
      } else if (isBlessfavorOt(trigCard)) {
        overTriggerSecondaryZone = standingFrontRgs[0] || powerZone || 'VC';
      }
    }

    // For Heal trigger, heal face-down damage first
    let healDamageIndex = botField.damage.length > 0 ? botField.damage.length - 1 : undefined;
    const faceDownHealIdx = botField.damage.findIndex((d) => !d.isFaceUp);
    if (faceDownHealIdx !== -1) healDamageIndex = faceDownHealIdx;

    return {
      type: 'RESOLVE_TRIGGER_TARGET',
      powerZone,
      criticalZone,
      healDamageIndex,
      overTriggerSecondaryZone,
      overTriggerDropIndex,
    };
  }

  // Combat state handling
  if (state.currentAttack) {
    const isBotAttacker = state.activePlayerId === botPlayerId;

    if (isBotAttacker) {
      if (state.currentAttack.step === 'DRIVE_STEP') {
        if (state.activeTrigger || state.pendingCheckReveal) return null;
        return { type: 'PERFORM_DRIVE_CHECK' };
      }
      if (state.currentAttack.step === 'DAMAGE_STEP') {
        if (state.activeTrigger || state.pendingCheckReveal) return null;
        if (state.currentAttack.pendingDamageCount !== undefined && state.currentAttack.pendingDamageCount <= 0) return null;
        return { type: 'PERFORM_DAMAGE_CHECK' };
      }
      if (state.currentAttack.step === 'DONE') {
        return { type: 'END_ATTACK_STEP' };
      }
      return null;
    } else {
      // Module 6: Wave-Survival, Exact Subset & Lethal Guard Math when defending
      if (state.currentAttack.step === 'GUARD_STEP') {
        const currentDamage = botField.damage.length;
        const targetIsVg = state.currentAttack.targetZone === 'VC';
        const oppVgGrade = opponentField.vanguard?.card.grade || 0;
        const myVgGrade = botField.vanguard?.card.grade || 0;
        const atkUnit =
          state.currentAttack.attackerZone === 'VC'
            ? opponentField.vanguard
            : opponentField.rearguards[state.currentAttack.attackerZone as keyof typeof opponentField.rearguards];
        const incomingCrit =
          (atkUnit
            ? getUnitCritical(atkUnit, state.currentAttack.attackerZone, opponentField, state.activePlayerId === opponentId)
            : 1) +
          (state.currentAttack.junglePocketCritBonus || 0) +
          (state.currentAttack.dragstriderCritBonus || 0) +
          (state.currentAttack.unicaCritBonus || 0);
        const isLethal = targetIsVg && currentDamage + incomingCrit >= 6;
        const highThreatCrit = incomingCrit >= 2 && currentDamage >= 2;
        const memDanger = memory.playerCritThreatSeen >= 2 || memory.playerHighPowerThreatCount >= 2;
        const wave = estimateRemainingIncomingEnemyThreats(state, opponentField);
        const neededShield = Math.max(0, state.currentAttack.totalAttackerPower - state.currentAttack.totalDefenderPower + 5000);
        const minHandGuard = botField.guardMinHandCardsThisTurn || 0;
        const guardBlockMinGrade = state.currentAttack.guardBlockMinGrade;

        if (hardCyber) {
          const attackerZone = state.currentAttack.attackerZone;
          const totalAtk = state.currentAttack.totalAttackerPower;
          const totalDef = state.currentAttack.totalDefenderPower;

          const getCardGuardShield = (card: Card): number => {
            if (isSentinelCard(card)) return 0;
            if (typeof guardBlockMinGrade === 'number' && card.cardType !== 'BLITZ_ORDER' && card.grade >= guardBlockMinGrade) {
              return 0;
            }
            let sh = card.shield || 0;
            if (
              oppVgGrade >= 3 &&
              (card.triggerType === 'FRONT' ||
                card.id.startsWith('bg-tr-ameliorate') ||
                card.name.includes('อาเมลิโอเรท') ||
                card.id.startsWith('de-tr-02') ||
                card.id.startsWith('de-tr-03') ||
                card.id.startsWith('keter-tr-alpacc') ||
                card.id.startsWith('keter-tr-prolobi') ||
                card.id.startsWith('ds-tr-natalia') ||
                card.id.startsWith('ds-tr-rylee') ||
                isLenaTriggerCard(card) ||
                isKingLudroth(card))
            ) {
              sh += 5000;
            }
            return sh;
          };

          const playableSentinels = botField.hand
            .map((c, idx) => ({ c, idx }))
            .filter(({ c }) => {
              if (!isSentinelCard(c)) return false;
              if (typeof guardBlockMinGrade === 'number' && c.cardType !== 'BLITZ_ORDER' && c.grade >= guardBlockMinGrade) {
                return false;
              }
              if (isElementariaSanctitude(c)) {
                return canPlayElementariaSanctitude(botField, opponentField).canPlay;
              }
              return true;
            });
          const sentinelIdx = playableSentinels.length > 0 ? playableSentinels[0].idx : -1;

          const tryDeclareSentinel = (): GameAction | null => {
            if (sentinelIdx === -1 || !targetIsVg) return null;
            const chosenSentinel = botField.hand[sentinelIdx];
            const elemFree =
              isElementariaSanctitude(chosenSentinel) &&
              canPlayElementariaSanctitude(botField, opponentField).isFree;
            if (minHandGuard <= 1) {
              if (elemFree) {
                return { type: 'DECLARE_GUARD', handCardIndices: [sentinelIdx] };
              }
              const rawDiscardOrig = pickBestHandDiscardIndex(botField.hand, botField, opponentField, [sentinelIdx]);
              if (rawDiscardOrig !== -1) {
                const postSpliceDiscardIdx = rawDiscardOrig > sentinelIdx ? rawDiscardOrig - 1 : rawDiscardOrig;
                return {
                  type: 'DECLARE_GUARD',
                  handCardIndices: [sentinelIdx],
                  discardForSentinelIndex: postSpliceDiscardIdx,
                };
              }
            } else {
              const sortedOthers = botField.hand
                .map((c, idx) => ({ idx, keep: handKeepValueScore(c, botField, opponentField, isLethal) }))
                .filter((x) => x.idx !== sentinelIdx)
                .sort((a, b) => a.keep - b.keep)
                .map((x) => x.idx);
              if (elemFree && sortedOthers.length >= minHandGuard - 1) {
                return {
                  type: 'DECLARE_GUARD',
                  handCardIndices: [sentinelIdx, ...sortedOthers.slice(0, minHandGuard - 1)],
                };
              }
              if (!elemFree && sortedOthers.length >= minHandGuard) {
                const extraGuardOrig = sortedOthers.slice(0, minHandGuard - 1);
                const handIndices = [sentinelIdx, ...extraGuardOrig];
                const chosenSet = new Set(handIndices);
                const remainingHand = botField.hand
                  .map((c, origIdx) => ({ c, origIdx }))
                  .filter(({ origIdx }) => !chosenSet.has(origIdx));
                let bestRemIdx = 0;
                let lowestKeep = Infinity;
                remainingHand.forEach(({ c }, rIdx) => {
                  const k = handKeepValueScore(c, botField, opponentField, isLethal);
                  if (k < lowestKeep) {
                    lowestKeep = k;
                    bestRemIdx = rIdx;
                  }
                });
                return {
                  type: 'DECLARE_GUARD',
                  handCardIndices: handIndices,
                  discardForSentinelIndex: bestRemIdx,
                };
              }
            }
            return null;
          };

          // Grade 1 rule: guard ONLY unboosted opponent VC using non-Draw, non-Front Trigger Units
          if (myVgGrade === 1) {
            if (attackerZone === 'VC' && !state.currentAttack.boostZone && targetIsVg) {
              const g1TriggerCands = botField.hand
                .map((c, idx) => ({
                  c,
                  idx,
                  effShield: getCardGuardShield(c),
                  keep: c.triggerType === 'CRITICAL' ? 10 : c.triggerType === 'HEAL' ? 50 : 9999,
                }))
                .filter(
                  ({ c, effShield }) =>
                    c.cardType === 'TRIGGER_UNIT' &&
                    c.triggerType !== 'DRAW' &&
                    c.triggerType !== 'FRONT' &&
                    c.triggerType !== 'OVER' &&
                    effShield > 0
                );
              const g1Plan = solveExactHardGuard(neededShield, minHandGuard, g1TriggerCands, [], 2);
              if (g1Plan && g1Plan.handIndices.length > 0) {
                return { type: 'DECLARE_GUARD', handCardIndices: g1Plan.handIndices };
              }
            }
            return { type: 'PASS_GUARD' };
          }

          // Grade 2 rule: guard ONLY the weakest opponent RG attack; let VC and strongest RG hit
          if (myVgGrade === 2) {
            if (targetIsVg && (attackerZone === 'RC_FRONT_LEFT' || attackerZone === 'RC_FRONT_RIGHT') && totalAtk >= totalDef) {
              const otherFrontZone: UnitZone = attackerZone === 'RC_FRONT_LEFT' ? 'RC_FRONT_RIGHT' : 'RC_FRONT_LEFT';
              const otherBackZone: UnitZone = otherFrontZone === 'RC_FRONT_LEFT' ? 'RC_BACK_LEFT' : 'RC_BACK_RIGHT';
              const otherUnit = opponentField.rearguards[otherFrontZone as keyof typeof opponentField.rearguards];
              const otherBack = opponentField.rearguards[otherBackZone as keyof typeof opponentField.rearguards];
              let isWeakestRg = true;
              if (otherUnit) {
                const sameRestBoost = otherBack && otherBack.isRested === otherUnit.isRested;
                const otherLanePow =
                  calculateUnitPower(otherUnit, otherFrontZone, opponentField, true) +
                  (sameRestBoost && otherBack ? calculateUnitPower(otherBack, otherBackZone, opponentField, true) : 0);
                if (!otherUnit.isRested) {
                  if (totalAtk > otherLanePow) isWeakestRg = false;
                } else {
                  if (totalAtk >= otherLanePow) isWeakestRg = false;
                }
              }
              if (isWeakestRg) {
                const g2Cands = botField.hand
                  .map((c, idx) => ({
                    idx,
                    effShield: getCardGuardShield(c),
                    keep: c.cardType === 'TRIGGER_UNIT'
                      ? (c.triggerType === 'HEAL' ? 180 : c.triggerType === 'OVER' ? 950 : 90)
                      : 400 + handKeepValueScore(c, botField, opponentField, false),
                  }))
                  .filter((x) => x.effShield > 0);
                const g2Plan = solveExactHardGuard(neededShield, minHandGuard, g2Cands, [], 2);
                if (g2Plan && g2Plan.handIndices.length > 0) {
                  return {
                    type: 'DECLARE_GUARD',
                    handCardIndices: g2Plan.handIndices,
                  };
                }
              }
            }
            return { type: 'PASS_GUARD' };
          }

          // Grade 3+ rule:
          // - Damage < 4 -> do not guard
          if (currentDamage < 4) {
            return { type: 'PASS_GUARD' };
          }

          // - Damage >= 4:
          const triggerFirstCands = botField.hand
            .map((card, idx) => {
              const effShield = getCardGuardShield(card);
              if (effShield <= 0) return { idx, effShield: 0, keep: 9999 };
              const keep =
                card.cardType === 'TRIGGER_UNIT'
                  ? card.triggerType === 'OVER'
                    ? 420
                    : card.triggerType === 'HEAL'
                      ? 140
                      : 100
                  : 500 + handKeepValueScore(card, botField, opponentField, isLethal);
              return { idx, effShield, keep };
            })
            .filter((x) => x.effShield > 0);

          const rawIntercepts = targetIsVg ? getBotInterceptables(botField, opponentField) : [];
          const cyberIntercepts = rawIntercepts.map((item) => ({
            zone: item.zone,
            shield: item.shield,
            keep: 450,
          }));

          if (attackerZone === 'VC') {
            // 1. Use PG (Sentinel) if available
            const sentinelAct = tryDeclareSentinel();
            if (sentinelAct) return sentinelAct;

            // 2. Otherwise guard with Trigger Units for 2-trigger buffer (+20,000 over attacker power)
            if (totalAtk < totalDef) return { type: 'PASS_GUARD' };
            const needed2Trig = Math.max(0, totalAtk - totalDef + 20000);
            const fallbackTargets = [needed2Trig, Math.max(0, totalAtk - totalDef + 15000), Math.max(0, totalAtk - totalDef + 10000), neededShield];
            for (const reqShield of fallbackTargets) {
              const plan = solveExactHardGuard(reqShield, minHandGuard, triggerFirstCands, cyberIntercepts, 5);
              if (plan && (plan.handIndices.length > 0 || plan.interceptZones.length > 0)) {
                return {
                  type: 'DECLARE_GUARD',
                  handCardIndices: plan.handIndices,
                  interceptZones: plan.interceptZones.length > 0 ? plan.interceptZones : undefined,
                };
              }
            }
            return { type: 'PASS_GUARD' };
          } else {
            // Opponent RG attacking at 4+ damage:
            // If RG already cannot hit VG -> PASS_GUARD
            if (totalAtk < totalDef) {
              return { type: 'PASS_GUARD' };
            }
            // Otherwise minimal guard (just above attacker power, preferring Trigger Units)
            const rgPlan = solveExactHardGuard(neededShield, minHandGuard, triggerFirstCands, cyberIntercepts, 3);
            if (rgPlan && (rgPlan.handIndices.length > 0 || rgPlan.interceptZones.length > 0)) {
              return {
                type: 'DECLARE_GUARD',
                handCardIndices: rgPlan.handIndices,
                interceptZones: rgPlan.interceptZones.length > 0 ? rgPlan.interceptZones : undefined,
              };
            }
            if (isLethal) {
              const sentinelAct = tryDeclareSentinel();
              if (sentinelAct) return sentinelAct;
            }
            return { type: 'PASS_GUARD' };
          }
        }
        const faceUpDmgCount = botField.damage.filter((d) => d.isFaceUp).length;
        const hasRitual3 = hasRitual(botField, 3);

        const targetUnit =
          state.currentAttack.targetZone === 'VC'
            ? botField.vanguard
            : botField.rearguards[state.currentAttack.targetZone as keyof typeof botField.rearguards];
        const protectKeyRg =
          !targetIsVg &&
          !!targetUnit &&
          scoreBoardUnit(targetUnit, state.currentAttack.targetZone, botField, false) >= 110 &&
          currentDamage <= 3 &&
          neededShield <= 10000 &&
          (!isHard || botField.hand.length >= 4);

        const futureWaveDanger = targetIsVg && (currentDamage + incomingCrit + wave.totalIncomingCritPotential >= 6);
        const needCbFromHit =
          targetIsVg &&
          faceUpDmgCount === 0 &&
          currentDamage <= 2 &&
          !isLethal &&
          incomingCrit === 1 &&
          !futureWaveDanger;

        // Fear of losing: at 5 damage NEVER pass if any legal guard exists; at 3-4 damage guard threatening waves & crits smartly
        const shouldConsiderGuard = isHard
          ? protectKeyRg ||
            (targetIsVg &&
              (isLethal ||
                currentDamage >= 5 ||
                futureWaveDanger ||
                highThreatCrit ||
                currentDamage >= 4 ||
                (!needCbFromHit && currentDamage >= 2 && neededShield <= 5000 && minHandGuard <= 1 && oppVgGrade >= 3) ||
                (currentDamage >= 3 &&
                  (memDanger || wave.standingAttackers > 0 || state.currentAttack.driveCount >= 2) &&
                  neededShield <= 20000)))
          : protectKeyRg ||
            (targetIsVg &&
              (isLethal ||
                currentDamage >= 5 ||
                futureWaveDanger ||
                highThreatCrit ||
                currentDamage >= 4 ||
                (currentDamage >= 3 &&
                  (memDanger || wave.standingAttackers > 0 || state.currentAttack.totalAttackerPower <= 35000) &&
                  neededShield <= 25000) ||
                (currentDamage >= 1 && !needCbFromHit && neededShield <= 10000 && (oppVgGrade >= 3 || wave.standingAttackers === 0))));

        if (shouldConsiderGuard) {
          // 1) Pre-compute Sentinel & Normal Shield Candidates (+ Intercepts) so even Balanced AI knows when NOT to burn Sentinels!
          const playableSentinels = botField.hand
            .map((c, idx) => ({ c, idx }))
            .filter(({ c }) => {
              if (!isSentinelCard(c)) return false;
              if (
                typeof guardBlockMinGrade === 'number' &&
                c.cardType !== 'BLITZ_ORDER' &&
                c.grade >= guardBlockMinGrade
              )
                return false;
              if (isElementariaSanctitude(c)) {
                return canPlayElementariaSanctitude(botField, opponentField).canPlay;
              }
              return true;
            });
          const sentinelIdx = playableSentinels.length > 0 ? playableSentinels[0].idx : -1;

          const tolpazEligible = getTolpazEligibleRideDeckCards(botField);
          let tolpazBonusUsed = 0;

          const shieldCandidates = botField.hand
            .map((card, idx) => {
              if (isSentinelCard(card)) return { idx, effShield: 0, keep: 1000 };
              if (
                typeof guardBlockMinGrade === 'number' &&
                card.cardType !== 'BLITZ_ORDER' &&
                card.grade >= guardBlockMinGrade
              ) {
                return { idx, effShield: 0, keep: 1000 };
              }
              let effShield = card.shield || 0;
              if (
                oppVgGrade >= 3 &&
                (card.id.startsWith('de-tr-02') ||
                  card.id.startsWith('keter-tr-alpacc') ||
                  card.name.includes('พราม่า') ||
                  card.name.includes('อัลแพค') ||
                  card.triggerType === 'FRONT' ||
                  card.id.startsWith('de-tr-03') ||
                  card.name.includes('แฟลร์เวล') ||
                  card.id.startsWith('bg-tr-ameliorate') ||
                  card.name.includes('อาเมลิโอเรท') ||
                  card.id.startsWith('keter-tr-prolobi') ||
                  card.name.includes('โพรโรบิ') ||
                  card.id.startsWith('ds-tr-natalia') ||
                  card.name.includes('นาตาเลีย') ||
                  card.id.startsWith('ds-tr-rylee') ||
                  card.name.includes('รีลี') ||
                  isLenaTriggerCard(card) ||
                  isKingLudroth(card))
              ) {
                effShield += 5000;
              }
              if (
                hasCriticalInBindZone(botField) &&
                (card.id.startsWith('ds-kitschpeak-griffon') || card.name.includes('คิทช์พีค'))
              ) {
                effShield += 5000;
              }
              if (
                hasRitual3 &&
                (card.id.startsWith('keter-preservation-angel') || card.name === 'พรีเซอเวชั่น•แองเจิล')
              ) {
                effShield += 5000;
              }
              if (
                (card.id.startsWith('keter-tolpaz') || card.name === 'สัตว์อัญมณีเหลือง ทอลพาส' || isElmedaCard(card)) &&
                tolpazEligible.length >= 2 * (tolpazBonusUsed + 1)
              ) {
                effShield += 15000;
                tolpazBonusUsed++;
              }
              let keep = handKeepValueScore(card, botField, opponentField, isLethal);
              if (currentDamage >= 4 && card.triggerType === 'HEAL') {
                keep += 120; // preserve heals unless forced
              }
              return { idx, effShield, keep };
            })
            .filter((x) => x.effShield > 0)
            .sort((a, b) => a.keep - b.keep || a.effShield - b.effShield);

          const buildTolpazGuardExtra = (indices: number[]) => {
            const hasTolpazInGuard = indices.some((i) => {
              const c = botField.hand[i];
              return c && (c.id.startsWith('keter-tolpaz') || c.name === 'สัตว์อัญมณีเหลือง ทอลพาส');
            });
            const hasElmedaInGuard = indices.some((i) => {
              const c = botField.hand[i];
              return Boolean(c && isElmedaCard(c));
            });
            let offset = 0;
            const extra: Record<string, unknown> = {};
            if (hasTolpazInGuard && tolpazEligible.length - offset >= 2) {
              extra.tolpazPayRideDeckCost = true;
              extra.tolpazCostSources = tolpazEligible.slice(offset, offset + 2).map((x) => ({ source: x.source, index: x.index }));
              offset += 2;
            }
            if (hasElmedaInGuard && tolpazEligible.length - offset >= 2) {
              extra.elmedaPayRideDeckCost = true;
              extra.elmedaCostSources = tolpazEligible.slice(offset, offset + 2).map((x) => ({ source: x.source, index: x.index }));
              offset += 2;
            }
            return extra;
          };

          const rawIntercepts = targetIsVg ? getBotInterceptables(botField, opponentField) : [];
          const hardIntercepts = rawIntercepts.map((item) => {
            const u = botField.rearguards[item.zone as keyof typeof botField.rearguards];
            const boardVal = u ? scoreBoardUnit(u, item.zone, botField, false) : 80;
            const intKeep = isLethal ? 40 : currentDamage >= 4 ? Math.round(boardVal * 0.8) : Math.round(boardVal * 1.5);
            return { zone: item.zone, shield: item.shield, keep: intKeep };
          });

          const maxGuardCards = isLethal ? 5 : currentDamage >= 4 ? 3 : 2;
          const exactHardPlan = solveExactHardGuard(neededShield, minHandGuard, shieldCandidates, hardIntercepts, maxGuardCards);

          // Non-sentinel guard check: both Balanced & Hard prefer guarding with 1 cheap card / intercept over burning a Sentinel on manageable pokes
          const canCheapNonSentinelGuard = Boolean(
            exactHardPlan &&
              !isLethal &&
              incomingCrit <= 1 &&
              neededShield <= (isHard ? 15000 : 20000) &&
              exactHardPlan.handIndices.length <= (isHard ? 1 : 2) &&
              exactHardPlan.totalCost < 1100
          );

          const shouldUseSentinel =
            targetIsVg &&
            sentinelIdx !== -1 &&
            !canCheapNonSentinelGuard &&
            (isHard
              ? isLethal ||
                (neededShield >= 25000 && (currentDamage >= 4 || incomingCrit >= 2 || futureWaveDanger)) ||
                (state.currentAttack.totalAttackerPower >= 40000 && currentDamage >= 3) ||
                (incomingCrit >= 2 && currentDamage >= 3 && neededShield >= 15000) ||
                (state.currentAttack.attackerZone === 'VC' && oppVgGrade >= 3 && currentDamage >= 4 && neededShield >= 20000)
              : isLethal ||
                (currentDamage === 3 &&
                  ((incomingCrit >= 2 && neededShield >= 20000) || state.currentAttack.totalAttackerPower >= 42000)) ||
                (currentDamage >= 4 &&
                  (incomingCrit >= 2 ||
                    neededShield >= 25000 ||
                    (state.currentAttack.totalAttackerPower >= 33000 &&
                      (playableSentinels.length >= 2 ||
                        wave.standingAttackers === 0 ||
                        state.currentAttack.attackerZone === 'VC' ||
                        wave.hasRestandThreat)))));

          if (shouldUseSentinel) {
            const chosenSentinel = botField.hand[sentinelIdx];
            const elemFree =
              isElementariaSanctitude(chosenSentinel) &&
              canPlayElementariaSanctitude(botField, opponentField).isFree;

            if (minHandGuard <= 1) {
              if (elemFree) {
                return {
                  type: 'DECLARE_GUARD',
                  handCardIndices: [sentinelIdx],
                };
              }
              const rawDiscardOrig = pickBestHandDiscardIndex(botField.hand, botField, opponentField, [sentinelIdx]);
              if (rawDiscardOrig !== -1) {
                const postSpliceDiscardIdx = rawDiscardOrig > sentinelIdx ? rawDiscardOrig - 1 : rawDiscardOrig;
                return {
                  type: 'DECLARE_GUARD',
                  handCardIndices: [sentinelIdx],
                  discardForSentinelIndex: postSpliceDiscardIdx,
                };
              }
            } else {
              const sortedOthers = botField.hand
                .map((c, idx) => ({ idx, keep: handKeepValueScore(c, botField, opponentField, isLethal) }))
                .filter((x) => x.idx !== sentinelIdx)
                .sort((a, b) => a.keep - b.keep)
                .map((x) => x.idx);

              if (elemFree && sortedOthers.length >= minHandGuard - 1) {
                return {
                  type: 'DECLARE_GUARD',
                  handCardIndices: [sentinelIdx, ...sortedOthers.slice(0, minHandGuard - 1)],
                };
              } else if (!elemFree && sortedOthers.length >= minHandGuard) {
                const extraGuardOrig = sortedOthers.slice(0, minHandGuard - 1);
                const handIndices = [sentinelIdx, ...extraGuardOrig];
                const chosenSet = new Set(handIndices);
                const remainingHand = botField.hand
                  .map((c, origIdx) => ({ c, origIdx }))
                  .filter(({ origIdx }) => !chosenSet.has(origIdx));
                let bestRemIdx = 0;
                let lowestKeep = Infinity;
                remainingHand.forEach(({ c }, rIdx) => {
                  const k = handKeepValueScore(c, botField, opponentField, isLethal);
                  if (k < lowestKeep) {
                    lowestKeep = k;
                    bestRemIdx = rIdx;
                  }
                });
                return {
                  type: 'DECLARE_GUARD',
                  handCardIndices: handIndices,
                  discardForSentinelIndex: bestRemIdx,
                };
              }
            }
          }

          if ((isHard || isLethal || currentDamage >= 4) && exactHardPlan) {
            return {
              type: 'DECLARE_GUARD',
              handCardIndices: exactHardPlan.handIndices,
              interceptZones: exactHardPlan.interceptZones.length > 0 ? exactHardPlan.interceptZones : undefined,
              ...buildTolpazGuardExtra(exactHardPlan.handIndices),
            };
          }

          if (!isHard) {
            // Normal-mode greedy guard fallback
            const handIndices: number[] = [];
            let totalShield = 0;
            for (const c of shieldCandidates) {
              if (totalShield >= neededShield && handIndices.length >= minHandGuard) break;
              handIndices.push(c.idx);
              totalShield += c.effShield;
            }

            let interceptZones: UnitZone[] = [];
            if (totalShield < neededShield && rawIntercepts.length > 0) {
              let intShield = 0;
              const pickedInt: UnitZone[] = [];
              for (const item of rawIntercepts) {
                if (totalShield + intShield >= neededShield) break;
                pickedInt.push(item.zone);
                intShield += item.shield;
              }
              if (totalShield + intShield >= neededShield) {
                totalShield += intShield;
                interceptZones = pickedInt;
              }
            }

            if (
              totalShield >= neededShield &&
              (handIndices.length > 0 || interceptZones.length > 0) &&
              (handIndices.length === 0 || handIndices.length >= minHandGuard) &&
              (isLethal || minHandGuard >= 2 || handIndices.length <= maxGuardCards)
            ) {
              return {
                type: 'DECLARE_GUARD',
                handCardIndices: handIndices,
                interceptZones: interceptZones.length > 0 ? interceptZones : undefined,
                ...buildTolpazGuardExtra(handIndices),
              };
            }
          }

          // Survival fallback at lethal / 5 damage: if non-sentinel exact plan missed (e.g. > needed via sentinel), never die with a playable sentinel
          if (isLethal && targetIsVg && sentinelIdx !== -1) {
            const chosenSentinel = botField.hand[sentinelIdx];
            const elemFree =
              isElementariaSanctitude(chosenSentinel) &&
              canPlayElementariaSanctitude(botField, opponentField).isFree;
            if (elemFree) {
              return { type: 'DECLARE_GUARD', handCardIndices: [sentinelIdx] };
            }
            const rawDiscardOrig = pickBestHandDiscardIndex(botField.hand, botField, opponentField, [sentinelIdx]);
            if (rawDiscardOrig !== -1) {
              return {
                type: 'DECLARE_GUARD',
                handCardIndices: [sentinelIdx],
                discardForSentinelIndex: rawDiscardOrig > sentinelIdx ? rawDiscardOrig - 1 : rawDiscardOrig,
              };
            }
          }
        }
        return { type: 'PASS_GUARD' };
      }

      return null;
    }
  }

  // Active player turn logic for bot
  if (state.activePlayerId !== botPlayerId) return null;

  if (state.phase === 'STAND_DRAW') {
    return { type: 'STAND_AND_DRAW' };
  }

  if (state.phase === 'RIDE') {
    if (!botField.hasRiddenThisTurn) {
      const currentGrade = botField.vanguard?.card.grade ?? 0;
      const hasExhaustedRideDeck = botField.rideDeck.every((c) => Boolean(c.isFaceUp));

      // Ride Grade 4 Maha Nirvana or DressUp Agnes Tachyon / Persona Ride if in hand (strictly after Ride Deck is exhausted)
      if (hasExhaustedRideDeck && currentGrade === 3 && botField.vanguard) {
        const g4HandIdx = botField.hand.findIndex(
          (c) => c.grade === 4 && (c.id === 'de-012' || c.name.includes('มหาเนอร์วานา'))
        );
        if (g4HandIdx !== -1) {
          return { type: 'RIDE_FROM_HAND', handIndex: g4HandIdx };
        }

        const vivaceUnisonHandIdx =
          isLianornName(botField.vanguard.card) && !isLianornVivaceCard(botField.vanguard.card)
            ? botField.hand.findIndex((c) => isLianornVivaceCard(c))
            : -1;
        if (vivaceUnisonHandIdx !== -1) {
          return { type: 'RIDE_FROM_HAND', handIndex: vivaceUnisonHandIdx };
        }

        const personaHandIdx = botField.hand.findIndex(
          (c) =>
            c.grade === 3 &&
            canTriggerPersonaRide(c) &&
            (!isWrathValstrax(c) || !!botField.hasRiddenWrathValstrax) &&
            (!isBicoMasquesCard(c) || isAstroeaName(botField.vanguard!.card)) &&
            (!isLianornMasquesCard(c) || isLianornName(botField.vanguard!.card)) &&
            (c.name === botField.vanguard!.card.name ||
              ((c.id === 'dressup-agnes' || c.name.includes('Experiment')) &&
                (botField.vanguard!.card.id.startsWith('agnes-tachyon') || botField.vanguard!.card.name.includes('ทาคิออน'))))
        );
        if (personaHandIdx !== -1) {
          return { type: 'RIDE_FROM_HAND', handIndex: personaHandIdx };
        }
      }

      // Normal Ride from Ride Deck using value-preserving discard
      if (botField.rideDeck.length > 0) {
        const nextCardIdx = botField.rideDeck.findIndex(
          (c) =>
            !c.isFaceUp &&
            c.grade === currentGrade + 1 &&
            (!hasCyberEndCrest(botField) || c.grade < 3 || isCyberDragonName(c)) &&
            (!hasLuardCrest(botField) || c.grade < 3 || isLuardName(c)) &&
            (!isBicoMasquesCard(c) || Boolean(botField.vanguard && isAstroeaName(botField.vanguard.card))) &&
            (!isLianornMasquesCard(c) || Boolean(botField.vanguard && isLianornName(botField.vanguard.card)))
        );
        if (nextCardIdx !== -1 && botField.hand.length > 0) {
          const laminaIdx =
            canPayCbWithDiscount(botField, 1, 'OTHER')
              ? botField.hand.findIndex((c) => c.id.startsWith('ds-lamina') || c.name.includes('เลมีนา'))
              : -1;
          const margaretIdx =
            botField.soul.length >= 1
              ? botField.hand.findIndex((c) => c.id.startsWith('sto-margaret') || c.name.includes('มาร์กาเร็ต'))
              : -1;
          const discardIdx =
            laminaIdx !== -1
              ? laminaIdx
              : margaretIdx !== -1
                ? margaretIdx
                : pickBestHandDiscardIndex(botField.hand, botField, opponentField);
          return {
            type: 'RIDE_FROM_RIDE_DECK',
            rideDeckIndex: nextCardIdx,
            discardHandIndex: discardIdx !== -1 ? discardIdx : 0,
          };
        }
      }
    }

    // Check Stride Generation after Riding
    const vg = botField.vanguard;
    const oppVgGrade = opponentField.vanguard?.card.grade || 0;
    const gZone = botField.gZone || [];
    const faceDownGUnits = gZone
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => !c.isFaceUp);

    if (
      vg &&
      vg.card.grade >= 3 &&
      vg.card.cardType !== 'G_UNIT' &&
      !botField.hasStriddenThisTurn &&
      oppVgGrade >= 3 &&
      faceDownGUnits.length > 0
    ) {
      const isCyberEndVg =
        vg.card.id.startsWith('bg-cyber-end-dragon') || vg.card.name === 'มังกรจักรกลแห่งจุดจบ ไซเบอร์ เอนด์ ดราก้อน';
      if (isCyberEndVg && !botField.freeStrideThisTurn) {
        if (hardCyber) {
          const jormInHand = botField.hand.some(isJormungandrCard);
          const eternalSunInHand = botField.hand.some(isEternalSunOrderCard);
          const faceUpDmgNow = botField.damage.filter((d) => d.isFaceUp).length;
          const dropCyberEntries = botField.drop
            .map((c, idx) => ({ c, idx }))
            .filter(({ c }) => c.cardType === 'NORMAL_UNIT' && hasCyberDragonClanOrName(c));
          const jormDropCount = dropCyberEntries.filter(({ c }) => isJormungandrCard(c)).length;
          const nonJormDropEntries = dropCyberEntries
            .filter(({ c }) => !isJormungandrCard(c))
            .sort((a, b) => a.c.grade - b.c.grade);
          const skipFreeForJormDiscard = jormInHand && jormDropCount === 0;
          const skipFreeForEternalSunCb =
            !jormInHand &&
            faceUpDmgNow === 0 &&
            (botField.cbDiscountHeartThisTurn || 0) === 0 &&
            eternalSunInHand &&
            dropCyberEntries.length >= 1;
          const canPreserveDropJormAndBind =
            nonJormDropEntries.length >= 2 &&
            (jormDropCount === 0 || botField.drop.some((c, i) => hasCyberDragonClanOrName(c) && i !== nonJormDropEntries[0].idx && i !== nonJormDropEntries[1].idx));
          if (!skipFreeForJormDiscard && !skipFreeForEternalSunCb && canPreserveDropJormAndBind) {
            return {
              type: 'ACTIVATE_CYBER_END_FREE_STRIDE',
              dropIndices: [nonJormDropEntries[0].idx, nonJormDropEntries[1].idx],
            };
          }
        } else {
          const eligibleDropIndices = botField.drop
            .map((c, idx) => ({ c, idx }))
            .filter(({ c }) => c.cardType === 'NORMAL_UNIT' && hasCyberDragonClanOrName(c))
            .sort((a, b) => a.c.grade - b.c.grade)
            .map(({ idx }) => idx);
          if (eligibleDropIndices.length >= 2) {
            return { type: 'ACTIVATE_CYBER_END_FREE_STRIDE', dropIndices: eligibleDropIndices.slice(0, 2) };
          }
        }
      }

      // Dragheart, Luard Free Stride (Ritual 3) - preserve >= 3 Ritual G1 (or >= 7 when Dragstrider GB2 is ready!)
      const isLuardG3Vg =
        vg.card.id.startsWith('keter-luard-g3') || vg.card.name === 'แดรกฮาร์ต, ลูอาร์ด';
      const faceUpGBeforeStride = getFaceUpGZoneCount(botField);
      const hasDragstriderInGZone = faceDownGUnits.some(
        ({ c }) => c.id.startsWith('gunit-dragstrider-luard') || c.name === 'แดรกสไตรเดอร์, ลูอาร์ด'
      );
      if (isLuardG3Vg && !botField.freeStrideThisTurn && hasRitual(botField, 3)) {
        const ritualG1Count = countRitualGrade1InDrop(botField);
        const g3LuardsCountNow = botField.hand.filter((c) => c.grade === 3 && isLuardName(c)).length;
        const normalDropEntries = botField.drop
          .map((c, idx) => ({ c, idx, isG1Ritual: getEffectiveDropGrade(c) === 1 }))
          .filter(({ c }) => c.cardType === 'NORMAL_UNIT')
          .sort((a, b) => {
            if (a.isG1Ritual !== b.isG1Ritual) {
              return a.isG1Ritual ? 1 : -1;
            }
            return b.c.grade - a.c.grade;
          });
        if (normalDropEntries.length >= 2) {
          const picked = normalDropEntries.slice(0, 2);
          const removedG1 = picked.filter((x) => x.isG1Ritual).length;
          const postRitualG1 = ritualG1Count - removedG1;
          const wantsDragstriderPreservingRitual7 =
            hasDragstriderInGZone && faceUpGBeforeStride >= 1 && ritualG1Count >= 7 && g3LuardsCountNow >= 1;
          const wouldBreakRitual7ForExtraLuard =
            wantsDragstriderPreservingRitual7 && postRitualG1 < 7 && g3LuardsCountNow >= 2;
          if (!wouldBreakRitual7ForExtraLuard && (postRitualG1 >= 3 || g3LuardsCountNow === 0)) {
            return {
              type: 'KETER_LUARD_FREE_STRIDE_CONFIRM',
              confirm: true,
              dropIndices: picked.map((x) => x.idx),
            };
          }
        }
      }

      const gbCount = getGenerationBreakCount(botField);
      const g3LuardsInHand = botField.hand.filter((c) => c.grade === 3 && isLuardName(c)).length;
      const occupiedRcCount = Object.values(botField.rearguards).filter(Boolean).length;
      const oppDmgNow = opponentField.damage.length;
      const hasDropLiafall = botField.drop.some((c) => c.id.startsWith('keter-luard-g2') || c.name === 'แดรกวิซาร์ด, เลียร์•ฟาล');
      const hasDropMaple = botField.drop.some((c) => c.id.startsWith('sto-keter-maple') || c.name.includes('เมเปิล'));
      const canHeartCall2 =
        isLuardG3Vg &&
        canPayCbWithDiscount(botField, 1, 'HEART') &&
        (occupiedRcCount >= 1 || hasDropLiafall || hasDropMaple);
      const handCallableRituals = botField.hand.filter(
        (c) =>
          c.cardType === 'NORMAL_UNIT' &&
          !c.triggerType &&
          !isSentinelCard(c) &&
          hasRitualAbility(c) &&
          !(c.grade === 3 && isLuardName(c))
      ).length;
      const projectedRgsAfterStrideAndMain =
        occupiedRcCount +
        (hasDropLiafall ? 1 : 0) +
        (hasDropMaple ? 1 : 0) +
        (canHeartCall2 ? 1 : 0) +
        Math.min(2, handCallableRituals);
      const projectedRitualsAfterStrideAndMain =
        1 + // Dragstrider itself on VC has Ritual
        Object.values(botField.rearguards).filter((u) => u && hasRitualAbility(u.card)).length +
        (hasDropLiafall ? 1 : 0) +
        (canHeartCall2 ? 2 : 0) +
        Math.min(2, handCallableRituals);
      // Note: Striding a G-Unit onto VC adds +1 to getGenerationBreakCount(), so faceUpGBeforeStride >= 1 -> GB2+ on Dragstrider!
      const canFinishWithDragstriderSkill =
        faceUpGBeforeStride >= 1 &&
        hasRitual(botField, 7) &&
        projectedRitualsAfterStrideAndMain >= 5 &&
        projectedRgsAfterStrideAndMain >= 2 &&
        (botField.freeStrideThisTurn ? g3LuardsInHand >= 1 : g3LuardsInHand >= 2);

      const rampageEntry =
        gbCount >= 2 && botField.hand.some((c) => isCyberDragonName(c) && !isSentinelCard(c))
          ? faceDownGUnits.find(({ c }) => c.id.startsWith('gunit-chimeratech-rampage') || c.name.includes('คิเมราเทค แรมเพจ'))
          : undefined;
      const dragstriderEntry =
        (canFinishWithDragstriderSkill ||
          (faceUpGBeforeStride >= 1 &&
            hasRitual(botField, 7) &&
            oppDmgNow >= 4 &&
            (botField.freeStrideThisTurn || g3LuardsInHand >= 1)))
          ? faceDownGUnits.find(({ c }) => c.id.startsWith('gunit-dragstrider-luard') || c.name === 'แดรกสไตรเดอร์, ลูอาร์ด')
          : undefined;
      const dragdriverEntry = faceDownGUnits.find(
        ({ c }) => c.id.startsWith('gunit-dragdriver-luard') || c.name === 'แดรกไดรเวอร์, ลูอาร์ด'
      );
      const heosEntry = faceDownGUnits.find(({ c }) => c.id.startsWith('gunit-heoswarog') || c.name.includes('เฮออสวาร็อก'));
      const chosenG =
        (hardCyber && heosEntry && faceUpGBeforeStride < 2 ? heosEntry : undefined) ||
        rampageEntry ||
        ((canFinishWithDragstriderSkill || (oppDmgNow >= 4 && dragstriderEntry)) ? dragstriderEntry : undefined) ||
        dragdriverEntry ||
        dragstriderEntry ||
        heosEntry ||
        faceDownGUnits[0];

      if (botField.freeStrideThisTurn) {
        return { type: 'PERFORM_STRIDE', gZoneIndex: chosenG.idx, discardHandIndices: [] };
      }

      const isRampage = chosenG.c.id.startsWith('gunit-chimeratech-rampage') || chosenG.c.name.includes('คิเมราเทค แรมเพจ');
      const isDragstrider = chosenG.c.id.startsWith('gunit-dragstrider-luard') || chosenG.c.name === 'แดรกสไตรเดอร์, ลูอาร์ด';

      const isStrideFodderBonus = (c: Card) =>
        c.id.startsWith('keter-solemnize-dragon') ||
        c.name === 'โซเลมคลาซ์•ดราก้อน' ||
        c.id.startsWith('bg-cyber-jormungandr') ||
        c.name.includes('จอร์มุงการ์ดร์') ||
        c.id.startsWith('bg-order-eternal-sun') ||
        c.name === 'มหาสุริยันประสานดารานิรันดร์';

      const discardPool = botField.hand
        .map((c, idx) => ({ c, idx }))
        .filter(({ c }) => {
          if (c.grade === 0 || isSentinelCard(c)) return false;
          if (isRampage) return isCyberDragonName(c);
          if (isDragstrider) return c.grade === 3 && isLuardName(c);
          return true;
        })
        .sort((a, b) => {
          if (hardCyber) {
            const hardCyberStrideDiscardScore = (c: Card) => {
              if (isJormungandrCard(c)) return -500;
              if (isEternalSunOrderCard(c)) return -400;
              return handKeepValueScore(c, botField, opponentField, false);
            };
            return hardCyberStrideDiscardScore(a.c) - hardCyberStrideDiscardScore(b.c);
          }
          const fodderA = isStrideFodderBonus(a.c) ? -220 : 0;
          const fodderB = isStrideFodderBonus(b.c) ? -220 : 0;
          const keepA = handKeepValueScore(a.c, botField, opponentField, false) + fodderA;
          const keepB = handKeepValueScore(b.c, botField, opponentField, false) + fodderB;
          return keepA - keepB;
        });

      const chosenDiscard: number[] = [];
      let gSum = 0;
      for (const item of discardPool) {
        chosenDiscard.push(item.idx);
        gSum += item.c.grade;
        if (isDragstrider || gSum >= 3) break;
      }
      if ((isDragstrider && chosenDiscard.length > 0) || (!isDragstrider && gSum >= 3)) {
        return { type: 'PERFORM_STRIDE', gZoneIndex: chosenG.idx, discardHandIndices: chosenDiscard };
      }
    }

    return { type: 'ADVANCE_PHASE' };
  }

  if (state.phase === 'MAIN') {
    const profile = computeBotTacticalProfile(state, botField, opponentField, oppHandInfo);
    const vgGrade = botField.vanguard?.card.grade || 0;
    const nonCrestOrderCount = botField.orderZone.filter((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma').length;
    const allRcZones: UnitZone[] = ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'];
    const currentOccupiedRcs = allRcZones.filter((z) => Boolean(botField.rearguards[z as keyof typeof botField.rearguards])).length;
    const currentFrontRcs = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).filter((z) =>
      Boolean(botField.rearguards[z as keyof typeof botField.rearguards])
    ).length;

    const canSpendMainCb = (amount: number, reserve: number = profile.reservedCbForFinishers) =>
      profile.faceUpCb - amount >= reserve || profile.isLethalPushWindow;

    // 0. Play playable Orders from hand (Iron Rule: 1 Order per turn shared across Normal & Set Order)
    const hasPlayedOrderThisTurn = Boolean(botField.playedNormalOrderThisTurn || botField.hasPlayedSetOrderThisTurn);
    const normalOrderIdx = !hasPlayedOrderThisTurn
      ? botField.hand.findIndex((c) => {
          if (c.cardType !== 'NORMAL_ORDER' && c.cardType !== 'ORDER') return false;
          if (!isOrderPlayableFromHand(c, vgGrade, botField.vanguard?.card)) return false;
          if (c.id.startsWith('bg-order-eternal-sun') || c.name === 'มหาสุริยันประสานดารานิรันดร์') {
            return hasCyberEndCrest(botField) && canSpendMainCb(1, hardCyber ? profile.reservedCbForFinishers : 0);
          }
          if (c.id.startsWith('keter-order-primordial-wisdom') || c.name === 'ปฐมปัญญาแห่งการเปิดโลก') {
            return canPayCbWithDiscount(botField, 1, 'OTHER') && canSpendMainCb(1, 0) && botField.deck.length >= 4;
          }
          if (c.id.startsWith('order-forbidoll-surrogate') || c.name.includes('ฟอร์บิดดอล')) {
            const hasG3OrG4 = (u: Card) => !u.cardType.includes('ORDER') && u.cardType !== 'CREST' && (u.grade === 3 || u.grade === 4);
            return botField.deck.some(hasG3OrG4) || botField.drop.some(hasG3OrG4);
          }
          if (c.id.startsWith('ds-order-celesphere') || c.name.includes('เซเลสเฟียร์')) {
            return botField.drop.some(isTriggerCard) || botField.damage.some((d) => !d.isFaceUp);
          }
          if (c.id.startsWith('sto-order-bud-blessing') || c.name === 'คำอวยพรแก่เหล่าดอกตูม') {
            const hasLowPowOnField = allRcZones.some((z) => {
              const u = botField.rearguards[z as keyof typeof botField.rearguards];
              return Boolean(u && u.card.power <= 5000);
            });
            return hasLowPowOnField || botField.hand.some((hc) => hc.cardType === 'NORMAL_UNIT' && hc.power <= 5000 && hc.grade <= vgGrade);
          }
          if (isMystiarkHabitat(c)) {
            return botField.deck.length >= 1;
          }
          return true;
        })
      : -1;
    if (normalOrderIdx !== -1) {
      return { type: 'PLAY_ORDER_FROM_HAND', handIndex: normalOrderIdx };
    }

    // 0a. Dark States / Stoicheia: Mask of Hydragrum ACT from Drop -> Superior Ride G3 Masques
    if (canActivateMaskFromDrop(botField)) {
      return { type: 'DS_MASK_DROP_ACT_PROMPT' };
    }

    // 0b. Abyssal Owl ACT [Hand] when Luard Crest active & need G3 Luard in hand (for Stride or Dragstrider)
    if (hasLuardCrest(botField) && !botField.hand.some((c) => c.grade === 3 && isLuardName(c))) {
      const owlIdx = botField.hand.findIndex((c) => c.id.startsWith('keter-abyssal-owl') || c.name === 'อบิซัล•โอล');
      const hasDropG3Luard = botField.drop.findIndex((c) => c.grade === 3 && isLuardName(c));
      const hasDeckG3Luard = botField.deck.findIndex((c) => c.grade === 3 && isLuardName(c));
      if (owlIdx !== -1 && (hasDropG3Luard !== -1 || hasDeckG3Luard !== -1)) {
        return { type: 'KETER_ABYSSAL_OWL_ACT_PROMPT', handIndex: owlIdx };
      }
    }

    if (!hasPlayedOrderThisTurn) {
      const setOrderIdx = botField.hand.findIndex(
        (c) => c.cardType === 'SET_ORDER' && isOrderPlayableFromHand(c, vgGrade, botField.vanguard?.card)
      );
      if (setOrderIdx !== -1) {
        return { type: 'PLAY_ORDER_FROM_HAND', handIndex: setOrderIdx };
      }
    }

    // 1. Agnes Tachyon G3 ACT [VC] 1/Turn
    const isAgnesTachyonG3 =
      botField.vanguard &&
      (botField.vanguard.card.id === 'agnes-tachyon' ||
        (botField.vanguard.card.grade === 3 &&
          botField.vanguard.card.name.includes('ทาคิออน') &&
          !botField.vanguard.card.name.includes('Experiment') &&
          !botField.vanguard.card.name.includes('อณุภาคเร็วเหนือแสง')));
    if (isAgnesTachyonG3 && !botField.tachyonG3ActUsedThisTurn && botField.damage.some((d) => d.isFaceUp)) {
      const top5 = botField.deck.slice(0, 5);
      const researchIdx = top5.findIndex((c) => c.name.includes('งานวิจัย') || c.name.includes('Research') || c.race === 'งานวิจัย');
      if (researchIdx !== -1) {
        return { type: 'TACHYON_G3_ACT_CONFIRM', chosenTopIndex: researchIdx };
      }
      const dropResearchIdx = botField.drop.findIndex((c) => c.name.includes('งานวิจัย') || c.name.includes('Research') || c.race === 'งานวิจัย');
      if (dropResearchIdx !== -1) {
        return { type: 'TACHYON_G3_ACT_CONFIRM', chosenDropIndex: dropResearchIdx };
      }
    }

    // 2. Daiwa Scarlet Perfect ACT [RC] 1/Turn
    const hasDaiwaOnRc = Object.values(botField.rearguards).some(
      (u) => u && (u.card.id.startsWith('daiwa-scarlet-perfect') || u.card.name.includes('มิสเพอร์เฟกต์'))
    );
    if (
      hasDaiwaOnRc &&
      !botField.daiwaScarletActUsedThisTurn &&
      nonCrestOrderCount >= 1 &&
      botField.deck.some((c) => c.name.includes('ทาคิออน') || c.name.toLowerCase().includes('tachyon'))
    ) {
      return { type: 'DAIWA_SCARLET_ACT_PROMPT' };
    }

    // 3. Tachyon Medicine ACT in Order Zone (conserve CB & hand shield if dangerous or CB needed for finisher)
    if (
      botField.orderZone.some((c) => c.id === 'order-tachyon-medicine') &&
      !botField.tachyonMedicineUsedThisTurn &&
      botField.damage.some((d) => d.isFaceUp) &&
      botField.hand.length > profile.minCardsToReserveInHand &&
      canSpendMainCb(1, profile.reservedCbForFinishers)
    ) {
      const discardIdx = pickBestHandDiscardIndex(botField.hand, botField, opponentField);
      if (discardIdx !== -1 && handKeepValueScore(botField.hand[discardIdx], botField, opponentField, false) < 550) {
        return { type: 'TACHYON_MEDICINE_ACT', handDiscardIndex: discardIdx };
      }
    }

    // 4. Tachyon Sugar ACT
    const hasPocketOrCafeDrop = botField.drop.some(
      (c) => c.name.includes('พ็อกเก็จ') || c.name.includes('คาเฟ่') || c.name.includes('Pocket') || c.name.includes('Cafe')
    );
    const sugarIdx = botField.orderZone.findIndex((c) => c.id === 'order-tachyon-sugar' || c.name.includes('ตาล'));
    if (sugarIdx !== -1 && nonCrestOrderCount >= 4 && hasPocketOrCafeDrop) {
      return { type: 'TACHYON_SUGAR_PROMPT', orderIndex: sugarIdx };
    }

    // 5. Max Speed Order ACT (don't starve Agnes/Tachyon Soul needs when soul is bare)
    if (
      botField.orderZone.some((c) => c.id === 'order-max-speed-limit') &&
      !(botField.usedMaxSpeedOrderIds || []).includes('order-max-speed-limit') &&
      botField.soul.length >= 2
    ) {
      return { type: 'MAX_SPEED_ORDER_PROMPT', orderCardId: 'order-max-speed-limit' };
    }

    // 6. Arima Kinen ACT
    const fieldOrdersCount = botField.orderZone.filter((c) => c.race === 'สนาม' || c.id.includes('sho') || c.id.includes('arima')).length;
    if (
      botField.orderZone.some((c) => c.id === 'order-arima-kinen') &&
      !(botField.usedArimaKinenOrderIds || []).includes('order-arima-kinen') &&
      fieldOrdersCount >= 3 &&
      botField.damage.some((d) => d.isFaceUp)
    ) {
      return { type: 'ARIMA_KINEN_PROMPT', orderCardId: 'order-arima-kinen' };
    }

    // 7. Help Me Cafe ACT (only when Bot actually needs attackers or matching boosters)
    const openRcsCount = allRcZones.filter((z) => !botField.rearguards[z as keyof typeof botField.rearguards]).length;
    const cafeDropCount = botField.drop.filter((c) => c.cardType === 'NORMAL_UNIT' && c.grade <= vgGrade).length;
    if (
      botField.orderZone.some((c) => c.id === 'order-help-me-cafe' || c.name.includes('มาช่วยฉันหน่อยสิ คาเฟ่')) &&
      cafeDropCount >= 2 &&
      openRcsCount > 0 &&
      (currentFrontRcs < 2 || currentOccupiedRcs < 4)
    ) {
      return { type: 'HELP_ME_CAFE_ACT_PROMPT', orderCardId: 'order-help-me-cafe' };
    }

    // 7.5 Valstrax Divine Skill / Wrath ACT / Ruined Pinnacle ACT in Main Phase
    const isUnitDropCard = (c: Card) => !c.cardType.includes('ORDER') && c.cardType !== 'CREST' && c.cardType !== 'G_UNIT';
    if (
      botField.vanguard &&
      isBaseG3Valstrax(botField.vanguard.card) &&
      !botField.divineSkillUsedThisGame &&
      botField.damage.length >= 4 &&
      (botField.deck.some((c) => isWrathValstrax(c)) || botField.drop.some((c) => isWrathValstrax(c)))
    ) {
      return { type: 'VALSTRAX_DIVINE_SKILL_PROMPT', instant: true };
    }

    if (
      botField.vanguard &&
      isWrathValstrax(botField.vanguard.card) &&
      !botField.valstraxWrathActUsedThisTurn &&
      canPayCbWithDiscount(botField, 1, 'VANGUARD') &&
      botField.soul.length >= 1 &&
      (botField.soul.length >= 6 || botField.rearguards.RC_BACK_CENTER === null || currentFrontRcs < 2) &&
      (botField.deck.some((c) => isEpiothOrLudrothName(c)) || botField.drop.some((c) => isEpiothOrLudrothName(c)))
    ) {
      const sampleCard =
        botField.drop.find((c) => isEpiothOrLudrothName(c)) || botField.deck.find((c) => isEpiothOrLudrothName(c));
      if (sampleCard && pickSmartBotCallZone(botField, sampleCard, false, { preferBackRow: true, onlyOverwriteIfNeededOrUpgrade: true })) {
        return { type: 'VALSTRAX_WRATH_ACT_PROMPT' };
      }
    }

    if (
      botField.vanguard &&
      isValstraxName(botField.vanguard.card) &&
      !botField.ruinedPinnacleG3UsedThisTurn &&
      botField.orderZone.some((c) => isRuinedPinnacleG3(c)) &&
      botField.soul.length >= 2 &&
      (!isWrathValstrax(botField.vanguard.card) || botField.soul.length - 2 >= 4 || currentOccupiedRcs <= 2)
    ) {
      const sampleG3Unit = botField.drop.find((c) => isUnitDropCard(c) && c.grade <= 1);
      if (sampleG3Unit && pickSmartBotCallZone(botField, sampleG3Unit, false, { preferBackRow: shouldPreferBackRowForCard(sampleG3Unit), onlyOverwriteIfNeededOrUpgrade: true })) {
        return { type: 'RUINED_PINNACLE_ACT_PROMPT', variant: 'G3' };
      }
    }

    if (
      botField.vanguard &&
      isValstraxName(botField.vanguard.card) &&
      !botField.ruinedPinnacleG2UsedThisTurn &&
      botField.orderZone.some((c) => isRuinedPinnacleG2(c)) &&
      canPayCbWithDiscount(botField, 1, 'OTHER') &&
      canSpendMainCb(1, profile.reservedCbForFinishers) &&
      currentFrontRcs < 2
    ) {
      const sampleG2Unit = botField.drop.find((c) => isUnitDropCard(c) && c.grade >= 2);
      if (sampleG2Unit && pickSmartBotCallZone(botField, sampleG2Unit, false, { preferBackRow: false, onlyOverwriteIfNeededOrUpgrade: true })) {
        return { type: 'RUINED_PINNACLE_ACT_PROMPT', variant: 'G2' };
      }
    }

    // 7.6 Dark States ACT skills in Main Phase (never sacrifice Persona Ride Astroea from hand unnecessarily!)
    const hasOppDangerTarget = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).some(
      (z) => {
        const u = opponentField.rearguards[z as keyof typeof opponentField.rearguards];
        return Boolean(u && !isProtectedFromOpponentChoice(opponentField, z) && scoreOpponentRearguardThreat(u, z, opponentField) >= 75);
      }
    );
    const hasAstroeaInDropOrSoul = Boolean(
      botField.vanguard &&
        (botField.drop.some((c) => isAstroeaName(c) && c.name !== botField.vanguard!.card.name) ||
          botField.soul.some((c) => isAstroeaName(c) && c.name !== botField.vanguard!.card.name))
    );
    const astroeaInHandCount = botField.vanguard
      ? botField.hand.filter((c) => isAstroeaName(c) && c.name !== botField.vanguard!.card.name).length
      : 0;
    if (
      botField.vanguard &&
      isBicoMasquesCard(botField.vanguard.card) &&
      !botField.bicoMasquesActUsedThisTurn &&
      (hasAstroeaInDropOrSoul || (astroeaInHandCount >= 2 && hasOppDangerTarget) || (astroeaInHandCount >= 1 && profile.isLethalPushWindow))
    ) {
      return { type: 'DS_ACT_PROMPT', kind: 'BICO_MASQUES_ACT', zone: 'VC' };
    }

    const schwartZone = allRcZones.find((z) => {
      const u = botField.rearguards[z as keyof typeof botField.rearguards];
      return u && (u.card.id.startsWith('ds-astroea-g1') || u.card.name.includes('ชวาร์ต=สปาร์ด้า'));
    });
    const soulTriggersCount = botField.soul.filter((c) => isTriggerCard(c)).length;
    if (
      schwartZone &&
      !botField.schwartSpardaActUsedThisTurn &&
      (opponentField.vanguard?.card.grade || 0) >= 3 &&
      soulTriggersCount >= 1 &&
      (botField.soul.length - 1 >= profile.reservedSoulForFinishers || !hasCriticalInBindZone(botField))
    ) {
      return { type: 'DS_ACT_PROMPT', kind: 'SCHWART_SPARDA_ACT', zone: schwartZone };
    }

    const cleanSweepZone = allRcZones.find((z) => {
      const u = botField.rearguards[z as keyof typeof botField.rearguards];
      return u && (u.card.id.startsWith('ds-clean-sweep') || u.card.name.includes('คลีนสวีป'));
    });
    if (
      cleanSweepZone &&
      !botField.cleanSweepActUsedThisTurn &&
      Boolean(botField.personaRideUsedThisTurn) &&
      canPayCbWithDiscount(botField, 1, 'OTHER') &&
      canSpendMainCb(1, profile.reservedCbForFinishers) &&
      hasOppDangerTarget
    ) {
      return { type: 'DS_ACT_PROMPT', kind: 'CLEAN_SWEEP_ACT', zone: cleanSweepZone };
    }

    const sheridderZone = (['RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).find(
      (z) => {
        const u = botField.rearguards[z as keyof typeof botField.rearguards];
        return u && (u.card.id.startsWith('ds-demon-sheridder') || u.card.name.includes('เดม่อน•เชริเดอร์'));
      }
    );
    const sheridderOpenSameCol =
      sheridderZone &&
      getSameColumnRcZones(sheridderZone).some(
        (z) => !botField.rearguards[z as keyof typeof botField.rearguards]
      );
    const sheridderSoulCandidate = botField.soul.find(
      (c) =>
        !c.cardType.includes('ORDER') &&
        c.cardType !== 'CREST' &&
        c.cardType !== 'G_UNIT' &&
        c.cardType !== 'MARKER' &&
        c.grade <= 1
    );
    if (
      sheridderZone &&
      !botField.demonSheridderActUsedThisTurn &&
      vgGrade >= 3 &&
      botField.soul.length >= Math.max(3, profile.reservedSoulForFinishers + 1) &&
      sheridderOpenSameCol &&
      sheridderSoulCandidate
    ) {
      return { type: 'DS_ACT_PROMPT', kind: 'DEMON_SHERIDDER_ACT', zone: sheridderZone };
    }

    const turanZone = allRcZones.find((z) => {
      const u = botField.rearguards[z as keyof typeof botField.rearguards];
      return u && (u.card.id.startsWith('ds-astroea-g2') || u.card.name.includes('ทูรัน=ไดน่า'));
    });
    if (
      turanZone &&
      !botField.turanDynaActUsedThisTurn &&
      Boolean(botField.vanguard && isAlmajestarName(botField.vanguard.card)) &&
      canPayCbWithDiscount(botField, 1, 'OTHER') &&
      canSpendMainCb(1, profile.reservedCbForFinishers) &&
      botField.drop.filter((c) => isTriggerCard(c)).length >= 2
    ) {
      return { type: 'DS_ACT_PROMPT', kind: 'TURAN_DYNA_ACT', zone: turanZone };
    }

    // 7.7 Stoicheia ACT skills in Main Phase
    if (
      botField.vanguard &&
      isLianornG3Card(botField.vanguard.card) &&
      !botField.lianornG3ActUsedThisTurn &&
      canPayCbWithDiscount(botField, 1, 'VANGUARD') &&
      canSpendMainCb(1, profile.reservedCbForFinishers)
    ) {
      return { type: 'STO_ACT_PROMPT', kind: 'LIANORN_G3_ACT', zone: 'VC' };
    }

    const hasOtherLianornInDropOrSoul = Boolean(
      botField.vanguard &&
        (botField.drop.some((c) => isLianornName(c) && c.name !== botField.vanguard!.card.name) ||
          botField.soul.some((c) => isLianornName(c) && c.name !== botField.vanguard!.card.name))
    );
    const otherLianornInHand = botField.vanguard
      ? botField.hand.filter((c) => isLianornName(c) && c.name !== botField.vanguard!.card.name).length
      : 0;
    if (
      botField.vanguard &&
      isLianornMasquesCard(botField.vanguard.card) &&
      !botField.lianornMasquesActUsedThisTurn &&
      (hasOtherLianornInDropOrSoul || (otherLianornInHand >= 1 && (hasOppDangerTarget || profile.isLethalPushWindow)))
    ) {
      return { type: 'STO_ACT_PROMPT', kind: 'LIANORN_MASQUES_ACT', zone: 'VC' };
    }

    const horuhoruZone = allRcZones.find((z) => {
      const u = botField.rearguards[z as keyof typeof botField.rearguards];
      return Boolean(u && !u.isRested && (u.card.id.startsWith('sto-horuhoru-mushroom') || u.card.name.includes('โฮรุโฮรุ')));
    });
    if (horuhoruZone && getAvailablePlantTokens(botField).length > 0) {
      return { type: 'STO_ACT_PROMPT', kind: 'HORUHORU_ACT', zone: horuhoruZone };
    }

    // 8. Maha Nirvana ACT [VC] 1/Turn
    const isMahaNirvana = botField.vanguard && (botField.vanguard.card.id === 'de-012' || botField.vanguard.card.name.includes('มหาเนอร์วานา'));
    if (isMahaNirvana && !botField.mahaNirvanaActUsedThisTurn && botField.damage.some((d) => d.isFaceUp)) {
      const g0DropIdx = botField.drop.findIndex((c) => c.grade === 0);
      const soulNirvanaIdx = botField.soul.findIndex((c) => c.name.includes('เนอร์วานา') || c.name.includes('Nirvana'));
      const handNirvanaIdx = botField.hand.findIndex((c) => c.name.includes('เนอร์วานา') || c.name.includes('Nirvana'));

      if (g0DropIdx !== -1 && (soulNirvanaIdx !== -1 || handNirvanaIdx !== -1)) {
        const trickstarG0Idx = botField.drop.findIndex((c) => c.grade === 0 && (c.id === 'de-005' || c.name.includes('ทริคสตาร์') || c.name.includes('ทริกสตาร์')));
        const chosenDropG0 = trickstarG0Idx !== -1 ? trickstarG0Idx : g0DropIdx;
        const g0Card = botField.drop[chosenDropG0];
        const targetZone =
          pickSmartBotCallZone(botField, g0Card, false, {
            preferBackRow: shouldPreferBackRowForCard(g0Card),
            onlyOverwriteIfNeededOrUpgrade: true,
          }) || 'RC_BACK_CENTER';

        return {
          type: 'MAHA_NIRVANA_ACT',
          fromSoul: soulNirvanaIdx !== -1,
          soulIndex: soulNirvanaIdx !== -1 ? soulNirvanaIdx : undefined,
          handIndex: soulNirvanaIdx === -1 ? handNirvanaIdx : undefined,
          dropG0Index: chosenDropG0,
          targetZone,
        };
      }
    }

    // 9. G3 Nirvana ACT [VC] 1/Turn (only discard if we need Trickstar/G0 or have surplus cards)
    const isG3Nirvana = !isMahaNirvana && botField.vanguard && (botField.vanguard.card.name.includes('เนอร์วานา') || botField.vanguard.card.name.includes('Nirvana'));
    const hasOdWaiterInHand = botField.hand.some((c) => c.canOverDress && c.grade <= vgGrade);
    if (
      isG3Nirvana &&
      !botField.nirvanaActUsedThisTurn &&
      botField.hand.length > profile.minCardsToReserveInHand &&
      (currentFrontRcs < 2 || hasOdWaiterInHand)
    ) {
      const g0DropIdx = botField.drop.findIndex((c) => c.grade === 0);
      if (g0DropIdx !== -1) {
        const trickstarG0Idx = botField.drop.findIndex((c) => c.grade === 0 && (c.id === 'de-005' || c.name.includes('ทริคสตาร์') || c.name.includes('ทริกสตาร์')));
        const chosenDropG0 = trickstarG0Idx !== -1 ? trickstarG0Idx : g0DropIdx;
        const g0Card = botField.drop[chosenDropG0];
        const targetZone = pickSmartBotCallZone(botField, g0Card, false, {
          preferBackRow: shouldPreferBackRowForCard(g0Card),
          onlyOverwriteIfNeededOrUpgrade: true,
        });
        if (targetZone) {
          const discardIdx = pickBestHandDiscardIndex(botField.hand, botField, opponentField);
          if (discardIdx !== -1 && handKeepValueScore(botField.hand[discardIdx], botField, opponentField, false) < 650) {
            return {
              type: 'NIRVANA_ACT',
              discardHandIndex: discardIdx,
              dropIndex: chosenDropG0,
              targetZone,
            };
          }
        }
      }
    }

    // 10. OverDress Calls (prioritize Front Row lanes for attackers)
    const expectorHandIdx = botField.hand.findIndex((c) => c.id === 'de-008' || c.name.includes('เอ็กซ์เปคเตอร์'));
    const overDressedZone = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).find((z) => {
      const u = botField.rearguards[z as keyof typeof botField.rearguards];
      return u && u.isOverDressed;
    });
    if (expectorHandIdx !== -1 && overDressedZone && vgGrade >= 3) {
      return { type: 'OVERDRESS_CALL', handIndex: expectorHandIdx, targetZone: overDressedZone };
    }

    const valienteHandIdx = botField.hand.findIndex((c) => c.id === 'de-007' || c.name.includes('วาริเอนเต้'));
    const trickstarZone = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).find((z) => {
      const u = botField.rearguards[z as keyof typeof botField.rearguards];
      return u && (u.card.name === 'ทริคสตาร์' || u.card.name === 'ทริกสตาร์' || u.card.name === 'Trickstar' || u.card.id === 'de-005');
    });
    if (valienteHandIdx !== -1 && (trickstarZone || overDressedZone) && vgGrade >= 3) {
      return { type: 'OVERDRESS_CALL', handIndex: valienteHandIdx, targetZone: trickstarZone || overDressedZone! };
    }

    const esperarHandIdx = botField.hand.findIndex((c) => c.id === 'de-013' || c.name.includes('เอสเพรัลอีเดีย'));
    if (trickstarZone && esperarHandIdx !== -1) {
      return { type: 'OVERDRESS_CALL', handIndex: esperarHandIdx, targetZone: trickstarZone };
    }

    const otherOdHandIdx = botField.hand.findIndex((c) => c.canOverDress && c.id !== 'de-008' && c.grade <= vgGrade);
    if (trickstarZone && otherOdHandIdx !== -1) {
      return { type: 'OVERDRESS_CALL', handIndex: otherOdHandIdx, targetZone: trickstarZone };
    }

    // 11. Archetype-Paced, Shield-Conserving & Combo-Aware Rear-guard Calling ("ไม่ถมบอร์ดมั่ว & รู้จักเก็บการ์ดกันตาย")
    if (hardCyber && vgGrade === 1 && state.firstPlayerId !== botPlayerId) {
      return { type: 'ADVANCE_PHASE' };
    }
    if (hardCyber && isHeoswarogCard(botField.vanguard?.card) && !botField.rearguards.RC_FRONT_RIGHT) {
      const twinHandIdx = botField.hand.findIndex(isCyberTwinCard);
      if (twinHandIdx !== -1) {
        return { type: 'CALL_REARGUARD', handIndex: twinHandIdx, targetZone: 'RC_FRONT_RIGHT' };
      }
      const megafleetHandIdx = botField.hand.findIndex(isMegafleetCard);
      if (megafleetHandIdx !== -1) {
        return { type: 'CALL_REARGUARD', handIndex: megafleetHandIdx, targetZone: 'RC_FRONT_RIGHT' };
      }
    }
    const isT1FirstPlayer = state.currentTurn === 1 && state.firstPlayerId === botPlayerId;
    const emptyFrontZone = isHard
      ? (!botField.rearguards.RC_FRONT_LEFT && botField.rearguards.RC_BACK_LEFT
          ? 'RC_FRONT_LEFT'
          : !botField.rearguards.RC_FRONT_RIGHT && botField.rearguards.RC_BACK_RIGHT
            ? 'RC_FRONT_RIGHT'
            : !botField.rearguards.RC_FRONT_LEFT
              ? 'RC_FRONT_LEFT'
              : !botField.rearguards.RC_FRONT_RIGHT
                ? 'RC_FRONT_RIGHT'
                : null) as UnitZone | null
      : (!botField.rearguards.RC_FRONT_LEFT ? 'RC_FRONT_LEFT' : !botField.rearguards.RC_FRONT_RIGHT ? 'RC_FRONT_RIGHT' : null) as UnitZone | null;

    // Back-row discipline: prioritize VC booster first, then behind EXISTING front attackers (avoid dead boosters behind empty lanes!)
    const canPairLeftBack = Boolean(botField.rearguards.RC_FRONT_LEFT);
    const canPairRightBack = Boolean(botField.rearguards.RC_FRONT_RIGHT);
    const emptyBackZone = (
      !botField.rearguards.RC_BACK_CENTER && botField.vanguard
        ? 'RC_BACK_CENTER'
        : !botField.rearguards.RC_BACK_LEFT && canPairLeftBack
          ? 'RC_BACK_LEFT'
          : !botField.rearguards.RC_BACK_RIGHT && canPairRightBack
            ? 'RC_BACK_RIGHT'
            : null
    ) as UnitZone | null;

    // Shield & hand reserve guardrails: never dump hand onto RC if defense or scaling ride fodder drops too low
    const handCountAfterCall = botField.hand.length - 1;
    const isEarlyScalingTurn =
      profile.archetype === 'G3_SCALING' &&
      vgGrade <= 2 &&
      !profile.isLethalPushWindow &&
      profile.oppDamage < 3;
    const earlyScalingCapReached = isEarlyScalingTurn && currentOccupiedRcs >= 2 && botField.hand.length <= 6;
    const conserveHandForSurvival =
      !profile.isLethalPushWindow &&
      (handCountAfterCall < profile.minCardsToReserveInHand ||
        (profile.dangerLevel !== 'SAFE' && profile.totalHandShield <= profile.minShieldToReserveInHand));

    const hasSpareHandForCall = (card: Card): boolean => {
      if (profile.isLethalPushWindow) return true;
      const shieldAfter = profile.totalHandShield - estimateCardDefenseShield(card, botField, opponentField);
      if (profile.dangerLevel === 'CRITICAL' && shieldAfter < profile.minShieldToReserveInHand) {
        return false;
      }
      return true;
    };

    const hasDropLiafallOrMaple = botField.drop.some(
      (c) => c.id.startsWith('keter-luard-g2') || c.name === 'แดรกวิซาร์ด, เลียร์•ฟาล' || c.id.startsWith('sto-keter-maple')
    );
    const needsHeartSacrifice =
      hasLuardCrest(botField) &&
      !botField.hasStriddenThisTurn &&
      vgGrade >= 2 &&
      (profile.oppVgGrade >= 2 || vgGrade >= 3) &&
      currentOccupiedRcs === 0 &&
      !hasDropLiafallOrMaple &&
      canPayCbWithDiscount(botField, 1, 'VANGUARD');

    const vgIsDragstriderMain = Boolean(
      botField.vanguard &&
        (botField.vanguard.card.id.startsWith('gunit-dragstrider-luard') ||
          botField.vanguard.card.name === 'แดรกสไตรเดอร์, ลูอาร์ด')
    );
    const needsDragstriderBoard = Boolean(
      vgIsDragstriderMain &&
        getGenerationBreakCount(botField) >= 2 &&
        hasRitual(botField, 7) &&
        botField.hand.some((c) => c.grade === 3 && isLuardName(c)) &&
        (countFieldRitualUnits(botField) < 5 || currentOccupiedRcs < 2)
    );

    const callEvalCache = new Map<number, BotCallReadiness>();
    const getCallReadiness = (card: Card, idx: number): BotCallReadiness => {
      const cached = callEvalCache.get(idx);
      if (cached) return cached;
      const res = evaluateBotUnitCallReadiness(card, botField, opponentField, profile, {
        currentOccupiedRcs,
        currentFrontRcs,
        needsHeartSacrifice,
        needsDragstriderBoard,
        canSpendMainCb1: canSpendMainCb(1, profile.reservedCbForFinishers),
      });
      callEvalCache.set(idx, res);
      return res;
    };

    const callableCandidates = botField.hand
      .map((c, idx) => ({ c, idx, evalRes: getCallReadiness(c, idx) }))
      .filter(({ c, evalRes }) => {
        if (c.cardType !== 'NORMAL_UNIT' || c.triggerType || isSentinelCard(c) || c.grade > vgGrade) return false;
        if (!evalRes.allowCall) return false;
        if (evalRes.role !== 'HEART_SACRIFICE' && evalRes.role !== 'FINISHER_SETUP' && !hasSpareHandForCall(c)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const sDiff =
          scoreBotCalledUnit(b.c, false) + b.evalRes.scoreAdjust - (scoreBotCalledUnit(a.c, false) + a.evalRes.scoreAdjust);
        if (sDiff !== 0) return sDiff;
        if (isHard) {
          return handKeepValueScore(a.c, botField, opponentField, false) - handKeepValueScore(b.c, botField, opponentField, false);
        }
        return b.c.power - a.c.power;
      });

    const frontCapableCandidates = callableCandidates.filter(({ evalRes }) => evalRes.allowFront);

    // Note: Heart Sacrifice or Dragstrider Finisher Setup overrides early-turn scaling restraint!
    const hasMandatorySetupCall = callableCandidates.some(
      ({ evalRes }) => evalRes.role === 'HEART_SACRIFICE' || evalRes.role === 'FINISHER_SETUP'
    );

    if (
      emptyFrontZone &&
      !isT1FirstPlayer &&
      (!conserveHandForSurvival || hasMandatorySetupCall) &&
      (!earlyScalingCapReached || hasMandatorySetupCall) &&
      frontCapableCandidates.length > 0
    ) {
      const attackerFirst =
        frontCapableCandidates.find(({ c, evalRes }) => evalRes.role === 'HEART_SACRIFICE' || evalRes.role === 'FINISHER_SETUP') ||
        frontCapableCandidates.find(({ c }) => !shouldPreferBackRowForCard(c)) ||
        frontCapableCandidates[0];
      return { type: 'CALL_REARGUARD', handIndex: attackerFirst.idx, targetZone: emptyFrontZone };
    }

    // Smart Main Phase Front-Row Over-Call: ONLY overwrite weak Triggers/G0s or huge >=+45 combo upgrades (never wastefully overwrite working units!)
    if (!emptyFrontZone && !isT1FirstPlayer && !conserveHandForSurvival && frontCapableCandidates.length > 0) {
      const topFront = frontCapableCandidates.find(({ c }) => !shouldPreferBackRowForCard(c) && (c.grade >= 2 || c.power >= 10000));
      if (topFront) {
        const upgradeFrontZone = pickSmartBotCallZone(botField, topFront.c, false, {
          preferBackRow: false,
          onlyOverwriteIfNeededOrUpgrade: true,
        });
        if (upgradeFrontZone) {
          const existing = botField.rearguards[upgradeFrontZone as keyof typeof botField.rearguards];
          const existingIsWeakFiller =
            existing &&
            (Boolean(existing.card.triggerType) || (existing.card.grade === 0 && existing.card.power <= 6000));
          const hugeUpgrade =
            existing && scoreBotCalledUnit(topFront.c, false) - scoreBotCalledUnit(existing.card, false) >= 45;
          if (
            existing &&
            existing.card.id !== topFront.c.id &&
            existing.card.name !== topFront.c.name &&
            (existingIsWeakFiller || hugeUpgrade)
          ) {
            return { type: 'CALL_REARGUARD', handIndex: topFront.idx, targetZone: upgradeFrontZone };
          }
        }
      }
    }

    // Back-row calls (allow calling to ANY open back zone during Dragstrider setup or Heart sacrifice even without front unit)
    const fallbackOpenBackZone: UnitZone | null =
      emptyBackZone ||
      (['RC_BACK_CENTER', 'RC_BACK_LEFT', 'RC_BACK_RIGHT'] as UnitZone[]).find(
        (z) => !botField.rearguards[z as keyof typeof botField.rearguards]
      ) ||
      null;

    const boosterCandidates = botField.hand
      .map((c, idx) => ({ c, idx, evalRes: getCallReadiness(c, idx) }))
      .filter(({ c, evalRes }) => {
        if (c.cardType !== 'NORMAL_UNIT' || c.triggerType || isSentinelCard(c) || c.grade > vgGrade) return false;
        if (isT1FirstPlayer && c.id !== 'de-005') return false;
        if (!evalRes.allowCall || !evalRes.allowBack) return false;
        if (evalRes.role !== 'HEART_SACRIFICE' && evalRes.role !== 'FINISHER_SETUP' && !hasSpareHandForCall(c)) {
          return false;
        }
        if (evalRes.role === 'FINISHER_SETUP' || evalRes.role === 'HEART_SACRIFICE') return true;
        if (c.grade <= 1) return true;
        return canUnitBoost(
          { instanceId: 'chk', card: c, zone: fallbackOpenBackZone || 'RC_BACK_CENTER', isRested: false, tempPower: 0, tempCritical: 0 },
          botField.vanguard,
          botField
        );
      })
      .sort((a, b) => {
        const sDiff =
          scoreBotCalledUnit(b.c, false) + b.evalRes.scoreAdjust - (scoreBotCalledUnit(a.c, false) + a.evalRes.scoreAdjust);
        return sDiff !== 0 ? sDiff : b.c.power - a.c.power;
      });

    const chosenBackZone = boosterCandidates.some(
      ({ evalRes }) => evalRes.role === 'HEART_SACRIFICE' || evalRes.role === 'FINISHER_SETUP'
    )
      ? fallbackOpenBackZone
      : emptyBackZone;

    // Back-row calls require a paired front unit (or VC behind RC_BACK_CENTER) unless mandatory setup
    if (
      chosenBackZone &&
      (!conserveHandForSurvival || hasMandatorySetupCall) &&
      (!earlyScalingCapReached || hasMandatorySetupCall) &&
      boosterCandidates.length > 0
    ) {
      return { type: 'CALL_REARGUARD', handIndex: boosterCandidates[0].idx, targetZone: chosenBackZone };
    }

    // Back-row over-call only if existing back unit is a Trigger filler
    if (!emptyBackZone && !conserveHandForSurvival && boosterCandidates.length > 0) {
      const topBooster = boosterCandidates[0];
      const upgradeBackZone = pickSmartBotCallZone(botField, topBooster.c, false, {
        preferBackRow: true,
        onlyOverwriteIfNeededOrUpgrade: true,
      });
      if (upgradeBackZone && !isFrontRowZone(upgradeBackZone)) {
        const existing = botField.rearguards[upgradeBackZone as keyof typeof botField.rearguards];
        if (
          existing &&
          Boolean(existing.card.triggerType) &&
          existing.card.id !== topBooster.c.id &&
          existing.card.name !== topBooster.c.name
        ) {
          return { type: 'CALL_REARGUARD', handIndex: topBooster.idx, targetZone: upgradeBackZone };
        }
      }
    }

    return { type: 'ADVANCE_PHASE' };
  }

  if (state.phase === 'BATTLE') {
    if (state.currentTurn === 1 && state.firstPlayerId === botPlayerId) {
      return { type: 'END_TURN' };
    }

    const oppVgGrade = opponentField.vanguard?.card.grade || 0;
    const oppDmg = opponentField.damage.length;
    const oppVgPow = opponentField.vanguard ? calculateUnitPower(opponentField.vanguard, 'VC', opponentField, false) : 13000;

    const pickRgAttackTarget = (attackerUnit: FieldUnit, attackerPower: number, attackerCrit: number): UnitZone => {
      if (hardCyber) {
        if (attackerPower >= oppVgPow) return 'VC';
        const oppFrontZones: UnitZone[] = ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'].filter((z) =>
          canAttackerTargetZone(attackerUnit, z as UnitZone)
        ) as UnitZone[];
        let bestRgZone: UnitZone | null = null;
        let bestRgScore = -1;
        for (const z of oppFrontZones) {
          const oppRg = opponentField.rearguards[z as keyof typeof opponentField.rearguards];
          if (!oppRg) continue;
          const oppPower = calculateUnitPower(oppRg, z, opponentField, false);
          if (attackerPower >= oppPower) {
            const threat = scoreOpponentRearguardThreat(oppRg, z, opponentField);
            if (threat > bestRgScore) {
              bestRgScore = threat;
              bestRgZone = z;
            }
          }
        }
        return bestRgZone || 'VC';
      }

      // Push VC whenever opponent is at 4+ dmg, attack has >=2 Crit, opponent hand is low, or lethal pressure
      if (oppDmg >= 4 || attackerCrit >= 2 || oppHandInfo.handCount <= 2) return 'VC';
      const oppFrontZones: UnitZone[] = ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'].filter((z) =>
        canAttackerTargetZone(attackerUnit, z as UnitZone)
      ) as UnitZone[];
      let bestZone: UnitZone = 'VC';
      let bestThreatScore = 0;

      for (const z of oppFrontZones) {
        const oppRg = opponentField.rearguards[z as keyof typeof opponentField.rearguards];
        if (!oppRg) continue;
        const oppPower = calculateUnitPower(oppRg, z, opponentField, false);
        const threat = scoreOpponentRearguardThreat(oppRg, z, opponentField);
        const oppHasZeroFaceUpCb = oppDmg <= 2 && !opponentField.damage.some((d) => d.isFaceUp);
        const isHighThreat =
          threat >= 85 ||
          (oppRg.card.grade === 2 && oppDmg <= 3) ||
          (oppHasZeroFaceUpCb && threat >= 65 && attackerPower < oppVgPow + 10000);
        if (isHard) {
          if (attackerPower >= oppPower + 5000 && oppPower >= oppVgPow - 5000 && isHighThreat) {
            if (threat > bestThreatScore) {
              bestThreatScore = threat;
              bestZone = z;
            }
          }
        } else if (
          attackerPower >= oppPower &&
          oppPower >= oppVgPow - 3000 &&
          (threat >= 95 || (oppDmg <= 3 && isHighThreat))
        ) {
          if (threat > bestThreatScore) {
            bestThreatScore = threat;
            bestZone = z;
          }
        }
      }
      return bestZone;
    };

    const getBoostZoneIfUsable = (frontZone: 'VC' | 'RC_FRONT_LEFT' | 'RC_FRONT_RIGHT'): UnitZone | undefined => {
      const bZone: UnitZone =
        frontZone === 'VC' ? 'RC_BACK_CENTER' : frontZone === 'RC_FRONT_LEFT' ? 'RC_BACK_LEFT' : 'RC_BACK_RIGHT';
      const bUnit = botField.rearguards[bZone as keyof typeof botField.rearguards];
      if (bUnit && !bUnit.isRested && canUnitBoost(bUnit, botField.vanguard, botField)) {
        return bZone;
      }
      return undefined;
    };

    const vgIsValstrax = botField.vanguard && isValstraxName(botField.vanguard.card);
    const vgIsDragdriver =
      botField.vanguard &&
      (botField.vanguard.card.id.startsWith('gunit-dragdriver-luard') ||
        botField.vanguard.card.name === 'แดรกไดรเวอร์, ลูอาร์ด') &&
      !botField.dragdriverUsedThisTurn &&
      hasRitual(botField, 3) &&
      canPayCbWithDiscount(botField, 1, 'VANGUARD');
    const isMorfessaReady = (unit: FieldUnit) =>
      (unit.card.id.startsWith('keter-morfessa') || unit.card.name === 'แดรกวิซาร์ด, โมลเฟสซ่า') &&
      hasRitual(botField, 3) &&
      hasLuardCrest(botField);

    const getCyberRgOnAttackBonus = (unit: FieldUnit): number => {
      if (
        isCyberTwinCard(unit.card) &&
        getGenerationBreakCount(botField) >= 1 &&
        (botField.bindZone?.length || 0) >= 2
      ) {
        return 5000;
      }
      if (
        isMegafleetCard(unit.card) &&
        getGenerationBreakCount(botField) >= 1 &&
        hasCyberEndCrest(botField) &&
        !unit.megafleetUsedThisTurn &&
        canPayCbWithDiscount(botField, 1, 'OTHER') &&
        botField.drop.some((c) => (c.cardType === 'NORMAL_UNIT' || c.cardType === 'TRIGGER_UNIT') && hasCyberDragonClanOrName(c))
      ) {
        return Math.floor(((botField.bindZone?.length || 0) + 1) / 2) * 5000;
      }
      return 0;
    };

    const standingFrontZonesNow = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as const).filter(
      (z) => botField.rearguards[z] && !botField.rearguards[z]!.isRested
    );
    const shouldRestOneFrontForDragdriver = Boolean(vgIsDragdriver && standingFrontZonesNow.length === 2);

    const tryAttackLeft = (): GameAction | null => {
      if (botField.rearguards.RC_FRONT_LEFT && !botField.rearguards.RC_FRONT_LEFT.isRested) {
        const unit = botField.rearguards.RC_FRONT_LEFT;
        const boostZone = getBoostZoneIfUsable('RC_FRONT_LEFT');
        const booster = boostZone ? botField.rearguards[boostZone as keyof typeof botField.rearguards] : null;
        const onAtkBonus = (isMorfessaReady(unit) ? 5000 : 0) + getCyberRgOnAttackBonus(unit);
        const totalPow =
          calculateUnitPower(unit, 'RC_FRONT_LEFT', botField, true) +
          (booster && boostZone ? calculateUnitPower(booster, boostZone, botField, true) : 0) +
          onAtkBonus;
        const unitCrit = unit.card.critical + unit.tempCritical;
        const isExpector = unit.isOverDressed && (unit.card.id === 'de-008' || unit.card.name.includes('เอ็กซ์เปคเตอร์'));
        const payExpectaCb1 = isExpector && oppVgGrade >= 3 && botField.damage.some((d) => d.isFaceUp);
        const targetZone = isMorfessaReady(unit) ? 'VC' : pickRgAttackTarget(unit, totalPow, unitCrit);
        if (targetZone === 'VC' && totalPow < oppVgPow && !isExpector && !shouldRestOneFrontForDragdriver) {
          return null;
        }
        return {
          type: 'START_ATTACK',
          attackerZone: 'RC_FRONT_LEFT',
          targetZone,
          boostZone,
          payExpectaCb1,
        };
      }
      return null;
    };

    const tryAttackVc = (): GameAction | null => {
      if (botField.vanguard && !botField.vanguard.isRested) {
        const isVivaceUnisonReady = Boolean(
          isLianornVivaceCard(botField.vanguard.card) &&
            isUnitInUnisonDress(botField.vanguard) &&
            !botField.vivaceAttackUsedThisTurn
        );
        const boostZone = isVivaceUnisonReady ? undefined : getBoostZoneIfUsable('VC');
        const isNirvana =
          !botField.vanguard.card.name.includes('มหาเนอร์วานา') &&
          (botField.vanguard.card.name.includes('เนอร์วานา') || botField.vanguard.card.name.includes('Nirvana'));
        const payNirvanaCb1 = isNirvana && botField.damage.some((d) => d.isFaceUp);
        return {
          type: 'START_ATTACK',
          attackerZone: 'VC',
          targetZone: 'VC',
          boostZone,
          payNirvanaCb1,
        };
      }
      return null;
    };

    const tryAttackRight = (): GameAction | null => {
      if (botField.rearguards.RC_FRONT_RIGHT && !botField.rearguards.RC_FRONT_RIGHT.isRested) {
        const unit = botField.rearguards.RC_FRONT_RIGHT;
        const boostZone = getBoostZoneIfUsable('RC_FRONT_RIGHT');
        const booster = boostZone ? botField.rearguards[boostZone as keyof typeof botField.rearguards] : null;
        const onAtkBonus = (isMorfessaReady(unit) ? 5000 : 0) + getCyberRgOnAttackBonus(unit);
        const totalPow =
          calculateUnitPower(unit, 'RC_FRONT_RIGHT', botField, true) +
          (booster && boostZone ? calculateUnitPower(booster, boostZone, botField, true) : 0) +
          onAtkBonus;
        const unitCrit = unit.card.critical + unit.tempCritical;
        const isExpector = unit.isOverDressed && (unit.card.id === 'de-008' || unit.card.name.includes('เอ็กซ์เปคเตอร์'));
        const payExpectaCb1 = isExpector && oppVgGrade >= 3 && botField.damage.some((d) => d.isFaceUp);
        const targetZone = isMorfessaReady(unit) ? 'VC' : pickRgAttackTarget(unit, totalPow, unitCrit);
        if (targetZone === 'VC' && totalPow < oppVgPow && !isExpector && !shouldRestOneFrontForDragdriver) {
          return null;
        }
        return {
          type: 'START_ATTACK',
          attackerZone: 'RC_FRONT_RIGHT',
          targetZone,
          boostZone,
          payExpectaCb1,
        };
      }
      return null;
    };

    const hasEsperarideaOnField = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).some((z) => {
      const u = botField.rearguards[z as keyof typeof botField.rearguards];
      return u && (u.card.id === 'de-013' || u.card.name.includes('เอสเพรัล'));
    });

    // Tactical lane calculation (including +10,000 defensive trigger buffer & on-attack bonuses)
    const lanePower = (z: 'RC_FRONT_LEFT' | 'RC_FRONT_RIGHT') => {
      const u = botField.rearguards[z];
      if (!u || u.isRested) return 0;
      const bZone = getBoostZoneIfUsable(z);
      const b = bZone ? botField.rearguards[bZone as keyof typeof botField.rearguards] : null;
      const onAtkBonus = (isMorfessaReady(u) ? 5000 : 0) + getCyberRgOnAttackBonus(u);
      return calculateUnitPower(u, z, botField, true) + (b && bZone ? calculateUnitPower(b, bZone, botField, true) : 0) + onAtkBonus;
    };
    const leftPow = lanePower('RC_FRONT_LEFT');
    const rightPow = lanePower('RC_FRONT_RIGHT');
    const rgOrderByPower = leftPow >= rightPow ? [tryAttackLeft, tryAttackRight] : [tryAttackRight, tryAttackLeft];
    const rgOrderWeakFirst = leftPow <= rightPow ? [tryAttackLeft, tryAttackRight] : [tryAttackRight, tryAttackLeft];
    const hasUnderpoweredStandingRg =
      (botField.rearguards.RC_FRONT_LEFT && !botField.rearguards.RC_FRONT_LEFT.isRested && leftPow < oppVgPow + 10000) ||
      (botField.rearguards.RC_FRONT_RIGHT && !botField.rearguards.RC_FRONT_RIGHT.isRested && rightPow < oppVgPow + 10000);
    const hasMorfessaMultiAttack =
      getFaceUpGZoneCount(botField) >= 2 &&
      canPayCbWithDiscount(botField, 1, 'OTHER') &&
      (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).some((z) => {
        const u = botField.rearguards[z as keyof typeof botField.rearguards];
        return u && !u.isRested && isMorfessaReady(u);
      });

    // When Dragdriver VG is ready to attack and both front RCs are standing, swing with 1 non-Morfessa front RG first so Dragdriver can over-call a brand-new attacker over it!
    const dragdriverFirstRg = (() => {
      if (!shouldRestOneFrontForDragdriver) return null;
      const nonMorfessa = standingFrontZonesNow.filter((z) => !isMorfessaReady(botField.rearguards[z]!));
      if (nonMorfessa.length >= 2) return leftPow <= rightPow ? tryAttackLeft : tryAttackRight;
      if (nonMorfessa.length === 1) return nonMorfessa[0] === 'RC_FRONT_LEFT' ? tryAttackLeft : tryAttackRight;
      return leftPow <= rightPow ? tryAttackLeft : tryAttackRight;
    })();

    // Dragstrider, Luard: Retire 2 RGs (preferring Back Row & already-Rested units) + Discard 1 G3 Luard -> +1 Drive & Block G1+ Hand Guard.
    // Swing weakest standing Front RG(s) BEFORE Dragstrider ONLY if back-row/rested RGs < 2 (so no un-swung Front RG gets wasted!),
    // otherwise swing Dragstrider VC FIRST so standing Front RGs catch Quad Drive Triggers!
    const vgIsDragstriderSkillReady = Boolean(
      botField.vanguard &&
        !botField.vanguard.isRested &&
        (botField.vanguard.card.id.startsWith('gunit-dragdriver-luard') ? false :
          botField.vanguard.card.id.startsWith('gunit-dragstrider-luard') ||
          botField.vanguard.card.name === 'แดรกสไตรเดอร์, ลูอาร์ด') &&
        !botField.dragstriderUsedThisTurn &&
        getGenerationBreakCount(botField) >= 2 &&
        hasRitual(botField, 7) &&
        countFieldRitualUnits(botField) >= 5 &&
        Object.values(botField.rearguards).filter(Boolean).length >= 2 &&
        botField.hand.some((c) => c.grade === 3 && isLuardName(c))
    );
    const nonStandingFrontRetireCapacity = (['RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[])
      .filter((z) => {
        const u = botField.rearguards[z as keyof typeof botField.rearguards];
        return Boolean(u && (!isFrontRowZone(z) || u.isRested));
      }).length;
    const mustSwingFrontBeforeDragstrider =
      vgIsDragstriderSkillReady && nonStandingFrontRetireCapacity < 2 && standingFrontZonesNow.length > 0;

    const vgIsBicoMasques =
      botField.vanguard &&
      isBicoMasquesCard(botField.vanguard.card) &&
      botField.damage.some((d) => d.isFaceUp) &&
      botField.soul.length >= 3;

    const standingBackBoosterCount = (['RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).filter((bz) => {
      const bu = botField.rearguards[bz as keyof typeof botField.rearguards];
      return Boolean(bu && !bu.isRested && canUnitBoost(bu, botField.vanguard, botField));
    }).length;
    const vgIsLianornVivaceUnisonReady = Boolean(
      botField.vanguard &&
        !botField.vanguard.isRested &&
        isLianornVivaceCard(botField.vanguard.card) &&
        isUnitInUnisonDress(botField.vanguard) &&
        !botField.vivaceAttackUsedThisTurn
    );
    const vgIsLianornMultiBoostFirst = Boolean(
      botField.vanguard &&
        !botField.vanguard.isRested &&
        standingBackBoosterCount >= 3 &&
        ((isLianornG3Card(botField.vanguard.card) && botField.soul.length >= 1 && botField.hand.length >= 1) ||
          isLianornMasquesCard(botField.vanguard.card))
    );

    const vgIsHeoswarogPendingCombo = Boolean(
      hardCyber &&
        botField.vanguard &&
        !botField.vanguard.isRested &&
        isHeoswarogCard(botField.vanguard.card) &&
        !botField.heoswarogAttackUsedThisTurn
    );

    const attackOrder =
      vgIsHeoswarogPendingCombo
        ? [tryAttackLeft, tryAttackVc, ...rgOrderWeakFirst]
        : hardCyber && botField.heoswarogAttackUsedThisTurn
          ? [...rgOrderWeakFirst, tryAttackVc]
          : vgIsLianornVivaceUnisonReady
            ? [...rgOrderByPower, tryAttackVc]
            : vgIsLianornMultiBoostFirst
              ? [tryAttackVc, ...rgOrderByPower]
              : vgIsValstrax || hasEsperarideaOnField || vgIsBicoMasques
                ? [...rgOrderByPower, tryAttackVc]
                : mustSwingFrontBeforeDragstrider
                  ? [...rgOrderWeakFirst, tryAttackVc]
                  : vgIsDragstriderSkillReady
                    ? [tryAttackVc, ...rgOrderByPower]
                    : vgIsDragdriver && shouldRestOneFrontForDragdriver && dragdriverFirstRg
                      ? [dragdriverFirstRg, tryAttackVc, ...rgOrderByPower]
                      : vgIsDragdriver && (!botField.rearguards.RC_FRONT_LEFT || !botField.rearguards.RC_FRONT_RIGHT)
                        ? [tryAttackVc, ...rgOrderByPower]
                        : hasMorfessaMultiAttack && oppDmg < 5
                          ? [tryAttackVc, ...rgOrderByPower]
                          : isHard
                            ? oppDmg >= 5 && oppHandInfo.handCount <= 3
                              ? [...rgOrderWeakFirst, tryAttackVc]
                              : hasUnderpoweredStandingRg || deckStats.critOrFrontRatio >= 0.14
                                ? [tryAttackVc, ...rgOrderByPower]
                                : [...rgOrderByPower, tryAttackVc]
                            : hasUnderpoweredStandingRg && oppDmg < 5
                              ? [tryAttackVc, ...rgOrderByPower]
                              : [...rgOrderByPower, tryAttackVc];

    for (const fn of attackOrder) {
      const atk = fn();
      if (atk) return atk;
    }

    return { type: 'END_TURN' };
  }

  return null;
}

export function isBotCallAction(action: GameAction | null, state?: RoomState): boolean {
  if (!action) return false;

  switch (action.type) {
    case 'CALL_REARGUARD':
    case 'OVERDRESS_CALL':
    case 'HELP_ME_CAFE_ACT_CONFIRM':
    case 'MAHA_NIRVANA_ACT':
    case 'NIRVANA_ACT':
    case 'NACHSTER_CALL_CONFIRM':
      return true;
    case 'RESOLVE_DECK_SEARCH':
      return !action.cancel;
    case 'HEOSWAROG_TOP5_CONFIRM':
      return action.chosenTopIndex !== undefined;
    case 'CYBER_END_ON_STRIDE_CONFIRM':
      return action.dropIndex !== undefined;
    case 'CYBER_SOUL_CALL_CONFIRM':
      return Boolean(action.confirm);
    case 'CYBER_TWIN_CALL_CONFIRM':
      return action.bindIndex !== undefined;
    case 'CYBER_JORMUNGANDR_CONFIRM':
      return action.dropIndex !== undefined;
    case 'CHIMERATECH_RAMPAGE_PLACE_CONFIRM':
      return action.source !== undefined;
    case 'CHIMERATECH_RAMPAGE_ATTACK_CONFIRM':
      return Boolean(action.callChoices && action.callChoices.length > 0);
    case 'ETERNAL_SUN_ORDER_CONFIRM':
      return action.source !== undefined;
    case 'VALSTRAX_G1_SEARCH_CONFIRM':
      return action.deckIndex !== undefined;
    case 'VALSTRAX_G3_PLACE_CONFIRM':
      return action.dropIndex !== undefined;
    case 'VALSTRAX_WRATH_ACT_CONFIRM':
      return action.source !== undefined;
    case 'VELOCIDROME_SOUL_CALL_CONFIRM':
      return action.targetRcZone !== undefined;
    case 'KING_LUDROTH_ATTACK_CONFIRM':
      return action.targetRcZone !== undefined;
    case 'RUINED_PINNACLE_ACT_CONFIRM':
      return action.targetRcZone !== undefined;
    case 'KETER_THESFALT_CONFIRM':
    case 'KETER_CALIBRE_CONFIRM':
    case 'KETER_TOLPAZ_CONFIRM':
      return Boolean(action.confirm || action.targetRcZone);
    case 'KETER_SEMIAS_PLACE_CONFIRM':
      return action.chosenTopIndex !== undefined;
    case 'KETER_LUARD_ON_STRIDE_CONFIRM':
    case 'KETER_LUARD_G2_DROP_CALL_CONFIRM':
    case 'KETER_MAPLE_DROP_CALL_CONFIRM':
      return Boolean(action.confirm);
    case 'KETER_DRAGDRIVER_CONFIRM':
    case 'KETER_MORFESSA_CONFIRM':
      return Boolean(action.confirm && action.chosenDeckIndex !== undefined);
    case 'KETER_PRIMORDIAL_WISDOM_CONFIRM':
      return Boolean(action.chosenHandIndices && action.chosenHandIndices.length > 0);
    case 'DS_SKILL_CONFIRM':
      return Boolean(
        action.targetRcZone ||
          action.targetRcZone2 ||
          action.handIndex !== undefined ||
          action.cleanSweepOppZones?.length ||
          action.targetOppRcZone
      );
    case 'STO_SKILL_CONFIRM':
      return Boolean(
        action.targetRcZone ||
          (action.targetRcZones && action.targetRcZones.length > 0) ||
          action.callOrDiscardMode === 'CALL'
      );
    case 'PLAY_ORDER_FROM_HAND': {
      const botField = state?.players['bot-player'];
      const orderCard = botField?.hand[action.handIndex];
      if (!orderCard) return false;
      return (
        orderCard.id.startsWith('keter-order-primordial-wisdom') ||
        orderCard.name === 'ปฐมปัญญาแห่งการเปิดโลก' ||
        orderCard.id.startsWith('order-forbidoll-surrogate') ||
        orderCard.name.includes('ฟอร์บิดดอล') ||
        orderCard.id.startsWith('bg-order-eternal-sun') ||
        orderCard.name === 'มหาสุริยันประสานดารานิรันดร์' ||
        isMystiarkHabitat(orderCard)
      );
    }
    case 'PERFORM_STRIDE': {
      const botField = state?.players['bot-player'];
      if (!botField?.vanguard) return false;
      return isLuardName(botField.vanguard.card) || hasLuardCrest(botField) || hasCyberEndCrest(botField);
    }
    case 'START_ATTACK': {
      const botField = state?.players['bot-player'];
      if (!botField) return false;
      if (action.attackerZone === 'VC' && botField.vanguard) {
        const isDragdriver =
          (botField.vanguard.card.id.startsWith('gunit-dragdriver-luard') ||
            botField.vanguard.card.name === 'แดรกไดรเวอร์, ลูอาร์ด') &&
          !botField.dragdriverUsedThisTurn &&
          hasRitual(botField, 3) &&
          canPayCbWithDiscount(botField, 1, 'VANGUARD');
        if (isDragdriver) return true;
      }
      if (action.attackerZone !== 'VC') {
        const u = botField.rearguards[action.attackerZone as keyof typeof botField.rearguards];
        if (
          u &&
          (u.card.id.startsWith('keter-morfessa') || u.card.name === 'แดรกวิซาร์ด, โมลเฟสซ่า') &&
          hasRitual(botField, 3) &&
          hasLuardCrest(botField) &&
          getFaceUpGZoneCount(botField) >= 2 &&
          canPayCbWithDiscount(botField, 1, 'OTHER')
        ) {
          return true;
        }
      }
      return false;
    }
    default:
      return false;
  }
}
