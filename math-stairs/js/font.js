// 5x7 픽셀 폰트 + 12x12 한글 도트 글자 + 그리기 함수.
import { PAL } from './palette.js';
import { HANGUL } from './hangul-data.js';
export { HANGUL };

// 글자마다 7줄 x 5칸. '#' = 칠함.
const F = (s) => s.trim().split(/\s+/);
export const FONT = {
  '0': F('.###. #...# #..## #.#.# ##..# #...# .###.'),
  '1': F('..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.'),
  '2': F('.###. #...# ....# ...#. ..#.. .#... #####'),
  '3': F('####. ....# ....# .###. ....# ....# ####.'),
  '4': F('...#. ..##. .#.#. #..#. ##### ...#. ...#.'),
  '5': F('##### #.... ####. ....# ....# #...# .###.'),
  '6': F('..##. .#... #.... ####. #...# #...# .###.'),
  '7': F('##### ....# ...#. ..#.. .#... .#... .#...'),
  '8': F('.###. #...# #...# .###. #...# #...# .###.'),
  '9': F('.###. #...# #...# .#### ....# ...#. .##..'),
  'A': F('.###. #...# #...# ##### #...# #...# #...#'),
  'B': F('####. #...# #...# ####. #...# #...# ####.'),
  'C': F('.###. #...# #.... #.... #.... #...# .###.'),
  'D': F('###.. #..#. #...# #...# #...# #..#. ###..'),
  'E': F('##### #.... #.... ####. #.... #.... #####'),
  'F': F('##### #.... #.... ####. #.... #.... #....'),
  'G': F('.###. #...# #.... #.### #...# #...# .####'),
  'H': F('#...# #...# #...# ##### #...# #...# #...#'),
  'I': F('.###. ..#.. ..#.. ..#.. ..#.. ..#.. .###.'),
  'J': F('..### ...#. ...#. ...#. ...#. #..#. .##..'),
  'K': F('#...# #..#. #.#.. ##... #.#.. #..#. #...#'),
  'L': F('#.... #.... #.... #.... #.... #.... #####'),
  'M': F('#...# ##.## #.#.# #.#.# #...# #...# #...#'),
  'N': F('#...# #...# ##..# #.#.# #..## #...# #...#'),
  'O': F('.###. #...# #...# #...# #...# #...# .###.'),
  'P': F('####. #...# #...# ####. #.... #.... #....'),
  'Q': F('.###. #...# #...# #...# #.#.# #..#. .##.#'),
  'R': F('####. #...# #...# ####. #.#.. #..#. #...#'),
  'S': F('.#### #.... #.... .###. ....# ....# ####.'),
  'T': F('##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..'),
  'U': F('#...# #...# #...# #...# #...# #...# .###.'),
  'V': F('#...# #...# #...# #...# #...# .#.#. ..#..'),
  'W': F('#...# #...# #...# #.#.# #.#.# #.#.# .#.#.'),
  'X': F('#...# #...# .#.#. ..#.. .#.#. #...# #...#'),
  'Y': F('#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..'),
  'Z': F('##### ....# ...#. ..#.. .#... #.... #####'),
  'c': F('..... ..... .###. #.... #.... #.... .###.'),
  'm': F('..... ..... ##.#. #.#.# #.#.# #.#.# #.#.#'),
  'x': F('..... ..... #...# .#.#. ..#.. .#.#. #...#'),
  'v': F('..... ..... #...# #...# #...# .#.#. ..#..'),
  '.': F('..... ..... ..... ..... ..... .##.. .##..'),
  ',': F('..... ..... ..... ..... .##.. ..#.. .#...'),
  '!': F('..#.. ..#.. ..#.. ..#.. ..#.. ..... ..#..'),
  '?': F('.###. #...# ....# ...#. ..#.. ..... ..#..'),
  ':': F('..... .##.. .##.. ..... .##.. .##.. .....'),
  '+': F('..... ..#.. ..#.. ##### ..#.. ..#.. .....'),
  '-': F('..... ..... ..... ##### ..... ..... .....'),
  '×': F('..... #...# .#.#. ..#.. .#.#. #...# .....'),
  '÷': F('..... ..#.. ..... ##### ..... ..#.. .....'),
  '=': F('..... ..... ##### ..... ##### ..... .....'),
  '/': F('....# ....# ...#. ..#.. .#... #.... #....'),
  '%': F('##..# ##..# ...#. ..#.. .#... #..## #..##'),
  '(': F('...#. ..#.. .#... .#... .#... ..#.. ...#.'),
  ')': F('.#... ..#.. ...#. ...#. ...#. ..#.. .#...'),
  '²': F('###.. ..#.. ###.. #.... ###.. ..... .....'),
  'π': F('..... ##### .#.#. .#.#. .#.#. .#.#. .#..#'),
  '★': F('..#.. ..#.. ##### .###. .###. .#.#. #...#'),
  '←': F('..... ..#.. .#... ##### .#... ..#.. .....'),
  ' ': F('..... ..... ..... ..... ..... ..... .....'),
};
// 소문자 중 정의되지 않은 것은 대문자로 대신 그린다.

let debugWarn = false;
export function setFontDebug(v) { debugWarn = v; }

const gcache = new Map();
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function glyphCanvas(rows, color, bold) {
  const h = rows.length, w = rows[0].length + (bold ? 1 : 0);
  const c = mk(w, h), x = c.getContext('2d'); x.fillStyle = PAL[color] || color;
  for (let j = 0; j < h; j++) for (let i = 0; i < rows[j].length; i++) if (rows[j][i] === '#') {
    x.fillRect(i, j, bold ? 2 : 1, 1);
  }
  return c;
}
function getGlyph(ch, color, bold = false) {
  const key = ch + '|' + color + (bold ? '|b' : '');
  let g = gcache.get(key);
  if (g) return g;
  let rows = FONT[ch] || HANGUL[ch] || (FONT[ch.toUpperCase()]);
  if (!rows) { if (debugWarn) console.warn('정의되지 않은 글자:', ch); rows = null; }
  g = rows ? glyphCanvas(rows, color, bold) : null;
  gcache.set(key, g);
  return g;
}
export const isHangul = (ch) => !!HANGUL[ch];

// 글자 하나의 폭(간격 제외)
function charW(ch, bold) {
  if (HANGUL[ch]) return 12 + (bold ? 1 : 0);
  if (ch === ' ') return 4;
  return 5 + (bold ? 1 : 0);
}
// 5x7 + 한글 섞어 쓰기. 한 줄의 높이는 한글이 있으면 12, 없으면 7.
export function measureText(str, { scale = 1, gap = 1, bold = false } = {}) {
  let w = 0; const chars = [...String(str)];
  chars.forEach((ch, i) => { w += charW(ch, bold) + (i < chars.length - 1 ? gap : 0); });
  return w * scale;
}
export function textHeight(str, scale = 1) { return ([...String(str)].some(isHangul) ? 12 : 7) * scale; }

export function drawText(ctx, str, x, y, { scale = 1, color = 'K', align = 'left', gap = 1, bold = false, shadow = null } = {}) {
  str = String(str);
  const w = measureText(str, { scale, gap, bold });
  let cx = align === 'center' ? Math.round(x - w / 2) : align === 'right' ? x - w : x;
  const H = textHeight(str, 1);
  if (shadow) drawText(ctx, str, cx + scale, y + scale, { scale, color: shadow, gap, bold });
  for (const ch of str) {
    const g = getGlyph(ch, color, bold);
    const hang = !!HANGUL[ch];
    const oy = hang ? 0 : (H - 7) - (H === 12 ? 1 : 0); // 한글과 섞일 때 아래쪽 맞춤
    if (g) ctx.drawImage(g, cx, y + oy * scale, g.width * scale, g.height * scale);
    else if (debugWarn && ch !== ' ') { ctx.fillStyle = PAL.R; ctx.fillRect(cx, y, 5 * scale, 7 * scale); }
    cx += (charW(ch, bold) + gap) * scale;
  }
  return w;
}
// 한글 도트 글자 전용(공백은 6칸)
export function drawHangul(ctx, str, x, y, { scale = 1, color = 'K', bold = false, gap = 1, align = 'left', shadow = null } = {}) {
  return drawText(ctx, str, x, y, { scale, color, bold, gap, align, shadow });
}
export function measureHangul(str, { scale = 1, gap = 1, bold = false } = {}) {
  return measureText(str, { scale, gap, bold });
}
