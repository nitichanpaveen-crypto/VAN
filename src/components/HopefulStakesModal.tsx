import React, { useEffect, useState } from 'react';
import { CostStep, PlayerField, ResolvedCostSelection } from '../types/game';
import {
  TwoStepCostView,
  TwoStepProgressBar,
  hasAnyEffectiveCost,
  useTwoStepCost,
} from './TwoStepCostShell';
import { Sparkles, X, Trophy } from 'lucide-react';

interface HopefulStakesModalProps {
  isOpen: boolean;
  soulCount: number;
  player?: PlayerField | null;
  onConfirm: (paidCost?: ResolvedCostSelection) => void;
  onCancel: () => void;
}

const HOPEFUL_COST_STEPS: CostStep[] = [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }];

export const HopefulStakesModal: React.FC<HopefulStakesModalProps> = ({
  isOpen,
  soulCount,
  player,
  onConfirm,
  onCancel,
}) => {
  const [inlineCost, setInlineCost] = useState<ResolvedCostSelection>({});
  const canPay = soulCount >= 1;
  const hasCost = Boolean(player) && hasAnyEffectiveCost(player, HOPEFUL_COST_STEPS);
  const { step, goToSkill, backToCost } = useTwoStepCost(isOpen, hasCost);

  useEffect(() => {
    if (isOpen) {
      setInlineCost({});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
      <div className="bg-gradient-to-b from-slate-900 via-indigo-950/40 to-slate-950 border-2 border-indigo-500 rounded-3xl p-5 max-w-md w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-indigo-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/50 flex items-center justify-center text-indigo-400">
              <Trophy className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-base font-black text-indigo-300">
                โฮปฟูล สเตกส์ (Hopeful Stakes)
              </h3>
              <p className="text-[11px] text-slate-300">
                สกิล [AUTO] เมื่อเข้าสู่ออเดอร์โซน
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
        <div className="p-3.5 rounded-2xl bg-black/40 border border-indigo-500/30 flex items-center justify-between text-xs">
          <span className="text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-yellow-400" /> จำนวน Soul ที่มี:
          </span>
          <span className={`font-mono font-bold ${canPay ? 'text-emerald-400' : 'text-rose-400'}`}>
            {soulCount} / 1 ใบ {canPay ? '✓' : '✗'}
          </span>
        </div>

        <TwoStepProgressBar
          step={step}
          hasCost={hasCost}
          costSummary="SB(1)"
          onBackToCost={backToCost}
        />

        {step === 'COST' && player ? (
          <TwoStepCostView
            player={player}
            steps={HOPEFUL_COST_STEPS}
            value={inlineCost}
            onChange={setInlineCost}
            canAfford={canPay}
            insufficientMessage="การ์ดใน Soul ไม่พอสำหรับจ่าย [SB(1)]"
            skillPreview={
              <span>
                การ์ด <span className="font-bold text-white">[โฮปฟูล สเตกส์]</span> เข้าสู่ Order Zone! จ่าย <span className="font-bold text-amber-300">[Soul Blast (1)]</span> เพื่อจั่วการ์ด 1 ใบ
              </span>
            }
            costSelectorTitle="เลือกโซล 1 ใบเพื่อจ่าย [SB(1)]"
            cancelLabel="ข้ามความสามารถ (ไม่จ่าย)"
            confirmCostLabel="ยืนยันจ่าย [SB(1)] ➔ ไปขั้นใช้สกิล"
            onCancel={onCancel}
            onProceedToSkill={goToSkill}
          />
        ) : (
          <>
            <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/20 text-xs text-indigo-200/90 leading-relaxed">
              พร้อมใช้งานความสามารถ <span className="font-bold text-white">[โฮปฟูล สเตกส์]</span> ➔{' '}
              <span className="font-bold text-emerald-300">จั่วการ์ด 1 ใบ</span>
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
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-500 hover:brightness-110 text-white shadow-indigo-900/50 active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>เปิดใช้สกิล ➔ จั่ว 1 ใบ</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
