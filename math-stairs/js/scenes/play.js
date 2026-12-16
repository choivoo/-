// 플레이 장면
import { CONFIG } from '../config.js';
import { game, go } from '../game.js';
import { screen, enterFullscreen } from '../screen.js';
import { world, layout, newRun, drawWorld, updateWorldCommon, toScreen } from '../world.js';
import { judgeStep } from '../stairs.js';
import { stairWX, stairWY } from '../player.js';
import { drawText } from '../font.js';
import { dither, Button, drawButton } from '../ui.js';
import { sysText } from '../text.js';
import { play, vibrate } from '../audio.js';
import { dust, ring, floatText, comboStars, clearEffects, sweat as sweatFx, updateEffects } from '../effects.js';
import { toggleMute } from '../main-helpers.js';

const btnHome = new Button('home', 50, 0, 60, 18, { fill: 'G' });

export const playScene = {
  name: 'play',
  state: 'ready', readyT: 0, goT: 0, paused: false, warnT: 0, sweatT: 0,
  enter(params) {
    clearEffects();
    if (params.newRun) {
      const seed = game.seedFixed ?? (Date.now() >>> 0);
      newRun(seed);
      this.state = 'ready'; this.readyT = CONFIG.READY_TIME; this.goT = 0;
    } else if (params.resume) {
      const p = world.player;
      p.placeAt(world.stairs, p.at);
      p.facing = world.stairs.get(p.at).dir; // 다음 계단 쪽을 보게 배려
      p.inv = CONFIG.INVINCIBLE_TIME; p.visible = true;
      world.cam.follow = true;
      world.gauge.reset(); world.combo.reset(); game.combo = 0;
      this.state = 'play'; this.goT = 0.5;
    }
    world.hideStairsAbove = -1;
    this.paused = false; this.sweatT = 0;
    layout();
  },
  pause() { if (this.state !== 'over') this.paused = true; },
  action(a) {
    if (this.paused || this.sweatT > 0) return;
    if (this.state === 'ready') { this.state = 'play'; this.readyT = 0; this.goT = 0.5; }
    const p = world.player, st = world.stairs;
    const r = judgeStep(st, p.at, p.facing, a);
    (a === 'turn' ? world.btnTurn : world.btnClimb).press();
    if (!r.ok) {
      if (p.inv > 0 || game.god) { p.facing = r.facing; return; } // 무적: 입력만 무시
      p.facing = r.facing;
      this.fall('miss');
      return;
    }
    p.facing = r.facing;
    p.moveTo(st, p.at + 1);
    game.floor = p.at;
    world.gauge.step(game.floor);
    const ms = world.combo.step(this.clock);
    game.combo = world.combo.count; game.maxCombo = world.combo.max;
    play(a === 'turn' ? 'turn' : (world.combo.count >= 10 ? 'stepHi' : 'step'));
    dust(p.tx, p.ty);
    if (ms) { floatText(`${ms} COMBO!`, 80, 50, 1, 'Y'); play('combo'); comboStars(p.tx, p.ty - 8); }
    if (game.floor % 50 === 0) {
      floatText(`${game.floor}F!`, 80, 64, 2, 'Y'); play('floor50'); ring(p.tx, p.ty - 8);
      if (game.floor % 100 === 0) world.gauge.add(CONFIG.STAR_BONUS);
    }
    world.bg.setFloor(game.floor);
  },
  fall(reason) {
    this.state = 'over';
    world.combo.reset(); game.combo = 0;
    go('fall', { reason });
  },
  clock: 0,
  update(dt) {
    if (this.paused) return;
    this.clock += dt;
    updateWorldCommon(dt);
    updateEffects(dt);
    world.stairs.ensure(world.player.at + 40);
    if (this.goT > 0) this.goT -= dt;
    if (this.state === 'ready') { this.readyT -= dt; if (this.readyT <= 0) { this.state = 'play'; this.goT = 0.5; } return; }
    if (this.state !== 'play') return;
    if (this.sweatT > 0) { this.sweatT -= dt; if (this.sweatT <= 0) this.fall('time'); return; }
    if (world.player.inv <= 0 && !game.god) {
      if (world.gauge.tick(dt, game.floor)) {
        // 시간 초과: 땀방울 0.3초 후 떨어짐
        this.sweatT = CONFIG.SWEAT_TIME; vibrate();
        sweatFx(world.player.wx - 6, world.player.wy - 18);
      }
    }
    if (world.gauge.value < CONFIG.GAUGE.WARN) {
      this.warnT -= dt; if (this.warnT <= 0) { play('warn'); this.warnT = 0.5; }
    }
  },
  draw(ctx) {
    drawWorld(ctx);
    if (this.state === 'ready') drawText(ctx, 'READY', 80, 60, { scale: 3, align: 'center', color: 'Y', shadow: 'K' });
    else if (this.goT > 0) drawText(ctx, 'GO!', 80, 60, { scale: 3, align: 'center', color: 'N', shadow: 'K' });
    if (this.paused) {
      dither(ctx, 0, 0, screen.W, screen.H, 0.5, 'K');
      btnHome.set(50, Math.round(screen.H * 0.6), 60, 18);
      btnHome.draw(ctx, '처음으로', { fill: 'G' });
    }
  },
  drawOverlay(octx) {
    if (this.paused) sysText(octx, '탭하면 계속', 0, Math.round(screen.H * 0.4), { width: 160, size: 12, color: 'W', align: 'center', shadow: 'K' });
  },
  onPointer(e) {
    if (e.type !== 'down') return;
    if (this.paused) {
      if (btnHome.hit(e.x, e.y)) { play('select'); go('title'); return; }
      this.paused = false; enterFullscreen(); return;
    }
    if (world.btnSound.hit(e.x, e.y, 3)) { world.btnSound.press(); toggleMute(); return; }
    const { btnTop } = layout();
    if (e.y < btnTop) return; // 게임 화면 부분 탭은 무시
    this.action(e.x < screen.W / 2 ? 'turn' : 'climb');
  },
  onKey(k, a) {
    if (this.paused && (a || k === 'Enter' || k === ' ')) { this.paused = false; return; }
    if (a) this.action(a);
  },
};
