// 부활 문제 장면
import { CONFIG } from '../config.js';
import { game, go } from '../game.js';
import { screen } from '../screen.js';
import { world, drawWorld } from '../world.js';
import { GENERATORS, makeQuestion, grade, typeKey, parseInput, hintFor, fmt, PRAISE } from '../quiz.js';
import { mulberry32, pick } from '../rng.js';
import { drawFigure } from '../quizView.js';
import { Keypad, Choices } from '../keypad.js';
import { Memo } from '../memo.js';
import { drawText, measureText } from '../font.js';
import { drawWindow, dither, rect, Button, drawLives } from '../ui.js';
import { drawSprite } from '../sprites.js';
import { textBlock, drawBlock, sysText } from '../text.js';
import { store } from '../storage.js';
import { play } from '../audio.js';
import { ring, confetti, updateEffects, drawEffects, clearEffects } from '../effects.js';

const keypad = new Keypad(), choices = new Choices(), memo = new Memo();
const btnQuit = new Button('quit', 120, 11, 30, 16, { fill: 'R' });
const btnYes = new Button('yes', 0, 0, 50, 18, { fill: 'R' }), btnNo = new Button('no', 0, 0, 50, 18, { fill: 'B' });
const btnErase = new Button('erase', 0, 0, 14, 12, { fill: 'W' });
const btnMemo = new Button('memo', 0, 0, 44, 16, { fill: 'T' });
const btnOk2 = new Button('ok2', 30, 0, 100, 20, { fill: 'B' });
const LEVEL = { easy: ['쉬움', 'N'], normal: ['보통', 'B'], hard: ['어려움', 'R'] };
let rng = mulberry32(Date.now() >>> 0);

export const quizScene = {
  name: 'quiz',
  q: null, input: '', phase: 'answer', t: 0, L: null, memoOpen: false, praise: '', resultT: 0,
  enter() {
    clearEffects();
    game.revivesUsed++;
    const tc = store.teacher;
    const q = makeQuestion(game.revivesUsed, game.floor, rng, {
      lastType: game.lastQuizType, lastText: game.lastQuizText,
      difficulty: tc.difficulty, piFixed: tc.piFixed, enabled: tc.enabled,
    });
    if (game.forceType) { // 디버그: 유형 미리보기
      let fq; do { fq = GENERATORS[game.forceType](rng, { piFixed: tc.piFixed }); } while (fq.text === game.lastQuizText);
      Object.assign(q, fq); game.forceType = null;
    }
    this.q = q; game.lastQuizType = q.type; game.lastQuizText = q.text;
    this.input = ''; this.phase = 'answer'; this.t = 0; choices.sel = -1; this.memoOpen = false;
    game.lockT = CONFIG.QUIZ_INPUT_LOCK; // 오르기 누르던 손가락 오입력 방지
    memo.rect = null; this.L = null; memo.clear();
  },
  computeLayout() {
    const H = screen.H, q = this.q;
    const L = { H };
    L.confirmY = H - 30;
    keypad.ok.set(10, L.confirmY, 140, 20);
    if (q.answerType === 'number') {
      L.inputY = L.confirmY - 3 - (4 * 20 + 9) - 3 - 18;
      keypad.layout(10, L.inputY + 21);
      L.bottomTop = L.inputY;
    } else {
      L.bottomTop = L.confirmY - 3 - (4 * 23 - 3);
      choices.layout(10, L.bottomTop);
    }
    L.textY = 44;
    const tb = textBlock(q.text, { width: 140, size: 7, color: 'K', maxLines: 4 });
    L.text = tb;
    L.zoneTop = L.textY + tb.heightCells + 3;
    L.zoneBot = L.bottomTop - 4;
    const zh = L.zoneBot - L.zoneTop;
    L.memoHidden = H < 260 || zh < 34;
    L.figSize = Math.max(0, Math.min(96, zh, L.memoHidden ? 140 : 70));
    if (!L.memoHidden) {
      const mx = 10 + L.figSize + 4;
      L.memo = { x: mx, y: L.zoneTop, w: 150 - mx, h: zh };
      memo.setRect(L.memo.x, L.memo.y, L.memo.w, L.memo.h);
      btnErase.set(L.memo.x + L.memo.w - 15, L.memo.y + 1, 14, 12);
      L.figX = 10;
    } else {
      L.figX = Math.round(80 - L.figSize / 2);
      btnMemo.set(104, 28, 44, 16);
      memo.setRect(8, 40, 144, H - 80);
      btnErase.set(8 + 144 - 15, 41, 14, 12);
    }
    this.L = L; this.scaleKey = screen.scale + 'x' + H;
  },
  submit() {
    const q = this.q;
    const ans = q.answerType === 'choice' ? q.choices[choices.sel] : this.input;
    if (q.answerType === 'choice' ? choices.sel < 0 : parseInput(this.input) === null) return;
    const ok = grade(q, ans);
    store.recordQuiz(q.type, ok);
    game.quizTotalThisRun++;
    if (ok) {
      game.quizCorrectThisRun++;
      this.phase = 'correct'; this.resultT = 0; this.praise = pick(PRAISE, Math.random);
      play('correct');
      for (let i = 0; i < 3; i++) ring(80, 100, i * 0.12, false, 40);
      confetti(80, 100, 30, false);
    } else {
      this.phase = 'wrong'; this.resultT = 0; game.endedByWrong = true;
      this.myAnswer = q.answerType === 'choice' ? ans : fmt(parseInput(ans));
      this.hint = hintFor(q, ans);
      play('wrong');
      game.lockT = 0.5;
    }
  },
  update(dt) {
    this.t += dt; world.bg.update(dt); updateEffects(dt);
    keypad.update(dt); choices.update(dt); btnQuit.update(dt);
    if (keypad.holdKey && keypad.holdKey.id === 'back') {
      keypad.holdT += dt; if (keypad.holdT >= 0.5) { this.input = ''; keypad.holdKey = null; }
    }
    if (this.phase === 'correct') { this.resultT += dt; if (this.resultT >= 1.2) this.toRevive(); }
    if (this.phase === 'wrong') this.resultT += dt;
  },
  toRevive() { if (this.phase !== 'correct') return; this.phase = 'leaving'; go('revive'); },
  draw(ctx) {
    if (!this.L || this.scaleKey !== screen.scale + 'x' + screen.H) this.computeLayout();
    const L = this.L, q = this.q, H = screen.H;
    drawWorld(ctx, { hud: false, buttons: true });
    dither(ctx, 0, 0, screen.W, H, 0.5, 'K');
    drawWindow(ctx, 4, 8, 152, H - 12, 'W');
    drawText(ctx, '부활 찬스', 10, 13, { color: 'B', shadow: 'L' });
    drawLives(ctx, 70, 16, game.revivesMax - game.revivesUsed, game.revivesMax);
    btnQuit.set(118, 11, 32, 16); btnQuit.draw(ctx, '포기', { color: 'W' });
    const [lv, lc] = LEVEL[q.level];
    const bw = measureText(lv) + 8;
    rect(ctx, 10, 29, bw, 14, 'K'); rect(ctx, 11, 30, bw - 2, 12, lc);
    drawText(ctx, lv, 14, 30, { color: 'W' });
    drawText(ctx, q.type, 14 + bw, 33, { color: 'G' });
    // 그림
    if (L.figSize >= 20) drawFigure(ctx, q.figure, L.figX, L.zoneTop, L.figSize, this.t);
    // 연습장
    if (!L.memoHidden) this.drawMemoBox(ctx, L.memo);
    else btnMemo.draw(ctx, '연습장', { color: 'W' });
    // 입력
    if (q.answerType === 'number') {
      rect(ctx, 10, L.inputY, 140, 18, 'K'); rect(ctx, 11, L.inputY + 1, 138, 16, 'L');
      const unitW = q.unit ? measureText(q.unit) + 4 : 2;
      const tx = 148 - unitW;
      const s = this.input || '';
      const w = drawText(ctx, s, tx - 4, L.inputY + 2, { scale: 2, align: 'right', color: 'K' });
      if (Math.floor(this.t / 0.5) % 2 === 0) rect(ctx, tx - 2, L.inputY + 2, 2, 14, 'B');
      if (q.unit) drawText(ctx, q.unit, tx + 2, L.inputY + 8, { color: 'D' });
      keypad.draw(ctx);
    } else choices.draw(ctx);
    const empty = q.answerType === 'number' ? parseInput(this.input) === null : choices.sel < 0;
    keypad.ok.disabled = empty;
    keypad.ok.draw(ctx, '확인', { color: 'W' });
    if (L.memoHidden && this.memoOpen) {
      dither(ctx, 0, 0, screen.W, H, 0.5, 'K');
      rect(ctx, memo.rect.x - 1, memo.rect.y - 1, memo.rect.w + 2, memo.rect.h + 2, 'K');
      this.drawMemoBox(ctx, memo.rect);
      btnMemo.set(58, memo.rect.y + memo.rect.h + 4, 44, 16); btnMemo.draw(ctx, '확인', { color: 'W' });
    }
    if (this.phase === 'correct' || this.phase === 'leaving') this.drawCorrect(ctx);
    if (this.phase === 'wrong') this.drawWrong(ctx);
    if (this.phase === 'confirmQuit') this.drawQuit(ctx);
    drawEffects(ctx, null);
  },
  drawMemoBox(ctx, r) {
    rect(ctx, r.x, r.y, r.w, r.h, 'G'); rect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 'W');
    ctx.fillStyle = '#dcefff';
    for (let yy = r.y + 8; yy < r.y + r.h - 1; yy += 8) ctx.fillRect(r.x + 1, yy, r.w - 2, 1);
    drawText(ctx, '연습장', r.x + 3, r.y + 2, { color: 'G' });
    const b = btnErase; rect(ctx, b.x, b.y, b.w, b.h, b.pressT > 0 ? 'G' : 'L');
    drawSprite(ctx, 'eraser', b.x + 2, b.y + 2);
  },
  drawCorrect(ctx) {
    const H = screen.H;
    dither(ctx, 0, 0, screen.W, H, 0.5, 'K');
    drawWindow(ctx, 10, 60, 140, 90, 'W');
    drawText(ctx, '정답!', 80, 72, { scale: 3, align: 'center', color: 'N', shadow: 'K', bold: false });
  },
  drawWrong(ctx) {
    const H = screen.H;
    dither(ctx, 0, 0, screen.W, H, 0.5, 'K');
    drawWindow(ctx, 8, 16, 144, H - 28, 'W');
    drawText(ctx, '아쉬워요', 80, 24, { scale: 2, align: 'center', color: 'R', shadow: 'P' });
    btnOk2.set(30, H - 40, 100, 20);
    btnOk2.disabled = this.resultT < 0.5;
    btnOk2.draw(ctx, '확인', { color: 'W' });
  },
  drawQuit(ctx) {
    const H = screen.H;
    dither(ctx, 0, 0, screen.W, H, 0.6, 'K');
    drawWindow(ctx, 16, H / 2 - 40, 128, 80, 'K');
    btnYes.set(26, H / 2 + 12, 50, 18); btnNo.set(84, H / 2 + 12, 50, 18);
    btnYes.draw(ctx, '네', { color: 'W' }); btnNo.draw(ctx, '아니요', { color: 'W' });
  },
  drawOverlay(octx) {
    const L = this.L; if (!L) return;
    const H = screen.H;
    const asking = this.phase === 'answer';
    if (asking) drawBlock(octx, L.text, 10, L.textY);
    if (asking && this.q.answerType === 'choice') {
      choices.btns.forEach((b, i) => sysText(octx, this.q.choices[i], b.x + 20, b.y + 5 + (b.pressT > 0 ? 1 : 0), { width: 118, size: 8, color: 'K', maxLines: 1, shadow: false }));
    }
    if (asking && (!L.memoHidden || this.memoOpen)) memo.draw(octx);
    if (this.phase === 'correct' || this.phase === 'leaving') {
      sysText(octx, this.praise === '정답!' ? '다시 출발!' : this.praise, 10, 112, { width: 140, size: 8, color: 'B', align: 'center' });
      const last = this.q.solution[this.q.solution.length - 1];
      sysText(octx, last, 14, 126, { width: 132, size: 7, color: 'K', align: 'center', maxLines: 2 });
    }
    if (this.phase === 'wrong') {
      let y = 44;
      const q = this.q;
      const unit = q.unit ? ' ' + q.unit : '';
      y += sysText(octx, `내 답: ${this.myAnswer}${q.answerType === 'number' ? unit : ''}`, 14, y, { width: 132, size: 8, color: 'R', maxLines: 2 }).heightCells + 2;
      y += sysText(octx, `정답: ${q.answerType === 'number' ? fmt(q.answer) + unit : q.answer}`, 14, y, { width: 132, size: 8, color: 'N', maxLines: 2, shadow: 'K' }).heightCells + 6;
      y += sysText(octx, '힌트: ' + this.hint, 14, y, { width: 132, size: 7, color: 'O', maxLines: 2 }).heightCells + 4;
      const room = H - 44 - y;
      const sol = q.solution.join('\n');
      sysText(octx, sol, 14, y, { width: 132, size: 7, color: 'K', maxLines: Math.max(3, Math.floor(room / 9)) });
    }
    if (this.phase === 'confirmQuit') sysText(octx, '정말 그만할까요?', 16, H / 2 - 28, { width: 128, size: 9, color: 'W', align: 'center', shadow: 'D' });
  },
  onPointer(e) {
    const L = this.L; if (!L) return;
    if (this.phase === 'answer') {
      // 연습장 영역 터치는 키패드/버튼으로 전달하지 않는다
      if (!L.memoHidden || this.memoOpen) {
        if (e.type === 'down' && btnErase.hit(e.x, e.y)) { btnErase.press(); memo.clear(); return; }
        if (memo.onPointer(e)) return;
      }
    }
    if (e.type === 'up') { keypad.holdKey = null; return; }
    if (e.type !== 'down') return;
    if (this.phase === 'correct') { this.toRevive(); return; }
    if (this.phase === 'wrong') { if (btnOk2.hit(e.x, e.y, 2) && !btnOk2.disabled) { btnOk2.press(); play('select'); go('gameover'); } return; }
    if (this.phase === 'confirmQuit') {
      if (btnYes.hit(e.x, e.y)) { play('select'); game.endedByWrong = false; go('gameover'); }
      else if (btnNo.hit(e.x, e.y)) { play('select'); this.phase = 'answer'; }
      return;
    }
    if (this.phase !== 'answer') return;
    if (L.memoHidden) {
      if (btnMemo.hit(e.x, e.y)) { this.memoOpen = !this.memoOpen; play('select'); if (!this.memoOpen) btnMemo.set(104, 28, 44, 16); return; }
      if (this.memoOpen) return;
    }
    if (btnQuit.hit(e.x, e.y, 2)) { btnQuit.press(); play('select'); this.phase = 'confirmQuit'; return; }
    if (keypad.ok.hit(e.x, e.y, 1)) { if (!keypad.ok.disabled) { keypad.ok.press(); this.submit(); } return; }
    if (this.q.answerType === 'number') {
      const k = keypad.hit(e.x, e.y);
      if (k) { k.press(0.06); play('key'); this.input = typeKey(this.input, k.id); keypad.holdKey = k; keypad.holdT = 0; }
    } else {
      const i = choices.hit(e.x, e.y);
      if (i >= 0) { choices.btns[i].press(0.06); choices.sel = i; play('key'); }
    }
  },
  onKey(k) {
    if (this.phase === 'correct') { if (k === 'Enter' || k === ' ') this.toRevive(); return; }
    if (this.phase === 'wrong') { if (k === 'Enter' && this.resultT >= 0.5) go('gameover'); return; }
    if (this.phase !== 'answer') return;
    if (this.q.answerType === 'number') {
      if (/^[0-9.]$/.test(k)) { this.input = typeKey(this.input, k); play('key'); }
      else if (k === 'Backspace') this.input = typeKey(this.input, 'back');
    } else if (/^[1-4]$/.test(k)) choices.sel = Number(k) - 1;
    if (k === 'Enter') this.submit();
  },
};
