# 🍞 PROOF — feed the starter, the dough lifts the key

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/atahucu-ctrl/proof-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/atahucu-ctrl/proof-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**PROOF — feed the starter, the dough lifts the key: 1 room, 3 locks, 40 hotspots, 14 clues, 8 ingredients, 6 endings**

An escape room for the [make.fun best-escape-room-game bounty](https://make.fun/bounty/best-escape-room-game-20261221-1600).
You are locked in a bakery proofing room at the uneasy edge of dawn. The only door is
chained, and the brass padlock key is sunk at the bottom of **Mother** — the giant jar of
sourdough starter on the table. Feed her properly, and the rising dough physically lifts
the key to the surface.

![The proofing room, mid-game: three labelled locks, recipe in plain sight, Mother rising](screenshots/1-cover.jpg)

## The chain (every step clued in plain sight)

1. **Vent the steam valve** — the cabinet gauge lies until vented.
2. **Proofing cabinet dial** — set it to the thermometer note's temperature (**24°C** on
   seed 7). Inside: flour, water, salt, milk.
3. **Weigh the salt exact** on the brass scale (recipe says **10g**; too little sulks,
   too much stings) and **bribe the window cat** with the milk — she knocks down the
   brass spoon.
4. **Stir the feed mix** (flour + water + exact salt, spoon or not at all) and **feed
   Mother**. Watch the rise meter lift the key.
5. **Pantry keypad** — the recipe card is the code: *500 flour · 350 water · 50 starter ·
   10 salt*, first digit of each, in order (**5-3-5-1**). Inside: seeds, rye, a fish.
6. **Chained door padlock** — fish the key off the risen dough and unchain dawn.

Side chains: **ring the clock chime back** on the three bells and the jam shelf gives up
its honey (rise +50%); finish the **seeded market loaf** (seeds + rye + a *warm* oven —
hot burns it); give the cat the fish and she follows you out.

## The costly decision

Stoke the brick oven (off → warm → hot) to make Mother rise faster against the 8-minute
dawn countdown — but full-hot without honey **overproofs and collapses** her just before
the key surfaces. Honey is speed with a safety margin; warm is slow and sure.

## Replay: the seed re-rolls the bake

`?seed=N` changes the recipe amounts (so the keypad code and the salt weight), the
cabinet temperature and the clock-chime order — and every clue in the room follows, so
any seed stays solvable from plain sight. Seed 7 is the classic bake above. Press `N`
in-game for a new seed; the seed is shown in the HUD.

## Content (counted from `game/src/data.js` / `endings.js`)

| | |
|---|---|
| Rooms | 1, in a single frame |
| Locks | 3 (cabinet dial, pantry keypad, chained padlock) |
| Clickable hotspots | 40 (oven, steam valve, bells, scale, mixing bowl, window cat, clock…) |
| Clues | 14, collected in the clue journal (`J`) with a chain tracker |
| Ingredients | 8 (flour, water, salt, milk, honey, seeds, rye, fish) · 16 items total |
| Endings | 6 (cat & loaf, loaf, plain, burnt offering, overproof collapse, caught at sunrise) |
| Achievements | 8, plus score and S/A/B/C grade |

Plus: dawn timer and rise/overproof meters, always-visible inventory, tiered hints
(specifics only after a 45-second stall or 3 wrong moves), pause/restart/new-seed,
portrait-phone layout (big bars, drag to pan the room), and WebAudio synth sound
(bells, cat meow, scale ding, steam hiss, dough bubbles, oven crackle) — no audio
files, no network, no build step.

## How to play

Open `game/index.html` in a browser (or `node serve.ts`, then http://localhost:8080).
Click/tap hotspots to explore; panels open beside the room, never over it.

- **Mouse/touch** — click hotspots, keypad digits, dial/scale buttons; drag to pan on portrait
- **Keyboard** — digits for the keypad, `←`/`→` + `Enter` for dial and scale,
  `J` journal, `H` hint, `P` pause, `R` restart, `N` new seed
- Deterministic screenshot states: `?shot=cover|dial|keypad|escape&seed=7`

![Cabinet dial side panel, thermometer note in the room](screenshots/2-dial.jpg)
![Pantry keypad with the recipe card beside it](screenshots/3-keypad.jpg)
![Out at dawn through the open door, cat and loaf in tow](screenshots/4-escape.jpg)
