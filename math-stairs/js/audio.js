// 효과음 (Web Audio API로 코드에서 만든다). 기본 음소거.
import { CONFIG } from './config.js';

let ctx = null, master = null;
let muted = true;
const lastPlay = {};

export function setMuted(m) { muted = m; if (!m) ensureAudio(); }
export function isMuted() { return muted; }
export function ensureAudio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = CONFIG.MASTER_VOLUME; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
  } catch (e) { ctx = null; }
}

function tone(f0, f1, dur, type = 'square', vol = 0.3, when = 0) {
  const t = ctx.currentTime + when;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + dur + 0.02);
}
const notes = (fs, each, type = 'square', vol = 0.25) => fs.forEach((f, i) => tone(f, f, each, type, vol, i * each));

const SOUNDS = {
  step: () => tone(880, 990, 0.05, 'square', 0.18),
  stepHi: () => tone(988, 1109, 0.05, 'square', 0.18),
  turn: () => tone(660, 880, 0.06, 'square', 0.18),
  fall: () => tone(600, 80, 0.7, 'triangle', 0.4),
  warn: () => tone(440, 440, 0.04, 'square', 0.15),
  combo: () => notes([523, 659, 784], 0.06),
  key: () => tone(1200, 1200, 0.02, 'square', 0.12),
  correct: () => notes([784, 1047, 1319, 1568], 0.1),
  wrong: () => { tone(330, 220, 0.16, 'triangle', 0.4); tone(330, 220, 0.16, 'triangle', 0.4, 0.19); },
  revive: () => notes([262, 330, 392, 523, 659, 784, 1047], 0.085, 'triangle', 0.35),
  record: () => notes([523, 523, 659, 784, 659, 1047], 0.15),
  select: () => tone(700, 700, 0.03, 'square', 0.15),
  floor50: () => notes([1047, 1319], 0.075),
};

export function play(name) {
  if (muted || !ctx || !SOUNDS[name]) return;
  const now = performance.now();
  if (lastPlay[name] && now - lastPlay[name] < 30) return; // 0.03초 안 중복 방지
  lastPlay[name] = now;
  try { SOUNDS[name](); } catch (e) { }
}

export function vibrate() {
  if (CONFIG.VIBRATE && navigator.vibrate) { try { navigator.vibrate(CONFIG.VIBRATE_MS); } catch (e) { } }
}
