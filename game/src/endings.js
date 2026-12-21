// Endings, score and grades for PROOF v2. Six ways the dawn can find you.
import { CLUES } from './data.js';

export const ENDINGS = [
  { id: 'dawn-cat-loaf', name: 'Out at dawn, cat & loaf', escaped: true,
    text: 'The chain falls, dawn spills violet-to-gold, and you slip out with the seeded loaf under one arm and the cat riding your shoulder like it planned the whole escape. It did.' },
  { id: 'dawn-loaf', name: 'Out at dawn, loaf in hand', escaped: true,
    text: 'The chain falls, dawn spills in, and you slip out carrying the seeded market loaf. Behind you, Mother waves a single bubble goodbye.' },
  { id: 'dawn-plain', name: 'Out at dawn', escaped: true,
    text: 'The chain falls and dawn spills in. You escape — hungry, flour-dusted, but free. The cat watches you go, unimpressed.' },
  { id: 'dawn-burnt', name: 'Out at dawn, burnt offering', escaped: true,
    text: 'You escape carrying a loaf the colour of a chimney. The market will have questions. So will the bakers. But you are out, and the dawn is yours.' },
  { id: 'overproof', name: 'Overproof collapse', escaped: false,
    text: 'Mother sighs, slumps, and takes the key back down with her. The bakers find you at dawn, explaining yourself to a jar.' },
  { id: 'sunrise', name: 'Caught at sunrise', escaped: false,
    text: 'The clock strikes dawn. Keys rattle outside. You are still inside, holding a spoon, while the cat pretends it has never seen you before.' },
];
export const endingById = id => ENDINGS.find(e => e.id === id) ?? ENDINGS[2];

// Score rewards locks, clues, the loaf, the cat and dawn to spare;
// hints and wrong moves cost a little. Grade is the headline.
export function computeScore(s) {
  const locks = Object.values(s.locks).filter(Boolean).length;
  const escaped = s.ending && endingById(s.ending).escaped;
  return Math.max(0, Math.round(
    locks * 300
    + s.cluesFound.size * 40
    + s.achievements.size * 60
    + (s.loafTaken ? 250 : 0)
    + (s.catFollows ? 200 : 0)
    + (escaped ? Math.floor(s.timeLeft) * 2 : 0)
    - s.hintsUsed * 25
    - s.wrongMoves * 5));
}

export function gradeForScore(score, escaped) {
  if (!escaped) return '—';
  if (score >= 2600) return 'S';
  if (score >= 2100) return 'A';
  if (score >= 1500) return 'B';
  return 'C';
}

export function endingSummary(s) {
  const locks = Object.values(s.locks).filter(Boolean).length;
  return `locks ${locks}/3 · clues ${s.cluesFound.size}/${CLUES.length} · achievements ${s.achievements.size}/8 · hints ${s.hintsUsed} · seed ${s.seed}`;
}
