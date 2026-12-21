// Side panels and banners for PROOF v2 — never a modal over the room.
// Dial, keypad and scale open as a right-hand panel (bottom sheet on
// portrait) so Mother, the recipe and the locks stay in frame; the cover
// is the full room mid-game with a small start banner; the ending is a
// dawn door plus a results strip.
import { COUNTS, SLOGAN } from './data.js';
import { rr, txt, wrapText, labelPill, drawWorld, drawChrome, chromeLayout } from './render.js';
import { drawJournalPanel } from './journal.js';
import { endingById, endingSummary } from './endings.js';

// Panel geometry in screen space. Landscape: right rail. Portrait: sheet.
export function panelBox(viewW, viewH) {
  const L = chromeLayout(viewW, viewH);
  if (L.portrait) return { x: 10, y: viewH - L.invH - L.msgH - 372, w: viewW - 20, h: 364 };
  return { x: viewW - 448, y: L.hudH + 12, w: 432, h: viewH - L.hudH - L.msgH - L.invH - 24 };
}

export function panelButtons(screen, viewW, viewH) {
  const b = panelBox(viewW, viewH);
  const buttons = [];
  if (screen === 'keypad') {
    const bw = (b.w - 64) / 3, bh = 58;
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].forEach((d, i) => {
      buttons.push({ kind: 'keypad', digit: d, x: b.x + 24 + (i % 3) * (bw + 8), y: b.y + 196 + Math.floor(i / 3) * (bh + 8), w: bw, h: bh });
    });
  } else if (screen === 'dial') {
    const bw = (b.w - 64) / 3;
    buttons.push({ kind: 'dial', action: 'minus', label: '− 1°C', x: b.x + 24, y: b.y + b.h - 84, w: bw, h: 60 });
    buttons.push({ kind: 'dial', action: 'set', label: 'SET DIAL', x: b.x + 32 + bw, y: b.y + b.h - 84, w: bw, h: 60 });
    buttons.push({ kind: 'dial', action: 'plus', label: '+ 1°C', x: b.x + 40 + bw * 2, y: b.y + b.h - 84, w: bw, h: 60 });
  } else if (screen === 'scale') {
    const bw = (b.w - 72) / 4;
    [-5, -1, 1, 5].forEach((d, i) => {
      buttons.push({ kind: 'scale', delta: d, label: d > 0 ? `+${d}g` : `${d}g`, x: b.x + 24 + i * (bw + 8), y: b.y + b.h - 156, w: bw, h: 56 });
    });
    buttons.push({ kind: 'scale-check', label: '⚖ CHECK WEIGHT', x: b.x + 24, y: b.y + b.h - 88, w: b.w - 48, h: 62 });
  }
  buttons.push({ kind: 'close', label: '✕ close', x: b.x + b.w - 104, y: b.y + 14, w: 88, h: 36 });
  return buttons;
}

function panelShell(ctx, b, title, subtitle) {
  ctx.fillStyle = 'rgba(24,16,38,.97)'; rr(ctx, b.x, b.y, b.w, b.h, 18); ctx.fill();
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 3; rr(ctx, b.x, b.y, b.w, b.h, 18); ctx.stroke();
  txt(ctx, title, b.x + 24, b.y + 34, 24, '#ffd166', 'left', '800');
  if (subtitle) wrapText(ctx, subtitle, b.x + 24, b.y + 64, b.w - 48, 15, '#e8d5ff', 20);
  const close = { x: b.x + b.w - 104, y: b.y + 14, w: 88, h: 36 };
  ctx.fillStyle = '#33204a'; rr(ctx, close.x, close.y, close.w, close.h, 9); ctx.fill();
  txt(ctx, '✕ close', close.x + close.w / 2, close.y + 18, 14, '#fff3dc', 'center', '700');
}
function drawButtons(ctx, buttons) {
  for (const btn of buttons) {
    if (btn.kind === 'close') continue;
    const primary = btn.action === 'set' || btn.kind === 'scale-check';
    ctx.fillStyle = btn.digit === 'C' ? '#7a3226' : primary ? '#c96f3b' : '#4a3566';
    rr(ctx, btn.x, btn.y, btn.w, btn.h, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,.55)'; ctx.lineWidth = 2; rr(ctx, btn.x, btn.y, btn.w, btn.h, 12); ctx.stroke();
    txt(ctx, btn.digit ?? btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2, btn.digit ? 28 : 19, '#fff8ea', 'center', '800');
  }
}

// Cover = the full room, mid-game, no modal. Title lives in the HUD;
// a slim banner carries the pitch and the start prompt.
export function drawCover(ctx, s, t, view) {
  drawScene(ctx, s, t, view);
  const { w, h } = view;
  const L = chromeLayout(w, h);
  const bannerH = L.portrait ? 66 : 52;
  const bannerY = h - L.invH - bannerH - 6; // sits over the message bar, Mother stays visible
  ctx.fillStyle = '#181026'; rr(ctx, 12, bannerY, w - 24, bannerH, 14); ctx.fill();
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 3; rr(ctx, 12, bannerY, w - 24, bannerH, 14); ctx.stroke();
  const pulse = 1 + Math.sin(t * 3) * 0.02;
  ctx.save(); ctx.translate(w / 2, bannerY + (L.portrait ? 20 : 18)); ctx.scale(pulse, pulse);
  txt(ctx, L.portrait ? '▶ TAP TO START — PROOF' : `▶ CLICK TO START · PROOF — ${SLOGAN}`,
    0, 0, L.portrait ? 17 : 21, '#ffd166', 'center', '800');
  ctx.restore();
  txt(ctx, L.portrait
      ? `${COUNTS.rooms} room · ${COUNTS.locks} locks · ${COUNTS.hotspots} hotspots · ${COUNTS.clues} clues · ${COUNTS.endings} endings`
      : `${COUNTS.rooms} room · ${COUNTS.locks} locks · ${COUNTS.hotspots} hotspots · ${COUNTS.clues} clues · ${COUNTS.ingredients} ingredients · ${COUNTS.endings} endings · seed ${s.seed}`,
    w / 2, bannerY + (L.portrait ? 46 : 40), L.portrait ? 12 : 15, '#9fe8a8', 'center', '800');
}

export function drawDialPanel(ctx, s, t, view) {
  drawScene(ctx, s, t, view);
  const b = panelBox(view.w, view.h);
  const v = s.variant;
  panelShell(ctx, b, '🔒 CABINET DIAL',
    s.vented
      ? `Gauge vented and true. Thermometer note: "Mother proofs at ${v.dialTemp}°C. Not ${v.dialTemp - 1}. Not ${v.dialTemp + 1}."`
      : 'The needle trembles in steam — the gauge lies until the steam valve (above the oven) is vented.');
  const cx = b.x + b.w / 2, cy = b.y + 208, r = Math.min(96, b.w * 0.24);
  ctx.fillStyle = '#fff8ea'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#a8791f'; ctx.lineWidth = 8; ctx.stroke();
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 6;
    txt(ctx, String(10 + i * 5), cx + (r - 24) * Math.cos(a), cy + (r - 24) * Math.sin(a), 17, '#2a1830', 'center', '700');
  }
  const ta = Math.PI * 0.75 + (v.dialTemp - 10) / 30 * Math.PI * 1.5;
  ctx.strokeStyle = '#35b5a6'; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx + (r - 6) * Math.cos(ta), cy + (r - 6) * Math.sin(ta));
  ctx.lineTo(cx + (r + 8) * Math.cos(ta), cy + (r + 8) * Math.sin(ta));
  ctx.stroke();
  const shake = s.fx.shake > 0 ? Math.sin(t * 70) * 4 * s.fx.shake : 0;
  const na = Math.PI * 0.75 + (s.dialTemp - 10) / 30 * Math.PI * 1.5;
  ctx.strokeStyle = '#b03a2e'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + shake, cy); ctx.lineTo(cx + shake + (r - 30) * Math.cos(na), cy + (r - 30) * Math.sin(na)); ctx.stroke();
  ctx.fillStyle = '#2a1830'; ctx.beginPath(); ctx.arc(cx + shake, cy, 10, 0, 7); ctx.fill();
  txt(ctx, `${s.dialTemp}°C`, cx, cy + r + 30, 36, s.dialTemp === v.dialTemp ? '#7ed957' : '#ffd166', 'center', '800');
  txt(ctx, s.vented ? `target ${v.dialTemp}°C · ←/→ adjust · Enter sets` : '⚠ vent the steam valve first',
    cx, cy + r + 62, 15, s.vented ? '#cbb8e8' : '#ffb09a', 'center', '700');
  drawButtons(ctx, panelButtons('dial', view.w, view.h));
}

export function drawKeypadPanel(ctx, s, t, view) {
  drawScene(ctx, s, t, view);
  const v = s.variant;
  const L = chromeLayout(view.w, view.h);
  if (!L.portrait) {
    // Recipe card enlarged beside the keypad — clue and lock in one frame,
    // room still visible around both.
    ctx.save(); ctx.translate(200, 294); ctx.rotate(-0.03);
    ctx.fillStyle = 'rgba(10,6,20,.45)'; rr(ctx, -156, -164, 312, 340, 14); ctx.fill();
    ctx.fillStyle = '#fff8ea'; rr(ctx, -156, -172, 312, 340, 14); ctx.fill();
    ctx.strokeStyle = '#c96f3b'; ctx.lineWidth = 5; rr(ctx, -156, -172, 312, 340, 14); ctx.stroke();
    txt(ctx, "📌 MOTHER'S RECIPE", 0, -132, 23, '#9c4f24', 'center', '800');
    txt(ctx, `${v.flour}  flour`, 0, -76, 32, '#2a1830', 'center', '800');
    txt(ctx, `${v.water}  water`, 0, -28, 32, '#2a1830', 'center', '800');
    txt(ctx, `${v.starter}  starter`, 0, 20, 32, '#2a1830', 'center', '800');
    txt(ctx, `${v.salt}  salt`, 0, 68, 32, '#2a1830', 'center', '800');
    txt(ctx, 'first digit of each, in order…', 0, 118, 18, '#2e7d74', 'center', '800');
    ctx.restore();
  }
  const b = panelBox(view.w, view.h);
  panelShell(ctx, b, '🔒 PANTRY KEYPAD',
    L.portrait
      ? `Recipe in plain sight: ${v.flour} flour · ${v.water} water · ${v.starter} starter · ${v.salt} salt. First digit of each, in order.`
      : 'Four digits. The recipe card beside you is the code, in plain sight.');
  ctx.fillStyle = '#12351c'; rr(ctx, b.x + 24, b.y + 104, b.w - 48, 72, 12); ctx.fill();
  ctx.strokeStyle = '#35b5a6'; ctx.lineWidth = 2; rr(ctx, b.x + 24, b.y + 104, b.w - 48, 72, 12); ctx.stroke();
  const shake = s.fx.shake > 0 ? Math.sin(t * 70) * 5 * s.fx.shake : 0;
  txt(ctx, (s.keypadEntry + '····').slice(0, 4).split('').join(' '),
    b.x + b.w / 2 + shake, b.y + 141, 46, '#9fe8a8', 'center', '800', 'ui-monospace, monospace');
  drawButtons(ctx, panelButtons('keypad', view.w, view.h));
}

export function drawScalePanel(ctx, s, t, view) {
  drawScene(ctx, s, t, view);
  const b = panelBox(view.w, view.h);
  const v = s.variant;
  panelShell(ctx, b, '⚖ BRASS SCALE',
    `Weigh the salt exact. The recipe wants ${v.salt}g — too little sulks, too much stings. Exact salt steadies Mother.`);
  const cx = b.x + b.w / 2, cy = b.y + 196;
  const tilt = Math.max(-0.18, Math.min(0.18, (s.scaleGrams - v.salt) * 0.022));
  ctx.strokeStyle = '#a8791f'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy - 66); ctx.lineTo(cx, cy + 56); ctx.stroke();
  ctx.save(); ctx.translate(cx, cy - 52); ctx.rotate(tilt);
  ctx.beginPath(); ctx.moveTo(-118, 0); ctx.lineTo(118, 0); ctx.stroke();
  for (const px of [-118, 118]) {
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px - 38, 52); ctx.moveTo(px, 0); ctx.lineTo(px + 38, 52); ctx.stroke();
    ctx.fillStyle = '#d9a441'; ctx.beginPath(); ctx.ellipse(px, 58, 46, 13, 0, 0, Math.PI); ctx.fill();
  }
  ctx.restore();
  if (s.scaleGrams > 0) {
    const py = cy - 52 - Math.sin(tilt) * 118;
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(cx - 118, py + 46, 30, 11, 0, 0, 7); ctx.fill();
    txt(ctx, '🧂', cx - 118, py + 28, 24, '#fff', 'center');
  }
  txt(ctx, `${v.salt}g`, cx + 118, cy - 6, 22, '#ffd166', 'center', '800');
  ctx.fillStyle = '#4e3018'; rr(ctx, cx - 52, cy + 56, 104, 14, 5); ctx.fill();
  txt(ctx, `${s.scaleGrams}g`, cx, cy + 104, 44, s.scaleGrams === v.salt ? '#7ed957' : '#ffd166', 'center', '800');
  txt(ctx, s.scaleGrams === v.salt ? 'level… press CHECK' : s.scaleGrams < v.salt ? 'too little — add salt' : 'too much — tip some back',
    cx, cy + 136, 16, '#cbb8e8', 'center', '700');
  drawButtons(ctx, panelButtons('scale', view.w, view.h));
}

export function drawJournalScreen(ctx, s, t, view) {
  drawScene(ctx, s, t, view);
  const L = chromeLayout(view.w, view.h);
  const box = L.portrait
    ? { x: 10, y: L.hudH + 48, w: view.w - 20, h: view.h - L.hudH - L.invH - L.msgH - 58 }
    : { x: 56, y: L.hudH + 14, w: Math.min(820, view.w - 112), h: view.h - L.hudH - L.invH - L.msgH - 28 };
  drawJournalPanel(ctx, s, box, { rr, txt });
}

// Ending: dawn door open in the room itself + a results strip, no modal.
export function drawEnding(ctx, s, t, view) {
  const ending = endingById(s.ending);
  drawScene(ctx, s, t, view, { doorOpen: ending.escaped, dim: ending.escaped ? 0 : 0.38 });
  const { w, h } = view;
  const L = chromeLayout(w, h);
  const stripH = L.portrait ? 188 : 140;
  const stripW = L.portrait ? w - 24 : Math.min(w - 24, 856);
  const y = h - L.invH - L.msgH - stripH - 8;
  ctx.fillStyle = 'rgba(24,16,38,.94)'; rr(ctx, 12, y, stripW, stripH, 16); ctx.fill();
  ctx.strokeStyle = ending.escaped ? '#7ed957' : '#ff6b57'; ctx.lineWidth = 3; rr(ctx, 12, y, stripW, stripH, 16); ctx.stroke();
  const cx = 12 + stripW / 2;
  txt(ctx, `${ending.escaped ? '🌅' : '🍞'} ${ending.name.toUpperCase()}`,
    cx, y + 30, L.portrait ? 23 : 31, ending.escaped ? '#a8e88a' : '#ffb09a', 'center', '800');
  wrapText(ctx, ending.text, cx, y + (L.portrait ? 62 : 58), stripW - 56,
    L.portrait ? 15 : 17, '#fff3dc', 22, 'center');
  txt(ctx, endingSummary(s), cx, y + stripH - (L.portrait ? 62 : 42), L.portrait ? 13 : 16, '#cbb8e8', 'center', '700');
  txt(ctx, `SCORE ${s.score}   ·   GRADE ${s.grade}`,
    cx, y + stripH - (L.portrait ? 34 : 18), L.portrait ? 24 : 26, '#ffd166', 'center', '800');
  txt(ctx, 'R / tap = again · N = new seed', 12 + stripW - 14, y + stripH - 12, 11, '#9a86c8', 'right', '600');
}

export function drawPaused(ctx, s, t, view) {
  drawScene(ctx, s, t, view, { dim: 0.55 });
  labelPill(ctx, '⏸ PAUSED — Mother waits. Dawn, politely, also waits. P resumes.',
    view.w / 2, view.h / 2, view.h > view.w ? 14 : 22);
}

// Shared scene: world under the view transform, then screen-space chrome.
export function drawScene(ctx, s, t, view, { doorOpen = false, dim = 0 } = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#140c20'; ctx.fillRect(0, 0, view.w, view.h);
  ctx.save();
  ctx.translate(view.ox, view.oy);
  ctx.scale(view.scale, view.scale);
  drawWorld(ctx, s, t, { doorOpen });
  ctx.restore();
  if (dim > 0) { ctx.fillStyle = `rgba(14,8,26,${dim})`; ctx.fillRect(0, 0, view.w, view.h); }
  drawChrome(ctx, s, view.w, view.h, t);
}
