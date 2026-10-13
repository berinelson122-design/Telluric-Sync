# Implementation Plan - Auto-Difficulty, Song Mood Grid Colors & Mobile Touch Controls

## User Requests Addressed
1. **Auto-Difficulty Toggle**: Dynamic BPM and note spawn rate shifts (+/- 10% moderate adjustments) based on user's recent hit accuracy performance.
2. **Procedural Grid Colors based on Song Mood**: Dynamic background grid color themes (Deep Crimson for high BPM, Electric Cyan for chilled tracks, Red-Violet for balanced tracks) using Phaser/WebGL scene properties.
3. **Touchscreen Gameplay Control Fix**: Floating touch gestures and tap-anywhere / column-split touch zones on mobile that correctly interact with the game and trigger lane hits + touch ripple effects during gameplay.

## Proposed Changes

### 1. Game Store (`src/store/useGameStore.ts`)
- Add `isAutoDifficultyEnabled: boolean` and `toggleAutoDifficulty()`.
- Add performance tracking (sliding window of hit accuracy or average accuracy) to dynamically adjust BPM (`setBPM` or pitch/speed multiplier) during gameplay.
- Add song mood color theme state (`gridMoodColor`) derived from selected track BPM / subgenre.

### 2. Phaser Game Scene & Container (`src/components/game/PhaserContainer.tsx` or GameScene)
- Fix mobile touchscreen interactivity: listen for pointerdown / touchstart events across the entire canvas / screen, mapping X coordinates to 4 lanes (0, 1, 2, 3) or trigger tap zones.
- Update background grid colors dynamically based on track mood / BPM.
- Implement Auto-Difficulty tick logic updating note spawn speed and synth/track tempo adaptively based on recent accuracy.

### 3. UI Controls (`src/components/UI/ControlSettings.tsx` & Game HUD)
- Add "Auto-Difficulty (+/- 10% dynamic)" toggle switch in Control Settings and HUD.
- Ensure touch input feedback is clearly visible and responsive.

## Verification Plan
- Compile applet with `compile_applet`.
- Lint with `lint_applet`.
- Verify mobile touch interaction and Auto-Difficulty responsiveness.
