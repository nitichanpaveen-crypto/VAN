import React from 'react';
import { Card } from '../types/game';
import { CardView } from './CardView';
import { resolveCardImageUrl } from '../utils/cardImage';
import { Sparkles, X, Check } from 'lucide-react';

interface CrestDeckModalProps {
  isOpen: boolean;
  crestCards: Card[];
  isInstalled: boolean;
  onInstallCrest: (crestIndex: number) => void;
  onClose: () => void;
}

export const CrestDeckModal: React.FC<CrestDeckModalProps> = ({
  isOpen,
  crestCards,
  isInstalled,
  onInstallCrest,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90">
      <div className="relative w-full max-w-lg bg-gradient-to-b from-slate-900 via-amber-950/40 to-slate-950 border border-amber-500/60 rounded-3xl p-5 text-white shadow-2xl flex flex-col gap-4 max-h-[85vh]">
        <div className="flex items-center justify-between border-b border-amber-500/30 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-amber-300">
                CREST DECK ({crestCards.length} ใบ)
              </h3>
              <p className="text-[10px] text-slate-400">
                {isInstalled ? 'เครสต์กำลังทำงานอยู่ใน Order Zone' : 'เครสต์ในเด็คเตรียมพร้อม'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3">
          {crestCards.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-xs">
              {isInstalled ? 'เครสต์ได้ถูกติดตั้งเข้าสู่สนามเรียบร้อยแล้ว' : 'ไม่มีการ์ดใน Crest Deck'}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {crestCards.map((crest, idx) => {
                const crestImgUrl = resolveCardImageUrl(crest.image);
                return (
                  <div
                    key={`crest-view-${crest.id}-${idx}`}
                    className="p-3 bg-slate-950/70 border border-amber-500/40 rounded-2xl flex flex-col sm:flex-row sm:items-center gap-3"
                  >
                    <div className="w-full max-w-[200px] sm:w-44 aspect-[16/11] shrink-0 rounded-lg overflow-hidden border border-amber-400/50 bg-slate-950 mx-auto sm:mx-0">
                      {crestImgUrl ? (
                        <img
                          src={crestImgUrl}
                          alt={crest.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <CardView card={crest} size="sm" fillParent selectionCardView />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="font-bold text-sm rainbow-card-name block truncate">
                        {crest.name}
                      </span>
                      <p className="text-[10px] text-slate-300 mt-1 line-clamp-3 leading-relaxed">
                        {crest.skillText}
                      </p>
                      {!isInstalled && (
                        <button
                          type="button"
                          onClick={() => onInstallCrest(idx)}
                          className="mt-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 text-xs font-black uppercase flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>ติดตั้งเข้า Order Zone</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
        >
          ปิดหน้าต่าง
        </button>
      </div>
    </div>
  );
};
