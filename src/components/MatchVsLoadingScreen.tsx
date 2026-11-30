import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { Card } from '../types/game';
import { resolveCardImageUrl } from '../utils/cardImage';

interface MatchVsLoadingScreenProps {
  modeLabel: string;
  playerName: string;
  opponentName: string;
  myStarterCard: Card | null;
  oppStarterCard: Card | null;
  myLoaded: number;
  myTotal: number;
  oppLoaded: number;
  oppTotal: number;
  allLoaded?: number;
  allTotal?: number;
  loadedFromCache?: boolean;
  playmatName?: string;
  playmatReady?: boolean;
  isReady: boolean;
  isFadingOut: boolean;
}

function FighterStarterFrame({
  card,
  side,
}: {
  card: Card | null;
  side: 'left' | 'right';
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const imageUrl = card ? resolveCardImageUrl(card.image) : null;
  const isLeft = side === 'left';

  return (
    <div
      className={`relative w-[132px] h-[192px] sm:w-[168px] sm:h-[244px] rounded-2xl p-1.5 ${
        isLeft
          ? '-rotate-3 border-2 border-dashed border-cyan-400/50 bg-gradient-to-br from-cyan-950/65 via-slate-900/90 to-slate-950/95 shadow-[0_14px_40px_rgba(34,211,238,0.18)]'
          : 'rotate-3 border-2 border-dashed border-rose-400/50 bg-gradient-to-br from-rose-950/55 via-slate-900/90 to-slate-950/95 shadow-[0_14px_40px_rgba(244,63,94,0.18)]'
      }`}
    >
      <div className="relative w-full h-full rounded-xl overflow-hidden bg-slate-950/80 flex items-center justify-center">
        {imageUrl && !imgFailed ? (
          <>
            <img
              src={imageUrl}
              alt={card?.name || 'Starter Vanguard'}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="sync"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-transparent px-2 pt-5 pb-1.5">
              <div className="flex items-center gap-1">
                <span
                  className={`px-1 py-0.5 rounded text-[9px] font-black leading-none shrink-0 ${
                    isLeft ? 'bg-cyan-400 text-slate-950' : 'bg-rose-400 text-slate-950'
                  }`}
                >
                  G{card?.grade ?? 0}
                </span>
                <span className="text-[10px] sm:text-[11px] font-bold text-white truncate">
                  {card?.name}
                </span>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 px-3 text-center">
            <span
              className={`text-5xl sm:text-6xl font-black tracking-tight ${
                isLeft ? 'text-cyan-400/70' : 'text-rose-400/70'
              }`}
            >
              V
            </span>
            {card && (
              <span className="text-[10px] font-bold text-slate-300 line-clamp-2">
                {card.name}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export const MatchVsLoadingScreen: React.FC<MatchVsLoadingScreenProps> = ({
  modeLabel,
  playerName,
  opponentName,
  myStarterCard,
  oppStarterCard,
  myLoaded,
  myTotal,
  oppLoaded,
  oppTotal,
  allLoaded,
  allTotal,
  loadedFromCache = false,
  playmatName,
  playmatReady = true,
  isReady,
  isFadingOut,
}) => {
  const myPct = isReady
    ? 100
    : myTotal > 0
      ? Math.min(100, Math.round((myLoaded / myTotal) * 100))
      : 100;
  const oppPct = isReady
    ? 100
    : oppTotal > 0
      ? Math.min(100, Math.round((oppLoaded / oppTotal) * 100))
      : 100;

  return (
    <div
      className={`fixed inset-0 z-[110] min-h-[100dvh] bg-[#0b0e17] text-slate-100 flex flex-col items-center justify-between px-4 py-6 sm:py-10 overflow-hidden select-none transition-opacity duration-300 ease-out ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        backgroundImage: [
          'radial-gradient(circle at 12% 40%, rgba(34, 211, 238, 0.11) 0%, transparent 42%)',
          'radial-gradient(circle at 88% 40%, rgba(244, 63, 94, 0.11) 0%, transparent 42%)',
          'repeating-linear-gradient(-45deg, rgba(255,255,255,0.022) 0px, rgba(255,255,255,0.022) 1px, transparent 1px, transparent 28px)',
        ].join(', '),
      }}
    >
      {/* Top Mode Label + Title */}
      <header className="relative z-10 flex flex-col items-center text-center gap-2 pt-1">
        <span className="px-3.5 py-1 rounded-full border border-amber-200/25 bg-slate-900/75 text-[11px] font-semibold tracking-wide text-amber-100/80">
          {modeLabel}
        </span>
        <h1 className="text-3xl sm:text-5xl font-black italic tracking-wide uppercase bg-gradient-to-b from-white via-sky-100 to-sky-300 bg-clip-text text-transparent drop-shadow-[0_4px_20px_rgba(56,189,248,0.22)]">
          LET&apos;S CARDFIGHT
        </h1>
      </header>

      {/* Center VS Starter Vanguard Cards + Fighter Nameplates + Side-by-Side Readiness Bars */}
      <main className="relative z-10 w-full max-w-md sm:max-w-lg flex flex-col items-center gap-5 my-auto py-2">
        {/* Diagonal Gold Slash Behind VS */}
        <div className="relative w-full flex items-center justify-center gap-3 sm:gap-5 px-2">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[2px] h-56 sm:h-72 rotate-[18deg] bg-gradient-to-b from-transparent via-amber-200/45 to-transparent"
          />

          <FighterStarterFrame card={myStarterCard} side="left" />

          {/* Center VS Emblem */}
          <div className="relative z-20 -mx-4 sm:-mx-5 flex items-center justify-center shrink-0">
            <span className="text-3xl sm:text-5xl font-black italic tracking-tight text-[#f3cf7a] drop-shadow-[0_4px_18px_rgba(245,158,11,0.45)]">
              VS
            </span>
          </div>

          <FighterStarterFrame card={oppStarterCard} side="right" />
        </div>

        {/* Nameplates */}
        <div className="w-full grid grid-cols-2 gap-3 sm:gap-4 px-1">
          <div className="rounded-xl border border-cyan-400/50 bg-gradient-to-r from-[#0d1c35] to-[#122645] px-3 py-2.5 text-center shadow-lg">
            <div className="text-sm sm:text-base font-black italic text-white truncate">
              {playerName}
            </div>
          </div>
          <div className="rounded-xl border border-rose-400/45 bg-gradient-to-r from-[#26142a] to-[#321730] px-3 py-2.5 text-center shadow-lg">
            <div className="text-sm sm:text-base font-black italic text-white truncate">
              {opponentName}
            </div>
          </div>
        </div>

        {/* Side-by-Side Deck Image Preload Progress Bars */}
        <div className="w-full grid grid-cols-2 gap-3 sm:gap-4 px-1 pt-1">
          {/* Player Readiness */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span
                className={`flex items-center gap-1 whitespace-nowrap ${
                  myPct >= 100 ? 'text-emerald-400' : 'text-cyan-300'
                }`}
              >
                {myPct >= 100 ? (
                  <>
                    <Check className="w-3.5 h-3.5 stroke-[3]" /> พร้อมแล้ว
                  </>
                ) : (
                  'กำลังโหลด...'
                )}
              </span>
              <span
                className={`tabular-nums font-extrabold ${
                  myPct >= 100 ? 'text-emerald-300' : 'text-cyan-200'
                }`}
              >
                {myPct}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800/90 overflow-hidden">
              <div
                className={`h-full rounded-full transition-[width] duration-150 ${
                  myPct >= 100
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-300'
                    : 'bg-gradient-to-r from-cyan-500 to-sky-400'
                }`}
                style={{ width: `${myPct}%` }}
              />
            </div>
          </div>

          {/* Opponent Readiness */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span
                className={`tabular-nums font-extrabold ${
                  oppPct >= 100 ? 'text-emerald-300' : 'text-rose-200'
                }`}
              >
                {oppPct}%
              </span>
              <span
                className={`flex items-center gap-1 whitespace-nowrap ${
                  oppPct >= 100 ? 'text-emerald-400' : 'text-rose-300'
                }`}
              >
                {oppPct >= 100 ? (
                  <>
                    <Check className="w-3.5 h-3.5 stroke-[3]" /> พร้อมแล้ว
                  </>
                ) : (
                  'กำลังโหลด...'
                )}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800/90 overflow-hidden">
              <div
                className={`h-full rounded-full transition-[width] duration-150 ${
                  oppPct >= 100
                    ? 'bg-gradient-to-r from-teal-300 to-emerald-500'
                    : 'bg-gradient-to-r from-rose-500 to-amber-400'
                }`}
                style={{ width: `${oppPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Playmat & Full Catalog Cache Readiness Indicator */}
        {(playmatName || (allTotal !== undefined && allTotal > 0)) && (
          <div className="w-full px-1 space-y-2">
            {playmatName && (
              <div className="w-full rounded-xl border border-slate-700/70 bg-slate-900/75 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-300 font-semibold truncate">
                  Playmat: <strong className="text-white">{playmatName}</strong>
                </span>
                <span
                  className={`shrink-0 inline-flex items-center gap-1 font-bold ${
                    isReady || playmatReady ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {isReady || playmatReady ? (
                    <>
                      <Check className="w-3.5 h-3.5 stroke-[3]" /> พร้อมแล้ว
                    </>
                  ) : (
                    'กำลังโหลด Playmat...'
                  )}
                </span>
              </div>
            )}
            {allTotal !== undefined && allTotal > 0 && (
              <div className="w-full rounded-xl border border-slate-700/60 bg-slate-900/65 px-3 py-1.5 flex items-center justify-between gap-2 text-[11px]">
                <span className="text-slate-300 font-semibold truncate">
                  แคชการ์ดทั้งหมดในเกม ({isReady ? allTotal : (allLoaded ?? 0)}/{allTotal})
                </span>
                <span
                  className={`shrink-0 inline-flex items-center gap-1 font-bold ${
                    isReady || (allLoaded ?? 0) >= allTotal ? 'text-emerald-400' : 'text-sky-300'
                  }`}
                >
                  {isReady || (allLoaded ?? 0) >= allTotal ? (
                    <>
                      <Check className="w-3 h-3 stroke-[3]" />{' '}
                      {loadedFromCache ? 'จำแคชไว้แล้ว' : 'ครบทุกใบแล้ว'}
                    </>
                  ) : (
                    `${Math.min(100, Math.round(((allLoaded ?? 0) / allTotal) * 100))}%`
                  )}
                </span>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Status Message */}
      <footer className="relative z-10 flex flex-col items-center text-center gap-1 pb-2">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-200">
          <span
            className={`w-2 h-2 rounded-full ${
              isReady ? 'bg-sky-400' : 'bg-amber-400'
            }`}
          />
          <span>
            {isReady
              ? loadedFromCache
                ? 'โหลดจากแคชที่บันทึกไว้แล้ว · กำลังเข้าสู่สนาม'
                : 'การ์ดครบทุกใบและ Playmat พร้อมแล้ว · กำลังเข้าสู่สนาม'
              : 'กำลังโหลดการ์ดทุกใบและ Playmat ทั้งสองฝ่าย...'}
          </span>
        </div>
        <p className="text-[11px] text-slate-500">
          บันทึกแคชลงเครื่องอัตโนมัติ ไม่ต้องโหลดซ้ำในครั้งถัดไป
        </p>
      </footer>
    </div>
  );
};
