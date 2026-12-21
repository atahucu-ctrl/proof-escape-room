// Deterministic screenshot states: ?shot=cover|dial|keypad|escape&seed=7
// Every frame is built by playing the real chain (vent -> dial -> weigh ->
// cat -> stir -> feed…), then frozen: no modal ever covers the room.
// 1-cover  = full room mid-game, all three locks + recipe + Mother + inventory
// 2-dial   = dial side panel, thermometer note + room still visible
// 3-keypad = keypad side panel, recipe card enlarged beside it
// 4-escape = dawn door open in the room, results strip below
import { startGame, clickHotspot, setDial, pressKeypad, adjustScale, checkScale, tick, finish } from './state.js';

function playToFed(s) {
  clickHotspot(s, 'steam-valve');
  s.screen = 'dial'; setDial(s, s.variant.dialTemp);
  clickHotspot(s, 'recipe'); s.screen = 'room';
  clickHotspot(s, 'scale'); adjustScale(s, s.variant.salt); checkScale(s);
  clickHotspot(s, 'cat'); // milk -> brass spoon
  clickHotspot(s, 'clock'); // hear the chime
  for (const bell of s.variant.chime) clickHotspot(s, `bell-${bell}`); // honey
  clickHotspot(s, 'mixing-bowl');
  clickHotspot(s, 'mother'); // feed
}
function freeze(s, timeLeft, message) {
  s.timeLeft = timeLeft;
  s.elapsed = 480 - timeLeft;
  s.toast = ''; s.toastUntil = 0;
  s.fx.shake = 0; s.fx.flash = 0;
  s.hover = null;
  if (message) s.message = message;
}

export function applyShot(s, shot) {
  if (!shot) return;
  if (shot === 'dial') {
    startGame(s);
    clickHotspot(s, 'steam-valve');
    clickHotspot(s, 'thermometer'); // opens dial panel
    s.dialTemp = s.variant.dialTemp - 3;
    freeze(s, 431, `Gauge vented and true. The thermometer note says ${s.variant.dialTemp}°C — dial it exact.`);
    return;
  }
  startGame(s);
  if (shot === 'cover') {
    playToFed(s);
    clickHotspot(s, 'oven'); // warm
    s.rise = 62;
    s.screen = 'cover';
    freeze(s, 342, 'Mother is rising — 62%. The brass key rides the dough. Pantry keypad and chained door still to go.');
  } else if (shot === 'keypad') {
    playToFed(s);
    s.rise = 38;
    clickHotspot(s, 'keypad');
    s.keypadEntry = s.variant.code.slice(0, 2);
    freeze(s, 388, 'The recipe card is the code: first digit of each amount, in order.');
  } else if (shot === 'escape') {
    playToFed(s);
    clickHotspot(s, 'oven'); // warm: loaf can finish, Mother rises faster
    s.screen = 'keypad';
    for (const d of s.variant.code) pressKeypad(s, d);
    clickHotspot(s, 'seeded-loaf'); // seeds + rye + warm oven
    clickHotspot(s, 'cat'); // fish -> cat follows
    s.rise = 100; s.keySurfaced = true;
    clickHotspot(s, 'mother'); // take brass key
    clickHotspot(s, 'door'); // unchain
    freeze(s, 214);
    finish(s, 'dawn-cat-loaf');
    s.toast = ''; s.toastUntil = 0;
    s.message = 'The chain falls. Dawn, loaf, cat — out.';
  }
}
export { tick };
