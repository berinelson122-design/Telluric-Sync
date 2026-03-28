import React from 'react';

export const ScanlineOverlay: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden mix-blend-overlay opacity-20">
      <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px]" />
      <div className="absolute top-0 left-0 w-full h-[150%] animate-scanline bg-[linear-gradient(to_bottom,transparent_0%,rgba(224,86,253,0.1)_50%,transparent_100%)] opacity-30" />
    </div>
  );
};
