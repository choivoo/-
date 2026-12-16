// 캐릭터 도감 (모두 이 게임 오리지널): 사람형·괴물형 도트 캐릭터를 부품 조합으로 만든다.
// 희귀도 5단계, 해금 조건 6종(최고 층수, 누적 정답, 코인 교환, 누적 계단, 플레이 횟수, 최대 콤보)
import { PAL } from './palette.js';
import { store } from './storage.js';

export const RARITY = {
  N: { name: '일반', color: 'G', tier: 0 },
  R: { name: '레어', color: 'B', tier: 1 },
  E: { name: '에픽', color: 'D', tier: 2 },
  L: { name: '전설', color: 'O', tier: 3 },
  M: { name: '신화', color: 'R', tier: 4 },
};
const TIERS = ['N', 'R', 'E', 'L', 'M'];
const up = (r, n = 1) => TIERS[Math.min(4, TIERS.indexOf(r) + n)];

// ---------- 도트 부품 ----------
// 소문자 = 캐릭터별 색 자리, 대문자 = 팔레트 색 그대로, '.' = 투명
const HEAD = [
  '................', '................', '....kkkkkkkk....', '...kssssssssk...', '..kssssssssssk..',
  '..kssssssssssk..', '..kssessssessk..', '..kscsssssscsk..', '..kssssmmssssk..', '...kssssssssk...',
];
const BODY = {
  stand: ['....kttttttk....', '...kuttttttuk...', '...kattttttak...', '....kppppppk....', '....kppkkppk....', '....kbbkkbbk....'],
  step: ['....kttttttk....', '...kuttttttuk...', '...kattttttak...', '....kppppppk....', '....kppkkbbk....', '....kbbk........'],
  jump: ['..akttttttttka..', '...kttttttttk...', '....kttttttk....', '....kppppppk....', '...kppk..kppk...', '...kbbk..kbbk...'],
};
const HAIR = {
  bald: {},
  short: { 1: '....kkkkkkkk....', 2: '...khhhhhhhhk...', 3: '..khhhhhhhhhhk..', 4: '..khhhhhhhhhhk..', 5: '..kh........hk..' },
  bangs: { 1: '....kkkkkkkk....', 2: '...khhhhhhhhk...', 3: '..khhhhhhhhhhk..', 4: '..khhhhhhhhhhk..', 5: '..khhhh..hhhhk..' },
  spiky: { 0: '....k.k..k.k....', 1: '...khkhkkhkhk...', 2: '...khhhhhhhhk...', 3: '..khhhhhhhhhhk..', 4: '..khhhhhhhhhhk..', 5: '..khh......hhk..' },
  long: { 1: '....kkkkkkkk....', 2: '...khhhhhhhhk...', 3: '..khhhhhhhhhhk..', 4: '..khhhhhhhhhhk..', 5: '..kh........hk..', 6: '..h..........h..', 7: '..h..........h..', 8: '.kh..........hk.', 9: '.kh..........hk.' },
  afro: { 0: '...kkkkkkkkkk...', 1: '..khhhhhhhhhhk..', 2: '.khhhhhhhhhhhhk.', 3: '.khhhhhhhhhhhhk.', 4: '.khhhhhhhhhhhhk.', 5: '.khh........hhk.', 6: '.kh..........hk.' },
  buns: { 0: '..kk........kk..', 1: '.khhkkkkkkkkhhk.', 2: '..kkhhhhhhhhkk..', 3: '..khhhhhhhhhhk..', 4: '..khhhhhhhhhhk..', 5: '..kh........hk..' },
  mohawk: { 0: '......kkkk......', 1: '......khhk......', 2: '....kkhhhhkk....' },
};
const HAT = {
  none: {},
  cap: { 1: '....kkkkkkkk....', 2: '...kxxxxxxxxk...', 3: '..kxxxxxxxxxxkkk', 4: '..kxxxxxxxxxxxxk' },
  crown: { 0: '...k.k.kk.k.k...', 1: '...kykykkykyk...', 2: '...kyyyyyyyyk...' },
  helmet: { 1: '....kkkkkkkk....', 2: '...kxxxxxxxxk...', 3: '..kxxxxxxxxxxk..', 4: '..kxxxxxxxxxxk..', 5: '..kxkkkkkkkkxk..', 6: '..kx........xk..', 7: '..kx........xk..', 8: '..kx........xk..' },
  wizard: { 0: '.......kk.......', 1: '......kxxk......', 2: '.....kxxyxk.....', 3: '..kkkxxxxxxkkk..', 4: '.kxxxxxxxxxxxxk.' },
  tophat: { 0: '....kkkkkkkk....', 1: '....kxxxxxxk....', 2: '....kyyyyyyk....', 3: '..kkkkkkkkkkkk..' },
  chef: { 0: '....kkkkkkkk....', 1: '...kWWWWWWWWk...', 2: '...kWWWWWWWWk...', 3: '..kkWWWWWWWWkk..' },
  horns: { 0: '..kk........kk..', 1: '..kWk......kWk..', 2: '...kWk....kWk...' },
  headband: { 4: '..kxxxxxxxxxxk..' },
  ears: { 0: '...k........k...', 1: '..kxk......kxk..', 2: '..kxxk....kxxk..' },
  bandana: { 2: '...kxxxxxxxxk...', 3: '..kxxxyxxyxxxk..', 4: '..kxxxxxxxxxxk..' },
  halo: { 0: '....yyyyyyyy....' },
  antenna: { 0: '...y........y...', 1: '....k......k....', 2: '....kkkkkkkk....' },
};
const FACE = {
  none: {},
  glasses: { 6: '..kskekkkkeksk..' },
  shades: { 6: '..ksKKKKKKKKsk..' },
  mustache: { 8: '..ksssKKKKsssk..' },
  fangs: { 9: '...kssWssWssk...' },
  patch: { 6: '..kssessssKKsk..' },
  mask: { 7: '..kxxxxxxxxxxk..', 8: '..kxxxxxxxxxxk..', 9: '...kxxxxxxxxk...' },
  beard: { 8: '..kshhhhhhhhsk..', 9: '...khhhhhhhhk...' },
  pointy: { 5: '.k............k.', 6: '.ks..........sk.' },
  bigeyes: { 6: '..ksWKssssWKsk..', 7: '..ksKKssssKKsk..' },
};
// 괴물 몸통 (16줄 전체)
const MONSTER = {
  slime: ['................', '................', '................', '................', '................', '................',
    '......kkkk......', '....kkbbbbkk....', '...kbbbbbbbbk...', '..kbbebbbbebbk..', '..kbbebbbbebbk..', '.kbbbbbbbbbbbbk.',
    '.kbbbbmmmbbbbbk.', '.kbbbbbbbbbbbbk.', '.kddddddddddddk.', '..kkkkkkkkkkkk..'],
  ghost: ['................', '.....kkkkkk.....', '....kbbbbbbk....', '...kbbbbbbbbk...', '..kbbbbbbbbbbk..', '..kbbebbbbebbk..',
    '..kbbebbbbebbk..', '..kbbbbbbbbbbk..', '..kbbbbmmbbbbk..', '.kbbbbbbbbbbbbk.', '.kbkbbbbbbbbkbk.', '..kbbbbbbbbbbk..',
    '..kbbbbbbbbbbk..', '..kdbbdbbdbbdk..', '..kdkdkddkdkdk..', '...k.k.kk.k.k...'],
  cyclops: ['................', '................', '................', '......kkkk......', '....kkbbbbkk....', '...kbbbbbbbbk...',
    '..kbbbkkkkbbbk..', '..kbbkWWWWkbbk..', '.kbbbkWWeWkbbbk.', '.kbbbkWWWWkbbbk.', '.kbbbbkkkkbbbbk.', '.kbbbbbbbbbbbbk.',
    '.kbbbmmmmmmbbbk.', '..kbbbbbbbbbbk..', '...kddkkkkddk...', '...kkk....kkk...'],
  golem: ['................', '................', '...kkkkkkkkkk...', '...kbbbbbbbbk...', '...kbeebbeebk...', '...kbbbbbbbbk...',
    '...kbmmmmmmbk...', '...kkkkkkkkkk...', '.kkkddddddddkkk.', '.kbkbbbbbbbbkbk.', '.kbkbbbbbbbbkbk.', '.kbkbbyybbbbkbk.',
    '.kkkbbbbbbbbkkk.', '...kddddddddk...', '...kbbk..kbbk...', '...kkkk..kkkk...'],
  dragon: ['................', '..k.........k...', '..kk.kkkkk.kk...', '...kkbbbbbkk....', '...kbbbbbbbbk...', '..kbbbebbbebk...',
    '..kbbbbbbbbbbkk.', '..kbbbWbbWbbbbk.', '..kbbbbbbbbbbk..', '.kkdbbbbbbbbk...', 'kyk.kddddddk....', 'kyyk.kddddk.kk..',
    '.kyk.kbbbbk.kbk.', '..k..kbkkbk..kk.', '.....kbk.kbk....', '.....kkk.kkk....'],
};

// ---------- 캐릭터 원형 ----------
// 사람형: [이름, 희귀도, 머리모양, 머리색, 모자, 모자색, 얼굴, 피부, 윗옷, 바지, 무늬]
const HUMANS = [
  ['콤피', 'N', 'short', 'C', 'none', 'B', 'none', 'M', 'Y', 'B', ''],
  ['학생', 'N', 'bangs', 'K', 'none', 'B', 'none', 'M', 'W', 'B', 'tie'],
  ['축구 선수', 'N', 'short', 'K', 'headband', 'R', 'none', 'C', 'R', 'W', 'stripe'],
  ['요리사', 'N', 'short', 'C', 'chef', 'W', 'mustache', 'M', 'W', 'K', ''],
  ['농부', 'N', 'short', 'C', 'cap', 'N', 'none', 'C', 'N', 'B', 'overall'],
  ['화가', 'N', 'long', 'O', 'none', 'R', 'none', 'M', 'P', 'K', ''],
  ['집배원', 'N', 'short', 'K', 'cap', 'R', 'none', 'M', 'R', 'K', 'belt'],
  ['야구 소년', 'N', 'short', 'C', 'cap', 'B', 'none', 'M', 'W', 'B', 'stripe'],
  ['광부', 'N', 'short', 'K', 'helmet', 'Y', 'beard', 'C', 'O', 'C', 'belt'],
  ['가수', 'N', 'buns', 'P', 'none', 'P', 'none', 'M', 'P', 'D', ''],
  ['소방관', 'R', 'short', 'K', 'helmet', 'R', 'none', 'M', 'R', 'K', 'stripe'],
  ['경찰', 'R', 'short', 'K', 'cap', 'B', 'shades', 'M', 'B', 'K', 'tie'],
  ['의사', 'R', 'bangs', 'C', 'none', 'W', 'glasses', 'M', 'W', 'B', 'tie'],
  ['과학자', 'R', 'afro', 'W', 'none', 'W', 'glasses', 'M', 'W', 'G', ''],
  ['탐정', 'R', 'short', 'C', 'tophat', 'C', 'mustache', 'M', 'C', 'K', 'belt'],
  ['해적', 'R', 'long', 'K', 'bandana', 'R', 'patch', 'C', 'W', 'K', 'stripe'],
  ['닌자', 'R', 'bald', 'K', 'headband', 'K', 'mask', 'M', 'K', 'K', 'belt'],
  ['카우보이', 'R', 'short', 'O', 'tophat', 'C', 'none', 'C', 'O', 'B', 'belt'],
  ['DJ', 'R', 'mohawk', 'N', 'none', 'K', 'shades', 'C', 'K', 'D', 'stripe'],
  ['발레리나', 'R', 'buns', 'Y', 'none', 'P', 'none', 'M', 'P', 'P', ''],
  ['기사', 'E', 'bald', 'K', 'helmet', 'G', 'none', 'M', 'G', 'G', 'belt'],
  ['마법사', 'E', 'long', 'W', 'wizard', 'D', 'beard', 'M', 'D', 'D', ''],
  ['우주인', 'E', 'short', 'K', 'helmet', 'W', 'none', 'M', 'W', 'W', 'belt'],
  ['왕자', 'E', 'short', 'Y', 'crown', 'Y', 'none', 'M', 'B', 'W', 'belt'],
  ['공주', 'E', 'long', 'Y', 'crown', 'Y', 'none', 'M', 'P', 'P', ''],
  ['천사', 'E', 'bangs', 'Y', 'halo', 'Y', 'none', 'M', 'W', 'W', ''],
  ['무사', 'E', 'bun', 'K', 'headband', 'R', 'none', 'M', 'R', 'K', 'belt'],
  ['마술사', 'E', 'short', 'K', 'tophat', 'K', 'mustache', 'M', 'K', 'K', 'tie'],
  ['임금님', 'L', 'short', 'W', 'crown', 'Y', 'beard', 'M', 'R', 'Y', 'belt'],
  ['대마법사', 'L', 'long', 'G', 'wizard', 'B', 'beard', 'M', 'B', 'D', 'belt'],
  ['용사', 'L', 'spiky', 'O', 'headband', 'B', 'none', 'M', 'B', 'C', 'belt'],
  ['여왕', 'L', 'long', 'R', 'crown', 'Y', 'none', 'M', 'D', 'D', ''],
];
// 괴물형: 사람 몸에 괴물 피부(humanoid) 또는 괴물 몸통
// [이름, 희귀도, 종류, 몸색, 그림자색, 눈색, (humanoid면 머리,머리색,모자,모자색,얼굴,윗옷,바지)]
const MONSTERS = [
  ['슬라임', 'N', 'slime', 'N', 'T', 'K'],
  ['유령', 'N', 'ghost', 'W', 'L', 'K'],
  ['외눈 괴물', 'R', 'cyclops', 'P', 'D', 'K'],
  ['돌 골렘', 'R', 'golem', 'G', 'K', 'R'],
  ['아기 드래곤', 'E', 'dragon', 'N', 'T', 'K'],
  ['고블린', 'N', 'human', 'N', 'T', 'K', 'mohawk', 'K', 'none', 'K', 'pointy', 'C', 'C'],
  ['좀비', 'N', 'human', 'G', 'G', 'K', 'short', 'N', 'none', 'K', 'none', 'B', 'C'],
  ['해골 병사', 'R', 'human', 'W', 'W', 'K', 'bald', 'K', 'helmet', 'G', 'bigeyes', 'G', 'K'],
  ['늑대 인간', 'R', 'human', 'C', 'C', 'Y', 'afro', 'C', 'ears', 'C', 'fangs', 'B', 'C'],
  ['도깨비', 'R', 'human', 'B', 'B', 'Y', 'afro', 'K', 'horns', 'W', 'fangs', 'Y', 'O'],
  ['오크 전사', 'E', 'human', 'T', 'T', 'R', 'mohawk', 'K', 'none', 'K', 'fangs', 'C', 'K'],
  ['뱀파이어', 'E', 'human', 'W', 'W', 'R', 'short', 'K', 'none', 'K', 'fangs', 'K', 'K'],
  ['꼬마 악마', 'E', 'human', 'R', 'R', 'Y', 'spiky', 'K', 'horns', 'K', 'fangs', 'K', 'R'],
  ['외계인', 'R', 'human', 'N', 'N', 'K', 'bald', 'K', 'antenna', 'N', 'bigeyes', 'W', 'G'],
  ['엘프', 'E', 'human', 'M', 'M', 'N', 'long', 'Y', 'none', 'N', 'pointy', 'N', 'C'],
  ['미라', 'R', 'human', 'W', 'W', 'K', 'bald', 'K', 'headband', 'G', 'mask', 'W', 'W'],
];
const HUMAN_VARIANTS = [
  { pre: '', d: 0 },
  { pre: '베테랑 ', d: 0, shirt: 'D', hair: 'K' },
  { pre: '황금 ', d: 1, shirt: 'Y', hat: 'Y', pants: 'O', gold: true },
];
const MONSTER_VARIANTS = [
  { pre: '', d: 0 },
  { pre: '불꽃 ', d: 0, body: 'O', shade: 'R' },
  { pre: '얼음 ', d: 1, body: 'L', shade: 'S' },
  { pre: '그림자 ', d: 1, body: 'D', shade: 'K', eye: 'R' },
];
const SPECIALS = [
  { name: '무지개 슬라임', rarity: 'M', kind: 'slime', body: 'P', shade: 'B', eye: 'K', rainbow: true, sparkle: true },
  { name: '전설의 용사', rarity: 'M', kind: 'human', hair: 'spiky', hairC: 'Y', hat: 'crown', hatC: 'Y', face: 'none', skin: 'M', shirt: 'Y', pants: 'B', outfit: 'belt', sparkle: true },
  { name: '황금 드래곤', rarity: 'M', kind: 'dragon', body: 'Y', shade: 'O', eye: 'R', sparkle: true },
  { name: '그림자 닌자왕', rarity: 'M', kind: 'human', hair: 'bald', hairC: 'K', hat: 'crown', hatC: 'D', face: 'mask', skin: 'G', shirt: 'D', pants: 'K', outfit: 'belt', maskC: 'K', sparkle: true },
];

// ---------- 목록 만들기 ----------
function build() {
  const list = [];
  const add = (c) => { c.id = c.id || 'c' + list.length; list.push(c); };
  HUMANS.forEach(([name, r, hair, hairC, hat, hatC, face, skin, shirt, pants, outfit], i) => {
    HUMAN_VARIANTS.forEach((v, k) => {
      if (i === 0 && k > 0 && false) return;
      add({
        id: i === 0 && k === 0 ? 'compy' : `h${i}_${k}`, name: v.pre + name, rarity: up(r, v.d), kind: 'human',
        hair: hair === 'bun' ? 'buns' : hair, hairC: v.hair && hair !== 'bald' ? v.hair : hairC, hat, hatC: v.hat || hatC, face, skin,
        shirt: v.shirt || shirt, pants: v.pants || pants, outfit, sparkle: !!v.gold && r !== 'N',
      });
    });
  });
  MONSTERS.forEach(([name, r, kind, body, shade, eye, hair, hairC, hat, hatC, face, shirt, pants], i) => {
    MONSTER_VARIANTS.forEach((v, k) => {
      const c = { id: `m${i}_${k}`, name: v.pre + name, rarity: up(r, v.d), eye: v.eye || eye };
      if (kind === 'human') Object.assign(c, { kind, skin: v.body || body, hair, hairC, hat, hatC, face, shirt: v.shade && k ? v.shade : shirt, pants, outfit: '', monster: true });
      else Object.assign(c, { kind, body: v.body || body, shade: v.shade || shade });
      add(c);
    });
  });
  SPECIALS.forEach((s, i) => add({ id: 'sp' + i, ...s }));
  assignUnlocks(list);
  return list;
}

// 해금 조건: 희귀도 안에서 순서대로 6종류를 돌아가며, 값은 희귀도 범위 안에서 점점 커진다
const RANGES = {
  best: [[5, 60], [60, 150], [150, 260], [260, 420], [500, 600]],
  correct: [[1, 25], [25, 70], [70, 150], [150, 280], [300, 400]],
  coins: [[20, 150], [150, 450], [450, 1100], [1100, 2400], [3000, 4000]],
  floors: [[50, 800], [800, 3000], [3000, 7000], [7000, 15000], [20000, 30000]],
  games: [[2, 20], [20, 60], [60, 140], [140, 260], [300, 400]],
  combo: [[10, 40], [40, 90], [90, 150], [150, 220], [250, 300]],
};
const TYPES = ['best', 'correct', 'coins', 'floors', 'games', 'combo'];
function nice(v) { const s = v < 50 ? 1 : v < 200 ? 5 : v < 1000 ? 10 : 100; return Math.max(1, Math.round(v / s) * s); }
function assignUnlocks(list) {
  for (const t of TIERS) {
    const group = list.filter((c) => c.rarity === t && c.id !== 'compy');
    group.forEach((c, j) => {
      const type = TYPES[(j + TIERS.indexOf(t)) % TYPES.length];
      const [a, b] = RANGES[type][TIERS.indexOf(t)];
      const k = group.length > 1 ? j / (group.length - 1) : 0;
      c.unlock = { type, v: nice(a + (b - a) * k) };
    });
  }
  list[0].unlock = { type: 'default' };
}

export const CHARACTERS = build();
const BY_ID = new Map(CHARACTERS.map((c) => [c.id, c]));
export const charById = (id) => BY_ID.get(id) || CHARACTERS[0];

const UNIT = { best: ['최고', '층 달성'], correct: ['문제', '개 맞히기(누적)'], coins: ['코인', '개로 교환'], floors: ['계단', '칸 오르기(누적)'], games: ['게임', '판 하기'], combo: ['콤보', ' 달성(최대)'] };
export function unlockText(c) {
  const u = c.unlock;
  if (u.type === 'default') return '처음부터';
  const [a, b] = UNIT[u.type]; return `${a} ${u.v}${b}`;
}
export function progressOf(c) {
  const u = c.unlock;
  const now = { best: store.best, correct: store.totalCorrect, coins: store.coins, floors: store.totalFloors, games: store.totalGames, combo: store.maxCombo }[u.type];
  return { now: now || 0, need: u.v, ratio: Math.min(1, (now || 0) / u.v) };
}
// 자동 해금(코인 교환 제외). 새로 얻은 목록 반환
export function checkUnlocks() {
  const got = [];
  for (const c of CHARACTERS) {
    if (store.owned.includes(c.id) || c.unlock.type === 'coins') continue;
    if (c.unlock.type === 'default' || progressOf(c).ratio >= 1) { store.owned.push(c.id); got.push(c); }
  }
  if (got.length) store.saveChars();
  return got;
}
// 다음 목표: 아직 없는 자동 해금 캐릭터 중 가장 가까운 것
export function nextGoal() {
  let best = null;
  for (const c of CHARACTERS) {
    if (store.owned.includes(c.id) || c.unlock.type === 'coins') continue;
    const p = progressOf(c); if (!best || p.ratio > best.p.ratio) best = { c, p };
  }
  return best;
}
export function buy(c) {
  if (store.owned.includes(c.id) || c.unlock.type !== 'coins' || store.coins < c.unlock.v) return false;
  store.coins -= c.unlock.v; store.owned.push(c.id); store.saveChars(); return true;
}
// 이번 판 코인: 10층마다 1개 + 맞힌 문제 하나당 5개 + 신기록 보너스 10
export const coinsFor = (floor, correct, record = false) => Math.floor(floor / 10) + correct * 5 + (record ? 10 : 0);

// ---------- 그리기 ----------
function overlay(g, rows) {
  for (const [r, s] of Object.entries(rows)) for (let i = 0; i < 16; i++) if (s[i] !== '.') g[r][i] = s[i];
}
const FRAME = { compyStandA: 'stand', compyStandB: 'standB', compyClimbA: 'step', compyClimbB: 'jump', compyFall: 'fall' };

export function frameData(c, frame) {
  const f = FRAME[frame] || 'stand';
  let g;
  if (c.kind === 'human') {
    g = HEAD.map((r) => [...r]);
    overlay(g, HAIR[c.hair] || {});
    overlay(g, HAT[c.hat] || {});
    overlay(g, FACE[c.face] || {});
    const body = BODY[f === 'standB' || f === 'stand' ? 'stand' : f === 'step' ? 'step' : 'jump'];
    g = g.concat(body.map((r) => [...r]));
    if (f === 'jump' || f === 'fall') { for (const y of [7, 8, 9]) { g[y][1] = 'a'; g[y][14] = 'a'; } }
    if (f === 'fall') { g[8][7] = 'K'; g[8][8] = 'K'; g[9][7] = 'K'; g[9][8] = 'K'; }
    // 옷 무늬
    if (c.outfit === 'tie') for (const y of [10, 11, 12]) if (g[y][7] === 't') { g[y][7] = 'y'; g[y][8] = 'y'; }
    if (c.outfit === 'stripe') for (let i = 0; i < 16; i++) if (g[11][i] === 't') g[11][i] = 'W';
    if (c.outfit === 'belt') for (let i = 0; i < 16; i++) if (g[13][i] === 'p') g[13][i] = 'y';
    if (c.outfit === 'overall') for (let i = 6; i <= 9; i++) for (const y of [11, 12]) if (g[y][i] === 't') g[y][i] = 'p';
    if (f === 'standB') { g.splice(14, 1); g.unshift(Array(16).fill('.')); } // 숨쉬듯 1칸 아래로
  } else {
    g = MONSTER[c.kind].map((r) => [...r]);
    const shift = { standB: 1, step: -1, jump: -2, fall: -2 }[f] || 0;
    if (shift > 0) { g.splice(15 - shift, shift); for (let k = 0; k < shift; k++) g.unshift(Array(16).fill('.')); }
    if (shift < 0) { g.splice(0, -shift); for (let k = 0; k < -shift; k++) g.push(Array(16).fill('.')); }
    if (f === 'fall') for (const row of g) for (let i = 0; i < 16; i++) if (row[i] === 'm') row[i] = 'W';
  }
  return g;
}
function colorMap(c, t) {
  const gold = c.rainbow ? ['R', 'O', 'Y', 'N', 'S', 'B', 'P'][Math.floor(t * 8) % 7] : null;
  return {
    k: 'K', s: c.skin, e: c.eye || 'K', m: 'K', c: c.monster ? c.skin : 'P', a: c.skin, h: c.hairC, x: c.hatC, y: c.hat === 'crown' || c.hat === 'halo' ? 'Y' : 'Y',
    t: c.shirt, u: c.shirt, p: c.pants, b: 'K', d: c.shade, ...(c.kind !== 'human' ? { b: gold || c.body } : {}),
    ...(c.maskC ? { x: c.maskC } : {}),
  };
}
const cache = new Map();
function render(c, frame, flip, sil, phase) {
  const g = frameData(c, frame), map = colorMap(c, phase);
  const cv = document.createElement('canvas'); cv.width = 16; cv.height = 16;
  const x = cv.getContext('2d');
  for (let j = 0; j < 16; j++) for (let i0 = 0; i0 < 16; i0++) {
    const i = flip ? 15 - i0 : i0;
    let k = g[j][i]; if (k === '.') continue;
    if (k >= 'a' && k <= 'z') k = map[k] || 'K';
    if (sil) k = 'K';
    x.fillStyle = PAL[k] || PAL.K; x.fillRect(i0, j, 1, 1);
  }
  return cv;
}
let clock = 0;
export function tickChars(dt) { clock += dt; }
export function drawChar(ctx, frame, x, y, flip = false, id = null, scale = 1, silhouette = false) {
  const c = charById(id || store.selected);
  const phase = c.rainbow && !silhouette ? Math.floor(clock * 8) % 7 : 0;
  const key = frame + c.id + flip + silhouette + phase;
  let cv = cache.get(key);
  if (!cv) { cv = render(c, frame, flip, silhouette, phase / 8); cache.set(key, cv); }
  ctx.drawImage(cv, Math.round(x), Math.round(y), 16 * scale, 16 * scale);
}
