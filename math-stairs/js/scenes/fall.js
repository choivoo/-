// 떨어짐 연출 장면 (0.9초)
import { CONFIG } from '../config.js';
import { game, go } from '../game.js';
import { world, drawWorld, updateWorldCommon } from '../world.js';
import { shake, updateEffects } from '../effects.js';
import { play, vibrate } from '../audio.js';

export const fallScene = {
  name: 'fall', t: 0,
  enter({ reason }) {
    this.t = 0;
    world.cam.follow = false; // 카메라는 따라 내려가지 않는다
    world.player.startFall(world.player.facing);
    shake(0.25, 2); play('fall'); if (reason === 'miss') vibrate();
  },
  update(dt) {
    this.t += dt;
    updateWorldCommon(dt); updateEffects(dt);
    if (this.t >= CONFIG.FALL_TIME) {
      if (game.revivesUsed < game.revivesMax) go('quiz');
      else go('gameover');
      this.t = -99;
    }
  },
  draw(ctx) { drawWorld(ctx); },
  onPointer() { },
};
