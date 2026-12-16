// 가로 화면 안내 (입력 무시, 게임 일시정지)
import { screen } from '../screen.js';
import { rect } from '../ui.js';
import { captureMargin } from '../screen.js';
import { drawSprite } from '../sprites.js';
import { sysText } from '../text.js';

export const rotateScene = {
  name: 'rotate', t: 0,
  update(dt) { this.t += dt; },
  draw(ctx) {
    rect(ctx, 0, 0, screen.W, screen.H, 'K'); captureMargin(ctx, '#1b1b3a');
    const f = Math.floor(this.t / 0.8) % 2;
    const cy = Math.round(screen.H * 0.35);
    if (f) drawSprite(ctx, 'tabletV', 80 - 16, cy - 24, false, 2);
    else drawSprite(ctx, 'tabletH', 80 - 24, cy - 16, false, 2);
  },
  drawOverlay(octx) {
    sysText(octx, '태블릿을 세로로 돌려 주세요', 4, Math.round(screen.H * 0.35) + 34, { width: 152, size: 10, color: 'W', align: 'center', shadow: 'D', maxLines: 3 });
  },
};
