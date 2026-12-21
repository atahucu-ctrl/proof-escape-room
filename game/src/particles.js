// Atmosphere particles for PROOF v2: flour dust in the lamplight, steam from
// the oven and Mother's jar, bubbles in the dough, dawn motes at the door.
// Positions are pure functions of time (seeded offsets), so screenshot frames
// are deterministic and no particle state needs saving.
import { mulberry32 } from './data.js';

const rng = mulberry32(20261222);
const MOTES = Array.from({ length: 70 }, () => ({
  x: rng() * 1280, y: 70 + rng() * 560, r: 0.8 + rng() * 2.2,
  drift: 4 + rng() * 10, phase: rng() * Math.PI * 2,
}));
const STEAM = Array.from({ length: 26 }, () => ({
  off: rng() * 90 - 45, speed: 22 + rng() * 26, phase: rng(), r: 6 + rng() * 13,
}));

export function drawFlourDust(ctx, t) {
  ctx.save();
  for (const m of MOTES) {
    const x = m.x + Math.sin(t * 0.24 + m.phase) * m.drift;
    const y = m.y + Math.cos(t * 0.17 + m.phase * 1.7) * 7;
    const a = 0.10 + 0.14 * (0.5 + 0.5 * Math.sin(t * 0.8 + m.phase));
    ctx.fillStyle = `rgba(255,238,200,${a.toFixed(3)})`;
    ctx.beginPath(); ctx.arc(x, y, m.r, 0, 7); ctx.fill();
  }
  ctx.restore();
}

// Steam column rising from (x, y); strength 0..1 (oven heat / Mother fed).
export function drawSteam(ctx, x, y, t, strength = 1) {
  if (strength <= 0.02) return;
  ctx.save();
  for (const p of STEAM) {
    const cycle = ((t * p.speed / 130) + p.phase) % 1;
    const py = y - cycle * 130;
    const px = x + p.off * (0.4 + cycle) + Math.sin(t * 1.4 + p.phase * 9) * 8;
    const a = (1 - cycle) * 0.16 * strength;
    ctx.fillStyle = `rgba(230,235,255,${a.toFixed(3)})`;
    ctx.beginPath(); ctx.arc(px, py, p.r * (0.6 + cycle), 0, 7); ctx.fill();
  }
  ctx.restore();
}

// Bubbles inside Mother's dough body, clipped by the caller to the jar.
export function drawDoughBubbles(ctx, jar, doughTop, t, fed) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  const speed = fed ? 1 : 0.25;
  for (let i = 0; i < 26; i++) {
    const bx = jar.x + 24 + ((i * 53 + Math.floor(t * speed * (6 + i % 5))) % (jar.w - 48));
    const span = Math.max(20, jar.y + jar.h - 24 - doughTop - 18);
    const by = doughTop + 18 + ((i * 37 + Math.floor(t * speed * (10 + i % 7))) % span);
    ctx.beginPath(); ctx.arc(bx, by, 2 + (i % 4), 0, 7); ctx.fill();
  }
  ctx.restore();
}

// Warm glow pool (lamp, oven mouth, dawn door).
export function drawGlow(ctx, x, y, radius, color, alpha = 0.35) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color.replace('A', String(alpha)));
  g.addColorStop(1, color.replace('A', '0'));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, 7); ctx.fill();
}

// Soft contact shadow under an object.
export function drawShadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(10,6,20,.38)';
  ctx.beginPath(); ctx.ellipse(x, y, w / 2, Math.max(6, w * 0.07), 0, 0, 7); ctx.fill();
}
