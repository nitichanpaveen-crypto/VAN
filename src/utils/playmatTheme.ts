import { PlaymatThemeId } from '../types/game';

export interface PlaymatThemeMeta {
  id: PlaymatThemeId;
  name: string;
  shortName: string;
  description: string;
  imageUrl?: string;
  accentClass: string;
}

export const PLAYMAT_THEMES: PlaymatThemeMeta[] = [
  {
    id: 'DEFAULT',
    name: 'สนาม 1 · พื้นฐานเดิม',
    shortName: 'พื้นฐาน',
    description: 'ตารางไซเบอร์ฮอโลแกรม Dear Days',
    accentClass: 'border-cyan-400 text-cyan-300 bg-cyan-500/15',
  },
  {
    id: 'OVERLORD',
    name: 'สนาม 2 · Overlord',
    shortName: 'Overlord',
    description: 'เพลย์แมต Dragonic Overlord overDress',
    imageUrl: '/assets/aistudio/playmat_th_Overload_0_70b75a56.jpg',
    accentClass: 'border-red-400 text-red-300 bg-red-500/15',
  },
  {
    id: 'BRANDT_GATE',
    name: 'สนาม 3 · Brandt Gate',
    shortName: 'Brandt Gate',
    description: 'เพลย์แมต Brandt Gate Official',
    imageUrl: '/assets/aistudio/CAW_VGV_D_playmat_5_0-scaled_bd113f16.png',
    accentClass: 'border-sky-400 text-sky-300 bg-sky-500/15',
  },
];

const STORAGE_KEY = 'vg_playmat_theme_v1';

export function loadSavedPlaymatTheme(): PlaymatThemeId {
  if (typeof window === 'undefined') return 'DEFAULT';
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === 'DEFAULT' || raw === 'OVERLORD' || raw === 'BRANDT_GATE') {
      return raw;
    }
  } catch {
    // ignore storage access issues
  }
  return 'DEFAULT';
}

export function savePlaymatTheme(themeId: PlaymatThemeId): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, themeId);
  } catch {
    // ignore
  }
}

export function getPlaymatThemeMeta(themeId: PlaymatThemeId): PlaymatThemeMeta {
  return PLAYMAT_THEMES.find((t) => t.id === themeId) || PLAYMAT_THEMES[0];
}
