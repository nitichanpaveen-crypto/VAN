import React, { useEffect, useState } from 'react';
import { Card, CostStep, PlayerField, ResolvedCostSelection } from '../types/game';
import { Sparkles, X, Check, Search, BookOpen } from 'lucide-react';
import { CardView } from './CardView';
import { CardDetailModal } from './CardDetailModal';
import {
  TwoStepCostView,
  TwoStepProgressBar,
  hasAnyEffectiveCost,
  useTwoStepCost,
} from './TwoStepCostShell';

interface TachyonG3ActModalProps {
  isOpen: boolean;
  top5Cards: Card[];
  dropResearchCards: { card: Card; dropIndex: number }[];
  canPayCb1: boolean;
  player?: PlayerField | null;
  onConfirm: (chosenTopIndex?: number, chosenDropIndex?: number, paidCost?: ResolvedCostSelection) => void;
  onCancel: () => void;
}

const TACHYON_ACT_COST_STEPS: CostStep[] = [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }];

export const TachyonG3ActModal: React.FC<TachyonG3ActModalProps> = ({
  isOpen,
  top5Cards,
  dropResearchCards,
  canPayCb1,
  player,
  onConfirm,
  onCancel,
}) => {
  const [selectedTopIndex, setSelectedTopIndex] = useState<number | null>(null);
  const [selectedDropIndex, setSelectedDropIndex] = useState<number | null>(null);
  const [detailCard, setDetailCard] = useState<Card | null>(null);
  const [inlineCost, setInlineCost] = useState<ResolvedCostSelection>({});

  const hasCost = Boolean(player) && hasAnyEffectiveCost(player, TACHYON_ACT_COST_STEPS);
  const { step, goToSkill, backToCost } = useTwoStepCost(isOpen, hasCost);

  useEffect(() => {
    if (isOpen) {
      setSelectedTopIndex(null);
      setSelectedDropIndex(null);
      setDetailCard(null);
      setInlineCost({});
    }
  }, [isOpen, top5Cards]);

  if (!isOpen) return null;

  const isResearch = (card: Card) => {
    return (
      card.race === 'งานวิจัย' ||
      card.race.includes('วิจัย') ||
      card.name.includes('วิจัย') ||
      card.id.includes('research') ||
      card.id.includes('medicine') ||
      card.id.includes('sugar')
    );
  };

  const topResearchIndices = top5Cards
    .map((c, idx) => (isResearch(c) ? idx : -1))
    .filter((idx) => idx !== -1);

  const hasTopResearch = topResearchIndices.length > 0;

  const handleSelectTop = (idx: number) => {
    if (!isResearch(top5Cards[idx])) return;
    setSelectedTopIndex(idx);
    setSelectedDropIndex(null);
  };

  const handleSelectDrop = (dropIdx: number) => {
    setSelectedDropIndex(dropIdx);
    setSelectedTopIndex(null);
  };

  const handleConfirm = () => {
    if (selectedTopIndex !== null) {
      onConfirm(selectedTopIndex, undefined, inlineCost);
    } else if (selectedDropIndex !== null) {
      onConfirm(undefined, selectedDropIndex, inlineCost);
    } else {
      onCancel();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div className="relative w-full max-w-2xl bg-gradient-to-b from-slate-900 via-rose-950/40 to-slate-950 border border-rose-500/50 rounded-2xl shadow-2xl p-6 text-white max-h-[90vh] flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-rose-500/30 pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-rose-600/30 border border-rose-500/50 rounded-xl text-rose-300">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-pink-300 via-rose-400 to-amber-300">
                ACT[VC] 1/Turn · สาวม้าเร็วเหนือแสง แอคเนส ทาคิออน
              </h2>
              <p className="text-xs text-rose-200/80 mt-0.5">
                COST[CB(1)]: ค้นหาการ์ดงานวิจัย 1 ใบจาก 5 ใบบนสุดเข้า Order Zone (หากไม่พบ นำจาก Drop Zone แทน)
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
            steps={TACHYON_ACT_COST_STEPS}
            value={inlineCost}
            onChange={setInlineCost}
            canAfford={canPayCb1}
            insufficientMessage="ดาเมจหงายไม่เพียงพอจ่าย Counter Blast (CB(1))"
            skillPreview={
              <span>
                จ่าย <span className="font-bold text-amber-300">[CB(1)]</span> ก่อนเพื่อเปิดดู 5 ใบบนสุดของกองและเลือกการ์ดงานวิจัยเข้า Order Zone
              </span>
            }
            costSelectorTitle="เลือกดาเมจหงายเพื่อคว่ำจ่าย [CB(1)]"
            cancelLabel="ไม่ใช้งาน / ข้ามสกิล"
            confirmCostLabel="ยืนยันจ่าย [CB(1)] ➔ เปิดดู 5 ใบบนสุด"
            onCancel={onCancel}
            onProceedToSkill={goToSkill}
          />
        ) : (
          <>
            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
                    <Search className="w-3.5 h-3.5 text-rose-400" /> การ์ด 5 ใบบนสุดของเด็ค
                  </span>
                  <span className="text-xs text-slate-400">
                    {hasTopResearch ? 'เลือกการ์ดงานวิจัย 1 ใบ (กรอบสีชมพูเรืองแสง)' : 'ไม่พบการ์ดงานวิจัยใน 5 ใบบน'}
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-2.5 p-3 bg-slate-950/50 rounded-xl border border-slate-800/80">
                  {top5Cards.map((card, idx) => {
                    const eligible = isResearch(card);
                    const isSelected = selectedTopIndex === idx;

                    return (
                      <div
                        key={`top-${idx}-${card.id}`}
                        onClick={() => eligible && handleSelectTop(idx)}
                        className={`relative flex flex-col items-center rounded-xl p-1.5 transition-all duration-200 select-none ${
                          eligible
                            ? 'cursor-pointer hover:scale-105 active:scale-95'
                            : 'opacity-40 cursor-not-allowed grayscale-[40%]'
                        } ${
                          isSelected
                            ? 'ring-3 ring-pink-400 bg-pink-500/20 shadow-lg shadow-pink-500/30'
                            : eligible
                              ? 'ring-2 ring-rose-400/80 shadow-md shadow-rose-500/20 bg-rose-950/20'
                              : 'border border-slate-800'
                        }`}
                      >
                        <div className="shrink-0">
                          <CardView card={card} size="sm" selectionCardView />
                        </div>
                        <div className="mt-1.5 text-[10px] text-center font-bold truncate w-full text-slate-200">
                          {card.name}
                        </div>
                        {eligible && (
                          <span className="text-[9px] font-black text-rose-300 bg-rose-950/80 px-1 rounded border border-rose-500/40 mt-0.5">
                            งานวิจัย
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDetailCard(card);
                          }}
                          className="mt-1 text-[9px] text-slate-400 hover:text-white underline cursor-pointer"
                        >
                          ดูข้อมูล
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {(!hasTopResearch || selectedTopIndex === null) && dropResearchCards.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5 uppercase tracking-wider">
                      <BookOpen className="w-3.5 h-3.5 text-amber-400" /> หรือเลือกงานวิจัยจาก Drop Zone ({dropResearchCards.length} ใบ)
                    </span>
                    <span className="text-xs text-amber-200/70">
                      (ถ้าไม่ได้นำจาก 5 ใบบนเข้า Order Zone)
                    </span>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 p-3 bg-slate-950/50 rounded-xl border border-amber-900/40">
                    {dropResearchCards.map(({ card, dropIndex }) => {
                      const isSelected = selectedDropIndex === dropIndex;

                      return (
                        <div
                          key={`drop-${dropIndex}-${card.id}`}
                          onClick={() => handleSelectDrop(dropIndex)}
                          className={`relative flex flex-col items-center rounded-xl p-1.5 transition-all duration-200 cursor-pointer select-none hover:scale-105 active:scale-95 ${
                            isSelected
                              ? 'ring-3 ring-amber-400 bg-amber-500/20 shadow-lg shadow-amber-500/30'
                              : 'ring-1 ring-amber-500/60 bg-amber-950/20'
                          }`}
                        >
                          <div className="shrink-0">
                            <CardView card={card} size="sm" selectionCardView />
                          </div>
                          <div className="mt-1.5 text-[10px] text-center font-bold truncate w-full text-amber-200">
                            {card.name}
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDetailCard(card);
                            }}
                            className="mt-1 text-[9px] text-slate-400 hover:text-white underline cursor-pointer"
                          >
                            ดูข้อมูล
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-rose-500/30 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs sm:text-sm font-semibold transition cursor-pointer"
              >
                ไม่เลือก (สับกอง)
              </button>

              <button
                type="button"
                onClick={handleConfirm}
                disabled={!canPayCb1 || (selectedTopIndex === null && selectedDropIndex === null)}
                className={`px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all ${
                  canPayCb1 && (selectedTopIndex !== null || selectedDropIndex !== null)
                    ? 'bg-gradient-to-r from-pink-600 via-rose-600 to-amber-500 text-white shadow-pink-600/40 hover:scale-105 active:scale-95 cursor-pointer'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-60'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>นำเข้า Order Zone</span>
              </button>
            </div>
          </>
        )}
      </div>

      {detailCard && <CardDetailModal card={detailCard} onClose={() => setDetailCard(null)} />}
    </div>
  );
};
