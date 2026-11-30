import React from 'react';
import { Card } from '../types/game';
import { X, BookOpen, Sparkles, Zap } from 'lucide-react';
import { CardView } from './CardView';
import { isRuinedPinnacleG2, isRuinedPinnacleG3, isValstraxName } from '../utils/gameLogic';

interface OrderZoneModalProps {
  orders: Card[];
  damageCount?: number;
  vanguardCard?: Card | null;
  onClose: () => void;
  onSelectCard?: (card: Card) => void;
  onTachyonMedicineAct?: () => void;
  onTachyonSugarAct?: () => void;
  onMaxSpeedOrderAct?: () => void;
  onArimaKinenAct?: () => void;
  onHelpMeCafeAct?: () => void;
  onRuinedPinnacleG3Act?: () => void;
  onRuinedPinnacleG2Act?: () => void;
  canTachyonMedicineAct?: boolean;
  canTachyonSugarAct?: boolean;
  canMaxSpeedOrderAct?: boolean;
  canArimaKinenAct?: boolean;
  canHelpMeCafeAct?: boolean;
  canRuinedPinnacleG3Act?: boolean;
  canRuinedPinnacleG2Act?: boolean;
}

export const OrderZoneModal: React.FC<OrderZoneModalProps> = ({
  orders,
  damageCount = 0,
  vanguardCard = null,
  onClose,
  onSelectCard,
  onTachyonMedicineAct,
  onTachyonSugarAct,
  onMaxSpeedOrderAct,
  onArimaKinenAct,
  onHelpMeCafeAct,
  onRuinedPinnacleG3Act,
  onRuinedPinnacleG2Act,
  canTachyonMedicineAct = false,
  canTachyonSugarAct = false,
  canMaxSpeedOrderAct = false,
  canArimaKinenAct = false,
  canHelpMeCafeAct = false,
  canRuinedPinnacleG3Act = false,
  canRuinedPinnacleG2Act = false,
}) => {
  const displayOrders = orders.filter((c) => c.cardType !== 'CREST' && c.id !== 'crest-uma');
  const isPinnacleG2DiscountLive = damageCount === 5 && Boolean(vanguardCard && isValstraxName(vanguardCard));
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div className="relative w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-700 p-5 text-slate-100 flex flex-col gap-4 max-h-[85vh] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Order Zone ({displayOrders.length} ใบ)
              </h2>
              <span className="text-[10px] text-slate-400 block">
                แตะที่การ์ดเพื่อดูรายละเอียดและเลื่อนลงมากดความสามารถ หรือกดปุ่มด่วนด้านล่าง
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {displayOrders.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-sm">
            ไม่มีการ์ดใน Order Zone
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto p-1 max-h-[55vh]">
            {displayOrders.map((card, idx) => {
              const isMedicine = card.id.startsWith('order-tachyon-medicine') || card.name.includes('ยาปริศนา');
              const isSugar = card.id.startsWith('order-tachyon-sugar') || card.name.includes('นํ้าตาลจะช่วยเพิ่มความเร็ว');
              const isMaxSpeed = card.id.startsWith('order-max-speed-limit') || card.name.includes('ก้าวข้ามขีดจํากัดความเร็วสูงสุด');
              const isArima = card.id.startsWith('order-arima-kinen') || card.name.includes('Arima Kinen');
              const isHelpMeCafe = card.id.startsWith('order-help-me-cafe') || card.name.includes('มาช่วยฉันหน่อยสิ คาเฟ่');
              const isPinnacleG3 = isRuinedPinnacleG3(card);
              const isPinnacleG2 = isRuinedPinnacleG2(card);

              return (
                <div 
                  key={`${card.id}-${idx}`}
                  onClick={() => onSelectCard && onSelectCard(card)}
                  className="flex flex-col items-center bg-slate-950/60 border border-indigo-900/40 p-2.5 rounded-xl transition-all hover:border-indigo-500 cursor-pointer group"
                >
                  <CardView card={card} size="sm" selectionCardView />
                  <span className="text-[11px] font-bold rainbow-card-name mt-2 text-center line-clamp-1 w-full">
                    {card.name}
                  </span>
                  <span className="text-[9px] text-indigo-400 font-mono flex items-center gap-1 mt-0.5">
                    <Sparkles className="w-2.5 h-2.5" /> {card.race || card.cardType}
                  </span>

                  {/* Quick Action Button for Tachyon Medicine */}
                  {isMedicine && onTachyonMedicineAct && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (canTachyonMedicineAct) {
                          onTachyonMedicineAct();
                          onClose();
                        }
                      }}
                      disabled={!canTachyonMedicineAct}
                      className={`mt-2 w-full py-1.5 px-2 rounded-lg font-bold text-[10px] flex items-center justify-center gap-1 transition-all ${
                        canTachyonMedicineAct
                          ? 'bg-gradient-to-r from-teal-400 to-cyan-500 text-slate-950 hover:brightness-110 active:scale-95 shadow'
                          : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed opacity-75'
                      }`}
                    >
                      <Zap className="w-3 h-3 fill-current" />
                      <span>[ACT] ใช้ยาปริศนา</span>
                    </button>
                  )}

                  {/* Quick Action Button for Tachyon Sugar */}
                  {isSugar && onTachyonSugarAct && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (canTachyonSugarAct) {
                          onTachyonSugarAct();
                          onClose();
                        }
                      }}
                      disabled={!canTachyonSugarAct}
                      className={`mt-2 w-full py-1.5 px-2 rounded-lg font-bold text-[10px] flex items-center justify-center gap-1 transition-all ${
                        canTachyonSugarAct
                          ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 hover:brightness-110 active:scale-95 shadow'
                          : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed opacity-75'
                      }`}
                    >
                      <Zap className="w-3 h-3 fill-current" />
                      <span>[ACT] ใช้น้ำตาล</span>
                    </button>
                  )}

                  {/* Quick Action Button for Max Speed Order */}
                  {isMaxSpeed && onMaxSpeedOrderAct && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (canMaxSpeedOrderAct) {
                          onMaxSpeedOrderAct();
                          onClose();
                        }
                      }}
                      disabled={!canMaxSpeedOrderAct}
                      className={`mt-2 w-full py-1.5 px-2 rounded-lg font-bold text-[10px] flex items-center justify-center gap-1 transition-all ${
                        canMaxSpeedOrderAct
                          ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:brightness-110 active:scale-95 shadow'
                          : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed opacity-75'
                      }`}
                    >
                      <Zap className="w-3 h-3 fill-current" />
                      <span>[ACT] ก้าวข้ามขีดจำกัด</span>
                    </button>
                  )}

                  {/* Quick Action Button for Arima Kinen */}
                  {isArima && onArimaKinenAct && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (canArimaKinenAct) {
                          onArimaKinenAct();
                          onClose();
                        }
                      }}
                      disabled={!canArimaKinenAct}
                      className={`mt-2 w-full py-1.5 px-2 rounded-lg font-bold text-[10px] flex items-center justify-center gap-1 transition-all ${
                        canArimaKinenAct
                          ? 'bg-gradient-to-r from-emerald-400 to-green-500 text-slate-950 hover:brightness-110 active:scale-95 shadow'
                          : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed opacity-75'
                      }`}
                    >
                      <Zap className="w-3 h-3 fill-current" />
                      <span>[ACT] Arima Kinen</span>
                    </button>
                  )}

                  {/* Quick Action Button for Help Me Cafe */}
                  {isHelpMeCafe && onHelpMeCafeAct && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (canHelpMeCafeAct) {
                          onHelpMeCafeAct();
                          onClose();
                        }
                      }}
                      disabled={!canHelpMeCafeAct}
                      className={`mt-2 w-full py-1.5 px-2 rounded-lg font-bold text-[10px] flex items-center justify-center gap-1 transition-all ${
                        canHelpMeCafeAct
                          ? 'bg-gradient-to-r from-violet-400 to-purple-500 text-white hover:brightness-110 active:scale-95 shadow'
                          : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed opacity-75'
                      }`}
                    >
                      <Zap className="w-3 h-3 fill-current" />
                      <span>[ACT] คาเฟ่จังช่วยหน่อย</span>
                    </button>
                  )}

                  {/* Quick Action Button for Ruined Pinnacle G3 */}
                  {isPinnacleG3 && onRuinedPinnacleG3Act && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (canRuinedPinnacleG3Act) {
                          onRuinedPinnacleG3Act();
                          onClose();
                        }
                      }}
                      disabled={!canRuinedPinnacleG3Act}
                      className={`mt-2 w-full py-1.5 px-2 rounded-lg font-bold text-[10px] flex items-center justify-center gap-1 transition-all ${
                        canRuinedPinnacleG3Act
                          ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 hover:brightness-110 active:scale-95 shadow'
                          : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed opacity-75'
                      }`}
                    >
                      <Zap className="w-3 h-3 fill-current" />
                      <span>[ACT] SB(2) ชุบ G≤1</span>
                    </button>
                  )}

                  {/* Ruined Pinnacle G2 Automatic Passive Status & ACT Button */}
                  {isPinnacleG2 && (
                    <div
                      className={`mt-2 w-full rounded-lg px-2 py-1 text-[9px] font-bold text-center border ${
                        isPinnacleG2DiscountLive
                          ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                          : 'bg-slate-900/90 border-slate-700 text-slate-400'
                      }`}
                    >
                      {isPinnacleG2DiscountLive
                        ? '✓ AUTO ทำงานอยู่: ลด CB(1) ของ VG อัตโนมัติ (5 Damage)'
                        : `AUTO: ลด CB(1) VG อัตโนมัติเมื่อดาเมจครบ 5 ใบ (${damageCount}/6)`}
                    </div>
                  )}
                  {isPinnacleG2 && onRuinedPinnacleG2Act && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (canRuinedPinnacleG2Act) {
                          onRuinedPinnacleG2Act();
                          onClose();
                        }
                      }}
                      disabled={!canRuinedPinnacleG2Act}
                      className={`mt-1.5 w-full py-1.5 px-2 rounded-lg font-bold text-[10px] flex items-center justify-center gap-1 transition-all ${
                        canRuinedPinnacleG2Act
                          ? 'bg-gradient-to-r from-sky-400 to-emerald-500 text-slate-950 hover:brightness-110 active:scale-95 shadow'
                          : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed opacity-75'
                      }`}
                    >
                      <Zap className="w-3 h-3 fill-current" />
                      <span>[ACT] CB(1) ชุบ G≥2</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
