import React, { useState, useEffect } from 'react';
import { Card, CostStep, GameAction, PendingFieldRcCall, ResolvedCostSelection, RoomState, UnitZone } from '../types/game';
import { CardView } from './CardView';
import {
  TwoStepCostView,
  TwoStepProgressBar,
  useTwoStepCost,
} from './TwoStepCostShell';
import {
  areDistinctSoulCards,
  countDistinctSoulNames,
  getCbDiscountForSource,
  hasCyberDragonClanOrName,
  isCyberDragonName,
  isGoAheadMikani,
  isSentinelCard,
} from '../utils/gameLogic';
import { Sparkles, Check, Cpu, Flame, X, Coins, ArrowRight } from 'lucide-react';

interface CyberSkillsModalProps {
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

type ZoneSource = 'DECK' | 'DROP' | 'BIND';

export const CyberSkillsModal: React.FC<CyberSkillsModalProps> = ({
  roomState,
  myPlayerId,
  onAction,
  onPickRcOnField,
}) => {
  const me = roomState.players[myPlayerId];

  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [selectedSource, setSelectedSource] = useState<ZoneSource>('DROP');
  const [selectedRcZone, setSelectedRcZone] = useState<UnitZone>('RC_FRONT_LEFT');

  // Rampage Attack states
  const [rampageSoulIndices, setRampageSoulIndices] = useState<number[]>([]);
  const [rampageFlipGIdx, setRampageFlipGIdx] = useState<number>(-1);
  const [rampageHandIdx, setRampageHandIdx] = useState<number>(-1);
  const [rampageBindToSoulIdx, setRampageBindToSoulIdx] = useState<number | undefined>(undefined);
  const [rampageCalls, setRampageCalls] = useState<{ source: ZoneSource; index: number; card: Card; targetRcZone: UnitZone }[]>([]);

  // Crest Recycle states
  const [crestBottomIdx, setCrestBottomIdx] = useState<number | null>(null);
  const [crestSoulIdx, setCrestSoulIdx] = useState<number | null>(null);

  // Nachster SB2 states
  const [nachsterSoulIndices, setNachsterSoulIndices] = useState<number[]>([]);
  const [cyberFreeStrideIndices, setCyberFreeStrideIndices] = useState<number[]>([]);
  const [inlineCost, setInlineCost] = useState<ResolvedCostSelection>({});

  const pTop7 = roomState.pendingCyberTop7?.playerId === myPlayerId ? roomState.pendingCyberTop7 : null;
  const pCyberFreeStride = roomState.pendingCyberEndFreeStride?.playerId === myPlayerId ? roomState.pendingCyberEndFreeStride : null;
  const pEndStride = roomState.pendingCyberEndOnStride?.playerId === myPlayerId ? roomState.pendingCyberEndOnStride : null;
  const pSoulCall = roomState.pendingCyberSoulCall?.playerId === myPlayerId ? roomState.pendingCyberSoulCall : null;
  const pTwinCall = roomState.pendingCyberTwinCall?.playerId === myPlayerId ? roomState.pendingCyberTwinCall : null;
  const pJorm = roomState.pendingCyberJormungandrCall?.playerId === myPlayerId ? roomState.pendingCyberJormungandrCall : null;
  const pRampagePlace = roomState.pendingChimeratechRampagePlace?.playerId === myPlayerId ? roomState.pendingChimeratechRampagePlace : null;
  const pRampageAtk = roomState.pendingChimeratechRampageAttack?.playerId === myPlayerId ? roomState.pendingChimeratechRampageAttack : null;
  const pEternalSun = roomState.pendingEternalSunOrder?.playerId === myPlayerId ? roomState.pendingEternalSunOrder : null;
  const pEternalSunDiscard = roomState.pendingEternalSunDiscard?.playerId === myPlayerId ? roomState.pendingEternalSunDiscard : null;
  const pEternalLightCc = roomState.pendingCyberEternalLightCc?.playerId === myPlayerId ? roomState.pendingCyberEternalLightCc : null;
  const pMegafleetAtk = roomState.pendingMegafleetAttack?.playerId === myPlayerId ? roomState.pendingMegafleetAttack : null;
  const pCyberTwinAtk = roomState.pendingCyberTwinAttack?.playerId === myPlayerId ? roomState.pendingCyberTwinAttack : null;
  const pCrestRecycle = roomState.pendingCyberEndCrestRecycle?.playerId === myPlayerId ? roomState.pendingCyberEndCrestRecycle : null;
  const pNachster = roomState.pendingNachsterCall?.playerId === myPlayerId ? roomState.pendingNachsterCall : null;
  const pMikaniSc = roomState.pendingMikaniAutoSc?.playerId === myPlayerId ? roomState.pendingMikaniAutoSc : null;
  const pMikaniAct = roomState.pendingMikaniAct?.playerId === myPlayerId ? roomState.pendingMikaniAct : null;

  const pTop7Key = pTop7 ? `${pTop7.top7Cards.length}` : '';
  const pCyberFreeStrideActive = Boolean(pCyberFreeStride);
  const pEndStrideActive = Boolean(pEndStride);
  const pSoulCallIdx = pSoulCall ? pSoulCall.soulIndex : -1;
  const pTwinCallActive = Boolean(pTwinCall);
  const pJormZone = pJorm?.zone ?? '';
  const pMegafleetAtkZone = pMegafleetAtk?.attackerZone ?? '';
  const pCrestRecycleActive = Boolean(pCrestRecycle);
  const pRampagePlaceActive = Boolean(pRampagePlace);
  const pEternalSunActive = Boolean(pEternalSun);
  const pRampageAtkActive = Boolean(pRampageAtk);
  const pNachsterZone = pNachster?.zone ?? '';
  const pMikaniActZone = pMikaniAct?.zone ?? '';

  const activePromptKey = pTop7
    ? 'TOP7'
    : pCyberFreeStride
      ? 'CYBER_FREE_STRIDE'
      : pEndStride
        ? 'END_STRIDE'
        : pSoulCall
          ? `SOUL_CALL_${pSoulCallIdx}`
          : pTwinCall
            ? 'TWIN_CALL'
            : pJorm
              ? `JORM_${pJormZone}`
              : pRampagePlace
                ? 'RAMPAGE_PLACE'
                : pRampageAtk
                  ? 'RAMPAGE_ATK'
                  : pEternalSun
                    ? 'ETERNAL_SUN'
                    : pEternalSunDiscard
                      ? `ETERNAL_SUN_DISC_${pEternalSunDiscard.remainingPicks}`
                      : pEternalLightCc
                        ? 'ETERNAL_LIGHT_CC'
                        : pMegafleetAtk
                          ? `MEGA_${pMegafleetAtkZone}`
                          : pCyberTwinAtk
                            ? 'CYBER_TWIN_ATK'
                            : pCrestRecycle
                              ? 'CREST_RECYCLE'
                              : pNachster
                                ? `NACHSTER_${pNachsterZone}`
                                : pMikaniSc
                                  ? 'MIKANI_SC'
                                  : pMikaniAct
                                    ? `MIKANI_ACT_${pMikaniActZone}`
                                    : null;

  const endStrideCb = me ? Math.max(0, 1 - getCbDiscountForSource(me, 'VANGUARD')) : 1;
  const rampagePlaceCb = me ? Math.max(0, 1 - getCbDiscountForSource(me, 'VANGUARD')) : 1;
  const activePromptHasCost = Boolean(
    me &&
      ((pEndStride && endStrideCb > 0) ||
        pSoulCall ||
        pTwinCall ||
        (pRampagePlace && rampagePlaceCb > 0) ||
        pRampageAtk ||
        pMegafleetAtk ||
        pNachster)
  );
  const { step: modalStep, goToSkill, backToCost } = useTwoStepCost(
    Boolean(activePromptKey),
    activePromptHasCost,
    activePromptKey
  );

  useEffect(() => {
    if (!me) return;
    const emptyRc = ALL_RC_ZONES.find((r) => !me.rearguards[r.zone as keyof typeof me.rearguards])?.zone || 'RC_FRONT_LEFT';
    setSelectedRcZone(emptyRc);
    setSelectedIdx(null);
    setInlineCost({});

    if (!activePromptKey) {
      setCyberFreeStrideIndices([]);
    }

    if (pTop7) {
      const idx = pTop7.top7Cards.findIndex((c) => c.cardType === 'NORMAL_UNIT' && isCyberDragonName(c));
      setSelectedIdx(idx !== -1 ? idx : null);
    } else if (pCyberFreeStrideActive) {
      const defaults = me.drop
        .map((c, idx) => ({ c, idx }))
        .filter((x) => x.c.cardType === 'NORMAL_UNIT' && hasCyberDragonClanOrName(x.c))
        .slice(0, 2)
        .map((x) => x.idx);
      setCyberFreeStrideIndices(defaults);
    } else if (pEndStride) {
      const idx = me.drop.findIndex((c) => hasCyberDragonClanOrName(c) && c.cardType !== 'G_UNIT' && c.cardType !== 'CREST');
      setSelectedIdx(idx !== -1 ? idx : null);
    } else if (pSoulCall) {
      const other = me.soul.findIndex((_, i) => i !== pSoulCall.soulIndex);
      setSelectedIdx(other !== -1 ? other : null);
    } else if (pTwinCall) {
      const idx = me.bindZone.findIndex((c) => !isSentinelCard(c));
      setSelectedIdx(idx !== -1 ? idx : null);
    } else if (pJorm) {
      const idx = me.drop.findIndex((c) => hasCyberDragonClanOrName(c));
      setSelectedIdx(idx !== -1 ? idx : null);
    } else if (pMegafleetAtk) {
      const idx = me.drop.findIndex(
        (c) => (c.cardType === 'NORMAL_UNIT' || c.cardType === 'TRIGGER_UNIT') && hasCyberDragonClanOrName(c)
      );
      setSelectedIdx(idx !== -1 ? idx : null);
    } else if (pCrestRecycle) {
      const firstCyberIdx = me.drop.findIndex((c) => isCyberDragonName(c));
      setCrestBottomIdx(firstCyberIdx !== -1 ? firstCyberIdx : null);
      const otherSoulIdx = firstCyberIdx !== -1 ? me.drop.findIndex((_, i) => i !== firstCyberIdx) : -1;
      setCrestSoulIdx(otherSoulIdx !== -1 ? otherSoulIdx : null);
    } else if (pRampagePlace) {
      const isChim = (c: Card) => c.name.includes('คิเมราเทค') && c.cardType !== 'G_UNIT';
      const dIdx = me.drop.findIndex(isChim);
      const bIdx = me.bindZone.findIndex(isChim);
      const dkIdx = me.deck.findIndex(isChim);
      if (dIdx !== -1) {
        setSelectedSource('DROP');
        setSelectedIdx(dIdx);
      } else if (bIdx !== -1) {
        setSelectedSource('BIND');
        setSelectedIdx(bIdx);
      } else if (dkIdx !== -1) {
        setSelectedSource('DECK');
        setSelectedIdx(dkIdx);
      }
    } else if (pEternalSun) {
      const vgGrade = me.vanguard?.card.grade || 0;
      const isOk = (c: Card) => c.cardType === 'NORMAL_UNIT' && isCyberDragonName(c) && c.grade <= vgGrade;
      const dIdx = me.drop.findIndex(isOk);
      const bIdx = me.bindZone.findIndex(isOk);
      if (dIdx !== -1) {
        setSelectedSource('DROP');
        setSelectedIdx(dIdx);
      } else if (bIdx !== -1) {
        setSelectedSource('BIND');
        setSelectedIdx(bIdx);
      }
    } else if (pRampageAtk) {
      const seen = new Set<string>();
      const autoSoul: number[] = [];
      me.soul.forEach((c, i) => {
        if (autoSoul.length < 2 && (isGoAheadMikani(c) || !seen.has(c.name))) {
          if (!isGoAheadMikani(c)) seen.add(c.name);
          autoSoul.push(i);
        }
      });
      setRampageSoulIndices(autoSoul);
      setRampageFlipGIdx((me.gZone || []).findIndex((c) => !c.isFaceUp));
      setRampageHandIdx(me.hand.findIndex((c) => isCyberDragonName(c)));
      setRampageBindToSoulIdx(me.bindZone.length > 0 ? 0 : undefined);
      setRampageCalls([]);
    } else if (pNachster) {
      setNachsterSoulIndices(me.soul.length >= 2 ? [0, 1] : []);
      const vgGrade = me.vanguard?.card.grade || 0;
      const dIdx = me.drop.findIndex(
        (c) => c.cardType === 'NORMAL_UNIT' && isCyberDragonName(c) && c.grade <= vgGrade
      );
      setSelectedIdx(dIdx !== -1 ? dIdx : null);
    } else if (pMikaniAct) {
      const g3MikaniIdx = me.soul.findIndex((c) => c.grade === 3 && c.name.includes('มิคานิ'));
      setSelectedIdx(g3MikaniIdx !== -1 ? g3MikaniIdx : null);
      setSelectedRcZone(pMikaniAct.zone !== 'VC' ? pMikaniAct.zone : emptyRc);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    pTop7Key,
    pCyberFreeStrideActive,
    pEndStrideActive,
    pSoulCallIdx,
    pTwinCallActive,
    pJormZone,
    pMegafleetAtkZone,
    pCrestRecycleActive,
    pRampagePlaceActive,
    pEternalSunActive,
    pRampageAtkActive,
    pNachsterZone,
    pMikaniActZone,
    myPlayerId,
  ]);

  if (!me) return null;

  const renderRcSelector = (title: string = 'เลือกช่อง RC ปลายทาง:') => {
    if (onPickRcOnField) return null;
    return (
      <div className="space-y-1.5 border-t border-white/10 pt-2">
        <span className="text-xs font-bold text-emerald-300 block">{title}</span>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ALL_RC_ZONES.map((opt) => {
            const occ = me.rearguards[opt.zone as keyof typeof me.rearguards];
            const active = selectedRcZone === opt.zone;
            return (
              <button
                key={opt.zone}
                type="button"
                onClick={() => setSelectedRcZone(opt.zone)}
                className={`p-2 rounded-xl border text-left text-xs cursor-pointer flex items-center gap-2 ${
                  active
                    ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200 ring-2 ring-emerald-400'
                    : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600'
                }`}
              >
                {occ && (
                  <div className="shrink-0">
                    <CardView card={occ.card} unit={occ} size="xs" selectionCardView />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{opt.label}</div>
                  <div className="text-[9px] text-slate-300 truncate">
                    {occ ? `ทับ ${occ.card.name}` : 'ช่องว่าง'}
                  </div>
                  {occ && (
                    <div className="text-[8px] text-slate-400">
                      G{occ.card.grade}{(occ.card.shield || 0) > 0 ? ` · S+${(occ.card.shield || 0).toLocaleString()}` : ''}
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

  // 1. Eternal Light Top 7 on Ride
  if (pTop7) {
    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-cyan-950/45 to-slate-950 border-2 border-cyan-500 rounded-3xl p-5 max-w-2xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-cyan-300 flex items-center gap-2">
              <Cpu className="w-5 h-5" /> จักรกลแสงนิรันดร์ ไซเบอร์ ดราก้อน — เปิด 7 ใบบนสุด
            </h3>
            <p className="text-[11px] text-slate-300 mt-1">
              เลือกนอมอลยูนิตที่มี &quot;ไซเบอร์ ดราก้อน&quot; ในชื่อ 1 ใบนำขึ้นมือ (ที่เหลือกลับเข้ากองแล้วสับ)
            </p>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
            {pTop7.top7Cards.map((card, idx) => {
              const ok = card.cardType === 'NORMAL_UNIT' && isCyberDragonName(card);
              const chosen = selectedIdx === idx;
              return (
                <div
                  key={`cyber-top7-${card.id}-${idx}`}
                  onClick={() => ok && setSelectedIdx(chosen ? null : idx)}
                  className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center ${
                    !ok
                      ? 'opacity-35 grayscale border-slate-800 cursor-not-allowed'
                      : chosen
                        ? 'border-cyan-400 bg-cyan-500/25 ring-2 ring-cyan-400 scale-105 cursor-pointer'
                        : 'border-slate-800 bg-slate-900 cursor-pointer hover:border-cyan-400'
                  }`}
                >
                  <CardView card={card} size="sm" selectionCardView />
                  <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                </div>
              );
            })}
          </div>
          <div className="flex gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => onAction({ type: 'CYBER_TOP7_CONFIRM' })}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
            >
              ไม่เลือก & สับกอง
            </button>
            <button
              type="button"
              disabled={selectedIdx === null}
              onClick={() => onAction({ type: 'CYBER_TOP7_CONFIRM', chosenTopIndex: selectedIdx ?? undefined })}
              className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                selectedIdx !== null
                  ? 'bg-gradient-to-r from-cyan-500 to-sky-500 text-slate-950 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Check className="w-4 h-4 stroke-[3]" /> นำขึ้นมือ
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 1b. Cyber End Dragon Free Stride at start of Ride Phase (Return 2 Normal Cyber Dragon from Drop to bottom)
  if (pCyberFreeStride) {
    const eligibleDrop = me.drop
      .map((card, idx) => ({ card, idx }))
      .filter(({ card }) => card.cardType === 'NORMAL_UNIT' && hasCyberDragonClanOrName(card));

    const toggleFreeStrideDrop = (idx: number) => {
      setCyberFreeStrideIndices((prev) => {
        if (prev.includes(idx)) return prev.filter((i) => i !== idx);
        if (prev.length >= 2) return [...prev.slice(1), idx];
        return [...prev, idx];
      });
    };

    const validSelectedIndices = cyberFreeStrideIndices.filter((idx) =>
      eligibleDrop.some((item) => item.idx === idx)
    );
    const canConfirmFreeStride = validSelectedIndices.length === 2;

    return (
      <div className="fixed inset-0 z-50 bg-slate-950/92 flex items-center justify-center p-3 sm:p-4">
        <div className="w-full max-w-2xl bg-slate-900 border-2 border-cyan-400/75 rounded-2xl p-4 sm:p-5 shadow-2xl flex flex-col gap-3 max-h-[92vh] overflow-y-auto text-white">
          <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center shrink-0">
                <Cpu className="w-5 h-5 text-cyan-300" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-300 block">
                  Brandt Gate · [AUTO][VC]
                </span>
                <h3 className="text-sm sm:text-base font-black leading-tight rainbow-card-name truncate">
                  มังกรจักรกลแห่งจุดจบ ไซเบอร์ เอนด์ ดราก้อน (Free Stride)
                </h3>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <p className="text-xs text-slate-200">
              นำ Normal Unit ที่มี &lt;ไซเบอร์ ดราก้อน&gt; ในชื่อ/เผ่า จาก Drop Zone{' '}
              <strong className="text-amber-300">2 ใบ</strong> วางไว้ใต้กองการ์ด เพื่อ{' '}
              <strong className="text-cyan-300">[STRIDE] ฟรี</strong> ในเทิร์นนี้ ({validSelectedIndices.length}/2):
            </p>

            {eligibleDrop.length < 2 ? (
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
                มี Normal Unit &lt;ไซเบอร์ ดราก้อน&gt; ใน Drop Zone ไม่ครบ 2 ใบ
              </div>
            ) : (
              <div className="flex flex-wrap gap-2 p-2 rounded-xl bg-slate-950/75 border border-slate-800 max-h-48 overflow-y-auto">
                {eligibleDrop.map(({ card, idx }) => {
                  const chosen = validSelectedIndices.includes(idx);
                  return (
                    <button
                      key={`free-stride-drop-${card.id}-${idx}`}
                      type="button"
                      onClick={() => toggleFreeStrideDrop(idx)}
                      className={`relative flex flex-col items-center gap-1 p-1 rounded-xl border transition-all cursor-pointer ${
                        chosen ? 'border-cyan-400 bg-cyan-500/20 scale-105' : 'border-slate-700 hover:border-cyan-400/60'
                      }`}
                    >
                      <CardView card={card} size="xs" selectionCardView />
                      <span className="text-[9px] font-bold text-slate-100 max-w-[74px] truncate">{card.name}</span>
                      <span className="text-[9px] font-bold px-1 rounded bg-slate-800 text-slate-300">
                        G{card.grade} · S+{(card.shield || 0).toLocaleString()}
                      </span>
                      {chosen && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cyan-400 text-slate-950 flex items-center justify-center shadow">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => onAction({ type: 'CYBER_END_FREE_STRIDE_CONFIRM', confirm: false })}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
              >
                ไม่ใช้สไตรด์ฟรี
              </button>
              <button
                type="button"
                disabled={!canConfirmFreeStride}
                onClick={() =>
                  onAction({
                    type: 'CYBER_END_FREE_STRIDE_CONFIRM',
                    confirm: true,
                    dropIndices: validSelectedIndices,
                  })
                }
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-400 text-slate-950 text-xs font-black disabled:opacity-40 cursor-pointer"
              >
                วางใต้กอง 2 ใบ &amp; เปิด Stride ฟรี!
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. Cyber End Dragon On-Stride Call from Drop
  if (pEndStride) {
    const candidates = me.drop
      .map((card, idx) => ({ card, idx }))
      .filter(({ card }) => hasCyberDragonClanOrName(card) && card.cardType !== 'G_UNIT' && card.cardType !== 'CREST');
    const effCb = Math.max(0, 1 - getCbDiscountForSource(me, 'VANGUARD'));
    const endStrideSteps: CostStep[] = effCb > 0 ? [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }] : [];

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-cyan-950/45 to-slate-950 border-2 border-cyan-500 rounded-3xl p-5 max-w-2xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-cyan-300">ไซเบอร์ เอนด์ ดราก้อน [AUTO][VC] เมื่อ Stride!</h3>
            <p className="text-[11px] text-slate-300 mt-1">
              COST[{(me.cbDiscountHeartThisTurn || 0) > 0 ? 'CB(0) (ลดค่า CB(1) จาก มหาสุริยัน!)' : `CB(${effCb})`}]: คอล &lt;ไซเบอร์ ดราก้อน&gt; 1 ใบจาก Drop ลง RC (+5,000 Power &amp; จั่วเมื่อออกจาก RC ด้วยสกิลคุณ)
            </p>
          </div>
          <TwoStepProgressBar step={modalStep} hasCost={effCb > 0} />
          {modalStep === 'COST' && effCb > 0 ? (
            <TwoStepCostView
              player={me}
              steps={endStrideSteps}
              value={inlineCost}
              onChange={setInlineCost}
              onProceedToSkill={goToSkill}
              onCancel={() => onAction({ type: 'CYBER_END_ON_STRIDE_CONFIRM' })}
              cancelLabel="ไม่ใช้สกิล"
              accentClass="from-cyan-500 to-sky-500 text-slate-950"
            />
          ) : (
            <>
              <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                {candidates.map(({ card, idx }) => (
                  <div
                    key={`end-stride-${card.id}-${idx}`}
                    onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                    className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                      selectedIdx === idx
                        ? 'border-cyan-400 bg-cyan-500/25 ring-2 ring-cyan-400 scale-105'
                        : 'border-slate-800 bg-slate-900 hover:border-cyan-400'
                    }`}
                  >
                    <CardView card={card} size="sm" selectionCardView />
                    <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                  </div>
                ))}
              </div>
              {selectedIdx !== null && renderRcSelector()}
              <div className="flex gap-2 pt-2 border-t border-white/10">
                {effCb > 0 && (
                  <button
                    type="button"
                    onClick={backToCost}
                    className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                  >
                    ◀ แก้ไขคอสท์
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onAction({ type: 'CYBER_END_ON_STRIDE_CONFIRM' })}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ไม่ใช้สกิล
                </button>
                <button
                  type="button"
                  disabled={selectedIdx === null}
                  onClick={() => {
                    if (selectedIdx === null) return;
                    const costSnap = { ...inlineCost };
                    if (onPickRcOnField) {
                      const idx = selectedIdx;
                      const card = me.drop[idx];
                      onPickRcOnField({
                        title: `เลือกช่อง RC บนสนามเพื่อคอล ${card?.name || 'การ์ด'} (+5,000 Power)`,
                        subtitle: 'ไซเบอร์ เอนด์ ดราก้อน [AUTO][VC] เมื่อ Stride',
                        selectedCard: card,
                        highlightVariant: 'CALL',
                        onSelectZone: (zone) =>
                          onAction({
                            type: 'CYBER_END_ON_STRIDE_CONFIRM',
                            dropIndex: idx,
                            targetRcZone: zone,
                            paidCost: costSnap,
                          }),
                        onCancel: () => {},
                      });
                      return;
                    }
                    onAction({
                      type: 'CYBER_END_ON_STRIDE_CONFIRM',
                      dropIndex: selectedIdx ?? undefined,
                      targetRcZone: selectedRcZone,
                      paidCost: costSnap,
                    });
                  }}
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                    selectedIdx !== null
                      ? 'bg-gradient-to-r from-cyan-500 to-sky-500 text-slate-950 cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[3]" />{' '}
                  {!onPickRcOnField ? 'คอลลง RC' : 'เลือกช่อง RC บนสนาม'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // 3. Eternal Light Cyber Dragon Soul Call on Stride
  if (pSoulCall) {
    const otherSoulCards = me.soul
      .map((card, idx) => ({ card, idx }))
      .filter(({ idx }) => idx !== pSoulCall.soulIndex);
    const handleCancelSoulCall = () =>
      onAction({ type: 'CYBER_SOUL_CALL_CONFIRM', confirm: false });
    return (
      <div
        onClick={handleCancelSoulCall}
        className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="bg-gradient-to-b from-slate-900 via-indigo-950/45 to-slate-950 border-2 border-indigo-400 rounded-3xl p-4 sm:p-5 max-w-xl w-full shadow-2xl flex flex-col gap-3 text-white max-h-[88vh] overflow-hidden"
        >
          <div className="shrink-0 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-black text-indigo-300">
                {pSoulCall.card.name} [AUTO][Soul] 1/Turn
              </h3>
              <p className="text-[11px] text-slate-300 mt-1">
                {modalStep === 'COST'
                  ? 'ขั้นตอน 1/2: จ่าย COST[SB(1)] การ์ดอื่นในโซล 1 ใบ'
                  : 'ขั้นตอน 2/2: เลือกช่อง RC เพื่อคอลการ์ดนี้จากโซลลงสนาม!'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCancelSoulCall}
              aria-label="ปิดและไม่ใช้สกิล"
              className="shrink-0 w-8 h-8 rounded-full bg-slate-800/90 hover:bg-slate-700 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <TwoStepProgressBar step={modalStep} hasCost={true} />
          {modalStep === 'COST' ? (
            <>
              <div className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-1">
                <div className="rounded-2xl border border-amber-500/35 bg-slate-950/80 p-3 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-black text-amber-300">
                    <Coins className="w-4 h-4" />
                    <span>เลือกการ์ดอื่นใน Soul 1 ใบเพื่อ SB(1):</span>
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                    {otherSoulCards.map(({ card, idx }) => (
                      <div
                        key={`soul-sb-${card.id}-${idx}`}
                        onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                        className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                          selectedIdx === idx
                            ? 'border-amber-400 bg-amber-500/25 ring-2 ring-amber-400 scale-105'
                            : 'border-slate-800 bg-slate-900 hover:border-amber-400'
                        }`}
                      >
                        <CardView card={card} size="sm" selectionCardView />
                        <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="shrink-0 flex gap-2 pt-2.5 border-t border-white/10">
                <button
                  type="button"
                  onClick={handleCancelSoulCall}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ไม่ใช้สกิล
                </button>
                <button
                  type="button"
                  disabled={selectedIdx === null}
                  onClick={goToSkill}
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                    selectedIdx !== null
                      ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <span>ยืนยันจ่ายคอสท์</span>
                  <ArrowRight className="w-4 h-4" />
                  <span>เลือกใช้สกิล</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-1">
                <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-slate-950/75 border border-indigo-400/30">
                  <CardView card={pSoulCall.card} size="sm" selectionCardView />
                  <div className="text-xs text-slate-200">
                    <div className="font-black text-indigo-300">{pSoulCall.card.name}</div>
                    <div className="text-[11px] text-slate-300 mt-0.5">
                      พร้อมคอลจากโซลลงช่อง RC (จ่าย SB(1) เรียบร้อยแล้ว)
                    </div>
                  </div>
                </div>
                {renderRcSelector()}
              </div>
              <div className="shrink-0 flex gap-2 pt-2.5 border-t border-white/10">
                <button
                  type="button"
                  onClick={backToCost}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ◀ แก้ไขคอสท์
                </button>
                <button
                  type="button"
                  onClick={handleCancelSoulCall}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  disabled={selectedIdx === null}
                  onClick={() => {
                    if (selectedIdx === null) return;
                    if (onPickRcOnField) {
                      const otherIdx = selectedIdx;
                      const card = pSoulCall.card;
                      onPickRcOnField({
                        title: `เลือกช่อง RC บนสนามเพื่อคอล ${card.name}`,
                        subtitle: 'คอลจาก Soul [AUTO][Soul]',
                        selectedCard: card,
                        highlightVariant: 'CALL',
                        onSelectZone: (zone) =>
                          onAction({
                            type: 'CYBER_SOUL_CALL_CONFIRM',
                            confirm: true,
                            otherSoulIndex: otherIdx,
                            targetRcZone: zone,
                            paidCost: { sbIndices: [otherIdx] },
                          }),
                        onCancel: () => {},
                      });
                      return;
                    }
                    onAction({
                      type: 'CYBER_SOUL_CALL_CONFIRM',
                      confirm: true,
                      otherSoulIndex: selectedIdx ?? undefined,
                      targetRcZone: selectedRcZone,
                      paidCost: { sbIndices: [selectedIdx] },
                    });
                  }}
                  className="flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 bg-gradient-to-r from-indigo-500 to-cyan-500 text-white cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[3]" />{' '}
                  {!onPickRcOnField ? 'คอลลง RC' : 'เลือกช่อง RC บนสนาม'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // 4. Cyber Twin Dragon Bind -> Hand
  if (pTwinCall) {
    const candidates = me.bindZone
      .map((card, idx) => ({ card, idx }))
      .filter(({ card }) => !isSentinelCard(card));
    const twinSteps: CostStep[] = [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }];
    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-purple-950/45 to-slate-950 border-2 border-purple-400 rounded-3xl p-5 max-w-xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-purple-300">ไซเบอร์ ทวิน ดราก้อน [AUTO][RC]</h3>
            <p className="text-[11px] text-slate-300 mt-1">
              COST[CB(1)]: เลือกการ์ดที่ไม่ใช่ Sentinel จาก Bind Zone ไม่เกิน 1 ใบนำขึ้นมือ
            </p>
          </div>
          <TwoStepProgressBar step={modalStep} hasCost={true} />
          {modalStep === 'COST' ? (
            <TwoStepCostView
              player={me}
              steps={twinSteps}
              value={inlineCost}
              onChange={setInlineCost}
              onProceedToSkill={goToSkill}
              onCancel={() => onAction({ type: 'CYBER_TWIN_CALL_CONFIRM' })}
              cancelLabel="ไม่ใช้สกิล"
              accentClass="from-purple-500 to-pink-500 text-white"
            />
          ) : (
            <>
              <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                {candidates.map(({ card, idx }) => (
                  <div
                    key={`twin-bind-${card.id}-${idx}`}
                    onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                    className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                      selectedIdx === idx
                        ? 'border-purple-400 bg-purple-500/25 ring-2 ring-purple-400 scale-105'
                        : 'border-slate-800 bg-slate-900 hover:border-purple-400'
                    }`}
                  >
                    <CardView card={card} size="sm" selectionCardView />
                    <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={backToCost}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ◀ แก้ไขคอสท์
                </button>
                <button
                  type="button"
                  onClick={() => onAction({ type: 'CYBER_TWIN_CALL_CONFIRM' })}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  disabled={selectedIdx === null}
                  onClick={() => onAction({ type: 'CYBER_TWIN_CALL_CONFIRM', bindIndex: selectedIdx ?? undefined, paidCost: inlineCost })}
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                    selectedIdx !== null
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[3]" /> นำขึ้นมือ
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // 5. Cyber Jormungandr Drop Bind -> +10,000
  if (pJorm) {
    const candidates = me.drop
      .map((card, idx) => ({ card, idx }))
      .filter(({ card }) => hasCyberDragonClanOrName(card));
    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-emerald-950/45 to-slate-950 border-2 border-emerald-400 rounded-3xl p-5 max-w-xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-emerald-300">ไซเบอร์ จอร์มุงการ์ดร์ [AUTO][RC]</h3>
            <p className="text-[11px] text-slate-300 mt-1">
              COST[ไบนด์ &lt;ไซเบอร์ ดราก้อน&gt; 1 ใบจาก Drop]: ยูนิตนี้ได้รับ [Power]+10,000 จนจบเทิร์น!
            </p>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
            {candidates.map(({ card, idx }) => (
              <div
                key={`jorm-drop-${card.id}-${idx}`}
                onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                  selectedIdx === idx
                    ? 'border-emerald-400 bg-emerald-500/25 ring-2 ring-emerald-400 scale-105'
                    : 'border-slate-800 bg-slate-900 hover:border-emerald-400'
                }`}
              >
                <CardView card={card} size="sm" selectionCardView />
                <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => onAction({ type: 'CYBER_JORMUNGANDR_CONFIRM', zone: pJorm.zone })}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
            >
              ไม่ใช้สกิล
            </button>
            <button
              type="button"
              disabled={selectedIdx === null}
              onClick={() =>
                onAction({
                  type: 'CYBER_JORMUNGANDR_CONFIRM',
                  dropIndex: selectedIdx ?? undefined,
                  zone: pJorm.zone,
                })
              }
              className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                selectedIdx !== null
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Check className="w-4 h-4 stroke-[3]" /> ไบนด์ & +10,000 Power
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 6. Chimeratech Rampage Place GB2 Call
  if (pRampagePlace) {
    const isChim = (c: Card) => c.name.includes('คิเมราเทค') && c.cardType !== 'G_UNIT' && c.cardType !== 'CREST';
    const deckCands = me.deck.map((card, idx) => ({ card, idx })).filter(({ card }) => isChim(card));
    const dropCands = me.drop.map((card, idx) => ({ card, idx })).filter(({ card }) => isChim(card));
    const bindCands = me.bindZone.map((card, idx) => ({ card, idx })).filter(({ card }) => isChim(card));
    const activeList = selectedSource === 'DECK' ? deckCands : selectedSource === 'DROP' ? dropCands : bindCands;
    const effCb = Math.max(0, 1 - getCbDiscountForSource(me, 'VANGUARD'));
    const placeSteps: CostStep[] = effCb > 0 ? [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }] : [];

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-rose-950/45 to-slate-950 border-2 border-rose-500 rounded-3xl p-5 max-w-2xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-rose-300">คิเมราเทค แรมเพจ ดราก้อน [AUTO][VC][GB2] เมื่อลงสนาม!</h3>
            <p className="text-[11px] text-slate-300 mt-1">
              COST[{(me.cbDiscountVgThisTurn || 0) > 0 ? 'CB(0) (ลดค่า CB(1) จาก มหาสุริยัน!)' : `CB(${effCb})`}]: ค้นหาการ์ดที่มี &quot;คิเมราเทค&quot; จาก Deck / Drop / Bind <span className="text-amber-300 font-bold">ได้ไม่เกิน 1 ใบเท่านั้น</span> คอลลง RC ทั้งคู่ได้รับ [Power]+5,000 จนจบเทิร์น!
            </p>
          </div>
          <TwoStepProgressBar step={modalStep} hasCost={effCb > 0} />
          {modalStep === 'COST' && effCb > 0 ? (
            <TwoStepCostView
              player={me}
              steps={placeSteps}
              value={inlineCost}
              onChange={setInlineCost}
              onProceedToSkill={goToSkill}
              onCancel={() => onAction({ type: 'CHIMERATECH_RAMPAGE_PLACE_CONFIRM' })}
              cancelLabel="ไม่ใช้สกิล"
              accentClass="from-rose-500 to-amber-500 text-white"
            />
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2">
                {(['DROP', 'BIND', 'DECK'] as ZoneSource[]).map((src) => {
                  const count = src === 'DROP' ? dropCands.length : src === 'BIND' ? bindCands.length : deckCands.length;
                  return (
                    <button
                      key={src}
                      type="button"
                      onClick={() => {
                        setSelectedSource(src);
                        setSelectedIdx(null);
                      }}
                      className={`py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                        selectedSource === src ? 'bg-rose-500/25 border-rose-400 text-rose-200' : 'bg-slate-900 border-slate-700 text-slate-300'
                      }`}
                    >
                      {src} ({count})
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                {activeList.length === 0 ? (
                  <div className="text-xs text-slate-500 py-4 px-2">ไม่มีการ์ด &quot;คิเมราเทค&quot; ในโซนนี้</div>
                ) : (
                  activeList.map(({ card, idx }) => (
                    <div
                      key={`rampage-place-${selectedSource}-${card.id}-${idx}`}
                      onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                      className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                        selectedIdx === idx
                          ? 'border-rose-400 bg-rose-500/25 ring-2 ring-rose-400 scale-105'
                          : 'border-slate-800 bg-slate-900 hover:border-rose-400'
                      }`}
                    >
                      <CardView card={card} size="sm" selectionCardView />
                      <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                    </div>
                  ))
                )}
              </div>
              {selectedIdx !== null && renderRcSelector()}
              <div className="flex gap-2 pt-2 border-t border-white/10">
                {effCb > 0 && (
                  <button
                    type="button"
                    onClick={backToCost}
                    className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                  >
                    ◀ แก้ไขคอสท์
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onAction({ type: 'CHIMERATECH_RAMPAGE_PLACE_CONFIRM' })}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ไม่ใช้สกิล
                </button>
                <button
                  type="button"
                  disabled={selectedIdx === null}
                  onClick={() => {
                    if (selectedIdx === null) return;
                    const costSnap = { ...inlineCost };
                    if (onPickRcOnField) {
                      const idx = selectedIdx;
                      const src = selectedSource;
                      const card = (src === 'DECK' ? me.deck : src === 'DROP' ? me.drop : me.bindZone)[idx];
                      onPickRcOnField({
                        title: `เลือกช่อง RC บนสนามเพื่อคอล ${card?.name || 'คิเมราเทค'}`,
                        subtitle: 'คิเมราเทค แรมเพจ ดราก้อน [AUTO][VC][GB2]',
                        selectedCard: card,
                        highlightVariant: 'CALL',
                        onSelectZone: (zone) =>
                          onAction({
                            type: 'CHIMERATECH_RAMPAGE_PLACE_CONFIRM',
                            source: src,
                            sourceIndex: idx,
                            targetRcZone: zone,
                            paidCost: costSnap,
                          }),
                        onCancel: () => {},
                      });
                      return;
                    }
                    onAction({
                      type: 'CHIMERATECH_RAMPAGE_PLACE_CONFIRM',
                      source: selectedSource,
                      sourceIndex: selectedIdx ?? undefined,
                      targetRcZone: selectedRcZone,
                      paidCost: costSnap,
                    });
                  }}
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                    selectedIdx !== null
                      ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-white cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[3]" />{' '}
                  {!onPickRcOnField ? 'คอลลง RC' : 'เลือกช่อง RC บนสนาม'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // 7. Chimeratech Rampage Attack Skill [GB2]
  if (pRampageAtk) {
    const isChim = (c: Card) => c.name.includes('คิเมราเทค') && c.cardType !== 'G_UNIT';
    const allChimChoices: { source: ZoneSource; index: number; card: Card }[] = [
      ...me.drop.map((card, index) => ({ source: 'DROP' as ZoneSource, index, card })).filter((x) => isChim(x.card)),
      ...me.bindZone.map((card, index) => ({ source: 'BIND' as ZoneSource, index, card })).filter((x) => isChim(x.card)),
      ...me.deck.map((card, index) => ({ source: 'DECK' as ZoneSource, index, card })).filter((x) => isChim(x.card)),
    ];

    const toggleSoul = (idx: number) => {
      if (rampageSoulIndices.includes(idx)) {
        setRampageSoulIndices(rampageSoulIndices.filter((i) => i !== idx));
      } else if (rampageSoulIndices.length < 2) {
        const firstCard = rampageSoulIndices.length === 1 ? me.soul[rampageSoulIndices[0]] : null;
        if (firstCard && !areDistinctSoulCards([firstCard, me.soul[idx]])) return;
        setRampageSoulIndices([...rampageSoulIndices, idx]);
      }
    };

    const toggleChimCall = (item: { source: ZoneSource; index: number; card: Card }) => {
      const existsIdx = rampageCalls.findIndex((c) => c.source === item.source && c.index === item.index);
      if (existsIdx !== -1) {
        setRampageCalls(rampageCalls.filter((_, i) => i !== existsIdx));
      } else if (rampageCalls.length < 2) {
        const defaultZone =
          ALL_RC_ZONES.find(
            (r) => !me.rearguards[r.zone as keyof typeof me.rearguards] && !rampageCalls.some((rc) => rc.targetRcZone === r.zone)
          )?.zone ||
          (rampageCalls.length === 0 ? 'RC_FRONT_LEFT' : 'RC_FRONT_RIGHT');
        setRampageCalls([...rampageCalls, { ...item, targetRcZone: defaultZone }]);
      }
    };

    const isRampageCostReady =
      rampageSoulIndices.length === 2 &&
      rampageFlipGIdx !== -1 &&
      rampageHandIdx !== -1;

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-rose-950/45 to-slate-950 border-2 border-rose-500 rounded-3xl p-5 max-w-3xl w-full shadow-2xl flex flex-col gap-3.5 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-rose-300 flex items-center gap-2">
              <Flame className="w-5 h-5" /> คิเมราเทค แรมเพจ ดราก้อน [AUTO][VC][GB2] เมื่อโจมตี
            </h3>
            <p className="text-[11px] text-slate-300 mt-0.5">
              {modalStep === 'COST'
                ? 'ขั้นตอน 1/2 (จ่าย COST): SB(2) ชื่อต่างกัน + หงาย G โซน 1 ใบ + ทิ้ง "ไซเบอร์ ดราก้อน" บนมือ 1 ใบ'
                : 'ขั้นตอน 2/2 (ใช้สกิล): นำ Bind 1 ใบเข้า Soul (ถ้ามี) & คอล "คิเมราเทค" สูงสุด 2 ใบลง RC!'}
            </p>
          </div>
          <TwoStepProgressBar step={modalStep} hasCost={true} />

          {modalStep === 'COST' ? (
            <>
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-amber-300 block">
                  1. เลือก Soul 2 ใบชื่อต่างกัน ({rampageSoulIndices.length}/2 · ชื่อไม่ซ้ำ {countDistinctSoulNames(me.soul)}):
                </span>
                <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                  {me.soul.map((card, idx) => {
                    const chosen = rampageSoulIndices.includes(idx);
                    const firstPicked = rampageSoulIndices.length === 1 ? me.soul[rampageSoulIndices[0]] : null;
                    const blocked = !chosen && Boolean(firstPicked && !areDistinctSoulCards([firstPicked, card]));
                    return (
                      <button
                        key={`r-soul-${card.id}-${idx}`}
                        type="button"
                        disabled={blocked}
                        onClick={() => toggleSoul(idx)}
                        className={`relative shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center ${
                          chosen
                            ? 'border-amber-400 bg-amber-500/25 ring-2 ring-amber-400 scale-105 cursor-pointer'
                            : blocked
                              ? 'border-slate-800/60 bg-slate-950/40 opacity-35 cursor-not-allowed'
                              : 'border-slate-800 bg-slate-900 hover:border-amber-400 cursor-pointer'
                        }`}
                      >
                        <CardView card={card} size="sm" selectionCardView />
                        <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                        {chosen && (
                          <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-black flex items-center justify-center shadow">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-cyan-300 block">2. หงาย G-Zone 1 ใบ:</span>
                  <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                    {(me.gZone || []).map((c, i) =>
                      !c.isFaceUp ? (
                        <button
                          key={`r-g-${c.id}-${i}`}
                          type="button"
                          onClick={() => setRampageFlipGIdx(i)}
                          className={`relative shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                            rampageFlipGIdx === i
                              ? 'border-cyan-400 bg-cyan-500/25 ring-2 ring-cyan-400 scale-105'
                              : 'border-slate-800 bg-slate-900 hover:border-cyan-400'
                          }`}
                        >
                          <CardView card={c} size="sm" selectionCardView />
                          <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{c.name}</span>
                          {rampageFlipGIdx === i && (
                            <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cyan-400 text-black flex items-center justify-center shadow">
                              <Check className="w-3 h-3 stroke-[3]" />
                            </div>
                          )}
                        </button>
                      ) : null
                    )}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-rose-300 block">3. ทิ้ง &quot;ไซเบอร์ ดราก้อน&quot; บนมือ 1 ใบ:</span>
                  <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                    {me.hand.map((c, i) =>
                      isCyberDragonName(c) ? (
                        <button
                          key={`r-hand-${c.id}-${i}`}
                          type="button"
                          onClick={() => setRampageHandIdx(i)}
                          className={`relative shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                            rampageHandIdx === i
                              ? 'border-rose-400 bg-rose-500/25 ring-2 ring-rose-400 scale-105'
                              : 'border-slate-800 bg-slate-900 hover:border-rose-400'
                          }`}
                        >
                          <CardView card={c} size="sm" selectionCardView />
                          <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{c.name}</span>
                          {rampageHandIdx === i && (
                            <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-400 text-black flex items-center justify-center shadow">
                              <Check className="w-3 h-3 stroke-[3]" />
                            </div>
                          )}
                        </button>
                      ) : null
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => onAction({ type: 'CHIMERATECH_RAMPAGE_ATTACK_CONFIRM' })}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ไม่ใช้สกิล
                </button>
                <button
                  type="button"
                  disabled={!isRampageCostReady}
                  onClick={goToSkill}
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                    isRampageCostReady
                      ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-white cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <span>ยืนยันจ่ายคอสท์</span>
                  <ArrowRight className="w-4 h-4" />
                  <span>เลือกใช้สกิล</span>
                </button>
              </div>
            </>
          ) : (
            <>
              {me.bindZone.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-violet-300 block">
                    เลือกการ์ดจาก Bind Zone ไม่เกิน 1 ใบนำเข้า Soul ({rampageBindToSoulIdx !== undefined ? '1/1' : '0/1'}):
                  </span>
                  <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                    {me.bindZone.map((card, idx) => {
                      const chosen = rampageBindToSoulIdx === idx;
                      return (
                        <button
                          key={`r-bind-${card.id}-${idx}`}
                          type="button"
                          onClick={() => setRampageBindToSoulIdx(chosen ? undefined : idx)}
                          className={`relative shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                            chosen
                              ? 'border-violet-400 bg-violet-500/25 ring-2 ring-violet-400 scale-105'
                              : 'border-slate-800 bg-slate-900 hover:border-violet-400'
                          }`}
                        >
                          <CardView card={card} size="sm" selectionCardView />
                          <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-1.5 border-t border-white/10 pt-2">
                <span className="text-xs font-bold text-emerald-300 block">
                  เลือกคอล &quot;คิเมราเทค&quot; สูงสุด 2 ใบจาก Drop / Bind / Deck ({rampageCalls.length}/2):
                </span>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {allChimChoices.map((item) => {
                    const chosen = rampageCalls.some((c) => c.source === item.source && c.index === item.index);
                    return (
                      <div
                        key={`r-call-${item.source}-${item.index}`}
                        onClick={() => toggleChimCall(item)}
                        className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                          chosen ? 'border-emerald-400 bg-emerald-500/25 ring-2 ring-emerald-400' : 'border-slate-800 bg-slate-900'
                        }`}
                      >
                        <CardView card={item.card} size="sm" selectionCardView />
                        <span className="text-[8px] font-black text-amber-300 mt-0.5">{item.source}</span>
                        <span className="text-[9px] text-slate-200 max-w-[80px] truncate">{item.card.name}</span>
                      </div>
                    );
                  })}
                </div>
                {rampageCalls.length > 0 && !onPickRcOnField && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {rampageCalls.map((call, cIdx) => (
                      <div key={`r-dest-${cIdx}`} className="flex items-center justify-between gap-2 bg-slate-950/80 border border-slate-800 rounded-xl p-2 text-xs">
                        <span className="truncate font-bold text-emerald-300">{call.card.name}</span>
                        <select
                          value={call.targetRcZone}
                          onChange={(e) => {
                            const next = [...rampageCalls];
                            next[cIdx] = { ...call, targetRcZone: e.target.value as UnitZone };
                            setRampageCalls(next);
                          }}
                          className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-white"
                        >
                          {ALL_RC_ZONES.map((z) => (
                            <option key={z.zone} value={z.zone}>
                              {z.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={backToCost}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ◀ แก้ไขคอสท์
                </button>
                <button
                  type="button"
                  onClick={() => onAction({ type: 'CHIMERATECH_RAMPAGE_ATTACK_CONFIRM' })}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  disabled={!isRampageCostReady}
                  onClick={() => {
                    const sIndices = [...rampageSoulIndices];
                    const flipG = rampageFlipGIdx;
                    const handI = rampageHandIdx;
                    const bindToSoulI = rampageBindToSoulIdx;
                    const callsSnap = [...rampageCalls];

                    if (onPickRcOnField && callsSnap.length > 0) {
                      const pickNextCall = (callIdx: number, resolvedZones: UnitZone[]) => {
                        const target = callsSnap[callIdx];
                        onPickRcOnField({
                          title: `เลือกช่อง RC บนสนาม (${callIdx + 1}/${callsSnap.length}): ${target.card.name}`,
                          subtitle: 'คิเมราเทค แรมเพจ ดราก้อน [AUTO][VC][GB2]',
                          selectedCard: target.card,
                          excludedZones: resolvedZones,
                          highlightVariant: 'CALL',
                          onSelectZone: (zone) => {
                            const nextZones = [...resolvedZones, zone];
                            if (nextZones.length < callsSnap.length) {
                              pickNextCall(nextZones.length, nextZones);
                            } else {
                              onAction({
                                type: 'CHIMERATECH_RAMPAGE_ATTACK_CONFIRM',
                                soulIndices: sIndices,
                                flipGZoneIndex: flipG,
                                discardHandIndex: handI,
                                bindToSoulIndex: bindToSoulI,
                                callChoices: callsSnap.map((c, idx) => ({
                                  source: c.source,
                                  index: c.index,
                                  targetRcZone: nextZones[idx],
                                })),
                                paidCost: { sbIndices: sIndices },
                              });
                            }
                          },
                          onCancel: () => {},
                        });
                      };
                      pickNextCall(0, []);
                      return;
                    }

                    onAction({
                      type: 'CHIMERATECH_RAMPAGE_ATTACK_CONFIRM',
                      soulIndices: sIndices,
                      flipGZoneIndex: flipG,
                      discardHandIndex: handI,
                      bindToSoulIndex: bindToSoulI,
                      callChoices: callsSnap.map((c) => ({
                        source: c.source,
                        index: c.index,
                        targetRcZone: c.targetRcZone,
                      })),
                      paidCost: { sbIndices: sIndices },
                    });
                  }}
                  className="flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 bg-gradient-to-r from-rose-500 to-amber-500 text-white cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />{' '}
                  {onPickRcOnField && rampageCalls.length > 0
                    ? 'เลือกช่อง RC บนสนาม'
                    : 'ยืนยันคอลคิเมราเทค'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // 8. Eternal Sun Normal Order Call
  if (pEternalSun) {
    const vgGrade = me.vanguard?.card.grade || 0;
    const isOk = (c: Card) => c.cardType === 'NORMAL_UNIT' && isCyberDragonName(c) && c.grade <= vgGrade;
    const dropCands = me.drop.map((card, idx) => ({ card, idx })).filter(({ card }) => isOk(card));
    const bindCands = me.bindZone.map((card, idx) => ({ card, idx })).filter(({ card }) => isOk(card));
    const activeList = selectedSource === 'BIND' ? bindCands : dropCands;

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-amber-950/45 to-slate-950 border-2 border-amber-400 rounded-3xl p-5 max-w-2xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-amber-300">มหาสุริยันประสานดารานิรันดร์ — Normal Order</h3>
            <p className="text-[11px] text-slate-300 mt-1">
              เลือก Normal Unit ที่มี &quot;ไซเบอร์ ดราก้อน&quot; เกรด ≤ {vgGrade} จาก Bind หรือ Drop 1 ใบคอลลง RC และแวนการ์ด +5,000 Power!
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedSource('DROP');
                setSelectedIdx(null);
              }}
              className={`py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                selectedSource === 'DROP' ? 'bg-amber-500/25 border-amber-400 text-amber-200' : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              DROP ZONE ({dropCands.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedSource('BIND');
                setSelectedIdx(null);
              }}
              className={`py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                selectedSource === 'BIND' ? 'bg-amber-500/25 border-amber-400 text-amber-200' : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              BIND ZONE ({bindCands.length})
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
            {activeList.length === 0 ? (
              <div className="text-xs text-slate-500 py-4 px-2">ไม่มียูนิตเป้าหมายในโซนนี้</div>
            ) : (
              activeList.map(({ card, idx }) => (
                <div
                  key={`sun-${selectedSource}-${card.id}-${idx}`}
                  onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                  className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                    selectedIdx === idx
                      ? 'border-amber-400 bg-amber-500/25 ring-2 ring-amber-400 scale-105'
                      : 'border-slate-800 bg-slate-900 hover:border-amber-400'
                  }`}
                >
                  <CardView card={card} size="sm" selectionCardView />
                  <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                </div>
              ))
            )}
          </div>
          {selectedIdx !== null && renderRcSelector()}
          <div className="flex gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => onAction({ type: 'ETERNAL_SUN_ORDER_CONFIRM' })}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
            >
              ไม่คอล (รับแค่ VG +5,000)
            </button>
            <button
              type="button"
              disabled={selectedIdx === null}
              onClick={() => {
                if (selectedIdx === null) return;
                const src = selectedSource === 'BIND' ? 'BIND' : 'DROP';
                if (onPickRcOnField) {
                  const idx = selectedIdx;
                  const card = (src === 'BIND' ? me.bindZone : me.drop)[idx];
                  onPickRcOnField({
                    title: `เลือกช่อง RC บนสนามเพื่อคอล ${card?.name || 'การ์ด'}`,
                    subtitle: 'มหาสุริยันประสานดารานิรันดร์',
                    selectedCard: card,
                    highlightVariant: 'CALL',
                    onSelectZone: (zone) =>
                      onAction({
                        type: 'ETERNAL_SUN_ORDER_CONFIRM',
                        source: src,
                        sourceIndex: idx,
                        targetRcZone: zone,
                      }),
                    onCancel: () => {},
                  });
                  return;
                }
                onAction({
                  type: 'ETERNAL_SUN_ORDER_CONFIRM',
                  source: src,
                  sourceIndex: selectedIdx ?? undefined,
                  targetRcZone: selectedRcZone,
                });
              }}
              className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                selectedIdx !== null
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Check className="w-4 h-4 stroke-[3]" />{' '}
              {!onPickRcOnField ? 'คอลลง RC & VG +5,000' : 'เลือกช่อง RC บนสนาม'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 9. Eternal Sun Discard on Stride -> Choose Vanguard or Heart for CB(1) discount
  if (pEternalSunDiscard) {
    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-amber-950/45 to-slate-950 border-2 border-amber-400 rounded-3xl p-5 max-w-xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-amber-300">
              มหาสุริยันประสานดารานิรันดร์ [AUTO] เมื่อทิ้งเป็น COST สไตรด์!
            </h3>
            <p className="text-[11px] text-slate-300 mt-1">
              เลือก &quot;แวนการ์ด&quot; หรือ &quot;ฮาร์ท&quot; ของคุณ 1 ใบ — ค่าคอสต์ของความสามารถการ์ดที่ถูกเลือกจะลดลง CB(1) 1 ครั้งจนจบเทิร์น (เหลือให้เลือกอีก {pEternalSunDiscard.remainingPicks} ครั้ง)
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onAction({ type: 'ETERNAL_SUN_DISCARD_CONFIRM', target: 'VANGUARD' })}
              className="p-3 rounded-2xl border-2 border-amber-400/70 bg-amber-500/15 hover:bg-amber-500/30 flex flex-col items-center gap-2 transition-all cursor-pointer"
            >
              <span className="text-[11px] font-black text-amber-300 uppercase">เลือกแวนการ์ด (G-Unit)</span>
              <CardView card={pEternalSunDiscard.vanguardCard} size="sm" selectionCardView />
              <span className="text-xs font-bold text-white text-center line-clamp-2">{pEternalSunDiscard.vanguardCard.name}</span>
            </button>

            <button
              type="button"
              onClick={() => onAction({ type: 'ETERNAL_SUN_DISCARD_CONFIRM', target: 'HEART' })}
              className="p-3 rounded-2xl border-2 border-cyan-400/70 bg-cyan-500/15 hover:bg-cyan-500/30 flex flex-col items-center gap-2 transition-all cursor-pointer"
            >
              <span className="text-[11px] font-black text-cyan-300 uppercase">เลือกฮาร์ท (Heart Card)</span>
              <CardView card={pEternalSunDiscard.heartCard} size="sm" selectionCardView />
              <span className="text-xs font-bold text-white text-center line-clamp-2">{pEternalSunDiscard.heartCard.name}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onAction({ type: 'ETERNAL_SUN_DISCARD_CONFIRM', target: 'SKIP' })}
            className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
          >
            ไม่ใช้สกิล (ข้าม)
          </button>
        </div>
      </div>
    );
  }

  // 10. Eternal Light Cyber Dragon AUTO [RC] -> Put into Soul + CC(1)
  if (pEternalLightCc) {
    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-cyan-950/45 to-slate-950 border-2 border-cyan-400 rounded-3xl p-5 max-w-md w-full shadow-2xl flex flex-col gap-4 text-white">
          <div className="flex items-center gap-3">
            <CardView card={pEternalLightCc.card} size="sm" selectionCardView />
            <div>
              <h3 className="text-base font-black text-cyan-300">จักรกลแสงนิรันดร์ ไซเบอร์ ดราก้อน [AUTO][RC]</h3>
              <p className="text-[11px] text-slate-300 mt-1">
                เมื่อจบการต่อสู้ที่ยูนิตนี้โจมตี (มีเครส &quot;ไซเบอร์ เอนด์ ดราก้อน&quot; และดาเมจคว่ำ 2+ ใบ): คุณสามารถนำการ์ดใบนี้เข้าโซล เพื่อรับ [CC(1)] ได้!
              </p>
            </div>
          </div>
          <div className="flex gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => onAction({ type: 'CYBER_ETERNAL_LIGHT_CC_CONFIRM', confirm: false })}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
            >
              ไม่ใช้สกิล
            </button>
            <button
              type="button"
              onClick={() => onAction({ type: 'CYBER_ETERNAL_LIGHT_CC_CONFIRM', confirm: true })}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-400 text-slate-950 font-black text-xs uppercase flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" /> เข้าโซล &amp; CC(1)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 11. Chimeratech Megafleet Dragon Attack -> Optional CB(1) + Bind 1 Cyber Dragon from Drop
  if (pMegafleetAtk) {
    const candidates = me.drop
      .map((card, idx) => ({ card, idx }))
      .filter(({ card }) => (card.cardType === 'NORMAL_UNIT' || card.cardType === 'TRIGGER_UNIT') && hasCyberDragonClanOrName(card));
    const projectedBonus = Math.floor(((me.bindZone?.length || 0) + 1) / 2) * 5000;
    const megaSteps: CostStep[] = [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }];

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-rose-950/45 to-slate-950 border-2 border-rose-500 rounded-3xl p-5 max-w-xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-rose-300">คิเมราเทค เมก้าฟลีต ดราก้อน [AUTO][RC][GB1]</h3>
            <p className="text-[11px] text-slate-300 mt-1">
              COST[CB(1), ไบนด์ยูนิต &lt;ไซเบอร์ ดราก้อน&gt; จาก Drop 1 ใบ]: ยูนิตนี้ได้รับ [Power]+5,000 ต่อการ์ดในไบนด์โซนครบทุก 2 ใบจนจบการต่อสู้ (+{projectedBonus.toLocaleString()}) และจะถูกรีไทร์เมื่อจบการต่อสู้
            </p>
          </div>
          <TwoStepProgressBar step={modalStep} hasCost={true} />
          {modalStep === 'COST' ? (
            <TwoStepCostView
              player={me}
              steps={megaSteps}
              value={inlineCost}
              onChange={setInlineCost}
              onProceedToSkill={goToSkill}
              onCancel={() => onAction({ type: 'MEGAFLEET_ATTACK_CONFIRM' })}
              cancelLabel="ไม่ใช้สกิล"
              accentClass="from-rose-500 to-amber-500 text-white"
            />
          ) : (
            <>
              <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                {candidates.map(({ card, idx }) => (
                  <div
                    key={`mega-drop-${card.id}-${idx}`}
                    onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                    className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                      selectedIdx === idx
                        ? 'border-rose-400 bg-rose-500/25 ring-2 ring-rose-400 scale-105'
                        : 'border-slate-800 bg-slate-900 hover:border-rose-400'
                    }`}
                  >
                    <CardView card={card} size="sm" selectionCardView />
                    <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={backToCost}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ◀ แก้ไขคอสท์
                </button>
                <button
                  type="button"
                  onClick={() => onAction({ type: 'MEGAFLEET_ATTACK_CONFIRM' })}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  disabled={selectedIdx === null}
                  onClick={() => onAction({ type: 'MEGAFLEET_ATTACK_CONFIRM', dropIndex: selectedIdx ?? undefined, paidCost: inlineCost })}
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                    selectedIdx !== null
                      ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-white cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[3]" /> ไบนด์ &amp; รับ +{projectedBonus.toLocaleString()}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // 12. Cyber Twin Dragon Attack -> Optional +5,000 & Retire/Draw
  if (pCyberTwinAtk) {
    const twinUnit = me.rearguards[pCyberTwinAtk.attackerZone as keyof typeof me.rearguards];
    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-purple-950/45 to-slate-950 border-2 border-purple-400 rounded-3xl p-5 max-w-md w-full shadow-2xl flex flex-col gap-4 text-white">
          <div className="flex items-center gap-3">
            {twinUnit && <CardView card={twinUnit.card} size="sm" selectionCardView />}
            <div>
              <h3 className="text-base font-black text-purple-300">ไซเบอร์ ทวิน ดราก้อน [AUTO][RC][GB1]</h3>
              <p className="text-[11px] text-slate-300 mt-1">
                เมื่อโจมตี (มีไบนด์โซน 2+ ใบ): คุณสามารถให้ยูนิตนี้ได้รับ [Power]+5,000 จนจบการต่อสู้ (หากทำ จบการต่อสู้จะรีไทร์ยูนิตนี้ และจั่วการ์ด 1 ใบ)
              </p>
            </div>
          </div>
          <div className="flex gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => onAction({ type: 'CYBER_TWIN_ATTACK_CONFIRM', confirm: false })}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
            >
              ไม่ใช้สกิล
            </button>
            <button
              type="button"
              onClick={() => onAction({ type: 'CYBER_TWIN_ATTACK_CONFIRM', confirm: true })}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-black text-xs uppercase flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" /> รับ +5,000 Power
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 13. Crest "Cyber End Dragon" End-Turn Drop Recycle (3+ Bound this turn)
  if (pCrestRecycle) {
    const eligibleBottomCards = me.drop
      .map((card, idx) => ({ card, idx }))
      .filter(({ card }) => isCyberDragonName(card));
    const isBottomValid = crestBottomIdx !== null && isCyberDragonName(me.drop[crestBottomIdx]);
    const canConfirmRecycle =
      isBottomValid && (me.drop.length < 2 || (crestSoulIdx !== null && crestSoulIdx !== crestBottomIdx));

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-cyan-950/45 to-slate-950 border-2 border-cyan-400 rounded-3xl p-5 max-w-2xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-cyan-300">
              ⚜️ เครสต์ ไซเบอร์ เอนด์ ดราก้อน [AUTO] 1/Turn จบเทิร์น
            </h3>
            <p className="text-[11px] text-slate-300 mt-1">
              เทิร์นนี้คุณไบนด์การ์ดครบ 3+ ใบแล้ว: COST[เลือกการ์ดที่มี &quot;ไซเบอร์ดราก้อน&quot; ในชื่อจาก Drop 1 ใบไปไว้ใต้กอง], เลือกการ์ดใน Drop อีก 1 ใบนำเข้าโซล!
            </p>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-bold text-amber-300 block">
              1. เลือกการ์ดที่มี &quot;ไซเบอร์ดราก้อน&quot; ใน Drop 1 ใบไปไว้ใต้กอง (COST):
            </span>
            {eligibleBottomCards.length === 0 ? (
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
                ไม่มีการ์ดที่มี &quot;ไซเบอร์ดราก้อน&quot; ในดรอปโซนสำหรับจ่าย COST
              </div>
            ) : (
              <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                {eligibleBottomCards.map(({ card, idx }) => {
                  const chosen = crestBottomIdx === idx;
                  return (
                    <div
                      key={`crest-bot-${card.id}-${idx}`}
                      onClick={() => {
                        setCrestBottomIdx(idx);
                        if (crestSoulIdx === idx) setCrestSoulIdx(null);
                      }}
                      className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                        chosen
                          ? 'border-amber-400 bg-amber-500/25 ring-2 ring-amber-400 scale-105'
                          : 'border-slate-800 bg-slate-900 hover:border-amber-400'
                      }`}
                    >
                      <CardView card={card} size="sm" selectionCardView />
                      <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {me.drop.length >= 2 && (
            <div className="space-y-1.5 border-t border-white/10 pt-2">
              <span className="text-xs font-bold text-cyan-300 block">2. เลือกการ์ดใน Drop อีก 1 ใบนำเข้าโซล:</span>
              <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                {me.drop.map((card, idx) => {
                  if (idx === crestBottomIdx) return null;
                  const chosen = crestSoulIdx === idx;
                  return (
                    <div
                      key={`crest-soul-${card.id}-${idx}`}
                      onClick={() => setCrestSoulIdx(idx)}
                      className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                        chosen
                          ? 'border-cyan-400 bg-cyan-500/25 ring-2 ring-cyan-400 scale-105'
                          : 'border-slate-800 bg-slate-900 hover:border-cyan-400'
                      }`}
                    >
                      <CardView card={card} size="sm" selectionCardView />
                      <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => onAction({ type: 'CYBER_CREST_RECYCLE_CONFIRM' })}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
            >
              ไม่ใช้สกิล (จบเทิร์น)
            </button>
            <button
              type="button"
              disabled={!canConfirmRecycle}
              onClick={() =>
                onAction({
                  type: 'CYBER_CREST_RECYCLE_CONFIRM',
                  bottomDropIndex: crestBottomIdx ?? undefined,
                  soulDropIndex: crestSoulIdx ?? undefined,
                })
              }
              className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                canConfirmRecycle
                  ? 'bg-gradient-to-r from-cyan-500 to-sky-400 text-slate-950 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Check className="w-4 h-4 stroke-[3]" /> ยืนยัน &amp; จบเทิร์น
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 14. Cyber Dragon Nachster AUTO [R] On Call from Hand -> SB(2) + Call G<=VG Normal Cyber Dragon from Drop
  if (pNachster) {
    const vgGrade = me.vanguard?.card.grade || 0;
    const dropCandidates = me.drop
      .map((card, idx) => ({ card, idx }))
      .filter(({ card }) => card.cardType === 'NORMAL_UNIT' && isCyberDragonName(card) && card.grade <= vgGrade);

    const toggleNachsterSoul = (idx: number) => {
      if (nachsterSoulIndices.includes(idx)) {
        setNachsterSoulIndices(nachsterSoulIndices.filter((i) => i !== idx));
      } else if (nachsterSoulIndices.length < 2) {
        setNachsterSoulIndices([...nachsterSoulIndices, idx]);
      }
    };

    const isNachsterCostReady = nachsterSoulIndices.length === 2;

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-purple-950/45 to-slate-950 border-2 border-purple-400 rounded-3xl p-5 max-w-2xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-purple-300 flex items-center gap-2">
              <Cpu className="w-5 h-5" /> ไซเบอร์ดราก้อน นัคซ์สเตอร์ [AUTO][R]
            </h3>
            <p className="text-[11px] text-slate-300 mt-1">
              {modalStep === 'COST'
                ? 'ขั้นตอน 1/2: จ่าย COST[SB(2)] เลือก Soul 2 ใบ'
                : `ขั้นตอน 2/2: เลือกนอมอลยูนิต "ไซเบอร์ ดราก้อน" (เกรด ≤ VG G${vgGrade}) จาก Drop 1 ใบ คอลลง [R]`}
            </p>
          </div>
          <TwoStepProgressBar step={modalStep} hasCost={true} />

          {modalStep === 'COST' ? (
            <>
              <div className="rounded-2xl border border-amber-500/35 bg-slate-950/80 p-3 space-y-2">
                <div className="flex items-center gap-2 text-xs font-black text-amber-300">
                  <Coins className="w-4 h-4" />
                  <span>เลือก Soul 2 ใบเพื่อจ่าย SB(2) ({nachsterSoulIndices.length}/2):</span>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                  {me.soul.map((card, idx) => {
                    const chosen = nachsterSoulIndices.includes(idx);
                    return (
                      <button
                        key={`nach-soul-${card.id}-${idx}`}
                        type="button"
                        onClick={() => toggleNachsterSoul(idx)}
                        className={`relative shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                          chosen
                            ? 'border-amber-400 bg-amber-500/25 ring-2 ring-amber-400 scale-105'
                            : 'border-slate-800 bg-slate-900 hover:border-amber-400'
                        }`}
                      >
                        <CardView card={card} size="sm" selectionCardView />
                        <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">#{idx + 1} {card.name}</span>
                        {chosen && (
                          <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-black flex items-center justify-center shadow">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => onAction({ type: 'NACHSTER_CALL_CANCEL' })}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ไม่ใช้สกิล
                </button>
                <button
                  type="button"
                  disabled={!isNachsterCostReady}
                  onClick={goToSkill}
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                    isNachsterCostReady
                      ? 'bg-gradient-to-r from-purple-500 to-cyan-500 text-white cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <span>ยืนยันจ่ายคอสท์</span>
                  <ArrowRight className="w-4 h-4" />
                  <span>เลือกใช้สกิล</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-cyan-300">เลือกนอมอลยูนิต &quot;ไซเบอร์ ดราก้อน&quot; จาก Drop (เกรด ≤ {vgGrade}):</span>
                <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                  {dropCandidates.map(({ card, idx }) => (
                    <div
                      key={`nach-drop-${card.id}-${idx}`}
                      onClick={() => setSelectedIdx(idx)}
                      className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                        selectedIdx === idx
                          ? 'border-cyan-400 bg-cyan-500/25 ring-2 ring-cyan-400 scale-105'
                          : 'border-slate-800 bg-slate-900 hover:border-cyan-400'
                      }`}
                    >
                      <CardView card={card} size="sm" selectionCardView />
                      <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              {renderRcSelector('เลือกช่อง RC ที่จะคอลลงสนาม:')}

              <div className="flex gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={backToCost}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ◀ แก้ไขคอสท์
                </button>
                <button
                  type="button"
                  onClick={() => onAction({ type: 'NACHSTER_CALL_CANCEL' })}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  disabled={selectedIdx === null}
                  onClick={() => {
                    if (selectedIdx === null) return;
                    const sIndices = [...nachsterSoulIndices];
                    if (onPickRcOnField) {
                      const dIdx = selectedIdx;
                      const card = me.drop[dIdx];
                      onPickRcOnField({
                        title: `เลือกช่อง RC บนสนามเพื่อคอล ${card?.name || 'การ์ด'}`,
                        subtitle: 'ไซเบอร์ดราก้อน นัคซ์สเตอร์ [AUTO][R]',
                        selectedCard: card,
                        highlightVariant: 'CALL',
                        onSelectZone: (zone) =>
                          onAction({
                            type: 'NACHSTER_CALL_CONFIRM',
                            soulIndices: sIndices,
                            dropIndex: dIdx,
                            targetRcZone: zone,
                            paidCost: { sbIndices: sIndices },
                          }),
                        onCancel: () => {},
                      });
                      return;
                    }
                    onAction({
                      type: 'NACHSTER_CALL_CONFIRM',
                      soulIndices: sIndices,
                      dropIndex: selectedIdx ?? undefined,
                      targetRcZone: selectedRcZone,
                      paidCost: { sbIndices: sIndices },
                    });
                  }}
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                    selectedIdx !== null
                      ? 'bg-gradient-to-r from-purple-500 to-cyan-500 text-white cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[3]" />{' '}
                  {!onPickRcOnField ? 'คอลลง RC' : 'เลือกช่อง RC บนสนาม'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // 15. Go Ahead Mikani AUTO [R] -> Optional SC(1)
  if (pMikaniSc) {
    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-violet-950/45 to-slate-950 border-2 border-violet-400 rounded-3xl p-5 max-w-md w-full shadow-2xl flex flex-col gap-4 text-white">
          <div className="flex items-center gap-3">
            <Sparkles className="w-7 h-7 text-violet-300 shrink-0" />
            <div>
              <h3 className="text-base font-black text-violet-300">โก·อเฮด มิคานิ [AUTO][R]</h3>
              <p className="text-[11px] text-slate-300 mt-1">
                เมื่อยูนิตนี้ลงสนามบน [R] คุณสามารถ [S-Charge 1] นำใบบนสุดของกองเข้าสู่โซลได้!
              </p>
            </div>
          </div>
          <div className="flex gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => onAction({ type: 'MIKANI_SC_CONFIRM', confirm: false })}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
            >
              ไม่ SC(1)
            </button>
            <button
              type="button"
              onClick={() => onAction({ type: 'MIKANI_SC_CONFIRM', confirm: true })}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-black text-xs uppercase flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" /> S-Charge 1
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 16. Go Ahead Mikani ACT [R] -> Put into Soul, call <=1 G3 "มิคานิ" from Soul
  if (pMikaniAct) {
    const g3MikaniInSoul = me.soul
      .map((card, idx) => ({ card, idx }))
      .filter(({ card }) => card.grade === 3 && card.name.includes('มิคานิ'));

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-violet-950/45 to-slate-950 border-2 border-violet-400 rounded-3xl p-5 max-w-xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-violet-300">โก·อเฮด มิคานิ [ACT][R]</h3>
            <p className="text-[11px] text-slate-300 mt-1">
              COST[นำยูนิตนี้เข้าสู่โซล]: เลือกเกรด 3 ที่มี &quot;มิคานิ&quot; ในชื่อการ์ดจากในโซลไม่เกิน 1 ใบ คอลลง [R]
            </p>
          </div>

          {g3MikaniInSoul.length > 0 ? (
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-amber-300">เลือก G3 &quot;มิคานิ&quot; จากโซล (ไม่เกิน 1 ใบ):</span>
              <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                {g3MikaniInSoul.map(({ card, idx }) => (
                  <div
                    key={`mik-soul-${card.id}-${idx}`}
                    onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                    className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                      selectedIdx === idx
                        ? 'border-amber-400 bg-amber-500/25 ring-2 ring-amber-400 scale-105'
                        : 'border-slate-800 bg-slate-900 hover:border-amber-400'
                    }`}
                  >
                    <CardView card={card} size="sm" selectionCardView />
                    <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                  </div>
                ))}
              </div>
              {selectedIdx !== null && renderRcSelector('เลือกช่อง RC ที่จะคอลลงสนาม:')}
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-400">
              ไม่มีการ์ดเกรด 3 ที่มี &quot;มิคานิ&quot; ในโซลขณะนี้ (สามารถกดยืนยันเพื่อนำ โก·อเฮด มิคานิ เข้าโซลได้)
            </div>
          )}

          <div className="flex gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => onAction({ type: 'MIKANI_ACT_CANCEL' })}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={() => {
                if (selectedIdx !== null && onPickRcOnField) {
                  const sIdx = selectedIdx;
                  const card = me.soul[sIdx];
                  onPickRcOnField({
                    title: `เลือกช่อง RC บนสนามเพื่อคอล ${card?.name || 'มิคานิ'}`,
                    subtitle: 'โก·อเฮด มิคานิ [ACT][R]',
                    selectedCard: card,
                    highlightVariant: 'CALL',
                    onSelectZone: (zone) =>
                      onAction({
                        type: 'MIKANI_ACT_CONFIRM',
                        soulIndex: sIdx,
                        targetRcZone: zone,
                      }),
                    onCancel: () => {},
                  });
                  return;
                }
                onAction({
                  type: 'MIKANI_ACT_CONFIRM',
                  soulIndex: selectedIdx ?? undefined,
                  targetRcZone: selectedIdx !== null ? selectedRcZone : undefined,
                });
              }}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-black text-xs uppercase flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" />{' '}
              {selectedIdx !== null
                ? !onPickRcOnField
                  ? 'เข้าโซล & คอลลง RC'
                  : 'เลือกช่อง RC บนสนาม'
                : 'นำเข้าโซลอย่างเดียว'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
