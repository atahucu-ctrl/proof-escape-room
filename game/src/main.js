// PROOF v2 — feed the starter, the dough lifts the key.
// One room, three locks, a cross-chained recipe of an escape, dawn coming.
// Responsive: landscape fits the whole 1280x720 room; portrait phones get
// big HUD/inventory bars and pan the room by dragging. ?seed=N re-rolls
// the recipe code, cabinet temperature and clock chime (clues follow).
import { createState, tick } from './state.js';
import { W, H, chromeLayout } from './render.js';
import {
  drawScene, drawCover, drawDialPanel, drawKeypadPanel, drawScalePanel,
  drawJournalScreen, drawEnding, drawPaused,
} from './screens.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed') ?? 7) || 7;
const shot = params.get('shot');

let state = createState(seed);
applyShot(state, shot);
let lastEnding = state.ending;

// View transform: world 1280x720 -> screen. Portrait pans horizontally.
const view = { w: 1280, h: 720, scale: 1, ox: 0, oy: 0, portrait: false, panX: 640 };
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  view.w = window.innerWidth;
  view.h = window.innerHeight;
  canvas.width = Math.round(view.w * dpr);
  canvas.height = Math.round(view.h * dpr);
  canvas.style.width = `${view.w}px`;
  canvas.style.height = `${view.h}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  view.dpr = dpr;
  const L = chromeLayout(view.w, view.h);
  view.portrait = L.portrait;
  if (L.portrait) {
    // Room band between HUD+lock chips and message+inventory; scale so the
    // full height of the room fits, pan across its width by dragging.
    const bandTop = L.hudH + 46;
    const bandH = view.h - bandTop - L.msgH - L.invH;
    view.scale = Math.max(view.w / 760, bandH / H);
    const visibleW = view.w / view.scale;
    view.panX = Math.max(visibleW / 2, Math.min(W - visibleW / 2, view.panX));
    view.ox = view.w / 2 - view.panX * view.scale;
    view.oy = bandTop + (bandH - H * view.scale) / 2;
  } else {
    view.scale = Math.min(view.w / W, view.h / H);
    view.ox = (view.w - W * view.scale) / 2;
    view.oy = (view.h - H * view.scale) / 2;
  }
}
window.addEventListener('resize', resize);
resize();

function reset() {
  state = createState(seed);
  state.screen = 'room';
  lastEnding = null;
}
function newSeed() {
  seed += 1;
  reset();
  state.message = `New bake, seed ${seed}: recipe, temperature and chime re-rolled — the clues in the room know.`;
}
attachInput(canvas, () => state, () => view, reset, newSeed);

let prev = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - prev) / 1000);
  prev = now;
  if (view.portrait) resize(); // keep pan clamped while dragging
  if (!shot) tick(state, dt); // shot modes are frozen, deterministic frames
  state.fx.shake = Math.max(0, state.fx.shake - dt * 3.2);
  state.fx.flash = Math.max(0, state.fx.flash - dt * 2.4);
  if (state.ending && state.ending !== lastEnding) {
    lastEnding = state.ending;
    if (state.ending === 'overproof') sfx.collapse();
    else if (state.ending.startsWith('dawn')) sfx.escape();
  }
  const t = shot ? 12.5 : now / 1000; // fixed phase for screenshots
  ctx.save();
  ctx.scale(view.dpr, view.dpr);
  switch (state.screen) {
    case 'cover': drawCover(ctx, state, t, view); break;
    case 'keypad': drawKeypadPanel(ctx, state, t, view); break;
    case 'dial': drawDialPanel(ctx, state, t, view); break;
    case 'scale': drawScalePanel(ctx, state, t, view); break;
    case 'journal': drawJournalScreen(ctx, state, t, view); break;
    case 'ending': drawEnding(ctx, state, t, view); break;
    case 'paused': drawPaused(ctx, state, t, view); break;
    default: drawScene(ctx, state, t, view);
  }
  ctx.restore();
  if (status && status.textContent !== state.message) status.textContent = state.message;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
