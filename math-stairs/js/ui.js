// 공통 UI: 도트 창 테두리, 도트 버튼, 디더링 덮개, 게이지 바
import { PAL } from './palette.js';
import { drawText, measureText } from './font.js';
import { drawSprite } from './sprites.js';

export function rect(ctx, x, y, w, h, c) { ctx.fillStyle = PAL[c] || c; ctx.fillRect(x, y, w, h); }

// 창 테두리 (모서리 4x4, 9-슬라이스를 코드로)
export function drawWindow(ctx, x, y, w, h, fill = 'W') {
  rect(ctx, x + 1, y + 1, w - 2, h - 2, fill);
  // 바깥 선
  rect(ctx, x + 1, y, w - 2, 1, 'K'); rect(ctx, x + 1, y + h - 1, w - 2, 1, 'K');
  rect(ctx, x, y + 1, 1, h - 2, 'K'); rect(ctx, x + w - 1, y + 1, 1, h - 2, 'K');
  // 밝은 안쪽 테두리 (위·왼쪽 W/L, 아래·오른쪽 G 그림자)
  rect(ctx, x + 1, y + 1, w - 2, 1, 'W'); rect(ctx, x + 1, y + 1, 1, h - 2, 'W');
  rect(ctx, x + 2, y + 2, w - 4, 1, 'L'); rect(ctx, x + 2, y + 2, 1, h - 4, 'L');
  rect(ctx, x + 1, y + h - 2, w - 2, 1, 'G'); rect(ctx, x + w - 2, y + 1, 1, h - 2, 'G');
  if (fill !== 'W') rect(ctx, x + 3, y + 3, w - 6, h - 6, fill);
}

// 도트 버튼. fill: B(오르기) / T(방향) / G(비활성) 등
export function drawButton(ctx, x, y, w, h, { fill = 'B', pressed = false, disabled = false, selected = false } = {}) {
  if (disabled) fill = 'G';
  const sh = pressed ? 1 : 2;
  const oy = pressed ? 1 : 0;
  // 그림자
  rect(ctx, x + 1, y + h - sh, w - 2, sh, 'K');
  const by = y + oy, bh = h - 2;
  rect(ctx, x + 1, by, w - 2, bh, 'K');
  rect(ctx, x, by + 1, w, bh - 2, 'K');
  rect(ctx, x + 1, by + 1, w - 2, bh - 2, fill);
  rect(ctx, x + 2, by + 1, w - 4, 1, selected ? 'Y' : 'L');
  if (selected) { rect(ctx, x + 1, by + 1, 1, bh - 2, 'Y'); rect(ctx, x + w - 2, by + 1, 1, bh - 2, 'Y'); rect(ctx, x + 2, by + bh - 2, w - 4, 1, 'Y'); }
  return oy;
}

// 버튼 객체: 판정 영역, 눌림 시간
export class Button {
  constructor(id, x, y, w, h, opt = {}) { Object.assign(this, { id, x, y, w, h, pressT: 0, disabled: false, ...opt }); }
  set(x, y, w, h) { this.x = x; this.y = y; this.w = w; this.h = h; return this; }
  hit(px, py, pad = 0) { return px >= this.x - pad && px < this.x + this.w + pad && py >= this.y - pad && py < this.y + this.h + pad; }
  press(t = 0.08) { this.pressT = t; }
  update(dt) { if (this.pressT > 0) this.pressT -= dt; }
  draw(ctx, label, opt = {}) {
    const oy = drawButton(ctx, this.x, this.y, this.w, this.h, { fill: this.fill || 'B', pressed: this.pressT > 0, disabled: this.disabled, ...opt });
    if (label != null) {
      const s = opt.scale || 1;
      const th = [...String(label)].some((c) => c >= '가' && c <= '힣') ? 12 : 7;
      drawText(ctx, label, this.x + this.w / 2, this.y + oy + Math.floor((this.h - 2 - th * s) / 2), { align: 'center', color: opt.color || 'W', scale: s, shadow: opt.shadow === false ? null : 'K' });
    }
  }
}

// 4x4 베이어 디더링 덮개. level 0..1 (1이면 전부 덮음)
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const patCache = new Map();
export function ditherPattern(ctx, level, color) {
  const n = Math.max(0, Math.min(16, Math.round(level * 16)));
  const key = n + color;
  let c = patCache.get(key);
  if (!c) {
    c = document.createElement('canvas'); c.width = 4; c.height = 4;
    const x = c.getContext('2d'); x.fillStyle = PAL[color] || color;
    for (let i = 0; i < 16; i++) if (BAYER[i] < n) x.fillRect(i % 4, (i / 4) | 0, 1, 1);
    patCache.set(key, c);
  }
  return ctx.createPattern(c, 'repeat');
}
export function dither(ctx, x, y, w, h, level, color = 'K') {
  if (level <= 0) return;
  ctx.fillStyle = ditherPattern(ctx, level, color);
  ctx.fillRect(x, y, w, h);
}

export function drawGaugeBar(ctx, x, y, w, h, value, blinkOn) {
  rect(ctx, x - 1, y - 1, w + 2, h + 2, 'K');
  rect(ctx, x, y, w, h, 'D');
  const c = value >= 50 ? 'N' : value >= 25 ? 'Y' : 'R';
  const fw = Math.round((w * value) / 100);
  if (!(value < 25 && !blinkOn)) {
    rect(ctx, x, y, fw, h, c);
    rect(ctx, x, y, fw, 1, 'W');
  }
  rect(ctx, x, y + h - 1, w, 1, 'K');
}

export function drawLives(ctx, x, y, left, max) {
  for (let i = 0; i < max; i++) drawSprite(ctx, i < left ? 'lifeOn' : 'lifeOff', x + i * 8, y);
}
export { measureText };
