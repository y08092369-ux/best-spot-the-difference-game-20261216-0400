// All sound is synthesized with WebAudio — no audio files, no network.
// A soft music-box arpeggio loops under the game; finds chime up a pentatonic
// ladder as your combo grows, mistakes thud, and finishing a century plays a
// little fanfare. Everything starts on the first user gesture.

export class CenturyAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.step = 0;
  }

  ensureStarted() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.9;
    this.master.connect(this.ctx.destination);
    this.startMusic();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.9;
  }

  tone(freq, { type = 'sine', dur = 0.35, gain = 0.16, delay = 0, slide = 0 } = {}) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  click() { this.tone(880, { type: 'triangle', dur: 0.08, gain: 0.07 }); }

  // combo 0..11 climbs a pentatonic ladder — the century literally rises.
  found(combo) {
    const ladder = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093, 2349.32];
    const base = ladder[Math.min(combo, ladder.length - 1)];
    this.tone(base, { type: 'sine', dur: 0.5, gain: 0.18 });
    this.tone(base * 1.5, { type: 'sine', dur: 0.42, gain: 0.1, delay: 0.07 });
    this.tone(base * 2, { type: 'triangle', dur: 0.3, gain: 0.05, delay: 0.13 });
  }

  wrong() {
    this.tone(160, { type: 'sawtooth', dur: 0.22, gain: 0.07, slide: -60 });
    this.tone(110, { type: 'square', dur: 0.18, gain: 0.04, delay: 0.03 });
  }

  hint() {
    this.tone(1318.51, { type: 'sine', dur: 0.4, gain: 0.1 });
    this.tone(1760, { type: 'sine', dur: 0.5, gain: 0.08, delay: 0.12 });
  }

  pageTurn() {
    if (!this.ctx) return;
    const dur = 0.28;
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2400, this.ctx.currentTime + dur);
    const env = this.ctx.createGain();
    env.gain.value = 0.12;
    src.connect(filter).connect(env).connect(this.master);
    src.start();
  }

  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51];
    notes.forEach((f, i) => this.tone(f, { type: 'triangle', dur: 0.55, gain: 0.15, delay: i * 0.13 }));
    this.tone(261.63, { type: 'sine', dur: 1.4, gain: 0.1, delay: 0.1 });
    this.tone(392, { type: 'sine', dur: 1.4, gain: 0.08, delay: 0.1 });
  }

  // Gentle music-box loop: a slow chord arpeggio in C major pentatonic.
  startMusic() {
    if (this.musicTimer) return;
    const chords = [
      [261.63, 329.63, 392, 523.25],
      [220, 261.63, 329.63, 440],
      [174.61, 220, 261.63, 349.23],
      [196, 246.94, 293.66, 392],
    ];
    const tick = () => {
      if (!this.ctx) return;
      const bar = Math.floor(this.step / 8) % chords.length;
      const chord = chords[bar];
      const idx = [0, 1, 2, 3, 2, 1, 2, 3][this.step % 8];
      this.tone(chord[idx] * 2, { type: 'sine', dur: 1.1, gain: 0.028 });
      if (this.step % 8 === 0) this.tone(chord[0], { type: 'sine', dur: 2.6, gain: 0.035 });
      this.step++;
    };
    tick();
    this.musicTimer = setInterval(tick, 460);
  }
}
