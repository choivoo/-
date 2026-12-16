// 한글 12x12 도트 글자 생성기 (개발용). 결과를 js/hangul-data.js 로 저장한다.
// 실행: node tools/gen-hangul.mjs
import { writeFileSync } from 'node:fs';
const N = 12;
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const JONG = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
const C = {
  'ㄱ': [[0,0,1,0],[1,0,1,1]],
  'ㄴ': [[0,0,0,1],[0,1,1,1]],
  'ㄷ': [[0,0,1,0],[0,0,0,1],[0,1,1,1]],
  'ㄹ': [[0,0,1,0],[1,0,1,.5],[0,.5,1,.5],[0,.5,0,1],[0,1,1,1]],
  'ㅁ': [[0,0,1,0],[0,0,0,1],[1,0,1,1],[0,1,1,1]],
  'ㅂ': [[0,0,0,1],[1,0,1,1],[0,.45,1,.45],[0,1,1,1]],
  'ㅅ': [[.5,0,0,1],[.5,0,1,1]],
  'ㅇ': 'O',
  'ㅈ': [[0,0,1,0],[.5,0,0,1],[.5,0,1,1]],
  'ㅊ': [[.5,0,.5,0],[0,.3,1,.3],[.5,.3,0,1],[.5,.3,1,1]],
  'ㅋ': [[0,0,1,0],[1,0,1,1],[0,.5,1,.5]],
  'ㅌ': [[0,0,1,0],[0,0,0,1],[0,1,1,1],[0,.5,.7,.5]],
  'ㅍ': [[0,0,1,0],[0,1,1,1],[.3,0,.3,1],[.7,0,.7,1]],
  'ㅎ': 'H',
};
function grid(){ return Array.from({length:N},()=>Array(N).fill(0)); }
function line(g,x0,y0,x1,y1){
  const dx=Math.abs(x1-x0), dy=Math.abs(y1-y0), sx=x0<x1?1:-1, sy=y0<y1?1:-1; let e=dx-dy;
  for(;;){ if(y0>=0&&y0<N&&x0>=0&&x0<N) g[y0][x0]=1; if(x0===x1&&y0===y1) break; const e2=2*e; if(e2>-dy){e-=dy;x0+=sx;} if(e2<dx){e+=dx;y0+=sy;} }
}
function oval(g,x,y,w,h){
  const cx=(w-1)/2, cy=(h-1)/2, rx=w/2, ry=h/2;
  const ins=(i,j)=>{ if(i<0||j<0||i>=w||j>=h) return false; const a=(i-cx)/rx, b=(j-cy)/ry; return a*a+b*b<=1.0; };
  for(let j=0;j<h;j++) for(let i=0;i<w;i++) if(ins(i,j)&&(!ins(i+1,j)||!ins(i-1,j)||!ins(i,j+1)||!ins(i,j-1))) g[y+j][x+i]=1;
}
function cons(g,ch,x,y,w,h){
  const d=C[ch];
  if(d==='O'){ oval(g,x,y,w,h); return; }
  if(d==='H'){ const t=Math.max(1,Math.round(h*0.2)); line(g,x+Math.round(w*.35),y,x+Math.round(w*.65),y); line(g,x,y+t,x+w-1,y+t); oval(g,x+1,y+t+1,w-2,h-t-1); return; }
  for(const [a,b,c,e] of d) line(g,x+Math.round(a*(w-1)),y+Math.round(b*(h-1)),x+Math.round(c*(w-1)),y+Math.round(e*(h-1)));
}
const V = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅣ', Hz='ㅗㅛㅜㅠㅡ';
function vert(g,v,top,bot){
  const mid=Math.round((top+bot)/2), q1=Math.round(top+(bot-top)*.35), q2=Math.round(top+(bot-top)*.65);
  const S=(c)=>line(g,c,top,c,bot);
  switch(v){
    case 'ㅏ': S(9); line(g,10,mid,11,mid); break;
    case 'ㅑ': S(9); line(g,10,q1,11,q1); line(g,10,q2,11,q2); break;
    case 'ㅓ': S(10); line(g,8,mid,9,mid); break;
    case 'ㅕ': S(10); line(g,8,q1,9,q1); line(g,8,q2,9,q2); break;
    case 'ㅣ': S(9); break;
    case 'ㅐ': S(8); S(11); line(g,9,mid,10,mid); break; // 자음 폭 7
    case 'ㅔ': S(9); S(11); line(g,7,mid,8,mid); break;
    case 'ㅖ': S(9); S(11); line(g,7,q1,8,q1); line(g,7,q2,8,q2); break;
  }
}
function horiz(g,v,y,x0=0,x1=11,cx=5){
  switch(v){
    case 'ㅗ': line(g,cx,y,cx,y+1); line(g,x0,y+2,x1,y+2); return y+2;
    case 'ㅛ': line(g,cx-2,y,cx-2,y+1); line(g,cx+2,y,cx+2,y+1); line(g,x0,y+2,x1,y+2); return y+2;
    case 'ㅜ': line(g,x0,y,x1,y); line(g,cx,y+1,cx,y+2); return y+2;
    case 'ㅠ': line(g,x0,y,x1,y); line(g,cx-2,y+1,cx-2,y+2); line(g,cx+2,y+1,cx+2,y+2); return y+2;
    case 'ㅡ': line(g,x0,y+1,x1,y+1); return y+1;
  }
}
export function compose(chr){
  const s=chr.charCodeAt(0)-0xAC00; const ci=Math.floor(s/588), vi=Math.floor((s%588)/28), ji=s%28;
  const c=CHO[ci], v=JUNG[vi], j=JONG[ji].trim(); const g=grid();
  if(V.includes(v)){
    const cw = {'ㅏ':8,'ㅑ':8,'ㅣ':8,'ㅓ':7,'ㅕ':7,'ㅐ':7,'ㅔ':6,'ㅖ':6}[v];
    if(!j){ cons(g,c,0,1,cw,9); vert(g,v,0,10); }
    else { cons(g,c,0,0,cw,6); vert(g,v,0,6); cons(g,j,1,7,8,5); }
  } else if(Hz.includes(v)){
    if(!j){ cons(g,c,2,0,8,6); horiz(g,v,7); }
    else { cons(g,c,2,0,8,4); horiz(g,v,4,0,11,5) ; cons(g,j,2,8,8,4); }
  } else { // 복합 모음
    const top = {'ㅘ':'ㅗ','ㅙ':'ㅗ','ㅚ':'ㅗ','ㅝ':'ㅜ','ㅞ':'ㅜ','ㅟ':'ㅜ','ㅢ':'ㅡ'}[v];
    const stem = {'ㅘ':'ㅏ','ㅙ':'ㅐ','ㅚ':'ㅣ','ㅝ':'ㅓ','ㅞ':'ㅔ','ㅟ':'ㅣ','ㅢ':'ㅣ'}[v];
    const sx = stem==='ㅓ'?11:10;
    if(!j){ cons(g,c,0,0,8,5); horiz(g,top,6,0,8,4); line(g,sx,0,sx,10); if(stem==='ㅏ') line(g,11,4,11,4); if(stem==='ㅓ') line(g,9,4,10,4); }
    else { cons(g,c,0,0,8,4); horiz(g,top,4,0,8,4); line(g,sx,0,sx,6); if(stem==='ㅏ') line(g,11,3,11,3); if(stem==='ㅓ') line(g,9,3,10,3); cons(g,j,1,8,9,4); }
  }
  return g.map(r=>r.map(b=>b?'#':'.').join(''));
}
const CHARS = '문제무한의수학계단방향오르기정답부활찬스아쉬워요움보통어려연습장지우확인포다시하처음으로네니모은';
const out = {};
for (const ch of [...new Set(CHARS)]) out[ch]=compose(ch);
if (process.argv[2]==='show') { for (const [k,v] of Object.entries(out)) console.log(k+'\n'+v.join('\n')+'\n'); }
let js='// 자동 생성: tools/gen-hangul.mjs (12x12 한글 도트 글자). 손으로 다듬어도 된다(크기 유지).\nexport const HANGUL = {\n';
for (const [k,v] of Object.entries(out)) js+=`  '${k}': [\n${v.map(r=>`    '${r}',`).join('\n')}\n  ],\n`;
js+='};\n';
writeFileSync(new URL('../js/hangul-data.js', import.meta.url), js);
