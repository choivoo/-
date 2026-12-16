// 저장/불러오기 (localStorage, 항상 try/catch)
import { CONFIG } from './config.js';
const P = CONFIG.STORAGE_PREFIX;

function get(k) { try { return localStorage.getItem(P + k); } catch (e) { return null; } }
function set(k, v) { try { localStorage.setItem(P + k, v); } catch (e) { /* 저장 실패는 무시 */ } }
function del(k) { try { localStorage.removeItem(P + k); } catch (e) { } }
function int(k) { const n = parseInt(get(k), 10); return Number.isFinite(n) && n >= 0 ? n : 0; }
function json(k, def) { try { const v = JSON.parse(get(k)); return v && typeof v === 'object' ? v : def; } catch (e) { return def; } }

export const DEFAULT_TEACHER = { revives: CONFIG.REVIVES_MAX, difficulty: 'auto', piFixed: false, enabled: {} };

export const store = {
  coins: 0, owned: ['compy'], selected: 'compy', totalFloors: 0, totalGames: 0, maxCombo: 0,
  best: 0, totalCorrect: 0, totalQuiz: 0, muted: true, typeStats: {}, teacher: { ...DEFAULT_TEACHER },
  load() {
    this.best = int('best'); this.totalCorrect = int('totalCorrect'); this.totalQuiz = int('totalQuiz');
    this.muted = get('muted') !== '0';
    this.coins = int('coins'); this.totalFloors = int('totalFloors'); this.totalGames = int('totalGames'); this.maxCombo = int('maxCombo');
    const ow = (() => { try { const v = JSON.parse(get('owned')); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : null; } catch (e) { return null; } })();
    this.owned = ow && ow.length ? ow : ['compy'];
    if (!this.owned.includes('compy')) this.owned.unshift('compy');
    this.selected = this.owned.includes(get('selected')) ? get('selected') : 'compy';
    this.typeStats = json('typeStats', {});
    const t = json('teacher', {});
    this.teacher = { ...DEFAULT_TEACHER, ...t, enabled: { ...(t.enabled || {}) } };
    const r = Number(this.teacher.revives);
    if (!Number.isInteger(r) || r < 0 || r > 9) this.teacher.revives = CONFIG.REVIVES_MAX;
    if (!['auto', 'easy', 'normal', 'hard'].includes(this.teacher.difficulty)) this.teacher.difficulty = 'auto';
    set('version', CONFIG.SAVE_VERSION);
  },
  saveRun(floor, combo) {
    this.totalFloors += floor; this.totalGames++; this.maxCombo = Math.max(this.maxCombo, combo);
    set('totalFloors', String(this.totalFloors)); set('totalGames', String(this.totalGames)); set('maxCombo', String(this.maxCombo));
  },
  saveChars() { set('coins', String(this.coins)); set('owned', JSON.stringify(this.owned)); set('selected', this.selected); },
  saveBest() { set('best', String(this.best)); },
  saveMuted() { set('muted', this.muted ? '1' : '0'); },
  recordQuiz(type, correct) {
    this.totalQuiz++; if (correct) this.totalCorrect++;
    const s = this.typeStats[type] || { c: 0, n: 0 }; s.n++; if (correct) s.c++; this.typeStats[type] = s;
    set('totalQuiz', String(this.totalQuiz)); set('totalCorrect', String(this.totalCorrect));
    set('typeStats', JSON.stringify(this.typeStats));
  },
  saveTeacher() { set('teacher', JSON.stringify(this.teacher)); },
  resetRecords() {
    for (const k of ['best', 'totalCorrect', 'totalQuiz', 'typeStats', 'coins', 'owned', 'selected', 'totalFloors', 'totalGames', 'maxCombo']) del(k);
    this.totalFloors = 0; this.totalGames = 0; this.maxCombo = 0;
    this.coins = 0; this.owned = ['compy']; this.selected = 'compy';
    this.best = 0; this.totalCorrect = 0; this.totalQuiz = 0; this.typeStats = {};
  },
};
