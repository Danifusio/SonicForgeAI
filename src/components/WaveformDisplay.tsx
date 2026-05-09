import React, { useEffect, useRef } from 'react';
import WaveSurfer from 'wavesurfer.js';
import { useAudioStore } from '../store/audioStore';
import { audioEngine } from '../engine/AudioEngine';

export const WaveformDisplay: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const { audioBuffer, currentTime, duration } = useAudioStore();

  useEffect(() => {
    if (!containerRef.current || !audioBuffer) return;

    // Destroy previous instance
    if (wavesurferRef.current) {
      wavesurferRef.current.destroy();
    }

    const ws = WaveSurfer.create({
      container: containerRef.current,
      waveColor: 'rgba(0, 240, 255, 0.3)',
      progressColor: 'rgba(0, 240, 255, 0.7)',
      cursorColor: 'rgba(168, 85, 247, 0.8)',
      cursorWidth: 2,
      barWidth: 2,
      barGap: 1,
      barRadius: 2,
      height: 80,
      normalize: true,
      interact: true,
      fillParent: true,
      minPxPerSec: 1,
      backend: 'WebAudio',
      // We load from the existing buffer, not play from wavesurfer
    });

    const fileUrl = useAudioStore.getState().fileUrl;
    if (fileUrl) {
      ws.load(fileUrl);
    }

    // Click handler for seeking (wavesurfer handles the visual, we handle audio)
    ws.on('click', (progress: number) => {
      const seekTime = progress * duration;
      useAudioStore.getState().setCurrentTime(seekTime);
      // Also seek in audio engine
      audioEngine.seek(seekTime);
    });

    wavesurferRef.current = ws;

    return () => {
      ws.destroy();
      wavesurferRef.current = null;
    };
  }, [audioBuffer]);

  // Update progress
  useEffect(() => {
    if (wavesurferRef.current && duration > 0) {
      const progress = currentTime / duration;
      wavesurferRef.current.seekTo(Math.min(Math.max(progress, 0), 1));
    }
  }, [currentTime, duration]);

  return (
    <div className="w-full px-4">
      <div
        ref={containerRef}
        className="w-full rounded-xl overflow-hidden bg-white/[0.02] border border-white/[0.06]"
        style={{ minHeight: '80px' }}
      />
    </div>
  );
};

