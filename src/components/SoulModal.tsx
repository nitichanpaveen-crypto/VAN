import React from 'react';
import { Card } from '../types/game';
import { X, Flame, Copy, RotateCcw } from 'lucide-react';
import { CardView } from './CardView';
import { countDistinctSoulNames, isGoAheadMikani } from '../utils/gameLogic';

interface SoulModalProps {
  soul: Card[];
  title?: string;
  subtitle?: string;
  readOnly?: boolean;
  isTestMode?: boolean;
  onOpenCloner?: () => void;
  onReturnToRideDeck?: (soulIndex: number) => void;
  onClose: () => void;
  onSelectCard?: (card: Card) => void;
}

export const SoulModal: React.FC<SoulModalProps> = ({
  soul,
  title,
  subtitle,
  readOnly = false,
  isTestMode = false,
  onOpenCloner,
  onReturnToRideDeck,
  onClose,
  onSelectCard,
}) => {
  const distinctCount = countDistinctSoulNames(soul);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 p-5 text-slate-100 flex flex-col gap-4 max-h-[85vh]">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500" />
            <div>
              <h2 className="text-base font-bold text-white tabular-nums">
                {title || `Vanguard Soul (${soul.length} ใบ)`}
              </h2>
              <span className="text-[11px] text-amber-300/90 font-semibold block">
                {subtitle || `ดูข้อมูลเท่านั้น (Soul Blast ผ่านสกิลการ์ด) · ชื่อไม่ซ้ำในโซล: ${distinctCount} ชื่อ`}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!readOnly && isTestMode && onOpenCloner && (
          <button
            type="button"
            onClick={onOpenCloner}
            className="min-h-[40px] w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:brightness-110 text-white font-black text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer"
          >
            <Copy className="w-4 h-4" />
            <span>ก็อปปี้การ์ดเพิ่มเข้า Soul (หายไปเมื่อถูก SB)</span>
          </button>
        )}

        {soul.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-sm">
            Soul is currently empty.
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 overflow-y-auto p-1 max-h-[55vh]">
            {soul.map((card, idx) => (
              <div
                key={`${card.id}-${idx}`}
                onClick={() => onSelectCard && onSelectCard(card)}
                className={`relative flex flex-col items-center p-1.5 rounded-xl border border-slate-800/80 bg-slate-950/60 ${
                  onSelectCard ? 'cursor-pointer hover:border-slate-600 transition-colors' : ''
                }`}
              >
                <div className="relative">
                  <CardView card={card} size="sm" selectionCardView />
                  {card.isTestClone && (
                    <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-cyan-500 text-slate-950 text-[8px] font-black shadow">
                      CLONE
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-bold rainbow-card-name mt-1 truncate max-w-[90px]">
                  #{idx + 1} {card.name}
                </span>
                {isGoAheadMikani(card) && (
                  <span className="text-[9px] text-violet-300 font-bold">นับชื่อแยกกัน</span>
                )}
                {!readOnly && isTestMode && onReturnToRideDeck && !card.isTestClone && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onReturnToRideDeck(idx);
                    }}
                    className="mt-1.5 w-full py-1 px-1.5 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 border border-slate-600 text-[9px] font-bold text-amber-300 flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                    <span>คืน Ride Deck</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="min-h-[40px] w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer"
        >
          ปิดหน้าต่าง
        </button>
      </div>
    </div>
  );
};

