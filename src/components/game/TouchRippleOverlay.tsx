// [CODE ADDITION START: Full-Screen Multi-Touch Visual Ripple Rings Engine]
import React, { useEffect, useRef } from 'react';
import { useInputStore } from '../../store/useInputStore';

/**
 * ARCHITECT // VOID_WEAVER
 * PROTOCOL: FULL_SCREEN_CAPACITIVE_TOUCH_RIPPLE_ENGINE
 * HARDWARE: 120HZ_PROMOTION_APPLE_M2_OPTIMIZED
 */

interface RippleWave {
  x: number;
  y: number;
  startTime: number;
  duration: number; // ms
  maxRadius: number;
  colorCore: string;
  colorWave: string;
  colorEdge: string;
}

export const TouchRippleOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wavesRef = useRef<RippleWave[]>([]);
  const animFrameIdRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high-DPI retina display
    const handleResize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const onPointerDown = (e: PointerEvent) => {
      // Check if touch visuals enabled in input store
      const inputStore = useInputStore.getState();
      if (!inputStore.touchVisualsEnabled) return;

      // Register device as mobile if touch event
      if (e.pointerType === 'touch') {
        inputStore.setDevice('MOBILE');
      }

      // Add new concentric ripple shockwave
      wavesRef.current.push({
        x: e.clientX,
        y: e.clientY,
        startTime: performance.now(),
        duration: 260, // 260ms expand and fade
        maxRadius: 70,
        colorCore: '#00FFcc',
        colorWave: '#E056FD',
        colorEdge: '#FF003C'
      });
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    // Ultra low-latency Canvas Render Loop via requestAnimationFrame
    const render = (time: number) => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      const activeWaves: RippleWave[] = [];

      for (let i = 0; i < wavesRef.current.length; i++) {
        const wave = wavesRef.current[i];
        const elapsed = time - wave.startTime;
        const progress = Math.min(1, elapsed / wave.duration);

        if (progress < 1) {
          activeWaves.push(wave);

          // Ease out cubic
          const easeOut = 1 - Math.pow(1 - progress, 3);
          const currentRadius = 8 + (wave.maxRadius - 8) * easeOut;
          const alpha = 1 - progress;

          ctx.save();

          // 1. Core Cyan ring
          ctx.beginPath();
          ctx.arc(wave.x, wave.y, currentRadius * 0.45, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(0, 255, 204, ${alpha * 0.9})`;
          ctx.lineWidth = 2.5 * (1 - progress * 0.5);
          ctx.shadowColor = '#00FFcc';
          ctx.shadowBlur = 8 * alpha;
          ctx.stroke();

          // 2. Primary Red-Violet shockwave ring
          ctx.beginPath();
          ctx.arc(wave.x, wave.y, currentRadius * 0.75, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(224, 86, 253, ${alpha * 0.8})`;
          ctx.lineWidth = 3.0 * (1 - progress * 0.6);
          ctx.shadowColor = '#E056FD';
          ctx.shadowBlur = 12 * alpha;
          ctx.stroke();

          // 3. Cyber-Red Outer alert edge ring
          ctx.beginPath();
          ctx.arc(wave.x, wave.y, currentRadius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 0, 60, ${alpha * 0.85})`;
          ctx.lineWidth = 1.8 * (1 - progress * 0.5);
          ctx.shadowColor = '#FF003C';
          ctx.shadowBlur = 10 * alpha;
          ctx.stroke();

          // Micro center contact flash
          if (progress < 0.35) {
            const flashAlpha = (1 - progress / 0.35) * 0.8;
            ctx.beginPath();
            ctx.arc(wave.x, wave.y, 4, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
            ctx.fill();
          }

          ctx.restore();
        }
      }

      wavesRef.current = activeWaves;
      animFrameIdRef.current = requestAnimationFrame(render);
    };

    animFrameIdRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointerdown', onPointerDown);
      if (animFrameIdRef.current !== null) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="telluric-touch-ripple-canvas"
      className="absolute inset-0 z-30 pointer-events-none select-none"
      style={{ width: '100vw', height: '100vh' }}
      aria-hidden="true"
    />
  );
};
// [CODE ADDITION END: Full-Screen Multi-Touch Visual Ripple Rings Engine]
