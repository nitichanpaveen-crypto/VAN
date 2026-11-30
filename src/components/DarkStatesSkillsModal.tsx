import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Card, GameAction, PendingFieldRcCall, RoomState, UnitZone } from '../types/game';
import { CARD_DATABASE } from '../data/cards';
import { CardView } from './CardView';
import {
  countCriticalInBindZone,
  getAvailableDragontreeMarkers,
  getEmptyDragontreeMarkerZones,
  getSameColumnRcZones,
  hasDragontreeMarkerOnZone,
  isAstroeaName,
  isBicoMasquesCard,
  isDragontreeName,
  isLianornMasquesCard,
  isLianornName,
  isMaskOfHydragrum,
  isMasquesName,
  isProtectedFromOpponentChoice,
  isTriggerCard,
} from '../utils/gameLogic';
import { Check, Crosshair, Layers, MapPin, Sparkles, X, Zap } from 'lucide-react';

const RC_ZONES: { zone: UnitZone; label: string; shortLabel: string }[] = [
  { zone: 'RC_FRONT_LEFT', label: 'แถวหน้า ซ้าย (FL)', shortLabel: 'หน้าซ้าย (FL)' },
  { zone: 'RC_FRONT_RIGHT', label: 'แถวหน้า ขวา (FR)', shortLabel: 'หน้าขวา (FR)' },
  { zone: 'RC_BACK_LEFT', label: 'แถวหลัง ซ้าย (BL)', shortLabel: 'หลังซ้าย (BL)' },
  { zone: 'RC_BACK_CENTER', label: 'แถวหลัง กลาง (BC)', shortLabel: 'หลังกลาง (BC)' },
  { zone: 'RC_BACK_RIGHT', label: 'แถวหลัง ขวา (BR)', shortLabel: 'หลังขวา (BR)' },
];

const ALL_UNIT_ZONES: { zone: UnitZone; label: string }[] = [
  { zone: 'VC', label: 'แวนการ์ด (VC)' },
  ...RC_ZONES.map((z) => ({ zone: z.zone, label: z.label })),
];

interface MarkerDeckModalProps {
  isOpen: boolean;
  markerCards: Card[];
  rcMarkers: Partial<Record<UnitZone, Card[]>>;
  activePlantTokenZones?: { zone: UnitZone; card: Card }[];
  isOwnerTurn: boolean;
  vgHasDragontreeOrMasques: boolean;
  onClose: () => void;
}

export const MarkerDeckModal: React.FC<MarkerDeckModalProps> = ({
  isOpen,
  markerCards,
  rcMarkers,
  activePlantTokenZones = [],
  isOwnerTurn,
  vgHasDragontreeOrMasques,
  onClose,
}) => {
  if (!isOpen) return null;

  const dragontreeReserve = markerCards.filter((c) => c.cardType === 'MARKER');
  const plantTokenReserve = markerCards.filter((c) => c.cardType === 'TOKEN_UNIT');
  const placedEntries = RC_ZONES.filter((z) => (rcMarkers?.[z.zone]?.length || 0) > 0);
  const auraActive = isOwnerTurn && vgHasDragontreeOrMasques;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div className="relative w-full max-w-lg bg-gradient-to-b from-slate-900 via-emerald-950/30 to-slate-950 border border-emerald-500/60 rounded-3xl p-5 text-white shadow-2xl flex flex-col gap-4 max-h-[85vh]">
        <div className="flex items-center justify-between border-b border-emerald-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-300">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-emerald-300 tabular-nums">
                MARKER & TOKEN ZONE ({markerCards.length} ใบ)
              </h3>
              <p className="text-[11px] text-slate-400 tabular-nums">
                {dragontreeReserve.length > 0 || placedEntries.length > 0
                  ? `มาร์คเกอร์พฤกษามังกร (${dragontreeReserve.length}) · ${auraActive ? 'ออร่า +5,000 Power ทำงานอยู่!' : 'ออร่าเมื่อ VG มี "พฤกษามังกร"/"มาสก์ส"'}`
                  : `แพลนท์·โทเคนคงเหลือ ${plantTokenReserve.length} ใบ (ช่องใต้ Ride Deck)`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {(dragontreeReserve.length > 0 || placedEntries.length > 0) && (
            <div className="p-3 rounded-2xl bg-slate-950/75 border border-emerald-500/30 space-y-2">
              <div className="text-xs font-bold text-emerald-300 tabular-nums">
                มาร์คเกอร์ที่วางบนช่อง (RC) แล้ว ({placedEntries.length}/5 ช่อง)
              </div>
              {placedEntries.length === 0 ? (
                <div className="text-[11px] text-slate-400 py-1.5">
                  ยังไม่มีมาร์คเกอร์พฤกษามังกรวางอยู่บนสนาม
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {placedEntries.map((entry) => (
                    <div
                      key={entry.zone}
                      className={`px-2.5 py-2 rounded-xl border text-xs flex flex-col gap-0.5 ${
                        auraActive
                          ? 'bg-emerald-900/40 border-emerald-400/70 text-emerald-200'
                          : 'bg-slate-900/80 border-slate-700 text-slate-300'
                      }`}
                    >
                      <span className="font-bold">{entry.shortLabel}</span>
                      <span className="text-[10px] text-emerald-300/90">
                        {auraActive ? '+5,000 Power (Active)' : 'พฤกษามังกร (วางอยู่)'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activePlantTokenZones.length > 0 && (
            <div className="p-3 rounded-2xl bg-slate-950/75 border border-teal-500/35 space-y-2">
              <div className="text-xs font-bold text-teal-300 tabular-nums">
                แพลนท์·โทเคนที่ลงสนามอยู่ ({activePlantTokenZones.length} ใบ)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {activePlantTokenZones.map((item) => {
                  const zoneLabel = RC_ZONES.find((z) => z.zone === item.zone)?.shortLabel || item.zone;
                  return (
                    <div
                      key={`token-on-${item.zone}`}
                      className="px-2.5 py-2 rounded-xl border bg-teal-950/40 border-teal-500/45 text-teal-100 text-xs flex flex-col gap-0.5"
                    >
                      <span className="font-bold">{zoneLabel}</span>
                      <span className="text-[10px] text-teal-300">G0 · Power 5,000</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {dragontreeReserve.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-300 tabular-nums">
                มาร์คเกอร์ที่เหลือในโซนสำรอง ({dragontreeReserve.length} ใบ)
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                {dragontreeReserve.map((m, idx) => (
                  <div
                    key={`${m.id}-marker-${idx}`}
                    className="flex flex-col items-center p-1.5 rounded-xl bg-slate-950/80 border border-emerald-500/40"
                  >
                    <CardView card={m} size="sm" selectionCardView />
                    <span className="text-[10px] font-bold text-emerald-300 mt-1 text-center truncate w-full">
                      #{idx + 1} {m.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(plantTokenReserve.length > 0 || activePlantTokenZones.length > 0) && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-teal-200 tabular-nums">
                แพลนท์·โทเคนคงเหลือในโซนสำรอง ({plantTokenReserve.length} ใบ)
              </div>
              {plantTokenReserve.length === 0 ? (
                <div className="py-4 text-center text-slate-400 text-xs bg-slate-950/40 rounded-xl border border-slate-800">
                  แพลนท์·โทเคนทั้งหมดถูกคอลลงสนามแล้ว (กลับโซนนี้ทันทีเมื่อออกจากสนาม)
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                  {plantTokenReserve.map((t, idx) => (
                    <div
                      key={`${t.id}-token-${idx}`}
                      className="flex flex-col items-center p-1.5 rounded-xl bg-slate-950/80 border border-teal-500/40"
                    >
                      <CardView card={t} size="sm" selectionCardView />
                      <span className="text-[10px] font-bold text-teal-300 mt-1 text-center truncate w-full">
                        #{idx + 1} {t.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {dragontreeReserve.length === 0 && plantTokenReserve.length === 0 && activePlantTokenZones.length === 0 && (
            <div className="py-6 text-center text-slate-500 text-xs bg-slate-950/40 rounded-xl border border-slate-800">
              ไม่มีมาร์คเกอร์หรือโทเคนคงเหลือในโซนนี้
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer transition-colors duration-150"
        >
          ปิดหน้าต่าง
        </button>
      </div>
    </div>
  );
};

interface DarkStatesSkillsModalProps {
  roomState: RoomState;
  myPlayerId: string;
  onAction: (action: GameAction) => void;
  onPickRcOnField?: (req: PendingFieldRcCall) => void;
}

export const DarkStatesSkillsModal: React.FC<DarkStatesSkillsModalProps> = ({
  roomState,
  myPlayerId,
  onAction,
  onPickRcOnField,
}) => {
  const pending = roomState.pendingDarkStatesSkill;
  const me = roomState.players[myPlayerId];
  const oppId = roomState.playerOrder.find((id) => id !== myPlayerId) || '';
  const opp = roomState.players[oppId];

  const [selectedSoulIndices, setSelectedSoulIndices] = useState<number[]>([]);
  const [selectedDropIndices, setSelectedDropIndices] = useState<number[]>([]);
  const [selectedHandIndex, setSelectedHandIndex] = useState<number | null>(null);
  const [selectedTopIndex, setSelectedTopIndex] = useState<number | null>(null);
  const [selectedDeckIndex, setSelectedDeckIndex] = useState<number | null>(null);
  const [selectedRcZone, setSelectedRcZone] = useState<UnitZone | null>(null);
  const [selectedRcZone2, setSelectedRcZone2] = useState<UnitZone | null>(null);
  const [selectedUnitZone, setSelectedUnitZone] = useState<UnitZone | null>(null);
  const [selectedOppRcZone, setSelectedOppRcZone] = useState<UnitZone | null>(null);
  const [selectedRemoveTarget, setSelectedRemoveTarget] = useState<{
    source: 'HAND' | 'SOUL' | 'DROP';
    index: number;
  } | null>(null);
  const [cleanSweepMyZones, setCleanSweepMyZones] = useState<UnitZone[]>([]);
  const [cleanSweepOppZones, setCleanSweepOppZones] = useState<UnitZone[]>([]);
  const [extraSc, setExtraSc] = useState<boolean>(true);
  const [callSchwartFromSoul, setCallSchwartFromSoul] = useState<boolean>(true);
  const [irumTab, setIrumTab] = useState<'HAND' | 'DROP'>('DROP');
  const autoOpenedKeyRef = useRef<string | null>(null);

  const resetKey = pending
    ? `${pending.playerId}-${pending.kind}-${pending.zone || pending.sourceZone || ''}-${pending.remainingBuffPicks || 0}`
    : 'none';

  useLayoutEffect(() => {
    setSelectedSoulIndices([]);
    setSelectedDropIndices([]);
    setSelectedHandIndex(null);
    setSelectedTopIndex(null);
    setSelectedDeckIndex(null);
    setSelectedRcZone(null);
    setSelectedRcZone2(null);
    setSelectedUnitZone(null);
    setSelectedOppRcZone(null);
    setSelectedRemoveTarget(null);
    setCleanSweepMyZones([]);
    setCleanSweepOppZones([]);
    setExtraSc(true);
    setCallSchwartFromSoul(true);
    autoOpenedKeyRef.current = null;

    if (!pending || pending.playerId !== myPlayerId || !me) return;

    if (pending.kind === 'TURAN_DYNA_RIDE') {
      if (!onPickRcOnField) {
        const emptyZones = RC_ZONES.filter((z) => !me.rearguards[z.zone as keyof typeof me.rearguards]).map((z) => z.zone);
        setSelectedRcZone(emptyZones[0] || 'RC_FRONT_RIGHT');
        setSelectedRcZone2(emptyZones[1] || (emptyZones[0] === 'RC_BACK_RIGHT' ? 'RC_FRONT_RIGHT' : 'RC_BACK_RIGHT'));
      }
    } else if (pending.kind === 'LAMINA_PLACE_HAND' || pending.kind === 'GRUDGE_CAGE_ORDER') {
      if (!onPickRcOnField) {
        const emptyZones = RC_ZONES.filter((z) => !me.rearguards[z.zone as keyof typeof me.rearguards]).map((z) => z.zone);
        setSelectedRcZone(emptyZones[0] || 'RC_FRONT_LEFT');
      }
    } else if (pending.kind === 'DEMON_SHERIDDER_PLACE' || pending.kind === 'SKULL_CHEMDA_PLACE') {
      if (!onPickRcOnField) {
        const emptyMarkerZs = getEmptyDragontreeMarkerZones(me);
        setSelectedRcZone(emptyMarkerZs[0] || null);
      }
      if (pending.kind === 'SKULL_CHEMDA_PLACE') {
        const mIdx = me.deck.findIndex((c) => isMaskOfHydragrum(c));
        setSelectedDeckIndex(mIdx !== -1 ? mIdx : null);
      }
    } else if (pending.kind === 'SKULL_CHEMDA_MARKER') {
      if (onPickRcOnField) {
        const markedZones = RC_ZONES.filter((r) => hasDragontreeMarkerOnZone(me, r.zone)).map((r) => r.zone);
        onPickRcOnField({
          title: 'สกัล•เคมด้า — ขั้นตอนที่ 2: วางมาร์คเกอร์พฤกษามังกร',
          subtitle: 'แตะเลือกช่อง (RC) บนสนามที่ยังไม่มีมาร์คเกอร์เพื่อวางมาร์คเกอร์พฤกษามังกร',
          selectedCard: getAvailableDragontreeMarkers(me)[0] || CARD_DATABASE['marker-dragontree'] || pending.card || null,
          excludedZones: markedZones,
          highlightVariant: 'MARKER',
          onSelectZone: (z) => onAction({ type: 'DS_SKILL_CONFIRM', targetRcZone: z }),
          onCancel: () => onAction({ type: 'DS_SKILL_CANCEL' }),
        });
      } else {
        const emptyMarkerZs = getEmptyDragontreeMarkerZones(me);
        setSelectedRcZone(emptyMarkerZs[0] || null);
      }
    } else if (pending.kind === 'SKULL_CHEMDA_SEARCH') {
      const mIdx = me.deck.findIndex((c) => isMaskOfHydragrum(c));
      setSelectedDeckIndex(mIdx !== -1 ? mIdx : null);
    } else if (pending.kind === 'UNICA_RETIRE') {
      if (onPickRcOnField && opp) {
        const oppTargets = RC_ZONES.filter(
          (z) => Boolean(opp.rearguards[z.zone as keyof typeof opp.rearguards]) && !isProtectedFromOpponentChoice(opp, z.zone)
        ).map((z) => z.zone);
        if (oppTargets.length > 0) {
          onPickRcOnField({
            title: 'แอสโทรอา=ยูนิก้า — เลือกรีไทร์เรียร์การ์ดคู่แข่ง 1 ใบ',
            subtitle: 'แตะเลือกช่อง (RC) บนสนามของคู่ต่อสู้เพื่อรีไทร์ยูนิต',
            selectedCard: pending.card || me.vanguard?.card || null,
            targetSide: 'OPPONENT',
            requireOccupied: true,
            allowedZones: oppTargets,
            highlightVariant: 'RETIRE',
            onSelectZone: (z) => onAction({ type: 'DS_SKILL_CONFIRM', targetOppRcZone: z }),
            onCancel: () => onAction({ type: 'DS_SKILL_CANCEL' }),
          });
        }
      }
    } else if (pending.kind === 'UNICA_SB_BUFF') {
      if (onPickRcOnField) {
        onPickRcOnField({
          title: `แอสโทรอา=ยูนิก้า — เลือกยูนิตบนสนามรับ +5,000 Power (เหลือ ${pending.remainingBuffPicks || 1} ครั้ง)`,
          subtitle: 'แตะเลือกช่อง (VC) หรือ (RC) ของคุณบนสนามจริงเพื่อมอบ [Power]+5,000 จนจบเทิร์น',
          selectedCard: pending.card || me.vanguard?.card || null,
          allowVc: true,
          requireOccupied: true,
          highlightVariant: 'BUFF',
          onSelectZone: (z) => onAction({ type: 'DS_SKILL_CONFIRM', targetUnitZone: z }),
        });
      } else {
        setSelectedUnitZone('VC');
      }
    } else if (pending.kind === 'STEM_DEVIATE_BOOST_END') {
      if (onPickRcOnField) {
        onPickRcOnField({
          title: 'สเต็มดีวิเอท•ดราก้อน — เลือกยูนิตบนสนามรับ +2,000 Power',
          subtitle: 'นำสเต็มดีวิเอทเข้าโซล ➔ แตะเลือกช่อง (VC) หรือ (RC) บนสนามจริงเพื่อรับ [Power]+2,000',
          selectedCard: pending.card || null,
          allowVc: true,
          requireOccupied: true,
          excludedZones: pending.boostedZone ? [pending.boostedZone] : undefined,
          highlightVariant: 'BUFF',
          onSelectZone: (z) => onAction({ type: 'DS_SKILL_CONFIRM', targetUnitZone: z }),
          onCancel: () => onAction({ type: 'DS_SKILL_CANCEL' }),
        });
      } else {
        setSelectedUnitZone('VC');
      }
    } else if (pending.kind === 'IRUM_CAPRICORNUS_BOOST') {
      setIrumTab(me.drop.some(isTriggerCard) ? 'DROP' : 'HAND');
    } else if (pending.kind === 'BICO_MASQUES_ATTACK') {
      if (!onPickRcOnField) {
        const firstRested = RC_ZONES.find((z) => me.rearguards[z.zone as keyof typeof me.rearguards]?.isRested)?.zone;
        const anyRg = RC_ZONES.find((z) => Boolean(me.rearguards[z.zone as keyof typeof me.rearguards]))?.zone;
        setSelectedUnitZone(firstRested || anyRg || null);
      }
    } else if (pending.kind === 'BICO_MASQUES_STAND_PICK') {
      if (onPickRcOnField) {
        const bonusPower = Math.floor(countCriticalInBindZone(me) / 2) * 5000;
        onPickRcOnField({
          title: 'ไบโค•มาสก์ส — ขั้นตอนที่ 2: เลือกเรียร์การ์ด 1 ใบเพื่อ [Stand]',
          subtitle: `แตะเลือกช่องเรียร์การ์ด (RC) บนสนาม 1 ใบเพื่อ [Stand] และรับ [Power]+${bonusPower.toLocaleString()} (ทั้ง RG และ VG)`,
          selectedCard: me.vanguard?.card || pending.card || null,
          requireOccupied: true,
          highlightVariant: 'STAND',
          onSelectZone: (z) => onAction({ type: 'DS_SKILL_CONFIRM', targetUnitZone: z }),
          onCancel: () => onAction({ type: 'DS_SKILL_CANCEL' }),
        });
      } else {
        const firstRested = RC_ZONES.find((z) => me.rearguards[z.zone as keyof typeof me.rearguards]?.isRested)?.zone;
        const anyRg = RC_ZONES.find((z) => Boolean(me.rearguards[z.zone as keyof typeof me.rearguards]))?.zone;
        setSelectedUnitZone(firstRested || anyRg || null);
      }
    }
  }, [resetKey, Boolean(onPickRcOnField)]);

  useEffect(() => {
    if (!pending || pending.playerId !== myPlayerId || !me || !onPickRcOnField) return;
    if (roomState.pendingCostPrompt?.playerId === myPlayerId) return;

    if (pending.kind === 'DEMON_SHERIDDER_PLACE') {
      const key = `${resetKey}:sheridder_place`;
      const emptyMarkerZs = getEmptyDragontreeMarkerZones(me);
      if (autoOpenedKeyRef.current === key || selectedRcZone || emptyMarkerZs.length === 0) return;
      autoOpenedKeyRef.current = key;
      const markedZones = RC_ZONES.filter((r) => hasDragontreeMarkerOnZone(me, r.zone)).map((r) => r.zone);
      onPickRcOnField({
        title: 'เดม่อน•เชริเดอร์ — เลือกช่อง (RC) วางมาร์คเกอร์พฤกษามังกร',
        subtitle: 'แตะช่องวงกลม (RC) ที่ยังไม่มีมาร์คเกอร์พฤกษามังกรบนสนาม',
        selectedCard: getAvailableDragontreeMarkers(me)[0] || pending.card || null,
        excludedZones: markedZones,
        highlightVariant: 'MARKER',
        onSelectZone: (z) => setSelectedRcZone(z),
        onCancel: () => {},
      });
    } else if (pending.kind === 'SKULL_CHEMDA_PLACE') {
      if (selectedSoulIndices.length !== 1) return;
      const key = `${resetKey}:chemda_place_marker`;
      const emptyMarkerZs = getEmptyDragontreeMarkerZones(me);
      if (
        autoOpenedKeyRef.current === key ||
        selectedRcZone ||
        getAvailableDragontreeMarkers(me).length === 0 ||
        emptyMarkerZs.length === 0
      ) {
        return;
      }
      autoOpenedKeyRef.current = key;
      const markedZones = RC_ZONES.filter((r) => hasDragontreeMarkerOnZone(me, r.zone)).map((r) => r.zone);
      onPickRcOnField({
        title: 'สกัล•เคมด้า — เลือกช่อง (RC) วางมาร์คเกอร์พฤกษามังกร',
        subtitle: 'แตะช่อง (RC) ที่ยังไม่มีมาร์คเกอร์บนสนาม',
        selectedCard: getAvailableDragontreeMarkers(me)[0] || CARD_DATABASE['marker-dragontree'] || pending.card || null,
        excludedZones: markedZones,
        highlightVariant: 'MARKER',
        onSelectZone: (z) => setSelectedRcZone(z),
        onCancel: () => {},
      });
    } else if (pending.kind === 'BICO_MASQUES_ACT') {
      if (!selectedRemoveTarget) return;
      const key = `${resetKey}:bico_act_retire`;
      const oppTargets = opp
        ? RC_ZONES.filter(
            (z) => Boolean(opp.rearguards[z.zone as keyof typeof opp.rearguards]) && !isProtectedFromOpponentChoice(opp, z.zone)
          ).map((z) => z.zone)
        : [];
      if (autoOpenedKeyRef.current === key || selectedOppRcZone || oppTargets.length === 0) return;
      autoOpenedKeyRef.current = key;
      onPickRcOnField({
        title: 'แอสโทรอา=ไบโค•มาสก์ส — เลือกรีไทร์เรียร์การ์ดคู่แข่ง 1 ใบ',
        subtitle: 'แตะเลือกช่อง (RC) บนสนามของคู่ต่อสู้เพื่อรีไทร์ยูนิต (+1 Drive)',
        selectedCard: me.vanguard?.card || pending.card || null,
        targetSide: 'OPPONENT',
        requireOccupied: true,
        allowedZones: oppTargets,
        highlightVariant: 'RETIRE',
        onSelectZone: (z) => setSelectedOppRcZone(z),
        onCancel: () => {},
      });
    } else if (pending.kind === 'BICO_MASQUES_ATTACK') {
      if (selectedSoulIndices.length !== 3) return;
      const key = `${resetKey}:bico_atk_stand`;
      const hasMyRgs = RC_ZONES.some((r) => Boolean(me.rearguards[r.zone as keyof typeof me.rearguards]));
      if (autoOpenedKeyRef.current === key || selectedUnitZone || !hasMyRgs) return;
      autoOpenedKeyRef.current = key;
      onPickRcOnField({
        title: 'ไบโค•มาสก์ส — เลือกเรียร์การ์ด 1 ใบเพื่อ [Stand]',
        subtitle: 'แตะเลือกช่องเรียร์การ์ด (RC) บนสนาม 1 ใบเพื่อ [Stand]',
        selectedCard: me.vanguard?.card || pending.card || null,
        requireOccupied: true,
        highlightVariant: 'STAND',
        onSelectZone: (z) => setSelectedUnitZone(z),
        onCancel: () => {},
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    resetKey,
    Boolean(onPickRcOnField),
    me?.id,
    roomState.pendingCostPrompt?.playerId,
    selectedSoulIndices.length,
    Boolean(selectedRemoveTarget),
    selectedRcZone,
    selectedUnitZone,
    selectedOppRcZone,
  ]);

  const currentBindCrits = useMemo(() => (me ? countCriticalInBindZone(me) : 0), [me]);

  if (!pending || pending.playerId !== myPlayerId || !me) return null;
  if (roomState.pendingCostPrompt?.playerId === myPlayerId) return null;
  if (pending.kind === 'SKULL_CHEMDA_COST' || pending.kind === 'BICO_MASQUES_COST') return null;

  if (onPickRcOnField) {
    if (pending.kind === 'UNICA_SB_BUFF' || pending.kind === 'STEM_DEVIATE_BOOST_END') {
      return null;
    }
    if (
      pending.kind === 'UNICA_RETIRE' &&
      opp &&
      RC_ZONES.some(
        (z) => Boolean(opp.rearguards[z.zone as keyof typeof opp.rearguards]) && !isProtectedFromOpponentChoice(opp, z.zone)
      )
    ) {
      return null;
    }
    if (
      pending.kind === 'BICO_MASQUES_STAND_PICK' &&
      RC_ZONES.some((z) => Boolean(me.rearguards[z.zone as keyof typeof me.rearguards]))
    ) {
      return null;
    }
    if (pending.kind === 'SKULL_CHEMDA_MARKER' && getEmptyDragontreeMarkerZones(me).length > 0) {
      return null;
    }
  }

  const pZone = pending.zone || pending.sourceZone;

  const toggleIndex = (list: number[], idx: number, max: number, setter: (v: number[]) => void) => {
    if (list.includes(idx)) {
      setter(list.filter((i) => i !== idx));
    } else if (list.length < max) {
      setter([...list, idx]);
    }
  };

  const renderCardChoiceGrid = (
    items: { card: Card; idx: number; eligible: boolean; badge?: string }[],
    selected: number[],
    onToggle: (idx: number) => void,
    emptyText: string
  ) => {
    const eligibleItems = items.filter((x) => x.eligible);
    if (eligibleItems.length === 0) {
      return (
        <div className="py-5 text-center text-xs text-slate-400 bg-slate-950/60 rounded-xl border border-slate-800">
          {emptyText}
        </div>
      );
    }
    return (
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-60 overflow-y-auto p-1">
        {items.map(({ card, idx, eligible, badge }) => {
          if (!eligible) return null;
          const isSel = selected.includes(idx);
          return (
            <button
              key={`${card.id}-${idx}`}
              type="button"
              onClick={() => onToggle(idx)}
              className={`relative flex flex-col items-center p-1.5 rounded-xl border transition-all cursor-pointer ${
                isSel
                  ? 'border-fuchsia-400 bg-fuchsia-950/60 ring-2 ring-fuchsia-400/50 scale-[1.02]'
                  : 'border-slate-700/80 bg-slate-950/75 hover:border-purple-400/60'
              }`}
            >
              <CardView card={card} size="sm" selectionCardView />
              <span className="text-[10px] font-bold text-slate-100 mt-1 truncate w-full text-center">
                {card.name}
              </span>
              <span className="text-[9px] text-slate-400">
                G{card.grade}
                {card.triggerType ? ` · ${card.triggerType}` : ''}
              </span>
              {badge && (
                <span className="mt-0.5 text-[8px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/40">
                  {badge}
                </span>
              )}
              {isSel && (
                <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-fuchsia-500 text-white flex items-center justify-center shadow">
                  <Check className="w-3 h-3" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  const getRcZoneLabel = (z: UnitZone | null): string => {
    if (!z) return 'ยังไม่ได้เลือกช่อง';
    return RC_ZONES.find((r) => r.zone === z)?.label || z.replace('RC_', '');
  };

  const renderOnFieldRcPicker = (
    selected: UnitZone | null,
    onSelect: (z: UnitZone) => void,
    options: {
      label: string;
      bannerTitle: string;
      bannerSubtitle: string;
      selectedCard?: Card | null;
      allowedZones?: UnitZone[];
      excludedZones?: UnitZone[];
      highlightVariant?: 'CALL' | 'RETIRE' | 'MARKER';
      buttonText?: string;
    }
  ) => {
    const occ = selected && selected !== 'VC' ? me.rearguards[selected as keyof typeof me.rearguards] : null;
    const hasMarker = selected ? hasDragontreeMarkerOnZone(me, selected) : false;
    const isMarker = options.highlightVariant === 'MARKER';
    return (
      <div className="p-3 rounded-2xl bg-slate-950/75 border border-purple-500/35 space-y-2">
        <div className="text-xs font-bold text-purple-200">{options.label}</div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="min-w-0 text-xs">
            <div className="font-bold text-white flex items-center gap-1.5 flex-wrap">
              <span className={selected ? 'text-emerald-300' : 'text-amber-300'}>
                {getRcZoneLabel(selected)}
              </span>
              {hasMarker && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                  มีมาร์คเกอร์แล้ว
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-400 truncate mt-0.5">
              {selected ? (occ ? `จะทับ: ${occ.card.name}` : 'ช่องว่างบนสนาม') : 'กดปุ่มด้านขวาเพื่อแตะเลือกช่องบนสนามจริง'}
            </div>
          </div>
          {onPickRcOnField && (
            <button
              type="button"
              onClick={() =>
                onPickRcOnField({
                  title: options.bannerTitle,
                  subtitle: options.bannerSubtitle,
                  selectedCard: options.selectedCard ?? null,
                  allowedZones: options.allowedZones,
                  excludedZones: options.excludedZones,
                  highlightVariant: options.highlightVariant || 'CALL',
                  onSelectZone: (z) => onSelect(z),
                  onCancel: () => {},
                })
              }
              className={`min-h-[40px] px-3.5 py-2 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-all shadow-md ${
                isMarker
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950'
                  : 'bg-gradient-to-r from-cyan-500 to-indigo-600 hover:brightness-110 text-white'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{options.buttonText || (selected ? 'เปลี่ยนช่องบนสนาม' : 'จิ้มเลือกช่องบนสนามจริง')}</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  let title = pending.card?.name || pending.orderCard?.name || 'Dark States Skill';
  let subtitle = '';
  let body: React.ReactNode = null;
  let confirmLabel = 'ยืนยันใช้สกิล';
  let confirmDisabled = false;
  let showCancel = true;
  let cancelLabel = 'ข้าม / ยกเลิก';
  let onConfirm = () => {};

  switch (pending.kind) {
    case 'SCHWART_SPARDA_RIDE': {
      title = 'อัลมาเจสต้า ชวาร์ต=สปาร์ด้า — [AUTO] ถูกไรด์ทับ';
      subtitle = 'S-Charge (2) (บังคับทำงาน) และถ้าพบคริติคอลทริกเกอร์ จะจั่วการ์ด 1 ใบ';
      body = (
        <div className="p-3 rounded-xl bg-blue-950/40 border border-blue-500/30 text-xs text-slate-200 leading-relaxed">
          กองการ์ดเหลือ {me.deck.length} ใบ · หาก S-Charge (2) แล้วพบ <span className="font-black text-amber-300">คริติคอลทริกเกอร์</span> จะจั่วการ์ดเพิ่ม 1 ใบทันที
        </div>
      );
      confirmLabel = 'ทำการ S-Charge (2)';
      showCancel = false;
      onConfirm = () => onAction({ type: 'DS_SKILL_CONFIRM', confirm: true });
      break;
    }

    case 'TURAN_DYNA_RIDE': {
      const turanSoulCard = me.soul.find((c) => c.id.startsWith('ds-astroea-g2') || c.name.includes('ทูรัน=ไดน่า')) || null;
      const schwartSoulCard = me.soul.find(
        (c) => c.id.startsWith('ds-astroea-g1') || c.name.includes('ชวาร์ต=สปาร์ด้า')
      ) || null;
      const hasSchwartInSoul = Boolean(schwartSoulCard);
      showCancel = false;
      title = 'อัลมาเจสต้า ทูรัน=ไดน่า — [AUTO] ถูกไรด์ทับโดย แอสโทรอา';
      subtitle = 'เลือกยูนิตที่จะคอลจากโซลก่อน จากนั้นกดยืนยันเพื่อเลือกช่อง (RC) บนสนามจริง (บังคับคอล ทูรัน=ไดน่า)';
      body = (
        <div className="space-y-3">
          {turanSoulCard && (
            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-950/80 border border-purple-500/45">
              <CardView card={turanSoulCard} size="sm" selectionCardView />
              <div className="min-w-0 flex-1 text-xs">
                <div className="font-black text-purple-200 truncate">{turanSoulCard.name}</div>
                <div className="text-[11px] text-emerald-300 font-bold">1. ยูนิตหลักที่จะคอลจากโซล (G{turanSoulCard.grade}) · บังคับ</div>
              </div>
            </div>
          )}
          {!onPickRcOnField && (
            <div className="p-2.5 rounded-xl bg-slate-950/75 border border-slate-800 space-y-1.5">
              <div className="text-xs font-bold text-purple-200">ช่อง (RC) สำหรับ "ทูรัน=ไดน่า":</div>
              <div className="flex flex-wrap gap-1.5">
                {RC_ZONES.map((r) => (
                  <button
                    key={`turan-rc1-${r.zone}`}
                    type="button"
                    onClick={() => setSelectedRcZone(r.zone)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border ${
                      selectedRcZone === r.zone
                        ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300'
                    }`}
                  >
                    {r.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          )}
          {hasSchwartInSoul && (
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-200">
                  2. คอล "ชวาร์ต=สปาร์ด้า" จากโซลเพิ่มเติม (ไม่บังคับ)
                </span>
                <button
                  type="button"
                  onClick={() => setCallSchwartFromSoul((prev) => !prev)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer border ${
                    callSchwartFromSoul
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                      : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  {callSchwartFromSoul ? 'คอลด้วย ✓' : 'ไม่คอลใบที่ 2'}
                </button>
              </div>
              {schwartSoulCard && (
                <button
                  type="button"
                  onClick={() => setCallSchwartFromSoul((prev) => !prev)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                    callSchwartFromSoul
                      ? 'bg-slate-950/80 border-emerald-400/70 ring-1 ring-emerald-400/40'
                      : 'bg-slate-950/40 border-slate-800 opacity-55'
                  }`}
                >
                  <CardView card={schwartSoulCard} size="sm" selectionCardView />
                  <div className="min-w-0 flex-1 text-xs">
                    <div className="font-black text-purple-200 truncate">{schwartSoulCard.name}</div>
                    <div className="text-[11px] text-slate-400">
                      ยูนิตใบที่ 2 จากโซล (G{schwartSoulCard.grade}) · แตะเพื่อสลับคอล/ไม่คอล
                    </div>
                  </div>
                </button>
              )}
              {!onPickRcOnField && callSchwartFromSoul && (
                <div className="p-2.5 rounded-xl bg-slate-950/75 border border-slate-800 space-y-1.5">
                  <div className="text-xs font-bold text-purple-200">ช่อง (RC) สำหรับ "ชวาร์ต=สปาร์ด้า":</div>
                  <div className="flex flex-wrap gap-1.5">
                    {RC_ZONES.filter((r) => r.zone !== selectedRcZone).map((r) => (
                      <button
                        key={`turan-rc2-${r.zone}`}
                        type="button"
                        onClick={() => setSelectedRcZone2(r.zone)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border ${
                          selectedRcZone2 === r.zone
                            ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                            : 'bg-slate-900 border-slate-700 text-slate-300'
                        }`}
                      >
                        {r.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      );
      confirmDisabled = Boolean(!onPickRcOnField && !selectedRcZone);
      confirmLabel = onPickRcOnField
        ? hasSchwartInSoul && callSchwartFromSoul
          ? 'เลือกช่อง (RC) บนสนาม (2 ช่อง)'
          : 'เลือกช่อง (RC) บนสนาม'
        : 'ยืนยันคอลลงสนาม (RC)';
      onConfirm = () => {
        if (onPickRcOnField) {
          onPickRcOnField({
            title: 'เลือกช่อง (RC) คอล "อัลมาเจสต้า ทูรัน=ไดน่า"',
            subtitle: 'แตะเลือกช่อง RC ของคุณบนสนามเพื่อคอล ทูรัน=ไดน่า จากโซล',
            selectedCard: turanSoulCard,
            highlightVariant: 'CALL',
            onSelectZone: (z) => {
              if (hasSchwartInSoul && callSchwartFromSoul) {
                onPickRcOnField({
                  title: 'เลือกช่อง (RC) คอล "ชวาร์ต=สปาร์ด้า"',
                  subtitle: 'แตะเลือกช่อง RC ช่องอื่นบนสนามเพื่อคอล ชวาร์ต=สปาร์ด้า',
                  selectedCard: schwartSoulCard,
                  excludedZones: [z],
                  highlightVariant: 'CALL',
                  onSelectZone: (z2) =>
                    onAction({
                      type: 'DS_SKILL_CONFIRM',
                      targetRcZone: z,
                      targetRcZone2: z2,
                    }),
                  onCancel: () => {},
                });
              } else {
                onAction({
                  type: 'DS_SKILL_CONFIRM',
                  targetRcZone: z,
                });
              }
            },
            onCancel: () => {},
          });
          return;
        }
        onAction({
          type: 'DS_SKILL_CONFIRM',
          targetRcZone: selectedRcZone || undefined,
          targetRcZone2:
            hasSchwartInSoul && callSchwartFromSoul && selectedRcZone2 && selectedRcZone2 !== selectedRcZone
              ? selectedRcZone2
              : undefined,
        });
      };
      break;
    }

    case 'SCHWART_SPARDA_ACT': {
      title = 'อัลมาเจสต้า ชวาร์ต=สปาร์ด้า — [ACT][RC] 1/Turn';
      subtitle = 'COST[ไบนด์ทริกเกอร์ยูนิตจากโซล 1 ใบ] ➔ ยูนิตนี้ได้รับ [Power]+10,000 จนจบเทิร์น';
      body = renderCardChoiceGrid(
        me.soul.map((card, idx) => ({ card, idx, eligible: isTriggerCard(card) })),
        selectedSoulIndices,
        (idx) => toggleIndex(selectedSoulIndices, idx, 1, setSelectedSoulIndices),
        'ไม่มีทริกเกอร์ยูนิตในโซล'
      );
      confirmDisabled = selectedSoulIndices.length !== 1;
      confirmLabel = 'ไบนด์ 1 ใบ (+10,000 Power)';
      onConfirm = () => onAction({ type: 'DS_SKILL_CONFIRM', soulIndices: selectedSoulIndices });
      break;
    }

    case 'TURAN_DYNA_ACT': {
      title = 'อัลมาเจสต้า ทูรัน=ไดน่า — [ACT][RC] 1/Turn';
      subtitle = 'COST[CB(1)] เลือกทริกเกอร์ยูนิตจากดรอปโซน 2 ใบเข้าโซล ➔ ยูนิตนี้ได้รับ [Power]+5,000 จนจบเทิร์น';
      body = renderCardChoiceGrid(
        me.drop.map((card, idx) => ({ card, idx, eligible: isTriggerCard(card) })),
        selectedDropIndices,
        (idx) => toggleIndex(selectedDropIndices, idx, 2, setSelectedDropIndices),
        'ต้องมีทริกเกอร์ยูนิตในดรอปโซนอย่างน้อย 2 ใบ'
      );
      confirmDisabled = selectedDropIndices.length !== 2;
      confirmLabel = `เลือกครบ (${selectedDropIndices.length}/2) & จ่าย CB(1)`;
      onConfirm = () => onAction({ type: 'DS_SKILL_CONFIRM', dropIndices: selectedDropIndices });
      break;
    }

    case 'UNICA_ATTACK': {
      const selectedCritCount = selectedSoulIndices.filter((i) => me.soul[i]?.triggerType === 'CRITICAL').length;
      const selectedTrigCount = selectedSoulIndices.filter((i) => isTriggerCard(me.soul[i])).length;
      const projectedBindCrits = currentBindCrits + selectedCritCount;
      title = 'อัลมาเจสต้า แอสโทรอา=ยูนิก้า — [AUTO][VC] โจมตีแวนการ์ด';
      subtitle = 'COST[S-Blast (3)] ไบนด์คริติคอลทั้งหมดที่ S-Blast และรับโบนัสตามจำนวนคริในไบนด์โซน';
      body = (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-1.5 text-[10px]">
            <div className={`p-2 rounded-xl border ${projectedBindCrits >= 1 ? 'bg-fuchsia-950/60 border-fuchsia-400 text-fuchsia-200' : 'bg-slate-900/60 border-slate-800 text-slate-500'}`}>
              1+ คริในไบนด์: รีไทร์ RG คู่แข่ง 1 ใบ
            </div>
            <div className={`p-2 rounded-xl border ${projectedBindCrits >= 2 ? 'bg-amber-950/60 border-amber-400 text-amber-200' : 'bg-slate-900/60 border-slate-800 text-slate-500'}`}>
              2+ คริในไบนด์: Critical +1
            </div>
            <div className={`p-2 rounded-xl border ${projectedBindCrits >= 3 ? 'bg-cyan-950/60 border-cyan-400 text-cyan-200' : 'bg-slate-900/60 border-slate-800 text-slate-500'}`}>
              3+ คริในไบนด์: Drive +1
            </div>
          </div>
          <div className="text-[11px] text-purple-200 flex items-center justify-between px-1">
            <span>
              คริในไบนด์ปัจจุบัน: <b>{currentBindCrits}</b> ใบ ➔ หลังไบนด์: <b>{projectedBindCrits}</b> ใบ
            </span>
            <span>ทริกเกอร์ที่เลือก (+5k): <b>{selectedTrigCount}</b> ใบ</span>
          </div>
          {renderCardChoiceGrid(
            me.soul.map((card, idx) => ({
              card,
              idx,
              eligible: true,
              badge: card.triggerType === 'CRITICAL' ? 'ไบนด์เมื่อ SB' : isTriggerCard(card) ? '+5k เมื่อ SB' : undefined,
            })),
            selectedSoulIndices,
            (idx) => toggleIndex(selectedSoulIndices, idx, 3, setSelectedSoulIndices),
            'โซลว่างเปล่า'
          )}
        </div>
      );
      confirmDisabled = selectedSoulIndices.length !== 3;
      confirmLabel = `ยืนยัน S-Blast (${selectedSoulIndices.length}/3)`;
      onConfirm = () => onAction({ type: 'DS_SKILL_CONFIRM', soulIndices: selectedSoulIndices });
      break;
    }

    case 'UNICA_RETIRE': {
      title = 'อัลมาเจสต้า แอสโทรอา=ยูนิก้า — รีไทร์เรียร์การ์ดคู่แข่ง';
      subtitle = 'มีคริติคอลทริกเกอร์ในไบนด์โซน 1 ใบ+ ➔ เลือกรีไทร์เรียร์การ์ดคู่แข่ง 1 ใบ';
      const oppRgs = RC_ZONES.map((z) => ({
        zone: z.zone,
        label: z.shortLabel,
        unit: opp?.rearguards[z.zone as keyof typeof opp.rearguards],
      })).filter((x) => Boolean(x.unit) && !isProtectedFromOpponentChoice(opp, x.zone));
      body = (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {oppRgs.map((r) => {
            const isSel = selectedOppRcZone === r.zone;
            return (
              <button
                key={r.zone}
                type="button"
                onClick={() => setSelectedOppRcZone(r.zone)}
                className={`p-2 rounded-xl border flex flex-col items-center gap-1 cursor-pointer transition-all ${
                  isSel
                    ? 'border-rose-400 bg-rose-950/60 ring-2 ring-rose-400/50'
                    : 'border-slate-700 bg-slate-950/80 hover:border-rose-400/60'
                }`}
              >
                <CardView card={r.unit!.card} size="sm" selectionCardView />
                <span className="text-[10px] font-bold text-white truncate w-full text-center">
                  {r.unit!.card.name}
                </span>
                <span className="text-[9px] text-rose-300">{r.label}</span>
              </button>
            );
          })}
        </div>
      );
      confirmDisabled = !selectedOppRcZone;
      confirmLabel = 'รีไทร์ยูนิตที่เลือก';
      onConfirm = () => onAction({ type: 'DS_SKILL_CONFIRM', targetOppRcZone: selectedOppRcZone || undefined });
      break;
    }

    case 'UNICA_SB_BUFF': {
      const rem = pending.remainingBuffPicks || 1;
      title = 'อัลมาเจสต้า แอสโทรอา=ยูนิก้า — [AUTO][VC] ทริกเกอร์ถูก S-Blast';
      subtitle = `เลือกยูนิตของคุณ 1 ใบ ได้รับ [Power]+5,000 จนจบเทิร์น (เหลือ ${rem} ครั้ง)`;
      showCancel = false;
      body = (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ALL_UNIT_ZONES.map((z) => {
            const u = z.zone === 'VC' ? me.vanguard : me.rearguards[z.zone as keyof typeof me.rearguards];
            if (!u) return null;
            const isSel = selectedUnitZone === z.zone;
            return (
              <button
                key={z.zone}
                type="button"
                onClick={() => setSelectedUnitZone(z.zone)}
                className={`p-2 rounded-xl border flex flex-col items-center gap-1 cursor-pointer ${
                  isSel ? 'border-fuchsia-400 bg-fuchsia-950/60 ring-2 ring-fuchsia-400/50' : 'border-slate-700 bg-slate-950/75'
                }`}
              >
                <CardView card={u.card} size="sm" selectionCardView />
                <span className="text-[10px] font-bold text-white truncate w-full text-center">{u.card.name}</span>
                <span className="text-[9px] text-purple-300">{z.label}</span>
              </button>
            );
          })}
        </div>
      );
      confirmDisabled = !selectedUnitZone;
      confirmLabel = 'มอบ [Power]+5,000';
      onConfirm = () => onAction({ type: 'DS_SKILL_CONFIRM', targetUnitZone: selectedUnitZone || 'VC' });
      break;
    }

    case 'MASK_HYDRAGRUM_ORDER': {
      const top5 = pending.top5Cards || [];
      title = 'มาสก์•ออฟ•ฮิวดรากรัม — ดูการ์ด 5 ใบบนสุด';
      subtitle = 'เลือกการ์ดยูนิตที่มี "พฤกษามังกร" หรือ "มาสก์ส" ไม่เกิน 1 ใบนำขึ้นมือ จากนั้นสับกองการ์ด';
      body = (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {top5.map((card, idx) => {
            const ok = !card.cardType.includes('ORDER') && card.cardType !== 'MARKER' && (isDragontreeName(card) || isMasquesName(card));
            const isSel = selectedTopIndex === idx;
            return (
              <button
                key={`${card.id}-${idx}`}
                type="button"
                disabled={!ok}
                onClick={() => setSelectedTopIndex(isSel ? null : idx)}
                className={`p-1.5 rounded-xl border flex flex-col items-center gap-1 ${
                  !ok
                    ? 'opacity-40 cursor-not-allowed border-slate-800 bg-slate-950/40'
                    : isSel
                      ? 'border-emerald-400 bg-emerald-950/60 ring-2 ring-emerald-400/50 cursor-pointer'
                      : 'border-emerald-700/60 bg-slate-950/80 hover:border-emerald-400 cursor-pointer'
                }`}
              >
                <CardView card={card} size="sm" selectionCardView />
                <span className="text-[10px] font-bold text-white truncate w-full text-center">{card.name}</span>
                <span className="text-[9px] text-emerald-300">{ok ? 'เลือกขึ้นมือได้' : 'ไม่ตรงเงื่อนไข'}</span>
              </button>
            );
          })}
        </div>
      );
      confirmLabel = selectedTopIndex !== null ? 'นำขึ้นมือ & สับกอง' : 'ไม่เลือกการ์ด & สับกอง';
      cancelLabel = 'สับกองกลับคืน';
      onConfirm = () =>
        onAction({
          type: 'DS_SKILL_CONFIRM',
          topIndex: selectedTopIndex !== null ? selectedTopIndex : undefined,
        });
      break;
    }

    case 'MASK_HYDRAGRUM_DROP_ACT': {
      const oppG3Plus = (opp?.vanguard?.card.grade || 0) >= 3;
      const willPersona = oppG3Plus && !me.personaRideUsedThisTurn;
      title = 'มาสก์•ออฟ•ฮิวดรากรัม — [ACT][Drop]';
      subtitle = 'แสดงเกรด 3 ที่มี "มาสก์ส" บนมือ 1 ใบ ไรด์ในสภาพ [Stand] และนำใบนี้จากดรอปเข้าโซล';
      body = (
        <div className="space-y-3">
          {willPersona && (
            <div className="p-2.5 rounded-xl bg-amber-950/50 border border-amber-400/50 text-xs text-amber-200 font-bold">
              ★ แวนการ์ดคู่แข่งเกรด 3+ และยังไม่ได้ Persona Ride เทิร์นนี้ ➔ จะทำการ Persona Ride (+10,000 แถวหน้า & จั่ว 1 ใบ)!
            </div>
          )}
          {renderCardChoiceGrid(
            me.hand.map((card, idx) => ({
              card,
              idx,
              eligible:
                card.grade === 3 &&
                !card.cardType.includes('ORDER') &&
                card.cardType !== 'CREST' &&
                card.cardType !== 'G_UNIT' &&
                card.cardType !== 'MARKER' &&
                isMasquesName(card) &&
                (!isBicoMasquesCard(card) || (me.vanguard ? isAstroeaName(me.vanguard.card) : false)) &&
                (!isLianornMasquesCard(card) || (me.vanguard ? isLianornName(me.vanguard.card) : false)),
            })),
            selectedHandIndex !== null ? [selectedHandIndex] : [],
            (idx) => setSelectedHandIndex(selectedHandIndex === idx ? null : idx),
            'ไม่มีการ์ด "มาสก์ส" เกรด 3 ที่ไรด์ได้บนมือ'
          )}
        </div>
      );
      confirmDisabled = selectedHandIndex === null;
      confirmLabel = 'ไรด์ในสภาพ [Stand]!';
      onConfirm = () =>
        onAction({
          type: 'DS_SKILL_CONFIRM',
          handIndex: selectedHandIndex !== null ? selectedHandIndex : undefined,
        });
      break;
    }

    case 'CELESPHERE_ORDER': {
      title = 'อัลมาเจสต์•เซเลสสเฟียร์ — Normal Order';
      subtitle = 'C-Charge (1) และเลือกทริกเกอร์ยูนิตจากดรอปไม่เกิน 3 ใบเข้าโซล';
      body = (
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-2 text-[11px]">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-200">
              C-Charge (1): {me.damage.some((d) => !d.isFaceUp) ? 'เลือกการ์ดคว่ำใน Damage Zone 1 ใบเพื่อหงายคืน' : 'ไม่มีดาเมจคว่ำ'}
            </span>
            {me.astroeaRemovedThisTurn && (
              <span className="px-2.5 py-1 rounded-lg bg-fuchsia-950/60 border border-fuchsia-400/50 text-fuchsia-200 font-bold">
                ★ แอสโทรอาถูก Remove เทิร์นนี้: แวนการ์ด +1 Critical!
              </span>
            )}
          </div>
          {renderCardChoiceGrid(
            me.drop.map((card, idx) => ({ card, idx, eligible: isTriggerCard(card) })),
            selectedDropIndices,
            (idx) => toggleIndex(selectedDropIndices, idx, 3, setSelectedDropIndices),
            'ไม่มีทริกเกอร์ยูนิตในดรอปโซน'
          )}
        </div>
      );
      confirmLabel = `นำทริกเกอร์เข้าโซล (${selectedDropIndices.length}/3)`;
      onConfirm = () => onAction({ type: 'DS_SKILL_CONFIRM', dropIndices: selectedDropIndices });
      break;
    }

    case 'DEMON_SHERIDDER_PLACE': {
      const markedZones = RC_ZONES.filter((r) => hasDragontreeMarkerOnZone(me, r.zone)).map((r) => r.zone);
      title = 'เดม่อน•เชริเดอร์ — [AUTO][RC] วางมาร์คเกอร์พฤกษามังกร';
      subtitle = 'COST[CB(1)] แตะเลือกช่อง (RC) บนสนามจริงที่ยังไม่มีมาร์คเกอร์พฤกษามังกร 1 ช่อง';
      body = renderOnFieldRcPicker(selectedRcZone, setSelectedRcZone, {
        label: 'เลือกช่อง (RC) บนสนามที่ต้องการวางมาร์คเกอร์พฤกษามังกร',
        bannerTitle: 'เลือกช่อง (RC) วางมาร์คเกอร์พฤกษามังกร',
        bannerSubtitle: 'แตะช่องวงกลม (RC) ที่ยังไม่มีมาร์คเกอร์พฤกษามังกรบนสนาม',
        selectedCard: getAvailableDragontreeMarkers(me)[0] || pending.card || null,
        excludedZones: markedZones,
        highlightVariant: 'MARKER',
        buttonText: 'เลือกช่องวางมาร์คเกอร์บนสนาม',
      });
      confirmDisabled = !selectedRcZone;
      confirmLabel = 'วางมาร์คเกอร์ & จ่าย CB(1)';
      onConfirm = () => onAction({ type: 'DS_SKILL_CONFIRM', targetRcZone: selectedRcZone || undefined });
      break;
    }

    case 'DEMON_SHERIDDER_ACT': {
      const sameCol = pZone ? getSameColumnRcZones(pZone) : [];
      const postSbSoul = me.soul
        .map((card, origIdx) => ({ card, origIdx }))
        .filter((x) => !selectedSoulIndices.includes(x.origIdx));
      const callablePostSb = postSbSoul.filter(
        (x) =>
          !x.card.cardType.includes('ORDER') &&
          x.card.cardType !== 'CREST' &&
          x.card.cardType !== 'G_UNIT' &&
          x.card.cardType !== 'MARKER' &&
          x.card.grade <= 1
      );
      title = 'เดม่อน•เชริเดอร์ — [ACT][RC] 1/Turn';
      subtitle = 'COST[SB(2)] เลือกการ์ดเกรด 1 หรือต่ำกว่าจากโซลไม่เกิน 1 ใบ คอลลง (RC) ในคอลัมน์เดียวกัน';
      body = (
        <div className="space-y-3">
          <div className="space-y-1">
            <div className="text-xs font-bold text-purple-200">
              1. เลือกการ์ดในโซล 2 ใบเพื่อจ่าย SB(2) ({selectedSoulIndices.length}/2)
            </div>
            {renderCardChoiceGrid(
              me.soul.map((card, idx) => ({ card, idx, eligible: true })),
              selectedSoulIndices,
              (idx) => {
                setSelectedDeckIndex(null);
                toggleIndex(selectedSoulIndices, idx, 2, setSelectedSoulIndices);
              },
              'โซลไม่พอ'
            )}
          </div>
          {selectedSoulIndices.length === 2 && (
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="text-xs font-bold text-emerald-300">
                2. เลือกการ์ดเกรด ≤1 จากโซลที่เหลือเพื่อคอล (ไม่บังคับ)
              </div>
              {renderCardChoiceGrid(
                postSbSoul.map((item, postIdx) => ({
                  card: item.card,
                  idx: postIdx,
                  eligible: callablePostSb.some((c) => c.origIdx === item.origIdx),
                })),
                selectedDeckIndex !== null ? [selectedDeckIndex] : [],
                (postIdx) => {
                  setSelectedDeckIndex(selectedDeckIndex === postIdx ? null : postIdx);
                  if (!onPickRcOnField && !selectedRcZone && sameCol.length > 0) setSelectedRcZone(sameCol[0]);
                },
                'ไม่มีการ์ดเกรด 1 หรือต่ำกว่าในโซลที่เหลือ'
              )}
              {!onPickRcOnField && selectedDeckIndex !== null && sameCol.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {sameCol.map((z) => (
                    <button
                      key={`sheridder-col-${z}`}
                      type="button"
                      onClick={() => setSelectedRcZone(z)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border ${
                        selectedRcZone === z
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300'
                      }`}
                    >
                      {getRcZoneLabel(z)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      );
      confirmDisabled =
        selectedSoulIndices.length !== 2 ||
        (!onPickRcOnField && selectedDeckIndex !== null && !selectedRcZone && sameCol.length > 0);
      confirmLabel =
        selectedDeckIndex !== null && sameCol.length > 0 && onPickRcOnField
          ? 'จ่าย SB(2) & เลือกช่อง RC บนสนาม'
          : 'ยืนยัน SB(2) & คอล';
      onConfirm = () => {
        if (onPickRcOnField && selectedDeckIndex !== null && sameCol.length > 0) {
          const pickedCard = postSbSoul[selectedDeckIndex]?.card || pending.card || null;
          onPickRcOnField({
            title: 'เดม่อน•เชริเดอร์ — เลือกช่อง (RC) ในคอลัมน์เดียวกัน',
            subtitle: 'แตะช่อง (RC) ในคอลัมน์เดียวกับ เดม่อน•เชริเดอร์ บนสนามเพื่อคอลยูนิตที่เลือก',
            selectedCard: pickedCard,
            allowedZones: sameCol,
            highlightVariant: 'CALL',
            onSelectZone: (z) =>
              onAction({
                type: 'DS_SKILL_CONFIRM',
                soulIndices: selectedSoulIndices,
                deckIndex: selectedDeckIndex,
                targetRcZone: z,
              }),
            onCancel: () => {},
          });
          return;
        }
        onAction({
          type: 'DS_SKILL_CONFIRM',
          soulIndices: selectedSoulIndices,
          deckIndex: selectedDeckIndex !== null ? selectedDeckIndex : undefined,
          targetRcZone: selectedDeckIndex !== null ? selectedRcZone || sameCol[0] : undefined,
        });
      };
      break;
    }

    case 'GRIFFON_PLACE': {
      title = 'คิทช์พีค•กริฟฟอน — [AUTO][RC] นำทริกเกอร์เข้าโซล';
      subtitle = 'เลือกทริกเกอร์ยูนิตจากดรอปโซนไม่เกิน 2 ใบ นำเข้าสู่โซล';
      body = renderCardChoiceGrid(
        me.drop.map((card, idx) => ({ card, idx, eligible: isTriggerCard(card) })),
        selectedDropIndices,
        (idx) => toggleIndex(selectedDropIndices, idx, 2, setSelectedDropIndices),
        'ไม่มีทริกเกอร์ยูนิตในดรอปโซน'
      );
      confirmLabel = `นำเข้าโซล (${selectedDropIndices.length}/2)`;
      onConfirm = () => onAction({ type: 'DS_SKILL_CONFIRM', dropIndices: selectedDropIndices });
      break;
    }

    case 'CLEAN_SWEEP_ACT': {
      const totalPicked = cleanSweepMyZones.length + cleanSweepOppZones.length;
      title = 'คลีนสวีป•ดราก้อน — [ACT][RC] 1/Turn';
      subtitle = `COST[CB(1)] เลือกเรียร์การ์ดจากทั้งสองฝ่ายรวมไม่เกิน 3 ใบเข้าโซลของเจ้าของ (+5,000 Power ต่อใบ)`;
      const myRgs = RC_ZONES.filter((z) => Boolean(me.rearguards[z.zone as keyof typeof me.rearguards]));
      const oppRgs = RC_ZONES.filter(
        (z) => Boolean(opp?.rearguards[z.zone as keyof typeof opp.rearguards]) && !isProtectedFromOpponentChoice(opp, z.zone)
      );
      body = (
        <div className="space-y-3">
          <div className="text-xs font-bold text-amber-300">
            เลือกแล้ว {totalPicked}/3 ใบ ➔ คลีนสวีปได้รับ [Power]+{(totalPicked * 5000).toLocaleString()}
          </div>
          {oppRgs.length > 0 && (
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-bold text-rose-300">เรียร์การ์ดคู่แข่ง</div>
                {onPickRcOnField && totalPicked < 3 && (
                  <button
                    type="button"
                    onClick={() =>
                      onPickRcOnField({
                        title: `คลีนสวีป•ดราก้อน — เลือก RG คู่แข่ง (${totalPicked}/3)`,
                        subtitle: 'แตะเลือกช่อง RC ของคู่แข่งบนสนามจริงเพื่อนำเข้าโซล',
                        selectedCard: pending.card || null,
                        targetSide: 'OPPONENT',
                        requireOccupied: true,
                        allowedZones: oppRgs.map((r) => r.zone),
                        excludedZones: cleanSweepOppZones,
                        highlightVariant: 'RETIRE',
                        onSelectZone: (z) =>
                          setCleanSweepOppZones((prev) => (prev.includes(z) ? prev : [...prev, z])),
                        onCancel: () => {},
                      })
                    }
                    className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/60 text-[10px] font-black text-rose-200 cursor-pointer flex items-center gap-1"
                  >
                    <Crosshair className="w-3 h-3" />
                    <span>จิ้มเลือกบนสนาม (คู่แข่ง)</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {oppRgs.map((r) => {
                  const u = opp!.rearguards[r.zone as keyof typeof opp.rearguards]!;
                  const isSel = cleanSweepOppZones.includes(r.zone);
                  return (
                    <button
                      key={`opp-${r.zone}`}
                      type="button"
                      onClick={() => {
                        if (isSel) setCleanSweepOppZones(cleanSweepOppZones.filter((z) => z !== r.zone));
                        else if (totalPicked < 3) setCleanSweepOppZones([...cleanSweepOppZones, r.zone]);
                      }}
                      className={`p-2 rounded-xl border flex flex-col items-center gap-1 cursor-pointer ${
                        isSel ? 'border-rose-400 bg-rose-950/60 ring-2 ring-rose-400/50' : 'border-slate-700 bg-slate-950/75'
                      }`}
                    >
                      <CardView card={u.card} size="sm" selectionCardView />
                      <span className="text-[10px] font-bold truncate w-full text-center">{u.card.name}</span>
                      <span className="text-[9px] text-rose-300">{r.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] font-bold text-purple-300">เรียร์การ์ดของคุณ</div>
              {onPickRcOnField && myRgs.length > 0 && totalPicked < 3 && (
                <button
                  type="button"
                  onClick={() =>
                    onPickRcOnField({
                      title: `คลีนสวีป•ดราก้อน — เลือก RG ของคุณ (${totalPicked}/3)`,
                      subtitle: 'แตะเลือกช่อง RC ของคุณบนสนามจริงเพื่อนำเข้าโซล',
                      selectedCard: pending.card || null,
                      requireOccupied: true,
                      allowedZones: myRgs.map((r) => r.zone),
                      excludedZones: cleanSweepMyZones,
                      highlightVariant: 'BUFF',
                      onSelectZone: (z) =>
                        setCleanSweepMyZones((prev) => (prev.includes(z) ? prev : [...prev, z])),
                      onCancel: () => {},
                    })
                  }
                  className="px-2.5 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/60 text-[10px] font-black text-purple-200 cursor-pointer flex items-center gap-1"
                >
                  <MapPin className="w-3 h-3" />
                  <span>จิ้มเลือกบนสนาม (ฝ่ายเรา)</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {myRgs.map((r) => {
                const u = me.rearguards[r.zone as keyof typeof me.rearguards]!;
                const isSel = cleanSweepMyZones.includes(r.zone);
                return (
                  <button
                    key={`my-${r.zone}`}
                    type="button"
                    onClick={() => {
                      if (isSel) setCleanSweepMyZones(cleanSweepMyZones.filter((z) => z !== r.zone));
                      else if (totalPicked < 3) setCleanSweepMyZones([...cleanSweepMyZones, r.zone]);
                    }}
                    className={`p-2 rounded-xl border flex flex-col items-center gap-1 cursor-pointer ${
                      isSel ? 'border-purple-400 bg-purple-950/60 ring-2 ring-purple-400/50' : 'border-slate-700 bg-slate-950/75'
                    }`}
                  >
                    <CardView card={u.card} size="sm" selectionCardView />
                    <span className="text-[10px] font-bold truncate w-full text-center">{u.card.name}</span>
                    <span className="text-[9px] text-purple-300">{r.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
      confirmLabel = `ยืนยันนำเข้าโซล (${totalPicked}/3) & จ่าย CB(1)`;
      onConfirm = () =>
        onAction({
          type: 'DS_SKILL_CONFIRM',
          cleanSweepMyZones,
          cleanSweepOppZones,
        });
      break;
    }

    case 'LAMINA_RIDE_DISCARD': {
      title = 'ราชินีสายฟ้าคำรนแห่งฟ้าทมิฬ เลมีนา — [AUTO] ถูกทิ้งใน Ride Phase';
      subtitle = 'COST[SB(1) & นำใบนี้จากดรอปไว้ใต้กองการ์ด] ➔ จั่วการ์ด 1 ใบ';
      body = renderCardChoiceGrid(
        me.soul.map((card, idx) => ({ card, idx, eligible: true })),
        selectedSoulIndices,
        (idx) => toggleIndex(selectedSoulIndices, idx, 1, setSelectedSoulIndices),
        'โซลว่างเปล่า'
      );
      confirmDisabled = selectedSoulIndices.length !== 1;
      confirmLabel = 'SB(1) & วางใต้กอง เพื่อจั่ว 1 ใบ';
      onConfirm = () => onAction({ type: 'DS_SKILL_CONFIRM', soulIndices: selectedSoulIndices });
      break;
    }

    case 'LAMINA_PLACE_HAND': {
      const vgG = me.vanguard?.card.grade || 0;
      title = 'ราชินีสายฟ้าคำรนแห่งฟ้าทมิฬ เลมีนา — [AUTO][RC] จากมือ';
      subtitle = 'COST[CB(1)] คอลการ์ดจากโซล 1 ใบลง (RC) และคุณอาจ S-Charge (1)';
      body = (
        <div className="space-y-3">
          {renderCardChoiceGrid(
            me.soul.map((card, idx) => ({
              card,
              idx,
              eligible:
                !card.cardType.includes('ORDER') &&
                card.cardType !== 'CREST' &&
                card.cardType !== 'G_UNIT' &&
                card.cardType !== 'MARKER' &&
                card.grade <= vgG,
            })),
            selectedSoulIndices,
            (idx) => toggleIndex(selectedSoulIndices, idx, 1, setSelectedSoulIndices),
            'ไม่มีการ์ดที่คอลได้ในโซล'
          )}
          {!onPickRcOnField && selectedSoulIndices.length === 1 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {RC_ZONES.map((r) => (
                <button
                  key={`lamina-rc-${r.zone}`}
                  type="button"
                  onClick={() => setSelectedRcZone(r.zone)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border ${
                    selectedRcZone === r.zone
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  {r.shortLabel}
                </button>
              ))}
            </div>
          )}
          <label className="flex items-center gap-2 text-xs text-purple-200 cursor-pointer">
            <input
              type="checkbox"
              checked={extraSc}
              onChange={(e) => setExtraSc(e.target.checked)}
              className="rounded border-purple-500 bg-slate-900"
            />
            <span>ทำการ S-Charge (1) หลังคอลสำเร็จ</span>
          </label>
        </div>
      );
      confirmDisabled = selectedSoulIndices.length !== 1 || (!onPickRcOnField && !selectedRcZone);
      confirmLabel = onPickRcOnField ? 'จ่าย CB(1) & เลือกช่อง RC บนสนาม' : 'จ่าย CB(1) & คอลลงสนาม';
      onConfirm = () => {
        if (onPickRcOnField) {
          const pickedCard = me.soul[selectedSoulIndices[0]] || pending.card || null;
          onPickRcOnField({
            title: 'เลมีนา — เลือกช่อง (RC) คอลจากโซล',
            subtitle: 'แตะเลือกช่อง (RC) บนสนามเพื่อคอลการ์ดที่เลือกจากโซล',
            selectedCard: pickedCard,
            highlightVariant: 'CALL',
            onSelectZone: (z) =>
              onAction({
                type: 'DS_SKILL_CONFIRM',
                soulIndices: selectedSoulIndices,
                targetRcZone: z,
                extraSc,
              }),
            onCancel: () => {},
          });
          return;
        }
        onAction({
          type: 'DS_SKILL_CONFIRM',
          soulIndices: selectedSoulIndices,
          targetRcZone: selectedRcZone || undefined,
          extraSc,
        });
      };
      break;
    }

    case 'SKULL_CHEMDA_MARKER': {
      const emptyMarkerZs = getEmptyDragontreeMarkerZones(me);
      const markedZones = RC_ZONES.filter((r) => hasDragontreeMarkerOnZone(me, r.zone)).map((r) => r.zone);
      title = 'สกัล•เคมด้า — ขั้นตอนที่ 2: วางมาร์คเกอร์พฤกษามังกร';
      subtitle = 'เลือกช่องเรียร์การ์ด (RC) บนสนามที่ยังไม่มีมาร์คเกอร์ 1 ช่อง เพื่อวางมาร์คเกอร์พฤกษามังกร';
      body = (
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-950/35 border border-emerald-500/40">
            <CardView card={getAvailableDragontreeMarkers(me)[0] || CARD_DATABASE['marker-dragontree']} size="sm" selectionCardView />
            <div className="text-xs text-emerald-100 leading-relaxed">
              จ่าย COST [CB(1), SB(1)] เรียบร้อยแล้ว · เลือกช่อง (RC) บนสนามเพื่อวางมาร์คเกอร์ (เหลือ {emptyMarkerZs.length} ช่องว่าง)
            </div>
          </div>
          {renderOnFieldRcPicker(selectedRcZone, setSelectedRcZone, {
            label: 'ช่อง (RC) สำหรับวางมาร์คเกอร์พฤกษามังกร',
            bannerTitle: 'สกัล•เคมด้า — ขั้นตอนที่ 2: วางมาร์คเกอร์พฤกษามังกร',
            bannerSubtitle: 'แตะเลือกช่อง (RC) ที่ยังไม่มีมาร์คเกอร์บนสนาม',
            selectedCard: getAvailableDragontreeMarkers(me)[0] || CARD_DATABASE['marker-dragontree'] || pending.card || null,
            excludedZones: markedZones,
            highlightVariant: 'MARKER',
            buttonText: 'จิ้มเลือกช่องวางมาร์คเกอร์บนสนาม',
          })}
        </div>
      );
      confirmDisabled = !selectedRcZone;
      confirmLabel = 'วางมาร์คเกอร์ & ไปค้นหาออเดอร์';
      cancelLabel = 'ข้ามวางมาร์คเกอร์';
      onConfirm = () =>
        onAction({
          type: 'DS_SKILL_CONFIRM',
          targetRcZone: selectedRcZone || undefined,
        });
      break;
    }

    case 'SKULL_CHEMDA_SEARCH': {
      const maskDeckItems = me.deck
        .map((card, idx) => ({ card, idx }))
        .filter((x) => isMaskOfHydragrum(x.card));
      title = 'สกัล•เคมด้า — ขั้นตอนที่ 3: ค้นหา "มาสก์•ออฟ•ฮิวดรากรัม"';
      subtitle = 'เลือกการ์ด "มาสก์•ออฟ•ฮิวดรากรัม" จากกองการ์ดไม่เกิน 1 ใบนำขึ้นมือ แล้วสับกองการ์ด';
      body = (
        <div className="space-y-3">
          <div className="text-xs font-bold text-emerald-300">
            พบ "มาสก์•ออฟ•ฮิวดรากรัม" ในกองการ์ด ({maskDeckItems.length} ใบ)
          </div>
          {maskDeckItems.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400 bg-slate-950/60 rounded-xl border border-slate-800">
              ไม่พบ "มาสก์•ออฟ•ฮิวดรากรัม" ในกองการ์ด (กดยืนยันเพื่อสับกองการ์ด)
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto p-1">
              {maskDeckItems.map((m) => {
                const isSel = selectedDeckIndex === m.idx;
                return (
                  <button
                    key={`mask-search-${m.card.id}-${m.idx}`}
                    type="button"
                    onClick={() => setSelectedDeckIndex(isSel ? null : m.idx)}
                    className={`relative flex flex-col items-center p-2 rounded-xl border transition-all cursor-pointer ${
                      isSel
                        ? 'border-emerald-400 bg-emerald-950/70 ring-2 ring-emerald-400/60 scale-[1.02]'
                        : 'border-slate-700 bg-slate-950/75 hover:border-emerald-400/60'
                    }`}
                  >
                    <CardView card={m.card} size="sm" selectionCardView />
                    <span className="text-[11px] font-bold text-slate-100 mt-1.5 truncate w-full text-center">
                      {m.card.name}
                    </span>
                    <span className="text-[9px] text-emerald-300 tabular-nums">
                      ใบที่ #{m.idx + 1} ในกอง
                    </span>
                    {isSel && (
                      <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shadow">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      );
      confirmLabel = selectedDeckIndex !== null ? 'นำขึ้นมือ & สับกองการ์ด' : 'ไม่หยิบ / สับกองการ์ด';
      cancelLabel = 'ไม่หยิบ / สับกอง';
      onConfirm = () =>
        onAction({
          type: 'DS_SKILL_CONFIRM',
          deckIndex: selectedDeckIndex !== null ? selectedDeckIndex : undefined,
        });
      break;
    }

    case 'SKULL_CHEMDA_PLACE': {
      const emptyMarkerZs = getEmptyDragontreeMarkerZones(me);
      const markedZones = RC_ZONES.filter((r) => hasDragontreeMarkerOnZone(me, r.zone)).map((r) => r.zone);
      const maskDeckItems = me.deck
        .map((card, idx) => ({ card, idx }))
        .filter((x) => isMaskOfHydragrum(x.card));
      title = 'เชื้อไขชั่วร้ายแห่งพฤกษามังกร สกัล•เคมด้า — [AUTO][RC]';
      subtitle = 'COST[CB(1), SB(1)] วางมาร์คเกอร์พฤกษามังกร และค้นหา "มาสก์•ออฟ•ฮิวดรากรัม" จากกองไม่เกิน 1 ใบขึ้นมือ';
      body = (
        <div className="space-y-3">
          <div>
            <div className="text-xs font-bold text-purple-200 mb-1">1. เลือกการ์ดในโซล 1 ใบเพื่อจ่าย SB(1)</div>
            {renderCardChoiceGrid(
              me.soul.map((card, idx) => ({ card, idx, eligible: true })),
              selectedSoulIndices,
              (idx) => toggleIndex(selectedSoulIndices, idx, 1, setSelectedSoulIndices),
              'โซลว่างเปล่า'
            )}
          </div>
          {getAvailableDragontreeMarkers(me).length > 0 && emptyMarkerZs.length > 0 && (
            <div className="pt-2 border-t border-slate-800">
              {renderOnFieldRcPicker(selectedRcZone, setSelectedRcZone, {
                label: '2. เลือกช่อง (RC) บนสนามสำหรับวางมาร์คเกอร์พฤกษามังกร',
                bannerTitle: 'เลือกช่อง (RC) วางมาร์คเกอร์พฤกษามังกร',
                bannerSubtitle: 'แตะช่อง (RC) ที่ยังไม่มีมาร์คเกอร์บนสนาม',
                selectedCard: getAvailableDragontreeMarkers(me)[0] || CARD_DATABASE['marker-dragontree'] || pending.card || null,
                excludedZones: markedZones,
                highlightVariant: 'MARKER',
                buttonText: 'เลือกช่องวางมาร์คเกอร์บนสนาม',
              })}
            </div>
          )}
          <div className="pt-2 border-t border-slate-800 space-y-1.5">
            <div className="text-xs font-bold text-emerald-300">
              3. ค้นหา "มาสก์•ออฟ•ฮิวดรากรัม" ในกองการ์ด ({maskDeckItems.length} ใบ)
            </div>
            {maskDeckItems.length === 0 ? (
              <div className="text-[11px] text-slate-400">ไม่พบ "มาสก์•ออฟ•ฮิวดรากรัม" ในกองการ์ด (จะสับกองให้)</div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {maskDeckItems.map((m) => (
                  <button
                    key={`mask-dk-${m.idx}`}
                    type="button"
                    onClick={() => setSelectedDeckIndex(selectedDeckIndex === m.idx ? null : m.idx)}
                    className={`p-2 rounded-xl border flex flex-col items-center gap-1 cursor-pointer ${
                      selectedDeckIndex === m.idx
                        ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200 ring-1 ring-emerald-400'
                        : 'border-slate-700 bg-slate-950/75 text-slate-300'
                    }`}
                  >
                    <CardView card={m.card} size="xs" selectionCardView />
                    <span className="text-[10px] font-bold truncate w-full text-center">{m.card.name} (#{m.idx + 1})</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      );
      confirmDisabled = selectedSoulIndices.length !== 1;
      confirmLabel = 'จ่าย CB(1) + SB(1) & ดำเนินการ';
      onConfirm = () =>
        onAction({
          type: 'DS_SKILL_CONFIRM',
          soulIndices: selectedSoulIndices,
          targetRcZone: selectedRcZone || undefined,
          deckIndex: selectedDeckIndex !== null ? selectedDeckIndex : undefined,
        });
      break;
    }

    case 'GRUDGE_CAGE_ORDER': {
      const maxG = Math.min(3, me.vanguard?.card.grade ?? 3);
      title = 'กรงแห่งดาวชั่วร้าย — Normal Order';
      subtitle = 'S-Charge (1) แล้ว ➔ เลือกการ์ดเกรด ≤3 จากโซลไม่เกิน 1 ใบเพื่อคอลลง (RC) (+5,000 Power)';
      body = (
        <div className="space-y-3">
          {renderCardChoiceGrid(
            me.soul.map((card, idx) => ({
              card,
              idx,
              eligible:
                !card.cardType.includes('ORDER') &&
                card.cardType !== 'CREST' &&
                card.cardType !== 'G_UNIT' &&
                card.cardType !== 'MARKER' &&
                card.grade <= maxG,
            })),
            selectedSoulIndices,
            (idx) => toggleIndex(selectedSoulIndices, idx, 1, setSelectedSoulIndices),
            'ไม่มีการ์ดเกรด ≤3 ที่คอลได้ในโซล'
          )}
          {!onPickRcOnField && selectedSoulIndices.length === 1 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {RC_ZONES.map((r) => (
                <button
                  key={`grudge-rc-${r.zone}`}
                  type="button"
                  onClick={() => setSelectedRcZone(r.zone)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border ${
                    selectedRcZone === r.zone
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  {r.shortLabel}
                </button>
              ))}
            </div>
          )}
        </div>
      );
      confirmDisabled = !onPickRcOnField && selectedSoulIndices.length === 1 && !selectedRcZone;
      confirmLabel =
        selectedSoulIndices.length === 1
          ? onPickRcOnField
            ? 'เลือกช่อง RC (+5,000 Power)'
            : 'คอลลงสนาม (+5,000 Power)'
          : 'ไม่คอลการ์ด';
      onConfirm = () => {
        if (onPickRcOnField && selectedSoulIndices.length === 1) {
          const pickedCard = me.soul[selectedSoulIndices[0]] || null;
          onPickRcOnField({
            title: 'กรงแห่งดาวชั่วร้าย — เลือกช่อง (RC) บนสนาม',
            subtitle: 'แตะเลือกช่อง (RC) บนสนามเพื่อคอลยูนิตที่เลือก (+5,000 Power)',
            selectedCard: pickedCard,
            highlightVariant: 'CALL',
            onSelectZone: (z) =>
              onAction({
                type: 'DS_SKILL_CONFIRM',
                soulIndices: selectedSoulIndices,
                targetRcZone: z,
              }),
            onCancel: () => {},
          });
          return;
        }
        onAction({
          type: 'DS_SKILL_CONFIRM',
          soulIndices: selectedSoulIndices,
          targetRcZone: selectedRcZone || undefined,
        });
      };
      break;
    }

    case 'IRUM_CAPRICORNUS_BOOST': {
      title = 'ไอร์ม•แคพริคอร์นัส — [AUTO][RC] บูสต์';
      subtitle = 'เลือกทริกเกอร์ยูนิตจากมือ (จั่ว 1 ใบ) หรือดรอปโซน ไม่เกิน 1 ใบ นำเข้าสู่โซล';
      body = (
        <div className="space-y-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setIrumTab('DROP');
                setSelectedHandIndex(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                irumTab === 'DROP'
                  ? 'bg-purple-800/70 border-purple-400 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-400'
              }`}
            >
              จากดรอปโซน ({me.drop.filter(isTriggerCard).length})
            </button>
            <button
              type="button"
              onClick={() => {
                setIrumTab('HAND');
                setSelectedDropIndices([]);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                irumTab === 'HAND'
                  ? 'bg-fuchsia-800/70 border-fuchsia-400 text-white'
                  : 'bg-slate-900 border-slate-700 text-slate-400'
              }`}
            >
              จากมือ + จั่ว 1 ({me.hand.filter(isTriggerCard).length})
            </button>
          </div>
          {irumTab === 'DROP'
            ? renderCardChoiceGrid(
                me.drop.map((card, idx) => ({ card, idx, eligible: isTriggerCard(card) })),
                selectedDropIndices,
                (idx) => toggleIndex(selectedDropIndices, idx, 1, setSelectedDropIndices),
                'ไม่มีทริกเกอร์ยูนิตในดรอปโซน'
              )
            : renderCardChoiceGrid(
                me.hand.map((card, idx) => ({ card, idx, eligible: isTriggerCard(card), badge: 'จั่ว 1 ใบ' })),
                selectedHandIndex !== null ? [selectedHandIndex] : [],
                (idx) => setSelectedHandIndex(selectedHandIndex === idx ? null : idx),
                'ไม่มีทริกเกอร์ยูนิตบนมือ'
              )}
        </div>
      );
      confirmLabel =
        selectedHandIndex !== null
          ? 'นำจากมือเข้าโซล & จั่ว 1 ใบ'
          : selectedDropIndices.length === 1
            ? 'นำจากดรอปเข้าโซล'
            : 'ไม่เลือกการ์ด';
      onConfirm = () =>
        onAction({
          type: 'DS_SKILL_CONFIRM',
          handIndex: selectedHandIndex !== null ? selectedHandIndex : undefined,
          dropIndices: selectedDropIndices,
        });
      break;
    }

    case 'FALCRACIA_ATTACK': {
      title = 'เซอร์แวนท์•ฟาลคราเซีย — [AUTO][RC] โจมตีแวนการ์ด G3+';
      subtitle = 'เลือก Dark States จากดรอปไม่เกิน 1 ใบเข้าโซล ➔ +5,000 Power x เกรด จนจบการต่อสู้';
      body = renderCardChoiceGrid(
        me.drop.map((card, idx) => ({
          card,
          idx,
          eligible: card.nation === 'Dark States' || card.secondaryNation === 'Dark States',
          badge: `+${(card.grade * 5000).toLocaleString()}`,
        })),
        selectedDropIndices,
        (idx) => toggleIndex(selectedDropIndices, idx, 1, setSelectedDropIndices),
        'ไม่มีการ์ด Dark States ในดรอปโซน'
      );
      confirmLabel =
        selectedDropIndices.length === 1
          ? `นำเข้าโซล (+${((me.drop[selectedDropIndices[0]]?.grade || 0) * 5000).toLocaleString()})`
          : 'ไม่เลือกการ์ด';
      onConfirm = () => onAction({ type: 'DS_SKILL_CONFIRM', dropIndices: selectedDropIndices });
      break;
    }

    case 'FALCRACIA_EOT': {
      title = 'เซอร์แวนท์•ฟาลคราเซีย — [AUTO][RC] จบเทิร์น';
      subtitle = 'แวนการ์ดเป็นเกรด 4+: COST[นำยูนิตนี้เข้าโซล] ➔ จั่วการ์ด 1 ใบ';
      body = (
        <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-500/30 text-xs text-slate-200">
          นำ [{pending.card?.name || 'เซอร์แวนท์•ฟาลคราเซีย'}] บนช่อง {pZone?.replace('RC_', '')} เข้าสู่โซลเพื่อจั่วการ์ด 1 ใบ
        </div>
      );
      confirmLabel = 'เข้าโซล & จั่ว 1 ใบ';
      onConfirm = () => onAction({ type: 'DS_SKILL_CONFIRM', confirm: true });
      break;
    }

    case 'BICO_MASQUES_ACT': {
      const vgName = me.vanguard?.card.name || 'เซโน่อัลมาเจสต้า แอสโทรอา=ไบโค•มาสก์ส';
      const astroeaTargets: { source: 'HAND' | 'SOUL' | 'DROP'; idx: number; card: Card }[] = [
        ...me.hand.map((card, idx) => ({ source: 'HAND' as const, idx, card })),
        ...me.soul.map((card, idx) => ({ source: 'SOUL' as const, idx, card })),
        ...me.drop.map((card, idx) => ({ source: 'DROP' as const, idx, card })),
      ].filter((x) => isAstroeaName(x.card) && x.card.name !== vgName);

      const oppRgs = RC_ZONES.map((z) => ({
        zone: z.zone,
        label: z.shortLabel,
        unit: opp?.rearguards[z.zone as keyof typeof opp.rearguards],
      })).filter((x) => Boolean(x.unit) && !isProtectedFromOpponentChoice(opp, x.zone));

      title = 'เซโน่อัลมาเจสต้า แอสโทรอา=ไบโค•มาสก์ส — [ACT][VC] 1/Turn';
      subtitle = 'COST[Remove "แอสโทรอา" ชื่ออื่น 1 ใบ] ➔ รีไทร์ RG คู่แข่ง 1 ใบ และ VG Drive+1 จนจบเทิร์น';
      body = (
        <div className="space-y-3">
          <div>
            <div className="text-xs font-bold text-fuchsia-300 mb-1.5">1. เลือก "แอสโทรอา" ที่จะ Remove จากเกม</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-1">
              {astroeaTargets.map((item) => {
                const isSel =
                  selectedRemoveTarget?.source === item.source && selectedRemoveTarget.index === item.idx;
                return (
                  <button
                    key={`${item.source}-${item.idx}`}
                    type="button"
                    onClick={() => setSelectedRemoveTarget({ source: item.source, index: item.idx })}
                    className={`p-2 rounded-xl border flex flex-col items-center gap-1 cursor-pointer ${
                      isSel ? 'border-fuchsia-400 bg-fuchsia-950/70 ring-2 ring-fuchsia-400/50' : 'border-slate-700 bg-slate-950/75'
                    }`}
                  >
                    <CardView card={item.card} size="sm" selectionCardView />
                    <span className="text-[10px] font-bold truncate w-full text-center">{item.card.name}</span>
                    <span className="text-[9px] text-amber-300">{item.source}</span>
                  </button>
                );
              })}
            </div>
          </div>
          {oppRgs.length > 0 && (
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <div className="text-xs font-bold text-rose-300">2. เลือกรีไทร์เรียร์การ์ดคู่แข่ง 1 ใบ</div>
              {onPickRcOnField && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950/80 border border-rose-500/40 text-xs">
                    <span className={selectedOppRcZone ? 'text-emerald-300 font-bold' : 'text-amber-300 font-bold'}>
                      เป้าหมายรีไทร์: {getRcZoneLabel(selectedOppRcZone)}
                    </span>
                    <button
                      type="button"
                      disabled={!selectedRemoveTarget}
                      onClick={() => {
                        if (!selectedRemoveTarget) return;
                        onPickRcOnField({
                          title: 'แอสโทรอา=ไบโค•มาสก์ส — เลือกรีไทร์เรียร์การ์ดคู่แข่ง 1 ใบ',
                          subtitle: 'แตะเลือกช่อง (RC) บนสนามของคู่ต่อสู้เพื่อรีไทร์ยูนิต (+1 Drive)',
                          selectedCard: me.vanguard?.card || pending.card || null,
                          targetSide: 'OPPONENT',
                          requireOccupied: true,
                          allowedZones: oppRgs.map((r) => r.zone),
                          highlightVariant: 'RETIRE',
                          onSelectZone: (z) => setSelectedOppRcZone(z),
                          onCancel: () => {},
                        });
                      }}
                      className={`px-3 py-1.5 rounded-xl font-black text-[11px] flex items-center gap-1.5 transition-all ${
                        selectedRemoveTarget
                          ? 'bg-gradient-to-r from-rose-500 to-amber-500 hover:brightness-110 text-slate-950 shadow-md cursor-pointer'
                          : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                      }`}
                    >
                      <Crosshair className="w-3.5 h-3.5" />
                      <span>{selectedOppRcZone ? 'เปลี่ยน RG คู่แข่ง' : 'จิ้มเลือก RG คู่แข่งบนสนามจริง'}</span>
                    </button>
                  </div>
                  {!selectedRemoveTarget && (
                    <p className="text-[10px] text-amber-300/90 font-semibold text-center">
                      โปรดเลือก "แอสโทรอา" ที่จะ Remove ในข้อ 1 ก่อน (COST-First)
                    </p>
                  )}
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {oppRgs.map((r) => {
                  const isSel = selectedOppRcZone === r.zone;
                  return (
                    <button
                      key={`bico-ret-${r.zone}`}
                      type="button"
                      onClick={() => setSelectedOppRcZone(r.zone)}
                      className={`p-2 rounded-xl border flex flex-col items-center gap-1 cursor-pointer ${
                        isSel ? 'border-rose-400 bg-rose-950/60 ring-2 ring-rose-400/50' : 'border-slate-700 bg-slate-950/75'
                      }`}
                    >
                      <CardView card={r.unit!.card} size="sm" selectionCardView />
                      <span className="text-[10px] font-bold truncate w-full text-center">{r.unit!.card.name}</span>
                      <span className="text-[9px] text-rose-300">{r.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      );
      confirmDisabled = !selectedRemoveTarget || (oppRgs.length > 0 && !selectedOppRcZone);
      confirmLabel = 'Remove & Drive +1!';
      onConfirm = () =>
        onAction({
          type: 'DS_SKILL_CONFIRM',
          removeSource: selectedRemoveTarget?.source,
          removeIndex: selectedRemoveTarget?.index,
          targetOppRcZone: selectedOppRcZone || undefined,
        });
      break;
    }

    case 'BICO_MASQUES_STAND_PICK': {
      const bonus = Math.floor(currentBindCrits / 2) * 5000;
      const myRgs = RC_ZONES.filter((r) => Boolean(me.rearguards[r.zone as keyof typeof me.rearguards]));

      title = 'ไบโค•มาสก์ส — ขั้นตอนที่ 2: เลือกเรียร์การ์ด 1 ใบเพื่อ [Stand]';
      subtitle = `เลือกเรียร์การ์ดของคุณ 1 ใบ ➔ [Stand] ยูนิตนั้น และทั้งคู่ได้รับ [Power]+${bonus.toLocaleString()} จนจบเทิร์น`;
      body = (
        <div className="space-y-3">
          <div className="p-2.5 rounded-xl bg-fuchsia-950/50 border border-fuchsia-400/40 text-xs text-fuchsia-200 flex items-center justify-between">
            <span>คริในไบนด์โซนตอนนี้: <b className="tabular-nums">{currentBindCrits}</b> ใบ</span>
            <span className="font-bold text-amber-300 tabular-nums">โบนัสพลัง: +{bonus.toLocaleString()}</span>
          </div>
          {onPickRcOnField && (
            <button
              type="button"
              onClick={() =>
                onPickRcOnField({
                  title: 'ไบโค•มาสก์ส — ขั้นตอนที่ 2: เลือกเรียร์การ์ด 1 ใบเพื่อ [Stand]',
                  subtitle: `แตะเลือกช่องเรียร์การ์ด (RC) บนสนาม 1 ใบเพื่อ [Stand] และรับ [Power]+${bonus.toLocaleString()}`,
                  selectedCard: me.vanguard?.card || pending.card || null,
                  requireOccupied: true,
                  highlightVariant: 'STAND',
                  onSelectZone: (z) => onAction({ type: 'DS_SKILL_CONFIRM', targetUnitZone: z }),
                  onCancel: () => onAction({ type: 'DS_SKILL_CANCEL' }),
                })
              }
              className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:brightness-110 text-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg"
            >
              <MapPin className="w-4 h-4" />
              <span>แตะเพื่อจิ้มเลือกช่อง (RC) บนสนามจริง</span>
            </button>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {myRgs.map((r) => {
              const u = me.rearguards[r.zone as keyof typeof me.rearguards]!;
              const isSel = selectedUnitZone === r.zone;
              return (
                <button
                  key={`bico-stand-pick-${r.zone}`}
                  type="button"
                  onClick={() => setSelectedUnitZone(r.zone)}
                  className={`p-2 rounded-xl border flex flex-col items-center gap-1 cursor-pointer ${
                    isSel ? 'border-emerald-400 bg-emerald-950/60 ring-2 ring-emerald-400/50' : 'border-slate-700 bg-slate-950/75'
                  }`}
                >
                  <CardView card={u.card} size="sm" selectionCardView />
                  <span className="text-[10px] font-bold truncate w-full text-center">{u.card.name}</span>
                  <span className="text-[9px] text-emerald-300">{r.shortLabel} {u.isRested ? '(Rest)' : '(Stand)'}</span>
                </button>
              );
            })}
          </div>
        </div>
      );
      confirmDisabled = myRgs.length > 0 && !selectedUnitZone;
      confirmLabel = `[Stand] & มอบ +${bonus.toLocaleString()} Power`;
      showCancel = false;
      onConfirm = () =>
        onAction({
          type: 'DS_SKILL_CONFIRM',
          targetUnitZone: selectedUnitZone || undefined,
        });
      break;
    }

    case 'BICO_MASQUES_ATTACK': {
      const selCrits = selectedSoulIndices.filter((i) => me.soul[i]?.triggerType === 'CRITICAL').length;
      const projCrits = currentBindCrits + selCrits;
      const bonus = Math.floor(projCrits / 2) * 5000;
      const myRgs = RC_ZONES.filter((r) => Boolean(me.rearguards[r.zone as keyof typeof me.rearguards]));

      title = 'เซโน่อัลมาเจสต้า แอสโทรอา=ไบโค•มาสก์ส — [AUTO][VC] โจมตี';
      subtitle = 'COST[CB(1), SB(3)] ไบนด์คริที่ SB ➔ Stand 1 RG และทั้งคู่ +5,000 ต่อทุก 2 คริในไบนด์';
      body = (
        <div className="space-y-3">
          <div className="p-2.5 rounded-xl bg-fuchsia-950/50 border border-fuchsia-400/40 text-xs text-fuchsia-200 flex items-center justify-between">
            <span>คริในไบนด์หลังจบคอสต์: <b>{projCrits}</b> ใบ</span>
            <span className="font-bold text-amber-300">โบนัสพลัง: +{bonus.toLocaleString()}</span>
          </div>
          <div>
            <div className="text-xs font-bold text-purple-200 mb-1">1. เลือกการ์ดในโซล 3 ใบจ่าย SB(3) ({selectedSoulIndices.length}/3)</div>
            {renderCardChoiceGrid(
              me.soul.map((card, idx) => ({
                card,
                idx,
                eligible: true,
                badge: card.triggerType === 'CRITICAL' ? 'ไบนด์เมื่อ SB' : undefined,
              })),
              selectedSoulIndices,
              (idx) => toggleIndex(selectedSoulIndices, idx, 3, setSelectedSoulIndices),
              'โซลไม่พอ'
            )}
          </div>
          {myRgs.length > 0 && (
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-emerald-300">
                  2. เลือกเรียร์การ์ดของคุณ 1 ใบเพื่อ [Stand] & +{bonus.toLocaleString()}
                </div>
                {onPickRcOnField && (
                  <button
                    type="button"
                    disabled={selectedSoulIndices.length !== 3}
                    onClick={() =>
                      onPickRcOnField({
                        title: 'ไบโค•มาสก์ส — เลือกเรียร์การ์ด 1 ใบเพื่อ [Stand]',
                        subtitle: 'แตะเลือกช่องเรียร์การ์ด (RC) บนสนาม 1 ใบเพื่อ [Stand]',
                        selectedCard: me.vanguard?.card || pending.card || null,
                        requireOccupied: true,
                        highlightVariant: 'STAND',
                        onSelectZone: (z) => setSelectedUnitZone(z),
                        onCancel: () => {},
                      })
                    }
                    className={`px-3 py-1.5 rounded-xl font-black text-[11px] flex items-center gap-1.5 cursor-pointer transition-all ${
                      selectedSoulIndices.length === 3
                        ? 'bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/70 text-cyan-200'
                        : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{selectedUnitZone ? 'เปลี่ยนช่องบนสนาม' : 'จิ้มบนสนามจริง'}</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {myRgs.map((r) => {
                  const u = me.rearguards[r.zone as keyof typeof me.rearguards]!;
                  const isSel = selectedUnitZone === r.zone;
                  return (
                    <button
                      key={`bico-stand-${r.zone}`}
                      type="button"
                      onClick={() => setSelectedUnitZone(r.zone)}
                      className={`p-2 rounded-xl border flex flex-col items-center gap-1 cursor-pointer ${
                        isSel ? 'border-emerald-400 bg-emerald-950/60 ring-2 ring-emerald-400/50' : 'border-slate-700 bg-slate-950/75'
                      }`}
                    >
                      <CardView card={u.card} size="sm" selectionCardView />
                      <span className="text-[10px] font-bold truncate w-full text-center">{u.card.name}</span>
                      <span className="text-[9px] text-emerald-300">{r.shortLabel} {u.isRested ? '(Rest)' : '(Stand)'}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      );
      confirmDisabled = selectedSoulIndices.length !== 3 || (myRgs.length > 0 && !selectedUnitZone);
      confirmLabel = 'จ่าย CB(1) + SB(3) & Stand!';
      onConfirm = () =>
        onAction({
          type: 'DS_SKILL_CONFIRM',
          soulIndices: selectedSoulIndices,
          targetUnitZone: selectedUnitZone || undefined,
        });
      break;
    }

    case 'STEM_DEVIATE_BOOST_END': {
      title = 'สเต็มดีวิเอท•ดราก้อน — [AUTO][RC] หลังบูสต์';
      subtitle = 'COST[นำยูนิตนี้เข้าโซล] เลือกยูนิตของคุณ 1 ใบ ได้รับ [Power]+2,000 จนจบเทิร์น';
      body = (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ALL_UNIT_ZONES.map((z) => {
            if (z.zone === pending.boostedZone) return null;
            const u = z.zone === 'VC' ? me.vanguard : me.rearguards[z.zone as keyof typeof me.rearguards];
            if (!u) return null;
            const isSel = selectedUnitZone === z.zone;
            return (
              <button
                key={z.zone}
                type="button"
                onClick={() => setSelectedUnitZone(z.zone)}
                className={`p-2 rounded-xl border flex flex-col items-center gap-1 cursor-pointer ${
                  isSel ? 'border-amber-400 bg-amber-950/60 ring-2 ring-amber-400/50' : 'border-slate-700 bg-slate-950/75'
                }`}
              >
                <CardView card={u.card} size="sm" selectionCardView />
                <span className="text-[10px] font-bold truncate w-full text-center">{u.card.name}</span>
                <span className="text-[9px] text-amber-300">{z.label}</span>
              </button>
            );
          })}
        </div>
      );
      confirmDisabled = !selectedUnitZone;
      confirmLabel = 'เข้าโซล & +2,000 Power';
      onConfirm = () => onAction({ type: 'DS_SKILL_CONFIRM', targetUnitZone: selectedUnitZone || 'VC' });
      break;
    }

    case 'SALGON_ON_HIT_VG': {
      title = 'สตีมสกาล่า ซัลกอน — สกิลโจมตีฮิทแวนการ์ด';
      subtitle = 'เลือกการ์ดจากดรอปโซนของคุณไม่เกิน 2 ใบ นำเข้าสู่โซล';
      body = renderCardChoiceGrid(
        me.drop.map((card, idx) => ({ card, idx, eligible: true })),
        selectedDropIndices,
        (idx) => toggleIndex(selectedDropIndices, idx, 2, setSelectedDropIndices),
        'ดรอปโซนว่างเปล่า'
      );
      confirmLabel = `นำเข้าโซล (${selectedDropIndices.length}/2)`;
      onConfirm = () => onAction({ type: 'DS_SKILL_CONFIRM', dropIndices: selectedDropIndices });
      break;
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div className="relative w-full max-w-2xl rounded-3xl bg-gradient-to-b from-slate-900 via-purple-950/40 to-slate-950 border border-purple-500/60 p-5 text-white shadow-2xl flex flex-col gap-4 max-h-[88vh]">
        <div className="flex items-start justify-between gap-3 border-b border-purple-500/30 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/50 flex items-center justify-center text-purple-300 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base text-purple-200 truncate">{title}</h3>
              {subtitle && <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">{subtitle}</p>}
            </div>
          </div>
          {showCancel && (
            <button
              type="button"
              onClick={() => onAction({ type: 'DS_SKILL_CANCEL' })}
              className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white shrink-0 cursor-pointer"
              title="ข้าม / ยกเลิก"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto pr-1">{body}</div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800/80">
          {showCancel && (
            <button
              type="button"
              onClick={() => onAction({ type: 'DS_SKILL_CANCEL' })}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
            >
              {cancelLabel}
            </button>
          )}
          <button
            type="button"
            disabled={confirmDisabled}
            onClick={onConfirm}
            className="min-h-[40px] px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
