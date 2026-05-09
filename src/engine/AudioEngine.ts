import * as Tone from 'tone';
import { useAudioStore } from '../store/audioStore';

class AudioEngine {
  private static instance: AudioEngine;
  private player: Tone.Player | null = null;
  private effectNodes: Map<string, Tone.ToneAudioNode> = new Map();
  private analyserNode: Tone.Analyser | null = null;
  private fftAnalyser: Tone.FFT | null = null;
  private gainNode: Tone.Gain | null = null;
  private isInitialized = false;
  private animFrameId: number | null = null;

  private constructor() {}

  static getInstance(): AudioEngine {
    if (!AudioEngine.instance) {
      AudioEngine.instance = new AudioEngine();
    }
    return AudioEngine.instance;
  }

  async init() {
    if (this.isInitialized) return;
    await Tone.start();
    this.gainNode = new Tone.Gain(0.8).toDestination();
    this.analyserNode = new Tone.Analyser('waveform', 256);
    this.fftAnalyser = new Tone.FFT(2048);
    this.gainNode.connect(this.analyserNode);
    this.gainNode.connect(this.fftAnalyser);
    this.isInitialized = true;
  }

  async loadFile(file: File): Promise<AudioBuffer> {
    await this.init();
    this.dispose();

    const arrayBuffer = await file.arrayBuffer();
    const audioBuffer = await Tone.getContext().decodeAudioData(arrayBuffer);

    this.player = new Tone.Player(audioBuffer);
    this.rebuildChain();

    return audioBuffer;
  }

  async rebuildChain() {
    if (!this.player || !this.gainNode) return;

    this.player.disconnect();
    this.effectNodes.forEach((node) => { try { node.disconnect(); } catch {} });

    const store = useAudioStore.getState();
    const enabledEffects = store.effects.filter((e) => e.enabled && !store.isBypassMode);

    // Build effects based on enabled configs
    const newNodes: Tone.ToneAudioNode[] = [];
    this.effectNodes.clear();

    for (const effect of enabledEffects) {
      const node = await this.createEffectNode(effect.id, effect.params, this.player);
      if (node) {
        this.effectNodes.set(effect.id, node);
        newNodes.push(node);
      }
    }

    if (newNodes.length > 0) {
      this.player.chain(...newNodes, this.gainNode);
    } else {
      this.player.connect(this.gainNode);
    }
  }

  private async createEffectNode(id: string, params: { name: string; value: number }[], targetPlayer: Tone.Player | null): Promise<Tone.ToneAudioNode | null> {
    const p = (name: string) => params.find((x) => x.name === name)?.value ?? 0;

    switch (id) {
      case 'reverb': {
        const rev = new Tone.Reverb({ decay: p('decay'), preDelay: p('preDelay') / 1000 });
        rev.wet.value = p('mix') / 100;
        await rev.ready;
        return rev;
      }
      case 'compressor': {
        return new Tone.Compressor({
          threshold: p('threshold'), ratio: p('ratio'),
          attack: p('attack') / 1000, release: p('release') / 1000,
        });
      }
      case 'eq': {
        const eq = new Tone.EQ3({
          low: p('low'), mid: p('mid'), high: p('high'),
        });
        return eq;
      }
      case 'bassBoost': {
        const filter = new Tone.Filter({ frequency: p('frequency'), type: 'lowshelf', gain: p('amount') });
        return filter;
      }
      case 'pitchShift': {
        return new Tone.PitchShift({ pitch: p('semitones') + p('fineTune') / 100 });
      }
      case 'stereoWiden': {
        return new Tone.StereoWidener({ width: p('width') / 100 });
      }
      case 'loudness': {
        const limiter = new Tone.Limiter(p('ceiling'));
        const gain = new Tone.Gain(Tone.dbToGain(p('gain')));
        gain.connect(limiter);
        return gain;
      }
      case 'denoise': {
        // High-pass + gate to simulate denoising
        const filter = new Tone.Filter({ frequency: 80 + p('reduction') * 2, type: 'highpass' });
        return filter;
      }
      case 'harmonic': {
        const dist = new Tone.Chebyshev(Math.max(1, Math.round(p('amount') / 20)));
        dist.wet.value = p('amount') / 200;
        return dist;
      }
      case 'vinyl': {
        const filter = new Tone.Filter({ frequency: 8000 - p('warmth') * 50, type: 'lowpass' });
        return filter;
      }
      case 'mastering': {
        const comp = new Tone.Compressor({ threshold: -15, ratio: 3, attack: 0.01, release: 0.1 });
        const eq = new Tone.EQ3({ low: p('warmth') / 15, mid: 0, high: p('brightness') / 12 });
        const lim = new Tone.Limiter(-1);
        comp.connect(eq);
        eq.connect(lim);
        return comp;
      }
      case 'slowedReverb': {
        const rev = new Tone.Reverb({ decay: 4 });
        rev.wet.value = p('reverbMix') / 100;
        if (targetPlayer) {
          targetPlayer.playbackRate = 1 - p('slowAmount') / 100;
        }
        await rev.ready;
        return rev;
      }
      case 'nightcore': {
        if (targetPlayer) {
          targetPlayer.playbackRate = 1 + p('speedUp') / 100;
        }
        const ps = new Tone.PitchShift({ pitch: p('pitchUp') });
        return ps;
      }
      case 'vaporwave': {
        if (targetPlayer) {
          targetPlayer.playbackRate = 1 - p('slowDown') / 100;
        }
        const rev = new Tone.Reverb({ decay: 5 });
        rev.wet.value = p('reverb') / 100;
        await rev.ready;
        return rev;
      }
      case 'spatial': {
        const rev = new Tone.Reverb({ decay: 1.5 });
        rev.wet.value = p('depth') / 200;
        const widen = new Tone.StereoWidener({ width: p('width') / 100 });
        rev.connect(widen);
        await rev.ready;
        return rev;
      }
      case 'transient': {
        const comp = new Tone.Compressor({
          threshold: -20, ratio: p('attack') > 0 ? 1 : 4,
          attack: p('attack') > 0 ? 0.001 : 0.05,
          release: p('sustain') > 0 ? 0.5 : 0.05,
        });
        return comp;
      }
      case 'tape': {
        const dist = new Tone.Chebyshev(2);
        dist.wet.value = p('saturation') / 200;
        return dist;
      }
      case 'tempo': {
        if (targetPlayer) {
          targetPlayer.playbackRate = p('rate') / 100;
        }
        return null;
      }
      default:
        return null;
    }
  }

  play() {
    if (!this.player) return;
    const store = useAudioStore.getState();

    if (this.player.state === 'stopped') {
      this.player.start(undefined, store.currentTime);
    }
    Tone.getTransport().start();
    store.setPlaying(true);
    this.startTimeUpdate();
  }

  pause() {
    if (!this.player) return;
    if (this.player.state === 'started') {
      this.player.stop();
    }
    Tone.getTransport().pause();
    useAudioStore.getState().setPlaying(false);
    this.stopTimeUpdate();
  }

  stop() {
    if (!this.player) return;
    if (this.player.state === 'started') {
      this.player.stop();
    }
    Tone.getTransport().stop();
    const store = useAudioStore.getState();
    store.setPlaying(false);
    store.setCurrentTime(0);
    this.stopTimeUpdate();
  }

  seek(time: number) {
    const store = useAudioStore.getState();
    store.setCurrentTime(time);
    if (store.isPlaying && this.player) {
      this.player.stop();
      this.player.start(undefined, time);
    }
  }

  setVolume(vol: number) {
    if (this.gainNode) {
      this.gainNode.gain.value = vol;
    }
  }

  getWaveformData(): Float32Array {
    if (!this.analyserNode) return new Float32Array(256);
    return this.analyserNode.getValue() as Float32Array;
  }

  getFFTData(): Float32Array {
    if (!this.fftAnalyser) return new Float32Array(1024);
    return this.fftAnalyser.getValue() as Float32Array;
  }

  private startTimeUpdate() {
    const update = () => {
      if (this.player && this.player.state === 'started') {
        const store = useAudioStore.getState();
        // Use a simpler approach: track time via requestAnimationFrame
        const newTime = Math.min(store.currentTime + 1 / 60, store.duration);
        store.setCurrentTime(newTime);

        if (newTime >= store.duration) {
          if (store.isLooping) {
            this.seek(0);
            this.play();
          } else {
            this.stop();
          }
        }
      }
      this.animFrameId = requestAnimationFrame(update);
    };
    this.animFrameId = requestAnimationFrame(update);
  }

  private stopTimeUpdate() {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  dispose() {
    this.stopTimeUpdate();
    if (this.player) {
      try { this.player.stop(); } catch {}
      this.player.dispose();
      this.player = null;
    }
    this.effectNodes.forEach((node) => { try { node.dispose(); } catch {} });
    this.effectNodes.clear();
    // Reset playback rate
  }

  getPlayer(): Tone.Player | null {
    return this.player;
  }

  isReady(): boolean {
    return this.player !== null;
  }

  async exportOffline(): Promise<AudioBuffer | null> {
    const store = useAudioStore.getState();
    if (!store.audioBuffer) return null;

    const buffer = store.audioBuffer;
    const duration = buffer.duration;

    const renderedBuffer = await Tone.Offline(async () => {
      const player = new Tone.Player(buffer);
      const gainNode = new Tone.Gain(0.8).toDestination();

      const enabledEffects = store.effects.filter((e) => e.enabled && !store.isBypassMode);
      const newNodes: Tone.ToneAudioNode[] = [];

      for (const effect of enabledEffects) {
        // Need to pass the context explicitly or Tone.Offline handles it because it sets the global context during the callback
        const node = await this.createEffectNode(effect.id, effect.params, player);
        if (node) {
          newNodes.push(node);
        }
      }

      if (newNodes.length > 0) {
        player.chain(...newNodes, gainNode);
      } else {
        player.connect(gainNode);
      }

      player.start(0);
    }, duration);

    return renderedBuffer.get() as AudioBuffer;
  }
}

export const audioEngine = AudioEngine.getInstance();
