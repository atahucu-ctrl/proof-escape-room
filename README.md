# 🍞 PROOF — feed the starter, the dough lifts the key

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/atahucu-ctrl/proof-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/atahucu-ctrl/proof-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**PROOF — feed the starter, the dough lifts the key: 1 room, 3 locks, 27 hotspots, 9 clues, 6 ingredients, 4 endings**

An escape room for the [make.fun best-escape-room-game bounty](https://make.fun/bounty/best-escape-room-game-20261221-1600).
You are locked in a bakery proofing room at dawn. The only door is chained, and the brass
padlock key is sunk at the bottom of **Mother** — the giant jar of sourdough starter on the
table. Feed her, and the rising dough physically lifts the key to the surface.

![The proofing room](screenshots/2-room.jpg)

## The three locks

1. **Proofing cabinet dial** — flour, water and salt behind a temperature dial.
   The thermometer note says Mother proofs at **24°C**. Not 23. Not 25.
2. **Pantry keypad** — honey, seeds and rye behind a 4-digit code that is hiding in plain
   sight: the recipe card reads *500 flour · 350 water · 50 starter · 10 salt*, and the code
   is the first digit of each amount, in order.
3. **Chained door padlock** — its brass key is inside Mother. Feed her flour + water, watch
   the rise meter, and fish the key off the dough when it surfaces.

## The costly decision

Stoke the brick oven (off → warm → hot) to make Mother rise faster against the 8-minute dawn
countdown — but run it hot too long and she **overproofs and collapses**, taking the key back
down. Honey speeds the rise by 50%; salt halves the overproof risk. Seed the market loaf
before you leave for the best ending.

## Content (counted from `game/src/data.js`)

| | |
|---|---|
| Rooms | 1, in a single frame |
| Locks | 3 (dial, keypad, chained padlock) |
| Clickable hotspots | 27 (oven, shelves, window cat, clock, scale, recipe card, jars, sacks…) |
| Clues | 9 |
| Ingredients | 6 (flour, water, salt, honey, seeds, rye) |
| Endings | 4 (out with the loaf, out plain, overproof collapse, caught at sunrise) |

Plus: a big dawn timer and rise meter, an always-visible inventory bar, a message line for
clues, hints, pause/restart, and WebAudio synth sound (keypad beeps, lock dings, dough
bubbles, oven crackle) — no audio files, no network, no build step.

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then
http://localhost:8080). Click hotspots to explore.

- **Mouse** — click hotspots, keypad digits, dial buttons
- **Keyboard** — digits for the keypad, `←`/`→` + `Enter` for the dial,
  `H` hint, `I` inventory, `P` pause, `R` restart
- Deterministic screenshot states: `?shot=cover|room|keypad|escape&seed=7`

![Cover](screenshots/1-cover.jpg)
![Pantry keypad, recipe card in plain sight](screenshots/3-keypad.jpg)
![Out at dawn, loaf in hand](screenshots/4-escape.jpg)
