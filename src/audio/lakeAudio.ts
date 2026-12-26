/**
 * Procedural Web Audio API twilight lake soundscape:
 * Gentle filtered pink-noise shoreline lapping + soft harmonic wind chime pad.
 * Requires zero external audio assets and respects browser autoplay policies.
 */
class TwilightLakeAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private lfoOsc: OscillatorNode | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private active = false;

  public toggle(): boolean {
    if (this.active) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  public isActive(): boolean {
    return this.active;
  }

  private start(): void {
    if (this.active) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const ctx = this.ctx;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 1.4);
    master.connect(ctx.destination);
    this.masterGain = master;

    // 1) Pink-ish noise buffer for calm water lapping
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.7;

    // Slow wave-swell LFO modulating water cutoff frequency
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.14; // ~7 sec lake swell cycle
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const waterGain = ctx.createGain();
    waterGain.gain.value = 0.55;

    noise.connect(filter);
    filter.connect(waterGain);
    waterGain.connect(master);

    noise.start();
    lfo.start();
    this.noiseSource = noise;
    this.lfoOsc = lfo;

    // 2) Subtle twilight harmonic pad (D2 + A2 fifth)
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.045;
    droneGain.connect(master);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 146.83; // D3
    osc1.connect(droneGain);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = 220.0; // A3
    osc2.connect(droneGain);

    osc1.start();
    osc2.start();
    this.droneOsc1 = osc1;
    this.droneOsc2 = osc2;

    this.active = true;
  }

  public stop(): void {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.001), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

    const noise = this.noiseSource;
    const lfo = this.lfoOsc;
    const osc1 = this.droneOsc1;
    const osc2 = this.droneOsc2;

    setTimeout(() => {
      try {
        noise?.stop();
        lfo?.stop();
        osc1?.stop();
        osc2?.stop();
      } catch {
        // Ignore already stopped nodes
      }
    }, 650);

    this.noiseSource = null;
    this.lfoOsc = null;
    this.droneOsc1 = null;
    this.droneOsc2 = null;
    this.active = false;
  }
}

export const lakeAudio = new TwilightLakeAudio();
