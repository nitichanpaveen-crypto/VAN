import React, { useEffect, useMemo, useState } from 'react';
import { Check, MapPin, Sparkles, X } from 'lucide-react';
import {
  Card,
  PendingFieldRcCall,
  PlayerField,
  UnitZone,
} from '../types/game';
import { CardView } from './CardView';

interface ValnoutHandCallModalProps {
  player: PlayerField;
  onConfirm: (handIndex?: number, targetRcZone?: UnitZone, cancel?: boolean) => void;
  onPickRcOnField?: (req: PendingFieldRcCall) => void;
}

const ALL_RC_ZONES: { zone: UnitZone; label: string }[] = [
  { zone: 'RC_FRONT_LEFT', label: 'หน้าซ้าย (FL)' },
  { zone: 'RC_FRONT_RIGHT', label: 'หน้าขวา (FR)' },
  { zone: 'RC_BACK_LEFT', label: 'หลังซ้าย (BL)' },
  { zone: 'RC_BACK_CENTER', label: 'หลังกลาง (BC)' },
  { zone: 'RC_BACK_RIGHT', label: 'หลังขวา (BR)' },
];

export const ValnoutHandCallModal: React.FC<ValnoutHandCallModalProps> = ({
  player,
  onConfirm,
  onPickRcOnField,
}) => {
  const vgGrade = player.vanguard?.card.grade ?? 0;

  const handEntries = useMemo(() => {
    return player.hand.map((card, handIndex) => {
      const isUnitCard =
        !card.cardType.includes('ORDER') &&
        card.cardType !== 'CREST' &&
        card.cardType !== 'G_UNIT';
      const gradeValid = card.grade <= vgGrade;
      return {
        card,
        handIndex,
        callable: isUnitCard && gradeValid,
        reason: !isUnitCard
          ? 'ไม่ใช่การ์ดยูนิท'
          : !gradeValid
            ? `เกรดเกิน VG (G${vgGrade})`
            : null,
      };
    });
  }, [player.hand, vgGrade]);

  const firstCallable = handEntries.find((e) => e.callable)?.handIndex ?? null;
  const defaultEmptyZone =
    ALL_RC_ZONES.find(
      (z) => !player.rearguards[z.zone as keyof typeof player.rearguards]
    )?.zone || 'RC_FRONT_LEFT';

  const [selectedHandIdx, setSelectedHandIdx] = useState<number | null>(firstCallable);
  const [selectedRcZone, setSelectedRcZone] = useState<UnitZone>(defaultEmptyZone);

  useEffect(() => {
    setSelectedHandIdx(firstCallable);
    setSelectedRcZone(defaultEmptyZone);
  }, [firstCallable, defaultEmptyZone]);

  const selectedCard: Card | null =
    selectedHandIdx !== null ? player.hand[selectedHandIdx] || null : null;

  const canConfirmCall =
    selectedHandIdx !== null &&
    Boolean(handEntries.find((e) => e.handIndex === selectedHandIdx && e.callable));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90">
      <div className="w-full max-w-2xl rounded-3xl border border-amber-400/60 bg-gradient-to-b from-slate-900 via-slate-950 to-black shadow-2xl p-4 sm:p-5 text-white max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black text-amber-300 leading-tight">
                ราชาภูตแห่งการระเบิดปะทุ วอลเนาท์ — เลือกคอลการ์ดจากมือ
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5 leading-snug">
                ไม่มีเรียร์การ์ดที่ [Stand] จึงจั่วการ์ดแล้ว 1 ใบ · เลือกคอลการ์ดจากมือไม่เกิน 1 ใบลงช่อง RC (เกรดไม่เกิน G{vgGrade})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onConfirm(undefined, undefined, true)}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white cursor-pointer shrink-0"
            title="ไม่คอล (จั่วอย่างเดียว)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step 1: Select Card from Hand */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-black text-cyan-300">
              1) เลือกการ์ดบนมือ ({player.hand.length} ใบ)
            </span>
            {selectedCard && (
              <span className="text-[11px] font-bold text-amber-300 truncate max-w-[220px]">
                เลือก: {selectedCard.name}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
            {handEntries.map(({ card, handIndex, callable, reason }) => {
              const isSelected = selectedHandIdx === handIndex;
              return (
                <button
                  key={`valnout-hand-${handIndex}-${card.id}`}
                  type="button"
                  aria-disabled={!callable}
                  onClick={() => {
                    if (callable) setSelectedHandIdx(handIndex);
                  }}
                  className={`p-2 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                    !callable
                      ? 'opacity-45 cursor-not-allowed bg-slate-900/60 border-white/5'
                      : isSelected
                        ? 'bg-amber-500/20 border-amber-400 ring-2 ring-amber-400/40 shadow-lg cursor-pointer'
                        : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/25 cursor-pointer'
                  }`}
                >
                  <div className="shrink-0">
                    <CardView card={card} size="xs" selectionCardView />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-black text-amber-300 tabular-nums">
                        G{card.grade}
                        {!card.cardType.includes('ORDER') && card.cardType !== 'CREST' && card.cardType !== 'MARKER' && card.power > 0
                          ? ` · ${card.power.toLocaleString()} Pow`
                          : ''}
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                    </div>
                    <span className="block text-xs font-black truncate my-0.5 rainbow-card-name">
                      {card.name}
                    </span>
                    <div className="flex items-center gap-1.5 text-[10px] font-bold tabular-nums">
                      {(card.shield || 0) > 0 && (
                        <span className="text-emerald-300">S+{card.shield.toLocaleString()}</span>
                      )}
                      {reason ? (
                        <span className="text-rose-300">{reason}</span>
                      ) : (
                        <span className="text-slate-400 truncate">{card.race}</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Select Target RC Zone (hidden when onPickRcOnField is active) */}
        {!onPickRcOnField && (
          <div className="mb-4 p-3 rounded-2xl bg-slate-900/75 border border-cyan-500/30">
            <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
              <span className="text-xs font-black text-emerald-300">
                2) เลือกช่องเรียร์การ์ด (RC) ปลายทาง
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {ALL_RC_ZONES.map((rc) => {
                const occupant = player.rearguards[rc.zone as keyof typeof player.rearguards];
                const isSelected = selectedRcZone === rc.zone;
                return (
                  <button
                    key={`valnout-rc-${rc.zone}`}
                    type="button"
                    onClick={() => setSelectedRcZone(rc.zone)}
                    className={`px-2 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-500/25 border-emerald-400 ring-2 ring-emerald-400/40 text-white'
                        : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-300'
                    }`}
                  >
                    <span className="block text-[10px] font-black text-emerald-300">{rc.label}</span>
                    <span className="block text-[10px] truncate mt-0.5 text-slate-200 font-semibold">
                      {occupant ? `ทับ: ${occupant.card.name}` : 'ว่าง'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => onConfirm(undefined, undefined, true)}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200 cursor-pointer"
          >
            ไม่คอล (จั่วอย่างเดียว)
          </button>
          <button
            type="button"
            disabled={!canConfirmCall}
            onClick={() => {
              if (!canConfirmCall || selectedHandIdx === null) return;
              if (onPickRcOnField && selectedCard) {
                const chosenIdx = selectedHandIdx;
                onPickRcOnField({
                  title: `วอลเนาท์: คอล "${selectedCard.name}" (1/1)`,
                  subtitle: 'แตะเลือกช่องเรียร์การ์ด (RC) บนสนามที่ต้องการคอลลงไป',
                  selectedCard,
                  onSelectZone: (zone) => {
                    onConfirm(chosenIdx, zone, false);
                  },
                  onCancel: () => {},
                });
                return;
              }
              onConfirm(selectedHandIdx, selectedRcZone, false);
            }}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed text-slate-950 font-black text-xs sm:text-sm shadow-lg cursor-pointer flex items-center justify-center gap-1.5"
          >
            {onPickRcOnField ? <MapPin className="w-4 h-4 stroke-[2.5]" /> : <Check className="w-4 h-4 stroke-[3]" />}
            <span>
              {onPickRcOnField
                ? 'เลือกช่อง RC บนสนาม'
                : `ยืนยันคอลลง ${ALL_RC_ZONES.find((z) => z.zone === selectedRcZone)?.label || selectedRcZone}`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
