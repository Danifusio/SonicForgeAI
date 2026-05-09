import React, { useState } from 'react';
import { useAudioStore } from '../store/audioStore';
import { X, Download, FileAudio, Loader2 } from 'lucide-react';
import { NeonButton } from './ui/SharedUI';
import { audioEngine } from '../engine/AudioEngine';
import { FFmpeg } from '@ffmpeg/ffmpeg';

type ExportFormat = 'wav' | 'mp3';
type ExportQuality = 'high' | 'medium' | 'low';

export const ExportModal: React.FC = () => {
  const { showExportModal, setShowExportModal, audioBuffer, fileName } = useAudioStore();
  const [format, setFormat] = useState<ExportFormat>('wav');
  const [quality, setQuality] = useState<ExportQuality>('high');
  const [isExporting, setIsExporting] = useState(false);

  if (!showExportModal) return null;

  const handleExport = async () => {
    if (!audioBuffer) return;
    setIsExporting(true);

    try {
      // Offline render the processed audio
      const processedBuffer = await audioEngine.exportOffline();
      if (!processedBuffer) throw new Error('Export failed to render audio');

      const wavBlob = audioBufferToWav(processedBuffer);
      let finalBlob = wavBlob;
      const ext = format === 'wav' ? 'wav' : 'mp3';
      const baseName = fileName.replace(/\.[^.]+$/, '');

      if (format === 'mp3') {
        const ffmpeg = new FFmpeg();
        await ffmpeg.load();
        const wavData = new Uint8Array(await wavBlob.arrayBuffer());
        await ffmpeg.writeFile('input.wav', wavData);
        
        const bitrate = quality === 'high' ? '320k' : quality === 'medium' ? '192k' : '128k';
        await ffmpeg.exec(['-i', 'input.wav', '-b:a', bitrate, 'output.mp3']);
        
        const mp3Data = await ffmpeg.readFile('output.mp3');
        finalBlob = new Blob([mp3Data as any], { type: 'audio/mpeg' });
      }

      const url = URL.createObjectURL(finalBlob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `${baseName}_sonicforge.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setShowExportModal(false);
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const qualityOptions = [
    { id: 'high' as const, label: 'High', desc: '32-bit / 48kHz', icon: '⭐' },
    { id: 'medium' as const, label: 'Medium', desc: '24-bit / 44.1kHz', icon: '✨' },
    { id: 'low' as const, label: 'Compact', desc: '16-bit / 44.1kHz', icon: '📦' },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => setShowExportModal(false)}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md glass-strong rounded-2xl p-6 animate-scale-in">
        {/* Close */}
        <button
          onClick={() => setShowExportModal(false)}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/10 transition-all cursor-pointer"
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 flex items-center justify-center">
            <Download size={18} className="text-cyan-400" />
          </div>
          <div>
            <h3 className="text-base font-bold text-text-primary">Export Audio</h3>
            <p className="text-[10px] text-text-muted">Download your processed audio</p>
          </div>
        </div>

        {/* Format Selection */}
        <div className="mb-5">
          <label className="text-xs font-semibold text-text-secondary mb-2 block">Format</label>
          <div className="grid grid-cols-2 gap-2">
            {(['wav', 'mp3'] as const).map((fmt) => (
              <button
                key={fmt}
                onClick={() => setFormat(fmt)}
                className={`p-3 rounded-xl text-center transition-all cursor-pointer border
                           ${format === fmt
                    ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
                    : 'bg-white/[0.02] border-white/[0.06] text-text-muted hover:bg-white/[0.04]'}`}
              >
                <FileAudio size={18} className="mx-auto mb-1" />
                <span className="text-xs font-semibold uppercase">{fmt}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Quality Selection */}
        <div className="mb-6">
          <label className="text-xs font-semibold text-text-secondary mb-2 block">Quality</label>
          <div className="space-y-2">
            {qualityOptions.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setQuality(opt.id)}
                className={`w-full p-3 rounded-xl flex items-center gap-3 transition-all cursor-pointer border
                           ${quality === opt.id
                    ? 'bg-cyan-500/10 border-cyan-500/30'
                    : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.04]'}`}
              >
                <span className="text-lg">{opt.icon}</span>
                <div className="text-left">
                  <p className="text-xs font-semibold text-text-primary">{opt.label}</p>
                  <p className="text-[10px] text-text-muted">{opt.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Export Button */}
        <NeonButton
          onClick={handleExport}
          variant="cyan"
          size="lg"
          className="w-full"
          disabled={isExporting}
        >
          {isExporting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <Download size={16} />
              Export {format.toUpperCase()}
            </>
          )}
        </NeonButton>
      </div>
    </div>
  );
};

function audioBufferToWav(buffer: AudioBuffer): Blob {
  const numCh = buffer.numberOfChannels;
  const sr = buffer.sampleRate;
  const len = buffer.length;
  const bps = 2;
  const blockAlign = numCh * bps;
  const dataSize = len * blockAlign;
  const ab = new ArrayBuffer(44 + dataSize);
  const v = new DataView(ab);

  const ws = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); v.setUint32(4, 36 + dataSize, true); ws(8, 'WAVE');
  ws(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, numCh, true); v.setUint32(24, sr, true);
  v.setUint32(28, sr * blockAlign, true); v.setUint16(32, blockAlign, true);
  v.setUint16(34, bps * 8, true); ws(36, 'data'); v.setUint32(40, dataSize, true);

  let off = 44;
  const chs: Float32Array[] = [];
  for (let c = 0; c < numCh; c++) chs.push(buffer.getChannelData(c));
  for (let i = 0; i < len; i++) {
    for (let c = 0; c < numCh; c++) {
      const s = Math.max(-1, Math.min(1, chs[c][i]));
      v.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
      off += 2;
    }
  }
  return new Blob([ab], { type: 'audio/wav' });
}
