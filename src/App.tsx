// [CODE ADDITION START: App Component with Zen Mode, Recent Runs, Song Selection, and CRT Distortion]
import { useEffect, useCallback, useState } from 'react';
import { PhaserContainer } from './components/game/PhaserContainer';
import { TouchRippleOverlay } from './components/game/TouchRippleOverlay';
import { HUD } from './components/game/HUD';
import { TopBar } from './components/layout/TopBar';
import { ScanlineOverlay } from './components/layout/ScanlineOverlay';
import { CRTEffectOverlay } from './components/layout/CRTEffectOverlay';
import { Watermark } from './components/layout/Watermark';
import { ControlSettings } from './components/UI/ControlSettings';
import { PauseOverlay } from './components/UI/PauseOverlay';
import { SongSelector } from './components/UI/SongSelector';
import { RecentRunsList } from './components/UI/RecentRunsList';
import { useGameStore } from './store/useGameStore';
import { synthInstance } from './audio/AudioSynthesizer';
import { Trophy, Flame, Play, Settings, Smartphone, Monitor, Tv, Sparkles } from 'lucide-react';

function App() {
  const { 
    gameStarted, 
    isPaused, 
    startGame, 
    pauseGame, 
    resumeGame, 
    bpm, 
    highScore, 
    isCrtEnabled, 
    toggleCrt,
    selectedTrackId,
    tracks,
    isZenMode,
    toggleZenMode
  } = useGameStore();

  const [showControlSettings, setShowControlSettings] = useState(false);

  const currentTrack = tracks.find((t) => t.id === selectedTrackId) || tracks[0];

  const handleStart = useCallback(() => {
    synthInstance.setTrack(currentTrack);
    synthInstance.start(bpm);
    startGame();
  }, [bpm, currentTrack, startGame]);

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
    <div className={`relative w-screen h-screen bg-black overflow-hidden font-mono text-white select-none ${isCrtEnabled ? 'crt-distortion-active' : ''}`}>
      {/* Retro CRT Distortion & Color Aberration Screen Overlay */}
      <CRTEffectOverlay />
      
      {/* Scanline CRT Texture */}
      <ScanlineOverlay />
      
      {/* Top Bar Header */}
      <TopBar />
      
      {/* Watermark: ARCHITECT // VOID_WEAVER */}
      <Watermark />
      
      {/* Full-Screen Multi-Touch Visual Ripple Rings Canvas */}
      <TouchRippleOverlay />

      {/* Phaser Canvas */}
      <PhaserContainer />

      {/* In-Game Pause Screen Overlay */}
      {gameStarted && <PauseOverlay />}
      
      {/* Dynamic UI Wrapper */}
      <div className="absolute inset-x-0 inset-y-12">
        {gameStarted ? (
          <HUD />
        ) : (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/85 backdrop-blur-md pointer-events-auto px-4 py-4 overflow-y-auto">
            <div className="w-full max-w-xl flex flex-col items-center gap-4 my-auto">
              {/* Title & Cyber Header */}
              <div className="text-center">
                <div className="text-[10px] uppercase tracking-[0.4em] text-[#FF003C] font-bold mb-1">
                  SYSTEM // TELLURIC_SYNAPSE_LINK
                </div>
                <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-[0.2em] text-[#E056FD] drop-shadow-[0_0_25px_rgba(224,86,253,0.8)] uppercase italic">
                  Telluric_Sync
                </h1>
              </div>

              {/* Song Selection Menu */}
              <SongSelector />

              {/* [CODE ADDITION START: Zen Mode Toggle Control Box] */}
              <div 
                id="prestart-zen-mode-card"
                className={`w-full border-2 p-3.5 transition-all duration-200 relative ${
                  isZenMode 
                    ? 'border-[#00FFcc] bg-[#00FFcc]/10 shadow-[0_0_25px_rgba(0,255,204,0.3)]' 
                    : 'border-zinc-800 bg-black/80 hover:border-zinc-700'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start sm:items-center gap-3">
                    <div className={`w-9 h-9 flex items-center justify-center border shrink-0 transition-colors ${
                      isZenMode ? 'border-[#00FFcc] bg-black text-[#00FFcc] shadow-[0_0_12px_#00FFcc]' : 'border-zinc-800 bg-zinc-950 text-zinc-600'
                    }`}>
                      <Sparkles className={`w-4 h-4 ${isZenMode ? 'animate-pulse' : ''}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-black tracking-wider uppercase ${isZenMode ? 'text-[#00FFcc]' : 'text-zinc-300'}`}>
                          ZEN MODE // FREE FLOW
                        </span>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 border uppercase ${
                          isZenMode ? 'border-[#00FFcc] text-[#00FFcc] bg-black' : 'border-zinc-800 text-zinc-500'
                        }`}>
                          {isZenMode ? 'ACTIVE' : 'MUTED'}
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-400 mt-0.5 leading-snug">
                        {isZenMode 
                          ? 'Combo counter and high score tracking are disabled. Pure rhythm flow with zero scoring pressure.' 
                          : 'Disable combo counter and high score tracking to play tracks freely without pressure.'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    id="prestart-zen-mode-toggle-btn"
                    onClick={toggleZenMode}
                    className={`px-3.5 py-2 text-xs font-black font-mono border transition-all cursor-pointer whitespace-nowrap self-end sm:self-center flex items-center gap-1.5 ${
                      isZenMode
                        ? 'bg-[#00FFcc] text-black border-[#00FFcc] shadow-[0_0_15px_rgba(0,255,204,0.6)] hover:bg-[#00FFcc]/90'
                        : 'bg-black text-zinc-300 border-zinc-700 hover:text-white hover:border-[#00FFcc]'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isZenMode ? 'ZEN ACTIVE [DISENGAGE]' : 'ENABLE ZEN MODE'}</span>
                  </button>
                </div>
              </div>
              {/* [CODE ADDITION END: Zen Mode Toggle Control Box] */}

              {/* Persistent All-Time Best Record Display */}
              <div className="w-full bg-black/90 border-2 border-[#E056FD]/60 p-3.5 shadow-[0_0_25px_rgba(224,86,253,0.2)] relative group">
                <div className="absolute -top-3 left-4 bg-black px-2 text-[9px] text-[#E056FD] font-bold tracking-widest border border-[#E056FD]/40 uppercase flex items-center gap-1">
                  <Trophy className="w-3 h-3 text-[#FF003C]" />
                  PERSISTENT ARCHIVE // LOCAL_STORAGE
                </div>

                <div className="flex items-center justify-between mt-0.5">
                  <div className="flex flex-col">
                    <span className="text-[10px] tracking-widest uppercase text-zinc-400 font-bold">
                      ALL-TIME BEST RECORD
                    </span>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className={`text-2xl sm:text-3xl font-black tracking-wider ${
                        isZenMode ? 'text-zinc-600' : 'text-[#FF003C] drop-shadow-[0_0_12px_rgba(255,0,60,0.6)]'
                      }`}>
                        {highScore.toString().padStart(6, '0')}
                      </span>
                      <span className="text-xs text-zinc-500 font-bold">PTS</span>
                      {isZenMode && (
                        <span className="text-[9px] text-[#00FFcc] font-bold border border-[#00FFcc]/40 bg-[#00FFcc]/10 px-1.5 py-0.5">
                          [INACTIVE IN ZEN]
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end border-l border-zinc-800 pl-4">
                    <div className="flex items-center gap-1 text-[10px] text-[#00FFcc]">
                      <Flame className="w-3.5 h-3.5 animate-pulse text-[#FF003C]" />
                      <span>STATUS: {isZenMode ? 'ZEN FLOW' : 'ACTIVE'}</span>
                    </div>
                    <span className="text-[9px] text-zinc-500 mt-0.5">
                      {isZenMode ? 'SCORING MUTED' : (highScore > 0 ? 'SYNAPSE RANK: VANGUARD' : 'NO RECORD LOGGED')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Scrollable Recent Runs Telemetry Archive (Last 5 Sessions) */}
              <RecentRunsList />

              {/* Start Button & Controls */}
              <div className="flex flex-col items-center gap-3 w-full">
                <button
                  type="button"
                  id="initiate-sync-button"
                  onClick={handleStart}
                  className={`w-full py-3.5 sm:py-4 font-black tracking-[0.25em] text-sm sm:text-base uppercase transition-all duration-150 cursor-pointer flex items-center justify-center gap-2.5 border ${
                    isZenMode
                      ? 'bg-[#00FFcc] hover:bg-[#00FFcc]/90 text-black border-[#00FFcc] shadow-[0_0_25px_rgba(0,255,204,0.6)] hover:shadow-[0_0_35px_rgba(0,255,204,0.9)]'
                      : 'bg-[#FF003C] hover:bg-[#FF003C]/90 text-black border-[#E056FD] shadow-[0_0_20px_rgba(255,0,60,0.6)] hover:shadow-[0_0_35px_rgba(255,0,60,0.9)]'
                  }`}
                >
                  <Play className="w-5 h-5 fill-black" />
                  <span>
                    {isZenMode
                      ? `[ INITIATE ZEN FLOW: ${currentTrack.title} (${bpm} BPM) ]`
                      : `[ INITIATE ${currentTrack.title} (${bpm} BPM) ]`}
                  </span>
                </button>

                <div className="flex flex-wrap items-center justify-between w-full text-xs text-zinc-400 px-1 gap-2">
                  <span className={`${isZenMode ? 'text-[#00FFcc]' : 'text-[#FF003C]'} animate-pulse font-bold tracking-wider text-[11px]`}>
                    &gt; [SPACEBAR / TAP TO ENGAGE]
                  </span>

                  <div className="flex items-center gap-2">
                    {/* Retro CRT Toggle Switch in Pre-Start Screen */}
                    <button
                      type="button"
                      id="prestart-crt-toggle-btn"
                      onClick={toggleCrt}
                      className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono border transition-all cursor-pointer ${
                        isCrtEnabled
                          ? 'border-[#FF003C] text-[#FF003C] bg-[#FF003C]/10 shadow-[0_0_10px_rgba(255,0,60,0.4)]'
                          : 'border-zinc-800 text-zinc-500 bg-black/60'
                      }`}
                    >
                      <Tv className="w-3.5 h-3.5" />
                      <span>CRT FX: {isCrtEnabled ? 'ON' : 'OFF'}</span>
                    </button>

                    {/* Quick Zen Mode Toggle Button in Pre-Start Screen */}
                    <button
                      type="button"
                      id="prestart-quick-zen-toggle-btn"
                      onClick={toggleZenMode}
                      className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono border transition-all cursor-pointer ${
                        isZenMode
                          ? 'border-[#00FFcc] text-[#00FFcc] bg-[#00FFcc]/10 shadow-[0_0_10px_rgba(0,255,204,0.4)]'
                          : 'border-zinc-800 text-zinc-500 bg-black/60'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>ZEN: {isZenMode ? 'ON' : 'OFF'}</span>
                    </button>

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
              </div>

              {/* PC & Mobile Control Settings Modal */}
              {showControlSettings && (
                <div className="w-full bg-black/95 border-2 border-[#E056FD] p-4 shadow-[0_0_30px_rgba(224,86,253,0.3)]">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-3">
                    <div className="flex items-center gap-2 text-[#E056FD] text-xs font-bold uppercase tracking-wider">
                      <Monitor className="w-4 h-4" />
                      <Smartphone className="w-4 h-4 text-[#FF003C]" />
                      <span>Control Matrix, Touch Calibration &amp; Volume</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[9px] text-zinc-500 font-mono hidden sm:inline">LATENCY &lt; 1MS</span>
                      <button
                        type="button"
                        id="close-control-settings-modal-btn"
                        onClick={() => setShowControlSettings(false)}
                        className="text-zinc-400 hover:text-[#FF003C] text-[10px] font-bold px-2 py-0.5 border border-zinc-800 hover:border-[#FF003C] bg-black transition-colors cursor-pointer"
                      >
                        [CLOSE]
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] mb-3">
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
                        <div>• Tap anywhere on screen to trigger calibration strike</div>
                        <div>• Hit-Box Threshold: Calibrate sensitivity slider below</div>
                        <div>• Tap top bar <span className="text-[#FF003C] font-bold">[PAUSE]</span> button</div>
                      </div>
                    </div>
                  </div>

                  <ControlSettings />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
// [CODE ADDITION END: App Component with Song Selection and CRT Distortion]
