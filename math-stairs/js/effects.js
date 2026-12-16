// 파티클(고정 풀), 원 링, 떠오르는 글자, 화면 흔들림
import { CONFIG } from './config.js';
import { PAL, PAL_KEYS } from './palette.js';
import { drawText } from './font.js';
import { drawSprite } from './sprites.js';

const pool = Array.from({ length: CONFIG.PARTICLE_POOL }, () => ({ on: false }));
const rings = Array.from({ length: 12 }, () => ({ on: false }));
const floats = Array.from({ length: 6 }, () => ({ on: false }));
export const fx = { shakeT: 0, shakeAmp: 0, ox: 0, oy: 0 };

function slot(arr) { for (const p of arr) if (!p.on) return p; return arr[0]; }

// world: true 면 월드 좌표(카메라 적용), false면 화면 좌표
export function particle(x, y, vx, vy, life, color, size = 1, kind = 'dot', gravity = 0, world = true) {
  const p = slot(pool);
  p.on = true; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.life = life; p.max = life; p.color = color; p.size = size; p.kind = kind; p.g = gravity; p.world = world;
}
export function dust(x, y) { for (let i = 0; i < 2; i++) particle(x + (i ? 3 : -3), y - 1, (i ? 12 : -12), -8, 0.25, 'M', 2); }
export function sweat(x, y) { particle(x, y, 0, 10, 0.3, 'L', 1, 'sweat'); particle(x + 10, y + 2, 0, 12, 0.3, 'L', 1, 'sweat'); }
export function confetti(x, y, n = 30, world = false) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = 30 + Math.random() * 70;
    particle(x, y, Math.cos(a) * s, Math.sin(a) * s - 40, 0.8 + Math.random() * 0.5, PAL_KEYS[(Math.random() * PAL_KEYS.length) | 0], Math.random() < 0.5 ? 1 : 2, 'dot', 120, world);
  }
}
export function comboStars(x, y) { for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; particle(x, y, Math.cos(a) * 40, Math.sin(a) * 40, 0.5, 'Y', 1, 'star', 0); } }
export function ring(x, y, delay = 0, world = true, r1 = 20) { const r = slot(rings); r.on = true; r.x = x; r.y = y; r.t = -delay; r.world = world; r.r1 = r1; }
export function floatText(text, x, y, scale = 1, color = 'Y') { const f = slot(floats); f.on = true; f.text = text; f.x = x; f.y = y; f.t = 0; f.scale = scale; f.color = color; }
export function shake(t = 0.25, amp = 2) { fx.shakeT = t; fx.shakeAmp = Math.min(2, amp); }
export function clearEffects() { for (const a of [pool, rings, floats]) for (const p of a) p.on = false; fx.shakeT = 0; }

export function updateEffects(dt) {
  for (const p of pool) if (p.on) { p.life -= dt; if (p.life <= 0) { p.on = false; continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  for (const r of rings) if (r.on) { r.t += dt; if (r.t > 0.5) r.on = false; }
  for (const f of floats) if (f.on) { f.t += dt; if (f.t > 0.8) f.on = false; }
  if (fx.shakeT > 0) { fx.shakeT -= dt; const a = fx.shakeAmp; fx.ox = Math.round((Math.random() * 2 - 1) * a); fx.oy = Math.round((Math.random() * 2 - 1) * a); }
  else { fx.ox = 0; fx.oy = 0; }
}

// 미드포인트 원 (1픽셀 테두리)
export function circlePx(ctx, cx, cy, r, color) {
  ctx.fillStyle = PAL[color] || color;
  let x = r, y = 0, err = 1 - r;
  cx = Math.round(cx); cy = Math.round(cy);
  while (x >= y) {
    const pts = [[x, y], [y, x], [-y, x], [-x, y], [-x, -y], [-y, -x], [y, -x], [x, -y]];
    for (const [a, b] of pts) ctx.fillRect(cx + a, cy + b, 1, 1);
    y++;
    if (err < 0) err += 2 * y + 1; else { x--; err += 2 * (y - x) + 1; }
  }
}

// cam: {x, y} → 월드 좌표를 화면으로 바꾸는 함수 toScreen
export function drawEffects(ctx, toScreen) {
  for (const p of pool) if (p.on) {
    const [sx, sy] = p.world && toScreen ? toScreen(p.x, p.y) : [p.x, p.y];
    if (p.kind === 'sweat') drawSprite(ctx, 'sweat', sx, sy);
    else if (p.kind === 'star') drawSprite(ctx, 'starTiny', sx - 1, sy - 1);
    else { ctx.fillStyle = PAL[p.color]; ctx.fillRect(Math.round(sx), Math.round(sy), p.size, p.size); }
  }
  for (const r of rings) if (r.on && r.t >= 0) {
    const k = r.t / 0.5;
    const [sx, sy] = r.world && toScreen ? toScreen(r.x, r.y) : [r.x, r.y];
    circlePx(ctx, sx, sy, Math.round(4 + (r.r1 - 4) * k), k < 0.33 ? 'Y' : k < 0.66 ? 'O' : 'P');
  }
  for (const f of floats) if (f.on) {
    drawText(ctx, f.text, f.x, Math.round(f.y - f.t * 25), { align: 'center', scale: f.scale, color: f.color, shadow: 'K' });
  }
}
