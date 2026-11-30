/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { RoomState, GameAction, SocketMessage, BotDifficulty, PlaymatThemeId, CustomDeck } from './types/game';
import { createInitialRoom, createTestModeRoom, applyGameAction, hasAnyIndividualSkillPrompt, logEvent } from './utils/gameLogic';
import { getBotAction, isBotCallAction, recordBotMatchResult } from './utils/botAi';
import { PREBUILT_DECKS } from './data/decks';
import {
  getCustomDeckById,
  loadLastSelectedDeckId,
  saveLastSelectedDeckId,
  loadSavedDecks,
  loadSavedBotDecks,
} from './utils/deckStorage';
import { PLAYMAT_THEMES, getPlaymatThemeMeta, loadSavedPlaymatTheme, savePlaymatTheme } from './utils/playmatTheme';
import {
  PerformanceMode,
  loadPerformanceMode,
  savePerformanceMode,
  applyPerformanceClass,
} from './utils/performanceMode';
import { Lobby } from './components/Lobby';
import { QuickManual } from './components/QuickManual';
import { DeckBuilder } from './components/DeckBuilder';
import { PlaymatCustomizeView } from './components/PlaymatCustomizeView';
import { PlaymatField } from './components/PlaymatField';
import { MulliganModal } from './components/MulliganModal';
import { CoinTossModal } from './components/CoinTossModal';
import { MatchVsLoadingScreen } from './components/MatchVsLoadingScreen';
import { InitialAssetLoadingScreen } from './components/InitialAssetLoadingScreen';
import { soundFx } from './utils/sound';
import { CARD_DATABASE } from './data/cards';
import { TRIGGER_ICON_ASSETS } from './utils/triggerAura';
import {
  CARD_BACK_IMAGE_URL,
  RIDE_VFX_CIRCLE_URL,
  collectAllGameAssetUrls,
  collectMatchImageUrls,
  collectPlayerSpecificImageUrls,
  getPersistentCacheSummary,
  hydrateOrCacheAllGameAssets,
  isImageUrlPreloaded,
  pauseBackgroundCardImagePreload,
  preloadImageUrls,
  preloadMatchSidesImageUrls,
  registerAssetCacheServiceWorker,
  resolveCardImageUrl,
  resumeBackgroundCardImagePreload,
} from './utils/cardImage';

type AppScreen = 'LOBBY' | 'MANUAL' | 'DECK_BUILDER' | 'CUSTOMIZE' | 'MATCH';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  onResetMatch: () => void;
  onAutoRecover?: (message: string) => void;
  onSanitizeRecover?: (message: string) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
  consecutiveCount: number;
  lastErrorAt: number;
}

class AppErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '', consecutiveCount: 0, lastErrorAt: 0 };
  }

  static getDerivedStateFromError(err: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      message: err?.message || 'เกิดข้อผิดพลาดระหว่างการเล่น',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Match UI error:', error, info);
    const now = Date.now();
    const isRapidRepeat = now - this.state.lastErrorAt < 2500;
    const nextConsecutive = isRapidRepeat ? this.state.consecutiveCount + 1 : 1;
    const msg = error?.message || 'เกิดข้อผิดพลาดระหว่างการเล่น';

    if (nextConsecutive === 1) {
      this.props.onAutoRecover?.(msg);
      this.setState({
        hasError: false,
        message: '',
        consecutiveCount: nextConsecutive,
        lastErrorAt: now,
      });
    } else if (nextConsecutive === 2) {
      this.props.onSanitizeRecover?.(msg);
      this.setState({
        hasError: false,
        message: '',
        consecutiveCount: nextConsecutive,
        lastErrorAt: now,
      });
    } else {
      this.setState({
        consecutiveCount: nextConsecutive,
        lastErrorAt: now,
      });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-slate-900 border border-rose-500/50 p-6 shadow-2xl space-y-4 text-center">
            <h2 className="text-lg font-bold text-rose-300">เกิดข้อผิดพลาดระหว่างการเล่น</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              ระบบตรวจพบปัญหาชั่วคราว ({this.state.message}) คุณสามารถกู้คืนแมตเดิมหรือกลับหน้าแรกได้ทันที
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  this.props.onSanitizeRecover?.(this.state.message);
                  this.setState({ hasError: false, message: '', consecutiveCount: 0, lastErrorAt: 0 });
                }}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold cursor-pointer"
              >
                กู้คืนแมตเดิม
              </button>
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '', consecutiveCount: 0, lastErrorAt: 0 });
                  this.props.onResetMatch();
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
              >
                กลับหน้าแรก
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppContent({
  handlersRef,
}: {
  handlersRef: React.MutableRefObject<{
    onResetMatch: () => void;
    onAutoRecover: (detail: string) => void;
    onSanitizeRecover: (detail: string) => void;
  }>;
}) {
  const initialInviteRoomCode = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams(window.location.search);
    const code = (params.get('room') || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 12);
    return code;
  }, []);

  // Start on MANUAL unless a ?room=VG-XXXX invite link was opened
  const [currentScreen, setCurrentScreen] = useState<AppScreen>(() =>
    initialInviteRoomCode ? 'LOBBY' : 'MANUAL'
  );
  const [gameMode, setGameMode] = useState<'LOBBY' | 'SOLO_BOT' | 'SOLO_TEST' | 'MULTIPLAYER'>('LOBBY');
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [myPlayerId, setMyPlayerId] = useState<string>('p1');
  const [waitingRoomCode, setWaitingRoomCode] = useState<string | null>(null);
  const [onlineConnecting, setOnlineConnecting] = useState<boolean>(false);
  const [isReconnecting, setIsReconnecting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [recoveryNotice, setRecoveryNotice] = useState<string | null>(null);
  const [showCoinToss, setShowCoinToss] = useState<boolean>(false);
  const [playmatTheme, setPlaymatTheme] = useState<PlaymatThemeId>(() => loadSavedPlaymatTheme());
  const [performanceMode, setPerformanceMode] = useState<PerformanceMode>(() => loadPerformanceMode());
  const [deckBuilderInitialRole, setDeckBuilderInitialRole] = useState<'PLAYER' | 'BOT'>('PLAYER');
  const [lastSoloConfig, setLastSoloConfig] = useState<{
    deckId: string;
    botDeckId: string;
    botDifficulty: BotDifficulty;
    botCustomDeck?: CustomDeck;
  }>(() => ({
    deckId: loadLastSelectedDeckId() || PREBUILT_DECKS[0].id,
    botDeckId: 'deck-valstrax',
    botDifficulty: 'NORMAL',
  }));
  const [lastTestDeck, setLastTestDeck] = useState<{ deckId: string; customDeck?: CustomDeck } | null>(null);
  const allGameAssetUrls = useMemo(() => {
    const playmatUrls = PLAYMAT_THEMES.map((t) => t.imageUrl).filter(
      (u): u is string => Boolean(u)
    );
    const triggerUrls = Object.values(TRIGGER_ICON_ASSETS).map((m) => m.src);
    const statIconUrls = [
      '/assets/aistudio/Power_Icon_917c4df9.png',
      '/assets/aistudio/Shield_Icon_eea56bec.png',
      '/assets/aistudio/Critical_Icon_69bc5d16.png',
    ];
    return collectAllGameAssetUrls(Object.values(CARD_DATABASE), [
      ...playmatUrls,
      ...triggerUrls,
      ...statIconUrls,
    ]);
  }, []);
  const initialCacheCheck = useMemo(
    () => getPersistentCacheSummary(allGameAssetUrls),
    [allGameAssetUrls]
  );
  const [initialAssetLoadState, setInitialAssetLoadState] = useState<{
    loaded: number;
    total: number;
    cachedHits: number;
    downloaded: number;
    bytes: number;
    phase: 'LOADING' | 'READY' | 'FADING_OUT';
  } | null>(() =>
    initialCacheCheck.isComplete
      ? null
      : {
          loaded: initialCacheCheck.cachedCount,
          total: initialCacheCheck.totalCount,
          cachedHits: initialCacheCheck.cachedCount,
          downloaded: 0,
          bytes: 0,
          phase: 'LOADING',
        }
  );
  const [vsLoadState, setVsLoadState] = useState<{
    seq: number;
    mode: 'SOLO_BOT' | 'SOLO_TEST' | 'MULTIPLAYER';
    myPlayerId: string;
    roomState: RoomState;
    withCoinToss: boolean;
    myLoaded: number;
    myTotal: number;
    oppLoaded: number;
    oppTotal: number;
    allLoaded: number;
    allTotal: number;
    loadedFromCache: boolean;
    playmatName: string;
    playmatUrl: string | null;
    playmatLoaded: boolean;
    phase: 'LOADING' | 'READY' | 'FADING_OUT';
  } | null>(null);
  const vsLoadStateRef = useRef<typeof vsLoadState>(null);
  vsLoadStateRef.current = vsLoadState;
  const matchPreloadSeqRef = useRef<number>(0);
  const vsLoadTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const vsLoadRafRef = useRef<number | null>(null);
  const prevGuardMetaRef = useRef<{
    attackKey: string | null;
    gcLen: number;
    sentinel: boolean;
    guardedAt: number;
    guardUntilMs: number;
    attackStartedAt: number;
    prevStep: string | null;
    vivaceFadeUntilMs: number;
  }>({
    attackKey: null,
    gcLen: 0,
    sentinel: false,
    guardedAt: 0,
    guardUntilMs: 0,
    attackStartedAt: 0,
    prevStep: null,
    vivaceFadeUntilMs: 0,
  });

  const clearVsLoadTimers = () => {
    vsLoadTimersRef.current.forEach((t) => clearTimeout(t));
    vsLoadTimersRef.current.clear();
    if (vsLoadRafRef.current !== null) {
      cancelAnimationFrame(vsLoadRafRef.current);
      vsLoadRafRef.current = null;
    }
  };

  useEffect(() => {
    registerAssetCacheServiceWorker();
    let cancelled = false;
    let readyTimer: ReturnType<typeof setTimeout> | null = null;
    let fadeTimer: ReturnType<typeof setTimeout> | null = null;

    // Order active playmat + last-selected/custom decks first so immediate screens render fastest
    const activePlaymatUrl = getPlaymatThemeMeta(playmatTheme).imageUrl;
    const prioritizedSet = new Set<string>([
      CARD_BACK_IMAGE_URL,
      RIDE_VFX_CIRCLE_URL,
      ...(activePlaymatUrl ? [activePlaymatUrl] : []),
    ]);
    const pushCardId = (cardId?: string) => {
      if (!cardId) return;
      const card = CARD_DATABASE[cardId];
      if (card?.image) prioritizedSet.add(card.image);
    };
    const lastDeckId = loadLastSelectedDeckId();
    const lastPrebuilt = PREBUILT_DECKS.find((d) => d.id === lastDeckId) || PREBUILT_DECKS[0];
    if (lastPrebuilt) {
      lastPrebuilt.rideDeckCardIds.forEach(pushCardId);
      lastPrebuilt.mainDeckCardIds.forEach(pushCardId);
      lastPrebuilt.gDeckCardIds?.forEach(pushCardId);
      lastPrebuilt.crestCardIds?.forEach(pushCardId);
      lastPrebuilt.markerCardIds?.forEach(pushCardId);
    }
    [...loadSavedDecks(), ...loadSavedBotDecks()].forEach((cd) => {
      cd.rideDeckCardIds.forEach(pushCardId);
      cd.mainDeckCardIds.forEach(pushCardId);
      cd.gDeckCardIds?.forEach(pushCardId);
      cd.crestCardIds?.forEach(pushCardId);
      cd.markerCardIds?.forEach(pushCardId);
      cd.tokenCardIds?.forEach(pushCardId);
    });
    allGameAssetUrls.forEach((u) => prioritizedSet.add(u));
    const orderedUrls = Array.from(prioritizedSet);

    void hydrateOrCacheAllGameAssets(orderedUrls, {
      concurrency: 10,
      perImageTimeoutMs: 25000,
      onProgress: ({ loaded, total, cachedHits, downloaded, bytes }) => {
        if (cancelled) return;
        setInitialAssetLoadState((prev) =>
          prev ? { ...prev, loaded, total, cachedHits, downloaded, bytes } : prev
        );
      },
    }).then((feedback) => {
      if (cancelled) return;
      setInitialAssetLoadState((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          loaded: feedback.totalCount,
          total: feedback.totalCount,
          bytes: feedback.totalBytes,
          phase: 'READY',
        };
      });
      readyTimer = setTimeout(() => {
        if (cancelled) return;
        setInitialAssetLoadState((prev) => (prev ? { ...prev, phase: 'FADING_OUT' } : null));
        fadeTimer = setTimeout(() => {
          if (cancelled) return;
          setInitialAssetLoadState(null);
        }, 320);
      }, 320);
    });

    return () => {
      cancelled = true;
      if (readyTimer) clearTimeout(readyTimer);
      if (fadeTimer) clearTimeout(fadeTimer);
    };
  }, [allGameAssetUrls]);

  const enterMatchWithPreload = (
    initialRoom: RoomState,
    mode: 'SOLO_BOT' | 'SOLO_TEST' | 'MULTIPLAYER',
    playerId: string,
    withCoinToss: boolean
  ) => {
    const seq = ++matchPreloadSeqRef.current;
    clearVsLoadTimers();

    const activePlaymatMeta = getPlaymatThemeMeta(playmatTheme);
    const activePlaymatUrl = resolveCardImageUrl(activePlaymatMeta.imageUrl);
    const triggerUrls = Object.values(TRIGGER_ICON_ASSETS).map((m) => m.src);
    const tokenAndMarkerUrls = Object.values(CARD_DATABASE)
      .filter((c) => c.cardType === 'TOKEN_UNIT' || c.cardType === 'MARKER')
      .map((c) => c.image)
      .filter((img): img is string => Boolean(img));
    const extraPreloadUrls = [
      ...(activePlaymatUrl ? [activePlaymatUrl] : []),
      ...triggerUrls,
      ...tokenAndMarkerUrls,
    ];

    // Card Test (Sandbox) enters immediately once the active playmat is already cached
    if (mode === 'SOLO_TEST' && (!activePlaymatUrl || isImageUrlPreloaded(activePlaymatUrl))) {
      resumeBackgroundCardImagePreload();
      setVsLoadState(null);
      setMyPlayerId(playerId);
      setRoomState(initialRoom);
      setGameMode('SOLO_TEST');
      setCurrentScreen('MATCH');
      setShowCoinToss(false);
      const testUrls = collectMatchImageUrls(initialRoom, extraPreloadUrls);
      void preloadImageUrls(testUrls, { timeoutMs: 2500, perImageTimeoutMs: 1400, concurrency: 8 });
      return;
    }

    pauseBackgroundCardImagePreload();

    const meField = initialRoom.players[playerId] || null;
    const oppField =
      Object.values(initialRoom.players).find((p) => p.id !== playerId) || null;
    const myUrls = collectPlayerSpecificImageUrls(meField, extraPreloadUrls);
    const oppUrls = collectPlayerSpecificImageUrls(oppField, extraPreloadUrls);

    const myInitialLoaded = myUrls.filter((u) => isImageUrlPreloaded(u)).length;
    const oppInitialLoaded = oppUrls.filter((u) => isImageUrlPreloaded(u)).length;
    const allInitialLoaded = allGameAssetUrls.filter((u) => isImageUrlPreloaded(u)).length;
    const playmatInitialLoaded = !activePlaymatUrl || isImageUrlPreloaded(activePlaymatUrl);
    const cacheRemembered = getPersistentCacheSummary(allGameAssetUrls).isComplete;
    const allCached =
      playmatInitialLoaded &&
      myInitialLoaded >= myUrls.length &&
      oppInitialLoaded >= oppUrls.length &&
      allInitialLoaded >= allGameAssetUrls.length;

    setVsLoadState({
      seq,
      mode,
      myPlayerId: playerId,
      roomState: initialRoom,
      withCoinToss,
      myLoaded: myInitialLoaded,
      myTotal: myUrls.length,
      oppLoaded: oppInitialLoaded,
      oppTotal: oppUrls.length,
      allLoaded: allInitialLoaded,
      allTotal: allGameAssetUrls.length,
      loadedFromCache: allCached || cacheRemembered,
      playmatName: activePlaymatMeta.shortName,
      playmatUrl: activePlaymatUrl,
      playmatLoaded: playmatInitialLoaded,
      phase: allCached ? 'READY' : 'LOADING',
    });

    let settled = false;
    const triggerReadyAndEnter = () => {
      if (settled || matchPreloadSeqRef.current !== seq) return;
      settled = true;

      setVsLoadState((prev) =>
        prev && prev.seq === seq
          ? {
              ...prev,
              myLoaded: prev.myTotal,
              oppLoaded: prev.oppTotal,
              allLoaded: prev.allTotal,
              playmatLoaded: true,
              phase: 'READY',
            }
          : prev
      );

      const readyBeatMs = allCached ? 300 : 420;
      const enterTimer = setTimeout(() => {
        vsLoadTimersRef.current.delete(enterTimer);
        if (matchPreloadSeqRef.current !== seq) return;
        const latest = vsLoadStateRef.current;
        const resolvedRoom = latest?.roomState || initialRoom;
        const resolvedPid = latest?.myPlayerId || playerId;

        setMyPlayerId(resolvedPid);
        setRoomState(resolvedRoom);
        setGameMode(mode);
        setCurrentScreen('MATCH');
        setShowCoinToss(withCoinToss);

        // Let PlaymatField complete its synchronous layout fit and first paint behind the opaque VS screen
        vsLoadRafRef.current = requestAnimationFrame(() => {
          if (matchPreloadSeqRef.current !== seq) return;
          vsLoadRafRef.current = requestAnimationFrame(() => {
            vsLoadRafRef.current = null;
            if (matchPreloadSeqRef.current !== seq) return;
            setVsLoadState((prev) =>
              prev && prev.seq === seq ? { ...prev, phase: 'FADING_OUT' } : prev
            );

            const cleanupTimer = setTimeout(() => {
              vsLoadTimersRef.current.delete(cleanupTimer);
              if (matchPreloadSeqRef.current !== seq) return;
              setVsLoadState(null);
              resumeBackgroundCardImagePreload();
            }, 320);
            vsLoadTimersRef.current.add(cleanupTimer);
          });
        });
      }, readyBeatMs);
      vsLoadTimersRef.current.add(enterTimer);
    };

    void preloadMatchSidesImageUrls(myUrls, oppUrls, {
      timeoutMs: 0,
      perImageTimeoutMs: 25000,
      concurrency: 10,
      allGameUrls: allGameAssetUrls,
      onProgress: ({ myLoaded, myTotal, oppLoaded, oppTotal, allLoaded, allTotal }) => {
        if (matchPreloadSeqRef.current !== seq || settled) return;
        const isPlaymatDone = !activePlaymatUrl || isImageUrlPreloaded(activePlaymatUrl);
        setVsLoadState((prev) =>
          prev && prev.seq === seq
            ? {
                ...prev,
                myLoaded,
                myTotal,
                oppLoaded,
                oppTotal,
                allLoaded,
                allTotal,
                playmatLoaded: isPlaymatDone,
              }
            : prev
        );
      },
    }).finally(() => {
      triggerReadyAndEnter();
    });
  };

  const handleChangePlaymatTheme = (theme: PlaymatThemeId) => {
    setPlaymatTheme(theme);
    savePlaymatTheme(theme);
    const url = resolveCardImageUrl(getPlaymatThemeMeta(theme).imageUrl);
    if (url) {
      void preloadImageUrls([url], { timeoutMs: 8000, perImageTimeoutMs: 8000, concurrency: 2 });
    }
  };

  const handleChangePerformanceMode = (mode: PerformanceMode) => {
    setPerformanceMode(mode);
    savePerformanceMode(mode);
    applyPerformanceClass(mode);
  };

  useEffect(() => {
    applyPerformanceClass(performanceMode);
    if (performanceMode !== 'AUTO') return;
    const onResize = () => applyPerformanceClass('AUTO');
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [performanceMode]);

  useEffect(() => {
    if (!recoveryNotice) return;
    const t = setTimeout(() => setRecoveryNotice(null), 5000);
    return () => clearTimeout(t);
  }, [recoveryNotice]);

  const wsRef = useRef<WebSocket | null>(null);
  const wsSeqRef = useRef<number>(0);
  const wsKeepaliveRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mpTransportRef = useRef<'WS' | 'HTTP'>('WS');
  const httpPollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const httpVersionRef = useRef<number>(-1);
  const multiplayerSessionRef = useRef<{
    roomCode: string;
    playerId: string;
    reconnectToken: string;
  } | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttemptsRef = useRef<number>(0);
  const myPlayerIdRef = useRef<string>(myPlayerId);
  myPlayerIdRef.current = myPlayerId;
  const botTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const botCallLockUntilRef = useRef<number>(0);
  const recordedMatchIdRef = useRef<string | null>(null);
  const coinTossShownRoomIdRef = useRef<string | null>(null);

  // Control Match Background Music ("Showdown Begins")
  useEffect(() => {
    if (currentScreen === 'MATCH') {
      soundFx.startMatchBgm();
    } else {
      soundFx.stopMatchBgm();
    }
  }, [currentScreen]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      soundFx.stopMatchBgm();
      clearVsLoadTimers();
      resumeBackgroundCardImagePreload();
      wsSeqRef.current += 1;
      if (wsKeepaliveRef.current) {
        clearInterval(wsKeepaliveRef.current);
      }
      if (httpPollTimerRef.current) {
        clearTimeout(httpPollTimerRef.current);
      }
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (botTimeoutRef.current) {
        clearTimeout(botTimeoutRef.current);
      }
    };
  }, []);

  // Record solo bot match memory once when finished
  useEffect(() => {
    if (gameMode !== 'SOLO_BOT' || !roomState || roomState.status !== 'FINISHED') return;
    if (recordedMatchIdRef.current === roomState.roomId) return;
    recordedMatchIdRef.current = roomState.roomId;

    const botId = 'bot-player';
    const humanField = roomState.players[myPlayerId];
    const botField = roomState.players[botId];
    const botWon = roomState.winnerPlayerId === botId;
    const sawCritOrHighPower =
      (humanField?.vanguard && ((humanField.vanguard.card.critical || 1) + humanField.vanguard.tempCritical >= 2 || humanField.vanguard.tempPower >= 20000)) ||
      Object.values(humanField?.rearguards || {}).some((u) => u && ((u.card.critical || 1) + u.tempCritical >= 2 || u.tempPower >= 15000));

    recordBotMatchResult(
      botWon,
      botField?.damage.length || 0,
      humanField?.damage.length || 0,
      !!sawCritOrHighPower
    );
  }, [gameMode, roomState, myPlayerId]);

  // Solo Bot automated opponent loop
  useEffect(() => {
    if (gameMode !== 'SOLO_BOT' || !roomState) return;
    if (roomState.status === 'FINISHED') return;
    if (roomState.phase === 'END') return;
    if (roomState.pendingCheckReveal) return;

    const botId = 'bot-player';
    const nowGuardMs = Date.now();
    const GUARD_PER_CARD_MS = 1280;
    if (roomState.currentAttack) {
      const defenderId = roomState.activePlayerId === botId ? myPlayerId : botId;
      const defenderField = roomState.players[defenderId];
      const gcLen = defenderField?.guardianZone.length || 0;
      const sentinel = Boolean(roomState.currentAttack.isProtectedBySentinel);
      const atkKey = `${roomState.currentTurn}-${roomState.activePlayerId}-${roomState.currentAttack.attackerZone}-${roomState.currentAttack.targetZone}`;
      const atkStep = roomState.currentAttack.step;
      const isVivaceBoostAtk =
        roomState.currentAttack.lianornMultiBoostKind === 'LIANORN_VIVACE' &&
        (roomState.currentAttack.boostZones?.length || 0) > 0;
      const prevG = prevGuardMetaRef.current;
      const isNewAtk = prevG.attackKey !== atkKey;
      const addedGcCount = isNewAtk ? gcLen : Math.max(0, gcLen - prevG.gcLen);
      const addedSentinelOnly =
        (isNewAtk ? sentinel : sentinel && !prevG.sentinel) && addedGcCount === 0 ? 1 : 0;
      const addedGuardCards = addedGcCount + addedSentinelOnly;

      if (isNewAtk) {
        const initGuardUntilMs = addedGuardCards > 0 ? nowGuardMs + addedGuardCards * GUARD_PER_CARD_MS : 0;
        const initVivaceFadeUntilMs =
          isVivaceBoostAtk && atkStep !== 'GUARD_STEP'
            ? Math.max(initGuardUntilMs, nowGuardMs + 1300) + 500
            : 0;
        prevGuardMetaRef.current = {
          attackKey: atkKey,
          gcLen,
          sentinel,
          guardedAt: addedGuardCards > 0 ? nowGuardMs : 0,
          guardUntilMs: initGuardUntilMs,
          attackStartedAt: nowGuardMs,
          prevStep: atkStep,
          vivaceFadeUntilMs: initVivaceFadeUntilMs,
        };
      } else {
        const nextGuardUntilMs =
          addedGuardCards > 0
            ? Math.max(prevG.guardUntilMs || 0, nowGuardMs) + addedGuardCards * GUARD_PER_CARD_MS
            : prevG.guardUntilMs;
        let nextVivaceFadeUntilMs = prevG.vivaceFadeUntilMs;
        if (isVivaceBoostAtk) {
          if (prevG.prevStep === 'GUARD_STEP' && atkStep !== 'GUARD_STEP') {
            nextVivaceFadeUntilMs =
              Math.max(nextGuardUntilMs || 0, prevG.attackStartedAt + 1300, nowGuardMs) + 500;
          } else if (addedGuardCards > 0 && atkStep !== 'GUARD_STEP') {
            nextVivaceFadeUntilMs = Math.max(nextVivaceFadeUntilMs || 0, nextGuardUntilMs + 500);
          }
        }
        if (
          addedGuardCards > 0 ||
          prevG.prevStep !== atkStep ||
          nextVivaceFadeUntilMs !== prevG.vivaceFadeUntilMs
        ) {
          prevGuardMetaRef.current = {
            attackKey: atkKey,
            gcLen,
            sentinel,
            guardedAt: addedGuardCards > 0 ? nowGuardMs : prevG.guardedAt,
            guardUntilMs: nextGuardUntilMs,
            attackStartedAt: prevG.attackStartedAt,
            prevStep: atkStep,
            vivaceFadeUntilMs: nextVivaceFadeUntilMs,
          };
        }
      }
    } else {
      prevGuardMetaRef.current = {
        attackKey: null,
        gcLen: 0,
        sentinel: false,
        guardedAt: 0,
        guardUntilMs: 0,
        attackStartedAt: 0,
        prevStep: null,
        vivaceFadeUntilMs: 0,
      };
    }

    if (roomState.pendingCostPrompt && roomState.pendingCostPrompt.playerId !== botId) {
      return;
    }
    if (roomState.pendingValnoutHandCall && roomState.pendingValnoutHandCall.playerId !== botId) {
      return;
    }
    if (roomState.pendingDarkStatesSkill && roomState.pendingDarkStatesSkill.playerId !== botId) {
      return;
    }
    if (roomState.pendingStoicheiaSkill && roomState.pendingStoicheiaSkill.playerId !== botId) {
      return;
    }

    const simSkills = roomState.pendingSimultaneousSkills || [];
    const simPriorityPid = simSkills.some((s) => s.playerId === roomState.activePlayerId)
      ? roomState.activePlayerId
      : simSkills[0]?.playerId;
    if (simSkills.length > 0 && simPriorityPid !== botId && !hasAnyIndividualSkillPrompt(roomState)) {
      return;
    }

    const isBotTurn = roomState.activePlayerId === botId;
    const isBotUnderAttack = roomState.currentAttack && roomState.currentAttack.step === 'GUARD_STEP' && roomState.activePlayerId !== botId;
    const isBotDamageStep = roomState.currentAttack && roomState.currentAttack.step === 'DAMAGE_STEP' && roomState.activePlayerId === botId;
    const isBotMulligan = roomState.status === 'MULLIGAN' && !roomState.mulliganDone[botId];
    const isBotTrigger = roomState.activeTrigger && roomState.activeTrigger.recipientPlayerId === botId;
    const isBotCostPrompt = roomState.pendingCostPrompt && roomState.pendingCostPrompt.playerId === botId;
    const isBotDarkStatesSkill = Boolean(roomState.pendingDarkStatesSkill && roomState.pendingDarkStatesSkill.playerId === botId);
    const isBotStoicheiaSkill = Boolean(roomState.pendingStoicheiaSkill && roomState.pendingStoicheiaSkill.playerId === botId);
    const isBotSimSkill = simSkills.length > 0 && simPriorityPid === botId && !hasAnyIndividualSkillPrompt(roomState);

    if (
      isBotTurn ||
      isBotUnderAttack ||
      isBotDamageStep ||
      isBotMulligan ||
      isBotTrigger ||
      isBotCostPrompt ||
      isBotDarkStatesSkill ||
      isBotStoicheiaSkill ||
      isBotSimSkill
    ) {
      if (botTimeoutRef.current) clearTimeout(botTimeoutRef.current);

      let nextAction: GameAction | null = null;
      try {
        nextAction = getBotAction(roomState, botId);
      } catch (err) {
        console.error('Bot AI decision error:', err);
        nextAction = null;
      }
      if (nextAction) {
        const nowMs = Date.now();
        const freshBotSc = (roomState.recentVisualEvents || []).find(
          (ev) => ev.kind === 'SC_REVEAL' && ev.playerId === botId && nowMs - ev.createdAt < 3500
        );
        const scWaitMs = freshBotSc ? Math.max(1950, freshBotSc.cards.length * 1350) : 0;
        const hasFreshBotSc = Boolean(freshBotSc && nowMs - freshBotSc.createdAt < scWaitMs);
        const isSequentialDrive =
          nextAction.type === 'PERFORM_DRIVE_CHECK' &&
          Boolean(
            roomState.currentAttack &&
              roomState.currentAttack.remainingDrives < roomState.currentAttack.driveCount
          );
        const isSequentialDamage =
          nextAction.type === 'PERFORM_DAMAGE_CHECK' &&
          roomState.currentAttack?.pendingDamageCount !== undefined;
        const isWaitingDriveToHand =
          nextAction.type === 'PERFORM_DAMAGE_CHECK' || isSequentialDrive;
        const recentDrawEv = isWaitingDriveToHand
          ? (roomState.recentVisualEvents || []).find(
              (ev) => ev.kind === 'DRAW' && ev.playerId === botId && nowMs - ev.createdAt < 1800
            )
          : undefined;
        const drawWaitMs = recentDrawEv ? Math.max(0, 1350 - (nowMs - recentDrawEv.createdAt)) : 0;
        const guardShowcaseRemainingMs =
          prevGuardMetaRef.current.guardUntilMs > nowMs &&
          (nextAction.type === 'PERFORM_DRIVE_CHECK' ||
            nextAction.type === 'PERFORM_DAMAGE_CHECK' ||
            nextAction.type === 'END_ATTACK_STEP')
            ? Math.max(0, prevGuardMetaRef.current.guardUntilMs - nowMs)
            : 0;
        const vivaceFadeRemainingMs =
          roomState.currentAttack?.lianornMultiBoostKind === 'LIANORN_VIVACE' &&
          prevGuardMetaRef.current.vivaceFadeUntilMs > nowMs &&
          (nextAction.type === 'PERFORM_DRIVE_CHECK' ||
            nextAction.type === 'PERFORM_DAMAGE_CHECK' ||
            nextAction.type === 'END_ATTACK_STEP')
            ? Math.max(0, prevGuardMetaRef.current.vivaceFadeUntilMs - nowMs)
            : 0;
        const isCallNow = isBotCallAction(nextAction, roomState);
        const isTriggerResolveNow = nextAction.type === 'RESOLVE_TRIGGER_TARGET';
        const baseDelayMs = hasFreshBotSc
          ? scWaitMs
          : isTriggerResolveNow
            ? 140
            : isSequentialDrive || isSequentialDamage
              ? 980
              : isCallNow
                ? 1350
                : 650;
        const remainingCallLockMs = Math.max(0, botCallLockUntilRef.current - nowMs);
        const delayMs = Math.max(
          baseDelayMs,
          remainingCallLockMs,
          drawWaitMs,
          guardShowcaseRemainingMs,
          vivaceFadeRemainingMs
        );
        const scheduledAction = nextAction;
        botTimeoutRef.current = setTimeout(() => {
          if (isCallNow) {
            botCallLockUntilRef.current = Date.now() + 850;
          }
          setRoomState((prev) => {
            if (!prev) return prev;
            try {
              return applyGameAction(prev, botId, scheduledAction);
            } catch (err) {
              console.error('Bot AI action error:', err);
              return prev;
            }
          });
        }, delayMs);
      }
    }

    return () => {
      if (botTimeoutRef.current) clearTimeout(botTimeoutRef.current);
    };
  }, [gameMode, roomState, myPlayerId]);

  // End Phase 1.5s freeze auto-completion for Solo Bot & Solo Test modes
  useEffect(() => {
    if (gameMode !== 'SOLO_BOT' && gameMode !== 'SOLO_TEST') return;
    if (!roomState || roomState.status !== 'PLAYING' || roomState.phase !== 'END') return;

    const remainingMs = roomState.endPhaseFreezeUntil
      ? Math.max(0, Math.min(1500, roomState.endPhaseFreezeUntil - Date.now()))
      : 1500;

    const timer = setTimeout(() => {
      setRoomState((prev) => {
        if (!prev || prev.status !== 'PLAYING' || prev.phase !== 'END') return prev;
        try {
          return applyGameAction(prev, myPlayerId, { type: 'COMPLETE_END_TURN' });
        } catch (err) {
          console.error('Complete end turn error:', err);
          return prev;
        }
      });
    }, remainingMs);

    return () => clearTimeout(timer);
  }, [gameMode, roomState?.phase, roomState?.endPhaseFreezeUntil, roomState?.status, myPlayerId]);

  // Start Solo Practice vs AI Bot
  const handleStartSoloBot = (
    playerName: string,
    deckId: string,
    botDeckId: string = 'deck-valstrax',
    botDifficulty: BotDifficulty = 'NORMAL',
    botCustomDeck?: CustomDeck
  ) => {
    setError(null);
    botCallLockUntilRef.current = 0;
    saveLastSelectedDeckId(deckId);
    const resolvedBotCustomDeck =
      botCustomDeck || loadSavedBotDecks().find((d) => d.id === botDeckId);
    setLastSoloConfig({ deckId, botDeckId, botDifficulty, botCustomDeck: resolvedBotCustomDeck });
    const p1Id = 'player-human';
    const botId = 'bot-player';

    // Check if player selected a custom deck
    const customDeck = getCustomDeckById(deckId);
    const p1CustomDeckData = customDeck ? {
      rideDeckCardIds: customDeck.rideDeckCardIds,
      mainDeckCardIds: customDeck.mainDeckCardIds,
      gDeckCardIds: customDeck.gDeckCardIds,
      crestCardIds: customDeck.crestCardIds,
      markerCardIds: customDeck.markerCardIds,
      tokenCardIds: customDeck.tokenCardIds,
    } : undefined;

    const p2CustomDeckData = resolvedBotCustomDeck ? {
      rideDeckCardIds: resolvedBotCustomDeck.rideDeckCardIds,
      mainDeckCardIds: resolvedBotCustomDeck.mainDeckCardIds,
      gDeckCardIds: resolvedBotCustomDeck.gDeckCardIds,
      crestCardIds: resolvedBotCustomDeck.crestCardIds,
      markerCardIds: resolvedBotCustomDeck.markerCardIds,
      tokenCardIds: resolvedBotCustomDeck.tokenCardIds,
    } : undefined;

    const botDeck = PREBUILT_DECKS.find((d) => d.id === botDeckId) || PREBUILT_DECKS[0];
    const botDisplayLabel = resolvedBotCustomDeck
      ? `AI ${resolvedBotCustomDeck.name} (${botDifficulty === 'HARD' ? 'Hard' : 'Normal'})`
      : `AI ${botDeck.id === 'deck-valstrax' ? 'Valstrax' : botDeck.id === 'deck-cyber-dragon' ? 'Cyber Dragon' : botDeck.id === 'deck-keter-luard' ? 'Luard' : botDeck.id === 'deck-darkstates-astroea' ? 'Astroea' : botDeck.nation.split(' ')[0]} (${botDifficulty === 'HARD' ? 'Hard' : 'Normal'})`;

    const initialRoom = createInitialRoom(
      `solo-${Date.now()}`,
      'SOLO-BOT',
      p1Id,
      playerName || 'Cardfighter',
      deckId,
      botId,
      botDisplayLabel,
      resolvedBotCustomDeck ? resolvedBotCustomDeck.id : botDeck.id,
      p1CustomDeckData,
      p2CustomDeckData,
      botDifficulty
    );

    enterMatchWithPreload(initialRoom, 'SOLO_BOT', p1Id, true);
  };

  // Start Isolated Solo Card Test Mode (Sandbox)
  const handleStartCardTest = (deckId: string, passedCustomDeck?: CustomDeck) => {
    setError(null);
    botCallLockUntilRef.current = 0;
    saveLastSelectedDeckId(deckId);
    const customDeck = passedCustomDeck || getCustomDeckById(deckId);
    const customDeckData = customDeck
      ? {
          rideDeckCardIds: customDeck.rideDeckCardIds,
          mainDeckCardIds: customDeck.mainDeckCardIds,
          gDeckCardIds: customDeck.gDeckCardIds,
          crestCardIds: customDeck.crestCardIds,
          markerCardIds: customDeck.markerCardIds,
          tokenCardIds: customDeck.tokenCardIds,
        }
      : undefined;

    const testRoom = createTestModeRoom(
      `test-${Date.now()}`,
      'Cardfighter',
      deckId,
      customDeckData
    );

    setLastTestDeck({ deckId, customDeck });
    enterMatchWithPreload(testRoom, 'SOLO_TEST', 'player-human', false);
  };

  const stopMultiplayerTimers = () => {
    if (wsKeepaliveRef.current) {
      clearInterval(wsKeepaliveRef.current);
      wsKeepaliveRef.current = null;
    }
    if (httpPollTimerRef.current) {
      clearTimeout(httpPollTimerRef.current);
      httpPollTimerRef.current = null;
    }
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
  };

  const applyIncomingRoomState = (state: RoomState) => {
    setOnlineConnecting(false);
    setIsReconnecting(false);

    if (state.status === 'WAITING') {
      setRoomState(state);
      setWaitingRoomCode(state.roomCode);
      const waitingPid = multiplayerSessionRef.current?.playerId || state.playerOrder[0];
      if (waitingPid) {
        myPlayerIdRef.current = waitingPid;
        setMyPlayerId(waitingPid);
      }
      return;
    }

    setWaitingRoomCode(null);
    const assignedPid =
      multiplayerSessionRef.current?.playerId ||
      myPlayerIdRef.current ||
      Object.keys(state.players)[0];
    const showToss = Boolean(state.coinToss && coinTossShownRoomIdRef.current !== state.roomId);

    if (showToss) {
      coinTossShownRoomIdRef.current = state.roomId;
      enterMatchWithPreload(state, 'MULTIPLAYER', assignedPid, true);
    } else if (vsLoadStateRef.current && vsLoadStateRef.current.roomState.roomId === state.roomId) {
      setVsLoadState((prev) => (prev ? { ...prev, roomState: state, myPlayerId: assignedPid } : prev));
    } else {
      myPlayerIdRef.current = assignedPid;
      setMyPlayerId(assignedPid);
      setRoomState(state);
      setGameMode('MULTIPLAYER');
      setCurrentScreen('MATCH');
    }
  };

  const handleRoomClosedByServer = (message: string) => {
    wsSeqRef.current += 1;
    stopMultiplayerTimers();
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    multiplayerSessionRef.current = null;
    httpVersionRef.current = -1;
    setOnlineConnecting(false);
    setIsReconnecting(false);
    setWaitingRoomCode(null);
    setRoomState(null);
    setGameMode('LOBBY');
    setCurrentScreen('LOBBY');
    setError(message);
  };

  const closeExistingMultiplayerSocket = (notifyServerLeave: boolean) => {
    wsSeqRef.current += 1;
    stopMultiplayerTimers();
    reconnectAttemptsRef.current = 0;

    const activeSession = multiplayerSessionRef.current;
    const prevWs = wsRef.current;
    wsRef.current = null;

    if (prevWs) {
      if (notifyServerLeave && prevWs.readyState === WebSocket.OPEN) {
        try {
          prevWs.send(JSON.stringify({ type: 'LEAVE_ROOM' } satisfies SocketMessage));
        } catch {
          // ignore
        }
      }
      try {
        prevWs.close();
      } catch {
        // ignore
      }
    }

    if (notifyServerLeave && activeSession && (!prevWs || prevWs.readyState !== WebSocket.OPEN)) {
      void fetch('/api/mp/leave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        keepalive: true,
        body: JSON.stringify({
          roomCode: activeSession.roomCode,
          playerId: activeSession.playerId,
          reconnectToken: activeSession.reconnectToken,
        }),
      }).catch(() => {
        // ignore
      });
    }

    if (notifyServerLeave) {
      multiplayerSessionRef.current = null;
      httpVersionRef.current = -1;
      mpTransportRef.current = 'WS';
    }
  };

  const startHttpPollingLoop = (seq: number) => {
    if (httpPollTimerRef.current) {
      clearTimeout(httpPollTimerRef.current);
      httpPollTimerRef.current = null;
    }

    const scheduleNext = (delayMs: number) => {
      if (wsSeqRef.current !== seq || !multiplayerSessionRef.current) return;
      httpPollTimerRef.current = setTimeout(runPoll, delayMs);
    };

    const runPoll = async () => {
      if (wsSeqRef.current !== seq) return;
      const session = multiplayerSessionRef.current;
      if (!session) return;

      try {
        const res = await fetch('/api/mp/poll', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          cache: 'no-store',
          body: JSON.stringify({
            roomCode: session.roomCode,
            playerId: session.playerId,
            reconnectToken: session.reconnectToken,
            version: httpVersionRef.current,
          }),
        });
        if (wsSeqRef.current !== seq) return;

        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error('INVALID_RESPONSE');
        }
        const data = await res.json();

        if (data?.closed) {
          handleRoomClosedByServer(data.message || 'ห้องแข่งขันนี้ปิดลงแล้ว');
          return;
        }
        if (!res.ok) {
          throw new Error(data?.message || 'POLL_FAILED');
        }

        reconnectAttemptsRef.current = 0;
        setIsReconnecting(false);

        if (typeof data.version === 'number') {
          httpVersionRef.current = data.version;
        }
        if (!data.unchanged && data.state) {
          applyIncomingRoomState(data.state);
        }
        scheduleNext(700);
      } catch {
        if (wsSeqRef.current !== seq) return;
        reconnectAttemptsRef.current += 1;
        if (reconnectAttemptsRef.current <= 8) {
          setIsReconnecting(true);
          scheduleNext(Math.min(3500, 800 * reconnectAttemptsRef.current));
        } else {
          handleRoomClosedByServer('การเชื่อมต่อห้องออนไลน์ขาดหาย กรุณาสร้างหรือเข้าห้องใหม่อีกครั้ง');
        }
      }
    };

    scheduleNext(650);
  };

  const fallbackToHttpMultiplayer = async (initialMessage: SocketMessage, seq: number) => {
    if (wsSeqRef.current !== seq) return;

    try {
      const healthRes = await fetch('/api/health', {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      const healthType = healthRes.headers.get('content-type') || '';
      const healthOk = healthRes.ok && healthType.includes('application/json');
      if (!healthOk) {
        throw new Error('NO_BACKEND');
      }
      const healthJson = await healthRes.json();
      if (healthJson?.status !== 'ok') {
        throw new Error('NO_BACKEND');
      }
    } catch {
      if (wsSeqRef.current !== seq) return;
      multiplayerSessionRef.current = null;
      setOnlineConnecting(false);
      setIsReconnecting(false);
      setWaitingRoomCode(null);
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ออนไลน์ได้ (โฮสต์เว็บนี้ไม่ได้เปิดเซิร์ฟเวอร์สำหรับโหมดออนไลน์)');
      return;
    }

    if (wsSeqRef.current !== seq) return;
    mpTransportRef.current = 'HTTP';
    reconnectAttemptsRef.current = 0;

    try {
      if (initialMessage.type === 'CREATE_ROOM' || initialMessage.type === 'JOIN_ROOM') {
        const endpoint = initialMessage.type === 'CREATE_ROOM' ? '/api/mp/create' : '/api/mp/join';
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify(initialMessage.payload),
        });
        if (wsSeqRef.current !== seq) return;

        const data = await res.json();
        if (!res.ok) {
          setOnlineConnecting(false);
          setIsReconnecting(false);
          setError(data?.message || 'ไม่สามารถดำเนินการห้องออนไลน์ได้');
          return;
        }

        multiplayerSessionRef.current = {
          playerId: data.playerId,
          roomCode: data.roomCode,
          reconnectToken: data.reconnectToken,
        };
        myPlayerIdRef.current = data.playerId;
        setMyPlayerId(data.playerId);
        httpVersionRef.current = typeof data.version === 'number' ? data.version : 1;
        applyIncomingRoomState(data.state);
        startHttpPollingLoop(seq);
        return;
      }

      if (initialMessage.type === 'REJOIN_ROOM') {
        httpVersionRef.current = -1;
        setIsReconnecting(true);
        startHttpPollingLoop(seq);
      }
    } catch {
      if (wsSeqRef.current !== seq) return;
      multiplayerSessionRef.current = null;
      setOnlineConnecting(false);
      setIsReconnecting(false);
      setWaitingRoomCode(null);
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ออนไลน์ได้ กรุณาลองใหม่อีกครั้ง');
    }
  };

  const openMultiplayerSocket = (initialMessage: SocketMessage) => {
    const seq = ++wsSeqRef.current;
    stopMultiplayerTimers();
    mpTransportRef.current = 'WS';

    if (wsRef.current) {
      const oldWs = wsRef.current;
      wsRef.current = null;
      try {
        oldWs.close();
      } catch {
        // ignore
      }
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    let ws: WebSocket;
    try {
      ws = new WebSocket(`${protocol}//${host}/ws`);
    } catch {
      void fallbackToHttpMultiplayer(initialMessage, seq);
      return;
    }

    wsRef.current = ws;
    let opened = false;
    let sessionReady = Boolean(multiplayerSessionRef.current);
    let fellBackToHttp = false;

    const triggerFallback = () => {
      if (fellBackToHttp || wsSeqRef.current !== seq) return;
      fellBackToHttp = true;
      if (wsRef.current === ws) {
        wsRef.current = null;
      }
      if (wsKeepaliveRef.current) {
        clearInterval(wsKeepaliveRef.current);
        wsKeepaliveRef.current = null;
      }
      try {
        if (ws.readyState === WebSocket.CONNECTING || ws.readyState === WebSocket.OPEN) {
          ws.close();
        }
      } catch {
        // ignore
      }
      void fallbackToHttpMultiplayer(initialMessage, seq);
    };

    const connectTimeout = setTimeout(() => {
      if (!opened && wsSeqRef.current === seq) {
        triggerFallback();
      }
    }, 3500);

    ws.onopen = () => {
      clearTimeout(connectTimeout);
      if (wsSeqRef.current !== seq || wsRef.current !== ws) {
        try {
          ws.close();
        } catch {
          // ignore
        }
        return;
      }
      opened = true;
      reconnectAttemptsRef.current = 0;
      ws.send(JSON.stringify(initialMessage));

      if (wsKeepaliveRef.current) {
        clearInterval(wsKeepaliveRef.current);
      }
      wsKeepaliveRef.current = setInterval(() => {
        if (wsSeqRef.current !== seq || wsRef.current !== ws) return;
        if (ws.readyState === WebSocket.OPEN) {
          try {
            ws.send(JSON.stringify({ type: 'PING' } satisfies SocketMessage));
          } catch {
            // ignore
          }
        }
      }, 20000);
    };

    ws.onmessage = (event) => {
      if (wsSeqRef.current !== seq || wsRef.current !== ws) return;
      try {
        const data: SocketMessage = JSON.parse(event.data);

        if (data.type === 'PONG') {
          return;
        }

        if (data.type === 'SESSION_ASSIGNED') {
          sessionReady = true;
          const { playerId, roomCode, reconnectToken } = data.payload;
          multiplayerSessionRef.current = { playerId, roomCode, reconnectToken };
          myPlayerIdRef.current = playerId;
          setMyPlayerId(playerId);
          setIsReconnecting(false);
          return;
        }

        if (data.type === 'ROOM_STATE') {
          sessionReady = true;
          applyIncomingRoomState(data.payload);
          return;
        }

        if (data.type === 'ROOM_CLOSED') {
          handleRoomClosedByServer(data.payload.message);
          return;
        }

        if (data.type === 'ERROR') {
          setOnlineConnecting(false);
          setError(data.payload.message);
        }
      } catch (err) {
        console.error('Socket message error:', err);
      }
    };

    ws.onerror = () => {
      clearTimeout(connectTimeout);
      if (wsSeqRef.current !== seq) return;
      if (!opened || !sessionReady) {
        triggerFallback();
      }
    };

    ws.onclose = () => {
      clearTimeout(connectTimeout);
      if (wsRef.current === ws) {
        wsRef.current = null;
      }
      if (wsKeepaliveRef.current) {
        clearInterval(wsKeepaliveRef.current);
        wsKeepaliveRef.current = null;
      }
      if (wsSeqRef.current !== seq || fellBackToHttp) {
        return;
      }

      if (!opened || !sessionReady) {
        triggerFallback();
        return;
      }

      const session = multiplayerSessionRef.current;
      if (session && reconnectAttemptsRef.current < 3) {
        const attempt = reconnectAttemptsRef.current;
        reconnectAttemptsRef.current += 1;
        setIsReconnecting(true);
        const delayMs = 600 * (attempt + 1);
        reconnectTimerRef.current = setTimeout(() => {
          reconnectTimerRef.current = null;
          if (wsSeqRef.current !== seq || !multiplayerSessionRef.current) return;
          openMultiplayerSocket({
            type: 'REJOIN_ROOM',
            payload: {
              roomCode: session.roomCode,
              playerId: session.playerId,
              reconnectToken: session.reconnectToken,
            },
          });
        }, delayMs);
      } else if (session) {
        void fallbackToHttpMultiplayer(
          {
            type: 'REJOIN_ROOM',
            payload: {
              roomCode: session.roomCode,
              playerId: session.playerId,
              reconnectToken: session.reconnectToken,
            },
          },
          seq
        );
      } else {
        multiplayerSessionRef.current = null;
        setOnlineConnecting(false);
        setIsReconnecting(false);
        setWaitingRoomCode(null);
        setError('การเชื่อมต่อห้องออนไลน์ขาดหาย กรุณาสร้างหรือเข้าห้องใหม่อีกครั้ง');
      }
    };
  };

  // Start Online Multiplayer - Host Room
  const handleCreateOnlineRoom = (playerName: string, deckId: string) => {
    setError(null);
    setWaitingRoomCode(null);
    setOnlineConnecting(true);
    saveLastSelectedDeckId(deckId);
    closeExistingMultiplayerSocket(true);

    const customDeck = getCustomDeckById(deckId);
    const prebuiltDeck = PREBUILT_DECKS.find((d) => d.id === deckId);
    const deckName = customDeck?.name || prebuiltDeck?.name || 'Custom Deck';
    const customDeckData = customDeck ? {
      rideDeckCardIds: customDeck.rideDeckCardIds,
      mainDeckCardIds: customDeck.mainDeckCardIds,
      gDeckCardIds: customDeck.gDeckCardIds,
      crestCardIds: customDeck.crestCardIds,
      markerCardIds: customDeck.markerCardIds,
      tokenCardIds: customDeck.tokenCardIds,
    } : undefined;

    coinTossShownRoomIdRef.current = null;
    openMultiplayerSocket({
      type: 'CREATE_ROOM',
      payload: { playerName, deckId, deckName, customDeckData },
    });
  };

  // Start Online Multiplayer - Join Room
  const handleJoinOnlineRoom = (roomCode: string, playerName: string, deckId: string) => {
    setError(null);
    setOnlineConnecting(true);
    saveLastSelectedDeckId(deckId);
    closeExistingMultiplayerSocket(true);

    const customDeck = getCustomDeckById(deckId);
    const prebuiltDeck = PREBUILT_DECKS.find((d) => d.id === deckId);
    const deckName = customDeck?.name || prebuiltDeck?.name || 'Custom Deck';
    const customDeckData = customDeck ? {
      rideDeckCardIds: customDeck.rideDeckCardIds,
      mainDeckCardIds: customDeck.mainDeckCardIds,
      gDeckCardIds: customDeck.gDeckCardIds,
      crestCardIds: customDeck.crestCardIds,
      markerCardIds: customDeck.markerCardIds,
      tokenCardIds: customDeck.tokenCardIds,
    } : undefined;

    coinTossShownRoomIdRef.current = null;
    openMultiplayerSocket({
      type: 'JOIN_ROOM',
      payload: { roomCode, playerName, deckId, deckName, customDeckData },
    });
  };

  const handleCancelWaitingRoom = () => {
    closeExistingMultiplayerSocket(true);
    setWaitingRoomCode(null);
    setRoomState(null);
    setOnlineConnecting(false);
    setIsReconnecting(false);
    setError(null);
  };

  const sendHttpMultiplayerPost = async (
    endpoint: string,
    body: Record<string, unknown>,
    failureNotice?: string
  ) => {
    const session = multiplayerSessionRef.current;
    if (!session) {
      if (failureNotice) setRecoveryNotice(failureNotice);
      return;
    }
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          roomCode: session.roomCode,
          playerId: session.playerId,
          reconnectToken: session.reconnectToken,
          ...body,
        }),
      });
      const data = await res.json().catch(() => null);
      if (data?.closed) {
        handleRoomClosedByServer(data.message || 'ห้องแข่งขันนี้ปิดลงแล้ว');
        return;
      }
      if (!res.ok) {
        if (data?.message) setRecoveryNotice(data.message);
        return;
      }
      if (typeof data?.version === 'number') {
        httpVersionRef.current = data.version;
      }
      if (data?.state) {
        applyIncomingRoomState(data.state);
      }
    } catch {
      if (failureNotice) setRecoveryNotice(failureNotice);
    }
  };

  // Dispatch game action (Solo / Card Test / WebSocket / HTTP Fallback)
  const handleGameAction = (action: GameAction) => {
    if (gameMode === 'SOLO_BOT' || gameMode === 'SOLO_TEST') {
      setRoomState((prev) => {
        if (!prev) return prev;
        try {
          return applyGameAction(prev, myPlayerId, action);
        } catch (err) {
          console.error('Game action error:', err);
          setError('ไม่สามารถดำเนินการตามคำสั่งการ์ดได้ กรุณาลองใหม่อีกครั้ง');
          return prev;
        }
      });
    } else if (gameMode === 'MULTIPLAYER') {
      if (mpTransportRef.current === 'WS' && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        const msg: SocketMessage = {
          type: 'PLAYER_ACTION',
          payload: { action },
        };
        wsRef.current.send(JSON.stringify(msg));
      } else if (multiplayerSessionRef.current) {
        void sendHttpMultiplayerPost(
          '/api/mp/action',
          { action },
          'กำลังเชื่อมต่อเซิร์ฟเวอร์ใหม่ กรุณารอสักครู่แล้วลองอีกครั้ง'
        );
      } else {
        setRecoveryNotice('กำลังเชื่อมต่อเซิร์ฟเวอร์ใหม่ กรุณารอสักครู่แล้วลองอีกครั้ง');
      }
    }
  };

  // Dispatch chat message
  const handleSendChat = (text: string) => {
    if (gameMode === 'SOLO_BOT' || gameMode === 'SOLO_TEST') {
      if (!roomState) return;
      const player = roomState.players[myPlayerId];
      const newLogs = logEvent(
        roomState.logs,
        myPlayerId,
        player?.name || 'Player',
        text,
        'CHAT'
      );
      setRoomState({ ...roomState, logs: newLogs });
    } else if (gameMode === 'MULTIPLAYER') {
      if (mpTransportRef.current === 'WS' && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        const msg: SocketMessage = {
          type: 'CHAT_MESSAGE',
          payload: { text },
        };
        wsRef.current.send(JSON.stringify(msg));
      } else if (multiplayerSessionRef.current) {
        void sendHttpMultiplayerPost('/api/mp/chat', { text });
      }
    }
  };

  // Leave / Reset match
  const handleLeaveMatch = () => {
    matchPreloadSeqRef.current++;
    clearVsLoadTimers();
    setVsLoadState(null);
    resumeBackgroundCardImagePreload();
    closeExistingMultiplayerSocket(true);
    if (botTimeoutRef.current) {
      clearTimeout(botTimeoutRef.current);
      botTimeoutRef.current = null;
    }
    botCallLockUntilRef.current = 0;
    coinTossShownRoomIdRef.current = null;
    setRoomState(null);
    setWaitingRoomCode(null);
    setOnlineConnecting(false);
    setIsReconnecting(false);
    setShowCoinToss(false);
    setGameMode('LOBBY');
    setCurrentScreen('MANUAL');
  };

  const triggerRecoveryToast = (detail: string) => {
    setRecoveryNotice(`กู้คืนหน้าจอในแมตเดิมอัตโนมัติแล้ว (${detail})`);
  };

  const sanitizeTransientMatchPrompts = (detail: string) => {
    setRoomState((prev) =>
      prev
        ? {
            ...prev,
            pendingStoicheiaSkill: null,
            pendingDarkStatesSkill: null,
            pendingCostPrompt: null,
            revealedCard: null,
          }
        : prev
    );
    triggerRecoveryToast(detail);
  };

  handlersRef.current = {
    onResetMatch: handleLeaveMatch,
    onAutoRecover: triggerRecoveryToast,
    onSanitizeRecover: sanitizeTransientMatchPrompts,
  };

  const initialAssetOverlay = initialAssetLoadState ? (
    <InitialAssetLoadingScreen
      loaded={initialAssetLoadState.loaded}
      total={initialAssetLoadState.total}
      cachedHits={initialAssetLoadState.cachedHits}
      downloaded={initialAssetLoadState.downloaded}
      bytes={initialAssetLoadState.bytes}
      isReady={initialAssetLoadState.phase === 'READY' || initialAssetLoadState.phase === 'FADING_OUT'}
      isFadingOut={initialAssetLoadState.phase === 'FADING_OUT'}
    />
  ) : null;

  const vsOverlay = (
    <>
      {initialAssetOverlay}
      {vsLoadState ? (() => {
        const vsMe = vsLoadState.roomState.players[vsLoadState.myPlayerId] || null;
        const vsOpp =
          Object.values(vsLoadState.roomState.players).find(
            (p) => p.id !== vsLoadState.myPlayerId
          ) || null;
        const myStarterCard =
          vsMe?.rideDeck.find((c) => c.grade === 0) ||
          (vsMe?.vanguard?.card.grade === 0 ? vsMe.vanguard.card : null) ||
          vsMe?.vanguard?.card ||
          null;
        const oppStarterCard =
          vsOpp?.rideDeck.find((c) => c.grade === 0) ||
          (vsOpp?.vanguard?.card.grade === 0 ? vsOpp.vanguard.card : null) ||
          vsOpp?.vanguard?.card ||
          null;
        const modeLabel =
          vsLoadState.mode === 'MULTIPLAYER'
            ? 'เล่นออนไลน์ · MULTIPLAYER'
            : vsLoadState.mode === 'SOLO_TEST'
              ? 'สนามทดสอบการ์ด · CARD TEST'
              : 'ฝึกซ้อม · VS BOT';

        return (
          <MatchVsLoadingScreen
            modeLabel={modeLabel}
            playerName={vsMe?.name || 'Cardfighter'}
            opponentName={vsOpp?.name || 'Opponent'}
            myStarterCard={myStarterCard}
            oppStarterCard={oppStarterCard}
            myLoaded={vsLoadState.myLoaded}
            myTotal={vsLoadState.myTotal}
            oppLoaded={vsLoadState.oppLoaded}
            oppTotal={vsLoadState.oppTotal}
            allLoaded={vsLoadState.allLoaded}
            allTotal={vsLoadState.allTotal}
            loadedFromCache={vsLoadState.loadedFromCache}
            playmatName={vsLoadState.playmatName}
            playmatReady={vsLoadState.playmatLoaded}
            isReady={vsLoadState.phase === 'READY' || vsLoadState.phase === 'FADING_OUT'}
            isFadingOut={vsLoadState.phase === 'FADING_OUT'}
          />
        );
      })() : null}
    </>
  );

  // 1. SCREEN: Quick Manual
  if (currentScreen === 'MANUAL') {
    return (
      <>
        {vsOverlay}
        <QuickManual
          onStartGame={() => setCurrentScreen('LOBBY')}
          onStartCardTest={handleStartCardTest}
          onOpenDeckBuilder={() => {
            setDeckBuilderInitialRole('PLAYER');
            setCurrentScreen('DECK_BUILDER');
          }}
          onOpenCustomize={() => setCurrentScreen('CUSTOMIZE')}
        />
      </>
    );
  }

  // 2. SCREEN: Deck Builder
  if (currentScreen === 'DECK_BUILDER') {
    return (
      <>
        {vsOverlay}
        <DeckBuilder
          initialRole={deckBuilderInitialRole}
          onBack={() => setCurrentScreen(deckBuilderInitialRole === 'BOT' ? 'LOBBY' : 'MANUAL')}
          onPlayWithDeck={(customDeck) => {
            saveLastSelectedDeckId(customDeck.id);
            handleStartSoloBot('Cardfighter', customDeck.id);
          }}
        />
      </>
    );
  }

  // 2.5 SCREEN: Customize Playmat
  if (currentScreen === 'CUSTOMIZE') {
    return (
      <>
        {vsOverlay}
        <PlaymatCustomizeView
          playmatTheme={playmatTheme}
          onChangePlaymatTheme={handleChangePlaymatTheme}
          performanceMode={performanceMode}
          onChangePerformanceMode={handleChangePerformanceMode}
          onBack={() => setCurrentScreen('MANUAL')}
        />
      </>
    );
  }

  // 3. SCREEN: Lobby (Default entry)
  if (currentScreen === 'LOBBY' || !roomState) {
    return (
      <>
        {vsOverlay}
        <Lobby
          onStartSoloBot={handleStartSoloBot}
          onCreateOnlineRoom={handleCreateOnlineRoom}
          onJoinOnlineRoom={handleJoinOnlineRoom}
          onCancelWaitingRoom={handleCancelWaitingRoom}
          onOpenManual={() => setCurrentScreen('MANUAL')}
          onOpenDeckBuilder={() => {
            setDeckBuilderInitialRole('PLAYER');
            setCurrentScreen('DECK_BUILDER');
          }}
          onOpenBotDeckBuilder={() => {
            setDeckBuilderInitialRole('BOT');
            setCurrentScreen('DECK_BUILDER');
          }}
          performanceMode={performanceMode}
          onChangePerformanceMode={handleChangePerformanceMode}
          waitingRoomCode={waitingRoomCode}
          isOnlineConnecting={onlineConnecting}
          initialRoomCode={initialInviteRoomCode}
          initialTab={initialInviteRoomCode ? 'multiplayer' : 'solo'}
          error={error}
        />
      </>
    );
  }

  // 4. SCREEN: Active Match
  const showMulligan = roomState.status === 'MULLIGAN' && !roomState.mulliganDone[myPlayerId];
  const myPlayerField = roomState.players[myPlayerId];
  const firstPlayerName = roomState.coinToss
    ? roomState.players[roomState.coinToss.firstPlayerId]?.name || 'ผู้เล่น'
    : 'ผู้เล่น';

  return (
    <>
      {vsOverlay}
      {recoveryNotice && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[120] max-w-md w-[calc(100%-2rem)] px-4 py-2.5 rounded-xl bg-amber-950/95 border border-amber-400/60 text-amber-100 text-xs font-semibold shadow-2xl flex items-center justify-between gap-3">
          <span>{recoveryNotice}</span>
          <button
            type="button"
            onClick={() => setRecoveryNotice(null)}
            className="px-2 py-0.5 rounded bg-amber-800/80 hover:bg-amber-700 text-[11px] font-bold cursor-pointer shrink-0"
          >
            ปิด
          </button>
        </div>
      )}

      {showCoinToss && roomState.coinToss && (
        <CoinTossModal
          result={roomState.coinToss.result}
          firstPlayerId={roomState.coinToss.firstPlayerId}
          myPlayerId={myPlayerId}
          firstPlayerName={firstPlayerName}
          onDismiss={() => setShowCoinToss(false)}
        />
      )}

      {!showCoinToss && showMulligan && myPlayerField && (
        <MulliganModal
          hand={myPlayerField.hand}
          onSubmit={(indices) => {
            handleGameAction({ type: 'MULLIGAN_SUBMIT', cardIndicesToMulligan: indices });
          }}
        />
      )}

      <PlaymatField
        roomState={roomState}
        myPlayerId={myPlayerId}
        isSoloBotMatch={gameMode === 'SOLO_BOT'}
        isMultiplayer={gameMode === 'MULTIPLAYER'}
        isReconnecting={isReconnecting}
        playmatTheme={playmatTheme}
        performanceMode={performanceMode}
        onChangePerformanceMode={handleChangePerformanceMode}
        onAction={handleGameAction}
        onSendChat={handleSendChat}
        onLeaveMatch={handleLeaveMatch}
        onRematch={() => {
          if (gameMode === 'SOLO_TEST' && lastTestDeck) {
            handleStartCardTest(lastTestDeck.deckId, lastTestDeck.customDeck);
          } else if (gameMode === 'SOLO_BOT') {
            handleStartSoloBot(
              myPlayerField?.name || 'Cardfighter',
              lastSoloConfig.deckId,
              lastSoloConfig.botDeckId,
              lastSoloConfig.botDifficulty,
              lastSoloConfig.botCustomDeck
            );
          } else if (gameMode === 'MULTIPLAYER') {
            if (mpTransportRef.current === 'WS' && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
              wsRef.current.send(JSON.stringify({ type: 'REQUEST_REMATCH' } satisfies SocketMessage));
            } else if (multiplayerSessionRef.current) {
              void sendHttpMultiplayerPost(
                '/api/mp/rematch',
                {},
                'ไม่สามารถส่งคำขอ Rematch ได้ในขณะนี้'
              );
            } else {
              setRecoveryNotice('ไม่สามารถส่งคำขอ Rematch ได้ในขณะนี้');
            }
          } else {
            handleLeaveMatch();
          }
        }}
      />
    </>
  );
}

export default function App() {
  const handlersRef = useRef<{
    onResetMatch: () => void;
    onAutoRecover: (detail: string) => void;
    onSanitizeRecover: (detail: string) => void;
  }>({
    onResetMatch: () => {},
    onAutoRecover: () => {},
    onSanitizeRecover: () => {},
  });

  return (
    <>
      <AppErrorBoundary
        onResetMatch={() => handlersRef.current.onResetMatch()}
        onAutoRecover={(detail) => handlersRef.current.onAutoRecover(detail)}
        onSanitizeRecover={(detail) => handlersRef.current.onSanitizeRecover(detail)}
      >
        <AppContent handlersRef={handlersRef} />
      </AppErrorBoundary>
      <Analytics />
    </>
  );
}
