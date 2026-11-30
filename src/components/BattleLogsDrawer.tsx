import React, { useState } from 'react';
import { GameLogEntry } from '../types/game';
import { MessageSquare, X, Send } from 'lucide-react';

interface BattleLogsDrawerProps {
  logs: GameLogEntry[];
  isOpen: boolean;
  onClose: () => void;
  onSendChat: (text: string) => void;
}

const QUICK_EMOTES = [
  'Stand up, The Vanguard! 🔥',
  'Drive Check! ✨',
  'OverTrigger!! 💥',
  'Guard! 🛡️',
  'Persona Ride! 👑',
  'Final Turn! ⚡',
  'Good Game! 🤝',
];

export const BattleLogsDrawer: React.FC<BattleLogsDrawerProps> = ({
  logs,
  isOpen,
  onClose,
  onSendChat,
}) => {
  const [customText, setCustomText] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customText.trim()) return;
    onSendChat(customText.trim());
    setCustomText('');
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-xs bg-slate-950 border-l border-slate-800 shadow-2xl flex flex-col justify-between">
      {/* Top Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-bold text-white">Fight Log & Chat</h3>
        </div>
        <button
          onClick={onClose}
          className="w-7 h-7 rounded-full bg-slate-900 hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Logs Scroll area */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2 text-xs">
        {logs.map((log) => {
          const isSystem = log.playerId === 'system';
          const isChat = log.type === 'CHAT';
          const isTrigger = log.type === 'TRIGGER';

          return (
            <div
              key={log.id}
              className={`p-2 rounded-lg text-slate-200 ${
                isChat
                  ? 'bg-amber-950/30 border border-amber-500/20 text-amber-200'
                  : isTrigger
                  ? 'bg-purple-950/40 border border-purple-500/30 font-semibold'
                  : 'bg-slate-900/60 border border-slate-800/60'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] text-slate-400 mb-0.5">
                <span className="font-bold">{log.playerName}</span>
                <span className="font-mono text-[9px]">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              </div>
              <p className="leading-snug">{log.message}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Emote buttons */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-900/40">
        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1.5">
          Quick Fight Shouts:
        </span>
        <div className="flex flex-wrap gap-1">
          {QUICK_EMOTES.map((emote) => (
            <button
              key={emote}
              onClick={() => onSendChat(emote)}
              className="text-[10px] px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-colors"
            >
              {emote}
            </button>
          ))}
        </div>

        {/* Custom text input */}
        <form onSubmit={handleSubmit} className="flex gap-1.5 mt-2">
          <input
            type="text"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder="Type message..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            className="px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold flex items-center justify-center transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
