// 한글 시스템 폰트 출력 도우미 (문제 문장, 풀이처럼 바뀌는 문장용).
// 보이는 캔버스에 직접 그리되, 위치는 내부 해상도 칸 격자에 맞춘다.
import { screen } from './screen.js';
import { PAL } from './palette.js';

const FAMILY = "'Noto Sans KR', 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";
const cache = new Map();
let measureCtx = null;
function mctx() { if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d'); return measureCtx; }
export const fontFor = (px) => `bold ${px}px ${FAMILY}`;

// 어절 단위 줄바꿈. 줄바꿈 금지 공백( )은 한 덩어리로 취급.
export function wrapText(text, maxWidth, ctx) {
  const lines = [];
  for (const para of String(text).split('\n')) {
    const words = para.split(' ');
    let line = '';
    for (const w of words) {
      const cand = line ? line + ' ' + w : w;
      if (ctx.measureText(cand).width <= maxWidth) { line = cand; continue; }
      if (line) lines.push(line);
      if (ctx.measureText(w).width <= maxWidth) { line = w; continue; }
      // 한 어절이 한 줄보다 길면 글자 단위로 자른다
      let part = '';
      for (const ch of w) { if (ctx.measureText(part + ch).width > maxWidth && part) { lines.push(part); part = ch; } else part += ch; }
      line = part;
    }
    lines.push(line);
  }
  return lines;
}

// 글 상자를 만들어 캐시. 크기 단위는 내부 해상도 칸.
// opts: { width(칸), size(칸), color, align, maxLines, lineGap(칸), shadow }
export function textBlock(text, opts) {
  const s = screen.scale;
  const key = [text, opts.width, opts.size, opts.color, opts.align, opts.maxLines, s, opts.shadow].join('|');
  let b = cache.get(key);
  if (b) return b;
  if (cache.size > 80) cache.clear();
  let size = opts.size;
  const m = mctx();
  let lines;
  for (; ;) {
    m.font = fontFor(size * s);
    lines = wrapText(text, opts.width * s, m);
    if (!opts.maxLines || lines.length <= opts.maxLines || size <= 5) break;
    size -= 1; // 너무 길면 7칸 → 6칸 … 으로 줄인다
  }
  const lh = Math.round(size * 1.3);
  const c = document.createElement('canvas');
  c.width = opts.width * s + s; c.height = lines.length * lh * s + s;
  const x = c.getContext('2d');
  x.font = fontFor(size * s); x.textBaseline = 'top'; x.imageSmoothingEnabled = false;
  x.textAlign = opts.align === 'center' ? 'center' : 'left';
  const tx = opts.align === 'center' ? (opts.width * s) / 2 : 0;
  lines.forEach((ln, i) => {
    const y = i * lh * s;
    if (opts.shadow !== false) { x.fillStyle = PAL[opts.shadow || 'L']; x.fillText(ln, tx + s, y + s); }
    x.fillStyle = PAL[opts.color || 'K'] || opts.color; x.fillText(ln, tx, y);
  });
  b = { canvas: c, lines: lines.length, heightCells: lines.length * lh, size };
  cache.set(key, b);
  return b;
}

// 내부 좌표 (x,y) 에 글 상자를 그린다 (보이는 캔버스)
export function drawBlock(octx, block, x, y) {
  octx.drawImage(block.canvas, screen.offX + Math.round(x) * screen.scale, screen.offY + Math.round(y) * screen.scale);
}
export function sysText(octx, text, x, y, opts) {
  const b = textBlock(text, opts); drawBlock(octx, b, x, y); return b;
}
