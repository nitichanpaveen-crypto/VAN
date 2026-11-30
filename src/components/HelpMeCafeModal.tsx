import React, { useEffect, useState } from 'react';
import { Card, PendingFieldRcCall, UnitZone, PlayerField } from '../types/game';
import { CardView } from './CardView';
import { Sparkles, X, Check } from 'lucide-react';

interface HelpMeCafeModalProps {
  isOpen: boolean;
  mode: 'PLACE' | 'ACT';
  orderIndex?: number;
  dropCards: { card: Card; dropIndex: number }[];
  rearguards: PlayerField['rearguards'];
  vanguardGrade: number;
  onConfirmPlace: (dropIndex?: number) => void;
  onConfirmAct: (callDropIndex?: number, bottomDeckDropIndex?: number, targetRcZone?: UnitZone) => void;
  onCancel: () => void;
  onPickRcOnField?: (req: PendingFieldRcCall) => void;
}

export const HelpMeCafeModal: React.FC<HelpMeCafeModalProps> = ({
  isOpen,
  mode,
  orderIndex,
  dropCards,
  rearguards,
  vanguardGrade,
  onConfirmPlace,
  onConfirmAct,
  onCancel,
  onPickRcOnField,
}) => {
  // Mode PLACE: single choice to hand
  const [selectedPlaceIdx, setSelectedPlaceIdx] = useState<number | null>(
    dropCards.length > 0 ? dropCards[0].dropIndex : null
  );

  // Mode ACT: up to 2 choices (1 to call to open RC, 1 to bottom of deck)
  const [callIndex, setCallIndex] = useState<number | null>(null);
  const [bottomIndex, setBottomIndex] = useState<number | null>(null);

  const emptyRc = (['RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'] as UnitZone[]).find(
    (z) => !rearguards[z as keyof typeof rearguards]
  ) || 'RC_FRONT_LEFT';
  const [targetRc, setTargetRc] = useState<UnitZone>(emptyRc);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedPlaceIdx(dropCards.length > 0 ? dropCards[0].dropIndex : null);
    setCallIndex(null);
    setBottomIndex(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, mode, orderIndex]);

  if (!isOpen) return null;

  const rcOptions: { zone: UnitZone; label: string }[] = [
    { zone: 'RC_FRONT_LEFT', label: 'หน้าซ้าย (FL)' },
    { zone: 'RC_FRONT_RIGHT', label: 'หน้าขวา (FR)' },
    { zone: 'RC_BACK_LEFT', label: 'หลังซ้าย (BL)' },
    { zone: 'RC_BACK_CENTER', label: 'หลังกลาง (BC)' },
    { zone: 'RC_BACK_RIGHT', label: 'หลังขวา (BR)' },
  ];

  const handleCardClickAct = (dropIdx: number) => {
    if (callIndex === dropIdx) {
      setCallIndex(null);
    } else if (bottomIndex === dropIdx) {
      setBottomIndex(null);
    } else if (callIndex === null) {
      setCallIndex(dropIdx);
    } else if (bottomIndex === null) {
      setBottomIndex(dropIdx);
    } else {
      // Reassign call index
      setCallIndex(dropIdx);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-gradient-to-b from-slate-900 via-purple-950/50 to-slate-950 border-2 border-purple-500 rounded-3xl p-5 max-w-xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-purple-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-500/50 flex items-center justify-center text-purple-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-purple-300">
                มาช่วยฉันหน่อยสิ คาเฟ่จางงงงง~
              </h3>
              <p className="text-[11px] text-slate-300">
                {mode === 'PLACE'
                  ? 'AUTO: เมื่อเข้าสู่ออเดอร์โซน ➔ เลือก Normal Unit จากดรอปโซนไม่เกิน 1 ใบนำขึ้นมือ'
                  : 'ACT [Order Zone]: ส่งการ์ดนี้ลงดรอป ➔ เลือก Normal Unit เกรด ≤ VG 2 ใบ (คอล 1 ใบลง RC ว่าง และ 1 ใบไว้ใต้เด็ค)'}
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

        {/* Mode PLACE: Select 1 Normal Unit to hand */}
        {mode === 'PLACE' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-300">
                เลือก Normal Unit ไม่เกิน 1 ใบจากดรอปโซนเพื่อนำขึ้นมือ:
              </span>
              <span className="text-[11px] text-slate-400">({dropCards.length} ใบ)</span>
            </div>

            {dropCards.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs">
                ไม่มี Normal Unit ในดรอปโซน
              </div>
            ) : (
              <div className="flex gap-2 overflow-x-auto pb-2 pt-1 max-h-52">
                {dropCards.map(({ card, dropIndex }) => {
                  const isSelected = selectedPlaceIdx === dropIndex;
                  return (
                    <div
                      key={`place-drop-${card.id}-${dropIndex}`}
                      onClick={() => setSelectedPlaceIdx(isSelected ? null : dropIndex)}
                      className={`shrink-0 cursor-pointer p-1.5 rounded-xl border transition-all flex flex-col items-center ${
                        isSelected
                          ? 'border-purple-400 bg-purple-500/30 ring-2 ring-purple-400 scale-105 shadow-lg'
                          : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                      }`}
                    >
                      <CardView card={card} size="sm" selectionCardView />
                      <span className="text-[10px] font-semibold text-slate-200 mt-1 max-w-[85px] truncate text-center">
                        {card.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
              >
                ไม่เลือก (ข้าม)
              </button>
              <button
                type="button"
                onClick={() => onConfirmPlace(selectedPlaceIdx !== null ? selectedPlaceIdx : undefined)}
                className="flex-1 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg bg-gradient-to-r from-purple-600 to-pink-500 hover:brightness-110 text-white active:scale-95 cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>นำการ์ดที่เลือกขึ้นมือ</span>
              </button>
            </div>
          </div>
        ) : (
          /* Mode ACT: Select up to 2 Normal Units (1 to Call, 1 to Bottom of Deck) */
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-300">
                เลือก Normal Unit เกรด ≤ {vanguardGrade} จากดรอปโซน 2 ใบ:
              </span>
              <div className="flex items-center gap-2 text-[10px]">
                <span className="bg-emerald-900/60 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/40">
                  คอลลง RC: {callIndex !== null ? 'เลือกแล้ว' : 'ยังไม่เลือก'}
                </span>
                <span className="bg-blue-900/60 text-blue-300 px-1.5 py-0.5 rounded border border-blue-500/40">
                  ใต้เด็ค: {bottomIndex !== null ? 'เลือกแล้ว' : 'ยังไม่เลือก'}
                </span>
              </div>
            </div>

            {dropCards.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs">
                ไม่มี Normal Unit เกรด ≤ {vanguardGrade} ในดรอปโซน
              </div>
            ) : (
              <div className="flex gap-2 overflow-x-auto pb-2 pt-1 max-h-52">
                {dropCards.map(({ card, dropIndex }) => {
                  const isCall = callIndex === dropIndex;
                  const isBottom = bottomIndex === dropIndex;
                  return (
                    <div
                      key={`act-drop-${card.id}-${dropIndex}`}
                      onClick={() => handleCardClickAct(dropIndex)}
                      className={`relative shrink-0 cursor-pointer p-1.5 rounded-xl border transition-all flex flex-col items-center ${
                        isCall
                          ? 'border-emerald-400 bg-emerald-500/30 ring-2 ring-emerald-400 scale-105 shadow-lg'
                          : isBottom
                          ? 'border-blue-400 bg-blue-500/30 ring-2 ring-blue-400 scale-105 shadow-lg'
                          : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                      }`}
                    >
                      <CardView card={card} size="sm" selectionCardView />
                      <span className="text-[10px] font-semibold text-slate-200 mt-1 max-w-[85px] truncate text-center">
                        {card.name}
                      </span>
                      {isCall && (
                        <span className="mt-0.5 text-[8px] bg-emerald-500 text-slate-950 font-black px-1.5 py-0.5 rounded shadow">
                          คอลลง RC
                        </span>
                      )}
                      {isBottom && (
                        <span className="mt-0.5 text-[8px] bg-blue-500 text-white font-black px-1.5 py-0.5 rounded shadow">
                          ใต้กองการ์ด
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Choose open RC zone for call (hidden when using on-field selection) */}
            {callIndex !== null && !onPickRcOnField && (
              <div className="space-y-1.5 pt-2 border-t border-white/10">
                <span className="text-xs font-bold text-emerald-300 block">
                  เลือกช่อง Rear-guard Circle (RC) ที่ว่างอยู่เพื่อคอล:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {rcOptions.map((opt) => {
                    const existingUnit = rearguards[opt.zone as keyof typeof rearguards];
                    const isSelected = targetRc === opt.zone;
                    return (
                      <button
                        key={opt.zone}
                        type="button"
                        onClick={() => setTargetRc(opt.zone)}
                        className={`p-2 rounded-xl border text-left text-xs transition-all ${
                          isSelected
                            ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200 ring-2 ring-emerald-400 shadow-md'
                            : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold">{opt.label}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                        </div>
                        <span className="text-[9px] text-slate-400 block truncate mt-0.5">
                          {existingUnit ? `มี ${existingUnit.card.name} (จะถูกรีไทร์)` : 'ช่องว่าง'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={callIndex === null && bottomIndex === null}
                onClick={() => {
                  if (callIndex !== null && onPickRcOnField) {
                    const cIdx = callIndex;
                    const bIdx = bottomIndex ?? undefined;
                    const chosenCard = dropCards.find((d) => d.dropIndex === cIdx)?.card;
                    onPickRcOnField({
                      title: `เลือกช่อง RC บนสนามเพื่อคอล ${chosenCard?.name || 'การ์ด'}`,
                      subtitle: 'มาช่วยฉันหน่อยสิ คาเฟ่จางงงงง~',
                      selectedCard: chosenCard,
                      onSelectZone: (zone) => onConfirmAct(cIdx, bIdx, zone),
                      onCancel: () => {},
                    });
                    return;
                  }
                  onConfirmAct(callIndex ?? undefined, bottomIndex ?? undefined, targetRc);
                }}
                className={`flex-1 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg ${
                  callIndex !== null || bottomIndex !== null
                    ? 'bg-gradient-to-r from-purple-600 to-pink-500 hover:brightness-110 text-white active:scale-95 cursor-pointer'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>
                  {callIndex !== null && onPickRcOnField
                    ? 'เลือกช่อง RC บนสนาม'
                    : 'ยืนยัน คอลลง RC & ไว้ใต้เด็ค'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
