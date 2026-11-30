import React, { useEffect, useState } from 'react';
import { Card, ResolvedCostSelection } from '../types/game';
import { CardView } from './CardView';
import { Crown, X, Check } from 'lucide-react';

interface DaiwaScarletBoostModalProps {
  isOpen: boolean;
  dropCards: { card: Card; dropIndex: number }[];
  faceDownDamageIndices: number[];
  damage: { card: Card; isFaceUp: boolean }[];
  onConfirm: (chosenDropIndex?: number, chosenDamageIndex?: number, paidCost?: ResolvedCostSelection) => void;
  onCancel: () => void;
}

export const DaiwaScarletBoostModal: React.FC<DaiwaScarletBoostModalProps> = ({
  isOpen,
  dropCards,
  faceDownDamageIndices,
  damage,
  onConfirm,
  onCancel,
}) => {
  const [selectedDropIdx, setSelectedDropIdx] = useState<number | null>(
    dropCards.length > 0 ? dropCards[0].dropIndex : null
  );
  const [selectedDamageIdx, setSelectedDamageIdx] = useState<number | null>(
    faceDownDamageIndices.length > 0 ? faceDownDamageIndices[0] : null
  );

  useEffect(() => {
    if (isOpen) {
      setSelectedDropIdx(dropCards.length > 0 ? dropCards[0].dropIndex : null);
      setSelectedDamageIdx(faceDownDamageIndices.length > 0 ? faceDownDamageIndices[0] : null);
    }
  }, [isOpen, dropCards, faceDownDamageIndices]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirm(
      selectedDropIdx !== null ? selectedDropIdx : undefined,
      selectedDamageIdx !== null ? selectedDamageIdx : undefined,
      selectedDamageIdx !== null ? { ccIndices: [selectedDamageIdx] } : {}
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-gradient-to-b from-slate-900 via-rose-950/60 to-slate-950 border-2 border-rose-500 rounded-3xl p-5 max-w-xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-rose-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/50 flex items-center justify-center text-rose-400">
              <Crown className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h3 className="text-base font-black text-rose-300">
                สาวม้ามิสเพอร์เฟกต์ ไดวะ สกาเล็ต
              </h3>
              <p className="text-[11px] text-slate-300">
                AUTO [RC แถวหลัง]: เมื่อจบการต่อสู้ที่ยูนิตนี้บูสต์ ➔ นำการ์ดในดรอป 1 ใบเข้าโซล และ [CC(1)]
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Select 1 card in Drop Zone to put into Soul */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center text-[11px] font-black">1</span>
              เลือกการ์ดในดรอปโซน 1 ใบเข้าสู่โซล:
            </span>
            <span className="text-[11px] text-slate-400">
              ({dropCards.length} ใบในดรอป)
            </span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 pt-1 max-h-36">
            {dropCards.length === 0 ? (
              <span className="text-xs text-slate-500 p-2">ไม่มีการ์ดในดรอปโซน</span>
            ) : (
              dropCards.map(({ card, dropIndex }) => {
                const isSelected = selectedDropIdx === dropIndex;
                return (
                  <div
                    key={`drop-soul-${card.id}-${dropIndex}`}
                    onClick={() => setSelectedDropIdx(isSelected ? null : dropIndex)}
                    className={`shrink-0 cursor-pointer p-1.5 rounded-xl border transition-all flex flex-col items-center ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/25 ring-2 ring-amber-400 scale-105 shadow-lg'
                        : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                    }`}
                  >
                    <CardView card={card} size="sm" selectionCardView />
                    <span className="text-[10px] font-semibold text-slate-200 mt-1 max-w-[85px] truncate text-center">
                      {card.name}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Step 2: Select 1 face-down damage to Counter Charge (turn face-up) */}
        <div className="flex flex-col gap-2 border-t border-white/10 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center text-[11px] font-black">2</span>
              เลือกหงายดาเมจคืน 1 ใบ [CC(1)]:
            </span>
            <span className="text-[11px] text-slate-400">
              ({faceDownDamageIndices.length} ใบที่คว่ำอยู่)
            </span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {damage.map((dmg, idx) => {
              const isFaceDown = !dmg.isFaceUp;
              const isSelected = selectedDamageIdx === idx;
              return (
                <button
                  key={`cc-dmg-${idx}`}
                  type="button"
                  disabled={!isFaceDown}
                  onClick={() => setSelectedDamageIdx(isSelected ? null : idx)}
                  className={`p-1.5 rounded-xl border text-center text-xs transition-all flex flex-col items-center justify-between gap-1 ${
                    isSelected
                      ? 'border-emerald-400 bg-emerald-500/30 text-emerald-200 ring-2 ring-emerald-400 shadow-md'
                      : isFaceDown
                      ? 'border-slate-700 bg-slate-900 text-slate-300 hover:border-emerald-400'
                      : 'border-slate-800 bg-slate-950 text-slate-600 opacity-40 cursor-not-allowed'
                  }`}
                >
                  <span className="text-[9px] font-mono text-slate-400">#{idx + 1}</span>
                  <div className={isFaceDown ? 'opacity-80 saturate-75' : ''}>
                    <CardView card={dmg.card} size="xs" selectionCardView />
                  </div>
                  <span className="text-[9px] font-bold truncate max-w-[70px] text-slate-200">
                    {dmg.card.name}
                  </span>
                  <span className={`text-[8px] font-bold px-1 rounded ${isFaceDown ? 'bg-rose-950 text-rose-300' : 'bg-emerald-950 text-emerald-400'}`}>
                    {isFaceDown ? 'คว่ำอยู่' : 'หงายแล้ว'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors"
          >
            ข้ามสกิล
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg bg-gradient-to-r from-rose-600 via-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>ยืนยัน นำเข้าโซล & [CC(1)]</span>
          </button>
        </div>
      </div>
    </div>
  );
};
