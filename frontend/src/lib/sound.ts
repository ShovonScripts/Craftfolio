export type SoundProfile = 'drop' | 'tactile' | 'off';

export const CRAFTFOLIO_SUCCESS_CHIME_EVENT = 'craftfolio:sound-success';

const MIN_TAP_INTERVAL_MS = 65;

type AudioContextConstructor = new () => AudioContext;

export function resolveSoundProfile(
  settings?: Record<string, unknown> | null,
): SoundProfile {
  const rawProfile = settings?.sound_profile;
  if (rawProfile === 'off' || rawProfile === 'tactile' || rawProfile === 'drop') {
    return rawProfile;
  }
  return 'drop';
}

function getAudioContextConstructor(): AudioContextConstructor | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const win = window as Window & {
    AudioContext?: AudioContextConstructor;
    webkitAudioContext?: AudioContextConstructor;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

export function notifySuccessSound(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CRAFTFOLIO_SUCCESS_CHIME_EVENT));
  }
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private lastTapAt = 0;

  private ensureContext(): AudioContext | null {
    const Ctor = getAudioContextConstructor();
    if (!Ctor) {
      return null;
    }

    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new Ctor();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }

    return this.ctx;
  }

  public playTap(profile: SoundProfile, bypassThrottle = false): void {
    if (profile === 'off') {
      return;
    }

    const nowMs = Date.now();
    if (!bypassThrottle && nowMs - this.lastTapAt < MIN_TAP_INTERVAL_MS) {
      return;
    }
    this.lastTapAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }

    if (profile === 'drop') {
      this.synthesizeDrop(ctx);
      return;
    }

    this.synthesizeTactile(ctx);
  }

  public playSuccess(): void {
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }

    const now = ctx.currentTime;
    const notes = [587.33, 880];

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.036, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.26);
    });
  }

  private synthesizeDrop(ctx: AudioContext): void {
    const now = ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(480 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(910 * jitter, now + 0.038);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.046, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.052);
  }

  private synthesizeTactile(ctx: AudioContext): void {
    const now = ctx.currentTime;
    const jitter = 0.95 + Math.random() * 0.1;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(145 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(46, now + 0.028);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.036);

    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * 0.01));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      channel[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1850, now);
    filter.Q.setValueAtTime(1.2, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.022, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.01);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    noise.start(now);
  }
}

export const soundEngine = new SoundEngine();
