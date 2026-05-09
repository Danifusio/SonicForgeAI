import React from 'react';
import { useAudioStore } from '../store/audioStore';
import { Music, Key, Volume2, Activity, Radio, Hash, Layers, FileAudio } from 'lucide-react';

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const AnalysisPanel: React.FC = () => {
  const { analysis, isAnalyzing } = useAudioStore();

  const cards = [
    {
      icon: <Music size={16} />, label: 'BPM', value: analysis.bpm?.toString() || '—',
      color: '#00f0ff', sub: 'Beats per minute',
    },
    {
      icon: <Key size={16} />, label: 'Key', value: analysis.key || '—',
      color: '#a855f7', sub: 'Musical key',
    },
    {
      icon: <Volume2 size={16} />, label: 'Loudness', value: analysis.loudness ? `${analysis.loudness} LUFS` : '—',
      color: '#ff2d55', sub: 'Integrated loudness',
    },
    {
      icon: <Activity size={16} />, label: 'Dynamic Range', value: analysis.dynamicRange ? `${analysis.dynamicRange} dB` : '—',
      color: '#00ff88', sub: 'Loud-to-quiet ratio',
    },
    {
      icon: <Radio size={16} />, label: 'Sample Rate', value: analysis.sampleRate ? `${analysis.sampleRate / 1000} kHz` : '—',
      color: '#ff9500', sub: 'Audio quality',
    },
    {
      icon: <Layers size={16} />, label: 'Channels', value: analysis.channels ? (analysis.channels === 2 ? 'Stereo' : 'Mono') : '—',
      color: '#3b82f6', sub: `${analysis.channels || 0} channel(s)`,
    },
    {
      icon: <Hash size={16} />, label: 'Duration', value: analysis.duration ? formatTime(analysis.duration) : '—',
      color: '#06b6d4', sub: 'Total length',
    },
    {
      icon: <FileAudio size={16} />, label: 'Format', value: analysis.format || '—',
      color: '#8b5cf6', sub: 'File type',
    },
  ];

  return (
    <div className="flex flex-col h-full p-3">
      <h3 className="text-xs font-semibold text-text-secondary mb-3 px-1">AI Audio Analysis</h3>

      {isAnalyzing ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-10 h-10 mx-auto mb-3 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin" />
            <p className="text-xs text-text-muted">Analyzing audio...</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 flex-1 content-start overflow-y-auto">
          {cards.map(({ icon, label, value, color, sub }) => (
            <div
              key={label}
              className="rounded-xl p-3 bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.04] transition-all"
            >
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="w-6 h-6 rounded-md flex items-center justify-center"
                  style={{ background: `${color}15`, color }}
                >
                  {icon}
                </div>
                <span className="text-[10px] text-text-muted font-medium">{label}</span>
              </div>
              <p className="text-sm font-bold text-text-primary mb-0.5">{value}</p>
              <p className="text-[9px] text-text-muted">{sub}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
