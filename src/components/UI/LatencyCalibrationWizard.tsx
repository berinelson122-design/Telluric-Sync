// [CODE ADDITION START: Automated 8-Beat Audio-to-Touch Latency Calibration Wizard]
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useInputStore } from '../../store/useInputStore';
import { synthInstance } from '../../audio/AudioSynthesizer';
import { 
  Crosshair, 
  Activity, 
  Volume2, 
  Smartphone, 
  RotateCcw, 
  Check, 
  X, 
  Vibrate, 
  SlidersHorizontal,
  Sparkles
} from 'lucide-react';

/**
 * ARCHITECT // VOID_WEAVER
 * PROTOCOL: 8_BEAT_TAP_SYNC_CALIBRATION_ENGINE
 * HARDWARE: CAPACITIVE_DIGITIZER_TO_DAC_LATENCY_CALCULATOR
 */

export interface BeatRecord {
  beatNumber: number; // 1 to 8
  targetTimeMs: number;
  tapTimeMs: number | null;
  deltaMs: number | null;
  isOutlier?: boolean;
}

interface LatencyCalibrationWizardProps {
  onClose: () => void;
}

type CalibrationPhase = 'IDLE' | 'PREROLL' | 'ACTIVE' | 'COMPLETED';

export const LatencyCalibrationWizard: React.FC<LatencyCalibrationWizardProps> = ({ onClose }) => {
  const { 
    audioLatencyOffsetMs, 
    setAudioLatencyOffset, 
    triggerHaptic, 
    hapticsEnabled,
    isHapticsSupported 
  } = useInputStore();

  const [phase, setPhase] = useState<CalibrationPhase>('IDLE');
  const [prerollCount, setPrerollCount] = useState<number>(4);
  const [activeBeatIndex, setActiveBeatIndex] = useState<number>(0); // 0 to 7
  const [records, setRecords] = useState<BeatRecord[]>([]);
  const [calculatedOffset, setCalculatedOffset] = useState<number | null>(null);
  const [jitterStdDev, setJitterStdDev] = useState<number | null>(null);
  const [tapFlash, setTapFlash] = useState<boolean>(false);
  const [lastTapDelta, setLastTapDelta] = useState<number | null>(null);

  const calibrationStartTimeRef = useRef<number>(0);
  const scheduledBeatsRef = useRef<{ beatNumber: number; timeMs: number }[]>([]);
  const tapTimesRef = useRef<{ beatIndex: number; deltaMs: number }[]>([]);
  const timerIdsRef = useRef<number[]>([]);
  const isTappedForCurrentBeatRef = useRef<boolean>(false);

  const CALIBRATION_BPM = 120;
  const BEAT_INTERVAL_MS = (60 / CALIBRATION_BPM) * 1000; // 500ms per beat
  const TOTAL_ACTIVE_BEATS = 8;
  const TOTAL_PREROLL_BEATS = 4;

  const clearAllTimers = useCallback(() => {
    timerIdsRef.current.forEach((id) => window.clearTimeout(id));
    timerIdsRef.current = [];
  }, []);

  const computeCalibrationResults = useCallback(() => {
    setPhase('COMPLETED');
    const recorded = [...tapTimesRef.current];

    if (recorded.length === 0) {
      setCalculatedOffset(0);
      setJitterStdDev(0);
      return;
    }

    const deltas = recorded.map((r) => r.deltaMs);

    // Outlier rejection if we have at least 4 recorded beats:
    // Drop single min and single max
    let cleanDeltas = [...deltas];
    let minIdx = -1;
    let maxIdx = -1;

    if (cleanDeltas.length >= 4) {
      let minVal = Infinity;
      let maxVal = -Infinity;

      cleanDeltas.forEach((v, idx) => {
        if (v < minVal) {
          minVal = v;
          minIdx = idx;
        }
        if (v > maxVal) {
          maxVal = v;
          maxIdx = idx;
        }
      });

      cleanDeltas = cleanDeltas.filter((_, idx) => idx !== minIdx && idx !== maxIdx);
    }

    const mean = Math.round(cleanDeltas.reduce((a, b) => a + b, 0) / (cleanDeltas.length || 1));
    const variance = cleanDeltas.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / (cleanDeltas.length || 1);
    const stdDev = Math.round(Math.sqrt(variance) * 10) / 10;

    // Mark outliers in records state
    setRecords((prev) =>
      prev.map((rec, idx) => {
        const isMin = idx === minIdx;
        const isMax = idx === maxIdx && minIdx !== maxIdx;
        return {
          ...rec,
          isOutlier: (isMin || isMax) && deltas.length >= 4
        };
      })
    );

    setCalculatedOffset(mean);
    setJitterStdDev(stdDev);
    triggerHaptic('PERFECT');
  }, [triggerHaptic]);

  const startCalibrationSequence = useCallback(() => {
    clearAllTimers();
    tapTimesRef.current = [];
    isTappedForCurrentBeatRef.current = false;
    setLastTapDelta(null);
    setCalculatedOffset(null);
    setJitterStdDev(null);

    // Initialise audio synthesizer
    synthInstance.init(CALIBRATION_BPM);

    const initialRecords: BeatRecord[] = Array.from({ length: TOTAL_ACTIVE_BEATS }).map((_, i) => ({
      beatNumber: i + 1,
      targetTimeMs: 0,
      tapTimeMs: null,
      deltaMs: null
    }));
    setRecords(initialRecords);

    setPhase('PREROLL');
    setPrerollCount(TOTAL_PREROLL_BEATS);

    const now = performance.now();
    const prerollStartOffset = 300; // 300ms prep lead-in

    // 1. Schedule Pre-roll 4 Beats
    for (let i = 0; i < TOTAL_PREROLL_BEATS; i++) {
      const beatDelay = prerollStartOffset + i * BEAT_INTERVAL_MS;
      const tId = window.setTimeout(() => {
        setPrerollCount(TOTAL_PREROLL_BEATS - i);
        // Accent pitch on first and last preroll
        synthInstance.playCalibrationClick(i === 0 || i === TOTAL_PREROLL_BEATS - 1);
        triggerHaptic('TAP');
      }, beatDelay);
      timerIdsRef.current.push(tId);
    }

    // 2. Schedule Active 8 Beats
    const activeStartDelay = prerollStartOffset + TOTAL_PREROLL_BEATS * BEAT_INTERVAL_MS;
    const activeTargetTimes: { beatNumber: number; timeMs: number }[] = [];

    for (let i = 0; i < TOTAL_ACTIVE_BEATS; i++) {
      const beatDelay = activeStartDelay + i * BEAT_INTERVAL_MS;
      const targetTimestamp = now + beatDelay;
      activeTargetTimes.push({ beatNumber: i + 1, timeMs: targetTimestamp });

      const tId = window.setTimeout(() => {
        if (i === 0) {
          setPhase('ACTIVE');
        }
        setActiveBeatIndex(i);
        isTappedForCurrentBeatRef.current = false;
        synthInstance.playCalibrationClick(i === 0 || i === TOTAL_ACTIVE_BEATS - 1);
      }, beatDelay);
      timerIdsRef.current.push(tId);
    }

    scheduledBeatsRef.current = activeTargetTimes;
    calibrationStartTimeRef.current = now;

    // 3. Schedule Completion & Computation
    const completionDelay = activeStartDelay + TOTAL_ACTIVE_BEATS * BEAT_INTERVAL_MS + 350;
    const endId = window.setTimeout(() => {
      computeCalibrationResults();
    }, completionDelay);
    timerIdsRef.current.push(endId);
  }, [clearAllTimers, computeCalibrationResults, triggerHaptic, BEAT_INTERVAL_MS]);

  const handleTap = useCallback(() => {
    if (phase !== 'ACTIVE') {
      if (phase === 'IDLE' || phase === 'COMPLETED') {
        startCalibrationSequence();
      }
      return;
    }

    const tapNow = performance.now();
    setTapFlash(true);
    setTimeout(() => setTapFlash(false), 90);
    triggerHaptic('TAP');

    // Find closest target beat among scheduled
    const beats = scheduledBeatsRef.current;
    if (!beats || beats.length === 0) return;

    let closestBeatIdx = 0;
    let minAbsDiff = Infinity;

    for (let i = 0; i < beats.length; i++) {
      const diff = Math.abs(tapNow - beats[i].timeMs);
      if (diff < minAbsDiff) {
        minAbsDiff = diff;
        closestBeatIdx = i;
      }
    }

    // Exact delta in milliseconds: tapNow - targetTime
    // Positive delta = tapped after the audio beat (audio lag / delay compensation needed)
    // Negative delta = tapped before the audio beat
    const rawDelta = Math.round(tapNow - beats[closestBeatIdx].timeMs);
    const clampedDelta = Math.max(-250, Math.min(250, rawDelta));

    setLastTapDelta(clampedDelta);
    tapTimesRef.current.push({ beatIndex: closestBeatIdx, deltaMs: clampedDelta });

    setRecords((prev) => {
      const next = [...prev];
      if (next[closestBeatIdx]) {
        next[closestBeatIdx] = {
          ...next[closestBeatIdx],
          targetTimeMs: beats[closestBeatIdx].timeMs,
          tapTimeMs: tapNow,
          deltaMs: clampedDelta
        };
      }
      return next;
    });
  }, [phase, startCalibrationSequence, triggerHaptic]);

  const handleApplyOffset = () => {
    if (calculatedOffset !== null) {
      setAudioLatencyOffset(calculatedOffset);
      triggerHaptic('PERFECT');
    }
    onClose();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleTap();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        clearAllTimers();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearAllTimers();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleTap, clearAllTimers, onClose]);

  const getJitterRating = (sd: number) => {
    if (sd <= 12) return { text: 'EXCELLENT // SUB-FRAME PRECISION', color: 'text-[#00FFcc] border-[#00FFcc]' };
    if (sd <= 25) return { text: 'NOMINAL // STANDARD MOBILE DIGITIZER', color: 'text-[#E056FD] border-[#E056FD]' };
    return { text: 'HIGH JITTER // TAP CONSISTENCY LOW', color: 'text-[#FF003C] border-[#FF003C]' };
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-3 sm:p-4 font-mono select-none overflow-y-auto">
      <div className="w-full max-w-xl bg-black border-2 border-[#E056FD] p-5 shadow-[0_0_40px_rgba(224,86,253,0.35)] relative flex flex-col gap-4 my-auto">
        {/* Tech Corner Accents */}
        <div className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-[#FF003C]" />
        <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-[#E056FD]" />
        <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-[#E056FD]" />
        <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-[#FF003C]" />

        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-[#E056FD]/40 pb-3">
          <div className="flex items-center gap-2">
            <Crosshair className="w-5 h-5 text-[#FF003C] animate-pulse" />
            <div>
              <div className="text-[10px] text-[#FF003C] font-bold tracking-[0.3em] uppercase">
                HARDWARE_CALIBRATION // 8_BEAT_TAP_SYNC
              </div>
              <h2 className="text-sm sm:text-base font-black text-white tracking-wider uppercase">
                AUDIO-TO-TOUCH LATENCY CALIBRATOR
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              clearAllTimers();
              onClose();
            }}
            className="p-1 border border-zinc-800 hover:border-[#FF003C] bg-black text-zinc-400 hover:text-white transition-colors cursor-pointer"
            aria-label="Close Calibration Wizard"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Calibration Telemetry Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[10px]">
          <div className="bg-zinc-950 border border-zinc-800 p-2.5">
            <div className="text-zinc-500 uppercase tracking-widest text-[9px]">STORED OFFSET</div>
            <div className="text-sm font-black text-[#00FFcc] mt-0.5">
              {audioLatencyOffsetMs > 0 ? `+${audioLatencyOffsetMs}` : audioLatencyOffsetMs} MS
            </div>
          </div>

          <div className="bg-zinc-950 border border-zinc-800 p-2.5">
            <div className="text-zinc-500 uppercase tracking-widest text-[9px]">HAPTIC STATUS</div>
            <div className="text-sm font-black text-[#E056FD] mt-0.5 flex items-center gap-1">
              <Vibrate className="w-3.5 h-3.5 text-[#E056FD]" />
              <span>{hapticsEnabled ? (isHapticsSupported ? 'ACTIVE' : 'VISUAL_ONLY') : 'OFF'}</span>
            </div>
          </div>

          <div className="bg-zinc-950 border border-zinc-800 p-2.5 col-span-2 sm:col-span-1">
            <div className="text-zinc-500 uppercase tracking-widest text-[9px]">METRONOME BPM</div>
            <div className="text-sm font-black text-white mt-0.5 flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5 text-[#FF003C]" />
              <span>{CALIBRATION_BPM} BPM (500MS)</span>
            </div>
          </div>
        </div>

        {/* Interactive Calibration Hit-Pad & Radar Arena */}
        <div 
          onClick={handleTap}
          onTouchStart={(e) => {
            e.preventDefault();
            handleTap();
          }}
          className={`w-full min-h-[160px] sm:min-h-[190px] border-2 flex flex-col items-center justify-center p-4 transition-all duration-100 cursor-pointer relative overflow-hidden ${
            tapFlash 
              ? 'bg-[#FF003C]/20 border-[#FF003C] shadow-[0_0_35px_rgba(255,0,60,0.6)]' 
              : phase === 'ACTIVE' 
              ? 'bg-zinc-950/80 border-[#00FFcc] shadow-[0_0_25px_rgba(0,255,204,0.25)]' 
              : phase === 'PREROLL'
              ? 'bg-zinc-950/80 border-[#E056FD] shadow-[0_0_20px_rgba(224,86,253,0.2)]'
              : 'bg-black border-zinc-800 hover:border-zinc-600'
          }`}
        >
          {/* Background Concentric Radar Rings */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
            <div className="w-32 h-32 rounded-full border border-dashed border-[#E056FD]" />
            <div className="absolute w-48 h-48 rounded-full border border-[#00FFcc]" />
            <div className="absolute w-64 h-64 rounded-full border border-[#FF003C]" />
          </div>

          {phase === 'IDLE' && (
            <div className="text-center z-10 flex flex-col items-center gap-2">
              <Smartphone className="w-8 h-8 text-[#00FFcc] animate-bounce" />
              <div className="text-sm font-black tracking-widest text-white uppercase">
                [ TAP HERE OR PRESS SPACE TO INITIATE ]
              </div>
              <p className="text-[10px] text-zinc-400 max-w-sm leading-relaxed">
                4 preparatory metronome beats will sound. Tap in steady synchronization with the 8 target pulses.
              </p>
            </div>
          )}

          {phase === 'PREROLL' && (
            <div className="text-center z-10 flex flex-col items-center gap-1.5 animate-pulse">
              <div className="text-[10px] text-[#E056FD] font-bold tracking-[0.4em] uppercase">
                SYNCHRONIZING TEMPO // PRE-ROLL
              </div>
              <div className="text-5xl sm:text-6xl font-black text-[#E056FD] tracking-widest drop-shadow-[0_0_20px_#E056FD]">
                {prerollCount}
              </div>
              <div className="text-[9px] text-zinc-400 uppercase">
                LISTEN TO METRONOME CLICK // PREPARE TO TAP
              </div>
            </div>
          )}

          {phase === 'ACTIVE' && (
            <div className="text-center z-10 flex flex-col items-center gap-1.5">
              <div className="text-[10px] text-[#00FFcc] font-bold tracking-[0.3em] uppercase">
                ACTIVE TARGET BEAT {activeBeatIndex + 1} OF {TOTAL_ACTIVE_BEATS}
              </div>
              <div className="text-4xl sm:text-5xl font-black text-white tracking-widest uppercase drop-shadow-[0_0_25px_#00FFcc]">
                TAP NOW!
              </div>
              {lastTapDelta !== null ? (
                <div className={`text-xs font-bold px-2 py-0.5 border ${
                  Math.abs(lastTapDelta) <= 25 
                    ? 'border-[#00FFcc] text-[#00FFcc] bg-[#00FFcc]/10' 
                    : 'border-[#FF003C] text-[#FF003C] bg-[#FF003C]/10'
                }`}>
                  {lastTapDelta > 0 ? `+${lastTapDelta}` : lastTapDelta} MS
                </div>
              ) : (
                <div className="text-[9px] text-zinc-400 uppercase tracking-widest">
                  TAP IN TIME WITH CLICK
                </div>
              )}
            </div>
          )}

          {phase === 'COMPLETED' && (
            <div className="text-center z-10 flex flex-col items-center gap-2">
              <Sparkles className="w-8 h-8 text-[#00FFcc] animate-pulse" />
              <div className="text-xs text-zinc-400 uppercase tracking-widest">
                CALIBRATION DATA CAPTURED
              </div>
              <div className="text-3xl sm:text-4xl font-black text-[#00FFcc] tracking-widest">
                {calculatedOffset !== null && calculatedOffset > 0 ? `+${calculatedOffset}` : calculatedOffset} MS
              </div>
              {jitterStdDev !== null && (
                <div className={`text-[9px] font-bold px-2 py-0.5 border uppercase ${getJitterRating(jitterStdDev).color}`}>
                  {getJitterRating(jitterStdDev).text} (σ = ±{jitterStdDev}ms)
                </div>
              )}
            </div>
          )}
        </div>

        {/* 8-Beat Oscilloscope / Scatter Timeline Readout */}
        <div className="border border-zinc-900 bg-zinc-950 p-3">
          <div className="text-[9px] text-zinc-500 uppercase tracking-widest mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Activity className="w-3 h-3 text-[#E056FD]" />
              8_BEAT_JITTER_SCATTER_MATRIX
            </span>
            <span className="text-zinc-600">OUTLIER REJECTION: MIN/MAX PRUNED</span>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
            {records.map((rec) => {
              const isRecorded = rec.deltaMs !== null;
              const isOutlier = rec.isOutlier;
              const delta = rec.deltaMs ?? 0;
              const isAccurate = Math.abs(delta) <= 25;

              return (
                <div
                  key={rec.beatNumber}
                  className={`border p-1.5 text-center flex flex-col items-center justify-between min-h-[54px] transition-all ${
                    isOutlier
                      ? 'border-zinc-800 bg-zinc-900/50 opacity-40 line-through'
                      : isRecorded
                      ? isAccurate
                        ? 'border-[#00FFcc] bg-[#00FFcc]/10 shadow-[0_0_8px_rgba(0,255,204,0.2)]'
                        : 'border-[#FF003C] bg-[#FF003C]/10 shadow-[0_0_8px_rgba(255,0,60,0.2)]'
                      : 'border-zinc-900 bg-black text-zinc-600'
                  }`}
                >
                  <span className="text-[8px] text-zinc-500 font-bold">B{rec.beatNumber}</span>
                  <span className={`text-[10px] font-black ${
                    isOutlier 
                      ? 'text-zinc-500' 
                      : isRecorded 
                      ? isAccurate 
                        ? 'text-[#00FFcc]' 
                        : 'text-[#FF003C]' 
                      : 'text-zinc-700'
                  }`}>
                    {isRecorded ? (delta > 0 ? `+${delta}` : `${delta}`) : '--'}
                  </span>
                  <span className="text-[7px] text-zinc-500">
                    {isOutlier ? 'PRUNED' : isRecorded ? 'MS' : 'WAIT'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Diagnostic Explanation Card */}
        <div className="border border-zinc-900 bg-black/70 p-2.5 text-[9px] text-zinc-400 space-y-1">
          <div className="text-white font-bold uppercase flex items-center gap-1.5">
            <SlidersHorizontal className="w-3 h-3 text-[#FF003C]" />
            HARDWARE LATENCY COMPENSATION THEORY:
          </div>
          <p>
            • <strong className="text-zinc-200">Positive Delta (+):</strong> Digitizer and Bluetooth/speaker audio buffers delay sound playback. The game shifts note judgment forward to align with your sensory tap.
          </p>
          <p>
            • <strong className="text-zinc-200">Negative Delta (-):</strong> Predictive anticipation. Offsets range safely from -150ms to +150ms.
          </p>
        </div>

        {/* Action Controls Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-1 border-t border-zinc-900">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={startCalibrationSequence}
              className="flex-1 sm:flex-none px-3.5 py-2 border border-[#E056FD]/60 hover:border-[#E056FD] bg-black text-[#E056FD] text-[10px] font-bold tracking-wider uppercase transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{phase === 'IDLE' ? 'START TEST' : 'RE-CALIBRATE'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAudioLatencyOffset(0);
                triggerHaptic('TAP');
              }}
              className="px-2.5 py-2 border border-zinc-800 hover:border-zinc-600 bg-black text-zinc-400 text-[10px] font-bold uppercase transition-all cursor-pointer"
              title="Reset offset to 0ms"
            >
              RESET 0MS
            </button>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => {
                clearAllTimers();
                onClose();
              }}
              className="flex-1 sm:flex-none px-3 py-2 border border-zinc-800 hover:border-[#FF003C] bg-black text-zinc-400 hover:text-[#FF003C] text-[10px] font-bold uppercase transition-colors cursor-pointer"
            >
              CANCEL
            </button>

            <button
              type="button"
              disabled={calculatedOffset === null}
              onClick={handleApplyOffset}
              className={`flex-1 sm:flex-none px-4 py-2 border text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                calculatedOffset !== null
                  ? 'border-[#00FFcc] bg-[#00FFcc] text-black shadow-[0_0_15px_rgba(0,255,204,0.5)] hover:bg-[#00FFcc]/90'
                  : 'border-zinc-800 bg-zinc-900 text-zinc-600 cursor-not-allowed'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              <span>APPLY COMPENSATION ({calculatedOffset !== null ? `${calculatedOffset > 0 ? `+${calculatedOffset}` : calculatedOffset}MS` : '--'})</span>
            </button>
          </div>
        </div>

        {/* Watermark: ARCHITECT // VOID_WEAVER */}
        <div className="mt-1 text-right opacity-35 text-[7px] text-[#E056FD] tracking-widest">
          ARCHITECT // VOID_WEAVER
        </div>
      </div>
    </div>
  );
};
// [CODE ADDITION END: Automated 8-Beat Audio-to-Touch Latency Calibration Wizard]
