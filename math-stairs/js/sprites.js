// 스프라이트 도트 데이터 + 미리 그리기(캐시).
// 한 문자 = 한 픽셀, 팔레트 키 사용, '.' = 투명. '?' '!' 는 그릴 때 K 로 처리한다.
import { PAL } from './palette.js';

const COMPY_BODY = [
  '.....KKKKKK.....',
  '...KKYYYYYYKK...',
  '..KYYYYYYYYYYK..',
  '..KYYYYYWKYWKYK.',
  '.KYYYYYYWKYWKYK.',
  '.KYYYYYYYYYYYYK.',
  '.KYYYRYYYYYYRYK.',
];

export const SPRITE_DATA = {
  compyStandA: [
    '......KK........',
    '......KG........',
    '.......K........',
    ...COMPY_BODY,
    '.KYYYYYKKKYYYYK.',
    '..KYYYYYYYYYYK..',
    '..KOYYYYYYYYOK..',
    '...KKOOOOOOKK...',
    '....KK....KK....',
    '...KKK....KKK...',
  ],
  compyStandB: [
    '.......KK.......',
    '.......GK.......',
    '.......K........',
    ...COMPY_BODY,
    '.KYYYYYKKKYYYYK.',
    '..KYYYYYYYYYYK..',
    '..KOYYYYYYYYOK..',
    '...KKOOOOOOKK...',
    '....KK....KK....',
    '...KKK....KKK...',
  ],
  compyClimbA: [
    '......KK........',
    '......KG........',
    '.......K........',
    ...COMPY_BODY,
    '.KYYYYYYKKYYYYK.',
    '..KYYYYYYYYYYK..',
    '..KOYYYYYYYYOK..',
    '...KKOOOOOOKK...',
    '....KK...KKK....',
    '...KKK.....KK...',
  ],
  compyClimbB: [
    '......KK........',
    '......KG........',
    '..K....K....K...',
    '..KK.KKKKKK.KK..',
    '...KKYYYYYYKK...',
    '..KYYYYYYYYYYK..',
    '..KYYYYYWKYWKYK.',
    '.KYYYYYYWKYWKYK.',
    '.KYYYYYYYYYYYYK.',
    '.KYYYRYYYYYYRYK.',
    '.KYYYYYKWWKYYYK.',
    '..KYYYYKKKKYYK..',
    '..KOYYYYYYYYOK..',
    '...KKOOOOOOKK...',
    '.....KK..KK.....',
    '................',
  ],
  compyFall: [
    '..K.........K...',
    '...K..KK...K....',
    '......GK........',
    '.....KKKKKK.....',
    '...KKYYYYYYKK...',
    '..KYYYYYYYYYYK..',
    '..KYYYWWYYWWYK..',
    '.KYYYYWKYYWKYYK.',
    '.KYYYYWWYYWWYYK.',
    '.KYYYRYYYYYYRYK.',
    '.KYYYYYYKKYYYYK.',
    '..KYYYYYKKYYYK..',
    '..KOYYYYYYYYOK..',
    '...KKOOOOOOKK...',
    '...KK......KK...',
    '..KK........KK..',
  ],
  compyThinkA: [
    '......KK........',
    '......KG....KK..',
    '.......K...KWWK.',
    '.....KKKKKKKW?K.',
    '...KKYYYYYYKKK..',
    '..KYYYYYYYYYYK..',
    '..KYYYYYKKYKKYK.',
    '.KYYYYYYYYYYYYK.',
    '.KYYYYYYYYYYYYK.',
    '.KYYYRYYYYYYRYK.',
    '.KYYYYYYKKKYYYK.',
    '..KYYYYYYYYYYK..',
    '..KOYYYYYYYYOK..',
    '...KKOOOOOOKK...',
    '....KK....KK....',
    '...KKK....KKK...',
  ],
  compyThinkB: [
    '......KK........',
    '......KG....KK..',
    '.......K...KWWK.',
    '.....KKKKKKKW!K.',
    '...KKYYYYYYKKK..',
    '..KYYYYYYYYYYK..',
    '..KYYYYKKYKKYYK.',
    '.KYYYYYYYYYYYYK.',
    '.KYYYYYYYYYYYYK.',
    '.KYYYRYYYYYYRYK.',
    '.KYYYYYYKKKYYYK.',
    '..KYYYYYYYYYYK..',
    '..KOYYYYYYYYOK..',
    '...KKOOOOOOKK...',
    '....KK....KK....',
    '...KKK....KKK...',
  ],
  stair: [
    '.KKKKKKKKKK.',
    'KYYWYYYYYYYK',
    'KOOOOOOOOOOK',
    '.KKKKKKKKKK.',
  ],
  stairCheck: [
    '.OOOOOOOOOO.',
    'OYYWWYYYYYYO',
    'OOYYYYYYYYOO',
    '.OOOOOOOOOO.',
  ],
  stairStar: [
    '.KKKKKKKKKK.',
    'KLLWLLYLLLLK',
    'KBBBBBBBBBBK',
    '.KKKKKKKKKK.',
  ],
  cloud: [
    '........WWWW............',
    '......WWWWWWWW...WWW....',
    '....WWWWWWWWWWWWWWWWW...',
    '..WWWWWWWWWWWWWWWWWWWWW.',
    '.WWWWWWWWWWWWWWWWWWWWWWW',
    'WWWWWWWWWWWWWWWWWWWWWWWW',
    '.LLLLLLLLLLLLLLLLLLLLLL.',
    '...LLLLLLLLLLLLLLLLLL...',
  ],
  cloudSmall: [
    '...WWWW.....',
    '.WWWWWWWWW..',
    'WWWWWWWWWWWW',
    '.LLLLLLLLLL.',
    '...LLLLLL...',
  ],
  starA: ['..W..', '..L..', 'WLWLW', '..L..', '..W..'],
  starB: ['.....', '..L..', '.LWL.', '..L..', '.....'],
  starTiny: ['.L.', 'LWL', '.L.'],
  sun: [
    '.......YY.......',
    '...Y...YY...Y...',
    '....Y......Y....',
    '.....YYYYYY.....',
    '....YYYYYYYY....',
    '...YYYYYYYYYY...',
    'YY.YYYYWYYYYY.YY',
    'YY.YYYWWYYYYY.YY',
    '...YYYYYYYYYY...',
    '...YYYYYYYYYY...',
    '....YYYYYYYY....',
    '.....YYYYYY.....',
    '....Y......Y....',
    '...Y...YY...Y...',
    '.......YY.......',
    '................',
  ],
  moon: [
    '....WWWW....',
    '..WWWW......',
    '.WWW........',
    '.WWL........',
    'WWL.........',
    'WWL.........',
    'WWL.........',
    'WWL.........',
    '.WWL........',
    '.WWWL.......',
    '..WWWWL.....',
    '....WWWW....',
  ],
  planet: [
    '......OOOOOOO.......',
    '....OOYYYYYYYOO.....',
    '...OYYYYYYYYYYYO....',
    'WWWOOOOOOOOOOOOOOWWW',
    '..WWYYYYYYYYYYYYWW..',
    '..OYYYYYYYYYYYYYYO..',
    '..OPPPPPPPPPPPPPPO..',
    '...WWWYYYYYYYYWWW...',
    'WWW.OOOOOOOOOOOO.WWW',
    '....OOYYYYYYYYOO....',
    '......OOOOOOOO......',
    '....................',
  ],
  birdA: ['K.....K', '.K...K.', '..KKK..', '.......'],
  birdB: ['.......', 'KKK.KKK', '...K...', '.......'],
  goal: [
    'WWWWWWWWWWWWWWWWWWWWWWWW',
    'W.G.G.G.G.G.G.G.G.G.G..W',
    'WG.G.G.G.G.G.G.G.G.G.G.W',
    'W.G.G.G.G.G.G.G.G.G.G..W',
    'WG.G.G.G.G.G.G.G.G.G.G.W',
    'W.G.G.G.G.G.G.G.G.G.G..W',
    'WG.G.G.G.G.G.G.G.G.G.G.W',
    'W.G.G.G.G.G.G.G.G.G.G..W',
    'WG.G.G.G.G.G.G.G.G.G.G.W',
    'W.G.G.G.G.G.G.G.G.G.G..W',
    'WG.G.G.G.G.G.G.G.G.G.G.W',
    'W.G.G.G.G.G.G.G.G.G.G..W',
    'W......................W',
    'W......................W',
  ],
  iconUp: [
    '.....KK.....',
    '....KWWK....',
    '...KWWWWK...',
    '..KWWWWWWK..',
    '.KWWWWWWWWK.',
    'KKKKWWWWKKKK',
    '...KWWWWK...',
    '...KWWWWK...',
    '...KWWWWK...',
    '...KWWWWK...',
    '...KWWWWK...',
    '...KKKKKK...',
  ],
  iconTurn: [
    '...KKKKKK...',
    '..KWWWWWWK..',
    '.KWWKKKKWWK.',
    'KWWK....KWWK',
    'KWWK....KWWK',
    'KWWK....KWWK',
    'KWWK...KWWWK',
    'KWWK..KWWWWW',
    'KWWK...KWWWK',
    'KWWK....KWK.',
    'KKKK.....K..',
    '............',
  ],
  speakerOn: [
    '....K.....',
    '...KK..K..',
    'KKKWK...K.',
    'KWWWK.K.K.',
    'KWWWK.K.K.',
    'KWWWK.K.K.',
    'KKKWK...K.',
    '...KK..K..',
    '....K.....',
  ],
  speakerOff: [
    '....K.....',
    '...KK.....',
    'KKKWK.R..R',
    'KWWWK..RR.',
    'KWWWK..RR.',
    'KWWWK.R..R',
    'KKKWK.....',
    '...KK.....',
    '....K.....',
  ],
  lifeOn: ['..KKK..', '.KYYYK.', 'KYWYYYK', 'KYYYYYK', 'KYYYYOK', '.KYOOK.', '..KKK..'],
  lifeOff: ['..KKK..', '.K...K.', 'K.....K', 'K.....K', 'K.....K', '.K...K.', '..KKK..'],
  sweat: ['.L.', 'LWL', 'LLL', '.L.'],
  eraser: [
    '....KKKKKK',
    '...KPPPPPK',
    '..KPPPPPKK',
    '.KWWWWPK.K',
    'KWWWWWKK.K',
    'KWWWWWK.K.',
    'KWWWWWKK..',
    'KKKKKKK...',
  ],
  question: ['.KKKKK.', 'KK...KK', '.....KK', '....KK.', '...KK..', '...KK..', '.......', '...KK..', '...KK..'],
  tabletV: (() => {
    const r = [];
    for (let y = 0; y < 24; y++) {
      let s = '';
      for (let x = 0; x < 16; x++) {
        const edge = x === 0 || x === 15 || y === 0 || y === 23;
        const bezel = x === 1 || x === 14 || y === 1 || y === 2 || y === 20 || y === 21 || y === 22;
        s += edge ? 'K' : (y === 21 && (x === 7 || x === 8)) ? 'G' : bezel ? 'W' : 'S';
      }
      r.push(s);
    }
    return r;
  })(),
  // 창 테두리 왼쪽 위 모서리 (9-슬라이스)
  winCorner: ['.KKK', 'KWWW', 'KWLL', 'KWL.'],
};
// 가로 태블릿은 세로 태블릿을 90도 돌려서 만든다.
SPRITE_DATA.tabletH = rotateData(SPRITE_DATA.tabletV);

export function rotateData(data) {
  const h = data.length, w = data[0].length, out = [];
  for (let x = 0; x < w; x++) { let s = ''; for (let y = h - 1; y >= 0; y--) s += data[y][x]; out.push(s); }
  return out;
}

// 숫자 크기 선언(테스트용)
export const SPRITE_SIZE = {
  compyStandA: [16, 16], compyStandB: [16, 16], compyClimbA: [16, 16], compyClimbB: [16, 16],
  compyFall: [16, 16], compyThinkA: [16, 16], compyThinkB: [16, 16],
  stair: [12, 4], stairCheck: [12, 4], stairStar: [12, 4], cloud: [24, 8], cloudSmall: [12, 5],
  starA: [5, 5], starB: [5, 5], starTiny: [3, 3], sun: [16, 16], moon: [12, 12], planet: [20, 12],
  birdA: [7, 4], birdB: [7, 4], goal: [24, 14], iconUp: [12, 12], iconTurn: [12, 12],
  speakerOn: [10, 9], speakerOff: [10, 9], lifeOn: [7, 7], lifeOff: [7, 7], sweat: [3, 4],
  eraser: [10, 8], question: [7, 9], tabletV: [16, 24], tabletH: [24, 16], winCorner: [4, 4],
};

// ---- 미리 그리기 캐시 ----
const cache = new Map();
function makeCanvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined' && typeof document === 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}
export function prerenderSprite(data, { flip = false, recolor = null, dither = false } = {}) {
  const h = data.length, w = data[0].length;
  const c = makeCanvas(w, h), x = c.getContext('2d');
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let k = data[j][flip ? w - 1 - i : i];
    if (k === '.') continue;
    if (dither && (i + j) % 2) continue;
    if (k === '?' || k === '!') k = 'K';
    if (recolor) k = recolor;
    x.fillStyle = PAL[k]; x.fillRect(i, j, 1, 1);
  }
  return c;
}
export function sprite(name, flip = false, recolor = null) {
  const key = name + (flip ? '|f' : '') + (recolor ? '|' + recolor : '');
  let c = cache.get(key);
  if (!c) { c = prerenderSprite(SPRITE_DATA[name], { flip, recolor: recolor && recolor[0], dither: !!recolor && recolor.endsWith('~') }); cache.set(key, c); }
  return c;
}
export function drawSprite(ctx, name, x, y, flip = false, scale = 1, recolor = null) {
  const c = sprite(name, flip, recolor);
  ctx.drawImage(c, Math.round(x), Math.round(y), c.width * scale, c.height * scale);
}
export function warmSprites() { for (const n in SPRITE_DATA) { sprite(n); sprite(n, true); } }
