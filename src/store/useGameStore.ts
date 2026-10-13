// [CODE ADDITION START: Game Store with Zen Mode, Recent Runs, CSV Export, and Telemetry Persistence]
import { create } from 'zustand';
import { type AudioTrack, TRACK_CATALOG } from '../types/track';
import { 
  type SessionScore, 
  RECENT_RUNS_STORAGE_KEY, 
  MAX_RECENT_RUNS, 
  calculateSynapseRank 
} from '../types/session';
import { synthInstance } from '../audio/AudioSynthesizer';
import { exportSessionScoresToCSV } from '../utils/csvExporter';

export interface GameState {
  score: number;
  highScore: number;
  multiplier: number;
  streak: number;
  maxStreak: number;
  isPlaying: boolean;
  isPaused: boolean;
  gameStarted: boolean;
  bpm: number;
  lastHitRating: 'PERFECT' | 'GOOD' | 'MISS' | null;

  // Zen Mode (Pressure-free, no combo counter, no high score tracking)
  isZenMode: boolean;
  toggleZenMode: () => void;
  setZenMode: (enabled: boolean) => void;

  // Global Volume State (0.0 to 1.0)
  volume: number;
  setVolume: (volume: number) => void;

  // Track selection state
  selectedTrackId: string;
  tracks: AudioTrack[];
  selectTrack: (trackId: string) => void;
  addCustomTrack: (track: AudioTrack) => void;

  // CRT Distortion & Chromatic Aberration Toggle
  isCrtEnabled: boolean;
  toggleCrt: () => void;
  setCrtEnabled: (enabled: boolean) => void;

  // Auto-Difficulty State (+/- 10% dynamic BPM shift based on performance)
  isAutoDifficultyEnabled: boolean;
  toggleAutoDifficulty: () => void;
  setAutoDifficulty: (enabled: boolean) => void;

  // Recent Runs Telemetry History (Last 5 Sessions)
  recentRuns: SessionScore[];
  recordCurrentSession: () => void;
  recordSessionScore: (customData?: Partial<SessionScore>) => void;
  resetRecentRuns: () => void;
  exportRecentRunsCSV: () => boolean;

  // Actions
  addScore: (baseValue: number, rating: 'PERFECT' | 'GOOD') => void;
  resetMultiplier: () => void;
  missNote: () => void;
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  togglePause: () => void;
  setPlaying: (playing: boolean) => void;
  setBPM: (bpm: number) => void;
  resetGame: () => void;
  resetHighScore: () => void;
}

export const HIGH_SCORE_KEY = 'TELLURIC_SYNC_ALL_TIME_BEST_V1';
export const VOLUME_STORAGE_KEY = 'TELLURIC_SYNC_VOLUME_V1';
export const ZEN_MODE_STORAGE_KEY = 'TELLURIC_SYNC_ZEN_MODE_V1';
export const AUTO_DIFFICULTY_STORAGE_KEY = 'TELLURIC_SYNC_AUTO_DIFFICULTY_V1';

const getInitialZenMode = (): boolean => {
  try {
    const saved = localStorage.getItem(ZEN_MODE_STORAGE_KEY);
    return saved === 'true';
  } catch {
    return false;
  }
};

const saveZenModeToStorage = (isZen: boolean) => {
  try {
    localStorage.setItem(ZEN_MODE_STORAGE_KEY, isZen ? 'true' : 'false');
  } catch {
    // Graceful fallback
  }
};

const getInitialAutoDifficulty = (): boolean => {
  try {
    const saved = localStorage.getItem(AUTO_DIFFICULTY_STORAGE_KEY);
    return saved === 'true';
  } catch {
    return false;
  }
};

const saveAutoDifficultyToStorage = (enabled: boolean) => {
  try {
    localStorage.setItem(AUTO_DIFFICULTY_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Graceful fallback
  }
};

const getInitialHighScore = (): number => {
  try {
    const saved = localStorage.getItem(HIGH_SCORE_KEY);
    return saved ? Math.max(0, parseInt(saved, 10) || 0) : 0;
  } catch {
    return 0;
  }
};

const saveHighScoreToStorage = (score: number) => {
  try {
    localStorage.setItem(HIGH_SCORE_KEY, score.toString());
  } catch {
    // Graceful fallback
  }
};

const getInitialVolume = (): number => {
  try {
    const saved = localStorage.getItem(VOLUME_STORAGE_KEY);
    if (saved !== null) {
      const parsed = parseFloat(saved);
      if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) {
        return parsed;
      }
    }
    return 0.8;
  } catch {
    return 0.8;
  }
};

const saveVolumeToStorage = (vol: number) => {
  try {
    localStorage.setItem(VOLUME_STORAGE_KEY, vol.toString());
  } catch {
    // Graceful fallback
  }
};

export const getInitialRecentRuns = (): SessionScore[] => {
  try {
    const saved = localStorage.getItem(RECENT_RUNS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.slice(0, MAX_RECENT_RUNS);
      }
    }
    return [];
  } catch {
    return [];
  }
};

export const saveRecentRunsToStorage = (runs: SessionScore[]) => {
  try {
    const capped = runs.slice(0, MAX_RECENT_RUNS);
    localStorage.setItem(RECENT_RUNS_STORAGE_KEY, JSON.stringify(capped));
  } catch {
    // Graceful fallback
  }
};

const initialVolume = getInitialVolume();
synthInstance.setVolume(initialVolume);

export const useGameStore = create<GameState>((set, get) => ({
  score: 0,
  highScore: getInitialHighScore(),
  multiplier: 1,
  streak: 0,
  maxStreak: 0,
  isPlaying: false,
  isPaused: false,
  gameStarted: false,
  bpm: 130, // Default 130 BPM (Telluric Drift)
  lastHitRating: null,

  // Global Volume Control
  volume: initialVolume,
  setVolume: (newVol: number) => {
    const clamped = Math.max(0, Math.min(1, Math.round(newVol * 100) / 100));
    synthInstance.setVolume(clamped);
    saveVolumeToStorage(clamped);
    set({ volume: clamped });
  },

  // 3-Track Catalog and selection
  selectedTrackId: 'track-2',
  tracks: TRACK_CATALOG,
  selectTrack: (trackId: string) => {
    const track = get().tracks.find((t) => t.id === trackId) || TRACK_CATALOG[1];
    synthInstance.setTrack(track);
    set({
      selectedTrackId: track.id,
      bpm: track.bpm,
    });
  },

  addCustomTrack: (track: AudioTrack) => {
    synthInstance.setTrack(track);
    set((state) => ({
      tracks: [track, ...state.tracks],
      selectedTrackId: track.id,
      bpm: track.bpm,
    }));
  },

  // Zen Mode State (No combo counter, no high score tracking)
  isZenMode: getInitialZenMode(),
  toggleZenMode: () => {
    const nextVal = !get().isZenMode;
    saveZenModeToStorage(nextVal);
    set({ isZenMode: nextVal });
  },
  setZenMode: (enabled: boolean) => {
    saveZenModeToStorage(enabled);
    set({ isZenMode: enabled });
  },

  // CRT Distortion and Color Aberration state
  isCrtEnabled: true,
  toggleCrt: () => set((state) => ({ isCrtEnabled: !state.isCrtEnabled })),
  setCrtEnabled: (enabled: boolean) => set({ isCrtEnabled: enabled }),

  // Auto-Difficulty State (+/- 10% dynamic BPM shift based on performance)
  isAutoDifficultyEnabled: getInitialAutoDifficulty(),
  toggleAutoDifficulty: () => {
    const nextVal = !get().isAutoDifficultyEnabled;
    saveAutoDifficultyToStorage(nextVal);
    set({ isAutoDifficultyEnabled: nextVal });
  },
  setAutoDifficulty: (enabled: boolean) => {
    saveAutoDifficultyToStorage(enabled);
    set({ isAutoDifficultyEnabled: enabled });
  },

  // Recent Runs Telemetry State (Last 5 Sessions)
  recentRuns: getInitialRecentRuns(),

  recordCurrentSession: () => {
    const state = get();
    if (state.isZenMode || state.score <= 0) return;

    const currentTrack = state.tracks.find((t) => t.id === state.selectedTrackId) || state.tracks[0];
    const now = new Date();
    const formatted = now.toISOString().slice(0, 19).replace('T', ' ');

    const newRun: SessionScore = {
      id: `RUN-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-4)}`,
      score: state.score,
      maxStreak: state.maxStreak,
      trackId: currentTrack.id,
      trackTitle: currentTrack.title,
      bpm: state.bpm,
      timestamp: now.toISOString(),
      formattedDate: formatted,
      rank: calculateSynapseRank(state.score, state.maxStreak),
    };

    const updated = [newRun, ...state.recentRuns.filter(r => r.id !== newRun.id)].slice(0, MAX_RECENT_RUNS);
    saveRecentRunsToStorage(updated);
    set({ recentRuns: updated });
  },

  recordSessionScore: (customData?: Partial<SessionScore>) => {
    const state = get();
    const currentTrack = state.tracks.find((t) => t.id === state.selectedTrackId) || state.tracks[0];
    const now = new Date();
    const formatted = now.toISOString().slice(0, 19).replace('T', ' ');
    
    const finalScore = customData?.score !== undefined ? customData.score : state.score;
    const finalStreak = customData?.maxStreak !== undefined ? customData.maxStreak : state.maxStreak;

    const newRun: SessionScore = {
      id: customData?.id || `RUN-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-4)}`,
      score: finalScore,
      maxStreak: finalStreak,
      trackId: customData?.trackId || currentTrack.id,
      trackTitle: customData?.trackTitle || currentTrack.title,
      bpm: customData?.bpm || state.bpm,
      timestamp: customData?.timestamp || now.toISOString(),
      formattedDate: customData?.formattedDate || formatted,
      rank: customData?.rank || calculateSynapseRank(finalScore, finalStreak),
    };

    const updated = [newRun, ...state.recentRuns.filter(r => r.id !== newRun.id)].slice(0, MAX_RECENT_RUNS);
    saveRecentRunsToStorage(updated);
    set({ recentRuns: updated });
  },

  resetRecentRuns: () => {
    try {
      localStorage.removeItem(RECENT_RUNS_STORAGE_KEY);
    } catch {
      // ignore
    }
    set({ recentRuns: [] });
  },

  exportRecentRunsCSV: () => {
    const state = get();
    return exportSessionScoresToCSV(state.recentRuns);
  },

  addScore: (baseValue, rating) => set((state) => {
    if (state.isPaused || !state.isPlaying) return state;

    // In Zen Mode: Combo counter and high score tracking are completely disabled
    if (state.isZenMode) {
      return {
        score: 0,
        streak: 0,
        maxStreak: 0,
        multiplier: 1,
        lastHitRating: rating,
      };
    }

    const newStreak = state.streak + 1;
    const maxStreak = Math.max(state.maxStreak, newStreak);
    // Multiplier increases every 5 consecutive hits, maxing out at 8x
    const newMultiplier = Math.min(8, Math.floor(newStreak / 5) + 1);
    
    // Perfect hits give full baseValue, Good gives half.
    const scoreToAdd = (rating === 'PERFECT' ? baseValue : Math.floor(baseValue / 2)) * state.multiplier;
    const newScore = state.score + scoreToAdd;
    let newHighScore = state.highScore;

    if (newScore > state.highScore) {
      newHighScore = newScore;
      saveHighScoreToStorage(newHighScore);
    }

    let newBpm = state.bpm;
    if (state.isAutoDifficultyEnabled) {
      const currentTrack = state.tracks.find((t) => t.id === state.selectedTrackId) || state.tracks[0];
      const baseBpm = currentTrack ? currentTrack.bpm : 120;
      const maxBpm = Math.round(baseBpm * 1.10);
      if (rating === 'PERFECT') {
        newBpm = Math.min(maxBpm, state.bpm + 0.3);
        synthInstance.setBpm(newBpm);
      }
    }

    return {
      score: newScore,
      highScore: newHighScore,
      streak: newStreak,
      maxStreak,
      multiplier: newMultiplier,
      lastHitRating: rating,
      bpm: newBpm,
    };
  }),

  missNote: () => set((state) => {
    if (state.isPaused || !state.isPlaying) return state;

    let newBpm = state.bpm;
    if (state.isAutoDifficultyEnabled) {
      const currentTrack = state.tracks.find((t) => t.id === state.selectedTrackId) || state.tracks[0];
      const baseBpm = currentTrack ? currentTrack.bpm : 120;
      const minBpm = Math.round(baseBpm * 0.90);
      newBpm = Math.max(minBpm, state.bpm - 0.8);
      synthInstance.setBpm(newBpm);
    }

    return {
      streak: 0,
      multiplier: 1,
      lastHitRating: 'MISS',
      bpm: newBpm,
    };
  }),

  resetMultiplier: () => set({ multiplier: 1, streak: 0 }),

  startGame: () => set({ 
    gameStarted: true, 
    isPlaying: true, 
    isPaused: false, 
    score: 0, 
    streak: 0, 
    maxStreak: 0, 
    multiplier: 1, 
    lastHitRating: null 
  }),
  
  pauseGame: () => set({ isPaused: true }),

  resumeGame: () => set({ isPaused: false }),

  togglePause: () => set((state) => ({ isPaused: !state.isPaused })),

  setPlaying: (playing) => set({ isPlaying: playing }),

  setBPM: (bpm) => set({ bpm }),

  resetHighScore: () => {
    try {
      localStorage.removeItem(HIGH_SCORE_KEY);
    } catch {
      // ignore
    }
    set({ highScore: 0 });
  },

  resetGame: () => {
    const state = get();
    // If there was an active run with a score > 0 and not in Zen Mode, record it to recent runs
    if (state.score > 0 && !state.isZenMode) {
      get().recordCurrentSession();
    }
    set({
      score: 0,
      multiplier: 1,
      streak: 0,
      maxStreak: 0,
      isPlaying: false,
      isPaused: false,
      gameStarted: false,
      lastHitRating: null,
    });
  }
}));
// [CODE ADDITION END: Game Store with Zen Mode, Recent Runs, CSV Export, and Telemetry Persistence]
