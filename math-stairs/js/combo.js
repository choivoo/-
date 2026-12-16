// 콤보
import { CONFIG } from './config.js';
export class Combo {
  constructor() { this.reset(); this.max = 0; }
  reset() { this.count = 0; this.last = -99; }
  // 오를 때 호출. 새로 도달한 마일스톤 숫자 또는 0 반환
  step(t) {
    this.count = (t - this.last <= CONFIG.COMBO_WINDOW) ? this.count + 1 : 1;
    this.last = t;
    if (this.count > this.max) this.max = this.count;
    return CONFIG.COMBO_MILESTONES.includes(this.count) ? this.count : 0;
  }
}
