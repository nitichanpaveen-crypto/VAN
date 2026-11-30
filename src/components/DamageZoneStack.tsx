import React, { useState } from 'react';
import { Card } from '../types/game';
import { resolveCardImageUrl, isImageUrlFailed, markImageUrlFailed } from '../utils/cardImage';
import { Eye } from 'lucide-react';

interface DamageEntry {
  card: Card;
  isFaceUp: boolean;
}

interface DamageZoneStackProps {
  damage: DamageEntry[];
  isOpponent?: boolean;
  align?: 'left' | 'right';
  hiddenSlotIndices?: number[];
  onToggleCounterBlast?: (damageIndex: number) => void;
  onInspectCard?: (card: Card) => void;
}

const nationFallbackGradients: Record<string, string> = {
  'Dragon Empire': 'from-red-950 via-orange-950 to-slate-950',
  'Dark States': 'from-purple-950 via-indigo-950 to-slate-950',
  'Keter Sanctuary': 'from-amber-950 via-slate-900 to-indigo-950',
  'Brandt Gate': 'from-cyan-950 via-slate-900 to-blue-950',
  'Stoicheia': 'from-emerald-950 via-teal-950 to-slate-950',
};

export const DamageZoneStack: React.FC<DamageZoneStackProps> = ({
  damage,
  isOpponent = false,
  align,
  hiddenSlotIndices,
  onInspectCard,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [cardBackFailed, setCardBackFailed] = useState(false);

  const resolvedAlign = align ?? (isOpponent ? 'right' : 'left');
  const cardBackUrl = resolveCardImageUrl('/assets/aistudio/Sleeve133__1__0e9f0883.webp');
  const slots = Array.from({ length: Math.max(6, damage.length) }, (_, i) => i);

  return (
    <div className="flex flex-col p-0.5">
      {/* Frameless Compact Damage Zone Card Stack */}
      <div
        className={`relative w-[152px] min-[400px]:w-[164px] sm:w-[192px] lg:w-[214px] flex flex-col ${
          resolvedAlign === 'left' ? 'mr-auto' : 'ml-auto'
        }`}
      >
        {slots.map((slotIdx) => {
          const dmg = damage[slotIdx];
          const isFirst = slotIdx === 0;
          const cardImgUrl = dmg ? resolveCardImageUrl(dmg.card.image) : null;
          const imgKey = dmg ? `${slotIdx}-${dmg.card.id}` : '';
          const showFrontArt = Boolean(
            dmg && dmg.isFaceUp && cardImgUrl && !failedImages[imgKey] && !isImageUrlFailed(cardImgUrl)
          );
          const showBackArt = Boolean(
            dmg && !dmg.isFaceUp && cardBackUrl && !cardBackFailed && !isImageUrlFailed(cardBackUrl)
          );

          const overlapClass = isFirst
            ? ''
            : '-mt-[61px] min-[400px]:-mt-[66px] sm:-mt-[78px] lg:-mt-[87px]';

          if (dmg) {
            const fallbackGrad =
              nationFallbackGradients[dmg.card.nation] || 'from-slate-900 via-slate-800 to-slate-950';
            const isSlotHiddenForFlight = Boolean(hiddenSlotIndices?.includes(slotIdx));

            return (
              <div
                key={slotIdx}
                data-damage-slot={slotIdx}
                onClick={() => {
                  if (dmg.isFaceUp && onInspectCard && !isSlotHiddenForFlight) {
                    onInspectCard(dmg.card);
                  }
                }}
                style={{ zIndex: 10 + slotIdx }}
                className={`group relative w-full h-[97px] min-[400px]:h-[105px] sm:h-[123px] lg:h-[137px] rounded-md overflow-hidden transition-all duration-200 shadow-[0_3px_10px_rgba(0,0,0,0.75)] ${overlapClass} ${
                  isSlotHiddenForFlight ? 'opacity-0 pointer-events-none' : 'opacity-100'
                } ${
                  dmg.isFaceUp && onInspectCard ? 'cursor-pointer hover:-translate-y-0.5 hover:z-30' : ''
                }`}
                title={
                  dmg.isFaceUp
                    ? `${dmg.card.name} (แตะเพื่อดูรายละเอียด)`
                    : 'การ์ดคว่ำ (Counter Blasted)'
                }
              >
                {dmg.isFaceUp ? (
                  showFrontArt && cardImgUrl ? (
                    <div
                      className={`absolute left-1/2 top-1/2 w-[97px] h-[152px] min-[400px]:w-[105px] min-[400px]:h-[164px] sm:w-[123px] sm:h-[192px] lg:w-[137px] lg:h-[214px] -translate-x-1/2 -translate-y-1/2 pointer-events-none ${
                        isOpponent ? 'rotate-90' : '-rotate-90'
                      }`}
                    >
                      <img
                        src={cardImgUrl}
                        alt={dmg.card.name}
                        referrerPolicy="no-referrer"
                        loading="eager"
                        decoding="sync"
                        onError={() => {
                          markImageUrlFailed(cardImgUrl);
                          setFailedImages((prev) => ({ ...prev, [imgKey]: true }));
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className={`absolute inset-0 bg-gradient-to-r ${fallbackGrad}`} />
                  )
                ) : showBackArt && cardBackUrl ? (
                  <div
                    className={`absolute left-1/2 top-1/2 w-[97px] h-[152px] min-[400px]:w-[105px] min-[400px]:h-[164px] sm:w-[123px] sm:h-[192px] lg:w-[137px] lg:h-[214px] -translate-x-1/2 -translate-y-1/2 pointer-events-none brightness-95 ${
                      isOpponent ? 'rotate-90' : '-rotate-90'
                    }`}
                  >
                    <img
                      src={cardBackUrl}
                      alt="Face-down Damage"
                      referrerPolicy="no-referrer"
                      loading="eager"
                      decoding="sync"
                      onError={() => {
                        markImageUrlFailed(cardBackUrl);
                        setCardBackFailed(true);
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-sky-950 to-slate-950" />
                )}

                {dmg.isFaceUp && onInspectCard && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspectCard(dmg.card);
                    }}
                    className="hidden sm:group-hover:inline-flex absolute top-1 right-1 z-20 p-0.5 rounded bg-black/70 text-cyan-200 cursor-pointer"
                    title="ดูรายละเอียดการ์ด"
                  >
                    <Eye className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          }

          // Invisible layout spacer preserving stepped rack vertical alignment without any frame or text
          return (
            <div
              key={slotIdx}
              data-damage-slot={slotIdx}
              style={{ zIndex: 1 + slotIdx }}
              className={`w-full h-[97px] min-[400px]:h-[105px] sm:h-[123px] lg:h-[137px] pointer-events-none ${overlapClass}`}
            />
          );
        })}
      </div>

      {/* Enlarged DAMAGE X/6 Counter Positioned Below Damage Zone */}
      <span
        className={`mt-1.5 text-[15px] min-[400px]:text-[16px] sm:text-[19px] lg:text-[21px] font-black tabular-nums tracking-tight text-rose-300 leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] ${
          resolvedAlign === 'left' ? 'text-left' : 'text-right'
        }`}
      >
        DAMAGE {damage.length}/6
      </span>
    </div>
  );
};
