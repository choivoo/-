// 플레이·떨어짐·부활·문제 장면이 함께 쓰는 "세계"(계단, 주인공, 카메라, 게이지, 배경)와 HUD 그리기
import { CONFIG } from './config.js';
import { game } from './game.js';
import { screen } from './screen.js';
import { Stairs } from './stairs.js';
import { Player, stairWX, stairWY } from './player.js';
import { Camera } from './camera.js';
import { Gauge } from './gauge.js';
import { Combo } from './combo.js';
import { Background } from './background.js';
import { drawSprite } from './sprites.js';
import { drawText } from './font.js';
import { rect, drawButton, drawGaugeBar, drawLives, dither, Button } from './ui.js';
import { drawEffects, fx } from './effects.js';
import { isMuted } from './audio.js';
import { drawChar, charById } from './characters.js';
import { store } from './storage.js';

export const world = {
  stairs: null, player: new Player(), cam: new Camera(), gauge: new Gauge(), combo: new Combo(), bg: new Background(1),
  btnTurn: new Button('turn', 0, 0, 64, 40, { fill: 'T' }), btnClimb: new Button('climb', 0, 0, 64, 40, { fill: 'B' }),
  btnSound: new Button('sound', 142, 4, 14, 14),
  hideStairsAbove: -1,
};

export function layout() {
  const H = screen.H;
  const btnTop = Math.round(H * (1 - CONFIG.BUTTON_AREA_RATIO));
  const gameTop = 34;
  const anchorY = Math.round(btnTop - 0.4 * (btnTop - gameTop));
  const by = btnTop + Math.round((H - btnTop - 40) / 2);
  world.btnTurn.set(8, by, 64, 40); world.btnClimb.set(88, by, 64, 40);
  return { H, btnTop, gameTop, anchorY };
}

export function newRun(seed) {
  game.runSeed = seed;
  world.stairs = new Stairs(seed);
  world.player.reset(); world.player.placeAt(world.stairs, 0);
  world.cam.follow = true; world.cam.snap(world.player.wx, world.player.wy);
  world.gauge.reset(); world.combo = new Combo();
  world.bg = new Background(seed % 1000); world.bg.setFloor(0, true);
  game.floor = 0; game.revivesUsed = 0; game.quizCorrectThisRun = 0; game.quizTotalThisRun = 0;
  game.combo = 0; game.maxCombo = 0; game.lastQuizType = null; game.lastQuizText = null; game.endedByWrong = false; game.newRecord = false;
}

export function toScreen(wx, wy) {
  const { anchorY } = layout();
  return [Math.round(wx - world.cam.x + 80) + fx.ox, Math.round(wy - world.cam.y + anchorY) + fx.oy];
}

export function updateWorldCommon(dt) {
  world.player.update(dt);
  world.cam.update(dt, world.player.wx, world.player.wy);
  world.bg.update(dt);
  world.btnTurn.update(dt); world.btnClimb.update(dt); world.btnSound.update(dt);
}

// HUD와 버튼까지 포함한 세계 그리기
export function drawWorld(ctx, { hud = true, buttons = true, showPlayer = true } = {}) {
  const { H, btnTop } = layout();
  const W = screen.W;
  const camY = Math.round(world.cam.y);
  world.bg.draw(ctx, W, H, camY, (wy) => toScreen(0, wy)[1]);
  // 계단
  const p = world.player, st = world.stairs;
  const lo = Math.max(0, p.at - 30), hi = p.at + 30;
  for (let i = lo; i <= hi; i++) {
    const s = st.get(i); if (!s) continue;
    if (world.hideStairsAbove >= 0 && i > world.hideStairsAbove) continue;
    const [sx, sy] = toScreen(stairWX(s), stairWY(i));
    if (sy < -10 || sy > H) continue;
    const name = (i > 0 && i % 100 === 0) ? 'stairStar' : (i > 0 && i % 50 === 0) ? 'stairCheck' : 'stair';
    drawSprite(ctx, name, sx - 6, sy);
  }
  // 잔상(콤보 10 이상) — 반투명 대신 디더링
  if (showPlayer && world.combo.count >= 10 && p.state !== 'fall') {
    for (const tr of p.trail) {
      const [sx, sy] = toScreen(tr.x, tr.y);
      drawSprite(ctx, 'compyStandA', sx - 8, sy - 16, p.facing < 0, 1, 'L~'); // 'L~' = 연하늘 + 체크무늬 디더링
    }
  }
  // 주인공 (무적이면 0.1초 간격 깜빡임)
  if (showPlayer && p.visible && !(p.inv > 0 && Math.floor(p.inv / 0.1) % 2 === 1)) {
    const f = p.frame();
    const [sx, sy] = toScreen(p.wx, p.wy);
    drawChar(ctx, f.name, sx - 8, sy - 16, f.flip);
    if (charById(store.selected).sparkle && Math.floor(game.time * 6) % 3 === 0) drawSprite(ctx, 'starTiny', sx - 9 + ((game.time * 37) % 18), sy - 18 + ((game.time * 23) % 14));
    if (world.combo.count >= 5 && p.state !== 'fall') drawText(ctx, 'x' + world.combo.count, sx, sy - 25, { align: 'center', color: 'W', shadow: 'K' });
  }
  drawEffects(ctx, toScreen);
  if (hud) drawHUD(ctx);
  if (buttons) drawButtons(ctx, btnTop, H);
}

export function drawHUD(ctx) {
  const W = screen.W;
  // 층수 (뒤에 어두운 판을 깔아 계단과 겹쳐도 읽히게)
  rect(ctx, 52, 3, 56, 19, 'K'); dither(ctx, 53, 4, 54, 17, 0.5, 'D');
  const fs = String(game.floor);
  const w = drawText(ctx, fs, W / 2 - 3, 6, { scale: 2, align: 'center', color: 'W', shadow: 'K' });
  drawText(ctx, 'F', Math.round(W / 2 - 3 + w / 2 + 2), 12, { color: 'W', shadow: 'K' });
  drawGaugeBar(ctx, 20, 24, 120, 6, world.gauge.value, Math.floor(game.time / 0.2) % 2 === 0);
  drawLives(ctx, 3, 4, game.revivesMax - game.revivesUsed, game.revivesMax);
  drawSoundButton(ctx, world.btnSound);
}
export function drawSoundButton(ctx, b) {
  rect(ctx, b.x, b.y, b.w, b.h, 'K'); rect(ctx, b.x + 1, b.y + 1, b.w - 2, b.h - 2, b.pressT > 0 ? 'G' : 'W');
  drawSprite(ctx, isMuted() ? 'speakerOff' : 'speakerOn', b.x + 2, b.y + 3);
}

export function drawButtons(ctx, btnTop, H) {
  const W = screen.W;
  rect(ctx, 0, btnTop, W, H - btnTop, 'K');
  rect(ctx, 0, btnTop + 2, W, H - btnTop - 2, 'D');
  rect(ctx, 0, btnTop + 1, W, 1, 'G');
  dither(ctx, 0, btnTop + 2, W, H - btnTop - 2, 0.25, 'K');
  for (const [b, icon, label] of [[world.btnTurn, 'iconTurn', '방향'], [world.btnClimb, 'iconUp', '오르기']]) {
    const oy = drawButton(ctx, b.x, b.y, b.w, b.h, { fill: b.fill, pressed: b.pressT > 0 });
    drawSprite(ctx, icon, b.x + 26, b.y + oy + 5);
    drawText(ctx, label, b.x + 32, b.y + oy + 21, { align: 'center', color: 'W', shadow: 'K' });
  }
}
