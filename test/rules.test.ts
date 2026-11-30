import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateUnitPower,
  createInitialRoom,
  createTestModeRoom,
  applyGameAction,
  pickNormalFirstFaceUpDamageIndices,
} from '../src/utils/gameLogic';
import { getBotAction, isBotCallAction } from '../src/utils/botAi';
import { CARD_DATABASE } from '../src/data/cards';
import { PlayerField, FieldUnit, UnitZone, RoomState, GameAction, ResolvedCostSelection } from '../src/types/game';

function applyWithCost(
  applyGameActionFn: (s: RoomState, pid: string, act: GameAction) => RoomState,
  state: RoomState,
  playerId: string,
  action: GameAction
): RoomState {
  let next = applyGameActionFn(state, playerId, action);
  let guardCount = 0;
  while (next.pendingCostPrompt && next.pendingCostPrompt.playerId === playerId && guardCount < 5) {
    guardCount++;
    const prompt = next.pendingCostPrompt;
    const player = next.players[playerId];
    const selection: ResolvedCostSelection = {};
    for (const step of prompt.steps) {
      if (step.kind === 'CB') {
        selection.cbIndices = player.damage
          .map((d, idx) => ({ d, idx }))
          .filter(({ d }) => d.isFaceUp)
          .slice(0, step.count)
          .map(({ idx }) => idx);
      } else if (step.kind === 'CC') {
        selection.ccIndices = player.damage
          .map((d, idx) => ({ d, idx }))
          .filter(({ d }) => !d.isFaceUp)
          .slice(0, step.count)
          .map(({ idx }) => idx);
      } else if (step.kind === 'HEAL') {
        selection.healIndices = player.damage.slice(0, step.count).map((_, idx) => idx);
      } else if (step.kind === 'SB') {
        const excl = new Set(step.excludeSoulIndices || []);
        const kws = step.requiredNameKeywords;
        selection.sbIndices = player.soul
          .map((c, idx) => ({ c, idx }))
          .filter(({ c, idx }) => {
            if (excl.has(idx)) return false;
            if (kws && kws.length > 0) {
              const low = c.name.toLowerCase();
              return kws.some((k) => low.includes(k.toLowerCase()));
            }
            return true;
          })
          .slice(0, step.count)
          .map(({ idx }) => idx);
      }
    }
    next = applyGameActionFn(next, playerId, { type: 'RESOLVE_COST_PROMPT', selection });
  }
  return next;
}

function resolveSimSkill(state: RoomState, playerId: string, kind: string): RoomState {
  const entry = (state.pendingSimultaneousSkills || []).find(
    (s) => s.playerId === playerId && s.kind === kind
  );
  if (!entry) return state;
  return applyGameAction(state, playerId, { type: 'SELECT_SIMULTANEOUS_SKILL', skillId: entry.id });
}

function createMockPlayer(): PlayerField {
  return {
    id: 'p1',
    name: 'Player 1',
    nation: 'Dragon Empire',
    deck: [],
    rideDeck: [],
    hand: [],
    vanguard: {
      instanceId: 'vg-1',
      card: CARD_DATABASE['de-valstrax-g3'],
      zone: 'VC',
      isRested: false,
      tempPower: 0,
      tempCritical: 0,
    },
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
  };
}

test('Valnout Over Trigger grants RC restand at end of battle; Idosfaro recovers drop + grants +1 Crit', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');
  const room = createInitialRoom('r5', '1234', 'p1', 'Player 1', 'deck-valstrax', 'p2', 'Player 2', 'deck-cyber-dragon');
  room.status = 'PLAYING';
  room.phase = 'BATTLE';
  room.currentTurn = 4;
  room.activePlayerId = 'p1';
  const p1 = room.players['p1'];
  p1.rearguards.RC_FRONT_LEFT = {
    instanceId: 'rg-valnout',
    card: CARD_DATABASE['de-ludroth-king'],
    zone: 'RC_FRONT_LEFT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  room.activeTrigger = {
    triggerCard: CARD_DATABASE['ot-valnout'],
    triggerType: 'OVER',
    isDamageCheck: false,
    recipientPlayerId: 'p1',
  };

  let next = applyGameAction(room, 'p1', {
    type: 'RESOLVE_TRIGGER_TARGET',
    powerZone: 'RC_FRONT_LEFT',
    overTriggerSecondaryZone: 'RC_FRONT_LEFT',
  });
  assert.equal(next.players['p1'].rearguards.RC_FRONT_LEFT?.hasValnoutRestand, true);

  next = applyGameAction(next, 'p1', {
    type: 'START_ATTACK',
    attackerZone: 'RC_FRONT_LEFT',
    targetZone: 'VC',
  });
  assert.equal(next.players['p1'].rearguards.RC_FRONT_LEFT?.isRested, true);
  next.currentAttack!.step = 'DONE';
  next = applyGameAction(next, 'p1', { type: 'END_ATTACK_STEP' });
  assert.equal(next.players['p1'].rearguards.RC_FRONT_LEFT?.isRested, false);
  assert.equal(next.players['p1'].rearguards.RC_FRONT_LEFT?.valnoutUsedThisTurn, true);

  // Now test Idosfaro
  next.players['p1'].drop = [CARD_DATABASE['de-velocidrome']];
  next.activeTrigger = {
    triggerCard: CARD_DATABASE['ot-idosfaro'],
    triggerType: 'OVER',
    isDamageCheck: false,
    recipientPlayerId: 'p1',
  };
  next = applyGameAction(next, 'p1', {
    type: 'RESOLVE_TRIGGER_TARGET',
    powerZone: 'VC',
    overTriggerSecondaryZone: 'RC_FRONT_LEFT',
    overTriggerDropIndex: 0,
  });
  assert.ok(next.players['p1'].hand.some((c) => c.id === 'de-velocidrome'));
  assert.equal(next.players['p1'].rearguards.RC_FRONT_LEFT?.tempCritical, 1);
});

test('Cardinal Draco Enpyro exists with official stats, Brandt Gate nation, and uploaded image path', async () => {
  const { resolveCardImageUrl } = await import('../src/utils/cardImage');
  const enpyro = CARD_DATABASE['bg-tr-enpyro'];
  assert.ok(enpyro);
  assert.equal(enpyro.name, 'คาร์ดินัล•ดราโก้ เอนไพโอ');
  assert.equal(enpyro.grade, 0);
  assert.equal(enpyro.power, 4000);
  assert.equal(enpyro.shield, 15000);
  assert.equal(enpyro.critical, 1);
  assert.equal(enpyro.nation, 'Brandt Gate');
  assert.equal(enpyro.cardType, 'TRIGGER_UNIT');
  assert.equal(enpyro.triggerType, 'FRONT');
  assert.equal(enpyro.image, '/assets/aistudio/D-SS11-SIR24TH-SIR__28Sample_29_b50cb9e5.webp');

  assert.equal(
    resolveCardImageUrl(enpyro.image),
    '/assets/aistudio/D-SS11-SIR24TH-SIR__28Sample_29_b50cb9e5.webp'
  );
  assert.equal(resolveCardImageUrl('เฮออสวาร็อก.jpg'), '/src/assets/images/เฮออสวาร็อก.jpg');
  assert.equal(resolveCardImageUrl(undefined), null);
});

test('DECLARE_GUARD grants Enpyro 20,000 Shield vs Grade 3+ VG and 15,000 Shield vs Grade < 3 VG', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');
  const room = createInitialRoom('r8', '1234', 'p1', 'Player 1', 'deck-valstrax', 'p2', 'Player 2', 'deck-cyber-dragon');
  room.status = 'PLAYING';
  room.phase = 'BATTLE';
  room.activePlayerId = 'p1';

  const enpyro = CARD_DATABASE['bg-tr-enpyro'];
  room.players['p2'].hand = [enpyro];
  room.players['p1'].vanguard = {
    instanceId: 'atk-vg',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  room.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    totalAttackerPower: 13000,
    totalDefenderPower: 10000,
    guardedAmount: 0,
    driveCount: 2,
    remainingDrives: 2,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
  };

  // Against Grade 3 VG -> 15,000 + 5,000 = 20,000 Shield
  const afterG3Guard = applyGameAction(room, 'p2', {
    type: 'DECLARE_GUARD',
    handCardIndices: [0],
  });
  assert.equal(afterG3Guard.currentAttack?.guardedAmount, 20000);
  assert.equal(afterG3Guard.currentAttack?.totalDefenderPower, 30000);

  // Against Grade 2 VG -> base 15,000 Shield only
  room.players['p1'].vanguard!.card = CARD_DATABASE['de-valstrax-g2'];
  const afterG2Guard = applyGameAction(room, 'p2', {
    type: 'DECLARE_GUARD',
    handCardIndices: [0],
  });
  assert.equal(afterG2Guard.currentAttack?.guardedAmount, 15000);
  assert.equal(afterG2Guard.currentAttack?.totalDefenderPower, 25000);
});

test('DeckBuilder 3-column filter and card metadata helpers filter accurately', async () => {
  const {
    filterDeckBuilderCards,
    ALL_FILTER_NATIONS,
    ALL_FILTER_GRADES,
    getCardMaxCopies,
    getCardCategoryThai,
    getCardNationColorMeta,
  } = await import('../src/utils/deckFilter');
  const allCards = Object.values(CARD_DATABASE);

  // Filter: MAIN tab + TRIGGER category + Brandt Gate + Grade 0 -> includes bg-tr-enpyro
  const enpyroFiltered = filterDeckBuilderCards(allCards, {
    tab: 'MAIN',
    category: 'TRIGGER',
    nations: ['Brandt Gate'],
    grades: [0],
    searchQuery: '',
  });
  assert.ok(enpyroFiltered.some((c) => c.id === 'bg-tr-enpyro'));
  assert.equal(enpyroFiltered.every((c) => c.cardType === 'TRIGGER_UNIT' && c.grade === 0), true);

  // Filter: STRIDE tab -> G_UNIT only
  const strideFiltered = filterDeckBuilderCards(allCards, {
    tab: 'STRIDE',
    category: 'ALL',
    nations: ALL_FILTER_NATIONS,
    grades: ALL_FILTER_GRADES,
    searchQuery: '',
  });
  assert.ok(strideFiltered.length >= 2);
  assert.equal(strideFiltered.every((c) => c.cardType === 'G_UNIT'), true);

  // Metadata & max copies checks
  assert.equal(getCardMaxCopies(CARD_DATABASE['bg-tr-enpyro']), 4);
  assert.equal(getCardMaxCopies(CARD_DATABASE['ot-valnout']), 1);
  assert.equal(getCardMaxCopies(CARD_DATABASE['order-elementaria-sanctitude']), 1);
  assert.equal(getCardMaxCopies(CARD_DATABASE['de-ruined-pinnacle-g3']), 1);
  assert.equal(getCardMaxCopies(CARD_DATABASE['de-ruined-pinnacle-g2']), 1);
  assert.equal(getCardCategoryThai(CARD_DATABASE['bg-tr-enpyro']), 'ทริกเกอร์');
  assert.equal(getCardNationColorMeta(CARD_DATABASE['bg-tr-enpyro']).label, 'เทา');

  const valnout = CARD_DATABASE['ot-valnout'];
  assert.equal(valnout.image, '/assets/aistudio/D-SS05-SP01TH-SP__28Sample_29_735cb139.webp');

  const idosfaro = CARD_DATABASE['ot-idosfaro'];
  assert.equal(idosfaro.image, '/assets/aistudio/D-TPR-149TH__28Sample_29_e7c76094.webp');
});

test('Drive Check and Multi-Damage Check reveal cards sequentially into Trigger Zone before resolving targets', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');
  const room = createInitialRoom('r9', '1234', 'p1', 'Player 1', 'deck-valstrax', 'p2', 'Player 2', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'BATTLE';
  room.currentTurn = 4;
  room.activePlayerId = 'p1';

  const p1 = room.players['p1'];
  const p2 = room.players['p2'];
  p1.hand = [];
  p2.hand = [];
  p2.damage = [];
  p1.vanguard = {
    instanceId: 'vg-p1',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  p2.vanguard = {
    instanceId: 'vg-p2',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };

  // Stack P1 deck: [Crit Trigger, Normal Unit]
  const critCard = { ...CARD_DATABASE['de-tr-01'], triggerType: 'CRITICAL' as const };
  const normalCard = { ...CARD_DATABASE['bg-cyber-dragon'], triggerType: undefined };
  p1.deck = [critCard, normalCard];

  // Stack P2 deck: [Draw Trigger, Normal Unit]
  const p2DrawTrig = { ...CARD_DATABASE['de-tr-03'], triggerType: 'DRAW' as const };
  const p2Normal = { ...CARD_DATABASE['de-ludroth-g1'], triggerType: undefined };
  const p2DeckExtra = { ...CARD_DATABASE['de-valstrax-g2'], triggerType: undefined };
  p2.deck = [p2DrawTrig, p2Normal, p2DeckExtra];

  room.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    totalAttackerPower: 23000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    driveCount: 2,
    remainingDrives: 2,
    step: 'DRIVE_STEP',
    isProtectedBySentinel: false,
  };

  // 1. Drive Check #1 -> Critical Trigger enters triggerZone + pendingCheckReveal (not activeTrigger yet!)
  let state = applyGameAction(room, 'p1', { type: 'PERFORM_DRIVE_CHECK' });
  assert.equal(state.players['p1'].triggerZone?.id, critCard.id);
  assert.equal(state.pendingCheckReveal?.isDamageCheck, false);
  assert.equal(state.pendingCheckReveal?.checkIndex, 1);
  assert.equal(state.pendingCheckReveal?.totalChecks, 2);
  assert.equal(state.activeTrigger, null);

  // 2. After 1.5s zoom -> COMPLETE_CHECK_REVEAL opens activeTrigger immediately
  state = applyGameAction(state, 'p1', { type: 'COMPLETE_CHECK_REVEAL', revealId: state.pendingCheckReveal?.id });
  assert.equal(state.pendingCheckReveal, null);
  assert.equal(state.activeTrigger?.triggerType, 'CRITICAL');

  // 3. Resolve Crit onto P1 VC -> now VC has Critical 2!
  state = applyGameAction(state, 'p1', {
    type: 'RESOLVE_TRIGGER_TARGET',
    powerZone: 'VC',
    criticalZone: 'VC',
  });
  assert.equal(state.players['p1'].triggerZone, null);
  assert.equal(state.players['p1'].hand.length, 1);
  assert.equal(state.players['p1'].vanguard?.tempCritical, 1);
  assert.equal(state.currentAttack?.step, 'DRIVE_STEP');

  // 4. Drive Check #2 -> Normal Unit enters triggerZone + pendingCheckReveal
  state = applyGameAction(state, 'p1', { type: 'PERFORM_DRIVE_CHECK' });
  assert.equal(state.players['p1'].triggerZone?.id, normalCard.id);
  assert.equal(state.pendingCheckReveal?.checkIndex, 2);

  // 5. After 1.5s zoom -> Normal Unit moves to hand and step enters DAMAGE_STEP
  state = applyGameAction(state, 'p1', { type: 'COMPLETE_CHECK_REVEAL', revealId: state.pendingCheckReveal?.id });
  assert.equal(state.players['p1'].triggerZone, null);
  assert.equal(state.players['p1'].hand.length, 2);
  assert.equal(state.currentAttack?.step, 'DAMAGE_STEP');

  // 6. Damage Check (2 Critical = 2 sequential checks) -> Check #1 (Draw Trigger)
  state = applyGameAction(state, 'p1', { type: 'PERFORM_DAMAGE_CHECK' });
  assert.equal(state.players['p2'].triggerZone?.id, p2DrawTrig.id);
  assert.equal(state.pendingCheckReveal?.isDamageCheck, true);
  assert.equal(state.pendingCheckReveal?.playerId, 'p2');
  assert.equal(state.pendingCheckReveal?.checkIndex, 1);
  assert.equal(state.pendingCheckReveal?.totalChecks, 2);
  assert.equal(state.currentAttack?.pendingDamageCount, 1);

  // 7. Complete Check #1 zoom -> P2 chooses target in TriggerAnimationModal
  state = applyGameAction(state, 'p2', { type: 'COMPLETE_CHECK_REVEAL', revealId: state.pendingCheckReveal?.id });
  assert.equal(state.activeTrigger?.isDamageCheck, true);
  assert.equal(state.activeTrigger?.recipientPlayerId, 'p2');

  // 8. P2 resolves Damage Draw Trigger onto VC -> draws 1 card (p2Normal), places trigger in damage, auto-reveals Damage Check #2 (p2DeckExtra)!
  state = applyGameAction(state, 'p2', { type: 'RESOLVE_TRIGGER_TARGET', powerZone: 'VC' });
  assert.equal(state.players['p2'].damage.length, 1);
  assert.equal(state.players['p2'].vanguard?.tempPower, 10000);
  assert.equal(state.players['p2'].hand.length, 1);
  assert.equal(state.players['p2'].hand[0].id, p2Normal.id);
  assert.equal(state.pendingCheckReveal?.checkIndex, 2);
  assert.equal(state.pendingCheckReveal?.totalChecks, 2);
  assert.equal(state.players['p2'].triggerZone?.id, p2DeckExtra.id);

  // 9. Complete Check #2 zoom -> Normal card goes to damage, attack step finishes!
  state = applyGameAction(state, 'p2', { type: 'COMPLETE_CHECK_REVEAL', revealId: state.pendingCheckReveal?.id });
  assert.equal(state.players['p2'].damage.length, 2);
  assert.equal(state.players['p2'].triggerZone, null);
  assert.equal(state.pendingCheckReveal, null);
  assert.equal(state.currentAttack?.step, 'DONE');
});

test('resolveTriggerAuraStyle maps trigger colors (Gold/Red/Orange/Green/Rainbow) and card art accent', async () => {
  const { resolveTriggerAuraStyle } = await import('../src/utils/triggerAura');

  const critAura = resolveTriggerAuraStyle(CARD_DATABASE['de-tr-01']);
  assert.equal(critAura.primaryColor, '#facc15');
  assert.equal(critAura.isTrigger, true);

  const frontAura = resolveTriggerAuraStyle(CARD_DATABASE['bg-tr-enpyro']);
  assert.equal(frontAura.primaryColor, '#ef4444');
  assert.ok(frontAura.artAccentColor.startsWith('#') && frontAura.artAccentColor !== '#64748b');

  const drawAura = resolveTriggerAuraStyle(CARD_DATABASE['de-tr-03']);
  assert.equal(drawAura.primaryColor, '#f97316');

  const healAura = resolveTriggerAuraStyle(CARD_DATABASE['de-tr-04']);
  assert.equal(healAura.primaryColor, '#10b981');

  const overAura = resolveTriggerAuraStyle(CARD_DATABASE['ot-valnout']);
  assert.equal(overAura.isRainbow, true);

  const normalAura = resolveTriggerAuraStyle(CARD_DATABASE['bg-cyber-dragon']);
  assert.equal(normalAura.isTrigger, false);
});

test('Brandt Gate Over Trigger bg-tr-eldobreath has uploaded image and doubles front-row Power & Critical on Drive Check', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');
  const { resolveCardImageUrl } = await import('../src/utils/cardImage');
  const { getCardMaxCopies } = await import('../src/utils/deckFilter');

  const eldo = CARD_DATABASE['bg-tr-eldobreath'];
  assert.ok(eldo);
  assert.equal(eldo.name, 'ผู้รุกรานแห่งกองยานสุริยะ เอล่า');
  assert.equal(eldo.grade, 0);
  assert.equal(eldo.power, 5000);
  assert.equal(eldo.shield, 50000);
  assert.equal(eldo.nation, 'Brandt Gate');
  assert.equal(eldo.triggerType, 'OVER');
  assert.equal(eldo.image, '/assets/aistudio/58522_785b5794.jpg');
  assert.equal(resolveCardImageUrl(eldo.image), '/assets/aistudio/58522_785b5794.jpg');
  assert.equal(getCardMaxCopies(eldo), 1);

  const room = createInitialRoom('r10', '1234', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-cyber-dragon');
  room.status = 'PLAYING';
  room.phase = 'BATTLE';
  room.activePlayerId = 'p1';

  const p1 = room.players['p1'];
  p1.vanguard = {
    instanceId: 'vg-bg',
    card: { ...CARD_DATABASE['bg-cyber-end-dragon'], grade: 3, power: 13000, critical: 1 },
    zone: 'VC',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  p1.rearguards.RC_FRONT_LEFT = {
    instanceId: 'fl-bg',
    card: { ...CARD_DATABASE['bg-cyber-twin'], grade: 2, power: 10000, critical: 1 },
    zone: 'RC_FRONT_LEFT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  room.activeTrigger = {
    triggerCard: eldo,
    triggerType: 'OVER',
    isDamageCheck: false,
    recipientPlayerId: 'p1',
  };

  const next = applyGameAction(room, 'p1', {
    type: 'RESOLVE_TRIGGER_TARGET',
    powerZone: 'VC',
  });

  // VC got +100M -> 100,013,000, then doubled -> 200,026,000 total (tempPower = 200,013,000) and Critical doubled (1 -> 2, tempCritical = 1)
  assert.equal(next.players['p1'].vanguard!.card.power + next.players['p1'].vanguard!.tempPower, 200026000);
  assert.equal(next.players['p1'].vanguard!.card.critical + next.players['p1'].vanguard!.tempCritical, 2);
  // Front-left RG doubled: 10,000 -> 20,000 Power, 1 -> 2 Critical
  assert.equal(next.players['p1'].rearguards.RC_FRONT_LEFT!.card.power + next.players['p1'].rearguards.RC_FRONT_LEFT!.tempPower, 20000);
  assert.equal(next.players['p1'].rearguards.RC_FRONT_LEFT!.card.critical + next.players['p1'].rearguards.RC_FRONT_LEFT!.tempCritical, 2);
  assert.ok(next.players['p1'].removedFromGameZone.some((c) => c.id === 'bg-tr-eldobreath'));
});

test('Newly uploaded Brandt Gate triggers (Degarcop, Trusch Green, Ameliorate Connector) have accurate stats, images, and skills', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');
  const { resolveCardImageUrl } = await import('../src/utils/cardImage');

  const degarcop = CARD_DATABASE['bg-tr-degarcop'];
  assert.ok(degarcop);
  assert.equal(degarcop.name, 'หุ่นยนต์สายตรวจ เดการ์คอป');
  assert.equal(degarcop.grade, 0);
  assert.equal(degarcop.power, 4000);
  assert.equal(degarcop.shield, 15000);
  assert.equal(degarcop.triggerType, 'CRITICAL');
  assert.equal(degarcop.nation, 'Brandt Gate');
  assert.equal(resolveCardImageUrl(degarcop.image), '/assets/aistudio/58523_9a5ae895.jpg');

  const trusch = CARD_DATABASE['bg-tr-truschgreen'];
  assert.ok(trusch);
  assert.equal(trusch.name, 'เจ้าหญิงสงครามแห่งแสงออโรรา ทรูช•กรีน');
  assert.equal(trusch.grade, 0);
  assert.equal(trusch.power, 5000);
  assert.equal(trusch.shield, 15000);
  assert.equal(trusch.triggerType, 'HEAL');
  assert.equal(trusch.nation, 'Brandt Gate');
  assert.equal(resolveCardImageUrl(trusch.image), '/assets/aistudio/58524_c663dd8d.jpg');

  const ameliorate = CARD_DATABASE['bg-tr-ameliorate'];
  assert.ok(ameliorate);
  assert.equal(ameliorate.name, 'อาเมลิโอเรท•คอนเนคเตอร์');
  assert.equal(ameliorate.grade, 0);
  assert.equal(ameliorate.power, 4000);
  assert.equal(ameliorate.shield, 5000);
  assert.equal(ameliorate.triggerType, 'DRAW');
  assert.equal(ameliorate.nation, 'Brandt Gate');
  assert.equal(resolveCardImageUrl(ameliorate.image), '/assets/aistudio/58525_04346bd0.jpg');

  // 1. Test Ameliorate Connector CONT[G]: +5000 Shield when opponent VG is Grade 3+
  let guardRoom = createInitialRoom('r11', '1234', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-cyber-dragon');
  guardRoom.status = 'PLAYING';
  guardRoom.phase = 'BATTLE';
  guardRoom.activePlayerId = 'p1';
  guardRoom.players['p1'].vanguard = {
    instanceId: 'p1-vg-g3',
    card: { ...CARD_DATABASE['bg-cyber-end-dragon'], grade: 3, power: 13000, critical: 1 },
    zone: 'VC',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  guardRoom.players['p2'].vanguard = {
    instanceId: 'p2-vg-g3',
    card: { ...CARD_DATABASE['bg-cyber-end-dragon'], grade: 3, power: 13000, critical: 1 },
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  guardRoom.players['p2'].hand = [{ ...ameliorate, id: 'bg-tr-ameliorate-inst-0-1' }];
  guardRoom.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    step: 'GUARD_STEP',
    driveCount: 2,
    remainingDrives: 0,
    totalAttackerPower: 13000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    isProtectedBySentinel: false,
    pendingDamageCount: 0,
  };
  const guardedG3 = applyGameAction(guardRoom, 'p2', { type: 'DECLARE_GUARD', handCardIndices: [0] });
  assert.equal(guardedG3.currentAttack?.totalDefenderPower, 13000 + 10000);

  // Verify base 5000 Shield when opponent VG is Grade < 3
  guardRoom.players['p1'].vanguard = {
    instanceId: 'p1-vg-g2',
    card: { ...CARD_DATABASE['bg-cyber-twin'], grade: 2, power: 10000, critical: 1 },
    zone: 'VC',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  guardRoom.players['p2'].hand = [{ ...ameliorate, id: 'bg-tr-ameliorate-inst-1-2' }];
  const guardedG2 = applyGameAction(guardRoom, 'p2', { type: 'DECLARE_GUARD', handCardIndices: [0] });
  assert.equal(guardedG2.currentAttack?.totalDefenderPower, 13000 + 5000);

  // 2. Test Degarcop AUTO[RC]: After boosting, put into soul -> +2000 Power to 1 unit
  let boostRoom = createInitialRoom('r12', '1234', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-cyber-dragon');
  boostRoom.status = 'PLAYING';
  boostRoom.phase = 'BATTLE';
  boostRoom.activePlayerId = 'p1';
  boostRoom.players['p1'].vanguard = {
    instanceId: 'p1-vg-boost',
    card: { ...CARD_DATABASE['bg-cyber-end-dragon'], grade: 3, power: 13000, critical: 1 },
    zone: 'VC',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  boostRoom.players['p1'].rearguards.RC_BACK_CENTER = {
    instanceId: 'p1-degarcop',
    card: { ...degarcop, id: 'bg-tr-degarcop-inst-0-9' },
    zone: 'RC_BACK_CENTER',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  boostRoom.players['p1'].soul = [];
  boostRoom.currentAttack = {
    attackerZone: 'VC',
    boostZone: 'RC_BACK_CENTER',
    targetZone: 'VC',
    step: 'DONE',
    driveCount: 2,
    remainingDrives: 0,
    totalAttackerPower: 17000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    isProtectedBySentinel: false,
    pendingDamageCount: 0,
  };
  let afterEndAttack = applyGameAction(boostRoom, 'p1', { type: 'END_ATTACK_STEP' });
  assert.equal(afterEndAttack.pendingEdwidgeBoost?.boosterZone, 'RC_BACK_CENTER');
  afterEndAttack = applyGameAction(afterEndAttack, 'p1', { type: 'EDWIDGE_BOOST_CONFIRM', targetUnitZone: 'VC' });
  assert.equal(afterEndAttack.pendingEdwidgeBoost, null);
  assert.equal(afterEndAttack.players['p1'].rearguards.RC_BACK_CENTER, null);
  assert.ok(afterEndAttack.players['p1'].soul.some((c) => c.name === 'หุ่นยนต์สายตรวจ เดการ์คอป'));
  assert.equal(afterEndAttack.players['p1'].vanguard?.tempPower, 2000);
});

test('All 12 Cyber Dragon & Heoswarog cards have exact image paths and deck-cyber-dragon is valid', async () => {
  const { PREBUILT_DECKS, buildDeckCards } = await import('../src/data/decks');

  const expectedImages: Record<string, string> = {
    'gunit-heoswarog': '/assets/aistudio/58527_54b61d6a.jpg',
    'bg-cyber-core': '/assets/aistudio/58528_e4849ff9.jpg',
    'bg-cyber-dragon': '/assets/aistudio/58529_b2b66cf1.jpg',
    'crest-cyber-end': '/assets/aistudio/_______________________10__5a26c814.png',
    'bg-cyber-eternal-light': '/assets/aistudio/58531_9d03bb95.jpg',
    'bg-cyber-twin': '/assets/aistudio/58532_f501b4fe.jpg',
    'bg-cyber-jormungandr': '/assets/aistudio/58533_7e5fdd31.jpg',
    'bg-chimeratech-megafleet': '/assets/aistudio/58534_fc340d74.jpg',
    'bg-cyber-end-dragon': '/assets/aistudio/58535_68cbb49f.jpg',
    'bg-cyber-eternity': '/assets/aistudio/58536_c1710fa8.jpg',
    'gunit-chimeratech-rampage': '/assets/aistudio/58537_7df730fb.jpg',
    'bg-order-eternal-sun': '/assets/aistudio/58538_4c498101.jpg',
  };

  for (const [id, img] of Object.entries(expectedImages)) {
    const card = CARD_DATABASE[id];
    assert.ok(card, `Missing card ${id}`);
    assert.equal(card.image, img);
  }

  const cyberDeckMeta = PREBUILT_DECKS.find((d) => d.id === 'deck-cyber-dragon');
  assert.ok(cyberDeckMeta);
  const built = buildDeckCards('deck-cyber-dragon');
  assert.equal(built.rideDeck.length, 4);
  assert.equal(built.mainDeck.length, 46);
  assert.equal(built.gDeck.length, 6);
  assert.equal(built.crestCards.length, 1);
  assert.equal(built.mainDeck.filter((c) => c.cardType === 'TRIGGER_UNIT').length, 16);
});

test('Cyber Core & Cyber Dragon ride-line installs crest-cyber-end, blocks non-Cyber G3+ ride, and buffs front row by face-up G-Zone', async () => {
  const { applyGameAction, createInitialRoom, hasCyberEndCrest } = await import('../src/utils/gameLogic');
  const room = createInitialRoom('r-cyber-1', '9999', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'RIDE';
  room.firstPlayerId = 'p2'; // p1 goes second!
  room.activePlayerId = 'p1';

  const p1 = room.players['p1'];
  p1.hand = [CARD_DATABASE['bg-cyber-eternity'], CARD_DATABASE['de-valstrax-g3']];
  p1.deck = [CARD_DATABASE['bg-cyber-dragon'], CARD_DATABASE['bg-cyber-twin'], CARD_DATABASE['bg-cyber-jormungandr']];

  const initialHandLen = p1.hand.length;
  // Ride bg-cyber-dragon (G1) onto bg-cyber-core (G0) -> going-second draw (1) + Cyber Dragon draw (1) + Crest install!
  const g1RideIdx = p1.rideDeck.findIndex((c) => c.id.startsWith('bg-cyber-dragon'));
  assert.ok(g1RideIdx >= 0);

  let state = applyGameAction(room, 'p1', {
    type: 'RIDE_FROM_RIDE_DECK',
    rideDeckIndex: g1RideIdx,
    discardHandIndex: 0,
  });
  assert.equal(hasCyberEndCrest(state.players['p1']), true);
  // Hand: started 2, discarded 1, drew 2 = 3
  assert.equal(state.players['p1'].hand.length, initialHandLen - 1 + 2);

  // Attempt to ride a non-Cyber G3 unit from hand -> blocked by crest-cyber-end!
  state.players['p1'].hasRiddenThisTurn = false;
  const nonCyberIdx = state.players['p1'].hand.findIndex((c) => c.id.startsWith('de-valstrax-g3'));
  if (nonCyberIdx !== -1) {
    const blocked = applyGameAction(state, 'p1', { type: 'RIDE_FROM_HAND', handIndex: nonCyberIdx });
    assert.equal(blocked.players['p1'].vanguard?.card.id.startsWith('bg-cyber-dragon'), true);
  }

  // Verify Crest power buff: +5000 per face-up G-Zone card only in your turn when VG is G3+ Cyber Dragon
  state.players['p1'].vanguard = {
    instanceId: 'vg-ce',
    card: CARD_DATABASE['bg-cyber-end-dragon'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  state.players['p1'].gZone = [
    { ...CARD_DATABASE['gunit-heoswarog'], isFaceUp: true },
    { ...CARD_DATABASE['gunit-chimeratech-rampage'], isFaceUp: true },
  ];
  assert.equal(calculateUnitPower(state.players['p1'].vanguard, 'VC', state.players['p1'], true), 13000 + 10000);
  assert.equal(calculateUnitPower(state.players['p1'].vanguard, 'VC', state.players['p1'], false), 13000);
});

test('Full Stride onto Heoswarog: discard bonuses, Heart power, On-Stride call, Attack Top-5 call, End-Turn restore Heart', async () => {
  const { applyGameAction, createInitialRoom, getFaceUpGZoneCount } = await import('../src/utils/gameLogic');
  const room = createInitialRoom('r-cyber-2', '8888', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-cyber-dragon');
  room.status = 'PLAYING';
  room.phase = 'RIDE';
  room.currentTurn = 6;
  room.activePlayerId = 'p1';

  const p1 = room.players['p1'];
  const p2 = room.players['p2'];
  p1.activeCrest = CARD_DATABASE['crest-cyber-end'];
  p1.vanguard = {
    instanceId: 'vg-p1',
    card: CARD_DATABASE['bg-cyber-end-dragon'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  p2.vanguard = {
    instanceId: 'vg-p2',
    card: CARD_DATABASE['bg-cyber-end-dragon'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };

  p1.hand = [CARD_DATABASE['bg-cyber-jormungandr']];
  p1.drop = [CARD_DATABASE['bg-cyber-twin']];
  p1.damage = [{ card: CARD_DATABASE['bg-cyber-core'], isFaceUp: true }];
  p1.deck = [
    CARD_DATABASE['bg-cyber-eternity'], // drawn by Jormungandr discard
    CARD_DATABASE['bg-cyber-dragon'],
    CARD_DATABASE['bg-tr-degarcop'],
    CARD_DATABASE['bg-cyber-twin'], // picked from Top 5
    CARD_DATABASE['bg-tr-ameliorate'],
    CARD_DATABASE['bg-tr-truschgreen'],
  ];

  const heosIdx = (p1.gZone || []).findIndex((c) => c.id.startsWith('gunit-heoswarog'));
  assert.ok(heosIdx !== -1);

  // 1. Perform Stride onto Heoswarog discarding Jormungandr (G3) -> draws 1 & queues On-Stride Cyber End prompt!
  let state = applyGameAction(room, 'p1', {
    type: 'PERFORM_STRIDE',
    gZoneIndex: heosIdx,
    discardHandIndices: [0],
  });
  assert.equal(state.players['p1'].vanguard?.card.id.startsWith('gunit-heoswarog'), true);
  assert.equal(state.players['p1'].vanguard?.heartCard?.id, CARD_DATABASE['bg-cyber-end-dragon'].id);
  assert.equal(calculateUnitPower(state.players['p1'].vanguard!, 'VC', state.players['p1'], true), 15000 + 13000);
  assert.equal(state.players['p1'].hand.length, 1);
  assert.ok(state.pendingCyberEndOnStride);

  // 2. Skip On-Stride CB1 call to save CB1 for Heoswarog attack
  state = applyGameAction(state, 'p1', { type: 'CYBER_END_ON_STRIDE_CONFIRM' });
  assert.equal(state.pendingCyberEndOnStride, null);

  // 3. Advance Ride -> Main -> Battle and Attack VC with Heoswarog
  state = applyGameAction(state, 'p1', { type: 'ADVANCE_PHASE' });
  state = applyGameAction(state, 'p1', { type: 'ADVANCE_PHASE' });
  assert.equal(state.phase, 'BATTLE');

  state = applyGameAction(state, 'p1', {
    type: 'START_ATTACK',
    attackerZone: 'VC',
    targetZone: 'VC',
  });
  assert.ok(state.pendingHeoswarogAttack);

  // 4. Confirm Heoswarog Attack Skill: CB1, Bind Cyber Twin from Drop, Flip 1 G-Zone -> opens Top 5!
  const fdGIdx = state.players['p1'].gZone!.findIndex((c) => !c.isFaceUp);
  state = applyWithCost(applyGameAction, state, 'p1', {
    type: 'HEOSWAROG_ATTACK_CONFIRM',
    bindDropIndices: [0],
    flipGZoneIndex: fdGIdx,
  });
  assert.equal(state.players['p1'].damage[0].isFaceUp, false);
  assert.ok(state.players['p1'].bindZone.length >= 1);
  assert.equal(getFaceUpGZoneCount(state.players['p1']), 1);
  assert.ok(state.pendingHeoswarogTop5);

  // 5. Call Cyber Twin Dragon from Top 5 to RC_FRONT_LEFT (+5000 Power)
  const cyberTopIdx = state.pendingHeoswarogTop5!.top5Cards.findIndex((c) => c.id.startsWith('bg-cyber-twin'));
  assert.ok(cyberTopIdx !== -1);
  state = applyGameAction(state, 'p1', {
    type: 'HEOSWAROG_TOP5_CONFIRM',
    chosenTopIndex: cyberTopIdx,
    targetRcZone: 'RC_FRONT_LEFT',
  });
  assert.equal(state.pendingHeoswarogTop5, null);
  assert.equal(state.players['p1'].rearguards.RC_FRONT_LEFT?.card.id.startsWith('bg-cyber-twin'), true);
  assert.equal(state.players['p1'].rearguards.RC_FRONT_LEFT?.tempPower, 5000);
  // Cyber Twin on-place skill triggers with 0 CB available -> appears in pendingSimultaneousSkills as unactivatable until skipped
  const twinSkill = state.pendingSimultaneousSkills?.find((sk) => sk.kind === 'CYBER_TWIN_CALL');
  assert.ok(twinSkill);
  state = applyGameAction(state, 'p1', { type: 'SKIP_SIMULTANEOUS_SKILL', skillId: twinSkill.id });
  assert.equal(state.pendingSimultaneousSkills?.length || 0, 0);

  // 6. End attack step cleanly (Cyber Twin has no GB1 attack boost toggled on) and place a 2nd RG so Heoswarog End-Turn COST (2 RGs) can be paid!
  state.currentAttack!.step = 'DONE';
  state = applyGameAction(state, 'p1', { type: 'END_ATTACK_STEP' });
  state.players['p1'].rearguards.RC_FRONT_RIGHT = {
    instanceId: 'rg-second',
    card: CARD_DATABASE['bg-cyber-dragon'],
    zone: 'RC_FRONT_RIGHT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  state = applyGameAction(state, 'p1', { type: 'END_TURN' });
  assert.ok(state.pendingHeoswarogEndTurn);

  const handBeforeEndDraw = state.players['p1'].hand.length;
  state = applyGameAction(state, 'p1', {
    type: 'HEOSWAROG_ENDTURN_CONFIRM',
    mode: 'SOUL_DRAW',
    myRcZones: ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'],
    bindIndex: 0,
  });
  assert.equal(state.pendingHeoswarogEndTurn, null);
  assert.equal(state.players['p1'].hand.length, handBeforeEndDraw + 1);
  // Since 3 cards were bound this turn (1 in Drop + 2 RGs), Crest Recycle prompt opens if Drop has cards; otherwise enters End Phase freeze
  if (state.pendingCyberEndCrestRecycle) {
    state = applyGameAction(state, 'p1', { type: 'CYBER_CREST_RECYCLE_CONFIRM' });
  }
  assert.equal(state.phase, 'END');
  state = applyGameAction(state, 'p1', { type: 'COMPLETE_END_TURN' });
  assert.equal(state.activePlayerId, 'p2');
  assert.equal(state.players['p1'].vanguard?.card.id, CARD_DATABASE['bg-cyber-end-dragon'].id);
  assert.equal(state.players['p1'].vanguard?.heartCard, undefined);
  assert.equal(getFaceUpGZoneCount(state.players['p1']), 2);
});

test('Cyber Eternity Dragon grants Boost, Intercept from back row (GB2), 10k Shield (2+ face-down dmg), and column Resist', async () => {
  const { applyGameAction, createInitialRoom, canUnitBoost, isProtectedByCyberEternity } = await import('../src/utils/gameLogic');
  const room = createInitialRoom('r-cyber-3', '7777', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'BATTLE';
  room.activePlayerId = 'p2';

  const p1 = room.players['p1'];
  p1.activeCrest = CARD_DATABASE['crest-cyber-end'];
  p1.vanguard = {
    instanceId: 'vg-p1-stride',
    card: CARD_DATABASE['gunit-heoswarog'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
    heartCard: CARD_DATABASE['bg-cyber-end-dragon'],
  };
  p1.gZone = [{ ...CARD_DATABASE['gunit-heoswarog'], isFaceUp: true }]; // GB2 active (1 G-Unit on VC + 1 face-up G-Zone)!
  p1.damage = [
    { card: CARD_DATABASE['bg-cyber-core'], isFaceUp: false },
    { card: CARD_DATABASE['bg-cyber-dragon'], isFaceUp: false },
  ];
  const eternityRg: FieldUnit = {
    instanceId: 'rg-eternity',
    card: CARD_DATABASE['bg-cyber-eternity'],
    zone: 'RC_BACK_LEFT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  p1.rearguards.RC_BACK_LEFT = eternityRg;
  p1.rearguards.RC_FRONT_LEFT = {
    instanceId: 'rg-twin',
    card: CARD_DATABASE['bg-cyber-twin'],
    zone: 'RC_FRONT_LEFT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };

  assert.equal(canUnitBoost(eternityRg, p1.vanguard, p1), true);
  assert.equal(isProtectedByCyberEternity(p1, 'RC_FRONT_LEFT'), true);
  assert.equal(isProtectedByCyberEternity(p1, 'RC_FRONT_RIGHT'), false);

  room.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    totalAttackerPower: 25000,
    totalDefenderPower: 15000,
    guardedAmount: 0,
    driveCount: 2,
    remainingDrives: 2,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
  };

  const afterIntercept = applyGameAction(room, 'p1', {
    type: 'INTERCEPT',
    zone: 'RC_BACK_LEFT',
  });
  assert.equal(afterIntercept.players['p1'].rearguards.RC_BACK_LEFT, null);
  assert.equal(afterIntercept.currentAttack?.guardedAmount, 10000);
  assert.equal(afterIntercept.currentAttack?.totalDefenderPower, 25000);
});

test('Cyber fixes: Eternal Light CC optional, Heoswarog End-Turn requires 2 RGs, Crest Recycle prompts user', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');
  const room = createInitialRoom('r-cyber-fix-1', '1111', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'BATTLE';
  room.activePlayerId = 'p1';

  const p1 = room.players['p1'];
  p1.activeCrest = CARD_DATABASE['crest-cyber-end'];
  p1.vanguard = {
    instanceId: 'vg-heos',
    card: CARD_DATABASE['gunit-heoswarog'],
    zone: 'VC',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
    heartCard: CARD_DATABASE['bg-cyber-end-dragon'],
  };
  p1.rearguards.RC_FRONT_LEFT = {
    instanceId: 'rg-el',
    card: CARD_DATABASE['bg-cyber-eternal-light'],
    zone: 'RC_FRONT_LEFT',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
    cyberDrawOnLeave: true,
  };
  p1.damage = [
    { card: CARD_DATABASE['bg-cyber-core'], isFaceUp: false },
    { card: CARD_DATABASE['bg-cyber-dragon'], isFaceUp: false },
  ];
  p1.deck = [CARD_DATABASE['bg-cyber-twin'], CARD_DATABASE['bg-cyber-jormungandr']];
  p1.drop = [CARD_DATABASE['bg-cyber-dragon'], CARD_DATABASE['bg-tr-degarcop'], CARD_DATABASE['bg-tr-ameliorate']];
  p1.hand = [];

  room.currentAttack = {
    attackerZone: 'RC_FRONT_LEFT',
    targetZone: 'VC',
    totalAttackerPower: 10000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    driveCount: 0,
    remainingDrives: 0,
    step: 'DONE',
    isProtectedBySentinel: false,
  };

  // 1. Eternal Light End-of-Battle prompts optional CC(1) instead of forcing
  let s = applyGameAction(room, 'p1', { type: 'END_ATTACK_STEP' });
  assert.ok(s.pendingCyberEternalLightCc);
  assert.equal(s.players['p1'].damage[0].isFaceUp, false);

  // Skip -> keeps unit on RC & face-down damage unchanged
  const skipped = applyGameAction(s, 'p1', { type: 'CYBER_ETERNAL_LIGHT_CC_CONFIRM', confirm: false });
  assert.equal(skipped.pendingCyberEternalLightCc, null);
  assert.ok(skipped.players['p1'].rearguards.RC_FRONT_LEFT);
  assert.equal(skipped.players['p1'].damage[0].isFaceUp, false);

  // Confirm -> moves into soul, triggers cyberDrawOnLeave (draw 1!), CC(1)
  s = applyWithCost(applyGameAction, s, 'p1', { type: 'CYBER_ETERNAL_LIGHT_CC_CONFIRM', confirm: true });
  assert.equal(s.pendingCyberEternalLightCc, null);
  assert.equal(s.players['p1'].rearguards.RC_FRONT_LEFT, null);
  assert.equal(s.players['p1'].damage[0].isFaceUp, true);
  assert.equal(s.players['p1'].hand.length, 1);

  // 2. Heoswarog End-Turn does NOT trigger SOUL_DRAW when player has < 2 RGs (even if bindZone has cards)
  s.players['p1'].bindZone = [CARD_DATABASE['bg-cyber-dragon']];
  s.players['p1'].boundThisTurnCount = 3;
  const handBeforeEnd = s.players['p1'].hand.length;
  s = applyGameAction(s, 'p1', { type: 'END_TURN' });
  assert.equal(Boolean(s.pendingHeoswarogEndTurn), false);
  assert.equal(s.players['p1'].hand.length, handBeforeEnd);

  // 3. Crest End-Turn prompts user & rejects non-Cyber-Dragon bottom card, then accepts Cyber Dragon COST + any Drop to Soul
  assert.ok(s.pendingCyberEndCrestRecycle);
  const nonCyberIdx = s.players['p1'].drop.findIndex((c) => c.id === 'bg-tr-degarcop');
  const cyberIdx = s.players['p1'].drop.findIndex((c) => c.id === 'bg-cyber-dragon');
  const soulIdx = s.players['p1'].drop.findIndex((c) => c.id === 'bg-tr-ameliorate');

  const rejectedNonCyber = applyGameAction(s, 'p1', {
    type: 'CYBER_CREST_RECYCLE_CONFIRM',
    bottomDropIndex: nonCyberIdx,
    soulDropIndex: soulIdx,
  });
  assert.ok(rejectedNonCyber.pendingCyberEndCrestRecycle, 'Non-Cyber-Dragon bottom card must be rejected');

  s = applyGameAction(s, 'p1', {
    type: 'CYBER_CREST_RECYCLE_CONFIRM',
    bottomDropIndex: cyberIdx,
    soulDropIndex: soulIdx,
  });
  assert.equal(s.pendingCyberEndCrestRecycle, null);
  assert.equal(s.players['p1'].deck[s.players['p1'].deck.length - 1].id, CARD_DATABASE['bg-cyber-dragon'].id);
  assert.ok(s.players['p1'].soul.some((c) => c.id === CARD_DATABASE['bg-tr-ameliorate'].id));
  assert.equal(s.phase, 'END');
  s = applyGameAction(s, 'p1', { type: 'COMPLETE_END_TURN' });
  assert.equal(s.activePlayerId, 'p2');
});

test('Cyber fixes: Sentinel false positive fixed for Cyber Twin, Megafleet/Twin attack skills optional, Eternal Sun VG/Heart scoped discount, and cyberDrawOnLeave on ability overcall vs normal call', async () => {
  const { applyGameAction, createInitialRoom, isSentinelCard } = await import('../src/utils/gameLogic');

  // 1. Cyber Twin Dragon and Jungle Pocket are NOT Sentinels; Violet Dragon IS a Sentinel
  assert.equal(isSentinelCard(CARD_DATABASE['bg-cyber-twin']), false);
  assert.equal(isSentinelCard(CARD_DATABASE['jungle-pocket']), false);
  assert.equal(isSentinelCard(CARD_DATABASE['bg-violet-dragon']), true);

  // 2. Megafleet & Cyber Twin attack prompts are optional
  const room = createInitialRoom('r-cyber-fix-2', '2222', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'BATTLE';
  room.currentTurn = 6;
  room.activePlayerId = 'p1';
  const p1 = room.players['p1'];
  p1.activeCrest = CARD_DATABASE['crest-cyber-end'];
  p1.vanguard = {
    instanceId: 'vg-p1',
    card: CARD_DATABASE['gunit-heoswarog'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
    heartCard: CARD_DATABASE['bg-cyber-end-dragon'],
  };
  p1.gZone = [{ ...CARD_DATABASE['gunit-heoswarog'], isFaceUp: true }];
  p1.damage = [{ card: CARD_DATABASE['bg-cyber-core'], isFaceUp: true }];
  p1.drop = [CARD_DATABASE['bg-cyber-dragon']];
  p1.bindZone = [CARD_DATABASE['bg-cyber-core'], CARD_DATABASE['bg-cyber-eternal-light']];
  p1.rearguards.RC_FRONT_LEFT = {
    instanceId: 'rg-mega',
    card: CARD_DATABASE['bg-chimeratech-megafleet'],
    zone: 'RC_FRONT_LEFT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  p1.rearguards.RC_FRONT_RIGHT = {
    instanceId: 'rg-twin',
    card: CARD_DATABASE['bg-cyber-twin'],
    zone: 'RC_FRONT_RIGHT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };

  let atkMega = applyGameAction(room, 'p1', { type: 'START_ATTACK', attackerZone: 'RC_FRONT_LEFT', targetZone: 'VC' });
  assert.ok(atkMega.pendingMegafleetAttack);
  assert.equal(atkMega.players['p1'].damage[0].isFaceUp, true); // Not auto-spent yet!
  atkMega = applyGameAction(atkMega, 'p1', { type: 'MEGAFLEET_ATTACK_CONFIRM' }); // Skip
  assert.equal(atkMega.pendingMegafleetAttack, null);
  assert.equal(atkMega.players['p1'].damage[0].isFaceUp, true);

  let atkTwin = applyGameAction(room, 'p1', { type: 'START_ATTACK', attackerZone: 'RC_FRONT_RIGHT', targetZone: 'VC' });
  assert.ok(atkTwin.pendingCyberTwinAttack);
  atkTwin = applyGameAction(atkTwin, 'p1', { type: 'CYBER_TWIN_ATTACK_CONFIRM', confirm: false }); // Skip
  assert.equal(atkTwin.pendingCyberTwinAttack, null);
  assert.equal(atkTwin.players['p1'].rearguards.RC_FRONT_RIGHT?.tempPower, 0);

  // 3. Eternal Sun discard on Stride -> VG discount does NOT discount Normal Order, and Heart discount makes On-Stride free
  const strideRoom = createInitialRoom('r-cyber-fix-3', '3333', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-valstrax');
  strideRoom.status = 'PLAYING';
  strideRoom.phase = 'RIDE';
  strideRoom.currentTurn = 6;
  strideRoom.activePlayerId = 'p1';
  const sp1 = strideRoom.players['p1'];
  sp1.activeCrest = CARD_DATABASE['crest-cyber-end'];
  sp1.vanguard = {
    instanceId: 'vg-ce',
    card: CARD_DATABASE['bg-cyber-end-dragon'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  sp1.damage = [{ card: CARD_DATABASE['bg-cyber-core'], isFaceUp: false }]; // 0 face-up damage!
  sp1.hand = [CARD_DATABASE['bg-order-eternal-sun'], CARD_DATABASE['bg-cyber-dragon']];
  sp1.drop = [CARD_DATABASE['bg-cyber-jormungandr'], CARD_DATABASE['bg-cyber-eternal-light']];
  sp1.deck = [CARD_DATABASE['bg-cyber-twin'], CARD_DATABASE['bg-tr-degarcop']];
  strideRoom.players['p2'].vanguard!.card = CARD_DATABASE['de-valstrax-g3']; // Opponent VG is Grade 3+ for Stride

  const heosIdx = (sp1.gZone || []).findIndex((c) => c.id.startsWith('gunit-heoswarog'));
  let s3 = applyGameAction(strideRoom, 'p1', { type: 'PERFORM_STRIDE', gZoneIndex: heosIdx, discardHandIndices: [0] });
  s3 = resolveSimSkill(s3, 'p1', 'ETERNAL_SUN_DISCARD');
  assert.ok(s3.pendingEternalSunDiscard);
  // Choose HEART -> Heart On-Stride CB(1) becomes 0 CB!
  s3 = applyGameAction(s3, 'p1', { type: 'ETERNAL_SUN_DISCARD_CONFIRM', target: 'HEART' });
  assert.equal(s3.pendingEternalSunDiscard, null);
  s3 = resolveSimSkill(s3, 'p1', 'CYBER_END_ON_STRIDE');
  assert.ok(s3.pendingCyberEndOnStride);
  const jormDropIdx = s3.players['p1'].drop.findIndex((c) => c.id.startsWith('bg-cyber-jormungandr'));
  s3 = applyWithCost(applyGameAction, s3, 'p1', {
    type: 'CYBER_END_ON_STRIDE_CONFIRM',
    dropIndex: jormDropIdx,
    targetRcZone: 'RC_FRONT_LEFT',
  });
  assert.equal(s3.players['p1'].rearguards.RC_FRONT_LEFT?.cyberDrawOnLeave, true);

  // Also check cyberDrawOnLeave: normal Main-phase hand overcall does NOT trigger draw, but ability overcall DOES trigger draw
  s3 = applyGameAction(s3, 'p1', { type: 'ADVANCE_PHASE' }); // RIDE -> MAIN
  assert.equal(s3.phase, 'MAIN');
  const handCountBeforeNormalOvercall = s3.players['p1'].hand.length;
  const handCyberIdx = s3.players['p1'].hand.findIndex((c) => c.id.startsWith('bg-cyber-dragon'));
  const afterNormalCall = applyGameAction(s3, 'p1', {
    type: 'CALL_REARGUARD',
    handIndex: handCyberIdx,
    targetZone: 'RC_FRONT_LEFT',
  });
  assert.equal(afterNormalCall.players['p1'].hand.length, handCountBeforeNormalOvercall - 1); // No bonus draw on normal hand call!

  // Ability overcall via Eternal Sun Order in Main Phase DOES trigger cyberDrawOnLeave!
  s3.players['p1'].hand.push(CARD_DATABASE['bg-order-eternal-sun']);
  s3.players['p1'].damage[0].isFaceUp = true;
  const sunOrderIdx = s3.players['p1'].hand.length - 1;
  s3 = applyWithCost(applyGameAction, s3, 'p1', { type: 'PLAY_ORDER_FROM_HAND', handIndex: sunOrderIdx });
  assert.ok(s3.pendingEternalSunOrder);
  const dropCallIdx = s3.players['p1'].drop.findIndex((c) => c.cardType === 'NORMAL_UNIT' && c.grade <= 4);
  const handBeforeOrderOvercall = s3.players['p1'].hand.length;
  s3 = applyWithCost(applyGameAction, s3, 'p1', {
    type: 'ETERNAL_SUN_ORDER_CONFIRM',
    source: 'DROP',
    sourceIndex: dropCallIdx,
    targetRcZone: 'RC_FRONT_LEFT',
  });
  assert.equal(s3.players['p1'].hand.length, handBeforeOrderOvercall + 1);
});

test('4 new uploaded cards: database entries, dual-nation filter, and Violet Dragon sentinel logs', async () => {
  const { applyGameAction, createInitialRoom, isSentinelCard } = await import('../src/utils/gameLogic');
  const { filterDeckBuilderCards, getCardNationColorMeta, ALL_FILTER_GRADES } = await import('../src/utils/deckFilter');

  // 1. Verify all 4 new cards exist with their uploaded artwork paths
  const violet = CARD_DATABASE['bg-violet-dragon'];
  const starAgg = CARD_DATABASE['bg-tr-star-aggression'];
  const mikani = CARD_DATABASE['dual-go-ahead-mikani'];
  const nachster = CARD_DATABASE['bg-cyber-nachster'];

  assert.ok(violet && violet.image?.includes('D-CP01-SP28TH-SP'));
  assert.ok(starAgg && starAgg.image?.includes('D-BT06-083TH-C') && starAgg.power === 5000 && starAgg.shield === 15000);
  assert.ok(mikani && mikani.image?.includes('D-BT08-014TH-RRR') && mikani.secondaryNation === 'Dark States');
  assert.ok(nachster && nachster.image?.includes('bg_cyber_nachster_38214a81.webp'));

  // 2. Dual Nation filter & color badge for Go Ahead Mikani (Brandt Gate + Dark States)
  const meta = getCardNationColorMeta(mikani);
  assert.equal(meta.label, 'เทา/น้ำเงิน');
  assert.ok(meta.secondaryDotClass);

  const brandtMatches = filterDeckBuilderCards([mikani, violet], {
    tab: 'ALL',
    category: 'ALL',
    nations: ['Brandt Gate'],
    grades: ALL_FILTER_GRADES,
    searchQuery: '',
  });
  const darkStatesMatches = filterDeckBuilderCards([mikani, violet], {
    tab: 'ALL',
    category: 'ALL',
    nations: ['Dark States'],
    grades: ALL_FILTER_GRADES,
    searchQuery: '',
  });
  assert.equal(brandtMatches.some((c) => c.id === mikani.id), true);
  assert.equal(darkStatesMatches.some((c) => c.id === mikani.id), true);
  assert.equal(darkStatesMatches.some((c) => c.id === violet.id), false);

  // 3. Violet Dragon acts as Sentinel and logs its own card name
  assert.equal(isSentinelCard(violet), true);
  const room = createInitialRoom('r-new-sentinel', '4444', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'BATTLE';
  room.activePlayerId = 'p2';
  room.players['p1'].hand = [violet, CARD_DATABASE['bg-cyber-dragon']];
  room.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    totalAttackerPower: 23000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    driveCount: 0,
    remainingDrives: 0,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
  };
  const guarded = applyGameAction(room, 'p1', {
    type: 'DECLARE_GUARD',
    handCardIndices: [0],
    interceptZones: [],
    discardForSentinelIndex: 0,
  });
  assert.equal(guarded.currentAttack?.isProtectedBySentinel, true);
  assert.equal(guarded.currentAttack?.sentinelCardName, violet.name);
  assert.ok(guarded.logs[guarded.logs.length - 1].message.includes(violet.name));
});

test('Cyber Dragon Nachster: hand call SB2 Drop -> RC & End-Turn return to bottom of deck', async () => {
  const { applyGameAction, createInitialRoom, isCyberDragonName } = await import('../src/utils/gameLogic');
  const nachster = CARD_DATABASE['bg-cyber-nachster'];
  assert.equal(isCyberDragonName(nachster), true);

  const room = createInitialRoom('r-nachster', '5555', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'MAIN';
  room.currentTurn = 5;
  room.activePlayerId = 'p1';

  const p1 = room.players['p1'];
  p1.activeCrest = CARD_DATABASE['crest-cyber-end'];
  p1.vanguard = {
    instanceId: 'vg-ce',
    card: CARD_DATABASE['bg-cyber-end-dragon'], // G3
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  p1.soul = [CARD_DATABASE['bg-cyber-core'], CARD_DATABASE['bg-cyber-dragon']];
  p1.hand = [nachster];
  p1.drop = [
    CARD_DATABASE['bg-cyber-jormungandr'], // G2 Cyber Dragon (eligible)
    CARD_DATABASE['bg-tr-star-aggression'], // Trigger (not normal unit)
  ];
  p1.deck = [CARD_DATABASE['bg-cyber-twin'], CARD_DATABASE['bg-cyber-core']];

  let s = applyGameAction(room, 'p1', {
    type: 'CALL_REARGUARD',
    handIndex: 0,
    targetZone: 'RC_FRONT_LEFT',
  });
  assert.ok(s.pendingNachsterCall);

  s = applyGameAction(s, 'p1', {
    type: 'NACHSTER_CALL_CONFIRM',
    soulIndices: [0, 1],
    dropIndex: 0,
    targetRcZone: 'RC_FRONT_RIGHT',
  });
  assert.equal(s.pendingNachsterCall, null);
  assert.equal(s.players['p1'].soul.length, 0); // SB2 paid
  assert.equal(s.players['p1'].rearguards.RC_FRONT_RIGHT?.card.id, 'bg-cyber-jormungandr');
  assert.equal(s.players['p1'].rearguards.RC_FRONT_RIGHT?.returnToBottomDeckEndTurn, true);

  // End Turn returns the Nachster-called unit to the bottom of the deck after End Phase completes
  s = applyGameAction(s, 'p1', { type: 'END_TURN' });
  assert.equal(s.phase, 'END');
  s = applyGameAction(s, 'p1', { type: 'COMPLETE_END_TURN' });
  assert.equal(s.players['p1'].rearguards.RC_FRONT_RIGHT, null);
  const bottomCard = s.players['p1'].deck[s.players['p1'].deck.length - 1];
  assert.equal(bottomCard.id, 'bg-cyber-jormungandr');
});

test('Go Ahead Mikani: SC1, ACT[R], distinct soul name counting & GB1 counts Stride on VC', async () => {
  const {
    applyGameAction,
    createInitialRoom,
    countDistinctSoulNames,
    areDistinctSoulCards,
    getGenerationBreakCount,
  } = await import('../src/utils/gameLogic');

  const mikani = CARD_DATABASE['dual-go-ahead-mikani'];

  // 1. Two copies of Go Ahead Mikani in Soul count as 2 distinct names
  const soulSample = [mikani, { ...mikani }, CARD_DATABASE['bg-cyber-core']];
  assert.equal(countDistinctSoulNames(soulSample), 3);
  assert.equal(areDistinctSoulCards(soulSample), true);

  // 2. GB1 counts Stride G-Unit on VC even with 0 face-up cards in gZone
  const room = createInitialRoom('r-mikani', '6666', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'MAIN';
  room.currentTurn = 6;
  room.activePlayerId = 'p1';

  const p1 = room.players['p1'];
  p1.vanguard = {
    instanceId: 'vg-rampage',
    card: CARD_DATABASE['gunit-chimeratech-rampage'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
    heartCard: CARD_DATABASE['bg-cyber-end-dragon'],
  };
  p1.gZone = [{ ...CARD_DATABASE['gunit-heoswarog'], isFaceUp: false }]; // 0 face-up in G-Zone
  assert.equal(getGenerationBreakCount(p1), 1); // VC Stride alone provides GB1!

  // 3. Call Go Ahead Mikani from hand -> prompts optional SC1
  p1.hand = [mikani];
  p1.deck = [CARD_DATABASE['bg-cyber-dragon'], CARD_DATABASE['bg-cyber-twin']];
  p1.soul = [
    mikani,
    CARD_DATABASE['bg-cyber-end-dragon'], // G3 (not Mikani)
    { ...mikani },
  ];

  let s = applyGameAction(room, 'p1', {
    type: 'CALL_REARGUARD',
    handIndex: 0,
    targetZone: 'RC_BACK_LEFT',
  });
  assert.ok(s.pendingMikaniAutoSc);
  s = applyGameAction(s, 'p1', { type: 'MIKANI_SC_CONFIRM', confirm: true });
  assert.equal(s.pendingMikaniAutoSc, null);
  assert.equal(s.pendingCheckReveal?.isSoulCharge, true);
  assert.equal(s.activeTrigger, null);
  s = applyGameAction(s, 'p1', { type: 'COMPLETE_CHECK_REVEAL', revealId: s.pendingCheckReveal!.id });
  assert.equal(s.pendingCheckReveal, null);
  assert.equal(s.activeTrigger, null);
  assert.equal(s.players['p1'].soul.length, 4);

  // 4. ACT[R] on Mikani -> puts self in soul (available when VG >= G3)
  s = applyGameAction(s, 'p1', { type: 'MIKANI_ACT_PROMPT', zone: 'RC_BACK_LEFT' });
  assert.ok(s.pendingMikaniAct);
  s = applyGameAction(s, 'p1', { type: 'MIKANI_ACT_CONFIRM', soulIndex: undefined });
  assert.equal(s.pendingMikaniAct, null);
  assert.equal(s.players['p1'].rearguards.RC_BACK_LEFT, null);
  assert.equal(s.players['p1'].soul.length, 5); // 3 copies of Go Ahead Mikani + 2 others => 5 distinct names!
  assert.equal(countDistinctSoulNames(s.players['p1'].soul), 5);
});

test('Stride requires opponent VG Grade 3+ for Crest holders, Rampage Place triggers once (max 1 call), Bind direct call blocked, and 5 trigger icons mapped', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');
  const { getBotAction } = await import('../src/utils/botAi');
  const { TRIGGER_ICON_ASSETS, getTriggerIconMeta } = await import('../src/utils/triggerAura');

  // 1. Trigger icon registry maps all 5 uploaded icons
  assert.equal(getTriggerIconMeta('CRITICAL')?.src, '/assets/aistudio/CriticalTrigV_27096bc2.webp');
  assert.equal(getTriggerIconMeta('FRONT')?.src, '/assets/aistudio/FrontTrig_cae55d31.webp');
  assert.equal(getTriggerIconMeta('DRAW')?.src, '/assets/aistudio/DrawTrigV_8f7543ce.webp');
  assert.equal(getTriggerIconMeta('HEAL')?.src, '/assets/aistudio/HealTrigV_092dd914.webp');
  assert.equal(getTriggerIconMeta('OVER')?.src, '/assets/aistudio/OverTrigger-icon_1978f739.webp');
  assert.equal(Object.keys(TRIGGER_ICON_ASSETS).length, 5);

  // 2. Stride blocked when opponent VG < 3 even if player has Cyber End Crest
  const room = createInitialRoom('r-stride-g3', '7777', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'RIDE';
  room.currentTurn = 5;
  room.activePlayerId = 'p1';

  const p1 = room.players['p1'];
  const p2 = room.players['p2'];
  p1.activeCrest = CARD_DATABASE['crest-cyber-end'];
  p1.vanguard = {
    instanceId: 'vg-p1',
    card: CARD_DATABASE['bg-cyber-end-dragon'], // G3
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  p1.hand = [CARD_DATABASE['bg-cyber-end-dragon'], CARD_DATABASE['bg-cyber-dragon']];
  p2.vanguard = {
    instanceId: 'vg-p2',
    card: CARD_DATABASE['bg-cyber-dragon'], // G2
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };

  const rampageIdx = (p1.gZone || []).findIndex((c) => c.id.startsWith('gunit-chimeratech-rampage'));
  assert.ok(rampageIdx !== -1);

  const blockedStride = applyGameAction(room, 'p1', {
    type: 'PERFORM_STRIDE',
    gZoneIndex: rampageIdx,
    discardHandIndices: [0],
  });
  // Blocked because opponent VG is G2
  assert.equal(blockedStride.players['p1'].vanguard?.card.id, CARD_DATABASE['bg-cyber-end-dragon'].id);

  // Bot AI also does NOT Stride when opponent VG is G2
  const botRoom = createInitialRoom('r-bot-stride', '8888', 'human', 'Human', 'deck-valstrax', 'bot-player', 'Bot', 'deck-cyber-dragon');
  botRoom.status = 'PLAYING';
  botRoom.phase = 'RIDE';
  botRoom.currentTurn = 5;
  botRoom.activePlayerId = 'bot-player';
  botRoom.players['bot-player'].activeCrest = CARD_DATABASE['crest-cyber-end'];
  botRoom.players['bot-player'].vanguard = {
    instanceId: 'vg-bot',
    card: CARD_DATABASE['bg-cyber-end-dragon'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  botRoom.players['bot-player'].hand = [CARD_DATABASE['bg-cyber-end-dragon']];
  botRoom.players['human'].vanguard = {
    instanceId: 'vg-hum',
    card: CARD_DATABASE['bg-cyber-dragon'], // G2
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  const botDecision = getBotAction(botRoom, 'bot-player');
  assert.notEqual(botDecision?.type, 'PERFORM_STRIDE');

  // 3. Stride succeeds when opponent VG is Grade 4 (G3+) AND Rampage GB2 Place triggers ONLY ONCE (max 1 call)
  p2.vanguard = {
    instanceId: 'vg-p2-g4',
    card: CARD_DATABASE['gunit-heoswarog'], // G4
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  // Set 1 face-up card in G-Zone so Stride onto Rampage makes GB2 (1 face-up + 1 G-Unit on VC = 2)
  p1.gZone![0] = { ...p1.gZone![0], isFaceUp: true };
  p1.damage = [
    { card: CARD_DATABASE['bg-cyber-core'], isFaceUp: true },
    { card: CARD_DATABASE['bg-cyber-dragon'], isFaceUp: true },
  ];
  p1.drop = [
    CARD_DATABASE['bg-chimeratech-megafleet'],
    CARD_DATABASE['bg-cyber-twin'],
  ];
  p1.bindZone = [CARD_DATABASE['bg-cyber-dragon']];

  let s = applyGameAction(room, 'p1', {
    type: 'PERFORM_STRIDE',
    gZoneIndex: rampageIdx,
    discardHandIndices: [0],
  });
  assert.equal(s.players['p1'].vanguard?.card.id.startsWith('gunit-chimeratech-rampage'), true);

  // Skip Cyber End On-Stride so Rampage Place prompt queues
  s = resolveSimSkill(s, 'p1', 'CYBER_END_ON_STRIDE');
  assert.ok(s.pendingCyberEndOnStride);
  s = applyGameAction(s, 'p1', { type: 'CYBER_END_ON_STRIDE_CONFIRM' });
  s = resolveSimSkill(s, 'p1', 'CHIMERATECH_RAMPAGE_PLACE');
  assert.ok(s.pendingChimeratechRampagePlace);

  // Confirm Rampage Place calling 1 Chimeratech from Drop -> must NOT trigger a second prompt even though CB1 remains!
  s = applyWithCost(applyGameAction, s, 'p1', {
    type: 'CHIMERATECH_RAMPAGE_PLACE_CONFIRM',
    source: 'DROP',
    sourceIndex: 0,
    targetRcZone: 'RC_FRONT_LEFT',
  });
  assert.equal(s.pendingChimeratechRampagePlace, null);
  assert.equal(s.players['p1'].chimeratechRampagePlaceResolvedThisTurn, true);
  assert.equal(s.players['p1'].rearguards.RC_FRONT_LEFT?.card.id, 'bg-chimeratech-megafleet');
  assert.equal(s.players['p1'].rearguards.RC_FRONT_LEFT?.tempPower, 5000);
  assert.equal(s.players['p1'].vanguard?.tempPower, 5000);

  // 4. Direct CALL_FROM_BIND is no longer accepted
  s.phase = 'MAIN';
  const beforeBindLen = s.players['p1'].bindZone.length;
  const afterBlockedBindCall = applyGameAction(s, 'p1', {
    type: 'CALL_FROM_BIND' as any,
    bindIndex: 0,
    targetZone: 'RC_FRONT_RIGHT',
  });
  assert.equal(afterBlockedBindCall.players['p1'].bindZone.length, beforeBindLen);
  assert.equal(afterBlockedBindCall.players['p1'].rearguards.RC_FRONT_RIGHT, null);
});

test('Keter Sanctuary cards & prebuilt deck removed; Forbidoll Surrogate & Elementaria Sanctitude rules work', async () => {
  const { applyGameAction, createInitialRoom, canPlayElementariaSanctitude, isSentinelCard } = await import('../src/utils/gameLogic');
  const { PREBUILT_DECKS } = await import('../src/data/decks');
  const { getCardMaxCopies, isRegalisPieceCard } = await import('../src/utils/deckFilter');

  // 1. Prebuilt decks do not include generic placeholder decks; Luard & Cyber & Valstrax & Astroea exist
  assert.equal(PREBUILT_DECKS.some((d) => d.id === 'deck-cyber-dragon'), true);
  assert.equal(PREBUILT_DECKS.some((d) => d.id === 'deck-valstrax'), true);
  assert.equal(PREBUILT_DECKS.some((d) => d.id === 'deck-keter-luard'), true);
  assert.equal(PREBUILT_DECKS.some((d) => d.id === 'deck-darkstates-astroea'), true);

  // 2. Forbidoll Surrogate & Elementaria Sanctitude card definitions & deck limits
  const forbidoll = CARD_DATABASE['order-forbidoll-surrogate'];
  const elementaria = CARD_DATABASE['order-elementaria-sanctitude'];
  assert.ok(forbidoll && forbidoll.image?.includes('D-TPR-150TH'));
  assert.equal(forbidoll.cardType, 'NORMAL_ORDER');
  assert.equal(isRegalisPieceCard(forbidoll), true);
  assert.equal(getCardMaxCopies(forbidoll), 1);

  assert.ok(elementaria && elementaria.image?.includes('D-PR-329TH'));
  assert.equal(elementaria.cardType, 'BLITZ_ORDER');
  assert.equal(isSentinelCard(elementaria), true);
  assert.equal(getCardMaxCopies(elementaria), 1);

  // 3. Forbidoll Surrogate calls G3 to RC and adds G4 to hand with distinct names
  const room = createInitialRoom('r-new-orders', '8888', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-cyber-dragon');
  room.status = 'PLAYING';
  room.phase = 'MAIN';
  room.activePlayerId = 'p1';
  const g4NormalUnit = {
    ...CARD_DATABASE['bg-cyber-end-dragon'],
    id: 'test-g4-normal',
    name: 'Test Grade 4 Normal Unit',
    grade: 4,
  };
  const p1 = room.players['p1'];
  p1.vanguard = {
    instanceId: 'vg-p1',
    card: CARD_DATABASE['bg-cyber-end-dragon'], // G3
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  p1.hand = [forbidoll];
  p1.drop = [CARD_DATABASE['bg-cyber-end-dragon']]; // G3
  p1.deck = [g4NormalUnit]; // G4 Normal Unit

  let s = applyGameAction(room, 'p1', { type: 'PLAY_ORDER_FROM_HAND', handIndex: 0 });
  assert.ok(s.pendingForbidollSurrogate);

  // Duplicate name rejection check
  s.players['p1'].drop.push(g4NormalUnit);
  const dupAttempt = applyGameAction(s, 'p1', {
    type: 'FORBIDOLL_SURROGATE_CONFIRM',
    selections: [
      { source: 'DECK', index: 0 },
      { source: 'DROP', index: 1 },
    ],
    searchedDeck: true,
  });
  assert.ok(dupAttempt.pendingForbidollSurrogate);

  // Valid distinct selection: G3 from drop -> RC, G4 from deck -> Hand
  s = applyGameAction(s, 'p1', {
    type: 'FORBIDOLL_SURROGATE_CONFIRM',
    selections: [
      { source: 'DROP', index: 0, targetRcZone: 'RC_FRONT_LEFT' },
      { source: 'DECK', index: 0 },
    ],
    searchedDeck: true,
  });
  assert.equal(s.pendingForbidollSurrogate, null);
  assert.equal(s.players['p1'].rearguards.RC_FRONT_LEFT?.card.id, 'bg-cyber-end-dragon');
  assert.equal(s.players['p1'].hand.some((c) => c.id === 'test-g4-normal'), true);

  // 4. Elementaria Sanctitude: cannot play in MAIN phase
  s.players['p1'].hand = [elementaria];
  const afterMainBlitz = applyGameAction(s, 'p1', { type: 'PLAY_ORDER_FROM_HAND', handIndex: 0 });
  assert.equal(afterMainBlitz.players['p1'].hand.length, 1);

  // 5. Elementaria Sanctitude in GUARD_STEP:
  // Case A: Opponent has Triple Drive (G4) & P1 is G4 -> Free (no discard), goes to removedFromGameZone!
  s.phase = 'BATTLE';
  s.activePlayerId = 'p2';
  s.players['p1'].vanguard = {
    instanceId: 'vg-p1-g4',
    card: g4NormalUnit, // G4
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  s.players['p2'].vanguard = {
    instanceId: 'vg-p2-g4',
    card: CARD_DATABASE['gunit-heoswarog'], // G4 Triple Drive
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  s.players['p1'].hand = [elementaria];
  s.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    totalAttackerPower: 38000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    driveCount: 0,
    remainingDrives: 0,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
  };
  const checkFree = canPlayElementariaSanctitude(s.players['p1'], s.players['p2']);
  assert.equal(checkFree.canPlay, true);
  assert.equal(checkFree.isFree, true);

  const guardedFree = applyGameAction(s, 'p1', {
    type: 'DECLARE_GUARD',
    handCardIndices: [0],
  });
  assert.equal(guardedFree.currentAttack?.isProtectedBySentinel, true);
  assert.equal(guardedFree.players['p1'].guardianZone.length, 0);
  assert.equal(guardedFree.players['p1'].removedFromGameZone.some((c) => c.id === 'order-elementaria-sanctitude'), true);

  // Case B: Opponent is G3 (no Triple Drive) & P1 is G4 -> Cannot play!
  s.players['p2'].vanguard = {
    instanceId: 'vg-p2-g3',
    card: CARD_DATABASE['bg-cyber-end-dragon'], // G3
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  const checkBlockedG4 = canPlayElementariaSanctitude(s.players['p1'], s.players['p2']);
  assert.equal(checkBlockedG4.canPlay, false);

  // Case C: Opponent is G3 (no Triple Drive) & P1 is G3 with 2 cards -> Requires discard 1, then goes to removedFromGameZone!
  s.players['p1'].vanguard.card = CARD_DATABASE['bg-cyber-end-dragon']; // G3
  s.players['p1'].hand = [elementaria, CARD_DATABASE['bg-cyber-dragon']];
  const checkCost = canPlayElementariaSanctitude(s.players['p1'], s.players['p2']);
  assert.equal(checkCost.canPlay, true);
  assert.equal(checkCost.isFree, false);

  const missingCostRejected = applyGameAction(s, 'p1', {
    type: 'DECLARE_GUARD',
    handCardIndices: [0],
  });
  assert.equal(missingCostRejected.currentAttack?.isProtectedBySentinel, false);

  const guardedPaid = applyGameAction(s, 'p1', {
    type: 'DECLARE_GUARD',
    handCardIndices: [0],
    discardForSentinelIndex: 0,
  });
  assert.equal(guardedPaid.currentAttack?.isProtectedBySentinel, true);
  assert.equal(guardedPaid.players['p1'].hand.length, 0);
  assert.equal(guardedPaid.players['p1'].drop.some((c) => c.id === 'bg-cyber-dragon'), true);
  assert.equal(guardedPaid.players['p1'].removedFromGameZone.some((c) => c.id === 'order-elementaria-sanctitude'), true);
});

test('Guardian Circle stays populated through battle checks and moves to Drop on END_ATTACK_STEP; Crest skips prompt without Cyber Dragon in Drop', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');

  // 1. Guardian Circle keeps guarded cards visible during damage resolution until END_ATTACK_STEP
  let s = createInitialRoom('r-gc-timing', '3333', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-valstrax');
  s.status = 'PLAYING';
  s.phase = 'BATTLE';
  s.activePlayerId = 'p2';
  s.currentTurn = 4;
  s.players['p1'].hand = [CARD_DATABASE['bg-tr-degarcop']];
  s.players['p1'].drop = [];
  s.players['p1'].damage = [];
  s.players['p1'].deck = [CARD_DATABASE['bg-cyber-dragon'], CARD_DATABASE['bg-cyber-core']];
  s.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    totalAttackerPower: 13000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    driveCount: 0,
    remainingDrives: 0,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
  };

  s = applyGameAction(s, 'p1', { type: 'DECLARE_GUARD', handCardIndices: [0] });
  assert.equal(s.players['p1'].guardianZone.length, 1);
  assert.equal(s.players['p1'].guardianZone[0].id, 'bg-tr-degarcop');
  assert.equal(s.players['p1'].drop.length, 0);

  s = applyGameAction(s, 'p2', { type: 'PERFORM_DAMAGE_CHECK' });
  assert.equal(s.currentAttack?.step, 'DONE');
  // Still visible on GC before END_ATTACK_STEP!
  assert.equal(s.players['p1'].guardianZone.length, 1);
  assert.equal(s.players['p1'].drop.length, 0);

  s = applyGameAction(s, 'p2', { type: 'END_ATTACK_STEP' });
  assert.equal(s.currentAttack, null);
  assert.equal(s.players['p1'].guardianZone.length, 0);
  assert.equal(s.players['p1'].drop.some((c) => c.id === 'bg-tr-degarcop'), true);

  // 2. Crest Cyber End Dragon does not open recycle prompt if Drop has 3+ bound but NO Cyber Dragon card
  let s2 = createInitialRoom('r-crest-no-cyber-drop', '4444', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-valstrax');
  s2.status = 'PLAYING';
  s2.phase = 'BATTLE';
  s2.activePlayerId = 'p1';
  s2.currentTurn = 4;
  s2.players['p1'].activeCrest = CARD_DATABASE['crest-cyber-end'];
  s2.players['p1'].boundThisTurnCount = 3;
  s2.players['p1'].drop = [CARD_DATABASE['bg-tr-degarcop'], CARD_DATABASE['bg-tr-ameliorate']];
  s2 = applyGameAction(s2, 'p1', { type: 'END_TURN' });
  assert.equal(Boolean(s2.pendingCyberEndCrestRecycle), false);
  assert.equal(s2.phase, 'END');
  s2 = applyGameAction(s2, 'p1', { type: 'COMPLETE_END_TURN' });
  assert.equal(s2.activePlayerId, 'p2');
});

test('Nations cleared (Stoicheia/Dark States/Lyrical), dual-nation Mikani kept, all filters preserved, and 18 DE cards (6 triggers + 11 Valstrax + 1 Sentinel) work', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');
  const { PREBUILT_DECKS, buildDeckCards } = await import('../src/data/decks');
  const { ALL_FILTER_NATIONS } = await import('../src/utils/deckFilter');

  // 1. Prebuilt decks only include Cyber Dragon, Valstrax, Luard, and Astroea
  assert.equal(PREBUILT_DECKS.some((d) => d.id === 'deck-dragon-empire'), false);
  assert.equal(PREBUILT_DECKS.some((d) => d.id === 'deck-dark-states'), false);
  assert.equal(PREBUILT_DECKS.some((d) => d.id === 'deck-lyrical-monasterio'), false);
  assert.equal(PREBUILT_DECKS.some((d) => d.id === 'deck-cyber-dragon'), true);
  assert.equal(PREBUILT_DECKS.some((d) => d.id === 'deck-valstrax'), true);
  assert.equal(PREBUILT_DECKS.some((d) => d.id === 'deck-keter-luard'), true);
  assert.equal(PREBUILT_DECKS.some((d) => d.id === 'deck-darkstates-astroea'), true);

  // 2. Nation filters retain all 7 options in DeckBuilder
  assert.equal(ALL_FILTER_NATIONS.includes('Dragon Empire'), true);
  assert.equal(ALL_FILTER_NATIONS.includes('Stoicheia'), true);
  assert.equal(ALL_FILTER_NATIONS.includes('Dark States'), true);
  assert.equal(ALL_FILTER_NATIONS.includes('Lyrical Monasterio'), true);
  assert.equal(ALL_FILTER_NATIONS.length, 7);

  // 3. Lyrical Monasterio remains cleared, Dark States has Almajestar cards (22), Stoicheia has 32 pure cards + dual-nation Maple, and Mikani is preserved
  const allCards = Object.values(CARD_DATABASE);
  assert.equal(allCards.filter((c) => c.nation === 'Dark States').length, 22);
  assert.equal(allCards.filter((c) => c.nation === 'Stoicheia' && !c.secondaryNation).length, 32);
  assert.equal(allCards.filter((c) => c.nation === 'Lyrical Monasterio').length, 0);
  const mikani = CARD_DATABASE['dual-go-ahead-mikani'];
  assert.ok(mikani);
  assert.equal(mikani.nation, 'Brandt Gate');
  assert.equal(mikani.secondaryNation, 'Dark States');
  const maple = CARD_DATABASE['sto-keter-maple'];
  assert.ok(maple);
  assert.equal(maple.nation, 'Stoicheia');
  assert.equal(maple.secondaryNation, 'Keter Sanctuary');

  // 4. All 18 Dragon Empire cards (6 triggers + 11 Valstrax cards + 1 Sentinel) exist with exact stats and scaled artwork paths
  const deCards = allCards.filter((c) => c.nation === 'Dragon Empire');
  assert.equal(deCards.length, 18);

  const builtValstrax = buildDeckCards('deck-valstrax');
  assert.equal(builtValstrax.rideDeck.length, 4);
  assert.equal(builtValstrax.mainDeck.length, 46);
  assert.equal(builtValstrax.mainDeck.filter((c) => c.cardType === 'TRIGGER_UNIT').length, 16);

  const expectedDe: Record<string, { power: number; shield: number; triggerType: string; image: string }> = {
    'de-tr-ot': {
      power: 5000,
      shield: 50000,
      triggerType: 'OVER',
      image: '/assets/aistudio/D-TPR-057TH__28Gold_29__28Sample_29_1f03be81.webp',
    },
    'de-tr-conduct-spark': {
      power: 5000,
      shield: 15000,
      triggerType: 'CRITICAL',
      image: '/assets/aistudio/D-BT01-063TH__28Sample_29_56c2a5ee.webp',
    },
    'de-tr-01': {
      power: 4000,
      shield: 15000,
      triggerType: 'CRITICAL',
      image: '/assets/aistudio/D-SS11-SIR19TH-SIR__28Sample_29_8faaf081.webp',
    },
    'de-tr-04': {
      power: 5000,
      shield: 15000,
      triggerType: 'HEAL',
      image: '/assets/aistudio/D-TPR-073TH__28Sample_29_89082537.webp',
    },
    'de-tr-02': {
      power: 4000,
      shield: 15000,
      triggerType: 'FRONT',
      image: '/assets/aistudio/D-SS11-SIR18TH-SIR__28Sample_29_dedca5a8.webp',
    },
    'de-tr-03': {
      power: 4000,
      shield: 5000,
      triggerType: 'DRAW',
      image: '/assets/aistudio/D-SS11-SIR20TH-SIR__28Sample_29_9f224a0f.webp',
    },
  };

  for (const [id, spec] of Object.entries(expectedDe)) {
    const card = CARD_DATABASE[id];
    assert.ok(card, `Missing uploaded Dragon Empire trigger ${id}`);
    assert.equal(card.power, spec.power);
    assert.equal(card.shield, spec.shield);
    assert.equal(card.triggerType, spec.triggerType);
    assert.equal(card.image, spec.image);
  }

  // 5. Prama (de-tr-02) & Flare Veil (de-tr-03) get +5000 Shield vs Grade 3+ VG; Burning Flail (de-tr-01) puts into Soul for +2000; Deviya (de-tr-ot) Stands Dragon Empire VG on Drive Check
  const room = createInitialRoom('r-de-triggers', '9001', 'p1', 'Player 1', 'deck-valstrax', 'p2', 'Player 2', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'BATTLE';
  room.activePlayerId = 'p1';
  room.players['p1'].vanguard = {
    instanceId: 'vg-p1-g3',
    card: { ...CARD_DATABASE['de-valstrax-g3'], grade: 3, power: 13000, critical: 1 },
    zone: 'VC',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  room.players['p2'].vanguard = {
    instanceId: 'vg-p2-g3',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  room.players['p2'].hand = [CARD_DATABASE['de-tr-02'], CARD_DATABASE['de-tr-03']];
  room.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    step: 'GUARD_STEP',
    driveCount: 2,
    remainingDrives: 0,
    totalAttackerPower: 23000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    isProtectedBySentinel: false,
  };
  const guardedRoom = applyGameAction(room, 'p2', { type: 'DECLARE_GUARD', handCardIndices: [0, 1] });
  // Prama (15k + 5k = 20k) + Flare Veil (5k + 5k = 10k) = +30k Shield -> 43000 total defender power
  assert.equal(guardedRoom.currentAttack?.guardedAmount, 30000);
  assert.equal(guardedRoom.currentAttack?.totalDefenderPower, 43000);

  // Deviya OT on Drive Check stands Dragon Empire VG
  room.activeTrigger = {
    triggerCard: CARD_DATABASE['de-tr-ot'],
    triggerType: 'OVER',
    isDamageCheck: false,
    recipientPlayerId: 'p1',
  };
  const afterOt = applyGameAction(room, 'p1', { type: 'RESOLVE_TRIGGER_TARGET', powerZone: 'VC' });
  assert.equal(afterOt.players['p1'].vanguard?.isRested, false);

  // Burning Flail post-boost Soul -> +2000 Power
  room.activeTrigger = null;
  room.players['p1'].rearguards.RC_BACK_CENTER = {
    instanceId: 'rg-flail',
    card: CARD_DATABASE['de-tr-01'],
    zone: 'RC_BACK_CENTER',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  room.currentAttack = {
    attackerZone: 'VC',
    boostZone: 'RC_BACK_CENTER',
    targetZone: 'VC',
    step: 'DONE',
    driveCount: 2,
    remainingDrives: 0,
    totalAttackerPower: 17000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    isProtectedBySentinel: false,
  };
  let afterFlailAtk = applyGameAction(room, 'p1', { type: 'END_ATTACK_STEP' });
  assert.equal(afterFlailAtk.pendingBurningFlail?.boosterZone, 'RC_BACK_CENTER');
  afterFlailAtk = applyGameAction(afterFlailAtk, 'p1', { type: 'BURNING_FLAIL_CONFIRM', targetPowerZone: 'VC' });
  assert.equal(afterFlailAtk.players['p1'].rearguards.RC_BACK_CENTER, null);
  assert.ok(afterFlailAtk.players['p1'].soul.some((c) => c.id === 'de-tr-01'));
  assert.equal(afterFlailAtk.players['p1'].vanguard?.tempPower, 2000);
});

test('Bugfix: bg-cyber-eternal-light called from Soul to RC while Stridden (Grade 4) and end-of-battle CC work cleanly', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');
  const room = createInitialRoom('r-eternal-stride', '5501', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'RIDE';
  room.currentTurn = 6;
  room.activePlayerId = 'p1';

  const p1 = room.players['p1'];
  const p2 = room.players['p2'];
  p1.activeCrest = CARD_DATABASE['crest-cyber-end'];
  p1.vanguard = {
    instanceId: 'vg-end',
    card: CARD_DATABASE['bg-cyber-end-dragon'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  p2.vanguard = {
    instanceId: 'vg-opp',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  p1.hand = [CARD_DATABASE['bg-cyber-end-dragon']];
  p1.soul = [CARD_DATABASE['bg-cyber-dragon'], CARD_DATABASE['bg-cyber-eternal-light']];
  p1.drop = [];
  p1.damage = [
    { card: CARD_DATABASE['bg-cyber-core'], isFaceUp: false },
    { card: CARD_DATABASE['bg-cyber-dragon'], isFaceUp: false },
  ];

  // 1. Stride into Heoswarog -> queuePostStrideFollowups triggers pendingCyberSoulCall for Eternal Light in Soul
  const heosIdx = (p1.gZone || []).findIndex((c) => c.id.startsWith('gunit-heoswarog'));
  assert.ok(heosIdx !== -1);
  let state = applyGameAction(room, 'p1', {
    type: 'PERFORM_STRIDE',
    gZoneIndex: heosIdx,
    discardHandIndices: [0],
  });
  assert.ok(state.players['p1'].vanguard?.card.id.startsWith('gunit-heoswarog'));
  // Both CYBER_END_ON_STRIDE (0 CB -> unactivatable) and CYBER_SOUL_CALL (activatable) trigger simultaneously on Stride
  const soulCallEntry = state.pendingSimultaneousSkills?.find((sk) => sk.kind === 'CYBER_SOUL_CALL');
  const strideSkillEntry = state.pendingSimultaneousSkills?.find((sk) => sk.kind === 'CYBER_END_ON_STRIDE');
  assert.ok(soulCallEntry);
  assert.ok(strideSkillEntry);
  state = applyGameAction(state, 'p1', { type: 'SELECT_SIMULTANEOUS_SKILL', skillId: soulCallEntry.id });
  assert.equal(state.pendingCyberSoulCall?.soulIndex, 1);

  // 2. Confirm calling Eternal Light from Soul to RC while Stridden G4 VG
  state = applyGameAction(state, 'p1', {
    type: 'CYBER_SOUL_CALL_CONFIRM',
    otherSoulIndex: 0,
    targetRcZone: 'RC_FRONT_LEFT',
  });
  assert.equal(state.pendingCyberSoulCall, null);
  assert.equal(state.players['p1'].rearguards.RC_FRONT_LEFT?.card.id, 'bg-cyber-eternal-light');
  // Skip remaining CYBER_END_ON_STRIDE (still 0 CB) before proceeding to Battle
  if (state.pendingSimultaneousSkills && state.pendingSimultaneousSkills.length > 0) {
    state = applyGameAction(state, 'p1', { type: 'SKIP_SIMULTANEOUS_SKILL', skillId: state.pendingSimultaneousSkills[0].id });
  }

  // 3. Battle with Eternal Light while 2+ damage are face-down -> triggers pendingCyberEternalLightCc at end of battle
  state.phase = 'BATTLE';
  state = applyGameAction(state, 'p1', { type: 'START_ATTACK', attackerZone: 'RC_FRONT_LEFT', targetZone: 'VC' });
  state = applyGameAction(state, 'p2', { type: 'PASS_GUARD' });
  state = applyGameAction(state, 'p1', { type: 'PERFORM_DAMAGE_CHECK' });
  state.currentAttack!.step = 'DONE';
  const beforeEndAtk = applyGameAction(state, 'p1', { type: 'END_ATTACK_STEP' });
  assert.equal(beforeEndAtk.pendingCyberEternalLightCc?.zone, 'RC_FRONT_LEFT');

  // Skip CC -> clears cleanly without looping
  const afterSkip = applyGameAction(beforeEndAtk, 'p1', { type: 'CYBER_ETERNAL_LIGHT_CC_CONFIRM', confirm: false });
  assert.equal(afterSkip.pendingCyberEternalLightCc, null);
  assert.equal(afterSkip.players['p1'].rearguards.RC_FRONT_LEFT?.card.id, 'bg-cyber-eternal-light');
  assert.equal(afterSkip.players['p1'].damage[0].isFaceUp, false);

  // Confirm CC -> puts Eternal Light into soul and counter-charges 1
  const afterConfirm = applyWithCost(applyGameAction, beforeEndAtk, 'p1', { type: 'CYBER_ETERNAL_LIGHT_CC_CONFIRM', confirm: true });
  assert.equal(afterConfirm.pendingCyberEternalLightCc, null);
  assert.equal(afterConfirm.players['p1'].rearguards.RC_FRONT_LEFT, null);
  assert.equal(afterConfirm.players['p1'].damage[0].isFaceUp, true);
  assert.ok(afterConfirm.players['p1'].soul.some((c) => c.id === 'bg-cyber-eternal-light'));
});

test('Valstrax Ride-line: G0 draw, G1 Search + Shroud protection, G2 Rode-upon -> Ruined Pinnacle, and G3 Place Drop Call', async () => {
  const { applyGameAction, createInitialRoom, isProtectedFromOpponentChoice } = await import('../src/utils/gameLogic');
  const room = createInitialRoom('r-val-rideline', '7001', 'p1', 'Player 1', 'deck-valstrax', 'p2', 'Player 2', 'deck-cyber-dragon');
  room.status = 'PLAYING';
  room.phase = 'RIDE';
  room.firstPlayerId = 'p2'; // p1 goes second!
  room.activePlayerId = 'p1';
  room.currentTurn = 2;

  const p1 = room.players['p1'];
  p1.hand = [CARD_DATABASE['de-valstrax-g2']];
  p1.deck = [CARD_DATABASE['de-tr-01'], CARD_DATABASE['de-ludroth-g1'], CARD_DATABASE['de-ruined-pinnacle-g3']];
  p1.drop = [];

  // 1. Ride G1 Valstrax over G0 -> going-second draw 1 + pendingValstraxG1Search
  const g1RideIdx = p1.rideDeck.findIndex((c) => c.id === 'de-valstrax-g1');
  let state = applyGameAction(room, 'p1', {
    type: 'RIDE_FROM_RIDE_DECK',
    rideDeckIndex: g1RideIdx,
    discardHandIndex: 0,
  });
  assert.ok(state.pendingValstraxG1Search);
  assert.equal(state.players['p1'].hand.length, 1); // 1 - 1 + 1 (going-second G0 draw)

  const ludDeckIdx = state.players['p1'].deck.findIndex((c) => c.id === 'de-ludroth-g1');
  state = applyGameAction(state, 'p1', {
    type: 'VALSTRAX_G1_SEARCH_CONFIRM',
    deckIndex: ludDeckIdx,
    targetRcZone: 'RC_BACK_LEFT',
  });
  assert.equal(state.pendingValstraxG1Search, null);
  assert.equal(state.players['p1'].rearguards.RC_BACK_LEFT?.card.id, 'de-ludroth-g1');
  assert.equal(state.players['p1'].rearguards.RC_BACK_LEFT?.cannotBeChosenOppTurns, 1);
  assert.equal(isProtectedFromOpponentChoice(state.players['p1'], 'RC_BACK_LEFT'), true);

  // Shroud persists through opponent's turn and clears when opponent ends turn
  state.phase = 'BATTLE';
  state.activePlayerId = 'p2';
  state = applyGameAction(state, 'p2', { type: 'END_TURN' });
  assert.equal(state.phase, 'END');
  state = applyGameAction(state, 'p2', { type: 'COMPLETE_END_TURN' });
  assert.equal(state.activePlayerId, 'p1');
  assert.equal(state.players['p1'].rearguards.RC_BACK_LEFT?.cannotBeChosenOppTurns, 0);
  assert.equal(isProtectedFromOpponentChoice(state.players['p1'], 'RC_BACK_LEFT'), false);

  // 2. Ride G2 then G3 Base Valstrax -> G2 Rode-upon chains into G3 Place
  state.phase = 'RIDE';
  state.players['p1'].hasRiddenThisTurn = false;
  state.players['p1'].vanguard = {
    instanceId: 'vg-g2',
    card: CARD_DATABASE['de-valstrax-g2'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  state.players['p1'].soul = [CARD_DATABASE['de-valstrax-g1']];
  state.players['p1'].hand = [CARD_DATABASE['de-tr-02']];
  state.players['p1'].drop = [CARD_DATABASE['de-epioth-g1']];
  state.players['p1'].deck = [CARD_DATABASE['de-ruined-pinnacle-g3'], CARD_DATABASE['de-tr-04']];

  const g3RideIdx = state.players['p1'].rideDeck.findIndex((c) => c.id === 'de-valstrax-g3');
  state = applyGameAction(state, 'p1', {
    type: 'RIDE_FROM_RIDE_DECK',
    rideDeckIndex: g3RideIdx,
    discardHandIndex: 0,
  });
  state = resolveSimSkill(state, 'p1', 'VALSTRAX_G2_RODE');
  assert.ok(state.pendingValstraxG2Rode);

  const pinIdx = state.players['p1'].deck.findIndex((c) => c.id === 'de-ruined-pinnacle-g3');
  state = applyWithCost(applyGameAction, state, 'p1', {
    type: 'VALSTRAX_G2_RODE_CONFIRM',
    source: 'DECK',
    index: pinIdx,
  });
  assert.equal(state.pendingValstraxG2Rode, null);
  assert.ok(state.players['p1'].orderZone.some((c) => c.id === 'de-ruined-pinnacle-g3'));
  state = resolveSimSkill(state, 'p1', 'VALSTRAX_G3_PLACE');
  assert.ok(state.pendingValstraxG3Place);

  const epIdx = state.players['p1'].drop.findIndex((c) => c.id === 'de-epioth-g1');
  state = applyWithCost(applyGameAction, state, 'p1', {
    type: 'VALSTRAX_G3_PLACE_CONFIRM',
    dropIndex: epIdx,
    targetRcZone: 'RC_BACK_RIGHT',
  });
  assert.equal(state.pendingValstraxG3Place, null);
  assert.equal(state.players['p1'].rearguards.RC_BACK_RIGHT?.card.id, 'de-epioth-g1');
});

test('Valstrax G3 Attack, Ludroth G1, Epioth G1 (CC 1/turn), King Ludroth (2-card hand guard restriction & zero extra buff on RC call)', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');
  const room = createInitialRoom('r-val-g3-atk', '7002', 'p1', 'Player 1', 'deck-valstrax', 'p2', 'Player 2', 'deck-cyber-dragon');
  room.status = 'PLAYING';
  room.phase = 'BATTLE';
  room.currentTurn = 5;
  room.activePlayerId = 'p1';

  const p1 = room.players['p1'];
  const p2 = room.players['p2'];
  p1.vanguard = { instanceId: 'vg-val', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  p2.vanguard = { instanceId: 'vg-opp', card: CARD_DATABASE['bg-cyber-end-dragon'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };

  p1.damage = [
    { card: CARD_DATABASE['de-tr-01'], isFaceUp: true },
    { card: CARD_DATABASE['de-tr-02'], isFaceUp: true },
  ];
  p1.soul = [CARD_DATABASE['de-valstrax-g2'], CARD_DATABASE['de-valstrax-g1']];
  p1.deck = [CARD_DATABASE['de-tr-04'], CARD_DATABASE['de-tr-02'], CARD_DATABASE['de-tr-03']];
  p1.hand = [];
  p1.rearguards = {
    RC_FRONT_LEFT: { instanceId: 'fl', card: CARD_DATABASE['de-ludroth-king'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_FRONT_RIGHT: { instanceId: 'fr', card: CARD_DATABASE['de-ludroth-g1'], zone: 'RC_FRONT_RIGHT', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_BACK_LEFT: { instanceId: 'bl', card: CARD_DATABASE['de-epioth-g1'], zone: 'RC_BACK_LEFT', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_BACK_CENTER: { instanceId: 'bc', card: CARD_DATABASE['de-valstrax-g1'], zone: 'RC_BACK_CENTER', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_BACK_RIGHT: null,
  };
  p2.rearguards.RC_BACK_CENTER = { instanceId: 'opp-bc', card: CARD_DATABASE['bg-cyber-dragon'], zone: 'RC_BACK_CENTER', isRested: false, tempPower: 0, tempCritical: 0 };
  p2.hand = [CARD_DATABASE['bg-tr-degarcop'], CARD_DATABASE['bg-tr-enpyro']];

  // 1. King Ludroth RC attack -> SB(1) calls Ludroth G1 from Drop with NO extra power buff
  p1.drop = [CARD_DATABASE['de-ludroth-g1']];
  let state = applyGameAction(room, 'p1', { type: 'START_ATTACK', attackerZone: 'RC_FRONT_LEFT', targetZone: 'VC' });
  assert.ok(state.pendingKingLudrothAttack);
  state = applyWithCost(applyGameAction, state, 'p1', { type: 'KING_LUDROTH_ATTACK_CONFIRM', dropIndex: 0, targetRcZone: 'RC_BACK_RIGHT' });
  assert.equal(state.pendingKingLudrothAttack, null);
  assert.equal(state.players['p1'].rearguards.RC_BACK_RIGHT?.card.id, 'de-ludroth-g1');
  assert.equal(state.players['p1'].rearguards.RC_BACK_RIGHT?.tempPower, 0);
  state = applyGameAction(state, 'p2', { type: 'PASS_GUARD' });
  state = applyGameAction(state, 'p1', { type: 'PERFORM_DAMAGE_CHECK' });
  state.currentAttack!.step = 'DONE';
  state = applyGameAction(state, 'p1', { type: 'END_ATTACK_STEP' });

  // 2. Valstrax Base G3 VG attacks -> put 5 RGs to soul -> +10k, retire opp back row, Drive +1!
  state = applyGameAction(state, 'p1', { type: 'START_ATTACK', attackerZone: 'VC', targetZone: 'VC' });
  assert.ok(state.pendingValstraxVgAttack);
  assert.equal(state.pendingValstraxVgAttack?.minRgs, 2);

  state = applyWithCost(applyGameAction, state, 'p1', {
    type: 'VALSTRAX_VG_ATTACK_CONFIRM',
    rcZones: ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'],
  });
  assert.equal(state.pendingValstraxVgAttack, null);
  assert.equal(state.players['p2'].rearguards.RC_BACK_CENTER, null); // retired opp back row!
  assert.equal(state.currentAttack?.driveCount, 3); // 2 + 1 Drive from 5 RGs!
  // Two Ludroth G1 auto-drew 2 cards & +10k Power to VG! +10k (Valstrax) +10k (2x Ludroth G1) = +20k so far!
  assert.equal(state.players['p1'].hand.length, 2);
  assert.equal(state.players['p1'].vanguard?.tempPower, 20000);

  // Prompted for Epioth (SB2 -> +5k & CC1) + King Ludroth (CB1 -> 2+ hand guard restriction)
  assert.ok(state.pendingValstraxSoulSkills);
  const choices = state.pendingValstraxSoulSkills!.items.map((it) => ({ skillType: it.skillType, cardId: it.cardId, activate: true }));
  state = applyWithCost(applyGameAction, state, 'p1', { type: 'VALSTRAX_SOUL_SKILL_CONFIRM', choices });
  assert.equal(state.pendingValstraxSoulSkills, null);
  assert.equal(state.players['p1'].vanguard?.tempPower, 25000); // +5k more from Epioth!
  assert.equal(state.players['p2'].guardMinHandCardsThisTurn, 2);

  // Guard step: 1-card guard from hand must be rejected, 2-card guard accepted!
  const rejectedSingle = applyGameAction(state, 'p2', { type: 'DECLARE_GUARD', handCardIndices: [0] });
  assert.equal(rejectedSingle.currentAttack?.step, 'GUARD_STEP');
  assert.equal(rejectedSingle.players['p2'].guardianZone.length, 0);

  const acceptedDouble = applyGameAction(state, 'p2', { type: 'DECLARE_GUARD', handCardIndices: [0, 1] });
  assert.equal(acceptedDouble.currentAttack?.step, 'DRIVE_STEP');
  assert.equal(acceptedDouble.players['p2'].guardianZone.length, 2);
});

test('Valstrax Divine Skill -> Wrath Valstrax, Ruined Pinnacles (Persona +5k & 5-dmg CB discount), Restand SB(5) & Velocidrome Drive +1', async () => {
  const { applyGameAction, createInitialRoom, calculateUnitPower } = await import('../src/utils/gameLogic');
  const room = createInitialRoom('r-val-wrath', '7003', 'p1', 'Player 1', 'deck-valstrax', 'p2', 'Player 2', 'deck-cyber-dragon');
  room.status = 'PLAYING';
  room.phase = 'MAIN';
  room.currentTurn = 6;
  room.activePlayerId = 'p1';

  const p1 = room.players['p1'];
  const p2 = room.players['p2'];
  p1.vanguard = { instanceId: 'vg-base', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  p2.vanguard = { instanceId: 'vg-opp', card: CARD_DATABASE['bg-cyber-end-dragon'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  p1.damage = [
    { card: CARD_DATABASE['de-tr-01'], isFaceUp: false },
    { card: CARD_DATABASE['de-tr-02'], isFaceUp: false },
    { card: CARD_DATABASE['de-tr-03'], isFaceUp: false },
    { card: CARD_DATABASE['de-tr-04'], isFaceUp: false },
    { card: CARD_DATABASE['de-ludroth-g1'], isFaceUp: false }, // 5 face-down damage!
  ];
  p1.deck = [CARD_DATABASE['de-valstrax-g3-wrath'], CARD_DATABASE['de-tr-01'], CARD_DATABASE['de-tr-04'], CARD_DATABASE['de-tr-02'], CARD_DATABASE['de-tr-03']];
  p1.drop = [CARD_DATABASE['de-epioth-g1'], CARD_DATABASE['de-ludroth-king']];
  p1.orderZone = [CARD_DATABASE['de-ruined-pinnacle-g3'], CARD_DATABASE['de-ruined-pinnacle-g2']];
  p1.soul = [
    CARD_DATABASE['de-valstrax-g2'],
    CARD_DATABASE['de-valstrax-g1'],
    CARD_DATABASE['de-valstrax-g0'],
    CARD_DATABASE['de-velocidrome'],
  ];
  p1.hand = [CARD_DATABASE['de-valstrax-g3-wrath']];

  // Normal ride of Wrath Valstrax should be blocked BEFORE Divine Skill
  const blockedNormalRide = applyGameAction({ ...room, phase: 'RIDE' }, 'p1', { type: 'RIDE_FROM_HAND', handIndex: 0 });
  assert.equal(blockedNormalRide.players['p1'].vanguard?.card.id, 'de-valstrax-g3');

  // 1. Activate Divine Skill -> Rides Wrath Valstrax in [Stand], Persona Ride activates (+5k extra from Pinnacle G3 CONT/AUTO = 28k on VG!)
  let state = applyGameAction(room, 'p1', { type: 'VALSTRAX_DIVINE_SKILL_PROMPT' });
  assert.ok(state.pendingValstraxG3Divine);
  state = applyGameAction(state, 'p1', { type: 'VALSTRAX_DIVINE_SKILL_CONFIRM', source: 'DECK', index: 0 });
  assert.equal(state.players['p1'].vanguard?.card.id, 'de-valstrax-g3-wrath');
  assert.equal(state.players['p1'].divineSkillUsedThisGame, true);
  assert.equal(state.players['p1'].hasRiddenWrathValstrax, true);
  assert.equal(state.players['p1'].personaRideActive, true);
  // 13k base + 10k Persona + 5k Ruined Pinnacle G3 = 28,000!
  assert.equal(calculateUnitPower(state.players['p1'].vanguard!, 'VC', state.players['p1'], true), 28000);
  state = applyGameAction(state, 'p1', { type: 'CLOSE_REVEALED_CARD' });

  // 2. Wrath ACT with 0 face-up damage works thanks to Ruined Pinnacle G2 (5 damage -> Valstrax VG skills cost CB-1)!
  state = applyGameAction(state, 'p1', { type: 'VALSTRAX_WRATH_ACT_PROMPT' });
  assert.ok(state.pendingValstraxWrathAct);
  state = applyWithCost(applyGameAction, state, 'p1', {
    type: 'VALSTRAX_WRATH_ACT_CONFIRM',
    source: 'DROP',
    index: 0,
    targetRcZone: 'RC_BACK_LEFT',
  });
  assert.equal(state.players['p1'].rearguards.RC_BACK_LEFT?.card.id, 'de-epioth-g1');

  // Ruined Pinnacle G3 ACT (SB2) + G2 ACT (CB1 discounted? No, G2 Pinnacle only discounts Valstrax VG skills, so check G3 SB2 call!)
  state = applyGameAction(state, 'p1', { type: 'RUINED_PINNACLE_ACT_PROMPT', variant: 'G3' });
  assert.ok(state.pendingRuinedPinnacleAct);
  // Note Drop has de-ludroth-king (G2) and whatever SB1 dropped
  state.players['p1'].drop.push(CARD_DATABASE['de-ludroth-g1']);
  const g1DropIdx = state.players['p1'].drop.findIndex((c) => c.id === 'de-ludroth-g1');
  state = applyWithCost(applyGameAction, state, 'p1', {
    type: 'RUINED_PINNACLE_ACT_CONFIRM',
    variant: 'G3',
    dropIndex: g1DropIdx,
    targetRcZone: 'RC_FRONT_LEFT',
  });
  assert.equal(state.players['p1'].rearguards.RC_FRONT_LEFT?.card.id, 'de-ludroth-g1');

  // 3. Battle: Wrath VG attacks -> Velocidrome Soul Call -> put 5 RGs to Soul -> Restand SB(5) (including Velocidrome) -> Velocidrome Drive +1!
  state.phase = 'BATTLE';
  state.players['p1'].rearguards = {
    RC_FRONT_LEFT: { instanceId: 'r1', card: CARD_DATABASE['de-ludroth-g1'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_FRONT_RIGHT: { instanceId: 'r2', card: CARD_DATABASE['de-epioth-g1'], zone: 'RC_FRONT_RIGHT', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_BACK_LEFT: { instanceId: 'r3', card: CARD_DATABASE['de-ludroth-king'], zone: 'RC_BACK_LEFT', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_BACK_CENTER: { instanceId: 'r4', card: CARD_DATABASE['de-valstrax-g1'], zone: 'RC_BACK_CENTER', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_BACK_RIGHT: { instanceId: 'r5', card: CARD_DATABASE['de-valstrax-g2'], zone: 'RC_BACK_RIGHT', isRested: false, tempPower: 0, tempCritical: 0 },
  };
  state.players['p1'].soul = [CARD_DATABASE['de-velocidrome']];
  state.players['p1'].damage[0].isFaceUp = true; // 1 face-up for Velocidrome CB(1)

  state = applyGameAction(state, 'p1', { type: 'START_ATTACK', attackerZone: 'VC', targetZone: 'VC' });
  state = resolveSimSkill(state, 'p1', 'VALSTRAX_VG_ATTACK');
  assert.ok(state.pendingValstraxVgAttack);
  assert.equal(state.pendingValstraxVgAttack?.variant, 'WRATH_G3');
  state = applyWithCost(applyGameAction, state, 'p1', {
    type: 'VALSTRAX_VG_ATTACK_CONFIRM',
    rcZones: ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'],
  });
  // Decline Epioth/King Ludroth sub-prompts so all 6 soul cards stay for SB(5)!
  if (state.pendingValstraxSoulSkills) {
    state = applyWithCost(applyGameAction, state, 'p1', {
      type: 'VALSTRAX_SOUL_SKILL_CONFIRM',
      choices: state.pendingValstraxSoulSkills.items.map((it) => ({ skillType: it.skillType, cardId: it.cardId, activate: false })),
    });
  }
  // Velocidrome Soul Call now sees open RCs and calls +5,000 Power!
  if (state.pendingVelocidromeSoulCall) {
    const veloIdx = state.players['p1'].soul.findIndex((c) => c.id === 'de-velocidrome');
    state = applyWithCost(applyGameAction, state, 'p1', { type: 'VELOCIDROME_SOUL_CALL_CONFIRM', soulIndex: veloIdx, targetRcZone: 'RC_FRONT_LEFT' });
    assert.equal(state.players['p1'].rearguards.RC_FRONT_LEFT?.tempPower, 5000);
  }

  // Push Velocidrome into Soul so we SB(5) it for Restand!
  state.players['p1'].soul.push(CARD_DATABASE['de-velocidrome']);
  state.currentAttack!.step = 'DONE';
  state = applyGameAction(state, 'p1', { type: 'END_ATTACK_STEP' });
  assert.ok(state.pendingValstraxWrathRestand);

  const veloSoulIdx = state.players['p1'].soul.findIndex((c) => c.id === 'de-velocidrome');
  const otherSoul = state.players['p1'].soul.map((_, idx) => idx).filter((i) => i !== veloSoulIdx).slice(0, 4);
  state = applyWithCost(applyGameAction, state, 'p1', {
    type: 'VALSTRAX_WRATH_RESTAND_CONFIRM',
    confirm: true,
    soulIndices: [veloSoulIdx, ...otherSoul],
  });
  assert.equal(state.players['p1'].vanguard?.isRested, false);
  assert.equal(state.players['p1'].vgDriveModifierThisTurn, -1);
  assert.ok(state.pendingVelocidromeEndBattle);

  state = applyWithCost(applyGameAction, state, 'p1', { type: 'VELOCIDROME_END_BATTLE_CONFIRM', confirm: true });
  assert.equal(state.pendingVelocidromeEndBattle, null);
  assert.equal(state.currentAttack, null);
  assert.equal(state.players['p1'].vgDriveModifierThisTurn, 0); // -1 + 1 = 0!
});

test('Bot AI operates Valstrax deck skills and obeys King Ludroth 2-card hand guard restriction', async () => {
  const { createInitialRoom } = await import('../src/utils/gameLogic');
  const { getBotAction } = await import('../src/utils/botAi');
  const room = createInitialRoom('r-val-bot', '7004', 'p1', 'Player 1', 'deck-valstrax', 'bot-player', 'AI', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'MAIN';
  room.activePlayerId = 'bot-player';

  const bot = room.players['bot-player'];
  bot.vanguard = { instanceId: 'vg-bot', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  bot.damage = [
    { card: CARD_DATABASE['de-tr-01'], isFaceUp: true },
    { card: CARD_DATABASE['de-tr-02'], isFaceUp: true },
    { card: CARD_DATABASE['de-tr-03'], isFaceUp: true },
    { card: CARD_DATABASE['de-tr-04'], isFaceUp: true },
  ];
  bot.hand = [];
  bot.deck = [CARD_DATABASE['de-valstrax-g3-wrath']];

  assert.equal(getBotAction(room, 'bot-player')?.type, 'VALSTRAX_DIVINE_SKILL_PROMPT');

  // Guard restriction test: 2 cards needed when guarding
  room.activePlayerId = 'p1';
  room.phase = 'BATTLE';
  bot.guardMinHandCardsThisTurn = 2;
  bot.hand = [CARD_DATABASE['de-tr-01'], CARD_DATABASE['de-tr-02']];
  room.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    totalAttackerPower: 28000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    driveCount: 2,
    remainingDrives: 2,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
  };
  const guardAct = getBotAction(room, 'bot-player');
  assert.equal(guardAct?.type, 'DECLARE_GUARD');
  if (guardAct?.type === 'DECLARE_GUARD') {
    assert.ok(guardAct.handCardIndices.length >= 2);
  }
});

test('Bugfixes: Eternal Light Soul cancel, Velocidrome Soul timing at attack start, and multi-copy Velocidrome Drive +N', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');
  const { getBotAction } = await import('../src/utils/botAi');

  // 1. Eternal Light Cyber Dragon Soul Call cancel (`confirm: false`) clears prompt & prevents re-trigger
  const cyberRoom = createInitialRoom('r-eternal-cancel', '9101', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-valstrax');
  cyberRoom.status = 'PLAYING';
  cyberRoom.phase = 'RIDE';
  cyberRoom.currentTurn = 6;
  cyberRoom.activePlayerId = 'p1';
  const cp1 = cyberRoom.players['p1'];
  cp1.activeCrest = CARD_DATABASE['crest-cyber-end'];
  cp1.vanguard = {
    instanceId: 'vg-end',
    card: CARD_DATABASE['bg-cyber-end-dragon'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  cyberRoom.players['p2'].vanguard = {
    instanceId: 'vg-opp',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  cp1.hand = [CARD_DATABASE['bg-cyber-end-dragon']];
  cp1.soul = [CARD_DATABASE['bg-cyber-dragon'], CARD_DATABASE['bg-cyber-eternal-light']];
  cp1.drop = [];

  const heosIdx = (cp1.gZone || []).findIndex((c) => c.id.startsWith('gunit-heoswarog'));
  let cState = applyGameAction(cyberRoom, 'p1', {
    type: 'PERFORM_STRIDE',
    gZoneIndex: heosIdx,
    discardHandIndices: [0],
  });
  const cSoulEntry = cState.pendingSimultaneousSkills?.find((sk) => sk.kind === 'CYBER_SOUL_CALL');
  assert.ok(cSoulEntry);
  cState = applyGameAction(cState, 'p1', { type: 'SELECT_SIMULTANEOUS_SKILL', skillId: cSoulEntry.id });
  assert.ok(cState.pendingCyberSoulCall);

  // Cancel even if otherSoulIndex/targetRcZone happen to be supplied or omitted
  cState = applyGameAction(cState, 'p1', {
    type: 'CYBER_SOUL_CALL_CONFIRM',
    confirm: false,
    otherSoulIndex: 0,
    targetRcZone: 'RC_FRONT_LEFT',
  });
  assert.equal(cState.pendingCyberSoulCall, null);
  assert.equal(cState.players['p1'].cyberEternalLightPromptedThisTurn, true);
  assert.equal(cState.players['p1'].cyberEternalLightSoulUsedThisTurn, false);
  assert.equal(cState.players['p1'].rearguards.RC_FRONT_LEFT, null);
  assert.equal(cState.players['p1'].soul.length, 2);

  // 2. Velocidrome Skill 1: starting on RC and sucked into Soul by Valstrax VG MUST NOT trigger pendingVelocidromeSoulCall
  const valRoom1 = createInitialRoom('r-velo-rc-suck', '9102', 'p1', 'Player 1', 'deck-valstrax', 'p2', 'Player 2', 'deck-cyber-dragon');
  valRoom1.status = 'PLAYING';
  valRoom1.phase = 'BATTLE';
  valRoom1.currentTurn = 6;
  valRoom1.activePlayerId = 'p1';
  valRoom1.players['p1'].vanguard = {
    instanceId: 'vg-wrath',
    card: CARD_DATABASE['de-valstrax-g3-wrath'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  valRoom1.players['p2'].vanguard = {
    instanceId: 'vg-opp',
    card: CARD_DATABASE['bg-cyber-end-dragon'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  valRoom1.players['p1'].damage = [{ card: CARD_DATABASE['de-tr-01'], isFaceUp: true }];
  valRoom1.players['p1'].soul = [CARD_DATABASE['de-valstrax-g1']]; // NO Velocidrome in Soul at attack start!
  valRoom1.players['p1'].rearguards = {
    RC_FRONT_LEFT: { instanceId: 'rg-velo', card: CARD_DATABASE['de-velocidrome'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_FRONT_RIGHT: { instanceId: 'rg-lud', card: CARD_DATABASE['de-valstrax-g2'], zone: 'RC_FRONT_RIGHT', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_BACK_LEFT: { instanceId: 'rg-g1', card: CARD_DATABASE['de-valstrax-g1'], zone: 'RC_BACK_LEFT', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_BACK_CENTER: null,
    RC_BACK_RIGHT: null,
  };

  let vState1 = applyGameAction(valRoom1, 'p1', { type: 'START_ATTACK', attackerZone: 'VC', targetZone: 'VC' });
  assert.equal(vState1.currentAttack?.velocidromeSoulEligibleAtAttack, false);
  assert.ok(vState1.pendingValstraxVgAttack);
  vState1 = applyWithCost(applyGameAction, vState1, 'p1', {
    type: 'VALSTRAX_VG_ATTACK_CONFIRM',
    rcZones: ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT'],
  });
  // Velocidrome is now in Soul, yet MUST NOT prompt because it was on RC & not in Soul at attack declaration!
  assert.ok(vState1.players['p1'].soul.some((c) => c.id === 'de-velocidrome'));
  assert.equal(Boolean(vState1.pendingVelocidromeSoulCall), false);

  // 2b. Contrast: if Velocidrome IS already in Soul at START_ATTACK (and none on RC), it DOES trigger!
  const valRoom2 = createInitialRoom('r-velo-already-soul', '9103', 'p1', 'Player 1', 'deck-valstrax', 'p2', 'Player 2', 'deck-cyber-dragon');
  valRoom2.status = 'PLAYING';
  valRoom2.phase = 'BATTLE';
  valRoom2.currentTurn = 6;
  valRoom2.activePlayerId = 'p1';
  valRoom2.players['p1'].vanguard = {
    instanceId: 'vg-wrath',
    card: CARD_DATABASE['de-valstrax-g3-wrath'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  valRoom2.players['p2'].vanguard = {
    instanceId: 'vg-opp',
    card: CARD_DATABASE['bg-cyber-end-dragon'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  valRoom2.players['p1'].damage = [{ card: CARD_DATABASE['de-tr-01'], isFaceUp: true }];
  valRoom2.players['p1'].soul = [CARD_DATABASE['de-velocidrome']];
  valRoom2.players['p1'].rearguards = {
    RC_FRONT_LEFT: { instanceId: 'rg-1', card: CARD_DATABASE['de-valstrax-g1'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_FRONT_RIGHT: { instanceId: 'rg-2', card: CARD_DATABASE['de-valstrax-g2'], zone: 'RC_FRONT_RIGHT', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_BACK_LEFT: { instanceId: 'rg-3', card: CARD_DATABASE['de-valstrax-g0'], zone: 'RC_BACK_LEFT', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_BACK_CENTER: null,
    RC_BACK_RIGHT: null,
  };
  let vState2 = applyGameAction(valRoom2, 'p1', { type: 'START_ATTACK', attackerZone: 'VC', targetZone: 'VC' });
  vState2 = resolveSimSkill(vState2, 'p1', 'VELOCIDROME_SOUL_CALL');
  assert.ok(vState2.pendingVelocidromeSoulCall);

  // 3. Velocidrome Skill 2: 2 copies SB'd for Wrath Valstrax Restand -> CB(2) grants Drive +2 (and King Ludroth SB doesn't count!)
  const multiRoom = createInitialRoom('r-velo-multi', '9104', 'p1', 'Player 1', 'deck-valstrax', 'bot-player', 'AI', 'deck-valstrax');
  multiRoom.status = 'PLAYING';
  multiRoom.phase = 'BATTLE';
  multiRoom.currentTurn = 6;
  multiRoom.activePlayerId = 'p1';
  const mp1 = multiRoom.players['p1'];
  mp1.vanguard = { instanceId: 'vg-wrath', card: CARD_DATABASE['de-valstrax-g3-wrath'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  multiRoom.players['bot-player'].vanguard = { instanceId: 'vg-opp-g3', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  mp1.damage = [
    { card: CARD_DATABASE['de-tr-01'], isFaceUp: true },
    { card: CARD_DATABASE['de-tr-02'], isFaceUp: true },
    { card: CARD_DATABASE['de-tr-03'], isFaceUp: true },
  ];
  // First verify King Ludroth SB'ing a Velocidrome does NOT increment velocidromeSbForWrathCount
  mp1.soul = [
    CARD_DATABASE['de-velocidrome'],
    CARD_DATABASE['de-velocidrome'],
    CARD_DATABASE['de-velocidrome'],
    CARD_DATABASE['de-valstrax-g1'],
    CARD_DATABASE['de-valstrax-g2'],
    CARD_DATABASE['de-valstrax-g0'],
  ];
  mp1.drop = [CARD_DATABASE['de-ludroth-g1']];
  mp1.rearguards.RC_FRONT_LEFT = { instanceId: 'kl', card: CARD_DATABASE['de-ludroth-king'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 };
  let mState = applyGameAction(multiRoom, 'p1', { type: 'START_ATTACK', attackerZone: 'RC_FRONT_LEFT', targetZone: 'VC' });
  mState = applyWithCost(applyGameAction, mState, 'p1', { type: 'KING_LUDROTH_ATTACK_CONFIRM', dropIndex: 0, targetRcZone: 'RC_FRONT_RIGHT' });
  assert.equal(mState.players['p1'].velocidromeSbForWrathCount || 0, 0);
  mState = applyGameAction(mState, 'bot-player', { type: 'PASS_GUARD' });
  mState = applyGameAction(mState, 'p1', { type: 'PERFORM_DAMAGE_CHECK' });
  mState.currentAttack!.step = 'DONE';
  mState = applyGameAction(mState, 'p1', { type: 'END_ATTACK_STEP' });

  // Now Wrath Valstrax attacks with 5 RGs to unlock Restand, and pays SB(5) including 2 Velocidromes
  mState.players['p1'].rearguards = {
    RC_FRONT_LEFT: { instanceId: 'r1', card: CARD_DATABASE['de-valstrax-g1'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_FRONT_RIGHT: { instanceId: 'r2', card: CARD_DATABASE['de-valstrax-g2'], zone: 'RC_FRONT_RIGHT', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_BACK_LEFT: { instanceId: 'r3', card: CARD_DATABASE['de-valstrax-g0'], zone: 'RC_BACK_LEFT', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_BACK_CENTER: { instanceId: 'r4', card: CARD_DATABASE['de-valstrax-g1'], zone: 'RC_BACK_CENTER', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_BACK_RIGHT: { instanceId: 'r5', card: CARD_DATABASE['de-valstrax-g2'], zone: 'RC_BACK_RIGHT', isRested: false, tempPower: 0, tempCritical: 0 },
  };
  mState = applyGameAction(mState, 'p1', { type: 'START_ATTACK', attackerZone: 'VC', targetZone: 'VC' });
  mState = resolveSimSkill(mState, 'p1', 'VALSTRAX_VG_ATTACK');
  if (mState.pendingVelocidromeSoulCall) {
    mState = applyGameAction(mState, 'p1', { type: 'VELOCIDROME_SOUL_CALL_CONFIRM' });
  }
  mState = resolveSimSkill(mState, 'p1', 'VALSTRAX_VG_ATTACK');
  assert.ok(mState.pendingValstraxVgAttack);
  mState = applyWithCost(applyGameAction, mState, 'p1', {
    type: 'VALSTRAX_VG_ATTACK_CONFIRM',
    rcZones: ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'],
  });
  if (mState.pendingVelocidromeSoulCall) {
    mState = applyGameAction(mState, 'p1', { type: 'VELOCIDROME_SOUL_CALL_CONFIRM' });
  }
  mState.currentAttack!.step = 'DONE';
  mState = applyGameAction(mState, 'p1', { type: 'END_ATTACK_STEP' });
  assert.ok(mState.pendingValstraxWrathRestand);

  // Pick 2 Velocidromes + 3 other cards in soul
  const veloIndices = mState.players['p1'].soul
    .map((c, idx) => ({ c, idx }))
    .filter(({ c }) => c.id === 'de-velocidrome')
    .slice(0, 2)
    .map(({ idx }) => idx);
  const nonVeloIndices = mState.players['p1'].soul
    .map((c, idx) => ({ c, idx }))
    .filter(({ c }) => c.id !== 'de-velocidrome')
    .slice(0, 3)
    .map(({ idx }) => idx);
  assert.equal(veloIndices.length, 2);
  assert.equal(nonVeloIndices.length, 3);

  mState = applyWithCost(applyGameAction, mState, 'p1', {
    type: 'VALSTRAX_WRATH_RESTAND_CONFIRM',
    confirm: true,
    soulIndices: [...veloIndices, ...nonVeloIndices],
  });
  assert.equal(mState.pendingVelocidromeEndBattle?.count, 2);
  assert.equal(mState.players['p1'].vgDriveModifierThisTurn, -1);

  // Activate both copies with CB(2) -> Drive -1 + 2 = +1!
  mState = applyWithCost(applyGameAction, mState, 'p1', {
    type: 'VELOCIDROME_END_BATTLE_CONFIRM',
    confirm: true,
    activateCount: 2,
  });
  assert.equal(mState.pendingVelocidromeEndBattle, null);
  assert.equal(mState.players['p1'].vgDriveModifierThisTurn, 1);
  assert.equal(mState.players['p1'].damage.filter((d) => d.isFaceUp).length, 0);

  // Also check Bot AI picks activateCount: 2 when count === 2 and 2 face-up damage available
  const botCheckState = {
    ...multiRoom,
    activePlayerId: 'bot-player',
    pendingVelocidromeEndBattle: { playerId: 'bot-player', count: 2 },
  };
  botCheckState.players['bot-player'].damage = [
    { card: CARD_DATABASE['de-tr-01'], isFaceUp: true },
    { card: CARD_DATABASE['de-tr-02'], isFaceUp: true },
  ];
  const botEndAct = getBotAction(botCheckState, 'bot-player');
  assert.deepEqual(botEndAct, { type: 'VELOCIDROME_END_BATTLE_CONFIRM', confirm: true, activateCount: 2 });
});

test('Sparkle Rejector Dragon replaces Elementaria in Dragon Empire decks and follows unit Sentinel + Ludroth guard rules', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');
  const { buildDeckCards } = await import('../src/data/decks');
  const { DEFAULT_SAMPLE_DECK } = await import('../src/utils/deckStorage');

  const sparkle = CARD_DATABASE['de-sparkle-rejector'];
  assert.ok(sparkle);
  assert.equal(sparkle.grade, 1);
  assert.equal(sparkle.power, 6000);
  assert.equal(sparkle.shield, 0);
  assert.equal(sparkle.isSentinel, true);
  assert.equal(sparkle.nation, 'Dragon Empire');
  assert.equal(sparkle.image, '/assets/aistudio/D-CP06-FR06TH-FR__28Sample_29_a38e60ed.webp');

  const valstraxDeck = buildDeckCards('deck-valstrax');
  assert.equal(valstraxDeck.mainDeck.filter((c) => c.id.startsWith('de-sparkle-rejector')).length, 1);
  assert.equal(valstraxDeck.mainDeck.some((c) => c.id.startsWith('order-elementaria-sanctitude')), false);

  assert.equal(DEFAULT_SAMPLE_DECK.mainDeckCardIds.filter((id) => id === 'de-sparkle-rejector').length, 1);
  assert.equal(DEFAULT_SAMPLE_DECK.mainDeckCardIds.includes('order-elementaria-sanctitude'), false);

  // Case A: Unit Sentinel with another card in hand requires discarding 1 hand card; missing discard does NOT activate Sentinel
  const makeGuardRoom = (handCards: any[], guardMinHandCardsThisTurn = 0) => {
    const room = createInitialRoom('r-sparkle', '5555', 'p1', 'Player 1', 'deck-valstrax', 'p2', 'Player 2', 'deck-valstrax');
    room.status = 'PLAYING';
    room.phase = 'BATTLE';
    room.currentTurn = 4;
    room.activePlayerId = 'p1';
    room.players['p2'].hand = handCards;
    room.players['p2'].guardMinHandCardsThisTurn = guardMinHandCardsThisTurn;
    room.currentAttack = {
      attackerZone: 'VC',
      targetZone: 'VC',
      step: 'GUARD_STEP',
      driveCount: 2,
      remainingDrives: 0,
      totalAttackerPower: 33000,
      totalDefenderPower: 13000,
      guardedAmount: 0,
      isProtectedBySentinel: false,
    };
    return room;
  };

  const missingCostRoom = makeGuardRoom([sparkle, CARD_DATABASE['de-tr-01']]);
  const noCostResult = applyGameAction(missingCostRoom, 'p2', {
    type: 'DECLARE_GUARD',
    handCardIndices: [0],
    interceptZones: [],
  });
  assert.equal(noCostResult.currentAttack?.isProtectedBySentinel, false);
  assert.equal(noCostResult.players['p2'].hand.length, 1);

  // Case B: Unit Sentinel with valid discardForSentinelIndex activates Sentinel & drops discarded card
  const paidCostRoom = makeGuardRoom([sparkle, CARD_DATABASE['de-tr-01']]);
  const paidResult = applyGameAction(paidCostRoom, 'p2', {
    type: 'DECLARE_GUARD',
    handCardIndices: [0],
    interceptZones: [],
    discardForSentinelIndex: 0, // Index in remaining hand after handCardIndices[0] is removed
  });
  assert.equal(paidResult.currentAttack?.isProtectedBySentinel, true);
  assert.equal(paidResult.currentAttack?.sentinelCardName, sparkle.name);
  assert.equal(paidResult.players['p2'].hand.length, 0);
  assert.equal(paidResult.players['p2'].drop.some((c) => c.id === 'de-tr-01'), true);

  // Case C: Unit Sentinel as the LAST card in hand activates for FREE
  const lastCardRoom = makeGuardRoom([sparkle]);
  const freeResult = applyGameAction(lastCardRoom, 'p2', {
    type: 'DECLARE_GUARD',
    handCardIndices: [0],
    interceptZones: [],
  });
  assert.equal(freeResult.currentAttack?.isProtectedBySentinel, true);
  assert.equal(freeResult.players['p2'].hand.length, 0);

  // Case D: King Ludroth 2+ hand card guard restriction blocks 1-card hand guard, allows 2-card guard
  const ludrothRoom = makeGuardRoom([sparkle, CARD_DATABASE['de-tr-01'], CARD_DATABASE['de-tr-02']], 2);
  const blockedLudroth = applyGameAction(ludrothRoom, 'p2', {
    type: 'DECLARE_GUARD',
    handCardIndices: [0],
    interceptZones: [],
    discardForSentinelIndex: 0,
  });
  assert.equal(blockedLudroth.players['p2'].hand.length, 3);
  assert.equal(blockedLudroth.currentAttack?.isProtectedBySentinel, false);

  const validLudroth = applyGameAction(ludrothRoom, 'p2', {
    type: 'DECLARE_GUARD',
    handCardIndices: [0, 1],
    interceptZones: [],
    discardForSentinelIndex: 0,
  });
  assert.equal(validLudroth.currentAttack?.isProtectedBySentinel, true);
  assert.equal(validLudroth.players['p2'].hand.length, 0);
});

test('Single-step paidCost resolves costs inline without opening duplicate pendingCostPrompt', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');

  // 1. CYBER_SOUL_CALL_CONFIRM with explicit paidCost.sbIndices resolves in one step
  const r1 = createInitialRoom('r-paid-cyber', '6001', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-valstrax');
  r1.status = 'PLAYING';
  r1.phase = 'MAIN';
  r1.activePlayerId = 'p1';
  r1.currentTurn = 4;
  r1.players['p1'].soul = [
    CARD_DATABASE['bg-cyber-core'],
    CARD_DATABASE['bg-cyber-eternal-light'],
    CARD_DATABASE['bg-cyber-dragon'],
  ];
  r1.pendingCyberSoulCall = {
    playerId: 'p1',
    soulIndex: 1,
    card: CARD_DATABASE['bg-cyber-eternal-light'],
  };
  const s1 = applyGameAction(r1, 'p1', {
    type: 'CYBER_SOUL_CALL_CONFIRM',
    confirm: true,
    targetRcZone: 'RC_FRONT_LEFT',
    paidCost: { sbIndices: [2] },
  });
  assert.equal(s1.pendingCostPrompt, null);
  assert.equal(s1.pendingCyberSoulCall, null);
  assert.equal(s1.players['p1'].rearguards.RC_FRONT_LEFT?.card.id, 'bg-cyber-eternal-light');
  assert.equal(s1.players['p1'].drop.some((c) => c.id === 'bg-cyber-dragon'), true);
  assert.equal(s1.players['p1'].soul.length, 1);

  // 2. VALSTRAX_VG_ATTACK_CONFIRM with paidCost.cbIndices pays exact damage index without prompt
  const r2 = createInitialRoom('r-paid-val-atk', '6002', 'p1', 'Player 1', 'deck-valstrax', 'p2', 'Player 2', 'deck-valstrax');
  r2.status = 'PLAYING';
  r2.phase = 'BATTLE';
  r2.activePlayerId = 'p1';
  r2.currentTurn = 5;
  r2.players['p1'].vanguard = {
    instanceId: 'vg-val',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  r2.players['p1'].rearguards = {
    RC_FRONT_LEFT: { instanceId: 'r1', card: CARD_DATABASE['de-valstrax-g1'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_FRONT_RIGHT: { instanceId: 'r2', card: CARD_DATABASE['de-valstrax-g2'], zone: 'RC_FRONT_RIGHT', isRested: false, tempPower: 0, tempCritical: 0 },
    RC_BACK_LEFT: null,
    RC_BACK_CENTER: null,
    RC_BACK_RIGHT: null,
  };
  r2.players['p1'].damage = [
    { card: CARD_DATABASE['de-tr-01'], isFaceUp: true },
    { card: CARD_DATABASE['de-tr-02'], isFaceUp: true },
  ];
  r2.pendingValstraxVgAttack = { playerId: 'p1', variant: 'BASE_G3', minRgs: 2 };
  r2.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    step: 'GUARD_STEP',
    driveCount: 2,
    remainingDrives: 2,
    totalAttackerPower: 13000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    isProtectedBySentinel: false,
  };
  const s2 = applyGameAction(r2, 'p1', {
    type: 'VALSTRAX_VG_ATTACK_CONFIRM',
    rcZones: ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'],
    paidCost: { cbIndices: [1] },
  });
  assert.equal(s2.pendingCostPrompt, null);
  assert.equal(s2.pendingValstraxVgAttack, null);
  assert.equal(s2.players['p1'].damage[0].isFaceUp, true);
  assert.equal(s2.players['p1'].damage[1].isFaceUp, false);

  // 3. HEOSWAROG_ATTACK_CONFIRM with paidCost.cbIndices pays exact damage index without prompt
  const r3 = createInitialRoom('r-paid-heos', '6003', 'p1', 'Player 1', 'deck-cyber-dragon', 'p2', 'Player 2', 'deck-valstrax');
  r3.status = 'PLAYING';
  r3.phase = 'BATTLE';
  r3.activePlayerId = 'p1';
  r3.currentTurn = 6;
  r3.players['p1'].vanguard = {
    instanceId: 'vg-heos',
    card: CARD_DATABASE['gunit-heoswarog'],
    zone: 'VC',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
    heartCard: CARD_DATABASE['bg-cyber-end-dragon'],
  };
  r3.players['p1'].drop = [CARD_DATABASE['bg-cyber-twin']];
  r3.players['p1'].damage = [
    { card: CARD_DATABASE['bg-cyber-core'], isFaceUp: true },
    { card: CARD_DATABASE['bg-cyber-dragon'], isFaceUp: true },
  ];
  r3.pendingHeoswarogAttack = { playerId: 'p1' };
  const fdGIdx = r3.players['p1'].gZone!.findIndex((c) => !c.isFaceUp);
  const s3 = applyGameAction(r3, 'p1', {
    type: 'HEOSWAROG_ATTACK_CONFIRM',
    bindDropIndices: [0],
    flipGZoneIndex: fdGIdx,
    paidCost: { cbIndices: [1] },
  });
  assert.equal(s3.pendingCostPrompt, null);
  assert.equal(s3.pendingHeoswarogAttack, null);
  assert.equal(s3.players['p1'].damage[0].isFaceUp, true);
  assert.equal(s3.players['p1'].damage[1].isFaceUp, false);

  // 4. VALSTRAX_WRATH_RESTAND_CONFIRM with paidCost.sbIndices skips pendingCostPrompt
  const r4 = createInitialRoom('r-paid-wrath', '6004', 'p1', 'Player 1', 'deck-valstrax', 'p2', 'Player 2', 'deck-valstrax');
  r4.status = 'PLAYING';
  r4.phase = 'BATTLE';
  r4.activePlayerId = 'p1';
  r4.currentTurn = 6;
  r4.players['p1'].vanguard = {
    instanceId: 'vg-wrath',
    card: CARD_DATABASE['de-valstrax-g3-wrath'],
    zone: 'VC',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  r4.players['p1'].soul = [
    CARD_DATABASE['de-valstrax-g0'],
    CARD_DATABASE['de-valstrax-g1'],
    CARD_DATABASE['de-valstrax-g2'],
    CARD_DATABASE['de-valstrax-g3'],
    CARD_DATABASE['de-tr-01'],
  ];
  r4.pendingValstraxWrathRestand = { playerId: 'p1', attackerZone: 'VC' };
  const s4 = applyGameAction(r4, 'p1', {
    type: 'VALSTRAX_WRATH_RESTAND_CONFIRM',
    confirm: true,
    soulIndices: [],
    paidCost: { sbIndices: [0, 1, 2, 3, 4] },
  });
  assert.equal(s4.pendingCostPrompt, null);
  assert.equal(s4.pendingValstraxWrathRestand, null);
  assert.equal(s4.players['p1'].vanguard?.isRested, false);
  assert.equal(s4.players['p1'].soul.length, 0);
});

test('Master Bot AI tracks public info, computes deck trigger stats, preserves Sentinel/Persona, and respects Ludroth/Wrath rules', async () => {
  const { createInitialRoom } = await import('../src/utils/gameLogic');
  const { getBotAction, inferOpponentHand, computeDeckTriggerStats, scoreBoardUnit } = await import('../src/utils/botAi');

  const room = createInitialRoom('r-master-bot', '7001', 'p1', 'Player 1', 'deck-valstrax', 'bot-player', 'Bot', 'deck-valstrax');
  room.status = 'PLAYING';

  // 1. Trigger probability tracker accurately counts triggers
  room.players['bot-player'].deck = [
    CARD_DATABASE['de-tr-01'],
    CARD_DATABASE['de-tr-02'],
    CARD_DATABASE['de-tr-ot'],
    CARD_DATABASE['de-valstrax-g2'],
  ];
  const stats = computeDeckTriggerStats(room.players['bot-player']);
  assert.equal(stats.remainingDeck, 4);
  assert.equal(stats.remainingTriggers, 3);
  assert.equal(stats.hasOverTrigger, true);
  assert.equal(stats.triggerRatio, 0.75);

  // 2. Opponent hand inference observes spent sentinels & known draws from logs
  room.players['p1'].drop = [CARD_DATABASE['de-sparkle-rejector']];
  room.players['p1'].hand = [CARD_DATABASE['de-valstrax-g3'], CARD_DATABASE['de-tr-01'], CARD_DATABASE['de-sparkle-rejector']];
  room.logs = [
    {
      id: 'log-1',
      timestamp: Date.now(),
      playerId: 'p1',
      playerName: 'Player 1',
      message: 'ค้นหาการ์ด สปาร์คเคิลรีเจคเตอร์•ดราก้อน นำขึ้นมือ',
      type: 'SKILL',
    },
  ];
  const inferred = inferOpponentHand(room, 'bot-player', room.players['p1']);
  assert.equal(inferred.observedSentinelsSpent, 1);
  assert.equal(inferred.knownSentinels, 1);
  assert.equal(inferred.estimatedSentinelProbability, 0.95);

  // 3. scoreBoardUnit assigns higher value to Persona-booster/key G2 attackers than vanilla G0 triggers
  const botField = room.players['bot-player'];
  const kingUnit: FieldUnit = {
    instanceId: 'k1',
    card: CARD_DATABASE['de-ludroth-king'],
    zone: 'RC_FRONT_LEFT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  const triggerUnit: FieldUnit = {
    instanceId: 't1',
    card: CARD_DATABASE['de-tr-01'],
    zone: 'RC_FRONT_LEFT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  assert.ok(scoreBoardUnit(kingUnit, 'RC_FRONT_LEFT', botField, true) > scoreBoardUnit(triggerUnit, 'RC_FRONT_LEFT', botField, true));

  // 4. Bot Ride discard preserves Sentinel (Sparkle Rejector) and Persona G3 when a non-essential duplicate/trigger exists
  room.phase = 'RIDE';
  room.activePlayerId = 'bot-player';
  room.currentTurn = 2;
  botField.vanguard = {
    instanceId: 'bot-vg',
    card: CARD_DATABASE['de-valstrax-g0'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  botField.rideDeck = [CARD_DATABASE['de-valstrax-g1'], CARD_DATABASE['de-valstrax-g2'], CARD_DATABASE['de-valstrax-g3']];
  botField.hand = [
    CARD_DATABASE['de-sparkle-rejector'], // idx 0: Sentinel (keep!)
    CARD_DATABASE['de-valstrax-g3'],      // idx 1: Persona Ride target (keep!)
    CARD_DATABASE['de-tr-03'],            // idx 2: Draw trigger 5k shield (discard candidate)
  ];
  const rideAction = getBotAction(room, 'bot-player');
  assert.ok(rideAction && rideAction.type === 'RIDE_FROM_RIDE_DECK');
  assert.equal((rideAction as any).discardHandIndex, 2);

  // 5. Bot Guard satisfies King Ludroth 2+ hand card restriction
  room.phase = 'BATTLE';
  room.activePlayerId = 'p1';
  botField.guardMinHandCardsThisTurn = 2;
  botField.damage = [
    { card: CARD_DATABASE['de-tr-01'], isFaceUp: true },
    { card: CARD_DATABASE['de-tr-02'], isFaceUp: true },
    { card: CARD_DATABASE['de-tr-03'], isFaceUp: true },
    { card: CARD_DATABASE['de-tr-04'], isFaceUp: true },
  ];
  botField.vanguard = {
    instanceId: 'bot-vg-g3',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  botField.hand = [
    CARD_DATABASE['de-tr-01'], // 15k
    CARD_DATABASE['de-tr-02'], // 15k (+5k vs G3 = 20k)
  ];
  room.players['p1'].vanguard = {
    instanceId: 'p1-vg-g3',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: true,
    tempPower: 0,
    tempCritical: 1,
  };
  room.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    step: 'GUARD_STEP',
    driveCount: 2,
    remainingDrives: 0,
    totalAttackerPower: 28000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    isProtectedBySentinel: false,
  };
  const guardAction = getBotAction(room, 'bot-player');
  assert.ok(guardAction && guardAction.type === 'DECLARE_GUARD');
  assert.ok((guardAction as any).handCardIndices.length >= 2);

  // 6. Bot handles pendingEsperarideaStand multi-zone restand cleanly via ESPERARIDEA_STAND_CONFIRM_MULTI
  const espRoom = createInitialRoom('r-esp-bot', '7002', 'p1', 'Player 1', 'deck-valstrax', 'bot-player', 'Bot', 'deck-valstrax');
  espRoom.status = 'PLAYING';
  espRoom.phase = 'BATTLE';
  espRoom.activePlayerId = 'bot-player';
  espRoom.players['bot-player'].soul = [CARD_DATABASE['de-valstrax-g0'], CARD_DATABASE['de-valstrax-g1']];
  espRoom.players['bot-player'].rearguards.RC_FRONT_LEFT = {
    instanceId: 'esp-1',
    card: CARD_DATABASE['de-ludroth-king'],
    zone: 'RC_FRONT_LEFT',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  espRoom.players['bot-player'].rearguards.RC_FRONT_RIGHT = {
    instanceId: 'esp-2',
    card: CARD_DATABASE['de-ludroth-king'],
    zone: 'RC_FRONT_RIGHT',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  espRoom.pendingEsperarideaStand = {
    playerId: 'bot-player',
    zone: 'RC_FRONT_LEFT',
    candidateZones: ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'],
  };
  const espAct = getBotAction(espRoom, 'bot-player');
  assert.ok(espAct && espAct.type === 'ESPERARIDEA_STAND_CONFIRM_MULTI');
  assert.deepEqual((espAct as any).chosenZones, ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT']);

  // 7. Wrath Valstrax Bot reserves 5 Soul for Restand instead of spending SB(2) on Epioth when Soul === 5
  const wrathRoom = createInitialRoom('r-wrath-reserve', '7003', 'p1', 'Player 1', 'deck-valstrax', 'bot-player', 'Bot', 'deck-valstrax');
  wrathRoom.status = 'PLAYING';
  wrathRoom.phase = 'BATTLE';
  wrathRoom.activePlayerId = 'bot-player';
  wrathRoom.players['bot-player'].vanguard = {
    instanceId: 'vg-wrath-bot',
    card: CARD_DATABASE['de-valstrax-g3-wrath'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  wrathRoom.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    step: 'GUARD_STEP',
    driveCount: 2,
    remainingDrives: 2,
    totalAttackerPower: 28000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    isProtectedBySentinel: false,
    valstraxWrathCanRestand: true,
    wrathRestandResolved: false,
  };
  wrathRoom.players['bot-player'].soul = [
    CARD_DATABASE['de-valstrax-g0'],
    CARD_DATABASE['de-valstrax-g1'],
    CARD_DATABASE['de-valstrax-g2'],
    CARD_DATABASE['de-valstrax-g3'],
    CARD_DATABASE['de-epioth-g1'],
  ];
  wrathRoom.pendingValstraxSoulSkills = {
    playerId: 'bot-player',
    items: [{ skillType: 'EPIOTH', cardId: 'de-epioth-g1', cardName: CARD_DATABASE['de-epioth-g1'].name }],
  };
  const soulAct = getBotAction(wrathRoom, 'bot-player');
  assert.ok(soulAct && soulAct.type === 'VALSTRAX_SOUL_SKILL_CONFIRM');
  assert.equal((soulAct as any).choices[0].activate, false);
});

test('Liafall (keter-luard-g2) and Painkiller Angel draw skills pay SB(1) cleanly without runtime errors', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');

  // 1. Liafall rode upon by Dragheart, Luard (G3) -> sets pendingLuardG2Rode & confirms draw 1 both inline and via applyWithCost
  const liaRoom = createInitialRoom('r-lia-draw', '8001', 'p1', 'Player 1', 'deck-keter-luard', 'p2', 'Player 2', 'deck-valstrax');
  liaRoom.status = 'PLAYING';
  liaRoom.phase = 'RIDE';
  liaRoom.activePlayerId = 'p1';
  liaRoom.currentTurn = 5;
  liaRoom.players['p1'].vanguard = {
    instanceId: 'vg-lia-g2',
    card: CARD_DATABASE['keter-luard-g2'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  liaRoom.players['p1'].soul = [CARD_DATABASE['keter-luard-g0'], CARD_DATABASE['keter-luard-g1']];
  liaRoom.players['p1'].rideDeck = [CARD_DATABASE['keter-luard-g3']];
  liaRoom.players['p1'].hand = [CARD_DATABASE['keter-morfessa']];
  liaRoom.players['p1'].deck = [CARD_DATABASE['keter-abyssal-owl'], CARD_DATABASE['keter-semias']];

  const afterRide = applyGameAction(liaRoom, 'p1', {
    type: 'RIDE_FROM_RIDE_DECK',
    rideDeckIndex: 0,
    discardHandIndex: 0,
  });
  assert.ok(afterRide.pendingLuardG2Rode, 'Riding G3 Luard over Liafall must set pendingLuardG2Rode');

  // Test inline paidCost (TwoStepCostShell UI flow)
  const handBeforeLia = afterRide.players['p1'].hand.length;
  const soulBeforeLia = afterRide.players['p1'].soul.length;
  const afterLiaInline = applyGameAction(afterRide, 'p1', {
    type: 'KETER_LUARD_G2_RODE_CONFIRM',
    confirm: true,
    paidCost: { sbIndices: [0] },
  });
  assert.equal(afterLiaInline.pendingLuardG2Rode, null);
  assert.equal(afterLiaInline.players['p1'].hand.length, handBeforeLia + 1);
  assert.equal(afterLiaInline.players['p1'].soul.length, soulBeforeLia - 1);

  // Also test fallback prompt flow via applyWithCost (when paidCost omitted)
  const afterLiaFallback = applyWithCost(applyGameAction, afterRide, 'p1', {
    type: 'KETER_LUARD_G2_RODE_CONFIRM',
    confirm: true,
  });
  assert.equal(afterLiaFallback.pendingLuardG2Rode, null);
  assert.equal(afterLiaFallback.players['p1'].hand.length, handBeforeLia + 1);
  assert.equal(afterLiaFallback.players['p1'].soul.length, soulBeforeLia - 1);

  // 2. Painkiller Angel (keter-painkiller-angel) boost end -> sets pendingPainkillerBoost & pays SB(1) + retires self -> draws 1
  const painRoom = createInitialRoom('r-pain-draw', '8002', 'p1', 'Player 1', 'deck-keter-luard', 'p2', 'Player 2', 'deck-valstrax');
  painRoom.status = 'PLAYING';
  painRoom.phase = 'BATTLE';
  painRoom.activePlayerId = 'p1';
  painRoom.currentTurn = 5;
  painRoom.players['p1'].vanguard = {
    instanceId: 'vg-luard',
    card: CARD_DATABASE['keter-luard-g3'],
    zone: 'VC',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  painRoom.players['p1'].rearguards.RC_BACK_CENTER = {
    instanceId: 'rc-painkiller',
    card: CARD_DATABASE['keter-painkiller-angel'],
    zone: 'RC_BACK_CENTER',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  painRoom.players['p1'].soul = [CARD_DATABASE['keter-luard-g0']];
  painRoom.players['p1'].hand = [];
  painRoom.players['p1'].deck = [CARD_DATABASE['keter-semias']];
  painRoom.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    boostZone: 'RC_BACK_CENTER',
    boostUnitInstanceId: 'rc-painkiller',
    boostPowerContributed: 8000,
    totalAttackerPower: 21000,
    totalDefenderPower: 13000,
    driveCount: 2,
    remainingDrives: 0,
    step: 'DONE',
    guardedAmount: 0,
    isProtectedBySentinel: false,
  };

  const afterEndAtk = applyGameAction(painRoom, 'p1', { type: 'END_ATTACK_STEP' });
  assert.ok(afterEndAtk.pendingPainkillerBoost, 'END_ATTACK_STEP with Painkiller booster must queue pendingPainkillerBoost');

  const afterPainConfirm = applyGameAction(afterEndAtk, 'p1', {
    type: 'KETER_PAINKILLER_CONFIRM',
    confirm: true,
    paidCost: { sbIndices: [0] },
  });
  assert.equal(afterPainConfirm.pendingPainkillerBoost, null);
  assert.equal(afterPainConfirm.players['p1'].rearguards.RC_BACK_CENTER, null);
  assert.equal(afterPainConfirm.players['p1'].soul.length, 0);
  assert.equal(afterPainConfirm.players['p1'].hand.length, 1);
  assert.equal(afterPainConfirm.players['p1'].hand[0].id, 'keter-semias');
  assert.equal(afterPainConfirm.players['p1'].drop.some((c) => c.id === 'keter-painkiller-angel'), true);
});

test('Morfessa (keter-morfessa) Ritual 3 syncs board +5000 power, blocks guard until resolved, and cleans up battle buff', async () => {
  const {
    applyGameAction,
    createInitialRoom,
    getEffectiveDropGrade,
    hasRitual,
    countRitualGrade1InDrop,
  } = await import('../src/utils/gameLogic');

  assert.equal(getEffectiveDropGrade(CARD_DATABASE['keter-morfessa']), 1);

  const room = createInitialRoom('r-morfessa', '8003', 'p1', 'Player 1', 'deck-keter-luard', 'p2', 'Player 2', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'BATTLE';
  room.activePlayerId = 'p1';
  room.currentTurn = 7;

  const p1 = room.players['p1'];
  const p2 = room.players['p2'];

  p1.activeCrest = CARD_DATABASE['crest-dragheart-luard'];
  p1.activeCrests = [CARD_DATABASE['crest-dragheart-luard']];
  p1.vanguard = {
    instanceId: 'vg-luard-g3',
    card: CARD_DATABASE['keter-luard-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  p1.rearguards.RC_FRONT_LEFT = {
    instanceId: 'rc-morfessa',
    card: CARD_DATABASE['keter-morfessa'],
    zone: 'RC_FRONT_LEFT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  // 2 real Grade 1s + 1 Morfessa (G2 counting as G1 in Drop) => Ritual 3!
  p1.drop = [
    CARD_DATABASE['keter-abyssal-owl'],
    CARD_DATABASE['keter-painkiller-angel'],
    CARD_DATABASE['keter-morfessa'],
  ];
  assert.equal(countRitualGrade1InDrop(p1), 3);
  assert.equal(hasRitual(p1, 3), true);

  // 2 face-up cards in G Zone (+10000 front-row from Crest + enables Morfessa deck search)
  p1.gZone = [
    { ...CARD_DATABASE['gunit-dragdriver-luard'], isFaceUp: true },
    { ...CARD_DATABASE['gunit-dragdriver-luard'], isFaceUp: true },
  ];
  p1.damage = [{ card: CARD_DATABASE['keter-tr-alpacc'], isFaceUp: true }];
  p1.deck = [CARD_DATABASE['keter-semias'], CARD_DATABASE['keter-tr-alpacc']];

  p2.vanguard = {
    instanceId: 'opp-vg',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };

  // Morfessa base 10,000 + Crest (2 face-up G * 5,000 = 10,000) + Morfessa Ritual 3 (+5,000) = 25,000
  const afterAttack = applyGameAction(room, 'p1', {
    type: 'START_ATTACK',
    attackerZone: 'RC_FRONT_LEFT',
    targetZone: 'VC',
  });
  assert.ok(afterAttack.currentAttack);
  assert.equal(afterAttack.currentAttack?.totalAttackerPower, 25000);
  assert.equal(afterAttack.currentAttack?.morfessaBattlePowerBonus, 5000);
  assert.equal(afterAttack.players['p1'].rearguards.RC_FRONT_LEFT?.tempPower, 5000);
  assert.ok(afterAttack.pendingMorfessaAttack, 'Morfessa should prompt optional CB(1) search with >=2 face-up G Zone');

  // Guard / Pass Guard must be blocked while Morfessa's attack skill prompt is unresolved
  const blockedPass = applyGameAction(afterAttack, 'p2', { type: 'PASS_GUARD' });
  assert.equal(blockedPass.currentAttack?.step, 'GUARD_STEP');
  assert.ok(blockedPass.pendingMorfessaAttack);

  // Resolve Morfessa skill paying CB(1) and calling Semias to RC_FRONT_RIGHT
  const afterMorfConfirm = applyGameAction(afterAttack, 'p1', {
    type: 'KETER_MORFESSA_CONFIRM',
    confirm: true,
    chosenDeckIndex: 0,
    targetRcZone: 'RC_FRONT_RIGHT',
    paidCost: { cbIndices: [0] },
  });
  assert.equal(afterMorfConfirm.pendingMorfessaAttack, null);
  assert.equal(afterMorfConfirm.players['p1'].damage[0].isFaceUp, false);
  assert.equal(afterMorfConfirm.players['p1'].rearguards.RC_FRONT_RIGHT?.card.id, 'keter-semias');

  // Now PASS_GUARD succeeds and moves to DAMAGE_STEP
  const afterPass = applyGameAction(afterMorfConfirm, 'p2', { type: 'PASS_GUARD' });
  assert.equal(afterPass.currentAttack?.step, 'DAMAGE_STEP');

  // End battle cleans up Morfessa's battle-only +5000 tempPower
  const readyToEnd = {
    ...afterPass,
    currentAttack: { ...afterPass.currentAttack!, step: 'DONE' as const },
  };
  const afterEnd = applyGameAction(readyToEnd, 'p1', { type: 'END_ATTACK_STEP' });
  assert.equal(afterEnd.currentAttack, null);
  assert.equal(afterEnd.players['p1'].rearguards.RC_FRONT_LEFT?.tempPower, 0);
});

test('Luard Crest EOT strictly allows Critical Triggers only (rejects Heal/Draw/Front and auto-skips when no Crits in Drop)', () => {
  const room = createInitialRoom('test-luard-crest-eot', 'T1', 'p1', 'Player 1', 'deck-keter-luard', 'p2', 'P2', 'deck-valstrax');
  room.status = 'PLAYING';
  room.activePlayerId = 'p1';
  room.phase = 'BATTLE';

  const p1 = room.players['p1'];
  p1.activeCrest = CARD_DATABASE['crest-dragheart-luard'];
  p1.activeCrests = [CARD_DATABASE['crest-dragheart-luard']];
  p1.usedFreeStrideLuardThisTurn = true;
  p1.vanguard = {
    instanceId: 'vg-luard',
    card: CARD_DATABASE['keter-luard-g3'],
    zone: 'VC',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  p1.deck = [CARD_DATABASE['keter-semias'], CARD_DATABASE['keter-thesfalt']];

  // Drop has Heal + Draw + Front ONLY -> END_TURN must skip pendingLuardCrestEot
  p1.drop = [
    CARD_DATABASE['keter-tr-rikula'],
    CARD_DATABASE['keter-tr-prolobi'],
    CARD_DATABASE['keter-tr-alpacc'],
  ];
  let afterEndNoCrit = applyGameAction(room, 'p1', { type: 'END_TURN' });
  assert.ok(!afterEndNoCrit.pendingLuardCrestEot);
  assert.equal(afterEndNoCrit.phase, 'END');
  afterEndNoCrit = applyGameAction(afterEndNoCrit, 'p1', { type: 'COMPLETE_END_TURN' });
  assert.equal(afterEndNoCrit.activePlayerId, 'p2');

  // Now add a Critical Trigger to Drop -> END_TURN opens pendingLuardCrestEot
  p1.drop.push(CARD_DATABASE['keter-tr-zawaluf']);
  const afterEndWithCrit = applyGameAction(room, 'p1', { type: 'END_TURN' });
  assert.ok(afterEndWithCrit.pendingLuardCrestEot);
  assert.equal(afterEndWithCrit.pendingLuardCrestEot?.playerId, 'p1');

  // Trying to select Heal (idx 0), Draw (idx 1), or Front (idx 2) must be rejected
  assert.equal(
    applyGameAction(afterEndWithCrit, 'p1', { type: 'KETER_LUARD_CREST_EOT_CONFIRM', dropIndex: 0 }),
    afterEndWithCrit
  );
  assert.equal(
    applyGameAction(afterEndWithCrit, 'p1', { type: 'KETER_LUARD_CREST_EOT_CONFIRM', dropIndex: 1 }),
    afterEndWithCrit
  );
  assert.equal(
    applyGameAction(afterEndWithCrit, 'p1', { type: 'KETER_LUARD_CREST_EOT_CONFIRM', dropIndex: 2 }),
    afterEndWithCrit
  );

  // Selecting Critical Trigger (idx 3) succeeds: returns it to bottom of deck and draws 1 card, then enters END freeze before switching turn
  let afterConfirmCrit = applyGameAction(afterEndWithCrit, 'p1', {
    type: 'KETER_LUARD_CREST_EOT_CONFIRM',
    dropIndex: 3,
  });
  assert.equal(afterConfirmCrit.pendingLuardCrestEot, null);
  assert.equal(afterConfirmCrit.phase, 'END');
  afterConfirmCrit = applyGameAction(afterConfirmCrit, 'p1', { type: 'COMPLETE_END_TURN' });
  assert.equal(afterConfirmCrit.activePlayerId, 'p2');
  assert.equal(afterConfirmCrit.players['p1'].drop.some((c) => c.id === 'keter-tr-zawaluf'), false);
  assert.equal(afterConfirmCrit.players['p1'].deck[afterConfirmCrit.players['p1'].deck.length - 1]?.id, 'keter-tr-zawaluf');
});

test('Bot AI Critical Trigger rules: unguarded VG gives +10k to standing RG and +1 Crit to VC; guarded VG spreads 2 Crits across both front RGs', () => {
  const room = createInitialRoom(
    'test-bot-crit-targeting',
    'BOT',
    'player-human',
    'Human',
    'deck-valstrax',
    'bot-player',
    'Bot',
    'deck-keter-luard',
    undefined,
    undefined,
    'HARD'
  );
  room.status = 'PLAYING';
  room.activePlayerId = 'bot-player';
  room.phase = 'BATTLE';

  const bot = room.players['bot-player'];
  const human = room.players['player-human'];

  bot.vanguard = {
    instanceId: 'bot-vg',
    card: CARD_DATABASE['keter-luard-g3'],
    zone: 'VC',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  bot.rearguards.RC_FRONT_LEFT = {
    instanceId: 'bot-left',
    card: CARD_DATABASE['keter-morfessa'],
    zone: 'RC_FRONT_LEFT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  bot.rearguards.RC_FRONT_RIGHT = {
    instanceId: 'bot-right',
    card: CARD_DATABASE['keter-solemnize-dragon'],
    zone: 'RC_FRONT_RIGHT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  human.vanguard = {
    instanceId: 'hum-vg',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };

  // Case 1: Opponent did NOT guard Bot VG attack -> Power goes to standing RG, Crit goes to VC!
  const unguardedState: RoomState = {
    ...room,
    currentAttack: {
      attackerZone: 'VC',
      targetZone: 'VC',
      totalAttackerPower: 13000,
      totalDefenderPower: 13000,
      guardedAmount: 0,
      isProtectedBySentinel: false,
      step: 'DRIVE_STEP',
      driveCount: 2,
      remainingDrives: 1,
    },
    activeTrigger: {
      recipientPlayerId: 'bot-player',
      triggerType: 'CRITICAL',
      triggerCard: CARD_DATABASE['keter-tr-zawaluf'],
      isDamageCheck: false,
    },
  };
  const unguardedAction = getBotAction(unguardedState, 'bot-player');
  assert.equal(unguardedAction?.type, 'RESOLVE_TRIGGER_TARGET');
  if (unguardedAction?.type === 'RESOLVE_TRIGGER_TARGET') {
    assert.ok(
      unguardedAction.powerZone === 'RC_FRONT_LEFT' || unguardedAction.powerZone === 'RC_FRONT_RIGHT',
      'Power should go to a standing Rear-guard on unguarded VC'
    );
    assert.equal(unguardedAction.criticalZone, 'VC', 'Critical must go to VC when opponent did not guard');
  }

  // Case 2: Opponent GUARDED Bot VG attack and Bot pulls 2 Critical Triggers -> spreads 1 Crit + 10k to Left AND Right!
  const guardedState1: RoomState = {
    ...room,
    players: {
      ...room.players,
      'player-human': {
        ...human,
        guardianZone: [CARD_DATABASE['keter-tr-alpacc']],
      },
    },
    currentAttack: {
      attackerZone: 'VC',
      targetZone: 'VC',
      totalAttackerPower: 13000,
      totalDefenderPower: 28000,
      guardedAmount: 15000,
      isProtectedBySentinel: false,
      step: 'DRIVE_STEP',
      driveCount: 2,
      remainingDrives: 2,
    },
    activeTrigger: {
      recipientPlayerId: 'bot-player',
      triggerType: 'CRITICAL',
      triggerCard: CARD_DATABASE['keter-tr-zawaluf'],
      isDamageCheck: false,
    },
  };
  const guardedAct1 = getBotAction(guardedState1, 'bot-player');
  assert.equal(guardedAct1?.type, 'RESOLVE_TRIGGER_TARGET');
  assert.ok(guardedAct1 && guardedAct1.type === 'RESOLVE_TRIGGER_TARGET');
  const firstCritRg = guardedAct1.criticalZone;
  assert.equal(guardedAct1.powerZone, firstCritRg);
  assert.ok(firstCritRg === 'RC_FRONT_LEFT' || firstCritRg === 'RC_FRONT_RIGHT');

  const afterCrit1 = applyGameAction(guardedState1, 'bot-player', guardedAct1);
  // Simulate 2nd Critical Trigger in the same guarded VC battle
  const guardedState2: RoomState = {
    ...afterCrit1,
    activeTrigger: {
      recipientPlayerId: 'bot-player',
      triggerType: 'CRITICAL',
      triggerCard: CARD_DATABASE['keter-tr-blade-feather'],
      isDamageCheck: false,
    },
  };
  const guardedAct2 = getBotAction(guardedState2, 'bot-player');
  assert.equal(guardedAct2?.type, 'RESOLVE_TRIGGER_TARGET');
  if (guardedAct2?.type === 'RESOLVE_TRIGGER_TARGET') {
    const secondCritRg = guardedAct2.criticalZone;
    assert.equal(guardedAct2.powerZone, secondCritRg);
    assert.notEqual(secondCritRg, firstCritRg, '2nd Critical Trigger must spread to the other standing front RG');
    const afterCrit2 = applyGameAction(guardedState2, 'bot-player', guardedAct2);
    assert.equal(
      (afterCrit2.players['bot-player'].rearguards.RC_FRONT_LEFT?.card.critical || 1) +
        (afterCrit2.players['bot-player'].rearguards.RC_FRONT_LEFT?.tempCritical || 0),
      2
    );
    assert.equal(
      (afterCrit2.players['bot-player'].rearguards.RC_FRONT_RIGHT?.card.critical || 1) +
        (afterCrit2.players['bot-player'].rearguards.RC_FRONT_RIGHT?.tempCritical || 0),
      2
    );
  }
});

test('Bot AI Damage Zone rules: CB flips Normal Units before Triggers, and Heal removes face-down damage first in Normal mode', () => {
  const room = createInitialRoom(
    'test-bot-dmg-priority',
    'BOT',
    'player-human',
    'Human',
    'deck-valstrax',
    'bot-player',
    'Bot',
    'deck-keter-luard',
    undefined,
    undefined,
    'NORMAL'
  );
  room.status = 'PLAYING';
  room.activePlayerId = 'bot-player';
  room.phase = 'MAIN';

  const bot = room.players['bot-player'];
  bot.damage = [
    { card: CARD_DATABASE['keter-tr-zawaluf'], isFaceUp: true }, // idx 0: Trigger face-up
    { card: CARD_DATABASE['keter-semias'], isFaceUp: false }, // idx 1: face-down
    { card: CARD_DATABASE['keter-thesfalt'], isFaceUp: true }, // idx 2: Normal Unit face-up
  ];

  assert.deepEqual(pickNormalFirstFaceUpDamageIndices(bot, 1), [2]);

  // Verify pendingCostPrompt HEAL & CB for NORMAL bot
  const healPromptState: RoomState = {
    ...room,
    pendingCostPrompt: {
      id: 'cost-heal',
      playerId: 'bot-player',
      title: 'Cost',
      description: 'Cost',
      steps: [
        { kind: 'CB', count: 1, label: 'CB 1' },
        { kind: 'HEAL', count: 1, label: 'Heal 1' },
      ],
      pendingAction: { type: 'END_TURN' },
      canCancel: false,
    },
  };
  const costAct = getBotAction(healPromptState, 'bot-player');
  assert.equal(costAct?.type, 'RESOLVE_COST_PROMPT');
  if (costAct?.type === 'RESOLVE_COST_PROMPT') {
    assert.deepEqual(costAct.selection.cbIndices, [2], 'CB should pick Normal Unit (idx 2) before Trigger (idx 0)');
    assert.deepEqual(costAct.selection.healIndices, [1], 'Heal should pick face-down damage (idx 1) even in NORMAL mode');
  }
});

test('Bot AI Battle Over-Call (Dragdriver + Semias -> Solemnize Dragon over rested Semias) & Main Phase Over-Call & isBotCallAction', () => {
  const room = createInitialRoom(
    'test-bot-overcall',
    'BOT',
    'player-human',
    'Human',
    'deck-valstrax',
    'bot-player',
    'Bot',
    'deck-keter-luard',
    undefined,
    undefined,
    'HARD'
  );
  room.status = 'PLAYING';
  room.activePlayerId = 'bot-player';
  room.phase = 'BATTLE';
  room.currentTurn = 7;

  const bot = room.players['bot-player'];
  const human = room.players['player-human'];

  bot.activeCrest = CARD_DATABASE['crest-dragheart-luard'];
  bot.activeCrests = [CARD_DATABASE['crest-dragheart-luard']];
  bot.gZone = [
    { ...CARD_DATABASE['gunit-dragdriver-luard'], isFaceUp: true },
    { ...CARD_DATABASE['gunit-dragdriver-luard'], isFaceUp: false },
  ];
  bot.vanguard = {
    instanceId: 'bot-vg',
    card: CARD_DATABASE['gunit-dragdriver-luard'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  bot.rearguards.RC_FRONT_LEFT = {
    instanceId: 'sem-l',
    card: CARD_DATABASE['keter-semias'],
    zone: 'RC_FRONT_LEFT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  bot.rearguards.RC_FRONT_RIGHT = {
    instanceId: 'sem-r',
    card: CARD_DATABASE['keter-semias'],
    zone: 'RC_FRONT_RIGHT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  bot.damage = [{ card: CARD_DATABASE['keter-thesfalt'], isFaceUp: true }];
  // Ritual 3 satisfied with 3 G1 in Drop
  bot.drop = [
    CARD_DATABASE['keter-semias'],
    CARD_DATABASE['keter-semias'],
    CARD_DATABASE['keter-semias'],
  ];
  // Deck has Solemnize Dragon to be called by Dragdriver!
  bot.deck = [CARD_DATABASE['keter-solemnize-dragon'], CARD_DATABASE['keter-tr-zawaluf'], CARD_DATABASE['keter-tr-alpacc']];

  human.vanguard = {
    instanceId: 'hum-vg',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };

  // Step 1: With both front RGs standing & Dragdriver ready, Bot attacks with a front RG first (not VC) so it rests!
  const firstAction = getBotAction(room, 'bot-player');
  assert.equal(firstAction?.type, 'START_ATTACK');
  assert.ok(firstAction && firstAction.type === 'START_ATTACK');
  assert.notEqual(firstAction.attackerZone, 'VC', 'Bot should swing with a front RG first so Dragdriver can over-call it');
  assert.equal(isBotCallAction(firstAction, room), false);

  const restedZone = firstAction.attackerZone as UnitZone;
  let stateAfterRg = applyGameAction(room, 'bot-player', firstAction);
  stateAfterRg = applyGameAction(stateAfterRg, 'player-human', { type: 'PASS_GUARD' });
  for (let i = 0; i < 6 && stateAfterRg.currentAttack; i++) {
    if (stateAfterRg.pendingCheckReveal) {
      stateAfterRg = applyGameAction(stateAfterRg, stateAfterRg.pendingCheckReveal.playerId, {
        type: 'COMPLETE_CHECK_REVEAL',
        revealId: stateAfterRg.pendingCheckReveal.id,
      });
      continue;
    }
    if (stateAfterRg.activeTrigger) {
      const trigAct = getBotAction(stateAfterRg, stateAfterRg.activeTrigger.recipientPlayerId) || {
        type: 'RESOLVE_TRIGGER_TARGET' as const,
        powerZone: 'VC' as const,
        criticalZone: 'VC' as const,
      };
      stateAfterRg = applyGameAction(stateAfterRg, stateAfterRg.activeTrigger.recipientPlayerId, trigAct);
      continue;
    }
    const stepAct = getBotAction(stateAfterRg, 'bot-player');
    if (stepAct) {
      stateAfterRg = applyGameAction(stateAfterRg, 'bot-player', stepAct);
    } else break;
  }
  assert.equal(stateAfterRg.currentAttack, null);

  // Step 2: Now Dragdriver VC attacks -> isBotCallAction must return true (1.35s delay!) & Solemnize Dragon overwrites the rested front RG instead of Back Row!
  const vgAction = getBotAction(stateAfterRg, 'bot-player');
  assert.equal(vgAction?.type, 'START_ATTACK');
  if (vgAction?.type === 'START_ATTACK') {
    assert.equal(vgAction.attackerZone, 'VC');
    assert.equal(isBotCallAction(vgAction, stateAfterRg), true, 'Dragdriver inline call attack should use 1.35s call delay');
    const afterDragdriver = applyGameAction(stateAfterRg, 'bot-player', vgAction);
    const calledUnit = afterDragdriver.players['bot-player'].rearguards[restedZone as keyof typeof afterDragdriver.players['bot-player']['rearguards']];
    assert.equal(calledUnit?.card.id, 'keter-solemnize-dragon', 'Dragdriver should over-call Solemnize Dragon onto rested front RG');
    assert.equal(calledUnit?.isRested, false, 'Over-called Solemnize Dragon must stand ready for another attack wave');
    assert.equal(afterDragdriver.players['bot-player'].rearguards.RC_BACK_CENTER, null, 'Back row should not steal Dragdriver front-row attacker wave');
  }

  // Main Phase Over-Call check + isBotCallAction
  const mainRoom = createInitialRoom(
    'test-bot-main-overcall',
    'BOT',
    'player-human',
    'Human',
    'deck-valstrax',
    'bot-player',
    'Bot',
    'deck-keter-luard'
  );
  mainRoom.status = 'PLAYING';
  mainRoom.activePlayerId = 'bot-player';
  mainRoom.phase = 'MAIN';
  mainRoom.currentTurn = 7;
  const mainBot = mainRoom.players['bot-player'];
  mainBot.vanguard = {
    instanceId: 'mb-vg',
    card: CARD_DATABASE['keter-luard-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  mainBot.rearguards.RC_FRONT_LEFT = {
    instanceId: 'weak-trig',
    card: CARD_DATABASE['keter-tr-zawaluf'],
    zone: 'RC_FRONT_LEFT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  mainBot.rearguards.RC_FRONT_RIGHT = {
    instanceId: 'strong-morf',
    card: CARD_DATABASE['keter-morfessa'],
    zone: 'RC_FRONT_RIGHT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  mainBot.hand = [CARD_DATABASE['keter-solemnize-dragon']];

  const mainCallAct = getBotAction(mainRoom, 'bot-player');
  assert.equal(mainCallAct?.type, 'CALL_REARGUARD');
  if (mainCallAct?.type === 'CALL_REARGUARD') {
    assert.equal(mainCallAct.targetZone, 'RC_FRONT_LEFT', 'Main phase should overwrite weak Trigger on front row');
    assert.equal(isBotCallAction(mainCallAct, mainRoom), true);
  }
  assert.equal(isBotCallAction({ type: 'ADVANCE_PHASE' }, mainRoom), false);
});

test('Valnout OT Drive Check fallback (no standing RGs) draws 1 and prompts human hand call, or auto-calls for Bot', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');

  // 1. Human player: draws 1 card and sets pendingValnoutHandCall when no standing RGs exist
  const humanRoom = createInitialRoom('r-valnout-human', '8801', 'p1', 'Player 1', 'deck-valstrax', 'p2', 'Player 2', 'deck-valstrax');
  humanRoom.status = 'PLAYING';
  humanRoom.phase = 'BATTLE';
  humanRoom.activePlayerId = 'p1';
  humanRoom.currentTurn = 5;

  const hp1 = humanRoom.players['p1'];
  hp1.vanguard = {
    instanceId: 'vg-hp1',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  hp1.rearguards = {
    RC_FRONT_LEFT: null,
    RC_FRONT_RIGHT: null,
    RC_BACK_LEFT: null,
    RC_BACK_CENTER: null,
    RC_BACK_RIGHT: null,
  };
  hp1.hand = [];
  hp1.deck = [CARD_DATABASE['de-velocidrome'], CARD_DATABASE['de-tr-01']];
  humanRoom.activeTrigger = {
    triggerCard: CARD_DATABASE['ot-valnout'],
    triggerType: 'OVER',
    isDamageCheck: false,
    recipientPlayerId: 'p1',
  };

  let hState = applyGameAction(humanRoom, 'p1', { type: 'RESOLVE_TRIGGER_TARGET', powerZone: 'VC' });
  assert.equal(hState.activeTrigger, null);
  assert.equal(hState.players['p1'].hand.length, 2, 'OT draw 1 + Valnout fallback draw 1 = 2 cards');
  assert.equal(hState.players['p1'].hand[0].id, 'de-velocidrome');
  assert.equal(hState.pendingValnoutHandCall?.playerId, 'p1');
  assert.equal(hState.players['p1'].rearguards.RC_FRONT_RIGHT, null, 'Human must choose hand call manually');

  // 1a. Human confirms calling the drawn card to RC_FRONT_RIGHT
  const confirmed = applyGameAction(hState, 'p1', {
    type: 'VALNOUT_HAND_CALL_CONFIRM',
    handIndex: 0,
    targetRcZone: 'RC_FRONT_RIGHT',
  });
  assert.equal(confirmed.pendingValnoutHandCall, null);
  assert.equal(confirmed.players['p1'].rearguards.RC_FRONT_RIGHT?.card.id, 'de-velocidrome');
  assert.equal(confirmed.players['p1'].hand.length, 1);

  // 2. Human skips / cancels hand call -> keeps drawn card in hand and clears prompt
  const skipped = applyGameAction(hState, 'p1', {
    type: 'VALNOUT_HAND_CALL_CONFIRM',
    cancel: true,
  });
  assert.equal(skipped.pendingValnoutHandCall, null);
  assert.equal(skipped.players['p1'].hand.length, 2);
  assert.equal(skipped.players['p1'].rearguards.RC_FRONT_RIGHT, null);

  // 3. Bot player: draws 1 and automatically calls best callable unit from hand without pendingValnoutHandCall
  const botRoom = createInitialRoom('r-valnout-bot', '8802', 'p1', 'Player 1', 'deck-valstrax', 'bot-player', 'AI', 'deck-valstrax');
  botRoom.status = 'PLAYING';
  botRoom.phase = 'BATTLE';
  botRoom.activePlayerId = 'bot-player';
  botRoom.currentTurn = 5;

  const bp = botRoom.players['bot-player'];
  bp.vanguard = {
    instanceId: 'vg-bot',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  bp.rearguards = {
    RC_FRONT_LEFT: null,
    RC_FRONT_RIGHT: null,
    RC_BACK_LEFT: null,
    RC_BACK_CENTER: null,
    RC_BACK_RIGHT: null,
  };
  bp.hand = [];
  bp.deck = [CARD_DATABASE['de-velocidrome'], CARD_DATABASE['de-ludroth-king']];
  botRoom.activeTrigger = {
    triggerCard: CARD_DATABASE['ot-valnout'],
    triggerType: 'OVER',
    isDamageCheck: false,
    recipientPlayerId: 'bot-player',
  };

  const bState = applyGameAction(botRoom, 'bot-player', { type: 'RESOLVE_TRIGGER_TARGET', powerZone: 'VC' });
  assert.equal(bState.activeTrigger, null);
  assert.equal(bState.pendingValnoutHandCall ?? null, null);
  const botCalled = Object.values(bState.players['bot-player'].rearguards).filter(Boolean);
  assert.equal(botCalled.length, 1, 'Bot should auto-call 1 unit from hand onto RC');
  assert.equal(bState.players['bot-player'].hand.length, 1, 'Bot keeps remaining drawn card in hand');
});

test('Dark States Almajestar deck: 23 cards, prebuilt deck (1x Elementaria, 5x Dragontree Markers), Ride-Line + Lamina discard', async () => {
  const { buildDeckCards, PREBUILT_DECKS } = await import('../src/data/decks');
  const { isSentinelCard } = await import('../src/utils/gameLogic');

  const expectedImageMap: Record<string, string> = {
    'ds-tr-rylee': '/assets/aistudio/58815_9704dc3e.jpg',
    'ds-tr-alessandra': '/assets/aistudio/58816_4b3dbc37.jpg',
    'ds-tr-stem-deviate': '/assets/aistudio/58817_4d06ed3e.jpg',
    'ds-tr-ot-galmage': '/assets/aistudio/58818_f296bfb5.jpg',
    'ds-tr-crem': '/assets/aistudio/58819_dab65f39.jpg',
    'ds-tr-natalia': '/assets/aistudio/58820_85970a70.jpg',
    'ds-astroea-g0': '/assets/aistudio/58821_9d9f0db7.jpg',
    'ds-astroea-g1': '/assets/aistudio/58822_c694733d.jpg',
    'ds-astroea-g2': '/assets/aistudio/58823_5abd2ca5.jpg',
    'ds-astroea-unica': '/assets/aistudio/58824_b990b824.jpg',
    'order-mask-of-hydragrum': '/assets/aistudio/58825_51ed254e.jpg',
    'marker-dragontree': '/assets/aistudio/58826_082810d3.jpg',
    'ds-order-celesphere': '/assets/aistudio/58827_e98db57b.jpg',
    'ds-demon-sheridder': '/assets/aistudio/58828_e483c4ba.jpg',
    'ds-kitschpeak-griffon': '/assets/aistudio/58829_a9b444db.jpg',
    'ds-clean-sweep-dragon': '/assets/aistudio/58830_19fcdc3c.jpg',
    'ds-salgon': '/assets/aistudio/58831_c697541b.jpg',
    'ds-lamina': '/assets/aistudio/58832_69b8a274.jpg',
    'ds-skull-chemda': '/assets/aistudio/58833_33a2af5a.jpg',
    'ds-order-grudge-cage': '/assets/aistudio/58835_2e61da46.jpg',
    'ds-irum-capricornus': '/assets/aistudio/58836_d0f61539.jpg',
    'ds-servant-falcracia': '/assets/aistudio/58838_dced8e64.jpg',
    'ds-astroea-bico-masques': '/assets/aistudio/58839_ff2dec1a.jpg',
  };

  assert.equal(Object.keys(expectedImageMap).length, 23);
  for (const [id, img] of Object.entries(expectedImageMap)) {
    assert.equal(CARD_DATABASE[id]?.image, img, `Mismatch image for ${id}`);
  }

  assert.ok(PREBUILT_DECKS.some((d) => d.id === 'deck-darkstates-astroea'));
  const built = buildDeckCards('deck-darkstates-astroea');
  assert.equal(built.rideDeck.length, 4);
  assert.equal(built.mainDeck.length, 46);
  assert.equal(built.markerDeck.length, 5);
  assert.equal(built.markerDeck.every((m) => m.cardType === 'MARKER'), true);
  assert.equal(built.mainDeck.filter((c) => isSentinelCard(c)).length, 4);
  assert.equal(built.mainDeck.filter((c) => c.id.startsWith('ds-repel-malice-dragon')).length, 3);
  assert.equal(built.mainDeck.some((c) => c.id.startsWith('order-elementaria-sanctitude')), true);
  assert.equal(built.mainDeck.filter((c) => c.cardType === 'TRIGGER_UNIT').length, 16);

  // Ride-Line test: G0 draw going second, G1 Schwart Sparda mandatory SC2+Draw on Critical trigger, Lamina Ride-Phase discard -> SB1 + bottom deck + Draw 1, G2 Turan Dyna calls G2 & G1 from Soul
  const room = createInitialRoom('r-ds-rideline', 'DS01', 'p1', 'Player 1', 'deck-darkstates-astroea', 'p2', 'Player 2', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'RIDE';
  room.firstPlayerId = 'p2'; // p1 goes second
  room.activePlayerId = 'p1';
  room.currentTurn = 2;

  const p1 = room.players['p1'];
  p1.hand = [CARD_DATABASE['ds-salgon'], CARD_DATABASE['ds-lamina'], CARD_DATABASE['ds-tr-natalia']];
  p1.deck = [
    CARD_DATABASE['ds-tr-alessandra'], // Drawn by G0 on Turn 2 Ride
    CARD_DATABASE['ds-tr-stem-deviate'], // SC #1 (Critical Trigger!)
    CARD_DATABASE['ds-salgon'],          // SC #2
    CARD_DATABASE['ds-kitschpeak-griffon'], // Draw from Schwart Sparda
    CARD_DATABASE['ds-astroea-bico-masques'], // Draw from Lamina
  ];

  // Ride G1 over G0 -> going-2nd Draw 1
  const g1Idx = p1.rideDeck.findIndex((c) => c.id === 'ds-astroea-g1');
  let s = applyGameAction(room, 'p1', { type: 'RIDE_FROM_RIDE_DECK', rideDeckIndex: g1Idx, discardHandIndex: 0 });
  assert.equal(s.players['p1'].hand.length, 3); // 3 - 1 + 1 (G0 going 2nd draw)

  // Advance to Turn 4 Ride Phase: Ride G2 over G1, discarding ds-lamina
  s.phase = 'RIDE';
  s.players['p1'].hasRiddenThisTurn = false;
  const g2Idx = s.players['p1'].rideDeck.findIndex((c) => c.id === 'ds-astroea-g2');
  const laminaHandIdx = s.players['p1'].hand.findIndex((c) => c.id === 'ds-lamina');
  s = applyGameAction(s, 'p1', { type: 'RIDE_FROM_RIDE_DECK', rideDeckIndex: g2Idx, discardHandIndex: laminaHandIdx });

  // Both DS_SCHWART_SPARDA_RIDE (mandatory immediate SC2) & DS_LAMINA_RIDE_DISCARD queued -> resolve both!
  s = resolveSimSkill(s, 'p1', 'DS_SCHWART_SPARDA_RIDE');
  for (let scStep = 0; scStep < 2; scStep++) {
    assert.equal(s.pendingCheckReveal?.isSoulCharge, true);
    assert.equal(s.activeTrigger, null);
    s = applyGameAction(s, 'p1', { type: 'COMPLETE_CHECK_REVEAL', revealId: s.pendingCheckReveal!.id });
  }
  assert.equal(s.activeTrigger, null);
  assert.equal(s.players['p1'].hand.some((c) => c.id === 'ds-kitschpeak-griffon'), true);

  s = resolveSimSkill(s, 'p1', 'DS_LAMINA_RIDE_DISCARD');
  assert.equal(s.pendingDarkStatesSkill?.kind, 'LAMINA_RIDE_DISCARD');
  const sbNonCritIdx = s.players['p1'].soul.findIndex((c) => c.id === 'ds-salgon');
  s = applyGameAction(s, 'p1', { type: 'DS_SKILL_CONFIRM', soulIndices: [sbNonCritIdx] });
  assert.equal(s.players['p1'].hand.some((c) => c.id === 'ds-astroea-bico-masques'), true);
  assert.equal(s.players['p1'].deck[s.players['p1'].deck.length - 1].id, 'ds-lamina');

  // Ride G3 Unica over G2 Turan Dyna -> calls both G2 and G1 from Soul to RC!
  s.phase = 'RIDE';
  s.players['p1'].hasRiddenThisTurn = false;
  const g3Idx = s.players['p1'].rideDeck.findIndex((c) => c.id === 'ds-astroea-unica');
  s = applyGameAction(s, 'p1', { type: 'RIDE_FROM_RIDE_DECK', rideDeckIndex: g3Idx, discardHandIndex: 0 });
  s = resolveSimSkill(s, 'p1', 'DS_TURAN_DYNA_RIDE');
  assert.equal(s.pendingDarkStatesSkill?.kind, 'TURAN_DYNA_RIDE');
  s = applyGameAction(s, 'p1', {
    type: 'DS_SKILL_CONFIRM',
    targetRcZone: 'RC_FRONT_LEFT',
    targetRcZone2: 'RC_BACK_LEFT',
  });
  assert.equal(s.players['p1'].rearguards.RC_FRONT_LEFT?.card.id, 'ds-astroea-g2');
  assert.equal(s.players['p1'].rearguards.RC_BACK_LEFT?.card.id, 'ds-astroea-g1');
});

test('Dark States Masques & Orders: Bico Masques CONT, Mask of Hydragrum (Order & Drop ACT), Bico Masques ACT, Celesphere, Unica & Bico Attacks', async () => {
  const { getUnitCritical } = await import('../src/utils/gameLogic');
  const room = createInitialRoom('r-ds-masques', 'DS02', 'p1', 'Player 1', 'deck-darkstates-astroea', 'p2', 'Player 2', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'RIDE';
  room.activePlayerId = 'p1';
  room.currentTurn = 5;

  const p1 = room.players['p1'];
  const p2 = room.players['p2'];
  p1.hand = [CARD_DATABASE['ds-astroea-bico-masques'], CARD_DATABASE['order-mask-of-hydragrum'], CARD_DATABASE['ds-order-celesphere']];
  p1.vanguard = { instanceId: 'vg-non-astroea', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };

  // 1. Bico Masques CONT blocks normal riding over non-Astroea VG
  const blocked = applyGameAction(room, 'p1', { type: 'RIDE_FROM_HAND', handIndex: 0 });
  assert.equal(blocked.players['p1'].vanguard?.card.id, 'de-valstrax-g3');

  // Switch VC to Astroea = Unica & opponent to G3
  p1.vanguard = { instanceId: 'vg-unica', card: CARD_DATABASE['ds-astroea-unica'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  p2.vanguard = { instanceId: 'vg-opp-g3', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  p2.rearguards.RC_FRONT_LEFT = { instanceId: 'opp-rg', card: CARD_DATABASE['de-velocidrome'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 };

  // 2. Test Mask of Hydragrum Normal Order top-5 search -> grabs Bico Masques!
  let s: RoomState = { ...room, phase: 'MAIN' };
  s.players['p1'].deck = [
    CARD_DATABASE['ds-tr-alessandra'],
    CARD_DATABASE['ds-astroea-bico-masques'],
    CARD_DATABASE['ds-salgon'],
    CARD_DATABASE['ds-tr-crem'],
    CARD_DATABASE['ds-irum-capricornus'],
    CARD_DATABASE['ds-astroea-g1'], // extra card for Persona Ride draw
  ];
  const maskHandIdx = s.players['p1'].hand.findIndex((c) => c.id === 'order-mask-of-hydragrum');
  s = applyGameAction(s, 'p1', { type: 'PLAY_ORDER_FROM_HAND', handIndex: maskHandIdx });
  assert.equal(s.pendingDarkStatesSkill?.kind, 'MASK_HYDRAGRUM_ORDER');
  const topBicoIdx = (s.pendingDarkStatesSkill?.top5Cards || []).findIndex((c) => c.id === 'ds-astroea-bico-masques');
  assert.ok(topBicoIdx >= 0);
  s = applyGameAction(s, 'p1', { type: 'DS_SKILL_CONFIRM', topIndex: topBicoIdx });
  assert.equal(s.players['p1'].drop.some((c) => c.id === 'order-mask-of-hydragrum'), true);

  // 3. Activate Mask of Hydragrum Drop ACT -> Superior Rides Bico Masques + Persona Ride (+10k front & Draw 1)!
  s = applyGameAction(s, 'p1', { type: 'DS_MASK_DROP_ACT_PROMPT' });
  assert.equal(s.pendingDarkStatesSkill?.kind, 'MASK_HYDRAGRUM_DROP_ACT');
  const bicoHandIdx = s.players['p1'].hand.findIndex((c) => c.id === 'ds-astroea-bico-masques');
  s = applyGameAction(s, 'p1', { type: 'DS_SKILL_CONFIRM', handIndex: bicoHandIdx });
  assert.equal(s.players['p1'].vanguard?.card.id, 'ds-astroea-bico-masques');
  assert.equal(s.players['p1'].personaRideActive, true);
  assert.equal(s.players['p1'].soul.some((c) => c.id === 'order-mask-of-hydragrum'), true);
  assert.equal(s.players['p1'].soul.some((c) => c.id === 'ds-astroea-unica'), true);

  // 4. Bico Masques ACT: Remove Astroea Unica from Soul -> Retire opp RG + Drive +1 & sets astroeaRemovedThisTurn
  s = applyGameAction(s, 'p1', { type: 'DS_ACT_PROMPT', kind: 'BICO_MASQUES_ACT', zone: 'VC' });
  assert.equal(s.pendingDarkStatesSkill?.kind, 'BICO_MASQUES_ACT');
  const unicaSoulIdx = s.players['p1'].soul.findIndex((c) => c.id === 'ds-astroea-unica');
  s = applyGameAction(s, 'p1', {
    type: 'DS_SKILL_CONFIRM',
    removeSource: 'SOUL',
    removeIndex: unicaSoulIdx,
    targetOppRcZone: 'RC_FRONT_LEFT',
  });
  assert.equal(s.players['p1'].astroeaRemovedThisTurn, true);
  assert.equal(s.players['p1'].removedFromGameZone.some((c) => c.id === 'ds-astroea-unica'), true);
  assert.equal(s.players['p2'].rearguards.RC_FRONT_LEFT, null);
  assert.equal(s.players['p1'].vgDriveModifierThisTurn, 1);

  // 5. Almajest Celesphere Order (playedNormalOrderThisTurn reset check not needed if next turn, so simulate fresh Main turn)
  s.players['p1'].playedNormalOrderThisTurn = false;
  s.players['p1'].damage = [{ card: CARD_DATABASE['ds-salgon'], isFaceUp: false }];
  s.players['p1'].drop.push(CARD_DATABASE['ds-tr-stem-deviate'], CARD_DATABASE['ds-tr-crem']);
  const celesIdx = s.players['p1'].hand.findIndex((c) => c.id === 'ds-order-celesphere');
  s = applyGameAction(s, 'p1', { type: 'PLAY_ORDER_FROM_HAND', handIndex: celesIdx });
  assert.equal(s.pendingDarkStatesSkill?.kind, 'CELESPHERE_ORDER');
  const dropCritIndices = s.players['p1'].drop
    .map((c, idx) => ({ c, idx }))
    .filter(({ c }) => c.triggerType === 'CRITICAL')
    .slice(0, 2)
    .map(({ idx }) => idx);
  s = applyWithCost(applyGameAction, s, 'p1', { type: 'DS_SKILL_CONFIRM', dropIndices: dropCritIndices });
  assert.equal(s.players['p1'].damage[0].isFaceUp, true); // CC(1)
  assert.equal(getUnitCritical(s.players['p1'].vanguard!, 'VC', s.players['p1'], true), 2); // +1 Crit!

  // 6. Bico Masques Attack: Step 1 Cost (CB(1) -> SB(3), binds Crits) -> Step 2 Pick 1 RG to Stand -> Stand & +5,000 ONLY to chosen RG & VG!
  s.phase = 'BATTLE';
  s.players['p1'].soul = [CARD_DATABASE['ds-tr-stem-deviate'], CARD_DATABASE['ds-tr-crem'], CARD_DATABASE['ds-salgon']];
  s.players['p1'].rearguards.RC_FRONT_LEFT = {
    instanceId: 'rg-other',
    card: CARD_DATABASE['ds-salgon'],
    zone: 'RC_FRONT_LEFT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  s.players['p1'].rearguards.RC_FRONT_RIGHT = {
    instanceId: 'rg-rested',
    card: CARD_DATABASE['ds-kitschpeak-griffon'],
    zone: 'RC_FRONT_RIGHT',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  const baseVgTemp = s.players['p1'].vanguard!.tempPower;
  s = applyGameAction(s, 'p1', { type: 'START_ATTACK', attackerZone: 'VC', targetZone: 'VC' });
  assert.equal(s.pendingDarkStatesSkill?.kind, 'BICO_MASQUES_COST');
  assert.ok(s.pendingCostPrompt);
  assert.equal(s.currentAttack?.driveCount, 3); // 2 + 1 from Bico ACT
  // Step 1: Pay CB(1) -> SB(3) via CostPromptModal
  s = applyGameAction(s, 'p1', {
    type: 'RESOLVE_COST_PROMPT',
    selection: { cbIndices: [0], sbIndices: [0, 1, 2] },
  });
  assert.equal(s.players['p1'].bindZone.filter((c) => c.triggerType === 'CRITICAL').length, 2);
  assert.equal(s.pendingDarkStatesSkill?.kind, 'BICO_MASQUES_STAND_PICK');
  // Step 2: Pick 1 RG on field to Stand
  s = applyGameAction(s, 'p1', {
    type: 'DS_SKILL_CONFIRM',
    targetUnitZone: 'RC_FRONT_RIGHT',
  });
  assert.equal(s.pendingDarkStatesSkill, null);
  assert.equal(s.players['p1'].rearguards.RC_FRONT_RIGHT?.isRested, false); // Stood!
  assert.equal(s.players['p1'].rearguards.RC_FRONT_RIGHT?.tempPower, 5000);
  assert.equal(s.players['p1'].vanguard?.tempPower, baseVgTemp + 5000);
  assert.equal(s.players['p1'].rearguards.RC_FRONT_LEFT?.tempPower, 0); // Other RG did NOT get buff!

  // 7. Unica Attack: SB(3) Crits -> 3 Crits in Bind -> Retire + +1 Crit + +1 Drive + +15,000 Power across 3 SB Buff picks!
  const uRoom = createInitialRoom('r-ds-unica', 'DS03', 'p1', 'Player 1', 'deck-darkstates-astroea', 'p2', 'Player 2', 'deck-valstrax');
  uRoom.status = 'PLAYING';
  uRoom.phase = 'BATTLE';
  uRoom.currentTurn = 5;
  uRoom.activePlayerId = 'p1';
  uRoom.players['p1'].vanguard = { instanceId: 'vg-u', card: CARD_DATABASE['ds-astroea-unica'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  uRoom.players['p1'].soul = [CARD_DATABASE['ds-tr-stem-deviate'], CARD_DATABASE['ds-tr-crem'], CARD_DATABASE['ds-tr-stem-deviate']];
  uRoom.players['p2'].vanguard = { instanceId: 'vg-o', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  uRoom.players['p2'].rearguards.RC_FRONT_LEFT = { instanceId: 'o-rg', card: CARD_DATABASE['de-ludroth-g1'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 };

  let us = applyGameAction(uRoom, 'p1', { type: 'START_ATTACK', attackerZone: 'VC', targetZone: 'VC' });
  assert.equal(us.pendingDarkStatesSkill?.kind, 'UNICA_ATTACK');
  us = applyGameAction(us, 'p1', { type: 'DS_SKILL_CONFIRM', soulIndices: [0, 1, 2] });
  assert.equal(us.currentAttack?.driveCount, 3); // +1 Drive for 3+ bind Crits!
  assert.equal(getUnitCritical(us.players['p1'].vanguard!, 'VC', us.players['p1'], true, us.currentAttack), 2); // +1 Crit for 2+ bind Crits!
  assert.equal(us.pendingDarkStatesSkill?.kind, 'UNICA_RETIRE');
  us = applyGameAction(us, 'p1', { type: 'DS_SKILL_CONFIRM', targetOppRcZone: 'RC_FRONT_LEFT' });
  assert.equal(us.players['p2'].rearguards.RC_FRONT_LEFT, null);
  for (let i = 0; i < 3; i++) {
    assert.equal(us.pendingDarkStatesSkill?.kind, 'UNICA_SB_BUFF');
    us = applyGameAction(us, 'p1', { type: 'DS_SKILL_CONFIRM', targetUnitZone: 'VC' });
  }
  assert.equal(us.pendingDarkStatesSkill, null);
  assert.equal(us.players['p1'].vanguard?.tempPower, 15000);
});

test('Dark States Dragontree Markers persist on RC across retire/overwrite, Demon Sheridder, Skull Chemda, Clean Sweep, Lamina, Grudge Cage, Schwart & Turan ACTs', async () => {
  const { hasDragontreeMarkerOnZone } = await import('../src/utils/gameLogic');
  const room = createInitialRoom('r-ds-markers', 'DS04', 'p1', 'Player 1', 'deck-darkstates-astroea', 'p2', 'Player 2', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'MAIN';
  room.activePlayerId = 'p1';
  room.currentTurn = 5;

  const p1 = room.players['p1'];
  const p2 = room.players['p2'];
  p1.vanguard = { instanceId: 'vg-bico', card: CARD_DATABASE['ds-astroea-bico-masques'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  p2.vanguard = { instanceId: 'vg-o', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  p1.damage = [
    { card: CARD_DATABASE['ds-salgon'], isFaceUp: true },
    { card: CARD_DATABASE['ds-salgon'], isFaceUp: true },
    { card: CARD_DATABASE['ds-salgon'], isFaceUp: true },
    { card: CARD_DATABASE['ds-salgon'], isFaceUp: true },
    { card: CARD_DATABASE['ds-salgon'], isFaceUp: true },
  ];
  p1.soul = [
    CARD_DATABASE['ds-astroea-g1'],
    CARD_DATABASE['ds-salgon'],
    CARD_DATABASE['ds-irum-capricornus'],
    CARD_DATABASE['ds-tr-crem'],
  ];
  p1.drop = [CARD_DATABASE['ds-tr-stem-deviate'], CARD_DATABASE['ds-tr-natalia']];
  p1.deck = [CARD_DATABASE['ds-salgon'], CARD_DATABASE['order-mask-of-hydragrum'], CARD_DATABASE['ds-tr-crem']];
  p1.hand = [
    CARD_DATABASE['ds-demon-sheridder'],
    CARD_DATABASE['ds-skull-chemda'],
    CARD_DATABASE['ds-lamina'],
    CARD_DATABASE['ds-order-grudge-cage'],
  ];

  // 1. Call Demon Sheridder -> Places Dragontree Marker on RC_FRONT_LEFT (markerDeck 5 -> 4)
  let s = applyGameAction(room, 'p1', { type: 'CALL_REARGUARD', handIndex: 0, targetZone: 'RC_BACK_LEFT' });
  assert.equal(s.pendingDarkStatesSkill?.kind, 'DEMON_SHERIDDER_PLACE');
  s = applyWithCost(applyGameAction, s, 'p1', { type: 'DS_SKILL_CONFIRM', targetRcZone: 'RC_FRONT_LEFT' });
  assert.equal(hasDragontreeMarkerOnZone(s.players['p1'], 'RC_FRONT_LEFT'), true);
  assert.equal(s.players['p1'].markerDeck?.length, 4);

  // 2. Demon Sheridder ACT: SB(2) -> calls G1 Schwart Sparda from Soul onto same-column RC_FRONT_LEFT (which has Marker!)
  s = applyGameAction(s, 'p1', { type: 'DS_ACT_PROMPT', kind: 'DEMON_SHERIDDER_ACT', zone: 'RC_BACK_LEFT' });
  assert.equal(s.pendingDarkStatesSkill?.kind, 'DEMON_SHERIDDER_ACT');
  // Choose to SB indices [1, 2] (ds-salgon & ds-irum-capricornus), leaving index 0 (ds-astroea-g1) as post-SB soul index 0
  s = applyGameAction(s, 'p1', {
    type: 'DS_SKILL_CONFIRM',
    soulIndices: [1, 2],
    deckIndex: 0,
    targetRcZone: 'RC_FRONT_LEFT',
  });
  const schwartUnit = s.players['p1'].rearguards.RC_FRONT_LEFT!;
  assert.equal(schwartUnit.card.id, 'ds-astroea-g1');
  // Base 8,000 + Dragontree Marker +5,000 (because VG is Masques!) = 13,000!
  assert.equal(calculateUnitPower(schwartUnit, 'RC_FRONT_LEFT', s.players['p1'], true), 13000);

  // Schwart Sparda ACT: Bind Trigger from Soul -> +10,000 Power
  s = applyGameAction(s, 'p1', { type: 'DS_ACT_PROMPT', kind: 'SCHWART_SPARDA_ACT', zone: 'RC_FRONT_LEFT' });
  const critSoulIdx = s.players['p1'].soul.findIndex((c) => c.triggerType === 'CRITICAL');
  s = applyGameAction(s, 'p1', { type: 'DS_SKILL_CONFIRM', soulIndices: [critSoulIdx] });
  assert.equal(calculateUnitPower(s.players['p1'].rearguards.RC_FRONT_LEFT!, 'RC_FRONT_LEFT', s.players['p1'], true), 23000);

  // Retiring Schwart Sparda keeps the Dragontree Marker persistent on RC_FRONT_LEFT!
  s = applyGameAction(s, 'p1', { type: 'RETIRE_REARGUARD', zone: 'RC_FRONT_LEFT' });
  assert.equal(s.players['p1'].rearguards.RC_FRONT_LEFT, null);
  assert.equal(hasDragontreeMarkerOnZone(s.players['p1'], 'RC_FRONT_LEFT'), true);

  // 3. Call Skull Chemda onto RC_FRONT_RIGHT -> Step 1 Cost [CB(1)->SB(1)] -> Step 2 Marker RC -> Step 3 Search Mask of Hydragrum!
  s.players['p1'].soul.push(CARD_DATABASE['ds-tr-stem-deviate']);
  const skIdx = s.players['p1'].hand.findIndex((c) => c.id === 'ds-skull-chemda');
  s = applyGameAction(s, 'p1', { type: 'CALL_REARGUARD', handIndex: skIdx, targetZone: 'RC_FRONT_RIGHT' });
  assert.equal(s.pendingDarkStatesSkill?.kind, 'SKULL_CHEMDA_COST');
  assert.ok(s.pendingCostPrompt);
  const cbChemdaIdx = s.players['p1'].damage.findIndex((d) => d.isFaceUp);
  // Step 1: Pay CB(1) -> SB(1)
  s = applyGameAction(s, 'p1', {
    type: 'RESOLVE_COST_PROMPT',
    selection: { cbIndices: [cbChemdaIdx], sbIndices: [0] },
  });
  assert.equal(s.pendingDarkStatesSkill?.kind, 'SKULL_CHEMDA_MARKER');
  // Step 2: Pick RC to place Dragontree Marker
  s = applyGameAction(s, 'p1', {
    type: 'DS_SKILL_CONFIRM',
    targetRcZone: 'RC_FRONT_RIGHT',
  });
  assert.equal(hasDragontreeMarkerOnZone(s.players['p1'], 'RC_FRONT_RIGHT'), true);
  assert.equal(s.players['p1'].markerDeck?.length, 3);
  assert.equal(s.pendingDarkStatesSkill?.kind, 'SKULL_CHEMDA_SEARCH');
  // Step 3: Search Mask of Hydragrum from deck visually
  const maskDeckIdx = s.players['p1'].deck.findIndex((c) => c.id === 'order-mask-of-hydragrum');
  assert.ok(maskDeckIdx >= 0);
  s = applyGameAction(s, 'p1', {
    type: 'DS_SKILL_CONFIRM',
    deckIndex: maskDeckIdx,
  });
  assert.equal(s.pendingDarkStatesSkill, null);
  assert.equal(s.players['p1'].hand.some((c) => c.id === 'order-mask-of-hydragrum'), true);

  // 4. Clean Sweep Dragon ACT (requires Persona Ride): moves 1 opp RG + 1 own RG to Soul -> +10,000 Power
  s.players['p1'].personaRideUsedThisTurn = true;
  s.players['p1'].rearguards.RC_BACK_RIGHT = { instanceId: 'cs-1', card: CARD_DATABASE['ds-clean-sweep-dragon'], zone: 'RC_BACK_RIGHT', isRested: false, tempPower: 0, tempCritical: 0 };
  s.players['p2'].rearguards.RC_FRONT_LEFT = { instanceId: 'opp-cs', card: CARD_DATABASE['de-velocidrome'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 };
  s = applyGameAction(s, 'p1', { type: 'DS_ACT_PROMPT', kind: 'CLEAN_SWEEP_ACT', zone: 'RC_BACK_RIGHT' });
  s = applyWithCost(applyGameAction, s, 'p1', {
    type: 'DS_SKILL_CONFIRM',
    cleanSweepMyZones: ['RC_FRONT_RIGHT'],
    cleanSweepOppZones: ['RC_FRONT_LEFT'],
  });
  assert.equal(s.players['p1'].rearguards.RC_FRONT_RIGHT, null);
  assert.equal(s.players['p2'].rearguards.RC_FRONT_LEFT, null);
  assert.equal(hasDragontreeMarkerOnZone(s.players['p1'], 'RC_FRONT_RIGHT'), true); // Marker survived!
  assert.equal(s.players['p1'].rearguards.RC_BACK_RIGHT?.tempPower, 10000);

  // 5. Lamina hand call during Persona Ride turn -> calls unit from Soul + SC(1)
  const lamIdx = s.players['p1'].hand.findIndex((c) => c.id === 'ds-lamina');
  s.players['p1'].soul.push(CARD_DATABASE['ds-astroea-g2']);
  s.players['p1'].deck.unshift(CARD_DATABASE['ds-tr-natalia']);
  s = applyGameAction(s, 'p1', { type: 'CALL_REARGUARD', handIndex: lamIdx, targetZone: 'RC_FRONT_LEFT' });
  assert.equal(s.pendingDarkStatesSkill?.kind, 'LAMINA_PLACE_HAND');
  const turanSoulIdx = s.players['p1'].soul.findIndex((c) => c.id === 'ds-astroea-g2');
  s = applyWithCost(applyGameAction, s, 'p1', {
    type: 'DS_SKILL_CONFIRM',
    soulIndices: [turanSoulIdx],
    targetRcZone: 'RC_FRONT_RIGHT',
    extraSc: true,
  });
  assert.equal(s.pendingCheckReveal?.isSoulCharge, true);
  assert.equal(s.activeTrigger, null);
  s = applyGameAction(s, 'p1', { type: 'COMPLETE_CHECK_REVEAL', revealId: s.pendingCheckReveal!.id });
  assert.equal(s.players['p1'].rearguards.RC_FRONT_RIGHT?.card.id, 'ds-astroea-g2');

  // Turan Dyna ACT: CB(1), 2 Triggers Drop->Soul -> +5,000 Power
  s.players['p1'].drop.push(CARD_DATABASE['ds-tr-crem'], CARD_DATABASE['ds-tr-alessandra']);
  s = applyGameAction(s, 'p1', { type: 'DS_ACT_PROMPT', kind: 'TURAN_DYNA_ACT', zone: 'RC_FRONT_RIGHT' });
  const trDropIdxs = s.players['p1'].drop
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => c.cardType === 'TRIGGER_UNIT')
    .slice(0, 2)
    .map(({ i }) => i);
  s = applyWithCost(applyGameAction, s, 'p1', { type: 'DS_SKILL_CONFIRM', dropIndices: trDropIdxs });
  assert.equal(s.players['p1'].rearguards.RC_FRONT_RIGHT?.tempPower, 5000);

  // 6. Grudge Cage Order -> SC(1) reveal -> Soul call (+5,000 Power)
  const cageIdx = s.players['p1'].hand.findIndex((c) => c.id === 'ds-order-grudge-cage');
  s.players['p1'].deck.unshift(CARD_DATABASE['ds-tr-rylee']);
  s.players['p1'].soul.push(CARD_DATABASE['ds-kitschpeak-griffon']);
  s = applyGameAction(s, 'p1', { type: 'PLAY_ORDER_FROM_HAND', handIndex: cageIdx });
  assert.equal(s.pendingCheckReveal?.isSoulCharge, true);
  assert.equal(s.activeTrigger, null);
  s = applyGameAction(s, 'p1', { type: 'COMPLETE_CHECK_REVEAL', revealId: s.pendingCheckReveal!.id });
  assert.equal(s.pendingDarkStatesSkill?.kind, 'GRUDGE_CAGE_ORDER');
  const griffSoulIdx = s.players['p1'].soul.findIndex((c) => c.id === 'ds-kitschpeak-griffon');
  s = applyGameAction(s, 'p1', { type: 'DS_SKILL_CONFIRM', soulIndices: [griffSoulIdx], targetRcZone: 'RC_BACK_CENTER' });
  assert.equal(s.players['p1'].rearguards.RC_BACK_CENTER?.card.id, 'ds-kitschpeak-griffon');
  assert.equal(s.players['p1'].rearguards.RC_BACK_CENTER?.tempPower, 5000);
});

test('Dark States Units, Shields & Galmage OT: Griffon/Rylee/Natalia shields, Irum, Salgon, Falcracia, Stem Deviate, Galmage OT Drive Check, and Bot AI smoke', async () => {
  const { getUnitCritical, hasCriticalInBindZone } = await import('../src/utils/gameLogic');
  const room = createInitialRoom('r-ds-units', 'DS05', 'p1', 'Player 1', 'deck-darkstates-astroea', 'p2', 'Player 2', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'MAIN';
  room.activePlayerId = 'p1';
  room.currentTurn = 6;

  const p1 = room.players['p1'];
  const p2 = room.players['p2'];
  p1.vanguard = { instanceId: 'vg-p1', card: CARD_DATABASE['ds-astroea-unica'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  p2.vanguard = { instanceId: 'vg-p2', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  p1.bindZone = [CARD_DATABASE['ds-tr-stem-deviate']];
  assert.equal(hasCriticalInBindZone(p1), true);

  // 1. Kitschpeak Griffon on-place moves Triggers Drop->Soul & gains +5,000 Power on RC with Critical in Bind!
  p1.hand = [CARD_DATABASE['ds-kitschpeak-griffon']];
  p1.drop = [CARD_DATABASE['ds-tr-crem'], CARD_DATABASE['ds-tr-alessandra'], CARD_DATABASE['ds-salgon']];
  let s = applyGameAction(room, 'p1', { type: 'CALL_REARGUARD', handIndex: 0, targetZone: 'RC_FRONT_RIGHT' });
  assert.equal(s.pendingDarkStatesSkill?.kind, 'GRIFFON_PLACE');
  s = applyGameAction(s, 'p1', { type: 'DS_SKILL_CONFIRM', dropIndices: [0, 1] });
  assert.equal(calculateUnitPower(s.players['p1'].rearguards.RC_FRONT_RIGHT!, 'RC_FRONT_RIGHT', s.players['p1'], true), 15000);

  // 2. Shields: Griffon (+5k = 10k), Natalia (+5k = 20k), Rylee (+5k = 10k) -> total 40,000!
  s.phase = 'BATTLE';
  s.activePlayerId = 'p2';
  s.players['p1'].hand = [CARD_DATABASE['ds-kitschpeak-griffon'], CARD_DATABASE['ds-tr-natalia'], CARD_DATABASE['ds-tr-rylee']];
  s.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    totalAttackerPower: 23000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    driveCount: 2,
    remainingDrives: 0,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
  };
  const guarded = applyGameAction(s, 'p1', { type: 'DECLARE_GUARD', handCardIndices: [0, 1, 2] });
  assert.equal(guarded.currentAttack?.guardedAmount, 40000);
  assert.equal(guarded.currentAttack?.totalDefenderPower, 53000);

  // 3. Battle: Falcracia + Stem Deviate + Salgon + Irum Capricornus + Galmage OT Drive Check!
  s.activePlayerId = 'p1';
  s.currentAttack = null;
  s.players['p1'].vanguard = {
    instanceId: 'vg-g4',
    card: { ...CARD_DATABASE['ds-astroea-bico-masques'], grade: 4 }, // simulate G4+ for Falcracia EOT
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  s.players['p1'].rearguards.RC_FRONT_LEFT = { instanceId: 'rg-fal', card: CARD_DATABASE['ds-servant-falcracia'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 };
  s.players['p1'].rearguards.RC_BACK_LEFT = { instanceId: 'rg-stem', card: CARD_DATABASE['ds-tr-stem-deviate'], zone: 'RC_BACK_LEFT', isRested: false, tempPower: 0, tempCritical: 0 };
  s.players['p1'].rearguards.RC_FRONT_RIGHT = { instanceId: 'rg-atk', card: CARD_DATABASE['ds-astroea-g2'], zone: 'RC_FRONT_RIGHT', isRested: false, tempPower: 0, tempCritical: 0 };
  s.players['p1'].rearguards.RC_BACK_RIGHT = { instanceId: 'rg-irum', card: CARD_DATABASE['ds-irum-capricornus'], zone: 'RC_BACK_RIGHT', isRested: false, tempPower: 0, tempCritical: 0 };
  s.players['p1'].rearguards.RC_BACK_CENTER = { instanceId: 'rg-salgon', card: CARD_DATABASE['ds-salgon'], zone: 'RC_BACK_CENTER', isRested: false, tempPower: 0, tempCritical: 0 };
  s.players['p1'].drop = [CARD_DATABASE['ds-astroea-bico-masques'], CARD_DATABASE['ds-tr-crem']];
  s.players['p1'].hand = [CARD_DATABASE['ds-tr-natalia']];
  s.players['p1'].deck = [CARD_DATABASE['ds-salgon'], CARD_DATABASE['ds-tr-ot-galmage'], CARD_DATABASE['ds-tr-crem']];
  s.players['p2'].deck = Array.from({ length: 10 }, () => CARD_DATABASE['de-ludroth-g1']);

  const drainDamageChecks = (st: typeof s, attackerId: string) => {
    let cur = st;
    for (let i = 0; i < 16; i++) {
      if (cur.pendingCheckReveal) {
        cur = applyGameAction(cur, attackerId, { type: 'COMPLETE_CHECK_REVEAL' });
      } else if (cur.activeTrigger) {
        const recId = cur.activeTrigger.recipientPlayerId;
        cur = applyGameAction(cur, recId, { type: 'RESOLVE_TRIGGER_TARGET', powerZone: 'VC' });
      } else {
        break;
      }
    }
    return cur;
  };

  // Falcracia boosted by Stem Deviate attacks G3 VG -> Falcracia puts G3 DS card from Drop to Soul (+15,000 until end of battle)
  s = applyGameAction(s, 'p1', { type: 'START_ATTACK', attackerZone: 'RC_FRONT_LEFT', targetZone: 'VC', boostZone: 'RC_BACK_LEFT' });
  assert.equal(s.pendingDarkStatesSkill?.kind, 'FALCRACIA_ATTACK');
  s = applyGameAction(s, 'p1', { type: 'DS_SKILL_CONFIRM', dropIndices: [0] }); // G3 Bico Masques -> +15,000!
  assert.equal(s.currentAttack?.totalAttackerPower, 10000 + 4000 + 15000);
  s = applyGameAction(s, 'p2', { type: 'PASS_GUARD' });
  s = applyGameAction(s, 'p1', { type: 'PERFORM_DAMAGE_CHECK' });
  s = drainDamageChecks(s, 'p1');
  s = applyGameAction(s, 'p1', { type: 'END_ATTACK_STEP' });
  // Falcracia battle bonus cleared & Stem Deviate End-of-Battle prompt opens!
  assert.equal(s.players['p1'].rearguards.RC_FRONT_LEFT?.tempPower, 0);
  assert.equal(s.pendingDarkStatesSkill?.kind, 'STEM_DEVIATE_BOOST_END');
  s = applyGameAction(s, 'p1', { type: 'DS_SKILL_CONFIRM', targetUnitZone: 'VC' });
  assert.equal(s.players['p1'].rearguards.RC_BACK_LEFT, null);
  assert.equal(s.players['p1'].vanguard?.tempPower, 2000);

  // Salgon boost + hit VG -> grants salgonHitTriggerGranted, then moves Drop -> Soul!
  // Bico Masques VG attack skill triggers even with 0 CB / 1 Soul -> appears disabled in queue until skipped
  s = applyGameAction(s, 'p1', { type: 'START_ATTACK', attackerZone: 'VC', targetZone: 'VC', boostZone: 'RC_BACK_CENTER' });
  assert.equal(s.players['p1'].vanguard?.salgonHitTriggerGranted, true);
  const bicoAtkSkill = s.pendingSimultaneousSkills?.find((sk) => sk.kind === 'DS_BICO_MASQUES_ATTACK');
  assert.ok(bicoAtkSkill);
  s = applyGameAction(s, 'p1', { type: 'SKIP_SIMULTANEOUS_SKILL', skillId: bicoAtkSkill.id });
  // Simulate Galmage OT Drive Check!
  s.activeTrigger = {
    triggerCard: CARD_DATABASE['ds-tr-ot-galmage'],
    triggerType: 'OVER',
    isDamageCheck: false,
    recipientPlayerId: 'p1',
  };
  s = applyGameAction(s, 'p1', { type: 'RESOLVE_TRIGGER_TARGET', powerZone: 'VC' });
  assert.equal(s.players['p1'].darkStatesOtVgBuffActive, true);
  assert.equal(getUnitCritical(s.players['p1'].vanguard!, 'VC', s.players['p1'], true), 2);
  assert.equal(calculateUnitPower(s.players['p1'].vanguard!, 'VC', s.players['p1'], true), 13000 + 2000 + 10000 + 100000000);

  // Resolve Hit & Damage Check -> Salgon On-Hit VG prompt opens!
  s = applyGameAction(s, 'p2', { type: 'PASS_GUARD' });
  if (s.currentAttack) s.currentAttack.step = 'DAMAGE_STEP';
  s = applyGameAction(s, 'p1', { type: 'PERFORM_DAMAGE_CHECK' });
  assert.equal(s.pendingDarkStatesSkill?.kind, 'SALGON_ON_HIT_VG');
  s = applyGameAction(s, 'p1', { type: 'DS_SKILL_CONFIRM', dropIndices: [0] });
  s = drainDamageChecks(s, 'p1');
  if (s.currentAttack) s.currentAttack.step = 'DONE';
  s = applyGameAction(s, 'p1', { type: 'END_ATTACK_STEP' });

  // Irum Capricornus boost -> moves hand Trigger into Soul & draws 1
  s = applyGameAction(s, 'p1', { type: 'START_ATTACK', attackerZone: 'RC_FRONT_RIGHT', targetZone: 'VC', boostZone: 'RC_BACK_RIGHT' });
  assert.equal(s.pendingDarkStatesSkill?.kind, 'IRUM_CAPRICORNUS_BOOST');
  const handTrigIdx = s.players['p1'].hand.findIndex((c) => c.cardType === 'TRIGGER_UNIT');
  s = applyGameAction(s, 'p1', { type: 'DS_SKILL_CONFIRM', handIndex: handTrigIdx });
  assert.equal(s.players['p1'].soul.some((c) => c.id === 'ds-tr-natalia'), true);
  s = applyGameAction(s, 'p2', { type: 'PASS_GUARD' });
  s = applyGameAction(s, 'p1', { type: 'PERFORM_DAMAGE_CHECK' });
  s = drainDamageChecks(s, 'p1');
  if (s.currentAttack) s.currentAttack.step = 'DONE';
  s = applyGameAction(s, 'p1', { type: 'END_ATTACK_STEP' });

  // End Turn with Falcracia on RC while VG is G4+ -> FALCRACIA_EOT puts Falcracia into Soul & Draws 1, then enters End Phase freeze!
  const handLenBeforeEot = s.players['p1'].hand.length;
  s = applyGameAction(s, 'p1', { type: 'END_TURN' });
  assert.equal(s.pendingDarkStatesSkill?.kind, 'FALCRACIA_EOT');
  s = applyGameAction(s, 'p1', { type: 'DS_SKILL_CONFIRM', confirm: true });
  assert.equal(s.players['p1'].rearguards.RC_FRONT_LEFT, null);
  assert.equal(s.players['p1'].hand.length, handLenBeforeEot + 1);
  assert.equal(s.phase, 'END');
  s = applyGameAction(s, 'p1', { type: 'COMPLETE_END_TURN' });
  assert.equal(s.activePlayerId, 'p2');

  // 4. Bot AI Smoke Test with deck-darkstates-astroea (Bico Masques + Mask Drop ACT + Markers)
  const botRoom = createInitialRoom('r-ds-bot', 'DSBOT', 'human', 'Human', 'deck-valstrax', 'bot-player', 'AI', 'deck-darkstates-astroea');
  botRoom.status = 'PLAYING';
  botRoom.phase = 'MAIN';
  botRoom.activePlayerId = 'bot-player';
  botRoom.currentTurn = 6;
  const bot = botRoom.players['bot-player'];
  bot.vanguard = { instanceId: 'bot-vg', card: CARD_DATABASE['ds-astroea-unica'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  botRoom.players['human'].vanguard = { instanceId: 'hum-vg', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  bot.hand = [CARD_DATABASE['ds-astroea-bico-masques'], CARD_DATABASE['ds-demon-sheridder']];
  bot.drop = [CARD_DATABASE['order-mask-of-hydragrum']];
  bot.damage = [{ card: CARD_DATABASE['ds-salgon'], isFaceUp: true }, { card: CARD_DATABASE['ds-tr-crem'], isFaceUp: true }];
  bot.soul = [CARD_DATABASE['ds-tr-stem-deviate'], CARD_DATABASE['ds-tr-crem'], CARD_DATABASE['ds-salgon']];

  let bs = botRoom;
  for (let step = 0; step < 15 && bs.activePlayerId === 'bot-player' && bs.phase === 'MAIN'; step++) {
    const act = getBotAction(bs, 'bot-player');
    if (!act || act.type === 'ADVANCE_PHASE') break;
    bs = applyGameAction(bs, 'bot-player', act);
  }
  assert.equal(bs.players['bot-player'].vanguard?.card.id, 'ds-astroea-bico-masques');
  assert.equal(bs.players['bot-player'].removedFromGameZone.some((c) => c.id === 'ds-astroea-unica'), true);
});

test('Dark States ACT skills (kind) and Bot AI handle protected opponent units safely without throwing', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');
  const { getBotAction } = await import('../src/utils/botAi');

  let room = createInitialRoom('r-ds-bot-act', 'DSACT', 'human', 'Human', 'deck-valstrax', 'bot-player', 'AI', 'deck-darkstates-astroea');
  room.status = 'PLAYING';
  room.phase = 'MAIN';
  room.activePlayerId = 'bot-player';
  room.currentTurn = 6;

  const bot = room.players['bot-player'];
  const human = room.players['human'];

  bot.vanguard = { instanceId: 'bot-vg', card: CARD_DATABASE['ds-astroea-unica'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  bot.personaRideUsedThisTurn = true;
  bot.rearguards.RC_FRONT_LEFT = { instanceId: 'b-sw', card: CARD_DATABASE['ds-astroea-g1'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 };
  bot.rearguards.RC_FRONT_RIGHT = { instanceId: 'b-cs', card: CARD_DATABASE['ds-clean-sweep-dragon'], zone: 'RC_FRONT_RIGHT', isRested: false, tempPower: 0, tempCritical: 0 };
  bot.rearguards.RC_BACK_LEFT = { instanceId: 'b-sh', card: CARD_DATABASE['ds-demon-sheridder'], zone: 'RC_BACK_LEFT', isRested: false, tempPower: 0, tempCritical: 0 };
  bot.rearguards.RC_BACK_CENTER = { instanceId: 'b-td', card: CARD_DATABASE['ds-astroea-g2'], zone: 'RC_BACK_CENTER', isRested: false, tempPower: 0, tempCritical: 0 };
  bot.damage = [
    { card: CARD_DATABASE['ds-salgon'], isFaceUp: true },
    { card: CARD_DATABASE['ds-tr-crem'], isFaceUp: true },
    { card: CARD_DATABASE['ds-tr-rylee'], isFaceUp: true },
  ];
  bot.soul = [
    CARD_DATABASE['ds-tr-stem-deviate'],
    CARD_DATABASE['ds-tr-crem'],
    CARD_DATABASE['ds-salgon'],
    CARD_DATABASE['ds-astroea-g0'],
  ];
  bot.drop = [CARD_DATABASE['ds-tr-crem'], CARD_DATABASE['ds-tr-natalia']];

  // Opponent has Valstrax G1 (protected from opponent choice via cannotBeChosenOppTurns) + a regular RG
  human.vanguard = { instanceId: 'hum-vg', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  human.rearguards.RC_FRONT_LEFT = { instanceId: 'h-prot', card: CARD_DATABASE['de-valstrax-g1'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0, cannotBeChosenOppTurns: 1 };
  human.rearguards.RC_FRONT_RIGHT = { instanceId: 'h-reg', card: CARD_DATABASE['de-ludroth-g1'], zone: 'RC_FRONT_RIGHT', isRested: false, tempPower: 0, tempCritical: 0 };

  // Directly test all 4 non-VG Dark States ACT prompts & Bot AI responses
  for (const [kind, zone] of [
    ['SCHWART_SPARDA_ACT', 'RC_FRONT_LEFT'],
    ['CLEAN_SWEEP_ACT', 'RC_FRONT_RIGHT'],
    ['TURAN_DYNA_ACT', 'RC_BACK_CENTER'],
    ['DEMON_SHERIDDER_ACT', 'RC_BACK_LEFT'],
  ] as const) {
    let s = applyGameAction(room, 'bot-player', { type: 'DS_ACT_PROMPT', kind, zone });
    assert.equal(s.pendingDarkStatesSkill?.kind, kind);
    const botAct = getBotAction(s, 'bot-player');
    assert.ok(botAct, `Expected bot action for ${kind}`);
    s = applyGameAction(s, 'bot-player', botAct);
    if (s.pendingCostPrompt?.playerId === 'bot-player') {
      const costAct = getBotAction(s, 'bot-player');
      assert.ok(costAct);
      s = applyGameAction(s, 'bot-player', costAct);
    }
    assert.equal(s.pendingDarkStatesSkill, null, `${kind} should resolve cleanly`);
    if (kind === 'CLEAN_SWEEP_ACT') {
      // Protected unit must remain untouched while regular RG is moved to soul
      assert.equal(s.players['human'].rearguards.RC_FRONT_LEFT?.card.id, 'de-valstrax-g1');
      assert.equal(s.players['human'].rearguards.RC_FRONT_RIGHT, null);
    }
    room = s;
  }

  // Also test UNICA_RETIRE & MASK_HYDRAGRUM_ORDER & SALGON_ON_HIT_VG with Bot AI
  const retireState = {
    ...room,
    players: {
      ...room.players,
      human: {
        ...room.players['human'],
        rearguards: {
          ...room.players['human'].rearguards,
          RC_FRONT_RIGHT: { instanceId: 'h-reg-2', card: CARD_DATABASE['de-ludroth-g1'], zone: 'RC_FRONT_RIGHT' as const, isRested: false, tempPower: 0, tempCritical: 0 },
        },
      },
    },
    pendingDarkStatesSkill: { playerId: 'bot-player', kind: 'UNICA_RETIRE' as const, card: CARD_DATABASE['ds-astroea-unica'] },
  };
  const retireAct = getBotAction(retireState, 'bot-player');
  assert.ok(retireAct && retireAct.type === 'DS_SKILL_CONFIRM');
  assert.equal(retireAct.targetOppRcZone, 'RC_FRONT_RIGHT');

  const maskOrderState = {
    ...room,
    pendingDarkStatesSkill: {
      playerId: 'bot-player',
      kind: 'MASK_HYDRAGRUM_ORDER' as const,
      top5Cards: [CARD_DATABASE['ds-salgon'], CARD_DATABASE['ds-astroea-bico-masques']],
    },
  };
  const maskAct = getBotAction(maskOrderState, 'bot-player');
  assert.ok(maskAct && maskAct.type === 'DS_SKILL_CONFIRM');
  assert.equal(maskAct.topIndex, 1);
});

test('Simultaneous skill batch keeps confirmLastInBatch on final skill and sequential SC reveal never triggers activeTrigger', async () => {
  // 1. 2+ simultaneous skills batch keeps confirmLastInBatch = true even on the final remaining skill
  const room = createInitialRoom('r-sim-confirm', 'SC01', 'p1', 'Player 1', 'deck-darkstates-astroea', 'p2', 'Player 2', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'RIDE';
  room.currentTurn = 4;
  room.activePlayerId = 'p1';
  const p1 = room.players['p1'];
  p1.vanguard = { instanceId: 'vg-g1', card: CARD_DATABASE['ds-astroea-g1'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  p1.hand = [CARD_DATABASE['ds-lamina'], CARD_DATABASE['ds-salgon']];
  p1.deck = [CARD_DATABASE['ds-tr-ot-galmage'], CARD_DATABASE['ds-tr-stem-deviate'], CARD_DATABASE['ds-kitschpeak-griffon']];
  p1.soul = [CARD_DATABASE['ds-salgon']];

  const g2Idx = p1.rideDeck.findIndex((c) => c.id === 'ds-astroea-g2');
  let s = applyGameAction(room, 'p1', { type: 'RIDE_FROM_RIDE_DECK', rideDeckIndex: g2Idx, discardHandIndex: 0 });
  assert.equal(s.pendingSimultaneousSkills?.length, 2);
  assert.equal(s.pendingSimultaneousSkills?.every((entry) => entry.confirmLastInBatch === true), true);

  // Resolve mandatory skill #1 (DS_SCHWART_SPARDA_RIDE cannot be skipped; selecting it immediately starts SC(2)!)
  const firstEntry = s.pendingSimultaneousSkills!.find((e) => e.kind === 'DS_SCHWART_SPARDA_RIDE')!;
  assert.ok(firstEntry);
  assert.equal(applyGameAction(s, 'p1', { type: 'SKIP_SIMULTANEOUS_SKILL', skillId: firstEntry.id }), s);
  s = applyGameAction(s, 'p1', { type: 'SELECT_SIMULTANEOUS_SKILL', skillId: firstEntry.id });
  assert.equal(s.pendingDarkStatesSkill ?? null, null);

  // SC(2) including Overtrigger + Critical Trigger -> reveals sequentially, never sets activeTrigger, draws 1!
  assert.equal(s.pendingCheckReveal?.isSoulCharge, true);
  assert.equal(s.pendingCheckReveal?.card.triggerType, 'OVER');
  assert.equal(s.activeTrigger, null);
  s = applyGameAction(s, 'p1', { type: 'COMPLETE_CHECK_REVEAL', revealId: s.pendingCheckReveal!.id });
  assert.equal(s.pendingCheckReveal?.isSoulCharge, true);
  assert.equal(s.pendingCheckReveal?.card.triggerType, 'CRITICAL');
  assert.equal(s.activeTrigger, null);
  s = applyGameAction(s, 'p1', { type: 'COMPLETE_CHECK_REVEAL', revealId: s.pendingCheckReveal!.id });
  assert.equal(s.pendingCheckReveal, null);
  assert.equal(s.activeTrigger, null);
  assert.equal(s.players['p1'].hand.some((c) => c.id === 'ds-kitschpeak-griffon'), true);

  // Final skill is STILL waiting for explicit confirmation in pendingSimultaneousSkills
  assert.equal(s.pendingSimultaneousSkills?.length, 1);
  assert.equal(s.pendingSimultaneousSkills?.[0].confirmLastInBatch, true);
  assert.equal(s.pendingDarkStatesSkill ?? null, null);

  s = applyGameAction(s, 'p1', { type: 'SKIP_SIMULTANEOUS_SKILL', skillId: s.pendingSimultaneousSkills![0].id });
  assert.equal(s.pendingSimultaneousSkills?.length || 0, 0);
});

test('Isolated Solo Card Test Mode: 8 Soul / 6 Face-up Damage setup, no loss rules, disappearing clones, and zone/turn controls', async () => {
  const { createTestModeRoom, applySoulBlast } = await import('../src/utils/gameLogic');
  let s = createTestModeRoom('test-room-1', 'Tester', 'deck-darkstates-astroea');
  const p1Id = 'player-human';
  const dummyId = 'test-dummy';

  assert.equal(s.isTestMode, true);
  assert.equal(s.status, 'PLAYING');
  assert.equal(s.phase, 'RIDE');
  assert.equal(s.players[p1Id].soul.length, 8);
  assert.equal(s.players[p1Id].damage.length, 6);
  assert.equal(s.players[p1Id].damage.every((d) => d.isFaceUp), true);
  assert.equal(s.players[dummyId].vanguard?.card.grade, 3);

  // 1. Cloned cards get isTestClone and vanish completely on Soul Blast without entering Drop/Bind
  const preDropLen = s.players[p1Id].drop.length;
  s = applyGameAction(s, p1Id, { type: 'TEST_MODE_CLONE_TO_SOUL', cardId: 'ds-tr-crem' });
  assert.equal(s.players[p1Id].soul.length, 9);
  const cloneIdx = s.players[p1Id].soul.length - 1;
  assert.equal(s.players[p1Id].soul[cloneIdx].isTestClone, true);
  applySoulBlast(s.players[p1Id], 1, [cloneIdx]);
  assert.equal(s.players[p1Id].soul.length, 8);
  assert.equal(s.players[p1Id].drop.length, preDropLen);

  // 2. Damage toggle, clone to 7+ damage, remove damage, and empty deck do NOT end the game
  s = applyGameAction(s, p1Id, { type: 'TEST_MODE_TOGGLE_DAMAGE_FLIP', damageIndex: 0 });
  assert.equal(s.players[p1Id].damage[0].isFaceUp, false);
  s = applyGameAction(s, p1Id, { type: 'TEST_MODE_CLONE_TO_DAMAGE', cardId: 'ds-salgon' });
  assert.equal(s.players[p1Id].damage.length, 7);
  assert.equal(s.status, 'PLAYING');
  s = applyGameAction(s, p1Id, { type: 'TEST_MODE_REMOVE_DAMAGE', damageIndex: 6 });
  assert.equal(s.players[p1Id].damage.length, 6);

  // 3. Free Ride Deck ride (0 discard) + return VC / Soul to Ride Deck face-down
  const g1RideIdx = s.players[p1Id].rideDeck.findIndex((c) => !c.isFaceUp && c.grade === 1);
  const preHandLen = s.players[p1Id].hand.length;
  s = applyGameAction(s, p1Id, { type: 'TEST_MODE_RIDE_FROM_RIDE_DECK', rideDeckIndex: g1RideIdx });
  assert.equal(s.players[p1Id].vanguard?.card.grade, 1);
  assert.equal(s.players[p1Id].hand.length, preHandLen); // No discard cost!
  s = applyGameAction(s, p1Id, { type: 'TEST_MODE_RETURN_TO_RIDE_DECK', source: 'VC' });
  assert.equal(s.players[p1Id].vanguard?.card.grade, 0);
  assert.equal(s.players[p1Id].rideDeck.some((c) => c.grade === 1 && !c.isFaceUp), true);

  // 4. Deck to Hand & Move to Top
  const targetDeckIdx = 3;
  const topCandidateId = s.players[p1Id].deck[targetDeckIdx].id;
  s = applyGameAction(s, p1Id, { type: 'TEST_MODE_DECK_TO_TOP', deckIndex: targetDeckIdx });
  assert.equal(s.players[p1Id].deck[0].id, topCandidateId);
  s = applyGameAction(s, p1Id, { type: 'TEST_MODE_DECK_TO_HAND', deckIndex: 0 });
  assert.equal(s.players[p1Id].hand[s.players[p1Id].hand.length - 1].id, topCandidateId);

  // 5. Turn 1 Attack auto-advances dummy GUARD_STEP to DRIVE_STEP
  s = applyGameAction(s, p1Id, { type: 'ADVANCE_PHASE' }); // MAIN
  s = applyGameAction(s, p1Id, { type: 'ADVANCE_PHASE' }); // BATTLE
  s = applyGameAction(s, p1Id, { type: 'START_ATTACK', attackerZone: 'VC', targetZone: 'VC' });
  assert.ok(s.currentAttack);
  assert.notEqual(s.currentAttack?.step, 'GUARD_STEP');

  // Resolve attack & damage so New Turn & Reset Field can run cleanly
  s.currentAttack = null;
  s = applyGameAction(s, p1Id, { type: 'TEST_MODE_NEW_TURN' });
  assert.equal(s.currentTurn, 2);
  assert.equal(s.activePlayerId, p1Id);
  assert.equal(s.phase, 'RIDE');
  assert.equal(s.players[p1Id].vanguard?.isRested, false);

  s = applyGameAction(s, p1Id, { type: 'TEST_MODE_RESET_FIELD' });
  assert.equal(s.currentTurn, 1);
  assert.equal(s.players[p1Id].soul.length, 8);
  assert.equal(s.players[p1Id].damage.length, 6);
});

test('Schwart=Sparda SC(2) Critical-only draw, Iron Rule 1 Order/Turn (+ Blitz 1/Opp Turn), and Test Mode Instanced Card Cloner', async () => {
  const { createTestModeRoom, applySoulBlast, canPlayElementariaSanctitude } = await import('../src/utils/gameLogic');

  // 1. Schwart=Sparda SC(2): non-Critical trigger does NOT draw; Critical trigger DOES draw
  const scRoom = createInitialRoom('r-sc-crit-only', 'SC01', 'p1', 'Player 1', 'deck-darkstates-astroea', 'p2', 'Player 2', 'deck-valstrax');
  scRoom.status = 'PLAYING';
  scRoom.phase = 'RIDE';
  scRoom.firstPlayerId = 'p2';
  scRoom.activePlayerId = 'p1';
  scRoom.currentTurn = 4;
  scRoom.players['p1'].vanguard = { instanceId: 'vg-g1', card: CARD_DATABASE['ds-astroea-g1'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  scRoom.players['p1'].hand = [CARD_DATABASE['ds-salgon']];
  scRoom.players['p1'].deck = [
    CARD_DATABASE['ds-tr-natalia'], // Heal Trigger (NOT Critical!)
    CARD_DATABASE['ds-tr-alessandra'], // Front Trigger (NOT Critical!)
    CARD_DATABASE['ds-kitschpeak-griffon'], // Should NOT be drawn
  ];
  const g2RideIdx = scRoom.players['p1'].rideDeck.findIndex((c) => c.id === 'ds-astroea-g2');
  let scState = applyGameAction(scRoom, 'p1', { type: 'RIDE_FROM_RIDE_DECK', rideDeckIndex: g2RideIdx, discardHandIndex: 0 });
  assert.equal(scState.pendingDarkStatesSkill ?? null, null);
  for (let i = 0; i < 2; i++) {
    assert.equal(scState.pendingCheckReveal?.isSoulCharge, true);
    scState = applyGameAction(scState, 'p1', { type: 'COMPLETE_CHECK_REVEAL', revealId: scState.pendingCheckReveal!.id });
  }
  assert.equal(scState.players['p1'].hand.some((c) => c.id === 'ds-kitschpeak-griffon'), false);
  assert.equal(scState.players['p1'].hand.length, 0);

  // 2. Iron Rule: 1 Order per Turn (Normal & Set Order share 1/turn limit; Blitz Order 1/opponent turn)
  const ordRoom = createInitialRoom('r-iron-order', 'IO01', 'p1', 'Player 1', 'deck-valstrax', 'p2', 'Player 2', 'deck-valstrax');
  ordRoom.status = 'PLAYING';
  ordRoom.phase = 'MAIN';
  ordRoom.activePlayerId = 'p1';
  ordRoom.currentTurn = 5;
  ordRoom.players['p1'].vanguard = { instanceId: 'vg-val', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  ordRoom.players['p1'].hand = [
    CARD_DATABASE['order-mask-of-hydragrum'],
    CARD_DATABASE['de-ruined-pinnacle-g2'], // Set Order (G2)
    CARD_DATABASE['ds-order-celesphere'],
  ];
  ordRoom.players['p1'].deck = [
    CARD_DATABASE['ds-salgon'],
    CARD_DATABASE['ds-tr-crem'],
    CARD_DATABASE['ds-tr-natalia'],
    CARD_DATABASE['ds-tr-alessandra'],
    CARD_DATABASE['ds-tr-stem-deviate'],
  ];
  // Play Normal Order #1 -> succeeds & consumes turn Order limit
  let oState = applyGameAction(ordRoom, 'p1', { type: 'PLAY_ORDER_FROM_HAND', handIndex: 0 });
  assert.equal(oState.pendingDarkStatesSkill?.kind, 'MASK_HYDRAGRUM_ORDER');
  oState = applyGameAction(oState, 'p1', { type: 'DS_SKILL_CANCEL' });
  assert.equal(oState.players['p1'].playedNormalOrderThisTurn, true);
  // Trying to play Set Order from hand in same turn MUST be blocked!
  const beforeSetHandLen = oState.players['p1'].hand.length;
  oState = applyGameAction(oState, 'p1', { type: 'PLAY_ORDER_FROM_HAND', handIndex: 0 }); // de-ruined-pinnacle-g2
  assert.equal(oState.players['p1'].hand.length, beforeSetHandLen);
  assert.equal(oState.players['p1'].orderZone.some((c) => c.id === 'de-ruined-pinnacle-g2'), false);

  // Also test Set Order -> blocks Normal Order in same turn
  const setRoom = createInitialRoom('r-iron-set', 'IO02', 'p1', 'Player 1', 'deck-valstrax', 'p2', 'Player 2', 'deck-valstrax');
  setRoom.status = 'PLAYING';
  setRoom.phase = 'MAIN';
  setRoom.activePlayerId = 'p1';
  setRoom.currentTurn = 5;
  setRoom.players['p1'].vanguard = { instanceId: 'vg-v', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  setRoom.players['p1'].hand = [CARD_DATABASE['de-ruined-pinnacle-g2'], CARD_DATABASE['order-mask-of-hydragrum']];
  let sSet = applyGameAction(setRoom, 'p1', { type: 'PLAY_ORDER_FROM_HAND', handIndex: 0 });
  assert.equal(sSet.players['p1'].hasPlayedSetOrderThisTurn, true);
  assert.equal(sSet.players['p1'].orderZone.some((c) => c.id === 'de-ruined-pinnacle-g2'), true);
  const preNormLen = sSet.players['p1'].hand.length;
  sSet = applyGameAction(sSet, 'p1', { type: 'PLAY_ORDER_FROM_HAND', handIndex: 0 });
  assert.equal(sSet.players['p1'].hand.length, preNormLen);
  assert.equal(sSet.players['p1'].drop.some((c) => c.id === 'order-mask-of-hydragrum'), false);

  // Blitz Order: 1 per Opponent's Turn, resets on next turn!
  const blitzRoom = createInitialRoom('r-iron-blitz', 'IO03', 'p1', 'Player 1', 'deck-darkstates-astroea', 'p2', 'Player 2', 'deck-valstrax');
  blitzRoom.status = 'PLAYING';
  blitzRoom.phase = 'BATTLE';
  blitzRoom.activePlayerId = 'p2';
  blitzRoom.currentTurn = 6;
  blitzRoom.players['p1'].vanguard = { instanceId: 'vg-p1', card: CARD_DATABASE['ds-astroea-unica'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  blitzRoom.players['p2'].vanguard = { instanceId: 'vg-p2', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  blitzRoom.players['p1'].hand = [
    CARD_DATABASE['order-elementaria-sanctitude'],
    CARD_DATABASE['order-elementaria-sanctitude'],
    CARD_DATABASE['ds-salgon'],
    CARD_DATABASE['ds-lamina'],
  ];
  blitzRoom.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    totalAttackerPower: 23000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    driveCount: 2,
    remainingDrives: 0,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
  };
  assert.equal(canPlayElementariaSanctitude(blitzRoom.players['p1'], blitzRoom.players['p2']).canPlay, true);
  let bState = applyGameAction(blitzRoom, 'p1', {
    type: 'DECLARE_GUARD',
    handCardIndices: [0],
    discardForSentinelIndex: 2,
  });
  assert.equal(bState.players['p1'].playedBlitzOrderThisTurn, true);
  assert.equal(canPlayElementariaSanctitude(bState.players['p1'], bState.players['p2']).canPlay, false);
  // Attempting a 2nd Blitz Order in same turn fails guard
  bState.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    totalAttackerPower: 23000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    driveCount: 2,
    remainingDrives: 0,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
  };
  const handBeforeSecondBlitz = bState.players['p1'].hand.length;
  bState = applyGameAction(bState, 'p1', {
    type: 'DECLARE_GUARD',
    handCardIndices: [0],
    discardForSentinelIndex: 1,
  });
  assert.equal(bState.players['p1'].hand.length, handBeforeSecondBlitz);

  // 3. Test Mode Card Cloner handles instanced IDs (`-inst-...`) + Face-Down Damage + Vanishes on SB
  let tState = createTestModeRoom('test-clone-inst', 'Tester', 'deck-darkstates-astroea');
  tState = applyGameAction(tState, 'player-human', { type: 'TEST_MODE_CLONE_TO_SOUL', cardId: 'ds-salgon-inst-3-99999' });
  const lastSoul = tState.players['player-human'].soul[tState.players['player-human'].soul.length - 1];
  assert.equal(lastSoul.name, CARD_DATABASE['ds-salgon'].name);
  assert.equal(lastSoul.isTestClone, true);
  assert.ok(lastSoul.id.startsWith('ds-salgon'));
  const preCloneDrop = tState.players['player-human'].drop.length;
  applySoulBlast(tState.players['player-human'], 1, [tState.players['player-human'].soul.length - 1]);
  assert.equal(tState.players['player-human'].drop.length, preCloneDrop);

  tState = applyGameAction(tState, 'player-human', {
    type: 'TEST_MODE_CLONE_TO_DAMAGE',
    cardId: 'ds-tr-stem-deviate-inst-12-88888',
    isFaceUp: false,
  });
  const lastDmg = tState.players['player-human'].damage[tState.players['player-human'].damage.length - 1];
  assert.equal(lastDmg.isFaceUp, false);
  assert.equal(lastDmg.card.isTestClone, true);
  assert.ok(lastDmg.card.id.startsWith('ds-tr-stem-deviate'));
});

test('Ruined Pinnacle 1-copy limit & automatic 5-damage CB discount, End Phase 1.5s freeze lock, Blue Dark States UI, Repel Malice Dragon & Bot Sentinel conservation', async () => {
  const { applyGameAction, createInitialRoom, getOrderZoneVgCbDiscount, isSentinelCard } = await import('../src/utils/gameLogic');
  const { NATION_FILTER_OPTIONS, getCardNationColorMeta, getCardMaxCopies } = await import('../src/utils/deckFilter');
  const { mapEnglishNationToThai, mapThaiNationToEnglish } = await import('../src/utils/deckStorage');
  const { getBotAction } = await import('../src/utils/botAi');

  // 1. Repel Malice Dragon card entry & Dark States deck integration
  const repelMalice = CARD_DATABASE['ds-repel-malice-dragon'];
  assert.ok(repelMalice);
  assert.equal(repelMalice.name, 'รีเพลมาลิส•ดราก้อน');
  assert.equal(repelMalice.image, '/assets/aistudio/D-CP06-FR14TH-FR_29_aa39e9fe.webp');
  assert.equal(repelMalice.nation, 'Dark States');
  assert.equal(repelMalice.nationThai, 'น้ำเงิน');
  assert.equal(isSentinelCard(repelMalice), true);

  // 2. Dark States Blue color filter + badge + backward compatibility for legacy 'ม่วง'
  const dsOpt = NATION_FILTER_OPTIONS.find((o) => o.value === 'Dark States');
  assert.ok(dsOpt);
  assert.equal(dsOpt.label, 'น้ำเงิน');
  assert.equal(dsOpt.dotClass, 'bg-blue-500');
  assert.equal(getCardNationColorMeta(repelMalice).label, 'น้ำเงิน');
  assert.equal(mapEnglishNationToThai('Dark States'), 'น้ำเงิน');
  assert.equal(mapThaiNationToEnglish('น้ำเงิน'), 'Dark States');
  assert.equal(mapThaiNationToEnglish('ม่วง'), 'Dark States');

  // 3. Ruined Pinnacle G2 & G3 max copies = 1
  assert.equal(getCardMaxCopies(CARD_DATABASE['de-ruined-pinnacle-g3']), 1);
  assert.equal(getCardMaxCopies(CARD_DATABASE['de-ruined-pinnacle-g2']), 1);

  // 4. Ruined Pinnacle G2 automatic CB(1) reduction at 5 damage (without clicking card skill)
  const valRoom = createInitialRoom('r-pin-auto', 'VP01', 'p1', 'Val', 'deck-valstrax', 'p2', 'Opp', 'deck-cyber-dragon');
  valRoom.status = 'PLAYING';
  valRoom.phase = 'MAIN';
  valRoom.activePlayerId = 'p1';
  valRoom.currentTurn = 5;
  const vp1 = valRoom.players['p1'];
  vp1.vanguard = { instanceId: 'vg-wrath', card: CARD_DATABASE['de-valstrax-g3-wrath'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  vp1.hand = [CARD_DATABASE['de-ruined-pinnacle-g2']];
  vp1.soul = [CARD_DATABASE['de-valstrax-g1'], CARD_DATABASE['de-valstrax-g2'], CARD_DATABASE['de-valstrax-g3']];
  vp1.deck = [CARD_DATABASE['de-epioth-g1'], CARD_DATABASE['de-ludroth-g1']];
  vp1.damage = Array.from({ length: 5 }, () => ({ card: CARD_DATABASE['de-tr-01'], isFaceUp: false })); // 5 face-down damage (0 CB available without discount!)

  let vs = applyGameAction(valRoom, 'p1', { type: 'PLAY_ORDER_FROM_HAND', handIndex: 0 });
  assert.equal(getOrderZoneVgCbDiscount(vs.players['p1']), 1);
  assert.ok(vs.logs.some((l) => l.message.includes('ทำงานอัตโนมัติ (ดาเมจครบ 5 ใบ)')));
  // Wrath ACT normally costs CB(1)+SB(1), now costs CB(0)+SB(1) automatically!
  vs = applyGameAction(vs, 'p1', { type: 'VALSTRAX_WRATH_ACT_PROMPT' });
  assert.ok(vs.pendingValstraxWrathAct);
  vs = applyGameAction(vs, 'p1', { type: 'VALSTRAX_WRATH_ACT_CONFIRM', source: 'DECK', index: 0, targetRcZone: 'RC_BACK_LEFT' });
  assert.ok(vs.pendingCostPrompt);
  assert.equal(vs.pendingCostPrompt?.steps.length, 1);
  assert.equal(vs.pendingCostPrompt?.steps[0].kind, 'SB');
  vs = applyGameAction(vs, 'p1', { type: 'RESOLVE_COST_PROMPT', selection: { sbIndices: [0] } });
  assert.equal(vs.players['p1'].rearguards.RC_BACK_LEFT?.card.id, 'de-epioth-g1');

  // 5. End Phase 1.5s freeze blocks player actions and Bot AI until COMPLETE_END_TURN
  vs.phase = 'BATTLE';
  const botFrozenRoom = createInitialRoom('r-end-freeze', 'EF01', 'human', 'Human', 'deck-valstrax', 'bot-player', 'Bot', 'deck-darkstates-astroea');
  botFrozenRoom.status = 'PLAYING';
  botFrozenRoom.phase = 'BATTLE';
  botFrozenRoom.activePlayerId = 'human';
  const afterEndTurn = applyGameAction(botFrozenRoom, 'human', { type: 'END_TURN' });
  assert.equal(afterEndTurn.phase, 'END');
  assert.ok((afterEndTurn.endPhaseFreezeUntil || 0) > Date.now() - 5000);
  // Actions during END phase must be ignored, and Bot AI must return null
  assert.equal(applyGameAction(afterEndTurn, 'human', { type: 'ADVANCE_PHASE' }), afterEndTurn);
  assert.equal(getBotAction(afterEndTurn, 'bot-player'), null);
  const afterComplete = applyGameAction(afterEndTurn, 'human', { type: 'COMPLETE_END_TURN' });
  assert.equal(afterComplete.activePlayerId, 'bot-player');
  assert.equal(afterComplete.phase, 'STAND_DRAW');

  // 6. Balanced Bot AI conserves Sentinel (does NOT burn PG at 1 damage against 1-Crit RG attack)
  const guardRoom = createInitialRoom('r-bot-pg', 'PG01', 'human', 'Human', 'deck-valstrax', 'bot-player', 'Bot', 'deck-darkstates-astroea');
  guardRoom.status = 'PLAYING';
  guardRoom.phase = 'BATTLE';
  guardRoom.activePlayerId = 'human';
  guardRoom.currentTurn = 5;
  guardRoom.players['human'].vanguard = { instanceId: 'h-vg', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: true, tempPower: 0, tempCritical: 0 };
  guardRoom.players['bot-player'].vanguard = { instanceId: 'b-vg', card: CARD_DATABASE['ds-astroea-unica'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  guardRoom.players['bot-player'].damage = [{ card: CARD_DATABASE['ds-salgon'], isFaceUp: true }]; // Only 1 damage!
  guardRoom.players['bot-player'].hand = [CARD_DATABASE['ds-repel-malice-dragon'], CARD_DATABASE['ds-tr-natalia'], CARD_DATABASE['ds-salgon']];
  guardRoom.currentAttack = {
    attackerZone: 'RC_FRONT_LEFT',
    targetZone: 'VC',
    totalAttackerPower: 38000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    driveCount: 0,
    remainingDrives: 0,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
  };
  const botGuardAct = getBotAction(guardRoom, 'bot-player');
  assert.ok(botGuardAct);
  assert.equal(botGuardAct.type, 'PASS_GUARD');
});

test('Iron Rules: Intercept Skull Chemda single-copy integrity, Elementaria Sanctitude Blitz Order exemption, manual CC Damage Zone prompts, and mandatory ride-upon/VC-place skills', async () => {
  const { applyGameAction, createInitialRoom, evaluateSimultaneousSkillReadiness } = await import('../src/utils/gameLogic');

  // 1. Intercept with Skull Chemda (ds-skull-chemda) via DECLARE_GUARD -> exactly 1 copy in guardianZone and 1 in drop after END_ATTACK_STEP
  const guardRoom = createInitialRoom('r-iron-intercept', 'IR01', 'p1', 'Attacker', 'deck-valstrax', 'p2', 'Defender', 'deck-darkstates-astroea');
  guardRoom.status = 'PLAYING';
  guardRoom.phase = 'BATTLE';
  guardRoom.activePlayerId = 'p1';
  guardRoom.currentTurn = 5;
  guardRoom.players['p1'].vanguard = { instanceId: 'vg-atk', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: true, tempPower: 0, tempCritical: 0 };
  guardRoom.players['p2'].vanguard = { instanceId: 'vg-def', card: CARD_DATABASE['ds-astroea-unica'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  guardRoom.players['p2'].rearguards.RC_FRONT_LEFT = {
    instanceId: 'rg-chemda',
    card: { ...CARD_DATABASE['ds-skull-chemda'], id: 'ds-skull-chemda-inst-test-1' },
    zone: 'RC_FRONT_LEFT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  guardRoom.players['p2'].drop = [];
  guardRoom.players['p2'].guardianZone = [];
  guardRoom.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    totalAttackerPower: 13000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    driveCount: 2,
    remainingDrives: 0,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
  };

  let intState = applyGameAction(guardRoom, 'p2', {
    type: 'DECLARE_GUARD',
    handCardIndices: [],
    interceptZones: ['RC_FRONT_LEFT'],
  });
  assert.equal(intState.players['p2'].rearguards.RC_FRONT_LEFT, null);
  assert.equal(intState.players['p2'].guardianZone.length, 1);
  assert.equal(intState.players['p2'].guardianZone[0].name, CARD_DATABASE['ds-skull-chemda'].name);

  intState.currentAttack!.step = 'DONE';
  intState = applyGameAction(intState, 'p1', { type: 'END_ATTACK_STEP' });
  assert.equal(intState.players['p2'].guardianZone.length, 0);
  const chemdasInDrop = intState.players['p2'].drop.filter((c) => c.name === CARD_DATABASE['ds-skull-chemda'].name);
  assert.equal(chemdasInDrop.length, 1);

  // 2. Elementaria Sanctitude standardized name & Blitz Order exemption from guardBlockMinGrade (Dragstrider Luard)
  const sanct = CARD_DATABASE['order-elementaria-sanctitude'];
  assert.ok(sanct);
  assert.equal(sanct.name, 'เอเลเมนทาเรีย•แซงติจูด');
  assert.equal(sanct.cardType, 'BLITZ_ORDER');

  const blitzBlockedRoom = createInitialRoom('r-iron-blitz-exempt', 'IR02', 'p1', 'Luard', 'deck-luard', 'p2', 'Defender', 'deck-darkstates-astroea');
  blitzBlockedRoom.status = 'PLAYING';
  blitzBlockedRoom.phase = 'BATTLE';
  blitzBlockedRoom.activePlayerId = 'p1';
  blitzBlockedRoom.currentTurn = 6;
  blitzBlockedRoom.players['p1'].vanguard = { instanceId: 'vg-drag', card: CARD_DATABASE['gunit-dragstrider-luard'], zone: 'VC', isRested: true, tempPower: 0, tempCritical: 0 };
  blitzBlockedRoom.players['p2'].vanguard = { instanceId: 'vg-d2', card: CARD_DATABASE['ds-astroea-unica'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  blitzBlockedRoom.players['p2'].hand = [sanct, CARD_DATABASE['ds-salgon']];
  blitzBlockedRoom.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    totalAttackerPower: 28000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    driveCount: 2,
    remainingDrives: 0,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
    guardBlockMinGrade: 1,
  };
  // Calling normal G1 from hand MUST be blocked by guardBlockMinGrade = 1
  const blockedNormal = applyGameAction(blitzBlockedRoom, 'p2', {
    type: 'DECLARE_GUARD',
    handCardIndices: [1],
  });
  assert.equal(blockedNormal.players['p2'].guardianZone.length, 0);
  // Playing Blitz Order Elementaria Sanctitude MUST succeed even under guardBlockMinGrade = 1
  const allowedBlitz = applyGameAction(blitzBlockedRoom, 'p2', {
    type: 'DECLARE_GUARD',
    handCardIndices: [0],
    discardForSentinelIndex: 1,
  });
  assert.equal(allowedBlitz.currentAttack?.isProtectedBySentinel, true);
  assert.equal(allowedBlitz.players['p2'].playedBlitzOrderThisTurn, true);

  // 3. Manual CC Damage Zone prompt for CELESPHERE_ORDER (both DS_SKILL_CONFIRM & DS_SKILL_CANCEL) & Abyssal Owl EOT
  const ccRoom = createInitialRoom('r-iron-cc', 'IR03', 'p1', 'Human', 'deck-darkstates-astroea', 'p2', 'Opp', 'deck-valstrax');
  ccRoom.status = 'PLAYING';
  ccRoom.phase = 'MAIN';
  ccRoom.activePlayerId = 'p1';
  ccRoom.currentTurn = 5;
  ccRoom.players['p1'].vanguard = { instanceId: 'vg-ds', card: CARD_DATABASE['ds-astroea-unica'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  ccRoom.players['p1'].hand = [CARD_DATABASE['ds-order-celesphere'], CARD_DATABASE['ds-order-celesphere']];
  ccRoom.players['p1'].drop = [CARD_DATABASE['ds-tr-natalia']];
  ccRoom.players['p1'].damage = [
    { card: CARD_DATABASE['ds-salgon'], isFaceUp: false },
    { card: CARD_DATABASE['ds-lamina'], isFaceUp: false },
  ];

  // 3a. Confirm path prompts CC instead of auto-flipping index 0, then flips only chosen index 1
  let ccState = applyGameAction(ccRoom, 'p1', { type: 'PLAY_ORDER_FROM_HAND', handIndex: 0 });
  assert.equal(ccState.pendingDarkStatesSkill?.kind, 'CELESPHERE_ORDER');
  ccState = applyGameAction(ccState, 'p1', { type: 'DS_SKILL_CONFIRM', dropIndices: [0] });
  assert.ok(ccState.pendingCostPrompt);
  assert.equal(ccState.pendingCostPrompt?.steps[0].kind, 'CC');
  assert.equal(ccState.players['p1'].damage[0].isFaceUp, false);
  assert.equal(ccState.players['p1'].damage[1].isFaceUp, false);

  ccState = applyGameAction(ccState, 'p1', { type: 'RESOLVE_COST_PROMPT', selection: { ccIndices: [1] } });
  assert.equal(ccState.pendingCostPrompt, null);
  assert.equal(ccState.pendingDarkStatesSkill, null);
  assert.equal(ccState.players['p1'].damage[0].isFaceUp, false);
  assert.equal(ccState.players['p1'].damage[1].isFaceUp, true);

  // 3b. Cancel trigger pick path also prompts CC manually
  ccState.players['p1'].playedNormalOrderThisTurn = false;
  ccState.players['p1'].damage[1].isFaceUp = false;
  ccState = applyGameAction(ccState, 'p1', { type: 'PLAY_ORDER_FROM_HAND', handIndex: 0 });
  assert.equal(ccState.pendingDarkStatesSkill?.kind, 'CELESPHERE_ORDER');
  ccState = applyGameAction(ccState, 'p1', { type: 'DS_SKILL_CANCEL' });
  assert.ok(ccState.pendingCostPrompt);
  assert.equal(ccState.pendingCostPrompt?.steps[0].kind, 'CC');
  ccState = applyGameAction(ccState, 'p1', { type: 'RESOLVE_COST_PROMPT', selection: { ccIndices: [1] } });
  assert.equal(ccState.players['p1'].damage[0].isFaceUp, false);
  assert.equal(ccState.players['p1'].damage[1].isFaceUp, true);

  // 3c. KETER_ABYSSAL_OWL_EOT_CONFIRM rejects missing ccIndex when human has face-down damage, and flips chosen ccIndex
  const owlRoom = createInitialRoom('r-iron-owl', 'IR04', 'p1', 'Human', 'deck-luard', 'p2', 'Opp', 'deck-valstrax');
  owlRoom.status = 'PLAYING';
  owlRoom.phase = 'BATTLE';
  owlRoom.activePlayerId = 'p1';
  owlRoom.players['p1'].drop = [CARD_DATABASE['keter-abyssal-owl'], CARD_DATABASE['keter-abyssal-owl']];
  owlRoom.players['p1'].damage = [
    { card: CARD_DATABASE['keter-esras'], isFaceUp: false },
    { card: CARD_DATABASE['keter-morfessa'], isFaceUp: false },
  ];
  owlRoom.pendingAbyssalOwlEot = { playerId: 'p1' };
  const rejectedOwl = applyGameAction(owlRoom, 'p1', {
    type: 'KETER_ABYSSAL_OWL_EOT_CONFIRM',
    confirm: true,
    dropIndices: [0, 1],
  });
  assert.ok(rejectedOwl.pendingAbyssalOwlEot);
  assert.equal(rejectedOwl.players['p1'].damage[0].isFaceUp, false);
  assert.equal(rejectedOwl.players['p1'].damage[1].isFaceUp, false);

  const acceptedOwl = applyGameAction(owlRoom, 'p1', {
    type: 'KETER_ABYSSAL_OWL_EOT_CONFIRM',
    confirm: true,
    dropIndices: [0, 1],
    ccIndex: 1,
  });
  assert.equal(acceptedOwl.pendingAbyssalOwlEot, null);
  assert.equal(acceptedOwl.players['p1'].damage[0].isFaceUp, false);
  assert.equal(acceptedOwl.players['p1'].damage[1].isFaceUp, true);

  // 4. Mandatory ride-upon / VC-place skills cannot be skipped when conditions are met
  const withCompanion = (room: RoomState): RoomState => {
    room.pendingSimultaneousSkills = [
      {
        id: 'companion-opt',
        playerId: 'p1',
        kind: 'ETERNAL_SUN_DISCARD',
        card: CARD_DATABASE['bg-order-eternal-sun'],
        title: 'Optional Companion',
        subtitle: 'Keeps batch open',
      },
    ];
    return room;
  };
  const assertMandatoryCannotSkip = (state: RoomState, expectedKind: string) => {
    const entry = (state.pendingSimultaneousSkills || []).find((s) => s.kind === expectedKind);
    assert.ok(entry, `Expected simultaneous skill ${expectedKind} to be queued`);
    assert.equal(entry!.isMandatory, true, `${expectedKind} must have isMandatory: true`);
    assert.equal(evaluateSimultaneousSkillReadiness(state, entry!).canActivate, true);
    const afterSkip = applyGameAction(state, 'p1', { type: 'SKIP_SIMULTANEOUS_SKILL', skillId: entry!.id });
    assert.ok(
      (afterSkip.pendingSimultaneousSkills || []).some((s) => s.id === entry!.id),
      `${expectedKind} must NOT be skippable while activatable`
    );
  };

  // 4a. VALSTRAX_G1_SEARCH (de-valstrax-g1 placed on VC via Ride Deck)
  const v1Room = withCompanion(createInitialRoom('r-mand-v1', 'M01', 'p1', 'Human', 'deck-valstrax', 'p2', 'Opp', 'deck-valstrax'));
  v1Room.status = 'PLAYING';
  v1Room.phase = 'RIDE';
  v1Room.activePlayerId = 'p1';
  v1Room.players['p1'].vanguard = { instanceId: 'v-g0', card: CARD_DATABASE['de-valstrax-g0'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  v1Room.players['p1'].hand = [CARD_DATABASE['de-ludroth-g1']];
  v1Room.players['p1'].rideDeck = [CARD_DATABASE['de-valstrax-g1'], CARD_DATABASE['de-valstrax-g2'], CARD_DATABASE['de-valstrax-g3']];
  v1Room.players['p1'].deck = [CARD_DATABASE['de-valstrax-g3'], CARD_DATABASE['de-epioth-g1']];
  assertMandatoryCannotSkip(applyGameAction(v1Room, 'p1', { type: 'RIDE_FROM_RIDE_DECK', rideDeckIndex: 0, discardHandIndex: 0 }), 'VALSTRAX_G1_SEARCH');

  // Verify Grade 0-2 cards cannot be ridden from Hand onto Vanguard
  const blockedG1Room = createInitialRoom('r-block-g1', 'M01B', 'p1', 'Human', 'deck-valstrax', 'p2', 'Opp', 'deck-valstrax');
  blockedG1Room.status = 'PLAYING';
  blockedG1Room.phase = 'RIDE';
  blockedG1Room.activePlayerId = 'p1';
  blockedG1Room.players['p1'].vanguard = { instanceId: 'v-g0b', card: CARD_DATABASE['de-valstrax-g0'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  blockedG1Room.players['p1'].hand = [CARD_DATABASE['de-valstrax-g1']];
  const afterBlockedG1 = applyGameAction(blockedG1Room, 'p1', { type: 'RIDE_FROM_HAND', handIndex: 0 });
  assert.equal(afterBlockedG1.players['p1'].vanguard?.card.id, 'de-valstrax-g0', 'G1 card from hand must not ride onto VC');

  // 4b. VALSTRAX_G2_RODE (Rode upon by G3 Valstrax)
  const v2Room = withCompanion(createInitialRoom('r-mand-v2', 'M02', 'p1', 'Human', 'deck-valstrax', 'p2', 'Opp', 'deck-valstrax'));
  v2Room.status = 'PLAYING';
  v2Room.phase = 'RIDE';
  v2Room.activePlayerId = 'p1';
  v2Room.players['p1'].vanguard = { instanceId: 'v-g2', card: CARD_DATABASE['de-valstrax-g2'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  v2Room.players['p1'].hand = [CARD_DATABASE['de-valstrax-g3']];
  v2Room.players['p1'].soul = [CARD_DATABASE['de-valstrax-g1']];
  v2Room.players['p1'].deck = [CARD_DATABASE['de-ruined-pinnacle-g2'], CARD_DATABASE['de-epioth-g1']];
  v2Room.players['p1'].drop = [];
  assertMandatoryCannotSkip(applyGameAction(v2Room, 'p1', { type: 'RIDE_FROM_HAND', handIndex: 0 }), 'VALSTRAX_G2_RODE');

  // 4c. VALSTRAX_G3_PLACE (Normal G3 Valstrax placed on VC with Soul >= 1 and G1 Epioth/Ludroth in Drop)
  const v3Room = withCompanion(createInitialRoom('r-mand-v3', 'M03', 'p1', 'Human', 'deck-valstrax', 'p2', 'Opp', 'deck-valstrax'));
  v3Room.status = 'PLAYING';
  v3Room.phase = 'RIDE';
  v3Room.activePlayerId = 'p1';
  v3Room.players['p1'].vanguard = { instanceId: 'v-g2b', card: CARD_DATABASE['de-valstrax-g2'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  v3Room.players['p1'].hand = [CARD_DATABASE['de-valstrax-g3']];
  v3Room.players['p1'].soul = [CARD_DATABASE['de-valstrax-g1']];
  v3Room.players['p1'].drop = [CARD_DATABASE['de-epioth-g1']];
  assertMandatoryCannotSkip(applyGameAction(v3Room, 'p1', { type: 'RIDE_FROM_HAND', handIndex: 0 }), 'VALSTRAX_G3_PLACE');

  // 4d. LUARD_G2_RODE (Rode upon by G3 Luard with Soul >= 1)
  const l2Room = withCompanion(createInitialRoom('r-mand-l2', 'M04', 'p1', 'Human', 'deck-luard', 'p2', 'Opp', 'deck-valstrax'));
  l2Room.status = 'PLAYING';
  l2Room.phase = 'RIDE';
  l2Room.activePlayerId = 'p1';
  l2Room.players['p1'].vanguard = { instanceId: 'l-g2', card: CARD_DATABASE['keter-luard-g2'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  l2Room.players['p1'].hand = [CARD_DATABASE['keter-luard-g3']];
  l2Room.players['p1'].soul = [CARD_DATABASE['keter-luard-g1']];
  l2Room.players['p1'].deck = [CARD_DATABASE['keter-esras']];
  assertMandatoryCannotSkip(applyGameAction(l2Room, 'p1', { type: 'RIDE_FROM_HAND', handIndex: 0 }), 'LUARD_G2_RODE');

  // 4e. DS_SCHWART_SPARDA_RIDE (Rode upon by Turan=Dyna via Ride Deck) & DS_TURAN_DYNA_RIDE (Rode upon by Astroea)
  const ds1Room = withCompanion(createInitialRoom('r-mand-ds1', 'M05', 'p1', 'Human', 'deck-darkstates-astroea', 'p2', 'Opp', 'deck-valstrax'));
  ds1Room.status = 'PLAYING';
  ds1Room.phase = 'RIDE';
  ds1Room.activePlayerId = 'p1';
  ds1Room.players['p1'].vanguard = { instanceId: 'ds-g1', card: CARD_DATABASE['ds-astroea-g1'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  ds1Room.players['p1'].hand = [CARD_DATABASE['ds-lamina']];
  ds1Room.players['p1'].rideDeck = [{ ...CARD_DATABASE['ds-astroea-g1'], isFaceUp: true }, CARD_DATABASE['ds-astroea-g2'], CARD_DATABASE['ds-astroea-unica']];
  ds1Room.players['p1'].deck = [CARD_DATABASE['ds-salgon'], CARD_DATABASE['ds-lamina']];
  assertMandatoryCannotSkip(applyGameAction(ds1Room, 'p1', { type: 'RIDE_FROM_RIDE_DECK', rideDeckIndex: 1, discardHandIndex: 0 }), 'DS_SCHWART_SPARDA_RIDE');

  const ds2Room = withCompanion(createInitialRoom('r-mand-ds2', 'M06', 'p1', 'Human', 'deck-darkstates-astroea', 'p2', 'Opp', 'deck-valstrax'));
  ds2Room.status = 'PLAYING';
  ds2Room.phase = 'RIDE';
  ds2Room.activePlayerId = 'p1';
  ds2Room.players['p1'].vanguard = { instanceId: 'ds-g2', card: CARD_DATABASE['ds-astroea-g2'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  ds2Room.players['p1'].hand = [CARD_DATABASE['ds-astroea-unica']];
  ds2Room.players['p1'].soul = [CARD_DATABASE['ds-astroea-g1']];
  assertMandatoryCannotSkip(applyGameAction(ds2Room, 'p1', { type: 'RIDE_FROM_HAND', handIndex: 0 }), 'DS_TURAN_DYNA_RIDE');

  // 4f. CYBER_TOP7 (Eternal Light G2 placed on Cyber Dragon G1 via Ride Deck)
  const c7Room = withCompanion(createInitialRoom('r-mand-c7', 'M07', 'p1', 'Human', 'deck-cyber-dragon', 'p2', 'Opp', 'deck-valstrax'));
  c7Room.status = 'PLAYING';
  c7Room.phase = 'RIDE';
  c7Room.activePlayerId = 'p1';
  c7Room.players['p1'].vanguard = { instanceId: 'bg-g1', card: CARD_DATABASE['bg-cyber-dragon'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  c7Room.players['p1'].hand = [CARD_DATABASE['bg-cyber-twin']];
  c7Room.players['p1'].rideDeck = [{ ...CARD_DATABASE['bg-cyber-dragon'], isFaceUp: true }, CARD_DATABASE['bg-cyber-eternal-light'], CARD_DATABASE['bg-cyber-end-dragon']];
  c7Room.players['p1'].deck = [CARD_DATABASE['bg-cyber-twin'], CARD_DATABASE['bg-cyber-eternity']];
  assertMandatoryCannotSkip(applyGameAction(c7Room, 'p1', { type: 'RIDE_FROM_RIDE_DECK', rideDeckIndex: 1, discardHandIndex: 0 }), 'CYBER_TOP7');
});

test('Mandatory DRAW visual events fire for Starter draw, Crest G1 Ride draw, and Drive Draw Trigger', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');

  // 1. Starter draw + Crest G1 ride draw going second (discard 1 to Ride Deck, gains 2 from Deck -> both cards emitted!)
  const rideRoom = createInitialRoom('r-draw-vfx-1', 'D01', 'p1', 'First', 'deck-valstrax', 'p2', 'Second', 'deck-cyber-dragon');
  rideRoom.status = 'PLAYING';
  rideRoom.phase = 'RIDE';
  rideRoom.firstPlayerId = 'p1';
  rideRoom.activePlayerId = 'p2';
  const p2 = rideRoom.players['p2'];
  p2.vanguard = { instanceId: 'vg-g0', card: CARD_DATABASE['bg-cyber-core'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  p2.hand = [CARD_DATABASE['bg-cyber-dragon'], CARD_DATABASE['bg-cyber-twin']];
  p2.rideDeck = [CARD_DATABASE['bg-cyber-dragon'], CARD_DATABASE['bg-cyber-eternal-light'], CARD_DATABASE['bg-cyber-end-dragon']];
  p2.deck = [CARD_DATABASE['bg-cyber-eternity'], CARD_DATABASE['bg-cyber-end-dragon'], CARD_DATABASE['bg-cyber-nachster']];

  const afterCrestRide = applyGameAction(rideRoom, 'p2', { type: 'RIDE_FROM_RIDE_DECK', rideDeckIndex: 0, discardHandIndex: 0 });
  const drawEvents1 = (afterCrestRide.recentVisualEvents || []).filter((e) => e.kind === 'DRAW' && e.playerId === 'p2');
  assert.equal(drawEvents1.length, 1);
  assert.equal(drawEvents1[0].sourceZone, 'DECK');
  assert.equal(drawEvents1[0].cards.length, 2);

  // 2. Starter draw alone going second when net hand length stays unchanged (-1 Ride Deck cost + 1 Starter = 0 delta)
  const starterRoom = createInitialRoom('r-draw-vfx-2', 'D02', 'p1', 'First', 'deck-valstrax', 'p2', 'Second', 'deck-valstrax');
  starterRoom.status = 'PLAYING';
  starterRoom.phase = 'RIDE';
  starterRoom.firstPlayerId = 'p1';
  starterRoom.activePlayerId = 'p2';
  starterRoom.players['p2'].vanguard = { instanceId: 'v-g0', card: CARD_DATABASE['de-valstrax-g0'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  starterRoom.players['p2'].hand = [CARD_DATABASE['de-valstrax-g1'], CARD_DATABASE['de-ludroth-g1']];
  starterRoom.players['p2'].rideDeck = [CARD_DATABASE['de-valstrax-g1'], CARD_DATABASE['de-valstrax-g2'], CARD_DATABASE['de-valstrax-g3']];
  starterRoom.players['p2'].deck = [CARD_DATABASE['de-epioth-g1'], CARD_DATABASE['de-velocidrome']];

  const afterStarterRide = applyGameAction(starterRoom, 'p2', { type: 'RIDE_FROM_RIDE_DECK', rideDeckIndex: 0, discardHandIndex: 0 });
  assert.equal(afterStarterRide.players['p2'].hand.length, 2);
  const drawEvents2 = (afterStarterRide.recentVisualEvents || []).filter((e) => e.kind === 'DRAW' && e.playerId === 'p2');
  assert.equal(drawEvents2.length, 1);
  assert.equal(drawEvents2[0].cards.length, 1);
  assert.equal(drawEvents2[0].cards[0].id, 'de-epioth-g1');

  // 3. Drive Check Draw Trigger -> emits BOTH DECK drawn card and TRIGGER_ZONE trigger card
  const trigRoom = createInitialRoom('r-draw-vfx-3', 'D03', 'p1', 'Attacker', 'deck-valstrax', 'p2', 'Defender', 'deck-valstrax');
  trigRoom.status = 'PLAYING';
  trigRoom.phase = 'BATTLE';
  trigRoom.activePlayerId = 'p1';
  trigRoom.players['p1'].hand = [CARD_DATABASE['de-ludroth-g1']];
  trigRoom.players['p1'].deck = [CARD_DATABASE['de-epioth-g1']];
  const drawTrigCard = Object.values(CARD_DATABASE).find((c) => c.triggerType === 'DRAW')!;
  trigRoom.players['p1'].triggerZone = drawTrigCard;
  trigRoom.activeTrigger = {
    triggerCard: drawTrigCard,
    triggerType: 'DRAW',
    isDamageCheck: false,
    recipientPlayerId: 'p1',
  };

  const afterDrawTrig = applyGameAction(trigRoom, 'p1', { type: 'RESOLVE_TRIGGER_TARGET', powerZone: 'VC' });
  const drawEvents3 = (afterDrawTrig.recentVisualEvents || []).filter((e) => e.kind === 'DRAW' && e.playerId === 'p1');
  assert.equal(drawEvents3.length, 2);
  assert.equal(drawEvents3[0].sourceZone, 'DECK');
  assert.equal(drawEvents3[0].cards[0].id, 'de-epioth-g1');
  assert.equal(drawEvents3[1].sourceZone, 'TRIGGER_ZONE');
  assert.equal(drawEvents3[1].cards[0].id, drawTrigCard.id);
  assert.equal(drawEvents3[1].isPublic, true);
});

test('Insufficient-cost [AUTO] skills still appear in pendingSimultaneousSkills (disabled with reason) until skipped or unlocked by batch order', async () => {
  const { applyGameAction, createInitialRoom, evaluateSimultaneousSkillReadiness } = await import('../src/utils/gameLogic');

  // 1. Single Attack [AUTO] skill with insufficient Soul: DS_UNICA_ATTACK (requires SB(3), player has only 2 Soul)
  const unicaRoom = createInitialRoom('r-insuff-1', 'IC01', 'p1', 'Player 1', 'deck-darkstates-astroea', 'p2', 'Player 2', 'deck-valstrax');
  unicaRoom.status = 'PLAYING';
  unicaRoom.phase = 'BATTLE';
  unicaRoom.currentTurn = 6;
  unicaRoom.activePlayerId = 'p1';
  unicaRoom.players['p1'].vanguard = {
    instanceId: 'vg-unica',
    card: CARD_DATABASE['ds-astroea-unica'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  unicaRoom.players['p2'].vanguard = {
    instanceId: 'vg-opp',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  unicaRoom.players['p1'].soul = [CARD_DATABASE['ds-tr-crem'], CARD_DATABASE['ds-salgon']];

  let s1 = applyGameAction(unicaRoom, 'p1', { type: 'START_ATTACK', attackerZone: 'VC', targetZone: 'VC' });
  assert.equal(s1.pendingDarkStatesSkill ?? null, null);
  assert.equal(s1.pendingSimultaneousSkills?.length, 1);
  const unicaSkill = s1.pendingSimultaneousSkills![0];
  assert.equal(unicaSkill.kind, 'DS_UNICA_ATTACK');
  const unicaReady = evaluateSimultaneousSkillReadiness(s1, unicaSkill);
  assert.equal(unicaReady.canActivate, false);
  assert.ok(unicaReady.reason && unicaReady.reason.length > 0);

  // PASS_GUARD stays blocked while insufficient-cost skill is pending
  const blockedGuard = applyGameAction(s1, 'p2', { type: 'PASS_GUARD' });
  assert.equal(blockedGuard.currentAttack?.step, 'GUARD_STEP');

  // Skipping the unactivatable skill clears queue and unblocks PASS_GUARD
  s1 = applyGameAction(s1, 'p1', { type: 'SKIP_SIMULTANEOUS_SKILL', skillId: unicaSkill.id });
  assert.equal(s1.pendingSimultaneousSkills?.length || 0, 0);
  const passedGuard = applyGameAction(s1, 'p2', { type: 'PASS_GUARD' });
  assert.equal(passedGuard.currentAttack?.step, 'DRIVE_STEP');

  // 2. Single On-Place [AUTO] skill with insufficient CB: DS_SKULL_CHEMDA_PLACE (requires CB(1), 0 face-up damage)
  const chemdaRoom = createInitialRoom('r-insuff-2', 'IC02', 'p1', 'Player 1', 'deck-darkstates-astroea', 'p2', 'Player 2', 'deck-valstrax');
  chemdaRoom.status = 'PLAYING';
  chemdaRoom.phase = 'MAIN';
  chemdaRoom.activePlayerId = 'p1';
  chemdaRoom.players['p1'].vanguard = {
    instanceId: 'vg-g3',
    card: CARD_DATABASE['ds-astroea-unica'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  chemdaRoom.players['p2'].vanguard = {
    instanceId: 'vg-opp2',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  chemdaRoom.players['p1'].hand = [CARD_DATABASE['ds-skull-chemda']];
  chemdaRoom.players['p1'].damage = [];

  let s2 = applyGameAction(chemdaRoom, 'p1', { type: 'CALL_REARGUARD', handIndex: 0, targetZone: 'RC_FRONT_LEFT' });
  assert.equal(s2.pendingDarkStatesSkill ?? null, null);
  assert.equal(s2.pendingSimultaneousSkills?.length, 1);
  const chemdaSkill = s2.pendingSimultaneousSkills![0];
  assert.equal(chemdaSkill.kind, 'DS_SKULL_CHEMDA_PLACE');
  assert.equal(evaluateSimultaneousSkillReadiness(s2, chemdaSkill).canActivate, false);
  s2 = applyGameAction(s2, 'p1', { type: 'SKIP_SIMULTANEOUS_SKILL', skillId: chemdaSkill.id });
  assert.equal(s2.pendingSimultaneousSkills?.length || 0, 0);

  // 3. Simultaneous batch: Bico Masques (1 CB, 2/3 Soul -> disabled) + Irum Capricornus (Trigger in Hand -> enabled)
  // Resolving Irum puts Trigger into Soul (3/3 Soul) and unlocks Bico Masques!
  const batchRoom = createInitialRoom('r-insuff-3', 'IC03', 'p1', 'Player 1', 'deck-darkstates-astroea', 'p2', 'Player 2', 'deck-valstrax');
  batchRoom.status = 'PLAYING';
  batchRoom.phase = 'BATTLE';
  batchRoom.currentTurn = 6;
  batchRoom.activePlayerId = 'p1';
  batchRoom.players['p1'].vanguard = {
    instanceId: 'vg-bico',
    card: CARD_DATABASE['ds-astroea-bico-masques'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  batchRoom.players['p1'].rearguards.RC_BACK_CENTER = {
    instanceId: 'rg-irum',
    card: CARD_DATABASE['ds-irum-capricornus'],
    zone: 'RC_BACK_CENTER',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  batchRoom.players['p2'].vanguard = {
    instanceId: 'vg-opp3',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  batchRoom.players['p1'].damage = [{ card: CARD_DATABASE['ds-salgon'], isFaceUp: true }];
  batchRoom.players['p1'].soul = [CARD_DATABASE['ds-tr-crem'], CARD_DATABASE['ds-salgon']];
  batchRoom.players['p1'].hand = [CARD_DATABASE['ds-tr-natalia']];
  batchRoom.players['p1'].deck = [CARD_DATABASE['ds-tr-rylee']];

  let s3 = applyGameAction(batchRoom, 'p1', {
    type: 'START_ATTACK',
    attackerZone: 'VC',
    targetZone: 'VC',
    boostZone: 'RC_BACK_CENTER',
  });
  const bicoEntry = s3.pendingSimultaneousSkills?.find((sk) => sk.kind === 'DS_BICO_MASQUES_ATTACK');
  const irumEntry = s3.pendingSimultaneousSkills?.find((sk) => sk.kind === 'DS_IRUM_BOOST');
  assert.ok(bicoEntry);
  assert.ok(irumEntry);
  assert.equal(evaluateSimultaneousSkillReadiness(s3, bicoEntry).canActivate, false);
  assert.equal(evaluateSimultaneousSkillReadiness(s3, irumEntry).canActivate, true);

  s3 = applyGameAction(s3, 'p1', { type: 'SELECT_SIMULTANEOUS_SKILL', skillId: irumEntry.id });
  assert.equal(s3.pendingDarkStatesSkill?.kind, 'IRUM_CAPRICORNUS_BOOST');
  s3 = applyGameAction(s3, 'p1', { type: 'DS_SKILL_CONFIRM', handIndex: 0 });
  assert.equal(s3.players['p1'].soul.length, 3);
  // After Irum resolves, Bico Masques unlocks in pendingSimultaneousSkills (ready to confirm as final batch skill)
  const unlockedBico = s3.pendingSimultaneousSkills?.find((sk) => sk.kind === 'DS_BICO_MASQUES_ATTACK');
  assert.ok(unlockedBico);
  assert.equal(evaluateSimultaneousSkillReadiness(s3, unlockedBico).canActivate, true);
  s3 = applyGameAction(s3, 'p1', { type: 'SELECT_SIMULTANEOUS_SKILL', skillId: unlockedBico.id });
  assert.equal(s3.pendingDarkStatesSkill?.kind, 'BICO_MASQUES_COST');
});

test('Iron Rule: all Deck/Drop/Bind-to-hand skills emit recentHandReveal, queue FIFO in recentHandReveals without overwriting, and mark visual events public', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');

  // 1. Consecutive Human skills in the same turn: Abyssal Owl (DROP -> Hand) -> Cyber Twin (BIND -> Hand) -> Thesfalt (DECK Normal Order -> Hand)
  const room = createInitialRoom('r-reveal-fifo', 'HR01', 'p1', 'Human', 'deck-keter-luard', 'p2', 'Opp', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'MAIN';
  room.currentTurn = 5;
  room.activePlayerId = 'p1';

  const p1 = room.players['p1'];
  p1.activeCrest = CARD_DATABASE['crest-dragheart-luard'];
  p1.activeCrests = [CARD_DATABASE['crest-dragheart-luard']];
  p1.vanguard = {
    instanceId: 'vg-luard',
    card: CARD_DATABASE['keter-luard-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  p1.playedNormalOrderThisTurn = true;
  p1.hand = [CARD_DATABASE['keter-abyssal-owl']];
  p1.drop = [CARD_DATABASE['keter-luard-g3']];
  p1.bindZone = [CARD_DATABASE['bg-cyber-twin']];
  p1.damage = [{ card: CARD_DATABASE['keter-semias'], isFaceUp: true }];
  p1.soul = [CARD_DATABASE['keter-luard-g1']];
  p1.deck = [CARD_DATABASE['keter-order-primordial-wisdom'], CARD_DATABASE['keter-semias']];

  // Skill A: Abyssal Owl ACT from Drop -> Hand
  let state = applyGameAction(room, 'p1', { type: 'KETER_ABYSSAL_OWL_ACT_PROMPT', handIndex: 0 });
  assert.ok(state.pendingAbyssalOwlAct);
  state = applyGameAction(state, 'p1', { type: 'KETER_ABYSSAL_OWL_ACT_CONFIRM', source: 'DROP', index: 0 });
  assert.equal(state.recentHandReveal?.playerId, 'p1');
  assert.equal(state.recentHandReveal?.cards[0].id, 'keter-luard-g3');
  assert.equal(state.recentHandReveals?.length, 1);
  const firstRevealId = state.recentHandReveal!.id;
  const owlVisual = (state.recentVisualEvents || []).find((e) => e.kind === 'DRAW' && e.playerId === 'p1');
  assert.equal(owlVisual?.sourceZone, 'DROP');
  assert.equal(owlVisual?.isPublic, true);

  // Skill B: Cyber Twin Bind -> Hand (same turn, must append FIFO without losing Skill A)
  state.pendingCyberTwinCall = { playerId: 'p1' };
  state = applyGameAction(state, 'p1', {
    type: 'CYBER_TWIN_CALL_CONFIRM',
    bindIndex: 0,
    paidCost: { cbIndices: [0] },
  });
  assert.equal(state.recentHandReveal?.cards[0].id, 'bg-cyber-twin');
  assert.equal(state.recentHandReveals?.length, 2);
  assert.equal(state.recentHandReveals?.[0].id, firstRevealId);
  const secondRevealId = state.recentHandReveal!.id;
  assert.notEqual(secondRevealId, firstRevealId);
  const twinVisual = (state.recentVisualEvents || []).find(
    (e) => e.kind === 'DRAW' && e.playerId === 'p1' && e.cards[0]?.id === 'bg-cyber-twin'
  );
  assert.equal(twinVisual?.sourceZone, 'BIND');
  assert.equal(twinVisual?.isPublic, true);

  // Skill C: Thesfalt Top 5 Normal Order -> Hand (same turn, queue grows to 3 in exact order)
  state.pendingThesfaltLook = { playerId: 'p1', top5Cards: [] };
  state = applyGameAction(state, 'p1', {
    type: 'KETER_THESFALT_CONFIRM',
    confirm: true,
    chosenTopIndex: 0,
    paidCost: { sbIndices: [0] },
  });
  assert.equal(state.recentHandReveal?.cards[0].id, 'keter-order-primordial-wisdom');
  assert.equal(state.recentHandReveals?.length, 3);
  assert.deepEqual(
    state.recentHandReveals?.map((ev) => ev.cards[0]?.id),
    ['keter-luard-g3', 'bg-cyber-twin', 'keter-order-primordial-wisdom']
  );

  // 2. Bot skill adding from Drop -> Hand (Bot Keter Dierin auto-resolve on RC call)
  const botRoom = createInitialRoom('r-reveal-bot', 'HR02', 'p1', 'Human', 'deck-valstrax', 'bot-player', 'Bot', 'deck-keter-luard');
  botRoom.status = 'PLAYING';
  botRoom.phase = 'MAIN';
  botRoom.currentTurn = 6;
  botRoom.activePlayerId = 'bot-player';
  const bot = botRoom.players['bot-player'];
  bot.vanguard = {
    instanceId: 'bot-vg',
    card: CARD_DATABASE['keter-luard-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  bot.hand = [CARD_DATABASE['keter-dierin'], CARD_DATABASE['keter-semias']];
  bot.soul = [CARD_DATABASE['keter-luard-g1']];
  bot.drop = [CARD_DATABASE['keter-luard-g3']];

  const afterBotDierin = applyGameAction(botRoom, 'bot-player', {
    type: 'CALL_REARGUARD',
    handIndex: 0,
    targetZone: 'RC_FRONT_LEFT',
  });
  assert.equal(afterBotDierin.recentHandReveal?.playerId, 'bot-player');
  assert.equal(afterBotDierin.recentHandReveal?.cards[0].id, 'keter-luard-g3');
  assert.equal(afterBotDierin.recentHandReveals?.length, 1);
  const botVisual = (afterBotDierin.recentVisualEvents || []).find((e) => e.kind === 'DRAW' && e.playerId === 'bot-player');
  assert.equal(botVisual?.sourceZone, 'DROP');
  assert.equal(botVisual?.isPublic, true);
});

test('Instant Valstrax Divine Skill executes modal-free without revealedCard, and Tactician Bot conserves resources, protects Persona Ride, and never dies with legal guard', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');
  const { getBotAction } = await import('../src/utils/botAi');

  // 1. VALSTRAX_DIVINE_SKILL_PROMPT with instant: true -> instant [Stand] ride + Persona Ride, NO pending modal & NO revealedCard modal
  const divRoom = createInitialRoom('r-div-inst', 'DV01', 'p1', 'Val', 'deck-valstrax', 'p2', 'Opp', 'deck-valstrax');
  divRoom.status = 'PLAYING';
  divRoom.phase = 'MAIN';
  divRoom.activePlayerId = 'p1';
  divRoom.currentTurn = 5;
  const p1 = divRoom.players['p1'];
  const p2 = divRoom.players['p2'];
  p1.vanguard = { instanceId: 'vg-base', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  p2.vanguard = { instanceId: 'vg-opp', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  p1.damage = Array.from({ length: 4 }, () => ({ card: CARD_DATABASE['de-tr-01'], isFaceUp: true }));
  p1.deck = [CARD_DATABASE['de-valstrax-g3-wrath'], CARD_DATABASE['de-ludroth-g1']];
  p1.hand = [];

  const afterInstant = applyGameAction(divRoom, 'p1', { type: 'VALSTRAX_DIVINE_SKILL_PROMPT', instant: true });
  assert.equal(afterInstant.pendingValstraxG3Divine ?? null, null, 'Instant Divine Skill must not open selection modal');
  assert.equal(afterInstant.revealedCard ?? null, null, 'Instant Divine Skill must not open RevealedCardModal');
  assert.equal(afterInstant.players['p1'].vanguard?.card.id, 'de-valstrax-g3-wrath');
  assert.equal(afterInstant.players['p1'].divineSkillUsedThisGame, true);
  assert.equal(afterInstant.players['p1'].personaRideActive, true);
  assert.equal(afterInstant.players['p1'].hand.length, 1);

  // 2. Bico Masques Bot does NOT throw away single Astroea Persona Ride in hand when Drop/Soul lack Astroea and opponent has low damage
  const bicoRoom = createInitialRoom('r-bico-save', 'DS99', 'p1', 'Human', 'deck-valstrax', 'bot-player', 'Bot', 'deck-darkstates-astroea');
  bicoRoom.status = 'PLAYING';
  bicoRoom.phase = 'MAIN';
  bicoRoom.activePlayerId = 'bot-player';
  bicoRoom.currentTurn = 6;
  const botBico = bicoRoom.players['bot-player'];
  botBico.vanguard = { instanceId: 'vg-bico', card: CARD_DATABASE['ds-astroea-bico-masques'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  botBico.hand = [CARD_DATABASE['ds-astroea-unica'], CARD_DATABASE['ds-tr-natalia']];
  botBico.drop = [];
  botBico.soul = [CARD_DATABASE['ds-astroea-g1']];
  botBico.damage = [{ card: CARD_DATABASE['ds-tr-natalia'], isFaceUp: true }];
  bicoRoom.players['p1'].damage = [{ card: CARD_DATABASE['de-tr-01'], isFaceUp: true }];
  const bicoAct = getBotAction(bicoRoom, 'bot-player');
  assert.notEqual(bicoAct?.type, 'DS_ACT_PROMPT', 'Bot should preserve single Astroea Persona Ride in hand');

  // 3. Tactician Bot conserves shields at 4+ damage when hand is thin & opp dmg < 4 (does not dump hand to RC)
  const conserveRoom = createInitialRoom('r-bot-conserve', 'CN01', 'p1', 'Human', 'deck-valstrax', 'bot-player', 'Bot', 'deck-valstrax');
  conserveRoom.status = 'PLAYING';
  conserveRoom.phase = 'MAIN';
  conserveRoom.activePlayerId = 'bot-player';
  conserveRoom.currentTurn = 6;
  const cBot = conserveRoom.players['bot-player'];
  cBot.vanguard = { instanceId: 'vg-c', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  cBot.divineSkillUsedThisGame = true;
  cBot.damage = Array.from({ length: 4 }, () => ({ card: CARD_DATABASE['de-tr-01'], isFaceUp: true }));
  cBot.hand = [CARD_DATABASE['de-epioth-g1'], CARD_DATABASE['de-tr-01'], CARD_DATABASE['de-tr-02']];
  conserveRoom.players['p1'].damage = [{ card: CARD_DATABASE['de-tr-01'], isFaceUp: true }];
  conserveRoom.players['p1'].vanguard = { instanceId: 'vg-p1', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  const cAct = getBotAction(conserveRoom, 'bot-player');
  assert.equal(cAct?.type, 'ADVANCE_PHASE', 'Bot at 4 damage with thin hand must conserve shield instead of dumping RC');

  // 4. Bot at 5 damage facing lethal attack NEVER passes when legal guard exists
  const lethalRoom = createInitialRoom('r-bot-lethal', 'LT01', 'p1', 'Human', 'deck-valstrax', 'bot-player', 'Bot', 'deck-valstrax');
  lethalRoom.status = 'PLAYING';
  lethalRoom.phase = 'BATTLE';
  lethalRoom.activePlayerId = 'p1';
  lethalRoom.currentTurn = 7;
  const lBot = lethalRoom.players['bot-player'];
  lBot.vanguard = { instanceId: 'vg-lbot', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  lBot.damage = Array.from({ length: 5 }, () => ({ card: CARD_DATABASE['de-tr-01'], isFaceUp: true }));
  lBot.hand = [CARD_DATABASE['de-tr-01'], CARD_DATABASE['de-ludroth-g1']];
  lethalRoom.currentAttack = {
    attackerZone: 'RC_FRONT_LEFT',
    targetZone: 'VC',
    totalAttackerPower: 28000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    driveCount: 0,
    remainingDrives: 0,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
  };
  const lGuard = getBotAction(lethalRoom, 'bot-player');
  assert.equal(lGuard?.type, 'DECLARE_GUARD', 'Bot at 5 damage must guard lethal attack when shield is in hand');
});

test('Valstrax Divine Deck/Drop confirm skips RevealedCardModal when skipRevealModal=true, and Bot Luard reads skills (holds GB/Stride cards, calls 1 Heart sacrifice, saves G3 Luard for Dragstrider)', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');
  const { getBotAction } = await import('../src/utils/botAi');

  // 1. VALSTRAX_DIVINE_SKILL_CONFIRM with skipRevealModal: true from DROP rides [Stand] without revealedCard
  const divDropRoom = createInitialRoom('r-div-drop', 'DD01', 'p1', 'Val', 'deck-valstrax', 'p2', 'Opp', 'deck-valstrax');
  divDropRoom.status = 'PLAYING';
  divDropRoom.phase = 'MAIN';
  divDropRoom.activePlayerId = 'p1';
  divDropRoom.currentTurn = 5;
  divDropRoom.players['p1'].vanguard = {
    instanceId: 'vg-base',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  divDropRoom.players['p2'].vanguard = {
    instanceId: 'vg-opp-g3',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  divDropRoom.players['p1'].damage = Array.from({ length: 4 }, () => ({ card: CARD_DATABASE['de-tr-01'], isFaceUp: true }));
  divDropRoom.players['p1'].drop = [CARD_DATABASE['de-valstrax-g3-wrath']];
  divDropRoom.players['p1'].deck = [CARD_DATABASE['de-ludroth-g1']];
  divDropRoom.players['p1'].hand = [];

  let sDiv = applyGameAction(divDropRoom, 'p1', { type: 'VALSTRAX_DIVINE_SKILL_PROMPT' });
  assert.ok(sDiv.pendingValstraxG3Divine);
  sDiv = applyGameAction(sDiv, 'p1', {
    type: 'VALSTRAX_DIVINE_SKILL_CONFIRM',
    source: 'DROP',
    index: 0,
    skipRevealModal: true,
  });
  assert.equal(sDiv.pendingValstraxG3Divine ?? null, null);
  assert.equal(sDiv.revealedCard ?? null, null, 'skipRevealModal must prevent RevealedCardModal from appearing');
  assert.equal(sDiv.players['p1'].vanguard?.card.id, 'de-valstrax-g3-wrath');
  assert.equal(sDiv.players['p1'].personaRideActive, true);
  assert.equal(sDiv.players['p1'].hand.length, 1);

  // 2. Bot on G4 Dragstrider, Luard must NEVER call G3 Dragheart, Luard from hand to RC (save it for Dragstrider discard!)
  const g4Room = createInitialRoom('r-luard-g4-save', 'LD01', 'p1', 'Human', 'deck-valstrax', 'bot-player', 'Bot', 'deck-keter-luard');
  g4Room.status = 'PLAYING';
  g4Room.phase = 'MAIN';
  g4Room.activePlayerId = 'bot-player';
  g4Room.currentTurn = 6;
  const g4Bot = g4Room.players['bot-player'];
  g4Bot.activeCrest = CARD_DATABASE['crest-dragheart-luard'];
  g4Bot.activeCrests = [CARD_DATABASE['crest-dragheart-luard']];
  g4Bot.vanguard = {
    instanceId: 'vg-dragstrider',
    card: CARD_DATABASE['gunit-dragstrider-luard'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  g4Bot.gZone = [
    { ...CARD_DATABASE['gunit-dragdriver-luard'], isFaceUp: true },
    { ...CARD_DATABASE['gunit-dragdriver-luard'], isFaceUp: true },
  ];
  g4Bot.drop = Array.from({ length: 7 }, () => CARD_DATABASE['keter-semias']);
  g4Bot.hand = [CARD_DATABASE['keter-luard-g3'], CARD_DATABASE['keter-tr-zawaluf'], CARD_DATABASE['keter-esras']];
  g4Bot.rearguards.RC_BACK_CENTER = {
    instanceId: 'rg-sem',
    card: CARD_DATABASE['keter-semias'],
    zone: 'RC_BACK_CENTER',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  g4Bot.rearguards.RC_BACK_LEFT = {
    instanceId: 'rg-lum',
    card: CARD_DATABASE['keter-luminosity-wizard'],
    zone: 'RC_BACK_LEFT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  g4Room.players['p1'].vanguard = {
    instanceId: 'p1-vg',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  const g4Act = getBotAction(g4Room, 'bot-player');
  assert.notEqual(g4Act?.type, 'CALL_REARGUARD', 'Bot on G4 Dragstrider must NOT call G3 Luard from hand to RC');
  assert.equal(g4Act?.type, 'ADVANCE_PHASE');

  // 3. Pre-GB Luard Bot holds GB-gated cards (Solemnize, Semias, Morfessa) and only calls 1 cheap Heart sacrifice (Luminosity -> RC_BACK_CENTER)
  const preGbRoom = createInitialRoom('r-luard-pregb', 'LD02', 'p1', 'Human', 'deck-valstrax', 'bot-player', 'Bot', 'deck-keter-luard');
  preGbRoom.status = 'PLAYING';
  preGbRoom.phase = 'MAIN';
  preGbRoom.activePlayerId = 'bot-player';
  preGbRoom.currentTurn = 5;
  const preBot = preGbRoom.players['bot-player'];
  preBot.activeCrest = CARD_DATABASE['crest-dragheart-luard'];
  preBot.activeCrests = [CARD_DATABASE['crest-dragheart-luard']];
  preBot.vanguard = {
    instanceId: 'vg-dragheart',
    card: CARD_DATABASE['keter-luard-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  preBot.gZone = [{ ...CARD_DATABASE['gunit-dragdriver-luard'], isFaceUp: false }];
  preBot.damage = [{ card: CARD_DATABASE['keter-semias'], isFaceUp: true }];
  preBot.drop = [];
  preBot.hand = [
    CARD_DATABASE['keter-solemnize-dragon'],
    CARD_DATABASE['keter-morfessa'],
    CARD_DATABASE['keter-semias'],
    CARD_DATABASE['keter-luminosity-wizard'],
    CARD_DATABASE['keter-tr-zawaluf'],
  ];
  preGbRoom.players['p1'].vanguard = {
    instanceId: 'p1-vg-g2',
    card: CARD_DATABASE['de-valstrax-g2'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  // First call: 1 Luminosity Wizard safely to RC_BACK_CENTER for next turn Heart sacrifice
  const sacAct = getBotAction(preGbRoom, 'bot-player');
  assert.equal(sacAct?.type, 'CALL_REARGUARD');
  if (sacAct?.type === 'CALL_REARGUARD') {
    assert.equal(preBot.hand[sacAct.handIndex].id, 'keter-luminosity-wizard');
    assert.equal(sacAct.targetZone, 'RC_BACK_CENTER');
  }
  const afterSac = applyGameAction(preGbRoom, 'bot-player', sacAct!);
  // After 1 sacrifice RG is placed pre-GB, Bot must HOLD Solemnize, Morfessa, and Semias!
  const nextPreAct = getBotAction(afterSac, 'bot-player');
  assert.equal(nextPreAct?.type, 'ADVANCE_PHASE', 'Bot pre-GB must conserve Solemnize, Morfessa, and Semias after calling 1 sacrifice unit');

  // 4. Bot Stride picks Dragstrider, Luard over Dragdriver when faceUpGZone >= 1, Ritual 7, and G3 Luard preserved
  const strideRoom = createInitialRoom('r-luard-stride', 'LD03', 'p1', 'Human', 'deck-valstrax', 'bot-player', 'Bot', 'deck-keter-luard');
  strideRoom.status = 'PLAYING';
  strideRoom.phase = 'RIDE';
  strideRoom.activePlayerId = 'bot-player';
  strideRoom.currentTurn = 7;
  const sBot = strideRoom.players['bot-player'];
  sBot.activeCrest = CARD_DATABASE['crest-dragheart-luard'];
  sBot.activeCrests = [CARD_DATABASE['crest-dragheart-luard']];
  sBot.vanguard = {
    instanceId: 'vg-heart',
    card: CARD_DATABASE['keter-luard-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  sBot.rideDeck = [];
  sBot.freeStrideThisTurn = true;
  sBot.gZone = [
    { ...CARD_DATABASE['gunit-dragdriver-luard'], isFaceUp: true },
    { ...CARD_DATABASE['gunit-dragdriver-luard'], isFaceUp: false },
    { ...CARD_DATABASE['gunit-dragstrider-luard'], isFaceUp: false },
  ];
  sBot.drop = Array.from({ length: 7 }, () => CARD_DATABASE['keter-semias']);
  sBot.damage = [{ card: CARD_DATABASE['keter-semias'], isFaceUp: true }];
  sBot.hand = [CARD_DATABASE['keter-luard-g3'], CARD_DATABASE['keter-semias'], CARD_DATABASE['keter-esras']];
  sBot.rearguards.RC_BACK_CENTER = {
    instanceId: 'rg-sac',
    card: CARD_DATABASE['keter-luminosity-wizard'],
    zone: 'RC_BACK_CENTER',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  strideRoom.players['p1'].vanguard = {
    instanceId: 'p1-vg-g3',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  strideRoom.players['p1'].damage = Array.from({ length: 3 }, () => ({ card: CARD_DATABASE['de-tr-01'], isFaceUp: true }));

  const strideAct = getBotAction(strideRoom, 'bot-player');
  assert.equal(strideAct?.type, 'PERFORM_STRIDE');
  if (strideAct?.type === 'PERFORM_STRIDE') {
    assert.equal(sBot.gZone[strideAct.gZoneIndex].id, 'gunit-dragstrider-luard', 'Bot must prioritize Dragstrider over Dragdriver when GB2 + Ritual 7 + G3 Luard are ready');
  }

  // 5. Dragstrider Battle Order: on a 5-Ritual board (VC + 2 Front + 2 Back), VC swings FIRST, retires the 2 back-row units, and keeps both Front RGs standing for Quad Drive triggers
  const battleRoom = createInitialRoom('r-dragstrider-atk', 'LD04', 'p1', 'Human', 'deck-valstrax', 'bot-player', 'Bot', 'deck-keter-luard');
  battleRoom.status = 'PLAYING';
  battleRoom.phase = 'BATTLE';
  battleRoom.activePlayerId = 'bot-player';
  battleRoom.currentTurn = 7;
  const bBot = battleRoom.players['bot-player'];
  bBot.activeCrest = CARD_DATABASE['crest-dragheart-luard'];
  bBot.activeCrests = [CARD_DATABASE['crest-dragheart-luard']];
  bBot.vanguard = {
    instanceId: 'vg-ds',
    card: CARD_DATABASE['gunit-dragstrider-luard'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  bBot.gZone = [{ ...CARD_DATABASE['gunit-dragdriver-luard'], isFaceUp: true }];
  bBot.drop = Array.from({ length: 7 }, () => CARD_DATABASE['keter-semias']);
  bBot.hand = [CARD_DATABASE['keter-luard-g3']];
  bBot.rearguards.RC_FRONT_LEFT = {
    instanceId: 'rg-fl',
    card: CARD_DATABASE['keter-morfessa'],
    zone: 'RC_FRONT_LEFT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  bBot.rearguards.RC_FRONT_RIGHT = {
    instanceId: 'rg-fr',
    card: CARD_DATABASE['keter-solemnize-dragon'],
    zone: 'RC_FRONT_RIGHT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  bBot.rearguards.RC_BACK_CENTER = {
    instanceId: 'rg-bc',
    card: CARD_DATABASE['keter-semias'],
    zone: 'RC_BACK_CENTER',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  bBot.rearguards.RC_BACK_LEFT = {
    instanceId: 'rg-bl',
    card: CARD_DATABASE['keter-luminosity-wizard'],
    zone: 'RC_BACK_LEFT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  battleRoom.players['p1'].vanguard = {
    instanceId: 'p1-vg-g3-b',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };

  const firstAtk = getBotAction(battleRoom, 'bot-player');
  assert.equal(firstAtk?.type, 'START_ATTACK');
  if (firstAtk?.type === 'START_ATTACK') {
    assert.equal(firstAtk.attackerZone, 'VC', 'With 5 Ritual units (including 2 back-row units), Dragstrider VC attacks first for Quad Drive triggers');
    const afterDragAtk = applyGameAction(battleRoom, 'bot-player', firstAtk);
    assert.equal(afterDragAtk.currentAttack?.driveCount, 4, 'Dragstrider must gain +1 Drive (Quad Drive)');
    assert.equal(afterDragAtk.currentAttack?.guardBlockMinGrade, 1, 'Dragstrider must block G1+ hand guard');
    assert.equal(afterDragAtk.players['bot-player'].rearguards.RC_FRONT_LEFT?.isRested, false, 'Front Left RG stays standing for triggers');
    assert.equal(afterDragAtk.players['bot-player'].rearguards.RC_FRONT_RIGHT?.isRested, false, 'Front Right RG stays standing for triggers');
    assert.equal(afterDragAtk.players['bot-player'].rearguards.RC_BACK_CENTER, null, 'Boosted Back Center retired first');
    assert.equal(afterDragAtk.players['bot-player'].rearguards.RC_BACK_LEFT, null, 'Back Left Luminosity retired second');
  }
});

test('Stoicheia 1: Unified markerDeck & Plant Token lifecycle (Rorowa G1/G2, Horuhoru Mushroom, reserve limits)', async () => {
  const {
    applyGameAction,
    createInitialRoom,
    getAvailablePlantTokens,
    getAvailableDragontreeMarkers,
  } = await import('../src/utils/gameLogic');

  const room = createInitialRoom('r-sto-1', 'ST01', 'p1', 'StoPlayer', 'deck-stoicheia-lianorn-vivace', 'p2', 'Opp', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'RIDE';
  room.activePlayerId = 'p1';
  room.currentTurn = 2;
  const p1 = room.players['p1'];

  // Unified markerDeck should have 5 plant tokens and 0 dragontree markers initially (G0 already on VC, 3 remain in Ride Deck)
  assert.equal(p1.rideDeck.length, 3);
  assert.equal(p1.deck.length + p1.hand.length, 46);
  assert.equal(getAvailablePlantTokens(p1).length, 5);
  assert.equal(getAvailableDragontreeMarkers(p1).length, 0);

  // Add a Dragontree marker to verify separation in unified markerDeck
  p1.markerDeck = [...(p1.markerDeck || []), CARD_DATABASE['marker-dragontree']];
  assert.equal(getAvailablePlantTokens(p1).length, 5);
  assert.equal(getAvailableDragontreeMarkers(p1).length, 1);

  // Ride Rorowa G1 from Ride Deck onto G0 -> pops STO_ROROWA_G1_TOKEN -> calls 1 Plant Token to RC_BACK_CENTER
  const g1RideIdx = p1.rideDeck.findIndex((c) => c.id === 'sto-rorowa-g1');
  assert.ok(g1RideIdx >= 0);
  p1.hand = [CARD_DATABASE['sto-horuhoru-mushroom']];
  let state = applyGameAction(room, 'p1', {
    type: 'RIDE_FROM_RIDE_DECK',
    rideDeckIndex: g1RideIdx,
    discardHandIndex: 0,
  });
  state = resolveSimSkill(state, 'p1', 'STO_ROROWA_G1_TOKEN');
  assert.equal(state.pendingStoicheiaSkill?.kind, 'ROROWA_G1_TOKEN');
  state = applyGameAction(state, 'p1', {
    type: 'STO_SKILL_CONFIRM',
    confirm: true,
    targetRcZone: 'RC_BACK_CENTER',
  });
  assert.equal(state.players['p1'].rearguards.RC_BACK_CENTER?.card.id.startsWith('sto-plant-token'), true);
  assert.equal(state.players['p1'].rearguards.RC_BACK_CENTER?.card.cardType, 'TOKEN_UNIT');
  assert.equal(getAvailablePlantTokens(state.players['p1']).length, 4);

  // Ride Rorowa G2 onto Rorowa G1 -> retires Plant Token at RC_BACK_CENTER (returns to markerDeck reserve, NOT drop!), calls 2 Plant Tokens
  state.phase = 'RIDE';
  state.players['p1'].hasRiddenThisTurn = false;
  state.players['p1'].hand = [CARD_DATABASE['sto-horuhoru-mushroom']];
  const g2RideIdx = state.players['p1'].rideDeck.findIndex((c) => c.id === 'sto-rorowa-g2');
  assert.ok(g2RideIdx >= 0);
  state = applyGameAction(state, 'p1', {
    type: 'RIDE_FROM_RIDE_DECK',
    rideDeckIndex: g2RideIdx,
    discardHandIndex: 0,
  });
  state = resolveSimSkill(state, 'p1', 'STO_ROROWA_G2_TOKEN');
  assert.equal(state.pendingStoicheiaSkill?.kind, 'ROROWA_G2_TOKEN');
  state = applyGameAction(state, 'p1', {
    type: 'STO_SKILL_CONFIRM',
    targetUnitZone: 'RC_BACK_CENTER',
    targetRcZones: ['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'],
  });
  assert.equal(state.players['p1'].rearguards.RC_BACK_CENTER, null);
  assert.equal(state.players['p1'].rearguards.RC_FRONT_LEFT?.card.id.startsWith('sto-plant-token'), true);
  assert.equal(state.players['p1'].rearguards.RC_FRONT_RIGHT?.card.id.startsWith('sto-plant-token'), true);
  assert.equal(getAvailablePlantTokens(state.players['p1']).length, 3);
  assert.equal(state.players['p1'].drop.some((c) => c.id.startsWith('sto-plant-token')), false, 'Plant Tokens must never enter Drop');

  // Horuhoru Mushroom ACT: soul-in self and call 2 Plant Tokens (up to reserve)
  state.phase = 'MAIN';
  state.players['p1'].hand = [CARD_DATABASE['sto-horuhoru-mushroom']];
  state = applyGameAction(state, 'p1', {
    type: 'CALL_REARGUARD',
    handIndex: 0,
    targetZone: 'RC_BACK_LEFT',
  });
  state = applyGameAction(state, 'p1', {
    type: 'STO_ACT_PROMPT',
    kind: 'HORUHORU_ACT',
    zone: 'RC_BACK_LEFT',
  });
  assert.equal(state.pendingStoicheiaSkill?.kind, 'HORUHORU_ACT');
  state = applyGameAction(state, 'p1', {
    type: 'STO_SKILL_CONFIRM',
    targetRcZones: ['RC_BACK_LEFT', 'RC_BACK_RIGHT'],
  });
  assert.equal(state.players['p1'].rearguards.RC_BACK_LEFT?.card.id.startsWith('sto-plant-token'), true);
  assert.equal(state.players['p1'].rearguards.RC_BACK_RIGHT?.card.id.startsWith('sto-plant-token'), true);
  assert.equal(state.players['p1'].soul.some((c) => c.id === 'sto-horuhoru-mushroom'), true);
  assert.equal(getAvailablePlantTokens(state.players['p1']).length, 1);

  // Overwriting a Plant Token with another RC returns the Plant Token back to markerDeck reserve
  state.players['p1'].hand = [CARD_DATABASE['sto-salvia']];
  state = applyGameAction(state, 'p1', {
    type: 'CALL_REARGUARD',
    handIndex: 0,
    targetZone: 'RC_BACK_LEFT',
  });
  assert.equal(getAvailablePlantTokens(state.players['p1']).length, 2);
  assert.equal(state.players['p1'].drop.some((c) => c.id === 'sto-plant-token'), false);
});

test('Stoicheia 2: Margaret (Ride discard & Persona intercept/stand lock) and [G] Guards (Elmeda, Lena, Mad Lady, Custodial Dragon)', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');
  const { getBotAction } = await import('../src/utils/botAi');

  // 1. Margaret Ride-phase discard + Persona Ride RC skill locking Intercept & Next Stand Phase
  const room = createInitialRoom('r-sto-2', 'ST02', 'p1', 'StoPlayer', 'deck-stoicheia-lianorn-vivace', 'bot-player', 'BotOpp', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'RIDE';
  room.activePlayerId = 'p1';
  room.currentTurn = 5;
  const p1 = room.players['p1'];
  const bot = room.players['bot-player'];
  p1.vanguard = { instanceId: 'vg-l', card: CARD_DATABASE['sto-lianorn-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  p1.soul = [CARD_DATABASE['sto-rorowa-g2'], CARD_DATABASE['sto-rorowa-g1']];
  p1.hand = [CARD_DATABASE['sto-lianorn-g3'], CARD_DATABASE['sto-margaret'], CARD_DATABASE['sto-diantha']];
  p1.damage = [{ card: CARD_DATABASE['sto-tr-pomela'], isFaceUp: true }];
  p1.deck = [CARD_DATABASE['sto-elmeda'], CARD_DATABASE['sto-rosarium-fairy']];

  bot.vanguard = { instanceId: 'vg-bot', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  bot.rearguards.RC_FRONT_LEFT = { instanceId: 'bot-fl', card: CARD_DATABASE['de-ludroth-king'], zone: 'RC_FRONT_LEFT', isRested: true, tempPower: 0, tempCritical: 0 };
  bot.rearguards.RC_FRONT_RIGHT = { instanceId: 'bot-fr', card: CARD_DATABASE['de-ruined-pinnacle-g2'], zone: 'RC_FRONT_RIGHT', isRested: true, tempPower: 0, tempCritical: 0 };

  // Discard Margaret when Riding from Ride Deck -> triggers STO_MARGARET_DISCARD
  p1.rideDeck = [{ ...CARD_DATABASE['sto-lianorn-vivace'], isOriginallyRideDeck: true }];
  let state = applyGameAction(room, 'p1', {
    type: 'RIDE_FROM_RIDE_DECK',
    rideDeckIndex: 0,
    discardHandIndex: 1,
  });
  // Resolve Vivace ride draw if queued, plus Margaret discard skill
  state = resolveSimSkill(state, 'p1', 'STO_MARGARET_DISCARD');
  assert.equal(state.pendingStoicheiaSkill?.kind, 'MARGARET_DISCARD');
  state = applyGameAction(state, 'p1', { type: 'STO_SKILL_CONFIRM', soulIndices: [0] });
  assert.equal(state.players['p1'].deck[state.players['p1'].deck.length - 1].id, 'sto-margaret');
  assert.equal(state.players['p1'].hand.some((c) => c.id === 'sto-elmeda'), true);

  // Now simulate Persona Ride + Margaret placed on RC -> CB(1) locks opponent intercept & front-row next Stand
  state.phase = 'MAIN';
  state.players['p1'].personaRideUsedThisTurn = true;
  state.players['p1'].hand = [CARD_DATABASE['sto-margaret']];
  state = applyGameAction(state, 'p1', { type: 'CALL_REARGUARD', handIndex: 0, targetZone: 'RC_FRONT_LEFT' });
  state = resolveSimSkill(state, 'p1', 'STO_MARGARET_PLACE');
  assert.equal(state.pendingStoicheiaSkill?.kind, 'MARGARET_PLACE');
  state = applyWithCost(applyGameAction, state, 'p1', { type: 'STO_SKILL_CONFIRM', confirm: true });
  assert.equal(state.players['bot-player'].cannotInterceptThisTurn, true);
  assert.equal(state.players['bot-player'].rearguards.RC_FRONT_LEFT?.cannotStandNextStandPhase, true);
  assert.equal(state.players['bot-player'].rearguards.RC_FRONT_RIGHT?.cannotStandNextStandPhase, true);

  // Bot attacks VC -> Bot must NOT be able to intercept when cannotInterceptThisTurn is true
  state.phase = 'BATTLE';
  state.players['bot-player'].rearguards.RC_FRONT_LEFT!.isRested = false;
  state = applyGameAction(state, 'p1', { type: 'START_ATTACK', attackerZone: 'VC', targetZone: 'VC' });
  const illegalIntercept = applyGameAction(state, 'bot-player', {
    type: 'DECLARE_GUARD',
    handCardIndices: [],
    interceptZones: ['RC_FRONT_LEFT'],
  });
  assert.equal(illegalIntercept.currentAttack?.guardedAmount, 0, 'Manual intercept must be blocked by Margaret');
  state.players['bot-player'].hand = [];
  const botAct = getBotAction(state, 'bot-player');
  assert.equal(botAct?.type, 'PASS_GUARD', 'Bot must not attempt Intercept when cannotInterceptThisTurn is true');

  // Elmeda [RC] & [G] skill + Lena / Mad Lady +5k [G] vs G3+
  state = applyGameAction(state, 'bot-player', { type: 'PASS_GUARD' });
  state.currentAttack!.step = 'DONE';
  state = applyGameAction(state, 'p1', { type: 'END_ATTACK_STEP' });

  // End Turn -> Bot STAND_AND_DRAW: front-row RGs locked by Margaret must remain Rested!
  state.players['bot-player'].rearguards.RC_FRONT_LEFT!.isRested = true;
  state.players['bot-player'].rearguards.RC_FRONT_RIGHT!.isRested = true;
  state = applyGameAction(state, 'p1', { type: 'END_TURN' });
  if (state.phase === 'END' && state.activePlayerId === 'p1') {
    state = applyGameAction(state, 'p1', { type: 'COMPLETE_END_TURN' });
  }
  assert.equal(state.activePlayerId, 'bot-player');
  assert.equal(state.players['bot-player'].rearguards.RC_FRONT_LEFT?.isRested, true, 'Margaret lock keeps front-left RG rested');
  assert.equal(state.players['bot-player'].rearguards.RC_FRONT_RIGHT?.isRested, true, 'Margaret lock keeps front-right RG rested');

  // Test Elmeda [G] +15k (20k total) + Lena (+5k -> 10k) + Mad Lady (+5k -> 20k) vs G3+ VG
  const gRoom = createInitialRoom('r-sto-g', 'ST02G', 'p1', 'StoDef', 'deck-stoicheia-lianorn-vivace', 'p2', 'Atk', 'deck-valstrax');
  gRoom.status = 'PLAYING';
  gRoom.phase = 'BATTLE';
  gRoom.activePlayerId = 'p2';
  gRoom.currentTurn = 6;
  const dp1 = gRoom.players['p1'];
  dp1.vanguard = { instanceId: 'vg-d', card: CARD_DATABASE['sto-lianorn-vivace'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  dp1.soul = [
    { ...CARD_DATABASE['sto-rorowa-g1'], isOriginallyRideDeck: true },
    { ...CARD_DATABASE['sto-rorowa-g2'], isOriginallyRideDeck: true },
  ];
  dp1.hand = [
    CARD_DATABASE['sto-elmeda'],
    CARD_DATABASE['sto-tr-lena-sir'],
    CARD_DATABASE['sto-tr-madlady-sir'],
  ];
  gRoom.players['p2'].vanguard = { instanceId: 'vg-a', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  gRoom.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    totalAttackerPower: 60000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    driveCount: 2,
    remainingDrives: 2,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
  };
  const guarded = applyGameAction(gRoom, 'p1', {
    type: 'DECLARE_GUARD',
    handCardIndices: [0, 1, 2],
    elmedaPayRideDeckCost: true,
    elmedaCostSources: [{ source: 'SOUL', index: 0 }, { source: 'SOUL', index: 1 }],
  });
  // Elmeda: 5000 + 15000 = 20000; Lena: 5000 + 5000 = 10000; Mad Lady: 15000 + 5000 = 20000 => 50,000 Shield!
  assert.equal(guarded.currentAttack?.guardedAmount, 50000);
  assert.equal(guarded.players['p1'].rideDeck.length, 5);

  // Elmeda [RC] On-Place: return 2 Ride Deck cards -> SC(2) + +5,000 Power
  const elRoom = createInitialRoom('r-sto-elrc', 'ST02E', 'p1', 'Sto', 'deck-stoicheia-lianorn-vivace', 'p2', 'Opp', 'deck-valstrax');
  elRoom.status = 'PLAYING';
  elRoom.phase = 'MAIN';
  elRoom.activePlayerId = 'p1';
  elRoom.players['p1'].vanguard = { instanceId: 'vg-e', card: CARD_DATABASE['sto-lianorn-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  elRoom.players['p1'].soul = [
    { ...CARD_DATABASE['sto-rorowa-g1'], isOriginallyRideDeck: true },
    { ...CARD_DATABASE['sto-rorowa-g2'], isOriginallyRideDeck: true },
  ];
  elRoom.players['p1'].hand = [CARD_DATABASE['sto-elmeda']];
  let es = applyGameAction(elRoom, 'p1', { type: 'CALL_REARGUARD', handIndex: 0, targetZone: 'RC_FRONT_LEFT' });
  es = resolveSimSkill(es, 'p1', 'STO_ELMEDA_PLACE');
  assert.equal(es.pendingStoicheiaSkill?.kind, 'ELMEDA_PLACE');
  es = applyGameAction(es, 'p1', {
    type: 'STO_SKILL_CONFIRM',
    rideDeckPickSources: [{ source: 'SOUL', index: 0 }, { source: 'SOUL', index: 1 }],
  });
  assert.equal(es.pendingStoicheiaSkill?.kind, 'ELMEDA_BUFF_PICK');
  es = applyGameAction(es, 'p1', { type: 'STO_SKILL_CONFIRM', targetUnitZone: 'VC' });
  assert.equal(es.players['p1'].soul.length, 2, 'Elmeda SC(2) replenished soul after returning 2 Ride Deck cards');
  assert.equal(es.players['p1'].vanguard?.tempPower, 5000);
});

test('Stoicheia 3: Multi-zone Search/Call/Markers/Orders (Mystiark Habitat, Festoso, Bud Blessing, Deps Eli, Diantha, Rosarium Fairy, Black Tears)', async () => {
  const { applyGameAction, createInitialRoom, calculateUnitPower, hasDragontreeMarkerOnZone } = await import('../src/utils/gameLogic');

  const room = createInitialRoom('r-sto-3', 'ST03', 'p1', 'StoPlayer', 'deck-stoicheia-lianorn-vivace', 'p2', 'Opp', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'MAIN';
  room.activePlayerId = 'p1';
  room.currentTurn = 5;
  const p1 = room.players['p1'];
  p1.vanguard = { instanceId: 'vg-3', card: CARD_DATABASE['sto-lianorn-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  room.players['p2'].vanguard = { instanceId: 'vg-3-opp', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  p1.damage = [
    { card: CARD_DATABASE['sto-tr-pomela'], isFaceUp: true },
    { card: CARD_DATABASE['sto-tr-alana-sir'], isFaceUp: true },
    { card: CARD_DATABASE['sto-tr-kiwi'], isFaceUp: true },
  ];
  p1.soul = [CARD_DATABASE['sto-rorowa-g1']];
  p1.markerDeck = [CARD_DATABASE['marker-dragontree'], CARD_DATABASE['sto-plant-token'], CARD_DATABASE['sto-plant-token']];

  // 1. Deps Eli: CB(1) + SB(1) -> places Dragontree Marker on empty RC + searches Mask of Hydragrum
  p1.hand = [CARD_DATABASE['sto-depths-eli']];
  p1.deck = [CARD_DATABASE['order-mask-of-hydragrum'], CARD_DATABASE['sto-salvia'], CARD_DATABASE['sto-order-mystiark-habitat'], CARD_DATABASE['sto-diantha']];
  let state = applyGameAction(room, 'p1', { type: 'CALL_REARGUARD', handIndex: 0, targetZone: 'RC_FRONT_RIGHT' });
  state = resolveSimSkill(state, 'p1', 'STO_DEPS_ELI_PLACE');
  assert.equal(state.pendingStoicheiaSkill?.kind, 'DEPS_ELI_COST');
  state = applyWithCost(applyGameAction, state, 'p1', { type: 'STO_SKILL_CONFIRM', confirm: true });
  assert.equal(state.pendingStoicheiaSkill?.kind, 'DEPS_ELI_MARKER');
  state = applyGameAction(state, 'p1', { type: 'STO_SKILL_CONFIRM', targetRcZone: 'RC_FRONT_LEFT' });
  assert.equal(state.pendingStoicheiaSkill?.kind, 'DEPS_ELI_SEARCH');
  const maskIdx = state.players['p1'].deck.findIndex((c) => c.id === 'order-mask-of-hydragrum');
  assert.ok(maskIdx >= 0);
  state = applyGameAction(state, 'p1', { type: 'STO_SKILL_CONFIRM', deckIndex: maskIdx });
  assert.equal(hasDragontreeMarkerOnZone(state.players['p1'], 'RC_FRONT_LEFT'), true);
  assert.equal(state.players['p1'].hand.some((c) => c.id === 'order-mask-of-hydragrum'), true);

  // 2. Mystiark Habitat Normal Order -> CONT[Deck] picks another Mystiark Habitat -> goes to HAND instead of RC/Drop!
  state.players['p1'].hand = [CARD_DATABASE['sto-order-mystiark-habitat'], CARD_DATABASE['sto-order-bud-blessing']];
  state.players['p1'].deck = [CARD_DATABASE['sto-order-mystiark-habitat'], CARD_DATABASE['sto-salvia']];
  state = applyGameAction(state, 'p1', { type: 'PLAY_ORDER_FROM_HAND', handIndex: 0 });
  assert.equal(state.pendingStoicheiaSkill?.kind, 'MYSTIARK_HABITAT_ORDER');
  state = applyGameAction(state, 'p1', { type: 'STO_SKILL_CONFIRM', topIndex: 0 });
  assert.equal(state.players['p1'].hand.some((c) => c.id === 'sto-order-mystiark-habitat'), true, 'Mystiark Habitat revealed from top 7 goes to Hand');

  // 3. Festoso Dragon: top 3 -> Mystiark Habitat -> goes to Hand (and another call test with temporary boost)
  state.players['p1'].hand = [CARD_DATABASE['sto-festoso-dragon']];
  state.players['p1'].deck = [CARD_DATABASE['sto-order-mystiark-habitat'], CARD_DATABASE['sto-tr-pomela']];
  state = applyGameAction(state, 'p1', { type: 'CALL_REARGUARD', handIndex: 0, targetZone: 'RC_BACK_LEFT' });
  state = resolveSimSkill(state, 'p1', 'STO_FESTOSO_PLACE');
  state = applyWithCost(applyGameAction, state, 'p1', { type: 'STO_SKILL_CONFIRM', confirm: true });
  assert.equal(state.pendingStoicheiaSkill?.kind, 'FESTOSO_PLACE');
  assert.equal(state.pendingStoicheiaSkill?.topCards?.length, 2);
  state = applyGameAction(state, 'p1', { type: 'STO_SKILL_CONFIRM', topIndex: 0 });
  assert.equal(state.players['p1'].hand.some((c) => c.id === 'sto-order-mystiark-habitat'), true);

  // 4. Bud Blessing Normal Order: Plant Token (5,000) gets +10,000 Power and On-Hit Return (Plant Token disappears cleanly)
  state.players['p1'].playedNormalOrderThisTurn = false;
  state.players['p1'].hand = [CARD_DATABASE['sto-order-bud-blessing'], CARD_DATABASE['sto-rosarium-fairy']];
  state.players['p1'].rearguards.RC_FRONT_LEFT = {
    instanceId: 'tok-bud',
    card: CARD_DATABASE['sto-plant-token'],
    zone: 'RC_FRONT_LEFT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  state = applyGameAction(state, 'p1', { type: 'PLAY_ORDER_FROM_HAND', handIndex: 0 });
  assert.equal(state.players['p1'].rearguards.RC_FRONT_LEFT?.grantedBudBlessingUntilEot, true);
  assert.equal(calculateUnitPower(state.players['p1'].rearguards.RC_FRONT_LEFT!, 'RC_FRONT_LEFT', state.players['p1']), 15000);

  // 5. Rosarium Fairy attack copies back-row unit's power
  state.players['p1'].rearguards.RC_BACK_CENTER = {
    instanceId: 'salvia-back',
    card: CARD_DATABASE['sto-salvia'],
    zone: 'RC_BACK_CENTER',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  state.players['p1'].rearguards.RC_FRONT_LEFT = {
    instanceId: 'ros-atk',
    card: CARD_DATABASE['sto-rosarium-fairy'],
    zone: 'RC_FRONT_LEFT',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  state.phase = 'BATTLE';
  state = applyGameAction(state, 'p1', { type: 'START_ATTACK', attackerZone: 'RC_FRONT_LEFT', targetZone: 'VC' });
  state = resolveSimSkill(state, 'p1', 'STO_ROSARIUM_ATTACK');
  state = applyGameAction(state, 'p1', { type: 'STO_SKILL_CONFIRM', targetUnitZone: 'RC_BACK_CENTER' });
  assert.equal(state.currentAttack?.totalAttackerPower, 8000 + 8000);
});

test('Stoicheia 4: Lianorn G3, Lianorn Masques, Lianorn Vivace (<UnisonDress>), Luster Impart, Elentis, and Blessfavor OT', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');

  const room = createInitialRoom('r-sto-4', 'ST04', 'p1', 'StoPlayer', 'deck-stoicheia-lianorn-vivace', 'p2', 'Opp', 'deck-valstrax');
  room.status = 'PLAYING';
  room.phase = 'MAIN';
  room.activePlayerId = 'p1';
  room.currentTurn = 6;
  const p1 = room.players['p1'];
  const p2 = room.players['p2'];
  p1.vanguard = { instanceId: 'vg-viv', card: CARD_DATABASE['sto-lianorn-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  p1.soul = [CARD_DATABASE['sto-rorowa-g2'], CARD_DATABASE['sto-rorowa-g1']];
  p1.damage = [
    { card: CARD_DATABASE['sto-tr-pomela'], isFaceUp: true },
    { card: CARD_DATABASE['sto-tr-alana-sir'], isFaceUp: true },
  ];
  p1.hand = [CARD_DATABASE['sto-lianorn-vivace'], CARD_DATABASE['sto-salvia']];
  p1.deck = Array.from({ length: 10 }, () => CARD_DATABASE['sto-tr-dual-pressure']);
  p2.vanguard = { instanceId: 'vg-p2', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  p2.damage = [{ card: CARD_DATABASE['de-tr-01'], isFaceUp: true }];

  // Ride Lianorn Vivace onto Lianorn G3 -> <UnisonDress> activates & draws 1
  room.phase = 'RIDE';
  let state = applyGameAction(room, 'p1', { type: 'RIDE_FROM_HAND', handIndex: 0 });
  assert.equal(state.players['p1'].vanguard?.card.id, 'sto-lianorn-vivace');
  assert.equal(state.players['p1'].hand.length, 2, 'Vivace UnisonDress ride draws 1 card');

  // Set up full board: Front Left = Luster Impart (rested), Front Right = Rosarium (rested), Back Left = Elentis, Back Center = Salvia, Back Right = Luster Impart
  state.phase = 'BATTLE';
  const sp1 = state.players['p1'];
  sp1.rearguards.RC_FRONT_LEFT = { instanceId: 'fl-luster', card: CARD_DATABASE['sto-luster-impart'], zone: 'RC_FRONT_LEFT', isRested: true, tempPower: 0, tempCritical: 0 };
  sp1.rearguards.RC_FRONT_RIGHT = { instanceId: 'fr-ros', card: CARD_DATABASE['sto-rosarium-fairy'], zone: 'RC_FRONT_RIGHT', isRested: true, tempPower: 0, tempCritical: 0 };
  sp1.rearguards.RC_BACK_LEFT = { instanceId: 'bl-elen', card: CARD_DATABASE['sto-elentis'], zone: 'RC_BACK_LEFT', isRested: true, tempPower: 0, tempCritical: 0 };
  sp1.rearguards.RC_BACK_CENTER = { instanceId: 'bc-sal', card: CARD_DATABASE['sto-salvia'], zone: 'RC_BACK_CENTER', isRested: true, tempPower: 0, tempCritical: 0 };
  sp1.rearguards.RC_BACK_RIGHT = { instanceId: 'br-l2', card: CARD_DATABASE['sto-luster-impart'], zone: 'RC_BACK_RIGHT', isRested: true, tempPower: 0, tempCritical: 0 };

  // Unboosted Vivace VC attack -> Stands ALL RGs and boosts with ALL RGs (even G2 Front-Row non-boosters!)
  state = applyGameAction(state, 'p1', { type: 'START_ATTACK', attackerZone: 'VC', targetZone: 'VC' });
  assert.equal(state.players['p1'].vivaceAttackUsedThisTurn, true);
  assert.equal(state.currentAttack?.boostZones?.length, 5, 'Vivace UnisonDress boosts with all 5 RGs');
  assert.equal((state.players['p1'].vgBoostCountThisTurn || 0) >= 3, true);

  // Guard pass -> Drive Checks -> End Battle -> Vivace EOB Stands 3 units + +5k / VC -1 Drive -> Triggers Luster Impart!
  state = applyGameAction(state, 'p2', { type: 'PASS_GUARD' });
  // Perform 2 Drives with normal deck
  let driveGuard = 0;
  while (state.currentAttack && state.currentAttack.step === 'DRIVE_STEP' && driveGuard++ < 20) {
    state = applyGameAction(state, 'p1', { type: 'PERFORM_DRIVE_CHECK' });
    if (state.pendingCheckReveal) {
      state = applyGameAction(state, state.pendingCheckReveal.playerId, {
        type: 'COMPLETE_CHECK_REVEAL',
        revealId: state.pendingCheckReveal.id,
      });
    }
    if (state.activeTrigger) {
      state = applyGameAction(state, 'p1', { type: 'RESOLVE_TRIGGER_TARGET', powerZone: 'VC' });
    }
  }
  state = applyGameAction(state, 'p1', { type: 'END_ATTACK_STEP' });
  state = resolveSimSkill(state, 'p1', 'STO_LIANORN_VIVACE_STAND_END');
  assert.equal(state.pendingStoicheiaSkill?.kind, 'LIANORN_VIVACE_STAND_END');
  state = applyWithCost(applyGameAction, state, 'p1', {
    type: 'STO_SKILL_CONFIRM',
    targetUnitZones: ['VC', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT'],
  });
  assert.equal(state.players['p1'].vanguard?.isRested, false);
  assert.equal(state.players['p1'].vgDriveModifierThisTurn, -1);

  // Luster Impart queued on Stand!
  state = resolveSimSkill(state, 'p1', 'STO_LUSTER_STAND');
  assert.equal(state.pendingStoicheiaSkill?.kind, 'LUSTER_STAND');
  const handBeforeLuster = state.players['p1'].hand.length;
  state = applyGameAction(state, 'p1', { type: 'STO_SKILL_CONFIRM', soulIndices: [0] });
  assert.equal(state.players['p1'].hand.length, handBeforeLuster + 1);
  assert.equal(state.players['p1'].rearguards.RC_FRONT_LEFT?.tempPower, 10000);

  // Elentis EOT: all damage face down + vgBoostCountThisTurn >= 3 -> retire self, draw 1, CC(1)
  state.players['p1'].damage = [{ card: CARD_DATABASE['sto-tr-pomela'], isFaceUp: false }];
  state = applyGameAction(state, 'p1', { type: 'END_TURN' });
  state = resolveSimSkill(state, 'p1', 'STO_ELENTIS_EOT');
  assert.equal(state.pendingStoicheiaSkill?.kind, 'ELENTIS_EOT');
  const handBeforeElen = state.players['p1'].hand.length;
  state = applyGameAction(state, 'p1', { type: 'STO_SKILL_CONFIRM', confirm: true, damageIndex: 0 });
  assert.equal(state.players['p1'].rearguards.RC_BACK_LEFT, null);
  assert.equal(state.players['p1'].hand.length, handBeforeElen + 1);
  assert.equal(state.players['p1'].damage[0].isFaceUp, true, 'Elentis Counter Charged when no face-up damage existed');

  // Blessfavor OT Drive Check: +10k front row, +1 Crit, extra draw, and unconditional Heal 1 when damage > 0
  const otRoom = createInitialRoom('r-sto-ot', 'STOT', 'p1', 'Sto', 'deck-stoicheia-lianorn-vivace', 'p2', 'Opp', 'deck-valstrax');
  otRoom.status = 'PLAYING';
  otRoom.phase = 'BATTLE';
  otRoom.activePlayerId = 'p1';
  otRoom.players['p1'].vanguard = { instanceId: 'vg-o', card: CARD_DATABASE['sto-lianorn-vivace'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  otRoom.players['p1'].rearguards.RC_FRONT_LEFT = { instanceId: 'fl-o', card: CARD_DATABASE['sto-salvia'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 };
  otRoom.players['p1'].damage = [
    { card: CARD_DATABASE['sto-tr-pomela'], isFaceUp: true },
  ];
  otRoom.players['p2'].damage = [
    { card: CARD_DATABASE['de-tr-01'], isFaceUp: true },
    { card: CARD_DATABASE['de-tr-01'], isFaceUp: true },
    { card: CARD_DATABASE['de-tr-01'], isFaceUp: true },
  ];
  otRoom.players['p1'].deck = [CARD_DATABASE['sto-diantha'], CARD_DATABASE['sto-elmeda']];
  otRoom.players['p1'].hand = [];
  otRoom.players['p1'].triggerZone = CARD_DATABASE['sto-tr-ot-blessfavor'];
  otRoom.activeTrigger = {
    triggerCard: CARD_DATABASE['sto-tr-ot-blessfavor'],
    triggerType: 'OVER',
    isDamageCheck: false,
    recipientPlayerId: 'p1',
  };
  const afterOt = applyWithCost(applyGameAction, otRoom, 'p1', {
    type: 'RESOLVE_TRIGGER_TARGET',
    powerZone: 'VC',
    overTriggerSecondaryZone: 'RC_FRONT_LEFT',
    healDamageIndex: 0,
  });
  assert.equal(afterOt.players['p1'].hand.length, 2, 'Blessfavor OT draws 1 normal + 1 bonus card on Drive Check');
  assert.equal(afterOt.players['p1'].damage.length, 0, 'Blessfavor OT heals 1 on Drive Check even when player damage < opponent damage');
  assert.equal(afterOt.players['p1'].rearguards.RC_FRONT_LEFT?.tempCritical, 1);
  assert.equal(afterOt.players['p1'].vanguard?.tempPower, 10000 + 100000000);

  // Blessfavor OT Damage Check: ONLY +100M + Draw 1 (no extra draw, no front +10k, no +1 Crit, no Heal)
  const otDmgRoom = createInitialRoom('r-sto-ot-dmg', 'STOD', 'p1', 'Sto', 'deck-stoicheia-lianorn-vivace', 'p2', 'Opp', 'deck-valstrax');
  otDmgRoom.status = 'PLAYING';
  otDmgRoom.phase = 'BATTLE';
  otDmgRoom.activePlayerId = 'p2';
  otDmgRoom.players['p1'].vanguard = { instanceId: 'vg-od', card: CARD_DATABASE['sto-lianorn-vivace'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  otDmgRoom.players['p1'].rearguards.RC_FRONT_LEFT = { instanceId: 'fl-od', card: CARD_DATABASE['sto-salvia'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 };
  otDmgRoom.players['p1'].damage = [
    { card: CARD_DATABASE['sto-tr-pomela'], isFaceUp: true },
    { card: CARD_DATABASE['sto-tr-kiwi'], isFaceUp: true },
  ];
  otDmgRoom.players['p1'].deck = [CARD_DATABASE['sto-diantha'], CARD_DATABASE['sto-elmeda']];
  otDmgRoom.players['p1'].hand = [];
  otDmgRoom.players['p1'].triggerZone = CARD_DATABASE['sto-tr-ot-blessfavor'];
  otDmgRoom.activeTrigger = {
    triggerCard: CARD_DATABASE['sto-tr-ot-blessfavor'],
    triggerType: 'OVER',
    isDamageCheck: true,
    recipientPlayerId: 'p1',
  };
  const afterDmgOt = applyWithCost(applyGameAction, otDmgRoom, 'p1', {
    type: 'RESOLVE_TRIGGER_TARGET',
    powerZone: 'VC',
  });
  assert.equal(afterDmgOt.players['p1'].hand.length, 1, 'Blessfavor OT draws only 1 card on Damage Check');
  assert.equal(afterDmgOt.players['p1'].damage.length, 2, 'Blessfavor OT does not heal on Damage Check');
  assert.equal(afterDmgOt.players['p1'].rearguards.RC_FRONT_LEFT?.tempPower, 0, 'Blessfavor OT does not buff front row on Damage Check');
  assert.equal(afterDmgOt.players['p1'].rearguards.RC_FRONT_LEFT?.tempCritical, 0, 'Blessfavor OT does not add Crit on Damage Check');
  assert.equal(afterDmgOt.players['p1'].vanguard?.tempPower, 100000000);

  // Vivace UnisonDress Boost-All + Blessfavor OT adds +10k from all 3 front-row units (+30k) + 100M to totalAttackerPower
  const vivOtRoom = createInitialRoom('r-sto-viv-ot', 'STVO', 'p1', 'Sto', 'deck-stoicheia-lianorn-vivace', 'p2', 'Opp', 'deck-valstrax');
  vivOtRoom.status = 'PLAYING';
  vivOtRoom.phase = 'BATTLE';
  vivOtRoom.activePlayerId = 'p1';
  vivOtRoom.currentTurn = 7;
  vivOtRoom.players['p1'].vanguard = { instanceId: 'vg-vo', card: CARD_DATABASE['sto-lianorn-vivace'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0, isUnisonDressed: true };
  vivOtRoom.players['p1'].rearguards.RC_FRONT_LEFT = { instanceId: 'fl-vo', card: CARD_DATABASE['sto-salvia'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 };
  vivOtRoom.players['p1'].rearguards.RC_FRONT_RIGHT = { instanceId: 'fr-vo', card: CARD_DATABASE['sto-rosarium-fairy'], zone: 'RC_FRONT_RIGHT', isRested: false, tempPower: 0, tempCritical: 0 };
  vivOtRoom.players['p1'].rearguards.RC_BACK_CENTER = { instanceId: 'bc-vo', card: CARD_DATABASE['sto-luster-impart'], zone: 'RC_BACK_CENTER', isRested: false, tempPower: 0, tempCritical: 0 };
  vivOtRoom.players['p1'].damage = [{ card: CARD_DATABASE['sto-tr-pomela'], isFaceUp: true }];
  vivOtRoom.players['p1'].deck = [CARD_DATABASE['sto-tr-ot-blessfavor'], CARD_DATABASE['sto-diantha'], CARD_DATABASE['sto-elmeda']];
  vivOtRoom.players['p1'].hand = [];
  vivOtRoom.players['p2'].vanguard = { instanceId: 'p2-vg-vo', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  let vivOtState = applyGameAction(vivOtRoom, 'p1', { type: 'START_ATTACK', attackerZone: 'VC', targetZone: 'VC' });
  vivOtState = applyGameAction(vivOtState, 'p2', { type: 'PASS_GUARD' });
  const powerBeforeVivOt = vivOtState.currentAttack!.totalAttackerPower;
  vivOtState = applyGameAction(vivOtState, 'p1', { type: 'PERFORM_DRIVE_CHECK' });
  if (vivOtState.pendingCheckReveal) {
    vivOtState = applyGameAction(vivOtState, 'p1', { type: 'COMPLETE_CHECK_REVEAL' });
  }
  assert.equal(vivOtState.activeTrigger?.triggerCard.id, 'sto-tr-ot-blessfavor');
  vivOtState = applyWithCost(applyGameAction, vivOtState, 'p1', {
    type: 'RESOLVE_TRIGGER_TARGET',
    powerZone: 'VC',
    overTriggerSecondaryZone: 'VC',
    healDamageIndex: 0,
  });
  assert.equal(
    vivOtState.currentAttack?.totalAttackerPower,
    powerBeforeVivOt + 100000000 + 30000,
    'Blessfavor OT adds +100M and +10k from VC + both boosting front-row RGs to totalAttackerPower'
  );
  assert.equal(vivOtState.players['p1'].hand.length, 2, 'Blessfavor OT normal + bonus draw (2 cards), OT itself removed from game');
  assert.equal(vivOtState.players['p1'].damage.length, 0, 'Blessfavor OT heals 1 during Vivace Drive Check');
});

test('Stoicheia 5: Bot AI Parity on deck-stoicheia-lianorn-vivace (Ride Deck, Horuhoru, Vivace UnisonDress, Elmeda Guard, Blessfavor OT)', async () => {
  const { applyGameAction, createInitialRoom, getAvailablePlantTokens } = await import('../src/utils/gameLogic');
  const { getBotAction } = await import('../src/utils/botAi');

  const room = createInitialRoom('r-sto-bot', 'STB1', 'p1', 'Human', 'deck-valstrax', 'bot-player', 'BotSto', 'deck-stoicheia-lianorn-vivace');
  room.status = 'PLAYING';
  room.phase = 'RIDE';
  room.activePlayerId = 'bot-player';
  room.currentTurn = 2;

  const bot = room.players['bot-player'];
  const p1 = room.players['p1'];
  p1.vanguard = { instanceId: 'p1-vg', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };

  // 1. Bot rides Rorowa G1 and resolves ROROWA_G1_TOKEN cleanly
  bot.hand = [CARD_DATABASE['sto-horuhoru-mushroom'], CARD_DATABASE['sto-order-bud-blessing'], CARD_DATABASE['sto-diantha']];
  let safety = 0;
  let state = room;
  while (state.activePlayerId === 'bot-player' && state.phase === 'RIDE' && safety++ < 10) {
    const act = getBotAction(state, 'bot-player');
    assert.ok(act, 'Bot must emit valid RIDE phase action');
    state = applyGameAction(state, 'bot-player', act!);
  }
  assert.equal(state.players['bot-player'].vanguard?.card.id, 'sto-rorowa-g1');
  assert.equal(state.players['bot-player'].rearguards.RC_BACK_CENTER?.card.id.startsWith('sto-plant-token'), true);
  assert.equal(getAvailablePlantTokens(state.players['bot-player']).length, 4);

  // 2. Bot on Lianorn Vivace UnisonDress Battle Phase swings VG unboosted to trigger Stand-All + Boost-All!
  const bRoom = createInitialRoom('r-sto-bot-bat', 'STB2', 'p1', 'Human', 'deck-valstrax', 'bot-player', 'BotSto', 'deck-stoicheia-lianorn-vivace');
  bRoom.status = 'PLAYING';
  bRoom.phase = 'BATTLE';
  bRoom.activePlayerId = 'bot-player';
  bRoom.currentTurn = 7;
  const bBot = bRoom.players['bot-player'];
  bBot.vanguard = { instanceId: 'b-vg-viv', card: CARD_DATABASE['sto-lianorn-vivace'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0, isUnisonDressed: true };
  bBot.rearguards.RC_FRONT_LEFT = { instanceId: 'b-fl', card: CARD_DATABASE['sto-rosarium-fairy'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 };
  bBot.rearguards.RC_BACK_LEFT = { instanceId: 'b-bl', card: CARD_DATABASE['sto-luster-impart'], zone: 'RC_BACK_LEFT', isRested: false, tempPower: 0, tempCritical: 0 };
  bBot.rearguards.RC_BACK_CENTER = { instanceId: 'b-bc', card: CARD_DATABASE['sto-salvia'], zone: 'RC_BACK_CENTER', isRested: false, tempPower: 0, tempCritical: 0 };
  bBot.damage = [{ card: CARD_DATABASE['sto-tr-pomela'], isFaceUp: true }];
  bRoom.players['p1'].vanguard = { instanceId: 'p1-vg-b', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };

  // Front RG swings first
  const batAct1 = getBotAction(bRoom, 'bot-player');
  assert.equal(batAct1?.type, 'START_ATTACK');
  if (batAct1?.type === 'START_ATTACK') {
    assert.equal(batAct1.attackerZone, 'RC_FRONT_LEFT');
  }
  let bState = applyGameAction(bRoom, 'bot-player', batAct1!);
  bState = applyGameAction(bState, 'p1', { type: 'PASS_GUARD' });
  bState = applyGameAction(bState, 'bot-player', { type: 'END_ATTACK_STEP' });

  // Then Vivace VG MUST swing unboosted (boostZone undefined) so UnisonDress auto-stands & boosts with ALL RGs!
  const batAct2 = getBotAction(bState, 'bot-player');
  assert.equal(batAct2?.type, 'START_ATTACK');
  if (batAct2?.type === 'START_ATTACK') {
    assert.equal(batAct2.attackerZone, 'VC');
    assert.equal(batAct2.boostZone, undefined, 'Bot Vivace must attack unboosted to trigger <UnisonDress>');
  }
  bState = applyGameAction(bState, 'bot-player', batAct2!);
  assert.equal(bState.players['bot-player'].vivaceAttackUsedThisTurn, true);
  assert.equal((bState.currentAttack?.boostZones?.length || 0) >= 2, true, 'Bot Vivace UnisonDress stood and boosted with all RGs');

  // 3. Bot Guard uses Elmeda +15k Ride Deck cost when lethal/high power attack targets Bot VC
  const gBotRoom = createInitialRoom('r-sto-bot-guard', 'STB3', 'p1', 'Human', 'deck-valstrax', 'bot-player', 'BotSto', 'deck-stoicheia-lianorn-vivace');
  gBotRoom.status = 'PLAYING';
  gBotRoom.phase = 'BATTLE';
  gBotRoom.activePlayerId = 'p1';
  gBotRoom.currentTurn = 7;
  const gb = gBotRoom.players['bot-player'];
  gb.vanguard = { instanceId: 'b-vg-g', card: CARD_DATABASE['sto-lianorn-vivace'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  gb.damage = Array.from({ length: 5 }, () => ({ card: CARD_DATABASE['sto-tr-pomela'], isFaceUp: true }));
  gb.soul = [
    { ...CARD_DATABASE['sto-rorowa-g1'], isOriginallyRideDeck: true },
    { ...CARD_DATABASE['sto-rorowa-g2'], isOriginallyRideDeck: true },
  ];
  gb.hand = [CARD_DATABASE['sto-elmeda']];
  gBotRoom.players['p1'].vanguard = { instanceId: 'p1-vg-g', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  gBotRoom.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    totalAttackerPower: 30000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    driveCount: 2,
    remainingDrives: 2,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
  };
  const guardAct = getBotAction(gBotRoom, 'bot-player');
  assert.equal(guardAct?.type, 'DECLARE_GUARD');
  if (guardAct?.type === 'DECLARE_GUARD') {
    assert.equal(guardAct.elmedaPayRideDeckCost, true, 'Bot Elmeda guard pays Ride Deck return cost for 20k shield');
    const afterBotGuard = applyGameAction(gBotRoom, 'bot-player', guardAct);
    assert.equal(afterBotGuard.currentAttack?.guardedAmount, 20000);
  }

  // 4. Bot resolves Blessfavor OT cleanly
  gBotRoom.activeTrigger = {
    triggerCard: CARD_DATABASE['sto-tr-ot-blessfavor'],
    triggerType: 'OVER',
    isDamageCheck: false,
    recipientPlayerId: 'bot-player',
  };
  gBotRoom.players['bot-player'].deck = [CARD_DATABASE['sto-diantha'], CARD_DATABASE['sto-salvia']];
  const otAct = getBotAction(gBotRoom, 'bot-player');
  assert.equal(otAct?.type, 'RESOLVE_TRIGGER_TARGET');
});

test('Cyber End Dragon Ride-Phase Free Stride modal triggers like Luard in Normal Match and Card Test Mode', () => {
  // 1. Normal Match: STAND_AND_DRAW entering RIDE phase triggers pendingCyberEndFreeStride
  const room = createInitialRoom('test-cyber-free-stride', 'CF01', 'p1', 'Cyber Player', 'deck-cyber-dragon', 'p2', 'Opponent', 'deck-valstrax');
  room.status = 'PLAYING';
  room.activePlayerId = 'p1';
  room.phase = 'STAND_DRAW';
  room.currentTurn = 5;

  const p1 = room.players['p1'];
  const p2 = room.players['p2'];
  p1.vanguard = {
    instanceId: 'vg-cyber-end',
    card: CARD_DATABASE['bg-cyber-end-dragon'],
    zone: 'VC',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  p2.vanguard = {
    instanceId: 'vg-opp-g3',
    card: CARD_DATABASE['de-valstrax-g3'],
    zone: 'VC',
    isRested: false,
    tempPower: 0,
    tempCritical: 0,
  };
  p1.gZone = [{ ...CARD_DATABASE['gunit-heoswarog'], isFaceUp: false }];
  // Non-Cyber-Dragon Normal Units + Triggers should NOT count; need 2 <Cyber Dragon> Normal Units
  p1.drop = [CARD_DATABASE['bg-violet-dragon'], CARD_DATABASE['bg-tr-degarcop']];
  const noPrompt = applyGameAction(room, 'p1', { type: 'STAND_AND_DRAW' });
  assert.equal(noPrompt.phase, 'RIDE');
  assert.equal(noPrompt.pendingCyberEndFreeStride ?? null, null);

  // With 2 <Cyber Dragon> Normal Units in Drop -> prompts pendingCyberEndFreeStride
  p1.drop = [
    CARD_DATABASE['bg-violet-dragon'],
    CARD_DATABASE['bg-cyber-twin'],
    CARD_DATABASE['bg-cyber-dragon'],
  ];
  const afterDraw = applyGameAction(room, 'p1', { type: 'STAND_AND_DRAW' });
  assert.equal(afterDraw.phase, 'RIDE');
  assert.equal(afterDraw.pendingCyberEndFreeStride?.playerId, 'p1');

  const deckLenBefore = afterDraw.players['p1'].deck.length;
  const afterConfirm = applyGameAction(afterDraw, 'p1', {
    type: 'CYBER_END_FREE_STRIDE_CONFIRM',
    confirm: true,
    dropIndices: [1, 2],
  });
  assert.equal(afterConfirm.pendingCyberEndFreeStride, null);
  assert.equal(afterConfirm.players['p1'].freeStrideThisTurn, true);
  assert.equal(afterConfirm.players['p1'].deck.length, deckLenBefore + 2);
  assert.equal(afterConfirm.players['p1'].drop.length, 1);

  // Next Stride succeeds with zero hand discard
  const handCountBeforeStride = afterConfirm.players['p1'].hand.length;
  const afterStride = applyGameAction(afterConfirm, 'p1', {
    type: 'PERFORM_STRIDE',
    gZoneIndex: 0,
    discardHandIndices: [],
  });
  assert.equal(afterStride.players['p1'].vanguard?.card.id, 'gunit-heoswarog');
  assert.equal(afterStride.players['p1'].hand.length, handCountBeforeStride);
  assert.equal(afterStride.players['p1'].freeStrideThisTurn, false);

  // 2. Card Test Mode: TEST_MODE_NEW_TURN entering RIDE phase also triggers pendingCyberEndFreeStride
  const testRoom = createTestModeRoom('test-cyber-mode', 'Tester', 'deck-cyber-dragon');
  const tPlayer = testRoom.players['player-human'];
  tPlayer.vanguard = {
    instanceId: 'vg-test-cyber',
    card: CARD_DATABASE['bg-cyber-end-dragon'],
    zone: 'VC',
    isRested: true,
    tempPower: 0,
    tempCritical: 0,
  };
  tPlayer.gZone = [{ ...CARD_DATABASE['gunit-heoswarog'], isFaceUp: false }];
  tPlayer.drop = [CARD_DATABASE['bg-cyber-eternal-light'], CARD_DATABASE['bg-cyber-jormungandr']];

  const afterTestTurn = applyGameAction(testRoom, 'player-human', { type: 'TEST_MODE_NEW_TURN' });
  assert.equal(afterTestTurn.phase, 'RIDE');
  assert.equal(afterTestTurn.pendingCyberEndFreeStride?.playerId, 'player-human');

  const afterTestConfirm = applyGameAction(afterTestTurn, 'player-human', {
    type: 'CYBER_END_FREE_STRIDE_CONFIRM',
    confirm: true,
    dropIndices: [0, 1],
  });
  assert.equal(afterTestConfirm.players['player-human'].freeStrideThisTurn, true);
  const afterTestStride = applyGameAction(afterTestConfirm, 'player-human', {
    type: 'PERFORM_STRIDE',
    gZoneIndex: 0,
    discardHandIndices: [],
  });
  assert.equal(afterTestStride.players['player-human'].vanguard?.card.id, 'gunit-heoswarog');
});

test('Hard Bot AI Combo 1 on deck-cyber-dragon (G1 going second, G2 Top7 & guard, G3 Heoswarog Stride combo, End Turn, G3+ guard)', async () => {
  const { applyGameAction, createInitialRoom } = await import('../src/utils/gameLogic');
  const { getBotAction } = await import('../src/utils/botAi');

  const stepBotUntil = (
    initialState: RoomState,
    stopFn: (s: RoomState) => boolean,
    maxSteps = 40
  ): RoomState => {
    let s = initialState;
    for (let i = 0; i < maxSteps; i++) {
      if (stopFn(s)) break;
      const act = getBotAction(s, 'bot-player');
      assert.ok(act, `Expected bot action at phase=${s.phase}, step=${i}`);
      s = applyGameAction(s, 'bot-player', act!);
    }
    return s;
  };

  // === 1. Grade 1 Going Second ===
  const g1Room = createInitialRoom('r-hc-g1', 'HC01', 'human', 'Human', 'deck-valstrax', 'bot-player', 'HardBot', 'deck-cyber-dragon');
  g1Room.botDifficulty = 'HARD';
  g1Room.status = 'PLAYING';
  g1Room.firstPlayerId = 'human';
  g1Room.activePlayerId = 'bot-player';
  g1Room.currentTurn = 2;
  g1Room.phase = 'MAIN';
  const botG1 = g1Room.players['bot-player'];
  const oppG1 = g1Room.players['human'];
  botG1.vanguard = { instanceId: 'b-vg-g1', card: CARD_DATABASE['bg-cyber-dragon'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  oppG1.vanguard = { instanceId: 'h-vg-g1', card: CARD_DATABASE['de-valstrax-g1'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  botG1.hand = [
    CARD_DATABASE['bg-cyber-nachster'],
    CARD_DATABASE['bg-tr-degarcop'], // Crit 15k
    CARD_DATABASE['bg-tr-ameliorate'], // Draw 5k
    CARD_DATABASE['bg-tr-enpyro'], // Front 15k
  ];
  // Main phase at G1 going second: do NOT call any units, advance directly to BATTLE
  const g1MainAct = getBotAction(g1Room, 'bot-player');
  assert.equal(g1MainAct?.type, 'ADVANCE_PHASE');
  const g1Battle = applyGameAction(g1Room, 'bot-player', g1MainAct!);
  assert.equal(g1Battle.phase, 'BATTLE');
  assert.equal(Object.values(g1Battle.players['bot-player'].rearguards).filter(Boolean).length, 0);
  // Battle phase at G1: VG swings solo
  const g1AtkAct = getBotAction(g1Battle, 'bot-player');
  assert.equal(g1AtkAct?.type, 'START_ATTACK');
  if (g1AtkAct?.type === 'START_ATTACK') {
    assert.equal(g1AtkAct.attackerZone, 'VC');
    assert.equal(g1AtkAct.boostZone, undefined);
  }

  // G1 Defense: guard ONLY unboosted VC with Crit/Heal (never Draw/Front)
  const g1DefBase = createInitialRoom('r-hc-g1-def', 'HC02', 'human', 'Human', 'deck-valstrax', 'bot-player', 'HardBot', 'deck-cyber-dragon');
  g1DefBase.botDifficulty = 'HARD';
  g1DefBase.status = 'PLAYING';
  g1DefBase.phase = 'BATTLE';
  g1DefBase.activePlayerId = 'human';
  g1DefBase.currentTurn = 3;
  g1DefBase.players['bot-player'].vanguard = { instanceId: 'b-vg-g1d', card: CARD_DATABASE['bg-cyber-dragon'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  g1DefBase.players['human'].vanguard = { instanceId: 'h-vg-g2d', card: CARD_DATABASE['de-valstrax-g2'], zone: 'VC', isRested: true, tempPower: 0, tempCritical: 0 };
  g1DefBase.players['bot-player'].hand = [
    CARD_DATABASE['bg-tr-ameliorate'], // Draw (must NOT use at G1)
    CARD_DATABASE['bg-tr-enpyro'], // Front (must NOT use at G1)
    CARD_DATABASE['bg-tr-degarcop'], // Crit (use!)
  ];
  // 1a. Unboosted VG 10k vs 8k -> uses Crit (idx 2)
  g1DefBase.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    totalAttackerPower: 10000,
    totalDefenderPower: 8000,
    guardedAmount: 0,
    driveCount: 1,
    remainingDrives: 1,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
  };
  const g1GuardUnboosted = getBotAction(g1DefBase, 'bot-player');
  assert.equal(g1GuardUnboosted?.type, 'DECLARE_GUARD');
  if (g1GuardUnboosted?.type === 'DECLARE_GUARD') {
    assert.deepEqual(g1GuardUnboosted.handCardIndices, [2]);
  }
  // 1b. Hand with ONLY Draw/Front against unboosted VG -> PASS_GUARD
  const g1OnlyDrawFront = JSON.parse(JSON.stringify(g1DefBase)) as RoomState;
  g1OnlyDrawFront.players['bot-player'].hand = [CARD_DATABASE['bg-tr-ameliorate'], CARD_DATABASE['bg-tr-enpyro']];
  assert.equal(getBotAction(g1OnlyDrawFront, 'bot-player')?.type, 'PASS_GUARD');
  // 1c. Boosted VG -> PASS_GUARD
  const g1BoostedVc = JSON.parse(JSON.stringify(g1DefBase)) as RoomState;
  g1BoostedVc.currentAttack!.boostZone = 'RC_BACK_CENTER';
  g1BoostedVc.currentAttack!.totalAttackerPower = 18000;
  assert.equal(getBotAction(g1BoostedVc, 'bot-player')?.type, 'PASS_GUARD');
  // 1d. Opponent RG attack -> PASS_GUARD
  const g1RgAtk = JSON.parse(JSON.stringify(g1DefBase)) as RoomState;
  g1RgAtk.currentAttack!.attackerZone = 'RC_FRONT_LEFT';
  assert.equal(getBotAction(g1RgAtk, 'bot-player')?.type, 'PASS_GUARD');

  // === 2. Grade 2: CYBER_TOP7 Priority & Weakest-RG-Only Guard ===
  const g2Top7Base = createInitialRoom('r-hc-g2', 'HC03', 'human', 'Human', 'deck-valstrax', 'bot-player', 'HardBot', 'deck-cyber-dragon');
  g2Top7Base.botDifficulty = 'HARD';
  g2Top7Base.status = 'PLAYING';
  g2Top7Base.phase = 'RIDE';
  g2Top7Base.activePlayerId = 'bot-player';
  g2Top7Base.currentTurn = 4;
  g2Top7Base.players['bot-player'].vanguard = { instanceId: 'b-vg-g2', card: CARD_DATABASE['bg-cyber-eternal-light'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  g2Top7Base.players['human'].vanguard = { instanceId: 'h-vg-g2', card: CARD_DATABASE['de-valstrax-g2'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };

  // 2a. Jormungandr (#1) beats Twin, Megafleet, Eternity
  g2Top7Base.pendingCyberTop7 = {
    playerId: 'bot-player',
    top7Cards: [
      CARD_DATABASE['bg-cyber-eternity'],
      CARD_DATABASE['bg-chimeratech-megafleet'],
      CARD_DATABASE['bg-cyber-twin'],
      CARD_DATABASE['bg-cyber-jormungandr'],
    ],
  };
  let top7Act = getBotAction(g2Top7Base, 'bot-player');
  assert.deepEqual(top7Act, { type: 'CYBER_TOP7_CONFIRM', chosenTopIndex: 3 });

  // 2b. Twin (#2) beats Megafleet & Eternity
  g2Top7Base.pendingCyberTop7 = {
    playerId: 'bot-player',
    top7Cards: [
      CARD_DATABASE['bg-cyber-eternity'],
      CARD_DATABASE['bg-chimeratech-megafleet'],
      CARD_DATABASE['bg-cyber-twin'],
    ],
  };
  top7Act = getBotAction(g2Top7Base, 'bot-player');
  assert.deepEqual(top7Act, { type: 'CYBER_TOP7_CONFIRM', chosenTopIndex: 2 });

  // 2c. No Jormungandr/Twin: opp hand < 6 -> Eternity; opp hand >= 6 -> Megafleet
  g2Top7Base.pendingCyberTop7 = {
    playerId: 'bot-player',
    top7Cards: [CARD_DATABASE['bg-chimeratech-megafleet'], CARD_DATABASE['bg-cyber-eternity']],
  };
  g2Top7Base.players['human'].hand = [CARD_DATABASE['de-ludroth-g1'], CARD_DATABASE['de-epioth-g1']];
  assert.deepEqual(getBotAction(g2Top7Base, 'bot-player'), { type: 'CYBER_TOP7_CONFIRM', chosenTopIndex: 1 });
  g2Top7Base.players['human'].hand = Array.from({ length: 6 }, () => CARD_DATABASE['de-ludroth-g1']);
  assert.deepEqual(getBotAction(g2Top7Base, 'bot-player'), { type: 'CYBER_TOP7_CONFIRM', chosenTopIndex: 0 });

  // 2d. G2 Guarding: guard ONLY weakest RG (10k), let strongest RG (20k) & VG (10k) hit
  const g2Def = createInitialRoom('r-hc-g2-def', 'HC04', 'human', 'Human', 'deck-valstrax', 'bot-player', 'HardBot', 'deck-cyber-dragon');
  g2Def.botDifficulty = 'HARD';
  g2Def.status = 'PLAYING';
  g2Def.phase = 'BATTLE';
  g2Def.activePlayerId = 'human';
  g2Def.currentTurn = 5;
  g2Def.players['bot-player'].vanguard = { instanceId: 'b-vg-g2x', card: CARD_DATABASE['bg-cyber-eternal-light'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  g2Def.players['bot-player'].hand = [CARD_DATABASE['bg-tr-degarcop'], CARD_DATABASE['bg-tr-enpyro']];
  g2Def.players['human'].vanguard = { instanceId: 'h-vg-g3x', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  g2Def.players['human'].rearguards.RC_FRONT_LEFT = { instanceId: 'h-fl-10', card: CARD_DATABASE['de-ludroth-g1'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 }; // 8k/10k weak RG
  g2Def.players['human'].rearguards.RC_FRONT_RIGHT = { instanceId: 'h-fr-20', card: CARD_DATABASE['de-velocidrome'], zone: 'RC_FRONT_RIGHT', isRested: false, tempPower: 10000, tempCritical: 0 }; // 20k strong RG

  // Strongest RG (20k) -> PASS_GUARD
  g2Def.currentAttack = {
    attackerZone: 'RC_FRONT_RIGHT',
    targetZone: 'VC',
    totalAttackerPower: 20000,
    totalDefenderPower: 10000,
    guardedAmount: 0,
    driveCount: 0,
    remainingDrives: 0,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
  };
  assert.equal(getBotAction(g2Def, 'bot-player')?.type, 'PASS_GUARD');
  // VG -> PASS_GUARD
  g2Def.currentAttack.attackerZone = 'VC';
  g2Def.currentAttack.totalAttackerPower = 13000;
  assert.equal(getBotAction(g2Def, 'bot-player')?.type, 'PASS_GUARD');
  // Weakest RG (10k) -> DECLARE_GUARD
  g2Def.currentAttack.attackerZone = 'RC_FRONT_LEFT';
  g2Def.currentAttack.totalAttackerPower = 10000;
  assert.equal(getBotAction(g2Def, 'bot-player')?.type, 'DECLARE_GUARD');

  // === 3. Grade 3 + Heoswarog Stride Combo 1 ===
  // 3a. Free Stride skips when Jormungandr is in hand & 0 in Drop, discards Jormungandr, skips CYBER_SOUL_CALL,
  //     revives Jormungandr to RC_FRONT_LEFT, calls Cyber Twin to RC_FRONT_RIGHT, attacks Jorm -> Heos (overcalls over Rested FL!) -> Twin -> EndTurn binds opp!
  const g3Room = createInitialRoom('r-hc-g3', 'HC05', 'human', 'Human', 'deck-valstrax', 'bot-player', 'HardBot', 'deck-cyber-dragon');
  g3Room.botDifficulty = 'HARD';
  g3Room.status = 'PLAYING';
  g3Room.activePlayerId = 'bot-player';
  g3Room.phase = 'STAND_DRAW';
  g3Room.currentTurn = 6;

  const b3 = g3Room.players['bot-player'];
  const h3 = g3Room.players['human'];
  b3.vanguard = { instanceId: 'b-vg-end', card: CARD_DATABASE['bg-cyber-end-dragon'], zone: 'VC', isRested: true, tempPower: 0, tempCritical: 0 };
  b3.activeCrest = CARD_DATABASE['crest-cyber-end'];
  b3.activeCrests = [CARD_DATABASE['crest-cyber-end']];
  b3.orderZone = [CARD_DATABASE['crest-cyber-end']];
  b3.gZone = [
    { ...CARD_DATABASE['gunit-chimeratech-rampage'], isFaceUp: false },
    { ...CARD_DATABASE['gunit-heoswarog'], isFaceUp: false },
    { ...CARD_DATABASE['gunit-heoswarog'], isFaceUp: false },
  ];
  b3.soul = [
    CARD_DATABASE['bg-cyber-core'],
    CARD_DATABASE['bg-cyber-dragon'],
    CARD_DATABASE['bg-cyber-eternal-light'],
    CARD_DATABASE['bg-cyber-nachster'],
  ];
  // 2 Cyber normal units in Drop (so Free Stride prompt opens, but NO Jormungandr in Drop while Jormungandr IS in hand!)
  b3.drop = [
    CARD_DATABASE['bg-cyber-dragon'],
    CARD_DATABASE['bg-cyber-eternal-light'],
    CARD_DATABASE['bg-tr-degarcop'],
    CARD_DATABASE['bg-tr-enpyro'],
  ];
  b3.damage = [
    { card: CARD_DATABASE['bg-cyber-nachster'], isFaceUp: true },
    { card: CARD_DATABASE['bg-cyber-core'], isFaceUp: true },
  ];
  b3.hand = [
    CARD_DATABASE['bg-cyber-jormungandr'],
    CARD_DATABASE['bg-cyber-twin'],
    CARD_DATABASE['bg-tr-degarcop'],
  ];
  // Top 5 cards for Heoswarog Attack Top5 contain Cyber Twin! Plus draw cards at top of deck first
  b3.deck = [
    CARD_DATABASE['bg-tr-truschgreen'], // Stand&Draw draw
    CARD_DATABASE['bg-tr-ameliorate'], // Jormungandr discard draw
    CARD_DATABASE['bg-tr-enpyro'], // Drive 1
    CARD_DATABASE['bg-tr-degarcop'], // Drive 2
    CARD_DATABASE['bg-tr-truschgreen'], // Drive 3
    CARD_DATABASE['bg-cyber-twin'], // Top5 #1 -> picked by Heoswarog!
    CARD_DATABASE['bg-cyber-eternity'], // Top5 #2
    CARD_DATABASE['bg-tr-degarcop'], // Top5 #3
    CARD_DATABASE['bg-tr-enpyro'], // Top5 #4
    CARD_DATABASE['bg-tr-ameliorate'], // Top5 #5
    CARD_DATABASE['bg-cyber-nachster'], // Heart draw-on-leave draw!
    CARD_DATABASE['bg-cyber-dragon'],
  ];

  h3.vanguard = { instanceId: 'h-vg-g3', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  h3.rearguards.RC_FRONT_LEFT = { instanceId: 'h-rg-1', card: CARD_DATABASE['de-velocidrome'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 };
  h3.deck = Array.from({ length: 10 }, () => CARD_DATABASE['de-ludroth-g1']);

  let s3 = applyGameAction(g3Room, 'bot-player', { type: 'STAND_AND_DRAW' });
  assert.equal(s3.phase, 'RIDE');

  // Step 1 & 2: Hard Bot skips Free Stride (does NOT emit ACTIVATE_CYBER_END_FREE_STRIDE) and Strides Heoswarog discarding Jormungandr!
  const strideAct = getBotAction(s3, 'bot-player');
  assert.equal(strideAct?.type, 'PERFORM_STRIDE');
  if (strideAct?.type === 'PERFORM_STRIDE') {
    assert.equal(s3.players['bot-player'].gZone?.[strideAct.gZoneIndex]?.id, 'gunit-heoswarog');
    assert.equal(s3.players['bot-player'].hand[strideAct.discardHandIndices[0]]?.id, 'bg-cyber-jormungandr');
  }
  s3 = applyGameAction(s3, 'bot-player', strideAct!);
  assert.equal(s3.players['bot-player'].vanguard?.card.id, 'gunit-heoswarog');

  // Step 3: Post-Stride simultaneous skills: skip CYBER_SOUL_CALL, revive Jormungandr onto RC_FRONT_LEFT, bind Cyber from Drop
  s3 = stepBotUntil(s3, (st) => st.phase === 'MAIN');
  assert.equal(s3.players['bot-player'].rearguards.RC_FRONT_LEFT?.card.id, 'bg-cyber-jormungandr');
  assert.equal(s3.players['bot-player'].bindZone.length >= 1, true);
  // Ensure CYBER_SOUL_CALL was skipped (Cyber Nachster stayed in Soul)
  assert.equal(s3.players['bot-player'].soul.some((c) => c.id === 'bg-cyber-nachster'), true);

  // Step 4: Main Phase calls Cyber Twin to RC_FRONT_RIGHT and advances to BATTLE
  s3 = stepBotUntil(s3, (st) => st.phase === 'BATTLE');
  assert.equal(s3.players['bot-player'].rearguards.RC_FRONT_RIGHT?.card.id, 'bg-cyber-twin');

  // Step 5: Battle Attack #1 MUST be RC_FRONT_LEFT (Jormungandr) -> VC!
  const bat1 = getBotAction(s3, 'bot-player');
  assert.equal(bat1?.type, 'START_ATTACK');
  if (bat1?.type === 'START_ATTACK') {
    assert.equal(bat1.attackerZone, 'RC_FRONT_LEFT');
    assert.equal(bat1.targetZone, 'VC');
  }
  s3 = applyGameAction(s3, 'bot-player', bat1!);
  s3 = applyGameAction(s3, 'human', { type: 'PASS_GUARD' });
  s3 = applyGameAction(s3, 'bot-player', { type: 'PERFORM_DAMAGE_CHECK' });
  if (s3.pendingCheckReveal) s3 = applyGameAction(s3, 'bot-player', { type: 'COMPLETE_CHECK_REVEAL' });
  if (s3.activeTrigger) s3 = applyGameAction(s3, 'human', { type: 'RESOLVE_TRIGGER_TARGET', powerZone: 'VC' });
  s3 = applyGameAction(s3, 'bot-player', { type: 'END_ATTACK_STEP' });

  // Step 6: Battle Attack #2 MUST be VC (Heoswarog) -> VC!
  const bat2 = getBotAction(s3, 'bot-player');
  assert.equal(bat2?.type, 'START_ATTACK');
  if (bat2?.type === 'START_ATTACK') {
    assert.equal(bat2.attackerZone, 'VC');
    assert.equal(bat2.targetZone, 'VC');
  }
  s3 = applyGameAction(s3, 'bot-player', bat2!);
  // Bot resolves HEOSWAROG_ATTACK -> flips Chimeratech Rampage + binds 2 triggers -> picks Twin from Top 5 -> calls OVER Rested RC_FRONT_LEFT (drawing 1 from Heart!)
  const handBeforeOvercall = s3.players['bot-player'].hand.length;
  s3 = stepBotUntil(
    s3,
    (st) =>
      st.currentAttack?.step === 'GUARD_STEP' &&
      !(st.pendingSimultaneousSkills?.some((sk) => sk.playerId === 'bot-player')) &&
      !st.pendingHeoswarogAttack &&
      !st.pendingHeoswarogTop5
  );
  assert.equal(
    s3.players['bot-player'].gZone?.some((g) => g.id === 'gunit-chimeratech-rampage' && g.isFaceUp),
    true,
    'Heoswarog flipped Chimeratech Rampage face-up in G-Zone'
  );
  assert.equal(
    s3.players['bot-player'].rearguards.RC_FRONT_LEFT?.card.id,
    'bg-cyber-twin',
    'Heoswarog Top 5 called Cyber Twin OVER Rested Jormungandr on RC_FRONT_LEFT'
  );
  assert.equal(s3.players['bot-player'].rearguards.RC_FRONT_LEFT?.isRested, false);
  assert.equal(s3.players['bot-player'].hand.length, handBeforeOvercall + 1, 'Heart skill drew 1 card when Jormungandr left RC');

  // Finish Heoswarog Triple Drive & Damage
  s3 = applyGameAction(s3, 'human', { type: 'PASS_GUARD' });
  for (let d = 0; d < 12 && s3.currentAttack; d++) {
    if (s3.pendingCheckReveal) {
      s3 = applyGameAction(s3, 'bot-player', { type: 'COMPLETE_CHECK_REVEAL' });
      continue;
    }
    if (s3.activeTrigger) {
      const recip = s3.activeTrigger.recipientPlayerId;
      s3 = applyGameAction(
        s3,
        recip,
        recip === 'bot-player' ? getBotAction(s3, 'bot-player')! : { type: 'RESOLVE_TRIGGER_TARGET', powerZone: 'VC' }
      );
      continue;
    }
    const act = getBotAction(s3, 'bot-player');
    if (!act) break;
    s3 = applyGameAction(s3, 'bot-player', act);
  }
  assert.equal(s3.currentAttack, null);

  // Step 7: Battle Attack #3 & #4 are standing Cyber Twins (both self-retire + draw 1!), then End Turn finishes cleanly!
  let sEnd = s3;
  for (let loop = 0; loop < 60 && sEnd.phase === 'BATTLE' && sEnd.activePlayerId === 'bot-player'; loop++) {
    if (sEnd.pendingCheckReveal) {
      sEnd = applyGameAction(sEnd, 'bot-player', { type: 'COMPLETE_CHECK_REVEAL' });
      continue;
    }
    if (sEnd.activeTrigger) {
      const recip = sEnd.activeTrigger.recipientPlayerId;
      sEnd = applyGameAction(
        sEnd,
        recip,
        recip === 'bot-player' ? getBotAction(sEnd, 'bot-player')! : { type: 'RESOLVE_TRIGGER_TARGET', powerZone: 'VC' }
      );
      continue;
    }
    if (sEnd.currentAttack?.step === 'GUARD_STEP') {
      sEnd = applyGameAction(sEnd, 'human', { type: 'PASS_GUARD' });
      continue;
    }
    const act = getBotAction(sEnd, 'bot-player');
    assert.ok(act);
    sEnd = applyGameAction(sEnd, 'bot-player', act!);
  }
  assert.equal(sEnd.phase, 'END', 'Bot completed Combo 1 battle & End Turn into END phase');
  // Also check Heoswarog End Turn: with 2 RGs & opponent RG -> BIND_OPP; with 2 RGs & no opponent RG -> SOUL_DRAW
  const heosEndBindOppRoom = createInitialRoom('r-hc-heos-eot1', 'HEO1', 'human', 'Human', 'deck-valstrax', 'bot-player', 'HardBot', 'deck-cyber-dragon');
  heosEndBindOppRoom.botDifficulty = 'HARD';
  heosEndBindOppRoom.status = 'PLAYING';
  heosEndBindOppRoom.activePlayerId = 'bot-player';
  heosEndBindOppRoom.phase = 'BATTLE';
  heosEndBindOppRoom.players['bot-player'].vanguard = { instanceId: 'b-vg-he', card: CARD_DATABASE['gunit-heoswarog'], zone: 'VC', isRested: true, tempPower: 0, tempCritical: 0 };
  heosEndBindOppRoom.players['bot-player'].rearguards.RC_FRONT_LEFT = { instanceId: 'b-fl-he', card: CARD_DATABASE['bg-cyber-jormungandr'], zone: 'RC_FRONT_LEFT', isRested: true, tempPower: 0, tempCritical: 0 };
  heosEndBindOppRoom.players['bot-player'].rearguards.RC_FRONT_RIGHT = { instanceId: 'b-fr-he', card: CARD_DATABASE['bg-chimeratech-megafleet'], zone: 'RC_FRONT_RIGHT', isRested: true, tempPower: 0, tempCritical: 0 };
  heosEndBindOppRoom.players['human'].vanguard = { instanceId: 'h-vg-he', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  heosEndBindOppRoom.players['human'].rearguards.RC_FRONT_LEFT = { instanceId: 'h-rg-he', card: CARD_DATABASE['de-velocidrome'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 };

  let sEot1 = applyGameAction(heosEndBindOppRoom, 'bot-player', { type: 'END_TURN' });
  assert.equal(sEot1.pendingHeoswarogEndTurn?.playerId, 'bot-player');
  const eot1Act = getBotAction(sEot1, 'bot-player');
  assert.equal(eot1Act?.type, 'HEOSWAROG_ENDTURN_CONFIRM');
  if (eot1Act?.type === 'HEOSWAROG_ENDTURN_CONFIRM') {
    assert.equal(eot1Act.mode, 'BIND_OPP');
    assert.equal(eot1Act.oppRcZone, 'RC_FRONT_LEFT');
  }
  sEot1 = applyGameAction(sEot1, 'bot-player', eot1Act!);
  assert.equal(sEot1.players['human'].rearguards.RC_FRONT_LEFT, null, 'Heoswarog End Turn bound opponent RG');

  // With 0 opponent RGs -> SOUL_DRAW (bind 2 own RGs -> move 1 from bind to soul + draw 1)
  const heosEndSoulRoom = JSON.parse(JSON.stringify(heosEndBindOppRoom)) as RoomState;
  heosEndSoulRoom.players['human'].rearguards.RC_FRONT_LEFT = null;
  let sEot2 = applyGameAction(heosEndSoulRoom, 'bot-player', { type: 'END_TURN' });
  const eot2Act = getBotAction(sEot2, 'bot-player');
  assert.equal(eot2Act?.type, 'HEOSWAROG_ENDTURN_CONFIRM');
  if (eot2Act?.type === 'HEOSWAROG_ENDTURN_CONFIRM') {
    assert.equal(eot2Act.mode, 'SOUL_DRAW');
  }
  const handBeforeEot2 = sEot2.players['bot-player'].hand.length;
  sEot2 = applyGameAction(sEot2, 'bot-player', eot2Act!);
  assert.equal(sEot2.players['bot-player'].hand.length, handBeforeEot2 + 1, 'Heoswarog End Turn SOUL_DRAW drew 1');

  // 3a-bis. Free Stride confirms when Drop already has Jormungandr + 2 other Cyber Normal Units, preserving Drop Jormungandr!
  const fsKeepRoom = createInitialRoom('r-hc-fsk', 'HC5B', 'human', 'Human', 'deck-valstrax', 'bot-player', 'HardBot', 'deck-cyber-dragon');
  fsKeepRoom.botDifficulty = 'HARD';
  fsKeepRoom.status = 'PLAYING';
  fsKeepRoom.activePlayerId = 'bot-player';
  fsKeepRoom.phase = 'RIDE';
  fsKeepRoom.currentTurn = 6;
  fsKeepRoom.players['human'].vanguard = { instanceId: 'h-vg-fsk', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  fsKeepRoom.players['bot-player'].vanguard = { instanceId: 'b-vg-fsk', card: CARD_DATABASE['bg-cyber-end-dragon'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  fsKeepRoom.players['bot-player'].gZone = [{ ...CARD_DATABASE['gunit-heoswarog'], isFaceUp: false }];
  fsKeepRoom.players['bot-player'].drop = [
    CARD_DATABASE['bg-cyber-jormungandr'],
    CARD_DATABASE['bg-cyber-dragon'],
    CARD_DATABASE['bg-cyber-eternal-light'],
  ];
  const fsKeepAct = getBotAction(fsKeepRoom, 'bot-player');
  assert.equal(fsKeepAct?.type, 'ACTIVATE_CYBER_END_FREE_STRIDE');
  if (fsKeepAct?.type === 'ACTIVATE_CYBER_END_FREE_STRIDE') {
    assert.equal(fsKeepAct.dropIndices.includes(0), false, 'Free Stride preserves Jormungandr (idx 0) in Drop');
  }

  // 3b. Verify Eternal Sun Stride discard path at 0 CB & target: 'HEART'
  const esRoom = createInitialRoom('r-hc-es', 'HC06', 'human', 'Human', 'deck-valstrax', 'bot-player', 'HardBot', 'deck-cyber-dragon');
  esRoom.botDifficulty = 'HARD';
  esRoom.status = 'PLAYING';
  esRoom.activePlayerId = 'bot-player';
  esRoom.phase = 'RIDE';
  esRoom.currentTurn = 6;
  esRoom.players['human'].vanguard = { instanceId: 'h-vg-es', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  esRoom.players['bot-player'].vanguard = { instanceId: 'b-vg-es', card: CARD_DATABASE['bg-cyber-end-dragon'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  esRoom.players['bot-player'].activeCrest = CARD_DATABASE['crest-cyber-end'];
  esRoom.players['bot-player'].activeCrests = [CARD_DATABASE['crest-cyber-end']];
  esRoom.players['bot-player'].orderZone = [CARD_DATABASE['crest-cyber-end']];
  esRoom.players['bot-player'].gZone = [{ ...CARD_DATABASE['gunit-heoswarog'], isFaceUp: false }];
  esRoom.players['bot-player'].hand = [CARD_DATABASE['bg-order-eternal-sun'], CARD_DATABASE['bg-cyber-twin']];
  esRoom.players['bot-player'].drop = [CARD_DATABASE['bg-cyber-jormungandr'], CARD_DATABASE['bg-cyber-dragon']];
  esRoom.players['bot-player'].damage = [{ card: CARD_DATABASE['bg-cyber-core'], isFaceUp: false }]; // 0 face-up CB!

  const esStrideAct = getBotAction(esRoom, 'bot-player');
  assert.equal(esStrideAct?.type, 'PERFORM_STRIDE');
  if (esStrideAct?.type === 'PERFORM_STRIDE') {
    assert.equal(esRoom.players['bot-player'].hand[esStrideAct.discardHandIndices[0]]?.id, 'bg-order-eternal-sun');
  }
  let esState = applyGameAction(esRoom, 'bot-player', esStrideAct!);
  // Must enqueue both ETERNAL_SUN_DISCARD & CYBER_END_ON_STRIDE at 0 face-up CB!
  assert.equal(esState.pendingSimultaneousSkills?.some((sk) => sk.kind === 'ETERNAL_SUN_DISCARD'), true);
  assert.equal(esState.pendingSimultaneousSkills?.some((sk) => sk.kind === 'CYBER_END_ON_STRIDE'), true);
  esState = stepBotUntil(esState, (st) => st.phase === 'MAIN');
  assert.equal(esState.players['bot-player'].rearguards.RC_FRONT_LEFT?.card.id, 'bg-cyber-jormungandr', 'Free Heart revive brought back Jormungandr at 0 CB');

  // 3c. Verify RG redirect to opponent front-row RG when opponent VG power > RG power (e.g. defensive trigger)
  const redirRoom = createInitialRoom('r-hc-redir', 'HC07', 'human', 'Human', 'deck-valstrax', 'bot-player', 'HardBot', 'deck-cyber-dragon');
  redirRoom.botDifficulty = 'HARD';
  redirRoom.status = 'PLAYING';
  redirRoom.activePlayerId = 'bot-player';
  redirRoom.phase = 'BATTLE';
  redirRoom.currentTurn = 6;
  redirRoom.players['bot-player'].vanguard = { instanceId: 'b-vg-rd', card: CARD_DATABASE['gunit-heoswarog'], zone: 'VC', isRested: true, tempPower: 0, tempCritical: 0 };
  redirRoom.players['bot-player'].activeCrest = CARD_DATABASE['crest-cyber-end'];
  redirRoom.players['bot-player'].activeCrests = [CARD_DATABASE['crest-cyber-end']];
  redirRoom.players['bot-player'].orderZone = [CARD_DATABASE['crest-cyber-end']];
  redirRoom.players['bot-player'].heoswarogAttackUsedThisTurn = true;
  redirRoom.players['bot-player'].rearguards.RC_FRONT_RIGHT = { instanceId: 'b-tw-rd', card: CARD_DATABASE['bg-cyber-twin'], zone: 'RC_FRONT_RIGHT', isRested: false, tempPower: 5000, tempCritical: 0 }; // 15k + 5k + 5k Crest = 25k
  redirRoom.players['human'].vanguard = { instanceId: 'h-vg-rd', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: false, tempPower: 20000, tempCritical: 0 }; // 33k VG (unhittable!)
  redirRoom.players['human'].rearguards.RC_FRONT_LEFT = { instanceId: 'h-rg-rd', card: CARD_DATABASE['de-velocidrome'], zone: 'RC_FRONT_LEFT', isRested: false, tempPower: 0, tempCritical: 0 }; // 10k RG (hittable!)
  const redirAtk = getBotAction(redirRoom, 'bot-player');
  assert.equal(redirAtk?.type, 'START_ATTACK');
  if (redirAtk?.type === 'START_ATTACK') {
    assert.equal(redirAtk.attackerZone, 'RC_FRONT_RIGHT');
    assert.equal(redirAtk.targetZone, 'RC_FRONT_LEFT');
  }

  // === 4. Grade 3+ Defense Rules ===
  const g3Def = createInitialRoom('r-hc-g3-def', 'HC08', 'human', 'Human', 'deck-valstrax', 'bot-player', 'HardBot', 'deck-cyber-dragon');
  g3Def.botDifficulty = 'HARD';
  g3Def.status = 'PLAYING';
  g3Def.phase = 'BATTLE';
  g3Def.activePlayerId = 'human';
  g3Def.currentTurn = 7;
  g3Def.players['bot-player'].vanguard = { instanceId: 'b-vg-g3d', card: CARD_DATABASE['bg-cyber-end-dragon'], zone: 'VC', isRested: false, tempPower: 0, tempCritical: 0 };
  g3Def.players['human'].vanguard = { instanceId: 'h-vg-g3d', card: CARD_DATABASE['de-valstrax-g3'], zone: 'VC', isRested: true, tempPower: 0, tempCritical: 0 };

  // 4a. Damage < 4 (3 damage) -> PASS_GUARD
  g3Def.players['bot-player'].damage = Array.from({ length: 3 }, () => ({ card: CARD_DATABASE['bg-cyber-core'], isFaceUp: true }));
  g3Def.players['bot-player'].hand = [CARD_DATABASE['bg-violet-dragon'], CARD_DATABASE['bg-tr-degarcop']];
  g3Def.currentAttack = {
    attackerZone: 'VC',
    targetZone: 'VC',
    totalAttackerPower: 33000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    driveCount: 2,
    remainingDrives: 2,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
  };
  assert.equal(getBotAction(g3Def, 'bot-player')?.type, 'PASS_GUARD');

  // 4b. Damage >= 4, VG attack with PG in hand -> uses Sentinel!
  g3Def.players['bot-player'].damage = Array.from({ length: 4 }, () => ({ card: CARD_DATABASE['bg-cyber-core'], isFaceUp: true }));
  const g3PgAct = getBotAction(g3Def, 'bot-player');
  assert.equal(g3PgAct?.type, 'DECLARE_GUARD');
  if (g3PgAct?.type === 'DECLARE_GUARD') {
    assert.deepEqual(g3PgAct.handCardIndices, [0]);
  }

  // 4c. Damage >= 4, VG 33k attack WITHOUT PG -> guards with Trigger Units targeting +20k buffer (>= 53,000 total)
  g3Def.players['bot-player'].hand = [
    CARD_DATABASE['bg-tr-degarcop'], // 15k
    CARD_DATABASE['bg-tr-enpyro'], // 20k vs G3
    CARD_DATABASE['bg-tr-ameliorate'], // 10k vs G3
  ];
  const g3TrigGuard = getBotAction(g3Def, 'bot-player');
  assert.equal(g3TrigGuard?.type, 'DECLARE_GUARD');
  if (g3TrigGuard?.type === 'DECLARE_GUARD') {
    const appliedGuard = applyGameAction(g3Def, 'bot-player', g3TrigGuard);
    assert.ok((appliedGuard.currentAttack?.totalDefenderPower || 0) >= 53000, 'Guarded 33k VG with 2-trigger buffer (>=53k)');
  }

  // 4d. Damage >= 4, RG attack that cannot hit -> PASS_GUARD; RG attack that can hit -> minimal Trigger guard (no PG!)
  g3Def.players['bot-player'].hand = [CARD_DATABASE['bg-violet-dragon'], CARD_DATABASE['bg-tr-degarcop']];
  g3Def.currentAttack.attackerZone = 'RC_FRONT_LEFT';
  g3Def.currentAttack.totalAttackerPower = 10000;
  g3Def.currentAttack.totalDefenderPower = 13000;
  assert.equal(getBotAction(g3Def, 'bot-player')?.type, 'PASS_GUARD');

  g3Def.currentAttack.totalAttackerPower = 23000;
  g3Def.currentAttack.totalDefenderPower = 13000;
  const g3RgGuard = getBotAction(g3Def, 'bot-player');
  assert.equal(g3RgGuard?.type, 'DECLARE_GUARD');
  if (g3RgGuard?.type === 'DECLARE_GUARD') {
    assert.deepEqual(g3RgGuard.handCardIndices, [1], 'Guards hittable RG with Trigger Unit, saving Sentinel');
  }
});



















