// 주인공 '콤피' 상태와 애니메이션
import { CONFIG } from './config.js';

export const stairWX = (s) => s.x * CONFIG.TILE_W;
export const stairWY = (i) => -i * CONFIG.TILE_H;

export class Player {
  constructor() { this.reset(); }
  reset() {
    this.at = 0; this.facing = 1;
    this.wx = 0; this.wy = 0; this.fx = 0; this.fy = 0; this.tx = 0; this.ty = 0;
    this.tw = 0; this.standT = 0; this.inv = 0;
    this.state = 'stand'; this.vx = 0; this.vy = 0; this.spinT = 0; this.visible = true;
    this.trail = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
  }
  placeAt(stairs, i) {
    const s = stairs.get(i);
    this.at = i; this.wx = this.tx = stairWX(s); this.wy = this.ty = stairWY(i); this.tw = 0; this.state = 'stand';
  }
  moveTo(stairs, i) {
    // 이동 중 다음 입력이 오면 현재 보간을 끝내고 새 이동 시작
    this.trail[1] = this.trail[0]; this.trail[0] = { x: this.tx, y: this.ty };
    this.fx = this.tx; this.fy = this.ty;
    const s = stairs.get(i);
    this.at = i; this.tx = stairWX(s); this.ty = stairWY(i);
    this.tw = CONFIG.STEP_TWEEN; this.state = 'climb';
  }
  startFall(dir) { this.state = 'fall'; this.vx = dir * 45; this.vy = -70; this.spinT = 0; this.tw = 0; }
  update(dt) {
    this.standT += dt;
    if (this.inv > 0) this.inv -= dt;
    if (this.state === 'climb') {
      this.tw -= dt;
      const k = Math.min(1, 1 - this.tw / CONFIG.STEP_TWEEN);
      this.wx = this.fx + (this.tx - this.fx) * k;
      this.wy = this.fy + (this.ty - this.fy) * k - Math.sin(k * Math.PI) * CONFIG.STEP_HOP;
      if (this.tw <= 0) { this.state = 'stand'; this.wx = this.tx; this.wy = this.ty; this.standT = 0; }
    } else if (this.state === 'fall') {
      this.spinT += dt;
      // 처음 0.12초는 실수 방향으로 반 칸 이동, 그 뒤 중력 낙하
      this.vy += CONFIG.FALL_GRAVITY * dt;
      this.wx += this.vx * dt * (this.spinT < 0.12 ? 1 : 0.25);
      this.wy += this.vy * dt;
    }
  }
  frame() {
    if (this.state === 'fall') return { name: 'compyFall', flip: Math.floor(this.spinT / 0.08) % 2 === 1 };
    if (this.state === 'climb') {
      const k = 1 - this.tw / CONFIG.STEP_TWEEN;
      return { name: k < 0.5 ? 'compyClimbA' : 'compyClimbB', flip: this.facing < 0 };
    }
    return { name: Math.floor(this.standT / 0.5) % 2 ? 'compyStandB' : 'compyStandA', flip: this.facing < 0 };
  }
}
