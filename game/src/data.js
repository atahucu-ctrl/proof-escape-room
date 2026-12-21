// PROOF v2 — feed the starter, the dough lifts the key.
// Every count in the title/README is counted from the arrays in this file.
// Replay: the seed re-rolls the recipe (so the keypad code), the cabinet
// temperature and the clock-chime order; every in-game clue follows the seed,
// so any seed stays solvable from plain sight. Seed 7 is the classic bake.
export const TITLE = 'PROOF';
export const SLOGAN = 'Feed the starter, the dough lifts the key.';
export const DAWN_SECONDS = 480; // 8 minutes until the bakers arrive

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The seeded bake: recipe amounts, cabinet temperature, chime order.
export function variantForSeed(seed = 7) {
  if (seed === 7) {
    return {
      seed, flour: 500, water: 350, starter: 50, salt: 10,
      code: '5351', dialTemp: 24, chime: ['mid', 'low', 'high', 'mid'],
    };
  }
  const rng = mulberry32(seed * 2654435761);
  const pick = arr => arr[Math.floor(rng() * arr.length)];
  const flour = pick([400, 500, 600, 700]);
  const water = pick([250, 300, 350, 400, 450]);
  const starter = pick([40, 50, 60, 70, 80]);
  const salt = pick([10, 15, 20]);
  const code = [flour, water, starter, salt].map(n => String(n)[0]).join('');
  const dialTemp = 21 + Math.floor(rng() * 7); // 21..27 °C
  const bells = ['low', 'mid', 'high'];
  const chime = Array.from({ length: 4 }, () => pick(bells));
  return { seed, flour, water, starter, salt, code, dialTemp, chime };
}

export const LOCKS = [
  { id: 'dial',   name: 'Proofing cabinet dial', short: 'cabinet dial', hint: 'Vent the steam, then set the cabinet to the thermometer temperature.' },
  { id: 'keypad', name: 'Pantry keypad',         short: 'pantry keypad', hint: 'The recipe card is the code: first digit of each amount, in order.' },
  { id: 'chain',  name: 'Chained door padlock',  short: 'door chain', hint: 'The brass key is sunk in Mother. Feed her and let the dough lift it.' },
];

export const INGREDIENTS = [
  { id: 'flour', name: 'Flour', icon: '🌾', from: 'cabinet' },
  { id: 'water', name: 'Water', icon: '💧', from: 'cabinet' },
  { id: 'salt-bag', name: 'Salt bag', icon: '🧂', from: 'cabinet' },
  { id: 'milk', name: 'Milk', icon: '🥛', from: 'cabinet' },
  { id: 'honey', name: 'Honey', icon: '🍯', from: 'chime compartment' },
  { id: 'seeds', name: 'Seeds', icon: '🌻', from: 'pantry' },
  { id: 'rye', name: 'Rye', icon: '🌿', from: 'pantry' },
  { id: 'fish', name: 'Fish', icon: '🐟', from: 'pantry' },
];

export const ITEMS = [
  ...INGREDIENTS,
  { id: 'measured-salt', name: 'Salt, exact', icon: '⚖️', from: 'brass scale' },
  { id: 'spoon', name: 'Brass spoon', icon: '🥄', from: 'window cat' },
  { id: 'feed-mix', name: 'Feed mix', icon: '🥣', from: 'mixing bowl' },
  { id: 'brass-key', name: 'Brass key', icon: '🗝️', from: 'mother' },
  { id: 'recipe-note', name: 'Recipe', icon: '📌', from: 'recipe card' },
  { id: 'loaf', name: 'Seeded loaf', icon: '🍞', from: 'loaf shelf' },
  { id: 'burnt-loaf', name: 'Burnt loaf', icon: '⬛', from: 'loaf shelf' },
  { id: 'cat-friend', name: 'Cat friend', icon: '🐈', from: 'window cat' },
];
export const itemById = id => ITEMS.find(i => i.id === id);

export const CLUES = [
  { id: 'recipe-code', title: 'Recipe = code', text: 'Recipe card: first digit of each amount, in order, is the pantry code.' },
  { id: 'dial-temp', title: 'Proofing temperature', text: 'Thermometer note: Mother proofs at the marked temperature. Not one degree off.' },
  { id: 'steam-vent', title: 'The lying gauge', text: 'Steam pipe tag: "Gauge lies until vented. Crack the valve before you dial."' },
  { id: 'mother-feed', title: 'Feed Mother', text: 'Jar label: "Mother. Feed her the stirred mix. She does the lifting."' },
  { id: 'key-in-jar', title: 'Brass in the jar', text: 'Something brass glints at the bottom of the jar — a key, sunk in the starter.' },
  { id: 'oven-risk', title: 'Oven risk', text: 'Chalkboard: "Hot oven = fast rise. Too hot, too long = overproof collapse."' },
  { id: 'honey-boost', title: 'Honey wakes her', text: 'Honey pot note: "A spoon of honey wakes Mother up. Rise +50%."' },
  { id: 'salt-steady', title: 'Salt steadies', text: 'Salt cellar: "Exactly-weighed salt steadies the dough. Overproof risk halved."' },
  { id: 'scale-salt', title: 'Weigh the salt', text: 'Scale engraving: "Salt to the gram. Too little sulks, too much stings."' },
  { id: 'cat-milk', title: 'Bribe the cat', text: 'Cat bowl, scratched in: "Milk first. Then we talk about the spoon."' },
  { id: 'chime-order', title: 'Clock chime', text: 'Clock face, tiny script: "Ring back what I sing, and the jam shelf gives up its honey."' },
  { id: 'loaf-seeds', title: 'Market loaf', text: 'Shelf tag: "Seeded loaf: seeds + rye dusting, finished in a WARM oven. Hot burns it."' },
  { id: 'spoon-stir', title: 'Stir it properly', text: 'Mixing bowl rim: "Flour, water, exact salt — stirred with a spoon, or not at all."' },
  { id: 'dawn', title: 'Dawn deadline', text: 'Wall clock note: "Bakers arrive at dawn. Be out, or be explained."' },
];
export const clueById = id => CLUES.find(c => c.id === id);

export const ACHIEVEMENTS = [
  { id: 'first-lock', name: 'First Lock', text: 'Open any of the three locks.' },
  { id: 'perfect-weigh', name: 'Perfect Weigh', text: 'Weigh the salt exact on the first check.' },
  { id: 'cat-friend', name: 'Cat Friend', text: 'Earn the window cat\'s trust.' },
  { id: 'chime-master', name: 'Chime Master', text: 'Ring the clock chime back without a wrong bell.' },
  { id: 'mother-risen', name: 'Mother Risen', text: 'Raise Mother to the rim and surface the key.' },
  { id: 'loaf-keeper', name: 'Loaf Keeper', text: 'Finish the seeded market loaf.' },
  { id: 'no-hints', name: 'Unaided', text: 'Escape without a single hint.' },
  { id: 'speed-dawn', name: 'Speed of Dawn', text: 'Escape with 4+ minutes of dawn to spare.' },
];

// 40 clickable hotspots in one room, one frame. Rects are canvas coords (1280x720).
// Smallest rect wins on overlap, so dial/keypad/padlock beat the doors behind them.
export const HOTSPOTS = [
  { id: 'oven', label: 'Brick oven', x: 28, y: 210, w: 238, h: 330, msg: 'The brick oven breathes heat. Click to stoke: off → warm → hot. Hot rises fast — and risks collapse.', clue: 'oven-risk' },
  { id: 'oven-mouth', label: 'Oven mouth', x: 78, y: 330, w: 140, h: 130, msg: 'Embers wink in the dark. Yesterday\'s crust still smells of smoke and honey.' },
  { id: 'steam-valve', label: 'Steam valve', x: 238, y: 168, w: 64, h: 64, msg: 'A hissing steam valve. Its tag: "Gauge lies until vented."', clue: 'steam-vent' },
  { id: 'chalkboard', label: 'Chalkboard', x: 28, y: 92, w: 200, h: 104, msg: 'Chalk: "Hot oven = fast rise. Too hot, too long = overproof collapse."', clue: 'oven-risk' },
  { id: 'clock', label: 'Wall clock — chime', x: 348, y: 84, w: 92, h: 92, msg: 'Tick. Tock. Click to hear the chime the bells must ring back.', clue: 'chime-order' },
  { id: 'bell-low', label: 'Low bell', x: 452, y: 92, w: 46, h: 56, msg: 'The low bell. Deep as a cellar door.' },
  { id: 'bell-mid', label: 'Mid bell', x: 502, y: 92, w: 46, h: 56, msg: 'The mid bell. Warm as a kettle.' },
  { id: 'bell-high', label: 'High bell', x: 552, y: 92, w: 46, h: 56, msg: 'The high bell. Bright as a spoon on glass.' },
  { id: 'shelves', label: 'Loaf shelves', x: 616, y: 96, w: 196, h: 92, msg: 'Rows of yesterday\'s loaves, scored like little suns.' },
  { id: 'seeded-loaf', label: 'Seeded loaf', x: 700, y: 108, w: 86, h: 66, msg: 'The market loaf, waiting for seeds, rye and a warm oven.', clue: 'loaf-seeds' },
  { id: 'jam-jars', label: 'Jam jars', x: 616, y: 196, w: 150, h: 64, msg: 'Plum, apricot, and one jar labelled only "DO NOT". Something honeyed hides behind them.', clue: 'chime-order' },
  { id: 'honey-pot', label: 'Honey pot', x: 768, y: 196, w: 52, h: 60, msg: 'The honey pot is empty — the full one hides behind the jam, guarded by the chime.', clue: 'honey-boost' },
  { id: 'window', label: 'Dawn window', x: 838, y: 84, w: 196, h: 196, msg: 'The sky is bruising violet, then apricot. Dawn is not a metaphor; it is a deadline.', clue: 'dawn' },
  { id: 'cat', label: 'Window cat', x: 952, y: 206, w: 74, h: 66, msg: 'The cat got in somehow. The cat is not sharing how. The cat has your spoon.', clue: 'cat-milk' },
  { id: 'herbs', label: 'Hanging herbs', x: 800, y: 96, w: 36, h: 120, msg: 'Rosemary for focaccia, thyme for luck. Neither opens locks.' },
  { id: 'lamp', label: 'Oil lamp', x: 620, y: 64, w: 56, h: 64, msg: 'The oil lamp gutters. The room leans closer to listen.' },
  { id: 'cabinet', label: 'Proofing cabinet', x: 292, y: 300, w: 150, h: 238, msg: 'The proofing cabinet: flour, water, salt and milk behind a temperature dial lock.' },
  { id: 'dial', label: 'Temperature dial', x: 326, y: 318, w: 82, h: 82, msg: 'A brass dial, 10–40°C. The thermometer note knows the number.', clue: 'dial-temp' },
  { id: 'thermometer', label: 'Thermometer note', x: 238, y: 300, w: 52, h: 110, msg: 'The thermometer note is pinned here, in plain sight.', clue: 'dial-temp' },
  { id: 'flour-sack', label: 'Flour sacks', x: 286, y: 540, w: 120, h: 76, msg: 'Empty sacks, dusted white. The good flour is locked in the proofing cabinet.' },
  { id: 'recipe', label: 'Recipe card', x: 452, y: 280, w: 196, h: 136, msg: 'The recipe card, in plain sight. First digit of each amount, in order, is a code.', clue: 'recipe-code' },
  { id: 'scale', label: 'Brass scale', x: 656, y: 292, w: 128, h: 118, msg: 'The brass scale. Salt to the gram, says the engraving.', clue: 'scale-salt' },
  { id: 'salt-cellar', label: 'Salt cellar', x: 796, y: 330, w: 52, h: 56, msg: 'The salt cellar is empty. Exactly-weighed salt steadies dough.', clue: 'salt-steady' },
  { id: 'mother', label: 'Mother, the starter', x: 556, y: 392, w: 176, h: 218, msg: 'Mother, the sourdough starter, in her giant jar. Something brass glints at the bottom.', clue: 'key-in-jar' },
  { id: 'mixing-bowl', label: 'Mixing bowl', x: 452, y: 492, w: 96, h: 64, msg: 'The mixing bowl: flour, water, exact salt — stirred with a spoon, or not at all.', clue: 'spoon-stir' },
  { id: 'seed-bowl', label: 'Seed bowl', x: 452, y: 560, w: 84, h: 48, msg: 'An empty seed bowl. Seeds live in the pantry.' },
  { id: 'rolling-pin', label: 'Rolling pin', x: 430, y: 612, w: 150, h: 28, msg: 'A rolling pin. Tempting. The padlock remains unimpressed.' },
  { id: 'loaf-tin', label: 'Loaf tin', x: 742, y: 428, w: 92, h: 52, msg: 'An empty loaf tin, still warm at the edges.' },
  { id: 'water-jug', label: 'Water jug', x: 788, y: 500, w: 76, h: 96, msg: 'An empty jug. The filled one is in the proofing cabinet, naturally.' },
  { id: 'candle', label: 'Candle', x: 748, y: 540, w: 40, h: 64, msg: 'A candle stub, drowning in its own wax. It has seen things.' },
  { id: 'teapot', label: 'Teapot', x: 796, y: 410, w: 60, h: 52, msg: 'Cold tea. Someone left in a hurry. Someone locked the door.' },
  { id: 'pantry', label: 'Pantry door', x: 866, y: 316, w: 168, h: 300, msg: 'The pantry: seeds, rye and a fish behind a 4-digit keypad.' },
  { id: 'keypad', label: 'Pantry keypad', x: 972, y: 412, w: 56, h: 92, msg: 'Four digits. The recipe card knows them.', clue: 'recipe-code' },
  { id: 'cat-bowl', label: 'Cat bowl', x: 892, y: 592, w: 92, h: 44, msg: 'The cat\'s bowl. Scratched in: "Milk first. Then we talk about the spoon."', clue: 'cat-milk' },
  { id: 'milk-crate', label: 'Milk crate', x: 866, y: 540, w: 64, h: 52, msg: 'An empty milk crate. The bottle is in the proofing cabinet.' },
  { id: 'door', label: 'Chained door', x: 1064, y: 150, w: 188, h: 466, msg: 'The only door. Chained, padlocked, and smug about it.' },
  { id: 'padlock', label: 'Brass padlock', x: 1066, y: 372, w: 76, h: 92, msg: 'A brass padlock. Its key is sunk in Mother\'s jar.', clue: 'key-in-jar' },
  { id: 'stool', label: 'Stool', x: 228, y: 462, w: 56, h: 70, msg: 'A three-legged stool. It wobbles like it knows a secret.' },
  { id: 'broom', label: 'Broom', x: 1028, y: 300, w: 34, h: 240, msg: 'A broom, leaning. Flour dust writes the floor in a language of footprints.' },
  { id: 'mouse-hole', label: 'Mouse hole', x: 60, y: 556, w: 72, h: 60, msg: 'A mouse hole. Too small for you. The mouse sends its regards.' },
];
export const hotspotById = id => HOTSPOTS.find(h => h.id === id);

export const COUNTS = {
  rooms: 1,
  locks: LOCKS.length,
  hotspots: HOTSPOTS.length,
  clues: CLUES.length,
  ingredients: INGREDIENTS.length,
  items: ITEMS.length,
  endings: 6, // counted in endings.js ENDINGS; asserted by the playtest
  achievements: ACHIEVEMENTS.length,
};
