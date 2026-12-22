// PROOF v3 — feed the starter, the dough lifts the key.
// One room, three locks, a cross-chained recipe of an escape, dawn coming.
// No start banner: the room is the menu, mid-game from the first frame.
// Landscape fits the whole 1280x720 room; portrait phones get the room
// across the top with big message/inventory bars beneath. ?seed=N
// re-rolls recipe code, temperatures, radio frequency and chime (every
// clue follows). Deterministic screenshot states:
// ?shot=cover|dial|keypad|escape&seed=7
import { HOTSPOTS } from './data.js';
import {
  adjustRadio, adjustScale, checkScale, clickHotspot, createState, hint,
  pressKeypad, setDial, startGame, tick,
} from './state.js';
import { draw, panelButtons } from './render.js';
import { sfx, sfxFor } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed') ?? 7) || 7;
let s = startGame(createState(seed));
let view = { scale: 1, ox: 0, oy: 0 };

function shotState(name) {
  const st = startGame(createState(seed));
  st.elapsed = 168; st.dawnLeft = 372; st.lastProgressAt = 168;
  st.vented = true; st.calibrated = true; st.dialValue = st.variant.dialTemp;
  st.cluesFound = new Set(['recipe-code', 'dial-temp', 'calibration', 'steam-vent',
    'mother-feed', 'key-in-jar', 'oven-risk', 'honey-boost', 'scale-salt',
    'cat-milk', 'chime-order', 'radio-static', 'mill-wheat', 'mouse-trade', 'basket-timing']);
  if (name === 'cover') {
    // mid-game: two locks open, Mother fed and climbing, inventory full
    st.locks.dial = true; st.locks.keypad = true;
    st.chimeDone = true; st.radioHeard = true; st.chimeHeard = true;
    st.catStage = 1; st.mouseStage = 1; st.oven = 1;
    st.fed = true; st.honeyFed = true; st.rise = 62;
    st.inventory = ['spoon', 'crank-handle', 'honey', 'seeds', 'rye', 'oats', 'fish'];
    st.message = 'Mother climbs, honey-warm. The brass key glints nearer the surface…';
  } else if (name === 'dial') {
    st.screen = 'dial';
    st.inventory = ['crumb', 'crank-handle'];
    st.message = 'Vent ✓ · calibrated in ice ✓ · dial note + offset.';
  } else if (name === 'keypad') {
    st.locks.dial = true; st.screen = 'keypad'; st.keypadEntry = st.variant.code.slice(0, 2);
    st.inventory = ['flour', 'water', 'measured-salt', 'spoon', 'honey'];
    st.chimeDone = true; st.oven = 1;
    st.message = 'The recipe card is the code: first digit of each amount, in order.';
  } else if (name === 'escape') {
    st.locks = { dial: true, keypad: true, chain: true };
    st.chimeDone = true; st.radioHeard = true; st.oven = 1;
    st.fed = true; st.honeyFed = true; st.rise = 100; st.keySurfaced = true;
    st.doorUnlocked = true; st.ending = 'dawn-cat-loaf'; st.screen = 'ended';
    st.score = 2840; st.grade = 'S'; st.dawnLeft = 264;
    st.inventory = ['spoon', 'crank-handle', 'loaf', 'cat-friend'];
    st.achievements = new Set(['first-lock', 'calibrator', 'mouse-trader', 'miller',
      'perfect-weigh', 'cat-friend', 'radio-ear', 'chime-master', 'basket-timer',
      'mother-risen', 'loaf-keeper']);
    st.message = 'Out at dawn, cat & loaf.';
  }
  return st;
}
const shot = params.get('shot');
if (shot) s = shotState(shot);

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

function toWorld(ev) {
  const r = canvas.getBoundingClientRect();
  const px = (ev.clientX - r.left) * (canvas.width / r.width);
  const py = (ev.clientY - r.top) * (canvas.height / r.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}

function handleButton(id) {
  if (id === 'close') { s.screen = 'room'; return 'close'; }
  if (id.startsWith('dial') && id !== 'dial-set') { s.dialValue = Math.max(10, Math.min(40, s.dialValue + Number(id.slice(4)))); sfx.click(); return 'dial-adj'; }
  if (id === 'dial-set') { const r = setDial(s, s.dialValue); if (r === 'opened') sfx.unlock(); else sfx.wrong(); return r; }
  if (id.startsWith('key-')) {
    const k = id.slice(4);
    if (k === 'C' || k === '⌫') { s.keypadEntry = k === 'C' ? '' : s.keypadEntry.slice(0, -1); sfx.click(); return 'key-clear'; }
    const r = pressKeypad(s, k); if (r === 'opened') sfx.unlock(); else if (r === 'wrong') sfx.wrong(); else sfx.click(); return r;
  }
  if (id.startsWith('scale') && id !== 'scale-check') { adjustScale(s, Number(id.slice(5, -1))); sfx.click(); return 'scale-adj'; }
  if (id === 'scale-check') { const r = checkScale(s); if (r === 'exact') sfx.ding(); else sfx.wrong(); return r; }
  if (id.startsWith('radio')) { const r = adjustRadio(s, Number(id.slice(5)) / 10); if (r === 'heard') sfx.ding(); else sfx.static(); return r; }
  return 'button';
}

canvas.addEventListener('pointerdown', ev => {
  const p = toWorld(ev);
  for (const b of panelButtons(s)) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { handleButton(b.id); return; }
  }
  if (s.screen !== 'room') return;
  const hits = HOTSPOTS.filter(h => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h)
    .sort((a, b) => a.w * a.h - b.w * b.h);
  if (hits.length) {
    const code = clickHotspot(s, hits[0].id);
    sfxFor(code, hits[0].id);
    status.textContent = s.message;
  }
});
canvas.addEventListener('pointermove', ev => {
  if (s.screen !== 'room') { s.hover = null; return; }
  const p = toWorld(ev);
  const hits = HOTSPOTS.filter(h => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h)
    .sort((a, b) => a.w * a.h - b.w * b.h);
  s.hover = hits[0]?.id ?? null;
  canvas.style.cursor = hits.length ? 'pointer' : 'default';
});

window.addEventListener('keydown', ev => {
  const k = ev.key;
  if (/^[0-9]$/.test(k) && s.screen === 'keypad') { handleButton(`key-${k}`); return; }
  if (k === 'Escape') { s.screen = s.screen === 'ended' ? s.screen : 'room'; return; }
  if (k === 'ArrowLeft' || k === 'ArrowRight') {
    const d = k === 'ArrowLeft' ? -1 : 1;
    if (s.screen === 'dial') s.dialValue = Math.max(10, Math.min(40, s.dialValue + d));
    if (s.screen === 'scale') adjustScale(s, d);
    if (s.screen === 'radio') adjustRadio(s, d / 10);
    return;
  }
  if (k === 'Enter') {
    if (s.screen === 'dial') handleButton('dial-set');
    if (s.screen === 'scale') handleButton('scale-check');
    return;
  }
  switch (k.toLowerCase()) {
    case 'j': s.screen = s.screen === 'journal' ? 'room' : 'journal'; break;
    case 'h': s.message = hint(s); status.textContent = s.message; break;
    case 'p': s.paused = !s.paused; s.message = s.paused ? 'Paused. Dawn holds its breath.' : 'Dawn resumes.'; break;
    case 'r': s = startGame(createState(seed)); break;
    case 'n': seed = Math.floor(Math.random() * 100000); s = startGame(createState(seed)); break;
  }
});

let last = performance.now(), bubbleAt = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shot) tick(s, dt);
  if (s.fed && !s.ending && now - bubbleAt > 1400) { bubbleAt = now; if (!shot) sfx.bubble(); }
  view = draw(ctx, s, now / 1000, canvas.width, canvas.height);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
