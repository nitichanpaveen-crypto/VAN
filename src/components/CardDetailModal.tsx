import React from 'react';
import { Card, FieldUnit } from '../types/game';
import { Sparkles, X, Swords, Zap, Flame, Crown, RotateCcw } from 'lucide-react';
import { resolveCardImageUrl } from '../utils/cardImage';
import { CriticalStatIcon, PowerStatIcon, ShieldStatIcon } from './StatIcons';
import {
  isBaseG3Valstrax,
  isWrathValstrax,
  isValstraxName,
  isRuinedPinnacleG3,
  isRuinedPinnacleG2,
  isLianornG3Card,
  isLianornMasquesCard,
} from '../utils/gameLogic';

interface CardDetailModalProps {
  card: Card | null;
  unit?: FieldUnit | null;
  isOpponent?: boolean;
  readOnlyPreview?: boolean;
  computedPower?: number;
  computedCritical?: number;
  myDamageCount?: number;
  myVanguardCard?: Card | null;
  onClose: () => void;
  onCallRearguard?: () => void;
  onOverDressCall?: () => void;
  onRide?: () => void;
  onDiscardToRide?: () => void;
  onGuard?: () => void;
  onNirvanaAct?: () => void;
  onMahaNirvanaAct?: () => void;
  onTachyonG3Act?: () => void;
  onTachyonMedicineAct?: () => void;
  onTachyonSugarAct?: () => void;
  onDaiwaScarletAct?: () => void;
  onMaxSpeedOrderAct?: () => void;
  onArimaKinenAct?: () => void;
  onHelpMeCafeAct?: () => void;
  onMikaniAct?: () => void;
  onValstraxDivineAct?: () => void;
  onValstraxWrathAct?: () => void;
  onRuinedPinnacleG3Act?: () => void;
  onRuinedPinnacleG2Act?: () => void;
  canCall?: boolean;
  canOverDress?: boolean;
  canRide?: boolean;
  canDiscardToRide?: boolean;
  canGuard?: boolean;
  canNirvanaAct?: boolean;
  canMahaNirvanaAct?: boolean;
  canTachyonG3Act?: boolean;
  canTachyonMedicineAct?: boolean;
  canTachyonSugarAct?: boolean;
  canDaiwaScarletAct?: boolean;
  canMaxSpeedOrderAct?: boolean;
  canArimaKinenAct?: boolean;
  canHelpMeCafeAct?: boolean;
  canMikaniAct?: boolean;
  canValstraxDivineAct?: boolean;
  canValstraxWrathAct?: boolean;
  canRuinedPinnacleG3Act?: boolean;
  canRuinedPinnacleG2Act?: boolean;
  canStartColumnSwap?: boolean;
  onStartColumnSwap?: () => void;
  onSchwartSpardaAct?: () => void;
  onTuranDynaAct?: () => void;
  onDemonSheridderAct?: () => void;
  onCleanSweepAct?: () => void;
  onBicoMasquesAct?: () => void;
  onMaskDropAct?: () => void;
  canSchwartSpardaAct?: boolean;
  canTuranDynaAct?: boolean;
  canDemonSheridderAct?: boolean;
  canCleanSweepAct?: boolean;
  canBicoMasquesAct?: boolean;
  canMaskDropAct?: boolean;
  nirvanaActDisabledReason?: string;
  mahaNirvanaActDisabledReason?: string;
  tachyonG3ActDisabledReason?: string;
  daiwaScarletDisabledReason?: string;
  mikaniActDisabledReason?: string;
  valstraxDivineDisabledReason?: string;
  valstraxWrathDisabledReason?: string;
  ruinedPinnacleG3DisabledReason?: string;
  ruinedPinnacleG2DisabledReason?: string;
  schwartSpardaDisabledReason?: string;
  turanDynaDisabledReason?: string;
  demonSheridderDisabledReason?: string;
  cleanSweepDisabledReason?: string;
  bicoMasquesDisabledReason?: string;
  maskDropDisabledReason?: string;
  onLianornG3Act?: () => void;
  onLianornMasquesAct?: () => void;
  onHoruhoruAct?: () => void;
  canLianornG3Act?: boolean;
  canLianornMasquesAct?: boolean;
  canHoruhoruAct?: boolean;
  lianornG3DisabledReason?: string;
  lianornMasquesDisabledReason?: string;
  horuhoruDisabledReason?: string;
}

export const CardDetailModal: React.FC<CardDetailModalProps> = ({
  card,
  unit,
  isOpponent = false,
  readOnlyPreview = false,
  computedPower,
  computedCritical,
  myDamageCount = 0,
  myVanguardCard,
  onClose,
  onCallRearguard,
  onOverDressCall,
  onRide,
  onDiscardToRide,
  onGuard,
  onNirvanaAct,
  onMahaNirvanaAct,
  onTachyonG3Act,
  onTachyonMedicineAct,
  onTachyonSugarAct,
  onDaiwaScarletAct,
  onMaxSpeedOrderAct,
  onArimaKinenAct,
  onHelpMeCafeAct,
  onMikaniAct,
  onValstraxDivineAct,
  onValstraxWrathAct,
  onRuinedPinnacleG3Act,
  onRuinedPinnacleG2Act,
  onStartColumnSwap,
  onSchwartSpardaAct,
  onTuranDynaAct,
  onDemonSheridderAct,
  onCleanSweepAct,
  onBicoMasquesAct,
  onMaskDropAct,
  canCall = false,
  canOverDress = false,
  canRide = false,
  canDiscardToRide = false,
  canGuard = false,
  canNirvanaAct = false,
  canMahaNirvanaAct = false,
  canTachyonG3Act = false,
  canTachyonMedicineAct = false,
  canTachyonSugarAct = false,
  canDaiwaScarletAct = false,
  canMaxSpeedOrderAct = false,
  canArimaKinenAct = false,
  canHelpMeCafeAct = false,
  canMikaniAct = false,
  canValstraxDivineAct = false,
  canValstraxWrathAct = false,
  canRuinedPinnacleG3Act = false,
  canRuinedPinnacleG2Act = false,
  canStartColumnSwap = false,
  canSchwartSpardaAct = false,
  canTuranDynaAct = false,
  canDemonSheridderAct = false,
  canCleanSweepAct = false,
  canBicoMasquesAct = false,
  canMaskDropAct = false,
  nirvanaActDisabledReason,
  mahaNirvanaActDisabledReason,
  tachyonG3ActDisabledReason,
  daiwaScarletDisabledReason,
  mikaniActDisabledReason,
  valstraxDivineDisabledReason,
  valstraxWrathDisabledReason,
  ruinedPinnacleG3DisabledReason,
  ruinedPinnacleG2DisabledReason,
  schwartSpardaDisabledReason,
  turanDynaDisabledReason,
  demonSheridderDisabledReason,
  cleanSweepDisabledReason,
  bicoMasquesDisabledReason,
  maskDropDisabledReason,
  onLianornG3Act,
  onLianornMasquesAct,
  onHoruhoruAct,
  canLianornG3Act = false,
  canLianornMasquesAct = false,
  canHoruhoruAct = false,
  lianornG3DisabledReason,
  lianornMasquesDisabledReason,
  horuhoruDisabledReason,
}) => {
  const [imageError, setImageError] = React.useState(false);
  const [tilt, setTilt] = React.useState({ rx: 0, ry: 0, mx: 50, my: 50, active: false });
  const cardStageRef = React.useRef<HTMLDivElement | null>(null);
  const openedAtRef = React.useRef<number>(Date.now());

  React.useEffect(() => {
    setImageError(false);
    setTilt({ rx: 0, ry: 0, mx: 50, my: 50, active: false });
    openedAtRef.current = Date.now();
  }, [card?.id, card?.image]);

  if (!card) return null;

  const updateTiltFromClientPoint = (clientX: number, clientY: number) => {
    const el = cardStageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const ry = (px - 0.5) * 30;
    const rx = (0.5 - py) * 24;
    setTilt({
      rx,
      ry,
      mx: Math.round(px * 100),
      my: Math.round(py * 100),
      active: true,
    });
  };

  const imageUrl = resolveCardImageUrl(card.image);
  const showImage = Boolean(imageUrl && !imageError);

  const totalPower = computedPower ?? (unit ? card.power + unit.tempPower : card.power);
  const totalCritical = computedCritical ?? (card.critical + (unit?.tempCritical || 0));
  const originalDresses = unit?.originalDressUnits || (unit?.originalDressUnit ? [unit.originalDressUnit] : []);

  const isOrderOrNonCombat =
    card.cardType === 'NORMAL_ORDER' ||
    card.cardType === 'BLITZ_ORDER' ||
    card.cardType === 'SET_ORDER' ||
    card.cardType === 'CREST' ||
    card.cardType === 'MARKER';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && Date.now() - openedAtRef.current > 260) {
          onClose();
        }
      }}
      className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/85"
    >
      <div 
        className="relative w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl p-5 text-slate-100 flex flex-col gap-4 overflow-hidden max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Close */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono font-bold bg-amber-500 text-black px-2 py-0.5 rounded text-xs">
              Grade {card.grade}
            </span>
            {isOpponent && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-950/90 border border-rose-500/60 text-rose-200">
                การ์ดของคู่ต่อสู้
              </span>
            )}
            <span className="text-xs text-slate-400 font-medium">
              {card.secondaryNation ? `${card.nation} / ${card.secondaryNation}` : card.nation} · {card.race}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดรายละเอียดการ์ด"
            className="w-11 h-11 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Card Title & Type */}
        <div>
          <h2 className="text-lg font-bold tracking-tight text-white">{card.name}</h2>
          <div className="flex items-center gap-3 text-xs text-slate-400 mt-1 flex-wrap">
            <span>{card.cardType.replace('_', ' ')}</span>
            {card.triggerType && (
              <span className="font-semibold text-amber-400">
                ★ {card.triggerType} TRIGGER
              </span>
            )}
            {card.canOverDress && (
              <span className="font-semibold text-rose-400 flex items-center gap-1">
                <Flame className="w-3 h-3 inline" /> &lt;overDress&gt;
              </span>
            )}
            {(card.canUnisonDress || unit?.isUnisonDressed) && (
              <span className="font-semibold text-emerald-300 flex items-center gap-1 bg-emerald-950/75 border border-emerald-400/50 px-1.5 py-0.5 rounded">
                <Sparkles className="w-3 h-3 inline" /> &lt;UnisonDress&gt;{unit?.isUnisonDressed ? ' (Active)' : ''}
              </span>
            )}
          </div>
        </div>

        {/* Innate Grade Ability Pill (shown only for Unit cards, never Orders/Crests/Markers) */}
        {!isOrderOrNonCombat && (
          <div className="bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-1.5 text-xs">
            <span className="text-slate-400 font-bold text-[11px]">ความสามารถพื้นฐานประจำเกรด:</span>
            {card.grade === 1 && (
              <span className="text-blue-300 font-bold flex items-center gap-1 bg-blue-950/80 px-2 py-0.5 rounded-lg border border-blue-500/40 text-[11px]">
                <Zap className="w-3.5 h-3.5" /> [Boost (บูสต์)] สามารถบูสต์ยูนิตแถวหน้าในคอลัมน์เดียวกันได้
              </span>
            )}
            {card.grade === 2 && (
              <span className="text-amber-300 font-bold flex items-center gap-1 bg-amber-950/80 px-2 py-0.5 rounded-lg border border-amber-500/40 text-[11px]">
                <ShieldStatIcon className="w-3.5 h-3.5" /> [Intercept (อินเตอร์เซปต์)] สลับจากแนวหน้าไปป้องกันได้ (+5,000 Shield)
              </span>
            )}
            {card.grade === 3 && (
              <span className="text-purple-300 font-bold flex items-center gap-1 bg-purple-950/80 px-2 py-0.5 rounded-lg border border-purple-500/40 text-[11px]">
                <Crown className="w-3.5 h-3.5" /> [Twin Drive!! (ทวินไดรฟ์)] ไดรฟ์เช็คได้ 2 ใบตอนแวนการ์ดโจมตี
              </span>
            )}
            {card.grade >= 4 && (
              <span className="text-rose-300 font-bold flex items-center gap-1 bg-rose-950/80 px-2 py-0.5 rounded-lg border border-rose-500/40 text-[11px]">
                <Crown className="w-3.5 h-3.5 text-rose-400" /> [Triple Drive!!! (ทริปเปิลไดรฟ์)] ไดรฟ์เช็คได้ถึง 3 ใบตอนแวนการ์ดโจมตี!
              </span>
            )}
            {card.grade === 0 && (
              <span className="text-emerald-300 font-bold flex items-center gap-1 bg-emerald-950/80 px-2 py-0.5 rounded-lg border border-emerald-500/40 text-[11px]">
                <Zap className="w-3.5 h-3.5" /> [Boost (บูสต์)] สามารถบูสต์ยูนิตแถวหน้าได้
              </span>
            )}
          </div>
        )}

        {/* Power, Shield & Critical Stats Box (strictly render only stats that exist on this card) */}
        {(() => {
          const hasPowerStat = !isOrderOrNonCombat && totalPower > 0;
          const hasShieldStat = (card.shield || 0) > 0;
          const hasCriticalStat = !isOrderOrNonCombat && totalCritical > 0;
          const statItems = [
            hasPowerStat
              ? {
                  key: 'power',
                  label: 'POWER',
                  icon: <PowerStatIcon className="w-3.5 h-3.5" />,
                  value: totalPower.toLocaleString(),
                  colorClass: 'text-amber-400',
                }
              : null,
            hasShieldStat
              ? {
                  key: 'shield',
                  label: 'SHIELD',
                  icon: <ShieldStatIcon className="w-3.5 h-3.5" />,
                  value: (card.shield || 0).toLocaleString(),
                  colorClass: 'text-sky-400',
                }
              : null,
            hasCriticalStat
              ? {
                  key: 'critical',
                  label: 'CRITICAL',
                  icon: <CriticalStatIcon className="w-3.5 h-3.5" />,
                  value: totalCritical,
                  colorClass: 'text-yellow-300',
                }
              : null,
          ].filter(Boolean) as Array<{
            key: string;
            label: string;
            icon: React.ReactNode;
            value: string | number;
            colorClass: string;
          }>;

          if (statItems.length === 0) return null;
          const gridColsClass =
            statItems.length === 3 ? 'grid-cols-3' : statItems.length === 2 ? 'grid-cols-2' : 'grid-cols-1';

          return (
            <div className={`grid ${gridColsClass} gap-2 bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-center`}>
              {statItems.map((st) => (
                <div key={st.key}>
                  <span className="text-[10px] text-slate-400 flex items-center justify-center gap-1 font-medium">
                    {st.icon} {st.label}
                  </span>
                  <span className={`font-mono text-base font-extrabold ${st.colorClass}`}>
                    {st.value}
                  </span>
                </div>
              ))}
            </div>
          );
        })()}

        {/* Interactive Floating Card Viewer (Upper Artwork Foil & Glare Only) */}
        {(() => {
          const isCrestCard = card.cardType === 'CREST';
          return showImage && imageUrl ? (
          <div className="flex flex-col items-center gap-2">
            <div
              onPointerLeave={() =>
                setTilt((prev) => ({ ...prev, active: false }))
              }
              style={{ perspective: '950px' }}
              className={`relative w-full ${isCrestCard ? 'h-56 sm:h-64 px-3' : 'h-72'} rounded-xl bg-slate-950/90 flex items-center justify-center border border-white/15 shadow-inner overflow-hidden select-none`}
            >
              <div
                style={{
                  transform: `translate3d(0, ${tilt.active ? -4 : 0}px, 0) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${tilt.active ? 1.04 : 1})`,
                  ['--mx' as string]: `${tilt.mx}%`,
                  ['--my' as string]: `${tilt.my}%`,
                  ['--holo-angle' as string]: `${115 + tilt.ry * 2}deg`,
                }}
                className={`relative ${isCrestCard ? 'w-full max-w-[320px] aspect-[16/11]' : 'h-64 aspect-[2/3]'} rounded-xl p-[2px] rainbow-card-border overflow-hidden shadow-[0_18px_40px_rgba(0,0,0,0.85)] transition-transform duration-150 ease-out`}
              >
                <div className="relative w-full h-full rounded-[10px] overflow-hidden bg-slate-950">
                  <img
                    src={imageUrl}
                    alt={card.name}
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className={`w-full h-full ${isCrestCard ? 'object-contain bg-slate-950' : 'object-cover'}`}
                  />

                  {/* Full-Card Interactive Foil, Glare & Idle Auto-Sweeping Foil */}
                  <div
                    ref={cardStageRef}
                    onPointerMove={(e) => updateTiltFromClientPoint(e.clientX, e.clientY)}
                    onPointerDown={(e) => updateTiltFromClientPoint(e.clientX, e.clientY)}
                    onTouchMove={(e) => {
                      if (e.touches[0]) {
                        updateTiltFromClientPoint(e.touches[0].clientX, e.touches[0].clientY);
                      }
                    }}
                    onPointerLeave={() =>
                      setTilt((prev) => ({ ...prev, active: false }))
                    }
                    className="absolute inset-0 z-10 touch-none cursor-grab active:cursor-grabbing overflow-hidden rounded-[10px]"
                  >
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 holo-3d-foil transition-opacity duration-300 ${
                        tilt.active ? 'opacity-50' : 'opacity-20'
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 holo-3d-glare transition-opacity duration-300 ${
                        tilt.active ? 'opacity-55' : 'opacity-0'
                      }`}
                    />
                    {!tilt.active && (
                      <div aria-hidden="true" className="holo-auto-sweep" />
                    )}
                  </div>
                </div>
              </div>
              <span className="absolute bottom-2 right-2 text-[10px] font-semibold text-white/95 bg-slate-950/90 px-2 py-0.5 rounded border border-white/10">
                {card.race}
              </span>
            </div>
            <div className="flex items-center justify-between w-full px-1">
              <span className="text-[10px] text-cyan-300/90 font-semibold">
                ✨ ลากหรือแตะบนการ์ดเพื่อหมุนเอียง 3D ฟรอยรุ้ง
              </span>
              {(tilt.rx !== 0 || tilt.ry !== 0) && (
                <button
                  type="button"
                  onClick={() => setTilt({ rx: 0, ry: 0, mx: 50, my: 50, active: false })}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-slate-200 cursor-pointer"
                >
                  <RotateCcw className="w-2.5 h-2.5" /> รีเซ็ตมุม 3D
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className={`relative h-32 rounded-xl overflow-hidden bg-gradient-to-br ${card.artPlaceholderGradient || 'from-indigo-600 to-purple-800'} flex items-center justify-center border border-white/10 shadow-inner`}>
            <div className="text-center">
              {card.triggerType === 'OVER' ? (
                <Sparkles className="w-10 h-10 mx-auto text-amber-300" />
              ) : card.grade >= 4 ? (
                <Crown className="w-10 h-10 mx-auto text-rose-400" />
              ) : card.grade === 3 ? (
                <Crown className="w-10 h-10 mx-auto text-yellow-300" />
              ) : card.canOverDress ? (
                <Flame className="w-10 h-10 mx-auto text-red-400" />
              ) : (
                <Zap className="w-9 h-9 mx-auto text-blue-300" />
              )}
              <p className="text-[11px] text-white/90 font-semibold mt-1">
                {card.race}
              </p>
            </div>
          </div>
        );
        })()}

        {/* Original Dress Units (เดรสตั้งต้น) List if OverDressed */}
        {originalDresses.length > 0 && (
          <div className="bg-red-950/40 p-3 rounded-xl border border-red-700/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-red-400 flex items-center gap-1.5 uppercase">
                <Flame className="w-3.5 h-3.5" /> เดรสตั้งต้นใต้การ์ดนี้ ({originalDresses.length} ใบ)
              </span>
            </div>
            <div className="flex flex-col gap-1.5 max-h-36 overflow-y-auto pr-1">
              {originalDresses.map((dressCard, idx) => (
                <div 
                  key={`${dressCard.id}-${idx}`}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-900/80 border border-red-900/40 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] bg-red-900/60 text-red-200 px-1.5 py-0.5 rounded">
                      G{dressCard.grade}
                    </span>
                    <span className="font-semibold text-slate-100">{dressCard.name}</span>
                  </div>
                  {dressCard.power > 0 && (
                    <span className="font-mono text-amber-400 font-bold">
                      {dressCard.power.toLocaleString()} Pwr
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Card Skill Text */}
        <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800">
          <span className="text-[10px] font-semibold text-amber-500 uppercase tracking-wider block mb-1">
            CARD EFFECT & SKILLS
          </span>
          <p className="text-xs text-slate-200 whitespace-pre-line leading-relaxed font-sans">
            {card.skillText}
          </p>
        </div>

        {/* Flavor text */}
        {card.flavorText && (
          <p className="text-[11px] italic text-slate-400 text-center px-2">
            "{card.flavorText}"
          </p>
        )}

        {/* Action Buttons for Android / Touch play (strictly hidden for opponent cards and floating selection preview) */}
        {!isOpponent && !readOnlyPreview && (
        <div className="flex flex-col gap-2 pt-2">
          {canDiscardToRide && onDiscardToRide && (
            <button
              onClick={() => {
                onDiscardToRide();
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-extrabold text-xs uppercase tracking-wider hover:opacity-95 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/25"
            >
              <Crown className="w-4 h-4" /> ทิ้งใบนี้เพื่อ Ride จาก Ride Deck
            </button>
          )}

          {canRide && onRide && (
            <button
              onClick={() => {
                onRide();
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-slate-800 border border-amber-500/40 text-amber-300 font-bold text-xs uppercase tracking-wider hover:bg-slate-700 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
            >
              <Crown className="w-4 h-4" /> Ride ใบนี้จากบนมือ
            </button>
          )}

          {canOverDress && onOverDressCall && (
            <button
              onClick={() => {
                onOverDressCall();
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 text-white font-bold text-xs uppercase tracking-wider hover:opacity-95 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-red-600/30"
            >
              <Flame className="w-4 h-4" /> &lt;overDress&gt; Call onto Trickstar
            </button>
          )}

          {canCall && onCallRearguard && (
            <button
              onClick={() => {
                onCallRearguard();
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs uppercase tracking-wider hover:opacity-95 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/20"
            >
              <Swords className="w-4 h-4" /> Call to Rear-guard Circle
            </button>
          )}

          {canGuard && onGuard && (
            <button
              onClick={() => {
                onGuard();
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider hover:opacity-95 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-600/20"
            >
              <ShieldStatIcon className="w-4 h-4" /> Call to Guardian Circle{(card.shield || 0) > 0 ? ` (+${card.shield})` : ''}
            </button>
          )}

          {/* Nirvana ACT [VC] 1/Turn button */}
          {(card.name.includes('เนอร์วานา') || card.name.includes('Nirvana')) && !card.name.includes('มหาเนอร์วานา') && onNirvanaAct && (
            <div className="flex flex-col gap-1 w-full">
              <button
                type="button"
                onClick={() => {
                  if (canNirvanaAct) {
                    onNirvanaAct();
                    onClose();
                  }
                }}
                disabled={!canNirvanaAct}
                className={`w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canNirvanaAct
                    ? 'bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 hover:brightness-110 text-slate-950 active:scale-95'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Flame className="w-4 h-4 fill-current" />
                <span>[ACT][VC] 1/Turn: ทิ้งการ์ด 1 ใบ คอลเกรด 0 จากดรอป</span>
              </button>
              {nirvanaActDisabledReason && (
                <span className="text-[10px] text-center text-rose-400 font-medium">
                  {nirvanaActDisabledReason}
                </span>
              )}
            </div>
          )}

          {/* Maha Nirvana ACT [VC] 1/Turn button */}
          {(card.name.includes('มหาเนอร์วานา') || card.id === 'de-012') && onMahaNirvanaAct && (
            <div className="flex flex-col gap-1 w-full">
              <button
                type="button"
                onClick={() => {
                  if (canMahaNirvanaAct) {
                    onMahaNirvanaAct();
                    onClose();
                  }
                }}
                disabled={!canMahaNirvanaAct}
                className={`w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canMahaNirvanaAct
                    ? 'bg-gradient-to-r from-red-600 via-rose-500 to-amber-400 hover:brightness-110 text-white active:scale-95'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Crown className="w-4 h-4 fill-current" />
                <span>[ACT][VC] 1/Turn: CB(1) & เนอร์วานา ➔ ชุบ G0 & ยิง 1 ดาเมจ</span>
              </button>
              {mahaNirvanaActDisabledReason && (
                <span className="text-[10px] text-center text-rose-400 font-medium">
                  {mahaNirvanaActDisabledReason}
                </span>
              )}
            </div>
          )}

          {/* Column Swap Button (สลับตำแหน่งแถว หน้า ↔ หลัง) */}
          {canStartColumnSwap && onStartColumnSwap && (
            <div className="flex flex-col gap-1 w-full bg-cyan-950/40 p-2.5 rounded-xl border border-cyan-500/40 shadow-lg">
              <span className="text-[11px] font-bold text-cyan-300 leading-snug">
                สลับตำแหน่งยูนิตนี้กับช่องคู่ในแถวเดียวกัน (หน้า ↔ หลัง)
              </span>
              <button
                type="button"
                onClick={() => {
                  onStartColumnSwap();
                  onClose();
                }}
                className="mt-1 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg bg-gradient-to-r from-cyan-500 via-indigo-600 to-blue-500 hover:brightness-110 text-white active:scale-95 cursor-pointer border border-cyan-300/40"
              >
                <Sparkles className="w-4 h-4 fill-current text-cyan-200" />
                <span>🔄 สลับตำแหน่งแถว (หน้า ↔ หลัง)</span>
              </button>
            </div>
          )}

          {/* Tachyon G3 ACT [VC] 1/Turn button */}
          {(card.id === 'agnes-tachyon' || (card.grade === 3 && card.name.includes('ทาคิออน') && !card.name.includes('อณุภาคเร็วเหนือแสง'))) && onTachyonG3Act && (
            <div className="flex flex-col gap-1 w-full">
              <button
                type="button"
                onClick={() => {
                  if (canTachyonG3Act) {
                    onTachyonG3Act();
                    onClose();
                  }
                }}
                disabled={!canTachyonG3Act}
                className={`w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canTachyonG3Act
                    ? 'bg-gradient-to-r from-teal-500 to-emerald-500 hover:brightness-110 text-slate-950 active:scale-95'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Sparkles className="w-4 h-4 fill-current" />
                <span>[ACT][VC] 1/Turn: CB(1) ดูท็อป 5 ค้นหางานวิจัย (ดรอปแทน)</span>
              </button>
              {tachyonG3ActDisabledReason && (
                <span className="text-[10px] text-center text-rose-400 font-medium">
                  {tachyonG3ActDisabledReason}
                </span>
              )}
            </div>
          )}

          {/* Tachyon Medicine ACT button */}
          {(card.id.startsWith('order-tachyon-medicine') || card.name.includes('ยาปริศนา')) && onTachyonMedicineAct && (
            <div className="flex flex-col gap-1 w-full bg-cyan-950/40 p-2.5 rounded-xl border border-cyan-500/30">
              <span className="text-[11px] font-bold text-cyan-300 leading-snug">
                [ACT] 1/Turn (Main Phase เท่านั้น, จ่ายคอส [CB(1) & ทิ้งมือ 1 ใบ]): แสดงการ์ด 1 ใบบนสุด หากเป็นทริกเกอร์จะแสดงผลทริกเกอร์ (+10,000 Power & +1 Critical, Heal, Draw, Front, Over) และนำขึ้นมือ หากไม่ใช่ทริกเกอร์ เลือกเรียร์การ์ด 1 ใบได้รับ [Power]+5,000 จนจบเทิร์น พร้อมนำการ์ดที่แสดงขึ้นมือ
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canTachyonMedicineAct) {
                    onTachyonMedicineAct();
                    onClose();
                  }
                }}
                disabled={!canTachyonMedicineAct}
                className={`mt-1.5 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canTachyonMedicineAct
                    ? 'bg-gradient-to-r from-teal-400 to-cyan-500 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Sparkles className="w-4 h-4 fill-current" />
                <span>กดใช้งานความสามารถ [ยาปริศนาของทาคิออน]</span>
              </button>
            </div>
          )}

          {/* Tachyon Sugar ACT button */}
          {(card.id.startsWith('order-tachyon-sugar') || card.name.includes('นํ้าตาลจะช่วยเพิ่มความเร็ว')) && onTachyonSugarAct && (
            <div className="flex flex-col gap-1 w-full bg-amber-950/40 p-2.5 rounded-xl border border-amber-500/30">
              <span className="text-[11px] font-bold text-amber-300 leading-snug">
                [ACT] (Main Phase เท่านั้น): หากมีการ์ดใน Order Zone 4 ใบขึ้นไป นำการ์ดนี้เข้าสู่โซล เลือกการ์ดที่มีชื่อ "พ็อกเก็จ" หรือ "คาเฟ่" จากดรอปโซนขึ้นมือ 1 ใบ
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canTachyonSugarAct) {
                    onTachyonSugarAct();
                    onClose();
                  }
                }}
                disabled={!canTachyonSugarAct}
                className={`mt-1.5 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canTachyonSugarAct
                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Sparkles className="w-4 h-4 fill-current" />
                <span>กดใช้งานความสามารถ [นํ้าตาลจะช่วยเพิ่มความเร็วได้ไหมน้าา~]</span>
              </button>
            </div>
          )}

          {/* Daiwa Scarlet ACT button */}
          {(card.id.startsWith('daiwa-scarlet-perfect') || card.name.includes('ไดวะ สกาเล็ต')) && onDaiwaScarletAct && (
            <div className="flex flex-col gap-1 w-full bg-rose-950/40 p-2.5 rounded-xl border border-rose-500/30">
              <span className="text-[11px] font-bold text-rose-300 leading-snug">
                [ACT][RC] 1/Turn (Main Phase เท่านั้น): COST[ไบนด์ Order 1 ใบจาก Order Zone ของคุณ] ➔ ค้นหาการ์ดที่มีชื่อ "ทาคิออน" 1 ใบจากกองการ์ด นำขึ้นมือ สับกองการ์ด
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canDaiwaScarletAct) {
                    onDaiwaScarletAct();
                    onClose();
                  }
                }}
                disabled={!canDaiwaScarletAct}
                className={`mt-1.5 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canDaiwaScarletAct
                    ? 'bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 hover:brightness-110 text-white active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Sparkles className="w-4 h-4 fill-current" />
                <span>กดใช้งานความสามารถ [ไดวะ สกาเล็ต]</span>
              </button>
              {daiwaScarletDisabledReason && (
                <span className="text-[10px] text-center text-rose-400 font-medium">
                  {daiwaScarletDisabledReason}
                </span>
              )}
            </div>
          )}

          {/* Max Speed Order ACT button */}
          {(card.id.startsWith('order-max-speed-limit') || card.name.includes('ก้าวข้ามขีดจํากัดความเร็วสูงสุด')) && onMaxSpeedOrderAct && (
            <div className="flex flex-col gap-1 w-full bg-cyan-950/40 p-2.5 rounded-xl border border-cyan-500/30">
              <span className="text-[11px] font-bold text-cyan-300 leading-snug">
                [ACT] 1/Turn COST[SB(1)] ➔ จั่วการ์ด 1 ใบ หากใน Order Zone มีการ์ด 5 ใบขึ้นไป เลือกไบนด์เรียร์การ์ดคู่แข่ง 1 ใบ หากไม่ได้ไบนด์ จั่วการ์ด 1 ใบ และแวนการ์ด [Power]+5000 จนจบเทิร์น!
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canMaxSpeedOrderAct) {
                    onMaxSpeedOrderAct();
                    onClose();
                  }
                }}
                disabled={!canMaxSpeedOrderAct}
                className={`mt-1.5 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canMaxSpeedOrderAct
                    ? 'bg-gradient-to-r from-cyan-400 to-blue-500 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Zap className="w-4 h-4 fill-current" />
                <span>กดใช้งาน [ก้าวข้ามขีดจํากัดความเร็วสูงสุด]</span>
              </button>
            </div>
          )}

          {/* Arima Kinen ACT button */}
          {(card.id.startsWith('order-arima-kinen') || card.name.includes('Arima Kinen')) && onArimaKinenAct && (
            <div className="flex flex-col gap-1 w-full bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-500/30">
              <span className="text-[11px] font-bold text-emerald-300 leading-snug">
                [ACT] 1/Turn (Order Zone มีสนาม 3 ใบขึ้นไป): COST[CB(1)] ➔ ยูนิต &lt;สาวม้า&gt; ทั้งหมดได้รับ [Power]+5000 จนจบเทิร์น!
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canArimaKinenAct) {
                    onArimaKinenAct();
                    onClose();
                  }
                }}
                disabled={!canArimaKinenAct}
                className={`mt-1.5 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canArimaKinenAct
                    ? 'bg-gradient-to-r from-emerald-400 to-green-500 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Crown className="w-4 h-4 fill-current" />
                <span>กดใช้งาน [Arima Kinen]</span>
              </button>
            </div>
          )}

          {/* Help Me Cafe ACT button */}
          {(card.id.startsWith('order-help-me-cafe') || card.name.includes('มาช่วยฉันหน่อยสิ คาเฟ่')) && onHelpMeCafeAct && (
            <div className="flex flex-col gap-1 w-full bg-violet-950/40 p-2.5 rounded-xl border border-violet-500/30">
              <span className="text-[11px] font-bold text-violet-300 leading-snug">
                [ACT] COST[นำการ์ดนี้จาก Order Zone ลงดรอป] ➔ เลือก Normal Unit เกรด ≤ แวนการ์ด 2 ใบจากดรอป (คอลไม่เกิน 1 ใบลงช่องว่าง และนำอีกใบวางใต้เด็ค)
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canHelpMeCafeAct) {
                    onHelpMeCafeAct();
                    onClose();
                  }
                }}
                disabled={!canHelpMeCafeAct}
                className={`mt-1.5 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canHelpMeCafeAct
                    ? 'bg-gradient-to-r from-violet-400 to-purple-500 hover:brightness-110 text-white active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Sparkles className="w-4 h-4 fill-current" />
                <span>กดใช้งาน [มาช่วยฉันหน่อยสิ คาเฟ่จางงงงง~]</span>
              </button>
            </div>
          )}

          {/* Go Ahead Mikani ACT [R] button */}
          {(card.id.startsWith('dual-go-ahead-mikani') || card.name === 'โก·อเฮด มิคานิ') && unit && unit.zone !== 'VC' && onMikaniAct && (
            <div className="flex flex-col gap-1 w-full bg-violet-950/40 p-2.5 rounded-xl border border-violet-500/30">
              <span className="text-[11px] font-bold text-violet-300 leading-snug">
                [ACT][R] (แวนการ์ดเกรด 3+): COST[นำยูนิตนี้เข้าโซล] ➔ คอลเกรด 3 ที่มี &quot;มิคานิ&quot; จากโซลลง [R] ไม่เกิน 1 ใบ
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canMikaniAct) {
                    onMikaniAct();
                    onClose();
                  }
                }}
                disabled={!canMikaniAct}
                className={`mt-1.5 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canMikaniAct
                    ? 'bg-gradient-to-r from-violet-500 to-indigo-500 hover:brightness-110 text-white active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Sparkles className="w-4 h-4 fill-current" />
                <span>กดใช้งาน [ACT][R] โก·อเฮด มิคานิ</span>
              </button>
              {mikaniActDisabledReason && (
                <span className="text-[10px] text-center text-rose-400 font-medium">
                  {mikaniActDisabledReason}
                </span>
              )}
            </div>
          )}

          {/* Base G3 Valstrax Divine Skill - ACT [VC] */}
          {isBaseG3Valstrax(card) && unit?.zone === 'VC' && onValstraxDivineAct && (
            <div className="flex flex-col gap-1 w-full bg-amber-950/40 p-2.5 rounded-xl border border-amber-500/40">
              <span className="text-[11px] font-bold text-amber-300 leading-snug">
                Divine Skill - ACT [VC] (4+ ดาเมจ · 1/Game): ค้นหา &quot;มังกรเพลิงพิโรธ ผู้เผาผลาญนภา วัลสแตรกซ์&quot; จาก Deck/Drop ไรด์ในสภาพ [Stand] (+Persona Ride หากคู่แข่ง G3+)
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canValstraxDivineAct) {
                    onValstraxDivineAct();
                    onClose();
                  }
                }}
                disabled={!canValstraxDivineAct}
                className={`mt-1 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canValstraxDivineAct
                    ? 'bg-gradient-to-r from-amber-500 via-red-500 to-rose-600 hover:brightness-110 text-white active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Sparkles className="w-4 h-4 fill-current" />
                <span>[Divine Skill - ACT] ไรด์ มังกรเพลิงพิโรธ</span>
              </button>
              {valstraxDivineDisabledReason && (
                <span className="text-[10px] text-center text-rose-400 font-medium">
                  {valstraxDivineDisabledReason}
                </span>
              )}
            </div>
          )}

          {/* Wrath Valstrax ACT [VC] 1/Turn */}
          {isWrathValstrax(card) && unit?.zone === 'VC' && onValstraxWrathAct && (
            <div className="flex flex-col gap-1 w-full bg-rose-950/40 p-2.5 rounded-xl border border-rose-500/40">
              <span className="text-[11px] font-bold text-rose-300 leading-snug">
                ACT [VC] 1/Turn: COST[CB(1), SB(1)] คอล &quot;เอพิออธ&quot; หรือ &quot;ลูดรอธ&quot; จาก Deck/Drop ลง RC
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canValstraxWrathAct) {
                    onValstraxWrathAct();
                    onClose();
                  }
                }}
                disabled={!canValstraxWrathAct}
                className={`mt-1 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canValstraxWrathAct
                    ? 'bg-gradient-to-r from-red-600 to-rose-500 hover:brightness-110 text-white active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Flame className="w-4 h-4 fill-current" />
                <span>[ACT][VC] 1/Turn: CB(1)+SB(1) คอล เอพิออธ/ลูดรอธ</span>
              </button>
              {valstraxWrathDisabledReason && (
                <span className="text-[10px] text-center text-rose-400 font-medium">
                  {valstraxWrathDisabledReason}
                </span>
              )}
            </div>
          )}

          {/* Ruined Pinnacle G3 Order ACT */}
          {isRuinedPinnacleG3(card) && onRuinedPinnacleG3Act && (
            <div className="flex flex-col gap-1 w-full bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-500/40">
              <span className="text-[11px] font-bold text-emerald-300 leading-snug">
                ACT [Order Zone] 1/Turn: COST[SB(2)] คอลยูนิต G≤1 จาก Drop ลง RC (+5,000 Power ให้ VG วัลสแตรกซ์ ในเทิร์น Persona Ride)
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canRuinedPinnacleG3Act) {
                    onRuinedPinnacleG3Act();
                    onClose();
                  }
                }}
                disabled={!canRuinedPinnacleG3Act}
                className={`mt-1 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canRuinedPinnacleG3Act
                    ? 'bg-gradient-to-r from-emerald-400 to-teal-500 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Zap className="w-4 h-4 fill-current" />
                <span>[ACT] SB(2) คอลยูนิต G≤1 จาก Drop</span>
              </button>
              {ruinedPinnacleG3DisabledReason && (
                <span className="text-[10px] text-center text-rose-400 font-medium">
                  {ruinedPinnacleG3DisabledReason}
                </span>
              )}
            </div>
          )}

          {/* Ruined Pinnacle G2 Order Passive AUTO + ACT */}
          {isRuinedPinnacleG2(card) && onRuinedPinnacleG2Act && (() => {
            const isAutoDiscountActive =
              myDamageCount === 5 && Boolean(myVanguardCard && isValstraxName(myVanguardCard));
            return (
              <div className="flex flex-col gap-1.5 w-full bg-sky-950/40 p-2.5 rounded-xl border border-sky-500/40">
                <div
                  className={`rounded-lg px-2.5 py-1.5 border text-[11px] font-bold leading-snug ${
                    isAutoDiscountActive
                      ? 'bg-emerald-950/75 border-emerald-400/70 text-emerald-200'
                      : 'bg-slate-900/75 border-sky-400/30 text-sky-200'
                  }`}
                >
                  {isAutoDiscountActive
                    ? '⚡ AUTO [ออเดอร์โซน] กำลังทำงาน: ดาเมจครบ 5 ใบ — ลดค่า CB(1) ของ VG "วัลสแตรกซ์" อัตโนมัติ (ไม่ต้องกดสกิลนี้)'
                    : '⚡ AUTO [ออเดอร์โซน]: หากในดาเมจโซนมี 5 ใบ จะลดค่า CB(1) ของ VG "วัลสแตรกซ์" ทันทีและอัตโนมัติ (ไม่ต้องกดสกิล)'}
                </div>
                <span className="text-[11px] font-bold text-sky-300 leading-snug">
                  ACT [Order Zone] 1/Turn: COST[CB(1)] คอลยูนิต G≥2 จาก Drop ลง RC
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (canRuinedPinnacleG2Act) {
                      onRuinedPinnacleG2Act();
                      onClose();
                    }
                  }}
                  disabled={!canRuinedPinnacleG2Act}
                  className={`mt-0.5 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                    canRuinedPinnacleG2Act
                      ? 'bg-gradient-to-r from-sky-400 to-emerald-500 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer'
                      : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                  }`}
                >
                  <Zap className="w-4 h-4 fill-current" />
                  <span>[ACT] CB(1) คอลยูนิต G≥2 จาก Drop</span>
                </button>
                {ruinedPinnacleG2DisabledReason && (
                  <span className="text-[10px] text-center text-rose-400 font-medium">
                    {ruinedPinnacleG2DisabledReason}
                  </span>
                )}
              </div>
            );
          })()}

          {/* Dark States: Astroea = Bico Masques ACT [VC] 1/Turn */}
          {(card.id.startsWith('ds-astroea-bico-masques') || card.name.includes('ไบโค•มาสก์ส')) && unit?.zone === 'VC' && onBicoMasquesAct && (
            <div className="flex flex-col gap-1 w-full bg-purple-950/45 p-2.5 rounded-xl border border-purple-500/45">
              <span className="text-[11px] font-bold text-purple-200 leading-snug">
                ACT [VC] 1/Turn: COST[Remove &quot;แอสโทรอา&quot; ต่างชื่อ 1 ใบจาก Hand/Soul/Drop] ➔ รีไทร์เรียร์การ์ดคู่แข่ง 1 ใบ และ VG Drive+1 จนจบเทิร์น
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canBicoMasquesAct) {
                    onBicoMasquesAct();
                    onClose();
                  }
                }}
                disabled={!canBicoMasquesAct}
                className={`mt-1 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canBicoMasquesAct
                    ? 'bg-gradient-to-r from-purple-500 via-fuchsia-500 to-emerald-500 hover:brightness-110 text-white active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Crown className="w-4 h-4 fill-current" />
                <span>[ACT][VC] 1/Turn: Remove แอสโทรอา ➔ รีไทร์ &amp; Drive+1</span>
              </button>
              {!canBicoMasquesAct && bicoMasquesDisabledReason && (
                <span className="text-[10px] text-center text-rose-400 font-medium">
                  {bicoMasquesDisabledReason}
                </span>
              )}
            </div>
          )}

          {/* Dark States: Schwart Sparda ACT [RC] 1/Turn */}
          {(card.id.startsWith('ds-astroea-g1') || card.name.includes('ชวาร์ต=สปาร์ด้า')) && unit && unit.zone !== 'VC' && onSchwartSpardaAct && (
            <div className="flex flex-col gap-1 w-full bg-purple-950/45 p-2.5 rounded-xl border border-purple-500/45">
              <span className="text-[11px] font-bold text-purple-200 leading-snug">
                ACT [R] 1/Turn: ถ้า VG คู่แข่งเป็นเกรด 3+, COST[ไบนด์ทริกเกอร์ยูนิตจาก Soul 1 ใบ] ➔ ยูนิตนี้ได้รับ [Power]+10,000 จนจบเทิร์น
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canSchwartSpardaAct) {
                    onSchwartSpardaAct();
                    onClose();
                  }
                }}
                disabled={!canSchwartSpardaAct}
                className={`mt-1 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canSchwartSpardaAct
                    ? 'bg-gradient-to-r from-purple-500 to-indigo-500 hover:brightness-110 text-white active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Sparkles className="w-4 h-4 fill-current" />
                <span>[ACT][R] 1/Turn: ไบนด์ทริกเกอร์จาก Soul ➔ +10,000 Power</span>
              </button>
              {!canSchwartSpardaAct && schwartSpardaDisabledReason && (
                <span className="text-[10px] text-center text-rose-400 font-medium">
                  {schwartSpardaDisabledReason}
                </span>
              )}
            </div>
          )}

          {/* Dark States: Turan Dyna ACT [RC] 1/Turn */}
          {(card.id.startsWith('ds-astroea-g2') || card.name.includes('ทูรัน=ไดน่า')) && unit && unit.zone !== 'VC' && onTuranDynaAct && (
            <div className="flex flex-col gap-1 w-full bg-purple-950/45 p-2.5 rounded-xl border border-purple-500/45">
              <span className="text-[11px] font-bold text-purple-200 leading-snug">
                ACT [R] 1/Turn: ถ้า VG มี &quot;อัลมาเจสต้า&quot;, COST[CB(1)] เลือกทริกเกอร์จาก Drop 2 ใบเข้า Soul ➔ ยูนิตนี้ได้รับ [Power]+5,000 จนจบเทิร์น
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canTuranDynaAct) {
                    onTuranDynaAct();
                    onClose();
                  }
                }}
                disabled={!canTuranDynaAct}
                className={`mt-1 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canTuranDynaAct
                    ? 'bg-gradient-to-r from-fuchsia-500 to-purple-600 hover:brightness-110 text-white active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Sparkles className="w-4 h-4 fill-current" />
                <span>[ACT][R] 1/Turn: CB(1) ทริกเกอร์ Drop 2 ใบเข้า Soul (+5,000)</span>
              </button>
              {!canTuranDynaAct && turanDynaDisabledReason && (
                <span className="text-[10px] text-center text-rose-400 font-medium">
                  {turanDynaDisabledReason}
                </span>
              )}
            </div>
          )}

          {/* Dark States: Demon Sheridder ACT [RC] 1/Turn */}
          {(card.id.startsWith('ds-demon-sheridder') || card.name.includes('เดม่อน•เชริเดอร์')) && unit && unit.zone !== 'VC' && onDemonSheridderAct && (
            <div className="flex flex-col gap-1 w-full bg-purple-950/45 p-2.5 rounded-xl border border-purple-500/45">
              <span className="text-[11px] font-bold text-purple-200 leading-snug">
                ACT [R] 1/Turn: ถ้า VG เกรด 3+, COST[SB(2)] คอลการ์ดเกรด 1 หรือต่ำกว่าจาก Soul ไม่เกิน 1 ใบลง [RC] ในคอลัมน์เดียวกัน
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canDemonSheridderAct) {
                    onDemonSheridderAct();
                    onClose();
                  }
                }}
                disabled={!canDemonSheridderAct}
                className={`mt-1 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canDemonSheridderAct
                    ? 'bg-gradient-to-r from-violet-500 to-purple-600 hover:brightness-110 text-white active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Zap className="w-4 h-4 fill-current" />
                <span>[ACT][R] 1/Turn: SB(2) คอล G1- จาก Soul</span>
              </button>
              {!canDemonSheridderAct && demonSheridderDisabledReason && (
                <span className="text-[10px] text-center text-rose-400 font-medium">
                  {demonSheridderDisabledReason}
                </span>
              )}
            </div>
          )}

          {/* Dark States: Clean Sweep Dragon ACT [RC] 1/Turn */}
          {(card.id.startsWith('ds-clean-sweep') || card.name.includes('คลีนสวีป')) && unit && unit.zone !== 'VC' && onCleanSweepAct && (
            <div className="flex flex-col gap-1 w-full bg-purple-950/45 p-2.5 rounded-xl border border-purple-500/45">
              <span className="text-[11px] font-bold text-purple-200 leading-snug">
                ACT [R] 1/Turn: หากเพอร์โซน่าไรด์เทิร์นนี้, COST[CB(1)] เลือกเรียร์การ์ดทั้งสองฝ่ายรวมไม่เกิน 3 ใบเข้าโซลของเจ้าของ (+5,000 ต่อใบ)
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canCleanSweepAct) {
                    onCleanSweepAct();
                    onClose();
                  }
                }}
                disabled={!canCleanSweepAct}
                className={`mt-1 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canCleanSweepAct
                    ? 'bg-gradient-to-r from-rose-500 to-purple-600 hover:brightness-110 text-white active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Swords className="w-4 h-4 fill-current" />
                <span>[ACT][R] 1/Turn: CB(1) ดูด RG เข้า Soul</span>
              </button>
              {!canCleanSweepAct && cleanSweepDisabledReason && (
                <span className="text-[10px] text-center text-rose-400 font-medium">
                  {cleanSweepDisabledReason}
                </span>
              )}
            </div>
          )}

          {/* Mask of Hydragrum ACT [Drop] */}
          {(card.id === 'order-mask-of-hydragrum' || card.name.includes('มาสก์•ออฟ•ฮิวดรากรัม')) && !unit && onMaskDropAct && (
            <div className="flex flex-col gap-1 w-full bg-purple-950/45 p-2.5 rounded-xl border border-purple-500/45">
              <span className="text-[11px] font-bold text-purple-200 leading-snug">
                ACT [Drop]: แสดง G3 &quot;มาสก์ส&quot; บนมือ 1 ใบ ➔ ไรด์ในสภาพ [Stand] และนำการ์ดนี้เข้า Soul (+Persona Ride หาก VG คู่แข่ง G3+)
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canMaskDropAct) {
                    onMaskDropAct();
                    onClose();
                  }
                }}
                disabled={!canMaskDropAct}
                className={`mt-1 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  canMaskDropAct
                    ? 'bg-gradient-to-r from-purple-500 to-emerald-500 hover:brightness-110 text-white active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Crown className="w-4 h-4 fill-current" />
                <span>[ACT][Drop] Superior Ride &quot;มาสก์ส&quot;</span>
              </button>
              {maskDropDisabledReason && (
                <span className="text-[10px] text-center text-rose-400 font-medium">
                  {maskDropDisabledReason}
                </span>
              )}
            </div>
          )}

          {/* Stoicheia: Lianorn G3 ACT [VC] 1/Turn */}
          {isLianornG3Card(card) && unit?.zone === 'VC' && onLianornG3Act && (
            <div className="flex flex-col gap-1 w-full bg-emerald-950/45 p-2.5 rounded-xl border border-emerald-500/45">
              <span className="text-[11px] font-bold text-emerald-200 leading-snug">
                ACT [VC] 1/Turn: COST[CB(1)] จั่ว 1 ใบ แล้วเลือกคอลการ์ดจากมือลง (RC) หรือทิ้งการ์ดจากมือ 1 ใบ
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canLianornG3Act) {
                    onLianornG3Act();
                    onClose();
                  }
                }}
                disabled={!canLianornG3Act}
                className={`mt-1 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all duration-150 shadow-lg ${
                  canLianornG3Act
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Sparkles className="w-4 h-4 fill-current" />
                <span>[ACT][VC] 1/Turn: CB(1) จั่ว 1 &amp; คอล/ทิ้ง</span>
              </button>
              {!canLianornG3Act && lianornG3DisabledReason && (
                <span className="text-[10px] text-center text-rose-400 font-medium">
                  {lianornG3DisabledReason}
                </span>
              )}
            </div>
          )}

          {/* Stoicheia: Lianorn Masques ACT [VC] 1/Turn */}
          {isLianornMasquesCard(card) && unit?.zone === 'VC' && onLianornMasquesAct && (
            <div className="flex flex-col gap-1 w-full bg-emerald-950/45 p-2.5 rounded-xl border border-emerald-500/45">
              <span className="text-[11px] font-bold text-emerald-200 leading-snug">
                ACT [VC] 1/Turn: COST[Remove &quot;เลียร์นอร์น&quot; ต่างชื่อ 1 ใบ] ➔ คอล G≤1 จากดรอป &amp; รีไทร์ RG คู่แข่ง 1 ใบ
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canLianornMasquesAct) {
                    onLianornMasquesAct();
                    onClose();
                  }
                }}
                disabled={!canLianornMasquesAct}
                className={`mt-1 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all duration-150 shadow-lg ${
                  canLianornMasquesAct
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Crown className="w-4 h-4 fill-current" />
                <span>[ACT][VC] 1/Turn: Remove เลียร์นอร์น ➔ คอล &amp; รีไทร์</span>
              </button>
              {!canLianornMasquesAct && lianornMasquesDisabledReason && (
                <span className="text-[10px] text-center text-rose-400 font-medium">
                  {lianornMasquesDisabledReason}
                </span>
              )}
            </div>
          )}

          {/* Stoicheia: Horuhoru Mushroom ACT [RC] */}
          {(card.id.startsWith('sto-horuhoru-mushroom') || card.name.includes('โฮรุโฮรุ')) && unit && unit.zone !== 'VC' && onHoruhoruAct && (
            <div className="flex flex-col gap-1 w-full bg-emerald-950/45 p-2.5 rounded-xl border border-emerald-500/45">
              <span className="text-[11px] font-bold text-emerald-200 leading-snug">
                ACT [RC]: COST[นำยูนิตนี้เข้าโซล] ➔ คอล &quot;แพลนท์·โทเคน&quot; ไม่เกิน 2 ใบ (+5,000 หาก VG เป็น แกรนเฟีย G3+)
              </span>
              <button
                type="button"
                onClick={() => {
                  if (canHoruhoruAct) {
                    onHoruhoruAct();
                    onClose();
                  }
                }}
                disabled={!canHoruhoruAct}
                className={`mt-1 w-full py-2.5 px-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all duration-150 shadow-lg ${
                  canHoruhoruAct
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer'
                    : 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                }`}
              >
                <Zap className="w-4 h-4 fill-current" />
                <span>[ACT][RC] เข้าโซล ➔ คอล แพลนท์·โทเคน</span>
              </button>
              {!canHoruhoruAct && horuhoruDisabledReason && (
                <span className="text-[10px] text-center text-rose-400 font-medium">
                  {horuhoruDisabledReason}
                </span>
              )}
            </div>
          )}
        </div>
        )}
      </div>
    </div>
  );
};
