import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CARD_DATABASE } from '../src/data/cards';
import {
  applyGameAction,
  createInitialRoom,
  isSentinelCard,
} from '../src/utils/gameLogic';
import { UnitZone } from '../src/types/game';

const ROOT = path.resolve(process.cwd());
const COMPONENTS_DIR = path.join(ROOT, 'src', 'components');

function listTsxFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      files.push(...listTsxFiles(full));
    } else if (e.isFile() && e.name.endsWith('.tsx')) {
      files.push(full);
    }
  }
  return files;
}

test('Anti-flicker: zero backdrop-blur, continuous/dead animations, or will-change-transform in match UI components & App.tsx', () => {
  const filesToCheck = [
    ...listTsxFiles(COMPONENTS_DIR).filter((f) => path.basename(f) !== 'Lobby.tsx'),
    path.join(ROOT, 'src', 'App.tsx'),
  ];

  const forbiddenPatterns: Array<{ name: string; regex: RegExp }> = [
    { name: 'backdrop-blur-*', regex: /\bbackdrop-blur-(?:xs|sm|md|lg|xl|2xl|3xl|none)\b/g },
    { name: 'animate-pulse', regex: /\banimate-pulse\b/g },
    { name: 'animate-bounce', regex: /\banimate-bounce\b/g },
    { name: 'animate-spin', regex: /\banimate-spin\b/g },
    { name: 'animate-fadeIn', regex: /\banimate-fadeIn\b/g },
    { name: 'animate-in', regex: /\banimate-in\b/g },
    { name: 'fade-in', regex: /\bfade-in\b/g },
    { name: 'zoom-in-*', regex: /\bzoom-in-\d+\b/g },
    { name: 'slide-in-*', regex: /\bslide-in-from-[a-z]+-\d+\b/g },
    { name: 'will-change-transform', regex: /\bwill-change-transform\b/g },
  ];

  const violations: string[] = [];
  for (const filePath of filesToCheck) {
    const rawContent = fs.readFileSync(filePath, 'utf8');
    // Strip JS/TS comments so prose words like "fade-in" in comments don't trigger false positives
    const content = rawContent
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/(^|\s)\/\/.*$/gm, '$1');
    const rel = path.relative(ROOT, filePath);
    for (const pat of forbiddenPatterns) {
      const matches = content.match(pat.regex);
      if (matches && matches.length > 0) {
        violations.push(`${rel}: found ${pat.name} (${matches.length}x)`);
      }
    }
  }

  assert.deepEqual(
    violations,
    [],
    `Flicker-inducing CSS classes detected:\n${violations.join('\n')}`
  );

  // Hand dock must remain overflow-x-auto without swapping to overflow-hidden or toggling touch-none on calls
  const playmatSrc = fs.readFileSync(path.join(COMPONENTS_DIR, 'PlaymatField.tsx'), 'utf8');
  assert.ok(
    !playmatSrc.includes("isCallAnimLocked ? 'overflow-hidden touch-none' : 'overflow-x-auto'"),
    'Hand dock must not toggle overflow-hidden during call animations'
  );
  assert.ok(
    !playmatSrc.includes("isCallAnimLocked ? 'touch-none' : ''"),
    'PlaymatField must not toggle touch-none class or mount fixed inset-0 overlay during call animations'
  );
  assert.ok(
    !playmatSrc.includes('z-[75] cursor-wait'),
    'PlaymatField must not mount a full-screen z-[75] input-lock overlay on RC calls'
  );
  assert.ok(
    playmatSrc.includes('className="flex items-center gap-1.5 sm:gap-2 pb-1 px-0.5 scrollbar-thin overflow-x-auto"'),
    'Hand dock must maintain static overflow-x-auto without class toggling'
  );

  // Anti-flicker on Call & Draw: useLayoutEffect pre-paint hiding, direct FlightCard without z-[80] wrapper, CardView rest-only transition
  assert.ok(
    !playmatSrc.includes('className="fixed inset-0 pointer-events-none z-[80] overflow-hidden"'),
    'Flight items must render as direct fixed elements without mounting/unmounting a full-screen z-[80] wrapper'
  );
  const flightCardSection = playmatSrc.slice(
    playmatSrc.indexOf('const FlightCard'),
    playmatSrc.indexOf('interface PhaseBannerState')
  );
  assert.ok(
    !flightCardSection.includes('<CardView'),
    'FlightCard must render direct <img> artwork instead of mounting full CardView'
  );
  assert.ok(
    !playmatSrc.includes("transition-opacity duration-150 ${\n                slidingRcSlots"),
    'slidingRcSlots wrapper must snap cleanly behind opaque FlightCard without 150ms opacity fade dip'
  );
  const cardViewSrc = fs.readFileSync(path.join(COMPONENTS_DIR, 'CardView.tsx'), 'utf8');
  assert.ok(
    cardViewSrc.includes("unit ? 'card-rest-transition' : ''"),
    'CardView must only apply card-rest-transition to field units with unit prop'
  );
});

test('Selection Card Cleanliness: CardView supports selectionCardView (G?, name, power, shield only) across all selection modals without clipping', () => {
  const cardViewSrc = fs.readFileSync(path.join(COMPONENTS_DIR, 'CardView.tsx'), 'utf8');
  assert.ok(cardViewSrc.includes('selectionCardView?: boolean;'), 'CardView must declare selectionCardView prop');
  assert.ok(cardViewSrc.includes('isCleanSelection'), 'CardView must branch on isCleanSelection');

  // Ensure CardView itself does not render Boost/Intercept/Twin/Triple text badges in JSX
  const cardViewCode = cardViewSrc
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|\s)\/\/.*$/gm, '$1');
  assert.ok(!cardViewCode.includes('Twin Drive'), 'CardView must not render Twin Drive badge');
  assert.ok(!cardViewCode.includes('Triple Drive'), 'CardView must not render Triple Drive badge');
  assert.ok(!cardViewCode.includes('Intercept'), 'CardView must not render Intercept badge');
  assert.ok(!cardViewCode.includes('>Boost<'), 'CardView must not render Boost badge');

  // Verify selection modals pass selectionCardView or mulliganCleanView
  const selectionModalFiles = [
    'MulliganModal.tsx',
    'DeckSearchModal.tsx',
    'GuardModal.tsx',
    'DropModal.tsx',
    'SoulModal.tsx',
    'RideDeckModal.tsx',
    'OrderZoneModal.tsx',
    'BindAndRemovedModal.tsx',
    'CrestDeckModal.tsx',
    'StrideModal.tsx',
    'CostPromptModal.tsx',
    'ValnoutHandCallModal.tsx',
    'VairinaRetireModal.tsx',
    'CyberSkillsModal.tsx',
    'DarkStatesSkillsModal.tsx',
    'StoicheiaSkillsModal.tsx',
    'LuardKeterModals.tsx',
    'ValstraxSkillsModal.tsx',
    'HeoswarogModal.tsx',
    'ForbidollSurrogateModal.tsx',
    'SimultaneousSkillsModal.tsx',
    'TwoStepCostShell.tsx',
    'TachyonG3ActModal.tsx',
    'TachyonG2RideModal.tsx',
    'TachyonExpRideModal.tsx',
    'TachyonExpAttackModal.tsx',
    'TachyonMedicineModal.tsx',
    'TachyonSugarModal.tsx',
    'SatsukiShoModal.tsx',
    'UmaFieldSearchModal.tsx',
    'JunglePocketModal.tsx',
    'ScarletCallModal.tsx',
    'DaiwaScarletModal.tsx',
    'DaiwaScarletBoostModal.tsx',
    'TachyonG3AttackModal.tsx',
    'MedicineSelectRcModal.tsx',
    'MaxSpeedOrderModal.tsx',
    'HelpMeCafeModal.tsx',
    'EdwidgeBoostModal.tsx',
    'TestDeckModal.tsx',
    'TestDamageModal.tsx',
    'TestCardClonerModal.tsx',
    'HimenaSearchModal.tsx',
    'RetsujiModal.tsx',
    'MahaNirvanaModal.tsx',
    'NirvanaSkillModal.tsx',
  ];

  const missingCleanProp: string[] = [];
  const clippingViolations: string[] = [];

  for (const fileName of selectionModalFiles) {
    const filePath = path.join(COMPONENTS_DIR, fileName);
    const src = fs.readFileSync(filePath, 'utf8');
    if (src.includes('<CardView')) {
      if (!src.includes('selectionCardView') && !src.includes('mulliganCleanView')) {
        missingCleanProp.push(fileName);
      }
      // Check for tight w-16 h-22 / w-10 h-14 overflow-hidden wrapping a CardView with selectionCardView
      if (/w-16\s+h-22[\s\S]{0,80}selectionCardView/.test(src)) {
        clippingViolations.push(`${fileName}: tight w-16 h-22 wrapper around selectionCardView`);
      }
    }
  }

  assert.deepEqual(missingCleanProp, [], `Missing selectionCardView in: ${missingCleanProp.join(', ')}`);
  assert.deepEqual(clippingViolations, [], `Clipping wrapper found: ${clippingViolations.join(', ')}`);

  // Valiente inline hand discard inside PlaymatField.tsx must also use selectionCardView without w-16 h-22
  const playmatSrc = fs.readFileSync(path.join(COMPONENTS_DIR, 'PlaymatField.tsx'), 'utf8');
  assert.ok(
    playmatSrc.includes('<CardView card={c} size="sm" selectionCardView isSelected={valienteHandChoice === idx} />'),
    'PlaymatField Valiente hand discard must pass selectionCardView'
  );
  assert.ok(!playmatSrc.includes('w-16 h-22'), 'PlaymatField must not clip selection CardView with w-16 h-22');
});

test('PlaymatField geometry: 17%-narrower Damage-side width, touching fields without GC strip, Crest+G-Zone stack, GuardModal scrollability, and <4096px GPU ceiling', () => {
  const playmatSrc = fs.readFileSync(path.join(COMPONENTS_DIR, 'PlaymatField.tsx'), 'utf8');
  const dmgSrc = fs.readFileSync(path.join(COMPONENTS_DIR, 'DamageZoneStack.tsx'), 'utf8');
  const guardSrc = fs.readFileSync(path.join(COMPONENTS_DIR, 'GuardModal.tsx'), 'utf8');

  // 0. GuardModal must allow vertical scrolling to reach below-hand Intercept units
  assert.ok(
    guardSrc.includes('fixed inset-0 z-50 overflow-y-auto overscroll-contain'),
    'GuardModal must be vertically scrollable (overflow-y-auto) so Intercept units below Hand are always reachable'
  );

  // 1. Check getArenaMinLogicalWidth is 17% narrower and stays below 4096px texture ceiling at 2.5x zoom
  const matchWidth = playmatSrc.match(
    /getArenaMinLogicalWidth\s*=\s*\([^)]*\)\s*:\s*number\s*=>\s*viewportW\s*>=\s*1024\s*\?\s*(\d+)\s*:\s*viewportW\s*>=\s*768\s*\?\s*(\d+)\s*:\s*viewportW\s*>=\s*640\s*\?\s*(\d+)\s*:\s*(\d+)/
  );
  assert.ok(matchWidth, 'getArenaMinLogicalWidth breakpoints must be present');
  const widths = [Number(matchWidth[1]), Number(matchWidth[2]), Number(matchWidth[3]), Number(matchWidth[4])];
  assert.deepEqual(widths, [1328, 1180, 1030, 864]);
  assert.ok(widths[0] * 2.5 < 4096, `Max logical width (${widths[0]}) * 2.5 must be < 4096px GPU ceiling`);

  // DamageZoneStack also reduced ~17% horizontally
  assert.ok(
    dmgSrc.includes('w-[122px] min-[400px]:w-[132px] sm:w-[154px] lg:w-[172px]'),
    'DamageZoneStack must reflect 17%-narrowed Damage side width'
  );

  // 2. Wing grids must fit 2x Deck/Drop/Marker boxes + gap at every breakpoint
  const wingGridStr =
    'grid-cols-[232px_1fr_232px] min-[400px]:grid-cols-[248px_1fr_248px] sm:grid-cols-[288px_1fr_288px] lg:grid-cols-[324px_1fr_324px]';
  const wingMatches = playmatSrc.split(wingGridStr).length - 1;
  assert.equal(wingMatches, 2, 'Both Opponent and Player half-field grids must use compact 232/248/288/324px wings');
  assert.ok(114 * 2 + 4 <= 232);
  assert.ok(122 * 2 + 4 <= 248);
  assert.ok(140 * 2 + 4 <= 288);
  assert.ok(158 * 2 + 6 <= 324);

  // 3. Deck / Ride Deck / Drop / Marker containers & count typography
  const deckBoxSize =
    'w-[114px] h-[160px] min-[400px]:w-[122px] min-[400px]:h-[171px] sm:w-[140px] sm:h-[196px] lg:w-[158px] lg:h-[221px]';
  assert.ok(
    playmatSrc.split(deckBoxSize).length - 1 >= 5,
    'Deck, Ride Deck, Opponent Marker/Drop, and Player Drop/Marker must use 114..158px containers'
  );
  assert.ok(
    playmatSrc.split('text-lg min-[400px]:text-xl sm:text-2xl lg:text-[28px] font-black tabular-nums').length - 1 >= 5,
    'Deck/Ride/Drop/Marker remaining counts must use enlarged typography'
  );

  // 4. Touching field halves without middle GC card strip
  assert.ok(
    playmatSrc.includes('ZERO-GAP CENTER SEAM'),
    'Opponent and Player playmat halves must meet at a zero-gap seam'
  );
  assert.ok(
    !playmatSrc.includes('OPEN CENTER GUARD CORRIDOR'),
    'Center GC corridor must be removed'
  );
  assert.ok(
    !playmatSrc.includes('gcCards.map'),
    'Center GC cards must not render between the two fields'
  );

  // 5. Crests equal VC rotated landscape footprint & face-up G-Zone cards stack onto Crest leaving Crest edge exposed
  const crestSize =
    'w-[157px] h-[112px] min-[400px]:w-[160px] min-[400px]:h-[114px] sm:w-[190px] sm:h-[136px] lg:w-[221px] lg:h-[158px]';
  assert.equal(
    playmatSrc.split(crestSize).length - 1,
    3,
    'Opponent activeCrest, Player activeCrest, and Player crestDeck button must equal VC rotated dimensions'
  );
  assert.ok(
    playmatSrc.includes('-ml-[114px] min-[400px]:-ml-[116px] sm:-ml-[138px] lg:-ml-[161px]') &&
      playmatSrc.includes('-mr-[114px] min-[400px]:-mr-[116px] sm:-mr-[138px] lg:-mr-[161px]'),
    'Face-up G-Zone cards must stack tightly onto the Crest leaving a readable Crest edge'
  );

  // 6. VC footprint & RC / Set Order / Face-Up G-Unit shared footprint
  const vcSize =
    'w-[112px] h-[157px] min-[400px]:w-[114px] min-[400px]:h-[160px] sm:w-[136px] sm:h-[190px] lg:w-[158px] lg:h-[221px]';
  assert.equal(
    playmatSrc.split(vcSize).length - 1,
    1,
    'VC slot must use 112x157 .. 158x221 dimensions'
  );
  const setOrderSize =
    'w-[108px] h-[151px] min-[400px]:w-[110px] min-[400px]:h-[154px] sm:w-[132px] sm:h-[185px] lg:w-[152px] lg:h-[213px]';
  assert.equal(
    playmatSrc.split(setOrderSize).length - 1,
    5,
    'RC slot + Opponent/Player Set Orders + Opponent/Player Face-Up G-Units must share exact RC dimensions'
  );
  const oppOrderIdx = playmatSrc.indexOf('ref={oppOrderRef}');
  const myOrderIdx = playmatSrc.indexOf('ref={myOrderRef}');
  assert.ok(oppOrderIdx !== -1 && myOrderIdx !== -1);
  assert.ok(playmatSrc.slice(oppOrderIdx, oppOrderIdx + 1500).includes(setOrderSize), 'Opponent Set Order cards must match RC size');
  assert.ok(playmatSrc.slice(myOrderIdx, myOrderIdx + 1500).includes(setOrderSize), 'Player Set Order cards must match RC size');
});

test('Sequential Multi-Card Guard Showcase overlay & App.tsx Bot guard delay invariants', () => {
  const playmatSrc = fs.readFileSync(path.join(COMPONENTS_DIR, 'PlaymatField.tsx'), 'utf8');
  const appSrc = fs.readFileSync(path.join(ROOT, 'src', 'App.tsx'), 'utf8');

  const markerIdx = playmatSrc.indexOf('Large Guard Card Showcase Overlay');
  assert.ok(markerIdx !== -1, 'Guard Showcase overlay block must exist in PlaymatField.tsx');
  const flightIdx = playmatSrc.indexOf('60fps GPU-Accelerated Card Flight Overlay');
  const showcaseBlock = playmatSrc.slice(markerIdx, flightIdx);

  assert.ok(showcaseBlock.includes('z-[76]'), 'Guard Showcase overlay must use z-[76]');
  assert.ok(showcaseBlock.includes('GUARD!'), 'Guard Showcase overlay must display GUARD! heading');
  assert.ok(showcaseBlock.includes("stage === 'FADING'"), 'Guard Showcase overlay must smoothly fade out each card');
  assert.ok(showcaseBlock.includes('stepIndex'), 'Guard Showcase overlay must support sequential multi-card indexing');
  assert.ok(showcaseBlock.includes('<img'), 'Guard Showcase overlay must render raw card <img> artwork');
  assert.ok(!showcaseBlock.includes('<CardView'), 'Guard Showcase artwork must be pure raw <img> without CardView overlaid badges');
  assert.ok(!showcaseBlock.includes('backdrop-blur'), 'Guard Showcase must not use backdrop-blur');
  assert.ok(playmatSrc.includes('guardShowcaseQueueRef'), 'PlaymatField must use sequential FIFO guardShowcaseQueueRef');
  assert.ok(playmatSrc.includes('playNextGuardShowcase'), 'PlaymatField must advance guard cards sequentially');
  assert.ok(
    playmatSrc.includes('guardShowcase ||\n    isGuardShowcaseQueueActive ||'),
    'hasBlockingBattlePrompt must wait until entire Guard Showcase queue completes'
  );

  assert.ok(
    appSrc.includes('guardShowcaseRemainingMs') && appSrc.includes('guardUntilMs') && appSrc.includes('GUARD_PER_CARD_MS'),
    'App.tsx Solo Bot loop must accumulate per-card Guard Showcase wait time for multi-card guards'
  );
});

test('Card image integrity: every local /assets/ card image path in CARD_DATABASE exists in public/', () => {
  const missingAssets: string[] = [];
  for (const [id, card] of Object.entries(CARD_DATABASE)) {
    if (!card.image) continue;
    if (card.image.startsWith('/assets/')) {
      const diskPath = path.join(ROOT, 'public', card.image.replace(/^\/+/, ''));
      if (!fs.existsSync(diskPath)) {
        missingAssets.push(`${id}: ${card.image}`);
      }
    }
  }
  assert.deepEqual(missingAssets, [], `Missing card image assets on disk:\n${missingAssets.join('\n')}`);
});

test('GameLogic guard/sentinel/crest/set-order runtime integrity', () => {
  // Normal Guard + Intercept + Blitz Order Sentinel (Elementaria Sanctitude)
  const room = createInitialRoom('r-guard', '9999', 'p1', 'Player 1', 'deck-valstrax', 'p2', 'Bot', 'deck-cyber-dragon');
  room.status = 'PLAYING';
  room.phase = 'BATTLE';
  room.activePlayerId = 'p2';
  room.currentTurn = 4;

  const p1 = room.players['p1'];
  const p2 = room.players['p2'];
  p1.vanguard = { instanceId: 'p1-vc', zone: 'VC', card: { ...CARD_DATABASE['de-valstrax-g3'] }, isRested: false, tempPower: 0, tempCritical: 0 };
  p2.vanguard = { instanceId: 'p2-vc', zone: 'VC', card: { ...CARD_DATABASE['de-valstrax-g3-wrath'] }, isRested: true, tempPower: 0, tempCritical: 0 };

  const shieldCard = { ...CARD_DATABASE['bg-tr-degarcop'] };
  const g2Front = { ...CARD_DATABASE['de-ludroth-king'] };
  const elementaria = { ...CARD_DATABASE['order-elementaria-sanctitude'] };
  assert.ok(isSentinelCard(elementaria));

  p1.hand = [shieldCard, elementaria];
  p1.rearguards.RC_FRONT_LEFT = { instanceId: 'p1-fl', zone: 'RC_FRONT_LEFT', card: g2Front, isRested: false, tempPower: 0, tempCritical: 0 };
  p1.guardianZone = [];
  p1.removedFromGameZone = [];

  room.currentAttack = {
    attackerZone: 'VC' as UnitZone,
    targetZone: 'VC' as UnitZone,
    totalAttackerPower: 23000,
    totalDefenderPower: 13000,
    guardedAmount: 0,
    driveCount: 2,
    remainingDrives: 2,
    step: 'GUARD_STEP',
    isProtectedBySentinel: false,
  };

  // 1. Intercept adds to guardianZone cleanly
  const afterIntercept = applyGameAction(room, 'p1', { type: 'INTERCEPT', zone: 'RC_FRONT_LEFT' });
  assert.equal(afterIntercept.players['p1'].guardianZone.length, 1);
  assert.equal(afterIntercept.players['p1'].rearguards.RC_FRONT_LEFT, null);

  // 2. Declare guard with Elementaria Sanctitude activates Sentinel & moves card to removedFromGameZone
  const discardCard = { ...CARD_DATABASE['de-tr-01'] };
  afterIntercept.players['p1'].hand.push(discardCard);
  const afterGuard = applyGameAction(afterIntercept, 'p1', {
    type: 'DECLARE_GUARD',
    handCardIndices: [0, 1],
    discardForSentinelIndex: 0,
  });
  assert.equal(afterGuard.currentAttack?.isProtectedBySentinel, true);
  assert.ok(afterGuard.players['p1'].guardianZone.length >= 2);
  assert.ok(afterGuard.players['p1'].removedFromGameZone.some((c) => c.id === 'order-elementaria-sanctitude'));
});

test('Trigger Target Selection anti-flicker & opponent trigger silent auto-continuation', () => {
  const playmatSrc = fs.readFileSync(path.join(COMPONENTS_DIR, 'PlaymatField.tsx'), 'utf8');
  const appSrc = fs.readFileSync(path.join(ROOT, 'src', 'App.tsx'), 'utf8');

  // 1. Opponent trigger must NOT render any acknowledgment UI ("รับทราบ")
  assert.ok(
    !playmatSrc.includes('ทริกเกอร์ฝั่ง') && !playmatSrc.includes('>รับทราบ<'),
    'Opponent trigger must not display acknowledgment prompt or "รับทราบ" button'
  );
  assert.ok(
    playmatSrc.includes('if (trig.recipientPlayerId !== myPlayerId) {\n              return null;\n            }'),
    'PlaymatField must return null for opponent activeTrigger'
  );

  // 2. Solo Bot must resolve opponent trigger promptly without stalling
  assert.ok(
    appSrc.includes("nextAction.type === 'RESOLVE_TRIGGER_TARGET'"),
    'App.tsx Bot loop must prioritize prompt RESOLVE_TRIGGER_TARGET execution'
  );

  // 3. Trigger Target panel anti-flicker checks
  const trigPanelStart = playmatSrc.indexOf('VIEWPORT-SCALE TRIGGER PANEL OVER UPPER OPPONENT HALF');
  const trigPanelEnd = playmatSrc.indexOf('Layer 1: Constant Panoramic Width');
  assert.ok(trigPanelStart !== -1 && trigPanelEnd !== -1);
  const trigPanel = playmatSrc.slice(trigPanelStart, trigPanelEnd);

  assert.ok(!trigPanel.includes('<CardView'), 'Trigger Target panel must use direct <img> artwork instead of CardView');
  assert.ok(!trigPanel.includes('transition-all'), 'Trigger Target zone pills must not use transition-all');
  assert.ok(!trigPanel.includes('hover:scale-105'), 'Trigger card thumbnail must not scale on hover');
  assert.ok(
    !playmatSrc.includes('scale-[1.06] z-30 shadow-[0_0_28px_8px_'),
    'Field unit trigger highlight must not rescale or apply heavy blurred 28px glow shadows'
  );
  assert.ok(
    playmatSrc.includes('if (checkCameraZoomSide || isZoomEngaged || myActiveTrigger)'),
    'Attack arrow must stay suppressed during myActiveTrigger to prevent ResizeObserver/SVG repaint churn'
  );
});

test('Elentis CC face-down label, Auto Drive/Damage after Opponent Guards, and Mandatory Card-Back Riffle Shuffle', () => {
  // 1. Elentis EOT Counter Charge must label face-down cards as "คว่ำ #..." instead of "สล็อต #..."
  const stoSrc = fs.readFileSync(path.join(COMPONENTS_DIR, 'StoicheiaSkillsModal.tsx'), 'utf8');
  const elentisStart = stoSrc.indexOf("case 'ELENTIS_EOT'");
  const elentisEnd = stoSrc.indexOf("case 'BUD_BLESSING_HIT'");
  assert.ok(elentisStart !== -1 && elentisEnd !== -1);
  const elentisBlock = stoSrc.slice(elentisStart, elentisEnd);
  assert.ok(elentisBlock.includes('คว่ำ #{idx + 1}'), 'Elentis CC face-down cards must show คว่ำ label');
  assert.ok(!elentisBlock.includes('สล็อต #{idx + 1}'), 'Elentis CC face-down cards must not show สล็อต label');

  // 2. Guard Showcase queue must run in useLayoutEffect and autoBattleKeyRef lock must sit inside setTimeout callbacks
  const playmatSrc = fs.readFileSync(path.join(COMPONENTS_DIR, 'PlaymatField.tsx'), 'utf8');
  assert.ok(
    playmatSrc.includes('// Sequential Guard Showcase Queue (runs in useLayoutEffect before auto-battle effect to lock hasBlockingBattlePrompt immediately)\n  useLayoutEffect('),
    'Guard Showcase Queue must run in useLayoutEffect so hasBlockingBattlePrompt locks synchronously'
  );
  const autoBattleStart = playmatSrc.indexOf('// Automatic Drive Check, Damage Check & Attack End Progression');
  const autoBattleEnd = playmatSrc.indexOf('// Guaranteed 3D Riffle Shuffle Animation');
  assert.ok(autoBattleStart !== -1 && autoBattleEnd !== -1);
  const autoBattleBlock = playmatSrc.slice(autoBattleStart, autoBattleEnd);
  assert.ok(
    !/if \(atk\.step === 'DRIVE_STEP'\) \{\s*autoBattleKeyRef\.current = stepSig;/.test(autoBattleBlock),
    'autoBattleKeyRef must NOT lock synchronously before DRIVE_STEP setTimeout'
  );
  assert.ok(
    !/if \(atk\.step === 'DAMAGE_STEP'[^}]*\)\s*\{\s*autoBattleKeyRef\.current = stepSig;/.test(autoBattleBlock),
    'autoBattleKeyRef must NOT lock synchronously before DAMAGE_STEP setTimeout'
  );
  assert.equal(
    (autoBattleBlock.match(/setTimeout\(\(\) => \{\s*autoBattleKeyRef\.current = stepSig;/g) || []).length,
    3,
    'autoBattleKeyRef must lock inside DRIVE_STEP, DAMAGE_STEP, and DONE setTimeout callbacks'
  );

  // 3. Every deck shuffle in gameLogic.ts must go through shufflePlayerDeck and emit SHUFFLE event
  const gameLogicSrc = fs.readFileSync(path.join(ROOT, 'src', 'utils', 'gameLogic.ts'), 'utf8');
  assert.ok(!gameLogicSrc.includes('deck.sort('), 'gameLogic.ts must not contain raw deck.sort shuffles');
  assert.ok(gameLogicSrc.includes("pushVisualEvent(nextState, 'SHUFFLE'"), 'shufflePlayerDeck must emit SHUFFLE visual event');

  // Runtime check: Mulligan with returned cards emits SHUFFLE visual event
  const room = createInitialRoom('r-shuf', '8888', 'p1', 'Player 1', 'deck-valstrax', 'p2', 'Bot', 'deck-cyber-dragon');
  const afterMulligan = applyGameAction(room, 'p1', { type: 'MULLIGAN_SUBMIT', cardIndicesToMulligan: [0, 1] });
  assert.ok(
    (afterMulligan.recentVisualEvents || []).some((ev) => ev.kind === 'SHUFFLE' && ev.playerId === 'p1'),
    'MULLIGAN_SUBMIT returning cards must emit a SHUFFLE visual event'
  );

  // 4. Shuffle overlay in PlaymatField.tsx must render strictly card backs (cardBackUrl) and zero CardView / backdrop-blur
  const shuffleStart = playmatSrc.indexOf('3D Tabletop Riffle Shuffle Overlay');
  const shuffleEnd = playmatSrc.indexOf('End 3D Tabletop Riffle Shuffle Overlay');
  assert.ok(shuffleStart !== -1 && shuffleEnd !== -1);
  const shuffleOverlay = playmatSrc.slice(shuffleStart, shuffleEnd);
  assert.ok(shuffleOverlay.includes('cardBackUrl'), 'Shuffle overlay must render cardBackUrl');
  assert.ok(!shuffleOverlay.includes('<CardView'), 'Shuffle overlay must never mount CardView or reveal card faces');
  assert.ok(!shuffleOverlay.includes('backdrop-blur'), 'Shuffle overlay must not use backdrop-blur');
  assert.ok(shuffleOverlay.includes('riffle-leaf-left') && shuffleOverlay.includes('riffle-leaf-right'), 'Shuffle overlay must render interleaving riffle leaves');
});


