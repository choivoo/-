// 시간 게이지와 난이도 곡선
import { GAUGE } from './config.js';

export const drainRate = (floor) => Math.min(GAUGE.DRAIN_MAX, GAUGE.DRAIN_BASE + Math.floor(floor / GAUGE.DRAIN_FLOOR_DIV));
export const gainAmount = (floor) => Math.max(GAUGE.GAIN_MIN, GAUGE.GAIN_BASE - floor / GAUGE.GAIN_FLOOR_DIV);

export class Gauge {
  constructor() { this.value = 100; }
  reset() { this.value = 100; }
  tick(dt, floor) { this.value = Math.max(0, this.value - drainRate(floor) * dt); return this.value <= 0; }
  step(floor) { this.value = Math.min(100, this.value + gainAmount(floor)); }
  add(v) { this.value = Math.min(100, this.value + v); }
}
