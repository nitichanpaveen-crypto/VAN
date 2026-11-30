import React, { useEffect, useState } from 'react';
import { Card, FieldUnit, ResolvedCostSelection, UnitZone } from '../types/game';
import { CardView } from './CardView';
import { TwoStepProgressBar, useTwoStepCost } from './TwoStepCostShell';
import { Zap, X, Check, Coins, ArrowRight } from 'lucide-react';

interface MaxSpeedOrderModalProps {
  isOpen: boolean;
  orderIndex: number;
  soulCards: { card: Card; soulIndex: number }[];
  orderCount: number;
  opponentRearguards: { zone: UnitZone; unit: FieldUnit }[];
  onConfirm: (soulIndex: number, targetOpponentRcZone?: UnitZone, paidCost?: ResolvedCostSelection) => void;
  onCancel: () => void;
}

export const MaxSpeedOrderModal: React.FC<MaxSpeedOrderModalProps> = ({
  isOpen,
  orderIndex: _orderIndex,
  soulCards,
  orderCount,
  opponentRearguards,
  onConfirm,
  onCancel,
}) => {
  const [selectedSoulIdx, setSelectedSoulIdx] = useState<number>(
    soulCards.length > 0 ? soulCards[soulCards.length - 1].soulIndex : 0
  );
  const [selectedOppZone, setSelectedOppZone] = useState<UnitZone | null>(
    opponentRearguards.length > 0 ? opponentRearguards[0].zone : null
  );

  const hasCost = soulCards.length > 0;
  const { step, goToSkill, backToCost } = useTwoStepCost(isOpen, hasCost);

  useEffect(() => {
    if (isOpen) {
      setSelectedSoulIdx(soulCards.length > 0 ? soulCards[soulCards.length - 1].soulIndex : 0);
      setSelectedOppZone(opponentRearguards.length > 0 ? opponentRearguards[0].zone : null);
    }
  }, [isOpen, soulCards, opponentRearguards]);

  if (!isOpen) return null;

  const canBind = orderCount >= 5 && opponentRearguards.length > 0;

  const handleExecute = () => {
    onConfirm(selectedSoulIdx, canBind && selectedOppZone ? selectedOppZone : undefined, {
      sbIndices: [selectedSoulIdx],
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-gradient-to-b from-slate-900 via-fuchsia-950/50 to-slate-950 border-2 border-fuchsia-500 rounded-3xl p-5 max-w-xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-fuchsia-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-fuchsia-500/20 border border-fuchsia-500/50 flex items-center justify-center text-fuchsia-400">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-fuchsia-300">
                ก้าวข้ามขีดจํากัดความเร็วสูงสุด
              </h3>
              <p className="text-[11px] text-slate-300">
                ACT [Order Zone] 1/Turn: COST[SB(1)] ➔ จั่ว 1 ใบ &amp; (ออเดอร์ ≥ 5: Bind เรียร์การ์ดคู่แข่ง 1 ใบ หรือ จั่วเพิ่ม 1 ใบ &amp; แวนการ์ด +5000!)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Preview */}
        <div className="p-3 bg-black/50 border border-fuchsia-500/30 rounded-2xl flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">ออเดอร์โซนของคุณ:</span>
            <span className="font-mono font-bold text-fuchsia-300">{orderCount} ใบ</span>
          </div>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
              orderCount >= 5
                ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/40'
                : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
            }`}
          >
            {orderCount >= 5 ? 'ออเดอร์ ≥ 5 (ปลดล็อค Bind เรียร์การ์ด)' : 'ออเดอร์ < 5 (จั่ว 1 ใบ)'}
          </span>
        </div>

        <TwoStepProgressBar
          step={step}
          hasCost={hasCost}
          costSummary="SB(1)"
          onBackToCost={backToCost}
        />

        {step === 'COST' ? (
          <>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  เลือกการ์ด 1 ใบจากในโซล เพื่อจ่าย COST [SB(1)]:
                </span>
                <span className="text-[11px] text-slate-400">({soulCards.length} ใบในโซล)</span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2 pt-1 max-h-52">
                {soulCards.map(({ card, soulIndex }) => {
                  const isSelected = selectedSoulIdx === soulIndex;
                  return (
                    <div
                      key={`max-speed-soul-${card.id}-${soulIndex}`}
                      onClick={() => setSelectedSoulIdx(soulIndex)}
                      className={`shrink-0 cursor-pointer p-1.5 rounded-xl border transition-all flex flex-col items-center ${
                        isSelected
                          ? 'border-fuchsia-400 bg-fuchsia-500/25 ring-2 ring-fuchsia-400 scale-105 shadow-lg'
                          : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                      }`}
                    >
                      <CardView card={card} size="sm" selectionCardView />
                      <span className="text-[9px] font-semibold text-slate-300 mt-1 max-w-[70px] truncate text-center">
                        #{soulIndex + 1} {card.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={soulCards.length === 0}
                onClick={goToSkill}
                className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg ${
                  soulCards.length > 0
                    ? 'bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-400 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Coins className="w-4 h-4" />
                <span>ยืนยันจ่าย [SB(1)] ➔ ไปขั้นใช้สกิล</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          <>
            {orderCount >= 5 ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                    เลือกเรียร์การ์ดคู่แข่ง 1 ใบเพื่อทำการ Bind (ไบนด์):
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {opponentRearguards.length === 0
                      ? '(คู่แข่งไม่มีเรียร์การ์ด ➔ ได้รับผลสำรอง)'
                      : `(${opponentRearguards.length} ตัว)`}
                  </span>
                </div>

                {opponentRearguards.length === 0 ? (
                  <div className="p-3 bg-black/40 border border-amber-500/30 rounded-xl text-xs text-amber-300">
                    ★ เนื่องจากคู่แข่งไม่มีเรียร์การ์ดที่สามารถเลือกได้: คุณจะได้รับผลสำรอง ➔ จั่วการ์ดเพิ่ม 1 ใบ และแวนการ์ดของคุณ [Power]+5000 จนจบเทิร์น!
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {opponentRearguards.map(({ zone, unit }) => {
                      const isSelected = selectedOppZone === zone;
                      return (
                        <button
                          key={`opp-bind-${zone}`}
                          type="button"
                          onClick={() => setSelectedOppZone(isSelected ? null : zone)}
                          className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                            isSelected
                              ? 'border-rose-400 bg-rose-500/25 ring-2 ring-rose-400 text-white shadow-lg'
                              : 'border-slate-800 bg-slate-900/80 hover:border-slate-700 text-slate-300'
                          }`}
                        >
                          <div className="shrink-0">
                            <CardView card={unit.card} size="xs" selectionCardView />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-[9px] font-mono text-rose-400 font-bold block uppercase">
                              {zone.replace('RC_', '')}
                            </span>
                            <span className="text-xs font-bold block truncate text-slate-200">
                              {unit.card.name}
                            </span>
                            <span className="text-[9px] text-slate-400 block">G{unit.card.grade}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-fuchsia-950/30 border border-fuchsia-500/25 text-xs text-fuchsia-200 leading-relaxed">
                พร้อมเปิดใช้ความสามารถ ➔ <span className="font-bold text-emerald-300">จั่วการ์ด 1 ใบ</span>
              </div>
            )}

            <div className="flex gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleExecute}
                className="flex-1 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg bg-gradient-to-r from-fuchsia-600 via-rose-600 to-amber-500 hover:brightness-110 text-white active:scale-95 cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>สั่งใช้งานความสามารถ</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
