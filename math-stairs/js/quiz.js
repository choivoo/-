// 문제 생성기 — 6학년 2학기 5단원 "원의 넓이"
// 모든 계산은 "100배 정수"로 한 뒤 다시 나눈다. 정답은 코드로 계산한다(개념 객관식 제외).
import { CONFIG } from './config.js';
import { randInt, pick, weighted, shuffle } from './rng.js';

export const PI100 = { '3': 300, '3.1': 310, '3.14': 314 };
export const round2 = (x) => Math.round(x * 100) / 100;
export const fmt = (x) => String(round2(x));               // 78.50 → "78.5"
const h = (n100) => n100 / 100;                             // 100배 정수 → 수
export function mulPi(n, pi) { return (n * PI100[pi]) / 100; } // n은 정수
const NB = ' '; // 줄바꿈 금지 공백 (숫자와 단위 사이)
const cm = (v) => `${v}${NB}cm`;
const cm2 = (v) => `${v}${NB}cm²`;
const piNote = (pi) => `(원주율:${NB}${pi})`;

let seq = 0;
function make(type, o) {
  const level = type[0] === 'E' ? 'easy' : type[0] === 'N' ? 'normal' : 'hard';
  return {
    id: `${type}-${Date.now()}-${seq++}`, type, level, pi: o.pi ?? 3.14,
    text: o.text, figure: o.figure || null, answerType: o.choices ? 'choice' : 'number',
    answer: o.answer, unit: o.unit ?? '', choices: o.choices || null, solution: o.solution,
    meta: o.meta || {},
  };
}

// ---- E1 개념 객관식 ----
export const E1_ITEMS = [
  { q: '원주율을 구하는 식으로 알맞은 것은 무엇인가요?', a: '원주 ÷ 지름', w: ['지름 ÷ 원주', '원주 × 지름', '원주 ÷ 반지름'], s: '원주율 = 원주 ÷ 지름 이에요.' },
  { q: '원주율은 무엇에 대한 원주의 비율인가요?', a: '지름', w: ['반지름', '넓이', '중심'], s: '원주율은 지름에 대한 원주의 비율이에요.' },
  { q: '원의 크기가 커지면 원주율은 어떻게 되나요?', a: '변하지 않는다', w: ['커진다', '작아진다', '2배가 된다'], s: '원이 커져도 작아져도 원주 ÷ 지름은 늘 같아요.' },
  { q: '원의 둘레를 무엇이라고 하나요?', a: '원주', w: ['지름', '반지름', '원주율'], s: '원의 둘레를 원주라고 해요.' },
  { q: '원주는 지름의 약 몇 배인가요?', a: '약 3배', w: ['약 2배', '약 4배', '약 1.5배'], s: '원주율이 약 3.14이니까 원주는 지름의 약 3배예요.' },
];
function E1(rng) {
  const it = pick(E1_ITEMS, rng);
  return make('E1', { text: it.q, answer: it.a, choices: shuffle([it.a, ...it.w], rng), figure: { kind: 'think' }, solution: [it.s], pi: null });
}

function easyPi(rng, opts) {
  if (opts.piFixed) return '3.14';
  return String(weighted(CONFIG.PI_EASY_WEIGHTS, rng));
}

// ---- E2 지름 → 원주 ----
function E2(rng, opts = {}) {
  const pi = easyPi(rng, opts);
  const d = randInt(rng, 2, pi === '3.1' ? 30 : 20);
  const a = h(d * PI100[pi]);
  return make('E2', {
    pi: Number(pi), text: `지름이 ${cm(d)}인 원의 원주는 몇 cm인가요? ${piNote(pi)}`,
    figure: { kind: 'circle', show: 'diameter', label: `${d}cm` }, answer: a, unit: 'cm',
    solution: ['원주 = 지름 × 원주율', `= ${d} × ${pi}`, `= ${fmt(a)} (cm)`],
    meta: { d, area: h((d * d) * PI100[pi] / 4), pi3: d * 3, doubleWrong: true },
  });
}
// ---- E3 반지름 → 원주 ----
function E3(rng, opts = {}) {
  const pi = easyPi(rng, opts);
  const r = randInt(rng, 1, 12);
  const a = h(r * 2 * PI100[pi]);
  return make('E3', {
    pi: Number(pi), text: `반지름이 ${cm(r)}인 원의 원주는 몇 cm인가요? ${piNote(pi)}`,
    figure: { kind: 'circle', show: 'radius', label: `${r}cm` }, answer: a, unit: 'cm',
    solution: ['원주 = 반지름 × 2 × 원주율', `= ${r} × 2 × ${pi}`, `= ${fmt(a)} (cm)`],
    meta: { r, area: h(r * r * PI100[pi]), pi3: r * 6 },
  });
}
// ---- E4 원주율 계산 ----
const OBJECTS = ['접시', '동전 모양 메달', '훌라후프', '시계', '바퀴', '컵 받침', '단추', '피자'];
function E4(rng) {
  const life = rng() < 0.5;
  const obj = life ? pick(OBJECTS, rng) : null;
  const d = obj === '피자' ? randInt(rng, 20, 40) : randInt(rng, 2, 20);
  const C = h(d * 314);
  const text = life
    ? `둘레가 ${cm(fmt(C))}, 지름이 ${cm(d)}인 ${obj}${/[가-힣]$/.test(obj) && hasJong(obj) ? '이' : '가'} 있어요. 원주율은 얼마인가요?`
    : `원주가 ${cm(fmt(C))}이고 지름이 ${cm(d)}인 원이 있어요. (원주)${NB}÷${NB}(지름)은 얼마인가요?`;
  return make('E4', {
    pi: 3.14, text, figure: { kind: 'circle', show: 'diameter', label: `${d}cm`, circ: `${fmt(C)}cm` },
    answer: 3.14, unit: '', solution: ['원주율 = 원주 ÷ 지름', `= ${fmt(C)} ÷ ${d}`, '= 3.14'], meta: { C, d },
  });
}
function hasJong(word) { const c = word.charCodeAt(word.length - 1) - 0xAC00; return c >= 0 && c % 28 !== 0; }

// ---- N1 원주 → 지름 ----
function N1(rng) {
  const d = randInt(rng, 2, 30); const C = h(d * 314);
  return make('N1', {
    text: `원주가 ${cm(fmt(C))}인 원의 지름은 몇 cm인가요? ${piNote('3.14')}`,
    figure: { kind: 'circle', show: 'none', circ: `${fmt(C)}cm` }, answer: d, unit: 'cm',
    solution: ['지름 = 원주 ÷ 원주율', `= ${fmt(C)} ÷ 3.14`, `= ${d} (cm)`], meta: { C },
  });
}
// ---- N2 반지름 → 넓이 ----
function N2(rng) {
  const r = randInt(rng, 1, 15); const a = h(r * r * 314);
  return make('N2', {
    text: `반지름이 ${cm(r)}인 원의 넓이는 몇 cm²인가요? ${piNote('3.14')}`,
    figure: { kind: 'circle', show: 'radius', label: `${r}cm`, fill: true }, answer: a, unit: 'cm²',
    solution: ['원의 넓이 = 반지름 × 반지름 × 원주율', `= ${r} × ${r} × 3.14`, `= ${fmt(a)} (cm²)`],
    meta: { circ: h(r * 2 * 314), pi3: r * r * 3, areaProblem: true },
  });
}
// ---- N3 지름 → 넓이 ----
function N3(rng) {
  const r = randInt(rng, 1, 15), d = r * 2; const a = h(r * r * 314);
  return make('N3', {
    text: `지름이 ${cm(d)}인 원의 넓이는 몇 cm²인가요? ${piNote('3.14')}`,
    figure: { kind: 'circle', show: 'diameter', label: `${d}cm`, fill: true }, answer: a, unit: 'cm²',
    solution: [`반지름 = ${d} ÷ 2 = ${r} (cm)`, `원의 넓이 = ${r} × ${r} × 3.14`, `= ${fmt(a)} (cm²)`],
    meta: { circ: h(d * 314), pi3: r * r * 3, areaProblem: true },
  });
}
// ---- N4 원주 → 반지름 ----
function N4(rng) {
  const r = randInt(rng, 1, 15), d = r * 2; const C = h(d * 314);
  return make('N4', {
    text: `원주가 ${cm(fmt(C))}인 원의 반지름은 몇 cm인가요? ${piNote('3.14')}`,
    figure: { kind: 'circle', show: 'none', circ: `${fmt(C)}cm` }, answer: r, unit: 'cm',
    solution: [`지름 = ${fmt(C)} ÷ 3.14 = ${d} (cm)`, `반지름 = ${d} ÷ 2`, `= ${r} (cm)`], meta: { C },
  });
}
// ---- H1 원주 → 넓이 ----
function H1(rng) {
  const r = randInt(rng, 1, 12), d = r * 2; const C = h(d * 314), a = h(r * r * 314);
  return make('H1', {
    text: `원주가 ${cm(fmt(C))}인 원의 넓이는 몇 cm²인가요? ${piNote('3.14')}`,
    figure: { kind: 'circle', show: 'none', circ: `${fmt(C)}cm`, fill: true }, answer: a, unit: 'cm²',
    solution: [`지름 = ${fmt(C)} ÷ 3.14 = ${d} (cm)`, `반지름 = ${d} ÷ 2 = ${r} (cm)`, `넓이 = ${r} × ${r} × 3.14`, `= ${fmt(a)} (cm²)`],
    meta: { C, circ: C, pi3: r * r * 3, areaProblem: true },
  });
}
// ---- H2 넓이 → 반지름 ----
function H2(rng) {
  const r = randInt(rng, 1, 12), rr = r * r; const A = h(rr * 314);
  return make('H2', {
    text: `넓이가 ${cm2(fmt(A))}인 원의 반지름은 몇 cm인가요? ${piNote('3.14')}`,
    figure: { kind: 'circle', show: 'radius', label: '?cm', fill: true }, answer: r, unit: 'cm',
    solution: [`반지름 × 반지름 = ${fmt(A)} ÷ 3.14 = ${rr}`, `${r} × ${r} = ${rr} 이므로`, `반지름 = ${r} (cm)`], meta: { A },
  });
}
// ---- H3 반원 / 1/4원 ----
function H3(rng) {
  const half = rng() < 0.6;
  const r = half ? randInt(rng, 1, 6) * 2 : (rng() < 0.7 ? randInt(rng, 1, 3) * 4 : randInt(rng, 1, 6) * 2);
  const full100 = r * r * 314; const a = h(full100 / (half ? 2 : 4));
  const name = half ? '반원' : '원의 1/4';
  return make('H3', {
    text: `반지름이 ${cm(r)}인 ${half ? '반원' : '원을 4등분한 한 조각(1/4원)'}의 넓이는 몇 cm²인가요? ${piNote('3.14')}`,
    figure: { kind: half ? 'half' : 'quarter', label: `${r}cm` }, answer: a, unit: 'cm²',
    solution: [`원 전체 넓이 = ${r} × ${r} × 3.14 = ${fmt(h(full100))} (cm²)`, `${name === '반원' ? '반원은 그 절반' : '1/4원은 그 4분의 1'}: ${fmt(h(full100))} ÷ ${half ? 2 : 4}`, `= ${fmt(a)} (cm²)`],
    meta: { areaProblem: true, full: h(full100) },
  });
}
// ---- H4 고리 ----
function H4(rng) {
  const R = randInt(rng, 4, 12), r = randInt(rng, 1, R - 1);
  const big = R * R * 314, small = r * r * 314, a = h(big - small);
  return make('H4', {
    text: `반지름이 ${cm(R)}인 원 안에 반지름이 ${cm(r)}인 원을 중심이 같게 그렸어요. 색칠한 부분의 넓이는 몇 cm²인가요? ${piNote('3.14')}`,
    figure: { kind: 'ring', R, r, label: `${R}cm`, label2: `${r}cm` }, answer: a, unit: 'cm²',
    solution: [`큰 원 = ${R} × ${R} × 3.14 = ${fmt(h(big))}`, `작은 원 = ${r} × ${r} × 3.14 = ${fmt(h(small))}`, `색칠한 부분 = ${fmt(h(big))} − ${fmt(h(small))}`, `= ${fmt(a)} (cm²)`],
    meta: { areaProblem: true, pi3: (R * R - r * r) * 3 },
  });
}
// ---- H5 정사각형 안의 원 ----
function H5(rng) {
  if (rng() < 0.5) {
    const a = randInt(rng, 1, 12) * 2, r = a / 2, ans = h(r * r * 314);
    return make('H5', {
      text: `한 변이 ${cm(a)}인 정사각형 안에 꼭 맞는 원을 그렸어요. 원의 넓이는 몇 cm²인가요? ${piNote('3.14')}`,
      figure: { kind: 'square', variant: 'A', label: `${a}cm` }, answer: ans, unit: 'cm²',
      solution: [`원의 지름 = 정사각형 한 변 = ${a} (cm)`, `반지름 = ${r} (cm)`, `넓이 = ${r} × ${r} × 3.14`, `= ${fmt(ans)} (cm²)`],
      meta: { areaProblem: true, pi3: r * r * 3 },
    });
  }
  const a = randInt(rng, 1, 10) * 2, r = a / 2, sq = a * a * 100, circle = r * r * 314, ans = h(sq - circle);
  return make('H5', {
    text: `한 변이 ${cm(a)}인 정사각형 안에 꼭 맞는 원을 그렸어요. 원 바깥, 정사각형 안쪽 색칠한 부분의 넓이는 몇 cm²인가요? ${piNote('3.14')}`,
    figure: { kind: 'square', variant: 'B', label: `${a}cm` }, answer: ans, unit: 'cm²',
    solution: [`정사각형 = ${a} × ${a} = ${a * a}`, `원 = ${r} × ${r} × 3.14 = ${fmt(h(circle))}`, `색칠한 부분 = ${a * a} − ${fmt(h(circle))}`, `= ${fmt(ans)} (cm²)`],
    meta: { areaProblem: true },
  });
}
// ---- H6 원 밖의 정사각형 ----
function H6(rng) {
  const r = randInt(rng, 1, 10), d = r * 2, ans = d * d;
  return make('H6', {
    text: `반지름이 ${cm(r)}인 원의 넓이는 원 안의 정사각형 넓이보다 크고, 원 밖의 정사각형 넓이보다 작아요. 원 밖의 정사각형 넓이는 몇 cm²인가요?`,
    figure: { kind: 'square', variant: 'C', label: `${r}cm` }, answer: ans, unit: 'cm²',
    solution: [`원 밖의 정사각형 한 변 = 지름 = ${d} (cm)`, `넓이 = ${d} × ${d}`, `= ${ans} (cm²)`],
    meta: {}, pi: null,
  });
}
// ---- H7 바퀴가 굴러간 거리 ----
function H7(rng) {
  const d = randInt(rng, 10, 60), n = randInt(rng, 2, 10), C = d * 314, ans = h(C * n);
  return make('H7', {
    text: `지름이 ${cm(d)}인 바퀴가 ${n}바퀴 굴러간 거리는 몇 cm인가요? ${piNote('3.14')}`,
    figure: { kind: 'circle', show: 'diameter', label: `${d}cm`, wheel: n }, answer: ans, unit: 'cm',
    solution: [`한 바퀴 = 원주 = ${d} × 3.14 = ${fmt(h(C))} (cm)`, `${n}바퀴 = ${fmt(h(C))} × ${n}`, `= ${fmt(ans)} (cm)`],
    meta: { pi3: d * 3 * n },
  });
}

export const GENERATORS = { E1, E2, E3, E4, N1, N2, N3, N4, H1, H2, H3, H4, H5, H6, H7 };
export const TYPE_NAMES = {
  E1: '개념: 원주율의 뜻', E2: '지름 → 원주', E3: '반지름 → 원주', E4: '원주율 계산',
  N1: '원주 → 지름', N2: '반지름 → 넓이', N3: '지름 → 넓이', N4: '원주 → 반지름',
  H1: '원주 → 넓이', H2: '넓이 → 반지름', H3: '반원 / 1/4원 넓이', H4: '고리 모양 넓이',
  H5: '정사각형 안의 원', H6: '원 밖의 정사각형', H7: '바퀴가 굴러간 거리',
};
export const POOLS = {
  1: ['E1', 'E2', 'E3', 'E4'],
  2: ['E2', 'E3', 'E4', 'N1', 'N2'],
  3: ['N1', 'N2', 'N3', 'N4'],
  4: ['N3', 'N4', 'H1', 'H2'],
  5: ['H1', 'H2', 'H3', 'H4', 'H5'],
};
const FIXED = { easy: ['E1', 'E2', 'E3', 'E4'], normal: ['N1', 'N2', 'N3', 'N4'], hard: ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7'] };

// reviveIndex: 이번 판에서 몇 번째 문제인지(1부터)
export function stageFor(reviveIndex, floor) {
  let st = Math.min(5, Math.max(1, reviveIndex));
  if (floor >= CONFIG.QUIZ_EASE_FLOOR) st = Math.max(1, st - 1);
  return st;
}

// 정답이 깔끔한가: 유한, 0보다 큼, 소수 둘째 자리 이하, 7자리 이하
export function isClean(q) {
  if (q.answerType === 'choice') return q.choices.length === 4 && new Set(q.choices).size === 4 && q.choices.filter((c) => c === q.answer).length === 1;
  const a = q.answer;
  if (!Number.isFinite(a) || a <= 0) return false;
  if (Math.abs(Math.round(a * 100) - a * 100) > 1e-6) return false;
  return fmt(a).replace('.', '').length <= CONFIG.QUIZ_MAX_DIGITS;
}

// opts: { lastType, lastText, difficulty:'auto'|'easy'|'normal'|'hard', piFixed, enabled:{E1:true,...} }
export function makeQuestion(reviveIndex, floor, rng, opts = {}) {
  const on = (t) => !opts.enabled || opts.enabled[t] !== false;
  let pool;
  if (opts.difficulty && opts.difficulty !== 'auto') pool = FIXED[opts.difficulty].slice();
  else {
    const st = stageFor(reviveIndex, floor);
    pool = POOLS[st].slice();
    if (st >= 4 && rng() < CONFIG.QUIZ_RARE_CHANCE * 2) pool = ['H6', 'H7'];
  }
  pool = pool.filter(on);
  if (!pool.length) pool = Object.keys(GENERATORS).filter(on);
  if (!pool.length) pool = ['E2'];
  if (pool.length > 1) pool = pool.filter((t) => t !== opts.lastType);
  const type = pick(pool, rng);
  for (let tries = 0; tries < 20; tries++) {
    const q = GENERATORS[type](rng, opts);
    if (isClean(q) && q.text !== opts.lastText) return q;
  }
  return GENERATORS.E2(rng, opts); // 안전한 기본값
}

// ---- 입력 정규화와 채점 ----
// 키패드 입력 문자열 → 수 (무효면 null)
export function parseInput(str) {
  if (str == null) return null;
  str = String(str).trim();
  if (!str || str === '.') return null;
  if (!/^\d*\.?\d*$/.test(str)) return null;
  const v = Number(str.endsWith('.') ? str.slice(0, -1) : str);
  return Number.isFinite(v) ? v : null;
}
// 키 하나를 입력 문자열에 더한다(두 번째 점 무시, 자릿수 제한)
export function typeKey(str, key) {
  if (key === 'back') return str.slice(0, -1);
  if (key === 'clear') return '';
  if (key === '.') { if (str.includes('.')) return str; if (str.replace('.', '').length >= CONFIG.QUIZ_MAX_DIGITS) return str; return str + '.'; }
  if (/^\d$/.test(key)) {
    if (str.replace('.', '').length >= CONFIG.QUIZ_MAX_DIGITS) return str;
    const dec = str.split('.')[1];
    if (dec !== undefined && dec.length >= 2) return str; // 소수 둘째 자리까지
    return str + key;
  }
  return str;
}
export function grade(q, input) {
  if (q.answerType === 'choice') return input === q.answer;
  const v = typeof input === 'number' ? input : parseInput(input);
  if (v === null) return false;
  return Math.round(v * 100) === Math.round(q.answer * 100);
}

// 오답 힌트 (부록 B.2)
export function hintFor(q, input) {
  if (q.answerType === 'choice') return '풀이를 천천히 따라가 봐요.';
  const v = parseInput(input); const a = q.answer;
  if (v === null) return '풀이를 천천히 따라가 봐요.';
  const eq = (x, y) => Math.round(x * 100) === Math.round(y * 100);
  const m = q.meta || {};
  if (eq(v, a * 2)) return '반지름과 지름을 헷갈리지 않았나요?';
  if (eq(v, a / 2)) return '지름 = 반지름 × 2를 다시 확인해 봐요.';
  if (m.areaProblem && m.circ !== undefined && eq(v, m.circ)) return '넓이는 반지름 × 반지름 × 원주율이에요.';
  if (m.area !== undefined && eq(v, m.area)) return '원주는 지름 × 원주율이에요.';
  if (eq(v, a * 10) || eq(v, a / 10) || eq(v, a * 100) || eq(v, a / 100)) return '소수점 위치를 다시 확인해 봐요.';
  if (m.pi3 !== undefined && q.pi === 3.14 && eq(v, m.pi3)) return '이 문제의 원주율은 3.14예요.';
  return '풀이를 천천히 따라가 봐요.';
}

export const PRAISE = ['정답!', '완벽해요!', '원의 달인!', '다시 출발!', '계산 천재!'];
