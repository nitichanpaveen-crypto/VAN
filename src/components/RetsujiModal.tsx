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
import { Flame, Sparkles, X, Check, Crown, RotateCcw, Eye, ShieldAlert } from 'lucide-react';

interface RetsujiModalProps {
  isOpen: boolean;
  drop: Card[];
  hasFaceUpDamage: boolean;
  vanguardGrade: number;
  player?: PlayerField | null;
  onConfirm: (dropCardIndex: number, paidCost?: ResolvedCostSelection) => void;
  onCancel: () => void;
}

const RETSUJI_COST_STEPS: CostStep[] = [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }];

export const RetsujiModal: React.FC<RetsujiModalProps> = ({
  isOpen,
  drop,
  hasFaceUpDamage,
  vanguardGrade,
  player,
  onConfirm,
  onCancel,
}) => {
  const [selectedDropIndex, setSelectedDropIndex] = useState<number | null>(null);
  const [inspectCard, setInspectCard] = useState<Card | null>(null);
  const [inlineCost, setInlineCost] = useState<ResolvedCostSelection>({});

  const hasCost = Boolean(player) && hasAnyEffectiveCost(player, RETSUJI_COST_STEPS);
  const { step, goToSkill, backToCost } = useTwoStepCost(isOpen, hasCost);

  useEffect(() => {
    if (isOpen) {
      setSelectedDropIndex(null);
      setInspectCard(null);
      setInlineCost({});
    }
  }, [isOpen, drop]);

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

  const overDressDropCards = drop
    .map((card, originalIndex) => ({ card, originalIndex }))
    .filter((item) => isOverDressCard(item.card));

  const isGrade4Vanguard = vanguardGrade >= 4;

  const handleExecute = () => {
    if (selectedDropIndex !== null) {
      onConfirm(selectedDropIndex, inlineCost);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-gradient-to-b from-slate-900 via-orange-950/50 to-slate-950 border-2 border-orange-500/70 rounded-3xl p-5 max-w-2xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-orange-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-orange-500/20 border border-orange-500/50 flex items-center justify-center text-orange-400">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-amber-300">
                สกิล [AUTO] · พระคทาแห่งเปลวเพลิง เรทสึจิ
              </h3>
              <p className="text-[11px] text-slate-300">
                เมื่อยูนิตนี้ลงสนามบน RC: จ่าย COST [CB(1)] ➔ นำการ์ด &lt;overDress&gt; จาก Drop Zone 1 ใบขึ้นมือ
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

        {/* Grade 4 bonus banner */}
        <div
          className={`p-3 rounded-2xl border flex items-center gap-3 text-xs leading-relaxed ${
            isGrade4Vanguard
              ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
              : 'bg-black/40 border-white/10 text-slate-300'
          }`}
        >
          {isGrade4Vanguard ? (
            <Crown className="w-6 h-6 text-amber-400 shrink-0" />
          ) : (
            <RotateCcw className="w-5 h-5 text-slate-400 shrink-0" />
          )}
          <div>
            <span className="font-bold block text-sm">
              {isGrade4Vanguard
                ? '★ แวนการ์ดของคุณคือ เกรด 4 (มหาเนอร์วานา)!'
                : `แวนการ์ดปัจจุบันเกรด ${vanguardGrade}`}
            </span>
            <span className="text-[11px]">
              {isGrade4Vanguard
                ? 'เมื่อนำการ์ดขึ้นมือสำเร็จ จะได้รับโบนัส Counter Charge 1 [CC(1)] หงายดาเมจ 1 ใบฟรีทันที!'
                : 'หากแวนการ์ดเป็นเกรด 4 จะได้รับ CC(1) หงายดาเมจ 1 ใบ'}
            </span>
          </div>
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
            steps={RETSUJI_COST_STEPS}
            value={inlineCost}
            onChange={setInlineCost}
            canAfford={hasFaceUpDamage}
            insufficientMessage="ไม่มีดาเมจหงายหน้าสำหรับจ่าย Counter Blast (CB(1))"
            skillPreview={
              <span>
                เลือกจ่าย <span className="font-bold text-amber-300">[CB(1)]</span> ก่อนเพื่อไปเลือกการ์ด &lt;overDress&gt; ใน Drop Zone 1 ใบขึ้นมือ
              </span>
            }
            costSelectorTitle="เลือกดาเมจหงายเพื่อคว่ำจ่าย [CB(1)]"
            cancelLabel="ยกเลิก / ไม่ใช้งานสกิล"
            confirmCostLabel="ยืนยันจ่าย [CB(1)] ➔ ไปเลือกการ์ดใน Drop"
            onCancel={onCancel}
            onProceedToSkill={goToSkill}
          />
        ) : (
          <>
            {overDressDropCards.length === 0 ? (
              <div className="p-6 rounded-2xl bg-rose-950/40 border border-rose-500/40 text-center flex flex-col items-center gap-2 my-2">
                <ShieldAlert className="w-8 h-8 text-rose-400" />
                <span className="text-sm font-bold text-rose-200">
                  ไม่พบการ์ดที่มีความสามารถ &lt;overDress&gt; ใน Drop Zone
                </span>
                <span className="text-xs text-slate-400">
                  (เช่น เวลรีนา, เวลรีนา•อารุคซ์, เวลรีนา•วาริเอนเต้, เวลรีนา•เอ็กซ์เปคเตอร์, เวลรีนา•เอสเพรัลอีเดีย หรือทริกสตาร์)
                </span>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-orange-400" />
                  เลือกการ์ดที่มีความสามารถ overDress 1 ใบจากใน Drop Zone:
                </span>
                <div className="flex gap-2.5 overflow-x-auto pb-3 pt-1">
                  {overDressDropCards.map(({ card, originalIndex }) => {
                    const isSelected = selectedDropIndex === originalIndex;
                    return (
                      <div
                        key={`retsuji-drop-${originalIndex}`}
                        className="relative flex flex-col items-center shrink-0"
                      >
                        <div
                          onClick={() => setSelectedDropIndex(originalIndex)}
                          className={`relative rounded-xl cursor-pointer transition-all duration-200 ${
                            isSelected
                              ? 'ring-4 ring-amber-400 ring-offset-2 ring-offset-black scale-105 z-20 shadow-xl shadow-amber-500/50'
                              : 'ring-2 ring-yellow-400/60 hover:scale-102 hover:ring-amber-400'
                          }`}
                        >
                          <CardView
                            card={card}
                            size="sm"
                            selectionCardView
                            onLongPress={() => setInspectCard(card)}
                          />
                          {isSelected && (
                            <div className="absolute inset-0 bg-amber-500/30 rounded-xl flex items-center justify-center z-30">
                              <div className="w-7 h-7 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-md">
                                <Check className="w-4 h-4 stroke-[3]" />
                              </div>
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setInspectCard(card)}
                          className="mt-1 px-1.5 py-0.5 rounded text-[9px] bg-white/10 hover:bg-white/20 text-slate-300 flex items-center gap-0.5 cursor-pointer"
                        >
                          <Eye className="w-2 h-2" /> ดู
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="w-full sm:w-1/3 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                ยกเลิก / ไม่ใช้งานสกิล
              </button>
              <button
                type="button"
                disabled={selectedDropIndex === null || !hasFaceUpDamage}
                onClick={handleExecute}
                className={`w-full sm:w-2/3 py-3.5 px-5 rounded-2xl font-black text-xs uppercase tracking-wider shadow-xl flex items-center justify-center gap-2 transition-all ${
                  selectedDropIndex !== null && hasFaceUpDamage
                    ? 'bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer shadow-amber-500/30'
                    : 'bg-slate-800/80 text-slate-500 border border-slate-700/50 cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {selectedDropIndex !== null
                    ? `นำ "${drop[selectedDropIndex]?.name}" ขึ้นมือ${isGrade4Vanguard ? ' (+CC(1) ฟรี!)' : ''}`
                    : 'เลือกการ์ด overDress จาก Drop Zone'}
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
