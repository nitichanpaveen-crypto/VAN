import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { Card, CustomDeck, Nation } from '../types/game';
import { CARD_DATABASE } from '../data/cards';
import { PREBUILT_DECKS } from '../data/decks';
import {
  saveCustomDeck,
  loadSavedDecks,
  deleteCustomDeck,
  saveBotDeck,
  loadSavedBotDecks,
  deleteBotDeck,
  saveLastSelectedBotDeckId,
  DEFAULT_SAMPLE_DECK,
  getInitialActiveDeck,
  saveLastSelectedDeckId,
  mapThaiNationToEnglish,
  mapEnglishNationToThai,
} from '../utils/deckStorage';
import {
  DeckZoneTab,
  FilterCardCategory,
  FilterNationOption,
  NATION_FILTER_OPTIONS,
  ALL_FILTER_NATIONS,
  ALL_FILTER_GRADES,
  isNoNationCard,
  isRegalisPieceCard,
  getCardMaxCopies,
  getCardNameCopyTotals,
  getCardCategoryThai,
  getCardNationColorMeta,
  filterDeckBuilderCards,
} from '../utils/deckFilter';
import { resolveCardImageUrl } from '../utils/cardImage';
import { isSentinelCard } from '../utils/gameLogic';
import {
  Crown,
  ArrowLeft,
  Save,
  Play,
  Trash2,
  Sparkles,
  Search,
  FolderOpen,
  X,
  Check,
  Copy,
  Upload,
  BookOpen,
  Minus,
  Plus,
  SlidersHorizontal,
} from 'lucide-react';

interface DeckCounts {
  ride: number;
  main: number;
}

interface DeckBuilderProps {
  onBack: () => void;
  onPlayWithDeck: (customDeck: CustomDeck) => void;
  initialRole?: 'PLAYER' | 'BOT';
}

interface GridCardTileProps {
  card: Card;
  rideCount: number;
  mainCount: number;
  sameNameTotal: number;
  activeTab: DeckZoneTab;
  isCrestEquipped: boolean;
  onInspect: (cardId: string) => void;
  onChangeQty: (cardId: string, type: 'ride' | 'main', delta: number) => void;
  onToggleCrest: (card: Card) => void;
}

const GridCardTile: React.FC<GridCardTileProps> = React.memo(({
  card,
  rideCount,
  mainCount,
  sameNameTotal,
  activeTab,
  isCrestEquipped,
  onInspect,
  onChangeQty,
  onToggleCrest,
}) => {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [card.id, card.image]);

  const imageUrl = resolveCardImageUrl(card.image);
  const showImage = Boolean(imageUrl && !imageError);
  const nationMeta = getCardNationColorMeta(card);
  const categoryLabel = getCardCategoryThai(card);
  const maxCopies = getCardMaxCopies(card);

  const isRideMode =
    activeTab === 'RIDELINE' &&
    (card.isRideLine || card.isRideDeck) &&
    card.grade >= 0 &&
    card.grade <= 3;

  const displayQty =
    card.cardType === 'CREST'
      ? isCrestEquipped
        ? 1
        : 0
      : isRideMode
      ? rideCount
      : mainCount;

  const isCrestCard = card.cardType === 'CREST';
  const totalInDeck =
    isCrestCard ? (isCrestEquipped ? 1 : 0) : rideCount + mainCount;

  return (
    <div
      className={`rounded-2xl bg-[#101631] border p-2 flex flex-col justify-between transition-colors ${
        isCrestCard ? 'col-span-2' : ''
      } ${
        totalInDeck > 0
          ? 'border-amber-400/70 bg-[#141c3d]'
          : 'border-[#232d56] hover:border-[#394885]'
      }`}
    >
      {/* Card Art + Title (click to open Card Detail Modal) */}
      <div onClick={() => onInspect(card.id)} className="cursor-pointer group flex flex-col">
        <div className="rainbow-card-border rounded-[13px] p-[1.5px] shadow-md">
          <div
            className={`relative w-full ${
              isCrestCard ? 'aspect-[16/11] bg-slate-950' : 'aspect-[3/4]'
            } rounded-[11px] overflow-hidden bg-gradient-to-br ${
              card.artPlaceholderGradient || 'from-slate-800 to-slate-900'
            } flex items-center justify-center`}
          >
            {showImage && imageUrl ? (
              <img
                src={imageUrl}
                alt={card.name}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                onError={() => setImageError(true)}
                className={`w-full h-full ${
                  isCrestCard ? 'object-contain bg-slate-950' : 'object-cover'
                } transition-transform duration-200 group-hover:scale-[1.03]`}
              />
            ) : (
              <div className="p-2 text-center flex flex-col items-center justify-center gap-1.5">
                <span className="font-mono text-xs font-bold text-amber-300 tabular-nums">
                  G{card.grade}
                </span>
                <span className="text-[11px] font-bold rainbow-card-name line-clamp-3 leading-snug">
                  {card.name}
                </span>
                {!card.cardType.includes('ORDER') && card.cardType !== 'CREST' && card.cardType !== 'MARKER' && card.power > 0 && (
                  <span className="text-[10px] font-mono text-slate-200/80 tabular-nums">
                    {card.power.toLocaleString()}
                  </span>
                )}
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[5] holo-card-foil opacity-20"
            />
          </div>
        </div>

        {/* Title */}
        <h3 className="mt-2 text-xs sm:text-[13px] font-bold rainbow-card-name text-center leading-snug line-clamp-2 min-h-[2.25rem] transition-colors">
          {card.name}
        </h3>

        {/* Quiet Meta Line matching screenshot */}
        <div className="mt-1 flex items-center justify-center gap-1 text-[10px] sm:text-[11px] text-slate-400 text-center leading-tight flex-wrap">
          <span className={`w-2 h-2 rounded-full shrink-0 ${nationMeta.dotClass}`} />
          {nationMeta.secondaryDotClass && (
            <span className={`w-2 h-2 rounded-full shrink-0 ${nationMeta.secondaryDotClass}`} />
          )}
          <span>{nationMeta.label}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">G{card.grade}</span>
          <span aria-hidden="true">·</span>
          <span>{categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">สูงสุด {maxCopies}</span>
        </div>

        {card.cardType !== 'CREST' && rideCount > 0 && !isRideMode && (
          <div className="mt-0.5 text-[10px] font-semibold text-amber-300 text-center tabular-nums">
            ไรด์ไลน์ ×{rideCount}
          </div>
        )}
        {card.cardType !== 'CREST' && sameNameTotal > totalInDeck && (
          <div className="mt-0.5 text-[10px] font-bold text-emerald-300 text-center tabular-nums">
            รวมทุก Art {sameNameTotal}/{maxCopies}
          </div>
        )}
      </div>

      {/* Direct Stepper / Crest Toggle */}
      <div className="mt-2.5 pt-1">
        {card.cardType === 'CREST' ? (
          <button
            type="button"
            onClick={() => onToggleCrest(card)}
            className={`w-full min-h-[36px] rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              isCrestEquipped
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-[#1d2549] hover:bg-[#2a3568] text-slate-100 border border-[#323e75]'
            }`}
          >
            {isCrestEquipped ? 'ใส่แล้ว ✓' : 'ติดตั้งเคส'}
          </button>
        ) : (
          <div className="flex items-center justify-between gap-1 px-0.5">
            <button
              type="button"
              onClick={() => onChangeQty(card.id, isRideMode ? 'ride' : 'main', -1)}
              aria-label={`ลดจำนวน ${card.name}`}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#1b2242] hover:bg-[#283363] border border-[#2f3b70] text-slate-200 flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span
              className={`text-sm sm:text-base font-extrabold tabular-nums min-w-[1.5rem] text-center ${
                displayQty > 0 ? 'text-amber-300' : 'text-slate-200'
              }`}
            >
              {displayQty}
            </span>
            <button
              type="button"
              onClick={() => onChangeQty(card.id, isRideMode ? 'ride' : 'main', 1)}
              aria-label={`เพิ่มจำนวน ${card.name}`}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#1b2242] hover:bg-[#283363] border border-[#2f3b70] text-slate-200 flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
});

export const DeckBuilder: React.FC<DeckBuilderProps> = ({
  onBack,
  onPlayWithDeck,
  initialRole = 'PLAYER',
}) => {
  const allCardsList = useMemo(() => Object.values(CARD_DATABASE), []);

  // 0. Player Deck vs Bot Deck Workspace Mode
  const [deckRole, setDeckRole] = useState<'PLAYER' | 'BOT'>(initialRole);

  // 1. Segmented Zone Tab
  const [activeTab, setActiveTab] = useState<DeckZoneTab>('MAIN');

  // 2. Applied 3-Column Filter State
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<FilterCardCategory>('ALL');
  const [filterNations, setFilterNations] = useState<FilterNationOption[]>(ALL_FILTER_NATIONS);
  const [filterGrades, setFilterGrades] = useState<number[]>(ALL_FILTER_GRADES);
  const [searchQuery, setSearchQuery] = useState('');

  // Staged draft state inside the Filter Overlay Modal
  const [draftCategory, setDraftCategory] = useState<FilterCardCategory>('ALL');
  const [draftNations, setDraftNations] = useState<FilterNationOption[]>(ALL_FILTER_NATIONS);
  const [draftGrades, setDraftGrades] = useState<number[]>(ALL_FILTER_GRADES);

  // 3. Saved Decks Management Modal
  const [deckManagerOpen, setDeckManagerOpen] = useState(false);
  const [managerTab, setManagerTab] = useState<'SAVE' | 'LOAD' | 'TEMPLATES' | 'IMPORT'>('LOAD');
  const [savedDecks, setSavedDecks] = useState<CustomDeck[]>([]);
  const [savedBotDecks, setSavedBotDecks] = useState<CustomDeck[]>([]);
  const [importJsonText, setImportJsonText] = useState('');

  const initialActiveDeck = useMemo(() => getInitialActiveDeck(), []);
  const [currentDeckId, setCurrentDeckId] = useState<string>(() => initialActiveDeck.id);

  const buildClampedDeckCounts = useCallback((deck: CustomDeck): { counts: Record<string, DeckCounts>; clampedCards: string[] } => {
    const initial: Record<string, DeckCounts> = {};
    const clampedSet = new Set<string>();
    const nameTotals: Record<string, number> = {};
    const rideGrades = new Set<number>();
    let sentinelTotal = 0;
    let healTotal = 0;
    let overTotal = 0;
    let regalisTotal = 0;

    const addWithLimit = (id: string, slot: 'ride' | 'main') => {
      const card = CARD_DATABASE[id];
      const maxAllowed = card
        ? card.cardType === 'MARKER' || card.cardType === 'TOKEN_UNIT'
          ? 10
          : getCardMaxCopies(card)
        : 4;
      const keyName = card ? card.name.trim() : id;
      const currentNameTotal = nameTotals[keyName] || 0;
      if (currentNameTotal >= maxAllowed) {
        if (card) clampedSet.add(card.name);
        return;
      }
      if (card && slot === 'ride') {
        if (card.cardType === 'TOKEN_UNIT' || card.cardType === 'MARKER' || rideGrades.has(card.grade)) {
          clampedSet.add(card.name);
          return;
        }
        rideGrades.add(card.grade);
      }
      if (card && slot === 'main') {
        if (isSentinelCard(card) && sentinelTotal >= 4) {
          clampedSet.add(card.name);
          return;
        }
        if (card.triggerType === 'HEAL' && healTotal >= 4) {
          clampedSet.add(card.name);
          return;
        }
        if (card.triggerType === 'OVER' && overTotal >= 1) {
          clampedSet.add(card.name);
          return;
        }
      }
      if (card && isRegalisPieceCard(card) && regalisTotal >= 1) {
        clampedSet.add(card.name);
        return;
      }
      initial[id] = initial[id] || { ride: 0, main: 0 };
      initial[id][slot] += 1;
      nameTotals[keyName] = currentNameTotal + 1;
      if (card && slot === 'main') {
        if (isSentinelCard(card)) sentinelTotal += 1;
        if (card.triggerType === 'HEAL') healTotal += 1;
        if (card.triggerType === 'OVER') overTotal += 1;
      }
      if (card && isRegalisPieceCard(card)) regalisTotal += 1;
    };
    deck.rideDeckCardIds.forEach((id) => addWithLimit(id, 'ride'));
    deck.mainDeckCardIds.forEach((id) => addWithLimit(id, 'main'));
    (deck.gDeckCardIds || []).forEach((id) => addWithLimit(id, 'main'));
    (deck.markerCardIds || []).forEach((id) => addWithLimit(id, 'main'));
    (deck.tokenCardIds || []).forEach((id) => addWithLimit(id, 'main'));
    return { counts: initial, clampedCards: Array.from(clampedSet) };
  }, []);

  // Deck state: map of cardId -> { ride, main } (Note: G_UNIT / MARKER / TOKEN_UNIT use `main` slot for their respective pools)
  const [deckCards, setDeckCards] = useState<Record<string, DeckCounts>>(() => {
    return buildClampedDeckCounts(initialActiveDeck).counts;
  });

  const [crestCardId, setCrestCardId] = useState<string | null>(() => {
    return initialActiveDeck.crestCardIds && initialActiveDeck.crestCardIds.length > 0
      ? initialActiveDeck.crestCardIds[0]
      : null;
  });

  const [deckName, setDeckName] = useState<string>(initialActiveDeck.name);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [detailImageError, setDetailImageError] = useState<boolean>(false);
  const [limitMsg, setLimitMsg] = useState<string>('ใส่ได้สูงสุด 4 ใบต่อชื่อการ์ด');
  const [showLimitMsg, setShowLimitMsg] = useState<boolean>(false);
  const [showDeckListDrawer, setShowDeckListDrawer] = useState<boolean>(false);
  const [showResetModal, setShowResetModal] = useState<boolean>(false);
  const [notificationMsg, setNotificationMsg] = useState<{
    text: string;
    type: 'success' | 'info' | 'error';
  } | null>(null);

  useEffect(() => {
    setDetailImageError(false);
  }, [selectedCardId]);

  const refreshSavedDecks = () => {
    setSavedDecks(loadSavedDecks());
    setSavedBotDecks(loadSavedBotDecks());
  };

  useEffect(() => {
    refreshSavedDecks();
  }, []);

  const notify = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotificationMsg({ text, type });
    setTimeout(() => setNotificationMsg(null), 3500);
  };

  // Derived deck counts & trigger breakdown
  const {
    totalMain,
    totalTrigger,
    totalRide,
    totalStride,
    totalMarker,
    totalToken,
    critCount,
    healCount,
    frontCount,
    drawCount,
    overCount,
    activeNation,
  } = useMemo(() => {
    let main = 0;
    let trigger = 0;
    let ride = 0;
    let stride = 0;
    let marker = 0;
    let token = 0;
    let crit = 0;
    let heal = 0;
    let front = 0;
    let draw = 0;
    let over = 0;
    let nationFound: string | null = null;
    let allowedEnglishNations: Nation[] | null = null;

    for (const [cardId, counts] of Object.entries(deckCards)) {
      const card = CARD_DATABASE[cardId];
      if (!card) continue;

      ride += counts.ride;

      if (card.cardType === 'G_UNIT') {
        stride += counts.main;
      } else if (card.cardType === 'MARKER') {
        marker += counts.main;
      } else if (card.cardType === 'TOKEN_UNIT') {
        token += counts.main;
      } else {
        main += counts.main;
        if (counts.main > 0 && card.cardType === 'TRIGGER_UNIT') {
          trigger += counts.main;
          if (card.triggerType === 'CRITICAL') crit += counts.main;
          else if (card.triggerType === 'HEAL') heal += counts.main;
          else if (card.triggerType === 'FRONT') front += counts.main;
          else if (card.triggerType === 'DRAW') draw += counts.main;
          else if (card.triggerType === 'OVER') over += counts.main;
        }
      }

      if ((counts.ride > 0 || counts.main > 0) && !isNoNationCard(card)) {
        const cardNations: Nation[] = card.secondaryNation
          ? [card.nation, card.secondaryNation]
          : [card.nation];
        if (!allowedEnglishNations) {
          allowedEnglishNations = cardNations;
        } else {
          const intersection: Nation[] = allowedEnglishNations.filter((n: Nation) => cardNations.includes(n));
          if (intersection.length > 0) {
            allowedEnglishNations = intersection;
          }
        }
        if (!card.secondaryNation) {
          nationFound = card.nationThai || mapEnglishNationToThai(card.nation);
        }
      }
    }

    if (!nationFound && allowedEnglishNations && allowedEnglishNations.length > 0) {
      nationFound = allowedEnglishNations.map((n) => mapEnglishNationToThai(n)).join(' / ');
    }

    return {
      totalMain: main,
      totalTrigger: trigger,
      totalRide: ride,
      totalStride: stride,
      totalMarker: marker,
      totalToken: token,
      critCount: crit,
      healCount: heal,
      frontCount: front,
      drawCount: draw,
      overCount: over,
      activeNation: nationFound,
    };
  }, [deckCards]);

  // Filtered Cards
  const filteredCards = useMemo(() => {
    return filterDeckBuilderCards(allCardsList, {
      tab: activeTab,
      category: filterCategory,
      nations: filterNations,
      grades: filterGrades,
      searchQuery,
    });
  }, [allCardsList, activeTab, filterCategory, filterNations, filterGrades, searchQuery]);

  // Summary text beside "คัดกรอง" button
  const filterSummaryText = useMemo(() => {
    const parts: string[] = [];
    if (filterCategory === 'UNIT') parts.push('ยูนิต');
    else if (filterCategory === 'TRIGGER') parts.push('ทริกเกอร์');
    else if (filterCategory === 'ORDER') parts.push('ออเดอร์');
    else if (filterCategory === 'MARKER') parts.push('มาร์คเกอร์');
    else if (filterCategory === 'TOKEN') parts.push('โทเคนยูนิท');

    if (filterNations.length > 0 && filterNations.length < ALL_FILTER_NATIONS.length) {
      const nationLabels = NATION_FILTER_OPTIONS.filter((n) =>
        filterNations.includes(n.value)
      ).map((n) => n.label);
      parts.push(nationLabels.join(', '));
    } else if (filterNations.length === 0) {
      parts.push('ไม่เลือกสี');
    }

    if (filterGrades.length > 0 && filterGrades.length < ALL_FILTER_GRADES.length) {
      parts.push(filterGrades.map((g) => `G${g}`).join(', '));
    } else if (filterGrades.length === 0) {
      parts.push('ไม่เลือกเกรด');
    }

    return parts.length === 0 ? 'แสดงทั้งหมด' : parts.join(' · ');
  }, [filterCategory, filterNations, filterGrades]);

  const hasActiveFilters =
    filterCategory !== 'ALL' ||
    filterNations.length !== ALL_FILTER_NATIONS.length ||
    filterGrades.length !== ALL_FILTER_GRADES.length ||
    searchQuery.trim() !== '';

  const openFilterModal = () => {
    setDraftCategory(filterCategory);
    setDraftNations(filterNations);
    setDraftGrades(filterGrades);
    setFilterDrawerOpen(true);
  };

  const applyFilterModal = () => {
    setFilterCategory(draftCategory);
    setFilterNations(draftNations);
    setFilterGrades(draftGrades);
    setFilterDrawerOpen(false);
  };

  const resetDraftToAll = () => {
    setDraftCategory('ALL');
    setDraftNations(ALL_FILTER_NATIONS);
    setDraftGrades(ALL_FILTER_GRADES);
  };

  const deckStateRef = useRef({
    deckCards,
    activeNation,
    totalMain,
    totalStride,
    totalTrigger,
    totalRide,
    crestCardId,
  });
  deckStateRef.current = {
    deckCards,
    activeNation,
    totalMain,
    totalStride,
    totalTrigger,
    totalRide,
    crestCardId,
  };

  const notifyRef = useRef(notify);
  notifyRef.current = notify;

  const triggerLimitWarning = useCallback((msg: string) => {
    setLimitMsg(msg);
    setShowLimitMsg(true);
    notifyRef.current(msg, 'error');
  }, []);

  const handleInspectCard = useCallback((cardId: string) => {
    setSelectedCardId(cardId);
    setShowLimitMsg(false);
  }, []);

  // Adjust card quantity (shared by direct grid stepper & Card Detail Modal)
  const handleChangeQty = useCallback((cardId: string, type: 'ride' | 'main', delta: number) => {
    const card = CARD_DATABASE[cardId];
    if (!card) return;

    const {
      deckCards: curDeckCards,
      activeNation: curActiveNation,
      totalMain: curTotalMain,
      totalStride: curTotalStride,
      totalTrigger: curTotalTrigger,
      totalRide: curTotalRide,
    } = deckStateRef.current;

    const currentEntry = curDeckCards[cardId] || { ride: 0, main: 0 };
    const currentVal = currentEntry[type] || 0;
    const newVal = currentVal + delta;

    if (newVal < 0) return;

    // Validation: Same Nation (No Nation / Cray Elemental / Over Triggers can be in any deck; Dual Nation works in either of its nations)
    const normalizeThaiNation = (n: string) => (n === 'ม่วง' ? 'น้ำเงิน' : n);
    const cardNationThai = normalizeThaiNation(card.nationThai || mapEnglishNationToThai(card.nation));
    const cardAllowedThaiNations = [
      mapEnglishNationToThai(card.nation),
      ...(card.secondaryNation ? [mapEnglishNationToThai(card.secondaryNation)] : []),
    ].map(normalizeThaiNation);
    const activeNationOptions = curActiveNation
      ? curActiveNation.split(' / ').map((s) => normalizeThaiNation(s.trim()))
      : [];
    const nationMatches =
      !curActiveNation ||
      isNoNationCard(card) ||
      cardNationThai === 'ไม่มี' ||
      cardNationThai === 'ทุกเนชั่น' ||
      activeNationOptions.some((an) => cardAllowedThaiNations.includes(an));
    if (delta > 0 && !nationMatches) {
      triggerLimitWarning(
        `สีไม่ตรงกัน! เด็คปัจจุบันเป็นเนชั่นสี${curActiveNation} (ไม่สามารถใส่สี${cardNationThai}ได้)`
      );
      return;
    }

    // Disallow Token/Marker in Ride Line
    if (type === 'ride' && (card.cardType === 'TOKEN_UNIT' || card.cardType === 'MARKER')) {
      triggerLimitWarning('ไม่สามารถใส่ Marker หรือ Token ลงใน Ride Line ได้');
      return;
    }

    // Disallow non-rideline cards (e.g. Masques / Cross-ride-only units) in Ride Line
    if (type === 'ride' && delta > 0 && !card.isRideLine && !card.isRideDeck) {
      triggerLimitWarning('การ์ดใบนี้ไม่สามารถนำมาใส่เป็น Ride Line ได้');
      return;
    }

    // Validation: Ride line 1 per grade
    if (type === 'ride') {
      if (newVal > 1) {
        triggerLimitWarning('Ride Line ใส่ได้เพียง 1 ใบต่อเกรดเท่านั้น');
        return;
      }
      if (delta > 0) {
        let occupied: Card | null = null;
        for (const [id, entry] of Object.entries(curDeckCards)) {
          if (entry.ride > 0) {
            const c = CARD_DATABASE[id];
            if (c && String(c.grade) === String(card.grade)) {
              occupied = c;
              break;
            }
          }
        }
        if (occupied && occupied.id !== card.id) {
          triggerLimitWarning(`คุณได้ใส่ Ride Line เกรด ${card.grade} ไปแล้ว (${occupied.name})`);
          return;
        }
      }
    }

    const otherType = type === 'ride' ? 'main' : 'ride';
    const totalCopiesAfter = newVal + (currentEntry[otherType] || 0);

    // Over Trigger max 1
    if (delta > 0 && card.triggerType === 'OVER' && totalCopiesAfter > 1) {
      triggerLimitWarning('การ์ด Over Trigger ใส่ได้สูงสุด 1 ใบในเด็คเท่านั้น');
      return;
    }

    // RegalisPiece limit: Only 1 RegalisPiece total in deck
    if (delta > 0 && isRegalisPieceCard(card)) {
      let regalisCount = 0;
      Object.entries(curDeckCards).forEach(([id, entry]) => {
        const c = CARD_DATABASE[id];
        if (c && isRegalisPieceCard(c)) {
          regalisCount += entry.main + entry.ride;
        }
      });
      if (regalisCount >= 1) {
        triggerLimitWarning('การ์ด RegalisPiece สามารถใส่ได้รวมกันเพียง 1 ใบในเด็คเท่านั้น!');
        return;
      }
    }

    if (card.cardType === 'CREST') {
      triggerLimitWarning('การ์ด Crest ไม่สามารถใส่ในเด็คหลักหรือไรด์ไลน์ได้ (ใส่ใน Crest Deck)');
      return;
    }

    // Enforce Ironclad Same-Card-Name Copy Limit (including different Art/Rarity versions!)
    const maxAllowedCopies =
      card.cardType === 'MARKER' || card.cardType === 'TOKEN_UNIT' ? 10 : getCardMaxCopies(card);
    const nameTotals = getCardNameCopyTotals(curDeckCards, CARD_DATABASE, card.name);
    const nameCopiesAfter = nameTotals.total + delta;
    if (delta > 0 && nameCopiesAfter > maxAllowedCopies) {
      if (maxAllowedCopies === 10) {
        triggerLimitWarning('ใส่การ์ด Marker / Token ได้สูงสุด 10 ใบต่อชื่อ');
      } else if (maxAllowedCopies === 1) {
        triggerLimitWarning(`กฎเหล็ก: การ์ดชื่อ "${card.name}" (รวมทุก Art) ใส่ได้สูงสุด 1 ใบในเด็คเท่านั้น!`);
      } else {
        triggerLimitWarning(
          `กฎเหล็ก: การ์ดชื่อ "${card.name}" (รวมทุก Art) ใส่ได้สูงสุด ${maxAllowedCopies} ใบต่อเด็คเท่านั้น! (ใส่แล้ว ${nameTotals.total}/${maxAllowedCopies} ใบ)`
        );
      }
      return;
    }

    // Max 4 Heal Triggers
    if (type === 'main' && delta > 0 && card.triggerType === 'HEAL') {
      let currentHealCount = 0;
      Object.entries(curDeckCards).forEach(([id, entry]) => {
        const c = CARD_DATABASE[id];
        if (c?.triggerType === 'HEAL') {
          currentHealCount += entry.main;
        }
      });
      if (currentHealCount >= 4) {
        triggerLimitWarning('การ์ด Heal Trigger สามารถใส่ได้สูงสุดไม่เกิน 4 ใบในเด็ค');
        return;
      }
    }

    // Max 4 Sentinels (พิทักษ์)
    if (type === 'main' && delta > 0 && isSentinelCard(card)) {
      let currentSentinelCount = 0;
      Object.entries(curDeckCards).forEach(([id, entry]) => {
        const c = CARD_DATABASE[id];
        if (isSentinelCard(c)) {
          currentSentinelCount += entry.main;
        }
      });
      if (currentSentinelCount >= 4) {
        triggerLimitWarning('การ์ดที่มีความสามารถ "พิทักษ์" (Sentinel) สามารถใส่ได้สูงสุดไม่เกิน 4 ใบในเด็ค');
        return;
      }
    }

    // Main deck 46 (exclude G_UNIT, MARKER, TOKEN_UNIT)
    if (
      type === 'main' &&
      delta > 0 &&
      card.cardType !== 'G_UNIT' &&
      card.cardType !== 'MARKER' &&
      card.cardType !== 'TOKEN_UNIT'
    ) {
      if (curTotalMain + 1 > 46) {
        triggerLimitWarning('เด็คหลักเต็มแล้ว (46/46)');
        return;
      }
    }

    // G Zone max 16
    if (type === 'main' && delta > 0 && card.cardType === 'G_UNIT') {
      if (curTotalStride + 1 > 16) {
        triggerLimitWarning('G Zone (สไตรด์) ใส่ได้สูงสุด 16 ใบ');
        return;
      }
    }

    // Trigger 16
    if (type === 'main' && delta > 0 && card.cardType === 'TRIGGER_UNIT') {
      if (curTotalTrigger + 1 > 16) {
        triggerLimitWarning('การ์ดทริกเกอร์ครบ 16 ใบแล้ว (16/16)');
        return;
      }
    }

    // Ride deck 4
    if (type === 'ride' && delta > 0 && curTotalRide + 1 > 4) {
      triggerLimitWarning('Ride Line ครบ 4 ใบแล้ว (4/4)');
      return;
    }

    setShowLimitMsg(false);

    setDeckCards((prev) => {
      const updated = { ...prev };
      updated[cardId] = {
        ...currentEntry,
        [type]: newVal,
      };
      if (updated[cardId].ride === 0 && updated[cardId].main === 0) {
        delete updated[cardId];
      }
      return updated;
    });
  }, [triggerLimitWarning]);

  const handleToggleCrest = useCallback((card: Card) => {
    if (deckStateRef.current.crestCardId === card.id) {
      setCrestCardId(null);
      notifyRef.current(`นำ "${card.name}" ออกจาก Crest Deck แล้ว`, 'info');
    } else {
      setCrestCardId(card.id);
      notifyRef.current(`ใส่ "${card.name}" ลงใน Crest Deck สำเร็จ!`, 'success');
    }
  }, []);

  // Compile to CustomDeck object (G Units, Markers, and Token Units cleanly separated)
  const compileCustomDeck = (nameOverride?: string, preserveId?: string): CustomDeck => {
    const rideCardIds: string[] = [];
    const mainCardIds: string[] = [];
    const gCardIds: string[] = [];
    const markerCardIds: string[] = [];
    const tokenCardIds: string[] = [];

    const rideEntries: Card[] = [];
    Object.entries(deckCards).forEach(([id, counts]) => {
      const c = CARD_DATABASE[id];
      if (!c) return;
      for (let i = 0; i < counts.ride; i++) rideEntries.push(c);
      if (c.cardType === 'G_UNIT') {
        for (let i = 0; i < counts.main; i++) gCardIds.push(id);
      } else if (c.cardType === 'MARKER') {
        for (let i = 0; i < counts.main; i++) markerCardIds.push(id);
      } else if (c.cardType === 'TOKEN_UNIT') {
        for (let i = 0; i < counts.main; i++) tokenCardIds.push(id);
      } else {
        for (let i = 0; i < counts.main; i++) mainCardIds.push(id);
      }
    });

    rideEntries.sort((a, b) => (Number(a.grade) || 0) - (Number(b.grade) || 0));
    rideEntries.forEach((c) => rideCardIds.push(c.id));

    const finalNation: Nation = activeNation ? mapThaiNationToEnglish(activeNation) : 'Dragon Empire';
    const defaultPrefix = deckRole === 'BOT' ? 'bot-deck' : 'custom-deck';

    return {
      id: preserveId || `${defaultPrefix}-${Date.now()}`,
      name:
        (nameOverride || deckName).trim() ||
        `${deckRole === 'BOT' ? 'เด็คบอท' : 'เด็คจัดเอง'} (${activeNation || 'VG'})`,
      nation: finalNation,
      nationThai: activeNation || 'แดง',
      createdAt: Date.now(),
      rideDeckCardIds: rideCardIds,
      mainDeckCardIds: mainCardIds,
      gDeckCardIds: gCardIds,
      crestCardIds: crestCardId ? [crestCardId] : [],
      markerCardIds,
      tokenCardIds,
      deckRole,
    };
  };

  const activeSavedList = deckRole === 'BOT' ? savedBotDecks : savedDecks;

  const handleSaveDeckOfficial = (customName?: string) => {
    const existing = activeSavedList.find((d) => d.id === currentDeckId);
    const preserveId =
      existing && existing.name === (customName || deckName).trim()
        ? currentDeckId
        : undefined;
    const custom = compileCustomDeck(customName, preserveId);
    setCurrentDeckId(custom.id);
    if (deckRole === 'BOT') {
      saveBotDeck(custom);
      saveLastSelectedBotDeckId(custom.id);
    } else {
      saveCustomDeck(custom);
      saveLastSelectedDeckId(custom.id);
    }
    refreshSavedDecks();
    notify(
      `บันทึก${deckRole === 'BOT' ? 'เด็คบอท' : 'เด็ค'} "${custom.name}" เรียบร้อยแล้ว!`,
      'success'
    );
  };

  const handleLoadSavedDeck = (deck: CustomDeck) => {
    const { counts: initial, clampedCards } = buildClampedDeckCounts(deck);
    setDeckCards(initial);
    setCrestCardId(deck.crestCardIds && deck.crestCardIds.length > 0 ? deck.crestCardIds[0] : null);
    setDeckName(deck.name);
    setCurrentDeckId(deck.id);
    if (deckRole === 'BOT') {
      saveLastSelectedBotDeckId(deck.id);
    } else {
      saveLastSelectedDeckId(deck.id);
    }
    setDeckManagerOpen(false);
    if (clampedCards.length > 0) {
      notify(
        `โหลดเด็ค "${deck.name}" สำเร็จ! (ปรับลดจำนวนการ์ดที่เกินลิมิตอัตโนมัติ: ${clampedCards.join(', ')})`,
        'info'
      );
    } else {
      notify(`โหลดเด็ค "${deck.name}" สำเร็จ!`, 'success');
    }
  };

  const handleDeleteDeck = (deckId: string, name: string) => {
    if (deckRole === 'BOT') {
      deleteBotDeck(deckId);
    } else {
      deleteCustomDeck(deckId);
    }
    refreshSavedDecks();
    notify(`ลบเด็ค "${name}" แล้ว`, 'info');
  };

  const handleExecuteResetDeck = () => {
    setDeckCards({});
    setCrestCardId(null);
    setDeckName(deckRole === 'BOT' ? 'เด็คบอทใหม่' : 'เด็คใหม่จัดเอง');
    setCurrentDeckId(`${deckRole === 'BOT' ? 'bot-deck' : 'custom-deck'}-${Date.now()}`);
    setSelectedCardId(null);
    setShowResetModal(false);
    notify('ล้างเด็คสำเร็จ! การ์ดทั้งหมดถูกรีเซ็ทเป็น 0/46, 0/4, 0/16 เรียบร้อยแล้ว', 'info');
  };

  const handleFinishDeck = () => {
    if (totalRide !== 4) {
      notify(
        `ไรด์ไลน์ยังไม่ครบ 4 ใบ (ปัจจุบัน: ${totalRide}/4 ใบ ต้องมีเกรด 0, 1, 2, 3 อย่างละ 1 ใบ)`,
        'error'
      );
      return;
    }
    if (totalMain !== 46) {
      notify(`เด็คหลักยังไม่ครบ 46 ใบ (ปัจจุบัน: ${totalMain}/46 ใบ รวมทริกเกอร์ 16 ใบ)`, 'error');
      return;
    }
    if (totalTrigger !== 16) {
      notify(`การ์ดทริกเกอร์ต้องมีครบ 16 ใบพอดี (ปัจจุบัน: ${totalTrigger}/16 ใบ)`, 'error');
      return;
    }

    const existing = activeSavedList.find((d) => d.id === currentDeckId);
    const preserveId = existing ? currentDeckId : undefined;
    const custom = compileCustomDeck(undefined, preserveId);
    setCurrentDeckId(custom.id);
    if (deckRole === 'BOT') {
      saveBotDeck(custom);
      saveLastSelectedBotDeckId(custom.id);
    } else {
      saveCustomDeck(custom);
      saveLastSelectedDeckId(custom.id);
    }
    refreshSavedDecks();
    onBack();
  };

  const handlePlayNow = () => {
    if (totalRide !== 4) {
      notify(
        `ไรด์ไลน์ยังไม่ครบ 4 ใบ (ปัจจุบัน: ${totalRide}/4 ใบ ต้องมีเกรด 0, 1, 2, 3 อย่างละ 1 ใบ)`,
        'error'
      );
      return;
    }
    if (totalMain !== 46) {
      notify(`เด็คหลักยังไม่ครบ 46 ใบ (ปัจจุบัน: ${totalMain}/46 ใบ รวมทริกเกอร์ 16 ใบ)`, 'error');
      return;
    }
    if (totalTrigger !== 16) {
      notify(`การ์ดทริกเกอร์ต้องมีครบ 16 ใบพอดี (ปัจจุบัน: ${totalTrigger}/16 ใบ)`, 'error');
      return;
    }

    const existing = activeSavedList.find((d) => d.id === currentDeckId);
    const preserveId = existing ? currentDeckId : undefined;
    const custom = compileCustomDeck(undefined, preserveId);
    setCurrentDeckId(custom.id);
    if (deckRole === 'BOT') {
      saveBotDeck(custom);
      saveLastSelectedBotDeckId(custom.id);
      refreshSavedDecks();
      setShowDeckListDrawer(false);
      notify(`บันทึกเด็คบอท "${custom.name}" เรียบร้อย! ไปเลือกใช้ในหน้า Lobby -> Solo vs AI Bot ได้เลย`, 'success');
      return;
    }
    saveCustomDeck(custom);
    saveLastSelectedDeckId(custom.id);
    onPlayWithDeck(custom);
  };

  const handleExportDeckJson = (deck: CustomDeck) => {
    const json = JSON.stringify(deck, null, 2);
    navigator.clipboard.writeText(json);
    notify(`คัดลอกโค้ดเด็ค "${deck.name}" ลงคลิปบอร์ดแล้ว!`, 'success');
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(importJsonText);
      if (parsed.rideDeckCardIds && parsed.mainDeckCardIds) {
        handleLoadSavedDeck(parsed);
        notify('นำเข้าเด็คสำเร็จ!', 'success');
        setImportJsonText('');
      } else {
        notify('รูปแบบข้อมูลเด็ค JSON ไม่ถูกต้อง', 'error');
      }
    } catch {
      notify('ไม่สามารถอ่านข้อมูล JSON ได้ กรุณาตรวจสอบโค้ด', 'error');
    }
  };

  const handleLoadStarterTemplate = (prebuiltId: string) => {
    const preset = PREBUILT_DECKS.find((d) => d.id === prebuiltId);
    if (!preset) return;

    const initial: Record<string, DeckCounts> = {};
    preset.rideDeckCardIds.forEach((id) => {
      initial[id] = initial[id] || { ride: 0, main: 0 };
      initial[id].ride += 1;
    });
    preset.mainDeckCardIds.forEach((id) => {
      initial[id] = initial[id] || { ride: 0, main: 0 };
      initial[id].main += 1;
    });
    (preset.gDeckCardIds || []).forEach((id) => {
      initial[id] = initial[id] || { ride: 0, main: 0 };
      initial[id].main += 1;
    });
    (preset.markerCardIds || []).forEach((id) => {
      initial[id] = initial[id] || { ride: 0, main: 0 };
      initial[id].main += 1;
    });
    const allStarterIds = [...preset.rideDeckCardIds, ...preset.mainDeckCardIds];
    if (
      allStarterIds.some((id) =>
        id === 'sto-rorowa-g1' ||
        id === 'sto-rorowa-g2' ||
        id === 'sto-rosarium-fairy' ||
        id === 'sto-salvia' ||
        id === 'sto-horuhoru-mushroom' ||
        id === 'sto-raphaelos'
      ) &&
      !initial['sto-plant-token']
    ) {
      initial['sto-plant-token'] = { ride: 0, main: 5 };
    }
    if (
      allStarterIds.some((id) => id === 'ds-demon-sheridder' || id === 'ds-skull-chemda' || id === 'sto-depths-eli') &&
      !initial['marker-dragontree']
    ) {
      initial['marker-dragontree'] = { ride: 0, main: 5 };
    }
    setDeckCards(initial);
    setCrestCardId(preset.crestCardIds && preset.crestCardIds.length > 0 ? preset.crestCardIds[0] : null);
    setDeckName(preset.name);
    setDeckManagerOpen(false);
    notify(`โหลดเด็คแม่แบบ "${preset.name}" เรียบร้อย!`, 'success');
  };

  const selectedCard = selectedCardId ? CARD_DATABASE[selectedCardId] : null;
  const selectedCounts = selectedCardId
    ? deckCards[selectedCardId] || { ride: 0, main: 0 }
    : { ride: 0, main: 0 };
  const isRideEligible =
    selectedCard &&
    (selectedCard.isRideLine || selectedCard.isRideDeck) &&
    (selectedCard.grade === 0 ||
      selectedCard.grade === 1 ||
      selectedCard.grade === 2 ||
      selectedCard.grade === 3);

  const isDeckValid = totalMain === 46 && totalTrigger === 16 && totalRide === 4;

  const missingSummaryParts: string[] = [];
  if (totalMain !== 46) missingSummaryParts.push(`เด็คหลัก ${totalMain}/46`);
  if (totalTrigger !== 16) missingSummaryParts.push(`ทริกเกอร์ ${totalTrigger}/16`);
  if (totalRide !== 4) missingSummaryParts.push(`ไรด์ไลน์ ${totalRide}/4`);

  const deckTabs: { id: DeckZoneTab; label: string }[] = [
    { id: 'MAIN', label: 'เด็คหลัก' },
    { id: 'RIDELINE', label: 'ไรด์ไลน์' },
    { id: 'CREST', label: 'เคส' },
    { id: 'STRIDE', label: 'สไตรด์' },
    { id: 'MARKER', label: 'มาร์คเกอร์' },
    { id: 'TOKEN', label: 'โทเคนยูนิท' },
    { id: 'ALL', label: 'ทั้งหมด' },
  ];

  return (
    <div className="min-h-screen bg-[#080c1d] bg-gradient-to-b from-[#0b1128] via-[#080c1d] to-[#060917] text-slate-100 flex flex-col font-sans select-none relative">
      {/* 1. TOP HEADER & STATUS SUMMARY */}
      <header className="px-3 sm:px-6 pt-3 pb-2 max-w-6xl mx-auto w-full space-y-3">
        {/* Top Row: Title + Compact Count */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="w-9 h-9 rounded-xl bg-[#131a38] border border-[#26315e] hover:border-amber-400 text-slate-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              title="กลับสู่หน้าหลัก"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight whitespace-nowrap shrink-0">
              {deckRole === 'BOT' ? 'จัดเด็คให้บอท' : 'จัดเด็ค'}
            </h1>
            <input
              type="text"
              value={deckName}
              onChange={(e) => setDeckName(e.target.value)}
              className="hidden sm:block bg-[#101631] border border-[#242e57] focus:border-amber-400 focus:outline-none rounded-lg text-xs font-semibold text-amber-200 px-2.5 py-1.5 w-48 truncate"
              placeholder={deckRole === 'BOT' ? 'ตั้งชื่อเด็คบอท...' : 'ตั้งชื่อเด็ค...'}
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden md:inline text-xs sm:text-sm font-medium text-slate-300 tabular-nums whitespace-nowrap">
              เด็คหลัก {totalMain} ใบ · ทริกเกอร์ {totalTrigger} ใบ
            </span>
            <button
              type="button"
              onClick={() => setShowDeckListDrawer(true)}
              className="px-3 py-1.5 rounded-xl bg-[#161e40] border border-[#2a3668] hover:border-amber-400 text-xs font-bold text-slate-100 whitespace-nowrap cursor-pointer transition-colors"
            >
              ดูรายการ ({totalMain + totalRide})
            </button>
          </div>
        </div>

        {/* Workspace Role Switcher: Player Deck vs AI Bot Deck */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#0b1024] border border-[#222c55]">
          <button
            type="button"
            onClick={() => {
              if (deckRole === 'PLAYER') return;
              setDeckRole('PLAYER');
              notify('สลับเป็นโหมดจัดเด็คของคุณ (Player Deck)', 'info');
            }}
            className={`py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
              deckRole === 'PLAYER'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            เด็คผู้เล่น ({savedDecks.length} ที่บันทึก)
          </button>
          <button
            type="button"
            onClick={() => {
              if (deckRole === 'BOT') return;
              setDeckRole('BOT');
              if (!currentDeckId.startsWith('bot-deck-')) {
                setCurrentDeckId(`bot-deck-${Date.now()}`);
                if (!deckName.includes('บอท')) {
                  setDeckName(`เด็คบอท - ${deckName}`);
                }
              }
              notify('สลับเป็นโหมดจัดเด็คให้ AI บอท — บันทึกแล้วนำไปสู้ใน Lobby ได้ทันที', 'info');
            }}
            className={`py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
              deckRole === 'BOT'
                ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            เด็คให้บอท ({savedBotDecks.length} ที่บันทึก)
          </button>
        </div>

        {/* Status Summary Box (matches Screenshot 1 emerald/navy card) */}
        <div
          className={`rounded-2xl border px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed transition-colors ${
            isDeckValid
              ? 'bg-[#0d352c]/85 border-emerald-500/45 text-emerald-100'
              : 'bg-[#111835] border-[#26315c] text-slate-200'
          }`}
        >
          <div className="flex items-start gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                isDeckValid ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <div className="space-y-0.5 tabular-nums">
              <p className="font-medium">
                เด็คหลัก {totalMain}/46 · ทริกเกอร์ {totalTrigger}/16 (คริ {critCount}/8 · ฮีล{' '}
                {healCount}/4 · ฟรอนท์ {frontCount} · ดรอว์ {drawCount} · โอเวอร์ {overCount}/1) ·
                ไรด์ไลน์ {totalRide}/4 · เคส {crestCardId ? 1 : 0}
                {totalStride > 0 ? ` · สไตรด์ ${totalStride}` : ''}
                {totalMarker > 0 ? ` · มาร์คเกอร์ ${totalMarker}` : ''}
                {totalToken > 0 ? ` · โทเคนยูนิท ${totalToken}` : ''} · สี:{' '}
                {activeNation || 'ยังไม่กำหนด'}
              </p>
              <p
                className={`text-xs font-bold ${
                  isDeckValid ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {isDeckValid
                  ? 'ถูกกติกา Format D — พร้อมเล่นทันที'
                  : `ยังไม่ครบกติกา: ${missingSummaryParts.join(' · ')}`}
              </p>
            </div>
          </div>
        </div>

        {/* Notification Toast Banner */}
        {notificationMsg && (
          <div
            className={`rounded-xl border px-3 py-2 text-xs font-bold text-center transition-all ${
              notificationMsg.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200'
                : notificationMsg.type === 'error'
                ? 'bg-rose-950/90 border-rose-500/50 text-rose-200'
                : 'bg-sky-950/90 border-sky-500/50 text-sky-200'
            }`}
          >
            {notificationMsg.text}
          </div>
        )}

        {/* Segmented Zone Tabs Bar (matches Screenshot 1 tabs) */}
        <div className="bg-[#0e142d] border border-[#222c55] rounded-2xl p-1 flex items-center gap-1 overflow-x-auto">
          {deckTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-[68px] py-2 px-3 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#1c254d] text-white border border-[#313f7a]'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Filter Button Row + Search Input */}
        <div className="flex items-center justify-between gap-2.5 flex-wrap pt-0.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={openFilterModal}
              className="px-4 py-2 rounded-full bg-[#1a2244] hover:bg-[#232e59] border border-[#2f3c73] text-xs sm:text-sm font-bold text-white flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-amber-300" />
              <span>คัดกรอง</span>
            </button>
            <span className="text-xs sm:text-sm text-slate-300 truncate">{filterSummaryText}</span>
          </div>

          <div className="relative w-full sm:w-56 shrink-0">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="ค้นหาชื่อการ์ด / สกิล..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#111834] border border-[#26315e] rounded-full pl-8 pr-7 py-1.5 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-sm cursor-pointer"
              >
                ×
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 2. CARD GRID */}
      <main className="max-w-6xl mx-auto w-full px-3 sm:px-6 pt-2 pb-36 flex-1">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-bold text-slate-300 tabular-nums">
            พบ {filteredCards.length} ใบ
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setFilterCategory('ALL');
                setFilterNations(ALL_FILTER_NATIONS);
                setFilterGrades(ALL_FILTER_GRADES);
                setSearchQuery('');
              }}
              className="text-xs font-semibold text-amber-300 hover:underline cursor-pointer"
            >
              ตั้งเป็นทั้งหมด
            </button>
          )}
        </div>

        {filteredCards.length === 0 ? (
          <div className="py-16 px-4 text-center rounded-2xl bg-[#0e142d] border border-[#222c55] text-slate-400">
            <p className="text-sm font-medium text-slate-200">
              {activeTab === 'MARKER'
                ? 'ยังไม่มีการ์ดมาร์คเกอร์ (Marker) ในฐานข้อมูลขณะนี้'
                : activeTab === 'TOKEN'
                  ? 'ยังไม่มีการ์ดโทเคนยูนิท (Token Unit) ในฐานข้อมูลขณะนี้'
                  : 'ไม่พบการ์ดที่ตรงกับตัวกรองที่เลือก'}
            </p>
            {(activeTab === 'MARKER' || activeTab === 'TOKEN') && (
              <p className="mt-1.5 text-xs text-slate-400">
                แท็บนี้พร้อมรองรับระบบคัดกรองและการเพิ่มเข้าเด็คอัตโนมัติทันทีเมื่อมีการ์ดประเภทนี้เพิ่มเข้ามา
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                setFilterCategory('ALL');
                setFilterNations(ALL_FILTER_NATIONS);
                setFilterGrades(ALL_FILTER_GRADES);
                setSearchQuery('');
                if (activeTab === 'MARKER' || activeTab === 'TOKEN') {
                  setActiveTab('ALL');
                }
              }}
              className="mt-3 px-4 py-1.5 rounded-full bg-[#1a2244] border border-[#2f3c73] text-xs font-bold text-amber-300 cursor-pointer"
            >
              {activeTab === 'MARKER' || activeTab === 'TOKEN' ? 'ดูการ์ดทั้งหมด' : 'แสดงการ์ดทั้งหมด'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-3.5">
            {filteredCards.map((card) => {
              const counts = deckCards[card.id];
              const sameNameTotal = getCardNameCopyTotals(deckCards, CARD_DATABASE, card.name).total;
              return (
                <GridCardTile
                  key={card.id}
                  card={card}
                  rideCount={counts?.ride || 0}
                  mainCount={counts?.main || 0}
                  sameNameTotal={sameNameTotal}
                  activeTab={activeTab}
                  isCrestEquipped={crestCardId === card.id}
                  onInspect={handleInspectCard}
                  onChangeQty={handleChangeQty}
                  onToggleCrest={handleToggleCrest}
                />
              );
            })}
          </div>
        )}
      </main>

      {/* 3. BOTTOM DOCKED BAR (Matches Screenshot 1 bottom 2 rows) */}
      <footer className="fixed bottom-0 inset-x-0 z-30 bg-[#080c1d]/95 border-t border-[#1e274d] px-3 sm:px-6 py-2.5">
        <div className="max-w-3xl mx-auto flex flex-col gap-2">
          {/* Row 1: ล้าง | เสร็จ */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setShowResetModal(true)}
              className="py-2.5 rounded-2xl bg-[#121936] hover:bg-[#19234a] border border-[#26315e] text-slate-100 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              ล้าง
            </button>
            <button
              type="button"
              onClick={handleFinishDeck}
              className="py-2.5 rounded-2xl bg-[#e7bd58] hover:bg-[#f0ca6b] text-[#111827] text-xs sm:text-sm font-black shadow-md transition-colors active:scale-[0.99] cursor-pointer"
            >
              เสร็จ
            </button>
          </div>

          {/* Row 2: บันทึกเด็ค | เด็คของฉัน | ใส่รหัสเด็ค */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                refreshSavedDecks();
                setManagerTab('SAVE');
                setDeckManagerOpen(true);
              }}
              className="py-2 rounded-xl bg-[#111834] hover:bg-[#182147] border border-[#242f59] text-slate-200 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              {deckRole === 'BOT' ? 'บันทึกเด็คบอท' : 'บันทึกเด็ค'}
            </button>
            <button
              type="button"
              onClick={() => {
                refreshSavedDecks();
                setManagerTab('LOAD');
                setDeckManagerOpen(true);
              }}
              className="py-2 rounded-xl bg-[#111834] hover:bg-[#182147] border border-[#242f59] text-slate-200 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              {deckRole === 'BOT' ? `เด็คบอท (${savedBotDecks.length})` : 'เด็คของฉัน'}
            </button>
            <button
              type="button"
              onClick={() => {
                refreshSavedDecks();
                setManagerTab('IMPORT');
                setDeckManagerOpen(true);
              }}
              className="py-2 rounded-xl bg-[#111834] hover:bg-[#182147] border border-[#242f59] text-slate-200 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              ใส่รหัสเด็ค
            </button>
          </div>
        </div>
      </footer>

      {/* 4. 3-COLUMN FILTER OVERLAY MODAL (Matches Screenshot 2) */}
      {filterDrawerOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setFilterDrawerOpen(false);
          }}
          className="fixed inset-0 z-50 bg-[#070b1a]/95 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <div className="w-full max-w-2xl flex flex-col gap-5 text-white my-auto">
            {/* Top-right Close Button */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setFilterDrawerOpen(false)}
                className="px-5 py-1.5 rounded-full bg-[#1a2244] hover:bg-[#24305e] border border-[#2f3c73] text-xs sm:text-sm font-bold text-slate-200 cursor-pointer"
              >
                ปิด
              </button>
            </div>

            {/* 3-Column Selection Grid */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3.5 items-start">
              {/* Column 1: ประเภท (Radio single select) */}
              <div className="space-y-2">
                <span className="text-xs sm:text-sm font-bold text-slate-300 block px-0.5">
                  ประเภท
                </span>
                <div className="space-y-2">
                  {[
                    { value: 'ALL' as FilterCardCategory, label: 'ทั้งหมด' },
                    { value: 'UNIT' as FilterCardCategory, label: 'ยูนิต' },
                    { value: 'TRIGGER' as FilterCardCategory, label: 'ทริกเกอร์' },
                    { value: 'ORDER' as FilterCardCategory, label: 'ออเดอร์' },
                    { value: 'MARKER' as FilterCardCategory, label: 'มาร์คเกอร์' },
                    { value: 'TOKEN' as FilterCardCategory, label: 'โทเคนยูนิท' },
                  ].map((item) => {
                    const isSelected = draftCategory === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setDraftCategory(item.value)}
                        className={`w-full px-2.5 sm:px-3 py-2.5 rounded-xl border text-left flex items-center gap-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#143c50] border-[#2d7a9c] text-white'
                            : 'bg-[#151c38] border-[#252f59] text-slate-300 hover:border-[#394885]'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            isSelected ? 'border-sky-300 bg-sky-300' : 'border-slate-500'
                          }`}
                        >
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-[#0c2633]" />}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Column 2: สี / แคลน (Checkbox multi-select) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between px-0.5 gap-1">
                  <span className="text-xs sm:text-sm font-bold text-slate-300 truncate">
                    สี / แคลน
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftNations(
                        draftNations.length === ALL_FILTER_NATIONS.length ? [] : ALL_FILTER_NATIONS
                      )
                    }
                    className="text-[10px] sm:text-xs text-sky-300 hover:underline shrink-0 cursor-pointer"
                  >
                    {draftNations.length === ALL_FILTER_NATIONS.length ? 'ล้าง' : 'ทั้งหมด'}
                  </button>
                </div>
                <div className="space-y-2">
                  {NATION_FILTER_OPTIONS.map((item) => {
                    const isChecked = draftNations.includes(item.value);
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => {
                          setDraftNations((prev) =>
                            prev.includes(item.value)
                              ? prev.filter((n) => n !== item.value)
                              : [...prev, item.value]
                          );
                        }}
                        className={`w-full px-2.5 sm:px-3 py-2.5 rounded-xl border text-left flex items-center gap-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                          isChecked
                            ? 'bg-[#143c50] border-[#2d7a9c] text-white'
                            : 'bg-[#151c38] border-[#252f59] text-slate-400 hover:border-[#394885]'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                            isChecked
                              ? 'bg-sky-300 border-sky-300 text-[#0c2633]'
                              : 'border-slate-500 bg-transparent'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                        <span className={`w-2 h-2 rounded-full shrink-0 ${item.dotClass}`} />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Column 3: เกรด (Checkbox multi-select) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between px-0.5 gap-1">
                  <span className="text-xs sm:text-sm font-bold text-slate-300 truncate">เกรด</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftGrades(
                        draftGrades.length === ALL_FILTER_GRADES.length ? [] : ALL_FILTER_GRADES
                      )
                    }
                    className="text-[10px] sm:text-xs text-sky-300 hover:underline shrink-0 cursor-pointer"
                  >
                    {draftGrades.length === ALL_FILTER_GRADES.length ? 'ล้าง' : 'ทั้งหมด'}
                  </button>
                </div>
                <div className="space-y-2">
                  {ALL_FILTER_GRADES.map((grade) => {
                    const isChecked = draftGrades.includes(grade);
                    return (
                      <button
                        key={grade}
                        type="button"
                        onClick={() => {
                          setDraftGrades((prev) =>
                            prev.includes(grade)
                              ? prev.filter((g) => g !== grade)
                              : [...prev, grade].sort((a, b) => a - b)
                          );
                        }}
                        className={`w-full px-2.5 sm:px-3 py-2.5 rounded-xl border text-left flex items-center gap-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                          isChecked
                            ? 'bg-[#143c50] border-[#2d7a9c] text-white'
                            : 'bg-[#151c38] border-[#252f59] text-slate-400 hover:border-[#394885]'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                            isChecked
                              ? 'bg-sky-300 border-sky-300 text-[#0c2633]'
                              : 'border-slate-500 bg-transparent'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                        <span className="truncate">เกรด {grade}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Filter Actions */}
            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={applyFilterModal}
                className="w-full py-3 rounded-2xl bg-[#e7bd58] hover:bg-[#f0ca6b] text-[#111827] text-sm font-black shadow-md transition-colors cursor-pointer"
              >
                ค้นหา
              </button>
              <button
                type="button"
                onClick={resetDraftToAll}
                className="w-full py-3 rounded-2xl bg-[#0c1127] hover:bg-[#131b3d] border border-[#2f3c73] text-slate-200 text-sm font-bold transition-colors cursor-pointer"
              >
                ตั้งเป็นทั้งหมด
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. CARD DETAIL & QUANTITY ADJUSTMENT MODAL */}
      {selectedCard && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedCardId(null);
          }}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-4"
        >
          <div className="bg-[#111834] border border-[#2a3668] rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto relative shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedCardId(null)}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-slate-200 flex items-center justify-center cursor-pointer z-10"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header Art / Gradient Banner */}
            {(() => {
              const detailImageUrl = resolveCardImageUrl(selectedCard.image);
              const showDetailImg = Boolean(detailImageUrl && !detailImageError);
              const isCrestDetail = selectedCard.cardType === 'CREST';
              return showDetailImg && detailImageUrl ? (
                <div className={`w-full ${isCrestDetail ? 'h-56 sm:h-64 p-3' : 'h-64 sm:h-72 p-2'} bg-[#070b1a] relative flex items-center justify-center rounded-t-2xl overflow-hidden border-b border-[#232d56]`}>
                  <div className={`rainbow-card-border ${isCrestDetail ? 'w-full max-w-[340px] aspect-[16/11]' : 'h-full'} rounded-[13px] p-[2px] shadow-xl`}>
                    <div className={`relative ${isCrestDetail ? 'w-full h-full' : 'h-full aspect-[2/3]'} rounded-[11px] overflow-hidden bg-slate-950`}>
                      <img
                        src={detailImageUrl}
                        alt={selectedCard.name}
                        referrerPolicy="no-referrer"
                        decoding="async"
                        className={`w-full h-full ${isCrestDetail ? 'object-contain bg-slate-950' : 'object-cover'}`}
                        onError={() => setDetailImageError(true)}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-[5] holo-card-foil opacity-20"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className={`w-full h-44 sm:h-52 bg-gradient-to-br ${
                    selectedCard.artPlaceholderGradient || 'from-slate-800 to-slate-900'
                  } relative flex items-center justify-center p-4 text-center rounded-t-2xl overflow-hidden`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[5] holo-card-foil opacity-20"
                  />
                  <div className="relative z-10 bg-black/75 px-4 py-2 rounded-xl border border-white/15 max-w-sm">
                    <span className="text-sm sm:text-base font-extrabold rainbow-card-name">
                      {selectedCard.name}
                    </span>
                  </div>
                </div>
              );
            })()}

            {/* Body */}
            <div className="p-4 sm:p-6 space-y-4">
              <h3 className="text-base sm:text-lg font-bold rainbow-card-name leading-snug">
                {selectedCard.name}
              </h3>

              {/* Meta Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-slate-400 bg-[#0b1024] p-3 rounded-xl border border-[#222c55] tabular-nums">
                <div>
                  Type:{' '}
                  <span className="text-amber-300 font-bold">
                    {selectedCard.cardType.replace('_', ' ')}
                  </span>
                </div>
                <div>
                  Grade: <span className="text-amber-300 font-bold">{selectedCard.grade}</span>
                </div>
                {!selectedCard.cardType.includes('ORDER') &&
                  selectedCard.cardType !== 'CREST' &&
                  selectedCard.cardType !== 'MARKER' &&
                  selectedCard.power > 0 && (
                    <div>
                      Power:{' '}
                      <span className="text-amber-300 font-bold">
                        {selectedCard.power.toLocaleString()}
                      </span>
                    </div>
                  )}
                {!selectedCard.cardType.includes('ORDER') &&
                  selectedCard.cardType !== 'CREST' &&
                  selectedCard.cardType !== 'MARKER' &&
                  (selectedCard.critical || 0) > 0 && (
                    <div>
                      Critical:{' '}
                      <span className="text-amber-300 font-bold">{selectedCard.critical}</span>
                    </div>
                  )}
                {(selectedCard.shield || 0) > 0 && (
                  <div>
                    Shield:{' '}
                    <span className="text-amber-300 font-bold">
                      {selectedCard.shield.toLocaleString()}
                    </span>
                  </div>
                )}
                <div>
                  Nation:{' '}
                  <span className="text-amber-200 font-bold">
                    {selectedCard.nation} ({getCardNationColorMeta(selectedCard).label})
                  </span>
                </div>
                <div className="col-span-2 sm:col-span-3">
                  Race: <span className="text-slate-200">{selectedCard.race}</span>
                </div>
              </div>

              {/* Ability Box (hairline all-around border, no thick left stripe) */}
              <div className="bg-[#0b1024] border border-[#222c55] p-3.5 rounded-xl text-xs sm:text-sm text-slate-200 whitespace-pre-line leading-relaxed">
                <div className="text-[11px] text-amber-300 font-bold mb-1">ความสามารถการ์ด</div>
                {selectedCard.skillText}
              </div>

              {/* Quantity Controls Section */}
              <div className="pt-2 border-t border-[#222c55] space-y-3">
                {selectedCard.cardType === 'CREST' ? (
                  <div className="bg-[#0b1024] p-4 rounded-xl border border-[#26315e] text-center space-y-3">
                    <div className="text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      <span>Crest Deck Slot (จำกัด 1 ใบใน Crest Deck)</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      การ์ด Crest ไม่นับรวมในเด็คหลัก 46 ใบ และจะถูกวางไว้ในเด็คเครสต์ตั้งแต่เริ่มเกม
                    </p>
                    <button
                      type="button"
                      onClick={() => handleToggleCrest(selectedCard)}
                      className={`w-full py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer ${
                        crestCardId === selectedCard.id
                          ? 'bg-rose-600 hover:bg-rose-500 text-white'
                          : 'bg-[#e7bd58] hover:bg-[#f0ca6b] text-[#111827]'
                      }`}
                    >
                      {crestCardId === selectedCard.id
                        ? 'นำออกจาก Crest Deck'
                        : 'ติดตั้งลงใน Crest Deck'}
                    </button>
                  </div>
                ) : isRideEligible ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-[#0b1024] p-3 rounded-xl border border-[#222c55]">
                      <div className="text-center text-amber-300 text-xs font-bold mb-2">
                        Ride Line (G{selectedCard.grade})
                      </div>
                      <div className="flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleChangeQty(selectedCard.id, 'ride', -1)}
                          className="w-9 h-9 rounded-full border border-[#2f3c73] bg-[#1a2244] text-white font-bold hover:border-amber-400 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <div className="text-xl font-black text-amber-300 min-w-8 text-center tabular-nums">
                          {selectedCounts.ride || 0}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleChangeQty(selectedCard.id, 'ride', 1)}
                          className="w-9 h-9 rounded-full border border-[#2f3c73] bg-[#1a2244] text-white font-bold hover:border-amber-400 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="bg-[#0b1024] p-3 rounded-xl border border-[#222c55]">
                      <div className="text-center text-slate-300 text-xs font-bold mb-2">
                        ใส่ในเด็คหลัก
                      </div>
                      <div className="flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleChangeQty(selectedCard.id, 'main', -1)}
                          className="w-9 h-9 rounded-full border border-[#2f3c73] bg-[#1a2244] text-white font-bold hover:border-amber-400 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <div className="text-xl font-black text-amber-300 min-w-8 text-center tabular-nums">
                          {selectedCounts.main || 0}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleChangeQty(selectedCard.id, 'main', 1)}
                          className="w-9 h-9 rounded-full border border-[#2f3c73] bg-[#1a2244] text-white font-bold hover:border-amber-400 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[#0b1024] p-4 rounded-xl border border-[#222c55]">
                    <div className="text-center text-slate-300 text-xs font-bold mb-2">
                      {selectedCard.cardType === 'G_UNIT'
                        ? 'ใส่ใน G Zone (สไตรด์)'
                        : selectedCard.cardType === 'MARKER'
                          ? 'ใส่ในมาร์คเกอร์ (Marker)'
                          : selectedCard.cardType === 'TOKEN_UNIT'
                            ? 'ใส่ในโทเคนยูนิท (Token Unit)'
                            : 'ใส่ในเด็คหลัก (Main Deck)'}
                    </div>
                    <div className="flex items-center justify-center gap-5">
                      <button
                        type="button"
                        onClick={() => handleChangeQty(selectedCard.id, 'main', -1)}
                        className="w-10 h-10 rounded-full border border-[#2f3c73] bg-[#1a2244] text-white font-bold hover:border-amber-400 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <div className="text-2xl font-black text-amber-300 min-w-10 text-center tabular-nums">
                        {selectedCounts.main || 0}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleChangeQty(selectedCard.id, 'main', 1)}
                        className="w-10 h-10 rounded-full border border-[#2f3c73] bg-[#1a2244] text-white font-bold hover:border-amber-400 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                <div
                  className={`text-center text-xs py-1 ${
                    showLimitMsg ? 'text-rose-400 font-bold' : 'text-slate-400'
                  }`}
                >
                  {showLimitMsg
                    ? limitMsg
                    : (() => {
                        const max = getCardMaxCopies(selectedCard);
                        const nameTotal = getCardNameCopyTotals(deckCards, CARD_DATABASE, selectedCard.name).total;
                        const thisCardTotal = (selectedCounts.ride || 0) + (selectedCounts.main || 0);
                        const baseText =
                          max === 10
                            ? 'ใส่ได้สูงสุด 10 ใบต่อชื่อ'
                            : max === 1
                            ? 'ใส่ได้สูงสุด 1 ใบในเด็ค'
                            : 'ใส่ได้สูงสุด 4 ใบต่อชื่อการ์ด (รวมทุก Art)';
                        return nameTotal > thisCardTotal
                          ? `${baseText} · รวมทุก Art ในเด็คแล้ว ${nameTotal}/${max} ใบ`
                          : baseText;
                      })()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. OFFICIAL DECK MANAGER MODAL */}
      {deckManagerOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeckManagerOpen(false);
          }}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-5"
        >
          <div className="bg-[#111834] border border-[#2a3668] rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-5 shadow-2xl flex flex-col gap-4 text-white">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#222c55] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#1a2244] border border-[#2f3c73] flex items-center justify-center text-amber-300">
                  <FolderOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm sm:text-base text-white">
                    จัดการเด็ค (Deck Manager)
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    บันทึก, โหลดเด็คที่เซฟไว้, หรือนำเข้า/ส่งออกรหัสเด็ค
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeckManagerOpen(false)}
                className="w-8 h-8 rounded-full bg-[#1a2244] hover:bg-[#24305e] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex items-center gap-1.5 border-b border-[#222c55] pb-2 overflow-x-auto">
              {[
                {
                  id: 'LOAD',
                  label:
                    deckRole === 'BOT'
                      ? `เด็คบอทที่บันทึก (${savedBotDecks.length})`
                      : `เด็คของฉัน (${savedDecks.length})`,
                  icon: FolderOpen,
                },
                { id: 'SAVE', label: deckRole === 'BOT' ? 'บันทึกเด็คบอท' : 'บันทึกเด็ค', icon: Save },
                { id: 'TEMPLATES', label: 'เด็คแม่แบบ', icon: BookOpen },
                { id: 'IMPORT', label: 'รหัสเด็ค', icon: Upload },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setManagerTab(t.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                      managerTab === t.id
                        ? 'bg-[#e7bd58] text-[#111827] font-black'
                        : 'bg-[#1a2244] text-slate-300 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB 1: LOAD SAVED DECKS */}
            {managerTab === 'LOAD' && (
              <div className="space-y-3">
                {activeSavedList.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 text-xs">
                    {deckRole === 'BOT'
                      ? 'ยังไม่มีเด็คบอทที่บันทึกไว้ในเครื่อง (จัดเด็คให้ครบ 50 ใบแล้วกดบันทึกได้เลย)'
                      : 'ยังไม่มีเด็คที่บันทึกไว้ในเครื่อง'}
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
                    {activeSavedList.map((deck) => (
                      <div
                        key={deck.id}
                        className="bg-[#0b1024] border border-[#222c55] hover:border-amber-400/60 p-3.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm text-white">{deck.name}</span>
                            <span className="text-[11px] text-amber-300 font-semibold">
                              · {deck.nationThai || deck.nation}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 flex items-center gap-3 tabular-nums">
                            <span>ไรด์: {deck.rideDeckCardIds.length}/4</span>
                            <span>เด็คหลัก: {deck.mainDeckCardIds.length}/46</span>
                            <span>บันทึก: {new Date(deck.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 self-end sm:self-center">
                          <button
                            type="button"
                            onClick={() => handleExportDeckJson(deck)}
                            className="p-2 rounded-lg bg-[#1a2244] hover:bg-[#232e59] text-slate-200 cursor-pointer"
                            title="คัดลอกรหัสเด็ค"
                          >
                            <Copy className="w-3.5 h-3.5 text-amber-300" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDeck(deck.id, deck.name)}
                            className="p-2 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-300 hover:bg-rose-900 cursor-pointer"
                            title="ลบเด็คนี้"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleLoadSavedDeck(deck)}
                            className="px-3 py-1.5 rounded-xl bg-[#e7bd58] hover:bg-[#f0ca6b] text-[#111827] text-xs font-black cursor-pointer"
                          >
                            โหลด
                          </button>
                          {deckRole !== 'BOT' && (
                            <button
                              type="button"
                              onClick={() => {
                                handleLoadSavedDeck(deck);
                                onPlayWithDeck(deck);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                            >
                              เล่น
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: SAVE CURRENT DECK */}
            {managerTab === 'SAVE' && (
              <div className="space-y-4 py-2">
                <div className="bg-[#0b1024] p-4 rounded-2xl border border-[#222c55] space-y-3">
                  <span className="text-xs font-bold text-amber-300 block">
                    รายละเอียดเด็คที่กำลังจัด:
                  </span>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">ชื่อเด็คของคุณ:</label>
                    <input
                      type="text"
                      value={deckName}
                      onChange={(e) => setDeckName(e.target.value)}
                      placeholder="กรอกชื่อเด็ค..."
                      className="w-full bg-[#111834] border border-[#2a3668] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400 font-bold"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs bg-[#111834] p-3 rounded-xl border border-[#222c55] tabular-nums">
                    <div>
                      <span className="text-[10px] text-slate-400 block">ไรด์ไลน์</span>
                      <strong className={totalRide === 4 ? 'text-emerald-400' : 'text-amber-300'}>
                        {totalRide}/4
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">เด็คหลัก</span>
                      <strong className={totalMain === 46 ? 'text-emerald-400' : 'text-amber-300'}>
                        {totalMain}/46
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">ทริกเกอร์</span>
                      <strong
                        className={totalTrigger === 16 ? 'text-emerald-400' : 'text-amber-300'}
                      >
                        {totalTrigger}/16
                      </strong>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    handleSaveDeckOfficial();
                    setDeckManagerOpen(false);
                  }}
                  className="w-full py-3 rounded-2xl bg-[#e7bd58] hover:bg-[#f0ca6b] text-[#111827] font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>บันทึกเด็คลงเครื่อง</span>
                </button>
              </div>
            )}

            {/* TAB 3: STARTER TEMPLATES */}
            {managerTab === 'TEMPLATES' && (
              <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
                <span className="text-xs text-slate-400 block">
                  เลือกเด็คแม่แบบเริ่มต้นที่มีการ์ดครบ 50 ใบถูกต้องตามกฎ เพื่อนำไปจัดต่อได้ทันที:
                </span>
                {PREBUILT_DECKS.map((preset) => (
                  <div
                    key={preset.id}
                    className="bg-[#0b1024] border border-[#222c55] hover:border-amber-400/60 p-3.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-white">{preset.name}</span>
                        <span className="text-[11px] text-amber-300 font-semibold">
                          · {preset.nation}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                        {preset.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleLoadStarterTemplate(preset.id)}
                      className="px-4 py-2 rounded-xl bg-[#e7bd58] hover:bg-[#f0ca6b] text-[#111827] text-xs font-black whitespace-nowrap self-end sm:self-center cursor-pointer"
                    >
                      โหลดเด็คนี้
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 4: IMPORT / EXPORT CODE */}
            {managerTab === 'IMPORT' && (
              <div className="space-y-3 py-1">
                <div className="flex items-center justify-between gap-2 bg-[#0b1024] border border-[#222c55] rounded-xl p-3">
                  <span className="text-xs text-slate-300">คัดลอกรหัสเด็คปัจจุบันเพื่อแชร์ให้เพื่อน:</span>
                  <button
                    type="button"
                    onClick={() => handleExportDeckJson(compileCustomDeck())}
                    className="px-3 py-1.5 rounded-lg bg-[#1a2244] hover:bg-[#232e59] border border-[#2f3c73] text-xs font-bold text-amber-300 flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>คัดลอกรหัส</span>
                  </button>
                </div>

                <span className="text-xs text-slate-400 block">
                  วางโค้ด JSON ของเด็คเพื่อนำเข้ามาจัดหรือเล่น:
                </span>
                <textarea
                  value={importJsonText}
                  onChange={(e) => setImportJsonText(e.target.value)}
                  placeholder="วางโค้ดเด็ค JSON ที่นี่..."
                  rows={5}
                  className="w-full bg-[#0b1024] border border-[#26315e] rounded-xl p-3 text-xs text-slate-200 font-mono focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={handleImportJson}
                  className="w-full py-2.5 rounded-2xl bg-[#e7bd58] hover:bg-[#f0ca6b] text-[#111827] font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>นำเข้าข้อมูลเด็ค</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 7. DECK LIST DRAWER (View all cards currently in deck) */}
      {showDeckListDrawer && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowDeckListDrawer(false);
          }}
          className="fixed inset-0 z-50 bg-black/85 flex justify-end"
        >
          <div className="w-full max-w-md bg-[#111834] border-l border-[#26315e] h-full p-4 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[#222c55]">
                <div className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-amber-300" />
                  <span className="font-bold text-sm text-white truncate max-w-[230px]">
                    {deckName} ({totalMain + totalRide}/50)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDeckListDrawer(false)}
                  className="w-8 h-8 rounded-full bg-[#1a2244] text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Ride Deck (4) */}
              <div className="mt-4">
                <div className="text-xs font-bold text-amber-300 flex items-center justify-between mb-2">
                  <span>Ride Line ({totalRide}/4)</span>
                  <span className="text-[10px] text-slate-400">G0, G1, G2, G3 อย่างละ 1 ใบ</span>
                </div>
                <div className="space-y-1.5">
                  {Object.entries(deckCards)
                    .filter(([, counts]) => counts.ride > 0)
                    .map(([id, counts]) => {
                      const c = CARD_DATABASE[id];
                      if (!c) return null;
                      return (
                        <div
                          key={id}
                          className="flex items-center justify-between p-2 rounded-lg bg-[#0b1024] border border-[#222c55] text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-mono font-bold text-amber-300 shrink-0">
                              G{c.grade}
                            </span>
                            <span className="font-bold rainbow-card-name truncate">{c.name}</span>
                          </div>
                          <span className="font-bold text-amber-300 tabular-nums shrink-0">
                            ×{counts.ride}
                          </span>
                        </div>
                      );
                    })}
                  {totalRide === 0 && (
                    <div className="text-xs text-slate-400 text-center py-2">
                      ยังไม่ได้ใส่การ์ดใน Ride Line
                    </div>
                  )}
                </div>
              </div>

              {/* Main Deck (46) */}
              <div className="mt-6">
                <div className="text-xs font-bold text-sky-300 flex items-center justify-between mb-2">
                  <span>เด็คหลัก ({totalMain}/46)</span>
                  <span className="text-[10px] text-slate-400 tabular-nums">
                    ทริกเกอร์: {totalTrigger}/16
                  </span>
                </div>
                <div className="space-y-1.5 max-h-[50vh] overflow-y-auto pr-1">
                  {Object.entries(deckCards)
                    .filter(([id, counts]) => {
                      const ct = CARD_DATABASE[id]?.cardType;
                      return (
                        counts.main > 0 &&
                        ct !== 'G_UNIT' &&
                        ct !== 'MARKER' &&
                        ct !== 'TOKEN_UNIT'
                      );
                    })
                    .map(([id, counts]) => {
                      const c = CARD_DATABASE[id];
                      if (!c) return null;
                      return (
                        <div
                          key={id}
                          className="flex items-center justify-between p-2 rounded-lg bg-[#0b1024] border border-[#222c55] text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`font-mono font-bold shrink-0 ${
                                c.cardType === 'TRIGGER_UNIT' ? 'text-rose-400' : 'text-amber-300'
                              }`}
                            >
                              G{c.grade}
                            </span>
                            <span className="font-bold rainbow-card-name truncate">{c.name}</span>
                          </div>
                          <span className="font-bold text-slate-100 tabular-nums shrink-0">
                            ×{counts.main}
                          </span>
                        </div>
                      );
                    })}
                  {totalMain === 0 && (
                    <div className="text-xs text-slate-400 text-center py-4">
                      ยังไม่ได้ใส่การ์ดในเด็คหลัก
                    </div>
                  )}
                </div>
              </div>

              {(totalMarker > 0 || totalToken > 0) && (
                <div className="mt-5">
                  <div className="text-xs font-bold text-emerald-300 flex items-center justify-between mb-2">
                    <span>มาร์คเกอร์ &amp; โทเคนยูนิท ({totalMarker + totalToken})</span>
                    <span className="text-[10px] text-slate-400 font-semibold">ช่องใต้ Ride Deck</span>
                  </div>
                  <div className="space-y-1.5">
                    {Object.entries(deckCards)
                      .filter(
                        ([id, counts]) =>
                          counts.main > 0 &&
                          (CARD_DATABASE[id]?.cardType === 'MARKER' || CARD_DATABASE[id]?.cardType === 'TOKEN_UNIT')
                      )
                      .map(([id, counts]) => {
                        const c = CARD_DATABASE[id];
                        if (!c) return null;
                        return (
                          <div
                            key={id}
                            className="flex items-center justify-between p-2 rounded-lg bg-[#0b1024] border border-emerald-500/35 text-xs gap-2"
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className={`px-1.5 py-0.5 rounded text-[9px] font-black shrink-0 ${
                                  c.cardType === 'TOKEN_UNIT'
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                    : 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                                }`}
                              >
                                {c.cardType === 'TOKEN_UNIT' ? 'TOKEN' : 'MARKER'}
                              </span>
                              <span className="font-bold rainbow-card-name truncate">{c.name}</span>
                            </div>
                            <span className="font-bold text-slate-100 tabular-nums shrink-0">
                              ×{counts.main}
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#222c55] flex gap-2">
              <button
                type="button"
                onClick={() => handleSaveDeckOfficial()}
                className="flex-1 py-2.5 rounded-xl bg-[#1a2244] hover:bg-[#232e59] border border-[#2f3c73] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" /> {deckRole === 'BOT' ? 'บันทึกเด็คบอท' : 'บันทึกเด็ค'}
              </button>
              <button
                type="button"
                onClick={handlePlayNow}
                className="flex-1 py-2.5 rounded-xl bg-[#e7bd58] hover:bg-[#f0ca6b] text-[#111827] font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play className="w-4 h-4" /> {deckRole === 'BOT' ? 'บันทึกใช้กับบอท' : 'เล่นเด็คนี้'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. RESET DECK CONFIRMATION MODAL */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="bg-[#111834] border border-rose-500/60 rounded-2xl p-5 max-w-sm w-full shadow-2xl flex flex-col gap-4 text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-950/80 border border-rose-600/50 flex items-center justify-center text-rose-400">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-rose-300">ล้างการ์ดทั้งหมดในเด็ค</h3>
                <p className="text-[11px] text-slate-400">ลบการ์ดทุกใบออกจากเด็คปัจจุบัน</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-[#0b1024] p-3 rounded-xl border border-[#222c55]">
              คุณต้องการล้างข้อมูลการ์ดทั้งหมดในเด็คให้เหลือ{' '}
              <strong className="text-amber-300 font-bold">0/46 ใบ</strong>, ไรด์ไลน์{' '}
              <strong className="text-amber-300 font-bold">0/4 ใบ</strong> และทริกเกอร์{' '}
              <strong className="text-amber-300 font-bold">0/16 ใบ</strong> เพื่อเริ่มจัดใหม่หรือไม่?
            </p>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#222c55]">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="py-2 rounded-xl bg-[#1a2244] hover:bg-[#232e59] text-xs font-bold text-slate-200 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleExecuteResetDeck}
                className="py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black cursor-pointer"
              >
                ยืนยันล้างเด็ค
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
