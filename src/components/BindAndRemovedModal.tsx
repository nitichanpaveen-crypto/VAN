import React from 'react';
import { Card } from '../types/game';
import { X, ShieldAlert, Ban } from 'lucide-react';
import { CardView } from './CardView';

interface BindAndRemovedModalProps {
  title: string;
  type: 'BIND' | 'REMOVED';
  cards: Card[];
  onClose: () => void;
  onSelectCard?: (card: Card) => void;
}

export const BindAndRemovedModal: React.FC<BindAndRemovedModalProps> = ({
  title,
  type,
  cards,
  onClose,
  onSelectCard,
}) => {
  const isBind = type === 'BIND';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div className="relative w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-700 p-5 text-slate-100 flex flex-col gap-4 max-h-[85vh] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            {isBind ? (
              <ShieldAlert className="w-5 h-5 text-purple-400" />
            ) : (
              <Ban className="w-5 h-5 text-rose-500" />
            )}
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2 tabular-nums">
                {title} ({cards.length} ใบ)
              </h2>
              <span className="text-[10px] text-slate-400 block">
                {isBind
                  ? 'ดูการ์ดใน Bind Zone เท่านั้น (เรียกหรือย้ายออกได้จากความสามารถของการ์ดเท่านั้น)'
                  : 'การ์ดที่ถูกนำออกจากเกม (เช่น Over Trigger) ไม่สามารถนำกลับมาใช้งานได้อีก'}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {cards.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-sm">
            ไม่มีการ์ดในโซนนี้
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 overflow-y-auto p-1 max-h-[55vh]">
            {cards.map((card, idx) => (
              <div
                key={`${card.id}-${idx}`}
                onClick={() => onSelectCard && onSelectCard(card)}
                className="flex flex-col items-center bg-slate-950/60 border border-slate-800/80 p-2 rounded-xl transition-all hover:border-slate-600 cursor-pointer"
              >
                <CardView card={card} size="sm" selectionCardView />
                <span className="text-[11px] font-bold rainbow-card-name mt-1.5 text-center line-clamp-1 w-full">
                  {card.name}
                </span>
                <span className="text-[9px] text-slate-500 font-mono tabular-nums">
                  Grade {card.grade}
                  {!card.cardType.includes('ORDER') && card.cardType !== 'CREST' && card.cardType !== 'MARKER' && card.power > 0
                    ? ` · Power ${card.power.toLocaleString()}`
                    : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
