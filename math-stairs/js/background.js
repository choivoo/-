// 테마 배경 6종, 패럴랙스, 디더링 전환
import { CONFIG } from './config.js';
import { PAL } from './palette.js';
import { drawSprite } from './sprites.js';
import { drawText } from './font.js';
import { ditherPattern } from './ui.js';
import { captureMargin } from './screen.js';

export const THEMES = [
  { name: '운동장', bands: ['B', 'S', 'S', 'L'], deco: 'clouds', ground: true },
  { name: '높은 하늘', bands: ['B', 'B', 'S', 'S', 'L'], deco: 'birds' },
  { name: '노을', bands: ['D', 'P', 'O', 'O', 'Y'], deco: 'sunset' },
  { name: '밤하늘', bands: ['K', 'D', 'D', 'B'], deco: 'night' },
  { name: '우주', bands: ['K', 'K', 'K', 'D'], deco: 'space' },
  { name: '원주율 은하', bands: ['K', 'D', 'D', 'K'], deco: 'galaxy' },
];
export function themeIndexFor(floor) {
  let i = 0; CONFIG.THEMES.forEach((f, k) => { if (floor >= f) i = k; }); return i;
}

function hash(a, b) { let h = (a * 374761393 + b * 668265263) ^ 0x5bd1e995; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

let tmp = null;
export class Background {
  constructor(seed = 1) { this.seed = seed | 0; this.cur = 0; this.prev = -1; this.blend = 0; this.t = 0; }
  setFloor(floor, instant = false) {
    const i = themeIndexFor(floor);
    if (i !== this.cur) {
      if (instant) { this.cur = i; this.prev = -1; this.blend = 0; return; }
      this.prev = this.cur; this.cur = i; this.blend = CONFIG.THEME_BLEND;
    }
  }
  update(dt) { this.t += dt; if (this.blend > 0) this.blend = Math.max(0, this.blend - dt); }
  // camY: 카메라 월드 y (위로 갈수록 음수), groundY: 화면에서 월드 y=0 의 위치
  draw(ctx, W, H, camY, worldToScreenY) {
    drawTheme(ctx, THEMES[this.cur], W, H, camY, this.t, this.seed, worldToScreenY);
    if (this.blend > 0 && this.prev >= 0) {
      if (!tmp || tmp.width !== W || tmp.height !== H) { tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; }
      const x = tmp.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H);
      drawTheme(x, THEMES[this.prev], W, H, camY, this.t, this.seed, worldToScreenY);
      x.globalCompositeOperation = 'destination-in';
      x.fillStyle = ditherPattern(x, this.blend / CONFIG.THEME_BLEND, 'K'); x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'source-over';
      ctx.drawImage(tmp, 0, 0);
    }
    captureMargin({ canvas: bands(THEMES[this.cur], W, H) }); // 장식 없이 하늘 띠만 여백으로
  }
}

const bandCache = new Map();
function bands(th, W, H) {
  const key = th.name + W + 'x' + H;
  let c = bandCache.get(key);
  if (c) return c;
  c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const n = th.bands.length, bh = Math.ceil(H / n);
  th.bands.forEach((b, i) => { x.fillStyle = PAL[b]; x.fillRect(0, i * bh, W, bh); });
  // 띠 경계 4줄은 디더링으로 부드럽게(도트 단계 색만)
  for (let i = 1; i < n; i++) {
    if (th.bands[i] === th.bands[i - 1]) continue;
    x.fillStyle = ditherPattern(x, 0.5, th.bands[i]); x.fillRect(0, i * bh - 4, W, 2);
    x.fillStyle = ditherPattern(x, 0.25, th.bands[i]); x.fillRect(0, i * bh - 2, W, 2);
    x.fillStyle = ditherPattern(x, 0.25, th.bands[i - 1]); x.fillRect(0, i * bh, W, 2);
  }
  bandCache.set(key, c);
  return c;
}

// 패럴랙스 장식: f = 카메라 대비 속도 배율, slotH = 장식 하나가 차지하는 세로 간격
function layer(ctx, W, H, camY, f, slotH, salt, seed, fn) {
  const off = camY * f;
  const k0 = Math.floor((off - 20) / slotH), k1 = Math.floor((off + H + 20) / slotH);
  for (let k = k0; k <= k1; k++) {
    const r1 = hash(k + seed, salt), r2 = hash(k * 7 + seed, salt + 3);
    const y = k * slotH - off + Math.floor(r2 * slotH * 0.5);
    fn(Math.floor(r1 * (W + 20)) - 20, Math.round(y), r1, r2, k);
  }
}

function drawTheme(ctx, th, W, H, camY, t, seed, wy) {
  ctx.drawImage(bands(th, W, H), 0, 0);
  const cy = camY; // 위로 오를수록 camY가 작아진다 → 장식이 아래로 흐름
  switch (th.deco) {
    case 'clouds':
      layer(ctx, W, H, cy, 0.2, 90, 1, seed, (x, y) => drawSprite(ctx, 'cloudSmall', x, y));
      layer(ctx, W, H, cy, 0.5, 120, 2, seed, (x, y, r) => r < 0.6 && drawSprite(ctx, 'cloud', x, y));
      break;
    case 'birds':
      layer(ctx, W, H, cy, 0.2, 60, 3, seed, (x, y) => drawSprite(ctx, 'cloudSmall', x, y));
      layer(ctx, W, H, cy, 0.5, 70, 4, seed, (x, y) => drawSprite(ctx, 'cloud', x, y));
      layer(ctx, W, H, cy, 0.35, 110, 5, seed, (x, y, r) => {
        const bx = ((x + t * (10 + r * 10)) % (W + 30)) - 10; const fr = Math.floor(t * 4 + r * 4) % 2 ? 'birdA' : 'birdB';
        drawSprite(ctx, fr, bx, y); drawSprite(ctx, fr, bx + 9, y + 4); drawSprite(ctx, fr, bx - 8, y + 5);
      });
      break;
    case 'sunset':
      drawSprite(ctx, 'sun', W - 40, Math.round(H * 0.55));
      layer(ctx, W, H, cy, 0.2, 80, 6, seed, (x, y) => drawSprite(ctx, 'cloudSmall', x, y, false, 1, 'P'));
      layer(ctx, W, H, cy, 0.5, 120, 7, seed, (x, y) => drawSprite(ctx, 'cloud', x, y, false, 1, 'O'));
      break;
    case 'night':
      drawSprite(ctx, 'moon', 24, 40);
      layer(ctx, W, H, cy, 0.2, 18, 8, seed, (x, y, r) => twinkle(ctx, x, y, r, t));
      break;
    case 'space':
      layer(ctx, W, H, cy, 0.1, 10, 9, seed, (x, y, r) => { ctx.fillStyle = PAL[r < 0.5 ? 'W' : 'G']; ctx.fillRect(x, y, 1, 1); });
      layer(ctx, W, H, cy, 0.2, 16, 10, seed, (x, y, r) => twinkle(ctx, x, y, r, t));
      layer(ctx, W, H, cy, 0.5, 260, 11, seed, (x, y) => drawSprite(ctx, 'planet', x, y));
      break;
    case 'galaxy': {
      layer(ctx, W, H, cy, 0.1, 10, 12, seed, (x, y, r) => { ctx.fillStyle = PAL[r < 0.5 ? 'P' : 'G']; ctx.fillRect(x, y, 1, 1); });
      const cx = W / 2, cyy = H * 0.4;
      for (let i = 0; i < 18; i++) { // 원을 그리며 도는 별들
        const rr = 20 + (i % 3) * 18, a = t * (0.3 + (i % 3) * 0.1) + (i * Math.PI * 2) / 6;
        const sx = cx + Math.cos(a) * rr * 1.6, sy = cyy + Math.sin(a) * rr;
        drawSprite(ctx, (Math.floor(t * 2 + i) % 3) ? 'starB' : 'starA', sx - 2, sy - 2);
      }
      if (Math.floor(t * 1.5) % 3 !== 0) drawText(ctx, '3.14', cx, cyy - 3, { align: 'center', color: 'Y' });
      break;
    }
  }
  if (th.ground && wy) { // 운동장 바닥 (월드 y = 0 아래)
    const gy = Math.round(wy(4));
    if (gy < H) {
      ctx.fillStyle = PAL.C; ctx.fillRect(0, gy, W, 2);
      ctx.fillStyle = PAL.M; ctx.fillRect(0, gy + 2, W, H - gy);
      ctx.fillStyle = ditherPattern(ctx, 0.25, 'C'); ctx.fillRect(0, gy + 6, W, H - gy);
      drawSprite(ctx, 'goal', 6, gy - 14); drawSprite(ctx, 'goal', W - 30, gy - 14, true);
    }
  }
}
function twinkle(ctx, x, y, r, t) {
  if (r < 0.3) drawSprite(ctx, (Math.floor(t * 2 + r * 10) % 2) ? 'starA' : 'starB', x, y);
  else { ctx.fillStyle = PAL[r < 0.6 ? 'W' : 'L']; ctx.fillRect(x, y, 1, 1); }
}
