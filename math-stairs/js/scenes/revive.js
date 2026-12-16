// 부활 연출 (0.8초): 위에서 원판이 내려와 콤피를 태우고 원래 계단으로
import { CONFIG } from '../config.js';
import { game, go } from '../game.js';
import { world, drawWorld, layout, toScreen } from '../world.js';
import { stairWX, stairWY } from '../player.js';
import { drawSprite } from '../sprites.js';
import { ring, updateEffects, clearEffects } from '../effects.js';
import { play } from '../audio.js';
import { drawChar } from '../characters.js';

export const reviveScene = {
  name: 'revive', t: 0,
  enter() {
    this.t = 0; clearEffects();
    const p = world.player; p.placeAt(world.stairs, p.at); p.facing = world.stairs.get(p.at).dir;
    world.cam.follow = true; world.cam.snap(p.wx, p.wy);
    play('revive');
    for (let i = 0; i < 3; i++) ring(p.wx, p.wy - 8, 0.45 + i * 0.12);
  },
  update(dt) {
    this.t += dt; world.bg.update(dt); updateEffects(dt);
    world.player.update(dt);
    if (this.t >= CONFIG.REVIVE_TIME) { this.t = -99; go('play', { resume: true }); }
  },
  draw(ctx) {
    const p = world.player;
    const k = Math.min(1, this.t / (CONFIG.REVIVE_TIME * 0.6));
    // 원판이 위에서 내려온다
    const ty = p.wy, sy0 = ty - 120;
    const wy = sy0 + (ty - sy0) * (1 - (1 - k) * (1 - k));
    p.visible = false;
    drawWorld(ctx, { showPlayer: false });
    const [sx, sy] = toScreen(p.wx, wy);
    drawSprite(ctx, 'stairStar', sx - 6, sy);
    drawChar(ctx, k < 1 ? 'compyClimbB' : 'compyStandA', sx - 8, sy - 16, p.facing < 0);
    p.visible = true;
  },
  onPointer() { },
};
