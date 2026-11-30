import React from 'react';
import { Check, HardDriveDownload } from 'lucide-react';

interface InitialAssetLoadingScreenProps {
  loaded: number;
  total: number;
  cachedHits: number;
  downloaded: number;
  bytes: number;
  isReady: boolean;
  isFadingOut: boolean;
}

export const InitialAssetLoadingScreen: React.FC<InitialAssetLoadingScreenProps> = ({
  loaded,
  total,
  cachedHits,
  downloaded,
  bytes,
  isReady,
  isFadingOut,
}) => {
  const pct = isReady
    ? 100
    : total > 0
      ? Math.min(100, Math.round((loaded / total) * 100))
      : 100;
  const mbText = bytes > 0 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : null;

  return (
    <div
      className={`fixed inset-0 z-[130] min-h-[100dvh] bg-[#070a12] text-slate-100 flex flex-col items-center justify-center px-5 py-8 overflow-hidden select-none transition-opacity duration-300 ease-out ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        backgroundImage: [
          'radial-gradient(circle at 20% 25%, rgba(239, 68, 68, 0.14) 0%, transparent 45%)',
          'radial-gradient(circle at 80% 75%, rgba(56, 189, 248, 0.12) 0%, transparent 45%)',
          'repeating-linear-gradient(-45deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 28px)',
        ].join(', '),
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-700/80 bg-slate-900/95 p-6 sm:p-7 shadow-2xl space-y-5">
        <div className="flex flex-col items-center text-center gap-2">
          <div
            className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${
              isReady
                ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-300'
                : 'border-amber-400/50 bg-amber-500/15 text-amber-300'
            }`}
          >
            {isReady ? (
              <Check className="w-6 h-6 stroke-[2.5]" />
            ) : (
              <HardDriveDownload className="w-6 h-6" />
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight bg-gradient-to-r from-red-400 via-amber-300 to-red-400 bg-clip-text text-transparent uppercase">
            CARDFIGHT!! VANGUARD
          </h1>
          <p className="text-xs sm:text-sm font-bold text-slate-200">
            {isReady
              ? 'บันทึกข้อมูลการ์ดทั้งหมดครบแล้ว · พร้อมเข้าเล่น!'
              : 'กำลังโหลดไฟล์การ์ดและสนามทั้งหมดครั้งแรก...'}
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className={isReady ? 'text-emerald-300' : 'text-amber-300'}>
              {isReady ? 'บันทึกแคชเสร็จสมบูรณ์' : `โหลดแล้ว ${loaded} / ${total} ไฟล์`}
            </span>
            <span className="tabular-nums font-extrabold text-white">{pct}%</span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden border border-slate-700/70">
            <div
              className={`h-full rounded-full transition-[width] duration-150 ${
                isReady
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-300'
                  : 'bg-gradient-to-r from-red-500 via-amber-400 to-sky-400'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
            <span>
              {cachedHits > 0 && downloaded === 0
                ? `อ่านจากแคชที่จำไว้ (${cachedHits})`
                : cachedHits > 0
                  ? `แคชเดิม ${cachedHits} · โหลดใหม่ ${downloaded}`
                  : `กำลังบันทึก ${downloaded} ไฟล์`}
            </span>
            {mbText && <span className="tabular-nums">{mbText}</span>}
          </div>
        </div>

        <p className="text-[11px] text-center text-slate-400 leading-relaxed border-t border-slate-800 pt-3">
          ระบบจะจำและเก็บไฟล์การ์ดทั้งหมดไว้ในเครื่อง ไม่ต้องโหลดซ้ำเมื่อเปิดเกมครั้งถัดไป
        </p>
      </div>
    </div>
  );
};
