import React, { useState } from 'react';
import { Card } from '../types/game';
import { RefreshCw, CheckCircle2 } from 'lucide-react';
import { CardView } from './CardView';

interface MulliganModalProps {
  hand: Card[];
  onSubmit: (indicesToReturn: number[]) => void;
}

export const MulliganModal: React.FC<MulliganModalProps> = ({ hand, onSubmit }) => {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  const toggleSelect = (idx: number) => {
    if (selectedIndices.includes(idx)) {
      setSelectedIndices(selectedIndices.filter((i) => i !== idx));
    } else {
      setSelectedIndices([...selectedIndices, idx]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90">
      <div className="relative w-full max-w-lg rounded-3xl bg-slate-900 border border-amber-500/30 p-3.5 sm:p-6 max-h-[92dvh] overflow-y-auto text-slate-100 flex flex-col gap-4 sm:gap-5 shadow-2xl">
        <div className="text-center">
          <span className="text-xs uppercase font-extrabold tracking-widest text-amber-400">
            Pre-Game Preparation
          </span>
          <h2 className="text-xl font-bold text-white mt-1">Starting Hand & Mulligan</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Select any cards you want to return to the deck to redraw once. (Recommended: keep Grade 1 & 2 units for rides!)
          </p>
        </div>

        {/* Hand Cards */}
        <div className="w-full overflow-x-auto py-2 px-1 overscroll-x-contain">
          <div className="mx-auto flex items-center gap-2 sm:gap-3 w-max px-1">
            {hand.map((card, idx) => (
              <div
                key={`${card.id}-${idx}`}
                onClick={() => toggleSelect(idx)}
                className={`shrink-0 flex flex-col items-center cursor-pointer transition-transform ${
                  selectedIndices.includes(idx) ? 'ring-2 ring-red-500 rounded-lg scale-105' : 'hover:scale-102'
                }`}
              >
                <CardView card={card} size="sm" mulliganCleanView selectionCardView />
                <span className={`text-[10px] font-bold mt-1 px-1.5 py-0.5 rounded ${
                  selectedIndices.includes(idx) ? 'bg-red-500/20 text-red-400' : 'text-slate-400'
                }`}>
                  {selectedIndices.includes(idx) ? 'Redraw' : 'Keep'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            onClick={() => onSubmit([])}
            className="py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Keep All Cards
          </button>

          <button
            onClick={() => onSubmit(selectedIndices)}
            disabled={selectedIndices.length === 0}
            className={`py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg ${
              selectedIndices.length > 0
                ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-black shadow-amber-500/20 active:scale-[0.98]'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <RefreshCw className="w-4 h-4" /> Redraw ({selectedIndices.length})
          </button>
        </div>
      </div>
    </div>
  );
};
