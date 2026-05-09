import React from 'react';
import { useAudioStore } from '../store/audioStore';
import { audioEngine } from '../engine/AudioEngine';
import { Play, Pause, SkipBack, SkipForward, Repeat, Volume2, VolumeX } from 'lucide-react';

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const TransportControls: React.FC = () => {
  const { isPlaying, currentTime, duration, volume, isLooping, setVolume, toggleLoop, setCurrentTime } = useAudioStore();

  const handlePlayPause = () => {
    if (isPlaying) {
      audioEngine.pause();
    } else {
      audioEngine.play();
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    audioEngine.seek(time);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    audioEngine.setVolume(vol);
  };

  const skipBack = () => {
    const newTime = Math.max(0, currentTime - 5);
    setCurrentTime(newTime);
    audioEngine.seek(newTime);
  };

  const skipForward = () => {
    const newTime = Math.min(duration, currentTime + 5);
    setCurrentTime(newTime);
    audioEngine.seek(newTime);
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="w-full px-4 py-3">
      {/* Seek bar */}
      <div className="relative w-full h-6 flex items-center group mb-2">
        <div className="absolute inset-x-0 h-1 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full transition-[width] duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
        <input
          type="range"
          min={0}
          max={duration || 1}
          step={0.01}
          value={currentTime}
          onChange={handleSeek}
          className="absolute inset-x-0 w-full h-6 opacity-0 cursor-pointer z-10"
        />
      </div>

      <div className="flex items-center justify-between">
        {/* Time display */}
        <div className="flex items-center gap-2 min-w-[100px]">
          <span className="text-xs font-mono text-text-secondary">{formatTime(currentTime)}</span>
          <span className="text-xs text-text-muted">/</span>
          <span className="text-xs font-mono text-text-muted">{formatTime(duration)}</span>
        </div>

        {/* Playback controls */}
        <div className="flex items-center gap-1">
          <button onClick={skipBack} className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition-all cursor-pointer">
            <SkipBack size={16} />
          </button>

          <button
            onClick={handlePlayPause}
            className="w-10 h-10 rounded-full flex items-center justify-center
                       bg-gradient-to-r from-cyan-500 to-purple-500
                       hover:shadow-[0_0_20px_rgba(0,240,255,0.3)] transition-all cursor-pointer
                       active:scale-95"
          >
            {isPlaying ? <Pause size={18} className="text-white" /> : <Play size={18} className="text-white ml-0.5" />}
          </button>

          <button onClick={skipForward} className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition-all cursor-pointer">
            <SkipForward size={16} />
          </button>
        </div>

        {/* Volume + Loop */}
        <div className="flex items-center gap-2 min-w-[100px] justify-end">
          <button
            onClick={toggleLoop}
            className={`p-1.5 rounded-md transition-all cursor-pointer
                       ${isLooping ? 'text-cyan-400 bg-cyan-500/10' : 'text-text-muted hover:text-text-secondary'}`}
          >
            <Repeat size={14} />
          </button>

          <div className="flex items-center gap-1.5">
            {volume === 0 ? <VolumeX size={14} className="text-text-muted" /> : <Volume2 size={14} className="text-text-muted" />}
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={handleVolumeChange}
              className="w-16 h-4"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
