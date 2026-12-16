// 포인터 입력 → 내부 좌표 변환 → 입력 큐. 키보드(데스크톱 개발용)도 같은 큐로.
import { screen } from './screen.js';

const queue = [];
let handler = null;
export const input = { firstGesture: [], keysDown: new Set() };
export function setInputHandler(fn) { handler = fn; }

function push(type, e) {
  const r = screen.canvas.getBoundingClientRect();
  const px = (e.clientX - r.left) * screen.dpr, py = (e.clientY - r.top) * screen.dpr;
  queue.push({
    type, id: e.pointerId, t: e.timeStamp, px, py,
    x: (px - screen.offX) / screen.scale, y: (py - screen.offY) / screen.scale,
  });
}

export function initInput(canvas) {
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try { canvas.setPointerCapture(e.pointerId); } catch (_) { }
    for (const f of input.firstGesture) f(e);
    push('down', e);
  });
  canvas.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') push('move', e); });
  canvas.addEventListener('pointerup', (e) => push('up', e));
  canvas.addEventListener('pointercancel', (e) => push('cancel', e));
  addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  let lastTouchEnd = 0;
  document.addEventListener('touchend', (e) => { const n = Date.now(); if (n - lastTouchEnd < 300) e.preventDefault(); lastTouchEnd = n; }, { passive: false });
  document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  addEventListener('keydown', (e) => {
    if (e.repeat && !['Backspace'].includes(e.key)) return;
    if ([' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Backspace'].includes(e.key)) e.preventDefault();
    for (const f of input.firstGesture) f(e);
    queue.push({ type: 'key', key: e.key, t: e.timeStamp });
  });
}

// 프레임 시작에 호출: 쌓인 입력을 시간 순서대로 처리
export function flushInput() {
  if (queue.length > 1) queue.sort((a, b) => a.t - b.t);
  while (queue.length) { const ev = queue.shift(); if (handler) handler(ev); }
}

// 키 이름 → 게임 동작
export function keyAction(key) {
  if (['ArrowLeft', 'a', 'A', 'z', 'Z'].includes(key)) return 'turn';
  if (['ArrowRight', 'd', 'D', 'x', 'X', ' '].includes(key)) return 'climb';
  return null;
}
