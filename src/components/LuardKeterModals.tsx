import React, { useEffect, useRef, useState } from 'react';
import {
  Card,
  CostStep,
  GameAction,
  PendingFieldRcCall,
  ResolvedCostSelection,
  RoomState,
  UnitZone,
} from '../types/game';
import { CardView } from './CardView';
import {
  TwoStepCostView,
  TwoStepProgressBar,
  useTwoStepCost,
} from './TwoStepCostShell';
import {
  canPayCbWithDiscount,
  countRitualGrade1InDrop,
  getCardSingleClan,
  getCbDiscountForSource,
  getEffectiveDropGrade,
  getTolpazEligibleRideDeckCards,
  hasRitualAbility,
  isLuardName,
} from '../utils/gameLogic';
import {
  Check,
  Crown,
  Feather,
  Flame,
  Layers,
  MapPin,
  Shield,
  Sparkles,
  Swords,
  Trash2,
  Zap,
} from 'lucide-react';

interface LuardKeterModalsProps {
  roomState: RoomState;
  myPlayerId: string;
  onAction: (action: GameAction) => void;
  onPickRcOnField?: (req: PendingFieldRcCall) => void;
}

const ALL_RC_ZONES: { zone: UnitZone; label: string }[] = [
  { zone: 'RC_FRONT_LEFT', label: 'หน้าซ้าย (FL)' },
  { zone: 'RC_FRONT_RIGHT', label: 'หน้าขวา (FR)' },
  { zone: 'RC_BACK_LEFT', label: 'หลังซ้าย (BL)' },
  { zone: 'RC_BACK_CENTER', label: 'หลังกลาง (BC)' },
  { zone: 'RC_BACK_RIGHT', label: 'หลังขวา (BR)' },
];

export const LuardKeterModals: React.FC<LuardKeterModalsProps> = ({
  roomState,
  myPlayerId,
  onAction,
  onPickRcOnField,
}) => {
  const me = roomState.players[myPlayerId];

  const pDierin = roomState.pendingDierinDrop?.playerId === myPlayerId ? roomState.pendingDierinDrop : null;
  const pThesfalt = roomState.pendingThesfaltLook?.playerId === myPlayerId ? roomState.pendingThesfaltLook : null;
  const pWisdom = roomState.pendingPrimordialWisdom?.playerId === myPlayerId ? roomState.pendingPrimordialWisdom : null;
  const pPainkiller = roomState.pendingPainkillerBoost?.playerId === myPlayerId ? roomState.pendingPainkillerBoost : null;
  const pTolpaz = roomState.pendingTolpazResolve?.playerId === myPlayerId ? roomState.pendingTolpazResolve : null;
  const pMapleDrop = roomState.pendingMapleDropCall?.playerId === myPlayerId ? roomState.pendingMapleDropCall : null;
  const pMapleAtk = roomState.pendingMapleAttack?.playerId === myPlayerId ? roomState.pendingMapleAttack : null;
  const pParilis = roomState.pendingParilisGuard?.playerId === myPlayerId ? roomState.pendingParilisGuard : null;
  const pCalibre = roomState.pendingCalibreLook?.playerId === myPlayerId ? roomState.pendingCalibreLook : null;
  const pBladeFeather = roomState.pendingBladeFeatherBoost?.playerId === myPlayerId ? roomState.pendingBladeFeatherBoost : null;
  const pLuardG2Rode = roomState.pendingLuardG2Rode?.playerId === myPlayerId ? roomState.pendingLuardG2Rode : null;
  const pLuardG2Drop = roomState.pendingLuardG2DropCall?.playerId === myPlayerId ? roomState.pendingLuardG2DropCall : null;
  const pFreeStride = roomState.pendingLuardFreeStride?.playerId === myPlayerId ? roomState.pendingLuardFreeStride : null;
  const pOnStride = roomState.pendingLuardOnStride?.playerId === myPlayerId ? roomState.pendingLuardOnStride : null;
  const pDragdriver = roomState.pendingDragdriverAttack?.playerId === myPlayerId ? roomState.pendingDragdriverAttack : null;
  const pDragstrider = roomState.pendingDragstriderAttack?.playerId === myPlayerId ? roomState.pendingDragstriderAttack : null;
  const pLuminosity = roomState.pendingLuminosityRetire?.playerId === myPlayerId ? roomState.pendingLuminosityRetire : null;
  const pSemias = roomState.pendingSemiasPlace?.playerId === myPlayerId ? roomState.pendingSemiasPlace : null;
  const pOwlAct = roomState.pendingAbyssalOwlAct?.playerId === myPlayerId ? roomState.pendingAbyssalOwlAct : null;
  const pOwlEot = roomState.pendingAbyssalOwlEot?.playerId === myPlayerId ? roomState.pendingAbyssalOwlEot : null;
  const pMorfessa = roomState.pendingMorfessaAttack?.playerId === myPlayerId ? roomState.pendingMorfessaAttack : null;
  const pCrestEot = roomState.pendingLuardCrestEot?.playerId === myPlayerId ? roomState.pendingLuardCrestEot : null;

  const activePromptKey = pDierin
    ? `DIERIN_${pDierin.singleClan}`
    : pThesfalt
      ? 'THESFALT'
      : pWisdom
        ? 'WISDOM'
        : pPainkiller
          ? `PAINKILLER_${pPainkiller.boosterZone}`
          : pTolpaz
            ? `TOLPAZ_${pTolpaz.mode}`
            : pMapleDrop
              ? `MAPLE_DROP_${pMapleDrop.dropIndex}`
              : pMapleAtk
                ? `MAPLE_ATK_${pMapleAtk.attackerZone}`
                : pParilis
                  ? `PARILIS_${pParilis.parilisZone}`
                  : pCalibre
                    ? 'CALIBRE'
                    : pBladeFeather
                      ? `BLADE_${pBladeFeather.boosterZone}`
                      : pLuardG2Rode
                        ? 'LUARD_G2_RODE'
                        : pLuardG2Drop
                          ? `LUARD_G2_DROP_${pLuardG2Drop.dropIndex}`
                          : pFreeStride
                            ? 'FREE_STRIDE'
                            : pOnStride
                              ? 'ON_STRIDE'
                              : pDragdriver
                                ? 'DRAGDRIVER'
                                : pDragstrider
                                  ? 'DRAGSTRIDER'
                                  : pLuminosity
                                    ? `LUMINOSITY_${pLuminosity.cardName}`
                                    : pSemias
                                      ? 'SEMIAS'
                                      : pOwlAct
                                        ? `OWL_ACT_${pOwlAct.handIndex}`
                                        : pOwlEot
                                          ? 'OWL_EOT'
                                          : pMorfessa
                                            ? `MORFESSA_${pMorfessa.attackerZone}`
                                            : pCrestEot
                                              ? 'CREST_EOT'
                                              : null;

  const heartCbCost = me ? Math.max(0, 1 - getCbDiscountForSource(me, 'HEART')) : 1;
  const vgCbCost = me ? Math.max(0, 1 - getCbDiscountForSource(me, 'VANGUARD')) : 1;
  const otherCbCost = me ? Math.max(0, 1 - getCbDiscountForSource(me, 'OTHER')) : 1;

  const activePromptHasCost = Boolean(
    me &&
      (pDierin ||
        pThesfalt ||
        pPainkiller ||
        pCalibre ||
        pLuardG2Rode ||
        (pOnStride && heartCbCost > 0) ||
        (pDragdriver && vgCbCost > 0) ||
        (pMorfessa && otherCbCost > 0))
  );

  const { step: modalStep, goToSkill, backToCost } = useTwoStepCost(
    Boolean(activePromptKey),
    activePromptHasCost,
    activePromptKey
  );

  const [inlineCost, setInlineCost] = useState<ResolvedCostSelection>({});
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [selectedIdx2, setSelectedIdx2] = useState<number | null>(null);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [selectedRcZone, setSelectedRcZone] = useState<UnitZone>('RC_FRONT_LEFT');
  const [selectedRcMap, setSelectedRcMap] = useState<Record<number, UnitZone>>({});
  const [selectedRcZones, setSelectedRcZones] = useState<UnitZone[]>([]);
  const [retireRcZone, setRetireRcZone] = useState<UnitZone | null>(null);
  const [retireRcZones, setRetireRcZones] = useState<UnitZone[]>([]);
  const [pickedRcZone, setPickedRcZone] = useState<UnitZone | null>(null);
  const [pickedRetireRcZone, setPickedRetireRcZone] = useState<UnitZone | null>(null);
  const [pickedRetireRcZones, setPickedRetireRcZones] = useState<UnitZone[]>([]);
  const [tolpazKeys, setTolpazKeys] = useState<string[]>([]);
  const [owlSource, setOwlSource] = useState<'DECK' | 'DROP'>('DECK');
  const [ccIndex, setCcIndex] = useState<number | undefined>(undefined);
  const [flipGIdx, setFlipGIdx] = useState<number | null>(null);
  const autoOpenedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!me || !activePromptKey) return;
    setInlineCost({});
    setSelectedIdx(null);
    setSelectedIdx2(null);
    setSelectedIndices([]);
    setSelectedRcMap({});
    setSelectedRcZones([]);
    setRetireRcZone(null);
    setRetireRcZones([]);
    setPickedRcZone(null);
    setPickedRetireRcZone(null);
    setPickedRetireRcZones([]);
    setTolpazKeys([]);
    setCcIndex(undefined);
    setFlipGIdx(null);
    autoOpenedKeyRef.current = null;

    const emptyRcs = ALL_RC_ZONES.map((r) => r.zone).filter(
      (z) => !me.rearguards[z as keyof typeof me.rearguards]
    );
    const firstEmpty = emptyRcs[0] || 'RC_FRONT_LEFT';
    setSelectedRcZone(firstEmpty);

    const vgGrade = me.vanguard?.card.grade ?? 0;

    if (pDierin) {
      const dropMatch = me.drop.findIndex((c) => getCardSingleClan(c) === pDierin.singleClan);
      setSelectedIdx(dropMatch !== -1 ? dropMatch : null);
      setSelectedIdx2(me.hand.length > 0 ? 0 : null);
    } else if (pThesfalt) {
      const top5 = me.deck.slice(0, 5);
      const valid = top5.findIndex((c) => c.grade <= vgGrade && (c.cardType === 'NORMAL_ORDER' || (!c.cardType.includes('ORDER') && c.cardType !== 'CREST' && c.cardType !== 'G_UNIT')));
      setSelectedIdx(valid !== -1 ? valid : null);
    } else if (pTolpaz) {
      const eligible = getTolpazEligibleRideDeckCards(me);
      setTolpazKeys(eligible.slice(0, 2).map((e) => `${e.source}:${e.index}`));
      if (pTolpaz.mode === 'RC') {
        const top5 = me.deck.slice(0, 5);
        const valid = top5.findIndex((c) => !c.cardType.includes('ORDER') && c.cardType !== 'CREST' && c.cardType !== 'G_UNIT' && c.grade <= vgGrade);
        setSelectedIdx(valid !== -1 ? valid : null);
      }
    } else if (pMapleAtk) {
      const firstSoul = me.soul.length > 0 ? [0] : [];
      setSelectedIndices(firstSoul);
    } else if (pCalibre) {
      const top3 = me.deck.slice(0, 3);
      setSelectedIdx(top3.length > 0 ? 0 : null);
    } else if (pBladeFeather) {
      setSelectedRcZone('VC');
    } else if (pLuardG2Drop) {
      setSelectedIdx(me.hand.length > 0 ? 0 : null);
    } else if (pFreeStride) {
      const normalDrop = me.drop
        .map((c, idx) => ({ c, idx }))
        .filter((x) => x.c.cardType === 'NORMAL_UNIT')
        .slice(0, 2)
        .map((x) => x.idx);
      setSelectedIndices(normalDrop);
    } else if (pOnStride) {
      const occupied = ALL_RC_ZONES.map((r) => r.zone).filter(
        (z) => !!me.rearguards[z as keyof typeof me.rearguards]
      );
      setRetireRcZone(occupied[0] || null);
      const g1Idxs = me.deck
        .map((c, idx) => ({ c, idx }))
        .filter((x) => !x.c.cardType.includes('ORDER') && x.c.cardType !== 'CREST' && x.c.cardType !== 'G_UNIT' && x.c.grade <= 1)
        .slice(0, 2)
        .map((x) => x.idx);
      setSelectedIndices(g1Idxs);
      const zoneDefaults: UnitZone[] = [
        emptyRcs[0] || occupied[0] || 'RC_BACK_LEFT',
        emptyRcs[1] || emptyRcs[0] || occupied[1] || 'RC_BACK_RIGHT',
      ];
      setSelectedRcZones(zoneDefaults);
    } else if (pDragdriver) {
      const fdG = (me.gZone || []).findIndex((g) => !g.isFaceUp);
      setFlipGIdx(fdG !== -1 ? fdG : null);
      const ritIdx = me.deck.findIndex((c) => hasRitualAbility(c) && !c.cardType.includes('ORDER') && c.cardType !== 'G_UNIT');
      setSelectedIdx(ritIdx !== -1 ? ritIdx : null);
    } else if (pDragstrider) {
      const occupied = ALL_RC_ZONES.map((r) => r.zone).filter(
        (z) => !!me.rearguards[z as keyof typeof me.rearguards]
      );
      setRetireRcZones(occupied.slice(0, 2));
      const luardG3Hand = me.hand.findIndex((c) => c.grade === 3 && isLuardName(c));
      setSelectedIdx(luardG3Hand !== -1 ? luardG3Hand : null);
    } else if (pSemias) {
      const top2 = me.deck.slice(0, 2);
      const valid = top2.findIndex((c) => !c.cardType.includes('ORDER') && c.cardType !== 'CREST' && c.cardType !== 'G_UNIT' && c.grade <= vgGrade);
      setSelectedIdx(valid !== -1 ? valid : null);
    } else if (pOwlAct) {
      const dropHas = me.drop.some((c) => c.grade === 3 && isLuardName(c));
      const deckIdx = me.deck.findIndex((c) => c.grade === 3 && isLuardName(c));
      const dropIdx = me.drop.findIndex((c) => c.grade === 3 && isLuardName(c));
      if (dropHas && dropIdx !== -1) {
        setOwlSource('DROP');
        setSelectedIdx(dropIdx);
      } else {
        setOwlSource('DECK');
        setSelectedIdx(deckIdx !== -1 ? deckIdx : null);
      }
    } else if (pOwlEot) {
      const owls = me.drop
        .map((c, idx) => ({ c, idx }))
        .filter((x) => x.c.id.startsWith('keter-abyssal-owl') || x.c.name === 'อบิซัล•โอล')
        .slice(0, 2)
        .map((x) => x.idx);
      setSelectedIndices(owls);
      const fdDmg = me.damage.findIndex((d) => !d.isFaceUp);
      setCcIndex(fdDmg !== -1 ? fdDmg : undefined);
    } else if (pMorfessa) {
      const ritIdx = me.deck.findIndex(
        (c) => hasRitualAbility(c) && c.name !== 'แดรกวิซาร์ด, โมลเฟสซ่า' && !c.cardType.includes('ORDER') && c.cardType !== 'G_UNIT'
      );
      setSelectedIdx(ritIdx !== -1 ? ritIdx : null);
    } else if (pCrestEot) {
      const trigDropIdx = me.drop.findIndex((c) => c.triggerType === 'CRITICAL');
      setSelectedIdx(trigDropIdx !== -1 ? trigDropIdx : null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePromptKey, myPlayerId]);


  const openDragstriderRetireFlow = (chosen: UnitZone[]) => {
    if (!me || !onPickRcOnField || chosen.length >= 2) return;
    onPickRcOnField({
      title: `แดรกสไตรเดอร์, ลูอาร์ด — เลือกรีไทร์บนสนาม (${chosen.length + 1}/2)`,
      subtitle: `แตะเลือกเรียร์การ์ด (RC) บนสนามที่ต้องการรีไทร์ใบที่ ${chosen.length + 1} จาก 2 ใบ`,
      selectedCard: me.vanguard?.card || null,
      requireOccupied: true,
      excludedZones: chosen,
      highlightVariant: 'RETIRE',
      onSelectZone: (zone) => {
        const next = [...chosen, zone];
        setPickedRetireRcZones(next);
        if (next.length < 2) {
          openDragstriderRetireFlow(next);
        }
      },
      onCancel: () => {},
    });
  };

  useEffect(() => {
    if (!me || !activePromptKey || !onPickRcOnField) return;
    if (activePromptHasCost && modalStep !== 'SKILL') return;
    const key = `${activePromptKey}:${modalStep}`;
    if (autoOpenedKeyRef.current === key) return;

    if (pBladeFeather) {
      if (pickedRcZone) return;
      const boosterCard = me.rearguards[pBladeFeather.boosterZone as keyof typeof me.rearguards]?.card || null;
      autoOpenedKeyRef.current = key;
      onPickRcOnField({
        title: 'เบลดฟีทเธอร์•ดราก้อน — เลือกยูนิตบนสนาม (+2,000 Power)',
        subtitle: 'แตะเลือกช่อง (VC) หรือ (RC) ของคุณบนสนามเพื่อรับ [Power]+2,000 จนจบเทิร์น',
        selectedCard: boosterCard,
        allowVc: true,
        requireOccupied: true,
        excludedZones: [pBladeFeather.boosterZone],
        highlightVariant: 'BUFF',
        onSelectZone: (z) => {
          setPickedRcZone(z);
          setSelectedRcZone(z);
        },
        onCancel: () => {},
      });
    } else if (pDragstrider) {
      if (pickedRetireRcZones.length > 0) return;
      const occCount = ALL_RC_ZONES.filter((r) => !!me.rearguards[r.zone as keyof typeof me.rearguards]).length;
      const hasLuardG3 = me.hand.some((c) => c.grade === 3 && isLuardName(c));
      if (occCount < 2 || !hasLuardG3) return;
      autoOpenedKeyRef.current = key;
      openDragstriderRetireFlow([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activePromptKey,
    modalStep,
    activePromptHasCost,
    Boolean(onPickRcOnField),
    pickedRcZone,
    pickedRetireRcZones.length,
  ]);

  if (!me || !activePromptKey) return null;

  const vgGrade = me.vanguard?.card.grade ?? 0;

  const getRcLabel = (zone: UnitZone | null): string => {
    if (!zone) return 'ยังไม่ได้เลือกช่องบนสนาม';
    if (zone === 'VC') return 'แวนการ์ด (VC)';
    return ALL_RC_ZONES.find((r) => r.zone === zone)?.label || zone;
  };

  const renderPickedRcBanner = (
    promptTitle: string,
    promptSubtitle: string,
    cardPreview?: Card | null,
    opts?: {
      zoneValue?: UnitZone | null;
      onSelectZone?: (z: UnitZone) => void;
      allowVc?: boolean;
      requireOccupied?: boolean;
      excludedZones?: UnitZone[];
      highlightVariant?: 'CALL' | 'RETIRE' | 'MARKER' | 'BUFF' | 'STAND';
      zoneTitle?: string;
    }
  ) => {
    if (!onPickRcOnField) return null;
    const currentZone = opts?.zoneValue !== undefined ? opts.zoneValue : pickedRcZone;
    const occ =
      currentZone === 'VC'
        ? me.vanguard
        : currentZone
          ? me.rearguards[currentZone as keyof typeof me.rearguards]
          : null;
    return (
      <div className="p-2.5 rounded-2xl bg-slate-950/80 border border-cyan-500/35 flex items-center justify-between gap-2.5">
        <div className="min-w-0 text-xs">
          <div className="font-black flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className={currentZone ? 'text-emerald-300' : 'text-amber-300'}>
              {opts?.zoneTitle || 'ช่อง RC ที่เลือก'}: {getRcLabel(currentZone)}
            </span>
          </div>
          <div className="text-[10px] text-slate-400 truncate mt-0.5">
            {currentZone
              ? occ
                ? opts?.highlightVariant === 'RETIRE'
                  ? `เป้าหมายรีไทร์: ${occ.card.name}`
                  : opts?.highlightVariant === 'BUFF'
                    ? `ยูนิตที่เลือก: ${occ.card.name}`
                    : `จะคอลทับ ${occ.card.name}`
                : 'ช่องว่างบนสนาม (พร้อมคอลลงทันที)'
              : 'กรุณาแตะเลือกช่องบนสนามก่อน'}
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            onPickRcOnField({
              title: promptTitle,
              subtitle: promptSubtitle,
              selectedCard: cardPreview ?? undefined,
              allowVc: opts?.allowVc,
              requireOccupied: opts?.requireOccupied,
              excludedZones: opts?.excludedZones,
              highlightVariant: opts?.highlightVariant || 'CALL',
              onSelectZone: (zone) => {
                if (opts?.onSelectZone) opts.onSelectZone(zone);
                else setPickedRcZone(zone);
              },
              onCancel: () => {},
            })
          }
          className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/70 text-[11px] font-black text-cyan-200 flex items-center gap-1 shrink-0 cursor-pointer"
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>{currentZone ? 'เปลี่ยนช่อง' : 'จิ้มเลือกช่องบนสนาม'}</span>
        </button>
      </div>
    );
  };

  const renderFallbackRcPicker = (
    currentZone: UnitZone,
    onSelect: (z: UnitZone) => void,
    title: string = 'เลือกช่อง RC ปลายทาง:'
  ) => {
    if (onPickRcOnField) return null;
    return (
      <div className="space-y-1.5 border-t border-white/10 pt-2">
        <span className="text-xs font-bold text-emerald-300 block">{title}</span>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {ALL_RC_ZONES.map((opt) => {
            const occ = me.rearguards[opt.zone as keyof typeof me.rearguards];
            const active = currentZone === opt.zone;
            return (
              <button
                key={opt.zone}
                type="button"
                onClick={() => onSelect(opt.zone)}
                className={`p-2 rounded-xl border text-left text-xs cursor-pointer transition-all flex items-center gap-2 ${
                  active
                    ? 'bg-emerald-500/20 border-emerald-400 text-white font-bold'
                    : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                {occ && (
                  <div className="shrink-0">
                    <CardView card={occ.card} unit={occ} size="xs" selectionCardView />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{opt.label}</div>
                  <div className="text-[10px] text-slate-300 truncate">
                    {occ ? `ทับ ${occ.card.name}` : 'ว่าง'}
                  </div>
                  {occ && (
                    <div className="text-[9px] text-slate-400">
                      G{occ.card.grade} · S+{(occ.card.shield || 0).toLocaleString()}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  // Wrapper card layout helper
  const renderShell = (
    badge: string,
    title: string,
    accentBorder: string,
    icon: React.ReactNode,
    body: React.ReactNode,
    costSteps?: CostStep[]
  ) => (
    <div className="fixed inset-0 z-50 bg-slate-950/92 flex items-center justify-center p-3 sm:p-4">
      <div
        className={`w-full max-w-2xl bg-slate-900 border-2 ${accentBorder} rounded-2xl p-4 sm:p-5 shadow-2xl flex flex-col gap-3 max-h-[92vh] overflow-y-auto`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center shrink-0">
              {icon}
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-300 block">
                {badge}
              </span>
              <h3 className="text-sm sm:text-base font-black leading-tight rainbow-card-name truncate">
                {title}
              </h3>
            </div>
          </div>
        </div>

        {activePromptHasCost && costSteps && (
          <TwoStepProgressBar
            step={modalStep}
            hasCost={activePromptHasCost}
            onBackToCost={backToCost}
          />
        )}

        {body}
      </div>
    </div>
  );

  // 1. Dierin Drop Recovery
  if (pDierin) {
    const eligibleDrop = me.drop
      .map((card, idx) => ({ card, idx }))
      .filter((x) => getCardSingleClan(x.card) === pDierin.singleClan);
    const steps: CostStep[] = [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }];
    const canAfford = me.soul.length >= 1 && me.hand.length >= 1 && eligibleDrop.length > 0;
    const cancelDierin = () => onAction({ type: 'KETER_DIERIN_CONFIRM', confirm: false });

    return renderShell(
      'Keter Sanctuary · [AUTO] Rear-guard',
      'อัศวินแห่งการตัดแยก เดียลิน',
      'border-sky-400/70',
      <Sparkles className="w-5 h-5 text-sky-300" />,
      modalStep === 'COST' ? (
        <TwoStepCostView
          player={me}
          steps={steps}
          value={inlineCost}
          onChange={setInlineCost}
          canAfford={canAfford}
          insufficientMessage="Soul, มือ หรือการ์ดแคลนเดียวกันใน Drop ไม่เพียงพอ"
          skillPreview={
            <span>
              เมื่อลงสนามบน (R) จ่าย <strong>[SB(1), ทิ้งการ์ด 1 ใบ]</strong> ➔ นำการ์ดแคลนเดียวกับ VG (
              <span className="text-sky-300 font-bold">{pDierin.singleClan}</span>) จาก Drop 1 ใบขึ้นมือ
            </span>
          }
          onCancel={cancelDierin}
          onProceedToSkill={goToSkill}
        />
      ) : (
        <div className="flex flex-col gap-3">
          <div>
            <span className="text-xs font-bold text-rose-300 block mb-1.5">
              1) เลือกการ์ดบนมือ 1 ใบที่จะทิ้ง (Discard):
            </span>
            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-2 rounded-xl bg-slate-950/70 border border-slate-800">
              {me.hand.map((card, idx) => (
                <div
                  key={`dierin-hand-${card.id}-${idx}`}
                  onClick={() => setSelectedIdx2(idx)}
                  className={`cursor-pointer rounded-lg p-1 transition-all flex flex-col items-center gap-0.5 ${
                    selectedIdx2 === idx
                      ? 'ring-2 ring-rose-400 bg-rose-500/15 scale-105'
                      : 'hover:bg-slate-800/70'
                  }`}
                >
                  <CardView card={card} size="xs" selectionCardView />
                  <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate">{card.name}</span>
                  <span className="text-[8px] text-slate-400">G{card.grade} · S+{(card.shield || 0).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <span className="text-xs font-bold text-cyan-300 block mb-1.5">
              2) เลือกการ์ดแคลน {pDierin.singleClan} จาก Drop 1 ใบขึ้นมือ:
            </span>
            <div className="flex flex-wrap gap-2 max-h-44 overflow-y-auto p-2 rounded-xl bg-slate-950/70 border border-slate-800">
              {eligibleDrop.map(({ card, idx }) => (
                <div
                  key={`dierin-drop-${card.id}-${idx}`}
                  onClick={() => setSelectedIdx(idx)}
                  className={`cursor-pointer rounded-lg p-1 transition-all flex flex-col items-center gap-0.5 ${
                    selectedIdx === idx
                      ? 'ring-2 ring-amber-400 bg-amber-500/15 scale-105'
                      : 'hover:bg-slate-800/70'
                  }`}
                >
                  <CardView card={card} size="xs" selectionCardView />
                  <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate">{card.name}</span>
                  <span className="text-[8px] text-slate-400">G{card.grade} · S+{(card.shield || 0).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={cancelDierin}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              disabled={selectedIdx === null || selectedIdx2 === null}
              onClick={() =>
                onAction({
                  type: 'KETER_DIERIN_CONFIRM',
                  confirm: true,
                  discardHandIndex: selectedIdx2!,
                  dropIndex: selectedIdx!,
                  paidCost: inlineCost,
                })
              }
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 text-slate-950 text-xs font-black disabled:opacity-40 cursor-pointer"
            >
              ยืนยันนำขึ้นมือ
            </button>
          </div>
        </div>
      ),
      steps
    );
  }

  // 2. Thesfalt Top 5 Look
  if (pThesfalt) {
    const steps: CostStep[] = [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }];
    const top5 = me.deck.slice(0, 5);
    const cancelThesfalt = () => onAction({ type: 'KETER_THESFALT_CONFIRM', confirm: false });

    const pickedCard = selectedIdx !== null ? top5[selectedIdx] : null;
    const pickedIsCall =
      pickedCard && !pickedCard.cardType.includes('ORDER') && pickedCard.cardType !== 'CREST' && pickedCard.cardType !== 'G_UNIT';

    return renderShell(
      'Keter Sanctuary · [AUTO] Rear-guard',
      'อัศวินผู้นำทัพ เทสฟอลต์',
      'border-amber-400/70',
      <Crown className="w-5 h-5 text-amber-300" />,
      modalStep === 'COST' ? (
        <TwoStepCostView
          player={me}
          steps={steps}
          value={inlineCost}
          onChange={setInlineCost}
          canAfford={me.soul.length >= 1}
          skillPreview={
            <span>
              เมื่อลงสนาม (ไม่ได้มาจากสกิลยูนิต) และเคยเล่น Normal Order เทิร์นนี้ จ่าย <strong>[SB(1)]</strong> ➔ ดู 5 ใบบนสุด เลือกการ์ดเกรด ≤ {vgGrade} 1 ใบ (ยูนิตคอลลง RC / Normal Order ขึ้นมือ) แล้วสับกอง
            </span>
          }
          onCancel={cancelThesfalt}
          onProceedToSkill={goToSkill}
        />
      ) : (
        <div className="flex flex-col gap-3">
          <span className="text-xs font-bold text-amber-200">
            5 ใบบนสุดจากกอง (เลือกได้ 1 ใบที่เกรด ≤ {vgGrade} หรือกดไม่เลือก):
          </span>
          <div className="flex flex-wrap gap-2 p-2.5 rounded-xl bg-slate-950/75 border border-slate-800">
            {top5.map((card, idx) => {
              const eligible =
                card.grade <= vgGrade &&
                (card.cardType === 'NORMAL_ORDER' ||
                  (!card.cardType.includes('ORDER') && card.cardType !== 'CREST' && card.cardType !== 'G_UNIT'));
              const active = selectedIdx === idx;
              return (
                <button
                  key={`thes-top-${card.id}-${idx}`}
                  type="button"
                  disabled={!eligible}
                  onClick={() => setSelectedIdx(active ? null : idx)}
                  className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border transition-all ${
                    !eligible
                      ? 'opacity-35 border-slate-800 cursor-not-allowed'
                      : active
                        ? 'border-amber-400 bg-amber-500/20 scale-105 cursor-pointer'
                        : 'border-slate-700 hover:border-cyan-400 cursor-pointer'
                  }`}
                >
                  <CardView card={card} size="xs" selectionCardView />
                  <span className="text-[10px] font-bold text-slate-100 max-w-[78px] truncate rainbow-card-name">
                    {card.name}
                  </span>
                  <span className="text-[8px] text-slate-400">G{card.grade} · S+{(card.shield || 0).toLocaleString()}</span>
                </button>
              );
            })}
          </div>

          {pickedIsCall && !onPickRcOnField && renderFallbackRcPicker(selectedRcZone, setSelectedRcZone)}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() =>
                onAction({
                  type: 'KETER_THESFALT_CONFIRM',
                  confirm: true,
                  chosenTopIndex: undefined,
                  paidCost: inlineCost,
                })
              }
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
            >
              ไม่เลือก (สับกอง)
            </button>
            <button
              type="button"
              disabled={selectedIdx === null}
              onClick={() => {
                if (selectedIdx === null) return;
                if (pickedIsCall && onPickRcOnField) {
                  onPickRcOnField({
                    selectedCard: pickedCard!,
                    title: `เลือกช่อง RC คอล ${pickedCard!.name}`,
                    subtitle: 'แตะเลือกช่อง RC บนสนามที่ต้องการคอลการ์ดลงไป',
                    highlightVariant: 'CALL',
                    onSelectZone: (zone) =>
                      onAction({
                        type: 'KETER_THESFALT_CONFIRM',
                        confirm: true,
                        chosenTopIndex: selectedIdx,
                        targetRcZone: zone,
                        paidCost: inlineCost,
                      }),
                    onCancel: () => {},
                  });
                } else {
                  onAction({
                    type: 'KETER_THESFALT_CONFIRM',
                    confirm: true,
                    chosenTopIndex: selectedIdx,
                    targetRcZone: selectedRcZone,
                    paidCost: inlineCost,
                  });
                }
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-xs font-black disabled:opacity-40 cursor-pointer"
            >
              {pickedIsCall && onPickRcOnField ? 'เลือกช่อง RC บนสนาม ➔ คอล' : 'ยืนยัน'}
            </button>
          </div>
        </div>
      ),
      steps
    );
  }

  // 3. Primordial Wisdom
  if (pWisdom) {
    const requiredCount = Math.min(2, me.hand.length);
    const toggleIdx = (idx: number) => {
      setSelectedIndices((prev) => {
        if (prev.includes(idx)) return prev.filter((x) => x !== idx);
        if (prev.length >= 2) return [...prev.slice(1), idx];
        return [...prev, idx];
      });
    };

    const canCallCard = (c: Card) =>
      !c.cardType.includes('ORDER') && c.cardType !== 'CREST' && c.cardType !== 'G_UNIT' && c.grade <= vgGrade;

    const callableHandIndices = selectedIndices.filter((i) => me.hand[i] && canCallCard(me.hand[i]));

    return renderShell(
      'Keter Sanctuary · Normal Order Resolved',
      'ปฐมปัญญาแห่งการเปิดโลก',
      'border-indigo-400/75',
      <Sparkles className="w-5 h-5 text-indigo-300" />,
      <div className="flex flex-col gap-3">
        <p className="text-xs text-slate-200">
          จั่วการ์ด 2 ใบแล้ว! เลือกการ์ดบนมือ <strong className="text-amber-300">{requiredCount} ใบ</strong> — ใบที่เกรด ≤ {vgGrade} (ที่ไม่ใช่ Order) จะคอลลง RC ส่วนใบอื่นจะถูกทิ้ง
        </p>

        <div className="flex flex-wrap gap-2 p-2.5 rounded-xl bg-slate-950/75 border border-slate-800 max-h-56 overflow-y-auto">
          {me.hand.map((card, idx) => {
            const active = selectedIndices.includes(idx);
            const callable = canCallCard(card);
            return (
              <button
                key={`wisdom-hand-${card.id}-${idx}`}
                type="button"
                onClick={() => toggleIdx(idx)}
                className={`relative flex flex-col items-center gap-1 p-1.5 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? 'border-indigo-400 bg-indigo-500/25 scale-105'
                    : 'border-slate-700 hover:border-slate-500'
                }`}
              >
                <CardView card={card} size="xs" selectionCardView />
                <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate">{card.name}</span>
                <span className="text-[8px] text-slate-400">G{card.grade} · S+{(card.shield || 0).toLocaleString()}</span>
                <span className={`text-[9px] font-black px-1.5 rounded ${callable ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                  {callable ? 'คอลลง RC' : 'ทิ้ง'}
                </span>
              </button>
            );
          })}
        </div>

        {!onPickRcOnField && callableHandIndices.length > 0 && (
          <div className="space-y-2 border-t border-white/10 pt-2">
            {callableHandIndices.map((hIdx) => {
              const c = me.hand[hIdx];
              if (!c) return null;
              const currentZone = selectedRcMap[hIdx] || selectedRcZone;
              return (
                <div key={`wisdom-rc-${hIdx}`} className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/70 p-2 rounded-xl border border-slate-800">
                  <span className="text-xs font-bold rainbow-card-name truncate">{c.name}</span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {ALL_RC_ZONES.map((z) => (
                      <button
                        key={z.zone}
                        type="button"
                        onClick={() => setSelectedRcMap((prev) => ({ ...prev, [hIdx]: z.zone }))}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                          currentZone === z.zone
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {z.label.match(/\(([^)]+)\)/)?.[1] || z.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex justify-end pt-2 border-t border-white/10">
          <button
            type="button"
            disabled={selectedIndices.length !== requiredCount}
            onClick={() => {
              if (callableHandIndices.length > 0 && onPickRcOnField) {
                const chosenSnap = [...selectedIndices];
                const callableSnap = [...callableHandIndices];
                const pickNext = (step: number, mapSoFar: Record<number, UnitZone>) => {
                  const hIdx = callableSnap[step];
                  const targetCard = me.hand[hIdx];
                  if (!targetCard) {
                    onAction({
                      type: 'KETER_PRIMORDIAL_WISDOM_CONFIRM',
                      chosenHandIndices: chosenSnap,
                      targetRcZones: mapSoFar,
                    });
                    return;
                  }
                  onPickRcOnField({
                    selectedCard: targetCard,
                    title: `เลือกช่อง RC คอล ${targetCard.name} (${step + 1}/${callableSnap.length})`,
                    subtitle: 'แตะเลือกช่องเรียร์การ์ด (RC) บนสนามที่ต้องการคอลลงไป',
                    excludedZones: Object.values(mapSoFar),
                    highlightVariant: 'CALL',
                    onSelectZone: (zone) => {
                      const nextMap: Record<number, UnitZone> = { ...mapSoFar, [hIdx]: zone };
                      if (step + 1 < callableSnap.length) {
                        pickNext(step + 1, nextMap);
                      } else {
                        onAction({
                          type: 'KETER_PRIMORDIAL_WISDOM_CONFIRM',
                          chosenHandIndices: chosenSnap,
                          targetRcZones: nextMap,
                        });
                      }
                    },
                    onCancel: () => {},
                  });
                };
                pickNext(0, {});
                return;
              }
              onAction({
                type: 'KETER_PRIMORDIAL_WISDOM_CONFIRM',
                chosenHandIndices: selectedIndices,
                targetRcZones: selectedRcMap,
              });
            }}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-xs font-black disabled:opacity-40 cursor-pointer"
          >
            {callableHandIndices.length > 0 && onPickRcOnField
              ? `เลือกช่อง RC บนสนาม (${callableHandIndices.length} ใบ) ➔ ยืนยัน`
              : `ยืนยัน (${selectedIndices.length}/${requiredCount})`}
          </button>
        </div>
      </div>
    );
  }

  // 4. Painkiller Angel Boost End
  if (pPainkiller) {
    const steps: CostStep[] = [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }];
    const cancelPain = () => onAction({ type: 'KETER_PAINKILLER_CONFIRM', confirm: false });
    return renderShell(
      'Keter Sanctuary · [AUTO] After Boost',
      'เพนคิลเลอร์•แองเจิล',
      'border-emerald-400/70',
      <Feather className="w-5 h-5 text-emerald-300" />,
      modalStep === 'COST' ? (
        <TwoStepCostView
          player={me}
          steps={steps}
          value={inlineCost}
          onChange={setInlineCost}
          canAfford={me.soul.length >= 1}
          skillPreview={
            <span>
              เมื่อจบการต่อสู้ที่ยูนิตนี้บูสต์ จ่าย <strong>[SB(1), รีไทร์ตนเอง]</strong> ➔ จั่วการ์ด 1 ใบ
            </span>
          }
          onCancel={cancelPain}
          onProceedToSkill={goToSkill}
        />
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-xs text-slate-200">
            ยืนยันรีไทร์ <strong className="rainbow-card-name">เพนคิลเลอร์•แองเจิล</strong> เพื่อจั่วการ์ด 1 ใบหรือไม่?
          </p>
          <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={cancelPain}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
            >
              ไม่ใช้สกิล
            </button>
            <button
              type="button"
              onClick={() => onAction({ type: 'KETER_PAINKILLER_CONFIRM', confirm: true, paidCost: inlineCost })}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 text-xs font-black cursor-pointer"
            >
              รีไทร์ & จั่ว 1 ใบ
            </button>
          </div>
        </div>
      ),
      steps
    );
  }

  // 5. Tolpaz RC / GC Resolve
  if (pTolpaz) {
    const eligible = getTolpazEligibleRideDeckCards(me);
    const toggleTolpazKey = (key: string) => {
      setTolpazKeys((prev) => {
        if (prev.includes(key)) return prev.filter((k) => k !== key);
        if (prev.length >= 2) return [...prev.slice(1), key];
        return [...prev, key];
      });
    };
    const soulIndices = tolpazKeys
      .filter((k) => k.startsWith('SOUL:'))
      .map((k) => Number(k.split(':')[1]));
    const dropIndices = tolpazKeys
      .filter((k) => k.startsWith('DROP:'))
      .map((k) => Number(k.split(':')[1]));
    const top5 = me.deck.slice(0, 5);
    const pickedCard = selectedIdx !== null ? top5[selectedIdx] : null;
    const cancelTolpaz = () => onAction({ type: 'KETER_TOLPAZ_CONFIRM', confirm: false });

    return renderShell(
      `Keter Sanctuary · [AUTO][${pTolpaz.mode}]`,
      'สัตว์อัญมณีเหลือง ทอลพาส',
      'border-yellow-400/75',
      <Sparkles className="w-5 h-5 text-yellow-300" />,
      <div className="flex flex-col gap-3">
        <div>
          <span className="text-xs font-bold text-amber-200 block mb-1.5">
            1) เลือกการ์ดที่เคยอยู่ใน Ride Deck จาก Soul / Drop รวม 2 ใบเพื่อคืนสู่ Ride Deck ({tolpazKeys.length}/2):
          </span>
          {eligible.length < 2 ? (
            <div className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-500/40 text-xs text-rose-200">
              ⚠️ การ์ด Ride Deck ใน Soul/Drop มีไม่ถึง 2 ใบ
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 p-2 rounded-xl bg-slate-950/75 border border-slate-800 max-h-40 overflow-y-auto">
              {eligible.map((item) => {
                const key = `${item.source}:${item.index}`;
                const active = tolpazKeys.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleTolpazKey(key)}
                    className={`relative flex flex-col items-center p-1 rounded-xl border transition-all cursor-pointer ${
                      active ? 'border-amber-400 bg-amber-500/20 scale-105' : 'border-slate-700'
                    }`}
                  >
                    <CardView card={item.card} size="xs" selectionCardView />
                    <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate mt-0.5">{item.card.name}</span>
                    <span className="text-[8px] text-cyan-300 font-black">
                      {item.source} · G{item.card.grade}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {pTolpaz.mode === 'RC' ? (
          <>
            <div>
              <span className="text-xs font-bold text-cyan-200 block mb-1.5">
                2) ดู 5 ใบบนสุด เลือกยูนิตเกรด ≤ {vgGrade} 1 ใบคอลลง RC (หรือข้ามเพื่อแค่สับกอง):
              </span>
              <div className="flex flex-wrap gap-2 p-2 rounded-xl bg-slate-950/75 border border-slate-800">
                {top5.map((card, idx) => {
                  const ok = !card.cardType.includes('ORDER') && card.cardType !== 'CREST' && card.cardType !== 'G_UNIT' && card.grade <= vgGrade;
                  const active = selectedIdx === idx;
                  return (
                    <button
                      key={`tolpaz-top-${card.id}-${idx}`}
                      type="button"
                      disabled={!ok}
                      onClick={() => setSelectedIdx(active ? null : idx)}
                      className={`flex flex-col items-center p-1.5 rounded-xl border transition-all ${
                        !ok
                          ? 'opacity-35 border-slate-800 cursor-not-allowed'
                          : active
                            ? 'border-cyan-400 bg-cyan-500/20 scale-105 cursor-pointer'
                            : 'border-slate-700 cursor-pointer'
                      }`}
                    >
                      <CardView card={card} size="xs" selectionCardView />
                      <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate mt-0.5">{card.name}</span>
                      <span className="text-[8px] text-slate-400">G{card.grade} · S+{(card.shield || 0).toLocaleString()}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            {pickedCard && !onPickRcOnField && renderFallbackRcPicker(selectedRcZone, setSelectedRcZone)}
          </>
        ) : (
          <p className="text-xs text-emerald-200">
            เมื่อคืนการ์ดครบ 2 ใบ ทอลพาสบน (GC) จะได้รับ <strong className="text-emerald-300">[Shield]+15,000</strong> จนจบการต่อสู้!
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={cancelTolpaz}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
          >
            ไม่ใช้สกิล
          </button>
          <button
            type="button"
            disabled={tolpazKeys.length !== 2}
            onClick={() => {
              if (pTolpaz.mode === 'RC' && pickedCard && onPickRcOnField) {
                onPickRcOnField({
                  selectedCard: pickedCard,
                  title: `เลือกช่อง RC คอล ${pickedCard.name}`,
                  subtitle: 'แตะเลือกช่อง RC บนสนามที่ต้องการคอลการ์ดลงไป',
                  highlightVariant: 'CALL',
                  onSelectZone: (zone) =>
                    onAction({
                      type: 'KETER_TOLPAZ_CONFIRM',
                      confirm: true,
                      soulIndices,
                      dropIndices,
                      chosenTopIndex: selectedIdx ?? undefined,
                      targetRcZone: zone,
                    }),
                  onCancel: () => {},
                });
              } else {
                onAction({
                  type: 'KETER_TOLPAZ_CONFIRM',
                  confirm: true,
                  soulIndices,
                  dropIndices,
                  chosenTopIndex: selectedIdx ?? undefined,
                  targetRcZone: selectedRcZone,
                });
              }
            }}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-xs font-black disabled:opacity-40 cursor-pointer"
          >
            {pTolpaz.mode === 'RC' ? (pickedCard && onPickRcOnField ? 'เลือกช่อง RC ➔ คอล' : 'ยืนยันคอล/สับกอง') : 'ยืนยันรับ Shield +15,000'}
          </button>
        </div>
      </div>
    );
  }

  // 6. Maple Drop Call
  if (pMapleDrop) {
    const mapleCard = me.drop[pMapleDrop.dropIndex];
    return renderShell(
      'Keter Sanctuary · [AUTO][Drop] Glitter',
      mapleCard?.name || 'เคอร์มูนอล เฟเธอรี เมเปิล',
      'border-amber-400/70',
      <Feather className="w-5 h-5 text-amber-300" />,
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          {mapleCard && <CardView card={mapleCard} size="xs" selectionCardView />}
          <p className="text-xs text-slate-200">
            แวนการ์ดเป็น <strong className="text-amber-300">G3 ขึ้นไปที่มี "เธเกรีย" หรือ "ลูอาร์ด"</strong> — สามารถคอล <strong className="rainbow-card-name">{mapleCard?.name}</strong> จาก Drop ลงช่อง (R) ฟรี!
          </p>
        </div>
        {!onPickRcOnField && renderFallbackRcPicker(selectedRcZone, setSelectedRcZone)}
        <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => onAction({ type: 'KETER_MAPLE_DROP_CALL_CONFIRM', confirm: false })}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
          >
            ไม่คอล
          </button>
          <button
            type="button"
            onClick={() => {
              if (mapleCard && onPickRcOnField) {
                onPickRcOnField({
                  selectedCard: mapleCard,
                  title: `เลือกช่อง RC คอล ${mapleCard.name}`,
                  subtitle: 'แตะเลือกช่อง RC บนสนามที่ต้องการคอลลงไป',
                  highlightVariant: 'CALL',
                  onSelectZone: (zone) =>
                    onAction({ type: 'KETER_MAPLE_DROP_CALL_CONFIRM', confirm: true, targetRcZone: zone }),
                  onCancel: () => {},
                });
              } else {
                onAction({
                  type: 'KETER_MAPLE_DROP_CALL_CONFIRM',
                  confirm: true,
                  targetRcZone: selectedRcZone,
                });
              }
            }}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-xs font-black cursor-pointer"
          >
            {onPickRcOnField ? 'เลือกช่อง RC บนสนาม' : 'คอลลง RC'}
          </button>
        </div>
      </div>
    );
  }

  // 7. Maple Attack Skill
  if (pMapleAtk) {
    const gradeSum = selectedIndices.reduce((acc, idx) => acc + (me.soul[idx]?.grade ?? 0), 0);
    const remainingSoulWithPostIdx = me.soul
      .filter((_, idx) => !selectedIndices.includes(idx))
      .map((card, postIdx) => ({ card, postIdx }));
    const matchingReturn = remainingSoulWithPostIdx.filter((x) => x.card.grade === gradeSum);

    const toggleSoul = (idx: number) => {
      setSelectedIdx(null);
      setSelectedIndices((prev) =>
        prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
      );
    };

    return renderShell(
      'Keter Sanctuary · [AUTO][RC] After Attack',
      'เคอร์มูนอล เฟเธอรี เมเปิล',
      'border-amber-400/70',
      <Swords className="w-5 h-5 text-amber-300" />,
      <div className="flex flex-col gap-3">
        <div>
          <span className="text-xs font-bold text-amber-200 block mb-1.5">
            1) เลือกการ์ดใน Soul เพื่อจ่าย SB (ผลรวมเกรดปัจจุบัน G = <strong className="text-cyan-300">{gradeSum}</strong>):
          </span>
          <div className="flex flex-wrap gap-2 p-2 rounded-xl bg-slate-950/75 border border-slate-800 max-h-40 overflow-y-auto">
            {me.soul.map((card, idx) => {
              const active = selectedIndices.includes(idx);
              return (
                <button
                  key={`maple-soul-${card.id}-${idx}`}
                  type="button"
                  onClick={() => toggleSoul(idx)}
                  className={`flex flex-col items-center p-1 rounded-xl border transition-all cursor-pointer ${
                    active ? 'border-rose-400 bg-rose-500/20 scale-105' : 'border-slate-700'
                  }`}
                >
                  <CardView card={card} size="xs" selectionCardView />
                  <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate mt-0.5">{card.name}</span>
                  <span className="text-[8px] text-amber-300 font-bold">G{card.grade} · S+{(card.shield || 0).toLocaleString()}</span>
                </button>
              );
            })}
          </div>
        </div>

        {selectedIndices.length > 0 && (
          <div>
            <span className="text-xs font-bold text-cyan-200 block mb-1.5">
              2) เลือกการ์ดเกรด {gradeSum} ที่เหลือใน Soul ขึ้นมือ (ถ้ามี):
            </span>
            {matchingReturn.length === 0 ? (
              <span className="text-[11px] text-slate-400">ไม่มีการ์ดเกรด {gradeSum} เหลือใน Soul (ยังสามารถจ่าย SB แล้วนำเมเปิลเข้า Soul ได้)</span>
            ) : (
              <div className="flex flex-wrap gap-2 p-2 rounded-xl bg-slate-950/75 border border-slate-800">
                {matchingReturn.map(({ card, postIdx }) => (
                  <button
                    key={`maple-ret-${card.id}-${postIdx}`}
                    type="button"
                    onClick={() => setSelectedIdx(selectedIdx === postIdx ? null : postIdx)}
                    className={`flex flex-col items-center p-1 rounded-xl border transition-all cursor-pointer ${
                      selectedIdx === postIdx ? 'border-cyan-400 bg-cyan-500/20 scale-105' : 'border-slate-700'
                    }`}
                  >
                    <CardView card={card} size="xs" selectionCardView />
                    <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate mt-0.5">{card.name}</span>
                    <span className="text-[8px] text-slate-400">G{card.grade} · S+{(card.shield || 0).toLocaleString()}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => onAction({ type: 'KETER_MAPLE_ATTACK_CONFIRM', soulIndices: [] })}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
          >
            ไม่ใช้สกิล
          </button>
          <button
            type="button"
            disabled={selectedIndices.length === 0}
            onClick={() =>
              onAction({
                type: 'KETER_MAPLE_ATTACK_CONFIRM',
                soulIndices: selectedIndices,
                returnSoulIndex: selectedIdx ?? undefined,
              })
            }
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-xs font-black disabled:opacity-40 cursor-pointer"
          >
            จ่าย SB & นำเมเปิลเข้า Soul
          </button>
        </div>
      </div>
    );
  }

  // 8. Parilis Guard Intercept Sentinel
  if (pParilis) {
    const pUnit = me.rearguards[pParilis.parilisZone as keyof typeof me.rearguards];
    return renderShell(
      'Keter Sanctuary · [AUTO][RC] Sentinel',
      pUnit?.card.name || 'แพลตตินัม•แองเจิล พารีลิส',
      'border-emerald-400/75',
      <Shield className="w-5 h-5 text-emerald-300" />,
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          {pUnit && <CardView card={pUnit.card} size="xs" selectionCardView />}
          <p className="text-xs text-slate-200">
            ไบนด์ <strong className="rainbow-card-name">{pUnit?.card.name || 'พารีลิส'}</strong> บน (R) เพื่อทำให้ยูนิตที่ถูกโจมตี <strong>ไม่ถูกฮิทในการต่อสู้นี้</strong> (ผล Sentinel)?
          </p>
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => onAction({ type: 'KETER_PARILIS_GUARD_CONFIRM', confirm: false })}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
          >
            ไม่ใช้สกิล
          </button>
          <button
            type="button"
            onClick={() => onAction({ type: 'KETER_PARILIS_GUARD_CONFIRM', confirm: true })}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 text-xs font-black cursor-pointer"
          >
            ไบนด์ตนเอง ➔ พิทักษ์การโจมตี
          </button>
        </div>
      </div>
    );
  }

  // 9. Calibre Top 3 Look
  if (pCalibre) {
    const steps: CostStep[] = [
      ...(otherCbCost > 0 ? [{ kind: 'CB' as const, count: otherCbCost, label: `Counter Blast (${otherCbCost})` }] : []),
      { kind: 'SB' as const, count: 1, label: 'Soul Blast (1)' },
    ];
    const top3 = me.deck.slice(0, 3);
    const picked = selectedIdx !== null ? top3[selectedIdx] : null;
    const isUnitCall = picked && !picked.cardType.includes('ORDER') && picked.cardType !== 'CREST' && picked.cardType !== 'G_UNIT' && picked.grade <= 2;
    const cancelCalibre = () => onAction({ type: 'KETER_CALIBRE_CONFIRM', confirm: false });

    return renderShell(
      'Keter Sanctuary · [AUTO][RC]',
      'อัศวินแห่งการผ่าประกาย คัลเบร',
      'border-cyan-400/70',
      <Sparkles className="w-5 h-5 text-cyan-300" />,
      modalStep === 'COST' ? (
        <TwoStepCostView
          player={me}
          steps={steps}
          value={inlineCost}
          onChange={setInlineCost}
          canAfford={canPayCbWithDiscount(me, 1, 'OTHER') && me.soul.length >= 1}
          skillPreview={
            <span>
              เมื่อลงสนาม (R) จ่าย <strong>[CB(1), SB(1)]</strong> ➔ ดู 3 ใบบนสุด เลือก 1 ใบ (เกรด ≤ 2 คอลลง RC / อื่นๆ ขึ้นมือ) แล้วสับกอง
            </span>
          }
          onCancel={cancelCalibre}
          onProceedToSkill={goToSkill}
        />
      ) : (
        <div className="flex flex-col gap-3">
          <span className="text-xs font-bold text-cyan-200">
            3 ใบบนสุดจากกอง (เลือก 1 ใบหรือกดสับกอง):
          </span>
          <div className="flex flex-wrap gap-2 p-2 rounded-xl bg-slate-950/75 border border-slate-800">
            {top3.map((card, idx) => (
              <button
                key={`calibre-${card.id}-${idx}`}
                type="button"
                onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                className={`flex flex-col items-center p-1.5 rounded-xl border transition-all cursor-pointer ${
                  selectedIdx === idx ? 'border-cyan-400 bg-cyan-500/20 scale-105' : 'border-slate-700'
                }`}
              >
                <CardView card={card} size="xs" selectionCardView />
                <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate mt-0.5">{card.name}</span>
                <span className="text-[8px] text-slate-400">G{card.grade} · S+{(card.shield || 0).toLocaleString()}</span>
                <span className="text-[9px] font-bold text-slate-300 mt-0.5">
                  {!card.cardType.includes('ORDER') && card.grade <= 2 ? 'คอล RC' : 'ขึ้นมือ'}
                </span>
              </button>
            ))}
          </div>
          {isUnitCall && !onPickRcOnField && renderFallbackRcPicker(selectedRcZone, setSelectedRcZone)}
          <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() =>
                onAction({
                  type: 'KETER_CALIBRE_CONFIRM',
                  confirm: true,
                  chosenTopIndex: undefined,
                  paidCost: inlineCost,
                })
              }
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
            >
              ไม่เลือก (สับกอง)
            </button>
            <button
              type="button"
              disabled={selectedIdx === null}
              onClick={() => {
                if (selectedIdx === null) return;
                if (isUnitCall && onPickRcOnField) {
                  onPickRcOnField({
                    selectedCard: picked!,
                    title: `เลือกช่อง RC คอล ${picked!.name}`,
                    subtitle: 'แตะเลือกช่อง RC บนสนามที่ต้องการคอลการ์ดลงไป',
                    highlightVariant: 'CALL',
                    onSelectZone: (zone) =>
                      onAction({
                        type: 'KETER_CALIBRE_CONFIRM',
                        confirm: true,
                        chosenTopIndex: selectedIdx,
                        targetRcZone: zone,
                        paidCost: inlineCost,
                      }),
                    onCancel: () => {},
                  });
                } else {
                  onAction({
                    type: 'KETER_CALIBRE_CONFIRM',
                    confirm: true,
                    chosenTopIndex: selectedIdx,
                    targetRcZone: selectedRcZone,
                    paidCost: inlineCost,
                  });
                }
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-400 text-slate-950 text-xs font-black disabled:opacity-40 cursor-pointer"
            >
              {isUnitCall && onPickRcOnField ? 'เลือกช่อง RC ➔ คอล' : 'ยืนยัน'}
            </button>
          </div>
        </div>
      ),
      steps
    );
  }

  // 10. Blade Feather Dragon Boost
  if (pBladeFeather) {
    const unitOptions = [
      ...(me.vanguard
        ? [{ zone: 'VC' as UnitZone, label: 'VC', card: me.vanguard.card, unit: me.vanguard }]
        : []),
      ...ALL_RC_ZONES.filter(
        (r) => r.zone !== pBladeFeather.boosterZone && me.rearguards[r.zone as keyof typeof me.rearguards]
      ).map((r) => {
        const u = me.rearguards[r.zone as keyof typeof me.rearguards]!;
        return {
          zone: r.zone,
          label: r.label,
          card: u.card,
          unit: u,
        };
      }),
    ];

    return renderShell(
      'Keter Sanctuary · [AUTO][RC] After Boost',
      'เบลดฟีทเธอร์•ดราก้อน',
      'border-amber-400/70',
      <Flame className="w-5 h-5 text-amber-300" />,
      <div className="flex flex-col gap-3">
        <p className="text-xs text-slate-200">
          นำเบลดฟีทเธอร์เข้าสู่โซล ➔ เลือกยูนิต 1 ใบรับ <strong className="text-amber-300">[Power]+2,000</strong> จนจบเทิร์น:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {unitOptions.map((u) => {
            const activeZone = pickedRcZone || selectedRcZone;
            return (
              <button
                key={u.zone}
                type="button"
                onClick={() => {
                  setSelectedRcZone(u.zone);
                  setPickedRcZone(u.zone);
                }}
                className={`p-2 rounded-xl border text-left text-xs font-bold cursor-pointer flex items-center gap-2.5 ${
                  activeZone === u.zone
                    ? 'border-amber-400 bg-amber-500/20 text-white'
                    : 'border-slate-700 bg-slate-950/70 text-slate-300'
                }`}
              >
                <div className="shrink-0">
                  <CardView card={u.card} unit={u.unit} size="xs" selectionCardView />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] text-amber-300 font-bold">{u.label}</div>
                  <div className="text-xs font-bold truncate rainbow-card-name">{u.card.name}</div>
                  <div className="text-[10px] text-slate-400 font-normal">
                    G{u.card.grade} · S+{(u.card.shield || 0).toLocaleString()}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        {onPickRcOnField &&
          renderPickedRcBanner(
            'เบลดฟีทเธอร์•ดราก้อน — เลือกยูนิตบนสนาม (+2,000 Power)',
            'แตะเลือกช่อง (VC) หรือ (RC) ของคุณบนสนามเพื่อรับ [Power]+2,000 จนจบเทิร์น',
            me.rearguards[pBladeFeather.boosterZone as keyof typeof me.rearguards]?.card || null,
            {
              zoneValue: pickedRcZone || selectedRcZone,
              onSelectZone: (z) => {
                setPickedRcZone(z);
                setSelectedRcZone(z);
              },
              allowVc: true,
              requireOccupied: true,
              excludedZones: [pBladeFeather.boosterZone],
              highlightVariant: 'BUFF',
              zoneTitle: 'ยูนิตที่เลือก (+2,000)',
            }
          )}
        <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => onAction({ type: 'KETER_BLADE_FEATHER_CONFIRM', confirm: false })}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
          >
            ไม่ใช้สกิล
          </button>
          <button
            type="button"
            onClick={() =>
              onAction({
                type: 'KETER_BLADE_FEATHER_CONFIRM',
                confirm: true,
                targetUnitZone: pickedRcZone || selectedRcZone,
              })
            }
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-xs font-black cursor-pointer"
          >
            เข้า Soul & มอบ +2,000
          </button>
        </div>
      </div>
    );
  }

  // 11. Liafall G2 Rode Upon
  if (pLuardG2Rode) {
    const steps: CostStep[] = [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }];
    const cancelLia = () => onAction({ type: 'KETER_LUARD_G2_RODE_CONFIRM', confirm: false });
    return renderShell(
      'Keter Sanctuary · [AUTO][Soul/Ride]',
      'แดรกวิซาร์ด, เลียร์•ฟาล',
      'border-purple-400/75',
      <Sparkles className="w-5 h-5 text-purple-300" />,
      modalStep === 'COST' ? (
        <TwoStepCostView
          player={me}
          steps={steps}
          value={inlineCost}
          onChange={setInlineCost}
          canAfford={me.soul.length >= 1}
          skillPreview={
            <span>
              เมื่อถูกไรด์ทับโดย G3 ที่มี "ลูอาร์ด" จ่าย <strong>[SB(1)]</strong> ➔ จั่วการ์ด 1 ใบ
            </span>
          }
          onCancel={cancelLia}
          onProceedToSkill={goToSkill}
        />
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-xs text-slate-200">ยืนยันจั่วการ์ด 1 ใบจากสกิลของเลียร์•ฟาล?</p>
          <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={cancelLia}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
            >
              ข้าม
            </button>
            <button
              type="button"
              onClick={() => onAction({ type: 'KETER_LUARD_G2_RODE_CONFIRM', confirm: true, paidCost: inlineCost })}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-fuchsia-500 text-white text-xs font-black cursor-pointer"
            >
              จั่วการ์ด 1 ใบ
            </button>
          </div>
        </div>
      ),
      steps
    );
  }

  // 12. Liafall Drop Call
  if (pLuardG2Drop) {
    const liaCard = me.drop[pLuardG2Drop.dropIndex];
    return renderShell(
      'Keter Sanctuary · [AUTO][Drop] ริชวล 3',
      liaCard?.name || 'แดรกวิซาร์ด, เลียร์•ฟาล',
      'border-purple-400/75',
      <Layers className="w-5 h-5 text-purple-300" />,
      <div className="flex flex-col gap-3">
        <p className="text-xs text-slate-200">
          ทิ้งการ์ดบนมือ 1 ใบ ➔ คอล <strong className="rainbow-card-name">{liaCard?.name}</strong> จาก Drop ลงช่อง (R)!
        </p>
        <div className="flex flex-wrap gap-2 p-2 rounded-xl bg-slate-950/75 border border-slate-800 max-h-44 overflow-y-auto">
          {me.hand.map((card, idx) => (
            <button
              key={`lia-drop-hand-${card.id}-${idx}`}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`p-1 rounded-xl border transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                selectedIdx === idx ? 'border-rose-400 bg-rose-500/20 scale-105' : 'border-slate-700'
              }`}
            >
              <CardView card={card} size="xs" selectionCardView />
              <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate">{card.name}</span>
              <span className="text-[8px] text-slate-400">G{card.grade} · S+{(card.shield || 0).toLocaleString()}</span>
            </button>
          ))}
        </div>
        {!onPickRcOnField && renderFallbackRcPicker(selectedRcZone, setSelectedRcZone)}
        <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => onAction({ type: 'KETER_LUARD_G2_DROP_CALL_CONFIRM', confirm: false })}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
          >
            ไม่คอล
          </button>
          <button
            type="button"
            disabled={selectedIdx === null}
            onClick={() => {
              if (selectedIdx === null) return;
              if (liaCard && onPickRcOnField) {
                onPickRcOnField({
                  selectedCard: liaCard,
                  title: `เลือกช่อง RC คอล ${liaCard.name}`,
                  subtitle: 'แตะเลือกช่อง RC บนสนามที่ต้องการคอลลงไป',
                  highlightVariant: 'CALL',
                  onSelectZone: (zone) =>
                    onAction({
                      type: 'KETER_LUARD_G2_DROP_CALL_CONFIRM',
                      confirm: true,
                      discardHandIndex: selectedIdx,
                      targetRcZone: zone,
                    }),
                  onCancel: () => {},
                });
              } else {
                onAction({
                  type: 'KETER_LUARD_G2_DROP_CALL_CONFIRM',
                  confirm: true,
                  discardHandIndex: selectedIdx,
                  targetRcZone: selectedRcZone,
                });
              }
            }}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-fuchsia-500 text-white text-xs font-black disabled:opacity-40 cursor-pointer"
          >
            {onPickRcOnField ? 'ทิ้งการ์ด & เลือกช่อง RC' : 'ทิ้งการ์ด & คอล'}
          </button>
        </div>
      </div>
    );
  }

  // 13. Luard Free Stride
  if (pFreeStride) {
    const normalsInDrop = me.drop
      .map((card, idx) => ({ card, idx }))
      .filter((x) => x.card.cardType === 'NORMAL_UNIT');
    const toggleDrop = (idx: number) => {
      setSelectedIndices((prev) => {
        if (prev.includes(idx)) return prev.filter((x) => x !== idx);
        if (prev.length >= 2) return [...prev.slice(1), idx];
        return [...prev, idx];
      });
    };
    const ritualG1Before = countRitualGrade1InDrop(me);
    const selectedRitualG1Count = selectedIndices.filter(
      (i) => me.drop[i] && getEffectiveDropGrade(me.drop[i]) === 1
    ).length;
    const ritualG1After = Math.max(0, ritualG1Before - selectedRitualG1Count);

    return renderShell(
      'Keter Sanctuary · [AUTO][VC] ริชวล 3',
      'แดรกฮาร์ต, ลูอาร์ด (Free Stride)',
      'border-fuchsia-400/75',
      <Crown className="w-5 h-5 text-fuchsia-300" />,
      <div className="flex flex-col gap-3">
        <p className="text-xs text-slate-200">
          นำ Normal Unit จาก Drop Zone <strong className="text-amber-300">2 ใบ</strong> วางไว้ใต้กองการ์ด เพื่อ <strong className="text-cyan-300">[STRIDE] ฟรี</strong> ในเทิร์นนี้ ({selectedIndices.length}/2):
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950/80 border border-purple-500/40 text-[11px]">
          <span className="text-purple-200 font-bold">
            Ritual G1 ใน Drop: <strong className="text-white">{ritualG1Before}</strong> ➔ เหลือ{' '}
            <strong className={ritualG1After >= 3 ? 'text-emerald-300' : 'text-amber-300'}>
              {ritualG1After}
            </strong>
          </span>
          <span className={`font-black ${ritualG1After >= 3 ? 'text-emerald-300' : 'text-amber-300'}`}>
            {ritualG1After >= 3 ? '✓ คงสถานะ Ritual 3' : '⚠️ Ritual 3 อาจหลุดชั่วคราว'}
          </span>
        </div>
        {ritualG1After < 3 && (
          <div className="px-2.5 py-1.5 rounded-xl bg-amber-950/50 border border-amber-400/50 text-[11px] text-amber-200">
            ⚠️ การนำ G1 หรือ โมลเฟสซ่า กลับใต้กองจะทำให้ Ritual เหลือ {ritualG1After} (&lt; 3) หากมียูนิตเกรดอื่นใน Drop แนะนำให้เลือกใบอื่นก่อน
          </div>
        )}
        <div className="flex flex-wrap gap-2 p-2 rounded-xl bg-slate-950/75 border border-slate-800 max-h-48 overflow-y-auto">
          {normalsInDrop.map(({ card, idx }) => {
            const active = selectedIndices.includes(idx);
            const effGrade = getEffectiveDropGrade(card);
            const isMorfessaG1 = effGrade === 1 && card.grade !== 1;
            return (
              <button
                key={`free-stride-${card.id}-${idx}`}
                type="button"
                onClick={() => toggleDrop(idx)}
                className={`flex flex-col items-center gap-1 p-1 rounded-xl border transition-all cursor-pointer ${
                  active ? 'border-fuchsia-400 bg-fuchsia-500/20 scale-105' : 'border-slate-700'
                }`}
              >
                <CardView card={card} size="xs" selectionCardView />
                <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate">{card.name}</span>
                {isMorfessaG1 ? (
                  <span className="text-[9px] font-black px-1 rounded bg-purple-500/30 text-purple-200">
                    G2➔G1 ริชวล
                  </span>
                ) : effGrade === 1 ? (
                  <span className="text-[9px] font-black px-1 rounded bg-indigo-500/30 text-indigo-200">
                    G1 ริชวล
                  </span>
                ) : (
                  <span className="text-[9px] font-bold px-1 rounded bg-slate-800 text-slate-300">
                    G{card.grade} · S+{(card.shield || 0).toLocaleString()}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => onAction({ type: 'KETER_LUARD_FREE_STRIDE_CONFIRM', confirm: false })}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
          >
            ไม่ใช้สไตรด์ฟรี
          </button>
          <button
            type="button"
            disabled={selectedIndices.length !== 2}
            onClick={() =>
              onAction({ type: 'KETER_LUARD_FREE_STRIDE_CONFIRM', confirm: true, dropIndices: selectedIndices })
            }
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-cyan-500 text-white text-xs font-black disabled:opacity-40 cursor-pointer"
          >
            วางใต้กอง 2 ใบ & เปิด Stride ฟรี!
          </button>
        </div>
      </div>
    );
  }

  // 14. Luard On Stride
  if (pOnStride) {
    const steps: CostStep[] = heartCbCost > 0 ? [{ kind: 'CB', count: heartCbCost, label: `Counter Blast (${heartCbCost})` }] : [];
    const occupiedRcs = ALL_RC_ZONES.filter((r) => !!me.rearguards[r.zone as keyof typeof me.rearguards]);
    const g1DeckUnits = me.deck
      .map((card, idx) => ({ card, idx }))
      .filter((x) => !x.card.cardType.includes('ORDER') && x.card.cardType !== 'CREST' && x.card.cardType !== 'G_UNIT' && x.card.grade <= 1);
    const toggleDeckIdx = (idx: number) => {
      setSelectedIndices((prev) => {
        if (prev.includes(idx)) return prev.filter((x) => x !== idx);
        if (prev.length >= 2) return [...prev.slice(1), idx];
        return [...prev, idx];
      });
    };
    const cancelStrideSkill = () => onAction({ type: 'KETER_LUARD_ON_STRIDE_CONFIRM', confirm: false });

    return renderShell(
      'Keter Sanctuary · [AUTO][VC] On Stride',
      'แดรกฮาร์ต, ลูอาร์ด',
      'border-purple-400/75',
      <Sparkles className="w-5 h-5 text-purple-300" />,
      modalStep === 'COST' && heartCbCost > 0 ? (
        <TwoStepCostView
          player={me}
          steps={steps}
          value={inlineCost}
          onChange={setInlineCost}
          canAfford={canPayCbWithDiscount(me, 1, 'HEART') && occupiedRcs.length >= 1}
          insufficientMessage="Counter Blast หรือ Rear-guard บนสนามสำหรับรีไทร์ไม่เพียงพอ"
          skillPreview={
            <span>
              เมื่อสไตรด์ จ่าย <strong>[CB(1), รีไทร์ RG 1 ใบ]</strong> ➔ ค้นหาเกรด ≤ 1 สูงสุด 2 ใบจากกอง คอลลง (R) แล้วสับกอง
            </span>
          }
          onCancel={cancelStrideSkill}
          onProceedToSkill={goToSkill}
        />
      ) : (
        <div className="flex flex-col gap-3">
          {onPickRcOnField &&
            renderPickedRcBanner(
              'แดรกฮาร์ต, ลูอาร์ด — เลือกรีไทร์ RG 1 ใบ',
              'แตะเลือกช่องเรียร์การ์ด (RC) บนสนามที่ต้องการรีไทร์เป็นค่าคอสท์',
              me.vanguard?.card || null,
              {
                zoneValue: pickedRetireRcZone || retireRcZone,
                onSelectZone: (z) => {
                  setPickedRetireRcZone(z);
                  setRetireRcZone(z);
                },
                requireOccupied: true,
                highlightVariant: 'RETIRE',
                zoneTitle: '1) ช่องที่รีไทร์',
              }
            )}
          <div>
            <span className="text-xs font-bold text-rose-300 block mb-1.5">
              1) เลือก Rear-guard 1 ใบเพื่อรีไทร์เป็นค่าคอสท์:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {occupiedRcs.map((r) => {
                const u = me.rearguards[r.zone as keyof typeof me.rearguards]!;
                const activeRet = (pickedRetireRcZone || retireRcZone) === r.zone;
                return (
                  <button
                    key={r.zone}
                    type="button"
                    onClick={() => {
                      setRetireRcZone(r.zone);
                      setPickedRetireRcZone(r.zone);
                    }}
                    className={`p-2 rounded-xl border text-left text-xs cursor-pointer flex items-center gap-2 ${
                      activeRet
                        ? 'border-rose-400 bg-rose-500/20 text-white font-bold'
                        : 'border-slate-700 bg-slate-950/75 text-slate-300'
                    }`}
                  >
                    <div className="shrink-0">
                      <CardView card={u.card} unit={u} size="xs" selectionCardView />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] text-slate-400">{r.label}</div>
                      <div className="truncate rainbow-card-name">{u.card.name}</div>
                      <div className="text-[9px] text-slate-400 font-normal">
                        G{u.card.grade} · S+{(u.card.shield || 0).toLocaleString()}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="text-xs font-bold text-cyan-200 block mb-1.5">
              2) เลือกการ์ดเกรด ≤ 1 จากกองสูงสุด 2 ใบ ({selectedIndices.length}/2):
            </span>
            <div className="flex flex-wrap gap-2 p-2 rounded-xl bg-slate-950/75 border border-slate-800 max-h-44 overflow-y-auto">
              {g1DeckUnits.map(({ card, idx }) => {
                const active = selectedIndices.includes(idx);
                return (
                  <button
                    key={`on-stride-g1-${card.id}-${idx}`}
                    type="button"
                    onClick={() => toggleDeckIdx(idx)}
                    className={`p-1 rounded-xl border transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                      active ? 'border-cyan-400 bg-cyan-500/20 scale-105' : 'border-slate-700'
                    }`}
                  >
                    <CardView card={card} size="xs" selectionCardView />
                    <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate">{card.name}</span>
                    <span className="text-[8px] text-slate-400">G{card.grade} · S+{(card.shield || 0).toLocaleString()}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {!onPickRcOnField && selectedIndices.length > 0 && (
            <div className="space-y-1.5 border-t border-white/10 pt-2">
              {selectedIndices.map((dIdx, pos) => {
                const card = me.deck[dIdx];
                if (!card) return null;
                const currentZ = selectedRcZones[pos] || selectedRcZone;
                return (
                  <div key={`stride-pos-${pos}`} className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/70 p-2 rounded-xl border border-slate-800">
                    <span className="text-xs font-bold rainbow-card-name truncate">
                      ใบที่ {pos + 1}: {card.name}
                    </span>
                    <div className="flex items-center gap-1 flex-wrap">
                      {ALL_RC_ZONES.map((r) => (
                        <button
                          key={r.zone}
                          type="button"
                          onClick={() =>
                            setSelectedRcZones((prev) => {
                              const next = [...prev];
                              next[pos] = r.zone;
                              return next;
                            })
                          }
                          className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer ${
                            currentZ === r.zone ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {r.label.match(/\(([^)]+)\)/)?.[1]}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={cancelStrideSkill}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
            >
              ไม่ใช้สกิล
            </button>
            <button
              type="button"
              disabled={!(pickedRetireRcZone || retireRcZone)}
              onClick={() => {
                const chosenRetire = pickedRetireRcZone || retireRcZone;
                if (!chosenRetire) return;
                if (selectedIndices.length > 0 && onPickRcOnField) {
                  const chosenDeck = [...selectedIndices];
                  const chosenCost = inlineCost;
                  const pickNext = (step: number, zonesSoFar: UnitZone[]) => {
                    const dIdx = chosenDeck[step];
                    const targetCard = me.deck[dIdx];
                    if (!targetCard) {
                      onAction({
                        type: 'KETER_LUARD_ON_STRIDE_CONFIRM',
                        confirm: true,
                        retireRcZone: chosenRetire,
                        chosenDeckIndices: chosenDeck,
                        targetRcZones: zonesSoFar,
                        paidCost: chosenCost,
                      });
                      return;
                    }
                    onPickRcOnField({
                      selectedCard: targetCard,
                      title: `เลือกช่อง RC คอล ${targetCard.name} (${step + 1}/${chosenDeck.length})`,
                      subtitle: 'แตะเลือกช่องเรียร์การ์ด (RC) บนสนามที่ต้องการคอลลงไป',
                      excludedZones: zonesSoFar,
                      highlightVariant: 'CALL',
                      onSelectZone: (zone) => {
                        const nextZones = [...zonesSoFar, zone];
                        if (step + 1 < chosenDeck.length) {
                          pickNext(step + 1, nextZones);
                        } else {
                          onAction({
                            type: 'KETER_LUARD_ON_STRIDE_CONFIRM',
                            confirm: true,
                            retireRcZone: chosenRetire,
                            chosenDeckIndices: chosenDeck,
                            targetRcZones: nextZones,
                            paidCost: chosenCost,
                          });
                        }
                      },
                      onCancel: () => {},
                    });
                  };
                  pickNext(0, []);
                  return;
                }
                onAction({
                  type: 'KETER_LUARD_ON_STRIDE_CONFIRM',
                  confirm: true,
                  retireRcZone: chosenRetire,
                  chosenDeckIndices: selectedIndices,
                  targetRcZones: selectedRcZones,
                  paidCost: inlineCost,
                });
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-white text-xs font-black disabled:opacity-40 cursor-pointer"
            >
              {selectedIndices.length > 0 && onPickRcOnField
                ? `รีไทร์ & เลือกช่อง RC บนสนาม (${selectedIndices.length} ใบ)`
                : `รีไทร์ & คอลจากกอง (${selectedIndices.length})`}
            </button>
          </div>
        </div>
      ),
      steps
    );
  }

  // 15. Dragdriver, Luard Attack Skill
  if (pDragdriver) {
    const steps: CostStep[] = vgCbCost > 0 ? [{ kind: 'CB', count: vgCbCost, label: `Counter Blast (${vgCbCost})` }] : [];
    const faceDownGs = (me.gZone || [])
      .map((card, idx) => ({ card, idx }))
      .filter((x) => !x.card.isFaceUp);
    const deckRituals = me.deck
      .map((card, idx) => ({ card, idx }))
      .filter((x) => hasRitualAbility(x.card) && !x.card.cardType.includes('ORDER') && x.card.cardType !== 'G_UNIT');
    const picked = selectedIdx !== null ? me.deck[selectedIdx] : null;
    const cancelDriver = () => onAction({ type: 'KETER_DRAGDRIVER_CONFIRM', confirm: false });

    return renderShell(
      'Keter Sanctuary · [AUTO][VC] ริชวล 3',
      'แดรกไดรเวอร์, ลูอาร์ด',
      'border-cyan-400/75',
      <Zap className="w-5 h-5 text-cyan-300" />,
      modalStep === 'COST' && vgCbCost > 0 ? (
        <TwoStepCostView
          player={me}
          steps={steps}
          value={inlineCost}
          onChange={setInlineCost}
          canAfford={canPayCbWithDiscount(me, 1, 'VANGUARD') && faceDownGs.length > 0}
          insufficientMessage="Counter Blast หรือ G-Unit คว่ำหน้าใน G-Zone ไม่เพียงพอ"
          skillPreview={
            <span>
              เมื่อโจมตี (ริชวล 3) จ่าย <strong>[CB(1), หงาย G-Unit 1 ใบ]</strong> ➔ คอลยูนิตริชวลจากกองลง (R) และเพิ่ม Power ตามจำนวนการ์ดเกรด 1 ใน Drop
            </span>
          }
          onCancel={cancelDriver}
          onProceedToSkill={goToSkill}
        />
      ) : (
        <div className="flex flex-col gap-3">
          <div>
            <span className="text-xs font-bold text-amber-200 block mb-1.5">
              1) เลือก G-Unit คว่ำหน้าใน G-Zone 1 ใบเพื่อหงาย:
            </span>
            <div className="flex flex-wrap gap-2">
              {faceDownGs.map(({ card, idx }) => (
                <button
                  key={`driver-g-${card.id}-${idx}`}
                  type="button"
                  onClick={() => setFlipGIdx(idx)}
                  className={`p-1 rounded-xl border transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                    flipGIdx === idx ? 'border-amber-400 bg-amber-500/20 scale-105' : 'border-slate-700'
                  }`}
                >
                  <CardView card={card} size="xs" selectionCardView />
                  <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate">{card.name}</span>
                  <span className="text-[8px] text-amber-300">G{card.grade}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="text-xs font-bold text-cyan-200 block mb-1.5">
              2) เลือกยูนิตริชวลจากกองสูงสุด 1 ใบคอลลง RC:
            </span>
            <div className="flex flex-wrap gap-2 p-2 rounded-xl bg-slate-950/75 border border-slate-800 max-h-44 overflow-y-auto">
              {deckRituals.map(({ card, idx }) => (
                <button
                  key={`driver-deck-${card.id}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                  className={`p-1 rounded-xl border transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                    selectedIdx === idx ? 'border-cyan-400 bg-cyan-500/20 scale-105' : 'border-slate-700'
                  }`}
                >
                  <CardView card={card} size="xs" selectionCardView />
                  <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate">{card.name}</span>
                  <span className="text-[8px] text-slate-400">G{card.grade} · S+{(card.shield || 0).toLocaleString()}</span>
                </button>
              ))}
            </div>
          </div>

          {picked && !onPickRcOnField && renderFallbackRcPicker(selectedRcZone, setSelectedRcZone)}

          <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={cancelDriver}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
            >
              ไม่ใช้สกิล
            </button>
            <button
              type="button"
              disabled={flipGIdx === null}
              onClick={() => {
                if (flipGIdx === null) return;
                if (picked && onPickRcOnField) {
                  onPickRcOnField({
                    selectedCard: picked,
                    title: `เลือกช่อง RC คอล ${picked.name}`,
                    subtitle: 'แตะเลือกช่อง RC บนสนามที่ต้องการคอลยูนิตริชวลลงไป',
                    highlightVariant: 'CALL',
                    onSelectZone: (zone) =>
                      onAction({
                        type: 'KETER_DRAGDRIVER_CONFIRM',
                        confirm: true,
                        flipGZoneIndex: flipGIdx,
                        chosenDeckIndex: selectedIdx ?? undefined,
                        targetRcZone: zone,
                        paidCost: inlineCost,
                      }),
                    onCancel: () => {},
                  });
                } else {
                  onAction({
                    type: 'KETER_DRAGDRIVER_CONFIRM',
                    confirm: true,
                    flipGZoneIndex: flipGIdx,
                    chosenDeckIndex: selectedIdx ?? undefined,
                    targetRcZone: selectedRcZone,
                    paidCost: inlineCost,
                  });
                }
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white text-xs font-black disabled:opacity-40 cursor-pointer"
            >
              {picked && onPickRcOnField ? 'เลือกช่อง RC ➔ คอล' : 'ยืนยันใช้สกิล'}
            </button>
          </div>
        </div>
      ),
      steps
    );
  }

  // 16. Dragstrider, Luard Attack Skill
  if (pDragstrider) {
    const occupiedRcs = ALL_RC_ZONES.filter((r) => !!me.rearguards[r.zone as keyof typeof me.rearguards]);
    const luardG3Hand = me.hand
      .map((card, idx) => ({ card, idx }))
      .filter((x) => x.card.grade === 3 && isLuardName(x.card));
    const toggleRetireZone = (z: UnitZone) => {
      setRetireRcZones((prev) => {
        if (prev.includes(z)) return prev.filter((x) => x !== z);
        if (prev.length >= 2) return [...prev.slice(1), z];
        return [...prev, z];
      });
    };

    const pickRetireRcSequence = (stepIdx: number, chosen: UnitZone[]) => {
      if (!onPickRcOnField || selectedIdx === null) return;
      onPickRcOnField({
        title: `แดรกสไตรเดอร์, ลูอาร์ด · รีไทร์ (${stepIdx + 1}/2)`,
        subtitle: `แตะเลือกเรียร์การ์ด (RC) บนสนามที่ต้องการรีไทร์ใบที่ ${stepIdx + 1} จาก 2 ใบ`,
        selectedCard: me.vanguard?.card || null,
        requireOccupied: true,
        excludedZones: chosen,
        highlightVariant: 'RETIRE',
        onSelectZone: (zone) => {
          const nextChosen = [...chosen, zone];
          if (nextChosen.length < 2) {
            pickRetireRcSequence(stepIdx + 1, nextChosen);
          } else {
            onAction({
              type: 'KETER_DRAGSTRIDER_CONFIRM',
              confirm: true,
              retireRcZones: nextChosen,
              discardHandIndex: selectedIdx,
            });
          }
        },
      });
    };

    return renderShell(
      'Keter Sanctuary · [AUTO][VC] ริชวล X',
      'แดรกสไตรเดอร์, ลูอาร์ด',
      'border-rose-500/80',
      <Flame className="w-5 h-5 text-rose-400" />,
      <div className="flex flex-col gap-3">
        <p className="text-xs text-slate-200">
          รีไทร์ RG 2 ใบ + ทิ้ง G3 "ลูอาร์ด" 1 ใบจากมือ ➔ ได้รับ <strong className="text-amber-300">[Drive]+1</strong> และห้ามคู่แข่งคอล G1 ขึ้นไปลง (GC)!
        </p>

        {onPickRcOnField ? (
          <div className="p-2.5 rounded-xl bg-rose-950/35 border border-rose-500/40 flex items-center justify-between gap-2.5 text-xs text-rose-100">
            <div className="min-w-0">
              <span className="font-bold text-rose-300 block mb-0.5">
                1) ช่องที่เลือกรีไทร์ ({pickedRetireRcZones.length}/2):{' '}
                {pickedRetireRcZones.length > 0
                  ? pickedRetireRcZones.map((z) => getRcLabel(z)).join(', ')
                  : 'ยังไม่ได้เลือก'}
              </span>
              <span className="text-[11px] text-slate-300">
                {pickedRetireRcZones.length === 2
                  ? 'เลือกช่องรีไทร์ครบ 2 ช่องแล้ว — เลือกการ์ดทิ้งด้านล่างแล้วกดยืนยันได้เลย'
                  : `แตะเลือกเรียร์การ์ดบนสนาม 2 ใบ (${occupiedRcs.length} ช่องพร้อมรีไทร์)`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => openDragstriderRetireFlow([])}
              className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/70 text-[11px] font-black text-rose-200 flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{pickedRetireRcZones.length > 0 ? 'เปลี่ยนช่องรีไทร์' : 'จิ้มเลือกช่องรีไทร์'}</span>
            </button>
          </div>
        ) : (
          <div>
            <span className="text-xs font-bold text-rose-300 block mb-1.5">
              1) เลือกรีไทร์ Rear-guard 2 ใบ ({retireRcZones.length}/2):
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {occupiedRcs.map((r) => {
                const u = me.rearguards[r.zone as keyof typeof me.rearguards]!;
                const active = retireRcZones.includes(r.zone);
                return (
                  <button
                    key={r.zone}
                    type="button"
                    onClick={() => toggleRetireZone(r.zone)}
                    className={`p-2 rounded-xl border text-left text-xs cursor-pointer flex items-center gap-2 ${
                      active ? 'border-rose-400 bg-rose-500/20 text-white font-bold' : 'border-slate-700 bg-slate-950/75 text-slate-300'
                    }`}
                  >
                    <div className="shrink-0">
                      <CardView card={u.card} unit={u} size="xs" selectionCardView />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] text-slate-400">{r.label}</div>
                      <div className="truncate rainbow-card-name">{u.card.name}</div>
                      <div className="text-[9px] text-slate-400 font-normal">
                        G{u.card.grade} · S+{(u.card.shield || 0).toLocaleString()}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <span className="text-xs font-bold text-amber-200 block mb-1.5">
            2) เลือกทิ้งการ์ด G3 "ลูอาร์ด" 1 ใบบนมือ:
          </span>
          {luardG3Hand.length === 0 ? (
            <div className="p-2 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200">
              ไม่มีการ์ด G3 "ลูอาร์ด" บนมือ
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {luardG3Hand.map(({ card, idx }) => (
                <button
                  key={`strider-hand-${card.id}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`p-1 rounded-xl border transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                    selectedIdx === idx ? 'border-amber-400 bg-amber-500/20 scale-105' : 'border-slate-700'
                  }`}
                >
                  <CardView card={card} size="xs" selectionCardView />
                  <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate">{card.name}</span>
                  <span className="text-[8px] text-amber-300">G{card.grade}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => onAction({ type: 'KETER_DRAGSTRIDER_CONFIRM', confirm: false })}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
          >
            ไม่ใช้สกิล
          </button>
          <button
            type="button"
            disabled={
              occupiedRcs.length < 2 ||
              selectedIdx === null ||
              (!onPickRcOnField && retireRcZones.length !== 2)
            }
            onClick={() => {
              if (onPickRcOnField) {
                if (pickedRetireRcZones.length === 2) {
                  onAction({
                    type: 'KETER_DRAGSTRIDER_CONFIRM',
                    confirm: true,
                    retireRcZones: pickedRetireRcZones,
                    discardHandIndex: selectedIdx!,
                  });
                } else {
                  pickRetireRcSequence(pickedRetireRcZones.length, [...pickedRetireRcZones]);
                }
              } else {
                onAction({
                  type: 'KETER_DRAGSTRIDER_CONFIRM',
                  confirm: true,
                  retireRcZones,
                  discardHandIndex: selectedIdx!,
                });
              }
            }}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 text-white text-xs font-black disabled:opacity-40 cursor-pointer"
          >
            {onPickRcOnField && pickedRetireRcZones.length < 2 ? 'เลือกช่องรีไทร์บนสนาม (2 ใบ)' : 'ยืนยัน Drive +1 & ปิดกัน G1+'}
          </button>
        </div>
      </div>
    );
  }

  // 17. Luminosity Wizard Retire SC Optional
  if (pLuminosity) {
    return renderShell(
      'Keter Sanctuary · [AUTO] When Retired',
      pLuminosity.cardName,
      'border-amber-400/70',
      <Flame className="w-5 h-5 text-amber-300" />,
      <div className="flex flex-col gap-3">
        <p className="text-xs text-slate-200">
          <strong className="rainbow-card-name">{pLuminosity.cardName}</strong> ถูกรีไทร์ด้วยความสามารถ — สามารถ <strong>Soul Charge (1)</strong> (ไม่บังคับ) และแวนการ์ดจะได้รับ <strong className="text-amber-300">[Power]+5,000</strong> จนจบเทิร์น!
        </p>
        <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => onAction({ type: 'KETER_LUMINOSITY_CONFIRM', scConfirm: false })}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
          >
            ไม่ SC (รับเฉพาะ +5,000)
          </button>
          <button
            type="button"
            disabled={me.deck.length === 0}
            onClick={() => onAction({ type: 'KETER_LUMINOSITY_CONFIRM', scConfirm: true })}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-xs font-black disabled:opacity-40 cursor-pointer"
          >
            SC(1) & มอบ +5,000 ให้ VG
          </button>
        </div>
      </div>
    );
  }

  // 18. Semias Place Look Top 2
  if (pSemias) {
    const top2 = me.deck.slice(0, 2);
    const picked = selectedIdx !== null ? top2[selectedIdx] : null;
    const pickedValid =
      picked && !picked.cardType.includes('ORDER') && picked.cardType !== 'CREST' && picked.cardType !== 'G_UNIT' && picked.grade <= vgGrade;

    return renderShell(
      'Keter Sanctuary · [AUTO][RC] GB1',
      'แดรกวิซาร์ด, เซมิอัส',
      'border-cyan-400/70',
      <Sparkles className="w-5 h-5 text-cyan-300" />,
      <div className="flex flex-col gap-3">
        <span className="text-xs font-bold text-cyan-200">
          2 ใบบนสุดจากกอง (เลือกคอลยูนิตเกรด ≤ {vgGrade} 1 ใบลง RC [รีไทร์จบเทิร์น], ที่เหลือวางใต้กอง):
        </span>
        <div className="flex flex-wrap gap-2 p-2.5 rounded-xl bg-slate-950/75 border border-slate-800">
          {top2.map((card, idx) => {
            const ok = !card.cardType.includes('ORDER') && card.cardType !== 'CREST' && card.cardType !== 'G_UNIT' && card.grade <= vgGrade;
            return (
              <button
                key={`semias-${card.id}-${idx}`}
                type="button"
                disabled={!ok}
                onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                className={`p-1.5 rounded-xl border transition-all flex flex-col items-center gap-0.5 ${
                  !ok
                    ? 'opacity-35 border-slate-800 cursor-not-allowed'
                    : selectedIdx === idx
                      ? 'border-cyan-400 bg-cyan-500/20 scale-105 cursor-pointer'
                      : 'border-slate-700 cursor-pointer'
                }`}
              >
                <CardView card={card} size="xs" selectionCardView />
                <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate">{card.name}</span>
                <span className="text-[8px] text-slate-400">G{card.grade} · S+{(card.shield || 0).toLocaleString()}</span>
              </button>
            );
          })}
        </div>
        {pickedValid && !onPickRcOnField && renderFallbackRcPicker(selectedRcZone, setSelectedRcZone)}
        <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => onAction({ type: 'KETER_SEMIAS_PLACE_CONFIRM', chosenTopIndex: undefined })}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
          >
            ไม่เลือก (วางใต้กอง)
          </button>
          <button
            type="button"
            disabled={!pickedValid}
            onClick={() => {
              if (!pickedValid || selectedIdx === null) return;
              if (onPickRcOnField) {
                onPickRcOnField({
                  selectedCard: picked!,
                  title: `เลือกช่อง RC คอล ${picked!.name}`,
                  subtitle: 'แตะเลือกช่อง RC บนสนามที่ต้องการคอลลงไป',
                  highlightVariant: 'CALL',
                  onSelectZone: (zone) =>
                    onAction({ type: 'KETER_SEMIAS_PLACE_CONFIRM', chosenTopIndex: selectedIdx, targetRcZone: zone }),
                  onCancel: () => {},
                });
              } else {
                onAction({
                  type: 'KETER_SEMIAS_PLACE_CONFIRM',
                  chosenTopIndex: selectedIdx,
                  targetRcZone: selectedRcZone,
                });
              }
            }}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-400 text-slate-950 text-xs font-black disabled:opacity-40 cursor-pointer"
          >
            {onPickRcOnField ? 'เลือกช่อง RC บนสนาม' : 'คอลลง RC'}
          </button>
        </div>
      </div>
    );
  }

  // 19. Abyssal Owl ACT [Hand]
  if (pOwlAct) {
    const deckG3s = me.deck
      .map((card, idx) => ({ card, idx }))
      .filter((x) => x.card.grade === 3 && isLuardName(x.card));
    const dropG3s = me.drop
      .map((card, idx) => ({ card, idx }))
      .filter((x) => x.card.grade === 3 && isLuardName(x.card));
    const list = owlSource === 'DECK' ? deckG3s : dropG3s;

    return renderShell(
      'Keter Sanctuary · [ACT][Hand]',
      'อบิซัล•โอล',
      'border-indigo-400/75',
      <Crown className="w-5 h-5 text-indigo-300" />,
      <div className="flex flex-col gap-3">
        <p className="text-xs text-slate-200">
          ทิ้ง <strong className="rainbow-card-name">อบิซัล•โอล</strong> จากมือ ➔ ค้นหาการ์ดเกรด 3 ที่มี "ลูอาร์ด" 1 ใบจากกองหรือ Drop ขึ้นมือ!
        </p>

        <div className="flex gap-2">
          {(['DECK', 'DROP'] as const).map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => {
                setOwlSource(src);
                setSelectedIdx(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                owlSource === src
                  ? 'bg-indigo-500 text-white border-indigo-300'
                  : 'bg-slate-950 text-slate-300 border-slate-700'
              }`}
            >
              {src === 'DECK' ? `จากกอง (${deckG3s.length})` : `จาก Drop (${dropG3s.length})`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 p-2.5 rounded-xl bg-slate-950/75 border border-slate-800 max-h-48 overflow-y-auto">
          {list.length === 0 ? (
            <span className="text-xs text-slate-400">ไม่พบ G3 "ลูอาร์ด" ในโซนนี้</span>
          ) : (
            list.map(({ card, idx }) => (
              <button
                key={`owl-${owlSource}-${card.id}-${idx}`}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`p-1 rounded-xl border transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                  selectedIdx === idx ? 'border-indigo-400 bg-indigo-500/20 scale-105' : 'border-slate-700'
                }`}
              >
                <CardView card={card} size="xs" selectionCardView />
                <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate">{card.name}</span>
                <span className="text-[8px] text-indigo-300">G{card.grade}</span>
              </button>
            ))
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => onAction({ type: 'KETER_ABYSSAL_OWL_ACT_CONFIRM' })}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            disabled={selectedIdx === null}
            onClick={() =>
              onAction({
                type: 'KETER_ABYSSAL_OWL_ACT_CONFIRM',
                source: owlSource,
                index: selectedIdx!,
              })
            }
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-xs font-black disabled:opacity-40 cursor-pointer"
          >
            ทิ้งอบิซัล•โอล & นำขึ้นมือ
          </button>
        </div>
      </div>
    );
  }

  // 20. Abyssal Owl End of Turn CC(1)
  if (pOwlEot) {
    const owlsInDrop = me.drop
      .map((card, idx) => ({ card, idx }))
      .filter((x) => x.card.id.startsWith('keter-abyssal-owl') || x.card.name === 'อบิซัล•โอล');
    const faceDownDamage = me.damage
      .map((d, idx) => ({ d, idx }))
      .filter((x) => !x.d.isFaceUp);
    const toggleOwl = (idx: number) => {
      setSelectedIndices((prev) => {
        if (prev.includes(idx)) return prev.filter((x) => x !== idx);
        if (prev.length >= 2) return [...prev.slice(1), idx];
        return [...prev, idx];
      });
    };

    return renderShell(
      'Keter Sanctuary · [AUTO][Drop] จบเทิร์น · ริชวล 3',
      'อบิซัล•โอล',
      'border-amber-400/75',
      <Zap className="w-5 h-5 text-amber-300" />,
      <div className="flex flex-col gap-3">
        <div>
          <span className="text-xs font-bold text-amber-200 block mb-1.5">
            1) เลือกไบนด์ "อบิซัล•โอล" จาก Drop 2 ใบ ({selectedIndices.length}/2):
          </span>
          <div className="flex flex-wrap gap-2 p-2 rounded-xl bg-slate-950/75 border border-slate-800">
            {owlsInDrop.map(({ card, idx }) => (
              <button
                key={`owl-eot-${card.id}-${idx}`}
                type="button"
                onClick={() => toggleOwl(idx)}
                className={`p-1 rounded-xl border transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                  selectedIndices.includes(idx) ? 'border-amber-400 bg-amber-500/20 scale-105' : 'border-slate-700'
                }`}
              >
                <CardView card={card} size="xs" selectionCardView />
                <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate">{card.name}</span>
                <span className="text-[8px] text-slate-400">G{card.grade} · S+{(card.shield || 0).toLocaleString()}</span>
              </button>
            ))}
          </div>
        </div>

        {faceDownDamage.length > 0 && (
          <div>
            <span className="text-xs font-bold text-cyan-200 block mb-1.5">
              2) เลือกการ์ดคว่ำใน Damage Zone 1 ใบเพื่อหงาย [C-Charge(1)]:
            </span>
            <div className="flex flex-wrap gap-2">
              {faceDownDamage.map(({ d, idx }) => (
                <button
                  key={`owl-cc-${d.card.id}-${idx}`}
                  type="button"
                  onClick={() => setCcIndex(idx)}
                  className={`p-1 rounded-xl border transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                    ccIndex === idx ? 'border-cyan-400 bg-cyan-500/20 scale-105' : 'border-slate-700 opacity-75'
                  }`}
                >
                  <CardView card={d.card} size="xs" selectionCardView />
                  <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate">{d.card.name}</span>
                  <span className="text-[8px] text-slate-400">G{d.card.grade} · S+{(d.card.shield || 0).toLocaleString()}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => onAction({ type: 'KETER_ABYSSAL_OWL_EOT_CONFIRM', confirm: false })}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
          >
            ไม่ใช้สกิล
          </button>
          <button
            type="button"
            disabled={selectedIndices.length !== 2 || (faceDownDamage.length > 0 && ccIndex === undefined)}
            onClick={() =>
              onAction({
                type: 'KETER_ABYSSAL_OWL_EOT_CONFIRM',
                confirm: true,
                dropIndices: selectedIndices,
                ccIndex,
              })
            }
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-xs font-black disabled:opacity-40 cursor-pointer"
          >
            ไบนด์ 2 ใบ & CC(1)
          </button>
        </div>
      </div>
    );
  }

  // 21. Morfessa Attack Skill
  if (pMorfessa) {
    const steps: CostStep[] = otherCbCost > 0 ? [{ kind: 'CB', count: otherCbCost, label: `Counter Blast (${otherCbCost})` }] : [];
    const deckRituals = me.deck
      .map((card, idx) => ({ card, idx }))
      .filter(
        (x) =>
          hasRitualAbility(x.card) &&
          x.card.name !== 'แดรกวิซาร์ด, โมลเฟสซ่า' &&
          !x.card.cardType.includes('ORDER') &&
          x.card.cardType !== 'G_UNIT'
      );
    const picked = selectedIdx !== null ? me.deck[selectedIdx] : null;
    const cancelMorf = () => onAction({ type: 'KETER_MORFESSA_CONFIRM', confirm: false });

    return renderShell(
      'Keter Sanctuary · [AUTO][RC] ริชวล 3',
      'แดรกวิซาร์ด, โมลเฟสซ่า',
      'border-fuchsia-400/75',
      <Swords className="w-5 h-5 text-fuchsia-300" />,
      modalStep === 'COST' && otherCbCost > 0 ? (
        <TwoStepCostView
          player={me}
          steps={steps}
          value={inlineCost}
          onChange={setInlineCost}
          canAfford={canPayCbWithDiscount(me, 1, 'OTHER')}
          skillPreview={
            <span>
              เมื่อโจมตี (ริชวล 3) จ่าย <strong>[CB(1)]</strong> ➔ ค้นหายูนิตริชวล (ชื่อต่างจากโมลเฟสซ่า) จากกองสูงสุด 1 ใบ คอลลง (R) แล้วสับกอง
            </span>
          }
          onCancel={cancelMorf}
          onProceedToSkill={goToSkill}
        />
      ) : (
        <div className="flex flex-col gap-3">
          <span className="text-xs font-bold text-fuchsia-200">
            เลือกยูนิตริชวลจากกองสูงสุด 1 ใบคอลลง RC (คลิกซ้ำเพื่อยกเลิกการเลือก):
          </span>
          <div className="flex flex-wrap gap-2 p-2 rounded-xl bg-slate-950/75 border border-slate-800 max-h-48 overflow-y-auto">
            {deckRituals.length === 0 ? (
              <div className="w-full py-4 text-center text-xs text-slate-400">
                ไม่พบยูนิตริชวลใบอื่นในกองการ์ด — กดยืนยันเพื่อสับกอง หรือกดไม่ใช้สกิล
              </div>
            ) : (
              deckRituals.map(({ card, idx }) => (
                <button
                  key={`morf-${card.id}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                  className={`p-1 rounded-xl border transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                    selectedIdx === idx ? 'border-fuchsia-400 bg-fuchsia-500/20 scale-105' : 'border-slate-700'
                  }`}
                >
                  <CardView card={card} size="xs" selectionCardView />
                  <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate">{card.name}</span>
                  <span className="text-[8px] text-slate-400">G{card.grade} · S+{(card.shield || 0).toLocaleString()}</span>
                </button>
              ))
            )}
          </div>
          {picked && !onPickRcOnField && renderFallbackRcPicker(selectedRcZone, setSelectedRcZone)}
          <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={cancelMorf}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
            >
              ไม่ใช้สกิล
            </button>
            <button
              type="button"
              onClick={() => {
                if (picked && onPickRcOnField) {
                  onPickRcOnField({
                    selectedCard: picked,
                    title: `เลือกช่อง RC คอล ${picked.name}`,
                    subtitle: 'แตะเลือกช่อง RC บนสนามที่ต้องการคอลยูนิตริชวลลงไป',
                    highlightVariant: 'CALL',
                    onSelectZone: (zone) =>
                      onAction({
                        type: 'KETER_MORFESSA_CONFIRM',
                        confirm: true,
                        chosenDeckIndex: selectedIdx ?? undefined,
                        targetRcZone: zone,
                        paidCost: inlineCost,
                      }),
                    onCancel: () => {},
                  });
                } else {
                  onAction({
                    type: 'KETER_MORFESSA_CONFIRM',
                    confirm: true,
                    chosenDeckIndex: selectedIdx ?? undefined,
                    targetRcZone: selectedRcZone,
                    paidCost: inlineCost,
                  });
                }
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-purple-500 text-white text-xs font-black cursor-pointer"
            >
              {picked ? (onPickRcOnField ? 'เลือกช่อง RC ➔ คอล' : 'ยืนยันคอล & สับกอง') : 'ยืนยัน (ไม่คอล & สับกอง)'}
            </button>
          </div>
        </div>
      ),
      steps
    );
  }

  // 22. Luard Crest End of Turn Critical Trigger Return
  if (pCrestEot) {
    const triggersInDrop = me.drop
      .map((card, idx) => ({ card, idx }))
      .filter((x) => x.card.triggerType === 'CRITICAL');

    return renderShell(
      'Keter Sanctuary Crest · [AUTO] End of Turn',
      'เครสต์ แดรกฮาร์ต, ลูอาร์ด',
      'border-cyan-400/75',
      <Trash2 className="w-5 h-5 text-cyan-300" />,
      <div className="flex flex-col gap-3">
        <p className="text-xs text-slate-200">
          เทิร์นนี้คุณได้ <strong className="text-cyan-300">Stride โดยไม่จ่าย Cost</strong> — เลือกการ์ด <strong className="text-amber-300">[Critical] ทริกเกอร์</strong> ใน Drop สูงสุด 1 ใบวางไว้ใต้กองการ์ด:
        </p>
        <div className="flex flex-wrap gap-2 p-2.5 rounded-xl bg-slate-950/75 border border-slate-800 max-h-48 overflow-y-auto">
          {triggersInDrop.length === 0 ? (
            <span className="text-xs text-slate-400">ไม่มี [Critical] ทริกเกอร์ ใน Drop Zone</span>
          ) : (
            triggersInDrop.map(({ card, idx }) => (
              <button
                key={`crest-eot-${card.id}-${idx}`}
                type="button"
                onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                className={`p-1 rounded-xl border transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                  selectedIdx === idx ? 'border-cyan-400 bg-cyan-500/20 scale-105' : 'border-slate-700'
                }`}
              >
                <CardView card={card} size="xs" selectionCardView />
                <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate">{card.name}</span>
                <span className="text-[8px] text-amber-300">G{card.grade} · S+{(card.shield || 0).toLocaleString()}</span>
              </button>
            ))
          )}
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => onAction({ type: 'KETER_LUARD_CREST_EOT_CONFIRM', dropIndex: undefined })}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
          >
            ไม่เลือก (จบเทิร์น)
          </button>
          <button
            type="button"
            disabled={selectedIdx === null}
            onClick={() => onAction({ type: 'KETER_LUARD_CREST_EOT_CONFIRM', dropIndex: selectedIdx! })}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-xs font-black disabled:opacity-40 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5 inline mr-1" />
            วาง [Critical] ใต้กอง & จบเทิร์น
          </button>
        </div>
      </div>
    );
  }

  return null;
};
