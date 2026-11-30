import React, { useState, useEffect, useRef } from 'react';
import { Card, CostStep, UnitZone, PendingFieldRcCall, PlayerField, ResolvedCostSelection, VairinaRetireState } from '../types/game';
import { CardView } from './CardView';
import {
  TwoStepCostView,
  TwoStepProgressBar,
  useTwoStepCost,
} from './TwoStepCostShell';
import { Flame, X, Skull, MapPin } from 'lucide-react';
import { soundFx } from '../utils/sound';
import { isProtectedFromOpponentChoice } from '../utils/gameLogic';

interface VairinaRetireModalProps {
  retireState: VairinaRetireState | null;
  soul: Card[];
  player?: PlayerField | null;
  opponentRearguards: PlayerField['rearguards'];
  opponentOrderZone?: Card[];
  opponentPlayer?: PlayerField | null;
  onPickRcOnField?: (req: PendingFieldRcCall) => void;
  onConfirm: (soulIndices: number[], targetOpponentRcZone: UnitZone, paidCost?: ResolvedCostSelection) => void;
  onCancel: () => void;
}

const VAIRINA_RETIRE_STEPS: CostStep[] = [{ kind: 'SB', count: 2, label: 'Soul Blast (2)' }];

export const VairinaRetireModal: React.FC<VairinaRetireModalProps> = ({
  retireState,
  soul,
  player = null,
  opponentRearguards,
  opponentOrderZone = [],
  opponentPlayer = null,
  onPickRcOnField,
  onConfirm,
  onCancel,
}) => {
  const [selectedTargetZone, setSelectedTargetZone] = useState<UnitZone | null>(null);
  const [inlineCost, setInlineCost] = useState<ResolvedCostSelection>({});
  const autoOpenedRef = useRef<boolean>(false);

  const isOpen = Boolean(retireState);
  const { step, goToSkill, backToCost } = useTwoStepCost(isOpen, true);

  // Find all active opponent rear-guards
  const opponentHasSugar = opponentOrderZone.some((c) => c.id === 'order-tachyon-sugar');
  const opponentTargets: {
    zone: UnitZone;
    unit: NonNullable<PlayerField['rearguards'][keyof PlayerField['rearguards']]>;
    isResist: boolean;
  }[] = [];
  (Object.keys(opponentRearguards) as (keyof typeof opponentRearguards)[]).forEach((z) => {
    const unit = opponentRearguards[z];
    if (unit) {
      const isTrickstar =
        unit.card.name === 'ทริกสตาร์' || unit.card.name === 'Trickstar' || unit.card.id === 'de-005';
      const isPocketOrCafe =
        unit.card.name.includes('พ็อกเก็จ') ||
        unit.card.name.includes('คาเฟ่') ||
        unit.card.id === 'jungle-pocket' ||
        unit.card.id === 'manhattan-cafe';
      const isResist = opponentPlayer
        ? isProtectedFromOpponentChoice(opponentPlayer, z as UnitZone)
        : isTrickstar || (opponentHasSugar && isPocketOrCafe) || (unit.cannotBeChosenOppTurns || 0) > 0;
      opponentTargets.push({
        zone: z as UnitZone,
        unit,
        isResist,
      });
    }
  });

  const nonResistTargets = opponentTargets.filter((t) => !t.isResist);

  useEffect(() => {
    if (retireState) {
      setSelectedTargetZone(nonResistTargets[0]?.zone || null);
      setInlineCost({});
      autoOpenedRef.current = false;
    } else {
      autoOpenedRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(retireState)]);

  useEffect(() => {
    if (!isOpen || step !== 'SKILL' || !onPickRcOnField || nonResistTargets.length === 0 || autoOpenedRef.current) return;
    autoOpenedRef.current = true;
    onPickRcOnField({
      title: 'เวลรีนา (overDress) — เลือกรีไทร์เรียร์การ์ดคู่แข่ง 1 ใบ',
      subtitle: 'แตะเลือกช่องเรียร์การ์ด (RC) บนสนามของคู่ต่อสู้ที่ต้องการรีไทร์',
      targetSide: 'OPPONENT',
      requireOccupied: true,
      allowedZones: nonResistTargets.map((t) => t.zone),
      highlightVariant: 'RETIRE',
      onSelectZone: (zone) => setSelectedTargetZone(zone),
      onCancel: () => {},
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, step, onPickRcOnField, nonResistTargets.length]);

  if (!retireState) return null;

  const effectivePlayer = player ?? ({ soul, damage: [] } as unknown as PlayerField);

  const handleConfirm = () => {
    if (!selectedTargetZone) return;
    soundFx.playAttack();
    const chosenSoul = inlineCost.sbIndices || [0, 1];
    onConfirm(chosenSoul, selectedTargetZone, inlineCost);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
      <div className="bg-gradient-to-b from-slate-900 via-rose-950/60 to-slate-950 border-2 border-red-500 rounded-3xl p-5 max-w-lg w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-red-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider block">
                AUTO[RC] · เวลรีนา (<span className="text-red-400">overDress</span>)
              </span>
              <h3 className="text-sm font-black text-white">
                จ่าย COST [SB(2)] เพื่อเลือก รีไทร์ เรียร์การ์ดของคู่แข่ง 1 ใบ
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <TwoStepProgressBar
          step={step}
          hasCost={true}
          costSummary="SB(2)"
          onBackToCost={backToCost}
        />

        {step === 'COST' ? (
          <TwoStepCostView
            player={effectivePlayer}
            steps={VAIRINA_RETIRE_STEPS}
            value={inlineCost}
            onChange={setInlineCost}
            canAfford={effectivePlayer.soul.length >= 2}
            insufficientMessage="การ์ดใน Soul ไม่พอสำหรับจ่าย [SB(2)]"
            skillPreview={
              <span>
                จ่าย <span className="font-bold text-amber-300">[SB(2)]</span> จากในโซลก่อนเพื่อเลือกเรียร์การ์ดของคู่แข่ง 1 ใบรีไทร์
              </span>
            }
            costSelectorTitle="เลือกโซล 2 ใบเพื่อจ่าย [SB(2)]"
            cancelLabel="ไม่ใช้สกิล (โจมตีปกติ)"
            confirmCostLabel="ยืนยันจ่าย [SB(2)] ➔ ไปเลือกเป้าหมายรีไทร์"
            onCancel={onCancel}
            onProceedToSkill={goToSkill}
          />
        ) : (
          <>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-amber-300 block">
                  เลือกเรียร์การ์ดของฝ่ายตรงข้ามที่ต้องการรีไทร์:
                </span>
                {onPickRcOnField && opponentTargets.some((t) => !t.isResist) && (
                  <button
                    type="button"
                    onClick={() => {
                      onPickRcOnField({
                        title: 'เวลรีนา (overDress) — เลือกรีไทร์เรียร์การ์ดคู่แข่ง 1 ใบ',
                        subtitle: 'แตะเลือกช่องเรียร์การ์ด (RC) บนสนามของคู่ต่อสู้ที่ต้องการรีไทร์',
                        targetSide: 'OPPONENT',
                        requireOccupied: true,
                        allowedZones: opponentTargets.filter((t) => !t.isResist).map((t) => t.zone),
                        highlightVariant: 'RETIRE',
                        onSelectZone: (zone) => setSelectedTargetZone(zone),
                        onCancel: () => {},
                      });
                    }}
                    className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/70 text-[10px] font-black text-rose-200 flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <MapPin className="w-3 h-3" /> จิ้มบนสนามคู่แข่ง
                  </button>
                )}
              </div>

              {opponentTargets.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-xs bg-slate-950/40 rounded-xl border border-dashed border-slate-800">
                  ฝ่ายตรงข้ามไม่มีเรียร์การ์ดในสนาม
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                  {opponentTargets.map(({ zone, unit, isResist }) => (
                    <button
                      key={zone}
                      type="button"
                      disabled={isResist}
                      onClick={() => !isResist && setSelectedTargetZone(zone)}
                      className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                        isResist
                          ? 'bg-slate-950/40 border-slate-800 text-slate-500 cursor-not-allowed opacity-60'
                          : selectedTargetZone === zone
                            ? 'bg-rose-950/80 border-rose-500 ring-2 ring-rose-500/60 text-white shadow-lg shadow-rose-950/50 cursor-pointer'
                            : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-300 cursor-pointer'
                      }`}
                    >
                      <div className="shrink-0">
                        <CardView card={unit.card} size="xs" selectionCardView />
                      </div>
                      <div className="flex-1 truncate">
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-amber-400 font-bold uppercase">
                            {zone.replace('RC_', '')}
                          </span>
                          {isResist && (
                            <span className="text-[8px] bg-rose-950 text-rose-300 border border-rose-600 px-1 rounded font-bold">
                              Resist
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-bold block truncate text-white">
                          {unit.card.name}
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          G{unit.card.grade} · {unit.card.power.toLocaleString()}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
              >
                ไม่ใช้สกิล (โจมตีปกติ)
              </button>
              <button
                type="button"
                disabled={!selectedTargetZone}
                onClick={handleConfirm}
                className={`px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg transition-transform ${
                  selectedTargetZone
                    ? 'bg-gradient-to-r from-red-600 to-rose-600 hover:brightness-110 text-white shadow-red-600/30 active:scale-95 cursor-pointer'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-50'
                }`}
              >
                <Skull className="w-4 h-4" />
                <span>ยืนยันรีไทร์ยูนิตนี้</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
