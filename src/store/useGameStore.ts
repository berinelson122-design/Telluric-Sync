// [CODE ADDITION START: Game Store with Pause and High Score State]
import { create } from 'zustand';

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
    // Graceful fallback if storage disabled
  }
};

export const useGameStore = create<GameState>((set) => ({
  score: 0,
  highScore: getInitialHighScore(),
  multiplier: 1,
  streak: 0,
  maxStreak: 0,
  isPlaying: false,
  isPaused: false,
  gameStarted: false,
  bpm: 120, // Default Industrial Synth BPM
  lastHitRating: null,

  addScore: (baseValue, rating) => set((state) => {
    if (state.isPaused || !state.isPlaying) return state;

    const newStreak = state.streak + 1;
    const maxStreak = Math.max(state.maxStreak, newStreak);
    // Multiplier maxes out at 8x
    const newMultiplier = Math.min(8, Math.floor(newStreak / 10) + 1);
    
    // Perfect hits give full baseValue, Good gives half.
    const scoreToAdd = (rating === 'PERFECT' ? baseValue : Math.floor(baseValue / 2)) * state.multiplier;
    const newScore = state.score + scoreToAdd;
    let newHighScore = state.highScore;

    if (newScore > state.highScore) {
      newHighScore = newScore;
      saveHighScoreToStorage(newHighScore);
    }

    return {
      score: newScore,
      highScore: newHighScore,
      streak: newStreak,
      maxStreak,
      multiplier: newMultiplier,
      lastHitRating: rating,
    };
  }),

  missNote: () => set((state) => {
    if (state.isPaused || !state.isPlaying) return state;
    return {
      streak: 0,
      multiplier: 1,
      lastHitRating: 'MISS',
    };
  }),

  resetMultiplier: () => set({ multiplier: 1, streak: 0 }),

  startGame: () => set({ 
    gameStarted: true, 
    isPlaying: true, 
    isPaused: false, 
    score: 0, 
    streak: 0, 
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

  resetGame: () => set((state) => ({
    score: 0,
    multiplier: 1,
    streak: 0,
    isPlaying: false,
    isPaused: false,
    gameStarted: false,
    lastHitRating: null,
    highScore: state.highScore,
  }))
}));
// [CODE ADDITION END: Game Store with Pause and High Score State]
