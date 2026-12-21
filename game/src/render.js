// Canvas rendering for PROOF v2: one proofing room at the uneasy edge of
// dawn — indigo-violet walls against oven amber, every lock labelled big
// enough to read on a contact sheet, Mother and her key centre frame.
// World coords are 1280x720; the chrome (HUD + inventory) is drawn in
// screen space so portrait phones keep readable bars while the room pans.
import { HOTSPOTS, LOCKS, itemById, hotspotById } from './data.js';
import { chainProgress } from './journal.js';
import { drawFlourDust, drawSteam, drawDoughBubbles, drawGlow, drawShadow } from './particles.js';

export const W = 1280, H = 720;
const C = {
  ink: '#2a1830', cream: '#fff3dc', paper: '#fff8ea', amber: '#ffb03a', gold: '#ffd166',
  brass: '#d9a441', brassD: '#a8791f', terra: '#c96f3b', terraD: '#9c4f24',
  wood: '#7c4f28', woodD: '#4e3018', teal: '#35b5a6', red: '#ff6b57', green: '#7ed957',
  violet: '#8a7bd8', dough: '#eebd63',
};

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function txt(ctx, s, x, y, size, color = C.cream, align = 'left', weight = '700', font = 'Georgia, serif') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
export function wrapText(ctx, s, x, y, maxW, size, color, lh = size * 1.3, align = 'left', weight = '600') {
  ctx.font = `${weight} ${size}px Georgia, serif`;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + ' ' + w).width > maxW && line) { txt(ctx, line, x, yy, size, color, align, weight); yy += lh; line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) txt(ctx, line, x, yy, size, color, align, weight);
  return yy;
}
export const fmtTime = sec => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

// Big readable label pill — the contact-sheet criterion.
export function labelPill(ctx, text, cx, cy, size = 19, fg = C.gold, bg = 'rgba(26,14,38,.88)') {
  ctx.font = `800 ${size}px Georgia, serif`;
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = bg; rr(ctx, cx - w / 2, cy - size * 0.85, w, size * 1.7, size * 0.8); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,.65)'; ctx.lineWidth = 2; rr(ctx, cx - w / 2, cy - size * 0.85, w, size * 1.7, size * 0.8); ctx.stroke();
  txt(ctx, text, cx, cy + 1, size, fg, 'center', '800');
  return w;
}

function drawRoomBase(ctx, s, t) {
  const g = ctx.createLinearGradient(0, 64, W, 640);
  g.addColorStop(0, '#241b3a'); g.addColorStop(0.45, '#3d2a4a'); g.addColorStop(0.8, '#54384a'); g.addColorStop(1, '#6b4238');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // dawn wash creeping from the window/door side
  drawGlow(ctx, 1120, 220, 520, 'rgba(255,150,80,A)', 0.16 + 0.14 * (1 - s.timeLeft / 480));
  drawGlow(ctx, 648, 130, 300, 'rgba(255,190,90,A)', 0.20); // lamp pool
  // wall tiles, faint
  ctx.strokeStyle = 'rgba(190,160,230,.10)'; ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 64); ctx.lineTo(x, 590); ctx.stroke(); }
  for (let y = 128; y < 590; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // floorboards
  ctx.fillStyle = '#2a1c2e'; ctx.fillRect(0, 590, W, 130);
  ctx.strokeStyle = 'rgba(255,190,120,.16)'; ctx.lineWidth = 2;
  for (let x = -40; x < W; x += 92) { ctx.beginPath(); ctx.moveTo(x, 720); ctx.lineTo(x + 60, 590); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 590); ctx.lineTo(W, 590); ctx.stroke();
  // rug
  ctx.fillStyle = '#7a3049'; rr(ctx, 420, 600, 450, 36, 14); ctx.fill();
  ctx.strokeStyle = '#e8b06a'; ctx.lineWidth = 3; rr(ctx, 432, 606, 426, 24, 10); ctx.stroke();
}

function drawOven(ctx, s, t) {
  drawShadow(ctx, 147, 548, 260);
  drawGlow(ctx, 148, 420, 250, 'rgba(255,130,40,A)', [0.10, 0.22, 0.36][s.oven]);
  ctx.fillStyle = '#8a4630'; rr(ctx, 28, 210, 238, 330, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(30,10,20,.55)'; ctx.lineWidth = 2;
  for (let y = 246; y < 540; y += 34) { ctx.beginPath(); ctx.moveTo(34, y); ctx.lineTo(260, y); ctx.stroke(); }
  for (let r = 0; r < 10; r++) for (let x = 60 + (r % 2) * 34; x < 260; x += 68) {
    ctx.beginPath(); ctx.moveTo(x, 212 + r * 34); ctx.lineTo(x, 246 + r * 34); ctx.stroke();
  }
  labelPill(ctx, 'BRICK OVEN', 147, 236, 18);
  ctx.fillStyle = '#180a14';
  ctx.beginPath(); ctx.moveTo(78, 460); ctx.lineTo(78, 392); ctx.arc(148, 392, 70, Math.PI, 0); ctx.lineTo(218, 460); ctx.closePath(); ctx.fill();
  const heat = [0.35, 0.7, 1][s.oven];
  for (let i = 0; i < 7; i++) {
    const fx = 100 + i * 16, fh = (34 + 26 * Math.sin(t * 6 + i * 1.7)) * heat + 18;
    const fg = ctx.createLinearGradient(0, 460, 0, 460 - fh);
    fg.addColorStop(0, '#ff7a26'); fg.addColorStop(0.6, '#ffb03a'); fg.addColorStop(1, 'rgba(255,220,120,.1)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.moveTo(fx - 11, 460); ctx.quadraticCurveTo(fx, 460 - fh, fx + 11, 460); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#33190c'; rr(ctx, 92, 448, 112, 14, 7); ctx.fill();
  const labels = ['OFF', 'WARM', 'HOT!'];
  txt(ctx, `OVEN: ${labels[s.oven]}`, 147, 488, 21, s.oven === 2 ? C.red : C.gold, 'center', '800');
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i <= s.oven ? ['#9a8ab0', '#ffb03a', '#ff5a26'][s.oven] : 'rgba(255,255,255,.22)';
    ctx.beginPath(); ctx.arc(117 + i * 30, 516, 10, 0, 7); ctx.fill();
  }
  txt(ctx, 'click oven = stoke', 147, 538 - 8, 13, '#e8d5ff', 'center', '600');
  drawSteam(ctx, 148, 210, t, [0.15, 0.5, 1][s.oven]);
  // mouse hole
  ctx.fillStyle = '#140a1c'; ctx.beginPath(); ctx.ellipse(96, 596, 34, 24, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
  txt(ctx, '🐭', 96, 584, 18, C.cream, 'center');
}

function drawChalkboardAndValve(ctx, s) {
  ctx.fillStyle = C.woodD; rr(ctx, 28, 92, 200, 104, 8); ctx.fill();
  ctx.fillStyle = '#263f3a'; rr(ctx, 38, 102, 180, 84, 6); ctx.fill();
  txt(ctx, 'Hot oven = fast rise.', 128, 122, 16, C.cream, 'center', '600');
  txt(ctx, 'Too hot, too long =', 128, 146, 16, C.cream, 'center', '600');
  txt(ctx, 'OVERPROOF!', 128, 170, 18, C.gold, 'center', '800');
  // steam valve + pipe
  ctx.strokeStyle = '#7a6a9a'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(270, 240); ctx.lineTo(270, 196); ctx.stroke();
  ctx.strokeStyle = s.vented ? C.teal : C.red; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(270, 196, 24, 0, 7); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3;
    ctx.beginPath(); ctx.moveTo(270, 196); ctx.lineTo(270 + 24 * Math.cos(a), 196 + 24 * Math.sin(a)); ctx.stroke();
  }
  labelPill(ctx, s.vented ? 'STEAM ✓ VENTED' : '⚠ STEAM VALVE', 270, 152, 14, s.vented ? '#9fe8a8' : '#ffb09a');
}

function drawClockAndBells(ctx, s, t) {
  drawShadow(ctx, 394, 182, 90);
  ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(394, 130, 46, 0, 7); ctx.fill();
  ctx.strokeStyle = C.woodD; ctx.lineWidth = 7; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(394 + 37 * Math.cos(a), 130 + 37 * Math.sin(a), 2.4, 0, 7); ctx.fill();
  }
  const frac = 1 - s.timeLeft / 480, ang = -Math.PI / 2 + frac * Math.PI * 1.5;
  ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(394, 130); ctx.lineTo(394 + 30 * Math.cos(ang), 130 + 30 * Math.sin(ang)); ctx.stroke();
  ctx.fillStyle = C.terra; ctx.beginPath(); ctx.arc(394, 130, 6, 0, 7); ctx.fill();
  labelPill(ctx, '🕐 CHIME CLOCK', 394, 196, 14);
  // three bells
  const bells = [['low', 475, '#b08a4a'], ['mid', 525, '#d9a441'], ['high', 575, '#ffd166']];
  for (const [name, cx, color] of bells) {
    const next = s.chimeHeard && !s.honeyTaken && s.variant.chime[s.chimeProgress] === name;
    const swing = Math.sin(t * 3 + cx) * (next ? 0.14 : 0.04);
    ctx.save(); ctx.translate(cx, 92); ctx.rotate(swing);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(-17, 44); ctx.quadraticCurveTo(-15, 8, 0, 4); ctx.quadraticCurveTo(15, 8, 17, 44); ctx.closePath(); ctx.fill();
    ctx.fillRect(-20, 44, 40, 7);
    ctx.beginPath(); ctx.arc(0, 56, 6, 0, 7); ctx.fill();
    ctx.restore();
    txt(ctx, name.toUpperCase(), cx, 166, 13, next ? C.gold : '#cbb8e8', 'center', next ? '800' : '600');
  }
  if (s.chimeHeard && !s.honeyTaken) {
    txt(ctx, `chime ${'●'.repeat(s.chimeProgress)}${'○'.repeat(s.variant.chime.length - s.chimeProgress)}`, 525, 188, 15, C.teal, 'center', '800');
  }
}

function loafShape(ctx, x, y, w, seeded, burnt = false) {
  ctx.fillStyle = burnt ? '#2a2018' : '#d9963f';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y, w / 2, w * 0.30, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = burnt ? '#171008' : '#b97727'; ctx.fillRect(x, y - 2, w, 5);
  ctx.strokeStyle = burnt ? '#4a3a28' : '#f3cf8e'; ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(x + w * i / 4 - 7, y - w * 0.20); ctx.lineTo(x + w * i / 4 + 7, y - w * 0.28); ctx.stroke(); }
  if (seeded) { ctx.fillStyle = '#6b4a1f'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(x + 8 + (i * 37) % (w - 16), y - 6 - (i * 13) % 14, 3, 2, i, 0, 7); ctx.fill(); } }
}

function drawShelves(ctx, s) {
  // lamp
  ctx.strokeStyle = '#1c1226'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(648, 64); ctx.lineTo(648, 92); ctx.stroke();
  drawGlow(ctx, 648, 112, 90, 'rgba(255,190,90,A)', 0.5);
  ctx.fillStyle = '#3a2a18'; rr(ctx, 630, 92, 36, 42, 8); ctx.fill();
  ctx.fillStyle = C.gold; ctx.beginPath(); ctx.ellipse(648, 114, 10, 15, 0, 0, 7); ctx.fill();
  for (const y of [176, 262]) {
    drawShadow(ctx, 714, y + 16, 220);
    ctx.fillStyle = C.wood; rr(ctx, 610, y, 208, 12, 4); ctx.fill();
    ctx.fillStyle = C.woodD; ctx.fillRect(626, y + 12, 10, 18); ctx.fillRect(792, y + 12, 10, 18);
  }
  loafShape(ctx, 618, 174, 76); loafShape(ctx, 700 - 84, 174, 76);
  if (!s.loafTaken && !s.burntTaken) {
    loafShape(ctx, 700, 174, 86, s.inventory.includes('seeds'));
    labelPill(ctx, 'MARKET LOAF', 743, 128, 13);
  } else txt(ctx, '(loaf taken)', 743, 156, 14, '#cbb8e8', 'center', '600');
  const jams = ['#a63d50', '#e08a2e', '#7a4a8f'];
  jams.forEach((c, i) => {
    const x = 622 + i * 48;
    ctx.fillStyle = c; rr(ctx, x, 218, 38, 44, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; rr(ctx, x + 5, 224, 9, 32, 4); ctx.fill();
    ctx.fillStyle = C.brass; rr(ctx, x + 2, 210, 34, 10, 3); ctx.fill();
  });
  txt(ctx, s.honeyTaken ? 'honey ✓' : 'jam · honey hides?', 690, 196, 13, '#e8d5ff', 'center', '600');
  ctx.fillStyle = '#e0a52e'; ctx.beginPath(); ctx.ellipse(794, 238, 24, 21, 0, 0, 7); ctx.fill();
  txt(ctx, '🍯', 794, 238, 23, C.ink, 'center');
}

function drawWindowCat(ctx, s, t) {
  const dawn = 1 - s.timeLeft / 480;
  const g = ctx.createLinearGradient(0, 84, 0, 280);
  g.addColorStop(0, '#3a3a7a'); g.addColorStop(0.5, '#9a5a8a'); g.addColorStop(0.82, '#f7a86a'); g.addColorStop(1, '#ffcf8a');
  ctx.fillStyle = C.woodD; rr(ctx, 838, 84, 196, 196, 10); ctx.fill();
  ctx.fillStyle = g; rr(ctx, 850, 96, 172, 172, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(862 + (i * 47) % 150, 108 + (i * 29) % 60, 1.6, 0, 7); ctx.fill(); }
  const sy = 258 - dawn * 118;
  drawGlow(ctx, 920, sy, 80, 'rgba(255,220,140,A)', 0.55);
  ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(920, sy, 27, 0, 7); ctx.fill();
  ctx.fillStyle = '#2e2a4a';
  ctx.beginPath(); ctx.moveTo(850, 268); ctx.quadraticCurveTo(910, 224, 970, 252); ctx.quadraticCurveTo(1000, 264, 1022, 254); ctx.lineTo(1022, 268); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.woodD; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(936, 96); ctx.lineTo(936, 268); ctx.moveTo(850, 182); ctx.lineTo(1022, 182); ctx.stroke();
  // cat silhouette, spoon glinting until bribed
  ctx.fillStyle = '#120c1c';
  ctx.beginPath(); ctx.ellipse(986, 252, 27, 18, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(1010, 230, 14, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(999, 220); ctx.lineTo(1001, 204); ctx.lineTo(1009, 218); ctx.moveTo(1012, 218); ctx.lineTo(1020, 204); ctx.lineTo(1022, 220); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.gold;
  ctx.beginPath(); ctx.arc(1006, 230, 2.2, 0, 7); ctx.arc(1015, 230, 2.2, 0, 7); ctx.fill();
  ctx.strokeStyle = '#120c1c'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  const flick = Math.sin(t * 2.2) * 8;
  ctx.beginPath(); ctx.moveTo(962, 258); ctx.quadraticCurveTo(940, 244, 946, 220 + flick); ctx.stroke();
  if (!s.catFed) txt(ctx, '🥄', 958, 224, 22, C.cream, 'center');
  labelPill(ctx, s.catFollows ? '🐈 CAT FOLLOWS YOU' : s.catFed ? '🐈 CAT (spoon earned)' : '🐈 CAT + SPOON', 936, 300, 14);
  ctx.strokeStyle = '#4d7a3a'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(818, 96); ctx.quadraticCurveTo(806 + i * 7, 150, 804 + i * 8, 196 + (i % 3) * 12); ctx.stroke(); }
}

function drawCabinetDial(ctx, s) {
  const v = s.variant;
  // thermometer note, plain sight, big number
  ctx.save(); ctx.translate(264, 352); ctx.rotate(0.04);
  ctx.fillStyle = C.paper; rr(ctx, -27, -54, 54, 108, 6); ctx.fill();
  ctx.strokeStyle = C.terra; ctx.lineWidth = 3; rr(ctx, -27, -54, 54, 108, 6); ctx.stroke();
  txt(ctx, '🌡', 0, -34, 20, C.ink, 'center');
  txt(ctx, `${v.dialTemp}°C`, 0, -4, 21, C.terraD, 'center', '800');
  txt(ctx, 'proofs', 0, 22, 12, C.ink, 'center', '700');
  txt(ctx, 'Mother', 0, 38, 12, C.ink, 'center', '700');
  ctx.restore();
  drawShadow(ctx, 367, 546, 170);
  ctx.fillStyle = '#5d3c5e'; rr(ctx, 292, 300, 150, 238, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,.35)'; ctx.lineWidth = 2; rr(ctx, 292, 300, 150, 238, 10); ctx.stroke();
  ctx.fillStyle = s.locks.dial ? '#3d2842' : '#6e4a6a'; rr(ctx, 306, 414, 122, 112, 8); ctx.fill();
  if (s.locks.dial) {
    txt(ctx, 'OPEN ✓', 367, 456, 22, C.green, 'center', '800');
    txt(ctx, 'flour · water', 367, 486, 15, C.cream, 'center', '600');
    txt(ctx, 'salt · milk', 367, 506, 15, C.cream, 'center', '600');
  } else {
    ctx.strokeStyle = 'rgba(255,240,210,.5)'; ctx.lineWidth = 3; rr(ctx, 318, 426, 98, 88, 6); ctx.stroke();
    txt(ctx, 'flour · water', 367, 460, 16, C.cream, 'center', '700');
    txt(ctx, 'salt · milk', 367, 484, 16, C.cream, 'center', '700');
  }
  // dial face
  ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(367, 359, 41, 0, 7); ctx.fill();
  ctx.strokeStyle = C.brassD; ctx.lineWidth = 6; ctx.stroke();
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 6;
    txt(ctx, String(10 + i * 5), 367 + 30 * Math.cos(a), 359 + 30 * Math.sin(a), 11, C.ink, 'center', '700');
  }
  const na = Math.PI * 0.75 + (s.dialTemp - 10) / 30 * Math.PI * 1.5;
  ctx.strokeStyle = '#b03a2e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(367, 359); ctx.lineTo(367 + 27 * Math.cos(na), 359 + 27 * Math.sin(na)); ctx.stroke();
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(367, 359, 6, 0, 7); ctx.fill();
  labelPill(ctx, s.locks.dial ? `🔓 DIAL ${v.dialTemp}°C ✓` : `🔒 DIAL → ${v.dialTemp}°C`, 367, 300 - 4, 19, s.locks.dial ? '#9fe8a8' : C.gold);
  // stool + sacks
  ctx.fillStyle = C.wood; rr(ctx, 228, 470, 58, 12, 5); ctx.fill();
  ctx.fillStyle = C.woodD; ctx.fillRect(238, 482, 9, 44); ctx.fillRect(268, 482, 9, 44);
  ctx.fillStyle = '#cbb490'; rr(ctx, 292, 548, 56, 62, 14); ctx.fill(); rr(ctx, 348, 558, 52, 52, 14); ctx.fill();
  txt(ctx, 'empty', 320, 580, 13, C.terraD, 'center', '600');
}

function drawRecipeScale(ctx, s) {
  const v = s.variant;
  ctx.save(); ctx.translate(550, 348); ctx.rotate(-0.03);
  drawShadow(ctx, 0, 72, 200);
  ctx.fillStyle = C.paper; rr(ctx, -98, -68, 196, 136, 7); ctx.fill();
  ctx.strokeStyle = C.terra; ctx.lineWidth = 4; rr(ctx, -98, -68, 196, 136, 7); ctx.stroke();
  ctx.fillStyle = '#b03a2e'; ctx.beginPath(); ctx.arc(0, -60, 8, 0, 7); ctx.fill();
  txt(ctx, "📌 MOTHER'S RECIPE", 0, -40, 17, C.terraD, 'center', '800');
  txt(ctx, `${v.flour} flour · ${v.water} water`, 0, -12, 21, C.ink, 'center', '800');
  txt(ctx, `${v.starter} starter · ${v.salt} salt`, 0, 16, 21, C.ink, 'center', '800');
  txt(ctx, 'first digit of each = code?', 0, 44, 15, '#2e7d74', 'center', '800');
  ctx.restore();
  // brass scale with gram readout
  const tilt = Math.max(-0.16, Math.min(0.16, (s.scaleGrams - v.salt) * 0.02));
  ctx.strokeStyle = C.brassD; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(720, 318); ctx.lineTo(720, 398); ctx.stroke();
  ctx.save(); ctx.translate(720, 332); ctx.rotate(s.inventory.includes('salt-bag') || s.scaleGrams ? tilt : 0);
  ctx.beginPath(); ctx.moveTo(-54, 0); ctx.lineTo(54, 0); ctx.stroke();
  for (const px of [-54, 54]) {
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px - 20, 30); ctx.moveTo(px, 0); ctx.lineTo(px + 20, 30); ctx.stroke();
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.ellipse(px, 34, 27, 9, 0, 0, Math.PI); ctx.fill();
  }
  ctx.restore();
  if (s.scaleGrams > 0) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(666, 362, 16, 7, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = C.woodD; rr(ctx, 690, 398, 60, 12, 4); ctx.fill();
  labelPill(ctx, `⚖ SCALE · salt ${v.salt}g`, 736, 292, 15);
  // salt cellar + teapot
  ctx.fillStyle = C.wood; rr(ctx, 788, 380, 72, 10, 4); ctx.fill();
  ctx.fillStyle = C.paper; rr(ctx, 800, 332, 44, 48, 8); ctx.fill();
  txt(ctx, 'SALT', 822, 356, 13, C.ink, 'center', '800');
  ctx.fillStyle = '#5a7a9a'; ctx.beginPath(); ctx.ellipse(826, 438, 26, 20, 0, 0, 7); ctx.fill();
  txt(ctx, '🫖', 826, 436, 22, C.cream, 'center');
}

function drawTableMother(ctx, s, t) {
  drawShadow(ctx, 640, 622, 480);
  ctx.fillStyle = C.wood; rr(ctx, 420, 596, 440, 20, 6); ctx.fill();
  ctx.fillStyle = C.woodD; ctx.fillRect(448, 616, 18, 24); ctx.fillRect(814, 616, 18, 24);
  // mixing bowl (the stir step, labelled)
  ctx.fillStyle = '#8a4a6a'; ctx.beginPath(); ctx.ellipse(500, 528, 48, 22, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = s.inventory.includes('feed-mix') ? C.dough : '#5d3049';
  ctx.beginPath(); ctx.ellipse(500, 526, 42, 11, 0, 0, 7); ctx.fill();
  labelPill(ctx, '🥣 MIX BOWL', 500, 492, 14);
  // seed bowl, rolling pin, loaf tin, jug, candle
  ctx.fillStyle = C.terra; ctx.beginPath(); ctx.ellipse(494, 584, 42, 15, 0, 0, Math.PI); ctx.fill();
  txt(ctx, 'seed bowl', 494, 566, 13, '#e8d5ff', 'center', '600');
  ctx.fillStyle = '#c99a5e'; rr(ctx, 430, 618, 130, 16, 8); ctx.fill();
  ctx.fillStyle = '#9aa3a8'; rr(ctx, 742, 448, 92, 36, 6); ctx.fill();
  txt(ctx, 'loaf tin', 788, 500, 13, '#e8d5ff', 'center', '600');
  ctx.fillStyle = '#7fb2c9'; rr(ctx, 806, 512, 42, 56, 12); ctx.fill(); ctx.fillRect(818, 498, 18, 16);
  ctx.strokeStyle = '#5d8aa0'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(852, 536, 13, -1.2, 1.2); ctx.stroke();
  drawGlow(ctx, 768, 556, 60, 'rgba(255,190,90,A)', 0.4);
  ctx.fillStyle = C.paper; rr(ctx, 758, 562, 20, 34, 4); ctx.fill();
  ctx.fillStyle = C.gold; ctx.beginPath(); ctx.ellipse(768, 554, 6, 11 + Math.sin(t * 7) * 2, 0, 0, 7); ctx.fill();

  // MOTHER: giant jar, dough rising, brass key riding it
  const jar = { x: 556, y: 392, w: 176, h: 218 };
  drawGlow(ctx, 644, 500, 190, 'rgba(255,180,80,A)', s.fed ? 0.28 : 0.14);
  const doughH = 26 + (jar.h - 60) * (s.rise / 100);
  const doughTop = jar.y + jar.h - 14 - doughH;
  ctx.fillStyle = 'rgba(170,200,230,.30)'; rr(ctx, jar.x, jar.y, jar.w, jar.h, 26); ctx.fill();
  const dg = ctx.createLinearGradient(0, doughTop, 0, jar.y + jar.h);
  dg.addColorStop(0, '#f2c96a'); dg.addColorStop(1, '#c9852f');
  ctx.fillStyle = dg;
  ctx.beginPath();
  ctx.moveTo(jar.x + 10, jar.y + jar.h - 12);
  ctx.lineTo(jar.x + 10, doughTop + 16);
  ctx.quadraticCurveTo(jar.x + jar.w / 2, doughTop - 24 - Math.sin(t * 1.6) * 3, jar.x + jar.w - 10, doughTop + 16);
  ctx.lineTo(jar.x + jar.w - 10, jar.y + jar.h - 12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b97727'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(jar.x + 10, doughTop + 16);
  ctx.quadraticCurveTo(jar.x + jar.w / 2, doughTop - 24 - Math.sin(t * 1.6) * 3, jar.x + jar.w - 10, doughTop + 16); ctx.stroke();
  ctx.save(); rr(ctx, jar.x + 8, jar.y + 8, jar.w - 16, jar.h - 16, 22); ctx.clip();
  drawDoughBubbles(ctx, jar, doughTop, t, s.fed);
  ctx.restore();
  if (!s.keyTaken) {
    const ky = Math.max(jar.y + 36, doughTop + 8);
    drawGlow(ctx, jar.x + jar.w / 2, ky, 54, 'rgba(255,215,110,A)', s.keySurfaced ? 0.75 : 0.4);
    ctx.save(); ctx.translate(jar.x + jar.w / 2, ky); ctx.rotate(0.5 + Math.sin(t * 1.3) * 0.06);
    ctx.strokeStyle = C.gold; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(-25, 0, 14, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(36, 0); ctx.stroke();
    ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(23, 0); ctx.lineTo(23, 14); ctx.moveTo(36, 0); ctx.lineTo(36, 17); ctx.stroke();
    ctx.restore();
    if (s.keySurfaced) labelPill(ctx, '🗝 THE KEY! click jar', jar.x + jar.w / 2, jar.y - 20, 18, '#9fe8a8');
    else labelPill(ctx, '🗝 key sunk in Mother', jar.x + jar.w / 2, jar.y + 24, 15);
  }
  ctx.strokeStyle = 'rgba(190,220,240,.9)'; ctx.lineWidth = 4; rr(ctx, jar.x, jar.y, jar.w, jar.h, 26); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.28)'; rr(ctx, jar.x + 16, jar.y + 18, 20, jar.h - 60, 10); ctx.fill();
  ctx.fillStyle = C.paper; rr(ctx, jar.x + 26, jar.y + jar.h - 64, jar.w - 52, 46, 6); ctx.fill();
  ctx.strokeStyle = C.terra; ctx.lineWidth = 2; rr(ctx, jar.x + 26, jar.y + jar.h - 64, jar.w - 52, 46, 6); ctx.stroke();
  txt(ctx, 'MOTHER', jar.x + jar.w / 2, jar.y + jar.h - 48, 20, C.terraD, 'center', '800');
  txt(ctx, s.fed ? `rising… ${Math.floor(s.rise)}%` : 'feed the stirred mix', jar.x + jar.w / 2, jar.y + jar.h - 27, 13, C.ink, 'center', '700');
  drawSteam(ctx, jar.x + jar.w / 2, jar.y + 6, t, s.fed ? 0.8 : 0.2);
}

function drawPantry(ctx, s) {
  drawShadow(ctx, 950, 622, 190);
  ctx.fillStyle = '#4a2f4e'; rr(ctx, 866, 316, 168, 300, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,.35)'; ctx.lineWidth = 2; rr(ctx, 866, 316, 168, 300, 10); ctx.stroke();
  ctx.fillStyle = s.locks.keypad ? '#33203a' : '#5d3c5e'; rr(ctx, 880, 352, 84, 248, 8); ctx.fill();
  labelPill(ctx, s.locks.keypad ? '🔓 PANTRY ✓' : '🔒 PANTRY', 950, 332, 18, s.locks.keypad ? '#9fe8a8' : C.gold);
  if (s.locks.keypad) {
    txt(ctx, 'OPEN ✓', 922, 440, 20, C.green, 'center', '800');
    txt(ctx, 'seeds · rye', 922, 470, 15, C.cream, 'center', '600');
    txt(ctx, '· fish', 922, 492, 15, C.cream, 'center', '600');
  } else {
    txt(ctx, 'seeds · rye', 922, 450, 16, C.cream, 'center', '700');
    txt(ctx, '· fish inside', 922, 476, 16, C.cream, 'center', '700');
    txt(ctx, 'code = recipe', 922, 516, 14, C.teal, 'center', '800');
  }
  // keypad panel, big enough to read
  ctx.fillStyle = '#1c1426'; rr(ctx, 972, 412, 56, 92, 8); ctx.fill();
  ctx.strokeStyle = C.brass; ctx.lineWidth = 3; rr(ctx, 972, 412, 56, 92, 8); ctx.stroke();
  ctx.fillStyle = '#12351c'; rr(ctx, 978, 420, 44, 20, 4); ctx.fill();
  txt(ctx, (s.keypadEntry + '····').slice(0, 4), 1000, 431, 15, '#9fe8a8', 'center', '800', 'ui-monospace, monospace');
  ctx.fillStyle = '#cfd8dc';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { ctx.beginPath(); ctx.arc(986 + c * 14, 456 + r * 15, 5, 0, 7); ctx.fill(); }
  labelPill(ctx, 'KEYPAD', 1000, 524, 14);
  // milk crate + cat bowl + broom
  ctx.strokeStyle = C.wood; ctx.lineWidth = 4; ctx.strokeRect(870, 546, 56, 42);
  txt(ctx, '🥛?', 898, 568, 16, C.cream, 'center', '700');
  ctx.fillStyle = '#1f7a70'; ctx.beginPath(); ctx.ellipse(938, 622, 46, 14, 0, 0, Math.PI); ctx.fill();
  txt(ctx, 'cat bowl', 938, 602, 13, '#e8d5ff', 'center', '600');
  ctx.strokeStyle = '#a8791f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1044, 310); ctx.lineTo(1036, 500); ctx.stroke();
  ctx.fillStyle = '#c99a5e';
  ctx.beginPath(); ctx.moveTo(1022, 500); ctx.lineTo(1050, 500); ctx.lineTo(1058, 548); ctx.lineTo(1014, 548); ctx.closePath(); ctx.fill();
}

export function drawDoor(ctx, s, open = false) {
  const x = 1064, y = 150, w = 188, h = 466;
  drawShadow(ctx, x + w / 2, y + h + 8, w + 30);
  ctx.fillStyle = C.woodD; rr(ctx, x - 8, y - 8, w + 16, h + 16, 10); ctx.fill();
  if (open) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#fff3b0'); g.addColorStop(0.55, '#ffb03a'); g.addColorStop(1, '#ff8a4a');
    ctx.fillStyle = g; rr(ctx, x, y, w, h, 6); ctx.fill();
    drawGlow(ctx, x + w / 2, y + 170, 170, 'rgba(255,240,190,A)', 0.8);
    ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(x + w / 2, y + 170, 54, 0, 7); ctx.fill();
    ctx.fillStyle = '#3d2a5e';
    ctx.beginPath(); ctx.moveTo(x, y + h); ctx.quadraticCurveTo(x + 60, y + h - 90, x + 120, y + h - 50);
    ctx.quadraticCurveTo(x + 160, y + h - 30, x + w, y + h - 44); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d3c5e'; rr(ctx, x + w - 36, y + 6, 36, h - 12, 5); ctx.fill();
    labelPill(ctx, '🌅 DAWN — OUT!', x + w / 2, y + 48, 21, '#7a3b12', 'rgba(255,243,220,.92)');
    if (s.catFollows) txt(ctx, '🐈', x + 44, y + h - 66, 44, C.cream, 'center');
    if (s.loafTaken) txt(ctx, '🍞', x + w - 62, y + h - 66, 40, C.cream, 'center');
  } else {
    ctx.fillStyle = '#5d3c5e'; rr(ctx, x, y, w, h, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(16,8,26,.65)'; ctx.lineWidth = 3;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + i * w / 4, y + 8); ctx.lineTo(x + i * w / 4, y + h - 8); ctx.stroke(); }
    ctx.strokeRect(x + 18, y + 34, w - 36, 140); ctx.strokeRect(x + 18, y + 320, w - 36, 120);
    labelPill(ctx, '🚪 OUT — CHAINED', x + w / 2, y + 30, 18);
    ctx.strokeStyle = '#b8b8c8'; ctx.lineWidth = 8; ctx.setLineDash([11, 6]);
    ctx.beginPath(); ctx.moveTo(x + 4, y + 240); ctx.quadraticCurveTo(x + w / 2, y + 284, x + w - 4, y + 240); ctx.stroke();
    ctx.setLineDash([]);
    if (!s.locks.chain) {
      drawGlow(ctx, x + 42, y + 268, 62, 'rgba(255,215,110,A)', 0.45);
      ctx.fillStyle = C.brass; rr(ctx, x + 14, y + 252, 56, 52, 9); ctx.fill();
      ctx.strokeStyle = C.brassD; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(x + 42, y + 252, 18, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x + 42, y + 276, 7, 0, 7); ctx.fill();
      labelPill(ctx, '🔒 PADLOCK', x + 96, y + 278, 16);
    } else {
      labelPill(ctx, '🔓 CHAIN OFF — click door!', x + w / 2, y + 262, 17, '#9fe8a8');
    }
  }
}

// The whole room in world coords (transform already applied by the caller).
export function drawWorld(ctx, s, t, { doorOpen = false } = {}) {
  const shakeX = s.fx.shake > 0 ? Math.sin(t * 70) * 5 * s.fx.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  drawRoomBase(ctx, s, t);
  drawChalkboardAndValve(ctx, s);
  drawClockAndBells(ctx, s, t);
  drawOven(ctx, s, t);
  drawShelves(ctx, s);
  drawWindowCat(ctx, s, t);
  drawCabinetDial(ctx, s);
  drawRecipeScale(ctx, s);
  drawPantry(ctx, s);
  drawDoor(ctx, s, doorOpen);
  drawTableMother(ctx, s, t);
  drawFlourDust(ctx, t);
  if (s.hover && s.screen === 'room') {
    const h = hotspotById(s.hover);
    if (h) {
      ctx.strokeStyle = C.gold; ctx.lineWidth = 3.5; ctx.setLineDash([9, 6]);
      rr(ctx, h.x, h.y, h.w, h.h, 10); ctx.stroke(); ctx.setLineDash([]);
      labelPill(ctx, h.label, Math.min(W - 110, Math.max(110, h.x + h.w / 2)), Math.max(86, h.y - 24), 17);
    }
  }
  ctx.restore();
  // vignette: the room leans in at the edges
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vg.addColorStop(0, 'rgba(8,4,18,0)'); vg.addColorStop(1, 'rgba(8,4,18,.52)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (s.fx.flash > 0) {
    ctx.fillStyle = `rgba(255,225,150,${(s.fx.flash * 0.22).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  }
}

// Screen-space chrome: HUD (title, dawn timer, rise meter, chain tracker,
// seed) on top; message + inventory at the bottom. Portrait gets two
// inventory rows and bigger touch targets.
export function chromeLayout(viewW, viewH) {
  const portrait = viewH > viewW;
  return {
    portrait,
    hudH: portrait ? 108 : 64,
    msgH: portrait ? 64 : 42,
    invH: portrait ? 132 : 80,
  };
}

export function drawChrome(ctx, s, viewW, viewH, t) {
  const L = chromeLayout(viewW, viewH);
  const P = L.portrait;
  // --- HUD ---
  ctx.fillStyle = '#1a1026'; ctx.fillRect(0, 0, viewW, L.hudH);
  ctx.fillStyle = 'rgba(255,209,102,.5)'; ctx.fillRect(0, L.hudH - 2, viewW, 2);
  txt(ctx, '🍞 PROOF', 14, P ? 26 : 24, P ? 24 : 26, C.gold, 'left', '800');
  txt(ctx, P ? 'feed Mother · key rides the dough' : 'feed the starter, the dough lifts the key',
    14, P ? 54 : 50, P ? 13 : 13, '#cbb8e8', 'left', '600');
  txt(ctx, `seed ${s.seed} · J journal · H hint`, 14, P ? 82 : 50, 12, 'rgba(203,184,232,0)', 'left', '600');
  if (P) txt(ctx, `seed ${s.seed} · J journal · H hint · drag to pan`, 14, 84, 13, '#9a86c8', 'left', '600');
  // dawn timer
  const timerX = P ? viewW - 86 : viewW * 0.40;
  txt(ctx, '🌅 DAWN IN', timerX, P ? 24 : 20, 13, '#cbb8e8', 'center', '700');
  txt(ctx, fmtTime(s.timeLeft), timerX, P ? 58 : 46, P ? 36 : 32,
    s.timeLeft < 60 ? C.red : C.cream, 'center', '800', 'ui-monospace, monospace');
  // rise meter
  const meterW = P ? viewW - 28 : 230;
  const meterX = P ? 14 : viewW * 0.40 + 90;
  const meterY = P ? 92 : 36;
  if (!P) txt(ctx, `MOTHER RISE ${Math.floor(s.rise)}%${s.overproof > 1 ? ` · ⚠ OVERPROOF ${Math.floor(s.overproof)}%` : ''}`,
    meterX + meterW / 2, 20, 14, s.overproof > 40 ? C.red : C.gold, 'center', '800');
  ctx.fillStyle = 'rgba(255,255,255,.16)'; rr(ctx, meterX, meterY, meterW, P ? 12 : 18, 8); ctx.fill();
  const rg = ctx.createLinearGradient(meterX, 0, meterX + meterW, 0);
  rg.addColorStop(0, '#c9852f'); rg.addColorStop(1, s.rise >= 100 ? '#7ed957' : '#ffd166');
  ctx.fillStyle = rg; rr(ctx, meterX, meterY, Math.max(10, meterW * Math.min(1, s.rise / 100)), P ? 12 : 18, 8); ctx.fill();
  if (P) txt(ctx, `RISE ${Math.floor(s.rise)}%`, meterX + meterW / 2, meterY + 6, 11, '#1a1026', 'center', '800');
  if (!P && s.overproof > 1) {
    ctx.fillStyle = 'rgba(255,107,87,.85)';
    rr(ctx, meterX, 56, meterW * Math.min(1, s.overproof / 100), 5, 3); ctx.fill();
  }
  // chain tracker: 3 lock chips + step count
  const chain = chainProgress(s);
  if (!P) {
    const chipW = 118, startX = viewW - 14 - chipW * 3 - 16;
    LOCKS.forEach((lock, i) => {
      const x = startX + i * (chipW + 8), open = s.locks[lock.id];
      ctx.fillStyle = open ? '#234d22' : '#4d2430'; rr(ctx, x, 8, chipW, 48, 10); ctx.fill();
      ctx.strokeStyle = open ? '#7ed957' : 'rgba(255,176,154,.6)'; ctx.lineWidth = 2; rr(ctx, x, 8, chipW, 48, 10); ctx.stroke();
      txt(ctx, open ? '🔓 OPEN' : '🔒 LOCKED', x + chipW / 2, 24, 15, open ? '#a8e88a' : '#ffb09a', 'center', '800');
      txt(ctx, lock.short, x + chipW / 2, 44, 12, '#e8d5ff', 'center', '600');
    });
    txt(ctx, `chain ${chain.done}/${chain.total} · seed ${s.seed}`, viewW - 14, 0, 1, 'rgba(0,0,0,0)', 'right');
  } else {
    const chipW = (viewW - 28 - 16) / 3;
    LOCKS.forEach((lock, i) => {
      const x = 14 + i * (chipW + 8), open = s.locks[lock.id];
      ctx.fillStyle = open ? '#234d22' : '#4d2430'; rr(ctx, x, L.hudH + 6, chipW, 34, 9); ctx.fill();
      txt(ctx, `${open ? '🔓' : '🔒'} ${lock.short}`, x + chipW / 2, L.hudH + 23, 13, open ? '#a8e88a' : '#ffb09a', 'center', '800');
    });
  }
  // achievement toast
  if (s.toast && s.elapsed < s.toastUntil) {
    labelPill(ctx, s.toast, viewW / 2, L.hudH + (P ? 62 : 30), P ? 14 : 17, '#1a1026', 'rgba(255,209,102,.95)');
  }
  // --- message + inventory ---
  const invY = viewH - L.invH;
  const msgY = invY - L.msgH;
  if (s.message) {
    ctx.fillStyle = 'rgba(26,16,38,.94)'; rr(ctx, 10, msgY + 4, viewW - 20, L.msgH - 8, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,.7)'; ctx.lineWidth = 2; rr(ctx, 10, msgY + 4, viewW - 20, L.msgH - 8, 12); ctx.stroke();
    if (P) wrapText(ctx, s.message, viewW / 2, msgY + 20, viewW - 44, 15, C.cream, 19, 'center');
    else txt(ctx, s.message, viewW / 2, msgY + L.msgH / 2, s.message.length > 108 ? 15 : 17, C.cream, 'center', '600');
  }
  ctx.fillStyle = '#140c20'; ctx.fillRect(0, invY, viewW, L.invH);
  ctx.fillStyle = 'rgba(255,209,102,.5)'; ctx.fillRect(0, invY, viewW, 2);
  txt(ctx, '🎒 INVENTORY', 14, invY + (P ? 20 : 24), 15, C.gold, 'left', '800');
  txt(ctx, `clues ${s.cluesFound.size}/14 · ★ ${s.achievements.size}/8 · chain ${chain.done}/${chain.total}`,
    viewW - 14, invY + (P ? 20 : 24), 13, '#cbb8e8', 'right', '700');
  if (!P) txt(ctx, 'H hint · J journal · P pause', 14, invY + 54, 12, '#9a86c8', 'left', '600');
  if (s.inventory.length === 0) {
    txt(ctx, '(empty — vent the steam, then dial the cabinet)', P ? 14 : 180, invY + (P ? 62 : 44), 15, '#9a86c8', 'left', '600');
  }
  const cols = P ? 4 : 8;
  const slotW = P ? (viewW - 28 - (cols - 1) * 8) / cols : 124;
  const slotH = P ? 40 : 60;
  s.inventory.slice(0, P ? 8 : 8).forEach((id, i) => {
    const item = itemById(id);
    const col = i % cols, row = Math.floor(i / cols);
    const x = (P ? 14 : 198) + col * (slotW + 8);
    const y = invY + (P ? 34 : 12) + row * (slotH + 6);
    if (!P && x + slotW > viewW - 150) return;
    ctx.fillStyle = '#33204a'; rr(ctx, x, y, slotW, slotH, 10); ctx.fill();
    ctx.strokeStyle = C.brass; ctx.lineWidth = 2; rr(ctx, x, y, slotW, slotH, 10); ctx.stroke();
    txt(ctx, item?.icon ?? '•', x + (P ? 20 : slotW / 2), y + (P ? slotH / 2 : 20), P ? 20 : 26, '#fff', 'center');
    txt(ctx, item?.name ?? id, x + (P ? 40 : slotW / 2), y + (P ? slotH / 2 : 46), P ? 11 : 13, C.cream, P ? 'left' : 'center', '700');
  });
  if (!P) {
    txt(ctx, `score ${s.score || '—'}${s.grade && s.grade !== '—' ? ` · grade ${s.grade}` : ''}`,
      viewW - 14, invY + 54, 13, '#cbb8e8', 'right', '700');
  }
}
export { HOTSPOTS };
