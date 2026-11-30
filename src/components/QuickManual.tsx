import React, { useMemo, useState } from 'react';
import { BookOpen, FlaskConical, Layers, Palette, Sparkles, Swords, Wrench, X } from 'lucide-react';
import { CustomDeck } from '../types/game';
import { PREBUILT_DECKS } from '../data/decks';
import { loadLastSelectedDeckId, loadSavedDecks } from '../utils/deckStorage';

interface QuickManualProps {
  onStartGame: () => void;
  onStartCardTest?: (deckId: string, customDeck?: CustomDeck) => void;
  onOpenDeckBuilder: () => void;
  onOpenCustomize: () => void;
}

export const QuickManual: React.FC<QuickManualProps> = ({
  onStartGame,
  onStartCardTest,
  onOpenDeckBuilder,
  onOpenCustomize,
}) => {
  const [testDeckPickerOpen, setTestDeckPickerOpen] = useState(false);
  const savedCustomDecks = useMemo(
    () => (testDeckPickerOpen ? loadSavedDecks() : []),
    [testDeckPickerOpen]
  );
  const lastDeckId = useMemo(
    () => (testDeckPickerOpen ? loadLastSelectedDeckId() : null),
    [testDeckPickerOpen]
  );
  return (
    <div className="min-h-screen bg-[#040711] bg-[radial-gradient(ellipse_at_top,_rgba(185,28,28,0.16),_transparent_55%)] text-slate-100 py-10 px-4 sm:px-6 font-sans select-none">
      {/* Header */}
      <header className="text-center max-w-4xl mx-auto mb-9 space-y-2.5">
        <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-300 tracking-wide">
          <BookOpen className="w-4 h-4 text-amber-400" />
          <span>Quick Manual</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>คู่มือฉบับย่อ</span>
        </p>
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight bg-gradient-to-r from-red-500 via-amber-400 to-red-500 bg-clip-text text-transparent uppercase text-balance">
          CARDFIGHT!!
        </h1>
        <h2 className="text-lg sm:text-2xl font-extrabold text-amber-300 tracking-[0.18em] text-balance">
          VANGUARD overDress
        </h2>
      </header>

      {/* Main Actions: Single Dominant Primary CTA + Clean Structural Secondary Actions */}
      <div className="max-w-3xl mx-auto flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 mb-12">
        <button
          type="button"
          onClick={onStartGame}
          className="w-full sm:w-auto min-h-[52px] px-8 py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-black text-base sm:text-lg tracking-wide shadow-xl shadow-red-600/35 active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Swords className="w-5 h-5 shrink-0" />
          <span>เริ่มเกม (Play)</span>
        </button>

        {onStartCardTest && (
          <button
            type="button"
            onClick={() => setTestDeckPickerOpen(true)}
            className="w-full sm:w-auto min-h-[52px] px-6 py-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-emerald-200 font-bold text-sm sm:text-base border border-emerald-500/45 hover:border-emerald-400 active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <FlaskConical className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>ทดสอบการ์ด (Card Test)</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenDeckBuilder}
          className="w-full sm:w-auto min-h-[52px] px-6 py-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-100 font-bold text-sm sm:text-base border border-slate-700 hover:border-sky-400/70 active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Wrench className="w-4 h-4 text-amber-400 shrink-0" />
          <span>จัดเด็ค (Deck Builder)</span>
        </button>

        <button
          type="button"
          onClick={onOpenCustomize}
          className="w-full sm:w-auto min-h-[52px] px-6 py-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-cyan-200 font-bold text-sm sm:text-base border border-slate-700 hover:border-cyan-400/70 active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Palette className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>ปรับแต่งสนาม</span>
        </button>
      </div>

      {/* Rules Grid */}
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
        {/* Rule 1 */}
        <div className="bg-slate-900/80 border border-slate-800/90 hover:border-slate-700 rounded-2xl p-6 transition-colors duration-150 shadow-lg">
          <h3 className="text-amber-300 text-lg font-extrabold mb-3.5 flex items-baseline gap-2.5">
            <span className="font-mono text-sm font-bold text-red-400 tabular-nums">01.</span>
            <span>แวนการ์ดคืออะไร?</span>
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-200 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span>เกมการ์ดต่อสู้แบบ 1 ต่อ 1 ที่ใช้ <strong className="text-amber-300">แวนการ์ด</strong> เป็นตัวเอก</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span>เป้าหมายคือทำให้คู่ต่อสู้ <strong className="text-amber-300">Damage 6 ใบ</strong> ก่อน</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span>ผู้เล่นจะสร้าง <strong className="text-amber-300">Vanguard Circle</strong> และเรียก Unit ออกมาต่อสู้</span>
            </li>
          </ul>
        </div>

        {/* Rule 2 */}
        <div className="bg-slate-900/80 border border-slate-800/90 hover:border-slate-700 rounded-2xl p-6 transition-colors duration-150 shadow-lg">
          <h3 className="text-amber-300 text-lg font-extrabold mb-3.5 flex items-baseline gap-2.5">
            <span className="font-mono text-sm font-bold text-red-400 tabular-nums">02.</span>
            <span>การตั้งค่าเริ่มต้น</span>
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-200 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span>เด็คหลัก <strong className="text-amber-300">46 ใบ</strong> (รวมทริกเกอร์ 16 ใบ) + ไรด์เด็ค <strong className="text-amber-300">4 ใบ</strong></span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span>ไรด์เด็คประกอบด้วย Grade 0, 1, 2, 3 อย่างละ 1 ใบ</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span>จั่วการ์ด 5 ใบเป็นมือเริ่มต้น และสามารถเปลี่ยนการ์ดบนมือได้ 1 ครั้ง (Mulligan)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span>ตัดสินว่าใครเริ่มเล่นก่อน</span>
            </li>
          </ul>
        </div>

        {/* Rule 3 */}
        <div className="bg-slate-900/80 border border-slate-800/90 hover:border-slate-700 rounded-2xl p-6 transition-colors duration-150 shadow-lg">
          <h3 className="text-amber-300 text-lg font-extrabold mb-3.5 flex items-baseline gap-2.5">
            <span className="font-mono text-sm font-bold text-red-400 tabular-nums">03.</span>
            <span>ลำดับการเล่นใน 1 เทิร์น</span>
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-200 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span><strong className="text-amber-300">Stand Phase</strong> → ยืนการ์ดทั้งหมดที่ Rest</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span><strong className="text-amber-300">Draw Phase</strong> → จั่วการ์ด 1 ใบ</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span><strong className="text-amber-300">Ride Phase</strong> → นำเกรดสูงกว่าขึ้นทับ Vanguard (จากมือหรือ Ride Deck)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span><strong className="text-amber-300">Main Phase</strong> → คอลการ์ดยูนิต, ใช้สกิล, เล่นออเดอร์</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span><strong className="text-amber-300">Battle Phase</strong> → สั่งยูนิตแถวหน้าโจมตี</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span><strong className="text-amber-300">End Phase</strong> → คืนค่าพลังชั่วคราวและจบเทิร์น</span>
            </li>
          </ul>
        </div>

        {/* Rule 4 */}
        <div className="bg-slate-900/80 border border-slate-800/90 hover:border-slate-700 rounded-2xl p-6 transition-colors duration-150 shadow-lg">
          <h3 className="text-amber-300 text-lg font-extrabold mb-3.5 flex items-baseline gap-2.5">
            <span className="font-mono text-sm font-bold text-red-400 tabular-nums">04.</span>
            <span>โซนสำคัญบนสนาม</span>
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-200 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span><strong className="text-amber-300">Vanguard Circle</strong> → ตัวเอกของสนาม</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span><strong className="text-amber-300">Rear-guard Circle</strong> → ช่องยูนิตสนับสนุน (5 ช่อง)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span><strong className="text-amber-300">Damage Zone</strong> → ความเสียหาย (ครบ 6 ใบ = แพ้)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span><strong className="text-amber-300">Order Zone</strong> → สำหรับวาง Set Order / เครสต์ / งานวิจัย</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span><strong className="text-amber-300">Drop / Soul</strong> → สุสาน / กองการ์ดใต้แวนการ์ด</span>
            </li>
          </ul>
        </div>

        {/* Rule 5 */}
        <div className="bg-slate-900/80 border border-slate-800/90 hover:border-slate-700 rounded-2xl p-6 transition-colors duration-150 shadow-lg">
          <h3 className="text-amber-300 text-lg font-extrabold mb-3.5 flex items-baseline gap-2.5">
            <span className="font-mono text-sm font-bold text-red-400 tabular-nums">05.</span>
            <span>การโจมตี (Battle)</span>
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-200 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span>Rest ยูนิตแถวหน้าเพื่อสั่งโจมตี</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span>ยูนิตแถวหลังที่มีความสามารถ Boost สามารถ Rest เพื่อเพิ่ม Power ได้</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span>เปรียบเทียบ <strong className="text-amber-300">Power</strong> โจมตี vs ป้องกัน</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400 font-bold">▸</span>
              <span>ฝ่ายรับสามารถนำการ์ดจากมือมาวางช่อง Guardian หรือใช้ Intercept (G2) เพื่อ Guard ได้</span>
            </li>
          </ul>
        </div>

        {/* Rule 6 */}
        <div className="bg-slate-900/80 border border-slate-800/90 hover:border-slate-700 rounded-2xl p-6 transition-colors duration-150 shadow-lg">
          <h3 className="text-amber-300 text-lg font-extrabold mb-3.5 flex items-baseline gap-2.5">
            <span className="font-mono text-sm font-bold text-red-400 tabular-nums">06.</span>
            <span>ความสามารถพื้นฐานตามเกรด</span>
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-200 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="font-mono text-xs text-sky-300 font-bold pt-0.5 shrink-0">G0 / G1</span>
              <span><strong className="text-amber-300">Boost (บูสต์)</strong>: วางแถวหลังช่วยเพิ่มพลังโจมตีให้แถวหน้า</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-mono text-xs text-emerald-300 font-bold pt-0.5 shrink-0">G2</span>
              <span><strong className="text-amber-300">Intercept (อินเตอร์เซปต์)</strong>: สละจาก RC แถวหน้าไปการ์เดียนโซนได้ (+5000 Shield)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-mono text-xs text-purple-300 font-bold pt-0.5 shrink-0">G3</span>
              <span><strong className="text-amber-300">Twin Drive / Persona Ride</strong>: ไดรฟ์เช็ค 2 ใบ</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-mono text-xs text-amber-300 font-bold pt-0.5 shrink-0">G4</span>
              <span><strong className="text-amber-300">Triple Drive</strong>: ไดรฟ์เช็ค 3 ใบเต็มกำลัง!</span>
            </li>
          </ul>
        </div>

        {/* Skill Types Definition Card */}
        <div className="bg-slate-900/85 border border-indigo-500/40 rounded-2xl p-6 transition-colors duration-150 shadow-lg md:col-span-2 lg:col-span-3">
          <h3 className="text-indigo-300 text-lg font-extrabold mb-3.5 flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-indigo-400 shrink-0" />
            <span>ประเภทของความสามารถการ์ด (AUTO, ACT, CONT)</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300 mt-2">
            <div className="bg-slate-950/70 p-3.5 rounded-xl border border-blue-900/50">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 rounded bg-blue-600 text-white font-black text-xs">[AUTO]</span>
                <span className="font-bold text-blue-300 text-sm">ความสามารถอัตโนมัติ</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                ทำงานโดยอัตโนมัติเมื่อเกิดเงื่อนไขหรือจังหวะที่กำหนด (Trigger Timing) เช่น <strong className="text-white">"เมื่อยูนิตนี้ลงสนาม"</strong>, <strong className="text-white">"เมื่อจบการต่อสู้ที่บูสต์"</strong>, หรือ <strong className="text-white">"เมื่อโจมตีฮิต"</strong> โดยผู้เล่นสามารถเลือกจ่าย COST เพื่อแสดงผลสกิลได้
              </p>
            </div>

            <div className="bg-slate-950/70 p-3.5 rounded-xl border border-emerald-900/50">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-black text-xs">[ACT]</span>
                <span className="font-bold text-emerald-300 text-sm">ความสามารถสั่งใช้งาน</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                ความสามารถที่ผู้เล่นสามารถเลือกกดใช้งานได้ใน <strong className="text-white">Main Phase</strong> ของเทิร์นตนเอง โดยจ่าย COST ที่กำหนด เช่น Counter Blast [CB], Soul Blast [SB] หรือทิ้งการ์ดจากมือ (หากระบุ <strong className="text-amber-300">1/Turn</strong> จะใช้ได้เทิร์นละ 1 ครั้งต่อการ์ดใบนั้น)
              </p>
            </div>

            <div className="bg-slate-950/70 p-3.5 rounded-xl border border-purple-900/50">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 rounded bg-purple-600 text-white font-black text-xs">[CONT]</span>
                <span className="font-bold text-purple-300 text-sm">ความสามารถต่อเนื่อง</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                ความสามารถที่ส่งผลอย่างต่อเนื่องตลอดเวลาตราบใดที่การ์ดยังคงอยู่ในโซนที่ระบุ (เช่น VC, RC, หรือ Order Zone) โดยไม่ต้องสั่งเปิดใช้งานและไม่ต้องจ่ายคอสเป็นรอบๆ เช่น เพิ่มพลังโจมตีถาวร หรือมอบ Resist
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Inline Card Test Mode Deck Picker Modal */}
      {testDeckPickerOpen && onStartCardTest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
          <div className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-emerald-500/50 p-5 text-slate-100 flex flex-col gap-4 max-h-[88vh] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-300">
                  <FlaskConical className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">เลือกเด็คเข้าโหมดทดสอบการ์ด (Sandbox)</h3>
                  <p className="text-xs text-slate-300">
                    เริ่มเกมทันทีพร้อม Soul 8 ใบ + Damage 6 ใบ ไม่แพ้เมื่อดาเมจครบ 6 &amp; โคลนการ์ดเพิ่มได้อิสระ
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTestDeckPickerOpen(false)}
                aria-label="ปิดหน้าต่าง"
                className="min-h-[44px] min-w-[44px] rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-4 pr-1">
              {savedCustomDecks.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5" /> เด็คที่คุณสร้างไว้ ({savedCustomDecks.length})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {savedCustomDecks.map((deck) => {
                      const isLast = lastDeckId === deck.id;
                      return (
                        <button
                          key={deck.id}
                          type="button"
                          onClick={() => {
                            setTestDeckPickerOpen(false);
                            onStartCardTest(deck.id, deck);
                          }}
                          className={`min-h-[60px] p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                            isLast
                              ? 'bg-emerald-950/60 border-emerald-400 hover:bg-emerald-950'
                              : 'bg-slate-950/70 border-slate-700 hover:border-emerald-400/70 hover:bg-slate-800/80'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-black text-white truncate">{deck.name}</div>
                            <div className="text-[11px] text-slate-400 truncate">{deck.nation}</div>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-black shrink-0">
                            ทดสอบ
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" /> เด็คมาตรฐาน ({PREBUILT_DECKS.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PREBUILT_DECKS.map((deck) => {
                    const isLast = lastDeckId === deck.id;
                    return (
                      <button
                        key={deck.id}
                        type="button"
                        onClick={() => {
                          setTestDeckPickerOpen(false);
                          onStartCardTest(deck.id);
                        }}
                        className={`min-h-[64px] p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                          isLast
                            ? 'bg-emerald-950/60 border-emerald-400 hover:bg-emerald-950'
                            : 'bg-slate-950/70 border-slate-700 hover:border-emerald-400/70 hover:bg-slate-800/80'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-black text-white truncate">{deck.name}</div>
                          <div className="text-[11px] text-emerald-300/90 font-semibold truncate">{deck.nation}</div>
                          <div className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">{deck.description}</div>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-black shrink-0">
                          ทดสอบ
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="text-center text-xs text-slate-500 space-y-1">
        <div>Cardfight!! Vanguard overDress · Quick Manual</div>
        <div>อ้างอิงจากคู่มืออย่างเป็นทางการของ Bushiroad</div>
      </footer>
    </div>
  );
};
