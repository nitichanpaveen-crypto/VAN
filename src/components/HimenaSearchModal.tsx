import React, { useEffect, useState } from 'react';
import { Card, CostStep, PlayerField, ResolvedCostSelection } from '../types/game';
import { CardView } from './CardView';
import { CardDetailModal } from './CardDetailModal';
import {
  TwoStepCostView,
  TwoStepProgressBar,
  hasAnyEffectiveCost,
  useTwoStepCost,
} from './TwoStepCostShell';
import { Sparkles, Flame, X, Check, Eye } from 'lucide-react';

interface HimenaSearchModalProps {
  isOpen: boolean;
  cards: Card[];
  hasFaceUpDamage: boolean;
  player?: PlayerField | null;
  onConfirm: (chosenCardIndex?: number, paidCost?: ResolvedCostSelection) => void;
  onCancel: () => void;
}

const HIMENA_COST_STEPS: CostStep[] = [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }];

export const HimenaSearchModal: React.FC<HimenaSearchModalProps> = ({
  isOpen,
  cards,
  hasFaceUpDamage,
  player,
  onConfirm,
  onCancel,
}) => {
  const [selectedCardIndex, setSelectedCardIndex] = useState<number | null>(null);
  const [inspectCard, setInspectCard] = useState<Card | null>(null);
  const [inlineCost, setInlineCost] = useState<ResolvedCostSelection>({});

  const hasCost = Boolean(player) && hasAnyEffectiveCost(player, HIMENA_COST_STEPS);
  const { step, goToSkill, backToCost } = useTwoStepCost(isOpen, hasCost);

  useEffect(() => {
    if (isOpen) {
      setSelectedCardIndex(null);
      setInspectCard(null);
      setInlineCost({});
    }
  }, [isOpen, cards]);

  if (!isOpen) return null;

  const isOverDressCard = (c: Card): boolean => {
    return (
      c.canOverDress === true ||
      c.skillText.includes('overDress') ||
      c.skillText.includes('OverDess') ||
      c.skillText.includes('<overDress>') ||
      c.id === 'de-005' ||
      c.name.includes('ทริกสตาร์') ||
      c.name.includes('เวลรีนา') ||
      c.name.includes('Vairina')
    );
  };

  const handleCardClick = (card: Card, index: number) => {
    if (isOverDressCard(card)) {
      setSelectedCardIndex(selectedCardIndex === index ? null : index);
    }
  };

  const handleSelectAndTake = () => {
    if (selectedCardIndex !== null) {
      onConfirm(selectedCardIndex, inlineCost);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-gradient-to-b from-slate-900 via-rose-950/50 to-slate-950 border-2 border-rose-500/70 rounded-3xl p-5 max-w-3xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-rose-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/50 flex items-center justify-center text-rose-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-amber-300 flex items-center gap-1.5">
                สกิล [AUTO] · มิโกะแห่งเปลวเพลิง ฮิเมนะ
              </h3>
              <p className="text-[11px] text-slate-300">
                เมื่อยูนิตนี้ลงสนามบนช่อง RC: จ่าย COST [CB(1)] ➔ ดูการ์ด 7 ใบบนสุด นำ &lt;overDress&gt; ขึ้นมือไม่เกิน 1 ใบ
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

        <TwoStepProgressBar
          step={step}
          hasCost={hasCost}
          costSummary="CB(1)"
          onBackToCost={backToCost}
        />

        {step === 'COST' && player ? (
          <TwoStepCostView
            player={player}
            steps={HIMENA_COST_STEPS}
            value={inlineCost}
            onChange={setInlineCost}
            canAfford={hasFaceUpDamage}
            insufficientMessage="ไม่มีดาเมจหงายหน้าสำหรับจ่าย Counter Blast (CB(1))"
            skillPreview={
              <span>
                จ่าย <span className="font-bold text-amber-300">[CB(1)]</span> ก่อนเพื่อเปิดดูการ์ด 7 ใบบนสุดของกองการ์ดและเลือก &lt;overDress&gt; ขึ้นมือ
              </span>
            }
            costSelectorTitle="เลือกดาเมจหงายเพื่อคว่ำจ่าย [CB(1)]"
            cancelLabel="ข้าม / ไม่จ่าย COST (สับกอง)"
            confirmCostLabel="ยืนยันจ่าย [CB(1)] ➔ เปิดดู 7 ใบบนสุด"
            onCancel={onCancel}
            onProceedToSkill={goToSkill}
          />
        ) : (
          <>
            <div className="p-3 rounded-2xl bg-black/40 border border-white/10 flex items-start justify-between gap-3 text-xs leading-relaxed">
              <div className="flex flex-col gap-1">
                <span className="text-amber-300 font-bold flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-rose-400" />
                  การ์ดที่มีกรอบเรืองแสงสีทองคือยูนิตที่มีความสามารถ &lt;overDress&gt;
                </span>
                <span className="text-slate-300 text-[11px]">
                  เลือกการ์ดที่มีความสามารถ overDress ไม่เกิน 1 ใบ เพื่อแสดงและนำขึ้นมือคุณ (การ์ดที่เหลือจะถูกนำเข้ากองการ์ดและสับกอง)
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 py-2 bg-slate-950/60 p-4 rounded-2xl border border-slate-800 min-h-[160px]">
              {cards.map((c, idx) => {
                const isSelectable = isOverDressCard(c);
                const isSelected = selectedCardIndex === idx;

                return (
                  <div key={`himena-card-${c.id}-${idx}`} className="relative flex flex-col items-center group">
                    <div
                      onClick={() => handleCardClick(c, idx)}
                      className={`relative rounded-xl transition-all duration-200 ${
                        isSelected
                          ? 'ring-4 ring-amber-400 ring-offset-2 ring-offset-black scale-105 z-30 shadow-2xl shadow-amber-500/60'
                          : isSelectable
                            ? 'ring-2 sm:ring-4 ring-yellow-400 shadow-lg shadow-yellow-500/40 hover:scale-105 cursor-pointer'
                            : 'opacity-50 grayscale cursor-default'
                      }`}
                    >
                      <CardView card={c} size="sm" selectionCardView onLongPress={() => setInspectCard(c)} />

                      {isSelectable && (
                        <div className="absolute -top-2 inset-x-0 mx-auto z-40 bg-gradient-to-r from-red-600 to-amber-500 text-black text-[8px] font-black py-0.5 px-1 rounded-full text-center shadow-md flex items-center justify-center gap-0.5">
                          <Flame className="w-2.5 h-2.5 fill-black" /> overDress
                        </div>
                      )}

                      {isSelected && (
                        <div className="absolute inset-0 bg-amber-500/30 rounded-xl flex items-center justify-center z-30">
                          <div className="w-8 h-8 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg">
                            <Check className="w-5 h-5 stroke-[3]" />
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setInspectCard(c);
                      }}
                      className="mt-1.5 px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/25 text-[10px] text-slate-300 hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Eye className="w-2.5 h-2.5" />
                      <span>ดูรายละเอียด</span>
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="w-full sm:w-1/3 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                ไม่เลือก (สับกอง)
              </button>

              <button
                type="button"
                disabled={selectedCardIndex === null || !hasFaceUpDamage}
                onClick={handleSelectAndTake}
                className={`w-full sm:w-2/3 py-3.5 px-5 rounded-2xl font-black text-xs uppercase tracking-wider shadow-xl flex items-center justify-center gap-2 transition-all ${
                  selectedCardIndex !== null && hasFaceUpDamage
                    ? 'bg-gradient-to-r from-red-600 via-rose-500 to-amber-400 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer shadow-red-500/30'
                    : 'bg-slate-800/80 text-slate-500 border border-slate-700/50 cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {selectedCardIndex !== null
                    ? `นำ "${cards[selectedCardIndex]?.name}" ขึ้นมือ!`
                    : 'โปรดเลือกการ์ด overDress 1 ใบที่จะนำขึ้นมือ'}
                </span>
              </button>
            </div>
          </>
        )}
      </div>

      {inspectCard && <CardDetailModal card={inspectCard} onClose={() => setInspectCard(null)} />}
    </div>
  );
};
