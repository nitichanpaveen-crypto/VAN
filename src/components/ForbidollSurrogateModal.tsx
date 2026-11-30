import React, { useEffect, useMemo, useState } from 'react';
import { Card, GameAction, PendingFieldRcCall, RoomState, UnitZone } from '../types/game';
import { CardView } from './CardView';
import { Check, Layers, Sparkles } from 'lucide-react';

interface ForbidollSurrogateModalProps {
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

interface PickedItem {
  source: 'DECK' | 'DROP';
  index: number;
  card: Card;
  targetRcZone: UnitZone;
}

export const ForbidollSurrogateModal: React.FC<ForbidollSurrogateModalProps> = ({
  roomState,
  myPlayerId,
  onAction,
  onPickRcOnField,
}) => {
  const pending = roomState.pendingForbidollSurrogate;
  const me = roomState.players[myPlayerId];

  const [activeSourceTab, setActiveSourceTab] = useState<'DROP' | 'DECK'>('DROP');
  const [searchedDeck, setSearchedDeck] = useState<boolean>(false);
  const [picked, setPicked] = useState<PickedItem[]>([]);

  const isEligible = (c: Card) =>
    !c.cardType.includes('ORDER') && c.cardType !== 'CREST' && (c.grade === 3 || c.grade === 4);

  const dropCandidates = useMemo(
    () =>
      (me?.drop || [])
        .map((card, index) => ({ source: 'DROP' as const, index, card }))
        .filter((x) => isEligible(x.card)),
    [me?.drop]
  );

  const deckCandidates = useMemo(
    () =>
      (me?.deck || [])
        .map((card, index) => ({ source: 'DECK' as const, index, card }))
        .filter((x) => isEligible(x.card)),
    [me?.deck]
  );

  const isMine = Boolean(pending && pending.playerId === myPlayerId && me);

  useEffect(() => {
    if (!isMine) {
      setPicked([]);
      setSearchedDeck(false);
    }
  }, [isMine]);

  if (!pending || pending.playerId !== myPlayerId || !me) return null;

  const getNextAvailableRc = (alreadyUsed: UnitZone[]): UnitZone => {
    const empty = ALL_RC_ZONES.find(
      (r) => !me.rearguards[r.zone as keyof typeof me.rearguards] && !alreadyUsed.includes(r.zone)
    );
    if (empty) return empty.zone;
    const unused = ALL_RC_ZONES.find((r) => !alreadyUsed.includes(r.zone));
    return unused ? unused.zone : 'RC_FRONT_LEFT';
  };

  const toggleCandidate = (source: 'DECK' | 'DROP', index: number, card: Card) => {
    if (source === 'DECK') setSearchedDeck(true);
    const existingIdx = picked.findIndex((p) => p.source === source && p.index === index);
    if (existingIdx !== -1) {
      setPicked(picked.filter((_, i) => i !== existingIdx));
      return;
    }
    if (picked.length >= 2) return;
    if (picked.some((p) => p.card.name === card.name)) return;

    const usedZones = picked.filter((p) => p.card.grade === 3).map((p) => p.targetRcZone);
    setPicked([
      ...picked,
      {
        source,
        index,
        card,
        targetRcZone: getNextAvailableRc(usedZones),
      },
    ]);
  };

  const updateRcZone = (itemIdx: number, zone: UnitZone) => {
    setPicked(
      picked.map((item, i) => (i === itemIdx ? { ...item, targetRcZone: zone } : item))
    );
  };

  const handleOpenDeckTab = () => {
    setActiveSourceTab('DECK');
    setSearchedDeck(true);
  };

  const g3Items = picked.filter((p) => p.card.grade === 3);

  const handleConfirm = () => {
    const didSearchDeck = searchedDeck || picked.some((p) => p.source === 'DECK');

    if (onPickRcOnField && g3Items.length > 0) {
      const snapshot = [...picked];
      const missingG3Indices = snapshot
        .map((p, idx) => ({ p, idx }))
        .filter(({ p }) => p.card.grade === 3);

      const pickNextG3 = (missingPos: number, resolvedZones: Record<number, UnitZone>) => {
        const target = missingG3Indices[missingPos];
        const usedZones = Object.values(resolvedZones);
        onPickRcOnField({
          title: `เลือกช่อง RC บนสนาม (${missingPos + 1}/${missingG3Indices.length}): ${target.p.card.name}`,
          subtitle: 'ฟอร์บิดดอล·ซาราเกท',
          selectedCard: target.p.card,
          excludedZones: usedZones,
          onSelectZone: (zone) => {
            const nextZones = { ...resolvedZones, [target.idx]: zone };
            if (missingPos + 1 < missingG3Indices.length) {
              pickNextG3(missingPos + 1, nextZones);
            } else {
              onAction({
                type: 'FORBIDOLL_SURROGATE_CONFIRM',
                selections: snapshot.map((p, idx) => ({
                  source: p.source,
                  index: p.index,
                  targetRcZone: p.card.grade === 3 ? nextZones[idx] : undefined,
                })),
                searchedDeck: didSearchDeck,
              });
            }
          },
          onCancel: () => {},
        });
      };
      pickNextG3(0, {});
      return;
    }

    onAction({
      type: 'FORBIDOLL_SURROGATE_CONFIRM',
      selections: picked.map((p) => ({
        source: p.source,
        index: p.index,
        targetRcZone: p.card.grade === 3 ? p.targetRcZone : undefined,
      })),
      searchedDeck: didSearchDeck,
    });
  };

  const shownList = activeSourceTab === 'DROP' ? dropCandidates : deckCandidates;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-gradient-to-b from-slate-900 via-purple-950/40 to-slate-950 border-2 border-purple-500 rounded-3xl p-4 sm:p-5 max-w-2xl w-full shadow-2xl flex flex-col gap-3.5 text-white max-h-[92vh] overflow-y-auto">
        <div>
          <h3 className="text-base font-black text-purple-300 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            ฟอร์บิดดอล·ซาราเกท (Regalis Piece)
          </h3>
          <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
            เลือกการ์ดยูนิต <strong className="text-amber-300">เกรด 3 หรือ เกรด 4</strong> ที่มีชื่อการ์ดแตกต่างกันจากกองการ์ดหรือดรอปโซนรวมกันไม่เกิน 2 ใบ —{' '}
            <span className="text-sky-300 font-semibold">เกรด 3 คอลลง (RC)</span> /{' '}
            <span className="text-emerald-300 font-semibold">เกรด 4 นำขึ้นมือ</span>
          </p>
        </div>

        {/* Source Tabs */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveSourceTab('DROP')}
            className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeSourceTab === 'DROP'
                ? 'bg-purple-600 border-purple-400 text-white shadow'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-purple-500/60'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            ดรอปโซน ({dropCandidates.length} ใบ)
          </button>
          <button
            type="button"
            onClick={handleOpenDeckTab}
            className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeSourceTab === 'DECK'
                ? 'bg-cyan-600 border-cyan-400 text-white shadow'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-500/60'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            กองการ์ด ({deckCandidates.length} ใบ · สับกองหลังใช้)
          </button>
        </div>

        {/* Candidate List */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3">
          {shownList.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">
              ไม่พบยูนิตเกรด 3 หรือเกรด 4 ใน{activeSourceTab === 'DROP' ? 'ดรอปโซน' : 'กองการ์ด'}
            </p>
          ) : (
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {shownList.map((item) => {
                const isSelected = picked.some(
                  (p) => p.source === item.source && p.index === item.index
                );
                const sameNamePicked =
                  !isSelected && picked.some((p) => p.card.name === item.card.name);
                const disabled = !isSelected && (picked.length >= 2 || sameNamePicked);

                return (
                  <button
                    key={`${item.source}-${item.index}-${item.card.id}`}
                    type="button"
                    disabled={disabled}
                    onClick={() => toggleCandidate(item.source, item.index, item.card)}
                    className={`relative shrink-0 p-1.5 rounded-xl border transition-all flex flex-col items-center gap-1 ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400 cursor-pointer'
                        : disabled
                        ? 'border-slate-800 bg-slate-900/40 opacity-45 cursor-not-allowed'
                        : 'border-slate-800 bg-slate-900 hover:border-purple-400 cursor-pointer'
                    }`}
                  >
                    <CardView card={item.card} size="sm" selectionCardView />
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                        item.card.grade === 3
                          ? 'bg-sky-900/80 text-sky-200'
                          : 'bg-emerald-900/80 text-emerald-200'
                      }`}
                    >
                      {item.card.grade === 3 ? 'คอลลง RC' : 'นำขึ้นมือ'}
                    </span>
                    {sameNamePicked && (
                      <span className="text-[8px] text-rose-300 font-bold">ชื่อซ้ำ</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Summary + RC Picker for G3 */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-amber-300">
              การ์ดที่เลือก ({picked.length}/2 ใบ · ชื่อไม่ซ้ำกัน)
            </span>
            {(searchedDeck || picked.some((p) => p.source === 'DECK')) && (
              <span className="text-[10px] text-cyan-300 font-semibold">
                * จะสับกองการ์ดหลังยืนยัน
              </span>
            )}
          </div>

          {picked.length === 0 ? (
            <p className="text-[11px] text-slate-400">
              แตะเลือกยูนิตจากด้านบนได้สูงสุด 2 ใบ หรือกด &quot;ยืนยัน&quot; เพื่อจบโดยไม่เลือก
            </p>
          ) : (
            <div className="space-y-2">
              {picked.map((item, idx) => (
                <div
                  key={`picked-${item.source}-${item.index}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 rounded-xl bg-slate-950 border border-slate-800"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 shrink-0">
                      G{item.card.grade} · {item.source === 'DECK' ? 'กอง' : 'ดรอป'}
                    </span>
                    <span className="text-xs font-bold text-white truncate">
                      {item.card.name}
                    </span>
                  </div>

                  {item.card.grade === 3 ? (
                    onPickRcOnField ? (
                      <span className="text-[11px] font-bold text-sky-300 shrink-0">
                        ➔ เลือกช่อง RC บนสนามหลังกดยืนยัน
                      </span>
                    ) : (
                      <div className="flex items-center gap-1 flex-wrap">
                        {ALL_RC_ZONES.map((r) => (
                          <button
                            key={r.zone}
                            type="button"
                            onClick={() => updateRcZone(idx, r.zone)}
                            className={`px-2 py-1 rounded text-[10px] font-bold border cursor-pointer ${
                              item.targetRcZone === r.zone
                                ? 'bg-sky-600 border-sky-400 text-white'
                                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                            }`}
                          >
                            {r.label}
                          </button>
                        ))}
                      </div>
                    )
                  ) : (
                    <span className="text-[11px] font-bold text-emerald-300 shrink-0">
                      ➔ นำขึ้นมือ
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-lg cursor-pointer"
        >
          <Check className="w-4 h-4" />
          {onPickRcOnField && g3Items.length > 0
            ? `เลือกช่อง RC บนสนาม (${picked.length} ใบ)`
            : `ยืนยันผลของ ฟอร์บิดดอล·ซาราเกท (${picked.length} ใบ)`}
        </button>
      </div>
    </div>
  );
};
