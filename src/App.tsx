// [CODE ADDITION START: ESC Key Pause Functionality and Overlay]
import { useEffect, useCallback, useState } from 'react';
import { PhaserContainer } from './components/game/PhaserContainer';
import { HUD } from './components/game/HUD';
import { TopBar } from './components/layout/TopBar';
import { ScanlineOverlay } from './components/layout/ScanlineOverlay';
import { Watermark } from './components/layout/Watermark';
import { ControlSettings } from './components/UI/ControlSettings';
import { PauseOverlay } from './components/UI/PauseOverlay';
import { useGameStore } from './store/useGameStore';
import { synthInstance } from './audio/AudioSynthesizer';
import { Trophy, Flame, Play, Settings, Smartphone, Monitor } from 'lucide-react';

function App() {
  const { gameStarted, isPaused, startGame, pauseGame, resumeGame, bpm, highScore } = useGameStore();
  const [showControlSettings, setShowControlSettings] = useState(false);

  const handleStart = useCallback(() => {
    synthInstance.start(bpm);
    startGame();
  }, [bpm, startGame]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!gameStarted && e.code === 'Space') {
        handleStart();
      } else if (gameStarted && (e.key === 'Escape' || e.code === 'Escape')) {
        e.preventDefault();
        if (isPaused) {
          synthInstance.resume();
          resumeGame();
        } else {
          synthInstance.pause();
          pauseGame();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [gameStarted, isPaused, handleStart, pauseGame, resumeGame]);

  return (
    <div className="relative w-screen h-screen bg-black overflow-hidden font-mono text-white select-none">
      <ScanlineOverlay />
      <TopBar />
      <Watermark />
      
      {/* Phaser Canvas */}
      <PhaserContainer />

      {/* In-Game Pause Screen Overlay */}
      {gameStarted && <PauseOverlay />}
      
      {/* Dynamic UI Wrapper */}
      <div className="absolute inset-x-0 inset-y-12">
        {gameStarted ? (
          <HUD />
        ) : (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/85 backdrop-blur-md pointer-events-auto px-4">
            {/* Title & Cyber Header */}
            <div className="text-center mb-6">
              <div className="text-[10px] uppercase tracking-[0.4em] text-[#FF003C] font-bold mb-1">
                SYSTEM // TELLURIC_SYNAPSE_LINK
              </div>
              <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-[0.2em] text-[#E056FD] drop-shadow-[0_0_25px_rgba(224,86,253,0.8)] uppercase italic">
                Telluric_Sync
              </h1>
            </div>

            {/* Persistent All-Time Best Record Display */}
            <div className="mb-8 w-full max-w-md bg-black/90 border-2 border-[#E056FD]/60 p-4 shadow-[0_0_25px_rgba(224,86,253,0.25)] relative group">
              <div className="absolute -top-3 left-4 bg-black px-2 text-[10px] text-[#E056FD] font-bold tracking-widest border border-[#E056FD]/40 uppercase flex items-center gap-1">
                <Trophy className="w-3 h-3 text-[#FF003C]" />
                PERSISTENT ARCHIVE // LOCAL_STORAGE
              </div>

              <div className="flex items-center justify-between mt-1">
                <div className="flex flex-col">
                  <span className="text-[11px] tracking-widest uppercase text-zinc-400 font-bold">
                    ALL-TIME BEST RECORD
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl sm:text-4xl font-black text-[#FF003C] tracking-wider drop-shadow-[0_0_12px_rgba(255,0,60,0.6)]">
                      {highScore.toString().padStart(6, '0')}
                    </span>
                    <span className="text-xs text-zinc-500 font-bold">PTS</span>
                  </div>
                </div>

                <div className="flex flex-col items-end border-l border-zinc-800 pl-4">
                  <div className="flex items-center gap-1 text-[10px] text-[#00FFcc]">
                    <Flame className="w-3.5 h-3.5 animate-pulse text-[#FF003C]" />
                    <span>STATUS: ACTIVE</span>
                  </div>
                  <span className="text-[9px] text-zinc-500 mt-1">
                    {highScore > 0 ? 'SYNAPSE RANK: VANGUARD' : 'NO RECORD LOGGED'}
                  </span>
                </div>
              </div>
            </div>

            {/* Start Button & Controls */}
            <div className="flex flex-col items-center gap-4 w-full max-w-md">
              <button
                type="button"
                id="initiate-sync-button"
                onClick={handleStart}
                className="w-full py-4 bg-[#FF003C] hover:bg-[#FF003C]/90 text-black font-black tracking-[0.25em] text-base uppercase transition-all duration-150 shadow-[0_0_20px_rgba(255,0,60,0.6)] hover:shadow-[0_0_35px_rgba(255,0,60,0.9)] cursor-pointer flex items-center justify-center gap-3 border border-[#E056FD]"
              >
                <Play className="w-5 h-5 fill-black" />
                <span>[ INITIATE TELLURIC_SYNC ]</span>
              </button>

              <div className="flex items-center justify-between w-full text-xs text-zinc-400 px-1">
                <span className="text-[#FF003C] animate-pulse font-bold tracking-wider">
                  &gt; [SPACEBAR / TAP TO START]
                </span>

                <button
                  type="button"
                  id="toggle-control-settings-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowControlSettings((prev) => !prev);
                  }}
                  className="flex items-center gap-1.5 text-zinc-300 hover:text-[#E056FD] border border-zinc-800 hover:border-[#E056FD] px-2.5 py-1 bg-black/60 transition-colors cursor-pointer text-[11px]"
                >
                  <Settings className="w-3.5 h-3.5 text-[#E056FD]" />
                  <span>{showControlSettings ? 'HIDE CONTROLS' : 'CONTROLS (PC/MOBILE)'}</span>
                </button>
              </div>
            </div>

            {/* PC & Mobile Control Settings Modal/Dropdown */}
            {showControlSettings && (
              <div className="mt-4 w-full max-w-md bg-black/95 border-2 border-[#E056FD] p-4 shadow-[0_0_30px_rgba(224,86,253,0.3)]">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-3">
                  <div className="flex items-center gap-2 text-[#E056FD] text-xs font-bold uppercase tracking-wider">
                    <Monitor className="w-4 h-4" />
                    <Smartphone className="w-4 h-4 text-[#FF003C]" />
                    <span>Control Matrix Configuration</span>
                  </div>
                  <span className="text-[9px] text-zinc-500 font-mono">LATENCY &lt; 1MS</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                  <div className="border border-zinc-800 p-2.5 bg-zinc-950">
                    <div className="text-[#00FFcc] font-bold uppercase mb-1">PC / KEYBOARD</div>
                    <div className="text-zinc-300 space-y-1">
                      <div>• Strike: <span className="text-white font-bold">[SPACE]</span> or <span className="text-white font-bold">[Z]</span></div>
                      <div>• Pause/Resume: <span className="text-[#FF003C] font-bold">[ESC]</span></div>
                      <div>• Alternative: Click / Tap anywhere on the playfield</div>
                    </div>
                  </div>

                  <div className="border border-zinc-800 p-2.5 bg-zinc-950">
                    <div className="text-[#FF003C] font-bold uppercase mb-1">MOBILE / TOUCH</div>
                    <div className="text-zinc-300 space-y-1">
                      <div>• Tap anywhere to trigger calibration strike</div>
                      <div>• Tap top right <span className="text-[#FF003C] font-bold">[PAUSE]</span> button</div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-zinc-800 flex justify-center">
                  <ControlSettings />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
// [CODE ADDITION END: ESC Key Pause Functionality and Overlay]