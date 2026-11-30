import React, { useEffect, useRef, useState } from 'react';
import { Card, CostStep, FieldUnit, PendingFieldRcCall, PlayerField, ResolvedCostSelection, UnitZone } from '../types/game';
import { CardView } from './CardView';
import {
  TwoStepCostView,
  TwoStepProgressBar,
  useTwoStepCost,
} from './TwoStepCostShell';
import { RotateCcw, X, Zap, Check, MapPin } from 'lucide-react';

interface EsperarideaStandModalProps {
  isOpen: boolean;
  zone?: UnitZone;
  unit?: FieldUnit | null;
  candidateZones?: UnitZone[];
  rearguards?: { [key in UnitZone]?: FieldUnit | null };
  soul: Card[];
  player?: PlayerField | null;
  onPickRcOnField?: (req: PendingFieldRcCall) => void;
  onConfirm: (zone: UnitZone, soulIndex: number, paidCost?: ResolvedCostSelection) => void;
  onConfirmMulti?: (chosenZones: UnitZone[], soulIndices: number[], paidCost?: ResolvedCostSelection) => void;
  onCancel: () => void;
}

export const EsperarideaStandModal: React.FC<EsperarideaStandModalProps> = ({
  isOpen,
  zone,
  unit,
  candidateZones,
  rearguards = {},
  soul,
  player,
  onPickRcOnField,
  onConfirm,
  onConfirmMulti,
  onCancel,
}) => {
  const activeCandidates: { zone: UnitZone; unit: FieldUnit }[] = React.useMemo(() => {
    if (candidateZones && candidateZones.length > 0) {
      return candidateZones
        .map((z) => ({ zone: z, unit: rearguards[z] }))
        .filter((item): item is { zone: UnitZone; unit: FieldUnit } => !!item.unit);
    }
    if (zone && unit) {
      return [{ zone, unit }];
    }
    return [];
  }, [candidateZones, zone, unit, rearguards]);

  const maxPossible = Math.min(soul.length, activeCandidates.length);
  const [payCount, setPayCount] = useState<number>(maxPossible);
  const [selectedZones, setSelectedZones] = useState<UnitZone[]>(
    onPickRcOnField ? [] : activeCandidates.slice(0, maxPossible).map((c) => c.zone)
  );
  const [inlineCost, setInlineCost] = useState<ResolvedCostSelection>({});
  const autoOpenedKeyRef = useRef<string | null>(null);

  const hasCost = Boolean(player) && maxPossible > 0;
  const { step, goToSkill, backToCost } = useTwoStepCost(isOpen, hasCost);

  const effectivePayCount = player ? payCount : selectedZones.length;

  const openSequentialStandPick = (alreadyPicked: UnitZone[], targetCount: number) => {
    if (!onPickRcOnField || alreadyPicked.length >= targetCount) return;
    onPickRcOnField({
      title: `เอสเพรัลอีเดีย — เลือกช่อง (RC) บนสนามเพื่อ [Stand] (${alreadyPicked.length}/${targetCount})`,
      subtitle: 'แตะเลือกช่องเรียร์การ์ด (RC) บนสนามจริงที่ต้องการ [Stand]',
      requireOccupied: true,
      allowedZones: activeCandidates.map((c) => c.zone),
      excludedZones: alreadyPicked,
      highlightVariant: 'STAND',
      onSelectZone: (pickedZone) => {
        const next = alreadyPicked.includes(pickedZone) ? alreadyPicked : [...alreadyPicked, pickedZone];
        setSelectedZones(next);
        if (next.length < targetCount) {
          openSequentialStandPick(next, targetCount);
        }
      },
      onCancel: () => {},
    });
  };

  useEffect(() => {
    const max = Math.min(soul.length, activeCandidates.length);
    setPayCount(max);
    setSelectedZones(onPickRcOnField ? [] : activeCandidates.slice(0, max).map((c) => c.zone));
    setInlineCost({});
    autoOpenedKeyRef.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCandidates.length, soul.length, isOpen]);

  useEffect(() => {
    if (
      !isOpen ||
      step !== 'SKILL' ||
      !onPickRcOnField ||
      activeCandidates.length === 0 ||
      effectivePayCount <= 0 ||
      selectedZones.length > 0
    ) {
      return;
    }
    const key = `${effectivePayCount}`;
    if (autoOpenedKeyRef.current === key) return;
    autoOpenedKeyRef.current = key;
    openSequentialStandPick([], effectivePayCount);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, step, onPickRcOnField, activeCandidates.length, effectivePayCount, selectedZones.length]);

  if (!isOpen || activeCandidates.length === 0) return null;

  const sbSteps: CostStep[] =
    effectivePayCount > 0 ? [{ kind: 'SB', count: effectivePayCount, label: `Soul Blast (${effectivePayCount})` }] : [];

  const toggleZone = (z: UnitZone) => {
    if (selectedZones.includes(z)) {
      setSelectedZones(selectedZones.filter((x) => x !== z));
    } else if (selectedZones.length < effectivePayCount) {
      setSelectedZones([...selectedZones, z]);
    } else if (effectivePayCount === 1) {
      setSelectedZones([z]);
    }
  };

  const canExecute =
    effectivePayCount > 0 &&
    selectedZones.length === effectivePayCount &&
    effectivePayCount <= soul.length;

  const handleExecute = () => {
    if (!canExecute) return;
    const pickedSb =
      inlineCost.sbIndices && inlineCost.sbIndices.length === effectivePayCount
        ? inlineCost.sbIndices
        : soul.map((_, i) => i).slice(soul.length - effectivePayCount);
    const finalCost: ResolvedCostSelection = { ...inlineCost, sbIndices: pickedSb };

    if (onConfirmMulti) {
      onConfirmMulti(selectedZones, pickedSb, finalCost);
    } else if (onConfirm && selectedZones.length > 0) {
      onConfirm(selectedZones[0], pickedSb[0] ?? 0, finalCost);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-gradient-to-b from-slate-900 via-rose-950/60 to-slate-950 border-2 border-red-500 rounded-3xl p-5 max-w-lg w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-red-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-red-500/20 border border-red-500/50 flex items-center justify-center text-red-400">
              <RotateCcw className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h3 className="text-base font-black text-amber-300">
                สกิล [AUTO][RC] · เวลรีนา•เอสเพรัลอีเดีย
              </h3>
              <p className="text-[11px] text-slate-300">
                เมื่อแวนการ์ดของคุณโจมตี: จ่าย COST [SB(1) ต่อ 1 ใบ] ➔ [Stand] ยูนิตที่เลือก &amp; ได้รับ Power!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <TwoStepProgressBar
          step={step}
          hasCost={hasCost}
          costSummary={`SB(${effectivePayCount})`}
          onBackToCost={backToCost}
        />

        {step === 'COST' && player ? (
          <TwoStepCostView
            player={player}
            steps={sbSteps}
            value={inlineCost}
            onChange={setInlineCost}
            canAfford={maxPossible > 0}
            insufficientMessage="การ์ดใน Soul ไม่พอสำหรับจ่าย [SB(1)]"
            skillPreview={
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-amber-300">
                    จำนวนโซลที่ต้องการจ่าย [SB] (1 ใบต่อเอสเพรัลอีเดีย 1 ตัว):
                  </span>
                  <span className="font-mono text-slate-300">สูงสุด {maxPossible} ใบ</span>
                </div>
                {maxPossible > 1 && (
                  <div className="flex items-center gap-2">
                    {Array.from({ length: maxPossible }, (_, idx) => idx + 1).map((n) => (
                      <button
                        key={`esp-count-${n}`}
                        type="button"
                        onClick={() => {
                          setPayCount(n);
                          setSelectedZones(onPickRcOnField ? [] : activeCandidates.slice(0, n).map((c) => c.zone));
                          setInlineCost({});
                          autoOpenedKeyRef.current = null;
                        }}
                        className={`flex-1 py-1.5 rounded-xl border text-xs font-black transition-all cursor-pointer ${
                          payCount === n
                            ? 'border-amber-400 bg-amber-500/25 text-amber-200 ring-1 ring-amber-400'
                            : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
                        }`}
                      >
                        SB({n}) ➔ Stand {n} ตัว
                      </button>
                    ))}
                  </div>
                )}
              </div>
            }
            costSelectorTitle={`เลือกโซล ${effectivePayCount} ใบ เพื่อจ่าย COST [SB(${effectivePayCount})]`}
            cancelLabel="ไม่จ่าย (ข้ามสกิล)"
            confirmCostLabel={`ยืนยันจ่าย [SB(${effectivePayCount})] ➔ ไปเลือกเอสเพรัลอีเดีย`}
            onCancel={onCancel}
            onProceedToSkill={goToSkill}
          />
        ) : (
          <>
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold text-amber-400 flex items-center justify-between gap-2">
                <span>เลือกเอสเพรัลอีเดียที่จะ Stand ({effectivePayCount} ใบตาม SB ที่จ่าย):</span>
                <div className="flex items-center gap-2">
                  {onPickRcOnField && activeCandidates.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedZones.length >= effectivePayCount) {
                          setSelectedZones([]);
                          openSequentialStandPick([], effectivePayCount);
                        } else {
                          openSequentialStandPick(selectedZones, effectivePayCount);
                        }
                      }}
                      className="px-2 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/70 text-[10px] font-black text-cyan-200 flex items-center gap-1 cursor-pointer"
                    >
                      <MapPin className="w-3 h-3" /> {selectedZones.length >= effectivePayCount ? 'เลือกใหม่บนสนาม' : 'จิ้มบนสนาม'}
                    </button>
                  )}
                  <span
                    className={`font-mono font-bold ${
                      selectedZones.length === effectivePayCount ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    เลือกแล้ว {selectedZones.length}/{effectivePayCount} ใบ
                  </span>
                </div>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeCandidates.map(({ zone: cZone, unit: cUnit }) => {
                  const isSelected = selectedZones.includes(cZone);
                  const dressCount =
                    cUnit.originalDressUnits?.length || (cUnit.originalDressUnit ? 1 : 0);
                  const powerBonus = dressCount * 5000;
                  return (
                    <div
                      key={`esp-zone-${cZone}`}
                      onClick={() => toggleZone(cZone)}
                      className={`p-2.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-2 ${
                        isSelected
                          ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400 shadow-lg'
                          : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className={`w-5 h-5 shrink-0 rounded-md flex items-center justify-center border ${
                            isSelected
                              ? 'bg-amber-400 border-amber-300 text-black'
                              : 'border-slate-600 bg-slate-800'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                        <CardView card={cUnit.card} size="xs" selectionCardView />
                        <div className="min-w-0">
                          <span className="text-xs font-black text-white block truncate">
                            {cUnit.card.name}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {cZone.replace('RC_', '')} {dressCount > 0 ? `(เดรส ${dressCount})` : ''}
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[11px] font-mono font-bold text-amber-300 block">
                          +{powerBonus.toLocaleString()}
                        </span>
                        <span className="text-[9px] text-slate-400">Power</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {!player && (
              <div className="p-3 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-yellow-400" /> โซลในแวนการ์ด:
                </span>
                <span className="font-mono font-bold text-amber-300">
                  {soul.length} ใบ (ใช้ {effectivePayCount} ใบ)
                </span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onCancel}
                className="w-full sm:w-1/3 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={!canExecute}
                onClick={handleExecute}
                className={`w-full sm:w-2/3 py-3.5 px-5 rounded-2xl font-black text-xs uppercase tracking-wider shadow-xl flex items-center justify-center gap-2 transition-all ${
                  canExecute
                    ? 'bg-gradient-to-r from-red-600 via-rose-500 to-amber-400 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer shadow-red-500/30'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <RotateCcw className="w-4 h-4" />
                <span>ยืนยัน [Stand] {selectedZones.length} ใบ!</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
