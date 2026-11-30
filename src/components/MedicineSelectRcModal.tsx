import React, { useLayoutEffect, useState } from 'react';
import { Card, FieldUnit, PendingFieldRcCall, UnitZone } from '../types/game';
import { CardView } from './CardView';
import { FlaskConical, Sparkles, MapPin } from 'lucide-react';

interface MedicineSelectRcModalProps {
  isOpen: boolean;
  revealedCard: Card;
  rearguards: { zone: UnitZone; unit: FieldUnit }[];
  onPickRcOnField?: (req: PendingFieldRcCall) => void;
  onConfirm: (targetRcZone: UnitZone) => void;
}

export const MedicineSelectRcModal: React.FC<MedicineSelectRcModalProps> = ({
  isOpen,
  revealedCard,
  rearguards,
  onPickRcOnField,
  onConfirm,
}) => {
  const [selectedZone, setSelectedZone] = useState<UnitZone>(
    rearguards.length > 0 ? rearguards[0].zone : 'RC_FRONT_LEFT'
  );

  const openFieldPicker = () => {
    if (!onPickRcOnField || rearguards.length === 0) return;
    onPickRcOnField({
      title: 'ยาปริศนาของทาคิออน — เลือกเรียร์การ์ดรับ +5,000 Power',
      subtitle: `เปิดแสดง "${revealedCard.name}" ➔ แตะเลือกช่องเรียร์การ์ด (RC) บนสนามรับ +5,000`,
      selectedCard: revealedCard,
      requireOccupied: true,
      highlightVariant: 'BUFF',
      onSelectZone: (zone) => onConfirm(zone),
    });
  };

  useLayoutEffect(() => {
    if (isOpen && rearguards.length > 0 && onPickRcOnField) {
      openFieldPicker();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;
  if (onPickRcOnField && rearguards.length > 0) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
      <div className="bg-gradient-to-b from-slate-900 via-cyan-950/40 to-slate-950 border-2 border-cyan-400 rounded-3xl p-5 max-w-lg w-full shadow-2xl flex flex-col gap-4 text-white">
        {/* Header */}
        <div className="flex items-center gap-2.5 border-b border-cyan-500/30 pb-3">
          <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 border border-cyan-500/50 flex items-center justify-center text-cyan-400">
            <FlaskConical className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-black text-cyan-300">
              ยาปริศนาของทาคิออน (ไม่ใช่ทริกเกอร์)
            </h3>
            <p className="text-[11px] text-slate-300">
              เปิดแสดงการ์ด &quot;{revealedCard.name}&quot; ➔ เลือกเรียร์การ์ด 1 ใบรับ [Power]+5,000 จนจบเทิร์น!
            </p>
          </div>
        </div>

        {/* Revealed card showcase */}
        <div className="flex items-center gap-3 p-3 bg-black/50 border border-cyan-500/30 rounded-2xl">
          <div className="shrink-0 rounded-lg border border-cyan-400/50">
            <CardView card={revealedCard} size="sm" selectionCardView />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-xs font-bold text-cyan-200 block truncate">
              {revealedCard.name}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">
              Grade {revealedCard.grade} · {revealedCard.cardType.replace('_', ' ')}
            </span>
            <span className="text-[10px] text-amber-300 font-semibold block mt-1">
              (การ์ดใบนี้จะถูกนำขึ้นมือของคุณ)
            </span>
          </div>
        </div>

        {/* Rearguards selector */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-amber-300 block uppercase tracking-wider">
              เลือกเรียร์การ์ดของคุณ 1 ตัวเพื่อรับ [Power]+5,000 จนจบเทิร์นทันที:
            </span>
            {onPickRcOnField && rearguards.length > 0 && (
              <button
                type="button"
                onClick={openFieldPicker}
                className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/70 text-[10px] font-black text-amber-200 flex items-center gap-1 cursor-pointer shrink-0"
              >
                <MapPin className="w-3 h-3" /> จิ้มบนสนาม
              </button>
            )}
          </div>
          {rearguards.length === 0 ? (
            <div className="py-6 text-center text-slate-500 text-xs bg-slate-950/60 rounded-xl border border-dashed border-slate-800">
              ไม่มีเรียร์การ์ดในสนาม (การ์ดจะถูกนำขึ้นมือ)
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
              {rearguards.map(({ zone, unit }) => {
                const isSelected = selectedZone === zone;
                return (
                  <button
                    key={`med-rc-${zone}`}
                    type="button"
                    onClick={() => setSelectedZone(zone)}
                    className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-cyan-400 bg-cyan-500/25 ring-2 ring-cyan-400 text-white shadow-lg'
                        : 'border-slate-800 bg-slate-900/80 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <div className="shrink-0">
                      <CardView card={unit.card} size="xs" selectionCardView />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[9px] font-mono text-cyan-400 font-bold block uppercase">
                        {zone.replace('RC_', '')}
                      </span>
                      <span className="text-xs font-bold block truncate text-slate-200">
                        {unit.card.name}
                      </span>
                      <span className="text-[10px] text-amber-300 font-mono font-bold block">
                        +5,000 Pow
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Confirm Button */}
        <button
          type="button"
          onClick={() => onConfirm(selectedZone)}
          className="w-full py-3 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-500 hover:brightness-110 text-slate-950 shadow-lg shadow-cyan-500/30 active:scale-95 cursor-pointer transition-all"
        >
          <Sparkles className="w-4 h-4 fill-current" />
          <span>เพิ่ม [Power]+5,000 ให้เรียร์การ์ด &amp; นำการ์ดขึ้นมือ</span>
        </button>
      </div>
    </div>
  );
};
