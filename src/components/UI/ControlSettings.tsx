// [CODE ADDITION START: Touch Sensitivity Slider, 8-Beat Calibration, and Tactile Haptics in Control Settings]
import React, { useState } from 'react';
import { 
  useInputStore, 
  MIN_TOUCH_SENSITIVITY, 
  MAX_TOUCH_SENSITIVITY,
  MIN_AUDIO_LATENCY_OFFSET,
  MAX_AUDIO_LATENCY_OFFSET
} from '../../store/useInputStore';
import { useGameStore } from '../../store/useGameStore';
import { synthInstance } from '../../audio/AudioSynthesizer';
import { LatencyCalibrationWizard } from './LatencyCalibrationWizard';
import { 
  Smartphone, 
  Monitor, 
  Gamepad2, 
  Volume2, 
  Volume1, 
  VolumeX, 
  Radio, 
  Sparkles, 
  Sliders, 
  Crosshair, 
  Gauge,
  Vibrate,
  Activity,
  Layers,
  Wand2
} from 'lucide-react';

export const ControlSettings: React.FC = () => {
  const { 
    deviceType, 
    setDevice, 
    commands, 
    touchSensitivity, 
    setTouchSensitivity,
    setCommand,
    audioLatencyOffsetMs,
    setAudioLatencyOffset,
    hapticsEnabled,
    setHapticsEnabled,
    triggerHaptic,
    isHapticsSupported,
    touchVisualsEnabled,
    setTouchVisualsEnabled
  } = useInputStore();
  const { volume, setVolume, isAutoDifficultyEnabled, toggleAutoDifficulty } = useGameStore();
  const [previousVolume, setPreviousVolume] = useState<number>(volume > 0 ? volume : 0.8);
  const [showCalibrationWizard, setShowCalibrationWizard] = useState<boolean>(false);

  const volumePercent = Math.round(volume * 100);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value) / 100;
    setVolume(val);
    if (val > 0) {
      setPreviousVolume(val);
    }
  };

  const handleSliderRelease = () => {
    synthInstance.playTestTone();
  };

  const handleToggleMute = () => {
    if (volume > 0) {
      setPreviousVolume(volume);
      setVolume(0);
    } else {
      const restored = previousVolume > 0 ? previousVolume : 0.8;
      setVolume(restored);
      synthInstance.playTestTone();
    }
  };

  const handlePresetSelect = (presetPercent: number) => {
    const newVol = presetPercent / 100;
    setVolume(newVol);
    if (newVol > 0) {
      setPreviousVolume(newVol);
    }
    synthInstance.playTestTone();
  };

  const handleSensitivityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    setTouchSensitivity(val);
  };

  const handleSensitivityPreset = (preset: number) => {
    setTouchSensitivity(preset);
    synthInstance.playTestTone();
  };

  const handleTestTap = () => {
    setCommand('ACTION', true);
    synthInstance.playTestTone();
    setTimeout(() => {
      setCommand('ACTION', false);
    }, 120);
  };

  const getVolumeIcon = () => {
    if (volume === 0) return <VolumeX className="w-4 h-4 text-[#FF003C]" />;
    if (volume < 0.5) return <Volume1 className="w-4 h-4 text-[#E056FD]" />;
    return <Volume2 className="w-4 h-4 text-[#00FFcc]" />;
  };

  // 10-bar LED VU meter calculation
  const activeBars = Math.round(volume * 10);

  // Hit-box window calculations based on touch sensitivity
  const sensitivityMultiplier = touchSensitivity / 100;
  const perfectWindowMs = Math.round(50 * sensitivityMultiplier);
  const goodWindowMs = Math.round(120 * sensitivityMultiplier);
  const missEarlyMs = Math.round(200 * sensitivityMultiplier);

  const getSensitivityTag = () => {
    if (touchSensitivity < 80) return { label: 'STRICT // PRO', color: 'text-[#FF003C] border-[#FF003C]/40 bg-[#FF003C]/10' };
    if (touchSensitivity <= 120) return { label: 'BALANCED // STD', color: 'text-[#00FFcc] border-[#00FFcc]/40 bg-[#00FFcc]/10' };
    if (touchSensitivity <= 160) return { label: 'LENIENT // MOBILE', color: 'text-[#E056FD] border-[#E056FD]/40 bg-[#E056FD]/10' };
    return { label: 'MAX // HIGH LATENCY', color: 'text-[#00FFcc] border-[#00FFcc]/40 bg-[#00FFcc]/10' };
  };

  const sensitivityTag = getSensitivityTag();

  return (
    <div className="w-full bg-black border-2 border-[#E056FD] font-mono text-[10px] p-4 shadow-[0_0_25px_rgba(224,86,253,0.25)] relative select-none">
      {/* Tech Corner Accents */}
      <div className="absolute -top-1 -left-1 w-2 h-2 bg-[#FF003C]" />
      <div className="absolute -top-1 -right-1 w-2 h-2 bg-[#E056FD]" />
      <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-[#E056FD]" />
      <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-[#FF003C]" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between border-b border-[#E056FD]/30 pb-2.5 mb-3.5 gap-2">
        <div className="flex items-center gap-2 text-[#E056FD]">
          {deviceType === 'MOBILE' && <Smartphone size={15} className="text-[#FF003C]" />}
          {deviceType === 'PC' && <Monitor size={15} className="text-[#00FFcc]" />}
          {deviceType === 'CONSOLE' && <Gamepad2 size={15} className="text-[#E056FD]" />}
          <span className="font-black tracking-widest uppercase text-xs">
            CONTROL_MATRIX // CALIBRATION &amp; SENSITIVITY
          </span>
        </div>

        {/* Device Switcher for Testing / Preference */}
        <div className="flex items-center gap-1">
          <span className="text-[9px] text-zinc-500 uppercase mr-1">HARDWARE:</span>
          <button
            type="button"
            id="device-mode-pc-btn"
            onClick={() => setDevice('PC')}
            className={`px-2 py-0.5 border text-[9px] transition-all cursor-pointer flex items-center gap-1 ${
              deviceType === 'PC'
                ? 'border-[#00FFcc] bg-[#00FFcc]/20 text-[#00FFcc] font-bold shadow-[0_0_8px_rgba(0,255,204,0.3)]'
                : 'border-zinc-800 bg-zinc-950 text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Monitor className="w-3 h-3" />
            <span>PC</span>
          </button>
          <button
            type="button"
            id="device-mode-mobile-btn"
            onClick={() => setDevice('MOBILE')}
            className={`px-2 py-0.5 border text-[9px] transition-all cursor-pointer flex items-center gap-1 ${
              deviceType === 'MOBILE'
                ? 'border-[#FF003C] bg-[#FF003C]/20 text-[#FF003C] font-bold shadow-[0_0_8px_rgba(255,0,60,0.3)]'
                : 'border-zinc-800 bg-zinc-950 text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Smartphone className="w-3 h-3" />
            <span>MOBILE</span>
          </button>
        </div>
      </div>

      {/* --- TOUCH SENSITIVITY & HIT-BOX THRESHOLD SECTION --- */}
      <div className="border border-zinc-800 bg-zinc-950/80 p-3 mb-3.5 relative">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="p-1 border border-zinc-800 bg-black text-[#FF003C]">
              <Crosshair className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-zinc-200 font-bold uppercase tracking-wider text-[10px]">
                  TOUCH_SENSITIVITY // HIT-BOX THRESHOLD
                </span>
                <span className={`text-[8px] px-1 py-0.2 border uppercase font-bold ${sensitivityTag.color}`}>
                  {sensitivityTag.label}
                </span>
              </div>
              <span className="text-[8px] text-zinc-500">
                CAPACITIVE DIGITIZER TIMING &amp; HIT-BOX TOLERANCE
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-black tracking-wider text-[#00FFcc] drop-shadow-[0_0_10px_rgba(0,255,204,0.4)]">
              {touchSensitivity}%
            </span>
            <button
              type="button"
              id="test-touch-tap-btn"
              onClick={handleTestTap}
              className="flex items-center gap-1 text-[9px] border border-zinc-800 hover:border-[#FF003C] text-zinc-400 hover:text-[#FF003C] px-2 py-0.5 bg-black transition-colors cursor-pointer"
              title="Test Mobile Tap Detection"
            >
              <Smartphone className="w-3 h-3 text-[#FF003C]" />
              <span>TEST TAP</span>
            </button>
          </div>
        </div>

        {/* Range Slider for Touch Sensitivity */}
        <div className="flex flex-col gap-1.5 my-2">
          <div className="flex items-center justify-between text-[8px] text-zinc-500">
            <span>{MIN_TOUCH_SENSITIVITY}% (STRICT / NARROW HIT-BOX)</span>
            <span>INDEX: {sensitivityMultiplier.toFixed(2)}x</span>
            <span>{MAX_TOUCH_SENSITIVITY}% (LENIENT / EXPANDED HIT-BOX)</span>
          </div>

          <input
            type="range"
            id="touch-sensitivity-range-slider"
            min={MIN_TOUCH_SENSITIVITY}
            max={MAX_TOUCH_SENSITIVITY}
            step="5"
            value={touchSensitivity}
            onChange={handleSensitivityChange}
            onMouseUp={handleSliderRelease}
            onTouchEnd={handleSliderRelease}
            className="w-full h-2.5 bg-zinc-900 border border-zinc-700 cursor-pointer accent-[#FF003C]"
            aria-label="Touch Sensitivity Hit-box Detection Threshold"
          />

          {/* Realtime Hit-Box Detection Window Visualizer Gauge */}
          <div className="bg-black border border-zinc-900 p-2 mt-1">
            <div className="flex items-center justify-between text-[8px] text-zinc-400 mb-1">
              <span className="flex items-center gap-1 text-zinc-500">
                <Gauge className="w-2.5 h-2.5 text-[#E056FD]" />
                HIT-BOX TOLERANCE GAUGE:
              </span>
              <span className="text-[#00FFcc] font-mono font-bold">
                PERFECT: ±{perfectWindowMs}MS // GOOD: ±{goodWindowMs}MS
              </span>
            </div>

            {/* Visual Dynamic Hit-box Bracket */}
            <div className="relative h-6 bg-zinc-950 border border-zinc-800 flex items-center justify-center overflow-hidden">
              {/* Early spam warning border */}
              <div 
                className="absolute h-full bg-[#FF003C]/10 border-x border-[#FF003C]/40 transition-all duration-100"
                style={{ width: `${Math.min(100, Math.round((missEarlyMs / 300) * 100))}%` }}
                title="Early tap window"
              />

              {/* Good Window Band */}
              <div 
                className="absolute h-full bg-[#E056FD]/20 border-x border-[#E056FD]/70 transition-all duration-100"
                style={{ width: `${Math.min(90, Math.round((goodWindowMs / 250) * 100))}%` }}
                title="Good hit threshold"
              />

              {/* Perfect Window Band */}
              <div 
                className="absolute h-full bg-[#00FFcc]/30 border-x border-[#00FFcc] transition-all duration-100 shadow-[0_0_12px_rgba(0,255,204,0.5)]"
                style={{ width: `${Math.min(60, Math.round((perfectWindowMs / 150) * 100))}%` }}
                title="Perfect hit threshold"
              />

              {/* Center Strike Line */}
              <div className="absolute h-full w-[2px] bg-white shadow-[0_0_8px_#ffffff] z-10" />

              <div className="absolute text-[8px] text-zinc-400 font-bold tracking-widest z-10 pointer-events-none drop-shadow-md">
                [ TARGET LINE ]
              </div>
            </div>
          </div>
        </div>

        {/* Calculated Hit-Box Specs Grid */}
        <div className="grid grid-cols-3 gap-2 my-2 text-center text-[9px]">
          <div className="border border-zinc-900 bg-black/70 p-1.5">
            <div className="text-[8px] text-zinc-500 uppercase">PERFECT WINDOW</div>
            <div className="text-[#00FFcc] font-black font-mono">±{perfectWindowMs} ms</div>
            <div className="text-[7px] text-zinc-600">Base: ±50ms</div>
          </div>
          <div className="border border-zinc-900 bg-black/70 p-1.5">
            <div className="text-[8px] text-zinc-500 uppercase">GOOD WINDOW</div>
            <div className="text-[#E056FD] font-black font-mono">±{goodWindowMs} ms</div>
            <div className="text-[7px] text-zinc-600">Base: ±120ms</div>
          </div>
          <div className="border border-zinc-900 bg-black/70 p-1.5">
            <div className="text-[8px] text-zinc-500 uppercase">DETECTION SCALE</div>
            <div className="text-[#FF003C] font-black font-mono">{sensitivityMultiplier.toFixed(2)}x</div>
            <div className="text-[7px] text-zinc-600">Hit-Box Factor</div>
          </div>
        </div>

        {/* Quick Sensitivity Presets */}
        <div className="flex flex-wrap items-center justify-between gap-1 mt-2.5 pt-2 border-t border-zinc-900 text-[9px]">
          <span className="text-zinc-500 uppercase tracking-widest">PRESETS:</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { val: 70, label: 'STRICT 70%' },
              { val: 100, label: 'BALANCED 100%' },
              { val: 140, label: 'LENIENT 140%' },
              { val: 180, label: 'MAX 180%' }
            ].map(({ val, label }) => {
              const isCurrent = touchSensitivity === val;
              return (
                <button
                  key={val}
                  type="button"
                  id={`sensitivity-preset-${val}-btn`}
                  onClick={() => handleSensitivityPreset(val)}
                  className={`px-2 py-0.5 border transition-all cursor-pointer ${
                    isCurrent
                      ? 'border-[#00FFcc] bg-[#00FFcc]/20 text-[#00FFcc] font-black shadow-[0_0_8px_rgba(0,255,204,0.3)]'
                      : 'border-zinc-800 bg-black text-zinc-400 hover:border-zinc-700 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* --- [CODE ADDITION START: MOBILE TOUCHSCREEN HARDWARE LATENCY & HAPTIC MATRIX] --- */}
      <div className="border-2 border-[#FF003C]/50 bg-black p-3.5 mb-3.5 relative shadow-[0_0_20px_rgba(255,0,60,0.15)]">
        <div className="flex flex-wrap items-center justify-between border-b border-[#FF003C]/30 pb-2 mb-3 gap-2">
          <div className="flex items-center gap-2">
            <div className="p-1 border border-[#FF003C] bg-black text-[#FF003C] shadow-[0_0_10px_rgba(255,0,60,0.4)]">
              <Activity className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <div className="text-zinc-200 font-bold uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                <span>MOBILE TOUCH ENHANCEMENTS // LATENCY &amp; HAPTICS</span>
                <span className="text-[8px] px-1.5 py-0.2 border border-[#FF003C] bg-[#FF003C]/20 text-[#FF003C] font-black uppercase">
                  VIBRATION_API
                </span>
              </div>
              <span className="text-[8px] text-zinc-500">
                TACTILE HARDWARE SYNC, CONCENTRIC RIPPLE RINGS &amp; AUDIO DELTA CALIBRATION
              </span>
            </div>
          </div>

          {/* Quick Trigger Button for 8-Beat Calibration */}
          <button
            type="button"
            id="open-8-beat-calibrator-btn"
            onClick={() => setShowCalibrationWizard(true)}
            className="px-3 py-1.5 bg-[#FF003C] hover:bg-[#FF003C]/90 text-black text-[10px] font-black tracking-wider uppercase border border-[#E056FD] shadow-[0_0_15px_rgba(255,0,60,0.6)] hover:shadow-[0_0_25px_rgba(255,0,60,0.9)] cursor-pointer flex items-center gap-1.5 transition-all"
          >
            <Wand2 className="w-3.5 h-3.5 fill-black" />
            <span>[ INITIATE 8-BEAT LATENCY CALIBRATION ]</span>
          </button>
        </div>

        {/* 1. Hardware Latency Offset Compensation Slider */}
        <div className="bg-zinc-950 border border-zinc-900 p-2.5 mb-2.5">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5 text-zinc-300">
              <Crosshair className="w-3.5 h-3.5 text-[#00FFcc]" />
              <span className="font-bold text-[9px] uppercase tracking-wider">
                AUDIO-TO-TOUCH LATENCY OFFSET FINE-TUNER:
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-black font-mono px-2 py-0.5 border ${
                audioLatencyOffsetMs === 0 
                  ? 'border-zinc-800 text-zinc-400 bg-black' 
                  : audioLatencyOffsetMs > 0 
                  ? 'border-[#00FFcc] text-[#00FFcc] bg-[#00FFcc]/10' 
                  : 'border-[#FF003C] text-[#FF003C] bg-[#FF003C]/10'
              }`}>
                {audioLatencyOffsetMs > 0 ? `+${audioLatencyOffsetMs}` : audioLatencyOffsetMs} MS
              </span>
              <button
                type="button"
                id="reset-latency-offset-btn"
                onClick={() => {
                  setAudioLatencyOffset(0);
                  triggerHaptic('TAP');
                }}
                className="text-[8px] px-1.5 py-0.5 border border-zinc-800 hover:border-zinc-600 bg-black text-zinc-500 hover:text-white transition-colors cursor-pointer uppercase"
                title="Reset Latency Offset to 0ms"
              >
                RESET 0MS
              </button>
            </div>
          </div>

          <input
            type="range"
            id="latency-offset-range-slider"
            min={MIN_AUDIO_LATENCY_OFFSET}
            max={MAX_AUDIO_LATENCY_OFFSET}
            step="1"
            value={audioLatencyOffsetMs}
            onChange={(e) => setAudioLatencyOffset(parseInt(e.target.value, 10))}
            className="w-full h-2 bg-zinc-900 border border-zinc-700 cursor-pointer accent-[#00FFcc]"
            aria-label="Audio Latency Offset in Milliseconds"
          />

          <div className="flex items-center justify-between text-[8px] text-zinc-500 mt-1">
            <span>{MIN_AUDIO_LATENCY_OFFSET}MS (ANTICIPATORY)</span>
            <span className="text-[#00FFcc]/80">
              {audioLatencyOffsetMs === 0 
                ? '0MS (UNCOMPENSATED NATIVE DAC)' 
                : audioLatencyOffsetMs > 0 
                ? `COMPENSATING ${audioLatencyOffsetMs}MS AUDIO HARDWARE LAG` 
                : `ADVANCING ${Math.abs(audioLatencyOffsetMs)}MS EARLY STRIKES`}
            </span>
            <span>+{MAX_AUDIO_LATENCY_OFFSET}MS (BLUETOOTH / DIGITIZER LAG)</span>
          </div>
        </div>

        {/* 2. Web Vibration API Tactile Haptics & Touch Visuals Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px]">
          {/* Haptics Module Card */}
          <div className="border border-zinc-900 bg-zinc-950 p-2.5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 text-zinc-300">
                <Vibrate className="w-3.5 h-3.5 text-[#E056FD]" />
                <span className="font-bold text-[9px] uppercase tracking-wider">
                  TACTILE HAPTICS
                </span>
              </div>
              <span className={`text-[8px] px-1 py-0.2 border uppercase font-bold ${
                isHapticsSupported 
                  ? 'border-[#00FFcc]/40 text-[#00FFcc] bg-[#00FFcc]/10' 
                  : 'border-zinc-800 text-zinc-600 bg-black'
              }`}>
                {isHapticsSupported ? 'WEB_VIBRATE_OK' : 'VISUAL_FALLBACK'}
              </span>
            </div>

            <p className="text-[8px] text-zinc-500 mb-2 leading-relaxed">
              Provides physical vibration impulses for PERFECT (12ms), GOOD (25ms), and MISS (40-30-40ms alert stutter).
            </p>

            <div className="flex items-center justify-between gap-1.5 mt-auto pt-1 border-t border-zinc-900">
              <button
                type="button"
                id="toggle-haptics-btn"
                onClick={() => {
                  setHapticsEnabled(!hapticsEnabled);
                  if (!hapticsEnabled) triggerHaptic('PERFECT');
                }}
                className={`flex-1 py-1 px-2 border text-[9px] font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  hapticsEnabled
                    ? 'border-[#E056FD] bg-[#E056FD]/20 text-[#E056FD] shadow-[0_0_8px_rgba(224,86,253,0.3)]'
                    : 'border-zinc-800 bg-black text-zinc-500'
                }`}
              >
                <Vibrate className="w-3 h-3" />
                <span>HAPTICS: {hapticsEnabled ? 'ACTIVE' : 'MUTED'}</span>
              </button>

              <button
                type="button"
                id="test-haptic-pulse-btn"
                onClick={() => triggerHaptic('PERFECT')}
                className="py-1 px-2 border border-zinc-800 hover:border-[#E056FD] bg-black text-zinc-400 hover:text-white text-[9px] uppercase transition-colors cursor-pointer"
                title="Test 12ms tactile vibration pulse"
              >
                TEST PULSE
              </button>
            </div>
          </div>

          {/* Touch Ripple Visuals Card */}
          <div className="border border-zinc-900 bg-zinc-950 p-2.5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 text-zinc-300">
                <Layers className="w-3.5 h-3.5 text-[#00FFcc]" />
                <span className="font-bold text-[9px] uppercase tracking-wider">
                  TOUCH RIPPLE VISUALS
                </span>
              </div>
              <span className="text-[8px] px-1 py-0.2 border border-[#00FFcc]/40 text-[#00FFcc] bg-[#00FFcc]/10 font-bold uppercase">
                FULL_SCREEN_CANVAS
              </span>
            </div>

            <p className="text-[8px] text-zinc-500 mb-2 leading-relaxed">
              Expands concentric Cyber-Red and Red-Violet shockwave rings instantaneously beneath every touch contact.
            </p>

            <div className="flex items-center justify-between gap-1.5 mt-auto pt-1 border-t border-zinc-900">
              <button
                type="button"
                id="toggle-touch-visuals-btn"
                onClick={() => setTouchVisualsEnabled(!touchVisualsEnabled)}
                className={`w-full py-1 px-2 border text-[9px] font-bold uppercase transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  touchVisualsEnabled
                    ? 'border-[#00FFcc] bg-[#00FFcc]/20 text-[#00FFcc] shadow-[0_0_8px_rgba(0,255,204,0.3)]'
                    : 'border-zinc-800 bg-black text-zinc-500'
                }`}
              >
                <Layers className="w-3 h-3" />
                <span>RIPPLE RINGS: {touchVisualsEnabled ? 'ENABLED' : 'DISABLED'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* --- [CODE ADDITION END: MOBILE TOUCHSCREEN HARDWARE LATENCY & HAPTIC MATRIX] --- */}

      {/* --- AUTO-DIFFICULTY TOGGLE SECTION --- */}
      <div className="border-2 border-[#E056FD]/50 bg-black p-3.5 mb-3.5 relative shadow-[0_0_20px_rgba(224,86,253,0.15)]">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="p-1 border border-[#E056FD] bg-black text-[#E056FD] shadow-[0_0_10px_rgba(224,86,253,0.4)]">
              <Sparkles className="w-4 h-4 animate-spin" />
            </div>
            <div>
              <div className="text-zinc-200 font-bold uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                <span>AUTO-DIFFICULTY // DYNAMIC BPM ADAPTATION</span>
                <span className="text-[8px] px-1.5 py-0.2 border border-[#E056FD] bg-[#E056FD]/20 text-[#E056FD] font-black uppercase">
                  +/- 10% BPM SHIFT
                </span>
              </div>
              <span className="text-[8px] text-zinc-500">
                ADAPTS SONG BPM &amp; NOTE SPAWN RATE BASED ON RECENT HIT ACCURACY
              </span>
            </div>
          </div>

          <button
            type="button"
            id="auto-difficulty-toggle-btn"
            onClick={() => {
              toggleAutoDifficulty();
              triggerHaptic('TAP');
            }}
            className={`px-3 py-1.5 border text-[10px] font-black tracking-wider uppercase transition-all cursor-pointer flex items-center gap-1.5 ${
              isAutoDifficultyEnabled
                ? 'border-[#00FFcc] bg-[#00FFcc]/20 text-[#00FFcc] shadow-[0_0_15px_rgba(0,255,204,0.4)]'
                : 'border-zinc-800 bg-zinc-950 text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>[ AUTO-DIFFICULTY: {isAutoDifficultyEnabled ? 'ACTIVE' : 'OFF'} ]</span>
          </button>
        </div>
      </div>

      {/* --- GLOBAL VOLUME SLIDER SECTION --- */}
      <div className="border border-zinc-800 bg-zinc-950/80 p-3 mb-3.5 relative">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              id="volume-mute-toggle-btn"
              onClick={handleToggleMute}
              className="p-1 border border-zinc-800 hover:border-[#FF003C] bg-black transition-colors cursor-pointer"
              title={volume === 0 ? 'Unmute Audio' : 'Mute Audio'}
            >
              {getVolumeIcon()}
            </button>
            <div className="flex flex-col">
              <span className="text-zinc-400 font-bold uppercase tracking-wider text-[10px]">
                MASTER_SYNTH_VOLUME
              </span>
              <span className="text-[8px] text-zinc-600">
                WEB AUDIO API // GAIN STAGE
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-sm font-black tracking-wider ${
              volume === 0 ? 'text-[#FF003C]' : volume > 0.7 ? 'text-[#00FFcc]' : 'text-[#E056FD]'
            }`}>
              {volume === 0 ? '[MUTED]' : `${volumePercent}%`}
            </span>
            <button
              type="button"
              id="test-audio-pulse-btn"
              onClick={() => synthInstance.playTestTone()}
              className="flex items-center gap-1 text-[9px] border border-zinc-800 hover:border-[#00FFcc] text-zinc-400 hover:text-[#00FFcc] px-2 py-0.5 bg-black transition-colors cursor-pointer"
              title="Play Synth Test Pulse"
            >
              <Radio className="w-3 h-3 text-[#FF003C]" />
              <span>TEST</span>
            </button>
          </div>
        </div>

        {/* Range Slider for Volume */}
        <div className="flex flex-col gap-1.5 my-2">
          <input
            type="range"
            id="global-volume-range-slider"
            min="0"
            max="100"
            step="1"
            value={volumePercent}
            onChange={handleVolumeChange}
            onMouseUp={handleSliderRelease}
            onTouchEnd={handleSliderRelease}
            className="w-full h-2 bg-zinc-900 border border-zinc-700 cursor-pointer accent-[#E056FD]"
            aria-label="Global Synthesizer Volume"
          />

          {/* 10-Segment VU Meter */}
          <div className="flex items-center justify-between gap-1 pt-1">
            {Array.from({ length: 10 }).map((_, idx) => {
              const isActive = idx < activeBars;
              const isHigh = idx >= 8;
              const isMid = idx >= 5 && idx < 8;
              const activeColor = isHigh 
                ? 'bg-[#FF003C] border-[#FF003C] shadow-[0_0_6px_#FF003C]' 
                : isMid 
                ? 'bg-[#E056FD] border-[#E056FD] shadow-[0_0_4px_#E056FD]' 
                : 'bg-[#00FFcc] border-[#00FFcc] shadow-[0_0_4px_#00FFcc]';

              return (
                <div
                  key={idx}
                  className={`flex-1 h-2 border transition-all duration-75 ${
                    isActive ? activeColor : 'bg-black border-zinc-900'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Quick Volume Presets */}
        <div className="flex items-center justify-between gap-1 mt-2.5 pt-2 border-t border-zinc-900 text-[9px]">
          <span className="text-zinc-500 uppercase tracking-widest">PRESETS:</span>
          <div className="flex items-center gap-1.5">
            {[0, 25, 50, 75, 100].map((preset) => {
              const isCurrent = volumePercent === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  id={`volume-preset-${preset}-btn`}
                  onClick={() => handlePresetSelect(preset)}
                  className={`px-2 py-0.5 border transition-all cursor-pointer ${
                    isCurrent
                      ? 'border-[#FF003C] bg-[#FF003C]/20 text-[#FF003C] font-black'
                      : 'border-zinc-800 bg-black text-zinc-400 hover:border-zinc-700 hover:text-white'
                  }`}
                >
                  {preset === 0 ? 'MUTE' : `${preset}%`}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* --- INPUT STATE MATRIX SECTION --- */}
      <div className="border border-zinc-900 bg-zinc-950/40 p-2.5">
        <div className="text-zinc-500 uppercase tracking-widest text-[9px] mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sliders className="w-3 h-3 text-[#E056FD]" />
            <span>REALTIME_INPUT_PINS</span>
          </div>
          <span className="text-[#00FFcc] flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5" />
            POLL: 120HZ
          </span>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {Object.entries(commands).slice(0, 4).map(([key, active]) => (
            <div key={key} className="flex items-center justify-between bg-black border border-zinc-800 px-2 py-1">
              <span className="text-zinc-500 uppercase text-[9px]">{key}</span>
              <div className={`h-2 w-5 border ${
                active 
                  ? 'bg-[#FF003C] border-[#FF003C] shadow-[0_0_8px_#FF003C]' 
                  : 'border-zinc-800 bg-zinc-900'
              }`} />
            </div>
          ))}
        </div>
      </div>

      {/* Footer Metrics */}
      <div className="mt-3 pt-2 border-t border-[#333] text-[8px] text-zinc-500 flex flex-wrap items-center justify-between gap-1">
        <span>AUDIO_OUTPUT: PROCEDURAL_WEB_AUDIO</span>
        <span>OFFSET: {audioLatencyOffsetMs > 0 ? `+${audioLatencyOffsetMs}` : audioLatencyOffsetMs}MS // HAPTICS: {hapticsEnabled ? 'ON' : 'OFF'} // HIT-BOX: {sensitivityMultiplier.toFixed(2)}x</span>
      </div>

      {/* Watermark: ARCHITECT // VOID_WEAVER */}
      <div className="mt-2 text-right opacity-30 text-[7px] text-[#E056FD] tracking-widest">
        ARCHITECT // VOID_WEAVER
      </div>

      {/* Latency Calibration Wizard Modal */}
      {showCalibrationWizard && (
        <LatencyCalibrationWizard onClose={() => setShowCalibrationWizard(false)} />
      )}
    </div>
  );
};
// [CODE ADDITION END: Touch Sensitivity Slider, 8-Beat Calibration, and Tactile Haptics in Control Settings]

