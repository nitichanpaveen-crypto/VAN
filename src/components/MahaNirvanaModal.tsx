import React, { useState, useEffect } from 'react';
import { Card, CostStep, PendingFieldRcCall, UnitZone, PlayerField, ResolvedCostSelection } from '../types/game';
import { CardView } from './CardView';
import {
  TwoStepCostView,
  TwoStepProgressBar,
  hasAnyEffectiveCost,
  useTwoStepCost,
} from './TwoStepCostShell';
import { Crown, X, Check, ArrowRight, ShieldAlert, Zap } from 'lucide-react';

interface MahaNirvanaModalProps {
  isOpen: boolean;
  hand: Card[];
  soul: Card[];
  drop: Card[];
  damage: { card: Card; isFaceUp: boolean }[];
  player?: PlayerField | null;
  opponentDamageCount: number;
  rearguards: PlayerField['rearguards'];
  onClose: () => void;
  onConfirm: (payload: {
    fromSoul: boolean;
    handIndex?: number;
    soulIndex?: number;
    dropG0Index: number;
    targetZone: UnitZone;
    paidCost?: ResolvedCostSelection;
  }) => void;
  onPickRcOnField?: (req: PendingFieldRcCall) => void;
}

const MAHA_CB_STEPS: CostStep[] = [{ kind: 'CB', count: 1, label: 'Counter Blast (1)' }];

export const MahaNirvanaModal: React.FC<MahaNirvanaModalProps> = ({
  isOpen,
  hand,
  soul,
  drop,
  damage,
  player = null,
  opponentDamageCount,
  rearguards,
  onClose,
  onConfirm,
  onPickRcOnField,
}) => {
  const hasFaceUpDamage = damage.some((d) => d.isFaceUp);

  const nirvanaInHand = hand
    .map((card, index) => ({ card, index }))
    .filter((item) => item.card.name.includes('เนอร์วานา') || item.card.name.includes('Nirvana'));

  const nirvanaInSoul = soul
    .map((card, index) => ({ card, index }))
    .filter((item) => item.card.name.includes('เนอร์วานา') || item.card.name.includes('Nirvana'));

  const grade0DropCards = drop
    .map((card, index) => ({ card, index }))
    .filter((item) => item.card.grade === 0);

  const [costSource, setCostSource] = useState<'HAND' | 'SOUL'>(
    nirvanaInSoul.length > 0 ? 'SOUL' : 'HAND'
  );
  const [selectedHandIndex, setSelectedHandIndex] = useState<number | null>(
    nirvanaInHand.length > 0 ? nirvanaInHand[0].index : null
  );
  const [selectedSoulIndex, setSelectedSoulIndex] = useState<number | null>(
    nirvanaInSoul.length > 0 ? nirvanaInSoul[0].index : null
  );
  const [selectedDropIndex, setSelectedDropIndex] = useState<number | null>(
    grade0DropCards.length > 0 ? grade0DropCards[0].index : null
  );
  const emptyRc = (['RC_BACK_CENTER', 'RC_BACK_LEFT', 'RC_BACK_RIGHT', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT'] as UnitZone[]).find(
    (z) => !rearguards[z as keyof typeof rearguards]
  ) || 'RC_BACK_CENTER';
  const [selectedZone, setSelectedZone] = useState<UnitZone>(emptyRc);
  const [inlineCost, setInlineCost] = useState<ResolvedCostSelection>({});

  const effectivePlayer = player ?? ({ damage, soul } as unknown as PlayerField);
  const hasCost = hasAnyEffectiveCost(effectivePlayer, MAHA_CB_STEPS);
  const { step, goToSkill, backToCost } = useTwoStepCost(isOpen, hasCost);

  useEffect(() => {
    if (isOpen) {
      setCostSource(nirvanaInSoul.length > 0 ? 'SOUL' : 'HAND');
      setSelectedHandIndex(nirvanaInHand.length > 0 ? nirvanaInHand[0].index : null);
      setSelectedSoulIndex(nirvanaInSoul.length > 0 ? nirvanaInSoul[0].index : null);
      setSelectedDropIndex(grade0DropCards.length > 0 ? grade0DropCards[0].index : null);
      setSelectedZone(emptyRc);
      setInlineCost({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const rcOptions: { zone: UnitZone; label: string }[] = [
    { zone: 'RC_FRONT_LEFT', label: 'เรียร์หน้าซ้าย (FL)' },
    { zone: 'RC_FRONT_RIGHT', label: 'เรียร์หน้าขวา (FR)' },
    { zone: 'RC_BACK_LEFT', label: 'เรียร์หลังซ้าย (BL)' },
    { zone: 'RC_BACK_CENTER', label: 'เรียร์หลังกลาง (BC)' },
    { zone: 'RC_BACK_RIGHT', label: 'เรียร์หลังขวา (BR)' },
  ];

  const hasNirvanaPicked =
    (costSource === 'HAND' && selectedHandIndex !== null) ||
    (costSource === 'SOUL' && selectedSoulIndex !== null);

  const canExecute = hasFaceUpDamage && hasNirvanaPicked && selectedDropIndex !== null;

  const handleExecute = () => {
    if (!canExecute || selectedDropIndex === null) return;
    const costSnap = { ...inlineCost };
    if (onPickRcOnField) {
      const fromSoul = costSource === 'SOUL';
      const handIdx = fromSoul ? undefined : selectedHandIndex!;
      const soulIdx = fromSoul ? selectedSoulIndex! : undefined;
      const dIdx = selectedDropIndex;
      const targetCard = drop[dIdx];
      onPickRcOnField({
        title: `เลือกช่อง RC บนสนามเพื่อคอล ${targetCard?.name || 'เกรด 0'}`,
        subtitle: 'มหาเนอร์วานา [ACT][VC]',
        selectedCard: targetCard,
        onSelectZone: (zone) => {
          onConfirm({
            fromSoul,
            handIndex: handIdx,
            soulIndex: soulIdx,
            dropG0Index: dIdx,
            targetZone: zone,
            paidCost: costSnap,
          });
          onClose();
        },
        onCancel: () => {},
      });
      return;
    }

    onConfirm({
      fromSoul: costSource === 'SOUL',
      handIndex: costSource === 'HAND' ? selectedHandIndex! : undefined,
      soulIndex: costSource === 'SOUL' ? selectedSoulIndex! : undefined,
      dropG0Index: selectedDropIndex,
      targetZone: selectedZone,
      paidCost: costSnap,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-gradient-to-b from-slate-900 via-rose-950/50 to-slate-950 border-2 border-red-500 rounded-3xl p-5 max-w-2xl w-full shadow-2xl flex flex-col gap-4 text-white max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-red-500/30 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-red-500/20 border border-red-500/50 flex items-center justify-center text-amber-400">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-amber-300">
                สกิล [ACT][VC] 1/Turn · มังกรที่แท้จริงแห่งวงแหวนสวรรค์ มหาเนอร์วานา
              </h3>
              <p className="text-[11px] text-slate-300">
                จ่าย COST [CB(1) &amp; นำ &quot;เนอร์วานา&quot; จากมือหรือโซลลงดรอป] ➔ ชุบชีวิต G0 &amp; ยิง 1 ดาเมจใส่คู่แข่ง!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <TwoStepProgressBar
          step={step}
          hasCost={hasCost}
          costSummary="CB(1)"
          onBackToCost={backToCost}
        />

        {step === 'COST' ? (
          <TwoStepCostView
            player={effectivePlayer}
            steps={MAHA_CB_STEPS}
            value={inlineCost}
            onChange={setInlineCost}
            canAfford={hasFaceUpDamage && (nirvanaInHand.length > 0 || nirvanaInSoul.length > 0)}
            insufficientMessage={
              !hasFaceUpDamage
                ? 'ไม่มีดาเมจหงายหน้าสำหรับจ่าย Counter Blast (CB(1))'
                : 'ไม่พบการ์ด "เนอร์วานา" ในมือหรือในโซล'
            }
            skillPreview={
              <span>
                เลือกดาเมจหงายเพื่อจ่าย <span className="font-bold text-amber-300">[CB(1)]</span> ก่อน จากนั้นไปเลือก &quot;เนอร์วานา&quot; ลงดรอป &amp; ชุบเกรด 0 ลง RC
              </span>
            }
            costSelectorTitle="เลือกดาเมจหงายเพื่อคว่ำจ่าย [CB(1)]"
            cancelLabel="ยกเลิก"
            confirmCostLabel="ยืนยันจ่าย [CB(1)] ➔ ไปขั้นเลือกการ์ด"
            onCancel={onClose}
            onProceedToSkill={goToSkill}
          />
        ) : (
          <>
            {/* Damage Check Effect Preview */}
            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-400 shrink-0" />
                <div>
                  <span className="font-bold block text-white">
                    ผลสร้างความเสียหาย: แวนการ์ดคู่แข่งมีดาเมจ {opponentDamageCount}/6
                  </span>
                  <span className="text-[11px] text-slate-300">
                    {opponentDamageCount <= 4
                      ? '💥 สร้างความเสียหายทันที 1 ดาเมจใส่แวนการ์ดคู่แข่ง (ไม่ต้องโจมตี! คู่แข่งทำการดาเมจเช็ค 1 ใบ)'
                      : '⚠️ คู่แข่งมีดาเมจ 5 ใบ จึงไม่สามารถสร้างความเสียหายได้จากสกิลนี้ (แต่ยังชุบชีวิตเกรด 0 ได้)'}
                  </span>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-xl text-[11px] font-black shrink-0 ${
                  opponentDamageCount <= 4
                    ? 'bg-red-500/20 text-red-300 border border-red-500/50'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}
              >
                {opponentDamageCount <= 4 ? '+1 DAMAGE' : 'NO DAMAGE'}
              </span>
            </div>

            {nirvanaInHand.length === 0 && nirvanaInSoul.length === 0 && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <span>ไม่พบการ์ดที่มีคำว่า &quot;เนอร์วานา&quot; ในมือหรือในโซลสำหรับจ่ายค่าคอส</span>
              </div>
            )}

            {grade0DropCards.length === 0 && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <span>ไม่พบการ์ดเกรด 0 ใน Drop Zone สำหรับชุบชีวิต (เช่น Trickstar หรือทริกเกอร์)</span>
              </div>
            )}

            {/* Choose Nirvana from Hand or Soul */}
            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center text-[11px] font-black">
                    1
                  </span>
                  เลือกการ์ด &quot;เนอร์วานา&quot; เพื่อนำลงดรอปโซน:
                </span>
                <div className="flex gap-1 bg-slate-900 p-0.5 rounded-xl border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setCostSource('SOUL')}
                    disabled={nirvanaInSoul.length === 0}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      costSource === 'SOUL'
                        ? 'bg-amber-500 text-slate-950 shadow-md'
                        : 'text-slate-400 hover:text-white disabled:opacity-40'
                    }`}
                  >
                    จากในโซล ({nirvanaInSoul.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setCostSource('HAND')}
                    disabled={nirvanaInHand.length === 0}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      costSource === 'HAND'
                        ? 'bg-amber-500 text-slate-950 shadow-md'
                        : 'text-slate-400 hover:text-white disabled:opacity-40'
                    }`}
                  >
                    จากบนมือ ({nirvanaInHand.length})
                  </button>
                </div>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-2 pt-1 max-h-48">
                {(costSource === 'SOUL' ? nirvanaInSoul : nirvanaInHand).map(({ card, index }) => {
                  const isSelected =
                    costSource === 'SOUL' ? selectedSoulIndex === index : selectedHandIndex === index;
                  return (
                    <div
                      key={`cost-nirvana-${index}`}
                      onClick={() => {
                        if (costSource === 'SOUL') setSelectedSoulIndex(index);
                        else setSelectedHandIndex(index);
                      }}
                      className={`shrink-0 cursor-pointer p-1 rounded-xl border transition-all ${
                        isSelected
                          ? 'border-amber-400 bg-amber-500/25 ring-2 ring-amber-400 scale-105'
                          : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                      }`}
                    >
                      <CardView card={card} size="xs" selectionCardView />
                      <div className="text-[9px] text-center font-bold text-slate-300 truncate max-w-[65px] mt-0.5">
                        {card.name}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Choose Grade 0 from Drop Zone */}
            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex flex-col gap-2">
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center text-[11px] font-black">
                  2
                </span>
                เลือกการ์ดเกรด 0 จาก Drop Zone 1 ใบ เพื่อชุบชีวิตคอลลง RC:
              </span>
              <div className="flex gap-2 overflow-x-auto pb-2 pt-1 max-h-48">
                {grade0DropCards.map(({ card, index }) => {
                  const isSelected = selectedDropIndex === index;
                  return (
                    <div
                      key={`maha-drop-g0-${index}`}
                      onClick={() => setSelectedDropIndex(index)}
                      className={`shrink-0 cursor-pointer p-1 rounded-xl border transition-all ${
                        isSelected
                          ? 'border-emerald-400 bg-emerald-500/25 ring-2 ring-emerald-400 scale-105'
                          : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                      }`}
                    >
                      <CardView card={card} size="xs" selectionCardView />
                      <div className="text-[9px] text-center font-bold text-emerald-300 truncate max-w-[65px] mt-0.5">
                        {card.name} (G0)
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {!onPickRcOnField && (
              <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 flex flex-col gap-2">
                <span className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-indigo-500 text-white flex items-center justify-center text-[11px] font-black">
                    3
                  </span>
                  เลือกช่อง Rear-guard Circle (RC) ที่ต้องการวาง:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {rcOptions.map((opt) => {
                    const isSelected = selectedZone === opt.zone;
                    const currentUnit = rearguards[opt.zone as keyof typeof rearguards];
                    return (
                      <button
                        key={opt.zone}
                        type="button"
                        onClick={() => setSelectedZone(opt.zone)}
                        className={`p-2.5 rounded-xl border text-left transition-all text-xs flex flex-col justify-between cursor-pointer ${
                          isSelected
                            ? 'border-indigo-400 bg-indigo-500/25 ring-2 ring-indigo-400/40 text-indigo-200 shadow-md'
                            : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-bold text-[11px]">{opt.label}</span>
                          {isSelected && <Check className="w-4 h-4 text-indigo-400 shrink-0" />}
                        </div>
                        <span className="text-[10px] text-slate-400 mt-1 truncate">
                          {currentUnit ? `มียูนิตเดิม: ${currentUnit.card.name}` : 'ช่องว่าง'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-1/3 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={!canExecute}
                onClick={handleExecute}
                className={`w-full sm:w-2/3 py-3.5 px-5 rounded-2xl font-black text-xs uppercase tracking-wider shadow-xl flex items-center justify-center gap-2 transition-all ${
                  canExecute
                    ? 'bg-gradient-to-r from-red-600 via-rose-500 to-amber-400 hover:brightness-110 text-slate-950 active:scale-95 cursor-pointer shadow-red-500/30'
                    : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <Crown className="w-4 h-4" />
                <span>
                  {onPickRcOnField
                    ? 'เลือกช่อง RC บนสนาม (ชุบ G0 & ยิง 1 ดาเมจ!)'
                    : 'ยืนยันใช้สกิล ➔ ชุบ G0 & ยิง 1 ดาเมจ!'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
