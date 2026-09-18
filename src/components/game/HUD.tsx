// [CODE ADDITION START: HUD with All-Time Best Comparison]
import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Trophy } from 'lucide-react';

export const HUD: React.FC = () => {
  const { score, highScore, multiplier, streak, lastHitRating } = useGameStore();
  const isNewRecord = score > 0 && score >= highScore;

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
            <div className={`text-xs px-2.5 py-1 border flex items-center gap-1.5 ${
              isNewRecord 
                ? 'border-[#FF003C] text-[#FF003C] bg-[#FF003C]/10 animate-pulse' 
                : 'border-zinc-800 text-zinc-400 bg-black/60'
            }`}>
              <Trophy className="w-3 h-3" />
              <span>BEST: {highScore.toString().padStart(6, '0')}</span>
              {isNewRecord && <span className="font-bold text-[10px] text-[#00FFcc]">[NEW RECORD]</span>}
            </div>
          </div>
        </div>

        {/* Feedback Alert Area */}
        <div className="flex flex-col items-end">
          {lastHitRating && (
            <div 
              key={`${score}-${streak}-${lastHitRating}`}
              className={`text-3xl font-black italic tracking-tighter uppercase animate-pop-fade ${
                lastHitRating === 'PERFECT' ? 'text-[#00FFcc]' :
                lastHitRating === 'GOOD' ? 'text-[#E056FD]' :
                'text-[#FF003C] animate-flicker'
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
// [CODE ADDITION END: HUD with All-Time Best Comparison]
