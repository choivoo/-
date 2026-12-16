// 캐릭터 도감: 희귀도, 해금 조건, 색 바꾸기 + 장식으로 만드는 도트 캐릭터 (모두 이 게임 오리지널)
import { SPRITE_DATA } from './sprites.js';
import { PAL } from './palette.js';
import { store } from './storage.js';

export const RARITY = {
  N: { name: '일반', color: 'G' },
  R: { name: '레어', color: 'B' },
  E: { name: '에픽', color: 'D' },
  L: { name: '전설', color: 'O' },
};

// 장식(16칸 폭, 위에서부터 덮어 그림). '.' = 그대로 둠
const ACC = {
  protractor: ['................', '................', '.....KKKKKK.....', '....KWGWGWWK....', '...KWWWWWWWWK...'],
  ruler: ['......KK........', '......KS........', '......KB........', '......KS........', '......KB........'],
  pencil: ['......K.........', '.....KCK........', '.....KYK........', '.....KYK........', '.....KPK........'],
  pi: ['................', '................', '................', '................', '................', '................', '................', '.........WWWW...', '..........W.W...'],
  crown: ['....Y..Y..Y.....', '....YY.YY.YY....', '....YYYYYYYY....', '....YOYOYOYY....', '................'],
  star: ['......YY........', '.....YWWY.......', '......YY........', '................', '................'],
  ring: ['................', '................', '................', '.....LLLLLL.....', '................'],
};

export const CHARACTERS = [
  { id: 'compy', name: '콤피', rarity: 'N', body: 'Y', shade: 'O', unlock: { type: 'default' }, desc: '컴퍼스 안테나 꼬마 로봇' },
  { id: 'mint', name: '민트 콤피', rarity: 'N', body: 'N', shade: 'T', unlock: { type: 'best', v: 20 }, desc: '상쾌한 민트색' },
  { id: 'berry', name: '딸기 콤피', rarity: 'N', body: 'P', shade: 'R', unlock: { type: 'correct', v: 5 }, desc: '볼이 더 빨개요' },
  { id: 'sky', name: '하늘 콤피', rarity: 'N', body: 'L', shade: 'S', unlock: { type: 'coins', v: 40 }, desc: '구름처럼 가벼워요' },
  { id: 'protra', name: '각도기봇', rarity: 'R', body: 'W', shade: 'G', acc: 'protractor', unlock: { type: 'best', v: 50 }, desc: '머리에 각도기를 썼어요' },
  { id: 'ruler', name: '자봇', rarity: 'R', body: 'S', shade: 'B', acc: 'ruler', unlock: { type: 'correct', v: 20 }, desc: '반지름을 재는 자 안테나' },
  { id: 'pencil', name: '연필봇', rarity: 'R', body: 'M', shade: 'C', acc: 'pencil', unlock: { type: 'coins', v: 150 }, desc: '연습장 달인' },
  { id: 'pibot', name: '파이봇', rarity: 'E', body: 'P', shade: 'D', acc: 'pi', unlock: { type: 'correct', v: 50 }, desc: '얼굴에 π 무늬' },
  { id: 'sunset', name: '노을 콤피', rarity: 'E', body: 'O', shade: 'R', acc: 'star', unlock: { type: 'best', v: 100 }, desc: '노을 구간을 넘은 증표' },
  { id: 'orbit', name: '궤도봇', rarity: 'E', body: 'T', shade: 'B', acc: 'ring', unlock: { type: 'coins', v: 400 }, desc: '머리 위에 원 궤도' },
  { id: 'galaxy', name: '우주 컴퍼스', rarity: 'L', body: 'B', shade: 'D', acc: 'star', unlock: { type: 'best', v: 200 }, desc: '우주까지 올라간 전설' },
  { id: 'golden', name: '황금 원주율봇', rarity: 'L', body: 'Y', shade: 'O', acc: 'crown', unlock: { type: 'correct', v: 100 }, sparkle: true, desc: '정답 100개의 왕관' },
];
export const charById = (id) => CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];

export function unlockText(c) {
  const u = c.unlock;
  if (u.type === 'default') return '처음부터';
  if (u.type === 'best') return `최고 ${u.v}층 달성`;
  if (u.type === 'correct') return `문제 ${u.v}개 맞히기`;
  return `코인 ${u.v}개로 교환`;
}
// 조건을 만족해 자동으로 얻는 캐릭터 확인 (코인 교환은 제외). 새로 얻은 목록 반환
export function checkUnlocks() {
  const got = [];
  for (const c of CHARACTERS) {
    if (store.owned.includes(c.id)) continue;
    const u = c.unlock;
    if (u.type === 'default' || (u.type === 'best' && store.best >= u.v) || (u.type === 'correct' && store.totalCorrect >= u.v)) {
      store.owned.push(c.id); got.push(c);
    }
  }
  if (got.length) store.saveChars();
  return got;
}
export function buy(c) {
  if (store.owned.includes(c.id) || c.unlock.type !== 'coins' || store.coins < c.unlock.v) return false;
  store.coins -= c.unlock.v; store.owned.push(c.id); store.saveChars(); return true;
}
// 이번 판 코인: 10층마다 1개 + 맞힌 문제 하나당 5개
export const coinsFor = (floor, correct) => Math.floor(floor / 10) + correct * 5;

// ---- 그리기 (미리 그려 캐시) ----
const cache = new Map();
function render(frame, c, flip, silhouette) {
  const data = SPRITE_DATA[frame];
  const acc = c.acc ? ACC[c.acc] : null;
  const cv = document.createElement('canvas'); cv.width = 16; cv.height = 16;
  const x = cv.getContext('2d');
  for (let j = 0; j < 16; j++) for (let i0 = 0; i0 < 16; i0++) {
    const i = flip ? 15 - i0 : i0;
    let k = data[j][i];
    const a = acc && acc[j] ? acc[j][i] : '.';
    if (a !== '.') k = a;
    if (k === '.') continue;
    if (k === '?' || k === '!') k = 'K';
    if (a === '.') { if (k === 'Y') k = c.body; else if (k === 'O') k = c.shade; }
    if (silhouette) k = 'K';
    x.fillStyle = PAL[k]; x.fillRect(i0, j, 1, 1);
  }
  return cv;
}
export function drawChar(ctx, frame, x, y, flip = false, id = null, scale = 1, silhouette = false) {
  const c = charById(id || store.selected);
  const key = frame + c.id + flip + silhouette;
  let cv = cache.get(key);
  if (!cv) { cv = render(frame, c, flip, silhouette); cache.set(key, cv); }
  ctx.drawImage(cv, Math.round(x), Math.round(y), 16 * scale, 16 * scale);
}
