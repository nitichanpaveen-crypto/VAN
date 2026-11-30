import React, { useEffect, useState } from 'react';
import { CostStep, PlayerField, ResolvedCostSelection } from '../types/game';
import {
  InlineCostSelector,
  getEffectiveCostStepCount,
  isInlineCostComplete,
} from './InlineCostSelector';
import { ArrowLeft, ArrowRight, CheckCircle2, Coins, Sparkles } from 'lucide-react';

export type SkillStepPhase = 'COST' | 'SKILL';

export function hasAnyEffectiveCost(
  player: PlayerField | null | undefined,
  steps: CostStep[]
): boolean {
  if (steps.length === 0) return false;
  if (!player) {
    return steps.some((s) => s.count > 0);
  }
  return steps.some((s) => getEffectiveCostStepCount(player, s) > 0);
}

export function formatCostStepsBadge(
  steps: CostStep[],
  player?: PlayerField | null
): string {
  const parts: string[] = [];
  for (const s of steps) {
    const count = player ? getEffectiveCostStepCount(player, s) : s.count;
    if (count > 0) {
      parts.push(`${s.kind}(${count})`);
    }
  }
  return parts.join(' + ');
}

export function useTwoStepCost(
  isOpen: boolean,
  hasCost: boolean,
  resetKey?: string | number | null
) {
  const [step, setStep] = useState<SkillStepPhase>(hasCost ? 'COST' : 'SKILL');

  useEffect(() => {
    if (isOpen) {
      setStep(hasCost ? 'COST' : 'SKILL');
    }
  }, [isOpen, hasCost, resetKey]);

  return {
    step,
    setStep,
    goToSkill: () => setStep('SKILL'),
    backToCost: () => setStep('COST'),
  };
}

interface TwoStepHeaderBadgeProps {
  step: SkillStepPhase;
  hasCost: boolean;
  costSummary?: string;
  onBackToCost?: () => void;
}

export const TwoStepProgressBar: React.FC<TwoStepHeaderBadgeProps> = ({
  step,
  hasCost,
  costSummary,
  onBackToCost,
}) => {
  if (!hasCost) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-950/80 border border-white/10 px-3 py-2 text-[11px]">
      <div className="flex items-center gap-2">
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-black transition-colors ${
            step === 'COST'
              ? 'bg-amber-400 text-slate-950 shadow-sm'
              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
          }`}
        >
          {step === 'SKILL' ? (
            <CheckCircle2 className="w-3 h-3" />
          ) : (
            <Coins className="w-3 h-3" />
          )}
          <span>ขั้น 1/2 : จ่ายค่าคอสท์{costSummary ? ` (${costSummary})` : ''}</span>
        </span>
        <span className="text-slate-600 font-black">➔</span>
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-black transition-colors ${
            step === 'SKILL'
              ? 'bg-cyan-400 text-slate-950 shadow-sm'
              : 'bg-slate-800/80 text-slate-400 border border-slate-700'
          }`}
        >
          <Sparkles className="w-3 h-3" />
          <span>ขั้น 2/2 : ใช้สกิล</span>
        </span>
      </div>

      {step === 'SKILL' && onBackToCost && (
        <button
          type="button"
          onClick={onBackToCost}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-[10px] border border-amber-500/30 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3 h-3" />
          <span>แก้ไขคอสท์</span>
        </button>
      )}
    </div>
  );
};

interface TwoStepCostViewProps {
  player: PlayerField;
  steps: CostStep[];
  value: ResolvedCostSelection;
  onChange: (next: ResolvedCostSelection) => void;
  canAfford?: boolean;
  insufficientMessage?: string;
  skillPreview?: React.ReactNode;
  costSelectorTitle?: string;
  cancelLabel?: string;
  confirmCostLabel?: string;
  accentClass?: string;
  onCancel: () => void;
  onProceedToSkill: () => void;
  extraCostContent?: React.ReactNode;
  extraCostReady?: boolean;
}

export const TwoStepCostView: React.FC<TwoStepCostViewProps> = ({
  player,
  steps,
  value,
  onChange,
  canAfford = true,
  insufficientMessage = 'ทรัพยากรสำหรับจ่ายค่าคอสท์ไม่เพียงพอ',
  skillPreview,
  costSelectorTitle = 'เลือกการ์ดในดาเมจ / โซล เพื่อจ่ายค่าคอสท์',
  cancelLabel = 'ไม่จ่าย (ข้ามสกิล)',
  confirmCostLabel = 'ยืนยันจ่ายคอสท์ ➔ เลือกใช้สกิล',
  accentClass,
  onCancel,
  onProceedToSkill,
  extraCostContent,
  extraCostReady = true,
}) => {
  const inlineReady = isInlineCostComplete(player, steps, value);
  const canProceed = canAfford && inlineReady && extraCostReady;

  return (
    <div className="flex flex-col gap-3">
      {skillPreview && (
        <div className="p-3 rounded-xl bg-black/45 border border-white/10 text-xs text-slate-200 leading-relaxed">
          {skillPreview}
        </div>
      )}

      {!canAfford ? (
        <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/45 text-xs text-rose-200 font-bold text-center">
          ⚠️ {insufficientMessage}
        </div>
      ) : (
        <InlineCostSelector
          player={player}
          steps={steps}
          value={value}
          onChange={onChange}
          title={costSelectorTitle}
        />
      )}

      {extraCostContent}

      <div className="flex flex-col-reverse sm:flex-row items-center gap-2.5 pt-2 border-t border-white/10">
        <button
          type="button"
          onClick={onCancel}
          className="w-full sm:w-1/3 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors cursor-pointer"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          disabled={!canProceed}
          onClick={onProceedToSkill}
          className={`w-full sm:w-2/3 py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
            canProceed
              ? `bg-gradient-to-r ${accentClass || 'from-amber-500 via-yellow-400 to-orange-400 text-slate-950'} hover:brightness-110 active:scale-95 cursor-pointer shadow-amber-500/25`
              : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
          }`}
        >
          <Coins className="w-4 h-4" />
          <span>{confirmCostLabel}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
