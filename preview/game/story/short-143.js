/* 바오로의 길 — "짧게 보기" (2026-12-26)
   읽고 넘기는 대사를 줄인다. 말씀(성경 인용)·선택·놀이·마음 나누기·탐색의 단서 줄은 그대로 두고,
   ① 속마음(괄호) 대사 ② 인용 없는 해설이 이어질 때 뒤 줄 ③ 같은 사람이 잇달아 하는 말의 뒤 줄
   ④ 탐색 장소에서 단서와 상관없는 앞뒤 줄 을 뺀다. 원래 데이터는 건드리지 않고, 장을 열 때 사본을 줄여 쓴다. */
(function (root) {
  const isLine = (x) => Array.isArray(x) && x.length >= 2 && typeof x[0] === 'string' && typeof x[1] === 'string' && !/^\d/.test(x[0]) && !/^(stand|arms|sit|kneel|lie|pray|bound|point|back)$/.test(x[1]);
  const cite = (t) => /\([^()]*\d+\s*,\s*\d+[^()]*\)/.test(t);
  const inner = (s, t) => s === 'me' && /^\(.*\)$/.test(t.trim());
  const PASS = (o) => o && typeof o === 'object' && !Array.isArray(o) && (o.pose || o.fx || o.add || o.quake || o.drop || o.armor || o.emo || o.move || o.face);
  const EVENT = (o) => o && typeof o === 'object' && !Array.isArray(o) && (o.choice || o.day || o.talk || o.verse || o.play || o.if || o.inc || o.set || o.end || o.goto);
  const KEY = (t) => String(t).replace(/\s+/g, '').slice(0, 18);
  let EDIT = {};
  /* 손질표 첫머리는 짧게 써도 됨: 18자 그대로 맞는 것 먼저, 없으면 첫머리로 시작하는 대사 */
  const NORM = (t) => String(t).replace(/\s+/g, '');
  const editOf = (t) => { const k = KEY(t); if (k in EDIT) return EDIT[k]; const n = NORM(t); for (const p in EDIT) if (p.length < 18 && n.startsWith(p)) return EDIT[p]; return undefined; };
  function trimFlow(arr, kind, top) {
    const lines = []; arr.forEach((x, i) => { if (isLine(x)) lines.push(i); });
    const drop = new Set();
    if (lines.length >= 2) lines.forEach((i, j) => {   /* 대사가 한 줄뿐인 흐름도 손질표는 적용 */
      const [s, t] = arr[i]; let q = i + 1; while (arr[q] && PASS(arr[q])) q++;
      const lead = EVENT(arr[q]) || q >= arr.length;           // 선택·놀이·말씀 카드 바로 앞 줄(또는 흐름의 끝)은 남김
      const p = j > 0 ? arr[lines[j - 1]] : null, prevAdj = j > 0 && lines[j - 1] >= i - 1 - (PASS(arr[i - 1]) ? 1 : 0);
      if (cite(t) || lead) return;
      if (inner(s, t)) { drop.add(i); return; }                 // ① 속마음
      if (kind === 'spot') { if (j !== 0) drop.add(i); return; } // ④ 탐색: 첫 줄 + 단서 줄만
      if (s === 'n' && p && p[0] === 'n' && prevAdj) { drop.add(i); return; }   // ② 해설 연속
      if (p && p[0] === s && prevAdj && s !== 'voice') { drop.add(i); return; } // ③ 같은 사람 연속
    });
    /* 손질표: 같은 첫머리 글이면 바꾸거나(문자열) 뺀다(null) */
    const out = arr.map((x, i) => { if (!isLine(x)) return x; const e = editOf(x[1]); if (e === null) return null; if (typeof e === 'string') { const y = x.slice(); y[1] = e; return drop.has(i) ? null : y; } return drop.has(i) ? null : x; });
    return top ? out.map((x) => (x === null ? { nop: 1 } : x)) : out.filter((x) => x !== null);
  }
  function walk(o, kind, top) {
    if (Array.isArray(o)) { const a = o.some(isLine) ? trimFlow(o, kind, top) : o; for (let i = 0; i < a.length; i++) if (!isLine(a[i])) a[i] = walk(a[i], kind); return a; }
    if (!o || typeof o !== 'object') return o;
    for (const k in o) { const v = o[k]; if (k === 'steps') o[k] = walk(v, 'spot'); else if (k === 'o' || k === 'win' || k === 'lose' || k === 'rounds' || k === 'cards') continue; else if (v && typeof v === 'object') o[k] = walk(v, kind); }
    return o;
  }
  /* 하루 탐색 한 번 덜: 움직임 acts-1, 목표 need-1(최소 1), 안내 글의 숫자도 맞춤. 첫 화면 배지(shell.js)도 같은 기준을 쓴다 */
  function dayShort(D0) { const D = Object.assign({}, D0); if (!(D.acts > 1)) return D; const A0 = D.acts, N0 = D.need; D.acts -= 1; D.need = Math.max(1, Math.min(N0 - 1, D.acts)); const W = ['', '한', '두', '세', '네', '다섯'];
    const fix = (t, a, b) => (typeof t === 'string' && W[a] && W[b] ? t.replace(new RegExp(W[a] + '\\s?(명|가지|곳|사람|번|군데|분)', 'g'), W[b] + ' $1').replace(new RegExp('(^|[^0-9])' + a + '\\s?(명|가지|곳|사람|번)', 'g'), '$1' + b + ' $2') : t);
    D.goal = fix(D.goal, N0, D.need); D.intro = fix(D.intro, A0, D.acts); return D; }
  /* 구조 줄이기 (신부님 선택 2026-12-26): 하루 탐색 한 번 덜 · 말씀 카드 3장 → 2장(가운데 장은 대사에 이미 나오므로 수첩에만 담기) */
  function structure(seq, id) {
    const vi = []; seq.forEach((x, i) => { if (x && !Array.isArray(x) && typeof x === 'object' && x.verse) vi.push(i); });
    const core = ((root.PAUL_CORE || {})[id] || {}).k;
    if (core && vi.some((i) => seq[i].verse === core)) { vi.forEach((i) => { if (seq[i].verse !== core) seq[i] = { nop: 1 }; }); } /* 핵심 말씀 하나만 카드로 */
    else if (vi.length >= 3) { const m = vi[Math.floor(vi.length / 2)]; seq[m] = { verseQuiet: seq[m].verse }; }
    /* 마음 나누기: 한 마디만(가장 중요한 첫 질문) */
    const talks = (o) => { if (Array.isArray(o)) return o.forEach(talks); if (!o || typeof o !== 'object') return; if (o.talk && Array.isArray(o.talk.rounds) && o.talk.rounds.length > 1) { o.talk.rounds = o.talk.rounds.slice(0, 1); o.talk.need = Math.min(o.talk.need || 3, 2); delete o.talk.adj; } for (const k in o) if (k !== 'talk' && typeof o[k] === 'object') talks(o[k]); };
    talks(seq);
    const days = (o) => { if (Array.isArray(o)) return o.forEach(days); if (!o || typeof o !== 'object') return; if (o.day && o.day.acts > 1) Object.assign(o.day, dayShort(o.day)); for (const k in o) if (k !== 'day') days(o[k]); };
    days(seq); return seq;
  }
  function shorten(C, id) { EDIT = {}; for (const [k, v] of ((root.PAUL_SHORT_EDIT || {})[id] || [])) EDIT[KEY(k)] = v; const c = JSON.parse(JSON.stringify(C)); if (c.prologue) { const pd = (root.PAUL_SHORT_PROLOGUE || {})[id] || []; c.prologue = walk(c.prologue.filter((x, i) => !pd.includes(i)), 'main'); } c.seq = structure(walk(c.seq || [], 'main', true), id); return c; }
  /* 말씀 카드 해설: 마지막 한 문장(삶에 닿는 말)만 */
  function lastSentence(t) { if (!t) return t; const s = String(t).match(/[^.!?。]+[.!?。]+["”’)]*\s*/g); return s && s.length > 1 ? s[s.length - 1].trim() : t; }
  const api = { shorten, lastSentence, isLine, dayShort };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PaulShort = api;
  root.PAUL_SHORT_EDIT = root.PAUL_SHORT_EDIT || {};
})(typeof window !== 'undefined' ? window : this);
