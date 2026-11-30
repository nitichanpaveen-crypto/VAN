import React, { useEffect, useRef, useState } from 'react';
import { Card, CostStep, FieldUnit, PendingFieldRcCall, PlayerField, ResolvedCostSelection, UnitZone } from '../types/game';
import { X, Check, FlaskConical, MapPin } from 'lucide-react';
import { CardView } from './CardView';
import {
  TwoStepCostView,
  TwoStepProgressBar,
  hasAnyEffectiveCost,
  useTwoStepCost,
} from './TwoStepCostShell';

interface TachyonMedicineModalProps {
  isOpen: boolean;
  hand: Card[];
  canPayCb1: boolean;
  rearguards: { zone: UnitZone; unit: FieldUnit }[];
  player?: PlayerField | null;
  onPickRcOnField?: (req: PendingFieldRcCall) => void;
  onConfirm: (handDiscardIndex: number, targetRcZone?: UnitZone, paidCost?: ResolvedCostSelection) => void;
  onCancel: () => void;
}

const MEDICINE_COST_STEPS: CostStep[] = [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }];

export const TachyonMedicineModal: React.FC<TachyonMedicineModalProps> = ({
  isOpen,
  hand,
  canPayCb1,
  rearguards,
  player,
  onPickRcOnField,
  onConfirm,
  onCancel,
}) => {
  const [selectedHandIndex, setSelectedHandIndex] = useState<number | null>(null);
  const [selectedRcZone, setSelectedRcZone] = useState<UnitZone | null>(null);
  const [inlineCost, setInlineCost] = useState<ResolvedCostSelection>({});
  const autoOpenedKeyRef = useRef<string | null>(null);

  const hasCost = Boolean(player) && hasAnyEffectiveCost(player, MEDICINE_COST_STEPS);
  const { step, goToSkill, backToCost } = useTwoStepCost(isOpen, hasCost);

  const openFieldPick = () => {
    if (!onPickRcOnField || rearguards.length === 0) return;
    onPickRcOnField({
      title: 'ยาปริศนาของทาคิออน — เลือกช่อง (RC) บนสนามรับ +5,000',
      subtitle: 'แตะเลือกช่องเรียร์การ์ด (RC) บนสนามจริงก่อน เผื่อกรณีเปิดไม่เจอ Trigger',
      requireOccupied: true,
      allowedZones: rearguards.map((r) => r.zone),
      highlightVariant: 'BUFF',
      onSelectZone: (zone) => setSelectedRcZone(zone),
      onCancel: () => {},
    });
  };

  useEffect(() => {
    if (isOpen) {
      setSelectedHandIndex(null);
      setSelectedRcZone(null);
      setInlineCost({});
      autoOpenedKeyRef.current = null;
    } else {
      autoOpenedKeyRef.current = null;
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || step !== 'SKILL' || !onPickRcOnField || rearguards.length === 0 || selectedRcZone) return;
    if (autoOpenedKeyRef.current === 'SKILL') return;
    autoOpenedKeyRef.current = 'SKILL';
    openFieldPick();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, step, onPickRcOnField, rearguards.length, selectedRcZone]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div className="relative w-full max-w-xl bg-gradient-to-b from-slate-900 via-cyan-950/40 to-slate-950 border border-cyan-500/50 rounded-2xl shadow-2xl p-6 text-white max-h-[90vh] flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-cyan-600/30 border border-cyan-500/50 rounded-xl text-cyan-300">
              <FlaskConical className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-400 to-indigo-300">
                ACT 1/Turn · ยาปริศนาของทาคิออน
              </h2>
              <p className="text-xs text-cyan-200/80 mt-0.5">
                COST[CB(1), ทิ้งการ์ดบนมือ 1 ใบ]: แสดงใบบนสุดของเด็ค ➔ ถ้าเป็น Trigger แสดงผล &amp; ขึ้นมือ, ถ้าไม่ใช่ +5000 RC 1 ใบ!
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
          costSummary="CB(1)"
          onBackToCost={backToCost}
        />

        {step === 'COST' && player ? (
          <TwoStepCostView
            player={player}
            steps={MEDICINE_COST_STEPS}
            value={inlineCost}
            onChange={setInlineCost}
            canAfford={canPayCb1 && hand.length >= 1}
            insufficientMessage={
              !canPayCb1 ? 'ดาเมจหงายไม่พอจ่าย [CB(1)]' : 'ไม่มีการ์ดบนมือสำหรับทิ้งเป็นคอสท์'
            }
            skillPreview={
              <span>
                เลือกจ่าย <span className="font-bold text-amber-300">[CB(1)]</span> ก่อน จากนั้นไปเลือกการ์ดบนมือ 1 ใบที่จะทิ้งและช่อง RC รับ +5,000 Power
              </span>
            }
            costSelectorTitle="เลือกดาเมจหงายเพื่อคว่ำจ่าย [CB(1)]"
            cancelLabel="ยกเลิก"
            confirmCostLabel="ยืนยันจ่าย [CB(1)] ➔ ไปเลือกการ์ดทิ้ง & RC"
            onCancel={onCancel}
            onProceedToSkill={goToSkill}
          />
        ) : (
          <>
            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              <div>
                <span className="text-xs font-bold text-slate-300 block mb-2 uppercase tracking-wider">
                  1. เลือกการ์ดบนมือเพื่อทิ้งลง Drop Zone ({hand.length} ใบ)
                </span>
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 p-3 bg-slate-950/50 rounded-xl border border-slate-800">
                  {hand.map((card, idx) => {
                    const isSelected = selectedHandIndex === idx;
                    return (
                      <div
                        key={`hand-${idx}-${card.id}`}
                        onClick={() => setSelectedHandIndex(idx)}
                        className={`p-1 rounded-xl border flex flex-col items-center cursor-pointer transition select-none ${
                          isSelected
                            ? 'border-cyan-400 bg-cyan-500/20 ring-2 ring-cyan-400'
                            : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                        }`}
                      >
                        <div className="shrink-0">
                          <CardView card={card} size="sm" selectionCardView />
                        </div>
                        <div className="mt-1 text-[10px] text-center font-bold truncate w-full text-slate-200">
                          {card.name}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {rearguards.length > 0 && (
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold text-amber-300 block uppercase tracking-wider">
                      2. เลือกช่อง RC รับ +5,000 Power (กรณีเปิดไม่เจอ Trigger)
                      {selectedRcZone ? ` — เลือก: ${selectedRcZone.replace('RC_', '')}` : ''}
                    </span>
                    {onPickRcOnField && (
                      <button
                        type="button"
                        onClick={openFieldPick}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/70 text-[10px] font-black text-amber-200 flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <MapPin className="w-3 h-3" /> {selectedRcZone ? 'เปลี่ยนช่องบนสนาม' : 'จิ้มบนสนาม'}
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 p-3 bg-slate-950/50 rounded-xl border border-slate-800">
                    {rearguards.map(({ zone, unit }) => {
                      const isSelected = selectedRcZone === zone;
                      return (
                        <div
                          key={`rc-${zone}`}
                          onClick={() => setSelectedRcZone(isSelected ? null : zone)}
                          className={`p-1.5 rounded-xl border flex flex-col items-center cursor-pointer transition select-none ${
                            isSelected
                              ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400'
                              : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                          }`}
                        >
                          <div className="text-[9px] font-bold text-slate-400 mb-0.5">
                            {zone.replace('RC_', '')}
                          </div>
                          <div className="shrink-0 mb-1">
                            <CardView card={unit.card} size="xs" selectionCardView />
                          </div>
                          <div className="text-[9px] text-center font-bold truncate w-full text-slate-200">
                            {unit.card.name}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-cyan-500/30 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs sm:text-sm font-semibold transition cursor-pointer"
              >
                ยกเลิก
              </button>

              <button
                type="button"
                onClick={() =>
                  selectedHandIndex !== null &&
                  onConfirm(selectedHandIndex, selectedRcZone || undefined, inlineCost)
                }
                disabled={!canPayCb1 || selectedHandIndex === null}
                className={`px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all ${
                  canPayCb1 && selectedHandIndex !== null
                    ? 'bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 text-white shadow-cyan-600/40 hover:scale-105 active:scale-95 cursor-pointer'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-60'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>ทิ้งการ์ด &amp; เปิดยาปริศนา</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
