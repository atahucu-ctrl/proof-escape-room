// The cross-chained puzzles of PROOF v2, as pure functions over game state.
// Chain: vent steam -> cabinet dial -> weigh salt exact + bribe cat for the
// spoon -> stir the feed mix -> Mother rises and lifts the key.
// Side chains: recipe keypad (seeds/rye/fish), clock chime (honey),
// seeded loaf (seeds + rye + warm oven), fish (the cat follows you out).
import { ACHIEVEMENTS } from './data.js';

export const has = (s, id) => s.inventory.includes(id);
export function give(s, id) { if (!has(s, id)) { s.inventory.push(id); markProgress(s); } }
export function take(s, id) { s.inventory = s.inventory.filter(i => i !== id); }
export function say(s, text) { s.message = text; }
export function learnClue(s, id) { if (id && !s.cluesFound.has(id)) { s.cluesFound.add(id); markProgress(s); } }
export function markProgress(s) { s.lastProgressAt = s.elapsed; s.wrongSinceProgress = 0; }
export function wrongMove(s) {
  s.wrongMoves++; s.wrongSinceProgress++;
  s.fx.shake = 1; // lock/panel shake, decayed by the frame loop
}
export function unlockAchievement(s, id) {
  if (s.achievements.has(id)) return;
  s.achievements.add(id);
  const a = ACHIEVEMENTS.find(x => x.id === id);
  s.toast = `★ ${a.name} — ${a.text}`;
  s.toastUntil = s.elapsed + 4;
}

// --- steam valve: the dial gauge lies until vented -------------------------
export function ventSteamValve(s) {
  if (s.vented) { say(s, 'The valve sighs, spent. The gauge reads true now.'); return 'vented'; }
  s.vented = true; learnClue(s, 'steam-vent'); markProgress(s);
  say(s, 'You crack the steam valve — a white plume, a hiss, and the cabinet gauge settles true. Now the dial will obey the thermometer note.');
  return 'vent';
}

// --- brass scale: weigh the salt to the gram -------------------------------
export function adjustScale(s, delta) {
  s.scaleGrams = Math.max(0, Math.min(40, s.scaleGrams + delta));
  return s.scaleGrams;
}
export function checkScale(s) {
  if (!has(s, 'salt-bag') && !has(s, 'measured-salt')) {
    say(s, 'The scale pans are empty. The salt bag is in the proofing cabinet.');
    return 'no-salt';
  }
  if (has(s, 'measured-salt')) { say(s, `Already weighed exact: ${s.variant.salt}g, steady as a metronome.`); return 'done'; }
  s.scaleChecks++;
  if (s.scaleGrams === s.variant.salt) {
    take(s, 'salt-bag'); give(s, 'measured-salt'); learnClue(s, 'scale-salt'); learnClue(s, 'salt-steady');
    if (s.scaleChecks === 1) unlockAchievement(s, 'perfect-weigh');
    say(s, `${s.scaleGrams}g — the beam floats level and the scale dings. Exactly-weighed salt, ready to steady Mother.`);
    s.screen = 'room';
    return 'exact';
  }
  wrongMove(s);
  say(s, s.scaleGrams < s.variant.salt
    ? `${s.scaleGrams}g — too little. The pan sulks upward. The recipe wants ${s.variant.salt}g of salt.`
    : `${s.scaleGrams}g — too much. The pan crashes down. Tip some back: the recipe wants ${s.variant.salt}g.`);
  return s.scaleGrams < s.variant.salt ? 'light' : 'heavy';
}

// --- window cat: milk earns the spoon, fish earns the cat ------------------
export function bribeCat(s) {
  if (has(s, 'fish') && !s.catFollows) {
    take(s, 'fish'); s.catFollows = true; give(s, 'cat-friend');
    unlockAchievement(s, 'cat-friend'); markProgress(s);
    say(s, 'The fish vanishes. The cat descends, butts your ankle, and decides you are staff now. It will follow you out.');
    return 'follows';
  }
  if (has(s, 'milk') && !s.catFed) {
    take(s, 'milk'); s.catFed = true; give(s, 'spoon');
    learnClue(s, 'cat-milk'); unlockAchievement(s, 'cat-friend'); markProgress(s);
    say(s, 'Milk in the bowl. The cat laps, stretches, and knocks the brass spoon off the sill into your hand. A fair trade, apparently.');
    return 'spoon';
  }
  if (s.catFollows) { say(s, 'The cat is already yours. It supervises from the sill.'); return 'yours'; }
  if (s.catFed) { say(s, 'The cat licks its whiskers. A fish might buy its whole heart.'); return 'fed'; }
  learnClue(s, 'cat-milk');
  say(s, 'The cat guards the brass spoon on the sill. Its bowl says: "Milk first." The milk is in the proofing cabinet.');
  return 'hungry';
}

// --- mixing bowl: flour + water + exact salt, stirred with the spoon ------
export function stirFeedMix(s) {
  if (has(s, 'feed-mix')) { say(s, 'The feed mix waits, glossy and alive at the edges. Mother next.'); return 'ready'; }
  const missing = [];
  if (!has(s, 'flour')) missing.push('flour');
  if (!has(s, 'water')) missing.push('water');
  if (!has(s, 'measured-salt')) missing.push(has(s, 'salt-bag') ? 'salt weighed exact on the scale' : 'exact salt');
  if (missing.length) {
    learnClue(s, 'spoon-stir');
    say(s, `The bowl wants: ${missing.join(' + ')}. Flour and water from the cabinet; salt weighed on the brass scale.`);
    return 'missing';
  }
  if (!has(s, 'spoon')) {
    learnClue(s, 'spoon-stir'); learnClue(s, 'cat-milk');
    say(s, 'Flour, water, exact salt — but unstirred it is just soup. You need the brass spoon. The cat has it. The cat wants milk.');
    return 'no-spoon';
  }
  take(s, 'flour'); take(s, 'water'); take(s, 'measured-salt'); give(s, 'feed-mix');
  learnClue(s, 'spoon-stir'); markProgress(s);
  say(s, 'Flour, water, exact salt, stirred with the brass spoon into a glossy feed mix. Mother is going to love this.');
  return 'mixed';
}

// --- clock chime: ring back the seeded sequence for the honey --------------
export function listenToChime(s) {
  s.chimeHeard = true; s.chimeProgress = 0; learnClue(s, 'chime-order');
  say(s, `The clock sings: ${s.variant.chime.join(' · ')}. Ring it back on the three bells and the jam shelf gives up its honey.`);
  return [...s.variant.chime];
}
export function ringBell(s, bell) {
  if (s.honeyTaken) { say(s, `The ${bell} bell rings over an empty jam shelf. The honey is already yours.`); return 'done'; }
  if (!s.chimeHeard) {
    learnClue(s, 'chime-order');
    say(s, 'The bell rings, but you are guessing. Click the clock first and hear the chime it wants back.');
    return 'unheard';
  }
  const want = s.variant.chime[s.chimeProgress];
  if (bell !== want) {
    s.chimeProgress = 0; s.chimeMistakes++; wrongMove(s);
    say(s, `Clang — wrong bell. The chime resets. The clock sang: ${s.variant.chime.join(' · ')}.`);
    return 'wrong';
  }
  s.chimeProgress++; markProgress(s);
  if (s.chimeProgress >= s.variant.chime.length) {
    s.honeyTaken = true; give(s, 'honey'); learnClue(s, 'honey-boost');
    if (s.chimeMistakes === 0) unlockAchievement(s, 'chime-master');
    say(s, 'The last bell fades — click. Behind the jam jars, a compartment springs open: the honey pot, full.');
    return 'honey';
  }
  say(s, `The ${bell} bell answers true (${s.chimeProgress}/${s.variant.chime.length}). Keep ringing the chime back.`);
  return 'right';
}

// --- seeded market loaf: seeds + rye + a WARM oven (hot burns it) ----------
export function finishSeededLoaf(s) {
  if (s.loafTaken || s.burntTaken) { say(s, 'The shelf remembers the loaf. So will the market.'); return 'gone'; }
  if (!has(s, 'seeds') || !has(s, 'rye')) {
    learnClue(s, 'loaf-seeds');
    say(s, 'The market loaf needs seeds scattered and a rye dusting — both in the pantry, behind the recipe keypad.');
    return 'needs';
  }
  if (s.oven === 0) {
    learnClue(s, 'loaf-seeds');
    say(s, 'Seeds and rye ready, but the loaf must finish in a WARM oven. Stoke the brick oven once — not twice.');
    return 'cold';
  }
  take(s, 'seeds'); take(s, 'rye');
  if (s.oven === 2) {
    s.burntTaken = true; give(s, 'burnt-loaf'); markProgress(s);
    say(s, 'The hot oven takes the loaf in ninety seconds flat — seeds, rye and all, to charcoal. You take the burnt offering anyway.');
    return 'burnt';
  }
  s.loafTaken = true; give(s, 'loaf'); learnClue(s, 'loaf-seeds');
  unlockAchievement(s, 'loaf-keeper'); markProgress(s);
  say(s, 'Seeds scattered, rye dusted, finished warm and golden. The seeded market loaf is yours. Escape with breakfast.');
  return 'taken';
}
