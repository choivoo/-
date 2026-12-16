// 해상도, 정수 배율 스케일링, 전체 화면, 방향
import { CONFIG } from './config.js';

export const screen = {
  W: CONFIG.INTERNAL_W, H: 288, scale: 1, offX: 0, offY: 0, dpr: 1,
  canvas: null, ctx: null,       // 보이는 캔버스
  margin: null,                  // 여백용 배경 한 줄(1 x H)
  icanvas: null, ictx: null,     // 내부 해상도 캔버스
  pw: 0, ph: 0, portrait: true, coarse: false,
  onResize: [],
};

export function initScreen(canvas) {
  screen.canvas = canvas;
  screen.ctx = canvas.getContext('2d', { alpha: false });
  screen.icanvas = document.createElement('canvas');
  screen.ictx = screen.icanvas.getContext('2d');
  screen.coarse = matchMedia('(pointer: coarse)').matches;
  const r = () => resize();
  addEventListener('resize', r);
  addEventListener('orientationchange', () => setTimeout(r, 100));
  document.addEventListener('fullscreenchange', r);
  resize();
}

export function resize() {
  const dpr = window.devicePixelRatio || 1;
  const cw = window.innerWidth, ch = window.innerHeight;
  const pw = Math.round(cw * dpr), ph = Math.round(ch * dpr);
  screen.dpr = dpr; screen.pw = pw; screen.ph = ph;
  screen.canvas.width = pw; screen.canvas.height = ph;
  screen.portrait = ch >= cw;
  let scale = Math.max(1, Math.floor(pw / CONFIG.INTERNAL_W));
  // 세로가 모자라면(데스크톱 가로 화면 등) 세로 기준으로 배율을 낮춘다
  while (scale > 1 && ph / scale < CONFIG.MIN_INTERNAL_H) scale--;
  let H = Math.floor(ph / scale);
  H = Math.min(H, CONFIG.MAX_INTERNAL_H);
  H = Math.max(H, 200);
  screen.scale = scale; screen.H = H;
  screen.offX = Math.floor((pw - screen.W * scale) / 2);
  screen.offY = Math.floor((ph - H * scale) / 2);
  screen.icanvas.width = screen.W; screen.icanvas.height = H;
  screen.ictx.imageSmoothingEnabled = false;
  if (!screen.margin) screen.margin = document.createElement('canvas');
  screen.margin.width = 1; screen.margin.height = H;
  screen.ctx.imageSmoothingEnabled = false;
  for (const f of screen.onResize) f();
}

// 내부 캔버스를 화면에 정수 배율로 복사. 여백은 가장자리 줄을 늘여 배경이 이어지게 한다(검은 띠 금지).
export function present() {
  const { ctx, icanvas, scale, offX, offY, W, H, pw, ph } = screen;
  ctx.imageSmoothingEnabled = false;
  const dw = W * scale, dh = H * scale;
  const m = screen.margin; // 배경만 담긴 한 줄을 늘여서 여백을 채운다
  if (offX > 0) {
    ctx.drawImage(m, 0, 0, 1, H, 0, offY, offX, dh);
    ctx.drawImage(m, 0, 0, 1, H, offX + dw, offY, pw - offX - dw, dh);
  }
  if (offY > 0) {
    ctx.drawImage(m, 0, 0, 1, 1, 0, 0, pw, offY);
    ctx.drawImage(m, 0, H - 1, 1, 1, 0, offY + dh, pw, ph - offY - dh);
  }
  ctx.drawImage(icanvas, 0, 0, W, H, offX, offY, dw, dh);
}

// 내부 좌표 → 물리 픽셀
export const toPX = (x) => screen.offX + x * screen.scale;
export const toPY = (y) => screen.offY + y * screen.scale;

export function isStandalone() {
  return matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
}
export async function enterFullscreen() {
  if (isStandalone()) return;
  const el = document.documentElement;
  try {
    if (!document.fullscreenElement && el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
  } catch (e) { /* 무시하고 계속 */ }
  try {
    if (screen.coarse && window.screen.orientation && window.screen.orientation.lock) await window.screen.orientation.lock('portrait');
  } catch (e) { /* 무시하고 계속 */ }
}

// 배경을 그린 직후 호출: 왼쪽 끝 한 줄을 여백용으로 저장
export function captureMargin(ctx, color) {
  const m = screen.margin.getContext('2d');
  if (color) { m.fillStyle = color; m.fillRect(0, 0, 1, screen.H); return; }
  m.clearRect(0, 0, 1, screen.H);
  m.drawImage(ctx.canvas, 0, 0, 1, screen.H, 0, 0, 1, screen.H);
}
