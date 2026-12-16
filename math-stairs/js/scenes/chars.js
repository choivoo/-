// 캐릭터 도감: 페이지(16칸), 희귀도 거르기, 해금 조건·진행도, 선택, 코인 교환
import { go } from '../game.js';
import { screen, captureMargin } from '../screen.js';
import { rect, drawWindow, Button, dither } from '../ui.js';
import { drawText } from '../font.js';
import { sysText } from '../text.js';
import { store } from '../storage.js';
import { play } from '../audio.js';
import { CHARACTERS, RARITY, drawChar, unlockText, buy, checkUnlocks, progressOf } from '../characters.js';
import { ring, updateEffects, drawEffects, clearEffects } from '../effects.js';

const btnAct = new Button('act', 84, 0, 66, 18, { fill: 'N' });
const btnClose = new Button('close', 6, 0, 40, 18, { fill: 'G' });
const btnPrev = new Button('prev', 50, 0, 16, 18, { fill: 'B' }), btnNext = new Button('next', 66 + 2, 0, 16, 18, { fill: 'B' });
const btnFilter = new Button('filter', 104, 3, 34, 14, { fill: 'T' });
const FILTERS = ['ALL', 'N', 'R', 'E', 'L', 'M'];
const PER = 16;

export const charsScene = {
  name: 'chars', sel: 0, page: 0, t: 0, msg: '', filter: 0,
  list() { const f = FILTERS[this.filter]; return f === 'ALL' ? CHARACTERS : CHARACTERS.filter((c) => c.rarity === f); },
  enter() {
    clearEffects(); checkUnlocks();
    const L = this.list(); const i = Math.max(0, L.findIndex((c) => c.id === store.selected));
    this.sel = i; this.page = Math.floor(i / PER); this.t = 0; this.msg = '';
  },
  update(dt) { this.t += dt; updateEffects(dt); for (const b of [btnAct, btnClose, btnPrev, btnNext, btnFilter]) b.update(dt); },
  card(k) { return { x: 4 + (k % 4) * 38, y: 20 + Math.floor(k / 4) * 39, w: 36, h: 37 }; },
  draw(ctx) {
    const H = screen.H, L = this.list();
    rect(ctx, 0, 0, screen.W, H, 'D'); captureMargin(ctx, '#3d2c5e');
    dither(ctx, 0, 0, screen.W, H, 0.25, 'K');
    drawText(ctx, '★' + store.coins, 157, 6, { align: 'right', color: 'Y', shadow: 'K' });
    btnFilter.draw(ctx, FILTERS[this.filter], { color: 'W' });
    for (let k = 0; k < PER; k++) {
      const c = L[this.page * PER + k]; if (!c) break;
      const r = this.card(k), own = store.owned.includes(c.id), sel = this.page * PER + k === this.sel;
      const rc = c.rarity === 'M' ? ['R', 'O', 'Y', 'N', 'S', 'P'][Math.floor(this.t * 6 + k) % 6] : RARITY[c.rarity].color;
      rect(ctx, r.x, r.y, r.w, r.h, sel ? 'W' : rc);
      if (sel) rect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, rc);
      rect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, own ? 'L' : 'G');
      drawChar(ctx, Math.floor(this.t * 2 + k) % 2 ? 'compyStandB' : 'compyStandA', r.x + 2, r.y + 3, false, c.id, 2, !own);
      
      if (store.selected === c.id) drawText(ctx, '★', r.x + r.w - 8, r.y + 3, { color: 'O', shadow: 'K' });
    }
    const dy = 20 + 4 * 39 + 1; this.dy = dy;
    drawWindow(ctx, 4, dy, 152, H - dy - 4, 'W');
    const c = L[this.sel] || L[0];
    if (c) {
      drawChar(ctx, Math.floor(this.t * 3) % 2 ? 'compyClimbA' : 'compyClimbB', 8, dy + 4, false, c.id, 2, !store.owned.includes(c.id));
      if (!store.owned.includes(c.id) && c.unlock.type !== 'coins') {
        const p = progressOf(c); rect(ctx, 44, dy + 30, 104, 5, 'K'); rect(ctx, 45, dy + 31, Math.round(102 * p.ratio), 3, 'N');
      }
    }
    const pages = Math.max(1, Math.ceil(L.length / PER));
    btnClose.set(6, H - 24, 40, 18); btnPrev.set(50, H - 24, 18, 18); btnNext.set(92, H - 24, 18, 18); btnAct.set(114, H - 24, 40, 18);
    btnPrev.disabled = this.page === 0; btnNext.disabled = this.page >= pages - 1;
    const own = c && store.owned.includes(c.id);
    btnAct.disabled = !c || (own ? store.selected === c.id : !(c.unlock.type === 'coins' && store.coins >= c.unlock.v));
    btnClose.draw(ctx, null); btnPrev.draw(ctx, null); btnNext.draw(ctx, null); btnAct.draw(ctx, null);
    
    drawEffects(ctx, null);
  },
  drawOverlay(octx) {
    const H = screen.H, L = this.list(), c = L[this.sel] || L[0];
    const total = CHARACTERS.length, n = store.owned.filter((id) => CHARACTERS.some((x) => x.id === id)).length;
    sysText(octx, `도감 ${n}/${total}`, 4, 5, { width: 90, size: 8, color: 'W', shadow: 'K', maxLines: 1 });
    if (c) {
      const own = store.owned.includes(c.id);
      sysText(octx, `[${RARITY[c.rarity].name}] ${own ? c.name : '???'}`, 44, this.dy + 4, { width: 110, size: 8, color: 'K', maxLines: 1 });
      const p = progressOf(c);
      const line = own ? (store.selected === c.id ? '사용 중인 캐릭터' : '탭해서 [선택]') : `얻는 법: ${unlockText(c)}${c.unlock.type !== 'coins' ? ` (${p.now}/${p.need})` : ''}`;
      sysText(octx, this.msg || line, 44, this.dy + 16, { width: 110, size: 6, color: this.msg ? 'N' : own ? 'D' : 'R', maxLines: 2 });
    }
    const pg = Math.max(1, Math.ceil(L.length / PER));
    sysText(octx, '◀', 50, H - 20, { width: 18, size: 7, color: 'W', align: 'center', maxLines: 1 });
    sysText(octx, '▶', 92, H - 20, { width: 18, size: 7, color: 'W', align: 'center', maxLines: 1 });
    sysText(octx, `${this.page + 1}/${pg}`, 68, H - 19, { width: 24, size: 6, color: 'W', align: 'center', shadow: 'K', maxLines: 1 });
    sysText(octx, '닫기', 6, H - 20, { width: 40, size: 7, color: 'W', align: 'center', shadow: 'K', maxLines: 1 });
    const own = c && store.owned.includes(c.id);
    const label = !c ? '' : own ? (store.selected === c.id ? '사용중' : '선택') : c.unlock.type === 'coins' ? `★${c.unlock.v}` : '잠김';
    sysText(octx, label, 114, H - 20, { width: 40, size: 7, color: 'W', align: 'center', shadow: 'K', maxLines: 1 });
  },
  onPointer(e) {
    if (e.type !== 'down') return;
    const L = this.list(), pages = Math.ceil(L.length / PER);
    for (let k = 0; k < PER; k++) {
      const r = this.card(k), idx = this.page * PER + k;
      if (L[idx] && e.x >= r.x && e.x < r.x + r.w && e.y >= r.y && e.y < r.y + r.h) { this.sel = idx; this.msg = ''; play('select'); return; }
    }
    if (btnFilter.hit(e.x, e.y, 2)) { btnFilter.press(); this.filter = (this.filter + 1) % FILTERS.length; this.page = 0; this.sel = 0; this.msg = ''; play('select'); return; }
    if (btnClose.hit(e.x, e.y, 2)) { play('select'); go('title'); return; }
    if (btnPrev.hit(e.x, e.y, 2) && this.page > 0) { btnPrev.press(); this.page--; this.sel = this.page * PER; this.msg = ''; play('select'); return; }
    if (btnNext.hit(e.x, e.y, 2) && this.page < pages - 1) { btnNext.press(); this.page++; this.sel = this.page * PER; this.msg = ''; play('select'); return; }
    if (btnAct.hit(e.x, e.y, 2) && !btnAct.disabled) {
      btnAct.press(); const c = L[this.sel];
      if (!store.owned.includes(c.id)) {
        if (buy(c)) { this.msg = `${c.name} 획득!`; play('record'); ring(26, this.dy + 20, 0, false, 30); }
        return;
      }
      store.selected = c.id; store.saveChars(); play('select');
    }
  },
  onKey(k) {
    if (k === 'Escape') go('title');
    else if (k === 'ArrowRight') this.onPointer({ type: 'down', x: btnNext.x + 2, y: btnNext.y + 2 });
    else if (k === 'ArrowLeft') this.onPointer({ type: 'down', x: btnPrev.x + 2, y: btnPrev.y + 2 });
  },
};
