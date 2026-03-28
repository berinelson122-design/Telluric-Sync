import React from 'react';
import { Activity } from 'lucide-react';

export const TopBar: React.FC = () => {
  return (
    <div className="fixed top-0 left-0 w-full h-12 bg-black/80 backdrop-blur-md border-b-2 border-[#E056FD]/30 z-40 flex items-center justify-between px-6 px-4 pointer-events-none">
      <div className="flex items-center gap-3">
        <Activity className="text-[#FF003C] w-5 h-5 animate-pulse" />
        <span className="font-mono font-bold text-[#E056FD] tracking-widest text-sm">TELLURIC_SYNC</span>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-[10px] text-gray-500 font-mono tracking-widest">
          SYS.OS.APPLE_SILICON_READY
        </div>
      </div>
    </div>
  );
};
