import { useEffect } from 'react';
import { PhaserContainer } from './components/game/PhaserContainer';
import { HUD } from './components/game/HUD';
import { TopBar } from './components/layout/TopBar';
import { ScanlineOverlay } from './components/layout/ScanlineOverlay';
import { Watermark } from './components/layout/Watermark';
import { useGameStore } from './store/useGameStore';
import { synthInstance } from './audio/AudioSynthesizer';

function App() {
  const { gameStarted, startGame, bpm } = useGameStore();

  const handleStart = () => {
    synthInstance.start(bpm);
    startGame();
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!gameStarted && e.code === 'Space') {
        handleStart();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [gameStarted]);

  return (
    <div className="relative w-screen h-screen bg-black overflow-hidden font-mono text-white select-none">
      <ScanlineOverlay />
      <TopBar />
      <Watermark />
      
      {/* Phaser Canvas */}
      <PhaserContainer />
      
      {/* Dynamic UI Wrapper */}
      <div className="absolute inset-x-0 inset-y-12">
        {gameStarted ? (
          <HUD />
        ) : (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm pointer-events-auto">
            <h1 className="text-6xl font-black tracking-[0.2em] text-[#E056FD] drop-shadow-[0_0_15px_rgba(224,86,253,0.8)] mb-4 uppercase italic">
              Telluric_Sync
            </h1>
            <p className="text-[#FF003C] animate-pulse uppercase tracking-widest text-lg font-bold">
              [ PRESS SPACE or TAP to INITIATE ]
            </p>
            
            {/* Start Overlay Button Area */}
            <div className="absolute inset-0 cursor-pointer" onClick={handleStart} aria-label="Start Game" />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
