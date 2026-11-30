import React from 'react';
import { PlaymatThemeId } from '../types/game';
import { PLAYMAT_THEMES, getPlaymatThemeMeta } from '../utils/playmatTheme';
import { PerformanceMode, isMobileOrTouchViewport } from '../utils/performanceMode';
import { DearDaysArenaBackground, DearDaysCircleRing } from './DearDaysArenaBackground';
import { ArrowLeft, Check, Palette, Sparkles, Zap } from 'lucide-react';

interface PlaymatCustomizeViewProps {
  playmatTheme: PlaymatThemeId;
  onChangePlaymatTheme: (theme: PlaymatThemeId) => void;
  performanceMode?: PerformanceMode;
  onChangePerformanceMode?: (mode: PerformanceMode) => void;
  onBack: () => void;
}

export const PlaymatCustomizeView: React.FC<PlaymatCustomizeViewProps> = ({
  playmatTheme,
  onChangePlaymatTheme,
  performanceMode = 'AUTO',
  onChangePerformanceMode,
  onBack,
}) => {
  const activeMeta = getPlaymatThemeMeta(playmatTheme);
  const mobileNow = isMobileOrTouchViewport();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-slate-100 flex flex-col font-sans select-none">
      {/* Header */}
      <header className="px-4 sm:px-8 py-4 border-b border-slate-800/80 bg-slate-950/95 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="ย้อนกลับ"
            className="w-11 h-11 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title="กลับ"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl font-black text-white flex items-center gap-2 truncate">
              <Palette className="w-5 h-5 text-cyan-400 shrink-0" />
              <span className="truncate">ปรับแต่งสนามแข่งขัน (Playmat)</span>
            </h1>
            <p className="text-xs text-slate-300 truncate">
              เลือกลาย Playmat ที่ต้องการใช้จริงในการต่อสู้ (ฝั่งบนกลับหัว 180°)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-lg cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Check className="w-4 h-4 stroke-[3]" /> บันทึก & กลับ
        </button>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 flex flex-col gap-6">
        {/* Live Split Playmat Preview */}
        <section className="rounded-3xl border border-slate-800 bg-slate-950/80 p-3 sm:p-5 shadow-2xl space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> ตัวอย่างสนามแบ่งฝั่งจริง · {activeMeta.name}
            </span>
            <span className="text-[11px] font-bold text-slate-400">{activeMeta.description}</span>
          </div>

          <div className="flex flex-col gap-1.5 rounded-2xl overflow-hidden bg-slate-950 p-1.5 border border-slate-800">
            {/* Top Opponent Half (180deg rotated) */}
            <div className="relative h-36 sm:h-48 rounded-t-xl border border-rose-500/35 overflow-hidden flex items-center justify-center">
              <DearDaysArenaBackground theme={playmatTheme} rotated180 hideCenterLine />
              <div className="relative z-10 flex items-center gap-3 sm:gap-6">
                <DearDaysCircleRing variant="R" owner="opponent" sizeClass="w-10 h-10 sm:w-14 sm:h-14" />
                <DearDaysCircleRing variant="V" owner="opponent" activeGlow sizeClass="w-12 h-12 sm:w-16 sm:h-16" />
                <DearDaysCircleRing variant="R" owner="opponent" sizeClass="w-10 h-10 sm:w-14 sm:h-14" />
              </div>
              <span className="absolute top-2 left-3 z-10 px-2 py-0.5 rounded bg-slate-950/80 border border-rose-400/50 text-[10px] font-black text-rose-200">
                ฝั่งคู่แข่ง (กลับหัว 180°)
              </span>
            </div>

            {/* Center Guard Divider */}
            <div className="relative flex items-center justify-center py-0.5">
              <div className="h-[2px] flex-1 bg-gradient-to-r from-transparent via-cyan-400/50 to-indigo-400/70" />
              <div className="mx-2">
                <DearDaysCircleRing variant="G" owner="center" activeGlow sizeClass="w-9 h-9 sm:w-11 sm:h-11" />
              </div>
              <div className="h-[2px] flex-1 bg-gradient-to-l from-transparent via-cyan-400/50 to-indigo-400/70" />
            </div>

            {/* Bottom Player Half (upright) */}
            <div className="relative h-36 sm:h-48 rounded-b-xl border border-cyan-500/40 overflow-hidden flex items-center justify-center">
              <DearDaysArenaBackground theme={playmatTheme} hideCenterLine />
              <div className="relative z-10 flex items-center gap-3 sm:gap-6">
                <DearDaysCircleRing variant="R" owner="player" sizeClass="w-10 h-10 sm:w-14 sm:h-14" />
                <DearDaysCircleRing variant="V" owner="player" activeGlow sizeClass="w-12 h-12 sm:w-16 sm:h-16" />
                <DearDaysCircleRing variant="R" owner="player" sizeClass="w-10 h-10 sm:w-14 sm:h-14" />
              </div>
              <span className="absolute bottom-2 left-3 z-10 px-2 py-0.5 rounded bg-slate-950/80 border border-cyan-400/50 text-[10px] font-black text-cyan-200">
                ฝั่งของคุณ (Playmat ส่วนตัว)
              </span>
            </div>
          </div>
        </section>

        {/* Theme Grid */}
        <section className="space-y-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 px-1">
            เลือกรูปแบบลาย Playmat ({PLAYMAT_THEMES.length} แบบ):
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {PLAYMAT_THEMES.map((theme) => {
              const isSelected = playmatTheme === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => onChangePlaymatTheme(theme.id)}
                  className={`group rounded-2xl border p-3.5 text-left transition-all cursor-pointer flex flex-col gap-2.5 ${
                    isSelected
                      ? 'border-cyan-400 ring-2 ring-cyan-400/70 bg-slate-900 shadow-xl shadow-cyan-500/15'
                      : 'border-slate-800 bg-slate-950/85 hover:border-slate-600'
                  }`}
                >
                  {theme.imageUrl ? (
                    <div className="relative h-28 w-full rounded-xl overflow-hidden border border-white/10">
                      <img
                        src={theme.imageUrl}
                        alt={theme.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ) : (
                    <div className="h-28 w-full rounded-xl border border-cyan-500/35 bg-gradient-to-br from-slate-900 via-cyan-950 to-slate-950 flex flex-col items-center justify-center gap-1">
                      <span className="text-xs font-mono font-black text-cyan-300 tracking-widest">
                        CYBER GRID
                      </span>
                      <span className="text-[10px] text-cyan-400/70">Dear Days Honeycomb</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-black text-white">{theme.name}</span>
                    {isSelected && (
                      <span className="px-2 py-0.5 rounded-full bg-cyan-400 text-slate-950 text-[10px] font-black flex items-center gap-1 shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" /> ใช้งานอยู่
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 leading-snug">{theme.description}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Graphics / Smooth Mode Section */}
        {onChangePerformanceMode && (
          <section className="space-y-3 pt-2">
            <div className="flex items-center justify-between gap-2 px-1">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-emerald-400" />
                โหมดกราฟิกและความลื่นไหล (Mobile Performance):
              </h2>
              <span className="text-[11px] font-semibold text-emerald-300">
                {mobileNow ? 'ตรวจพบอุปกรณ์มือถือ/ทัชสกรีน' : 'เดสก์ท็อป'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  id: 'AUTO' as PerformanceMode,
                  title: 'อัตโนมัติ (แนะนำ)',
                  desc: 'ปรับเป็นโหมดลื่นไหลให้อัตโนมัติบนมือถือ และแสดงเอฟเฟกต์เต็มบนคอมพิวเตอร์',
                },
                {
                  id: 'SMOOTH' as PerformanceMode,
                  title: 'โหมดลื่นสูงสุด (Smooth)',
                  desc: 'ปิดเบลอพื้นหลัง เงาซ้อน และอนิเมชันต่อเนื่อง ลดอาการแล็คและประหยัดแบตเตอรี่',
                },
                {
                  id: 'HIGH' as PerformanceMode,
                  title: 'เอฟเฟกต์เต็มรูปแบบ (High)',
                  desc: 'เปิดแสงเงา ฟอยล์ขยับ และอนิเมชันออร่าครบทุกจุด',
                },
              ].map((opt) => {
                const active = performanceMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangePerformanceMode(opt.id)}
                    className={`rounded-2xl border p-3.5 text-left transition-colors cursor-pointer flex flex-col gap-1.5 ${
                      active
                        ? 'border-emerald-400 bg-emerald-950/35 ring-2 ring-emerald-400/60'
                        : 'border-slate-800 bg-slate-950/85 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-black text-white">{opt.title}</span>
                      {active && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-[10px] font-black shrink-0">
                          ใช้งานอยู่
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 leading-snug">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
