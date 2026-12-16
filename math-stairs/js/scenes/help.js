// 도움말 3페이지
import { game, go } from '../game.js';
import { screen } from '../screen.js';
import { drawWindow, Button, drawGaugeBar, drawButton } from '../ui.js';
import { drawText } from '../font.js';
import { drawSprite } from '../sprites.js';
import { sysText } from '../text.js';
import { play } from '../audio.js';
import { Background } from '../background.js';
import { drawFigure } from '../quizView.js';
import { drawChar } from '../characters.js';

const prev = new Button('prev', 10, 0, 30, 20, { fill: 'B' }), next = new Button('next', 120, 0, 30, 20, { fill: 'B' });
const close = new Button('close', 50, 0, 60, 20, { fill: 'R' });
const PAGES = [
  '버튼은 두 개!\n오른쪽 [오르기]는 보는 쪽으로 한 칸,\n왼쪽 [방향]은 돌아서 한 칸 올라가요.',
  '시간 막대가 다 떨어지기 전에 계속 올라가요. 높이 갈수록 막대가 빨리 줄어요!',
  '떨어지면 원 문제를 풀어 다시 살아나요!\n원주 = 지름 × 원주율\n원의 넓이 = 반지름 × 반지름 × 원주율',
];
const bg = new Background(3);

export const helpScene = {
  name: 'help', page: 0, t: 0,
  enter() { this.page = 0; this.t = 0; },
  update(dt) { this.t += dt; bg.update(dt); },
  draw(ctx) {
    const H = screen.H;
    bg.draw(ctx, screen.W, H, -this.t * 10, null);
    drawWindow(ctx, 6, 8, 148, H - 16, 'W');
    drawText(ctx, `${this.page + 1} / 3`, 80, 14, { align: 'center', color: 'G' });
    const cy = Math.round(H * 0.6);
    if (this.page === 0) {
      // 데모: 계단과 콤피
      const step = Math.floor(this.t / 0.7) % 4;
      const dirs = [1, 1, -1, -1];
      for (let i = 0; i < 5; i++) drawSprite(ctx, 'stair', 74 + [0, 12, 24, 12, 0][i] - 6, cy + 20 - i * 10);
      const xs = [0, 12, 24, 12], ys = [0, 10, 20, 30];
      drawChar(ctx, 'compyStandA', 74 + xs[step] - 8, cy + 20 - ys[step] - 16, dirs[step] < 0);
      drawButton(ctx, 16, cy + 36, 40, 26, { fill: 'T', pressed: step === 2 }); drawSprite(ctx, 'iconTurn', 30, cy + 42);
      drawButton(ctx, 104, cy + 36, 40, 26, { fill: 'B', pressed: step === 1 }); drawSprite(ctx, 'iconUp', 118, cy + 42);
    } else if (this.page === 1) {
      const v = 100 - ((this.t * 30) % 100);
      drawGaugeBar(ctx, 20, cy, 120, 8, v, Math.floor(this.t / 0.2) % 2 === 0);
    } else {
      drawFigure(ctx, { kind: 'circle', show: 'radius', label: 'r', fill: true }, 50, cy - 20, 60, this.t);
    }
    prev.set(10, H - 34, 30, 20); next.set(120, H - 34, 30, 20); close.set(50, H - 34, 60, 20);
    prev.disabled = this.page === 0; next.disabled = this.page === 2;
    prev.draw(ctx, '<', { color: 'W' }); next.draw(ctx, '>', { color: 'W' });
    close.draw(ctx, 'OK', { color: 'W' });
  },
  drawOverlay(octx) {
    sysText(octx, PAGES[this.page], 12, 30, { width: 136, size: 9, color: 'K', maxLines: 7 });
  },
  onPointer(e) {
    if (e.type !== 'down') return;
    if (prev.hit(e.x, e.y, 2) && this.page > 0) { prev.press(); this.page--; play('select'); }
    else if (next.hit(e.x, e.y, 2) && this.page < 2) { next.press(); this.page++; play('select'); }
    else if (close.hit(e.x, e.y, 2)) { play('select'); go('title'); }
  },
  onKey(k) { if (k === 'ArrowLeft' && this.page > 0) this.page--; else if (k === 'ArrowRight' && this.page < 2) this.page++; else if (k === 'Escape' || k === 'Enter') go('title'); },
};
