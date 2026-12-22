// Endings, score and grades for PROOF v3. Nine ways the dawn can find you.
import { CLUES } from './data.js';

export const ENDINGS = [
  { id: 'dawn-cat-loaf', name: 'Out at dawn, cat & loaf', escaped: true, text: 'Door open, sky apricot, cat on your shoulder, seeded loaf under your arm. The bakers will never know.' },
  { id: 'dawn-loaf', name: 'Out at dawn, loaf in hand', escaped: true, text: 'You slip out with the market loaf still warm. Behind you, Mother settles, smug and fed.' },
  { id: 'dawn-cat', name: 'Out at dawn, cat in tow', escaped: true, text: 'No loaf, but the cat has chosen you. That is the rarer prize and you both know it.' },
  { id: 'dawn-mouse', name: 'Out at dawn, mouse aboard', escaped: true, text: 'The mouse rides in your apron pocket, crank handle and all. Fair trade, honoured to the end.' },
  { id: 'dawn-plain', name: 'Out at dawn, empty-handed', escaped: true, text: 'Out. Just out. The chained door clicks shut behind you like it was never a problem.' },
  { id: 'dawn-burnt', name: 'Out at dawn, burnt offering', escaped: true, text: 'You escape carrying a loaf the colour of a closed door. Mother, at least, is proud of you.' },
  { id: 'dawn-sour', name: 'Out at dawn, sour triumph', escaped: true, text: 'The basket rested too long and Mother rose sour and furious — but she rose, and you are out.' },
  { id: 'overproof', name: 'Overproof collapse', escaped: false, text: 'Full-hot and unhoneyed, Mother sighs, folds, and takes the key back down with her. Dawn finds you explaining.' },
  { id: 'sunrise', name: 'Caught at sunrise', escaped: false, text: 'Keys in the front lock. The bakers arrive to find you, a jar, and a story nobody believes.' },
];
export const endingById = id => ENDINGS.find(e => e.id === id);

export function pickEnding(s) {
  const has = id => s.inventory.includes(id);
  if (s.sour) return 'dawn-sour';
  if (has('burnt-loaf')) return 'dawn-burnt';
  if (has('cat-friend') && has('loaf')) return 'dawn-cat-loaf';
  if (has('loaf')) return 'dawn-loaf';
  if (has('cat-friend')) return 'dawn-cat';
  if (has('mouse-friend')) return 'dawn-mouse';
  return 'dawn-plain';
}

export function scoreFor(s) {
  let score = 0;
  if (s.ending && endingById(s.ending)?.escaped) score += 1000;
  score += s.cluesFound.size * 25;
  score += s.achievements.size * 60;
  score += Object.values(s.locks).filter(Boolean).length * 150;
  if (s.inventory.includes('loaf')) score += 200;
  if (s.inventory.includes('cat-friend')) score += 150;
  if (s.inventory.includes('mouse-friend')) score += 120;
  score += Math.max(0, Math.floor(s.dawnLeft)) * 2;
  score -= s.hintsUsed * 40;
  score -= s.wrongMoves * 15;
  return Math.max(0, score);
}

export function gradeFor(score) {
  if (score >= 2600) return 'S';
  if (score >= 2100) return 'A';
  if (score >= 1500) return 'B';
  return 'C';
}

export const MAX_CLUES = CLUES.length;
