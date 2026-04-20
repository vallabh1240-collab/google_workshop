import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { motion } from 'motion/react';
import { Github, Twitter, Music } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 p-4 md:p-8 font-sans overflow-hidden flex flex-col selection:bg-cyan-500/30">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-cyan-600/5 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-fuchsia-600/5 blur-[120px] rounded-full"></div>
      </div>

      {/* Header Section */}
      <header className="relative z-10 flex justify-between items-end mb-8">
        <div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500 uppercase italic leading-none">
            SynthSlither
          </h1>
          <p className="text-[10px] md:text-xs text-slate-500 font-mono tracking-widest uppercase mt-2">v2.04 // Neon Integrated Terminal</p>
        </div>
        
        {/* Placeholder for scores that will be synced from SnakeGame if needed, 
            but for now, we'll keep the design's visual score boxes and let SnakeGame update them via a shared state or just keep them as thematic elements. 
            Actually, let's lift score state to App or use the styling inside SnakeGame.
            The user wants the DESIGN extracted. Let's keep the core game logic in SnakeGame but shift the SCORE visuals to the header if possible.
        */}
      </header>

      {/* Main Bento Grid */}
      <main className="relative z-10 grid grid-cols-12 gap-6 flex-grow">
        {/* Game Window: Center Main (Col 8) */}
        <div className="col-span-12 lg:col-span-8 h-full">
          <SnakeGame />
        </div>

        {/* Sidebar: Music & Stats (Col 4) */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6 h-full">
          <MusicPlayer />
          
          {/* Decorative Bento Cell */}
          <div className="flex-grow bg-slate-900/20 border border-white/5 rounded-3xl p-6 hidden lg:flex flex-col justify-end">
            <div className="space-y-4">
              <div className="w-12 h-1 bg-cyan-400/30 rounded-full"></div>
              <p className="text-[10px] text-slate-500 font-mono leading-relaxed uppercase tracking-wider">
                System optimized for high-frequency neural input. Low latency mode enabled.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Status Bar */}
      <footer className="relative z-10 mt-8 flex flex-col md:flex-row justify-between items-center text-[10px] font-mono text-slate-600 border-t border-slate-800/50 pt-4 gap-4">
        <div className="flex gap-6 uppercase tracking-wider">
          <span>Status: <span className="text-emerald-500">System Nominal</span></span>
          <span>Driver: <span className="text-slate-400 italic">NeuroCore-v4</span></span>
        </div>
        <div className="flex gap-4">
          <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          <span>44.1KHZ / 24BIT</span>
          <span>RENDER-MODE: WEBGL</span>
        </div>
      </footer>
    </div>
  );
}

