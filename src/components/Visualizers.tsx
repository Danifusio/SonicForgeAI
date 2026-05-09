import React, { useEffect, useRef, useState } from 'react';
import { useAudioStore } from '../store/audioStore';
import { audioEngine } from '../engine/AudioEngine';

export const SpectrumVisualizer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const { isPlaying, processingState } = useAudioStore();
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (processingState !== 'ready') return;
    setIsActive(true);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      ctx.clearRect(0, 0, w, h);

      const fftData = audioEngine.getFFTData();
      const barCount = 64;
      const barWidth = (w / barCount) * 0.7;
      const gap = (w / barCount) * 0.3;

      for (let i = 0; i < barCount; i++) {
        const dataIndex = Math.floor((i / barCount) * (fftData.length / 2));
        let value = fftData[dataIndex] || -100;
        // Normalize: -100dB to 0dB -> 0 to 1
        value = Math.max(0, (value + 100) / 100);

        if (!isPlaying) {
          value *= 0.15; // Dim when paused
        }

        const barHeight = value * h * 0.85;
        const x = i * (barWidth + gap);
        const y = h - barHeight;

        // Gradient color per bar
        const hue = 180 + (i / barCount) * 100; // cyan to purple
        const gradient = ctx.createLinearGradient(x, h, x, y);
        gradient.addColorStop(0, `hsla(${hue}, 80%, 60%, 0.1)`);
        gradient.addColorStop(0.5, `hsla(${hue}, 80%, 60%, 0.5)`);
        gradient.addColorStop(1, `hsla(${hue}, 80%, 70%, 0.9)`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 2);
        ctx.fill();

        // Glow on top
        if (value > 0.5) {
          ctx.shadowColor = `hsla(${hue}, 80%, 60%, 0.4)`;
          ctx.shadowBlur = 8;
          ctx.fillRect(x, y, barWidth, 2);
          ctx.shadowBlur = 0;
        }
      }

      animRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isPlaying, processingState]);

  if (!isActive) return null;

  return (
    <div className="w-full h-24 relative">
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
};

export const AudioMeter: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const peakRef = useRef(0);
  const { isPlaying, processingState } = useAudioStore();

  useEffect(() => {
    if (processingState !== 'ready') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const waveform = audioEngine.getWaveformData();
      let rms = 0;
      for (let i = 0; i < waveform.length; i++) {
        rms += waveform[i] * waveform[i];
      }
      rms = Math.sqrt(rms / waveform.length);

      let level = isPlaying ? Math.min(1, rms * 3) : 0;
      
      // Peak hold
      if (level > peakRef.current) peakRef.current = level;
      else peakRef.current *= 0.995;

      // Draw meter background
      const meterWidth = 8;
      const x = (w - meterWidth) / 2;
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.beginPath();
      ctx.roundRect(x, 4, meterWidth, h - 8, 4);
      ctx.fill();

      // Draw level
      const levelH = level * (h - 8);
      const gradient = ctx.createLinearGradient(0, h, 0, 0);
      gradient.addColorStop(0, '#00ff88');
      gradient.addColorStop(0.6, '#00f0ff');
      gradient.addColorStop(0.85, '#ff9500');
      gradient.addColorStop(1, '#ff2d55');

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(x, h - 4 - levelH, meterWidth, levelH, 4);
      ctx.fill();

      // Peak indicator
      const peakY = h - 4 - peakRef.current * (h - 8);
      ctx.fillStyle = peakRef.current > 0.9 ? '#ff2d55' : '#00f0ff';
      ctx.fillRect(x - 1, peakY, meterWidth + 2, 2);

      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [isPlaying, processingState]);

  return (
    <canvas ref={canvasRef} className="w-6 h-full" />
  );
};
