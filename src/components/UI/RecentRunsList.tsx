// [CODE ADDITION START: Recent Runs Scrollable List with CSV Export and Archive Reset]
import React, { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { 
  History, 
  Download, 
  Trash2, 
  Flame, 
  Check, 
  AlertTriangle, 
  Sparkles, 
  Monitor, 
  Smartphone,
  Radio
} from 'lucide-react';
import { MAX_RECENT_RUNS } from '../../types/session';

export const RecentRunsList: React.FC = () => {
  const { 
    recentRuns, 
    resetRecentRuns, 
    exportRecentRunsCSV, 
    recordSessionScore,
    bpm,
    isZenMode
  } = useGameStore();

  const [confirmErase, setConfirmErase] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const handleExport = () => {
    if (recentRuns.length === 0) return;
    const success = exportRecentRunsCSV();
    if (success) {
      setExportNotice('CSV EXPORTED');
      setTimeout(() => setExportNotice(null), 3000);
    }
  };

  const handleConfirmErase = () => {
    resetRecentRuns();
    setConfirmErase(false);
    setExportNotice('HISTORY FLUSHED');
    setTimeout(() => setExportNotice(null), 3000);
  };

  const handleQuickTestRun = () => {
    // Generate a high-energy test run for immediate verification
    const randomScore = Math.floor(1800 + Math.random() * 3200);
    const randomStreak = Math.floor(12 + Math.random() * 26);
    recordSessionScore({
      score: randomScore,
      maxStreak: randomStreak,
      bpm,
    });
  };

  const getRankBadgeStyle = (rank: string) => {
    switch (rank) {
      case 'VANGUARD':
        return 'border-[#FF003C] text-[#FF003C] bg-[#FF003C]/15 shadow-[0_0_8px_rgba(255,0,60,0.4)]';
      case 'OVERDRIVE':
        return 'border-[#FFAA00] text-[#FFAA00] bg-[#FFAA00]/15 shadow-[0_0_8px_rgba(255,170,0,0.3)]';
      case 'SYNAPSE ELITE':
        return 'border-[#00FFcc] text-[#00FFcc] bg-[#00FFcc]/15 shadow-[0_0_8px_rgba(0,255,204,0.3)]';
      case 'NEURAL OPERATOR':
        return 'border-[#E056FD] text-[#E056FD] bg-[#E056FD]/15 shadow-[0_0_8px_rgba(224,86,253,0.3)]';
      default:
        return 'border-zinc-700 text-zinc-400 bg-zinc-900/60';
    }
  };

  return (
    <div className="w-full bg-black/95 border-2 border-[#E056FD]/70 p-3.5 shadow-[0_0_30px_rgba(224,86,253,0.25)] relative font-mono text-xs select-none">
      {/* Corner Brackets */}
      <div className="absolute -top-1 -left-1 w-2.5 h-2.5 bg-[#FF003C]" />
      <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#E056FD]" />
      <div className="absolute -bottom-1 -left-1 w-2.5 h-2.5 bg-[#E056FD]" />
      <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-[#FF003C]" />

      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E056FD]/30 pb-2.5 mb-3">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-[#FF003C] animate-pulse" />
          <span className="font-black text-[#E056FD] tracking-widest uppercase text-xs sm:text-sm">
            RECENT RUNS // TELEMETRY ARCHIVE
          </span>
          <span className="text-[10px] text-zinc-500 border border-zinc-800 px-1.5 py-0.2 bg-zinc-950">
            [{recentRuns.length}/{MAX_RECENT_RUNS} SLOTS]
          </span>
          {isZenMode && (
            <span className="text-[9px] text-[#00FFcc] border border-[#00FFcc]/40 bg-[#00FFcc]/10 px-1.5 py-0.5 uppercase font-bold flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              ZEN: LOGGING MUTED
            </span>
          )}
        </div>

        {/* Action Controls: Export CSV & Erase History */}
        <div className="flex items-center gap-1.5">
          {exportNotice && (
            <span className="text-[10px] text-[#00FFcc] font-bold border border-[#00FFcc] px-2 py-0.5 bg-[#00FFcc]/10 animate-pulse flex items-center gap-1">
              <Check className="w-3 h-3" />
              {exportNotice}
            </span>
          )}

          {/* Export CSV Button */}
          <button
            type="button"
            id="export-recent-runs-csv-btn"
            onClick={handleExport}
            disabled={recentRuns.length === 0}
            className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold border transition-all cursor-pointer ${
              recentRuns.length > 0
                ? 'border-[#00FFcc] text-[#00FFcc] hover:bg-[#00FFcc]/15 shadow-[0_0_10px_rgba(0,255,204,0.3)] bg-black'
                : 'border-zinc-800 text-zinc-600 bg-zinc-950 cursor-not-allowed'
            }`}
            title={recentRuns.length > 0 ? 'Export Telemetry Archive to CSV' : 'No recorded runs to export'}
          >
            <Download className="w-3.5 h-3.5" />
            <span>EXPORT CSV</span>
          </button>

          {/* Erase / Reset Score History Button */}
          {!confirmErase ? (
            <button
              type="button"
              id="initiate-erase-history-btn"
              onClick={() => setConfirmErase(true)}
              disabled={recentRuns.length === 0}
              className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold border transition-all cursor-pointer ${
                recentRuns.length > 0
                  ? 'border-zinc-700 text-zinc-400 hover:border-[#FF003C] hover:text-[#FF003C] hover:bg-[#FF003C]/10 bg-black'
                  : 'border-zinc-800 text-zinc-600 bg-zinc-950 cursor-not-allowed'
              }`}
              title={recentRuns.length > 0 ? 'Erase All Recent Runs' : 'Score history is already empty'}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>ERASE</span>
            </button>
          ) : (
            <div className="flex items-center gap-1 bg-black border border-[#FF003C] p-0.5 animate-pulse">
              <span className="text-[9px] text-[#FF003C] font-bold px-1 flex items-center gap-0.5">
                <AlertTriangle className="w-3 h-3" />
                CONFIRM?
              </span>
              <button
                type="button"
                id="confirm-flush-history-btn"
                onClick={handleConfirmErase}
                className="bg-[#FF003C] text-black hover:bg-[#FF003C]/90 text-[9px] font-black px-1.5 py-0.5 uppercase cursor-pointer"
              >
                YES, ERASE
              </button>
              <button
                type="button"
                id="cancel-flush-history-btn"
                onClick={() => setConfirmErase(false)}
                className="bg-zinc-800 hover:bg-zinc-700 text-white text-[9px] font-bold px-1.5 py-0.5 uppercase cursor-pointer"
              >
                CANCEL
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Scrollable List Container (Max 5 Recent Sessions) */}
      <div className="max-h-48 sm:max-h-56 overflow-y-auto pr-1 space-y-2 divide-y-0 divide-zinc-900 scrollbar-thin scrollbar-thumb-[#FF003C] scrollbar-track-zinc-900">
        {recentRuns.length === 0 ? (
          <div className="border border-dashed border-zinc-800 p-4 text-center bg-black/60 flex flex-col items-center justify-center gap-2">
            <Radio className="w-5 h-5 text-zinc-600 animate-pulse" />
            <div className="text-zinc-500 font-bold uppercase tracking-wider text-[11px]">
              NO TELEMETRY LOGS RECORDED IN BUFFER
            </div>
            <div className="text-[9px] text-zinc-600 max-w-sm">
              Complete or pause a neural session to log the last 5 runs into local storage, or simulate a telemetry trace below.
            </div>
            <button
              type="button"
              id="simulate-telemetry-run-btn"
              onClick={handleQuickTestRun}
              className="mt-1 text-[10px] text-[#E056FD] hover:text-white border border-[#E056FD]/60 hover:border-[#E056FD] bg-black px-2.5 py-1 font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-[#00FFcc]" />
              <span>[ LOG SIMULATED RUN ]</span>
            </button>
          </div>
        ) : (
          recentRuns.map((run, index) => (
            <div
              key={run.id}
              className="border border-zinc-800 hover:border-[#E056FD]/60 bg-zinc-950/80 p-2.5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 relative group"
            >
              {/* Left Column: Index, Run ID, Rank, Track */}
              <div className="flex items-start gap-2.5">
                <div className="flex items-center justify-center w-6 h-6 border border-zinc-800 bg-black text-[#FF003C] font-black text-xs shrink-0">
                  #{index + 1}
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] font-black tracking-wider px-1.5 py-0.2 border uppercase ${getRankBadgeStyle(run.rank)}`}>
                      {run.rank}
                    </span>
                    <span className="text-white font-bold text-xs uppercase tracking-wider">
                      {run.trackTitle}
                    </span>
                    <span className="text-[9px] text-zinc-500 hidden sm:inline">
                      ({run.bpm} BPM)
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mt-1 text-[9px] text-zinc-500 font-mono">
                    <span className="text-[#E056FD] font-semibold">{run.id}</span>
                    <span>•</span>
                    <span>{run.formattedDate}</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Score & Streak */}
              <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 border-zinc-900 pt-1.5 sm:pt-0">
                <div className="flex items-center gap-1 text-[10px] text-zinc-400">
                  <Flame className="w-3.5 h-3.5 text-[#FF003C]" />
                  <span className="text-zinc-500">STREAK:</span>
                  <span className="font-bold text-white font-mono">{run.maxStreak} HITS</span>
                </div>

                <div className="flex flex-col items-end">
                  <div className="text-[8px] text-zinc-500 uppercase tracking-widest">
                    FINAL SCORE
                  </div>
                  <div className="text-base sm:text-lg font-black text-[#FF003C] font-mono tracking-wider drop-shadow-[0_0_8px_rgba(255,0,60,0.5)]">
                    {run.score.toString().padStart(6, '0')}
                    <span className="text-[9px] text-zinc-500 font-normal ml-1">PTS</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Device Calibration & Controls Reference */}
      <div className="mt-3 pt-2 border-t border-zinc-800 flex flex-wrap items-center justify-between text-[9px] text-zinc-500 gap-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-zinc-400">
            <Monitor className="w-3 h-3 text-[#00FFcc]" />
            <span>PC: [SPACE] STRIKE • [ESC] PAUSE</span>
          </div>
          <div className="flex items-center gap-1 text-zinc-400">
            <Smartphone className="w-3 h-3 text-[#FF003C]" />
            <span>MOBILE: TOUCH SCREEN CALIBRATION</span>
          </div>
        </div>

        {/* Bottom Right Watermark inside Component */}
        <div className="text-[#E056FD] font-mono text-[8px] tracking-widest opacity-40">
          ARCHITECT // VOID_WEAVER
        </div>
      </div>
    </div>
  );
};
// [CODE ADDITION END: Recent Runs Scrollable List with CSV Export and Archive Reset]
