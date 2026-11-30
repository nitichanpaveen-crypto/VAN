import React from 'react';
import { Card, FieldUnit } from '../types/game';
import { Sparkles, Zap, Flame, Crown } from 'lucide-react';
import { resolveCardImageUrl, isImageUrlFailed, markImageUrlFailed } from '../utils/cardImage';
import { getTriggerIconMeta } from '../utils/triggerAura';
import { CriticalStatIcon, PowerStatIcon, ShieldStatIcon } from './StatIcons';

interface CardViewProps {
  card: Card;
  unit?: FieldUnit | null;
  isRested?: boolean;
  isSelected?: boolean;
  isTargetable?: boolean;
  isAttacker?: boolean;
  isGuarding?: boolean;
  showPower?: boolean;
  showDetails?: boolean;
  minimalBattleView?: boolean;
  showHandPeekTop?: boolean;
  mulliganCleanView?: boolean;
  selectionCardView?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'board' | 'hand';
  fillParent?: boolean;
  onClick?: () => void;
  onLongPress?: () => void;
}

export const CardView: React.FC<CardViewProps> = React.memo(({
  card,
  unit,
  isRested = false,
  isSelected = false,
  isTargetable = false,
  isAttacker = false,
  isGuarding = false,
  showPower = true,
  minimalBattleView = false,
  showHandPeekTop = false,
  mulliganCleanView = false,
  selectionCardView = false,
  size = 'md',
  fillParent = false,
  onClick,
  onLongPress,
}) => {
  const isCleanSelection = Boolean(selectionCardView || mulliganCleanView);
  const trigMeta = getTriggerIconMeta(card.triggerType);
  const imageUrl = resolveCardImageUrl(card.image);
  const trigIconUrl = trigMeta ? (resolveCardImageUrl(trigMeta.src) ?? trigMeta.src) : null;

  const [imageError, setImageError] = React.useState(() => isImageUrlFailed(imageUrl));
  const [trigIconError, setTrigIconError] = React.useState(() => isImageUrlFailed(trigIconUrl));

  React.useEffect(() => {
    setImageError(isImageUrlFailed(imageUrl));
    setTrigIconError(isImageUrlFailed(trigIconUrl));
  }, [imageUrl, trigIconUrl]);

  const showImage = Boolean(imageUrl && !imageError);

  const sizeClasses = fillParent
    ? 'w-full h-full text-[8px] sm:text-[10px]'
    : {
        xs: 'w-12 h-16 text-[9px]',
        sm: isCleanSelection ? 'w-[74px] h-[104px] text-[10px]' : 'w-16 h-23 text-[10px]',
        md: isCleanSelection ? 'w-[88px] h-[124px] text-xs' : 'w-20 h-28 text-xs',
        lg: 'w-28 h-40 text-sm',
        board: 'w-[59px] h-[83px] min-[400px]:w-[65px] min-[400px]:h-[91px] sm:w-[103px] sm:h-[144px] lg:w-[114px] lg:h-[158px] text-[8px] sm:text-[10px]',
        hand: 'w-[50px] h-[70px] sm:w-16 sm:h-23 text-[8px] sm:text-[10px]',
      }[size];

  const longPressTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLongPressedRef = React.useRef(false);
  const lastLongPressAtRef = React.useRef<number>(0);
  const pressStartRef = React.useRef<{ x: number; y: number } | null>(null);
  const touchActiveRef = React.useRef(false);

  const canInspectCard = Boolean(onLongPress || isCleanSelection || !minimalBattleView);

  const fireLongPressInspect = React.useCallback(() => {
    isLongPressedRef.current = true;
    lastLongPressAtRef.current = Date.now();
    if (onLongPress) {
      onLongPress();
    } else if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('cfv-card-inspect', { detail: { card } }));
    }
  }, [onLongPress, card]);

  const clearLongPressTimer = React.useCallback(() => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    pressStartRef.current = null;
  }, []);

  React.useEffect(() => clearLongPressTimer, [clearLongPressTimer]);

  const startLongPress = (clientX: number, clientY: number) => {
    isLongPressedRef.current = false;
    if (!canInspectCard) return;
    clearLongPressTimer();
    pressStartRef.current = { x: clientX, y: clientY };
    longPressTimerRef.current = setTimeout(() => {
      longPressTimerRef.current = null;
      fireLongPressInspect();
    }, 380);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchActiveRef.current = true;
    const t = e.touches[0];
    if (t) startLongPress(t.clientX, t.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!pressStartRef.current || !longPressTimerRef.current) return;
    const t = e.touches[0];
    if (!t) return;
    if (Math.hypot(t.clientX - pressStartRef.current.x, t.clientY - pressStartRef.current.y) > 10) {
      clearLongPressTimer();
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (touchActiveRef.current) return;
    if (e.button !== 0) return;
    startLongPress(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!pressStartRef.current || !longPressTimerRef.current) return;
    if (Math.hypot(e.clientX - pressStartRef.current.x, e.clientY - pressStartRef.current.y) > 10) {
      clearLongPressTimer();
    }
  };

  const handlePointerUpOrLeave = () => {
    clearLongPressTimer();
    if (touchActiveRef.current) {
      setTimeout(() => {
        touchActiveRef.current = false;
      }, 300);
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    if (isLongPressedRef.current || Date.now() - lastLongPressAtRef.current < 450) {
      e.preventDefault();
      e.stopPropagation();
      isLongPressedRef.current = false;
      return;
    }
    if (onClick) onClick();
  };

  const totalPower = unit ? card.power + unit.tempPower : card.power;
  const isOverTrigger = card.triggerType === 'OVER';
  const hasTempPower = unit && unit.tempPower > 0;
  const isOrderOrNonCombat =
    card.cardType === 'NORMAL_ORDER' ||
    card.cardType === 'BLITZ_ORDER' ||
    card.cardType === 'SET_ORDER' ||
    card.cardType === 'CREST' ||
    card.cardType === 'MARKER';
  const hasPowerStat = !isOrderOrNonCombat && card.power > 0;
  const hasShieldStat = (card.shield || 0) > 0;
  const shouldShowPower = showPower && hasPowerStat;

  const getTriggerBadge = () => {
    if (!card.triggerType) return null;
    switch (card.triggerType) {
      case 'CRITICAL':
        return <span className="bg-amber-500 text-black font-extrabold px-1 py-0.2 rounded text-[8px] leading-tight">CRIT</span>;
      case 'FRONT':
        return <span className="bg-red-500 text-white font-extrabold px-1 py-0.2 rounded text-[8px] leading-tight">FRONT</span>;
      case 'DRAW':
        return <span className="bg-rose-600 text-white font-extrabold px-1 py-0.2 rounded text-[8px] leading-tight">DRAW</span>;
      case 'HEAL':
        return <span className="bg-emerald-500 text-black font-extrabold px-1 py-0.2 rounded text-[8px] leading-tight">HEAL</span>;
      case 'OVER':
        return <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-amber-400 text-white font-black px-1 py-0.2 rounded text-[8px] leading-tight">OVER</span>;
    }
  };

  const nationGradients: Record<string, string> = {
    'Dragon Empire': 'from-red-950 via-orange-950 to-stone-900 border-red-700/60',
    'Dark States': 'from-purple-950 via-slate-950 to-black border-purple-700/60',
    'Keter Sanctuary': 'from-amber-950 via-slate-900 to-indigo-950 border-amber-500/60',
    'Brandt Gate': 'from-cyan-950 via-slate-900 to-blue-950 border-cyan-500/60',
    'Stoicheia': 'from-emerald-950 via-teal-950 to-slate-900 border-emerald-600/60',
  };

  const bgGradient = nationGradients[card.nation] || 'from-slate-900 to-black border-slate-700';
  const dressCount = unit?.originalDressUnits?.length || (unit?.originalDressUnit ? 1 : 0);

  return (
    <div
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handlePointerUpOrLeave}
      onMouseLeave={handlePointerUpOrLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handlePointerUpOrLeave}
      onTouchCancel={handlePointerUpOrLeave}
      onContextMenu={(e) => {
        if (canInspectCard) {
          e.preventDefault();
          e.stopPropagation();
          fireLongPressInspect();
        }
      }}
      className={`card-perf-frame relative select-none cursor-pointer rounded-lg p-[1.5px] rainbow-card-border ${
        unit ? 'card-rest-transition' : ''
      } overflow-hidden shadow-md shrink-0 flex ${sizeClasses} ${
        isRested
          ? 'card-pose-rest scale-95 opacity-90'
          : 'card-pose-stand opacity-100'
      } ${
        isSelected ? 'ring-2 ring-yellow-400 scale-105 z-20 shadow-yellow-500/30' : ''
      } ${
        isTargetable ? 'ring-2 ring-red-500 shadow-[0_0_16px_rgba(239,68,68,0.55)] cursor-crosshair' : ''
      } ${
        isAttacker ? 'ring-2 ring-amber-400 z-20 shadow-[0_0_16px_rgba(251,191,36,0.55)]' : ''
      } ${
        isGuarding ? 'ring-2 ring-emerald-400 shadow-emerald-500/20' : ''
      } ${!unit ? 'active:scale-95' : ''}`}
    >
      <div className={`relative w-full h-full rounded-[6px] overflow-hidden flex flex-col justify-between p-1 bg-gradient-to-br ${bgGradient}`}>
      {/* Card Full Artwork Layer when valid image exists */}
      {showImage && imageUrl && (
        <img
          src={imageUrl}
          alt={card.name}
          referrerPolicy="no-referrer"
          loading="eager"
          decoding="sync"
          onError={() => {
            markImageUrlFailed(imageUrl);
            setImageError(true);
          }}
          className="absolute inset-0 w-full h-full object-cover z-0"
        />
      )}

      {/* Soft Foil Sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5] holo-card-foil opacity-20"
      />

      {/* Top Header */}
      {isCleanSelection ? (
        <div className={`flex items-center justify-between z-10 ${showImage ? '-mx-1 -mt-1 px-1 pt-1 pb-2 bg-gradient-to-b from-slate-950/92 via-slate-950/55 to-transparent' : ''}`}>
          <span className="font-mono font-black bg-slate-950/90 text-yellow-400 px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] leading-none border border-yellow-500/40 tabular-nums">
            G{card.grade}
          </span>
          {trigMeta && (
            !trigIconError && trigIconUrl ? (
              <img
                src={trigIconUrl}
                alt={trigMeta.shortLabel}
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="sync"
                onError={() => {
                  markImageUrlFailed(trigIconUrl);
                  setTrigIconError(true);
                }}
                className="w-4 h-4 sm:w-[18px] sm:h-[18px] object-contain drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]"
              />
            ) : (
              getTriggerBadge()
            )
          )}
        </div>
      ) : !minimalBattleView ? (
        <div className={`flex items-center justify-between z-10 ${showImage ? '-mx-1 -mt-1 px-1 pt-1 pb-2 bg-gradient-to-b from-slate-950/90 via-slate-950/50 to-transparent' : ''}`}>
          <div className="flex items-center gap-0.5">
            <span className="font-mono font-bold bg-slate-950/85 text-yellow-400 px-1 rounded text-[9px] leading-tight border border-yellow-500/30 tabular-nums">
              G{card.grade}
            </span>
            {unit?.isOverDressed && (
              <span className="bg-red-600 text-white font-black px-0.5 rounded text-[7px] leading-tight">
                oD
              </span>
            )}
          </div>
          <div className="flex items-center gap-0.5">
            {getTriggerBadge()}
            {card.shield > 0 && (
              <div className="flex items-center gap-0.5 text-sky-300 font-mono text-[8px] bg-slate-950/85 px-1 rounded tabular-nums">
                <ShieldStatIcon className="w-2.5 h-2.5" />
                {card.shield.toLocaleString()}
              </div>
            )}
          </div>
        </div>
      ) : showHandPeekTop ? (
        <div className="flex items-center justify-between z-10 -mx-1 -mt-1 px-1 pt-0.5 pb-1.5 bg-gradient-to-b from-slate-950/85 via-slate-950/35 to-transparent pointer-events-none">
          <span className="font-mono font-black bg-slate-950/85 text-amber-300 px-1 rounded text-[8px] leading-tight tabular-nums">
            G{card.grade}
          </span>
          <div className="flex items-center gap-0.5">
            {trigMeta && (
              !trigIconError && trigIconUrl ? (
                <img
                  src={trigIconUrl}
                  alt={trigMeta.shortLabel}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="sync"
                  onError={() => {
                    markImageUrlFailed(trigIconUrl);
                    setTrigIconError(true);
                  }}
                  className="w-4 h-4 sm:w-[18px] sm:h-[18px] object-contain drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]"
                />
              ) : (
                getTriggerBadge()
              )
            )}
            {!card.triggerType && (card.cardType.includes('ORDER') || card.cardType === 'CREST') && (
              <span className="bg-indigo-950/90 text-indigo-200 font-bold px-1 rounded text-[7px] leading-tight">
                {card.cardType === 'BLITZ_ORDER' ? 'BLITZ' : card.cardType === 'SET_ORDER' ? 'SET' : 'ORDER'}
              </span>
            )}
          </div>
        </div>
      ) : null}

      {/* Center Graphic Artwork Placeholder (shown only when image is absent or failed to load) */}
      <div className={`relative my-0.5 flex-1 w-full rounded overflow-hidden flex items-center justify-center ${showImage ? '' : 'bg-slate-950/40 border border-white/5'}`}>
        {!showImage && (
          <>
            <div className={`absolute inset-0 bg-gradient-to-br ${card.artPlaceholderGradient || 'from-indigo-600 to-purple-800'} opacity-60`} />

            <div className="z-10 text-white/90 font-bold text-center px-1">
              {isOverTrigger ? (
                <Sparkles className="w-5 h-5 mx-auto text-amber-300" />
              ) : card.grade >= 4 ? (
                <Crown className="w-4 h-4 mx-auto text-rose-400 drop-shadow" />
              ) : card.grade === 3 ? (
                <Crown className="w-4 h-4 mx-auto text-yellow-400 drop-shadow" />
              ) : unit?.isOverDressed ? (
                <Flame className="w-4 h-4 mx-auto text-red-400" />
              ) : (
                <Zap className="w-3.5 h-3.5 mx-auto text-blue-300" />
              )}
            </div>
          </>
        )}

        {!isCleanSelection && !minimalBattleView && dressCount > 0 && (
          <div className="absolute bottom-0 right-0 z-10 bg-red-700/90 text-white text-[7px] px-1 font-bold rounded-tl border-t border-l border-red-400">
            {dressCount} Dress
          </div>
        )}
      </div>

      {/* Bottom Footer: Clean Selection View shows Name and existing Power/Shield only */}
      {isCleanSelection ? (
        <div className="z-10 flex flex-col mt-auto -mx-1 -mb-1 px-1 pb-1 pt-3 bg-gradient-to-t from-slate-950 via-slate-950/92 to-transparent">
          <p className="text-[8px] sm:text-[9px] font-bold rainbow-card-name truncate leading-tight tracking-tight">
            {card.name}
          </p>
          {(hasPowerStat || hasShieldStat) && (
            <div className="flex flex-col gap-0.5 mt-0.5 tabular-nums leading-none">
              {hasPowerStat && (
                <span className="inline-flex items-center gap-0.5 font-mono text-[8px] sm:text-[9px] font-black text-slate-100 drop-shadow">
                  <PowerStatIcon className="w-2.5 h-2.5 shrink-0" />
                  {totalPower >= 1000000 ? '100M+' : totalPower.toLocaleString()}
                </span>
              )}
              {hasShieldStat && (
                <span className="inline-flex items-center gap-0.5 font-mono text-[8px] sm:text-[9px] font-black text-sky-300 drop-shadow">
                  <ShieldStatIcon className="w-2.5 h-2.5 shrink-0" />
                  {(card.shield || 0).toLocaleString()}
                </span>
              )}
            </div>
          )}
        </div>
      ) : (!minimalBattleView || shouldShowPower) && (
        <div
          className={`z-10 flex flex-col mt-auto ${
            showImage
              ? minimalBattleView
                ? '-mx-1 -mb-1 px-1 pb-0.5 pt-2 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent'
                : '-mx-1 -mb-1 px-1 pb-1 pt-3 bg-gradient-to-t from-slate-950/95 via-slate-950/80 to-transparent'
              : ''
          }`}
        >
          {!minimalBattleView && (
            <p className="text-[9px] font-bold rainbow-card-name truncate leading-tight tracking-tight">
              {card.name}
            </p>
          )}
          {shouldShowPower && (
            <div className="flex items-center justify-between mt-0.5">
              <span className={`inline-flex items-center gap-0.5 font-mono text-[9px] font-black tabular-nums drop-shadow ${hasTempPower ? 'text-amber-300' : 'text-slate-100'}`}>
                <PowerStatIcon className="w-2.5 h-2.5" />
                {totalPower >= 1000000 ? '100M+' : totalPower.toLocaleString()}
              </span>
              {!minimalBattleView && (card.critical > 1 || (unit && unit.tempCritical > 0)) ? (
                <span className="text-yellow-300 font-bold text-[8px] inline-flex items-center gap-0.5 drop-shadow">
                  <CriticalStatIcon className="w-2.5 h-2.5" />
                  {card.critical + (unit?.tempCritical || 0)}
                </span>
              ) : null}
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
});
