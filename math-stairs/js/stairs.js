// 계단 생성 + 원형 버퍼(재사용 풀)
import { CONFIG } from './config.js';
import { mulberry32, weighted } from './rng.js';

export function runWeightsFor(index) {
  let w = CONFIG.RUN_WEIGHTS[0][1];
  for (const [from, ws] of CONFIG.RUN_WEIGHTS) if (index >= from) w = ws;
  return w;
}

export class Stairs {
  constructor(seed) {
    this.rng = mulberry32(seed);
    this.size = CONFIG.STAIR_POOL;
    this.buf = Array.from({ length: this.size }, () => ({ index: -1, x: 0, dir: 1 }));
    this.top = -1;      // 만들어진 가장 높은 계단 index
    this.runLeft = 0;
    this.curDir = this.rng() < 0.5 ? 1 : -1;
    this.push(0);
    this.ensure(40);
  }
  push(x) {
    const index = this.top + 1;
    const limit = CONFIG.STAIR_X_LIMIT;
    if (this.runLeft <= 0) {
      if (index > 0) this.curDir = -this.curDir;
      this.runLeft = Number(weighted(runWeightsFor(index), this.rng)) + 1;
    }
    let dir = this.curDir;
    if (Math.abs(x + dir) > limit) { // 가장자리에 닿으면 강제로 방향 바꾸기
      dir = -dir; this.curDir = dir;
      this.runLeft = Number(weighted(runWeightsFor(index), this.rng)) + 1;
    }
    this.runLeft--;
    const s = this.buf[index % this.size];
    s.index = index; s.x = x; s.dir = dir;
    this.top = index;
  }
  ensure(upTo) { while (this.top < upTo) { const t = this.get(this.top); this.push(t.x + t.dir); } }
  get(i) {
    if (i > this.top) this.ensure(i);
    const s = this.buf[i % this.size];
    return s.index === i ? s : null;
  }
}

// 입력 하나의 결과를 판단하는 순수 함수.
// action: 'climb' | 'turn'. 반환: { ok, facing }
export function judgeStep(stairs, at, facing, action) {
  const f = action === 'turn' ? -facing : facing;
  const s = stairs.get(at);
  return { ok: !!s && s.dir === f, facing: f };
}
