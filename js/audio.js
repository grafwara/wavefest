/* Soundeffekte und Tongenerator – komplett per WebAudio erzeugt (keine Dateien) */
window.SFX = (() => {
  let ctx = null, master = null, on = true;
  try { on = localStorage.getItem('wf_sound') !== '0'; } catch (e) { /* egal */ }

  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
      master = ctx.createGain();
      master.gain.value = 0.22;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(f, d = 0.1, type = 'square', vol = 0.5, when = 0, slideTo = null) {
    if (!on) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime + when;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + d);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + d + 0.03);
  }

  function noise(d = 0.2, vol = 0.4, when = 0, hp = 800, type = 'highpass') {
    if (!on) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime + when;
    const len = Math.floor(c.sampleRate * d);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = hp;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t); src.stop(t + d + 0.03);
  }

  function kick(when = 0, vol = 0.9) { tone(150, 0.32, 'sine', vol, when, 40); }

  /* Dauer-Sinuston für den Bass-Drop (Frequenz live änderbar) */
  const synth = {
    o: null, g: null,
    start(f) {
      if (!on) return;
      const c = ac(); if (!c) return;
      if (!this.o) {
        this.o = c.createOscillator(); this.g = c.createGain();
        this.o.type = 'sine'; this.g.gain.value = 0.0001;
        this.o.connect(this.g); this.g.connect(master); this.o.start();
      }
      this.o.frequency.setTargetAtTime(f, c.currentTime, 0.02);
      this.g.gain.setTargetAtTime(f < 120 ? 1.2 : 0.7, c.currentTime, 0.03);
    },
    stop() {
      if (!this.o || !ctx) return;
      const o = this.o, g = this.g;
      g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05);
      setTimeout(() => { try { o.stop(); o.disconnect(); g.disconnect(); } catch (e) { /* egal */ } }, 300);
      this.o = null; this.g = null;
    }
  };

  const api = {
    click() { tone(660, 0.04, 'square', 0.25); },
    select() { tone(880, 0.05, 'square', 0.25); },
    good() { tone(523, 0.08, 'square', 0.4); tone(659, 0.08, 'square', 0.4, 0.07); tone(988, 0.16, 'square', 0.4, 0.14); },
    bad() { tone(200, 0.28, 'sawtooth', 0.45, 0, 70); noise(0.18, 0.25); },
    fans() { tone(1319, 0.05, 'square', 0.22); tone(1760, 0.14, 'square', 0.22, 0.05); },
    combo(n) { [0, 1, 2].forEach(i => tone(440 + n * 110 + i * 120, 0.07, 'triangle', 0.4, i * 0.06)); },
    cheer() { noise(0.9, 0.35, 0, 900, 'bandpass'); noise(0.7, 0.22, 0.15, 1600, 'bandpass'); },
    act() {
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.13, 'square', 0.3, i * 0.1));
      kick(0); kick(0.4); kick(0.8);
    },
    hit() { noise(0.15, 0.5, 0, 1500); tone(260, 0.18, 'square', 0.5, 0, 90); },
    zap() { noise(0.35, 0.5, 0, 2000); tone(1400, 0.35, 'sawtooth', 0.35, 0, 90); },
    boom() { noise(0.6, 0.6, 0, 120, 'lowpass'); tone(90, 0.5, 'sawtooth', 0.4, 0, 30); },
    klack() { noise(0.06, 0.6, 0, 2500); tone(120, 0.25, 'square', 0.4, 0.02, 60); },
    hum() { tone(100, 0.6, 'sawtooth', 0.18); tone(50, 0.6, 'sine', 0.5); },
    drop() {
      tone(400, 0.6, 'sawtooth', 0.25, 0, 60);
      noise(0.6, 0.25, 0, 3000);
      for (let i = 0; i < 8; i++) kick(0.65 + i * 0.24, 1);
      [55, 55, 73, 65].forEach((f, i) => tone(f, 0.46, 'sawtooth', 0.35, 0.65 + i * 0.48));
    },
    over() { [392, 330, 262, 196, 131].forEach((f, i) => tone(f, 0.32, 'sawtooth', 0.32, i * 0.24)); },
    win() {
      const m = [523, 523, 784, 784, 880, 1047, 880, 784, 1047, 1319, 1568];
      m.forEach((f, i) => tone(f, 0.16, 'square', 0.3, i * 0.12));
      m.forEach((f, i) => tone(f / 2, 0.16, 'triangle', 0.3, i * 0.12));
      for (let i = 0; i < 12; i++) kick(i * 0.24, 0.8);
    },
    tick() { tone(1200, 0.025, 'square', 0.12); },
    whoosh() { noise(0.12, 0.25, 0, 3000); },
    beep(f, d = 0.7) { tone(f, d, 'sine', f < 120 ? 1 : 0.6); },
    synth,
    get on() { return on; },
    unlock() { ac(); },
    toggle() {
      on = !on;
      if (!on) synth.stop();
      try { localStorage.setItem('wf_sound', on ? '1' : '0'); } catch (e) { /* egal */ }
      if (on) api.click();
      return on;
    }
  };
  return api;
})();
