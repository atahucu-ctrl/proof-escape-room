// Cover, keypad/dial close-ups, pause and ending debrief screens for PROOF.
import { COUNTS, ENDINGS, SLOGAN } from './data.js';
import { W, H, rr, txt, drawRoom, drawDoor, drawHUD, drawInventory } from './render.js';

export const KEYPAD_BUTTONS = [];
['1','2','3','4','5','6','7','8','9','C','0','⌫'].forEach((d, i) => {
  KEYPAD_BUTTONS.push({ digit: d, x: 520 + (i % 3) * 84, y: 330 + Math.floor(i / 3) * 74, w: 72, h: 62 });
});
export const DIAL_BUTTONS = [
  { action: 'minus', label: '− 1°C', x: 470, y: 470, w: 110, h: 58 },
  { action: 'plus',  label: '+ 1°C', x: 700, y: 470, w: 110, h: 58 },
  { action: 'set',   label: 'SET DIAL', x: 590, y: 470, w: 100, h: 58 },
];

function dim(ctx, a = 0.55) { ctx.fillStyle = `rgba(30,16,6,${a})`; ctx.fillRect(0, 0, W, H); }

export function drawCover(ctx, s, t) {
  drawRoom(ctx, { ...s, screen: 'room', hover: null, message: '' }, t);
  dim(ctx, 0.45);
  // title card
  ctx.fillStyle = 'rgba(255,246,227,.96)'; rr(ctx, 290, 86, 700, 470, 24); ctx.fill();
  ctx.strokeStyle = '#c96f3b'; ctx.lineWidth = 5; rr(ctx, 290, 86, 700, 470, 24); ctx.stroke();
  txt(ctx, '🍞', 640, 150, 54, '#3a2415', 'center');
  txt(ctx, 'PROOF', 640, 232, 104, '#9c4f24', 'center', '800');
  txt(ctx, SLOGAN, 640, 300, 27, '#3a2415', 'center', '700');
  txt(ctx, 'Locked in a bakery proofing room at dawn. Three locks.', 640, 342, 19, '#65401f', 'center', '600');
  txt(ctx, 'One jar of sourdough starter — and the key is sunk inside her.', 640, 370, 19, '#65401f', 'center', '600');
  txt(ctx, `${COUNTS.rooms} room · ${COUNTS.locks} locks · ${COUNTS.hotspots} hotspots · ${COUNTS.clues} clues · ${COUNTS.ingredients} ingredients · ${COUNTS.endings} endings`,
    640, 414, 20, '#2e7d74', 'center', '800');
  txt(ctx, '🔒 cabinet dial 24°C    🔒 pantry keypad (recipe = code)    🔒 chained door', 640, 452, 17, '#3a2415', 'center', '700');
  const pulse = 1 + Math.sin(t * 3) * 0.03;
  ctx.save(); ctx.translate(640, 508); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#c96f3b'; rr(ctx, -170, -30, 340, 60, 16); ctx.fill();
  txt(ctx, '▶  CLICK / ENTER TO START', 0, 0, 22, '#fff6e3', 'center', '800');
  ctx.restore();
  txt(ctx, 'Mouse: click hotspots · Keys: digits, ←/→ dial, H hint, P pause, R restart', 640, 546, 14, '#65401f', 'center', '600');
}

export function drawKeypad(ctx, s, t) {
  drawRoom(ctx, { ...s, screen: 'room', hover: null, message: '' }, t);
  dim(ctx, 0.5);
  // recipe clue card, left, in plain sight
  ctx.save(); ctx.translate(268, 360); ctx.rotate(-0.03);
  ctx.fillStyle = '#fffaf0'; rr(ctx, -150, -170, 300, 340, 12); ctx.fill();
  ctx.strokeStyle = '#c96f3b'; ctx.lineWidth = 4; rr(ctx, -150, -170, 300, 340, 12); ctx.stroke();
  txt(ctx, '📌 MOTHER\'S RECIPE', 0, -128, 21, '#9c4f24', 'center', '800');
  txt(ctx, '500  flour', 0, -72, 30, '#3a2415', 'center', '700');
  txt(ctx, '350  water', 0, -24, 30, '#3a2415', 'center', '700');
  txt(ctx, '50  starter', 0, 24, 30, '#3a2415', 'center', '700');
  txt(ctx, '10  salt', 0, 72, 30, '#3a2415', 'center', '700');
  txt(ctx, 'first digit of each, in order…', 0, 126, 17, '#2e7d74', 'center', '700');
  ctx.restore();
  // keypad panel
  ctx.fillStyle = '#2e2a26'; rr(ctx, 490, 120, 300, 520, 22); ctx.fill();
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 4; rr(ctx, 490, 120, 300, 520, 22); ctx.stroke();
  txt(ctx, 'PANTRY KEYPAD', 640, 158, 24, '#ffd166', 'center', '800');
  ctx.fillStyle = '#122b16'; rr(ctx, 530, 190, 220, 76, 12); ctx.fill();
  const shown = (s.keypadEntry + '····').slice(0, 4).split('').join(' ');
  txt(ctx, shown, 640, 228, 44, '#9fe8a8', 'center', '800', 'ui-monospace, monospace');
  txt(ctx, 'type digits or click · Esc closes', 640, 292, 15, '#c9a877', 'center', '600');
  for (const b of KEYPAD_BUTTONS) {
    ctx.fillStyle = b.digit === 'C' ? '#7a3226' : '#4a4238'; rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = '#8a7a5e'; ctx.lineWidth = 2; rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.stroke();
    txt(ctx, b.digit, b.x + b.w / 2, b.y + b.h / 2, 28, '#fff6e3', 'center', '800');
  }
  txt(ctx, s.message, 640, 672, 17, '#fff6e3', 'center', '600');
}

export function drawDial(ctx, s, t) {
  drawRoom(ctx, { ...s, screen: 'room', hover: null, message: '' }, t);
  dim(ctx, 0.5);
  ctx.fillStyle = 'rgba(255,246,227,.97)'; rr(ctx, 390, 110, 500, 470, 24); ctx.fill();
  ctx.strokeStyle = '#c96f3b'; ctx.lineWidth = 5; rr(ctx, 390, 110, 500, 470, 24); ctx.stroke();
  txt(ctx, 'PROOFING CABINET DIAL', 640, 152, 25, '#9c4f24', 'center', '800');
  txt(ctx, '"Mother proofs at 24°C. Not 23. Not 25." — thermometer note', 640, 188, 16, '#65401f', 'center', '600');
  // big dial
  ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(640, 330, 104, 0, 7); ctx.fill();
  ctx.strokeStyle = '#a8791f'; ctx.lineWidth = 8; ctx.stroke();
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 6;
    txt(ctx, String(10 + i * 5), 640 + 80 * Math.cos(a), 330 + 80 * Math.sin(a), 19, '#3a2415', 'center', '700');
  }
  const na = Math.PI * 0.75 + (s.dialTemp - 10) / 30 * Math.PI * 1.5;
  ctx.strokeStyle = '#b03a2e'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(640, 330); ctx.lineTo(640 + 72 * Math.cos(na), 330 + 72 * Math.sin(na)); ctx.stroke();
  ctx.fillStyle = '#3a2415'; ctx.beginPath(); ctx.arc(640, 330, 11, 0, 7); ctx.fill();
  txt(ctx, `${s.dialTemp}°C`, 640, 446, 34, s.dialTemp === 24 ? '#4d8f3a' : '#9c4f24', 'center', '800');
  for (const b of DIAL_BUTTONS) {
    ctx.fillStyle = b.action === 'set' ? '#c96f3b' : '#65401f'; rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
    txt(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2, 19, '#fff6e3', 'center', '800');
  }
  txt(ctx, '←/→ adjust · Enter sets · Esc closes', 640, 556, 15, '#65401f', 'center', '600');
}

export function drawEnding(ctx, s, t) {
  const ending = ENDINGS.find(e => e.id === s.ending) ?? ENDINGS[1];
  const escaped = s.ending && s.ending.startsWith('dawn');
  drawRoom(ctx, { ...s, screen: 'room', hover: null, message: '' }, t);
  if (escaped) drawDoor(ctx, s, true);
  dim(ctx, escaped ? 0.25 : 0.55);
  ctx.fillStyle = 'rgba(255,246,227,.97)'; rr(ctx, 240, 130, 640, 440, 24); ctx.fill();
  ctx.strokeStyle = escaped ? '#4d8f3a' : '#b03a2e'; ctx.lineWidth = 5; rr(ctx, 240, 130, 640, 440, 24); ctx.stroke();
  txt(ctx, escaped ? '🌅' : '🍞', 560, 196, 52, '#3a2415', 'center');
  txt(ctx, ending.name.toUpperCase(), 560, 262, 40, escaped ? '#2e5d2a' : '#8c2b20', 'center', '800');
  // wrapped ending text
  ctx.font = '600 19px Georgia, serif';
  const words = ending.text.split(' '); let line = '', y = 316;
  for (const w of words) {
    if (ctx.measureText(line + ' ' + w).width > 540 && line) { txt(ctx, line, 560, y, 19, '#3a2415', 'center', '600'); y += 28; line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) txt(ctx, line, 560, y, 19, '#3a2415', 'center', '600');
  const locks = Object.values(s.locks).filter(Boolean).length;
  txt(ctx, `locks ${locks}/3   ·   clues ${s.cluesFound.size}/9   ·   loaf ${s.loafTaken ? 'yes 🍞' : 'no'}   ·   hints ${s.hintsUsed}`,
    560, 424, 19, '#65401f', 'center', '700');
  txt(ctx, `SCORE  ${s.score}`, 560, 472, 44, '#9c4f24', 'center', '800');
  txt(ctx, 'Press R or click to play again', 560, 528, 17, '#2e7d74', 'center', '700');
  drawHUD(ctx, s); drawInventory(ctx, s);
}

export function drawPaused(ctx, s, t) {
  drawRoom(ctx, { ...s, screen: 'room', hover: null, message: '' }, t);
  dim(ctx, 0.6);
  txt(ctx, '⏸ PAUSED', 640, 330, 64, '#ffd166', 'center', '800');
  txt(ctx, 'Mother waits. Dawn, politely, also waits. Press P to resume.', 640, 392, 20, '#fff6e3', 'center', '600');
}
