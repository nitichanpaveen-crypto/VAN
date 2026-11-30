import React, { useEffect, useRef, useState } from 'react';
import { FieldUnit, PendingFieldRcCall, UnitZone } from '../types/game';
import { CardView } from './CardView';
import { Sparkles, X, Flame, MapPin } from 'lucide-react';

interface EdwidgeBoostModalProps {
  isOpen: boolean;
  boosterName?: string;
  boosterZone?: UnitZone;
  unitsOnField: { zone: UnitZone; unit: FieldUnit }[];
  onPickRcOnField?: (req: PendingFieldRcCall) => void;
  onConfirm: (targetUnitZone: UnitZone) => void;
  onCancel: () => void;
}

export const EdwidgeBoostModal: React.FC<EdwidgeBoostModalProps> = ({
  isOpen,
  boosterName = 'พรีเชียสจูน เอดวิดจ์',
  boosterZone,
  unitsOnField,
  onPickRcOnField,
  onConfirm,
  onCancel,
}) => {
  const [selectedZone, setSelectedZone] = useState<UnitZone>(
    unitsOnField.length > 0 ? unitsOnField[0].zone : 'VC'
  );
  const autoOpenedRef = useRef<boolean>(false);

  const openFieldPicker = () => {
    if (!onPickRcOnField) return;
    const boosterUnit = unitsOnField.find((u) => u.zone === boosterZone)?.unit;
    onPickRcOnField({
      title: `${boosterName} — เลือกยูนิตบนสนามรับ +2,000 Power`,
      subtitle: 'นำเข้าโซล ➔ แตะเลือกช่อง (VC) หรือ (RC) บนสนามจริงเพื่อรับ [Power]+2,000 จนจบเทิร์น',
      selectedCard: boosterUnit?.card || null,
      allowVc: true,
      requireOccupied: true,
      excludedZones: boosterZone ? [boosterZone] : undefined,
      highlightVariant: 'BUFF',
      onSelectZone: (zone) => onConfirm(zone),
      onCancel: () => {},
    });
  };

  useEffect(() => {
    if (!isOpen) {
      autoOpenedRef.current = false;
      return;
    }
    if (unitsOnField.length > 0 && onPickRcOnField && !autoOpenedRef.current) {
      autoOpenedRef.current = true;
      openFieldPicker();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
      <div className="bg-gradient-to-b from-slate-900 via-yellow-950/40 to-slate-950 border-2 border-amber-400 rounded-3xl p-5 max-w-md w-full shadow-2xl flex flex-col gap-4 text-white">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/30 pb-3">
          <div className="flex items-center gap-2.5 text-amber-400">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-black text-sm text-amber-300">
                {boosterName} (Critical Trigger)
              </h3>
              <p className="text-[10px] text-slate-300">
                [AUTO][RC]: เมื่อจบการต่อสู้ที่ยูนิตนี้บูสต์ ➔ COST[นำเข้าโซล]
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-200 bg-black/40 p-3 rounded-xl border border-white/10 leading-relaxed">
          ต้องการจ่าย <span className="text-amber-400 font-bold">[Cost: นำยูนิตนี้เข้าสู่โซล]</span> เพื่อเลือก 1 ยูนิตของคุณได้รับ <span className="text-amber-300 font-black">[Power]+2000</span> จนจบเทิร์นหรือไม่?
        </p>

        {/* Target unit picker */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-300">เลือกยูนิตที่จะได้รับ +2,000 Power:</span>
            {onPickRcOnField && unitsOnField.length > 0 && (
              <button
                type="button"
                onClick={openFieldPicker}
                className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/70 text-[10px] font-black text-amber-200 flex items-center gap-1 cursor-pointer"
              >
                <MapPin className="w-3 h-3" /> จิ้มบนสนาม
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
            {unitsOnField.map(({ zone, unit }) => {
              const isSelected = selectedZone === zone;
              return (
                <button
                  key={`edwidge-target-${zone}`}
                  type="button"
                  onClick={() => setSelectedZone(zone)}
                  className={`p-2 rounded-xl border text-xs font-bold transition-all text-left flex items-center gap-2 cursor-pointer ${
                    isSelected
                      ? 'border-amber-400 bg-amber-500/25 text-amber-300 ring-2 ring-amber-400'
                      : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="shrink-0">
                    <CardView card={unit.card} unit={unit} size="xs" selectionCardView />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block truncate text-white">{unit.card.name}</span>
                    <span className="text-[10px] text-amber-300/90 block">
                      {zone === 'VC' ? 'Vanguard' : zone.replace('RC_', '')} · G{unit.card.grade}
                      {(unit.card.shield || 0) > 0 ? ` · S+${unit.card.shield?.toLocaleString()}` : ''}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-1 border-t border-white/10">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 transition-colors cursor-pointer"
          >
            ไม่จ่าย (ข้ามสกิล)
          </button>
          <button
            type="button"
            onClick={() => onConfirm(selectedZone)}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
          >
            <Flame className="w-4 h-4 fill-current" />
            <span>เข้าโซล ➔ +2000 Power</span>
          </button>
        </div>
      </div>
    </div>
  );
};
