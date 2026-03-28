import React, { useEffect, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';

export const HUD: React.FC = () => {
  const { score, multiplier, streak, lastHitRating } = useGameStore();
  const [showRating, setShowRating] = useState(false);

  useEffect(() => {
    if (lastHitRating) {
      setShowRating(true);
      const timer = setTimeout(() => setShowRating(false), 500);
      return () => clearTimeout(timer);
    }
  }, [lastHitRating, score, streak]);

  return (
    <div className="absolute inset-0 pointer-events-none z-10 p-8 flex flex-col justify-between">
      {/* Top HUD Area */}
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <div className="text-[2rem] font-bold tracking-widest text-[#E056FD] drop-shadow-[0_0_8px_rgba(224,86,253,0.8)]">
            SCORE: {score.toString().padStart(6, '0')}
          </div>
          <div className="flex items-center gap-4">
            <div className={`text-xl font-bold px-3 py-1 border ${multiplier >= 8 ? 'bg-[#FF003C] text-black border-[#FF003C]' : 'text-[#E056FD] border-[#E056FD]'} shadow-[0_0_4px_currentColor]`}>
              x{multiplier}
            </div>
            {streak > 5 && (
              <div className="text-[#00FFcc] text-sm animate-pulse">
                STREAK: {streak}
              </div>
            )}
          </div>
        </div>

        {/* Feedback Alert Area */}
        <div className="flex flex-col items-end">
          {showRating && (
            <div 
              className={`text-3xl font-black italic tracking-tighter uppercase transition-transform transform ${
                lastHitRating === 'PERFECT' ? 'text-[#00FFcc] scale-125' :
                lastHitRating === 'GOOD' ? 'text-[#E056FD] scale-110' :
                'text-[#FF003C] scale-100 animate-flicker'
              }`}
            >
              {lastHitRating}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
