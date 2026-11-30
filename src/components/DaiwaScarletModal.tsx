import React, { useState, useEffect } from 'react';
import { Card } from '../types/game';
import { CardView } from './CardView';
import { Sparkles, X, Crown, ArrowRight, Layers } from 'lucide-react';

interface DaiwaScarletModalProps {
  isOpen: boolean;
  orderCards: { card: Card; orderIndex: number }[];
  deckCandidates: { card: Card; deckIndex: number }[];
  onConfirm: (chosenOrderIndex: number, chosenDeckCardIndex: number) => void;
  onCancel: () => void;
}

export const DaiwaScarletModal: React.FC<DaiwaScarletModalProps> = ({
  isOpen,
  orderCards,
  deckCandidates,
  onConfirm,
  onCancel,
}) => {
  const [selectedOrderIndex, setSelectedOrderIndex] = useState<number | null>(
    orderCards.length > 0 ? orderCards[0].orderIndex : null
  );
  const [selectedDeckCardIndex, setSelectedDeckCardIndex] = useState<number | null>(
    deckCandidates.length > 0 ? deckCandidates[0].deckIndex : null
  );

  useEffect(() => {
    if (isOpen) {
      setSelectedOrderIndex(orderCards.length > 0 ? orderCards[0].orderIndex : null);
      setSelectedDeckCardIndex(deckCandidates.length > 0 ? deckCandidates[0].deckIndex : null);
    }
  }, [isOpen, orderCards, deckCandidates]);

  if (!isOpen) return null;

  const canExecute = selectedOrderIndex !== null && selectedDeckCardIndex !== null;

  const handleConfirm = () => {
    if (selectedOrderIndex !== null && selectedDeckCardIndex !== null) {
      onConfirm(selectedOrderIndex, selectedDeckCardIndex);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-gradient-to-b from-slate-900 via-rose-950/50 to-slate-950 border-2 border-red-500 rounded-3xl p-5 max-w-xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-red-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-red-500/20 border border-red-500/50 flex items-center justify-center text-red-400">
              <Crown className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h3 className="text-base font-black text-rose-300">
                สาวม้ามิสเพอร์เฟกต์ ไดวะ สกาเล็ต · สกิล [ACT 1/Turn]
              </h3>
              <p className="text-[11px] text-slate-300">
                COST[ไบนด์ Order 1 ใบจาก Order Zone] ➔ ค้นหาการ์ดที่มีชื่อ "ทาคิออน" จากกองการ์ดขึ้นมือ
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

        {/* Step 1: Select Order to Bind */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-amber-500 text-black font-black text-[11px] flex items-center justify-center">1</span>
              เลือก Order 1 ใบที่จะไบนด์เป็นคอส (จาก Order Zone):
            </span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 pt-1 max-h-36">
            {orderCards.length === 0 ? (
              <span className="text-xs text-slate-500 p-2">ไม่มีการ์ด Order ใน Order Zone</span>
            ) : (
              orderCards.map(({ card, orderIndex }) => {
                const isSelected = selectedOrderIndex === orderIndex;
                return (
                  <div
                    key={`order-bind-${card.id}-${orderIndex}`}
                    onClick={() => setSelectedOrderIndex(orderIndex)}
                    className={`shrink-0 cursor-pointer p-1.5 rounded-xl border transition-all flex flex-col items-center ${
                      isSelected
                        ? 'border-red-400 bg-red-500/30 ring-2 ring-red-400 scale-105 shadow-lg'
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

        {/* Step 2: Select Tachyon Card from Deck */}
        <div className="flex flex-col gap-2 border-t border-white/10 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-emerald-500 text-black font-black text-[11px] flex items-center justify-center">2</span>
              เลือกการ์ดที่มีชื่อ "ทาคิออน" จากกองการ์ดเพื่อนำขึ้นมือ:
            </span>
            <span className="text-[11px] text-slate-400">
              พบ {deckCandidates.length} ใบในกองการ์ด
            </span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 pt-1 max-h-44">
            {deckCandidates.length === 0 ? (
              <span className="text-xs text-rose-400 p-2">ไม่พบการ์ดที่มีชื่อ "ทาคิออน" ในกองการ์ด</span>
            ) : (
              deckCandidates.map(({ card, deckIndex }) => {
                const isSelected = selectedDeckCardIndex === deckIndex;
                return (
                  <div
                    key={`deck-tachyon-${card.id}-${deckIndex}`}
                    onClick={() => setSelectedDeckCardIndex(deckIndex)}
                    className={`shrink-0 cursor-pointer p-1.5 rounded-xl border transition-all flex flex-col items-center ${
                      isSelected
                        ? 'border-emerald-400 bg-emerald-500/30 ring-2 ring-emerald-400 scale-105 shadow-lg'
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

        {/* Footer Actions */}
        <div className="flex gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!canExecute}
            className={`flex-1 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
              canExecute
                ? 'bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 hover:brightness-110 text-white shadow-red-900/50 active:scale-95'
                : 'bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>ยืนยัน (ไบนด์ & นำขึ้นมือ)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
