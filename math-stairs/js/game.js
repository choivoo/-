// 전역 game 객체 하나 + 장면 전환
import { CONFIG } from './config.js';

export const game = {
  scene: null,          // 현재 장면 객체
  floor: 0,             // 현재 층수(점수)
  best: 0,              // 최고 층수
  revivesUsed: 0,       // 이번 판 부활 횟수
  revivesMax: CONFIG.REVIVES_MAX,
  quizCorrectThisRun: 0,
  quizTotalThisRun: 0,
  combo: 0,
  maxCombo: 0,
  muted: true,
  debug: false,
  runSeed: 0,
  seedFixed: null,
  time: 0,              // 장면 공용 타이머
  // 내부용
  scenes: {}, next: null, fadeT: 0, lockT: 0, god: false,
  lastQuizType: null, lastQuizText: null, endedByWrong: false, updateReady: false,
  newRecord: false,
};

export function registerScene(s) { game.scenes[s.name] = s; }

// 장면 전환: 0.15초 디더링 페이드(앞 절반 덮기, 뒤 절반 걷기). 전환 중 입력 무시.
export function go(name, params = {}) {
  if (game.next) return;
  game.next = { name, params, switched: false };
  game.fadeT = CONFIG.FADE_TIME;
}
export function switchNow(name, params = {}) {
  if (game.scene && game.scene.exit) game.scene.exit();
  game.scene = game.scenes[name];
  game.time = 0; game.lockT = 0;
  game.scene.enter && game.scene.enter(params);
}
export function updateTransition(dt) {
  if (!game.next) return;
  game.fadeT -= dt;
  if (!game.next.switched && game.fadeT <= CONFIG.FADE_TIME / 2) { game.next.switched = true; switchNow(game.next.name, game.next.params); }
  if (game.fadeT <= 0) { game.next = null; game.fadeT = 0; }
}
export function fadeLevel() {
  if (!game.next) return 0;
  const h = CONFIG.FADE_TIME / 2;
  return game.next.switched ? Math.max(0, game.fadeT / h) : Math.min(1, (CONFIG.FADE_TIME - game.fadeT) / h);
}
