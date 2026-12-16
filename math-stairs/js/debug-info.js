// 디버그 표시용 수치
import { game } from './game.js';
import { world } from './world.js';
import { drainRate, gainAmount } from './gauge.js';
export function drawRateInfo() {
  return [`F${game.floor}`, `G${Math.round(world.gauge.value)}`, `-${drainRate(game.floor)}`, `+${gainAmount(game.floor).toFixed(1)}`];
}
