import React from 'react';
import { CostStep, PlayerField, ResolvedCostSelection } from '../types/game';
import { CardView } from './CardView';
import { isGoAheadMikani } from '../utils/gameLogic';
import { Check, Flame, Heart, Layers, RotateCcw } from 'lucide-react';

interface InlineCostSelectorProps {
  player: PlayerField;
  steps: CostStep[];
  value: ResolvedCostSelection;
  onChange: (next: ResolvedCostSelection) => void;
  title?: string;
}

export function getEffectiveCostStepCount(player: PlayerField, step: CostStep): number {
  if (step.kind === 'CC') {
    return Math.min(step.count, player.damage.filter((d) => !d.isFaceUp).length);
  }
  if (step.kind === 'HEAL') {
    return Math.min(step.count, player.damage.length);
  }
  return step.count;
}

export function isInlineCostComplete(
  player: PlayerField,
  steps: CostStep[],
  selection: ResolvedCostSelection
): boolean {
  for (const step of steps) {
    const required = getEffectiveCostStepCount(player, step);
    if (required === 0) continue;
    if (step.kind === 'CB') {
      const picked = selection.cbIndices || [];
      if (picked.length !== required) return false;
      if (picked.some((idx) => !player.damage[idx]?.isFaceUp)) return false;
    } else if (step.kind === 'CC') {
      const picked = selection.ccIndices || [];
      if (picked.length !== required) return false;
      if (picked.some((idx) => !player.damage[idx] || player.damage[idx].isFaceUp)) return false;
    } else if (step.kind === 'HEAL') {
      const picked = selection.healIndices || [];
      if (picked.length !== required) return false;
      if (picked.some((idx) => !player.damage[idx])) return false;
    } else if (step.kind === 'SB') {
      const picked = selection.sbIndices || [];
      if (picked.length !== required) return false;
      const excluded = step.excludeSoulIndices || [];
      const seenNames = new Set<string>();
      for (const idx of picked) {
        const card = player.soul[idx];
        if (!card || excluded.includes(idx)) return false;
        if (
          step.requiredNameKeywords &&
          step.requiredNameKeywords.length > 0 &&
          !step.requiredNameKeywords.some((kw) => card.name.toLowerCase().includes(kw.toLowerCase()))
        ) {
          return false;
        }
        if (step.distinctNames && !isGoAheadMikani(card)) {
          if (seenNames.has(card.name)) return false;
          seenNames.add(card.name);
        }
      }
    }
  }
  return true;
}

export const InlineCostSelector: React.FC<InlineCostSelectorProps> = ({
  player,
  steps,
  value,
  onChange,
  title = 'ขั้นตอนจ่ายค่าคอสท์ (Cost) ก่อนใช้งานสกิล',
}) => {
  const activeSteps = steps.filter((s) => getEffectiveCostStepCount(player, s) > 0);
  if (activeSteps.length === 0) return null;

  const toggleIndex = (step: CostStep, idx: number, eligible: boolean) => {
    if (!eligible) return;
    const required = getEffectiveCostStepCount(player, step);
    const key: keyof ResolvedCostSelection =
      step.kind === 'CB'
        ? 'cbIndices'
        : step.kind === 'CC'
          ? 'ccIndices'
          : step.kind === 'HEAL'
            ? 'healIndices'
            : 'sbIndices';
    const current = value[key] || [];
    let next: number[];
    if (current.includes(idx)) {
      next = current.filter((i) => i !== idx);
    } else if (required === 1) {
      next = [idx];
    } else if (current.length >= required) {
      next = [...current.slice(1), idx];
    } else {
      next = [...current, idx];
    }
    onChange({
      ...value,
      [key]: next.length > 0 ? next : undefined,
    });
  };

  return (
    <div className="rounded-xl bg-slate-900/90 border border-amber-500/45 p-3 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-black uppercase tracking-wide text-amber-300">
          {title}
        </span>
      </div>

      {activeSteps.map((step, sIdx) => {
        const required = getEffectiveCostStepCount(player, step);
        const picked =
          step.kind === 'CB'
            ? value.cbIndices || []
            : step.kind === 'CC'
              ? value.ccIndices || []
              : step.kind === 'HEAL'
                ? value.healIndices || []
                : value.sbIndices || [];

        const stepIcon =
          step.kind === 'CB' ? (
            <Flame className="w-3.5 h-3.5 text-rose-400" />
          ) : step.kind === 'CC' ? (
            <RotateCcw className="w-3.5 h-3.5 text-emerald-400" />
          ) : step.kind === 'HEAL' ? (
            <Heart className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Layers className="w-3.5 h-3.5 text-amber-400" />
          );

        const defaultLabel =
          step.kind === 'CB'
            ? `Counter Blast (${required})`
            : step.kind === 'CC'
              ? `Counter Charge (${required})`
              : step.kind === 'HEAL'
                ? `Heal Damage (${required})`
                : `Soul Blast (${required})`;

        const isDamage = step.kind === 'CB' || step.kind === 'CC' || step.kind === 'HEAL';

        return (
          <div key={`${step.kind}-${sIdx}`} className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 font-bold text-slate-100">
                {stepIcon}
                <span>{step.label || defaultLabel}</span>
              </span>
              <span
                className={`font-extrabold ${
                  picked.length === required ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                เลือกแล้ว {picked.length}/{required}
              </span>
            </div>

            {isDamage ? (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {player.damage.map((dmg, idx) => {
                  const isFaceUp = dmg.isFaceUp;
                  const eligible =
                    step.kind === 'CB' ? isFaceUp : step.kind === 'CC' ? !isFaceUp : true;
                  const isPicked = picked.includes(idx);

                  return (
                    <button
                      type="button"
                      key={`cost-dmg-${idx}-${dmg.card.id}`}
                      disabled={!eligible}
                      onClick={() => toggleIndex(step, idx, eligible)}
                      className={`relative shrink-0 flex flex-col items-center p-1 rounded-xl border transition-all ${
                        isPicked
                          ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400 shadow-lg'
                          : eligible
                            ? 'border-slate-700 bg-slate-950/80 hover:border-cyan-400 cursor-pointer'
                            : 'border-slate-800/60 bg-slate-950/40 opacity-40 cursor-not-allowed'
                      }`}
                    >
                      <span
                        className={`text-[8px] font-black px-1 rounded mb-0.5 ${
                          isFaceUp
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-950 text-rose-300'
                        }`}
                      >
                        #{idx + 1} {isFaceUp ? 'หงาย' : 'คว่ำ'}
                      </span>
                      <div className={!isFaceUp ? 'opacity-70 saturate-50' : ''}>
                        <CardView card={dmg.card} size="xs" selectionCardView />
                      </div>
                      <span className="text-[8px] text-slate-100 font-bold max-w-[56px] truncate mt-0.5">
                        {dmg.card.name}
                      </span>
                      <span className="text-[8px] text-slate-400 font-mono">
                        G{dmg.card.grade}{(dmg.card.shield || 0) > 0 ? `·S${Math.floor((dmg.card.shield || 0) / 1000)}k` : ''}
                      </span>
                      {isPicked && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-black flex items-center justify-center shadow">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {player.soul.map((card, idx) => {
                  const isExcluded = (step.excludeSoulIndices || []).includes(idx);
                  const keywords = step.requiredNameKeywords;
                  const matchesKeywords =
                    !keywords ||
                    keywords.length === 0 ||
                    keywords.some((kw) => card.name.toLowerCase().includes(kw.toLowerCase()));
                  const isPicked = picked.includes(idx);

                  let blockedByDistinct = false;
                  if (step.distinctNames && !isPicked && !isGoAheadMikani(card)) {
                    const selectedNames = picked
                      .map((sIdx) => player.soul[sIdx])
                      .filter((c) => c && !isGoAheadMikani(c))
                      .map((c) => c.name);
                    if (selectedNames.includes(card.name)) {
                      blockedByDistinct = true;
                    }
                  }

                  const eligible = !isExcluded && matchesKeywords && !blockedByDistinct;

                  return (
                    <button
                      type="button"
                      key={`cost-soul-${idx}-${card.id}`}
                      disabled={!eligible}
                      onClick={() => toggleIndex(step, idx, eligible)}
                      className={`relative shrink-0 flex flex-col items-center p-1 rounded-xl border transition-all ${
                        isPicked
                          ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400 shadow-lg'
                          : eligible
                            ? 'border-slate-700 bg-slate-950/80 hover:border-amber-400 cursor-pointer'
                            : 'border-slate-800/60 bg-slate-950/40 opacity-35 cursor-not-allowed'
                      }`}
                    >
                      <span className="text-[8px] font-bold text-amber-300 mb-0.5">
                        #{idx + 1} G{card.grade}{(card.shield || 0) > 0 ? `·S${Math.floor((card.shield || 0) / 1000)}k` : ''}
                      </span>
                      <CardView card={card} size="xs" selectionCardView />
                      <span className="text-[8px] text-slate-100 font-bold max-w-[56px] truncate mt-0.5">
                        {card.name}
                      </span>
                      {isPicked && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-black flex items-center justify-center shadow">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
