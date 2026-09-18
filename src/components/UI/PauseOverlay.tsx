// [CODE ADDITION START: Cyberpunk Pause Overlay Component]
import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { synthInstance } from '../../audio/AudioSynthesizer';
import { Pause, Play, RotateCcw, Home, ShieldAlert, Monitor, Smartphone } from 'lucide-react';

export const PauseOverlay: React.FC = () => {
  const { isPaused, resumeGame, resetGame, startGame, bpm, score, streak, highScore } = useGameStore();

  if (!isPaused) return null;

  const handleResume = () => {
    synthInstance.resume();
    resumeGame();
  };

  const handleRestart = () => {
    synthInstance.stop();
    synthInstance.start(bpm);
    startGame();
  };

  const handleAbort = () => {
    synthInstance.stop();
    resetGame();
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md pointer-events-auto p-4 select-none">
      <div className="w-full max-w-lg bg-black border-2 border-[#FF003C] p-6 shadow-[0_0_40px_rgba(255,0,60,0.4)] relative flex flex-col gap-5">
        {/* Tech Corner Accents */}
        <div className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-[#FF003C]" />
        <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-[#E056FD]" />
        <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-[#E056FD]" />
        <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-[#FF003C]" />

        {/* Header Alert */}
        <div className="flex items-center justify-between border-b border-[#FF003C]/40 pb-3">
          <div className="flex items-center gap-2 text-[#FF003C]">
            <Pause className="w-5 h-5 animate-pulse" />
            <span className="text-xs uppercase tracking-[0.3em] font-black">
              NEURAL_LINK // SUSPENDED
            </span>
          </div>
          <span className="text-[10px] text-zinc-500 font-mono flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5 text-[#E056FD]" />
            CODE: 0xPAUSE
          </span>
        </div>

        {/* Main Title Banner */}
        <div className="text-center py-2">
          <h2 className="text-4xl sm:text-5xl font-black tracking-[0.25em] text-[#E056FD] drop-shadow-[0_0_20px_rgba(224,86,253,0.8)] uppercase italic">
            PAUSED
          </h2>
          <p className="text-[11px] text-zinc-400 font-mono tracking-widest mt-1">
            PRESS <span className="text-[#FF003C] font-bold">[ESC]</span> TO RESUME TRANSMISSION
          </p>
        </div>

        {/* Live Telemetry Card */}
        <div className="bg-zinc-950 border border-zinc-800 p-3 grid grid-cols-3 gap-2 text-center text-xs">
          <div>
            <div className="text-[10px] text-zinc-500 uppercase tracking-widest">Score</div>
            <div className="text-lg font-black text-white font-mono">{score.toString().padStart(6, '0')}</div>
          </div>
          <div>
            <div className="text-[10px] text-zinc-500 uppercase tracking-widest">Streak</div>
            <div className="text-lg font-black text-[#00FFcc] font-mono">{streak}</div>
          </div>
          <div>
            <div className="text-[10px] text-zinc-500 uppercase tracking-widest">All-Time Best</div>
            <div className="text-lg font-black text-[#FF003C] font-mono">{highScore.toString().padStart(6, '0')}</div>
          </div>
        </div>

        {/* Controls Hint Matrix */}
        <div className="border border-zinc-900 bg-black/60 p-3 flex items-center justify-between text-[10px] text-zinc-400">
          <div className="flex items-center gap-1.5">
            <Monitor className="w-3.5 h-3.5 text-[#00FFcc]" />
            <span>PC: [ESC] Pause/Resume, [SPACE] Tap Strike</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 text-[#FF003C]" />
            <span>Mobile: On-screen buttons & screen touch</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            id="pause-resume-button"
            onClick={handleResume}
            className="w-full py-3.5 bg-[#FF003C] hover:bg-[#FF003C]/90 text-black font-black tracking-[0.25em] text-sm uppercase transition-all duration-150 shadow-[0_0_20px_rgba(255,0,60,0.6)] cursor-pointer flex items-center justify-center gap-2 border border-[#E056FD]"
          >
            <Play className="w-4 h-4 fill-black" />
            <span>[ RESUME_SYNC ]</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              id="pause-restart-button"
              onClick={handleRestart}
              className="py-2.5 bg-black hover:bg-zinc-950 text-[#E056FD] border border-[#E056FD]/60 hover:border-[#E056FD] font-bold tracking-wider text-xs uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>RESTART</span>
            </button>

            <button
              type="button"
              id="pause-abort-button"
              onClick={handleAbort}
              className="py-2.5 bg-black hover:bg-zinc-950 text-zinc-400 hover:text-[#FF003C] border border-zinc-800 hover:border-[#FF003C]/60 font-bold tracking-wider text-xs uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Home className="w-3.5 h-3.5" />
              <span>MAIN MENU</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
// [CODE ADDITION END: Cyberpunk Pause Overlay Component]
