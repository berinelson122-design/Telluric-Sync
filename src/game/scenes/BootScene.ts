import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    // Generate simple particle texture dynamically
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0xE056FD, 1);
    graphics.fillRect(0, 0, 4, 4);
    graphics.generateTexture('glitch-particle', 4, 4);
  }

  create() {
    this.scene.start('MainScene');
  }
}
