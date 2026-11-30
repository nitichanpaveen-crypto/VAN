import React, { useEffect, useState } from 'react';
import { CostStep, PlayerField, ResolvedCostSelection } from '../types/game';
import {
  TwoStepCostView,
  TwoStepProgressBar,
  hasAnyEffectiveCost,
  useTwoStepCost,
} from './TwoStepCostShell';
import { Sparkles, X, Heart, Layers } from 'lucide-react';

interface ScarletCallModalProps {
  isOpen: boolean;
  soulCount: number;
  orderCount: number;
  player?: PlayerField | null;
  onConfirm: (paidCost?: ResolvedCostSelection) => void;
  onCancel: () => void;
}

const SCARLET_COST_STEPS: CostStep[] = [{ kind: 'SB', count: 2, label: 'Soul Blast (2)' }];

export const ScarletCallModal: React.FC<ScarletCallModalProps> = ({
  isOpen,
  soulCount,
  orderCount,
  player,
  onConfirm,
  onCancel,
}) => {
  const [inlineCost, setInlineCost] = useState<ResolvedCostSelection>({});
  const canPay = soulCount >= 2 && orderCount >= 4;
  const hasCost = Boolean(player) && hasAnyEffectiveCost(player, SCARLET_COST_STEPS);
  const { step, goToSkill, backToCost } = useTwoStepCost(isOpen, hasCost);

  useEffect(() => {
    if (isOpen) {
      setInlineCost({});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
      <div className="bg-gradient-to-b from-slate-900 via-pink-950/40 to-slate-950 border-2 border-rose-500 rounded-3xl p-5 max-w-md w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-rose-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/50 flex items-center justify-center text-rose-400">
              <Heart className="w-6 h-6 fill-rose-500/30 text-rose-400" />
            </div>
            <div>
              <h3 className="text-base font-black text-rose-300">
                ลูกสาวผู้น่ารักของทาคิออน สกาเล็ต
              </h3>
              <p className="text-[11px] text-slate-300">
                สกิล [AUTO] เมื่อคอลลง [RC] (มีการ์ดใน Order Zone ≥ 4 ใบ)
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

        {/* Condition Check */}
        <div className="p-3.5 rounded-2xl bg-black/40 border border-rose-500/30 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-pink-400" /> การ์ดใน Order Zone:
            </span>
            <span className={`font-mono font-bold ${orderCount >= 4 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {orderCount} / 4 ใบ {orderCount >= 4 ? '✓' : '✗'}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-yellow-400" /> จำนวน Soul ที่มี:
            </span>
            <span className={`font-mono font-bold ${soulCount >= 2 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {soulCount} / 2 ใบ {soulCount >= 2 ? '✓' : '✗'}
            </span>
          </div>
        </div>

        <TwoStepProgressBar
          step={step}
          hasCost={hasCost}
          costSummary="SB(2)"
          onBackToCost={backToCost}
        />

        {step === 'COST' && player ? (
          <TwoStepCostView
            player={player}
            steps={SCARLET_COST_STEPS}
            value={inlineCost}
            onChange={setInlineCost}
            canAfford={canPay}
            insufficientMessage="จำนวน Soul หรือ Order Zone ยังไม่ครบตามเงื่อนไข"
            skillPreview={
              <span>
                จ่าย COST <span className="font-bold text-amber-300">[Soul Blast (2)]</span> ➔ จั่วการ์ด 2 ใบ
              </span>
            }
            costSelectorTitle="เลือกโซล 2 ใบเพื่อจ่าย [SB(2)]"
            cancelLabel="ข้ามความสามารถ (ไม่จ่าย)"
            confirmCostLabel="ยืนยันจ่าย [SB(2)] ➔ ไปขั้นใช้สกิล"
            onCancel={onCancel}
            onProceedToSkill={goToSkill}
          />
        ) : (
          <>
            <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/20 text-xs text-rose-200/90 leading-relaxed">
              พร้อมเปิดใช้งานความสามารถ ➔{' '}
              <span className="font-bold text-emerald-300">จั่วการ์ด 2 ใบ</span>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => onConfirm(inlineCost)}
                disabled={!canPay}
                className={`flex-1 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canPay
                    ? 'bg-gradient-to-r from-rose-500 to-pink-500 hover:brightness-110 text-white shadow-rose-900/50 active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>เปิดใช้สกิล ➔ จั่ว 2 ใบ</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
