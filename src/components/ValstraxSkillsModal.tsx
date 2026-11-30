import React, { useState, useEffect, useRef } from 'react';
import { CostStep, GameAction, PendingFieldRcCall, ResolvedCostSelection, RoomState, UnitZone } from '../types/game';
import { CardView } from './CardView';
import { CARD_DATABASE } from '../data/cards';
import {
  TwoStepCostView,
  TwoStepProgressBar,
  useTwoStepCost,
} from './TwoStepCostShell';
import {
  canPayCbWithDiscount,
  getCbDiscountForSource,
  isEpiothOrLudrothName,
  isLudrothG1,
  isRuinedPinnacleName,
  isVelocidrome,
  isWrathValstrax,
} from '../utils/gameLogic';
import { Flame, Check, Sparkles, ShieldAlert, Swords, Zap, Mountain, Coins, ArrowRight, MapPin } from 'lucide-react';

interface ValstraxSkillsModalProps {
  roomState: RoomState;
  myPlayerId: string;
  onAction: (action: GameAction) => void;
  onPickRcOnField?: (req: PendingFieldRcCall) => void;
}

const ALL_RC_ZONES: { zone: UnitZone; label: string }[] = [
  { zone: 'RC_FRONT_LEFT', label: 'หน้าซ้าย (FL)' },
  { zone: 'RC_FRONT_RIGHT', label: 'หน้าขวา (FR)' },
  { zone: 'RC_BACK_LEFT', label: 'หลังซ้าย (BL)' },
  { zone: 'RC_BACK_CENTER', label: 'หลังกลาง (BC)' },
  { zone: 'RC_BACK_RIGHT', label: 'หลังขวา (BR)' },
];

export const ValstraxSkillsModal: React.FC<ValstraxSkillsModalProps> = ({
  roomState,
  myPlayerId,
  onAction,
  onPickRcOnField,
}) => {
  const me = roomState.players[myPlayerId];
  const oppId = roomState.playerOrder.find((id) => id !== myPlayerId) || '';
  const opp = roomState.players[oppId];

  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [selectedSource, setSelectedSource] = useState<'DECK' | 'HAND' | 'DROP'>('DECK');
  const [selectedRcZone, setSelectedRcZone] = useState<UnitZone>('RC_FRONT_LEFT');
  const [selectedRcZones, setSelectedRcZones] = useState<UnitZone[]>([]);
  const [soulSkillDecisions, setSoulSkillDecisions] = useState<boolean[]>([]);
  const [selectedSoulIndices, setSelectedSoulIndices] = useState<number[]>([]);
  const [veloEndCount, setVeloEndCount] = useState<number>(1);
  const [inlineCost, setInlineCost] = useState<ResolvedCostSelection>({});
  const autoOpenedKeyRef = useRef<string | null>(null);

  const pG1Search = roomState.pendingValstraxG1Search?.playerId === myPlayerId ? roomState.pendingValstraxG1Search : null;
  const pG2Rode = roomState.pendingValstraxG2Rode?.playerId === myPlayerId ? roomState.pendingValstraxG2Rode : null;
  const pG3Place = roomState.pendingValstraxG3Place?.playerId === myPlayerId ? roomState.pendingValstraxG3Place : null;
  const pWrathAct = roomState.pendingValstraxWrathAct?.playerId === myPlayerId ? roomState.pendingValstraxWrathAct : null;
  const pVgAttack = roomState.pendingValstraxVgAttack?.playerId === myPlayerId ? roomState.pendingValstraxVgAttack : null;
  const pSoulSkills = roomState.pendingValstraxSoulSkills?.playerId === myPlayerId ? roomState.pendingValstraxSoulSkills : null;
  const pVelocidromeCall = roomState.pendingVelocidromeSoulCall?.playerId === myPlayerId ? roomState.pendingVelocidromeSoulCall : null;
  const pKingLudrothAtk = roomState.pendingKingLudrothAttack?.playerId === myPlayerId ? roomState.pendingKingLudrothAttack : null;
  const pWrathRestand = roomState.pendingValstraxWrathRestand?.playerId === myPlayerId ? roomState.pendingValstraxWrathRestand : null;
  const pVelocidromeEnd = roomState.pendingVelocidromeEndBattle?.playerId === myPlayerId ? roomState.pendingVelocidromeEndBattle : null;
  const pPinnacleAct = roomState.pendingRuinedPinnacleAct?.playerId === myPlayerId ? roomState.pendingRuinedPinnacleAct : null;

  const pG1SearchActive = Boolean(pG1Search);
  const pG2RodeActive = Boolean(pG2Rode);
  const pG3PlaceActive = Boolean(pG3Place);
  const pWrathActActive = Boolean(pWrathAct);
  const pVgAttackKey = pVgAttack ? `${pVgAttack.variant}-${pVgAttack.minRgs}` : '';
  const pSoulSkillsLen = pSoulSkills ? pSoulSkills.items.length : 0;
  const pVelocidromeCallActive = Boolean(pVelocidromeCall);
  const pKingLudrothZone = pKingLudrothAtk?.attackerZone ?? '';
  const pWrathRestandActive = Boolean(pWrathRestand);
  const pVelocidromeEndCount = pVelocidromeEnd ? pVelocidromeEnd.count : 0;
  const pPinnacleVariant = pPinnacleAct?.variant ?? '';

  const activePromptKey = pG1Search
    ? 'G1_SEARCH'
    : pG2Rode
      ? 'G2_RODE'
      : pG3Place
        ? 'G3_PLACE'
        : pWrathAct
          ? 'WRATH_ACT'
          : pVgAttack
            ? `VG_ATK_${pVgAttackKey}`
            : pSoulSkills
              ? 'SOUL_SKILLS'
              : pVelocidromeCall
                ? 'VELO_CALL'
                : pKingLudrothAtk
                  ? 'KING_LUDROTH'
                  : pWrathRestand
                    ? 'WRATH_RESTAND'
                    : pVelocidromeEnd
                      ? 'VELO_END'
                      : pPinnacleAct
                        ? `PINNACLE_${pPinnacleVariant}`
                        : null;

  const vgCbCost = me ? Math.max(0, 1 - getCbDiscountForSource(me, 'VANGUARD')) : 1;
  const activePromptHasCost = Boolean(
    me &&
      (pG2Rode ||
        pG3Place ||
        pWrathAct ||
        (pVgAttack && vgCbCost > 0) ||
        pSoulSkills ||
        pKingLudrothAtk ||
        pWrathRestand ||
        pVelocidromeEnd ||
        pPinnacleAct)
  );
  const { step: modalStep, goToSkill, backToCost } = useTwoStepCost(
    Boolean(activePromptKey),
    activePromptHasCost,
    activePromptKey
  );

  useEffect(() => {
    if (!me) return;
    const emptyRc = ALL_RC_ZONES.find((r) => !me.rearguards[r.zone as keyof typeof me.rearguards])?.zone || 'RC_BACK_LEFT';
    setSelectedRcZone(emptyRc);
    setSelectedIdx(null);
    setInlineCost({});
    autoOpenedKeyRef.current = null;

    if (pG1SearchActive) {
      const idx = me.deck.findIndex((c) => c.grade === 1 && isEpiothOrLudrothName(c));
      setSelectedIdx(idx !== -1 ? idx : null);
      const backEmpty = (['RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).find(
        (z) => !me.rearguards[z as keyof typeof me.rearguards]
      );
      if (backEmpty) setSelectedRcZone(backEmpty);
    } else if (pG2RodeActive) {
      const deckIdx = me.deck.findIndex((c) => c.cardType === 'SET_ORDER' && isRuinedPinnacleName(c));
      const handIdx = me.hand.findIndex((c) => c.cardType === 'SET_ORDER' && isRuinedPinnacleName(c));
      if (handIdx !== -1) {
        setSelectedSource('HAND');
        setSelectedIdx(handIdx);
      } else {
        setSelectedSource('DECK');
        setSelectedIdx(deckIdx !== -1 ? deckIdx : null);
      }
    } else if (pG3PlaceActive) {
      const dropIdx = me.drop.findIndex((c) => c.grade === 1 && isEpiothOrLudrothName(c));
      setSelectedIdx(dropIdx !== -1 ? dropIdx : null);
    } else if (pWrathActActive) {
      const deckIdx = me.deck.findIndex((c) => isEpiothOrLudrothName(c));
      const dropIdx = me.drop.findIndex((c) => isEpiothOrLudrothName(c));
      if (dropIdx !== -1) {
        setSelectedSource('DROP');
        setSelectedIdx(dropIdx);
      } else {
        setSelectedSource('DECK');
        setSelectedIdx(deckIdx !== -1 ? deckIdx : null);
      }
    } else if (pVgAttack) {
      const occupied = ALL_RC_ZONES.map((r) => r.zone).filter((z) => !!me.rearguards[z as keyof typeof me.rearguards]);
      setSelectedRcZones(onPickRcOnField ? [] : occupied);
    } else if (pSoulSkills) {
      let availSoul = me.soul.length;
      let usedKing = false;
      const canKingCb = canPayCbWithDiscount(me, 1, 'OTHER');
      const defaults = pSoulSkills.items.map((it) => {
        if (it.skillType === 'EPIOTH') {
          if (availSoul >= 2) {
            availSoul -= 2;
            return true;
          }
          return false;
        }
        if (it.skillType === 'KING_LUDROTH') {
          if (!usedKing && canKingCb) {
            usedKing = true;
            return true;
          }
          return false;
        }
        return false;
      });
      setSoulSkillDecisions(defaults);
    } else if (pVelocidromeCallActive) {
      const sIdx = me.soul.findIndex((c) => isVelocidrome(c));
      setSelectedIdx(sIdx !== -1 ? sIdx : null);
      const frontEmpty = (['RC_FRONT_RIGHT', 'RC_FRONT_LEFT', 'RC_BACK_LEFT', 'RC_BACK_RIGHT', 'RC_BACK_CENTER'] as UnitZone[]).find(
        (z) => !me.rearguards[z as keyof typeof me.rearguards]
      );
      if (frontEmpty) setSelectedRcZone(frontEmpty);
    } else if (pKingLudrothZone) {
      const dIdx = me.drop.findIndex((c) => isLudrothG1(c));
      setSelectedIdx(dIdx !== -1 ? dIdx : null);
    } else if (pWrathRestandActive) {
      const sorted = me.soul
        .map((c, idx) => ({ c, idx }))
        .sort((a, b) => (isVelocidrome(b.c) ? 1 : 0) - (isVelocidrome(a.c) ? 1 : 0))
        .slice(0, 5)
        .map((x) => x.idx);
      setSelectedSoulIndices(sorted);
    } else if (pVelocidromeEnd) {
      let maxAffordable = 0;
      while (maxAffordable < pVelocidromeEnd.count && canPayCbWithDiscount(me, maxAffordable + 1, 'OTHER')) {
        maxAffordable++;
      }
      setVeloEndCount(maxAffordable > 0 ? maxAffordable : 0);
    } else if (pPinnacleAct) {
      const idx = me.drop.findIndex((c) => {
        const isUnit = !c.cardType.includes('ORDER') && c.cardType !== 'CREST' && c.cardType !== 'G_UNIT';
        return pPinnacleAct.variant === 'G3' ? isUnit && c.grade <= 1 : isUnit && c.grade >= 2;
      });
      setSelectedIdx(idx !== -1 ? idx : null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    pG1SearchActive,
    pG2RodeActive,
    pG3PlaceActive,
    pWrathActActive,
    pVgAttackKey,
    pSoulSkillsLen,
    pVelocidromeCallActive,
    pKingLudrothZone,
    pWrathRestandActive,
    pVelocidromeEndCount,
    pPinnacleVariant,
    myPlayerId,
  ]);

  const openSequentialVgAtkPick = (alreadyPicked: UnitZone[], occupiedZones: UnitZone[]) => {
    if (!onPickRcOnField || alreadyPicked.length >= occupiedZones.length || !pVgAttack) return;
    onPickRcOnField({
      title: `วัลสแตรกซ์ — เลือก RG บนสนามเข้าโซล (${alreadyPicked.length}/${occupiedZones.length}, ขั้นต่ำ ${pVgAttack.minRgs})`,
      subtitle: 'แตะเลือกช่อง RG บนสนามทีละใบ (กดยกเลิกเมื่อเลือกครบจำนวนที่ต้องการแล้ว)',
      selectedCard: me?.vanguard?.card || null,
      requireOccupied: true,
      allowedZones: occupiedZones,
      excludedZones: alreadyPicked,
      highlightVariant: 'BUFF',
      onSelectZone: (zone) => {
        const next = alreadyPicked.includes(zone) ? alreadyPicked : [...alreadyPicked, zone];
        setSelectedRcZones(next);
        if (next.length < occupiedZones.length) {
          openSequentialVgAtkPick(next, occupiedZones);
        }
      },
      onCancel: () => {},
    });
  };

  useEffect(() => {
    if (!me || !activePromptKey || !onPickRcOnField) return;
    if (activePromptHasCost && modalStep !== 'SKILL') return;
    const key = `${activePromptKey}:${modalStep}`;
    if (autoOpenedKeyRef.current === key) return;

    if (pVgAttack) {
      const occupied = ALL_RC_ZONES.map((r) => r.zone).filter((z) => !!me.rearguards[z as keyof typeof me.rearguards]);
      if (occupied.length < pVgAttack.minRgs || selectedRcZones.length > 0) return;
      autoOpenedKeyRef.current = key;
      openSequentialVgAtkPick([], occupied);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePromptKey, modalStep, activePromptHasCost, Boolean(onPickRcOnField), selectedRcZones.length]);

  if (!me) return null;

  const renderRcSelector = (title: string = 'เลือกช่อง RC ปลายทาง:') => {
    if (onPickRcOnField) return null;
    return (
      <div className="space-y-1.5 border-t border-white/10 pt-2">
        <span className="text-xs font-bold text-emerald-300 block">{title}</span>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ALL_RC_ZONES.map((opt) => {
            const occ = me.rearguards[opt.zone as keyof typeof me.rearguards];
            const active = selectedRcZone === opt.zone;
            return (
              <button
                key={opt.zone}
                type="button"
                onClick={() => setSelectedRcZone(opt.zone)}
                className={`p-2 rounded-xl border text-left text-xs cursor-pointer flex items-center gap-2 ${
                  active
                    ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200 ring-2 ring-emerald-400'
                    : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600'
                }`}
              >
                {occ && (
                  <div className="shrink-0">
                    <CardView card={occ.card} unit={occ} size="xs" selectionCardView />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{opt.label}</div>
                  <div className="text-[9px] text-slate-300 truncate">
                    {occ ? `ทับ ${occ.card.name}` : 'ช่องว่าง'}
                  </div>
                  {occ && (
                    <div className="text-[8px] text-slate-400">
                      G{occ.card.grade}{(occ.card.shield || 0) > 0 ? ` · S+${(occ.card.shield || 0).toLocaleString()}` : ''}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  // 1. G1 Valstrax On-Place Search G1 Epioth / Ludroth
  if (pG1Search) {
    const candidates = me.deck
      .map((card, idx) => ({ card, idx }))
      .filter(({ card }) => card.grade === 1 && isEpiothOrLudrothName(card));

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-rose-950/45 to-slate-950 border-2 border-red-500 rounded-3xl p-5 max-w-2xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-rose-300 flex items-center gap-2">
              <Flame className="w-5 h-5" /> มังกรผู้พิชิตท้องนภา วัลสแตรกซ์ [AUTO][VC]
            </h3>
            <p className="text-[11px] text-slate-300 mt-1">
              ค้นหายูนิตเกรด 1 ที่มี &quot;เอพิออธ&quot; หรือ &quot;ลูดรอธ&quot; ไม่เกิน 1 ใบจากกอง คอลลง RC (ป้องกันคู่แข่งเลือกจนจบเทิร์นถัดไปของคู่แข่ง)
            </p>
          </div>
          {candidates.length === 0 ? (
            <div className="py-4 text-center text-xs text-slate-400 border border-slate-800 rounded-xl">
              ไม่มีการ์ดเกรด 1 ที่มี &quot;เอพิออธ&quot; หรือ &quot;ลูดรอธ&quot; ในกองการ์ด
            </div>
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
              {candidates.map(({ card, idx }) => (
                <div
                  key={`vg1-deck-${card.id}-${idx}`}
                  onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                  className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                    selectedIdx === idx
                      ? 'border-rose-400 bg-rose-500/25 ring-2 ring-rose-400 scale-105'
                      : 'border-slate-800 bg-slate-900 hover:border-rose-400'
                  }`}
                >
                  <CardView card={card} size="sm" selectionCardView />
                  <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                </div>
              ))}
            </div>
          )}
          {selectedIdx !== null && renderRcSelector()}
          <div className="flex gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => onAction({ type: 'VALSTRAX_G1_SEARCH_CONFIRM' })}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
            >
              ไม่คอล & สับกอง
            </button>
            <button
              type="button"
              disabled={selectedIdx === null}
              onClick={() => {
                if (selectedIdx === null) return;
                if (onPickRcOnField) {
                  const idx = selectedIdx;
                  const card = me.deck[idx];
                  onPickRcOnField({
                    title: `เลือกช่อง RC บนสนามเพื่อคอล ${card?.name || 'การ์ด'} (กันเลือก)`,
                    subtitle: 'มังกรผู้พิชิตท้องนภา วัลสแตรกซ์ [AUTO][VC]',
                    selectedCard: card,
                    highlightVariant: 'CALL',
                    onSelectZone: (zone) =>
                      onAction({
                        type: 'VALSTRAX_G1_SEARCH_CONFIRM',
                        deckIndex: idx,
                        targetRcZone: zone,
                      }),
                    onCancel: () => {},
                  });
                  return;
                }
                onAction({
                  type: 'VALSTRAX_G1_SEARCH_CONFIRM',
                  deckIndex: selectedIdx ?? undefined,
                  targetRcZone: selectedRcZone,
                });
              }}
              className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                selectedIdx !== null
                  ? 'bg-gradient-to-r from-red-600 to-rose-500 text-white cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Check className="w-4 h-4 stroke-[3]" />{' '}
              {!onPickRcOnField ? 'คอลลง RC (กันเลือก)' : 'เลือกช่อง RC บนสนาม'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. G2 Valstrax Rode Upon -> SB(1) Ruined Pinnacle from Deck or Hand
  if (pG2Rode) {
    const deckCands = me.deck
      .map((card, idx) => ({ card, idx }))
      .filter(({ card }) => card.cardType === 'SET_ORDER' && isRuinedPinnacleName(card));
    const handCands = me.hand
      .map((card, idx) => ({ card, idx }))
      .filter(({ card }) => card.cardType === 'SET_ORDER' && isRuinedPinnacleName(card));
    const activeList = selectedSource === 'HAND' ? handCands : deckCands;
    const g2Steps: CostStep[] = [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }];

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-rose-950/45 to-slate-950 border-2 border-rose-500 rounded-3xl p-5 max-w-2xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-rose-300 flex items-center gap-2">
              <Mountain className="w-5 h-5" /> มังกรบรรพกาลผู้ย้อมท้องนภาให้แดงฉาน วัลสแตรกซ์ [AUTO]
            </h3>
            <p className="text-[11px] text-slate-300 mt-1">
              เมื่อถูกไรด์ทับ: COST[SB(1)] นำเซ็ตออเดอร์ &quot;รูนด์ เพนนาเคิล&quot; จากกองการ์ด (สับกอง) หรือจากบนมือ (จั่ว 1 ใบ) เข้า Order Zone!
            </p>
          </div>
          <TwoStepProgressBar step={modalStep} hasCost={true} />
          {modalStep === 'COST' ? (
            <TwoStepCostView
              player={me}
              steps={g2Steps}
              value={inlineCost}
              onChange={setInlineCost}
              onProceedToSkill={goToSkill}
              onCancel={() => onAction({ type: 'VALSTRAX_G2_RODE_CONFIRM' })}
              cancelLabel="ไม่ใช้สกิล"
              accentClass="from-amber-500 to-rose-500 text-slate-950"
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSource('DECK');
                    setSelectedIdx(deckCands[0]?.idx ?? null);
                  }}
                  className={`py-2 rounded-xl text-xs font-black border cursor-pointer ${
                    selectedSource === 'DECK'
                      ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  จากกองการ์ด ({deckCands.length}) · สับกอง
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSource('HAND');
                    setSelectedIdx(handCands[0]?.idx ?? null);
                  }}
                  className={`py-2 rounded-xl text-xs font-black border cursor-pointer ${
                    selectedSource === 'HAND'
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  จากบนมือ ({handCands.length}) · จั่ว 1 ใบ
                </button>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                {activeList.length === 0 ? (
                  <div className="text-xs text-slate-500 py-4 px-2">ไม่มี &quot;รูนด์ เพนนาเคิล&quot; ในโซนนี้</div>
                ) : (
                  activeList.map(({ card, idx }) => (
                    <div
                      key={`vg2-pinnacle-${selectedSource}-${card.id}-${idx}`}
                      onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                      className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                        selectedIdx === idx
                          ? 'border-amber-400 bg-amber-500/25 ring-2 ring-amber-400 scale-105'
                          : 'border-slate-800 bg-slate-900 hover:border-amber-400'
                      }`}
                    >
                      <CardView card={card} size="sm" selectionCardView />
                      <span className="text-[9px] text-slate-200 mt-1 max-w-[96px] truncate">{card.name}</span>
                    </div>
                  ))
                )}
              </div>
              <div className="flex gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={backToCost}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ◀ แก้ไขคอสท์
                </button>
                <button
                  type="button"
                  onClick={() => onAction({ type: 'VALSTRAX_G2_RODE_CONFIRM' })}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  disabled={selectedIdx === null}
                  onClick={() =>
                    onAction({
                      type: 'VALSTRAX_G2_RODE_CONFIRM',
                      source: selectedSource === 'HAND' ? 'HAND' : 'DECK',
                      index: selectedIdx ?? undefined,
                      paidCost: inlineCost,
                    })
                  }
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                    selectedIdx !== null
                      ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[3]" /> นำเข้า Order Zone
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // 3. Base G3 Valstrax On-Place VC -> SB(1) Call G1 Epioth / Ludroth from Drop
  if (pG3Place) {
    const candidates = me.drop
      .map((card, idx) => ({ card, idx }))
      .filter(({ card }) => card.grade === 1 && isEpiothOrLudrothName(card));
    const g3PlaceSteps: CostStep[] = [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }];

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-red-950/45 to-slate-950 border-2 border-red-500 rounded-3xl p-5 max-w-2xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-red-300 flex items-center gap-2">
              <Flame className="w-5 h-5" /> มังกรอุกกาบาตเพลิงสีชาด ผู้แหวกม่านฟ้า วัลสแตรกซ์ [AUTO][VC]
            </h3>
            <p className="text-[11px] text-slate-300 mt-1">
              เมื่อลงสนามบน VC: COST[SB(1)] เลือกยูนิตเกรด 1 ที่มี &quot;เอพิออธ&quot; หรือ &quot;ลูดรอธ&quot; จากดรอปโซนไม่เกิน 1 ใบ คอลลง RC!
            </p>
          </div>
          <TwoStepProgressBar step={modalStep} hasCost={true} />
          {modalStep === 'COST' ? (
            <TwoStepCostView
              player={me}
              steps={g3PlaceSteps}
              value={inlineCost}
              onChange={setInlineCost}
              onProceedToSkill={goToSkill}
              onCancel={() => onAction({ type: 'VALSTRAX_G3_PLACE_CONFIRM' })}
              cancelLabel="ไม่ใช้สกิล"
              accentClass="from-red-600 to-amber-500 text-white"
            />
          ) : (
            <>
              {candidates.length === 0 ? (
                <div className="py-4 text-center text-xs text-slate-400 border border-slate-800 rounded-xl">
                  ไม่มีการ์ดเกรด 1 ที่มี &quot;เอพิออธ&quot; หรือ &quot;ลูดรอธ&quot; ใน Drop Zone
                </div>
              ) : (
                <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                  {candidates.map(({ card, idx }) => (
                    <div
                      key={`vg3-place-drop-${card.id}-${idx}`}
                      onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                      className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                        selectedIdx === idx
                          ? 'border-red-400 bg-red-500/25 ring-2 ring-red-400 scale-105'
                          : 'border-slate-800 bg-slate-900 hover:border-red-400'
                      }`}
                    >
                      <CardView card={card} size="sm" selectionCardView />
                      <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                    </div>
                  ))}
                </div>
              )}
              {selectedIdx !== null && renderRcSelector()}
              <div className="flex gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={backToCost}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ◀ แก้ไขคอสท์
                </button>
                <button
                  type="button"
                  onClick={() => onAction({ type: 'VALSTRAX_G3_PLACE_CONFIRM' })}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  disabled={selectedIdx === null}
                  onClick={() => {
                    if (selectedIdx === null) return;
                    const costSnap = { ...inlineCost };
                    if (onPickRcOnField) {
                      const idx = selectedIdx;
                      const card = me.drop[idx];
                      onPickRcOnField({
                        title: `เลือกช่อง RC บนสนามเพื่อคอล ${card?.name || 'การ์ด'}`,
                        subtitle: 'มังกรอุกกาบาตเพลิงสีชาด วัลสแตรกซ์ [AUTO][VC]',
                        selectedCard: card,
                        highlightVariant: 'CALL',
                        onSelectZone: (zone) =>
                          onAction({
                            type: 'VALSTRAX_G3_PLACE_CONFIRM',
                            dropIndex: idx,
                            targetRcZone: zone,
                            paidCost: costSnap,
                          }),
                        onCancel: () => {},
                      });
                      return;
                    }
                    onAction({
                      type: 'VALSTRAX_G3_PLACE_CONFIRM',
                      dropIndex: selectedIdx ?? undefined,
                      targetRcZone: selectedRcZone,
                      paidCost: costSnap,
                    });
                  }}
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                    selectedIdx !== null
                      ? 'bg-gradient-to-r from-red-600 to-amber-500 text-white cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[3]" />{' '}
                  {!onPickRcOnField ? 'คอลลง RC' : 'เลือกช่อง RC บนสนาม'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // 4. Base G3 Valstrax Divine Skill uses non-blocking floating selector in PlaymatField

  // 5. Wrath Valstrax ACT [VC] 1/Turn: CB(1) + SB(1) -> Call Epioth/Ludroth from Deck or Drop
  if (pWrathAct) {
    const deckCands = me.deck.map((card, idx) => ({ card, idx })).filter(({ card }) => isEpiothOrLudrothName(card));
    const dropCands = me.drop.map((card, idx) => ({ card, idx })).filter(({ card }) => isEpiothOrLudrothName(card));
    const activeList = selectedSource === 'DECK' ? deckCands : dropCands;
    const vgDiscount = getCbDiscountForSource(me, 'VANGUARD');
    const effCb = Math.max(0, 1 - vgDiscount);
    const wrathActSteps: CostStep[] = [
      ...(effCb > 0 ? [{ kind: 'CB' as const, count: effCb, label: `Counter Blast (${effCb})` }] : []),
      { kind: 'SB' as const, count: 1, label: 'Soul Blast (1)' },
    ];

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-red-950/50 to-slate-950 border-2 border-red-500 rounded-3xl p-5 max-w-2xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-rose-300 flex items-center gap-2">
              <Flame className="w-5 h-5" /> มังกรเพลิงพิโรธ วัลสแตรกซ์ [ACT][VC] 1/Turn
            </h3>
            <p className="text-[11px] text-slate-300 mt-1">
              COST[CB({effCb}) {vgDiscount > 0 ? '— ลดค่า CB(1) อัตโนมัติจาก รูนด์ เพนนาเคิล ✓' : ''}, SB(1)]: ค้นหายูนิตที่มี &quot;เอพิออธ&quot; หรือ &quot;ลูดรอธ&quot; ไม่เกิน 1 ใบจาก Deck หรือ Drop คอลลง RC!
            </p>
            {vgDiscount > 0 && (
              <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-[10px] font-black text-emerald-300">
                ⚡ AUTO จาก รูนด์ เพนนาเคิล (5 Damage): ค่าคอสต์ CB ของ VG ลดลง {vgDiscount} อัตโนมัติ!
              </div>
            )}
          </div>
          <TwoStepProgressBar step={modalStep} hasCost={true} />
          {modalStep === 'COST' ? (
            <TwoStepCostView
              player={me}
              steps={wrathActSteps}
              value={inlineCost}
              onChange={setInlineCost}
              onProceedToSkill={goToSkill}
              onCancel={() => onAction({ type: 'VALSTRAX_WRATH_ACT_CONFIRM' })}
              accentClass="from-red-600 to-rose-500 text-white"
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSource('DROP');
                    setSelectedIdx(dropCands[0]?.idx ?? null);
                  }}
                  className={`py-2 rounded-xl text-xs font-black border cursor-pointer ${
                    selectedSource === 'DROP'
                      ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  DROP ({dropCands.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSource('DECK');
                    setSelectedIdx(deckCands[0]?.idx ?? null);
                  }}
                  className={`py-2 rounded-xl text-xs font-black border cursor-pointer ${
                    selectedSource === 'DECK'
                      ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  DECK ({deckCands.length}) · สับกอง
                </button>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                {activeList.length === 0 ? (
                  <div className="text-xs text-slate-500 py-4 px-2">ไม่มีการ์ด &quot;เอพิออธ&quot; หรือ &quot;ลูดรอธ&quot; ในโซนนี้</div>
                ) : (
                  activeList.map(({ card, idx }) => (
                    <div
                      key={`wrath-act-${selectedSource}-${card.id}-${idx}`}
                      onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                      className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                        selectedIdx === idx
                          ? 'border-rose-400 bg-rose-500/25 ring-2 ring-rose-400 scale-105'
                          : 'border-slate-800 bg-slate-900 hover:border-rose-400'
                      }`}
                    >
                      <CardView card={card} size="sm" selectionCardView />
                      <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                    </div>
                  ))
                )}
              </div>
              {selectedIdx !== null && renderRcSelector()}
              <div className="flex gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={backToCost}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ◀ แก้ไขคอสท์
                </button>
                <button
                  type="button"
                  onClick={() => onAction({ type: 'VALSTRAX_WRATH_ACT_CONFIRM' })}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  disabled={selectedIdx === null}
                  onClick={() => {
                    if (selectedIdx === null) return;
                    const costSnap = { ...inlineCost };
                    const src = selectedSource === 'DECK' ? 'DECK' : 'DROP';
                    if (onPickRcOnField) {
                      const idx = selectedIdx;
                      const card = (src === 'DECK' ? me.deck : me.drop)[idx];
                      onPickRcOnField({
                        title: `เลือกช่อง RC บนสนามเพื่อคอล ${card?.name || 'การ์ด'}`,
                        subtitle: 'มังกรเพลิงพิโรธ วัลสแตรกซ์ [ACT][VC]',
                        selectedCard: card,
                        highlightVariant: 'CALL',
                        onSelectZone: (zone) =>
                          onAction({
                            type: 'VALSTRAX_WRATH_ACT_CONFIRM',
                            source: src,
                            index: idx,
                            targetRcZone: zone,
                            paidCost: costSnap,
                          }),
                        onCancel: () => {},
                      });
                      return;
                    }
                    onAction({
                      type: 'VALSTRAX_WRATH_ACT_CONFIRM',
                      source: src,
                      index: selectedIdx ?? undefined,
                      targetRcZone: selectedRcZone,
                      paidCost: costSnap,
                    });
                  }}
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                    selectedIdx !== null
                      ? 'bg-gradient-to-r from-red-600 to-rose-500 text-white cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[3]" />{' '}
                  {!onPickRcOnField ? 'คอลลง RC' : 'เลือกช่อง RC บนสนาม'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // 6. Valstrax VG Attack Skill (Select 2+ or 3+ Rear-guards to Soul)
  if (pVgAttack) {
    const occupiedRgs = ALL_RC_ZONES
      .map((opt) => ({ ...opt, unit: me.rearguards[opt.zone as keyof typeof me.rearguards] }))
      .filter((x) => !!x.unit);
    const vgDiscount = getCbDiscountForSource(me, 'VANGUARD');
    const effCb = Math.max(0, 1 - vgDiscount);
    const vgAtkSteps: CostStep[] = effCb > 0 ? [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }] : [];
    const count = selectedRcZones.length;
    const isWrath = pVgAttack.variant === 'WRATH_G3';
    const canConfirmVgAtk = count >= pVgAttack.minRgs;

    const toggleZone = (z: UnitZone) => {
      if (selectedRcZones.includes(z)) {
        setSelectedRcZones(selectedRcZones.filter((x) => x !== z));
      } else {
        setSelectedRcZones([...selectedRcZones, z]);
      }
    };

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-red-950/50 to-slate-950 border-2 border-red-500 rounded-3xl p-5 max-w-2xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-rose-300 flex items-center gap-2">
              <Swords className="w-5 h-5" />{' '}
              {isWrath
                ? 'มังกรเพลิงพิโรธ วัลสแตรกซ์ [AUTO][VC] เมื่อโจมตี'
                : 'มังกรอุกกาบาตเพลิงสีชาด วัลสแตรกซ์ [AUTO][VC] เมื่อโจมตี'}
            </h3>
            <p className="text-[11px] text-slate-300 mt-1">
              COST[CB({effCb}){vgDiscount > 0 ? ' — ลดค่า CB(1) อัตโนมัติจาก รูนด์ เพนนาเคิล ✓' : ''}, นำเรียร์การ์ดของคุณ {pVgAttack.minRgs} ใบหรือมากกว่าเข้าสู่โซล]: เลือกเรียร์การ์ดที่ต้องการดูดเข้าโซล ({count} ใบ)
            </p>
            {vgDiscount > 0 && (
              <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-[10px] font-black text-emerald-300">
                ⚡ AUTO จาก รูนด์ เพนนาเคิล (5 Damage): ค่าคอสต์ CB ของ VG ลดลง {vgDiscount} อัตโนมัติ!
              </div>
            )}
          </div>

          <TwoStepProgressBar step={modalStep} hasCost={effCb > 0} />

          {modalStep === 'COST' && effCb > 0 ? (
            <TwoStepCostView
              player={me}
              steps={vgAtkSteps}
              value={inlineCost}
              onChange={setInlineCost}
              onProceedToSkill={goToSkill}
              onCancel={() => onAction({ type: 'VALSTRAX_VG_ATTACK_CONFIRM', rcZones: [] })}
              cancelLabel="ไม่ใช้สกิล"
              accentClass="from-red-600 to-amber-500 text-white"
            />
          ) : (
            <>
              {onPickRcOnField && occupiedRgs.length > 0 && (
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-slate-950/80 border border-rose-500/35">
                  <span className="text-xs font-bold text-amber-200">
                    เลือก RG เข้าโซลบนสนามแล้ว {count}/{occupiedRgs.length} ใบ (ขั้นต่ำ {pVgAttack.minRgs})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const occZones = occupiedRgs.map((o) => o.zone);
                      if (selectedRcZones.length >= occZones.length) {
                        setSelectedRcZones([]);
                        openSequentialVgAtkPick([], occZones);
                      } else {
                        openSequentialVgAtkPick(selectedRcZones, occZones);
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/70 text-[11px] font-black text-cyan-200 flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{selectedRcZones.length >= occupiedRgs.length ? 'เลือกใหม่บนสนาม' : 'จิ้มบนสนาม'}</span>
                  </button>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {occupiedRgs.map((opt) => {
                  const active = selectedRcZones.includes(opt.zone);
                  return (
                    <button
                      key={`atk-rg-${opt.zone}`}
                      type="button"
                      onClick={() => toggleZone(opt.zone)}
                      className={`p-2 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-all ${
                        active
                          ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400'
                          : 'border-slate-800 bg-slate-900 hover:border-slate-600'
                      }`}
                    >
                      <div className="shrink-0">
                        <CardView card={opt.unit!.card} unit={opt.unit!} size="sm" selectionCardView />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-bold text-amber-300">{opt.label}</div>
                        <div className="text-xs font-bold truncate text-white">{opt.unit!.card.name}</div>
                        <div className="text-[10px] text-slate-400">
                          G{opt.unit!.card.grade} · {opt.unit!.isRested ? 'Rest' : 'Stand'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="bg-black/50 border border-white/10 rounded-xl p-3 space-y-1 text-xs">
                <div className={count >= pVgAttack.minRgs ? 'text-emerald-300 font-bold' : 'text-slate-500'}>
                  • {isWrath ? '3 ใบ+: VG Power +15,000 จนจบเทิร์น' : '2 ใบ+: VG Power +10,000 จนจบเทิร์น'}
                </div>
                <div className={count >= 4 ? 'text-emerald-300 font-bold' : 'text-slate-500'}>
                  • {isWrath ? '4 ใบ+: VG Critical +1 จนจบเทิร์น' : '4 ใบ+: รีไทร์เรียร์การ์ดแถวหลังคู่แข่งทั้งหมด'}
                </div>
                <div className={count >= 5 ? 'text-amber-300 font-bold' : 'text-slate-500'}>
                  • {isWrath ? '5 ใบ+: จบการต่อสู้จ่าย SB(5) เพื่อ [Stand] VG และไดรฟ์ -1' : '5 ใบ+: VG ได้รับ ไดรฟ์ +1 จนจบเทิร์น'}
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-white/10">
                {effCb > 0 && (
                  <button
                    type="button"
                    onClick={backToCost}
                    className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                  >
                    ◀ แก้ไขคอสท์
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onAction({ type: 'VALSTRAX_VG_ATTACK_CONFIRM', rcZones: [] })}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ไม่ใช้สกิล
                </button>
                <button
                  type="button"
                  disabled={!canConfirmVgAtk}
                  onClick={() => onAction({ type: 'VALSTRAX_VG_ATTACK_CONFIRM', rcZones: selectedRcZones, paidCost: inlineCost })}
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                    canConfirmVgAtk
                      ? 'bg-gradient-to-r from-red-600 to-amber-500 text-white cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[3]" /> ดูด {count} ใบเข้าโซล & ใช้สกิล
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // 7. Valstrax Soul Skills (Epioth SB2 -> VG+5k & CC1, King Ludroth CB1 -> 2-card guard lock)
  if (pSoulSkills) {
    const canKingCb = canPayCbWithDiscount(me, 1, 'OTHER');
    const usedSoul = pSoulSkills.items.reduce(
      (acc, it, idx) => (soulSkillDecisions[idx] && it.skillType === 'EPIOTH' ? acc + 2 : acc),
      0
    );
    const usedKingCount = pSoulSkills.items.reduce(
      (acc, it, idx) => (soulSkillDecisions[idx] && it.skillType === 'KING_LUDROTH' ? acc + 1 : acc),
      0
    );
    const kingEffCb = usedKingCount > 0 ? Math.max(0, 1 - getCbDiscountForSource(me, 'OTHER')) : 0;
    const soulSkillSteps: CostStep[] = [
      ...(kingEffCb > 0 ? [{ kind: 'CB' as const, count: kingEffCb, label: `Counter Blast (${kingEffCb}) — ลูดรอธ` }] : []),
      ...(usedSoul > 0 ? [{ kind: 'SB' as const, count: usedSoul, label: `Soul Blast (${usedSoul}) — เอพิออธ` }] : []),
    ];
    const activeSkills = pSoulSkills.items.filter((_, idx) => Boolean(soulSkillDecisions[idx]));

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-teal-950/45 to-slate-950 border-2 border-teal-400 rounded-3xl p-5 max-w-xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-teal-300 flex items-center gap-2">
              <Zap className="w-5 h-5" /> ความสามารถเมื่อถูกนำเข้าโซลจาก RC
            </h3>
            <p className="text-[11px] text-slate-300 mt-1">
              {modalStep === 'COST'
                ? `เลือกสกิลที่ต้องการเปิดใช้งานและจ่ายคอสท์ (โซลคงเหลือ: ${me.soul.length - usedSoul}/${me.soul.length} ใบ)`
                : 'ยืนยันการใช้สกิลจากโซลทั้งหมดที่จ่ายคอสท์เรียบร้อยแล้ว'}
            </p>
          </div>

          <TwoStepProgressBar step={modalStep} hasCost={true} />

          {modalStep === 'COST' ? (
            <>
              <div className="space-y-2">
                {pSoulSkills.items.map((item, idx) => {
                  const active = Boolean(soulSkillDecisions[idx]);
                  const canEnable =
                    item.skillType === 'EPIOTH'
                      ? active || me.soul.length - usedSoul >= 2
                      : active || (canKingCb && usedKingCount === 0);
                  const soulCard =
                    CARD_DATABASE[item.cardId] || me.soul.find((c) => c.id === item.cardId || c.name === item.cardName);

                  return (
                    <button
                      key={`soul-sk-${item.cardId}-${idx}`}
                      type="button"
                      disabled={!canEnable}
                      onClick={() => {
                        const next = [...soulSkillDecisions];
                        next[idx] = !active;
                        setSoulSkillDecisions(next);
                        setInlineCost({});
                      }}
                      className={`w-full p-3 rounded-xl border text-left transition-all flex items-center gap-3 ${
                        !canEnable
                          ? 'opacity-45 bg-slate-950 border-slate-800 cursor-not-allowed'
                          : active
                            ? 'border-teal-400 bg-teal-500/20 ring-2 ring-teal-400 cursor-pointer'
                            : 'border-slate-800 bg-slate-900 hover:border-slate-600 cursor-pointer'
                      }`}
                    >
                      {soulCard && (
                        <div className="shrink-0">
                          <CardView card={soulCard} size="xs" selectionCardView />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-black text-teal-200 truncate">{item.cardName}</span>
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded shrink-0 ${active ? 'bg-teal-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                            {active ? 'เปิดใช้งาน' : 'ไม่ใช้งาน'}
                          </span>
                        </div>
                        {soulCard && (
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            G{soulCard.grade}{(soulCard.shield || 0) > 0 ? ` · S+${(soulCard.shield || 0).toLocaleString()}` : ''}
                          </div>
                        )}
                        <p className="text-[11px] text-slate-300 mt-1">
                          {item.skillType === 'EPIOTH'
                            ? `COST[SB(2)] ➔ แวนการ์ด Power +5,000 จนจบเทิร์น และ CC(1) (CC ได้ 1 ครั้ง/เทิร์น${me.epiothCcUsedThisTurn ? ' — ใช้ CC แล้ว' : ''})`
                            : 'COST[CB(1)] ➔ จนจบเทิร์น คู่แข่งต้องคอลการ์ดจากบนมือลง GC พร้อมกัน 2 ใบขึ้นไปเท่านั้น!'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <TwoStepCostView
                player={me}
                steps={soulSkillSteps}
                value={inlineCost}
                onChange={setInlineCost}
                onProceedToSkill={goToSkill}
                onCancel={() =>
                  onAction({
                    type: 'VALSTRAX_SOUL_SKILL_CONFIRM',
                    choices: pSoulSkills.items.map((it) => ({
                      skillType: it.skillType,
                      cardId: it.cardId,
                      activate: false,
                    })),
                  })
                }
                cancelLabel="ไม่ใช้ทั้งหมด"
                accentClass="from-teal-500 to-emerald-500 text-slate-950"
              />
            </>
          ) : (
            <>
              <div className="space-y-2 rounded-2xl border border-teal-500/30 bg-slate-950/75 p-3">
                {activeSkills.length === 0 ? (
                  <div className="text-xs text-slate-400 text-center py-2">ไม่ได้เปิดใช้งานสกิลใด ๆ</div>
                ) : (
                  activeSkills.map((item, idx) => (
                    <div key={`soul-confirm-${item.cardId}-${idx}`} className="flex items-start gap-2 text-xs text-teal-100">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold">{item.cardName}</div>
                        <div className="text-[11px] text-slate-300">
                          {item.skillType === 'EPIOTH'
                            ? 'แวนการ์ด Power +5,000 จนจบเทิร์น & Counter Charge (1)'
                            : 'ล็อคการ์ดบนมือคู่แข่ง: ต้องลงป้องกันพร้อมกัน 2 ใบขึ้นไปเท่านั้น!'}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="flex gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={backToCost}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ◀ แก้ไขคอสท์
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAction({
                      type: 'VALSTRAX_SOUL_SKILL_CONFIRM',
                      choices: pSoulSkills.items.map((it, idx) => ({
                        skillType: it.skillType,
                        cardId: it.cardId,
                        activate: Boolean(soulSkillDecisions[idx]),
                      })),
                      paidCost: inlineCost,
                    })
                  }
                  className="flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[3]" /> ยืนยันใช้สกิลทั้งหมด
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // 8. Velocidrome [Soul] Call when Valstrax VG attacks
  if (pVelocidromeCall) {
    const candidates = me.soul.map((card, idx) => ({ card, idx })).filter(({ card }) => isVelocidrome(card));

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-sky-950/45 to-slate-950 border-2 border-sky-400 rounded-3xl p-5 max-w-xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-sky-300 flex items-center gap-2">
              <Zap className="w-5 h-5" /> ราชันนักล่าแห่งพงไพร เวโลซิโดรม [AUTO][โซล]
            </h3>
            <p className="text-[11px] text-slate-300 mt-1">
              เมื่อแวนการ์ด &quot;วัลสแตรกซ์&quot; โจมตี (ไม่มีเวโลซิโดรมบน RC): คอลตนเองจากโซลลง RC ได้รับ [Power]+5,000 จนจบเทิร์น!
            </p>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
            {candidates.map(({ card, idx }) => (
              <div
                key={`velo-soul-${card.id}-${idx}`}
                onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                  selectedIdx === idx
                    ? 'border-sky-400 bg-sky-500/25 ring-2 ring-sky-400 scale-105'
                    : 'border-slate-800 bg-slate-900 hover:border-sky-400'
                }`}
              >
                <CardView card={card} size="sm" selectionCardView />
                <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
              </div>
            ))}
          </div>
          {selectedIdx !== null && renderRcSelector()}
          <div className="flex gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => onAction({ type: 'VELOCIDROME_SOUL_CALL_CONFIRM' })}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
            >
              ไม่คอล
            </button>
            <button
              type="button"
              disabled={selectedIdx === null}
              onClick={() => {
                if (selectedIdx === null) return;
                if (onPickRcOnField) {
                  const idx = selectedIdx;
                  const card = me.soul[idx];
                  onPickRcOnField({
                    title: `เลือกช่อง RC บนสนามเพื่อคอล ${card?.name || 'เวโลซิโดรม'} (+5,000 Power)`,
                    subtitle: 'ราชันนักล่าแห่งพงไพร เวโลซิโดรม [AUTO][โซล]',
                    selectedCard: card,
                    highlightVariant: 'CALL',
                    onSelectZone: (zone) =>
                      onAction({
                        type: 'VELOCIDROME_SOUL_CALL_CONFIRM',
                        soulIndex: idx,
                        targetRcZone: zone,
                      }),
                    onCancel: () => {},
                  });
                  return;
                }
                onAction({
                  type: 'VELOCIDROME_SOUL_CALL_CONFIRM',
                  soulIndex: selectedIdx ?? undefined,
                  targetRcZone: selectedRcZone,
                });
              }}
              className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                selectedIdx !== null
                  ? 'bg-gradient-to-r from-sky-500 to-cyan-400 text-slate-950 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Check className="w-4 h-4 stroke-[3]" />{' '}
              {!onPickRcOnField ? 'คอลลง RC (+5,000 Power)' : 'เลือกช่อง RC บนสนาม'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 9. King Ludroth [RC] 1/Turn Attack Skill: SB(1) -> Call Ludroth G1 from Drop
  if (pKingLudrothAtk) {
    const candidates = me.drop.map((card, idx) => ({ card, idx })).filter(({ card }) => isLudrothG1(card));
    const kingSteps: CostStep[] = [{ kind: 'SB', count: 1, label: 'Soul Blast (1)' }];

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-lime-950/40 to-slate-950 border-2 border-lime-400 rounded-3xl p-5 max-w-xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-lime-300 flex items-center gap-2">
              <Swords className="w-5 h-5" /> ราชันอสูรวารีเกล็ดทอง ลูดรอธ [AUTO][RC] 1/Turn
            </h3>
            <p className="text-[11px] text-slate-300 mt-1">
              เมื่อโจมตีแวนการ์ด (VG คุณเป็น G3+ &quot;วัลสแตรกซ์&quot;): COST[SB(1)] คอล &quot;อสูรธาราวารี ลูดรอธ&quot; จากดรอปโซน 1 ใบลง RC!
            </p>
          </div>
          <TwoStepProgressBar step={modalStep} hasCost={true} />
          {modalStep === 'COST' ? (
            <TwoStepCostView
              player={me}
              steps={kingSteps}
              value={inlineCost}
              onChange={setInlineCost}
              onProceedToSkill={goToSkill}
              onCancel={() => onAction({ type: 'KING_LUDROTH_ATTACK_CONFIRM' })}
              cancelLabel="ไม่ใช้สกิล"
              accentClass="from-lime-500 to-emerald-500 text-slate-950"
            />
          ) : (
            <>
              <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                {candidates.map(({ card, idx }) => (
                  <div
                    key={`king-lud-drop-${card.id}-${idx}`}
                    onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                    className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                      selectedIdx === idx
                        ? 'border-lime-400 bg-lime-500/25 ring-2 ring-lime-400 scale-105'
                        : 'border-slate-800 bg-slate-900 hover:border-lime-400'
                    }`}
                  >
                    <CardView card={card} size="sm" selectionCardView />
                    <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                  </div>
                ))}
              </div>
              {selectedIdx !== null && renderRcSelector()}
              <div className="flex gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={backToCost}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ◀ แก้ไขคอสท์
                </button>
                <button
                  type="button"
                  onClick={() => onAction({ type: 'KING_LUDROTH_ATTACK_CONFIRM' })}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  disabled={selectedIdx === null}
                  onClick={() => {
                    if (selectedIdx === null) return;
                    const costSnap = { ...inlineCost };
                    if (onPickRcOnField) {
                      const idx = selectedIdx;
                      const card = me.drop[idx];
                      onPickRcOnField({
                        title: `เลือกช่อง RC บนสนามเพื่อคอล ${card?.name || 'ลูดรอธ'}`,
                        subtitle: 'ราชันอสูรวารีเกล็ดทอง ลูดรอธ [AUTO][RC]',
                        selectedCard: card,
                        highlightVariant: 'CALL',
                        onSelectZone: (zone) =>
                          onAction({
                            type: 'KING_LUDROTH_ATTACK_CONFIRM',
                            dropIndex: idx,
                            targetRcZone: zone,
                            paidCost: costSnap,
                          }),
                        onCancel: () => {},
                      });
                      return;
                    }
                    onAction({
                      type: 'KING_LUDROTH_ATTACK_CONFIRM',
                      dropIndex: selectedIdx ?? undefined,
                      targetRcZone: selectedRcZone,
                      paidCost: costSnap,
                    });
                  }}
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                    selectedIdx !== null
                      ? 'bg-gradient-to-r from-lime-500 to-emerald-500 text-slate-950 cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[3]" />{' '}
                  {!onPickRcOnField ? 'คอล ลูดรอธ' : 'เลือกช่อง RC บนสนาม'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // 10. Wrath Valstrax End-of-Battle Restand: SB(5) -> Stand & Drive -1
  if (pWrathRestand) {
    const toggleSoulIdx = (idx: number) => {
      if (selectedSoulIndices.includes(idx)) {
        setSelectedSoulIndices(selectedSoulIndices.filter((i) => i !== idx));
      } else if (selectedSoulIndices.length < 5) {
        setSelectedSoulIndices([...selectedSoulIndices, idx]);
      }
    };
    const includesVelo = selectedSoulIndices.some((i) => me.soul[i] && isVelocidrome(me.soul[i]));

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-red-950/55 to-slate-950 border-2 border-amber-500 rounded-3xl p-5 max-w-2xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-amber-300 flex items-center gap-2">
              <Flame className="w-5 h-5" /> มังกรเพลิงพิโรธ วัลสแตรกซ์ — จบการต่อสู้ [Stand]
            </h3>
            <p className="text-[11px] text-slate-300 mt-1">
              {modalStep === 'COST'
                ? `ขั้นตอน 1/2: เลือกการ์ดในโซล 5 ใบเพื่อจ่าย COST[SB(5)] (${selectedSoulIndices.length}/5)`
                : 'ขั้นตอน 2/2: ยืนยันผลสกิล [Stand] แวนการ์ด และไดรฟ์ -1 จนจบเทิร์น'}
            </p>
          </div>
          <TwoStepProgressBar step={modalStep} hasCost={true} />
          {modalStep === 'COST' ? (
            <>
              <div className="rounded-2xl border border-amber-500/35 bg-slate-950/80 p-3 space-y-2">
                <div className="flex items-center gap-2 text-xs font-black text-amber-300">
                  <Coins className="w-4 h-4" />
                  <span>จ่าย Soul Blast (5) — เลือกแล้ว {selectedSoulIndices.length}/5 ใบ</span>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                  {me.soul.map((card, idx) => {
                    const chosen = selectedSoulIndices.includes(idx);
                    return (
                      <div
                        key={`wrath-sb-${card.id}-${idx}`}
                        onClick={() => toggleSoulIdx(idx)}
                        className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                          chosen
                            ? 'border-amber-400 bg-amber-500/25 ring-2 ring-amber-400 scale-105'
                            : 'border-slate-800 bg-slate-900 hover:border-amber-400'
                        }`}
                      >
                        <CardView card={card} size="sm" selectionCardView />
                        <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                        {isVelocidrome(card) && (
                          <span className="text-[8px] font-black text-sky-300">เวโลซิโดรม</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="flex gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => onAction({ type: 'VALSTRAX_WRATH_RESTAND_CONFIRM', soulIndices: [], confirm: false })}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ไม่ใช้สกิล
                </button>
                <button
                  type="button"
                  disabled={selectedSoulIndices.length !== 5}
                  onClick={goToSkill}
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                    selectedSoulIndices.length === 5
                      ? 'bg-gradient-to-r from-amber-500 to-red-600 text-white cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <span>ยืนยันจ่ายคอสท์</span>
                  <ArrowRight className="w-4 h-4" />
                  <span>เลือกใช้สกิล</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-2xl border border-amber-500/30 bg-slate-950/75 p-3 space-y-2 text-xs text-slate-200">
                <div>• แวนการ์ด &quot;มังกรเพลิงพิโรธ วัลสแตรกซ์&quot; เปลี่ยนเป็นสภาพ [Stand]!</div>
                <div>• ไดรฟ์ -1 จนจบเทิร์น (จ่าย SB(5) แล้ว)</div>
                {includesVelo && (
                  <div className="p-2 rounded-xl bg-sky-500/20 border border-sky-400/50 text-[11px] font-bold text-sky-200">
                    ★ มี &quot;ราชันนักล่าแห่งพงไพร เวโลซิโดรม&quot; อยู่ใน SB(5) ➔ หลัง [Stand] จะสามารถจ่าย CB(1) เพื่อรับ ไดรฟ์ +1 คืนได้!
                  </div>
                )}
              </div>
              <div className="flex gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={backToCost}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ◀ แก้ไขคอสท์
                </button>
                <button
                  type="button"
                  onClick={() => onAction({ type: 'VALSTRAX_WRATH_RESTAND_CONFIRM', soulIndices: [], confirm: false })}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAction({
                      type: 'VALSTRAX_WRATH_RESTAND_CONFIRM',
                      soulIndices: selectedSoulIndices,
                      confirm: true,
                      paidCost: { sbIndices: selectedSoulIndices },
                    })
                  }
                  className="flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 bg-gradient-to-r from-amber-500 to-red-600 text-white cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[3]" /> ยืนยัน [Stand] VG!
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // 11. Velocidrome End-of-Battle: CB(1) per copy -> VG Drive +1 per activation
  if (pVelocidromeEnd) {
    const triggeredCount = Math.max(1, pVelocidromeEnd.count || 1);
    let maxAffordable = 0;
    while (maxAffordable < triggeredCount && canPayCbWithDiscount(me, maxAffordable + 1, 'OTHER')) {
      maxAffordable++;
    }
    const chosenCount = Math.max(0, Math.min(veloEndCount, maxAffordable));
    const effCb = chosenCount > 0 ? Math.max(0, chosenCount - getCbDiscountForSource(me, 'OTHER')) : 0;
    const veloSteps: CostStep[] = effCb > 0 ? [{ kind: 'CB', count: effCb, label: `Counter Blast (${effCb})` }] : [];

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-sky-950/50 to-slate-950 border-2 border-sky-400 rounded-3xl p-5 max-w-md w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-6 h-6 text-sky-400 shrink-0" />
            <div>
              <h3 className="text-base font-black text-sky-300">
                ราชันนักล่าแห่งพงไพร เวโลซิโดรม [AUTO]
                {triggeredCount > 1 ? ` (${triggeredCount} ใบ)` : ''}
              </h3>
              <p className="text-[11px] text-slate-300 mt-1">
                ถูก SBLAST เป็นค่าคอสของ &quot;มังกรเพลิงพิโรธ วัลสแตรกซ์&quot; {triggeredCount} ใบ! จ่าย COST[CB(1)] ต่อใบ เพื่อให้แวนการ์ดของคุณได้รับ ไดรฟ์ +1 ต่อครั้งจนจบเทิร์นหรือไม่?
              </p>
            </div>
          </div>
          <TwoStepProgressBar step={modalStep} hasCost={true} />
          {modalStep === 'COST' ? (
            <>
              {triggeredCount > 1 && (
                <div className="space-y-1.5 border-t border-white/10 pt-2">
                  <span className="text-xs font-bold text-sky-300 block">
                    เลือกจำนวนครั้งที่ต้องการใช้งาน (จ่าย CB ได้สูงสุด {maxAffordable}/{triggeredCount} ครั้ง):
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {Array.from({ length: triggeredCount }, (_, idx) => idx + 1).map((n) => {
                      const canAfford = n <= maxAffordable;
                      const active = chosenCount === n;
                      return (
                        <button
                          key={`velo-end-${n}`}
                          type="button"
                          disabled={!canAfford}
                          onClick={() => {
                            setVeloEndCount(n);
                            setInlineCost({});
                          }}
                          className={`py-2 rounded-xl border text-xs font-black transition-all ${
                            !canAfford
                              ? 'border-slate-800 bg-slate-900/50 text-slate-600 cursor-not-allowed'
                              : active
                                ? 'border-sky-400 bg-sky-500/30 text-sky-200 ring-2 ring-sky-400 cursor-pointer'
                                : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-sky-500/60 cursor-pointer'
                          }`}
                        >
                          {n} ใบ (+{n})
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              {maxAffordable === 0 ? (
                <>
                  <div className="text-xs text-rose-300 bg-rose-950/40 border border-rose-500/30 rounded-xl px-3 py-2">
                    Counter Blast ไม่เพียงพอสำหรับใช้งานสกิล (ต้องการอย่างน้อย CB 1)
                  </div>
                  <button
                    type="button"
                    onClick={() => onAction({ type: 'VELOCIDROME_END_BATTLE_CONFIRM', confirm: false, activateCount: 0 })}
                    className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                  >
                    ไม่ใช้สกิล
                  </button>
                </>
              ) : (
                <TwoStepCostView
                  player={me}
                  steps={veloSteps}
                  value={inlineCost}
                  onChange={setInlineCost}
                  onProceedToSkill={goToSkill}
                  onCancel={() => onAction({ type: 'VELOCIDROME_END_BATTLE_CONFIRM', confirm: false, activateCount: 0 })}
                  accentClass="from-sky-500 to-cyan-400 text-slate-950"
                />
              )}
            </>
          ) : (
            <>
              <div className="rounded-2xl border border-sky-400/30 bg-slate-950/75 p-3 text-xs text-sky-100">
                แวนการ์ดของคุณได้รับ <strong>ไดรฟ์ +{chosenCount}</strong> จนจบเทิร์น!
              </div>
              <div className="flex gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={backToCost}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ◀ แก้ไขคอสท์
                </button>
                <button
                  type="button"
                  onClick={() => onAction({ type: 'VELOCIDROME_END_BATTLE_CONFIRM', confirm: false, activateCount: 0 })}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAction({
                      type: 'VELOCIDROME_END_BATTLE_CONFIRM',
                      confirm: true,
                      activateCount: chosenCount,
                      paidCost: inlineCost,
                    })
                  }
                  className="flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 bg-gradient-to-r from-sky-500 to-cyan-400 text-slate-950 cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[3]" /> ยืนยันรับ ไดรฟ์ +{chosenCount}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // 12. Ruined Pinnacle G3 / G2 Order Zone ACT
  if (pPinnacleAct) {
    const isG3 = pPinnacleAct.variant === 'G3';
    const candidates = me.drop
      .map((card, idx) => ({ card, idx }))
      .filter(({ card }) => {
        const isUnit = !card.cardType.includes('ORDER') && card.cardType !== 'CREST' && card.cardType !== 'G_UNIT';
        return isG3 ? isUnit && card.grade <= 1 : isUnit && card.grade >= 2;
      });
    const pinnacleSteps: CostStep[] = isG3
      ? [{ kind: 'SB', count: 2, label: 'Soul Blast (2)' }]
      : [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }];

    return (
      <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-3 sm:p-4">
        <div className="bg-gradient-to-b from-slate-900 via-emerald-950/45 to-slate-950 border-2 border-emerald-400 rounded-3xl p-5 max-w-2xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
          <div>
            <h3 className="text-base font-black text-emerald-300 flex items-center gap-2">
              <Mountain className="w-5 h-5" />{' '}
              {isG3
                ? 'ยอดปราการสูญสิ้นแห่งบรรพกาล รูนด์ เพนนาเคิล [ACT] 1/Turn'
                : 'ปราสาทร้างบนยอดผา สะพานข้ามเมฆา รูนด์ เพนนาเคิล [ACT] 1/Turn'}
            </h3>
            <p className="text-[11px] text-slate-300 mt-1">
              {isG3
                ? 'COST[SB(2)]: เลือกยูนิตเกรด 1 หรือต่ำกว่าจาก Drop 1 ใบ คอลลง RC!'
                : 'COST[CB(1)]: เลือกยูนิตเกรด 2 หรือสูงกว่าจาก Drop 1 ใบ คอลลง RC!'}
            </p>
          </div>
          <TwoStepProgressBar step={modalStep} hasCost={true} />
          {modalStep === 'COST' ? (
            <TwoStepCostView
              player={me}
              steps={pinnacleSteps}
              value={inlineCost}
              onChange={setInlineCost}
              onProceedToSkill={goToSkill}
              onCancel={() => onAction({ type: 'RUINED_PINNACLE_ACT_CONFIRM', variant: pPinnacleAct.variant })}
              accentClass="from-emerald-500 to-teal-400 text-slate-950"
            />
          ) : (
            <>
              {candidates.length === 0 ? (
                <div className="py-4 text-center text-xs text-slate-400 border border-slate-800 rounded-xl">
                  ไม่มียูนิตเกรดที่ตรงเงื่อนไขใน Drop Zone
                </div>
              ) : (
                <div className="flex gap-2 overflow-x-auto pb-2 pt-1">
                  {candidates.map(({ card, idx }) => (
                    <div
                      key={`pinnacle-drop-${card.id}-${idx}`}
                      onClick={() => setSelectedIdx(selectedIdx === idx ? null : idx)}
                      className={`shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center cursor-pointer ${
                        selectedIdx === idx
                          ? 'border-emerald-400 bg-emerald-500/25 ring-2 ring-emerald-400 scale-105'
                          : 'border-slate-800 bg-slate-900 hover:border-emerald-400'
                      }`}
                    >
                      <CardView card={card} size="sm" selectionCardView />
                      <span className="text-[9px] text-slate-200 mt-1 max-w-[82px] truncate">{card.name}</span>
                      <span className="text-[8px] text-emerald-300 font-bold">G{card.grade}</span>
                    </div>
                  ))}
                </div>
              )}
              {selectedIdx !== null && renderRcSelector()}
              <div className="flex gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={backToCost}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ◀ แก้ไขคอสท์
                </button>
                <button
                  type="button"
                  onClick={() => onAction({ type: 'RUINED_PINNACLE_ACT_CONFIRM', variant: pPinnacleAct.variant })}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  disabled={selectedIdx === null}
                  onClick={() => {
                    if (selectedIdx === null) return;
                    const costSnap = { ...inlineCost };
                    if (onPickRcOnField) {
                      const idx = selectedIdx;
                      const variant = pPinnacleAct.variant;
                      const card = me.drop[idx];
                      onPickRcOnField({
                        title: `เลือกช่อง RC บนสนามเพื่อคอล ${card?.name || 'การ์ด'}`,
                        subtitle: 'รูนด์ เพนนาเคิล [ACT] 1/Turn',
                        selectedCard: card,
                        highlightVariant: 'CALL',
                        onSelectZone: (zone) =>
                          onAction({
                            type: 'RUINED_PINNACLE_ACT_CONFIRM',
                            variant,
                            dropIndex: idx,
                            targetRcZone: zone,
                            paidCost: costSnap,
                          }),
                        onCancel: () => {},
                      });
                      return;
                    }
                    onAction({
                      type: 'RUINED_PINNACLE_ACT_CONFIRM',
                      variant: pPinnacleAct.variant,
                      dropIndex: selectedIdx ?? undefined,
                      targetRcZone: selectedRcZone,
                      paidCost: costSnap,
                    });
                  }}
                  className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 ${
                    selectedIdx !== null
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Check className="w-4 h-4 stroke-[3]" />{' '}
                  {!onPickRcOnField ? 'คอลลง RC' : 'เลือกช่อง RC บนสนาม'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return null;
};
