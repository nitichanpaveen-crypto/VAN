import React, { useState, useEffect } from 'react';
import { Card, TriggerType, UnitZone, TriggerResolution, PlayerField } from '../types/game';
import { soundFx } from '../utils/sound';
import { Sparkles, Swords, Flame, Heart, X, Check, ArrowRight } from 'lucide-react';
import { CardView } from './CardView';
import { getTriggerIconMeta } from '../utils/triggerAura';
import { resolveCardImageUrl } from '../utils/cardImage';
import { isBlessfavorOt } from '../utils/gameLogic';

interface SelectableUnit {
  zone: UnitZone;
  label: string;
  name: string;
  grade: number;
  power: number;
  critical: number;
  isFrontRow: boolean;
  card: Card;
}

export interface TriggerAnimationModalProps {
  activeTrigger: TriggerResolution;
  recipientField?: PlayerField;
  opponentDamageCount?: number;
  isMe: boolean;
  onResolve: (
    powerZone: UnitZone,
    criticalZone?: UnitZone,
    healDamageIndex?: number,
    overTriggerSecondaryZone?: UnitZone,
    overTriggerDropIndex?: number
  ) => void;
}

export const TriggerAnimationModal: React.FC<TriggerAnimationModalProps> = ({
  activeTrigger,
  recipientField,
  opponentDamageCount = 0,
  isMe,
  onResolve,
}) => {
  const card = activeTrigger.triggerCard;
  const triggerType = activeTrigger.triggerType;
  const isDamageCheck = activeTrigger.isDamageCheck;
  const [iconLoadFailed, setIconLoadFailed] = useState(false);

  const isValnout = card.id === 'ot-valnout' || card.name.includes('วอลเนาท์');
  const isIdosfaro = card.id === 'ot-idosfaro' || card.name.includes('อิดอสฟาโร');
  const isEldobreath = card.id === 'bg-tr-eldobreath' || card.name.includes('เอล่า') || card.name.includes('กองยานสุริยะ');
  const isBlessfavor = isBlessfavorOt(card);
  const isDragonOt = card.nation === 'Dragon Empire' || (!isValnout && !isIdosfaro && !isEldobreath && !isBlessfavor && recipientField?.nation === 'Dragon Empire' && card.nation === 'None');

  const standingRgUnits: { zone: UnitZone; label: string; name: string; power: number; card: Card }[] = [];
  const rgConfig: { zone: UnitZone; label: string; isFrontRow: boolean }[] = [
    { zone: 'RC_FRONT_LEFT', label: 'เรียร์หน้าซ้าย (FL)', isFrontRow: true },
    { zone: 'RC_FRONT_RIGHT', label: 'เรียร์หน้าขวา (FR)', isFrontRow: true },
    { zone: 'RC_BACK_LEFT', label: 'เรียร์หลังซ้าย (BL)', isFrontRow: false },
    { zone: 'RC_BACK_CENTER', label: 'เรียร์หลังกลาง (BC)', isFrontRow: false },
    { zone: 'RC_BACK_RIGHT', label: 'เรียร์หลังขวา (BR)', isFrontRow: false },
  ];

  rgConfig.forEach((cfg) => {
    const unit = recipientField?.rearguards[cfg.zone as keyof typeof recipientField.rearguards];
    if (unit && !unit.isRested) {
      standingRgUnits.push({
        zone: cfg.zone,
        label: cfg.label,
        name: unit.card.name,
        power: unit.card.power + unit.tempPower,
        card: unit.card,
      });
    }
  });

  // Selected targets
  const [selectedPowerZone, setSelectedPowerZone] = useState<UnitZone>('VC');
  const [selectedCriticalZone, setSelectedCriticalZone] = useState<UnitZone>('VC');
  const [selectedHealDamageIndex, setSelectedHealDamageIndex] = useState<number>(
    Math.max(0, (recipientField?.damage.length || 1) - 1)
  );
  const [selectedValnoutRgZone, setSelectedValnoutRgZone] = useState<UnitZone | undefined>(
    standingRgUnits[0]?.zone
  );
  const [selectedIdosfaroDropIndex, setSelectedIdosfaroDropIndex] = useState<number | undefined>(
    recipientField && recipientField.drop.length > 0 ? recipientField.drop.length - 1 : undefined
  );
  const [selectedIdosfaroCritZone, setSelectedIdosfaroCritZone] = useState<UnitZone>('VC');
  const [selectedBlessfavorCritZone, setSelectedBlessfavorCritZone] = useState<UnitZone>('VC');
  const [blessfavorStep, setBlessfavorStep] = useState<'POWER' | 'CRIT'>('POWER');
  const isBlessfavorDrive = triggerType === 'OVER' && isBlessfavor && !isDamageCheck;

  // Reset defaults on new trigger (sound plays immediately during Trigger Zone zoom reveal)
  useEffect(() => {
    setSelectedPowerZone('VC');
    setSelectedCriticalZone('VC');
    setSelectedHealDamageIndex(Math.max(0, (recipientField?.damage.length || 1) - 1));
    setSelectedValnoutRgZone(standingRgUnits[0]?.zone);
    setSelectedIdosfaroDropIndex(
      recipientField && recipientField.drop.length > 0 ? recipientField.drop.length - 1 : undefined
    );
    setSelectedIdosfaroCritZone('VC');
    setSelectedBlessfavorCritZone('VC');
    setBlessfavorStep('POWER');
    setIconLoadFailed(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerType, card.id]);

  // Build selectable units list from recipient's field
  const selectableUnits: SelectableUnit[] = [];

  if (recipientField?.vanguard) {
    selectableUnits.push({
      zone: 'VC',
      label: 'แวนการ์ด (VC)',
      name: recipientField.vanguard.card.name,
      grade: recipientField.vanguard.card.grade,
      power: recipientField.vanguard.card.power + recipientField.vanguard.tempPower,
      critical: (recipientField.vanguard.card.critical || 1) + recipientField.vanguard.tempCritical,
      isFrontRow: true,
      card: recipientField.vanguard.card,
    });
  }

  rgConfig.forEach((cfg) => {
    const unit = recipientField?.rearguards[cfg.zone as keyof typeof recipientField.rearguards];
    if (unit) {
      selectableUnits.push({
        zone: cfg.zone,
        label: cfg.label,
        name: unit.card.name,
        grade: unit.card.grade,
        power: unit.card.power + unit.tempPower,
        critical: (unit.card.critical || 1) + unit.tempCritical,
        isFrontRow: cfg.isFrontRow,
        card: unit.card,
      });
    }
  });

  const canHeal = (recipientField?.damage.length || 0) > 0 && (recipientField?.damage.length || 0) >= opponentDamageCount;
  const canHealForTrigger =
    triggerType === 'OVER' && isBlessfavor && !isDamageCheck
      ? (recipientField?.damage.length || 0) > 0
      : canHeal;

  const handleConfirm = () => {
    const otSecondaryZone = isValnout
      ? selectedValnoutRgZone
      : isIdosfaro
      ? selectedIdosfaroCritZone
      : isBlessfavor
      ? selectedBlessfavorCritZone
      : undefined;
    const otDropIdx = isIdosfaro ? selectedIdosfaroDropIndex : undefined;
    onResolve(
      selectedPowerZone,
      selectedCriticalZone,
      canHealForTrigger ? selectedHealDamageIndex : undefined,
      otSecondaryZone,
      otDropIdx
    );
  };

  const triggerConfig: Record<TriggerType, { title: string; color: string; border: string; bg: string; icon: React.ReactNode; text: string }> = {
    CRITICAL: {
      title: 'CRITICAL TRIGGER!',
      color: 'text-amber-400',
      border: 'border-amber-500/50',
      bg: 'from-amber-950/80 via-yellow-950/40 to-slate-950',
      icon: <Swords className="w-10 h-10 text-amber-400" />,
      text: '+10,000 Power & +1 Critical!',
    },
    FRONT: {
      title: 'FRONT TRIGGER!',
      color: 'text-rose-400',
      border: 'border-rose-500/50',
      bg: 'from-rose-950/80 via-orange-950/40 to-slate-950',
      icon: <Flame className="w-10 h-10 text-rose-400" />,
      text: '+10,000 Power to ALL Front Row Units!',
    },
    DRAW: {
      title: 'DRAW TRIGGER!',
      color: 'text-orange-400',
      border: 'border-orange-500/50',
      bg: 'from-orange-950/80 via-amber-950/40 to-slate-950',
      icon: <Sparkles className="w-10 h-10 text-orange-400" />,
      text: '+10,000 Power & Draw 1 Card!',
    },
    HEAL: {
      title: 'HEAL TRIGGER!',
      color: 'text-emerald-400',
      border: 'border-emerald-500/50',
      bg: 'from-emerald-950/80 via-teal-950/40 to-slate-950',
      icon: <Heart className="w-10 h-10 text-emerald-400" />,
      text: '+10,000 Power & Heal 1 Damage!',
    },
    OVER: {
      title: '★ OVER TRIGGER! ★',
      color: 'text-yellow-300',
      border: 'border-yellow-400/80',
      bg: 'from-purple-950/90 via-amber-900/60 to-black',
      icon: <Sparkles className="w-12 h-12 text-yellow-300" />,
      text: isValnout
        ? '💥 +100,000,000 POWER, จั่ว 1 ใบ & สกิลพิเศษ วอลเนาท์! 💥'
        : isIdosfaro
        ? '💥 +100,000,000 POWER, จั่ว 1 ใบ, เก็บดรอป 1 ใบ & +1 Critical! 💥'
        : isEldobreath
        ? '💥 +100,000,000 POWER, จั่ว 1 ใบ & คูณ 2 Power/Critical แถวหน้าทั้งหมด! 💥'
        : isBlessfavor
        ? '💥 +100,000,000 POWER, จั่วเพิ่ม & โบนัส Critical/Front/Heal เบลสเฟเวอร์! 💥'
        : isDragonOt
        ? '💥 +100,000,000 POWER, STAND VANGUARD & DRAW 1! 💥'
        : '💥 +100,000,000 POWER & DRAW 1 CARD! 💥',
    },
  };

  const current = triggerConfig[triggerType] || triggerConfig.CRITICAL;
  const officialIconMeta = getTriggerIconMeta(triggerType);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90 overflow-y-auto"
      onClick={(e) => {
        // If clicking directly on backdrop outside the modal card, resolve safely with current selection
        if (e.target === e.currentTarget) {
          handleConfirm();
        }
      }}
    >
      <div 
        className={`relative w-full max-w-xl p-5 sm:p-6 rounded-3xl border ${current.border} bg-gradient-to-b ${current.bg} shadow-2xl flex flex-col text-center max-h-[92vh] overflow-y-auto text-white`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Emergency close button so user can NEVER get stuck */}
        <button
          onClick={handleConfirm}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
          title="ยืนยันและปิดหน้าต่าง"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Tag */}
        <div className="flex items-center justify-center gap-2 mb-2">
          <span className="text-xs uppercase font-extrabold tracking-widest px-3 py-1 rounded-full bg-white/10 border border-white/20 text-slate-200">
            {isDamageCheck ? '🛡️ Damage Check Revealed' : '✦ Drive Check Revealed'}
          </span>
        </div>

        {/* Icon & Title */}
        <div className="flex items-center justify-center my-1.5">
          {officialIconMeta && !iconLoadFailed ? (
            <img
              src={resolveCardImageUrl(officialIconMeta.src) ?? undefined}
              alt={officialIconMeta.label}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="sync"
              className="w-20 h-20 object-contain drop-shadow-[0_6px_16px_rgba(0,0,0,0.75)]"
              onError={() => setIconLoadFailed(true)}
            />
          ) : (
            current.icon
          )}
        </div>
        <h1 className={`text-2xl sm:text-3xl font-black tracking-tight ${current.color} drop-shadow-md`}>
          {current.title}
        </h1>
        <p className="text-xs sm:text-sm font-bold text-slate-200 mt-1">
          {current.text}
        </p>

        {/* Revealed Card Banner */}
        <div className="mt-3 p-3 rounded-2xl bg-black/60 border border-white/15 flex items-center gap-3 text-left">
          <CardView card={card} size="xs" selectionCardView />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white truncate">{card.name}</h3>
              <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                triggerType === 'CRITICAL' ? 'bg-amber-500/30 text-amber-300' :
                triggerType === 'FRONT' ? 'bg-red-500/30 text-red-300' :
                triggerType === 'DRAW' ? 'bg-orange-500/30 text-orange-300' :
                triggerType === 'HEAL' ? 'bg-emerald-500/30 text-emerald-300' :
                'bg-yellow-500/30 text-yellow-300'
              }`}>
                {officialIconMeta && !iconLoadFailed && (
                  <img
                    src={resolveCardImageUrl(officialIconMeta.src) ?? undefined}
                    alt={officialIconMeta.label}
                    referrerPolicy="no-referrer"
                    loading="eager"
                    decoding="sync"
                    className="w-3.5 h-3.5 object-contain"
                  />
                )}
                {triggerType}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">{card.nation} · {card.race}</p>
            <p className="text-[11px] font-mono text-amber-400 font-bold mt-0.5 tabular-nums">
              Power: {card.power.toLocaleString()} {card.shield > 0 && `| Shield: +${card.shield.toLocaleString()}`}
            </p>
          </div>
        </div>

        {/* Target Selection Section */}
        {isMe ? (
          <div className="mt-4 flex flex-col gap-3 text-left">
            {triggerType === 'FRONT' ? (
              // FRONT TRIGGER: Auto buffs whole front row
              <div className="p-3.5 rounded-2xl bg-rose-950/40 border border-rose-500/40 text-center">
                <p className="text-sm font-bold text-rose-300 mb-1">
                  🔥 Front Trigger เพิ่มพลัง +10,000 ให้กับยูนิตแถวหน้าทั้งหมดของคุณโดยอัตโนมัติ!
                </p>
                <p className="text-xs text-slate-300">
                  ยูนิตแถวหน้า (แวนการ์ด และเรียร์การ์ดแถวหน้า) จะได้รับพาวเวอร์เพิ่มทันที
                </p>
              </div>
            ) : triggerType === 'CRITICAL' ? (
              // CRITICAL TRIGGER: Must select 1 unit for Power AND 1 unit (can be same) for +1 Critical
              <div className="flex flex-col gap-3">
                {/* 1. Select Power Target */}
                <div className="p-3 rounded-2xl bg-black/40 border border-amber-500/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center text-[11px] font-black">1</span>
                      เลือกยูนิต 1 ตัวในสนามเพื่อรับ +10,000 พาวเวอร์:
                    </span>
                    <span className="text-[11px] font-bold text-slate-400">
                      เลือกแล้ว: <span className="text-amber-300 font-bold">{selectableUnits.find(u => u.zone === selectedPowerZone)?.name || 'แวนการ์ด'}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectableUnits.map((u) => {
                      const isSelected = selectedPowerZone === u.zone;
                      return (
                        <button
                          key={`power-${u.zone}`}
                          type="button"
                          onClick={() => setSelectedPowerZone(u.zone)}
                          className={`p-2 rounded-xl text-left border transition-all text-xs flex items-center gap-2 cursor-pointer ${
                            isSelected
                              ? 'bg-amber-500/25 border-amber-400 text-amber-200 ring-2 ring-amber-400/40 shadow-lg'
                              : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20'
                          }`}
                        >
                          <div className="shrink-0 pointer-events-none">
                            <CardView card={u.card} size="xs" selectionCardView />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between w-full">
                              <span className="text-[10px] font-bold text-slate-400 truncate">{u.label}</span>
                              {isSelected && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                            </div>
                            <span className="font-bold text-white truncate block text-[11px] my-0.5">{u.name}</span>
                            <span className="text-[10px] font-mono text-amber-300">
                              G{u.grade} · {u.power.toLocaleString()} Pow
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Select Critical Target */}
                <div className="p-3 rounded-2xl bg-black/40 border border-red-500/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-red-400 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center text-[11px] font-black">2</span>
                      เลือกยูนิต 1 ตัวในสนามเพื่อรับ +1 Critical (เลือกตัวเดิมซ้ำได้):
                    </span>
                    <span className="text-[11px] font-bold text-slate-400">
                      เลือกแล้ว: <span className="text-red-300 font-bold">{selectableUnits.find(u => u.zone === selectedCriticalZone)?.name || 'แวนการ์ด'}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectableUnits.map((u) => {
                      const isSelected = selectedCriticalZone === u.zone;
                      const isSameAsPower = selectedPowerZone === u.zone;
                      return (
                        <button
                          key={`crit-${u.zone}`}
                          type="button"
                          onClick={() => setSelectedCriticalZone(u.zone)}
                          className={`p-2 rounded-xl text-left border transition-all text-xs flex items-center gap-2 cursor-pointer ${
                            isSelected
                              ? 'bg-red-500/25 border-red-400 text-red-200 ring-2 ring-red-400/40 shadow-lg'
                              : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20'
                          }`}
                        >
                          <div className="shrink-0 pointer-events-none">
                            <CardView card={u.card} size="xs" selectionCardView />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between w-full">
                              <span className="text-[10px] font-bold text-slate-400 truncate">
                                {u.label} {isSameAsPower && <span className="text-[9px] text-amber-400 font-bold">(+10k)</span>}
                              </span>
                              {isSelected && <Check className="w-3.5 h-3.5 text-red-400 shrink-0" />}
                            </div>
                            <span className="font-bold text-white truncate block text-[11px] my-0.5">{u.name}</span>
                            <span className="text-[10px] font-mono text-red-400">
                              G{u.grade} · ★ {u.critical} Crit
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              // DRAW / HEAL / OVER TRIGGER: Select 1 unit for Power (Blessfavor Drive Check uses 2 steps: POWER -> CRIT)
              <div className="p-3 rounded-2xl bg-black/40 border border-white/15">
                {(!isBlessfavorDrive || blessfavorStep === 'POWER') && (
                  <>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                        {isBlessfavorDrive && (
                          <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center text-[11px] font-black">1</span>
                        )}
                        เลือกยูนิต 1 ตัวในสนามเพื่อรับ {triggerType === 'OVER' ? '+100,000,000' : '+10,000'} พาวเวอร์:
                      </span>
                      <span className="text-[11px] font-bold text-slate-400">
                        เลือกแล้ว: <span className="text-amber-300 font-bold">{selectableUnits.find(u => u.zone === selectedPowerZone)?.name || 'แวนการ์ด'}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectableUnits.map((u) => {
                        const isSelected = selectedPowerZone === u.zone;
                        return (
                          <button
                            key={`power-single-${u.zone}`}
                            type="button"
                            onClick={() => setSelectedPowerZone(u.zone)}
                            className={`p-2 rounded-xl text-left border transition-all text-xs flex items-center gap-2 cursor-pointer ${
                              isSelected
                                ? 'bg-amber-500/25 border-amber-400 text-amber-200 ring-2 ring-amber-400/40 shadow-lg'
                                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20'
                            }`}
                          >
                            <div className="shrink-0 pointer-events-none">
                              <CardView card={u.card} size="xs" selectionCardView />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between w-full">
                                <span className="text-[10px] font-bold text-slate-400 truncate">{u.label}</span>
                                {isSelected && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                              </div>
                              <span className="font-bold text-white truncate block text-[11px] my-0.5">{u.name}</span>
                              <span className="text-[10px] font-mono text-amber-300">
                                G{u.grade} · {u.power.toLocaleString()} Pow
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* HEAL TRIGGER / BLESSFAVOR OT: Select Damage Card to Drop */}
                {(triggerType === 'HEAL' || (triggerType === 'OVER' && isBlessfavor && !isDamageCheck)) && canHealForTrigger && recipientField && recipientField.damage.length > 0 && (
                  <div className="mt-3 p-3 rounded-2xl bg-emerald-950/40 border border-emerald-500/40">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                        <Heart className="w-4 h-4 text-emerald-400 fill-current" />
                        เลือกการ์ดในดาเมจโซน 1 ใบเพื่อส่งลงดรอปโซน (ฮีล 1 ดาเมจ):
                      </span>
                      <span className="text-[11px] font-bold text-slate-300">
                        {triggerType === 'OVER' ? `ดาเมจ ${recipientField.damage.length} ใบ` : `ดาเมจ ${recipientField.damage.length} vs คู่แข่ง ${opponentDamageCount}`}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {recipientField.damage.map((dmg, idx) => {
                        const isDmgSelected = selectedHealDamageIndex === idx;
                        return (
                          <button
                            key={`heal-dmg-${idx}`}
                            type="button"
                            onClick={() => setSelectedHealDamageIndex(idx)}
                            className={`p-2 rounded-xl text-left border transition-all text-xs flex items-center gap-2 cursor-pointer ${
                              isDmgSelected
                                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200 ring-2 ring-emerald-400/40 shadow-lg'
                                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20'
                            }`}
                          >
                            <div className="shrink-0 pointer-events-none">
                              <CardView card={dmg.card} size="xs" selectionCardView />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between w-full">
                                <span className="text-[10px] font-bold text-slate-400 truncate">
                                  สล็อต #{idx + 1} {dmg.isFaceUp ? '(หงาย)' : '(คว่ำ)'}
                                </span>
                                {isDmgSelected && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                              </div>
                              <span className="font-bold text-white truncate block text-[11px] my-0.5">{dmg.card.name}</span>
                              <span className="text-[10px] font-mono text-emerald-300">
                                G{dmg.card.grade}{(dmg.card.shield || 0) > 0 ? ` · S+${dmg.card.shield?.toLocaleString()}` : ''}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Valnout Over Trigger Additional Picker */}
                {triggerType === 'OVER' && isValnout && (
                  <div className="mt-3 p-3 rounded-2xl bg-orange-950/40 border border-orange-500/40">
                    {standingRgUnits.length > 0 ? (
                      <>
                        <span className="text-xs font-bold text-orange-300 block mb-2">
                          🔥 เลือกเรียร์การ์ดที่ [Stand] อยู่ 1 ใบเพื่อมอบสกิล [Stand หลังโจมตี] (1/Turn):
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {standingRgUnits.map((rg) => {
                            const isSelected = selectedValnoutRgZone === rg.zone;
                            return (
                              <button
                                key={`valnout-rg-${rg.zone}`}
                                type="button"
                                onClick={() => setSelectedValnoutRgZone(rg.zone)}
                                className={`p-2 rounded-xl text-left border transition-all text-xs flex items-center gap-2 cursor-pointer ${
                                  isSelected
                                    ? 'bg-orange-500/25 border-orange-400 text-orange-100 ring-2 ring-orange-400/40 shadow-lg'
                                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                                }`}
                              >
                                <div className="shrink-0 pointer-events-none">
                                  <CardView card={rg.card} size="xs" selectionCardView />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between w-full">
                                    <span className="text-[10px] font-bold text-slate-400 truncate">{rg.label}</span>
                                    {isSelected && <Check className="w-3.5 h-3.5 text-orange-300 shrink-0" />}
                                  </div>
                                  <span className="font-bold text-white truncate block text-[11px] my-0.5">{rg.name}</span>
                                  <span className="text-[10px] font-mono text-orange-300">
                                    G{rg.card.grade} · {rg.power.toLocaleString()} Pow
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </>
                    ) : (
                      <p className="text-xs text-orange-200 font-semibold">
                        🔥 ไม่มีเรียร์การ์ดที่ [Stand] อยู่บนสนาม: จะจั่วการ์ดเพิ่ม 1 ใบ และเปิดหน้าต่างให้คุณเลือกคอลการ์ดจากมือไม่เกิน 1 ใบลงช่อง RC!
                      </p>
                    )}
                  </div>
                )}

                {/* Idosfaro Over Trigger Additional Pickers */}
                {triggerType === 'OVER' && isIdosfaro && (
                  <div className="mt-3 space-y-2.5">
                    {recipientField && recipientField.drop.length > 0 && (
                      <div className="p-3 rounded-2xl bg-cyan-950/40 border border-cyan-500/40">
                        <span className="text-xs font-bold text-cyan-300 block mb-2">
                          💧 เลือกการ์ด 1 ใบจาก Drop Zone เพื่อนำขึ้นมือ:
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
                          {recipientField.drop.map((dCard, idx) => {
                            const isSelected = selectedIdosfaroDropIndex === idx;
                            return (
                              <button
                                key={`idos-drop-${idx}-${dCard.id}`}
                                type="button"
                                onClick={() => setSelectedIdosfaroDropIndex(idx)}
                                className={`p-2 rounded-xl text-left border transition-all text-xs flex items-center gap-2 cursor-pointer ${
                                  isSelected
                                    ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100 ring-2 ring-cyan-400/40 shadow-lg'
                                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                                }`}
                              >
                                <div className="shrink-0 pointer-events-none">
                                  <CardView card={dCard} size="xs" selectionCardView />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between w-full">
                                    <span className="text-[10px] font-bold text-slate-400">
                                      G{dCard.grade}{(dCard.shield || 0) > 0 ? ` · S+${dCard.shield?.toLocaleString()}` : ''}
                                    </span>
                                    {isSelected && <Check className="w-3.5 h-3.5 text-cyan-300 shrink-0" />}
                                  </div>
                                  <span className="font-bold text-white truncate block text-[11px] my-0.5">{dCard.name}</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="p-3 rounded-2xl bg-red-950/35 border border-red-500/40">
                      <span className="text-xs font-bold text-red-300 block mb-2">
                        ★ เลือกยูนิต 1 ตัวในสนามเพื่อรับ [Critical]+1 จนจบเทิร์น:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {selectableUnits.map((u) => {
                          const isSelected = selectedIdosfaroCritZone === u.zone;
                          return (
                            <button
                              key={`idos-crit-${u.zone}`}
                              type="button"
                              onClick={() => setSelectedIdosfaroCritZone(u.zone)}
                              className={`p-2 rounded-xl text-left border transition-all text-xs flex items-center gap-2 cursor-pointer ${
                                isSelected
                                  ? 'bg-red-500/25 border-red-400 text-red-100 ring-2 ring-red-400/40 shadow-lg'
                                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                              }`}
                            >
                              <div className="shrink-0 pointer-events-none">
                                <CardView card={u.card} size="xs" selectionCardView />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between w-full">
                                  <span className="text-[10px] font-bold text-slate-400 truncate">{u.label}</span>
                                  {isSelected && <Check className="w-3.5 h-3.5 text-red-300 shrink-0" />}
                                </div>
                                <span className="font-bold text-white truncate block text-[11px] my-0.5">{u.name}</span>
                                <span className="text-[10px] font-mono text-red-300">G{u.grade} · ★ {u.critical} Crit</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Blessfavor Over Trigger Critical +1 Picker (Step 2) */}
                {isBlessfavorDrive && blessfavorStep === 'CRIT' && (
                  <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-500/45">
                    <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5 mb-2">
                      <span className="w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center text-[11px] font-black">2</span>
                      ★ เลือกยูนิต 1 ตัวในสนามเพื่อรับ [Critical]+1 จนจบเทิร์น (เบลสเฟเวอร์):
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectableUnits.map((u) => {
                        const isSelected = selectedBlessfavorCritZone === u.zone;
                        const isSameAsPower = selectedPowerZone === u.zone;
                        return (
                          <button
                            key={`bless-crit-${u.zone}`}
                            type="button"
                            onClick={() => setSelectedBlessfavorCritZone(u.zone)}
                            className={`p-2 rounded-xl text-left border transition-all duration-150 text-xs flex items-center gap-2 cursor-pointer ${
                              isSelected
                                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100 ring-2 ring-emerald-400/40 shadow-lg'
                                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                            }`}
                          >
                            <div className="shrink-0 pointer-events-none">
                              <CardView card={u.card} size="xs" selectionCardView />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between w-full">
                                <span className="text-[10px] font-bold text-slate-400 truncate">
                                  {u.label} {isSameAsPower && <span className="text-[9px] text-amber-400 font-bold">(+100M)</span>}
                                </span>
                                {isSelected && <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />}
                              </div>
                              <span className="font-bold text-white truncate block text-[11px] my-0.5">{u.name}</span>
                              <span className="text-[10px] font-mono text-emerald-300 tabular-nums">G{u.grade} · ★ {u.critical} Crit</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Additional effect notice */}
                <div className="mt-3 p-2 rounded-xl bg-white/5 border border-white/10 text-[11px] text-slate-300">
                  {triggerType === 'DRAW' && '✦ ความสามารถเพิ่มเติม: จั่วการ์ด 1 ใบจากกองการ์ดขึ้นมือโดยอัตโนมัติ'}
                  {triggerType === 'HEAL' && (canHeal ? '✦ ความสามารถเพิ่มเติม: ฟื้นฟู 1 ดาเมจ (เลือกการ์ดด้านบนเพื่อส่งลงดรอปโซน)' : `✦ ความสามารถเพิ่มเติม: จำนวนดาเมจของคุณ (${recipientField?.damage.length || 0}) น้อยกว่าคู่แข่ง (${opponentDamageCount}) จึงไม่ฟื้นฟู แต่ยังได้รับ +10,000 Power`)}
                  {triggerType === 'OVER' && (
                    isValnout
                      ? '💥 ความสามารถเพิ่มเติม [วอลเนาท์]: จั่วการ์ด 1 ใบ + มอบสกิล Stand หลังโจมตีให้ RG ที่เลือก และนำการ์ดนี้เข้าช่องออกจากเกม'
                      : isIdosfaro
                      ? '💥 ความสามารถเพิ่มเติม [อิดอสฟาโร]: จั่วการ์ด 1 ใบ + เก็บ 1 ใบจากดรอปขึ้นมือ + ยูนิตที่เลือกได้รับ +1 Crit และนำการ์ดนี้เข้าช่องออกจากเกม'
                      : isEldobreath
                      ? '💥 ความสามารถเพิ่มเติม [เอล่า]: จั่วการ์ด 1 ใบ + เพิ่ม Power และ Critical ของยูนิตแถวหน้าทั้งหมดเป็น 2 เท่า (เฉพาะ Drive Check) และนำการ์ดนี้เข้าช่องออกจากเกม'
                      : isBlessfavor
                      ? '💥 ความสามารถเพิ่มเติม [เบลสเฟเวอร์]: จั่วรวม 2 ใบ + มอบ +1 Crit ให้ยูนิตที่เลือก + แถวหน้าทั้งหมด +10,000 Power + ฮีล 1 ดาเมจ (เฉพาะ Drive Check)'
                      : isDragonOt
                      ? '💥 ความสามารถเพิ่มเติม: จั่วการ์ด 1 ใบ + สแตนด์แวนการ์ด (เฉพาะ Drive Check) และนำการ์ดนี้เข้าช่องออกจากเกม'
                      : '💥 ความสามารถเพิ่มเติม: จั่วการ์ด 1 ใบ และนำการ์ดนี้ถูกนำออกจากเกม'
                  )}
                </div>
              </div>
            )}

            {/* Confirm Button */}
            {isBlessfavorDrive && blessfavorStep === 'POWER' ? (
              <button
                type="button"
                onClick={() => setBlessfavorStep('CRIT')}
                className="w-full py-3 px-4 rounded-2xl font-black text-sm tracking-wide shadow-xl flex items-center justify-center gap-2 transition-all transform active:scale-95 bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 hover:brightness-110 text-slate-950 ring-2 ring-yellow-300"
              >
                <span>ตกลง (+100,000,000 Power) → เลือก +1 Critical</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : isBlessfavorDrive && blessfavorStep === 'CRIT' ? (
              <div className="flex items-center gap-2 w-full">
                <button
                  type="button"
                  onClick={() => setBlessfavorStep('POWER')}
                  className="py-3 px-4 rounded-2xl font-bold text-sm bg-slate-800 hover:bg-slate-700 text-slate-100 shrink-0"
                >
                  ย้อน
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  className="flex-1 py-3 px-4 rounded-2xl font-black text-sm tracking-wide shadow-xl flex items-center justify-center gap-2 transition-all transform active:scale-95 bg-gradient-to-r from-rose-500 to-amber-400 hover:brightness-110 text-slate-950 ring-2 ring-amber-300"
                >
                  <span>ยืนยันผล Over Trigger (+1 Critical)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleConfirm}
                className={`w-full py-3 px-4 rounded-2xl font-black text-sm tracking-wide shadow-xl flex items-center justify-center gap-2 transition-all transform active:scale-95 ${
                  triggerType === 'CRITICAL'
                    ? 'bg-gradient-to-r from-amber-500 to-red-500 hover:from-amber-400 hover:to-red-400 text-slate-950'
                    : triggerType === 'FRONT'
                    ? 'bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-400 hover:to-rose-500 text-white'
                    : triggerType === 'OVER'
                    ? 'bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 hover:brightness-110 text-slate-950 ring-2 ring-yellow-300'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white'
                }`}
              >
                <span>
                  {triggerType === 'CRITICAL'
                    ? 'ยืนยันผลทริกเกอร์ (+10,000 Power & +1 Critical)'
                    : triggerType === 'FRONT'
                    ? 'ยืนยันผล Front Trigger (+10,000 แถวหน้าทั้งหมด)'
                    : triggerType === 'OVER'
                    ? 'ยืนยันผล Over Trigger (+100,000,000 Power)'
                    : 'ยืนยันผลทริกเกอร์ (+10,000 Power)'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        ) : (
          // When triggered by opponent
          <div className="mt-4 p-4 rounded-2xl bg-black/40 border border-white/10 text-center">
            <p className="text-sm font-bold text-amber-300">
              คู่แข่งเปิดได้ {triggerType} TRIGGER!
            </p>
            <p className="text-xs text-slate-400 mt-1">
              กำลังรอคู่แข่งเลือกเป้าหมายยูนิตในสนาม...
            </p>
            <button
              onClick={handleConfirm}
              className="mt-3 px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-300 transition-colors"
            >
              รับทราบ / ปิดหน้าต่าง
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
