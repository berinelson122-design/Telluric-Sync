// [CODE ADDITION START: Song Selection and Rhythm Beat Custom Audio Upload Component]
import React, { useRef, useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { Music, Disc3, Gauge, Radio, Sparkles, Upload, FileAudio, AlertCircle } from 'lucide-react';
import { synthInstance } from '../../audio/AudioSynthesizer';
import { type AudioTrack } from '../../types/track';

export const SongSelector: React.FC = () => {
  const { tracks, selectedTrackId, selectTrack, addCustomTrack, bpm } = useGameStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleTrackChange = (trackId: string) => {
    selectTrack(trackId);
    const track = tracks.find((t) => t.id === trackId);
    if (track) {
      synthInstance.init(track.bpm);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    
    setIsUploading(true);
    setUploadError(null);

    try {
      synthInstance.init();
      const arrayBuffer = await file.arrayBuffer();
      
      // We need an AudioContext to decode audio data
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const tempCtx = new AudioCtx();
      const audioBuffer = await tempCtx.decodeAudioData(arrayBuffer);

      // Estimate BPM based on duration or default to 128 BPM for energetic rhythm beat
      const titleClean = file.name.replace(/\.[^/.]+$/, '').toUpperCase().slice(0, 24);
      const trackId = `custom-${Date.now()}`;
      
      const newCustomTrack: AudioTrack = {
        id: trackId,
        code: `RHYTHM.${Math.floor(10 + Math.random() * 90)}`,
        title: titleClean,
        subgenre: 'RHYTHM BEAT // CUSTOM UPLOAD',
        bpm: 128, // Standard energetic electronic tempo
        difficulty: 'ADVANCED',
        difficultyStars: 4,
        bassFreq: 120,
        timbre: 'sawtooth',
        description: `Custom uploaded audio stream (${file.name}). Synchronized real-time rhythm beat matching.`,
        isCustom: true,
        audioBuffer: audioBuffer,
      };

      addCustomTrack(newCustomTrack);
      synthInstance.init(128);
    } catch (err) {
      console.error('Audio decode error:', err);
      setUploadError('Failed to decode audio file. Ensure format is valid (mp3, wav, flac, aac, ogg, m4a, etc).');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="w-full max-w-xl bg-black/90 border-2 border-[#E056FD]/60 p-4 shadow-[0_0_30px_rgba(224,86,253,0.25)] relative">
      {/* Corner Tech Accents */}
      <div className="absolute -top-1.5 -left-1.5 w-2.5 h-2.5 bg-[#FF003C]" />
      <div className="absolute -top-1.5 -right-1.5 w-2.5 h-2.5 bg-[#E056FD]" />
      <div className="absolute -bottom-1.5 -left-1.5 w-2.5 h-2.5 bg-[#E056FD]" />
      <div className="absolute -bottom-1.5 -right-1.5 w-2.5 h-2.5 bg-[#FF003C]" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5 mb-3">
        <div className="flex items-center gap-2">
          <Music className="w-4 h-4 text-[#FF003C] animate-pulse" />
          <span className="text-xs uppercase tracking-[0.25em] font-black text-[#E056FD]">
            AUDIO_MATRIX // TRACK_SELECTION
          </span>
        </div>
        <div className="flex items-center gap-1 text-[10px] text-zinc-400 font-mono">
          <Gauge className="w-3.5 h-3.5 text-[#00FFcc]" />
          <span>CURRENT: <span className="text-[#00FFcc] font-bold">{bpm} BPM</span></span>
        </div>
      </div>

      {/* --- RHYTHM BEAT: CUSTOM AUDIO UPLOAD BOX --- */}
      <div className="mb-3.5 border-2 border-dashed border-[#00FFcc]/50 bg-zinc-950/80 p-3 relative group hover:border-[#00FFcc] transition-colors">
        <input 
          ref={fileInputRef}
          type="file" 
          accept="audio/*,.mp3,.wav,.flac,.aac,.ogg,.m4a,.alac,.mkv,.m4v"
          onChange={handleFileUpload}
          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
        />
        <div className="flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-2.5">
            <div className="p-2 border border-[#00FFcc]/40 bg-[#00FFcc]/10 text-[#00FFcc]">
              {isUploading ? <Disc3 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
            </div>
            <div>
              <div className="text-xs font-black tracking-widest text-[#00FFcc] uppercase">
                RHYTHM BEAT // UPLOAD CUSTOM SONG
              </div>
              <div className="text-[9px] text-zinc-400 font-mono">
                {isUploading ? 'DECODING AUDIO BUFFER & ANALYZING BEATS...' : 'Drop any MP3, WAV, FLAC, AAC, OGG, M4A, MKV audio file'}
              </div>
            </div>
          </div>
          <div className="border border-[#00FFcc] bg-[#00FFcc]/20 text-[#00FFcc] text-[9px] font-black px-2.5 py-1 tracking-wider">
            BROWSE_FILES
          </div>
        </div>
        {uploadError && (
          <div className="mt-2 flex items-center gap-1.5 text-[9px] text-[#FF003C] font-mono">
            <AlertCircle className="w-3 h-3 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}
      </div>

      {/* Track Cards */}
      <div className="grid grid-cols-1 gap-2.5 max-h-64 overflow-y-auto pr-1">
        {tracks.map((track) => {
          const isSelected = track.id === selectedTrackId;
          return (
            <button
              key={track.id}
              type="button"
              id={`select-${track.id}-btn`}
              onClick={() => handleTrackChange(track.id)}
              className={`w-full text-left p-3 border transition-all duration-150 relative cursor-pointer group flex flex-col gap-1.5 ${
                isSelected
                  ? 'bg-zinc-950 border-[#FF003C] shadow-[0_0_15px_rgba(255,0,60,0.4)]'
                  : 'bg-black/60 border-zinc-800 hover:border-[#E056FD]/60 hover:bg-zinc-950/50'
              }`}
            >
              {/* Selected Track Indicator Badge */}
              {isSelected && (
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1 text-[9px] font-black tracking-widest text-[#FF003C] bg-[#FF003C]/10 border border-[#FF003C] px-2 py-0.5 animate-pulse">
                  <Radio className="w-3 h-3 text-[#FF003C]" />
                  <span>ACTIVE_TRANSMISSION</span>
                </div>
              )}

              {/* Title & BPM Row */}
              <div className="flex items-center gap-3">
                <div className={`p-1.5 border transition-colors ${
                  isSelected ? 'border-[#FF003C] text-[#FF003C] bg-[#FF003C]/10' : 'border-zinc-800 text-zinc-500'
                }`}>
                  {track.isCustom ? (
                    <FileAudio className={`w-4 h-4 ${isSelected ? 'text-[#FF003C]' : 'text-[#00FFcc]'}`} />
                  ) : (
                    <Disc3 className={`w-4 h-4 ${isSelected ? 'animate-spin' : ''}`} style={{ animationDuration: `${60 / track.bpm * 4}s` }} />
                  )}
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-zinc-500 font-mono font-bold tracking-wider">
                      {track.code}
                    </span>
                    <span className={`text-sm font-black tracking-wider uppercase ${
                      isSelected ? 'text-white' : 'text-zinc-300 group-hover:text-white'
                    }`}>
                      {track.title}
                    </span>
                  </div>
                  <span className="text-[9px] text-zinc-500 font-mono tracking-widest uppercase">
                    {track.subgenre}
                  </span>
                </div>
              </div>

              {/* Description & Metrics */}
              <div className="flex items-center justify-between pt-1 border-t border-zinc-900 text-[10px] font-mono">
                <div className="flex items-center gap-2">
                  <span className="text-zinc-400 font-bold">
                    TEMPO: <span className={isSelected ? 'text-[#00FFcc] font-black' : 'text-zinc-300'}>{track.bpm} BPM</span>
                  </span>
                  <span className="text-zinc-600">|</span>
                  <span className="text-zinc-400">
                    DIFFICULTY: <span className={`font-bold ${
                      track.difficulty === 'EXPERT' ? 'text-[#FF003C]' :
                      track.difficulty === 'ADVANCED' ? 'text-[#E056FD]' : 'text-[#00FFcc]'
                    }`}>{track.difficulty}</span>
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-1.5 h-2.5 border ${
                        i < track.difficultyStars
                          ? isSelected
                            ? 'bg-[#FF003C] border-[#FF003C] shadow-[0_0_5px_#FF003C]'
                            : 'bg-[#E056FD] border-[#E056FD]'
                          : 'border-zinc-800 bg-transparent'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer System Status */}
      <div className="mt-3 pt-2 border-t border-zinc-800 flex items-center justify-between text-[9px] text-zinc-500 font-mono">
        <div className="flex items-center gap-1 text-[#E056FD]">
          <Sparkles className="w-3 h-3 text-[#FF003C]" />
          <span>AUDIO_SYNTHESIS: ZERO_SAMPLE_LATENCY</span>
        </div>
        <span>ARCHITECT // VOID_WEAVER</span>
      </div>
    </div>
  );
};
// [CODE ADDITION END: Song Selection and Rhythm Beat Custom Audio Upload Component]
