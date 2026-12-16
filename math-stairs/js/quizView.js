// 문제 그림 (도트 스타일)
import { PAL } from './palette.js';
import { circlePx } from './effects.js';
import { drawText, measureText } from './font.js';
import { drawSprite } from './sprites.js';

const FILL = 'Y', LINE = 'K', BG = 'W';
function px(ctx, x, y, c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
function hline(ctx, x0, x1, y, c, dashed = false) {
  ctx.fillStyle = PAL[c];
  for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) if (!dashed || (x - x0) % 3 !== 2) ctx.fillRect(x, y, 1, 1);
}
function vline(ctx, x, y0, y1, c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, Math.min(y0, y1), 1, Math.abs(y1 - y0) + 1); }
// 스캔라인 채우기 (조건 함수로 반원·1/4원 처리)
function fillDisc(ctx, cx, cy, r, c, keep = () => true) {
  ctx.fillStyle = PAL[c];
  for (let dy = -r; dy <= r; dy++) {
    const hw = Math.floor(Math.sqrt(r * r - dy * dy) + 0.5);
    for (let dx = -hw; dx <= hw; dx++) if (keep(dx, dy)) ctx.fillRect(cx + dx, cy + dy, 1, 1);
  }
}
function label(ctx, s, x, y, align = 'center', color = 'B') {
  const w = measureText(s);
  const lx = align === 'center' ? x - w / 2 : x;
  ctx.fillStyle = PAL.W; ctx.fillRect(Math.round(lx) - 1, y - 1, w + 2, 9);
  drawText(ctx, s, Math.round(lx), y, { color });
}
function centerDot(ctx, cx, cy) { ctx.fillStyle = PAL.R; ctx.fillRect(cx - 1, cy - 1, 2, 2); }

export function drawFigure(ctx, fig, x, y, size, t = 0) {
  if (!fig) return;
  const cx = Math.round(x + size / 2), cy = Math.round(y + size / 2);
  const R = Math.max(8, Math.min(36, Math.floor(size / 2) - 6));
  switch (fig.kind) {
    case 'think': {
      const f = Math.floor(t * 2) % 2 ? 'compyThinkB' : 'compyThinkA';
      const s = size >= 40 ? 2 : 1;
      drawSprite(ctx, f, cx - 8 * s, cy - 8 * s, false, s);
      break;
    }
    case 'circle': {
      const ccy = fig.circ ? cy + 3 : cy;
      fillDisc(ctx, cx, ccy, R, fig.fill ? FILL : BG);
      circlePx(ctx, cx, ccy, R, LINE);
      if (fig.show === 'radius') { hline(ctx, cx, cx + R - 1, ccy, 'R', true); label(ctx, fig.label, cx + R / 2, ccy - 10); }
      if (fig.show === 'diameter') { hline(ctx, cx - R + 1, cx + R - 1, ccy, 'R'); label(ctx, fig.label, cx, ccy - 10); }
      centerDot(ctx, cx, ccy);
      if (fig.circ) { // 원주 라벨: 위쪽 바깥 호 화살표
        const ay = ccy - R - 3;
        for (let i = -4; i <= 4; i++) px(ctx, cx + i, ay + Math.round((i * i) / 8), 'O');
        px(ctx, cx + 3, ay - 1, 'O'); px(ctx, cx + 3, ay + 3, 'O');
        label(ctx, fig.circ, cx, Math.max(y, ay - 10), 'center', 'O');
      }
      if (fig.wheel) label(ctx, 'x' + fig.wheel, cx + R - 4, ccy + R - 6, 'left', 'R');
      break;
    }
    case 'half': {
      const ccy = cy + Math.round(R / 2);
      fillDisc(ctx, cx, ccy, R, FILL, (dx, dy) => dy <= 0);
      circlePxPart(ctx, cx, ccy, R, (dx, dy) => dy <= 0);
      hline(ctx, cx - R, cx + R, ccy, LINE);
      hline(ctx, cx, cx + R - 1, ccy - 1, 'R', true);
      centerDot(ctx, cx, ccy);
      label(ctx, fig.label, cx + R / 2, ccy + 3);
      break;
    }
    case 'quarter': {
      const r2 = Math.min(size - 10, R * 2 - 6);
      const ox = Math.round(x + (size - r2) / 2), oy = Math.round(y + (size + r2) / 2);
      fillDisc(ctx, ox, oy, r2, FILL, (dx, dy) => dx >= 0 && dy <= 0);
      circlePxPart(ctx, ox, oy, r2, (dx, dy) => dx >= 0 && dy <= 0);
      hline(ctx, ox, ox + r2, oy, LINE); vline(ctx, ox, oy - r2, oy, LINE);
      ctx.fillStyle = PAL.K; ctx.fillRect(ox + 1, oy - 3, 2, 1); ctx.fillRect(ox + 3, oy - 3, 1, 3); // 직각 표시
      label(ctx, fig.label, ox + r2 / 2, oy + 2);
      break;
    }
    case 'ring': {
      const r = Math.max(6, Math.round((R * fig.r) / fig.R));
      fillDisc(ctx, cx, cy, R, FILL);
      fillDisc(ctx, cx, cy, r, BG);
      circlePx(ctx, cx, cy, R, LINE); circlePx(ctx, cx, cy, r, LINE);
      hline(ctx, cx, cx + R - 1, cy, 'R', true);
      hline(ctx, cx - r + 1, cx, cy + 0, 'B', true);
      centerDot(ctx, cx, cy);
      label(ctx, fig.label, cx + R / 2 + 2, cy - 10, 'center', 'R');
      label(ctx, fig.label2, cx - r / 2 - 2, cy + 3, 'center', 'B');
      break;
    }
    case 'square': {
      const a = R * 2, sx = cx - R, sy = cy - R;
      if (fig.variant === 'B') { ctx.fillStyle = PAL[FILL]; ctx.fillRect(sx, sy, a, a); fillDisc(ctx, cx, cy, R - 1, BG); }
      else if (fig.variant === 'A') fillDisc(ctx, cx, cy, R - 1, FILL);
      ctx.fillStyle = PAL[fig.variant === 'C' ? 'O' : LINE];
      ctx.fillRect(sx, sy, a, 1); ctx.fillRect(sx, sy + a, a + 1, 1); ctx.fillRect(sx, sy, 1, a); ctx.fillRect(sx + a, sy, 1, a);
      circlePx(ctx, cx, cy, R - 1, LINE);
      centerDot(ctx, cx, cy);
      if (fig.variant === 'C') { hline(ctx, cx, cx + R - 2, cy, 'R', true); label(ctx, fig.label, cx + R / 2, cy - 10); }
      else label(ctx, fig.label, cx, sy + a + 2);
      break;
    }
  }
}
function circlePxPart(ctx, cx, cy, r, keep) {
  ctx.fillStyle = PAL[LINE];
  let x = r, y = 0, err = 1 - r;
  while (x >= y) {
    for (const [a, b] of [[x, y], [y, x], [-y, x], [-x, y], [-x, -y], [-y, -x], [y, -x], [x, -y]]) if (keep(a, b)) ctx.fillRect(cx + a, cy + b, 1, 1);
    y++; if (err < 0) err += 2 * y + 1; else { x--; err += 2 * (y - x) + 1; }
  }
}
