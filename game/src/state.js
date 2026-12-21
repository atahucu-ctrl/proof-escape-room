// Pure game state + rules for PROOF. No DOM: node can import this and playtest the win path.
import { KEYPAD_CODE, DIAL_TEMP, DAWN_SECONDS, HOTSPOTS, CLUES } from './data.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createState(seed = 7) {
  return {
    seed, rng: mulberry32(seed),
    screen: 'cover',            // cover | room | keypad | dial | ending | paused
    prevScreen: 'room',
    timeLeft: DAWN_SECONDS, elapsed: 0,
    inventory: [],              // item ids
    cluesFound: new Set(),
    locks: { dial: false, keypad: false, chain: false },
    dialTemp: 18, keypadEntry: '',
    fed: false, rise: 8,        // Mother's rise %
    oven: 0,                    // 0 off, 1 warm, 2 hot
    overproof: 0,               // 0..100 collapse meter
    honeyBoost: false, saltSteady: false,
    keySurfaced: false, keyTaken: false,
    loafTaken: false, hintsUsed: 0, clicks: 0,
    message: 'Locked in the proofing room. Dawn is coming. Feed Mother.',
    hover: null, ending: null, score: 0,
    bubbles: Array.from({ length: 26 }, () => ({ x: 0, y: 0, r: 2, s: 0 })),
  };
}

export const has = (s, id) => s.inventory.includes(id);
function give(s, id) { if (!has(s, id)) s.inventory.push(id); }
function take(s, id) { s.inventory = s.inventory.filter(i => i !== id); }
function clue(s, id) { if (id) s.cluesFound.add(id); }
export function say(s, text) { s.message = text; }

export function startGame(s) {
  if (s.screen === 'cover') { s.screen = 'room'; say(s, 'Locked in the proofing room. Three locks between you and dawn.'); }
}

export function setDial(s, temp) {
  s.dialTemp = Math.max(10, Math.min(40, Math.round(temp)));
  if (s.dialTemp === DIAL_TEMP && !s.locks.dial) {
    s.locks.dial = true;
    give(s, 'flour'); give(s, 'water'); give(s, 'salt'); give(s, 'spoon');
    clue(s, 'dial-temp');
    say(s, '24°C — click. The proofing cabinet opens: flour, water and salt are yours.');
    s.screen = 'room';
    return 'opened';
  }
  say(s, `Dial set to ${s.dialTemp}°C. The cabinet stays shut. Mother proofs at… check the note.`);
  return 'shut';
}

export function pressKeypad(s, digit) {
  if (s.locks.keypad) return 'open';
  if (digit === 'C') { s.keypadEntry = ''; return 'clear'; }
  if (digit === '⌫') { s.keypadEntry = s.keypadEntry.slice(0, -1); return 'back'; }
  if (!/^[0-9]$/.test(digit)) return 'ignore';
  s.keypadEntry = (s.keypadEntry + digit).slice(0, 4);
  if (s.keypadEntry.length === 4) {
    if (s.keypadEntry === KEYPAD_CODE) {
      s.locks.keypad = true;
      give(s, 'honey'); give(s, 'seeds'); give(s, 'rye');
      clue(s, 'recipe-code');
      say(s, '5-3-5-1 — the pantry opens: honey, seeds and rye.');
      s.screen = 'room';
      return 'opened';
    }
    say(s, `${s.keypadEntry}… buzz. Wrong. The recipe card knows: first digit of each amount.`);
    s.keypadEntry = '';
    return 'wrong';
  }
  return 'digit';
}

export function feedMother(s) {
  if (s.keySurfaced && !s.keyTaken) {
    s.keyTaken = true; give(s, 'brass-key');
    say(s, 'You fish the warm brass key off the risen dough. Mother approves.');
    return 'key';
  }
  if (s.fed) { say(s, `Mother is rising: ${Math.floor(s.rise)}%. Stoke the oven to hurry her — carefully.`); return 'rising'; }
  if (has(s, 'flour') && has(s, 'water')) {
    take(s, 'flour'); take(s, 'water');
    s.fed = true;
    clue(s, 'mother-feed'); clue(s, 'key-in-jar');
    say(s, 'Flour + water, stirred in. Mother wakes, bubbles, and starts to lift the key.');
    return 'fed';
  }
  clue(s, 'mother-feed');
  say(s, 'Mother needs flour + water. Both are in the proofing cabinet — mind the dial.');
  return 'hungry';
}

export function addToMother(s, id) {
  if (id === 'honey' && has(s, 'honey') && !s.honeyBoost) {
    take(s, 'honey'); s.honeyBoost = true; clue(s, 'honey-boost');
    say(s, 'A spoon of honey. Mother fizzes happily: rise +50%.');
    return true;
  }
  if (id === 'salt' && has(s, 'salt') && !s.saltSteady) {
    take(s, 'salt'); s.saltSteady = true; clue(s, 'salt-steady');
    say(s, 'A pinch of salt steadies the dough: overproof risk halved.');
    return true;
  }
  return false;
}

export function cycleOven(s) {
  s.oven = (s.oven + 1) % 3;
  clue(s, 'oven-risk');
  say(s, ['Oven banked down. Mother rises at her own pace.',
          'Oven warm. Mother rises twice as fast.',
          'Oven HOT. Mother races — watch the overproof meter!'][s.oven]);
  return s.oven;
}

export function tryDoor(s) {
  if (!s.locks.chain) {
    if (has(s, 'brass-key')) {
      s.locks.chain = true;
      say(s, 'The brass key turns. The chain slithers to the floor. Click the door again — dawn is yours.');
      return 'unlocked';
    }
    say(s, 'Chained and padlocked. The brass key is sunk in Mother — feed her and let the dough lift it.');
    return 'locked';
  }
  finish(s, s.loafTaken ? 'dawn-loaf' : 'dawn-plain');
  return 'escaped';
}

export function takeLoaf(s) {
  if (s.loafTaken) { say(s, 'The shelf remembers the loaf. So will the market.'); return 'gone'; }
  if (has(s, 'seeds')) {
    take(s, 'seeds'); s.loafTaken = true; give(s, 'loaf'); clue(s, 'loaf-seeds');
    say(s, 'Seeds scattered, loaf taken. Escape with breakfast.');
    return 'taken';
  }
  clue(s, 'loaf-seeds');
  say(s, 'The market loaf needs its seeds first — they are in the pantry.');
  return 'needs-seeds';
}

export function clickHotspot(s, id) {
  s.clicks++;
  const spot = HOTSPOTS.find(h => h.id === id);
  if (!spot) return;
  clue(s, spot.clue);
  switch (id) {
    case 'mother': return feedMother(s);
    case 'oven': case 'oven-mouth': return cycleOven(s);
    case 'dial': case 'cabinet':
      if (s.locks.dial) { say(s, 'The cabinet stands open and empty. Mother has the flour now.'); return 'open'; }
      s.screen = 'dial'; say(s, 'The temperature dial. Arrow keys or click − / + , Enter to set.'); return 'dial';
    case 'keypad': case 'pantry':
      if (s.locks.keypad) { say(s, 'The pantry stands open: honey, seeds and rye already in your pockets.'); return 'open'; }
      s.screen = 'keypad'; say(s, 'The pantry keypad. The recipe card is the code, in plain sight.'); return 'keypad';
    case 'door': case 'padlock': return tryDoor(s);
    case 'seeded-loaf': return takeLoaf(s);
    case 'honey-pot': if (addToMother(s, 'honey')) return 'honey'; break;
    case 'salt-cellar': if (addToMother(s, 'salt')) return 'salt'; break;
    case 'recipe': clue(s, 'recipe-code'); give(s, 'recipe-note'); break;
  }
  say(s, spot.msg);
  return 'msg';
}

export function hint(s) {
  s.hintsUsed++;
  const text = !s.locks.dial ? 'Hint: the cabinet dial wants 24°C — the thermometer note says so.'
    : !s.fed ? 'Hint: click Mother\'s jar to feed her the flour and water.'
    : !s.keySurfaced ? 'Hint: warm the oven to speed the rise, but bank it down before overproof fills.'
    : !s.keyTaken ? 'Hint: the key has surfaced — click Mother\'s jar to take it.'
    : !s.locks.keypad ? 'Hint: pantry code = first digit of 500 · 350 · 50 · 10.'
    : !s.locks.chain ? 'Hint: click the chained door with the brass key.'
    : 'Hint: click the door. Dawn. Go.';
  say(s, text);
  return text;
}

// One simulation step. dt in seconds. Deterministic given the same inputs.
export function tick(s, dt) {
  if (s.screen === 'cover' || s.screen === 'ending' || s.screen === 'paused') return;
  s.elapsed += dt;
  s.timeLeft = Math.max(0, s.timeLeft - dt);
  if (s.timeLeft <= 0) { finish(s, 'sunrise'); return; }
  if (s.fed && !s.keySurfaced) {
    const heat = [1, 2, 3.4][s.oven];
    const rate = 1.15 * heat * (s.honeyBoost ? 1.5 : 1); // % per second
    s.rise = Math.min(100, s.rise + rate * dt);
    if (s.oven === 2) s.overproof += (s.saltSteady ? 2.7 : 5.5) * dt; // full-hot from cold collapses before the key surfaces, unless salted or banked down
    else s.overproof = Math.max(0, s.overproof - 2.2 * dt);
    if (s.overproof >= 100) { s.rise = 12; finish(s, 'overproof'); return; }
    if (s.rise >= 100) {
      s.keySurfaced = true;
      say(s, 'Mother has risen to the rim — and lifted the brass key with her. Click the jar!');
    }
  } else {
    s.overproof = Math.max(0, s.overproof - 2.2 * dt);
  }
}

export function computeScore(s) {
  const locks = Object.values(s.locks).filter(Boolean).length;
  return Math.max(0, Math.round(
    locks * 300 + s.cluesFound.size * 40 + (s.loafTaken ? 250 : 0)
    + (s.ending && s.ending.startsWith('dawn') ? Math.floor(s.timeLeft) * 2 : 0)
    - s.hintsUsed * 25));
}

export function finish(s, endingId) {
  s.ending = endingId;
  s.screen = 'ending';
  s.score = computeScore(s);
}

export function clueText(id) { return CLUES.find(c => c.id === id)?.text ?? ''; }
