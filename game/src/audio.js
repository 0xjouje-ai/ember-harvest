// Ember Harvest — all sound is synthesized with WebAudio: short oscillator blips,
// no audio files, nothing fetched. The context is created only after the first
// user gesture, so a headless screenshot run stays silent.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freqFrom, freqTo, dur, type, gain) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  catchEmber(combo) {
    const step = Math.min(combo, 8);
    this.tone(520 + step * 55, 780 + step * 55, 0.09, 'sine', 0.16);
  }

  missEmber() {
    this.tone(220, 140, 0.12, 'triangle', 0.07);
  }

  hitMeteor() {
    this.tone(160, 42, 0.28, 'sawtooth', 0.22);
    this.tone(90, 38, 0.32, 'square', 0.1);
  }

  heart() {
    this.tone(660, 660, 0.1, 'sine', 0.14);
    this.tone(880, 880, 0.16, 'sine', 0.14);
  }

  nova() {
    this.tone(440, 1760, 0.3, 'sine', 0.16);
  }

  waveClear() {
    [523, 659, 784, 1047].forEach((f, i) => {
      setTimeout(() => this.tone(f, f, 0.14, 'triangle', 0.14), i * 90);
    });
  }

  gameOver() {
    [392, 330, 262, 196].forEach((f, i) => {
      setTimeout(() => this.tone(f, f * 0.94, 0.22, 'triangle', 0.16), i * 160);
    });
  }

  start() {
    this.tone(262, 523, 0.16, 'triangle', 0.14);
  }
}
