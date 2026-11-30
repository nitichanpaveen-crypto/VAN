import React, { useMemo, useState } from 'react';
import { Card } from '../types/game';
import { CardView } from './CardView';
import { ArrowUpToLine, Hand, Layers, Search, X } from 'lucide-react';

interface TestDeckModalProps {
  isOpen: boolean;
  deck: Card[];
  onToHand: (deckIndex: number) => void;
  onToTop: (deckIndex: number) => void;
  onSelectCard?: (card: Card) => void;
  onClose: () => void;
}

export const TestDeckModal: React.FC<TestDeckModalProps> = ({
  isOpen,
  deck,
  onToHand,
  onToTop,
  onSelectCard,
  onClose,
}) => {
  const [searchText, setSearchText] = useState('');

  const indexedCards = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return deck
      .map((card, index) => ({ card, index }))
      .filter(({ card }) => {
        if (!q) return true;
        return (
          card.name.toLowerCase().includes(q) ||
          card.race.toLowerCase().includes(q) ||
          (card.triggerType && card.triggerType.toLowerCase().includes(q))
        );
      });
  }, [deck, searchText]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90">
      <div className="relative w-full max-w-3xl rounded-2xl bg-slate-900 border border-amber-500/50 p-4 sm:p-5 text-slate-100 flex flex-col gap-3.5 max-h-[88vh] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-white tabular-nums">
                กองการ์ดหลัก Main Deck ({deck.length} ใบ)
              </h2>
              <p className="text-[11px] text-slate-300">
                โหมดทดสอบ: หยิบการ์ดขึ้นมือ หรือย้ายไปไว้ใบบนสุด (#1) ของกองเพื่อทดสอบ Trigger / Drive Check
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="ค้นหาการ์ดในกอง..."
            className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>

        {indexedCards.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400">
            {deck.length === 0 ? 'ไม่มีการ์ดเหลือในกอง' : 'ไม่พบการ์ดที่ค้นหา'}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 p-1 max-h-[55vh]">
            {indexedCards.map(({ card, index }) => (
              <div
                key={`${card.id}-${index}`}
                className={`flex flex-col items-center p-2 rounded-xl border bg-slate-950/75 gap-1.5 ${
                  index === 0 ? 'border-amber-400/80 ring-1 ring-amber-400/40' : 'border-slate-800'
                }`}
              >
                <div
                  onClick={() => onSelectCard && onSelectCard(card)}
                  className={onSelectCard ? 'cursor-pointer' : ''}
                >
                  <CardView card={card} size="sm" selectionCardView />
                </div>
                <span className="text-[11px] font-bold text-slate-100 truncate w-full text-center">
                  {index === 0 ? '★ ใบบนสุด: ' : `#${index + 1} `}
                  {card.name}
                </span>
                <span className="text-[10px] text-slate-400 tabular-nums">
                  G{card.grade} {card.triggerType ? `· ${card.triggerType}` : ''}
                </span>
                <div className="w-full grid grid-cols-1 gap-1 mt-auto pt-1">
                  <button
                    type="button"
                    onClick={() => onToHand(index)}
                    className="min-h-[36px] w-full px-2 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500 hover:text-slate-950 border border-cyan-400/40 text-cyan-200 text-[10px] font-black flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <Hand className="w-3 h-3" />
                    <span>นำขึ้นมือ</span>
                  </button>
                  {index > 0 && (
                    <button
                      type="button"
                      onClick={() => onToTop(index)}
                      className="min-h-[36px] w-full px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500 hover:text-slate-950 border border-amber-400/40 text-amber-200 text-[10px] font-black flex items-center justify-center gap-1 cursor-pointer transition-colors"
                    >
                      <ArrowUpToLine className="w-3 h-3" />
                      <span>วางใบบนสุด (#1)</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="min-h-[40px] w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs cursor-pointer"
        >
          ปิดหน้าต่าง
        </button>
      </div>
    </div>
  );
};
