// Mouse, touch and keyboard input for PROOF v2.
// Portrait phones pan the room by dragging (tap = click, drag = pan);
// panels are screen-space, hotspots are world-space via the view transform.
import { HOTSPOTS } from './data.js';
import { clickHotspot, pressKeypad, setDial, startGame, hint, adjustScale, checkScale } from './state.js';
import { panelButtons, panelBox } from './screens.js';
import { sfx } from './audio.js';

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
// Smallest hotspot wins, so keypad/dial/padlock beat the doors behind them.
export function hotspotAt(x, y) {
  const hits = HOTSPOTS.filter(h => inRect(x, y, h)).sort((a, b) => a.w * a.h - b.w * b.h);
  return hits[0]?.id ?? null;
}

export function attachInput(canvas, getState, getView, reset, newSeed) {
  let drag = null;
  const screenPos = e => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const worldPos = e => {
    const p = screenPos(e), v = getView();
    return { x: (p.x - v.ox) / v.scale, y: (p.y - v.oy) / v.scale };
  };

  canvas.addEventListener('pointermove', e => {
    const s = getState();
    if (drag && drag.panning) {
      const p = screenPos(e);
      const v = getView();
      v.panX = drag.panX - (p.x - drag.x) / v.scale;
      if (Math.abs(p.x - drag.x) + Math.abs(p.y - drag.y) > 14) drag.moved = true;
      return;
    }
    const { x, y } = worldPos(e);
    s.hover = s.screen === 'room' ? hotspotAt(x, y) : null;
    canvas.style.cursor = s.hover || s.screen !== 'room' ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', e => {
    const s = getState(), v = getView(), p = screenPos(e);
    drag = { x: p.x, y: p.y, panX: v.panX ?? 640, panning: v.portrait && s.screen === 'room', moved: false };
    if (!drag.panning) handleTap(s, v, p, e);
  });
  canvas.addEventListener('pointerup', e => {
    const s = getState(), v = getView();
    if (drag?.panning && !drag.moved) handleTap(s, v, screenPos(e), e);
    drag = null;
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });

  function handleTap(s, v, p, e) {
    if (s.screen === 'cover') { startGame(s); sfx.ding(); return; }
    if (s.screen === 'ending') { reset(); return; }
    if (s.screen === 'paused') { s.screen = 'room'; return; }
    if (s.screen === 'journal') { s.screen = 'room'; sfx.click(); return; }
    if (['keypad', 'dial', 'scale'].includes(s.screen)) {
      const btn = panelButtons(s.screen, v.w, v.h).find(b => inRect(p.x, p.y, b));
      if (btn) { handlePanelButton(s, btn); return; }
      const box = panelBox(v.w, v.h);
      if (!inRect(p.x, p.y, box)) { s.screen = 'room'; sfx.click(); }
      return;
    }
    const { x, y } = worldPos(e);
    const id = hotspotAt(x, y);
    if (!id) return;
    const before = { ...s.locks };
    const result = clickHotspot(s, id);
    playResultSfx(id, result);
    if ((!before.dial && s.locks.dial) || (!before.keypad && s.locks.keypad)) sfx.ding();
  }

  function handlePanelButton(s, btn) {
    if (btn.kind === 'close') { s.screen = 'room'; sfx.click(); }
    else if (btn.kind === 'keypad') handleKeypad(s, btn.digit);
    else if (btn.kind === 'dial') handleDial(s, btn.action);
    else if (btn.kind === 'scale') { adjustScale(s, btn.delta); sfx.beep(Math.abs(btn.delta)); }
    else if (btn.kind === 'scale-check') {
      const r = checkScale(s);
      if (r === 'exact') sfx.scaleDing();
      else if (r === 'light' || r === 'heavy') sfx.wrong();
      else sfx.click();
    }
  }

  window.addEventListener('keydown', e => {
    const s = getState();
    const k = e.key;
    if (k === 'r' || k === 'R') { reset(); return; }
    if (k === 'n' || k === 'N') { newSeed(); return; }
    if (s.screen === 'cover' && (k === 'Enter' || k === ' ')) { startGame(s); sfx.ding(); return; }
    if (k === 'p' || k === 'P') {
      if (s.screen === 'room') s.screen = 'paused';
      else if (s.screen === 'paused') s.screen = 'room';
      return;
    }
    if (k === 'j' || k === 'J') {
      if (s.screen === 'room') { s.screen = 'journal'; sfx.click(); }
      else if (s.screen === 'journal') s.screen = 'room';
      return;
    }
    if (s.screen === 'journal' && k === 'Escape') { s.screen = 'room'; return; }
    if (s.screen === 'keypad') {
      if (/^[0-9]$/.test(k)) handleKeypad(s, k);
      else if (k === 'Backspace') handleKeypad(s, '⌫');
      else if (k === 'Escape') s.screen = 'room';
      return;
    }
    if (s.screen === 'dial') {
      if (k === 'ArrowLeft' || k === 'ArrowDown') { s.dialTemp = Math.max(10, s.dialTemp - 1); sfx.beep(2); }
      else if (k === 'ArrowRight' || k === 'ArrowUp') { s.dialTemp = Math.min(40, s.dialTemp + 1); sfx.beep(6); }
      else if (k === 'Enter') handleDial(s, 'set');
      else if (k === 'Escape') s.screen = 'room';
      return;
    }
    if (s.screen === 'scale') {
      if (k === 'ArrowLeft') { adjustScale(s, -1); sfx.beep(2); }
      else if (k === 'ArrowRight') { adjustScale(s, 1); sfx.beep(6); }
      else if (k === 'Enter') handlePanelButton(s, { kind: 'scale-check' });
      else if (k === 'Escape') s.screen = 'room';
      return;
    }
    if (s.screen === 'room' && (k === 'h' || k === 'H')) { hint(s); sfx.click(); }
  });
}

function playResultSfx(id, result) {
  if (typeof result === 'string' && result.startsWith('chime:')) {
    sfx.chime(result.slice(6).split(','));
  } else if (id.startsWith('bell-')) sfx.bell(id.slice(5));
  else if (id === 'cat' || id === 'cat-bowl') { sfx.meow(); if (result === 'follows') sfx.purr(); }
  else if (id === 'steam-valve') sfx.steam();
  else if (id === 'oven' || id === 'oven-mouth') sfx.crackle();
  else if (result === 'mixed') sfx.stir();
  else if (result === 'fed' || result === 'honey') sfx.bubble();
  else if (result === 'key' || result === 'unlocked' || result === 'honey') sfx.unlock();
  else if (result === 'escaped') sfx.escape();
  else if (result === 'locked') sfx.wrong();
  else sfx.click();
}
function handleKeypad(s, digit) {
  const r = pressKeypad(s, digit);
  if (r === 'opened') sfx.unlock();
  else if (r === 'wrong') sfx.wrong();
  else sfx.beep(digit);
}
function handleDial(s, action) {
  if (action === 'minus') { s.dialTemp = Math.max(10, s.dialTemp - 1); sfx.beep(2); }
  else if (action === 'plus') { s.dialTemp = Math.min(40, s.dialTemp + 1); sfx.beep(6); }
  else if (action === 'set') {
    const r = setDial(s, s.dialTemp);
    if (r === 'opened') sfx.unlock();
    else sfx.wrong();
  }
}
