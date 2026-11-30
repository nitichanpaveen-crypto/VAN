import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Card, GameAction, PendingFieldRcCall, RoomState, UnitZone } from '../types/game';
import { CARD_DATABASE } from '../data/cards';
import { CardView } from './CardView';
import {
  calculateUnitPower,
  canUnitBoost,
  createPlantTokenCard,
  getAvailableDragontreeMarkers,
  getAvailablePlantTokens,
  getEmptyDragontreeMarkerZones,
  getTolpazEligibleRideDeckCards,
  hasDragontreeMarkerOnZone,
  isGranfiaName,
  isLianornName,
  isMaskOfHydragrum,
  isMystiarkHabitat,
  isProtectedFromOpponentChoice,
} from '../utils/gameLogic';
import { Check, Leaf, MapPin, Sparkles, X, Zap } from 'lucide-react';

const RC_ZONES: { zone: UnitZone; label: string; shortLabel: string }[] = [
  { zone: 'RC_FRONT_LEFT', label: 'แถวหน้า ซ้าย (FL)', shortLabel: 'หน้าซ้าย (FL)' },
  { zone: 'RC_FRONT_RIGHT', label: 'แถวหน้า ขวา (FR)', shortLabel: 'หน้าขวา (FR)' },
  { zone: 'RC_BACK_LEFT', label: 'แถวหลัง ซ้าย (BL)', shortLabel: 'หลังซ้าย (BL)' },
  { zone: 'RC_BACK_CENTER', label: 'แถวหลัง กลาง (BC)', shortLabel: 'หลังกลาง (BC)' },
  { zone: 'RC_BACK_RIGHT', label: 'แถวหลัง ขวา (BR)', shortLabel: 'หลังขวา (BR)' },
];

const BACK_RC_ZONES: UnitZone[] = ['RC_BACK_LEFT', 'RC_BACK_CENTER', 'RC_BACK_RIGHT'];

const ALL_UNIT_ZONES: { zone: UnitZone; label: string }[] = [
  { zone: 'VC', label: 'แวนการ์ด (VC)' },
  ...RC_ZONES.map((z) => ({ zone: z.zone, label: z.label })),
];

interface StoicheiaSkillsModalProps {
  roomState: RoomState;
  myPlayerId: string;
  onAction: (action: GameAction) => void;
  onPickRcOnField?: (req: PendingFieldRcCall) => void;
}

export const StoicheiaSkillsModal: React.FC<StoicheiaSkillsModalProps> = ({
  roomState,
  myPlayerId,
  onAction,
  onPickRcOnField,
}) => {
  const pending = roomState.pendingStoicheiaSkill;
  const me = roomState.players[myPlayerId];
  const oppId = roomState.playerOrder.find((id) => id !== myPlayerId) || '';
  const opp = roomState.players[oppId];

  const [selectedSoulIndices, setSelectedSoulIndices] = useState<number[]>([]);
  const [selectedDropIndex, setSelectedDropIndex] = useState<number | null>(null);
  const [selectedHandIndex, setSelectedHandIndex] = useState<number | null>(null);
  const [selectedTopIndex, setSelectedTopIndex] = useState<number | null>(null);
  const [selectedDeckIndex, setSelectedDeckIndex] = useState<number | null>(null);
  const [selectedDamageIndex, setSelectedDamageIndex] = useState<number | null>(null);
  const [selectedRcZone, setSelectedRcZone] = useState<UnitZone | null>(null);
  const [selectedRcZones, setSelectedRcZones] = useState<UnitZone[]>([]);
  const [selectedUnitZone, setSelectedUnitZone] = useState<UnitZone | null>(null);
  const [selectedUnitZones, setSelectedUnitZones] = useState<UnitZone[]>([]);
  const [selectedOppRcZone, setSelectedOppRcZone] = useState<UnitZone | null>(null);
  const [selectedRideDeckKeys, setSelectedRideDeckKeys] = useState<string[]>([]);
  const [lianornActMode, setLianornActMode] = useState<'CALL' | 'DISCARD'>('CALL');
  const [selectedRemoveTarget, setSelectedRemoveTarget] = useState<{
    source: 'HAND' | 'SOUL' | 'DROP';
    index: number;
  } | null>(null);
  const autoOpenedKeyRef = useRef<string | null>(null);

  const resetKey = pending
    ? `${pending.playerId}-${pending.kind}-${pending.zone || pending.sourceZone || ''}-${pending.topCards?.length || 0}`
    : 'none';

  useLayoutEffect(() => {
    setSelectedSoulIndices([]);
    setSelectedDropIndex(null);
    setSelectedHandIndex(null);
    setSelectedTopIndex(null);
    setSelectedDeckIndex(null);
    setSelectedDamageIndex(null);
    setSelectedRcZone(null);
    setSelectedRcZones([]);
    setSelectedUnitZone(null);
    setSelectedUnitZones([]);
    setSelectedOppRcZone(null);
    setSelectedRideDeckKeys([]);
    setLianornActMode('CALL');
    setSelectedRemoveTarget(null);
    autoOpenedKeyRef.current = null;

    if (!pending || pending.playerId !== myPlayerId || !me) return;

    const pZone = pending.zone || pending.sourceZone;
    const plantTokenCard = getAvailablePlantTokens(me)[0] || createPlantTokenCard();
    const emptyRcs = RC_ZONES.filter((r) => !me.rearguards[r.zone as keyof typeof me.rearguards]).map((r) => r.zone);

    if (pending.kind === 'ROROWA_G2_TOKEN') {
      if (!onPickRcOnField) {
        const firstRg = RC_ZONES.find((r) => Boolean(me.rearguards[r.zone as keyof typeof me.rearguards]))?.zone || null;
        setSelectedUnitZone(firstRg);
        setSelectedRcZones(firstRg ? [firstRg] : []);
      }
    } else if (pending.kind === 'ROSARIUM_PLACE') {
      if (!onPickRcOnField) {
        const firstOtherRg = RC_ZONES.find((r) => r.zone !== pZone && Boolean(me.rearguards[r.zone as keyof typeof me.rearguards]))?.zone || null;
        setSelectedUnitZone(firstOtherRg);
        setSelectedRcZones(firstOtherRg ? [firstOtherRg] : []);
      }
    } else if (pending.kind === 'RAPHAELOS_PLACE' || pending.kind === 'HORUHORU_ACT') {
      if (!onPickRcOnField) {
        const defaults = emptyRcs.slice(0, 2);
        const fallbackZones: UnitZone[] = ['RC_BACK_LEFT', 'RC_BACK_RIGHT'];
        setSelectedRcZones(defaults.length > 0 ? defaults : fallbackZones);
        if (pending.kind === 'HORUHORU_ACT') {
          const buffTarget = RC_ZONES.find((r) => r.zone !== pZone && Boolean(me.rearguards[r.zone as keyof typeof me.rearguards]))?.zone || defaults[0] || null;
          setSelectedUnitZone(buffTarget);
        }
      }
    } else if (pending.kind === 'ELMEDA_PLACE') {
      const eligible = getTolpazEligibleRideDeckCards(me);
      setSelectedRideDeckKeys(eligible.slice(0, 2).map((x) => `${x.source}:${x.index}`));
    } else if (pending.kind === 'ELMEDA_BUFF_PICK') {
      if (onPickRcOnField) {
        onPickRcOnField({
          title: 'เอลเมด้า — เลือกยูนิต 1 ใบรับ +5,000 Power',
          subtitle: 'แตะเลือกช่อง (VC) หรือ (RC) บนสนามจริงเพื่อรับ [Power]+5,000 จนจบเทิร์น',
          selectedCard: pending.card || null,
          allowVc: true,
          requireOccupied: true,
          emeraldHighlight: true,
          highlightVariant: 'BUFF',
          onSelectZone: (z) => onAction({ type: 'STO_SKILL_CONFIRM', targetUnitZone: z }),
        });
      } else {
        setSelectedUnitZone('VC');
      }
    } else if (pending.kind === 'SALVIA_PLACE') {
      if (onPickRcOnField) {
        onPickRcOnField({
          title: 'ซัลเวีย — คอลแพลนท์·โทเคน 1 ใบลงช่อง (RC)',
          subtitle: 'แตะเลือกช่องเรียร์การ์ด (RC) บนสนามจริงเพื่อคอล Plant Token (G0 / 5,000)',
          selectedCard: plantTokenCard,
          emeraldHighlight: true,
          highlightVariant: 'CALL',
          onSelectZone: (z) => onAction({ type: 'STO_SKILL_CONFIRM', targetRcZone: z }),
          onCancel: () => onAction({ type: 'STO_SKILL_CANCEL' }),
        });
      } else {
        setSelectedRcZone(emptyRcs[0] || 'RC_BACK_CENTER');
      }
    } else if (pending.kind === 'DEPS_ELI_MARKER') {
      const markedZones = RC_ZONES.filter((r) => hasDragontreeMarkerOnZone(me, r.zone)).map((r) => r.zone);
      if (onPickRcOnField) {
        onPickRcOnField({
          title: 'เดปส์·เอลี — วางมาร์คเกอร์พฤกษามังกร',
          subtitle: 'แตะเลือกช่อง (RC) บนสนามจริงที่ยังไม่มีมาร์คเกอร์เพื่อวางมาร์คเกอร์พฤกษามังกร',
          selectedCard: getAvailableDragontreeMarkers(me)[0] || CARD_DATABASE['marker-dragontree'] || pending.card || null,
          excludedZones: markedZones,
          emeraldHighlight: true,
          highlightVariant: 'MARKER',
          onSelectZone: (z) => onAction({ type: 'STO_SKILL_CONFIRM', targetRcZone: z }),
          onCancel: () => onAction({ type: 'STO_SKILL_CANCEL' }),
        });
      } else {
        setSelectedRcZone(getEmptyDragontreeMarkerZones(me)[0] || null);
      }
    } else if (pending.kind === 'DEPS_ELI_SEARCH' || pending.kind === 'DEPS_ELI_PLACE') {
      const mIdx = me.deck.findIndex((c) => isMaskOfHydragrum(c));
      setSelectedDeckIndex(mIdx !== -1 ? mIdx : null);
      if (!onPickRcOnField) {
        setSelectedRcZone(getEmptyDragontreeMarkerZones(me)[0] || null);
      }
    } else if (
      pending.kind === 'DIANTHA_PLACE' ||
      pending.kind === 'FESTOSO_PLACE' ||
      pending.kind === 'MYSTIARK_HABITAT_ORDER' ||
      pending.kind === 'LIANORN_G3_ACT'
    ) {
      if (!onPickRcOnField) {
        setSelectedRcZone(emptyRcs[0] || 'RC_FRONT_LEFT');
      }
    } else if (pending.kind === 'ELENTIS_EOT') {
      const firstFaceDown = me.damage.findIndex((d) => !d.isFaceUp);
      setSelectedDamageIndex(firstFaceDown !== -1 ? firstFaceDown : null);
    } else if (pending.kind === 'LIANORN_G3_STAND_END') {
      if (!onPickRcOnField) {
        const restedBack = BACK_RC_ZONES.filter((z) => Boolean(me.rearguards[z as keyof typeof me.rearguards]?.isRested));
        setSelectedUnitZones(restedBack.slice(0, 2));
      }
    } else if (pending.kind === 'LIANORN_MASQUES_ATTACK') {
      if (!onPickRcOnField) {
        const vg = me.vanguard;
        const already = new Set<UnitZone>(roomState.currentAttack?.boostZones || []);
        const eligible = BACK_RC_ZONES.filter((z) => {
          const u = me.rearguards[z as keyof typeof me.rearguards];
          return !already.has(z) && Boolean(u && !u.isRested && vg && canUnitBoost(u, vg, me));
        });
        const slotsLeft = Math.max(0, 3 - already.size);
        setSelectedUnitZones(eligible.slice(0, slotsLeft));
      }
    } else if (pending.kind === 'LIANORN_MASQUES_STAND_END') {
      if (!onPickRcOnField) {
        const restedRgs = RC_ZONES.map((r) => r.zone).filter((z) => Boolean(me.rearguards[z as keyof typeof me.rearguards]?.isRested));
        setSelectedUnitZones(restedRgs.slice(0, 2));
      }
    } else if (pending.kind === 'LIANORN_VIVACE_STAND_END') {
      if (!onPickRcOnField) {
        const restedAll = ALL_UNIT_ZONES.map((z) => z.zone).filter((z) => {
          const u = z === 'VC' ? me.vanguard : me.rearguards[z as keyof typeof me.rearguards];
          return Boolean(u?.isRested);
        });
        setSelectedUnitZones(restedAll.slice(0, 3));
      }
    } else if (pending.kind === 'ROSARIUM_ATTACK') {
      const otherBackRgs = BACK_RC_ZONES.filter((z) => z !== pZone && Boolean(me.rearguards[z as keyof typeof me.rearguards]));
      if (onPickRcOnField && otherBackRgs.length > 0) {
        onPickRcOnField({
          title: 'โรซาเรียม·แฟรี่ — เลือกยูนิตแถวหลังเพื่อรับ Power ของใบนั้น',
          subtitle: 'แตะเลือกช่องแถวหลัง (RC) บนสนามจริงอีกใบเพื่อรับ Power เพิ่มจนจบการต่อสู้',
          selectedCard: pending.card || null,
          allowedZones: otherBackRgs,
          requireOccupied: true,
          emeraldHighlight: true,
          highlightVariant: 'BUFF',
          onSelectZone: (z) => onAction({ type: 'STO_SKILL_CONFIRM', targetUnitZone: z }),
          onCancel: () => onAction({ type: 'STO_SKILL_CANCEL' }),
        });
      } else {
        setSelectedUnitZone(otherBackRgs[0] || null);
      }
    } else if (pending.kind === 'ALANA_BOOST_END') {
      const boostOrigin = pending.boostedZone || pZone;
      if (onPickRcOnField) {
        onPickRcOnField({
          title: 'อลานา — นำเข้าโซล & เลือกยูนิต 1 ใบรับ +2,000 Power',
          subtitle: 'แตะเลือกช่อง (VC) หรือ (RC) บนสนามจริงเพื่อรับ [Power]+2,000 จนจบเทิร์น',
          selectedCard: pending.card || null,
          allowVc: true,
          requireOccupied: true,
          excludedZones: boostOrigin ? [boostOrigin] : undefined,
          emeraldHighlight: true,
          highlightVariant: 'BUFF',
          onSelectZone: (z) => onAction({ type: 'STO_SKILL_CONFIRM', targetUnitZone: z }),
          onCancel: () => onAction({ type: 'STO_SKILL_CANCEL' }),
        });
      } else {
        setSelectedUnitZone('VC');
      }
    }
  }, [resetKey, Boolean(onPickRcOnField)]);

  const openStoSequentialZones = (
    alreadyPicked: UnitZone[],
    maxSlots: number,
    opts: {
      title: string;
      subtitle: string;
      selectedCard?: Card | null;
      allowVc?: boolean;
      allowedZones?: UnitZone[];
      excludedZones?: UnitZone[];
      requireOccupied?: boolean;
      highlightVariant?: 'CALL' | 'RETIRE' | 'MARKER' | 'BUFF' | 'STAND';
      onUpdate: (zones: UnitZone[]) => void;
    }
  ) => {
    if (!onPickRcOnField || maxSlots <= 0 || alreadyPicked.length >= maxSlots) return;
    onPickRcOnField({
      title: `${opts.title} (${alreadyPicked.length + 1}/${maxSlots})`,
      subtitle: opts.subtitle,
      selectedCard: opts.selectedCard ?? null,
      allowVc: opts.allowVc,
      allowedZones: opts.allowedZones,
      excludedZones: [...(opts.excludedZones || []), ...alreadyPicked],
      requireOccupied: opts.requireOccupied,
      emeraldHighlight: true,
      highlightVariant: opts.highlightVariant || 'CALL',
      onSelectZone: (zone) => {
        const next = [...alreadyPicked, zone];
        opts.onUpdate(next);
        if (next.length < maxSlots) {
          openStoSequentialZones(next, maxSlots, opts);
        }
      },
      onCancel: () => {},
    });
  };

  useEffect(() => {
    if (!pending || pending.playerId !== myPlayerId || !me || !onPickRcOnField) return;
    if (roomState.pendingCostPrompt?.playerId === myPlayerId) return;

    const pZoneVal = pending.zone || pending.sourceZone;
    const tokenCard = getAvailablePlantTokens(me)[0] || createPlantTokenCard();

    if (pending.kind === 'ROROWA_G2_TOKEN' || pending.kind === 'ROSARIUM_PLACE') {
      const isRosarium = pending.kind === 'ROSARIUM_PLACE';
      const eligibleRetires = RC_ZONES.filter(
        (r) => !(isRosarium && pZoneVal === r.zone) && Boolean(me.rearguards[r.zone as keyof typeof me.rearguards])
      ).map((r) => r.zone);
      const key = `${resetKey}:retire_token`;
      if (autoOpenedKeyRef.current === key || selectedUnitZone || eligibleRetires.length === 0) return;
      autoOpenedKeyRef.current = key;
      onPickRcOnField({
        title: 'ขั้นตอนที่ 1: เลือกเรียร์การ์ดที่จะรีไทร์',
        subtitle: 'แตะเลือกเรียร์การ์ดบนสนามจริง (ไฮไลต์สีเขียว) จากนั้นเลือกช่องคอลโทเคน',
        selectedCard: pending.card || null,
        allowedZones: eligibleRetires,
        requireOccupied: true,
        emeraldHighlight: true,
        highlightVariant: 'RETIRE',
        onSelectZone: (z) => {
          setSelectedUnitZone(z);
          openStoSequentialZones([], 2, {
            title: 'ขั้นตอนที่ 2: คอล แพลนท์·โทเคน',
            subtitle: 'แตะเลือกช่อง (RC) บนสนามสำหรับคอล แพลนท์·โทเคน (สูงสุด 2 ช่อง)',
            selectedCard: tokenCard,
            highlightVariant: 'CALL',
            onUpdate: setSelectedRcZones,
          });
        },
        onCancel: () => {},
      });
    } else if (pending.kind === 'RAPHAELOS_PLACE') {
      const key = `${resetKey}:raphaelos`;
      if (autoOpenedKeyRef.current === key || selectedRcZones.length > 0) return;
      autoOpenedKeyRef.current = key;
      openStoSequentialZones([], 2, {
        title: 'ราฟีรอส — คอล แพลนท์·โทเคน',
        subtitle: 'แตะเลือกช่อง (RC) บนสนามสำหรับคอล แพลนท์·โทเคน (สูงสุด 2 ช่อง)',
        selectedCard: tokenCard,
        highlightVariant: 'CALL',
        onUpdate: setSelectedRcZones,
      });
    } else if (pending.kind === 'HORUHORU_ACT') {
      const key = `${resetKey}:horuhoru`;
      if (autoOpenedKeyRef.current === key || selectedRcZones.length > 0) return;
      autoOpenedKeyRef.current = key;
      openStoSequentialZones([], 2, {
        title: 'เห็ดโฮรุโฮรุ — คอล แพลนท์·โทเคน',
        subtitle: 'แตะเลือกช่อง (RC) บนสนามสำหรับคอล แพลนท์·โทเคน (สูงสุด 2 ช่อง)',
        selectedCard: tokenCard,
        highlightVariant: 'CALL',
        onUpdate: setSelectedRcZones,
      });
    } else if (pending.kind === 'DEPS_ELI_PLACE') {
      if (selectedSoulIndices.length !== 1) return;
      const emptyMarkerZs = getEmptyDragontreeMarkerZones(me);
      const key = `${resetKey}:deps_eli_marker`;
      if (
        autoOpenedKeyRef.current === key ||
        selectedRcZone ||
        emptyMarkerZs.length === 0 ||
        getAvailableDragontreeMarkers(me).length === 0
      ) {
        return;
      }
      autoOpenedKeyRef.current = key;
      const markedZones = RC_ZONES.filter((r) => hasDragontreeMarkerOnZone(me, r.zone)).map((r) => r.zone);
      onPickRcOnField({
        title: 'เดปส์·เอลี — วางมาร์คเกอร์พฤกษามังกร',
        subtitle: 'แตะเลือกช่อง (RC) ที่ยังไม่มีมาร์คเกอร์บนสนามจริง',
        selectedCard: getAvailableDragontreeMarkers(me)[0] || pending.card || null,
        excludedZones: markedZones,
        emeraldHighlight: true,
        highlightVariant: 'MARKER',
        onSelectZone: (z) => setSelectedRcZone(z),
        onCancel: () => {},
      });
    } else if (pending.kind === 'LIANORN_G3_STAND_END') {
      const eligible = BACK_RC_ZONES.filter((z) => Boolean(me.rearguards[z as keyof typeof me.rearguards]));
      const key = `${resetKey}:lianorn_g3_stand`;
      if (autoOpenedKeyRef.current === key || selectedUnitZones.length > 0 || eligible.length === 0) return;
      autoOpenedKeyRef.current = key;
      openStoSequentialZones([], Math.min(2, eligible.length), {
        title: 'เลียร์นอร์น — Stand แถวหลัง',
        subtitle: 'แตะเลือกเรียร์การ์ดแถวหลังบนสนามเพื่อ [Stand] (สูงสุด 2 ใบ)',
        allowedZones: eligible,
        requireOccupied: true,
        highlightVariant: 'STAND',
        onUpdate: setSelectedUnitZones,
      });
    } else if (pending.kind === 'LIANORN_MASQUES_STAND_END') {
      const eligible = RC_ZONES.map((r) => r.zone).filter((z) => Boolean(me.rearguards[z as keyof typeof me.rearguards]));
      const key = `${resetKey}:lianorn_m_stand`;
      if (autoOpenedKeyRef.current === key || selectedUnitZones.length > 0 || eligible.length === 0) return;
      autoOpenedKeyRef.current = key;
      openStoSequentialZones([], Math.min(2, eligible.length), {
        title: 'เลียร์นอร์น·มาสก์ส — Stand เรียร์การ์ด',
        subtitle: 'แตะเลือกเรียร์การ์ดบนสนามเพื่อ [Stand] (สูงสุด 2 ใบ)',
        allowedZones: eligible,
        requireOccupied: true,
        highlightVariant: 'STAND',
        onUpdate: setSelectedUnitZones,
      });
    } else if (pending.kind === 'LIANORN_VIVACE_STAND_END') {
      const eligible = ALL_UNIT_ZONES.map((z) => z.zone).filter((z) => {
        const u = z === 'VC' ? me.vanguard : me.rearguards[z as keyof typeof me.rearguards];
        return Boolean(u);
      });
      const key = `${resetKey}:lianorn_v_stand`;
      if (autoOpenedKeyRef.current === key || selectedUnitZones.length > 0 || eligible.length === 0) return;
      autoOpenedKeyRef.current = key;
      openStoSequentialZones([], Math.min(3, eligible.length), {
        title: 'เลียร์นอร์น·วิวาเช่ — Stand ยูนิต',
        subtitle: 'แตะเลือก (VC) หรือ (RC) บนสนามเพื่อ [Stand] (สูงสุด 3 ใบ)',
        allowVc: true,
        allowedZones: eligible,
        requireOccupied: true,
        highlightVariant: 'STAND',
        onUpdate: setSelectedUnitZones,
      });
    } else if (pending.kind === 'LIANORN_MASQUES_ATTACK') {
      const vg = me.vanguard;
      const already = new Set<UnitZone>(roomState.currentAttack?.boostZones || []);
      const eligible = BACK_RC_ZONES.filter((z) => {
        const u = me.rearguards[z as keyof typeof me.rearguards];
        return !already.has(z) && Boolean(u && !u.isRested && vg && canUnitBoost(u, vg, me));
      });
      const maxMore = Math.max(0, 3 - already.size);
      const key = `${resetKey}:lianorn_m_atk`;
      if (autoOpenedKeyRef.current === key || selectedUnitZones.length > 0 || maxMore === 0 || eligible.length === 0) {
        return;
      }
      autoOpenedKeyRef.current = key;
      openStoSequentialZones([], Math.min(maxMore, eligible.length), {
        title: 'เลียร์นอร์น·มาสก์ส — เลือกยูนิตแถวหลังร่วมบูสต์',
        subtitle: 'แตะเลือกยูนิตแถวหลังบนสนามเพื่อร่วมบูสต์กับ VG',
        allowedZones: eligible,
        requireOccupied: true,
        highlightVariant: 'BUFF',
        onUpdate: setSelectedUnitZones,
      });
    } else if (pending.kind === 'LIANORN_MASQUES_ACT') {
      if (!selectedRemoveTarget) return;
      const oppTargets = opp
        ? RC_ZONES.filter(
            (r) => Boolean(opp.rearguards[r.zone as keyof typeof opp.rearguards]) && !isProtectedFromOpponentChoice(opp, r.zone)
          ).map((r) => r.zone)
        : [];
      const key = `${resetKey}:lianorn_m_retire`;
      if (autoOpenedKeyRef.current === key || selectedOppRcZone || oppTargets.length === 0) return;
      autoOpenedKeyRef.current = key;
      onPickRcOnField({
        title: 'เลียร์นอร์น·มาสก์ส — เลือกรีไทร์ RG คู่แข่ง',
        subtitle: 'แตะเลือกช่อง (RC) ของคู่แข่งบนสนามจริงเพื่อรีไทร์ (1 ใบ)',
        selectedCard: pending.card || null,
        allowedZones: oppTargets,
        requireOccupied: true,
        targetSide: 'OPPONENT',
        emeraldHighlight: true,
        highlightVariant: 'RETIRE',
        onSelectZone: (z) => setSelectedOppRcZone(z),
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
    lianornActMode,
    selectedUnitZone,
    selectedRcZone,
    selectedRcZones.length,
    selectedUnitZones.length,
    selectedOppRcZone,
  ]);

  if (!pending || pending.playerId !== myPlayerId || !me) return null;
  if (roomState.pendingCostPrompt?.playerId === myPlayerId) return null;
  if (pending.kind === 'DEPS_ELI_COST') return null;

  const pZone = pending.zone || pending.sourceZone;

  if (onPickRcOnField) {
    if (pending.kind === 'ELMEDA_BUFF_PICK' || pending.kind === 'SALVIA_PLACE' || pending.kind === 'ALANA_BOOST_END') {
      return null;
    }
    if (pending.kind === 'DEPS_ELI_MARKER' && getEmptyDragontreeMarkerZones(me).length > 0) {
      return null;
    }
    if (
      pending.kind === 'ROSARIUM_ATTACK' &&
      BACK_RC_ZONES.some((z) => z !== pZone && Boolean(me.rearguards[z as keyof typeof me.rearguards]))
    ) {
      return null;
    }
  }

  const getRcZoneLabel = (z: UnitZone | null): string => {
    if (!z) return 'ยังไม่ได้เลือกช่อง';
    if (z === 'VC') return 'แวนการ์ด (VC)';
    return RC_ZONES.find((r) => r.zone === z)?.label || z.replace('RC_', '');
  };

  const toggleZoneInList = (list: UnitZone[], zone: UnitZone, max: number, setter: (v: UnitZone[]) => void) => {
    if (list.includes(zone)) {
      setter(list.filter((z) => z !== zone));
    } else if (list.length < max) {
      setter([...list, zone]);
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
              className={`relative flex flex-col items-center p-1.5 rounded-xl border transition-all duration-150 cursor-pointer ${
                isSel
                  ? 'border-emerald-400 bg-emerald-950/60 ring-2 ring-emerald-400/50'
                  : 'border-slate-700/80 bg-slate-950/75 hover:border-emerald-400/60'
              }`}
            >
              <CardView card={card} size="sm" selectionCardView />
              <span className="text-[10px] font-bold text-slate-100 mt-1 truncate w-full text-center">
                {card.name}
              </span>
              <span className="text-[9px] text-slate-400 tabular-nums">
                G{card.grade}
                {card.triggerType ? ` · ${card.triggerType}` : ''}
              </span>
              {badge && (
                <span className="mt-0.5 text-[8px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                  {badge}
                </span>
              )}
              {isSel && (
                <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shadow">
                  <Check className="w-3 h-3" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  const renderSingleFieldPicker = (
    selected: UnitZone | null,
    onSelect: (z: UnitZone) => void,
    options: {
      label: string;
      bannerTitle: string;
      bannerSubtitle: string;
      selectedCard?: Card | null;
      allowedZones?: UnitZone[];
      excludedZones?: UnitZone[];
      allowVc?: boolean;
      requireOccupied?: boolean;
      targetSide?: 'SELF' | 'OPPONENT';
      highlightVariant?: 'CALL' | 'RETIRE' | 'MARKER' | 'BUFF' | 'STAND';
      buttonText?: string;
    }
  ) => {
    const owner = options.targetSide === 'OPPONENT' ? opp : me;
    const occ = selected
      ? selected === 'VC'
        ? owner?.vanguard
        : owner?.rearguards[selected as keyof typeof owner.rearguards]
      : null;

    return (
      <div className="p-3 rounded-2xl bg-slate-950/75 border border-emerald-500/35 space-y-2">
        <div className="text-xs font-bold text-emerald-200">{options.label}</div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="min-w-0 text-xs">
            <div className="font-bold text-white flex items-center gap-1.5 flex-wrap">
              <span className={selected ? 'text-emerald-300' : 'text-amber-300'}>
                {getRcZoneLabel(selected)}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 truncate mt-0.5">
              {selected
                ? occ
                  ? `${options.highlightVariant === 'RETIRE' ? 'เป้าหมาย' : 'จะทับ/เลือก'}: ${occ.card.name}`
                  : 'ช่องว่างบนสนาม'
                : 'แตะเลือกช่องบนสนามจริง (ไฮไลต์สีเขียว)'}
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
                  allowVc: options.allowVc,
                  requireOccupied: options.requireOccupied,
                  targetSide: options.targetSide,
                  emeraldHighlight: true,
                  highlightVariant: options.highlightVariant || 'CALL',
                  onSelectZone: (z) => onSelect(z),
                  onCancel: () => {},
                })
              }
              className="min-h-[40px] px-3.5 py-2 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-all duration-150 bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 shadow-md"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{options.buttonText || (selected ? 'เปลี่ยนช่องบนสนาม' : 'เลือกช่องบนสนามจริง')}</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  const renderMultiRcChipGrid = (
    zonesList: { zone: UnitZone; label: string }[],
    selectedList: UnitZone[],
    maxSelect: number,
    onToggle: (z: UnitZone) => void,
    options?: {
      tokenPreviewCard?: Card | null;
      requireOccupied?: boolean;
      excludedZones?: UnitZone[];
      badgeResolver?: (z: UnitZone) => string | undefined;
    }
  ) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      {zonesList.map((z) => {
        if (options?.excludedZones?.includes(z.zone)) return null;
        const unit = z.zone === 'VC' ? me.vanguard : me.rearguards[z.zone as keyof typeof me.rearguards];
        if (options?.requireOccupied && !unit) return null;
        const isSel = selectedList.includes(z.zone);
        const badge = options?.badgeResolver?.(z.zone);
        return (
          <button
            key={z.zone}
            type="button"
            onClick={() => onToggle(z.zone)}
            className={`p-2 rounded-xl border text-left transition-all duration-150 flex flex-col gap-1 cursor-pointer ${
              isSel
                ? 'border-emerald-400 bg-emerald-950/65 ring-2 ring-emerald-400/50 text-emerald-100'
                : 'border-slate-700 bg-slate-950/80 hover:border-emerald-400/60 text-slate-300'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] font-bold">{z.label}</span>
              {isSel && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
            </div>
            <span className="text-[10px] text-slate-400 truncate">
              {unit ? `${unit.card.name}${unit.isRested ? ' (Rest)' : ''}` : 'ช่องว่าง'}
            </span>
            {badge && <span className="text-[9px] text-emerald-300 font-semibold">{badge}</span>}
          </button>
        );
      })}
      {onPickRcOnField && selectedList.length < maxSelect && (
        <button
          type="button"
            onClick={() =>
            onPickRcOnField({
              title: `เลือกช่องบนสนาม (${selectedList.length}/${maxSelect})`,
              subtitle: 'แตะเลือกช่องบนสนามจริงที่มีไฮไลต์สีเขียว',
              selectedCard: options?.tokenPreviewCard ?? null,
              excludedZones: [...(options?.excludedZones || []), ...selectedList],
              allowVc: zonesList.some((z) => z.zone === 'VC'),
              allowedZones: zonesList.map((z) => z.zone),
              requireOccupied: options?.requireOccupied,
              emeraldHighlight: true,
              highlightVariant: options?.requireOccupied ? 'BUFF' : 'CALL',
              onSelectZone: (z) => onToggle(z),
              onCancel: () => {},
            })
          }
          className="p-2 rounded-xl border border-dashed border-emerald-400/70 bg-emerald-950/35 hover:bg-emerald-900/45 text-emerald-200 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors duration-150"
        >
          <MapPin className="w-4 h-4 text-emerald-400" />
          <span className="text-[11px] font-bold">จิ้มเลือกบนสนาม</span>
        </button>
      )}
    </div>
  );

  const vgGrade = me.vanguard?.card.grade ?? 3;
  const plantTokenCard = getAvailablePlantTokens(me)[0] || createPlantTokenCard();
  const plantTokenReserveCount = getAvailablePlantTokens(me).length;

  let title = pending.card?.name || pending.orderCard?.name || 'Stoicheia Skill';
  let subtitle = '';
  let body: React.ReactNode = null;
  let confirmLabel = 'ยืนยันใช้สกิล';
  let confirmDisabled = false;
  let showCancel = true;
  let cancelLabel = 'ข้าม / ยกเลิก';
  let onConfirm = () => {};

  switch (pending.kind) {
    case 'ROROWA_G1_TOKEN': {
      const bcOccupied = me.rearguards.RC_BACK_CENTER;
      title = 'การเริ่มต้นอันเบิกบาน โรโรวา — [AUTO] ถูกไรด์ทับ';
      subtitle = 'คอล "แพลนท์·โทเคน" 1 ใบลงช่องเรียร์การ์ดแถวหลังตรงกลาง (BC)';
      body = (
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-950/80 border border-emerald-500/35">
            <CardView card={plantTokenCard} size="sm" selectionCardView />
            <div className="text-xs space-y-1">
              <div className="font-bold text-emerald-300">แพลนท์·โทเคน (Plant Token)</div>
              <div className="text-slate-300 tabular-nums">G0 · Power 5,000 · คงเหลือใต้ Ride Deck {plantTokenReserveCount} ใบ</div>
              {bcOccupied && (
                <div className="text-amber-300 text-[11px]">
                  ช่องหลังกลางมี {bcOccupied.card.name} อยู่ (จะถูกทับ)
                </div>
              )}
            </div>
          </div>
        </div>
      );
      confirmLabel = 'คอล แพลนท์·โทเคน ลงหลังกลาง (BC)';
      onConfirm = () => onAction({ type: 'STO_SKILL_CONFIRM', confirm: true, targetRcZone: 'RC_BACK_CENTER' });
      break;
    }

    case 'ROROWA_G2_TOKEN':
    case 'ROSARIUM_PLACE': {
      const isRosarium = pending.kind === 'ROSARIUM_PLACE';
      const excludedForRetire = isRosarium && pZone ? [pZone] : undefined;
      const eligibleRetires = RC_ZONES.filter(
        (r) => !excludedForRetire?.includes(r.zone) && Boolean(me.rearguards[r.zone as keyof typeof me.rearguards])
      );
      title = isRosarium
        ? `${pending.card?.name || 'โรซาเรียม·แฟรี่'} — [AUTO][RC] ลงสนาม`
        : `${pending.card?.name || 'โรโรวา G2'} — [AUTO] ถูกไรด์ทับ`;
      subtitle = isRosarium
        ? 'รีไทร์เรียร์การ์ดใบอื่น 1 ใบ ➔ คอล "แพลนท์·โทเคน" ไม่เกิน 2 ใบ'
        : 'รีไทร์เรียร์การ์ดของคุณ 1 ใบ ➔ คอล "แพลนท์·โทเคน" ไม่เกิน 2 ใบ';
      body = (
        <div className="space-y-3">
          {renderSingleFieldPicker(selectedUnitZone, (z) => {
            setSelectedUnitZone(z);
            setSelectedRcZones((prev) => (prev.length === 0 ? [z] : prev));
          }, {
            label: '1. เลือกเรียร์การ์ดของคุณ 1 ใบที่จะรีไทร์',
            bannerTitle: 'ขั้นตอนที่ 1: เลือกเรียร์การ์ดที่จะรีไทร์',
            bannerSubtitle: 'แตะเลือกเรียร์การ์ดบนสนามจริง (ไฮไลต์สีเขียว)',
            selectedCard: pending.card || null,
            allowedZones: eligibleRetires.map((r) => r.zone),
            requireOccupied: true,
            highlightVariant: 'RETIRE',
            buttonText: 'เลือกการ์ดรีไทร์บนสนาม',
          })}

          <div className="p-3 rounded-2xl bg-slate-950/75 border border-emerald-500/35 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-200 tabular-nums">
              <span>2. เลือกช่อง (RC) คอล แพลนท์·โทเคน (สูงสุด 2 ช่อง: {selectedRcZones.length}/2)</span>
              {selectedRcZones.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedRcZones([])}
                  className="text-[11px] text-slate-400 hover:text-white underline cursor-pointer"
                >
                  ล้างช่องที่เลือก
                </button>
              )}
            </div>
            {renderMultiRcChipGrid(
              RC_ZONES,
              selectedRcZones,
              2,
              (z) => toggleZoneInList(selectedRcZones, z, 2, setSelectedRcZones),
              {
                tokenPreviewCard: plantTokenCard,
                badgeResolver: (z) => (z === selectedUnitZone ? 'ว่างหลังรีไทร์' : undefined),
              }
            )}
          </div>
        </div>
      );
      confirmDisabled = !selectedUnitZone || selectedRcZones.length === 0;
      confirmLabel = `รีไทร์ & คอลโทเคน (${selectedRcZones.length}/2)`;
      onConfirm = () =>
        onAction({
          type: 'STO_SKILL_CONFIRM',
          targetUnitZone: selectedUnitZone || undefined,
          targetRcZones: selectedRcZones,
        });
      break;
    }

    case 'BLACK_TEARS_VC': {
      title = `${pending.card?.name || 'มังกรกระดูกน้ำตาทมิฬ'} — [AUTO][V] โจมตี`;
      subtitle = 'เลือก Normal Order 1 ใบจากดรอปโซน นำขึ้นมือ';
      body = renderCardChoiceGrid(
        me.drop.map((card, idx) => ({
          card,
          idx,
          eligible: card.cardType === 'NORMAL_ORDER' || card.cardType === 'ORDER',
        })),
        selectedDropIndex !== null ? [selectedDropIndex] : [],
        (idx) => setSelectedDropIndex(selectedDropIndex === idx ? null : idx),
        'ไม่มี Normal Order ในดรอปโซน'
      );
      confirmDisabled = selectedDropIndex === null;
      confirmLabel = 'นำ Order ขึ้นมือ';
      onConfirm = () =>
        onAction({
          type: 'STO_SKILL_CONFIRM',
          dropIndex: selectedDropIndex !== null ? selectedDropIndex : undefined,
        });
      break;
    }

    case 'ELMEDA_PLACE': {
      const eligible = getTolpazEligibleRideDeckCards(me);
      title = `${pending.card?.name || 'เอลเมด้า'} — [AUTO][RC] ลงสนาม`;
      subtitle = 'คืนการ์ดจากโซล/ดรอปที่มีสัญลักษณ์ Ride Deck 2 ใบกลับ Ride Deck ➔ SC(2) และเลือกยูนิต 1 ใบ +5,000 Power';
      body = (
        <div className="space-y-2.5">
          <div className="text-xs font-bold text-emerald-200 tabular-nums">
            เลือกการ์ดดั้งเดิมจาก Ride Deck ที่จะคืน ({selectedRideDeckKeys.length}/2 ใบ)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-60 overflow-y-auto p-1">
            {eligible.map((item) => {
              const key = `${item.source}:${item.index}`;
              const isSel = selectedRideDeckKeys.includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    if (isSel) {
                      setSelectedRideDeckKeys(selectedRideDeckKeys.filter((k) => k !== key));
                    } else if (selectedRideDeckKeys.length < 2) {
                      setSelectedRideDeckKeys([...selectedRideDeckKeys, key]);
                    }
                  }}
                  className={`p-2 rounded-xl border flex flex-col items-center gap-1 cursor-pointer transition-all duration-150 ${
                    isSel
                      ? 'border-emerald-400 bg-emerald-950/60 ring-2 ring-emerald-400/50'
                      : 'border-slate-700 bg-slate-950/75 hover:border-emerald-400/60'
                  }`}
                >
                  <CardView card={item.card} size="sm" selectionCardView />
                  <span className="text-[10px] font-bold text-white truncate w-full text-center">{item.card.name}</span>
                  <span className="text-[9px] text-emerald-300 tabular-nums">
                    {item.source} · G{item.card.grade}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      );
      confirmDisabled = selectedRideDeckKeys.length < 2;
      confirmLabel = `คืน Ride Deck (${selectedRideDeckKeys.length}/2) & SC(2)`;
      onConfirm = () => {
        const rideDeckPickSources = selectedRideDeckKeys.map((k) => {
          const [source, idxStr] = k.split(':');
          return { source: source as 'SOUL' | 'DROP', index: Number(idxStr) };
        });
        onAction({ type: 'STO_SKILL_CONFIRM', rideDeckPickSources });
      };
      break;
    }

    case 'ELMEDA_BUFF_PICK': {
      title = `${pending.card?.name || 'เอลเมด้า'} — เลือกยูนิต 1 ใบรับ +5,000 Power`;
      subtitle = 'เลือกยูนิตบน (VC) หรือ (RC) ของคุณ 1 ใบ';
      showCancel = false;
      body = renderSingleFieldPicker(selectedUnitZone, setSelectedUnitZone, {
        label: 'เลือกยูนิตที่ต้องการรับ +5,000 Power',
        bannerTitle: 'เลือกยูนิตบนสนามรับ +5,000 Power',
        bannerSubtitle: 'แตะเลือกช่อง (VC) หรือ (RC) บนสนามจริง',
        selectedCard: pending.card || null,
        allowVc: true,
        requireOccupied: true,
        highlightVariant: 'BUFF',
      });
      confirmDisabled = !selectedUnitZone;
      confirmLabel = 'มอบ [Power]+5,000';
      onConfirm = () => onAction({ type: 'STO_SKILL_CONFIRM', targetUnitZone: selectedUnitZone || 'VC' });
      break;
    }

    case 'DIANTHA_PLACE': {
      title = `${pending.card?.name || 'ไดอันธา'} — [AUTO][RC] ลงสนาม`;
      subtitle = 'COST[CB(1)] เลือก Normal Unit/Trigger G≤3 จากดรอปโซน 1 ใบ แล้วเลือกช่อง (RC) บนสนามเพื่อคอล';
      body = (
        <div className="space-y-3">
          <div>
            <div className="text-xs font-bold text-emerald-200 mb-1.5">เลือกการ์ด G3 หรือต่ำกว่าจากดรอปโซน</div>
            {renderCardChoiceGrid(
              me.drop.map((card, idx) => ({
                card,
                idx,
                eligible:
                  !card.cardType.includes('ORDER') &&
                  card.cardType !== 'CREST' &&
                  card.cardType !== 'G_UNIT' &&
                  card.cardType !== 'MARKER' &&
                  card.grade <= 3,
              })),
              selectedDropIndex !== null ? [selectedDropIndex] : [],
              (idx) => setSelectedDropIndex(selectedDropIndex === idx ? null : idx),
              'ไม่มียูนิตเกรด 3 หรือต่ำกว่าในดรอปโซน'
            )}
          </div>
          {!onPickRcOnField && selectedDropIndex !== null && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {RC_ZONES.map((r) => (
                <button
                  key={`diantha-rc-${r.zone}`}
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
      confirmDisabled = selectedDropIndex === null || (!onPickRcOnField && !selectedRcZone);
      confirmLabel = onPickRcOnField ? 'จ่าย CB(1) & เลือกช่อง RC บนสนาม' : 'จ่าย CB(1) & คอลจากดรอป';
      onConfirm = () => {
        if (onPickRcOnField && selectedDropIndex !== null) {
          const pickedCard = me.drop[selectedDropIndex] || null;
          onPickRcOnField({
            title: 'ไดอันธา — เลือกช่อง (RC) บนสนาม',
            subtitle: 'แตะเลือกช่อง (RC) บนสนามจริงเพื่อคอลยูนิตที่เลือกจากดรอปโซน',
            selectedCard: pickedCard,
            emeraldHighlight: true,
            highlightVariant: 'CALL',
            onSelectZone: (z) =>
              onAction({
                type: 'STO_SKILL_CONFIRM',
                dropIndex: selectedDropIndex,
                targetRcZone: z,
              }),
            onCancel: () => {},
          });
          return;
        }
        onAction({
          type: 'STO_SKILL_CONFIRM',
          dropIndex: selectedDropIndex !== null ? selectedDropIndex : undefined,
          targetRcZone: selectedRcZone || undefined,
        });
      };
      break;
    }

    case 'SALVIA_PLACE': {
      title = `${pending.card?.name || 'ซัลเวีย'} — [AUTO][RC] ลงสนาม`;
      subtitle = 'เลือกคอล "แพลนท์·โทเคน" 1 ใบลงช่อง (RC)';
      body = renderSingleFieldPicker(selectedRcZone, setSelectedRcZone, {
        label: 'เลือกช่อง (RC) บนสนามสำหรับคอล แพลนท์·โทเคน',
        bannerTitle: 'คอล แพลนท์·โทเคน ลงช่อง (RC)',
        bannerSubtitle: 'แตะเลือกช่อง (RC) บนสนามจริง',
        selectedCard: plantTokenCard,
        highlightVariant: 'CALL',
      });
      confirmDisabled = !selectedRcZone;
      confirmLabel = 'คอล แพลนท์·โทเคน 1 ใบ';
      onConfirm = () => onAction({ type: 'STO_SKILL_CONFIRM', targetRcZone: selectedRcZone || undefined });
      break;
    }

    case 'RAPHAELOS_PLACE': {
      title = `${pending.card?.name || 'ราฟีรอส'} — [AUTO][RC] ลงสนาม`;
      subtitle = 'COST[CB(1)] คอล "แพลนท์·โทเคน" ไม่เกิน 2 ใบลงช่อง (RC)';
      body = (
        <div className="space-y-2.5">
          <div className="text-xs font-bold text-emerald-200 tabular-nums">
            เลือกช่อง (RC) สำหรับคอล แพลนท์·โทเคน (สูงสุด 2 ช่อง: {selectedRcZones.length}/2)
          </div>
          {renderMultiRcChipGrid(
            RC_ZONES,
            selectedRcZones,
            2,
            (z) => toggleZoneInList(selectedRcZones, z, 2, setSelectedRcZones),
            { tokenPreviewCard: plantTokenCard }
          )}
        </div>
      );
      confirmDisabled = selectedRcZones.length === 0;
      confirmLabel = `จ่าย CB(1) & คอลโทเคน (${selectedRcZones.length}/2)`;
      onConfirm = () => onAction({ type: 'STO_SKILL_CONFIRM', targetRcZones: selectedRcZones });
      break;
    }

    case 'HORUHORU_ACT': {
      const hasGranfia = Boolean(me.vanguard && me.vanguard.card.grade >= 3 && isGranfiaName(me.vanguard.card));
      const buffCandidates = RC_ZONES.filter(
        (r) => r.zone !== pZone && Boolean(me.rearguards[r.zone as keyof typeof me.rearguards] || selectedRcZones.includes(r.zone))
      );
      title = `${pending.card?.name || 'เห็ดโฮรุโฮรุ'} — [ACT][RC]`;
      subtitle = 'นำยูนิตนี้เข้าโซล ➔ คอล "แพลนท์·โทเคน" ไม่เกิน 2 ใบลง (RC)';
      body = (
        <div className="space-y-3">
          <div className="space-y-2">
            <div className="text-xs font-bold text-emerald-200 tabular-nums">
              1. เลือกช่อง (RC) คอล แพลนท์·โทเคน ({selectedRcZones.length}/2 ใบ)
            </div>
            {renderMultiRcChipGrid(
              RC_ZONES,
              selectedRcZones,
              2,
              (z) => toggleZoneInList(selectedRcZones, z, 2, setSelectedRcZones),
              {
                tokenPreviewCard: plantTokenCard,
                badgeResolver: (z) => (z === pZone ? 'ช่องเดิมของใบนี้' : undefined),
              }
            )}
          </div>
          {hasGranfia && buffCandidates.length > 0 && (
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <div className="text-xs font-bold text-amber-300">
                2. มี "แกรนเฟีย G3+": เลือกเรียร์การ์ด 1 ใบรับ [Power]+5,000 จนจบเทิร์น
              </div>
              {renderSingleFieldPicker(selectedUnitZone, setSelectedUnitZone, {
                label: 'เลือกเรียร์การ์ดรับ +5,000 Power',
                bannerTitle: 'โบนัสแกรนเฟีย: เลือกเรียร์การ์ดรับ +5,000 Power',
                bannerSubtitle: 'แตะเลือกช่อง (RC) บนสนามจริง',
                selectedCard: pending.card || null,
                allowedZones: buffCandidates.map((r) => r.zone),
                highlightVariant: 'BUFF',
              })}
            </div>
          )}
        </div>
      );
      confirmLabel = `เข้าโซล & คอลโทเคน (${selectedRcZones.length}/2)`;
      onConfirm = () =>
        onAction({
          type: 'STO_SKILL_CONFIRM',
          targetRcZones: selectedRcZones,
          targetUnitZone: hasGranfia ? selectedUnitZone || selectedRcZones[0] : undefined,
        });
      break;
    }

    case 'MARGARET_DISCARD': {
      title = `${pending.card?.name || 'มาร์กาเร็ต'} — [AUTO] ถูกทิ้งใน Ride Phase`;
      subtitle = 'COST[SB(1)] วางตนเองใต้กองการ์ด ➔ จั่วการ์ด 1 ใบ';
      body = (
        <div className="space-y-2">
          <div className="text-xs font-bold text-emerald-200">เลือกการ์ดในโซล 1 ใบเพื่อจ่าย SB(1)</div>
          {renderCardChoiceGrid(
            me.soul.map((card, idx) => ({ card, idx, eligible: true })),
            selectedSoulIndices,
            (idx) => setSelectedSoulIndices(selectedSoulIndices[0] === idx ? [] : [idx]),
            'ไม่มีการ์ดในโซล'
          )}
        </div>
      );
      confirmDisabled = selectedSoulIndices.length !== 1;
      confirmLabel = 'จ่าย SB(1) · วางใต้กอง & จั่ว 1';
      onConfirm = () => onAction({ type: 'STO_SKILL_CONFIRM', soulIndices: selectedSoulIndices });
      break;
    }

    case 'MARGARET_PLACE': {
      title = `${pending.card?.name || 'มาร์กาเร็ต'} — [AUTO][RC] ลงสนามในเทิร์น Persona Ride`;
      subtitle = 'COST[CB(1)] เทิร์นนี้คู่แข่งห้าม Intercept และแถวหน้าคู่แข่งทั้งหมดจะไม่ Stand ใน Stand Phase ถัดไป';
      body = (
        <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/35 text-xs text-slate-200 leading-relaxed">
          เมื่อยืนยันจ่าย [Counter Blast (1)]: คู่แข่งจะไม่สามารถใช้ [Intercept] ในเทิร์นนี้ และเรียร์การ์ดแถวหน้าทั้งหมดของคู่แข่งจะถูกล็อกไม่ให้ [Stand] ในเทิร์นถัดไป
        </div>
      );
      confirmLabel = 'จ่าย CB(1) & ล็อกแถวหน้าคู่แข่ง';
      onConfirm = () => onAction({ type: 'STO_SKILL_CONFIRM', confirm: true });
      break;
    }

    case 'FESTOSO_PLACE': {
      const top3 = pending.topCards;
      title = `${pending.card?.name || 'เฟสโทโซ·ดราก้อน'} — [AUTO][RC] ลงสนาม`;
      if (!top3) {
        subtitle = 'COST[CB(1)] ดูการ์ดใบบนสุดของกอง 3 ใบ คอลยูนิต G3 หรือต่ำกว่า 1 ใบ (ได้ Boost) และทิ้งที่เหลือ';
        body = (
          <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/35 text-xs text-slate-200">
            เปิดดูการ์ดใบบนสุดของกองการ์ด 3 ใบ จากนั้นเลือกว่าจะคอลยูนิตเกรด 3 หรือต่ำกว่า 1 ใบหรือไม่
          </div>
        );
        confirmLabel = 'จ่าย CB(1) เปิดดู 3 ใบบนสุด';
        onConfirm = () => onAction({ type: 'STO_SKILL_CONFIRM', confirm: true });
      } else {
        const pickedCard = selectedTopIndex !== null ? top3[selectedTopIndex] : null;
        const pickedHabitat = Boolean(pickedCard && isMystiarkHabitat(pickedCard));
        subtitle = 'เลือกยูนิต G3 หรือต่ำกว่าไม่เกิน 1 ใบ (ได้รับ Boost จนจบเทิร์น) แล้วเลือกช่อง (RC) เพื่อคอล และทิ้งที่เหลือลง Drop';
        body = (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              {top3.map((card, idx) => {
                const ok =
                  isMystiarkHabitat(card) ||
                  (!card.cardType.includes('ORDER') &&
                    card.cardType !== 'CREST' &&
                    card.cardType !== 'G_UNIT' &&
                    card.cardType !== 'MARKER' &&
                    card.grade <= 3);
                const isSel = selectedTopIndex === idx;
                return (
                  <button
                    key={`${card.id}-${idx}`}
                    type="button"
                    disabled={!ok}
                    onClick={() => setSelectedTopIndex(isSel ? null : idx)}
                    className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all duration-150 ${
                      !ok
                        ? 'opacity-40 cursor-not-allowed border-slate-800 bg-slate-950/40'
                        : isSel
                          ? 'border-emerald-400 bg-emerald-950/60 ring-2 ring-emerald-400/50 cursor-pointer'
                          : 'border-slate-700 bg-slate-950/80 hover:border-emerald-400 cursor-pointer'
                    }`}
                  >
                    <CardView card={card} size="sm" selectionCardView />
                    <span className="text-[10px] font-bold text-white truncate w-full text-center">{card.name}</span>
                    <span className="text-[9px] text-emerald-300">
                      {isMystiarkHabitat(card) ? 'ขึ้นมือแทน (CONT)' : ok ? `G${card.grade} คอลได้` : 'เลือกไม่ได้'}
                    </span>
                  </button>
                );
              })}
            </div>
            {!onPickRcOnField && pickedCard && !pickedHabitat && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {RC_ZONES.map((r) => (
                  <button
                    key={`festoso-rc-${r.zone}`}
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
        confirmDisabled = Boolean(!onPickRcOnField && pickedCard !== null && !pickedHabitat && !selectedRcZone);
        confirmLabel = pickedCard
          ? pickedHabitat
            ? 'นำมิสทีอาร์ค·ฮาบิแททขึ้นมือ'
            : onPickRcOnField
              ? 'เลือกช่อง (RC) คอลลงสนาม'
              : 'คอลลง (RC) & ทิ้งที่เหลือ'
          : 'ไม่คอล & ทิ้งทั้ง 3 ใบ';
        onConfirm = () => {
          if (onPickRcOnField && pickedCard && !pickedHabitat && selectedTopIndex !== null) {
            onPickRcOnField({
              title: `คอล "${pickedCard.name}" ลง (RC)`,
              subtitle: 'แตะเลือกช่อง (RC) บนสนามจริง (ยูนิตนี้ได้รับ Boost จนจบเทิร์น)',
              selectedCard: pickedCard,
              emeraldHighlight: true,
              highlightVariant: 'CALL',
              onSelectZone: (z) =>
                onAction({
                  type: 'STO_SKILL_CONFIRM',
                  topIndex: selectedTopIndex,
                  targetRcZone: z,
                }),
              onCancel: () => {},
            });
            return;
          }
          onAction({
            type: 'STO_SKILL_CONFIRM',
            topIndex: selectedTopIndex !== null ? selectedTopIndex : undefined,
            targetRcZone: selectedRcZone || undefined,
          });
        };
      }
      break;
    }

    case 'DEPS_ELI_MARKER': {
      const markedZones = RC_ZONES.filter((r) => hasDragontreeMarkerOnZone(me, r.zone)).map((r) => r.zone);
      title = `${pending.card?.name || 'เดปส์·เอลี'} — วางมาร์คเกอร์พฤกษามังกร`;
      subtitle = 'วางมาร์คเกอร์พฤกษามังกร 1 ใบลงช่อง (RC) ที่ยังไม่มีมาร์คเกอร์';
      body = renderSingleFieldPicker(selectedRcZone, setSelectedRcZone, {
        label: 'เลือกช่อง (RC) วางมาร์คเกอร์พฤกษามังกร',
        bannerTitle: 'วางมาร์คเกอร์พฤกษามังกร',
        bannerSubtitle: 'แตะเลือกช่อง (RC) ที่ยังไม่มีมาร์คเกอร์บนสนามจริง',
        selectedCard: getAvailableDragontreeMarkers(me)[0] || CARD_DATABASE['marker-dragontree'] || null,
        excludedZones: markedZones,
        highlightVariant: 'MARKER',
      });
      confirmDisabled = !selectedRcZone && getEmptyDragontreeMarkerZones(me).length > 0;
      confirmLabel = 'วางมาร์คเกอร์';
      onConfirm = () => onAction({ type: 'STO_SKILL_CONFIRM', targetRcZone: selectedRcZone || undefined });
      break;
    }

    case 'DEPS_ELI_SEARCH': {
      title = `${pending.card?.name || 'เดปส์·เอลี'} — ค้นหา "มาสก์•ออฟ•ฮิวดรากรัม"`;
      subtitle = 'ค้นหา "มาสก์•ออฟ•ฮิวดรากรัม" ไม่เกิน 1 ใบจากกองขึ้นมือ และสับกองการ์ด';
      body = renderCardChoiceGrid(
        me.deck.map((card, idx) => ({ card, idx, eligible: isMaskOfHydragrum(card) })),
        selectedDeckIndex !== null ? [selectedDeckIndex] : [],
        (idx) => setSelectedDeckIndex(selectedDeckIndex === idx ? null : idx),
        'ไม่มี "มาสก์•ออฟ•ฮิวดรากรัม" ในกองการ์ด'
      );
      confirmLabel = selectedDeckIndex !== null ? 'นำขึ้นมือ & สับกอง' : 'ไม่หยิบ & สับกอง';
      onConfirm = () =>
        onAction({
          type: 'STO_SKILL_CONFIRM',
          deckIndex: selectedDeckIndex !== null ? selectedDeckIndex : undefined,
        });
      break;
    }

    case 'DEPS_ELI_PLACE': {
      const markedZones = RC_ZONES.filter((r) => hasDragontreeMarkerOnZone(me, r.zone)).map((r) => r.zone);
      title = `${pending.card?.name || 'เดปส์·เอลี'} — [AUTO][RC] ลงสนาม`;
      subtitle = 'COST[CB(1), SB(1)] วางมาร์คเกอร์พฤกษามังกร และค้นหา "มาสก์•ออฟ•ฮิวดรากรัม"';
      body = (
        <div className="space-y-3">
          {renderCardChoiceGrid(
            me.soul.map((card, idx) => ({ card, idx, eligible: true })),
            selectedSoulIndices,
            (idx) => setSelectedSoulIndices(selectedSoulIndices[0] === idx ? [] : [idx]),
            'ไม่มีการ์ดในโซล'
          )}
          {getEmptyDragontreeMarkerZones(me).length > 0 &&
            renderSingleFieldPicker(selectedRcZone, setSelectedRcZone, {
              label: 'เลือกช่อง (RC) วางมาร์คเกอร์พฤกษามังกร',
              bannerTitle: 'วางมาร์คเกอร์พฤกษามังกร',
              bannerSubtitle: 'แตะเลือกช่อง (RC) ที่ยังไม่มีมาร์คเกอร์บนสนามจริง',
              selectedCard: getAvailableDragontreeMarkers(me)[0] || pending.card || null,
              excludedZones: markedZones,
              highlightVariant: 'MARKER',
            })}
          {renderCardChoiceGrid(
            me.deck.map((card, idx) => ({ card, idx, eligible: isMaskOfHydragrum(card) })),
            selectedDeckIndex !== null ? [selectedDeckIndex] : [],
            (idx) => setSelectedDeckIndex(selectedDeckIndex === idx ? null : idx),
            'ไม่มี "มาสก์•ออฟ•ฮิวดรากรัม" ในกอง'
          )}
        </div>
      );
      confirmDisabled = selectedSoulIndices.length !== 1;
      confirmLabel = 'ยืนยันใช้สกิล เดปส์·เอลี';
      onConfirm = () =>
        onAction({
          type: 'STO_SKILL_CONFIRM',
          soulIndices: selectedSoulIndices,
          targetRcZone: selectedRcZone || undefined,
          deckIndex: selectedDeckIndex !== null ? selectedDeckIndex : undefined,
        });
      break;
    }

    case 'MYSTIARK_HABITAT_ORDER': {
      const top7 = pending.topCards || [];
      const pickedCard = selectedTopIndex !== null ? top7[selectedTopIndex] : null;
      const pickedHabitat = Boolean(pickedCard && isMystiarkHabitat(pickedCard));
      title = `${pending.orderCard?.name || 'มิสทีอาร์ค·ฮาบิแทท'} — ดูการ์ด 7 ใบบนสุด`;
      subtitle = `เลือกยูนิตเกรด ≤ ${vgGrade} ไม่เกิน 1 ใบ (ถ้าเลือก มิสทีอาร์ค·ฮาบิแทท นำขึ้นมือแทน) จากนั้นเลือกช่อง (RC) แล้วสับกองการ์ด`;
      body = (
        <div className="space-y-3">
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-60 overflow-y-auto p-1">
            {top7.map((card, idx) => {
              const ok =
                card.grade <= vgGrade &&
                (isMystiarkHabitat(card) ||
                  (!card.cardType.includes('ORDER') &&
                    card.cardType !== 'CREST' &&
                    card.cardType !== 'G_UNIT' &&
                    card.cardType !== 'MARKER'));
              const isSel = selectedTopIndex === idx;
              return (
                <button
                  key={`${card.id}-${idx}`}
                  type="button"
                  disabled={!ok}
                  onClick={() => setSelectedTopIndex(isSel ? null : idx)}
                  className={`p-1.5 rounded-xl border flex flex-col items-center gap-1 transition-all duration-150 ${
                    !ok
                      ? 'opacity-40 cursor-not-allowed border-slate-800 bg-slate-950/40'
                      : isSel
                        ? 'border-emerald-400 bg-emerald-950/60 ring-2 ring-emerald-400/50 cursor-pointer'
                        : 'border-slate-700 bg-slate-950/80 hover:border-emerald-400 cursor-pointer'
                  }`}
                >
                  <CardView card={card} size="sm" selectionCardView />
                  <span className="text-[10px] font-bold text-white truncate w-full text-center">{card.name}</span>
                  <span className="text-[9px] text-emerald-300 tabular-nums">
                    {isMystiarkHabitat(card) ? 'ขึ้นมือ (CONT)' : ok ? `G${card.grade} คอลได้` : `G${card.grade}`}
                  </span>
                </button>
              );
            })}
          </div>
          {!onPickRcOnField && pickedCard && !pickedHabitat && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {RC_ZONES.map((r) => (
                <button
                  key={`mystiark-rc-${r.zone}`}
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
      confirmDisabled = Boolean(!onPickRcOnField && pickedCard !== null && !pickedHabitat && !selectedRcZone);
      confirmLabel = pickedCard
        ? pickedHabitat
          ? 'นำ มิสทีอาร์ค·ฮาบิแทท ขึ้นมือ'
          : onPickRcOnField
            ? 'เลือกช่อง (RC) & สับกอง'
            : 'คอลลง (RC) & สับกอง'
        : 'ไม่เลือกการ์ด & สับกอง';
      onConfirm = () => {
        if (onPickRcOnField && pickedCard && !pickedHabitat && selectedTopIndex !== null) {
          onPickRcOnField({
            title: `คอล "${pickedCard.name}" ลง (RC)`,
            subtitle: 'แตะเลือกช่อง (RC) บนสนามจริงเพื่อคอลยูนิตที่เลือก',
            selectedCard: pickedCard,
            emeraldHighlight: true,
            highlightVariant: 'CALL',
            onSelectZone: (z) =>
              onAction({
                type: 'STO_SKILL_CONFIRM',
                topIndex: selectedTopIndex,
                targetRcZone: z,
              }),
            onCancel: () => {},
          });
          return;
        }
        onAction({
          type: 'STO_SKILL_CONFIRM',
          topIndex: selectedTopIndex !== null ? selectedTopIndex : undefined,
          targetRcZone: selectedRcZone || undefined,
        });
      };
      break;
    }

    case 'LIANORN_G3_ACT': {
      const chosenHandCard = selectedHandIndex !== null ? me.hand[selectedHandIndex] : null;
      const canCallChosen = Boolean(
        chosenHandCard &&
          !chosenHandCard.cardType.includes('ORDER') &&
          chosenHandCard.cardType !== 'CREST' &&
          chosenHandCard.cardType !== 'G_UNIT' &&
          chosenHandCard.cardType !== 'MARKER' &&
          chosenHandCard.grade <= vgGrade
      );
      title = `${pending.card?.name || 'เลียร์นอร์น'} — [ACT][VC] เลือกคอลหรือทิ้งการ์ด`;
      subtitle = 'จั่วการ์ดแล้ว 1 ใบ — เลือกการ์ดบนมือ 1 ใบเพื่อคอลลง (RC) หรือทิ้งลง Drop Zone';
      showCancel = false;
      body = (
        <div className="space-y-3">
          {renderCardChoiceGrid(
            me.hand.map((card, idx) => ({ card, idx, eligible: true })),
            selectedHandIndex !== null ? [selectedHandIndex] : [],
            (idx) => {
              setSelectedHandIndex(idx);
              const c = me.hand[idx];
              const callable =
                !c.cardType.includes('ORDER') &&
                c.cardType !== 'CREST' &&
                c.cardType !== 'G_UNIT' &&
                c.cardType !== 'MARKER' &&
                c.grade <= vgGrade;
              if (!callable) setLianornActMode('DISCARD');
            },
            'ไม่มีการ์ดบนมือ'
          )}
          {chosenHandCard && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!canCallChosen}
                onClick={() => setLianornActMode('CALL')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all duration-150 cursor-pointer ${
                  lianornActMode === 'CALL' && canCallChosen
                    ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                    : 'bg-slate-900 text-slate-300 border-slate-700 disabled:opacity-40 disabled:cursor-not-allowed'
                }`}
              >
                คอลลงช่อง (RC)
              </button>
              <button
                type="button"
                onClick={() => setLianornActMode('DISCARD')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all duration-150 cursor-pointer ${
                  lianornActMode === 'DISCARD' || !canCallChosen
                    ? 'bg-amber-500 text-slate-950 border-amber-300'
                    : 'bg-slate-900 text-slate-300 border-slate-700'
                }`}
              >
                ทิ้งลง Drop Zone
              </button>
            </div>
          )}
          {!onPickRcOnField && chosenHandCard && canCallChosen && lianornActMode === 'CALL' && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {RC_ZONES.map((r) => (
                <button
                  key={`lianorn-act-rc-${r.zone}`}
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
      const effectiveMode = canCallChosen ? lianornActMode : 'DISCARD';
      confirmDisabled = selectedHandIndex === null || (!onPickRcOnField && effectiveMode === 'CALL' && !selectedRcZone);
      confirmLabel =
        effectiveMode === 'CALL'
          ? onPickRcOnField
            ? 'เลือกช่อง (RC) คอลลงสนาม'
            : 'คอลลง (RC)'
          : 'ทิ้งลง Drop Zone';
      onConfirm = () => {
        if (effectiveMode === 'CALL' && onPickRcOnField && chosenHandCard && selectedHandIndex !== null) {
          onPickRcOnField({
            title: `คอล "${chosenHandCard.name}" ลง (RC)`,
            subtitle: 'แตะเลือกช่อง (RC) บนสนามจริงเพื่อคอลยูนิตจากมือ',
            selectedCard: chosenHandCard,
            emeraldHighlight: true,
            highlightVariant: 'CALL',
            onSelectZone: (z) =>
              onAction({
                type: 'STO_SKILL_CONFIRM',
                handIndex: selectedHandIndex,
                callOrDiscardMode: 'CALL',
                targetRcZone: z,
              }),
            onCancel: () => {},
          });
          return;
        }
        onAction({
          type: 'STO_SKILL_CONFIRM',
          handIndex: selectedHandIndex !== null ? selectedHandIndex : undefined,
          callOrDiscardMode: effectiveMode,
          targetRcZone: effectiveMode === 'CALL' ? selectedRcZone || undefined : undefined,
        });
      };
      break;
    }

    case 'LIANORN_G3_ATTACK': {
      title = `${pending.card?.name || 'เลียร์นอร์น'} — [AUTO][VC] โจมตี`;
      subtitle = 'COST[SB(1), ทิ้งการ์ดจากมือ 1 ใบ] ➔ บูสต์ด้วยยูนิตแถวหลังทั้งหมด (หากบูสต์ 3 ใบได้รับ Drive+1!)';
      body = (
        <div className="space-y-3">
          <div>
            <div className="text-xs font-bold text-emerald-200 mb-1">1. เลือกการ์ดในโซล 1 ใบจ่าย SB(1)</div>
            {renderCardChoiceGrid(
              me.soul.map((card, idx) => ({ card, idx, eligible: true })),
              selectedSoulIndices,
              (idx) => setSelectedSoulIndices(selectedSoulIndices[0] === idx ? [] : [idx]),
              'โซลว่างเปล่า'
            )}
          </div>
          <div className="pt-2 border-t border-slate-800">
            <div className="text-xs font-bold text-amber-200 mb-1">2. เลือกการ์ดบนมือ 1 ใบเพื่อทิ้ง</div>
            {renderCardChoiceGrid(
              me.hand.map((card, idx) => ({ card, idx, eligible: true })),
              selectedHandIndex !== null ? [selectedHandIndex] : [],
              (idx) => setSelectedHandIndex(selectedHandIndex === idx ? null : idx),
              'ไม่มีการ์ดบนมือ'
            )}
          </div>
        </div>
      );
      confirmDisabled = selectedSoulIndices.length !== 1 || selectedHandIndex === null;
      confirmLabel = 'จ่ายคอสต์ & บูสต์ด้วยแถวหลังทั้งหมด!';
      onConfirm = () =>
        onAction({
          type: 'STO_SKILL_CONFIRM',
          soulIndices: selectedSoulIndices,
          handIndex: selectedHandIndex !== null ? selectedHandIndex : undefined,
        });
      break;
    }

    case 'LIANORN_G3_STAND_END': {
      title = `${pending.card?.name || 'เลียร์นอร์น'} — จบการต่อสู้ที่บูสต์ 3 ใบ+`;
      subtitle = 'เลือกเรียร์การ์ดแถวหลังของคณไม่เกิน 2 ใบเพื่อ [Stand]';
      body = renderMultiRcChipGrid(
        RC_ZONES.filter((r) => BACK_RC_ZONES.includes(r.zone)),
        selectedUnitZones,
        2,
        (z) => toggleZoneInList(selectedUnitZones, z, 2, setSelectedUnitZones),
        { requireOccupied: true }
      );
      confirmLabel = `Stand แถวหลัง (${selectedUnitZones.length}/2)`;
      onConfirm = () => onAction({ type: 'STO_SKILL_CONFIRM', targetUnitZones: selectedUnitZones });
      break;
    }

    case 'LIANORN_MASQUES_ACT': {
      const vgName = me.vanguard?.card.name || '';
      const handLianorns = me.hand
        .map((card, idx) => ({ card, idx }))
        .filter((x) => isLianornName(x.card) && x.card.name !== vgName);
      const soulLianorns = me.soul
        .map((card, idx) => ({ card, idx }))
        .filter((x) => isLianornName(x.card) && x.card.name !== vgName);
      const dropLianorns = me.drop
        .map((card, idx) => ({ card, idx }))
        .filter((x) => isLianornName(x.card) && x.card.name !== vgName);
      const removeOptions: { source: 'HAND' | 'SOUL' | 'DROP'; index: number; card: Card }[] = [
        ...handLianorns.map((x) => ({ source: 'HAND' as const, index: x.idx, card: x.card })),
        ...soulLianorns.map((x) => ({ source: 'SOUL' as const, index: x.idx, card: x.card })),
        ...dropLianorns.map((x) => ({ source: 'DROP' as const, index: x.idx, card: x.card })),
      ];
      const dropG1Minus = me.drop
        .map((card, idx) => ({ card, idx }))
        .filter(
          (x) =>
            !x.card.cardType.includes('ORDER') &&
            x.card.cardType !== 'CREST' &&
            x.card.cardType !== 'G_UNIT' &&
            x.card.cardType !== 'MARKER' &&
            x.card.grade <= 1
        );
      const oppTargets = RC_ZONES.filter(
        (r) => Boolean(opp?.rearguards[r.zone as keyof typeof opp.rearguards]) && !isProtectedFromOpponentChoice(opp, r.zone)
      ).map((r) => r.zone);

      title = `${pending.card?.name || 'เลียร์นอร์น·มาสก์ส'} — [ACT][VC] 1/Turn`;
      subtitle = 'COST[Remove "เลียร์นอร์น" ต่างชื่อ 1 ใบ] ➔ คอล G≤1 จากดรอป & รีไทร์ RG คู่แข่ง 1 ใบ';
      body = (
        <div className="space-y-3">
          <div>
            <div className="text-xs font-bold text-emerald-200 mb-1.5">
              1. เลือก "เลียร์นอร์น" ที่ชื่อต่างจาก VG 1 ใบเพื่อ Remove (Hand / Soul / Drop)
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-44 overflow-y-auto p-1">
              {removeOptions.map((opt) => {
                const isSel = selectedRemoveTarget?.source === opt.source && selectedRemoveTarget.index === opt.index;
                return (
                  <button
                    key={`${opt.source}-${opt.index}-${opt.card.id}`}
                    type="button"
                    onClick={() => setSelectedRemoveTarget({ source: opt.source, index: opt.index })}
                    className={`p-1.5 rounded-xl border flex flex-col items-center gap-1 cursor-pointer transition-all duration-150 ${
                      isSel
                        ? 'border-emerald-400 bg-emerald-950/60 ring-2 ring-emerald-400/50'
                        : 'border-slate-700 bg-slate-950/80 hover:border-emerald-400/60'
                    }`}
                  >
                    <CardView card={opt.card} size="sm" selectionCardView />
                    <span className="text-[10px] font-bold text-white truncate w-full text-center">{opt.card.name}</span>
                    <span className="text-[9px] text-emerald-300">{opt.source}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {dropG1Minus.length > 0 && (
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <div className="text-xs font-bold text-teal-200">2. เลือกคอลการ์ด G1 หรือต่ำกว่าจากดรอป (ไม่บังคับ)</div>
              {renderCardChoiceGrid(
                dropG1Minus.map((x) => ({ card: x.card, idx: x.idx, eligible: true })),
                selectedDropIndex !== null ? [selectedDropIndex] : [],
                (idx) => setSelectedDropIndex(selectedDropIndex === idx ? null : idx),
                'ไม่มีการ์ด G1- ในดรอป'
              )}
              {!onPickRcOnField && selectedDropIndex !== null && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {RC_ZONES.map((r) => (
                    <button
                      key={`lianorn-masques-rc-${r.zone}`}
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
          )}

          {oppTargets.length > 0 && (
            <div className="pt-2 border-t border-slate-800">
              {renderSingleFieldPicker(selectedOppRcZone, setSelectedOppRcZone, {
                label: '3. เลือกรีไทร์เรียร์การ์ดคู่แข่ง 1 ใบ (ไม่บังคับ)',
                bannerTitle: 'เลือกรีไทร์เรียร์การ์ดคู่แข่ง',
                bannerSubtitle: 'แตะเลือกช่อง (RC) ของคู่ต่อสู้บนสนามจริง',
                selectedCard: pending.card || null,
                allowedZones: oppTargets,
                requireOccupied: true,
                targetSide: 'OPPONENT',
                highlightVariant: 'RETIRE',
                buttonText: 'เลือกรีไทร์ RG คู่แข่ง',
              })}
            </div>
          )}
        </div>
      );
      confirmDisabled = !selectedRemoveTarget || (!onPickRcOnField && selectedDropIndex !== null && !selectedRcZone);
      confirmLabel = selectedDropIndex !== null && onPickRcOnField ? 'Remove & เลือกช่อง RC คอล' : 'Remove & ใช้สกิลมาสก์ส!';
      onConfirm = () => {
        if (onPickRcOnField && selectedDropIndex !== null) {
          const pickedDropCard = me.drop[selectedDropIndex] || null;
          onPickRcOnField({
            title: `คอล "${pickedDropCard?.name || 'ยูนิต'}" ลง (RC)`,
            subtitle: 'แตะเลือกช่อง (RC) บนสนามจริงเพื่อคอลการ์ด G1- จากดรอปโซน',
            selectedCard: pickedDropCard,
            emeraldHighlight: true,
            highlightVariant: 'CALL',
            onSelectZone: (z) =>
              onAction({
                type: 'STO_SKILL_CONFIRM',
                removeSource: selectedRemoveTarget?.source,
                removeIndex: selectedRemoveTarget?.index,
                dropIndex: selectedDropIndex,
                targetRcZone: z,
                targetOppRcZone: selectedOppRcZone || undefined,
              }),
            onCancel: () => {},
          });
          return;
        }
        onAction({
          type: 'STO_SKILL_CONFIRM',
          removeSource: selectedRemoveTarget?.source,
          removeIndex: selectedRemoveTarget?.index,
          dropIndex: selectedDropIndex !== null ? selectedDropIndex : undefined,
          targetRcZone: selectedDropIndex !== null ? selectedRcZone || undefined : undefined,
          targetOppRcZone: selectedOppRcZone || undefined,
        });
      };
      break;
    }

    case 'LIANORN_MASQUES_ATTACK': {
      const vg = me.vanguard;
      const already = new Set<UnitZone>(roomState.currentAttack?.boostZones || []);
      const maxMore = Math.max(0, 3 - already.size);
      const eligibleBack = RC_ZONES.filter((r) => {
        const u = me.rearguards[r.zone as keyof typeof me.rearguards];
        return BACK_RC_ZONES.includes(r.zone) && !already.has(r.zone) && Boolean(u && !u.isRested && vg && canUnitBoost(u, vg, me));
      });
      title = `${pending.card?.name || 'เลียร์นอร์น·มาสก์ส'} — [AUTO][VC] เลือกยูนิตแถวหลังร่วมบูสต์`;
      subtitle = `เลือกยูนิตแถวหลังที่ [Stand] อยู่เพิ่มได้อีกไม่เกิน ${maxMore} ใบ (บูสต์อยู่แล้ว ${already.size} ใบ)`;
      body = renderMultiRcChipGrid(
        eligibleBack,
        selectedUnitZones,
        maxMore,
        (z) => toggleZoneInList(selectedUnitZones, z, maxMore, setSelectedUnitZones),
        {
          requireOccupied: true,
          badgeResolver: (z) => {
            const u = me.rearguards[z as keyof typeof me.rearguards];
            return u ? `+${calculateUnitPower(u, z, me, true).toLocaleString()} Power` : undefined;
          },
        }
      );
      confirmLabel = `ร่วมบูสต์ (${selectedUnitZones.length}/${maxMore})`;
      onConfirm = () => onAction({ type: 'STO_SKILL_CONFIRM', targetUnitZones: selectedUnitZones });
      break;
    }

    case 'LIANORN_MASQUES_STAND_END': {
      title = `${pending.card?.name || 'เลียร์นอร์น·มาสก์ส'} — จบการต่อสู้ที่บูสต์ 3 ใบ+`;
      subtitle = 'COST[CB(1)] เลือกเรียร์การ์ดของคุณไม่เกิน 2 ใบเพื่อ [Stand]';
      body = renderMultiRcChipGrid(
        RC_ZONES,
        selectedUnitZones,
        2,
        (z) => toggleZoneInList(selectedUnitZones, z, 2, setSelectedUnitZones),
        { requireOccupied: true }
      );
      confirmDisabled = selectedUnitZones.length === 0;
      confirmLabel = `จ่าย CB(1) & Stand (${selectedUnitZones.length}/2)`;
      onConfirm = () => onAction({ type: 'STO_SKILL_CONFIRM', targetUnitZones: selectedUnitZones });
      break;
    }

    case 'LIANORN_VIVACE_STAND_END': {
      title = `${pending.card?.name || 'เลียร์นอร์น·วิวาเช่'} — <UnisonDress> จบการต่อสู้`;
      subtitle = 'COST[CB(1)] เลือกยูนิต (VC) หรือ (RC) ไม่เกิน 3 ใบเพื่อ [Stand] (+5,000 Power / Drive -1)';
      body = renderMultiRcChipGrid(
        ALL_UNIT_ZONES,
        selectedUnitZones,
        3,
        (z) => toggleZoneInList(selectedUnitZones, z, 3, setSelectedUnitZones),
        {
          requireOccupied: true,
          badgeResolver: (z) => (z === 'VC' ? 'Stand VG (+5k, Drive-1)' : 'Stand RG (+5k)'),
        }
      );
      confirmDisabled = selectedUnitZones.length === 0;
      confirmLabel = `จ่าย CB(1) & Stand (${selectedUnitZones.length}/3)`;
      onConfirm = () => onAction({ type: 'STO_SKILL_CONFIRM', targetUnitZones: selectedUnitZones });
      break;
    }

    case 'ROSARIUM_ATTACK': {
      const otherBackRgs = RC_ZONES.filter(
        (r) => BACK_RC_ZONES.includes(r.zone) && r.zone !== pZone && Boolean(me.rearguards[r.zone as keyof typeof me.rearguards])
      );
      title = `${pending.card?.name || 'โรซาเรียม·แฟรี่'} — [AUTO][RC] โจมตี`;
      subtitle = 'เลือกยูนิตแถวหลังใบอื่น 1 ใบ ➔ ได้รับ [Power] เท่ากับ Power ของใบนั้นจนจบการต่อสู้';
      body = renderSingleFieldPicker(selectedUnitZone, setSelectedUnitZone, {
        label: 'เลือกยูนิตแถวหลังอีก 1 ใบ',
        bannerTitle: 'เลือกยูนิตแถวหลัง',
        bannerSubtitle: 'แตะเลือกช่องแถวหลังบนสนามจริง',
        selectedCard: pending.card || null,
        allowedZones: otherBackRgs.map((r) => r.zone),
        requireOccupied: true,
        highlightVariant: 'BUFF',
      });
      confirmDisabled = !selectedUnitZone;
      confirmLabel = 'รับ Power เพิ่ม!';
      onConfirm = () => onAction({ type: 'STO_SKILL_CONFIRM', targetUnitZone: selectedUnitZone || undefined });
      break;
    }

    case 'LUSTER_STAND': {
      title = `${pending.card?.name || 'ลัสเตอร์·อิมพาร์ต'} — [AUTO][RC] 1/Turn`;
      subtitle = 'COST[SB(1)] จั่วการ์ด 1 ใบ และยูนิตนี้ได้รับ [Power]+5,000 จนจบเทิร์น';
      body = (
        <div className="space-y-2">
          <div className="text-xs font-bold text-emerald-200">เลือกการ์ดในโซล 1 ใบเพื่อจ่าย SB(1)</div>
          {renderCardChoiceGrid(
            me.soul.map((card, idx) => ({ card, idx, eligible: true })),
            selectedSoulIndices,
            (idx) => setSelectedSoulIndices(selectedSoulIndices[0] === idx ? [] : [idx]),
            'ไม่มีการ์ดในโซล'
          )}
        </div>
      );
      confirmDisabled = selectedSoulIndices.length !== 1;
      confirmLabel = 'จ่าย SB(1) · จั่ว 1 & +5,000 Power';
      onConfirm = () => onAction({ type: 'STO_SKILL_CONFIRM', soulIndices: selectedSoulIndices });
      break;
    }

    case 'ALANA_BOOST_END': {
      const boostOrigin = pending.boostedZone || pZone;
      title = `${pending.card?.name || 'อลานา'} — [AUTO][RC] จบการต่อสู้ที่บูสต์`;
      subtitle = 'COST[นำยูนิตนี้เข้าโซล] เลือกยูนิตของคุณ 1 ใบได้รับ [Power]+2,000 จนจบเทิร์น';
      body = renderSingleFieldPicker(selectedUnitZone, setSelectedUnitZone, {
        label: 'เลือกยูนิตที่จะได้รับ +2,000 Power',
        bannerTitle: 'เลือกยูนิตบนสนามรับ +2,000 Power',
        bannerSubtitle: 'แตะเลือกช่อง (VC) หรือ (RC) บนสนามจริง',
        selectedCard: pending.card || null,
        allowVc: true,
        requireOccupied: true,
        excludedZones: boostOrigin ? [boostOrigin] : undefined,
        highlightVariant: 'BUFF',
      });
      confirmDisabled = !selectedUnitZone;
      confirmLabel = 'เข้าโซล & +2,000 Power';
      onConfirm = () => onAction({ type: 'STO_SKILL_CONFIRM', targetUnitZone: selectedUnitZone || 'VC' });
      break;
    }

    case 'ELENTIS_EOT': {
      const noFaceUpDamage = !me.damage.some((d) => d.isFaceUp);
      const faceDownDamages = me.damage.map((d, idx) => ({ d, idx })).filter((x) => !x.d.isFaceUp);
      title = `${pending.card?.name || 'เอเลนทิส'} — [AUTO][RC] จบเทิร์น`;
      subtitle = 'บูสต์แวนการ์ด 3 ครั้งขึ้นไป ➔ รีไทร์ตนเอง จั่วการ์ด 1 ใบ' + (noFaceUpDamage ? ' และ C-Charge(1)!' : '');
      body = (
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/35 text-xs text-slate-200 leading-relaxed tabular-nums">
            จำนวนการบูสต์แวนการ์ดในเทิร์นนี้: <b className="text-emerald-300">{me.vgBoostCountThisTurn || 0} ครั้ง</b> · รีไทร์ตนเองเพื่อจั่ว 1 ใบ
          </div>
          {noFaceUpDamage && faceDownDamages.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-amber-300">ไม่มีการ์ดหงายในดาเมจโซน — เลือกการ์ดคว่ำ 1 ใบเพื่อ C-Charge (1):</div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {faceDownDamages.map(({ d, idx }) => {
                  const isSel = selectedDamageIndex === idx;
                  return (
                    <button
                      key={`dmg-cc-${idx}`}
                      type="button"
                      onClick={() => setSelectedDamageIndex(idx)}
                      className={`p-1.5 rounded-xl border flex flex-col items-center gap-1 cursor-pointer transition-all duration-150 ${
                        isSel
                          ? 'border-emerald-400 bg-emerald-950/60 ring-2 ring-emerald-400/50'
                          : 'border-slate-700 bg-slate-950/80'
                      }`}
                    >
                      <CardView card={d.card} size="sm" selectionCardView />
                      <span className="text-[10px] font-black text-amber-300 bg-slate-900 border border-amber-500/50 px-2 py-0.5 rounded tabular-nums">
                        คว่ำ #{idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      );
      confirmLabel = noFaceUpDamage && faceDownDamages.length > 0 ? 'รีไทร์ · จั่ว 1 & CC(1)' : 'รีไทร์ตนเอง & จั่ว 1 ใบ';
      onConfirm = () =>
        onAction({
          type: 'STO_SKILL_CONFIRM',
          confirm: true,
          damageIndex: selectedDamageIndex !== null ? selectedDamageIndex : undefined,
        });
      break;
    }

    case 'BUD_BLESSING_HIT': {
      const targetUnit = pZone && pZone !== 'VC' ? me.rearguards[pZone as keyof typeof me.rearguards] : null;
      title = 'คำอวยพรแก่เหล่าดอกตูม — [AUTO] การโจมตีฮิทแวนการ์ด';
      subtitle = `นำ [${targetUnit?.card.name || pending.card?.name || 'ยูนิตนี้'}] กลับขึ้นมือ (หากเป็น Token จะหายไป)`;
      body = (
        <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/35 text-xs text-slate-200">
          ความสามารถจาก Normal Order "คำอวยพรแก่เหล่าดอกตูม": เมื่อการโจมตีฮิทแวนการ์ด สามารถนำเรียร์การ์ดที่โจมตีกลับขึ้นมือได้
        </div>
      );
      confirmLabel = 'นำกลับขึ้นมือ';
      onConfirm = () => onAction({ type: 'STO_SKILL_CONFIRM', confirm: true });
      break;
    }

    default: {
      return null;
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div className="relative w-full max-w-2xl rounded-3xl bg-gradient-to-b from-slate-900 via-emerald-950/35 to-slate-950 border border-emerald-500/60 p-5 text-white shadow-2xl flex flex-col gap-4 max-h-[88vh]">
        <div className="flex items-start justify-between gap-3 border-b border-emerald-500/30 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-300 shrink-0">
              <Leaf className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base text-emerald-200 truncate">{title}</h3>
              {subtitle && <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">{subtitle}</p>}
            </div>
          </div>
          {showCancel && (
            <button
              type="button"
              onClick={() => onAction({ type: 'STO_SKILL_CANCEL' })}
              className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white shrink-0 cursor-pointer transition-colors duration-150"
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
              onClick={() => onAction({ type: 'STO_SKILL_CANCEL' })}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer transition-colors duration-150"
            >
              {cancelLabel}
            </button>
          )}
          <button
            type="button"
            disabled={confirmDisabled}
            onClick={onConfirm}
            className="min-h-[40px] px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all duration-150"
          >
            {pending.kind === 'ROROWA_G1_TOKEN' || pending.kind === 'SALVIA_PLACE' ? (
              <Sparkles className="w-3.5 h-3.5" />
            ) : (
              <Zap className="w-3.5 h-3.5" />
            )}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
