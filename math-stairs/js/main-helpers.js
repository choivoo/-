// 여러 장면이 쓰는 작은 도우미
import { game } from './game.js';
import { store } from './storage.js';
import { setMuted, isMuted, play } from './audio.js';

export function toggleMute() {
  setMuted(!isMuted());
  game.muted = isMuted();
  store.muted = game.muted; store.saveMuted();
  play('select');
}
