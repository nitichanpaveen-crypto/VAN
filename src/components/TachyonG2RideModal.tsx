import React, { useState, useEffect } from 'react';
import { Card, CostStep, PlayerField, ResolvedCostSelection } from '../types/game';
import { X, Check, Search, Shield, RotateCcw } from 'lucide-react';
import { CardView } from './CardView';
import { CardDetailModal } from './CardDetailModal';
import {
  TwoStepCostView,
  TwoStepProgressBar,
  hasAnyEffectiveCost,
  useTwoStepCost,
} from './TwoStepCostShell';

interface TachyonG2RideModalProps {
  isOpen: boolean;
  top5Cards: Card[];
  canPayCb1: boolean;
  player?: PlayerField | null;
  onConfirm: (chosenTopIndex?: number, paidCost?: ResolvedCostSelection) => void;
  onCancel: () => void;
}

const TACHYON_G2_COST_STEPS: CostStep[] = [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }];

export const TachyonG2RideModal: React.FC<TachyonG2RideModalProps> = ({
  isOpen,
  top5Cards,
  canPayCb1,
  player,
  onConfirm,
  onCancel,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [detailCard, setDetailCard] = useState<Card | null>(null);
  const [inlineCost, setInlineCost] = useState<ResolvedCostSelection>({});

  const hasCost = Boolean(player) && hasAnyEffectiveCost(player, TACHYON_G2_COST_STEPS);
  const { step, goToSkill, backToCost } = useTwoStepCost(isOpen, hasCost);

  useEffect(() => {
    if (isOpen) {
      setSelectedIndex(null);
      setDetailCard(null);
      setInlineCost({});
    }
  }, [isOpen, top5Cards]);

  if (!isOpen) return null;

  const hasTachyonName = (card: Card) => {
    return card.name.includes('ทาคิออน') || card.name.toLowerCase().includes('tachyon');
  };

  const tachyonIndices = top5Cards
    .map((c, idx) => (hasTachyonName(c) ? idx : -1))
    .filter((idx) => idx !== -1);

  const hasTachyonInTop = tachyonIndices.length > 0;

  const handleSelect = (idx: number) => {
    if (!hasTachyonName(top5Cards[idx])) return;
    setSelectedIndex(selectedIndex === idx ? null : idx);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div className="relative w-full max-w-2xl bg-gradient-to-b from-slate-900 via-purple-950/40 to-slate-950 border border-purple-500/50 rounded-2xl shadow-2xl p-6 text-white max-h-[90vh] flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-purple-500/30 pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-600/30 border border-purple-500/50 rounded-xl text-purple-300">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-400 to-amber-300">
                AUTO · สาวม้านักวิจัย ทาคิออน
              </h2>
              <p className="text-xs text-purple-200/80 mt-0.5">
                เมื่อถูกไรด์ทับ: เลือกจ่าย COST[CB(1)] ดู 5 ใบบนสุด นำการ์ดที่มี "ทาคิออน" ขึ้นมือ 1 ใบ (หากไม่นำขึ้นมือ ทำการ CC(1) คืนดาเมจ)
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
            steps={TACHYON_G2_COST_STEPS}
            value={inlineCost}
            onChange={setInlineCost}
            canAfford={canPayCb1}
            insufficientMessage="ดาเมจหงายไม่พอจ่าย [CB(1)]"
            skillPreview={
              <span>
                จ่าย <span className="font-bold text-amber-300">[CB(1)]</span> ก่อนเพื่อดู 5 ใบบนสุดของกอง นำการ์ด "ทาคิออน" ขึ้นมือ 1 ใบ (หรือรับ CC(1))
              </span>
            }
            costSelectorTitle="เลือกดาเมจหงายเพื่อคว่ำจ่าย [CB(1)]"
            cancelLabel="ไม่จ่าย CB(1) / ข้ามสกิล"
            confirmCostLabel="ยืนยันจ่าย [CB(1)] ➔ เปิดดู 5 ใบบนสุด"
            onCancel={onCancel}
            onProceedToSkill={goToSkill}
          />
        ) : (
          <>
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
                  <Search className="w-3.5 h-3.5 text-purple-400" /> การ์ด 5 ใบบนสุดของเด็ค
                </span>
                <span className="text-xs text-slate-400">
                  {hasTachyonInTop ? 'เลือกการ์ดที่มีคำว่า "ทาคิออน" (กรอบม่วงเรืองแสง)' : 'ไม่พบการ์ด "ทาคิออน" ใน 5 ใบบน'}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2.5 p-3 bg-slate-950/50 rounded-xl border border-slate-800/80">
                {top5Cards.map((card, idx) => {
                  const eligible = hasTachyonName(card);
                  const isSelected = selectedIndex === idx;

                  return (
                    <div
                      key={`top-${idx}-${card.id}`}
                      onClick={() => eligible && handleSelect(idx)}
                      className={`relative flex flex-col items-center rounded-xl p-1.5 transition-all duration-200 select-none ${
                        eligible
                          ? 'cursor-pointer hover:scale-105 active:scale-95'
                          : 'opacity-40 cursor-not-allowed grayscale-[40%]'
                      } ${
                        isSelected
                          ? 'ring-3 ring-pink-400 bg-pink-500/20 shadow-lg shadow-pink-500/30'
                          : eligible
                            ? 'ring-2 ring-purple-400/80 shadow-md shadow-purple-500/20 bg-purple-950/20'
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
                        <span className="text-[9px] font-black text-purple-300 bg-purple-950/80 px-1 rounded border border-purple-500/40 mt-0.5">
                          ทาคิออน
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

            <div className="pt-3 border-t border-purple-500/30 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs sm:text-sm font-semibold transition cursor-pointer"
              >
                ยกเลิก
              </button>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => onConfirm(undefined, inlineCost)}
                  disabled={!canPayCb1}
                  className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 border transition ${
                    canPayCb1
                      ? 'border-emerald-500/50 bg-emerald-950/30 text-emerald-300 hover:bg-emerald-900/40 cursor-pointer'
                      : 'border-slate-800 text-slate-500 cursor-not-allowed opacity-50'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  ไม่นำขึ้นมือ &amp; รับ CC(1)
                </button>

                <button
                  type="button"
                  onClick={() => selectedIndex !== null && onConfirm(selectedIndex, inlineCost)}
                  disabled={!canPayCb1 || selectedIndex === null}
                  className={`flex-1 sm:flex-initial px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all ${
                    canPayCb1 && selectedIndex !== null
                      ? 'bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 text-white shadow-purple-600/40 hover:scale-105 active:scale-95 cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-60'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  นำขึ้นมือ
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {detailCard && <CardDetailModal card={detailCard} onClose={() => setDetailCard(null)} />}
    </div>
  );
};
