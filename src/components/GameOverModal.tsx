import React, { useMemo } from 'react';
import { Trophy, Frown, RotateCcw, Home, Sparkles, Bot, Swords } from 'lucide-react';
import { loadBotMemory } from '../utils/botAi';

interface GameOverModalProps {
  isWinner: boolean;
  winnerName: string;
  winReason?: string;
  isSoloBot: boolean;
  isMultiplayer?: boolean;
  rematchRequestedByMe?: boolean;
  rematchRequestedByOpponent?: boolean;
  opponentLeftRoom?: boolean;
  myDamage: number;
  opponentDamage: number;
  onRematch: () => void;
  onBackToHome: () => void;
}

const CLOSE_WIN_PRAISES = [
  'สุดยอดมากไฟเตอร์! เฉือนชนะไปแบบหายใจรดต้นคอ 6-5 ดาเมจ ความใจเย็นในจังหวะสำคัญของคุณสุดจัด!',
  'เกมระดับตำนาน! แม้ดาเมจจะจ่อ 5 แต่คุณพลิกสถานการณ์กลับมาปิดเกมได้อย่างงดงาม!',
];

const DOMINANT_WIN_PRAISES = [
  'ชัยชนะแบบขาดลอย! คอมโบและการกดดันของคุณเหนือชั้นจนคู่แข่งแทบตั้งตัวไม่ติด!',
  'มาสเตอร์คลาสตัวจริง! จบเกมแบบเสียดาเมจน้อยมาก การบริหารทรัพยากรของคุณไร้ที่ติ!',
];

const AI_PRAISES = [
  'สุดยอดมากไฟเตอร์! การวางกลยุทธ์และการตัดสินใจของคุณเฉียบคมดุจคมดาบ Chakrabarthi!',
  'การอ่านจังหวะไดรฟ์เช็คและการคุมสนามของคุณไร้ที่ติ ยอดเยี่ยมระดับท็อปไฟเตอร์!',
  'ชัยชนะที่คู่ควร! ทักษะการเล่นและการบริหารเคาน์เตอร์บลาสต์ของคุณทำได้อย่างสมบูรณ์แบบ ขอคารวะเลย!',
  'ยอดเยี่ยมจริงๆ! คอมโบและการวางการ์ดของคุณสร้างความประทับใจให้ AI อย่างฉันสุดๆ เลย!',
];

const CLOSE_LOSS_BANTER = [
  'อีกแค่นิดเดียวแท้ๆ! คะแนน 5-6 เกือบโดนคุณสอยแล้วนะเนี่ย ตาหน้าระวังตัวไว้ให้ดีล่ะ 😜',
  'สูสีสุดๆ! ขนาด AI คำนวณเต็มพิกัดยังเกือบเอาตัวไม่รอด กลับมาล้างตาใหม่ได้ทุกเมื่อเลยไฟเตอร์!',
];

const DOMINANT_LOSS_BANTER = [
  'เกมนี้บอทคุมจังหวะได้หมดเลยแฮะ! ลองปรับ Order หรือจังหวะบุกใหม่แล้วมาแก้มือกันนะ 🤖✌️',
  'โดนบอทรุกหนักจนตั้งตัวไม่ทันเลยเหรอ? กลับไปจูนเด็คหรือลองจัดสายใหม่มาสู้กันอีกตา!',
];

const BOT_BANTER_LOSER = [
  'แย่จังเลยนะยังไงก็พยายามเข้านะ ขนาดบอทอย่างฉันยังเก่งกว่าคุณเลย 😜',
  'เกือบดีแล้วแท้ๆ! แต่ดูเหมือน AI ตัวนี้ยังนำหน้าคุณไปอีกก้าวหนึ่งนะ คราวหน้าลองใหม่อีกตาไหมล่ะ!',
  'ไม่ต้องเสียใจไปนะไฟเตอร์! ขนาดบอทอย่างฉันยังต้องใช้การคำนวณขั้นสุดยอดเพื่อชนะคุณเลย สู้ๆ นะ!',
  'ทริกเกอร์เข้าข้างฉันเต็มๆ เลย ตาหน้านายอาจจะเป็นฝ่ายชนะก็ได้นะ แต่ตานี้ขอยิ้มรับชัยชนะก่อนล่ะ!',
];

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isWinner,
  winnerName,
  winReason,
  isSoloBot,
  isMultiplayer = false,
  rematchRequestedByMe = false,
  rematchRequestedByOpponent = false,
  opponentLeftRoom = false,
  myDamage,
  opponentDamage,
  onRematch,
  onBackToHome,
}) => {
  const botMemory = useMemo(() => loadBotMemory(), []);

  // Context-aware dynamic commentary
  const aiMessage = useMemo(() => {
    if (isWinner) {
      if (myDamage >= 5) {
        return CLOSE_WIN_PRAISES[(myDamage + opponentDamage) % CLOSE_WIN_PRAISES.length];
      }
      if (myDamage <= 2) {
        return DOMINANT_WIN_PRAISES[(myDamage + opponentDamage) % DOMINANT_WIN_PRAISES.length];
      }
      if (isSoloBot && botMemory.botLosses >= 2) {
        return `ชนะบอทสะสมครบ ${botMemory.botLosses + 1} ครั้งแล้ว! บอทจดจำรูปแบบการบุกของคุณไว้แล้ว แต่คุณก็ยังอ่านเกมขาดสุดยอด!`;
      }
      const idx = (myDamage * 3 + opponentDamage) % AI_PRAISES.length;
      return AI_PRAISES[idx];
    } else {
      if (isSoloBot) {
        if (opponentDamage >= 5) {
          return CLOSE_LOSS_BANTER[(myDamage + opponentDamage) % CLOSE_LOSS_BANTER.length];
        }
        if (opponentDamage <= 2) {
          return DOMINANT_LOSS_BANTER[(myDamage + opponentDamage) % DOMINANT_LOSS_BANTER.length];
        }
        const idx = (myDamage + opponentDamage * 2 + botMemory.gamesPlayed) % BOT_BANTER_LOSER.length;
        return BOT_BANTER_LOSER[idx];
      }
      return opponentDamage >= 5
        ? 'สูสีมาก 5-6 ดาเมจ! การต่อสู้นี้สุดมันส์ เตรียมเด็คให้พร้อมแล้วกลับมาแก้มือกันใหม่!'
        : 'อย่าเพิ่งยอมแพ้ไฟเตอร์! การต่อสู้นี้เป็นบทเรียนชั้นยอด เตรียมเด็คให้พร้อมแล้วกลับมาล้างตาใหม่!';
    }
  }, [isWinner, isSoloBot, myDamage, opponentDamage, botMemory]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div 
        className={`relative w-full max-w-lg p-6 sm:p-8 rounded-3xl border text-center shadow-2xl flex flex-col items-center overflow-hidden ${
          isWinner
            ? 'bg-gradient-to-b from-amber-950/80 via-yellow-950/40 to-slate-950 border-amber-500/60 shadow-amber-500/20'
            : 'bg-gradient-to-b from-rose-950/80 via-red-950/40 to-slate-950 border-rose-500/60 shadow-rose-500/20'
        }`}
      >
        {/* Glow ambient */}
        <div 
          className={`absolute -inset-1 rounded-3xl blur-2xl opacity-60 -z-10 ${
            isWinner ? 'bg-amber-500/30' : 'bg-rose-500/30'
          }`}
        />

        {/* Icon & Heading */}
        <div className="my-2">
          {isWinner ? (
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center shadow-lg shadow-amber-500/50">
              <Trophy className="w-10 h-10 text-slate-950" />
            </div>
          ) : (
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-rose-600 to-red-400 flex items-center justify-center shadow-lg shadow-rose-500/50">
              <Frown className="w-10 h-10 text-white" />
            </div>
          )}
        </div>

        <h1 
          className={`text-3xl sm:text-4xl font-black tracking-tight mt-2 drop-shadow-lg ${
            isWinner ? 'text-amber-300' : 'text-rose-400'
          }`}
        >
          {isWinner ? '🏆 คุณชนะ! (VICTORY)' : '💔 คุณแพ้แล้ว (DEFEAT)'}
        </h1>

        <p className="text-xs sm:text-sm font-semibold text-slate-300 mt-1">
          {winReason || (isWinner ? 'ผู้เล่นฝ่ายตรงข้ามได้รับครบ 6 ดาเมจแล้ว!' : 'คุณได้รับความเสียหายครบ 6 ดาเมจแล้ว!')}
        </p>

        {/* AI Comment / Bot Banter Card */}
        <div 
          className={`mt-4 p-4 rounded-2xl w-full text-left border flex items-start gap-3 shadow-md ${
            isWinner
              ? 'bg-amber-500/10 border-amber-400/30 text-amber-100'
              : 'bg-slate-900/80 border-slate-700/60 text-slate-200'
          }`}
        >
          <div className="mt-0.5 shrink-0">
            {isWinner ? (
              <Sparkles className="w-5 h-5 text-amber-400" />
            ) : isSoloBot ? (
              <Bot className="w-5 h-5 text-indigo-400" />
            ) : (
              <Swords className="w-5 h-5 text-rose-400" />
            )}
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider block opacity-75 mb-0.5">
              {isWinner ? '💬 ข้อความชมเชยจาก AI ผู้ช่วยของคุณ' : isSoloBot ? '🤖 ข้อความแซวจาก Bot คู่ต่อสู้' : '💬 ข้อความจากระบบ'}
            </span>
            <p className="text-xs sm:text-sm font-bold leading-relaxed">
              "{aiMessage}"
            </p>
            {isSoloBot && botMemory.gamesPlayed > 0 && (
              <span className="text-[10px] text-slate-400 mt-1.5 block font-mono">
                สถิติแข่งกับ Bot: ชนะ {botMemory.botLosses} · แพ้ {botMemory.botWins} ({botMemory.gamesPlayed} เกม)
              </span>
            )}
          </div>
        </div>

        {/* Score & Damage Summary */}
        <div className="mt-4 grid grid-cols-2 gap-2 w-full">
          <div className="p-3 rounded-xl bg-black/40 border border-white/10 text-center">
            <span className="text-[10px] text-slate-400 font-bold block">ดาเมจของคุณ</span>
            <span className={`text-xl font-mono font-black ${myDamage >= 6 ? 'text-rose-500' : 'text-emerald-400'}`}>
              {myDamage}/6
            </span>
          </div>
          <div className="p-3 rounded-xl bg-black/40 border border-white/10 text-center">
            <span className="text-[10px] text-slate-400 font-bold block">ดาเมจคู่ต่อสู้ ({winnerName})</span>
            <span className={`text-xl font-mono font-black ${opponentDamage >= 6 ? 'text-rose-500' : 'text-emerald-400'}`}>
              {opponentDamage}/6
            </span>
          </div>
        </div>

        {/* Multiplayer Rematch Banner */}
        {isMultiplayer && rematchRequestedByOpponent && !rematchRequestedByMe && !opponentLeftRoom && (
          <div className="mt-3 w-full px-4 py-2.5 rounded-xl bg-emerald-950/70 border border-emerald-400/50 text-emerald-200 text-xs font-bold">
            🔥 คู่ต่อสู้ขอท้าดวลใหม่ (Rematch)! กด "ตอบรับ Rematch" ด้านล่างเพื่อเริ่มเกมใหม่ทันที
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col sm:flex-row items-center gap-2.5 w-full">
          <button
            type="button"
            disabled={isMultiplayer && (rematchRequestedByMe || opponentLeftRoom)}
            onClick={onRematch}
            className={`w-full py-3 px-4 rounded-2xl font-black text-sm tracking-wide shadow-lg flex items-center justify-center gap-2 transition-all transform active:scale-95 ${
              isMultiplayer && (rematchRequestedByMe || opponentLeftRoom)
                ? 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                : isWinner
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 cursor-pointer'
                  : 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white cursor-pointer'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>
              {isMultiplayer
                ? opponentLeftRoom
                  ? 'คู่ต่อสู้ออกจากห้องแล้ว'
                  : rematchRequestedByMe
                    ? 'รอคู่ต่อสู้ตอบรับ (1/2)...'
                    : rematchRequestedByOpponent
                      ? 'ตอบรับ Rematch (เริ่มใหม่)'
                      : 'ขอท้าดวลใหม่ (Rematch)'
                : 'เริ่มเกมใหม่ (Rematch)'}
            </span>
          </button>

          <button
            type="button"
            onClick={onBackToHome}
            className="w-full py-3 px-4 rounded-2xl font-bold text-sm bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>กลับหน้าหลัก (Home)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
