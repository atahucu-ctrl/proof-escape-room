# 🍞 PROOF v3 — feed the starter, the dough lifts the key

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/atahucu-ctrl/proof-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/atahucu-ctrl/proof-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**PROOF v3 — feed the starter, the dough lifts the key: 1 room, 3 locks, 56 hotspots, 20 clues, 12 ingredients, 9 endings**

A cinematic dawn bakery escape room for the [make.fun best-escape-room-game bounty](https://make.fun/bounty/best-escape-room-game-20261221-1600).
You are locked in a bakery proofing room at the uneasy edge of dawn — oven
fire glowing on the left, a shaft of apricot light falling from the window,
the cat a silhouette on the sill. The only door is chained, dawn leaking
through the crack, and the brass padlock key is sunk at the bottom of
**Mother** — the giant jar of sourdough starter glowing at the centre of the
room. Feed her properly, and the rising dough physically lifts the key to
the surface. Almost no labels in the scene: three lock chips and one big
recipe card carry all the text; everything else is light and shape.

![The proofing room mid-game: Mother climbing, three lock chips, recipe in plain sight, inventory full, chain tracker on top](screenshots/1-cover.jpg)

## The chain (every step clued in plain sight)

1. **Vent the steam valve** — the cabinet gauge lies until vented.
2. **Calibrate the thermometer in the ice bucket** — it reads off by a seeded
   offset, so the cabinet dial wants *note + offset* (**22° + 2 = 24°C** on
   seed 7). Inside: wheat berries, water, salt, milk. No flour.
3. **Trade a crumb to the mouse** for the mill crank handle, then **crank the
   flour mill three turns** — wheat becomes fresh flour.
4. **Weigh the salt exact** on the brass scale (recipe says **10g**; too
   little sulks, too much stings) and **bribe the window cat** with the milk —
   she knocks down the brass spoon.
5. **Stir the feed mix** (flour + water + exact salt, spoon or not at all),
   then **rest it in the proofing basket** until it domes — too soon is soup,
   too late is sour (a different ending, not a dead end).
6. **Feed Mother** and watch the rise meter lift the key.
7. **Pantry keypad** — the recipe card is the code: *500 flour · 350 water ·
   50 starter · 10 salt*, first digit of each, in order (**5-3-5-1**).
   Inside: seeds, rye, oats, poppy, butter, a fish.
8. **Chained door padlock** — fish the key off the risen dough and unchain dawn.

Side chains that feed back in: **tune the radio static** to the dawn
broadcast frequency on its card (**94.1 FM** on seed 7) to hear the clock
chime sung slow, **ring it back on the three bells** and the jam shelf gives
up its honey (rise +50%, and a hot oven becomes safe); finish the **seeded
market loaf** (seeds + rye + oats + a *warm* oven — hot burns it); give the
cat the fish and she follows you out; butter wins the mouse a seat in your
apron pocket.

## The costly decision

Stoke the brick oven (off → warm → hot) to make Mother rise faster against
the 9-minute dawn countdown — but full-hot without honey **overproofs and
collapses** her just before the key surfaces. Honey is speed with a safety
margin; warm is slow and sure; a sour basket rises fast and furious.

## Replay: the seed re-rolls the bake

`?seed=N` changes the recipe amounts (so the keypad code and the salt
weight), the thermometer note and its calibration offset (so the dial), the
radio frequency and the clock-chime order — and every clue in the room
follows, so any seed stays solvable from plain sight. Seed 7 is the classic
bake above. Press `N` in-game for a new seed; the seed is shown in the HUD.

## Content (counted from `game/src/data.js` / `endings.js`)

| | |
|---|---|
| Rooms | 1, in a single cinematic frame |
| Locks | 3 (cabinet dial, pantry keypad, chained padlock) |
| Clickable hotspots | 56 (oven, steam valve, ice bucket, mill, mouse hole, radio, bells, scale, basket, window cat…) |
| Clues | 20, collected in the clue journal (`J`) with a 12-step chain tracker |
| Ingredients | 12 (wheat, flour, water, salt, milk, honey, seeds, rye, oats, poppy, butter, fish) · 23 items total |
| Endings | 9 (cat & loaf, loaf, cat, mouse, plain, burnt offering, sour triumph, overproof collapse, caught at sunrise) |
| Achievements | 13, plus score and S/A/B/C grade |

Plus: dawn timer and rise/overproof meters, always-visible inventory,
tiered hints (specifics only after a 45-second stall or 3 wrong moves),
pause/restart/new-seed, portrait-phone layout (room across the top, big
message/inventory bars beneath), painterly gradients with vignette, light
shaft, dust motes and oven fire — and WebAudio synth sound (bells, cat
meow, scale ding, steam hiss, radio static, mill creak, dough bubbles) —
no audio files, no network, no build step.

## How to play

Open `game/index.html` in a browser (or `node serve.ts`, then
http://localhost:8080). The room is the menu — no start banner, mid-game
from the first frame. Click/tap hotspots to explore; panels open beside
the room, never over Mother.

- **Mouse/touch** — click hotspots, keypad digits, dial/scale/radio buttons
- **Keyboard** — digits for the keypad, `←`/`→` + `Enter` for dial, scale
  and radio, `J` journal, `H` hint, `P` pause, `R` restart, `N` new seed
- Deterministic screenshot states: `?shot=cover|dial|keypad|escape&seed=7`

![Cabinet dial panel: note + calibration offset, steam vented](screenshots/2-dial.jpg)
![Pantry keypad with the recipe card beside it](screenshots/3-keypad.jpg)
![Out at dawn through the open door, cat and loaf in tow](screenshots/4-escape.jpg)
