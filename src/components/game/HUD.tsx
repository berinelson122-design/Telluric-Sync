// [CODE ADDITION START: HUD with Zen Mode, Intensifying Combo Counter, and Multiplier Glow]
import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Trophy, Flame, Zap, Sparkles, Infinity as InfinityIcon } from 'lucide-react';

export const HUD: React.FC = () => {
  const { score, highScore, multiplier, streak, lastHitRating, isZenMode } = useGameStore();
  const isNewRecord = score > 0 && score >= highScore;

  // Determine dynamic glow color and intensity based on current combo count
  const getGlowTheme = (streakCount: number) => {
    if (streakCount >= 30) {
      return {
        colorHex: '#FF003C',
        rgb: '255, 0, 60',
        label: 'HYPER_SYNC',
        border: 'border-[#FF003C]',
        bg: 'bg-[#FF003C]/20',
      };
    }
    if (streakCount >= 15) {
      return {
        colorHex: '#FFAA00',
        rgb: '255, 170, 0',
        label: 'OVERDRIVE',
        border: 'border-[#FFAA00]',
        bg: 'bg-[#FFAA00]/20',
      };
    }
    if (streakCount >= 5) {
      return {
        colorHex: '#00FFCC',
        rgb: '0, 255, 204',
        label: 'FLOW_STATE',
        border: 'border-[#00FFcc]',
        bg: 'bg-[#00FFcc]/20',
      };
    }
    return {
      colorHex: '#E056FD',
      rgb: '224, 86, 253',
      label: 'SYNCED',
      border: 'border-[#E056FD]',
      bg: 'bg-[#E056FD]/20',
    };
  };

  const theme = getGlowTheme(streak);
  const blurPx = Math.min(45, 8 + streak * 1.2);
  const shadowAlpha = Math.min(0.9, 0.35 + streak * 0.02);

  const dynamicBoxGlow = streak > 0 ? {
    boxShadow: `0 0 ${blurPx}px rgba(${theme.rgb}, ${shadowAlpha})`,
    textShadow: `0 0 ${Math.min(25, 4 + streak * 0.8)}px ${theme.colorHex}`,
  } : {};

  // Progress to next multiplier (each 5 hits gives +1x multiplier)
  const hitsInCurrentLevel = streak % 5;
  const progressPercent = multiplier >= 8 ? 100 : (hitsInCurrentLevel / 5) * 100;

  return (
    <div className="absolute inset-0 pointer-events-none z-10 p-4 sm:p-8 flex flex-col justify-between select-none font-mono">
      {/* Top HUD Bar */}
      <div className="flex justify-between items-start">
        {isZenMode ? (
          /* Zen Mode Top Display: Free Flow & Zero Pressure */
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 border-2 border-[#00FFcc] bg-black/90 px-3 py-1.5 shadow-[0_0_20px_rgba(0,255,204,0.35)]">
                <Sparkles className="w-5 h-5 text-[#00FFcc] animate-pulse" />
                <span className="text-xl sm:text-2xl font-black tracking-widest text-[#00FFcc]">
                  ZEN MODE // FREE RUN
                </span>
              </div>
              <span className="text-[10px] text-[#00FFcc] font-bold border border-[#00FFcc]/40 px-2 py-1 bg-[#00FFcc]/10 uppercase hidden sm:inline-block">
                PRESSURE-FREE FLOW
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="px-2.5 py-1 border border-zinc-800 text-zinc-400 bg-black/80 flex items-center gap-1.5 backdrop-blur-sm">
                <InfinityIcon className="w-3.5 h-3.5 text-[#00FFcc]" />
                <span>COMBO COUNTER &amp; HIGH SCORE TRACKING: DISABLED</span>
              </div>
            </div>
          </div>
        ) : (
          /* Standard Mode Top Display: Score, Multiplier, and High Score Record */
          <div className="space-y-3">
            {/* Score Counter */}
            <div className="text-2xl sm:text-4xl font-black tracking-widest text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.4)]">
              SCORE: <span className="text-[#E056FD]">{score.toString().padStart(6, '0')}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Multiplier Badge */}
              <div 
                className={`text-lg sm:text-xl font-black px-3 py-1 border transition-all duration-200 flex items-center gap-1.5 ${
                  multiplier >= 8 
                    ? 'bg-[#FF003C] text-black border-[#FF003C] shadow-[0_0_20px_#FF003C] animate-pulse' 
                    : 'bg-black/80 text-white border-zinc-700'
                }`}
                style={multiplier >= 8 ? {} : { borderColor: theme.colorHex, color: theme.colorHex }}
              >
                <Zap className="w-4 h-4 fill-current" />
                <span>x{multiplier} MULTIPLIER</span>
              </div>

              {/* High Score Record Badge */}
              <div className={`text-xs px-2.5 py-1 border flex items-center gap-1.5 backdrop-blur-sm ${
                isNewRecord 
                  ? 'border-[#FF003C] text-[#FF003C] bg-[#FF003C]/10 animate-pulse shadow-[0_0_12px_#FF003C]' 
                  : 'border-zinc-800 text-zinc-400 bg-black/70'
              }`}>
                <Trophy className="w-3.5 h-3.5" />
                <span>BEST: {highScore.toString().padStart(6, '0')}</span>
                {isNewRecord && <span className="font-bold text-[10px] text-[#00FFcc]">[NEW RECORD]</span>}
              </div>
            </div>
          </div>
        )}

        {/* Feedback Alert Area (Perfect / Good / Miss) */}
        <div className="flex flex-col items-end">
          {lastHitRating && (
            <div 
              key={`${score}-${streak}-${lastHitRating}`}
              className={`text-3xl sm:text-4xl font-black italic tracking-tighter uppercase animate-pop-fade ${
                lastHitRating === 'PERFECT' ? 'text-[#00FFcc] drop-shadow-[0_0_15px_#00FFcc]' :
                lastHitRating === 'GOOD' ? 'text-[#E056FD] drop-shadow-[0_0_15px_#E056FD]' :
                'text-[#FF003C] animate-flicker drop-shadow-[0_0_15px_#FF003C]'
              }`}
            >
              {lastHitRating}
            </div>
          )}
        </div>
      </div>

      {/* Prominent Center-Right Combo Counter with Intensifying Glow (DISABLED in Zen Mode) */}
      <div className="flex justify-between items-end pb-12 sm:pb-16">
        <div />

        {!isZenMode && streak > 0 && (
          <div 
            key={streak}
            className={`border-2 p-3 sm:p-4 bg-black/85 backdrop-blur-md transition-all duration-150 flex flex-col items-end gap-1 ${theme.border} animate-pop-fade`}
            style={dynamicBoxGlow}
          >
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.25em]" style={{ color: theme.colorHex }}>
              <Flame className="w-3.5 h-3.5 animate-pulse" />
              <span>{theme.label} // COMBO STREAK</span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-4xl sm:text-6xl font-black tracking-tight font-mono" style={{ color: theme.colorHex }}>
                {streak}
              </span>
              <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-white">
                HITS
              </span>
            </div>

            {/* Next Multiplier Progress Bar */}
            {multiplier < 8 && (
              <div className="w-full mt-1.5 flex flex-col items-end gap-1">
                <div className="w-32 sm:w-40 h-1.5 bg-zinc-900 border border-zinc-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full transition-all duration-200"
                    style={{ 
                      width: `${progressPercent}%`,
                      backgroundColor: theme.colorHex,
                      boxShadow: `0 0 8px ${theme.colorHex}` 
                    }}
                  />
                </div>
                <div className="text-[9px] text-zinc-400 font-mono tracking-wider">
                  {hitsInCurrentLevel}/5 TO x{multiplier + 1} MULTIPLIER
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
// [CODE ADDITION END: HUD with Zen Mode, Intensifying Combo Counter, and Multiplier Glow]
