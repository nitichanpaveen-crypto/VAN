import React from 'react';
import { resolveCardImageUrl } from '../utils/cardImage';

interface StatIconProps {
  className?: string;
}

const POWER_ICON_SRC = resolveCardImageUrl('/assets/aistudio/Power_Icon_917c4df9.png') ?? '/assets/aistudio/Power_Icon_917c4df9.png';
const SHIELD_ICON_SRC = resolveCardImageUrl('/assets/aistudio/Shield_Icon_eea56bec.png') ?? '/assets/aistudio/Shield_Icon_eea56bec.png';
const CRITICAL_ICON_SRC = resolveCardImageUrl('/assets/aistudio/Critical_Icon_69bc5d16.png') ?? '/assets/aistudio/Critical_Icon_69bc5d16.png';

export const PowerStatIcon: React.FC<StatIconProps> = ({ className = 'w-3.5 h-3.5' }) => (
  <img
    src={POWER_ICON_SRC}
    alt="Power"
    referrerPolicy="no-referrer"
    loading="eager"
    decoding="sync"
    className={`inline-block shrink-0 object-contain brightness-0 invert drop-shadow-[0_0_4px_rgba(251,191,36,0.75)] ${className}`}
  />
);

export const ShieldStatIcon: React.FC<StatIconProps> = ({ className = 'w-3.5 h-3.5' }) => (
  <img
    src={SHIELD_ICON_SRC}
    alt="Shield"
    referrerPolicy="no-referrer"
    loading="eager"
    decoding="sync"
    className={`inline-block shrink-0 object-contain brightness-0 invert drop-shadow-[0_0_4px_rgba(56,189,248,0.8)] ${className}`}
  />
);

interface CriticalStatIconProps extends StatIconProps {
  variant?: 'gold' | 'dark' | 'white';
}

export const CriticalStatIcon: React.FC<CriticalStatIconProps> = ({
  className = 'w-3.5 h-3.5',
  variant = 'gold',
}) => {
  const filterStyle =
    variant === 'dark'
      ? 'brightness(0)'
      : variant === 'white'
        ? 'brightness(0) invert(1)'
        : 'brightness(0) invert(1) sepia(1) saturate(8) hue-rotate(-5deg) drop-shadow(0 0 4px rgba(250,204,21,0.78))';

  return (
    <img
      src={CRITICAL_ICON_SRC}
      alt="Critical"
      referrerPolicy="no-referrer"
      loading="eager"
      decoding="sync"
      style={{ filter: filterStyle }}
      className={`inline-block shrink-0 object-contain ${className}`}
    />
  );
};
