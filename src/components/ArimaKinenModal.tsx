import React, { useEffect, useState } from 'react';
import { CostStep, PlayerField, ResolvedCostSelection } from '../types/game';
import {
  TwoStepCostView,
  TwoStepProgressBar,
  hasAnyEffectiveCost,
  useTwoStepCost,
} from './TwoStepCostShell';
import { Sparkles, X, Award } from 'lucide-react';

interface ArimaKinenModalProps {
  isOpen: boolean;
  orderIndex: number;
  fieldCount: number;
  hasFaceUpDamage: boolean;
  player?: PlayerField | null;
  onConfirm: (paidCost?: ResolvedCostSelection) => void;
  onCancel: () => void;
}

const ARIMA_COST_STEPS: CostStep[] = [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }];

export const ArimaKinenModal: React.FC<ArimaKinenModalProps> = ({
  isOpen,
  orderIndex: _orderIndex,
  fieldCount,
  hasFaceUpDamage,
  player,
  onConfirm,
  onCancel,
}) => {
  const [inlineCost, setInlineCost] = useState<ResolvedCostSelection>({});
  const isEligible = fieldCount >= 3;
  const hasCost = Boolean(player) && isEligible && hasAnyEffectiveCost(player, ARIMA_COST_STEPS);
  const { step, goToSkill, backToCost } = useTwoStepCost(isOpen, hasCost);

  useEffect(() => {
    if (isOpen) {
      setInlineCost({});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
      <div className="bg-gradient-to-b from-slate-900 via-amber-950/50 to-slate-950 border-2 border-amber-500 rounded-3xl p-5 max-w-md w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-amber-400">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-black px-1.5 py-0.5 rounded">
                  RegalisPiece
                </span>
                <h3 className="text-base font-black text-amber-300">Arima Kinen</h3>
              </div>
              <p className="text-[11px] text-slate-300">Set Order / สนาม (Field) · เกรด 1</p>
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

        {/* Condition Check */}
        <div className="p-3 bg-black/50 border border-amber-500/30 rounded-2xl flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">เซ็ทออเดอร์สนามในออเดอร์โซน:</span>
            <span className="font-mono font-bold text-amber-300">{fieldCount} ใบ</span>
          </div>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
              isEligible
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
            }`}
          >
            {isEligible ? 'สนามครบ 3 ใบ (พร้อมใช้งาน)' : 'ยังไม่ครบ 3 ใบ'}
          </span>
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
            steps={ARIMA_COST_STEPS}
            value={inlineCost}
            onChange={setInlineCost}
            canAfford={hasFaceUpDamage}
            insufficientMessage="ไม่มีดาเมจที่หงายอยู่เพื่อจ่าย Counter Blast (CB(1))"
            skillPreview={
              <span>
                ACT [ออเดอร์โซน] 1/Turn: จ่าย <span className="font-bold text-amber-300">[CB(1)]</span> ➔ ยูนิต &lt;สาวม้า&gt; ทั้งหมดของคุณได้รับ [Power]+5,000 จนจบเทิร์น
              </span>
            }
            costSelectorTitle="เลือกดาเมจหงายเพื่อคว่ำจ่าย [CB(1)]"
            cancelLabel="ยกเลิก"
            confirmCostLabel="ยืนยันจ่าย [CB(1)] ➔ ไปขั้นใช้สกิล"
            onCancel={onCancel}
            onProceedToSkill={goToSkill}
          />
        ) : (
          <>
            <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/25 text-xs text-amber-200/90 leading-relaxed space-y-2">
              <p className="text-amber-100 font-bold bg-black/40 p-2.5 rounded-xl border border-white/5">
                ★ ยูนิตที่มี &lt;สาวม้า&gt; บนสนามทั้งหมดของคุณ ได้รับ{' '}
                <span className="text-amber-300 font-black">[Power]+5000</span> จนจบเทิร์น!
              </p>
            </div>

            <div className="flex gap-2 pt-1 border-t border-white/10">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={!isEligible || !hasFaceUpDamage}
                onClick={() => onConfirm(inlineCost)}
                className={`flex-1 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-lg ${
                  isEligible && hasFaceUpDamage
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 shadow-amber-500/30 active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-4 h-4 fill-current" />
                <span>เปิดใช้สกิล: สาวม้าทั้งหมด +5000</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
