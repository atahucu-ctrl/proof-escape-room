// Clue journal + chain tracker for PROOF v2 (press J).
// The tracker makes the cross-chained route legible at a glance — in the HUD
// as three lock chips, and here as the full recipe of the escape.
import { CLUES, clueById } from './data.js';
import { has } from './puzzles.js';

// The escape as a checklist, in chain order. Optional steps are marked.
export function chainSteps(s) {
  const v = s.variant;
  return [
    { id: 'vent', label: 'Vent the steam valve (gauge lies until vented)', done: s.vented },
    { id: 'dial', label: `Cabinet dial → ${v.dialTemp}°C (thermometer note)`, done: s.locks.dial },
    { id: 'weigh', label: `Weigh salt exact: ${v.salt}g on the brass scale`, done: has(s, 'measured-salt') || has(s, 'feed-mix') || s.fed },
    { id: 'cat', label: 'Milk for the cat → brass spoon', done: s.catFed },
    { id: 'mix', label: 'Stir flour + water + exact salt in the bowl', done: has(s, 'feed-mix') || s.fed },
    { id: 'feed', label: 'Feed Mother; dough lifts the brass key', done: s.fed },
    { id: 'key', label: 'Take the surfaced brass key', done: s.keyTaken },
    { id: 'keypad', label: `Pantry keypad (recipe ${v.flour}·${v.water}·${v.starter}·${v.salt} = code)`, done: s.locks.keypad },
    { id: 'chime', label: 'Ring the clock chime back → honey (optional, +50% rise)', done: s.honeyTaken, optional: true },
    { id: 'loaf', label: 'Seeded loaf: seeds + rye + warm oven (optional)', done: s.loafTaken || s.burntTaken, optional: true },
    { id: 'chain', label: 'Unlock the chained door', done: s.locks.chain },
    { id: 'out', label: 'Out before dawn', done: !!s.ending },
  ];
}
export function chainProgress(s) {
  const steps = chainSteps(s).filter(x => !x.optional);
  return { done: steps.filter(x => x.done).length, total: steps.length };
}
export function nextStep(s) {
  return chainSteps(s).find(x => !x.done && !x.optional) ?? null;
}

// Drawn in screen space by screens.js; kept here so the journal owns its look.
export function drawJournalPanel(ctx, s, box, ui) {
  const { rr, txt } = ui;
  ctx.fillStyle = 'rgba(24,16,38,.97)'; rr(ctx, box.x, box.y, box.w, box.h, 18); ctx.fill();
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 3; rr(ctx, box.x, box.y, box.w, box.h, 18); ctx.stroke();
  txt(ctx, '📓 CLUE JOURNAL', box.x + 24, box.y + 34, 24, '#ffd166', 'left', '800');
  txt(ctx, `seed ${s.seed} · clues ${s.cluesFound.size}/${CLUES.length} · J / Esc closes`,
    box.x + box.w - 24, box.y + 34, 14, '#cbb8e8', 'right', '600');
  let y = box.y + 72;
  txt(ctx, 'THE CHAIN', box.x + 24, y, 15, '#9fe8a8', 'left', '800'); y += 24;
  for (const step of chainSteps(s)) {
    txt(ctx, step.done ? '✓' : '○', box.x + 30, y, 16, step.done ? '#7ed957' : '#8a7aa8', 'center', '800');
    txt(ctx, step.label, box.x + 52, y, 15, step.done ? '#b8e6a8' : '#efe6ff', 'left', step.done ? '600' : '700');
    y += 23;
  }
  y += 10;
  txt(ctx, 'CLUES FOUND', box.x + 24, y, 15, '#9fe8a8', 'left', '800'); y += 24;
  const found = [...s.cluesFound].map(clueById).filter(Boolean);
  if (!found.length) { txt(ctx, '(none yet — click the recipe card, thermometer, chalkboard…)', box.x + 24, y, 14, '#cbb8e8', 'left', '600'); y += 22; }
  for (const clue of found.slice(-7)) {
    txt(ctx, `• ${clue.title}:`, box.x + 24, y, 14, '#ffd166', 'left', '800');
    const titleW = ctx.measureText(`• ${clue.title}: `).width;
    txt(ctx, clue.text, box.x + 24 + titleW, y, 13, '#efe6ff', 'left', '600');
    y += 21;
  }
}
