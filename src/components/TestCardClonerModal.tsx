import React, { useEffect, useMemo, useState } from 'react';
import { Card } from '../types/game';
import { CARD_DATABASE } from '../data/cards';
import { findBaseCardById, resolveBaseCardId } from '../utils/gameLogic';
import { CardView } from './CardView';
import { Copy, Flame, Layers, Plus, Search, ShieldAlert, X } from 'lucide-react';

export type CloneTargetMode = 'SOUL' | 'DAMAGE_FACE_UP' | 'DAMAGE_FACE_DOWN';

interface TestCardClonerModalProps {
  isOpen: boolean;
  targetZone: 'SOUL' | 'DAMAGE';
  currentDeckCards: Card[];
  soulCount?: number;
  damageCount?: number;
  onCloneCard: (cardId: string, mode: CloneTargetMode) => void;
  onClose: () => void;
}

export const TestCardClonerModal: React.FC<TestCardClonerModalProps> = ({
  isOpen,
  targetZone,
  currentDeckCards,
  soulCount = 0,
  damageCount = 0,
  onCloneCard,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'DECK' | 'ALL'>('DECK');
  const [cloneMode, setCloneMode] = useState<CloneTargetMode>(
    targetZone === 'DAMAGE' ? 'DAMAGE_FACE_UP' : 'SOUL'
  );
  const [searchText, setSearchText] = useState('');
  const [gradeFilter, setGradeFilter] = useState<'ALL' | 0 | 1 | 2 | 3 | 4>('ALL');
  const [recentClonedId, setRecentClonedId] = useState<string | null>(null);
  const [cloneCount, setCloneCount] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setCloneMode(targetZone === 'DAMAGE' ? 'DAMAGE_FACE_UP' : 'SOUL');
      setRecentClonedId(null);
      setCloneCount(0);
    }
  }, [isOpen, targetZone]);

  const uniqueDeckCards = useMemo(() => {
    const map = new Map<string, Card>();
    currentDeckCards.forEach((c) => {
      if (c.cardType === 'MARKER' || c.cardType === 'TOKEN_UNIT') return;
      const baseId = resolveBaseCardId(c.id);
      const baseCard = findBaseCardById(c.id) || { ...c, id: baseId };
      if (!map.has(baseCard.id)) {
        map.set(baseCard.id, baseCard);
      }
    });
    return Array.from(map.values()).sort((a, b) => a.grade - b.grade || a.name.localeCompare(b.name));
  }, [currentDeckCards]);

  const allDatabaseCards = useMemo(() => {
    return Object.values(CARD_DATABASE)
      .filter((c) => c.cardType !== 'MARKER' && c.cardType !== 'TOKEN_UNIT')
      .sort((a, b) => a.grade - b.grade || a.name.localeCompare(b.name));
  }, []);

  const filteredCards = useMemo(() => {
    const source = activeTab === 'DECK' ? uniqueDeckCards : allDatabaseCards;
    const q = searchText.trim().toLowerCase();
    return source.filter((c) => {
      if (gradeFilter !== 'ALL' && c.grade !== gradeFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.nation.toLowerCase().includes(q) ||
        c.race.toLowerCase().includes(q) ||
        (c.triggerType && c.triggerType.toLowerCase().includes(q))
      );
    });
  }, [activeTab, uniqueDeckCards, allDatabaseCards, searchText, gradeFilter]);

  if (!isOpen) return null;

  const isSoul = cloneMode === 'SOUL';
  const modeActionLabel =
    cloneMode === 'SOUL'
      ? 'โคลนเข้า Soul'
      : cloneMode === 'DAMAGE_FACE_UP'
        ? 'โคลน Damage หงาย'
        : 'โคลน Damage คว่ำ';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/90">
      <div className="relative w-full max-w-3xl rounded-2xl bg-slate-900 border border-cyan-500/50 p-4 sm:p-5 text-slate-100 flex flex-col gap-3 max-h-[90vh] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-cyan-300 shrink-0">
              <Copy className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black text-white truncate">
                โคลนการ์ดเข้า {isSoul ? 'Soul' : 'Damage Zone'} (Sandbox)
              </h2>
              <p className="text-[11px] text-slate-300">
                การ์ดโคลนจะติดป้าย CLONE และหายไปทันทีเมื่อถูก Soul Blast (ไม่ลง Drop/Bind/Deck)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {cloneCount > 0 && (
              <span className="px-2.5 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-black tabular-nums whitespace-nowrap">
                โคลนเพิ่ม +{cloneCount}
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] min-w-[40px] rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
              aria-label="ปิด"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Target Destination Switcher */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setCloneMode('SOUL')}
            className={`min-h-[40px] px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-black border flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap tabular-nums ${
              cloneMode === 'SOUL'
                ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Flame className="w-3.5 h-3.5 shrink-0" />
            <span>เข้า Soul ({soulCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setCloneMode('DAMAGE_FACE_UP')}
            className={`min-h-[40px] px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-black border flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap tabular-nums ${
              cloneMode === 'DAMAGE_FACE_UP'
                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>Damage หงาย ({damageCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setCloneMode('DAMAGE_FACE_DOWN')}
            className={`min-h-[40px] px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-black border flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap tabular-nums ${
              cloneMode === 'DAMAGE_FACE_DOWN'
                ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>Damage คว่ำ ({damageCount})</span>
          </button>
        </div>

        {/* Source Tabs */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('DECK')}
            className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-black border flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap tabular-nums ${
              activeTab === 'DECK'
                ? 'bg-cyan-600/30 border-cyan-400 text-cyan-200'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>จากเด็คที่ใช้เล่น ({uniqueDeckCards.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ALL')}
            className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-black border flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap tabular-nums ${
              activeTab === 'ALL'
                ? 'bg-purple-600/30 border-purple-400 text-purple-200'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Copy className="w-3.5 h-3.5 shrink-0" />
            <span>คลังการ์ดทั้งหมด ({allDatabaseCards.length})</span>
          </button>
        </div>

        {/* Search + Grade Filter */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="ค้นหาชื่อการ์ด / เผ่า / Nation / Trigger..."
              className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {(['ALL', 0, 1, 2, 3, 4] as const).map((g) => (
              <button
                key={String(g)}
                type="button"
                onClick={() => setGradeFilter(g)}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-bold border shrink-0 cursor-pointer transition-colors whitespace-nowrap ${
                  gradeFilter === g
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                {g === 'ALL' ? 'ทั้งหมด' : `G${g}`}
              </button>
            ))}
          </div>
        </div>

        {/* Cards Grid */}
        <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5 p-1 max-h-[48vh]">
          {filteredCards.length === 0 ? (
            <div className="col-span-full py-12 text-center text-xs text-slate-400">
              ไม่พบการ์ดที่ตรงกับการค้นหา
            </div>
          ) : (
            filteredCards.map((card) => {
              const justCloned = recentClonedId === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    onCloneCard(card.id, cloneMode);
                    setRecentClonedId(card.id);
                    setCloneCount((c) => c + 1);
                  }}
                  className={`group flex flex-col items-center p-2 rounded-xl border bg-slate-950/75 hover:border-cyan-400 cursor-pointer transition-all text-left ${
                    justCloned ? 'border-emerald-400 ring-1 ring-emerald-400/60' : 'border-slate-800'
                  }`}
                >
                  <CardView card={card} size="sm" selectionCardView />
                  <span className="text-[11px] font-bold text-slate-100 mt-1.5 truncate w-full text-center">
                    {card.name}
                  </span>
                  <span className="text-[10px] text-slate-400 tabular-nums">
                    G{card.grade} · {card.triggerType || card.nation}
                  </span>
                  <span className="mt-1.5 w-full py-1 rounded-lg bg-cyan-500/20 group-hover:bg-cyan-500 group-hover:text-slate-950 border border-cyan-400/40 text-cyan-200 text-[10px] font-black flex items-center justify-center gap-1 transition-colors whitespace-nowrap">
                    <Plus className="w-3 h-3 shrink-0" />
                    <span>{modeActionLabel}</span>
                  </span>
                </button>
              );
            })
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="min-h-[40px] w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs cursor-pointer"
        >
          เสร็จสิ้น / ปิดหน้าต่าง
        </button>
      </div>
    </div>
  );
};
