import { create } from 'zustand';

export interface GameState {
  score: number;
  multiplier: number;
  streak: number;
  isPlaying: boolean;
  gameStarted: boolean;
  bpm: number;
  lastHitRating: 'PERFECT' | 'GOOD' | 'MISS' | null;

  // Actions
  addScore: (baseValue: number, rating: 'PERFECT' | 'GOOD') => void;
  resetMultiplier: () => void;
  missNote: () => void;
  startGame: () => void;
  setPlaying: (playing: boolean) => void;
  setBPM: (bpm: number) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>((set) => ({
  score: 0,
  multiplier: 1,
  streak: 0,
  isPlaying: false,
  gameStarted: false,
  bpm: 120, // Default Industrial Synth BPM
  lastHitRating: null,

  addScore: (baseValue, rating) => set((state) => {
    const newStreak = state.streak + 1;
    // Multiplier maxes out at 8x
    const newMultiplier = Math.min(8, Math.floor(newStreak / 10) + 1);
    
    // Perfect hits give full baseValue, Good gives half.
    const scoreToAdd = (rating === 'PERFECT' ? baseValue : Math.floor(baseValue / 2)) * state.multiplier;

    return {
      score: state.score + scoreToAdd,
      streak: newStreak,
      multiplier: newMultiplier,
      lastHitRating: rating,
    };
  }),

  missNote: () => set(() => ({
    streak: 0,
    multiplier: 1,
    lastHitRating: 'MISS',
  })),

  resetMultiplier: () => set({ multiplier: 1, streak: 0 }),

  startGame: () => set({ gameStarted: true, isPlaying: true }),
  
  setPlaying: (playing) => set({ isPlaying: playing }),

  setBPM: (bpm) => set({ bpm }),

  resetGame: () => set({
    score: 0,
    multiplier: 1,
    streak: 0,
    isPlaying: false,
    gameStarted: false,
    lastHitRating: null,
  })
}));
