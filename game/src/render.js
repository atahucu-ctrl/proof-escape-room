// Canvas rendering for PROOF v3: a cinematic dawn bakery in one frame.
// Painterly gradients, oven fire glow on the left, a dawn light shaft
// from the window, Mother's jar huge and glowing centre frame, the
// chained door leaking apricot light on the right, cat silhouette on
// the sill. Almost no labels in the scene — only three lock chips and
// the big recipe card carry text; everything else is light and shape.
// World coords are 1280x720. Portrait phones get the room across the
// top with big message/inventory bars beneath it.
import { HOTSPOTS, itemById } from './data.js';
import { chainSteps } from './state.js';
import { endingById } from './endings.js';

const INK = '#f7ead2', DIM = '#c9b48f', GOLD = '#ffb26b', BRASS = '#e8b34b';
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function fill(c, x, y, w, h, r, style) { rr(c, x, y, w, h, r); c.fillStyle = style; c.fill(); }
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function glow(c, x, y, r, color, alpha) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.globalAlpha = alpha; c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
function text(c, str, x, y, size, color = INK, align = 'left', weight = '600', font = 'Georgia, serif') {
  c.fillStyle = color; c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, y);
}
function chip(c, x, y, label, open) {
  const w = c.measureText(label).width + 34;
  c.font = '700 13px system-ui, sans-serif';
  const ww = c.measureText(label).width + 36;
  fill(c, x, y, ww, 26, 13, open ? 'rgba(46,90,52,0.92)' : 'rgba(20,12,34,0.88)');
  c.strokeStyle = open ? '#8fe3a0' : BRASS; c.lineWidth = 1.5; rr(c, x, y, ww, 26, 13); c.stroke();
  text(c, `${open ? '✓' : '🔒'} ${label}`, x + ww / 2, y + 14, 13, open ? '#c9ffd2' : '#ffd98a', 'center', '700', 'system-ui, sans-serif');
  return w;
}

// ---------- the room ----------
function drawRoom(c, s, t) {
  const v = s.variant;
  // walls: deep indigo warming toward dawn on the right
  c.fillStyle = grad(c, 0, 0, 1280, 720, [[0, '#1b1233'], [0.45, '#2a1a3e'], [0.78, '#4a2545'], [1, '#6b3049']]);
  c.fillRect(0, 0, 1280, 720);
  // wall planks / plaster bands
  c.save(); c.globalAlpha = 0.16; c.fillStyle = '#000';
  for (let y = 120; y < 620; y += 64) c.fillRect(0, y, 1280, 3);
  c.restore();
  // floor
  c.fillStyle = grad(c, 0, 600, 0, 720, [[0, '#3a2135'], [1, '#170d20']]);
  c.fillRect(0, 600, 1280, 120);
  c.save(); c.strokeStyle = 'rgba(255,178,107,0.13)'; c.lineWidth = 2;
  for (let i = 0; i <= 10; i++) { c.beginPath(); c.moveTo(i * 128, 720); c.lineTo(640 + (i - 5) * 90, 600); c.stroke(); }
  c.restore();

  // dawn window + cat silhouette
  glow(c, 998, 176, 300, '#ff9d5c', 0.5);
  fill(c, 910, 78, 176, 196, 10, grad(c, 0, 78, 0, 274, [[0, '#3b2a63'], [0.55, '#b45a6e'], [1, '#ffb26b']]));
  c.save(); c.beginPath(); rr(c, 910, 78, 176, 196, 10); c.clip();
  c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(1032, 252, 34, 0, 7); c.fill(); // rising sun
  c.fillStyle = 'rgba(27,18,51,0.85)';
  c.beginPath(); c.moveTo(910, 274); c.lineTo(960, 226); c.lineTo(1010, 252); c.lineTo(1052, 222); c.lineTo(1086, 246); c.lineTo(1086, 274); c.closePath(); c.fill(); // rooftops
  c.restore();
  c.strokeStyle = '#120a20'; c.lineWidth = 8; rr(c, 910, 78, 176, 196, 10); c.stroke();
  c.beginPath(); c.moveTo(998, 78); c.lineTo(998, 274); c.moveTo(910, 176); c.lineTo(1086, 176); c.stroke();
  drawCat(c, 1018, 268, 1, s.inventory.includes('cat-friend'));
  // light shaft from window across Mother
  c.save(); c.globalAlpha = 0.20; c.fillStyle = grad(c, 1086, 120, 480, 560, [[0, '#ffd98a'], [1, 'rgba(255,217,138,0)']]);
  c.beginPath(); c.moveTo(920, 96); c.lineTo(1080, 150); c.lineTo(760, 620); c.lineTo(430, 560); c.closePath(); c.fill(); c.restore();

  // chalkboard
  fill(c, 24, 96, 196, 104, 8, '#1e2b26');
  c.strokeStyle = '#6b4a2f'; c.lineWidth = 6; rr(c, 24, 96, 196, 104, 8); c.stroke();
  text(c, 'HOT = FAST RISE', 122, 126, 17, '#e8f0e2', 'center', '600', '"Comic Sans MS", cursive');
  text(c, 'too hot, too long', 122, 152, 15, '#bcd2b4', 'center', '400', '"Comic Sans MS", cursive');
  text(c, '= COLLAPSE', 122, 178, 17, '#ffb2a0', 'center', '600', '"Comic Sans MS", cursive');

  // brick oven, fire glow left
  glow(c, 130, 430, 320, '#ff7a33', s.oven === 0 ? 0.35 : s.oven === 1 ? 0.6 : 0.9);
  fill(c, 24, 232, 216, 318, 26, grad(c, 24, 232, 240, 550, [[0, '#5a3040'], [1, '#331c2c']]));
  c.save(); c.globalAlpha = 0.35; c.strokeStyle = '#1c0f1c'; c.lineWidth = 3;
  for (let y = 268; y < 550; y += 36) { c.beginPath(); c.moveTo(24, y); c.lineTo(240, y); c.stroke(); }
  for (let x = 60; x < 240; x += 44) { c.beginPath(); c.moveTo(x, 232); c.lineTo(x, 550); c.stroke(); }
  c.restore();
  // oven mouth arch with fire
  c.beginPath(); c.moveTo(66, 474); c.lineTo(66, 412); c.arc(130, 412, 64, Math.PI, 0); c.lineTo(194, 474); c.closePath();
  c.fillStyle = grad(c, 0, 348, 0, 474, [[0, '#1a0a10'], [1, s.oven ? '#7a2c10' : '#2a1410']]); c.fill();
  if (s.oven > 0) {
    for (let i = 0; i < 7; i++) {
      const fx = 86 + i * 15, fh = (26 + 18 * Math.sin(t * 6 + i * 1.7)) * (s.oven === 2 ? 1.5 : 1);
      c.fillStyle = i % 2 ? '#ffb26b' : '#ff7a33';
      c.beginPath(); c.moveTo(fx - 9, 470); c.quadraticCurveTo(fx, 470 - fh, fx + 9, 470); c.closePath(); c.fill();
    }
    glow(c, 130, 440, 120, '#ffb26b', 0.7);
  } else {
    c.fillStyle = '#ff8a4d';
    for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(92 + i * 16, 462, 4 + (i % 3), 0, 7); c.fill(); }
  }
  text(c, s.oven === 0 ? 'embers' : s.oven === 1 ? 'WARM' : 'HOT!', 130, 268, 15, s.oven === 2 ? '#ff9d7a' : DIM, 'center', '700', 'system-ui, sans-serif');
  // steam pipe + valve
  c.strokeStyle = '#8a6a4a'; c.lineWidth = 12;
  c.beginPath(); c.moveTo(240, 300); c.lineTo(261, 300); c.lineTo(261, 210); c.stroke();
  c.strokeStyle = s.vented ? '#7a8a7a' : '#d84f35'; c.lineWidth = 7;
  c.beginPath(); c.arc(261, 205, 24, 0, 7); c.stroke();
  for (let i = 0; i < 3; i++) {
    const a = t * (s.vented ? 0.2 : 0) + i * Math.PI * 2 / 3;
    c.beginPath(); c.moveTo(261, 205); c.lineTo(261 + 24 * Math.cos(a), 205 + 24 * Math.sin(a)); c.stroke();
  }
  if (!s.vented) for (let i = 0; i < 5; i++) {
    const p = ((t * 0.5 + i / 5) % 1);
    c.save(); c.globalAlpha = 0.5 * (1 - p); c.fillStyle = '#e8e2f2';
    c.beginPath(); c.arc(261 + Math.sin(p * 9 + i) * 14, 180 - p * 70, 7 + p * 15, 0, 7); c.fill(); c.restore();
  }

  // coat hooks + apron, clock, bells, radio, lamp
  c.fillStyle = '#e8dcc2'; c.beginPath();
  c.moveTo(258, 110); c.lineTo(302, 110); c.lineTo(314, 196); c.lineTo(246, 196); c.closePath(); c.fill();
  c.fillStyle = 'rgba(90,48,64,0.5)'; c.fillRect(258, 150, 44, 8);
  glow(c, 665, 92, 90, '#ffd98a', 0.55);
  fill(c, 652, 66, 26, 40, 8, '#ffca7a'); c.fillStyle = '#5a3a20'; c.fillRect(646, 104, 38, 6);
  // clock
  c.fillStyle = '#f2e4c4'; c.beginPath(); c.arc(384, 128, 44, 0, 7); c.fill();
  c.strokeStyle = '#5a3a20'; c.lineWidth = 7; c.stroke();
  const mins = 360 - Math.max(0, s.dawnLeft) / 540 * 90; // 4:30 -> 6:00
  const ha = (mins / 60 % 12) / 12 * Math.PI * 2 - Math.PI / 2;
  const ma = (mins % 60) / 60 * Math.PI * 2 - Math.PI / 2;
  c.strokeStyle = '#2a1a2e'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(384, 128); c.lineTo(384 + 24 * Math.cos(ha), 128 + 24 * Math.sin(ha)); c.stroke();
  c.lineWidth = 3; c.beginPath(); c.moveTo(384, 128); c.lineTo(384 + 36 * Math.cos(ma), 128 + 36 * Math.sin(ma)); c.stroke();
  // bells
  ['low', 'mid', 'high'].forEach((b, i) => {
    const x = 462 + i * 50, lit = s.chimeProgress > i && !s.chimeDone;
    glow(c, x, 118, 42, '#e8b34b', lit || s.chimeDone ? 0.7 : 0.25);
    c.fillStyle = grad(c, x - 20, 92, x + 20, 146, [[0, '#f4cf7d'], [1, '#9a6a24']]);
    c.beginPath(); c.moveTo(x - 20, 140); c.quadraticCurveTo(x - 16, 100, x, 94);
    c.quadraticCurveTo(x + 16, 100, x + 20, 140); c.closePath(); c.fill();
    c.beginPath(); c.arc(x, 146, 6, 0, 7); c.fillStyle = '#6b4a18'; c.fill();
    text(c, b.toUpperCase(), x, 164, 11, DIM, 'center', '700', 'system-ui, sans-serif');
  });
  // radio
  fill(c, 596, 92, 96, 70, 12, grad(c, 596, 92, 692, 162, [[0, '#6b3a2a'], [1, '#3d2018']]));
  c.fillStyle = s.radioHeard ? '#ffd98a' : '#c9a86a';
  c.beginPath(); c.arc(622, 127, 17, 0, 7); c.fill();
  c.strokeStyle = '#2a160e'; c.lineWidth = 3;
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(606, 127 + i * 7); c.lineTo(638, 127 + i * 7); c.stroke(); }
  fill(c, 646, 104, 38, 20, 4, '#1c1020');
  text(c, s.radioHeard ? v.radioFreq.toFixed(1) : '~~~', 665, 115, 14, '#ffb26b', 'center', '700', 'monospace');
  text(c, `${v.radioFreq.toFixed(1)} FM`, 644, 146, 13, '#ffd98a', 'center', '700', 'system-ui, sans-serif');
  c.strokeStyle = '#c9b48f'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(680, 92); c.lineTo(716, 44); c.stroke();

  // shelves with loaves + jam
  c.fillStyle = '#4a2c20'; c.fillRect(700, 182, 186, 10); c.fillRect(700, 252, 196, 10);
  for (let i = 0; i < 4; i++) drawLoaf(c, 722 + i * 42, 166, 34, i === 2 && !s.inventory.includes('loaf'));
  drawLoaf(c, 818, 138, 62, true); // the seeded loaf, bigger
  ['#a03a5a', '#d8843a', '#7a2c4a', '#c95a3a'].forEach((col, i) => {
    fill(c, 714 + i * 34, 206, 26, 42, 7, col);
    c.fillStyle = '#e8dcc2'; c.fillRect(714 + i * 34, 200, 26, 9);
  });
  // honey pot
  fill(c, 848, 208, 40, 44, 10, s.chimeDone ? '#8a5a20' : '#d8942e');
  text(c, '🍯', 868, 230, 22, INK, 'center');
  // herbs
  c.strokeStyle = '#4a7a4a'; c.lineWidth = 4;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(892 + i * 8, 96); c.quadraticCurveTo(886 + i * 10, 150, 892 + i * 8, 200); c.stroke(); }

  // proofing cabinet + dial + thermometer note
  fill(c, 300, 300, 148, 240, 14, grad(c, 300, 300, 448, 540, [[0, '#3d2c50'], [1, '#241832']]));
  c.strokeStyle = s.locks.dial ? '#8fe3a0' : BRASS; c.lineWidth = 3; rr(c, 300, 300, 148, 240, 14); c.stroke();
  if (s.locks.dial) {
    c.fillStyle = 'rgba(255,217,138,0.20)'; c.fillRect(312, 400, 124, 128);
    text(c, '🌾 🥛', 374, 448, 30, INK, 'center');
    text(c, '🧂 💧', 374, 492, 30, INK, 'center');
  } else {
    c.fillStyle = 'rgba(10,6,20,0.55)'; c.fillRect(312, 400, 124, 128);
    text(c, 'wheat · water', 374, 448, 15, DIM, 'center', '600', 'system-ui, sans-serif');
    text(c, 'salt · milk', 374, 474, 15, DIM, 'center', '600', 'system-ui, sans-serif');
  }
  // dial
  c.fillStyle = '#f2e4c4'; c.beginPath(); c.arc(374, 358, 40, 0, 7); c.fill();
  c.strokeStyle = BRASS; c.lineWidth = 6; c.stroke();
  for (let dgr = 10; dgr <= 40; dgr += 5) {
    const a = Math.PI * 0.75 + (dgr - 10) / 30 * Math.PI * 1.5;
    text(c, String(dgr), 374 + 30 * Math.cos(a), 358 + 30 * Math.sin(a), 11, '#5a3a20', 'center', '700', 'system-ui, sans-serif');
  }
  const da = Math.PI * 0.75 + (s.dialValue - 10) / 30 * Math.PI * 1.5;
  c.strokeStyle = '#c23a2a'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(374, 358); c.lineTo(374 + 32 * Math.cos(da), 358 + 32 * Math.sin(da)); c.stroke();
  chip(c, 298, 266, 'LOCK 1 · DIAL', s.locks.dial);
  // thermometer note
  c.save(); c.translate(269, 356); c.rotate(-0.04);
  fill(c, -25, -54, 50, 108, 4, '#f7ead2');
  text(c, '🌡', 0, -32, 22, INK, 'center');
  text(c, `${v.noteTemp}°C`, 0, 2, 19, '#8a2c1e', 'center', '800', 'system-ui, sans-serif');
  text(c, s.calibrated ? `dial ${v.dialTemp}°` : 'calibrate!', 0, 30, 12, '#5a4632', 'center', '700', 'system-ui, sans-serif');
  c.restore();

  // recipe card — the one big readable clue
  glow(c, 564, 329, 190, '#ffd98a', 0.35);
  c.save(); c.translate(564, 329); c.rotate(-0.015);
  fill(c, -102, -71, 204, 142, 8, grad(c, 0, -71, 0, 71, [[0, '#fdf3da'], [1, '#ecd9ae']]));
  c.strokeStyle = '#a8845a'; c.lineWidth = 3; rr(c, -102, -71, 204, 142, 8); c.stroke();
  c.fillStyle = '#c23a2a'; c.beginPath(); c.arc(0, -62, 7, 0, 7); c.fill();
  text(c, 'RECIPE', 0, -42, 19, '#6b3a1e', 'center', '800', 'Georgia, serif');
  text(c, `${v.flour} flour   ·   ${v.water} water`, 0, -12, 21, '#3d2812', 'center', '700', 'Georgia, serif');
  text(c, `${v.starter} starter   ·   ${v.salt} salt`, 0, 18, 21, '#3d2812', 'center', '700', 'Georgia, serif');
  text(c, 'first digits, in order…', 0, 50, 15, '#8a6a44', 'center', '400', '"Comic Sans MS", cursive');
  c.restore();

  // brass scale
  c.strokeStyle = BRASS; c.lineWidth = 6;
  c.beginPath(); c.moveTo(743, 300); c.lineTo(743, 384); c.moveTo(692, 318); c.lineTo(794, 318); c.stroke();
  c.fillStyle = BRASS;
  c.beginPath(); c.arc(743, 296, 10, 0, 7); c.fill();
  for (const px of [692, 794]) {
    c.lineWidth = 3; c.beginPath();
    c.moveTo(px, 318); c.lineTo(px - 26, 356); c.moveTo(px, 318); c.lineTo(px + 26, 356); c.stroke();
    c.beginPath(); c.arc(px, 356, 28, 0.15 * Math.PI, 0.85 * Math.PI); c.fill();
  }
  text(c, `${s.scaleGrams}g`, 743, 402, 17, '#ffd98a', 'center', '800', 'system-ui, sans-serif');
  // salt cellar, teapot, butter dish, poppy jar
  text(c, '🧂', 841, 350, 30, INK, 'center');
  text(c, '🫖', 834, 428, 34, INK, 'center');
  text(c, '🧈', 894, 350, 28, INK, 'center');
  fill(c, 872, 268, 34, 44, 8, '#2e2438'); text(c, '⚫', 889, 290, 16, INK, 'center');

  // table
  c.fillStyle = grad(c, 0, 600, 0, 640, [[0, '#5a3a28'], [1, '#331e14']]);
  c.fillRect(420, 604, 470, 20);
  c.fillRect(448, 624, 18, 40); c.fillRect(844, 624, 18, 40);

  // mixing bowl + proofing basket
  c.fillStyle = '#7a4a6e'; c.beginPath(); c.arc(501, 512, 48, 0.05 * Math.PI, 0.95 * Math.PI); c.fill();
  c.fillStyle = s.inventory.includes('feed-mix') ? '#e8cf9e' : '#4a2c44';
  c.beginPath(); c.ellipse(501, 512, 48, 12, 0, 0, 7); c.fill();
  // basket
  const bst = s.basket.state;
  fill(c, 452, 566, 92, 48, 12, '#a87a48');
  c.strokeStyle = 'rgba(60,36,16,0.6)'; c.lineWidth = 3;
  for (let x = 464; x < 544; x += 14) { c.beginPath(); c.moveTo(x, 566); c.lineTo(x, 614); c.stroke(); }
  if (bst !== 'empty') {
    const dome = bst === 'resting' ? 8 + s.basket.t : bst === 'domed' ? 30 : 20;
    c.fillStyle = bst === 'sour' ? '#c9b478' : '#f0d9a4';
    c.beginPath(); c.ellipse(498, 568, 42, Math.min(34, dome), 0, Math.PI, 0); c.fill();
    text(c, bst === 'resting' ? `proofing ${Math.max(0, Math.ceil(15 - s.basket.t))}s` : bst === 'domed' ? 'DOMED ✓' : 'SOUR!',
      498, 540, 14, bst === 'domed' ? '#8fe3a0' : '#ffd98a', 'center', '800', 'system-ui, sans-serif');
  }

  drawMother(c, s, t);

  // loaf tin, jug, candle, oat sack, seed bowl, rolling pin
  fill(c, 752, 428, 80, 40, 6, '#6e5a6e'); drawLoaf(c, 792, 424, 58, false);
  text(c, '🏺', 831, 536, 40, INK, 'center');
  glow(c, 771, 556, 60, '#ffb26b', 0.6);
  fill(c, 762, 556, 18, 38, 4, '#f2e4c4');
  c.fillStyle = '#ffb26b'; c.beginPath(); c.ellipse(771, 546 + Math.sin(t * 9) * 2, 6, 12, 0, 0, 7); c.fill();
  fill(c, 852, 452, 46, 52, 10, '#8a6e4e'); text(c, 'oats', 875, 480, 13, '#f2e4c4', 'center', '700', 'system-ui, sans-serif');
  c.fillStyle = '#5a7a8a'; c.beginPath(); c.ellipse(596, 632, 40, 12, 0, 0, 7); c.fill();
  fill(c, 742, 614, 140, 20, 10, '#c9a06a');

  // ice bucket, stool, sink, ledger, sacks, pump
  fill(c, 240, 486, 68, 64, 8, '#4a6e8a');
  c.fillStyle = '#dff2ff';
  for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(256 + i * 13, 486, 9, 0, 7); c.fill(); }
  text(c, '🧊 0°C', 274, 522, 16, '#dff2ff', 'center', '800', 'system-ui, sans-serif');
  fill(c, 320, 576, 50, 12, 4, '#6b4a2f'); c.fillStyle = '#6b4a2f'; c.fillRect(328, 588, 8, 36); c.fillRect(354, 588, 8, 36);
  fill(c, 374, 570, 68, 44, 8, '#5a6e7a'); c.strokeStyle = '#c9d4da'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(408, 570); c.lineTo(408, 548); c.lineTo(428, 548); c.stroke();
  fill(c, 388, 474, 56, 38, 4, '#7a2c3a'); text(c, '📖', 416, 493, 22, INK, 'center');
  fill(c, 252, 566, 42, 50, 10, '#cbb894');
  text(c, '💧', 264, 438, 26, INK, 'center');

  // flour mill + mouse hole
  fill(c, 118, 496, 104, 100, 12, grad(c, 118, 496, 222, 596, [[0, '#6e4a30'], [1, '#402818']]));
  c.fillStyle = '#8a8a92'; c.beginPath(); c.arc(170, 542, 30, 0, 7); c.fill();
  c.strokeStyle = '#5a5a62'; c.lineWidth = 4; c.beginPath(); c.arc(170, 542, 30, 0, 7); c.stroke();
  if (s.inventory.includes('crank-handle') || s.millTurns > 0 || s.inventory.includes('flour')) {
    const a = s.millTurns * 2.1;
    c.strokeStyle = BRASS; c.lineWidth = 7;
    c.beginPath(); c.moveTo(218, 514); c.lineTo(218 + 26 * Math.cos(a), 514 + 26 * Math.sin(a)); c.stroke();
    c.fillStyle = '#a85a2e'; c.beginPath(); c.arc(218 + 30 * Math.cos(a), 514 + 30 * Math.sin(a), 9, 0, 7); c.fill();
  } else text(c, 'no crank', 170, 584, 13, '#ffb2a0', 'center', '700', 'system-ui, sans-serif');
  if (s.inventory.includes('flour')) text(c, '🍚 flour!', 170, 486, 16, '#fff3da', 'center', '800', 'system-ui, sans-serif');
  // mouse hole
  c.fillStyle = '#0d0716'; c.beginPath(); c.arc(66, 592, 32, Math.PI, 0); c.fillRect(34, 592, 64, 8); c.fill();
  if (s.mouseStage === 0) { c.fillStyle = '#9a8aa8'; c.beginPath(); c.ellipse(66, 582, 13, 9, 0, 0, 7); c.fill();
    c.beginPath(); c.arc(55, 574, 6, 0, 7); c.arc(77, 574, 6, 0, 7); c.fill();
    c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(61, 580, 2.4, 0, 7); c.arc(71, 580, 2.4, 0, 7); c.fill(); }
  text(c, 'crumb→crank', 64, 536, 12, DIM, 'center', '600', '"Comic Sans MS", cursive');

  // pantry + keypad
  fill(c, 906, 306, 158, 310, 12, grad(c, 906, 306, 1064, 616, [[0, '#2e4a44'], [1, '#182c28']]));
  c.strokeStyle = s.locks.keypad ? '#8fe3a0' : BRASS; c.lineWidth = 3; rr(c, 906, 306, 158, 310, 12); c.stroke();
  if (s.locks.keypad) { c.fillStyle='rgba(255,217,138,0.25)'; c.fillRect(920,398,88,5); c.fillRect(920,452,88,5); text(c,'🌻',938,376,26,INK,'center'); text(c,'🌿',972,376,26,INK,'center'); text(c,'🧈',938,430,26,INK,'center'); text(c,'🐟',972,430,26,INK,'center'); }
  else { text(c, 'seeds · rye · oats', 985, 372, 16, '#bcd2c4', 'center', '600', 'system-ui, sans-serif');
         text(c, 'butter · fish', 985, 400, 16, '#bcd2c4', 'center', '600', 'system-ui, sans-serif'); }
  fill(c, 1006, 404, 54, 90, 8, '#101828');
  c.fillStyle = s.locks.keypad ? '#8fe3a0' : '#ffb26b';
  for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++) {
    c.beginPath(); c.arc(1019 + col * 14, 424 + r * 17, 4.5, 0, 7); c.fill();
  }
  chip(c, 904, 272, 'LOCK 2 · KEYPAD', s.locks.keypad);
  text(c, '🥛', 932, 560, 30, INK, 'center');
  c.fillStyle = '#7a5a8a'; c.beginPath(); c.ellipse(956, 612, 42, 13, 0, 0, 7); c.fill();
  text(c, 'milk first', 956, 590, 13, DIM, 'center', '600', '"Comic Sans MS", cursive');

  drawDoor(c, s, t);

  // dust motes in the shaft
  c.save(); c.fillStyle = '#ffe9bd';
  for (let i = 0; i < 36; i++) {
    const px = 480 + ((i * 173 + t * 14) % 560), py = 140 + ((i * 97 + t * 7) % 440);
    c.globalAlpha = 0.12 + 0.2 * Math.abs(Math.sin(t + i));
    c.beginPath(); c.arc(px, py, 1.8, 0, 7); c.fill();
  }
  c.restore();
  // vignette
  const vg = c.createRadialGradient(640, 360, 340, 640, 360, 820);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(5,2,12,0.62)');
  c.fillStyle = vg; c.fillRect(0, 0, 1280, 720);

  if (s.hover) {
    const h = HOTSPOTS.find(x => x.id === s.hover);
    if (h) {
      c.strokeStyle = 'rgba(255,217,138,0.85)'; c.lineWidth = 2.5;
      rr(c, h.x, h.y, h.w, h.h, 12); c.stroke();
      c.font = '700 15px system-ui, sans-serif';
      const w = c.measureText(h.label).width + 24;
      fill(c, Math.min(1268 - w, Math.max(12, h.x + h.w / 2 - w / 2)), Math.max(70, h.y - 38), w, 30, 15, 'rgba(16,9,28,0.92)');
      text(c, h.label, Math.min(1268 - w, Math.max(12, h.x + h.w / 2 - w / 2)) + w / 2, Math.max(70, h.y - 38) + 16, 15, '#ffd98a', 'center', '700', 'system-ui, sans-serif');
    }
  }
}

function drawLoaf(c, x, y, w, seeded) {
  c.fillStyle = grad(c, x - w / 2, y - w / 3, x + w / 2, y + w / 4, [[0, '#e8a85a'], [1, '#9a5a26']]);
  c.beginPath(); c.ellipse(x, y, w / 2, w / 3.2, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,240,210,0.8)'; c.lineWidth = 2.5;
  for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x + i * w / 4 - 6, y - w / 5); c.lineTo(x + i * w / 4 + 6, y - w / 9); c.stroke(); }
  if (seeded) { c.fillStyle = '#5a3a1a'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(x - w / 3 + (i * 37) % (w * 0.66), y - w / 6 + (i * 13) % 12, 2.2, 0, 7); c.fill(); } }
}

function drawCat(c, x, y, scale, friend) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  c.fillStyle = '#140b20';
  c.beginPath(); c.ellipse(0, -18, 26, 30, 0, 0, 7); c.fill();          // body
  c.beginPath(); c.arc(0, -56, 19, 0, 7); c.fill();                     // head
  c.beginPath(); c.moveTo(-17, -66); c.lineTo(-20, -88); c.lineTo(-4, -72); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(17, -66); c.lineTo(20, -88); c.lineTo(4, -72); c.closePath(); c.fill();
  c.strokeStyle = '#140b20'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(22, -8); c.quadraticCurveTo(52, -14, 48, -52); c.stroke(); // tail
  c.fillStyle = '#ffd98a';
  c.beginPath(); c.ellipse(-7, -58, 3.4, 4.6, 0, 0, 7); c.ellipse(7, -58, 3.4, 4.6, 0, 0, 7); c.fill();
  if (friend) text(c, '♥', 30, -80, 20, '#ff9db0', 'center');
  c.restore();
}

function drawMother(c, s, t) {
  const x = 540, y = 372, w = 196, h = 238, cx = x + w / 2;
  glow(c, cx, y + 130, 260, '#ffb26b', 0.55 + 0.12 * Math.sin(t * 2));
  // jar body
  c.save();
  c.beginPath();
  c.moveTo(x + 22, y + 26); c.quadraticCurveTo(x, y + 60, x + 6, y + h - 30);
  c.quadraticCurveTo(x + 10, y + h, x + 44, y + h);
  c.lineTo(x + w - 44, y + h); c.quadraticCurveTo(x + w - 10, y + h, x + w - 6, y + h - 30);
  c.quadraticCurveTo(x + w, y + 60, x + w - 22, y + 26); c.closePath();
  c.clip();
  c.fillStyle = 'rgba(190,220,235,0.16)'; c.fillRect(x, y, w, h);
  // dough level: unfed sits low, fed climbs with rise
  const level = s.fed ? 0.34 + 0.58 * (s.rise / 100) : 0.34;
  const topY = y + h - level * (h - 40);
  c.fillStyle = grad(c, 0, topY, 0, y + h, [[0, '#f6dfae'], [0.5, '#e8c88e'], [1, '#c49a5e']]);
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, topY + 16);
  for (let i = 0; i <= 8; i++) c.quadraticCurveTo(x + (i + 0.5) * w / 8, topY - 12 - 8 * Math.sin(t * 1.6 + i * 1.9), x + (i + 1) * w / 8, topY + 10);
  c.lineTo(x + w, y + h); c.closePath(); c.fill();
  // bubbles
  c.fillStyle = 'rgba(255,246,220,0.75)';
  for (let i = 0; i < 26; i++) {
    const bx = x + 18 + ((i * 61) % (w - 36));
    const by = topY + 18 + ((i * 47 + (s.fed ? t * 9 : t * 2)) % Math.max(30, (y + h - topY - 30)));
    c.beginPath(); c.arc(bx, by, 2.5 + (i % 4), 0, 7); c.fill();
  }
  // the brass key, sunk or surfaced
  const keyY = s.keySurfaced ? topY - 6 : y + h - 42 - (s.fed ? s.rise * 0.5 : 0);
  if (!s.doorUnlocked && !s.inventory.includes('brass-key')) {
    glow(c, cx + 34, keyY, 44, '#ffd98a', 0.85);
    c.save(); c.translate(cx + 34, keyY); c.rotate(-0.5);
    c.strokeStyle = '#f4cf7d'; c.lineWidth = 7;
    c.beginPath(); c.arc(-16, 0, 12, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(-4, 0); c.lineTo(34, 0); c.stroke();
    c.lineWidth = 6; c.beginPath(); c.moveTo(24, 0); c.lineTo(24, 13); c.moveTo(34, 0); c.lineTo(34, 16); c.stroke();
    c.restore();
  }
  // glass highlight
  c.fillStyle = 'rgba(255,255,255,0.20)';
  c.beginPath(); c.ellipse(x + 38, y + 110, 13, 78, 0.12, 0, 7); c.fill();
  c.restore();
  // rim + cloth lid pushed aside
  c.strokeStyle = 'rgba(220,238,248,0.75)'; c.lineWidth = 5;
  c.beginPath(); c.ellipse(cx, y + 26, w / 2 - 20, 15, 0, 0, 7); c.stroke();
  fill(c, x + w - 58, y - 6, 64, 26, 10, '#b45a6e');
  text(c, 'MOTHER', cx, y + h - 26, 21, '#5a3a16', 'center', '800', 'Georgia, serif');
  if (s.keySurfaced && !s.doorUnlocked && !s.inventory.includes('brass-key'))
    text(c, '🗝 the key!', cx - 128, y + 60, 19, '#ffe9a8', 'center', '800', 'system-ui, sans-serif');
}

function drawDoor(c, s, t) {
  const open = s.doorUnlocked && s.ending;
  glow(c, 1176, 380, 260, '#ffb26b', open ? 0.95 : 0.4);
  if (open) {
    fill(c, 1092, 138, 168, 478, 8, grad(c, 0, 138, 0, 616, [[0, '#7a4a7e'], [0.55, '#e8846a'], [1, '#ffd98a']]));
    c.fillStyle = '#fff3da'; c.beginPath(); c.arc(1176, 520, 52, 0, 7); c.fill();
    c.save(); c.globalAlpha = 0.35; c.fillStyle = '#ffd98a';
    c.beginPath(); c.moveTo(1092, 200); c.lineTo(1260, 300); c.lineTo(1260, 616); c.lineTo(760, 616); c.closePath(); c.fill(); c.restore();
    drawCat(c, 1130, 616, 0.9, true);
    drawLoaf(c, 1218, 552, 62, true);
  } else {
    fill(c, 1092, 138, 168, 478, 8, grad(c, 1092, 138, 1260, 616, [[0, '#4a2e3e'], [1, '#2a1826']]));
    c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 4;
    for (let x = 1124; x < 1260; x += 34) { c.beginPath(); c.moveTo(x, 138); c.lineTo(x, 616); c.stroke(); }
    // dawn crack
    c.save(); c.globalAlpha = 0.9; c.fillStyle = '#ffd98a';
    c.fillRect(1252, 150, 5, 454); c.fillRect(1100, 608, 152, 5); c.restore();
    glow(c, 1254, 380, 90, '#ffb26b', 0.7);
    if (!s.doorUnlocked) {
      // chain
      c.strokeStyle = '#9aa2ae'; c.lineWidth = 7;
      c.beginPath(); c.moveTo(1096, 330); c.quadraticCurveTo(1176, 400, 1256, 330); c.stroke();
      c.beginPath(); c.moveTo(1096, 430); c.quadraticCurveTo(1176, 370, 1256, 430); c.stroke();
      c.strokeStyle = 'rgba(20,20,28,0.6)'; c.lineWidth = 2;
      for (let i = 0; i <= 10; i++) { const px = 1104 + i * 15; c.beginPath(); c.arc(px, 352 + Math.sin(i / 10 * Math.PI) * 34, 8, 0, 7); c.stroke(); }
      // padlock
      fill(c, 1144, 392, 64, 56, 10, grad(c, 1144, 392, 1208, 448, [[0, '#f4cf7d'], [1, '#9a6a24']]));
      c.strokeStyle = '#c9ccd4'; c.lineWidth = 9;
      c.beginPath(); c.arc(1176, 392, 22, Math.PI, 0); c.stroke();
      c.fillStyle = '#3d2812'; c.beginPath(); c.arc(1176, 416, 8, 0, 7); c.fill(); c.fillRect(1172, 416, 8, 16);
    } else {
      text(c, 'unlocked —', 1176, 380, 19, '#ffd98a', 'center', '700', 'Georgia, serif');
      text(c, 'click to step out', 1176, 410, 19, '#ffd98a', 'center', '700', 'Georgia, serif');
    }
  }
  c.strokeStyle = '#170d20'; c.lineWidth = 8; rr(c, 1092, 138, 168, 478, 8); c.stroke();
  chip(c, 1092, 104, 'LOCK 3 · CHAIN', s.doorUnlocked);
  // broom
  c.strokeStyle = '#a87a48'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(1078, 300); c.lineTo(1066, 500); c.stroke();
  c.fillStyle = '#c9a85e'; c.beginPath(); c.moveTo(1050, 540); c.lineTo(1084, 540); c.lineTo(1072, 496); c.lineTo(1062, 496); c.closePath(); c.fill();
}

// ---------- HUD / inventory / message (world coords) ----------
function drawHUD(c, s) {
  fill(c, 0, 0, 1280, 62, 0, 'rgba(12,7,24,0.88)');
  text(c, '🍞 PROOF', 20, 32, 27, '#ffd98a', 'left', '800', 'Georgia, serif');
  text(c, 'feed the starter, the dough lifts the key', 168, 33, 15, DIM, 'left', '400', 'Georgia, serif');
  const mm = Math.floor(Math.max(0, s.dawnLeft) / 60), ss = Math.floor(Math.max(0, s.dawnLeft) % 60);
  text(c, `🌅 dawn ${mm}:${String(ss).padStart(2, '0')}`, 800, 32, 20, s.dawnLeft < 90 ? '#ff9d7a' : '#ffd98a', 'center', '800', 'system-ui, sans-serif');
  // rise meter
  text(c, 'rise', 912, 20, 12, DIM, 'left', '700', 'system-ui, sans-serif');
  fill(c, 912, 30, 130, 14, 7, 'rgba(255,255,255,0.14)');
  if (s.rise > 0) fill(c, 912, 30, 130 * Math.min(1, s.rise / 100), 14, 7, grad(c, 912, 0, 1042, 0, [[0, '#e8a85a'], [1, '#ffd98a']]));
  text(c, `${Math.floor(s.rise)}%`, 1052, 38, 15, '#ffd98a', 'left', '800', 'system-ui, sans-serif');
  text(c, `seed ${s.seed}`, 1262, 32, 14, DIM, 'right', '600', 'system-ui, sans-serif');
  // chain tracker
  const steps = chainSteps(s);
  fill(c, 0, 62, 1280, 30, 0, 'rgba(12,7,24,0.72)');
  const sw = 1280 / steps.length;
  steps.forEach((st, i) => {
    const x = i * sw + sw / 2;
    c.fillStyle = st.done ? '#8fe3a0' : 'rgba(255,255,255,0.22)';
    c.beginPath(); c.arc(x - sw / 2 + 16, 77, 7, 0, 7); c.fill();
    if (st.done) text(c, '✓', x - sw / 2 + 16, 78, 10, '#12351a', 'center', '900', 'system-ui, sans-serif');
    text(c, st.label, x + 9, 78, 11.5, st.done ? '#c9ffd2' : '#9a8ab0', 'center', st.done ? '700' : '500', 'system-ui, sans-serif');
  });
}

function drawInventory(c, s, x, y, w, slotH = 56) {
  fill(c, x, y, w, slotH + 8, 0, 'rgba(12,7,24,0.90)');
  text(c, '🎒', x + 26, y + slotH / 2 + 4, 24, INK, 'center');
  const slots = w < 700 ? 7 : 11;
  const items = s.inventory.slice(0, slots);
  const slotW = Math.min(104, (w - 60) / slots);
  for (let i = 0; i < slots; i++) {
    const sx = x + 52 + i * slotW;
    fill(c, sx, y + 6, slotW - 6, slotH - 4, 10, items[i] ? 'rgba(255,217,138,0.16)' : 'rgba(255,255,255,0.05)');
    if (items[i]) {
      const it = itemById(items[i]);
      text(c, it?.icon ?? '•', sx + (slotW - 6) / 2, y + 24, 24, INK, 'center');
      text(c, (it?.name ?? items[i]).slice(0, Math.max(5, Math.floor(slotW / 7))), sx + (slotW - 6) / 2, y + slotH - 8, 10.5, '#ffd98a', 'center', '600', 'system-ui, sans-serif');
    }
  }
}

function drawMessage(c, s, x, y, w) {
  fill(c, x, y, w, 40, 12, 'rgba(16,9,28,0.88)');
  c.strokeStyle = 'rgba(255,217,138,0.35)'; c.lineWidth = 1.5; rr(c, x, y, w, 40, 12); c.stroke();
  c.font = '600 16.5px Georgia, serif';
  if (c.measureText(s.message).width <= w - 36) {
    text(c, s.message, x + 18, y + 21, 16.5, INK, 'left', '600', 'Georgia, serif');
  } else {
    const words = s.message.split(' '); let line = '', ly = y + 15;
    for (const wd of words) {
      if (c.measureText(line + wd).width > w - 36 && ly < y + 34) { text(c, line, x + 18, ly, 15.5, INK, 'left', '600', 'Georgia, serif'); ly += 19; line = ''; }
      line += wd + ' ';
    }
    text(c, line.trim(), x + 18, ly, 15.5, INK, 'left', '600', 'Georgia, serif');
  }
}

// ---------- panels ----------
export function panelButtons(s) {
  const B = [];
  const add = (id, x, y, w, h, label) => B.push({ id, x, y, w, h, label });
  if (s.screen === 'dial') {
    add('dial-5', 76, 430, 64, 52, '−5'); add('dial-1', 148, 430, 64, 52, '−1');
    add('dial+1', 220, 430, 64, 52, '+1'); add('dial+5', 292, 430, 64, 52, '+5');
    add('dial-set', 76, 494, 280, 54, 'SET DIAL');
    add('close', 372, 128, 44, 44, '✕');
  } else if (s.screen === 'keypad') {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    keys.forEach((k, i) => add(`key-${k}`, 916 + (i % 3) * 92, 330 + Math.floor(i / 3) * 72, 80, 60, k));
    add('close', 1172, 128, 44, 44, '✕');
  } else if (s.screen === 'scale') {
    add('scale-5', 876, 430, 64, 52, '−5g'); add('scale-1', 948, 430, 64, 52, '−1g');
    add('scale+1', 1020, 430, 64, 52, '+1g'); add('scale+5', 1092, 430, 64, 52, '+5g');
    add('scale-check', 876, 494, 280, 54, 'WEIGH');
    add('close', 1172, 128, 44, 44, '✕');
  } else if (s.screen === 'radio') {
    add('radio-10', 76, 430, 64, 52, '−1.0'); add('radio-1', 148, 430, 64, 52, '−0.1');
    add('radio+1', 220, 430, 64, 52, '+0.1'); add('radio+10', 292, 430, 64, 52, '+1.0');
    add('close', 372, 128, 44, 44, '✕');
  } else if (s.screen === 'journal') {
    add('close', 1052, 108, 44, 44, '✕');
  }
  return B;
}

function drawPanel(c, s, t) {
  const v = s.variant;
  const panel = (x, y, w, h, title) => {
    fill(c, x, y, w, h, 18, 'rgba(18,11,32,0.94)');
    c.strokeStyle = BRASS; c.lineWidth = 2.5; rr(c, x, y, w, h, 18); c.stroke();
    text(c, title, x + w / 2, y + 36, 24, '#ffd98a', 'center', '800', 'Georgia, serif');
  };
  if (s.screen === 'dial') {
    panel(52, 116, 380, 452, '🔒 LOCK 1 · DIAL');
    text(c, `note ${v.noteTemp}°C ${s.calibrated ? `+ offset ${v.calibOffset}° = dial ${v.dialTemp}°C` : '· calibrate in ice first'}`, 242, 176, 17, DIM, 'center', '600', 'system-ui, sans-serif');
    text(c, s.vented ? 'steam vented ✓' : '⚠ vent the steam valve first', 242, 204, 16, s.vented ? '#8fe3a0' : '#ff9d7a', 'center', '700', 'system-ui, sans-serif');
    c.fillStyle = '#f2e4c4'; c.beginPath(); c.arc(242, 308, 76, 0, 7); c.fill();
    c.strokeStyle = BRASS; c.lineWidth = 8; c.stroke();
    for (let dgr = 10; dgr <= 40; dgr += 5) {
      const a = Math.PI * 0.75 + (dgr - 10) / 30 * Math.PI * 1.5;
      text(c, String(dgr), 242 + 58 * Math.cos(a), 308 + 58 * Math.sin(a), 16, '#5a3a20', 'center', '700', 'system-ui, sans-serif');
    }
    const da = Math.PI * 0.75 + (s.dialValue - 10) / 30 * Math.PI * 1.5;
    c.strokeStyle = '#c23a2a'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(242, 308); c.lineTo(242 + 62 * Math.cos(da), 308 + 62 * Math.sin(da)); c.stroke();
    text(c, `${s.dialValue}°C`, 242, 404, 30, '#ffd98a', 'center', '800', 'system-ui, sans-serif');
  } else if (s.screen === 'keypad') {
    panel(892, 116, 340, 512, '🔒 LOCK 2 · KEYPAD');
    text(c, `recipe: ${v.flour} · ${v.water} · ${v.starter} · ${v.salt}`, 1062, 176, 19, DIM, 'center', '600', 'Georgia, serif');
    text(c, 'first digits, in order', 1062, 204, 16, DIM, 'center', '400', '"Comic Sans MS", cursive');
    fill(c, 916, 232, 292, 66, 12, '#101828');
    text(c, (s.keypadEntry + '····').slice(0, 4).split('').join(' '), 1062, 266, 40, '#ffb26b', 'center', '800', 'monospace');
  } else if (s.screen === 'scale') {
    panel(852, 116, 380, 452, '⚖ BRASS SCALE');
    text(c, `recipe wants exactly ${v.salt}g of salt`, 1042, 176, 18, DIM, 'center', '600', 'system-ui, sans-serif');
    text(c, `${s.scaleGrams}g`, 1042, 300, 84, '#ffd98a', 'center', '800', 'Georgia, serif');
    fill(c, 912, 362, 260, 18, 9, 'rgba(255,255,255,0.14)');
    fill(c, 912, 362, 260 * Math.min(1, s.scaleGrams / 30), 18, 9, s.scaleGrams === v.salt ? '#8fe3a0' : '#ffb26b');
    text(c, s.scaleGrams < v.salt ? 'too light…' : s.scaleGrams > v.salt ? 'too heavy…' : 'exact ✓', 1042, 404, 18, DIM, 'center', '700', 'system-ui, sans-serif');
  } else if (s.screen === 'radio') {
    panel(52, 116, 380, 452, '📻 DAWN RADIO');
    text(c, `card: "broadcast at ${v.radioFreq.toFixed(1)} FM"`, 242, 176, 18, DIM, 'center', '600', 'Georgia, serif');
    text(c, `${s.radioFreq.toFixed(1)}`, 242, 280, 84, s.radioHeard ? '#8fe3a0' : '#ffd98a', 'center', '800', 'monospace');
    text(c, 'FM', 242, 336, 22, DIM, 'center', '700', 'system-ui, sans-serif');
    // static bars / waveform
    for (let i = 0; i < 28; i++) {
      const hgt = s.radioHeard ? 14 + 26 * Math.abs(Math.sin(t * 3 + i * 0.7)) : 6 + 30 * Math.abs(Math.sin(i * 12.9898 + Math.floor(t * 8)));
      fill(c, 92 + i * 11, 404 - hgt / 2, 6, hgt, 3, s.radioHeard ? '#8fe3a0' : '#8a7aa8');
    }
    if (s.radioHeard) text(c, `♪ ${v.chime.join(' – ')} ♪`, 242, 448 - 24, 19, '#c9ffd2', 'center', '700', 'system-ui, sans-serif');
  } else if (s.screen === 'journal') {
    panel(180, 96, 920, 500, '📓 CLUE JOURNAL');
    const steps = chainSteps(s);
    text(c, steps.map(st => `${st.done ? '✓' : '○'} ${st.label}`).join('   '), 640, 168, 15, DIM, 'center', '600', 'system-ui, sans-serif');
    const clues = [...s.cluesFound];
    if (!clues.length) text(c, 'No clues yet — click the room. Everything is in plain sight.', 640, 240, 18, INK, 'center');
    clues.slice(0, 14).forEach((id, i) => {
      text(c, `• ${id.replace(/-/g, ' ')}`, 240 + (i % 2) * 440, 214 + Math.floor(i / 2) * 40, 17, INK, 'left', '600', 'Georgia, serif');
    });
    text(c, `achievements ${s.achievements.size} · clues ${s.cluesFound.size}/20 · hints ${s.hintsUsed} · wrong ${s.wrongMoves}`, 640, 540, 16, DIM, 'center', '600', 'system-ui, sans-serif');
  }
  for (const b of panelButtons(s)) {
    fill(c, b.x, b.y, b.w, b.h, 12, b.id.endsWith('set') || b.id.endsWith('check') ? '#8a5a1e' : 'rgba(255,217,138,0.14)');
    c.strokeStyle = 'rgba(255,217,138,0.55)'; c.lineWidth = 1.5; rr(c, b.x, b.y, b.w, b.h, 12); c.stroke();
    text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.w > 100 ? 21 : 20, '#ffe9bd', 'center', '800', 'system-ui, sans-serif');
  }
}

function drawEnding(c, s) {
  const e = endingById(s.ending);
  if (!e) return;
  fill(c, 36, 428, 560, 176, 18, 'rgba(18,11,32,0.92)');
  c.strokeStyle = BRASS; c.lineWidth = 2.5; rr(c, 36, 428, 560, 176, 18); c.stroke();
  text(c, e.escaped ? '🌅 ' + e.name : '🌑 ' + e.name, 64, 466, 27, '#ffd98a', 'left', '800', 'Georgia, serif');
  // wrap ending text
  c.font = '400 17px Georgia, serif'; c.fillStyle = INK; c.textAlign = 'left';
  const words = e.text.split(' '); let line = '', ly = 502;
  for (const w of words) {
    if (c.measureText(line + w).width > 500) { c.fillText(line, 64, ly); ly += 25; line = ''; }
    line += w + ' ';
  }
  c.fillText(line, 64, ly);
  text(c, `score ${s.score} · grade ${s.grade} · clues ${s.cluesFound.size}/20 · achievements ${s.achievements.size}/13`, 64, 578, 16, DIM, 'left', '700', 'system-ui, sans-serif');
  text(c, 'R restart · N new seed', 568, 466, 15, '#ffd98a', 'right', '700', 'system-ui, sans-serif');
}

export function draw(c, s, t, W, H) {
  c.fillStyle = '#0d0716'; c.fillRect(0, 0, W, H);
  if (W >= H) {
    const scale = Math.min(W / 1280, H / 720);
    const ox = (W - 1280 * scale) / 2, oy = (H - 720 * scale) / 2;
    c.save(); c.translate(ox, oy); c.scale(scale, scale);
    drawRoom(c, s, t);
    drawHUD(c, s);
    drawMessage(c, s, 16, 604, 1248);
    drawInventory(c, s, 0, 650, 1280, 62);
    if (s.screen !== 'room' && s.screen !== 'ended') drawPanel(c, s, t);
    if (s.screen === 'ended') drawEnding(c, s);
    c.restore();
    return { scale, ox, oy };
  }
  // portrait: HUD, room across the top, big bars beneath
  const scale = W / 1280;
  const roomH = 720 * scale;
  c.save(); c.scale(scale, scale);
  drawRoom(c, s, t);
  drawHUD(c, s);
  if (s.screen !== 'room' && s.screen !== 'ended') drawPanel(c, s, t);
  if (s.screen === 'ended') drawEnding(c, s);
  c.restore();
  const y0 = roomH + 14;
  drawMessage(c, s, 12, y0, W - 24);
  drawInventory(c, s, 0, y0 + 54, W, 72);
  text(c, 'tap hotspots · J journal · H hint · drag-free portrait layout', W / 2, y0 + 156, 15, DIM, 'center', '600', 'system-ui, sans-serif');
  return { scale, ox: 0, oy: 0 };
}
