import React, { useEffect, useState } from 'react';
import { CostStep, PlayerField, ResolvedCostSelection, UnitZone } from '../types/game';
import {
  TwoStepCostView,
  TwoStepProgressBar,
  hasAnyEffectiveCost,
  useTwoStepCost,
} from './TwoStepCostShell';
import { Flame, X, Sparkles } from 'lucide-react';

interface ArcsSkillModalProps {
  isOpen: boolean;
  zone: UnitZone;
  hasFaceUpDamage: boolean;
  player?: PlayerField | null;
  onConfirm: (paidCost?: ResolvedCostSelection) => void;
  onCancel: () => void;
}

const ARCS_COST_STEPS: CostStep[] = [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }];

export const ArcsSkillModal: React.FC<ArcsSkillModalProps> = ({
  isOpen,
  zone: _zone,
  hasFaceUpDamage,
  player,
  onConfirm,
  onCancel,
}) => {
  const [inlineCost, setInlineCost] = useState<ResolvedCostSelection>({});
  const hasCost = Boolean(player) && hasAnyEffectiveCost(player, ARCS_COST_STEPS);
  const { step, goToSkill, backToCost } = useTwoStepCost(isOpen, hasCost);

  useEffect(() => {
    if (isOpen) {
      setInlineCost({});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-gradient-to-b from-slate-900 via-rose-950/60 to-slate-950 border-2 border-red-500 rounded-3xl p-5 max-w-md w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-red-500/30 pb-3">
          <div className="flex items-center gap-2.5 text-red-400">
            <div className="w-10 h-10 rounded-2xl bg-red-500/20 border border-red-500/50 flex items-center justify-center">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-black text-sm text-amber-300">
                สกิล [AUTO] · เวลรีนา•อารุคซ์ (Vairina Arcs)
              </h3>
              <span className="text-[10px] text-slate-300">
                เมื่อยูนิตนี้ลงสนามบนช่อง RC ในสภาพ &lt;overDress&gt;
              </span>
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
          costSummary="CB(1)"
          onBackToCost={backToCost}
        />

        {step === 'COST' && player ? (
          <TwoStepCostView
            player={player}
            steps={ARCS_COST_STEPS}
            value={inlineCost}
            onChange={setInlineCost}
            canAfford={hasFaceUpDamage}
            insufficientMessage="ไม่มีดาเมจหงายหน้าสำหรับจ่าย Counter Blast (CB(1))"
            skillPreview={
              <span>
                ต้องการจ่าย <span className="text-amber-300 font-bold">[Cost: CB(1)]</span> เพื่อใช้งานความสามารถ: จั่วการ์ด 2 ใบ และ +5,000 Power จนจบเทิร์น
              </span>
            }
            costSelectorTitle="เลือกดาเมจหงายเพื่อคว่ำจ่าย [CB(1)]"
            cancelLabel="ไม่จ่าย CB 1 (ข้ามสกิล)"
            confirmCostLabel="ยืนยันจ่าย [CB(1)] ➔ ไปขั้นใช้สกิล"
            onCancel={onCancel}
            onProceedToSkill={goToSkill}
          />
        ) : (
          <>
            <div className="text-xs text-slate-200 bg-black/45 p-3.5 rounded-xl border border-cyan-500/30 leading-relaxed space-y-1.5">
              <div className="text-[11px] font-black text-cyan-300 uppercase tracking-wide">
                ผลของสกิลที่จะทำงาน:
              </div>
              <p>
                <span className="text-emerald-300 font-bold">จั่วการ์ด 2 ใบ</span> และยูนิตนี้ได้รับ{' '}
                <span className="text-amber-300 font-black">[Power]+5,000</span> จนจบเทิร์นของคุณ!
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                disabled={!hasFaceUpDamage}
                onClick={() => onConfirm(inlineCost)}
                className={`w-full py-3 rounded-xl font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all ${
                  hasFaceUpDamage
                    ? 'bg-gradient-to-r from-red-600 to-amber-500 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer shadow-red-500/30'
                    : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-4 h-4 fill-current" />
                <span>ใช้งานสกิล ➔ จั่ว 2 ใบ &amp; รับ +5,000 Power!</span>
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 transition-colors cursor-pointer"
              >
                ยกเลิก (ข้ามสกิล)
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
