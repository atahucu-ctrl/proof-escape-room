// WebAudio synth SFX for PROOF v2. No audio files, no network.
// Bells for the clock chime, a two-part cat meow, scale ding, steam hiss,
// dough bubbles, oven crackle, lock clunks and the dawn arpeggio.
let ctx = null;
function ac() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}
function tone(freq, dur = 0.12, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator(), g = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function noise(dur = 0.2, gain = 0.05, freq = 800, delay = 0) {
  const a = ac(); if (!a) return;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination);
  src.start(a.currentTime + delay);
}
// Bell partials: fundamental + bright overtone, long decay.
function bell(freq, delay = 0, gain = 0.13) {
  tone(freq, 0.9, 'sine', gain, null, delay);
  tone(freq * 2.76, 0.45, 'sine', gain * 0.45, null, delay);
  tone(freq * 5.4, 0.18, 'sine', gain * 0.18, null, delay);
}
export const BELL_FREQ = { low: 392, mid: 587, high: 880 };

export const sfx = {
  click: () => tone(620, 0.06, 'triangle', 0.08),
  beep: (d = 0) => tone(700 + Number(d || 0) * 40, 0.09, 'square', 0.05),
  wrong: () => { tone(180, 0.22, 'sawtooth', 0.09); tone(150, 0.28, 'sawtooth', 0.09, null, 0.1); },
  ding: () => { tone(1180, 0.3, 'sine', 0.14); tone(1770, 0.4, 'sine', 0.09, null, 0.07); },
  scaleDing: () => { bell(1568, 0, 0.10); bell(2093, 0.09, 0.08); },
  bubble: () => { for (let i = 0; i < 6; i++) tone(300 + Math.random() * 500, 0.14, 'sine', 0.07, 900, i * 0.09); },
  crackle: () => { noise(0.35, 0.08, 500); noise(0.2, 0.05, 1400, 0.08); },
  steam: () => { noise(0.7, 0.10, 3200); noise(0.5, 0.06, 1800, 0.12); },
  pour: () => { noise(0.45, 0.05, 900); tone(420, 0.3, 'sine', 0.04, 300); },
  stir: () => { noise(0.3, 0.04, 600); tone(240, 0.25, 'triangle', 0.05, 320, 0.1); },
  unlock: () => { tone(520, 0.1, 'triangle', 0.12); tone(780, 0.16, 'triangle', 0.12, null, 0.1); tone(1180, 0.35, 'sine', 0.12, null, 0.2); noise(0.12, 0.05, 2400, 0.05); },
  escape: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.4, 'triangle', 0.13, null, i * 0.14)),
  collapse: () => tone(400, 0.9, 'sine', 0.14, 80),
  bell: name => bell(BELL_FREQ[name] ?? 587),
  chime: sequence => sequence.forEach((name, i) => bell(BELL_FREQ[name] ?? 587, i * 0.42)),
  meow: () => { // two-part synth meow: rise, then fall with a little vibrato
    tone(640, 0.16, 'sawtooth', 0.045, 940);
    tone(940, 0.30, 'sawtooth', 0.045, 560, 0.15);
    tone(1280, 0.2, 'triangle', 0.02, 900, 0.15);
  },
  purr: () => { for (let i = 0; i < 8; i++) tone(58, 0.09, 'sine', 0.10, null, i * 0.11); },
};
