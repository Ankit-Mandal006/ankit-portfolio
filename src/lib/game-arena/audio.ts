import type { SimEvent } from "./types";

class ChiptuneAudio {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.createNoiseBuffer();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer() {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * 0.45);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    // Slightly stepped LFSR-style retro noise
    let last = 0;
    for (let i = 0; i < length; i++) {
      if (i % 4 === 0) last = Math.random() * 2 - 1;
      data[i] = last;
    }
    this.noiseBuffer = buffer;
  }

  public unlock() {
    this.ensureContext();
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private noise(duration: number, volume: number, cutoff = 1200) {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + duration);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  public playEvents(events: SimEvent[]) {
    if (this.muted || events.length === 0) return;
    for (const ev of events) {
      const pitchJitter = 0.92 + Math.random() * 0.16;
      switch (ev.type) {
        case "laser":
          this.tone(760 * pitchJitter, 190 * pitchJitter, 0.085, "square", 0.055);
          break;
        case "enemyLaser":
          this.tone(320 * pitchJitter, 130, 0.12, "sawtooth", 0.045);
          break;
        case "asteroidHit":
          this.tone(180 * pitchJitter, 90, 0.06, "triangle", 0.08);
          break;
        case "asteroidBreak":
          this.noise(
            ev.size === "large" ? 0.28 : 0.16,
            ev.size === "large" ? 0.14 : 0.09,
            ev.size === "large" ? 900 : 1400
          );
          this.tone(ev.size === "large" ? 150 : 210, 48, 0.16, "square", 0.05);
          break;
        case "enemyHit":
          this.tone(420 * pitchJitter, 180, 0.07, "square", 0.06);
          break;
        case "enemyKill":
          this.noise(0.24, 0.13, 1800);
          this.tone(520, 110, 0.18, "sawtooth", 0.07);
          break;
        case "playerHit":
          this.noise(0.32, 0.18, 700);
          this.tone(190, 42, 0.28, "sawtooth", 0.11);
          break;
        case "dash":
          this.noise(0.14, 0.07, 2600);
          this.tone(240, 680, 0.11, "triangle", 0.06);
          break;
        case "pickup":
          this.tone(587, 587, 0.05, "square", 0.055, 0);
          this.tone(880, 880, 0.08, "square", 0.055, 0.05);
          break;
        case "powerup":
          this.tone(523, 523, 0.06, "square", 0.065, 0);
          this.tone(659, 659, 0.06, "square", 0.065, 0.06);
          this.tone(784, 784, 0.06, "square", 0.065, 0.12);
          this.tone(1046, 1046, 0.14, "square", 0.065, 0.18);
          break;
        case "scanTick":
          this.tone(740, 740, 0.04, "triangle", 0.05);
          break;
        case "scanComplete":
          this.tone(523, 523, 0.08, "square", 0.06, 0);
          this.tone(659, 659, 0.08, "square", 0.06, 0.08);
          this.tone(784, 784, 0.08, "square", 0.06, 0.16);
          this.tone(1046, 1046, 0.22, "triangle", 0.09, 0.24);
          break;
        case "waveUp":
          this.tone(440, 440, 0.08, "square", 0.06, 0);
          this.tone(554, 554, 0.08, "square", 0.06, 0.08);
          this.tone(659, 659, 0.14, "square", 0.07, 0.16);
          break;
        case "victory":
          [523, 659, 784, 1046, 987, 1046].forEach((n, i) =>
            this.tone(n, n, i === 5 ? 0.36 : 0.1, "square", 0.075, i * 0.1)
          );
          break;
        case "gameover":
          [392, 349, 311, 261].forEach((n, i) =>
            this.tone(n, n * 0.96, i === 3 ? 0.42 : 0.14, "sawtooth", 0.07, i * 0.14)
          );
          break;
      }
    }
  }
}

export const chiptuneAudio = new ChiptuneAudio();
