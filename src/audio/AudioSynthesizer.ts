export class AudioSynthesizer {
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private nextNoteTime: number = 0;
  private lookAhead: number = 25.0; // ms
  private scheduleAheadTime: number = 0.1; // s
  private current16thNote: number = 0;
  private timerID: number | null = null;
  private bps: number = 2; // Default 120 BPM
  
  public onBeatCallback?: (time: number, beatIndex: number) => void;

  constructor() {
    // AudioContext will be initialized on user interaction
  }

  public init(bpm: number) {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.bps = bpm / 60;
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
    if (!this.ctx) return;
    
    // Only play on quarter notes
    if (beatNumber % 4 === 0) {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      
      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);
      
      // Kick drum sound simple synthesis
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, time);
      osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.5);
      
      gainNode.gain.setValueAtTime(1, time);
      gainNode.gain.exponentialRampToValueAtTime(0.01, time + 0.5);
      
      osc.start(time);
      osc.stop(time + 0.5);

      if (this.onBeatCallback) {
        this.onBeatCallback(time, beatNumber / 4);
      }
    }
  }

  private scheduler() {
    if (!this.ctx) return;
    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadTime) {
      this.scheduleNote(this.current16thNote, this.nextNoteTime);
      this.nextNote();
    }
    this.timerID = window.setTimeout(() => this.scheduler(), this.lookAhead);
  }

  public start(bpm: number) {
    this.init(bpm);
    if (!this.ctx) return;
    
    if (this.isPlaying) return;
    
    this.isPlaying = true;
    this.current16thNote = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    this.scheduler();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerID !== null) {
      window.clearTimeout(this.timerID);
      this.timerID = null;
    }
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.suspend();
    }
  }
}

export const synthInstance = new AudioSynthesizer();
