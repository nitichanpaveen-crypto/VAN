import React, { useEffect, useState } from 'react';
import { Card, CheckRevealState, TriggerType } from '../types/game';
import { CardView } from './CardView';
import {
  extractCardArtColor,
  getFallbackArtAccentColor,
  getTriggerIconMeta,
  resolveTriggerAuraStyle,
  TRIGGER_ICON_ASSETS,
} from '../utils/triggerAura';
import { resolveCardImageUrl } from '../utils/cardImage';

interface TriggerZoneSlotProps {
  zoneRef?: React.RefObject<HTMLDivElement | null>;
  card: Card | null;
  revealMeta?: CheckRevealState | null;
  isZoomed?: boolean;
  isOpponent?: boolean;
  onInspectCard?: (card: Card) => void;
  onSkipReveal?: () => void;
}

const TRIGGER_LEGEND_ORDER: TriggerType[] = ['CRITICAL', 'FRONT', 'DRAW', 'HEAL', 'OVER'];

export const TriggerZoneSlot: React.FC<TriggerZoneSlotProps> = ({
  zoneRef,
  card,
  revealMeta,
  isZoomed = false,
  isOpponent = false,
  onInspectCard,
  onSkipReveal,
}) => {
  const [extractedArtColor, setExtractedArtColor] = useState<string | undefined>(
    card ? getFallbackArtAccentColor(card) : undefined
  );
  const [failedIcons, setFailedIcons] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!card) {
      setExtractedArtColor(undefined);
      return;
    }
    let cancelled = false;
    setExtractedArtColor(getFallbackArtAccentColor(card));
    extractCardArtColor(card).then((color) => {
      if (!cancelled) {
        setExtractedArtColor(color);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [card?.id, card?.image]);

  const aura = card ? resolveTriggerAuraStyle(card, extractedArtColor) : null;
  const triggerIconMeta = card?.triggerType ? getTriggerIconMeta(card.triggerType) : null;
  const checkTypeLabel = revealMeta
    ? `${revealMeta.isDamageCheck ? 'DAMAGE' : 'DRIVE'} ${revealMeta.checkIndex}/${revealMeta.totalChecks}`
    : null;

  return (
    <div
      ref={zoneRef}
      className={`relative w-full max-w-[192px] rounded-xl border p-2 flex flex-col gap-1.5 transition-all duration-300 shadow-lg ${
        card && aura
          ? 'bg-slate-950/92'
          : isOpponent
            ? 'border-slate-400/55 bg-slate-950/75'
            : 'border-amber-400/55 bg-slate-950/80'
      }`}
      style={
        card && aura
          ? {
              borderColor: aura.borderColor,
              boxShadow: isZoomed
                ? `0 0 28px ${aura.glowRgba}, 0 0 14px ${aura.artGlowRgba}, inset 0 0 14px ${aura.artGlowRgba}`
                : `0 0 14px ${aura.glowRgba}`,
            }
          : undefined
      }
    >
      {/* Header row */}
      <div className="flex items-center justify-between gap-1">
        <span
          className={`text-[8px] font-black uppercase tracking-wider ${
            aura?.isTrigger ? 'text-white' : 'text-amber-300'
          }`}
        >
          TRIGGER ZONE
        </span>
        {checkTypeLabel ? (
          <span className="text-[8px] font-black tabular-nums px-1.5 py-0.5 rounded bg-slate-900 text-cyan-200 border border-cyan-500/40">
            {checkTypeLabel}
          </span>
        ) : (
          <span className="text-[7px] font-bold text-slate-400">แนวนอน</span>
        )}
      </div>

      {/* Horizontal Card Stage */}
      <div className="relative h-[86px] w-full rounded-lg bg-slate-900/75 border border-white/10 flex items-center justify-center overflow-visible">
        {card && aura ? (
          <div className="relative flex items-center justify-center">
            {/* Outer Trigger + Art Aura Layer */}
            {aura.isRainbow ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-xl blur-[7px] opacity-90 animate-trigger-rainbow"
                style={{
                  background:
                    'conic-gradient(from 0deg, #facc15, #f97316, #ef4444, #ec4899, #a855f7, #38bdf8, #10b981, #facc15)',
                }}
              />
            ) : (
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -inset-3 rounded-xl blur-[8px] ${
                  aura.isTrigger ? 'animate-trigger-aura' : 'opacity-65'
                }`}
                style={{
                  background: `radial-gradient(circle, ${aura.glowRgba} 0%, ${aura.artGlowRgba} 55%, transparent 80%)`,
                }}
              />
            )}

            {/* Secondary Card-Art Accent Rim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1 rounded-lg opacity-90"
              style={{
                boxShadow: `0 0 12px ${aura.artAccentColor}, inset 0 0 8px ${aura.artAccentColor}`,
                border: `1.5px solid ${aura.artAccentColor}`,
              }}
            />

            {/* Landscape Card Wrapper (92x64 visual footprint) */}
            <div
              className="relative z-10 w-[92px] h-[64px] flex items-center justify-center cursor-pointer"
              onClick={() => onInspectCard?.(card)}
              title={`${card.name} — แตะเพื่อดูรายละเอียด`}
            >
              <div className="-rotate-90 origin-center transform">
                <CardView card={card} size="sm" showPower={false} />
              </div>
            </div>

            {/* Official Trigger Symbol Overlay on Reveal */}
            {triggerIconMeta && !failedIcons[triggerIconMeta.type] && (
              <div
                className="pointer-events-none absolute -top-3 -right-5 z-20 w-10 h-10 rounded-lg bg-slate-950/90 border border-white/30 p-0.5 shadow-xl flex items-center justify-center"
                title={triggerIconMeta.label}
              >
                <img
                  src={resolveCardImageUrl(triggerIconMeta.src) ?? undefined}
                  alt={triggerIconMeta.label}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="sync"
                  className="w-full h-full object-contain drop-shadow"
                  onError={() =>
                    setFailedIcons((prev) => ({ ...prev, [triggerIconMeta.type]: true }))
                  }
                />
              </div>
            )}
          </div>
        ) : (
          <div className="w-[92px] h-[60px] rounded-md border border-dashed border-slate-600/70 flex flex-col items-center justify-center gap-0.5 bg-slate-950/50">
            <span className="text-[8px] font-bold text-slate-500">วางการ์ดแนวนอน</span>
            <span className="text-[7px] text-slate-600">ว่าง</span>
          </div>
        )}
      </div>

      {/* Card Name + Explicit Non-Hue-Only Status */}
      {card && aura ? (
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-black text-white truncate leading-tight">
              {card.name}
            </span>
          </div>

          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-1 min-w-0">
              {triggerIconMeta && !failedIcons[triggerIconMeta.type] && (
                <img
                  src={resolveCardImageUrl(triggerIconMeta.src) ?? undefined}
                  alt={triggerIconMeta.label}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="sync"
                  className="w-4 h-4 object-contain shrink-0"
                  onError={() =>
                    setFailedIcons((prev) => ({ ...prev, [triggerIconMeta.type]: true }))
                  }
                />
              )}
              <span
                className={`text-[8px] font-black px-1.5 py-0.5 rounded border truncate ${aura.badgeClass}`}
              >
                {aura.label}
              </span>
            </div>
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/50"
              style={{ backgroundColor: aura.artAccentColor }}
              title="สีออร่าตามอาร์ทการ์ด"
            />
          </div>

          <span className="text-[8px] font-bold text-slate-200 truncate leading-tight">
            {aura.subLabel}
          </span>

          {/* 1.5s Reveal Progress Bar */}
          {isZoomed && revealMeta && (
            <div className="w-full h-1 rounded-full bg-slate-800 overflow-hidden mt-0.5">
              <div
                key={revealMeta.id}
                className="h-full rounded-full animate-trigger-progress"
                style={{
                  background: aura.isRainbow
                    ? 'linear-gradient(90deg, #facc15, #ef4444, #ec4899, #38bdf8, #10b981)'
                    : `linear-gradient(90deg, ${aura.primaryColor}, ${aura.artAccentColor})`,
                }}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-5 gap-0.5 bg-slate-900/85 px-1 py-1 rounded border border-slate-800">
          {TRIGGER_LEGEND_ORDER.map((tType) => {
            const meta = TRIGGER_ICON_ASSETS[tType];
            return (
              <div key={tType} className="flex flex-col items-center justify-center gap-0.5" title={meta.label}>
                {!failedIcons[tType] ? (
                  <img
                    src={resolveCardImageUrl(meta.src) ?? undefined}
                    alt={meta.label}
                    referrerPolicy="no-referrer"
                    loading="eager"
                    decoding="sync"
                    className="w-4 h-4 object-contain"
                    onError={() => setFailedIcons((prev) => ({ ...prev, [tType]: true }))}
                  />
                ) : null}
                <span className={`text-[6px] font-black leading-none ${meta.textColorClass}`}>
                  {meta.shortLabel}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
