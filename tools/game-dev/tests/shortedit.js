// 짧게 보기 손질표 점검: 각 손질 줄이 실제로 쓰이는지(첫머리가 맞는 대사가 있고, 자동 빼기에 묻히지 않는지)
// 사용: node /tmp/shortedit.js [원본 폴더=/home/claude/journey]
const fs = require('fs'), vm = require('vm');
const D = process.argv[2] || '/home/claude/journey';
const ctx = { window: {}, console }; ctx.window.window = ctx.window; vm.createContext(ctx);
const src = fs.readFileSync(D + '/story/chapters.js', 'utf8') + '\n;window.__S=STORY;';
vm.runInContext(src, ctx);
vm.runInContext('var window=this.window;' + fs.readFileSync(D + '/story/short-edit.js', 'utf8'), ctx);
const S = ctx.window.__S, E = ctx.window.PAUL_SHORT_EDIT;
vm.runInContext('var window=this.window;' + fs.readFileSync(D + '/story/short.js', 'utf8'), ctx);
const P = ctx.window.PaulShort; const W = ctx.window;
let bad = 0, total = 0;
const KEY = (t) => String(t).replace(/\s+/g, '').slice(0, 18);
// 원본에서 대사 줄 모두 모으기 (어디에 있든)
function allLines(o, out) { if (Array.isArray(o)) { if (P.isLine(o)) out.push(o[1]); else o.forEach((x) => allLines(x, out)); } else if (o && typeof o === 'object') for (const k in o) allLines(o[k], out); return out; }
for (const id of Object.keys(E)) {
  const C = S[id]; if (!C) { console.log('NOCH', id); bad++; continue; }
  const lines = allLines(C, []);
  const run = (edits) => { W.PAUL_SHORT_EDIT = { [id]: edits }; return JSON.stringify(P.shorten(C, id)); };
  const full = run(E[id]);
  E[id].forEach(([k, v], i) => {
    total++;
    const m = lines.filter((t) => KEY(t) === KEY(k) || String(t).replace(/\s+/g, '').startsWith(KEY(k)));
    const without = run(E[id].filter((_, j) => j !== i));
    let why = '';
    if (!m.length) why = '맞는 대사 없음';
    else if (without === full && !(v === null && !m.some((t) => without.includes(JSON.stringify(t))))) why = '효과 없음(손질 안 되는 곳)';
    if (typeof v === 'string' && m.length) { const c0 = /\(\D*\d+\s*,\s*\d+/.test(m[0]); const c1 = /\(\D*\d+\s*,\s*\d+/.test(v); if (c0 && !c1) why += (why ? ' / ' : '') + '성경 출처 빠짐'; }
    if (m.length > 1) why += (why ? ' / ' : '') + '첫머리 같은 대사 ' + m.length + '줄';
    if (why) { bad++; console.log('BAD', id, i, JSON.stringify(k.slice(0, 30)), '→', why); }
  });
}
console.log('TOTAL', total, 'TOTAL_BAD', bad);
