import React, { useEffect, useState } from 'react';
import { Card, ResolvedCostSelection } from '../types/game';
import { CardView } from './CardView';
import { TwoStepProgressBar, useTwoStepCost } from './TwoStepCostShell';
import { Sparkles, X, Check, Swords, Flame, Zap, ArrowRight, Coins } from 'lucide-react';

interface TachyonG3AttackModalProps {
  isOpen: boolean;
  soulCards: Card[];
  orderCount: number;
  researchCount: number;
  onConfirm: (soulIndex: number, paidCost?: ResolvedCostSelection) => void;
  onCancel: () => void;
}

export const TachyonG3AttackModal: React.FC<TachyonG3AttackModalProps> = ({
  isOpen,
  soulCards,
  orderCount,
  researchCount,
  onConfirm,
  onCancel,
}) => {
  const [selectedSoulIndex, setSelectedSoulIndex] = useState<number>(
    soulCards.length > 0 ? soulCards.length - 1 : 0
  );

  const hasCost = soulCards.length >= 1;
  const { step, goToSkill, backToCost } = useTwoStepCost(isOpen, hasCost);

  useEffect(() => {
    if (isOpen) {
      setSelectedSoulIndex(soulCards.length > 0 ? soulCards.length - 1 : 0);
    }
  }, [isOpen, soulCards]);

  if (!isOpen) return null;

  const hasDriveBonus = orderCount >= 4;
  const hasCritBonus = researchCount >= 5;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
      <div className="bg-gradient-to-b from-slate-900 via-pink-950/40 to-slate-950 border-2 border-pink-500 rounded-3xl p-5 max-w-lg w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-pink-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-pink-500/20 border border-pink-500/50 flex items-center justify-center text-pink-400">
              <Swords className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-pink-300">
                สาวม้าเร็วเหนือแสง แอคเนส ทาคิออน
              </h3>
              <p className="text-[11px] text-slate-300">
                AUTO [VC]: เมื่อยูนิตนี้โจมตี COST[SB(1)] ➔ ตรวจสอบออเดอร์เพื่อรับโบนัส!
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
          costSummary="SB(1)"
          onBackToCost={backToCost}
        />

        {step === 'COST' ? (
          <>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-400" />
                  เลือกการ์ด 1 ใบจากในโซลเพื่อจ่าย COST [SB(1)]:
                </span>
                <span className="text-[11px] text-slate-400">({soulCards.length} ใบในโซล)</span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2 pt-1 max-h-52">
                {soulCards.map((card, idx) => {
                  const isSelected = selectedSoulIndex === idx;
                  return (
                    <div
                      key={`soul-sb-${card.id}-${idx}`}
                      onClick={() => setSelectedSoulIndex(idx)}
                      className={`shrink-0 cursor-pointer p-1.5 rounded-xl border transition-all flex flex-col items-center ${
                        isSelected
                          ? 'border-pink-400 bg-pink-500/25 ring-2 ring-pink-400 scale-105 shadow-lg'
                          : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                      }`}
                    >
                      <CardView card={card} size="sm" selectionCardView />
                      <span className="text-[9px] font-semibold text-slate-300 mt-1 max-w-[70px] truncate text-center">
                        #{idx + 1} {card.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors cursor-pointer"
              >
                ไม่จ่าย (โจมตีปกติ)
              </button>
              <button
                type="button"
                disabled={soulCards.length === 0}
                onClick={goToSkill}
                className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg ${
                  soulCards.length > 0
                    ? 'bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-400 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Coins className="w-4 h-4" />
                <span>ยืนยันจ่าย [SB(1)] ➔ ไปขั้นใช้สกิล</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div
                className={`p-3 rounded-2xl border flex items-center gap-2 ${
                  hasDriveBonus
                    ? 'bg-amber-950/40 border-amber-500/50 text-amber-200'
                    : 'bg-black/40 border-slate-800 text-slate-500'
                }`}
              >
                <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <span className="font-bold block">ออเดอร์ ≥ 4 ใบ:</span>
                  <span className="text-[11px] font-black">
                    {hasDriveBonus ? '★ ได้รับ ไดรฟ์ +1!' : `ยังไม่ครบ (${orderCount}/4)`}
                  </span>
                </div>
              </div>
              <div
                className={`p-3 rounded-2xl border flex items-center gap-2 ${
                  hasCritBonus
                    ? 'bg-rose-950/40 border-rose-500/50 text-rose-200'
                    : 'bg-black/40 border-slate-800 text-slate-500'
                }`}
              >
                <Flame className="w-5 h-5 text-rose-400 shrink-0" />
                <div>
                  <span className="font-bold block">งานวิจัย ≥ 5 ใบ:</span>
                  <span className="text-[11px] font-black">
                    {hasCritBonus ? '★ ได้รับ [Critical]+1!' : `ยังไม่ครบ (${researchCount}/5)`}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-1 border-t border-white/10">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => onConfirm(selectedSoulIndex, { sbIndices: [selectedSoulIndex] })}
                className="flex-1 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg bg-gradient-to-r from-pink-600 via-rose-600 to-amber-500 hover:brightness-110 text-white active:scale-95 cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>สั่งใช้งานสกิล!</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
