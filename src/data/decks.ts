import { Card, Nation } from '../types/game';
import { CARD_DATABASE } from './cards';

export interface PrebuiltDeck {
  id: string;
  name: string;
  nation: Nation;
  description: string;
  bossUnit: string;
  themeColor: string;
  rideDeckCardIds: string[];
  mainDeckCardIds: string[];
  gDeckCardIds?: string[];
  crestCardIds?: string[];
  markerCardIds?: string[];
}

export const PREBUILT_DECKS: PrebuiltDeck[] = [
  {
    id: 'deck-cyber-dragon',
    name: 'Brandt Gate · Cyber End Dragon (ไซเบอร์ ดราก้อน)',
    nation: 'Brandt Gate',
    description: 'พลังข้ามมิติ Stride & Crest "ไซเบอร์ เอนด์ ดราก้อน"! สไตรด์ "มหาจักรกลสุริยาผลาญพิภพ เฮออสวาร็อก" และ "คิเมราเทค แรมเพจ ดราก้อน" พร้อมคอมโบไบนด์และคอลต่อเนื่อง!',
    bossUnit: 'มังกรจักรกลแห่งจุดจบ ไซเบอร์ เอนด์ ดราก้อน',
    themeColor: 'from-slate-600 to-cyan-700',
    rideDeckCardIds: ['bg-cyber-core', 'bg-cyber-dragon', 'bg-cyber-eternal-light', 'bg-cyber-end-dragon'],
    gDeckCardIds: [
      'gunit-heoswarog', 'gunit-heoswarog', 'gunit-heoswarog', 'gunit-heoswarog',
      'gunit-chimeratech-rampage', 'gunit-chimeratech-rampage',
    ],
    crestCardIds: ['crest-cyber-end'],
    mainDeckCardIds: [
      // G3 & Orders (14)
      'bg-cyber-end-dragon', 'bg-cyber-end-dragon', 'bg-cyber-end-dragon',
      'bg-cyber-jormungandr', 'bg-cyber-jormungandr', 'bg-cyber-jormungandr', 'bg-cyber-jormungandr',
      'bg-cyber-eternity', 'bg-cyber-eternity', 'bg-cyber-eternity', 'bg-cyber-eternity',
      'bg-order-eternal-sun', 'bg-order-eternal-sun', 'bg-order-eternal-sun',
      // G2 (12)
      'bg-cyber-eternal-light', 'bg-cyber-eternal-light', 'bg-cyber-eternal-light', 'bg-cyber-eternal-light',
      'bg-cyber-twin', 'bg-cyber-twin', 'bg-cyber-twin', 'bg-cyber-twin',
      'bg-chimeratech-megafleet', 'bg-chimeratech-megafleet', 'bg-chimeratech-megafleet', 'bg-chimeratech-megafleet',
      // G1 (4)
      'bg-cyber-dragon', 'bg-cyber-dragon', 'bg-cyber-dragon', 'bg-cyber-dragon',
      // Triggers (16)
      'bg-tr-degarcop', 'bg-tr-degarcop', 'bg-tr-degarcop', 'bg-tr-degarcop', // 4 Critical
      'bg-tr-enpyro', 'bg-tr-enpyro', 'bg-tr-enpyro', 'bg-tr-enpyro', // 4 Front
      'bg-tr-ameliorate', 'bg-tr-ameliorate', 'bg-tr-ameliorate', // 3 Draw
      'bg-tr-truschgreen', 'bg-tr-truschgreen', 'bg-tr-truschgreen', 'bg-tr-truschgreen', // 4 Heal
      'bg-tr-eldobreath', // 1 Over Trigger
    ],
  },
  {
    id: 'deck-valstrax',
    name: 'Dragon Empire · Valstrax (มังกรอุกกาบาต วัลสแตรกซ์)',
    nation: 'Dragon Empire',
    description: 'สายวัลสแตรกซ์แห่ง Dragon Empire! ติดตั้งรูนด์ เพนนาเคิล, ส่งเรียร์การ์ดเข้าโซลเปิดทางพลัง+คริ+ไดรฟ์, ใช้ Divine Skill ไรด์ "มังกรเพลิงพิโรธ วัลสแตรกซ์" ปิดเกมสองรอบพร้อมทริกเกอร์แดงครบชุด!',
    bossUnit: 'มังกรอุกกาบาตเพลิงสีชาด ผู้แหวกม่านฟ้า วัลสแตรกซ์',
    themeColor: 'from-red-600 to-amber-600',
    rideDeckCardIds: ['de-valstrax-g0', 'de-valstrax-g1', 'de-valstrax-g2', 'de-valstrax-g3'],
    mainDeckCardIds: [
      // G3 & G3 Set Order (8)
      'de-valstrax-g3', 'de-valstrax-g3', 'de-valstrax-g3',
      'de-valstrax-g3-wrath', 'de-valstrax-g3-wrath', 'de-valstrax-g3-wrath', 'de-valstrax-g3-wrath',
      'de-ruined-pinnacle-g3',
      // G2 & G2 Set Order (12)
      'de-ludroth-king', 'de-ludroth-king', 'de-ludroth-king', 'de-ludroth-king',
      'de-velocidrome', 'de-velocidrome', 'de-velocidrome', 'de-velocidrome',
      'de-valstrax-g2', 'de-valstrax-g2', 'de-valstrax-g2',
      'de-ruined-pinnacle-g2',
      // G1 & Blitz Sentinel Order (10)
      'de-ludroth-g1', 'de-ludroth-g1', 'de-ludroth-g1', 'de-ludroth-g1',
      'de-epioth-g1', 'de-epioth-g1', 'de-epioth-g1', 'de-epioth-g1',
      'de-valstrax-g1',
      'de-sparkle-rejector',
      // Dragon Empire Triggers (16)
      'de-tr-conduct-spark', 'de-tr-conduct-spark', 'de-tr-conduct-spark', 'de-tr-conduct-spark', // 4 Critical
      'de-tr-01', 'de-tr-01', 'de-tr-01', 'de-tr-01', // 4 Critical (Burning Flail)
      'de-tr-02', 'de-tr-02', // 2 Front (Parama)
      'de-tr-03', // 1 Draw (Flare Veil)
      'de-tr-04', 'de-tr-04', 'de-tr-04', 'de-tr-04', // 4 Heal (Rona)
      'de-tr-ot', // 1 Over Trigger (Dragveda)
    ],
  },
  {
    id: 'deck-keter-luard',
    name: 'Keter Sanctuary · Dragheart, Luard (แดรกฮาร์ต ลูอาร์ด)',
    nation: 'Keter Sanctuary',
    description:
      'เด็คสาย Ritual & Stride แห่ง Keter Sanctuary! ติดตั้งเครสต์ "แดรกฮาร์ต, ลูอาร์ด" ลดคอสสไตรด์ฟรีด้วยริชวล 3, คอล G1 ล้นสนามจากกอง, ปิดเกมด้วย "แดรกไดรเวอร์" และ "แดรกสไตรเดอร์, ลูอาร์ด"!',
    bossUnit: 'แดรกฮาร์ต, ลูอาร์ด',
    themeColor: 'from-amber-500 via-violet-700 to-indigo-900',
    rideDeckCardIds: ['keter-luard-g0', 'keter-luard-g1', 'keter-luard-g2', 'keter-luard-g3'],
    gDeckCardIds: [
      'gunit-dragdriver-luard',
      'gunit-dragdriver-luard',
      'gunit-dragdriver-luard',
      'gunit-dragdriver-luard',
      'gunit-dragstrider-luard',
      'gunit-dragstrider-luard',
    ],
    crestCardIds: ['crest-dragheart-luard'],
    mainDeckCardIds: [
      // G3 (6)
      'keter-luard-g3', 'keter-luard-g3', 'keter-luard-g3',
      'keter-solemnize-dragon', 'keter-solemnize-dragon', 'keter-solemnize-dragon',
      // G2 & Normal Orders (8)
      'keter-morfessa', 'keter-morfessa', 'keter-morfessa', 'keter-morfessa',
      'keter-dierin', 'keter-dierin',
      'keter-order-primordial-wisdom', 'keter-order-primordial-wisdom',
      // G1 (16)
      'keter-abyssal-owl', 'keter-abyssal-owl', 'keter-abyssal-owl', 'keter-abyssal-owl',
      'keter-semias', 'keter-semias', 'keter-semias', 'keter-semias',
      'keter-luminosity-wizard', 'keter-luminosity-wizard',
      'keter-tolpaz', 'keter-tolpaz',
      'keter-esras', 'keter-esras', 'keter-esras', 'keter-esras',
      // Triggers (16)
      'keter-tr-blade-feather', 'keter-tr-blade-feather', 'keter-tr-blade-feather', 'keter-tr-blade-feather', // 4 Critical
      'keter-tr-zawaluf', 'keter-tr-zawaluf', 'keter-tr-zawaluf', // 3 Critical
      'keter-tr-alpacc', 'keter-tr-alpacc', 'keter-tr-alpacc', // 3 Front
      'keter-tr-prolobi', 'keter-tr-prolobi', // 2 Draw
      'keter-tr-rikula', 'keter-tr-rikula', 'keter-tr-rikula', 'keter-tr-rikula', // 4 Heal
    ],
  },
  {
    id: 'deck-darkstates-astroea',
    name: 'Dark States · Almajestar, Astroea (แอสโทรอา=ไบโค•มาสก์ส)',
    nation: 'Dark States',
    description:
      'เด็คสายไบน์คริติคอลทริกเกอร์และมาร์คเกอร์พฤกษามังกรแห่ง Dark States! เปิดเกมด้วย "ยูนิก้า" แล้วสวมหน้ากากด้วย "มาสก์•ออฟ•ฮิวดรากรัม" ไรด์ทับเป็น "เซโน่อัลมาเจสต้า แอสโทรอา=ไบโค•มาสก์ส" รีสแตนด์เรียร์การ์ดและเพิ่มพลังมหาศาลตามคริติคอลในไบนด์โซน!',
    bossUnit: 'เซโน่อัลมาเจสต้า แอสโทรอา=ไบโค•มาสก์ส',
    themeColor: 'from-blue-600 via-indigo-700 to-emerald-700',
    rideDeckCardIds: ['ds-astroea-g0', 'ds-astroea-g1', 'ds-astroea-g2', 'ds-astroea-unica'],
    markerCardIds: [
      'marker-dragontree',
      'marker-dragontree',
      'marker-dragontree',
      'marker-dragontree',
      'marker-dragontree',
    ],
    mainDeckCardIds: [
      // G3 & Orders (11)
      'ds-astroea-bico-masques', 'ds-astroea-bico-masques', 'ds-astroea-bico-masques',
      'ds-astroea-unica', 'ds-astroea-unica',
      'order-mask-of-hydragrum', 'order-mask-of-hydragrum', 'order-mask-of-hydragrum',
      'ds-order-celesphere', 'ds-order-celesphere',
      'ds-order-grudge-cage',
      // G2 (11)
      'ds-astroea-g2',
      'ds-kitschpeak-griffon', 'ds-kitschpeak-griffon',
      'ds-servant-falcracia', 'ds-servant-falcracia', 'ds-servant-falcracia',
      'ds-lamina', 'ds-lamina',
      'ds-skull-chemda', 'ds-skull-chemda',
      'ds-clean-sweep-dragon',
      // G1 & Sentinels (8)
      'ds-astroea-g1',
      'ds-irum-capricornus',
      'ds-salgon',
      'ds-demon-sheridder',
      'ds-repel-malice-dragon', 'ds-repel-malice-dragon', 'ds-repel-malice-dragon',
      'order-elementaria-sanctitude',
      // Triggers (16)
      'ds-tr-stem-deviate', 'ds-tr-stem-deviate', 'ds-tr-stem-deviate', 'ds-tr-stem-deviate', // 4 Critical
      'ds-tr-crem', 'ds-tr-crem', 'ds-tr-crem', // 3 Critical
      'ds-tr-natalia', 'ds-tr-natalia', 'ds-tr-natalia', // 3 Front
      'ds-tr-rylee', // 1 Draw
      'ds-tr-alessandra', 'ds-tr-alessandra', 'ds-tr-alessandra', 'ds-tr-alessandra', // 4 Heal
      'ds-tr-ot-galmage', // 1 Over Trigger
    ],
  },
  {
    id: 'deck-stoicheia-lianorn-vivace',
    name: 'Stoicheia · Marche Fleur, Lianorn Vivace (เลียร์นอร์น·วิวาเช่)',
    nation: 'Stoicheia',
    description:
      'เด็ค <UnisonDress> สายประสานเสียงบูสต์แห่ง Stoicheia! เริ่มด้วยไรด์ไลน์ โรโรวา เรียกแพลนท์·โทเคน จากนั้นไรด์ มาร์เช่เฟลอร์ เลียร์นอร์น·วิวาเช่ นำเรียร์การ์ดทั้งหมดมาบูสต์พร้อมกัน (แม้แต่ใบที่ไม่มีความสามารถบูสต์!) แล้วรีสแตนด์โจมตีต่อเนื่อง!',
    bossUnit: 'มาร์เช่เฟลอร์ เลียร์นอร์น·วิวาเช่',
    themeColor: 'from-emerald-500 via-teal-600 to-rose-700',
    rideDeckCardIds: ['sto-rorowa-g0', 'sto-rorowa-g1', 'sto-rorowa-g2', 'sto-lianorn-g3'],
    mainDeckCardIds: [
      // G3 (5)
      'sto-lianorn-vivace', 'sto-lianorn-vivace', 'sto-lianorn-vivace', 'sto-lianorn-vivace',
      'sto-lianorn-g3',
      // G2 (10)
      'sto-margaret', 'sto-margaret', 'sto-margaret',
      'sto-festoso-dragon', 'sto-festoso-dragon', 'sto-festoso-dragon',
      'sto-luster-impart', 'sto-luster-impart',
      'sto-raphaelos', 'sto-raphaelos',
      // G1 & Orders & Sentinels (15)
      'sto-elmeda', 'sto-elmeda',
      'sto-diantha', 'sto-diantha', 'sto-diantha',
      'sto-rosarium-fairy', 'sto-rosarium-fairy',
      'sto-elentis', 'sto-elentis',
      'sto-custodial-dragon', 'sto-custodial-dragon', 'sto-custodial-dragon', 'sto-custodial-dragon',
      'sto-order-mystiark-habitat',
      'sto-order-bud-blessing',
      // Triggers (16)
      'sto-tr-pomela', 'sto-tr-pomela', 'sto-tr-pomela', // 3 Critical
      'sto-tr-alana-sir', 'sto-tr-alana-sir', 'sto-tr-alana-tpr', 'sto-tr-alana-tpr', // 4 Critical (2 SIR + 2 TPR = 4 max same name)
      'sto-tr-madlady-sir', 'sto-tr-madlady-sir', 'sto-tr-madlady-tpr', // 3 Front (2 SIR + 1 TPR = 3 <= 4)
      'sto-tr-lena-sir', // 1 Draw
      'sto-tr-kiwi', 'sto-tr-kiwi', 'sto-tr-kiwi', 'sto-tr-kiwi', // 4 Heal
      'sto-tr-ot-blessfavor', // 1 Over Trigger
    ],
  },
];

export function buildDeckCards(
  deckId: string, 
  customDeckData?: {
    rideDeckCardIds: string[];
    mainDeckCardIds: string[];
    gDeckCardIds?: string[];
    crestCardIds?: string[];
    markerCardIds?: string[];
    tokenCardIds?: string[];
  }
): { rideDeck: Card[]; mainDeck: Card[]; gDeck: Card[]; crestCards: Card[]; markerDeck: Card[] } {
  let rideCardIds: string[] = [];
  let mainCardIds: string[] = [];
  let gCardIds: string[] = [];
  let crestIds: string[] = [];
  let markerIds: string[] = [];
  let tokenIds: string[] = [];

  if (customDeckData && customDeckData.rideDeckCardIds && customDeckData.mainDeckCardIds) {
    rideCardIds = customDeckData.rideDeckCardIds;
    mainCardIds = customDeckData.mainDeckCardIds;
    gCardIds = customDeckData.gDeckCardIds || [];
    crestIds = customDeckData.crestCardIds || [];
    markerIds = customDeckData.markerCardIds || [];
    tokenIds = customDeckData.tokenCardIds || [];
  } else if (deckId.startsWith('custom-') && typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem('vg_custom_decks_v1');
      if (raw) {
        const list = JSON.parse(raw);
        const found = list.find((d: any) => d.id === deckId);
        if (found) {
          rideCardIds = found.rideDeckCardIds;
          mainCardIds = found.mainDeckCardIds;
          gCardIds = found.gDeckCardIds || [];
          crestIds = found.crestCardIds || [];
          markerIds = found.markerCardIds || [];
          tokenIds = found.tokenCardIds || [];
        }
      }
    } catch {
      // fallback
    }
  }

  if (rideCardIds.length === 0 || mainCardIds.length === 0) {
    const preset = PREBUILT_DECKS.find((d) => d.id === deckId) || PREBUILT_DECKS[0];
    rideCardIds = preset.rideDeckCardIds;
    mainCardIds = preset.mainDeckCardIds;
    gCardIds = preset.gDeckCardIds || [];
    crestIds = preset.crestCardIds || [];
    markerIds = preset.markerCardIds || [];
    tokenIds = [];
  }

  const allDeckIds = [...rideCardIds, ...mainCardIds];

  // Auto-populate 5 Dragontree Markers if the deck contains Dragontree-placing cards and no custom markers were set
  if (
    !markerIds.some((id) => id === 'marker-dragontree') &&
    allDeckIds.some((id) => id === 'ds-demon-sheridder' || id === 'ds-skull-chemda' || id === 'sto-depths-eli')
  ) {
    markerIds = [
      ...markerIds,
      'marker-dragontree',
      'marker-dragontree',
      'marker-dragontree',
      'marker-dragontree',
      'marker-dragontree',
    ];
  }

  // Auto-populate 5 Plant Tokens in the unified Marker/Token reserve if the deck contains Plant Token generators
  const plantTokenGenerators = new Set([
    'sto-rorowa-g1',
    'sto-rorowa-g2',
    'sto-rosarium-fairy',
    'sto-salvia',
    'sto-horuhoru-mushroom',
    'sto-raphaelos',
  ]);
  if (
    !tokenIds.some((id) => id === 'sto-plant-token') &&
    !markerIds.some((id) => id === 'sto-plant-token') &&
    allDeckIds.some((id) => plantTokenGenerators.has(id))
  ) {
    tokenIds = [
      ...tokenIds,
      'sto-plant-token',
      'sto-plant-token',
      'sto-plant-token',
      'sto-plant-token',
      'sto-plant-token',
    ];
  }

  const normalizeCardShield = (c: Card): Card => {
    const card = { ...c };
    if (card.cardType === 'TRIGGER_UNIT' && card.triggerType) {
      if (card.triggerType === 'CRITICAL') card.shield = 15000;
      else if (card.triggerType === 'FRONT') card.shield = 15000;
      else if (card.triggerType === 'DRAW') card.shield = 5000;
      else if (card.triggerType === 'HEAL') card.shield = 15000;
      else if (card.triggerType === 'OVER') card.shield = 50000;
    }
    return card;
  };

  const rideDeck = rideCardIds.map((id) => {
    const card = CARD_DATABASE[id] || CARD_DATABASE['de-valstrax-g0'] || CARD_DATABASE['bg-cyber-core'];
    return {
      ...normalizeCardShield(card),
      isOriginallyRideDeck: true,
    };
  });

  const mainDeck = mainCardIds.map((id, index) => {
    const rawCard = CARD_DATABASE[id] || CARD_DATABASE['bg-cyber-dragon'];
    const card = normalizeCardShield(rawCard);
    return {
      ...card,
      id: `${card.id}-inst-${index}-${Date.now() % 100000}`,
    };
  });

  const gDeck = gCardIds.map((id, index) => {
    const rawCard = CARD_DATABASE[id];
    return rawCard ? { ...rawCard, id: `${rawCard.id}-inst-${index}-${Date.now() % 100000}` } : null;
  }).filter(Boolean) as Card[];

  const crestCards = crestIds.map((id, index) => {
    const rawCard = CARD_DATABASE[id];
    return rawCard ? { ...rawCard, id: `${rawCard.id}-inst-${index}-${Date.now() % 100000}` } : null;
  }).filter(Boolean) as Card[];

  const combinedMarkerTokenIds = [...markerIds, ...tokenIds];
  const markerDeck = combinedMarkerTokenIds.map((id, index) => {
    const rawCard = CARD_DATABASE[id];
    return rawCard ? { ...rawCard, id: `${rawCard.id}-inst-${index}-${Date.now() % 100000}` } : null;
  }).filter(Boolean) as Card[];

  // Fisher-Yates shuffle
  for (let i = mainDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mainDeck[i], mainDeck[j]] = [mainDeck[j], mainDeck[i]];
  }

  return { rideDeck, mainDeck, gDeck, crestCards, markerDeck };
}
