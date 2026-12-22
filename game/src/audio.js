// WebAudio synth SFX for PROOF v3. No audio files, no network.
// Bells, cat meow, scale ding, steam hiss, radio static, mill creak,
// dough bubbles and the dawn arpeggio — all oscillators and noise.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur = 0.25, type = 'sine', gain = 0.12, slide = 0) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
}
function noise(dur = 0.4, gain = 0.06, freq = 1800) {
  const c = ac(); if (!c) return;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination); src.start();
}
export const sfx = {
  click: () => tone(660, 0.07, 'triangle', 0.05),
  bellLow: () => { tone(392, 0.9, 'sine', 0.16); tone(784, 0.5, 'sine', 0.05); },
  bellMid: () => { tone(523, 0.9, 'sine', 0.16); tone(1046, 0.5, 'sine', 0.05); },
  bellHigh: () => { tone(659, 0.9, 'sine', 0.16); tone(1318, 0.5, 'sine', 0.05); },
  wrong: () => tone(160, 0.3, 'square', 0.05, -60),
  ding: () => tone(1568, 0.6, 'sine', 0.1),
  hiss: () => noise(0.8, 0.09, 3200),
  static: () => noise(0.5, 0.07, 1200),
  creak: () => tone(110, 0.35, 'sawtooth', 0.04, 90),
  meow: () => { tone(620, 0.22, 'sine', 0.1, 260); setTimeout(() => tone(880, 0.3, 'sine', 0.09, -340), 200); },
  bubble: () => tone(180 + Math.random() * 160, 0.18, 'sine', 0.06, 120),
  clunk: () => { tone(90, 0.25, 'square', 0.12); noise(0.15, 0.05, 500); },
  unlock: () => { tone(740, 0.15, 'triangle', 0.1); setTimeout(() => tone(1108, 0.35, 'triangle', 0.1), 130); },
  dawn: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.7, 'triangle', 0.1), i * 160)),
};
export function sfxFor(code, id) {
  if (id?.startsWith('bell-')) return sfx[{ 'bell-low': 'bellLow', 'bell-mid': 'bellMid', 'bell-high': 'bellHigh' }[id]]();
  const map = {
    vented: 'hiss', calibrated: 'ding', traded: 'ding', crank: 'creak', milled: 'ding',
    spoon: 'meow', follows: 'meow', mixed: 'bubble', basketed: 'bubble', proofed: 'ding',
    fed: 'bubble', honey: 'ding', key: 'unlock', unlocked: 'clunk', escaped: 'dawn',
    wrong: 'wrong', static: 'static', heard: 'ding', oven: 'clunk', taken: 'ding', burnt: 'wrong',
  };
  (sfx[map[code]] ?? sfx.click)();
}
