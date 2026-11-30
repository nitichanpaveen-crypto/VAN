import React, { useEffect, useState } from 'react';
import { Card, AttackDeclaration, FieldUnit, UnitZone } from '../types/game';
import { Sparkles, AlertCircle, Eye, Check, X, Trash2 } from 'lucide-react';
import { CardView } from './CardView';
import { CriticalStatIcon, PowerStatIcon, ShieldStatIcon } from './StatIcons';
import { isSentinelCard, isElementariaSanctitude, isKingLudroth, isElmedaCard, isLenaTriggerCard } from '../utils/gameLogic';

interface GuardModalProps {
  hand: Card[];
  attack: AttackDeclaration;
  attackerCardName: string;
  attackerCritical?: number;
  myVanguardGrade?: number;
  opponentVanguardGrade?: number;
  opponentHasTripleDrive?: boolean;
  playedBlitzOrderThisTurn?: boolean;
  hasCyberCrest?: boolean;
  hasRitual3?: boolean;
  hasCriticalInBind?: boolean;
  gbCount?: number;
  faceDownDamageCount?: number;
  minHandCardsRequired?: number;
  rideDeckEligibleForTolpaz?: { source: 'SOUL' | 'DROP'; index: number; card: Card }[];
  targetUnit: FieldUnit;
  interceptableUnits?: { zone: UnitZone; unit: FieldUnit; shield: number }[];
  onDeclareGuard: (
    handIndices: number[],
    discardForSentinelIndex?: number,
    interceptZones?: UnitZone[],
    tolpazPayRideDeckCost?: boolean,
    tolpazCostSources?: { source: 'SOUL' | 'DROP'; index: number }[],
    elmedaPayRideDeckCost?: boolean,
    elmedaCostSources?: { source: 'SOUL' | 'DROP'; index: number }[]
  ) => void;
  onPassGuard: () => void;
  onBackToField?: () => void;
}

export const GuardModal: React.FC<GuardModalProps> = ({
  hand,
  attack,
  attackerCardName,
  attackerCritical = 1,
  myVanguardGrade = 3,
  opponentVanguardGrade = 3,
  opponentHasTripleDrive = false,
  playedBlitzOrderThisTurn = false,
  hasCyberCrest = false,
  hasRitual3 = false,
  hasCriticalInBind = false,
  gbCount = 0,
  faceDownDamageCount = 0,
  minHandCardsRequired = 0,
  rideDeckEligibleForTolpaz = [],
  targetUnit,
  interceptableUnits = [],
  onDeclareGuard,
  onPassGuard,
  onBackToField,
}) => {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [selectedIntercepts, setSelectedIntercepts] = useState<UnitZone[]>([]);
  const [sentinelCostIndex, setSentinelCostIndex] = useState<number | null>(null);
  const [handMode, setHandMode] = useState<'GUARD' | 'SENTINEL_COST'>('GUARD');
  const [tolpazUseSkill, setTolpazUseSkill] = useState<boolean>(false);
  const [tolpazSelectedKeys, setTolpazSelectedKeys] = useState<string[]>([]);
  const [elmedaUseSkill, setElmedaUseSkill] = useState<boolean>(false);
  const [elmedaSelectedKeys, setElmedaSelectedKeys] = useState<string[]>([]);

  const canPlayElementaria =
    !playedBlitzOrderThisTurn &&
    myVanguardGrade >= 1 &&
    (opponentHasTripleDrive || (myVanguardGrade <= 3 && hand.length >= 2));

  const hasElementariaSelected = selectedIndices.some((idx) => isElementariaSanctitude(hand[idx]));
  const hasUnitSentinelSelected = selectedIndices.some(
    (idx) => isSentinelCard(hand[idx]) && !isElementariaSanctitude(hand[idx])
  );
  const remainingHandCount = Math.max(0, hand.length - selectedIndices.length);
  const needsUnitSentinelDiscard = hasUnitSentinelSelected && remainingHandCount > 0;
  const needsElementariaDiscard = hasElementariaSelected && !opponentHasTripleDrive;
  const needsSentinelDiscard = needsUnitSentinelDiscard || needsElementariaDiscard;

  useEffect(() => {
    if (!needsSentinelDiscard) {
      if (sentinelCostIndex !== null) setSentinelCostIndex(null);
      if (handMode !== 'GUARD') setHandMode('GUARD');
      return;
    }
    if (sentinelCostIndex === null && handMode !== 'SENTINEL_COST') {
      setHandMode('SENTINEL_COST');
    }
  }, [needsSentinelDiscard, sentinelCostIndex, handMode]);

  const hasTolpazInGuard = selectedIndices.some((idx) => {
    const c = hand[idx];
    return c && (c.id.startsWith('keter-tolpaz') || c.name === 'สัตว์อัญมณีเหลือง ทอลพาส');
  });
  const canPayTolpazCost = hasTolpazInGuard && rideDeckEligibleForTolpaz.length >= 2;
  const tolpazBonusActive = canPayTolpazCost && tolpazUseSkill && tolpazSelectedKeys.length === 2;

  const hasElmedaInGuard = selectedIndices.some((idx) => isElmedaCard(hand[idx]));
  const canPayElmedaCost = hasElmedaInGuard && rideDeckEligibleForTolpaz.length >= 2;
  const elmedaBonusActive = canPayElmedaCost && elmedaUseSkill && elmedaSelectedKeys.length === 2;

  useEffect(() => {
    if (!canPayTolpazCost) {
      if (tolpazUseSkill) setTolpazUseSkill(false);
      if (tolpazSelectedKeys.length > 0) setTolpazSelectedKeys([]);
    }
  }, [canPayTolpazCost, tolpazUseSkill, tolpazSelectedKeys.length]);

  useEffect(() => {
    if (!canPayElmedaCost) {
      if (elmedaUseSkill) setElmedaUseSkill(false);
      if (elmedaSelectedKeys.length > 0) setElmedaSelectedKeys([]);
    }
  }, [canPayElmedaCost, elmedaUseSkill, elmedaSelectedKeys.length]);

  const getEffectiveShield = (card: Card): number => {
    let s = card.shield || 0;
    if (opponentVanguardGrade >= 3) {
      if (
        card.id === 'de-tr-02' ||
        card.id === 'bg-tr-enpyro' ||
        card.id.startsWith('keter-tr-alpacc') ||
        card.id.startsWith('ds-tr-natalia') ||
        card.name.includes('พราม่า') ||
        card.name.includes('เอนไพโอ') ||
        card.name.includes('อัลแพค') ||
        card.name.includes('นาตาเลีย') ||
        card.triggerType === 'FRONT'
      ) {
        s += 5000;
      }
      if (
        card.id.startsWith('de-tr-03') ||
        card.name.includes('แฟลร์เวล') ||
        card.name.includes('Flare Veil') ||
        card.id.startsWith('bg-tr-ameliorate') ||
        card.name.includes('อาเมลิโอเรท') ||
        card.id.startsWith('keter-tr-prolobi') ||
        card.name.includes('โพรโรบิ') ||
        card.id.startsWith('ds-tr-rylee') ||
        card.name.includes('รีลี') ||
        isLenaTriggerCard(card)
      ) {
        s += 5000;
      }
      if (isKingLudroth(card)) {
        s += 5000;
      }
    }
    if (
      hasCriticalInBind &&
      (card.id.startsWith('ds-kitschpeak-griffon') || card.name.includes('คิทช์พีค•กริฟฟอน'))
    ) {
      s += 5000;
    }
    if (
      hasRitual3 &&
      (card.id.startsWith('keter-preservation-angel') || card.name === 'พรีเซอเวชั่น•แองเจิล')
    ) {
      s += 5000;
    }
    if (
      hasCyberCrest &&
      gbCount >= 2 &&
      faceDownDamageCount >= 2 &&
      (card.id.startsWith('bg-cyber-eternity') || card.name.includes('เอเทอร์นิตี้'))
    ) {
      s += 5000;
    }
    return s;
  };

  const toggleCard = (idx: number) => {
    const card = hand[idx];
    if (handMode === 'SENTINEL_COST' && needsSentinelDiscard) {
      if (selectedIndices.includes(idx)) return;
      setSentinelCostIndex(sentinelCostIndex === idx ? null : idx);
      return;
    }

    const isBlockedByGrade =
      typeof attack.guardBlockMinGrade === 'number' &&
      card.cardType !== 'BLITZ_ORDER' &&
      card.grade >= attack.guardBlockMinGrade;
    if (isBlockedByGrade && !selectedIndices.includes(idx)) {
      return;
    }
    if (
      card.cardType === 'BLITZ_ORDER' &&
      !selectedIndices.includes(idx) &&
      (playedBlitzOrderThisTurn || selectedIndices.some((sIdx) => hand[sIdx]?.cardType === 'BLITZ_ORDER'))
    ) {
      return;
    }
    if (isElementariaSanctitude(card) && !canPlayElementaria && !selectedIndices.includes(idx)) {
      return;
    }
    if (idx === sentinelCostIndex) {
      setSentinelCostIndex(null);
    }
    if (selectedIndices.includes(idx)) {
      const next = selectedIndices.filter((i) => i !== idx);
      setSelectedIndices(next);
      if (!next.some((i) => isSentinelCard(hand[i]))) {
        setSentinelCostIndex(null);
        setHandMode('GUARD');
      }
    } else {
      setSelectedIndices([...selectedIndices, idx]);
    }
  };

  const toggleIntercept = (zone: UnitZone) => {
    if (selectedIntercepts.includes(zone)) {
      setSelectedIntercepts(selectedIntercepts.filter((z) => z !== zone));
    } else {
      setSelectedIntercepts([...selectedIntercepts, zone]);
    }
  };

  const handShieldTotal = selectedIndices.reduce((sum, idx) => {
    return sum + getEffectiveShield(hand[idx]);
  }, 0);

  const interceptShieldTotal = selectedIntercepts.reduce((sum, zone) => {
    const item = interceptableUnits.find((u) => u.zone === zone);
    return sum + (item ? item.shield : 5000);
  }, 0);
  const selectedShieldTotal =
    handShieldTotal +
    interceptShieldTotal +
    (tolpazBonusActive ? 15000 : 0) +
    (elmedaBonusActive ? 15000 : 0);

  const finalDefenderPower = attack.totalDefenderPower + selectedShieldTotal;
  const isPerfectGuardActive =
    (hasElementariaSelected && (opponentHasTripleDrive || sentinelCostIndex !== null)) ||
    (hasUnitSentinelSelected && (sentinelCostIndex !== null || remainingHandCount === 0));
  const missingSentinelCost = needsSentinelDiscard && sentinelCostIndex === null;
  const missingTolpazCost = canPayTolpazCost && tolpazUseSkill && tolpazSelectedKeys.length !== 2;
  const missingElmedaCost = canPayElmedaCost && elmedaUseSkill && elmedaSelectedKeys.length !== 2;
  const violatesMinHandGuard =
    minHandCardsRequired > 0 && selectedIndices.length > 0 && selectedIndices.length < minHandCardsRequired;

  const canConfirmGuard =
    (selectedIndices.length > 0 || selectedIntercepts.length > 0) &&
    !missingSentinelCost &&
    !missingTolpazCost &&
    !missingElmedaCost &&
    !violatesMinHandGuard;

  const handleConfirmGuard = () => {
    if (!canConfirmGuard) return;
    const adjustedDiscardIndex =
      sentinelCostIndex !== null
        ? sentinelCostIndex - selectedIndices.filter((i) => i < sentinelCostIndex).length
        : undefined;
    const tolpazSources = tolpazBonusActive
      ? tolpazSelectedKeys
          .map((k) => {
            const [source, idxStr] = k.split(':');
            return { source: source as 'SOUL' | 'DROP', index: Number(idxStr) };
          })
          .filter((x) => !Number.isNaN(x.index))
      : undefined;
    const elmedaSources = elmedaBonusActive
      ? elmedaSelectedKeys
          .map((k) => {
            const [source, idxStr] = k.split(':');
            return { source: source as 'SOUL' | 'DROP', index: Number(idxStr) };
          })
          .filter((x) => !Number.isNaN(x.index))
      : undefined;
    onDeclareGuard(
      selectedIndices,
      adjustedDiscardIndex,
      selectedIntercepts.length > 0 ? selectedIntercepts : undefined,
      tolpazBonusActive,
      tolpazSources,
      elmedaBonusActive,
      elmedaSources
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto overscroll-contain p-2 sm:p-4 bg-slate-950/88">
      <div className="min-h-full w-full flex flex-col justify-between gap-2.5 sm:gap-3 pb-3">
        {/* Top Power Comparison Banner */}
        <div className="w-full max-w-2xl mx-auto shrink-0 rounded-2xl bg-slate-950/95 border border-slate-700/80 px-3 py-2.5 shadow-2xl flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <div className="text-left min-w-0 flex-1">
            <span className="text-[10px] font-bold text-rose-300 uppercase block">ฝ่ายโจมตี</span>
            <p className="text-xs font-extrabold rainbow-card-name truncate">{attackerCardName}</p>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 text-base sm:text-lg font-mono font-black text-rose-400 tabular-nums">
                <PowerStatIcon className="w-4 h-4" />
                {attack.totalAttackerPower.toLocaleString()}
              </span>
              {attackerCritical > 1 && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/50 text-xs font-black text-yellow-300 tabular-nums">
                  <CriticalStatIcon className="w-3.5 h-3.5" />
                  {attackerCritical}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center px-2 shrink-0">
            <PowerStatIcon className="w-5 h-5" />
            <span className="text-[10px] font-black text-slate-400">VS</span>
          </div>

          <div className="text-right min-w-0 flex-1">
            <span className="text-[10px] font-bold text-sky-300 uppercase block">
              ป้องกัน ({targetUnit.zone.replace('RC_', '')})
            </span>
            <p className="text-xs font-extrabold rainbow-card-name truncate">{targetUnit.card.name}</p>
            <span className="inline-flex items-center justify-end gap-1 text-base sm:text-lg font-mono font-black text-sky-400 tabular-nums">
              <ShieldStatIcon className="w-4 h-4" />
              {isPerfectGuardActive ? 'PG 100%' : finalDefenderPower.toLocaleString()}
              {selectedShieldTotal > 0 && !isPerfectGuardActive && (
                <span className="text-[11px] text-emerald-300 ml-1">
                  (+{selectedShieldTotal.toLocaleString()})
                </span>
              )}
            </span>
          </div>
        </div>

        {/* Status Indicator Strip */}
        <div className="text-center">
          {isPerfectGuardActive ? (
            <span className="inline-flex items-center justify-center gap-1 text-[11px] font-bold text-emerald-300 bg-emerald-950/70 px-3 py-1 rounded-full border border-emerald-500/40">
              <Sparkles className="w-3.5 h-3.5" /> พิทักษ์ (Perfect Guard): ป้องกันสำเร็จ 100%
            </span>
          ) : missingSentinelCost ? (
            <span className="inline-flex items-center justify-center gap-1 text-[11px] font-bold text-amber-300 bg-amber-950/80 px-3 py-1 rounded-full border border-amber-500/60">
              <Trash2 className="w-3.5 h-3.5" /> แตะรูปการ์ดบนมือด้านล่าง 1 ใบเพื่อทิ้งเป็น COST พิทักษ์
            </span>
          ) : finalDefenderPower > attack.totalAttackerPower ? (
            <span className="inline-block text-[11px] font-bold text-emerald-300 bg-emerald-950/70 px-3 py-1 rounded-full border border-emerald-500/40">
              ✓ ป้องกันพ้นแล้ว (+{(finalDefenderPower - attack.totalAttackerPower).toLocaleString()})
            </span>
          ) : finalDefenderPower === attack.totalAttackerPower ? (
            <span className="inline-block text-[11px] font-bold text-amber-300 bg-amber-950/70 px-3 py-1 rounded-full border border-amber-500/40">
              พลังเท่ากัน — ฝ่ายโจมตียังตีเข้าได้!
            </span>
          ) : (
            <span className="inline-block text-[11px] font-bold text-rose-300 bg-rose-950/70 px-3 py-1 rounded-full border border-rose-500/40">
              ต้องการชิลด์อีก +{(attack.totalAttackerPower - finalDefenderPower + 1000).toLocaleString()}
            </span>
          )}
        </div>
      </div>

      {/* Center Guardian (G) Drop Staging Area + Control Buttons */}
      <div className="w-full max-w-xl mx-auto my-auto shrink-0 rounded-3xl bg-slate-900/95 border-2 border-indigo-400/60 p-3.5 sm:p-5 shadow-[0_0_40px_rgba(99,102,241,0.28)] flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-indigo-500/25 border border-indigo-400 text-indigo-200 font-black text-xs flex items-center justify-center">
              <ShieldStatIcon className="w-4 h-4" />
            </div>
            <span className="text-xs sm:text-sm font-black text-white">Guardian Circle (ช่องวางการ์ดกัน)</span>
          </div>
          {onBackToField && (
            <button
              type="button"
              onClick={onBackToField}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-bold text-slate-200 flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-cyan-300" /> กลับไปดูสนาม
            </button>
          )}
        </div>

        {/* Staged Cards Preview on G Circle */}
        <div className="min-h-[84px] rounded-2xl bg-slate-950/85 border border-dashed border-indigo-400/50 p-2.5 flex items-center justify-center gap-2 flex-wrap">
          {selectedIndices.length === 0 && selectedIntercepts.length === 0 ? (
            <span className="text-xs text-slate-400 text-center">
              แตะการ์ดบนมือด้านล่าง หรือ Intercept เพื่อนำมาวางในช่อง G
            </span>
          ) : (
            <>
              {selectedIndices.map((handIdx) => {
                const card = hand[handIdx];
                if (!card) return null;
                return (
                  <div
                    key={`staged-hand-${handIdx}`}
                    onClick={() => {
                      const next = selectedIndices.filter((i) => i !== handIdx);
                      setSelectedIndices(next);
                      if (!next.some((i) => isSentinelCard(hand[i]))) {
                        setSentinelCostIndex(null);
                        setHandMode('GUARD');
                      }
                    }}
                    className="relative cursor-pointer group"
                    title="แตะเพื่อนำออก"
                  >
                    <CardView card={card} size="xs" isGuarding />
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center shadow">
                      <X className="w-2.5 h-2.5" />
                    </span>
                  </div>
                );
              })}
              {selectedIntercepts.map((zone) => {
                const item = interceptableUnits.find((u) => u.zone === zone);
                if (!item) return null;
                return (
                  <div
                    key={`staged-intercept-${zone}`}
                    onClick={() => toggleIntercept(zone)}
                    className="relative cursor-pointer group"
                    title="แตะเพื่อยกเลิก Intercept"
                  >
                    <CardView card={item.unit.card} size="xs" isGuarding />
                    <span className="absolute bottom-0 inset-x-0 bg-amber-400 text-slate-950 text-[7px] font-black text-center rounded-b">
                      INTERCEPT
                    </span>
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center shadow">
                      <X className="w-2.5 h-2.5" />
                    </span>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Dragstrider Guard Grade Block Banner */}
        {typeof attack.guardBlockMinGrade === 'number' && (
          <div className="bg-rose-950/75 border border-rose-500/70 p-2 rounded-xl text-[11px] flex items-center gap-2 text-rose-200 font-bold">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>
              สกิล [แดรกสไตรเดอร์, ลูอาร์ด]: ห้ามคอลการ์ดเกรด {attack.guardBlockMinGrade} ขึ้นไปจากมือลง Guardian Circle!
            </span>
          </div>
        )}

        {/* Tolpaz [GC] +15,000 Shield Ride Deck Return Option */}
        {canPayTolpazCost && (
          <div className="bg-amber-950/70 border border-amber-400/60 p-2.5 rounded-xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black text-amber-300">
                ✨ สกิล ทอลพาส [GC]: คืน Ride Deck 2 ใบจาก Soul/Drop ➔ +15,000 Shield
              </span>
              <button
                type="button"
                onClick={() => {
                  const next = !tolpazUseSkill;
                  setTolpazUseSkill(next);
                  if (next && tolpazSelectedKeys.length === 0) {
                    setTolpazSelectedKeys(
                      rideDeckEligibleForTolpaz.slice(0, 2).map((x) => `${x.source}:${x.index}`)
                    );
                  }
                }}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black cursor-pointer transition-colors ${
                  tolpazUseSkill
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-amber-200 border border-amber-400/50'
                }`}
              >
                {tolpazUseSkill ? 'เปิดใช้ (+15,000)' : 'เปิดใช้สกิลนี้'}
              </button>
            </div>
            {tolpazUseSkill && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {rideDeckEligibleForTolpaz.map((item) => {
                  const key = `${item.source}:${item.index}`;
                  const isPicked = tolpazSelectedKeys.includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        if (isPicked) {
                          setTolpazSelectedKeys(tolpazSelectedKeys.filter((k) => k !== key));
                        } else if (tolpazSelectedKeys.length < 2) {
                          setTolpazSelectedKeys([...tolpazSelectedKeys, key]);
                        }
                      }}
                      className={`shrink-0 flex items-center gap-2 p-1.5 pr-2.5 rounded-xl border text-[10px] font-bold cursor-pointer transition-all ${
                        isPicked
                          ? 'bg-amber-400/25 border-amber-400 text-amber-100 ring-2 ring-amber-400'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div className="shrink-0 pointer-events-none">
                        <CardView card={item.card} size="xs" selectionCardView />
                      </div>
                      <div className="flex flex-col items-start min-w-0">
                        <span className="px-1 py-0.5 rounded bg-slate-800 text-[9px] font-mono text-amber-300">
                          {item.source} · G{item.card.grade}
                        </span>
                        <span className="rainbow-card-name max-w-[100px] truncate mt-0.5">
                          {item.card.name}
                        </span>
                        <span className="text-[9px] text-sky-300 font-semibold">
                          S+{(item.card.shield || 0).toLocaleString()}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Elmeda [GC] +15,000 Shield Ride Deck Return Option */}
        {canPayElmedaCost && (
          <div className="bg-emerald-950/70 border border-emerald-400/60 p-2.5 rounded-xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black text-emerald-300">
                สกิล เอลเมด้า [GC]: คืน Ride Deck 2 ใบจาก Soul/Drop ➔ +15,000 Shield
              </span>
              <button
                type="button"
                onClick={() => {
                  const next = !elmedaUseSkill;
                  setElmedaUseSkill(next);
                  if (next && elmedaSelectedKeys.length === 0) {
                    setElmedaSelectedKeys(
                      rideDeckEligibleForTolpaz.slice(0, 2).map((x) => `${x.source}:${x.index}`)
                    );
                  }
                }}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black cursor-pointer transition-colors duration-150 ${
                  elmedaUseSkill
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-slate-800 text-emerald-200 border border-emerald-400/50'
                }`}
              >
                {elmedaUseSkill ? 'เปิดใช้ (+15,000)' : 'เปิดใช้สกิลนี้'}
              </button>
            </div>
            {elmedaUseSkill && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {rideDeckEligibleForTolpaz.map((item) => {
                  const key = `${item.source}:${item.index}`;
                  const isPicked = elmedaSelectedKeys.includes(key);
                  return (
                    <button
                      key={`elmeda-${key}`}
                      type="button"
                      onClick={() => {
                        if (isPicked) {
                          setElmedaSelectedKeys(elmedaSelectedKeys.filter((k) => k !== key));
                        } else if (elmedaSelectedKeys.length < 2) {
                          setElmedaSelectedKeys([...elmedaSelectedKeys, key]);
                        }
                      }}
                      className={`shrink-0 flex items-center gap-2 p-1.5 pr-2.5 rounded-xl border text-[10px] font-bold cursor-pointer transition-all duration-150 ${
                        isPicked
                          ? 'bg-emerald-400/25 border-emerald-400 text-emerald-100 ring-2 ring-emerald-400'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div className="shrink-0 pointer-events-none">
                        <CardView card={item.card} size="xs" selectionCardView />
                      </div>
                      <div className="flex flex-col items-start min-w-0">
                        <span className="px-1 py-0.5 rounded bg-slate-800 text-[9px] font-mono text-emerald-300">
                          {item.source} · G{item.card.grade}
                        </span>
                        <span className="rainbow-card-name max-w-[100px] truncate mt-0.5">
                          {item.card.name}
                        </span>
                        <span className="text-[9px] text-sky-300 font-semibold tabular-nums">
                          S+{(item.card.shield || 0).toLocaleString()}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* King Ludroth 2+ Hand Card Guard Lock Banner */}
        {minHandCardsRequired >= 2 && (
          <div className="bg-amber-950/60 border border-amber-500/70 p-2 rounded-xl text-[11px] flex items-center gap-2 text-amber-200 font-bold">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              สกิล [ลูดรอธ]: ต้องเลือกการ์ดจากมือพร้อมกัน {minHandCardsRequired} ใบขึ้นไป!
              {selectedIndices.length > 0 && selectedIndices.length < minHandCardsRequired
                ? ` (${selectedIndices.length}/${minHandCardsRequired})`
                : ''}
            </span>
          </div>
        )}

        {/* Elementaria Sanctitude Free Play Banner */}
        {hasElementariaSelected && opponentHasTripleDrive && !hasUnitSentinelSelected && (
          <div className="bg-emerald-950/50 border border-emerald-500/60 p-2 rounded-xl text-[11px] flex items-center gap-2 text-emerald-300 font-bold">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              เอเลเมนทาเรีย: คู่แข่งมี Triple Drive ➔ ใช้พิทักษ์ได้ฟรีไม่ต้องทิ้งมือ!
            </span>
          </div>
        )}

        {/* Core Action Buttons: ไม่กัน | ยืนยันกัน */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onPassGuard}
            className="py-2.5 rounded-xl bg-rose-700/90 hover:bg-rose-600 text-white font-black text-xs sm:text-sm tracking-wide shadow-lg cursor-pointer transition-all"
          >
            ไม่กัน
          </button>

          <button
            type="button"
            onClick={handleConfirmGuard}
            disabled={!canConfirmGuard}
            className={`py-2.5 rounded-xl font-black text-xs sm:text-sm tracking-wide flex items-center justify-center gap-1.5 shadow-lg transition-all ${
              canConfirmGuard
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer active:scale-[0.98]'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Check className="w-4 h-4 stroke-[3]" /> ยืนยันกัน ({isPerfectGuardActive ? 'PG' : `+${selectedShieldTotal.toLocaleString()}`})
          </button>
        </div>
      </div>

      {/* Bottom Hand Cards & Below-Interface Intercept Units */}
      <div className="w-full max-w-2xl mx-auto shrink-0 flex flex-col gap-2">
        {/* Hand Strip */}
        <div
          className={`rounded-2xl bg-slate-950/95 border p-2.5 shadow-2xl transition-colors ${
            handMode === 'SENTINEL_COST' && needsSentinelDiscard
              ? 'border-rose-500/80 ring-1 ring-rose-500/40'
              : 'border-slate-800'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
              {handMode === 'SENTINEL_COST' && needsSentinelDiscard ? (
                <>
                  <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                  <span className="text-rose-300 font-black">
                    โหมดเลือกทิ้งเป็น Cost พิทักษ์ — แตะการ์ด 1 ใบ:
                  </span>
                </>
              ) : (
                <span>การ์ดบนมือ ({hand.length} ใบ — แตะเพื่อเลือกวางป้องกัน):</span>
              )}
            </span>

            {needsSentinelDiscard && (
              <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-700">
                <button
                  type="button"
                  onClick={() => setHandMode('GUARD')}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                    handMode === 'GUARD'
                      ? 'bg-emerald-500 text-black'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  การ์ดป้องกัน
                </button>
                <button
                  type="button"
                  onClick={() => setHandMode('SENTINEL_COST')}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                    handMode === 'SENTINEL_COST'
                      ? 'bg-rose-500 text-white'
                      : 'text-amber-300 hover:text-white'
                  }`}
                >
                  {sentinelCostIndex !== null ? '✓ เปลี่ยนการ์ดทิ้ง Cost' : 'เลือกการ์ดทิ้ง Cost'}
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 px-0.5">
            {hand.map((card, idx) => {
              const effShield = getEffectiveShield(card);
              const isSelected = selectedIndices.includes(idx);
              const isSentinelCost = sentinelCostIndex === idx;
              const isElementaria = isElementariaSanctitude(card);
              const isSentinel = isSentinelCard(card);
              const isBlockedByGrade =
                handMode !== 'SENTINEL_COST' &&
                typeof attack.guardBlockMinGrade === 'number' &&
                card.cardType !== 'BLITZ_ORDER' &&
                card.grade >= attack.guardBlockMinGrade &&
                !isSelected;
              const hasOtherBlitzSelected = selectedIndices.some(
                (sIdx) => sIdx !== idx && hand[sIdx]?.cardType === 'BLITZ_ORDER'
              );
              const blitzLimitDisabled =
                card.cardType === 'BLITZ_ORDER' && !isSelected && (playedBlitzOrderThisTurn || hasOtherBlitzSelected);
              const elemDisabled = isElementaria && (!canPlayElementaria || blitzLimitDisabled) && !isSelected;
              const lockedInCostMode = handMode === 'SENTINEL_COST' && needsSentinelDiscard && isSelected;

              return (
                <div
                  key={`${card.id}-${idx}`}
                  onClick={() => toggleCard(idx)}
                  className={`transition-all shrink-0 rounded-lg relative ${
                    elemDisabled || blitzLimitDisabled || lockedInCostMode || isBlockedByGrade
                      ? 'opacity-35 grayscale cursor-not-allowed'
                      : isSelected
                        ? 'ring-2 ring-emerald-400 scale-105 cursor-pointer'
                        : isSentinelCost
                          ? 'ring-2 ring-rose-500 scale-105 cursor-pointer'
                          : handMode === 'SENTINEL_COST' && needsSentinelDiscard
                            ? 'ring-1 ring-rose-400/50 hover:ring-rose-400 cursor-pointer'
                            : 'opacity-90 hover:opacity-100 cursor-pointer'
                  }`}
                >
                  <CardView card={card} size="sm" isGuarding={isSelected} selectionCardView />
                  <div className="text-center text-[9px] font-bold mt-1 flex items-center justify-center gap-0.5">
                    {isBlockedByGrade ? (
                      <span className="text-rose-400 font-black">ห้าม G{attack.guardBlockMinGrade}+</span>
                    ) : blitzLimitDisabled ? (
                      <span className="text-rose-400 font-black">ใช้ 1/เทิร์นแล้ว</span>
                    ) : isElementaria ? (
                      !canPlayElementaria ? (
                        <span className="text-rose-400">ใช้ไม่ได้</span>
                      ) : opponentHasTripleDrive ? (
                        <span className="text-emerald-300 font-black">พิทักษ์ (ฟรี!)</span>
                      ) : (
                        <span className="text-amber-300 font-black">พิทักษ์ (ทิ้ง 1)</span>
                      )
                    ) : isSentinel ? (
                      <span className="text-amber-300 font-black">พิทักษ์ (PG)</span>
                    ) : (
                      <span className={`inline-flex items-center gap-0.5 ${effShield > (card.shield || 0) ? 'text-emerald-300 font-black' : 'text-sky-300'}`}>
                        <ShieldStatIcon className="w-2.5 h-2.5" />
                        +{effShield.toLocaleString()}
                      </span>
                    )}
                  </div>
                  {isSentinelCost && (
                    <div className="absolute top-1 inset-x-1 bg-rose-600/95 text-white text-[8px] font-black px-1 py-0.5 rounded shadow text-center border border-rose-300/60">
                      ทิ้งเป็น Cost
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Rear-Guards Able to Intercept (Shown Below Guard Interface) */}
        {interceptableUnits.length > 0 && (
          <div className="rounded-2xl bg-amber-950/85 border border-amber-500/60 p-2.5 shadow-xl">
            <span className="text-[11px] font-black text-amber-300 mb-1.5 flex items-center gap-1">
              <ShieldStatIcon className="w-3.5 h-3.5" /> เรียร์การ์ดที่ Intercept ได้ (แตะเพื่อร่วมป้องกัน):
            </span>
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
              {interceptableUnits.map(({ zone, unit, shield }) => {
                const isSelected = selectedIntercepts.includes(zone);
                return (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => toggleIntercept(zone)}
                    className={`shrink-0 flex items-center gap-2 p-1.5 pr-3 rounded-xl border text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-amber-400 text-slate-950 border-amber-200 ring-2 ring-emerald-400 font-black shadow-lg'
                        : 'bg-slate-900/90 text-slate-100 border-slate-700 hover:border-amber-400'
                    }`}
                  >
                    <div className="shrink-0 pointer-events-none">
                      <CardView card={unit.card} unit={unit} size="xs" isGuarding={isSelected} selectionCardView />
                    </div>
                    <div className="flex flex-col text-xs">
                      <span className="text-[10px] opacity-80 font-mono">{zone.replace('RC_', '')}</span>
                      <span className={`font-bold truncate max-w-[110px] ${isSelected ? 'text-slate-950' : 'rainbow-card-name'}`}>
                        {unit.card.name}
                      </span>
                      <span className={`font-black inline-flex items-center gap-1 ${isSelected ? 'text-slate-950' : 'text-sky-300'}`}>
                        <ShieldStatIcon className="w-3 h-3" />+{shield.toLocaleString()} Shield
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  );
};
