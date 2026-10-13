// [CODE ADDITION START: AudioSynthesizer with Track Selection, Master Gain, and Volume Control]
import { type AudioTrack, TRACK_CATALOG } from '../types/track';

export class AudioSynthesizer {
  private ctx: AudioContext | null = null;
  private masterGainNode: GainNode | null = null;
  private volume: number = 0.8; // Default 80% volume
  private isPlaying: boolean = false;
  private isPaused: boolean = false;
  private nextNoteTime: number = 0;
  private lookAhead: number = 25.0; // ms
  private scheduleAheadTime: number = 0.1; // s
  private current16thNote: number = 0;
  private timerID: number | null = null;
  private bps: number = 130 / 60; // Default 130 BPM
  private currentTrack: AudioTrack = TRACK_CATALOG[1];
  private customSourceNode: AudioBufferSourceNode | null = null;
  
  public onBeatCallback?: (time: number, beatIndex: number) => void;

  constructor() {
    // AudioContext will be initialized on user interaction
  }

  public setTrack(track: AudioTrack) {
    this.currentTrack = track;
    this.bps = track.bpm / 60;
  }

  public setBpm(bpm: number) {
    this.bps = Math.max(60, Math.min(240, bpm)) / 60;
  }

  public getTrack(): AudioTrack {
    return this.currentTrack;
  }

  public getCurrentTime(): number {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  public setVolume(level: number) {
    this.volume = Math.max(0, Math.min(1, level));
    if (this.ctx && this.masterGainNode) {
      const now = this.ctx.currentTime;
      this.masterGainNode.gain.cancelScheduledValues(now);
      this.masterGainNode.gain.setValueAtTime(this.masterGainNode.gain.value, now);
      this.masterGainNode.gain.linearRampToValueAtTime(this.volume, now + 0.03);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public playTestTone() {
    this.init(this.bps * 60);
    if (!this.ctx || !this.masterGainNode) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const testGain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now); // C5 note
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.08); // G5 note
      
      testGain.gain.setValueAtTime(0.3, now);
      testGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      
      osc.connect(testGain);
      testGain.connect(this.masterGainNode);
      
      osc.start(now);
      osc.stop(now + 0.08);
    } catch {
      // Safe fallback
    }
  }

  // [CODE ADDITION START: Precision Metronome Calibration Audio Pulse]
  public playCalibrationClick(accent: boolean = false, scheduledTime?: number) {
    this.init(120);
    if (!this.ctx || !this.masterGainNode) return;
    try {
      const time = scheduledTime !== undefined ? scheduledTime : this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();

      // Sharp sine-to-woodblock transient
      osc.type = 'sine';
      const startFreq = accent ? 1046.5 : 784.0; // High C6 for accents / G5 for normal beat
      osc.frequency.setValueAtTime(startFreq, time);
      osc.frequency.exponentialRampToValueAtTime(110.0, time + 0.035);

      const gainLevel = accent ? 0.7 : 0.45;
      clickGain.gain.setValueAtTime(gainLevel, time);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.035);

      osc.connect(clickGain);
      clickGain.connect(this.masterGainNode);

      osc.start(time);
      osc.stop(time + 0.035);
    } catch {
      // Safe fallback
    }
  }
  // [CODE ADDITION END: Precision Metronome Calibration Audio Pulse]

  public init(bpm?: number) {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (!this.masterGainNode && this.ctx) {
      this.masterGainNode = this.ctx.createGain();
      this.masterGainNode.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      this.masterGainNode.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (bpm) {
      this.bps = bpm / 60;
    }
  }

  private nextNote() {
    const secondsPerBeat = 1.0 / this.bps;
    // 16th notes
    this.nextNoteTime += 0.25 * secondsPerBeat;
    this.current16thNote++;
    if (this.current16thNote === 16) {
      this.current16thNote = 0;
    }
  }

  private scheduleNote(beatNumber: number, time: number) {
    if (!this.ctx || this.isPaused || !this.masterGainNode) return;
    
    // 1. Kick Drum Synthesizer on quarter notes
    if (beatNumber % 4 === 0) {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      
      osc.connect(gainNode);
      gainNode.connect(this.masterGainNode);
      
      // Kick drum pitch ramp tailored to track energy
      osc.type = 'sine';
      const startFreq = this.currentTrack.id === 'track-3' ? 180 : this.currentTrack.id === 'track-1' ? 125 : 150;
      osc.frequency.setValueAtTime(startFreq, time);
      osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.45);
      
      gainNode.gain.setValueAtTime(1.0, time);
      gainNode.gain.exponentialRampToValueAtTime(0.01, time + 0.45);
      
      osc.start(time);
      osc.stop(time + 0.45);

      if (this.onBeatCallback) {
        this.onBeatCallback(time, beatNumber / 4);
      }
    }

    // 2. Procedural Bass Synthesizer on eighth notes
    if (beatNumber % 2 === 0) {
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      const bassFilter = this.ctx.createBiquadFilter();

      bassFilter.type = 'lowpass';
      bassFilter.frequency.setValueAtTime(this.currentTrack.id === 'track-1' ? 500 : 850, time);

      bassOsc.connect(bassFilter);
      bassFilter.connect(bassGain);
      bassGain.connect(this.masterGainNode);

      bassOsc.type = this.currentTrack.timbre;
      
      // Melodic arpeggio patterns based on track
      const melodicRatios = this.currentTrack.id === 'track-3'
        ? [1, 1.25, 1.5, 1.33, 1.75, 1.5, 1.25, 2]
        : this.currentTrack.id === 'track-1'
        ? [1, 1, 1.12, 1, 1.33, 1, 1.2, 0.9]
        : [1, 1.2, 1.33, 1.5, 1.2, 1.33, 1.5, 1.75];

      const ratio = melodicRatios[Math.floor(beatNumber / 2) % melodicRatios.length];
      bassOsc.frequency.setValueAtTime(this.currentTrack.bassFreq * ratio, time);

      bassGain.gain.setValueAtTime(0.18, time);
      bassGain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

      bassOsc.start(time);
      bassOsc.stop(time + 0.18);
    }

    // 3. Cyber 16th Hi-hat Click
    if (beatNumber % 2 === 1) {
      const hatOsc = this.ctx.createOscillator();
      const hatGain = this.ctx.createGain();
      const hatFilter = this.ctx.createBiquadFilter();

      hatFilter.type = 'highpass';
      hatFilter.frequency.setValueAtTime(6500, time);

      hatOsc.type = 'square';
      hatOsc.frequency.setValueAtTime(9000, time);

      hatOsc.connect(hatFilter);
      hatFilter.connect(hatGain);
      hatGain.connect(this.masterGainNode);

      hatGain.gain.setValueAtTime(0.035, time);
      hatGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.04);

      hatOsc.start(time);
      hatOsc.stop(time + 0.04);
    }
  }

  private scheduler() {
    if (!this.ctx || !this.isPlaying || this.isPaused) return;
    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadTime) {
      this.scheduleNote(this.current16thNote, this.nextNoteTime);
      this.nextNote();
    }
    this.timerID = window.setTimeout(() => this.scheduler(), this.lookAhead);
  }

  public start(bpm: number) {
    this.init(bpm);
    if (!this.ctx || !this.masterGainNode) return;
    
    // Stop any existing custom source
    if (this.customSourceNode) {
      try { this.customSourceNode.stop(); } catch { /* ignore */ }
      this.customSourceNode = null;
    }

    // If current track has an uploaded audio buffer, play it!
    if (this.currentTrack.audioBuffer) {
      try {
        const source = this.ctx.createBufferSource();
        source.buffer = this.currentTrack.audioBuffer;
        source.connect(this.masterGainNode);
        source.start(this.ctx.currentTime + 0.05);
        this.customSourceNode = source;
      } catch (e) {
        console.error('Failed to play custom audio buffer:', e);
      }
    }

    this.isPlaying = true;
    this.isPaused = false;
    this.current16thNote = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    this.scheduler();
  }

  public pause() {
    if (!this.isPlaying || this.isPaused) return;
    this.isPaused = true;
    if (this.timerID !== null) {
      window.clearTimeout(this.timerID);
      this.timerID = null;
    }
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend();
    }
  }

  public resume() {
    if (!this.isPlaying || !this.isPaused) return;
    this.isPaused = false;
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      this.nextNoteTime = this.ctx.currentTime + 0.05;
      this.scheduler();
    }
  }

  public stop() {
    this.isPlaying = false;
    this.isPaused = false;
    if (this.timerID !== null) {
      window.clearTimeout(this.timerID);
      this.timerID = null;
    }
    if (this.customSourceNode) {
      try { this.customSourceNode.stop(); } catch { /* ignore */ }
      this.customSourceNode = null;
    }
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.suspend();
    }
  }
}

export const synthInstance = new AudioSynthesizer();
// [CODE ADDITION END: AudioSynthesizer with Track Selection, Master Gain, and Volume Control]
