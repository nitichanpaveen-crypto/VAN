import React, { useState, useEffect, useMemo } from 'react';
import { PREBUILT_DECKS, PrebuiltDeck } from '../data/decks';
import { CARD_DATABASE } from '../data/cards';
import { BotDifficulty, Card, CustomDeck } from '../types/game';
import {
  loadSavedDecks,
  loadLastSelectedDeckId,
  saveLastSelectedDeckId,
  loadSavedBotDecks,
  saveLastSelectedBotDeckId,
  getLastSelectedBotDeckId,
} from '../utils/deckStorage';
import { PerformanceMode, resolveEffectiveSmoothMode } from '../utils/performanceMode';
import { CardView } from './CardView';
import {
  Bot,
  Users,
  Sparkles,
  BookOpen,
  Copy,
  Check,
  Crown,
  Play,
  RotateCw,
  Wrench,
  Layers,
  ArrowLeft,
  ChevronRight,
  Home,
  ShieldAlert,
  Zap,
  X,
  RefreshCw,
  Link2,
  Loader2,
} from 'lucide-react';

interface LobbyProps {
  onStartSoloBot: (
    playerName: string,
    deckId: string,
    botDeckId: string,
    botDifficulty: BotDifficulty,
    botCustomDeck?: CustomDeck
  ) => void;
  onCreateOnlineRoom: (playerName: string, deckId: string) => void;
  onJoinOnlineRoom: (roomCode: string, playerName: string, deckId: string) => void;
  onCancelWaitingRoom?: () => void;
  onOpenManual: () => void;
  onOpenDeckBuilder: () => void;
  onOpenBotDeckBuilder?: () => void;
  performanceMode?: PerformanceMode;
  onChangePerformanceMode?: (mode: PerformanceMode) => void;
  waitingRoomCode?: string | null;
  isOnlineConnecting?: boolean;
  initialRoomCode?: string;
  initialTab?: 'solo' | 'multiplayer';
  error?: string | null;
}

const BOT_OPPONENT_DECKS = PREBUILT_DECKS.filter(
  (d) =>
    d.id === 'deck-valstrax' ||
    d.id === 'deck-cyber-dragon' ||
    d.id === 'deck-keter-luard' ||
    d.id === 'deck-darkstates-astroea'
);

interface NationCardTheme {
  selectedCard: string;
  unselectedCard: string;
  selectedBotCard: string;
  labelText: string;
  badge: string;
  botBadge: string;
  mainText: string;
}

function getNationCardTheme(nation?: string, nationThai?: string): NationCardTheme {
  const key = `${nation || ''} ${nationThai || ''}`.toLowerCase();
  if (key.includes('keter') || key.includes('เคเทอร์') || key.includes('เหลือง')) {
    return {
      selectedCard: 'bg-amber-950/35 border-amber-400 shadow-xl shadow-amber-500/20 ring-2 ring-amber-400/80',
      unselectedCard: 'bg-slate-900/60 border-slate-800 hover:border-amber-400/55 hover:bg-slate-900/80',
      selectedBotCard: 'bg-amber-950/40 border-amber-400 ring-1 ring-amber-400',
      labelText: 'text-amber-300',
      badge: 'bg-amber-400 text-slate-950',
      botBadge: 'bg-amber-400 text-slate-950',
      mainText: 'text-amber-300',
    };
  }
  if (key.includes('brandt') || key.includes('บรันท์') || key.includes('เทา')) {
    return {
      selectedCard: 'bg-slate-800/70 border-slate-300 shadow-xl shadow-slate-400/20 ring-2 ring-slate-300/80',
      unselectedCard: 'bg-slate-900/60 border-slate-800 hover:border-slate-400/60 hover:bg-slate-900/80',
      selectedBotCard: 'bg-slate-800/75 border-slate-300 ring-1 ring-slate-300',
      labelText: 'text-slate-300',
      badge: 'bg-slate-200 text-slate-950',
      botBadge: 'bg-slate-200 text-slate-950',
      mainText: 'text-slate-200',
    };
  }
  if (key.includes('dragon') || key.includes('ดราก้อน') || key.includes('แดง')) {
    return {
      selectedCard: 'bg-red-950/35 border-red-400 shadow-xl shadow-red-500/20 ring-2 ring-red-500/80',
      unselectedCard: 'bg-slate-900/60 border-slate-800 hover:border-red-500/55 hover:bg-slate-900/80',
      selectedBotCard: 'bg-red-950/40 border-red-400 ring-1 ring-red-400',
      labelText: 'text-red-300',
      badge: 'bg-red-500 text-white',
      botBadge: 'bg-red-500 text-white',
      mainText: 'text-red-300',
    };
  }
  if (key.includes('lyrical') || key.includes('ลิริคัล') || key.includes('ชมพู')) {
    return {
      selectedCard: 'bg-pink-950/35 border-pink-400 shadow-xl shadow-pink-500/20 ring-2 ring-pink-500/80',
      unselectedCard: 'bg-slate-900/60 border-slate-800 hover:border-pink-500/55 hover:bg-slate-900/80',
      selectedBotCard: 'bg-pink-950/40 border-pink-400 ring-1 ring-pink-400',
      labelText: 'text-pink-300',
      badge: 'bg-pink-400 text-slate-950',
      botBadge: 'bg-pink-400 text-slate-950',
      mainText: 'text-pink-300',
    };
  }
  if (key.includes('dark') || key.includes('ดาร์ค') || key.includes('น้ำเงิน') || key.includes('ม่วง')) {
    return {
      selectedCard: 'bg-blue-950/35 border-blue-400 shadow-xl shadow-blue-500/20 ring-2 ring-blue-500/80',
      unselectedCard: 'bg-slate-900/60 border-slate-800 hover:border-blue-500/55 hover:bg-slate-900/80',
      selectedBotCard: 'bg-blue-950/40 border-blue-400 ring-1 ring-blue-400',
      labelText: 'text-blue-300',
      badge: 'bg-blue-400 text-slate-950',
      botBadge: 'bg-blue-400 text-slate-950',
      mainText: 'text-blue-300',
    };
  }
  if (key.includes('stoicheia') || key.includes('สโตยเคีย') || key.includes('เขียว')) {
    return {
      selectedCard: 'bg-emerald-950/35 border-emerald-400 shadow-xl shadow-emerald-500/20 ring-2 ring-emerald-500/80',
      unselectedCard: 'bg-slate-900/60 border-slate-800 hover:border-emerald-500/55 hover:bg-slate-900/80',
      selectedBotCard: 'bg-emerald-950/40 border-emerald-400 ring-1 ring-emerald-400',
      labelText: 'text-emerald-300',
      badge: 'bg-emerald-400 text-slate-950',
      botBadge: 'bg-emerald-400 text-slate-950',
      mainText: 'text-emerald-300',
    };
  }
  return {
    selectedCard: 'bg-cyan-950/35 border-cyan-400 shadow-xl shadow-cyan-500/20 ring-2 ring-cyan-500/80',
    unselectedCard: 'bg-slate-900/60 border-slate-800 hover:border-cyan-500/55 hover:bg-slate-900/80',
    selectedBotCard: 'bg-cyan-950/40 border-cyan-400 ring-1 ring-cyan-400',
    labelText: 'text-cyan-300',
    badge: 'bg-cyan-400 text-slate-950',
    botBadge: 'bg-cyan-400 text-slate-950',
    mainText: 'text-cyan-300',
  };
}

function resolveDeckGrade3Vanguard(rideDeckCardIds: string[], mainDeckCardIds: string[]): Card | null {
  for (let i = rideDeckCardIds.length - 1; i >= 0; i--) {
    const c = CARD_DATABASE[rideDeckCardIds[i]];
    if (c && c.grade === 3 && c.cardType !== 'ORDER' && c.cardType !== 'G_UNIT') {
      return c;
    }
  }
  for (const id of mainDeckCardIds) {
    const c = CARD_DATABASE[id];
    if (c && c.grade === 3 && c.cardType !== 'ORDER' && c.cardType !== 'G_UNIT') {
      return c;
    }
  }
  return null;
}

interface UnifiedBotDeckItem {
  id: string;
  name: string;
  nation: string;
  nationThai?: string;
  isCustom: boolean;
  rideCount: number;
  mainCount: number;
  gCount: number;
  g3Vanguard: Card | null;
  prebuilt?: PrebuiltDeck;
  custom?: CustomDeck;
}

interface G3FilterOption {
  card: Card;
  count: number;
}

function buildG3FilterOptions(g3Cards: Array<Card | null>): G3FilterOption[] {
  const map = new Map<string, G3FilterOption>();
  for (const card of g3Cards) {
    if (!card) continue;
    const existing = map.get(card.id);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(card.id, { card, count: 1 });
    }
  }
  return Array.from(map.values());
}

export const Lobby: React.FC<LobbyProps> = ({
  onStartSoloBot,
  onCreateOnlineRoom,
  onJoinOnlineRoom,
  onCancelWaitingRoom,
  onOpenManual,
  onOpenDeckBuilder,
  onOpenBotDeckBuilder,
  performanceMode = 'AUTO',
  onChangePerformanceMode,
  waitingRoomCode,
  isOnlineConnecting = false,
  initialRoomCode = '',
  initialTab = 'solo',
  error,
}) => {
  const [playerName, setPlayerName] = useState('Cardfighter');
  const [customDecksList, setCustomDecksList] = useState<CustomDeck[]>([]);
  const [customBotDecksList, setCustomBotDecksList] = useState<CustomDeck[]>([]);
  const [selectedDeckId, setSelectedDeckId] = useState<string>(() => loadLastSelectedDeckId() || '');
  const [selectedBotDeckId, setSelectedBotDeckId] = useState<string>(
    getLastSelectedBotDeckId() || BOT_OPPONENT_DECKS.find((d) => d.id === 'deck-keter-luard')?.id || PREBUILT_DECKS[0].id
  );
  const [botDifficulty, setBotDifficulty] = useState<BotDifficulty>('NORMAL');
  const [roomCodeInput, setRoomCodeInput] = useState(() => initialRoomCode);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [publicRooms, setPublicRooms] = useState<
    Array<{ roomCode: string; hostName: string; nation: string; deckName?: string; createdAt?: number }>
  >([]);
  const [activeTab, setActiveTab] = useState<'solo' | 'multiplayer'>(() => initialTab);

  const [playerDeckPickerOpen, setPlayerDeckPickerOpen] = useState(false);
  const [playerG3FilterId, setPlayerG3FilterId] = useState<string>('ALL');

  const [botDeckPickerOpen, setBotDeckPickerOpen] = useState(false);
  const [botG3FilterId, setBotG3FilterId] = useState<string>('ALL');

  useEffect(() => {
    const saved = loadSavedDecks();
    setCustomDecksList(saved);
    const savedBots = loadSavedBotDecks();
    setCustomBotDecksList(savedBots);
    const preferredBot = getLastSelectedBotDeckId();
    if (
      preferredBot &&
      (BOT_OPPONENT_DECKS.some((d) => d.id === preferredBot) || savedBots.some((d) => d.id === preferredBot))
    ) {
      setSelectedBotDeckId(preferredBot);
    } else if (!BOT_OPPONENT_DECKS.some((d) => d.id === selectedBotDeckId) && !savedBots.some((d) => d.id === selectedBotDeckId)) {
      setSelectedBotDeckId(BOT_OPPONENT_DECKS[0]?.id || 'deck-keter-luard');
    }

    const preferred = loadLastSelectedDeckId();
    if (preferred && saved.some((d) => d.id === preferred)) {
      setSelectedDeckId(preferred);
    } else if (saved.length > 0) {
      setSelectedDeckId(saved[0].id);
      saveLastSelectedDeckId(saved[0].id);
    } else {
      setSelectedDeckId('');
    }
    fetchRooms();
  }, []);

  const fetchRooms = async (showSpinner = false) => {
    if (showSpinner) setRoomsLoading(true);
    try {
      const res = await fetch('/api/rooms', {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        const data = await res.json();
        setPublicRooms(data.rooms || []);
      }
    } catch {
      // ignore
    } finally {
      if (showSpinner) setRoomsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab !== 'multiplayer' || waitingRoomCode) return;
    fetchRooms();
    const interval = setInterval(() => {
      fetchRooms();
    }, 3000);
    return () => clearInterval(interval);
  }, [activeTab, waitingRoomCode]);

  const handleCopyCode = () => {
    if (!waitingRoomCode) return;
    navigator.clipboard.writeText(waitingRoomCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyInviteLink = () => {
    if (!waitingRoomCode || typeof window === 'undefined') return;
    const url = `${window.location.origin}/?room=${encodeURIComponent(waitingRoomCode)}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const playerDecksWithG3 = useMemo(
    () =>
      customDecksList.map((deck) => ({
        deck,
        g3Vanguard: resolveDeckGrade3Vanguard(deck.rideDeckCardIds, deck.mainDeckCardIds),
      })),
    [customDecksList]
  );

  const playerG3FilterOptions = useMemo(
    () => buildG3FilterOptions(playerDecksWithG3.map((item) => item.g3Vanguard)),
    [playerDecksWithG3]
  );

  const filteredPlayerDecks = useMemo(() => {
    if (playerG3FilterId === 'ALL') return playerDecksWithG3;
    return playerDecksWithG3.filter((item) => item.g3Vanguard?.id === playerG3FilterId);
  }, [playerDecksWithG3, playerG3FilterId]);

  const selectedPlayerEntry = useMemo(
    () => playerDecksWithG3.find((item) => item.deck.id === selectedDeckId) || playerDecksWithG3[0] || null,
    [playerDecksWithG3, selectedDeckId]
  );

  const unifiedBotDecks: UnifiedBotDeckItem[] = useMemo(() => {
    const customItems: UnifiedBotDeckItem[] = customBotDecksList.map((bDeck) => ({
      id: bDeck.id,
      name: bDeck.name,
      nation: bDeck.nation,
      nationThai: bDeck.nationThai,
      isCustom: true,
      rideCount: bDeck.rideDeckCardIds.length,
      mainCount: bDeck.mainDeckCardIds.length,
      gCount: bDeck.gDeckCardIds?.length || 0,
      g3Vanguard: resolveDeckGrade3Vanguard(bDeck.rideDeckCardIds, bDeck.mainDeckCardIds),
      custom: bDeck,
    }));
    const prebuiltItems: UnifiedBotDeckItem[] = BOT_OPPONENT_DECKS.map((pDeck) => ({
      id: pDeck.id,
      name: pDeck.name,
      nation: pDeck.nation,
      isCustom: false,
      rideCount: pDeck.rideDeckCardIds.length,
      mainCount: pDeck.mainDeckCardIds.length,
      gCount: pDeck.gDeckCardIds?.length || 0,
      g3Vanguard: resolveDeckGrade3Vanguard(pDeck.rideDeckCardIds, pDeck.mainDeckCardIds),
      prebuilt: pDeck,
    }));
    return [...customItems, ...prebuiltItems];
  }, [customBotDecksList]);

  const botG3FilterOptions = useMemo(
    () => buildG3FilterOptions(unifiedBotDecks.map((item) => item.g3Vanguard)),
    [unifiedBotDecks]
  );

  const filteredBotDecks = useMemo(() => {
    if (botG3FilterId === 'ALL') return unifiedBotDecks;
    return unifiedBotDecks.filter((item) => item.g3Vanguard?.id === botG3FilterId);
  }, [unifiedBotDecks, botG3FilterId]);

  const selectedBotEntry = useMemo(
    () => unifiedBotDecks.find((item) => item.id === selectedBotDeckId) || unifiedBotDecks[0] || null,
    [unifiedBotDecks, selectedBotDeckId]
  );

  const hasValidSelectedCustomDeck = Boolean(
    selectedDeckId && customDecksList.some((d) => d.id === selectedDeckId)
  );

  return (
    <div className="relative min-h-screen bg-black text-slate-100 flex flex-col justify-between font-sans overflow-x-hidden">
      {/* Dark/Black Visual Background */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-15 pointer-events-none"
        style={{ backgroundImage: `url('/assets/aistudio/Cardfight-Vanguard-Dear-Days-8_6c111e40.jpg')` }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/90 to-black/85 pointer-events-none" />

      {/* Top Header */}
      <header className="relative z-10 flex items-center justify-between px-4 sm:px-8 py-4 border-b border-neutral-800/90 bg-black/95">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center font-black text-black text-sm">
            VG
          </div>
          <span className="font-extrabold text-base tracking-tight text-white whitespace-nowrap">
            Vanguard <span className="text-amber-400">overDress</span>
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-end">
          {onChangePerformanceMode && (() => {
            const isSmooth = resolveEffectiveSmoothMode(performanceMode);
            const nextMode: PerformanceMode =
              performanceMode === 'AUTO'
                ? 'SMOOTH'
                : performanceMode === 'SMOOTH'
                  ? 'HIGH'
                  : 'AUTO';
            return (
              <button
                type="button"
                onClick={() => onChangePerformanceMode(nextMode)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isSmooth
                    ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300'
                    : 'bg-slate-900 border-slate-700 text-slate-300'
                }`}
                title="สลับโหมดลื่นไหล"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>
                  {performanceMode === 'AUTO'
                    ? isSmooth
                      ? 'ลื่น (Auto)'
                      : 'กราฟิก Auto'
                    : performanceMode === 'SMOOTH'
                      ? 'โหมดลื่น'
                      : 'ภาพเต็ม'}
                </span>
              </button>
            );
          })()}
          <button
            type="button"
            onClick={onOpenManual}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 border border-amber-500/50 hover:border-amber-400 text-xs font-bold text-amber-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Home className="w-3.5 h-3.5 text-amber-400" />
            <span>กลับหน้าหลัก</span>
          </button>
          <button
            type="button"
            onClick={onOpenDeckBuilder}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-pink-500 text-xs font-semibold text-pink-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Wrench className="w-3.5 h-3.5 text-pink-400" />
            <span>ระบบจัดเด็ค</span>
          </button>
          <button
            type="button"
            onClick={onOpenManual}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-400 text-xs font-semibold text-slate-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            <span>คู่มือฉบับย่อ</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 flex-1 max-w-4xl mx-auto w-full px-4 py-6 flex flex-col gap-6 justify-center">
        {/* Title & Tagline */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Standard Format Card Simulator
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md">
            STAND UP, THE VANGUARD!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto">
            เลือกเด็คที่คุณจัดเอง ประลองกับบอทหรือผู้เล่นออนไลน์ และปรับแต่งสนามแข่งขันได้ในหน้าปรับแต่ง
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-950/80 border border-red-700/80 text-red-200 text-xs text-center font-medium">
            {error}
          </div>
        )}

        {/* Player Name Input */}
        <div className="bg-neutral-950/95 border border-neutral-800 p-4 rounded-2xl shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="w-full sm:w-auto">
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              ชื่อผู้เล่น (Your Fighter Name)
            </label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              maxLength={16}
              className="bg-black border border-neutral-700 rounded-xl px-3 py-2 text-sm text-white font-bold w-full sm:w-64 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="text-right flex items-center gap-2">
            <button
              onClick={onOpenDeckBuilder}
              className="px-3 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-pink-600/30 hover:scale-102 transition-transform cursor-pointer"
            >
              <Wrench className="w-3.5 h-3.5" /> จัดเด็คใหม่ / ปรับแต่ง
            </button>
          </div>
        </div>

        {/* Player Deck Selection: Unified Collapsed Custom Deck Selector */}
        <div>
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 px-1">
            <span>เด็คจัดเองของคุณ ({customDecksList.length} เด็ค):</span>
            <button
              type="button"
              onClick={onOpenDeckBuilder}
              className="text-pink-400 hover:text-pink-300 normal-case font-bold flex items-center gap-1 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" /> ไปที่หน้าจัดเด็ค <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          {selectedPlayerEntry ? (() => {
            const { deck: cDeck, g3Vanguard } = selectedPlayerEntry;
            const theme = getNationCardTheme(cDeck.nation, cDeck.nationThai);
            return (
              <button
                type="button"
                onClick={() => {
                  setPlayerG3FilterId('ALL');
                  setPlayerDeckPickerOpen(true);
                }}
                className={`w-full p-3.5 sm:p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${theme.selectedCard}`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {g3Vanguard ? (
                    <div className="shrink-0 pointer-events-none">
                      <CardView card={g3Vanguard} size="sm" showPower={false} minimalBattleView />
                    </div>
                  ) : (
                    <div className="w-16 h-23 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-500 shrink-0">
                      <Layers className="w-6 h-6" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] uppercase font-bold tracking-wider ${theme.labelText}`}>
                        {cDeck.nationThai || cDeck.nation}
                      </span>
                      <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${theme.badge}`}>
                        SELECTED
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-black text-white truncate">{cDeck.name}</h3>
                    {g3Vanguard && (
                      <div className="text-[11px] text-slate-300 truncate">
                        VG G3: <span className="font-bold text-white">{g3Vanguard.name}</span>
                      </div>
                    )}
                    <div className="text-[11px] text-slate-400 tabular-nums">
                      Ride: {cDeck.rideDeckCardIds.length} ใบ · Main: {cDeck.mainDeckCardIds.length} ใบ
                      {cDeck.gDeckCardIds?.length ? ` · G-Zone: ${cDeck.gDeckCardIds.length}` : ''}
                    </div>
                  </div>
                </div>

                <div className="shrink-0 flex flex-col items-end gap-1">
                  <span className="px-3 py-1.5 rounded-xl bg-black/50 border border-white/15 text-xs font-extrabold text-white flex items-center gap-1 whitespace-nowrap">
                    เลือกเด็ค ({customDecksList.length})
                    <ChevronRight className="w-4 h-4" />
                  </span>
                  <span className="text-[10px] text-slate-300 hidden sm:inline">
                    คลิกเพื่อดูและคัดกรอง G3
                  </span>
                </div>
              </button>
            );
          })() : (
            <div className="p-5 rounded-2xl bg-slate-950/90 border border-dashed border-pink-500/40 text-center flex flex-col items-center gap-2.5">
              <ShieldAlert className="w-7 h-7 text-pink-400" />
              <div>
                <h3 className="text-sm font-bold text-white">ยังไม่มีเด็คที่คุณจัดเอง</h3>
                <p className="text-xs text-slate-400 mt-1">
                  กรุณาสร้างเด็คใหม่ในระบบจัดเด็คก่อนเริ่มเล่น
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenDeckBuilder}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg cursor-pointer"
              >
                <Wrench className="w-4 h-4" /> เปิดหน้าจัดเด็ค
              </button>
            </div>
          )}
        </div>

        {/* Waiting Room Modal / Card if Host waiting for Player 2 */}
        {waitingRoomCode ? (
          <div className="p-6 rounded-3xl bg-slate-900 border border-amber-500/50 shadow-2xl flex flex-col items-center text-center gap-4 animate-in zoom-in-95">
            <RotateCw className="w-8 h-8 text-amber-400 animate-spin" />
            <div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-amber-400 block mb-1">
                สร้างห้องออนไลน์สำเร็จ! (Room Created)
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white">แชร์รหัสห้องหรือลิงก์เชิญให้คู่ต่อสู้</h2>
              <p className="text-xs text-slate-400 mt-1 max-w-md">
                กำลังรอผู้เล่นคนที่ 2 เข้าร่วมห้อง... เมื่อเข้าครบแล้วระบบจะทอยเหรียญและเริ่มการประลองทันที (ห้องนี้แสดงในรายการห้องสาธารณะด้วย)
              </p>
            </div>

            <div className="flex items-center gap-2 bg-slate-950 px-5 py-3 rounded-2xl border border-slate-800">
              <span className="font-mono text-2xl font-extrabold tracking-widest text-amber-400">
                {waitingRoomCode}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
                title="คัดลอกรหัสห้อง"
              >
                {copiedCode ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyInviteLink}
                className="px-4 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Link2 className="w-4 h-4" />}
                <span>{copiedLink ? 'คัดลอกลิงก์เชิญแล้ว!' : 'คัดลอกลิงก์เชิญเพื่อน'}</span>
              </button>

              {onCancelWaitingRoom && (
                <button
                  type="button"
                  onClick={onCancelWaitingRoom}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-rose-950/80 border border-slate-700 hover:border-rose-500/60 text-slate-200 hover:text-rose-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>ยกเลิกห้อง / กลับล็อบบี้</span>
                </button>
              )}
            </div>
            {copiedCode && <span className="text-xs text-emerald-400">คัดลอกรหัสห้องแล้ว!</span>}
          </div>
        ) : (
          /* Game Mode Tabs & Action Area */
          <div className="bg-neutral-950 border border-neutral-800 rounded-3xl p-5 shadow-2xl flex flex-col gap-5">
            {/* Tab switchers */}
            <div className="flex items-center gap-2 p-1 bg-black rounded-xl border border-neutral-800">
              <button
                onClick={() => setActiveTab('solo')}
                className={`flex-1 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'solo'
                    ? 'bg-amber-500 text-black shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Bot className="w-4 h-4" /> Solo Practice vs AI Bot
              </button>
              <button
                onClick={() => setActiveTab('multiplayer')}
                className={`flex-1 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'multiplayer'
                    ? 'bg-amber-500 text-black shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Users className="w-4 h-4" /> Online Real-Time Multiplayer
              </button>
            </div>

            {/* Tab Content 1: Solo vs Bot */}
            {activeTab === 'solo' && (
              <div className="flex flex-col gap-4 py-1">
                {/* Unified Collapsed Bot Opponent Deck Selector */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      เด็คฝั่งบอท ({unifiedBotDecks.length} เด็ค):
                    </span>
                    <button
                      type="button"
                      onClick={onOpenBotDeckBuilder || onOpenDeckBuilder}
                      className="text-[11px] font-bold text-amber-300 hover:text-amber-200 flex items-center gap-1 cursor-pointer"
                    >
                      <Wrench className="w-3 h-3" /> จัดเด็คให้บอท
                    </button>
                  </div>

                  {selectedBotEntry && (() => {
                    const theme = getNationCardTheme(selectedBotEntry.nation, selectedBotEntry.nationThai);
                    return (
                      <button
                        type="button"
                        onClick={() => {
                          setBotG3FilterId('ALL');
                          setBotDeckPickerOpen(true);
                        }}
                        className={`w-full p-3 sm:p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${theme.selectedBotCard}`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {selectedBotEntry.g3Vanguard ? (
                            <div className="shrink-0 pointer-events-none">
                              <CardView card={selectedBotEntry.g3Vanguard} size="sm" showPower={false} minimalBattleView />
                            </div>
                          ) : (
                            <div className="w-16 h-23 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-500 shrink-0">
                              <Bot className="w-6 h-6" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`text-[10px] font-extrabold uppercase ${theme.labelText}`}>
                                {selectedBotEntry.nationThai || selectedBotEntry.nation}
                                {selectedBotEntry.isCustom ? ' (Bot Custom)' : ''}
                              </span>
                              <span className={`text-[9px] px-1.5 py-0.5 rounded font-black ${theme.botBadge}`}>
                                BOT DECK
                              </span>
                            </div>
                            <div className="text-xs sm:text-sm font-extrabold text-white truncate">
                              {selectedBotEntry.name}
                            </div>
                            {selectedBotEntry.g3Vanguard && (
                              <div className="text-[11px] text-slate-300 truncate">
                                VG G3: <span className="font-bold text-white">{selectedBotEntry.g3Vanguard.name}</span>
                              </div>
                            )}
                            <div className="text-[10px] text-slate-400 tabular-nums">
                              Ride {selectedBotEntry.rideCount} · Main {selectedBotEntry.mainCount}
                              {selectedBotEntry.gCount > 0 ? ` · G ${selectedBotEntry.gCount}` : ''}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 flex flex-col items-end gap-1">
                          <span className="px-3 py-1.5 rounded-xl bg-black/50 border border-white/15 text-xs font-extrabold text-white flex items-center gap-1 whitespace-nowrap">
                            เลือกเด็คบอท ({unifiedBotDecks.length})
                            <ChevronRight className="w-4 h-4" />
                          </span>
                          <span className="text-[10px] text-slate-300 hidden sm:inline">
                            คลิกเพื่อดูและคัดกรอง G3
                          </span>
                        </div>
                      </button>
                    );
                  })()}
                </div>

                {/* Bot Difficulty Selector */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                    ระดับความยากบอท (Bot Difficulty):
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setBotDifficulty('NORMAL')}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-extrabold transition-all cursor-pointer ${
                        botDifficulty === 'NORMAL'
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 ring-1 ring-emerald-400'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      ธรรมดา (Normal)
                    </button>
                    <button
                      type="button"
                      onClick={() => setBotDifficulty('HARD')}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-extrabold transition-all cursor-pointer ${
                        botDifficulty === 'HARD'
                          ? 'bg-rose-500/20 border-rose-400 text-rose-300 ring-1 ring-rose-400'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      ยาก (Hard · Guard & Attack AI)
                    </button>
                  </div>
                </div>

                <div className="flex flex-col-reverse sm:flex-row items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onOpenManual}
                    className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-slate-500 text-slate-200 font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <ArrowLeft className="w-4 h-4" /> กลับหน้าหลัก
                  </button>
                  <button
                    disabled={!hasValidSelectedCustomDeck}
                    onClick={() => {
                      const pickedCustomBot = customBotDecksList.find((d) => d.id === selectedBotDeckId);
                      onStartSoloBot(
                        playerName,
                        selectedDeckId,
                        selectedBotDeckId,
                        botDifficulty,
                        pickedCustomBot
                      );
                    }}
                    className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-black font-black text-sm uppercase tracking-wider shadow-xl shadow-amber-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Play className="w-5 h-5 fill-current" /> Start Fight vs AI Bot
                  </button>
                </div>
              </div>
            )}

            {/* Tab Content 2: Online Multiplayer */}
            {activeTab === 'multiplayer' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Create Room */}
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                        <Crown className="w-4 h-4 text-amber-400" /> สร้างห้องใหม่ (Host New Match)
                      </h4>
                      <p className="text-xs text-slate-400 mt-1">
                        เปิดห้องด้วยเด็คที่เลือก รับรหัสห้องหรือลิงก์เพื่อชวนเพื่อนมาประลองแบบเรียลไทม์
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!hasValidSelectedCustomDeck || isOnlineConnecting}
                      onClick={() => onCreateOnlineRoom(playerName, selectedDeckId)}
                      className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-black font-bold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      {isOnlineConnecting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>กำลังสร้างห้อง...</span>
                        </>
                      ) : (
                        <span>สร้างห้อง (Create Room)</span>
                      )}
                    </button>
                  </div>

                  {/* Join with Code */}
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-sky-400" /> เข้าร่วมด้วยรหัสห้อง (Join via Code)
                      </h4>
                      <p className="text-xs text-slate-400 mt-1">
                        กรอกรหัสห้องจากคู่ต่อสู้ (เช่น VG-XXXX) เพื่อเข้าสู่สนามแข่งทันที
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={roomCodeInput}
                        onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && roomCodeInput.trim() && hasValidSelectedCustomDeck && !isOnlineConnecting) {
                            onJoinOnlineRoom(roomCodeInput.trim(), playerName, selectedDeckId);
                          }
                        }}
                        placeholder="VG-XXXX"
                        maxLength={10}
                        className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white font-mono uppercase focus:outline-none focus:border-sky-400"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (roomCodeInput.trim() && hasValidSelectedCustomDeck && !isOnlineConnecting) {
                            onJoinOnlineRoom(roomCodeInput.trim(), playerName, selectedDeckId);
                          }
                        }}
                        disabled={!roomCodeInput.trim() || !hasValidSelectedCustomDeck || isOnlineConnecting}
                        className="px-4 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-black font-bold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        {isOnlineConnecting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                        <span>เข้าร่วม</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Open Lobbies list (auto-refreshes every 3s) */}
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      ห้องที่เปิดรอคู่ต่อสู้อยู่ ({publicRooms.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => fetchRooms(true)}
                      disabled={roomsLoading}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-300 flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <RefreshCw className={`w-3 h-3 ${roomsLoading ? 'animate-spin' : ''}`} />
                      <span>รีเฟรช</span>
                    </button>
                  </div>

                  {publicRooms.length > 0 ? (
                    <div className="space-y-2">
                      {publicRooms.map((room) => (
                        <div
                          key={room.roomCode}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-500/40 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-extrabold text-white truncate">
                                ห้องของ {room.hostName}
                              </span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/30 text-amber-300 font-mono">
                                {room.roomCode}
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-400 block truncate mt-0.5">
                              {room.nation}{room.deckName ? ` · ${room.deckName}` : ''}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={!hasValidSelectedCustomDeck || isOnlineConnecting}
                            onClick={() => onJoinOnlineRoom(room.roomCode, playerName, selectedDeckId)}
                            className="shrink-0 px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-black text-xs font-black cursor-pointer"
                          >
                            เข้าร่วมสู้
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-5 text-center text-xs text-slate-400">
                      ยังไม่มีห้องออนไลน์ที่เปิดรออยู่ — กด <strong className="text-amber-300">สร้างห้อง</strong> ด้านบนเพื่อให้เพื่อนเข้าร่วมได้เลย
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Player Custom Deck Picker Modal (Grade 3 Vanguard Filter Only) */}
      {playerDeckPickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-sm">
          <div className="w-full max-w-3xl max-h-[88vh] rounded-3xl bg-slate-950 border border-amber-500/40 shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-slate-800">
              <div>
                <h2 className="text-base font-black text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-amber-400" />
                  เลือกเด็คของคุณ ({filteredPlayerDecks.length} / {customDecksList.length})
                </h2>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  คัดกรองตามหน้าแวนการ์ดเกรด 3
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPlayerDeckPickerOpen(false)}
                className="w-9 h-9 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
                aria-label="ปิด"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Grade 3 Vanguard Filter Bar */}
            <div className="px-4 sm:px-5 py-3 border-b border-slate-800/80 bg-slate-900/60">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setPlayerG3FilterId('ALL')}
                  className={`shrink-0 px-3 py-2 rounded-xl border text-xs font-extrabold transition-all cursor-pointer ${
                    playerG3FilterId === 'ALL'
                      ? 'bg-amber-500 border-amber-400 text-slate-950 shadow'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  ทั้งหมด ({customDecksList.length})
                </button>
                {playerG3FilterOptions.map(({ card, count }) => {
                  const active = playerG3FilterId === card.id;
                  return (
                    <button
                      type="button"
                      key={card.id}
                      onClick={() => setPlayerG3FilterId(card.id)}
                      className={`shrink-0 p-1.5 pr-2.5 rounded-xl border flex items-center gap-2 transition-all cursor-pointer max-w-[210px] ${
                        active
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200 ring-1 ring-amber-400'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div className="shrink-0 pointer-events-none">
                        <CardView card={card} size="xs" showPower={false} minimalBattleView />
                      </div>
                      <div className="text-left min-w-0">
                        <div className="text-[11px] font-bold leading-tight truncate">{card.name}</div>
                        <div className="text-[10px] text-slate-400 font-semibold">{count} เด็ค</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Deck List Grid */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              {filteredPlayerDecks.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredPlayerDecks.map(({ deck: cDeck, g3Vanguard }) => {
                    const isSelected = selectedDeckId === cDeck.id;
                    const theme = getNationCardTheme(cDeck.nation, cDeck.nationThai);
                    return (
                      <button
                        type="button"
                        key={cDeck.id}
                        onClick={() => {
                          setSelectedDeckId(cDeck.id);
                          saveLastSelectedDeckId(cDeck.id);
                          setPlayerDeckPickerOpen(false);
                        }}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                          isSelected ? theme.selectedCard : theme.unselectedCard
                        }`}
                      >
                        {g3Vanguard ? (
                          <div className="shrink-0 pointer-events-none">
                            <CardView card={g3Vanguard} size="sm" showPower={false} minimalBattleView />
                          </div>
                        ) : (
                          <div className="w-16 h-23 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-500 shrink-0">
                            <Layers className="w-5 h-5" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-[10px] uppercase font-bold tracking-wider truncate ${theme.labelText}`}>
                              {cDeck.nationThai || cDeck.nation}
                            </span>
                            {isSelected && (
                              <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded shrink-0 ${theme.badge}`}>
                                SELECTED
                              </span>
                            )}
                          </div>
                          <div className="text-sm font-bold text-white truncate">{cDeck.name}</div>
                          {g3Vanguard && (
                            <div className="text-[11px] text-slate-300 truncate">
                              VG G3: {g3Vanguard.name}
                            </div>
                          )}
                          <div className="text-[10px] text-slate-400 tabular-nums">
                            Ride: {cDeck.rideDeckCardIds.length} · Main: {cDeck.mainDeckCardIds.length}
                            {cDeck.gDeckCardIds?.length ? ` · G: ${cDeck.gDeckCardIds.length}` : ''}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="py-10 text-center text-xs text-slate-400">
                  ไม่พบเด็คที่ใช้หน้าแวนการ์ดเกรด 3 นี้
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bot Opponent Deck Picker Modal (Grade 3 Vanguard Filter Only) */}
      {botDeckPickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-sm">
          <div className="w-full max-w-3xl max-h-[88vh] rounded-3xl bg-slate-950 border border-amber-500/40 shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-slate-800">
              <div>
                <h2 className="text-base font-black text-white flex items-center gap-2">
                  <Bot className="w-4 h-4 text-amber-400" />
                  เลือกเด็คฝั่งบอท ({filteredBotDecks.length} / {unifiedBotDecks.length})
                </h2>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  คัดกรองตามหน้าแวนการ์ดเกรด 3
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBotDeckPickerOpen(false)}
                className="w-9 h-9 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
                aria-label="ปิด"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Grade 3 Vanguard Filter Bar */}
            <div className="px-4 sm:px-5 py-3 border-b border-slate-800/80 bg-slate-900/60">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setBotG3FilterId('ALL')}
                  className={`shrink-0 px-3 py-2 rounded-xl border text-xs font-extrabold transition-all cursor-pointer ${
                    botG3FilterId === 'ALL'
                      ? 'bg-amber-500 border-amber-400 text-slate-950 shadow'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  ทั้งหมด ({unifiedBotDecks.length})
                </button>
                {botG3FilterOptions.map(({ card, count }) => {
                  const active = botG3FilterId === card.id;
                  return (
                    <button
                      type="button"
                      key={card.id}
                      onClick={() => setBotG3FilterId(card.id)}
                      className={`shrink-0 p-1.5 pr-2.5 rounded-xl border flex items-center gap-2 transition-all cursor-pointer max-w-[210px] ${
                        active
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200 ring-1 ring-amber-400'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div className="shrink-0 pointer-events-none">
                        <CardView card={card} size="xs" showPower={false} minimalBattleView />
                      </div>
                      <div className="text-left min-w-0">
                        <div className="text-[11px] font-bold leading-tight truncate">{card.name}</div>
                        <div className="text-[10px] text-slate-400 font-semibold">{count} เด็ค</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bot Deck List Grid */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              {filteredBotDecks.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredBotDecks.map((item) => {
                    const picked = selectedBotDeckId === item.id;
                    const theme = getNationCardTheme(item.nation, item.nationThai);
                    return (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => {
                          setSelectedBotDeckId(item.id);
                          saveLastSelectedBotDeckId(item.id);
                          setBotDeckPickerOpen(false);
                        }}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                          picked ? theme.selectedBotCard : theme.unselectedCard
                        }`}
                      >
                        {item.g3Vanguard ? (
                          <div className="shrink-0 pointer-events-none">
                            <CardView card={item.g3Vanguard} size="sm" showPower={false} minimalBattleView />
                          </div>
                        ) : (
                          <div className="w-16 h-23 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-500 shrink-0">
                            <Bot className="w-5 h-5" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-[10px] font-extrabold uppercase truncate ${theme.labelText}`}>
                              {item.nationThai || item.nation}
                              {item.isCustom ? ' (Bot Custom)' : ' (มาตรฐาน)'}
                            </span>
                            {picked && (
                              <span className={`text-[9px] px-1.5 py-0.5 rounded font-black shrink-0 ${theme.botBadge}`}>
                                BOT DECK
                              </span>
                            )}
                          </div>
                          <div className="text-sm font-extrabold text-white truncate">{item.name}</div>
                          {item.g3Vanguard && (
                            <div className="text-[11px] text-slate-300 truncate">
                              VG G3: {item.g3Vanguard.name}
                            </div>
                          )}
                          <div className="text-[10px] text-slate-400 tabular-nums">
                            Ride {item.rideCount} · Main {item.mainCount}
                            {item.gCount > 0 ? ` · G ${item.gCount}` : ''}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="py-10 text-center text-xs text-slate-400">
                  ไม่พบเด็คบอทที่ใช้หน้าแวนการ์ดเกรด 3 นี้
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="relative z-10 text-center py-4 border-t border-slate-800/60 text-xs text-slate-500">
        Cardfight!! Vanguard overDress Fan Simulator · Touch-ready for Android & Mobile Web
      </footer>
    </div>
  );
};
