// 도트 아이콘을 그려 PNG로 내려받게 해 주는 도구 (개발용)
import { SPRITE_DATA } from '../js/sprites.js';
import { PAL } from '../js/palette.js';

function put(x, data, ox, oy, s) {
  data.forEach((row, j) => [...row].forEach((k, i) => {
    if (k === '.') return; x.fillStyle = PAL[k === '?' || k === '!' ? 'K' : k]; x.fillRect(ox + i * s, oy + j * s, s, s);
  }));
}
export function drawIcon(size) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'); const u = size / 48; // 48칸 격자
  x.fillStyle = PAL.K; x.fillRect(0, 0, size, size);
  // 하늘 띠
  [['D', 10], ['B', 22], ['S', 34]].forEach(([k, y]) => { x.fillStyle = PAL[k]; x.fillRect(0, y * u, size, 14 * u); });
  // 원판 계단
  [[6, 38], [18, 32], [30, 26]].forEach(([sx, sy]) => put(x, SPRITE_DATA.stair, sx * u, sy * u, u));
  // 콤피 (안전 영역 안쪽)
  put(x, SPRITE_DATA.compyClimbB, 13 * u, 9 * u, u * 1.5);
  return c;
}
const out = document.getElementById('out');
for (const s of [192, 512]) {
  const c = drawIcon(s); c.title = `icon-${s}.png`;
  c.onclick = () => { const a = document.createElement('a'); a.download = `icon-${s}.png`; a.href = c.toDataURL('image/png'); a.click(); };
  out.appendChild(c);
}
window.__icons = () => [192, 512].map((s) => drawIcon(s).toDataURL('image/png'));
