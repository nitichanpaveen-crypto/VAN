export type PerformanceMode = 'AUTO' | 'SMOOTH' | 'HIGH';

const STORAGE_KEY = 'vg_perf_mode_v1';

export function loadPerformanceMode(): PerformanceMode {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val === 'SMOOTH' || val === 'HIGH' || val === 'AUTO') {
      return val;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'AUTO';
}

export function savePerformanceMode(mode: PerformanceMode): void {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Ignore storage access errors
  }
}

export function isMobileOrTouchViewport(): boolean {
  if (typeof window === 'undefined') return false;
  const isSmallWidth = window.innerWidth < 768;
  const isCoarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  return isSmallWidth || isCoarsePointer;
}

export function resolveEffectiveSmoothMode(mode: PerformanceMode): boolean {
  if (mode === 'SMOOTH') return true;
  if (mode === 'HIGH') return false;
  return isMobileOrTouchViewport();
}

export function applyPerformanceClass(mode: PerformanceMode): boolean {
  const isSmooth = resolveEffectiveSmoothMode(mode);
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('perf-smooth', isSmooth);
  }
  return isSmooth;
}
