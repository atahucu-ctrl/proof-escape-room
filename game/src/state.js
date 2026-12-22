// Pure game state + rules for PROOF v3. No DOM: node imports this and
// playtests the full win path, every ending, and other seeds.
// The cross-chain: vent -> calibrate in ice -> dial (note + offset) ->
// crumb-for-crank mouse trade -> mill wheat to flour -> weigh salt exact
// + cat's spoon -> stir mix -> proofing-basket timing -> feed Mother ->
// dough lifts key -> unchain door. Recipe keypad, radio-static chime and
// the seeded loaf hang off that spine as side chains that feed back in
// (honey speeds the rise, fish wins the cat, butter wins the mouse).
import { DAWN_SECONDS, hotspotById, variantForSeed } from './data.js';
import { gradeFor, pickEnding, scoreFor } from './endings.js';

export function createState(seed = 7) {
  return {
    seed, variant: variantForSeed(seed),
    started: false, paused: false, screen: 'room',
    elapsed: 0, dawnLeft: DAWN_SECONDS, lastProgressAt: 0,
    inventory: [], cluesFound: new Set(), achievements: new Set(),
    locks: { dial: false, keypad: false, chain: false },
    message: 'Locked in the proofing room. Dawn is coming. Mother holds the key.',
    vented: false, calibrated: false, dialValue: 18,
    keypadEntry: '', scaleGrams: 0, scaleChecks: 0,
    radioFreq: 88.0, radioHeard: false, chimeHeard: false,
    chimeProgress: 0, chimeWrong: false, chimeDone: false,
    millTurns: 0, catStage: 0, mouseStage: 0,
    basket: { state: 'empty', t: 0 }, sour: false,
    oven: 0, fed: false, honeyFed: false, rise: 0, overproofRisk: 0,
    keySurfaced: false, doorUnlocked: false,
    hintsUsed: 0, wrongMoves: 0,
    ending: null, score: 0, grade: null,
    hover: null, toast: null,
  };
}

export function startGame(s) { s.started = true; return s; }
const has = (s, id) => s.inventory.includes(id);
function give(s, id) { if (!has(s, id)) s.inventory.push(id); }
function take(s, id) { s.inventory = s.inventory.filter(i => i !== id); }
function clue(s, id) { if (id) s.cluesFound.add(id); }
function achieve(s, id) { s.achievements.add(id); }
function progress(s, msg) { s.lastProgressAt = s.elapsed; if (msg) s.message = msg; }
function say(s, msg) { s.message = msg; }

function finish(s, endingId) {
  s.ending = endingId;
  if (endingId.startsWith('dawn-')) {
    if (s.hintsUsed === 0) achieve(s, 'no-hints');
    if (s.dawnLeft >= 240) achieve(s, 'speed-dawn');
  }
  s.score = scoreFor(s);
  s.grade = gradeFor(s.score);
  s.screen = 'ended';
}

export function chainSteps(s) {
  return [
    { label: 'Vent', done: s.vented },
    { label: 'Calibrate', done: s.calibrated },
    { label: 'Dial lock', done: s.locks.dial },
    { label: 'Mill flour', done: has(s, 'flour') || has(s, 'feed-mix') || has(s, 'proofed-mix') || s.fed },
    { label: 'Weigh salt', done: has(s, 'measured-salt') || has(s, 'feed-mix') || has(s, 'proofed-mix') || s.fed },
    { label: 'Cat spoon', done: has(s, 'spoon') },
    { label: 'Basket proof', done: has(s, 'proofed-mix') || s.fed },
    { label: 'Feed Mother', done: s.fed },
    { label: 'Keypad lock', done: s.locks.keypad },
    { label: 'Radio chime', done: s.chimeDone },
    { label: 'Seeded loaf', done: has(s, 'loaf') || has(s, 'burnt-loaf') },
    { label: 'Key & door', done: s.doorUnlocked },
  ];
}

export function clickHotspot(s, id) {
  if (s.ending) return 'ended';
  const h = hotspotById(id);
  if (h?.clue) clue(s, h.clue);
  const v = s.variant;
  switch (id) {
    case 'steam-valve':
      if (!s.vented) { s.vented = true; progress(s, 'Steam screams out. The gauge needle drops and tells the truth now.'); return 'vented'; }
      say(s, 'The valve drips, vented and honest.'); return 'look';
    case 'ice-bucket':
      if (!s.calibrated) {
        s.calibrated = true; achieve(s, 'calibrator');
        progress(s, `Thermometer in the ice: it reads ${v.calibOffset > 0 ? '+' : ''}${v.calibOffset}° off. Dial = note ${v.noteTemp}° ${v.calibOffset >= 0 ? '+' : '−'} ${Math.abs(v.calibOffset)} = ${v.dialTemp}°C.`);
        return 'calibrated';
      }
      say(s, `Calibrated: dial wants ${v.dialTemp}°C (note ${v.noteTemp}° + offset ${v.calibOffset}°).`); return 'look';
    case 'thermometer':
      say(s, `Thermometer note, plain sight: "Mother proofs at ${v.noteTemp}°C." ${s.calibrated ? `Calibrated dial: ${v.dialTemp}°C.` : 'But the gauge reads off — calibrate in ice first.'}`);
      return 'note';
    case 'dial': case 'cabinet':
      if (s.locks.dial) { say(s, 'The cabinet stands open, smelling of wheat and milk.'); return 'look'; }
      s.screen = 'dial'; say(s, 'The proofing cabinet dial. Vent first, calibrate, then note + offset.'); return 'dial';
    case 'keypad': case 'pantry':
      if (s.locks.keypad) { say(s, 'The pantry stands open: seeds, rye, oats, poppy, butter, fish.'); return 'look'; }
      s.screen = 'keypad'; say(s, 'The pantry keypad. Four digits. The recipe card knows them.'); return 'keypad';
    case 'scale':
      s.screen = 'scale'; say(s, `The brass scale. The recipe wants exactly ${v.salt}g of salt.`); return 'scale';
    case 'radio':
      s.screen = 'radio'; say(s, `Static. The radio card, plain sight: "Dawn broadcast at ${v.radioFreq.toFixed(1)} FM."`); return 'radio';
    case 'clock':
      s.chimeHeard = true;
      say(s, `The clock sings its chime, slow and clear: ${v.chime.join(' – ')}. Ring it back on the bells.`);
      return 'chime';
    case 'bell-low': case 'bell-mid': case 'bell-high': {
      const bell = id.slice(5);
      if (s.chimeDone) { say(s, 'The bells rest. The honey is yours already.'); return 'done'; }
      if (bell === v.chime[s.chimeProgress]) {
        s.chimeProgress++;
        if (s.chimeProgress >= v.chime.length) {
          s.chimeDone = true; give(s, 'honey');
          if (!s.chimeWrong) achieve(s, 'chime-master');
          progress(s, 'The last bell fades — behind the jam jars, a honey pot clicks free. Honey taken.');
          return 'honey';
        }
        say(s, `The ${bell} bell answers true. ${s.chimeProgress} of ${v.chime.length}.`); return 'bell';
      }
      s.chimeProgress = 0; s.chimeWrong = true; s.wrongMoves++;
      say(s, 'Wrong bell. The chime resets, patient as a cat. Hear it again at the clock or the radio.');
      return 'wrong';
    }
    case 'crumb-shelf': case 'shelves':
      if (!has(s, 'crumb') && s.mouseStage === 0) { give(s, 'crumb'); progress(s, 'You pocket a fat crumb. Something small would trade for this.'); return 'crumb'; }
      say(s, h.msg); return 'look';
    case 'mouse-hole':
      if (s.mouseStage === 0) {
        if (has(s, 'crumb')) {
          take(s, 'crumb'); give(s, 'crank-handle'); s.mouseStage = 1; achieve(s, 'mouse-trader');
          progress(s, 'A whiskered negotiation. Crumb vanishes; a crank handle slides out. Fair trade.');
          return 'traded';
        }
        say(s, 'Tiny sign: "Crumb for crank. Fair trade. No cats." You need a crumb first.'); return 'no-crumb';
      }
      if (!has(s, 'mouse-friend') && (has(s, 'butter') || has(s, 'loaf'))) {
        give(s, 'mouse-friend');
        progress(s, 'The mouse inspects your buttered prospects and climbs into your apron pocket. Friends, then.');
        return 'mouse-friend';
      }
      say(s, 'The mouse watches from the dark, crankless and content.'); return 'look';
    case 'flour-mill': case 'mill-crank': {
      if (has(s, 'flour') || has(s, 'feed-mix') || has(s, 'proofed-mix') || s.fed) { say(s, 'The mill rests, dusted white. Flour is handled.'); return 'done'; }
      if (!has(s, 'crank-handle')) { say(s, 'The crank socket is empty. Something small has the handle — and wants a crumb.'); return 'no-crank'; }
      if (!has(s, 'wheat')) { say(s, 'Handle fitted, hopper empty. The wheat is in the proofing cabinet.'); return 'no-wheat'; }
      s.millTurns++;
      if (s.millTurns >= 3) {
        take(s, 'wheat'); give(s, 'flour'); achieve(s, 'miller');
        progress(s, 'Third turn — wheat becomes fresh flour, warm from the stones. Flour taken.');
        return 'milled';
      }
      say(s, `Crank… turn ${s.millTurns} of 3. The stones grumble awake.`); return 'crank';
    }
    case 'cat':
      if (s.catStage === 0) {
        if (has(s, 'milk')) {
          take(s, 'milk'); give(s, 'spoon'); s.catStage = 1;
          progress(s, 'Milk accepted. The cat drops the brass spoon at your feet like a toll paid.');
          return 'spoon';
        }
        say(s, 'The cat sits on your spoon and judges you. Milk first. Then we talk.'); return 'no-milk';
      }
      if (!has(s, 'cat-friend')) {
        if (has(s, 'fish')) {
          take(s, 'fish'); give(s, 'cat-friend'); achieve(s, 'cat-friend');
          progress(s, 'Fish accepted. The cat is yours now, or you are hers. She will follow you out.');
          return 'follows';
        }
        say(s, 'The cat would follow you for a fish. The pantry smells of fish.'); return 'wants-fish';
      }
      say(s, 'The cat purrs against your ankle, ready for dawn.'); return 'look';
    case 'mixing-bowl': {
      if (s.fed || has(s, 'proofed-mix') || s.basket.state !== 'empty') { say(s, 'The bowl is scraped clean. The mix is on its way.'); return 'done'; }
      if (has(s, 'feed-mix')) { say(s, 'The feed mix waits. Rest it in the proofing basket till it domes.'); return 'look'; }
      if (!has(s, 'spoon')) { say(s, 'Flour, water, exact salt — stirred with a spoon, or not at all. The cat has the spoon.'); return 'no-spoon'; }
      if (!has(s, 'flour') || !has(s, 'water') || !has(s, 'measured-salt')) {
        say(s, 'The bowl wants fresh flour, water and exactly-weighed salt.'); return 'missing';
      }
      take(s, 'flour'); take(s, 'water'); take(s, 'measured-salt'); give(s, 'feed-mix');
      progress(s, 'Stirred to a shaggy, living paste. Now rest it in the proofing basket.');
      return 'mixed';
    }
    case 'proofing-basket': {
      if (s.basket.state === 'empty') {
        if (has(s, 'feed-mix')) {
          take(s, 'feed-mix'); s.basket = { state: 'resting', t: 0 };
          progress(s, 'The mix rests in linen. Watch it dome — too soon is soup, too late is sour.');
          return 'basketed';
        }
        say(s, 'An empty linen basket. Tag: "Rest the mix till it domes."'); return 'look';
      }
      if (s.basket.state === 'resting') { say(s, `Still soupy. It needs to dome (${Math.ceil(15 - s.basket.t)}s more).`); return 'too-soon'; }
      if (s.basket.state === 'domed') {
        s.basket = { state: 'empty', t: 0 }; give(s, 'proofed-mix'); achieve(s, 'basket-timer');
        progress(s, 'Domed, glossy, alive. Proofed mix taken — feed Mother now.');
        return 'proofed';
      }
      // sour
      s.basket = { state: 'empty', t: 0 }; give(s, 'proofed-mix'); s.sour = true;
      progress(s, 'It rested too long and turned sour — but it is proofed, and Mother is not proud.');
      return 'sour';
    }
    case 'mother': {
      clue(s, 'mother-feed');
      if (s.keySurfaced && !has(s, 'brass-key') && !s.doorUnlocked) {
        give(s, 'brass-key'); progress(s, 'The brass key rides the dough at the rim. You lift it free, warm and yeasty.');
        return 'key';
      }
      if (!s.fed) {
        if (has(s, 'proofed-mix')) {
          take(s, 'proofed-mix'); s.fed = true; s.rise = 5;
          progress(s, 'Mother takes the proofed mix and begins, slowly, to climb. Watch the rise meter lift the key.');
          return 'fed';
        }
        if (has(s, 'feed-mix') || s.basket.state !== 'empty') { say(s, 'Mother wants the mix proofed in the basket first. Patience is an ingredient.'); return 'needs-basket'; }
        say(s, 'Mother waits, hungry, a brass key sunk in her depths. Feed her the proofed mix.'); return 'hungry';
      }
      if (has(s, 'honey') && !s.honeyFed) {
        take(s, 'honey'); s.honeyFed = true;
        progress(s, 'Honey folded in. Mother wakes up properly — rise +50%, and hot oven is safe now.');
        return 'honey';
      }
      say(s, `Mother climbs: rise ${Math.floor(s.rise)}%. The key glints closer to the surface.`);
      return 'rising';
    }
    case 'oven': case 'oven-mouth':
      s.oven = (s.oven + 1) % 3;
      say(s, ['Oven banked to embers. Slow rise, no risk.', 'Oven warm. A good proofing heat; loaves finish here.', 'Oven HOT. Fast rise — and without honey, Mother may collapse.'][s.oven]);
      return 'oven';
    case 'seeded-loaf': {
      if (has(s, 'loaf') || has(s, 'burnt-loaf')) { say(s, 'The market loaf is handled, for better or worse.'); return 'done'; }
      if (!has(s, 'seeds') || !has(s, 'rye') || !has(s, 'oats')) { say(s, 'The market loaf wants seeds + rye + oats from the pantry, then a WARM oven.'); return 'missing'; }
      if (s.oven === 2) {
        take(s, 'seeds'); take(s, 'rye'); take(s, 'oats'); give(s, 'burnt-loaf');
        progress(s, 'Hot oven, instant charcoal. The loaf is a burnt offering now.');
        return 'burnt';
      }
      if (s.oven === 1) {
        take(s, 'seeds'); take(s, 'rye'); take(s, 'oats'); give(s, 'loaf'); achieve(s, 'loaf-keeper');
        progress(s, 'Seeds, rye, oats, warm oven — the seeded market loaf, golden and singing.');
        return 'taken';
      }
      say(s, 'Cold oven finishes nothing. Warm it — not hot.'); return 'cold-oven';
    }
    case 'door': case 'padlock': {
      if (!s.doorUnlocked) {
        if (has(s, 'brass-key')) {
          take(s, 'brass-key'); s.doorUnlocked = true; s.locks.chain = true; achieve(s, 'first-lock');
          progress(s, 'The brass key turns. The chain slithers down. Dawn leaks in around the door.');
          return 'unlocked';
        }
        say(s, 'Chained and padlocked. Its key is sunk in Mother. Feed her; she does the lifting.');
        return 'locked';
      }
      finish(s, pickEnding(s));
      return 'escaped';
    }
    case 'recipe':
      say(s, `Recipe card, plain sight: ${v.flour} flour · ${v.water} water · ${v.starter} starter · ${v.salt} salt. First digit of each, in order, is a code.`);
      return 'recipe';
    case 'honey-pot':
      say(s, s.chimeDone ? 'The honey pot stands empty; its contents are at work.' : 'Empty. The full pot hides behind the jam, guarded by the clock chime.');
      return 'look';
    default:
      say(s, h?.msg ?? 'Nothing but flour dust and unease.');
      return 'look';
  }
}

export function setDial(s, temp) {
  s.dialValue = temp;
  if (s.locks.dial) return 'opened';
  if (!s.vented) { say(s, 'The gauge lies in steam. Vent the valve before you dial.'); return 'unvented'; }
  if (!s.calibrated) { say(s, 'The gauge reads off. Calibrate the thermometer in the ice bucket first.'); return 'uncalibrated'; }
  if (temp !== s.variant.dialTemp) {
    s.wrongMoves++;
    say(s, `The cabinet clicks, unimpressed. Note ${s.variant.noteTemp}° + offset ${s.variant.calibOffset}° — dial that.`);
    return 'wrong';
  }
  s.locks.dial = true; achieve(s, 'first-lock');
  for (const i of ['wheat', 'water', 'salt-bag', 'milk']) give(s, i);
  s.screen = 'room';
  progress(s, 'The cabinet sighs open: wheat berries, water, salt and milk. No flour — you mill your own.');
  return 'opened';
}

export function pressKeypad(s, digit) {
  if (s.locks.keypad) return 'opened';
  s.keypadEntry = (s.keypadEntry + String(digit)).slice(0, 4);
  if (s.keypadEntry.length < 4) return 'digit';
  if (s.keypadEntry === s.variant.code) {
    s.locks.keypad = true; achieve(s, 'first-lock'); s.keypadEntry = '';
    for (const i of ['seeds', 'rye', 'oats', 'poppy', 'butter', 'fish']) give(s, i);
    s.screen = 'room';
    progress(s, 'The pantry opens: seeds, rye, oats, poppy, butter — and a fish the cat will want.');
    return 'opened';
  }
  s.wrongMoves++; s.keypadEntry = '';
  say(s, 'Wrong code. The recipe card is the code: first digit of each amount, in order.');
  return 'wrong';
}

export function adjustScale(s, delta) {
  s.scaleGrams = Math.max(0, Math.min(30, s.scaleGrams + delta));
  return s.scaleGrams;
}

export function checkScale(s) {
  if (has(s, 'measured-salt') || has(s, 'feed-mix') || has(s, 'proofed-mix') || s.fed) return 'exact';
  if (!has(s, 'salt-bag')) { say(s, 'No salt to weigh. The salt bag is in the proofing cabinet.'); return 'no-salt'; }
  s.scaleChecks++;
  if (s.scaleGrams < s.variant.salt) { s.wrongMoves++; say(s, `Too light — ${s.scaleGrams}g sulks. The recipe wants ${s.variant.salt}g exact.`); return 'light'; }
  if (s.scaleGrams > s.variant.salt) { s.wrongMoves++; say(s, `Too heavy — ${s.scaleGrams}g stings. The recipe wants ${s.variant.salt}g exact.`); return 'heavy'; }
  take(s, 'salt-bag'); give(s, 'measured-salt');
  if (s.scaleChecks === 1) achieve(s, 'perfect-weigh');
  s.screen = 'room';
  progress(s, `${s.variant.salt}g exact. The scale dings like a tiny bell. Salt taken.`);
  return 'exact';
}

export function tuneRadio(s, freq) {
  s.radioFreq = Math.round(freq * 10) / 10;
  if (Math.abs(s.radioFreq - s.variant.radioFreq) < 0.05) {
    if (!s.radioHeard) {
      s.radioHeard = true; s.chimeHeard = true; achieve(s, 'radio-ear');
      progress(s, `The static parts: a dawn broadcast sings the chime slow — ${s.variant.chime.join(' – ')}. Ring it back on the bells for honey.`);
    } else say(s, `The broadcast hums on: ${s.variant.chime.join(' – ')}.`);
    return 'heard';
  }
  say(s, `Static at ${s.radioFreq.toFixed(1)}. The card says ${s.variant.radioFreq.toFixed(1)} FM, exact.`);
  return 'static';
}
export function adjustRadio(s, delta) { return tuneRadio(s, s.radioFreq + delta); }

export function tick(s, dt) {
  if (!s.started || s.paused || s.ending) return;
  s.elapsed += dt;
  s.dawnLeft -= dt;
  if (s.basket.state !== 'empty') {
    s.basket.t += dt;
    if (s.basket.t >= 45) s.basket.state = 'sour';
    else if (s.basket.t >= 15) s.basket.state = 'domed';
  }
  if (s.fed && !s.keySurfaced) {
    const base = [1.1, 2.0, 3.4][s.oven];
    const rate = base * (s.honeyFed ? 1.5 : 1) * (s.sour ? 1.3 : 1);
    s.rise = Math.min(100, s.rise + rate * dt);
    if (s.oven === 2 && !s.honeyFed) {
      s.overproofRisk += dt; // exactly-weighed salt steadies: 18s of grace
      if (s.overproofRisk >= 18 && s.rise < 100) { finish(s, 'overproof'); return; }
    } else {
      s.overproofRisk = Math.max(0, s.overproofRisk - dt * 0.5);
    }
    if (s.rise >= 100) {
      s.keySurfaced = true; achieve(s, 'mother-risen');
      progress(s, 'Mother domes at the rim — and the brass key surfaces on the dough. Take it.');
    }
  }
  if (s.dawnLeft <= 0) { s.dawnLeft = 0; finish(s, 'sunrise'); }
}

function nextStep(s) {
  const v = s.variant;
  if (!s.vented) return 'Click the steam valve by the oven — the gauge lies until vented.';
  if (!s.calibrated) return 'Calibrate the thermometer in the ice bucket to learn the offset.';
  if (!s.locks.dial) return `Set the cabinet dial to ${v.dialTemp}°C (note ${v.noteTemp}° + offset ${v.calibOffset}°).`;
  if (!has(s, 'crank-handle') && !has(s, 'flour') && !s.fed) return 'Take a crumb from the loaf shelf and trade it at the mouse hole for the crank handle.';
  if (has(s, 'wheat')) return 'Crank the flour mill three times to turn wheat into flour.';
  if (!has(s, 'measured-salt') && !has(s, 'feed-mix') && !has(s, 'proofed-mix') && !s.fed) return `Weigh exactly ${v.salt}g of salt on the brass scale.`;
  if (!has(s, 'spoon')) return 'Give the window cat the milk; she drops the brass spoon.';
  if (!has(s, 'feed-mix') && !has(s, 'proofed-mix') && s.basket.state === 'empty' && !s.fed) return 'Stir flour + water + exact salt in the mixing bowl.';
  if (has(s, 'feed-mix')) return 'Rest the mix in the proofing basket till it domes (15s), then take it.';
  if (s.basket.state === 'resting') return 'Wait for the basket mix to dome, then click the basket.';
  if (s.basket.state === 'domed' || s.basket.state === 'sour') return 'Click the proofing basket to take the proofed mix.';
  if (!s.fed) return 'Feed Mother the proofed mix.';
  if (!s.locks.keypad) return `Pantry keypad: the recipe code is ${v.code.split('').join('-')}.`;
  if (!s.chimeDone) return `Hear the chime at the clock or radio (${v.radioFreq.toFixed(1)} FM), ring ${v.chime.join('-')} on the bells for honey.`;
  if (has(s, 'honey') && !s.honeyFed) return 'Fold the honey into Mother for a faster, safer rise.';
  if (!has(s, 'loaf') && !has(s, 'burnt-loaf') && has(s, 'seeds')) return 'Finish the seeded loaf: seeds + rye + oats, WARM oven (not hot).';
  if (!s.keySurfaced) return 'Warm the oven and watch Mother rise; hot is fast but collapses without honey.';
  if (!has(s, 'brass-key') && !s.doorUnlocked) return 'Take the brass key off Mother\'s risen dough.';
  if (!s.doorUnlocked) return 'Unlock the chained door with the brass key.';
  return 'Open the door. Dawn is yours.';
}

export function hintTier(s) {
  const stall = s.elapsed - s.lastProgressAt;
  if (stall >= 90 || s.wrongMoves >= 6) return 3;
  if (stall >= 45 || s.wrongMoves >= 3) return 2;
  return 1;
}

export function hint(s) {
  s.hintsUsed++;
  const tier = hintTier(s);
  const step = nextStep(s);
  if (tier === 1) return `gentle hint: something in plain sight knows the next step. (${step.split('—')[0].split(':')[0]}…)`;
  if (tier === 2) return `hint: ${step}`;
  return `specific hint: ${step} Every clue for it is already in the room.`;
}
