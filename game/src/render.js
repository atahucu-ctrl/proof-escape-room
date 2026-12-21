// Canvas rendering for PROOF: one warm bakery proofing room, one frame, dawn coming.
import { HOTSPOTS, ITEMS, LOCKS } from './data.js';

export const W = 1280, H = 720;
const C = {
  wall: '#f3dfC0', wall2: '#e8c99a', wood: '#8a5a33', woodD: '#65401f', cream: '#fff6e3',
  terra: '#c96f3b', terraD: '#9c4f24', ink: '#3a2415', brass: '#d9a441', brassD: '#a8791f',
  dough: '#f7e3b0', doughD: '#e5c078', dawn1: '#ffd98a', dawn2: '#ff9e5e', sky: '#7fb2c9',
  teal: '#2e7d74', red: '#b03a2e', green: '#4d8f3a',
};

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function txt(ctx, s, x, y, size, color = C.ink, align = 'left', weight = '700', font = 'Georgia, serif') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function wrap(ctx, s, x, y, maxW, size, color, lh = size * 1.25, align = 'left') {
  ctx.font = `600 ${size}px Georgia, serif`;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + ' ' + w).width > maxW && line) { txt(ctx, line, x, yy, size, color, align, '600'); yy += lh; line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) txt(ctx, line, x, yy, size, color, align, '600');
  return yy;
}
const fmt = sec => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

function drawRoomBase(ctx, s, t) {
  const g = ctx.createLinearGradient(0, 64, 0, 640);
  g.addColorStop(0, '#f6e3c2'); g.addColorStop(0.72, '#eecfa3'); g.addColorStop(1, '#d9ae76');
  ctx.fillStyle = g; ctx.fillRect(0, 64, W, 576);
  // floorboards
  ctx.fillStyle = '#a9743f'; ctx.fillRect(0, 590, W, 50);
  ctx.strokeStyle = 'rgba(80,45,15,.45)'; ctx.lineWidth = 2;
  for (let x = -40; x < W; x += 92) { ctx.beginPath(); ctx.moveTo(x, 640); ctx.lineTo(x + 60, 590); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 590); ctx.lineTo(W, 590); ctx.stroke();
  // rug
  ctx.fillStyle = '#b5563c'; rr(ctx, 430, 600, 430, 34, 14); ctx.fill();
  ctx.strokeStyle = '#e8b06a'; ctx.lineWidth = 3; rr(ctx, 442, 606, 406, 22, 10); ctx.stroke();
  // wall tiles hint
  ctx.strokeStyle = 'rgba(160,110,60,.16)'; ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 64); ctx.lineTo(x, 590); ctx.stroke(); }
  for (let y = 128; y < 590; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
}

function drawOven(ctx, s, t) {
  // brick oven, left
  ctx.fillStyle = '#a85a38'; rr(ctx, 28, 210, 238, 380, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(70,30,10,.5)'; ctx.lineWidth = 2;
  for (let y = 246; y < 580; y += 34) { ctx.beginPath(); ctx.moveTo(34, y); ctx.lineTo(260, y); ctx.stroke(); }
  for (let r = 0; r < 11; r++) for (let x = 60 + (r % 2) * 34; x < 260; x += 68) {
    ctx.beginPath(); ctx.moveTo(x, 212 + r * 34); ctx.lineTo(x, 246 + r * 34); ctx.stroke();
  }
  txt(ctx, 'BRICK OVEN', 147, 238, 19, '#ffe9c4', 'center', '800');
  // arch mouth + fire
  ctx.fillStyle = '#2a1508';
  ctx.beginPath(); ctx.moveTo(78, 460); ctx.lineTo(78, 392); ctx.arc(148, 392, 70, Math.PI, 0); ctx.lineTo(218, 460); ctx.closePath(); ctx.fill();
  const heat = [0.35, 0.7, 1][s.oven];
  for (let i = 0; i < 7; i++) {
    const fx = 100 + i * 16, fh = (34 + 26 * Math.sin(t * 6 + i * 1.7)) * heat + 18;
    const fg = ctx.createLinearGradient(0, 460, 0, 460 - fh);
    fg.addColorStop(0, '#ff7a26'); fg.addColorStop(0.6, '#ffb03a'); fg.addColorStop(1, 'rgba(255,220,120,.1)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.moveTo(fx - 11, 460); ctx.quadraticCurveTo(fx, 460 - fh, fx + 11, 460); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#4a2a12'; rr(ctx, 92, 448, 112, 14, 7); ctx.fill();
  // heat gauge
  const labels = ['OFF', 'WARM', 'HOT!'];
  txt(ctx, `OVEN: ${labels[s.oven]}`, 147, 492, 20, s.oven === 2 ? '#ffd166' : '#ffe9c4', 'center', '800');
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i <= s.oven ? ['#8a8a8a', '#ffb03a', '#ff5a26'][s.oven] : 'rgba(255,255,255,.25)';
    ctx.beginPath(); ctx.arc(117 + i * 30, 522, 10, 0, 7); ctx.fill();
  }
  txt(ctx, 'click oven = stoke', 147, 552, 14, '#ffe9c4', 'center', '600');
}

function drawChalkboard(ctx) {
  ctx.fillStyle = C.woodD; rr(ctx, 28, 92, 220, 104, 8); ctx.fill();
  ctx.fillStyle = '#33544c'; rr(ctx, 38, 102, 200, 84, 6); ctx.fill();
  txt(ctx, 'Hot oven = fast rise.', 148, 124, 16, '#fff6e3', 'center', '600');
  txt(ctx, 'Too hot, too long =', 148, 148, 16, '#fff6e3', 'center', '600');
  txt(ctx, 'OVERPROOF COLLAPSE', 148, 172, 16, '#ffd166', 'center', '800');
}

function drawClock(ctx, s) {
  ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(390, 134, 42, 0, 7); ctx.fill();
  ctx.strokeStyle = C.woodD; ctx.lineWidth = 6; ctx.stroke();
  const frac = 1 - s.timeLeft / 480, ang = -Math.PI / 2 + frac * Math.PI * 1.5;
  ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(390, 134); ctx.lineTo(390 + 28 * Math.cos(ang), 134 + 28 * Math.sin(ang)); ctx.stroke();
  ctx.fillStyle = C.terra; ctx.beginPath(); ctx.arc(390, 134, 5, 0, 7); ctx.fill();
  txt(ctx, 'DAWN', 390, 164, 11, C.terraD, 'center', '800');
}

function loaf(ctx, x, y, w, seeded) {
  ctx.fillStyle = '#d9963f';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y, w / 2, w * 0.30, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b97727'; ctx.fillRect(x, y - 2, w, 5);
  ctx.strokeStyle = '#f3cf8e'; ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(x + w * i / 4 - 7, y - w * 0.20); ctx.lineTo(x + w * i / 4 + 7, y - w * 0.28); ctx.stroke(); }
  if (seeded) { ctx.fillStyle = '#6b4a1f'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(x + 8 + (i * 37) % (w - 16), y - 6 - (i * 13) % 14, 3, 2, i, 0, 7); ctx.fill(); } }
}

function drawShelves(ctx, s) {
  for (const y of [188, 262]) {
    ctx.fillStyle = C.wood; rr(ctx, 460, y, 350, 12, 4); ctx.fill();
    ctx.fillStyle = C.woodD; ctx.fillRect(478, y + 12, 10, 20); ctx.fillRect(782, y + 12, 10, 20);
  }
  loaf(ctx, 478, 186, 92); loaf(ctx, 580, 186, 92);
  if (!s.loafTaken) loaf(ctx, 700, 186, 86, s.inventory.includes('seeds'));
  else txt(ctx, '(loaf taken)', 743, 168, 14, C.terraD, 'center', '600');
  // jam jars
  const jams = ['#a63d50', '#e08a2e', '#7a4a8f', '#c94f36'];
  jams.forEach((c, i) => {
    const x = 482 + i * 50;
    ctx.fillStyle = c; rr(ctx, x, 220, 38, 42, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; rr(ctx, x + 5, 226, 9, 30, 4); ctx.fill();
    ctx.fillStyle = C.brass; rr(ctx, x + 2, 212, 34, 10, 3); ctx.fill();
  });
  // honey pot + salt cellar on shelf 2
  ctx.fillStyle = '#e0a52e'; ctx.beginPath(); ctx.ellipse(709, 240, 26, 22, 0, 0, 7); ctx.fill();
  txt(ctx, '🍯', 709, 240, 24, C.ink, 'center');
  ctx.fillStyle = C.wood; rr(ctx, 788, 380, 72, 10, 4); ctx.fill();
  ctx.fillStyle = C.cream; rr(ctx, 800, 332, 44, 48, 8); ctx.fill();
  ctx.strokeStyle = C.woodD; ctx.lineWidth = 2; rr(ctx, 800, 332, 44, 48, 8); ctx.stroke();
  txt(ctx, 'SALT', 822, 356, 13, C.ink, 'center', '800');
}

function drawWindow(ctx, s, t) {
  const dawn = 1 - s.timeLeft / 480;
  const g = ctx.createLinearGradient(0, 84, 0, 280);
  g.addColorStop(0, '#8fc3d9'); g.addColorStop(0.55, '#f7c98a'); g.addColorStop(1, '#ff9e5e');
  ctx.fillStyle = C.woodD; rr(ctx, 838, 84, 196, 196, 10); ctx.fill();
  ctx.fillStyle = g; rr(ctx, 850, 96, 172, 172, 6); ctx.fill();
  // sun rising with the timer
  const sy = 250 - dawn * 110;
  ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(936, sy, 30, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,243,176,.4)'; ctx.beginPath(); ctx.arc(936, sy, 46, 0, 7); ctx.fill();
  ctx.fillStyle = '#5d7d5a';
  ctx.beginPath(); ctx.moveTo(850, 268); ctx.quadraticCurveTo(910, 224, 970, 252); ctx.quadraticCurveTo(1000, 264, 1022, 254); ctx.lineTo(1022, 268); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.woodD; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(936, 96); ctx.lineTo(936, 268); ctx.moveTo(850, 182); ctx.lineTo(1022, 182); ctx.stroke();
  // cat silhouette on the sill, tail flicking
  ctx.fillStyle = '#2e2018';
  ctx.beginPath(); ctx.ellipse(986, 252, 26, 17, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(1010, 232, 13, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1000, 222); ctx.lineTo(1002, 208); ctx.lineTo(1009, 220); ctx.moveTo(1012, 220); ctx.lineTo(1019, 208); ctx.lineTo(1021, 222); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2e2018'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  const flick = Math.sin(t * 2.2) * 8;
  ctx.beginPath(); ctx.moveTo(962, 258); ctx.quadraticCurveTo(940, 244, 946, 222 + flick); ctx.stroke();
  txt(ctx, 'the cat knows a way out', 936, 296, 14, C.terraD, 'center', '600');
  // herbs
  ctx.strokeStyle = '#4d7a3a'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(818, 96); ctx.quadraticCurveTo(806 + i * 7, 150, 804 + i * 8, 196 + (i % 3) * 12); ctx.stroke(); }
}

function drawCabinet(ctx, s) {
  ctx.fillStyle = '#7c4f28'; rr(ctx, 292, 300, 150, 290, 10); ctx.fill();
  ctx.fillStyle = s.locks.dial ? '#5d3c1e' : '#96682f'; rr(ctx, 306, 404, 122, 168, 8); ctx.fill();
  if (s.locks.dial) {
    txt(ctx, 'OPEN ✓', 367, 452, 20, '#ffd166', 'center', '800');
    txt(ctx, 'flour · water · salt', 367, 484, 14, C.cream, 'center', '600');
  } else {
    ctx.strokeStyle = 'rgba(255,240,210,.5)'; ctx.lineWidth = 3; rr(ctx, 318, 416, 98, 144, 6); ctx.stroke();
    txt(ctx, 'flour · water', 367, 470, 15, '#ffe9c4', 'center', '600');
    txt(ctx, 'salt inside', 367, 494, 15, '#ffe9c4', 'center', '600');
  }
  // dial
  ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(367, 359, 37, 0, 7); ctx.fill();
  ctx.strokeStyle = C.brassD; ctx.lineWidth = 5; ctx.stroke();
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 6;
    txt(ctx, String(10 + i * 5), 367 + 27 * Math.cos(a), 359 + 27 * Math.sin(a), 10, C.ink, 'center', '700');
  }
  const na = Math.PI * 0.75 + (s.dialTemp - 10) / 30 * Math.PI * 1.5;
  ctx.strokeStyle = C.red; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(367, 359); ctx.lineTo(367 + 24 * Math.cos(na), 359 + 24 * Math.sin(na)); ctx.stroke();
  txt(ctx, `${s.dialTemp}°C`, 367, 408, 15, C.cream, 'center', '800');
  txt(ctx, 'PROOFING CABINET', 367, 316, 13, '#ffe9c4', 'center', '800');
  // sacks
  ctx.fillStyle = '#d9c49a'; rr(ctx, 292, 548, 56, 66, 14); ctx.fill(); rr(ctx, 348, 558, 52, 56, 14); ctx.fill();
  txt(ctx, 'empty', 320, 582, 13, C.terraD, 'center', '600');
}

function drawRecipeAndScale(ctx) {
  ctx.save(); ctx.translate(547, 350); ctx.rotate(-0.03);
  ctx.fillStyle = '#fffaf0'; rr(ctx, -95, -64, 190, 128, 6); ctx.fill();
  ctx.strokeStyle = C.terra; ctx.lineWidth = 3; rr(ctx, -95, -64, 190, 128, 6); ctx.stroke();
  ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(0, -56, 7, 0, 7); ctx.fill();
  txt(ctx, 'MOTHER\'S RECIPE', 0, -38, 16, C.terraD, 'center', '800');
  txt(ctx, '500 flour', 0, -12, 19, C.ink, 'center', '700');
  txt(ctx, '350 water · 50 starter', 0, 14, 17, C.ink, 'center', '700');
  txt(ctx, '10 salt', 0, 38, 19, C.ink, 'center', '700');
  ctx.restore();
  // brass scale
  ctx.strokeStyle = C.brassD; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(720, 318); ctx.lineTo(720, 396); ctx.moveTo(668, 330); ctx.lineTo(772, 330); ctx.stroke();
  for (const px of [668, 772]) {
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, 330); ctx.lineTo(px - 20, 362); ctx.moveTo(px, 330); ctx.lineTo(px + 20, 362); ctx.stroke();
    ctx.fillStyle = C.brass; ctx.beginPath(); ctx.ellipse(px, 366, 26, 8, 0, 0, Math.PI); ctx.fill();
  }
  ctx.fillStyle = C.woodD; rr(ctx, 692, 396, 56, 12, 4); ctx.fill();
  txt(ctx, '⚖', 720, 308, 22, C.brassD, 'center');
}

function drawTableAndMother(ctx, s, t) {
  // table
  ctx.fillStyle = C.wood; rr(ctx, 420, 596, 440, 20, 6); ctx.fill();
  ctx.fillStyle = C.woodD; ctx.fillRect(448, 616, 18, 24); ctx.fillRect(814, 616, 18, 24);
  // rolling pin, seed bowl, loaf tin, jug
  ctx.fillStyle = '#c99a5e'; rr(ctx, 430, 572, 130, 18, 9); ctx.fill();
  ctx.fillStyle = C.terra; ctx.beginPath(); ctx.ellipse(512, 536, 42, 16, 0, 0, Math.PI); ctx.fill();
  txt(ctx, 'seed bowl', 512, 522, 13, C.terraD, 'center', '600');
  ctx.fillStyle = '#9aa3a8'; rr(ctx, 742, 552, 92, 40, 6); ctx.fill();
  txt(ctx, 'loaf tin', 788, 538, 13, C.terraD, 'center', '600');
  ctx.fillStyle = '#7fb2c9'; rr(ctx, 806, 512, 42, 56, 12); ctx.fill();
  ctx.fillRect(818, 498, 18, 16);
  ctx.strokeStyle = '#5d8aa0'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(852, 536, 13, -1.2, 1.2); ctx.stroke();
  txt(ctx, 'jug', 826, 486, 13, C.terraD, 'center', '600');

  // MOTHER: giant glass jar, dough rising, brass key riding the dough
  const jx = 556, jy = 392, jw = 176, jh = 218;
  const doughH = 26 + (jh - 60) * (s.rise / 100);
  const doughTop = jy + jh - 14 - doughH;
  ctx.fillStyle = 'rgba(190,220,228,.45)'; rr(ctx, jx, jy, jw, jh, 26); ctx.fill();
  // dough body
  const dg = ctx.createLinearGradient(0, doughTop, 0, jy + jh);
  dg.addColorStop(0, '#eebd63'); dg.addColorStop(1, '#c9852f');
  ctx.fillStyle = dg;
  ctx.beginPath();
  ctx.moveTo(jx + 10, jy + jh - 12);
  ctx.lineTo(jx + 10, doughTop + 16);
  ctx.quadraticCurveTo(jx + jw / 2, doughTop - 22 - Math.sin(t * 1.6) * 3, jx + jw - 10, doughTop + 16);
  ctx.lineTo(jx + jw - 10, jy + jh - 12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b97727'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(jx + 10, doughTop + 16);
  ctx.quadraticCurveTo(jx + jw / 2, doughTop - 22 - Math.sin(t * 1.6) * 3, jx + jw - 10, doughTop + 16); ctx.stroke();
  // bubbles in the dough
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < 22; i++) {
    const bx = jx + 24 + ((i * 53 + Math.floor(t * (6 + i % 5))) % (jw - 48));
    const by = doughTop + 18 + ((i * 37 + Math.floor(t * (10 + i % 7))) % Math.max(20, doughH - 30));
    ctx.beginPath(); ctx.arc(bx, Math.min(by, jy + jh - 24), 2 + (i % 4), 0, 7); ctx.fill();
  }
  // the brass key, lifted by the dough
  if (!s.keyTaken) {
    const ky = Math.max(jy + 34, doughTop + 6);
    ctx.save(); ctx.translate(jx + jw / 2, ky); ctx.rotate(0.5 + Math.sin(t * 1.3) * 0.06);
    ctx.strokeStyle = C.brass; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(-24, 0, 13, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(34, 0); ctx.stroke();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(22, 13); ctx.moveTo(34, 0); ctx.lineTo(34, 16); ctx.stroke();
    ctx.restore();
    if (s.keySurfaced) txt(ctx, '🗝️ THE KEY! click jar', jx + jw / 2, jy - 18, 18, C.red, 'center', '800');
  }
  // glass outline + rim + label
  ctx.strokeStyle = 'rgba(90,130,140,.85)'; ctx.lineWidth = 4; rr(ctx, jx, jy, jw, jh, 26); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.35)'; rr(ctx, jx + 16, jy + 18, 20, jh - 60, 10); ctx.fill();
  ctx.fillStyle = '#fffaf0'; rr(ctx, jx + 30, jy + jh - 62, jw - 60, 44, 6); ctx.fill();
  ctx.strokeStyle = C.terra; ctx.lineWidth = 2; rr(ctx, jx + 30, jy + jh - 62, jw - 60, 44, 6); ctx.stroke();
  txt(ctx, 'MOTHER', jx + jw / 2, jy + jh - 46, 19, C.terraD, 'center', '800');
  txt(ctx, s.fed ? `rising… ${Math.floor(s.rise)}%` : 'feed flour + water', jx + jw / 2, jy + jh - 26, 13, C.ink, 'center', '600');
}

function drawPantry(ctx, s) {
  ctx.fillStyle = '#6e4525'; rr(ctx, 866, 316, 168, 300, 10); ctx.fill();
  ctx.fillStyle = s.locks.keypad ? '#4e3018' : '#855830'; rr(ctx, 880, 332, 100, 268, 8); ctx.fill();
  txt(ctx, 'PANTRY', 930, 356, 17, '#ffe9c4', 'center', '800');
  if (s.locks.keypad) {
    txt(ctx, 'OPEN ✓', 930, 420, 20, '#ffd166', 'center', '800');
    txt(ctx, 'honey · seeds · rye', 930, 452, 14, C.cream, 'center', '600');
  } else {
    txt(ctx, 'honey · seeds', 930, 440, 15, '#ffe9c4', 'center', '600');
    txt(ctx, 'rye inside', 930, 464, 15, '#ffe9c4', 'center', '600');
  }
  // keypad panel
  ctx.fillStyle = '#2e2a26'; rr(ctx, 984, 420, 40, 76, 6); ctx.fill();
  ctx.fillStyle = '#9fe8a8'; rr(ctx, 990, 428, 28, 14, 3); ctx.fill();
  ctx.fillStyle = '#cfd8dc';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { ctx.beginPath(); ctx.arc(994 + c * 11, 456 + r * 12, 4, 0, 7); ctx.fill(); }
  txt(ctx, 'keypad', 1004, 512, 13, '#ffe9c4', 'center', '600');
  // cat bowl
  ctx.fillStyle = C.teal; ctx.beginPath(); ctx.ellipse(942, 622, 42, 13, 0, 0, Math.PI); ctx.fill();
  txt(ctx, 'cat bowl', 942, 604, 12, C.terraD, 'center', '600');
}

export function drawDoor(ctx, s, open = false) {
  const x = 1064, y = 150, w = 188, h = 466;
  ctx.fillStyle = C.woodD; rr(ctx, x - 8, y - 8, w + 16, h + 16, 10); ctx.fill();
  if (open) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#fff3b0'); g.addColorStop(0.6, '#ffb03a'); g.addColorStop(1, '#ff8a4a');
    ctx.fillStyle = g; rr(ctx, x, y, w, h, 6); ctx.fill();
    ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(x + w / 2, y + 150, 52, 0, 7); ctx.fill();
    ctx.fillStyle = '#5d7d5a';
    ctx.beginPath(); ctx.moveTo(x, y + h); ctx.quadraticCurveTo(x + 60, y + h - 90, x + 120, y + h - 50);
    ctx.quadraticCurveTo(x + 160, y + h - 30, x + w, y + h - 44); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    // door swung open
    ctx.fillStyle = '#7c4f28'; rr(ctx, x + w - 34, y + 6, 34, h - 12, 5); ctx.fill();
    txt(ctx, 'DAWN!', x + w / 2, y + 52, 30, '#7a3b12', 'center', '800');
  } else {
    ctx.fillStyle = '#7c4f28'; rr(ctx, x, y, w, h, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(50,28,10,.6)'; ctx.lineWidth = 3;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + i * w / 4, y + 8); ctx.lineTo(x + i * w / 4, y + h - 8); ctx.stroke(); }
    ctx.strokeRect(x + 18, y + 30, w - 36, 150); ctx.strokeRect(x + 18, y + 300, w - 36, 130);
    txt(ctx, 'OUT', x + w / 2, y + 52, 24, '#ffe9c4', 'center', '800');
    // chain + padlock
    ctx.strokeStyle = '#555'; ctx.lineWidth = 7; ctx.setLineDash([10, 6]);
    ctx.beginPath(); ctx.moveTo(x + 4, y + 246); ctx.quadraticCurveTo(x + w / 2, y + 286, x + w - 4, y + 246); ctx.stroke();
    ctx.setLineDash([]);
    if (!s.locks.chain) {
      ctx.fillStyle = C.brass; rr(ctx, x + 8, y + 262, 52, 48, 8); ctx.fill();
      ctx.strokeStyle = C.brassD; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(x + 34, y + 262, 16, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x + 34, y + 284, 6, 0, 7); ctx.fill();
      txt(ctx, 'padlock', x + 34, y + 330, 13, '#ffe9c4', 'center', '600');
    } else {
      txt(ctx, 'chain off ✓ — click door!', x + w / 2, y + 262, 16, '#ffd166', 'center', '800');
    }
  }
}

export function drawHUD(ctx, s) {
  ctx.fillStyle = '#3a2415'; ctx.fillRect(0, 0, W, 64);
  txt(ctx, '🍞 PROOF', 18, 24, 26, '#ffd166', 'left', '800');
  txt(ctx, 'feed the starter, the dough lifts the key', 18, 50, 13, '#e8c99a', 'left', '600');
  // dawn timer, big
  const urgent = s.timeLeft < 60;
  txt(ctx, '🌅 DAWN IN', 470, 20, 13, '#e8c99a', 'center', '700');
  txt(ctx, fmt(s.timeLeft), 470, 46, 32, urgent ? '#ff7a5e' : '#fff6e3', 'center', '800', 'ui-monospace, monospace');
  // rise meter, big
  txt(ctx, `MOTHER RISE ${Math.floor(s.rise)}%`, 700, 20, 15, '#ffd166', 'center', '800');
  ctx.fillStyle = 'rgba(255,255,255,.18)'; rr(ctx, 590, 34, 220, 18, 9); ctx.fill();
  ctx.fillStyle = s.rise >= 100 ? '#7ed957' : '#ffb03a'; rr(ctx, 590, 34, 220 * Math.min(1, s.rise / 100), 18, 9); ctx.fill();
  if (s.overproof > 1) {
    txt(ctx, `⚠ OVERPROOF ${Math.floor(s.overproof)}%`, 700, 58, 12, '#ff7a5e', 'center', '800');
  }
  // 3 locks
  LOCKS.forEach((lock, i) => {
    const x = 920 + i * 118, open = s.locks[lock.id];
    ctx.fillStyle = open ? '#2e5d2a' : '#5d2a20'; rr(ctx, x, 8, 108, 48, 10); ctx.fill();
    txt(ctx, open ? '🔓 OPEN' : '🔒 LOCKED', x + 54, 24, 15, open ? '#a8e88a' : '#ffb09a', 'center', '800');
    txt(ctx, ['cabinet dial', 'pantry keypad', 'door chain'][i], x + 54, 44, 12, '#e8c99a', 'center', '600');
  });
}

export function drawInventory(ctx, s) {
  ctx.fillStyle = '#2e1c0e'; ctx.fillRect(0, 640, W, 80);
  txt(ctx, '🎒 INVENTORY', 16, 664, 15, '#ffd166', 'left', '800');
  txt(ctx, 'H hint · P pause · R restart', 16, 694, 12, '#c9a877', 'left', '600');
  if (s.inventory.length === 0) txt(ctx, '(empty — open the cabinet dial at 24°C)', 180, 680, 16, '#c9a877', 'left', '600');
  s.inventory.forEach((id, i) => {
    const item = ITEMS.find(it => it.id === id);
    const x = 176 + i * 132;
    ctx.fillStyle = '#4a3018'; rr(ctx, x, 650, 122, 60, 10); ctx.fill();
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 2; rr(ctx, x, 650, 122, 60, 10); ctx.stroke();
    txt(ctx, item?.icon ?? '•', x + 26, 680, 28, '#fff', 'center');
    txt(ctx, item?.name ?? id, x + 76, 680, 15, '#fff6e3', 'center', '700');
  });
  txt(ctx, `clues ${s.cluesFound.size}/9`, 1248, 664, 14, '#e8c99a', 'right', '700');
  txt(ctx, `score ${s.score || ''}`, 1248, 692, 12, '#c9a877', 'right', '600');
}

export function drawMessage(ctx, s) {
  if (!s.message) return;
  ctx.fillStyle = 'rgba(46,28,14,.92)'; rr(ctx, 150, 596, 980, 40, 12); ctx.fill();
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 2; rr(ctx, 150, 596, 980, 40, 12); ctx.stroke();
  txt(ctx, s.message, 640, 617, 17, '#fff6e3', 'center', '600');
}

export function drawRoom(ctx, s, t) {
  drawRoomBase(ctx, s, t);
  drawChalkboard(ctx); drawClock(ctx, s); drawOven(ctx, s, t);
  drawShelves(ctx, s); drawWindow(ctx, s, t); drawCabinet(ctx, s);
  drawRecipeAndScale(ctx); drawPantry(ctx, s); drawDoor(ctx, s, false);
  drawTableAndMother(ctx, s, t);
  // hover highlight
  if (s.hover && s.screen === 'room') {
    const h = HOTSPOTS.find(x => x.id === s.hover);
    if (h) {
      ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 3; ctx.setLineDash([8, 5]);
      rr(ctx, h.x, h.y, h.w, h.h, 10); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(46,28,14,.92)';
      const label = h.label; ctx.font = '700 15px Georgia, serif';
      const tw = ctx.measureText(label).width + 22;
      rr(ctx, Math.min(W - tw - 8, Math.max(8, h.x + h.w / 2 - tw / 2)), Math.max(70, h.y - 34), tw, 28, 8); ctx.fill();
      txt(ctx, label, Math.min(W - tw - 8, Math.max(8, h.x + h.w / 2 - tw / 2)) + tw / 2, Math.max(70, h.y - 34) + 14, 15, '#ffd166', 'center', '700');
    }
  }
  drawHUD(ctx, s); drawMessage(ctx, s); drawInventory(ctx, s);
}
