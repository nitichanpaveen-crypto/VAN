import React, { useEffect, useMemo, useState } from 'react';
import { Card, CostStep, DeckSearchState, PendingFieldRcCall, PlayerField, ResolvedCostSelection, UnitZone } from '../types/game';
import { CardView } from './CardView';
import {
  TwoStepCostView,
  TwoStepProgressBar,
  useTwoStepCost,
} from './TwoStepCostShell';
import { Search, X, Check } from 'lucide-react';

interface DeckSearchModalProps {
  searchState: DeckSearchState | null;
  deck: Card[];
  rearguards: PlayerField['rearguards'];
  player?: PlayerField | null;
  onConfirm: (chosenDeckIndex: number, targetRcZone?: UnitZone, paidCost?: ResolvedCostSelection) => void;
  onCancel: () => void;
  onPickRcOnField?: (req: PendingFieldRcCall) => void;
}

const RC_LABELS: Record<UnitZone, string> = {
  VC: 'Vanguard (VC)',
  RC_FRONT_LEFT: 'หน้าซ้าย (FL)',
  RC_FRONT_RIGHT: 'หน้าขวา (FR)',
  RC_BACK_LEFT: 'หลังซ้าย (BL)',
  RC_BACK_CENTER: 'หลังกลาง (BC)',
  RC_BACK_RIGHT: 'หลังขวา (BR)',
};

export const DeckSearchModal: React.FC<DeckSearchModalProps> = ({
  searchState,
  deck,
  rearguards,
  player,
  onConfirm,
  onCancel,
  onPickRcOnField,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const emptyRc = (['RC_BACK_CENTER', 'RC_FRONT_LEFT', 'RC_FRONT_RIGHT', 'RC_BACK_LEFT', 'RC_BACK_RIGHT'] as UnitZone[]).find(
    (z) => !rearguards[z as keyof typeof rearguards]
  ) || 'RC_BACK_CENTER';
  const [selectedZone, setSelectedZone] = useState<UnitZone>(emptyRc);
  const [inlineCost, setInlineCost] = useState<ResolvedCostSelection>({});

  const requiresSb1 = Boolean(searchState?.requiresSb1 && player && player.soul.length > 0);
  const { step, goToSkill, backToCost } = useTwoStepCost(Boolean(searchState), requiresSb1, searchState?.id);

  const eligibleDeckCards = useMemo(() => {
    if (!searchState) return [];
    return deck
      .map((card, idx) => ({ card, idx }))
      .filter(({ card }) => {
        if (searchState.purpose === 'RINO_SEARCH_TRICKSTAR') {
          return card.id === 'de-005' || card.name.includes('ทริคสตาร์') || card.name.toLowerCase().includes('trickstar');
        }
        if (searchState.purpose === 'REIYU_SEARCH_VAIRINA') {
          return card.id === 'de-006' || card.name.includes('เวลรีนา') || card.name.toLowerCase().includes('vairina');
        }
        return card.name.includes(searchState.targetCardName);
      });
  }, [deck, searchState]);

  useEffect(() => {
    setSelectedIndex(null);
    setSelectedZone(emptyRc);
    setInlineCost({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchState?.id]);

  if (!searchState) return null;

  const costSteps: CostStep[] = searchState.requiresSb1
    ? [{ kind: 'SB', count: 1, label: 'Soul Blast (1) เพื่อค้นหา Vairina' }]
    : [];

  const rcOptions: { zone: UnitZone; label: string }[] = [
    { zone: 'RC_FRONT_LEFT', label: 'หน้าซ้าย (FL)' },
    { zone: 'RC_FRONT_RIGHT', label: 'หน้าขวา (FR)' },
    { zone: 'RC_BACK_LEFT', label: 'หลังซ้าย (BL)' },
    { zone: 'RC_BACK_CENTER', label: 'หลังกลาง (BC)' },
    { zone: 'RC_BACK_RIGHT', label: 'หลังขวา (BR)' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div className="relative w-full max-w-xl bg-slate-900 border border-amber-500/50 rounded-2xl p-5 text-white shadow-2xl flex flex-col gap-4 max-h-[90vh]">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Search className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-amber-300">{searchState.title}</h3>
              <p className="text-[11px] text-slate-400">
                ค้นหาการ์ด "{searchState.targetCardName}" จากกองการ์ด
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <TwoStepProgressBar
          step={step}
          hasCost={requiresSb1}
          costSummary="SB(1)"
          onBackToCost={backToCost}
        />

        {step === 'COST' && player ? (
          <TwoStepCostView
            player={player}
            steps={costSteps}
            value={inlineCost}
            onChange={setInlineCost}
            canAfford={player.soul.length >= 1}
            insufficientMessage="การ์ดใน Soul ไม่พอสำหรับจ่าย [SB(1)]"
            skillPreview={
              <span>
                จ่าย <span className="font-bold text-amber-300">[SB(1)]</span> ก่อนเพื่อค้นหาการ์ด "{searchState.targetCardName}" จากกองการ์ด
              </span>
            }
            costSelectorTitle="เลือกการ์ดในโซล 1 ใบเพื่อจ่าย [SB(1)]"
            cancelLabel="ข้าม (ไม่เลือก)"
            confirmCostLabel="ยืนยันจ่าย [SB(1)] ➔ ไปเลือกการ์ดในกอง"
            onCancel={onCancel}
            onProceedToSkill={goToSkill}
          />
        ) : (
          <>
            <div className="flex-1 overflow-y-auto space-y-3">
              <span className="text-xs font-bold text-amber-300 block">
                เลือกการ์ดเป้าหมายในเด็ค ({eligibleDeckCards.length} ใบที่เข้าเงื่อนไข):
              </span>
              {eligibleDeckCards.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-xs">
                  ไม่พบการ์ดเป้าหมายในกองการ์ด
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-2 bg-slate-950/60 rounded-xl border border-slate-800">
                  {eligibleDeckCards.map(({ card, idx }) => {
                    const isSelected = selectedIndex === idx;
                    return (
                      <div
                        key={`search-${card.id}-${idx}`}
                        onClick={() => setSelectedIndex(idx)}
                        className={`p-1.5 rounded-xl border cursor-pointer flex flex-col items-center transition-all ${
                          isSelected
                            ? 'border-amber-400 bg-amber-500/25 ring-2 ring-amber-400 scale-105'
                            : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
                        }`}
                      >
                        <CardView card={card} size="sm" selectionCardView />
                        <span className="text-[10px] font-bold rainbow-card-name mt-1 truncate w-full text-center">
                          {card.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {searchState.actionType === 'CALL_TO_RC' && selectedIndex !== null && !onPickRcOnField && (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <span className="text-xs font-bold text-indigo-300 block">
                    เลือกช่อง Rear-guard Circle (RC) ที่จะคอล:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {rcOptions.map((opt) => (
                      <button
                        key={opt.zone}
                        type="button"
                        onClick={() => setSelectedZone(opt.zone)}
                        className={`p-2 rounded-xl border text-xs font-bold transition-all text-left cursor-pointer ${
                          selectedZone === opt.zone
                            ? 'border-indigo-400 bg-indigo-500/25 text-indigo-200 ring-2 ring-indigo-400/40'
                            : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
              >
                ข้าม (ไม่เลือก)
              </button>
              <button
                type="button"
                disabled={selectedIndex === null}
                onClick={() => {
                  if (selectedIndex === null) return;
                  const costPayload = searchState.requiresSb1 ? inlineCost : undefined;
                  if (searchState.actionType === 'CALL_TO_RC' && onPickRcOnField) {
                    const chosenCard = deck[selectedIndex];
                    const idx = selectedIndex;
                    onPickRcOnField({
                      title: `เลือกช่อง RC บนสนามเพื่อคอล ${chosenCard?.name || 'การ์ด'}`,
                      subtitle: searchState.title,
                      selectedCard: chosenCard,
                      onSelectZone: (zone) => onConfirm(idx, zone, costPayload),
                      onCancel: () => {},
                    });
                    return;
                  }
                  onConfirm(
                    selectedIndex,
                    searchState.actionType === 'CALL_TO_RC' ? selectedZone : undefined,
                    costPayload
                  );
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg ${
                  selectedIndex !== null
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 text-slate-950 active:scale-95 cursor-pointer'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>
                  {searchState.actionType === 'CALL_TO_RC' && onPickRcOnField
                    ? 'เลือกช่อง RC บนสนาม'
                    : 'ยืนยันการเลือก'}
                </span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
