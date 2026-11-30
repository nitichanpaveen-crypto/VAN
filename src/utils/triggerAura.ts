import { Card, TriggerType } from '../types/game';
import { resolveCardImageUrl } from './cardImage';

export interface TriggerAuraStyle {
  primaryColor: string;
  secondaryColor: string;
  artAccentColor: string;
  glowRgba: string;
  artGlowRgba: string;
  badgeClass: string;
  borderColor: string;
  label: string;
  subLabel: string;
  isRainbow: boolean;
  isTrigger: boolean;
}

const TAILWIND_COLOR_HEX: Record<string, string> = {
  amber: '#f59e0b',
  yellow: '#facc15',
  orange: '#f97316',
  red: '#ef4444',
  rose: '#f43f5e',
  pink: '#ec4899',
  purple: '#a855f7',
  violet: '#8b5cf6',
  indigo: '#6366f1',
  blue: '#3b82f6',
  sky: '#38bdf8',
  cyan: '#06b6d4',
  teal: '#14b8a6',
  emerald: '#10b981',
  green: '#22c55e',
  lime: '#84cc16',
  slate: '#64748b',
  stone: '#78716c',
};

const NATION_FALLBACK_COLOR: Record<string, string> = {
  'Dragon Empire': '#ef4444',
  'Dark States': '#a855f7',
  'Keter Sanctuary': '#facc15',
  'Brandt Gate': '#38bdf8',
  Stoicheia: '#10b981',
  'Lyrical Monasterio': '#fb7185',
  None: '#f59e0b',
};

const artColorCache = new Map<string, string>();
const artExtractionInFlight = new Map<string, Promise<string | null>>();

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(250, 204, 21, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getFallbackArtAccentColor(card: Card): string {
  if (card.artPlaceholderGradient) {
    const tokens = card.artPlaceholderGradient.split(/\s+/);
    // Prefer "via-" or "from-" vibrant color tokens
    const ordered = [
      ...tokens.filter((t) => t.startsWith('via-')),
      ...tokens.filter((t) => t.startsWith('from-')),
      ...tokens.filter((t) => t.startsWith('to-')),
    ];
    for (const token of ordered) {
      const colorName = token.replace(/^(from|via|to)-/, '').split('-')[0];
      if (colorName && TAILWIND_COLOR_HEX[colorName] && colorName !== 'slate' && colorName !== 'stone') {
        return TAILWIND_COLOR_HEX[colorName];
      }
    }
  }
  return NATION_FALLBACK_COLOR[card.nation] || '#38bdf8';
}

/**
 * Extracts a vibrant accent color from a card's artwork image on a tiny canvas.
 * Falls back cleanly in SSR / Node / CORS / missing image environments.
 */
export function extractCardArtColor(card: Card): Promise<string> {
  const fallback = getFallbackArtAccentColor(card);
  const imageUrl = resolveCardImageUrl(card.image);
  if (!imageUrl || typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(fallback);
  }

  const cached = artColorCache.get(imageUrl);
  if (cached) return Promise.resolve(cached);

  const existing = artExtractionInFlight.get(imageUrl);
  if (existing) {
    return existing.then((res) => res || fallback);
  }

  const promise = new Promise<string | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 24;
        canvas.height = 24;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, 24, 24);
        const data = ctx.getImageData(0, 0, 24, 24).data;

        let bestR = 0;
        let bestG = 0;
        let bestB = 0;
        let bestScore = -1;

        // Sample center artwork area (avoid dark outer card borders)
        for (let y = 3; y < 18; y++) {
          for (let x = 3; x < 21; x++) {
            const idx = (y * 24 + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);
            const saturation = max === 0 ? 0 : (max - min) / max;
            const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

            // Favor saturated mid-bright hues over black/white borders
            if (luminance < 0.15 || luminance > 0.92) continue;
            const score = saturation * 2.2 + (1 - Math.abs(luminance - 0.55));
            if (score > bestScore) {
              bestScore = score;
              bestR = r;
              bestG = g;
              bestB = b;
            }
          }
        }

        if (bestScore > 0.25) {
          const hex = `#${[bestR, bestG, bestB].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
          artColorCache.set(imageUrl, hex);
          resolve(hex);
        } else {
          resolve(null);
        }
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imageUrl;
  }).finally(() => {
    artExtractionInFlight.delete(imageUrl);
  });

  artExtractionInFlight.set(imageUrl, promise);
  return promise.then((res) => res || fallback);
}

export function resolveTriggerAuraStyle(card: Card, extractedArtColor?: string): TriggerAuraStyle {
  const artAccentColor = extractedArtColor || getFallbackArtAccentColor(card);
  const triggerType: TriggerType | undefined = card.triggerType;

  if (!triggerType) {
    return {
      primaryColor: '#38bdf8',
      secondaryColor: '#0ea5e9',
      artAccentColor,
      glowRgba: 'rgba(56, 189, 248, 0.55)',
      artGlowRgba: hexToRgba(artAccentColor, 0.45),
      badgeClass: 'bg-sky-500/25 text-sky-200 border-sky-400/50',
      borderColor: '#38bdf8',
      label: 'NORMAL CHECK',
      subLabel: `G${card.grade} Normal Unit`,
      isRainbow: false,
      isTrigger: false,
    };
  }

  switch (triggerType) {
    case 'CRITICAL':
      return {
        primaryColor: '#facc15',
        secondaryColor: '#f59e0b',
        artAccentColor,
        glowRgba: 'rgba(250, 204, 21, 0.9)',
        artGlowRgba: hexToRgba(artAccentColor, 0.72),
        badgeClass: 'bg-amber-400 text-slate-950 border-yellow-200',
        borderColor: '#facc15',
        label: 'CRITICAL TRIGGER',
        subLabel: '+10,000 Power · +1 Critical',
        isRainbow: false,
        isTrigger: true,
      };
    case 'FRONT':
      return {
        primaryColor: '#ef4444',
        secondaryColor: '#e11d48',
        artAccentColor,
        glowRgba: 'rgba(239, 68, 68, 0.9)',
        artGlowRgba: hexToRgba(artAccentColor, 0.72),
        badgeClass: 'bg-red-500 text-white border-rose-300',
        borderColor: '#ef4444',
        label: 'FRONT TRIGGER',
        subLabel: '+10,000 Power แถวหน้าทั้งหมด',
        isRainbow: false,
        isTrigger: true,
      };
    case 'DRAW':
      return {
        primaryColor: '#f97316',
        secondaryColor: '#fb923c',
        artAccentColor,
        glowRgba: 'rgba(249, 115, 22, 0.9)',
        artGlowRgba: hexToRgba(artAccentColor, 0.72),
        badgeClass: 'bg-orange-500 text-slate-950 border-orange-200',
        borderColor: '#f97316',
        label: 'DRAW TRIGGER',
        subLabel: '+10,000 Power · จั่วการ์ด 1 ใบ',
        isRainbow: false,
        isTrigger: true,
      };
    case 'HEAL':
      return {
        primaryColor: '#10b981',
        secondaryColor: '#34d399',
        artAccentColor,
        glowRgba: 'rgba(16, 185, 129, 0.9)',
        artGlowRgba: hexToRgba(artAccentColor, 0.72),
        badgeClass: 'bg-emerald-500 text-slate-950 border-emerald-200',
        borderColor: '#10b981',
        label: 'HEAL TRIGGER',
        subLabel: '+10,000 Power · Heal 1 Damage',
        isRainbow: false,
        isTrigger: true,
      };
    case 'OVER':
      return {
        primaryColor: '#facc15',
        secondaryColor: '#ec4899',
        artAccentColor,
        glowRgba: 'rgba(244, 114, 182, 0.92)',
        artGlowRgba: hexToRgba(artAccentColor, 0.8),
        badgeClass: 'bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 text-slate-950 border-white',
        borderColor: '#fde047',
        label: 'OVER TRIGGER',
        subLabel: '+100,000,000 Power · Draw 1',
        isRainbow: true,
        isTrigger: true,
      };
  }
}

export interface TriggerIconMeta {
  type: TriggerType;
  src: string;
  label: string;
  shortLabel: string;
  textColorClass: string;
}

export const TRIGGER_ICON_ASSETS: Record<TriggerType, TriggerIconMeta> = {
  CRITICAL: {
    type: 'CRITICAL',
    src: '/assets/aistudio/CriticalTrigV_27096bc2.webp',
    label: 'CRITICAL TRIGGER',
    shortLabel: 'CRIT',
    textColorClass: 'text-yellow-400',
  },
  FRONT: {
    type: 'FRONT',
    src: '/assets/aistudio/FrontTrig_cae55d31.webp',
    label: 'FRONT TRIGGER',
    shortLabel: 'FRONT',
    textColorClass: 'text-rose-400',
  },
  DRAW: {
    type: 'DRAW',
    src: '/assets/aistudio/DrawTrigV_8f7543ce.webp',
    label: 'DRAW TRIGGER',
    shortLabel: 'DRAW',
    textColorClass: 'text-orange-400',
  },
  HEAL: {
    type: 'HEAL',
    src: '/assets/aistudio/HealTrigV_092dd914.webp',
    label: 'HEAL TRIGGER',
    shortLabel: 'HEAL',
    textColorClass: 'text-emerald-400',
  },
  OVER: {
    type: 'OVER',
    src: '/assets/aistudio/OverTrigger-icon_1978f739.webp',
    label: 'OVER TRIGGER',
    shortLabel: 'OVER',
    textColorClass: 'text-amber-300',
  },
};

export function getTriggerIconMeta(triggerType?: TriggerType | null): TriggerIconMeta | null {
  if (!triggerType) return null;
  return TRIGGER_ICON_ASSETS[triggerType] || null;
}

