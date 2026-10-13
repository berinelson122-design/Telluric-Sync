// [CODE ADDITION START: Session Score Interface & Telemetry Constants]
export interface SessionScore {
  id: string;
  score: number;
  maxStreak: number;
  trackId: string;
  trackTitle: string;
  bpm: number;
  timestamp: string; // ISO string
  formattedDate: string; // Readable local date/time
  rank: 'VANGUARD' | 'OVERDRIVE' | 'SYNAPSE ELITE' | 'NEURAL OPERATOR' | 'RECRUIT';
}

export const RECENT_RUNS_STORAGE_KEY = 'TELLURIC_SYNC_RECENT_RUNS_V1';
export const MAX_RECENT_RUNS = 5;

export const calculateSynapseRank = (score: number, maxStreak: number): SessionScore['rank'] => {
  if (score >= 4000 || maxStreak >= 30) return 'VANGUARD';
  if (score >= 2500 || maxStreak >= 20) return 'OVERDRIVE';
  if (score >= 1200 || maxStreak >= 10) return 'SYNAPSE ELITE';
  if (score >= 500) return 'NEURAL OPERATOR';
  return 'RECRUIT';
};
// [CODE ADDITION END: Session Score Interface & Telemetry Constants]
