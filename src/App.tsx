import React from 'react';
import { useAudioStore } from './store/audioStore';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { UploadZone } from './components/UploadZone';
import { WaveformDisplay } from './components/WaveformDisplay';
import { TransportControls } from './components/TransportControls';
import { SpectrumVisualizer, AudioMeter } from './components/Visualizers';
import { EffectsPanel } from './components/EffectsPanel';
import { AnalysisPanel } from './components/AnalysisPanel';
import { CreativeModesPanel } from './components/CreativeModesPanel';
import { ExportModal } from './components/ExportModal';

const App: React.FC = () => {
  const { processingState, activePanel } = useAudioStore();
  const hasFile = processingState !== 'idle' && processingState !== 'loading';

  return (
    <div className="h-screen flex flex-col bg-bg-primary overflow-hidden">
      <Header />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        {!hasFile ? (
          <UploadZone />
        ) : (
          <>
            {/* Main content area */}
            <main className="flex-1 flex flex-col overflow-hidden">
              {/* Spectrum visualizer */}
              <div className="flex-shrink-0 px-4 pt-3">
                <SpectrumVisualizer />
              </div>

              {/* Waveform */}
              <div className="flex-shrink-0 pt-2">
                <WaveformDisplay />
              </div>

              {/* Transport */}
              <div className="flex-shrink-0 border-b border-white/[0.06]">
                <TransportControls />
              </div>

              {/* EQ Visualizer / Info area */}
              <div className="flex-1 flex items-center justify-center p-6 overflow-hidden">
                <EQDisplay />
              </div>
            </main>

            {/* Right panel */}
            <aside className="w-80 border-l border-white/[0.06] bg-bg-secondary/30 flex flex-col overflow-hidden flex-shrink-0">
              <div className="flex-1 overflow-hidden">
                {activePanel === 'effects' && <EffectsPanel />}
                {activePanel === 'analysis' && <AnalysisPanel />}
                {activePanel === 'creative' && <CreativeModesPanel />}
              </div>
            </aside>

            {/* Audio meter */}
            <div className="w-8 border-l border-white/[0.06] bg-bg-secondary/20 flex items-center justify-center py-4 flex-shrink-0">
              <AudioMeter />
            </div>
          </>
        )}
      </div>

      <ExportModal />
    </div>
  );
};

// Interactive EQ frequency response display
const EQDisplay: React.FC = () => {
  const { effects } = useAudioStore();
  const eq = effects.find((e) => e.id === 'eq');

  if (!eq) return null;

  const bands = [
    { name: 'Low', freq: '100Hz', param: 'low' },
    { name: 'Low-Mid', freq: '400Hz', param: 'lowMid' },
    { name: 'Mid', freq: '1kHz', param: 'mid' },
    { name: 'High-Mid', freq: '3kHz', param: 'highMid' },
    { name: 'High', freq: '10kHz', param: 'high' },
  ];

  const getParamValue = (name: string) => eq.params.find((p) => p.name === name)?.value ?? 0;

  // Generate SVG curve
  const width = 500;
  const height = 200;
  const padding = 30;
  const points = bands.map((band, i) => {
    const x = padding + (i / (bands.length - 1)) * (width - padding * 2);
    const val = getParamValue(band.param);
    const y = height / 2 - (val / 12) * (height / 2 - padding);
    return { x, y, ...band, val };
  });

  // Smooth curve
  const pathData = points.reduce((acc, point, i) => {
    if (i === 0) return `M ${point.x} ${point.y}`;
    const prev = points[i - 1];
    const cpx = (prev.x + point.x) / 2;
    return `${acc} C ${cpx} ${prev.y}, ${cpx} ${point.y}, ${point.x} ${point.y}`;
  }, '');

  return (
    <div className="w-full max-w-xl">
      <div className="text-center mb-3">
        <span className="text-[10px] text-text-muted font-medium uppercase tracking-wider">EQ Response</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
        {/* Grid */}
        <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2}
          stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        <line x1={padding} y1={padding} x2={width - padding} y2={padding}
          stroke="rgba(255,255,255,0.03)" strokeWidth="1" strokeDasharray="4" />
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding}
          stroke="rgba(255,255,255,0.03)" strokeWidth="1" strokeDasharray="4" />

        {/* dB labels */}
        <text x={padding - 5} y={padding + 4} textAnchor="end" fill="rgba(255,255,255,0.2)" fontSize="8">+12dB</text>
        <text x={padding - 5} y={height / 2 + 3} textAnchor="end" fill="rgba(255,255,255,0.2)" fontSize="8">0dB</text>
        <text x={padding - 5} y={height - padding + 4} textAnchor="end" fill="rgba(255,255,255,0.2)" fontSize="8">-12dB</text>

        {/* Gradient fill under curve */}
        <defs>
          <linearGradient id="eqGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#00f0ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d={`${pathData} L ${points[points.length - 1].x} ${height / 2} L ${points[0].x} ${height / 2} Z`}
          fill="url(#eqGrad)"
        />

        {/* Curve */}
        <path d={pathData} fill="none" stroke="#00f0ff" strokeWidth="2" opacity="0.8"
          filter="drop-shadow(0 0 4px rgba(0,240,255,0.4))" />

        {/* Points + labels */}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4" fill="#00f0ff" opacity="0.9"
              filter="drop-shadow(0 0 4px rgba(0,240,255,0.6))" />
            <text x={p.x} y={height - 8} textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="8">
              {p.freq}
            </text>
            {p.val !== 0 && (
              <text x={p.x} y={p.y - 10} textAnchor="middle" fill="#00f0ff" fontSize="9" fontWeight="bold">
                {p.val > 0 ? '+' : ''}{p.val}
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
};

export default App;
