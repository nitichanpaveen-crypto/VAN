import React from 'react';
import { Card, RevealedCardState } from '../types/game';
import { CardView } from './CardView';
import { Eye, X, Check } from 'lucide-react';

interface RevealedCardModalProps {
  revealedCard: RevealedCardState | null;
  onClose: () => void;
}

export const RevealedCardModal: React.FC<RevealedCardModalProps> = ({
  revealedCard,
  onClose,
}) => {
  if (!revealedCard) return null;

  const card = revealedCard.card;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
      <div className="bg-[#141414] border-2 border-amber-500 rounded-3xl p-5 max-w-md w-full shadow-2xl flex flex-col gap-4 text-white">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Eye className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider block">
                REVEALED CARD · แสดงการ์ด
              </span>
              <h3 className="text-sm font-black text-white">
                {revealedCard.message}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Card Visual & Stats */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-44 h-60 rounded-xl overflow-hidden shadow-2xl border-2 border-amber-400/80">
            <CardView card={card} size="lg" />
          </div>

          <div className="text-center w-full">
            <h4 className="text-base font-black rainbow-card-name">
              {card.name}
            </h4>
            <div className="flex items-center justify-center gap-3 text-xs text-slate-400 mt-1">
              <span>Grade {card.grade}</span>
              {!card.cardType.includes('ORDER') && card.cardType !== 'CREST' && card.cardType !== 'MARKER' && card.power > 0 && (
                <>
                  <span>·</span>
                  <span>Power: {card.power.toLocaleString()}</span>
                </>
              )}
              <span>·</span>
              <span>{card.nation}</span>
            </div>
          </div>

          <div className="bg-black/60 p-3 rounded-xl border border-slate-800 text-xs text-slate-300 w-full text-left whitespace-pre-line leading-relaxed max-h-36 overflow-y-auto">
            <div className="text-[9px] text-amber-400 font-bold uppercase tracking-wider mb-1">
              รายละเอียดความสามารถ
            </div>
            {card.skillText}
          </div>
        </div>

        {/* Confirm / Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-red-600 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-transform"
        >
          <Check className="w-4 h-4 stroke-[3]" />
          <span>รับทราบ / ปิดหน้าต่างนี้</span>
        </button>
      </div>
    </div>
  );
};
