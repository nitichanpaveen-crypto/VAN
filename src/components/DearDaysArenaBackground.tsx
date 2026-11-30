import React, { useState, useEffect, useId } from 'react';
import { PlaymatThemeId } from '../types/game';
import { getPlaymatThemeMeta } from '../utils/playmatTheme';

interface DearDaysArenaBackgroundProps {
  theme?: PlaymatThemeId;
  rotated180?: boolean;
  hideCenterLine?: boolean;
}

export const DearDaysArenaBackground: React.FC<DearDaysArenaBackgroundProps> = React.memo(({
  theme = 'DEFAULT',
  rotated180 = false,
  hideCenterLine = true,
}) => {
  const uid = useId().replace(/:/g, '');
  const hexPatternId = `dd-hex-grid-${uid}`;
  const ddCenterLineId = `dd-center-line-${uid}`;
  const customCenterLineId = `custom-center-line-${uid}`;
  const meta = getPlaymatThemeMeta(theme);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [theme]);

  const showCustomImage = Boolean(theme !== 'DEFAULT' && meta.imageUrl && !imgFailed);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl sm:rounded-2xl"
      style={rotated180 ? { transform: 'rotate(180deg)' } : undefined}
      aria-hidden="true"
    >
      {showCustomImage && meta.imageUrl ? (
        <>
          <img
            src={meta.imageUrl}
            alt={meta.name}
            referrerPolicy="no-referrer"
            loading="eager"
            decoding="sync"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-90"
          />
          {/* Measured dark scrim so white/gold unit numbers & circles remain legible over art */}
          <div
            className="absolute inset-0"
            style={{
              background:
                theme === 'OVERLORD'
                  ? 'linear-gradient(180deg, rgba(15, 4, 6, 0.48) 0%, rgba(10, 6, 12, 0.36) 50%, rgba(12, 4, 6, 0.56) 100%)'
                  : 'linear-gradient(180deg, rgba(4, 12, 24, 0.48) 0%, rgba(3, 10, 22, 0.36) 50%, rgba(4, 12, 24, 0.56) 100%)',
            }}
          />
          {!hideCenterLine && (
            <svg
              className="absolute inset-0 w-full h-full"
              viewBox="0 0 1000 640"
              preserveAspectRatio="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id={customCenterLineId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0)" />
                  <stop offset="18%" stopColor={theme === 'OVERLORD' ? 'rgba(248, 113, 113, 0.45)' : 'rgba(56, 189, 248, 0.45)'} />
                  <stop offset="50%" stopColor={theme === 'OVERLORD' ? 'rgba(254, 202, 202, 0.85)' : 'rgba(186, 230, 253, 0.85)'} />
                  <stop offset="82%" stopColor={theme === 'OVERLORD' ? 'rgba(248, 113, 113, 0.45)' : 'rgba(56, 189, 248, 0.45)'} />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
                </linearGradient>
              </defs>
              <line x1="60" y1="320" x2="940" y2="320" stroke={`url(#${customCenterLineId})`} strokeWidth="2" />
            </svg>
          )}
        </>
      ) : (
        <>
          {/* Deep cybernetic arena base */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 80% 55% at 50% 48%, rgba(6, 42, 46, 0.72) 0%, rgba(4, 16, 28, 0.92) 55%, rgba(2, 6, 14, 0.98) 100%)',
            }}
          />

          {/* Hexagonal grid + glowing circuit traces SVG */}
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 1000 640"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Hex tile pattern matching Dear Days dark green-teal honeycomb */}
              <pattern id={hexPatternId} width="56" height="48.5" patternUnits="userSpaceOnUse">
                <polygon
                  points="14,1 42,1 55,24.25 42,47.5 14,47.5 1,24.25"
                  fill="rgba(4, 24, 22, 0.42)"
                  stroke="rgba(34, 197, 94, 0.19)"
                  strokeWidth="1.1"
                />
              </pattern>

              <linearGradient id={ddCenterLineId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(56, 189, 248, 0)" />
                <stop offset="18%" stopColor="rgba(56, 189, 248, 0.35)" />
                <stop offset="50%" stopColor="rgba(125, 211, 252, 0.8)" />
                <stop offset="82%" stopColor="rgba(56, 189, 248, 0.35)" />
                <stop offset="100%" stopColor="rgba(56, 189, 248, 0)" />
              </linearGradient>
            </defs>

            {/* Honeycomb backdrop */}
            <rect width="1000" height="640" fill={`url(#${hexPatternId})`} />

            {/* Subtle glowing circuit traces connecting Opponent side (layered strokes, zero blur filter) */}
            <g stroke="rgba(56, 189, 248, 0.14)" strokeWidth="4.2" fill="none" strokeLinecap="round">
              <path d="M 190 95 L 350 95 L 395 140" />
              <path d="M 190 175 L 365 175 L 405 140" />
              <path d="M 355 185 L 645 185" />
              <path d="M 355 88 L 645 88" />
              <path d="M 395 88 L 395 185" />
              <path d="M 500 88 L 500 288" />
              <path d="M 605 88 L 605 185" />
              <path d="M 645 110 L 740 110 L 780 90 L 920 90" />
              <path d="M 645 185 L 745 185 L 785 205 L 920 205" />
            </g>
            <g stroke="rgba(56, 189, 248, 0.38)" strokeWidth="1.4" fill="none">
              <path d="M 190 95 L 350 95 L 395 140" />
              <path d="M 190 175 L 365 175 L 405 140" />
              <path d="M 355 185 L 645 185" />
              <path d="M 355 88 L 645 88" />
              <path d="M 395 88 L 395 185" />
              <path d="M 500 88 L 500 288" />
              <path d="M 605 88 L 605 185" />
              <path d="M 645 110 L 740 110 L 780 90 L 920 90" />
              <path d="M 645 185 L 745 185 L 785 205 L 920 205" />
            </g>

            {/* Subtle glowing circuit traces connecting Player side */}
            <g stroke="rgba(103, 232, 249, 0.14)" strokeWidth="4.4" fill="none" strokeLinecap="round">
              <path d="M 90 385 L 270 385 L 345 435" />
              <path d="M 90 520 L 285 520 L 345 470" />
              <path d="M 350 420 L 650 420" />
              <path d="M 350 545 L 650 545" />
              <path d="M 395 420 L 395 545" />
              <path d="M 500 320 L 500 545" />
              <path d="M 605 420 L 605 545" />
              <path d="M 650 420 L 725 420 L 755 375 L 920 375" />
              <path d="M 650 465 L 745 465 L 920 465" />
              <path d="M 650 545 L 735 545 L 765 570 L 920 570" />
            </g>
            <g stroke="rgba(103, 232, 249, 0.45)" strokeWidth="1.5" fill="none">
              <path d="M 90 385 L 270 385 L 345 435" />
              <path d="M 90 520 L 285 520 L 345 470" />
              <path d="M 350 420 L 650 420" />
              <path d="M 350 545 L 650 545" />
              <path d="M 395 420 L 395 545" />
              <path d="M 500 320 L 500 545" />
              <path d="M 605 420 L 605 545" />
              <path d="M 650 420 L 725 420 L 755 375 L 920 375" />
              <path d="M 650 465 L 745 465 L 920 465" />
              <path d="M 650 545 L 735 545 L 765 570 L 920 570" />
            </g>

            {/* Center Horizon Clash Line */}
            {!hideCenterLine && (
              <>
                <line x1="80" y1="304" x2="920" y2="304" stroke={`url(#${ddCenterLineId})`} strokeWidth="2" />
                <circle cx="500" cy="304" r="48" fill="rgba(79, 70, 229, 0.12)" stroke="rgba(129, 140, 248, 0.35)" strokeWidth="1.5" />
              </>
            )}
          </svg>
        </>
      )}
    </div>
  );
});

interface DearDaysCircleRingProps {
  variant: 'V' | 'R' | 'G';
  owner: 'player' | 'opponent' | 'center';
  activeGlow?: boolean;
  sizeClass?: string;
}

export const DearDaysCircleRing: React.FC<DearDaysCircleRingProps> = React.memo(({
  variant,
  owner,
  activeGlow = false,
  sizeClass = 'w-16 h-16',
}) => {
  const palette =
    variant === 'G'
      ? {
          outer: '#6366f1',
          inner: '#a5b4fc',
          glow: 'rgba(99, 102, 241, 0.35)',
          bg: 'rgba(30, 27, 75, 0.65)',
          text: '#e0e7ff',
        }
      : owner === 'opponent'
        ? variant === 'V'
          ? {
              outer: '#ef4444',
              inner: '#fca5a5',
              glow: 'rgba(239, 68, 68, 0.35)',
              bg: 'rgba(69, 10, 10, 0.65)',
              text: '#fecaca',
            }
          : {
              outer: '#dc2626',
              inner: '#f87171',
              glow: 'rgba(220, 38, 38, 0.3)',
              bg: 'rgba(69, 10, 10, 0.52)',
              text: '#fca5a5',
            }
        : variant === 'V'
          ? {
              outer: '#ef4444',
              inner: '#38bdf8',
              glow: 'rgba(56, 189, 248, 0.35)',
              bg: 'rgba(15, 23, 42, 0.72)',
              text: '#fef08a',
            }
          : {
              outer: '#a3e635',
              inner: '#fde047',
              glow: 'rgba(163, 230, 53, 0.28)',
              bg: 'rgba(20, 38, 12, 0.55)',
              text: '#ecfccb',
            };

  return (
    <div className={`relative flex items-center justify-center select-none ${sizeClass}`}>
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {activeGlow && (
          <circle
            cx="50"
            cy="50"
            r="47"
            fill="none"
            stroke={palette.glow}
            strokeWidth="4"
          />
        )}
        <circle
          cx="50"
          cy="50"
          r="44"
          fill={palette.bg}
          stroke={palette.outer}
          strokeWidth="4"
          strokeDasharray="16 5"
        />
        <circle
          cx="50"
          cy="50"
          r="34"
          fill="none"
          stroke={palette.inner}
          strokeWidth="2.2"
          opacity="0.9"
        />
        <circle
          cx="50"
          cy="50"
          r="24"
          fill="rgba(2, 6, 23, 0.78)"
          stroke={palette.outer}
          strokeWidth="1.5"
          strokeDasharray="6 3"
        />
        <text
          x="50"
          y="58"
          textAnchor="middle"
          fill={palette.text}
          fontSize="26"
          fontWeight="900"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          style={{ letterSpacing: '0.02em' }}
        >
          {variant}
        </text>
      </svg>
    </div>
  );
});
