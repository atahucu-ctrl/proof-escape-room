// Pure game state + rules for PROOF v2. No DOM: node imports this and
// playtests the full win path, every ending, and other seeds.
// The cross-chain: vent -> dial -> weigh salt + cat's spoon -> stir mix ->
// feed Mother -> dough lifts key -> unchain door. Recipe keypad, clock
// chime and the seeded loaf hang off that spine as side chains.
import { DAWN_SECONDS, HOTSPOTS, variantForSeed } from './data.js';
import {
  has, give, take, say, learnClue, markProgress, wrongMove, unlockAchievement,
  ventSteamValve, bribeCat, stirFeedMix, listenToChime, ringBell, finishSeededLoaf,
} from './puzzles.js';
import { computeScore, gradeForScore, endingById } from './endings.js';
import { nextStep } from './journal.js';

export { has, say };
export { adjustScale, checkScale } from './puzzles.js';

export function createState(seed = 7) {
  return {
    seed, variant: variantForSeed(seed),
    screen: 'cover', // cover | room | keypad | dial | scale | journal | ending | paused
    prevScreen: 'room',
    timeLeft: DAWN_SECONDS, elapsed: 0,
    inventory: [], cluesFound: new Set(), achievements: new Set(),
    locks: { dial: false, keypad: false, chain: false },
    dialTemp: 18, keypadEntry: '',
    vented: false, scaleGrams: 0, scaleChecks: 0,
    catFed: false, catFollows: false,
    chimeHeard: false, chimeProgress: 0, chimeMistakes: 0, honeyTaken: false,
    fed: false, rise: 8, oven: 0, overproof: 0,
    honeyBoost: false, saltSteady: false,
    keySurfaced: false, keyTaken: false,
    loafTaken: false, burntTaken: false,
    hintsUsed: 0, clicks: 0, wrongMoves: 0, wrongSinceProgress: 0,
    lastProgressAt: 0,
    message: 'Locked in the proofing room. Dawn is coming. Feed Mother.',
    hover: null, ending: null, score: 0, grade: '—',
    toast: '', toastUntil: 0,
    fx: { shake: 0, flash: 0 },
  };
}

export function startGame(s) {
  if (s.screen === 'cover') {
    s.screen = 'room';
    say(s, 'Locked in the proofing room. Three locks between you and dawn — journal on J.');
  }
}

// --- lock 1: proofing cabinet dial (steam must be vented first) ------------
export function setDial(s, temp) {
  s.dialTemp = Math.max(10, Math.min(40, Math.round(temp)));
  if (s.locks.dial) return 'open';
  if (s.dialTemp === s.variant.dialTemp && !s.vented) {
    wrongMove(s); learnClue(s, 'steam-vent');
    say(s, `${s.dialTemp}°C on the needle — but the cabinet stays shut. The gauge is lying through steam. Crack the steam valve first.`);
    return 'unvented';
  }
  if (s.dialTemp === s.variant.dialTemp) {
    s.locks.dial = true;
    give(s, 'flour'); give(s, 'water'); give(s, 'salt-bag'); give(s, 'milk');
    learnClue(s, 'dial-temp'); unlockAchievement(s, 'first-lock'); markProgress(s);
    s.fx.flash = 1;
    say(s, `${s.variant.dialTemp}°C — click. The proofing cabinet opens: flour, water, salt and a bottle of milk.`);
    s.screen = 'room';
    return 'opened';
  }
  wrongMove(s);
  say(s, `Dial set to ${s.dialTemp}°C. The cabinet stays shut. Mother proofs at the thermometer note's number — check it in plain sight.`);
  return 'shut';
}

// --- lock 2: pantry keypad (the recipe card is the code) -------------------
export function pressKeypad(s, digit) {
  if (s.locks.keypad) return 'open';
  if (digit === 'C') { s.keypadEntry = ''; return 'clear'; }
  if (digit === '⌫') { s.keypadEntry = s.keypadEntry.slice(0, -1); return 'back'; }
  if (!/^[0-9]$/.test(digit)) return 'ignore';
  s.keypadEntry = (s.keypadEntry + digit).slice(0, 4);
  if (s.keypadEntry.length === 4) {
    if (s.keypadEntry === s.variant.code) {
      s.locks.keypad = true;
      give(s, 'seeds'); give(s, 'rye'); give(s, 'fish');
      learnClue(s, 'recipe-code'); unlockAchievement(s, 'first-lock'); markProgress(s);
      s.fx.flash = 1;
      say(s, `${s.variant.code.split('').join('-')} — the pantry opens: seeds, rye and a fish the cat will have opinions about.`);
      s.screen = 'room';
      return 'opened';
    }
    wrongMove(s);
    const v = s.variant;
    say(s, `${s.keypadEntry}… buzz. Wrong. The recipe card knows: first digit of ${v.flour} · ${v.water} · ${v.starter} · ${v.salt}, in order.`);
    s.keypadEntry = '';
    return 'wrong';
  }
  return 'digit';
}

// --- Mother: feed the stirred mix, add honey, take the surfaced key --------
export function feedMother(s) {
  if (s.keySurfaced && !s.keyTaken) {
    s.keyTaken = true; give(s, 'brass-key'); markProgress(s); s.fx.flash = 1;
    say(s, 'You fish the warm brass key off the risen dough with the spoon. Mother approves, bubbling.');
    return 'key';
  }
  if (s.fed && has(s, 'honey') && !s.honeyBoost) return addHoneyToMother(s);
  if (s.fed) { say(s, `Mother is rising: ${Math.floor(s.rise)}%. Stoke the oven to hurry her — carefully. Honey would wake her further.`); return 'rising'; }
  if (has(s, 'feed-mix')) {
    take(s, 'feed-mix'); s.fed = true; s.saltSteady = true; // exact salt was in the mix
    learnClue(s, 'mother-feed'); learnClue(s, 'key-in-jar'); learnClue(s, 'salt-steady'); markProgress(s);
    say(s, 'The stirred mix folds in. Mother wakes, bubbles, and starts to lift the brass key — exact salt keeping her steady.');
    return 'fed';
  }
  learnClue(s, 'mother-feed'); learnClue(s, 'key-in-jar');
  say(s, 'Mother needs the stirred feed mix: flour + water + exactly-weighed salt, mixed in the bowl with the cat\'s spoon. The brass key glints at the bottom of her jar.');
  return 'hungry';
}

export function addHoneyToMother(s) {
  if (!has(s, 'honey') || s.honeyBoost) return 'no-honey';
  take(s, 'honey'); s.honeyBoost = true; learnClue(s, 'honey-boost'); markProgress(s);
  say(s, 'A spoon of honey folded in. Mother fizzes happily: rise +50%. The decision is speed — watch the overproof meter.');
  return 'honey';
}

export function cycleOven(s) {
  s.oven = (s.oven + 1) % 3;
  learnClue(s, 'oven-risk');
  say(s, ['Oven banked down. Mother rises at her own pace.',
          'Oven WARM. Mother rises twice as fast; the seeded loaf can finish now.',
          'Oven HOT. Mother races — watch the overproof meter, and keep loaves away!'][s.oven]);
  return s.oven;
}

// --- lock 3: chained door ---------------------------------------------------
export function tryDoor(s) {
  if (!s.locks.chain) {
    if (has(s, 'brass-key')) {
      s.locks.chain = true; unlockAchievement(s, 'first-lock'); markProgress(s); s.fx.flash = 1;
      say(s, 'The brass key turns. The chain slithers to the floor. Click the door again — dawn is yours.');
      return 'unlocked';
    }
    wrongMove(s);
    say(s, 'Chained and padlocked. The brass key is sunk in Mother — feed her and let the dough lift it.');
    return 'locked';
  }
  const ending = s.loafTaken && s.catFollows ? 'dawn-cat-loaf'
    : s.loafTaken ? 'dawn-loaf'
    : s.burntTaken ? 'dawn-burnt' : 'dawn-plain';
  finish(s, ending);
  return 'escaped';
}

// --- hotspot dispatch --------------------------------------------------------
export function clickHotspot(s, id) {
  s.clicks++;
  const spot = HOTSPOTS.find(h => h.id === id);
  if (!spot) return 'none';
  learnClue(s, spot.clue);
  switch (id) {
    case 'mother': return feedMother(s);
    case 'oven': case 'oven-mouth': return `oven-${cycleOven(s)}`;
    case 'steam-valve': return ventSteamValve(s);
    case 'cat': case 'cat-bowl': return bribeCat(s);
    case 'mixing-bowl': return stirFeedMix(s);
    case 'clock': return `chime:${listenToChime(s).join(',')}`;
    case 'bell-low': return ringBell(s, 'low');
    case 'bell-mid': return ringBell(s, 'mid');
    case 'bell-high': return ringBell(s, 'high');
    case 'scale':
      s.screen = 'scale';
      say(s, has(s, 'salt-bag')
        ? `Weigh the salt exact: the recipe wants ${s.variant.salt}g. Adjust, then CHECK.`
        : 'The brass scale. Salt to the gram — bring the salt bag from the cabinet.');
      return 'scale';
    case 'dial': case 'cabinet': case 'thermometer':
      if (s.locks.dial) { say(s, 'The cabinet stands open and empty. Mother has the flour now.'); return 'open'; }
      s.screen = 'dial';
      say(s, s.vented
        ? `The temperature dial, gauge reading true. The thermometer note says ${s.variant.dialTemp}°C.`
        : 'The temperature dial — its needle trembles in steam. The valve tag said the gauge lies until vented.');
      return 'dial';
    case 'keypad': case 'pantry':
      if (s.locks.keypad) { say(s, 'The pantry stands open: seeds, rye and fish already in your pockets.'); return 'open'; }
      s.screen = 'keypad';
      say(s, 'The pantry keypad. The recipe card is the code, in plain sight.');
      return 'keypad';
    case 'door': case 'padlock': return tryDoor(s);
    case 'seeded-loaf': return finishSeededLoaf(s);
    case 'honey-pot': return addHoneyToMother(s) === 'honey' ? 'honey' : (say(s, spot.msg), 'msg');
    case 'recipe': {
      const v = s.variant;
      learnClue(s, 'recipe-code'); give(s, 'recipe-note');
      say(s, `Recipe card: ${v.flour} flour · ${v.water} water · ${v.starter} starter · ${v.salt} salt. First digit of each, in order — that is a 4-digit code.`);
      return 'recipe';
    }
  }
  say(s, spot.msg);
  return 'msg';
}

// --- tiered hints: only specific after a real stall -------------------------
export function hintTier(s) {
  const stalled = s.elapsed - s.lastProgressAt;
  if (stalled < 45 && s.wrongSinceProgress < 3) return 1;
  if (stalled < 90 && s.wrongSinceProgress < 6) return 2;
  return 3;
}
export function hint(s) {
  s.hintsUsed++;
  const tier = hintTier(s);
  const step = nextStep(s);
  const v = s.variant;
  let text;
  if (tier === 1) {
    text = 'Hint (gentle): everything you need is in plain sight — recipe card, thermometer note, chalkboard, cat bowl. Journal on J. Specifics unlock after a 45s stall or 3 wrong moves.';
  } else if (!s.vented) {
    text = tier === 2 ? 'Hint: the cabinet gauge lies in steam. Something hisses above the oven…' : 'Hint: click the steam valve (above the oven, left) to vent it, then the dial obeys.';
  } else if (!s.locks.dial) {
    text = tier === 2 ? `Hint: the thermometer note by the cabinet names Mother's temperature.` : `Hint: set the cabinet dial to ${v.dialTemp}°C and press SET.`;
  } else if (!has(s, 'measured-salt') && !has(s, 'feed-mix') && !s.fed) {
    text = tier === 2 ? 'Hint: Mother wants her salt weighed, not guessed.' : `Hint: click the brass scale, dial in exactly ${v.salt}g, press CHECK.`;
  } else if (!s.catFed && !has(s, 'feed-mix') && !s.fed) {
    text = tier === 2 ? 'Hint: you cannot stir without a spoon, and someone furry has it.' : 'Hint: click the window cat with the milk in your pockets — milk first, spoon second.';
  } else if (!has(s, 'feed-mix') && !s.fed) {
    text = 'Hint: click the mixing bowl to stir flour + water + exact salt with the spoon.';
  } else if (!s.fed) {
    text = 'Hint: click Mother\'s jar to feed her the stirred mix.';
  } else if (!s.keySurfaced) {
    text = tier === 2 ? 'Hint: warmth hurries Mother; too much heat collapses her.' : 'Hint: stoke the oven to WARM (one click). HOT is faster but fills overproof — bank it down in time. Honey (clock chime) adds +50%.';
  } else if (!s.keyTaken) {
    text = 'Hint: the key has surfaced — click Mother\'s jar to take it.';
  } else if (!s.locks.keypad) {
    text = tier === 2 ? 'Hint: the recipe card is the pantry code, in plain sight.' : `Hint: pantry code = first digit of ${v.flour} · ${v.water} · ${v.starter} · ${v.salt} = ${v.code}.`;
  } else if (!s.locks.chain) {
    text = 'Hint: click the chained door with the brass key, then click it again to leave. Loaf and cat are optional glory.';
  } else {
    text = step ? `Hint: next — ${step.label}.` : 'Hint: click the door. Dawn. Go.';
  }
  say(s, text);
  return text;
}

// --- simulation tick ----------------------------------------------------------
export function tick(s, dt) {
  if (s.screen === 'cover' || s.screen === 'ending' || s.screen === 'paused') return;
  s.elapsed += dt;
  s.timeLeft = Math.max(0, s.timeLeft - dt);
  if (s.timeLeft <= 0) { finish(s, 'sunrise'); return; }
  if (s.fed && !s.keySurfaced) {
    const heat = [1, 2, 3.4][s.oven];
    const rate = 1.15 * heat * (s.honeyBoost ? 1.5 : 1); // rise % per second
    s.rise = Math.min(100, s.rise + rate * dt);
    if (s.oven === 2) s.overproof += (s.saltSteady ? 4.6 : 5.5) * dt; // full-hot without honey collapses just before the key surfaces; honey or banking down saves her
    else s.overproof = Math.max(0, s.overproof - 2.2 * dt);
    if (s.overproof >= 100) { s.rise = 12; finish(s, 'overproof'); return; }
    if (s.rise >= 100) {
      s.keySurfaced = true; unlockAchievement(s, 'mother-risen'); markProgress(s); s.fx.flash = 1;
      say(s, 'Mother has risen to the rim — and lifted the brass key with her. Click the jar!');
    }
  } else {
    s.overproof = Math.max(0, s.overproof - 2.2 * dt);
  }
}

export function finish(s, endingId) {
  s.ending = endingId;
  s.screen = 'ending';
  if (endingById(endingId).escaped) {
    if (s.hintsUsed === 0) unlockAchievement(s, 'no-hints');
    if (s.timeLeft >= 240) unlockAchievement(s, 'speed-dawn');
  }
  s.score = computeScore(s);
  s.grade = gradeForScore(s.score, endingById(endingId).escaped);
}
export { computeScore };
