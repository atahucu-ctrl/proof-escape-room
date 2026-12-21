// PROOF — feed the starter, the dough lifts the key.
// One room, three locks, a dawn deadline, and a jar of sourdough doing the heavy lifting.
import { createState, tick } from './state.js';
import { drawRoom } from './render.js';
import { drawCover, drawKeypad, drawDial, drawEnding, drawPaused } from './screens.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const shot = params.get('shot');

let state = createState(seed);
applyShot(state, shot);
let lastEnding = state.ending;

function reset() {
  state = createState(seed);
  state.screen = 'room';
  lastEnding = null;
}
attachInput(canvas, () => state, reset);

let prev = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - prev) / 1000);
  prev = now;
  if (!shot) tick(state, dt); // shot modes are frozen, deterministic frames
  if (state.ending && state.ending !== lastEnding) {
    lastEnding = state.ending;
    if (state.ending === 'overproof') sfx.collapse();
    else if (state.ending.startsWith('dawn')) sfx.escape();
  }
  const t = now / 1000;
  if (state.screen === 'cover') drawCover(ctx, state, t);
  else if (state.screen === 'keypad') drawKeypad(ctx, state, t);
  else if (state.screen === 'dial') drawDial(ctx, state, t);
  else if (state.screen === 'ending') drawEnding(ctx, state, t);
  else if (state.screen === 'paused') drawPaused(ctx, state, t);
  else drawRoom(ctx, state, t);
  if (status && status.textContent !== state.message) status.textContent = state.message;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
