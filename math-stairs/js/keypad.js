// 숫자 키패드와 객관식 버튼
import { Button, drawButton, rect } from './ui.js';
import { drawText } from './font.js';
import { drawSprite } from './sprites.js';
import { circlePx } from './effects.js';

const KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0', 'back'];

export class Keypad {
  constructor() {
    this.keys = KEYS.map((k) => new Button(k, 0, 0, 44, 20, { fill: k === 'back' ? 'O' : 'B' }));
    this.ok = new Button('ok', 0, 0, 140, 20, { fill: 'N' });
    this.holdKey = null; this.holdT = 0;
  }
  layout(x, top, kw = 44, kh = 20, gap = 4) {
    this.keys.forEach((b, i) => b.set(x + (i % 3) * (kw + gap), top + Math.floor(i / 3) * (kh + 3), kw, kh));
    return top + 4 * kh + 3 * 3;
  }
  hit(x, y) { for (const b of this.keys) if (b.hit(x, y, 1)) return b; return null; }
  update(dt) { for (const b of this.keys) b.update(dt); this.ok.update(dt); }
  draw(ctx) {
    for (const b of this.keys) {
      if (b.id === 'back') {
        const oy = drawButton(ctx, b.x, b.y, b.w, b.h, { fill: b.fill, pressed: b.pressT > 0 });
        drawText(ctx, '←', b.x + b.w / 2, b.y + oy + 5, { align: 'center', color: 'W', shadow: 'K' });
      } else b.draw(ctx, b.id, { color: 'W' });
    }
  }
}

export class Choices {
  constructor() { this.btns = [0, 1, 2, 3].map((i) => new Button('c' + i, 0, 0, 140, 20, { fill: 'W' })); this.sel = -1; }
  layout(x, top, h = 20) { this.btns.forEach((b, i) => b.set(x, top + i * (h + 3), 140, h)); return top + 4 * (h + 3) - 3; }
  hit(x, y) { return this.btns.findIndex((b) => b.hit(x, y, 1)); }
  update(dt) { for (const b of this.btns) b.update(dt); }
  draw(ctx) {
    this.btns.forEach((b, i) => {
      const sel = i === this.sel;
      const oy = drawButton(ctx, b.x, b.y, b.w, b.h, { fill: sel ? 'L' : 'W', pressed: b.pressT > 0, selected: sel });
      // 도트 원 안 숫자
      const cx = b.x + 10, cy = b.y + oy + 8;
      circlePx(ctx, cx, cy, 6, sel ? 'B' : 'K');
      drawText(ctx, String(i + 1), cx + 1, cy - 3, { align: 'center', color: sel ? 'B' : 'K' });
    });
  }
}
