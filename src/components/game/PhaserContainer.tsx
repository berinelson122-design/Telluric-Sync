import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { BootScene } from '../../game/scenes/BootScene';
import { MainScene } from '../../game/scenes/MainScene';

export const PhaserContainer: React.FC = () => {
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (!gameRef.current) {
      const config: Phaser.Types.Core.GameConfig = {
        type: Phaser.WEBGL, // Force WebGL for performance
        width: window.innerWidth,
        height: window.innerHeight,
        parent: 'phaser-container',
        transparent: true,
        physics: {
          default: 'arcade',
          arcade: { debug: false }
        },
        fps: { target: 60, forceSetTimeOut: true }, // Optimized for Apple Silicon refresh rates
        scene: [BootScene, MainScene],
        scale: {
          mode: Phaser.Scale.RESIZE,
          autoCenter: Phaser.Scale.CENTER_BOTH
        }
      };
      
      gameRef.current = new Phaser.Game(config);
    }

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  return <div id="phaser-container" className="absolute inset-0 z-0 pointer-events-auto" />;
};
