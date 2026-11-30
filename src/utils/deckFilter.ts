import { Card } from '../types/game';
import { mapEnglishNationToThai } from './deckStorage';

export type DeckZoneTab = 'MAIN' | 'RIDELINE' | 'CREST' | 'STRIDE' | 'MARKER' | 'TOKEN' | 'ALL';
export type FilterCardCategory = 'ALL' | 'UNIT' | 'TRIGGER' | 'ORDER' | 'MARKER' | 'TOKEN';
export type FilterNationOption =
  | 'Dragon Empire'
  | 'Stoicheia'
  | 'Dark States'
  | 'Brandt Gate'
  | 'Lyrical Monasterio'
  | 'Keter Sanctuary'
  | 'None';

export const NATION_FILTER_OPTIONS: {
  value: FilterNationOption;
  label: string;
  dotClass: string;
}[] = [
  { value: 'Dragon Empire', label: 'แดง', dotClass: 'bg-red-500' },
  { value: 'Stoicheia', label: 'เขียว', dotClass: 'bg-emerald-500' },
  { value: 'Dark States', label: 'น้ำเงิน', dotClass: 'bg-blue-500' },
  { value: 'Brandt Gate', label: 'เทา', dotClass: 'bg-slate-400' },
  { value: 'Lyrical Monasterio', label: 'ชมพู', dotClass: 'bg-pink-400' },
  { value: 'Keter Sanctuary', label: 'เหลือง', dotClass: 'bg-amber-400' },
  { value: 'None', label: 'ทุกสี', dotClass: 'bg-sky-300' },
];

export const ALL_FILTER_NATIONS: FilterNationOption[] = NATION_FILTER_OPTIONS.map((o) => o.value);
export const ALL_FILTER_GRADES: number[] = [0, 1, 2, 3, 4];

export function isNoNationCard(card: Card): boolean {
  return (
    card.nation === 'None' ||
    card.nationThai === 'ทุกเนชั่น' ||
    card.nationThai === 'ไม่มี' ||
    card.race.includes('Cray Elemental') ||
    card.race.includes('เอเลเมนตัล') ||
    card.id.startsWith('ot-')
  );
}

export function isRegalisPieceCard(card: Card): boolean {
  return (
    card.isRegalisPiece === true ||
    (card.id !== 'dressup-agnes' &&
      !card.name.includes('ทาคิออน') &&
      !card.name.includes('Tachyon') &&
      (card.skillText.includes('ถือว่าเป็น RegalisPiece') ||
        card.skillText.includes('ถือว่าเป็น Regalis Piece')))
  );
}

export function getCardMaxCopies(card: Card): number {
  if (card.cardType === 'MARKER' || card.cardType === 'TOKEN_UNIT') return 10;
  if (card.cardType === 'CREST') return 1;
  if (card.triggerType === 'OVER') return 1;
  if (isRegalisPieceCard(card)) return 1;
  if (
    card.skillText.includes('แค่ 1 ใบในเด็ค') ||
    card.name.includes('รูนด์ เพนนาเคิล') ||
    card.id.startsWith('de-ruined-pinnacle-') ||
    card.id === 'order-hopeful-stakes' ||
    card.name === 'Hopeful Stakes' ||
    card.name.includes('Hopeful Stakes') ||
    card.id === 'order-yayoi-sho' ||
    card.id === 'order-satsuki-sho' ||
    card.name.includes('Yayoi Sho') ||
    card.name.includes('Satsuki Sho') ||
    card.id === 'order-elementaria-sanctitude' ||
    card.name.includes('เอเลเมนทาเรีย')
  ) {
    return 1;
  }
  return 4;
}

export function getCardNameCopyTotals(
  deckCards: Record<string, { ride: number; main: number }>,
  cardDatabase: Record<string, Card>,
  targetCardName: string
): { ride: number; main: number; total: number } {
  let ride = 0;
  let main = 0;
  for (const [id, entry] of Object.entries(deckCards)) {
    const c = cardDatabase[id];
    if (c && c.name === targetCardName) {
      ride += entry?.ride || 0;
      main += entry?.main || 0;
    }
  }
  return { ride, main, total: ride + main };
}

export function getCardCategoryThai(card: Card): string {
  switch (card.cardType) {
    case 'TRIGGER_UNIT':
      return 'ทริกเกอร์';
    case 'NORMAL_ORDER':
    case 'BLITZ_ORDER':
    case 'SET_ORDER':
      return 'ออเดอร์';
    case 'CREST':
      return 'เคส';
    case 'G_UNIT':
      return 'สไตรด์';
    case 'MARKER':
      return 'มาร์คเกอร์';
    case 'TOKEN_UNIT':
      return 'โทเคนยูนิท';
    default:
      return 'ยูนิต';
  }
}

export function getCardNationColorMeta(card: Card): { label: string; dotClass: string; secondaryDotClass?: string } {
  if (isNoNationCard(card)) {
    return { label: 'ทุกสี', dotClass: 'bg-sky-300' };
  }
  const singleMeta = (nation: Card['nation']): { label: string; dotClass: string } => {
    switch (nation) {
      case 'Dragon Empire':
        return { label: 'แดง', dotClass: 'bg-red-500' };
      case 'Stoicheia':
        return { label: 'เขียว', dotClass: 'bg-emerald-500' };
      case 'Dark States':
        return { label: 'น้ำเงิน', dotClass: 'bg-blue-500' };
      case 'Brandt Gate':
        return { label: 'เทา', dotClass: 'bg-slate-400' };
      case 'Lyrical Monasterio':
        return { label: 'ชมพู', dotClass: 'bg-pink-400' };
      case 'Keter Sanctuary':
        return { label: 'เหลือง', dotClass: 'bg-amber-400' };
      default: {
        const thai = card.nationThai || mapEnglishNationToThai(nation);
        return { label: thai, dotClass: 'bg-slate-400' };
      }
    }
  };
  const primary = singleMeta(card.nation);
  if (card.secondaryNation && card.secondaryNation !== card.nation) {
    const secondary = singleMeta(card.secondaryNation);
    return {
      label: `${primary.label}/${secondary.label}`,
      dotClass: primary.dotClass,
      secondaryDotClass: secondary.dotClass,
    };
  }
  return primary;
}

export interface DeckFilterCriteria {
  tab: DeckZoneTab;
  category: FilterCardCategory;
  nations: FilterNationOption[];
  grades: number[];
  searchQuery: string;
}

export function filterDeckBuilderCards(cards: Card[], criteria: DeckFilterCriteria): Card[] {
  const query = criteria.searchQuery.trim().toLowerCase();

  return cards.filter((card) => {
    // 1. Search query
    if (query) {
      const matchName = card.name.toLowerCase().includes(query);
      const matchRace = card.race.toLowerCase().includes(query);
      const matchText = card.skillText.toLowerCase().includes(query);
      if (!matchName && !matchRace && !matchText) return false;
    }

    // 2. Deck Zone Tab
    if (criteria.tab === 'MAIN') {
      if (
        card.cardType === 'CREST' ||
        card.cardType === 'G_UNIT' ||
        card.cardType === 'MARKER' ||
        card.cardType === 'TOKEN_UNIT'
      ) {
        return false;
      }
    } else if (criteria.tab === 'RIDELINE') {
      if (!card.isRideLine && !card.isRideDeck) return false;
    } else if (criteria.tab === 'CREST') {
      if (card.cardType !== 'CREST') return false;
    } else if (criteria.tab === 'STRIDE') {
      if (card.cardType !== 'G_UNIT') return false;
    } else if (criteria.tab === 'MARKER') {
      if (card.cardType !== 'MARKER') return false;
    } else if (criteria.tab === 'TOKEN') {
      if (card.cardType !== 'TOKEN_UNIT') return false;
    }

    // 3. Card Type Radio Filter
    if (criteria.category === 'UNIT') {
      if (card.cardType !== 'NORMAL_UNIT' && card.cardType !== 'G_UNIT') return false;
    } else if (criteria.category === 'TRIGGER') {
      if (card.cardType !== 'TRIGGER_UNIT') return false;
    } else if (criteria.category === 'ORDER') {
      if (!card.cardType.includes('ORDER')) return false;
    } else if (criteria.category === 'MARKER') {
      if (card.cardType !== 'MARKER') return false;
    } else if (criteria.category === 'TOKEN') {
      if (card.cardType !== 'TOKEN_UNIT') return false;
    }

    // 4. Nation Multi-Select Checkbox Filter
    if (criteria.nations.length === 0) return false;
    if (criteria.nations.length < ALL_FILTER_NATIONS.length) {
      const matchesNone = criteria.nations.includes('None') && isNoNationCard(card);
      const matchesNation =
        criteria.nations.includes(card.nation as FilterNationOption) ||
        (!!card.secondaryNation && criteria.nations.includes(card.secondaryNation as FilterNationOption));
      if (!matchesNone && !matchesNation) return false;
    }

    // 5. Grade Multi-Select Checkbox Filter
    if (criteria.grades.length === 0) return false;
    if (!criteria.grades.includes(card.grade)) return false;

    return true;
  });
}
