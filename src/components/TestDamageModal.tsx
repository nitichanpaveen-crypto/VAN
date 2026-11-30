import React from 'react';
import { Card } from '../types/game';
import { CardView } from './CardView';
import { Copy, Eye, EyeOff, ShieldAlert, Trash2, X } from 'lucide-react';

interface TestDamageModalProps {
  isOpen: boolean;
  damage: { card: Card; isFaceUp: boolean }[];
  onToggleFlip: (damageIndex: number) => void;
  onRemove: (damageIndex: number) => void;
  onOpenCloner: () => void;
  onSelectCard?: (card: Card) => void;
  onClose: () => void;
}

export const TestDamageModal: React.FC<TestDamageModalProps> = ({
  isOpen,
  damage,
  onToggleFlip,
  onRemove,
  onOpenCloner,
  onSelectCard,
  onClose,
}) => {
  if (!isOpen) return null;

  const faceUpCount = damage.filter((d) => d.isFaceUp).length;
  const faceDownCount = damage.length - faceUpCount;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90">
      <div className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-rose-500/50 p-4 sm:p-5 text-slate-100 flex flex-col gap-4 max-h-[88vh] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400/50 flex items-center justify-center text-rose-300">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-white tabular-nums">
                จัดการ Damage Zone ({damage.length} ใบ)
              </h2>
              <p className="text-[11px] text-slate-300 tabular-nums">
                หงายหน้า (CB พร้อมใช้): <strong className="text-emerald-300">{faceUpCount}</strong> · คว่ำหน้า:{' '}
                <strong className="text-amber-300">{faceDownCount}</strong> · ไม่แพ้เกมเมื่อครบ 6+ ใบ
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

        <button
          type="button"
          onClick={onOpenCloner}
          className="min-h-[40px] w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg cursor-pointer"
        >
          <Copy className="w-4 h-4" />
          <span>ก็อปปี้การ์ดเพิ่มเข้า Damage Zone</span>
        </button>

        {damage.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-400">
            Damage Zone ว่างเปล่า
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 p-1 max-h-[52vh]">
            {damage.map((entry, idx) => (
              <div
                key={`${entry.card.id}-${idx}`}
                className={`flex flex-col items-center p-2 rounded-xl border gap-1.5 ${
                  entry.isFaceUp
                    ? 'border-emerald-500/50 bg-slate-950/75'
                    : 'border-amber-500/40 bg-slate-950/90'
                }`}
              >
                <div
                  onClick={() => onSelectCard && onSelectCard(entry.card)}
                  className={`relative ${onSelectCard ? 'cursor-pointer' : ''}`}
                >
                  <CardView card={entry.card} size="sm" selectionCardView />
                  {entry.card.isTestClone && (
                    <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-cyan-500 text-slate-950 text-[8px] font-black shadow">
                      CLONE
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-bold text-slate-100 truncate w-full text-center">
                  #{idx + 1} {entry.card.name}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-black ${
                    entry.isFaceUp
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                  }`}
                >
                  {entry.isFaceUp ? 'หงายหน้า (CB)' : 'คว่ำหน้า (CC)'}
                </span>
                <div className="w-full grid grid-cols-2 gap-1 mt-auto pt-1">
                  <button
                    type="button"
                    onClick={() => onToggleFlip(idx)}
                    className="min-h-[36px] px-1.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    {entry.isFaceUp ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    <span>{entry.isFaceUp ? 'คว่ำ' : 'หงาย'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(idx)}
                    className="min-h-[36px] px-1.5 py-1 rounded-lg bg-rose-950/60 hover:bg-rose-600 border border-rose-500/40 text-rose-200 hover:text-white text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>ลบ</span>
                  </button>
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
