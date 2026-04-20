import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Music } from 'lucide-react';
import { Track } from '../types';
import { motion } from 'motion/react';

const DUMMY_TRACKS: Track[] = [
  {
    id: '1',
    title: 'Neon Nights',
    artist: 'SynthWave Al',
    duration: 180,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    cover: 'https://picsum.photos/seed/neon/400/400',
  },
  {
    id: '2',
    title: 'Cyber Pulse',
    artist: 'NeuroLinker',
    duration: 210,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    cover: 'https://picsum.photos/seed/cyber/400/400',
  },
  {
    id: '3',
    title: 'Void Echoes',
    artist: 'DarkStar',
    duration: 155,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    cover: 'https://picsum.photos/seed/void/400/400',
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const currentTrack = DUMMY_TRACKS[currentTrackIndex];

  useEffect(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.play().catch(e => console.log("Audio play blocked by browser", e));
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration || 1;
      setProgress((current / duration) * 100);
    }
  };

  const handleTrackEnd = () => {
    skipNext();
  };

  const skipNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % DUMMY_TRACKS.length);
    setProgress(0);
  };

  const skipPrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + DUMMY_TRACKS.length) % DUMMY_TRACKS.length);
    setProgress(0);
  };

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  const currentTimeSeconds = (progress / 100) * currentTrack.duration;

  return (
    <div className="flex flex-col gap-6 h-full">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />

      {/* Playlist Section */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 flex-grow">
        <h3 className="text-[10px] uppercase text-slate-400 font-bold tracking-[0.2em] mb-4 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span> AI Audio Stream
        </h3>
        <div className="space-y-2">
          {DUMMY_TRACKS.map((track, index) => {
            const isActive = index === currentTrackIndex;
            return (
              <button
                key={track.id}
                onClick={() => {
                  setCurrentTrackIndex(index);
                  if (!isPlaying) setIsPlaying(true);
                }}
                className={`w-full text-left p-3 rounded-xl flex items-center gap-4 transition-all ${
                  isActive 
                    ? 'bg-cyan-500/10 border border-cyan-500/20' 
                    : 'hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  isActive ? 'bg-cyan-500/20' : 'bg-slate-800 text-slate-600 font-digital text-[10px]'
                }`}>
                  {isActive ? (
                    <div className="flex gap-1 items-end h-4">
                      <motion.div animate={{ height: [4, 12, 4] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-1 bg-cyan-400" />
                      <motion.div animate={{ height: [8, 16, 8] }} transition={{ repeat: Infinity, duration: 0.3 }} className="w-1 bg-cyan-400" />
                      <motion.div animate={{ height: [6, 10, 6] }} transition={{ repeat: Infinity, duration: 0.4 }} className="w-1 bg-cyan-400" />
                    </div>
                  ) : (
                    `0${index + 1}`
                  )}
                </div>
                <div className="flex-grow min-w-0">
                  <div className={`text-sm font-bold truncate ${isActive ? 'text-cyan-400' : 'text-slate-200'}`}>
                    {track.title}
                  </div>
                  <div className="text-[9px] text-slate-500 uppercase font-mono truncate">
                    {track.artist} // {formatTime(track.duration)}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Playback Controls Section */}
      <div className="bg-gradient-to-br from-fuchsia-500/10 to-indigo-500/10 border border-fuchsia-500/20 rounded-3xl p-6">
        <div className="w-full h-1 bg-slate-800 rounded-full mb-6 overflow-hidden relative">
          <motion.div 
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-cyan-400 to-fuchsia-500 shadow-[0_0_8px_rgba(34,211,238,0.5)]"
            animate={{ width: `${progress}%` }}
            transition={{ type: 'spring', bounce: 0, duration: 0.2 }}
          />
        </div>
        <div className="flex justify-between items-center text-slate-400">
          <button onClick={skipPrev} className="hover:text-white transition-colors">
            <SkipBack size={24} />
          </button>
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-14 h-14 bg-white text-black rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95 transition-all"
          >
            {isPlaying ? <Pause fill="currentColor" size={28} /> : <Play fill="currentColor" size={28} className="translate-x-0.5" />}
          </button>
          <button onClick={skipNext} className="hover:text-white transition-colors">
            <SkipForward size={24} />
          </button>
        </div>
        <div className="mt-4 flex justify-between text-[10px] text-slate-600 font-mono tracking-widest uppercase">
          <span>{formatTime(currentTimeSeconds)}</span>
          <div className="flex items-center gap-1">
             <Volume2 size={10} />
             <span>80%</span>
          </div>
          <span>{formatTime(currentTrack.duration)}</span>
        </div>
      </div>
    </div>
  );
}
