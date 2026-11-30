import React, { useState, useEffect } from 'react';
import { CostStep, GameAction, PendingFieldRcCall, ResolvedCostSelection, RoomState, UnitZone } from '../types/game';
import { CardView } from './CardView';
import {
  TwoStepCostView,
  TwoStepProgressBar,
  hasAnyEffectiveCost,
  useTwoStepCost,
} from './TwoStepCostShell';
import { getCbDiscountForSource, isCyberName, isProtectedFromOpponentChoice } from '../utils/gameLogic';
import { Sun, Check, X, Sparkles, ShieldAlert } from 'lucide-react';

interface HeoswarogModalProps {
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

export const HeoswarogModal: React.FC<HeoswarogModalProps> = ({
  roomState,
  myPlayerId,
  onAction,
  onPickRcOnField,
}) => {
  const me = roomState.players[myPlayerId];
  const oppId = roomState.playerOrder.find((id) => id !== myPlayerId) || '';
  const opp = roomState.players[oppId];

  // 1. Attack skill cost state
  const [selectedBindDropIndices, setSelectedBindDropIndices] = useState<number[]>([]);
  const [selectedFlipGIdx, setSelectedFlipGIdx] = useState<number>(-1);

  // 2. Top 5 call state
  const [selectedTopIdx, setSelectedTopIdx] = useState<number | null>(null);
  const [selectedRcZone, setSelectedRcZone] = useState<UnitZone>('RC_FRONT_LEFT');

  // 3. End-turn skill state
  const [endMode, setEndMode] = useState<'BIND_OPP' | 'SOUL_DRAW' | 'SKIP'>('BIND_OPP');
  const [selectedMyRcs, setSelectedMyRcs] = useState<UnitZone[]>([]);
  const [selectedOppRc, setSelectedOppRc] = useState<UnitZone | null>(null);
  const [selectedBindToSoulIdx, setSelectedBindToSoulIdx] = useState<number | null>(null);

  const [soulFromBoundRc, setSoulFromBoundRc] = useState<UnitZone | null>(null);
  const [inlineCost, setInlineCost] = useState<ResolvedCostSelection>({});

  const pendingAttack = roomState.pendingHeoswarogAttack?.playerId === myPlayerId;
  const pendingTop5 = roomState.pendingHeoswarogTop5?.playerId === myPlayerId ? roomState.pendingHeoswarogTop5 : null;
  const pendingEnd = roomState.pendingHeoswarogEndTurn?.playerId === myPlayerId;

  const effAttackCb = me ? Math.max(0, 1 - getCbDiscountForSource(me, 'VANGUARD')) : 1;
  const attackCostSteps: CostStep[] =
    effAttackCb > 0 ? [{ kind: 'CB', count: effAttackCb, label: `Counter Blast (${effAttackCb})` }] : [];
  const hasAttackCbCost = Boolean(me) && hasAnyEffectiveCost(me, attackCostSteps);
  const {
    step: attackStep,
    goToSkill: goToAttackSkill,
    backToCost: backToAttackCost,
  } = useTwoStepCost(pendingAttack, hasAttackCbCost);

  useEffect(() => {
    if (pendingAttack && me) {
      setSelectedBindDropIndices([]);
      const fdIdx = (me.gZone || []).findIndex((c) => !c.isFaceUp);
      setSelectedFlipGIdx(fdIdx);
      setInlineCost({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingAttack, myPlayerId]);

  const hasPendingTop5 = Boolean(pendingTop5);
  const top5Count = pendingTop5?.top5Cards.length ?? 0;

  useEffect(() => {
    if (!hasPendingTop5 || !pendingTop5 || !me) return;
    const firstCyber = pendingTop5.top5Cards.findIndex((c) => c.cardType === 'NORMAL_UNIT' && isCyberName(c));
    setSelectedTopIdx(firstCyber !== -1 ? firstCyber : null);
    const emptyRc = ALL_RC_ZONES.find((r) => !me.rearguards[r.zone as keyof typeof me.rearguards])?.zone || 'RC_FRONT_LEFT';
    setSelectedRcZone(emptyRc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasPendingTop5, top5Count, myPlayerId]);

  useEffect(() => {
    if (pendingEnd && me && opp) {
      const myOccupied = ALL_RC_ZONES.map((r) => r.zone).filter((z) => !!me.rearguards[z as keyof typeof me.rearguards]);
      const oppFrontTargets = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).filter((z) => {
        const u = opp.rearguards[z as keyof typeof opp.rearguards];
        return !!u && !isProtectedFromOpponentChoice(opp, z);
      });
      if (myOccupied.length >= 2 && oppFrontTargets.length > 0) {
        setEndMode('BIND_OPP');
        setSelectedMyRcs(myOccupied.slice(0, 2));
        setSelectedOppRc(oppFrontTargets[0]);
        setSoulFromBoundRc(null);
        setSelectedBindToSoulIdx(null);
      } else if (myOccupied.length >= 2 && oppFrontTargets.length === 0) {
        setEndMode('SOUL_DRAW');
        setSelectedMyRcs(myOccupied.slice(0, 2));
        if (me.bindZone.length > 0) {
          setSelectedBindToSoulIdx(0);
          setSoulFromBoundRc(null);
        } else {
          setSelectedBindToSoulIdx(null);
          setSoulFromBoundRc(myOccupied[0]);
        }
      } else {
        setEndMode('SKIP');
        setSelectedMyRcs([]);
        setSelectedBindToSoulIdx(null);
        setSoulFromBoundRc(null);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingEnd, myPlayerId]);

  if (!me) return null;

  // ================= MODAL 1: ATTACK SKILL COST =================
  if (pendingAttack) {
    const gZone = me.gZone || [];
    const canConfirm = selectedFlipGIdx !== -1 && gZone[selectedFlipGIdx] && !gZone[selectedFlipGIdx].isFaceUp;
    const toggleDropBind = (idx: number) => {
      if (selectedBindDropIndices.includes(idx)) {
        setSelectedBindDropIndices(selectedBindDropIndices.filter((i) => i !== idx));
      } else if (selectedBindDropIndices.length < 2) {
        setSelectedBindDropIndices([...selectedBindDropIndices, idx]);
      }
    };

    return (
      <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-amber-950/45 to-slate-950 border-2 border-amber-500 rounded-3xl p-5 max-w-2xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-amber-500/30 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300">
                <Sun className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-amber-300">
                  มหาจักรกลสุริยาผลาญพิภพ เฮออสวาร็อก [AUTO][VC]
                </h3>
                <p className="text-[11px] text-slate-300">
                  COST: จ่าย {(me.cbDiscountVgThisTurn || 0) > 0 ? 'CB(0) (ลดค่า CB(1) จาก มหาสุริยัน!)' : 'CB(1)'}, เลือกการ์ดจากดรอปโซน 0–2 ใบไบนด์ และหงาย G โซน 1 ใบ ➔ เปิด 5 ใบบนสุดคอลยูนิต &quot;ไซเบอร์&quot; (+5,000 Power)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onAction({ type: 'HEOSWAROG_ATTACK_CANCEL' })}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {(me.cbDiscountVgThisTurn || 0) > 0 && (
            <div className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/50 text-[11px] font-bold text-amber-200">
              ✦ เอฟเฟกต์ [มหาสุริยันประสานดารานิรันดร์] ทำงาน: แวนการ์ดนี้ลดค่าคอสต์ CB(1) เหลือ CB(0)!
            </div>
          )}

          <TwoStepProgressBar
            step={attackStep}
            hasCost={hasAttackCbCost}
            costSummary={`CB(${effAttackCb})`}
            onBackToCost={backToAttackCost}
          />

          {attackStep === 'COST' && hasAttackCbCost ? (
            <TwoStepCostView
              player={me}
              steps={attackCostSteps}
              value={inlineCost}
              onChange={setInlineCost}
              canAfford={me.damage.filter((d) => d.isFaceUp).length >= effAttackCb}
              insufficientMessage={`ดาเมจหงายไม่พอสำหรับจ่าย CB(${effAttackCb})`}
              skillPreview={
                <span>
                  จ่าย <span className="font-bold text-amber-300">[CB({effAttackCb})]</span> ก่อน จากนั้นไปเลือกการ์ดใน Drop Zone (0–2 ใบ) เพื่อไบนด์และหงาย G-Zone 1 ใบ
                </span>
              }
              costSelectorTitle={`เลือกดาเมจหงายเพื่อคว่ำจ่าย [CB(${effAttackCb})]`}
              cancelLabel="ไม่ใช้สกิล"
              confirmCostLabel={`ยืนยันจ่าย [CB(${effAttackCb})] ➔ ไปเลือกไบนด์ Drop & G-Zone`}
              onCancel={() => onAction({ type: 'HEOSWAROG_ATTACK_CANCEL' })}
              onProceedToSkill={goToAttackSkill}
            />
          ) : (
            <>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-200">
                    1. เลือกการ์ดจาก Drop Zone ไม่เกิน 2 ใบเพื่อไบนด์ ({selectedBindDropIndices.length}/2):
                  </span>
                </div>
                {me.drop.length === 0 ? (
                  <div className="py-4 text-center text-xs text-slate-500 border border-slate-800 rounded-xl">
                    Drop Zone ว่างเปล่า (สามารถกดยืนยันแบบไม่ไบนด์ได้)
                  </div>
                ) : (
                  <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                    {me.drop.map((card, idx) => {
                      const isChosen = selectedBindDropIndices.includes(idx);
                      return (
                        <div
                          key={`heos-drop-${card.id}-${idx}`}
                          onClick={() => toggleDropBind(idx)}
                          className={`shrink-0 cursor-pointer p-1.5 rounded-xl border transition-all flex flex-col items-center ${
                            isChosen
                              ? 'border-amber-400 bg-amber-500/30 ring-2 ring-amber-400 scale-105'
                              : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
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

              <div className="space-y-2 border-t border-white/10 pt-3">
                <span className="text-xs font-bold text-cyan-300 block">
                  2. เลือกการ์ดคว่ำหน้าใน G-Zone 1 ใบเพื่อหงายหน้า:
                </span>
                <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                  {gZone.map((card, idx) => {
                    if (card.isFaceUp) return null;
                    const isSelected = selectedFlipGIdx === idx;
                    return (
                      <div
                        key={`heos-gflip-${card.id}-${idx}`}
                        onClick={() => setSelectedFlipGIdx(idx)}
                        className={`shrink-0 cursor-pointer p-1.5 rounded-xl border transition-all flex flex-col items-center ${
                          isSelected
                            ? 'border-cyan-400 bg-cyan-500/30 ring-2 ring-cyan-400 scale-105'
                            : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                        }`}
                      >
                        <CardView card={card} size="sm" selectionCardView />
                        <span className="text-[9px] text-cyan-200 mt-1 max-w-[86px] truncate">{card.name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => onAction({ type: 'HEOSWAROG_ATTACK_CANCEL' })}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ไม่ใช้สกิล
                </button>
                <button
                  type="button"
                  disabled={!canConfirm}
                  onClick={() =>
                    onAction({
                      type: 'HEOSWAROG_ATTACK_CONFIRM',
                      bindDropIndices: selectedBindDropIndices,
                      flipGZoneIndex: selectedFlipGIdx,
                      paidCost: inlineCost,
                    })
                  }
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg ${
                    canConfirm
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>เปิด 5 ใบบนสุด</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // ================= MODAL 2: TOP 5 CALL =================
  if (pendingTop5) {
    return (
      <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-amber-950/45 to-slate-950 border-2 border-amber-400 rounded-3xl p-5 max-w-2xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-amber-500/30 pb-3">
            <div>
              <h3 className="text-base font-black text-amber-300">
                เฮออสวาร็อก — เปิด 5 ใบบนสุดของกองการ์ด
              </h3>
              <p className="text-[11px] text-slate-300">
                เลือกนอมอลยูนิตที่มี &quot;ไซเบอร์&quot; ในชื่อการ์ด 1 ใบเพื่อคอลลงช่อง RC และได้รับ [Power]+5,000 จนจบเทิร์น (ที่เหลือกลับเข้ากองแล้วสับ)
              </p>
            </div>
          </div>

          <div className="flex gap-2.5 overflow-x-auto pb-2 pt-1">
            {pendingTop5.top5Cards.map((card, idx) => {
              const eligible = card.cardType === 'NORMAL_UNIT' && isCyberName(card);
              const isSelected = selectedTopIdx === idx;
              return (
                <div
                  key={`heos-top5-${card.id}-${idx}`}
                  onClick={() => eligible && setSelectedTopIdx(isSelected ? null : idx)}
                  className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center ${
                    !eligible
                      ? 'opacity-40 grayscale border-slate-800 bg-slate-950 cursor-not-allowed'
                      : isSelected
                        ? 'border-emerald-400 bg-emerald-500/25 ring-2 ring-emerald-400 scale-105 cursor-pointer'
                        : 'border-slate-800 bg-slate-900/80 hover:border-amber-400 cursor-pointer'
                  }`}
                >
                  <CardView card={card} size="sm" selectionCardView />
                  <span className="text-[9px] font-bold text-slate-200 mt-1 max-w-[85px] truncate">{card.name}</span>
                  {eligible && <span className="text-[8px] text-emerald-300 font-black">ไซเบอร์ (G{card.grade})</span>}
                </div>
              );
            })}
          </div>

          {selectedTopIdx !== null && !onPickRcOnField && (
            <div className="space-y-1.5 border-t border-white/10 pt-2">
              <span className="text-xs font-bold text-emerald-300 block">เลือกช่อง RC ปลายทาง:</span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {ALL_RC_ZONES.map((opt) => {
                  const occ = me.rearguards[opt.zone as keyof typeof me.rearguards];
                  const active = selectedRcZone === opt.zone;
                  return (
                    <button
                      key={opt.zone}
                      type="button"
                      onClick={() => setSelectedRcZone(opt.zone)}
                      className={`p-2 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                        active
                          ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200 ring-2 ring-emerald-400'
                          : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="font-bold">{opt.label}</div>
                      <div className="text-[9px] text-slate-400 truncate">
                        {occ ? `ทับ ${occ.card.name}` : 'ช่องว่าง'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => onAction({ type: 'HEOSWAROG_TOP5_CONFIRM' })}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
            >
              ไม่คอล & สับกองการ์ด
            </button>
            <button
              type="button"
              disabled={selectedTopIdx === null}
              onClick={() => {
                if (selectedTopIdx === null) return;
                if (onPickRcOnField) {
                  const idx = selectedTopIdx;
                  const chosenCard = pendingTop5.top5Cards[idx];
                  onPickRcOnField({
                    title: `เลือกช่อง RC บนสนามเพื่อคอล ${chosenCard?.name || 'การ์ด'} (+5,000 Power)`,
                    subtitle: 'เฮออสวาร็อก — เปิด 5 ใบบนสุด',
                    selectedCard: chosenCard,
                    onSelectZone: (zone) =>
                      onAction({
                        type: 'HEOSWAROG_TOP5_CONFIRM',
                        chosenTopIndex: idx,
                        targetRcZone: zone,
                      }),
                    onCancel: () => {},
                  });
                  return;
                }
                onAction({
                  type: 'HEOSWAROG_TOP5_CONFIRM',
                  chosenTopIndex: selectedTopIdx ?? undefined,
                  targetRcZone: selectedRcZone,
                });
              }}
              className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg ${
                selectedTopIdx !== null
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{onPickRcOnField ? 'เลือกช่อง RC บนสนาม' : 'คอลลง RC (+5,000 Power)'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ================= MODAL 3: END-OF-TURN SKILL =================
  if (pendingEnd && opp) {
    const myOccupiedRcs = ALL_RC_ZONES.filter((r) => !!me.rearguards[r.zone as keyof typeof me.rearguards]);
    const oppFrontTargets = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[])
      .map((z) => ({ zone: z, unit: opp.rearguards[z as keyof typeof opp.rearguards] }))
      .filter((item) => !!item.unit && !isProtectedFromOpponentChoice(opp, item.zone));

    const canBindOpp = myOccupiedRcs.length >= 2 && oppFrontTargets.length > 0;
    const canSoulDraw = myOccupiedRcs.length >= 2 && oppFrontTargets.length === 0;

    const toggleMyRc = (z: UnitZone) => {
      if (selectedMyRcs.includes(z)) {
        setSelectedMyRcs(selectedMyRcs.filter((x) => x !== z));
        if (soulFromBoundRc === z) setSoulFromBoundRc(null);
      } else if (selectedMyRcs.length < 2) {
        setSelectedMyRcs([...selectedMyRcs, z]);
      }
    };

    const isConfirmValid =
      endMode === 'SKIP' ||
      (endMode === 'BIND_OPP' && selectedMyRcs.length === 2 && selectedOppRc !== null) ||
      (endMode === 'SOUL_DRAW' &&
        selectedMyRcs.length === 2 &&
        (selectedBindToSoulIdx !== null || (soulFromBoundRc !== null && selectedMyRcs.includes(soulFromBoundRc))));

    return (
      <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-amber-950/45 to-slate-950 border-2 border-amber-500 rounded-3xl p-5 max-w-xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-amber-500/30 pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-6 h-6 text-amber-400" />
              <div>
                <h3 className="text-base font-black text-amber-300">
                  เฮออสวาร็อก [AUTO][VC] จบเทิร์น 1/Turn
                </h3>
                <p className="text-[11px] text-slate-300">
                  COST[เลือกเรียร์การ์ดของคุณ 2 ใบไบนด์การ์ดเหล่านั้น]: ไบนด์เรียร์การ์ดแถวหน้าคู่แข่ง 1 ใบ (ถ้าไม่ได้ทำการไบนด์คู่แข่ง เลือกไบนด์ 1 ใบเข้าโซล &amp; จั่ว 1)
                </p>
              </div>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={!canBindOpp}
              onClick={() => setEndMode('BIND_OPP')}
              className={`py-2 px-2 rounded-xl text-[11px] font-black border transition-all ${
                !canBindOpp
                  ? 'opacity-40 bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
                  : endMode === 'BIND_OPP'
                    ? 'bg-rose-500/25 border-rose-400 text-rose-200 ring-1 ring-rose-400 cursor-pointer'
                    : 'bg-slate-900 border-slate-700 text-slate-300 cursor-pointer'
              }`}
            >
              ไบนด์คู่แข่ง (จ่าย RG 2)
            </button>
            <button
              type="button"
              disabled={!canSoulDraw}
              onClick={() => setEndMode('SOUL_DRAW')}
              className={`py-2 px-2 rounded-xl text-[11px] font-black border transition-all ${
                !canSoulDraw
                  ? 'opacity-40 bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
                  : endMode === 'SOUL_DRAW'
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200 ring-1 ring-amber-400 cursor-pointer'
                    : 'bg-slate-900 border-slate-700 text-slate-300 cursor-pointer'
              }`}
            >
              จ่าย RG 2 ➔ โซล &amp; จั่ว 1
            </button>
            <button
              type="button"
              onClick={() => setEndMode('SKIP')}
              className={`py-2 px-2 rounded-xl text-[11px] font-black border transition-all cursor-pointer ${
                endMode === 'SKIP'
                  ? 'bg-slate-700 border-slate-400 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              ไม่ใช้สกิล (จบเทิร์น)
            </button>
          </div>

          {endMode !== 'SKIP' && (
            <div>
              <span className="text-xs font-bold text-cyan-200 block mb-1.5">
                1. จ่าย COST — เลือกเรียร์การ์ดของคุณ 2 ใบเพื่อไบนด์ ({selectedMyRcs.length}/2):
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {myOccupiedRcs.map((opt) => {
                  const u = me.rearguards[opt.zone as keyof typeof me.rearguards]!;
                  const chosen = selectedMyRcs.includes(opt.zone);
                  return (
                    <button
                      key={opt.zone}
                      type="button"
                      onClick={() => toggleMyRc(opt.zone)}
                      className={`p-2 rounded-xl border text-left text-xs flex items-center gap-2 cursor-pointer ${
                        chosen
                          ? 'border-cyan-400 bg-cyan-500/25 ring-2 ring-cyan-400'
                          : 'border-slate-800 bg-slate-900'
                      }`}
                    >
                      <div className="shrink-0">
                        <CardView card={u.card} size="xs" selectionCardView />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-bold block truncate">{u.card.name}</span>
                        <span className="text-[10px] text-slate-400">{opt.label}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {endMode === 'BIND_OPP' && canBindOpp && (
            <div>
              <span className="text-xs font-bold text-amber-200 block mb-1.5">
                2. เลือกเรียร์การ์ดแถวหน้าคู่แข่ง 1 ใบที่จะไบนด์:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {oppFrontTargets.map(({ zone, unit }) => (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => setSelectedOppRc(zone)}
                    className={`p-2 rounded-xl border text-left text-xs flex items-center gap-2 cursor-pointer ${
                      selectedOppRc === zone
                        ? 'border-rose-400 bg-rose-500/25 ring-2 ring-rose-400'
                        : 'border-slate-800 bg-slate-900'
                    }`}
                  >
                    <div className="shrink-0">
                      <CardView card={unit!.card} size="xs" selectionCardView />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="font-bold block truncate">{unit!.card.name}</span>
                      <span className="text-[10px] text-slate-400">{zone.replace('RC_', '')}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {endMode === 'SOUL_DRAW' && canSoulDraw && (
            <div className="space-y-2 border-t border-white/10 pt-2">
              <span className="text-xs font-bold text-amber-200 block">
                2. (ไม่มีเรียร์การ์ดแถวหน้าคู่แข่งที่ไบนด์ได้) เลือกการ์ดในไบนด์โซน 1 ใบนำเข้าโซล และจั่ว 1 ใบ:
              </span>
              <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                {me.bindZone.map((card, idx) => {
                  const chosen = soulFromBoundRc === null && selectedBindToSoulIdx === idx;
                  return (
                    <div
                      key={`heos-end-bind-${card.id}-${idx}`}
                      onClick={() => {
                        setSoulFromBoundRc(null);
                        setSelectedBindToSoulIdx(idx);
                      }}
                      className={`shrink-0 cursor-pointer p-1.5 rounded-xl border transition-all flex flex-col items-center ${
                        chosen
                          ? 'border-amber-400 bg-amber-500/25 ring-2 ring-amber-400 scale-105'
                          : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                      }`}
                    >
                      <CardView card={card} size="sm" selectionCardView />
                      <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                    </div>
                  );
                })}
                {selectedMyRcs.map((z) => {
                  const u = me.rearguards[z as keyof typeof me.rearguards];
                  if (!u) return null;
                  const chosen = soulFromBoundRc === z;
                  return (
                    <div
                      key={`heos-newly-bound-${z}`}
                      onClick={() => {
                        setSoulFromBoundRc(z);
                        setSelectedBindToSoulIdx(null);
                      }}
                      className={`shrink-0 cursor-pointer p-1.5 rounded-xl border transition-all flex flex-col items-center ${
                        chosen
                          ? 'border-amber-400 bg-amber-500/25 ring-2 ring-amber-400 scale-105'
                          : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                      }`}
                    >
                      <CardView card={u.card} size="sm" selectionCardView />
                      <span className="text-[8px] font-black text-cyan-300 mt-0.5">พึ่งไบนด์ ({z.replace('RC_', '')})</span>
                      <span className="text-[9px] text-slate-200 max-w-[82px] truncate">{u.card.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={!isConfirmValid}
            onClick={() =>
              onAction({
                type: 'HEOSWAROG_ENDTURN_CONFIRM',
                mode: endMode,
                myRcZones: endMode !== 'SKIP' ? selectedMyRcs : undefined,
                oppRcZone: endMode === 'BIND_OPP' ? selectedOppRc || undefined : undefined,
                bindIndex: endMode === 'SOUL_DRAW' && soulFromBoundRc === null ? selectedBindToSoulIdx ?? undefined : undefined,
                soulFromBoundRcZone: endMode === 'SOUL_DRAW' && soulFromBoundRc ? soulFromBoundRc : undefined,
              })
            }
            className={`w-full py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg ${
              isConfirmValid
                ? 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 cursor-pointer'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>ยืนยัน &amp; จบเทิร์น</span>
          </button>
        </div>
      </div>
    );
  }

  return null;
};
