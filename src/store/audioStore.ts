import { create } from 'zustand';

export interface AudioAnalysis {
  bpm: number | null;
  key: string | null;
  loudness: number | null;
  dynamicRange: number | null;
  duration: number;
  sampleRate: number;
  channels: number;
  bitDepth: number;
  format: string;
}

export interface EffectParam {
  name: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
}

export interface EffectConfig {
  id: string;
  name: string;
  category: string;
  icon: string;
  enabled: boolean;
  params: EffectParam[];
  color: string;
}

export interface CreativeMode {
  id: string;
  name: string;
  description: string;
  icon: string;
  effects: Record<string, Record<string, number>>;
  color: string;
}

export type ActivePanel = 'effects' | 'analysis' | 'creative' | 'export';
export type ProcessingState = 'idle' | 'loading' | 'analyzing' | 'processing' | 'exporting' | 'ready';

interface AudioStore {
  // File
  file: File | null;
  fileUrl: string | null;
  fileName: string;
  audioBuffer: AudioBuffer | null;
  
  // Playback
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isLooping: boolean;
  
  // Analysis
  analysis: AudioAnalysis;
  isAnalyzing: boolean;
  
  // Effects
  effects: EffectConfig[];
  activeCreativeMode: string | null;
  
  // UI
  activePanel: ActivePanel;
  processingState: ProcessingState;
  processingProgress: number;
  isBypassMode: boolean;
  showExportModal: boolean;
  
  // Actions
  setFile: (file: File, name: string) => void;
  setAudioBuffer: (buffer: AudioBuffer) => void;
  setPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setVolume: (volume: number) => void;
  toggleLoop: () => void;
  setAnalysis: (analysis: Partial<AudioAnalysis>) => void;
  setAnalyzing: (analyzing: boolean) => void;
  toggleEffect: (effectId: string) => void;
  updateEffectParam: (effectId: string, paramName: string, value: number) => void;
  setActivePanel: (panel: ActivePanel) => void;
  setProcessingState: (state: ProcessingState) => void;
  setProcessingProgress: (progress: number) => void;
  toggleBypass: () => void;
  setShowExportModal: (show: boolean) => void;
  setActiveCreativeMode: (mode: string | null) => void;
  resetAll: () => void;
}

const defaultEffects: EffectConfig[] = [
  {
    id: 'mastering', name: 'AI Mastering', category: 'Enhancement', icon: 'Crown',
    enabled: false, color: '#00f0ff',
    params: [
      { name: 'intensity', value: 50, min: 0, max: 100, step: 1, unit: '%' },
      { name: 'warmth', value: 40, min: 0, max: 100, step: 1, unit: '%' },
      { name: 'brightness', value: 50, min: 0, max: 100, step: 1, unit: '%' },
    ],
  },
  {
    id: 'reverb', name: 'AI Reverb', category: 'Enhancement', icon: 'Waves',
    enabled: false, color: '#a855f7',
    params: [
      { name: 'decay', value: 2.0, min: 0.1, max: 10, step: 0.1, unit: 's' },
      { name: 'mix', value: 30, min: 0, max: 100, step: 1, unit: '%' },
      { name: 'preDelay', value: 20, min: 0, max: 200, step: 1, unit: 'ms' },
    ],
  },
  {
    id: 'eq', name: 'Smart EQ', category: 'Enhancement', icon: 'SlidersHorizontal',
    enabled: false, color: '#3b82f6',
    params: [
      { name: 'low', value: 0, min: -12, max: 12, step: 0.5, unit: 'dB' },
      { name: 'lowMid', value: 0, min: -12, max: 12, step: 0.5, unit: 'dB' },
      { name: 'mid', value: 0, min: -12, max: 12, step: 0.5, unit: 'dB' },
      { name: 'highMid', value: 0, min: -12, max: 12, step: 0.5, unit: 'dB' },
      { name: 'high', value: 0, min: -12, max: 12, step: 0.5, unit: 'dB' },
    ],
  },
  {
    id: 'compressor', name: 'AI Compression', category: 'Enhancement', icon: 'Gauge',
    enabled: false, color: '#ff9500',
    params: [
      { name: 'threshold', value: -20, min: -60, max: 0, step: 1, unit: 'dB' },
      { name: 'ratio', value: 4, min: 1, max: 20, step: 0.5 },
      { name: 'attack', value: 10, min: 0.1, max: 100, step: 0.1, unit: 'ms' },
      { name: 'release', value: 100, min: 10, max: 1000, step: 1, unit: 'ms' },
    ],
  },
  {
    id: 'bassBoost', name: 'Bass Boost', category: 'Enhancement', icon: 'Volume2',
    enabled: false, color: '#ff2d55',
    params: [
      { name: 'amount', value: 6, min: 0, max: 18, step: 0.5, unit: 'dB' },
      { name: 'frequency', value: 80, min: 30, max: 200, step: 1, unit: 'Hz' },
    ],
  },
  {
    id: 'stereoWiden', name: 'Stereo Widener', category: 'Enhancement', icon: 'Maximize2',
    enabled: false, color: '#00ff88',
    params: [
      { name: 'width', value: 50, min: 0, max: 100, step: 1, unit: '%' },
    ],
  },
  {
    id: 'loudness', name: 'Loudness Max', category: 'Enhancement', icon: 'Zap',
    enabled: false, color: '#f59e0b',
    params: [
      { name: 'ceiling', value: -1, min: -6, max: 0, step: 0.1, unit: 'dB' },
      { name: 'gain', value: 6, min: 0, max: 18, step: 0.5, unit: 'dB' },
    ],
  },
  {
    id: 'denoise', name: 'AI Denoise', category: 'Cleanup', icon: 'ShieldCheck',
    enabled: false, color: '#06b6d4',
    params: [
      { name: 'reduction', value: 50, min: 0, max: 100, step: 1, unit: '%' },
      { name: 'sensitivity', value: 50, min: 0, max: 100, step: 1, unit: '%' },
    ],
  },
  {
    id: 'harmonic', name: 'Harmonic Enhance', category: 'Enhancement', icon: 'Sparkles',
    enabled: false, color: '#e879f9',
    params: [
      { name: 'amount', value: 30, min: 0, max: 100, step: 1, unit: '%' },
      { name: 'character', value: 50, min: 0, max: 100, step: 1, unit: '%' },
    ],
  },
  {
    id: 'vinyl', name: 'Vinyl Effect', category: 'Creative', icon: 'Disc3',
    enabled: false, color: '#fb923c',
    params: [
      { name: 'crackle', value: 30, min: 0, max: 100, step: 1, unit: '%' },
      { name: 'warmth', value: 50, min: 0, max: 100, step: 1, unit: '%' },
      { name: 'wobble', value: 20, min: 0, max: 100, step: 1, unit: '%' },
    ],
  },
  {
    id: 'pitchShift', name: 'Pitch Shift', category: 'Transform', icon: 'ArrowUpDown',
    enabled: false, color: '#8b5cf6',
    params: [
      { name: 'semitones', value: 0, min: -12, max: 12, step: 1 },
      { name: 'fineTune', value: 0, min: -50, max: 50, step: 1, unit: 'cents' },
    ],
  },
  {
    id: 'tempo', name: 'Tempo Change', category: 'Transform', icon: 'Clock',
    enabled: false, color: '#14b8a6',
    params: [
      { name: 'rate', value: 100, min: 50, max: 200, step: 1, unit: '%' },
    ],
  },
  {
    id: 'slowedReverb', name: 'Slowed + Reverb', category: 'Generator', icon: 'Moon',
    enabled: false, color: '#6366f1',
    params: [
      { name: 'slowAmount', value: 15, min: 5, max: 30, step: 1, unit: '%' },
      { name: 'reverbMix', value: 40, min: 10, max: 80, step: 1, unit: '%' },
    ],
  },
  {
    id: 'nightcore', name: 'Nightcore', category: 'Generator', icon: 'Rocket',
    enabled: false, color: '#f43f5e',
    params: [
      { name: 'speedUp', value: 20, min: 10, max: 40, step: 1, unit: '%' },
      { name: 'pitchUp', value: 3, min: 1, max: 6, step: 1, unit: 'st' },
    ],
  },
  {
    id: 'vaporwave', name: 'Vaporwave', category: 'Generator', icon: 'Sunset',
    enabled: false, color: '#ec4899',
    params: [
      { name: 'slowDown', value: 20, min: 10, max: 40, step: 1, unit: '%' },
      { name: 'reverb', value: 50, min: 0, max: 100, step: 1, unit: '%' },
      { name: 'chorus', value: 40, min: 0, max: 100, step: 1, unit: '%' },
    ],
  },
  {
    id: 'spatial', name: 'Spatial Audio', category: 'Enhancement', icon: 'Globe',
    enabled: false, color: '#0ea5e9',
    params: [
      { name: 'depth', value: 50, min: 0, max: 100, step: 1, unit: '%' },
      { name: 'width', value: 50, min: 0, max: 100, step: 1, unit: '%' },
    ],
  },
  {
    id: 'transient', name: 'Transient Shaper', category: 'Enhancement', icon: 'Activity',
    enabled: false, color: '#84cc16',
    params: [
      { name: 'attack', value: 0, min: -100, max: 100, step: 1, unit: '%' },
      { name: 'sustain', value: 0, min: -100, max: 100, step: 1, unit: '%' },
    ],
  },
  {
    id: 'tape', name: 'Tape Warmth', category: 'Creative', icon: 'Radio',
    enabled: false, color: '#d97706',
    params: [
      { name: 'saturation', value: 30, min: 0, max: 100, step: 1, unit: '%' },
      { name: 'hiss', value: 10, min: 0, max: 50, step: 1, unit: '%' },
      { name: 'compression', value: 40, min: 0, max: 100, step: 1, unit: '%' },
    ],
  },
];

const defaultAnalysis: AudioAnalysis = {
  bpm: null, key: null, loudness: null, dynamicRange: null,
  duration: 0, sampleRate: 0, channels: 0, bitDepth: 16, format: '',
};

export const useAudioStore = create<AudioStore>((set) => ({
  file: null,
  fileUrl: null,
  fileName: '',
  audioBuffer: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.8,
  isLooping: false,
  analysis: defaultAnalysis,
  isAnalyzing: false,
  effects: defaultEffects,
  activeCreativeMode: null,
  activePanel: 'effects',
  processingState: 'idle',
  processingProgress: 0,
  isBypassMode: false,
  showExportModal: false,

  setFile: (file, name) => set({ file, fileName: name, processingState: 'loading' }),
  setAudioBuffer: (buffer) => set({ audioBuffer: buffer, duration: buffer.duration, processingState: 'ready' }),
  setPlaying: (playing) => set({ isPlaying: playing }),
  setCurrentTime: (time) => set({ currentTime: time }),
  setDuration: (duration) => set({ duration }),
  setVolume: (volume) => set({ volume }),
  toggleLoop: () => set((s) => ({ isLooping: !s.isLooping })),
  setAnalysis: (analysis) => set((s) => ({ analysis: { ...s.analysis, ...analysis } })),
  setAnalyzing: (analyzing) => set({ isAnalyzing: analyzing }),
  toggleEffect: (effectId) =>
    set((s) => ({
      effects: s.effects.map((e) => e.id === effectId ? { ...e, enabled: !e.enabled } : e),
    })),
  updateEffectParam: (effectId, paramName, value) =>
    set((s) => ({
      effects: s.effects.map((e) =>
        e.id === effectId
          ? { ...e, params: e.params.map((p) => p.name === paramName ? { ...p, value } : p) }
          : e
      ),
    })),
  setActivePanel: (panel) => set({ activePanel: panel }),
  setProcessingState: (state) => set({ processingState: state }),
  setProcessingProgress: (progress) => set({ processingProgress: progress }),
  toggleBypass: () => set((s) => ({ isBypassMode: !s.isBypassMode })),
  setShowExportModal: (show) => set({ showExportModal: show }),
  setActiveCreativeMode: (mode) => set({ activeCreativeMode: mode }),
  resetAll: () =>
    set({
      file: null, fileUrl: null, fileName: '', audioBuffer: null, isPlaying: false,
      currentTime: 0, duration: 0, analysis: defaultAnalysis,
      isAnalyzing: false, effects: defaultEffects, activeCreativeMode: null,
      processingState: 'idle', processingProgress: 0, isBypassMode: false,
    }),
}));
