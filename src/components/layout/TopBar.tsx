// [CODE ADDITION START: TopBar with CRT FX Toggle and Pause Trigger]
import React from 'react';
import { Activity, Pause, Play, Tv } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { synthInstance } from '../../audio/AudioSynthesizer';

export const TopBar: React.FC = () => {
  const { gameStarted, isPaused, pauseGame, resumeGame, isCrtEnabled, toggleCrt, bpm } = useGameStore();

  const handleTogglePause = () => {
    if (isPaused) {
      synthInstance.resume();
      resumeGame();
    } else {
      synthInstance.pause();
      pauseGame();
    }
  };

  return (
    <div className="fixed top-0 left-0 w-full h-12 bg-black/85 backdrop-blur-md border-b-2 border-[#E056FD]/30 z-40 flex items-center justify-between px-3 sm:px-6 select-none">
      <div className="flex items-center gap-2 sm:gap-3">
        <Activity className="text-[#FF003C] w-5 h-5 animate-pulse" />
        <span className="font-mono font-bold text-[#E056FD] tracking-widest text-xs sm:text-sm">
          TELLURIC_SYNC
        </span>
        <span className="hidden md:inline-block text-[10px] text-zinc-500 font-mono border-l border-zinc-800 pl-2">
          {bpm} BPM
        </span>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* CRT Distortion & Color Aberration UI Toggle Switch */}
        <button
          type="button"
          id="crt-toggle-btn"
          onClick={toggleCrt}
          title="Toggle CRT Distortion & Chromatic Aberration"
          className={`flex items-center gap-1.5 text-[10px] sm:text-xs font-mono px-2 sm:px-2.5 py-1 border transition-all cursor-pointer ${
            isCrtEnabled
              ? 'bg-[#FF003C]/15 border-[#FF003C] text-[#FF003C] shadow-[0_0_12px_rgba(255,0,60,0.5)]'
              : 'bg-black/80 border-zinc-800 text-zinc-500 hover:border-zinc-700'
          }`}
        >
          <Tv className={`w-3.5 h-3.5 ${isCrtEnabled ? 'text-[#FF003C]' : 'text-zinc-500'}`} />
          <span>CRT: {isCrtEnabled ? '[ON]' : '[OFF]'}</span>
        </button>

        {gameStarted && (
          <button
            type="button"
            id="topbar-pause-btn"
            onClick={handleTogglePause}
            className="flex items-center gap-1.5 text-xs font-mono border border-[#FF003C] text-[#FF003C] hover:bg-[#FF003C]/10 px-2.5 py-1 bg-black/80 transition-colors cursor-pointer"
          >
            {isPaused ? <Play className="w-3.5 h-3.5 fill-[#FF003C]" /> : <Pause className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isPaused ? 'RESUME' : 'PAUSE [ESC]'}</span>
            <span className="sm:hidden">{isPaused ? 'PLAY' : 'PAUSE'}</span>
          </button>
        )}

        <div className="text-[10px] text-zinc-500 font-mono tracking-widest hidden lg:block">
          SYS.OS.APPLE_SILICON_READY
        </div>
      </div>
    </div>
  );
};
// [CODE ADDITION END: TopBar with CRT FX Toggle and Pause Trigger]
