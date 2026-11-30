import React, { useState, useEffect } from 'react';
import { Card } from '../types/game';
import { Sparkles, X, Check, Coffee, AlertCircle } from 'lucide-react';
import { CardView } from './CardView';
import { CardDetailModal } from './CardDetailModal';

interface TachyonSugarModalProps {
  isOpen: boolean;
  orderIndex: number;
  candidates: { card: Card; dropIndex: number }[];
  onConfirm: (orderIndex: number, dropIndex: number) => void;
  onCancel: () => void;
}

export const TachyonSugarModal: React.FC<TachyonSugarModalProps> = ({
  isOpen,
  orderIndex,
  candidates,
  onConfirm,
  onCancel,
}) => {
  const [selectedDropIndex, setSelectedDropIndex] = useState<number | null>(
    candidates.length > 0 ? candidates[0].dropIndex : null
  );
  const [detailCard, setDetailCard] = useState<Card | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedDropIndex(candidates.length > 0 ? candidates[0].dropIndex : null);
      setDetailCard(null);
    }
  }, [isOpen, candidates]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div className="relative w-full max-w-xl bg-gradient-to-b from-slate-900 via-amber-950/40 to-slate-950 border border-amber-500/50 rounded-2xl shadow-2xl p-6 text-white max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/30 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-600/30 border border-amber-500/50 rounded-xl text-amber-300">
              <Coffee className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-pink-400 to-rose-300">
                ACT[ออเดอร์โซน] · นํ้าตาลจะช่วยเพิ่มความเร็วได้ไหมน้าา~
              </h2>
              <p className="text-xs text-amber-200/80 mt-0.5">
                (การ์ดในออเดอร์โซน ≥ 4) นำการ์ดนี้เข้าโซล ➔ เลือก "พ็อกเก็จ" หรือ "คาเฟ่" จากดรอปโซนขึ้นมือ!
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Info */}
        <div className="mb-4 p-3 rounded-xl bg-slate-950/60 border border-amber-500/30 flex items-center justify-between text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-amber-200">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>เลือกการ์ดที่มีชื่อ "พ็อกเก็จ" หรือ "คาเฟ่" 1 ใบจากดรอปโซน</span>
          </div>
          <span className="font-bold px-2 py-0.5 rounded-full text-xs bg-amber-500/20 text-amber-300 border border-amber-500/40">
            พบ {candidates.length} ใบ
          </span>
        </div>

        {/* Drop Candidates */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {candidates.length === 0 ? (
            <div className="p-8 text-center text-slate-400 border border-slate-800 rounded-xl bg-slate-950/40">
              ไม่พบการ์ดที่มีชื่อ "พ็อกเก็จ" หรือ "คาเฟ่" ใน Drop Zone
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 p-3 bg-slate-950/50 rounded-xl border border-slate-800">
              {candidates.map(({ card, dropIndex }) => {
                const isSelected = selectedDropIndex === dropIndex;
                return (
                  <div
                    key={`sugar-cand-${dropIndex}-${card.id}`}
                    onClick={() => setSelectedDropIndex(dropIndex)}
                    className={`p-2 rounded-xl border flex flex-col items-center cursor-pointer transition select-none ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400'
                        : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="shrink-0 mb-1">
                      <CardView card={card} size="sm" selectionCardView />
                    </div>
                    <div className="text-[10px] text-center font-bold truncate w-full text-slate-200">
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
                      ดูรายละเอียด
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="mt-4 pt-3 border-t border-amber-500/30 flex items-center justify-between gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs sm:text-sm font-semibold transition"
          >
            ยกเลิก
          </button>
          <button
            onClick={() => selectedDropIndex !== null && onConfirm(orderIndex, selectedDropIndex)}
            disabled={selectedDropIndex === null || candidates.length === 0}
            className={`px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all ${
              selectedDropIndex !== null && candidates.length > 0
                ? 'bg-gradient-to-r from-amber-500 via-pink-500 to-rose-500 text-white shadow-amber-500/40 hover:scale-105 active:scale-95'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-60'
            }`}
          >
            <Check className="w-4 h-4" />
            นำน้ำตาลเข้าโซล ➔ เก็บขึ้นมือ
          </button>
        </div>
      </div>

      {detailCard && (
        <CardDetailModal card={detailCard} onClose={() => setDetailCard(null)} />
      )}
    </div>
  );
};
