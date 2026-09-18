// [CODE ADDITION START: MainScene with Pause and Reset Handling]
import Phaser from 'phaser';
import { useGameStore } from '../../store/useGameStore';
import { synthInstance } from '../../audio/AudioSynthesizer';

interface NoteData {
  id: string;
  rect: Phaser.GameObjects.Rectangle;
  targetTime: number; // The exact audio time (ms) it should hit the line
  hit: boolean;
}

export class MainScene extends Phaser.Scene {
  private notes: NoteData[] = [];
  private calibrationLine!: Phaser.GameObjects.Line;
  private reachTimeMs: number = 2000; // time it takes to fall
  private unsubscribeStore?: () => void;

  constructor() {
    super('MainScene');
  }

  create() {
    const { width, height } = this.scale;

    // Draw scrolling grid background via simple lines (optimization: use Render Texture or Group instead of full shader for sub-5ms latency)
    this.createGrid(width, height);

    // Calibration Line
    const lineY = height - 100;
    this.calibrationLine = this.add.line(0, 0, 0, lineY, width, lineY, 0x00FFcc)
      .setOrigin(0, 0)
      .setLineWidth(2)
      .setAlpha(0.8);

    // Listen for inputs
    const spaceKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    spaceKey?.on('down', this.handleInput, this);
    
    // Fallback tap/click
    this.input.on('pointerdown', this.handleInput, this);

    // Sync callback from Web Audio API
    synthInstance.onBeatCallback = (audioTimeSec) => {
      const state = useGameStore.getState();
      if (!state.isPlaying || state.isPaused) return;
      
      const targetTimeMs = audioTimeSec * 1000;
      this.spawnNote(targetTimeMs);
    };

    // Clean up notes if game ends or resets
    this.unsubscribeStore = useGameStore.subscribe((state) => {
      if (!state.isPlaying) {
        this.clearAllNotes();
      }
    });
  }

  private clearAllNotes() {
    for (const note of this.notes) {
      if (note.rect) {
        note.rect.destroy();
      }
    }
    this.notes = [];
  }

  private createGrid(width: number, height: number) {
    const gridGraphics = this.add.graphics();
    gridGraphics.lineStyle(1, 0xE056FD, 0.1);
    for (let i = 0; i < width; i += 50) {
      gridGraphics.moveTo(i, 0);
      gridGraphics.lineTo(i, height);
    }
    for (let i = 0; i < height; i += 50) {
      gridGraphics.moveTo(0, i);
      gridGraphics.lineTo(width, i);
    }
    gridGraphics.strokePath();
  }

  private spawnNote(targetTimeMs: number) {
    const { width } = this.scale;
    // Central lane for "Void Weaver" aesthetic. 
    const isSpecial = Math.random() > 0.8;
    const color = isSpecial ? 0xFF003C : 0xE056FD; // Cyber-Red or Red-Violet
    
    const singleLaneX = width / 2;
    
    const rect = this.add.rectangle(singleLaneX, -50, 200, 20, color)
      .setStrokeStyle(2, 0xffffff, 0.8);

    this.notes.push({
      id: Phaser.Math.RND.uuid(),
      rect,
      targetTime: targetTimeMs,
      hit: false
    });
  }

  private handleInput() {
    const store = useGameStore.getState();
    if (!store.isPlaying || store.isPaused) return;

    const currentAudioTime = synthInstance['ctx']?.currentTime ? synthInstance['ctx'].currentTime * 1000 : 0;
    
    // Find the closest unhit note
    let closestNote: NoteData | null = null;
    let minDelta = Infinity;

    for (const note of this.notes) {
      if (!note.hit) {
        const delta = Math.abs(note.targetTime - currentAudioTime);
        if (delta < minDelta) {
          minDelta = delta;
          closestNote = note;
        }
      }
    }

    if (closestNote) {
      // Check hit windows (latency compensation)
      const PERFECT_WINDOW = 50;  // ms
      const GOOD_WINDOW = 120; // ms
      
      if (minDelta <= PERFECT_WINDOW) {
        this.registerHit(closestNote, 'PERFECT');
      } else if (minDelta <= GOOD_WINDOW) {
        this.registerHit(closestNote, 'GOOD');
      } else if (minDelta <= 200) {
        // Punish early tapping heavily
        this.registerMiss(closestNote);
      }
    }
  }

  private registerHit(note: NoteData, rating: 'PERFECT' | 'GOOD') {
    note.hit = true;
    useGameStore.getState().addScore(100, rating);
    
    // Visual feedback
    this.tweens.add({
      targets: note.rect,
      scaleX: 1.5,
      scaleY: 0,
      alpha: 0,
      duration: 150,
      onComplete: () => note.rect.destroy()
    });
    
    // Particles
    const particles = this.add.particles(note.rect.x, note.rect.y, 'glitch-particle', {
      speed: { min: -200, max: 200 },
      angle: { min: 0, max: 360 },
      scale: { start: 1, end: 0 },
      blendMode: 'ADD',
      lifespan: 300,
      quantity: rating === 'PERFECT' ? 20 : 10
    });
    particles.explode();
  }

  private registerMiss(note: NoteData) {
    note.hit = true;
    useGameStore.getState().missNote();
    
    this.tweens.add({
      targets: note.rect,
      y: note.rect.y + 50,
      alpha: 0,
      rotation: 0.5,
      duration: 300,
      onComplete: () => note.rect.destroy()
    });
    
    // Red flash on calibration line
    this.calibrationLine.setStrokeStyle(4, 0xFF003C);
    this.time.delayedCall(150, () => {
      this.calibrationLine.setStrokeStyle(2, 0x00FFcc);
    });
  }

  update() {
    const store = useGameStore.getState();
    if (!store.isPlaying || store.isPaused) return;
    
    const currentAudioTime = synthInstance['ctx']?.currentTime ? synthInstance['ctx'].currentTime * 1000 : 0;
    const { height } = this.scale;
    const lineY = height - 100;

    for (let i = this.notes.length - 1; i >= 0; i--) {
      const note = this.notes[i];
      if (!note.hit) {
        // Calculate Y position based on time delta to target
        const timeToHit = note.targetTime - currentAudioTime;
        
        // Progress: 0 at start flag (reachTimeMs), 1 at calibration line
        const progress = 1 - (timeToHit / this.reachTimeMs);
        
        // Start Y = -50, End Y = lineY
        note.rect.y = Phaser.Math.Linear(-50, lineY, progress);

        // If it falls way past the line and wasn't hit
        if (timeToHit < -150) {
          this.registerMiss(note);
          this.notes.splice(i, 1);
        }
      } else if (!note.rect.active) {
        // Clean up from array if destroyed
         this.notes.splice(i, 1);
      }
    }
  }

  destroy() {
    if (this.unsubscribeStore) {
      this.unsubscribeStore();
    }
  }
}
// [CODE ADDITION END: MainScene with Pause and Reset Handling]
