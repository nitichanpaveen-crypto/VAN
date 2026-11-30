import React, { useState } from 'react';
import { Card } from '../types/game';
import { Sparkles, X, Check, Search, Layers, Zap } from 'lucide-react';
import { CardView } from './CardView';
import { CardDetailModal } from './CardDetailModal';

interface TachyonExpRideModalProps {
  isOpen: boolean;
  candidates: { source: 'DECK' | 'DROP'; index: number; card: Card }[];
  onConfirm: (candidateIndex: number) => void;
  onCancel: () => void;
}

export const TachyonExpRideModal: React.FC<TachyonExpRideModalProps> = ({
  isOpen,
  candidates,
  onConfirm,
  onCancel,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [detailCard, setDetailCard] = useState<Card | null>(null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div className="relative w-full max-w-2xl bg-gradient-to-b from-slate-900 via-rose-950/40 to-slate-950 border border-fuchsia-500/50 rounded-2xl shadow-2xl p-6 text-white max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-fuchsia-500/30 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-fuchsia-600/30 border border-fuchsia-500/50 rounded-xl text-fuchsia-300">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-300 via-pink-400 to-amber-300">
                AUTO · [∑ Experiment] แอคเนส ทาคิออน
              </h2>
              <p className="text-xs text-fuchsia-200/80 mt-0.5">
                ไรด์ทับ "สาวม้าเร็วเหนือแสง แอคเนส ทาคิออน" ➔ นำการ์ดงานวิจัยหรือสนาม (ไม่มี Regalis Piece) จากเด็ค/ดรอป เข้า Order Zone และเปิดใช้งาน Persona Ride!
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

        {/* Persona Ride Banner */}
        <div className="mb-4 p-3 rounded-xl bg-gradient-to-r from-purple-950/60 to-pink-950/60 border border-fuchsia-500/40 flex items-center justify-between text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-fuchsia-200">
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
            <span>ผลลัพธ์: สั่งใช้งาน <strong>Persona Ride!</strong> (+10,000 แถวหน้า &amp; จั่ว 1 ใบ)</span>
          </div>
          <span className="font-black px-2.5 py-0.5 rounded-full text-xs bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/40">
            {candidates.length} การ์ดที่ค้นพบ
          </span>
        </div>

        {/* Candidate Cards Grid */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {candidates.length === 0 ? (
            <div className="p-8 text-center text-slate-400 border border-slate-800 rounded-xl bg-slate-950/40">
              ไม่พบการ์ดงานวิจัยหรือสนามในกองการ์ดหรือช่องดรอป
            </div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 p-3 bg-slate-950/50 rounded-xl border border-slate-800/80">
              {candidates.map((c, idx) => {
                const isSelected = selectedIndex === idx;

                return (
                  <div
                    key={`cand-${idx}-${c.source}-${c.card.id}`}
                    onClick={() => setSelectedIndex(idx)}
                    className={`relative flex flex-col items-center rounded-xl p-1.5 transition-all duration-200 cursor-pointer select-none hover:scale-105 active:scale-95 ${
                      isSelected
                        ? 'ring-3 ring-pink-400 bg-pink-500/20 shadow-lg shadow-pink-500/30'
                        : 'ring-1 ring-fuchsia-500/50 bg-fuchsia-950/20'
                    }`}
                  >
                    <div className="shrink-0">
                      <CardView card={c.card} size="sm" selectionCardView />
                    </div>
                    <div className="mt-1.5 text-[10px] text-center font-bold truncate w-full text-slate-200">
                      {c.card.name}
                    </div>
                    <span className={`text-[9px] font-bold px-1 rounded mt-0.5 ${c.source === 'DECK' ? 'bg-blue-900/80 text-blue-300 border border-blue-500/40' : 'bg-amber-900/80 text-amber-300 border border-amber-500/40'}`}>
                      {c.source === 'DECK' ? 'จากเด็ค' : 'จากดรอป'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDetailCard(c.card);
                      }}
                      className="mt-1 text-[9px] text-slate-400 hover:text-white underline cursor-pointer"
                    >
                      ดูข้อมูล
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="mt-5 pt-3 border-t border-fuchsia-500/30 flex items-center justify-between gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs sm:text-sm font-semibold transition"
          >
            ข้ามการนำเข้า Order Zone
          </button>

          <button
            onClick={() => selectedIndex !== null && onConfirm(selectedIndex)}
            disabled={selectedIndex === null}
            className={`px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all ${
              selectedIndex !== null
                ? 'bg-gradient-to-r from-fuchsia-600 via-pink-600 to-amber-500 text-white shadow-fuchsia-600/40 hover:scale-105 active:scale-95'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-60'
            }`}
          >
            <Check className="w-4 h-4" />
            นำเข้า Order Zone &amp; Persona Ride!
          </button>
        </div>
      </div>

      {detailCard && (
        <CardDetailModal card={detailCard} onClose={() => setDetailCard(null)} />
      )}
    </div>
  );
};
