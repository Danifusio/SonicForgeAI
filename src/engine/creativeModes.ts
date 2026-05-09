import type { CreativeMode } from '../store/audioStore';

export const creativeModes: CreativeMode[] = [
  {
    id: 'cinematic', name: 'Make It Cinematic', icon: '🎬',
    description: 'Epic, sweeping, film-score quality',
    color: '#00f0ff',
    effects: {
      reverb: { decay: 5, mix: 45, preDelay: 40 },
      eq: { low: 3, lowMid: -1, mid: 0, highMid: 2, high: 4 },
      stereoWiden: { width: 70 },
      compressor: { threshold: -18, ratio: 3, attack: 20, release: 200 },
    },
  },
  {
    id: 'darker', name: 'Make It Darker', icon: '🌑',
    description: 'Moody, deep, and atmospheric',
    color: '#6366f1',
    effects: {
      eq: { low: 4, lowMid: 2, mid: -2, highMid: -3, high: -4 },
      reverb: { decay: 4, mix: 35, preDelay: 30 },
      compressor: { threshold: -15, ratio: 4, attack: 5, release: 150 },
    },
  },
  {
    id: 'huge', name: 'Make It Huge', icon: '💥',
    description: 'Massive, wall-of-sound energy',
    color: '#ff2d55',
    effects: {
      stereoWiden: { width: 85 },
      reverb: { decay: 3, mix: 30, preDelay: 10 },
      bassBoost: { amount: 8, frequency: 80 },
      loudness: { ceiling: -0.5, gain: 8 },
      compressor: { threshold: -12, ratio: 6, attack: 5, release: 80 },
    },
  },
  {
    id: 'ambient', name: 'Ambient Remix', icon: '🌊',
    description: 'Ethereal, spacious, dreamy',
    color: '#06b6d4',
    effects: {
      reverb: { decay: 8, mix: 60, preDelay: 50 },
      stereoWiden: { width: 80 },
      eq: { low: -2, lowMid: 0, mid: -3, highMid: 2, high: 3 },
      tempo: { rate: 80 },
    },
  },
  {
    id: 'club', name: 'Club Mix', icon: '🪩',
    description: 'Pumping, dancefloor-ready',
    color: '#a855f7',
    effects: {
      bassBoost: { amount: 10, frequency: 60 },
      compressor: { threshold: -10, ratio: 8, attack: 1, release: 50 },
      loudness: { ceiling: -0.3, gain: 10 },
      eq: { low: 5, lowMid: -1, mid: -2, highMid: 3, high: 2 },
    },
  },
  {
    id: 'retro80s', name: 'Retro 80s Mode', icon: '📼',
    description: 'Synthwave, gated reverb, warm',
    color: '#f43f5e',
    effects: {
      reverb: { decay: 2, mix: 40, preDelay: 20 },
      eq: { low: 2, lowMid: 3, mid: 1, highMid: 4, high: 3 },
      tape: { saturation: 40, hiss: 15, compression: 50 },
      stereoWiden: { width: 60 },
    },
  },
  {
    id: 'lofi', name: 'Lo-Fi Mode', icon: '☕',
    description: 'Warm, dusty, nostalgic vibes',
    color: '#d97706',
    effects: {
      vinyl: { crackle: 40, warmth: 60, wobble: 25 },
      eq: { low: 2, lowMid: 1, mid: -1, highMid: -3, high: -5 },
      tape: { saturation: 30, hiss: 20, compression: 40 },
      tempo: { rate: 90 },
    },
  },
  {
    id: 'hyperpop', name: 'Hyperpop Mode', icon: '⚡',
    description: 'Distorted, pitched-up, chaotic energy',
    color: '#ec4899',
    effects: {
      pitchShift: { semitones: 3, fineTune: 0 },
      harmonic: { amount: 60, character: 70 },
      loudness: { ceiling: -0.3, gain: 12 },
      stereoWiden: { width: 90 },
      compressor: { threshold: -8, ratio: 10, attack: 0.5, release: 30 },
    },
  },
  {
    id: 'emotional', name: 'Emotional Vocals', icon: '💔',
    description: 'Intimate, raw, emotional clarity',
    color: '#8b5cf6',
    effects: {
      reverb: { decay: 3, mix: 25, preDelay: 30 },
      eq: { low: -3, lowMid: 0, mid: 3, highMid: 4, high: 2 },
      compressor: { threshold: -20, ratio: 3, attack: 10, release: 200 },
      spatial: { depth: 40, width: 45 },
    },
  },
  {
    id: 'spotify', name: 'Spotify Mastering', icon: '🎵',
    description: 'Industry-standard streaming quality',
    color: '#1DB954',
    effects: {
      mastering: { intensity: 60, warmth: 45, brightness: 55 },
      loudness: { ceiling: -1, gain: 5 },
      compressor: { threshold: -16, ratio: 3, attack: 10, release: 150 },
      eq: { low: 1, lowMid: 0, mid: 0, highMid: 1, high: 1 },
    },
  },
];
