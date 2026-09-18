// [CODE ADDITION START: TopBar with Pause Trigger]
import React from 'react';
import { Activity, Pause, Play } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { synthInstance } from '../../audio/AudioSynthesizer';

export const TopBar: React.FC = () => {
  const { gameStarted, isPaused, pauseGame, resumeGame } = useGameStore();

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
    <div className="fixed top-0 left-0 w-full h-12 bg-black/80 backdrop-blur-md border-b-2 border-[#E056FD]/30 z-40 flex items-center justify-between px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <Activity className="text-[#FF003C] w-5 h-5 animate-pulse" />
        <span className="font-mono font-bold text-[#E056FD] tracking-widest text-sm">TELLURIC_SYNC</span>
      </div>
      <div className="flex items-center gap-4">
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
        <div className="text-[10px] text-zinc-500 font-mono tracking-widest hidden sm:block">
          SYS.OS.APPLE_SILICON_READY
        </div>
      </div>
    </div>
  );
};
// [CODE ADDITION END: TopBar with Pause Trigger]
