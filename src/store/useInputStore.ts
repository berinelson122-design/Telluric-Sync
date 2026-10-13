// [CODE ADDITION START: Unified Input Store with Touch Sensitivity, Latency Calibration, and Web Vibration Haptics]
import { create } from 'zustand';

/**
 * ARCHITECT // VOID_WEAVER
 * PROTOCOL: UNIFIED_INPUT_STATE & HAPTIC_LATENCY_ENGINE
 */

export type CommandNode = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'ACTION' | 'BOMB' | 'FOCUS';
export type HapticType = 'PERFECT' | 'GOOD' | 'MISS' | 'TAP';

export const TOUCH_SENSITIVITY_STORAGE_KEY = 'TELLURIC_SYNC_TOUCH_SENSITIVITY_V1';
export const AUDIO_LATENCY_OFFSET_STORAGE_KEY = 'TELLURIC_SYNC_AUDIO_LATENCY_OFFSET_V1';
export const HAPTICS_ENABLED_STORAGE_KEY = 'TELLURIC_SYNC_HAPTICS_ENABLED_V1';
export const TOUCH_VISUALS_STORAGE_KEY = 'TELLURIC_SYNC_TOUCH_VISUALS_V1';

export const DEFAULT_TOUCH_SENSITIVITY = 100; // 100% (1.0x baseline threshold)
export const MIN_TOUCH_SENSITIVITY = 50;     // 50% (Strict / Pro timing)
export const MAX_TOUCH_SENSITIVITY = 200;    // 200% (Lenient / Maximum tolerance)

export const DEFAULT_AUDIO_LATENCY_OFFSET = 0; // 0ms baseline
export const MIN_AUDIO_LATENCY_OFFSET = -150;  // -150ms
export const MAX_AUDIO_LATENCY_OFFSET = 150;   // +150ms

const getInitialDevice = (): 'PC' | 'MOBILE' | 'CONSOLE' => {
  if (typeof window !== 'undefined') {
    if (window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window || (navigator.maxTouchPoints && navigator.maxTouchPoints > 0)) {
      return 'MOBILE';
    }
  }
  return 'PC';
};

const getInitialTouchSensitivity = (): number => {
  if (typeof window === 'undefined') return DEFAULT_TOUCH_SENSITIVITY;
  try {
    const stored = localStorage.getItem(TOUCH_SENSITIVITY_STORAGE_KEY);
    if (stored !== null) {
      const parsed = parseFloat(stored);
      if (!isNaN(parsed) && parsed >= MIN_TOUCH_SENSITIVITY && parsed <= MAX_TOUCH_SENSITIVITY) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('[INPUT_STORE] Failed to read touch sensitivity from storage', err);
  }
  return DEFAULT_TOUCH_SENSITIVITY;
};

const getInitialLatencyOffset = (): number => {
  if (typeof window === 'undefined') return DEFAULT_AUDIO_LATENCY_OFFSET;
  try {
    const stored = localStorage.getItem(AUDIO_LATENCY_OFFSET_STORAGE_KEY);
    if (stored !== null) {
      const parsed = parseInt(stored, 10);
      if (!isNaN(parsed) && parsed >= MIN_AUDIO_LATENCY_OFFSET && parsed <= MAX_AUDIO_LATENCY_OFFSET) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('[INPUT_STORE] Failed to read audio latency offset from storage', err);
  }
  return DEFAULT_AUDIO_LATENCY_OFFSET;
};

const getInitialHapticsEnabled = (): boolean => {
  if (typeof window === 'undefined') return true;
  try {
    const stored = localStorage.getItem(HAPTICS_ENABLED_STORAGE_KEY);
    if (stored !== null) {
      return stored === 'true';
    }
  } catch {
    // fallback
  }
  return true;
};

const getInitialTouchVisuals = (): boolean => {
  if (typeof window === 'undefined') return true;
  try {
    const stored = localStorage.getItem(TOUCH_VISUALS_STORAGE_KEY);
    if (stored !== null) {
      return stored === 'true';
    }
  } catch {
    // fallback
  }
  return true;
};

export interface InputState {
  commands: Record<CommandNode, boolean>;
  setCommand: (cmd: CommandNode, active: boolean) => void;
  deviceType: 'PC' | 'MOBILE' | 'CONSOLE';
  setDevice: (type: 'PC' | 'MOBILE' | 'CONSOLE') => void;

  // Touch Sensitivity: Hit-box detection threshold multiplier (50% to 200%)
  touchSensitivity: number;
  setTouchSensitivity: (val: number) => void;
  getHitBoxMultiplier: () => number;

  // Audio-to-Touch Hardware Latency Calibration (-150ms to +150ms)
  audioLatencyOffsetMs: number;
  setAudioLatencyOffset: (offset: number) => void;

  // Web Vibration API Haptics
  hapticsEnabled: boolean;
  setHapticsEnabled: (enabled: boolean) => void;
  triggerHaptic: (type: HapticType) => void;
  isHapticsSupported: boolean;

  // Full-Screen Touch Visual Ripple Rings
  touchVisualsEnabled: boolean;
  setTouchVisualsEnabled: (enabled: boolean) => void;
}

export const useInputStore = create<InputState>((set, get) => {
  const isVibrateAvailable = typeof window !== 'undefined' && 'navigator' in window && 'vibrate' in navigator;

  return {
    commands: {
      UP: false, DOWN: false, LEFT: false, RIGHT: false,
      ACTION: false, BOMB: false, FOCUS: false
    },
    deviceType: getInitialDevice(),
    setDevice: (deviceType) => set({ deviceType }),
    setCommand: (cmd, active) => set((state) => ({
      commands: { ...state.commands, [cmd]: active }
    })),

    touchSensitivity: getInitialTouchSensitivity(),
    setTouchSensitivity: (val: number) => {
      const clamped = Math.max(MIN_TOUCH_SENSITIVITY, Math.min(MAX_TOUCH_SENSITIVITY, Math.round(val)));
      try {
        localStorage.setItem(TOUCH_SENSITIVITY_STORAGE_KEY, clamped.toString());
      } catch {
        // safe fallback
      }
      set({ touchSensitivity: clamped });
    },
    getHitBoxMultiplier: () => {
      return get().touchSensitivity / 100;
    },

    // Latency calibration in ms
    audioLatencyOffsetMs: getInitialLatencyOffset(),
    setAudioLatencyOffset: (offset: number) => {
      const clamped = Math.max(MIN_AUDIO_LATENCY_OFFSET, Math.min(MAX_AUDIO_LATENCY_OFFSET, Math.round(offset)));
      try {
        localStorage.setItem(AUDIO_LATENCY_OFFSET_STORAGE_KEY, clamped.toString());
      } catch {
        // safe fallback
      }
      set({ audioLatencyOffsetMs: clamped });
    },

    // Web Vibration API Haptics
    hapticsEnabled: getInitialHapticsEnabled(),
    setHapticsEnabled: (enabled: boolean) => {
      try {
        localStorage.setItem(HAPTICS_ENABLED_STORAGE_KEY, enabled.toString());
      } catch {
        // safe fallback
      }
      set({ hapticsEnabled: enabled });
    },
    isHapticsSupported: isVibrateAvailable,
    triggerHaptic: (type: HapticType) => {
      const state = get();
      if (!state.hapticsEnabled || !isVibrateAvailable) return;

      try {
        if (typeof navigator.vibrate === 'function') {
          switch (type) {
            case 'PERFECT':
              // Crisp 12ms micro-tick
              navigator.vibrate(12);
              break;
            case 'GOOD':
              // Soft 25ms tactile pulse
              navigator.vibrate(25);
              break;
            case 'MISS':
              // Urgent 40ms - 30ms - 40ms double-strike alert stutter
              navigator.vibrate([40, 30, 40]);
              break;
            case 'TAP':
              // Ultra-fine 8ms registration pulse
              navigator.vibrate(8);
              break;
          }
        }
      } catch {
        // Silently ignore browser security restrictions
      }
    },

    // Touch Ripple visuals
    touchVisualsEnabled: getInitialTouchVisuals(),
    setTouchVisualsEnabled: (enabled: boolean) => {
      try {
        localStorage.setItem(TOUCH_VISUALS_STORAGE_KEY, enabled.toString());
      } catch {
        // safe fallback
      }
      set({ touchVisualsEnabled: enabled });
    }
  };
});
// [CODE ADDITION END: Unified Input Store with Touch Sensitivity, Latency Calibration, and Web Vibration Haptics]
