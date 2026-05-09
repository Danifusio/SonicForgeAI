import React from 'react';
import { useAudioStore } from '../store/audioStore';
import type { ActivePanel } from '../store/audioStore';
import { Sliders, BarChart3, Wand2, Upload } from 'lucide-react';

const navItems: { id: ActivePanel; icon: React.ReactNode; label: string }[] = [
  { id: 'effects', icon: <Sliders size={18} />, label: 'Effects' },
  { id: 'analysis', icon: <BarChart3 size={18} />, label: 'Analysis' },
  { id: 'creative', icon: <Wand2 size={18} />, label: 'AI Modes' },
];

export const Sidebar: React.FC = () => {
  const { activePanel, setActivePanel, processingState } = useAudioStore();
  const hasFile = processingState !== 'idle';

  return (
    <aside className="w-16 flex flex-col items-center py-4 gap-1 border-r border-white/[0.06] bg-bg-secondary/50 flex-shrink-0">
      {/* Upload button at top */}
      <button
        onClick={() => {
          if (hasFile) useAudioStore.getState().resetAll();
        }}
        className="w-10 h-10 rounded-xl flex items-center justify-center mb-4
                   bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30
                   text-cyan-400 hover:from-cyan-500/30 hover:to-purple-500/30 transition-all cursor-pointer
                   hover:shadow-[0_0_15px_rgba(0,240,255,0.15)]"
        title="Upload New"
      >
        <Upload size={18} />
      </button>

      <div className="w-8 h-px bg-white/10 mb-2" />

      {/* Nav items */}
      {navItems.map(({ id, icon, label }) => (
        <button
          key={id}
          onClick={() => setActivePanel(id)}
          disabled={!hasFile}
          className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer
                     ${!hasFile ? 'opacity-30 cursor-not-allowed' : ''}
                     ${activePanel === id && hasFile
              ? 'bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 shadow-[0_0_12px_rgba(0,240,255,0.1)]'
              : 'text-text-muted hover:bg-white/5 hover:text-text-secondary border border-transparent'}`}
          title={label}
        >
          {icon}
          <span className="text-[9px] font-medium">{label}</span>
        </button>
      ))}
    </aside>
  );
};
