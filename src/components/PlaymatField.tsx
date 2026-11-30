import React, { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { 
  RoomState, 
  UnitZone, 
  FieldUnit, 
  Card, 
  GameAction,
  HandRevealEvent,
  PendingFieldRcCall,
  PlaymatThemeId,
  ResolvedCostSelection,
} from '../types/game';
import { CARD_DATABASE } from '../data/cards';
import { CardView } from './CardView';
import { CardDetailModal } from './CardDetailModal';
import { SoulModal } from './SoulModal';
import { RideDeckModal } from './RideDeckModal';
import { DropModal } from './DropModal';
import { GuardModal } from './GuardModal';
import { OrderZoneModal } from './OrderZoneModal';
import { BindAndRemovedModal } from './BindAndRemovedModal';
import { CostPromptModal } from './CostPromptModal';
import { BattleLogsDrawer } from './BattleLogsDrawer';
import { GameOverModal } from './GameOverModal';
import { NirvanaSkillModal } from './NirvanaSkillModal';
import { MahaNirvanaModal } from './MahaNirvanaModal';
import { HimenaSearchModal } from './HimenaSearchModal';
import { RetsujiModal } from './RetsujiModal';
import { EsperarideaStandModal } from './EsperarideaStandModal';
import { ArcsSkillModal } from './ArcsSkillModal';
import { DeckSearchModal } from './DeckSearchModal';
import { RevealedCardModal } from './RevealedCardModal';
import { VairinaRetireModal } from './VairinaRetireModal';
import { TachyonG3ActModal } from './TachyonG3ActModal';
import { TachyonG2RideModal } from './TachyonG2RideModal';
import { TachyonExpRideModal } from './TachyonExpRideModal';
import { TachyonExpAttackModal } from './TachyonExpAttackModal';
import { TachyonMedicineModal } from './TachyonMedicineModal';
import { SatsukiShoModal } from './SatsukiShoModal';
import { UmaFieldSearchModal } from './UmaFieldSearchModal';
import { CrestDeckModal } from './CrestDeckModal';
import { JunglePocketModal } from './JunglePocketModal';
import { TachyonSugarModal } from './TachyonSugarModal';
import { ScarletCallModal } from './ScarletCallModal';
import { HopefulStakesModal } from './HopefulStakesModal';
import { DaiwaScarletModal } from './DaiwaScarletModal';
import { DaiwaScarletBoostModal } from './DaiwaScarletBoostModal';
import { TachyonG3AttackModal } from './TachyonG3AttackModal';
import { MedicineSelectRcModal } from './MedicineSelectRcModal';
import { MaxSpeedOrderModal } from './MaxSpeedOrderModal';
import { ArimaKinenModal } from './ArimaKinenModal';
import { HelpMeCafeModal } from './HelpMeCafeModal';
import { EdwidgeBoostModal } from './EdwidgeBoostModal';
import { StrideModal } from './StrideModal';
import { HeoswarogModal } from './HeoswarogModal';
import { CyberSkillsModal } from './CyberSkillsModal';
import { ForbidollSurrogateModal } from './ForbidollSurrogateModal';
import { ValstraxSkillsModal } from './ValstraxSkillsModal';
import { LuardKeterModals } from './LuardKeterModals';
import { DarkStatesSkillsModal, MarkerDeckModal } from './DarkStatesSkillsModal';
import { StoicheiaSkillsModal } from './StoicheiaSkillsModal';
import { ValnoutHandCallModal } from './ValnoutHandCallModal';
import { SimultaneousSkillsModal } from './SimultaneousSkillsModal';
import { TestCardClonerModal, CloneTargetMode } from './TestCardClonerModal';
import { TestDeckModal } from './TestDeckModal';
import { TestDamageModal } from './TestDamageModal';
import { soundFx } from '../utils/sound';
import {
  calculateUnitPower,
  canAttackerTargetZone,
  canUnitBoost,
  countDistinctSoulNames,
  countRitualGrade1InDrop,
  hasCyberEndCrest,
  hasLuardCrest,
  isCyberDragonName,
  isLuardName,
  isLuardOrRitualPlayer,
  hasRitual,
  hasTripleDrive,
  getFaceUpGZoneCount,
  getGenerationBreakCount,
  getTolpazEligibleRideDeckCards,
  isBaseG3Valstrax,
  isWrathValstrax,
  isValstraxName,
  isRuinedPinnacleG3,
  isRuinedPinnacleG2,
  canPayCbWithDiscount,
  isProtectedFromOpponentChoice,
  getUnitCritical,
  hasDragontreeMarkerOnZone,
  hasCriticalInBindZone,
  canActivateMaskFromDrop,
  isDragontreeName,
  isMasquesName,
  isAstroeaName,
  isBicoMasquesCard,
  isAlmajestarName,
  isTriggerCard,
  isLianornName,
  isLianornG3Card,
  isLianornMasquesCard,
  isLianornVivaceCard,
  isBlessfavorOt,
  isPlantTokenCard,
  isSentinelCard,
} from '../utils/gameLogic';
import { PerformanceMode, resolveEffectiveSmoothMode } from '../utils/performanceMode';
import { 
  Crown, 
  Shield, 
  Swords, 
  Flame, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Music,
  MessageSquare, 
  Layers, 
  Trash2, 
  ChevronRight,
  ChevronUp,
  ChevronDown,
  RotateCcw,
  Flag,
  BookOpen,
  ShieldAlert,
  Zap,
  ArrowUpDown,
  X,
  Check,
  Heart,
  FlaskConical,
  Copy,
  Home,
  ZoomIn,
} from 'lucide-react';
import { DearDaysArenaBackground, DearDaysCircleRing } from './DearDaysArenaBackground';
import { DamageZoneStack } from './DamageZoneStack';
import { resolveCardImageUrl, preloadImageUrls, isImageUrlFailed } from '../utils/cardImage';
import { getTriggerIconMeta, resolveTriggerAuraStyle } from '../utils/triggerAura';
import { PowerStatIcon, ShieldStatIcon, CriticalStatIcon } from './StatIcons';
import { TwoStepCostView, TwoStepProgressBar } from './TwoStepCostShell';

const getArenaMinLogicalWidth = (viewportW: number): number =>
  viewportW >= 1024 ? 1440 : viewportW >= 768 ? 1296 : viewportW >= 640 ? 1160 : 980;

interface CardFlightItem {
  id: string;
  card?: Card;
  faceDown?: boolean;
  fromX: number;
  fromY: number;
  dx: number;
  dy: number;
  width: number;
  height: number;
  active?: boolean;
  durationMs?: number;
  keepOpaque?: boolean;
  fromRotateDeg?: number;
  toRotateDeg?: number;
  easing?: string;
  expiresAt?: number;
}

interface FlightCardProps {
  item: CardFlightItem;
  cardBackUrl?: string | null;
  cardBackFailed: boolean;
}

const FlightCard: React.FC<FlightCardProps> = React.memo(({ item, cardBackUrl, cardBackFailed }) => {
  const elRef = useRef<HTMLDivElement | null>(null);
  const directCardImgUrl = !item.faceDown && item.card ? resolveCardImageUrl(item.card.image) : null;

  useLayoutEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const duration = item.durationMs ?? (item.keepOpaque ? 820 : 960);
    const easing = item.easing || 'cubic-bezier(0.22, 1, 0.36, 1)';
    const fromScale = item.keepOpaque ? 1.04 : 1;
    const toScale = item.keepOpaque ? 1 : 0.9;
    const fromRot = item.fromRotateDeg ?? 0;
    const toRot = item.toRotateDeg ?? 0;
    const fromTransform = `translate3d(0px, 0px, 0) rotate(${fromRot}deg) scale(${fromScale})`;
    const toTransform = `translate3d(${item.dx}px, ${item.dy}px, 0) rotate(${toRot}deg) scale(${toScale})`;

    if (typeof el.animate === 'function') {
      const anim = el.animate(
        [
          { transform: fromTransform, opacity: item.keepOpaque ? 1 : 0.95 },
          { transform: toTransform, opacity: item.keepOpaque ? 1 : 0.15 },
        ],
        { duration, easing, fill: 'forwards' }
      );
      return () => anim.cancel();
    }
    el.style.transform = toTransform;
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id]);

  return (
    <div
      ref={elRef}
      aria-hidden="true"
      style={{
        left: item.fromX - item.width / 2,
        top: item.fromY - item.height / 2,
        width: item.width,
        height: item.height,
        backfaceVisibility: 'hidden',
      }}
      className={`fixed z-[80] pointer-events-none rounded-md overflow-hidden border bg-slate-950 ${
        item.keepOpaque
          ? 'border-cyan-300 shadow-[0_0_22px_rgba(34,211,238,0.65)]'
          : 'border-cyan-300/80 shadow-2xl'
      }`}
    >
      {item.faceDown || !item.card ? (
        cardBackUrl && !cardBackFailed ? (
          <img src={cardBackUrl} alt="" referrerPolicy="no-referrer" loading="eager" decoding="sync" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-sky-900 to-slate-950" />
        )
      ) : directCardImgUrl ? (
        <img
          src={directCardImgUrl}
          alt={item.card.name}
          referrerPolicy="no-referrer"
          loading="eager"
          decoding="sync"
          className="w-full h-full object-cover"
        />
      ) : (
        <div className={`w-full h-full bg-gradient-to-br ${item.card.artPlaceholderGradient || 'from-indigo-700 to-slate-950'} flex items-center justify-center p-1 text-center`}>
          <span className="text-[8px] font-black text-white leading-tight line-clamp-3">
            {item.card.name}
          </span>
        </div>
      )}
    </div>
  );
});

interface PhaseBannerState {
  id: string;
  phase: 'RIDE' | 'MAIN' | 'BATTLE' | 'END';
  title: string;
  subtitle: string;
  isMyTurn: boolean;
  turn: number;
}

interface PlaymatFieldProps {
  roomState: RoomState;
  myPlayerId: string;
  isSoloBotMatch: boolean;
  isMultiplayer?: boolean;
  isReconnecting?: boolean;
  playmatTheme?: PlaymatThemeId;
  performanceMode?: PerformanceMode;
  onChangePerformanceMode?: (mode: PerformanceMode) => void;
  onAction: (action: GameAction) => void;
  onSendChat: (text: string) => void;
  onLeaveMatch: () => void;
  onRematch?: () => void;
}

export const PlaymatField: React.FC<PlaymatFieldProps> = ({
  roomState,
  myPlayerId,
  isSoloBotMatch,
  isMultiplayer = false,
  isReconnecting = false,
  playmatTheme = 'DEFAULT',
  performanceMode = 'AUTO',
  onChangePerformanceMode,
  onAction,
  onSendChat,
  onLeaveMatch,
  onRematch,
}) => {
  const me = roomState.players[myPlayerId];
  const opponentId = roomState.playerOrder.find((id) => id !== myPlayerId) || '';
  const opponent = roomState.players[opponentId];

  const isMyTurn = roomState.activePlayerId === myPlayerId;
  const currentPhase = roomState.phase;
  const isEndPhaseFrozen = currentPhase === 'END';

  // Persona Ride, Divine Skill & Stride music crossfades + automatic floating text banners (both players)
  const prevPersonaKeyRef = useRef<string | null>(null);
  const [personaBannerInfo, setPersonaBannerInfo] = useState<{ id: string; playerName: string } | null>(null);
  const [divineBannerInfo, setDivineBannerInfo] = useState<{
    id: string;
    playerName: string;
    cardName: string;
    withPersona: boolean;
  } | null>(null);
  const prevDivineInitRef = useRef(false);
  const prevDivineFlagsRef = useRef<{ me: boolean; opp: boolean }>({ me: false, opp: false });
  const divineBannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevStandDrawPhaseRef = useRef<{
    status: RoomState['status'];
    turn: number;
    activePlayerId: string;
    phase: RoomState['phase'];
  } | null>(null);

  const personaOwnerId = me?.personaRideActive
    ? myPlayerId
    : opponent?.personaRideActive
      ? opponentId
      : null;
  const isLuardStrideUnit = (card?: Card | null) =>
    Boolean(
      card &&
        card.cardType === 'G_UNIT' &&
        (card.id.startsWith('gunit-dragdriver-luard') ||
          card.id.startsWith('gunit-dragstrider-luard') ||
          card.name.includes('ลูอาร์ด') ||
          card.name.toLowerCase().includes('luard'))
    );
  const isAstroeaBicoMasquesUnit = (card?: Card | null) =>
    Boolean(
      card &&
        (card.id.startsWith('ds-astroea-bico-masques') ||
          (card.name.includes('แอสโทรอา') && card.name.includes('ไบโค')))
    );
  const activeTurnVanguardCard = roomState.players[roomState.activePlayerId]?.vanguard?.card;
  const astroeaBicoActiveTurn = isAstroeaBicoMasquesUnit(activeTurnVanguardCard);
  const anyStrideActive = Boolean(me?.hasStriddenThisTurn || opponent?.hasStriddenThisTurn);
  const luardStrideActive = Boolean(
    anyStrideActive &&
      (isLuardStrideUnit(me?.vanguard?.card) || isLuardStrideUnit(opponent?.vanguard?.card))
  );

  useEffect(() => {
    const currentKey = personaOwnerId ? `${roomState.currentTurn}-${personaOwnerId}` : null;
    if (currentKey && prevPersonaKeyRef.current !== currentKey) {
      prevPersonaKeyRef.current = currentKey;
      const actorName =
        personaOwnerId === myPlayerId
          ? me?.name || 'คุณ'
          : opponent?.name || 'คู่ต่อสู้';
      soundFx.playPersonaRide();
      if (personaBannerTimerRef.current) clearTimeout(personaBannerTimerRef.current);
      setPersonaBannerInfo({ id: currentKey, playerName: actorName });
      personaBannerTimerRef.current = setTimeout(() => {
        setPersonaBannerInfo(null);
        personaBannerTimerRef.current = null;
      }, 2100);
    } else if (!currentKey) {
      prevPersonaKeyRef.current = null;
    }
  }, [personaOwnerId, roomState.currentTurn, myPlayerId, me?.name, opponent?.name]);

  // Valstrax Divine Skill non-blocking text banner (triggers on transition without blocking modals)
  useEffect(() => {
    if (roomState.status !== 'PLAYING') {
      prevDivineInitRef.current = false;
      prevDivineFlagsRef.current = { me: false, opp: false };
      setDivineBannerInfo(null);
      return;
    }
    const meUsed = Boolean(me?.divineSkillUsedThisGame);
    const oppUsed = Boolean(opponent?.divineSkillUsedThisGame);
    if (!prevDivineInitRef.current) {
      prevDivineInitRef.current = true;
      prevDivineFlagsRef.current = { me: meUsed, opp: oppUsed };
      return;
    }
    const meJustUsed = meUsed && !prevDivineFlagsRef.current.me;
    const oppJustUsed = oppUsed && !prevDivineFlagsRef.current.opp;
    prevDivineFlagsRef.current = { me: meUsed, opp: oppUsed };

    if (meJustUsed || oppJustUsed) {
      const actor = meJustUsed ? me : opponent;
      const actorName = meJustUsed ? me?.name || 'คุณ' : opponent?.name || 'คู่ต่อสู้';
      const cardName = actor?.vanguard?.card.name || 'มังกรเพลิงพิโรธ ผู้เผาผลาญนภา วัลสแตรกซ์';
      const withPersona = Boolean(actor?.personaRideActive);
      if (divineBannerTimerRef.current) clearTimeout(divineBannerTimerRef.current);
      setDivineBannerInfo({
        id: `divine-${roomState.currentTurn}-${meJustUsed ? 'me' : 'opp'}-${Date.now()}`,
        playerName: actorName,
        cardName,
        withPersona,
      });
      divineBannerTimerRef.current = setTimeout(() => {
        setDivineBannerInfo(null);
        divineBannerTimerRef.current = null;
      }, 2600);
    }
  }, [
    roomState.status,
    roomState.currentTurn,
    me?.divineSkillUsedThisGame,
    me?.name,
    me?.vanguard?.card.name,
    me?.personaRideActive,
    opponent?.divineSkillUsedThisGame,
    opponent?.name,
    opponent?.vanguard?.card.name,
    opponent?.personaRideActive,
  ]);

  // Auto-open hand drawer STRICTLY on player's Stand & Draw -> Ride transition (never on Drive/Draw/Persona/skills)
  useEffect(() => {
    const prev = prevStandDrawPhaseRef.current;
    prevStandDrawPhaseRef.current = {
      status: roomState.status,
      turn: roomState.currentTurn,
      activePlayerId: roomState.activePlayerId,
      phase: roomState.phase,
    };
    if (
      prev &&
      roomState.status === 'PLAYING' &&
      roomState.activePlayerId === myPlayerId &&
      prev.status === 'PLAYING' &&
      prev.activePlayerId === myPlayerId &&
      prev.turn === roomState.currentTurn &&
      prev.phase === 'STAND_DRAW' &&
      roomState.phase === 'RIDE'
    ) {
      setIsHandCollapsed(false);
    }
  }, [roomState.status, roomState.currentTurn, roomState.activePlayerId, roomState.phase, myPlayerId]);

  // Smooth BGM fade-out / theme fade-in on Astroea Bico Masques turn, Persona Ride (Caution), Stride (Harmonic Light), & Luard Stride theme, fade back to BGM at end of turn
  useEffect(() => {
    if (roomState.status !== 'PLAYING') {
      void soundFx.setMatchTheme('BGM');
      return;
    }
    if (luardStrideActive) {
      void soundFx.setMatchTheme('STRIDE_LUARD');
    } else if (anyStrideActive) {
      void soundFx.setMatchTheme('STRIDE');
    } else if (astroeaBicoActiveTurn) {
      void soundFx.setMatchTheme('ASTROEA_BICO');
    } else if (personaOwnerId) {
      void soundFx.setMatchTheme('PERSONA');
    } else {
      void soundFx.setMatchTheme('BGM');
    }
  }, [roomState.status, luardStrideActive, anyStrideActive, astroeaBicoActiveTurn, personaOwnerId]);

  // Modals state
  const [inspectCard, setInspectCard] = useState<{
    card: Card;
    unit?: FieldUnit | null;
    isOpponent?: boolean;
    readOnlyPreview?: boolean;
  } | null>(null);

  useEffect(() => {
    const handleGlobalCardInspect = (ev: Event) => {
      const customEv = ev as CustomEvent<{ card?: Card }>;
      if (customEv.detail?.card) {
        setInspectCard({ card: customEv.detail.card, readOnlyPreview: true });
      }
    };
    window.addEventListener('cfv-card-inspect', handleGlobalCardInspect);
    return () => window.removeEventListener('cfv-card-inspect', handleGlobalCardInspect);
  }, []);
  const [previewItem, setPreviewItem] = useState<{
    card: Card;
    unit?: FieldUnit | null;
    zone?: UnitZone;
    isOpponent?: boolean;
  } | null>(null);
  const [nirvanaAttackCost, setNirvanaAttackCost] = useState<ResolvedCostSelection>({});
  const [nirvanaAttackStep, setNirvanaAttackStep] = useState<'COST' | 'SKILL'>('COST');
  const [expectorAttackCost, setExpectorAttackCost] = useState<ResolvedCostSelection>({});
  const [expectorAttackStep, setExpectorAttackStep] = useState<'COST' | 'SKILL'>('COST');
  const [valienteRestandCost, setValienteRestandCost] = useState<ResolvedCostSelection>({});
  const [valienteRestandStep, setValienteRestandStep] = useState<'COST' | 'SKILL'>('COST');
  const [soulModalOpen, setSoulModalOpen] = useState(false);
  const [oppSoulModalOpen, setOppSoulModalOpen] = useState(false);
  const [rideDeckModalOpen, setRideDeckModalOpen] = useState(false);
  const [oppRideDeckModalOpen, setOppRideDeckModalOpen] = useState(false);
  const [dropModalOpen, setDropModalOpen] = useState(false);
  const [oppDropModalOpen, setOppDropModalOpen] = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [oppOrderModalOpen, setOppOrderModalOpen] = useState(false);
  const [bindModalOpen, setBindModalOpen] = useState(false);
  const [oppBindModalOpen, setOppBindModalOpen] = useState(false);
  const [guardModalOpen, setGuardModalOpen] = useState(false);
  const [nirvanaSkillModalOpen, setNirvanaSkillModalOpen] = useState(false);
  const [mahaNirvanaModalOpen, setMahaNirvanaModalOpen] = useState(false);
  const [tachyonG3ActModalOpen, setTachyonG3ActModalOpen] = useState(false);
  const [tachyonMedicineModalOpen, setTachyonMedicineModalOpen] = useState(false);
  const [crestModalOpen, setCrestModalOpen] = useState(false);
  const [strideModalOpen, setStrideModalOpen] = useState(false);
  const [markerModalOwner, setMarkerModalOwner] = useState<'PLAYER' | 'OPPONENT' | null>(null);
  const isTestMode = Boolean(roomState.isTestMode);
  const [testClonerTarget, setTestClonerTarget] = useState<'SOUL' | 'DAMAGE' | null>(null);
  const [testDeckModalOpen, setTestDeckModalOpen] = useState(false);
  const [testDamageModalOpen, setTestDamageModalOpen] = useState(false);
  const [nirvanaAttackPrompt, setNirvanaAttackPrompt] = useState<{ targetZone: UnitZone; boosterZone?: UnitZone } | null>(null);
  const [expectorAttackPrompt, setExpectorAttackPrompt] = useState<{ targetZone: UnitZone; boosterZone?: UnitZone } | null>(null);
  const [valienteHandChoice, setValienteHandChoice] = useState<number | null>(null);
  const [burningFlailTarget, setBurningFlailTarget] = useState<UnitZone>('VC');
  const [logsOpen, setLogsOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(soundFx.getMuted());
  const [isBgmMuted, setIsBgmMuted] = useState(soundFx.getBgmMuted());
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const [cardBackFailed, setCardBackFailed] = useState(false);
  const [phaseBanner, setPhaseBanner] = useState<PhaseBannerState | null>(null);
  const [slidingRcSlots, setSlidingRcSlots] = useState<Partial<Record<string, boolean>>>({});
  const slidingSlotTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const [hiddenDamageSlots, setHiddenDamageSlots] = useState<Partial<Record<string, boolean>>>({});
  const damageFlightTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const [lockedCallRcSlots, setLockedCallRcSlots] = useState<Partial<Record<string, number>>>({});
  const lockedSlotTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const isCallAnimLocked =
    Object.keys(slidingRcSlots).length > 0 || Object.keys(lockedCallRcSlots).length > 0;
  const isUiInputLocked = isEndPhaseFrozen || isCallAnimLocked;
  const isCallAnimLockedRef = useRef<boolean>(false);
  isCallAnimLockedRef.current = isCallAnimLocked;
  const [divineSourceTab, setDivineSourceTab] = useState<'DECK' | 'DROP'>('DECK');
  const flightTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const rideVfxTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const handRevealTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const personaBannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phaseBannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevPhaseKeyRef = useRef<string | null>(null);

  // Action & On-field Selection States
  const [isHandCollapsed, setIsHandCollapsed] = useState<boolean>(false);
  const arenaViewportRef = useRef<HTMLElement | null>(null);
  const arenaContentMeasureRef = useRef<HTMLDivElement | null>(null);
  const handDrawerSectionRef = useRef<HTMLElement | null>(null);
  const handClearancePxState = useState<number>(80);
  const handClearancePx = handClearancePxState[0];
  const setHandClearancePx = handClearancePxState[1];
  const lastExpandedHandHRef = useRef<number>(200);
  const hasInitializedFitRef = useRef<boolean>(false);
  const lastFitInputRef = useRef<{ availW: number; fixedAvailH: number; naturalH: number }>({
    availW: 0,
    fixedAvailH: 0,
    naturalH: 0,
  });
  const layer2ZoomContainerRef = useRef<HTMLDivElement | null>(null);
  const [isZoomEngaged, setIsZoomEngaged] = useState<boolean>(false);
  const [revealCameraZoomOutId, setRevealCameraZoomOutId] = useState<string | null>(null);
  const [arenaLayoutFit, setArenaLayoutFit] = useState<{
    scale: number;
    wideScale: number;
    logicalWidth: number;
    sectionWidth: number;
    naturalHeight: number;
  }>({
    scale: 1,
    wideScale: 1,
    logicalWidth: 0,
    sectionWidth: 0,
    naturalHeight: 0,
  });
  const [selectedHandIndex, setSelectedHandIndex] = useState<number | null>(null);
  const [selectedSwapZone, setSelectedSwapZone] = useState<UnitZone | null>(null);
  const [selectedAttackerZone, setSelectedAttackerZone] = useState<UnitZone | null>(null);
  const [selectedBoosterZone, setSelectedBoosterZone] = useState<UnitZone | null>(null);
  const [pendingFieldRcCall, setPendingFieldRcCall] = useState<PendingFieldRcCall | null>(null);
  const [fieldToast, setFieldToast] = useState<string | null>(null);
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastHandCallAtRef = useRef<number>(0);
  const [isHandCallCooldown, setIsHandCallCooldown] = useState(false);
  const handCallCooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Floating Trigger Tabloid Selection State
  const [triggerStep, setTriggerStep] = useState<'POWER' | 'CRIT'>('POWER');
  const [triggerPowerZone, setTriggerPowerZone] = useState<UnitZone>('VC');
  const [triggerCritZone, setTriggerCritZone] = useState<UnitZone>('VC');
  const [triggerValnoutZone, setTriggerValnoutZone] = useState<UnitZone | undefined>(undefined);
  const [triggerIdosfaroDropIdx, setTriggerIdosfaroDropIdx] = useState<number | undefined>(undefined);
  const [triggerIdosfaroCritZone, setTriggerIdosfaroCritZone] = useState<UnitZone>('VC');
  const [triggerBlessfavorCritZone, setTriggerBlessfavorCritZone] = useState<UnitZone>('VC');
  const [triggerFieldTargetMode, setTriggerFieldTargetMode] = useState<'POWER' | 'SECONDARY'>('POWER');
  const [failedTriggerIconSrcs, setFailedTriggerIconSrcs] = useState<Record<string, boolean>>({});

  // Zone Anchor Refs for Deck-Top Reveal, VFX & 60fps GPU Card Flight
  const myDeckRef = useRef<HTMLDivElement | null>(null);
  const oppDeckRef = useRef<HTMLDivElement | null>(null);
  const myDropRef = useRef<HTMLDivElement | null>(null);
  const oppDropRef = useRef<HTMLDivElement | null>(null);
  const myBindRef = useRef<HTMLButtonElement | null>(null);
  const oppBindRef = useRef<HTMLButtonElement | null>(null);
  const myOrderRef = useRef<HTMLDivElement | null>(null);
  const oppOrderRef = useRef<HTMLDivElement | null>(null);
  const myDamageRef = useRef<HTMLDivElement | null>(null);
  const oppDamageRef = useRef<HTMLDivElement | null>(null);
  const myVcRef = useRef<HTMLDivElement | null>(null);
  const oppVcRef = useRef<HTMLDivElement | null>(null);
  const myRcRefs = useRef<Partial<Record<UnitZone, HTMLDivElement | null>>>({});
  const oppRcRefs = useRef<Partial<Record<UnitZone, HTMLDivElement | null>>>({});
  const arenaBoardRef = useRef<HTMLDivElement | null>(null);
  const myHandDockRef = useRef<HTMLDivElement | null>(null);
  const handCardRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const pendingManualCallRef = useRef<{
    zone: UnitZone;
    cardId: string;
    sourceEl: HTMLElement | null;
    sourceRect: { x: number; y: number; width: number; height: number } | null;
    ts: number;
  } | null>(null);
  const oppHandRowRef = useRef<HTMLDivElement | null>(null);
  const [flightItems, setFlightItems] = useState<CardFlightItem[]>([]);
  const [activeHandReveal, setActiveHandReveal] = useState<{
    id: string;
    playerId: string;
    cards: Card[];
    sourceZone?: HandRevealEvent['sourceZone'];
    stage: 'ENTERING' | 'FACE_UP' | 'FLIP_BACK';
  } | null>(null);
  const seenHandRevealIdsRef = useRef<Set<string>>(new Set());
  const handRevealQueueRef = useRef<HandRevealEvent[]>([]);
  const isPlayingHandRevealRef = useRef<boolean>(false);
  const [activeOppScReveal, setActiveOppScReveal] = useState<{
    id: string;
    card: Card;
    checkIndex: number;
    totalChecks: number;
  } | null>(null);
  const seenScEventIdsRef = useRef<Set<string>>(new Set());
  const scRevealTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const seenDrawEventIdsRef = useRef<Set<string>>(new Set());
  const drawFlightTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const [activeShuffles, setActiveShuffles] = useState<{
    ME: { id: string; playerId: string } | null;
    OPP: { id: string; playerId: string } | null;
  }>({ ME: null, OPP: null });
  const shuffleQueueRef = useRef<{
    ME: Array<{ id: string; playerId: string }>;
    OPP: Array<{ id: string; playerId: string }>;
  }>({ ME: [], OPP: [] });
  const isPlayingShuffleRef = useRef<{ ME: boolean; OPP: boolean }>({ ME: false, OPP: false });
  const seenShuffleEventIdsRef = useRef<Set<string>>(new Set());
  const shuffleTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const lastShuffleSfxAtRef = useRef<number>(0);
  const [rideVfxOwner, setRideVfxOwner] = useState<{ me: number; opp: number }>({ me: 0, opp: 0 });
  const [hoveredOppZone, setHoveredOppZone] = useState<UnitZone | null>(null);
  const [attackArrowCoords, setAttackArrowCoords] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    isPreview: boolean;
  } | null>(null);
  const [vivaceChoreo, setVivaceChoreo] = useState<{
    attackKey: string;
    attackerSide: 'ME' | 'OPP';
    boostZones: UnitZone[];
    phase: 'STAND_HOLD' | 'ARROWS_ACTIVE' | 'FADING' | 'DONE';
    startedAt: number;
  } | null>(null);
  const [vivaceBoostArrows, setVivaceBoostArrows] = useState<
    Array<{ zone: UnitZone; x1: number; y1: number; x2: number; y2: number }>
  >([]);
  const prevVivaceAtkKeyRef = useRef<string | null>(null);
  const vivaceChoreoTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const prevCountsRef = useRef<{
    myDeck: number;
    myHand: number;
    myDamage: number;
    myDrop: number;
    mySoul: number;
    myBind: number;
    myOrders: number;
    oppDeck: number;
    oppHand: number;
    oppDamage: number;
    oppDrop: number;
    oppSoul: number;
    oppBind: number;
    oppOrders: number;
    myUnits: Partial<Record<UnitZone, string | null>>;
    oppUnits: Partial<Record<UnitZone, string | null>>;
    myVcCardId: string | null;
    oppVcCardId: string | null;
    hadPendingReveal: boolean;
  } | null>(null);

  interface GuardShowcaseItem {
    id: string;
    playerName: string;
    sideLabel: string;
    card: Card;
    stepIndex: number;
    totalInBatch: number;
    shieldAmount: number;
    isPerfectGuard: boolean;
    attackPower: number;
    defensePowerAfterCard: number;
  }
  const [guardShowcase, setGuardShowcase] = useState<(GuardShowcaseItem & { stage: 'SHOW' | 'FADING' }) | null>(null);
  const [isGuardShowcaseQueueActive, setIsGuardShowcaseQueueActive] = useState<boolean>(false);
  const guardShowcaseQueueRef = useRef<GuardShowcaseItem[]>([]);
  const isPlayingGuardShowcaseRef = useRef<boolean>(false);
  const guardShowcaseTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const prevGuardTrackerRef = useRef<{
    attackKey: string | null;
    gcLen: number;
    sentinelActive: boolean;
  }>({ attackKey: null, gcLen: 0, sentinelActive: false });

  const onActionRef = useRef(onAction);
  onActionRef.current = onAction;
  const autoBattleKeyRef = useRef<string | null>(null);
  const autoOpenedAttackKeyRef = useRef<string | null>(null);
  const submittedTriggerKeyRef = useRef<string | null>(null);
  const lastDeckClickAtRef = useRef<number>(0);

  const pendingReveal = roomState.pendingCheckReveal || null;
  const [revealFlipState, setRevealFlipState] = useState<{
    id: string;
    stage: 'BACK' | 'FRONT';
  } | null>(null);
  const revealZoomSide: 'ME' | 'OPP' | null = pendingReveal
    ? pendingReveal.playerId === myPlayerId
      ? 'ME'
      : 'OPP'
    : activeOppScReveal
      ? 'OPP'
      : null;
  const checkCameraZoomSide: 'ME' | 'OPP' | null =
    pendingReveal && !pendingReveal.isSoulCharge
      ? pendingReveal.playerId === myPlayerId
        ? 'ME'
        : 'OPP'
      : null;
  const isRevealZoomingOut = Boolean(
    pendingReveal && !pendingReveal.isSoulCharge && revealCameraZoomOutId === pendingReveal.id
  );
  const isCheckZoomActiveRef = useRef<boolean>(false);
  isCheckZoomActiveRef.current = Boolean(checkCameraZoomSide);
  const checkZoomOriginRef = useRef<string>('95% 68%');
  const frozenOriginRevealIdRef = useRef<string | null>(null);

  // Measure transformOrigin ONCE per reveal while Layer 2 is stationary, then engage/disengage zoom smoothly
  useEffect(() => {
    const activeRevealId =
      pendingReveal && !pendingReveal.isSoulCharge ? pendingReveal.id : null;

    if (!checkCameraZoomSide || !activeRevealId || isRevealZoomingOut) {
      setIsZoomEngaged(false);
      if (!activeRevealId) {
        frozenOriginRevealIdRef.current = null;
      }
      return;
    }

    if (frozenOriginRevealIdRef.current !== activeRevealId) {
      frozenOriginRevealIdRef.current = activeRevealId;
      const l2El = layer2ZoomContainerRef.current;
      const deckEl = checkCameraZoomSide === 'ME' ? myDeckRef.current : oppDeckRef.current;
      if (l2El && deckEl) {
        const l2Rect = l2El.getBoundingClientRect();
        const deckRect = deckEl.getBoundingClientRect();
        if (l2Rect.width > 0 && l2Rect.height > 0 && deckRect.width > 0 && deckRect.height > 0) {
          const Z = 2.5;
          const posX =
            checkCameraZoomSide === 'ME'
              ? (deckRect.left - l2Rect.left + deckRect.width * 0.36) / l2Rect.width
              : (deckRect.left - l2Rect.left + deckRect.width * 0.64) / l2Rect.width;
          const posY =
            checkCameraZoomSide === 'ME'
              ? (deckRect.top - l2Rect.top + deckRect.height * 0.56) / l2Rect.height
              : (deckRect.top - l2Rect.top + deckRect.height * 0.42) / l2Rect.height;
          const ox = Math.max(0, Math.min(1, (Z * posX - 0.5) / (Z - 1)));
          const oy = Math.max(0, Math.min(1, (Z * posY - 0.5) / (Z - 1)));
          checkZoomOriginRef.current = `${(ox * 100).toFixed(2)}% ${(oy * 100).toFixed(2)}%`;
        } else {
          checkZoomOriginRef.current = checkCameraZoomSide === 'ME' ? '88% 64%' : '18% 36%';
        }
      } else {
        checkZoomOriginRef.current = checkCameraZoomSide === 'ME' ? '88% 64%' : '18% 36%';
      }
    }

    const rafId = requestAnimationFrame(() => {
      setIsZoomEngaged(true);
    });
    return () => cancelAnimationFrame(rafId);
  }, [checkCameraZoomSide, pendingReveal?.id, pendingReveal?.isSoulCharge, isRevealZoomingOut]);

  // Reset inline attack/restand cost selectors when prompts open/close
  useEffect(() => {
    setNirvanaAttackCost({});
    setNirvanaAttackStep('COST');
  }, [nirvanaAttackPrompt?.targetZone, nirvanaAttackPrompt?.boosterZone]);

  useEffect(() => {
    setExpectorAttackCost({});
    setExpectorAttackStep('COST');
  }, [expectorAttackPrompt?.targetZone, expectorAttackPrompt?.boosterZone]);

  useEffect(() => {
    setValienteRestandCost({});
    setValienteRestandStep('COST');
  }, [roomState.pendingValienteRestand?.attackerPlayerId, roomState.pendingValienteRestand?.attackerZone]);

  useEffect(() => {
    setSelectedHandIndex(null);
    setPreviewItem(null);
  }, [roomState.phase, roomState.currentTurn, roomState.activePlayerId]);

  useEffect(() => {
    if (selectedHandIndex !== null || selectedSwapZone !== null || Boolean(roomState.currentAttack)) {
      setPreviewItem(null);
    }
  }, [selectedHandIndex, selectedSwapZone, roomState.currentAttack]);

  useEffect(() => {
    if (selectedHandIndex !== null && (!me || !me.hand[selectedHandIndex])) {
      setSelectedHandIndex(null);
    }
  }, [me?.hand.length, me?.hand, selectedHandIndex]);

  const clearGuardShowcaseQueue = useCallback(() => {
    guardShowcaseTimersRef.current.forEach((t) => clearTimeout(t));
    guardShowcaseTimersRef.current.clear();
    guardShowcaseQueueRef.current = [];
    isPlayingGuardShowcaseRef.current = false;
    setIsGuardShowcaseQueueActive(false);
    setGuardShowcase(null);
  }, []);

  const playNextGuardShowcase = useCallback(() => {
    const nextItem = guardShowcaseQueueRef.current.shift();
    if (!nextItem) {
      isPlayingGuardShowcaseRef.current = false;
      setIsGuardShowcaseQueueActive(false);
      setGuardShowcase(null);
      return;
    }

    isPlayingGuardShowcaseRef.current = true;
    setIsGuardShowcaseQueueActive(true);
    setGuardShowcase({ ...nextItem, stage: 'SHOW' });

    const fadeTimer = setTimeout(() => {
      guardShowcaseTimersRef.current.delete(fadeTimer);
      setGuardShowcase((curr) =>
        curr && curr.id === nextItem.id ? { ...curr, stage: 'FADING' } : curr
      );
    }, 900);
    guardShowcaseTimersRef.current.add(fadeTimer);

    const advanceTimer = setTimeout(() => {
      guardShowcaseTimersRef.current.delete(advanceTimer);
      playNextGuardShowcase();
    }, 1210);
    guardShowcaseTimersRef.current.add(advanceTimer);
  }, []);

  // Sequential Guard Showcase Queue (runs in useLayoutEffect before auto-battle effect to lock hasBlockingBattlePrompt immediately)
  useLayoutEffect(() => {
    const atk = roomState.currentAttack;
    if (!atk || roomState.status !== 'PLAYING') {
      prevGuardTrackerRef.current = { attackKey: null, gcLen: 0, sentinelActive: false };
      clearGuardShowcaseQueue();
      return;
    }

    const defenderId = roomState.activePlayerId === myPlayerId ? opponentId : myPlayerId;
    const defenderPlayer = defenderId ? roomState.players[defenderId] : undefined;
    const gcCards = defenderPlayer?.guardianZone || [];
    const sentinelActive = Boolean(atk.isProtectedBySentinel);
    const atkKey = `${roomState.currentTurn}-${roomState.activePlayerId}-${atk.attackerZone}-${atk.targetZone}`;

    const prev = prevGuardTrackerRef.current;
    const isNewAttack = prev.attackKey !== atkKey;
    const gcGrew = isNewAttack ? gcCards.length > 0 : gcCards.length > prev.gcLen;
    const sentinelTriggered = isNewAttack ? sentinelActive : sentinelActive && !prev.sentinelActive;

    prevGuardTrackerRef.current = {
      attackKey: atkKey,
      gcLen: gcCards.length,
      sentinelActive,
    };

    if (!gcGrew && !sentinelTriggered) return;

    const playerName = defenderPlayer?.name || (defenderId === myPlayerId ? 'PLAYER' : 'OPPONENT');
    const sideLabel = defenderId === myPlayerId ? 'ฝั่งเรา' : 'ฝั่งคู่ต่อสู้';
    const newlyAdded = gcGrew && gcCards.length > 0
      ? gcCards.slice(isNewAttack ? 0 : prev.gcLen)
      : [];
    const newlyAddedShieldSum = newlyAdded.reduce((sum, c) => sum + (c.shield || 0), 0);
    const baseDefenseBeforeBatch = Math.max(0, atk.totalDefenderPower - newlyAddedShieldSum);

    const batchCards: { card: Card; isPg: boolean; shieldVal: number; defenseAfter: number }[] = [];
    let runningShield = 0;
    for (const c of newlyAdded) {
      const shieldVal = c.shield || 0;
      runningShield += shieldVal;
      const isCardPg = Boolean(
        (sentinelActive && isSentinelCard(c)) ||
          c.id === 'order-elementaria-sanctitude' ||
          c.name.includes('เอเลเมนทาเรีย')
      );
      batchCards.push({
        card: c,
        isPg: isCardPg,
        shieldVal,
        defenseAfter: baseDefenseBeforeBatch + runningShield,
      });
    }

    if (sentinelTriggered && defenderPlayer) {
      const hasSentinelInBatch = batchCards.some((b) => b.isPg);
      if (!hasSentinelInBatch) {
        const sentinelLabel = atk.sentinelCardName || '';
        const sentinelCard =
          defenderPlayer.removedFromGameZone
            .slice()
            .reverse()
            .find((c) => c.id === 'order-elementaria-sanctitude' || (sentinelLabel && c.name === sentinelLabel)) ||
          defenderPlayer.bindZone
            .slice()
            .reverse()
            .find((c) => (sentinelLabel && c.name === sentinelLabel) || c.name.includes('พาริลิส')) ||
          gcCards[gcCards.length - 1];
        if (sentinelCard) {
          batchCards.push({
            card: sentinelCard,
            isPg: true,
            shieldVal: sentinelCard.shield || 0,
            defenseAfter: atk.totalDefenderPower,
          });
        }
      }
    }

    if (batchCards.length === 0) return;

    const preloadUrls = batchCards
      .map((b) => resolveCardImageUrl(b.card.image))
      .filter((u): u is string => Boolean(u));
    if (preloadUrls.length > 0) {
      void preloadImageUrls(preloadUrls, { timeoutMs: 350, perImageTimeoutMs: 350, concurrency: 3 });
    }

    const totalInBatch = batchCards.length;
    batchCards.forEach((entry, idx) => {
      guardShowcaseQueueRef.current.push({
        id: `gs-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        playerName,
        sideLabel,
        card: entry.card,
        stepIndex: idx + 1,
        totalInBatch,
        shieldAmount: entry.shieldVal,
        isPerfectGuard: entry.isPg,
        attackPower: atk.totalAttackerPower,
        defensePowerAfterCard: entry.defenseAfter,
      });
    });

    if (!isPlayingGuardShowcaseRef.current) {
      playNextGuardShowcase();
    }
  }, [
    roomState.currentAttack,
    roomState.activePlayerId,
    roomState.currentTurn,
    roomState.status,
    roomState.players,
    myPlayerId,
    opponentId,
    clearGuardShowcaseQueue,
    playNextGuardShowcase,
  ]);

  useEffect(() => {
    if (checkCameraZoomSide && (guardShowcase || isGuardShowcaseQueueActive)) {
      clearGuardShowcaseQueue();
    }
  }, [checkCameraZoomSide, guardShowcase, isGuardShowcaseQueueActive, clearGuardShowcaseQueue]);

  // Phase Transition Banner (Ride / Main / Battle for both players)
  useEffect(() => {
    if (roomState.status !== 'PLAYING') {
      prevPhaseKeyRef.current = null;
      setPhaseBanner(null);
      return;
    }
    const key = `${roomState.currentTurn}-${roomState.activePlayerId}-${roomState.phase}`;
    if (prevPhaseKeyRef.current === key) return;
    prevPhaseKeyRef.current = key;

    if (
      roomState.phase === 'RIDE' ||
      roomState.phase === 'MAIN' ||
      roomState.phase === 'BATTLE' ||
      roomState.phase === 'END'
    ) {
      const meta =
        roomState.phase === 'RIDE'
          ? { title: 'ไรด์เฟส', subtitle: 'RIDE PHASE' }
          : roomState.phase === 'MAIN'
            ? { title: 'เมนเฟส', subtitle: 'MAIN PHASE' }
            : roomState.phase === 'BATTLE'
              ? { title: 'แบทเทิลเฟส', subtitle: 'BATTLE PHASE' }
              : { title: 'จบเทิร์น', subtitle: 'END PHASE' };

      if (phaseBannerTimerRef.current) clearTimeout(phaseBannerTimerRef.current);
      setPhaseBanner({
        id: `pb-${key}-${Date.now()}`,
        phase: roomState.phase,
        title: meta.title,
        subtitle: meta.subtitle,
        isMyTurn: roomState.activePlayerId === myPlayerId,
        turn: roomState.currentTurn,
      });
      phaseBannerTimerRef.current = setTimeout(() => {
        setPhaseBanner(null);
      }, roomState.phase === 'END' ? 1450 : 1150);
    }
  }, [roomState.status, roomState.phase, roomState.activePlayerId, roomState.currentTurn, myPlayerId]);

  useEffect(() => {
    const flightTimers = flightTimersRef.current;
    const rideVfxTimers = rideVfxTimersRef.current;
    const handRevealTimers = handRevealTimersRef.current;
    const scRevealTimers = scRevealTimersRef.current;
    const drawFlightTimers = drawFlightTimersRef.current;
    const damageFlightTimers = damageFlightTimersRef.current;
    const slidingSlotTimers = slidingSlotTimersRef.current;
    const shuffleTimers = shuffleTimersRef.current;
    const vivaceTimers = vivaceChoreoTimersRef.current;
    return () => {
      if (phaseBannerTimerRef.current) clearTimeout(phaseBannerTimerRef.current);
      if (personaBannerTimerRef.current) clearTimeout(personaBannerTimerRef.current);
      if (divineBannerTimerRef.current) clearTimeout(divineBannerTimerRef.current);
      if (handCallCooldownTimerRef.current) clearTimeout(handCallCooldownTimerRef.current);
      guardShowcaseTimersRef.current.forEach((t) => clearTimeout(t));
      guardShowcaseTimersRef.current.clear();
      guardShowcaseQueueRef.current = [];
      isPlayingGuardShowcaseRef.current = false;
      flightTimers.forEach((t) => clearTimeout(t));
      flightTimers.clear();
      rideVfxTimers.forEach((t) => clearTimeout(t));
      rideVfxTimers.clear();
      handRevealTimers.forEach((t) => clearTimeout(t));
      handRevealTimers.clear();
      handRevealQueueRef.current = [];
      isPlayingHandRevealRef.current = false;
      scRevealTimers.forEach((t) => clearTimeout(t));
      scRevealTimers.clear();
      drawFlightTimers.forEach((t) => clearTimeout(t));
      drawFlightTimers.clear();
      damageFlightTimers.forEach((t) => clearTimeout(t));
      damageFlightTimers.clear();
      shuffleTimers.forEach((t) => clearTimeout(t));
      shuffleTimers.clear();
      vivaceTimers.forEach((t) => clearTimeout(t));
      vivaceTimers.clear();
      shuffleQueueRef.current = { ME: [], OPP: [] };
      isPlayingShuffleRef.current = { ME: false, OPP: false };
      Object.values(slidingSlotTimers).forEach((t) => clearTimeout(t));
    };
  }, []);

  // Deck-top check reveal timer: Flip cleanly at midpoint, zoom camera out completely first, then dispatch COMPLETE_CHECK_REVEAL at 1:1 scale
  useEffect(() => {
    if (!pendingReveal) {
      setRevealFlipState(null);
      setRevealCameraZoomOutId(null);
      return;
    }

    const revealId = pendingReveal.id;
    const revealCardUrl = resolveCardImageUrl(pendingReveal.card.image);
    if (revealCardUrl) {
      void preloadImageUrls([revealCardUrl], { timeoutMs: 500, perImageTimeoutMs: 500, concurrency: 1 });
    }
    setRevealCameraZoomOutId(null);
    setRevealFlipState({ id: revealId, stage: 'BACK' });
    const flipDelayMs = pendingReveal.isSoulCharge ? 380 : 540;
    const flipTimer = setTimeout(() => {
      setRevealFlipState({ id: revealId, stage: 'FRONT' });
    }, flipDelayMs);

    let sfxTimer: ReturnType<typeof setTimeout> | null = null;
    if (pendingReveal.isSoulCharge) {
      soundFx.playCardPlace();
      if (pendingReveal.card.triggerType) {
        soundFx.playTrigger();
      }
    } else {
      soundFx.playCardPlace();
      const isOverTrigger = pendingReveal.card.triggerType === 'OVER';
      sfxTimer = setTimeout(() => {
        if (isOverTrigger) {
          soundFx.playOverTrigger();
        } else {
          soundFx.playLightningStrike();
        }
      }, flipDelayMs + 160);
    }

    const shouldDriveTimer = isSoloBotMatch || isTestMode || pendingReveal.playerId === myPlayerId;
    if (pendingReveal.isSoulCharge) {
      const scDelayMs = shouldDriveTimer ? 1750 : 3200;
      const timer = setTimeout(() => {
        onActionRef.current({ type: 'COMPLETE_CHECK_REVEAL', revealId });
      }, scDelayMs);

      return () => {
        clearTimeout(flipTimer);
        if (sfxTimer) clearTimeout(sfxTimer);
        clearTimeout(timer);
      };
    }

    const holdMs = shouldDriveTimer ? 2350 : 3650;
    const zoomOutTimer = setTimeout(() => {
      setRevealCameraZoomOutId(revealId);
    }, holdMs);
    const completeTimer = setTimeout(() => {
      onActionRef.current({ type: 'COMPLETE_CHECK_REVEAL', revealId });
    }, holdMs + 640);

    return () => {
      clearTimeout(flipTimer);
      if (sfxTimer) clearTimeout(sfxTimer);
      clearTimeout(zoomOutTimer);
      clearTimeout(completeTimer);
    };
  }, [pendingReveal?.id, pendingReveal?.playerId, pendingReveal?.card.triggerType, pendingReveal?.isDamageCheck, pendingReveal?.isSoulCharge, myPlayerId, isSoloBotMatch, isTestMode]);

  // Reset Floating Trigger Tabloid selections pre-paint whenever a new trigger activates
  const activeTrig = roomState.activeTrigger;
  useLayoutEffect(() => {
    submittedTriggerKeyRef.current = null;
    if (!activeTrig) return;
    const recField = roomState.players[activeTrig.recipientPlayerId];
    const firstStandingRg = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).find(
      (z) => {
        const u = recField?.rearguards[z as keyof typeof recField.rearguards];
        return u && !u.isRested;
      }
    );
    setTriggerStep('POWER');
    setTriggerPowerZone('VC');
    setTriggerCritZone('VC');
    setTriggerValnoutZone(firstStandingRg);
    setTriggerIdosfaroDropIdx(recField && recField.drop.length > 0 ? recField.drop.length - 1 : undefined);
    setTriggerIdosfaroCritZone('VC');
    setTriggerBlessfavorCritZone('VC');
    setTriggerFieldTargetMode('POWER');
  }, [activeTrig?.triggerCard.id, activeTrig?.triggerType, activeTrig?.recipientPlayerId, roomState.currentAttack?.remainingDrives]);

  const autoOpenedBurningFlailRef = useRef<string | null>(null);
  useEffect(() => {
    const pbf = roomState.pendingBurningFlail;
    if (!pbf || pbf.playerId !== myPlayerId) {
      autoOpenedBurningFlailRef.current = null;
      return;
    }
    const key = `${pbf.playerId}:${pbf.boosterZone}`;
    if (autoOpenedBurningFlailRef.current === key) return;
    autoOpenedBurningFlailRef.current = key;
    const bZone = pbf.boosterZone;
    const bCard = bZone && bZone !== 'VC' ? me?.rearguards[bZone as keyof typeof me.rearguards]?.card : null;
    setPendingFieldRcCall({
      title: 'เบิร์นนิ่งเฟรล•ดราก้อน — เลือกยูนิตบนสนามรับ +2,000 Power',
      subtitle: 'นำเข้าโซล ➔ แตะเลือกช่อง (VC) หรือ (RC) ของคุณบนสนามรับ +2,000',
      selectedCard: bCard || null,
      allowVc: true,
      requireOccupied: true,
      excludedZones: bZone ? [bZone] : undefined,
      highlightVariant: 'BUFF',
      onSelectZone: (zone) => setBurningFlailTarget(zone),
      onCancel: () => {},
    });
  }, [roomState.pendingBurningFlail?.playerId, roomState.pendingBurningFlail?.boosterZone, myPlayerId, me]);

  // Guard against any blocking modal/prompt before auto-advancing battle steps
  const hasBlockingBattlePrompt = Boolean(
    guardShowcase ||
    isGuardShowcaseQueueActive ||
    pendingReveal ||
    roomState.activeTrigger ||
    roomState.pendingCostPrompt ||
    roomState.revealedCard ||
    roomState.pendingDeckSearch ||
    roomState.pendingVairinaRetire ||
    roomState.pendingValienteRestand ||
    roomState.pendingBurningFlail ||
    roomState.pendingArcsSkill ||
    roomState.pendingHimenaSearch ||
    roomState.pendingRetsuji ||
    roomState.pendingEsperarideaStand ||
    roomState.pendingTachyonG3Act ||
    roomState.pendingTachyonG3Attack ||
    roomState.pendingTachyonG2Ride ||
    roomState.pendingTachyonExpRide ||
    roomState.pendingTachyonExpAttack ||
    roomState.pendingSatsukiShoStand ||
    roomState.pendingUmaFieldSearch ||
    roomState.pendingTachyonSugar ||
    roomState.pendingPocketSearch ||
    roomState.pendingScarletCall ||
    roomState.pendingHopefulStakes ||
    roomState.pendingDaiwaScarletAct ||
    roomState.pendingDaiwaScarletBoost ||
    roomState.pendingEdwidgeBoost ||
    roomState.pendingMedicineSelectRc ||
    roomState.pendingMaxSpeedOrder ||
    roomState.pendingArimaKinen ||
    roomState.pendingHelpMeCafePlace ||
    roomState.pendingHelpMeCafeAct ||
    roomState.pendingHeoswarogAttack ||
    roomState.pendingHeoswarogTop5 ||
    roomState.pendingHeoswarogEndTurn ||
    roomState.pendingCyberEndFreeStride ||
    roomState.pendingCyberEndOnStride ||
    roomState.pendingCyberSoulCall ||
    roomState.pendingCyberTwinCall ||
    roomState.pendingCyberJormungandrCall ||
    roomState.pendingCyberTop7 ||
    roomState.pendingChimeratechRampagePlace ||
    roomState.pendingChimeratechRampageAttack ||
    roomState.pendingEternalSunOrder ||
    roomState.pendingCyberEternalLightCc ||
    roomState.pendingMegafleetAttack ||
    roomState.pendingCyberTwinAttack ||
    roomState.pendingCyberEndCrestRecycle ||
    roomState.pendingEternalSunDiscard ||
    roomState.pendingNachsterCall ||
    roomState.pendingMikaniAutoSc ||
    roomState.pendingMikaniAct ||
    roomState.pendingForbidollSurrogate ||
    roomState.pendingValstraxG1Search ||
    roomState.pendingValstraxG2Rode ||
    roomState.pendingValstraxG3Place ||
    roomState.pendingValstraxG3Divine ||
    roomState.pendingValstraxWrathAct ||
    roomState.pendingValstraxVgAttack ||
    roomState.pendingValstraxSoulSkills ||
    roomState.pendingValstraxWrathRestand ||
    roomState.pendingVelocidromeSoulCall ||
    roomState.pendingVelocidromeEndBattle ||
    roomState.pendingKingLudrothAttack ||
    roomState.pendingRuinedPinnacleAct ||
    roomState.pendingDierinDrop ||
    roomState.pendingThesfaltLook ||
    roomState.pendingPrimordialWisdom ||
    roomState.pendingPainkillerBoost ||
    roomState.pendingTolpazResolve ||
    roomState.pendingMapleDropCall ||
    roomState.pendingMapleAttack ||
    roomState.pendingParilisGuard ||
    roomState.pendingCalibreLook ||
    roomState.pendingBladeFeatherBoost ||
    roomState.pendingLuardG2Rode ||
    roomState.pendingLuardG2DropCall ||
    roomState.pendingLuardFreeStride ||
    roomState.pendingLuardOnStride ||
    roomState.pendingDragdriverAttack ||
    roomState.pendingDragstriderAttack ||
    roomState.pendingLuminosityRetire ||
    roomState.pendingSemiasPlace ||
    roomState.pendingAbyssalOwlAct ||
    roomState.pendingAbyssalOwlEot ||
    roomState.pendingMorfessaAttack ||
    roomState.pendingLuardCrestEot ||
    roomState.pendingValnoutHandCall ||
    roomState.pendingSoulCharge ||
    roomState.pendingDarkStatesSkill ||
    roomState.pendingStoicheiaSkill ||
    (roomState.pendingSimultaneousSkills?.length || 0) > 0 ||
    pendingFieldRcCall
  );

  const isVivaceChoreoBlockingDrive = Boolean(
    vivaceChoreo && vivaceChoreo.phase !== 'DONE'
  );

  // Lianorn Vivace UnisonDress Boost-All Choreography:
  // 1) Stand all RGs visually for 0.75s -> 2) Rest all simultaneously + green arrows pointing to Vivace VC
  // 3) Hold arrows until Guard/Pass finishes -> 4) Smoothly fade arrows out before Drive Check begins
  const currentVivaceAtkKey =
    roomState.currentAttack &&
    roomState.currentAttack.lianornMultiBoostKind === 'LIANORN_VIVACE' &&
    (roomState.currentAttack.boostZones?.length || 0) > 0 &&
    roomState.status === 'PLAYING'
      ? `${roomState.currentTurn}-${roomState.activePlayerId}-${roomState.currentAttack.attackerZone}-${roomState.currentAttack.attackerUnitInstanceId || ''}-${roomState.currentAttack.boostZones!.join(',')}`
      : null;

  useLayoutEffect(() => {
    if (!currentVivaceAtkKey || !roomState.currentAttack?.boostZones) {
      vivaceChoreoTimersRef.current.forEach((t) => clearTimeout(t));
      vivaceChoreoTimersRef.current.clear();
      prevVivaceAtkKeyRef.current = null;
      setVivaceChoreo(null);
      return;
    }

    if (prevVivaceAtkKeyRef.current === currentVivaceAtkKey) return;
    vivaceChoreoTimersRef.current.forEach((t) => clearTimeout(t));
    vivaceChoreoTimersRef.current.clear();
    prevVivaceAtkKeyRef.current = currentVivaceAtkKey;

    const atkKeySnapshot = currentVivaceAtkKey;
    const zonesSnapshot = [...roomState.currentAttack.boostZones];
    setVivaceChoreo({
      attackKey: atkKeySnapshot,
      attackerSide: isMyTurn ? 'ME' : 'OPP',
      boostZones: zonesSnapshot,
      phase: 'STAND_HOLD',
      startedAt: Date.now(),
    });

    const standTimer = setTimeout(() => {
      vivaceChoreoTimersRef.current.delete(standTimer);
      setVivaceChoreo((curr) =>
        curr && curr.attackKey === atkKeySnapshot && curr.phase === 'STAND_HOLD'
          ? { ...curr, phase: 'ARROWS_ACTIVE' }
          : curr
      );
    }, 750);
    vivaceChoreoTimersRef.current.add(standTimer);
  }, [currentVivaceAtkKey, roomState.currentAttack?.boostZones, isMyTurn]);

  useEffect(() => {
    if (!vivaceChoreo || vivaceChoreo.phase !== 'ARROWS_ACTIVE') return;
    const atk = roomState.currentAttack;
    if (!atk || atk.step === 'GUARD_STEP' || guardShowcase || isGuardShowcaseQueueActive) return;

    const atkKeySnapshot = vivaceChoreo.attackKey;
    const minVisibleUntil = vivaceChoreo.startedAt + 750 + 550;
    const holdDelayMs = Math.max(0, minVisibleUntil - Date.now());
    const fadeStartTimer = setTimeout(() => {
      vivaceChoreoTimersRef.current.delete(fadeStartTimer);
      setVivaceChoreo((curr) =>
        curr && curr.attackKey === atkKeySnapshot && curr.phase === 'ARROWS_ACTIVE'
          ? { ...curr, phase: 'FADING' }
          : curr
      );
    }, holdDelayMs);
    vivaceChoreoTimersRef.current.add(fadeStartTimer);

    return () => {
      clearTimeout(fadeStartTimer);
      vivaceChoreoTimersRef.current.delete(fadeStartTimer);
    };
  }, [
    vivaceChoreo?.attackKey,
    vivaceChoreo?.phase,
    vivaceChoreo?.startedAt,
    roomState.currentAttack?.step,
    guardShowcase,
    isGuardShowcaseQueueActive,
  ]);

  useEffect(() => {
    if (!vivaceChoreo || vivaceChoreo.phase !== 'FADING') return;
    const atkKeySnapshot = vivaceChoreo.attackKey;
    const finishTimer = setTimeout(() => {
      vivaceChoreoTimersRef.current.delete(finishTimer);
      setVivaceChoreo((curr) =>
        curr && curr.attackKey === atkKeySnapshot && curr.phase === 'FADING'
          ? { ...curr, phase: 'DONE' }
          : curr
      );
    }, 450);
    vivaceChoreoTimersRef.current.add(finishTimer);

    return () => {
      clearTimeout(finishTimer);
      vivaceChoreoTimersRef.current.delete(finishTimer);
    };
  }, [vivaceChoreo?.attackKey, vivaceChoreo?.phase]);

  // Automatic Drive Check, Damage Check & Attack End Progression on attacker's turn
  useEffect(() => {
    const atk = roomState.currentAttack;
    if (!atk || !isMyTurn || hasBlockingBattlePrompt || isVivaceChoreoBlockingDrive || roomState.status !== 'PLAYING') {
      if (!atk) autoBattleKeyRef.current = null;
      return;
    }

    const stepSig = `${roomState.currentTurn}-${atk.attackerZone}-${atk.targetZone}-${atk.step}-${atk.remainingDrives}-${atk.pendingDamageCount ?? 'none'}`;
    if (autoBattleKeyRef.current === stepSig) return;

    if (atk.step === 'DRIVE_STEP') {
      const driveDelayMs = atk.remainingDrives < atk.driveCount ? 1050 : 220;
      const timer = setTimeout(() => {
        autoBattleKeyRef.current = stepSig;
        onActionRef.current({ type: 'PERFORM_DRIVE_CHECK' });
      }, driveDelayMs);
      return () => clearTimeout(timer);
    }

    if (atk.step === 'DAMAGE_STEP' && (atk.pendingDamageCount === undefined || atk.pendingDamageCount > 0)) {
      const damageDelayMs = atk.pendingDamageCount !== undefined ? 980 : atk.driveCount > 0 ? 1150 : 420;
      const timer = setTimeout(() => {
        autoBattleKeyRef.current = stepSig;
        onActionRef.current({ type: 'PERFORM_DAMAGE_CHECK' });
      }, damageDelayMs);
      return () => clearTimeout(timer);
    }

    if (atk.step === 'DONE') {
      const timer = setTimeout(() => {
        autoBattleKeyRef.current = stepSig;
        onActionRef.current({ type: 'END_ATTACK_STEP' });
      }, 180);
      return () => clearTimeout(timer);
    }
  }, [
    roomState.currentAttack,
    roomState.currentTurn,
    roomState.status,
    isMyTurn,
    hasBlockingBattlePrompt,
    isVivaceChoreoBlockingDrive,
  ]);

  // Guaranteed 3D Riffle Shuffle Animation (Card-Backs Only) directly on each player's own Deck slot
  const playNextShuffle = useCallback((side: 'ME' | 'OPP') => {
    const next = shuffleQueueRef.current[side].shift();
    if (!next) {
      isPlayingShuffleRef.current[side] = false;
      setActiveShuffles((prev) => (prev[side] ? { ...prev, [side]: null } : prev));
      return;
    }
    isPlayingShuffleRef.current[side] = true;
    setActiveShuffles((prev) => ({ ...prev, [side]: next }));
    const nowMs = Date.now();
    if (nowMs - lastShuffleSfxAtRef.current > 180) {
      lastShuffleSfxAtRef.current = nowMs;
      soundFx.playDeckShuffle();
    }

    const endTimer = setTimeout(() => {
      shuffleTimersRef.current.delete(endTimer);
      if (shuffleQueueRef.current[side].length > 0) {
        setActiveShuffles((prev) => ({ ...prev, [side]: null }));
        const gapTimer = setTimeout(() => {
          shuffleTimersRef.current.delete(gapTimer);
          playNextShuffle(side);
        }, 60);
        shuffleTimersRef.current.add(gapTimer);
      } else {
        isPlayingShuffleRef.current[side] = false;
        setActiveShuffles((prev) => ({ ...prev, [side]: null }));
      }
    }, 1090);
    shuffleTimersRef.current.add(endTimer);
  }, []);

  useEffect(() => {
    if (roomState.status !== 'PLAYING' && roomState.status !== 'MULLIGAN') {
      shuffleQueueRef.current = { ME: [], OPP: [] };
      isPlayingShuffleRef.current = { ME: false, OPP: false };
      setActiveShuffles({ ME: null, OPP: null });
      return;
    }
    const events = roomState.recentVisualEvents || [];
    const now = Date.now();
    const freshShuffles = events.filter(
      (ev) =>
        ev.kind === 'SHUFFLE' &&
        now - ev.createdAt < 7500 &&
        !seenShuffleEventIdsRef.current.has(ev.id)
    );
    if (freshShuffles.length === 0) return;

    if (seenShuffleEventIdsRef.current.size > 160) {
      seenShuffleEventIdsRef.current.clear();
    }

    let triggeredMe = false;
    let triggeredOpp = false;
    freshShuffles.forEach((ev) => {
      seenShuffleEventIdsRef.current.add(ev.id);
      const side: 'ME' | 'OPP' = ev.playerId !== myPlayerId ? 'OPP' : 'ME';
      shuffleQueueRef.current[side].push({
        id: ev.id,
        playerId: ev.playerId,
      });
      if (side === 'ME') triggeredMe = true;
      else triggeredOpp = true;
    });

    if (triggeredMe && !isPlayingShuffleRef.current.ME) {
      playNextShuffle('ME');
    }
    if (triggeredOpp && !isPlayingShuffleRef.current.OPP) {
      playNextShuffle('OPP');
    }
  }, [roomState.recentVisualEvents, roomState.status, myPlayerId, playNextShuffle]);

  // Auto-open Guard interface once per enemy attack during GUARD_STEP (delayed 1.2s so defender sees attacker + arrow first)
  useEffect(() => {
    const atk = roomState.currentAttack;
    const isDefendingNow = Boolean(atk && atk.step === 'GUARD_STEP' && roomState.activePlayerId !== myPlayerId);
    if (!isDefendingNow) {
      setGuardModalOpen(false);
    }
    if (!atk || !isDefendingNow || hasBlockingBattlePrompt || roomState.status !== 'PLAYING') {
      if (!atk || atk.step !== 'GUARD_STEP') {
        autoOpenedAttackKeyRef.current = null;
      }
      return;
    }

    const guardKey = `${roomState.currentTurn}-${atk.attackerZone}-${atk.targetZone}`;
    if (autoOpenedAttackKeyRef.current !== guardKey) {
      const timer = setTimeout(() => {
        autoOpenedAttackKeyRef.current = guardKey;
        setGuardModalOpen(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [
    roomState.currentAttack,
    roomState.activePlayerId,
    roomState.currentTurn,
    roomState.status,
    myPlayerId,
    hasBlockingBattlePrompt,
  ]);

  // Sequential FIFO queue for smooth 3D flip-open -> face-up reveal -> flip-back (Deck Search / Pick-to-Hand)
  const playNextHandReveal = useCallback(() => {
    if (isPlayingHandRevealRef.current) return;
    const nextReveal = handRevealQueueRef.current.shift();
    if (!nextReveal) return;
    isPlayingHandRevealRef.current = true;

    const startTimer = setTimeout(() => {
      handRevealTimersRef.current.delete(startTimer);
      setActiveHandReveal({
        id: nextReveal.id,
        playerId: nextReveal.playerId,
        cards: nextReveal.cards,
        sourceZone: nextReveal.sourceZone,
        stage: 'ENTERING',
      });
      const flipOpenTimer = setTimeout(() => {
        handRevealTimersRef.current.delete(flipOpenTimer);
        setActiveHandReveal((curr) =>
          curr && curr.id === nextReveal.id ? { ...curr, stage: 'FACE_UP' } : curr
        );
        const flipBackTimer = setTimeout(() => {
          handRevealTimersRef.current.delete(flipBackTimer);
          setActiveHandReveal((curr) =>
            curr && curr.id === nextReveal.id ? { ...curr, stage: 'FLIP_BACK' } : curr
          );
          const clearTimer = setTimeout(() => {
            handRevealTimersRef.current.delete(clearTimer);
            setActiveHandReveal((curr) => (curr && curr.id === nextReveal.id ? null : curr));
            isPlayingHandRevealRef.current = false;
            playNextHandReveal();
          }, 420);
          handRevealTimersRef.current.add(clearTimer);
        }, 1250);
        handRevealTimersRef.current.add(flipBackTimer);
      }, 40);
      handRevealTimersRef.current.add(flipOpenTimer);
    }, 180);
    handRevealTimersRef.current.add(startTimer);
  }, []);

  useEffect(() => {
    const now = Date.now();
    const candidates: HandRevealEvent[] = [];
    if (roomState.recentHandReveals && roomState.recentHandReveals.length > 0) {
      for (const ev of roomState.recentHandReveals) {
        if (now - ev.createdAt < 15000 && !seenHandRevealIdsRef.current.has(ev.id)) {
          candidates.push(ev);
        }
      }
    } else if (
      roomState.recentHandReveal &&
      now - roomState.recentHandReveal.createdAt < 15000 &&
      !seenHandRevealIdsRef.current.has(roomState.recentHandReveal.id)
    ) {
      candidates.push(roomState.recentHandReveal);
    }

    if (candidates.length > 0) {
      candidates.forEach((ev) => {
        seenHandRevealIdsRef.current.add(ev.id);
        handRevealQueueRef.current.push(ev);
      });
      if (seenHandRevealIdsRef.current.size > 120) {
        const recentArr = Array.from(seenHandRevealIdsRef.current).slice(-60);
        seenHandRevealIdsRef.current = new Set(recentArr);
      }
      playNextHandReveal();
    }
  }, [roomState.recentHandReveals, roomState.recentHandReveal, playNextHandReveal]);

  const matchRevealedHandSlots = useCallback((hand: Card[], revealCards: Card[]): Map<number, Card> => {
    const slotMap = new Map<number, Card>();
    const unmatched: Card[] = [];
    for (const rc of revealCards) {
      let matchedIdx = -1;
      for (let i = hand.length - 1; i >= 0; i--) {
        if (!slotMap.has(i) && hand[i].id === rc.id) {
          matchedIdx = i;
          break;
        }
      }
      if (matchedIdx !== -1) {
        slotMap.set(matchedIdx, rc);
      } else {
        unmatched.push(rc);
      }
    }
    for (const rc of unmatched) {
      for (let i = hand.length - 1; i >= 0; i--) {
        if (!slotMap.has(i)) {
          slotMap.set(i, rc);
          break;
        }
      }
    }
    return slotMap;
  }, []);

  const oppRevealedSlotMap = useMemo(() => {
    if (!activeHandReveal || activeHandReveal.playerId !== opponentId || !opponent) {
      return new Map<number, Card>();
    }
    return matchRevealedHandSlots(opponent.hand, activeHandReveal.cards);
  }, [activeHandReveal, opponentId, opponent, matchRevealedHandSlots]);

  const myRevealedSlotMap = useMemo(() => {
    if (!activeHandReveal || activeHandReveal.playerId !== myPlayerId || !me) {
      return new Map<number, Card>();
    }
    return matchRevealedHandSlots(me.hand, activeHandReveal.cards);
  }, [activeHandReveal, myPlayerId, me, matchRevealedHandSlots]);

  // Opponent Soul Charge (SC_REVEAL) flip-open atop Opp Deck + top HUD badge + flight into Opp VC Soul
  useEffect(() => {
    const events = roomState.recentVisualEvents || [];
    const now = Date.now();
    const freshOppSc = events.filter(
      (ev) =>
        ev.kind === 'SC_REVEAL' &&
        ev.playerId === opponentId &&
        ev.cards.length > 0 &&
        now - ev.createdAt < 6000 &&
        !seenScEventIdsRef.current.has(ev.id)
    );
    if (freshOppSc.length === 0) return;

    freshOppSc.forEach((ev) => {
      seenScEventIdsRef.current.add(ev.id);
      const perCardMs = ev.cards.length > 1 ? 1200 : 1450;

      ev.cards.forEach((scCard, idx) => {
        const showTimer = setTimeout(() => {
          scRevealTimersRef.current.delete(showTimer);
          const revealItemId = `${ev.id}-sc-${idx}`;
          setActiveOppScReveal({
            id: revealItemId,
            card: scCard,
            checkIndex: idx + 1,
            totalChecks: ev.cards.length,
          });
          soundFx.playCardPlace();
          if (scCard.triggerType) {
            soundFx.playTrigger();
          }

          // Launch face-up flight from Opponent Deck -> Opponent VG Soul near the end of each reveal
          const flyTimer = setTimeout(() => {
            scRevealTimersRef.current.delete(flyTimer);
            const fromRect = oppDeckRef.current?.getBoundingClientRect();
            const toRect = oppVcRef.current?.getBoundingClientRect();
            if (fromRect && toRect && (fromRect.width > 0 || fromRect.height > 0)) {
              const fromX = fromRect.left + fromRect.width / 2;
              const fromY = fromRect.top + fromRect.height / 2;
              const toX = toRect.left + toRect.width / 2;
              const toY = toRect.top + toRect.height / 2;
              const flightId = `fl-sc-${ev.id}-${idx}-${Date.now()}`;
              const durationMs = 680;
              const newFlight: CardFlightItem = {
                id: flightId,
                card: scCard,
                faceDown: false,
                fromX,
                fromY,
                dx: toX - fromX,
                dy: toY - fromY,
                width: 48,
                height: 68,
                active: true,
                durationMs,
                keepOpaque: true,
                fromRotateDeg: 180,
                toRotateDeg: 180,
                expiresAt: Date.now() + durationMs + 140,
              };
              setFlightItems((curr) => [...curr.slice(-6), newFlight]);
              const cleanFlight = setTimeout(() => {
                flightTimersRef.current.delete(cleanFlight);
                setFlightItems((curr) => curr.filter((it) => it.id !== flightId));
              }, durationMs + 80);
              flightTimersRef.current.add(cleanFlight);
            }
          }, Math.max(960, perCardMs - 200));
          scRevealTimersRef.current.add(flyTimer);
        }, idx * perCardMs);
        scRevealTimersRef.current.add(showTimer);
      });

      const endTimer = setTimeout(() => {
        scRevealTimersRef.current.delete(endTimer);
        setActiveOppScReveal((curr) => (curr && curr.id.startsWith(`${ev.id}-sc-`) ? null : curr));
      }, ev.cards.length * perCardMs + 120);
      scRevealTimersRef.current.add(endTimer);
    });
  }, [roomState.recentVisualEvents, opponentId]);

  // Guaranteed animation for EVERY Draw / Add-to-Hand event (runs in useLayoutEffect before paint to avoid 1-frame flash)
  useLayoutEffect(() => {
    const events = roomState.recentVisualEvents || [];
    const now = Date.now();
    const freshDraws = events.filter(
      (ev) =>
        ev.kind === 'DRAW' &&
        ev.cards.length > 0 &&
        now - ev.createdAt < 6000 &&
        !seenDrawEventIdsRef.current.has(ev.id)
    );
    if (freshDraws.length === 0) return;

    const launchDrawFlight = (
      evId: string,
      idx: number,
      playerIdForDraw: string,
      card: Card,
      sourceZone: typeof freshDraws[number]['sourceZone'],
      isPublic?: boolean,
      durationOverrideMs?: number
    ) => {
      const isMe = playerIdForDraw === myPlayerId;
      let sourceEl: HTMLElement | null = isMe ? myDeckRef.current : oppDeckRef.current;
      if (sourceZone === 'DROP') {
        sourceEl = isMe ? myDropRef.current : oppDropRef.current;
      } else if (sourceZone === 'SOUL') {
        sourceEl = isMe ? myVcRef.current : oppVcRef.current;
      } else if (sourceZone === 'BIND') {
        sourceEl = isMe ? myBindRef.current || myVcRef.current : oppBindRef.current || oppVcRef.current;
      } else if (sourceZone === 'DAMAGE') {
        sourceEl = isMe ? myDamageRef.current : oppDamageRef.current;
      } else if (sourceZone === 'TRIGGER_ZONE') {
        sourceEl = isMe ? myDeckRef.current : oppDeckRef.current;
      } else if (sourceZone === 'VC') {
        sourceEl = isMe ? myVcRef.current : oppVcRef.current;
      } else if (sourceZone && sourceZone.startsWith('RC_')) {
        sourceEl =
          (isMe ? myRcRefs.current[sourceZone as UnitZone] : oppRcRefs.current[sourceZone as UnitZone]) ||
          (isMe ? myVcRef.current : oppVcRef.current);
      }

      let targetEl: HTMLElement | null = isMe
        ? myHandDockRef.current
        : oppHandRowRef.current;
      if (isMe && myHandDockRef.current) {
        const dockRect = myHandDockRef.current.getBoundingClientRect();
        const lastEl = myHandDockRef.current.lastElementChild as HTMLElement | null;
        if (lastEl) {
          const lastRect = lastEl.getBoundingClientRect();
          if (
            lastRect.width > 0 &&
            lastRect.left >= Math.max(0, dockRect.left - 16) &&
            lastRect.right <= Math.min(window.innerWidth, dockRect.right + 40)
          ) {
            targetEl = lastEl;
          }
        }
      }

      const fromRect = sourceEl?.getBoundingClientRect();
      const toRect = targetEl?.getBoundingClientRect();
      if (!fromRect || !toRect || (fromRect.width === 0 && fromRect.height === 0) || (toRect.width === 0 && toRect.height === 0)) {
        return;
      }

      const fromX = fromRect.left + fromRect.width / 2;
      const fromY = fromRect.top + fromRect.height / 2;
      const toX = Math.max(24, Math.min(window.innerWidth - 24, toRect.left + toRect.width / 2));
      const toY = Math.max(24, Math.min(window.innerHeight - 28, toRect.top + toRect.height / 2));
      const durationMs = durationOverrideMs ?? 820;
      const flightId = `fl-draw-${evId}-${idx}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const faceDown = !isMe && !isPublic && sourceZone !== 'DROP' && sourceZone !== 'TRIGGER_ZONE';
      const isSmUp = typeof window !== 'undefined' && window.innerWidth >= 640;
      const flightW = isSmUp ? 76 : 48;
      const flightH = isSmUp ? 104 : 68;

      if (isMe && Date.now() - lastDeckClickAtRef.current > 250) {
        soundFx.playCardPlace();
      }

      const newFlight: CardFlightItem = {
        id: flightId,
        card,
        faceDown,
        fromX,
        fromY,
        dx: toX - fromX,
        dy: toY - fromY,
        width: flightW,
        height: flightH,
        active: true,
        durationMs,
        keepOpaque: true,
        fromRotateDeg: isMe ? 0 : 180,
        toRotateDeg: isMe ? 0 : 180,
        expiresAt: Date.now() + durationMs + 180,
      };

      const nowTs = Date.now();
      setFlightItems((curr) => [
        ...curr.filter((item) => !item.expiresAt || item.expiresAt > nowTs).slice(-8),
        newFlight,
      ]);
      const cleanTimer = setTimeout(() => {
        flightTimersRef.current.delete(cleanTimer);
        setFlightItems((curr) => curr.filter((it) => it.id !== flightId));
      }, durationMs + 80);
      flightTimersRef.current.add(cleanTimer);
    };

    let staggerStep = 0;
    freshDraws.forEach((ev) => {
      seenDrawEventIdsRef.current.add(ev.id);
      const flightDurMs = 820;
      const cardsToAnimate = ev.cards.slice(0, 6);
      cardsToAnimate.forEach((drawCard, idx) => {
        const delayMs = staggerStep * 135;
        staggerStep++;
        if (delayMs === 0) {
          launchDrawFlight(ev.id, idx, ev.playerId, drawCard, ev.sourceZone, ev.isPublic, flightDurMs);
        } else {
          const t = setTimeout(() => {
            drawFlightTimersRef.current.delete(t);
            launchDrawFlight(ev.id, idx, ev.playerId, drawCard, ev.sourceZone, ev.isPublic, flightDurMs);
          }, delayMs);
          drawFlightTimersRef.current.add(t);
        }
      });
    });
  }, [roomState.recentVisualEvents, roomState.status, myPlayerId, opponentId]);

  // 60fps GPU-accelerated Card Flight, RC Call Slide, Ride VFX (runs in useLayoutEffect before first paint so called/damaged cards never flash 1 frame)
  useLayoutEffect(() => {
    if (!me) return;
    const unitSnapshot = (p?: typeof me) => ({
      VC: p?.vanguard?.instanceId || null,
      RC_FRONT_LEFT: p?.rearguards.RC_FRONT_LEFT?.instanceId || null,
      RC_FRONT_RIGHT: p?.rearguards.RC_FRONT_RIGHT?.instanceId || null,
      RC_BACK_LEFT: p?.rearguards.RC_BACK_LEFT?.instanceId || null,
      RC_BACK_CENTER: p?.rearguards.RC_BACK_CENTER?.instanceId || null,
      RC_BACK_RIGHT: p?.rearguards.RC_BACK_RIGHT?.instanceId || null,
    });

    const nextCounts = {
      myDeck: me.deck.length,
      myHand: me.hand.length,
      myDamage: me.damage.length,
      myDrop: me.drop.length,
      mySoul: me.soul.length,
      myBind: me.bindZone?.length || 0,
      myOrders: me.orderZone?.length || 0,
      oppDeck: opponent?.deck.length || 0,
      oppHand: opponent?.hand.length || 0,
      oppDamage: opponent?.damage.length || 0,
      oppDrop: opponent?.drop.length || 0,
      oppSoul: opponent?.soul.length || 0,
      oppBind: opponent?.bindZone?.length || 0,
      oppOrders: opponent?.orderZone?.length || 0,
      myUnits: unitSnapshot(me),
      oppUnits: unitSnapshot(opponent),
      myVcCardId: me.vanguard?.card.id || null,
      oppVcCardId: opponent?.vanguard?.card.id || null,
      hadPendingReveal: Boolean(pendingReveal),
    };

    const prev = prevCountsRef.current;
    prevCountsRef.current = nextCounts;
    if (!prev) return;

    const getBox = (el: HTMLElement | null) => {
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return null;
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        width: rect.width,
        height: rect.height,
      };
    };

    const spawned: CardFlightItem[] = [];
    const scheduleFlight = (
      fromEl: HTMLElement | null,
      toEl: HTMLElement | null,
      card?: Card,
      faceDown = false,
      durationMs = 1000,
      keepOpaque = false,
      matchTargetSize = false,
      fromBoxOverride?: { x: number; y: number; width: number; height: number } | null,
      rotateDeg = 0
    ) => {
      const from = getBox(fromEl) || fromBoxOverride || null;
      const to = getBox(toEl);
      if (!from || !to) return;
      const isFastSlotSnap = matchTargetSize || (keepOpaque && durationMs <= 320);
      const targetW = isFastSlotSnap
        ? Math.max(36, to.width * 0.95)
        : keepOpaque
          ? Math.max(46, Math.min(82, to.width))
          : 48;
      const targetH = isFastSlotSnap
        ? Math.max(50, to.height * 0.95)
        : keepOpaque
          ? Math.max(66, Math.min(112, to.height))
          : 68;
      spawned.push({
        id: `fl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        card,
        faceDown,
        fromX: from.x,
        fromY: from.y,
        dx: to.x - from.x,
        dy: to.y - from.y,
        width: targetW,
        height: targetH,
        active: true,
        durationMs,
        keepOpaque,
        fromRotateDeg: rotateDeg,
        toRotateDeg: rotateDeg,
        expiresAt: Date.now() + durationMs + 120,
      });
    };

    // Detect VC Ride / Stride VFX (0.75s blue magic circle)
    if (
      (nextCounts.myVcCardId && nextCounts.myVcCardId !== prev.myVcCardId) ||
      (nextCounts.myUnits.VC && nextCounts.myUnits.VC !== prev.myUnits.VC)
    ) {
      const nonce = Date.now();
      setRideVfxOwner((curr) => ({ ...curr, me: nonce }));
      const rideTimer = setTimeout(() => {
        rideVfxTimersRef.current.delete(rideTimer);
        setRideVfxOwner((curr) => (curr.me === nonce ? { ...curr, me: 0 } : curr));
      }, 760);
      rideVfxTimersRef.current.add(rideTimer);
    }
    if (
      (nextCounts.oppVcCardId && nextCounts.oppVcCardId !== prev.oppVcCardId) ||
      (nextCounts.oppUnits.VC && nextCounts.oppUnits.VC !== prev.oppUnits.VC)
    ) {
      const nonce = Date.now() + 1;
      setRideVfxOwner((curr) => ({ ...curr, opp: nonce }));
      const rideTimer = setTimeout(() => {
        rideVfxTimersRef.current.delete(rideTimer);
        setRideVfxOwner((curr) => (curr.opp === nonce ? { ...curr, opp: 0 } : curr));
      }, 760);
      rideVfxTimersRef.current.add(rideTimer);
    }

    // Detect RC Calls (non-swap) from ALL zones (Hand/Deck/Drop/Soul/Bind/Order) -> Fast 250ms zone-locked snap into RC slot
    const rcZones: UnitZone[] = [
      'RC_FRONT_LEFT',
      'RC_FRONT_RIGHT',
      'RC_BACK_LEFT',
      'RC_BACK_CENTER',
      'RC_BACK_RIGHT',
    ];
    const isColumnSwapped = (
      prevMap: Partial<Record<UnitZone, string | null>>,
      nextMap: Partial<Record<UnitZone, string | null>>,
      zone: UnitZone
    ) => {
      const partner: Partial<Record<UnitZone, UnitZone>> = {
        RC_FRONT_LEFT: 'RC_BACK_LEFT',
        RC_BACK_LEFT: 'RC_FRONT_LEFT',
        RC_FRONT_RIGHT: 'RC_BACK_RIGHT',
        RC_BACK_RIGHT: 'RC_FRONT_RIGHT',
      };
      const pZone = partner[zone];
      if (!pZone) return false;
      const incomingId = nextMap[zone];
      if (!incomingId) return false;
      return prevMap[pZone] === incomingId && nextMap[pZone] !== incomingId;
    };

    const newlySlidingKeys: string[] = [];
    const newlyLockedKeys: string[] = [];
    let hasMyNewRcCall = false;
    const nowCallTs = Date.now();
    const callFlightMs = 480;

    rcZones.forEach((zone) => {
      const nextUnit = me.rearguards[zone as keyof typeof me.rearguards];
      if (
        nextUnit &&
        nextCounts.myUnits[zone] !== prev.myUnits[zone] &&
        !isColumnSwapped(prev.myUnits, nextCounts.myUnits, zone)
      ) {
        hasMyNewRcCall = true;
        const fromSoul = nextUnit.instanceId.includes('soul') || nextCounts.mySoul < prev.mySoul;
        const fromBind = nextCounts.myBind < prev.myBind;
        const fromDrop = nextCounts.myDrop < prev.myDrop;
        const fromOrders = nextCounts.myOrders < prev.myOrders;
        const fromDeck = nextCounts.myDeck < prev.myDeck && nextCounts.myHand >= prev.myHand;
        const manualOrigin =
          pendingManualCallRef.current &&
          pendingManualCallRef.current.zone === zone &&
          nowCallTs - pendingManualCallRef.current.ts < 1800
            ? pendingManualCallRef.current
            : null;
        const fromHand = Boolean(manualOrigin) || nextCounts.myHand < prev.myHand;

        const targetEl = myRcRefs.current[zone] || myVcRef.current;
        if (targetEl) {
          newlyLockedKeys.push(`me:${zone}`);
          const sourceEl = fromSoul
            ? myVcRef.current
            : fromBind
              ? myBindRef.current || myVcRef.current
              : fromDrop
                ? myDropRef.current
                : fromOrders
                  ? myOrderRef.current || myVcRef.current
                  : fromDeck
                    ? myDeckRef.current
                    : fromHand
                      ? manualOrigin?.sourceEl || myHandDockRef.current
                      : myVcRef.current;
          const fallbackBox = fromHand ? manualOrigin?.sourceRect || getBox(myHandDockRef.current) : null;
          if (sourceEl || fallbackBox) {
            scheduleFlight(sourceEl, targetEl, nextUnit.card, false, callFlightMs, true, true, fallbackBox);
            newlySlidingKeys.push(`me:${zone}`);
          }
          if (manualOrigin) {
            pendingManualCallRef.current = null;
          }
        }
      }

      const oppUnit = opponent?.rearguards[zone as keyof typeof opponent.rearguards];
      if (
        oppUnit &&
        nextCounts.oppUnits[zone] !== prev.oppUnits[zone] &&
        !isColumnSwapped(prev.oppUnits, nextCounts.oppUnits, zone)
      ) {
        const oppFromSoul = oppUnit.instanceId.includes('soul') || nextCounts.oppSoul < prev.oppSoul;
        const oppFromBind = nextCounts.oppBind < prev.oppBind;
        const oppFromDrop = nextCounts.oppDrop < prev.oppDrop;
        const oppFromOrders = nextCounts.oppOrders < prev.oppOrders;
        const oppFromDeck = nextCounts.oppDeck < prev.oppDeck && nextCounts.oppHand >= prev.oppHand;
        const oppFromHand = nextCounts.oppHand < prev.oppHand;

        const targetEl = oppRcRefs.current[zone] || oppVcRef.current;
        if (targetEl) {
          newlyLockedKeys.push(`opp:${zone}`);
          const sourceEl = oppFromSoul
            ? oppVcRef.current
            : oppFromBind
              ? oppBindRef.current || oppVcRef.current
              : oppFromDrop
                ? oppDropRef.current
                : oppFromOrders
                  ? oppOrderRef.current || oppVcRef.current
                  : oppFromDeck
                    ? oppDeckRef.current
                    : oppFromHand
                      ? oppHandRowRef.current || oppVcRef.current
                      : oppVcRef.current;
          if (sourceEl) {
            scheduleFlight(sourceEl, targetEl, oppUnit.card, false, callFlightMs, true, true, null, 180);
            newlySlidingKeys.push(`opp:${zone}`);
          }
        }
      }
    });

    const newlySlidingSet = new Set(newlySlidingKeys);
    setSlidingRcSlots((curr) => {
      let changed = false;
      const updated = { ...curr };
      rcZones.forEach((zone) => {
        const myKey = `me:${zone}`;
        const oppKey = `opp:${zone}`;
        const myUnitNow = me.rearguards[zone as keyof typeof me.rearguards];
        const oppUnitNow = opponent?.rearguards[zone as keyof typeof opponent.rearguards];
        if (updated[myKey] && (!myUnitNow || (nextCounts.myUnits[zone] !== prev.myUnits[zone] && !newlySlidingSet.has(myKey)))) {
          delete updated[myKey];
          if (slidingSlotTimersRef.current[myKey]) {
            clearTimeout(slidingSlotTimersRef.current[myKey]);
            delete slidingSlotTimersRef.current[myKey];
          }
          changed = true;
        }
        if (updated[oppKey] && (!oppUnitNow || (nextCounts.oppUnits[zone] !== prev.oppUnits[zone] && !newlySlidingSet.has(oppKey)))) {
          delete updated[oppKey];
          if (slidingSlotTimersRef.current[oppKey]) {
            clearTimeout(slidingSlotTimersRef.current[oppKey]);
            delete slidingSlotTimersRef.current[oppKey];
          }
          changed = true;
        }
      });
      newlySlidingKeys.forEach((k) => {
        if (!updated[k]) {
          updated[k] = true;
          changed = true;
        }
      });
      return changed ? updated : curr;
    });

    if (newlySlidingKeys.length > 0) {
      newlySlidingKeys.forEach((k) => {
        if (slidingSlotTimersRef.current[k]) {
          clearTimeout(slidingSlotTimersRef.current[k]);
        }
        slidingSlotTimersRef.current[k] = setTimeout(() => {
          delete slidingSlotTimersRef.current[k];
          setSlidingRcSlots((curr) => {
            if (!curr[k]) return curr;
            const updated = { ...curr };
            delete updated[k];
            return updated;
          });
        }, Math.max(120, callFlightMs - 40));
      });
    }

    if (newlyLockedKeys.length > 0) {
      const lockNonce = Date.now();
      setLockedCallRcSlots((curr) => {
        const updated = { ...curr };
        newlyLockedKeys.forEach((k) => {
          updated[k] = lockNonce;
        });
        return updated;
      });
      newlyLockedKeys.forEach((k) => {
        if (lockedSlotTimersRef.current[k]) {
          clearTimeout(lockedSlotTimersRef.current[k]);
        }
        lockedSlotTimersRef.current[k] = setTimeout(() => {
          delete lockedSlotTimersRef.current[k];
          setLockedCallRcSlots((curr) => {
            if (!curr[k]) return curr;
            const updated = { ...curr };
            delete updated[k];
            return updated;
          });
        }, callFlightMs);
      });
    }

    // Fallback zone transitions to Hand when state updates outside applyGameAction visual events
    const nowEvents = roomState.recentVisualEvents || [];
    const nowDrawTs = Date.now();
    const hasFreshDrawForMe = nowEvents.some(
      (ev) => ev.kind === 'DRAW' && ev.playerId === myPlayerId && nowDrawTs - ev.createdAt < 1000
    );
    const hasFreshDrawForOpp = nowEvents.some(
      (ev) => ev.kind === 'DRAW' && ev.playerId === opponentId && nowDrawTs - ev.createdAt < 1000
    );

    const scheduleSmoothDamageZoneFlight = (
      sideKey: 'me' | 'opp',
      slotIdx: number,
      entry: { card: Card; isFaceUp: boolean } | undefined,
      delayMs: number
    ) => {
      if (!entry) return;
      const hiddenKey = `${sideKey}:${slotIdx}`;
      setHiddenDamageSlots((curr) => (curr[hiddenKey] ? curr : { ...curr, [hiddenKey]: true }));

      const durationMs = 780;
      const startTimer = setTimeout(() => {
        damageFlightTimersRef.current.delete(startTimer);
        const deckEl = sideKey === 'me' ? myDeckRef.current : oppDeckRef.current;
        const damageRootEl = sideKey === 'me' ? myDamageRef.current : oppDamageRef.current;
        const slotEl =
          (damageRootEl?.querySelector(`[data-damage-slot="${slotIdx}"]`) as HTMLElement | null) ||
          damageRootEl;

        const fromRect = deckEl?.getBoundingClientRect();
        const toRect = slotEl?.getBoundingClientRect();
        if (
          !fromRect ||
          !toRect ||
          (fromRect.width === 0 && fromRect.height === 0) ||
          (toRect.width === 0 && toRect.height === 0)
        ) {
          setHiddenDamageSlots((curr) => {
            if (!curr[hiddenKey]) return curr;
            const next = { ...curr };
            delete next[hiddenKey];
            return next;
          });
          return;
        }

        const isExactSlot = Boolean(slotEl && slotEl !== damageRootEl);
        const flightW = isExactSlot ? Math.max(36, toRect.height) : 48;
        const flightH = isExactSlot ? Math.max(58, toRect.width) : 68;
        const fromX = fromRect.left + fromRect.width / 2;
        const fromY = fromRect.top + fromRect.height / 2;
        const toX = toRect.left + toRect.width / 2;
        const toY = toRect.top + toRect.height / 2;
        const flightId = `fl-dmg-${sideKey}-${slotIdx}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;

        const newFlight: CardFlightItem = {
          id: flightId,
          card: entry.card,
          faceDown: !entry.isFaceUp,
          fromX,
          fromY,
          dx: toX - fromX,
          dy: toY - fromY,
          width: flightW,
          height: flightH,
          active: true,
          durationMs,
          keepOpaque: true,
          fromRotateDeg: sideKey === 'opp' ? 180 : 0,
          toRotateDeg: sideKey === 'opp' ? 90 : -90,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          expiresAt: Date.now() + durationMs + 180,
        };

        const nowFlightTs = Date.now();
        setFlightItems((curr) => [
          ...curr.filter((item) => !item.expiresAt || item.expiresAt > nowFlightTs).slice(-8),
          newFlight,
        ]);

        const revealSlotTimer = setTimeout(() => {
          damageFlightTimersRef.current.delete(revealSlotTimer);
          setHiddenDamageSlots((curr) => {
            if (!curr[hiddenKey]) return curr;
            const next = { ...curr };
            delete next[hiddenKey];
            return next;
          });
        }, durationMs - 60);
        damageFlightTimersRef.current.add(revealSlotTimer);

        const cleanFlightTimer = setTimeout(() => {
          flightTimersRef.current.delete(cleanFlightTimer);
          setFlightItems((curr) => curr.filter((it) => it.id !== flightId));
        }, durationMs + 80);
        flightTimersRef.current.add(cleanFlightTimer);
      }, delayMs);

      damageFlightTimersRef.current.add(startTimer);
    };

    const damageZoomWaitMs = 0;

    if (!hasFreshDrawForMe && nextCounts.myHand > prev.myHand && nextCounts.myHand - prev.myHand <= 5) {
      const topHandCard = me.hand[me.hand.length - 1];
      const sourceEl = nextCounts.myDrop < prev.myDrop ? myDropRef.current : myDeckRef.current;
      scheduleFlight(sourceEl, myHandDockRef.current, topHandCard, false, 780, true);
    }
    if (nextCounts.myDamage > prev.myDamage) {
      for (let dmgIdx = prev.myDamage; dmgIdx < nextCounts.myDamage; dmgIdx++) {
        scheduleSmoothDamageZoneFlight(
          'me',
          dmgIdx,
          me.damage[dmgIdx],
          damageZoomWaitMs + (dmgIdx - prev.myDamage) * 140
        );
      }
    }
    if (nextCounts.myDrop > prev.myDrop && nextCounts.myDrop - prev.myDrop <= 3 && !hasMyNewRcCall) {
      const topDrop = me.drop[me.drop.length - 1];
      const sourceEl = nextCounts.myHand < prev.myHand ? myHandDockRef.current : myVcRef.current;
      scheduleFlight(sourceEl, myDropRef.current, topDrop, false, 1000);
    }
    if (nextCounts.mySoul > prev.mySoul && nextCounts.mySoul - prev.mySoul <= 2) {
      const sourceEl = nextCounts.myDeck < prev.myDeck ? myDeckRef.current : myHandDockRef.current;
      scheduleFlight(sourceEl, myVcRef.current, undefined, true, 1000);
    }

    // Opponent transitions
    if (!hasFreshDrawForOpp && nextCounts.oppHand > prev.oppHand && nextCounts.oppHand - prev.oppHand <= 5) {
      scheduleFlight(oppDeckRef.current, oppHandRowRef.current, undefined, true, 780, true, false, null, 180);
    }
    if (nextCounts.oppDamage > prev.oppDamage) {
      for (let dmgIdx = prev.oppDamage; dmgIdx < nextCounts.oppDamage; dmgIdx++) {
        scheduleSmoothDamageZoneFlight(
          'opp',
          dmgIdx,
          opponent?.damage[dmgIdx],
          damageZoomWaitMs + (dmgIdx - prev.oppDamage) * 140
        );
      }
    }
    if (nextCounts.oppDrop > prev.oppDrop && nextCounts.oppDrop - prev.oppDrop <= 3) {
      const topOppDrop = opponent?.drop[opponent.drop.length - 1];
      scheduleFlight(oppVcRef.current, oppDropRef.current, topOppDrop, false, 1000, false, false, null, 180);
    }
    if (nextCounts.oppSoul > prev.oppSoul && nextCounts.oppSoul - prev.oppSoul <= 3) {
      const hasRecentScEvent = (roomState.recentVisualEvents || []).some(
        (ev) => ev.kind === 'SC_REVEAL' && ev.playerId === opponentId && Date.now() - ev.createdAt < 450
      );
      if (!hasRecentScEvent) {
        const topOppSoulCard = opponent?.soul[opponent.soul.length - 1];
        const fromDrop = nextCounts.oppDrop < prev.oppDrop;
        const sourceEl = fromDrop
          ? oppDropRef.current
          : nextCounts.oppDeck < prev.oppDeck
            ? oppDeckRef.current
            : oppHandRowRef.current;
        scheduleFlight(sourceEl, oppVcRef.current, topOppSoulCard, false, fromDrop ? 780 : 900, false, false, null, 180);
      }
    }

    if (spawned.length === 0) {
      return;
    }

    const spawnedIds = new Set(spawned.map((s) => s.id));
    const nowTs = Date.now();
    setFlightItems((curr) => [
      ...curr.filter((item) => !item.expiresAt || item.expiresAt > nowTs).slice(-6),
      ...spawned,
    ]);

    const maxDuration = Math.max(...spawned.map((s) => s.durationMs || 1000));
    const cleanupTimer = setTimeout(() => {
      flightTimersRef.current.delete(cleanupTimer);
      setFlightItems((curr) => curr.filter((item) => !spawnedIds.has(item.id)));
    }, maxDuration + 80);
    flightTimersRef.current.add(cleanupTimer);
  }, [
    me?.deck.length,
    me?.hand.length,
    me?.damage.length,
    me?.drop.length,
    me?.soul.length,
    me?.bindZone?.length,
    me?.orderZone?.length,
    me?.vanguard?.instanceId,
    me?.vanguard?.card.id,
    me?.rearguards.RC_FRONT_LEFT?.instanceId,
    me?.rearguards.RC_FRONT_RIGHT?.instanceId,
    me?.rearguards.RC_BACK_LEFT?.instanceId,
    me?.rearguards.RC_BACK_CENTER?.instanceId,
    me?.rearguards.RC_BACK_RIGHT?.instanceId,
    opponent?.deck.length,
    opponent?.hand.length,
    opponent?.damage.length,
    opponent?.drop.length,
    opponent?.soul.length,
    opponent?.bindZone?.length,
    opponent?.orderZone?.length,
    opponent?.vanguard?.instanceId,
    opponent?.vanguard?.card.id,
    opponent?.rearguards.RC_FRONT_LEFT?.instanceId,
    opponent?.rearguards.RC_FRONT_RIGHT?.instanceId,
    opponent?.rearguards.RC_BACK_LEFT?.instanceId,
    opponent?.rearguards.RC_BACK_CENTER?.instanceId,
    opponent?.rearguards.RC_BACK_RIGHT?.instanceId,
  ]);

  // Safety failsafe sweep: guarantees no flight overlay item can ever remain stuck after expiry
  useEffect(() => {
    if (flightItems.length === 0) return;
    const now = Date.now();
    const maxRemaining = Math.max(
      120,
      ...flightItems.map((item) => (item.expiresAt ? item.expiresAt - now : 1400))
    );
    const safetyTimer = setTimeout(() => {
      const cutoff = Date.now();
      setFlightItems((curr) => curr.filter((item) => item.expiresAt && item.expiresAt > cutoff));
    }, maxRemaining + 100);
    return () => clearTimeout(safetyTimer);
  }, [flightItems]);

  const showFieldToast = (msg: string) => {
    setFieldToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setFieldToast(null), 3800);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      Object.values(slidingSlotTimersRef.current).forEach((t) => clearTimeout(t));
      slidingSlotTimersRef.current = {};
      Object.values(lockedSlotTimersRef.current).forEach((t) => clearTimeout(t));
      lockedSlotTimersRef.current = {};
    };
  }, []);

  const toggleSound = () => {
    const next = soundFx.toggleMute();
    setIsMuted(next);
  };

  const toggleBgm = () => {
    const next = soundFx.toggleBgmMute();
    setIsBgmMuted(next);
  };

  // Helper to get unit from player
  const getUnit = (player: typeof me, zone: UnitZone): FieldUnit | null => {
    if (!player) return null;
    if (zone === 'VC') return player.vanguard;
    return player.rearguards[zone as keyof typeof player.rearguards] || null;
  };

  // Check if hand card can overDress on target unit
  const canOverDressOnUnit = (card: Card | undefined, targetUnit: FieldUnit | null): boolean => {
    if (!card || !card.canOverDress || !targetUnit) return false;
    // Expector (de-008): strictly only on a unit already in overDress state
    if (card.id === 'de-008' || card.name.includes('เอ็กซ์เปคเตอร์') || card.name.includes('Expector')) {
      return !!targetUnit.isOverDressed;
    }
    // Esperaridea (de-013): on Trickstar
    if (card.id === 'de-013' || card.name.includes('เอสเพรัลอีเดีย') || card.name.includes('Esperaridea')) {
      return targetUnit.card.name === 'ทริคสตาร์' || targetUnit.card.name === 'ทริกสตาร์' || targetUnit.card.name === 'Trickstar' || targetUnit.card.id === 'de-005';
    }
    // Valiente (de-007): on Trickstar OR G3 or lower unit in overDress
    if (card.id === 'de-007' || card.name.includes('วาริเอนเต้') || card.name.includes('Valiente')) {
      if (targetUnit.card.name === 'ทริคสตาร์' || targetUnit.card.name === 'ทริกสตาร์' || targetUnit.card.name === 'Trickstar' || targetUnit.card.id === 'de-005') return true;
      return !!(targetUnit.isOverDressed && targetUnit.card.grade <= 3);
    }
    // Vairina & Arcs: on Trickstar
    return targetUnit.card.name === 'ทริคสตาร์' || targetUnit.card.name === 'ทริกสตาร์' || targetUnit.card.name === 'Trickstar' || targetUnit.card.id === 'de-005' || (!!card.overDressTarget && targetUnit.card.name === card.overDressTarget);
  };

  const currentAttack = roomState.currentAttack;
  const isDefender = currentAttack && currentAttack.step === 'GUARD_STEP' && roomState.activePlayerId !== myPlayerId;
  const myActiveTrigger =
    roomState.activeTrigger?.recipientPlayerId === myPlayerId
      ? roomState.activeTrigger
      : null;
  const isBattleResolving = Boolean(
    currentAttack || pendingReveal || roomState.activeTrigger || hasBlockingBattlePrompt
  );

  // In Solo Test mode, silently auto-resolve if the dummy opponent ever gets an activeTrigger
  useEffect(() => {
    if (!isTestMode) return;
    if (!roomState.activeTrigger || roomState.activeTrigger.recipientPlayerId === myPlayerId) return;
    const timer = setTimeout(() => {
      onActionRef.current({ type: 'RESOLVE_TRIGGER_TARGET', powerZone: 'VC' });
    }, 120);
    return () => clearTimeout(timer);
  }, [isTestMode, roomState.activeTrigger, myPlayerId]);

  // Auto-collapse hand drawer when picking a field RC target so field circles stay unobstructed.
  // Hand drawer only auto-opens on player card draws (handled in freshDraws effect above).
  useEffect(() => {
    if (pendingFieldRcCall) {
      setIsHandCollapsed(true);
    }
  }, [pendingFieldRcCall]);

  // Lock playmat scale to a wide unzoomed logical width so outer decks never overlap RC circles,
  // and freeze layout geometry whenever the player pinch-zooms or check camera zoom runs.
  useLayoutEffect(() => {
    let rafId = 0;
    const computeFit = () => {
      if (isCheckZoomActiveRef.current) {
        return;
      }
      const vv = window.visualViewport;
      const isViewportPinchZoomed = Boolean(vv && Math.abs(vv.scale - 1) > 0.02);
      if (hasInitializedFitRef.current && isViewportPinchZoomed) {
        return;
      }

      const mainEl = arenaViewportRef.current;
      const contentEl = arenaContentMeasureRef.current;
      if (!mainEl || !contentEl) return;
      const styles = window.getComputedStyle(mainEl);
      const padTop = parseFloat(styles.paddingTop) || 0;
      const padLeft = parseFloat(styles.paddingLeft) || 0;
      const padRight = parseFloat(styles.paddingRight) || 0;
      const availW = Math.max(280, Math.floor(mainEl.clientWidth - padLeft - padRight));
      const isDesktopOrTablet = window.innerWidth >= 640;
      const collapsedHandH = isDesktopOrTablet ? 72 : 64;
      const handGapPx = isDesktopOrTablet ? 10 : 8;
      const nextClearance = Math.ceil(collapsedHandH + handGapPx);
      setHandClearancePx((prev) => (prev === nextClearance ? prev : nextClearance));

      const fixedAvailH = mainEl.clientHeight - padTop - nextClearance;
      const sectionPadding = isDesktopOrTablet ? 14 : 6;
      const naturalH = contentEl.offsetHeight + sectionPadding;
      if (fixedAvailH <= 140 || naturalH <= 140) return;

      if (hasInitializedFitRef.current) {
        const lastIn = lastFitInputRef.current;
        if (
          Math.abs(availW - lastIn.availW) < 18 &&
          Math.abs(fixedAvailH - lastIn.fixedAvailH) < 40 &&
          Math.abs(naturalH - lastIn.naturalH) < 16
        ) {
          return;
        }
      }
      lastFitInputRef.current = { availW, fixedAvailH, naturalH };

      const minLogicalWidth = getArenaMinLogicalWidth(window.innerWidth);
      const maxScaleDesktop =
        window.innerWidth >= 1080 ? Math.min(1.32, window.innerWidth / 1060) : 1;
      const widthFitScale = availW / minLogicalWidth;
      const heightFitScale = fixedAvailH / naturalH;
      const fixedRatio = Math.max(
        0.24,
        Math.min(maxScaleDesktop, widthFitScale, heightFitScale)
      );
      const nextScale = Math.floor(fixedRatio * 200) / 200;

      const nextLogicalWidth = Math.max(minLogicalWidth, Math.round(availW / nextScale));
      const nextSectionWidth = Math.min(availW, Math.round(nextLogicalWidth * nextScale));
      hasInitializedFitRef.current = true;

      setArenaLayoutFit((prev) =>
        Math.abs(prev.scale - nextScale) < 0.005 &&
        Math.abs(prev.wideScale - nextScale) < 0.005 &&
        Math.abs(prev.logicalWidth - nextLogicalWidth) < 4 &&
        Math.abs(prev.sectionWidth - nextSectionWidth) < 4 &&
        Math.abs(prev.naturalHeight - naturalH) < 4
          ? prev
          : {
              scale: nextScale,
              wideScale: nextScale,
              logicalWidth: nextLogicalWidth,
              sectionWidth: nextSectionWidth,
              naturalHeight: naturalH,
            }
      );
    };

    const scheduleFit = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(computeFit);
    };

    computeFit();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleFit) : null;
    if (ro && arenaViewportRef.current) {
      ro.observe(arenaViewportRef.current);
    }
    window.addEventListener('resize', scheduleFit);
    window.visualViewport?.addEventListener('resize', scheduleFit);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', scheduleFit);
      window.visualViewport?.removeEventListener('resize', scheduleFit);
    };
  }, [roomState.status]);

  useEffect(() => {
    if (!isMyTurn || currentPhase !== 'BATTLE' || !selectedAttackerZone) {
      setHoveredOppZone(null);
    }
  }, [isMyTurn, currentPhase, selectedAttackerZone]);

  // Compute stabilized SVG coordinates for the Attack Targeting Arrow (suppressed during Drive/Damage Check zoom and my Trigger selection to prevent flicker)
  useLayoutEffect(() => {
    if (checkCameraZoomSide || isZoomEngaged || myActiveTrigger) {
      setAttackArrowCoords((prev) => (prev ? null : prev));
      return;
    }

    const resolveEndpoints = () => {
      let fromEl: HTMLElement | null = null;
      let toEl: HTMLElement | null = null;
      let isPreview = false;

      if (currentAttack) {
        const atkByMe = isMyTurn;
        fromEl = atkByMe
          ? currentAttack.attackerZone === 'VC'
            ? myVcRef.current
            : myRcRefs.current[currentAttack.attackerZone] || null
          : currentAttack.attackerZone === 'VC'
            ? oppVcRef.current
            : oppRcRefs.current[currentAttack.attackerZone] || null;
        toEl = atkByMe
          ? currentAttack.targetZone === 'VC'
            ? oppVcRef.current
            : oppRcRefs.current[currentAttack.targetZone] || null
          : currentAttack.targetZone === 'VC'
            ? myVcRef.current
            : myRcRefs.current[currentAttack.targetZone] || null;
      } else if (isMyTurn && currentPhase === 'BATTLE' && selectedAttackerZone) {
        isPreview = true;
        const targetZone: UnitZone = hoveredOppZone || 'VC';
        fromEl =
          selectedAttackerZone === 'VC'
            ? myVcRef.current
            : myRcRefs.current[selectedAttackerZone] || null;
        toEl =
          targetZone === 'VC'
            ? oppVcRef.current
            : oppRcRefs.current[targetZone] || null;
      }
      return { fromEl, toEl, isPreview };
    };

    const computeCoords = () => {
      const container = arenaBoardRef.current;
      if (!container) {
        setAttackArrowCoords((prev) => (prev ? null : prev));
        return;
      }
      const { fromEl, toEl, isPreview } = resolveEndpoints();
      if (!fromEl || !toEl) {
        setAttackArrowCoords((prev) => (prev ? null : prev));
        return;
      }

      const cRect = container.getBoundingClientRect();
      const fRect = fromEl.getBoundingClientRect();
      const tRect = toEl.getBoundingClientRect();
      if (cRect.width === 0 || cRect.height === 0 || fRect.width === 0 || tRect.width === 0) {
        setAttackArrowCoords((prev) => (prev ? null : prev));
        return;
      }

      // Compensate for ancestor CSS transform scale (e.g. scale(1.22) zoom during pendingReveal)
      const scaleX = container.offsetWidth > 0 ? cRect.width / container.offsetWidth : 1;
      const scaleY = container.offsetHeight > 0 ? cRect.height / container.offsetHeight : 1;

      const nextCoords = {
        x1: Math.round(((fRect.left - cRect.left + fRect.width / 2) / scaleX) * 10) / 10,
        y1: Math.round(((fRect.top - cRect.top + fRect.height / 2) / scaleY) * 10) / 10,
        x2: Math.round(((tRect.left - cRect.left + tRect.width / 2) / scaleX) * 10) / 10,
        y2: Math.round(((tRect.top - cRect.top + tRect.height / 2) / scaleY) * 10) / 10,
        isPreview,
      };

      setAttackArrowCoords((prev) => {
        if (
          prev &&
          prev.isPreview === nextCoords.isPreview &&
          Math.abs(prev.x1 - nextCoords.x1) < 0.5 &&
          Math.abs(prev.y1 - nextCoords.y1) < 0.5 &&
          Math.abs(prev.x2 - nextCoords.x2) < 0.5 &&
          Math.abs(prev.y2 - nextCoords.y2) < 0.5
        ) {
          return prev;
        }
        return nextCoords;
      });
    };

    let rafId = 0;
    const scheduleCompute = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(computeCoords);
    };

    computeCoords();
    rafId = requestAnimationFrame(computeCoords);

    const { fromEl, toEl } = resolveEndpoints();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleCompute) : null;
    if (observer) {
      if (arenaBoardRef.current) observer.observe(arenaBoardRef.current);
      if (fromEl) observer.observe(fromEl);
      if (toEl && toEl !== fromEl) observer.observe(toEl);
    }

    window.addEventListener('resize', scheduleCompute);
    const zoomSettleTimer = setTimeout(scheduleCompute, 315);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(zoomSettleTimer);
      observer?.disconnect();
      window.removeEventListener('resize', scheduleCompute);
    };
  }, [
    currentAttack?.attackerZone,
    currentAttack?.targetZone,
    currentAttack?.step,
    currentAttack?.guardedAmount,
    currentAttack?.totalAttackerPower,
    currentAttack?.totalDefenderPower,
    isMyTurn,
    currentPhase,
    selectedAttackerZone,
    selectedBoosterZone,
    hoveredOppZone,
    myPlayerId,
    roomState.phase,
    roomState.currentTurn,
    myActiveTrigger,
    arenaLayoutFit.scale,
    arenaLayoutFit.logicalWidth,
    revealZoomSide,
    checkCameraZoomSide,
    isZoomEngaged,
  ]);

  // Compute SVG coordinates for Lianorn Vivace green boost-transfer arrows (all RGs -> Vivace VC)
  useLayoutEffect(() => {
    if (
      !vivaceChoreo ||
      (vivaceChoreo.phase !== 'ARROWS_ACTIVE' && vivaceChoreo.phase !== 'FADING') ||
      checkCameraZoomSide ||
      isZoomEngaged ||
      myActiveTrigger
    ) {
      setVivaceBoostArrows((prev) => (prev.length > 0 ? [] : prev));
      return;
    }

    const computeVivaceArrows = () => {
      const container = arenaBoardRef.current;
      const vcEl = vivaceChoreo.attackerSide === 'ME' ? myVcRef.current : oppVcRef.current;
      if (!container || !vcEl) {
        setVivaceBoostArrows((prev) => (prev.length > 0 ? [] : prev));
        return;
      }
      const cRect = container.getBoundingClientRect();
      const tRect = vcEl.getBoundingClientRect();
      if (cRect.width === 0 || cRect.height === 0 || tRect.width === 0) {
        setVivaceBoostArrows((prev) => (prev.length > 0 ? [] : prev));
        return;
      }
      const scaleX = container.offsetWidth > 0 ? cRect.width / container.offsetWidth : 1;
      const scaleY = container.offsetHeight > 0 ? cRect.height / container.offsetHeight : 1;
      const x2 = Math.round(((tRect.left - cRect.left + tRect.width / 2) / scaleX) * 10) / 10;
      const y2 = Math.round(((tRect.top - cRect.top + tRect.height / 2) / scaleY) * 10) / 10;

      const nextList: Array<{ zone: UnitZone; x1: number; y1: number; x2: number; y2: number }> = [];
      vivaceChoreo.boostZones.forEach((zone) => {
        const fromEl =
          vivaceChoreo.attackerSide === 'ME'
            ? myRcRefs.current[zone] || null
            : oppRcRefs.current[zone] || null;
        if (!fromEl) return;
        const fRect = fromEl.getBoundingClientRect();
        if (fRect.width === 0 || fRect.height === 0) return;
        nextList.push({
          zone,
          x1: Math.round(((fRect.left - cRect.left + fRect.width / 2) / scaleX) * 10) / 10,
          y1: Math.round(((fRect.top - cRect.top + fRect.height / 2) / scaleY) * 10) / 10,
          x2,
          y2,
        });
      });

      setVivaceBoostArrows(nextList);
    };

    let rafId = 0;
    const scheduleVivaceCompute = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(computeVivaceArrows);
    };

    computeVivaceArrows();
    rafId = requestAnimationFrame(computeVivaceArrows);

    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleVivaceCompute) : null;
    if (observer && arenaBoardRef.current) {
      observer.observe(arenaBoardRef.current);
    }
    window.addEventListener('resize', scheduleVivaceCompute);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', scheduleVivaceCompute);
    };
  }, [
    vivaceChoreo?.attackKey,
    vivaceChoreo?.phase,
    vivaceChoreo?.attackerSide,
    arenaLayoutFit.scale,
    arenaLayoutFit.logicalWidth,
    checkCameraZoomSide,
    isZoomEngaged,
    myActiveTrigger,
  ]);

  // Interceptable rear-guards (Front Row G2, Manhattan Cafe on any RC with Tachyon VG, or Cyber Eternity Dragon at GB2+ with Cyber Crest)
  const getInterceptableUnits = (): { zone: UnitZone; unit: FieldUnit; shield: number }[] => {
    if (!me || me.cannotInterceptThisTurn) return [];
    const vgHasTachyon = me.vanguard && (me.vanguard.card.name.includes('ทาคิออน') || me.vanguard.card.name.toLowerCase().includes('tachyon'));
    const hasCyberCrest = hasCyberEndCrest(me);
    const gbCount = getGenerationBreakCount(me);
    const faceDownDmgCount = me.damage.filter((d) => !d.isFaceUp).length;
    const list: { zone: UnitZone; unit: FieldUnit; shield: number }[] = [];

    // Front-row G2, Manhattan Cafe, Preservation Angel, Kitschpeak Griffon, or Cyber Eternity Dragon
    (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).forEach((z) => {
      const u = me.rearguards[z as keyof typeof me.rearguards];
      if (u) {
        const isCafe = (u.card.id === 'manhattan-cafe' || u.card.name.includes('แมนฮัตตัน คาเฟ่')) && vgHasTachyon;
        const isPreservation = u.card.id.startsWith('keter-preservation-angel') || u.card.name === 'พรีเซอเวชั่น•แองเจิล';
        const isKitschpeak = u.card.id.startsWith('ds-kitschpeak-griffon') || u.card.name.includes('คิทช์พีค•กริฟฟอน');
        const isCyberEternity =
          (u.card.id.startsWith('bg-cyber-eternity') || u.card.name.includes('เอเทอร์นิตี้')) &&
          hasCyberCrest &&
          gbCount >= 2;
        if (isCafe) {
          list.push({ zone: z, unit: u, shield: 10000 });
        } else if (isPreservation) {
          list.push({ zone: z, unit: u, shield: 5000 + (hasRitual(me, 3) ? 5000 : 0) });
        } else if (isKitschpeak) {
          list.push({ zone: z, unit: u, shield: 5000 + (hasCriticalInBindZone(me) ? 5000 : 0) });
        } else if (isCyberEternity) {
          list.push({ zone: z, unit: u, shield: 5000 + (faceDownDmgCount >= 2 ? 5000 : 0) });
        } else if (u.card.grade === 2) {
          list.push({ zone: z, unit: u, shield: 5000 });
        }
      }
    });

    // Back-row Manhattan Cafe or Cyber Eternity Dragon
    (['RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).forEach((z) => {
      const u = me.rearguards[z as keyof typeof me.rearguards];
      if (u) {
        const isCafe = (u.card.id === 'manhattan-cafe' || u.card.name.includes('แมนฮัตตัน คาเฟ่')) && vgHasTachyon;
        const isCyberEternity =
          (u.card.id.startsWith('bg-cyber-eternity') || u.card.name.includes('เอเทอร์นิตี้')) &&
          hasCyberCrest &&
          gbCount >= 2;
        if (isCafe) {
          list.push({ zone: z, unit: u, shield: 10000 });
        } else if (isCyberEternity) {
          list.push({ zone: z, unit: u, shield: 5000 + (faceDownDmgCount >= 2 ? 5000 : 0) });
        }
      }
    });

    return list;
  };

  // Check if a selected hand card can validly ride onto current VC during Ride Phase
  const canHandCardRideOnVg = (card: Card | undefined): boolean => {
    if (!me || !card) return false;
    // Enforce: Hand riding is locked until all face-down cards in Ride Deck have been ridden
    if (me.rideDeck.some((c) => !c.isFaceUp)) return false;
    // Standard Vanguard rule: Grade 0-2 cards cannot be ridden from hand onto VC (Ride Deck / effects only)
    if (card.grade <= 2) return false;
    if (isWrathValstrax(card) && !me.hasRiddenWrathValstrax) return false;
    if (hasCyberEndCrest(me) && card.grade >= 3 && !isCyberDragonName(card)) return false;
    if (hasLuardCrest(me) && card.grade >= 3 && !isLuardName(card)) return false;

    const isDressUpAgnes = Boolean(
      card.id.startsWith('dressup-agnes') ||
        card.name.includes('Experiment') ||
        card.name.includes('อณุภาคเร็วเหนือแสง')
    );
    if (isDressUpAgnes) {
      return Boolean(
        me.vanguard &&
          (me.vanguard.card.id.startsWith('agnes-tachyon') ||
            me.vanguard.card.name.includes('สาวม้าเร็วเหนือแสง แอคเนส ทาคิออน'))
      );
    }

    if (isBicoMasquesCard(card)) {
      return Boolean(
        me.vanguard && me.vanguard.card.grade === 3 && isAstroeaName(me.vanguard.card)
      );
    }

    if (isLianornMasquesCard(card)) {
      return Boolean(
        me.vanguard && me.vanguard.card.grade === 3 && isLianornName(me.vanguard.card)
      );
    }

    const vgGrade = me.vanguard?.card.grade ?? 0;
    const isNormalNextGrade = card.grade === vgGrade + 1;
    const isPersonaRide = Boolean(
      me.vanguard && me.vanguard.card.grade >= 3 && card.name === me.vanguard.card.name
    );
    const isLianornVivaceRide = Boolean(
      isLianornVivaceCard(card) &&
        me.vanguard &&
        (isLianornName(me.vanguard.card) || Boolean(me.vanguard.isUnisonDressed))
    );
    const isUnlockedWrathG3Ride =
      isWrathValstrax(card) && Boolean(me.hasRiddenWrathValstrax) && vgGrade >= 3;

    return (
      isNormalNextGrade ||
      isPersonaRide ||
      isLianornVivaceRide ||
      isUnlockedWrathG3Ride
    );
  };

  // Handle unit circle clicks on MY field
  const handleMyUnitCircleClick = (zone: UnitZone) => {
    if (isUiInputLocked) return;
    const unit = getUnit(me, zone);
    const vgGrade = me.vanguard?.card.grade ?? 0;

    // -2. Pending On-Field RC Placement, Marker, Buff, Stand, or Retire Selection from Skill Modal
    if (pendingFieldRcCall) {
      if (pendingFieldRcCall.targetSide === 'OPPONENT') {
        showFieldToast('โปรดแตะเลือกช่องบนสนามของคู่ต่อสู้');
        return;
      }
      if (zone === 'VC' && !pendingFieldRcCall.allowVc) {
        showFieldToast(
          pendingFieldRcCall.highlightVariant === 'RETIRE'
            ? 'โปรดแตะเลือกช่อง Rear-guard Circle (RC) ที่ต้องการรีไทร์'
            : pendingFieldRcCall.highlightVariant === 'MARKER'
              ? 'โปรดแตะเลือกช่อง Rear-guard Circle (RC) เพื่อวางมาร์คเกอร์'
              : pendingFieldRcCall.highlightVariant === 'STAND'
                ? 'โปรดแตะเลือกช่อง Rear-guard Circle (RC) ที่ต้องการ Stand'
                : pendingFieldRcCall.highlightVariant === 'BUFF'
                  ? 'โปรดแตะเลือกช่อง Rear-guard Circle (RC) ที่ต้องการเพิ่มพลัง'
                  : 'โปรดแตะเลือกช่อง Rear-guard Circle (RC) ที่ต้องการคอลลงสนาม'
        );
        return;
      }
      if (pendingFieldRcCall.allowedZones && !pendingFieldRcCall.allowedZones.includes(zone)) {
        showFieldToast('ช่องนี้ไม่สามารถเลือกได้ตามเงื่อนไขของสกิล');
        return;
      }
      if (pendingFieldRcCall.excludedZones?.includes(zone)) {
        showFieldToast('เลือกช่องนี้ไปแล้ว โปรดแตะเลือกช่องอื่น');
        return;
      }
      if (pendingFieldRcCall.requireOccupied && !unit) {
        showFieldToast('ช่องนี้ว่างอยู่ โปรดแตะเลือกช่องที่มียูนิตอยู่');
        return;
      }
      const activeRcCall = pendingFieldRcCall;
      setPendingFieldRcCall(null);
      soundFx.playCardPlace();
      activeRcCall.onSelectZone(zone);
      return;
    }

    // -1. Pending Floating Trigger Target Selection directly on the live field
    if (roomState.activeTrigger && roomState.activeTrigger.recipientPlayerId === myPlayerId) {
      if (!unit) {
        showFieldToast('โปรดแตะเลือกยูนิตที่มีอยู่บนสนาม (VC หรือ RC)');
        return;
      }
      const trig = roomState.activeTrigger;
      soundFx.playCardPlace();
      if (trig.triggerType === 'CRITICAL') {
        if (triggerStep === 'POWER') {
          setTriggerPowerZone(zone);
        } else {
          setTriggerCritZone(zone);
        }
      } else if (trig.triggerType === 'OVER') {
        const isValnout = trig.triggerCard.id === 'ot-valnout' || trig.triggerCard.name.includes('วอลเนาท์');
        const isIdosfaro = trig.triggerCard.id === 'ot-idosfaro' || trig.triggerCard.name.includes('อิดอสฟาโร');
        const isBlessfavorDrive = !trig.isDamageCheck && isBlessfavorOt(trig.triggerCard);
        if (isBlessfavorDrive) {
          if (triggerStep === 'POWER') {
            setTriggerPowerZone(zone);
          } else {
            setTriggerBlessfavorCritZone(zone);
          }
        } else if (triggerFieldTargetMode === 'SECONDARY') {
          if (isValnout && zone !== 'VC' && !unit.isRested) {
            setTriggerValnoutZone(zone);
          } else if (isIdosfaro) {
            setTriggerIdosfaroCritZone(zone);
          } else {
            setTriggerPowerZone(zone);
          }
        } else {
          setTriggerPowerZone(zone);
        }
      } else if (trig.triggerType !== 'FRONT') {
        setTriggerPowerZone(zone);
      }
      return;
    }

    // 0. In GUARD step: If defending, clicking on an interceptable unit intercepts immediately!
    if (isDefender) {
      const interceptable = getInterceptableUnits().find((item) => item.zone === zone);
      if (interceptable) {
        soundFx.playGuard();
        onAction({ type: 'INTERCEPT', zone });
        return;
      }
    }

    // 1. In RIDE phase: Handle Riding from Hand
    if (selectedHandIndex !== null && currentPhase === 'RIDE' && isMyTurn && !me.hasRiddenThisTurn) {
      if (zone === 'VC') {
        const card = me.hand[selectedHandIndex];
        if (!card) {
          setSelectedHandIndex(null);
          return;
        }
        if (me.rideDeck.some((c) => !c.isFaceUp)) {
          showFieldToast('❌ ต้องไรด์การ์ดจาก Ride Deck ให้ครบทุกใบก่อน จึงจะสามารถไรด์จากบนมือได้');
          return;
        }
        if (card.grade <= 2) {
          showFieldToast(`❌ การ์ดเกรด ${card.grade} ไม่สามารถไรด์จากบนมือได้ (ต้องไรด์จาก Ride Deck เท่านั้น)`);
          return;
        }
        if (isWrathValstrax(card) && !me.hasRiddenWrathValstrax) {
          showFieldToast('❌ การ์ดใบนี้ไม่สามารถไรด์แบบปกติได้ จนกว่าจะถูกไรด์ด้วย Divine Skill!');
          return;
        }
        if (canHandCardRideOnVg(card)) {
          soundFx.playRide();
          onAction({ type: 'RIDE_FROM_HAND', handIndex: selectedHandIndex });
          setSelectedHandIndex(null);
          return;
        } else {
          return;
        }
      }
    }

    // 2. In MAIN phase: Handle Calling Rear-guards
    if (selectedHandIndex !== null && currentPhase === 'MAIN' && isMyTurn) {
      if (zone !== 'VC') {
        const card = me.hand[selectedHandIndex];
        if (!card) {
          setSelectedHandIndex(null);
          return;
        }
        // If Expector is targeted on a non-overDressed unit
        if ((card.id === 'de-008' || card.name.includes('เอ็กซ์เปคเตอร์') || card.name.includes('Expector')) && unit && !unit.isOverDressed) {
          showFieldToast('❌ "เวลรีนา•เอ็กซ์เปคเตอร์" สามารถ <overDress> ทับยูนิตที่อยู่ในสถานะ <overDress> เท่านั้น');
          return;
        }

        // Enforce: Rear-guard normal call grade cannot exceed Vanguard's grade (unless overDress)!
        const isOverDress = canOverDressOnUnit(card, unit);
        if (!isOverDress && card.grade > vgGrade) {
          showFieldToast(`❌ ไม่สามารถคอล ${card.name} (G${card.grade}) ได้เนื่องจากเกรดสูงกว่าแวนการ์ด (G${vgGrade})`);
          return;
        }

        // 1-second hand-call cooldown in normal matches & VS Bot (disabled in Test Mode)
        if (!isTestMode) {
          const now = Date.now();
          const elapsed = now - lastHandCallAtRef.current;
          if (elapsed < 1000) {
            const remainSec = ((1000 - elapsed) / 1000).toFixed(1);
            showFieldToast(`⏳ คูลดาวน์คอลการ์ดจากมือ (${remainSec} วิ)`);
            return;
          }
          lastHandCallAtRef.current = now;
          setIsHandCallCooldown(true);
          if (handCallCooldownTimerRef.current) clearTimeout(handCallCooldownTimerRef.current);
          handCallCooldownTimerRef.current = setTimeout(() => {
            setIsHandCallCooldown(false);
          }, 1000);
        }

        const originEl = handCardRefs.current[selectedHandIndex] || myHandDockRef.current;
        const originRectRaw = originEl?.getBoundingClientRect();
        pendingManualCallRef.current = {
          zone,
          cardId: card.id,
          sourceEl: originEl,
          sourceRect:
            originRectRaw && (originRectRaw.width > 0 || originRectRaw.height > 0)
              ? {
                  x: originRectRaw.left + originRectRaw.width / 2,
                  y: originRectRaw.top + originRectRaw.height / 2,
                  width: originRectRaw.width,
                  height: originRectRaw.height,
                }
              : null,
          ts: Date.now(),
        };

        if (isOverDress) {
          soundFx.playCardPlace();
          onAction({ type: 'OVERDRESS_CALL', handIndex: selectedHandIndex, targetZone: zone });
          setSelectedHandIndex(null);
          setSelectedSwapZone(null);
          return;
        }

        soundFx.playCardPlace();
        onAction({ type: 'CALL_REARGUARD', handIndex: selectedHandIndex, targetZone: zone });
        setSelectedHandIndex(null);
        setSelectedSwapZone(null);
        return;
      }
    }

    // 2.5 In MAIN phase with no hand card selected: Handle Column Swapping ONLY when swap mode was explicitly started
    if (selectedHandIndex === null && currentPhase === 'MAIN' && isMyTurn && zone !== 'VC') {
      if (selectedSwapZone) {
        if (selectedSwapZone === zone) {
          setSelectedSwapZone(null);
          return;
        }

        const isLeftSwap = (selectedSwapZone === 'RC_FRONT_LEFT' && zone === 'RC_BACK_LEFT') || (selectedSwapZone === 'RC_BACK_LEFT' && zone === 'RC_FRONT_LEFT');
        const isRightSwap = (selectedSwapZone === 'RC_FRONT_RIGHT' && zone === 'RC_BACK_RIGHT') || (selectedSwapZone === 'RC_BACK_RIGHT' && zone === 'RC_FRONT_RIGHT');

        if (isLeftSwap || isRightSwap) {
          soundFx.playCardPlace();
          onAction({ type: 'MOVE_REARGUARD', fromZone: selectedSwapZone, toZone: zone });
          setSelectedSwapZone(null);
          return;
        } else {
          showFieldToast('❌ สลับได้เฉพาะแถวแนวตั้งเดียวกันเท่านั้น (หน้าซ้าย ↔ หลังซ้าย หรือ หน้าขวา ↔ หลังขวา)');
          setSelectedSwapZone(null);
          return;
        }
      } else {
        // In MAIN phase: 1-tap toggles compact name + quick actions + ดู 3D bar (without skill text)
        if (unit) {
          setPreviewItem((prev) =>
            prev && prev.unit?.instanceId === unit.instanceId ? null : { card: unit.card, unit, zone }
          );
        } else {
          setPreviewItem(null);
        }
        return;
      }
    }

    // 3. In BATTLE phase: Handle selecting Attacker & Booster (no floating preview bar in Battle)
    if (currentPhase === 'BATTLE' && isMyTurn) {
      if (!unit || unit.isRested) {
        return;
      }

      // Front row: Select / toggle attacker without blocking board with preview bar
      if (zone === 'VC' || zone === 'RC_FRONT_LEFT' || zone === 'RC_FRONT_RIGHT') {
        if (selectedAttackerZone === zone) {
          setSelectedAttackerZone(null);
          setSelectedBoosterZone(null);
        } else {
          soundFx.playCardPlace();
          setSelectedAttackerZone(zone);
          // User MUST manually click booster; no auto-boost!
          setSelectedBoosterZone(null);
        }
        return;
      }

      // Back row: Booster selection with column & boost capability rules
      if (zone.includes('BACK')) {
        if (!selectedAttackerZone) {
          return;
        }

        // Rule 1: Boost capability check (Grade 0/1 or special Boost skill e.g. Glitter Tachyon / Cyber Eternity)
        if (!canUnitBoost(unit, me.vanguard, me)) {
          return;
        }

        // Rule 2: Column restriction!
        const requiredBoosterZone = 
          selectedAttackerZone === 'VC' ? 'RC_BACK_CENTER' :
          selectedAttackerZone === 'RC_FRONT_LEFT' ? 'RC_BACK_LEFT' :
          selectedAttackerZone === 'RC_FRONT_RIGHT' ? 'RC_BACK_RIGHT' : null;

        if (zone !== requiredBoosterZone) {
          return;
        }

        // Toggle boost
        soundFx.playCardPlace();
        setSelectedBoosterZone(selectedBoosterZone === zone ? null : zone);
        return;
      }
    }

    // Toggle compact preview bar during MAIN phase (Name + quick actions + ดู 3D, no skill text)
    if (currentPhase === 'MAIN') {
      if (unit) {
        setPreviewItem((prev) =>
          prev && prev.unit?.instanceId === unit.instanceId ? null : { card: unit.card, unit, zone }
        );
      } else {
        setPreviewItem(null);
      }
    }
  };

  // Handle opponent unit clicks (for declaring attack target or on-field skill target!)
  const handleOpponentUnitClick = (zone: UnitZone) => {
    if (isUiInputLocked) return;
    const oppUnit = getUnit(opponent, zone);

    if (pendingFieldRcCall?.targetSide === 'OPPONENT') {
      if (zone === 'VC' && !pendingFieldRcCall.allowVc) {
        showFieldToast('โปรดแตะเลือกช่อง Rear-guard Circle (RC) ของคู่ต่อสู้');
        return;
      }
      if (pendingFieldRcCall.allowedZones && !pendingFieldRcCall.allowedZones.includes(zone)) {
        showFieldToast('ช่องนี้ไม่สามารถเลือกได้ (หรือป้องกันการถูกเลือก)');
        return;
      }
      if (pendingFieldRcCall.excludedZones?.includes(zone)) {
        showFieldToast('เลือกช่องนี้ไปแล้ว โปรดแตะเลือกช่องอื่น');
        return;
      }
      if (pendingFieldRcCall.requireOccupied && !oppUnit) {
        showFieldToast('ช่องนี้ว่างอยู่ โปรดแตะเลือกช่องของคู่ต่อสู้ที่มียูนิตอยู่');
        return;
      }
      const activeRcCall = pendingFieldRcCall;
      setPendingFieldRcCall(null);
      soundFx.playCardPlace();
      activeRcCall.onSelectZone(zone);
      return;
    }

    if (!oppUnit) return;

    if (currentPhase === 'BATTLE' && isMyTurn && selectedAttackerZone) {
      const selectedAtkUnit = getUnit(me, selectedAttackerZone);
      if (!canAttackerTargetZone(selectedAtkUnit, zone)) {
        showFieldToast('ยูนิตนี้ไม่สามารถโจมตีเป้าหมายนี้ได้');
        return;
      }
      if (roomState.currentTurn === 1 && roomState.firstPlayerId === myPlayerId) {
        showFieldToast('ผู้เล่นที่เริ่มก่อนไม่สามารถโจมตีได้ในเทิร์นแรก! โปรดกดปุ่ม "จบเทิร์น (End Turn)"');
        setSelectedAttackerZone(null);
        setSelectedBoosterZone(null);
        return;
      }

      // Check G3 Nirvana AUTO skill (NOT G4 Maha Nirvana):
      const isG3NirvanaAttacking = selectedAttackerZone === 'VC' &&
        me.vanguard &&
        !me.vanguard.card.name.includes('มหาเนอร์วานา') &&
        (me.vanguard.card.name.includes('เนอร์วานา') || me.vanguard.card.name.includes('Nirvana')) &&
        me.damage.some((d) => d.isFaceUp);

      if (isG3NirvanaAttacking) {
        setNirvanaAttackPrompt({ targetZone: zone, boosterZone: selectedBoosterZone || undefined });
        return;
      }

      // Check Expector AUTO skill: [AUTO][RC]: When attacks opp G3+ VG in overDress, [CB1] -> +15,000 Power / +1 Crit
      const attackerUnit = getUnit(me, selectedAttackerZone);
      const isExpectorAttacking = attackerUnit &&
        attackerUnit.isOverDressed &&
        (attackerUnit.card.id === 'de-008' || attackerUnit.card.name.includes('เอ็กซ์เปคเตอร์') || attackerUnit.card.name.includes('Expector')) &&
        zone === 'VC' &&
        (opponent.vanguard?.card.grade ?? 0) >= 3 &&
        me.damage.some((d) => d.isFaceUp);

      if (isExpectorAttacking) {
        setExpectorAttackPrompt({ targetZone: zone, boosterZone: selectedBoosterZone || undefined });
        return;
      }

      soundFx.playAttack();
      onAction({
        type: 'START_ATTACK',
        attackerZone: selectedAttackerZone,
        targetZone: zone,
        boostZone: selectedBoosterZone || undefined,
      });
      setSelectedAttackerZone(null);
      setSelectedBoosterZone(null);
      return;
    }

    if (currentPhase === 'MAIN') {
      setPreviewItem((prev) =>
        prev && prev.unit?.instanceId === oppUnit.instanceId
          ? null
          : { card: oppUnit.card, unit: oppUnit, zone, isOpponent: true }
      );
    }
  };

  const currentGrade = me.vanguard?.card.grade ?? 0;
  const nextRideCard = me.rideDeck.find((c) => !c.isFaceUp && c.grade === currentGrade + 1);
  const nextRideCardIdx = me.rideDeck.findIndex((c) => !c.isFaceUp && c.grade === currentGrade + 1);
  const myRideDeckFaceUpCount = me.rideDeck.filter((c) => Boolean(c.isFaceUp)).length;
  const oppRideDeckFaceUpCount = (opponent?.rideDeck || []).filter((c) => Boolean(c.isFaceUp)).length;

  // Handle Deck click (Stand & Draw on your turn, or Deck Manager in Test Mode)
  const handleMyDeckClick = () => {
    if (isUiInputLocked) return;
    if (isMyTurn && currentPhase === 'STAND_DRAW') {
      lastDeckClickAtRef.current = Date.now();
      soundFx.playCardPlace();
      soundFx.playPhase();
      onAction({ type: 'STAND_AND_DRAW' });
      return;
    }
    if (isTestMode) {
      setTestDeckModalOpen(true);
    }
  };

  // Handle Ride Deck click: Quick-ride when hand discard card is selected in RIDE phase, otherwise open Ride Deck viewer modal
  const handleRideDeckClick = () => {
    if (isUiInputLocked) return;
    if (
      isMyTurn &&
      currentPhase === 'RIDE' &&
      !me.hasRiddenThisTurn &&
      nextRideCardIdx !== -1 &&
      selectedHandIndex !== null &&
      Boolean(me.hand[selectedHandIndex])
    ) {
      soundFx.playRide();
      onAction({
        type: 'RIDE_FROM_RIDE_DECK',
        rideDeckIndex: nextRideCardIdx,
        discardHandIndex: selectedHandIndex,
      });
      setSelectedHandIndex(null);
      return;
    }

    setRideDeckModalOpen(true);
  };

  // Handle playing an order from hand
  const handlePlayOrderFromHand = () => {
    if (isUiInputLocked) return;
    if (selectedHandIndex === null || !isMyTurn || currentPhase !== 'MAIN') return;
    const card = me.hand[selectedHandIndex];
    if (!card) {
      setSelectedHandIndex(null);
      return;
    }
    if (!card.cardType.includes('ORDER') && card.cardType !== 'CREST') {
      showFieldToast('การ์ดที่เลือกไม่ใช่ Order หรือ Crest');
      return;
    }

    if (card.cardType === 'BLITZ_ORDER') {
      showFieldToast('บลิทซ์ออเดอร์สามารถเล่นได้เฉพาะใน Guard Step เมื่อถูกโจมตีเท่านั้น!');
      return;
    }

    if (card.cardType !== 'CREST' && (me.playedNormalOrderThisTurn || me.hasPlayedSetOrderThisTurn)) {
      showFieldToast('กฎเหล็ก: เล่น Order จากบนมือได้เพียงเทิร์นละ 1 ใบเท่านั้น (รวม Normal & Set Order)');
      return;
    }

    if (card.grade > currentGrade) {
      showFieldToast(`ไม่สามารถเล่น Order เกรด ${card.grade} ได้เนื่องจากเกรดสูงกว่าแวนการ์ด (เกรด ${currentGrade})`);
      return;
    }

    soundFx.playCardPlace();
    onAction({ type: 'PLAY_ORDER_FROM_HAND', handIndex: selectedHandIndex });
    setSelectedHandIndex(null);
  };

  const cardBackUrl = resolveCardImageUrl('/assets/aistudio/Sleeve133__1__0e9f0883.webp');

  // Render 3D stacked Deck / Ride Deck matching the physical 3D deck reference
  const renderDeckBox = (
    label: string,
    count: number,
    options?: {
      onClick?: () => void;
      highlight?: boolean;
      isShuffling?: boolean;
      shuffleEventId?: string | null;
      subBadge?: string;
      dimEmpty?: boolean;
      deckRef?: React.RefObject<HTMLDivElement | null>;
      revealCardOverlay?: React.ReactNode;
      isOpponent?: boolean;
    }
  ) => {
    const isHighlighted = !!options?.highlight;
    const isShuffling = !!options?.isShuffling;
    const isEmpty = count <= 0;
    const depthSteps = isEmpty
      ? 0
      : Math.min(9, Math.max(2, Math.round(count / 5) + 1));

    return (
      <div
        ref={options?.deckRef}
        onClick={options?.onClick}
        className={`group relative w-[120px] h-[168px] min-[400px]:w-[128px] min-[400px]:h-[179px] sm:w-[148px] sm:h-[207px] lg:w-[166px] lg:h-[232px] select-none flex items-center justify-center ${
          options?.revealCardOverlay || isShuffling ? 'z-30' : ''
        } ${
          options?.onClick ? 'cursor-pointer' : ''
        }`}
      >
        {/* Base Deck Slot Outline on Playmat */}
        <div
          className={`absolute inset-0.5 sm:inset-1 rounded-md sm:rounded-lg border ${
            isEmpty && options?.dimEmpty
              ? 'border-slate-500/40 bg-slate-950/55'
              : 'border-cyan-400/45 bg-slate-950/70'
          }`}
        />

        {!isEmpty ? (
          <div
            className={`relative w-[114px] h-[160px] min-[400px]:w-[122px] min-[400px]:h-[171px] sm:w-[142px] sm:h-[199px] lg:w-[160px] lg:h-[224px] transition-[transform,opacity] duration-150 ${
              options?.onClick ? 'group-hover:-translate-y-0.5' : ''
            } ${isHighlighted ? 'scale-[1.04] z-10' : ''} ${isShuffling ? 'opacity-25' : ''}`}
            style={{
              transform: 'perspective(420px) rotateX(10deg) rotateY(-7deg)',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* 3D Stacked Card Edges extending down-left like a real physical deck */}
            {Array.from({ length: depthSteps }).map((_, idx) => {
              const step = depthSteps - idx;
              const isEdgeStripe = step % 2 === 0;
              return (
                <div
                  key={step}
                  aria-hidden="true"
                  style={{
                    transform: `translate(${-step * 0.6}px, ${step * 0.65}px)`,
                  }}
                  className={`absolute inset-0 rounded-[5px] sm:rounded-[7px] border-l border-b ${
                    isEdgeStripe
                      ? 'bg-slate-200 border-slate-400/90'
                      : 'bg-slate-300 border-slate-500/80'
                  } shadow-[0_2px_4px_rgba(0,0,0,0.45)]`}
                />
              );
            })}

            {/* Top Card Face (Sleeve133 Vanguard Back) */}
            <div
              className={`relative z-10 w-full h-full rounded-[5px] sm:rounded-[7px] overflow-hidden border sm:border-2 flex flex-col justify-end transition-[box-shadow,border-color] duration-150 ${
                isShuffling
                  ? 'border-cyan-300 ring-2 ring-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.8)]'
                  : isHighlighted
                    ? 'border-amber-400 ring-2 ring-amber-400/80 shadow-[0_0_20px_rgba(251,191,36,0.65)]'
                    : 'border-slate-900 ring-1 ring-cyan-400/45 shadow-[0_6px_14px_rgba(0,0,0,0.8)] group-hover:ring-cyan-300'
              }`}
            >
              {cardBackUrl && !cardBackFailed ? (
                <img
                  src={cardBackUrl}
                  alt={label}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="sync"
                  onError={() => setCardBackFailed(true)}
                  className={`absolute inset-0 w-full h-full object-cover ${options?.isOpponent ? 'rotate-180' : ''}`}
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-sky-950 via-slate-900 to-cyan-950 flex items-center justify-center">
                  <Layers className="w-5 h-5 sm:w-7 sm:h-7 text-cyan-400/60" />
                </div>
              )}

              {/* Bottom Contrast Scrim + Label + Card Count */}
              <div className="relative z-10 w-full bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent px-1.5 sm:px-2 py-1 sm:py-1.5 flex items-end justify-between">
                <span className="text-[10px] min-[400px]:text-[11px] sm:text-xs lg:text-[13px] font-black tracking-tight text-cyan-200 uppercase leading-none truncate">
                  {label === 'RIDE DECK' ? 'RIDE' : label}
                </span>
                <span className="text-lg min-[400px]:text-xl sm:text-2xl lg:text-[28px] font-black tabular-nums text-white leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                  {count}
                </span>
              </div>

              {options?.subBadge && (
                <div className="absolute top-0.5 sm:top-1 inset-x-0.5 sm:inset-x-1 z-10 rounded bg-amber-400 text-slate-950 text-[8px] sm:text-[10px] font-black text-center py-0.5 uppercase tracking-wide shadow truncate">
                  {options.subBadge}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="relative z-10 w-[108px] h-[151px] min-[400px]:w-[116px] min-[400px]:h-[162px] sm:w-[134px] sm:h-[188px] lg:w-[152px] lg:h-[213px] rounded-[5px] sm:rounded-[7px] border border-dashed border-slate-500/50 bg-slate-950/60 flex flex-col items-center justify-between p-1.5 sm:p-2">
            <span className="mt-2 sm:mt-6 text-[10px] min-[400px]:text-[11px] sm:text-xs font-black tracking-wider text-slate-400/80 uppercase text-center leading-tight">
              {label === 'RIDE DECK' ? 'RIDE' : label}
            </span>
            <span className="text-lg min-[400px]:text-xl sm:text-2xl lg:text-[28px] font-black tabular-nums text-slate-400 leading-none">0</span>
          </div>
        )}

        {/* 3D Tabletop Riffle Shuffle Overlay (Strictly Card Backs Only, Right On Player's Own Deck) */}
        {isShuffling && !isEmpty && (
          <div
            key={`shuffle-anim-${options?.shuffleEventId || (options?.isOpponent ? 'opp' : 'me')}`}
            aria-hidden="true"
            className="riffle-stage absolute inset-0 z-40 pointer-events-none flex items-center justify-center overflow-visible"
          >
            <div className="riffle-board relative w-[108px] h-[151px] min-[400px]:w-[116px] min-[400px]:h-[162px] sm:w-[134px] sm:h-[188px] lg:w-[152px] lg:h-[213px] flex items-center justify-center">
              {/* Left Split Stack */}
              <div className="riffle-half-left absolute inset-0 z-[6]">
                {[0, 1].map((layer) => (
                  <div
                    key={`l-stack-${layer}`}
                    style={{ transform: `translate3d(${-layer * 2}px, ${layer * 2}px, 0)` }}
                    className="absolute inset-0 rounded-[6px] sm:rounded-[7px] overflow-hidden border border-cyan-300/70 bg-slate-900 shadow-[0_6px_14px_rgba(0,0,0,0.65)]"
                  >
                    {cardBackUrl && !cardBackFailed ? (
                      <img
                        src={cardBackUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        loading="eager"
                        decoding="sync"
                        className={`w-full h-full object-cover ${options?.isOpponent ? 'rotate-180' : ''}`}
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-sky-900 to-slate-950" />
                    )}
                  </div>
                ))}
              </div>

              {/* Right Split Stack */}
              <div className="riffle-half-right absolute inset-0 z-[7]">
                {[0, 1].map((layer) => (
                  <div
                    key={`r-stack-${layer}`}
                    style={{ transform: `translate3d(${layer * 2}px, ${layer * 2}px, 0)` }}
                    className="absolute inset-0 rounded-[6px] sm:rounded-[7px] overflow-hidden border border-cyan-300/70 bg-slate-900 shadow-[0_6px_14px_rgba(0,0,0,0.65)]"
                  >
                    {cardBackUrl && !cardBackFailed ? (
                      <img
                        src={cardBackUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        loading="eager"
                        decoding="sync"
                        className={`w-full h-full object-cover ${options?.isOpponent ? 'rotate-180' : ''}`}
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-sky-900 to-slate-950" />
                    )}
                  </div>
                ))}
              </div>

              {/* 8 Crisp Alternating Interleaving Cards (Ordered Z-Index 10..17, Zero Z-Fighting) */}
              {Array.from({ length: 8 }).map((_, leafIdx) => {
                const isLeftLeaf = leafIdx % 2 === 0;
                const delayMs = 110 + leafIdx * 26;
                return (
                  <div
                    key={`riffle-leaf-${leafIdx}`}
                    style={{
                      animationDelay: `${delayMs}ms`,
                      zIndex: 10 + leafIdx,
                    }}
                    className={`${
                      isLeftLeaf ? 'riffle-leaf-left' : 'riffle-leaf-right'
                    } absolute inset-0 rounded-[6px] sm:rounded-[7px] overflow-hidden border border-sky-200/85 bg-slate-900 shadow-[0_6px_14px_rgba(0,0,0,0.7)]`}
                  >
                    {cardBackUrl && !cardBackFailed ? (
                      <img
                        src={cardBackUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        loading="eager"
                        decoding="sync"
                        className={`w-full h-full object-cover ${options?.isOpponent ? 'rotate-180' : ''}`}
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-sky-900 to-slate-950" />
                    )}
                  </div>
                );
              })}

              {/* Clean Final Cut: Bottom Half */}
              <div className="riffle-center-base absolute inset-0 z-[18]">
                {[0, 1].map((layer) => (
                  <div
                    key={`c-base-${layer}`}
                    style={{ transform: `translate3d(${-layer * 1.5}px, ${layer * 1.5}px, 0)` }}
                    className="absolute inset-0 rounded-[6px] sm:rounded-[7px] overflow-hidden border border-cyan-300/75 bg-slate-900 shadow-[0_6px_16px_rgba(0,0,0,0.68)]"
                  >
                    {cardBackUrl && !cardBackFailed ? (
                      <img
                        src={cardBackUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        loading="eager"
                        decoding="sync"
                        className={`w-full h-full object-cover ${options?.isOpponent ? 'rotate-180' : ''}`}
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-sky-900 to-slate-950" />
                    )}
                  </div>
                ))}
              </div>

              {/* Clean Final Cut: Top Half + Crisp Settle Impact Ring */}
              <div className="riffle-center-cut-top absolute inset-0 z-[19] rounded-[6px] sm:rounded-[7px] overflow-hidden border-2 border-cyan-200/95 bg-slate-900 shadow-[0_10px_22px_rgba(0,0,0,0.8)]">
                {cardBackUrl && !cardBackFailed ? (
                  <img
                    src={cardBackUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    loading="eager"
                    decoding="sync"
                    className={`w-full h-full object-cover ${options?.isOpponent ? 'rotate-180' : ''}`}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-sky-900 to-slate-950" />
                )}
              </div>

              <div className="riffle-impact-ring absolute -inset-1 z-[20] rounded-[9px] border-2 border-cyan-300/85 shadow-[0_0_20px_rgba(34,211,238,0.7)] pointer-events-none" />

              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 z-[21] px-2.5 py-0.5 rounded bg-slate-950/90 border border-cyan-400/50 text-[10px] sm:text-xs font-extrabold tracking-wide text-cyan-200 whitespace-nowrap shadow-md">
                กำลังสับกอง
              </div>
            </div>
          </div>
        )}
        {/* End 3D Tabletop Riffle Shuffle Overlay */}

        {/* Face-Up Check Card Revealed Directly Atop or at Corner Edge of Deck */}
        {options?.revealCardOverlay}
      </div>
    );
  };

  // Render 3D face-down-to-face-up flipped check card (guaranteed Back Face first, side Trigger Symbol + Effect Frame, mirrored 180° for Opponent)
  const renderDeckRevealOverlay = (
    revealMeta: typeof pendingReveal,
    align: 'left' | 'right'
  ) => {
    if (!revealMeta) return null;
    const trigIcon = getTriggerIconMeta(revealMeta.card.triggerType);
    const aura = resolveTriggerAuraStyle(revealMeta.card);
    const isBottomEdgeCheck = !revealMeta.isSoulCharge;
    const isOppSide = align === 'left';
    const isFlippedToFront =
      revealFlipState?.id === revealMeta.id && revealFlipState.stage === 'FRONT';
    const isFadingForZoomOut = isBottomEdgeCheck && revealCameraZoomOutId === revealMeta.id;

    const checkOwnerName = isOppSide
      ? (opponent?.name || 'OPPONENT')
      : (me?.name || 'PLAYER');
    const checkRibbonLabel = revealMeta.isSoulCharge
      ? `SOUL CHARGE ${revealMeta.checkIndex}/${revealMeta.totalChecks}`
      : `${checkOwnerName} · ${revealMeta.isDamageCheck ? 'DAMAGE CHECK' : 'DRIVE CHECK'}`;

    return (
      <div
        key={revealMeta.id}
        onClick={(e) => e.stopPropagation()}
        title={isFlippedToFront ? revealMeta.card.name : 'กำลังเปิดการ์ด...'}
        className={`absolute z-50 transition-opacity duration-200 ${
          isFadingForZoomOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
        } ${
          isBottomEdgeCheck
            ? isOppSide
              ? '-top-3 -left-2 sm:-top-4 sm:-left-3'
              : '-bottom-3 -right-2 sm:-bottom-4 sm:-right-3'
            : isOppSide
              ? '-top-1 -left-0.5 sm:-top-2 sm:-left-1'
              : '-top-1 -right-0.5 sm:-top-2 sm:-right-1'
        } select-none`}
      >
        <div className="relative">
          {revealMeta.isSoulCharge ? (
            <div
              className={`absolute -top-4 inset-x-0 z-40 flex items-center justify-center pointer-events-none ${
                isOppSide ? 'rotate-180' : ''
              }`}
            >
              <span className="px-1.5 py-0.5 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-[7px] sm:text-[9px] font-black tracking-wider uppercase shadow-lg border border-cyan-200/80 whitespace-nowrap tabular-nums">
                {checkRibbonLabel}
              </span>
            </div>
          ) : (
            <div
              className={`absolute ${
                isOppSide ? '-bottom-3.5' : '-top-3.5'
              } inset-x-[-14px] z-40 flex items-center justify-center pointer-events-none`}
            >
              <div className="-skew-x-12 bg-slate-950/94 border border-sky-300/70 px-2.5 sm:px-3 py-0.5 shadow-[0_4px_14px_rgba(0,0,0,0.92)]">
                <span className="skew-x-12 block text-[7px] sm:text-[9px] font-black tracking-wider uppercase text-white whitespace-nowrap">
                  {checkRibbonLabel}
                </span>
              </div>
            </div>
          )}

          {/* Card Container (Mirrored 180° for Opponent Drive/Damage Check & Soul Charge) */}
          <div className={isOppSide ? 'rotate-180' : undefined}>
            <div style={{ perspective: '950px' }}>
              {!isFlippedToFront ? (
                <div
                  key={`${revealMeta.id}-back`}
                  className={`relative rounded-lg overflow-hidden shadow-[0_10px_26px_rgba(0,0,0,0.9)] ring-2 ring-cyan-300/70 animate-card-check-back-half ${
                    isBottomEdgeCheck
                      ? 'w-[106px] h-[148px] min-[400px]:w-[116px] min-[400px]:h-[162px] sm:w-[138px] sm:h-[193px] lg:w-[156px] lg:h-[218px]'
                      : 'w-[107px] h-[150px] min-[400px]:w-[117px] min-[400px]:h-[164px] sm:w-[137px] sm:h-[192px] lg:w-[154px] lg:h-[215px]'
                  }`}
                >
                  {cardBackUrl && !cardBackFailed ? (
                    <img
                      src={cardBackUrl}
                      alt="Card Back"
                      referrerPolicy="no-referrer"
                      loading="eager"
                      decoding="sync"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-sky-950 via-slate-900 to-cyan-950" />
                  )}
                </div>
              ) : (
                <div
                  key={`${revealMeta.id}-front`}
                  style={{
                    boxShadow: aura.isTrigger
                      ? `0 0 28px 6px ${aura.glowRgba}, 0 12px 30px rgba(0,0,0,0.88)`
                      : '0 12px 28px rgba(34,211,238,0.45)',
                    borderColor: aura.isTrigger ? aura.borderColor : undefined,
                  }}
                  className={`relative flex items-center justify-center rounded-lg border-2 animate-card-check-front-half ${
                    aura.isTrigger ? '' : 'ring-2 ring-cyan-300/75 border-cyan-300/80'
                  } ${
                    isBottomEdgeCheck
                      ? 'w-[106px] h-[148px] min-[400px]:w-[116px] min-[400px]:h-[162px] sm:w-[138px] sm:h-[193px] lg:w-[156px] lg:h-[218px]'
                      : 'w-[107px] h-[150px] min-[400px]:w-[117px] min-[400px]:h-[164px] sm:w-[137px] sm:h-[192px] lg:w-[154px] lg:h-[215px]'
                  }`}
                >
                  {aura.isTrigger && (
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute -inset-2.5 rounded-xl animate-trigger-aura ${
                        aura.isRainbow ? 'animate-trigger-rainbow' : ''
                      }`}
                      style={{
                        background: aura.isRainbow
                          ? 'conic-gradient(from 0deg, #facc15, #f43f5e, #38bdf8, #10b981, #a855f7, #facc15)'
                          : `radial-gradient(circle, ${aura.glowRgba} 0%, transparent 72%)`,
                        opacity: 0.72,
                      }}
                    />
                  )}

                  <div className="relative z-10 w-full h-full rounded-[6px] overflow-hidden">
                    <CardView card={revealMeta.card} size="board" fillParent minimalBattleView showPower={false} />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Floating Trigger Symbol Tucked Flush on Inner Side Edge of Check Card (Upright, zero border or text) */}
          {isFlippedToFront && aura.isTrigger && trigIcon && (() => {
            const resolvedTrigIconSrc = resolveCardImageUrl(trigIcon.src) ?? trigIcon.src;
            const iconFailed = Boolean(failedTriggerIconSrcs[trigIcon.src]);
            return (
              <div
                className={`pointer-events-none absolute top-1/2 -translate-y-1/2 z-50 flex items-center justify-center ${
                  isOppSide ? '-right-5 sm:-right-7' : '-left-5 sm:-left-7'
                }`}
              >
                {!iconFailed ? (
                  <img
                    src={resolvedTrigIconSrc}
                    alt={trigIcon.shortLabel}
                    referrerPolicy="no-referrer"
                    loading="eager"
                    decoding="sync"
                    onError={() =>
                      setFailedTriggerIconSrcs((curr) =>
                        curr[trigIcon.src] ? curr : { ...curr, [trigIcon.src]: true }
                      )
                    }
                    className="w-12 h-12 min-[400px]:w-14 min-[400px]:h-14 sm:w-16 sm:h-16 lg:w-[72px] lg:h-[72px] object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.95)]"
                  />
                ) : (
                  <span className={`text-sm sm:text-base font-black uppercase tracking-wider drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)] ${trigIcon.textColorClass}`}>
                    {trigIcon.shortLabel}
                  </span>
                )}
              </div>
            );
          })()}
        </div>
      </div>
    );
  };

  // Large 3D smooth flipping reveal card over Deck zone strictly for Deck Search / Pick-to-Hand (No camera zoom)
  const renderHandSearchDeckRevealOverlay = (ownerId: string, side: 'OPP' | 'ME') => {
    if (
      !activeHandReveal ||
      activeHandReveal.playerId !== ownerId ||
      activeHandReveal.cards.length === 0 ||
      activeHandReveal.sourceZone === 'DROP' ||
      activeHandReveal.sourceZone === 'BIND'
    ) {
      return null;
    }

    const leadCard = activeHandReveal.cards[0];
    const ownerName =
      ownerId === myPlayerId
        ? me?.name || 'PLAYER'
        : opponent?.name || 'OPPONENT';
    const isEntering = activeHandReveal.stage === 'ENTERING';
    const isFaceUp = activeHandReveal.stage === 'FACE_UP';

    return (
      <div
        key={`deck-search-reveal-${activeHandReveal.id}`}
        className={`pointer-events-none absolute z-[46] select-none ${
          side === 'ME'
            ? 'top-1/2 -translate-y-1/2 right-0 sm:right-1'
            : 'top-1/2 -translate-y-1/2 left-0 sm:left-1'
        }`}
        style={{ perspective: '1150px' }}
      >
        <div
          style={{
            transformStyle: 'preserve-3d',
            transform: isEntering
              ? 'rotateY(180deg) scale(0.84)'
              : isFaceUp
                ? 'rotateY(0deg) scale(1)'
                : 'rotateY(180deg) scale(0.88)',
            opacity: isEntering ? 0.92 : isFaceUp ? 1 : 0,
            transition: isEntering
              ? 'none'
              : isFaceUp
                ? 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out'
                : 'transform 400ms cubic-bezier(0.4, 0, 0.8, 0.6), opacity 340ms ease-in 60ms',
          }}
          className="relative w-[160px] h-[224px] min-[400px]:w-[178px] min-[400px]:h-[249px] sm:w-[224px] sm:h-[314px] lg:w-[250px] lg:h-[350px]"
        >
          {/* Front Face */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(0deg) translateZ(2px)',
            }}
            className="flip-card-front absolute inset-0 rounded-xl overflow-visible shadow-[0_18px_42px_rgba(0,0,0,0.88)] ring-2 ring-sky-300/80 bg-slate-950"
          >
            <CardView card={leadCard} size="board" fillParent minimalBattleView showPower={false} />

            {/* Skewed Ribbon Banner Matching Reference */}
            <div className="absolute -top-3 inset-x-[-10px] z-30 flex justify-center pointer-events-none">
              <div className="-skew-x-12 bg-slate-950/92 border border-sky-300/75 px-3 sm:px-4 py-0.5 sm:py-1 shadow-[0_4px_14px_rgba(0,0,0,0.9)]">
                <span className="skew-x-12 block text-[10px] sm:text-xs font-black tracking-wider uppercase text-white whitespace-nowrap">
                  {ownerName} · REVEAL
                </span>
              </div>
            </div>

            {activeHandReveal.cards.length > 1 && (
              <div className="absolute bottom-1.5 right-1.5 z-30 px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] sm:text-xs font-black shadow-md">
                +{activeHandReveal.cards.length - 1} ใบ
              </div>
            )}
          </div>

          {/* Back Face */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg) translateZ(-2px)',
            }}
            className="absolute inset-0 rounded-xl overflow-hidden border-2 border-cyan-300/75 bg-slate-900 shadow-[0_14px_34px_rgba(0,0,0,0.85)]"
          >
            {cardBackUrl && !cardBackFailed ? (
              <img
                src={cardBackUrl}
                alt="Card Back"
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="sync"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-sky-950 via-slate-900 to-cyan-950" />
            )}
          </div>
        </div>
      </div>
    );
  };

  // Render circular unit slot (VC or RC) in authentic Dear Days style
  const renderCircleSlot = (
    unit: FieldUnit | null,
    label: string,
    zone: UnitZone,
    isOpponent: boolean = false
  ) => {
    const isAttacker = !isOpponent && selectedAttackerZone === zone;
    const isBooster = !isOpponent && selectedBoosterZone === zone;
    const isTargetable =
      isOpponent &&
      currentPhase === 'BATTLE' &&
      isMyTurn &&
      !!selectedAttackerZone &&
      canAttackerTargetZone(getUnit(me, selectedAttackerZone), zone);
    const isVanguard = zone === 'VC';
    const isFrontRow = isVanguard || zone === 'RC_FRONT_LEFT' || zone === 'RC_FRONT_RIGHT';
    const ownerField = isOpponent ? opponent : me;
    const isPersonaBoosted = ownerField?.personaRideActive && isFrontRow;
    const isUnitOwnerTurn = isOpponent ? (roomState.activePlayerId === opponent?.id) : (roomState.activePlayerId === me?.id);
    const hasDragontreeMarker = !isVanguard && hasDragontreeMarkerOnZone(ownerField, zone);
    const dragontreeAuraActive =
      hasDragontreeMarker &&
      isUnitOwnerTurn &&
      Boolean(ownerField?.vanguard && (isDragontreeName(ownerField.vanguard.card) || isMasquesName(ownerField.vanguard.card)));
    const isActiveAtkSlot = Boolean(currentAttack && currentAttack.step !== 'DONE' && isUnitOwnerTurn && currentAttack.attackerZone === zone);
    const displayedPower = unit
      ? calculateUnitPower(unit, zone, ownerField, isUnitOwnerTurn) +
        (isActiveAtkSlot ? (currentAttack?.dragstriderPowerBonus || 0) : 0)
      : 0;
    const displayedCritical = unit
      ? getUnitCritical(unit, zone, ownerField, isUnitOwnerTurn, currentAttack)
      : 1;
    const printedBaseDrive = unit ? (unit.card.grade >= 4 ? 3 : unit.card.grade >= 3 ? 2 : 1) : 0;
    const bonusDrive =
      unit && isVanguard && isUnitOwnerTurn
        ? isActiveAtkSlot && currentAttack
          ? Math.max(0, (currentAttack.driveCount || printedBaseDrive) - printedBaseDrive)
          : Math.max(0, ownerField?.vgDriveModifierThisTurn || 0)
        : 0;

    const isSwapOrigin = !isOpponent && selectedSwapZone === zone;
    const isSwapPartner = !isOpponent && !!selectedSwapZone && (
      (selectedSwapZone === 'RC_FRONT_LEFT' && zone === 'RC_BACK_LEFT') ||
      (selectedSwapZone === 'RC_BACK_LEFT' && zone === 'RC_FRONT_LEFT') ||
      (selectedSwapZone === 'RC_FRONT_RIGHT' && zone === 'RC_BACK_RIGHT') ||
      (selectedSwapZone === 'RC_BACK_RIGHT' && zone === 'RC_FRONT_RIGHT')
    );

    const interceptItem = !isOpponent && isDefender ? getInterceptableUnits().find(u => u.zone === zone) : null;

    // On-Field RC/VC Placement / Marker / Buff / Stand / Retire Mode highlight
    const isRcTargetSide = (pendingFieldRcCall?.targetSide || 'SELF') === (isOpponent ? 'OPPONENT' : 'SELF');
    const isRcCircleEligible = isRcTargetSide && (!isVanguard || Boolean(pendingFieldRcCall?.allowVc));
    const isRcExcluded = Boolean(pendingFieldRcCall?.excludedZones?.includes(zone));
    const isRcAllowed = !pendingFieldRcCall?.allowedZones || pendingFieldRcCall.allowedZones.includes(zone);
    const isRcRetireVariant = pendingFieldRcCall?.highlightVariant === 'RETIRE';
    const isRcMarkerVariant = pendingFieldRcCall?.highlightVariant === 'MARKER';
    const isRcBuffVariant = pendingFieldRcCall?.highlightVariant === 'BUFF';
    const isRcStandVariant = pendingFieldRcCall?.highlightVariant === 'STAND';
    const isRcPickedForRetire = isRcCircleEligible && isRcRetireVariant && isRcExcluded;
    const isRcCallPickable =
      isRcCircleEligible &&
      Boolean(pendingFieldRcCall) &&
      isRcAllowed &&
      !isRcExcluded &&
      (!pendingFieldRcCall?.requireOccupied || Boolean(unit));
    const isRcDisallowed =
      isRcTargetSide &&
      Boolean(pendingFieldRcCall) &&
      (!isVanguard || Boolean(pendingFieldRcCall?.allowVc)) &&
      !isRcCallPickable &&
      !isRcPickedForRetire;

    // On-Field Trigger Target Mode highlight
    const isTriggerCandidate = Boolean(
      !isOpponent &&
      unit &&
      myActiveTrigger &&
      myActiveTrigger.triggerType !== 'FRONT' &&
      !(
        myActiveTrigger.triggerType === 'OVER' &&
        triggerFieldTargetMode === 'SECONDARY' &&
        (myActiveTrigger.triggerCard.id === 'ot-valnout' || myActiveTrigger.triggerCard.name.includes('วอลเนาท์')) &&
        (isVanguard || unit.isRested)
      )
    );
    const isPickedTriggerPower = Boolean(!isOpponent && myActiveTrigger && myActiveTrigger.triggerType !== 'FRONT' && triggerPowerZone === zone);
    const isPickedTriggerCrit = Boolean(
      !isOpponent &&
      myActiveTrigger &&
      ((myActiveTrigger.triggerType === 'CRITICAL' && triggerStep === 'CRIT' && triggerCritZone === zone) ||
        (myActiveTrigger.triggerType === 'CRITICAL' && triggerCritZone === zone && triggerStep === 'CRIT'))
    );
    const isPickedValnout = Boolean(
      !isOpponent &&
      myActiveTrigger?.triggerType === 'OVER' &&
      (myActiveTrigger.triggerCard.id === 'ot-valnout' || myActiveTrigger.triggerCard.name.includes('วอลเนาท์')) &&
      triggerValnoutZone === zone
    );
    const isPickedIdosfaroCrit = Boolean(
      !isOpponent &&
      myActiveTrigger?.triggerType === 'OVER' &&
      (myActiveTrigger.triggerCard.id === 'ot-idosfaro' || myActiveTrigger.triggerCard.name.includes('อิดอสฟาโร')) &&
      triggerIdosfaroCritZone === zone
    );
    const isPickedBlessfavorCrit = Boolean(
      !isOpponent &&
      myActiveTrigger?.triggerType === 'OVER' &&
      !myActiveTrigger.isDamageCheck &&
      isBlessfavorOt(myActiveTrigger.triggerCard) &&
      triggerStep === 'CRIT' &&
      triggerBlessfavorCritZone === zone
    );

    const isVcRideTarget = Boolean(
      !isOpponent &&
        isVanguard &&
        isMyTurn &&
        currentPhase === 'RIDE' &&
        !me.hasRiddenThisTurn &&
        selectedHandIndex !== null &&
        me.hand[selectedHandIndex] &&
        canHandCardRideOnVg(me.hand[selectedHandIndex])
    );

    const isHandCallTarget = Boolean(
      !isOpponent &&
        !isVanguard &&
        isMyTurn &&
        currentPhase === 'MAIN' &&
        !pendingFieldRcCall &&
        selectedHandIndex !== null &&
        (() => {
          const selCard = me.hand[selectedHandIndex];
          if (!selCard) return false;
          if (
            selCard.cardType.includes('ORDER') ||
            selCard.cardType === 'CREST' ||
            selCard.cardType === 'MARKER'
          ) {
            return false;
          }
          const myVgGrade = me.vanguard?.card.grade ?? 0;
          const isOd = canOverDressOnUnit(selCard, unit);
          const isExpectorBlocked =
            (selCard.id === 'de-008' ||
              selCard.name.includes('เอ็กซ์เปคเตอร์') ||
              selCard.name.includes('Expector')) &&
            Boolean(unit && !unit.isOverDressed);
          return !isExpectorBlocked && (isOd || selCard.grade <= myVgGrade);
        })()
    );

    const showFaintCallCircle = Boolean(
      isRcCallPickable || isHandCallTarget || isVcRideTarget || isSwapPartner
    );

    const hasHighlight =
      isAttacker ||
      isBooster ||
      isTargetable ||
      isVcRideTarget ||
      isHandCallTarget ||
      !!interceptItem ||
      isSwapOrigin ||
      isSwapPartner ||
      isRcCallPickable ||
      isRcPickedForRetire ||
      isPickedTriggerPower ||
      isPickedTriggerCrit ||
      isPickedValnout ||
      isPickedIdosfaroCrit ||
      isPickedBlessfavorCrit;

    const ownerSoulCount = isOpponent ? (opponent?.soul.length || 0) : me.soul.length;
    const isCallLocked = Boolean(!isVanguard && lockedCallRcSlots[`${isOpponent ? 'opp' : 'me'}:${zone}`]);
    const hasRideVfx = Boolean(isVanguard && (isOpponent ? rideVfxOwner.opp : rideVfxOwner.me));
    const rideVfxUrl = resolveCardImageUrl('/assets/aistudio/vanguard_circle_render_by_mastergawain-d5khrzb_1a3f8cad.png');

    return (
      <div
        ref={(el) => {
          if (isVanguard) {
            if (isOpponent) oppVcRef.current = el;
            else myVcRef.current = el;
          } else {
            if (isOpponent) oppRcRefs.current[zone] = el;
            else myRcRefs.current[zone] = el;
          }
        }}
        onMouseEnter={() => {
          if (
            isOpponent &&
            currentPhase === 'BATTLE' &&
            isMyTurn &&
            selectedAttackerZone &&
            canAttackerTargetZone(getUnit(me, selectedAttackerZone), zone)
          ) {
            setHoveredOppZone(zone);
          }
        }}
        onClick={() => (isOpponent ? handleOpponentUnitClick(zone) : handleMyUnitCircleClick(zone))}
        className={`relative flex flex-col items-center justify-center rounded-lg sm:rounded-xl ${
          myActiveTrigger ? 'transition-none' : 'transition-[border-color,background-color,opacity] duration-150'
        } cursor-pointer select-none ${
          isVanguard
            ? 'w-[112px] h-[157px] min-[400px]:w-[114px] min-[400px]:h-[160px] sm:w-[136px] sm:h-[190px] lg:w-[158px] lg:h-[221px]'
            : 'w-[108px] h-[151px] min-[400px]:w-[110px] min-[400px]:h-[154px] sm:w-[132px] sm:h-[185px] lg:w-[152px] lg:h-[213px]'
        } ${isAttacker ? 'ring-2 sm:ring-3 ring-amber-400 z-20' : ''} ${
          isBooster ? 'ring-2 sm:ring-3 ring-yellow-400 z-20' : ''
        } ${isSwapOrigin ? 'ring-2 sm:ring-3 ring-cyan-400 z-20' : ''} ${
          isSwapPartner ? 'ring-2 sm:ring-3 ring-cyan-300 ring-dashed z-20 bg-cyan-950/35' : ''
        } ${isTargetable ? 'ring-2 ring-rose-500' : ''} ${
          isVcRideTarget ? 'ring-2 sm:ring-3 ring-emerald-400 z-20' : ''
        } ${
          isHandCallTarget && !isRcCallPickable
            ? 'ring-1 ring-cyan-300/45 bg-cyan-950/15 hover:ring-2 hover:ring-emerald-400/75'
            : ''
        } ${
          interceptItem ? 'ring-2 ring-emerald-400 z-20' : ''
        } ${
          isRcPickedForRetire
            ? 'ring-2 ring-amber-400 bg-amber-950/35 z-20'
            : isRcCallPickable
              ? pendingFieldRcCall?.emeraldHighlight
                ? 'ring-2 ring-emerald-400 bg-emerald-950/25 z-20'
                : isRcRetireVariant
                  ? 'ring-2 ring-rose-400 bg-rose-950/30 z-20'
                  : isRcBuffVariant
                    ? 'ring-2 ring-amber-400 bg-amber-950/30 z-20'
                    : isRcStandVariant
                      ? 'ring-2 ring-cyan-400 bg-cyan-950/30 z-20'
                      : 'ring-2 ring-emerald-400 bg-emerald-950/25 z-20'
              : isRcDisallowed
                ? 'opacity-40 grayscale cursor-not-allowed'
                : ''
        } ${
          isPickedTriggerCrit || isPickedIdosfaroCrit || isPickedBlessfavorCrit
            ? 'ring-[3px] ring-rose-400 z-30'
            : isPickedTriggerPower || isPickedValnout
              ? 'ring-[3px] ring-amber-300 z-30'
              : isTriggerCandidate
                ? 'ring-2 ring-cyan-300/80'
                : ''
        }`}
      >
        {/* Faint R / V circle guide shown ONLY when calling, riding, or swapping so the Playmat remains unobstructed */}
        {showFaintCallCircle && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-45 transition-opacity duration-150">
            <DearDaysCircleRing
              variant={isVanguard ? 'V' : 'R'}
              owner={isOpponent ? 'opponent' : 'player'}
              activeGlow={hasHighlight}
              sizeClass={
                isVanguard
                  ? 'w-[112px] h-[112px] min-[400px]:w-[114px] min-[400px]:h-[114px] sm:w-[136px] sm:h-[136px] lg:w-[158px] lg:h-[158px]'
                  : 'w-[102px] h-[102px] min-[400px]:w-[104px] min-[400px]:h-[104px] sm:w-[126px] sm:h-[126px] lg:w-[144px] lg:h-[144px]'
              }
            />
          </div>
        )}

        {/* Persistent Dragontree Marker Indicator + Card Artwork on RC */}
        {hasDragontreeMarker && (() => {
          const markerCard = ownerField?.rcMarkers?.[zone]?.[0] || CARD_DATABASE['marker-dragontree'];
          return (
            <div
              className={`pointer-events-none absolute inset-[-2px] rounded-lg sm:rounded-xl border transition-colors duration-150 ${
                dragontreeAuraActive
                  ? 'border-emerald-400/90 bg-emerald-500/12 shadow-[0_0_14px_rgba(52,211,153,0.45)]'
                  : 'border-emerald-500/55 bg-emerald-950/20'
              }`}
            >
              {markerCard && (
                <div
                  className={`${
                    unit
                      ? 'absolute -bottom-1.5 -right-1 sm:-bottom-2 sm:-right-1.5 w-[84px] h-[118px] min-[400px]:w-[90px] min-[400px]:h-[126px] sm:w-[109px] sm:h-[152px] lg:w-[121px] lg:h-[169px] z-[5] opacity-90 rounded-md overflow-hidden border border-emerald-400/80 shadow-md rotate-[4deg]'
                      : 'absolute inset-[3px] z-[5] opacity-95 rounded-md overflow-hidden border border-emerald-400/75 shadow-inner'
                  } ${isOpponent ? 'rotate-180' : ''}`}
                >
                  <CardView card={markerCard} size="board" fillParent minimalBattleView showPower={false} />
                </div>
              )}
              {!unit && (
                <div className={`pointer-events-none absolute inset-0 z-35 ${isOpponent ? 'rotate-180' : ''}`}>
                  <div
                    className={`absolute -top-2.5 sm:-top-3 inset-x-[-4px] sm:inset-x-[-6px] rounded-lg border-2 px-1.5 py-0.5 sm:py-1 text-center text-[14px] min-[400px]:text-[15px] sm:text-[17px] lg:text-[19px] font-black leading-tight tracking-normal [-webkit-text-stroke:0.35px_currentColor] drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] shadow-[0_4px_14px_rgba(0,0,0,0.92)] whitespace-nowrap ${
                      dragontreeAuraActive
                        ? 'border-emerald-300 bg-emerald-700 text-white'
                        : 'border-emerald-400 bg-emerald-950/96 text-emerald-100'
                    }`}
                  >
                    {dragontreeAuraActive ? 'พฤกษา +5K' : 'พฤกษามังกร'}
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Blue Ride / Stride VFX Vanguard Circle (0.75s expand & spin) */}
        {hasRideVfx && rideVfxUrl && (
          <div className="pointer-events-none absolute inset-[-26%] z-40 flex items-center justify-center">
            <img
              src={rideVfxUrl}
              alt=""
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="sync"
              className="w-full h-full object-contain mix-blend-screen vfx-ride-circle"
            />
          </div>
        )}

        {/* Crisp RC Target Slot Lock-On Frame during Call Snap */}
        {isCallLocked && (
          <div
            key={`call-lock-${lockedCallRcSlots[`${isOpponent ? 'opp' : 'me'}:${zone}`]}`}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[2px] z-40 rounded-lg sm:rounded-xl border-2 border-cyan-300/95 shadow-[0_0_16px_rgba(34,211,238,0.65)] animate-call-slot-lock"
          >
            <span className="absolute -top-0.5 -left-0.5 w-2.5 h-2.5 border-t-2 border-l-2 border-amber-300 rounded-tl-sm" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 border-t-2 border-r-2 border-amber-300 rounded-tr-sm" />
            <span className="absolute -bottom-0.5 -left-0.5 w-2.5 h-2.5 border-b-2 border-l-2 border-amber-300 rounded-bl-sm" />
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 border-b-2 border-r-2 border-amber-300 rounded-br-sm" />
          </div>
        )}

        {/* Ride Target Badge on VC when a valid hand card is selected in RIDE Phase */}
        {isVcRideTarget && !isRcCallPickable && (
          <div className="absolute -top-2.5 inset-x-0 z-40 bg-emerald-600 border border-emerald-200 text-white text-[10px] sm:text-[11px] font-black tracking-normal text-center py-0.5 rounded-full shadow-md">
            ไรด์ทับ (VC)
          </div>
        )}

        {/* RC/VC Call / Marker / Buff / Stand / Retire Target Banner */}
        {isRcCallPickable && (
          <div
            className={`absolute -top-2.5 inset-x-0 z-40 text-[10px] sm:text-[11px] font-black tracking-normal text-center py-0.5 rounded-full border shadow-md ${
              isRcRetireVariant
                ? 'bg-rose-600 border-rose-200 text-white'
                : isRcBuffVariant
                  ? 'bg-amber-600 border-amber-200 text-white'
                  : isRcStandVariant
                    ? 'bg-cyan-700 border-cyan-200 text-white'
                    : 'bg-emerald-600 border-emerald-200 text-white'
            }`}
          >
            {isRcMarkerVariant
              ? 'วางมาร์คเกอร์'
              : isRcRetireVariant
                ? 'เลือกรีไทร์'
                : isRcBuffVariant
                  ? 'เพิ่มพลัง'
                  : isRcStandVariant
                    ? 'Stand ช่องนี้'
                    : unit
                      ? 'ทับช่องนี้'
                      : 'คอลช่องนี้'}
          </div>
        )}
        {isRcDisallowed && (
          <div className="absolute -top-2 inset-x-1 z-40 bg-slate-900/95 border border-slate-500 text-slate-200 text-[9px] sm:text-[10px] font-black tracking-normal text-center py-0.5 rounded-full">
            ล็อก
          </div>
        )}

        {/* High-Contrast Target Highlight Frame on Field for Active Trigger Selection */}
        {(isPickedTriggerPower || isPickedTriggerCrit || isPickedValnout || isPickedIdosfaroCrit || isPickedBlessfavorCrit) && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-[4px] z-35 rounded-xl border-[3px] ${
              isPickedTriggerCrit || isPickedIdosfaroCrit || isPickedBlessfavorCrit
                ? 'border-rose-400 bg-rose-400/10'
                : 'border-amber-300 bg-amber-300/10'
            }`}
          >
            <span className="absolute -top-1 -left-1 w-3.5 h-3.5 border-t-[3px] border-l-[3px] border-white rounded-tl-sm" />
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 border-t-[3px] border-r-[3px] border-white rounded-tr-sm" />
            <span className="absolute -bottom-1 -left-1 w-3.5 h-3.5 border-b-[3px] border-l-[3px] border-white rounded-bl-sm" />
            <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 border-b-[3px] border-r-[3px] border-white rounded-br-sm" />
          </div>
        )}

        {/* Active Trigger Selected Badges on Unit */}
        {!isRcCallPickable && (isPickedTriggerPower || isPickedTriggerCrit || isPickedValnout || isPickedIdosfaroCrit || isPickedBlessfavorCrit) && (
          <div className="absolute -top-3.5 inset-x-0 z-45 flex items-center justify-center gap-1 pointer-events-none">
            {isPickedTriggerPower && (
              <span className="bg-amber-500 text-slate-950 border-2 border-white text-[11px] sm:text-xs font-black tracking-normal px-2.5 py-0.5 rounded-full shadow-lg">
                {myActiveTrigger?.triggerType === 'OVER' ? '+100M' : '+10K'}
              </span>
            )}
            {(isPickedTriggerCrit || isPickedIdosfaroCrit || isPickedBlessfavorCrit) && (
              <span className="bg-rose-600 text-white border-2 border-white text-[11px] sm:text-xs font-black tracking-normal px-2.5 py-0.5 rounded-full shadow-lg inline-flex items-center gap-0.5">
                <CriticalStatIcon variant="white" className="w-3 h-3 sm:w-3.5 sm:h-3.5" />+1
              </span>
            )}
            {isPickedValnout && (
              <span className="bg-cyan-600 text-white border-2 border-white text-[11px] sm:text-xs font-black tracking-normal px-2.5 py-0.5 rounded-full shadow-lg">
                D+1
              </span>
            )}
          </div>
        )}

        {unit ? (() => {
          const isVivaceStandHold = Boolean(
            vivaceChoreo &&
              vivaceChoreo.phase === 'STAND_HOLD' &&
              (isOpponent ? vivaceChoreo.attackerSide === 'OPP' : vivaceChoreo.attackerSide === 'ME') &&
              vivaceChoreo.boostZones.includes(zone)
          );
          const visualRested = unit.isRested && !isVivaceStandHold;
          const topStatusBarCount =
            (hasDragontreeMarker ? 1 : 0) +
            (bonusDrive > 0 ? 1 : 0) +
            (unit.isUnisonDressed ? 1 : 0);
          const actionBadgeTopClass =
            !isOpponent && topStatusBarCount >= 2
              ? '-top-[72px] sm:-top-[86px]'
              : !isOpponent && topStatusBarCount === 1
                ? '-top-11 sm:-top-12'
                : '-top-2';
          return (
            <div
              className={`relative z-10 w-[108px] h-[151px] min-[400px]:w-[116px] min-[400px]:h-[162px] sm:w-[140px] sm:h-[196px] lg:w-[156px] lg:h-[218px] flex flex-col items-center justify-center ${
                slidingRcSlots[`${isOpponent ? 'opp' : 'me'}:${zone}`] ? 'opacity-0' : 'opacity-100'
              }`}
            >
              {/* Rest state indicator */}
              {visualRested && (
                <div
                  key={`rest-${unit.instanceId}`}
                  className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center animate-rest-overlay"
                >
                  <span className="text-sm min-[400px]:text-base sm:text-xl lg:text-2xl font-black text-rose-100 bg-slate-950/90 px-3 sm:px-4 lg:px-5 py-1 sm:py-1.5 rounded-lg border-2 border-rose-500/80 uppercase tracking-[0.14em] shadow-[0_4px_16px_rgba(0,0,0,0.85)]">
                    REST
                  </span>
                </div>
              )}

              {/* Intercept badge */}
              {interceptItem && (
                <div className={`absolute ${actionBadgeTopClass} inset-x-0 z-40 bg-emerald-600 border border-emerald-200 text-white text-[10px] sm:text-[11px] font-black tracking-normal text-center py-0.5 rounded-full shadow-lg flex items-center justify-center gap-0.5`}>
                  <ShieldStatIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> +{interceptItem.shield / 1000}k
                </div>
              )}

              {/* Booster badge */}
              {isBooster && (
                <div className={`absolute ${actionBadgeTopClass} inset-x-0 z-40 bg-amber-500 border border-yellow-200 text-slate-950 text-[10px] sm:text-[11px] font-black tracking-normal text-center py-0.5 rounded-full shadow-md flex items-center justify-center gap-0.5`}>
                  <Zap className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-black" /> บูสต์
                </div>
              )}

              {/* Attacker badge */}
              {isAttacker && (
                <div className={`absolute ${actionBadgeTopClass} inset-x-0 z-40 bg-amber-600 border border-amber-200 text-white text-[10px] sm:text-[11px] font-black tracking-normal text-center py-0.5 rounded-full shadow-md flex items-center justify-center gap-0.5`}>
                  <Swords className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> ตี
                </div>
              )}

              {/* Column Swap badges */}
              {isSwapOrigin && (
                <div className={`absolute ${actionBadgeTopClass} inset-x-0 z-40 bg-cyan-700 border border-cyan-200 text-white text-[10px] sm:text-[11px] font-black tracking-normal text-center py-0.5 rounded-full shadow-md`}>
                  สลับนี้
                </div>
              )}
              {isSwapPartner && (
                <div className={`absolute ${actionBadgeTopClass} inset-x-0 z-40 bg-cyan-600 border border-cyan-200 text-white text-[10px] sm:text-[11px] font-black tracking-normal text-center py-0.5 rounded-full shadow-md`}>
                  สลับ
                </div>
              )}

              <div className={`w-full h-full flex items-center justify-center relative ${isOpponent ? 'rotate-180' : ''}`}>
                <CardView
                  key={unit.instanceId}
                  card={unit.card}
                  unit={unit}
                  size="board"
                  fillParent
                  isSelected={isAttacker || isBooster}
                  isRested={visualRested}
                  minimalBattleView
                  showPower={false}
                  onLongPress={() => setInspectCard({ card: unit.card, unit, isOpponent })}
                />

                {/* Extra-Large Full-Width Top Status Stack (Dragontree Marker, DRIVE +N, UnisonDress) matching Power Bar */}
                {topStatusBarCount > 0 && (
                  <div className="pointer-events-none absolute -top-3 sm:-top-3.5 inset-x-[-4px] sm:inset-x-[-6px] z-35 flex flex-col gap-0.5">
                    {unit.isUnisonDressed && (
                      <div
                        className="w-full rounded-lg border-2 border-emerald-200 bg-gradient-to-r from-emerald-700 to-teal-700 px-1.5 py-0.5 sm:py-1 text-center text-[14px] min-[400px]:text-[15px] sm:text-[17px] lg:text-[19px] font-black leading-tight tracking-normal text-white [-webkit-text-stroke:0.35px_currentColor] drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] shadow-[0_4px_14px_rgba(0,0,0,0.92)] whitespace-nowrap"
                        title="ยูนิตนี้อยู่ในสภาพ <UnisonDress>"
                      >
                        UnisonDress
                      </div>
                    )}
                    {bonusDrive > 0 && (
                      <div className="w-full rounded-lg border-2 border-cyan-200 bg-sky-700 px-1.5 py-0.5 sm:py-1 text-center text-[14px] min-[400px]:text-[15px] sm:text-[17px] lg:text-[19px] font-black leading-tight tracking-normal text-white [-webkit-text-stroke:0.35px_currentColor] drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] shadow-[0_4px_14px_rgba(0,0,0,0.92)] tabular-nums whitespace-nowrap">
                        DRIVE +{bonusDrive}
                      </div>
                    )}
                    {hasDragontreeMarker && (
                      <div
                        className={`w-full rounded-lg border-2 px-1.5 py-0.5 sm:py-1 text-center text-[14px] min-[400px]:text-[15px] sm:text-[17px] lg:text-[19px] font-black leading-tight tracking-normal [-webkit-text-stroke:0.35px_currentColor] drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] shadow-[0_4px_14px_rgba(0,0,0,0.92)] whitespace-nowrap ${
                          dragontreeAuraActive
                            ? 'border-emerald-300 bg-emerald-700 text-white'
                            : 'border-emerald-400 bg-emerald-950/96 text-emerald-100'
                        }`}
                      >
                        {dragontreeAuraActive ? 'พฤกษา +5K' : 'พฤกษามังกร'}
                      </div>
                    )}
                  </div>
                )}

                {/* Full-Width High-Contrast Power & Critical Badge (Inside rotate-180 wrapper so Opponent bar sits upside-down at card bottom) */}
                <div
                  className={`absolute -bottom-3 sm:-bottom-3.5 inset-x-[-4px] sm:inset-x-[-6px] z-30 rounded-lg px-1.5 py-1 sm:py-1.5 flex flex-col items-center justify-center gap-0.5 tabular-nums shadow-[0_5px_16px_rgba(0,0,0,0.92)] ${
                    isPersonaBoosted
                      ? 'bg-amber-950/96 border-2 border-yellow-400 text-yellow-300'
                      : 'bg-[#060d1c]/96 border-2 border-sky-400 text-white'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1 leading-none w-full">
                    <PowerStatIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0" />
                    <span
                      className={`font-black leading-none tracking-tight ${
                        displayedPower >= 1000000
                          ? 'text-[19px] min-[400px]:text-[20px] sm:text-[22px] lg:text-[24px]'
                          : displayedPower >= 100000
                            ? 'text-[17px] min-[400px]:text-[19px] sm:text-[21px] lg:text-[23px]'
                            : 'text-[21px] min-[400px]:text-[23px] sm:text-[24px] lg:text-[26px]'
                      } ${isPersonaBoosted ? 'text-yellow-300' : 'text-white'}`}
                    >
                      {displayedPower >= 1000000
                        ? `${Math.round(displayedPower / 1000000)}M`
                        : displayedPower.toLocaleString()}
                    </span>
                    {isPersonaBoosted && (
                      <span className="hidden sm:inline text-[8px] bg-yellow-400 text-slate-950 px-1 rounded font-black leading-none py-0.5">
                        +10K
                      </span>
                    )}
                  </div>
                  <div
                    className={`flex items-center justify-center gap-1 leading-none text-[15px] min-[400px]:text-[16px] sm:text-[18px] font-black ${
                      displayedCritical > 1 ? 'text-yellow-300' : 'text-sky-100'
                    }`}
                  >
                    <CriticalStatIcon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                    <span>{displayedCritical}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })() : (showFaintCallCircle || isRcPickedForRetire) ? (
          <span className="relative z-10 mt-8 sm:mt-16 text-[8px] sm:text-[9px] font-black tracking-wider text-slate-200/85 bg-slate-950/65 px-1.5 sm:px-2 py-0.5 rounded uppercase">
            {label}
          </span>
        ) : null}

        {/* Enlarged SOUL N Pill Positioned Symmetrically Between VC and Back-Center Boost */}
        {isVanguard && (
          isOpponent ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOppSoulModalOpen(true);
              }}
              className="absolute -top-[66px] sm:-top-[76px] lg:-top-[82px] left-1/2 -translate-x-1/2 z-40 min-h-[38px] sm:min-h-[44px] px-4 sm:px-5 py-1.5 sm:py-2 rounded-full bg-slate-950/95 hover:bg-amber-950 border-2 border-amber-500/85 text-amber-300 text-[15px] sm:text-[18px] font-black tabular-nums whitespace-nowrap shadow-[0_4px_14px_rgba(0,0,0,0.85)] flex items-center gap-1.5 cursor-pointer transition-colors"
              title={`เปิดดู Soul คู่แข่ง ${ownerSoulCount} ใบ (ไม่ซ้ำ ${countDistinctSoulNames(opponent?.soul)} ชื่อ)`}
            >
              <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 shrink-0" />
              <span>SOUL {ownerSoulCount}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSoulModalOpen(true);
              }}
              className="absolute -bottom-[56px] sm:-bottom-[66px] lg:-bottom-[70px] left-1/2 -translate-x-1/2 z-40 min-h-[38px] sm:min-h-[44px] px-4 sm:px-5 py-1.5 sm:py-2 rounded-full bg-slate-950/95 hover:bg-amber-950 border-2 border-amber-400/90 text-amber-300 text-[15px] sm:text-[18px] font-black tabular-nums whitespace-nowrap shadow-[0_4px_14px_rgba(0,0,0,0.85)] flex items-center gap-1.5 cursor-pointer transition-colors"
              title={`เปิดดู Soul ทั้งหมด ${ownerSoulCount} ใบ (ไม่ซ้ำ ${countDistinctSoulNames(me.soul)} ชื่อ)`}
            >
              <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 shrink-0" />
              <span>SOUL {ownerSoulCount}</span>
            </button>
          )
        )}
      </div>
    );
  };

  // Phase rail entries matching Dear Days screenshot
  const phaseRailItems: { key: string; label: string; active: boolean }[] = [
    { key: 'STAND', label: 'STAND', active: currentPhase === 'STAND_DRAW' },
    { key: 'DRAW', label: 'DRAW', active: currentPhase === 'STAND_DRAW' },
    { key: 'RIDE', label: 'RIDE', active: currentPhase === 'RIDE' },
    { key: 'MAIN', label: 'MAIN', active: currentPhase === 'MAIN' },
    { key: 'BATTLE', label: 'BATTLE', active: currentPhase === 'BATTLE' },
    { key: 'END', label: 'END', active: currentPhase === 'END' },
  ];

  const activeAttackStepLabel =
    currentAttack?.step === 'GUARD_STEP'
      ? 'GUARD STEP'
      : currentAttack?.step === 'DRIVE_STEP'
        ? 'DRIVE STEP'
        : currentAttack?.step === 'DAMAGE_STEP'
          ? 'DAMAGE STEP'
          : currentAttack
            ? 'ATTACK STEP'
            : null;

  const oppTopDropCard = opponent?.drop && opponent.drop.length > 0 ? opponent.drop[opponent.drop.length - 1] : null;
  const myTopDropCard = me.drop.length > 0 ? me.drop[me.drop.length - 1] : null;
  const myOrdersOnly = me.orderZone.filter((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma');
  const oppOrdersOnly = opponent?.orderZone.filter((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma') || [];

  return (
    <div className="relative h-[100dvh] w-full bg-[#030712] text-slate-100 flex flex-col font-sans select-none overflow-hidden">
      {/* ================= TOP APP BAR ================= */}
      <header className="shrink-0 z-40 bg-slate-950/95 border-b border-cyan-950/70 px-2 sm:px-3 py-1 sm:py-1.5 flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
          <div className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-700 flex items-center justify-center font-black text-[10px] sm:text-xs text-white shadow-md shadow-cyan-600/30">
            VG
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 min-w-0">
              <h1 className="truncate text-[11px] sm:text-sm font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-amber-300">
                Cardfight!! Vanguard overDress
              </h1>
              {isTestMode && (
                <span className="shrink-0 px-1 sm:px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 text-[8px] sm:text-[9px] font-black uppercase tracking-wider inline-flex items-center gap-0.5 sm:gap-1">
                  <FlaskConical className="w-2.5 h-2.5" />
                  <span className="sm:hidden">TEST</span>
                  <span className="hidden sm:inline">TEST MODE</span>
                </span>
              )}
            </div>
            <span className="block truncate text-[9px] sm:text-[10px] text-slate-400 tabular-nums">
              Turn {roomState.currentTurn} · {isMyTurn ? 'เทิร์นของคุณ' : `เทิร์นของ ${opponent?.name || 'คู่ต่อสู้'}`} ({currentPhase})
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {isTestMode && (
            <button
              type="button"
              onClick={() => setTestClonerTarget('SOUL')}
              className="px-1.5 sm:px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/70 text-cyan-200 text-[10px] sm:text-xs font-black flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors"
              title="โคลนการ์ดเข้า Soul หรือ Damage Zone (Sandbox)"
            >
              <Copy className="w-3 h-3 shrink-0" />
              <span className="sm:hidden">โคลน</span>
              <span className="hidden sm:inline">โคลนการ์ด</span>
            </button>
          )}

          {/* Performance / Smooth Mode Toggle */}
          {onChangePerformanceMode && (() => {
            const isSmoothNow = resolveEffectiveSmoothMode(performanceMode);
            const nextMode: PerformanceMode =
              performanceMode === 'AUTO'
                ? 'SMOOTH'
                : performanceMode === 'SMOOTH'
                  ? 'HIGH'
                  : 'AUTO';
            const modeLabel =
              performanceMode === 'AUTO'
                ? isSmoothNow
                  ? 'ลื่น (Auto)'
                  : 'Auto'
                : performanceMode === 'SMOOTH'
                  ? 'โหมดลื่น'
                  : 'ภาพเต็ม';
            return (
              <button
                type="button"
                onClick={() => onChangePerformanceMode(nextMode)}
                aria-label="สลับโหมดกราฟิก"
                title="สลับโหมดกราฟิก: อัตโนมัติ / โหมดลื่นบนมือถือ / ภาพเอฟเฟกต์เต็ม"
                className={`min-h-[36px] px-2 py-1 rounded-lg border text-[10px] font-black flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
                  isSmoothNow
                    ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300'
                    : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-300'
                }`}
              >
                <Zap className="w-3.5 h-3.5 sm:w-3 sm:h-3 shrink-0" />
                <span className="hidden sm:inline">{modeLabel}</span>
              </button>
            );
          })()}

          <button
            type="button"
            onClick={() => setLogsOpen(true)}
            aria-label="บันทึกการต่อสู้"
            className="min-h-[36px] px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs flex items-center gap-1 cursor-pointer whitespace-nowrap"
            title="บันทึกการต่อสู้"
          >
            <MessageSquare className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="hidden sm:inline">Logs</span>
          </button>

          <button
            type="button"
            onClick={toggleBgm}
            aria-label={isBgmMuted ? 'เปิดเพลงพื้นหลัง (BGM)' : 'ปิดเพลงพื้นหลัง (BGM)'}
            className={`min-h-[36px] px-2 py-1 rounded-lg border text-xs flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
              isBgmMuted
                ? 'bg-slate-900 border-slate-800 text-rose-400 hover:border-slate-700'
                : 'bg-cyan-950/70 border-cyan-500/50 text-cyan-300 hover:border-cyan-400'
            }`}
            title={isBgmMuted ? 'เปิดเพลงพื้นหลัง (BGM)' : 'ปิดเพลงพื้นหลัง (BGM)'}
          >
            <Music className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden md:inline text-[10px] font-black">{isBgmMuted ? 'BGM OFF' : 'BGM'}</span>
          </button>

          <button
            type="button"
            onClick={toggleSound}
            aria-label={isMuted ? 'เปิดเสียงเอฟเฟกต์' : 'ปิดเสียงเอฟเฟกต์'}
            className="min-h-[36px] min-w-[36px] p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
            title={isMuted ? 'เปิดเสียงเอฟเฟกต์' : 'ปิดเสียงเอฟเฟกต์'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
          </button>

          <button
            type="button"
            onClick={() => setLeaveConfirmOpen(true)}
            title={isTestMode ? 'กลับหน้าล็อบบี้' : 'ออกจากแมตช์'}
            className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-rose-950/75 border border-rose-700/80 hover:bg-rose-900/70 text-rose-200 text-[10px] sm:text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            {isTestMode ? <Home className="w-3.5 h-3.5 shrink-0" /> : <Flag className="w-3.5 h-3.5 shrink-0" />}
            <span>{isTestMode ? 'ล็อบบี้' : 'ออก'}</span>
          </button>
        </div>
      </header>

      {/* ================= MAIN ARENA / FULL-BLEED SPLIT PLAYMATS + 100dvh AUTO-FIT ================= */}
      <main
        ref={arenaViewportRef}
        style={{ paddingBottom: `${handClearancePx}px` }}
        className="flex-1 min-h-0 flex flex-col p-0 sm:p-1 w-full gap-0.5 sm:gap-1 overflow-hidden overscroll-none"
      >
        <section
          className="relative w-full mx-auto my-auto rounded-none sm:rounded-2xl border-y sm:border border-cyan-500/35 shadow-[0_0_40px_rgba(14,165,233,0.16)] overflow-hidden bg-slate-950 px-0 py-0.5 sm:py-1.5 shrink-0"
          style={{
            opacity: arenaLayoutFit.logicalWidth > 0 ? 1 : 0,
            width: arenaLayoutFit.sectionWidth > 0 ? `${arenaLayoutFit.sectionWidth}px` : undefined,
            height:
              arenaLayoutFit.naturalHeight > 0
                ? `${Math.ceil(arenaLayoutFit.naturalHeight * arenaLayoutFit.scale)}px`
                : undefined,
          }}
        >
          {/* ================= VIEWPORT-SCALE TRIGGER PANEL OVER UPPER OPPONENT HALF (1:1 SCALE) ================= */}
          {roomState.activeTrigger && (() => {
            const trig = roomState.activeTrigger;
            const trigMeta = getTriggerIconMeta(trig.triggerType);
            const trigCard = trig.triggerCard;
            const recField = roomState.players[trig.recipientPlayerId];

            if (trig.recipientPlayerId !== myPlayerId) {
              return null;
            }

            const isDmgCheck = Boolean(trig.isDamageCheck);
            const isOverTrigger = trig.triggerType === 'OVER';
            const isValnout = isOverTrigger && !isDmgCheck && (trigCard.id === 'ot-valnout' || trigCard.name.includes('วอลเนาท์'));
            const isIdosfaro = isOverTrigger && !isDmgCheck && (trigCard.id === 'ot-idosfaro' || trigCard.name.includes('อิดอสฟาโร'));
            const isEldobreath = isOverTrigger && !isDmgCheck && (trigCard.id === 'bg-tr-eldobreath' || trigCard.name.includes('เอล่า') || trigCard.name.includes('กองยานสุริยะ'));
            const isBlessfavor = isOverTrigger && !isDmgCheck && isBlessfavorOt(trigCard);
            const isDragonOt =
              isOverTrigger &&
              !isDmgCheck &&
              (trigCard.nation === 'Dragon Empire' ||
                (!isValnout && !isIdosfaro && !isEldobreath && !isBlessfavor && recField?.nation === 'Dragon Empire' && trigCard.nation === 'None'));
            const standingRgs = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).filter(
              (z) => {
                const u = recField?.rearguards[z as keyof typeof recField.rearguards];
                return u && !u.isRested;
              }
            );
            const zoneCodeLabel = (z?: UnitZone) => {
              if (!z) return '—';
              if (z === 'VC') return 'VC';
              return z
                .replace('RC_FRONT_', 'F')
                .replace('RC_BACK_', 'B')
                .replace('LEFT', 'L')
                .replace('RIGHT', 'R')
                .replace('CENTER', 'C');
            };
            const allCandidateZones: UnitZone[] = [
              'VC',
              'RC_FRONT_LEFT',
              'RC_FRONT_RIGHT',
              'RC_BACK_LEFT',
              'RC_BACK_CENTER',
              'RC_BACK_RIGHT',
            ];
            const candidateUnits = allCandidateZones
              .map((z) => ({ zone: z, unit: getUnit(me, z) }))
              .filter((entry): entry is { zone: UnitZone; unit: FieldUnit } => Boolean(entry.unit))
              .filter((entry) => {
                if (
                  trig.triggerType === 'OVER' &&
                  triggerFieldTargetMode === 'SECONDARY' &&
                  isValnout
                ) {
                  return entry.zone !== 'VC' && !entry.unit.isRested;
                }
                return true;
              });
            const activeSelectedZone: UnitZone | undefined =
              trig.triggerType === 'CRITICAL'
                ? triggerStep === 'POWER'
                  ? triggerPowerZone
                  : triggerCritZone
                : isBlessfavor
                  ? triggerStep === 'POWER'
                    ? triggerPowerZone
                    : triggerBlessfavorCritZone
                  : trig.triggerType === 'OVER' && triggerFieldTargetMode === 'SECONDARY'
                    ? isValnout
                      ? triggerValnoutZone
                      : isIdosfaro
                        ? triggerIdosfaroCritZone
                        : triggerPowerZone
                    : triggerPowerZone;

            const handleSelectUnitFromTabloid = (zone: UnitZone) => {
              if (isUiInputLocked) return;
              soundFx.playCardPlace();
              if (trig.triggerType === 'CRITICAL') {
                if (triggerStep === 'POWER') setTriggerPowerZone(zone);
                else setTriggerCritZone(zone);
              } else if (isBlessfavor) {
                if (triggerStep === 'POWER') setTriggerPowerZone(zone);
                else setTriggerBlessfavorCritZone(zone);
              } else if (trig.triggerType === 'OVER' && triggerFieldTargetMode === 'SECONDARY') {
                if (isValnout && zone !== 'VC') setTriggerValnoutZone(zone);
                else if (isIdosfaro) setTriggerIdosfaroCritZone(zone);
                else setTriggerPowerZone(zone);
              } else if (trig.triggerType !== 'FRONT') {
                setTriggerPowerZone(zone);
              }
            };

            const tabloidHeaderTitle: React.ReactNode =
              trig.triggerType === 'CRITICAL' ? (
                triggerStep === 'POWER' ? (
                  'Trigger: เลือกยูนิตฝั่งเรา · พลัง +10,000'
                ) : (
                  <span className="inline-flex items-center gap-1">
                    Trigger: เลือกยูนิตฝั่งเรา · <CriticalStatIcon className="w-4 h-4" />+1 Critical
                  </span>
                )
              ) : trig.triggerType === 'FRONT' ? (
                'Trigger: แถวหน้าฝั่งเรา · พลัง +10,000'
              ) : trig.triggerType === 'OVER' ? (
                isBlessfavor ? (
                  triggerStep === 'POWER' ? (
                    'Over Trigger: เลือกยูนิตฝั่งเรา · พลัง +100M'
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      Over Trigger: เลือกยูนิตฝั่งเรา · <CriticalStatIcon className="w-4 h-4" />+1 Critical
                    </span>
                  )
                ) : triggerFieldTargetMode === 'SECONDARY' ? (
                  isValnout ? (
                    'Over Trigger: เลือก RG เพื่อ Stand & +1 Drive'
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      Over Trigger: เลือกยูนิตฝั่งเรา · <CriticalStatIcon className="w-4 h-4" />+1 Critical
                    </span>
                  )
                ) : (
                  'Over Trigger: เลือกยูนิตฝั่งเรา · พลัง +100M'
                )
              ) : (
                'Trigger: เลือกยูนิตฝั่งเรา · พลัง +10,000'
              );

            const trigCardImgUrl = resolveCardImageUrl(trigCard.image);
            const trigCardImgFailed = !trigCardImgUrl || isImageUrlFailed(trigCardImgUrl);

            return (
              <div className="pointer-events-none absolute top-1.5 sm:top-3 inset-x-1.5 sm:inset-x-4 bottom-[50%] z-[48] flex items-center justify-center">
                <div className="pointer-events-auto w-full max-w-[740px] max-h-full rounded-2xl bg-slate-950 border-2 border-amber-400/90 p-3 sm:p-4 shadow-2xl flex flex-col justify-start gap-2 sm:gap-2.5 overflow-y-auto overflow-x-hidden">
                  {/* Header Row: Direct Trigger Card Artwork + Symbol + Title & Subtitle */}
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0 shrink-0">
                    <div
                      onClick={() => setInspectCard({ card: trigCard })}
                      className="w-[52px] h-[73px] min-[400px]:w-[58px] min-[400px]:h-[81px] sm:w-[74px] sm:h-[103px] rounded-xl border-2 border-amber-400/90 overflow-hidden shrink-0 cursor-pointer bg-slate-900"
                      title="แตะเพื่อดูรายละเอียดทริกเกอร์"
                    >
                      {!trigCardImgFailed && trigCardImgUrl ? (
                        <img
                          src={trigCardImgUrl}
                          alt={trigCard.name}
                          referrerPolicy="no-referrer"
                          loading="eager"
                          decoding="sync"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-1 text-center bg-slate-900">
                          <span className="text-[9px] font-black text-amber-300 leading-tight line-clamp-3">{trigCard.name}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <div className="flex items-center gap-2 min-w-0">
                        {trigMeta && !failedTriggerIconSrcs[trigMeta.src] && (
                          <img
                            src={resolveCardImageUrl(trigMeta.src) ?? trigMeta.src}
                            alt={trigMeta.shortLabel}
                            referrerPolicy="no-referrer"
                            loading="eager"
                            decoding="sync"
                            onError={() =>
                              setFailedTriggerIconSrcs((curr) =>
                                curr[trigMeta.src] ? curr : { ...curr, [trigMeta.src]: true }
                              )
                            }
                            className="w-7 h-7 sm:w-9 sm:h-9 object-contain shrink-0 drop-shadow-[0_2px_10px_rgba(251,191,36,0.55)]"
                          />
                        )}
                        <h3 className="text-sm min-[400px]:text-base sm:text-lg font-black text-white leading-tight truncate">
                          {tabloidHeaderTitle}
                        </h3>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-200 font-semibold leading-snug">
                        จิ้มรหัสช่องด้านล่างหรือแตะการ์ดบนสนาม
                        {trig.triggerType === 'HEAL'
                          ? ' · (หลังยืนยันจะเลือกฮีล)'
                          : trig.triggerType === 'DRAW'
                            ? ' · จั่วเพิ่ม 1 ใบ'
                            : isEldobreath
                              ? ' · แถวหน้า Power & Crit x2'
                              : isDragonOt
                                ? ' · VG Stand อีกครั้ง'
                                : isBlessfavor
                                  ? ' · จั่วรวม 2 ใบ · แถวหน้า +10,000 · +1 Crit · ฮีล 1'
                                  : isDmgCheck && trig.triggerType === 'OVER'
                                    ? ' · Damage OT จั่ว 1 ใบ'
                                    : ''}
                      </p>
                    </div>
                  </div>

                  {/* Compact Non-Overlapping Zone-Code Unit Buttons (VC, FL, FR, BL, BC, BR) */}
                  {trig.triggerType !== 'FRONT' && (
                    <div className="flex flex-col gap-1.5 shrink-0">
                      <div className="flex items-center flex-wrap gap-1.5 sm:gap-2">
                        {candidateUnits.map((entry) => {
                          const isSelectedUnit = activeSelectedZone === entry.zone;
                          const zoneTag = zoneCodeLabel(entry.zone);
                          return (
                            <button
                              key={`trig-pill-${entry.zone}`}
                              type="button"
                              disabled={isUiInputLocked}
                              onClick={() => handleSelectUnitFromTabloid(entry.zone)}
                              title={entry.unit.card.name}
                              className={`shrink-0 min-h-[34px] sm:min-h-[38px] min-w-[46px] sm:min-w-[54px] rounded-xl border-2 px-3 sm:px-3.5 py-1 flex items-center justify-center cursor-pointer ${
                                isSelectedUnit
                                  ? 'border-amber-400 bg-amber-400 text-slate-950'
                                  : 'border-slate-600/80 bg-slate-900 hover:border-cyan-400/80 text-cyan-200'
                              }`}
                            >
                              <span className="text-xs sm:text-sm font-black tracking-wide whitespace-nowrap">
                                {zoneTag}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* OverTrigger Extra Mode Toggles & Idosfaro Drop Row */}
                      {trig.triggerType === 'OVER' && !isDmgCheck && (isValnout || isIdosfaro) && (
                        <div className="flex flex-col gap-1 border-t border-amber-500/30 pt-1.5">
                          <div className="flex items-center gap-1.5 flex-wrap text-xs">
                            <button
                              type="button"
                              onClick={() => setTriggerFieldTargetMode('POWER')}
                              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                                triggerFieldTargetMode === 'POWER'
                                  ? 'bg-amber-400 text-slate-950'
                                  : 'bg-slate-800 text-slate-300'
                              }`}
                            >
                              +100M ({zoneCodeLabel(triggerPowerZone)})
                            </button>
                            {isValnout ? (
                              standingRgs.length > 0 ? (
                                <button
                                  type="button"
                                  onClick={() => setTriggerFieldTargetMode('SECONDARY')}
                                  className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                                    triggerFieldTargetMode === 'SECONDARY'
                                      ? 'bg-cyan-400 text-slate-950'
                                      : 'bg-slate-800 text-slate-300'
                                  }`}
                                >
                                  RG Stand+Drive ({zoneCodeLabel(triggerValnoutZone)})
                                </button>
                              ) : (
                                <span className="text-[11px] text-orange-200 font-semibold">
                                  ไม่มี RG Stand (จะจั่ว 1 &amp; เลือกคอลจากมือ)
                                </span>
                              )
                            ) : (
                              <button
                                type="button"
                                onClick={() => setTriggerFieldTargetMode('SECONDARY')}
                                className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer inline-flex items-center gap-1 ${
                                  triggerFieldTargetMode === 'SECONDARY'
                                    ? 'bg-rose-400 text-slate-950'
                                    : 'bg-slate-800 text-slate-300'
                                }`}
                              >
                                <CriticalStatIcon
                                  variant={triggerFieldTargetMode === 'SECONDARY' ? 'dark' : 'gold'}
                                  className="w-3.5 h-3.5"
                                />
                                <span>+1 ({zoneCodeLabel(triggerIdosfaroCritZone)})</span>
                              </button>
                            )}
                          </div>

                          {isIdosfaro && recField && recField.drop.length > 0 && (
                            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                              <span className="text-[11px] font-bold text-cyan-300 shrink-0">เก็บจาก Drop:</span>
                              {recField.drop.map((dCard, dIdx) => {
                                const dImg = resolveCardImageUrl(dCard.image);
                                const dFailed = !dImg || isImageUrlFailed(dImg);
                                return (
                                  <button
                                    key={`ot-drop-${dCard.id}-${dIdx}`}
                                    type="button"
                                    onClick={() => setTriggerIdosfaroDropIdx(dIdx)}
                                    className={`shrink-0 p-0.5 rounded border text-left cursor-pointer ${
                                      triggerIdosfaroDropIdx === dIdx
                                        ? 'border-cyan-400 bg-cyan-500/20 ring-1 ring-cyan-400'
                                        : 'border-slate-700 bg-slate-900'
                                    }`}
                                    title={dCard.name}
                                  >
                                    <div className="w-7 h-10 rounded overflow-hidden bg-slate-950">
                                      {!dFailed && dImg ? (
                                        <img
                                          src={dImg}
                                          alt={dCard.name}
                                          referrerPolicy="no-referrer"
                                          loading="eager"
                                          decoding="sync"
                                          className="w-full h-full object-cover"
                                        />
                                      ) : (
                                        <div className="w-full h-full flex items-center justify-center text-[7px] font-bold text-slate-300 text-center px-0.5">
                                          {dCard.name}
                                        </div>
                                      )}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Bottom Full-Width Confirm CTA (Zone Code Only, Guaranteed Clear Separation) */}
                  <div className="flex items-center gap-2.5 w-full min-w-0 pt-0.5 shrink-0">
                    {trig.triggerType === 'CRITICAL' || isBlessfavor ? (
                      triggerStep === 'POWER' ? (
                        <button
                          type="button"
                          disabled={isUiInputLocked}
                          onClick={() => {
                            if (isUiInputLocked) return;
                            soundFx.playCardPlace();
                            setTriggerStep('CRIT');
                          }}
                          className="w-full min-w-0 min-h-[42px] py-2 sm:py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 disabled:opacity-60 text-slate-950 font-black text-sm sm:text-base shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Check className="w-5 h-5 stroke-[3] shrink-0" />
                          <span className="truncate">
                            {isBlessfavor
                              ? `ตกลง (+100M · ${zoneCodeLabel(triggerPowerZone)})`
                              : `ตกลง (+10,000 · ${zoneCodeLabel(triggerPowerZone)})`}
                          </span>
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={isUiInputLocked}
                            onClick={() => setTriggerStep('POWER')}
                            className="min-h-[42px] px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-sm sm:text-base cursor-pointer shrink-0"
                          >
                            ย้อน
                          </button>
                          <button
                            type="button"
                            disabled={isUiInputLocked}
                            onClick={() => {
                              if (isUiInputLocked) return;
                              const trigKey = `${trig.triggerCard.id}-${roomState.currentTurn}-${roomState.currentAttack?.remainingDrives ?? 'dmg'}`;
                              if (submittedTriggerKeyRef.current === trigKey) return;
                              submittedTriggerKeyRef.current = trigKey;
                              soundFx.playCardPlace();
                              if (isBlessfavor) {
                                onAction({
                                  type: 'RESOLVE_TRIGGER_TARGET',
                                  powerZone: triggerPowerZone,
                                  overTriggerSecondaryZone: triggerBlessfavorCritZone,
                                });
                              } else {
                                onAction({
                                  type: 'RESOLVE_TRIGGER_TARGET',
                                  powerZone: triggerPowerZone,
                                  criticalZone: triggerCritZone,
                                });
                              }
                            }}
                            className="flex-1 min-w-0 min-h-[42px] py-2 sm:py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-500 to-amber-400 hover:brightness-110 disabled:opacity-60 text-slate-950 font-black text-sm sm:text-base shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <Check className="w-5 h-5 stroke-[3] shrink-0" />
                            <span className="truncate inline-flex items-center gap-1">
                              <span>ยืนยัน (</span>
                              <CriticalStatIcon variant="dark" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                              <span>
                                +1 ·{' '}
                                {zoneCodeLabel(
                                  isBlessfavor ? triggerBlessfavorCritZone : triggerCritZone
                                )}
                                )
                              </span>
                            </span>
                          </button>
                        </>
                      )
                    ) : (
                      <button
                        type="button"
                        disabled={isUiInputLocked}
                        onClick={() => {
                          if (isUiInputLocked) return;
                          const trigKey = `${trig.triggerCard.id}-${roomState.currentTurn}-${roomState.currentAttack?.remainingDrives ?? 'dmg'}`;
                          if (submittedTriggerKeyRef.current === trigKey) return;
                          submittedTriggerKeyRef.current = trigKey;
                          soundFx.playCardPlace();
                          onAction({
                            type: 'RESOLVE_TRIGGER_TARGET',
                            powerZone: trig.triggerType === 'FRONT' ? 'VC' : triggerPowerZone,
                            overTriggerSecondaryZone: isValnout
                              ? triggerValnoutZone
                              : isIdosfaro
                                ? triggerIdosfaroCritZone
                                : undefined,
                            overTriggerDropIndex: isIdosfaro ? triggerIdosfaroDropIdx : undefined,
                          });
                        }}
                        className="w-full min-w-0 min-h-[42px] py-2 sm:py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 disabled:opacity-60 text-slate-950 font-black text-sm sm:text-base shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Check className="w-5 h-5 stroke-[3] shrink-0" />
                        <span className="truncate">
                          {trig.triggerType === 'FRONT'
                            ? 'ยืนยัน (แถวหน้า +10,000)'
                            : `ยืนยัน (${zoneCodeLabel(triggerPowerZone)})`}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Layer 1: Constant Panoramic Width + Fit Scale */}
          <div
            style={{
              width:
                arenaLayoutFit.logicalWidth > 0
                  ? `${arenaLayoutFit.logicalWidth}px`
                  : `${getArenaMinLogicalWidth(typeof window !== 'undefined' ? window.innerWidth : 960)}px`,
              maxWidth: 'none',
              transform: `scale(${arenaLayoutFit.scale})`,
              transformOrigin: 'top left',
            }}
          >
            {/* Layer 2: Single Unified GPU Camera Zoom Container (< 4096px texture ceiling, consistent 3D primitive) */}
            <div
              ref={layer2ZoomContainerRef}
              className="relative"
              style={{
                transform:
                  checkCameraZoomSide && isZoomEngaged && !isRevealZoomingOut
                    ? 'scale(2.5) translateZ(0)'
                    : 'scale(1) translateZ(0)',
                transformOrigin: checkZoomOriginRef.current,
                transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
                backfaceVisibility: 'hidden',
              }}
            >
              {/* ================= MAIN BOARD: LEFT PHASE RAIL (DESKTOP) + SPLIT PLAYMATS ================= */}
              <div ref={arenaContentMeasureRef} className="relative z-10 flex items-stretch gap-2 sm:gap-3">
              {/* LEFT SIDEBAR: TURN + VERTICAL PHASE RAIL + BOTTOM-LEFT PLAYER HUD */}
              <aside className="hidden md:flex md:w-[144px] shrink-0 flex-col justify-between gap-2.5">
                {/* Turn & Phase Stepper */}
                <div className="bg-slate-950/85 border border-cyan-500/40 rounded-xl overflow-hidden shadow-lg">
                  <div className="bg-gradient-to-r from-cyan-950/90 via-slate-900 to-slate-950 border-b border-cyan-400/40 px-2.5 py-2">
                    <span className="text-[9px] font-black tracking-widest text-cyan-300 uppercase block leading-none">
                      {isMyTurn ? 'PLAYER TURN' : 'OPPONENT TURN'}
                    </span>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-[10px] font-bold text-slate-400">TURN</span>
                      <span className="text-xl font-black tabular-nums text-white leading-none">
                        {roomState.currentTurn}
                      </span>
                    </div>
                  </div>

                  <div className="p-1.5 flex flex-col gap-1">
                    {phaseRailItems.map((item) => (
                      <div
                        key={item.key}
                        className={`px-2 py-1 rounded-lg transition-colors duration-150 flex items-center justify-between ${
                          item.active
                            ? 'bg-gradient-to-r from-rose-600/80 via-amber-500/35 to-transparent border-l-4 border-amber-300 text-white shadow'
                            : 'text-slate-500'
                        }`}
                      >
                        <span
                          className={`text-xs font-black tracking-wider uppercase ${
                            item.active ? 'text-white' : 'text-slate-500'
                          }`}
                        >
                          {item.label}
                        </span>
                        {item.active && (
                          <span className="text-[8px] font-black text-amber-300">◀</span>
                        )}
                      </div>
                    ))}
                    {activeAttackStepLabel && (
                      <div className="mt-1 px-2 py-1 rounded bg-amber-500/20 border border-amber-400/60 text-[9px] font-black text-amber-300 text-center tracking-wider">
                        {activeAttackStepLabel}
                      </div>
                    )}
                  </div>
                </div>

                {/* G-Zone Quick Trigger */}
                {((me.gZone?.length || 0) > 0 || getGenerationBreakCount(me) > 0) && (
                  <button
                    onClick={() => setStrideModalOpen(true)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950/90 border border-cyan-500/50 hover:border-cyan-400 text-[11px] font-bold tabular-nums text-cyan-300 flex items-center justify-between transition-colors cursor-pointer"
                    title="เปิดดู G-Zone / ทำการ Stride"
                  >
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> G-Zone
                    </span>
                    <span className="flex items-center gap-1">
                      {getGenerationBreakCount(me) > 0 && (
                        <span className="text-[9px] bg-cyan-500/25 border border-cyan-400/50 text-cyan-200 px-1 rounded font-black">
                          GB{getGenerationBreakCount(me)}
                        </span>
                      )}
                      <span>
                        {getFaceUpGZoneCount(me)}/{me.gZone?.length || 0}
                      </span>
                    </span>
                  </button>
                )}

                {/* BOTTOM-LEFT PLAYER CORNER HUD */}
                <div className="bg-gradient-to-r from-slate-950/95 via-sky-950/80 to-slate-900/95 border border-cyan-400/60 rounded-xl p-2.5 shadow-lg">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-xs font-black text-cyan-200 truncate">
                      {me.name}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {isLuardOrRitualPlayer(me) && (() => {
                        const rCount = countRitualGrade1InDrop(me);
                        const rTag = rCount >= 7 ? ' · R7✓' : rCount >= 3 ? ' · R3✓' : '';
                        return (
                          <span
                            className={`text-[8px] border px-1 py-0.5 rounded font-black tabular-nums ${
                              rCount >= 3
                                ? 'bg-purple-500/35 border-purple-300/80 text-purple-100'
                                : 'bg-purple-500/20 border-purple-400/50 text-purple-200'
                            }`}
                            title="Ritual (จำนวนเกรด 1 ใน Drop Zone รวมถึงโมลเฟสซ่า)"
                          >
                            Ritual {rCount}{rTag}
                          </span>
                        );
                      })()}
                      {me.personaRideActive && (
                        <span className="text-[8px] bg-yellow-400 text-slate-950 px-1 py-0.5 rounded font-black shrink-0">
                          +10K
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-[9px] text-slate-400 block truncate mb-1.5">
                    {me.nation}
                  </span>
                  <div className="flex items-center justify-between border-t border-cyan-500/30 pt-1.5 text-[10px] font-black tabular-nums">
                    <span className="text-rose-300">DMG {me.damage.length}/6</span>
                    <span className="text-cyan-200 flex items-center gap-0.5" title="กองการ์ด">
                      <Layers className="w-3 h-3" /> {me.deck.length}
                    </span>
                    <span className="text-amber-200 flex items-center gap-0.5" title="บนมือ">
                      <BookOpen className="w-3 h-3" /> {me.hand.length}
                    </span>
                  </div>
                </div>
              </aside>

              {/* CENTER ARENA STACK: FLUSH OPPONENT + PLAYER PLAYMATS WITH ZERO-HEIGHT CENTER SEAM GUARD OVERLAY */}
              <div ref={arenaBoardRef} className="relative flex-1 flex flex-col gap-0 min-w-0">
                {/* Live Attack Targeting Arrow Overlay (Suppressed while camera zoom is active) */}
                {attackArrowCoords && !checkCameraZoomSide && !isZoomEngaged && (() => {
                  const { x1, y1, x2, y2, isPreview } = attackArrowCoords;
                  const dx = x2 - x1;
                  const dy = y2 - y1;
                  const bendX = Math.abs(dx) < 24 ? 34 : dx * 0.16;
                  const cx = (x1 + x2) / 2 + bendX;
                  const cy = (y1 + y2) / 2 - dy * 0.04;
                  // Pull the arrow tip slightly back toward the curve tangent so the arrowhead points cleanly onto the target reticle
                  const tx = x2 - cx;
                  const ty = y2 - cy;
                  const tLen = Math.hypot(tx, ty) || 1;
                  const pullBack = Math.min(14, tLen * 0.25);
                  const ax2 = x2 - (tx / tLen) * pullBack;
                  const ay2 = y2 - (ty / tLen) * pullBack;
                  const d = `M ${x1} ${y1} Q ${cx} ${cy} ${ax2} ${ay2}`;
                  return (
                    <svg
                      className="pointer-events-none absolute inset-0 w-full h-full z-30 overflow-visible"
                      aria-hidden="true"
                    >
                      <defs>
                        <marker
                          id="vg-attack-arrowhead"
                          viewBox="0 0 12 12"
                          refX="8.5"
                          refY="6"
                          markerWidth="8.5"
                          markerHeight="8.5"
                          orient="auto-start-reverse"
                        >
                          <path d="M 0 1 L 12 6 L 0 11 L 2.5 6 z" fill={isPreview ? '#fbbf24' : '#f43f5e'} />
                        </marker>
                      </defs>
                      <path
                        d={d}
                        fill="none"
                        stroke={isPreview ? 'rgba(251, 191, 36, 0.28)' : 'rgba(244, 63, 94, 0.34)'}
                        strokeWidth={isPreview ? 7 : 10}
                        strokeLinecap="round"
                      />
                      <path
                        d={d}
                        fill="none"
                        stroke={isPreview ? '#fbbf24' : '#fb7185'}
                        strokeWidth={isPreview ? 2.8 : 3.6}
                        strokeLinecap="round"
                        strokeDasharray="10 7"
                        className="attack-arrow-dash"
                        markerEnd="url(#vg-attack-arrowhead)"
                      />
                      <circle
                        cx={x1}
                        cy={y1}
                        r={5}
                        fill={isPreview ? '#fbbf24' : '#f43f5e'}
                        fillOpacity={0.9}
                      />
                      <circle
                        cx={x2}
                        cy={y2}
                        r={isPreview ? 12 : 15}
                        fill="none"
                        stroke={isPreview ? '#fbbf24' : '#f43f5e'}
                        strokeWidth={2.2}
                        strokeOpacity={0.9}
                        strokeDasharray="4 3"
                      />
                      <circle
                        cx={x2}
                        cy={y2}
                        r={4.5}
                        fill={isPreview ? '#fde68a' : '#fda4af'}
                      />
                    </svg>
                  );
                })()}
                {/* Lianorn Vivace UnisonDress Green Energy-Transfer Boost Arrows (All RGs -> Vivace VC) */}
                {vivaceChoreo &&
                  (vivaceChoreo.phase === 'ARROWS_ACTIVE' || vivaceChoreo.phase === 'FADING') &&
                  vivaceBoostArrows.length > 0 &&
                  !checkCameraZoomSide &&
                  !isZoomEngaged &&
                  !myActiveTrigger && (() => {
                    const vcTargetX = vivaceBoostArrows[0].x2;
                    const vcTargetY = vivaceBoostArrows[0].y2;
                    return (
                      <svg
                        className="pointer-events-none absolute inset-0 w-full h-full z-30 overflow-visible"
                        style={{
                          opacity: vivaceChoreo.phase === 'FADING' ? 0 : 1,
                          transition: 'opacity 450ms ease-out',
                        }}
                        aria-hidden="true"
                      >
                        <defs>
                          <marker
                            id="vg-vivace-boost-arrowhead"
                            viewBox="0 0 12 12"
                            refX="8.5"
                            refY="6"
                            markerWidth="8.5"
                            markerHeight="8.5"
                            orient="auto-start-reverse"
                          >
                            <path d="M 0 1 L 12 6 L 0 11 L 2.5 6 z" fill="#4ade80" />
                          </marker>
                        </defs>
                        {vivaceBoostArrows.map((arr) => {
                          const dx = arr.x2 - arr.x1;
                          const dy = arr.y2 - arr.y1;
                          const isBackCenter = arr.zone === 'RC_BACK_CENTER';
                          const bendX = isBackCenter
                            ? 0
                            : Math.abs(dy) < 28
                              ? dx * 0.1
                              : dx < 0
                                ? 22
                                : -22;
                          const bendY =
                            Math.abs(dy) < 28
                              ? vivaceChoreo.attackerSide === 'ME'
                                ? -28
                                : 28
                              : -dy * 0.08;
                          const cx = (arr.x1 + arr.x2) / 2 + bendX;
                          const cy = (arr.y1 + arr.y2) / 2 + bendY;
                          const tx = arr.x2 - cx;
                          const ty = arr.y2 - cy;
                          const tLen = Math.hypot(tx, ty) || 1;
                          const pullBack = Math.min(18, tLen * 0.24);
                          const ax2 = arr.x2 - (tx / tLen) * pullBack;
                          const ay2 = arr.y2 - (ty / tLen) * pullBack;
                          const d = `M ${arr.x1} ${arr.y1} Q ${cx} ${cy} ${ax2} ${ay2}`;
                          return (
                            <g key={`vivace-arrow-${arr.zone}`}>
                              <path
                                d={d}
                                fill="none"
                                stroke="rgba(34, 197, 94, 0.36)"
                                strokeWidth={9.5}
                                strokeLinecap="round"
                              />
                              <path
                                d={d}
                                fill="none"
                                stroke="#4ade80"
                                strokeWidth={3.5}
                                strokeLinecap="round"
                                strokeDasharray="10 7"
                                className="attack-arrow-dash"
                                markerEnd="url(#vg-vivace-boost-arrowhead)"
                              />
                              <circle
                                cx={arr.x1}
                                cy={arr.y1}
                                r={5}
                                fill="#22c55e"
                                fillOpacity={0.95}
                              />
                            </g>
                          );
                        })}
                        <circle
                          cx={vcTargetX}
                          cy={vcTargetY}
                          r={18}
                          fill="rgba(74, 222, 128, 0.16)"
                          stroke="#22c55e"
                          strokeWidth={2.4}
                          strokeDasharray="5 3"
                        />
                        <circle
                          cx={vcTargetX}
                          cy={vcTargetY}
                          r={6}
                          fill="#86efac"
                          fillOpacity={0.95}
                        />
                      </svg>
                    );
                  })()}
                {/* ================= OPPONENT INDIVIDUAL PLAYMAT HALF (ROTATED 180°, FLUSH CENTER SEAM) ================= */}
                <div className="relative rounded-t-lg sm:rounded-t-2xl rounded-b-none border border-b-0 border-rose-500/35 px-1.5 pt-4 pb-3 sm:px-2 sm:pt-5 sm:pb-4 overflow-visible">
                  <DearDaysArenaBackground theme={playmatTheme} rotated180 hideCenterLine />

                  {/* TOP OPPONENT BAR: COMPACT TURN STRIP (LEFT) + CENTERED OPPONENT HAND CARD DISPLAY */}
                  <div className="relative z-20 grid grid-cols-[1fr_auto_1fr] items-center gap-1 mb-2 sm:mb-0.5">
                    {/* Compact Mobile Turn & Phase Strip (<md) */}
                    <div className="justify-self-start min-w-0">
                      <div className="inline-flex md:hidden items-center gap-1 bg-slate-950/90 border border-cyan-500/45 rounded-lg px-1.5 py-0.5 text-[8px] font-black max-w-full">
                        <span className="text-cyan-300 tabular-nums shrink-0">T{roomState.currentTurn}</span>
                        <span className="text-slate-600 shrink-0">·</span>
                        <span className="text-amber-300 uppercase truncate">
                          {activeAttackStepLabel || currentPhase}
                        </span>
                        {((me.gZone?.length || 0) > 0 || getGenerationBreakCount(me) > 0) && (
                          <button
                            type="button"
                            onClick={() => setStrideModalOpen(true)}
                            className="ml-0.5 px-1 py-0.5 rounded bg-cyan-500/25 border border-cyan-400/60 text-cyan-200 text-[7px] font-black shrink-0"
                          >
                            G
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Centered Opponent Visual Hand Card-Backs Fan + Active Opponent S-Charge Top Strip Reveal */}
                    <div className="justify-self-center flex items-center gap-1.5 max-w-full">
                      {(() => {
                        const oppTopScCard =
                          activeOppScReveal ||
                          (pendingReveal?.isSoulCharge && pendingReveal.playerId === opponentId
                            ? {
                                id: pendingReveal.id,
                                card: pendingReveal.card,
                                checkIndex: pendingReveal.checkIndex || 1,
                                totalChecks: pendingReveal.totalChecks || 1,
                              }
                            : null);
                        if (!oppTopScCard) return null;
                        return (
                          <div
                            key={`top-sc-${oppTopScCard.id}`}
                            className="flex items-center gap-1.5 px-2 py-0.5 rounded-xl bg-violet-950/95 border-2 border-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.6)]"
                            title={`S-Charge: ${oppTopScCard.card.name}`}
                          >
                            <div style={{ perspective: '600px' }} className="shrink-0">
                              <div
                                style={{ transformStyle: 'preserve-3d' }}
                                className="relative w-[30px] h-[42px] sm:w-[40px] sm:h-[56px] animate-card-deck-flip"
                              >
                                <div
                                  className="absolute inset-0 rounded overflow-hidden border border-cyan-300/60 bg-slate-900"
                                  style={{
                                    backfaceVisibility: 'hidden',
                                    WebkitBackfaceVisibility: 'hidden',
                                    transform: 'rotateY(180deg) translateZ(2px)',
                                  }}
                                >
                                  {cardBackUrl && !cardBackFailed ? (
                                    <img
                                      src={cardBackUrl}
                                      alt="Card Back"
                                      referrerPolicy="no-referrer"
                                      loading="eager"
                                      decoding="sync"
                                      className="w-full h-full object-cover rotate-180"
                                    />
                                  ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-sky-950 via-slate-900 to-cyan-950" />
                                  )}
                                </div>
                                <div
                                  className="flip-card-front relative w-full h-full rounded overflow-hidden"
                                  style={{
                                    backfaceVisibility: 'hidden',
                                    WebkitBackfaceVisibility: 'hidden',
                                    transform: 'rotateY(0deg) translateZ(-2px)',
                                  }}
                                >
                                  <CardView
                                    card={oppTopScCard.card}
                                    size="xs"
                                    fillParent
                                    minimalBattleView
                                    showPower={false}
                                    onClick={() => setInspectCard({ card: oppTopScCard.card, isOpponent: true })}
                                  />
                                </div>
                              </div>
                            </div>
                            <div className="hidden sm:flex flex-col max-w-[96px]">
                              <span className="text-[8px] font-black text-cyan-300 uppercase leading-none">
                                SC {oppTopScCard.checkIndex}/{oppTopScCard.totalChecks}
                              </span>
                              <span className="text-[9px] font-bold text-white truncate mt-0.5">
                                {oppTopScCard.card.name}
                              </span>
                            </div>
                          </div>
                        );
                      })()}
                      <div
                        ref={oppHandRowRef}
                        className="flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-slate-950/80 border border-rose-500/35 shadow-inner min-h-[84px] min-[400px]:min-h-[92px] sm:min-h-[112px] lg:min-h-[128px]"
                        title={`การ์ดบนมือคู่แข่ง (${opponent?.hand.length || 0} ใบ)`}
                      >
                        {(opponent?.hand.length || 0) > 0 || (activeHandReveal?.playerId === opponentId && activeHandReveal.cards.length > 0) ? (
                          <div className="flex items-center" style={{ perspective: '700px' }}>
                            {Array.from({
                              length:
                                (opponent?.hand.length || 0) > 0
                                  ? opponent?.hand.length || 0
                                  : activeHandReveal?.playerId === opponentId
                                    ? activeHandReveal.cards.length
                                    : 0,
                            }).map((_, hIdx) => {
                              const realHandLen = opponent?.hand.length || 0;
                              const oppRev = activeHandReveal?.playerId === opponentId ? activeHandReveal : null;
                              const handLen = realHandLen > 0 ? realHandLen : oppRev?.cards.length || 0;
                              const revealedCardForSlot =
                                realHandLen > 0
                                  ? oppRevealedSlotMap.get(hIdx) || null
                                  : oppRev?.cards[hIdx] || null;
                              const overlapClass =
                                handLen > 12
                                  ? '-ml-7 min-[400px]:-ml-8 sm:-ml-10 lg:-ml-11 first:ml-0'
                                  : handLen > 8
                                    ? '-ml-5 min-[400px]:-ml-6 sm:-ml-7 lg:-ml-8 first:ml-0'
                                    : handLen > 5
                                      ? '-ml-3.5 min-[400px]:-ml-4 sm:-ml-5 lg:-ml-6 first:ml-0'
                                      : '-ml-2 sm:-ml-2.5 lg:-ml-3 first:ml-0';

                              if (revealedCardForSlot && oppRev) {
                                const isFaceUp = oppRev.stage === 'FACE_UP';
                                const isEntering = oppRev.stage === 'ENTERING';
                                return (
                                  <div
                                    key={`opp-hand-rev-${oppRev.id}-${hIdx}`}
                                    className={`relative z-30 shrink-0 transition-all duration-300 ${overlapClass}`}
                                    style={{ perspective: '700px' }}
                                  >
                                    <div
                                      style={{
                                        transformStyle: 'preserve-3d',
                                        transform: isEntering
                                          ? 'rotateY(180deg) scale(0.96)'
                                          : isFaceUp
                                            ? 'rotateY(0deg) scale(1.06)'
                                            : 'rotateY(180deg) scale(1)',
                                        transition: isEntering
                                          ? 'none'
                                          : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
                                      }}
                                      className="relative w-[58px] h-[81px] min-[400px]:w-[64px] min-[400px]:h-[90px] sm:w-[76px] sm:h-[106px] lg:w-[88px] lg:h-[123px] rounded-md shadow-[0_0_16px_rgba(251,191,36,0.75)] ring-2 ring-amber-400"
                                    >
                                      {/* Front Face */}
                                      <div
                                        style={{
                                          backfaceVisibility: 'hidden',
                                          WebkitBackfaceVisibility: 'hidden',
                                          transform: 'rotateY(0deg) translateZ(-2px)',
                                        }}
                                        className="flip-card-front absolute inset-0 rounded-md overflow-hidden bg-slate-950"
                                      >
                                        <CardView
                                          card={revealedCardForSlot}
                                          size="xs"
                                          fillParent
                                          minimalBattleView
                                          showPower={false}
                                          onClick={() => setInspectCard({ card: revealedCardForSlot, isOpponent: true })}
                                        />
                                        <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-amber-400 text-slate-950 text-[7px] sm:text-[8px] font-black text-center leading-tight py-0.5">
                                          แสดงการ์ด
                                        </span>
                                      </div>
                                      {/* Back Face */}
                                      <div
                                        style={{
                                          backfaceVisibility: 'hidden',
                                          WebkitBackfaceVisibility: 'hidden',
                                          transform: 'rotateY(180deg) translateZ(2px)',
                                        }}
                                        className="absolute inset-0 rounded-md overflow-hidden border border-slate-300/40 bg-slate-900"
                                      >
                                        {cardBackUrl && !cardBackFailed ? (
                                          <img
                                            src={cardBackUrl}
                                            alt="Card Back"
                                            referrerPolicy="no-referrer"
                                            loading="eager"
                                            decoding="sync"
                                            onError={() => setCardBackFailed(true)}
                                            className="w-full h-full object-cover"
                                          />
                                        ) : (
                                          <div className="w-full h-full bg-gradient-to-br from-sky-900 via-slate-900 to-rose-950" />
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              }

                              return (
                                <div
                                  key={`opp-hand-back-${hIdx}`}
                                  className={`relative w-[52px] h-[73px] min-[400px]:w-[58px] min-[400px]:h-[81px] sm:w-[70px] sm:h-[98px] lg:w-[82px] lg:h-[115px] rounded-[6px] overflow-hidden border border-white/30 bg-slate-900 shadow-md shrink-0 ${overlapClass}`}
                                >
                                  {cardBackUrl && !cardBackFailed ? (
                                    <img
                                      src={cardBackUrl}
                                      alt=""
                                      referrerPolicy="no-referrer"
                                      loading="eager"
                                      decoding="sync"
                                      onError={() => setCardBackFailed(true)}
                                      className="w-full h-full object-cover rotate-180"
                                    />
                                  ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-sky-900 via-slate-900 to-rose-950 flex items-center justify-center">
                                      <div className="w-3 h-5 rounded-xs border border-cyan-300/40" />
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <span className="text-[10px] sm:text-xs text-slate-500 font-semibold px-1">
                            มือว่าง (0)
                          </span>
                        )}
                        <span className="text-xs sm:text-sm lg:text-base font-black text-amber-300 tabular-nums pl-2 shrink-0">
                          {opponent?.hand.length || 0} ใบ
                        </span>
                      </div>
                    </div>

                    {/* Right symmetrical spacer */}
                    <div aria-hidden="true" className="min-w-0" />
                  </div>

                  {/* ================= OPPONENT HALF FIELD GRID (SYMMETRICAL VC ALIGNMENT, +6% DECK SIDE & WIDE VC/RC GAPS) ================= */}
                  <div className="relative z-20 grid grid-cols-[248px_1fr_248px] min-[400px]:grid-cols-[264px_1fr_264px] sm:grid-cols-[306px_1fr_306px] lg:grid-cols-[344px_1fr_344px] gap-0 items-center">
                    {/* OPPONENT LEFT: Flush Far Left — Marker + Drop (Top) -> Bind Pill -> Ride Deck | Deck (Bottom) */}
                    <div className="relative flex flex-col items-start gap-2 sm:gap-2">
                      {renderHandSearchDeckRevealOverlay(opponentId, 'OPP')}
                      {/* Opp Marker Deck + Drop Zone Side-by-Side (Flush Left; Symmetrical) */}
                      <div className="flex items-center justify-start gap-1 sm:gap-1.5">
                        {((opponent?.markerDeck?.length || 0) > 0 ||
                          Object.values(opponent?.rcMarkers || {}).some((arr) => (arr?.length || 0) > 0) ||
                          Object.values(opponent?.rearguards || {}).some((u) => Boolean(u && isPlantTokenCard(u.card)))) ? (
                          <button
                            type="button"
                            onClick={() => setMarkerModalOwner('OPPONENT')}
                            className="relative w-[120px] h-[168px] min-[400px]:w-[128px] min-[400px]:h-[179px] sm:w-[148px] sm:h-[207px] lg:w-[166px] lg:h-[232px] rounded-[5px] sm:rounded-[7px] border sm:border-2 border-emerald-400/75 hover:border-emerald-300 bg-slate-950/90 overflow-hidden flex flex-col justify-end cursor-pointer transition-all shadow-[0_0_12px_rgba(16,185,129,0.28)] shrink-0"
                            title={`ดู Marker & Token ของ ${opponent?.name || 'คู่แข่ง'} (${opponent?.markerDeck?.length || 0} ใบ)`}
                          >
                            {(opponent?.markerDeck?.[0] || CARD_DATABASE['marker-dragontree']) && (
                              <div className="absolute inset-0 opacity-90 rotate-180">
                                <CardView
                                  card={opponent?.markerDeck?.[0] || CARD_DATABASE['marker-dragontree']}
                                  size="board"
                                  fillParent
                                  minimalBattleView
                                  showPower={false}
                                />
                              </div>
                            )}
                            <div className="relative z-10 w-full bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent px-1.5 sm:px-2 py-1 sm:py-1.5 flex items-end justify-between">
                              <span className="text-[10px] min-[400px]:text-[11px] sm:text-xs lg:text-[13px] font-black text-emerald-300 uppercase leading-none">
                                {opponent?.markerDeck?.some((c) => c.cardType === 'MARKER') ? 'MARKER' : 'TOKEN'}
                              </span>
                              <span className="text-lg min-[400px]:text-xl sm:text-2xl lg:text-[28px] font-black tabular-nums text-white leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                                {opponent?.markerDeck?.length || 0}
                              </span>
                            </div>
                          </button>
                        ) : (
                          <div
                            aria-hidden="true"
                            className="w-[120px] h-[168px] min-[400px]:w-[128px] min-[400px]:h-[179px] sm:w-[148px] sm:h-[207px] lg:w-[166px] lg:h-[232px] shrink-0 pointer-events-none"
                          />
                        )}

                        <div
                          ref={oppDropRef}
                          onClick={() => setOppDropModalOpen(true)}
                          className="relative w-[120px] h-[168px] min-[400px]:w-[128px] min-[400px]:h-[179px] sm:w-[148px] sm:h-[207px] lg:w-[166px] lg:h-[232px] rounded-lg border border-slate-400/50 sm:border-2 hover:border-cyan-300 bg-slate-950/75 cursor-pointer overflow-hidden flex flex-col items-center justify-end transition-colors shrink-0"
                          title="คลิกเพื่อดู Drop Zone ของคู่แข่ง"
                        >
                          {oppTopDropCard ? (
                            <div className="absolute inset-0 rotate-180">
                              <CardView card={oppTopDropCard} size="board" fillParent minimalBattleView showPower={false} />
                            </div>
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <Trash2 className="w-6 h-6 sm:w-8 sm:h-8 text-slate-500" />
                            </div>
                          )}
                          <div className="relative z-10 w-full bg-gradient-to-t from-slate-950 via-slate-950/85 to-transparent px-1.5 sm:px-2 py-1 sm:py-1.5 flex items-end justify-between">
                            <span className="text-[10px] min-[400px]:text-[11px] sm:text-xs lg:text-[13px] font-black text-slate-200 uppercase leading-none">DROP</span>
                            <span className="text-lg min-[400px]:text-xl sm:text-2xl lg:text-[28px] font-black tabular-nums text-white leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">{opponent?.drop.length || 0}</span>
                          </div>
                        </div>
                      </div>

                      {/* Enlarged Opp Bind Zone Button Above Deck */}
                      <button
                        ref={oppBindRef}
                        type="button"
                        onClick={() => setOppBindModalOpen(true)}
                        className="min-h-[34px] sm:min-h-[40px] px-3 sm:px-4 py-1 sm:py-1.5 rounded-lg bg-purple-950/90 hover:bg-purple-900 border-2 border-purple-500/70 text-purple-200 text-[13px] sm:text-[16px] font-black tabular-nums flex items-center gap-1.5 cursor-pointer transition-colors shadow-md"
                        title="คลิกเพื่อดู Bind Zone ของคู่แข่ง"
                      >
                        <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5 text-purple-300 shrink-0" />
                        <span>BIND {opponent?.bindZone?.length || 0}</span>
                      </button>

                      {/* Opp Ride Deck & Main Deck (Flush Left, VC-Sized Symmetrical) */}
                      <div className="flex items-center justify-start gap-1 sm:gap-1.5">
                        {renderDeckBox('RIDE DECK', opponent?.rideDeck.length || 0, {
                          onClick: () => setOppRideDeckModalOpen(true),
                          subBadge: oppRideDeckFaceUpCount > 0 ? `หงาย ${oppRideDeckFaceUpCount}` : undefined,
                          dimEmpty: true,
                          isOpponent: true,
                        })}
                        {renderDeckBox('DECK', opponent?.deck.length || 0, {
                          deckRef: oppDeckRef,
                          isOpponent: true,
                          isShuffling: Boolean(activeShuffles.OPP),
                          shuffleEventId: activeShuffles.OPP?.id || null,
                          revealCardOverlay: renderDeckRevealOverlay(
                            pendingReveal && pendingReveal.playerId === opponentId
                              ? pendingReveal
                              : activeOppScReveal
                                ? {
                                    id: activeOppScReveal.id,
                                    playerId: opponentId,
                                    card: activeOppScReveal.card,
                                    isDamageCheck: false,
                                    isSoulCharge: true,
                                    checkIndex: activeOppScReveal.checkIndex,
                                    totalChecks: activeOppScReveal.totalChecks,
                                  }
                                : null,
                            'left'
                          ),
                        })}
                      </div>
                    </div>

                    {/* OPPONENT CENTER: Back Row (Top) + Front Row (Symmetric Midpoint RC Alignment with Top Clearance for Rotated Power Bar) */}
                    <div
                      onMouseLeave={() => setHoveredOppZone(null)}
                      className="w-full flex flex-col gap-[90px] min-[400px]:gap-[98px] sm:gap-[108px] lg:gap-[118px] items-center pt-5 sm:pt-6 pb-3 sm:pb-4"
                    >
                      <div className="w-full flex items-center justify-evenly">
                        {renderCircleSlot(opponent?.rearguards.RC_BACK_RIGHT ?? null, 'BR', 'RC_BACK_RIGHT', true)}
                        <div className="w-[112px] min-[400px]:w-[114px] sm:w-[136px] lg:w-[158px] flex justify-center shrink-0">
                          {renderCircleSlot(opponent?.rearguards.RC_BACK_CENTER ?? null, 'BOOST', 'RC_BACK_CENTER', true)}
                        </div>
                        {renderCircleSlot(opponent?.rearguards.RC_BACK_LEFT ?? null, 'BL', 'RC_BACK_LEFT', true)}
                      </div>
                      <div className="w-full flex items-center justify-evenly">
                        {renderCircleSlot(opponent?.rearguards.RC_FRONT_RIGHT ?? null, 'FR', 'RC_FRONT_RIGHT', true)}
                        {renderCircleSlot(opponent?.vanguard ?? null, 'VC', 'VC', true)}
                        {renderCircleSlot(opponent?.rearguards.RC_FRONT_LEFT ?? null, 'FL', 'RC_FRONT_LEFT', true)}
                      </div>
                    </div>

                    {/* OPPONENT RIGHT: Flush Far Right — Damage Zone (Top) -> Frameless Order & Crest Cards (Bottom) */}
                    <div className="self-stretch flex flex-col justify-between gap-1.5 sm:gap-2 items-end">
                      {/* Opp Vertical Cascading Damage Zone (Flush Right) */}
                      <div ref={oppDamageRef} className="w-full flex justify-end">
                    <DamageZoneStack
                      damage={opponent?.damage || []}
                      isOpponent
                      align="right"
                      hiddenSlotIndices={Object.keys(hiddenDamageSlots)
                        .filter((k) => k.startsWith('opp:') && hiddenDamageSlots[k])
                        .map((k) => Number(k.slice(4)))}
                      onInspectCard={(card) => setInspectCard({ card, isOpponent: true })}
                    />
                  </div>

                  {/* Opp Compact Crest (+ Stacked Face-Up G-Units) & Order Cards */}
                  <div className="w-full flex flex-col gap-1.5 items-end justify-end min-h-[40px] sm:min-h-[58px]">
                    {(() => {
                      const oppFaceUpGUnits = (opponent?.gZone || []).filter((c) => c.isFaceUp);
                      const hasOppCrest = Boolean(opponent?.activeCrest);
                      if (!hasOppCrest && oppFaceUpGUnits.length === 0) return null;
                      const gOverlapFirst = hasOppCrest
                        ? '-mr-[114px] min-[400px]:-mr-[116px] sm:-mr-[138px] lg:-mr-[161px]'
                        : 'mr-0';
                      const gOverlapNext =
                        oppFaceUpGUnits.length >= 8
                          ? '-mr-[100px] min-[400px]:-mr-[102px] sm:-mr-[123px] lg:-mr-[142px]'
                          : oppFaceUpGUnits.length >= 5
                            ? '-mr-[98px] min-[400px]:-mr-[100px] sm:-mr-[120px] lg:-mr-[139px]'
                            : '-mr-[94px] min-[400px]:-mr-[96px] sm:-mr-[116px] lg:-mr-[134px]';
                      return (
                        <div className="relative flex flex-row-reverse items-center justify-start max-w-full">
                          {opponent?.activeCrest && (
                            <div
                              onClick={() =>
                                setPreviewItem((prev) =>
                                  prev && prev.isOpponent && !prev.unit && prev.card.id === opponent.activeCrest!.id
                                    ? null
                                    : { card: opponent.activeCrest!, isOpponent: true }
                                )
                              }
                              style={{ zIndex: 1 }}
                              className="relative w-[157px] h-[112px] min-[400px]:w-[160px] min-[400px]:h-[114px] sm:w-[190px] sm:h-[136px] lg:w-[221px] lg:h-[158px] shrink-0 overflow-hidden cursor-pointer transition-transform duration-150 hover:scale-[1.03] rounded-lg border border-amber-400/50 bg-slate-950/70 shadow-lg"
                              title={opponent.activeCrest.name}
                            >
                              {resolveCardImageUrl(opponent.activeCrest.image) ? (
                                <img
                                  src={resolveCardImageUrl(opponent.activeCrest.image)!}
                                  alt={opponent.activeCrest.name}
                                  referrerPolicy="no-referrer"
                                  loading="eager"
                                  decoding="sync"
                                  className="w-full h-full object-contain rotate-180"
                                />
                              ) : (
                                <div className="w-full h-full rotate-180 flex items-center justify-center">
                                  <CardView card={opponent.activeCrest} size="xs" fillParent minimalBattleView showPower={false} />
                                </div>
                              )}
                            </div>
                          )}

                          {oppFaceUpGUnits.map((gCard, idx) => (
                            <div
                              key={`opp-g-faceup-${gCard.id}-${idx}`}
                              onClick={() => setInspectCard({ card: gCard, isOpponent: true })}
                              style={{
                                zIndex: idx + 2,
                                transform: `translateY(${Math.min(idx, 6) * 1.5}px)`,
                              }}
                              className={`relative w-[108px] h-[151px] min-[400px]:w-[110px] min-[400px]:h-[154px] sm:w-[132px] sm:h-[185px] lg:w-[152px] lg:h-[213px] rounded-md overflow-hidden border border-amber-400/75 bg-slate-950 shadow-[0_4px_12px_rgba(0,0,0,0.82)] rotate-180 shrink-0 cursor-pointer transition-transform duration-150 hover:border-amber-300 ${
                                idx === 0 ? gOverlapFirst : gOverlapNext
                              }`}
                              title={`สไตรด์หงายหน้า: ${gCard.name}`}
                            >
                              <CardView card={gCard} size="board" fillParent minimalBattleView showPower={false} />
                            </div>
                          ))}
                        </div>
                      );
                    })()}

                    {oppOrdersOnly.length > 0 && (() => {
                      const stackOverlapClass =
                        oppOrdersOnly.length >= 8
                          ? '-mr-[94px] min-[400px]:-mr-[96px] sm:-mr-[115px] lg:-mr-[133px] first:mr-0'
                          : oppOrdersOnly.length >= 5
                            ? '-mr-[88px] min-[400px]:-mr-[90px] sm:-mr-[108px] lg:-mr-[124px] first:mr-0'
                            : '-mr-[78px] min-[400px]:-mr-[80px] sm:-mr-[96px] lg:-mr-[112px] first:mr-0';
                      return (
                        <div
                          ref={oppOrderRef}
                          onClick={() => setOppOrderModalOpen(true)}
                          className="relative cursor-pointer group shrink-0 flex flex-row-reverse items-start justify-start pb-2 max-w-full"
                          title={`Order Zone คู่แข่ง (${oppOrdersOnly.length} ใบ)`}
                        >
                          {oppOrdersOnly.map((ord, idx) => (
                            <div
                              key={`opp-order-stack-${ord.id}-${idx}`}
                              style={{
                                zIndex: idx + 1,
                                transform: `translateY(${Math.min(idx, 6) * 1.5}px)`,
                              }}
                              className={`relative w-[108px] h-[151px] min-[400px]:w-[110px] min-[400px]:h-[154px] sm:w-[132px] sm:h-[185px] lg:w-[152px] lg:h-[213px] rounded-md overflow-hidden border border-cyan-400/60 bg-slate-950 shadow-[0_4px_12px_rgba(0,0,0,0.8)] rotate-180 shrink-0 transition-transform duration-150 group-hover:border-cyan-300 ${stackOverlapClass}`}
                            >
                              <CardView card={ord} size="board" fillParent minimalBattleView showPower={false} />
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div>
                </div>
              </div>

              {/* ================= ZERO-GAP CENTER SEAM (FIELDS TOUCH DIRECTLY, NO CENTER GC CARDS) ================= */}
              <div className="relative h-0 z-[36] flex items-center justify-center pointer-events-none">
                <div className="w-full h-px bg-gradient-to-r from-rose-500/40 via-cyan-400/50 to-cyan-500/40" />
                {isMyTurn && currentPhase === 'STAND_DRAW' && !currentAttack && (
                  <button
                    type="button"
                    onClick={handleMyDeckClick}
                    className="pointer-events-auto absolute cursor-pointer bg-amber-500/95 hover:bg-amber-400 border border-amber-200 px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg transition-colors whitespace-nowrap"
                  >
                    <Layers className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                    <span className="text-[10px] sm:text-xs font-black text-slate-950 leading-none">
                      แตะจั่ว
                    </span>
                  </button>
                )}
              </div>

              {/* ================= PLAYER INDIVIDUAL PLAYMAT HALF (TOUCHES OPPONENT HALF AT SEAM) ================= */}
              <div className="relative rounded-b-lg sm:rounded-b-2xl rounded-t-none border border-t-0 border-cyan-500/40 px-1.5 pt-3 pb-10 sm:px-2 sm:pt-4 sm:pb-11 overflow-visible">
                <DearDaysArenaBackground theme={playmatTheme} hideCenterLine />
                <div className="relative z-10 grid grid-cols-[248px_1fr_248px] min-[400px]:grid-cols-[264px_1fr_264px] sm:grid-cols-[306px_1fr_306px] lg:grid-cols-[344px_1fr_344px] gap-0 items-center">
                {/* PLAYER LEFT: Flush Far Left — Compact Crest (+ Stacked Face-Up G-Units) & Order Cards (Top) -> Wide Damage Zone (Bottom) */}
                <div className="self-stretch flex flex-col justify-between gap-1.5 sm:gap-2 items-start">
                  {/* 1. COMPACT CREST (+ FACE-UP G-UNITS), G-ZONE BUTTON & ORDER CARDS */}
                  <div className="w-full flex flex-col gap-1.5 items-start justify-start min-h-[40px] sm:min-h-[58px]">
                    {(() => {
                      const myFaceUpGUnits = (me.gZone || []).filter((c) => c.isFaceUp);
                      const hasMyCrestBox = Boolean(me.activeCrest || (me.crestDeck?.length || 0) > 0);
                      if (!hasMyCrestBox && myFaceUpGUnits.length === 0) return null;
                      const gOverlapFirst = hasMyCrestBox
                        ? '-ml-[114px] min-[400px]:-ml-[116px] sm:-ml-[138px] lg:-ml-[161px]'
                        : 'ml-0';
                      const gOverlapNext =
                        myFaceUpGUnits.length >= 8
                          ? '-ml-[100px] min-[400px]:-ml-[102px] sm:-ml-[123px] lg:-ml-[142px]'
                          : myFaceUpGUnits.length >= 5
                            ? '-ml-[98px] min-[400px]:-ml-[100px] sm:-ml-[120px] lg:-ml-[139px]'
                            : '-ml-[94px] min-[400px]:-ml-[96px] sm:-ml-[116px] lg:-ml-[134px]';
                      return (
                        <div className="relative flex items-center justify-start max-w-full">
                          {me.activeCrest ? (
                            <div
                              onClick={() =>
                                setPreviewItem((prev) =>
                                  prev && !prev.isOpponent && !prev.unit && prev.card.id === me.activeCrest!.id
                                    ? null
                                    : { card: me.activeCrest! }
                                )
                              }
                              style={{ zIndex: 1 }}
                              className="relative w-[157px] h-[112px] min-[400px]:w-[160px] min-[400px]:h-[114px] sm:w-[190px] sm:h-[136px] lg:w-[221px] lg:h-[158px] shrink-0 overflow-hidden cursor-pointer transition-transform duration-150 hover:scale-[1.03] rounded-lg border border-amber-400/50 bg-slate-950/70 shadow-lg"
                              title={`${me.activeCrest.name} (แตะเพื่อดูรายละเอียด)`}
                            >
                              {resolveCardImageUrl(me.activeCrest.image) ? (
                                <img
                                  src={resolveCardImageUrl(me.activeCrest.image)!}
                                  alt={me.activeCrest.name}
                                  referrerPolicy="no-referrer"
                                  loading="eager"
                                  decoding="sync"
                                  className="w-full h-full object-contain"
                                />
                              ) : (
                                <CardView card={me.activeCrest} size="xs" fillParent minimalBattleView showPower={false} />
                              )}
                            </div>
                          ) : (me.crestDeck?.length || 0) > 0 ? (
                            <button
                              type="button"
                              onClick={() => setCrestModalOpen(true)}
                              style={{ zIndex: 1 }}
                              className="relative w-[157px] h-[112px] min-[400px]:w-[160px] min-[400px]:h-[114px] sm:w-[190px] sm:h-[136px] lg:w-[221px] lg:h-[158px] shrink-0 rounded-lg overflow-hidden border border-amber-400/60 bg-slate-950/80 shadow-lg cursor-pointer group hover:scale-[1.03] transition-transform"
                              title="เปิด Crest Deck เพื่อติดตั้ง Crest"
                            >
                              {resolveCardImageUrl(me.crestDeck![0].image) ? (
                                <img
                                  src={resolveCardImageUrl(me.crestDeck![0].image)!}
                                  alt={me.crestDeck![0].name}
                                  referrerPolicy="no-referrer"
                                  loading="eager"
                                  decoding="sync"
                                  className="w-full h-full object-contain"
                                />
                              ) : (
                                <CardView card={me.crestDeck![0]} size="xs" fillParent minimalBattleView showPower={false} />
                              )}
                            </button>
                          ) : null}

                          {myFaceUpGUnits.map((gCard, idx) => (
                            <div
                              key={`my-g-faceup-${gCard.id}-${idx}`}
                              onClick={() => setInspectCard({ card: gCard })}
                              style={{
                                zIndex: idx + 2,
                                transform: `translateY(${Math.min(idx, 6) * 1.5}px)`,
                              }}
                              className={`relative w-[108px] h-[151px] min-[400px]:w-[110px] min-[400px]:h-[154px] sm:w-[132px] sm:h-[185px] lg:w-[152px] lg:h-[213px] rounded-md overflow-hidden border border-amber-400/75 bg-slate-950 shadow-[0_4px_12px_rgba(0,0,0,0.82)] shrink-0 cursor-pointer transition-transform duration-150 hover:border-amber-300 ${
                                idx === 0 ? gOverlapFirst : gOverlapNext
                              }`}
                              title={`สไตรด์หงายหน้า: ${gCard.name}`}
                            >
                              <CardView card={gCard} size="board" fillParent minimalBattleView showPower={false} />
                            </div>
                          ))}
                        </div>
                      );
                    })()}

                    {(me.gZone?.length || 0) > 0 && (
                      <button
                        type="button"
                        onClick={() => setStrideModalOpen(true)}
                        className="px-2 py-0.5 rounded bg-cyan-950/60 hover:bg-cyan-900/60 text-[8px] sm:text-[9px] font-bold text-cyan-200 cursor-pointer"
                      >
                        G ({me.gZone?.length || 0})
                      </button>
                    )}

                    {/* Visual Stacked Set Orders (No Crests, No Count Pill) */}
                    {myOrdersOnly.length > 0 && (() => {
                      const stackOverlapClass =
                        myOrdersOnly.length >= 8
                          ? '-ml-[94px] min-[400px]:-ml-[96px] sm:-ml-[115px] lg:-ml-[133px] first:ml-0'
                          : myOrdersOnly.length >= 5
                            ? '-ml-[88px] min-[400px]:-ml-[90px] sm:-ml-[108px] lg:-ml-[124px] first:ml-0'
                            : '-ml-[78px] min-[400px]:-ml-[80px] sm:-ml-[96px] lg:-ml-[112px] first:ml-0';
                      return (
                        <div
                          ref={myOrderRef}
                          onClick={() => setOrderModalOpen(true)}
                          className="relative cursor-pointer group shrink-0 flex items-start justify-start pb-2 max-w-full"
                          title={`Order Zone (${myOrdersOnly.length} ใบ)`}
                        >
                          {myOrdersOnly.map((ord, idx) => (
                            <div
                              key={`my-order-stack-${ord.id}-${idx}`}
                              style={{
                                zIndex: idx + 1,
                                transform: `translateY(${Math.min(idx, 6) * 1.5}px)`,
                              }}
                              className={`relative w-[108px] h-[151px] min-[400px]:w-[110px] min-[400px]:h-[154px] sm:w-[132px] sm:h-[185px] lg:w-[152px] lg:h-[213px] rounded-md overflow-hidden border border-cyan-400/60 bg-slate-950 shadow-[0_4px_12px_rgba(0,0,0,0.8)] shrink-0 transition-transform duration-150 group-hover:border-cyan-300 ${stackOverlapClass}`}
                            >
                              <CardView card={ord} size="board" fillParent minimalBattleView showPower={false} />
                            </div>
                          ))}
                        </div>
                      );
                    })()}

                    {/* Quick Interactive Order Skills */}
                    {me.orderZone.some((c) => c.id === 'order-tachyon-medicine') && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!isMyTurn || currentPhase !== 'MAIN') {
                            showFieldToast('สามารถใช้งานได้เฉพาะใน Main Phase ของเทิร์นคุณเท่านั้น');
                            return;
                          }
                          if (me.tachyonMedicineUsedThisTurn) {
                            showFieldToast('ความสามารถของ ยาปริศนาของทาคิออน ใช้ไปแล้วในเทิร์นนี้ (1/Turn)');
                            return;
                          }
                          if (!me.damage.some((d) => d.isFaceUp)) {
                            showFieldToast('ต้องมี Counter Blast อย่างน้อย 1 ใบ (หงายหน้า) ใน Damage Zone');
                            return;
                          }
                          if (me.hand.length === 0) {
                            showFieldToast('ต้องมีการ์ดบนมืออย่างน้อย 1 ใบเพื่อทิ้งเป็นคอส');
                            return;
                          }
                          setTachyonMedicineModalOpen(true);
                        }}
                        className="w-full py-0.5 sm:py-1 px-1 sm:px-2 rounded-md sm:rounded-lg bg-gradient-to-r from-teal-600 to-emerald-600 hover:brightness-110 text-white font-black text-[7px] sm:text-[9px] uppercase tracking-wider shadow flex items-center justify-center gap-0.5 cursor-pointer"
                      >
                        <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                        <span className="truncate">[ACT] ยาปริศนา</span>
                      </button>
                    )}

                    {me.orderZone.some((c) => c.id === 'order-tachyon-sugar') && (
                      <button
                        type="button"
                        disabled={!isMyTurn || currentPhase !== 'MAIN' || myOrdersOnly.length < 4}
                        onClick={(e) => {
                          e.stopPropagation();
                          const sugarIdx = me.orderZone.findIndex((c) => c.id === 'order-tachyon-sugar');
                          onAction({ type: 'TACHYON_SUGAR_PROMPT', orderIndex: sugarIdx >= 0 ? sugarIdx : undefined });
                        }}
                        className="w-full py-0.5 sm:py-1 px-1 sm:px-2 rounded-md sm:rounded-lg bg-gradient-to-r from-amber-600 to-orange-600 hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-[7px] sm:text-[9px] uppercase tracking-wider shadow flex items-center justify-center gap-0.5 cursor-pointer"
                      >
                        <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                        <span className="truncate">[ACT] น้ำตาล</span>
                      </button>
                    )}

                    {selectedHandIndex !== null &&
                      me.hand[selectedHandIndex] &&
                      (me.hand[selectedHandIndex].cardType.includes('ORDER') ||
                        me.hand[selectedHandIndex].cardType === 'CREST') && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePlayOrderFromHand();
                          }}
                          className="w-full py-1 sm:py-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 hover:brightness-110 text-white font-black text-[8px] sm:text-[10px] uppercase tracking-wider shadow cursor-pointer"
                        >
                          ✦ เล่น Order
                        </button>
                      )}
                  </div>

                  {/* 2. DAMAGE ZONE (Flush Far Left) */}
                  <div ref={myDamageRef} className="w-full flex flex-col items-start gap-1">
                    <DamageZoneStack
                      damage={me.damage}
                      align="left"
                      hiddenSlotIndices={Object.keys(hiddenDamageSlots)
                        .filter((k) => k.startsWith('me:') && hiddenDamageSlots[k])
                        .map((k) => Number(k.slice(3)))}
                      onInspectCard={(card) => setInspectCard({ card })}
                    />
                    {isTestMode && (
                      <button
                        type="button"
                        onClick={() => setTestDamageModalOpen(true)}
                        className="w-full min-h-[38px] px-2.5 py-1.5 rounded-lg bg-rose-950/90 hover:bg-rose-900 border-2 border-rose-500/65 text-rose-200 text-xs sm:text-sm font-black tabular-nums flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <ShieldAlert className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-300 shrink-0" />
                        <span>จัดการ Damage ({me.damage.length})</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* PLAYER CENTER: Front Row (FL - VC - FR) & Back Row (BL - BC - BR) with Symmetric Midpoint Alignment */}
                <div className="w-full flex flex-col items-center gap-[90px] min-[400px]:gap-[98px] sm:gap-[108px] lg:gap-[118px] pt-3 sm:pt-4 pb-5 sm:pb-6">
                  <div className="w-full flex items-center justify-evenly">
                    {renderCircleSlot(me.rearguards.RC_FRONT_LEFT, 'FL', 'RC_FRONT_LEFT')}
                    {renderCircleSlot(me.vanguard, 'VC', 'VC')}
                    {renderCircleSlot(me.rearguards.RC_FRONT_RIGHT, 'FR', 'RC_FRONT_RIGHT')}
                  </div>
                  <div className="w-full flex items-center justify-evenly">
                    {renderCircleSlot(me.rearguards.RC_BACK_LEFT, 'BL', 'RC_BACK_LEFT')}
                    <div className="w-[112px] min-[400px]:w-[114px] sm:w-[136px] lg:w-[158px] flex justify-center shrink-0">
                      {renderCircleSlot(me.rearguards.RC_BACK_CENTER, 'BOOST', 'RC_BACK_CENTER')}
                    </div>
                    {renderCircleSlot(me.rearguards.RC_BACK_RIGHT, 'BR', 'RC_BACK_RIGHT')}
                  </div>
                </div>

                {/* PLAYER RIGHT: Flush Far Right — Enlarged Bind Pill -> VC-Sized Deck & Ride Deck (Mid) -> Drop Zone (Bottom) */}
                <div className="relative flex flex-col gap-2 sm:gap-2 items-end">
                  {renderHandSearchDeckRevealOverlay(myPlayerId, 'ME')}
                  {/* Enlarged Player Bind Zone Pill Directly Above Deck */}
                  <div className="flex items-center justify-end gap-1.5 flex-wrap">
                    <button
                      ref={myBindRef}
                      type="button"
                      onClick={() => setBindModalOpen(true)}
                      className="min-h-[34px] sm:min-h-[40px] px-3 sm:px-4 py-1 sm:py-1.5 rounded-lg bg-purple-950/90 hover:bg-purple-900 border-2 border-purple-500/70 text-purple-200 text-[13px] sm:text-[16px] font-black tabular-nums flex items-center gap-1.5 cursor-pointer transition-colors shadow-md"
                      title="เปิดดู Bind Zone ของคุณ"
                    >
                      <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5 text-purple-300 shrink-0" />
                      <span>BIND {me.bindZone?.length || 0}</span>
                    </button>
                    {isTestMode && (
                      <>
                        <button
                          type="button"
                          onClick={() => setTestDeckModalOpen(true)}
                          className="min-h-[34px] sm:min-h-[40px] px-2.5 sm:px-3 py-1 rounded-lg bg-amber-950/90 hover:bg-amber-900 border border-amber-500/65 text-amber-200 text-xs sm:text-sm font-black tabular-nums flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                          title="ดู / ดึงขึ้นมือ / จัดเรียง Deck"
                        >
                          <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 shrink-0" />
                          <span>ดู DECK</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setTestClonerTarget('SOUL')}
                          className="min-h-[34px] sm:min-h-[40px] px-2.5 sm:px-3 py-1 rounded-lg bg-cyan-950/90 hover:bg-cyan-900 border border-cyan-500/65 text-cyan-200 text-xs sm:text-sm font-black flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                          title="โคลนการ์ดเข้า Soul หรือ Damage Zone"
                        >
                          <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-300 shrink-0" />
                          <span>โคลนการ์ด</span>
                        </button>
                      </>
                    )}
                  </div>

                  {/* DECK & RIDE DECK (Side-by-Side, Flush Right, VC-Sized Symmetrical) */}
                  <div className="flex items-center justify-end gap-1 sm:gap-1.5">
                    {renderDeckBox('DECK', me.deck.length, {
                      onClick: handleMyDeckClick,
                      highlight: isMyTurn && currentPhase === 'STAND_DRAW',
                      isShuffling: Boolean(activeShuffles.ME),
                      shuffleEventId: activeShuffles.ME?.id || null,
                      subBadge: isMyTurn && currentPhase === 'STAND_DRAW' ? 'จั่ว!' : undefined,
                      deckRef: myDeckRef,
                      revealCardOverlay: renderDeckRevealOverlay(
                        pendingReveal && pendingReveal.playerId === myPlayerId ? pendingReveal : null,
                        'right'
                      ),
                    })}
                    {renderDeckBox('RIDE DECK', me.rideDeck.length, {
                      onClick: handleRideDeckClick,
                      highlight: isMyTurn && currentPhase === 'RIDE' && !me.hasRiddenThisTurn && nextRideCardIdx !== -1,
                      subBadge:
                        isMyTurn && currentPhase === 'RIDE' && !me.hasRiddenThisTurn && nextRideCard
                          ? `G${nextRideCard.grade}`
                          : myRideDeckFaceUpCount > 0
                            ? `หงาย ${myRideDeckFaceUpCount}`
                            : undefined,
                      dimEmpty: true,
                    })}
                  </div>

                  {/* DROP ZONE (Locked Directly Below Deck) & MARKER DECK (Directly Below Ride Deck, Flush Right, VC-Sized) */}
                  <div className="flex items-start justify-end gap-1 sm:gap-1.5">
                    <div
                      ref={myDropRef}
                      onClick={() => setDropModalOpen(true)}
                      className="relative w-[120px] h-[168px] min-[400px]:w-[128px] min-[400px]:h-[179px] sm:w-[148px] sm:h-[207px] lg:w-[166px] lg:h-[232px] rounded-lg border border-slate-400/60 sm:border-2 hover:border-cyan-300 bg-slate-950/80 cursor-pointer overflow-hidden flex flex-col items-center justify-end transition-colors shrink-0"
                      title="แตะเพื่อดู Drop Zone / สกิลในดรอป / Removed Zone"
                    >
                      {myTopDropCard ? (
                        <div className="absolute inset-0">
                          <CardView card={myTopDropCard} size="board" fillParent minimalBattleView showPower={false} />
                        </div>
                      ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
                          <Trash2 className="w-6 h-6 sm:w-8 sm:h-8 text-slate-500" />
                        </div>
                      )}
                      <div className="relative z-10 w-full bg-gradient-to-t from-slate-950 via-slate-950/85 to-transparent px-1.5 sm:px-2 py-1 sm:py-1.5 flex items-end justify-between">
                        <span className="text-[10px] min-[400px]:text-[11px] sm:text-xs lg:text-[13px] font-black text-slate-200 uppercase leading-none">DROP</span>
                        <span className="text-lg min-[400px]:text-xl sm:text-2xl lg:text-[28px] font-black tabular-nums text-white leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">{me.drop.length}</span>
                      </div>
                    </div>

                    {((me.markerDeck?.length || 0) > 0 ||
                      Object.values(me.rcMarkers || {}).some((arr) => (arr?.length || 0) > 0) ||
                      Object.values(me.rearguards || {}).some((u) => Boolean(u && isPlantTokenCard(u.card)))) ? (
                      <button
                        type="button"
                        onClick={() => setMarkerModalOwner('PLAYER')}
                        className="relative w-[120px] h-[168px] min-[400px]:w-[128px] min-[400px]:h-[179px] sm:w-[148px] sm:h-[207px] lg:w-[166px] lg:h-[232px] rounded-[5px] sm:rounded-[7px] border sm:border-2 border-emerald-400/80 hover:border-emerald-300 bg-slate-950/90 overflow-hidden flex flex-col justify-end cursor-pointer transition-colors duration-150 shadow-[0_0_14px_rgba(16,185,129,0.3)] shrink-0"
                        title={`เปิดดู Marker & Token ของคุณ (เหลือ ${me.markerDeck?.length || 0} ใบ · วางบนสนามแล้ว ${Object.values(me.rcMarkers || {}).reduce((sum, arr) => sum + (arr?.length || 0), 0)} ใบ)`}
                      >
                        {(me.markerDeck?.[0] || CARD_DATABASE['marker-dragontree']) && (
                          <div className="absolute inset-0 opacity-95">
                            <CardView
                              card={me.markerDeck?.[0] || CARD_DATABASE['marker-dragontree']}
                              size="board"
                              fillParent
                              minimalBattleView
                              showPower={false}
                            />
                          </div>
                        )}
                        <div className="relative z-10 w-full bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent px-1.5 sm:px-2 py-1 sm:py-1.5 flex items-end justify-between">
                          <span className="text-[10px] min-[400px]:text-[11px] sm:text-xs lg:text-[13px] font-black text-emerald-300 uppercase leading-none">
                            {me.markerDeck?.some((c) => c.cardType === 'MARKER') ? 'MARKER' : 'TOKEN'}
                          </span>
                          <span className="text-lg min-[400px]:text-xl sm:text-2xl lg:text-[28px] font-black tabular-nums text-white leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                            {me.markerDeck?.length || 0}
                          </span>
                        </div>
                      </button>
                    ) : (
                      <div className="w-[120px] h-[168px] min-[400px]:w-[128px] min-[400px]:h-[179px] sm:w-[148px] sm:h-[207px] lg:w-[166px] lg:h-[232px] shrink-0 flex flex-col items-end justify-start">
                        <div className="hidden sm:flex flex-col gap-1 text-[11px] pt-1">
                          <button
                            type="button"
                            onClick={() => setDropModalOpen(true)}
                            className="text-right font-bold text-slate-200 hover:text-cyan-300 transition-colors cursor-pointer"
                          >
                            เปิดดู Drop Zone ({me.drop.length})
                          </button>
                          <span className="text-[10px] text-slate-400 leading-snug text-right">
                            รวมการ์ด Removed ({me.removedFromGameZone?.length || 0})
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                </div>
              </div>
            </div>
            </div>
          </div>
          </div>
        </section>
      </main>

      {/* ================= TOP-ANCHORED PROMPTS (NEVER COVER PLAYER BACK ROW OR HAND) ================= */}
      {(fieldToast ||
        selectedSwapZone ||
        (pendingFieldRcCall && pendingFieldRcCall.targetSide !== 'OPPONENT') ||
        roomState.pendingValstraxG3Divine?.playerId === myPlayerId) && (
        <div className="pointer-events-none fixed top-12 sm:top-14 inset-x-1.5 sm:inset-x-4 z-45 flex flex-col items-center gap-1.5">
          {fieldToast && (
            <div className="pointer-events-auto w-full max-w-md bg-rose-950/98 border border-rose-500/80 rounded-xl px-3 py-1.5 text-[11px] sm:text-xs font-bold text-rose-100 flex items-center justify-between gap-2 shadow-xl">
              <span>{fieldToast}</span>
              <button
                type="button"
                onClick={() => setFieldToast(null)}
                className="text-rose-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {selectedSwapZone && (
            <div className="pointer-events-auto w-full max-w-md bg-cyan-950/98 border border-cyan-400 rounded-xl px-3 py-1.5 flex items-center justify-between gap-3 shadow-xl">
              <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold text-cyan-100">
                <ArrowUpDown className="w-4 h-4 text-cyan-300 shrink-0" />
                <span>แตะช่องคู่แนวตั้ง (หน้า ↔ หลัง) เพื่อสลับ</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSwapZone(null)}
                className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-cyan-400/50 text-cyan-200 text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> ยกเลิก
              </button>
            </div>
          )}

          {pendingFieldRcCall && pendingFieldRcCall.targetSide !== 'OPPONENT' && (
            <div
              className={`pointer-events-auto w-full max-w-lg rounded-2xl px-2.5 sm:px-3 py-1.5 sm:py-2 flex items-center justify-between gap-2 shadow-2xl border-2 ${
                pendingFieldRcCall.highlightVariant === 'RETIRE'
                  ? 'bg-rose-950/95 border-rose-400'
                  : pendingFieldRcCall.highlightVariant === 'BUFF'
                    ? 'bg-amber-950/95 border-amber-400'
                    : pendingFieldRcCall.highlightVariant === 'STAND'
                      ? 'bg-cyan-950/95 border-cyan-400'
                      : 'bg-emerald-950/95 border-emerald-400'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {pendingFieldRcCall.selectedCard && (
                  <div
                    className={`w-8 h-11 sm:w-9 sm:h-12 rounded border overflow-hidden shrink-0 ${
                      pendingFieldRcCall.highlightVariant === 'RETIRE'
                        ? 'border-rose-400'
                        : pendingFieldRcCall.highlightVariant === 'BUFF'
                          ? 'border-amber-400'
                          : pendingFieldRcCall.highlightVariant === 'STAND'
                            ? 'border-cyan-400'
                            : 'border-emerald-400'
                    }`}
                  >
                    <CardView card={pendingFieldRcCall.selectedCard} size="xs" fillParent showPower={false} />
                  </div>
                )}
                <div className="min-w-0">
                  <span
                    className={`text-[11px] sm:text-xs font-black block truncate ${
                      pendingFieldRcCall.highlightVariant === 'RETIRE'
                        ? 'text-rose-300'
                        : pendingFieldRcCall.highlightVariant === 'BUFF'
                          ? 'text-amber-300'
                          : pendingFieldRcCall.highlightVariant === 'STAND'
                            ? 'text-cyan-300'
                            : 'text-emerald-300'
                    }`}
                  >
                    {pendingFieldRcCall.title}
                  </span>
                  <span
                    className={`text-[9px] sm:text-[10px] block leading-tight line-clamp-1 ${
                      pendingFieldRcCall.highlightVariant === 'RETIRE'
                        ? 'text-rose-100/90'
                        : pendingFieldRcCall.highlightVariant === 'BUFF'
                          ? 'text-amber-100/90'
                          : pendingFieldRcCall.highlightVariant === 'STAND'
                            ? 'text-cyan-100/90'
                            : 'text-emerald-100/90'
                    }`}
                  >
                    {pendingFieldRcCall.subtitle ||
                      (pendingFieldRcCall.highlightVariant === 'MARKER'
                        ? 'แตะช่อง (RC) บนสนามที่ต้องการวางมาร์คเกอร์'
                        : pendingFieldRcCall.highlightVariant === 'RETIRE'
                          ? 'แตะช่อง (RC) บนสนามที่ต้องการรีไทร์'
                          : pendingFieldRcCall.highlightVariant === 'BUFF'
                            ? 'แตะยูนิตบนสนามที่ต้องการเพิ่มพลัง'
                            : pendingFieldRcCall.highlightVariant === 'STAND'
                              ? 'แตะเรียร์การ์ดที่ต้องการ Stand'
                              : 'แตะช่อง (RC) บนสนามที่ต้องการคอล')}
                  </span>
                </div>
              </div>
              {pendingFieldRcCall.onCancel && (
                <button
                  type="button"
                  onClick={() => {
                    const cancelFn = pendingFieldRcCall.onCancel;
                    setPendingFieldRcCall(null);
                    cancelFn?.();
                  }}
                  className={`min-h-[34px] px-2.5 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 border text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer ${
                    pendingFieldRcCall.highlightVariant === 'RETIRE'
                      ? 'border-rose-400/50 text-rose-200'
                      : pendingFieldRcCall.highlightVariant === 'BUFF'
                        ? 'border-amber-400/50 text-amber-200'
                        : pendingFieldRcCall.highlightVariant === 'STAND'
                          ? 'border-cyan-400/50 text-cyan-200'
                          : 'border-emerald-400/50 text-emerald-200'
                  }`}
                >
                  <X className="w-3.5 h-3.5" /> ยกเลิก
                </button>
              )}
            </div>
          )}

          {/* COMPACT NON-BLOCKING VALSTRAX DIVINE SKILL SOURCE SELECTOR */}
          {roomState.pendingValstraxG3Divine?.playerId === myPlayerId && (() => {
            const deckCands = me.deck.map((card, idx) => ({ card, idx })).filter(({ card }) => isWrathValstrax(card));
            const dropCands = me.drop.map((card, idx) => ({ card, idx })).filter(({ card }) => isWrathValstrax(card));
            const activeSource =
              divineSourceTab === 'DROP'
                ? dropCands.length > 0
                  ? 'DROP'
                  : 'DECK'
                : deckCands.length > 0
                  ? 'DECK'
                  : 'DROP';
            const activeCands = activeSource === 'DROP' ? dropCands : deckCands;
            const willPersona = (opponent?.vanguard?.card.grade || 0) >= 3 && !me.personaRideUsedThisTurn;
            return (
              <section className="pointer-events-auto w-full max-w-xl rounded-2xl border border-amber-400/80 bg-slate-950/98 px-3 py-2 shadow-[0_0_24px_rgba(245,158,11,0.35)]">
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-800/80">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-black text-amber-300 truncate">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>Divine Skill · เลือกแหล่งไรด์ [Stand] ทันที</span>
                      {willPersona && (
                        <span className="text-[10px] text-rose-300 font-bold whitespace-nowrap">
                          · +Persona Ride
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-900 border border-slate-800">
                      <button
                        type="button"
                        onClick={() => setDivineSourceTab('DECK')}
                        className={`px-2 py-1 rounded-md text-[10px] sm:text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                          activeSource === 'DECK'
                            ? 'bg-amber-500 text-slate-950'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        กอง ({deckCands.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setDivineSourceTab('DROP')}
                        className={`px-2 py-1 rounded-md text-[10px] sm:text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                          activeSource === 'DROP'
                            ? 'bg-amber-500 text-slate-950'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        ดรอป ({dropCands.length})
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAction({ type: 'VALSTRAX_DIVINE_SKILL_CONFIRM' })}
                      className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] sm:text-xs font-bold cursor-pointer"
                    >
                      ยกเลิก
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pt-1.5 pb-0.5">
                  {activeCands.length === 0 ? (
                    <span className="text-[11px] text-slate-400 py-1">
                      ไม่พบ มังกรเพลิงพิโรธ วัลสแตรกซ์ ใน{activeSource === 'DECK' ? 'กองการ์ด' : 'ดรอป'}
                    </span>
                  ) : (
                    activeCands.map(({ card, idx }) => (
                      <button
                        key={`float-divine-${activeSource}-${card.id}-${idx}`}
                        type="button"
                        onClick={() => {
                          soundFx.playRide();
                          onAction({
                            type: 'VALSTRAX_DIVINE_SKILL_CONFIRM',
                            source: activeSource,
                            index: idx,
                            skipRevealModal: true,
                          });
                        }}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-amber-400/55 bg-slate-900/90 hover:border-amber-300 hover:bg-amber-500/15 transition-colors cursor-pointer shrink-0"
                      >
                        <CardView card={card} size="xs" minimalBattleView showPower={false} />
                        <div className="text-left">
                          <div className="text-[11px] font-black text-white max-w-[160px] truncate">
                            {card.name}
                          </div>
                          <div className="text-[10px] font-bold text-amber-300">
                            แตะเพื่อไรด์ [Stand] จาก{activeSource === 'DECK' ? 'กอง' : 'ดรอป'}
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </section>
            );
          })()}
        </div>
      )}

      {/* ================= PINNED COLLAPSIBLE HAND DRAWER & BATTLE CLASH DOCK ABOVE HAND ================= */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center">
        <div className="relative w-full px-0.5 sm:px-1.5 flex flex-col gap-1">
          {/* FLOATING COMPACT CLASH / UNIT NAME / OPPONENT-TARGET PROMPT ABOVE BOTTOM HAND BAR */}
          {((currentAttack && !myActiveTrigger) ||
            (pendingFieldRcCall && pendingFieldRcCall.targetSide === 'OPPONENT') ||
            (previewItem && currentPhase === 'MAIN')) && (
            <div
              className={`pointer-events-none flex flex-col items-center gap-1 max-h-[32dvh] overflow-y-auto overscroll-contain ${
                isHandCollapsed
                  ? 'absolute inset-x-1 sm:inset-x-1.5 bottom-[68px] sm:bottom-[76px] z-20'
                  : 'w-full px-0.5 sm:px-0 mb-0.5'
              }`}
            >
              {/* Compact Overhead Attack Clash Bar (Positioned neatly above Hand Drawer without obscuring Playmat) */}
              {currentAttack && !myActiveTrigger && (
                <div className="pointer-events-auto w-full max-w-xl bg-slate-950/98 border border-amber-400/80 rounded-xl px-2.5 sm:px-3 py-1.5 shadow-[0_6px_22px_rgba(0,0,0,0.88)] flex flex-wrap sm:flex-nowrap items-center justify-between gap-1.5 sm:gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
                      <Swords className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] sm:text-xs font-black text-white tabular-nums whitespace-nowrap">
                        ATK {currentAttack.totalAttackerPower.toLocaleString()} <span className="text-slate-400 font-bold">vs</span> DEF {currentAttack.totalDefenderPower.toLocaleString()}
                      </span>
                      {(() => {
                        const atkOwnerField = roomState.players[roomState.activePlayerId];
                        const atkUnit = atkOwnerField
                          ? currentAttack.attackerZone === 'VC'
                            ? atkOwnerField.vanguard
                            : atkOwnerField.rearguards[currentAttack.attackerZone as keyof typeof atkOwnerField.rearguards]
                          : null;
                        const totalAtkCrit =
                          (atkUnit ? atkUnit.card.critical + atkUnit.tempCritical : 1) +
                          (currentAttack.junglePocketCritBonus || 0) +
                          (currentAttack.dragstriderCritBonus || 0);
                        if (totalAtkCrit <= 1) return null;
                        return (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-[10px] font-black text-yellow-300 tabular-nums">
                            <CriticalStatIcon className="w-3 h-3" />
                            {totalAtkCrit}
                          </span>
                        );
                      })()}
                      <span className="text-[9px] sm:text-[10px] font-black text-amber-300 uppercase whitespace-nowrap">
                        {currentAttack.step === 'GUARD_STEP'
                          ? 'GUARD'
                          : currentAttack.step === 'DRIVE_STEP'
                            ? `DRIVE (${currentAttack.remainingDrives})`
                            : currentAttack.step === 'DAMAGE_STEP'
                              ? 'DAMAGE'
                              : 'DONE'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 ml-auto">
                    {isDefender && (
                      <>
                        <button
                          type="button"
                          disabled={isUiInputLocked}
                          onClick={() => {
                            if (isUiInputLocked) return;
                            autoOpenedAttackKeyRef.current = `${roomState.currentTurn}-${currentAttack.attackerZone}-${currentAttack.targetZone}`;
                            setGuardModalOpen(true);
                          }}
                          className="px-2.5 sm:px-3 py-1 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 disabled:opacity-60 text-slate-950 font-black text-[10px] sm:text-xs uppercase shadow cursor-pointer"
                        >
                          🛡 Guard
                        </button>
                        <button
                          type="button"
                          disabled={isUiInputLocked}
                          onClick={() => {
                            if (isUiInputLocked) return;
                            onAction({ type: 'PASS_GUARD' });
                            setGuardModalOpen(false);
                          }}
                          className="px-2.5 sm:px-3 py-1 rounded-lg bg-rose-600/90 hover:bg-rose-500 disabled:opacity-60 text-white font-black text-[10px] sm:text-xs uppercase shadow cursor-pointer"
                        >
                          Pass
                        </button>
                      </>
                    )}
                    {isMyTurn && currentAttack.step === 'DRIVE_STEP' && !hasBlockingBattlePrompt && (
                      <button
                        type="button"
                        disabled={isUiInputLocked}
                        onClick={() => {
                          if (isUiInputLocked) return;
                          onAction({ type: 'PERFORM_DRIVE_CHECK' });
                        }}
                        className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-400 disabled:opacity-60 text-slate-950 font-black text-[10px] sm:text-xs uppercase shadow cursor-pointer"
                      >
                        ✦ Drive ({currentAttack.remainingDrives})
                      </button>
                    )}
                    {isMyTurn &&
                      currentAttack.step === 'DAMAGE_STEP' &&
                      (currentAttack.pendingDamageCount === undefined || currentAttack.pendingDamageCount > 0) &&
                      !hasBlockingBattlePrompt && (
                        <button
                          type="button"
                          disabled={isUiInputLocked}
                          onClick={() => {
                            if (isUiInputLocked) return;
                            soundFx.playDamage();
                            onAction({ type: 'PERFORM_DAMAGE_CHECK' });
                          }}
                          className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-rose-600 to-red-600 disabled:opacity-60 text-white font-black text-[10px] sm:text-xs uppercase shadow cursor-pointer"
                        >
                          เช็คดาเมจ
                        </button>
                      )}
                    {currentAttack.step === 'DONE' && (
                      <button
                        type="button"
                        disabled={isUiInputLocked}
                        onClick={() => {
                          if (isUiInputLocked) return;
                          onAction({ type: 'END_ATTACK_STEP' });
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-[10px] sm:text-xs font-bold text-slate-100 border border-slate-600 cursor-pointer"
                      >
                        จบการปะทะ
                      </button>
                    )}
                  </div>
                </div>
              )}
              {/* Compact Unit / Crest Name + Quick [ACT] / Column Swap + ดู 3D Bar (Strictly NO skill description) */}
              {previewItem && currentPhase === 'MAIN' && !currentAttack && (() => {
                const isOpp = Boolean(previewItem.isOpponent);
                const ownerField = isOpp ? opponent : me;
                const liveUnit = previewItem.unit
                  ? ownerField
                    ? getUnit(ownerField, previewItem.unit.zone)
                    : null
                  : null;
                if (previewItem.unit && (!liveUnit || liveUnit.instanceId !== previewItem.unit.instanceId)) {
                  return null;
                }
                const card = liveUnit?.card || previewItem.card;
                const zone = liveUnit?.zone || previewItem.zone;
                const canShowMyAct = !isOpp && isMyTurn && currentPhase === 'MAIN';
                const canSwap =
                  canShowMyAct &&
                  Boolean(liveUnit && zone && zone !== 'VC' && zone !== 'RC_BACK_CENTER');

                const isNirvana =
                  (card.name.includes('เนอร์วานา') || card.name.includes('Nirvana')) &&
                  !card.name.includes('มหาเนอร์วานา') &&
                  zone === 'VC';
                const canNirvana = canShowMyAct && isNirvana && !me.nirvanaActUsedThisTurn;

                const isMahaNirvana =
                  (card.name.includes('มหาเนอร์วานา') || card.id === 'de-012') && zone === 'VC';
                const canMahaNirvana = canShowMyAct && isMahaNirvana && !me.mahaNirvanaActUsedThisTurn;

                const isTachyonG3 =
                  (card.id === 'agnes-tachyon' ||
                    (card.grade === 3 &&
                      card.name.includes('ทาคิออน') &&
                      !card.name.includes('อณุภาคเร็วเหนือแสง'))) &&
                  zone === 'VC';
                const canTachyonG3 = canShowMyAct && isTachyonG3 && !me.tachyonG3ActUsedThisTurn;

                const isDaiwa =
                  (card.id.startsWith('daiwa-scarlet-perfect') || card.name.includes('ไดวะ สกาเล็ต')) &&
                  Boolean(liveUnit && zone !== 'VC');
                const canDaiwa =
                  canShowMyAct &&
                  isDaiwa &&
                  !me.daiwaScarletActUsedThisTurn &&
                  me.orderZone.filter((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma').length >= 1;

                const isMikani =
                  (card.id.startsWith('dual-go-ahead-mikani') || card.name === 'โก·อเฮด มิคานิ') &&
                  Boolean(liveUnit && zone && zone !== 'VC');
                const canMikani = canShowMyAct && isMikani && (me.vanguard?.card.grade || 0) >= 3;

                const isValstraxDivine = isBaseG3Valstrax(card) && zone === 'VC';
                const canValstraxDivine =
                  canShowMyAct &&
                  isValstraxDivine &&
                  !me.divineSkillUsedThisGame &&
                  me.damage.length >= 4 &&
                  (me.deck.some((c) => isWrathValstrax(c)) || me.drop.some((c) => isWrathValstrax(c)));

                const isValstraxWrath = isWrathValstrax(card) && zone === 'VC';
                const canValstraxWrath =
                  canShowMyAct &&
                  isValstraxWrath &&
                  !me.valstraxWrathActUsedThisTurn &&
                  canPayCbWithDiscount(me, 1, 'VANGUARD') &&
                  me.soul.length >= 1;

                const isBicoMasques =
                  (card.id.startsWith('ds-astroea-bico-masques') || card.name.includes('ไบโค•มาสก์ส')) &&
                  zone === 'VC' &&
                  isBicoMasquesCard(card);
                const canBicoMasques =
                  canShowMyAct &&
                  isBicoMasques &&
                  !me.bicoMasquesActUsedThisTurn &&
                  (me.hand.some((c) => isAstroeaName(c) && c.name !== card.name) ||
                    me.soul.some((c) => isAstroeaName(c) && c.name !== card.name) ||
                    me.drop.some((c) => isAstroeaName(c) && c.name !== card.name));

                const isSchwart =
                  (card.id.startsWith('ds-astroea-g1') || card.name.includes('ชวาร์ต=สปาร์ด้า')) &&
                  Boolean(liveUnit && zone && zone !== 'VC');
                const canSchwart =
                  canShowMyAct &&
                  isSchwart &&
                  !me.schwartSpardaActUsedThisTurn &&
                  (opponent?.vanguard?.card.grade || 0) >= 3 &&
                  me.soul.some(isTriggerCard);

                const isTuran =
                  (card.id.startsWith('ds-astroea-g2') || card.name.includes('ทูรัน=ไดน่า')) &&
                  Boolean(liveUnit && zone && zone !== 'VC');
                const canTuran =
                  canShowMyAct &&
                  isTuran &&
                  !me.turanDynaActUsedThisTurn &&
                  Boolean(me.vanguard && isAlmajestarName(me.vanguard.card)) &&
                  canPayCbWithDiscount(me, 1, 'OTHER') &&
                  me.drop.filter(isTriggerCard).length >= 2;

                const isDemon =
                  (card.id.startsWith('ds-demon-sheridder') || card.name.includes('เดม่อน•เชริเดอร์')) &&
                  Boolean(liveUnit && zone && zone !== 'VC');
                const canDemon =
                  canShowMyAct &&
                  isDemon &&
                  !me.demonSheridderActUsedThisTurn &&
                  (me.vanguard?.card.grade || 0) >= 3 &&
                  me.soul.length >= 2;

                const isCleanSweep =
                  (card.id.startsWith('ds-clean-sweep') || card.name.includes('คลีนสวีป')) &&
                  Boolean(liveUnit && zone && zone !== 'VC');
                const canCleanSweep =
                  canShowMyAct &&
                  isCleanSweep &&
                  !me.cleanSweepActUsedThisTurn &&
                  Boolean(me.personaRideUsedThisTurn) &&
                  canPayCbWithDiscount(me, 1, 'OTHER');

                const isLianornG3 = isLianornG3Card(card) && zone === 'VC';
                const canLianornG3 =
                  canShowMyAct &&
                  isLianornG3 &&
                  !me.lianornG3ActUsedThisTurn &&
                  canPayCbWithDiscount(me, 1, 'VANGUARD');

                const isLianornMasques = isLianornMasquesCard(card) && zone === 'VC';
                const canLianornMasques =
                  canShowMyAct &&
                  isLianornMasques &&
                  !me.lianornMasquesActUsedThisTurn &&
                  (me.hand.some((c) => isLianornName(c) && c.name !== card.name) ||
                    me.soul.some((c) => isLianornName(c) && c.name !== card.name) ||
                    me.drop.some((c) => isLianornName(c) && c.name !== card.name));

                const isHoruhoru =
                  (card.id.startsWith('sto-horuhoru-mushroom') || card.name.includes('โฮรุโฮรุ')) &&
                  Boolean(liveUnit && zone && zone !== 'VC');
                const canHoruhoru = canShowMyAct && isHoruhoru;

                return (
                  <div className="pointer-events-auto w-full max-w-2xl bg-slate-950/98 border border-cyan-400/65 rounded-xl px-2 sm:px-3 py-1 sm:py-1.5 shadow-xl flex items-center justify-between gap-2">
                    <div
                      onClick={() => {
                        setInspectCard({ card, unit: liveUnit, isOpponent: isOpp });
                        setPreviewItem(null);
                      }}
                      className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer"
                      title="แตะเพื่อดูรูปการ์ด 3 มิติ"
                    >
                      <div className="w-7 h-10 rounded overflow-hidden border border-cyan-400/50 shrink-0 bg-slate-900">
                        <CardView card={card} size="xs" fillParent minimalBattleView showPower={false} />
                      </div>
                      <div className="min-w-0 flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[9px] sm:text-[10px] font-black shrink-0 leading-none">
                          G{card.grade}
                        </span>
                        {isOpp && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-950 border border-rose-500/70 text-rose-200 text-[8px] sm:text-[9px] font-black shrink-0 leading-none">
                            คู่แข่ง
                          </span>
                        )}
                        <span className="text-[11px] sm:text-xs font-black text-white truncate">
                          {card.name}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 flex-wrap justify-end">
                      {canShowMyAct && isNirvana && (
                        <button
                          type="button"
                          disabled={!canNirvana}
                          onClick={() => {
                            setNirvanaSkillModalOpen(true);
                            setPreviewItem(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 disabled:opacity-40 text-slate-950 font-black text-[10px] sm:text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Flame className="w-3 h-3" />
                          <span>[ACT]</span>
                        </button>
                      )}
                      {canShowMyAct && isMahaNirvana && (
                        <button
                          type="button"
                          disabled={!canMahaNirvana}
                          onClick={() => {
                            setMahaNirvanaModalOpen(true);
                            setPreviewItem(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-gradient-to-r from-rose-500 to-amber-400 disabled:opacity-40 text-white font-black text-[10px] sm:text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Crown className="w-3 h-3" />
                          <span>[ACT]</span>
                        </button>
                      )}
                      {canShowMyAct && isTachyonG3 && (
                        <button
                          type="button"
                          disabled={!canTachyonG3}
                          onClick={() => {
                            setTachyonG3ActModalOpen(true);
                            setPreviewItem(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-gradient-to-r from-teal-400 to-emerald-400 disabled:opacity-40 text-slate-950 font-black text-[10px] sm:text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>[ACT]</span>
                        </button>
                      )}
                      {canShowMyAct && isDaiwa && (
                        <button
                          type="button"
                          disabled={!canDaiwa}
                          onClick={() => {
                            onAction({ type: 'DAIWA_SCARLET_ACT_PROMPT' });
                            setPreviewItem(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-gradient-to-r from-rose-500 to-amber-500 disabled:opacity-40 text-white font-black text-[10px] sm:text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>[ACT]</span>
                        </button>
                      )}
                      {canShowMyAct && isMikani && zone && (
                        <button
                          type="button"
                          disabled={!canMikani}
                          onClick={() => {
                            onAction({ type: 'MIKANI_ACT_PROMPT', zone });
                            setPreviewItem(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-gradient-to-r from-violet-500 to-indigo-500 disabled:opacity-40 text-white font-black text-[10px] sm:text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>[ACT]</span>
                        </button>
                      )}
                      {canShowMyAct && isValstraxDivine && (
                        <button
                          type="button"
                          disabled={!canValstraxDivine}
                          onClick={() => {
                            setDivineSourceTab(me.deck.some((c) => isWrathValstrax(c)) ? 'DECK' : 'DROP');
                            onAction({ type: 'VALSTRAX_DIVINE_SKILL_PROMPT' });
                            setPreviewItem(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-gradient-to-r from-amber-500 to-rose-600 disabled:opacity-40 text-white font-black text-[10px] sm:text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Divine</span>
                        </button>
                      )}
                      {canShowMyAct && isValstraxWrath && (
                        <button
                          type="button"
                          disabled={!canValstraxWrath}
                          onClick={() => {
                            onAction({ type: 'VALSTRAX_WRATH_ACT_PROMPT' });
                            setPreviewItem(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-gradient-to-r from-red-600 to-rose-500 disabled:opacity-40 text-white font-black text-[10px] sm:text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Flame className="w-3 h-3" />
                          <span>[ACT]</span>
                        </button>
                      )}
                      {canShowMyAct && isBicoMasques && (
                        <button
                          type="button"
                          disabled={!canBicoMasques}
                          onClick={() => {
                            onAction({ type: 'DS_ACT_PROMPT', kind: 'BICO_MASQUES_ACT', zone: 'VC' });
                            setPreviewItem(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-gradient-to-r from-purple-500 to-fuchsia-500 disabled:opacity-40 text-white font-black text-[10px] sm:text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Crown className="w-3 h-3" />
                          <span>[ACT]</span>
                        </button>
                      )}
                      {canShowMyAct && isSchwart && zone && (
                        <button
                          type="button"
                          disabled={!canSchwart}
                          onClick={() => {
                            onAction({ type: 'DS_ACT_PROMPT', kind: 'SCHWART_SPARDA_ACT', zone });
                            setPreviewItem(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-gradient-to-r from-purple-500 to-indigo-500 disabled:opacity-40 text-white font-black text-[10px] sm:text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>[ACT]</span>
                        </button>
                      )}
                      {canShowMyAct && isTuran && zone && (
                        <button
                          type="button"
                          disabled={!canTuran}
                          onClick={() => {
                            onAction({ type: 'DS_ACT_PROMPT', kind: 'TURAN_DYNA_ACT', zone });
                            setPreviewItem(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-gradient-to-r from-fuchsia-500 to-purple-600 disabled:opacity-40 text-white font-black text-[10px] sm:text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>[ACT]</span>
                        </button>
                      )}
                      {canShowMyAct && isDemon && zone && (
                        <button
                          type="button"
                          disabled={!canDemon}
                          onClick={() => {
                            onAction({ type: 'DS_ACT_PROMPT', kind: 'DEMON_SHERIDDER_ACT', zone });
                            setPreviewItem(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-gradient-to-r from-violet-500 to-purple-600 disabled:opacity-40 text-white font-black text-[10px] sm:text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Zap className="w-3 h-3" />
                          <span>[ACT]</span>
                        </button>
                      )}
                      {canShowMyAct && isCleanSweep && zone && (
                        <button
                          type="button"
                          disabled={!canCleanSweep}
                          onClick={() => {
                            onAction({ type: 'DS_ACT_PROMPT', kind: 'CLEAN_SWEEP_ACT', zone });
                            setPreviewItem(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-gradient-to-r from-rose-500 to-purple-600 disabled:opacity-40 text-white font-black text-[10px] sm:text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Swords className="w-3 h-3" />
                          <span>[ACT]</span>
                        </button>
                      )}
                      {canShowMyAct && isLianornG3 && (
                        <button
                          type="button"
                          disabled={!canLianornG3}
                          onClick={() => {
                            onAction({ type: 'STO_ACT_PROMPT', kind: 'LIANORN_G3_ACT', zone: 'VC' });
                            setPreviewItem(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 disabled:opacity-40 text-slate-950 font-black text-[10px] sm:text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>[ACT]</span>
                        </button>
                      )}
                      {canShowMyAct && isLianornMasques && (
                        <button
                          type="button"
                          disabled={!canLianornMasques}
                          onClick={() => {
                            onAction({ type: 'STO_ACT_PROMPT', kind: 'LIANORN_MASQUES_ACT', zone: 'VC' });
                            setPreviewItem(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 disabled:opacity-40 text-slate-950 font-black text-[10px] sm:text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Crown className="w-3 h-3" />
                          <span>[ACT]</span>
                        </button>
                      )}
                      {canShowMyAct && isHoruhoru && zone && (
                        <button
                          type="button"
                          disabled={!canHoruhoru}
                          onClick={() => {
                            onAction({ type: 'STO_ACT_PROMPT', kind: 'HORUHORU_ACT', zone });
                            setPreviewItem(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 disabled:opacity-40 text-slate-950 font-black text-[10px] sm:text-xs flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Zap className="w-3 h-3" />
                          <span>[ACT]</span>
                        </button>
                      )}
                      {canSwap && zone && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSwapZone(zone);
                            setPreviewItem(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/70 text-cyan-200 font-black text-[10px] sm:text-xs flex items-center gap-1 cursor-pointer"
                          title="สลับตำแหน่งแถวแนวตั้ง (หน้า ↔ หลัง)"
                        >
                          <ArrowUpDown className="w-3 h-3" />
                          <span>สลับแถว</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setInspectCard({ card, unit: liveUnit, isOpponent: isOpp });
                          setPreviewItem(null);
                        }}
                        className="px-2 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[10px] sm:text-xs flex items-center gap-1 shadow cursor-pointer"
                      >
                        <ZoomIn className="w-3 h-3" />
                        <span>ดู 3D</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewItem(null)}
                        className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                        title="ปิด"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })()}
              {pendingFieldRcCall && pendingFieldRcCall.targetSide === 'OPPONENT' && (
                <div
                  className={`pointer-events-auto w-full max-w-xl rounded-2xl px-3 py-2 flex items-center justify-between gap-2.5 shadow-2xl border-2 ${
                    pendingFieldRcCall.highlightVariant === 'RETIRE'
                      ? 'bg-rose-950/95 border-rose-400'
                      : pendingFieldRcCall.highlightVariant === 'BUFF'
                        ? 'bg-amber-950/95 border-amber-400'
                        : pendingFieldRcCall.highlightVariant === 'STAND'
                          ? 'bg-cyan-950/95 border-cyan-400'
                          : 'bg-emerald-950/95 border-emerald-400'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {pendingFieldRcCall.selectedCard && (
                      <div className="w-8 h-11 rounded border border-rose-400 overflow-hidden shrink-0">
                        <CardView card={pendingFieldRcCall.selectedCard} size="xs" fillParent />
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="text-xs font-black block truncate text-rose-300">
                        {pendingFieldRcCall.title}
                      </span>
                      <span className="text-[10px] block leading-tight text-rose-100/90">
                        {pendingFieldRcCall.subtitle || 'แตะเลือกช่อง (RC) ของคู่ต่อสู้'}
                      </span>
                    </div>
                  </div>
                  {pendingFieldRcCall.onCancel && (
                    <button
                      type="button"
                      onClick={() => {
                        const cancelFn = pendingFieldRcCall.onCancel;
                        setPendingFieldRcCall(null);
                        cancelFn?.();
                      }}
                      className="min-h-[34px] px-2.5 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 border border-rose-400/50 text-rose-200 text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> ยกเลิก
                    </button>
                  )}
                </div>
              )}

            </div>
          )}

        {/* COLLAPSIBLE BOTTOM HAND & PLAYER ACTIONS DRAWER */}
        <section
          ref={handDrawerSectionRef}
          className={`pointer-events-auto flex flex-col rounded-t-2xl border-t border-x border-cyan-500/40 bg-slate-950/98 shadow-[0_-10px_28px_rgba(2,6,23,0.88)] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isHandCollapsed
              ? 'translate-y-[calc(100%-64px)] sm:translate-y-[calc(100%-72px)]'
              : 'translate-y-0'
          }`}
        >
          {/* Interactive Edge Handle Bar + Compact Phase Advance Control */}
          <div className="h-8 sm:h-9 px-2 sm:px-3 flex items-center justify-between gap-2 border-b border-slate-800/80 shrink-0">
            <button
              type="button"
              disabled={isUiInputLocked}
              onClick={() => {
                if (isUiInputLocked) return;
                setIsHandCollapsed((prev) => !prev);
              }}
              className="flex items-center gap-1.5 h-full flex-1 min-w-0 text-left cursor-pointer group"
              title={isHandCollapsed ? 'แตะเพื่อเปิดแถบมือ' : 'แตะเพื่อพับแถบมือลง'}
            >
              <span className="w-5 h-5 rounded-md bg-slate-900 border border-cyan-500/45 flex items-center justify-center text-cyan-300 shrink-0 group-hover:border-cyan-400 transition-colors">
                {isHandCollapsed ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-white whitespace-nowrap tabular-nums">
                มือ ({me.hand.length})
              </span>
              {selectedHandIndex !== null && me.hand[selectedHandIndex] ? (
                <span className="text-[10px] sm:text-xs text-amber-300 font-bold truncate">
                  · เลือก: {me.hand[selectedHandIndex].name}
                </span>
              ) : (
                <span className="text-[9px] sm:text-[10px] text-slate-400 truncate">
                  {isHandCollapsed ? 'แตะขอบเพื่อเปิดมือ' : 'แตะขอบเพื่อพับมือ · กดค้างดู 3D'}
                </span>
              )}
            </button>

            {!isHandCollapsed && selectedHandIndex !== null && me.hand[selectedHandIndex] && (
              <button
                type="button"
                onClick={() => {
                  const selectedCard = me.hand[selectedHandIndex];
                  if (selectedCard) setInspectCard({ card: selectedCard });
                }}
                className="h-6 sm:h-7 px-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[10px] sm:text-xs flex items-center gap-1 shrink-0 cursor-pointer shadow"
              >
                <ZoomIn className="w-3 h-3" />
                <span>ดู 3D</span>
              </button>
            )}

            {isHandCollapsed && (
              <div className="flex items-center gap-1.5 shrink-0">
                {isDefender ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setGuardModalOpen(true)}
                      className="h-7 sm:h-8 px-2.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-[10px] sm:text-xs whitespace-nowrap cursor-pointer shadow"
                    >
                      🛡 Guard
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onAction({ type: 'PASS_GUARD' });
                        setGuardModalOpen(false);
                      }}
                      className="h-7 sm:h-8 px-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-black text-[10px] sm:text-xs whitespace-nowrap cursor-pointer shadow"
                    >
                      Pass
                    </button>
                  </>
                ) : isMyTurn ? (
                  currentPhase === 'STAND_DRAW' ? (
                    <button
                      type="button"
                      onClick={handleMyDeckClick}
                      className="h-7 sm:h-8 px-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-[10px] sm:text-xs flex items-center gap-1 whitespace-nowrap cursor-pointer shadow"
                    >
                      <Layers className="w-3 h-3" />
                      <span>จั่ว</span>
                    </button>
                  ) : currentPhase === 'RIDE' ? (
                    <>
                      {isTestMode && (
                        <button
                          type="button"
                          disabled={isUiInputLocked}
                          onClick={() => {
                            if (isUiInputLocked) return;
                            soundFx.playPhase();
                            onAction({ type: 'TEST_MODE_NEW_TURN' });
                          }}
                          className="h-7 sm:h-8 px-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 border border-emerald-400/50 text-white font-black text-[10px] sm:text-xs flex items-center gap-1 whitespace-nowrap cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>เทิร์นใหม่</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onAction({ type: 'ADVANCE_PHASE' })}
                        className="h-7 sm:h-8 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-bold text-[10px] sm:text-xs flex items-center gap-1 whitespace-nowrap cursor-pointer"
                      >
                        <span>เข้า Main</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : currentPhase === 'MAIN' ? (
                    <>
                      {isTestMode && (
                        <button
                          type="button"
                          disabled={isUiInputLocked}
                          onClick={() => {
                            if (isUiInputLocked) return;
                            soundFx.playPhase();
                            onAction({ type: 'TEST_MODE_NEW_TURN' });
                          }}
                          className="h-7 sm:h-8 px-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 border border-emerald-400/50 text-white font-black text-[10px] sm:text-xs flex items-center gap-1 whitespace-nowrap cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>เทิร์นใหม่</span>
                        </button>
                      )}
                      {selectedHandIndex !== null &&
                        me.hand[selectedHandIndex] &&
                        (me.hand[selectedHandIndex].cardType.includes('ORDER') ||
                          me.hand[selectedHandIndex].cardType === 'CREST') && (
                          <button
                            type="button"
                            onClick={handlePlayOrderFromHand}
                            className="h-7 sm:h-8 px-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-black text-[10px] sm:text-xs whitespace-nowrap cursor-pointer shadow"
                          >
                            เล่น Order
                          </button>
                        )}
                      <button
                        type="button"
                        disabled={isUiInputLocked}
                        onClick={() => {
                          if (isUiInputLocked) return;
                          onAction({ type: 'ADVANCE_PHASE' });
                        }}
                        className="h-7 sm:h-8 px-2.5 rounded-lg bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 disabled:opacity-50 text-white font-black text-[10px] sm:text-xs flex items-center gap-1 whitespace-nowrap cursor-pointer shadow"
                      >
                        <Swords className="w-3 h-3" />
                        <span>เข้า Battle</span>
                      </button>
                    </>
                  ) : currentPhase === 'BATTLE' ? (
                    isBattleResolving ? (
                      <span className="text-[10px] font-bold text-amber-300/90 whitespace-nowrap">
                        {pendingReveal?.isDamageCheck || currentAttack?.step === 'DAMAGE_STEP'
                          ? 'กำลังรับดาเมจ...'
                          : myActiveTrigger
                            ? 'กำลังใช้ทริกเกอร์...'
                            : 'กำลังต่อสู้...'}
                      </span>
                    ) : isTestMode ? (
                      <button
                        type="button"
                        disabled={isUiInputLocked}
                        onClick={() => {
                          if (isUiInputLocked) return;
                          soundFx.playPhase();
                          onAction({ type: 'TEST_MODE_NEW_TURN' });
                        }}
                        className="h-7 sm:h-8 px-2.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-[10px] sm:text-xs flex items-center gap-1 whitespace-nowrap cursor-pointer shadow"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>เทิร์นใหม่</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isUiInputLocked}
                        onClick={() => {
                          if (isUiInputLocked) return;
                          soundFx.playPhase();
                          onAction({ type: 'END_TURN' });
                        }}
                        className="h-7 sm:h-8 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-300 font-black text-[10px] sm:text-xs flex items-center gap-1 whitespace-nowrap cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>จบเทิร์น</span>
                      </button>
                    )
                  ) : (
                    <span className="text-[10px] font-bold text-amber-300 whitespace-nowrap">
                      พักเทิร์น...
                    </span>
                  )
                ) : (
                  <span className="text-[10px] font-semibold text-slate-400 whitespace-nowrap">
                    เทิร์นคู่แข่ง
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Hand Cards Carousel (Top edge stays peeking cleanly when collapsed) */}
          <div className="px-1.5 sm:px-2.5 pt-1 pb-1">
            <div
              ref={myHandDockRef}
              className="flex items-center gap-1.5 sm:gap-2 pb-1 px-0.5 scrollbar-thin overflow-x-auto"
            >
              {(() => {
                const handCopyCounts: Record<string, number> = {};
                return me.hand.map((card, idx) => {
                  const copyNum = (handCopyCounts[card.id] = (handCopyCounts[card.id] || 0) + 1);
                  const myRev = activeHandReveal?.playerId === myPlayerId ? activeHandReveal : null;
                  const isRevealedToOpp = Boolean(myRev && myRevealedSlotMap.has(idx));
                  return (
                    <div
                      key={`${card.id}#${copyNum}`}
                      ref={(el) => {
                        handCardRefs.current[idx] = el;
                      }}
                    onClick={() => {
                      if (isUiInputLocked) return;
                      soundFx.playCardPlace();
                      if (isHandCollapsed) {
                        setIsHandCollapsed(false);
                        setSelectedHandIndex(idx);
                        return;
                      }
                      const isDeselecting = selectedHandIndex === idx;
                      setSelectedHandIndex(isDeselecting ? null : idx);
                    }}
                    onDoubleClick={() => setInspectCard({ card })}
                    style={{ perspective: '700px' }}
                    className={`relative shrink-0 cursor-pointer transition-transform duration-150 ${
                      selectedHandIndex === idx
                        ? isHandCollapsed
                          ? 'ring-2 ring-amber-400 z-20'
                          : 'ring-4 ring-amber-400 scale-105 -translate-y-1.5 shadow-xl shadow-amber-500/40 z-20'
                        : isRevealedToOpp
                          ? 'ring-2 ring-cyan-400 shadow-lg shadow-cyan-500/30 z-10'
                          : isHandCollapsed
                            ? ''
                            : 'hover:-translate-y-1'
                    }`}
                  >
                    {isRevealedToOpp && myRev ? (
                      <div
                        style={{
                          transformStyle: 'preserve-3d',
                          transform:
                            myRev.stage === 'ENTERING'
                              ? 'rotateY(180deg) translateY(-4px)'
                              : myRev.stage === 'FACE_UP'
                                ? 'rotateY(0deg) translateY(-4px) scale(1.04)'
                                : 'rotateY(360deg) translateY(0px) scale(1)',
                          transition:
                            myRev.stage === 'ENTERING'
                              ? 'none'
                              : 'transform 400ms cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                        className="relative"
                      >
                        {/* Front Face */}
                        <div
                          style={{
                            backfaceVisibility: 'hidden',
                            WebkitBackfaceVisibility: 'hidden',
                            transform: 'rotateY(0deg) translateZ(-2px)',
                          }}
                          className="flip-card-front relative"
                        >
                          <CardView
                            card={card}
                            size="hand"
                            isSelected={selectedHandIndex === idx}
                            minimalBattleView
                            showHandPeekTop
                            showPower={false}
                            onLongPress={() => setInspectCard({ card })}
                          />
                          {myRev.stage === 'FACE_UP' && (
                            <div className="pointer-events-none absolute top-0 inset-x-0 bg-cyan-400 text-slate-950 text-[7px] font-black text-center py-0.5 rounded-t z-20">
                              แสดงให้คู่แข่งดู
                            </div>
                          )}
                        </div>
                        {/* Back Face visible during 3D flip-open and flip-back */}
                        <div
                          style={{
                            backfaceVisibility: 'hidden',
                            WebkitBackfaceVisibility: 'hidden',
                            transform: 'rotateY(180deg) translateZ(2px)',
                          }}
                          className="absolute inset-0 rounded overflow-hidden border border-cyan-300/60 bg-slate-900"
                        >
                          {cardBackUrl && !cardBackFailed ? (
                            <img
                              src={cardBackUrl}
                              alt="Card Back"
                              referrerPolicy="no-referrer"
                              loading="eager"
                              decoding="sync"
                              onError={() => setCardBackFailed(true)}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-sky-900 via-slate-900 to-cyan-950" />
                          )}
                        </div>
                      </div>
                    ) : (
                      <CardView
                        card={card}
                        size="hand"
                        isSelected={selectedHandIndex === idx}
                        minimalBattleView
                        showHandPeekTop
                        showPower={false}
                        onLongPress={() => setInspectCard({ card })}
                      />
                    )}
                    {isMyTurn && currentPhase === 'RIDE' && !me.hasRiddenThisTurn && selectedHandIndex === idx && (
                      <div className="absolute top-0 inset-x-0 bg-red-600/90 text-white text-[8px] font-black text-center py-0.5 rounded-t z-20">
                        ทิ้งเพื่อ Ride
                      </div>
                    )}
                    </div>
                  );
                });
              })()}

              {me.hand.length === 0 && (
                <div className="text-xs text-slate-500 py-2 px-2">ไม่มีการ์ดบนมือ</div>
              )}
            </div>
          </div>

          {/* Compact Quick Action Dock (Ride from Hand / Ride Deck / Stride + Call Helper Tip; Phase advance uses collapsed shortcut bar) */}
          {(() => {
            const selectedHandCard = selectedHandIndex !== null ? me.hand[selectedHandIndex] : null;
            const canHandRide = Boolean(isMyTurn && currentPhase === 'RIDE' && selectedHandCard && !me.hasRiddenThisTurn && canHandCardRideOnVg(selectedHandCard));
            const hasRideDeckTarget = isMyTurn && currentPhase === 'RIDE' && nextRideCardIdx !== -1;
            const showStrideBtn = Boolean(
              isMyTurn &&
                currentPhase === 'RIDE' &&
                me.vanguard &&
                me.vanguard.card.grade >= 3 &&
                me.vanguard.card.cardType !== 'G_UNIT' &&
                !me.hasStriddenThisTurn &&
                (opponent?.vanguard?.card.grade ?? 0) >= 3 &&
                (me.gZone?.some((c) => !c.isFaceUp) ?? false)
            );
            const showRideRow = isMyTurn && currentPhase === 'RIDE' && (canHandRide || hasRideDeckTarget || showStrideBtn);
            const showMainRow = isMyTurn && currentPhase === 'MAIN';
            const showBattleResolvingRow = isMyTurn && currentPhase === 'BATTLE' && isBattleResolving;
            const showEndPhaseRow = currentPhase === 'END';

            if (!showRideRow && !showMainRow && !showBattleResolvingRow && !showEndPhaseRow) {
              return null;
            }

            return (
              <div className="px-1.5 sm:px-2.5 pb-1.5 sm:pb-2">
                <div className="flex flex-wrap gap-1.5 sm:gap-2 pt-1 border-t border-slate-900">
                  {showRideRow && (
                    <>
                      {canHandRide && selectedHandIndex !== null && (
                        <button
                          onClick={() => {
                            soundFx.playRide();
                            onAction({ type: 'RIDE_FROM_HAND', handIndex: selectedHandIndex });
                            setSelectedHandIndex(null);
                          }}
                          className="flex-1 min-w-[140px] py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/25 active:scale-[0.98] transition-all cursor-pointer"
                        >
                          <Crown className="w-4 h-4 shrink-0" /> ไรด์ทับ (VC)
                        </button>
                      )}

                      {hasRideDeckTarget && (
                        <button
                          onClick={handleRideDeckClick}
                          disabled={selectedHandIndex === null || me.hasRiddenThisTurn}
                          className={`flex-1 min-w-[140px] py-2.5 rounded-2xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md ${
                            selectedHandIndex !== null && !me.hasRiddenThisTurn
                              ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-black shadow-amber-500/25 cursor-pointer'
                              : 'bg-slate-900 text-slate-500 border border-slate-800'
                          }`}
                        >
                          <Crown className="w-4 h-4" /> Ride จาก Ride Deck
                        </button>
                      )}

                      {showStrideBtn && (
                        <button
                          onClick={() => setStrideModalOpen(true)}
                          className="flex-1 min-w-[150px] py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-600 hover:brightness-110 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-500/30 transition-all cursor-pointer"
                        >
                          <Sparkles className="w-4 h-4" />
                          <span>{me.freeStrideThisTurn ? '✦ STRIDE (ฟรี!)' : '✦ STRIDE (G-Unit)'}</span>
                        </button>
                      )}
                    </>
                  )}

                  {showMainRow && (
                    selectedHandIndex !== null && me.hand[selectedHandIndex] && (me.hand[selectedHandIndex].cardType.includes('ORDER') || me.hand[selectedHandIndex].cardType === 'CREST') ? (
                      <button
                        onClick={handlePlayOrderFromHand}
                        className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/30 cursor-pointer"
                      >
                        <BookOpen className="w-4 h-4" /> เล่น {me.hand[selectedHandIndex].name} ลง Order Zone
                      </button>
                    ) : selectedHandIndex !== null && me.hand[selectedHandIndex] && (me.hand[selectedHandIndex].id.startsWith('keter-abyssal-owl') || me.hand[selectedHandIndex].name === 'อบิซัล•โอล') && hasLuardCrest(me) ? (
                      <button
                        type="button"
                        onClick={() => {
                          onAction({ type: 'KETER_ABYSSAL_OWL_ACT_PROMPT', handIndex: selectedHandIndex });
                          setSelectedHandIndex(null);
                        }}
                        className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110 text-white font-extrabold text-xs tracking-wider flex items-center justify-center gap-1.5 shadow-lg shadow-purple-600/30 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" /> [ACT] ทิ้ง อบิซัล•โอล ค้นหา G3 ลูอาร์ด (หรือแตะ RC เพื่อ Call)
                      </button>
                    ) : isHandCallCooldown && !isTestMode ? (
                      <div className="w-full text-[11px] font-bold text-amber-300 flex items-center justify-center bg-amber-950/60 border border-amber-500/50 rounded-2xl px-3 py-2">
                        ⏳ คูลดาวน์คอลการ์ดจากมือ (1 วิ)...
                      </div>
                    ) : (
                      <div className="w-full text-[11px] text-slate-400 flex items-center justify-center bg-slate-950/60 border border-slate-800/80 rounded-2xl px-3 py-2">
                        แตะการ์ดบนมือ แล้วแตะช่องวงกลม RC เพื่อ Call (เกรด ≤ แวนการ์ด)
                      </div>
                    )
                  )}

                  {showBattleResolvingRow && (
                    <div className="w-full py-2.5 rounded-2xl bg-slate-900/85 border border-slate-800 text-amber-200/90 font-bold text-xs flex items-center justify-center gap-2 shadow-inner">
                      <Swords className="w-4 h-4 text-amber-400" />
                      <span>
                        {pendingReveal?.isDamageCheck || currentAttack?.step === 'DAMAGE_STEP'
                          ? 'กำลังประมวลผลการรับดาเมจของคู่แข่ง...'
                          : myActiveTrigger
                            ? 'กำลังประมวลผลทริกเกอร์...'
                            : 'กำลังประมวลผลการโจมตี...'}
                      </span>
                    </div>
                  )}

                  {showEndPhaseRow && (
                    <div className="w-full py-2.5 rounded-2xl bg-amber-950/75 border border-amber-400/60 text-amber-200 font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg">
                      <RotateCcw className="w-4 h-4 text-amber-300" /> จบเทิร์น — กำลังสลับผู้เล่น (พักเกม 1.5 วิ)...
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </section>
        </div>
      </div>

      {/* ================= ALL MODALS ================= */}
      {/* 1. Card Detail Modal */}
      {inspectCard && (() => {
        const inspectUnit = inspectCard.unit;
        const unitBelongsToOpp = Boolean(
          inspectUnit &&
            opponent &&
            (opponent.vanguard?.instanceId === inspectUnit.instanceId ||
              Object.values(opponent.rearguards).some((u) => u?.instanceId === inspectUnit.instanceId))
        );
        const isInspectingOpponent = Boolean(inspectCard.isOpponent || unitBelongsToOpp);
        let computedPower: number | undefined;
        let computedCritical: number | undefined;
        if (inspectUnit) {
          const onMe =
            !isInspectingOpponent &&
            (me.vanguard?.instanceId === inspectUnit.instanceId ||
              Object.values(me.rearguards).some((u) => u?.instanceId === inspectUnit.instanceId));
          const ownerField = onMe ? me : opponent;
          const isOwnerTurn = ownerField ? roomState.activePlayerId === ownerField.id : false;
          const liveUnit =
            (ownerField?.vanguard?.instanceId === inspectUnit.instanceId
              ? ownerField.vanguard
              : Object.values(ownerField?.rearguards || {}).find((u) => u?.instanceId === inspectUnit.instanceId)) ||
            inspectUnit;
          const isActiveAtkUnit = Boolean(
            currentAttack &&
            currentAttack.step !== 'DONE' &&
            isOwnerTurn &&
            currentAttack.attackerZone === liveUnit.zone &&
            (!currentAttack.attackerUnitInstanceId || currentAttack.attackerUnitInstanceId === liveUnit.instanceId)
          );
          computedPower =
            (ownerField
              ? calculateUnitPower(liveUnit, liveUnit.zone, ownerField, isOwnerTurn)
              : liveUnit.card.power + liveUnit.tempPower) +
            (isActiveAtkUnit ? (currentAttack?.dragstriderPowerBonus || 0) : 0);
          computedCritical =
            ownerField
              ? getUnitCritical(liveUnit, liveUnit.zone, ownerField, isOwnerTurn, currentAttack)
              : liveUnit.card.critical + liveUnit.tempCritical;
        }
        return (
        <CardDetailModal
          card={inspectCard.card}
          unit={inspectCard.unit}
          isOpponent={isInspectingOpponent}
          readOnlyPreview={Boolean(inspectCard.readOnlyPreview)}
          computedPower={computedPower}
          computedCritical={computedCritical}
          onClose={() => setInspectCard(null)}
          canNirvanaAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            inspectCard.unit?.zone === 'VC' &&
            !me.nirvanaActUsedThisTurn
          }
          nirvanaActDisabledReason={
            inspectCard.unit?.zone !== 'VC'
              ? 'ห้ามใช้ความสามารถนี้ถ้าอยู่บน RC (ใช้ได้เฉพาะบนช่อง VC เท่านั้น)'
              : !isMyTurn
              ? 'ไม่สามารถใช้ในเทิร์นที่ฝ่ายตรงข้ามเล่นได้'
              : currentPhase !== 'MAIN'
              ? 'สามารถใช้ได้เฉพาะใน Main Phase เท่านั้น'
              : me.nirvanaActUsedThisTurn
              ? 'ความสามารถนี้ ใช้ได้แค่ 1ครั้ง ต่อเทิร์นเท่านั้น'
              : undefined
          }
          onNirvanaAct={isInspectingOpponent ? undefined : () => setNirvanaSkillModalOpen(true)}
          canMahaNirvanaAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            inspectCard.unit?.zone === 'VC' &&
            !me.mahaNirvanaActUsedThisTurn
          }
          mahaNirvanaActDisabledReason={
            inspectCard.unit?.zone !== 'VC'
              ? 'ห้ามใช้ความสามารถนี้ถ้าอยู่บน RC (ใช้ได้เฉพาะบนช่อง VC เท่านั้น)'
              : !isMyTurn
              ? 'ไม่สามารถใช้ในเทิร์นที่ฝ่ายตรงข้ามเล่นได้'
              : currentPhase !== 'MAIN'
              ? 'สามารถใช้ได้เฉพาะใน Main Phase เท่านั้น'
              : me.mahaNirvanaActUsedThisTurn
              ? 'ความสามารถนี้ ใช้ได้แค่ 1ครั้ง ต่อเทิร์นเท่านั้น'
              : undefined
          }
          onMahaNirvanaAct={isInspectingOpponent ? undefined : () => setMahaNirvanaModalOpen(true)}
          canTachyonG3Act={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            inspectCard.unit?.zone === 'VC' &&
            !me.tachyonG3ActUsedThisTurn
          }
          tachyonG3ActDisabledReason={
            inspectCard.unit?.zone !== 'VC'
              ? 'ห้ามใช้ความสามารถนี้ถ้าอยู่บน RC (ใช้ได้เฉพาะบนช่อง VC เท่านั้น)'
              : !isMyTurn
              ? 'ไม่สามารถใช้ในเทิร์นที่ฝ่ายตรงข้ามเล่นได้'
              : currentPhase !== 'MAIN'
              ? 'สามารถใช้ได้เฉพาะใน Main Phase เท่านั้น'
              : me.tachyonG3ActUsedThisTurn
              ? 'ความสามารถนี้ ใช้ได้แค่ 1ครั้ง ต่อเทิร์นเท่านั้น'
              : undefined
          }
          onTachyonG3Act={isInspectingOpponent ? undefined : () => setTachyonG3ActModalOpen(true)}
          canTachyonMedicineAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            !(me.usedMedicineCardIds || []).includes(inspectCard?.card.id || 'order-tachyon-medicine') &&
            me.damage.some((d) => d.isFaceUp) &&
            me.hand.length > 0
          }
          onTachyonMedicineAct={isInspectingOpponent ? undefined : () => setTachyonMedicineModalOpen(true)}
          canTachyonSugarAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            me.orderZone.filter((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma').length >= 4
          }
          onTachyonSugarAct={isInspectingOpponent ? undefined : () => {
            const sugarIdx = me.orderZone.findIndex((c) => c.id === 'order-tachyon-sugar');
            setInspectCard(null);
            onAction({ type: 'TACHYON_SUGAR_PROMPT', orderIndex: sugarIdx >= 0 ? sugarIdx : undefined });
          }}
          canStartColumnSwap={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            !!inspectCard.unit &&
            inspectCard.unit.zone !== 'VC' &&
            inspectCard.unit.zone !== 'RC_BACK_CENTER' &&
            getUnit(me, inspectCard.unit.zone)?.instanceId === inspectCard.unit.instanceId
          }
          onStartColumnSwap={isInspectingOpponent ? undefined : () => {
            if (inspectCard.unit && inspectCard.unit.zone !== 'VC' && inspectCard.unit.zone !== 'RC_BACK_CENTER') {
              setSelectedSwapZone(inspectCard.unit.zone);
            }
          }}
          canDaiwaScarletAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            !me.daiwaScarletActUsedThisTurn &&
            me.orderZone.filter((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma').length >= 1
          }
          daiwaScarletDisabledReason={
            !isMyTurn
              ? 'ไม่สามารถใช้ในเทิร์นฝ่ายตรงข้ามได้'
              : currentPhase !== 'MAIN'
              ? 'สามารถใช้ได้เฉพาะใน Main Phase เท่านั้น'
              : me.daiwaScarletActUsedThisTurn
              ? 'ความสามารถนี้ใช้ได้แค่ 1 ครั้งต่อเทิร์นเท่านั้น'
              : me.orderZone.filter((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma').length === 0
              ? 'ต้องมี Set Order ใน Order Zone สำหรับไบนด์เพื่อจ่ายคอส'
              : undefined
          }
          onDaiwaScarletAct={isInspectingOpponent ? undefined : () => {
            onAction({ type: 'DAIWA_SCARLET_ACT_PROMPT' });
            setInspectCard(null);
          }}
          canMaxSpeedOrderAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            !(me.usedMaxSpeedOrderIds || []).includes('order-max-speed-limit') &&
            me.soul.length >= 1
          }
          onMaxSpeedOrderAct={isInspectingOpponent ? undefined : () => {
            onAction({ type: 'MAX_SPEED_ORDER_PROMPT', orderCardId: 'order-max-speed-limit' });
          }}
          canArimaKinenAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            !(me.usedArimaKinenOrderIds || []).includes('order-arima-kinen') &&
            me.damage.some((d) => d.isFaceUp) &&
            me.orderZone.filter((c) => c.race === 'สนาม' || c.id.includes('sho') || c.id.includes('arima')).length >= 3
          }
          onArimaKinenAct={isInspectingOpponent ? undefined : () => {
            onAction({ type: 'ARIMA_KINEN_PROMPT', orderCardId: 'order-arima-kinen' });
          }}
          canHelpMeCafeAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            me.drop.filter((c) => c.cardType === 'NORMAL_UNIT' && c.grade <= (me.vanguard?.card.grade || 0)).length >= 2
          }
          onHelpMeCafeAct={isInspectingOpponent ? undefined : () => {
            onAction({ type: 'HELP_ME_CAFE_ACT_PROMPT', orderCardId: 'order-help-me-cafe' });
          }}
          canMikaniAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            !!inspectCard.unit &&
            inspectCard.unit.zone !== 'VC' &&
            (me.vanguard?.card.grade || 0) >= 3
          }
          mikaniActDisabledReason={
            !isMyTurn
              ? 'สามารถใช้งานได้เฉพาะในเทิร์นของคุณเท่านั้น'
              : currentPhase !== 'MAIN'
              ? 'สามารถใช้งานได้เฉพาะใน Main Phase เท่านั้น'
              : (me.vanguard?.card.grade || 0) < 3
              ? 'ต้องมีแวนการ์ดเกรด 3 หรือสูงกว่า'
              : undefined
          }
          onMikaniAct={isInspectingOpponent ? undefined : () => {
            if (inspectCard.unit && inspectCard.unit.zone !== 'VC') {
              onAction({ type: 'MIKANI_ACT_PROMPT', zone: inspectCard.unit.zone });
            }
          }}
          canValstraxDivineAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            inspectCard.unit?.zone === 'VC' &&
            isBaseG3Valstrax(inspectCard.card) &&
            !me.divineSkillUsedThisGame &&
            me.damage.length >= 4 &&
            (me.deck.some((c) => isWrathValstrax(c)) || me.drop.some((c) => isWrathValstrax(c)))
          }
          valstraxDivineDisabledReason={
            inspectCard.unit?.zone !== 'VC'
              ? 'ใช้ได้เฉพาะบนช่อง VC เท่านั้น'
              : !isMyTurn
              ? 'ไม่สามารถใช้ในเทิร์นฝ่ายตรงข้ามได้'
              : currentPhase !== 'MAIN'
              ? 'สามารถใช้ได้เฉพาะใน Main Phase เท่านั้น'
              : me.divineSkillUsedThisGame
              ? 'Divine Skill ใช้ได้ 1 ครั้งต่อเกมเท่านั้น'
              : me.damage.length < 4
              ? 'ต้องมีดาเมจ 4 ใบหรือมากกว่า'
              : 'ไม่พบ "มังกรเพลิงพิโรธ ผู้เผาผลาญนภา วัลสแตรกซ์" ในกองหรือดรอป'
          }
          onValstraxDivineAct={isInspectingOpponent ? undefined : () => {
            setDivineSourceTab(me.deck.some((c) => isWrathValstrax(c)) ? 'DECK' : 'DROP');
            onAction({ type: 'VALSTRAX_DIVINE_SKILL_PROMPT' });
            setInspectCard(null);
          }}
          canValstraxWrathAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            inspectCard.unit?.zone === 'VC' &&
            isWrathValstrax(inspectCard.card) &&
            !me.valstraxWrathActUsedThisTurn &&
            canPayCbWithDiscount(me, 1, 'VANGUARD') &&
            me.soul.length >= 1
          }
          valstraxWrathDisabledReason={
            inspectCard.unit?.zone !== 'VC'
              ? 'ใช้ได้เฉพาะบนช่อง VC เท่านั้น'
              : !isMyTurn
              ? 'ไม่สามารถใช้ในเทิร์นฝ่ายตรงข้ามได้'
              : currentPhase !== 'MAIN'
              ? 'สามารถใช้ได้เฉพาะใน Main Phase เท่านั้น'
              : me.valstraxWrathActUsedThisTurn
              ? 'ความสามารถนี้ใช้ได้แค่ 1 ครั้งต่อเทิร์นเท่านั้น'
              : !canPayCbWithDiscount(me, 1, 'VANGUARD')
              ? 'ไม่มีดาเมจหงายสำหรับจ่าย CB(1) (หรือส่วนลด CB)'
              : 'ต้องมีโซลอย่างน้อย 1 ใบสำหรับจ่าย SB(1)'
          }
          onValstraxWrathAct={isInspectingOpponent ? undefined : () => {
            onAction({ type: 'VALSTRAX_WRATH_ACT_PROMPT' });
            setInspectCard(null);
          }}
          canRuinedPinnacleG3Act={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            !!me.vanguard &&
            isValstraxName(me.vanguard.card) &&
            !me.ruinedPinnacleG3UsedThisTurn &&
            me.soul.length >= 2 &&
            me.orderZone.some((c) => isRuinedPinnacleG3(c))
          }
          ruinedPinnacleG3DisabledReason={
            !isMyTurn
              ? 'ไม่สามารถใช้ในเทิร์นฝ่ายตรงข้ามได้'
              : currentPhase !== 'MAIN'
              ? 'สามารถใช้ได้เฉพาะใน Main Phase เท่านั้น'
              : !me.vanguard || !isValstraxName(me.vanguard.card)
              ? 'แวนการ์ดต้องมี "วัลสแตรกซ์" ในชื่อการ์ด'
              : me.ruinedPinnacleG3UsedThisTurn
              ? 'ความสามารถนี้ใช้ได้แค่ 1 ครั้งต่อเทิร์นเท่านั้น'
              : me.soul.length < 2
              ? 'ต้องมีโซลอย่างน้อย 2 ใบสำหรับจ่าย SB(2)'
              : undefined
          }
          onRuinedPinnacleG3Act={isInspectingOpponent ? undefined : () => {
            onAction({ type: 'RUINED_PINNACLE_ACT_PROMPT', variant: 'G3' });
            setInspectCard(null);
          }}
          myDamageCount={me.damage.length}
          myVanguardCard={me.vanguard?.card}
          canRuinedPinnacleG2Act={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            !!me.vanguard &&
            isValstraxName(me.vanguard.card) &&
            !me.ruinedPinnacleG2UsedThisTurn &&
            canPayCbWithDiscount(me, 1, 'OTHER') &&
            me.orderZone.some((c) => isRuinedPinnacleG2(c))
          }
          ruinedPinnacleG2DisabledReason={
            !isMyTurn
              ? 'ไม่สามารถใช้ในเทิร์นฝ่ายตรงข้ามได้'
              : currentPhase !== 'MAIN'
              ? 'สามารถใช้ได้เฉพาะใน Main Phase เท่านั้น'
              : !me.vanguard || !isValstraxName(me.vanguard.card)
              ? 'แวนการ์ดต้องมี "วัลสแตรกซ์" ในชื่อการ์ด'
              : me.ruinedPinnacleG2UsedThisTurn
              ? 'ความสามารถนี้ใช้ได้แค่ 1 ครั้งต่อเทิร์นเท่านั้น'
              : !canPayCbWithDiscount(me, 1, 'OTHER')
              ? 'ไม่มีดาเมจหงายสำหรับจ่าย CB(1)'
              : undefined
          }
          onRuinedPinnacleG2Act={isInspectingOpponent ? undefined : () => {
            onAction({ type: 'RUINED_PINNACLE_ACT_PROMPT', variant: 'G2' });
            setInspectCard(null);
          }}
          canBicoMasquesAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            inspectCard.unit?.zone === 'VC' &&
            isBicoMasquesCard(inspectCard.card) &&
            !me.bicoMasquesActUsedThisTurn &&
            (
              me.hand.some((c) => isAstroeaName(c) && c.name !== inspectCard.card.name) ||
              me.soul.some((c) => isAstroeaName(c) && c.name !== inspectCard.card.name) ||
              me.drop.some((c) => isAstroeaName(c) && c.name !== inspectCard.card.name)
            )
          }
          bicoMasquesDisabledReason={
            inspectCard.unit?.zone !== 'VC'
              ? 'ใช้ได้เฉพาะบนช่อง VC เท่านั้น'
              : !isMyTurn
              ? 'ไม่สามารถใช้ในเทิร์นฝ่ายตรงข้ามได้'
              : currentPhase !== 'MAIN'
              ? 'สามารถใช้ได้เฉพาะใน Main Phase เท่านั้น'
              : me.bicoMasquesActUsedThisTurn
              ? 'ความสามารถนี้ใช้ได้ 1 ครั้งต่อเทิร์นเท่านั้น'
              : 'ไม่มีการ์ดชื่อ "แอสโทรอา" ที่ชื่อแตกต่างจาก VC ใน Hand / Soul / Drop'
          }
          onBicoMasquesAct={isInspectingOpponent ? undefined : () => {
            onAction({ type: 'DS_ACT_PROMPT', kind: 'BICO_MASQUES_ACT', zone: 'VC' });
            setInspectCard(null);
          }}
          canSchwartSpardaAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            !!inspectCard.unit &&
            inspectCard.unit.zone !== 'VC' &&
            !me.schwartSpardaActUsedThisTurn &&
            (opponent?.vanguard?.card.grade || 0) >= 3 &&
            me.soul.some(isTriggerCard)
          }
          schwartSpardaDisabledReason={
            !isMyTurn
              ? 'ไม่สามารถใช้ในเทิร์นฝ่ายตรงข้ามได้'
              : currentPhase !== 'MAIN'
              ? 'สามารถใช้ได้เฉพาะใน Main Phase เท่านั้น'
              : me.schwartSpardaActUsedThisTurn
              ? 'ความสามารถนี้ใช้ได้ 1 ครั้งต่อเทิร์นเท่านั้น'
              : (opponent?.vanguard?.card.grade || 0) < 3
              ? 'แวนการ์ดของคู่แข่งต้องเป็นเกรด 3 หรือสูงกว่า'
              : 'ไม่มีทริกเกอร์ยูนิตใน Soul สำหรับไบนด์'
          }
          onSchwartSpardaAct={isInspectingOpponent ? undefined : () => {
            if (inspectCard.unit) {
              onAction({ type: 'DS_ACT_PROMPT', kind: 'SCHWART_SPARDA_ACT', zone: inspectCard.unit.zone });
            }
            setInspectCard(null);
          }}
          canTuranDynaAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            !!inspectCard.unit &&
            inspectCard.unit.zone !== 'VC' &&
            !me.turanDynaActUsedThisTurn &&
            !!me.vanguard &&
            isAlmajestarName(me.vanguard.card) &&
            canPayCbWithDiscount(me, 1, 'OTHER') &&
            me.drop.filter(isTriggerCard).length >= 2
          }
          turanDynaDisabledReason={
            !isMyTurn
              ? 'ไม่สามารถใช้ในเทิร์นฝ่ายตรงข้ามได้'
              : currentPhase !== 'MAIN'
              ? 'สามารถใช้ได้เฉพาะใน Main Phase เท่านั้น'
              : me.turanDynaActUsedThisTurn
              ? 'ความสามารถนี้ใช้ได้ 1 ครั้งต่อเทิร์นเท่านั้น'
              : !me.vanguard || !isAlmajestarName(me.vanguard.card)
              ? 'แวนการ์ดของคุณต้องมี "อัลมาเจสต้า" ในชื่อการ์ด'
              : !canPayCbWithDiscount(me, 1, 'OTHER')
              ? 'ไม่มีดาเมจหงายสำหรับจ่าย CB(1)'
              : 'ต้องมีทริกเกอร์ยูนิตใน Drop Zone อย่างน้อย 2 ใบ'
          }
          onTuranDynaAct={isInspectingOpponent ? undefined : () => {
            if (inspectCard.unit) {
              onAction({ type: 'DS_ACT_PROMPT', kind: 'TURAN_DYNA_ACT', zone: inspectCard.unit.zone });
            }
            setInspectCard(null);
          }}
          canDemonSheridderAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            !!inspectCard.unit &&
            inspectCard.unit.zone !== 'VC' &&
            !me.demonSheridderActUsedThisTurn &&
            (me.vanguard?.card.grade || 0) >= 3 &&
            me.soul.length >= 2
          }
          demonSheridderDisabledReason={
            !isMyTurn
              ? 'ไม่สามารถใช้ในเทิร์นฝ่ายตรงข้ามได้'
              : currentPhase !== 'MAIN'
              ? 'สามารถใช้ได้เฉพาะใน Main Phase เท่านั้น'
              : me.demonSheridderActUsedThisTurn
              ? 'ความสามารถนี้ใช้ได้ 1 ครั้งต่อเทิร์นเท่านั้น'
              : (me.vanguard?.card.grade || 0) < 3
              ? 'แวนการ์ดของคุณต้องเป็นเกรด 3 หรือสูงกว่า'
              : 'ต้องมีโซลอย่างน้อย 2 ใบสำหรับจ่าย SB(2)'
          }
          onDemonSheridderAct={isInspectingOpponent ? undefined : () => {
            if (inspectCard.unit) {
              onAction({ type: 'DS_ACT_PROMPT', kind: 'DEMON_SHERIDDER_ACT', zone: inspectCard.unit.zone });
            }
            setInspectCard(null);
          }}
          canCleanSweepAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            !!inspectCard.unit &&
            inspectCard.unit.zone !== 'VC' &&
            !me.cleanSweepActUsedThisTurn &&
            !!me.personaRideUsedThisTurn &&
            canPayCbWithDiscount(me, 1, 'OTHER')
          }
          cleanSweepDisabledReason={
            !isMyTurn
              ? 'ไม่สามารถใช้ในเทิร์นฝ่ายตรงข้ามได้'
              : currentPhase !== 'MAIN'
              ? 'สามารถใช้ได้เฉพาะใน Main Phase เท่านั้น'
              : me.cleanSweepActUsedThisTurn
              ? 'ความสามารถนี้ใช้ได้ 1 ครั้งต่อเทิร์นเท่านั้น'
              : !me.personaRideUsedThisTurn
              ? 'ต้องทำการเพอร์โซน่าไรด์ในเทิร์นนี้ก่อน'
              : 'ไม่มีดาเมจหงายสำหรับจ่าย CB(1)'
          }
          onCleanSweepAct={isInspectingOpponent ? undefined : () => {
            if (inspectCard.unit) {
              onAction({ type: 'DS_ACT_PROMPT', kind: 'CLEAN_SWEEP_ACT', zone: inspectCard.unit.zone });
            }
            setInspectCard(null);
          }}
          canMaskDropAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            !inspectCard.unit &&
            canActivateMaskFromDrop(me)
          }
          maskDropDisabledReason={
            !isMyTurn
              ? 'ไม่สามารถใช้ในเทิร์นฝ่ายตรงข้ามได้'
              : currentPhase !== 'MAIN'
              ? 'สามารถใช้ได้เฉพาะใน Main Phase เท่านั้น'
              : 'ต้องมี VG เกรด 3 และมี G3 "มาสก์ส" ที่ต่างชื่อบนมือ (พร้อมการ์ดนี้ใน Drop)'
          }
          onMaskDropAct={isInspectingOpponent ? undefined : () => {
            onAction({ type: 'DS_MASK_DROP_ACT_PROMPT' });
            setInspectCard(null);
            setDropModalOpen(false);
          }}
          canLianornG3Act={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            inspectCard.unit?.zone === 'VC' &&
            !me.lianornG3ActUsedThisTurn &&
            me.soul.length >= 1
          }
          lianornG3DisabledReason={
            !isMyTurn
              ? 'ไม่สามารถใช้ในเทิร์นฝ่ายตรงข้ามได้'
              : currentPhase !== 'MAIN'
              ? 'สามารถใช้ได้เฉพาะใน Main Phase เท่านั้น'
              : me.lianornG3ActUsedThisTurn
              ? 'ความสามารถนี้ใช้ได้ 1 ครั้งต่อเทิร์นเท่านั้น'
              : 'ต้องมีโซลอย่างน้อย 1 ใบสำหรับจ่าย SB(1)'
          }
          onLianornG3Act={isInspectingOpponent ? undefined : () => {
            onAction({ type: 'STO_ACT_PROMPT', kind: 'LIANORN_G3_ACT', zone: 'VC' });
            setInspectCard(null);
          }}
          canLianornMasquesAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            inspectCard.unit?.zone === 'VC' &&
            !me.lianornMasquesActUsedThisTurn &&
            canPayCbWithDiscount(me, 1, 'OTHER') &&
            (me.hand.some(isLianornName) || me.soul.some(isLianornName))
          }
          lianornMasquesDisabledReason={
            !isMyTurn
              ? 'ไม่สามารถใช้ในเทิร์นฝ่ายตรงข้ามได้'
              : currentPhase !== 'MAIN'
              ? 'สามารถใช้ได้เฉพาะใน Main Phase เท่านั้น'
              : me.lianornMasquesActUsedThisTurn
              ? 'ความสามารถนี้ใช้ได้ 1 ครั้งต่อเทิร์นเท่านั้น'
              : !canPayCbWithDiscount(me, 1, 'OTHER')
              ? 'ไม่มีดาเมจหงายสำหรับจ่าย CB(1)'
              : 'ต้องมี "เลียนอร์น" บนมือหรือในโซลอย่างน้อย 1 ใบ'
          }
          onLianornMasquesAct={isInspectingOpponent ? undefined : () => {
            onAction({ type: 'STO_ACT_PROMPT', kind: 'LIANORN_MASQUES_ACT', zone: 'VC' });
            setInspectCard(null);
          }}
          canHoruhoruAct={
            !isInspectingOpponent &&
            isMyTurn &&
            currentPhase === 'MAIN' &&
            !!inspectCard.unit &&
            inspectCard.unit.zone !== 'VC' &&
            !inspectCard.unit.isRested
          }
          horuhoruDisabledReason={
            !isMyTurn
              ? 'ไม่สามารถใช้ในเทิร์นฝ่ายตรงข้ามได้'
              : currentPhase !== 'MAIN'
              ? 'สามารถใช้ได้เฉพาะใน Main Phase เท่านั้น'
              : 'ยูนิทนี้ต้องหงายตั้งอยู่ (Stand) เพื่อ Rest จ่าย COST'
          }
          onHoruhoruAct={isInspectingOpponent ? undefined : () => {
            if (inspectCard.unit) {
              onAction({ type: 'STO_ACT_PROMPT', kind: 'HORUHORU_ACT', zone: inspectCard.unit.zone });
            }
            setInspectCard(null);
          }}
        />
        );
      })()}

      {/* 2. Order Zone Modal */}
      {orderModalOpen && (
        <OrderZoneModal
          orders={myOrdersOnly}
          onClose={() => setOrderModalOpen(false)}
          onSelectCard={(c) => setInspectCard({ card: c })}
          canTachyonMedicineAct={
            isMyTurn &&
            currentPhase === 'MAIN' &&
            me.damage.some((d) => d.isFaceUp) &&
            me.hand.length > 0
          }
          onTachyonMedicineAct={() => {
            setOrderModalOpen(false);
            setTachyonMedicineModalOpen(true);
          }}
          canTachyonSugarAct={
            isMyTurn &&
            currentPhase === 'MAIN' &&
            me.orderZone.filter((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma').length >= 4
          }
          onTachyonSugarAct={() => {
            setOrderModalOpen(false);
            const sugarIdx = me.orderZone.findIndex((c) => c.id === 'order-tachyon-sugar');
            onAction({ type: 'TACHYON_SUGAR_PROMPT', orderIndex: sugarIdx >= 0 ? sugarIdx : undefined });
          }}
          canMaxSpeedOrderAct={
            isMyTurn &&
            currentPhase === 'MAIN' &&
            !(me.usedMaxSpeedOrderIds || []).includes('order-max-speed-limit') &&
            me.soul.length >= 1
          }
          onMaxSpeedOrderAct={() => {
            setOrderModalOpen(false);
            onAction({ type: 'MAX_SPEED_ORDER_PROMPT', orderCardId: 'order-max-speed-limit' });
          }}
          canArimaKinenAct={
            isMyTurn &&
            currentPhase === 'MAIN' &&
            !(me.usedArimaKinenOrderIds || []).includes('order-arima-kinen') &&
            me.damage.some((d) => d.isFaceUp) &&
            me.orderZone.filter((c) => c.race === 'สนาม' || c.id.includes('sho') || c.id.includes('arima')).length >= 3
          }
          onArimaKinenAct={() => {
            setOrderModalOpen(false);
            onAction({ type: 'ARIMA_KINEN_PROMPT', orderCardId: 'order-arima-kinen' });
          }}
          canHelpMeCafeAct={
            isMyTurn &&
            currentPhase === 'MAIN' &&
            me.drop.filter((c) => c.cardType === 'NORMAL_UNIT' && c.grade <= (me.vanguard?.card.grade || 0)).length >= 2
          }
          onHelpMeCafeAct={() => {
            setOrderModalOpen(false);
            onAction({ type: 'HELP_ME_CAFE_ACT_PROMPT', orderCardId: 'order-help-me-cafe' });
          }}
          canRuinedPinnacleG3Act={
            isMyTurn &&
            currentPhase === 'MAIN' &&
            !!me.vanguard &&
            isValstraxName(me.vanguard.card) &&
            !me.ruinedPinnacleG3UsedThisTurn &&
            me.soul.length >= 2 &&
            me.orderZone.some((c) => isRuinedPinnacleG3(c))
          }
          onRuinedPinnacleG3Act={() => {
            setOrderModalOpen(false);
            onAction({ type: 'RUINED_PINNACLE_ACT_PROMPT', variant: 'G3' });
          }}
          damageCount={me.damage.length}
          vanguardCard={me.vanguard?.card}
          canRuinedPinnacleG2Act={
            isMyTurn &&
            currentPhase === 'MAIN' &&
            !!me.vanguard &&
            isValstraxName(me.vanguard.card) &&
            !me.ruinedPinnacleG2UsedThisTurn &&
            canPayCbWithDiscount(me, 1, 'OTHER') &&
            me.orderZone.some((c) => isRuinedPinnacleG2(c))
          }
          onRuinedPinnacleG2Act={() => {
            setOrderModalOpen(false);
            onAction({ type: 'RUINED_PINNACLE_ACT_PROMPT', variant: 'G2' });
          }}
        />
      )}

      {/* 3. Opponent Order Zone Modal */}
      {oppOrderModalOpen && (
        <OrderZoneModal
          orders={oppOrdersOnly}
          damageCount={opponent?.damage.length || 0}
          vanguardCard={opponent?.vanguard?.card}
          onClose={() => setOppOrderModalOpen(false)}
          onSelectCard={(c) => setInspectCard({ card: c, isOpponent: true })}
        />
      )}

      {/* 4. Drop Zone + Removed From Game Modal (Inspection + Test Reset Field) */}
      {dropModalOpen && (
        <DropModal
          drop={me.drop}
          removedCards={me.removedFromGameZone || []}
          showRitualStats={isLuardOrRitualPlayer(me)}
          canActivateMaskDrop={isMyTurn && currentPhase === 'MAIN' && canActivateMaskFromDrop(me)}
          isTestMode={isTestMode}
          onActivateMaskDrop={() => onAction({ type: 'DS_MASK_DROP_ACT_PROMPT' })}
          onTestResetField={() => {
            onAction({ type: 'TEST_MODE_RESET_FIELD' });
            setDropModalOpen(false);
          }}
          onClose={() => setDropModalOpen(false)}
          onSelectCard={(c) => setInspectCard({ card: c })}
        />
      )}

      {/* 5. Opponent Drop Zone + Removed From Game Modal */}
      {oppDropModalOpen && (
        <DropModal
          drop={opponent?.drop || []}
          removedCards={opponent?.removedFromGameZone || []}
          showRitualStats={isLuardOrRitualPlayer(opponent)}
          onClose={() => setOppDropModalOpen(false)}
          onSelectCard={(c) => setInspectCard({ card: c, isOpponent: true })}
        />
      )}

      {/* 6. Bind Zone Modal (Inspect only — cards in Bind can only be moved by card abilities) */}
      {bindModalOpen && (
        <BindAndRemovedModal
          title="Bind Zone (ไบนด์โซน)"
          type="BIND"
          cards={me.bindZone || []}
          onClose={() => setBindModalOpen(false)}
          onSelectCard={(c) => setInspectCard({ card: c })}
        />
      )}

      {/* 6.5 Opponent Bind Zone Modal */}
      {oppBindModalOpen && (
        <BindAndRemovedModal
          title={`Bind Zone ของ ${opponent?.name || 'คู่แข่ง'}`}
          type="BIND"
          cards={opponent?.bindZone || []}
          onClose={() => setOppBindModalOpen(false)}
          onSelectCard={(c) => setInspectCard({ card: c, isOpponent: true })}
        />
      )}

      {/* 8. Soul Modal (Inspection + Test Mode Cloner / Return to Ride Deck) */}
      {soulModalOpen && (
        <SoulModal
          soul={me.soul}
          isTestMode={isTestMode}
          onOpenCloner={() => {
            setSoulModalOpen(false);
            setTestClonerTarget('SOUL');
          }}
          onReturnToRideDeck={(soulIndex) => {
            onAction({ type: 'TEST_MODE_RETURN_TO_RIDE_DECK', source: 'SOUL', soulIndex });
          }}
          onClose={() => setSoulModalOpen(false)}
          onSelectCard={(c) => setInspectCard({ card: c })}
        />
      )}

      {oppSoulModalOpen && (
        <SoulModal
          soul={opponent?.soul || []}
          title={`Soul ของ ${opponent?.name || 'คู่แข่ง'} (${opponent?.soul.length || 0} ใบ)`}
          subtitle={`ดูข้อมูลเท่านั้น · ชื่อไม่ซ้ำในโซล: ${countDistinctSoulNames(opponent?.soul)} ชื่อ`}
          readOnly
          onClose={() => setOppSoulModalOpen(false)}
          onSelectCard={(c) => setInspectCard({ card: c, isOpponent: true })}
        />
      )}

      {/* 8.5 Ride Deck Inspection Modals (Self & Opponent) */}
      {rideDeckModalOpen && (
        <RideDeckModal
          title="Ride Deck ของคุณ"
          cards={me.rideDeck}
          canRideNow={isMyTurn && currentPhase === 'RIDE' && !me.hasRiddenThisTurn && me.hand.length > 0}
          nextRideIndex={nextRideCardIdx}
          hasHandCostSelected={selectedHandIndex !== null}
          onRideNextCard={handleRideDeckClick}
          isTestMode={isTestMode}
          vanguardCard={me.vanguard?.card || null}
          onTestModeRide={(rideDeckIndex) => {
            soundFx.playRide();
            onAction({ type: 'TEST_MODE_RIDE_FROM_RIDE_DECK', rideDeckIndex });
          }}
          onTestModeReturnVcToRideDeck={() => {
            onAction({ type: 'TEST_MODE_RETURN_TO_RIDE_DECK', source: 'VC' });
          }}
          onClose={() => setRideDeckModalOpen(false)}
          onSelectCard={(c) => setInspectCard({ card: c })}
        />
      )}

      {oppRideDeckModalOpen && (
        <RideDeckModal
          title={`Ride Deck ของ ${opponent?.name || 'คู่แข่ง'}`}
          cards={opponent?.rideDeck || []}
          isOpponent
          onClose={() => setOppRideDeckModalOpen(false)}
          onSelectCard={(c) => setInspectCard({ card: c, isOpponent: true })}
        />
      )}

      {/* 9. Guard Modal */}
      {guardModalOpen && currentAttack && (
        <GuardModal
          hand={me.hand}
          attack={currentAttack}
          attackerCardName={
            currentAttack.attackerZone === 'VC'
              ? (opponent?.vanguard?.card.name || 'แวนการ์ด')
              : (opponent?.rearguards[currentAttack.attackerZone as keyof typeof opponent.rearguards]?.card.name || 'เรียร์การ์ด')
          }
          attackerCritical={(() => {
            const atkUnit = currentAttack.attackerZone === 'VC'
              ? opponent?.vanguard
              : opponent?.rearguards[currentAttack.attackerZone as keyof typeof opponent.rearguards];
            if (atkUnit) {
              return getUnitCritical(atkUnit, currentAttack.attackerZone, opponent, roomState.activePlayerId === opponent?.id, currentAttack);
            }
            return (
              1 +
              (currentAttack.junglePocketCritBonus || 0) +
              (currentAttack.dragstriderCritBonus || 0) +
              (currentAttack.unicaCritBonus || 0)
            );
          })()}
          myVanguardGrade={me.vanguard?.card.grade ?? 0}
          opponentVanguardGrade={opponent?.vanguard?.card.grade ?? 3}
          opponentHasTripleDrive={hasTripleDrive(opponent?.vanguard)}
          playedBlitzOrderThisTurn={Boolean(me.playedBlitzOrderThisTurn)}
          hasCyberCrest={hasCyberEndCrest(me)}
          hasRitual3={hasRitual(me, 3)}
          hasCriticalInBind={hasCriticalInBindZone(me)}
          gbCount={getGenerationBreakCount(me)}
          faceDownDamageCount={me.damage.filter((d) => !d.isFaceUp).length}
          minHandCardsRequired={me.guardMinHandCardsThisTurn || 0}
          rideDeckEligibleForTolpaz={getTolpazEligibleRideDeckCards(me)}
          targetUnit={
            (currentAttack.targetZone === 'VC'
              ? me.vanguard
              : me.rearguards[currentAttack.targetZone as keyof typeof me.rearguards]) || {
              instanceId: 'target-guard',
              card: me.vanguard?.card || me.hand[0],
              zone: currentAttack.targetZone,
              isRested: false,
              tempPower: 0,
              tempCritical: 0,
            }
          }
          interceptableUnits={getInterceptableUnits()}
          onDeclareGuard={(indices, discardForSentinelIndex, interceptZones, tolpazPayRideDeckCost, tolpazCostSources, elmedaPayRideDeckCost, elmedaCostSources) => {
            soundFx.playGuard();
            onAction({
              type: 'DECLARE_GUARD',
              handCardIndices: indices,
              discardForSentinelIndex,
              interceptZones,
              tolpazPayRideDeckCost,
              tolpazCostSources,
              elmedaPayRideDeckCost,
              elmedaCostSources,
            });
            setGuardModalOpen(false);
          }}
          onPassGuard={() => {
            onAction({ type: 'PASS_GUARD' });
            setGuardModalOpen(false);
          }}
          onBackToField={() => setGuardModalOpen(false)}
        />
      )}

      {/* 10. Universal Manual Cost Selection Modal (CB / CC / SB / Heal) */}
      {roomState.pendingCostPrompt && roomState.pendingCostPrompt.playerId === myPlayerId && (
        <CostPromptModal
          prompt={roomState.pendingCostPrompt}
          player={me}
          onResolve={(selection) => {
            soundFx.playCardPlace();
            onAction({ type: 'RESOLVE_COST_PROMPT', selection });
          }}
          onCancel={() => {
            onAction({ type: 'CANCEL_COST_PROMPT' });
          }}
        />
      )}

      {/* 10.1 Nirvana ACT [VC] 1/Turn Modal */}
      <div className={pendingFieldRcCall ? 'hidden' : ''}>
        <NirvanaSkillModal
          isOpen={nirvanaSkillModalOpen}
          hand={me.hand}
          drop={me.drop}
          rearguards={me.rearguards}
          onClose={() => setNirvanaSkillModalOpen(false)}
          onPickRcOnField={setPendingFieldRcCall}
          onConfirm={(discardHandIndex, dropIndex, targetZone) => {
            soundFx.playCardPlace();
            onAction({
              type: 'NIRVANA_ACT',
              discardHandIndex,
              dropIndex,
              targetZone,
            });
          }}
        />
      </div>

      {/* 10.15 Maha Nirvana ACT [VC] 1/Turn Modal */}
      <div className={pendingFieldRcCall ? 'hidden' : ''}>
        <MahaNirvanaModal
          isOpen={mahaNirvanaModalOpen}
          player={me}
          hand={me.hand}
          soul={me.soul}
          drop={me.drop}
          damage={me.damage}
          opponentDamageCount={opponent?.damage.length || 0}
          rearguards={me.rearguards}
          onClose={() => setMahaNirvanaModalOpen(false)}
          onPickRcOnField={setPendingFieldRcCall}
          onConfirm={({ fromSoul, handIndex, soulIndex, dropG0Index, targetZone, paidCost }) => {
            soundFx.playCardPlace();
            onAction({
              type: 'MAHA_NIRVANA_ACT',
              fromSoul,
              handIndex,
              soulIndex,
              dropG0Index,
              targetZone,
              paidCost,
            });
          }}
        />
      </div>

      {/* 10.16 Himena AUTO [RC] Top 7 Search Modal */}
      <HimenaSearchModal
        isOpen={roomState.pendingHimenaSearch?.playerId === myPlayerId}
        player={me}
        cards={roomState.pendingHimenaSearch?.cards || []}
        hasFaceUpDamage={me.damage.some((d) => d.isFaceUp)}
        onConfirm={(chosenCardIndex, paidCost) => {
          soundFx.playCardPlace();
          onAction({
            type: 'HIMENA_SEARCH_CONFIRM',
            chosenCardIndex,
            paidCost,
          });
        }}
        onCancel={() => {
          onAction({ type: 'HIMENA_SEARCH_CANCEL' });
        }}
      />

      {/* 10.17 Retsuji AUTO [RC] Retrieve overDress from Drop Modal */}
      <RetsujiModal
        isOpen={roomState.pendingRetsuji?.playerId === myPlayerId}
        player={me}
        drop={me.drop}
        hasFaceUpDamage={me.damage.some((d) => d.isFaceUp)}
        vanguardGrade={currentGrade}
        onConfirm={(dropCardIndex, paidCost) => {
          soundFx.playCardPlace();
          onAction({
            type: 'RETSUJI_CONFIRM',
            dropCardIndex,
            paidCost,
          });
        }}
        onCancel={() => {
          onAction({ type: 'RETSUJI_CANCEL' });
        }}
      />

      {/* 10.18 Esperaridea AUTO [RC] Restand upon Vanguard Attack Modal */}
      {roomState.pendingEsperarideaStand && roomState.pendingEsperarideaStand.playerId === myPlayerId && (
        <div className={pendingFieldRcCall ? 'hidden' : ''}>
          <EsperarideaStandModal
            isOpen={true}
            player={me}
            zone={roomState.pendingEsperarideaStand.zone}
            candidateZones={roomState.pendingEsperarideaStand.candidateZones}
            rearguards={me.rearguards}
            unit={roomState.pendingEsperarideaStand.zone ? getUnit(me, roomState.pendingEsperarideaStand.zone) : undefined}
            soul={me.soul}
            onPickRcOnField={setPendingFieldRcCall}
            onConfirm={(zone, soulIndex, paidCost) => {
              soundFx.playAttack();
              onAction({
                type: 'ESPERARIDEA_STAND_CONFIRM',
                zone,
                soulIndex,
                paidCost,
              });
            }}
            onConfirmMulti={(chosenZones, soulIndices, paidCost) => {
              soundFx.playAttack();
              onAction({
                type: 'ESPERARIDEA_STAND_CONFIRM_MULTI',
                chosenZones,
                soulIndices,
                paidCost,
              });
            }}
            onCancel={() => {
              onAction({ type: 'ESPERARIDEA_STAND_CANCEL' });
            }}
          />
        </div>
      )}

      {/* 10.19 Arcs AUTO [RC] OverDress Draw 2 Modal */}
      {roomState.pendingArcsSkill && roomState.pendingArcsSkill.playerId === myPlayerId && (
        <ArcsSkillModal
          isOpen={true}
          player={me}
          zone={roomState.pendingArcsSkill.zone}
          hasFaceUpDamage={me.damage.some((d) => d.isFaceUp)}
          onConfirm={(paidCost) => {
            soundFx.playCardPlace();
            onAction({ type: 'ARCS_SKILL_CONFIRM', zone: roomState.pendingArcsSkill!.zone, paidCost });
          }}
          onCancel={() => {
            onAction({ type: 'ARCS_SKILL_CANCEL' });
          }}
        />
      )}

      {/* 10.2 Nirvana AUTO [VC] On Attack CB1 Prompt Modal */}
      {nirvanaAttackPrompt && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-slate-900 via-rose-950/60 to-slate-950 border-2 border-red-500 rounded-3xl p-5 max-w-md w-full shadow-2xl text-white flex flex-col gap-3 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-2.5 text-red-400">
              <div className="w-8 h-8 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-sm text-amber-300">ความสามารถ [AUTO][VC] · มังกรศักดิ์สิทธิ์วงแหวนสวรรค์ เนอร์วานา</h3>
                <span className="text-[10px] text-slate-300">เมื่อยูนิตนี้โจมตี</span>
              </div>
            </div>
            <TwoStepProgressBar step={nirvanaAttackStep} hasCost={true} />
            {nirvanaAttackStep === 'COST' ? (
              <>
                <TwoStepCostView
                  player={me}
                  steps={[{ kind: 'CB', count: 1, label: 'Counter Blast (1) — เลือกดาเมจหงาย 1 ใบ' }]}
                  value={nirvanaAttackCost}
                  onChange={setNirvanaAttackCost}
                  onProceedToSkill={() => setNirvanaAttackStep('SKILL')}
                  onCancel={() => {
                    soundFx.playAttack();
                    onAction({
                      type: 'START_ATTACK',
                      attackerZone: 'VC',
                      targetZone: nirvanaAttackPrompt.targetZone,
                      boostZone: nirvanaAttackPrompt.boosterZone,
                      payNirvanaCb1: false,
                    });
                    setNirvanaAttackPrompt(null);
                    setSelectedAttackerZone(null);
                    setSelectedBoosterZone(null);
                  }}
                  cancelLabel="ไม่จ่าย CB 1 (โจมตีปกติ)"
                  accentClass="from-red-600 to-amber-500 text-slate-950"
                />
                <button
                  type="button"
                  onClick={() => setNirvanaAttackPrompt(null)}
                  className="w-full py-1 text-[11px] text-slate-400 hover:text-white cursor-pointer"
                >
                  กดยกเลิกการโจมตี
                </button>
              </>
            ) : (
              <>
                <p className="text-xs text-slate-200 bg-black/40 p-3 rounded-xl border border-white/10 leading-relaxed">
                  จ่าย CB(1) เรียบร้อย: ยูนิตนี้และยูนิตที่มีความสามารถ <span className="text-red-400 font-bold">&lt;overDress&gt;</span> ทั้งหมดในสนามของคุณจะได้รับ <span className="text-amber-300 font-black">[Power]+10,000</span> จนจบเทิร์น!
                </p>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setNirvanaAttackStep('COST')}
                    className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
                  >
                    ◀ แก้ไขคอสท์
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playAttack();
                      onAction({
                        type: 'START_ATTACK',
                        attackerZone: 'VC',
                        targetZone: nirvanaAttackPrompt.targetZone,
                        boostZone: nirvanaAttackPrompt.boosterZone,
                        payNirvanaCb1: true,
                        paidCost: nirvanaAttackCost,
                      });
                      setNirvanaAttackPrompt(null);
                      setSelectedAttackerZone(null);
                      setSelectedBoosterZone(null);
                    }}
                    className="flex-1 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all bg-gradient-to-r from-red-600 to-amber-500 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer"
                  >
                    <Zap className="w-4 h-4 fill-current" />
                    <span>ใช้สกิล +10,000 &amp; โจมตี</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* 10.25 Expector AUTO [RC] On Attack CB1 Prompt Modal */}
      {expectorAttackPrompt && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-slate-900 via-rose-950/60 to-slate-950 border-2 border-red-500 rounded-3xl p-5 max-w-md w-full shadow-2xl text-white flex flex-col gap-3 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-2.5 text-red-400">
              <div className="w-8 h-8 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-sm text-amber-300">ความสามารถ [AUTO][RC] · เวลรีนา•เอ็กซ์เปคเตอร์</h3>
                <span className="text-[10px] text-slate-300">เมื่อยูนิตนี้ที่อยู่ในสภาพ overDress โจมตีแวนการ์ดเกรด 3+ ของคู่แข่ง</span>
              </div>
            </div>
            <TwoStepProgressBar step={expectorAttackStep} hasCost={true} />
            {expectorAttackStep === 'COST' ? (
              <>
                <TwoStepCostView
                  player={me}
                  steps={[{ kind: 'CB', count: 1, label: 'Counter Blast (1) — เลือกดาเมจหงาย 1 ใบ' }]}
                  value={expectorAttackCost}
                  onChange={setExpectorAttackCost}
                  onProceedToSkill={() => setExpectorAttackStep('SKILL')}
                  onCancel={() => {
                    soundFx.playAttack();
                    onAction({
                      type: 'START_ATTACK',
                      attackerZone: selectedAttackerZone!,
                      targetZone: expectorAttackPrompt.targetZone,
                      boostZone: expectorAttackPrompt.boosterZone,
                      payExpectaCb1: false,
                    });
                    setExpectorAttackPrompt(null);
                    setSelectedAttackerZone(null);
                    setSelectedBoosterZone(null);
                  }}
                  cancelLabel="ไม่จ่าย CB 1 (โจมตีปกติ)"
                  accentClass="from-red-600 to-amber-500 text-slate-950"
                />
                <button
                  type="button"
                  onClick={() => setExpectorAttackPrompt(null)}
                  className="w-full py-1 text-[11px] text-slate-400 hover:text-white cursor-pointer"
                >
                  กดยกเลิกการโจมตี
                </button>
              </>
            ) : (
              <>
                <p className="text-xs text-slate-200 bg-black/40 p-3 rounded-xl border border-white/10 leading-relaxed">
                  จ่าย CB(1) เรียบร้อย: ยูนิตนี้ได้รับ <span className="text-amber-300 font-black">[Power]+15,000 / [Critical]+1</span> จนจบการต่อสู้นี้!<br/>
                  <span className="text-[10px] text-rose-400 font-semibold mt-1 block">⚠️ เมื่อจบการต่อสู้ เดรสตั้งต้นทั้งหมดใต้การ์ดนี้จะถูกส่งลงดรอปโซน</span>
                </p>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setExpectorAttackStep('COST')}
                    className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
                  >
                    ◀ แก้ไขคอสท์
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playAttack();
                      onAction({
                        type: 'START_ATTACK',
                        attackerZone: selectedAttackerZone!,
                        targetZone: expectorAttackPrompt.targetZone,
                        boostZone: expectorAttackPrompt.boosterZone,
                        payExpectaCb1: true,
                        paidCost: expectorAttackCost,
                      });
                      setExpectorAttackPrompt(null);
                      setSelectedAttackerZone(null);
                      setSelectedBoosterZone(null);
                    }}
                    className="flex-1 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all bg-gradient-to-r from-red-600 to-amber-500 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer"
                  >
                    <Zap className="w-4 h-4 fill-current" />
                    <span>ใช้สกิล +15K / +1 Crit &amp; โจมตี</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* 10.26 Valiente AUTO [RC] Restand Modal */}
      {roomState.pendingValienteRestand && roomState.pendingValienteRestand.attackerPlayerId === myPlayerId && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-slate-900 via-amber-950/60 to-slate-950 border-2 border-amber-500 rounded-3xl p-5 max-w-md w-full shadow-2xl text-white flex flex-col gap-3 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-2.5 text-amber-400">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-sm text-amber-300">สกิล [AUTO][RC] 1/Turn · เวลรีนา•วาริเอนเต้</h3>
                <span className="text-[10px] text-slate-300">เมื่อการโจมตีของยูนิตนี้ฮิท (Hit) สำเร็จ</span>
              </div>
            </div>
            <TwoStepProgressBar step={valienteRestandStep} hasCost={true} />
            {valienteRestandStep === 'COST' ? (
              <TwoStepCostView
                player={me}
                steps={[{ kind: 'CB', count: 1, label: 'Counter Blast (1) — เลือกดาเมจหงาย 1 ใบ' }]}
                value={valienteRestandCost}
                onChange={setValienteRestandCost}
                onProceedToSkill={() => setValienteRestandStep('SKILL')}
                onCancel={() => {
                  onAction({ type: 'VALIENTE_RESTAND_CANCEL' });
                  setValienteHandChoice(null);
                }}
                cancelLabel="ไม่จ่าย (ข้ามสกิล)"
                accentClass="from-amber-500 to-yellow-500 text-slate-950"
              />
            ) : (
              <>
                <p className="text-xs text-slate-200 bg-black/40 p-3 rounded-xl border border-white/10 leading-relaxed">
                  เลือกทิ้งการ์ดบนมือ 1 ใบ เพื่อ Stand ยูนิตนี้ให้สามารถโจมตีได้อีกครั้ง!
                </p>

                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-bold text-slate-300">เลือกการ์ดบนมือ 1 ใบที่จะทิ้ง:</span>
                  <div className="flex gap-2 overflow-x-auto pb-2 pt-1 max-h-44">
                    {me.hand.map((c, idx) => (
                      <div
                        key={`${c.id}-${idx}`}
                        onClick={() => setValienteHandChoice(idx)}
                        className={`shrink-0 cursor-pointer p-1 rounded-xl border transition-all ${
                          valienteHandChoice === idx
                            ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400 scale-105'
                            : 'border-slate-700 bg-slate-900 hover:border-slate-500'
                        }`}
                      >
                        <CardView card={c} size="sm" selectionCardView isSelected={valienteHandChoice === idx} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setValienteRestandStep('COST')}
                    className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
                  >
                    ◀ แก้ไขคอสท์
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onAction({ type: 'VALIENTE_RESTAND_CANCEL' });
                      setValienteHandChoice(null);
                    }}
                    className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
                  >
                    ข้าม
                  </button>
                  <button
                    type="button"
                    disabled={valienteHandChoice === null}
                    onClick={() => {
                      if (valienteHandChoice !== null) {
                        onAction({
                          type: 'VALIENTE_RESTAND_CONFIRM',
                          discardHandIndex: valienteHandChoice,
                          paidCost: valienteRestandCost,
                        });
                        setValienteHandChoice(null);
                      }
                    }}
                    className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all ${
                      valienteHandChoice !== null
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-slate-950 cursor-pointer active:scale-95'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>ทิ้งมือ &amp; Stand ยูนิต!</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* 10.27 Burning Flail AUTO [RC] Boost Soul Charge & Buff Modal */}
      {roomState.pendingBurningFlail && roomState.pendingBurningFlail.playerId === myPlayerId && (
        <div className={pendingFieldRcCall ? 'hidden' : 'fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4'}>
          <div className="bg-gradient-to-b from-slate-900 via-orange-950/60 to-slate-950 border-2 border-orange-500 rounded-3xl p-5 max-w-md w-full shadow-2xl text-white flex flex-col gap-3">
            <div className="flex items-center gap-2.5 text-orange-400">
              <div className="w-8 h-8 rounded-xl bg-orange-500/20 border border-orange-500/40 flex items-center justify-center">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-sm text-orange-300">สกิล [AUTO][RC] · เบิร์นนิ่งเฟรล•ดราก้อน</h3>
                <span className="text-[10px] text-slate-300">เมื่อจบการต่อสู้ที่ยูนิตนี้บูสต์</span>
              </div>
            </div>
            <p className="text-xs text-slate-200 bg-black/40 p-3 rounded-xl border border-white/10 leading-relaxed">
              ต้องการจ่าย <span className="text-amber-400 font-bold">[Cost: นำยูนิตนี้เข้าสู่โซล]</span> เพื่อเลือก 1 ยูนิตของคุณได้รับ <span className="text-amber-300 font-black">[Power]+2000</span> จนจบเทิร์นหรือไม่?
            </p>

            {/* Target unit picker */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-300">เลือกยูนิตที่จะได้รับ +2,000 Power:</span>
                <button
                  type="button"
                  onClick={() => {
                    const bZone = roomState.pendingBurningFlail?.boosterZone;
                    const bCard = bZone && bZone !== 'VC' ? me.rearguards[bZone as keyof typeof me.rearguards]?.card : null;
                    setPendingFieldRcCall({
                      title: 'เบิร์นนิ่งเฟรล•ดราก้อน — เลือกยูนิตบนสนามรับ +2,000 Power',
                      subtitle: 'นำเข้าโซล ➔ แตะเลือกช่อง (VC) หรือ (RC) ของคุณบนสนามรับ +2,000',
                      selectedCard: bCard || null,
                      allowVc: true,
                      requireOccupied: true,
                      excludedZones: bZone ? [bZone] : undefined,
                      highlightVariant: 'BUFF',
                      onSelectZone: (zone) => setBurningFlailTarget(zone),
                      onCancel: () => {},
                    });
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/70 text-[10px] font-black text-amber-200 cursor-pointer"
                >
                  จิ้มบนสนามจริง
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['VC', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).map((z) => {
                  if (z === roomState.pendingBurningFlail?.boosterZone) return null;
                  const u = getUnit(me, z);
                  if (!u) return null;
                  return (
                    <button
                      key={z}
                      type="button"
                      onClick={() => setBurningFlailTarget(z)}
                      className={`p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        burningFlailTarget === z
                          ? 'border-orange-400 bg-orange-500/20 text-orange-300 ring-2 ring-orange-400'
                          : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <span className="block truncate">{u.card.name}</span>
                      <span className="text-[9px] text-slate-500">({z === 'VC' ? 'Vanguard' : z.replace('RC_', '')})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  onAction({
                    type: 'BURNING_FLAIL_CONFIRM',
                    targetPowerZone: burningFlailTarget,
                  });
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-transform"
              >
                <Flame className="w-4 h-4 fill-current" />
                <span>จ่าย [เข้าสู่โซล] ➔ ให้ {burningFlailTarget === 'VC' ? 'แวนการ์ด' : burningFlailTarget.replace('RC_', '')} +2000 Power</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onAction({ type: 'BURNING_FLAIL_CANCEL' });
                }}
                className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 transition-colors cursor-pointer"
              >
                ไม่จ่าย (ข้ามสกิล)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 10.3 Interactive Deck Search Modal (Rino & Reiyu Skills) */}
      <div className={pendingFieldRcCall ? 'hidden' : ''}>
        <DeckSearchModal
          searchState={roomState.pendingDeckSearch?.playerId === myPlayerId ? roomState.pendingDeckSearch : null}
          player={me}
          deck={me.deck}
          rearguards={me.rearguards}
          onPickRcOnField={setPendingFieldRcCall}
          onConfirm={(chosenDeckIndex, targetRcZone, paidCost) => {
            onAction({
              type: 'RESOLVE_DECK_SEARCH',
              chosenDeckIndex,
              targetRcZone,
              paidCost,
            });
          }}
          onCancel={() => {
            onAction({
              type: 'RESOLVE_DECK_SEARCH',
              cancel: true,
            });
          }}
        />
      </div>

      {/* 10.4 Card Reveal Window (Both Players) */}
      <RevealedCardModal
        revealedCard={roomState.revealedCard ?? null}
        onClose={() => {
          onAction({ type: 'CLOSE_REVEALED_CARD' });
        }}
      />

      {/* 10.5 Vairina OverDress SB2 Retire Modal */}
      <div className={pendingFieldRcCall ? 'hidden' : ''}>
        <VairinaRetireModal
          retireState={roomState.pendingVairinaRetire?.attackerPlayerId === myPlayerId ? roomState.pendingVairinaRetire : null}
          player={me}
          soul={me.soul}
          opponentRearguards={opponent?.rearguards || {
            RC_FRONT_LEFT: null,
            RC_FRONT_RIGHT: null,
            RC_BACK_LEFT: null,
            RC_BACK_CENTER: null,
            RC_BACK_RIGHT: null,
          }}
          opponentOrderZone={opponent?.orderZone || []}
          opponentPlayer={opponent}
          onPickRcOnField={setPendingFieldRcCall}
          onConfirm={(soulIndices, targetOpponentRcZone, paidCost) => {
            onAction({
              type: 'VAIRINA_RETIRE_CONFIRM',
              soulIndices,
              targetOpponentRcZone,
              paidCost,
            });
          }}
          onCancel={() => {
            onAction({
              type: 'VAIRINA_RETIRE_CANCEL',
            });
          }}
        />
      </div>

      {/* 10.6 Agnes Tachyon G3 ACT Research Search Modal */}
      <TachyonG3ActModal
        isOpen={tachyonG3ActModalOpen}
        player={me}
        top5Cards={me.deck.slice(0, 5)}
        dropResearchCards={me.drop
          .map((card, dropIndex) => ({ card, dropIndex }))
          .filter(({ card }) => card.name.includes('งานวิจัย') || card.name.includes('Research') || card.name.includes('ยาปริศนา') || card.name.includes('นํ้าตาล'))}
        canPayCb1={me.damage.some((d) => d.isFaceUp)}
        onConfirm={(chosenTopIndex, chosenDropIndex, paidCost) => {
          onAction({ type: 'TACHYON_G3_ACT_CONFIRM', chosenTopIndex, chosenDropIndex, paidCost });
          setTachyonG3ActModalOpen(false);
        }}
        onCancel={() => setTachyonG3ActModalOpen(false)}
      />

      {/* 10.7 Tachyon G2 Ride Top 5 Search Modal */}
      <TachyonG2RideModal
        isOpen={roomState.pendingTachyonG2Ride?.playerId === myPlayerId}
        player={me}
        top5Cards={me.deck.slice(0, 5)}
        canPayCb1={me.damage.some((d) => d.isFaceUp)}
        onConfirm={(chosenTopIndex, paidCost) => {
          onAction({ type: 'TACHYON_G2_RIDE_CONFIRM', chosenTopIndex, paidCost });
        }}
        onCancel={() => {
          onAction({ type: 'TACHYON_G2_RIDE_CANCEL' });
        }}
      />

      {/* 10.8 Experiment Agnes Tachyon Ride Skill Modal */}
      <TachyonExpRideModal
        isOpen={roomState.pendingTachyonExpRide?.playerId === myPlayerId}
        candidates={roomState.pendingTachyonExpRide?.candidates || []}
        onConfirm={(candidateIndex) => {
          onAction({ type: 'TACHYON_EXP_RIDE_CONFIRM', candidateIndex });
        }}
        onCancel={() => {
          onAction({ type: 'TACHYON_EXP_RIDE_CANCEL' });
        }}
      />

      {/* 10.9 Experiment Agnes Attack (Soul Bind & Crit Buff) Modal */}
      {roomState.pendingTachyonExpAttack?.playerId === myPlayerId && (
        <div className={pendingFieldRcCall ? 'hidden' : ''}>
          <TachyonExpAttackModal
            isOpen={true}
            soulCard={roomState.pendingTachyonExpAttack.soulCard}
            soulIndex={roomState.pendingTachyonExpAttack.soulIndex}
            orderCount={roomState.pendingTachyonExpAttack.orderCount}
            maxCritTargets={roomState.pendingTachyonExpAttack.maxCritTargets}
            rearguardCandidates={((['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[])
              .map((zone) => ({ zone, unit: me.rearguards[zone as keyof typeof me.rearguards] }))
              .filter((item): item is { zone: UnitZone; unit: FieldUnit } => item.unit !== null))}
            onPickRcOnField={setPendingFieldRcCall}
            onConfirm={(soulIndex, targetUnitZones) => {
              onAction({ type: 'TACHYON_EXP_ATTACK_CONFIRM', soulIndex, targetUnitZones });
            }}
            onCancel={() => {
              onAction({ type: 'TACHYON_EXP_ATTACK_CANCEL' });
            }}
          />
        </div>
      )}

      {/* 10.10 Tachyon Medicine ACT Modal */}
      <div className={pendingFieldRcCall ? 'hidden' : ''}>
        <TachyonMedicineModal
          isOpen={tachyonMedicineModalOpen}
          player={me}
          hand={me.hand}
          canPayCb1={me.damage.some((d) => d.isFaceUp)}
          rearguards={((['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[])
            .map((zone) => ({ zone, unit: me.rearguards[zone as keyof typeof me.rearguards] }))
            .filter((item): item is { zone: UnitZone; unit: FieldUnit } => item.unit !== null))}
          onPickRcOnField={setPendingFieldRcCall}
          onConfirm={(handDiscardIndex, targetRcZone, paidCost) => {
            onAction({ type: 'TACHYON_MEDICINE_ACT', handDiscardIndex, targetRcZone, paidCost });
            setTachyonMedicineModalOpen(false);
          }}
          onCancel={() => setTachyonMedicineModalOpen(false)}
        />
      </div>

      {/* 10.11 Satsuki Sho Stand Selector Modal */}
      <div className={pendingFieldRcCall ? 'hidden' : ''}>
        <SatsukiShoModal
          isOpen={roomState.pendingSatsukiShoStand?.playerId === myPlayerId}
          player={me}
          canPayCb2Sb1={me.damage.filter((d) => d.isFaceUp).length >= 2 && me.soul.length >= 1}
          maxSelectable={roomState.pendingSatsukiShoStand?.maxSelectable || 0}
          restedRearguards={((['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[])
            .map((zone) => ({ zone, unit: me.rearguards[zone as keyof typeof me.rearguards] }))
            .filter((item): item is { zone: UnitZone; unit: FieldUnit } => item.unit !== null && item.unit.isRested))}
          onPickRcOnField={setPendingFieldRcCall}
          onConfirm={(rearguardZones, paidCost) => {
            onAction({ type: 'SATSUKI_SHO_STAND_CONFIRM', rearguardZones, paidCost });
          }}
          onCancel={() => {
            onAction({ type: 'SATSUKI_SHO_STAND_CANCEL' });
          }}
        />
      </div>

      {/* 10.12 Uma Field Order Search Modal (from Crest AUTO) */}
      <UmaFieldSearchModal
        isOpen={roomState.pendingUmaFieldSearch?.playerId === myPlayerId}
        candidates={roomState.pendingUmaFieldSearch?.candidates || []}
        onConfirm={(candidateIndex) => {
          onAction({ type: 'UMA_FIELD_FETCH_CONFIRM', candidateIndex });
        }}
        onCancel={() => {
          onAction({ type: 'UMA_FIELD_FETCH_CANCEL' });
        }}
      />

      {/* 10.12.1 Jungle Pocket Top Deck Search Modal */}
      <JunglePocketModal
        isOpen={roomState.pendingPocketSearch?.playerId === myPlayerId}
        topCards={roomState.pendingPocketSearch?.topCards || []}
        onConfirm={(chosenCardIndex) => {
          onAction({ type: 'POCKET_SEARCH_CONFIRM', chosenDeckCardIndex: chosenCardIndex });
        }}
        onCancel={() => {
          onAction({ type: 'POCKET_SEARCH_CANCEL' });
        }}
      />

      {/* 10.12.2 Tachyon Sugar Drop Selector Modal */}
      <TachyonSugarModal
        isOpen={roomState.pendingTachyonSugar?.playerId === myPlayerId}
        orderIndex={roomState.pendingTachyonSugar?.orderIndex ?? 0}
        candidates={roomState.pendingTachyonSugar?.candidates || []}
        onConfirm={(orderIndex, dropIndex) => {
          onAction({ type: 'TACHYON_SUGAR_CONFIRM', orderIndex, dropIndex });
        }}
        onCancel={() => {
          onAction({ type: 'TACHYON_SUGAR_CANCEL' });
        }}
      />

      {/* 10.12.3 Daughter Scarlet G2 Call Skill Modal */}
      <ScarletCallModal
        isOpen={roomState.pendingScarletCall?.playerId === myPlayerId}
        player={me}
        soulCount={me.soul.length}
        orderCount={me.orderZone.filter((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma').length}
        onConfirm={(paidCost) => {
          onAction({ type: 'SCARLET_G2_CALL_CONFIRM', payCost: true, paidCost });
        }}
        onCancel={() => {
          onAction({ type: 'SCARLET_G2_CALL_CONFIRM', payCost: false });
        }}
      />

      {/* 10.12.4 Hopeful Stakes Placed Draw Modal */}
      <HopefulStakesModal
        isOpen={roomState.pendingHopefulStakes?.playerId === myPlayerId}
        player={me}
        soulCount={me.soul.length}
        onConfirm={(paidCost) => {
          onAction({ type: 'HOPEFUL_STAKES_PAY', payCost: true, paidCost });
        }}
        onCancel={() => {
          onAction({ type: 'HOPEFUL_STAKES_PAY', payCost: false });
        }}
      />

      {/* 10.12.5 Miss Perfect Daiwa Scarlet ACT Deck Search Modal */}
      <DaiwaScarletModal
        isOpen={roomState.pendingDaiwaScarletAct?.playerId === myPlayerId}
        orderCards={roomState.pendingDaiwaScarletAct?.orderCards.map((c, i) => ({ card: c, orderIndex: i })) || []}
        deckCandidates={roomState.pendingDaiwaScarletAct?.deckCandidates || []}
        onConfirm={(chosenOrderIndex, chosenDeckCardIndex) => {
          onAction({
            type: 'DAIWA_SCARLET_ACT_CONFIRM',
            chosenOrderIndex,
            chosenDeckCardIndex,
          });
        }}
        onCancel={() => {
          onAction({ type: 'DAIWA_SCARLET_ACT_CANCEL' });
        }}
      />

      {/* 10.12.6 Daiwa Scarlet Boost Resolution Modal */}
      {roomState.pendingDaiwaScarletBoost?.playerId === myPlayerId && (
        <DaiwaScarletBoostModal
          isOpen={true}
          dropCards={roomState.pendingDaiwaScarletBoost.dropCards || me.drop.map((card, dropIndex) => ({ card, dropIndex }))}
          faceDownDamageIndices={roomState.pendingDaiwaScarletBoost.faceDownDamageIndices || me.damage.map((d, i) => !d.isFaceUp ? i : -1).filter((i) => i !== -1)}
          damage={me.damage}
          onConfirm={(chosenDropIndex, chosenDamageIndex, paidCost) => {
            onAction({ type: 'DAIWA_SCARLET_BOOST_CONFIRM', chosenDropIndex, chosenDamageIndex, dropIndex: chosenDropIndex, damageIndex: chosenDamageIndex, paidCost });
          }}
          onCancel={() => {
            onAction({ type: 'DAIWA_SCARLET_BOOST_CANCEL' });
          }}
        />
      )}

      {/* 10.12.7 Tachyon G3 Attack (SB1 -> Drive+1 / Crit+1) Modal */}
      {roomState.pendingTachyonG3Attack?.playerId === myPlayerId && (
        <TachyonG3AttackModal
          isOpen={true}
          soulCards={roomState.pendingTachyonG3Attack.soulCards}
          orderCount={roomState.pendingTachyonG3Attack.orderCount}
          researchCount={roomState.pendingTachyonG3Attack.researchCount}
          onConfirm={(soulIndex, paidCost) => {
            onAction({ type: 'TACHYON_G3_ATTACK_CONFIRM', paySb1: true, soulIndex, paidCost });
          }}
          onCancel={() => {
            onAction({ type: 'TACHYON_G3_ATTACK_CANCEL' });
          }}
        />
      )}

      {/* 10.12.8 Medicine Non-Trigger Choose RC Modal */}
      {roomState.pendingMedicineSelectRc?.playerId === myPlayerId && (
        <div className={pendingFieldRcCall ? 'hidden' : ''}>
          <MedicineSelectRcModal
            isOpen={true}
            revealedCard={roomState.pendingMedicineSelectRc.revealedCard}
            rearguards={((['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[])
              .map((zone) => ({ zone, unit: me.rearguards[zone as keyof typeof me.rearguards] }))
              .filter((item): item is { zone: UnitZone; unit: FieldUnit } => item.unit !== null))}
            onPickRcOnField={setPendingFieldRcCall}
            onConfirm={(targetRcZone: UnitZone) => {
              onAction({ type: 'TACHYON_MEDICINE_BUFF_RC', targetRcZone });
            }}
          />
        </div>
      )}

      {/* 10.12.9 Max Speed Order (ก้าวข้ามขีดจํากัดความเร็วสูงสุด) Modal */}
      {roomState.pendingMaxSpeedOrder?.playerId === myPlayerId && (
        <MaxSpeedOrderModal
          isOpen={true}
          orderIndex={roomState.pendingMaxSpeedOrder.orderIndex ?? 0}
          soulCards={roomState.pendingMaxSpeedOrder.soulCards || me.soul.map((card, soulIndex) => ({ card, soulIndex }))}
          orderCount={roomState.pendingMaxSpeedOrder.orderCount ?? me.orderZone.length}
          opponentRearguards={roomState.pendingMaxSpeedOrder.opponentRearguards || ((['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[])
            .map((zone) => ({ zone, unit: opponent?.rearguards[zone as keyof typeof opponent.rearguards] || null }))
            .filter((item): item is { zone: UnitZone; unit: FieldUnit } => item.unit !== null && !isProtectedFromOpponentChoice(opponent, item.zone)))}
          onConfirm={(soulIndex: number, targetOpponentRcZone?: UnitZone, paidCost?: ResolvedCostSelection) => {
            onAction({
              type: 'MAX_SPEED_ORDER_CONFIRM',
              orderIndex: roomState.pendingMaxSpeedOrder!.orderIndex,
              orderCardId: roomState.pendingMaxSpeedOrder!.orderCardId,
              soulIndex,
              targetOpponentRcZone,
              didNotBind: !targetOpponentRcZone,
              paidCost,
            });
          }}
          onCancel={() => {
            onAction({ type: 'MAX_SPEED_ORDER_CANCEL' });
          }}
        />
      )}

      {/* 10.12.10 Arima Kinen Modal */}
      {roomState.pendingArimaKinen?.playerId === myPlayerId && (
        <ArimaKinenModal
          isOpen={true}
          player={me}
          orderIndex={roomState.pendingArimaKinen.orderIndex ?? 0}
          fieldCount={roomState.pendingArimaKinen.fieldCount ?? me.orderZone.filter((c) => c.race.includes('สนาม') || c.race.includes('Field') || c.skillText.includes('สนาม')).length}
          hasFaceUpDamage={me.damage.some((d) => d.isFaceUp)}
          onConfirm={(paidCost) => {
            onAction({
              type: 'ARIMA_KINEN_CONFIRM',
              orderIndex: roomState.pendingArimaKinen!.orderIndex,
              orderCardId: roomState.pendingArimaKinen!.orderCardId,
              paidCost,
            });
          }}
          onCancel={() => {
            onAction({ type: 'ARIMA_KINEN_CANCEL' });
          }}
        />
      )}

      {/* 10.12.11 Help Me Cafe Modal (Place & Act) */}
      {roomState.pendingHelpMeCafePlace?.playerId === myPlayerId && (
        <HelpMeCafeModal
          isOpen={true}
          mode="PLACE"
          dropCards={roomState.pendingHelpMeCafePlace.dropCards || me.drop.filter(c => c.cardType === 'NORMAL_UNIT').map((card, dropIndex) => ({ card, dropIndex }))}
          rearguards={me.rearguards}
          vanguardGrade={me.vanguard?.card.grade ?? 3}
          onConfirmPlace={(dropIndex) => {
            onAction({ type: 'HELP_ME_CAFE_PLACE_CONFIRM', dropIndex });
          }}
          onConfirmAct={() => {}}
          onCancel={() => {
            onAction({ type: 'HELP_ME_CAFE_PLACE_CANCEL' });
          }}
        />
      )}

      {roomState.pendingHelpMeCafeAct?.playerId === myPlayerId && (
        <div className={pendingFieldRcCall ? 'hidden' : ''}>
          <HelpMeCafeModal
            isOpen={true}
            mode="ACT"
            orderIndex={roomState.pendingHelpMeCafeAct.orderIndex}
            dropCards={roomState.pendingHelpMeCafeAct.eligibleDropCards || roomState.pendingHelpMeCafeAct.candidates || []}
            rearguards={me.rearguards}
            vanguardGrade={me.vanguard?.card.grade ?? 3}
            onPickRcOnField={setPendingFieldRcCall}
            onConfirmPlace={() => {}}
            onConfirmAct={(callDropIndex, bottomDeckDropIndex, targetRcZone) => {
              onAction({
                type: 'HELP_ME_CAFE_ACT_CONFIRM',
                orderIndex: roomState.pendingHelpMeCafeAct!.orderIndex,
                orderCardId: roomState.pendingHelpMeCafeAct!.orderCardId,
                callDropIndex,
                bottomDeckDropIndex,
                targetRcZone,
              });
            }}
            onCancel={() => {
              onAction({ type: 'HELP_ME_CAFE_ACT_CANCEL' });
            }}
          />
        </div>
      )}

      {/* 10.12.12 Edwidge Boost Modal */}
      {roomState.pendingEdwidgeBoost?.playerId === myPlayerId && (
        <div className={pendingFieldRcCall ? 'hidden' : ''}>
          <EdwidgeBoostModal
            isOpen={true}
            boosterName={me.rearguards[roomState.pendingEdwidgeBoost.boosterZone as keyof typeof me.rearguards]?.card.name}
            boosterZone={roomState.pendingEdwidgeBoost.boosterZone}
            unitsOnField={[
              ...(me.vanguard ? [{ zone: 'VC' as UnitZone, unit: me.vanguard }] : []),
              ...((['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[])
                .map((zone) => ({ zone, unit: me.rearguards[zone as keyof typeof me.rearguards] }))
                .filter((item): item is { zone: UnitZone; unit: FieldUnit } => item.unit !== null))
            ]}
            onPickRcOnField={setPendingFieldRcCall}
            onConfirm={(targetUnitZone) => {
              onAction({ type: 'EDWIDGE_BOOST_CONFIRM', targetUnitZone, targetPowerZone: targetUnitZone });
            }}
            onCancel={() => {
              onAction({ type: 'EDWIDGE_BOOST_CANCEL' });
            }}
          />
        </div>
      )}

      {/* 10.13 Crest Deck Inspection and Manual Install Modal */}
      <CrestDeckModal
        isOpen={crestModalOpen}
        crestCards={me.crestDeck || []}
        isInstalled={!!me.activeCrest}
        onInstallCrest={(crestIndex) => {
          onAction({ type: 'INSTALL_CREST', crestIndex });
          setCrestModalOpen(false);
        }}
        onClose={() => setCrestModalOpen(false)}
      />

      {/* 10.14 Stride & G-Zone Modal */}
      <StrideModal
        isOpen={strideModalOpen}
        player={me}
        opponentVanguardGrade={opponent?.vanguard?.card.grade ?? 0}
        canStrideNow={
          isMyTurn &&
          currentPhase === 'RIDE' &&
          !!me.vanguard &&
          me.vanguard.card.grade >= 3 &&
          me.vanguard.card.cardType !== 'G_UNIT' &&
          !me.hasStriddenThisTurn &&
          (opponent?.vanguard?.card.grade ?? 0) >= 3 &&
          (me.gZone?.some((c) => !c.isFaceUp) ?? false)
        }
        onStride={(gZoneIndex, discardHandIndices) => {
          soundFx.playRide();
          onAction({ type: 'PERFORM_STRIDE', gZoneIndex, discardHandIndices });
          setStrideModalOpen(false);
        }}
        onClose={() => setStrideModalOpen(false)}
      />

      {/* 10.15 Heoswarog, Cyber Dragon, Valstrax, Forbidoll & Valnout Hand Call Modals */}
      <div className={pendingFieldRcCall ? 'hidden' : ''}>
        <HeoswarogModal roomState={roomState} myPlayerId={myPlayerId} onAction={onAction} onPickRcOnField={setPendingFieldRcCall} />
        <CyberSkillsModal roomState={roomState} myPlayerId={myPlayerId} onAction={onAction} onPickRcOnField={setPendingFieldRcCall} />
        <ValstraxSkillsModal roomState={roomState} myPlayerId={myPlayerId} onAction={onAction} onPickRcOnField={setPendingFieldRcCall} />
        <ForbidollSurrogateModal roomState={roomState} myPlayerId={myPlayerId} onAction={onAction} onPickRcOnField={setPendingFieldRcCall} />
        <LuardKeterModals roomState={roomState} myPlayerId={myPlayerId} onAction={onAction} onPickRcOnField={setPendingFieldRcCall} />
        <DarkStatesSkillsModal roomState={roomState} myPlayerId={myPlayerId} onAction={onAction} onPickRcOnField={setPendingFieldRcCall} />
        <StoicheiaSkillsModal roomState={roomState} myPlayerId={myPlayerId} onAction={onAction} onPickRcOnField={setPendingFieldRcCall} />
        {roomState.pendingValnoutHandCall?.playerId === myPlayerId && (
          <ValnoutHandCallModal
            player={me}
            onPickRcOnField={setPendingFieldRcCall}
            onConfirm={(handIndex, targetRcZone, cancel) => {
              onAction({ type: 'VALNOUT_HAND_CALL_CONFIRM', handIndex, targetRcZone, cancel });
            }}
          />
        )}
      </div>

      <MarkerDeckModal
        isOpen={markerModalOwner !== null}
        markerCards={
          markerModalOwner === 'OPPONENT'
            ? (opponent?.markerDeck || [])
            : (me.markerDeck || [])
        }
        rcMarkers={
          markerModalOwner === 'OPPONENT'
            ? (opponent?.rcMarkers || {})
            : (me.rcMarkers || {})
        }
        activePlantTokenZones={(() => {
          const targetP = markerModalOwner === 'OPPONENT' ? opponent : me;
          if (!targetP) return [];
          return (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[])
            .map((z) => {
              const u = targetP.rearguards[z as keyof typeof targetP.rearguards];
              return u && isPlantTokenCard(u.card) ? { zone: z, card: u.card } : null;
            })
            .filter((x): x is { zone: UnitZone; card: Card } => Boolean(x));
        })()}
        isOwnerTurn={
          markerModalOwner === 'OPPONENT'
            ? roomState.activePlayerId === opponent?.id
            : isMyTurn
        }
        vgHasDragontreeOrMasques={Boolean(
          (markerModalOwner === 'OPPONENT' ? opponent?.vanguard : me.vanguard) &&
          (isDragontreeName((markerModalOwner === 'OPPONENT' ? opponent?.vanguard : me.vanguard)!.card) ||
            isMasquesName((markerModalOwner === 'OPPONENT' ? opponent?.vanguard : me.vanguard)!.card))
        )}
        onClose={() => setMarkerModalOwner(null)}
      />

      <SimultaneousSkillsModal roomState={roomState} myPlayerId={myPlayerId} onAction={onAction} />

      {/* 10.16 Isolated Card Test Mode Modals */}
      {isTestMode && (
        <>
          <TestCardClonerModal
            isOpen={testClonerTarget !== null}
            targetZone={testClonerTarget || 'SOUL'}
            currentDeckCards={[
              ...me.deck,
              ...me.hand,
              ...me.soul,
              ...me.drop,
              ...me.rideDeck,
              ...me.damage.map((d) => d.card),
              ...(me.vanguard ? [me.vanguard.card] : []),
              ...Object.values(me.rearguards).filter(Boolean).map((u) => u!.card),
            ]}
            soulCount={me.soul.length}
            damageCount={me.damage.length}
            onCloneCard={(cardId, mode: CloneTargetMode) => {
              if (mode === 'SOUL') {
                onAction({ type: 'TEST_MODE_CLONE_TO_SOUL', cardId });
              } else {
                onAction({
                  type: 'TEST_MODE_CLONE_TO_DAMAGE',
                  cardId,
                  isFaceUp: mode === 'DAMAGE_FACE_UP',
                });
              }
            }}
            onClose={() => setTestClonerTarget(null)}
          />

          <TestDeckModal
            isOpen={testDeckModalOpen}
            deck={me.deck}
            onToHand={(deckIndex) => onAction({ type: 'TEST_MODE_DECK_TO_HAND', deckIndex })}
            onToTop={(deckIndex) => onAction({ type: 'TEST_MODE_DECK_TO_TOP', deckIndex })}
            onSelectCard={(c) => setInspectCard({ card: c })}
            onClose={() => setTestDeckModalOpen(false)}
          />

          <TestDamageModal
            isOpen={testDamageModalOpen}
            damage={me.damage}
            onToggleFlip={(damageIndex) => onAction({ type: 'TEST_MODE_TOGGLE_DAMAGE_FLIP', damageIndex })}
            onRemove={(damageIndex) => onAction({ type: 'TEST_MODE_REMOVE_DAMAGE', damageIndex })}
            onOpenCloner={() => {
              setTestDamageModalOpen(false);
              setTestClonerTarget('DAMAGE');
            }}
            onSelectCard={(c) => setInspectCard({ card: c })}
            onClose={() => setTestDamageModalOpen(false)}
          />
        </>
      )}

      {/* 11. Battle Logs Drawer */}
      <BattleLogsDrawer
        isOpen={logsOpen}
        logs={roomState.logs}
        onClose={() => setLogsOpen(false)}
        onSendChat={onSendChat}
      />

      {/* 11.5 Phase Transition Banner (Ride / Main / Battle / End) */}
      <AnimatePresence>
        {phaseBanner && (
          <motion.div
            key={phaseBanner.id}
            initial={{ opacity: 0, x: -72, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 72, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-14 sm:top-16 z-45 flex items-center justify-center pointer-events-none px-4"
          >
            <div
              className={`px-6 sm:px-9 py-2.5 sm:py-3 rounded-2xl border-2 shadow-2xl flex items-center gap-3.5 ${
                phaseBanner.phase === 'END'
                  ? 'bg-gradient-to-r from-slate-950/95 via-amber-950/95 to-slate-950/95 border-amber-400/85 shadow-[0_0_32px_rgba(251,191,36,0.45)]'
                  : phaseBanner.isMyTurn
                    ? 'bg-gradient-to-r from-slate-950/95 via-cyan-950/95 to-slate-950/95 border-cyan-400/80 shadow-[0_0_32px_rgba(34,211,238,0.45)]'
                    : 'bg-gradient-to-r from-slate-950/95 via-rose-950/95 to-slate-950/95 border-rose-400/80 shadow-[0_0_32px_rgba(244,63,94,0.45)]'
              }`}
            >
              <div
                className={`w-1.5 h-9 rounded-full ${
                  phaseBanner.phase === 'END'
                    ? 'bg-gradient-to-b from-amber-300 to-orange-500'
                    : phaseBanner.isMyTurn
                      ? 'bg-gradient-to-b from-amber-300 to-cyan-400'
                      : 'bg-gradient-to-b from-amber-300 to-rose-500'
                }`}
              />
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-black uppercase tracking-widest ${
                      phaseBanner.phase === 'END'
                        ? 'text-amber-300'
                        : phaseBanner.isMyTurn
                          ? 'text-cyan-300'
                          : 'text-rose-300'
                    }`}
                  >
                    {phaseBanner.isMyTurn ? 'เทิร์นของคุณ' : `เทิร์นของ ${opponent?.name || 'คู่ต่อสู้'}`} · TURN {phaseBanner.turn}
                  </span>
                </div>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-xl sm:text-2xl font-black text-white tracking-tight leading-none">
                    {phaseBanner.title}
                  </span>
                  <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-widest text-amber-300/95">
                    {phaseBanner.subtitle}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 11.6 End Phase 1.5s Global Input Lock Backdrop */}
      {isEndPhaseFrozen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 cursor-wait bg-slate-950/15"
        />
      )}

      {/* 11.7 Input lock enforced via isUiInputLocked without mounting a full-screen fixed overlay */}

      {/* 12. Persona Ride Floating Text Only (No box/border, gently fades out) */}
      <AnimatePresence>
        {personaBannerInfo && (
          <motion.div
            key={personaBannerInfo.id}
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 1.02 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center pointer-events-none px-4 text-center select-none"
          >
            <span className="text-2xl sm:text-3xl font-black uppercase tracking-[0.14em] text-amber-200 drop-shadow-[0_3px_12px_rgba(0,0,0,0.95)]">
              PERSONA RIDE!
            </span>
            <span className="mt-1 text-xs sm:text-sm font-bold text-slate-100 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
              {personaBannerInfo.playerName} · แถวหน้า +10,000 &amp; จั่ว 1 ใบ
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 12.5 Valstrax Divine Skill Non-Blocking Text Banner */}
      <AnimatePresence>
        {divineBannerInfo && (
          <motion.div
            key={divineBannerInfo.id}
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 1.02 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-24 sm:top-28 z-50 flex flex-col items-center justify-center pointer-events-none px-4 text-center select-none"
          >
            <div className="px-5 sm:px-8 py-2.5 sm:py-3 rounded-2xl border-2 border-amber-400/85 bg-gradient-to-r from-slate-950/98 via-rose-950/98 to-slate-950/98 shadow-[0_0_32px_rgba(245,158,11,0.45)]">
              <div className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-amber-300">
                ✦ DIVINE SKILL ACTIVATED ✦
              </div>
              <div className="text-sm sm:text-lg font-black text-white leading-tight mt-0.5">
                {divineBannerInfo.cardName}
              </div>
              <div className="text-[10px] sm:text-xs font-bold text-rose-200 mt-0.5">
                {divineBannerInfo.playerName} · ไรด์ [Stand] ทันที
                {divineBannerInfo.withPersona ? ' · PERSONA RIDE! (+10,000 & จั่ว 1)' : ''}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 12.8 Multiplayer Waiting Overlays (Mulligan wait / Opponent decision / Reconnecting) */}
      {isMultiplayer &&
        roomState.status === 'MULLIGAN' &&
        Boolean(roomState.mulliganDone[myPlayerId]) && (
          <div className="fixed inset-0 z-45 bg-slate-950/75 flex items-center justify-center p-4">
            <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-amber-400/50 p-5 text-center shadow-2xl space-y-2.5">
              <div className="w-8 h-8 mx-auto rounded-full border-2 border-amber-400/80 flex items-center justify-center text-amber-300 text-xs font-black">⏳</div>
              <h3 className="text-sm font-black text-white">
                กำลังรอ {opponent?.name || 'คู่ต่อสู้'} เปลี่ยนไพ่บนมือ...
              </h3>
              <p className="text-xs text-slate-300">
                คุณยืนยัน Mulligan เรียบร้อยแล้ว เกมจะเริ่มทันทีเมื่อทั้งสองฝ่ายพร้อม
              </p>
            </div>
          </div>
        )}

      {isMultiplayer &&
        (() => {
          const oppDisconnected = Boolean(
            opponentId &&
              roomState.disconnectedPlayerIds?.includes(opponentId) &&
              roomState.status !== 'FINISHED'
          );
          let waitText: string | null = null;
          if (isReconnecting) {
            waitText = 'กำลังเชื่อมต่อห้องออนไลน์ใหม่...';
          } else if (oppDisconnected) {
            waitText = `${opponent?.name || 'คู่ต่อสู้'} ขาดการเชื่อมต่อชั่วคราว — กำลังรอเชื่อมต่อกลับ...`;
          } else if (roomState.status === 'PLAYING' && !pendingReveal) {
            if (currentAttack?.step === 'GUARD_STEP' && isMyTurn) {
              waitText = `กำลังรอ ${opponent?.name || 'คู่ต่อสู้'} เลือกการ์ดป้องกัน (Guard / Pass)...`;
            } else if (roomState.activeTrigger && roomState.activeTrigger.recipientPlayerId !== myPlayerId) {
              waitText = `กำลังรอ ${opponent?.name || 'คู่ต่อสู้'} เลือกเป้าหมายทริกเกอร์...`;
            } else if (roomState.pendingCostPrompt && roomState.pendingCostPrompt.playerId !== myPlayerId) {
              waitText = `กำลังรอ ${opponent?.name || 'คู่ต่อสู้'} เลือกจ่าย COST...`;
            } else if (!isMyTurn && (roomState.pendingSimultaneousSkills || []).some((s) => s.playerId === opponentId)) {
              waitText = `กำลังรอ ${opponent?.name || 'คู่ต่อสู้'} เลือกลำดับสกิล...`;
            }
          }
          if (!waitText) return null;
          return (
            <div className="fixed top-14 left-1/2 -translate-x-1/2 z-40 pointer-events-none px-4 max-w-md w-full flex justify-center">
              <div
                className={`px-4 py-1.5 rounded-lg border text-[11px] sm:text-xs font-bold shadow-lg flex items-center gap-2 ${
                  isReconnecting || oppDisconnected
                    ? 'bg-amber-950/95 border-amber-400/70 text-amber-100'
                    : 'bg-slate-900/95 border-sky-400/50 text-sky-100'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                <span className="truncate">{waitText}</span>
              </div>
            </div>
          );
        })()}

      {/* 13. Game Over Modal (Victory / Defeat with AI compliments & Bot banter) */}
      {roomState.status === 'FINISHED' && (
        <GameOverModal
          isWinner={roomState.winnerPlayerId === myPlayerId}
          winnerName={roomState.winnerPlayerId ? (roomState.players[roomState.winnerPlayerId]?.name || 'คู่ต่อสู้') : 'คู่ต่อสู้'}
          winReason={roomState.winReason}
          isSoloBot={!!isSoloBotMatch}
          isMultiplayer={isMultiplayer}
          rematchRequestedByMe={Boolean(roomState.rematchRequestedBy?.includes(myPlayerId))}
          rematchRequestedByOpponent={Boolean(opponentId && roomState.rematchRequestedBy?.includes(opponentId))}
          opponentLeftRoom={Boolean(isMultiplayer && opponentId && roomState.disconnectedPlayerIds?.includes(opponentId))}
          myDamage={me.damage.length}
          opponentDamage={opponent?.damage.length || 0}
          onRematch={() => {
            if (onRematch) onRematch();
            else onLeaveMatch();
          }}
          onBackToHome={onLeaveMatch}
        />
      )}
      {/* 14. In-app Leave Match Confirmation Modal */}
      {leaveConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-rose-500/50 rounded-2xl p-5 shadow-2xl">
            <h3 className="text-base font-black text-white mb-1.5">ออกจากแมตช์นี้หรือไม่?</h3>
            <p className="text-xs text-slate-300 mb-4">
              หากออกตอนนี้ เกมการต่อสู้ปัจจุบันจะสิ้นสุดลงและกลับไปยังหน้าหลัก
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setLeaveConfirmOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
              >
                เล่นต่อ
              </button>
              <button
                type="button"
                onClick={() => {
                  setLeaveConfirmOpen(false);
                  onLeaveMatch();
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-black text-white"
              >
                ออกจากแมตช์
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 14.5 Large Guard Card Showcase Overlay (Sequential multi-card reveal with smooth fade-out, pure card art) */}
      {guardShowcase && (
        <div
          onClick={clearGuardShowcaseQueue}
          className="fixed inset-0 z-[76] flex items-center justify-center p-4 bg-slate-950/75 cursor-pointer"
        >
          <div
            key={guardShowcase.id}
            className={`w-full max-w-sm bg-gradient-to-b from-slate-800/95 via-slate-900/95 to-slate-950/95 border border-slate-500/40 rounded-3xl px-6 py-6 sm:px-8 sm:py-7 shadow-[0_24px_64px_rgba(0,0,0,0.85)] flex flex-col items-center text-center gap-3 transition-[opacity,transform] duration-300 ease-out ${
              guardShowcase.stage === 'FADING'
                ? 'opacity-0 scale-95'
                : 'opacity-100 scale-100'
            }`}
          >
            <div className="text-sm sm:text-base font-bold text-slate-200 tracking-wide">
              {guardShowcase.playerName} · {guardShowcase.sideLabel}
              {guardShowcase.totalInBatch > 1 ? ` · ใบที่ ${guardShowcase.stepIndex}/${guardShowcase.totalInBatch}` : ''}
            </div>
            <div className="text-3xl sm:text-4xl font-black italic tracking-wider text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
              GUARD!
            </div>

            <div className="my-1.5 w-44 sm:w-52 aspect-[2/3] rounded-xl overflow-hidden shadow-[0_12px_36px_rgba(0,0,0,0.85)] border border-white/15 bg-slate-950 shrink-0">
              {resolveCardImageUrl(guardShowcase.card.image) ? (
                <img
                  src={resolveCardImageUrl(guardShowcase.card.image)!}
                  alt={guardShowcase.card.name}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="sync"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-slate-900 text-slate-200 font-black text-sm">
                  {guardShowcase.card.name}
                </div>
              )}
            </div>

            <div className="space-y-1">
              <div className="text-base sm:text-lg font-extrabold text-white leading-snug">
                {guardShowcase.card.name}
              </div>
              <div className={`text-base sm:text-lg font-black ${guardShowcase.isPerfectGuard ? 'text-emerald-300' : 'text-cyan-300'}`}>
                {guardShowcase.isPerfectGuard
                  ? 'พิทักษ์ (Perfect Guard)'
                  : `Shield +${guardShowcase.shieldAmount.toLocaleString()}`}
              </div>
            </div>

            <div className="mt-1 text-base sm:text-lg font-bold text-slate-100 tabular-nums flex items-center justify-center gap-2.5">
              <span>โจมตี {guardShowcase.attackPower.toLocaleString()}</span>
              <span className="text-amber-400 font-black">VS</span>
              <span>
                {guardShowcase.isPerfectGuard
                  ? 'พิทักษ์'
                  : `ป้องกัน ${guardShowcase.defensePowerAfterCard.toLocaleString()}`}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 15. 60fps GPU-Accelerated Card Flight Overlay (Direct fixed elements without full-screen wrapper flicker) */}
      {flightItems.map((item) => (
        <FlightCard
          key={item.id}
          item={item}
          cardBackUrl={cardBackUrl}
          cardBackFailed={cardBackFailed}
        />
      ))}
    </div>
  );
};
