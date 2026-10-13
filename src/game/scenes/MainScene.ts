// [CODE ADDITION START: MainScene with Touch Sensitivity Hit-Box Threshold and Pause Handling]
import Phaser from 'phaser';
import { useGameStore } from '../../store/useGameStore';
import { useInputStore } from '../../store/useInputStore';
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
  private hitboxZoneGraphics!: Phaser.GameObjects.Graphics;
  private reachTimeMs: number = 2000; // time it takes to fall
  private unsubscribeStore?: () => void;
  private unsubscribeInputStore?: () => void;
  private globalTouchListener?: (e: PointerEvent | TouchEvent) => void;

  constructor() {
    super('MainScene');
  }

  create() {
    const { width, height } = this.scale;

    // Draw scrolling grid background via simple lines (optimization: use Render Texture or Group instead of full shader for sub-5ms latency)
    this.createGrid(width, height);

    // Hit-Box Threshold Detection Zone (Mobile & Touch Calibration Visualizer)
    const lineY = height - 100;
    this.hitboxZoneGraphics = this.add.graphics();
    this.drawHitboxThresholdZone(width, lineY);

    // Calibration Line
    this.calibrationLine = this.add.line(0, 0, 0, lineY, width, lineY, 0x00FFcc)
      .setOrigin(0, 0)
      .setLineWidth(2)
      .setAlpha(0.8);

    // Listen for inputs
    const spaceKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    spaceKey?.on('down', () => this.handleInput(), this);
    
    // Fallback tap/click for mobile and mouse pointers
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => this.handleInput(pointer), this);

    // Global mobile touchscreen tap-anywhere event listener to fix touch interactivity
    this.globalTouchListener = (e: PointerEvent | TouchEvent) => {
      const state = useGameStore.getState();
      if (!state.isPlaying || state.isPaused) return;

      const clientX = 'clientX' in e ? (e as PointerEvent).clientX : (e as TouchEvent).touches[0]?.clientX || window.innerWidth / 2;
      const clientY = 'clientY' in e ? (e as PointerEvent).clientY : (e as TouchEvent).touches[0]?.clientY || window.innerHeight / 2;

      const fakePointer = {
        x: clientX,
        y: clientY,
        wasTouch: true,
        event: e
      } as unknown as Phaser.Input.Pointer;

      this.handleInput(fakePointer);
    };

    window.addEventListener('pointerdown', this.globalTouchListener);
    window.addEventListener('touchstart', this.globalTouchListener);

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

    // Subscribe to touch sensitivity changes to dynamically redraw threshold visualizer
    this.unsubscribeInputStore = useInputStore.subscribe(() => {
      const { width: currentW, height: currentH } = this.scale;
      this.drawHitboxThresholdZone(currentW, currentH - 100);
    });
  }

  private drawHitboxThresholdZone(width: number, lineY: number) {
    if (!this.hitboxZoneGraphics) return;
    this.hitboxZoneGraphics.clear();

    const inputState = useInputStore.getState();
    const sensitivity = inputState.touchSensitivity || 100;
    const multiplier = sensitivity / 100;

    // Scale hit-box threshold band height based on sensitivity (15px to 45px)
    const bandHalfHeight = Math.round(15 * multiplier);
    const laneWidth = 260;
    const laneX = (width / 2) - (laneWidth / 2);

    // Translucent detection threshold rectangle
    this.hitboxZoneGraphics.fillStyle(0x00FFcc, 0.06);
    this.hitboxZoneGraphics.fillRect(laneX, lineY - bandHalfHeight, laneWidth, bandHalfHeight * 2);

    // Precision boundary brackets
    this.hitboxZoneGraphics.lineStyle(1, 0xE056FD, 0.35);
    this.hitboxZoneGraphics.strokeRect(laneX, lineY - bandHalfHeight, laneWidth, bandHalfHeight * 2);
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
    const state = useGameStore.getState();
    const currentTrack = state.tracks.find((t) => t.id === state.selectedTrackId) || state.tracks[0];
    let gridColor = 0xE056FD; // Default Red-Violet
    if (currentTrack) {
      if (currentTrack.bpm >= 140 || currentTrack.subgenre.toLowerCase().includes('cyber') || currentTrack.subgenre.toLowerCase().includes('hard')) {
        gridColor = 0xFF003C; // Deep Crimson for high-bpm / aggressive tracks
      } else if (currentTrack.bpm <= 110 || currentTrack.subgenre.toLowerCase().includes('ambient') || currentTrack.subgenre.toLowerCase().includes('chill')) {
        gridColor = 0x00FFcc; // Electric Cyan for chilled tracks
      }
    }

    const gridGraphics = this.add.graphics();
    gridGraphics.lineStyle(1, gridColor, 0.15);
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

  // [CODE ADDITION START: Latency-Compensated Input Evaluation and Tactile Haptic Triggering]
  private handleInput(pointer?: Phaser.Input.Pointer) {
    const store = useGameStore.getState();
    if (!store.isPlaying || store.isPaused) return;

    // Dispatch realtime input pin telemetry
    const inputStore = useInputStore.getState();
    inputStore.setCommand('ACTION', true);
    setTimeout(() => {
      useInputStore.getState().setCommand('ACTION', false);
    }, 90);

    // Touch device detection
    if (pointer && (pointer.wasTouch || (pointer.event && ('touches' in pointer.event || (pointer.event as PointerEvent).pointerType === 'touch')))) {
      inputStore.setDevice('MOBILE');
    }

    // Touch feedback ripple
    if (pointer && inputStore.touchVisualsEnabled) {
      this.createTouchFeedbackRipple(pointer.x, pointer.y);
    }

    const currentAudioTime = synthInstance['ctx']?.currentTime ? synthInstance['ctx'].currentTime * 1000 : 0;
    // Hardware Latency Offset Compensation:
    // Positive offset compensates for device audio latency / Bluetooth buffer delays
    const latencyOffset = inputStore.audioLatencyOffsetMs || 0;
    const effectiveAudioTime = currentAudioTime - latencyOffset;
    
    // Find the closest unhit note
    let closestNote: NoteData | null = null;
    let minDelta = Infinity;

    for (const note of this.notes) {
      if (!note.hit) {
        const delta = Math.abs(note.targetTime - effectiveAudioTime);
        if (delta < minDelta) {
          minDelta = delta;
          closestNote = note;
        }
      }
    }

    if (closestNote) {
      // Hit-Box Detection Threshold calculation:
      // Multiplier applies to mobile touch inputs and touch-calibrated devices.
      const multiplier = inputStore.getHitBoxMultiplier ? inputStore.getHitBoxMultiplier() : (inputStore.touchSensitivity / 100);
      
      const PERFECT_WINDOW = 50 * multiplier;  // Baseline: ±50ms
      const GOOD_WINDOW = 120 * multiplier;    // Baseline: ±120ms
      const EARLY_MISS_WINDOW = 200 * multiplier; // Punish early spam
      
      if (minDelta <= PERFECT_WINDOW) {
        this.registerHit(closestNote, 'PERFECT');
      } else if (minDelta <= GOOD_WINDOW) {
        this.registerHit(closestNote, 'GOOD');
      } else if (minDelta <= EARLY_MISS_WINDOW) {
        // Punish early tapping heavily
        this.registerMiss(closestNote);
      } else {
        // Tap fired outside note windows
        inputStore.triggerHaptic('TAP');
      }
    } else {
      inputStore.triggerHaptic('TAP');
    }
  }

  private createTouchFeedbackRipple(x: number, y: number) {
    // 1. Concentric Cyan Core
    const innerCircle = this.add.circle(x, y, 8, 0x00FFcc, 0.7);
    innerCircle.setStrokeStyle(2, 0x00FFcc);

    // 2. Red-Violet Middle Shockwave
    const midRing = this.add.circle(x, y, 14, 0xE056FD, 0.4);
    midRing.setStrokeStyle(2.5, 0xE056FD);

    // 3. Cyber-Red Outer Alert Perimeter
    const outerRing = this.add.circle(x, y, 20, 0xFF003C, 0);
    outerRing.setStrokeStyle(1.8, 0xFF003C, 0.85);

    this.tweens.add({
      targets: innerCircle,
      radius: 28,
      alpha: 0,
      duration: 180,
      ease: 'Cubic.easeOut',
      onComplete: () => innerCircle.destroy()
    });

    this.tweens.add({
      targets: midRing,
      radius: 52,
      alpha: 0,
      duration: 230,
      ease: 'Cubic.easeOut',
      onComplete: () => midRing.destroy()
    });

    this.tweens.add({
      targets: outerRing,
      radius: 72,
      alpha: 0,
      duration: 270,
      ease: 'Cubic.easeOut',
      onComplete: () => outerRing.destroy()
    });
  }

  private registerHit(note: NoteData, rating: 'PERFECT' | 'GOOD') {
    note.hit = true;
    useGameStore.getState().addScore(100, rating);
    
    // Physical Tactile Haptic Vibration Feedback
    useInputStore.getState().triggerHaptic(rating);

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
    
    // Urgent Double-Pulse Stutter Haptic
    useInputStore.getState().triggerHaptic('MISS');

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
  // [CODE ADDITION END: Latency-Compensated Input Evaluation and Tactile Haptic Triggering]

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
    if (this.unsubscribeInputStore) {
      this.unsubscribeInputStore();
    }
    if (this.globalTouchListener) {
      window.removeEventListener('pointerdown', this.globalTouchListener);
      window.removeEventListener('touchstart', this.globalTouchListener);
    }
  }
}
// [CODE ADDITION END: MainScene with Touch Sensitivity Hit-Box Threshold and Pause Handling]

