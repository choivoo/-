// 교사 설정 (타이틀에서 로고를 2초 길게 누르면 열림)
import { game, go } from '../game.js';
import { screen, captureMargin } from '../screen.js';
import { drawWindow, Button, rect } from '../ui.js';
import { drawText } from '../font.js';
import { sysText } from '../text.js';
import { store, DEFAULT_TEACHER } from '../storage.js';
import { play } from '../audio.js';
import { GENERATORS } from '../quiz.js';

const TYPES = Object.keys(GENERATORS);
const DIFF = ['auto', 'easy', 'normal', 'hard'];
const DIFF_NAME = { auto: '자동', easy: '쉬움만', normal: '보통만', hard: '어려움만' };
const b = {
  minus: new Button('minus', 96, 0, 18, 16, { fill: 'B' }), plus: new Button('plus', 134, 0, 18, 16, { fill: 'B' }),
  diff: new Button('diff', 86, 0, 66, 16, { fill: 'T' }), pi: new Button('pi', 86, 0, 66, 16, { fill: 'T' }),
  stats: new Button('stats', 10, 0, 66, 18, { fill: 'B' }), reset: new Button('reset', 84, 0, 66, 18, { fill: 'R' }),
  close: new Button('close', 45, 0, 70, 20, { fill: 'N' }),
};
const typeBtns = TYPES.map((t, i) => new Button(t, 10 + (i % 5) * 28, 0, 26, 14));

export const teacherScene = {
  name: 'teacher', mode: 'main', confirm: 0, msg: '',
  enter() { this.mode = 'main'; this.confirm = 0; this.msg = ''; },
  update(dt) { for (const k in b) b[k].update(dt); },
  draw(ctx) {
    const H = screen.H, T = store.teacher;
    rect(ctx, 0, 0, screen.W, H, 'D'); captureMargin(ctx, '#3d2c5e');
    drawWindow(ctx, 4, 4, 152, H - 8, 'W');
    if (this.mode === 'stats') return this.drawStats(ctx);
    let y = 30;
    b.minus.set(96, y, 18, 16); b.plus.set(134, y, 18, 16);
    b.minus.draw(ctx, '-', { color: 'W' }); b.plus.draw(ctx, '+', { color: 'W' });
    drawText(ctx, String(T.revives), 124, y + 2, { scale: 2, align: 'center', color: 'K' });
    y = 52; b.diff.set(86, y, 66, 16); b.diff.draw(ctx, null);
    y = 74; b.pi.set(86, y, 66, 16); b.pi.draw(ctx, null);
    y = 112;
    typeBtns.forEach((tb, i) => {
      tb.set(10 + (i % 5) * 28, y + Math.floor(i / 5) * 17, 26, 14);
      const on = T.enabled[tb.id] !== false;
      rect(ctx, tb.x, tb.y, tb.w, tb.h, 'K'); rect(ctx, tb.x + 1, tb.y + 1, tb.w - 2, tb.h - 2, on ? 'N' : 'G');
      drawText(ctx, tb.id, tb.x + tb.w / 2, tb.y + 4, { align: 'center', color: on ? 'W' : 'K' });
    });
    y = 170;
    b.stats.set(10, y, 66, 18); b.reset.set(84, y, 66, 18);
    b.stats.draw(ctx, null); b.reset.draw(ctx, null);
    b.close.set(45, H - 30, 70, 20); b.close.draw(ctx, null);
  },
  drawStats(ctx) {
    const H = screen.H;
    TYPES.forEach((t, i) => {
      const y = 30 + i * Math.min(12, Math.floor((H - 70) / 15));
      const s = store.typeStats[t] || { c: 0, n: 0 };
      drawText(ctx, t, 10, y, { color: 'K' });
      rect(ctx, 26, y, 80, 7, 'L');
      if (s.n) rect(ctx, 26, y, Math.round((80 * s.c) / s.n), 7, 'N');
      drawText(ctx, `${s.c}/${s.n}`, 110, y, { color: 'K' });
    });
    b.close.set(45, H - 30, 70, 20); b.close.draw(ctx, null);
  },
  drawOverlay(octx) {
    const H = screen.H, T = store.teacher;
    const o = { width: 80, size: 8, color: 'K', maxLines: 1 };
    sysText(octx, this.mode === 'stats' ? '유형별 정답률' : '교사 설정', 10, 10, { width: 140, size: 10, color: 'B', maxLines: 1 });
    if (this.mode === 'stats') {
      sysText(octx, '닫기', b.close.x, b.close.y + 5, { width: 70, size: 8, color: 'W', align: 'center', shadow: 'K' });
      return;
    }
    sysText(octx, '부활 횟수', 10, 33, o);
    sysText(octx, '문제 난이도', 10, 55, o);
    sysText(octx, DIFF_NAME[T.difficulty], 86, 55, { width: 66, size: 8, color: 'W', align: 'center', shadow: 'K' });
    sysText(octx, '원주율', 10, 77, o);
    sysText(octx, T.piFixed ? '3.14만' : '자동', 86, 77, { width: 66, size: 8, color: 'W', align: 'center', shadow: 'K' });
    sysText(octx, '출제 유형 (눌러서 켜기/끄기)', 10, 98, { width: 140, size: 7, color: 'K', maxLines: 1 });
    sysText(octx, '통계 보기', b.stats.x, 174, { width: 66, size: 7, color: 'W', align: 'center', shadow: 'K' });
    const rl = ['기록 초기화', '정말 지울까요?', '한 번 더 누르면 삭제'][this.confirm];
    sysText(octx, rl, b.reset.x, 174, { width: 66, size: 6, color: 'W', align: 'center', shadow: 'K', maxLines: 1 });
    if (this.msg) sysText(octx, this.msg, 10, 194, { width: 140, size: 7, color: 'N', maxLines: 2 });
    sysText(octx, '닫기', b.close.x, b.close.y + 5, { width: 70, size: 8, color: 'W', align: 'center', shadow: 'K' });
  },
  onPointer(e) {
    if (e.type !== 'down') return;
    const T = store.teacher;
    const hit = (k) => b[k].hit(e.x, e.y, 2) && (b[k].press(), play('select'), true);
    if (hit('close')) { if (this.mode === 'stats') this.mode = 'main'; else { store.saveTeacher(); game.revivesMax = T.revives; go('title'); } return; }
    if (this.mode === 'stats') return;
    if (hit('minus')) T.revives = Math.max(0, T.revives - 1);
    else if (hit('plus')) T.revives = Math.min(9, T.revives + 1);
    else if (hit('diff')) T.difficulty = DIFF[(DIFF.indexOf(T.difficulty) + 1) % DIFF.length];
    else if (hit('pi')) T.piFixed = !T.piFixed;
    else if (hit('stats')) this.mode = 'stats';
    else if (hit('reset')) {
      this.confirm++;
      if (this.confirm >= 3) { store.resetRecords(); this.confirm = 0; this.msg = '기록을 지웠어요.'; }
    } else {
      const tb = typeBtns.find((x) => x.hit(e.x, e.y));
      if (tb) { T.enabled[tb.id] = T.enabled[tb.id] === false; play('select'); }
    }
    store.saveTeacher(); game.revivesMax = T.revives;
  },
  onKey(k) { if (k === 'Escape') { store.saveTeacher(); go('title'); } },
};
export { DEFAULT_TEACHER };
