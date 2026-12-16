// 진입점: 게임 루프, 상태 머신, 서비스 워커 등록
import { CONFIG } from './config.js';
import { game, registerScene, switchNow, go, updateTransition, fadeLevel } from './game.js';
import { screen, initScreen, present, enterFullscreen } from './screen.js';
import { initInput, setInputHandler, flushInput, keyAction, input } from './input.js';
import { warmSprites } from './sprites.js';
import { store } from './storage.js';
import { setMuted, ensureAudio } from './audio.js';
import { dither } from './ui.js';
import { toggleMute } from './main-helpers.js';
import { initDebug, debugFrame, drawDebug, debugKey, galleryScene } from './debug.js';
import { titleScene } from './scenes/title.js';
import { playScene } from './scenes/play.js';
import { fallScene } from './scenes/fall.js';
import { quizScene } from './scenes/quiz.js';
import { reviveScene } from './scenes/revive.js';
import { gameoverScene } from './scenes/gameover.js';
import { rotateScene } from './scenes/rotate.js';
import { helpScene } from './scenes/help.js';
import { teacherScene } from './scenes/teacher.js';
import { charsScene } from './scenes/chars.js';
import { checkUnlocks, tickChars } from './characters.js';

const canvas = document.getElementById('game');
initScreen(canvas);
initInput(canvas);
initDebug(new URLSearchParams(location.search));
store.load();
game.best = store.best; game.muted = store.muted; game.revivesMax = store.teacher.revives;
setMuted(store.muted);
checkUnlocks();
warmSprites();
[titleScene, playScene, fallScene, quizScene, reviveScene, gameoverScene, helpScene, teacherScene, galleryScene, charsScene].forEach(registerScene);
switchNow('title');

// 첫 사용자 입력에서 오디오 준비(자동 재생 정책)
input.firstGesture.push(() => { if (!game.muted) ensureAudio(); });

const rotateNeeded = () => screen.coarse && !screen.portrait;

setInputHandler((ev) => {
  if (rotateNeeded()) return;                 // 가로 안내 중 입력 무시
  if (ev.type === 'key') {
    if (debugKey(ev.key)) return;
    if (ev.key === 'm' || ev.key === 'M') { toggleMute(); return; }
    if (ev.key === 'f' || ev.key === 'F') { enterFullscreen(); return; }
    if (game.next || game.lockT > 0) return;
    const s = game.scene;
    if (s.onKey) s.onKey(ev.key, keyAction(ev.key));
    return;
  }
  if (game.next) return;                      // 전환 중 입력 무시
  if (game.lockT > 0 && ev.type === 'down') return;
  game.scene.onPointer && game.scene.onPointer(ev);
});

// 페이지가 숨겨지면 멈추고, 플레이 중이면 일시정지
let running = true, last = performance.now();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { running = false; if (game.scene === playScene) playScene.pause(); }
  else { running = true; last = performance.now(); requestAnimationFrame(loop); }
});
// 플레이 중 전체 화면이 풀리면 일시정지
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && game.scene === playScene) playScene.pause(); });

let wasRotate = false;
function loop(now) {
  if (!running) return;
  const t0 = performance.now();
  const dt = Math.min(0.05, (now - last) / 1000); // 탭 전환 후 순간이동 방지
  last = now;
  const ctx = screen.ictx;
  const rot = rotateNeeded();
  if (rot && !wasRotate && game.scene === playScene) playScene.pause();
  wasRotate = rot;
  flushInput();
  if (rot) {
    rotateScene.update(dt); rotateScene.draw(ctx);
    present(); rotateScene.drawOverlay(screen.ctx);
  } else {
    if (game.lockT > 0) game.lockT -= dt;
    game.time += dt; tickChars(dt);
    updateTransition(dt);
    game.scene.update(dt);
    game.scene.draw(ctx);
    const f = fadeLevel();
    if (f > 0) dither(ctx, 0, 0, screen.W, screen.H, f, 'K');
    if (!game.debugHidden) drawDebug(ctx);
    present();
    if (game.scene.drawOverlay && f < 0.5) game.scene.drawOverlay(screen.ctx);
  }
  debugFrame(dt, performance.now() - t0);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// 서비스 워커 (file:// 에서는 건너뜀)
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./service-worker.js').then((reg) => {
    const markUpdate = (w) => w && w.addEventListener('statechange', () => {
      if (w.state === 'installed' && navigator.serviceWorker.controller) game.updateReady = true;
    });
    if (reg.waiting && navigator.serviceWorker.controller) game.updateReady = true;
    reg.addEventListener('updatefound', () => markUpdate(reg.installing));
  }).catch((e) => console.info('서비스 워커 등록 실패:', e));
} else if (location.protocol === 'file:') {
  console.info('file:// 로 열려 서비스 워커를 건너뜁니다. README의 로컬 서버 실행 방법을 참고하세요.');
}
