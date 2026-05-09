import React from 'react';
import { useAudioStore } from '../store/audioStore';
import { Download, Zap, ToggleLeft, ToggleRight, RotateCcw } from 'lucide-react';

export const Header: React.FC = () => {
  const { fileName, processingState, isBypassMode, toggleBypass, setShowExportModal, resetAll } = useAudioStore();
  const hasFile = processingState !== 'idle';

  return (
    <header className="h-14 flex items-center justify-between px-5 border-b border-white/[0.06] bg-bg-secondary/80 backdrop-blur-xl z-50 flex-shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
          <Zap size={16} className="text-white" />
        </div>
        <h1 className="text-base font-bold tracking-tight">
          <span className="neon-text-cyan">Sonic</span>
          <span className="text-white">Forge</span>
          <span className="text-purple-400 ml-1 text-xs font-medium">AI</span>
        </h1>
      </div>

      {/* File name */}
      {hasFile && (
        <div className="flex items-center gap-2 px-4 py-1.5 glass rounded-lg">
          <div className="w-2 h-2 rounded-full bg-neon-green animate-glow-pulse" />
          <span className="text-xs text-text-secondary truncate max-w-[250px]">{fileName}</span>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2">
        {hasFile && (
          <>
            {/* A/B Bypass Toggle */}
            <button
              onClick={toggleBypass}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer
                         ${isBypassMode
                  ? 'bg-orange-500/20 border border-orange-500/40 text-orange-400'
                  : 'bg-white/5 border border-white/10 text-text-secondary hover:bg-white/10'}`}
            >
              {isBypassMode ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
              {isBypassMode ? 'Bypass ON' : 'A/B'}
            </button>

            {/* Export */}
            <button
              onClick={() => setShowExportModal(true)}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold
                         bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30
                         text-cyan-400 hover:border-cyan-400/50 hover:shadow-[0_0_15px_rgba(0,240,255,0.15)] transition-all cursor-pointer"
            >
              <Download size={14} />
              Export
            </button>

            {/* Reset */}
            <button
              onClick={resetAll}
              className="p-2 rounded-lg bg-white/5 border border-white/10 text-text-secondary
                         hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400 transition-all cursor-pointer"
              title="Reset"
            >
              <RotateCcw size={14} />
            </button>
          </>
        )}
      </div>
    </header>
  );
};
