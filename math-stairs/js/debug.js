// 디버그 모드 (?debug=1). 학생 화면에서는 보이지 않는다.
import { game, go, switchNow } from './game.js';
import { screen } from './screen.js';
import { world } from './world.js';
import { drawRateInfo } from './debug-info.js';
import { drawText, setFontDebug, FONT, HANGUL } from './font.js';
import { SPRITE_DATA, drawSprite } from './sprites.js';
import { rect } from './ui.js';
import { GENERATORS, makeQuestion } from './quiz.js';

let fps = 60, ft = 16, acc = 0, frames = 0;
export function initDebug(params) {
  game.debug = params.get('debug') === '1';
  const seed = params.get('seed');
  if (seed && /^\d+$/.test(seed)) game.seedFixed = Number(seed);
  setFontDebug(game.debug);
}
export function debugFrame(dt, ms) {
  acc += dt; frames++; ft = ft * 0.9 + ms * 0.1;
  if (acc >= 0.5) { fps = Math.round(frames / acc); acc = 0; frames = 0; }
}
export function drawDebug(ctx) {
  if (!game.debug) return;
  const H = screen.H;
  const lines = [`FPS ${fps} ${ft.toFixed(1)}MS ${game.god ? 'GOD' : ''}`, drawRateInfo().join(' '), `SEED ${game.runSeed} ${game.scene ? game.scene.name.toUpperCase() : ''}`];
  rect(ctx, 0, 36, 160, lines.length * 9 + 1, 'K');
  lines.forEach((l, i) => drawText(ctx, l, 1, 37 + i * 9, { color: 'N' }));
}
let qIndex = 0;
export function debugKey(k) {
  if (!game.debug) return false;
  if (k === '`') { game.debugHidden = !game.debugHidden; return true; }
  if (/^[1-5]$/.test(k) && game.scene && game.scene.name !== 'quiz') {
    if (!world.stairs) return false;
    game.revivesUsed = Number(k) - 1; go('quiz'); return true;
  }
  if (k === 'q' || k === 'Q') {
    const types = Object.keys(GENERATORS); const t = types[qIndex++ % types.length];
    if (!world.stairs) return false;
    game.forceType = t; game.revivesUsed = 0; go('quiz'); return true;
  }
  if (k === 'g' || k === 'G') { game.god = !game.god; return true; }
  if (k === '+' || k === '=') {
    if (game.scene && game.scene.name === 'play' && world.stairs) {
      const p = world.player;
      for (let i = 0; i < 10; i++) { p.facing = world.stairs.get(p.at).dir; game.scene.action('climb'); }
    }
    return true;
  }
  if (k === 's' || k === 'S') { game.seedFixed = game.seedFixed == null ? (game.runSeed || 12345) : null; return true; }
  if (k === 'b' || k === 'B') { go('gallery'); return true; }
  return false;
}

// 도감 화면: 모든 스프라이트와 글자를 늘어놓는다 (M2 확인용)
export const galleryScene = {
  name: 'gallery', page: 0,
  draw(ctx) {
    rect(ctx, 0, 0, screen.W, screen.H, 'S');
    let x = 2, y = 2, rowH = 0;
    const place = (w, h) => { if (x + w > screen.W - 2) { x = 2; y += rowH + 2; rowH = 0; } const p = [x, y]; x += w + 2; rowH = Math.max(rowH, h); return p; };
    if (this.page === 0) {
      for (const n in SPRITE_DATA) { const d = SPRITE_DATA[n]; const [px, py] = place(d[0].length, d.length); drawSprite(ctx, n, px, py); }
    } else if (this.page === 1) {
      for (const ch in FONT) { const [px, py] = place(5, 7); drawText(ctx, ch, px, py, { color: 'K' }); }
    } else {
      for (const ch in HANGUL) { const [px, py] = place(12, 12); drawText(ctx, ch, px, py, { color: 'K' }); }
    }
    drawText(ctx, `PAGE ${this.page + 1}/3 TAP`, 80, screen.H - 10, { align: 'center', color: 'W', shadow: 'K' });
  },
  update() { },
  onPointer(e) { if (e.type === 'down') { this.page++; if (this.page > 2) { this.page = 0; go('title'); } } },
  onKey(k) { if (k === 'Escape') go('title'); else this.onPointer({ type: 'down' }); },
};
