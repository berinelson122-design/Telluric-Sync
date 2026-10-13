// [CODE ADDITION START: CRT Distortion and Color Aberration Screen Overlay]
import React from 'react';
import { useGameStore } from '../../store/useGameStore';

export const CRTEffectOverlay: React.FC = () => {
  const { isCrtEnabled } = useGameStore();

  if (!isCrtEnabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-45 overflow-hidden select-none">
      {/* 1. CRT Barrel Distortion Vignette & Glass Shadow */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(0,0,0,0.4) 85%, rgba(0,0,0,0.85) 100%)',
          boxShadow: 'inset 0 0 100px rgba(0, 0, 0, 0.9), inset 0 0 20px rgba(224, 86, 253, 0.15)',
        }}
      />

      {/* 2. Color Aberration Fringe Layer */}
      <div 
        className="absolute inset-0 mix-blend-screen opacity-25"
        style={{
          background: 'linear-gradient(90deg, rgba(255, 0, 60, 0.12) 0%, rgba(0, 255, 204, 0.12) 100%)',
        }}
      />

      {/* 3. RGB Phosphor Subpixel Grid Lines */}
      <div 
        className="absolute inset-0 opacity-15"
        style={{
          backgroundImage: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.65) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))',
          backgroundSize: '100% 3px, 3px 100%',
        }}
      />

      {/* 4. Cathode Tube Flicker */}
      <div className="absolute inset-0 bg-white/1 animate-flicker pointer-events-none" />

      {/* 5. Retro Monitor Glass Corner Highlights */}
      <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-[#E056FD]/30 rounded-tl-lg" />
      <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-[#FF003C]/30 rounded-tr-lg" />
      <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-[#E056FD]/30 rounded-bl-lg" />
      <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-[#FF003C]/30 rounded-br-lg" />
    </div>
  );
};
// [CODE ADDITION END: CRT Distortion and Color Aberration Screen Overlay]
