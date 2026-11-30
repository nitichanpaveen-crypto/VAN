import { CustomDeck, Nation } from '../types/game';
import { CARD_DATABASE } from '../data/cards';

const STORAGE_KEY = 'vg_custom_decks_v1';
const LAST_DECK_KEY = 'vg_last_selected_deck_v1';

export const DEFAULT_SAMPLE_DECK: CustomDeck = {
  id: 'custom-valstrax-default',
  name: 'เด็คมังกรอุกกาบาต วัลสแตรกซ์ (ตัวอย่าง)',
  nation: 'Dragon Empire',
  nationThai: 'แดง',
  createdAt: Date.now(),
  rideDeckCardIds: [
    'de-valstrax-g0',
    'de-valstrax-g1',
    'de-valstrax-g2',
    'de-valstrax-g3',
  ],
  mainDeckCardIds: [
    'de-valstrax-g3', 'de-valstrax-g3', 'de-valstrax-g3',
    'de-valstrax-g3-wrath', 'de-valstrax-g3-wrath', 'de-valstrax-g3-wrath', 'de-valstrax-g3-wrath',
    'de-ruined-pinnacle-g3',
    'de-ludroth-king', 'de-ludroth-king', 'de-ludroth-king', 'de-ludroth-king',
    'de-velocidrome', 'de-velocidrome', 'de-velocidrome', 'de-velocidrome',
    'de-valstrax-g2', 'de-valstrax-g2', 'de-valstrax-g2',
    'de-ruined-pinnacle-g2',
    'de-ludroth-g1', 'de-ludroth-g1', 'de-ludroth-g1', 'de-ludroth-g1',
    'de-epioth-g1', 'de-epioth-g1', 'de-epioth-g1', 'de-epioth-g1',
    'de-valstrax-g1',
    'de-sparkle-rejector',
    'de-tr-conduct-spark', 'de-tr-conduct-spark', 'de-tr-conduct-spark', 'de-tr-conduct-spark',
    'de-tr-01', 'de-tr-01', 'de-tr-01', 'de-tr-01',
    'de-tr-02', 'de-tr-02',
    'de-tr-03',
    'de-tr-04', 'de-tr-04', 'de-tr-04', 'de-tr-04',
    'de-tr-ot',
  ],
};

export function loadSavedDecks(): CustomDeck[] {
  if (typeof window === 'undefined') return [DEFAULT_SAMPLE_DECK];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Seed initial default sample deck
      localStorage.setItem(STORAGE_KEY, JSON.stringify([DEFAULT_SAMPLE_DECK]));
      return [DEFAULT_SAMPLE_DECK];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return [DEFAULT_SAMPLE_DECK];
  } catch (err) {
    console.warn('Failed to load saved decks from localStorage', err);
    return [DEFAULT_SAMPLE_DECK];
  }
}

export function loadLastSelectedDeckId(): string {
  if (typeof window === 'undefined') return DEFAULT_SAMPLE_DECK.id;
  try {
    const raw = localStorage.getItem(LAST_DECK_KEY);
    if (raw) {
      const decks = loadSavedDecks();
      if (decks.some((d) => d.id === raw)) return raw;
    }
  } catch {
    // ignore
  }
  const decks = loadSavedDecks();
  return decks[0]?.id || DEFAULT_SAMPLE_DECK.id;
}

export function saveLastSelectedDeckId(deckId: string): void {
  if (typeof window === 'undefined' || !deckId) return;
  try {
    localStorage.setItem(LAST_DECK_KEY, deckId);
  } catch {
    // ignore
  }
}

export function getInitialActiveDeck(): CustomDeck {
  const decks = loadSavedDecks();
  const lastId = loadLastSelectedDeckId();
  return decks.find((d) => d.id === lastId) || decks[0] || DEFAULT_SAMPLE_DECK;
}

export function saveCustomDeck(deck: CustomDeck): void {
  if (typeof window === 'undefined') return;
  try {
    const decks = loadSavedDecks();
    const existingIndex = decks.findIndex((d) => d.id === deck.id);
    if (existingIndex !== -1) {
      decks[existingIndex] = deck;
    } else {
      decks.unshift(deck);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(decks));
    saveLastSelectedDeckId(deck.id);
  } catch (err) {
    console.error('Failed to save deck to localStorage', err);
  }
}

export function deleteCustomDeck(deckId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const decks = loadSavedDecks().filter((d) => d.id !== deckId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(decks));
  } catch (err) {
    console.error('Failed to delete deck from localStorage', err);
  }
}

export function getCustomDeckById(deckId: string): CustomDeck | undefined {
  const decks = loadSavedDecks();
  return decks.find((d) => d.id === deckId);
}

// Convert Thai nation name to standard Nation type
export function mapThaiNationToEnglish(thai: string): Nation {
  switch (thai) {
    case 'ชมพู':
      return 'Lyrical Monasterio';
    case 'แดง':
      return 'Dragon Empire';
    case 'น้ำเงิน':
    case 'ม่วง':
      return 'Dark States';
    case 'เหลือง':
      return 'Keter Sanctuary';
    case 'เทา':
      return 'Brandt Gate';
    case 'เขียว':
    case 'เขียวเข้ม':
      return 'Stoicheia';
    default:
      return 'Dragon Empire';
  }
}

export function mapEnglishNationToThai(nation: Nation): string {
  switch (nation) {
    case 'Lyrical Monasterio':
      return 'ชมพู';
    case 'Dragon Empire':
      return 'แดง';
    case 'Dark States':
      return 'น้ำเงิน';
    case 'Keter Sanctuary':
      return 'เหลือง';
    case 'Brandt Gate':
      return 'เทา';
    case 'Stoicheia':
      return 'เขียว';
    case 'None':
    default:
      return 'ทุกเนชั่น';
  }
}

const BOT_DECKS_STORAGE_KEY = 'vg_bot_decks_v1';
const LAST_BOT_DECK_ID_KEY = 'vg_last_bot_deck_v1';

export function loadSavedBotDecks(): CustomDeck[] {
  try {
    const raw = localStorage.getItem(BOT_DECKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((d) => ({ ...d, deckRole: 'BOT' as const }));
  } catch (err) {
    console.error('Failed to load saved bot decks:', err);
    return [];
  }
}

export function saveBotDeck(deck: CustomDeck): void {
  const existing = loadSavedBotDecks();
  const normalized: CustomDeck = { ...deck, deckRole: 'BOT' };
  const idx = existing.findIndex((d) => d.id === normalized.id);
  if (idx >= 0) {
    existing[idx] = normalized;
  } else {
    existing.unshift(normalized);
  }
  try {
    localStorage.setItem(BOT_DECKS_STORAGE_KEY, JSON.stringify(existing));
    localStorage.setItem(LAST_BOT_DECK_ID_KEY, normalized.id);
  } catch (err) {
    console.error('Failed to save bot deck:', err);
  }
}

export function deleteBotDeck(deckId: string): void {
  const existing = loadSavedBotDecks().filter((d) => d.id !== deckId);
  try {
    localStorage.setItem(BOT_DECKS_STORAGE_KEY, JSON.stringify(existing));
    if (getLastSelectedBotDeckId() === deckId) {
      localStorage.removeItem(LAST_BOT_DECK_ID_KEY);
    }
  } catch (err) {
    console.error('Failed to delete bot deck:', err);
  }
}

export function saveLastSelectedBotDeckId(deckId: string): void {
  try {
    localStorage.setItem(LAST_BOT_DECK_ID_KEY, deckId);
  } catch (err) {
    console.warn('Could not save last bot deck ID:', err);
  }
}

export function getLastSelectedBotDeckId(): string | null {
  try {
    return localStorage.getItem(LAST_BOT_DECK_ID_KEY);
  } catch {
    return null;
  }
}

