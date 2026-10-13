// [CODE ADDITION START: Cyberpunk Pause Overlay Component with Touch Sensitivity, Latency Offset, and Haptics]
import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { 
  useInputStore, 
  MIN_TOUCH_SENSITIVITY, 
  MAX_TOUCH_SENSITIVITY,
  MIN_AUDIO_LATENCY_OFFSET,
  MAX_AUDIO_LATENCY_OFFSET
} from '../../store/useInputStore';
import { synthInstance } from '../../audio/AudioSynthesizer';
import { 
  Pause, 
  Play, 
  RotateCcw, 
  Home, 
  ShieldAlert, 
  Monitor, 
  Smartphone, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Crosshair,
  Vibrate,
  Activity
} from 'lucide-react';

export const PauseOverlay: React.FC = () => {
  const { 
    isPaused, 
    resumeGame, 
    resetGame, 
    startGame, 
    recordCurrentSession,
    bpm, 
    score, 
    streak, 
    highScore, 
    volume, 
    setVolume,
    isZenMode
  } = useGameStore();

  const { 
    touchSensitivity, 
    setTouchSensitivity,
    audioLatencyOffsetMs,
    setAudioLatencyOffset,
    hapticsEnabled,
    setHapticsEnabled,
    triggerHaptic
  } = useInputStore();

  if (!isPaused) return null;

  const handleResume = () => {
    synthInstance.resume();
    resumeGame();
  };

  const handleRestart = () => {
    if (score > 0 && !isZenMode) {
      recordCurrentSession();
    }
    synthInstance.stop();
    synthInstance.start(bpm);
    startGame();
  };

  const handleAbort = () => {
    synthInstance.stop();
    resetGame();
  };

  const volumePercent = Math.round(volume * 100);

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

        {/* Live Telemetry Card (Zero score pressure in Zen Mode) */}
        {isZenMode ? (
          <div className="bg-zinc-950 border border-[#00FFcc]/50 p-3 flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-[#00FFcc] animate-pulse" />
              <div>
                <div className="text-[10px] text-[#00FFcc] font-bold uppercase tracking-widest">Active Mode</div>
                <div className="text-sm font-black text-white">ZEN FLOW // FREE RUN</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[9px] text-zinc-500 uppercase tracking-widest">Scoring &amp; Combos</div>
              <div className="text-[11px] font-bold text-[#00FFcc]">[DISABLED]</div>
            </div>
          </div>
        ) : (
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
        )}

        {/* Controls Hint Matrix */}
        <div className="border border-zinc-900 bg-black/60 p-3 flex items-center justify-between text-[10px] text-zinc-400">
          <div className="flex items-center gap-1.5">
            <Monitor className="w-3.5 h-3.5 text-[#00FFcc]" />
            <span>PC: [ESC] Pause/Resume, [SPACE] Strike</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 text-[#FF003C]" />
            <span>Mobile: Touch & UI buttons</span>
          </div>
        </div>

        {/* Touch Sensitivity Hit-Box Calibration Slider in Pause Overlay */}
        <div className="border border-zinc-800 bg-zinc-950 p-3 flex flex-col gap-2 font-mono">
          <div className="flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-2">
              <Crosshair className="w-3.5 h-3.5 text-[#FF003C]" />
              <span className="text-zinc-300 font-bold uppercase text-[10px] tracking-wider">
                TOUCH_SENSITIVITY:
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-[#00FFcc]">
                {touchSensitivity}%
              </span>
              <span className="text-[8px] text-zinc-500">
                (±{Math.round(50 * (touchSensitivity / 100))}ms / ±{Math.round(120 * (touchSensitivity / 100))}ms)
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <input
              type="range"
              id="pause-touch-sensitivity-slider"
              min={MIN_TOUCH_SENSITIVITY}
              max={MAX_TOUCH_SENSITIVITY}
              step={5}
              value={touchSensitivity}
              onChange={(e) => setTouchSensitivity(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-zinc-900 border border-zinc-700 cursor-pointer accent-[#FF003C]"
              aria-label="Pause Touch Sensitivity Slider"
            />
            <div className="flex items-center justify-between text-[8px] text-zinc-500">
              <span>{MIN_TOUCH_SENSITIVITY}% (STRICT)</span>
              <span>100% (STANDARD)</span>
              <span>{MAX_TOUCH_SENSITIVITY}% (LENIENT)</span>
            </div>
          </div>
        </div>

        {/* Audio Latency Offset & Tactile Haptic Quick Tuning in Pause Overlay */}
        <div className="border border-zinc-800 bg-zinc-950 p-3 flex flex-col gap-2 font-mono">
          <div className="flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-[#00FFcc]" />
              <span className="text-zinc-300 font-bold uppercase text-[10px] tracking-wider">
                AUDIO_LATENCY_OFFSET:
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`font-black font-mono text-[11px] ${
                audioLatencyOffsetMs === 0 ? 'text-zinc-400' : audioLatencyOffsetMs > 0 ? 'text-[#00FFcc]' : 'text-[#FF003C]'
              }`}>
                {audioLatencyOffsetMs > 0 ? `+${audioLatencyOffsetMs}` : audioLatencyOffsetMs} MS
              </span>
              <button
                type="button"
                id="pause-reset-latency-btn"
                onClick={() => {
                  setAudioLatencyOffset(0);
                  triggerHaptic('TAP');
                }}
                className="text-[8px] px-1.5 py-0.2 border border-zinc-800 hover:border-zinc-600 bg-black text-zinc-500 hover:text-white transition-colors cursor-pointer"
              >
                RESET 0MS
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <input
              type="range"
              id="pause-latency-offset-slider"
              min={MIN_AUDIO_LATENCY_OFFSET}
              max={MAX_AUDIO_LATENCY_OFFSET}
              step={1}
              value={audioLatencyOffsetMs}
              onChange={(e) => setAudioLatencyOffset(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-zinc-900 border border-zinc-700 cursor-pointer accent-[#00FFcc]"
              aria-label="Pause Audio Latency Offset Slider"
            />
            <div className="flex items-center justify-between text-[8px] text-zinc-500">
              <span>{MIN_AUDIO_LATENCY_OFFSET}MS (EARLY)</span>
              <span>0MS (DEFAULT)</span>
              <span>+{MAX_AUDIO_LATENCY_OFFSET}MS (LAG COMP)</span>
            </div>
          </div>

          {/* Quick Haptic Toggle in Pause Overlay */}
          <div className="flex items-center justify-between pt-1 border-t border-zinc-900 text-[9px]">
            <span className="text-zinc-500 uppercase">TACTILE FEEDBACK:</span>
            <button
              type="button"
              id="pause-toggle-haptics-btn"
              onClick={() => {
                setHapticsEnabled(!hapticsEnabled);
                if (!hapticsEnabled) triggerHaptic('PERFECT');
              }}
              className={`px-2 py-0.5 border transition-all cursor-pointer flex items-center gap-1 ${
                hapticsEnabled
                  ? 'border-[#E056FD] bg-[#E056FD]/20 text-[#E056FD] font-bold shadow-[0_0_8px_rgba(224,86,253,0.3)]'
                  : 'border-zinc-800 bg-black text-zinc-500'
              }`}
            >
              <Vibrate className="w-3 h-3" />
              <span>HAPTICS: {hapticsEnabled ? 'ON' : 'MUTED'}</span>
            </button>
          </div>
        </div>

        {/* Global Volume Calibration Slider in Pause Overlay */}
        <div className="border border-zinc-800 bg-zinc-950 p-3 flex flex-col gap-2 font-mono">
          <div className="flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                id="pause-volume-mute-btn"
                onClick={() => setVolume(volume > 0 ? 0 : 0.8)}
                className="p-1 border border-zinc-800 hover:border-[#FF003C] bg-black text-zinc-300 transition-colors cursor-pointer"
              >
                {volume === 0 ? <VolumeX className="w-3.5 h-3.5 text-[#FF003C]" /> : <Volume2 className="w-3.5 h-3.5 text-[#00FFcc]" />}
              </button>
              <span className="text-zinc-400 font-bold uppercase text-[10px] tracking-wider">
                SYNTH_AUDIO_OUTPUT:
              </span>
            </div>
            <span className={`font-black ${volume === 0 ? 'text-[#FF003C]' : 'text-[#00FFcc]'}`}>
              {volume === 0 ? '[MUTED]' : `${volumePercent}%`}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="range"
              id="pause-volume-slider"
              min="0"
              max="100"
              step="1"
              value={volumePercent}
              onChange={(e) => setVolume(parseFloat(e.target.value) / 100)}
              onMouseUp={() => synthInstance.playTestTone()}
              onTouchEnd={() => synthInstance.playTestTone()}
              className="w-full h-2 bg-zinc-900 border border-zinc-700 cursor-pointer"
              aria-label="Pause Volume Slider"
            />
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

          <div className="flex items-center justify-between text-[8px] text-zinc-500 font-mono pt-1">
            <span>RUNS WITH SCORE &gt; 0 ARCHIVED TO TELEMETRY</span>
            <span className="text-[#E056FD] opacity-40 tracking-widest">ARCHITECT // VOID_WEAVER</span>
          </div>
        </div>
      </div>
    </div>
  );
};
// [CODE ADDITION END: Cyberpunk Pause Overlay Component with Volume Adjustment and Telemetry Archiving]
