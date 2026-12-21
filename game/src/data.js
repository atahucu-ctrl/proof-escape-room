// PROOF — feed the starter, the dough lifts the key.
// All content counts in the title/README are counted from these arrays.
export const TITLE = 'PROOF';
export const SLOGAN = 'Feed the starter, the dough lifts the key.';
export const KEYPAD_CODE = '5351'; // first digit of 500 flour · 350 water · 50 starter · 10 salt
export const DIAL_TEMP = 24;       // proofing cabinet temperature, degrees C
export const DAWN_SECONDS = 480;   // 8 minutes until the bakers arrive

export const LOCKS = [
  { id: 'dial',   name: 'Proofing cabinet dial', hint: 'Set the cabinet to the temperature on its thermometer note.' },
  { id: 'keypad', name: 'Pantry keypad',         hint: 'The recipe card is the code: first digit of each amount, in order.' },
  { id: 'chain',  name: 'Chained door padlock',  hint: 'The brass key is sunk in Mother. Feed her and let the dough lift it.' },
];

export const INGREDIENTS = [
  { id: 'flour', name: 'Flour',  icon: '🌾', from: 'cabinet' },
  { id: 'water', name: 'Water',  icon: '💧', from: 'cabinet' },
  { id: 'salt',  name: 'Salt',   icon: '🧂', from: 'cabinet' },
  { id: 'honey', name: 'Honey',  icon: '🍯', from: 'pantry' },
  { id: 'seeds', name: 'Seeds',  icon: '🌻', from: 'pantry' },
  { id: 'rye',   name: 'Rye',    icon: '🌿', from: 'pantry' },
];

export const ITEMS = [
  ...INGREDIENTS,
  { id: 'brass-key', name: 'Brass key', icon: '🗝️', from: 'mother' },
  { id: 'spoon',     name: 'Spoon', icon: '🥄', from: 'cabinet' },
  { id: 'recipe-note', name: 'Recipe', icon: '📌', from: 'recipe' },
  { id: 'loaf',      name: 'Seeded loaf', icon: '🍞', from: 'shelf' },
];

export const CLUES = [
  { id: 'recipe-code', text: 'Recipe card: 500 flour · 350 water · 50 starter · 10 salt. First digit of each, in order, is the pantry code: 5-3-5-1.' },
  { id: 'dial-temp',   text: 'Thermometer note on the cabinet: "Mother proofs at 24°C. Not 23. Not 25."' },
  { id: 'mother-feed', text: 'Jar label: "Mother. Feed flour + water. She does the lifting."' },
  { id: 'key-in-jar',  text: 'Something brass glints at the bottom of the jar — a key, sunk in the starter.' },
  { id: 'oven-risk',   text: 'Chalkboard: "Hot oven = fast rise. Too hot, too long = overproof collapse."' },
  { id: 'honey-boost', text: 'Honey pot note: "A spoon of honey wakes Mother up. Rise +50%."' },
  { id: 'salt-steady', text: 'Salt cellar: "Salt steadies the dough. Overproof risk halved."' },
  { id: 'loaf-seeds',  text: 'Shelf tag: "Seeded loaf for the morning market — needs its seeds first."' },
  { id: 'dawn',        text: 'Wall clock note: "Bakers arrive at dawn. Be out, or be explained."' },
];

export const ENDINGS = [
  { id: 'dawn-loaf',    name: 'Out at dawn, loaf in hand', text: 'The chain falls, dawn spills in, and you slip out carrying the seeded loaf. Mother waves a bubble goodbye.' },
  { id: 'dawn-plain',   name: 'Out at dawn',               text: 'The chain falls and dawn spills in. You escape — hungry, but free.' },
  { id: 'overproof',    name: 'Overproof collapse',        text: 'Mother sighs, slumps, and takes the key back down with her. The bakers find you explaining yourself to a jar.' },
  { id: 'sunrise',      name: 'Caught at sunrise',         text: 'The clock strikes dawn. Keys rattle outside. You are still inside, holding a spoon.' },
];

// 27 clickable hotspots in one room, one frame. Rects are canvas coords (1280x720).
export const HOTSPOTS = [
  { id: 'oven',       label: 'Brick oven',        x: 28,   y: 210, w: 238, h: 330, msg: 'The brick oven breathes heat. Click again to stoke it: off → warm → hot. Hot rises fast — and risks collapse.' },
  { id: 'oven-mouth', label: 'Oven mouth',        x: 78,   y: 330, w: 140, h: 130, msg: 'Embers wink. Yesterday\'s crust still smells of smoke and honey.' },
  { id: 'shelves',    label: 'Loaf shelves',      x: 470,  y: 96,  w: 330, h: 92,  msg: 'Rows of yesterday\'s loaves, scored like little suns.' },
  { id: 'seeded-loaf',label: 'Seeded loaf',       x: 700,  y: 108, w: 86,  h: 66,  msg: 'The market loaf, waiting for its seeds.', clue: 'loaf-seeds' },
  { id: 'jam-jars',   label: 'Jam jars',          x: 470,  y: 196, w: 200, h: 64,  msg: 'Plum, apricot, and one jar labelled only "DO NOT".' },
  { id: 'window',     label: 'Dawn window',       x: 838,  y: 84,  w: 196, h: 196, msg: 'The sky is going apricot. Dawn is not a metaphor; it is a deadline.', clue: 'dawn' },
  { id: 'cat',        label: 'Window cat',        x: 952,  y: 216, w: 74,  h: 60,  msg: 'The cat got in somehow. The cat is not sharing how.' },
  { id: 'clock',      label: 'Wall clock',        x: 348,  y: 92,  w: 84,  h: 84,  msg: 'Tick. Tock. The bakers arrive at dawn.', clue: 'dawn' },
  { id: 'recipe',     label: 'Recipe card',       x: 452,  y: 286, w: 190, h: 128, msg: '500 flour · 350 water · 50 starter · 10 salt. First digit of each, in order: 5-3-5-1.', clue: 'recipe-code' },
  { id: 'scale',      label: 'Brass scale',       x: 660,  y: 300, w: 120, h: 110, msg: 'The scale balances at exactly one secret. (It is the recipe. It is always the recipe.)' },
  { id: 'mother',     label: 'Mother, the starter', x: 556, y: 392, w: 176, h: 218, msg: 'Mother, the sourdough starter, in her giant jar. Something brass glints at the bottom.', clue: 'key-in-jar' },
  { id: 'flour-sack', label: 'Flour sacks',       x: 286,  y: 540, w: 120, h: 96,  msg: 'Empty sacks, dusted white. The good flour is locked in the proofing cabinet.' },
  { id: 'water-jug',  label: 'Water jug',         x: 788,  y: 500, w: 76,  h: 96,  msg: 'An empty jug. The filled one is in the proofing cabinet, naturally.' },
  { id: 'cabinet',    label: 'Proofing cabinet',  x: 292,  y: 300, w: 150, h: 238, msg: 'The proofing cabinet: flour, water and salt behind a temperature dial lock.' },
  { id: 'dial',       label: 'Temperature dial',  x: 330,  y: 322, w: 74,  h: 74,  msg: 'A brass dial, 10–40°C. The note says Mother proofs at 24°C.', clue: 'dial-temp' },
  { id: 'pantry',     label: 'Pantry door',       x: 866,  y: 316, w: 168, h: 300, msg: 'The pantry: honey, seeds and rye behind a 4-digit keypad.' },
  { id: 'keypad',     label: 'Pantry keypad',     x: 978,  y: 420, w: 48,  h: 76,  msg: 'Four digits. The recipe card knows them.', clue: 'recipe-code' },
  { id: 'door',       label: 'Chained door',      x: 1064, y: 150, w: 188, h: 466, msg: 'The only door. Chained, padlocked, and smug about it.' },
  { id: 'padlock',    label: 'Brass padlock',     x: 1072, y: 380, w: 64,  h: 80,  msg: 'A brass padlock. Its key is sunk in Mother\'s jar.', clue: 'key-in-jar' },
  { id: 'herbs',      label: 'Hanging herbs',     x: 800,  y: 96,  w: 36,  h: 120, msg: 'Rosemary for focaccia, thyme for luck. Neither opens locks.' },
  { id: 'chalkboard', label: 'Chalkboard',        x: 28,   y: 92,  w: 220, h: 104, msg: 'Chalk: "Hot oven = fast rise. Too hot, too long = overproof collapse."', clue: 'oven-risk' },
  { id: 'rolling-pin',label: 'Rolling pin',       x: 430,  y: 560, w: 150, h: 34,  msg: 'A rolling pin. Tempting. The padlock remains unimpressed.' },
  { id: 'loaf-tin',   label: 'Loaf tin',          x: 742,  y: 428, w: 92,  h: 52,  msg: 'An empty loaf tin, still warm at the edges.' },
  { id: 'honey-pot',  label: 'Honey pot',         x: 682,  y: 196, w: 54,  h: 60,  msg: 'The honey pot is empty — the full one is in the pantry.', clue: 'honey-boost' },
  { id: 'seed-bowl',  label: 'Seed bowl',         x: 470,  y: 500, w: 84,  h: 56,  msg: 'An empty seed bowl. Seeds live in the pantry.' },
  { id: 'salt-cellar',label: 'Salt cellar',       x: 796,  y: 330, w: 52,  h: 56,  msg: 'The salt cellar is empty. Salt steadies dough — it is in the cabinet.', clue: 'salt-steady' },
  { id: 'cat-bowl',   label: 'Cat bowl',          x: 900,  y: 596, w: 84,  h: 40,  msg: 'The cat\'s bowl. The cat has a bowl inside the locked room. The cat planned this.' },
];

export const COUNTS = {
  rooms: 1,
  locks: LOCKS.length,
  hotspots: HOTSPOTS.length,
  clues: CLUES.length,
  ingredients: INGREDIENTS.length,
  endings: ENDINGS.length,
};
