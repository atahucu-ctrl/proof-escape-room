// WebAudio synth SFX for PROOF. No audio files, no network.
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
function noise(dur = 0.2, gain = 0.05, freq = 800) {
  const a = ac(); if (!a) return;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination); src.start();
}
export const sfx = {
  click: () => tone(620, 0.06, 'triangle', 0.08),
  beep: (d = 0) => tone(700 + Number(d || 0) * 40, 0.09, 'square', 0.05),
  wrong: () => { tone(180, 0.22, 'sawtooth', 0.09); tone(150, 0.28, 'sawtooth', 0.09, null, 0.1); },
  ding: () => { tone(1180, 0.3, 'sine', 0.14); tone(1770, 0.4, 'sine', 0.09, null, 0.07); },
  bubble: () => { for (let i = 0; i < 5; i++) tone(300 + Math.random() * 500, 0.14, 'sine', 0.07, 900, i * 0.09); },
  crackle: () => { noise(0.35, 0.08, 500); noise(0.2, 0.05, 1400); },
  unlock: () => { tone(520, 0.1, 'triangle', 0.12); tone(780, 0.16, 'triangle', 0.12, null, 0.1); tone(1180, 0.35, 'sine', 0.12, null, 0.2); },
  escape: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.13, null, i * 0.14)),
  collapse: () => tone(400, 0.8, 'sine', 0.14, 90),
  meow: () => tone(720, 0.28, 'sawtooth', 0.05, 980),
};
