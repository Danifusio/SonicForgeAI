import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Music, Sparkles, Waves, Zap, Radio } from 'lucide-react';
import { useAudioStore } from '../store/audioStore';
import { audioEngine } from '../engine/AudioEngine';
import { analyzeAudio } from '../engine/analysis';

const ACCEPTED_FORMATS = {
  'audio/mpeg': ['.mp3'],
  'audio/wav': ['.wav'],
  'audio/flac': ['.flac'],
  'audio/ogg': ['.ogg'],
  'audio/aac': ['.aac'],
  'audio/x-m4a': ['.m4a'],
};

export const UploadZone: React.FC = () => {
  const { setFile, setAudioBuffer, setAnalysis, setAnalyzing, setProcessingState } = useAudioStore();
  const [isDragActive, setIsDragActive] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const handleFile = useCallback(async (file: File) => {
    setIsLoading(true);
    setLoadProgress(10);
    const url = URL.createObjectURL(file);
    useAudioStore.setState({ fileUrl: url });
    setFile(file, file.name);

    try {
      setLoadProgress(30);
      const buffer = await audioEngine.loadFile(file);
      setLoadProgress(60);
      setAudioBuffer(buffer);

      // Defer analysis to avoid freezing UI
      setTimeout(async () => {
        try {
          const analysis = await analyzeAudio(buffer);
          setAnalysis({
            ...analysis,
            duration: buffer.duration,
            sampleRate: buffer.sampleRate,
            channels: buffer.numberOfChannels,
            format: file.name.split('.').pop()?.toUpperCase() || 'UNKNOWN',
          });
        } catch (e) {
          console.error('Analysis failed', e);
        } finally {
          setAnalyzing(false);
          setLoadProgress(100);
          setProcessingState('ready');
          setIsLoading(false);
        }
      }, 50);

    } catch (err) {
      console.error('Failed to load audio:', err);
      setProcessingState('idle');
      setIsLoading(false);
    }
  }, [setFile, setAudioBuffer, setAnalysis, setAnalyzing, setProcessingState]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      handleFile(acceptedFiles[0]);
    }
  }, [handleFile]);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: ACCEPTED_FORMATS,
    multiple: false,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
  });

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Background ambient effects */}
      <div className="absolute inset-0 bg-gradient-radial pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-[100px] animate-float pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-[100px] animate-float pointer-events-none" style={{ animationDelay: '-3s' }} />

      {/* Hero Section */}
      <div className="text-center mb-10 animate-fade-in relative z-10">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center shadow-[0_0_30px_rgba(0,240,255,0.2)]">
            <Zap size={28} className="text-white" />
          </div>
        </div>
        <h2 className="text-4xl font-extrabold mb-3 tracking-tight">
          <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            AI Audio Studio
          </span>
        </h2>
        <p className="text-text-secondary text-base max-w-md">
          Upload your audio and transform it with professional studio-quality AI processing
        </p>
      </div>

      {/* Drop Zone */}
      {isLoading ? (
        <div className="w-full max-w-lg animate-scale-in relative z-10">
          <div className="glass rounded-2xl p-10 text-center neon-glow-cyan">
            <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-cyan-500/10 flex items-center justify-center">
              <Music size={28} className="text-cyan-400 animate-glow-pulse" />
            </div>
            <p className="text-sm text-text-secondary mb-4">Processing your audio...</p>
            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full transition-all duration-500"
                style={{ width: `${loadProgress}%` }}
              />
            </div>
            <p className="text-xs text-text-muted mt-2">{loadProgress}%</p>
          </div>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`w-full max-w-lg cursor-pointer animate-scale-in relative z-10 group`}
        >
          <input {...getInputProps()} />
          <div className={`rounded-2xl p-10 text-center transition-all duration-300 border-2 border-dashed
                          ${isDragActive
              ? 'border-cyan-400/60 bg-cyan-500/10 shadow-[0_0_40px_rgba(0,240,255,0.15)]'
              : 'border-white/10 bg-white/[0.02] hover:border-cyan-500/30 hover:bg-white/[0.04]'}`}
          >
            <div className={`w-16 h-16 mx-auto mb-5 rounded-full flex items-center justify-center transition-all duration-300
                            ${isDragActive ? 'bg-cyan-500/20 scale-110' : 'bg-white/5 group-hover:bg-cyan-500/10'}`}>
              <Upload size={28} className={`transition-colors duration-300 ${isDragActive ? 'text-cyan-400' : 'text-text-muted group-hover:text-cyan-400'}`} />
            </div>

            <p className="text-base font-semibold text-text-primary mb-2">
              {isDragActive ? 'Drop your audio file here' : 'Drag & drop your audio file'}
            </p>
            <p className="text-sm text-text-muted mb-5">
              or click to browse files
            </p>
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {['MP3', 'WAV', 'FLAC', 'OGG', 'AAC'].map((fmt) => (
                <span key={fmt} className="px-2.5 py-1 rounded-md bg-white/5 text-[10px] font-mono font-semibold text-text-muted">
                  {fmt}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Feature highlights */}
      <div className="grid grid-cols-4 gap-4 mt-10 max-w-lg w-full animate-slide-up relative z-10" style={{ animationDelay: '0.2s' }}>
        {[
          { icon: <Sparkles size={16} />, label: 'AI Mastering' },
          { icon: <Waves size={16} />, label: 'Reverb & FX' },
          { icon: <Music size={16} />, label: 'BPM & Key' },
          { icon: <Radio size={16} />, label: 'Lo-Fi & More' },
        ].map(({ icon, label }) => (
          <div key={label} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
            <span className="text-text-muted">{icon}</span>
            <span className="text-[10px] text-text-muted font-medium">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
