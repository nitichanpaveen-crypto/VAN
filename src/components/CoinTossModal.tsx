import React, { useEffect, useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { soundFx } from '../utils/sound';

interface CoinTossModalProps {
  result: 'HEADS' | 'TAILS';
  firstPlayerId: string;
  myPlayerId: string;
  firstPlayerName: string;
  onDismiss: () => void;
}

export const CoinTossModal: React.FC<CoinTossModalProps> = ({
  result,
  firstPlayerId,
  myPlayerId,
  firstPlayerName,
  onDismiss,
}) => {
  const [entered, setEntered] = useState(false);
  const [stage, setStage] = useState<'SPINNING' | 'REVEALED'>('SPINNING');
  const [rotationDeg, setRotationDeg] = useState(0);

  useEffect(() => {
    soundFx.playPhase();
    const enterRaf = requestAnimationFrame(() => {
      setEntered(true);
    });
    const spinTimer = setTimeout(() => {
      // Spin strictly along single vertical Y-axis in one continuous direction:
      // 4 full turns (1440deg) lands on front face (HEADS),
      // 4.5 turns (1620deg) lands on pre-rotated back face (TAILS) upright!
      setRotationDeg(result === 'HEADS' ? 1440 : 1620);
    }, 220);

    const revealTimer = setTimeout(() => {
      setStage('REVEALED');
      soundFx.playTrigger();
    }, 1770);

    return () => {
      cancelAnimationFrame(enterRaf);
      clearTimeout(spinTimer);
      clearTimeout(revealTimer);
    };
  }, [result]);

  const amIFirst = firstPlayerId === myPlayerId;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 transition-opacity duration-300 ease-out ${
        entered ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-slate-900 border-2 border-amber-500/40 p-6 text-slate-100 flex flex-col items-center gap-6 shadow-2xl relative overflow-hidden"
        style={{
          backgroundImage: [
            'radial-gradient(circle at 0% 0%, rgba(245, 158, 11, 0.16) 0%, transparent 45%)',
            'radial-gradient(circle at 100% 100%, rgba(220, 38, 38, 0.16) 0%, transparent 45%)',
          ].join(', '),
        }}
      >

        {/* Header */}
        <div className="text-center space-y-1 z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-bold uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" /> ทอยเหรียญตัดสินลำดับการเล่น
          </div>
          <h2 className="text-xl font-black text-white">Coin Toss (เริ่มก่อน / เริ่มหลัง)</h2>
        </div>

        {/* Single-Axis Dual-Face 3D Coin Stage */}
        <div
          className="relative flex items-center justify-center my-2 z-10"
          style={{ perspective: '900px' }}
        >
          <div
            className="relative w-32 h-32 transition-transform duration-[1500ms] ease-out"
            style={{
              transform: `rotateY(${rotationDeg}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Front Face: HEADS (0deg) */}
            <div
              className="absolute inset-0 rounded-full border-4 border-amber-300 bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-700 flex flex-col items-center justify-center shadow-[0_0_40px_rgba(245,158,11,0.5)]"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <div className="w-24 h-24 rounded-full border-2 border-amber-200/70 border-dashed flex flex-col items-center justify-center bg-amber-500/20">
                <span className="text-3xl font-black text-amber-950 drop-shadow-sm">★</span>
                <span className="text-sm font-black tracking-widest text-amber-950 uppercase mt-0.5">
                  HEADS
                </span>
                <span className="text-[10px] font-extrabold text-amber-950/90">(หัว)</span>
              </div>
            </div>

            {/* Back Face: TAILS (pre-rotated 180deg so text stays upright when landed at 1620deg) */}
            <div
              className="absolute inset-0 rounded-full border-4 border-sky-300 bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-700 flex flex-col items-center justify-center shadow-[0_0_40px_rgba(56,189,248,0.45)]"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              <div className="w-24 h-24 rounded-full border-2 border-sky-200/70 border-dashed flex flex-col items-center justify-center bg-sky-500/20">
                <span className="text-3xl font-black text-white drop-shadow-sm">⚔</span>
                <span className="text-sm font-black tracking-widest text-white uppercase mt-0.5">
                  TAILS
                </span>
                <span className="text-[10px] font-extrabold text-sky-100">(ก้อย)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Status / Result Announcement */}
        <div className="text-center min-h-[76px] flex flex-col items-center justify-center z-10 w-full">
          {stage === 'SPINNING' ? (
            <p className="text-sm font-bold text-slate-300">
              กำลังโยนเหรียญเสี่ยงทาย...
            </p>
          ) : (
            <div className="space-y-2 w-full">
              <div className="text-base font-extrabold text-white">
                ออกหน้า{' '}
                <span className={result === 'HEADS' ? 'text-amber-400' : 'text-sky-400'}>
                  {result === 'HEADS' ? 'HEADS (หัว)' : 'TAILS (ก้อย)'}
                </span>
                !
              </div>
              <div
                className={`p-3 rounded-2xl border text-xs font-bold leading-relaxed ${
                  amIFirst
                    ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                    : 'bg-rose-950/60 border-rose-500/50 text-rose-300'
                }`}
              >
                {amIFirst ? (
                  <span>
                    🎉 คุณ ({firstPlayerName}) เป็นฝ่าย <strong>เริ่มเล่นก่อน!</strong>
                  </span>
                ) : (
                  <span>
                    🛡️ {firstPlayerName} เป็นฝ่าย <strong>เริ่มเล่นก่อน!</strong> (คุณเป็นฝ่ายเริ่มหลัง)
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        <button
          disabled={stage === 'SPINNING'}
          onClick={onDismiss}
          className={`w-full py-3.5 rounded-2xl font-black text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 z-10 ${
            stage === 'REVEALED'
              ? 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:brightness-110 text-black shadow-lg shadow-amber-500/30 active:scale-[0.98] cursor-pointer'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          {stage === 'SPINNING' ? (
            'กรุณารอสักครู่...'
          ) : (
            <>
              ไปหน้าเปลี่ยนไพ่บนมือ (Mulligan) <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
