// 캐릭터 도감: 희귀도별 카드, 해금 조건, 선택, 코인 교환
import { go } from '../game.js';
import { screen, captureMargin } from '../screen.js';
import { rect, drawWindow, Button, dither } from '../ui.js';
import { drawText } from '../font.js';
import { sysText } from '../text.js';
import { store } from '../storage.js';
import { play } from '../audio.js';
import { CHARACTERS, RARITY, drawChar, unlockText, buy, checkUnlocks } from '../characters.js';
import { ring, updateEffects, drawEffects } from '../effects.js';

const btnAct = new Button('act', 84, 0, 66, 20, { fill: 'N' });
const btnClose = new Button('close', 10, 0, 66, 20, { fill: 'G' });

export const charsScene = {
  name: 'chars', sel: 0, t: 0, msg: '',
  enter() { checkUnlocks(); this.sel = Math.max(0, CHARACTERS.findIndex((c) => c.id === store.selected)); this.t = 0; this.msg = ''; },
  update(dt) { this.t += dt; updateEffects(dt); btnAct.update(dt); btnClose.update(dt); },
  card(i) { return { x: 7 + (i % 3) * 50, y: 24 + Math.floor(i / 3) * 45, w: 47, h: 42 }; },
  draw(ctx) {
    const H = screen.H;
    rect(ctx, 0, 0, screen.W, H, 'D'); captureMargin(ctx, '#3d2c5e');
    dither(ctx, 0, 0, screen.W, H, 0.25, 'K');
    drawText(ctx, '★' + store.coins, 154, 6, { align: 'right', color: 'Y', shadow: 'K' });
    CHARACTERS.forEach((c, i) => {
      const r = this.card(i), own = store.owned.includes(c.id), sel = i === this.sel;
      rect(ctx, r.x, r.y, r.w, r.h, sel ? 'Y' : RARITY[c.rarity].color);
      rect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, own ? 'W' : 'G');
      drawChar(ctx, Math.floor(this.t * 2 + i) % 2 ? 'compyStandB' : 'compyStandA', r.x + 7, r.y + 4, false, c.id, 2, !own);
      drawText(ctx, c.rarity, r.x + 3, r.y + 3, { color: RARITY[c.rarity].color });
      if (store.selected === c.id) drawText(ctx, '★', r.x + r.w - 8, r.y + 3, { color: 'O' });
    });
    const dy = 24 + 4 * 45 + 2;
    this.dy = dy;
    drawWindow(ctx, 4, dy, 152, H - dy - 4, 'W');
    const c = CHARACTERS[this.sel], own = store.owned.includes(c.id);
    btnClose.set(10, H - 28, 66, 20); btnAct.set(84, H - 28, 66, 20);
    btnAct.disabled = own ? store.selected === c.id : !(c.unlock.type === 'coins' && store.coins >= c.unlock.v);
    btnClose.draw(ctx, null); btnAct.draw(ctx, null);
    drawEffects(ctx, null);
  },
  drawOverlay(octx) {
    const c = CHARACTERS[this.sel], own = store.owned.includes(c.id), H = screen.H;
    sysText(octx, '캐릭터 도감', 6, 5, { width: 100, size: 9, color: 'W', shadow: 'K', maxLines: 1 });
    const n = store.owned.length;
    sysText(octx, `[${RARITY[c.rarity].name}] ${own ? c.name : '???'}  (${n}/${CHARACTERS.length})`, 9, this.dy + 4, { width: 142, size: 8, color: 'K', maxLines: 1 });
    sysText(octx, own ? c.desc : '얻는 법: ' + unlockText(c), 9, this.dy + 16, { width: 142, size: 7, color: own ? 'D' : 'R', maxLines: 2 });
    if (this.msg) sysText(octx, this.msg, 9, this.dy + 27, { width: 142, size: 7, color: 'N', maxLines: 1 });
    sysText(octx, '닫기', 10, H - 23, { width: 66, size: 8, color: 'W', align: 'center', shadow: 'K', maxLines: 1 });
    const label = own ? (store.selected === c.id ? '사용 중' : '선택') : c.unlock.type === 'coins' ? `★${c.unlock.v} 교환` : '잠김';
    sysText(octx, label, 84, H - 23, { width: 66, size: 8, color: 'W', align: 'center', shadow: 'K', maxLines: 1 });
  },
  onPointer(e) {
    if (e.type !== 'down') return;
    const i = CHARACTERS.findIndex((_, k) => { const r = this.card(k); return e.x >= r.x && e.x < r.x + r.w && e.y >= r.y && e.y < r.y + r.h; });
    if (i >= 0) { this.sel = i; this.msg = ''; play('select'); return; }
    if (btnClose.hit(e.x, e.y, 2)) { play('select'); go('title'); return; }
    if (btnAct.hit(e.x, e.y, 2) && !btnAct.disabled) {
      btnAct.press();
      const c = CHARACTERS[this.sel];
      if (!store.owned.includes(c.id)) { if (buy(c)) { this.msg = `${c.name} 획득!`; play('record'); const r = this.card(this.sel); ring(r.x + 23, r.y + 20, 0, false, 30); } return; }
      store.selected = c.id; store.saveChars(); play('select');
    }
  },
  onKey(k) { if (k === 'Escape') go('title'); },
};
