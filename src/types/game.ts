export type Nation = 
  | 'Dragon Empire'
  | 'Dark States'
  | 'Keter Sanctuary'
  | 'Brandt Gate'
  | 'Stoicheia'
  | 'Lyrical Monasterio'
  | 'None';

export type BotDifficulty = 'NORMAL' | 'HARD';

export type PlaymatThemeId = 'DEFAULT' | 'OVERLORD' | 'BRANDT_GATE';

export type CostKind = 'CB' | 'CC' | 'SB' | 'HEAL';

export interface CostStep {
  kind: CostKind;
  count: number;
  distinctNames?: boolean;
  excludeSoulIndices?: number[];
  requiredNameKeywords?: string[];
  label?: string;
}

export interface PendingCostPrompt {
  id: string;
  playerId: string;
  title: string;
  description: string;
  steps: CostStep[];
  pendingAction: GameAction;
  canCancel?: boolean;
}

export interface ResolvedCostSelection {
  cbIndices?: number[];
  ccIndices?: number[];
  sbIndices?: number[];
  healIndices?: number[];
}

export interface PendingFieldRcCall {
  title: string;
  subtitle?: string;
  selectedCard?: Card | null;
  requireOccupied?: boolean;
  allowVc?: boolean;
  targetSide?: 'SELF' | 'OPPONENT';
  allowedZones?: UnitZone[];
  excludedZones?: UnitZone[];
  highlightVariant?: 'CALL' | 'RETIRE' | 'MARKER' | 'BUFF' | 'STAND';
  emeraldHighlight?: boolean;
  onCancel?: () => void;
  onSelectZone: (zone: UnitZone) => void;
}

export type CardGrade = 0 | 1 | 2 | 3 | 4;

export type TriggerType = 'CRITICAL' | 'DRAW' | 'FRONT' | 'HEAL' | 'OVER';

export type CardType = 
  | 'NORMAL_UNIT' 
  | 'TRIGGER_UNIT' 
  | 'NORMAL_ORDER' 
  | 'SET_ORDER' 
  | 'BLITZ_ORDER'
  | 'CREST'
  | 'G_UNIT'
  | 'MARKER'
  | 'TOKEN_UNIT';

export interface Card {
  id: string;
  name: string;
  grade: CardGrade | number;
  power: number;
  shield: number; // 0 for G3 / non-shield
  critical: number;
  nation: Nation;
  secondaryNation?: Nation;
  nationFull?: string;
  nationThai?: string;
  cardType: CardType | string;
  triggerType?: TriggerType;
  race: string;
  skillText: string;
  flavorText?: string;
  isRideDeck?: boolean;
  isRideLine?: boolean;
  canOverDress?: boolean;
  overDressTarget?: string; // e.g. "Trickstar"
  canUnisonDress?: boolean;
  isSentinel?: boolean; // Sentinel / Perfect Guard (max 4 per deck)
  isRegalisPiece?: boolean; // Regalis Piece (max 1 per deck across all Regalis Pieces)
  artUrl?: string;
  artPlaceholderGradient?: string;
  image?: string;
  isFaceUp?: boolean;
  isFoil?: boolean;
  isOriginallyRideDeck?: boolean;
  isTestClone?: boolean;
  hasPersonaRide?: boolean;
  isOverTrigger?: boolean;
}

export interface CustomDeck {
  id: string;
  name: string;
  nation: Nation;
  nationThai?: string;
  deckRole?: 'PLAYER' | 'BOT';
  createdAt: number;
  rideDeckCardIds: string[]; // 4 cards: G0, G1, G2, G3
  mainDeckCardIds: string[]; // 46 cards
  gDeckCardIds?: string[]; // G Zone cards (G Units)
  crestCardIds?: string[]; // Crest cards
  markerCardIds?: string[]; // Marker cards
  tokenCardIds?: string[]; // Token Unit cards
}

export type UnitZone = 
  | 'VC' 
  | 'RC_FRONT_LEFT' 
  | 'RC_FRONT_RIGHT' 
  | 'RC_BACK_LEFT' 
  | 'RC_BACK_CENTER' 
  | 'RC_BACK_RIGHT';

export interface FieldUnit {
  instanceId: string;
  card: Card;
  zone: UnitZone;
  isRested: boolean;
  tempPower: number;
  tempCritical: number;
  isOverDressed?: boolean;
  originalDressUnit?: Card; // primary/legacy dress unit
  originalDressUnits?: Card[]; // all dress units stacked underneath (e.g. [Trickstar, Vairina])
  isUnisonDressed?: boolean;
  valienteRestoodThisTurn?: boolean;
  hasValnoutRestand?: boolean;
  valnoutUsedThisTurn?: boolean;
  heartCard?: Card;
  cyberDrawOnLeave?: boolean;
  megafleetUsedThisTurn?: boolean;
  returnToBottomDeckEndTurn?: boolean;
  cannotBeChosenOppTurns?: number;
  kingLudrothAttackUsedThisTurn?: boolean;
  placedThisTurn?: boolean;
  retireEndOfTurn?: boolean;
  salgonHitTriggerGranted?: boolean;
  hasTemporaryBoostUntilEot?: boolean;
  grantedBudBlessingUntilEot?: boolean;
  cannotStandNextStandPhase?: boolean;
  lusterStoodUsedThisTurn?: boolean;
}

export type GamePhase = 
  | 'STAND_DRAW' 
  | 'RIDE' 
  | 'MAIN' 
  | 'BATTLE' 
  | 'END';

export interface PlayerField {
  id: string;
  name: string;
  nation: Nation;
  deck: Card[];
  rideDeck: Card[];
  hand: Card[];
  vanguard: FieldUnit | null;
  soul: Card[];
  rearguards: {
    RC_FRONT_LEFT: FieldUnit | null;
    RC_FRONT_RIGHT: FieldUnit | null;
    RC_BACK_LEFT: FieldUnit | null;
    RC_BACK_CENTER: FieldUnit | null;
    RC_BACK_RIGHT: FieldUnit | null;
  };
  damage: {
    card: Card;
    isFaceUp: boolean;
  }[];
  drop: Card[];
  guardianZone: Card[];
  orderZone: Card[];
  gZone?: Card[];
  crestZone?: Card[];
  crestDeck?: Card[];
  activeCrests?: Card[];
  activeCrest?: Card | null;
  triggerZone: Card | null;
  bindZone: Card[];
  removedFromGameZone: Card[];
  personaRideActive: boolean;
  finalRushActive: boolean;
  hasRiddenThisTurn: boolean;
  nirvanaActUsedThisTurn?: boolean;
  mahaNirvanaActUsedThisTurn?: boolean;
  tachyonG3ActUsedThisTurn?: boolean;
  tachyonMedicineUsedThisTurn?: boolean;
  usedMedicineCardIds?: string[];
  usedMaxSpeedOrderIds?: string[];
  usedArimaKinenOrderIds?: string[];
  daiwaScarletActUsedThisTurn?: boolean;
  hasPlayedSetOrderThisTurn?: boolean;
  hasStriddenThisTurn?: boolean;
  freeStrideThisTurn?: boolean;
  cbDiscountThisTurn?: number;
  cbDiscountVgThisTurn?: number;
  cbDiscountHeartThisTurn?: number;
  boundThisTurnCount?: number;
  heoswarogAttackUsedThisTurn?: boolean;
  heoswarogEndTurnUsedThisTurn?: boolean;
  chimeratechRampageUsedThisTurn?: boolean;
  chimeratechRampagePlaceResolvedThisTurn?: boolean;
  cyberEternalLightSoulUsedThisTurn?: boolean;
  cyberEternalLightPromptedThisTurn?: boolean;
  cyberEndCrestRecycleUsedThisTurn?: boolean;
  personaRideUsedThisTurn?: boolean;
  divineSkillUsedThisGame?: boolean;
  hasRiddenWrathValstrax?: boolean;
  epiothCcUsedThisTurn?: boolean;
  valstraxG3AttackUsedThisTurn?: boolean;
  valstraxWrathActUsedThisTurn?: boolean;
  valstraxWrathAttackUsedThisTurn?: boolean;
  ruinedPinnacleG3UsedThisTurn?: boolean;
  ruinedPinnacleG2UsedThisTurn?: boolean;
  guardMinHandCardsThisTurn?: number;
  vgDriveModifierThisTurn?: number;
  velocidromeSbForWrathCount?: number;
  playedNormalOrderThisTurn?: boolean;
  playedBlitzOrderThisTurn?: boolean;
  battleCountThisTurn?: number;
  markerDeck?: Card[];
  rcMarkers?: Partial<Record<UnitZone, Card[]>>;
  usedFreeStrideLuardThisTurn?: boolean;
  dragdriverUsedThisTurn?: boolean;
  dragstriderUsedThisTurn?: boolean;
  luardCrestEotUsedThisTurn?: boolean;
  abyssalOwlEotCheckedThisTurn?: boolean;
  darkStatesOtVgBuffActive?: boolean;
  astroeaRemovedThisTurn?: boolean;
  schwartSpardaActUsedThisTurn?: boolean;
  turanDynaActUsedThisTurn?: boolean;
  demonSheridderActUsedThisTurn?: boolean;
  cleanSweepActUsedThisTurn?: boolean;
  bicoMasquesActUsedThisTurn?: boolean;
  lianornG3ActUsedThisTurn?: boolean;
  lianornMasquesActUsedThisTurn?: boolean;
  vivaceAttackUsedThisTurn?: boolean;
  vgBoostCountThisTurn?: number;
  cannotInterceptThisTurn?: boolean;
};

  export interface AttackDeclaration {
    attackerZone: UnitZone;
    attackerUnitInstanceId?: string;
    targetZone: UnitZone;
    boostZone?: UnitZone;
    boostUnitInstanceId?: string;
    boostPowerContributed?: number;
    boostZones?: UnitZone[];
    boostUnitInstanceIds?: string[];
    lianornMultiBoostKind?: 'LIANORN_G3' | 'LIANORN_MASQUES' | 'LIANORN_VIVACE';
    lianornBoostCount?: number;
    rosariumBattlePowerBonus?: number;
    rosariumAttackerInstanceId?: string;
    totalAttackerPower: number;
    totalDefenderPower: number;
    driveCount: number;
    remainingDrives: number;
    step: 'GUARD_STEP' | 'DRIVE_STEP' | 'DAMAGE_STEP' | 'DONE';
    guardedAmount: number;
    isHit?: boolean;
    isProtectedBySentinel?: boolean;
    sentinelCardName?: string;
    expectaCostPaid?: boolean;
    junglePocketCritBonus?: number;
    pendingDamageCount?: number;
    totalDamageCount?: number;
    cyberTwinActivated?: boolean;
    megafleetActivated?: boolean;
    valstraxWrathCanRestand?: boolean;
    wrathRestandResolved?: boolean;
    velocidromeEndResolved?: boolean;
    velocidromeSoulEligibleAtAttack?: boolean;
    guardBlockMinGrade?: number;
    dragstriderCostPaid?: boolean;
    dragstriderPowerBonus?: number;
    dragstriderCritBonus?: number;
    morfessaBattlePowerBonus?: number;
    morfessaAttackerInstanceId?: string;
    falcraciaBattlePowerBonus?: number;
    falcraciaAttackerInstanceId?: string;
    unicaCritBonus?: number;
    unicaAttackerInstanceId?: string;
  }

  export type SimultaneousSkillKind =
    | 'LUMINOSITY_RETIRE'
    | 'ETERNAL_SUN_DISCARD'
    | 'CYBER_END_ON_STRIDE'
    | 'CYBER_SOUL_CALL'
    | 'CYBER_TWIN_CALL'
    | 'CYBER_JORMUNGANDR_CALL'
    | 'CYBER_TOP7'
    | 'CHIMERATECH_RAMPAGE_PLACE'
    | 'CHIMERATECH_RAMPAGE_ATTACK'
    | 'RINO_SEARCH_TRICKSTAR'
    | 'REIYU_SEARCH_VAIRINA'
    | 'TACHYON_G2_RIDE'
    | 'TACHYON_EXP_RIDE'
    | 'UMA_FIELD_SEARCH'
    | 'VALSTRAX_G1_SEARCH'
    | 'VALSTRAX_G2_RODE'
    | 'VALSTRAX_G3_PLACE'
    | 'VALSTRAX_VG_ATTACK'
    | 'VELOCIDROME_SOUL_CALL'
    | 'KING_LUDROTH_ATTACK'
    | 'ESPERARIDEA_STAND'
    | 'SATSUKI_SHO_STAND'
    | 'TACHYON_G3_ATTACK'
    | 'TACHYON_EXP_ATTACK'
    | 'HEOSWAROG_ATTACK'
    | 'CYBER_TWIN_ATTACK'
    | 'MEGAFLEET_ATTACK'
    | 'HIMENA_SEARCH'
    | 'RETSUJI_RECOVERY'
    | 'POCKET_SEARCH'
    | 'SCARLET_CALL'
    | 'NACHSTER_CALL'
    | 'MIKANI_AUTO_SC'
    | 'DIERIN_DROP'
    | 'THESFALT_LOOK'
    | 'CALIBRE_LOOK'
    | 'TOLPAZ_RESOLVE'
    | 'SEMIAS_PLACE'
    | 'MAPLE_DROP_CALL'
    | 'LUARD_G2_RODE'
    | 'LUARD_G2_DROP_CALL'
    | 'LUARD_ON_STRIDE'
    | 'DRAGDRIVER_ATTACK'
    | 'DRAGSTRIDER_ATTACK'
    | 'MORFESSA_ATTACK'
    | 'PARILIS_GUARD'
    | 'ABYSSAL_OWL_EOT'
    | 'LUARD_CREST_EOT'
    | 'CYBER_END_CREST_RECYCLE'
    | 'DS_SCHWART_SPARDA_RIDE'
    | 'DS_TURAN_DYNA_RIDE'
    | 'DS_UNICA_ATTACK'
    | 'DS_BICO_MASQUES_ATTACK'
    | 'DS_IRUM_BOOST'
    | 'DS_FALCRACIA_ATTACK'
    | 'DS_FALCRACIA_EOT'
    | 'DS_LAMINA_RIDE_DISCARD'
    | 'DS_LAMINA_PLACE_HAND'
    | 'DS_DEMON_SHERIDDER_PLACE'
    | 'DS_SKULL_CHEMDA_PLACE'
    | 'DS_GRIFFON_PLACE'
    | 'STO_ROROWA_G1_TOKEN'
    | 'STO_ROROWA_G2_TOKEN'
    | 'STO_BLACK_TEARS_VC'
    | 'STO_ELMEDA_PLACE'
    | 'STO_DIANTHA_PLACE'
    | 'STO_ROSARIUM_PLACE'
    | 'STO_SALVIA_PLACE'
    | 'STO_RAPHAELOS_PLACE'
    | 'STO_MARGARET_DISCARD'
    | 'STO_MARGARET_PLACE'
    | 'STO_FESTOSO_PLACE'
    | 'STO_DEPS_ELI_PLACE'
    | 'STO_LIANORN_G3_ATTACK'
    | 'STO_LIANORN_G3_STAND_END'
    | 'STO_LIANORN_MASQUES_ATTACK'
    | 'STO_LIANORN_MASQUES_STAND_END'
    | 'STO_LIANORN_VIVACE_ATTACK'
    | 'STO_LIANORN_VIVACE_STAND_END'
    | 'STO_ROSARIUM_ATTACK'
    | 'STO_LUSTER_STAND'
    | 'STO_ALANA_BOOST_END'
    | 'STO_ELENTIS_EOT';

  export interface SimultaneousSkillEntry {
    id: string;
    playerId: string;
    kind: SimultaneousSkillKind;
    card: Card;
    title: string;
    subtitle: string;
    meta?: Record<string, unknown>;
    confirmLastInBatch?: boolean;
    isMandatory?: boolean;
  }

  export interface PendingSoulChargeState {
    id: string;
    playerId: string;
    remainingCount: number;
    totalCount: number;
    chargedCards: Card[];
    purpose: 'SCHWART_SPARDA_RIDE' | 'GRUDGE_CAGE' | 'LAMINA_SC' | 'MIKANI_SC' | 'LUMINOSITY_SC' | 'STO_ELMEDA_SC' | 'MANUAL';
    meta?: {
      cardName?: string;
      fromEndTurn?: boolean;
      orderCard?: Card;
    };
  }

  export interface CheckRevealState {
    id: string;
    playerId: string;
    card: Card;
    isDamageCheck: boolean;
    checkIndex: number;
    totalChecks: number;
    isSkillDamage?: boolean;
    isSoulCharge?: boolean;
  }

  export interface TriggerResolution {
    triggerCard: Card;
    triggerType: TriggerType;
    isDamageCheck: boolean;
    recipientPlayerId: string;
    pendingPowerUnitZone?: UnitZone;
    pendingCriticalUnitZone?: UnitZone;
  }

  export interface DeckSearchState {
    id: string;
    playerId: string;
    purpose: 'RINO_SEARCH_TRICKSTAR' | 'REIYU_SEARCH_VAIRINA';
    title: string;
    targetCardName: string;
    actionType: 'CALL_TO_RC' | 'ADD_TO_HAND';
    requiresSb1?: boolean;
  }

  export interface RevealedCardState {
    card: Card;
    message: string;
    sourcePlayerId: string;
  }

  export interface HandRevealEvent {
    id: string;
    playerId: string;
    cards: Card[];
    createdAt: number;
    sourceZone?: VisualHandSourceZone | null;
  }

  export type VisualCardEventKind =
    | 'DRAW'
    | 'DROP_TO_SOUL'
    | 'DROP_TO_DECK'
    | 'RETIRE_TO_DROP'
    | 'SC_REVEAL'
    | 'SHUFFLE';

  export type VisualHandSourceZone =
    | 'DECK'
    | 'DROP'
    | 'SOUL'
    | 'BIND'
    | 'DAMAGE'
    | 'TRIGGER_ZONE'
    | UnitZone;

  export interface VisualCardEvent {
    id: string;
    kind: VisualCardEventKind;
    playerId: string;
    cards: Card[];
    fromZone?: UnitZone;
    sourceZone?: VisualHandSourceZone;
    isPublic?: boolean;
    createdAt: number;
  }

  export interface VairinaRetireState {
    attackerPlayerId: string;
    opponentPlayerId: string;
    attackerZone: UnitZone;
  }

  export interface GameLogEntry {
    id: string;
    timestamp: number;
    playerId: string;
    playerName: string;
    message: string;
    type: 'PHASE' | 'RIDE' | 'CALL' | 'ATTACK' | 'TRIGGER' | 'DAMAGE' | 'SKILL' | 'CHAT';
  }

  export interface RoomState {
    roomId: string;
    roomCode: string;
    status: 'WAITING' | 'MULLIGAN' | 'PLAYING' | 'FINISHED';
    currentTurn: number;
    activePlayerId: string;
    firstPlayerId: string;
    phase: GamePhase;
    players: {
      [playerId: string]: PlayerField;
    };
    playerOrder: string[]; // [p1Id, p2Id]
    currentAttack: AttackDeclaration | null;
    activeTrigger: TriggerResolution | null;
    pendingCheckReveal?: CheckRevealState | null;
    pendingDeckSearch?: DeckSearchState | null;
    revealedCard?: RevealedCardState | null;
    recentHandReveal?: HandRevealEvent | null;
    recentHandReveals?: HandRevealEvent[];
    recentVisualEvents?: VisualCardEvent[];
    pendingVairinaRetire?: VairinaRetireState | null;
    pendingValienteRestand?: { attackerPlayerId: string; attackerZone: UnitZone } | null;
    pendingBurningFlail?: { playerId: string; boosterZone: UnitZone } | null;
    pendingArcsSkill?: { playerId: string; zone: UnitZone } | null;
    pendingHimenaSearch?: { playerId: string; cards: Card[] } | null;
    pendingRetsuji?: { playerId: string } | null;
    pendingEsperarideaStand?: { playerId: string; zone?: UnitZone; candidateZones?: UnitZone[]; maxSelectable?: number } | null;
    pendingTachyonG3Act?: { playerId: string; top5Cards: Card[]; dropResearchCards: { card: Card; dropIndex: number }[] } | null;
    pendingTachyonG3Attack?: { playerId: string; soulCards: Card[]; orderCount: number; researchCount: number } | null;
    pendingTachyonG2Ride?: { playerId: string; top5Cards: Card[] } | null;
    pendingTachyonExpRide?: { playerId: string; candidates: { source: 'DECK' | 'DROP'; index: number; card: Card }[] } | null;
    pendingTachyonExpAttack?: { playerId: string; soulCard: Card; soulIndex: number; orderCount: number; maxCritTargets: number } | null;
    pendingSatsukiShoStand?: { playerId: string; maxSelectable: number } | null;
    pendingUmaFieldSearch?: { playerId: string; candidates: { source: 'DECK' | 'HAND' | 'DROP'; index: number; card: Card }[] } | null;
    pendingTachyonSugar?: { playerId: string; orderIndex: number; candidates: { card: Card; dropIndex: number }[] } | null;
    pendingPocketSearch?: { playerId: string; topCards: Card[] } | null;
    pendingScarletCall?: { playerId: string; zone: UnitZone } | null;
    pendingHopefulStakes?: { playerId: string } | null;
    pendingDaiwaScarletAct?: {
      playerId: string;
      orderCards: Card[];
      deckCandidates: { card: Card; deckIndex: number }[];
    } | null;
    pendingDaiwaScarletBoost?: {
      playerId: string;
      boosterZone: UnitZone;
      dropCards?: { card: Card; dropIndex: number }[];
      faceDownDamageIndices?: number[];
    } | null;
    pendingEdwidgeBoost?: {
      playerId: string;
      boosterZone: UnitZone;
    } | null;
    pendingMedicineSelectRc?: {
      playerId: string;
      revealedCard: Card;
      cardId?: string;
    } | null;
    pendingMaxSpeedOrder?: {
      playerId: string;
      orderIndex?: number;
      orderCardId?: string;
      soulCards?: { card: Card; soulIndex: number }[];
      orderCount?: number;
      opponentRearguards?: { zone: UnitZone; unit: FieldUnit }[];
      opponentRearguardZones?: UnitZone[];
    } | null;
    pendingArimaKinen?: {
      playerId: string;
      orderIndex?: number;
      orderCardId?: string;
      fieldCount?: number;
      faceUpDamageCount?: number;
    } | null;
    pendingHelpMeCafePlace?: {
      playerId: string;
      dropCards?: { card: Card; dropIndex: number }[];
    } | null;
    pendingHelpMeCafeAct?: {
      playerId: string;
      orderIndex?: number;
      orderCardId?: string;
      candidates?: { card: Card; dropIndex: number }[];
      eligibleDropCards?: { card: Card; dropIndex: number }[];
      openRcZones?: UnitZone[];
    } | null;
    boundTachyonForReturn?: { playerId: string; card: Card } | null;
    pendingHeoswarogAttack?: { playerId: string } | null;
    pendingHeoswarogTop5?: { playerId: string; top5Cards: Card[] } | null;
    pendingHeoswarogEndTurn?: { playerId: string } | null;
    pendingCyberEndOnStride?: { playerId: string } | null;
    pendingCyberSoulCall?: { playerId: string; soulIndex: number; card: Card } | null;
    pendingCyberTwinCall?: { playerId: string } | null;
    pendingCyberJormungandrCall?: { playerId: string; zone: UnitZone } | null;
    pendingCyberTop7?: { playerId: string; top7Cards: Card[] } | null;
    pendingChimeratechRampagePlace?: { playerId: string } | null;
    pendingChimeratechRampageAttack?: { playerId: string } | null;
    pendingEternalSunOrder?: { playerId: string } | null;
    pendingCyberEternalLightCc?: { playerId: string; zone: UnitZone; card: Card } | null;
    pendingMegafleetAttack?: { playerId: string; attackerZone: UnitZone } | null;
    pendingCyberTwinAttack?: { playerId: string; attackerZone: UnitZone } | null;
    pendingCyberEndCrestRecycle?: { playerId: string } | null;
    pendingEternalSunDiscard?: { playerId: string; remainingPicks: number; vanguardCard: Card; heartCard: Card } | null;
    pendingNachsterCall?: { playerId: string; zone: UnitZone } | null;
    pendingMikaniAutoSc?: { playerId: string; zone: UnitZone } | null;
    pendingMikaniAct?: { playerId: string; zone: UnitZone } | null;
    pendingForbidollSurrogate?: { playerId: string } | null;
    pendingValstraxG1Search?: { playerId: string } | null;
    pendingValstraxG2Rode?: { playerId: string; chainG3Place?: boolean } | null;
    pendingValstraxG3Place?: { playerId: string } | null;
    pendingValstraxG3Divine?: { playerId: string } | null;
    pendingValstraxWrathAct?: { playerId: string } | null;
    pendingValstraxVgAttack?: { playerId: string; variant: 'BASE_G3' | 'WRATH_G3'; minRgs: number } | null;
    pendingValstraxSoulSkills?: { playerId: string; items: { skillType: 'EPIOTH' | 'KING_LUDROTH'; cardId: string; cardName: string }[] } | null;
    pendingValstraxWrathRestand?: { playerId: string; attackerZone: UnitZone } | null;
    pendingVelocidromeSoulCall?: { playerId: string } | null;
    pendingVelocidromeEndBattle?: { playerId: string; count: number } | null;
    pendingKingLudrothAttack?: { playerId: string; attackerZone: UnitZone } | null;
    pendingRuinedPinnacleAct?: { playerId: string; variant: 'G3' | 'G2' } | null;
    pendingDierinDrop?: { playerId: string; singleClan: string } | null;
    pendingThesfaltLook?: { playerId: string; top5Cards: Card[] } | null;
    pendingPrimordialWisdom?: { playerId: string } | null;
    pendingPainkillerBoost?: { playerId: string; boosterZone: UnitZone } | null;
    pendingTolpazResolve?: { playerId: string; mode: 'RC' | 'GC'; zone?: UnitZone; top5Cards?: Card[] } | null;
    pendingMapleDropCall?: { playerId: string; dropIndex: number } | null;
    pendingMapleAttack?: { playerId: string; attackerZone: UnitZone } | null;
    pendingParilisGuard?: { playerId: string; parilisZone: UnitZone } | null;
    pendingCalibreLook?: { playerId: string; top3Cards: Card[] } | null;
    pendingBladeFeatherBoost?: { playerId: string; boosterZone: UnitZone } | null;
    pendingLuardG2Rode?: { playerId: string } | null;
    pendingLuardG2DropCall?: { playerId: string; dropIndex: number } | null;
    pendingLuardFreeStride?: { playerId: string } | null;
    pendingCyberEndFreeStride?: { playerId: string } | null;
    pendingLuardOnStride?: { playerId: string } | null;
    pendingDragdriverAttack?: { playerId: string } | null;
    pendingDragstriderAttack?: { playerId: string } | null;
    pendingLuminosityRetire?: { playerId: string; cardName: string; fromEndTurn?: boolean } | null;
    pendingSemiasPlace?: { playerId: string; top2Cards: Card[] } | null;
    pendingAbyssalOwlAct?: { playerId: string; handIndex: number } | null;
    pendingAbyssalOwlEot?: { playerId: string } | null;
    pendingMorfessaAttack?: { playerId: string; attackerZone: UnitZone } | null;
    pendingLuardCrestEot?: { playerId: string } | null;
    pendingValnoutHandCall?: { playerId: string } | null;
    pendingDarkStatesSkill?: {
      playerId: string;
      kind:
        | 'SCHWART_SPARDA_RIDE'
        | 'TURAN_DYNA_RIDE'
        | 'SCHWART_SPARDA_ACT'
        | 'TURAN_DYNA_ACT'
        | 'UNICA_ATTACK'
        | 'UNICA_RETIRE'
        | 'UNICA_SB_BUFF'
        | 'MASK_HYDRAGRUM_ORDER'
        | 'MASK_HYDRAGRUM_DROP_ACT'
        | 'CELESPHERE_ORDER'
        | 'DEMON_SHERIDDER_PLACE'
        | 'DEMON_SHERIDDER_ACT'
        | 'GRIFFON_PLACE'
        | 'CLEAN_SWEEP_ACT'
        | 'LAMINA_RIDE_DISCARD'
        | 'LAMINA_PLACE_HAND'
        | 'SKULL_CHEMDA_PLACE'
        | 'SKULL_CHEMDA_COST'
        | 'SKULL_CHEMDA_MARKER'
        | 'SKULL_CHEMDA_SEARCH'
        | 'GRUDGE_CAGE_ORDER'
        | 'IRUM_CAPRICORNUS_BOOST'
        | 'FALCRACIA_ATTACK'
        | 'FALCRACIA_EOT'
        | 'BICO_MASQUES_ACT'
        | 'BICO_MASQUES_ATTACK'
        | 'BICO_MASQUES_COST'
        | 'BICO_MASQUES_STAND_PICK'
        | 'STEM_DEVIATE_BOOST_END'
        | 'SALGON_ON_HIT_VG';
      sourceZone?: UnitZone;
      zone?: UnitZone;
      card?: Card;
      orderCard?: Card;
      top5Cards?: Card[];
      remainingBuffPicks?: number;
      boostedZone?: UnitZone;
      followUpUnicaRetire?: boolean;
      followUpUnicaBuffCount?: number;
    } | null;
    pendingStoicheiaSkill?: {
      playerId: string;
      kind:
        | 'ROROWA_G1_TOKEN'
        | 'ROROWA_G2_TOKEN'
        | 'BLACK_TEARS_VC'
        | 'ELMEDA_PLACE'
        | 'ELMEDA_BUFF_PICK'
        | 'DIANTHA_PLACE'
        | 'ROSARIUM_PLACE'
        | 'SALVIA_PLACE'
        | 'RAPHAELOS_PLACE'
        | 'HORUHORU_ACT'
        | 'MARGARET_DISCARD'
        | 'MARGARET_PLACE'
        | 'FESTOSO_PLACE'
        | 'DEPS_ELI_PLACE'
        | 'DEPS_ELI_COST'
        | 'DEPS_ELI_MARKER'
        | 'DEPS_ELI_SEARCH'
        | 'MYSTIARK_HABITAT_ORDER'
        | 'LIANORN_G3_ACT'
        | 'LIANORN_G3_ATTACK'
        | 'LIANORN_G3_STAND_END'
        | 'LIANORN_MASQUES_ACT'
        | 'LIANORN_MASQUES_ATTACK'
        | 'LIANORN_MASQUES_STAND_END'
        | 'LIANORN_VIVACE_ATTACK'
        | 'LIANORN_VIVACE_STAND_END'
        | 'ROSARIUM_ATTACK'
        | 'LUSTER_STAND'
        | 'ALANA_BOOST_END'
        | 'ELENTIS_EOT'
        | 'BLESSFAVOR_OT'
        | 'BUD_BLESSING_HIT';
      sourceZone?: UnitZone;
      zone?: UnitZone;
      card?: Card;
      orderCard?: Card;
      topCards?: Card[];
      boostedZone?: UnitZone;
      pendingLusterCount?: number;
      vgBattlePower?: number;
    } | null;
    pendingSimultaneousSkills?: SimultaneousSkillEntry[];
    pendingSoulCharge?: PendingSoulChargeState | null;
    pendingEotContinuationPlayerId?: string | null;
    pendingCostPrompt?: PendingCostPrompt | null;
    isTestMode?: boolean;
    testInitialSnapshot?: string;
    botDifficulty?: BotDifficulty;
    winnerPlayerId?: string;
    winReason?: string;
    endPhaseFreezeUntil?: number | null;
    rematchRequestedBy?: string[];
    disconnectedPlayerIds?: string[];
    logs: GameLogEntry[];
    mulliganDone: {
      [playerId: string]: boolean;
    };
    coinToss?: {
      result: 'HEADS' | 'TAILS';
      firstPlayerId: string;
      tossedByName?: string;
    };
  }

  export type SocketMessage = 
    | { type: 'CREATE_ROOM'; payload: { playerName: string; deckId: string; deckName?: string; customDeckData?: { rideDeckCardIds: string[]; mainDeckCardIds: string[]; gDeckCardIds?: string[]; crestCardIds?: string[]; markerCardIds?: string[]; tokenCardIds?: string[] } } }
    | { type: 'JOIN_ROOM'; payload: { roomCode: string; playerName: string; deckId: string; deckName?: string; customDeckData?: { rideDeckCardIds: string[]; mainDeckCardIds: string[]; gDeckCardIds?: string[]; crestCardIds?: string[]; markerCardIds?: string[]; tokenCardIds?: string[] } } }
    | { type: 'REJOIN_ROOM'; payload: { roomCode: string; playerId: string; reconnectToken: string } }
    | { type: 'LEAVE_ROOM'; payload?: Record<string, never> }
    | { type: 'REQUEST_REMATCH'; payload?: Record<string, never> }
    | { type: 'CANCEL_REMATCH'; payload?: Record<string, never> }
    | { type: 'SESSION_ASSIGNED'; payload: { playerId: string; roomCode: string; reconnectToken: string } }
    | { type: 'ROOM_STATE'; payload: RoomState }
    | { type: 'ROOM_CLOSED'; payload: { message: string } }
    | { type: 'ERROR'; payload: { message: string } }
    | { type: 'PLAYER_ACTION'; payload: { action: GameAction } }
    | { type: 'CHAT_MESSAGE'; payload: { text: string } }
    | { type: 'PING'; payload?: Record<string, never> }
    | { type: 'PONG'; payload?: Record<string, never> };

  export type GameAction = 
    | { type: 'MULLIGAN_SUBMIT'; cardIndicesToMulligan: number[] }
    | { type: 'STAND_AND_DRAW' }
    | { type: 'RIDE_FROM_RIDE_DECK'; rideDeckIndex: number; discardHandIndex: number }
    | { type: 'RIDE_FROM_HAND'; handIndex: number }
    | { type: 'CALL_REARGUARD'; handIndex: number; targetZone: UnitZone }
    | { type: 'OVERDRESS_CALL'; handIndex: number; targetZone: UnitZone; payArcsCost?: boolean; paidCost?: ResolvedCostSelection }
    | { type: 'MOVE_REARGUARD'; fromZone: UnitZone; toZone: UnitZone }
    | { type: 'RETIRE_REARGUARD'; zone: UnitZone }
    | { type: 'ACTIVATE_SKILL'; sourceZone: UnitZone; skillId: string; paidCost?: ResolvedCostSelection }
    | { type: 'SOUL_CHARGE'; count: number }
    | { type: 'SOUL_BLAST'; soulIndices: number[] }
    | { type: 'TOGGLE_COUNTER_BLAST'; damageIndex: number }
    | { type: 'START_ATTACK'; attackerZone: UnitZone; targetZone: UnitZone; boostZone?: UnitZone; payNirvanaCb1?: boolean; payExpectaCb1?: boolean; payTachyonSb1?: boolean; paidCost?: ResolvedCostSelection }
    | { type: 'DECLARE_GUARD'; handCardIndices: number[]; interceptZones?: UnitZone[]; discardForSentinelIndex?: number; tolpazPayRideDeckCost?: boolean; tolpazCostSources?: { source: 'SOUL' | 'DROP'; index: number }[]; elmedaPayRideDeckCost?: boolean; elmedaCostSources?: { source: 'SOUL' | 'DROP'; index: number }[] }
    | { type: 'INTERCEPT'; zone: UnitZone }
    | { type: 'PASS_GUARD' }
    | { type: 'PERFORM_DRIVE_CHECK' }
    | { type: 'COMPLETE_CHECK_REVEAL'; revealId?: string }
    | { type: 'RESOLVE_TRIGGER_TARGET'; powerZone: UnitZone; criticalZone?: UnitZone; healDamageIndex?: number; overTriggerSecondaryZone?: UnitZone; overTriggerDropIndex?: number }
    | { type: 'NIRVANA_ACT'; discardHandIndex: number; dropIndex: number; targetZone: UnitZone; paidCost?: ResolvedCostSelection }
    | { type: 'MAHA_NIRVANA_ACT'; dropG0Index: number; fromSoul: boolean; handIndex?: number; soulIndex?: number; targetZone?: UnitZone; paidCost?: ResolvedCostSelection }
    | { type: 'PERFORM_DAMAGE_CHECK' }
    | { type: 'END_ATTACK_STEP' }
    | { type: 'PLAY_ORDER_FROM_HAND'; handIndex: number }
    | { type: 'CALL_FROM_DROP'; dropIndex: number; targetZone: UnitZone }
    | { type: 'ACTIVATE_ORDER'; orderIndex: number }
    | { type: 'RESOLVE_DECK_SEARCH'; chosenDeckIndex?: number; targetRcZone?: UnitZone; cancel?: boolean; paidCost?: ResolvedCostSelection }
    | { type: 'CLOSE_REVEALED_CARD' }
    | { type: 'VAIRINA_RETIRE_CONFIRM'; soulIndices: number[]; targetOpponentRcZone: UnitZone; paidCost?: ResolvedCostSelection }
    | { type: 'VAIRINA_RETIRE_CANCEL' }
    | { type: 'VALIENTE_RESTAND_CONFIRM'; discardHandIndex: number; paidCost?: ResolvedCostSelection }
    | { type: 'VALIENTE_RESTAND_CANCEL' }
    | { type: 'BURNING_FLAIL_CONFIRM'; targetPowerZone: UnitZone }
    | { type: 'BURNING_FLAIL_CANCEL' }
    | { type: 'ARCS_SKILL_CONFIRM'; zone: UnitZone; paidCost?: ResolvedCostSelection }
    | { type: 'ARCS_SKILL_CANCEL' }
    | { type: 'HIMENA_SEARCH_CONFIRM'; chosenCardIndex?: number; paidCost?: ResolvedCostSelection }
    | { type: 'HIMENA_SEARCH_CANCEL' }
    | { type: 'RETSUJI_CONFIRM'; dropCardIndex: number; paidCost?: ResolvedCostSelection }
    | { type: 'RETSUJI_CANCEL' }
    | { type: 'ESPERARIDEA_STAND_CONFIRM'; zone: UnitZone; soulIndex: number; paidCost?: ResolvedCostSelection }
    | { type: 'ESPERARIDEA_STAND_CONFIRM_MULTI'; chosenZones: UnitZone[]; soulIndices: number[]; paidCost?: ResolvedCostSelection }
    | { type: 'ESPERARIDEA_STAND_CANCEL' }
    | { type: 'INSTALL_CREST'; crestIndex: number }
    | { type: 'TACHYON_G3_ACT_CONFIRM'; chosenTopIndex?: number; chosenDropIndex?: number; paidCost?: ResolvedCostSelection }
    | { type: 'TACHYON_G3_ACT_CANCEL' }
    | { type: 'TACHYON_G3_ATTACK_CONFIRM'; paySb1?: boolean; soulIndex?: number; paidCost?: ResolvedCostSelection }
    | { type: 'TACHYON_G3_ATTACK_CANCEL' }
    | { type: 'TACHYON_G2_RIDE_CONFIRM'; chosenTopIndex?: number; paidCost?: ResolvedCostSelection }
    | { type: 'TACHYON_G2_RIDE_CANCEL' }
    | { type: 'TACHYON_EXP_RIDE_CONFIRM'; candidateIndex: number; paidCost?: ResolvedCostSelection }
    | { type: 'TACHYON_EXP_RIDE_CANCEL' }
    | { type: 'TACHYON_EXP_ATTACK_CONFIRM'; soulIndex: number; targetUnitZones: UnitZone[]; paidCost?: ResolvedCostSelection }
    | { type: 'TACHYON_EXP_ATTACK_CANCEL' }
    | { type: 'TACHYON_MEDICINE_ACT'; cardId?: string; handDiscardIndex: number; targetRcZone?: UnitZone; paidCost?: ResolvedCostSelection }
    | { type: 'TACHYON_MEDICINE_BUFF_RC'; targetRcZone: UnitZone }
    | { type: 'TACHYON_SUGAR_ACT'; orderIndex?: number; dropIndex?: number }
    | { type: 'TACHYON_SUGAR_PROMPT'; orderIndex?: number }
    | { type: 'TACHYON_SUGAR_CONFIRM'; orderIndex: number; dropIndex: number }
    | { type: 'TACHYON_SUGAR_CANCEL' }
    | { type: 'POCKET_SEARCH_CONFIRM'; chosenDeckCardIndex?: number }
    | { type: 'POCKET_SEARCH_CANCEL' }
    | { type: 'SATSUKI_SHO_STAND_CONFIRM'; rearguardZones: UnitZone[]; paidCost?: ResolvedCostSelection }
    | { type: 'SATSUKI_SHO_STAND_CANCEL' }
    | { type: 'UMA_FIELD_FETCH_CONFIRM'; candidateIndex: number }
    | { type: 'UMA_FIELD_FETCH_CANCEL' }
    | { type: 'SCARLET_G2_CALL_CONFIRM'; payCost: boolean; paidCost?: ResolvedCostSelection }
    | { type: 'HOPEFUL_STAKES_PAY'; payCost: boolean; paidCost?: ResolvedCostSelection }
    | { type: 'DAIWA_SCARLET_ACT_PROMPT'; zone?: UnitZone }
    | { type: 'DAIWA_SCARLET_ACT_CONFIRM'; chosenOrderIndex: number; chosenDeckCardIndex: number }
    | { type: 'DAIWA_SCARLET_ACT_CANCEL' }
    | { type: 'DAIWA_SCARLET_BOOST_CONFIRM'; chosenDropIndex?: number; chosenDamageIndex?: number; dropIndex?: number; damageIndex?: number; paidCost?: ResolvedCostSelection }
    | { type: 'DAIWA_SCARLET_BOOST_CANCEL' }
    | { type: 'EDWIDGE_BOOST_CONFIRM'; targetUnitZone?: UnitZone; targetPowerZone?: UnitZone }
    | { type: 'EDWIDGE_BOOST_CANCEL' }
    | { type: 'MAX_SPEED_ORDER_PROMPT'; orderIndex?: number; orderCardId?: string }
    | { type: 'MAX_SPEED_ORDER_CONFIRM'; orderIndex?: number; orderCardId?: string; soulIndex: number; targetOpponentRcZone?: UnitZone; didNotBind?: boolean; paidCost?: ResolvedCostSelection }
    | { type: 'MAX_SPEED_ORDER_CANCEL' }
    | { type: 'ARIMA_KINEN_PROMPT'; orderIndex?: number; orderCardId?: string }
    | { type: 'ARIMA_KINEN_CONFIRM'; orderIndex?: number; orderCardId?: string; damageIndex?: number; paidCost?: ResolvedCostSelection }
    | { type: 'ARIMA_KINEN_CANCEL' }
    | { type: 'HELP_ME_CAFE_PLACE_CONFIRM'; dropIndex?: number }
    | { type: 'HELP_ME_CAFE_PLACE_CANCEL' }
    | { type: 'HELP_ME_CAFE_ACT_PROMPT'; orderIndex?: number; orderCardId?: string }
    | { type: 'HELP_ME_CAFE_ACT_CONFIRM'; orderIndex?: number; orderCardId?: string; callDropIndex?: number; bottomDeckDropIndex?: number; targetRcZone?: UnitZone }
    | { type: 'HELP_ME_CAFE_ACT_CANCEL' }
    | { type: 'PERFORM_STRIDE'; gZoneIndex: number; discardHandIndices: number[] }
    | { type: 'ACTIVATE_CYBER_END_FREE_STRIDE'; dropIndices: number[] }
    | { type: 'CYBER_END_FREE_STRIDE_CONFIRM'; confirm: boolean; dropIndices?: number[] }
    | { type: 'HEOSWAROG_ATTACK_CONFIRM'; bindDropIndices: number[]; flipGZoneIndex: number; paidCost?: ResolvedCostSelection }
    | { type: 'HEOSWAROG_ATTACK_CANCEL' }
    | { type: 'HEOSWAROG_TOP5_CONFIRM'; chosenTopIndex?: number; targetRcZone?: UnitZone }
    | { type: 'HEOSWAROG_ENDTURN_CONFIRM'; mode: 'BIND_OPP' | 'SOUL_DRAW' | 'SKIP'; myRcZones?: UnitZone[]; oppRcZone?: UnitZone; bindIndex?: number; soulFromBoundRcZone?: UnitZone }
    | { type: 'CYBER_TOP7_CONFIRM'; chosenTopIndex?: number }
    | { type: 'CYBER_END_ON_STRIDE_CONFIRM'; dropIndex?: number; targetRcZone?: UnitZone; paidCost?: ResolvedCostSelection }
    | { type: 'CYBER_SOUL_CALL_CONFIRM'; otherSoulIndex?: number; targetRcZone?: UnitZone; confirm?: boolean; paidCost?: ResolvedCostSelection }
    | { type: 'CYBER_TWIN_CALL_CONFIRM'; bindIndex?: number; paidCost?: ResolvedCostSelection }
    | { type: 'CYBER_JORMUNGANDR_CONFIRM'; dropIndex?: number; zone: UnitZone; paidCost?: ResolvedCostSelection }
    | { type: 'CHIMERATECH_RAMPAGE_PLACE_CONFIRM'; source?: 'DECK' | 'DROP' | 'BIND'; sourceIndex?: number; targetRcZone?: UnitZone; paidCost?: ResolvedCostSelection }
    | { type: 'CHIMERATECH_RAMPAGE_ATTACK_CONFIRM'; soulIndices?: number[]; flipGZoneIndex?: number; discardHandIndex?: number; bindToSoulIndex?: number; callChoices?: { source: 'DECK' | 'DROP' | 'BIND'; index: number; targetRcZone: UnitZone }[]; paidCost?: ResolvedCostSelection }
    | { type: 'ETERNAL_SUN_ORDER_CONFIRM'; source?: 'BIND' | 'DROP'; sourceIndex?: number; targetRcZone?: UnitZone }
    | { type: 'CYBER_ETERNAL_LIGHT_CC_CONFIRM'; confirm: boolean }
    | { type: 'MEGAFLEET_ATTACK_CONFIRM'; dropIndex?: number; paidCost?: ResolvedCostSelection }
    | { type: 'CYBER_TWIN_ATTACK_CONFIRM'; confirm: boolean }
    | { type: 'CYBER_CREST_RECYCLE_CONFIRM'; bottomDropIndex?: number; soulDropIndex?: number }
    | { type: 'ETERNAL_SUN_DISCARD_CONFIRM'; target: 'VANGUARD' | 'HEART' | 'SKIP' }
    | { type: 'NACHSTER_CALL_CONFIRM'; soulIndices?: number[]; dropIndex?: number; targetRcZone?: UnitZone; paidCost?: ResolvedCostSelection }
    | { type: 'NACHSTER_CALL_CANCEL' }
    | { type: 'MIKANI_SC_CONFIRM'; confirm: boolean }
    | { type: 'MIKANI_ACT_PROMPT'; zone: UnitZone }
    | { type: 'MIKANI_ACT_CONFIRM'; soulIndex?: number; targetRcZone?: UnitZone }
    | { type: 'MIKANI_ACT_CANCEL' }
    | { type: 'FORBIDOLL_SURROGATE_CONFIRM'; selections: { source: 'DECK' | 'DROP'; index: number; targetRcZone?: UnitZone }[]; searchedDeck?: boolean }
    | { type: 'VALSTRAX_G1_SEARCH_CONFIRM'; deckIndex?: number; targetRcZone?: UnitZone }
    | { type: 'VALSTRAX_G2_RODE_CONFIRM'; source?: 'DECK' | 'HAND'; index?: number; paidCost?: ResolvedCostSelection }
    | { type: 'VALSTRAX_G3_PLACE_CONFIRM'; dropIndex?: number; targetRcZone?: UnitZone; paidCost?: ResolvedCostSelection }
    | { type: 'VALSTRAX_DIVINE_SKILL_PROMPT'; instant?: boolean }
    | { type: 'VALSTRAX_DIVINE_SKILL_CONFIRM'; source?: 'DECK' | 'DROP'; index?: number; skipRevealModal?: boolean }
    | { type: 'VALSTRAX_WRATH_ACT_PROMPT' }
    | { type: 'VALSTRAX_WRATH_ACT_CONFIRM'; source?: 'DECK' | 'DROP'; index?: number; targetRcZone?: UnitZone; paidCost?: ResolvedCostSelection }
    | { type: 'VALSTRAX_VG_ATTACK_CONFIRM'; rcZones: UnitZone[]; paidCost?: ResolvedCostSelection }
    | { type: 'VALSTRAX_SOUL_SKILL_CONFIRM'; choices: { skillType: 'EPIOTH' | 'KING_LUDROTH'; cardId: string; activate: boolean }[]; paidCost?: ResolvedCostSelection }
    | { type: 'VALSTRAX_WRATH_RESTAND_CONFIRM'; soulIndices: number[]; confirm: boolean; paidCost?: ResolvedCostSelection }
    | { type: 'VELOCIDROME_SOUL_CALL_CONFIRM'; soulIndex?: number; targetRcZone?: UnitZone }
    | { type: 'VELOCIDROME_END_BATTLE_CONFIRM'; confirm: boolean; activateCount?: number; paidCost?: ResolvedCostSelection }
    | { type: 'KING_LUDROTH_ATTACK_CONFIRM'; dropIndex?: number; targetRcZone?: UnitZone; paidCost?: ResolvedCostSelection }
    | { type: 'RUINED_PINNACLE_ACT_PROMPT'; variant: 'G3' | 'G2' }
    | { type: 'RUINED_PINNACLE_ACT_CONFIRM'; variant: 'G3' | 'G2'; dropIndex?: number; targetRcZone?: UnitZone; paidCost?: ResolvedCostSelection }
    | { type: 'KETER_DIERIN_CONFIRM'; confirm: boolean; discardHandIndex?: number; dropIndex?: number; paidCost?: ResolvedCostSelection }
    | { type: 'KETER_THESFALT_CONFIRM'; confirm: boolean; chosenTopIndex?: number; targetRcZone?: UnitZone; paidCost?: ResolvedCostSelection }
    | { type: 'KETER_PRIMORDIAL_WISDOM_CONFIRM'; chosenHandIndices: number[]; targetRcZones?: Record<number, UnitZone> }
    | { type: 'KETER_PAINKILLER_CONFIRM'; confirm: boolean; paidCost?: ResolvedCostSelection }
    | { type: 'KETER_TOLPAZ_CONFIRM'; confirm: boolean; soulIndices?: number[]; dropIndices?: number[]; chosenTopIndex?: number; targetRcZone?: UnitZone }
    | { type: 'KETER_MAPLE_DROP_CALL_CONFIRM'; confirm: boolean; targetRcZone?: UnitZone }
    | { type: 'KETER_MAPLE_ATTACK_CONFIRM'; soulIndices: number[]; returnSoulIndex?: number }
    | { type: 'KETER_PARILIS_GUARD_CONFIRM'; confirm: boolean; targetUnitZone?: UnitZone }
    | { type: 'KETER_CALIBRE_CONFIRM'; confirm: boolean; chosenTopIndex?: number; targetRcZone?: UnitZone; paidCost?: ResolvedCostSelection }
    | { type: 'KETER_BLADE_FEATHER_CONFIRM'; confirm: boolean; targetUnitZone?: UnitZone }
    | { type: 'KETER_LUARD_G2_RODE_CONFIRM'; confirm: boolean; paidCost?: ResolvedCostSelection }
    | { type: 'KETER_LUARD_G2_DROP_CALL_CONFIRM'; confirm: boolean; discardHandIndex?: number; targetRcZone?: UnitZone }
    | { type: 'KETER_LUARD_FREE_STRIDE_CONFIRM'; confirm: boolean; dropIndices?: number[] }
    | { type: 'KETER_LUARD_ON_STRIDE_CONFIRM'; confirm: boolean; retireRcZone?: UnitZone; chosenDeckIndices?: number[]; targetRcZones?: UnitZone[]; paidCost?: ResolvedCostSelection }
    | { type: 'KETER_DRAGDRIVER_CONFIRM'; confirm: boolean; flipGZoneIndex?: number; chosenDeckIndex?: number; targetRcZone?: UnitZone; paidCost?: ResolvedCostSelection }
    | { type: 'KETER_DRAGSTRIDER_CONFIRM'; confirm: boolean; retireRcZones?: UnitZone[]; discardHandIndex?: number }
    | { type: 'KETER_LUMINOSITY_CONFIRM'; scConfirm: boolean }
    | { type: 'KETER_SEMIAS_PLACE_CONFIRM'; chosenTopIndex?: number; targetRcZone?: UnitZone }
    | { type: 'KETER_ABYSSAL_OWL_ACT_PROMPT'; handIndex: number }
    | { type: 'KETER_ABYSSAL_OWL_ACT_CONFIRM'; source?: 'DECK' | 'DROP'; index?: number }
    | { type: 'KETER_ABYSSAL_OWL_EOT_CONFIRM'; confirm: boolean; dropIndices?: number[]; ccIndex?: number }
    | { type: 'KETER_MORFESSA_CONFIRM'; confirm: boolean; chosenDeckIndex?: number; targetRcZone?: UnitZone; paidCost?: ResolvedCostSelection }
    | { type: 'KETER_LUARD_CREST_EOT_CONFIRM'; dropIndex?: number }
    | { type: 'VALNOUT_HAND_CALL_CONFIRM'; handIndex?: number; targetRcZone?: UnitZone; cancel?: boolean }
    | { type: 'DS_ACT_PROMPT'; kind: 'SCHWART_SPARDA_ACT' | 'TURAN_DYNA_ACT' | 'DEMON_SHERIDDER_ACT' | 'CLEAN_SWEEP_ACT' | 'BICO_MASQUES_ACT'; zone: UnitZone }
    | { type: 'DS_MASK_DROP_ACT_PROMPT' }
    | {
        type: 'DS_SKILL_CONFIRM';
        confirm?: boolean;
        soulIndices?: number[];
        dropIndices?: number[];
        handIndex?: number;
        topIndex?: number;
        deckIndex?: number;
        removeSource?: 'HAND' | 'SOUL' | 'DROP';
        removeIndex?: number;
        targetRcZone?: UnitZone;
        targetRcZone2?: UnitZone;
        targetUnitZone?: UnitZone;
        targetOppRcZone?: UnitZone;
        cleanSweepMyZones?: UnitZone[];
        cleanSweepOppZones?: UnitZone[];
        extraSc?: boolean;
        paidCost?: ResolvedCostSelection;
      }
    | { type: 'DS_SKILL_CANCEL' }
    | { type: 'STO_ACT_PROMPT'; kind: 'LIANORN_G3_ACT' | 'LIANORN_MASQUES_ACT' | 'HORUHORU_ACT'; zone: UnitZone }
    | {
        type: 'STO_SKILL_CONFIRM';
        confirm?: boolean;
        handIndex?: number;
        dropIndex?: number;
        deckIndex?: number;
        topIndex?: number;
        soulIndices?: number[];
        dropIndices?: number[];
        rideDeckPickSources?: { source: 'SOUL' | 'DROP'; index: number }[];
        removeSource?: 'HAND' | 'SOUL' | 'DROP';
        removeIndex?: number;
        targetRcZone?: UnitZone;
        targetRcZones?: UnitZone[];
        targetUnitZone?: UnitZone;
        targetUnitZones?: UnitZone[];
        targetOppRcZone?: UnitZone;
        damageIndex?: number;
        callOrDiscardMode?: 'CALL' | 'DISCARD';
        paidCost?: ResolvedCostSelection;
      }
    | { type: 'STO_SKILL_CANCEL' }
    | { type: 'SELECT_SIMULTANEOUS_SKILL'; skillId: string }
    | { type: 'SKIP_SIMULTANEOUS_SKILL'; skillId: string }
    | { type: 'RESOLVE_COST_PROMPT'; selection: ResolvedCostSelection }
    | { type: 'CANCEL_COST_PROMPT' }
    | { type: 'RESOLVE_PENDING_CC'; count: number; reason: string; markEpiothCcUsed?: boolean; followUpVelocidrome?: boolean }
    | { type: 'RESOLVE_PENDING_HEAL'; count: number; reason: string }
    | { type: 'ADVANCE_PHASE' }
    | { type: 'END_TURN' }
    | { type: 'COMPLETE_END_TURN' }
    | { type: 'CONCEDE' }
    | { type: 'TEST_MODE_NEW_TURN' }
    | { type: 'TEST_MODE_RESET_FIELD' }
    | { type: 'TEST_MODE_RIDE_FROM_RIDE_DECK'; rideDeckIndex: number }
    | { type: 'TEST_MODE_RETURN_TO_RIDE_DECK'; source: 'VC' | 'SOUL'; soulIndex?: number }
    | { type: 'TEST_MODE_CLONE_TO_SOUL'; cardId: string }
    | { type: 'TEST_MODE_CLONE_TO_DAMAGE'; cardId: string; isFaceUp?: boolean }
    | { type: 'TEST_MODE_TOGGLE_DAMAGE_FLIP'; damageIndex: number }
    | { type: 'TEST_MODE_REMOVE_DAMAGE'; damageIndex: number }
    | { type: 'TEST_MODE_DECK_TO_HAND'; deckIndex: number }
    | { type: 'TEST_MODE_DECK_TO_TOP'; deckIndex: number };

