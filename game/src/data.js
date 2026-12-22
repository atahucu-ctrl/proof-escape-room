// PROOF v3 — feed the starter, the dough lifts the key.
// Cinematic dawn bakery escape room. Every count in the title/README is
// counted from the arrays in this file (endings counted in endings.js and
// asserted by the playtest). The seed re-rolls the whole bake: recipe
// amounts (so the keypad code and the salt weight), the proofing
// temperature, the thermometer calibration offset, the radio frequency
// and the clock-chime order. Every clue in the room follows the seed, so
// any seed stays solvable from plain sight. Seed 7 is the classic bake.
export const TITLE = 'PROOF';
export const SLOGAN = 'Feed the starter, the dough lifts the key.';
export const DAWN_SECONDS = 540; // 9 minutes until the bakers arrive

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The seeded bake. dialTemp is what the cabinet dial must be set to AFTER
// calibration: noteTemp is written on the thermometer note in plain sight,
// calibOffset is what the ice-bucket calibration reveals, so
// dialTemp = noteTemp + calibOffset.
export function variantForSeed(seed = 7) {
  if (seed === 7) {
    return {
      seed, flour: 500, water: 350, starter: 50, salt: 10,
      code: '5351', noteTemp: 22, calibOffset: 2, dialTemp: 24,
      radioFreq: 94.1, chime: ['mid', 'low', 'high', 'mid'],
    };
  }
  const rng = mulberry32(seed * 2654435761);
  const pick = arr => arr[Math.floor(rng() * arr.length)];
  const flour = pick([400, 500, 600, 700]);
  const water = pick([250, 300, 350, 400, 450]);
  const starter = pick([40, 50, 60, 70, 80]);
  const salt = pick([10, 15, 20]);
  const code = [flour, water, starter, salt].map(n => String(n)[0]).join('');
  const noteTemp = 20 + Math.floor(rng() * 6);
  const calibOffset = pick([-2, -1, 1, 2, 3]);
  const dialTemp = noteTemp + calibOffset;
  const radioFreq = Math.round((88 + rng() * 19) * 10) / 10;
  const bells = ['low', 'mid', 'high'];
  const chime = Array.from({ length: 4 }, () => pick(bells));
  return { seed, flour, water, starter, salt, code, noteTemp, calibOffset, dialTemp, radioFreq, chime };
}

export const LOCKS = [
  { id: 'dial', name: 'Proofing cabinet dial', short: 'cabinet dial', hint: 'Vent the steam, calibrate the thermometer in ice, then dial note + offset.' },
  { id: 'keypad', name: 'Pantry keypad', short: 'pantry keypad', hint: 'The recipe card is the code: first digit of each amount, in order.' },
  { id: 'chain', name: 'Chained door padlock', short: 'door chain', hint: 'The brass key is sunk in Mother. Feed her and let the dough lift it.' },
];

export const INGREDIENTS = [
  { id: 'wheat', name: 'Wheat berries', icon: '🌾', from: 'cabinet' },
  { id: 'flour', name: 'Fresh flour', icon: '🍚', from: 'flour mill' },
  { id: 'water', name: 'Water', icon: '💧', from: 'cabinet' },
  { id: 'salt-bag', name: 'Salt bag', icon: '🧂', from: 'cabinet' },
  { id: 'milk', name: 'Milk', icon: '🥛', from: 'cabinet' },
  { id: 'honey', name: 'Honey', icon: '🍯', from: 'chime compartment' },
  { id: 'seeds', name: 'Seeds', icon: '🌻', from: 'pantry' },
  { id: 'rye', name: 'Rye', icon: '🌿', from: 'pantry' },
  { id: 'oats', name: 'Oats', icon: '🥣', from: 'pantry' },
  { id: 'poppy', name: 'Poppy seed', icon: '⚫', from: 'pantry' },
  { id: 'butter', name: 'Butter', icon: '🧈', from: 'pantry' },
  { id: 'fish', name: 'Fish', icon: '🐟', from: 'pantry' },
];

export const ITEMS = [
  ...INGREDIENTS,
  { id: 'measured-salt', name: 'Salt, exact', icon: '⚖️', from: 'brass scale' },
  { id: 'crumb', name: 'Crumb', icon: '🍪', from: 'loaf shelf' },
  { id: 'crank-handle', name: 'Crank handle', icon: '🔩', from: 'mouse trade' },
  { id: 'spoon', name: 'Brass spoon', icon: '🥄', from: 'window cat' },
  { id: 'feed-mix', name: 'Feed mix', icon: '🥄', from: 'mixing bowl' },
  { id: 'proofed-mix', name: 'Proofed mix', icon: '🧺', from: 'proofing basket' },
  { id: 'brass-key', name: 'Brass key', icon: '🗝️', from: 'mother' },
  { id: 'loaf', name: 'Seeded loaf', icon: '🍞', from: 'loaf shelf' },
  { id: 'burnt-loaf', name: 'Burnt loaf', icon: '⬛', from: 'loaf shelf' },
  { id: 'cat-friend', name: 'Cat friend', icon: '🐈', from: 'window cat' },
  { id: 'mouse-friend', name: 'Mouse friend', icon: '🐭', from: 'mouse hole' },
];
export const itemById = id => ITEMS.find(i => i.id === id);

export const CLUES = [
  { id: 'recipe-code', title: 'Recipe = code', text: 'Recipe card: first digit of each amount, in order, is the pantry code.' },
  { id: 'dial-temp', title: 'Proofing temperature', text: 'Thermometer note: Mother proofs at the marked temperature. Not one degree off.' },
  { id: 'calibration', title: 'Calibrate in ice', text: 'Ice bucket tag: "Gauge reads high. Calibrate in ice first: dial = note + offset."' },
  { id: 'steam-vent', title: 'The lying gauge', text: 'Steam pipe tag: "Gauge lies until vented. Crack the valve before you dial."' },
  { id: 'mother-feed', title: 'Feed Mother', text: 'Jar label: "Mother. Feed her the proofed mix. She does the lifting."' },
  { id: 'key-in-jar', title: 'Brass in the jar', text: 'Something brass glints at the bottom of the jar — a key, sunk in the starter.' },
  { id: 'oven-risk', title: 'Oven risk', text: 'Chalkboard: "Hot oven = fast rise. Too hot, too long = overproof collapse."' },
  { id: 'honey-boost', title: 'Honey wakes her', text: 'Honey pot note: "A spoon of honey wakes Mother up. Rise +50%."' },
  { id: 'salt-steady', title: 'Salt steadies', text: 'Salt cellar: "Exactly-weighed salt steadies the dough. Overproof risk halved."' },
  { id: 'scale-salt', title: 'Weigh the salt', text: 'Scale engraving: "Salt to the gram. Too little sulks, too much stings."' },
  { id: 'cat-milk', title: 'Bribe the cat', text: 'Cat bowl, scratched in: "Milk first. Then we talk about the spoon."' },
  { id: 'chime-order', title: 'Clock chime', text: 'Clock face, tiny script: "Ring back what I sing, and the jam shelf gives up its honey."' },
  { id: 'radio-static', title: 'Radio static', text: 'Radio card: "Dawn broadcast hides in the static. Tune exact, hear the chime sung slow."' },
  { id: 'loaf-seeds', title: 'Market loaf', text: 'Shelf tag: "Seeded loaf: seeds + rye + oats, finished in a WARM oven. Hot burns it."' },
  { id: 'spoon-stir', title: 'Stir it properly', text: 'Mixing bowl rim: "Flour, water, exact salt — stirred with a spoon, or not at all."' },
  { id: 'mill-wheat', title: 'Mill your own', text: 'Mill plate: "No flour in the cabinet, only wheat. Crank it fresh — three turns."' },
  { id: 'mouse-trade', title: 'Mouse trade', text: 'Mouse hole, tiny sign: "Crumb for crank. Fair trade. No cats."' },
  { id: 'basket-timing', title: 'Basket timing', text: 'Proofing basket tag: "Rest the mix till it domes. Too soon is soup, too late is sour."' },
  { id: 'dawn', title: 'Dawn deadline', text: 'Wall clock note: "Bakers arrive at dawn. Be out, or be explained."' },
  { id: 'butter-cat', title: 'Butter polish', text: 'Butter dish: "A buttered loaf shines. The cat also approves of butter."' },
];
export const clueById = id => CLUES.find(c => c.id === id);

export const ACHIEVEMENTS = [
  { id: 'first-lock', name: 'First Lock', text: 'Open any of the three locks.' },
  { id: 'calibrator', name: 'Calibrator', text: 'Calibrate the thermometer in the ice bucket.' },
  { id: 'mouse-trader', name: 'Mouse Trader', text: 'Trade a crumb for the crank handle.' },
  { id: 'miller', name: 'Miller', text: 'Crank wheat into fresh flour.' },
  { id: 'perfect-weigh', name: 'Perfect Weigh', text: 'Weigh the salt exact on the first check.' },
  { id: 'cat-friend', name: 'Cat Friend', text: 'Earn the window cat\'s trust.' },
  { id: 'radio-ear', name: 'Radio Ear', text: 'Find the dawn broadcast in the static.' },
  { id: 'chime-master', name: 'Chime Master', text: 'Ring the clock chime back without a wrong bell.' },
  { id: 'basket-timer', name: 'Basket Timer', text: 'Take the mix from the basket at the dome.' },
  { id: 'mother-risen', name: 'Mother Risen', text: 'Raise Mother to the rim and surface the key.' },
  { id: 'loaf-keeper', name: 'Loaf Keeper', text: 'Finish the seeded market loaf.' },
  { id: 'no-hints', name: 'Unaided', text: 'Escape without a single hint.' },
  { id: 'speed-dawn', name: 'Speed of Dawn', text: 'Escape with 4+ minutes of dawn to spare.' },
];

// 56 clickable hotspots in one room, one frame (1280x720). Smallest rect
// wins on overlap. Labels are hover/journal only — the room itself stays
// almost label-free; only lock chips and the recipe card carry scene text.
export const HOTSPOTS = [
  { id: 'oven', label: 'Brick oven', x: 24, y: 232, w: 216, h: 318, msg: 'The brick oven breathes heat. Click to stoke: off → warm → hot. Hot rises fast — and risks collapse.', clue: 'oven-risk' },
  { id: 'oven-mouth', label: 'Oven mouth', x: 66, y: 356, w: 128, h: 118, msg: 'Embers wink in the dark. Yesterday\'s crust still smells of smoke and honey.' },
  { id: 'steam-valve', label: 'Steam valve', x: 232, y: 176, w: 58, h: 58, msg: 'A hissing steam valve. Its tag: "Gauge lies until vented."', clue: 'steam-vent' },
  { id: 'chalkboard', label: 'Chalkboard', x: 24, y: 96, w: 196, h: 104, msg: 'Chalk: "Hot oven = fast rise. Too hot, too long = overproof collapse."', clue: 'oven-risk' },
  { id: 'ice-bucket', label: 'Ice bucket', x: 238, y: 470, w: 72, h: 84, msg: 'A bucket of ice melt. Tag: "Gauge reads high. Calibrate in ice first."', clue: 'calibration' },
  { id: 'clock', label: 'Wall clock — chime', x: 340, y: 84, w: 88, h: 88, msg: 'Tick. Tock. Click to hear the chime the bells must ring back.', clue: 'chime-order' },
  { id: 'bell-low', label: 'Low bell', x: 440, y: 92, w: 44, h: 54, msg: 'The low bell. Deep as a cellar door.' },
  { id: 'bell-mid', label: 'Mid bell', x: 490, y: 92, w: 44, h: 54, msg: 'The mid bell. Warm as a kettle.' },
  { id: 'bell-high', label: 'High bell', x: 540, y: 92, w: 44, h: 54, msg: 'The high bell. Bright as a spoon on glass.' },
  { id: 'radio', label: 'Radio', x: 596, y: 92, w: 96, h: 70, msg: 'A bakelite radio, hissing static. Its card names a dawn frequency.', clue: 'radio-static' },
  { id: 'shelves', label: 'Loaf shelves', x: 706, y: 96, w: 170, h: 86, msg: 'Rows of yesterday\'s loaves, scored like little suns. Crumbs everywhere.' },
  { id: 'seeded-loaf', label: 'Seeded loaf', x: 776, y: 106, w: 84, h: 64, msg: 'The market loaf, waiting for seeds, rye, oats and a warm oven.', clue: 'loaf-seeds' },
  { id: 'crumb-shelf', label: 'Crumb shelf', x: 706, y: 150, w: 64, h: 32, msg: 'A shelf of crumbs. Something small would trade for these.', clue: 'mouse-trade' },
  { id: 'jam-jars', label: 'Jam jars', x: 706, y: 196, w: 132, h: 58, msg: 'Plum, apricot, and one jar labelled only "DO NOT". Something honeyed hides behind them.', clue: 'chime-order' },
  { id: 'honey-pot', label: 'Honey pot', x: 844, y: 196, w: 48, h: 56, msg: 'The honey pot is empty — the full one hides behind the jam, guarded by the chime.', clue: 'honey-boost' },
  { id: 'window', label: 'Dawn window', x: 910, y: 78, w: 176, h: 196, msg: 'The sky is bruising violet, then apricot. Dawn is not a metaphor; it is a deadline.', clue: 'dawn' },
  { id: 'cat', label: 'Window cat', x: 990, y: 196, w: 76, h: 70, msg: 'The cat got in somehow. The cat is not sharing how. The cat has your spoon.', clue: 'cat-milk' },
  { id: 'window-latch', label: 'Window latch', x: 910, y: 240, w: 40, h: 40, msg: 'Painted shut since before you were born. The cat knows another way.' },
  { id: 'herbs', label: 'Hanging herbs', x: 884, y: 96, w: 32, h: 110, msg: 'Rosemary for focaccia, thyme for luck. Neither opens locks.' },
  { id: 'lamp', label: 'Oil lamp', x: 640, y: 58, w: 50, h: 60, msg: 'The oil lamp gutters. The room leans closer to listen.' },
  { id: 'cabinet', label: 'Proofing cabinet', x: 300, y: 300, w: 148, h: 240, msg: 'The proofing cabinet: wheat, water, salt and milk behind a temperature dial lock.' },
  { id: 'dial', label: 'Temperature dial', x: 334, y: 318, w: 80, h: 80, msg: 'A brass dial, 10–40°C. Note + calibration offset, says the ice bucket.', clue: 'calibration' },
  { id: 'thermometer', label: 'Thermometer note', x: 244, y: 302, w: 50, h: 108, msg: 'The thermometer note is pinned here, in plain sight.', clue: 'dial-temp' },
  { id: 'flour-mill', label: 'Flour mill', x: 118, y: 496, w: 104, h: 100, msg: 'A hand mill. Plate: "No flour in the cabinet, only wheat. Crank it fresh — three turns."', clue: 'mill-wheat' },
  { id: 'mill-crank', label: 'Mill crank', x: 196, y: 496, w: 52, h: 52, msg: 'The crank socket is empty. Something small has the handle.', clue: 'mouse-trade' },
  { id: 'mouse-hole', label: 'Mouse hole', x: 32, y: 540, w: 70, h: 62, msg: 'A mouse hole. Tiny sign: "Crumb for crank. Fair trade. No cats."', clue: 'mouse-trade' },
  { id: 'recipe', label: 'Recipe card', x: 462, y: 258, w: 204, h: 142, msg: 'The recipe card, in plain sight. First digit of each amount, in order, is a code.', clue: 'recipe-code' },
  { id: 'scale', label: 'Brass scale', x: 682, y: 282, w: 122, h: 112, msg: 'The brass scale. Salt to the gram, says the engraving.', clue: 'scale-salt' },
  { id: 'salt-cellar', label: 'Salt cellar', x: 816, y: 322, w: 50, h: 54, msg: 'The salt cellar is empty. Exactly-weighed salt steadies dough.', clue: 'salt-steady' },
  { id: 'mother', label: 'Mother, the starter', x: 540, y: 372, w: 196, h: 238, msg: 'Mother, the sourdough starter, in her giant jar. Something brass glints at the bottom.', clue: 'key-in-jar' },
  { id: 'mixing-bowl', label: 'Mixing bowl', x: 452, y: 486, w: 98, h: 64, msg: 'The mixing bowl: flour, water, exact salt — stirred with a spoon, or not at all.', clue: 'spoon-stir' },
  { id: 'proofing-basket', label: 'Proofing basket', x: 452, y: 556, w: 92, h: 58, msg: 'A linen-lined basket. Tag: "Rest the mix till it domes. Too soon is soup, too late is sour."', clue: 'basket-timing' },
  { id: 'rolling-pin', label: 'Rolling pin', x: 742, y: 612, w: 140, h: 26, msg: 'A rolling pin. Tempting. The padlock remains unimpressed.' },
  { id: 'loaf-tin', label: 'Loaf tin', x: 748, y: 420, w: 88, h: 50, msg: 'An empty loaf tin, still warm at the edges.' },
  { id: 'water-jug', label: 'Water jug', x: 796, y: 492, w: 70, h: 92, msg: 'An empty jug. The filled one is in the proofing cabinet, naturally.' },
  { id: 'candle', label: 'Candle', x: 752, y: 532, w: 38, h: 60, msg: 'A candle stub, drowning in its own wax. It has seen things.' },
  { id: 'teapot', label: 'Teapot', x: 806, y: 402, w: 56, h: 50, msg: 'Cold tea. Someone left in a hurry. Someone locked the door.' },
  { id: 'butter-dish', label: 'Butter dish', x: 868, y: 330, w: 52, h: 40, msg: 'A butter dish, empty. "A buttered loaf shines. The cat also approves."', clue: 'butter-cat' },
  { id: 'pantry', label: 'Pantry door', x: 906, y: 306, w: 158, h: 310, msg: 'The pantry: seeds, rye, oats, poppy, butter and a fish behind a 4-digit keypad.' },
  { id: 'keypad', label: 'Pantry keypad', x: 1006, y: 404, w: 54, h: 90, msg: 'Four digits. The recipe card knows them.', clue: 'recipe-code' },
  { id: 'cat-bowl', label: 'Cat bowl', x: 912, y: 592, w: 88, h: 42, msg: 'The cat\'s bowl. Scratched in: "Milk first. Then we talk about the spoon."', clue: 'cat-milk' },
  { id: 'milk-crate', label: 'Milk crate', x: 902, y: 536, w: 60, h: 50, msg: 'An empty milk crate. The bottle is in the proofing cabinet.' },
  { id: 'door', label: 'Chained door', x: 1092, y: 138, w: 168, h: 478, msg: 'The only door. Chained, padlocked, dawn leaking through the crack.' },
  { id: 'padlock', label: 'Brass padlock', x: 1096, y: 366, w: 72, h: 90, msg: 'A brass padlock. Its key is sunk in Mother\'s jar.', clue: 'key-in-jar' },
  { id: 'stool', label: 'Stool', x: 318, y: 556, w: 54, h: 68, msg: 'A three-legged stool. It wobbles like it knows a secret.' },
  { id: 'broom', label: 'Broom', x: 1064, y: 300, w: 32, h: 240, msg: 'A broom, leaning. Flour dust writes the floor in a language of footprints.' },
  { id: 'coat-hooks', label: 'Coat hooks', x: 238, y: 96, w: 84, h: 70, msg: 'An apron, a scarf, and pockets checked twice already. Empty.' },
  { id: 'ledger', label: 'Bakery ledger', x: 386, y: 470, w: 60, h: 44, msg: 'The ledger: "Mother fed daily. Key in jar for safety. — Management."', clue: 'key-in-jar' },
  { id: 'sink', label: 'Sink', x: 372, y: 556, w: 72, h: 58, msg: 'A deep sink, one dripping tap keeping time with the clock.' },
  { id: 'flour-sacks', label: 'Flour sacks', x: 252, y: 556, w: 44, h: 60, msg: 'Empty sacks, dusted white. The wheat is locked in the proofing cabinet.' },
  { id: 'seed-bowl', label: 'Seed bowl', x: 556, y: 616, w: 80, h: 34, msg: 'An empty seed bowl. Seeds live in the pantry.' },
  { id: 'oat-sack', label: 'Oat sack', x: 848, y: 448, w: 54, h: 60, msg: 'An oat sack, empty and hopeful. Oats live in the pantry.' },
  { id: 'poppy-jar', label: 'Poppy jar', x: 868, y: 262, w: 40, h: 52, msg: 'A poppy jar with three seeds left. The pantry holds the rest.' },
  { id: 'floorboards', label: 'Floorboards', x: 420, y: 626, w: 300, h: 22, msg: 'Flour-dust footprints, all yours, going in circles. The mouse\'s go straight.' },
  { id: 'yeast-pot', label: 'Yeast pot', x: 620, y: 196, w: 44, h: 50, msg: 'A yeast pot, sulking. Mother needs no help; she is the help.' },
  { id: 'water-pump', label: 'Water pump', x: 238, y: 410, w: 52, h: 58, msg: 'A hand pump, dry. The filled jug is in the proofing cabinet.' },
];
export const hotspotById = id => HOTSPOTS.find(h => h.id === id);

export const COUNTS = {
  rooms: 1,
  locks: LOCKS.length,
  hotspots: HOTSPOTS.length,
  clues: CLUES.length,
  ingredients: INGREDIENTS.length,
  items: ITEMS.length,
  endings: 9, // counted in endings.js ENDINGS; asserted by the playtest
  achievements: ACHIEVEMENTS.length,
};
