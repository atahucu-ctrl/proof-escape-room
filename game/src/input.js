// Mouse + keyboard input for PROOF.
import { HOTSPOTS } from './data.js';
import { clickHotspot, pressKeypad, setDial, startGame, hint, say } from './state.js';
import { KEYPAD_BUTTONS, DIAL_BUTTONS } from './screens.js';
import { sfx } from './audio.js';

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
// Smallest hotspot wins, so the keypad/dial/padlock beat the doors behind them.
export function hotspotAt(x, y) {
  const hits = HOTSPOTS.filter(h => inRect(x, y, h)).sort((a, b) => a.w * a.h - b.w * b.h);
  return hits[0]?.id ?? null;
}

export function attachInput(canvas, getState, reset) {
  const pos = e => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 720 / r.height };
  };
  canvas.addEventListener('pointermove', e => {
    const s = getState(); const { x, y } = pos(e);
    s.hover = s.screen === 'room' ? hotspotAt(x, y) : null;
    canvas.style.cursor = s.hover || s.screen !== 'room' ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerdown', e => {
    const s = getState(); const { x, y } = pos(e);
    if (s.screen === 'cover') { startGame(s); sfx.ding(); return; }
    if (s.screen === 'ending') { reset(); return; }
    if (s.screen === 'paused') { s.screen = 'room'; return; }
    if (s.screen === 'keypad') {
      const b = KEYPAD_BUTTONS.find(b => inRect(x, y, b));
      if (b) { handleKeypad(s, b.digit); return; }
      if (x < 450 || x > 830) s.screen = 'room';
      return;
    }
    if (s.screen === 'dial') {
      const b = DIAL_BUTTONS.find(b => inRect(x, y, b));
      if (b) { handleDial(s, b.action); return; }
      if (x < 360 || x > 920 || y < 90 || y > 600) s.screen = 'room';
      return;
    }
    const id = hotspotAt(x, y);
    if (!id) return;
    const before = { ...s.locks };
    const result = clickHotspot(s, id);
    if (id === 'cat') sfx.meow();
    else if (id === 'oven' || id === 'oven-mouth') sfx.crackle();
    else if (result === 'fed' || result === 'honey' || result === 'salt') sfx.bubble();
    else if (result === 'key' || result === 'unlocked') sfx.unlock();
    else if (result === 'escaped') sfx.escape();
    else sfx.click();
    if (!before.dial && s.locks.dial) sfx.ding();
    if (!before.keypad && s.locks.keypad) sfx.ding();
  });

  window.addEventListener('keydown', e => {
    const s = getState();
    const k = e.key;
    if (k === 'r' || k === 'R') { reset(); return; }
    if (s.screen === 'cover' && (k === 'Enter' || k === ' ')) { startGame(s); sfx.ding(); return; }
    if (k === 'p' || k === 'P') {
      if (s.screen === 'room') s.screen = 'paused';
      else if (s.screen === 'paused') s.screen = 'room';
      return;
    }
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
    if (s.screen === 'room') {
      if (k === 'h' || k === 'H') { hint(s); sfx.click(); }
      else if (k === 'i' || k === 'I') {
        say(s, s.inventory.length ? `Carrying: ${s.inventory.join(', ')}. Click Mother to feed/add, the door to escape.` : 'Pockets empty. The cabinet dial (24°C) is a good first lock.');
        sfx.click();
      }
    }
  });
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
    if (r === 'opened') sfx.unlock(); else sfx.wrong();
  }
}
