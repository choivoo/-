// 연습장(손가락 낙서). 보이는 해상도의 별도 캔버스 레이어에 그린다(선이 부드럽도록).
import { screen } from './screen.js';
import { PAL } from './palette.js';

export class Memo {
  constructor() { this.canvas = document.createElement('canvas'); this.rect = null; this.active = new Map(); }
  setRect(x, y, w, h) {
    const s = screen.scale;
    const same = this.rect && this.rect.x === x && this.rect.y === y && this.rect.w === w && this.rect.h === h && this.rect.s === s;
    if (same) return;
    this.rect = { x, y, w, h, s };
    this.canvas.width = w * s; this.canvas.height = h * s; // 크기가 바뀌면 지워진다
  }
  clear() { if (this.canvas.width) this.canvas.getContext('2d').clearRect(0, 0, this.canvas.width, this.canvas.height); }
  inside(e) { const r = this.rect; return r && e.x >= r.x && e.x < r.x + r.w && e.y >= r.y && e.y < r.y + r.h; }
  local(e) { return [e.px - (screen.offX + this.rect.x * screen.scale), e.py - (screen.offY + this.rect.y * screen.scale)]; }
  // 메모 영역 입력을 처리하면 true (키패드로 전달하지 않음)
  onPointer(e) {
    if (!this.rect) return false;
    if (e.type === 'down') {
      if (!this.inside(e)) return false;
      const p = this.local(e); this.active.set(e.id, p); this.dot(p); return true;
    }
    if (!this.active.has(e.id)) return false;
    if (e.type === 'move') { const p = this.local(e); this.line(this.active.get(e.id), p); this.active.set(e.id, p); }
    else this.active.delete(e.id);
    return true;
  }
  ctx() {
    const x = this.canvas.getContext('2d');
    x.strokeStyle = PAL.K; x.fillStyle = PAL.K; x.lineCap = 'round'; x.lineJoin = 'round';
    x.lineWidth = Math.max(2, 3 * screen.dpr); return x;
  }
  dot([a, b]) { const x = this.ctx(); x.beginPath(); x.arc(a, b, x.lineWidth / 2, 0, Math.PI * 2); x.fill(); }
  line(p0, p1) { const x = this.ctx(); x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); x.stroke(); }
  draw(octx) { if (this.rect) octx.drawImage(this.canvas, screen.offX + this.rect.x * screen.scale, screen.offY + this.rect.y * screen.scale); }
}
