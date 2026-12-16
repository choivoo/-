// 브라우저에서 여는 테스트 (외부 프레임워크 없이)
import { SPRITE_DATA, SPRITE_SIZE } from './sprites.js';
import { PAL } from './palette.js';
import { FONT, HANGUL } from './font.js';
import { GENERATORS, makeQuestion, grade, parseInput, typeKey, round2, fmt, isClean } from './quiz.js';
import { mulberry32 } from './rng.js';
import { Stairs, judgeStep } from './stairs.js';
import { drainRate, gainAmount, Gauge } from './gauge.js';
import { CONFIG } from './config.js';

const results = [];
function assert(group, name, cond, info = '') { results.push({ group, name, ok: !!cond, info }); }

// ---- 34.2 데이터 검증 ----
for (const [n, d] of Object.entries(SPRITE_DATA)) {
  const [w, h] = SPRITE_SIZE[n] || [];
  assert('데이터', `스프라이트 ${n} 크기 ${w}x${h}`, d.length === h && d.every((r) => r.length === w), `${d[0].length}x${d.length}`);
  const bad = [...d.join('')].filter((c) => c !== '.' && c !== '?' && c !== '!' && !PAL[c]);
  assert('데이터', `스프라이트 ${n} 팔레트 문자`, bad.length === 0, bad.join(''));
}
assert('데이터', '스프라이트 크기 선언 누락 없음', Object.keys(SPRITE_DATA).every((n) => SPRITE_SIZE[n]));
for (const [ch, rows] of Object.entries(FONT)) assert('데이터', `5x7 '${ch}'`, rows.length === 7 && rows.every((r) => r.length === 5 && /^[#.]+$/.test(r)));
for (const [ch, rows] of Object.entries(HANGUL)) assert('데이터', `한글 '${ch}' 12x12`, rows.length === 12 && rows.every((r) => r.length === 12 && /^[#.]+$/.test(r)));
const PHRASES = ['방향', '오르기', '부활 찬스', '정답!', '아쉬워요', '쉬움', '보통', '어려움', '연습장', '지우기', '확인', '포기', '다시하기', '처음으로', '네', '아니요', '정답 모은 수', '무한의 수학 계단'];
for (const p of PHRASES) {
  const miss = [...p].filter((c) => c !== ' ' && !HANGUL[c] && !FONT[c]);
  assert('데이터', `문구 "${p}" 글자 모두 있음`, miss.length === 0, miss.join(''));
}

// ---- 34.3 문제 생성기 ----
const rng = mulberry32(1234);
const num = (s) => Number(String(s).replace(/[^0-9.]/g, ''));
for (const type of Object.keys(GENERATORS)) {
  let okAns = true, okDec = true, okPi = true, okSol = true, okInv = true, okChoice = true, okClean = true;
  let info = '';
  for (let i = 0; i < 500; i++) {
    const q = GENERATORS[type](rng, {});
    if (!isClean(q)) { okClean = false; info = q.text; }
    if (q.answerType === 'number') {
      if (!(Number.isFinite(q.answer) && q.answer > 0)) okAns = false;
      if (Math.round(q.answer * 100) !== q.answer * 100 && Math.abs(Math.round(q.answer * 100) - q.answer * 100) > 1e-6) okDec = false;
      const last = q.solution[q.solution.length - 1];
      const m = last.match(/=\s*([0-9.]+)/);
      if (!m || Number(m[1]) !== round2(q.answer)) { okSol = false; info = last; }
      // 역산 검증
      const ns = (q.text.match(/[0-9]+(\.[0-9]+)?/g) || []).map(Number);
      if (type === 'E2' && round2(q.answer / ns[0]) !== q.pi) okInv = false;
      if (type === 'N1' && Math.round(q.answer * 314) !== Math.round(ns[0] * 100)) okInv = false;
      if (type === 'H2' && Math.round(q.answer * q.answer * 314) !== Math.round(ns[0] * 100)) okInv = false;
    } else {
      const cs = q.choices;
      if (cs.length !== 4 || new Set(cs).size !== 4 || cs.filter((c) => c === q.answer).length !== 1) okChoice = false;
    }
    if (!['E1', 'E4', 'H6'].includes(type) && !/\(원주율:\s?(3|3\.1|3\.14)\)/.test(q.text.replace(/ /g, ' '))) okPi = false;
  }
  assert('문제', `${type} 정답이 유한한 양수`, okAns);
  assert('문제', `${type} 소수 둘째 자리 이하`, okDec);
  assert('문제', `${type} 원주율 표기`, okPi);
  assert('문제', `${type} 풀이 마지막 줄 = 정답`, okSol, info);
  assert('문제', `${type} 역산 검증`, okInv);
  assert('문제', `${type} 객관식 보기`, okChoice);
  assert('문제', `${type} isClean`, okClean, info);
}
{ // 같은 문제가 연속으로 나오지 않음
  let last = null, lastType = null, ok = true;
  for (let i = 0; i < 300; i++) {
    const q = makeQuestion(1 + (i % 5), 0, rng, { lastType, lastText: last });
    if (q.text === last || q.type === lastType) ok = false; last = q.text; lastType = q.type;
  }
  assert('문제', '같은 문제·같은 유형 연속 출제 없음', ok);
}
{ // 부록 A 예시 값
  const ex = [[2 * 314, 6.28], [5 * 5 * 314, 78.5], [15 * 15 * 314, 706.5], [(12 * 12 - 3 * 3) * 314, 423.9], [20 * 20 * 100 - 10 * 10 * 314, 86], [60 * 314 * 5, 942]];
  assert('문제', '부록 A 예시 값 일치', ex.every(([a100, v]) => a100 / 100 === v));
}

// ---- 34.4 채점 ----
const Q = (a) => ({ answerType: 'number', answer: a });
const G = [['78.5', 78.5, true], ['78.50', 78.5, true], ['078.5', 78.5, true], ['78.', 78, true], ['78.49', 78.5, false], ['25.12', 25.12, true], ['25.1', 25.12, false], ['3.14', 3.14, true]];
for (const [inp, a, exp] of G) assert('채점', `"${inp}" vs ${a} → ${exp ? '정답' : '오답'}`, grade(Q(a), inp) === exp);
assert('채점', '"." 무효', parseInput('.') === null);
assert('채점', '빈칸 무효', parseInput('') === null);
assert('채점', '"1..2" 두 번째 점 무시', ['1', '.', '.', '2'].reduce((s, k) => typeKey(s, k), '') === '1.2');
assert('채점', '7자리 제한', '12345678'.split('').reduce((s, k) => typeKey(s, k), '') === '1234567');
assert('채점', 'fmt 끝자리 0 지우기', fmt(78.5) === '78.5' && fmt(25) === '25');

// ---- 34.5 게임 규칙 ----
{
  const st = new Stairs(99); let ok = true;
  for (let i = 0; i < 10000; i++) { const s = st.get(i); if (Math.abs(s.x) > CONFIG.STAIR_X_LIMIT) ok = false; const n = st.get(i + 1); if (n.x !== s.x + s.dir) ok = false; }
  assert('규칙', '계단이 ±7칸을 넘지 않음 (10,000칸)', ok);
  const a = new Stairs(7), b = new Stairs(7); let same = true;
  for (let i = 0; i < 500; i++) if (a.get(i).x !== b.get(i).x) same = false;
  assert('규칙', '같은 시드 = 같은 계단', same);
  const c = new Stairs(5); let at = 0, facing = 1, fell = false;
  for (let i = 0; i < 1000; i++) {
    const want = c.get(at).dir; const act = want === facing ? 'climb' : 'turn';
    const r = judgeStep(c, at, facing, act); if (!r.ok) fell = true; facing = r.facing; at++;
  }
  assert('규칙', '올바른 입력만 넣으면 떨어지지 않음 (1,000칸)', !fell);
  const s0 = c.get(at); const wrong = s0.dir === facing ? 'turn' : 'climb';
  assert('규칙', '틀린 입력 하나에 실수 판정', judgeStep(c, at, facing, wrong).ok === false);
}
{
  const tbl = [[0, 14, 9], [50, 18, 8.2], [100, 22, 7.3], [200, 30, 5.7], [300, 39, 5], [400, 42, 5]];
  assert('규칙', '게이지 공식 = 16.3 표', tbl.every(([f, d, g]) => drainRate(f) === d && Math.round(gainAmount(f) * 10) / 10 === g));
  const g = new Gauge(); g.tick(1, 0); assert('규칙', '1초 후 게이지 86%', Math.abs(g.value - 86) < 1e-9);
}

// ---- 캐릭터 ----
{
  const { CHARACTERS, coinsFor, RARITY, frameData } = await import('./characters.js');
  assert('캐릭터', `캐릭터 수 100~200 (${CHARACTERS.length})`, CHARACTERS.length >= 100 && CHARACTERS.length <= 200);
  assert('캐릭터', '캐릭터 id 중복 없음', new Set(CHARACTERS.map((c) => c.id)).size === CHARACTERS.length);
  assert('캐릭터', '이름 중복 없음', new Set(CHARACTERS.map((c) => c.name)).size === CHARACTERS.length);
  assert('캐릭터', '희귀도 5단계 모두 있음', ['N', 'R', 'E', 'L', 'M'].every((r) => CHARACTERS.some((c) => c.rarity === r)));
  assert('캐릭터', '모든 희귀도 정의됨', CHARACTERS.every((c) => RARITY[c.rarity]));
  assert('캐릭터', '기본 캐릭터 1개', CHARACTERS.filter((c) => c.unlock.type === 'default').length === 1 && CHARACTERS[0].id === 'compy');
  assert('캐릭터', '모든 해금 값이 양수', CHARACTERS.every((c) => c.unlock.type === 'default' || c.unlock.v > 0));
  let okF = true, bad = '';
  const FR = ['compyStandA', 'compyStandB', 'compyClimbA', 'compyClimbB', 'compyFall'];
  for (const c of CHARACTERS) for (const f of FR) {
    const g = frameData(c, f);
    if (g.length !== 16 || g.some((r) => r.length !== 16)) { okF = false; bad = c.name + f + ' ' + g.length; }
  }
  assert('캐릭터', '모든 캐릭터 5프레임이 16x16', okF, bad);
  assert('캐릭터', '코인 공식 (25층, 2문제 → 12)', coinsFor(25, 2) === 12 && coinsFor(25, 2, true) === 22);
}

// ---- 결과 표 ----
const t = document.getElementById('t');
let pass = 0;
for (const r of results) {
  if (r.ok) pass++;
  const tr = document.createElement('tr'); tr.className = r.ok ? 'ok' : 'ng';
  tr.innerHTML = `<td>${r.group}</td><td>${r.name}</td><td>${r.ok ? '통과' : '실패 ' + String(r.info).replace(/</g, '&lt;')}</td>`;
  t.appendChild(tr);
}
document.getElementById('sum').textContent = `${pass} / ${results.length} 통과`;
window.__results = results;
