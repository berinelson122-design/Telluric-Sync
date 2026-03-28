import React from 'react';

export const Watermark: React.FC = () => {
  return (
    <div className="fixed bottom-4 right-4 z-50 pointer-events-none opacity-40 select-none">
      <div className="text-[10px] font-mono tracking-widest text-[#E056FD] border border-[#E056FD] px-2 py-1 bg-black/50 backdrop-blur-sm">
        ARCHITECT // VOID_WEAVER
      </div>
    </div>
  );
};
