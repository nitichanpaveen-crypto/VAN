import React from 'react';
import { Card } from '../types/game';
import { CardView } from './CardView';
import { getEffectiveDropGrade } from '../utils/gameLogic';
import { RotateCcw, Trash2, X } from 'lucide-react';

interface DropModalProps {
  drop: Card[];
  removedCards?: Card[];
  showRitualStats?: boolean;
  canActivateMaskDrop?: boolean;
  isTestMode?: boolean;
  onActivateMaskDrop?: () => void;
  onTestResetField?: () => void;
  onClose: () => void;
  onSelectCard?: (card: Card) => void;
}

export const DropModal: React.FC<DropModalProps> = ({
  drop,
  removedCards = [],
  showRitualStats = false,
  canActivateMaskDrop = false,
  isTestMode = false,
  onActivateMaskDrop,
  onTestResetField,
  onClose,
  onSelectCard,
}) => {
  const ritualG1Count = showRitualStats ? drop.filter((c) => getEffectiveDropGrade(c) === 1).length : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div className="relative w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-700 p-5 text-slate-100 flex flex-col gap-4 max-h-[85vh] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Trash2 className="w-5 h-5 text-rose-400" />
            <h2 className="text-base font-bold text-white flex items-center gap-2 flex-wrap">
              Drop Zone ({drop.length} ใบ)
              {showRitualStats && ritualG1Count > 0 && (
                <span
                  className="text-[11px] font-bold text-purple-200 bg-purple-950/70 border border-purple-400/50 px-2 py-0.5 rounded-full tabular-nums"
                  title="จำนวนการ์ดที่นับเป็นเกรด 1 สำหรับเงื่อนไข Ritual ใน Drop Zone"
                >
                  Ritual G1: {ritualG1Count}
                </span>
              )}
              {removedCards.length > 0 && (
                <span className="text-[11px] font-bold text-fuchsia-300 bg-fuchsia-950/60 border border-fuchsia-500/40 px-2 py-0.5 rounded-full">
                  Removed {removedCards.length}
                </span>
              )}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto space-y-5 pr-1 max-h-[65vh]">
          {canActivateMaskDrop && onActivateMaskDrop && (
            <div className="rounded-xl border border-purple-400/60 bg-gradient-to-r from-purple-950/80 via-fuchsia-950/70 to-emerald-950/70 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-lg">
              <div className="text-xs text-purple-100">
                <div className="font-black text-purple-300">
                  [ACT][Drop]: มาสก์•ออฟ•ฮิวดรากรัม
                </div>
                <div className="text-[11px] text-slate-200">
                  นำการ์ด &quot;มาสก์•ออฟ•ฮิวดรากรัม&quot; นี้และ G3 ที่ต่างชื่อบน VC ออกจากเกม ➔ Superior Ride G3 &quot;มาสก์ส&quot; จากมือ (+Persona Ride)!
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onActivateMaskDrop();
                  onClose();
                }}
                className="shrink-0 px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-emerald-500 hover:brightness-110 text-white font-black text-xs cursor-pointer shadow-md"
              >
                ใช้สกิล Superior Ride
              </button>
            </div>
          )}

          {/* Drop Zone */}
          {drop.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-sm">
              ดรอปโซนว่างเปล่า
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-1">
              {drop.map((card, idx) => {
                const effGrade = getEffectiveDropGrade(card);
                const isMorfessaRitualG1 = effGrade === 1 && card.grade !== 1;
                const isMaskCard = card.id === 'order-mask-of-hydragrum' || card.name.includes('มาสก์•ออฟ•ฮิวดรากรัม');
                return (
                  <div
                    key={`${card.id}-${idx}`}
                    onClick={() => onSelectCard && onSelectCard(card)}
                    className={`flex flex-col items-center p-1.5 rounded-xl border bg-slate-950/60 hover:border-slate-600 cursor-pointer transition-all hover:scale-102 ${
                      isMaskCard && canActivateMaskDrop ? 'border-purple-400/70 ring-1 ring-purple-500/40' : 'border-slate-800'
                    }`}
                  >
                    <CardView card={card} size="sm" selectionCardView />
                    <span className="text-[10px] font-bold rainbow-card-name mt-1.5 text-center truncate w-full">
                      #{idx + 1} {card.name}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">
                      G{card.grade}
                      {!card.cardType.includes('ORDER') && card.cardType !== 'CREST' && card.cardType !== 'MARKER' && card.power > 0
                        ? ` · ${card.power.toLocaleString()} Pwr`
                        : ''}
                    </span>
                    {showRitualStats && isMorfessaRitualG1 && (
                      <span className="mt-0.5 text-[9px] font-bold text-purple-200 bg-purple-950/80 border border-purple-400/50 px-1.5 py-0.5 rounded">
                        นับ G1 ริชวล
                      </span>
                    )}
                    {isMaskCard && canActivateMaskDrop && (
                      <span className="mt-0.5 text-[9px] font-bold text-purple-200 bg-purple-950/90 border border-purple-400/60 px-1.5 py-0.5 rounded">
                        ใช้จาก Drop ได้
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Separated Removed From Game Zone */}
          <div className="pt-4 border-t-2 border-fuchsia-500/40">
            <div className="flex items-center justify-between mb-2 px-1">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-fuchsia-300 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-fuchsia-400" />
                Removed From Game Zone ({removedCards.length} ใบ)
              </h3>
              <span className="text-[10px] text-fuchsia-400/80">
                นำออกจากเกม (Over Trigger ฯลฯ)
              </span>
            </div>
            {removedCards.length === 0 ? (
              <div className="py-4 rounded-xl bg-fuchsia-950/20 border border-fuchsia-500/20 text-center text-fuchsia-300/60 text-xs">
                ไม่มีการ์ดที่ถูกนำออกจากเกม
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-2 rounded-xl bg-fuchsia-950/20 border border-fuchsia-500/30">
                {removedCards.map((card, idx) => (
                  <div
                    key={`${card.id}-removed-${idx}`}
                    onClick={() => onSelectCard && onSelectCard(card)}
                    className="flex flex-col items-center p-1.5 rounded-xl border border-fuchsia-500/40 bg-slate-950/80 hover:border-fuchsia-400 cursor-pointer transition-all"
                  >
                    <CardView card={card} size="sm" selectionCardView />
                    <span className="text-[10px] font-bold rainbow-card-name mt-1.5 text-center truncate w-full">
                      #{idx + 1} {card.name}
                    </span>
                    <span className="text-[9px] text-fuchsia-400/80 font-mono">
                      G{card.grade} · Removed
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {isTestMode && onTestResetField && (
            <div className="pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  onTestResetField();
                  onClose();
                }}
                className="min-h-[44px] w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:brightness-110 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Test Field (รีเซ็ตสนามกลับจุดเริ่มต้น)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
