// 타이틀 화면
import { CONFIG, VERSION } from '../config.js';
import { game, go } from '../game.js';
import { screen, enterFullscreen } from '../screen.js';
import { drawText, measureText } from '../font.js';
import { drawSprite } from '../sprites.js';
import { Button, rect, drawWindow, dither } from '../ui.js';
import { sysText } from '../text.js';
import { Background } from '../background.js';
import { store } from '../storage.js';
import { play } from '../audio.js';
import { drawSoundButton } from '../world.js';
import { toggleMute } from '../main-helpers.js';
import { drawChar, charById, CHARACTERS } from '../characters.js';
const btnChars = new Button('chars', 40, 0, 80, 20, { fill: 'O' });

const btnHelp = new Button('help', 4, 4, 14, 14), btnSound = new Button('sound', 142, 4, 14, 14);
const bg = new Background(7);

export const titleScene = {
  name: 'title', t: 0, holdT: -1, holdId: null, demo: 0,
  enter() { this.t = 0; this.holdT = -1; bg.setFloor(0, true); },
  update(dt) {
    this.t += dt; bg.update(dt); btnHelp.update(dt); btnSound.update(dt);
    if (this.holdT >= 0) { this.holdT += dt; if (this.holdT >= CONFIG.TEACHER_HOLD) { this.holdT = -1; this.pendingStart = false; play('select'); go('teacher'); } }
  },
  draw(ctx) {
    const H = screen.H, W = screen.W;
    const camY = -this.t * 6; // 천천히 위로
    bg.draw(ctx, W, H, camY, null);
    // 끝없이 이어지는 계단 장식
    const off = (this.t * 6) % 10;
    for (let i = -2; i < Math.ceil(H / 10) + 2; i++) {
      const k = Math.floor(this.t * 6 / 10) + i;
      const x = 20 + Math.round(Math.abs(((k % 16) + 16) % 16 - 8) * 12) ;
      drawSprite(ctx, 'stair', x - 6, Math.round(H - i * 10 + off - 10));
    }
    // 로고
    drawWindow(ctx, 12, 28, 136, 56, 'K');
    drawText(ctx, '무한의', 80, 34, { align: 'center', color: 'W', shadow: 'D' });
    drawText(ctx, '수학 계단', 80, 52, { align: 'center', color: 'Y', scale: 2, shadow: 'O' });
    drawText(ctx, '★', 24, 36, { color: 'Y' }); drawText(ctx, '★', 131, 36, { color: 'Y' });
    if (this.holdT > 0.3) rect(ctx, 30, 86, Math.round(100 * this.holdT / CONFIG.TEACHER_HOLD), 2, 'O');
    // 콤피 데모: 1초마다 한 칸씩 오르기
    const cy = Math.round(H * 0.5);
    const step = Math.floor(this.t) % 4, inStep = this.t % 1;
    const xs = [-12, 0, 12, 0];
    const dir = step < 2 ? 1 : -1;
    for (let i = 0; i < 4; i++) drawSprite(ctx, 'stair', 80 + [-12, 0, 12, 24][i] - 6, cy + 30 - i * 10);
    const hop = inStep < 0.1 ? -3 : 0;
    const sx = 80 + [-12, 0, 12, 24][Math.min(3, step)];
    drawChar(ctx, inStep < 0.1 ? 'compyClimbB' : (Math.floor(this.t * 2) % 2 ? 'compyStandB' : 'compyStandA'), sx - 8, cy + 30 - step * 10 - 16 + hop, false);
    drawText(ctx, `BEST ${store.best}F`, 80, cy + 40, { align: 'center', color: 'W', shadow: 'K' });
    btnChars.set(40, cy + 52, 80, 20); btnChars.update(0); btnChars.draw(ctx, null);
    drawText(ctx, '★' + store.coins, 4, 22, { color: 'Y', shadow: 'K' });
    drawWindow(ctx, 16, H - 78, 128, 50, 'K');
    const blink = 0.5 + 0.5 * Math.sin(this.t * 5);
    if (blink > 0.25) drawText(ctx, 'TAP TO START', 80, H - 72, { align: 'center', color: blink > 0.6 ? 'Y' : 'W', shadow: 'K' });
    rect(ctx, 24, H - 60, 112, 1, 'D');
    this.statsY = H - 56;
    drawText(ctx, 'v' + VERSION.split('.').slice(0, 2).join('.'), W - 2, H - 9, { align: 'right', color: 'W', shadow: 'K' });
    // 버튼
    rect(ctx, btnHelp.x, btnHelp.y, 14, 14, 'K'); rect(ctx, btnHelp.x + 1, btnHelp.y + 1, 12, 12, btnHelp.pressT > 0 ? 'G' : 'W');
    drawSprite(ctx, 'question', btnHelp.x + 4, btnHelp.y + 3);
    drawSoundButton(ctx, btnSound);
    if (game.updateReady) {
      rect(ctx, 4, H - 24, 22, 11, 'R'); drawText(ctx, 'NEW', 6, H - 22, { color: 'W' });
    }
  },
  drawOverlay(octx) {
    const n = store.owned.filter((id) => charById(id)).length;
    sysText(octx, `정답 ${store.totalCorrect}개 · 도감 ${n}/${CHARACTERS.length}`, 18, this.statsY ?? screen.H - 56, { width: 124, size: 7, color: 'Y', align: 'center', shadow: 'K', maxLines: 1 });
    sysText(octx, `누적 ${store.totalFloors || 0}칸 · ${store.totalGames || 0}판`, 18, (this.statsY ?? screen.H - 56) + 12, { width: 124, size: 6, color: 'W', align: 'center', shadow: 'K', maxLines: 1 });
    sysText(octx, '캐릭터 도감', 40, Math.round(screen.H * 0.5) + 57, { width: 80, size: 8, color: 'W', align: 'center', shadow: 'K', maxLines: 1 });
    if (game.updateReady) sysText(octx, '새 버전이 있어요. 탭해서 새로고침', 28, screen.H - 25, { width: 128, size: 6, color: 'W', shadow: 'K', maxLines: 2 });
  },
  onPointer(e) {
    if (e.type === 'down') {
      if (btnHelp.hit(e.x, e.y, 4)) { btnHelp.press(); play('select'); go('help'); return; }
      if (btnSound.hit(e.x, e.y, 4)) { btnSound.press(); toggleMute(); return; }
      if (btnChars.hit(e.x, e.y, 3)) { btnChars.press(); play('select'); go('chars'); return; }
      if (game.updateReady && e.y > screen.H - 30 && e.x < 140) { location.reload(); return; }
      if (e.y >= 30 && e.y <= 84) { this.holdT = 0; this.holdId = e.id; } // 로고 길게 누르기 → 교사 설정
      this.pendingStart = true;
      return;
    }
    if ((e.type === 'up' || e.type === 'cancel') && this.pendingStart) {
      // 손가락을 뗄 때 시작: 로고를 오래 누르다 뗀 경우는 시작하지 않는다
      this.pendingStart = false;
      const held = this.holdT >= 0.5;
      this.holdT = -1;
      if (!held && e.type === 'up') this.start();
    }
  },
  onKey(k) { if (k === 'Enter' || k === ' ') this.start(); else if (k === 't' || k === 'T') { if (game.debug) go('teacher'); } },
  start() { enterFullscreen(); play('select'); go('play', { newRun: true }); },
};
