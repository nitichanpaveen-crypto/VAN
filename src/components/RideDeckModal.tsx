import React from 'react';
import { Card } from '../types/game';
import { Crown, Eye, Layers, Lock, RotateCcw, Sparkles, X } from 'lucide-react';
import { CardView } from './CardView';
import { resolveCardImageUrl } from '../utils/cardImage';

interface RideDeckModalProps {
  title: string;
  cards: Card[];
  isOpponent?: boolean;
  canRideNow?: boolean;
  nextRideIndex?: number;
  hasHandCostSelected?: boolean;
  onRideNextCard?: () => void;
  isTestMode?: boolean;
  vanguardCard?: Card | null;
  onTestModeRide?: (rideDeckIndex: number) => void;
  onTestModeReturnVcToRideDeck?: () => void;
  onClose: () => void;
  onSelectCard?: (card: Card) => void;
}

export const RideDeckModal: React.FC<RideDeckModalProps> = ({
  title,
  cards,
  isOpponent = false,
  canRideNow = false,
  nextRideIndex = -1,
  hasHandCostSelected = false,
  onRideNextCard,
  isTestMode = false,
  vanguardCard = null,
  onTestModeRide,
  onTestModeReturnVcToRideDeck,
  onClose,
  onSelectCard,
}) => {
  const faceUpCount = cards.filter((c) => Boolean(c.isFaceUp)).length;
  const faceDownCount = cards.length - faceUpCount;
  const cardBackUrl = resolveCardImageUrl('/assets/aistudio/Sleeve133__1__0e9f0883.webp');
  const showTestControls = isTestMode && !isOpponent;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div className="relative w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-700 p-5 text-slate-100 flex flex-col gap-4 max-h-[85vh]">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-cyan-400" />
            <div>
              <h2 className="text-base font-bold text-white tabular-nums">
                {title} ({cards.length} ใบ)
              </h2>
              <span className="text-[11px] text-slate-300 font-semibold block">
                {showTestControls
                  ? 'โหมดทดสอบ: แตะการ์ดเพื่อ Ride ลง VC ได้ทันที (ไม่ต้องทิ้งการ์ดบนมือ)'
                  : (
                    <>
                      คว่ำหน้า (พร้อมไรด์): <strong className="text-emerald-300">{faceDownCount}</strong> ·{' '}
                      หงายหน้า (ห้ามไรด์): <strong className="text-rose-300">{faceUpCount}</strong>
                    </>
                  )}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {showTestControls && vanguardCard && onTestModeReturnVcToRideDeck && (
          <div className="rounded-xl bg-cyan-950/40 border border-cyan-500/40 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="text-xs min-w-0">
              <div className="font-bold text-cyan-200 truncate">แวนการ์ดปัจจุบัน (VC): {vanguardCard.name}</div>
              <div className="text-[11px] text-slate-300">สามารถนำกลับเข้า Ride Deck แบบคว่ำ (และกู้การ์ดก่อนหน้าจาก Soul)</div>
            </div>
            <button
              type="button"
              onClick={onTestModeReturnVcToRideDeck}
              className="min-h-[40px] shrink-0 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>คืน VC เข้า Ride Deck (คว่ำ)</span>
            </button>
          </div>
        )}

        {!showTestControls && (
          <div className="rounded-xl bg-slate-950/75 border border-slate-800 px-3 py-2 text-[11px] text-slate-300 leading-relaxed flex items-start gap-2">
            <Lock className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
            <span>
              การ์ด Rideline ที่กำลังจะถูกนำไปไว้ใต้กอง จะถูกนำกลับมาไว้ใน Ride Deck ในสภาพ{' '}
              <strong className="text-rose-300">หงายหน้า</strong> แทน และการ์ดที่อยู่ในสภาพหงายหน้าจะไม่สามารถนำมา{' '}
              <strong className="text-rose-300">Ride</strong> ได้อีก
            </span>
          </div>
        )}

        {cards.length === 0 ? (
          <div className="py-10 text-center text-slate-400 text-sm">
            ไม่มีการ์ดเหลืออยู่ใน Ride Deck
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 overflow-y-auto p-1 max-h-[52vh]">
            {cards.map((card, idx) => {
              const isFaceUp = Boolean(card.isFaceUp);
              const isNextRideTarget = !isOpponent && !isFaceUp && idx === nextRideIndex;
              const hideOpponentSecret = isOpponent && !isFaceUp;

              return (
                <div
                  key={`${card.id}-${idx}`}
                  onClick={() => {
                    if (showTestControls && onTestModeRide) {
                      onTestModeRide(idx);
                      onClose();
                      return;
                    }
                    if (!hideOpponentSecret && onSelectCard) {
                      onSelectCard(card);
                    }
                  }}
                  className={`flex flex-col items-center p-2 rounded-xl border transition-colors ${
                    isFaceUp && !showTestControls
                      ? 'border-rose-500/45 bg-rose-950/20'
                      : isNextRideTarget || showTestControls
                        ? 'border-amber-400/70 bg-amber-950/20'
                        : 'border-slate-800 bg-slate-950/65'
                  } ${(showTestControls || (!hideOpponentSecret && onSelectCard)) ? 'cursor-pointer hover:border-cyan-400/70' : ''}`}
                >
                  {hideOpponentSecret ? (
                    <div className="relative w-20 h-28 rounded-lg overflow-hidden border border-slate-700 bg-slate-950 flex items-center justify-center">
                      {cardBackUrl ? (
                        <img
                          src={cardBackUrl}
                          alt="คว่ำหน้า"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Layers className="w-6 h-6 text-slate-500" />
                      )}
                      <span className="absolute bottom-1 inset-x-1 rounded bg-slate-950/90 text-[9px] font-black text-slate-300 text-center py-0.5">
                        คว่ำหน้า (ลับ)
                      </span>
                    </div>
                  ) : (
                    <div className="relative">
                      <CardView card={card} size="sm" selectionCardView />
                      {isFaceUp && !showTestControls && (
                        <span className="absolute top-1 inset-x-1 rounded bg-rose-600/95 text-white text-[8px] font-black text-center py-0.5 shadow flex items-center justify-center gap-0.5">
                          <Lock className="w-2.5 h-2.5" /> ห้ามไรด์
                        </span>
                      )}
                    </div>
                  )}

                  <span className="text-[10px] font-bold text-slate-100 mt-1.5 truncate max-w-[110px] text-center">
                    {hideOpponentSecret ? `การ์ดคว่ำหน้า #${idx + 1}` : card.name}
                  </span>

                  <span
                    className={`mt-1 px-1.5 py-0.5 rounded text-[9px] font-black flex items-center gap-1 ${
                      isFaceUp && !showTestControls
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    }`}
                  >
                    {isFaceUp && !showTestControls ? (
                      <>
                        <Eye className="w-2.5 h-2.5" /> หงายหน้า · ล็อกไรด์
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-2.5 h-2.5" /> คว่ำหน้า · G{card.grade}
                      </>
                    )}
                  </span>

                  {showTestControls && onTestModeRide ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onTestModeRide(idx);
                        onClose();
                      }}
                      className="mt-1.5 w-full min-h-[36px] py-1 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 text-[10px] font-black flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Crown className="w-3 h-3" />
                      <span>Ride ฟรี (G{card.grade})</span>
                    </button>
                  ) : (
                    isNextRideTarget &&
                    canRideNow &&
                    onRideNextCard && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRideNextCard();
                          onClose();
                        }}
                        className={`mt-1.5 w-full py-1 rounded-lg text-[10px] font-black cursor-pointer transition-colors ${
                          hasHandCostSelected
                            ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                            : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-400/40'
                        }`}
                      >
                        {hasHandCostSelected ? 'Ride ใบนี้เลย' : 'เลือกการ์ดบนมือ 1 ใบก่อน'}
                      </button>
                    )
                  )}
                </div>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="min-h-[40px] w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer"
        >
          ปิดหน้าต่าง
        </button>
      </div>
    </div>
  );
};

