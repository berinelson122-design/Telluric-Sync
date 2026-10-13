// [CODE ADDITION START: Track Interface Definitions]
export interface AudioTrack {
  id: string;
  code: string;
  title: string;
  subgenre: string;
  bpm: number;
  difficulty: 'STANDARD' | 'ADVANCED' | 'EXPERT';
  difficultyStars: number;
  bassFreq: number; // Hz
  timbre: OscillatorType;
  description: string;
  isCustom?: boolean;
  audioBuffer?: AudioBuffer;
}

export const TRACK_CATALOG: AudioTrack[] = [
  {
    id: 'track-1',
    code: 'TRACK.01',
    title: 'NEURAL OVERRIDE',
    subgenre: 'DARK INDUSTRIAL TECHNO',
    bpm: 110,
    difficulty: 'STANDARD',
    difficultyStars: 2,
    bassFreq: 95,
    timbre: 'sawtooth',
    description: 'Heavy sub-bass pulse with steady 110 BPM rhythmic calibration.',
  },
  {
    id: 'track-2',
    code: 'TRACK.02',
    title: 'TELLURIC DRIFT',
    subgenre: 'CYBER SYNTHWAVE',
    bpm: 130,
    difficulty: 'ADVANCED',
    difficultyStars: 4,
    bassFreq: 130,
    timbre: 'triangle',
    description: 'Syncopated neuro-acid pulse with 130 BPM high-frequency transients.',
  },
  {
    id: 'track-3',
    code: 'TRACK.03',
    title: 'VOID PROTOCOL',
    subgenre: 'OVERDRIVE HARDCORE',
    bpm: 155,
    difficulty: 'EXPERT',
    difficultyStars: 5,
    bassFreq: 165,
    timbre: 'square',
    description: 'Maximum neural strain at 155 BPM hyper-speed synaptic frequency.',
  },
];
// [CODE ADDITION END: Track Interface Definitions]
