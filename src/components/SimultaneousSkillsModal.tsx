import React from 'react';
import { GameAction, RoomState, SimultaneousSkillEntry } from '../types/game';
import { evaluateSimultaneousSkillReadiness, hasAnyIndividualSkillPrompt } from '../utils/gameLogic';
import { CardView } from './CardView';
import { AlertCircle, CheckCircle2, Layers, Sparkles, XCircle } from 'lucide-react';

interface SimultaneousSkillsModalProps {
  roomState: RoomState;
  myPlayerId: string;
  onAction: (action: GameAction) => void;
}

export const SimultaneousSkillsModal: React.FC<SimultaneousSkillsModalProps> = ({
  roomState,
  myPlayerId,
  onAction,
}) => {
  if (hasAnyIndividualSkillPrompt(roomState)) {
    return null;
  }

  const allSkills: SimultaneousSkillEntry[] = roomState.pendingSimultaneousSkills || [];
  if (allSkills.length === 0) {
    return null;
  }

  const priorityPid = allSkills.some((s) => s.playerId === roomState.activePlayerId)
    ? roomState.activePlayerId
    : allSkills[0]?.playerId;

  if (priorityPid !== myPlayerId) {
    return null;
  }

  const mySkills = allSkills.filter((s) => s.playerId === myPlayerId);
  const firstReadiness = mySkills[0] ? evaluateSimultaneousSkillReadiness(roomState, mySkills[0]) : null;
  const requiresBatchConfirmation =
    mySkills.length >= 2 ||
    mySkills.some((s) => s.confirmLastInBatch) ||
    (mySkills.length === 1 && Boolean(firstReadiness && !firstReadiness.canActivate));
  if (!requiresBatchConfirmation || mySkills.length === 0) {
    return null;
  }

  const isFinalBatchSkill = mySkills.length === 1;
  const isFinalBlocked = isFinalBatchSkill && Boolean(firstReadiness && !firstReadiness.canActivate);
  const isFinalMandatory =
    isFinalBatchSkill &&
    Boolean(
      (mySkills[0]?.kind === 'DS_SCHWART_SPARDA_RIDE' || mySkills[0]?.isMandatory) &&
        firstReadiness?.canActivate
    );

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/92 flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-3xl bg-gradient-to-b from-slate-900 via-slate-950 to-black border-2 border-amber-400/75 rounded-3xl p-4 sm:p-5 shadow-[0_0_50px_rgba(251,191,36,0.22)] flex flex-col gap-3.5 max-h-[92vh] overflow-y-auto text-white">
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-300 block">
                {isFinalBlocked
                  ? 'Skill Triggered · ค่าคอสหรือเงื่อนไขยังไม่พอ'
                  : isFinalBatchSkill
                    ? 'Final Pending [AUTO] Ability · ยืนยันสกิลสุดท้าย'
                    : `Simultaneous [AUTO] Abilities · ${mySkills.length} Skills Triggered`}
              </span>
              <h2 className="text-sm sm:text-base font-black text-white leading-tight">
                {isFinalMandatory
                  ? `สกิลบังคับทำงาน — กดเปิดใช้ ${mySkills[0]?.card?.name || 'สกิล'}`
                  : isFinalBlocked
                    ? 'สกิล [AUTO] เกิดการทำงาน แต่ยังเปิดใช้ไม่ได้ในตอนนี้'
                    : isFinalBatchSkill
                      ? 'เหลือสกิลสุดท้ายจากชุดที่เกิดพร้อมกัน — ยืนยันเปิดใช้งานหรือข้าม'
                      : 'ความสามารถ AUTO เกิดขึ้นพร้อมกัน — เลือกลำดับที่จะเปิดใช้งานก่อน'}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5 leading-snug">
                {isFinalMandatory
                  ? 'สกิลนี้เป็นความสามารถบังคับทำงาน (ไม่สามารถข้ามได้)'
                  : isFinalBlocked
                    ? firstReadiness?.reason
                      ? `เหตุผล: ${firstReadiness.reason} — กด "ข้ามสกิลนี้" เพื่อดำเนินการเล่นต่อ`
                      : 'ค่าคอสหรือเงื่อนไขยังไม่ครบในตอนนี้ กด "ข้ามสกิลนี้" เพื่อดำเนินการเล่นต่อ'
                    : isFinalBatchSkill
                      ? 'กรุณากดยืนยันเพื่อเปิดใช้สกิลสุดท้าย หรือกดข้ามหากไม่ต้องการใช้งาน'
                      : 'แตะเลือกสกิลที่ต้องการทำงานก่อน (หากสกิลใดยังไม่มีค่าคอสในตอนนี้ เช่น ต้องคอลเมเปิลก่อนรีไทร์ของลูอาร์ด ให้กดใช้สกิลคอลก่อนแล้วเงื่อนไขจะปลดล็อกให้อัตโนมัติ)'}
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-black tabular-nums shrink-0">
            เหลือ {mySkills.length}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {mySkills.map((entry, idx) => {
            const readiness = evaluateSimultaneousSkillReadiness(roomState, entry);
            return (
              <div
                key={entry.id}
                className={`rounded-2xl border p-3 flex flex-col gap-2.5 transition-all ${
                  readiness.canActivate
                    ? 'bg-slate-900/90 border-amber-400/50 hover:border-amber-300 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-950/90 border-slate-700/80 opacity-85'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="shrink-0 relative">
                    <CardView card={entry.card} size="sm" selectionCardView />
                    <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-slate-950 border border-amber-400 text-amber-300 text-[10px] font-black flex items-center justify-center">
                      {idx + 1}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    <h3 className="text-xs sm:text-sm font-black rainbow-card-name leading-snug">
                      {entry.title}
                    </h3>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      {entry.subtitle}
                    </p>
                    <div className="mt-1">
                      {readiness.canActivate ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-black">
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                          พร้อมเปิดใช้งาน
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-500/15 border border-rose-400/40 text-rose-300 text-[10px] font-bold leading-tight">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          {readiness.reason || 'เงื่อนไขหรือค่าคอสยังไม่พอในตอนนี้'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1.5 border-t border-white/10 mt-auto">
                  <button
                    type="button"
                    disabled={!readiness.canActivate}
                    onClick={() => onAction({ type: 'SELECT_SIMULTANEOUS_SKILL', skillId: entry.id })}
                    className={`flex-1 min-h-[40px] py-2 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all ${
                      readiness.canActivate
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 shadow-md cursor-pointer active:scale-[0.98]'
                        : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{readiness.canActivate ? 'เปิดใช้สกิลนี้' : 'ยังเปิดใช้ไม่ได้'}</span>
                  </button>
                  {!((entry.kind === 'DS_SCHWART_SPARDA_RIDE' || entry.isMandatory) && readiness.canActivate) && (
                    <button
                      type="button"
                      onClick={() => onAction({ type: 'SKIP_SIMULTANEOUS_SKILL', skillId: entry.id })}
                      className="min-h-[40px] py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600/80 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5 text-slate-400" />
                      <span>ข้ามสกิลนี้</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
