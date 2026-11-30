import React, { useState } from 'react';
import { Card } from '../types/game';
import { Sparkles, X, Check, Search, AlertCircle } from 'lucide-react';
import { CardView } from './CardView';
import { CardDetailModal } from './CardDetailModal';
import { isSentinelCard } from '../utils/gameLogic';

interface JunglePocketModalProps {
  isOpen: boolean;
  topCards: Card[];
  onConfirm: (chosenCardIndex?: number) => void;
  onCancel: () => void;
}

export const JunglePocketModal: React.FC<JunglePocketModalProps> = ({
  isOpen,
  topCards,
  onConfirm,
  onCancel,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [detailCard, setDetailCard] = useState<Card | null>(null);

  if (!isOpen) return null;

  // Normal Unit without Sentinel OR Set Order
  const isEligible = (c: Card): boolean => {
    const isNormalWithoutSentinel = c.cardType === 'NORMAL_UNIT' && !isSentinelCard(c);
    const isSetOrder = c.cardType === 'SET_ORDER';
    return isNormalWithoutSentinel || isSetOrder;
  };

  const eligibleCount = topCards.filter(isEligible).length;

  const handleSelect = (idx: number) => {
    if (!isEligible(topCards[idx])) return;
    setSelectedIndex(selectedIndex === idx ? null : idx);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div className="relative w-full max-w-2xl bg-gradient-to-b from-slate-900 via-amber-950/40 to-slate-950 border border-amber-500/50 rounded-2xl shadow-2xl p-6 text-white max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/30 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-600/30 border border-amber-500/50 rounded-xl text-amber-300">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-400 to-yellow-300">
                AUTO[RC] · จังเกิล พ็อกเก็จ ลงสนาม
              </h2>
              <p className="text-xs text-amber-200/80 mt-0.5">
                ดู {topCards.length} ใบบนสุดตามจำนวนออเดอร์โซน ➔ เลือก Normal Unit (ไม่มีพิทักษ์) หรือ Set Order 1 ใบขึ้นมือ!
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

        {/* Info Banner */}
        <div className="mb-4 p-3 rounded-xl bg-slate-950/60 border border-amber-500/30 flex items-center justify-between text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-amber-200">
            <Search className="w-4 h-4 text-amber-400 shrink-0" />
            <span>พบการ์ดที่เลือกได้ {eligibleCount} ใบจาก {topCards.length} ใบบนสุด</span>
          </div>
          <span className="text-xs text-slate-400">
            (ใบที่เหลือจะสับเข้ากองการ์ด)
          </span>
        </div>

        {/* Cards Grid */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 p-3 bg-slate-950/50 rounded-xl border border-slate-800/80">
            {topCards.map((card, idx) => {
              const eligible = isEligible(card);
              const isSelected = selectedIndex === idx;

              return (
                <div
                  key={`pocket-card-${idx}-${card.id}`}
                  onClick={() => eligible && handleSelect(idx)}
                  className={`relative flex flex-col items-center rounded-xl p-1.5 transition-all duration-200 select-none ${
                    eligible
                      ? 'cursor-pointer hover:scale-105 active:scale-95'
                      : 'opacity-40 cursor-not-allowed grayscale-[40%]'
                  } ${
                    isSelected
                      ? 'ring-3 ring-amber-400 bg-amber-500/20 shadow-lg shadow-amber-500/30'
                      : eligible
                      ? 'ring-2 ring-amber-400/80 shadow-md shadow-amber-500/20 bg-amber-950/20'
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
                    <span className="text-[9px] font-black text-amber-300 bg-amber-950/80 px-1 rounded border border-amber-500/40 mt-0.5">
                      เลือกได้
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
                    ดูรายละเอียด
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-5 pt-3 border-t border-amber-500/30 flex items-center justify-between gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs sm:text-sm font-semibold transition"
          >
            ไม่นำการ์ดขึ้นมือ
          </button>
          <button
            onClick={() => selectedIndex !== null && onConfirm(selectedIndex)}
            disabled={selectedIndex === null}
            className={`px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all ${
              selectedIndex !== null
                ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-400 text-slate-950 shadow-amber-500/40 hover:scale-105 active:scale-95'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-60'
            }`}
          >
            <Check className="w-4 h-4" />
            นำขึ้นมือ &amp; สับกองการ์ด
          </button>
        </div>
      </div>

      {detailCard && (
        <CardDetailModal card={detailCard} onClose={() => setDetailCard(null)} />
      )}
    </div>
  );
};
