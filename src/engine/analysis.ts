/**
 * Audio analysis utilities: BPM detection, key detection, loudness analysis.
 * All run client-side using Web Audio API.
 */

// ============ BPM Detection ============
export function detectBPM(audioBuffer: AudioBuffer): number {
  const data = audioBuffer.getChannelData(0);
  const sampleRate = audioBuffer.sampleRate;

  // Downsample for performance
  const downsampleFactor = Math.floor(sampleRate / 4410);
  const downsampled: number[] = [];
  for (let i = 0; i < data.length; i += downsampleFactor) {
    downsampled.push(Math.abs(data[i]));
  }

  const dsRate = sampleRate / downsampleFactor;

  // Onset detection: compute energy in short windows
  const windowSize = Math.floor(dsRate * 0.01); // 10ms windows
  const energies: number[] = [];
  // Process max 30s for BPM to save UI thread
  const maxSamples = Math.min(downsampled.length, dsRate * 30);
  for (let i = 0; i < maxSamples - windowSize; i += windowSize) {
    let energy = 0;
    for (let j = i; j < i + windowSize; j++) {
      energy += downsampled[j] * downsampled[j];
    }
    energies.push(energy / windowSize);
  }

  // Spectral flux (difference between adjacent windows)
  const flux: number[] = [0];
  for (let i = 1; i < energies.length; i++) {
    flux.push(Math.max(0, energies[i] - energies[i - 1]));
  }

  // Autocorrelation to find periodicity
  const minBPM = 60;
  const maxBPM = 200;
  const minLag = Math.floor((60 / maxBPM) * (dsRate / windowSize));
  const maxLag = Math.floor((60 / minBPM) * (dsRate / windowSize));

  let bestCorrelation = -1;
  let bestLag = minLag;

  for (let lag = minLag; lag <= Math.min(maxLag, flux.length / 2); lag++) {
    let correlation = 0;
    let count = 0;
    for (let i = 0; i < flux.length - lag; i++) {
      correlation += flux[i] * flux[i + lag];
      count++;
    }
    correlation /= count;
    if (correlation > bestCorrelation) {
      bestCorrelation = correlation;
      bestLag = lag;
    }
  }

  const windowsPerSecond = dsRate / windowSize;
  const bpm = Math.round((60 * windowsPerSecond) / bestLag);

  // Clamp to reasonable range
  let result = bpm;
  while (result > 180) result /= 2;
  while (result < 70) result *= 2;

  return Math.round(result);
}

// ============ Key Detection ============
const KEY_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Krumhansl-Kessler key profiles
const MAJOR_PROFILE = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const MINOR_PROFILE = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

export function detectKey(audioBuffer: AudioBuffer): string {
  const data = audioBuffer.getChannelData(0);
  const sampleRate = audioBuffer.sampleRate;

  // Compute chroma features using a simplified DFT approach
  const chroma = new Float32Array(12).fill(0);
  const fftSize = 4096;
  const hopSize = 2048;
  let frameCount = 0;

  for (let start = 0; start < data.length - fftSize; start += hopSize) {
    const frame = data.slice(start, start + fftSize);

    // Apply Hanning window
    for (let i = 0; i < fftSize; i++) {
      frame[i] *= 0.5 * (1 - Math.cos((2 * Math.PI * i) / (fftSize - 1)));
    }

    // Simple magnitude spectrum via DFT for chroma bins
    for (let note = 0; note < 12; note++) {
      // Check several octaves
      for (let octave = 1; octave <= 7; octave++) {
        const freq = 440 * Math.pow(2, (note - 9) / 12 + (octave - 4));
        if (freq > sampleRate / 2 || freq < 20) continue;

        const bin = Math.round((freq * fftSize) / sampleRate);
        if (bin < fftSize / 2) {
          // Goertzel-like single-frequency energy
          let real = 0, imag = 0;
          const w = (2 * Math.PI * bin) / fftSize;
          for (let i = 0; i < fftSize; i++) {
            real += frame[i] * Math.cos(w * i);
            imag += frame[i] * Math.sin(w * i);
          }
          chroma[note] += Math.sqrt(real * real + imag * imag);
        }
      }
    }
    frameCount++;

    // Limit analysis to first 30 seconds for performance
    if (start > sampleRate * 30) break;
  }

  // Normalize chroma
  for (let i = 0; i < 12; i++) chroma[i] /= frameCount || 1;

  // Correlate with key profiles
  let bestKey = 'C Major';
  let bestCorr = -Infinity;

  for (let shift = 0; shift < 12; shift++) {
    let majorCorr = 0, minorCorr = 0;
    for (let i = 0; i < 12; i++) {
      const ci = (i + shift) % 12;
      majorCorr += chroma[ci] * MAJOR_PROFILE[i];
      minorCorr += chroma[ci] * MINOR_PROFILE[i];
    }
    if (majorCorr > bestCorr) { bestCorr = majorCorr; bestKey = `${KEY_NAMES[shift]} Major`; }
    if (minorCorr > bestCorr) { bestCorr = minorCorr; bestKey = `${KEY_NAMES[shift]} Minor`; }
  }

  return bestKey;
}

// ============ Loudness Analysis ============
export function analyzeLoudness(audioBuffer: AudioBuffer): { loudness: number; dynamicRange: number } {
  const data = audioBuffer.getChannelData(0);
  const windowSize = Math.floor(audioBuffer.sampleRate * 0.4); // 400ms windows (LUFS-like)

  let totalSquared = 0;
  const windowEnergies: number[] = [];

  const maxSamples = Math.min(data.length, audioBuffer.sampleRate * 30);
  for (let i = 0; i < maxSamples; i++) {
    totalSquared += data[i] * data[i];
  }

  for (let start = 0; start < maxSamples - windowSize; start += windowSize) {
    let windowSquared = 0;
    for (let i = start; i < start + windowSize; i++) {
      windowSquared += data[i] * data[i];
    }
    windowEnergies.push(windowSquared / windowSize);
  }

  const meanSquared = totalSquared / maxSamples;
  const loudnessLUFS = -0.691 + 10 * Math.log10(meanSquared + 1e-10);

  // Dynamic range: difference between loud and quiet parts
  windowEnergies.sort((a, b) => a - b);
  const quiet = windowEnergies[Math.floor(windowEnergies.length * 0.1)] || 1e-10;
  const loud = windowEnergies[Math.floor(windowEnergies.length * 0.9)] || 1e-10;
  const dynamicRange = 10 * Math.log10(loud / quiet);

  return {
    loudness: Math.round(loudnessLUFS * 10) / 10,
    dynamicRange: Math.round(dynamicRange * 10) / 10,
  };
}

// ============ Full Analysis Pipeline ============
export async function analyzeAudio(audioBuffer: AudioBuffer): Promise<{
  bpm: number;
  key: string;
  loudness: number;
  dynamicRange: number;
}> {
  // Run analyses
  const bpm = detectBPM(audioBuffer);
  const key = detectKey(audioBuffer);
  const { loudness, dynamicRange } = analyzeLoudness(audioBuffer);

  return { bpm, key, loudness, dynamicRange };
}
