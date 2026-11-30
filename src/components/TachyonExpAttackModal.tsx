import React, { useEffect, useRef, useState } from 'react';
import { Card, FieldUnit, PendingFieldRcCall, UnitZone } from '../types/game';
import { Swords, X, Check, Flame, Sparkles, MapPin } from 'lucide-react';
import { CardView } from './CardView';

interface TachyonExpAttackModalProps {
  isOpen: boolean;
  soulCard: Card;
  soulIndex: number;
  orderCount: number;
  maxCritTargets: number; // 0 if < 5, 1 if == 5, 2 if >= 6
  rearguardCandidates: { zone: UnitZone; unit: FieldUnit }[];
  onPickRcOnField?: (req: PendingFieldRcCall) => void;
  onConfirm: (soulIndex: number, targetUnitZones: UnitZone[]) => void;
  onCancel: () => void;
}

export const TachyonExpAttackModal: React.FC<TachyonExpAttackModalProps> = ({
  isOpen,
  soulCard,
  soulIndex,
  orderCount,
  maxCritTargets,
  rearguardCandidates,
  onPickRcOnField,
  onConfirm,
  onCancel,
}) => {
  const [selectedZones, setSelectedZones] = useState<UnitZone[]>([]);
  const autoOpenedRef = useRef<boolean>(false);

  const openSequentialCritPick = (alreadyPicked: UnitZone[]) => {
    if (!onPickRcOnField) return;
    const cap = Math.min(maxCritTargets, rearguardCandidates.length);
    if (alreadyPicked.length >= cap) return;
    onPickRcOnField({
      title: `แอคเนส ทาคิออน — เลือกยูนิตบนสนามรับ [Critical]+1 (${alreadyPicked.length}/${cap})`,
      subtitle: 'แตะเลือกช่องเรียร์การ์ด (RC) บนสนามจริงเพื่อรับ [Critical]+1 จนจบเทิร์น',
      selectedCard: soulCard,
      requireOccupied: true,
      allowedZones: rearguardCandidates.map((r) => r.zone),
      excludedZones: alreadyPicked,
      highlightVariant: 'BUFF',
      onSelectZone: (zone) => {
        const next = alreadyPicked.includes(zone) ? alreadyPicked : [...alreadyPicked, zone];
        setSelectedZones(next);
        if (next.length < cap) {
          openSequentialCritPick(next);
        }
      },
      onCancel: () => {},
    });
  };

  useEffect(() => {
    if (!isOpen) {
      setSelectedZones([]);
      autoOpenedRef.current = false;
      return;
    }
    setSelectedZones([]);
    autoOpenedRef.current = false;
  }, [isOpen]);

  useEffect(() => {
    if (
      !isOpen ||
      !onPickRcOnField ||
      maxCritTargets <= 0 ||
      rearguardCandidates.length === 0 ||
      selectedZones.length > 0 ||
      autoOpenedRef.current
    ) {
      return;
    }
    autoOpenedRef.current = true;
    openSequentialCritPick([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, onPickRcOnField, maxCritTargets, rearguardCandidates.length]);

  if (!isOpen) return null;

  const handleToggleZone = (zone: UnitZone) => {
    if (selectedZones.includes(zone)) {
      setSelectedZones(selectedZones.filter((z) => z !== zone));
    } else {
      if (selectedZones.length < maxCritTargets) {
        setSelectedZones([...selectedZones, zone]);
      }
    }
  };

  const hasDriveBonus = orderCount >= 4;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div className="relative w-full max-w-xl bg-gradient-to-b from-slate-900 via-rose-950/40 to-slate-950 border border-pink-500/50 rounded-2xl shadow-2xl p-6 text-white max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-pink-500/30 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-pink-600/30 border border-pink-500/50 rounded-xl text-pink-300">
              <Swords className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-pink-300 via-rose-400 to-amber-300">
                AUTO[VC] · [∑ Experiment] แอคเนส ทาคิออน
              </h2>
              <p className="text-xs text-pink-200/80 mt-0.5">
                COST: ไบนด์ "สาวม้าเร็วเหนือแสง แอคเนส ทาคิออน" จากในโซล ➔ ไดรฟ์+1 / คริติคอล+1 และไรด์ทับกลับในสภาพ Rest!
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

        {/* Cost & Effects Preview */}
        <div className="space-y-2 mb-4">
          <div className="p-2.5 bg-slate-950/70 border border-pink-500/30 rounded-xl flex items-center justify-between gap-2.5 text-xs sm:text-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="shrink-0">
                <CardView card={soulCard} size="xs" selectionCardView />
              </div>
              <div className="min-w-0">
                <span className="font-bold text-pink-300 text-[11px] block">การ์ดในโซลที่จะไบนด์:</span>
                <span className="text-white font-bold truncate block">{soulCard.name}</span>
                <span className="text-[10px] text-slate-300 font-mono">
                  G{soulCard.grade}
                  {!soulCard.cardType.includes('ORDER') && soulCard.cardType !== 'CREST' && soulCard.cardType !== 'MARKER' && soulCard.power > 0
                    ? ` · Pwr ${soulCard.power.toLocaleString()}`
                    : ''}
                </span>
              </div>
            </div>
            <span className="text-[10px] shrink-0 bg-purple-900/60 text-purple-200 px-2 py-0.5 rounded border border-purple-500/40">
              จะถูกไรด์กลับสภาพ Rest
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className={`p-2.5 rounded-xl border flex items-center gap-2 ${hasDriveBonus ? 'bg-amber-950/30 border-amber-500/40 text-amber-200' : 'bg-slate-950/40 border-slate-800 text-slate-500'}`}>
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>ออเดอร์โซน ≥ 4: <strong>ไดร์ฟ +1</strong> ({orderCount} ใบ)</span>
            </div>

            <div className={`p-2.5 rounded-xl border flex items-center gap-2 ${maxCritTargets > 0 ? 'bg-rose-950/30 border-rose-500/40 text-rose-200' : 'bg-slate-950/40 border-slate-800 text-slate-500'}`}>
              <Flame className="w-4 h-4 shrink-0" />
              <span>ออเดอร์โซน ≥ 5/6: <strong>คริติคอล +1</strong> ({maxCritTargets} ยูนิต)</span>
            </div>
          </div>
        </div>

        {/* Rearguard Selection for Critical +1 */}
        {maxCritTargets > 0 && (
          <div className="flex-1 overflow-y-auto space-y-2 pr-1 mb-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                เลือกยูนิต &lt;สาวม้า&gt; {selectedZones.length}/{maxCritTargets} ใบ เพื่อรับ [Critical]+1
              </span>
              <div className="flex items-center gap-2">
                {onPickRcOnField && rearguardCandidates.length > 0 && selectedZones.length < maxCritTargets && (
                  <button
                    type="button"
                    onClick={() => openSequentialCritPick(selectedZones)}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/70 text-[10px] font-black text-amber-200 flex items-center gap-1 cursor-pointer"
                  >
                    <MapPin className="w-3 h-3" /> จิ้มบนสนาม
                  </button>
                )}
                <span className="text-xs text-slate-400">
                  (ส่งผลจนจบเทิร์น)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 p-3 bg-slate-950/50 rounded-xl border border-slate-800">
              {rearguardCandidates.map(({ zone, unit }) => {
                const isSelected = selectedZones.includes(zone);

                return (
                  <div
                    key={`rg-${zone}`}
                    onClick={() => handleToggleZone(zone)}
                    className={`p-2 rounded-xl border flex flex-col items-center cursor-pointer transition select-none ${
                      isSelected
                        ? 'border-pink-500 bg-pink-500/20 ring-2 ring-pink-400'
                        : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-[10px] font-bold text-slate-400 mb-1">{zone.replace('RC_', '')}</div>
                    <div className="shrink-0 mb-1">
                      <CardView card={unit.card} size="sm" selectionCardView />
                    </div>
                    <div className="text-[10px] text-center font-bold truncate w-full text-slate-200">
                      {unit.card.name}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-4 pt-3 border-t border-pink-500/30 flex items-center justify-between gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs sm:text-sm font-semibold transition"
          >
            ไม่ใช้งานสกิล
          </button>

          <button
            onClick={() => onConfirm(soulIndex, selectedZones)}
            className="px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg bg-gradient-to-r from-pink-600 via-rose-600 to-amber-500 text-white shadow-pink-600/40 hover:scale-105 active:scale-95 transition-all"
          >
            <Check className="w-4 h-4" />
            จ่ายคอสท์ &amp; ใช้งานความสามารถ
          </button>
        </div>
      </div>
    </div>
  );
};
