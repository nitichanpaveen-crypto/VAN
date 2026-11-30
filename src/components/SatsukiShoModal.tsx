import React, { useEffect, useRef, useState } from 'react';
import { CostStep, FieldUnit, PendingFieldRcCall, PlayerField, ResolvedCostSelection, UnitZone } from '../types/game';
import { RotateCw, X, Award, MapPin } from 'lucide-react';
import { CardView } from './CardView';
import {
  TwoStepCostView,
  TwoStepProgressBar,
  hasAnyEffectiveCost,
  useTwoStepCost,
} from './TwoStepCostShell';

interface SatsukiShoModalProps {
  isOpen: boolean;
  canPayCb2Sb1: boolean;
  maxSelectable: number;
  restedRearguards: { zone: UnitZone; unit: FieldUnit }[];
  player?: PlayerField | null;
  onPickRcOnField?: (req: PendingFieldRcCall) => void;
  onConfirm: (rearguardZones: UnitZone[], paidCost?: ResolvedCostSelection) => void;
  onCancel: () => void;
}

const SATSUKI_COST_STEPS: CostStep[] = [
  { kind: 'CB', count: 2, label: 'Counter Blast (2)' },
  { kind: 'SB', count: 1, label: 'Soul Blast (1)' },
];

export const SatsukiShoModal: React.FC<SatsukiShoModalProps> = ({
  isOpen,
  canPayCb2Sb1,
  maxSelectable,
  restedRearguards,
  player,
  onPickRcOnField,
  onConfirm,
  onCancel,
}) => {
  const [selectedZones, setSelectedZones] = useState<UnitZone[]>([]);
  const [inlineCost, setInlineCost] = useState<ResolvedCostSelection>({});
  const autoOpenedRef = useRef<boolean>(false);

  const hasCost = Boolean(player) && hasAnyEffectiveCost(player, SATSUKI_COST_STEPS);
  const { step, goToSkill, backToCost } = useTwoStepCost(isOpen, hasCost);

  const openSequentialFieldPick = (alreadyPicked: UnitZone[]) => {
    if (!onPickRcOnField) return;
    const cap = Math.min(maxSelectable, restedRearguards.length);
    if (alreadyPicked.length >= cap) return;
    onPickRcOnField({
      title: `Satsuki Sho — เลือกเรียร์การ์ดที่ Rest เพื่อ [Stand] (${alreadyPicked.length}/${cap})`,
      subtitle: 'แตะเลือกช่องเรียร์การ์ด (RC) บนสนามจริงที่ต้องการ [Stand]',
      requireOccupied: true,
      allowedZones: restedRearguards.map((r) => r.zone),
      excludedZones: alreadyPicked,
      highlightVariant: 'STAND',
      onSelectZone: (zone) => {
        const next = alreadyPicked.includes(zone) ? alreadyPicked : [...alreadyPicked, zone];
        setSelectedZones(next);
        if (next.length < cap) {
          openSequentialFieldPick(next);
        }
      },
      onCancel: () => {},
    });
  };

  useEffect(() => {
    if (isOpen) {
      setSelectedZones([]);
      setInlineCost({});
      autoOpenedRef.current = false;
    } else {
      autoOpenedRef.current = false;
    }
  }, [isOpen]);

  useEffect(() => {
    if (
      !isOpen ||
      step !== 'SKILL' ||
      !onPickRcOnField ||
      restedRearguards.length === 0 ||
      maxSelectable <= 0 ||
      selectedZones.length > 0 ||
      autoOpenedRef.current
    ) {
      return;
    }
    autoOpenedRef.current = true;
    openSequentialFieldPick([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, step, onPickRcOnField, restedRearguards.length, maxSelectable]);

  if (!isOpen) return null;

  const handleToggle = (zone: UnitZone) => {
    if (selectedZones.includes(zone)) {
      setSelectedZones(selectedZones.filter((z) => z !== zone));
    } else if (selectedZones.length < maxSelectable) {
      setSelectedZones([...selectedZones, zone]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div className="relative w-full max-w-xl bg-gradient-to-b from-slate-900 via-purple-950/40 to-slate-950 border border-purple-500/50 rounded-2xl shadow-2xl p-6 text-white max-h-[90vh] flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-purple-500/30 pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-600/30 border border-purple-500/50 rounded-xl text-purple-300">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-400 to-amber-300">
                AUTO · Set Order "Satsuki Sho"
              </h2>
              <p className="text-xs text-purple-200/80 mt-0.5">
                แวนการ์ดโจมตี (มีออเดอร์ ≥ 5 ใบ &amp; Persona Ride) ➔ COST[CB(2), SB(1)]: เลือก [Stand] เรียร์การ์ด 1 ใบต่อออเดอร์ทุกๆ 2 ใบ!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <TwoStepProgressBar
          step={step}
          hasCost={hasCost}
          costSummary="CB(2) + SB(1)"
          onBackToCost={backToCost}
        />

        {step === 'COST' && player ? (
          <TwoStepCostView
            player={player}
            steps={SATSUKI_COST_STEPS}
            value={inlineCost}
            onChange={setInlineCost}
            canAfford={canPayCb2Sb1}
            insufficientMessage="ดาเมจหงายหรือ Soul ไม่พอจ่าย COST [CB(2) + SB(1)]"
            skillPreview={
              <span>
                จ่าย <span className="font-bold text-amber-300">[CB(2) + SB(1)]</span> ก่อนเพื่อเลือก [Stand] เรียร์การ์ดสูงสุด {maxSelectable} ใบ
              </span>
            }
            costSelectorTitle="เลือกดาเมจและโซลเพื่อจ่าย [CB(2) + SB(1)]"
            cancelLabel="ไม่ใช้งาน / ข้ามสกิล"
            confirmCostLabel="ยืนยันจ่าย [CB(2)+SB(1)] ➔ ไปเลือกเรียร์การ์ด Stand"
            onCancel={onCancel}
            onProceedToSkill={goToSkill}
          />
        ) : (
          <>
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                  เลือกยูนิตที่ Rest เพื่อทำการ [Stand] ({selectedZones.length}/{maxSelectable} ใบ)
                </span>
                <div className="flex items-center gap-2">
                  {onPickRcOnField && restedRearguards.length > 0 && selectedZones.length < maxSelectable && (
                    <button
                      type="button"
                      onClick={() => openSequentialFieldPick(selectedZones)}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/70 text-[10px] font-black text-cyan-200 flex items-center gap-1 cursor-pointer"
                    >
                      <MapPin className="w-3 h-3" /> จิ้มบนสนาม
                    </button>
                  )}
                  <span className="text-xs text-slate-400">(คำนวณจากทุกๆ 2 ออเดอร์การ์ด)</span>
                </div>
              </div>

              {restedRearguards.length === 0 ? (
                <div className="p-8 text-center text-slate-400 border border-slate-800 rounded-xl bg-slate-950/40">
                  ไม่มียูนิตที่อยู่ในสภาพ Rest บนช่อง RC
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 p-3 bg-slate-950/50 rounded-xl border border-slate-800">
                  {restedRearguards.map(({ zone, unit }) => {
                    const isSelected = selectedZones.includes(zone);
                    return (
                      <div
                        key={`satsuki-stand-${zone}`}
                        onClick={() => handleToggle(zone)}
                        className={`p-2 rounded-xl border flex flex-col items-center cursor-pointer transition select-none ${
                          isSelected
                            ? 'border-purple-400 bg-purple-500/20 ring-2 ring-purple-400'
                            : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                        }`}
                      >
                        <div className="text-[10px] font-bold text-slate-400 mb-1">
                          {zone.replace('RC_', '')}
                        </div>
                        <div className="shrink-0 mb-1">
                          <CardView card={unit.card} size="sm" selectionCardView />
                        </div>
                        <div className="text-[10px] text-center font-bold truncate w-full text-slate-200">
                          {unit.card.name}
                        </div>
                        <span className="text-[9px] text-amber-300 font-semibold mt-0.5">
                          {isSelected ? '✓ เลือก Stand' : 'Rest อยู่'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-purple-500/30 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs sm:text-sm font-semibold transition cursor-pointer"
              >
                ไม่ใช้งาน / ข้ามสกิล
              </button>

              <button
                type="button"
                onClick={() => onConfirm(selectedZones, inlineCost)}
                disabled={!canPayCb2Sb1 || selectedZones.length === 0}
                className={`px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all ${
                  canPayCb2Sb1 && selectedZones.length > 0
                    ? 'bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 text-white shadow-purple-600/40 hover:scale-105 active:scale-95 cursor-pointer'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-60'
                }`}
              >
                <RotateCw className="w-4 h-4" />
                <span>ยืนยัน Stand ({selectedZones.length} ใบ)</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
