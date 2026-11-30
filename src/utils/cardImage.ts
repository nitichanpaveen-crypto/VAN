import type { Card, PlayerField, RoomState } from '../types/game';

export const CARD_BACK_IMAGE_URL = '/assets/aistudio/Sleeve133__1__0e9f0883.webp';
export const RIDE_VFX_CIRCLE_URL =
  '/assets/aistudio/vanguard_circle_render_by_mastergawain-d5khrzb_1a3f8cad.png';

export const ASSET_CACHE_NAME = 'cfv-card-assets-v1';
export const ASSET_FEEDBACK_STORAGE_KEY = 'cfv_asset_cache_feedback_v1';
export const ASSET_FEEDBACK_CACHE_PATH = '/__cfv_cache_feedback__.json';

export interface AssetCacheFeedback {
  version: number;
  manifestHash: string;
  totalCount: number;
  cachedUrls: string[];
  failedUrls: string[];
  completed: boolean;
  totalBytes: number;
  updatedAt: number;
}

const loadedImageUrls = new Set<string>();
const failedImageUrls = new Set<string>();
const retainedImageElements = new Map<string, HTMLImageElement>();
const inflightImageLoads = new Map<string, Promise<void>>();
const cachedObjectUrlMap = new Map<string, string>();
const objectUrlToCanonical = new Map<string, string>();
const cachedByteSizes = new Map<string, number>();

let bgPreloadStarted = false;
let bgPreloadPaused = false;
let bgResumeCallbacks: Array<() => void> = [];
let swRegistrationAttempted = false;
let activeAssetCachePromise: Promise<Cache | null> | null = null;

export function resolveRawCardImageUrl(image?: string): string | null {
  if (!image) return null;
  const trimmed = image.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('blob:')) {
    return objectUrlToCanonical.get(trimmed) || trimmed;
  }

  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }

  return `/src/assets/images/${trimmed}`;
}

export function toCanonicalAssetUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('blob:')) {
    return objectUrlToCanonical.get(trimmed) || trimmed;
  }
  return resolveRawCardImageUrl(trimmed);
}

export function resolveCardImageUrl(image?: string): string | null {
  const canonical = resolveRawCardImageUrl(image);
  if (!canonical) return null;
  return cachedObjectUrlMap.get(canonical) || canonical;
}

export function isImageUrlPreloaded(url?: string | null): boolean {
  const canonical = toCanonicalAssetUrl(url);
  return Boolean(canonical && loadedImageUrls.has(canonical));
}

export function isImageUrlFailed(url?: string | null): boolean {
  const canonical = toCanonicalAssetUrl(url);
  return Boolean(canonical && failedImageUrls.has(canonical));
}

export function markImageUrlFailed(url?: string | null): void {
  const canonical = toCanonicalAssetUrl(url);
  if (canonical) {
    failedImageUrls.add(canonical);
  }
}

export function pauseBackgroundCardImagePreload(): void {
  bgPreloadPaused = true;
}

export function resumeBackgroundCardImagePreload(): void {
  if (!bgPreloadPaused) return;
  bgPreloadPaused = false;
  const waiters = bgResumeCallbacks;
  bgResumeCallbacks = [];
  waiters.forEach((cb) => cb());
}

export function registerAssetCacheServiceWorker(): void {
  if (
    swRegistrationAttempted ||
    typeof window === 'undefined' ||
    typeof navigator === 'undefined' ||
    !('serviceWorker' in navigator)
  ) {
    return;
  }
  swRegistrationAttempted = true;
  try {
    void navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
  } catch {
    // Ignore restricted iframe environments; Cache Storage + Blob URL fallback handles caching directly.
  }
}

function openAssetCache(): Promise<Cache | null> {
  if (typeof window === 'undefined' || !('caches' in window)) {
    return Promise.resolve(null);
  }
  if (!activeAssetCachePromise) {
    activeAssetCachePromise = window.caches
      .open(ASSET_CACHE_NAME)
      .catch(() => null);
  }
  return activeAssetCachePromise;
}

export function computeAssetManifestHash(urls: string[]): string {
  const uniqueSorted = Array.from(
    new Set(
      urls
        .map((u) => toCanonicalAssetUrl(u))
        .filter((u): u is string => Boolean(u && !u.startsWith('blob:')))
    )
  ).sort();
  const payload = uniqueSorted.join('|');
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `${uniqueSorted.length}-${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

export function readAssetCacheFeedback(): AssetCacheFeedback | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(ASSET_FEEDBACK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AssetCacheFeedback>;
    if (!parsed || typeof parsed.manifestHash !== 'string' || !Array.isArray(parsed.cachedUrls)) {
      return null;
    }
    return {
      version: typeof parsed.version === 'number' ? parsed.version : 1,
      manifestHash: parsed.manifestHash,
      totalCount: typeof parsed.totalCount === 'number' ? parsed.totalCount : parsed.cachedUrls.length,
      cachedUrls: parsed.cachedUrls.filter((u): u is string => typeof u === 'string'),
      failedUrls: Array.isArray(parsed.failedUrls)
        ? parsed.failedUrls.filter((u): u is string => typeof u === 'string')
        : [],
      completed: Boolean(parsed.completed),
      totalBytes: typeof parsed.totalBytes === 'number' ? parsed.totalBytes : 0,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

async function writeAssetCacheFeedback(feedback: AssetCacheFeedback): Promise<void> {
  const serialized = JSON.stringify(feedback);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(ASSET_FEEDBACK_STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota errors cleanly
    }
  }
  const cache = await openAssetCache();
  if (cache && typeof Response !== 'undefined') {
    try {
      await cache.put(
        ASSET_FEEDBACK_CACHE_PATH,
        new Response(serialized, {
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        })
      );
    } catch {
      // Ignore cache write errors
    }
  }
}

export function getPersistentCacheSummary(expectedUrls: string[]): {
  isComplete: boolean;
  cachedCount: number;
  totalCount: number;
  manifestHash: string;
  feedback: AssetCacheFeedback | null;
} {
  const canonicalExpected = Array.from(
    new Set(
      expectedUrls
        .map((u) => toCanonicalAssetUrl(u))
        .filter((u): u is string => Boolean(u && !u.startsWith('blob:')))
    )
  );
  const manifestHash = computeAssetManifestHash(canonicalExpected);
  const feedback = readAssetCacheFeedback();
  if (!feedback) {
    const inMemoryCount = canonicalExpected.filter((u) => loadedImageUrls.has(u)).length;
    return {
      isComplete: canonicalExpected.length > 0 && inMemoryCount >= canonicalExpected.length,
      cachedCount: inMemoryCount,
      totalCount: canonicalExpected.length,
      manifestHash,
      feedback: null,
    };
  }

  const cachedSet = new Set(feedback.cachedUrls);
  const matchedCount = canonicalExpected.filter((u) => cachedSet.has(u) || loadedImageUrls.has(u)).length;
  const isComplete =
    feedback.completed &&
    feedback.manifestHash === manifestHash &&
    canonicalExpected.length > 0 &&
    matchedCount >= canonicalExpected.length;

  return {
    isComplete,
    cachedCount: matchedCount,
    totalCount: canonicalExpected.length,
    manifestHash,
    feedback,
  };
}

function decodeImageElement(srcUrl: string, perImageTimeoutMs: number): Promise<boolean> {
  if (typeof Image === 'undefined') return Promise.resolve(true);

  return new Promise<boolean>((resolve) => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'sync';

    let settled = false;
    let decodingStarted = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const finish = (ok: boolean, canonicalKey?: string) => {
      if (settled) return;
      settled = true;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      if (ok && canonicalKey) {
        retainedImageElements.set(canonicalKey, img);
      }
      resolve(ok);
    };

    const canonicalKey = toCanonicalAssetUrl(srcUrl) || srcUrl;

    const settleAfterDecode = () => {
      if (settled || decodingStarted) return;
      decodingStarted = true;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      if (typeof img.decode === 'function') {
        void Promise.race([
          img.decode().catch(() => {}),
          new Promise<void>((res) => setTimeout(res, 1800)),
        ]).finally(() => finish(true, canonicalKey));
      } else {
        finish(true, canonicalKey);
      }
    };

    if (perImageTimeoutMs > 0) {
      timer = setTimeout(() => finish(false), perImageTimeoutMs);
    }

    img.onload = settleAfterDecode;
    img.onerror = () => finish(false);
    img.src = srcUrl;

    if (img.complete && img.naturalWidth > 0) {
      settleAfterDecode();
    }
  });
}

async function preloadSingleImageWithCache(
  url: string,
  perImageTimeoutMs: number = 20000
): Promise<{ ok: boolean; fromCache: boolean; bytes: number }> {
  const canonical = toCanonicalAssetUrl(url);
  if (!canonical) return { ok: false, fromCache: false, bytes: 0 };

  if (typeof window === 'undefined') {
    loadedImageUrls.add(canonical);
    return { ok: true, fromCache: true, bytes: 0 };
  }

  if (loadedImageUrls.has(canonical)) {
    return { ok: true, fromCache: true, bytes: cachedByteSizes.get(canonical) || 0 };
  }

  const existing = inflightImageLoads.get(canonical);
  if (existing) {
    await existing;
    return {
      ok: loadedImageUrls.has(canonical),
      fromCache: true,
      bytes: cachedByteSizes.get(canonical) || 0,
    };
  }

  let result: { ok: boolean; fromCache: boolean; bytes: number } = {
    ok: false,
    fromCache: false,
    bytes: 0,
  };

  const promise = (async () => {
    const canUseCacheFetch =
      typeof fetch === 'function' &&
      typeof URL !== 'undefined' &&
      typeof URL.createObjectURL === 'function' &&
      (canonical.startsWith('/') ||
        canonical.startsWith('http://') ||
        canonical.startsWith('https://'));

    const cache = canUseCacheFetch ? await openAssetCache() : null;

    if (cache && canUseCacheFetch) {
      try {
        const cachedMatch = await cache.match(canonical);
        if (cachedMatch && cachedMatch.ok) {
          const blob = await cachedMatch.blob();
          if (blob && blob.size > 0) {
            let blobUrl = cachedObjectUrlMap.get(canonical);
            if (!blobUrl) {
              blobUrl = URL.createObjectURL(blob);
              cachedObjectUrlMap.set(canonical, blobUrl);
              objectUrlToCanonical.set(blobUrl, canonical);
            }
            cachedByteSizes.set(canonical, blob.size);
            await decodeImageElement(blobUrl, Math.min(perImageTimeoutMs || 15000, 8000));
            failedImageUrls.delete(canonical);
            loadedImageUrls.add(canonical);
            result = { ok: true, fromCache: true, bytes: blob.size };
            return;
          } else {
            await cache.delete(canonical).catch(() => {});
          }
        }
      } catch {
        // Fall through to network fetch / Image preload
      }
    }

    if (canUseCacheFetch && cache) {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const abortTimer =
        controller && perImageTimeoutMs > 0
          ? setTimeout(() => controller.abort(), perImageTimeoutMs)
          : null;
      try {
        const response = await fetch(canonical, {
          cache: 'default',
          signal: controller?.signal,
        });
        if (abortTimer) clearTimeout(abortTimer);
        if (response && response.ok) {
          const responseToCache = response.clone();
          const blob = await response.blob();
          if (blob && blob.size > 0) {
            await cache.put(canonical, responseToCache).catch(() => {});
            let blobUrl = cachedObjectUrlMap.get(canonical);
            if (!blobUrl) {
              blobUrl = URL.createObjectURL(blob);
              cachedObjectUrlMap.set(canonical, blobUrl);
              objectUrlToCanonical.set(blobUrl, canonical);
            }
            cachedByteSizes.set(canonical, blob.size);
            await decodeImageElement(blobUrl, Math.min(perImageTimeoutMs || 15000, 8000));
            failedImageUrls.delete(canonical);
            loadedImageUrls.add(canonical);
            result = { ok: true, fromCache: false, bytes: blob.size };
            return;
          }
        }
      } catch {
        if (abortTimer) clearTimeout(abortTimer);
        // Fall through to standard Image element fallback
      }
    }

    // Fallback when Cache API / fetch is unavailable
    const imgOk = await decodeImageElement(canonical, perImageTimeoutMs);
    if (imgOk) {
      failedImageUrls.delete(canonical);
      loadedImageUrls.add(canonical);
      result = { ok: true, fromCache: false, bytes: cachedByteSizes.get(canonical) || 0 };
    } else {
      failedImageUrls.add(canonical);
      result = { ok: false, fromCache: false, bytes: 0 };
    }
  })().finally(() => {
    inflightImageLoads.delete(canonical);
  });

  inflightImageLoads.set(canonical, promise);
  await promise;
  return result;
}

function preloadSingleImage(url: string, perImageTimeoutMs: number = 20000): Promise<void> {
  return preloadSingleImageWithCache(url, perImageTimeoutMs).then(() => undefined);
}

function pushCardUrl(set: Set<string>, card?: Card | null): void {
  if (!card?.image) return;
  const url = resolveRawCardImageUrl(card.image);
  if (url) set.add(url);
}

function collectPlayerCardUrls(set: Set<string>, player?: PlayerField | null): void {
  if (!player) return;
  if (player.vanguard) {
    pushCardUrl(set, player.vanguard.card);
    pushCardUrl(set, player.vanguard.heartCard);
    pushCardUrl(set, player.vanguard.originalDressUnit);
    player.vanguard.originalDressUnits?.forEach((c) => pushCardUrl(set, c));
  }
  Object.values(player.rearguards || {}).forEach((u) => {
    if (!u) return;
    pushCardUrl(set, u.card);
    pushCardUrl(set, u.originalDressUnit);
    u.originalDressUnits?.forEach((c) => pushCardUrl(set, c));
  });
  player.deck?.forEach((c) => pushCardUrl(set, c));
  player.rideDeck?.forEach((c) => pushCardUrl(set, c));
  player.hand?.forEach((c) => pushCardUrl(set, c));
  player.soul?.forEach((c) => pushCardUrl(set, c));
  player.drop?.forEach((c) => pushCardUrl(set, c));
  player.bindZone?.forEach((c) => pushCardUrl(set, c));
  player.removedFromGameZone?.forEach((c) => pushCardUrl(set, c));
  player.orderZone?.forEach((c) => pushCardUrl(set, c));
  player.gZone?.forEach((c) => pushCardUrl(set, c));
  player.crestZone?.forEach((c) => pushCardUrl(set, c));
  player.crestDeck?.forEach((c) => pushCardUrl(set, c));
  player.activeCrests?.forEach((c) => pushCardUrl(set, c));
  pushCardUrl(set, player.activeCrest);
  player.markerDeck?.forEach((c) => pushCardUrl(set, c));
  Object.values(player.rcMarkers || {}).forEach((cards) =>
    cards?.forEach((c) => pushCardUrl(set, c))
  );
  player.damage?.forEach((d) => pushCardUrl(set, d.card));
  player.guardianZone?.forEach((c) => pushCardUrl(set, c));
  pushCardUrl(set, player.triggerZone);
}

export function collectPlayerSpecificImageUrls(
  player?: PlayerField | null,
  extraUrls: string[] = []
): string[] {
  const urls = new Set<string>();
  urls.add(CARD_BACK_IMAGE_URL);
  urls.add(RIDE_VFX_CIRCLE_URL);
  extraUrls.forEach((u) => {
    const resolved = toCanonicalAssetUrl(u);
    if (resolved) urls.add(resolved);
  });
  collectPlayerCardUrls(urls, player);
  return Array.from(urls);
}

export function collectMatchImageUrls(roomState: RoomState, extraUrls: string[] = []): string[] {
  const urls = new Set<string>();
  urls.add(CARD_BACK_IMAGE_URL);
  urls.add(RIDE_VFX_CIRCLE_URL);
  extraUrls.forEach((u) => {
    const resolved = toCanonicalAssetUrl(u);
    if (resolved) urls.add(resolved);
  });
  Object.values(roomState.players || {}).forEach((p) => collectPlayerCardUrls(urls, p));
  return Array.from(urls);
}

export function collectAllGameAssetUrls(cards: Card[], extraUrls: string[] = []): string[] {
  const urls = new Set<string>();
  urls.add(CARD_BACK_IMAGE_URL);
  urls.add(RIDE_VFX_CIRCLE_URL);
  extraUrls.forEach((u) => {
    const resolved = toCanonicalAssetUrl(u);
    if (resolved) urls.add(resolved);
  });
  cards.forEach((c) => pushCardUrl(urls, c));
  return Array.from(urls);
}

export async function hydrateOrCacheAllGameAssets(
  urls: string[],
  options?: {
    concurrency?: number;
    perImageTimeoutMs?: number;
    onProgress?: (progress: {
      loaded: number;
      total: number;
      cachedHits: number;
      downloaded: number;
      bytes: number;
    }) => void;
  }
): Promise<AssetCacheFeedback> {
  registerAssetCacheServiceWorker();

  const uniqueUrls = Array.from(
    new Set(
      urls
        .map((u) => toCanonicalAssetUrl(u))
        .filter((u): u is string => Boolean(u && !u.startsWith('blob:')))
    )
  );
  const total = uniqueUrls.length;
  const manifestHash = computeAssetManifestHash(uniqueUrls);

  const cachedUrlsSet = new Set<string>();
  const failedUrlsSet = new Set<string>();
  let cachedHits = 0;
  let downloaded = 0;
  let totalBytes = 0;

  const alreadyLoaded = uniqueUrls.filter((u) => loadedImageUrls.has(u));
  const pending = uniqueUrls.filter((u) => !loadedImageUrls.has(u));

  alreadyLoaded.forEach((u) => {
    cachedUrlsSet.add(u);
    cachedHits++;
    totalBytes += cachedByteSizes.get(u) || 0;
  });

  const emit = () => {
    options?.onProgress?.({
      loaded: cachedUrlsSet.size + failedUrlsSet.size,
      total,
      cachedHits,
      downloaded,
      bytes: totalBytes,
    });
  };

  emit();

  if (pending.length > 0) {
    const concurrency = Math.max(1, options?.concurrency ?? 10);
    const perImgTimeout = options?.perImageTimeoutMs ?? 25000;
    let cursor = 0;

    const workers = Array.from({ length: Math.min(concurrency, pending.length) }, async () => {
      while (cursor < pending.length) {
        const idx = cursor++;
        const url = pending[idx];
        const res = await preloadSingleImageWithCache(url, perImgTimeout);
        if (res.ok) {
          cachedUrlsSet.add(url);
          if (res.fromCache) cachedHits++;
          else downloaded++;
          totalBytes += res.bytes;
        } else {
          failedUrlsSet.add(url);
        }
        emit();
      }
    });

    await Promise.all(workers);
  }

  const feedback: AssetCacheFeedback = {
    version: 1,
    manifestHash,
    totalCount: total,
    cachedUrls: Array.from(cachedUrlsSet),
    failedUrls: Array.from(failedUrlsSet),
    completed: total > 0 && cachedUrlsSet.size >= total && failedUrlsSet.size === 0,
    totalBytes,
    updatedAt: Date.now(),
  };

  await writeAssetCacheFeedback(feedback);
  return feedback;
}

export async function preloadImageUrls(
  urls: string[],
  options?: {
    timeoutMs?: number;
    perImageTimeoutMs?: number;
    concurrency?: number;
    onProgress?: (loaded: number, total: number) => void;
  }
): Promise<void> {
  const uniqueUrls = Array.from(
    new Set(urls.map((u) => toCanonicalAssetUrl(u)).filter((u): u is string => Boolean(u)))
  );
  const pending = uniqueUrls.filter((u) => !loadedImageUrls.has(u));
  const total = uniqueUrls.length;
  let completed = total - pending.length;
  options?.onProgress?.(completed, total);

  if (pending.length === 0) return;

  const concurrency = Math.max(1, options?.concurrency ?? 10);
  const perImgTimeout = options?.perImageTimeoutMs ?? 1400;
  let cursor = 0;
  let cancelled = false;

  const workers = Array.from({ length: Math.min(concurrency, pending.length) }, async () => {
    while (cursor < pending.length && !cancelled) {
      const idx = cursor++;
      const url = pending[idx];
      await preloadSingleImage(url, perImgTimeout);
      if (!cancelled) {
        completed++;
        options?.onProgress?.(Math.min(completed, total), total);
      }
    }
  });

  const allDone = Promise.all(workers).then(() => undefined);
  const timeoutMs = options?.timeoutMs ?? 0;
  if (timeoutMs > 0) {
    await Promise.race([
      allDone,
      new Promise<void>((resolve) =>
        setTimeout(() => {
          cancelled = true;
          resolve();
        }, timeoutMs)
      ),
    ]);
  } else {
    await allDone;
  }
}

export async function preloadMatchSidesImageUrls(
  myUrls: string[],
  oppUrls: string[],
  options?: {
    timeoutMs?: number;
    perImageTimeoutMs?: number;
    concurrency?: number;
    allGameUrls?: string[];
    onProgress?: (progress: {
      myLoaded: number;
      myTotal: number;
      oppLoaded: number;
      oppTotal: number;
      allLoaded: number;
      allTotal: number;
    }) => void;
  }
): Promise<void> {
  const myUnique = Array.from(
    new Set(myUrls.map((u) => toCanonicalAssetUrl(u)).filter((u): u is string => Boolean(u)))
  );
  const oppUnique = Array.from(
    new Set(oppUrls.map((u) => toCanonicalAssetUrl(u)).filter((u): u is string => Boolean(u)))
  );
  const extraUnique = Array.from(
    new Set(
      (options?.allGameUrls || [])
        .map((u) => toCanonicalAssetUrl(u))
        .filter((u): u is string => Boolean(u))
    )
  );
  const mySet = new Set(myUnique);
  const oppSet = new Set(oppUnique);
  const allUnique = Array.from(new Set([...myUnique, ...oppUnique, ...extraUnique]));

  const settledUrls = new Set<string>(allUnique.filter((u) => loadedImageUrls.has(u)));
  const pendingRaw = allUnique.filter((u) => !settledUrls.has(u));
  // Prioritize current match cards first, then remaining game cards
  const matchSet = new Set([...myUnique, ...oppUnique]);
  const pending = [
    ...pendingRaw.filter((u) => inflightImageLoads.has(u)),
    ...pendingRaw.filter((u) => !inflightImageLoads.has(u) && matchSet.has(u)),
    ...pendingRaw.filter((u) => !inflightImageLoads.has(u) && !matchSet.has(u)),
  ];

  const emitProgress = () => {
    let myLoaded = 0;
    mySet.forEach((u) => {
      if (settledUrls.has(u)) myLoaded++;
    });
    let oppLoaded = 0;
    oppSet.forEach((u) => {
      if (settledUrls.has(u)) oppLoaded++;
    });
    options?.onProgress?.({
      myLoaded,
      myTotal: myUnique.length,
      oppLoaded,
      oppTotal: oppUnique.length,
      allLoaded: settledUrls.size,
      allTotal: allUnique.length,
    });
  };

  emitProgress();
  if (pending.length === 0) return;

  const concurrency = Math.max(1, options?.concurrency ?? 10);
  const perImgTimeout = options?.perImageTimeoutMs ?? 25000;
  let cursor = 0;
  let finished = false;

  const workers = Array.from({ length: Math.min(concurrency, pending.length) }, async () => {
    while (cursor < pending.length && !finished) {
      const idx = cursor++;
      const url = pending[idx];
      await preloadSingleImage(url, perImgTimeout);
      if (!finished) {
        settledUrls.add(url);
        emitProgress();
      }
    }
  });

  const allDone = Promise.all(workers).then(() => {
    finished = true;
  });

  const timeoutMs = options?.timeoutMs ?? 0;
  if (timeoutMs > 0) {
    await Promise.race([
      allDone,
      new Promise<void>((resolve) =>
        setTimeout(() => {
          finished = true;
          resolve();
        }, timeoutMs)
      ),
    ]);
  } else {
    await allDone;
  }

  // Persist updated feedback manifest whenever all catalog assets were included
  if (extraUnique.length > 0 && settledUrls.size >= allUnique.length) {
    const manifestHash = computeAssetManifestHash(allUnique);
    const totalBytes = allUnique.reduce((acc, u) => acc + (cachedByteSizes.get(u) || 0), 0);
    void writeAssetCacheFeedback({
      version: 1,
      manifestHash,
      totalCount: allUnique.length,
      cachedUrls: allUnique.filter((u) => loadedImageUrls.has(u)),
      failedUrls: allUnique.filter((u) => failedImageUrls.has(u)),
      completed: allUnique.every((u) => loadedImageUrls.has(u)),
      totalBytes,
      updatedAt: Date.now(),
    });
  }
}

function waitUntilBackgroundResumed(): Promise<void> {
  if (!bgPreloadPaused) return Promise.resolve();
  return new Promise<void>((resolve) => {
    bgResumeCallbacks.push(resolve);
  });
}

export function startBackgroundCardImagePreload(urls: string[]): void {
  if (bgPreloadStarted || typeof window === 'undefined') return;
  bgPreloadStarted = true;
  registerAssetCacheServiceWorker();

  const queue = Array.from(
    new Set(urls.map((u) => toCanonicalAssetUrl(u)).filter((u): u is string => Boolean(u)))
  ).filter((u) => !loadedImageUrls.has(u));
  if (queue.length === 0) return;

  const CONCURRENCY = 6;
  let cursor = 0;

  const runWorker = async () => {
    while (cursor < queue.length) {
      if (bgPreloadPaused) {
        await waitUntilBackgroundResumed();
        continue;
      }
      const idx = cursor++;
      const url = queue[idx];
      if (!url || loadedImageUrls.has(url)) continue;
      await preloadSingleImage(url, 15000);
    }
  };

  setTimeout(() => {
    const workerCount = Math.min(CONCURRENCY, queue.length);
    for (let i = 0; i < workerCount; i++) {
      void runWorker();
    }
  }, 60);
}
