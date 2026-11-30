import React, { useState, useEffect } from 'react';
import { Card, PlayerField } from '../types/game';
import { CardView } from './CardView';
import { isCyberDragonName, isLuardName } from '../utils/gameLogic';
import { Sparkles, X, Layers, ArrowUpCircle } from 'lucide-react';

interface StrideModalProps {
  isOpen: boolean;
  player: PlayerField;
  opponentVanguardGrade: number;
  canStrideNow: boolean;
  onStride: (gZoneIndex: number, discardHandIndices: number[]) => void;
  onClose: () => void;
}

export const StrideModal: React.FC<StrideModalProps> = ({
  isOpen,
  player,
  opponentVanguardGrade,
  canStrideNow,
  onStride,
  onClose,
}) => {
  const gZone = player.gZone || [];
  const firstFaceDownIdx = gZone.findIndex((c) => !c.isFaceUp);

  const [selectedGIdx, setSelectedGIdx] = useState<number>(firstFaceDownIdx !== -1 ? firstFaceDownIdx : 0);
  const [selectedHandIndices, setSelectedHandIndices] = useState<number[]>([]);

  useEffect(() => {
    if (isOpen) {
      const fd = (player.gZone || []).findIndex((c) => !c.isFaceUp);
      setSelectedGIdx(fd !== -1 ? fd : 0);
      setSelectedHandIndices([]);
    }
  }, [isOpen, player.gZone]);

  if (!isOpen) return null;

  const selectedGUnit: Card | undefined = gZone[selectedGIdx];
  const isSelectedFaceDown = !!selectedGUnit && !selectedGUnit.isFaceUp;
  const isRampageStride =
    !!selectedGUnit &&
    (selectedGUnit.id.startsWith('gunit-chimeratech-rampage') || selectedGUnit.name.includes('คิเมราเทค แรมเพจ'));
  const isDragstriderStride =
    !!selectedGUnit &&
    (selectedGUnit.id.startsWith('gunit-dragstrider-luard') || selectedGUnit.name === 'แดรกสไตรเดอร์, ลูอาร์ด');

  const toggleHandCard = (idx: number) => {
    const card = player.hand[idx];
    if (!card) return;
    if (isRampageStride && !isCyberDragonName(card)) return;
    if (isDragstriderStride && (card.grade !== 3 || !isLuardName(card))) return;
    if (selectedHandIndices.includes(idx)) {
      setSelectedHandIndices(selectedHandIndices.filter((i) => i !== idx));
    } else if (isDragstriderStride) {
      setSelectedHandIndices([idx]);
    } else {
      setSelectedHandIndices([...selectedHandIndices, idx]);
    }
  };

  const selectedGradeSum = selectedHandIndices.reduce((sum, idx) => sum + (player.hand[idx]?.grade || 0), 0);
  const handCostSatisfied = player.freeStrideThisTurn
    ? true
    : selectedHandIndices.length > 0 &&
      (isDragstriderStride
        ? selectedHandIndices.length === 1 &&
          player.hand[selectedHandIndices[0]]?.grade === 3 &&
          isLuardName(player.hand[selectedHandIndices[0]])
        : selectedGradeSum >= 3 &&
          (!isRampageStride || selectedHandIndices.every((i) => isCyberDragonName(player.hand[i]))));

  const canConfirmStride = canStrideNow && isSelectedFaceDown && handCostSatisfied;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90">
      <div className="relative w-full max-w-3xl bg-gradient-to-b from-slate-900 via-cyan-950/35 to-slate-950 border-2 border-cyan-500/60 rounded-3xl p-5 text-white shadow-2xl flex flex-col gap-4 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-cyan-300">
              <ArrowUpCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-cyan-200">
                G ZONE & STRIDE GENERATION ({gZone.filter((c) => c.isFaceUp).length} หงาย / {gZone.length} ใบ)
              </h3>
              <p className="text-[11px] text-slate-300">
                {canStrideNow
                  ? player.freeStrideThisTurn
                    ? '⚡ สถานะ STRIDE ฟรีทำงานอยู่! เลือก G-Unit ที่คว่ำอยู่เพื่อ Stride โดยไม่ต้องทิ้งมือ'
                    : 'เลือก G-Unit (คว่ำ) 1 ใบ และทิ้งการ์ดบนมือให้เกรดรวม 3 ขึ้นไปเพื่อ [STRIDE]'
                  : opponentVanguardGrade < 3
                    ? `ยังไม่สามารถ Stride ได้ — แวนการ์ดคู่แข่งต้องเป็นเกรด 3 ขึ้นไปก่อน (ปัจจุบัน G${opponentVanguardGrade})`
                    : `ดูข้อมูล G-Zone (แวนการ์ดคู่แข่ง G${opponentVanguardGrade} · Stride ได้ใน Ride Phase เมื่อ VG ของคุณเป็น G3+)`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* G-Zone Cards */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-cyan-300">
            <span className="flex items-center gap-1.5">
              <Layers className="w-4 h-4" /> การ์ดใน G-Zone ({gZone.length} ใบ)
            </span>
            <span className="text-[10px] text-slate-400">แตะเพื่อเลือก / ดูรายละเอียดความสามารถ</span>
          </div>

          {gZone.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 border border-slate-800 rounded-2xl">
              ไม่มีการ์ดใน G-Zone
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {gZone.map((card, idx) => {
                const isSelected = selectedGIdx === idx;
                return (
                  <div
                    key={`gzone-${card.id}-${idx}`}
                    onClick={() => {
                      setSelectedGIdx(idx);
                      setSelectedHandIndices([]);
                    }}
                    className={`cursor-pointer p-2 rounded-2xl border transition-all flex gap-2.5 items-center ${
                      isSelected
                        ? 'border-cyan-400 bg-cyan-500/20 ring-2 ring-cyan-400 shadow-lg'
                        : 'border-slate-800 bg-slate-900/85 hover:border-slate-600'
                    }`}
                  >
                    <div className="shrink-0 relative">
                      <CardView card={card} size="sm" selectionCardView />
                      <span
                        className={`absolute top-1 left-1 text-[8px] font-black px-1.5 py-0.5 rounded shadow ${
                          card.isFaceUp ? 'bg-amber-400 text-slate-950' : 'bg-slate-950/90 text-cyan-300 border border-cyan-500/50'
                        }`}
                      >
                        {card.isFaceUp ? 'หงาย (GB)' : 'คว่ำ'}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-black rainbow-card-name block leading-tight line-clamp-2">
                        {card.name}
                      </span>
                      <span className="text-[10px] text-amber-300 font-bold block mt-0.5">
                        G{card.grade} · {card.power.toLocaleString()}+
                      </span>
                      <span className="text-[9px] text-slate-400 block truncate">{card.race}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected G-Unit Skill Text */}
        {selectedGUnit && (
          <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-3 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black rainbow-card-name">{selectedGUnit.name}</span>
              <span className="text-[10px] font-bold text-cyan-300">
                {selectedGUnit.isFaceUp ? 'สถานะ: หงายหน้าแล้ว' : 'สถานะ: คว่ำหน้า (พร้อม Stride)'}
              </span>
            </div>
            <p className="text-[11px] text-slate-300 whitespace-pre-line leading-relaxed">
              {selectedGUnit.skillText}
            </p>
          </div>
        )}

        {/* Hand Discard Selection (only when Stride is currently playable and not free) */}
        {canStrideNow && isSelectedFaceDown && !player.freeStrideThisTurn && (
          <div className="space-y-2 border-t border-cyan-500/20 pt-3">
            <div className="flex items-center justify-between flex-wrap gap-1">
              <span className="text-xs font-bold text-amber-300">
                {isDragstriderStride
                  ? 'เลือกทิ้งการ์ดเกรด 3 ที่มี "ลูอาร์ด" ในชื่อ 1 ใบ:'
                  : isRampageStride
                    ? 'เลือกทิ้งการ์ดที่มี "ไซเบอร์ ดราก้อน" ในชื่อให้เกรดรวม ≥ 3:'
                    : 'เลือกทิ้งการ์ดบนมือ 1 ใบขึ้นไปให้เกรดรวม ≥ 3:'}
              </span>
              <span
                className={`text-xs font-black px-2 py-0.5 rounded-full ${
                  handCostSatisfied
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                }`}
              >
                เกรดรวมที่เลือก: {selectedGradeSum} / 3+
              </span>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
              {player.hand.map((card, idx) => {
                const eligible =
                  (!isRampageStride || isCyberDragonName(card)) &&
                  (!isDragstriderStride || (card.grade === 3 && isLuardName(card)));
                const isSelected = selectedHandIndices.includes(idx);
                return (
                  <div
                    key={`stride-hand-${card.id}-${idx}`}
                    onClick={() => eligible && toggleHandCard(idx)}
                    className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center ${
                      !eligible
                        ? 'opacity-35 grayscale border-slate-800 bg-slate-950 cursor-not-allowed'
                        : isSelected
                          ? 'border-amber-400 bg-amber-500/25 ring-2 ring-amber-400 scale-105 shadow-lg cursor-pointer'
                          : 'border-slate-800 bg-slate-900/80 hover:border-slate-600 cursor-pointer'
                    }`}
                  >
                    <CardView card={card} size="sm" selectionCardView />
                    <span className="text-[10px] font-bold text-amber-300 mt-1">G{card.grade}</span>
                    <span className="text-[9px] font-bold rainbow-card-name max-w-[82px] truncate">{card.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer Buttons */}
        <div className="flex gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
          >
            ปิดหน้าต่าง
          </button>
          {canStrideNow && (
            <button
              type="button"
              disabled={!canConfirmStride}
              onClick={() => onStride(selectedGIdx, player.freeStrideThisTurn ? [] : selectedHandIndices)}
              className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg transition-all ${
                canConfirmStride
                  ? 'bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-600 hover:brightness-110 text-white active:scale-95 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>✦ ยืนยัน STRIDE!</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
