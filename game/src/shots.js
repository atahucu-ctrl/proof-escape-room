// Deterministic screenshot states: ?shot=cover|room|keypad|escape&seed=7
import { setDial, pressKeypad, feedMother, tick, startGame, clickHotspot, takeLoaf } from './state.js';

export function applyShot(s, shot) {
  if (!shot) return;
  if (shot === 'cover') { s.screen = 'cover'; s.rise = 46; s.fed = true; return; }
  startGame(s);
  if (shot === 'room') {
    // Mid-game: cabinet dial solved, Mother fed and half-risen, inventory full of intent.
    s.screen = 'dial'; setDial(s, 24);
    feedMother(s);
    s.oven = 1;
    for (let i = 0; i < 200; i++) tick(s, 0.1); // ~20s of warm rise
    s.rise = 54; s.timeLeft = 342;
    s.cluesFound.add('recipe-code'); s.cluesFound.add('dial-temp'); s.cluesFound.add('mother-feed');
    s.message = 'Mother is rising — 54%. The brass key rides the dough. Stoke the oven? Carefully.';
    clickHotspot(s, 'recipe'); s.screen = 'room'; s.hover = null;
    s.message = 'Mother is rising — 54%. The brass key rides the dough. Stoke the oven? Carefully.';
  } else if (shot === 'keypad') {
    s.screen = 'dial'; setDial(s, 24);
    feedMother(s); s.rise = 38; s.timeLeft = 388;
    s.screen = 'keypad'; s.keypadEntry = '53';
    s.message = 'The recipe card is the code: first digit of each amount, in order.';
  } else if (shot === 'escape') {
    s.screen = 'dial'; setDial(s, 24);
    feedMother(s);
    s.screen = 'keypad';
    for (const d of '5351') pressKeypad(s, d);
    s.rise = 100; s.keySurfaced = true;
    feedMother(s); // take brass key
    takeLoaf(s); clickHotspot(s, 'recipe'); s.screen = 'room';
    s.locks.chain = true;
    s.timeLeft = 214; s.elapsed = 266;
    s.cluesFound = new Set(['recipe-code','dial-temp','mother-feed','key-in-jar','oven-risk','honey-boost','loaf-seeds']);
    s.ending = 'dawn-loaf'; s.screen = 'ending';
    s.score = 900 + 7 * 40 + 250 + 214 * 2;
  }
}
