import React, { useEffect, useMemo, useState } from 'react';
import { PendingCostPrompt, PlayerField, ResolvedCostSelection } from '../types/game';
import { CardView } from './CardView';
import { isGoAheadMikani } from '../utils/gameLogic';
import { Check, Flame, Heart, Layers, RotateCcw, Sparkles, X } from 'lucide-react';

interface CostPromptModalProps {
  prompt: PendingCostPrompt;
  player: PlayerField;
  onResolve: (selection: ResolvedCostSelection) => void;
  onCancel: () => void;
}

export const CostPromptModal: React.FC<CostPromptModalProps> = ({
  prompt,
  player,
  onResolve,
  onCancel,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [cbIndices, setCbIndices] = useState<number[]>([]);
  const [ccIndices, setCcIndices] = useState<number[]>([]);
  const [sbIndices, setSbIndices] = useState<number[]>([]);
  const [healIndices, setHealIndices] = useState<number[]>([]);

  useEffect(() => {
    setStepIndex(0);
    setCbIndices([]);
    setCcIndices([]);
    setSbIndices([]);
    setHealIndices([]);
  }, [prompt.id]);

  const currentStep = prompt.steps[stepIndex];
  const totalSteps = prompt.steps.length;

  const activeSelected = useMemo(() => {
    if (!currentStep) return [];
    switch (currentStep.kind) {
      case 'CB':
        return cbIndices;
      case 'CC':
        return ccIndices;
      case 'SB':
        return sbIndices;
      case 'HEAL':
        return healIndices;
    }
  }, [currentStep, cbIndices, ccIndices, sbIndices, healIndices]);

  if (!currentStep) return null;

  const setActiveSelected = (updater: (prev: number[]) => number[]) => {
    switch (currentStep.kind) {
      case 'CB':
        setCbIndices(updater);
        break;
      case 'CC':
        setCcIndices(updater);
        break;
      case 'SB':
        setSbIndices(updater);
        break;
      case 'HEAL':
        setHealIndices(updater);
        break;
    }
  };

  const requiredCount =
    currentStep.kind === 'CC'
      ? Math.min(currentStep.count, player.damage.filter((d) => !d.isFaceUp).length)
      : currentStep.kind === 'HEAL'
        ? Math.min(currentStep.count, player.damage.length)
        : currentStep.count;

  const isDamageStep = currentStep.kind === 'CB' || currentStep.kind === 'CC' || currentStep.kind === 'HEAL';

  const handleToggleIndex = (idx: number, eligible: boolean) => {
    if (!eligible) return;
    setActiveSelected((prev) => {
      if (prev.includes(idx)) {
        return prev.filter((i) => i !== idx);
      }
      if (requiredCount === 1) {
        return [idx];
      }
      if (prev.length >= requiredCount) {
        return [...prev.slice(1), idx];
      }
      return [...prev, idx];
    });
  };

  const handleConfirmStep = () => {
    if (activeSelected.length !== requiredCount) return;
    if (stepIndex + 1 < totalSteps) {
      setStepIndex(stepIndex + 1);
      return;
    }
    onResolve({
      cbIndices: cbIndices.length > 0 ? cbIndices : undefined,
      ccIndices: ccIndices.length > 0 ? ccIndices : undefined,
      sbIndices: sbIndices.length > 0 ? sbIndices : undefined,
      healIndices: healIndices.length > 0 ? healIndices : undefined,
    });
  };

  const stepIcon =
    currentStep.kind === 'CB' ? (
      <Flame className="w-4 h-4 text-rose-400" />
    ) : currentStep.kind === 'CC' ? (
      <RotateCcw className="w-4 h-4 text-emerald-400" />
    ) : currentStep.kind === 'HEAL' ? (
      <Heart className="w-4 h-4 text-emerald-400" />
    ) : (
      <Layers className="w-4 h-4 text-amber-400" />
    );

  const stepBadgeLabel =
    currentStep.kind === 'CB'
      ? `Counter Blast (${requiredCount})`
      : currentStep.kind === 'CC'
        ? `Counter Charge (${requiredCount})`
        : currentStep.kind === 'HEAL'
          ? `Heal (${requiredCount})`
          : `Soul Blast (${requiredCount})`;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-black/90">
      <div className="w-full max-w-xl rounded-2xl bg-slate-950 border border-amber-500/50 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-4 py-3 bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/40 border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {stepIcon}
              <h3 className="text-sm sm:text-base font-black text-white truncate">
                {prompt.title}
              </h3>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5 leading-snug">
              {prompt.description}
            </p>
          </div>
          {prompt.canCancel !== false && (
            <button
              onClick={onCancel}
              className="shrink-0 w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
              title="ยกเลิก"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Step Indicator */}
        <div className="px-4 py-2 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-300 font-bold text-[11px]">
              {currentStep.label || stepBadgeLabel}
            </span>
            {totalSteps > 1 && (
              <span className="text-[11px] text-slate-400 font-mono">
                ขั้นตอน {stepIndex + 1}/{totalSteps}
              </span>
            )}
          </div>
          <span
            className={`text-xs font-extrabold ${
              activeSelected.length === requiredCount ? 'text-emerald-400' : 'text-amber-300'
            }`}
          >
            เลือกแล้ว {activeSelected.length} / {requiredCount} ใบ
          </span>
        </div>

        {/* Card Grid */}
        <div className="p-3 sm:p-4 overflow-y-auto flex-1">
          {isDamageStep ? (
            player.damage.length === 0 ? (
              <div className="py-10 text-center text-slate-400 text-sm">
                ไม่มีการ์ดใน Damage Zone
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {player.damage.map((dmg, idx) => {
                  const isFaceUp = dmg.isFaceUp;
                  const eligible =
                    currentStep.kind === 'CB'
                      ? isFaceUp
                      : currentStep.kind === 'CC'
                        ? !isFaceUp
                        : true;
                  const isPicked = activeSelected.includes(idx);

                  return (
                    <button
                      type="button"
                      key={`${dmg.card.id}-dmg-${idx}`}
                      disabled={!eligible}
                      onClick={() => handleToggleIndex(idx, eligible)}
                      className={`relative flex flex-col items-center p-1.5 rounded-xl border transition-all text-left ${
                        isPicked
                          ? 'border-amber-400 bg-amber-500/15 ring-2 ring-amber-400 shadow-lg scale-[1.02]'
                          : eligible
                            ? 'border-slate-700 bg-slate-900/80 hover:border-cyan-400/70 cursor-pointer'
                            : 'border-slate-800/70 bg-slate-950/60 opacity-45 cursor-not-allowed'
                      }`}
                    >
                      {/* Slot # top-left */}
                      <span className="absolute top-1 left-1 z-20 px-1 py-0.5 rounded bg-black/80 text-[9px] font-mono font-bold text-slate-200 border border-slate-700">
                        #{idx + 1}
                      </span>

                      {/* หงาย / คว่ำ corner badge top-right */}
                      <span
                        className={`absolute top-1 right-1 z-20 px-1.5 py-0.5 rounded text-[9px] font-black shadow-md border ${
                          isFaceUp
                            ? 'bg-emerald-500 text-black border-emerald-200'
                            : 'bg-slate-800 text-rose-300 border-rose-500/60'
                        }`}
                      >
                        {isFaceUp ? 'หงาย' : 'คว่ำ'}
                      </span>

                      <div className={!isFaceUp ? 'opacity-75 saturate-50' : ''}>
                        <CardView card={dmg.card} size="sm" selectionCardView />
                      </div>

                      <span className="text-[10px] text-slate-100 font-semibold mt-1 text-center truncate w-full">
                        {dmg.card.name}
                      </span>
                      <span className="text-[9px] text-slate-400 font-mono">
                        G{dmg.card.grade}{(dmg.card.shield || 0) > 0 ? ` · S+${(dmg.card.shield || 0).toLocaleString()}` : ''}
                      </span>

                      {isPicked && (
                        <div className="absolute bottom-6 right-1.5 z-20 w-5 h-5 rounded-full bg-amber-400 text-black flex items-center justify-center shadow">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )
          ) : player.soul.length === 0 ? (
            <div className="py-10 text-center text-slate-400 text-sm">
              ไม่มีการ์ดใน Soul
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {player.soul.map((card, idx) => {
                const isExcluded = (currentStep.excludeSoulIndices || []).includes(idx);
                const keywords = currentStep.requiredNameKeywords;
                const matchesKeywords =
                  !keywords ||
                  keywords.length === 0 ||
                  keywords.some((kw) => card.name.toLowerCase().includes(kw.toLowerCase()));
                const isPicked = activeSelected.includes(idx);

                let blockedByDistinct = false;
                if (currentStep.distinctNames && !isPicked && !isGoAheadMikani(card)) {
                  const selectedNames = activeSelected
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
                    key={`${card.id}-soul-${idx}`}
                    disabled={!eligible}
                    onClick={() => handleToggleIndex(idx, eligible)}
                    className={`relative flex flex-col items-center p-1.5 rounded-xl border transition-all ${
                      isPicked
                        ? 'border-amber-400 bg-amber-500/15 ring-2 ring-amber-400 shadow-lg scale-[1.02]'
                        : eligible
                          ? 'border-slate-700 bg-slate-900/80 hover:border-amber-400/70 cursor-pointer'
                          : 'border-slate-800/70 bg-slate-950/60 opacity-40 cursor-not-allowed'
                    }`}
                  >
                    <span className="absolute top-1 left-1 z-20 px-1 py-0.5 rounded bg-black/80 text-[9px] font-mono font-bold text-amber-300 border border-amber-500/40">
                      #{idx + 1}
                    </span>
                    <span className="absolute top-1 right-1 z-20 px-1 py-0.5 rounded bg-slate-900/90 text-[9px] font-bold text-cyan-300 border border-slate-700">
                      G{card.grade}
                    </span>

                    <CardView card={card} size="sm" selectionCardView />

                    <span className="text-[10px] text-slate-100 font-semibold mt-1 text-center truncate w-full">
                      {card.name}
                    </span>
                    <span className="text-[9px] text-slate-400 font-mono">
                      G{card.grade}{(card.shield || 0) > 0 ? ` · S+${(card.shield || 0).toLocaleString()}` : ''}
                    </span>

                    {isExcluded && (
                      <span className="text-[9px] text-rose-400 font-bold">ใบกำลังคอล</span>
                    )}

                    {isPicked && (
                      <div className="absolute bottom-6 right-1.5 z-20 w-5 h-5 rounded-full bg-amber-400 text-black flex items-center justify-center shadow">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-4 py-3 bg-slate-900 border-t border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={() => setStepIndex(stepIndex - 1)}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
              >
                ย้อนกลับ
              </button>
            )}
            {prompt.canCancel !== false && (
              <button
                type="button"
                onClick={onCancel}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
              >
                ยกเลิก
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={activeSelected.length !== requiredCount}
            onClick={handleConfirmStep}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-black font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-lg cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{stepIndex + 1 < totalSteps ? 'ถัดไป' : 'ตกลง'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
