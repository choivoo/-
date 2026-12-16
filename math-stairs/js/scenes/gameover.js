// 게임 오버 장면
import { CONFIG } from '../config.js';
import { game, go } from '../game.js';
import { screen } from '../screen.js';
import { world, drawWorld } from '../world.js';
import { drawText } from '../font.js';
import { drawWindow, dither, Button, rect } from '../ui.js';
import { sysText } from '../text.js';
import { store } from '../storage.js';
import { play } from '../audio.js';
import { checkUnlocks, coinsFor, drawChar, RARITY, nextGoal, unlockText } from '../characters.js';
import { confetti, updateEffects, drawEffects, clearEffects } from '../effects.js';

const btnAgain = new Button('again', 20, 0, 120, 28, { fill: 'B' });
const btnHome = new Button('home', 45, 0, 70, 18, { fill: 'G' });
const RAINBOW = ['R', 'O', 'Y', 'N', 'S', 'B', 'P'];

export function cheerText() {
  if (game.newRecord) return '새 기록! 원의 달인에 한 걸음 더!';
  if (game.quizTotalThisRun > 0 && game.quizCorrectThisRun === game.quizTotalThisRun && !game.endedByWrong) return '문제를 다 맞혔어요! 계단만 조금 더!';
  if (game.endedByWrong) return '풀이를 보면 다음엔 맞힐 수 있어요!';
  if (game.floor < 10) return '버튼 리듬을 익히면 금방 올라가요!';
  if (game.floor >= 200) return '우주까지 갔어요! 대단해요!';
  if (game.floor >= 100) return '구름 위까지 올라갔어요!';
  return '한 판 더 해 볼까요?';
}

export const gameoverScene = {
  name: 'gameover', t: 0,
  enter() {
    this.t = 0; clearEffects();
    game.lockT = CONFIG.GAMEOVER_INPUT_LOCK;
    game.newRecord = game.floor > store.best;
    if (game.newRecord) { store.best = game.floor; store.saveBest(); play('record'); confetti(80, 80, 40, false); }
    game.best = store.best;
    store.saveRun(game.floor, game.maxCombo);
    this.earned = coinsFor(game.floor, game.quizCorrectThisRun, game.newRecord);
    store.coins += this.earned; store.saveChars();
    this.newChars = checkUnlocks();
    this.goal = nextGoal();
    if (this.newChars.length) play('record');
    this.cheer = cheerText();
  },
  update(dt) { this.t += dt; world.bg.update(dt); updateEffects(dt); btnAgain.update(dt); btnHome.update(dt); },
  draw(ctx) {
    const H = screen.H;
    drawWorld(ctx, { hud: false, buttons: false, showPlayer: false });
    dither(ctx, 0, 0, screen.W, H, 0.5, 'K');
    // GAME OVER: 위에서 떨어져 내려와 튕기기
    const k = Math.min(1, this.t / 0.6);
    const bounce = k < 1 ? Math.round(-60 * Math.pow(1 - k, 2) * Math.abs(Math.cos(k * Math.PI * 2.5))) : 0;
    const top = Math.max(10, Math.round(H * 0.08));
    drawText(ctx, 'GAME', 80, top + bounce, { scale: 3, align: 'center', color: 'R', shadow: 'K' });
    drawText(ctx, 'OVER', 80, top + 24 + bounce, { scale: 3, align: 'center', color: 'R', shadow: 'K' });
    let y = top + 54;
    drawWindow(ctx, 14, y, 132, 96, 'W');
    drawText(ctx, game.floor + 'F', 80, y + 8, { scale: 3, align: 'center', color: 'B', shadow: 'L' });
    if (game.newRecord) drawText(ctx, 'NEW RECORD!', 80, y + 33, { align: 'center', color: RAINBOW[Math.floor(this.t * 10) % RAINBOW.length], shadow: 'K' });
    drawText(ctx, 'BEST ' + store.best + 'F', 80, y + 45, { align: 'center', color: 'K' });
    drawText(ctx, `문제 ${game.quizCorrectThisRun} / ${game.quizTotalThisRun}`, 80, y + 52, { align: 'center', color: 'K' });
    drawText(ctx, 'MAX COMBO ' + game.maxCombo, 80, y + 67, { align: 'center', color: 'K' });
    drawText(ctx, `★+${this.earned}  (${store.coins})`, 80, y + 80, { align: 'center', color: 'O' });
    if (this.newChars.length) {
      const c = this.newChars[0], by = H - 104;
      rect(ctx, 14, by, 132, 36, RARITY[c.rarity].color); rect(ctx, 16, by + 2, 128, 32, 'K');
      drawChar(ctx, 'compyClimbB', 20, by + 2, false, c.id, 2);
    }
    this.cheerY = y + 100;
    btnAgain.set(20, H - 62, 120, 28); btnHome.set(45, H - 28, 70, 18);
    const lock = game.lockT > 0;
    btnAgain.disabled = lock; btnHome.disabled = lock;
    btnAgain.draw(ctx, '다시하기', { color: 'W', scale: 1 });
    btnHome.draw(ctx, '처음으로', { color: 'W' });
    drawEffects(ctx, null);
  },
  drawOverlay(octx) {
    if (this.newChars.length) {
      const c = this.newChars[0];
      sysText(octx, `새 캐릭터! [${RARITY[c.rarity].name}] ${c.name}${this.newChars.length > 1 ? ` 외 ${this.newChars.length - 1}` : ''}`, 54, screen.H - 98, { width: 90, size: 7, color: 'Y', maxLines: 3, shadow: 'D' });
    }
    if (!this.newChars.length && this.goal) {
      const { c, p } = this.goal;
      sysText(octx, `다음 캐릭터 [${RARITY[c.rarity].name}] ${unlockText(c)} (지금 ${p.now})`, 8, (this.cheerY || 160) + 22, { width: 144, size: 6, color: 'W', align: 'center', shadow: 'K', maxLines: 2 });
    }
    if (!this.newChars.length) sysText(octx, this.cheer, 8, this.cheerY || 160, { width: 144, size: 8, color: 'Y', align: 'center', shadow: 'K', maxLines: 2 });
  },
  onPointer(e) {
    if (e.type !== 'down') return;
    if (btnAgain.hit(e.x, e.y, 3)) { btnAgain.press(); play('select'); go('play', { newRun: true }); }
    else if (btnHome.hit(e.x, e.y, 3)) { btnHome.press(); play('select'); go('title'); }
  },
  onKey(k) { if (k === 'Enter' || k === ' ') go('play', { newRun: true }); else if (k === 'Escape') go('title'); },
};
