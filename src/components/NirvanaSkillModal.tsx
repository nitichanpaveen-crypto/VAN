import React, { useEffect, useMemo, useState } from 'react';
import { Card, PendingFieldRcCall, UnitZone, PlayerField } from '../types/game';
import { CardView } from './CardView';
import { Flame, Sparkles, X, Check, ArrowRight, ShieldAlert } from 'lucide-react';

interface NirvanaSkillModalProps {
  isOpen: boolean;
  hand: Card[];
  drop: Card[];
  rearguards: PlayerField['rearguards'];
  onClose: () => void;
  onConfirm: (discardHandIndex: number, dropIndex: number, targetZone: UnitZone) => void;
  onPickRcOnField?: (req: PendingFieldRcCall) => void;
}

export const NirvanaSkillModal: React.FC<NirvanaSkillModalProps> = ({
  isOpen,
  hand,
  drop,
  rearguards,
  onClose,
  onConfirm,
  onPickRcOnField,
}) => {
  // Grade 0 cards in Drop Zone
  const grade0DropCards = useMemo(
    () =>
      drop
        .map((card, originalIndex) => ({ card, originalIndex }))
        .filter((item) => item.card.grade === 0),
    [drop]
  );

  const [selectedHandIndex, setSelectedHandIndex] = useState<number | null>(
    hand.length > 0 ? 0 : null
  );
  const [selectedDropIndex, setSelectedDropIndex] = useState<number | null>(
    grade0DropCards.length > 0 ? grade0DropCards[0].originalIndex : null
  );
  const [selectedZone, setSelectedZone] = useState<UnitZone>('RC_BACK_CENTER');

  useEffect(() => {
    if (!isOpen) return;
    setSelectedHandIndex(hand.length > 0 ? 0 : null);
    setSelectedDropIndex(grade0DropCards.length > 0 ? grade0DropCards[0].originalIndex : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const rcOptions: { zone: UnitZone; label: string }[] = [
    { zone: 'RC_FRONT_LEFT', label: 'เรียร์หน้าซ้าย (FL)' },
    { zone: 'RC_FRONT_RIGHT', label: 'เรียร์หน้าขวา (FR)' },
    { zone: 'RC_BACK_LEFT', label: 'เรียร์หลังซ้าย (BL)' },
    { zone: 'RC_BACK_CENTER', label: 'เรียร์หลังกลาง (BC)' },
    { zone: 'RC_BACK_RIGHT', label: 'เรียร์หลังขวา (BR)' },
  ];

  const handleExecute = () => {
    if (selectedHandIndex === null || selectedDropIndex === null) return;
    if (onPickRcOnField) {
      const hIdx = selectedHandIndex;
      const dIdx = selectedDropIndex;
      const targetCard = drop[dIdx];
      onPickRcOnField({
        title: `เลือกช่อง RC บนสนามเพื่อคอล ${targetCard?.name || 'เกรด 0'}`,
        subtitle: 'เนอร์วานา [ACT][VC]',
        selectedCard: targetCard,
        onSelectZone: (zone) => {
          onConfirm(hIdx, dIdx, zone);
          onClose();
        },
        onCancel: () => {},
      });
      return;
    }
    onConfirm(selectedHandIndex, selectedDropIndex, selectedZone);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-gradient-to-b from-slate-900 via-rose-950/40 to-slate-950 border-2 border-red-500/60 rounded-3xl p-5 max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col gap-4 text-white">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-red-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-amber-300">
                สกิล [ACT][VC] 1/Turn · มังกรศักดิ์สิทธิ์วงแหวนสวรรค์ เนอร์วานา
              </h3>
              <p className="text-[11px] text-slate-300">
                [ทิ้งการ์ด 1 ใบจากมือ] ➔ ชุบชีวิตเลือกการ์ดเกรด 0 จาก Drop Zone 1 ใบ คอลลงช่อง RC
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Warning if no G0 in drop */}
        {grade0DropCards.length === 0 ? (
          <div className="p-4 rounded-2xl bg-rose-950/50 border border-rose-500/40 text-center flex flex-col items-center gap-2 my-4">
            <ShieldAlert className="w-8 h-8 text-rose-400" />
            <span className="text-sm font-bold text-rose-200">
              ไม่พบการ์ดเกรด 0 ใน Drop Zone
            </span>
            <span className="text-xs text-slate-400">
              ความสามารถนี้ต้องการการ์ดเกรด 0 (เช่น Trickstar หรือทริกเกอร์) ใน Drop Zone เพื่อชุบชีวิต
            </span>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white"
            >
              ยกเลิก
            </button>
          </div>
        ) : hand.length === 0 ? (
          <div className="p-4 rounded-2xl bg-rose-950/50 border border-rose-500/40 text-center flex flex-col items-center gap-2 my-4">
            <ShieldAlert className="w-8 h-8 text-rose-400" />
            <span className="text-sm font-bold text-rose-200">
              ไม่มีการ์ดบนมือเพื่อทิ้งเป็นค่าคอส
            </span>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white"
            >
              ยกเลิก
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* Step 1: Discard 1 card from hand */}
            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex flex-col gap-2">
              <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center text-[11px] font-black">1</span>
                เลือกการ์ด 1 ใบจากบนมือ เพื่อทิ้งเป็นค่าคอส [Cost: Discard 1]:
              </span>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {hand.map((c, idx) => {
                  const isSelected = selectedHandIndex === idx;
                  return (
                    <div
                      key={`hand-discard-${idx}`}
                      onClick={() => setSelectedHandIndex(idx)}
                      className={`shrink-0 min-w-[84px] cursor-pointer rounded-xl transition-all p-1 border flex flex-col items-center ${
                        isSelected
                          ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400/50 scale-105'
                          : 'border-white/10 bg-white/5 opacity-70 hover:opacity-100 hover:border-white/30'
                      }`}
                    >
                      <CardView card={c} size="sm" selectionCardView />
                      <div className="text-[10px] text-center font-bold truncate mt-1 text-slate-300">
                        {c.name}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Choose 1 Grade 0 from Drop Zone */}
            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex flex-col gap-2">
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center text-[11px] font-black">2</span>
                เลือกการ์ดเกรด 0 จากใน Drop Zone 1 ใบ เพื่อชุบชีวิตคอลลง RC:
              </span>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {grade0DropCards.map(({ card, originalIndex }) => {
                  const isSelected = selectedDropIndex === originalIndex;
                  return (
                    <div
                      key={`drop-revive-${originalIndex}`}
                      onClick={() => setSelectedDropIndex(originalIndex)}
                      className={`shrink-0 min-w-[84px] cursor-pointer rounded-xl transition-all p-1 border flex flex-col items-center ${
                        isSelected
                          ? 'border-emerald-400 bg-emerald-500/20 ring-2 ring-emerald-400/50 scale-105'
                          : 'border-white/10 bg-white/5 opacity-70 hover:opacity-100 hover:border-white/30'
                      }`}
                    >
                      <CardView card={card} size="sm" selectionCardView />
                      <div className="text-[10px] text-center font-bold truncate mt-1 text-emerald-300">
                        {card.name} (G0)
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Choose target Rear-guard Circle (hidden when using on-field selection) */}
            {!onPickRcOnField && (
              <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex flex-col gap-2">
                <span className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-indigo-500 text-white flex items-center justify-center text-[11px] font-black">3</span>
                  เลือกช่อง Rear-guard Circle (RC) ที่ต้องการวาง:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {rcOptions.map((opt) => {
                    const isSelected = selectedZone === opt.zone;
                    const currentUnit = rearguards[opt.zone as keyof typeof rearguards];
                    return (
                      <button
                        key={opt.zone}
                        type="button"
                        onClick={() => setSelectedZone(opt.zone)}
                        className={`p-2.5 rounded-xl border text-left transition-all text-xs flex flex-col justify-between ${
                          isSelected
                            ? 'border-indigo-400 bg-indigo-500/25 ring-2 ring-indigo-400/40 text-indigo-200 shadow-md'
                            : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-bold text-[11px]">{opt.label}</span>
                          {isSelected && <Check className="w-4 h-4 text-indigo-400 shrink-0" />}
                        </div>
                        <span className="text-[10px] text-slate-400 mt-1 truncate">
                          {currentUnit ? `มียูนิตเดิม: ${currentUnit.card.name} (จะถูกส่งลงดรอป)` : 'ช่องว่าง'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Action Buttons: Confirm & Cancel */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-colors"
              >
                กดยกเลิกสกิลได้ (ยกเลิก)
              </button>
              <button
                type="button"
                onClick={handleExecute}
                disabled={selectedHandIndex === null || selectedDropIndex === null}
                className="flex-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider shadow-xl flex items-center justify-center gap-2 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Sparkles className="w-4 h-4" />
                <span>{onPickRcOnField ? 'เลือกช่อง RC บนสนาม' : 'ยืนยันใช้สกิล ACT เนอร์วานา'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
