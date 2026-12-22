/* 바오로의 길 — 안티오키아 귀환 편 (엔진 + 이야기) */
{
const $ = (id) => document.getElementById(id);
const cv = $('cv'), ctx = cv.getContext('2d'), wrap = $('wrap');
const D = [[0, 1], [-1, 0], [1, 0], [0, -1]]; // 0 아래 1 왼쪽 2 오른쪽 3 위
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
const CFG = DATA.CFG;
const SAVE = CFG.save;
const EPISODE = 'return';

/* ---------- 장면 데이터 (장면 표 4-1 ~ 4-4) ---------- */
const SC = {
  '4-1': { type: '이야기', text: '아탈리아에서 탄 배가 오론테스 강 나루에 닿았다. 짐꾼이 발을 헛디뎌 화물 항아리가 선창 끝으로 굴러가고, 바오로는 지친 얼굴로 뱃전에 기대 서 있다.', ch: [['짐꾼을 도와 굴러가는 항아리를 붙잡는다', '체력 -1 공동체 +1'], ['먼저 달려가 모임의 집에 도착 소식을 알린다', '공동체 +2 체력 -1'], ['바오로의 짐을 대신 지고 함께 천천히 걷는다', '믿음 +1 체력 +1']], bible: '거기에서 배를 타고 안티오키아로 갔다. 바로 그곳에서 그들은 선교 활동을 위하여 하느님의 은총에 맡겨졌었는데, 이제 그들이 그 일을 완수한 것이다.', cite: '사도 14,26' },
  '4-2': { type: '도시 미션', text: '헤로데 영주와 함께 자란 마나엔이 자줏빛 겉옷 자락을 여미며 묻는다. “궁에서 자란 내 눈에는 고생만 하고 돌아온 것 같구려. 그 먼 길에서, 무엇을 얻었소?”', ch: [['“사람들의 얼굴을 얻었소.” 형제들 이야기를 한다', '공동체 +2'], ['“우리는 심부름꾼이었소. 하느님께서 하셨소.”', '믿음 +2'], ['“솔직히 아직 모르겠소. 그래도 다시 가고 싶소.”', '믿음 +1 공동체 +1']], bible: '안티오키아 교회에는 예언자들과 교사들이 있었는데, 그들은 바르나바, 니게르라고 하는 시메온, 키레네 사람 루키오스, 헤로데 영주의 어린 시절 친구 마나엔, 그리고 사울이었다.', cite: '사도 13,1' },
  '4-3': { type: '이야기', text: '등잔을 든 온 교회가 광장을 가득 메웠다. 바오로가 보고를 마치고 돌아본다. “{n}, 당신도 한 가지만 전해 주시오. 무엇을 이야기하겠소?”', ch: [['리스트라 — 태어날 때부터 걷지 못하던 사람이 일어섰다', '믿음 +1'], ['데르베 — 쉽게 마음을 연 도시, 새 친구들', '공동체 +1'], ['안티오키아 — 숨었던 제자가 돌아오고 원로가 섰다', '믿음 +1 공동체 +1']], bible: '그들은 도착하자마자 교회 신자들을 불러, 하느님께서 자기들과 함께 해 주신 모든 일과 또 다른 민족들에게 믿음의 문을 열어 주신 것을 보고하였다.', cite: '사도 14,27' },
  '4-4': { type: '끊는 지점', text: '며칠 뒤 아침. 바오로는 공방에서 천막을 깁고, 분수 옆 아이들은 이야기를 더 해 달라 조르고, 나루에는 고향 가는 배가 닻을 올린다. 나는 어디에 있을까?', ch: [['바오로 곁에서 천막 일을 돕는다', '믿음 +1 체력 +1'], ['고향 가는 배를 타고 이야기를 전하러 간다', '공동체 +2'], ['모임의 집에 남아 아이들을 가르친다', '믿음 +1 공동체 +1']], bible: '그리고 제자들과 함께 오래 머물렀다.', cite: '사도 14,28' }
};
const CARDS = {
  '4-1': { title: '은총에 맡겨졌던 곳', cite: '사도 14,26', sum: '바오로와 바르나바는 처음 떠났던 그곳으로 돌아왔다. 그들의 일은 처음부터 하느님의 은총에 맡겨져 있었다.', pray: '주님, 제 모든 길을 당신 은총에 맡겨 드립니다.' },
  '4-2': { title: '따로 세워진 사람들', cite: '사도 13,2-3', sum: '성령께서 “바르나바와 사울을 따로 세워 내가 맡긴 일을 하게 하여라” 하셨다. 교회는 단식하며 기도하고 그들에게 안수하여 떠나보냈다.', pray: '주님, 저를 부르신 일을 기쁘게 하게 하소서.' },
  'christian': { title: '숨은 카드 · 그리스도인이라는 이름', cite: '사도 11,26', sum: '제자들이 안티오키아에서 처음으로 그리스도인이라고 불리게 되었다.', pray: '주님, 제 이름이 당신을 닮게 하소서.' },
  'meal4': { title: '함께 사는 기쁨', cite: '시편 133,1', sum: '보라, 얼마나 좋고 얼마나 즐거운가, 형제들이 함께 사는 것!', pray: '주님, 오늘 함께 먹은 이들을 지켜 주소서.' },
  '4-3': { title: '믿음의 문', cite: '사도 14,27', sum: '하느님께서는 사도들과 함께 일하셨고, 다른 민족들에게도 믿음의 문을 활짝 열어 주셨다.', pray: '주님, 제 마음의 문도 열어 주소서. 그리고 누군가에게 열린 문이 되게 하소서.' },
  '4-4': { title: '오랫동안 함께', cite: '사도 14,28', sum: '먼 길을 다녀온 사도들은 제자들과 함께 오랫동안 머물며 쉬고, 가르치고, 다음 길을 기다렸다.', pray: '주님, 머무는 시간도 당신의 길임을 알게 하소서.' }
};
CARDS.flock = { title: '숨은 카드 · 제 손으로 일하며', cite: '사도 20,34-35', sum: '나는 이 두 손으로 일하여 나와 내 일행에게 필요한 것을 마련하였습니다. 주는 것이 받는 것보다 더 행복하다.', pray: '주님, 제 손의 수고가 누군가의 쉼이 되게 하소서.' };
CARDS.people = { title: '숨은 카드 · 형제애로 서로 아끼십시오', cite: '로마 12,10', sum: '형제애로 서로 깊이 아끼고, 존경하는 일에는 서로 먼저 하십시오.', pray: '주님, 오늘 만난 이들을 먼저 존중하게 하소서.' };
const CARD_TOTAL = Object.keys(CARDS).length;
const CARD_HINT = { christian: '숨은 카드 · 아이들의 이야기 퀴즈를 다 맞히면', flock: '숨은 카드 · 공방을 완성하면', people: '숨은 카드 · 안티오키아 사람을 모두 만나면', meal4: '환영 잔치 식탁을 차리면' };

/* ---------- 인물 ---------- */
const sp = ART.spec;
const SPEC = {
  me: sp({ skin: '#e2b48c', hair: '#3a2a1e', style: 'short', robe: '#a63a2a', robe2: '#7e2a1f', trim: '#d9b45a', belt: '#5a3b22', pack: true }),
  meW: sp({ skin: '#e2b48c', hair: '#3a2a1e', style: 'short', robe: '#a63a2a', robe2: '#7e2a1f', trim: '#d9b45a', belt: '#5a3b22', pack: true, head: 'wreath' }),
  paul: sp({ skin: '#d9a57c', hair: '#2e241c', style: 'bald', beard: '#3a2d22', robe: '#8a6a45', robe2: '#6a4f33', trim: '#efe4cf', belt: '#4a3523', mantle: '#e8dcc2' }),
  saul: sp({ skin: '#d9a57c', hair: '#2e241c', style: 'short', beard: '#2e241c', robe: '#5a5070', robe2: '#443c58', trim: '#c9a14e', belt: '#4a3523' }),
  barn: sp({ skin: '#e0ae86', hair: '#6b5a4a', style: 'curly', beard: '#6b5a4a', robe: '#3f5f8a', robe2: '#2f4868', trim: '#d9cfb8', belt: '#4a3523', tall: true }),
  simeon: sp({ skin: '#7a4a2e', hair: '#e2ddd3', style: 'short', beard: '#efe9df', robe: '#efe4cf', robe2: '#cfc3a6', trim: '#a8423a', belt: '#5a3b22', mantle: '#c49a62' }),
  lucius: sp({ skin: '#b07a52', hair: '#2a1d14', style: 'curly', beard: '#2a1d14', robe: '#3f7f8a', robe2: '#2f626c', trim: '#efe4cf', belt: '#5a3b22' }),
  manaen: sp({ skin: '#e0ae86', hair: '#5a4632', style: 'short', beard: '#5a4632', robe: '#efe4cf', robe2: '#d9cfb8', trim: '#c9a14e', belt: '#c9a14e', mantle: '#6a2a7a', tall: true }),
  sailor: sp({ skin: '#b98258', hair: '#2a1d14', style: 'short', beard: '#2a1d14', robe: '#d9cfb8', robe2: '#b9ae96', trim: '#3f5f8a', belt: '#3f5f8a', head: 'hat' }),
  fishwife: sp({ skin: '#d29a6f', hair: '#2a1d14', style: 'scarf', scarf: '#3f6f8a', robe: '#c08a3e', robe2: '#9a6a28', trim: '#efe4cf' }),
  kid3: sp({ skin: '#c98f63', hair: '#2a1d14', style: 'curly', robe: '#e2c070', robe2: '#c4a050', trim: '#a8423a', child: true }),
  kid4: sp({ skin: '#d9a57c', hair: '#3a2a1e', style: 'long', robe: '#c45a7a', robe2: '#a0405e', trim: '#efe4cf', child: true }),
  roper: sp({ skin: '#d29a6f', hair: '#d6d0c6', style: 'bald', beard: '#d6d0c6', robe: '#8a7a5a', robe2: '#6a5c40', trim: '#d9cfb8', belt: '#5a3b22' }),
  porter: sp({ skin: '#a8724a', hair: '#2a1d14', style: 'short', robe: '#a8844f', robe2: '#8a6a45', trim: '#5a3b22', belt: '#3a2a1e', tall: true }),
  toll: sp({ skin: '#e0ae86', hair: '#3a2a1e', style: 'short', robe: '#6a7fa0', robe2: '#4f6382', trim: '#c9a14e', belt: '#4a3523', head: 'hat' }),
  man: sp({ skin: '#d29a6f', hair: '#2a2018', style: 'short', robe: '#b07a3a', robe2: '#8a5c28', trim: '#efe4cf', belt: '#5a3b22' }),
  man2: sp({ skin: '#e0ae86', hair: '#4a3626', style: 'curly', beard: '#4a3626', robe: '#6a7fa0', robe2: '#4f6382', trim: '#efe4cf' }),
  wom: sp({ skin: '#e6b996', hair: '#2a2018', style: 'scarf', scarf: '#b4553a', robe: '#d9c38f', robe2: '#b9a26e', trim: '#8a5a7a' }),
  old: sp({ skin: '#dcae8a', hair: '#d6d0c6', style: 'bald', beard: '#e2ddd3', robe: '#6f7d5a', robe2: '#56623f', trim: '#d9cfb8', belt: '#4a3523' }),
  goat: sp({ goat: true }), sheep: sp({ sheep: true })
};
/* ---------- 나의 캐릭터 ---------- */
const ORIGIN = { sol: ['퇴역 군인', '몸이 단단해 위기에서 덜 다쳐요. 막아서는 선택에 강해요.', { hp: 5, faith: 4, com: 3 }], mer: ['떠돌이 상인', '리카오니아 말을 조금 알아듣고, 부탁을 들어주면 더 많이 얻어요.', { hp: 4, faith: 4, com: 4 }], med: ['길 위의 의원', '다친 사람을 돌보는 선택이 더 큰 힘이 돼요.', { hp: 4, faith: 5, com: 3 }] };
const NAMES = { m: ['가이오스', '아리스타르코스', '세쿤두스', '루포스'], f: ['유니아', '리디아', '다마리스', '페르시스'] };
const SKIN = ['#f0c6a0', '#e2b48c', '#c98f63', '#8f5f3e'];
const HAIRC = ['#2a1d14', '#5a3b22', '#8a5a2e', '#b9b2a6'];
const ROBE = ['#a63a2a', '#3f6f8a', '#5d7c3a', '#8a5a7a', '#c08a3e'];
const STYLES = { m: [['short', '짧은 머리'], ['curly', '곱슬머리'], ['bald', '민머리']], f: [['long', '긴 머리'], ['scarf', '머릿수건'], ['curly', '곱슬머리']] };
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0')).join(''); }
const defaultMe = () => ({ name: '가이오스', g: 'm', o: 'sol', skin: SKIN[1], hc: HAIRC[0], st: 'short', beard: false, robe: ROBE[0] });
function meSpec(m, extra = {}) { return sp(Object.assign({ skin: m.skin, hair: m.hc, style: m.st, scarf: shade(m.robe, 1.3), beard: m.g === 'm' && m.beard ? m.hc : null, robe: m.robe, robe2: shade(m.robe, .76), trim: '#d9b45a', belt: '#5a3b22', pack: true }, extra)); }

/* ---------- 상태 ---------- */
let gs = null;
const freshGS = () => ({ step: 'arrive', hp: 4, faith: 5, com: 3, cards: [], f: {}, side: {}, disc: {}, met: {}, q: { bundle: 0, kids: 0 }, bN: 0, pan: {}, time: 0, tut: 0, pos: null, done: false, tips: {}, aff: {}, hs: {}, seen: {}, talked: {}, mat: { hair: 0, thread: 0, leather: 0 }, ws: 0, wsStars: [], ng: 0, inv: {}, picked: {}, gifted: {}, traded: {}, letters: [], wear: {}, deco: [null, null, null, null], museum: {} });
function norm(g) { const f = freshGS(); for (const k of Object.keys(f)) if (g[k] === undefined) g[k] = f[k]; g.mat = Object.assign({ hair: 0, thread: 0, leather: 0 }, g.mat); return g; }
const META_K = 'paul-lystra-rpg-v1-meta';
const meta = () => { try { return Object.assign({ clears: 0, titles: {} }, JSON.parse(localStorage.getItem(META_K) || '{}')); } catch (e) { return { clears: 0, titles: {} }; } };
const saveMeta = (m) => { try { localStorage.setItem(META_K, JSON.stringify(m)); } catch (e) {} };

/* ---------- 개체 ---------- */
const ents = [];
const E = {};
function ent(id, name, spec, x, y, dir = 0, o = {}) {
  const e = Object.assign({ id, name, sp: spec, x, y, fx: x, fy: y, px: x * T, py: y * T, dir, t: 1, moving: false, speed: 3.2, anim: 0, path: [], vis: true, ghost: false, lying: false, jump: 0, wander: null, wt: rnd(1, 3), mark: false, bub: null, onArrive: null, seed: Math.random() * 3 }, o);
  ents.push(e); E[id] = e; return e;
}
function place(e, x, y, dir) { e.x = e.fx = x; e.y = e.fy = y; e.px = x * T; e.py = y * T; e.moving = false; e.t = 1; e.path = []; if (dir !== undefined) e.dir = dir; e.onArrive && e.onArrive(); e.onArrive = null; }
const P0 = ent('me', '나', SPEC.me, 17, 29, 3, { speed: 5 });
function buildMe() { const m = (gs && gs.me) || defaultMe(); if (gs && !gs.me) gs.me = m; const wx = {}; if (gs && gs.wear) for (const k of Object.values(gs.wear)) if (k && DATA.WEAR_SPEC[k]) Object.assign(wx, DATA.WEAR_SPEC[k]); SPEC.me = meSpec(m, wx); SPEC.meW = meSpec(m, Object.assign({}, wx, { head: 'wreath' })); P0.sp = SPEC.me; P0.name = m.name; }
const myName = () => (gs && gs.me ? gs.me.name : '나');
const honor = () => (gs && gs.me ? gs.me.name + (gs.me.g === 'f' ? ' 자매' : ' 형제') : '');
const org = () => (gs && gs.me ? gs.me.o : 'sol');
const fill = (t) => t.replace(/\{n\}/g, myName()).replace(/\{h\}/g, honor()).replace(/\{o\}/g, ORIGIN[org()][0]);
ent('paul', '바오로', SPEC.paul, 18, 27, 3);
ent('barn', '바르나바', SPEC.barn, 17, 28, 3);
ent('simeon', '니게르라는 시메온', SPEC.simeon, 25, 15, 0);
ent('lucius', '키레네 사람 루키오스', SPEC.lucius, 22, 12, 0, { wander: [19, 11, 23, 13] });
ent('manaen', '마나엔', SPEC.manaen, 8, 15, 0);
ent('sailor', '뱃사람', SPEC.sailor, 22, 25, 0);
ent('fishwife', '생선 장수', SPEC.fishwife, 21, 13, 0);
ent('kid3', '아이 루포', SPEC.kid3, 19, 11, 0);
ent('kid4', '아이 로데', SPEC.kid4, 18, 10, 1);
ent('roper', '밧줄 꼬는 노인', SPEC.roper, 5, 23, 0);
ent('porter', '짐꾼', SPEC.porter, 30, 25, 0, { wander: [26, 25, 32, 26] });
ent('toll', '나루 세관원', SPEC.toll, 13, 25, 0);
ent('c1', '제자', SPEC.man2, 23, 15, 0, { vis: false });
ent('c2', '제자', SPEC.wom, 27, 15, 0, { vis: false });
ent('c3', '제자', SPEC.man, 22, 15, 0, { vis: false });
ent('c4', '제자', SPEC.old, 28, 15, 0, { vis: false });
/* ---------- 충돌·경로 ---------- */
const inMap = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH;
const solidAt = (x, y) => !inMap(x, y) || ART.solid[y * MW + x] === 1;
function entAt(x, y, except) { for (const o of ents) { if (o === except || !o.vis) continue; if ((o.x === x && o.y === y) || (o.moving && o.fx === x && o.fy === y)) return o; } return null; }
function blocked(x, y, e) { if (solidAt(x, y)) return true; if (e.ghost) return false; const o = entAt(x, y, e); return !!(o && !o.ghost); }
function bfs(sx, sy, tx, ty, e, adj) {
  const key = (x, y) => y * MW + x, prev = new Int32Array(MW * MH).fill(-2); prev[key(sx, sy)] = -1;
  const q = [[sx, sy]];
  const goal = (x, y) => adj ? Math.abs(x - tx) + Math.abs(y - ty) === 1 : x === tx && y === ty;
  while (q.length) {
    const [x, y] = q.shift();
    if (goal(x, y)) { const path = []; let k = key(x, y); while (prev[k] !== -1) { path.unshift([k % MW, Math.floor(k / MW)]); k = prev[k]; } return path; }
    for (const [dx, dy] of D) { const nx = x + dx, ny = y + dy; if (!inMap(nx, ny) || prev[key(nx, ny)] !== -2) continue; if (solidAt(nx, ny)) continue; /* 주인공 길찾기는 사람을 장애물로 보지 않음 (만나면 비켜 줌) */ prev[key(nx, ny)] = key(x, y); q.push([nx, ny]); }
  }
  return null;
}
function tryStep(e, dir) {
  e.dir = dir; const [dx, dy] = D[dir], nx = e.x + dx, ny = e.y + dy;
  if (e === P0 && !solidAt(nx, ny) && inMap(nx, ny)) { const o = entAt(nx, ny, e); if (o && !o.ghost && !o.moving && !(o.path && o.path.length)) { /* 길을 막은 사람은 자리를 바꿔 비켜 준다 */ o.x = o.fx = e.x; o.y = o.fy = e.y; o.px = o.x * T; o.py = o.y * T; o.t = 1; o.paused = 2.5; o.dir = 3 - dir; } }
  if (blocked(nx, ny, e)) return false;
  e.fx = e.x; e.fy = e.y; e.x = nx; e.y = ny; e.t = 0; e.moving = true;
  if (e === P0) {
    P0.steps = (P0.steps || 0) + 1; const c = ART.ter[e.fy][e.fx];
    if ((c === '=' || c === 'p') && P0.steps % 2 && !RM.matches) dust(e.fx * T + 8, e.fy * T + 15, 2, '#d2b37c');
    checkPick(nx, ny);
    if (c === '.' && !RM.matches) for (let i = 0; i < 3; i++) fx.parts.push({ k: 'blade', x: e.fx * T + 4 + rnd(0, 8), y: e.fy * T + 14, vx: rnd(-10, 10), vy: rnd(-22, -10), t: 0, d: rnd(.35, .6), col: ['#83ad56', '#a2c26a', '#5a8642'][i] });
    if (gs && gs.tut === 1 && P0.steps >= 5) { gs.tut = 2; if (tipT > 0 && gs.tips.move) hideTip(); }
  }
  return true;
}
function walkTo(e, x, y, o = {}) {
  return new Promise((res) => {
    const g0 = e.ghost, s0 = e.speed;
    if (o.ghost !== undefined) e.ghost = o.ghost;
    if (o.speed) e.speed = o.speed;
    const path = bfs(e.x, e.y, x, y, Object.assign({}, e, { ghost: true }), false);
    if (!path) { place(e, x, y); return res(); }
    e.path = path; e.stuck = 0;
    e.onArrive = () => { if (o.face !== undefined) e.dir = o.face; e.ghost = g0; e.speed = s0; res(); };
    if (!path.length) { const f = e.onArrive; e.onArrive = null; f(); }
  });
}
const dirTo = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y; return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0); };
const face = (a, b) => { a.dir = dirTo(a, b); };
const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

/* ---------- 입력 ---------- */
let held = -1, keyHeld = [], tapPath = null, tapTarget = null;
const keyMap = { ArrowDown: 0, ArrowLeft: 1, ArrowRight: 2, ArrowUp: 3, s: 0, a: 1, d: 2, w: 3, S: 0, A: 1, D: 2, W: 3 };
addEventListener('keydown', (ev) => {
  if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA')) return;
  if (ev.key in keyMap) { const d = keyMap[ev.key]; if (!keyHeld.includes(d)) keyHeld.push(d); tapPath = null; ev.preventDefault(); }
  if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'z' || ev.key === 'Z') { ev.preventDefault(); if (!ev.repeat) actionPress(); }
});
addEventListener('keyup', (ev) => { if (ev.key in keyMap) keyHeld = keyHeld.filter((d) => d !== keyMap[ev.key]); });
addEventListener('blur', () => { keyHeld = []; held = -1; });
document.querySelectorAll('#dpad button').forEach((b) => {
  const d = +b.dataset.d;
  b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); b.setPointerCapture(ev.pointerId); held = d; tapPath = null; b.classList.add('on'); audioWake(); });
  const up = () => { if (held === d) held = -1; b.classList.remove('on'); };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
});
$('aBtn').addEventListener('pointerdown', (ev) => { ev.preventDefault(); audioWake(); actionPress(); });
let downAt = null;
cv.addEventListener('pointerdown', (ev) => { downAt = [ev.clientX, ev.clientY]; audioWake(); });
/* drag-joystick */ let dragD = -1;
cv.addEventListener('pointermove', (ev) => { if (!downAt || !ev.buttons) return; const dx = ev.clientX - downAt[0], dy = ev.clientY - downAt[1]; if (Math.hypot(dx, dy) < 16) return; if (!gs || busy() || dlg.classList.contains('show')) return; const d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 1) : (dy > 0 ? 0 : 3); held = d; tapPath = null; dragD = d; });
const dragUp = () => { if (dragD >= 0 && held === dragD) held = -1; dragD = -1; };
cv.addEventListener('pointerup', dragUp); cv.addEventListener('pointercancel', dragUp);
cv.addEventListener('pointerup', (ev) => {
  if (!downAt || Math.hypot(ev.clientX - downAt[0], ev.clientY - downAt[1]) > 12) return; downAt = null;
  if (!gs || (busy() && !view.action) || dlg.classList.contains('show')) return;
  const r = cv.getBoundingClientRect(), dpr = cv.width / r.width;
  const wx = ((ev.clientX - r.left) * dpr) / view.s + view.cx, wy = ((ev.clientY - r.top) * dpr) / view.s + view.cy;
  const tx = Math.floor(wx / T), ty = Math.floor(wy / T);
  const target = ents.find((o) => o !== P0 && o.vis && o.x === tx && o.y === ty) || ents.find((o) => o !== P0 && o.vis && o.x === tx && o.y === ty + 1);
  if (!view.action) fx.rings.push({ x: tx * T + 8, y: ty * T + 13, t: 0 });
  if (target && talkable(target) && !view.action) {
    if (dist(P0, target) === 1) { face(P0, target); interact(target); return; }
    const p = bfs(P0.x, P0.y, target.x, target.y, P0, true); if (p) { tapPath = p; tapTarget = target; } return;
  }
  if (!inMap(tx, ty) || solidAt(tx, ty)) { const f = ART.feat[tx + ',' + ty]; if (f && dist(P0, { x: tx, y: ty }) <= 1) { face(P0, { x: tx, y: ty }); examine(f); } else if (f) { const p = bfs(P0.x, P0.y, tx, ty, P0, true); if (p) { tapPath = p; tapTarget = { feat: f, x: tx, y: ty }; } } return; }
  const p = bfs(P0.x, P0.y, tx, ty, Object.assign({}, P0, { ghost: !!view.action }), false); if (p) { tapPath = p; tapTarget = null; if (view.action) fx.rings.push({ x: tx * T + 8, y: ty * T + 13, t: 0 }); }
});

/* ---------- 소리 ---------- */
const SET = Object.assign({ music: true, sfx: true, speed: 1, big: false, vib: true, help: false, tips: true }, (() => { try { return JSON.parse(localStorage.getItem(SAVE + '-set') || '{}'); } catch (e) { return {}; } })());
let AC = null, soundOn = SET.sfx;
function saveSet() { soundOn = SET.sfx; try { localStorage.setItem(SAVE + '-set', JSON.stringify(SET)); } catch (e) {} wrap.classList.toggle('big', !!SET.big); }
wrap.classList.toggle('big', !!SET.big);
const buzz = (p) => { if (!SET.vib) return; try { if (localStorage.getItem('paul-vib') === '0') return; } catch (e) {} try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
document.addEventListener('visibilitychange', () => { if (!AC) return; try { document.hidden ? AC.suspend() : (SET.sfx || SET.music) && AC.resume(); } catch (e) {} });
function audioWake() { if (!SET.sfx && !SET.music) return; try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } }
function tone(f, d = .05, type = 'square', v = .035, when = 0) {
  if (!soundOn || !AC) return;
  try { const t0 = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0 + d + .02); } catch (e) {}
}
const VOICE = { paul: 190, barn: 150, simeon: 170, lucius: 230, manaen: 260, sailor: 210, fishwife: 520, kid3: 880, kid4: 980, roper: 200, porter: 180, toll: 240, c1: 320, c2: 560, c3: 300, c4: 200 };
const voiceOf = (who) => (!who ? 0 : who === 'me' ? (gs && gs.me && gs.me.g === 'f' ? 610 : 330) : VOICE[who.id] || 420);
function voiceBlip(v) { if (!v) { tone(1500, .015, 'sine', .006); return; } tone(v * (1 + (Math.random() - .5) * .12), .04, v < 260 ? 'square' : 'triangle', v < 260 ? .016 : .03); }
const sfx = {
  blip: () => tone(560 + Math.random() * 60, .03, 'square', .018),
  pick: () => { tone(660, .06); tone(880, .08, 'square', .03, .06); },
  card: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, .16, 'triangle', .06, i * .1)); },
  thud: () => { tone(90, .12, 'sawtooth', .07); tone(60, .18, 'triangle', .08, .02); },
  moo: () => { tone(140, .35, 'sawtooth', .05); tone(110, .4, 'sawtooth', .04, .25); },
  ok: () => tone(880, .07, 'triangle', .05)
};
/* 배경음악: 리라 소리처럼 들리는 잔잔한 선율을 그때그때 만들어 냄 */
const MUS = { next: 0, idx: 5, bar: 0, mood: 'day' };
const SCALE = { day: [146.83, 164.81, 174.61, 196, 220, 246.94, 261.63, 293.66, 329.63, 349.23, 392], night: [146.83, 164.81, 174.61, 196, 220, 233.08, 261.63, 293.66, 329.63, 349.23, 392] };
function pluck(f, t, d, v, type = 'triangle') {
  try { const o = AC.createOscillator(), g = AC.createGain(), lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1700; o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(lp); lp.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .05); } catch (e) {}
}
function musicTick() {
  if (!AC || !SET.music || document.hidden || AC.state !== 'running') return;
  const now = AC.currentTime; if (MUS.next < now) MUS.next = now + .08;
  while (MUS.next < now + .35) {
    const m = MUS.mood, sc = SCALE[m === 'day' ? 'day' : 'night'], t = MUS.next, beat = m === 'tense' ? .4 : m === 'night' ? .85 : .6;
    MUS.bar++;
    if (MUS.bar % 8 === 1) pluck(MUS.bar % 16 === 1 || m === 'tense' ? 73.42 : 98, t, beat * 7, .03, 'sine');
    if (m === 'tense') { if (MUS.bar % 2) pluck(146.83, t, .3, .03); if (Math.random() < .3) pluck(sc[5 + (Math.random() * 3 | 0)], t, .5, .02); }
    else if (Math.random() < (m === 'night' ? .4 : .6)) {
      MUS.idx = Math.max(0, Math.min(sc.length - 1, MUS.idx + [-2, -1, -1, 1, 1, 2][Math.random() * 6 | 0]));
      pluck(sc[MUS.idx], t, 1.5, .026);
      if (Math.random() < .22) pluck(sc[Math.min(sc.length - 1, MUS.idx + 2)], t + beat / 2, 1.1, .016);
    }
    MUS.next += beat;
  }
}
const mood = (m) => { MUS.mood = m; };

/* ---------- 대화 UI ---------- */
const dlg = $('dlg'), dtext = $('dtext'), dch = $('dch'), dname = $('dname'), dtag = $('dtag'), dnext = $('dnext'), por = $('por');
let typing = null, dlgResolve = null, dlgMode = null;
function showDlg(who, text, opts = {}) {
  dlg.classList.add('show'); dch.innerHTML = ''; dnext.hidden = true;
  const isN = !who; dtext.className = isN ? 'narr' : '';
  dname.textContent = who ? (who === 'me' ? myName() : who.name) : (opts.title || ''); if (typeof ECON !== 'undefined' && ECON.nameTag) ECON.nameTag(who);
  por.style.display = who ? 'block' : 'none';
  if (who) { if (!(window.PFACE && who !== 'me' && who.id && PFACE(who.id, por))) { if (por.width !== 32) { por.width = 32; por.height = 32; } ART.face(who === 'me' ? P0.sp : who.sp, opts.ex || 'n', por); } por.classList.remove('shake'); if (opts.ex === 'surprise' || opts.ex === 'angry') { void por.offsetWidth; por.classList.add('shake'); } }
  if (opts.tag) { dtag.hidden = false; dtag.textContent = opts.tag; dtag.className = opts.tag === '끊는 지점' ? 'cut' : ''; } else dtag.hidden = true;
  dtext.textContent = '';
  typing = { full: text, i: 0, acc: 0, done: false, onDone: opts.onDone, voice: voiceOf(who) };
  if (RM.matches || SET.speed === 3) finishTyping();
}
function finishTyping() { if (!typing) return; dtext.textContent = typing.full; typing.done = true; const f = typing.onDone; typing.onDone = null; if (f) f(); else dnext.hidden = false; }
let lastClose = 0;
function hideDlg() { if (dlg.classList.contains('show')) lastClose = performance.now(); dlg.classList.remove('show'); typing = null; dlgMode = null; }
function autoEx(who, text) { if (!who || who === 'me') return 'n'; const t = text.trim(); if (/^…|…$/.test(t)) return 'sad'; if (/!/.test(t)) return 'joy'; return 'n'; }
function say(who, text, ex) {
  text = fill(text); ex = ex || autoEx(who, text);
  const pid = who && who.id ? pidOf(who.id) : null;
  if (gs && pid && PEOPLE[pid]) { gs.met = gs.met || {}; if (!gs.met[pid]) { gs.met[pid] = 1; affUp(pid, 1); } }
  return new Promise((res) => { dlgMode = 'say'; showDlg(who, text, { ex }); dlgResolve = () => { dlgResolve = null; res(); }; });
}
dlg.addEventListener('pointerup', (ev) => { if (ev.target.closest('button')) return; advance(); });
function advance() {
  if (!typing) return;
  if (!typing.done) { finishTyping(); return; }
  if (dlgMode === 'say' && dlgResolve) { sfx.ok(); const r = dlgResolve; r(); }
}
const shuffle = (a) => { const b = a.slice(); for (let k = b.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [b[k], b[j]] = [b[j], b[k]]; } return b; };
function choose(id) {
  const s = SC[id];
  return new Promise((res) => {
    dlgMode = 'choice';
    showDlg(null, fill(s.text), { tag: s.type, title: '선택', onDone: () => {
      const order = shuffle([0, 1, 2]);
      dch.innerHTML = ''; dch.dataset.done = '';
      for (const k of order) { const b = document.createElement('button'); b.className = 'ch'; b.textContent = s.ch[k][0]; b.onclick = () => { if (dch.dataset.done) return; dch.dataset.done = '1'; sfx.pick(); res(k); }; dch.appendChild(b); }
      const fb = dch.querySelector('button'); if (fb && !matchMedia('(pointer:coarse)').matches) fb.focus();
      tip('choice', '선택지 순서는 매번 섞여요. 정답을 찾기보다 ‘나라면?’ 하고 골라 보세요.', dlg);
    } });
  });
}
function parseCost(t) { const d = { hp: 0, faith: 0, com: 0 }; const re = /(체력|믿음|공동체)\s*([+-]\d+)/g; let m; while ((m = re.exec(t || ''))) { const k = m[1] === '체력' ? 'hp' : m[1] === '믿음' ? 'faith' : 'com'; d[k] += parseInt(m[2], 10); } return d; }
function apply(d) {
  const out = []; let rest = false;
  if (d.hp) { gs.hp = Math.min(5, gs.hp + d.hp); out.push(['체력', d.hp]); }
  if (d.faith) { gs.faith = Math.max(0, gs.faith + d.faith); out.push(['믿음', d.faith]); }
  if (d.com) { gs.com = Math.max(0, gs.com + d.com); out.push(['공동체', d.com]); }
  if (gs.hp <= 0) { gs.hp = 2; rest = true; }
  out.forEach(([n, v], i) => fx.texts.push({ x: P0.px + 8, y: P0.py - 8, text: `${n} ${v > 0 ? '+' : ''}${v}`, col: n === '체력' ? '#f0a07c' : n === '믿음' ? '#f0cf86' : '#a9d9bc', t: -i * .35, d: 1.6 }));
  if (out.some(([, v]) => v > 0)) spark(P0.px + 8, P0.py + 4, 10, '#f7d27a');
  hud(); return { out, rest };
}
function chipHtml(out) { return out.length ? out.map(([n, v]) => `<span>${n} ${v > 0 ? '+' : ''}${v}</span>`).join('') : '<span>변화 없음</span>'; }
function result(id, k, extra, mod = {}) {
  const s = SC[id]; let [txt, cost] = s.ch[k]; if (mod.txt) txt = mod.txt;
  const d = parseCost(cost); for (const key of ['hp', 'faith', 'com']) if (mod[key] !== undefined) d[key] = mod[key];
  const r = apply(d);
  const note = mod.note !== undefined ? mod.note : cost.includes('(') ? cost.slice(cost.indexOf('(') + 1, cost.lastIndexOf(')')) : '';
  if (extra) extra = fill(extra);
  return new Promise((res) => {
    dlgMode = 'result'; dlg.classList.add('show'); dtag.hidden = true; dnext.hidden = true; por.style.display = 'none';
    dname.textContent = '나의 선택'; dtext.className = ''; dtext.textContent = txt; typing = { done: true, full: txt };
    const box = document.createElement('div'); box.className = 'rcard';
    const chips = document.createElement('div'); chips.className = 'chips'; chips.innerHTML = chipHtml(r.out); if (note) { const n = document.createElement('span'); n.style.background = 'transparent'; n.style.fontWeight = '500'; n.textContent = note; chips.appendChild(n); }
    box.appendChild(chips);
    if (extra) { const p = document.createElement('div'); p.textContent = extra; box.appendChild(p); }
    if (r.rest) { const p = document.createElement('div'); p.textContent = '너무 지쳐 잠시 쓰러졌다가 정신을 차렸다. 체력이 2로 돌아왔다.'; box.appendChild(p); }
    const l = document.createElement('div'); l.className = 'lbl'; l.textContent = '성경에서는'; box.appendChild(l);
    const b2 = document.createElement('div'); b2.textContent = s.bible; box.appendChild(b2);
    const c = document.createElement('div'); c.className = 'cite'; c.textContent = s.cite; box.appendChild(c);
    dch.innerHTML = ''; dch.appendChild(box);
    const go = document.createElement('button'); go.className = 'go'; go.textContent = '계속'; go.onclick = () => { sfx.ok(); hideDlg(); res(); }; dch.appendChild(go);
  });
}

/* ---------- 겹창 ---------- */
const ovl = $('ovl'), ovlBox = $('ovlBox');
function overlay(build) { return new Promise((res) => { ovlBox.innerHTML = ''; build(ovlBox, (v) => { ovl.classList.remove('show'); res(v); }); ovl.classList.add('show'); const b = ovlBox.querySelector('button'); if (b && !matchMedia('(pointer:coarse)').matches) b.focus(); }); }
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
function cardOverlay(id) {
  if (gs.cards.includes(id)) return Promise.resolve();
  gs.cards.push(id); sfx.card(); const c = CARDS[id];
  return overlay((box, close) => {
    const top = el('div'); top.style.textAlign = 'center';
    top.appendChild(el('div', 'mut', `새 말씀 카드 · ${gs.cards.length} / ${CARD_TOTAL}`)).style.color = 'var(--gold)';
    top.appendChild(el('h2', '', '말씀 카드를 얻었습니다'));
    box.appendChild(top);
    const card = el('div', 'card'); card.appendChild(el('div', 'mut', c.title)).style.color = '#5b5f5c';
    card.appendChild(el('div', 'big', c.cite)); card.appendChild(el('p', '', c.sum));
    card.appendChild(el('p', '', '성경을 펴서 이 구절을 직접 읽어 보세요.')).style.cssText = 'font-size:13px;color:#5b5f5c';
    box.appendChild(card);
    const n = el('div', 'note'); n.appendChild(el('div', '', '오늘의 기도')).style.cssText = 'font-size:13px;font-weight:700;color:var(--gold)';
    n.appendChild(el('div', '', c.pray + ' 아멘.')).style.fontFamily = "'Noto Serif KR',serif"; box.appendChild(n);
    const b = el('button', 'btn', '기도 바치고 계속'); b.onclick = () => close(); box.appendChild(b);
  }).then(() => { if (gs.cards.length === 1) setTimeout(() => tip('menu', '얻은 말씀 카드는 수첩(☰)에서 다시 볼 수 있어요.', $('menuBtn')), 300); });
}
let toastT = 0;
const TQ = [];
const TOAST_SKIP = /^(체력|믿음|공동체)|마음이 통했다|편지가 왔어요|사람 도감|보따리에|공방 재료|오늘의 선물/;
function toast(t, sec = 2.6) { if (TOAST_SKIP.test(t)) return; TQ.push([t, sec]); if (toastT <= 0) nextToast(); }
function nextToast() { const it = TQ.shift(); if (!it) return; const n = $('toast'); n.textContent = it[0]; n.classList.remove('show'); void n.offsetWidth; n.classList.add('show'); toastT = it[1]; }
let banT = 0;
function banner(t, sub) { const b = $('banner'); b.firstChild.textContent = t; b.lastChild.textContent = sub || ''; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); banT = 2.8; }

/* ---------- HUD ---------- */
const OBJ = { arrive: '안티오키아 나루에 닿았다', meet: '성 안 모임의 집으로 가자', free: '사람들의 물음에 말씀으로 답하고, 광장의 바오로에게 가자', dawn: '어디에 머물지 정하자', end: '첫 선교 여행 끝' };
function hud() {
  if (!gs) return;
  $('rHp').textContent = '체력 ' + gs.hp; $('rFa').textContent = '믿음 ' + gs.faith; $('rCo').textContent = '공동체 ' + gs.com;
  $('objText').textContent = OBJ[gs.step] || '';
  ECON.hud();
}

/* ---------- 효과 ---------- */
const fx = { tint: [255, 255, 255], tintTo: [255, 255, 255], fade: 0, fadeTo: 0, shake: 0, flash: 0, white: 0, parts: [], texts: [], pillars: [], rings: [] };
const TINTS = { day: [255, 255, 255], dusk: [255, 196, 150], night: [118, 136, 178], dawn: [246, 214, 186] };
function setTint(n, instant) { fx.tintTo = TINTS[n].slice(); if (instant) fx.tint = TINTS[n].slice(); }
function fadeTo(v, ms = 700) { fx.fadeTo = v; fx.fadeSpd = 1000 / ms; return sleep(ms + 50); }
function bubble(e, text, sec = 2.4) { e.bub = { text, t: sec }; }
function hop(e) { e.jump = 1; }
function throwStone(from, to) {
  fx.parts.push({ k: 'stone', x0: from.px + 8, y0: from.py - 2, x1: to.px + 8 + rnd(-4, 4), y1: to.py + 4 + rnd(-3, 3), t: 0, d: rnd(.45, .7) });
}
function spark(x, y, n = 8, col = '#f7d27a') { if (RM.matches) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) fx.parts.push({ k: 'spark', x: x + rnd(-6, 6), y: y + rnd(-4, 4), vx: rnd(-14, 14), vy: rnd(-42, -12), t: 0, d: rnd(.6, 1.2), col, ph: rnd(0, 6) }); }
function petals(x, y, n = 12) { if (RM.matches) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) fx.parts.push({ k: 'petal', x: x + rnd(-16, 16), y: y + rnd(-20, -6), vx: rnd(-8, 8), vy: rnd(8, 18), t: 0, d: rnd(1.4, 2.4), ph: rnd(0, 6), col: ['#e0899a', '#c45a7a', '#86b555', '#f4ecdd'][i % 4] }); }
function pillar(x, y, col = [255, 220, 140], d = 2.4) { fx.pillars.push({ x, y, t: 0, d, col }); }
function dust(x, y, n = 6, col = '#d9cfb8') { for (let i = 0; i < n; i++) fx.parts.push({ k: 'dust', x, y, vx: rnd(-18, 18), vy: rnd(-26, -6), t: 0, d: rnd(.3, .6), col }); }

/* ---------- 상호작용 ---------- */
let scriptOn = false;
const busy = () => scriptOn || dlg.classList.contains('show') || ovl.classList.contains('show') || !gs || gs.done;
function run(fn) { if (scriptOn) return; scriptOn = true; held = -1; keyHeld = []; tapPath = null; aLabel(); Promise.resolve().then(fn).catch((e) => console.error(e)).finally(() => { scriptOn = false; P0.ghost = false; view.focus = null; view.cine = false; hideDlg(); save(); hud(); }); }
function frontTarget() {
  const [dx, dy] = D[P0.dir], fx1 = P0.x + dx, fy1 = P0.y + dy;
  let o = entAt(fx1, fy1, P0);
  if (o && talkable(o)) return o;
  const f = ART.feat[fx1 + ',' + fy1];
  if (f === 'stall') { o = entAt(fx1 + dx, fy1 + dy, P0); if (o && talkable(o)) return o; }
  if (f) return { feat: f };
  return null;
}
const GENERIC = /^(wall|tree|fence|rock|barley|wheat|temple|gate|khan)$/;
function nearbyTarget() { const ft = frontTarget(); if (ft && (!ft.feat || !GENERIC.test(ft.feat))) return ft; for (let d = 0; d < 4; d++) { const o = entAt(P0.x + D[d][0], P0.y + D[d][1], P0); if (o && talkable(o)) return o; } return ft; }
const talkable = (o) => o && o.vis && !!TALK[o.id] && !/^s\d$/.test(o.id);
function actionPress() {
  if (ovl.classList.contains('show')) return;
  if (dlg.classList.contains('show')) { const ae = document.activeElement; if (ae && ae.tagName === 'BUTTON' && dch.contains(ae)) { ae.click(); return; } advance(); return; }
  if (busy() || performance.now() - lastClose < 260) return;
  const t = nearbyTarget(); if (!t) return;
  if (t.feat) { examine(t.feat); return; }
  face(P0, t); interact(t);
}
function aLabel() {
  const a = $('aBtn');
  if (!gs || busy()) { a.classList.add('dim'); view.near = null; return; }
  const t = nearbyTarget(); view.near = t;
  a.classList.toggle('dim', !t); a.textContent = t ? (t.feat ? '살펴보기' : '말하기') : '말하기';
}
function interact(o) {
  if (o.wander) o.paused = 2;
  const prevDir = o.dir; if (!o.sp.ox && !o.lying && o.id !== 'crip' || (o.id === 'crip' && gs.f.healed)) face(o, P0);
  run(async () => {
    const pid = pidOf(o.id); gs.hs = gs.hs || {}; gs.talked = gs.talked || {};
    if (gs.step === 'free' && HEART3[pid] && (gs.aff[pid] || 0) >= 3 && !gs.hs[pid]) {
      gs.hs[pid] = 1; await say(o, HEART3[pid], 'joy'); affUp(pid, 1); apply({ com: 1 }); toast(`${PEOPLE[pid][0]}와(과) 마음이 통했다 ${heartStr(gs.aff[pid])}`, 3);
      const hg = DATA.HEART_GIFT[pid]; if (false) { await say(o, `이건 내 마음이오. ${IT[hg].n}, 받아 주시오.`, 'joy'); hideDlg(); invAdd(hg); } letter(pid);
    } else {
      const opts = talkOpts(pid); let sel = 'talk';
      if (opts.length > 1) { const i = await pick2(o, opts.map((x) => x[1])); sel = opts[i][0]; }
      if (sel === 'gift') await giftFlow(o, pid);
      else if (sel === 'trade') await barter();
      else if (sel.startsWith('econ:')) await ECON.act(sel, o, pid);
      else if (sel === 'museum') await museumFlow();
      else if (await ECON.talk(o, pid)) {}
      else await TALK[o.id](o);
      const tk = gs.step + ':' + pid; if (PEOPLE[pid] && gs.met[pid] && !gs.talked[tk] && gs.step !== 'arrive') { gs.talked[tk] = 1; if (Object.keys(gs.talked).filter((k) => k.endsWith(':' + pid)).length > 1) affUp(pid, 1); }
    }
    if (o.wander) o.dir = prevDir;
    if (Object.keys(PEOPLE).every((k) => gs.met[k]) && !gs.cards.includes('people')) { hideDlg(); toast('사람 도감을 모두 채웠어요!', 3); await cardOverlay('people'); }
  });
}
const LOOK = {
  wall: ['시리아의 큰 도시 안티오키아의 성벽. 로마 제국에서 세 번째로 큰 도시라고 한다.', '성벽 돌 틈에 그리스어 낙서가 있다. “여기 다녀감.”', { sol: '이 성벽은 동방 군단의 본거지답게 튼튼하다.', mer: '세상의 물건이 다 모이는 도시. 장사꾼에게는 꿈의 도시다.', med: '성벽 그늘에 약초가 자란다. 이 도시엔 의원도 많겠다.' }],
  gate: ['성문 기둥에 시리아 총독의 이름이 새겨져 있다.', '성문 너머로 강바람이 불어온다.'],
  tree: ['사이프러스가 하늘로 곧게 뻗어 있다.', '올리브 나무 그늘이 시원하다.', '나뭇가지에 기도 끈 같은 천 조각이 매여 있다.'],
  temple: ['이 도시의 신전. 사람들은 여전히 많은 신들에게 제물을 바친다.', '신전 계단에 앉아 쉬는 사람들 사이로 그리스어, 시리아어, 라틴어가 섞여 들린다.', '바르나바가 처음 이 도시에 왔을 때 하느님의 은총을 보고 기뻐했다고 한다. (사도 11,23)'],
  rack: ['생선 말리는 시렁. 비린내가 강바람에 실려 온다.', '말린 생선이 은빛으로 반짝인다.'],
  column: ['열주 거리의 하얀 기둥. 이 도시 사람들의 자랑이다.', '기둥 아래 그늘에서 사람들이 소식을 주고받는다.'],
  crate: ['화물 상자다. 키프로스에서 온 구리라고 적혀 있다.', '기름 항아리. 봉인이 단단하다.'],
  boat: ['오론테스 강의 작은 고깃배. 그물이 개켜져 있다.', '배 바닥에 물이 조금 고여 있다.'],
  ship: ['아탈리아에서 타고 온 배. 돛에 소금기가 하얗게 앉았다.', '이 배가 우리를 집으로 데려다주었다.'],
  river: ['오론테스 강. 이 강을 따라 내려가면 바다, 셀레우키아 항구다.', '강물 위로 해가 부서진다.', '바오로와 바르나바는 이 강을 따라 내려가 처음 배를 탔다. (사도 13,4)'],
  stall: ['생선 좌판이다. 오늘 아침에 잡은 숭어가 펄떡인다.'],
  mile: ['로마 이정표: ‘셀레우키아 항구까지 …마일’. 처음 떠났던 그 길이다.'],
  house0: ['빵 굽는 냄새가 나는 집.'], house1: ['창가에 그리스어 두루마리가 놓인 집.'], house2: ['문 앞에 아이들 신발이 가득한 집.'], house3: ['대문에 키레네식 무늬가 새겨진 집. 루키오스의 집이다.'],
  house4: ['마나엔의 집. 문 옆에 자줏빛 천이 걸려 있다.'],
  house5: ['모임의 집. 처음 바르나바와 사울을 떠나보낸 곳이다. 문 옆에 등잔 세 개가 놓여 있다.'],
  pot: ['기름 항아리. 비어 있다.', '물 항아리다. 시원하다.', '포도주 항아리. 시큼한 냄새가 난다.', '곡식 항아리. 밀이 가득하다.', '항아리 속에 고양이가 웅크려 자고 있다! …야옹.', '금 간 항아리. 질그릇 조각이 떨어져 있다.']
};
const PARCEL = { crate1: ['리스트라', '화환 조각이 든 꾸러미. “일어선 사람”이 엮었다는 쪽지가 붙어 있다.'], crate3: ['데르베', '매듭 끈이 든 꾸러미. 가이오스의 어머니가 보낸 것이다.'], crate5: ['피시디아 안티오키아', '등잔 심지가 든 꾸러미. 율리아의 이름이 적혀 있다.'] };
function examine(f) {
  run(async () => {
    gs.seen = gs.seen || {}; const n = gs.seen[f] = (gs.seen[f] || 0) + 1; const base = f.replace(/\d+$/, '');
    if (f === 'ws') return say(null, '천막 짓는 공방이다. 바오로는 어디를 가든 손수 천막을 지으며 제 밥벌이를 했다. 일하는 손으로 복음을 전한 사람.');
    if (/^stall/.test(f) && gs.step === 'free' && !gs.f.meal) return ECON.shopFlow();
    if (f === 'pool') {
      if (!gs.side.pool) { gs.side.pool = 1; await say(null, '분수의 물을 떠 마신다. 다프네 샘에서 끌어온 물이라 시원하다.'); apply({ hp: 1 }); toast('체력 +1'); discover('pool'); }
      else if (gs.step === 'free' && false) { gs.side.skin = 1; await say(null, '빈 가죽 주머니에 분숫물을 가득 채웠다.'); invAdd('skin'); }
      else await say(null, ['분수에 얼굴을 비춰 본다. 먼 길에 많이 탔다.', '분수 바닥에 동전이 반짝인다.', '분수 가장자리에 앉아 잠시 숨을 돌린다.'][n % 3]);
    }
    else if (f === 'mile') { discover('mile'); await say(null, LOOK.mile[0]); }
    else if (PARCEL[f] && gs.step === 'free' && gs.q.bundle === 1 && !gs.side['pk' + f]) {
      gs.side['pk' + f] = 1; gs.bN = (gs.bN || 0) + 1; tone(520, .06, 'triangle', .04); tone(780, .08, 'triangle', .04, .08); spark(P0.px + 8, P0.py, 10, '#f0cf86');
      await say(null, `상자 틈에서 꾸러미를 찾았다! ${PARCEL[f][0]}에서 온 것. ${PARCEL[f][1]} (${gs.bN}/3)`);
      if (gs.bN >= 3) { gs.q.bundle = 2; toast('꾸러미를 다 찾았어요 · 뱃사람에게 가져다주세요'); }
    }
    else if (base === 'pot') { const i = +f.slice(3); if (i === 5 && gs.step === 'free' && false) { gs.side.shard = 1; await say(null, '금 간 항아리 옆에 떨어진 질그릇 조각을 주웠다.'); invAdd('shard'); } else { await say(null, LOOK.pot[i % LOOK.pot.length]); if (i === 4) { tone(700, .12, 'triangle', .03); tone(520, .2, 'triangle', .03, .12); discover('cat'); } } }
    else if (LOOK[f] || LOOK[base]) { const L = LOOK[f] || LOOK[base]; let line = L[(n - 1) % L.length]; if (typeof line === 'object') line = line[org()]; await say(null, line); if (base === 'rack') discover('rack'); if (base === 'temple') discover('temple'); if (base === 'ship') discover('ship'); if (base === 'boat') discover('boat'); }
  });
}
const MAT = { hair: ['염소털 밧줄', '밧줄 꼬는 노인'], thread: ['그물 실', '생선 장수 · 바르나바'], leather: ['가죽', '짐꾼 · 뱃사람'] };
function getMat(k, n) { return; return; return; return; return; return; return; gs.mat = gs.mat || { hair: 0, thread: 0, leather: 0 }; gs.mat[k] += n; toast(`공방 재료 · ${MAT[k][0]} +${n}`); spark(P0.px + 8, P0.py, 8, '#d9cfb8'); tone(660, .06, 'triangle', .04); tone(990, .08, 'triangle', .04, .07); }

/* ---------- 발견과 인물 ---------- */
const DISC = { pool: '다프네 샘물 분수', mile: '처음 떠났던 길', temple: '많은 신들의 도시', rack: '은빛 생선 시렁', ship: '집으로 데려다준 배', boat: '오론테스의 고깃배', toll: '세관원의 장부', christian: '그리스도인이라는 이름', cat: '항아리 속 고양이' };
const DISC_N = Object.keys(DISC).length;
function discover(k) { if (!gs || !DISC[k]) return; gs.disc = gs.disc || {}; if (gs.disc[k]) return; gs.disc[k] = 1; spark(P0.px + 8, P0.py, 12, '#f0cf86'); }
const PEOPLE = {
  paul: ['바오로', '첫 선교 여행을 마치고 자신을 떠나보낸 교회로 돌아왔다. 돌에 맞은 흉터가 아직 남아 있다.', '사도 14,26-27'],
  barn: ['바르나바', '‘위로의 아들’. 처음 사울을 이 도시로 데려온 사람이다.', '사도 11,25-26'],
  simeon: ['니게르라는 시메온', '‘니게르’는 ‘검은 사람’이라는 뜻. 안티오키아 교회의 예언자이자 교사.', '사도 13,1'],
  lucius: ['키레네 사람 루키오스', '북아프리카 키레네에서 온 교사. 처음으로 그리스 사람들에게 복음을 전한 이들 가운데 하나였다.', '사도 11,20 · 13,1'],
  manaen: ['마나엔', '헤로데 영주와 함께 자란 궁정 사람. 지금은 교회의 교사다.', '사도 13,1'],
  sailor: ['뱃사람', '아탈리아에서 사도들을 태우고 온 배의 선원. 바다 이야기를 좋아한다.', '안티오키아 사람'],
  fishwife: ['생선 장수', '광장에서 생선을 파는 여인. 목소리가 시장에서 제일 크다.', '안티오키아의 제자'],
  kid3: ['아이 루포', '모임의 집에 늘 놀러 오는 사내아이. 이야기를 좋아한다.', '안티오키아의 아이'],
  kid4: ['아이 로데', '루포의 여동생. 오빠보다 퀴즈를 더 잘 맞힌다.', '안티오키아의 아이'],
  roper: ['밧줄 꼬는 노인', '강가에서 평생 밧줄을 꼰 노인. 염소털 밧줄이 제일 질기다고 자랑한다.', '안티오키아 사람'],
  porter: ['짐꾼', '나루에서 짐을 나르는 힘센 사내. 오늘 아침 넘어진 걸 부끄러워한다.', '안티오키아 사람'],
  toll: ['나루 세관원', '나루로 들어오는 화물에 세금을 매기는 관리. 숫자 앞에선 엄격하다.', '안티오키아 사람']
};
const pidOf = (id) => id;
/* ---------- 마음(하트) ---------- */
function affUp(id, n = 1, quiet) {
  if (!gs) return; id = pidOf(id); if (!PEOPLE[id]) return; gs.aff = gs.aff || {};
  const before = gs.aff[id] || 0, after = Math.min(5, before + n); if (after === before) return; gs.aff[id] = after;
  const e = E[id]; if (e && e.vis) for (let i = 0; i < Math.min(3, after - before); i++) fx.parts.push({ k: 'heart', x: e.px + 6, y: e.py - 8, t: -i * .25, d: 1.3, ph: rnd(0, 6) });
  if (!quiet) tone(880, .06, 'triangle', .03), tone(1175, .08, 'triangle', .03, .07);
}
const heartStr = (n) => '♥'.repeat(n) + '♡'.repeat(5 - n);
const HEART3 = {
  simeon: '사람들이 내 피부색을 보고 ‘니게르’라 부르지. 그런데 이 교회에서는 그 이름이 부끄럽지 않다네.',
  lucius: '키레네에서 왔을 때 나는 이방인이었소. 이 도시에서 처음으로 그리스 사람들에게 주님 이야기를 했지. 그 문이 이렇게 넓어질 줄이야.',
  manaen: '헤로데와 같은 젖을 먹고 자랐소. 그는 요한을 죽였고, 나는 그분을 따르게 되었지. 같은 출발, 다른 길이오.',
  sailor: '바다에서 폭풍을 만나면 선장도 기도를 하오. 당신들 기도 소리, 갑판에서 다 들었소.',
  fishwife: '시장에서 제일 큰 목소리로, 이제 좋은 소식도 외쳐 볼까 해요!',
  kid3: '나도 크면 바오로 아저씨처럼 배 타고 멀리 갈 거예요!',
  kid4: '오빠는 배 탄대요. 나는요, 여기 남아서 오는 사람들한테 문을 열어 줄 거예요.',
  roper: '밧줄은 여러 가닥을 꼬아야 질기지. 당신네 교회도 그렇더구먼.',
  porter: '오늘 아침 넘어졌을 때 아무도 웃지 않았소. 그게 고마웠소.',
  toll: '장부에는 들어온 것과 나간 것만 적지. 그런데 그 사람들이 가져온 건 어디에 적어야 할지 모르겠구려.',
  barn: '{n}, 처음 이 도시로 사울을 데려올 때가 생각나오. 그리고 이제 당신까지. 고맙소.'
};
/* ---------- 도움말 말풍선 ---------- */
let tipT = 0;
const coarse = () => matchMedia('(pointer:coarse)').matches;
function tip(key, text, anchor, force) {
  if (!gs || !SET.tips && !force) return; gs.tips = gs.tips || {}; if (gs.tips[key] && !force) return; gs.tips[key] = 1;
  const t = $('tip'), wr = wrap.getBoundingClientRect(); t.innerHTML = ''; t.appendChild(document.createTextNode(text)); const sm = document.createElement('small'); sm.textContent = '눌러서 닫기'; t.appendChild(sm);
  t.className = ''; t.style.left = t.style.right = t.style.top = t.style.bottom = ''; t.classList.add('show');
  const tw = Math.min(wr.width * .78, 300);
  if (anchor && anchor.getBoundingClientRect && anchor.offsetParent !== null) {
    const r = anchor.getBoundingClientRect(), cxp = r.left + r.width / 2 - wr.left; const left = Math.max(10, Math.min(wr.width - tw - 10, cxp - tw / 2));
    t.style.width = tw + 'px'; t.style.left = left + 'px'; t.style.setProperty('--ax', Math.max(14, Math.min(tw - 14, cxp - left)) + 'px');
    if (r.top - wr.top > wr.height / 2) t.style.bottom = (wr.bottom - r.top + 12) + 'px'; else { t.classList.add('up'); t.style.top = (r.bottom - wr.top + 12) + 'px'; }
  } else { t.classList.add('mid'); t.style.width = tw + 'px'; t.style.left = (wr.width - tw) / 2 + 'px'; t.style.top = '30%'; }
  tipT = 7; tone(990, .05, 'triangle', .03);
}
function hideTip() { $('tip').classList.remove('show'); tipT = 0; }
$('tip').addEventListener('pointerup', (ev) => { ev.stopPropagation(); hideTip(); });
function howTo(first) {
  const c = coarse();
  return overlay((box, close) => {
    box.appendChild(el('div', 'mut', first ? '출발 전에' : '조작 안내')).style.cssText = 'color:var(--gold);font-weight:700';
    box.appendChild(el('h2', '', '이렇게 움직여요')).style.fontSize = '24px';
    const how = el('div', 'how');
    const row = (k, round, b, t) => { const r = el('div', 'r'); r.appendChild(el('div', 'k' + (round ? ' round' : ''), k)); const d = el('div', 't'); d.appendChild(el('b', '', b)); d.appendChild(el('span', '', t)); r.appendChild(d); how.appendChild(r); };
    row(c ? '방향\n버튼' : '방향키\nWASD', false, '걷기', c ? '왼쪽 아래 방향 버튼으로 걸어요. 가고 싶은 곳을 화면에서 누르면 그곳까지 걸어가요.' : '방향키나 W·A·S·D로 걸어요. 가고 싶은 곳을 클릭해도 걸어가요.');
    row(c ? '말하기' : 'Enter\nSpace', c, '말하기 · 살펴보기', '사람이나 물건 앞에 서면 버튼이 밝아져요. 눌러서 말을 걸거나 살펴봐요. 반짝이는 곳엔 이야기가 숨어 있어요.');
    row(c ? '☰' : 'M', false, '수첩', '들은 말씀과 만난 사람을 볼 수 있어요.');
    row('▲ !', false, '길잡이', '노란 화살표와 머리 위 느낌표가 가야 할 곳이에요. 처음엔 빛나는 발자국이 길을 안내해요.');
    box.appendChild(how);
    const n = el('div', 'note'); n.appendChild(el('div', '', '안티오키아에서 할 일')).style.cssText = 'font-size:13px;font-weight:700;color:var(--gold);margin-bottom:4px';
    for (const t of ['이야기 속 갈림길에서 ‘나라면?’을 골라요', '마을 사람들의 물음에 들은 말씀으로 답해요', '저녁에는 오늘 들은 이야기를 함께 떠올려요']) n.appendChild(el('div', '', '· ' + t)).style.fontSize = '14px';
    box.appendChild(n);
    const hb = el('button', 'btn ghost', ''); const up = () => { hb.textContent = `도움 모드 · ${SET.help ? '켜짐' : '꺼짐'} (시간 제한 없음, 길 안내)`; hb.setAttribute('aria-pressed', !!SET.help); }; up(); hb.onclick = () => { SET.help = !SET.help; saveSet(); up(); }; box.appendChild(hb);
    box.appendChild(el('p', 'mut', '설정에서 언제든 다시 볼 수 있어요.')).style.fontSize = '13px';
    const b = el('button', 'btn', first ? '알겠어요, 출발!' : '닫기'); b.onclick = () => close(); box.appendChild(b);
  });
}
/* ---------- 길잡이 발자국과 반짝이 ---------- */
let guideT = 0;
function guideTarget() {
  if (!gs || view.action) return null; const st = gs.step, q = gs.q || {};
  const auto = (st === 'meet' && !gs.tips.guided);
  if (!auto && !SET.help) return null;
  if (st === 'meet') return E.simeon;
  if (st === 'free') return ECON.guide() || E.paul;

  return null;
}
function updGuide(dt) {
  guideT -= dt; if (guideT > 0) return; guideT = .45;
  const t = !busy() ? guideTarget() : null; if (!t) { view.guide = null; return; }
  if (dist(P0, t) <= 2) { view.guide = null; return; }
  const pth = bfs(P0.x, P0.y, t.x, t.y, Object.assign({}, P0, { ghost: true }), true); view.guide = pth ? pth.slice(0, Math.min(12, pth.length - 1)) : null;
}
const SPARK = [['pool', 20, 9], ['mile', 21, 18], ['temple', 17, 6], ['ship', 21, 27], ['ws', 13, 15], ['pot4', 13, 6], ['rack', 2, 19], ['house5', 25, 14]];
function drawSparkles(tnow) {
  if (!gs || busy()) return; const seen = gs.seen || {};
  for (const [k, x, y] of SPARK) { if (seen[k]) continue; const ph = (tnow * 1.3 + x * .7) % 2.2; if (ph > 1) continue; const a = Math.sin(ph * Math.PI), X = x * T + 8, Y = y * T - 2 + Math.round(Math.sin(tnow * 2 + x) * 1);
    ctx.globalAlpha = a; ctx.fillStyle = '#fff3cf'; ctx.fillRect(X, Y - 2, 1, 5); ctx.fillRect(X - 2, Y, 5, 1); ctx.fillStyle = '#f7d27a'; ctx.fillRect(X, Y, 1, 1); if (a > .7) { ctx.fillRect(X - 3, Y - 3, 1, 1); ctx.fillRect(X + 3, Y + 3, 1, 1); } ctx.globalAlpha = 1; }
}
/* ---------- 대화 ---------- */
const TALK = {
  paul: async () => {
    if (gs.step === 'free') { if (gs.f.meal) return nightScene(); hideDlg(); if (!(await dinnerConfirm())) return say(E.paul, '천천히 하시오. 해가 지면 온 교회가 모임의 집에 모일 거요. 그 전에 환영 잔치 상을 함께 차립시다.'); return mealScene(); }
    if (gs.step === 'meet') return say(E.paul, '모임의 집으로 갑시다. 우리를 떠나보낸 형제들이 기다리고 있소.');
    return say(E.paul, '집에 왔구려. 그런데… 집이 어디였는지, 이제는 길 위가 집 같소.');
  },
  barn: async () => {
    if (gs.step === 'meet') return say(E.barn, '이 나루에서 셀레우키아로 내려갔지. 그게 벌써 두 해 전이라니.');
    if (gs.step === 'free') {
      if (!gs.side.cleave) { gs.side.cleave = 1; await say(E.barn, '{n}, 내가 처음 예루살렘에서 이 도시로 왔을 때, 하느님의 은총을 보고 얼마나 기뻤는지 모르오. 그래서 모두에게 말했지. “모두 굳센 마음으로 주님께 계속 충실하십시오.”', 'joy'); ECON.learn('cleave'); return; }
      if (false) { gs.side.barnThread = 1; await say(E.barn, '{n}, 보따리에 실이 남았소. 공방에서 쓸 데가 있을 거요.', 'joy'); getMat('thread', 1); return; }
      return say(E.barn, ['굴러가는 항아리를 붙잡을 때, 짐꾼 얼굴이 하얘졌더군. 잘했소.', '당신이 먼저 달려간 덕에, 시메온 어른이 나루까지 마중 나오셨소.', '바오로 짐을 대신 져 줘서 고맙소. 그 사람은 절대 먼저 말하지 않거든.'][gs.f.gate] || '오늘 밤엔 다 이야기합시다. 하느님께서 하신 일을.');
    }
    return say(E.barn, '…….');
  },
  simeon: async (o) => {
    if (gs.step === 'free' && !gs.side.withyou) { gs.side.withyou = 1; await say(o, '아이들이 자꾸 묻는다네. 사도들이 또 떠나면 어떡하냐고. 그럴 때면 나는 주님의 약속을 들려주지. “보라, 내가 세상 끝 날까지 언제나 너희와 함께 있겠다.”'); ECON.learn('withyou'); }
    if (gs.step === 'meet') return meetScene();
    if (gs.step === 'free') return say(o, gs.f.manaen ? '마나엔과 이야기했다고? 그 사람, 겉은 깐깐해도 속은 따뜻하다네.' : '오늘 밤 온 교회를 불러 모을 걸세. 그 전에 마나엔에게도 인사하게. 회당 쪽 자줏빛 천 걸린 집이야.');
    return say(o, '…….');
  },
  lucius: async (o) => {
    if (gs.step === 'free' && !gs.side.fig) { gs.side.fig = 1; affUp('lucius', 1); await say(o, '키레네에서 온 무화과요! 오늘 잔치에 쓰시오. 처음 그리스 사람들에게 복음을 전하던 날에도 이 무화과를 나눠 먹었지.'); gs.pan.fig = 1; return; }
    return say(o, '이 도시에선 유다인도 그리스인도 한 상에서 먹소. 처음엔 다들 놀랐지.');
  },
  manaen: async (o) => {
    if (gs.step === 'free' && !gs.f.manaen) return manaenScene(o);
    if (gs.step === 'free' && !gs.side.olive) { gs.side.olive = 1; await say(o, '잔치에 올리브를 보내리다. 궁에서 먹던 것보다 좋은 거요.'); gs.pan.olive = 1; return; }
    return say(o, '헤로데의 궁보다, 이 좁은 모임의 집이 더 넓게 느껴지오.');
  },
  sailor: async (o) => {
    if (gs.step !== 'free') return say(o, '어서 내리시오! 짐은 우리가 내리리다.');
    const q = gs.q;
    if (false && q.bundle === 0) { q.bundle = 1; gs.bN = 0; await say(o, '큰일 났소! 화물 수레가 엎어져서 꾸러미 세 개가 선창 상자들 틈으로 굴러 들어갔소. 리스트라, 데르베, 안티오키아에서 제자들이 이 교회에 보낸 선물이라던데…'); toast('부탁 · 흩어진 꾸러미 세 개 찾기', 3.4); return; }
    if (q.bundle === 1) return say(o, `선창 상자들 틈을 살펴 주시오. 서쪽, 가운데, 동쪽 끝. (지금 ${gs.bN || 0}/3)`);
    if (q.bundle === 2) { q.bundle = 3; await say(o, '세 개 다 찾았소? 이제 오늘 밤 보고 때 내놓을 수 있겠구려!', 'joy'); apply({ com: 1 }); sfx.card(); toast('부탁 완료 · 도시들의 선물'); affUp('sailor', 2); await say(o, '고맙소. 이 가죽 조각이랑, 돛에서 떨어진 천 조각이오. 바다 기념품이라 생각하시오.'); getMat('leather', 1); invAdd('sail'); return; }
    return say(o, '다음 항해는 키프로스요. 그 섬, 바르나바 고향이라던데.');
  },
  fishwife: async (o) => {
    if (gs.step === 'free' && false) { gs.side.fish = 1; affUp('fishwife', 1); await say(o, '사도님들이 돌아오셨다고요? 오늘 잡은 숭어 제일 큰 놈 가져가요! 그리고 이 그물 실도요, 공방에 쓴다며?'); gs.pan.fish = 1; getMat('thread', 2); return; }
    return say(o, '숭어 사세요, 숭어! …아, 당신은 그냥 가져가도 돼요.');
  },
  kid3: async (o) => quizScene(o),
  kid4: async (o) => {
    if (gs.step === 'free' && !(gs.q.kids >= 1)) return say(o, '오빠가 퀴즈 낸대요! 오빠한테 먼저 가 보세요.');
    return say(o, gs.f.quiz ? '다 맞혔다! 우리 동네에서 처음 그리스도인이라는 이름이 생긴 거, 알죠?' : '하나만 더 맞히면 돼요! 오빠한테 다시 물어보세요.');
  },
  roper: async (o) => {
    if (gs.step === 'free' && false) { gs.side.rope = 1; affUp('roper', 1); await say(o, '천막 기울 줄이 필요하다고? 염소털 밧줄이 제일 질기지. 두 타래 가져가시오.'); getMat('hair', 2); return; }
    return say(o, '밧줄은 여러 가닥을 꼬아야 질긴 법이지.');
  },
  porter: async (o) => {
    if (gs.step === 'free' && false) { gs.side.port = 1; affUp('porter', 1); await say(o, gs.f.gate === 0 ? '아침에 항아리 붙잡아 줘서 고맙소. 이 가죽, 화물 덮던 건데 쓸 만할 거요.' : '짐 나르다 남은 가죽 조각이오. 쓸 데 있으면 가져가시오.'); getMat('leather', 1); return; }
    return say(o, '영차! 오늘은 배가 세 척이나 들어왔소.');
  },
  toll: async (o) => {
    if (gs.step === 'free' && !gs.side.toll) { gs.side.toll = 1; discover('toll'); affUp('toll', 1); return say(o, org() === 'mer' ? '장사꾼이구려. 장부 한번 보겠소? …아탈리아발 배, 승객 셋. 화물: 천막 도구, 두루마리, 그리고 ‘도시들의 선물’. 세금을 어찌 매겨야 할지 모르겠소.' : '장부에 적었소. 아탈리아발 배, 승객 셋. 화물: 천막 도구, 두루마리… 그리고 ‘도시들의 선물’이라. 이건 세금을 어찌 매기나.'); }
    return say(o, '들어온 것, 나간 것. 장부는 정직해야 하오.');
  },
  c1: async (o) => say(o, '사도님들이 돌아오셨다!'), c2: async (o) => say(o, '매일 두 분을 위해 기도했어요.'),
  c3: async (o) => say(o, '오늘 밤 모든 이야기를 듣고 싶어요.'), c4: async (o) => say(o, '(눈물을 훔치며 고개를 끄덕인다.)')
};
async function manaenScene(o) {
  view.cine = true; face(o, P0);
  const k = await choose('4-2'); gs.f.manaen = 1; gs.f.lost = k; hideDlg();
  if (k === 0) { await say('me', '리스트라에서 일어선 사람, 데르베의 가이오스, 안티오키아의 율리아…. 얼굴들이 먼저 떠오르오.'); await say(o, '…얼굴들이라. 궁에서는 사람을 얼굴로 기억하지 않았소. 자리로 기억했지.', 'surprise'); }
  if (k === 1) { await say('me', '우리는 심부름꾼이었소. 돌에 맞은 것도, 다시 일어난 것도, 하느님께서 하신 일이오.'); await say(o, '…그 말, 오늘 밤 교회 앞에서도 하시오.', 'joy'); }
  if (k === 2) { await say('me', '솔직히 아직 모르겠소. 그런데 이상하게, 다시 가고 싶소.'); await say(o, '하하! 그게 답이구려. 다시 가고 싶다는 것.', 'joy'); }
  await say(o, '잔치에 올리브를 보내리다. 그리고 이건… 궁에서 가져온 마지막 자줏빛 천이오. 언젠가 이 천을 다루는 사람을 만나게 될지도 모르지.');
  gs.pan.olive = 1; gs.side.olive = 1; invAdd('purple'); affUp('manaen', 2);
  await result('4-2', k, org() === 'sol' && k === 1 ? '군인답게 짧고 분명하게 말했다. 마나엔이 고개를 끄덕인다.' : '', org() === 'sol' && k === 1 ? { faith: 3, note: '군인의 보고' } : {});
  await cardOverlay('4-2');
}
/* 아이들의 이야기 퀴즈 */
const QUIZ = [
  ['리스트라에서 바오로가 고쳐 준 사람은?', ['태어날 때부터 걷지 못하던 사람', '눈먼 사람', '귀먹은 사람'], 0, '사도 14,8-10'],
  ['리스트라 사람들은 바르나바를 무슨 신이라고 불렀을까?', ['헤르메스', '제우스', '아폴론'], 1, '사도 14,12'],
  ['원로들을 세우기 전에 사도들이 한 일은?', ['잔치를 열었다', '제비를 뽑았다', '단식하며 기도했다'], 2, '사도 14,23']
];
async function quizScene(o) {
  if (gs.step !== 'free') return say(o, '이야기 더 해 주세요!');
  if (gs.f.quiz) return say(o, '다 맞혔어요! 이제 내가 동생한테 문제 낼 거예요.');
  {
    if (!gs.q.kids) await say(o, '바오로 아저씨랑 같이 다녀왔어요? 그럼 내 퀴즈 맞혀 봐요! 세 문제!');
    hideDlg();
    const score = await overlay((box, close) => {
      box.appendChild(el('div', 'mut', '아이들의 이야기 퀴즈')).style.cssText = 'color:var(--gold);font-weight:700';
      const qn = el('h2', '', ''); qn.style.fontSize = '19px'; box.appendChild(qn);
      const opts = el('div'); opts.style.cssText = 'display:flex;flex-direction:column;gap:8px'; box.appendChild(opts);
      const fb = el('p', 'mut', ''); fb.setAttribute('role', 'status'); box.appendChild(fb);
      let i = 0, sc = 0;
      const show = () => {
        const [q, ch] = QUIZ[i]; qn.textContent = `${i + 1}. ${q}`; opts.innerHTML = ''; fb.textContent = '';
        ch.forEach((t, k) => { const b = el('button', 'btn ghost', t); b.onclick = () => {
          const ok = k === QUIZ[i][2]; if (ok) { sc++; sfx.ok(); } else tone(220, .15, 'square', .03);
          fb.textContent = (ok ? '맞았어요! ' : `아쉬워요. 정답은 “${ch[QUIZ[i][2]]}” `) + `(${QUIZ[i][3]})`;
          opts.querySelectorAll('button').forEach((x) => (x.disabled = true));
          const nx = el('button', 'btn', i < QUIZ.length - 1 ? '다음 문제' : '결과 보기'); nx.onclick = () => { if (i < QUIZ.length - 1) { i++; show(); } else close(sc); }; opts.appendChild(nx); nx.focus();
        }; opts.appendChild(b); });
      };
      show();
    });
    gs.q.kids = Math.max(gs.q.kids || 0, 1); gs.quizBest = Math.max(gs.quizBest || 0, score);
    if (!gs.side.quizFig) { gs.side.quizFig = 1; affUp('kid3', 1); affUp('kid4', 1, true); }
    if (score === 3) {
      gs.f.quiz = 1; gs.q.kids = 3; await say(o, '세 문제 다 맞혔다! 진짜 같이 다녀왔구나!', 'joy');
      await say(E.kid4, '있잖아요, 우리 동네에서 처음으로 사람들이 우리를 “그리스도인”이라고 불렀대요. 시메온 할아버지가 그랬어요.');
      discover('christian'); apply({ faith: 1 }); await cardOverlay('christian');
      if (!gs.pan.figcake) { gs.pan.figcake = 1; invAdd('figcake'); }
    } else await say(o, `${score}개 맞혔어요! 다시 해 볼래요? 언제든 나한테 말 걸어요.`);
  }
}

/* ---------- 이야기 ---------- */
function setWorld(step) {
  gs.step = step;
  for (const e of ents) { e.ghost = false; e.lying = false; e.mark = false; e.path = []; e.bub = null; e.paused = 0; }
  for (const id of ['c1', 'c2', 'c3', 'c4']) E[id].vis = false;
  P0.sp = SPEC.me;
  setTint(step === 'arrive' || step === 'meet' ? 'dusk' : 'day', true); mood(step === 'arrive' || step === 'meet' ? 'night' : 'day');
  place(E.simeon, 25, 15, 0); place(E.manaen, 8, 15, 0); place(E.fishwife, 21, 13, 0); place(E.sailor, 22, 25, 0); place(E.kid3, 19, 11, 0); place(E.kid4, 18, 10, 1); place(E.roper, 5, 23, 0); place(E.toll, 13, 25, 0);
  if (step === 'arrive') { place(P0, 17, 27, 3); place(E.paul, 18, 27, 3); place(E.barn, 17, 28, 3); }
  if (step === 'meet') { place(E.paul, 24, 15, 0); place(E.barn, 26, 15, 0); E.simeon.mark = true; }
  if (step === 'free') { place(E.paul, 17, 11, 0); place(E.barn, 15, 11, 0); E.paul.mark = true; setTint('day', true); }
  if (step === 'dawn') { setTint('dawn', true); place(E.paul, 13, 14, 0); place(E.barn, 15, 14, 0); place(E.kid3, 19, 11, 0); place(E.kid4, 20, 11, 0); }
  if (gs.pos && gs.pos.step === step) place(P0, gs.pos.x, gs.pos.y, gs.pos.dir);
  else if (step === 'dawn') place(P0, 23, 15, 3);
  gs.pan = gs.pan || {};
  gs.q = gs.q || { bundle: 0, kids: 0 };
  buildPicks();
  hud();
}

/* ---------- 물건과 보따리 ---------- */
const IT = DATA.ITEMS;
const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const daySeed = () => { const d = new Date(); return d.getFullYear() * 400 + (d.getMonth() + 1) * 32 + d.getDate(); };
const dh = (a, b) => { const x = Math.sin(a * 91.7 + b * 47.3) * 43758.5453; return x - Math.floor(x); };
function adventStart(y) { const d = new Date(y, 11, 25); const wd = d.getDay(); const sun4 = new Date(y, 11, 25 - (wd === 0 ? 7 : wd)); return new Date(y, 11, sun4.getDate() - 21); }
function season() {
  const d = new Date(), m = d.getMonth() + 1, dd = d.getDate(), v = m * 100 + dd;
  for (const se of DATA.SEASONS) {
    let f = se.from[0] * 100 + se.from[1]; const t = se.to[0] * 100 + se.to[1];
    if (se.id === 'advent') { const a = adventStart(d.getFullYear()); f = (a.getMonth() + 1) * 100 + a.getDate(); }
    if (f <= t ? v >= f && v <= t : v >= f || v <= t) return se;
  }
  return null;
}
const SEASON = season();
const adventCandles = () => { const d = new Date(), a = adventStart(d.getFullYear()); return Math.max(1, Math.min(4, Math.floor((d - a) / 864e5 / 7) + 1)); };
function invAdd(k, n = 1, quiet) { return; return; return; return; return; return; return; gs.inv = gs.inv || {}; gs.inv[k] = (gs.inv[k] || 0) + n; if (!quiet) { toast(`보따리에 넣었다 · ${IT[k].n}${n > 1 ? ' ×' + n : ''}`); tone(784, .05, 'triangle', .04); tone(1046, .07, 'triangle', .04, .06); spark(P0.px + 8, P0.py, 8, '#f0cf86'); } }
const invN = (k) => (gs && gs.inv && gs.inv[k]) || 0;
function invTake(k, n = 1) { gs.inv[k] -= n; if (gs.inv[k] <= 0) delete gs.inv[k]; }
const LETTER = {
  simeon: '{n}, 오늘도 모임의 집 문을 열며 자네 생각을 했네. 열쇠는 잘 있겠지?', lucius: '키레네에서 온 편지에 자네 이야기를 적어 보냈소. 고향 사람들이 궁금해하오.', manaen: '자줏빛 천은 잘 있소? 언젠가 그 천을 다루는 사람을 만나면 내 안부도 전해 주시오.',
  sailor: '키프로스 바다는 오늘 잔잔하오. 바르나바 고향 사람들한테 당신 이야기를 했소!', fishwife: '시장에서 제일 큰 목소리로 좋은 소식을 외쳤더니, 손님이 늘었어요!', kid3: '{call}! 나 오늘 동생한테 퀴즈 다 맞혔어요! 다음엔 더 어려운 거 내 줘요!',
  kid4: '오빠는 아직 배 안 탔어요. 나는 오늘도 문 열어 주는 사람 했어요!', roper: '새 밧줄을 꼬았소. 천막 칠 일 있으면 말만 하시오.', porter: '오늘은 안 넘어졌소. 하하.',
  toll: '장부 맨 끝에 한 줄 적었소. “도시들의 선물 — 값을 매길 수 없음.”', barn: '{n}, 바오로가 또 지도를 들여다보고 있소. 아무래도 곧 다시 떠날 것 같구려.'
};
function letter(pid) { gs.letters = gs.letters || []; if (gs.letters.some((l) => l.from === pid)) return; const call = gs.me && gs.me.g === 'f' ? '누나' : '아저씨'; gs.letters.push({ from: pid, text: fill(LETTER[pid] || '고마웠어요.').replace('{call}', call), read: false }); setTimeout(() => toast(`✉ ${PEOPLE[pid][0]}에게서 편지가 왔어요 (수첩)`, 3), 900); }
/* 땅에서 줍기 (날마다 바뀜) */
let PICKS = [];
function buildPicks() {
  PICKS = []; if (!gs || (typeof NO_PICKS !== 'undefined' && NO_PICKS)) return; gs.picked = gs.picked || {}; const seed = daySeed(), cand = { out: [], plaza: [], market: [], quay: [] };
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { if (ART.solid[y * MW + x]) continue; const t = ART.ter[y][x]; const z = CFG.pickZone(x, y, t); if (z) cand[z].push([x, y]); }
  let i = 0; for (const [z, n] of [['out', 4], ['quay', 3], ['plaza', 2], ['market', 2]]) for (let j = 0; j < n; j++, i++) { const L = cand[z]; if (!L.length) continue; const [x, y] = L[Math.floor(dh(seed, i * 7 + 1) * L.length)]; const pool = DATA.PICK_ZONE[z]; const k2 = pool[Math.floor(dh(seed, i * 13 + 5) * pool.length)]; const id = dayKey() + ':' + i; if (!gs.picked[id] && !PICKS.some((p) => p.x === x && p.y === y)) PICKS.push({ x, y, k: k2, id }); }
}
function checkPick(x, y) {
  if (!gs || gs.step !== 'free') return; const i = PICKS.findIndex((p) => p.x === x && p.y === y); if (i < 0) return;
  const p = PICKS[i]; PICKS.splice(i, 1); if (!p.tmp) gs.picked[p.id] = 1; invAdd(p.k); if (!gs.tips.pick) tip('pick', '땅에 떨어진 물건을 주웠어요! 보따리(☰)에 모여요. 날마다 다른 물건이 떨어져 있어요.', $('menuBtn'));
}
function drawPicks(tnow) {
  if (!gs || gs.step !== 'free') return;
  for (const p of PICKS) { const X = p.x * T + 3, Y = p.y * T + 4 + Math.round(Math.sin(tnow * 3 + p.x) * 1); ctx.fillStyle = 'rgba(30,24,60,.3)'; ctx.fillRect(p.x * T + 4, p.y * T + 14, 8, 2); ctx.drawImage(ART.food(p.k), X, Y); if ((tnow * 1.5 + p.y) % 2 < .25) { ctx.fillStyle = '#fff3cf'; ctx.fillRect(X + 8, Y - 1, 1, 3); ctx.fillRect(X + 7, Y, 3, 1); } }
}
/* 대화 고르기: 이야기·선물·교환·기증 */
function pick2(who, labels) {
  return new Promise((res) => {
    dlgMode = 'choice';
    showDlg(who, (typeof ECON !== 'undefined' && ECON.greet) ? ECON.greet(who) : fill('{n}, 무슨 일이오?'), { ex: 'n', onDone: () => {
      dch.innerHTML = ''; dch.dataset.done = '';
      labels.forEach((t, i) => { const b = document.createElement('button'); b.className = 'ch'; b.textContent = t; b.onclick = () => { if (dch.dataset.done) return; dch.dataset.done = '1'; sfx.pick(); hideDlg(); res(i); }; dch.appendChild(b); });
      const fb = dch.querySelector('button'); if (fb && !coarse()) fb.focus();
    } });
  });
}
const giftable = () => Object.keys(gs.inv || {}).filter((k) => IT[k] && IT[k].c !== 'token' && IT[k].c !== 'wear' && gs.inv[k] > 0);
const relicsHeld = () => Object.keys(gs.inv || {}).filter((k) => DATA.RELICS[k] && !museumHas(k));
function talkOpts(pid) {
  const o = [['talk', '이야기 나누기']]; if (!gs || gs.step !== 'free') return o;
  if (DATA.LIKES[pid] && !(gs.gifted || {})[pid] && giftable().length) o.push(['gift', '선물하기']);
  if (pid === 'fishwife' && gs.side.fish) o.push(['trade', '물물교환']);
  if (pid === 'simeon') o.push(['museum', '기억 상자 보기' + (relicsHeld().length ? ' (기증할 물건 있음)' : '')]);
  ECON.opts(pid, o);
  return o;
}
function itemPicker(title, keys, note) {
  return overlay((box, close) => {
    box.appendChild(el('h2', '', title)).style.fontSize = '22px'; if (note) box.appendChild(el('p', 'mut', note));
    const g = el('div', 'bag'); keys.forEach((k) => { const b = el('button', 'bi'); b.appendChild(matIcon(k)); b.appendChild(el('b', '', IT[k].n)); b.appendChild(el('small', '', '×' + invN(k))); b.onclick = () => close(k); g.appendChild(b); }); box.appendChild(g);
    const c = el('button', 'btn ghost', '그만두기'); c.onclick = () => close(null); box.appendChild(c);
  });
}
async function giftFlow(o, pid) {
  const k = await itemPicker(`${PEOPLE[pid][0]}에게 줄 선물`, giftable(), '사람마다 좋아하는 물건이 달라요. 하루에 한 번 줄 수 있어요.'); if (!k) return;
  invTake(k); gs.gifted[pid] = 1; const [love, like] = DATA.LIKES[pid];
  if (love.includes(k)) { affUp(pid, 2); await say(o, DATA.LOVE_LINE[pid] || '정말 고맙소!', 'joy'); letter(pid); }
  else if (like.includes(k)) { affUp(pid, 1); await say(o, `${IT[k].n}이라니, 고맙소. 잘 쓰겠소.`, 'joy'); }
  else await say(o, '음…. 마음만은 고맙게 받겠소.', 'n');
}
function barter() {
  const seed = daySeed(), offers = []; const pool = DATA.BARTER.map((x, i) => [x, i]); for (let i = 0; i < 3 && pool.length; i++) offers.push(pool.splice(Math.floor(dh(seed, i * 3 + 2) * pool.length), 1)[0]);
  return overlay((box, close) => {
    box.appendChild(el('div', 'mut', '생선 좌판 · 오늘의 교환')).style.cssText = 'color:var(--gold);font-weight:700';
    box.appendChild(el('h2', '', '물물교환')).style.fontSize = '22px'; box.appendChild(el('p', 'mut', '돈 대신 물건을 바꿔요. 교환 목록은 날마다 바뀌어요.'));
    const list = el('div', 'list');
    const draw = () => { list.innerHTML = ''; offers.forEach(([[[gk, gn], [rk, rn]], idx]) => { const id = dayKey() + ':' + idx, done = gs.traded[id]; const r = el('div', 'note'); r.style.cssText = 'display:flex;align-items:center;gap:8px';
      r.appendChild(matIcon(gk)).style.cssText = 'width:28px;height:28px;image-rendering:pixelated'; r.appendChild(el('span', '', `${IT[gk].n} ${gn}`)); r.appendChild(el('span', 'mut', '→')); r.appendChild(matIcon(rk)).style.cssText = 'width:28px;height:28px;image-rendering:pixelated'; r.appendChild(el('span', '', `${IT[rk].n} ${rn}`));
      const b = el('button', 'tab', done ? '완료' : '바꾸기'); b.style.cssText = 'flex:none;margin-left:auto;padding:0 10px'; b.disabled = done || invN(gk) < gn; if (b.disabled) b.style.opacity = '.45';
      b.onclick = () => { invTake(gk, gn); invAdd(rk, rn, true); gs.traded[id] = 1; sfx.card(); affUp('fishwife', 1, true); draw(); }; r.appendChild(b); list.appendChild(r); }); };
    draw(); box.appendChild(list); const c = el('button', 'btn', '닫기'); c.onclick = () => close(); box.appendChild(c);
  });
}
const museumHas = (k) => (gs && gs.museum && gs.museum[k]) || !!meta().museum?.[k];
function museum(canGive) {
  return overlay((box, close) => {
    box.appendChild(el('div', 'mut', '시메온 어른이 지켜 주는')).style.cssText = 'color:var(--gold);font-weight:700';
    const n = Object.keys(DATA.RELICS).filter(museumHas).length;
    box.appendChild(el('h2', '', `기억 상자 · ${n} / ${Object.keys(DATA.RELICS).length}`)).style.fontSize = '22px';
    box.appendChild(el('p', 'mut', '성경 이야기가 깃든 물건을 기증하면 이야기가 열려요. 기억 상자는 다음 여정에도 남아요.'));
    for (const [k, [cite, txt]] of Object.entries(DATA.RELICS)) {
      const r = el('div', 'note'); r.style.cssText = 'display:flex;gap:10px;align-items:flex-start';
      const has = museumHas(k), ic = matIcon(k); ic.style.cssText = `width:36px;height:36px;image-rendering:pixelated;flex:none;${has ? '' : 'filter:brightness(0) opacity(.35)'}`; r.appendChild(ic);
      const t = el('div'); if (has) { t.appendChild(el('b', '', IT[k].n + ' ')); t.appendChild(el('span', 'cite', cite)).style.fontSize = '13px'; t.appendChild(el('p', '', txt)).style.cssText = 'font-size:14px;margin:2px 0'; }
      else { t.appendChild(el('b', 'mut', '빈 자리')); if (canGive && invN(k)) { const b = el('button', 'tab', `${IT[k].n} 기증하기`); b.style.cssText = 'display:block;margin-top:4px;padding:0 10px'; b.onclick = () => { invTake(k); gs.museum[k] = 1; const M = meta(); M.museum = Object.assign({}, M.museum, { [k]: 1 }); saveMeta(M); sfx.card(); affUp('simeon', 1, true); close('again'); }; t.appendChild(b); } else t.appendChild(el('div', 'mut', '마을 어딘가에서 찾아보세요')).style.fontSize = '13px'; }
      r.appendChild(t); box.appendChild(r);
    }
    const c = el('button', 'btn', '닫기'); c.onclick = () => close(); box.appendChild(c);
  });
}
async function museumFlow() {
  if (!gs.side.museumIntro) { gs.side.museumIntro = 1; await say(E.simeon, '여러 도시를 거쳐 온 기억 상자라고? 마지막은 이 늙은이가 맡겠네. 성경 이야기가 깃든 물건을 가져오게.'); hideDlg(); }
  for (;;) { const before = Object.keys(DATA.RELICS).filter(museumHas).length; const v = await museum(true); const after = Object.keys(DATA.RELICS).filter(museumHas).length; if (after > before) { const k = Object.keys(gs.museum).pop(); await say(E.simeon, `${IT[k].n}이로군. 이 물건에는 이런 이야기가 있다오. ${DATA.RELICS[k][1]} (${DATA.RELICS[k][0]})`); hideDlg(); if (after === Object.keys(DATA.RELICS).length && !gs.f.museumDone) { gs.f.museumDone = 1; apply({ faith: 2 }); banner('기억 상자 완성', '성경 속 물건 ' + Object.keys(DATA.RELICS).length + '가지'); letter('simeon'); } } if (v !== 'again') return; }
}
function useItem(k) {
  if (k === 'herb' || k === 'skin') { if (gs.hp >= 5) { toast('체력이 이미 가득해요'); return false; } invTake(k); apply({ hp: 1 }); tone(660, .08, 'triangle', .05); return true; }
  return false;
}
function setWear(k) { const sl = IT[k].slot; gs.wear = gs.wear || {}; gs.wear[sl] = gs.wear[sl] === k ? null : k; buildMe(); if (gs.step !== 'free' || !(gs.f.zeus === 2 && !gs.side.kidW)) P0.sp = SPEC.me; spark(P0.px + 8, P0.py, 10, '#f7d27a'); tone(880, .06, 'triangle', .04); }
/* 날마다: 첫 방문 선물 */
function dailyCheck() { const M = meta(); if (M.lastDay !== dayKey()) { M.lastDay = dayKey(); saveMeta(M); if (gs) gs.daily = 1; } }
function updDaily() { return; if (!gs || gs.step !== 'free' || gs.daily !== 1 || busy()) return; gs.daily = 2; invAdd('cake', 1, true); gs.letters = gs.letters || []; gs.letters.push({ from: 'town', text: '오늘도 안티오키아에 와 주어 고맙습니다. 교회 식구들이 꿀과자를 하나 넣어 두었어요. (날마다 처음 오면 작은 선물이 있어요)', read: false }); toast('✉ 오늘의 선물 · 꿀과자 (수첩 편지함)', 3.2); }

/* ---------- 놀이 모듈: 들은 말씀 ---------- */
const EMBED = /[?&]embed=1/.test(location.search), EMBED_NEW = /[?&]new=1/.test(location.search);
const EC = DATA.ECON || { ep: '' }, LR = DATA.LEARN;
const NO_PICKS = true;
const nmOf = (k) => (PEOPLE[k] ? PEOPLE[k][0] : E[k] ? E[k].name : k);
const srcOf = (c) => (/^사도/.test(c) ? '사도행전' : /^(1|2)?(코린|테살|티모|로마|갈라|에페|필리|콜로)/.test(c) ? '바오로가 훗날 쓴 편지' : /^(마태|마르|루카|요한)/.test(c) ? '복음서 · 예수님의 말씀' : '성경');
/* 휴대폰: 글자를 넘기려고 누른 손가락이 막 나타난 선택지·카드를 함께 눌러 버리는 일 막기 */
let TAP_GUARD = 0; const guardNow = () => { TAP_GUARD = performance.now(); };
try { new MutationObserver(guardNow).observe(dch, { childList: true }); new MutationObserver(guardNow).observe(ovlBox, { childList: true }); } catch (e) {}
document.addEventListener('click', (e) => { if (performance.now() - TAP_GUARD < 260 && e.target && e.target.closest && e.target.closest('#dch button, #ovl button')) { e.stopPropagation(); e.preventDefault(); } }, true);
const ECON = {
  css: false,
  greet(o) {
    try { const pid = pidOf(o.id); this.init(); const a = LR.ask[pid];
      if (gs.step === 'free' && a && gs.asked[pid] !== 2 && gs.heard[a.ans] && !gs.f.dinner && !gs.f.meal) { this._greeted = pid; return a.q; }
      this._greeted = null;
      const KID = ['kid', 'kid2', 'kid3', 'kid4', 'tim', 'boy', 'girl'], WOM = ['wom', 'eunice', 'lois', 'mother', 'julia', 'weaver', 'vine', 'fishwife', 'herbal', 'baker'];
      const P = KID.includes(pid) ? ['{n}! 무슨 일이에요?', '안녕하세요! 또 왔네요?', '{n}, 같이 놀아요!'] : WOM.includes(pid) ? ['어서 오세요, {n}.', '{n}, 무슨 일이에요?', '또 뵙네요.'] : ['어서 오시오, {n}.', '{n}, 무슨 일이오?', '오, 마침 잘 왔소.', '무슨 이야기라도 있소?'];
      gs.gr = (gs.gr || 0) + 1; return fill(P[(gs.gr + pid.length) % P.length]);
    } catch (e) { return fill('{n}, 무슨 일이오?'); }
  },
  witness() { const ks = Object.keys(LR.ask).filter((k) => gs && gs.asked && gs.asked[k] === 2); return ks.length ? ks.map((k) => nmOf(k)) : []; },
  nameTag(who) { try { if (who && who !== 'me' && who.id && LR.bible && LR.bible.includes(pidOf(who.id))) { const t = document.createElement('span'); t.textContent = '성경'; t.title = '성경에 나오는 인물'; t.style.cssText = 'margin-left:6px;font-size:11px;font-weight:700;color:#1f2a30;background:#e2b65c;border-radius:6px;padding:1px 5px;vertical-align:2px'; $('dname').appendChild(t); } } catch (e) {} },
  peopleTag(h, k) { const b = LR.bible && LR.bible.includes(k); const t = el('span', '', b ? '성경 인물' : '이야기 인물'); t.style.cssText = `font-size:11px;font-weight:700;border-radius:6px;padding:1px 6px;${b ? 'background:#e2b65c;color:#1f2a30' : 'border:1px solid var(--line);color:var(--mute)'}`; h.appendChild(t); },
  init() { if (!gs) return; gs.heard = gs.heard || {}; gs.asked = gs.asked || {}; if (LR.doneQ && gs.q && !gs.f.doneQ) { gs.f.doneQ = 1; Object.assign(gs.q, LR.doneQ); } },
  heard() { return Object.keys((gs && gs.heard) || {}).length; },
  total() { return Object.keys(LR.ask).length; },
  solved() { return Object.keys(LR.ask).filter((k) => gs.asked[k] === 2).length; },
  learn(k, quiet) {
    this.init(); if (gs.heard[k] || !LR.heard[k]) return; gs.heard[k] = 1; const [t, , c] = LR.heard[k];
    if (!quiet) { toast(`들은 말씀 +1 · 「${t}」 ${c}`, 3.2); tone(784, .07, 'triangle', .04); tone(1175, .1, 'triangle', .04, .08); if (P0) spark(P0.px + 8, P0.py, 10, '#f7d27a'); }
    hud();
  },
  pending() { this.init(); const ex = (LR.extra || []).filter((x) => x.when(gs) && E[x.id] && E[x.id].vis).map((x) => x.id); return ex.concat(Object.keys(LR.ask).filter((k) => gs.asked[k] !== 2 && E[k] && E[k].vis && gs.heard[LR.ask[k].ans])); },
  next() {
    this.init(); const p = this.pending();
    if (p.length) { const near = p.map((k) => E[k]).sort((a, b) => dist(P0, a) - dist(P0, b))[0]; if (this.solved() >= 3) return `${nmOf(near.id)}에게 말 걸기 · 또는 바오로에게 가서 저녁 나눔 (남은 물음은 선택)`; return `머리 위에 두루마리가 뜬 ${nmOf(near.id)}에게 말 걸기`; }
    const hid = Object.keys(LR.ask).find((k) => gs.asked[k] !== 2 && !gs.heard[LR.ask[k].ans] && LR.ask[k].clue);
    if (hid && LR.ask[hid].clue) return LR.ask[hid].clue;
    return '광장의 바오로에게 가서 저녁 이야기 나눔 시작하기';
  },
  hud() {
    if (!this.css) { this.css = true; const st = document.createElement('style'); st.textContent = '#todo{align-self:flex-start;max-width:100%;background:rgba(15,36,51,.86);border:1px solid rgba(226,182,92,.35);border-radius:10px;padding:4px 10px;font-size:12.5px;color:var(--sand);display:none;flex-direction:column;gap:2px;line-height:1.35}#todo.on{display:flex}#todo .tr{display:flex;gap:10px;flex-wrap:wrap}#todo .nx{color:#ffe2a8}#todo .ok{color:#9fd48a}.wcard{display:flex;flex-direction:column;gap:2px;text-align:left;background:#f4ecdd;color:#2a2420;border:2px solid #c9a14e;border-radius:12px;padding:10px 12px;width:100%}.wcard b{font-family:\'Noto Serif KR\',serif;font-size:16px;color:#8a3a2a}.wcard span{font-size:14px;line-height:1.55}.wcard small{color:#7a6a5a;font-size:12px}.wcard.no{opacity:.55}.rq{display:flex;gap:10px;align-items:center}.rq canvas{width:48px;height:52px;image-rendering:pixelated;flex:none;background:#2a4a3a;border-radius:10px}.ropt{display:flex;flex-direction:column;gap:8px}.ropt .btn{white-space:normal;line-height:1.4;padding:10px 14px;height:auto;min-height:48px}'; document.head.appendChild(st); const d = document.createElement('div'); d.id = 'todo'; d.setAttribute('role', 'status'); $('hud').appendChild(d); }
    const d = $('todo'); if (!d) return;
    if (!gs || gs.step !== 'free' || gs.f.dinner || gs.f.meal || view.title) { d.classList.remove('on'); return; }
    this.init(); if (!gs.f.matGiven) { gs.f.matGiven = 1; gs.mat = { hair: Math.max(3, gs.mat.hair || 0), thread: Math.max(3, gs.mat.thread || 0), leather: Math.max(3, gs.mat.leather || 0) }; }
    const s = this.solved(), t = this.total();
    d.innerHTML = ''; const r = el('div', 'tr'); r.appendChild(el('span', '', `들은 말씀 ${this.heard()}`)); r.appendChild(el('span', s === t ? 'ok' : '', `말씀 나눈 사람 ${s}/${t}`)); d.appendChild(r);
    d.appendChild(el('div', 'nx', '다음 · ' + this.next())); d.classList.add('on');
  },
  guide() { const p = this.pending(); if (p.length) return p.map((k) => E[k]).sort((a, b) => dist(P0, a) - dist(P0, b))[0]; return null; },
  opts(pid, o) {
    for (let i = o.length - 1; i >= 0; i--) if (['gift', 'trade', 'museum'].includes(o[i][0])) o.splice(i, 1);
    if (!gs || gs.step !== 'free' || gs.f.dinner || gs.f.meal) return; this.init();
    const a = LR.ask[pid]; if (a && gs.asked[pid] !== 2 && gs.heard[a.ans]) o.unshift(['econ:ask', '말씀으로 답하기']);
  },
  async talk(o, pid) { if (!gs || gs.step !== 'free' || gs.f.dinner || gs.f.meal) return false; this.init(); const tk = LR.teach && LR.teach[pid];
    if (tk && !gs.heard[tk] && LR.teachLine && LR.teachLine[pid]) { await say(o, LR.teachLine[pid]); this.learn(tk); return true; }
    const a = LR.ask[pid];
    if (a && gs.asked[pid] !== 2 && !gs.heard[a.ans]) { await say(o, a.q); await say(null, a.clue ? `(아직 이 물음에 답할 말씀을 듣지 못했어요. ${a.clue})` : '(아직 이 물음에 답할 말씀을 듣지 못했어요. 바오로 일행의 이야기를 더 따라가면 듣게 돼요. 그때 다시 와 주세요.)'); return true; }
    if (!LR.talk || !LR.talk[pid]) return false; await say(o, LR.talk[pid]); return true; },
  async act(sel, o, pid) { if (sel === 'econ:ask') return this.askFlow(o, pid); },
  pickWord(title, sub, wrong = []) {
    return overlay((box, close) => {
      box.appendChild(el('div', 'mut', '들은 말씀 건네기')).style.cssText = 'color:var(--gold);font-weight:700';
      box.appendChild(el('h2', '', title)).style.fontSize = '19px'; if (sub) box.appendChild(el('p', 'mut', sub));
      const top = el('button', 'btn ghost', '다음에 하기'); top.style.minHeight = '40px'; top.onclick = () => close(null); box.appendChild(top);
      if (wrong.length) box.appendChild(el('p', 'mut', '흐리게 보이는 말씀은 이미 건네 본 말씀이에요.')).style.fontSize = '13px';
      Object.keys(LR.heard).filter((k) => gs.heard[k]).forEach((k) => { const [t, full, c] = LR.heard[k]; const b = el('button', 'wcard' + (wrong.includes(k) ? ' no' : '')); b.appendChild(el('b', '', t)); b.appendChild(el('span', '', full)); b.appendChild(el('small', '', `${c} · ${srcOf(c)}`)); b.onclick = () => close(k); box.appendChild(b); });
      const c = el('button', 'btn ghost', '조금 더 생각해 보기'); c.onclick = () => close(null); box.appendChild(c);
    });
  },
  async askFlow(o, pid) {
    const a = LR.ask[pid]; this.init();
    if (!gs.asked[pid]) { gs.asked[pid] = 1; }
    window.__askPid = pid; if (this._greeted !== pid) await say(o, a.q); this._greeted = null; hideDlg();
    gs.wrong = gs.wrong || {}; const W = gs.wrong[pid] = gs.wrong[pid] || [];
    const k = await this.pickWord(`${nmOf(pid)}에게 어떤 말씀을 건넬까요?`, `“${a.q.length > 46 ? a.q.slice(0, 44) + '…' : a.q}”`, W);
    if (!k) { await say(o, '…천천히 생각해 보고 다시 와 주시오.'); return; }
    const [, full, cite] = LR.heard[k];
    await say('me', `${full} (${cite})`);
    if (k === a.ans) {
      gs.asked[pid] = 2; await say(o, a.good, 'joy'); affUp(pid, 1); apply(W.length ? { com: 1 } : { com: 1, faith: 1 }); sfx.card(); spark(o.px + 8, o.py, 18, '#f7d27a');
      toast(`말씀 나눔 ${this.solved()}/${this.total()} · ${nmOf(pid)}`, 3); if (a.after) await say(o, a.after);
      const nt = LR.heard[a.ans][3]; if (nt) await say(null, `말씀 풀이 · ${nt} (${LR.heard[a.ans][2]} · ${srcOf(LR.heard[a.ans][2])})`); hideDlg(); save(); return;
    }
    if (!W.includes(k)) W.push(k);
    await say(o, (a.bad || '‘{w}’…. 좋은 말씀이지만, 제 물음에 대한 답은 아닌 것 같아요.').replace('{w}', LR.heard[k][0]), 'sad');
    const more = W.length >= 2 ? ` 찾는 말씀은 ${LR.heard[a.ans][2]}에 있어요.` : '';
    await say(null, '(힌트) ' + a.hint + more + ' 생각나면 다시 말을 걸어 보세요.'); hideDlg(); save();
  },
  banterT: 14,
  draw(tnow) {
    if (!gs || gs.step !== 'free' || gs.f.dinner || gs.f.meal || view.title) return;
    if (LR.banter && E.barn && E.barn.vis && !busy()) { this.banterT -= 1 / 60; if (this.banterT <= 0) { this.banterT = 26; if (dist(P0, E.barn) < 9 && !E.barn.bub) { gs.bn = ((gs.bn || 0) + 1) % LR.banter.length; bubble(E.barn, fill(LR.banter[gs.bn]), 4); } } } const bob = Math.round(Math.sin(tnow * 3) * 1.5);
    for (const k of this.pending()) { const e = E[k]; const X = e.px + 8, Y = e.py - 12 + bob; ctx.fillStyle = 'rgba(20,30,44,.88)'; ctx.fillRect(X - 7, Y - 13, 14, 13); ctx.fillStyle = '#e2b65c'; ctx.fillRect(X - 7, Y - 13, 14, 1); ctx.fillRect(X - 2, Y, 4, 2); ctx.drawImage(ART.food('scroll'), X - 5, Y - 11); }
  },
  journal(L) { const s = this.solved(); if (s) L.push(`오늘 들은 말씀으로 ${s}명의 물음에 답했다. ${Object.keys(LR.ask).filter((k) => gs.asked[k] === 2).map((k) => nmOf(k)).join(', ')}.`); },
  confirmNote(box) { const p = this.pending(); if (!p.length) return; const x = el('p', '', `아직 물음에 답하지 못한 사람: ${p.map((k) => nmOf(k)).join(', ')}. 저녁 이야기 나눔에는 말씀을 나눈 사람들이 함께 와요.`); x.style.cssText = 'font-size:14px;color:#ffe2a8'; box.appendChild(x); },
  async shopFlow() { await say(null, (LOOK.stall || ['좌판이다.'])[0]); },
  review(n) {
    let M; try { M = meta(); } catch (e) { return []; } const CITY = { damascus: '다마스쿠스 가는 길', jerusalem: '예루살렘', lystra: '리스트라', derbe: '데르베', antioch: '피시디아 안티오키아', return: '시리아 안티오키아', split: '안티오키아(갈라선 두 사람)', philippi: '필리피', athens: '아테네', corinth: '코린토', ephesus: '에페소', miletus: '밀레토스', caesarea: '카이사리아', storm: '폭풍 속의 배', rome: '로마' };
    const pool = []; for (const [ep, ws] of Object.entries(M.heard || {})) { if (ep === EC.ep) continue; for (const [k, w] of Object.entries(ws)) pool.push([ep, k, w]); }
    if (pool.length < 3) return [];
    const seed = Math.floor(Date.now() / 864e5) + (gs.time | 0), pick = pool.map((x, i) => [x, dh(seed, i * 5 + 1)]).sort((a, b) => a[1] - b[1]).map((x) => x[0]).slice(0, n);
    return pick.map(([ep, k, [t, full, c]], i) => {
      const others = pool.filter((x) => x[2][0] !== t).map((x) => x[2][0]).sort((a, b) => dh(seed + i, a.length) - dh(seed + i, b.length)).slice(0, 2);
      if (full.includes(t) && others.length === 2) return { review: true, q: `지난 길 복습 · ${CITY[ep] || '지난 길'}에서 들은 말씀이에요. 빈칸에 들어갈 말은?\n“${full.replace(t, '＿＿＿＿')}”`, o: [t, ...others], why: `“${full}”`, c };
      const cs = [...new Set(pool.map((x) => x[2][2]).filter((x) => x !== c))].slice(0, 2);
      return { review: true, q: `지난 길 복습 · 이 말씀은 어디에 나오나요?\n“${full}”`, o: [c, ...cs], why: `${CITY[ep] || '지난 길'}에서 들은 말씀이에요.`, c };
    });
  },
  noteTab(body) {
    this.init(); body.appendChild(el('p', 'mut', `대화창 이름 옆에 ‘성경’ 표시가 있는 사람만 성경에 나오는 인물이에요. 나머지 마을 사람과 대사는 이해를 돕기 위해 지어낸 이야기예요. (이 장의 성경 본문: ${LR.text || ''})`)).style.fontSize = '13px'; const n = el('div', 'note'); n.appendChild(el('div', '', `들은 말씀 ${this.heard()} / ${Object.keys(LR.heard).length}`)).style.cssText = 'font-size:13px;font-weight:700;color:var(--gold);margin-bottom:6px';
    for (const [k, [t, full, c]] of Object.entries(LR.heard)) { const w = el('div', 'wcard' + (gs.heard[k] ? '' : ' no')); w.style.marginBottom = '6px'; if (gs.heard[k]) { w.appendChild(el('b', '', t)); w.appendChild(el('span', '', full)); w.appendChild(el('small', '', `${c} · ${srcOf(c)}`)); if (LR.heard[k][3]) w.appendChild(el('small', '', '풀이 · ' + LR.heard[k][3])).style.cssText = 'display:block;margin-top:4px;color:#5a4a3a'; } else { w.appendChild(el('b', '', '아직 듣지 못한 말씀')); w.appendChild(el('small', '', '이야기 속에서, 또는 누군가에게서 듣게 돼요')); } n.appendChild(w); }
    body.appendChild(n);
    const a = el('div', 'note'); a.appendChild(el('div', '', `말씀 나눔 ${this.solved()} / ${this.total()}`)).style.cssText = 'font-size:13px;font-weight:700;color:var(--gold);margin-bottom:6px'; const l = el('div', 'list');
    for (const k of Object.keys(LR.ask)) { const st = gs.asked[k] || 0, it = el('div', 'it' + (st === 2 ? '' : ' off')); it.appendChild(el('span', 'dot')); const d = el('div'); d.appendChild(el('b', '', nmOf(k) + ' ')); d.appendChild(el('span', '', st === 2 ? '말씀을 나눴어요' : gs.step === 'free' ? (!gs.heard[LR.ask[k].ans] ? '답할 말씀을 아직 못 들었어요' : '물음이 있어요') : '자유 시간에 만날 수 있어요')); it.appendChild(d); l.appendChild(it); }
    a.appendChild(l); body.appendChild(a);
  },
  saveHeard() { try { const M = meta(); M.heard = M.heard || {}; const o = {}; for (const k of Object.keys(LR.heard)) if (gs.heard && gs.heard[k]) o[k] = LR.heard[k].slice(0, 4); M.heard[EC.ep] = o; M.helped = Object.assign({}, M.helped, { [EC.ep]: this.witness() }); saveMeta(M); } catch (e) {} },
  endWords(box) {
    this.saveHeard();
    const ks = Object.keys(LR.heard).filter((k) => gs.heard && gs.heard[k]); if (!ks.length) return;
    const n = el('div', 'note'); n.appendChild(el('div', '', '이 도시에서 마음에 새긴 말씀')).style.cssText = 'font-size:13px;font-weight:700;color:var(--gold);margin-bottom:4px';
    const tip = el('div', 'mut', '가장 마음에 남은 말씀 하나를 눌러 간직하세요. 말씀 수첩에 별표로 남아요.'); tip.style.cssText = 'font-size:13px;margin-bottom:6px'; n.appendChild(tip);
    const M0 = meta(); let keep = (M0.keep || {})[EC.ep] || null; const rows = [];
    const draw = () => rows.forEach(([k, r]) => { const on = keep === k; r.style.borderColor = on ? 'var(--gold)' : 'var(--line)'; r.style.background = on ? 'rgba(226,182,92,.14)' : 'transparent'; r.querySelector('.st').textContent = on ? '★ 간직한 말씀' : '☆'; });
    ks.forEach((k) => { const [, full, c] = LR.heard[k]; const r = el('button'); r.style.cssText = 'display:block;width:100%;text-align:left;font-size:14px;line-height:1.55;margin-bottom:6px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:transparent;color:var(--sand)'; r.setAttribute('aria-label', `${c} 간직하기`);
      r.appendChild(el('span', '', full + ' ')); r.appendChild(el('b', '', c)).style.cssText = 'color:var(--gold);font-size:12px;white-space:nowrap'; r.appendChild(el('span', 'st', '')).style.cssText = 'display:block;color:var(--gold);font-size:12px;margin-top:2px';
      r.onclick = () => { keep = k; const M = meta(); M.keep = Object.assign({}, M.keep, { [EC.ep]: k }); saveMeta(M); draw(); tone(880, .06, 'triangle', .04); }; rows.push([k, r]); n.appendChild(r); });
    draw();
    const miss = Object.keys(LR.heard).length - ks.length; if (miss) n.appendChild(el('div', 'mut', `아직 듣지 못한 말씀이 ${miss}개 있어요.`)).style.fontSize = '13px';
    box.appendChild(n);
    const f = el('p', 'mut', `이 장의 성경 본문은 ${LR.text || ''}이에요. 이름 옆에 ‘성경’ 표시가 있는 사람만 성경 인물이고, 나머지 마을 사람과 대사는 이해를 돕기 위해 지어낸 이야기예요. 성경을 펴서 직접 읽어 보세요.`); f.style.fontSize = '13px'; box.appendChild(f);
  },
  made() {}, wsNote() {},
  night() {
    const guests = [...(LR.hosts || []), ...Object.keys(LR.ask).filter((k) => gs.asked[k] === 2)].filter((k, i, A) => A.indexOf(k) === i && E[k]);
    const Q = LR.recall.map((q) => Object.assign({}, q, { by: guests.includes(q.by) ? q.by : LR.hosts[0] }));
    Q.push(...this.review(2).map((q, i) => Object.assign(q, { by: LR.hosts[i % LR.hosts.length] })));
    let i = 0, score = 0;
    return overlay((box, close) => {
      box.appendChild(el('div', 'mut', LR.nightKick)).style.cssText = 'color:var(--gold);font-weight:700';
      box.appendChild(el('h2', '', LR.nightTitle)).style.fontSize = '22px';
      const wn = this.witness(); let prev = ''; try { const M = meta(), ORD = ['lystra', 'derbe', 'antioch', 'return'], CN = { lystra: '리스트라', derbe: '데르베', antioch: '피시디아 안티오키아' }, i0 = ORD.indexOf(EC.ep); if (i0 > 0) { const pe = ORD[i0 - 1], ph = (M.helped || {})[pe]; if (ph && ph.length) prev = ` ${CN[pe]}에서 만난 ${ph.slice(0, 3).join(', ')}의 안부를 전하자 모두 반가워했어요.`; } } catch (e) {}
      const intro = el('p', 'mut', `오늘 함께 앉은 사람 ${guests.length + 3}명.${wn.length ? ` 낮에 말씀을 나눈 ${wn.join(', ')}도 찾아왔어요.` : ' 낮에 말씀을 나눈 사람이 없어 자리가 조금 비었어요.'}${prev} 사람들이 오늘 있었던 일을 물어요. 직접 보고 들은 대로 답해 주세요.`); box.appendChild(intro);
      const body = el('div'); body.style.cssText = 'display:flex;flex-direction:column;gap:10px'; box.appendChild(body);
      window.__nightQ = Q;
      const show = () => {
        window.__nightI = i; body.innerHTML = ''; const q = Q[i], e = E[q.by];
        const row = el('div', 'rq'); const cv = document.createElement('canvas'); cv.width = 24; cv.height = 26; cv.getContext('2d').drawImage(ART.sprite(e.sp, 0, 0), 4, 2); row.appendChild(cv);
        const tx = el('div'); tx.appendChild(el('b', '', `${nmOf(q.by)} · ${i + 1}/${Q.length}`)).style.cssText = 'display:block;color:var(--gold);font-size:14px'; tx.appendChild(el('span', '', q.q)).style.cssText = "font-family:'Noto Serif KR',serif;font-size:16px;line-height:1.6;white-space:pre-line"; row.appendChild(tx); body.appendChild(row);
        const opts = el('div', 'ropt'); const ord = q.o.map((t, k) => [t, k]).sort((a, b) => dh(daySeed() + i * 7, a[1] + 3) - dh(daySeed() + i * 7, b[1] + 3));
        const fb = el('p', '', ''); fb.setAttribute('role', 'status'); fb.style.cssText = 'margin:0;font-size:15px';
        ord.forEach(([t, k]) => { const b = el('button', 'btn ghost', t); b.onclick = () => {
          const ok = k === 0; if (ok) { score++; sfx.ok(); } else tone(220, .15, 'square', .03);
          opts.querySelectorAll('button').forEach((x) => { x.disabled = true; if (x === b) x.style.borderColor = ok ? '#9fd48a' : '#e48a6a'; });
          fb.innerHTML = ''; fb.appendChild(el('b', '', ok ? '맞아요! ' : `실제로는 “${q.o[0]}” `)).style.color = ok ? '#9fd48a' : '#ffe2a8'; fb.appendChild(document.createTextNode(`${q.why} (${q.c})`));
          const nx = el('button', 'btn', i < Q.length - 1 ? '다음 사람' : '이야기 나눔 마치기'); nx.onclick = () => { if (i < Q.length - 1) { i++; show(); } else close({ happy: guests.length + 3, ok: 0, ids: guests, score, total: Q.length }); }; opts.appendChild(fb); opts.appendChild(nx); nx.focus();
        }; opts.appendChild(b); });
        body.appendChild(opts);
      };
      show();
    }).then((r) => { gs.nightScore = r.score; gs.nightTotal = r.total; if (r.score >= r.total - 1) apply({ faith: 1 }); toast(`오늘 일을 ${r.score}/${r.total} 바르게 전했어요`, 3); return r; });
  }
};
function embedEnd(box) {
  try { parent.postMessage({ paul: 'clear', ep: EC.ep }, '*'); } catch (e) {}
  box.querySelectorAll('a').forEach((a) => a.remove());
  const wq = (new URLSearchParams(location.search).get('w') || '').split('|');
  const b = el('button', 'btn', '오늘로 돌아가기 · 친구에게 답하기'); b.onclick = () => { try { parent.postMessage({ paul: 'next', ep: EC.ep }, '*'); } catch (e) {} };
  box.insertBefore(b, box.children[3] || null);
  if (wq.length === 2) { const w = el('p', '', `${wq[0]}의 고민 · “${wq[1]}” 이 길에서 들은 말씀 가운데 무엇을 건넬지 떠올려 보세요.`); w.style.cssText = 'font-size:14px;color:#ffe2a8;margin:0'; box.insertBefore(w, b); }
}

/* ---------- 놀이 장면 (미니게임) ---------- */
const MINI = {
  /* 공통 틀: 제목·설명·캔버스·방향 버튼 */
  frame(box, o) {
    box.appendChild(el('div', 'mut', o.kick)).style.cssText = 'color:var(--gold);font-weight:700';
    box.appendChild(el('h2', '', o.title)).style.fontSize = '21px';
    box.appendChild(el('p', 'mut', o.how)).style.fontSize = '14px';
    const c = document.createElement('canvas'); c.width = o.w; c.height = o.h; c.className = 'pix'; c.style.cssText = `width:100%;aspect-ratio:${o.w}/${o.h};image-rendering:pixelated;border-radius:10px;touch-action:none;background:#20303a;box-shadow:0 0 0 2px #0b1b27,0 0 0 4px #7a5634,0 0 0 5px #c9a14e,0 8px 20px rgba(0,0,0,.45)`; c.setAttribute('role', 'img'); c.setAttribute('aria-label', o.alt); box.appendChild(c);
    const st = el('p', '', ''); st.setAttribute('aria-live', 'polite'); st.style.cssText = 'text-align:center;min-height:24px;margin:0;font-weight:700'; box.appendChild(st);
    const pad = el('div'); pad.style.cssText = `display:grid;grid-template-columns:repeat(${o.keys.length},1fr);gap:8px`;
    const held = {}; const btns = o.keys.map(([k, label]) => { const b = el('button', 'btn ghost mbtn', label); b.style.cssText = 'min-height:64px;font-size:24px;touch-action:none'; b.setAttribute('aria-label', o.names ? o.names[k] : k);
      const on = (e) => { e.preventDefault(); held[k] = 1; o.press && o.press(k); }, off = () => { held[k] = 0; };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); pad.appendChild(b); return b; });
    box.appendChild(pad);
    const KM = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D', a: 'L', d: 'R', w: 'U', s: 'D', A: 'L', D: 'R', W: 'U', S: 'D' };
    const kd = (e) => { const k = KM[e.key]; if (!k || !o.keys.some(([x]) => x === k)) return; e.preventDefault(); e.stopPropagation(); if (!held[k]) o.press && o.press(k); held[k] = 1; }, ku = (e) => { const k = KM[e.key]; if (k) held[k] = 0; };
    window.addEventListener('keydown', kd, true); window.addEventListener('keyup', ku, true);
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    return { c, g, st, held, cleanup() { window.removeEventListener('keydown', kd, true); window.removeEventListener('keyup', ku, true); } };
  },
  loop(fn) { let raf = 0, last = performance.now(); const t = (now) => { const dt = Math.min(.05, (now - last) / 1000); last = now; if (fn(dt) !== false) raf = requestAnimationFrame(t); }; raf = requestAnimationFrame(t); return () => cancelAnimationFrame(raf); },
  endPanel(box, F, lines, btnText, done) {
    F.cleanup(); const sv = this.lastGood === undefined ? null : this.lastGood; this.lastGood = undefined;
    if (sv !== null) { try { const EP = ({ ch1: 'lystra', ch2: 'derbe', ch3: 'antioch', ch4: 'return' })[(location.pathname.match(/\/(ch\d)\//) || [])[1]] || 'rpg'; const SK = 'paul-stars', S = JSON.parse(localStorage.getItem(SK) || '{}'); const e = S[EP] = S[EP] || {}; const key = ((box.querySelector('h2') || {}).textContent || 'g').slice(0, 12); const n = sv ? 3 : 2; if (!(e[key] >= n)) { e[key] = n; localStorage.setItem(SK, JSON.stringify(S)); } } catch (e2) {} const s = el('div', 'mstars', sv ? '★★★' : '★★☆'); box.appendChild(s); try { if (localStorage.getItem('paul-vib') !== '0' && navigator.vibrate) navigator.vibrate(sv ? [20, 40, 20] : 40); } catch (e) {} }
    const p = el('div', 'note'); lines.forEach((l, i) => p.appendChild(el(i ? 'p' : 'b', '', l)).style.cssText = i ? 'margin:4px 0 0;font-size:14px' : 'color:var(--gold)'); box.appendChild(p);
    const b = el('button', 'btn', btnText); b.onclick = done; box.appendChild(b); b.focus();
  },
  spr(spec, dir, fr) { try { return ART.sprite(spec, dir, fr); } catch (e) { return null; } },

  /* 1. 리스트라: 군중을 헤치고 제사를 막아라 (3줄 달리기) */
  crowd() {
    return overlay((box, close) => {
      const W = 120, H = 168, LX = [24, 60, 96];
      let lane = 1, t = 0, dist = 0, hits = 0, inv = 0, spawn = .6, obs = [], ended = false, stopped;
      const LEN = 20;
      const F = this.frame(box, { kick: '사도 14,13-14 · 몸으로 막기', title: '군중을 헤치고 제사를 막아라!', how: '사제가 황소를 끌고 제단으로 가고 있어요. ◀ ▶로 줄을 바꿔 사람들과 황소를 피하며 앞으로 달려가세요. 부딪치면 잠깐 멈춰요.', w: W, h: H, alt: '세 줄로 나뉜 길 위로 화환 든 사람들과 황소가 내려오고, 아래에서 내가 달려 올라가는 장면', keys: [['L', '◀'], ['R', '▶']], names: { L: '왼쪽 줄로', R: '오른쪽 줄로' }, press: (k) => { if (ended) return; lane = Math.max(0, Math.min(2, lane + (k === 'L' ? -1 : 1))); tone(520, .03, 'square', .02); } });
      const kinds = [[SPEC.att || SPEC.man, '화환'], [SPEC.man, '구경꾼'], [SPEC.wom || SPEC.man, '구경꾼'], [SPEC.ox || SPEC.man, '황소']];
      const finish = () => { if (ended) return; ended = true; stopped && stopped(); const good = hits <= 1;
        this.lastGood = good; this.endPanel(box, F, [good ? '제단 앞에 닿았다! 사제가 놀라 멈춰 선다.' : '숨이 턱에 차지만, 겨우 제단 앞에 닿았다.', `부딪친 횟수 ${hits}번`, '바르나바와 바오로가 옷을 찢으며 군중 속으로 뛰어든다. (사도 14,14)'], '계속', () => close({ hits, good })); };
      window.__mini = { win: () => { hits = 0; finish(); } };
      stopped = this.loop((dt) => {
        if (ended) return false; t += dt; inv = Math.max(0, inv - dt);
        const sp = inv > 0 ? 8 : 34 + t * 1.2; dist += sp * dt;
        spawn -= dt; if (spawn <= 0) { spawn = Math.max(.42, .9 - t * .02) + Math.random() * .3; const l = Math.floor(Math.random() * 3); const k = kinds[Math.floor(Math.random() * kinds.length)]; obs.push({ l, y: -20, k }); if (t > 6 && Math.random() < .35) obs.push({ l: (l + 1 + Math.floor(Math.random() * 2)) % 3, y: -46, k: kinds[1] }); }
        for (const o of obs) { o.y += (sp + 18) * dt; if (!o.hit && o.l === lane && o.y > H - 44 && o.y < H - 18 && inv <= 0) { o.hit = 1; hits++; inv = .9; F.st.textContent = o.k[1] === '황소' ? '황소에게 밀렸다!' : '사람들과 부딪쳤다!'; sfx.thud(); buzz(40); } }
        obs = obs.filter((o) => o.y < H + 30);
        const g = F.g; g.fillStyle = '#c9a874'; g.fillRect(0, 0, W, H); g.fillStyle = '#b8955e'; for (let y = ((dist * 2) % 16) - 16; y < H; y += 16) { g.fillRect(40, y, 2, 8); g.fillRect(78, y, 2, 8); }
        g.fillStyle = '#7d9a4a'; g.fillRect(0, 0, 6, H); g.fillRect(W - 6, 0, 6, H);
        const prog = Math.min(1, dist / (LEN * 40)); g.fillStyle = '#ebe5d9'; g.fillRect(30, 2, 60, 10); g.fillStyle = '#6d6273'; g.fillRect(34, 4, 52, 6); if (prog > .8) { g.fillStyle = '#efe4cf'; g.fillRect(30, 12, 60, 4 + (prog - .8) * 60); }
        for (const o of obs) { const s = this.spr(o.k[0], 0, Math.floor(t * 6) % 2); if (s) g.drawImage(s, LX[o.l] - 8, Math.round(o.y)); if (o.k[1] === '화환') { g.fillStyle = '#e889a0'; g.fillRect(LX[o.l] - 4, Math.round(o.y) + 2, 8, 2); } }
        const me = this.spr(SPEC.me, 3, Math.floor(t * 8) % 2); if (me && !(inv > 0 && Math.floor(t * 12) % 2)) g.drawImage(me, LX[lane] - 8, H - 40);
        g.fillStyle = 'rgba(15,36,51,.85)'; g.fillRect(4, H - 8, W - 8, 4); g.fillStyle = '#e2b65c'; g.fillRect(4, H - 8, (W - 8) * prog, 4);
        if (prog >= 1) finish();
      });
    });
  },

  /* 2. 데르베: 돌에 맞은 바오로를 부축하며 걷기 (균형 잡기) */
  support() {
    return overlay((box, close) => {
      const W = 160, H = 110; let x = 0, v = 0, t = 0, out = 0, ended = false, stopped, push = 0;
      const DUR = 16;
      const F = this.frame(box, { kick: '사도 14,20 · 부축하기', title: '바오로를 부축해 데르베까지', how: '어제 돌에 맞은 바오로가 비틀거려요. ◀ ▶를 눌러 몸이 가운데 금빛 칸에 머물도록 받쳐 주세요.', w: W, h: H, alt: '비틀거리는 바오로를 내가 어깨로 부축하며 길을 걷는 장면과 균형 막대', keys: [['L', '◀'], ['R', '▶']], names: { L: '왼쪽으로 받치기', R: '오른쪽으로 받치기' }, press: (k) => { v += k === 'L' ? -.55 : .55; } });
      const finish = () => { if (ended) return; ended = true; stopped && stopped(); const good = out < 3;
        this.lastGood = good; this.endPanel(box, F, [good ? '바오로가 내 어깨에 기대 끝까지 걸었다.' : '몇 번 휘청였지만, 함께 성문까지 왔다.', `휘청인 시간 ${out.toFixed(1)}초`, '바오로: “고맙소. 이 어깨가 오늘 내 지팡이였소.”'], '데르베 성문으로', () => close({ out, good })); };
      window.__mini = { win: () => { out = 0; finish(); } };
      stopped = this.loop((dt) => {
        if (ended) return false; t += dt; push -= dt; if (push <= 0) { push = .5 + Math.random() * .7; v += (Math.random() - .5) * (1.1 + t * .05); }
        v += x * .9 * dt; v *= .985; x += v * dt; x = Math.max(-1.2, Math.min(1.2, x)); if (Math.abs(x) >= 1.2) v *= -.3;
        const inZone = Math.abs(x) < .35; if (!inZone) out += dt; F.st.textContent = inZone ? '좋아요, 그대로!' : x < 0 ? '왼쪽으로 기울어요!' : '오른쪽으로 기울어요!';
        const g = F.g; g.fillStyle = '#d9c38f'; g.fillRect(0, 0, W, H); g.fillStyle = '#c9b07a'; for (let i = 0; i < 10; i++) g.fillRect(((i * 37 - t * 30) % (W + 20) + W + 20) % (W + 20) - 10, 30 + (i * 13) % 40, 6, 2);
        g.fillStyle = '#7d9a4a'; g.fillRect(0, 0, W, 18); g.fillStyle = '#a8423a'; g.fillRect(W - 30, 4, 24, 12); g.fillStyle = '#efe4cf'; g.fillRect(W - 28, 8, 20, 8);
        g.save(); g.translate(80, 78); g.rotate(x * .35); g.scale(2, 2); const p = this.spr(SPEC.paul, 2, Math.floor(t * 4) % 2), m = this.spr(SPEC.me, 2, Math.floor(t * 4) % 2); if (p) g.drawImage(p, -14, -26); if (m) g.drawImage(m, -2, -26); g.restore();
        g.fillStyle = 'rgba(15,36,51,.85)'; g.fillRect(10, H - 12, W - 20, 8); g.fillStyle = '#e2b65c'; g.fillRect(80 - 23, H - 12, 46, 8); g.fillStyle = '#efe4cf'; g.fillRect(Math.round(80 + x * 58) - 2, H - 14, 4, 12);
        g.fillStyle = '#e2b65c'; g.fillRect(10, 4 + 16, (W - 20) * Math.min(1, t / DUR), 2);
        if (t >= DUR) finish();
      });
    });
  },

  /* 3. 피시디아 안티오키아: 경비병을 피해 원로 후보들 집 찾아가기 (잠입) */
  sneak() {
    return overlay((box, close) => {
      const C = 12, GW = 11, GH = 13, W = GW * C, H = GH * C;
      const MAP = ['###########', '#D...#...D#', '#.##.#.##.#', '#.........#', '###.###.###', '#.........#', '#.##...##.#', '#....#....#', '##.#.#.#.##', '#....D....#', '#.###.###.#', '#....S....#', '###########'];
      const doors = []; let me = null; MAP.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'D') doors.push({ x, y, done: 0 }); if (ch === 'S') me = { x, y }; }));
      const start = { ...me }; let check = { ...me };
      const guards = [{ path: [[1, 3], [9, 3]], p: 0, d: 1, x: 1, y: 3, sp: 2.2 }, { path: [[1, 5], [9, 5]], p: 1, d: -1, x: 9, y: 5, sp: 1.9 }, { path: [[1, 7], [4, 7]], p: 0, d: 1, x: 1, y: 7, sp: 1.6 }, { path: [[6, 7], [9, 7]], p: 1, d: -1, x: 9, y: 7, sp: 1.6 }];
      let caught = 0, t = 0, ended = false, stopped, flash = 0;
      const wall = (x, y) => !MAP[y] || MAP[y][x] === undefined || MAP[y][x] === '#';
      const F = this.frame(box, { kick: '사도 14,23 · 밤길', title: '경비병을 피해 원로 후보들을 데려오기', how: '오늘 밤 원로를 세우려면 세 집(금빛 문)을 몰래 들러야 해요. 방향 버튼으로 한 칸씩 움직이세요. 등불 빛에 들키면 마지막으로 들른 곳으로 돌아가요.', w: W, h: H, alt: '어두운 골목길 지도. 등불을 든 경비병들이 오가고, 금빛 문 세 곳을 찾아가야 하는 장면', keys: [['L', '◀'], ['U', '▲'], ['D', '▼'], ['R', '▶']], names: { L: '왼쪽', U: '위', D: '아래', R: '오른쪽' },
        press: (k) => { if (ended) return; const [dx, dy] = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }[k]; if (!wall(me.x + dx, me.y + dy)) { me.x += dx; me.y += dy; tone(300, .02, 'triangle', .02); const dr = doors.find((o) => o.x === me.x && o.y === me.y && !o.done); if (dr) { dr.done = 1; check = { ...me }; sfx.ok(); F.st.textContent = `문을 두드렸다. “…가겠소.” (${doors.filter((o) => o.done).length}/3)`; if (doors.every((o) => o.done)) setTimeout(finish, 500); } } } });
      const finish = () => { if (ended) return; ended = true; stopped && stopped(); const good = caught <= 1;
        this.lastGood = good; this.endPanel(box, F, [good ? '세 집 모두 조용히 다녀왔다. 원로 후보들이 하나둘 율리아의 집으로 모인다.' : '몇 번 들킬 뻔했지만, 세 사람 모두 모임에 왔다.', `들킨 횟수 ${caught}번`, '숨어 지내던 공동체가 오늘 밤 한자리에 모인다.'], '율리아의 집으로', () => close({ caught, good })); };
      window.__mini = { win: () => { doors.forEach((o) => (o.done = 1)); caught = 0; finish(); } };
      stopped = this.loop((dt) => {
        if (ended) return false; t += dt; flash = Math.max(0, flash - dt);
        for (const gd of guards) { const [a, b] = gd.path; const tx = gd.d > 0 ? b : a; const dx = Math.sign(tx[0] - gd.x), dy = Math.sign(tx[1] - gd.y); gd.x += dx * gd.sp * dt; gd.y += dy * gd.sp * dt; if (Math.abs(gd.x - tx[0]) < .05 && Math.abs(gd.y - tx[1]) < .05) { gd.x = tx[0]; gd.y = tx[1]; gd.d *= -1; } gd.fx = dx || gd.fx || 1;
          if (Math.hypot(gd.x - me.x, gd.y - me.y) < 1.25 && flash <= 0) { caught++; flash = 1.2; me = { ...check }; F.st.textContent = '경비병: “거기 누구냐!” …얼른 물러섰다.'; sfx.thud(); buzz(60); } }
        const g = F.g; g.fillStyle = '#10161f'; g.fillRect(0, 0, W, H);
        MAP.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '#') { g.fillStyle = '#4a4050'; g.fillRect(x * C, y * C, C, C); g.fillStyle = '#5f5468'; g.fillRect(x * C, y * C, C, 3); g.fillStyle = '#3a3242'; g.fillRect(x * C, y * C + C - 2, C, 2); } else { g.fillStyle = (x + y) % 2 ? '#2b3547' : '#2f394c'; g.fillRect(x * C, y * C, C, C); } }));
        for (const o of doors) { g.fillStyle = o.done ? '#5a4a3a' : '#e2b65c'; g.fillRect(o.x * C + 2, o.y * C + 1, C - 4, C - 2); if (!o.done) { g.fillStyle = `rgba(247,210,122,${.25 + Math.sin(t * 4) * .15})`; g.fillRect(o.x * C - 2, o.y * C - 2, C + 4, C + 4); } }
        for (const gd of guards) { const gx = gd.x * C + C / 2, gy = gd.y * C + C / 2; const gr = g.createRadialGradient(gx, gy, 2, gx, gy, C * 1.6); gr.addColorStop(0, 'rgba(255,190,90,.45)'); gr.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = gr; g.fillRect(gx - C * 2, gy - C * 2, C * 4, C * 4); g.fillStyle = '#8a3a2a'; g.fillRect(gx - 3, gy - 4, 6, 8); g.fillStyle = '#e0ae86'; g.fillRect(gx - 2, gy - 6, 4, 3); g.fillStyle = '#f0a43a'; g.fillRect(gx + 3 * gd.fx, gy - 2, 2, 2); }
        const mx = me.x * C + C / 2, my = me.y * C + C / 2; g.fillStyle = 'rgba(247,231,180,.25)'; g.beginPath(); g.arc(mx, my, 7, 0, 7); g.fill(); g.fillStyle = flash > 0 && Math.floor(t * 10) % 2 ? '#e48a6a' : '#d24a3a'; g.fillRect(mx - 3, my - 3, 6, 7); g.fillStyle = '#e2b48c'; g.fillRect(mx - 2, my - 6, 4, 3);
        const vg = g.createRadialGradient(mx, my, C, mx, my, C * 5); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
      });
    });
  },

  /* 4. 시리아 안티오키아: 바람길을 따라 항해하기 */
  sail() {
    return overlay((box, close) => {
      const W = 160, H = 100; let y = 50, v = 0, t = 0, off = 0, ended = false, stopped, band = 50;
      const DUR = 18;
      const F = this.frame(box, { kick: '사도 14,26 · 바닷길', title: '아탈리아에서 시리아로', how: '바람이 부는 길(밝은 물길)을 따라가야 배가 빨리 가요. ▲ ▼로 배를 물길 안에 두세요.', w: W, h: H, alt: '지중해 위를 오른쪽으로 나아가는 돛단배와 위아래로 굽이치는 밝은 바람길', keys: [['U', '▲'], ['D', '▼']], names: { U: '위로', D: '아래로' }, press: (k) => { v += k === 'U' ? -22 : 22; } });
      const finish = () => { if (ended) return; ended = true; stopped && stopped(); const good = off < 4;
        this.lastGood = good; this.endPanel(box, F, [good ? '바람을 잘 탔다! 배가 예정보다 빨리 셀레우키아에 닿는다.' : '바람을 몇 번 놓쳤지만, 무사히 시리아 해안이 보인다.', `바람을 놓친 시간 ${off.toFixed(1)}초`, '뱃사람: “바람은 붙잡는 게 아니라 맡기는 거요.”'], '오론테스 강으로', () => close({ off, good })); };
      window.__mini = { win: () => { off = 0; finish(); } };
      stopped = this.loop((dt) => {
        if (ended) return false; t += dt; band = 50 + Math.sin(t * .9) * 22 + Math.sin(t * 2.1) * 8; v *= .9; y += v * dt * 3; y = Math.max(10, Math.min(H - 10, y));
        const inB = Math.abs(y - band) < 13; if (!inB) off += dt; F.st.textContent = inB ? '순풍!' : '바람을 놓쳤어요!';
        const g = F.g; g.fillStyle = '#2c5f7e'; g.fillRect(0, 0, W, H);
        for (let x = 0; x < W; x += 2) { const b = 50 + Math.sin((t + (x - 40) / 60) * .9) * 22 + Math.sin((t + (x - 40) / 60) * 2.1) * 8; g.fillStyle = 'rgba(160,215,232,.35)'; g.fillRect(x, b - 13, 2, 26); }
        for (let i = 0; i < 30; i++) { const xx = ((i * 41 - t * 40) % (W + 10) + W + 10) % (W + 10), yy = (i * 23) % H; g.fillStyle = 'rgba(220,240,245,.5)'; g.fillRect(xx, yy, 3, 1); }
        const bx = 40, by = Math.round(y); g.fillStyle = '#5a3d25'; g.fillRect(bx - 10, by, 20, 4); g.fillStyle = '#7a5634'; g.fillRect(bx - 10, by, 20, 1); g.fillStyle = '#4a3523'; g.fillRect(bx, by - 12, 1, 12); g.fillStyle = '#efe4cf'; g.fillRect(bx - 7, by - 11, 7, 9); g.fillRect(bx + 1, by - 10, 6, 8); g.fillStyle = '#a8423a'; g.fillRect(bx - 7, by - 7, 14, 1);
        const pr = Math.min(1, t / DUR); g.fillStyle = '#c9b58f'; g.fillRect(W - 8 + (1 - pr) * 40, 0, 40, H); g.fillStyle = 'rgba(15,36,51,.85)'; g.fillRect(6, 4, W - 12, 4); g.fillStyle = '#e2b65c'; g.fillRect(6, 4, (W - 12) * pr, 4);
        if (t >= DUR) finish();
      });
    });
  },

  /* 5. 시리아 안티오키아: 겪은 일을 순서대로 보고하기 */
  order(events) {
    return overlay((box, close) => {
      box.appendChild(el('div', 'mut', '사도 14,27 · 교회 앞 보고')).style.cssText = 'color:var(--gold);font-weight:700';
      box.appendChild(el('h2', '', '겪은 일을 순서대로 전하기')).style.fontSize = '21px';
      box.appendChild(el('p', 'mut', '교회 사람들이 귀를 기울여요. 첫 선교 여행에서 일어난 일을 처음부터 차례로 눌러 이야기해 주세요.')).style.fontSize = '14px';
      const told = el('ol'); told.style.cssText = 'margin:0;padding-left:22px;font-size:14px;line-height:1.6;color:#ffe2a8'; box.appendChild(told);
      const st = el('p', '', ''); st.setAttribute('role', 'status'); st.style.cssText = 'min-height:22px;margin:0;font-size:14px'; box.appendChild(st);
      const grid = el('div'); grid.style.cssText = 'display:flex;flex-direction:column;gap:6px'; box.appendChild(grid);
      let next = 0, miss = 0; const shuffled = events.map((e, i) => [e, i]).sort((a, b) => dh(daySeed(), a[1] * 7 + 3) - dh(daySeed(), b[1] * 7 + 3));
      window.__mini = { order: () => events.map((e) => e[0]) };
      shuffled.forEach(([[txt, cite], i]) => { const b = el('button', 'btn ghost', txt); b.style.cssText = 'min-height:44px;font-size:15px;text-align:left;justify-content:flex-start;white-space:normal;line-height:1.4;padding:8px 12px'; b.onclick = () => {
        if (i === next) { next++; b.disabled = true; b.style.opacity = '.35'; told.appendChild(el('li', '', `${txt} (${cite})`)); sfx.ok(); st.textContent = '사람들이 고개를 끄덕인다.';
          if (next === events.length) { const p = el('div', 'note'); p.appendChild(el('b', '', miss <= 2 ? '온 교회가 숨죽여 들었다!' : '조금 헷갈렸지만, 모두 끝까지 들었다.')).style.color = 'var(--gold)'; p.appendChild(el('p', '', `헷갈린 횟수 ${miss}번`)).style.cssText = 'margin:4px 0 0;font-size:14px'; box.appendChild(p); const c = el('button', 'btn', '계속'); c.onclick = () => close({ miss, good: miss <= 2 }); box.appendChild(c); c.focus(); } }
        else { miss++; tone(220, .12, 'square', .03); st.textContent = `그건 조금 뒤의 일이에요. 지금은 ${next === 0 ? '여행의 시작' : `“${events[next - 1][0]}” 다음`}을 떠올려 보세요.`; b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400); } };
        grid.appendChild(b); });
    });
  }
};

window.__MINI = MINI;
/* ---------- 천막 공방 ---------- */
const RECIPE = [
  { name: '바오로의 해진 천막 깁기', need: { thread: 1, hair: 1 }, marks: 6, speed: 46, desc: '먼 길에 해진 바오로의 천막을 그물 실로 깁는다.', reward: '믿음 +1 · 무화과 과자' },
  { name: '아이들 쉼터 그늘막', need: { leather: 1, thread: 1 }, marks: 7, speed: 56, desc: '분수 옆 아이들이 이야기를 들을 작은 그늘막.', reward: '공동체 +1 · 그물 조각(기억 상자 물건)' },
  { name: '온 교회가 모일 큰 차양', need: { hair: 1, thread: 1, leather: 1 }, marks: 8, speed: 66, desc: '모임의 집에 다 들어갈 수 없는 사람들을 위한 큰 차양.', reward: '숨은 말씀 카드 · 잔치 손님이 오래 기다리고, 아침에 체력 +1' }
];
const matIcon = (k, size = 10) => { const c = document.createElement('canvas'); c.width = c.height = 10; c.getContext('2d').drawImage(ART.food(k), 0, 0); return c; };
function wsPreview(lv) {
  const c = document.createElement('canvas'); c.width = 80; c.height = 56; c.className = 'pix'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', ['낡은 돗자리만 있는 빈 공방', '바느질 틀에 검은 천이 걸린 공방', '줄무늬 차양을 친 공방', '검은 염소털 천막이 선 공방'][lv]);
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; const WX = ART.ws.x * T - 16, WY = ART.ws.y * T - 34; g.translate(-WX, -WY);
  g.drawImage(ART.G, WX, WY, 80, 56, WX, WY, 80, 56); ART.workshop(g, lv, performance.now() / 1000, 'ground'); ART.workshop(g, lv, performance.now() / 1000, 'mid'); ART.workshop(g, lv, performance.now() / 1000, 'top'); return c;
}
async function workshopMenu() {
  if (!gs.f.wsIntro) {
    gs.f.wsIntro = 1; view.cine = true;
    await say(null, '성문 옆, 낡은 돗자리와 바느질 틀이 놓인 빈 공방이다. 바오로가 떠나기 전 쓰던 자리라고 한다.');
    await say(E.barn, '{n}, 바오로의 천막이 먼 길에 다 해졌소. 리스트라부터 익힌 솜씨, 마지막으로 한번 봅시다.', 'joy');
    await say('me', '(밧줄과 그물 실, 가죽이 있으면 고칠 수 있겠다.)');
    hideDlg(); view.cine = false;
  }
  for (;;) {
    const v = await overlay((box, close) => {
      const lv = gs.ws || 0;
      box.appendChild(el('div', 'mut', '사도 18,3')).style.cssText = 'color:var(--gold);font-weight:700';
      box.appendChild(el('h2', '', `천막 공방 · ${lv} 단계`)).style.fontSize = '24px';
      box.appendChild(wsPreview(lv));
      const mats = el('div', 'mats'); for (const k of ['hair', 'thread', 'leather']) { const d = el('div'); d.appendChild(matIcon(k)); d.appendChild(el('b', '', String(gs.mat[k] || 0))); d.appendChild(el('span', '', MAT[k][0])); mats.appendChild(d); } box.appendChild(mats);
      const steps = el('div', 'list'); RECIPE.forEach((r, i) => { const it = el('div', 'it' + (i < lv ? '' : ' off')); it.appendChild(el('span', 'dot')); const d = el('div'); d.appendChild(el('b', '', `${i + 1}단계 · ${r.name} `)); d.appendChild(el('span', '', i < lv ? '완성 ' + '★'.repeat((gs.wsStars || [])[i] || 1) : r.reward)); it.appendChild(d); steps.appendChild(it); }); box.appendChild(steps);
      if (lv >= 3) { box.appendChild(el('p', '', '모임의 집 앞에 큰 차양이 섰다. 오늘 밤 온 교회가 이 그늘에 모일 것이다.')).style.fontFamily = "'Noto Serif KR',serif";
        const dn = el('div', 'note'); dn.appendChild(el('div', '', '천막 꾸미기')).style.cssText = 'font-size:13px;font-weight:700;color:var(--gold);margin-bottom:6px'; dn.appendChild(el('div', 'mut', '보따리에 있는 물건으로 천막을 꾸며요. 누를 때마다 바뀌어요.')).style.fontSize = '13px';
        const sr = el('div', 'mats'); sr.style.gridTemplateColumns = 'repeat(4,minmax(0,1fr))'; const own = Object.keys(gs.inv || {}).filter((k) => ['relic', 'gift', 'token'].includes(IT[k].c));
        ['왼쪽 줄', '오른쪽 줄', '앞 왼쪽', '앞 오른쪽'].forEach((lab, i) => { const b = el('button', ''); b.style.cssText = 'background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:6px 2px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11px;min-height:64px';
          const up = () => { b.innerHTML = ''; const k = gs.deco[i]; if (k) b.appendChild(matIcon(k)); else b.appendChild(el('span', 'mut', '＋')); b.appendChild(el('span', '', k ? IT[k].n : lab)); }; up();
          b.onclick = () => { const cur = own.indexOf(gs.deco[i]); gs.deco[i] = cur + 1 < own.length ? own[cur + 1] : null; up(); tone(700, .04, 'triangle', .03); }; sr.appendChild(b); });
        dn.appendChild(sr); box.appendChild(dn); }
      else {
        const r = RECIPE[lv], n = el('div', 'note');
        n.appendChild(el('div', '', `다음 작품 · ${r.name}`)).style.cssText = 'font-size:13px;font-weight:700;color:var(--gold)'; n.appendChild(el('div', '', r.desc)).style.fontSize = '14px'; ECON.wsNote(n, lv);
        const lack = Object.entries(r.need).filter(([k, v]) => (gs.mat[k] || 0) < v);
        n.appendChild(el('div', 'mut', '필요: ' + Object.entries(r.need).map(([k, v]) => `${MAT[k][0]} ${gs.mat[k] || 0}/${v}`).join(' · '))).style.marginTop = '4px';
        if (lack.length) n.appendChild(el('div', 'mut', '구할 곳: ' + lack.map(([k]) => `${MAT[k][0]}(${MAT[k][1]})`).join(', '))).style.fontSize = '13px';
        box.appendChild(n);
        const can = !lack.length && gs.step === 'free' && !gs.f.dinner;
        const b = el('button', 'btn', can ? '바느질하기' : gs.step !== 'free' || gs.f.dinner ? '오늘은 공방 일을 할 수 없어요' : '재료가 모자라요'); b.disabled = !can; if (!can) b.style.opacity = '.5'; b.onclick = () => close('sew'); box.appendChild(b);
      }
      const c = el('button', 'btn ghost', '닫기'); c.onclick = () => close(null); box.appendChild(c);
    });
    if (v !== 'sew') return;
    const r = RECIPE[gs.ws || 0], res = await stitchGame(r);
    if (!res) continue;
    for (const [k, n] of Object.entries(r.need)) gs.mat[k] -= n;
    gs.ws = (gs.ws || 0) + 1; gs.wsStars = gs.wsStars || []; gs.wsStars.push(res.stars); ECON.made(gs.ws - 1);
    sfx.card(); fx.white = .25; dust(ART.ws.x * T + 24, ART.ws.y * T + 12, 16, '#d9cfb8'); spark(ART.ws.x * T + 24, ART.ws.y * T, 24, '#f7d27a'); pillar(ART.ws.x * T + 24, ART.ws.y * T + 12, [255, 220, 140], 1.8); buzz(30);
    banner(`천막 공방 ${gs.ws}단계`, r.name);
    if (gs.ws === 1) { apply({ faith: 1 + (res.stars === 3 ? 1 : 0) }); await say(E.barn, '천막이 새것 같구려. 바오로가 보면 놀라겠소. 아, 루키오스가 무화과 과자를 두고 갔소.', 'joy'); hideDlg(); invAdd('figcake'); }
    if (gs.ws === 2) { apply({ com: 1 + (res.stars === 3 ? 1 : 0) }); await say(null, '분수 옆에 작은 그늘막을 쳤다. 아이들이 쪼르르 달려와 앉는다. 생선 장수가 고맙다며 해진 그물 조각을 준다.'); hideDlg(); invAdd('net'); }
    if (gs.ws === 3) { if (res.stars === 3) apply({ faith: 1 }); await say(E.barn, '이제 온 교회가 이 그늘 아래 모일 수 있겠소. 바오로는 늘 자기 손으로 일했지.', 'joy'); hideDlg(); await cardOverlay('flock'); }
    hideDlg(); save(); return;
  }
}
function stitchGame(r) {
  const help = !!SET.help, WIN = help ? 8 : 5, N = r.marks;
  return overlay((box, close) => {
    box.appendChild(el('div', 'mut', '천막 공방')).style.cssText = 'color:var(--gold);font-weight:700';
    box.appendChild(el('h2', '', r.name)).style.fontSize = '22px';
    box.appendChild(el('p', 'mut', '바늘이 금빛 표시 위에 올 때 [땀 뜨기]를 누르세요. 엉뚱한 곳을 누르면 실이 엉켜요. 세 번 엉키면 다시 해요.'));
    const c = document.createElement('canvas'); c.width = 160; c.height = 72; c.className = 'pix'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', '검은 천 위를 오가는 바늘과 바느질 자리'); box.appendChild(c);
    const st = el('p', '', ''); st.setAttribute('aria-live', 'polite'); st.style.cssText = 'text-align:center;min-height:24px;margin:0'; box.appendChild(st);
    const btn = el('button', 'btn', '땀 뜨기'); box.appendChild(btn);
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const marks = Array.from({ length: N }, (_, i) => ({ x: Math.round(22 + i * (116 / (N - 1))), done: false, perfect: false }));
    let nx = 12, dir = 1, sp = r.speed * (help ? .8 : 1), miss = 0, perfect = 0, raf = 0, last = 0, shake = 0, ended = false, parts = [], flash = 0;
    function tap() {
      if (ended) return; let best = null, bd = 99; for (const m of marks) if (!m.done) { const d = Math.abs(m.x - nx); if (d < bd) { bd = d; best = m; } }
      if (best && bd <= WIN) { best.done = true; best.perfect = bd <= 2; if (best.perfect) perfect++; sp *= 1.07; tone(best.perfect ? 1175 : 880, .07, 'triangle', .05); for (let k = 0; k < (best.perfect ? 12 : 6); k++) parts.push({ x: best.x, y: 36, vx: rnd(-20, 20), vy: rnd(-30, -6), t: 0, d: rnd(.4, .8), col: best.perfect ? '#f7d27a' : '#e9dfcc' }); st.textContent = best.perfect ? '완벽한 땀!' : '좋아요!'; buzz(12); }
      else { miss++; shake = .3; flash = .3; sfx.thud(); st.textContent = miss >= 3 ? '실이 엉켜 버렸어요…' : `실이 엉켰어요 (${miss}/3)`; buzz(60); }
      if (marks.every((m) => m.done)) finish(true); else if (miss >= 3) finish(false);
    }
    btn.onclick = tap; c.addEventListener('pointerup', tap);
    const key = (ev) => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); tap(); } };
    addEventListener('keydown', key, true);
    function paint(tn) {
      g.fillStyle = '#4a3a2c'; g.fillRect(0, 0, 160, 72); g.fillStyle = '#5c4835'; for (let x = 0; x < 160; x += 16) g.fillRect(x, 0, 1, 72);
      const sx = shake > 0 ? Math.round(Math.sin(tn * 70) * 2) : 0;
      g.fillStyle = '#6b4a2e'; g.fillRect(6 + sx, 18, 148, 2); g.fillRect(6 + sx, 52, 148, 2);
      g.fillStyle = '#3a3438'; g.fillRect(8 + sx, 20, 144, 32); for (let y = 20; y < 52; y += 2) { g.fillStyle = '#433d41'; g.fillRect(8 + sx, y, 144, 1); } for (let x = 8; x < 152; x += 3) { g.fillStyle = '#2e292c'; g.fillRect(x + sx, 20, 1, 32); }
      let px = null; for (const m of marks) { if (m.done) { g.fillStyle = m.perfect ? '#f7d27a' : '#e9dfcc'; g.fillRect(m.x - 1 + sx, 30, 3, 12); if (px !== null) { g.fillStyle = '#c9bfa8'; g.fillRect(px + 1 + sx, 36, m.x - px - 1, 1); } px = m.x; } else { const pul = .5 + Math.sin(tn * 6 + m.x) * .5; g.fillStyle = `rgba(247,210,122,${.45 + pul * .5})`; g.fillRect(m.x - WIN + sx, 24, WIN * 2 + 1, 2); g.fillStyle = '#f7d27a'; g.fillRect(m.x - 1 + sx, 22, 3, 3); g.fillStyle = '#5a4a3a'; g.fillRect(m.x + sx, 34, 1, 4); } }
      const x = Math.round(nx) + sx; g.fillStyle = '#261a14'; g.fillRect(x - 1, 4, 3, 30); g.fillStyle = '#e6e2ea'; g.fillRect(x, 5, 1, 28); g.fillStyle = '#ffffff'; g.fillRect(x, 5, 1, 4); g.fillStyle = '#c45a3a'; g.fillRect(x - 3, 2, 2, 6); g.fillRect(x - 6, 6, 4, 1);
      for (const p of parts) { g.globalAlpha = 1 - p.t / p.d; g.fillStyle = p.col; g.fillRect(Math.round(p.x + p.vx * p.t), Math.round(p.y + p.vy * p.t + 40 * p.t * p.t), 1, 1); } g.globalAlpha = 1;
      if (flash > 0) { g.fillStyle = `rgba(200,40,30,${flash})`; g.fillRect(0, 0, 160, 72); }
      g.fillStyle = '#f4ecdd'; g.font = '8px sans-serif'; g.fillText(`${marks.filter((m) => m.done).length}/${N}`, 6, 66); g.fillStyle = '#d0683f'; g.fillText('✕'.repeat(miss), 136, 66);
    }
    function loop(t) { const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; if (!ended) { nx += dir * sp * dt; if (nx > 148) { nx = 148; dir = -1; } if (nx < 12) { nx = 12; dir = 1; } shake = Math.max(0, shake - dt); flash = Math.max(0, flash - dt); parts.forEach((p) => (p.t += dt)); parts = parts.filter((p) => p.t < p.d); } paint(t / 1000); if (!ended) raf = requestAnimationFrame(loop); }
    raf = requestAnimationFrame(loop);
    window.__stitch = { get nx() { return nx; }, marks, tap };
    function finish(ok) {
      ended = true; cancelAnimationFrame(raf); removeEventListener('keydown', key, true); paint(performance.now() / 1000); btn.remove();
      const stars = miss === 0 ? 3 : miss === 1 ? 2 : 1;
      if (ok) { box.appendChild(el('div', 'stars', '★'.repeat(stars) + '☆'.repeat(3 - stars))); box.appendChild(el('p', 'mut', `완벽한 땀 ${perfect}개 · 엉킴 ${miss}번` + (stars === 3 ? ' · 보너스!' : ''))).style.textAlign = 'center'; const b = el('button', 'btn', '완성!'); b.onclick = () => close({ stars }); box.appendChild(b); b.focus && !coarse() && b.focus(); sfx.card(); }
      else { box.appendChild(el('p', 'mut', '재료는 그대로 남아 있어요. 숨을 고르고 다시 해 봐요.')).style.textAlign = 'center'; const b = el('button', 'btn', '다시 하기'); b.onclick = () => close(null); box.appendChild(b); }
    }
  });
}
/* ---------- 하루 일지 ---------- */
function journal(r) {
  const f = gs.f, q = gs.q || {}, met = Object.keys(gs.met || {}).length, tot = Object.keys(PEOPLE).length, aff = gs.aff || {};
  const best = Object.entries(aff).sort((a, b) => b[1] - a[1])[0];
  const L = [];
  L.push(`집으로 돌아온 날. 오늘 ${met}명의 얼굴을 새로 알게 되었다.`);
  L.push(['나루에서 굴러가는 항아리를 붙잡았다. 짐꾼이 고맙다고 했다.', '나루에서 모임의 집까지 먼저 달려가 소식을 알렸다.', '바오로의 짐을 대신 지고 천천히 성문까지 걸었다.'][f.gate] || '');
  if (f.manaen) L.push(['마나엔에게 길 위에서 만난 얼굴들 이야기를 했다.', '마나엔에게 하느님께서 하신 일이라고 말했다.', '마나엔에게 아직 모르겠다고, 그래도 다시 가고 싶다고 말했다.'][f.lost]);
  if (q.bundle === 3) L.push('선창에 흩어진 도시들의 선물 꾸러미 세 개를 찾아냈다.');
  if (f.quiz) L.push('아이들의 퀴즈를 다 맞혔다. 이 도시에서 처음 “그리스도인”이라는 이름이 생겼다고 한다.');
  else if (q.kids) L.push(`아이들의 퀴즈에 도전했다. (가장 좋은 점수 ${gs.quizBest || 0}/3)`);
  if (gs.ws >= 3) L.push('공방에서 모임의 집 마당에 칠 큰 차양을 완성했다.'); else if (gs.ws > 0) L.push(`공방에서 바오로의 천막을 기웠다. (${gs.ws}단계)`);
  ECON.journal(L);
  L.push(r.happy >= 6 ? `해 질 녘 환영 잔치. ${r.happy}명이 한 상에 둘러앉았다. 유다인도 그리스인도.` : `해 질 녘 환영 잔치. ${r.happy + r.ok}명이 끝까지 함께했다.`);
  if (best && best[1] >= 2) L.push(`오늘 가장 가까워진 사람은 ${PEOPLE[best[0]][0]}. (${heartStr(best[1])})`);
  L.push('곧 온 교회가 모인다. 바오로가 모든 것을 보고한다고 한다.');
  return overlay((box, close) => {
    box.appendChild(el('div', 'mut', '하루를 마치며')).style.cssText = 'color:var(--gold);font-weight:700';
    const j = el('div', 'journal'); j.appendChild(el('h3', '', fill('{n}의 일지 · 시리아 안티오키아에서'))); for (const t of L.filter(Boolean)) j.appendChild(el('p', '', t)).style.margin = '0 0 6px'; box.appendChild(j);
    const st = el('div', 'stats'); const hearts = Object.values(aff).reduce((a, b) => a + b, 0);
    [[met + '/' + tot, '만난 사람'], [ECON.heard(), '들은 말씀'], [ECON.solved() + '/' + ECON.total(), '말씀 나눔'], [(gs.nightScore || 0) + '/' + (gs.nightTotal || DATA.LEARN.recall.length), '저녁 나눔']].forEach(([v, l]) => { const d = el('div'); d.appendChild(el('b', '', String(v))); d.appendChild(el('small', '', l)); st.appendChild(d); }); box.appendChild(st);
    const b = el('button', 'btn', '일지를 덮고 모임의 집으로'); b.onclick = () => close(); box.appendChild(b);
  });
}
/* ---------- 회상: 두 해 전, 파견의 날 ---------- */
function flashback() {
  const LINES = [[null, '두 해 전, 바로 이 모임의 집. 교회가 주님께 예배를 드리며 단식하고 있었다.'], ['시메온', '성령께서 이르신다. “내가 일을 맡기려고 바르나바와 사울을 불렀으니, 나를 위하여 그 일을 하게 그 사람들을 따로 세워라.”'], [null, '교회는 다시 단식하며 기도하였다. 그리고 두 사람에게 손을 얹었다.'], ['바르나바', '다녀오겠소. 키프로스로, 그리고 그 너머로.'], [null, '두 사람은 오론테스 강을 따라 셀레우키아로 내려가 배에 올랐다. 그 길이 지금, 이 나루로 돌아왔다.']];
  let iv = 0, i = 0;
  return overlay((box, close) => {
    box.appendChild(el('div', 'mut', '회상')).style.cssText = 'color:var(--gold);font-weight:700';
    const c = document.createElement('canvas'); c.width = 160; c.height = 96; c.className = 'pix fb'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', '빛바랜 기억 속, 모임의 집에서 사람들이 무릎 꿇은 바르나바와 사울에게 손을 얹고 기도하는 장면');
    box.appendChild(c);
    const nm = el('div', '', ''); nm.style.cssText = 'font-weight:700;color:var(--gold);min-height:22px'; box.appendChild(nm);
    const tx = el('p', '', ''); tx.style.cssText = "font-family:'Noto Serif KR',serif;line-height:1.75;min-height:56px"; tx.setAttribute('aria-live', 'polite'); box.appendChild(tx);
    box.appendChild(el('p', 'mut', '사도 13,1-4')).style.fontSize = '13px';
    const b = el('button', 'btn', '다음'); box.appendChild(b);
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const paint = (t) => {
      g.fillStyle = '#4a3a2c'; g.fillRect(0, 0, 160, 96); g.fillStyle = '#5c4835'; for (let x = 0; x < 160; x += 20) g.fillRect(x, 0, 3, 56);
      g.fillStyle = '#6b5440'; g.fillRect(0, 56, 160, 40);
      for (let k = 0; k < 3; k++) { g.fillStyle = '#7a5634'; g.fillRect(30 + k * 50, 20, 4, 4); g.fillStyle = '#f0a43a'; g.fillRect(31 + k * 50, 17 - (Math.floor(t * 8 + k) % 2), 2, 3); }
      g.drawImage(ART.sprite(SPEC.barn, 0, 0), 62, 50); g.drawImage(ART.sprite(SPEC.saul, 0, 0), 82, 50);
      [[SPEC.simeon, 44], [SPEC.lucius, 102], [SPEC.manaen, 120]].forEach(([s, x], k) => g.drawImage(ART.sprite(s, k ? 1 : 2, 0), x, 44));
      g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(80, 52, 4, 80, 52, 50); gr.addColorStop(0, `rgba(255,220,150,${.22 + Math.sin(t * 2) * .05})`); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 160, 96); g.globalCompositeOperation = 'source-over';
      for (let k = 0; k < 70; k++) { g.fillStyle = `rgba(255,240,210,${Math.random() * .08})`; g.fillRect(Math.random() * 160 | 0, Math.random() * 96 | 0, 1, 1); }
      const vg = g.createRadialGradient(80, 50, 20, 80, 50, 95); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(30,15,5,.6)'); g.fillStyle = vg; g.fillRect(0, 0, 160, 96);
    };
    const show = () => { const [n, t] = LINES[i]; nm.textContent = n || ''; tx.textContent = t; tx.style.color = n ? '' : 'var(--mute)'; b.textContent = i === LINES.length - 1 ? '현재로 돌아오기' : '다음'; };
    paint(0); if (!RM.matches) { const t0 = performance.now(); iv = setInterval(() => paint((performance.now() - t0) / 1000), 120); }
    show(); b.onclick = () => { if (i < LINES.length - 1) { i++; show(); sfx.ok(); } else { clearInterval(iv); close(); } };
  });
}
/* ---------- 저녁 전 확인 ---------- */
function dinnerConfirm() {
  const pan = ['fish', 'fig', 'olive'].filter((k) => gs.pan[k]).length, q = gs.q || {}, nq = (q.bundle === 3) + (q.kids === 3);
  return overlay((box, close) => {
    box.appendChild(el('div', 'mut', '해가 기울고 있어요')).style.cssText = 'color:var(--gold);font-weight:700';
    box.appendChild(el('h2', '', '저녁 이야기 나눔을 시작할까요?')).style.fontSize = '22px';
    ECON.confirmNote(box); box.appendChild(el('p', 'mut', '시작하면 오늘 낮 시간이 끝나요. 말씀 나눔을 세 사람 이상 했다면 충분해요.'));
    const st = el('div', 'stats'); [[ECON.heard(), '들은 말씀'], [ECON.solved() + '/' + ECON.total(), '말씀 나눔'], [Object.keys(gs.met || {}).length + '/' + Object.keys(PEOPLE).length, '만난 사람']].forEach(([v, l]) => { const d = el('div'); d.appendChild(el('b', '', String(v))); d.appendChild(el('small', '', l)); st.appendChild(d); }); box.appendChild(st);
    const a = el('button', 'btn', '저녁 이야기 나눔 시작'); a.onclick = () => close(true); box.appendChild(a);
    const b = el('button', 'btn ghost', '조금 더 둘러보기'); b.onclick = () => close(false); box.appendChild(b);
  });
}
/* ---------- 저녁 식탁 ---------- */
const FOODS = [['bread', '빵'], ['water', '물'], ['fish', '생선'], ['fig', '무화과'], ['olive', '올리브']];
const FOOD_NAME = Object.fromEntries(FOODS);
const FOOD_IMG = Object.fromEntries(FOODS.map(([k]) => [k, ART.food(k)]));
function dinnerGame() {
  const G = [
    [SPEC.simeon, '니게르라는 시메온', ['bread', 'olive'], '두 해 동안 비어 있던 자리가 오늘 다 찼구먼.'],
    [SPEC.lucius, '키레네 사람 루키오스', ['fig', 'fish'], '키레네 무화과에 오론테스 숭어라니, 최고의 조합이오!'],
    [SPEC.manaen, '마나엔', ['olive', 'water'], '궁의 잔치보다 이 상이 더 시끄럽고, 더 좋소.'],
    [SPEC.sailor, '뱃사람', ['fish', 'bread'], '바다 위에선 늘 마른 빵뿐이었소.'],
    [SPEC.fishwife, '생선 장수', ['bread', 'fig'], '내 생선이 사도님들 상에 오르다니!'],
    [SPEC.kid3, '아이 루포', ['fig', 'water'], '무화과! 무화과 더 주세요!'],
    [SPEC.roper, '밧줄 꼬는 노인', ['olive', 'bread'], '이 나이에 이런 잔치에 앉아 보는구먼.'],
    [SPEC.porter, '짐꾼', ['fish', 'water'], '짐 나르다 배고팠소. 고맙소!']
  ].map(([spc, name, want, line], i) => ({ spc, name, want, line, id: ['simeon', 'lucius', 'manaen', 'sailor', 'fishwife', 'kid3', 'roper', 'porter'][i] }));
  const have = { bread: 1, water: 1, fish: gs.pan.fish ? 1 : 0, fig: gs.pan.fig ? 1 : 0, olive: gs.pan.olive ? 1 : 0 };
  const PAT = 24 * ((gs.ws || 0) >= 3 ? 1.35 : 1) * (SET.help ? 1.6 : 1), SX = [36, 80, 124], T0 = SET.help ? 140 : 90, ids = [];
  let raf = 0, last = 0, time = T0, hinted = false, queue = G.slice(), seats = [null, null, null], nextAt = .5, tray = [], happy = 0, ok = 0, left = 0, started = false, ended = false, parts = [];
  return overlay((box, close) => {
    box.classList.add('din');
    const head = el('div'); head.appendChild(el('div', 'mut', '시편 133,1')).style.cssText = 'color:var(--gold);font-weight:700'; head.appendChild(el('h2', '', '돌아온 이들의 환영 잔치')).style.fontSize = '24px'; box.appendChild(head);
    const intro = el('div'); intro.style.cssText = 'display:flex;flex-direction:column;gap:10px';
    intro.appendChild(el('p', '', '손님이 오면 머리 위에 먹고 싶은 음식이 떠요. 아래에서 음식을 골라 쟁반에 담고, 손님 자리를 눌러 대접하세요. 기다리다 지치면 손님이 돌아가요.'));
    const miss = FOODS.filter(([k]) => !have[k]).map(([, n]) => n);
    if ((gs.ws || 0) >= 3) intro.appendChild(el('p', '', '공방에서 친 큰 차양 덕분에 손님들이 더 오래 기다려요.')).style.color = 'var(--com)';
    intro.appendChild(el('p', 'mut', miss.length ? `오늘 모으지 못한 재료: ${miss.join(', ')}. 이 음식을 찾는 손님에게는 있는 것만이라도 정성껏 내 보세요.` : '오늘은 재료를 모두 모았어요. 모든 손님을 기쁘게 할 수 있어요!'));
    const sb = el('button', 'btn', '저녁 시작'); intro.appendChild(sb); box.appendChild(intro);
    const game = el('div'); game.style.cssText = 'display:none;flex-direction:column;gap:10px';
    const top = el('div', 'dtop'); const tb = el('div', 'tb'); const ti = document.createElement('i'); tb.appendChild(ti); const cnt = el('span', '', ''); top.appendChild(el('span', '', '저녁 시간')); top.appendChild(tb); top.appendChild(cnt); game.appendChild(top);
    const c = document.createElement('canvas'); c.width = 160; c.height = 104; c.setAttribute('role', 'img'); c.setAttribute('aria-label', '등잔불이 켜진 방, 긴 식탁에 손님 자리 세 개'); game.appendChild(c);
    const line = el('p', ''); line.id = 'dinLine'; line.setAttribute('aria-live', 'polite'); line.textContent = '손님들이 하나둘 들어온다.'; game.appendChild(line);
    const seatsEl = el('div', 'seats'); const seatBtns = [0, 1, 2].map((i) => { const b = el('button', '', ''); b.onclick = () => serve(i); seatsEl.appendChild(b); return b; }); game.appendChild(seatsEl);
    const trayEl = el('div', 'tray'); game.appendChild(trayEl);
    const foods = el('div', 'foods'); const fb = {};
    FOODS.forEach(([k, n], i) => { const b = el('button', ''); const ic = document.createElement('canvas'); ic.width = 10; ic.height = 10; ic.getContext('2d').drawImage(FOOD_IMG[k], 0, 0); b.appendChild(ic); b.appendChild(el('span', '', have[k] ? n : '없음')); b.setAttribute('aria-label', n + (have[k] ? '' : ' (재료 없음)')); b.disabled = !have[k]; b.onclick = () => pick(k); foods.appendChild(b); fb[k] = b; });
    game.appendChild(foods);
    game.appendChild(el('p', 'mut', '키보드: 1~5 음식, Q·W·E 손님 자리, Backspace 쟁반 비우기')).style.fontSize = '12px';
    box.appendChild(game);
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
    function drawTray() {
      trayEl.innerHTML = ''; trayEl.appendChild(el('span', '', '쟁반'));
      if (!tray.length) trayEl.appendChild(el('span', '', '비어 있음'));
      tray.forEach((k) => { const ic = document.createElement('canvas'); ic.width = 10; ic.height = 10; ic.getContext('2d').drawImage(FOOD_IMG[k], 0, 0); ic.setAttribute('aria-label', FOOD_NAME[k]); trayEl.appendChild(ic); });
      const cl = el('button', '', '비우기'); cl.onclick = () => { tray = []; drawTray(); }; trayEl.appendChild(cl);
      for (const [k] of FOODS) fb[k].classList.toggle('on', tray.includes(k));
    }
    function pick(k) { if (!have[k] || ended) return; if (tray.includes(k)) tray = tray.filter((x) => x !== k); else { if (tray.length >= 2) tray.shift(); tray.push(k); } tone(700 + tray.length * 120, .05, 'triangle', .04); drawTray(); }
    function say2(t) { line.textContent = t; }
    function serve(i) {
      const s = seats[i]; if (!s || s.st !== 'wait' || ended) return;
      if (!tray.length) { say2('먼저 아래에서 음식을 골라 쟁반에 담으세요.'); return; }
      const need = s.g.want.filter((k) => have[k]);
      if (sameSet(tray, s.g.want)) { s.st = 'happy'; s.t = 0; happy++; ids.push(s.g.id); say2(`${s.g.name}: “${s.g.line}”`); sfx.card(); burst(SX[i], 34, '#f7d27a'); buzz(20); }
      else if (need.length < s.g.want.length && need.length && sameSet(tray, need)) { s.st = 'ok'; s.t = 0; ok++; say2(`${s.g.name}: “고맙소. 있는 것만으로도 충분하오.”`); tone(660, .12, 'triangle', .05); burst(SX[i], 34, '#a9d9bc'); }
      else { s.pat -= 5; s.shake = .4; say2(`${s.g.name}이(가) 고개를 갸웃한다. 머리 위의 음식을 다시 보세요.`); sfx.thud(); }
      tray = []; drawTray();
    }
    function burst(x, y, col) { for (let k = 0; k < 14; k++) parts.push({ x, y, vx: rnd(-22, 22), vy: rnd(-34, -8), t: 0, d: rnd(.5, .9), col }); }
    function seatLabel() {
      seats.forEach((s, i) => { const b = seatBtns[i]; if (!s) { b.textContent = '빈자리'; b.disabled = true; } else { b.disabled = s.st !== 'wait'; b.textContent = `${'QWE'[i]} · ${s.g.name}`; } });
      const done = happy + ok + left; cnt.textContent = `${done} / ${G.length}`;
    }
    function step(dt) {
      if (!started || ended) return;
      time -= dt; nextAt -= dt;
      const free = seats.map((s, i) => (s ? -1 : i)).filter((i) => i >= 0);
      if (nextAt <= 0 && queue.length && free.length) { const i = free[Math.floor(Math.random() * free.length)]; seats[i] = { g: queue.shift(), pat: PAT, st: 'wait', t: 0, shake: 0, in: 0 }; nextAt = rnd(3.2, 5.5); tone(520, .06, 'triangle', .03); }
      seats.forEach((s, i) => {
        if (!s) return; s.in = Math.min(1, s.in + dt * 3); s.shake = Math.max(0, s.shake - dt);
        if (s.st === 'wait') { s.pat -= dt; if (s.pat <= 0) { s.st = 'leave'; s.t = 0; left++; say2(`${s.g.name}이(가) 아쉬운 얼굴로 자리에서 일어선다.`); } }
        else { s.t += dt; if (s.t > 1.4) seats[i] = null; }
      });
      parts.forEach((p) => (p.t += dt)); parts = parts.filter((p) => p.t < p.d);
      ti.style.width = Math.max(0, (time / T0) * 100) + '%';
      if (!hinted && happy + ok === 0) { const s0 = seats.find((x) => x && x.st === 'wait'); document.querySelectorAll('.din .pulse').forEach((n) => n.classList.remove('pulse')); if (s0) { const need = tray.length ? [] : s0.g.want.filter((k) => have[k]); need.forEach((k) => fb[k].classList.add('pulse')); if (tray.length) seatBtns[seats.indexOf(s0)].classList.add('pulse'); } } else if (!hinted) { hinted = true; document.querySelectorAll('.din .pulse').forEach((n) => n.classList.remove('pulse')); }
      if ((!queue.length && seats.every((s) => !s)) || time <= 0) { if (time <= 0) seats.forEach((s) => { if (s && s.st === 'wait') left++; }); finish(); }
    }
    function paint(tn) {
      g.fillStyle = '#4a3a2c'; g.fillRect(0, 0, 160, 104); g.fillStyle = '#5c4835'; for (let x = 0; x < 160; x += 16) g.fillRect(x, 0, 1, 56);
      g.fillStyle = '#6b5440'; g.fillRect(0, 56, 160, 48); g.fillStyle = '#5d4836'; for (let y = 60; y < 104; y += 7) g.fillRect(0, y, 160, 1);
      g.fillStyle = '#3b2f2a'; g.fillRect(64, 8, 32, 18); g.fillStyle = '#26365a'; g.fillRect(66, 10, 28, 14); g.fillStyle = '#f0b878'; g.fillRect(66, 20, 28, 4); g.fillStyle = '#e9dfcc'; g.fillRect(84, 12, 2, 2);
      for (const [spc, x, d] of [[SPEC.barn, 2, 2], [SPEC.paul, 142, 1]]) g.drawImage(ART.sprite(spc, d, 0), x, 44);
      seats.forEach((s, i) => {
        if (!s) return; const x = SX[i] - 8 + (s.shake > 0 ? Math.round(Math.sin(tn * 60) * 2) : 0);
        const hop = s.st === 'happy' ? Math.round(Math.sin(Math.min(1, s.t * 2) * Math.PI) * 4) : 0;
        g.globalAlpha = s.st === 'leave' || s.st === 'ok' ? Math.max(0, 1 - s.t / 1.4) : s.in; g.drawImage(ART.sprite(s.g.spc, 0, 0), x, 44 - hop); g.globalAlpha = 1;
      });
      g.fillStyle = '#3f2a19'; g.fillRect(8, 62, 144, 12); g.fillStyle = '#efe4cf'; g.fillRect(8, 60, 144, 4); g.fillStyle = '#d9cfb8'; g.fillRect(8, 63, 144, 1);
      g.fillStyle = '#2b1d12'; g.fillRect(14, 74, 4, 16); g.fillRect(142, 74, 4, 16);
      for (const sx of SX) { g.fillStyle = '#d8cfbd'; g.fillRect(sx - 5, 59, 10, 2); }
      g.fillStyle = '#b4553a'; g.fillRect(77, 54, 6, 6); const f = Math.floor(tn * 9) % 3; g.fillStyle = '#f0a43a'; g.fillRect(79, 49 - (f === 1 ? 1 : 0), 2, 5); g.fillStyle = '#f7d27a'; g.fillRect(79, 51 - (f === 2 ? 1 : 0), 2, 2);
      g.font = '7px sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(244,236,221,.7)'; SX.forEach((sx, i) => g.fillText('QWE'[i], sx, 84));
      seats.forEach((s, i) => {
        if (!s) return; const n = s.g.want.length, w = 4 + n * 12, bx = SX[i] - w / 2, by = 26;
        if (s.st === 'wait') {
          g.fillStyle = '#261a14'; g.fillRect(bx - 1, by - 1, w + 2, 14); g.fillStyle = '#f4ecdd'; g.fillRect(bx, by, w, 12); g.fillRect(SX[i] - 1, by + 12, 2, 2);
          s.g.want.forEach((k, j) => { g.drawImage(FOOD_IMG[k], bx + 3 + j * 12, by + 1); if (!have[k]) { g.fillStyle = '#c0392b'; for (let q = 0; q < 10; q++) g.fillRect(bx + 3 + j * 12 + q, by + 1 + q, 1, 1); } });
          const pr = Math.max(0, s.pat / PAT); g.fillStyle = '#261a14'; g.fillRect(SX[i] - 11, 41, 22, 3); g.fillStyle = pr > .5 ? '#8fc1a4' : pr > .25 ? '#e2b65c' : '#d0683f'; g.fillRect(SX[i] - 10, 42, Math.round(20 * pr), 1);
        } else if (s.st === 'happy') { g.fillStyle = '#d0683f'; const hx = SX[i] - 3, hy = 30 - Math.round(s.t * 6); g.fillRect(hx, hy, 2, 2); g.fillRect(hx + 4, hy, 2, 2); g.fillRect(hx - 1, hy + 1, 8, 2); g.fillRect(hx, hy + 3, 6, 1); g.fillRect(hx + 1, hy + 4, 4, 1); g.fillRect(hx + 2, hy + 5, 2, 1); }
        else if (s.st === 'leave') { g.fillStyle = '#f4ecdd'; g.fillRect(SX[i] - 6, 30, 12, 7); g.fillStyle = '#1f2a30'; for (const d of [-3, 0, 3]) g.fillRect(SX[i] + d - 1, 33, 1, 1); }
      });
      for (const p of parts) { g.globalAlpha = 1 - p.t / p.d; g.fillStyle = p.col; g.fillRect(Math.round(p.x + p.vx * p.t), Math.round(p.y + p.vy * p.t + 30 * p.t * p.t), 1, 1); } g.globalAlpha = 1;
      g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(80, 52, 2, 80, 52, 70); gr.addColorStop(0, `rgba(255,170,80,${.3 + Math.sin(tn * 11) * .03})`); gr.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 160, 104); g.globalCompositeOperation = 'source-over';
    }
    function loop(t) { const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; if (!document.hidden) step(dt); paint(t / 1000); seatLabel(); if (!ended) raf = requestAnimationFrame(loop); }
    c.addEventListener('pointerup', (ev) => { const r = c.getBoundingClientRect(), x = ((ev.clientX - r.left) / r.width) * 160; let bi = -1, bd = 99; SX.forEach((sx, i) => { const d = Math.abs(sx - x); if (d < bd) { bd = d; bi = i; } }); if (bd < 26) serve(bi); });
    const keys = (ev) => { if (ended || !started) return; const i = '12345'.indexOf(ev.key); if (i >= 0) { pick(FOODS[i][0]); ev.preventDefault(); } const si = 'qwe'.indexOf(ev.key.toLowerCase()); if (si >= 0) { serve(si); ev.preventDefault(); } if (ev.key === 'Backspace') { tray = []; drawTray(); ev.preventDefault(); } };
    addEventListener('keydown', keys);
    sb.onclick = () => { intro.style.display = 'none'; game.style.display = 'flex'; started = true; drawTray(); sfx.ok(); };
    paint(0); seatLabel(); raf = requestAnimationFrame(loop);
    window.__din = { get seats() { return seats; }, pick, serve, get tray() { return tray; } };
    function finish() {
      if (ended) return; ended = true; cancelAnimationFrame(raf); removeEventListener('keydown', keys);
      game.style.display = 'none';
      const res = el('div'); res.style.cssText = 'display:flex;flex-direction:column;gap:10px';
      res.appendChild(el('h2', '', happy >= 6 ? '모두가 웃으며 돌아갔어요' : happy >= 3 ? '따뜻한 저녁이었어요' : '조금 서툰 저녁이었어요')).style.fontSize = '22px';
      const st2 = el('div', 'stats'); [[happy, '기뻐한 손님'], [ok, '고마워한 손님'], [left, '돌아간 손님'], [G.length, '모든 손님']].forEach(([v, l]) => { const d = el('div'); d.appendChild(el('b', '', String(v))); d.appendChild(el('small', '', l)); st2.appendChild(d); }); res.appendChild(st2);
      res.appendChild(el('p', 'mut', `보상: 공동체 +${Math.min(4, Math.ceil(happy / 2))}` + (happy >= 6 ? ', 믿음 +1' : '') + (miss.length ? ` · 재료를 더 모으면 더 많은 손님을 기쁘게 할 수 있어요.` : '')));
      const b = el('button', 'btn', '식탁을 정리하고 나가기'); b.onclick = () => close({ happy, ok, left, ids }); res.appendChild(b);
      box.appendChild(res); b.focus && !matchMedia('(pointer:coarse)').matches && b.focus();
    }
  }).then((v) => { ovlBox.classList.remove('din'); return v; });
}
/* ---------- 몸으로 고르기 ---------- */
function zoneHit(z) { if (z.ent) return dist(P0, E[z.ent]) <= 1; if (z.near) return dist(P0, { x: z.near[0], y: z.near[1] }) <= 1; if (z.rect) { const [a, b, c, d] = z.rect; return P0.x >= a && P0.x <= c && P0.y >= b && P0.y <= d; } return false; }
function zonePos(z) { if (z.ent) return [E[z.ent].px + 8, E[z.ent].py + 8]; if (z.near) return [z.near[0] * T + 8, z.near[1] * T + 8]; const [a, b, c, d] = z.rect; return [(a + c + 1) / 2 * T, (b + d + 1) / 2 * T]; }
function actionChoice() {
  return new Promise((res) => {
    for (const id of ['c1', 'c2', 'c3', 'c4', 'barn', 'simeon', 'lucius', 'manaen', 'kid3', 'kid4', 'fishwife', 'sailor']) if (E[id]) E[id].ghost = true;
    view.cine = false; view.focus = null;
    const A = { t: CFG.actTime, T: CFG.actTime, res, done: false, paused: false, help: !!SET.help };
    view.action = A;
    const list = $('actList'); list.innerHTML = '';
    CFG.zones.map((z) => [z.how, z.what]).forEach(([a, b]) => { const d = document.createElement('div'); d.textContent = a + ' → ' + b; list.appendChild(d); });
    if (SET.help) { const d = document.createElement('div'); d.textContent = '도움 모드: 시간 제한이 없어요. 천천히 고르세요.'; d.style.color = 'var(--com)'; list.appendChild(d); }
    $('act').classList.add('show'); held = -1; keyHeld = []; tapPath = null;
    $('actBtn').onclick = async () => { if (A.done || A.paused) return; A.paused = true; const k = await choose(CFG.actScene); hideDlg(); finishAction(k); };
  });
}
function finishAction(k) { const A = view.action; if (!A || A.done) return; A.done = true; view.action = null; $('act').classList.remove('show'); tapPath = null; held = -1; keyHeld = []; view.cine = true; sfx.pick(); buzz(40); A.res(k); }
function checkpoint(step) { setWorld(step); gs.pos = { step, x: P0.x, y: P0.y, dir: P0.dir }; save(); }

const EP_T = {
  lystra: ['방패가 된 사람', '사람을 부른 사람', '숨어서 지켜본 사람', '얼어붙었다 다시 선 사람'],
  derbe: ['다시 돌아가는 사람', '쉬운 길을 물어본 사람', '남는 이의 축복을 받은 사람', '망설이다 따라나선 사람'],
  antioch: ['길을 여는 사람', '시선을 끄는 사람', '공동체를 지키려 한 사람', '마지막에 따라나선 사람'],
  return: ['천막을 함께 짓는 사람', '이야기를 전하러 떠난 사람', '믿음의 문을 지키는 사람', '머뭇거리다 머문 사람']
};
function epTitle(ep) { const M = meta(); if (M.path && M.path[ep]) return M.path[ep]; return (EP_T[ep] || []).find((t) => M.titles && M.titles[t]) || null; }
function montage() {
  return overlay((box, close) => {
    box.appendChild(el('div', 'mut', '돌아가는 바닷길 · 사도 14,24-26')).style.cssText = 'color:var(--gold);font-weight:700';
    box.appendChild(el('h2', '', '처음 떠났던 곳으로')).style.fontSize = '22px';
    const j = el('div', 'journal');
    for (const [h, t] of [['페르게', '처음 왔을 때는 그냥 지나쳤던 도시. 이번에는 머물며 말씀을 전했다.'], ['아탈리아', '항구에서 시리아로 가는 배를 탔다. 바오로는 갑판에서 오래 바다를 바라보았다.'], ['오론테스 강', '셀레우키아에서 강을 거슬러 올라, 두 해 전 떠났던 그 나루로.']]) { j.appendChild(el('h3', '', h)).style.cssText = 'margin:6px 0 2px;font-size:16px'; j.appendChild(el('p', '', t)).style.margin = '0 0 6px'; }
    box.appendChild(j);
    const b = el('button', 'btn', '안티오키아 나루로'); b.onclick = () => close(); box.appendChild(b);
  });
}
async function intro() {
  view.cine = true; view.place = '안티오키아 강 나루';
  await montage();
  if (!gs.f.sailDone) { gs.f.sailDone = 1; const mg = await MINI.sail(); gs.f.sail = mg.good ? 1 : 0; if (mg.good) apply({ hp: 1 }); }
  banner('시리아 안티오키아', '처음 떠났던 곳 · 사도 14,26'); await sleep(1600);
  await say(null, '해 질 녘, 배가 오론테스 강 나루에 닿는다. 두 해 만이다.');
  await say(E.barn, '{h}, 저기 보시오. 우리가 떠났던 그 선창이오!', 'joy');
  if (gs.ng) await say(E.barn, '…이상하오. 이 나루에 전에도 이렇게 함께 닿았던 것 같구려.');
  await say(E.paul, '…돌아왔구려. (바오로가 뱃전에 기대 숨을 고른다. 다리의 흉터가 아직 붉다.)');
  await say(E.barn, '이곳은 우리가 하느님의 은총에 맡겨져 떠났던 곳이오. 그 은총이 우리를 다시 여기로 데려왔구려.'); ECON.learn('grace26');
  await say('me', { sol: '(행군을 마친 부대가 주둔지로 돌아온 기분이다. 그런데 보고할 것이 너무 많다.)', mer: '(장사꾼은 돌아올 때 장부를 맞춘다. 우리가 남긴 것과 얻은 것은 무엇일까.)', med: '(바오로의 상처를 제대로 돌봐야 한다. 오늘은 쉬게 해야 할 텐데.)' }[org()]);
  hideDlg(); bubble(E.porter, '어어어!', 1.6); place(E.porter, 20, 26, 2); await sleep(700);
  const k = await choose('4-1'); gs.f.gate = k; hideDlg();
  if (k === 0) { await walkTo(P0, 19, 26, { ghost: true, face: 1 }); hop(P0); dust(P0.px + 8, P0.py + 12, 10, '#c9bfa8'); await say('me', '(선창 끝에서 항아리를 붙잡았다! 팔이 저릿하다.)'); await say(E.porter, '휴… 고맙소! 저 항아리 잃었으면 한 달 품삯이 날아갈 뻔했소.', 'joy'); affUp('porter', 1, true); }
  if (k === 1) { await say('me', '먼저 가서 알리겠소! 사도들이 돌아왔다고!'); await walkTo(P0, 17, 22, { ghost: true, speed: 2.6 }); await say(null, '열주 거리를 달려 성문을 지난다. 모임의 집 문이 열리고, 사람들의 함성이 들려온다.'); affUp('simeon', 1, true); }
  if (k === 2) { face(P0, E.paul); await say('me', '(바오로의 보따리를 말없이 받아 멘다.)'); await say(E.paul, '…고맙소, {n}.', 'joy'); affUp('paul', 1, true); }
  await result('4-1', k, org() === 'med' && k === 2 ? '걸으며 바오로의 상처를 살폈다. 다행히 덧나지 않았다.' : '', org() === 'med' && k === 2 ? { hp: 2, note: '의원의 눈' } : {});
  await cardOverlay('4-1');
  walkTo(E.paul, 24, 15, { ghost: true, face: 0 }); walkTo(E.barn, 26, 15, { ghost: true, face: 0 });
  place(E.porter, 30, 25, 0);
  gs.step = 'meet'; gs.tut = 1; E.simeon.mark = true; hud();
  setTimeout(() => tip('move', coarse() ? '방향 버튼으로 걸어 보세요. 빛나는 발자국을 따라 성 안 모임의 집으로 가요!' : '방향키(또는 WASD)로 걸어 보세요. 빛나는 발자국을 따라 성 안 모임의 집으로 가요!', coarse() ? $('dpad') : null), 400);
}
async function meetScene() {
  gs.tips.guided = 1; view.guide = null; hideTip();
  view.cine = true; view.focus = E.simeon; E.simeon.mark = false; face(P0, E.simeon);
  ['c1', 'c2', 'c3', 'c4'].forEach((id, i) => { const c = E[id]; c.vis = true; c.wander = null; place(c, [22, 27, 21, 28][i], 15, 0); });
  place(E.lucius, 23, 14 + 1, 1); E.lucius.wander = null;
  await say(E.simeon, '바르나바! 사울… 아니, 바오로! 주님, 감사합니다. 살아서 돌아왔구나!', 'surprise');
  bubble(E.c1, '돌아오셨다!', 1.6); bubble(E.c2, '할렐루야!', 1.6); petals(E.paul.px + 8, E.paul.py, 12); await sleep(900);
  await say(E.lucius, '두 해 전 이 마당에서 두 사람에게 손을 얹던 날이 엊그제 같소.');
  await say(E.lucius, '우리 키레네 사람들이 처음 이 도시에 와서 그리스 사람들에게도 주 예수님을 전했지. 주님의 손이 함께하셔서 많은 이가 믿고 돌아섰소.'); ECON.learn('greeks');
  await say(E.simeon, '그리고 바로 이 도시에서, 제자들이 처음으로 그리스도인이라고 불렸다네.'); ECON.learn('christian');
  hideDlg(); await flashback(); ECON.learn('setapart');
  await say(E.paul, '형제들이여, 하느님께서 우리와 함께 하신 일을 다 이야기하려면 밤을 새워도 모자랄 거요.');
  await say(E.simeon, '그럼 오늘 밤 온 교회를 불러 모으세. 그 전에 잔치 상부터 차려야지! {n}, 자네도 좀 도와주게.', 'joy');
  hideDlg();
  ['c1', 'c2', 'c3', 'c4'].forEach((id) => (E[id].vis = false)); E.lucius.wander = [19, 11, 23, 13];
  await fadeTo(1, 800); setTint('day', true); mood('day');
  gs.step = 'free'; place(E.paul, 17, 11, 0); place(E.barn, 15, 11, 0); E.paul.mark = true; place(P0, 23, 15, 3); hud();
  await fadeTo(0, 800); banner('이튿날 낮', '잔치를 준비하는 날');
  gs.pos = { step: 'free', x: P0.x, y: P0.y, dir: P0.dir }; save();
  toast('자유 시간 · 오늘 들은 말씀으로 사람들의 물음에 답해 보세요', 3.4);
  setTimeout(() => tip('free', '자유 시간이에요! 머리 위에 두루마리가 뜬 사람들이 저마다 물음을 안고 있어요. 말을 걸고, 오늘 들은 말씀 가운데 알맞은 것을 건네 보세요. 들은 말씀은 수첩(☰)에 모여요.', $('menuBtn')), 600);
}
async function mealScene() {
  view.cine = true; E.paul.mark = false; face(P0, E.paul);
  await say(E.paul, '{n}, 시메온 어른이 잔치 상을 맡기셨소. 우리 함께 차려 봅시다.', 'joy');
  await say('me', '(오늘 보고 들은 것을 차근차근 떠올려 보자.)');
  hideDlg(); setTint('dusk'); mood('night');
  await fadeTo(1, 700);
  const r = LR ? await ECON.night() : await dinnerGame();
  gs.f.meal = 1; gs.f.dinnerHappy = r.happy;
  await fadeTo(0, 700);
  apply({ com: Math.min(4, Math.ceil(r.happy / 2)), faith: r.happy >= 6 ? 1 : 0 });
  await say(null, r.happy >= 6 ? '유다인 시메온과 키레네 사람 루키오스와 궁에서 자란 마나엔과 생선 장수와 뱃사람이 한 상에서 웃는다. 이 도시에서만 볼 수 있는 식탁이다.' : '몇몇은 일찍 돌아갔지만, 남은 이들은 끝까지 자리를 지켰다. 바오로가 빵을 들어 감사의 기도를 바친다.');
  await cardOverlay('meal4');
  (r.ids || []).forEach((id) => affUp(id, 1, true)); if (r.happy >= 6) affUp('paul', 1, true);
  await journal(r);
  return nightScene();
}
async function nightScene() {
  view.cine = true; setTint('night'); mood('night');
  ['c1', 'c2', 'c3', 'c4'].forEach((id, i) => { const c = E[id]; c.vis = true; c.wander = null; place(c, [14, 20, 15, 19][i], 12 + (i >> 1), 3); });
  place(E.paul, 17, 10, 0); place(E.barn, 16, 10, 0); place(E.simeon, 18, 10, 0); place(E.lucius, 15, 11, 1); E.lucius.wander = null; place(E.manaen, 19, 11, 2); place(E.kid3, 16, 12, 3); place(E.kid4, 18, 12, 3); place(E.sailor, 15, 13, 3); place(E.fishwife, 20, 13, 3); place(P0, 17, 12, 3);
  view.focus = E.paul; await sleep(900);
  await say(null, '모임의 집에 다 들어갈 수 없어, 온 교회가 등잔을 들고 광장에 모였다. 바오로가 연단 앞에 선다.');
  { const w = ECON.witness(); if (w.length) await say(null, `맨 앞줄에 ${w.join(', ')}이(가) 앉아 있다. 낮에 말씀을 나눈 사람들이다.`); }
  await say(E.paul, '형제자매 여러분. 키프로스에서 총독이 믿게 되었습니다. 피시디아 안티오키아에서 우리는 다른 민족들에게 가겠다고 선언했습니다.');
  await say(E.paul, '이코니온에서는 쫓겨났고, 리스트라에서는 신으로 불렸다가 돌에 맞았습니다. 데르베에서는 많은 제자가 생겼고, 돌아가는 길에 교회마다 원로를 세웠습니다.');
  const lt = epTitle('lystra'), dt = epTitle('derbe'), at = epTitle('antioch');
  const lines = [];
  if (lt) lines.push(`리스트라에서 이 사람은 ‘${lt}’이었습니다.`);
  if (dt) lines.push(`데르베에서는 ‘${dt}’이었고요.`);
  if (at) lines.push(`피시디아 안티오키아에서는 ‘${at}’이었습니다.`);
  if (lines.length) { await say(E.barn, '그리고 이 길에는 처음부터 끝까지 함께한 동행자가 있었습니다. {n}!', 'joy'); for (const l of lines) await say(E.barn, l); }
  else await say(E.barn, '그리고 우리 곁에는 끝까지 함께한 동행자가 있었습니다. {n}!', 'joy');
  if (gs.q.bundle === 3 || gs.q.bundle === 9) { await say(null, '뱃사람이 꾸러미 세 개를 내놓는다. 리스트라의 화환 조각, 데르베의 매듭 끈, 안티오키아의 등잔 심지. 교회가 술렁인다.'); spark(E.simeon.px + 8, E.simeon.py, 20, '#f7d27a'); apply({ com: 1 }); }
  if (!gs.f.orderDone) { gs.f.orderDone = 1; hideDlg(); await say(E.paul, '{n}, 함께 다닌 길을 교회에 차례대로 전해 주시오. 처음부터요.'); hideDlg(); const mg = await MINI.order([['성령께서 바르나바와 사울을 따로 세우셨다', '사도 13,2'], ['셀레우키아에서 배를 타고 키프로스로 건너갔다', '사도 13,4'], ['피시디아 안티오키아에서 “다른 민족들에게 돌아섭니다” 선언했다', '사도 13,46'], ['이코니온에서 돌을 피해 리카오니아로 갔다', '사도 14,5-6'], ['리스트라에서 걷지 못하던 사람이 일어섰다', '사도 14,10'], ['리스트라에서 돌에 맞았다가 다시 일어났다', '사도 14,19-20'], ['데르베에서 많은 사람을 제자로 삼았다', '사도 14,21'], ['돌아가는 길에 교회마다 원로들을 세웠다', '사도 14,23']]); gs.f.order = mg.miss; if (mg.good) apply({ com: 1, faith: 1 }); }
  const k = await choose('4-3'); gs.f.night = k; hideDlg();
  await say('me', ['리스트라에서, 태어날 때부터 한 번도 걷지 못한 사람이 일어나 걸었습니다. 그 사람이 지금도 그 도시에서 걷고 있습니다.', '데르베는 쉽게 마음을 열어 준 도시였습니다. 거기서 새 친구들이 생겼습니다. 가이오스의 어머니는 아직도 우리를 위해 기도합니다.', '피시디아 안티오키아에서, 두려워 숨었던 제자가 돌아왔습니다. 그리고 그 도시에 원로들이 섰습니다.'][k]);
  await say(E.paul, '그렇습니다. 하느님께서 우리와 함께 이 모든 일을 하셨고, 다른 민족들에게도 믿음의 문을 열어 주셨습니다!', 'joy');
  pillar(E.paul.px + 8, E.paul.py + 14, [255, 220, 150], 2.6); spark(E.paul.px + 8, E.paul.py, 30, '#f7d27a'); fx.white = .25;
  bubble(E.c1, '아멘!', 1.8); bubble(E.kid3, '믿음의 문!', 1.8); bubble(E.simeon, '주님께 영광!', 1.8); await sleep(1200);
  await say(E.simeon, '{n}, 이 열쇠를 받게. 이 집 문 열쇠라네. 자네는 이제 언제든 이 문을 열고 들어올 수 있네.', 'joy');
  invAdd('key');
  await result('4-3', k, '', {});
  await cardOverlay('4-3');
  await fadeTo(1, 1200);
  ['c1', 'c2', 'c3', 'c4'].forEach((id) => (E[id].vis = false));
  gs.pos = null; checkpoint('dawn'); await sleep(300);
  await fadeTo(0, 1200);
  return dawnScene();
}
async function dawnScene() {
  view.cine = true; banner('며칠 뒤 아침', '오랫동안 함께'); await sleep(1400);
  bubble(E.kid3, '이야기 더 해 주세요!', 2.2); await sleep(700); bubble(E.paul, '(천막 깁는 소리)', 2); await sleep(700);
  await say(null, SC['4-4'].text + '\n지금, 직접 움직여 고르세요.');
  hideDlg();
  const k0 = await actionChoice(); const k = k0 === 3 ? 2 : k0; gs.f.dawn = k; gs.f.frozen = k0 === 3 ? 1 : 0;
  view.focus = E.paul;
  if (k0 === 3) { await say(null, '어디로도 발이 떨어지지 않았다. 그때 바르나바가 다가와 어깨를 툭 친다.'); await say(E.barn, '머무는 것도 길이오, {n}. 오늘은 그냥 여기 있으시오.'); }
  else if (k === 0) { face(P0, E.paul); await say(E.paul, '바늘 잡는 솜씨가 늘었구려, {n}. 우리 손으로 벌어 우리가 먹읍시다. 그게 복음을 거저 전하는 길이오.', 'joy'); affUp('paul', 2, true); }
  else if (k === 1) { await say(E.sailor, '키프로스 거쳐 가는 배요! 타시오, 이야기꾼 양반!', 'joy'); await say('me', '(고향 사람들에게 이 길의 이야기를 들려주러 간다.)'); affUp('sailor', 1, true); }
  else { face(E.kid4, P0); await say(E.kid4, '와! 그럼 매일 이야기해 주는 거예요? 오늘은 바르나바 아저씨가 제우스라고 불린 이야기!', 'joy'); affUp('kid4', 1, true); affUp('kid3', 1, true); }
  const mod = gs.ws >= 3 ? { hp: (parseCost(SC['4-4'].ch[k][1]).hp || 0) + 1, note: '마당 차양 아래서 푹 잤다' } : {};
  await result('4-4', k, gs.f.frozen ? '망설였지만, 머문 자리도 길이었다.' : '', Object.assign(gs.f.frozen ? { txt: '망설이다 그 자리에 머물렀다' } : {}, mod));
  await cardOverlay('4-4');
  setTint('day'); mood('day');
  if (k === 1 && !gs.f.frozen) { place(P0, 18, 27, 1); walkTo(P0, 22, 27, { ghost: true, speed: 2 }); bubble(E.barn, '잘 가시오!', 2.4); }
  else { bubble(E.paul, '주님께 감사!', 2.4); }
  await sleep(2600);
  gs.step = 'end'; gs.done = true; save();
  if (!EMBED) await finale();
  await endScreen();
}
/* ---------- 첫 선교 여행 지도 ---------- */
function finale() {
  const NODES = [['안티오키아', 146, 44], ['셀레우키아', 138, 50], ['살라미스', 118, 62], ['파포스', 96, 70], ['페르게', 64, 56], ['피시디아 안티오키아', 58, 26], ['이코니온', 84, 24], ['리스트라', 94, 36], ['데르베', 110, 38], ['리스트라', 94, 36], ['이코니온', 84, 24], ['피시디아 안티오키아', 58, 26], ['페르게', 64, 56], ['아탈리아', 56, 60], ['안티오키아', 146, 44]];
  const EP = { 7: 'lystra', 8: 'derbe', 11: 'antioch', 14: 'return' };
  let iv = 0;
  return overlay((box, close) => {
    box.appendChild(el('div', 'mut', '사도 13-14장 · 첫 선교 여행')).style.cssText = 'color:var(--gold);font-weight:700';
    box.appendChild(el('h2', '', '바오로의 길, 끝까지 걸었습니다')).style.fontSize = '21px';
    const c = document.createElement('canvas'); c.width = 160; c.height = 96; c.className = 'pix'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', '안티오키아에서 출발해 키프로스, 페르게, 피시디아 안티오키아, 이코니온, 리스트라, 데르베를 거쳐 되돌아와 안티오키아로 돌아오는 첫 선교 여행 경로 지도');
    box.appendChild(c);
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const land = () => {
      g.fillStyle = '#2f5f7a'; g.fillRect(0, 0, 160, 96); for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(160,210,230,.25)'; g.fillRect((k * 37) % 160, (k * 23) % 96, 3, 1); }
      g.fillStyle = '#c9b58f'; g.beginPath(); g.moveTo(0, 0); g.lineTo(160, 0); g.lineTo(160, 96); g.lineTo(150, 96); g.lineTo(148, 70); g.lineTo(140, 52); g.lineTo(132, 46); g.lineTo(118, 48); g.lineTo(100, 50); g.lineTo(84, 52); g.lineTo(70, 60); g.lineTo(58, 64); g.lineTo(44, 60); g.lineTo(30, 66); g.lineTo(14, 62); g.lineTo(0, 66); g.closePath(); g.fill();
      g.fillStyle = '#b39c74'; for (let k = 0; k < 60; k++) g.fillRect((k * 53) % 150, (k * 17) % 44, 2, 1);
      g.fillStyle = '#c9b58f'; g.beginPath(); g.moveTo(90, 68); g.lineTo(104, 62); g.lineTo(124, 58); g.lineTo(122, 63); g.lineTo(110, 70); g.lineTo(94, 74); g.closePath(); g.fill();
    };
    const paint = (t) => {
      land(); const n = Math.min(NODES.length - 1, t * 1.6);
      g.strokeStyle = '#a8423a'; g.lineWidth = 1; g.setLineDash([2, 2]); g.beginPath(); g.moveTo(NODES[0][1], NODES[0][2]);
      for (let i = 1; i <= Math.ceil(n); i++) { const f = Math.min(1, n - (i - 1)); const [, x0, y0] = NODES[i - 1], [, x1, y1] = NODES[i]; g.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f); }
      g.stroke(); g.setLineDash([]);
      const seen = new Set();
      NODES.forEach(([nm, x, y], i) => { if (i > n + .01 || seen.has(nm)) return; seen.add(nm); const ep = Object.values(EP).find((e) => ({ lystra: '리스트라', derbe: '데르베', antioch: '피시디아 안티오키아', return: '안티오키아' })[e] === nm); g.fillStyle = ep ? '#f7d27a' : '#efe4cf'; g.fillRect(x - 2, y - 2, 4, 4); g.fillStyle = '#3a2a1e'; g.fillRect(x - 1, y - 1, 2, 2); });
      if (n < NODES.length - 1) { const i = Math.floor(n), f = n - i, [, x0, y0] = NODES[i], [, x1, y1] = NODES[i + 1]; g.drawImage(ART.sprite(SPEC.paul, 0, Math.floor(t * 6) % 2), Math.round(x0 + (x1 - x0) * f) - 8, Math.round(y0 + (y1 - y0) * f) - 16); }
    };
    paint(RM.matches ? 99 : 0); if (!RM.matches) { const t0 = performance.now(); iv = setInterval(() => { const t = (performance.now() - t0) / 1000; paint(t); if (t * 1.6 > NODES.length) clearInterval(iv); }, 90); }
    const list = el('div', 'note');
    [['리스트라 편', 'lystra', '사도 14,8-20'], ['데르베 편', 'derbe', '사도 14,20-21'], ['피시디아 안티오키아 편', 'antioch', '사도 14,21-25'], ['안티오키아 귀환 편', 'return', '사도 14,26-28']].forEach(([nm, ep, ci]) => {
      const r = el('div'); r.style.cssText = 'display:flex;gap:8px;font-size:14px;align-items:baseline'; r.appendChild(el('span', '', nm)).style.cssText = 'color:var(--mute);width:150px;flex:none';
      const tt = ep === 'return' ? gs.f.frozen ? '머뭇거리다 머문 사람' : EP_T.return[gs.f.dawn] : epTitle(ep); r.appendChild(el('span', '', tt ? `‘${tt}’` : '아직 걷지 않음')).style.color = tt ? '' : 'var(--mute)'; list.appendChild(r);
    });
    box.appendChild(list);
    box.appendChild(el('p', '', '그들은 그곳에서 제자들과 함께 오랫동안 지냈다. 그리고 몇 해 뒤, 다른 민족들에게 열린 그 문을 두고 예루살렘에서 큰 회의가 열린다. (사도 15장)')).style.cssText = "font-family:'Noto Serif KR',serif;line-height:1.8;font-size:15px";
    const b = el('button', 'btn', '작전 보고서 보기'); b.onclick = () => { clearInterval(iv); close(); }; box.appendChild(b);
  });
}
function monologue() {
  const f = gs.f;
  const pre = { sol: '군대에서는 작전이 끝나면 보고를 한다. ', mer: '장사꾼은 돌아와 장부를 맞춘다. ', med: '의원은 긴 왕진을 마치면 환자들의 얼굴을 하나하나 떠올린다. ' }[org()];
  const a = f.frozen ? '어디로 갈지 정하지 못했지만, 머문 그 자리도 길이었다.' : f.dawn === 0 ? '바오로 곁에서 천막을 깁는다. 바늘이 오갈 때마다 길 위의 얼굴들이 떠오른다.' : f.dawn === 1 ? '고향 가는 배 위에서, 들려줄 이야기를 하나씩 꼽아 본다. 돌, 꽃다발, 등잔, 열쇠.' : '분수 옆 아이들이 매일 이야기를 조른다. 나는 믿음의 문을 지키는 사람이 되었다.';
  return pre + '그런데 이 보고서의 주어는 내가 아니었다. 하느님께서 하셨다. ' + a + ' 문은 열려 있다.';
}
function endScreen() {
  const f = gs.f;
  const picks = [['나루', ['굴러가는 항아리를 붙잡았다', '먼저 달려가 소식을 알렸다', '바오로의 짐을 대신 졌다'][f.gate]], ['마나엔', ['얼굴들을 얻었다고 말했다', '하느님께서 하셨다고 말했다', '아직 모르지만 다시 가고 싶다고 했다'][f.lost]], ['교회 보고', ['리스트라 이야기를 전했다', '데르베 이야기를 전했다', '안티오키아 이야기를 전했다'][f.night]], ['며칠 뒤', ['바오로와 천막을 깁는다', '고향으로 이야기를 전하러 갔다', '아이들을 가르치며 남았다'][f.dawn]]].filter((p) => p[1]);
  if (f.quiz) picks.push(['숨은 이야기', '아이들 퀴즈를 다 맞혔다']);
  const nd = Object.keys(gs.disc || {}).length, mins = Math.max(1, Math.round((gs.time || 0) / 60));
  const TITLE = f.frozen ? '머뭇거리다 머문 사람' : EP_T.return[f.dawn];
  const nq = (gs.q && gs.q.bundle === 3 ? 1 : 0) + (gs.q && gs.q.kids === 3 ? 1 : 0);
  const M = meta(); if (!gs.f.metaSaved) { gs.f.metaSaved = 1; M.clears++; M.titles[TITLE] = 1; M.ret = (M.ret || 0) + 1; M.complete = 1; M.me = gs.me; M.path = Object.assign({}, M.path, { return: TITLE });
    const own = Object.keys(gs.inv || {}); M.carry = { tokens: Array.from(new Set([...(M.carry && M.carry.tokens || []), ...own.filter((k) => IT[k] && IT[k].c === 'token')])), wear: Array.from(new Set([...(M.carry && M.carry.wear || []), ...own.filter((k) => IT[k] && IT[k].c === 'wear')])), city: 'return' };
    const best = Object.entries(gs.aff || {}).filter(([k]) => LETTER[k]).sort((a, b) => b[1] - a[1])[0]; if (best) M.letter = { from: PEOPLE[best[0]][0], text: fill('{n}, 모임의 집 문은 오늘도 열려 있어요. 열쇠는 잘 가지고 있지요? 언제든 돌아와요. 다음 길 이야기도 들려줘야 하니까요.'), read: false };
    saveMeta(M); save(); }
  const nm = Object.keys(gs.met || {}).length, np = Object.keys(PEOPLE).length, hs = Object.values(gs.aff || {}).reduce((a, b) => a + b, 0);
  const nmu = Object.keys(DATA.RELICS).filter(museumHas).length, NR = Object.keys(DATA.RELICS).length;
  const route = ['lystra', 'derbe', 'antioch'].map((e) => epTitle(e)).filter(Boolean);
  const text = `[바오로의 길 · 안티오키아 귀환 편 · 첫 선교 여행 완주]\n${myName()} · ${ORIGIN[org()][0]} · 칭호 ‘${TITLE}’${route.length ? '\n지난 길: ' + route.map((t) => '‘' + t + '’').join(' → ') : ''}\n공동체 ${gs.com} · 믿음 ${gs.faith} · 체력 ${gs.hp}/5 · 말씀 카드 ${gs.cards.length}/${CARD_TOTAL} · 들은 말씀 ${ECON.heard()}/${Object.keys(DATA.LEARN.heard).length} · 말씀 나눔 ${ECON.solved()}/${ECON.total()} · 천막 공방 ${gs.ws || 0}/3 · 사람 도감 ${nm}/${np} · 마음 ♥${hs} · 기억 상자 ${nmu}/${NR}\n${picks.map((p) => '- ' + p[0] + ': ' + p[1]).join('\n')}\n"${monologue()}"`;
  return overlay((box, close) => {
    const hd = el('div'); hd.appendChild(el('div', 'mut', '안티오키아 귀환 편 완료 · 사도 14,26-28')).style.cssText = 'color:var(--gold);font-weight:700'; hd.appendChild(el('h2', '', '최종 작전 보고서')).style.fontSize = '28px'; box.appendChild(hd);
    box.appendChild(el('div', 'badge', `칭호 · ${TITLE}`));
    box.appendChild(el('p', 'mut', `${myName()} · ${ORIGIN[org()][0]}`)).style.marginTop = '-6px';
    const st = el('div', 'stats'); [[gs.com, '공동체'], [gs.faith, '믿음'], [gs.hp + '/5', '체력'], [gs.cards.length + '/' + CARD_TOTAL, '말씀 카드']].forEach(([v, l]) => { const d = el('div'); d.appendChild(el('b', '', String(v))); d.appendChild(el('small', '', l)); st.appendChild(d); }); box.appendChild(st);
    const n = el('div', 'note'); n.appendChild(el('div', '', '나의 선택')).style.cssText = 'font-size:13px;font-weight:700;color:var(--gold);margin-bottom:4px';
    picks.forEach(([a, b]) => { const r = el('div'); r.style.cssText = 'display:flex;gap:8px;font-size:14px'; r.appendChild(el('span', '', a)).style.cssText = 'color:var(--mute);width:78px;flex:none'; r.appendChild(el('span', '', b)); n.appendChild(r); }); box.appendChild(n);
    box.appendChild(el('p', 'mut', `들은 말씀 ${ECON.heard()} / ${Object.keys(DATA.LEARN.heard).length} · 말씀 나눔 ${ECON.solved()} / ${ECON.total()} · 저녁 나눔 ${gs.nightScore || 0} / ${gs.nightTotal || DATA.LEARN.recall.length} · 천막 공방 ${gs.ws || 0} / 3 · 플레이 시간 약 ${mins}분`)); ECON.endWords(box);
    const ALLT = EP_T.return;
    const tc = el('div', 'chipsT'); ALLT.forEach((t) => tc.appendChild(el('span', M.titles[t] ? '' : 'off', M.titles[t] ? t : '???'))); box.appendChild(el('div', 'mut', `귀환 편 칭호 ${ALLT.filter((t) => M.titles[t]).length} / 4 · 다른 선택으로 다시 걸어 보세요`)).style.textAlign = 'center'; box.appendChild(tc);
    const allT = Object.values(EP_T).flat(), got = allT.filter((t) => M.titles[t]).length;
    box.appendChild(el('p', 'mut', `첫 선교 여행 전체 칭호 ${got} / ${allT.length}`)).style.cssText = 'text-align:center;color:var(--gold);font-size:13px';
    if (M.carry && M.carry.tokens.length) box.appendChild(el('p', 'mut', '모은 순례의 징표: ' + M.carry.tokens.map((k) => IT[k] ? IT[k].n : k).join(', '))).style.cssText = 'font-size:13px;color:var(--gold)';
    box.appendChild(el('p', '', monologue())).style.cssText = "font-family:'Noto Serif KR',serif;line-height:1.8";
    if (!f.quiz) box.appendChild(el('p', 'mut', '숨은 이야기를 놓쳤어요. 분수 옆 아이 루포의 퀴즈를 다 맞혀 보세요.'));
    box.appendChild(el('div', 'note', '다음 여정: 예루살렘 회의와 두 번째 선교 여행 (사도 15-18장) · 준비 중')).style.cssText += ';text-align:center;border:1px dashed var(--gold)';
    box.appendChild(el('p', 'mut', '말씀: 사도행전 13,1-4 · 14,24-28')).style.cssText = 'font-size:12px;text-align:center';
    const msg = el('p', 'mut', ''); msg.setAttribute('role', 'status'); msg.style.textAlign = 'center';
    const a = el('button', 'btn ghost', '결과 복사하기'); a.onclick = async () => { try { await navigator.clipboard.writeText(text); msg.textContent = '복사했습니다. 동기에게 붙여 넣어 보내 보세요.'; } catch (e) { msg.textContent = '복사가 막혀 있어요. 화면을 캡처해 보내 주세요.'; } };
    const b = el('button', 'btn ghost', '처음부터 다시 걷기'); b.onclick = () => { close(); newGame(); };
    box.appendChild(a); box.appendChild(msg); box.appendChild(b); if (EMBED) embedEnd(box);
    if (/^\/game/.test(location.pathname)) { const h = el('a', 'btn ghost', '← 첫 편(리스트라)부터 다시 걷기'); h.href = '/game/' + location.search; h.style.cssText = 'display:flex;align-items:center;justify-content:center;text-decoration:none'; box.appendChild(h); }
  });
}

/* ---------- 메뉴 ---------- */
/* ---------- 메뉴 ---------- */
/* ---------- 메뉴 ---------- */
const fmtTime = (sec) => { const m = Math.floor((sec || 0) / 60); return m < 1 ? '1분 미만' : m + '분'; };
function tabNote(body, close) {
  const o = el('div', 'note'); o.appendChild(el('div', '', '지금 할 일')).style.cssText = 'font-size:13px;font-weight:700;color:var(--gold)'; o.appendChild(el('div', '', OBJ[gs.step] || '')); body.appendChild(o);
  ECON.noteTab(body);
  const L = gs.letters || []; if (L.length) { const ln = el('div', 'note'); ln.appendChild(el('div', '', `편지함 · ${L.length}통` + (L.some((x) => !x.read) ? ' (새 편지)' : ''))).style.cssText = 'font-size:13px;font-weight:700;color:var(--gold);margin-bottom:6px';
    L.slice().reverse().forEach((x) => { const d = document.createElement('details'); d.style.cssText = 'border-top:1px solid var(--line);padding:6px 0'; const sm = document.createElement('summary'); sm.textContent = '✉ ' + (x.from === 'town' ? '안티오키아 교회' : PEOPLE[x.from] ? PEOPLE[x.from][0] : x.from) + (x.read ? '' : ' · 새 편지'); sm.style.cssText = 'cursor:pointer;font-size:14px'; d.appendChild(sm); d.appendChild(el('p', '', x.text)).style.cssText = "font-family:'Noto Serif KR',serif;font-size:14px;line-height:1.7;margin:6px 0 0"; d.addEventListener('toggle', () => { x.read = true; }); ln.appendChild(d); }); body.appendChild(ln); }
  const c = el('div', 'note'); c.appendChild(el('div', '', `말씀 카드 ${gs.cards.length} / ${CARD_TOTAL}`)).style.cssText = 'font-size:13px;font-weight:700;color:var(--gold);margin-bottom:6px';
  const cl = el('div', 'list');
  for (const id of Object.keys(CARDS)) { const has = gs.cards.includes(id), it = el('div', 'it' + (has ? '' : ' off')); it.appendChild(el('span', 'dot')); const t = el('div'); if (has) { t.appendChild(el('b', '', CARDS[id].cite + ' ')); t.appendChild(el('span', '', CARDS[id].title)); t.appendChild(el('div', 'mut', CARDS[id].sum)); } else t.textContent = CARD_HINT[id] || '이야기를 따라가면 얻어요'; it.appendChild(t); cl.appendChild(it); }
  c.appendChild(cl); body.appendChild(c);
  body.appendChild(el('p', 'mut', `플레이 시간 ${fmtTime(gs.time)} · 진행 상황은 이 기기에 자동으로 저장돼요.`));
  const r = el('button', 'btn ghost', '처음부터 다시'); r.onclick = () => { if (r.dataset.c) { close(); newGame(); } else { r.dataset.c = 1; r.textContent = '지금까지 한 내용이 지워져요. 한 번 더 누르면 처음부터 시작해요'; } }; body.appendChild(r);
}
function tabBag(body, close, show) {
  const inv = gs.inv || {}, keys = Object.keys(inv).filter((k) => IT[k] && inv[k] > 0);
  body.appendChild(el('p', 'mut', '주운 물건, 받은 선물, 입을 옷이 모여요. 물건을 누르면 쓰거나 입을 수 있어요.'));
  const w = gs.wear || {}; const ws = Object.values(w).filter(Boolean); body.appendChild(el('div', 'mut', '입은 것: ' + (ws.length ? ws.map((k) => IT[k].n).join(', ') : '없음'))).style.fontSize = '13px';
  if (!keys.length) body.appendChild(el('div', 'note', '보따리가 비어 있어요. 마을과 들판에서 반짝이는 물건을 주워 보세요.'));
  const g = el('div', 'bag'), det = el('div', 'note'); det.style.display = 'none';
  keys.forEach((k) => { const b = el('button', 'bi' + (Object.values(w).includes(k) ? ' on' : '')); b.appendChild(matIcon(k)); b.appendChild(el('b', '', IT[k].n)); b.appendChild(el('small', '', '×' + inv[k]));
    b.onclick = () => { det.style.display = ''; det.innerHTML = ''; det.appendChild(el('b', '', IT[k].n)); det.appendChild(el('p', '', IT[k].d)).style.cssText = 'font-size:14px;margin:4px 0';
      const cat = { gift: '선물로 좋아요', relic: DATA.RELICS[k] ? (museumHas(k) ? '기억 상자에 기증한 물건' : '시메온 어른에게 기억 상자로 기증할 수 있어요') : '', use: '쓸 수 있어요', wear: '입을 수 있어요', token: '지나온 도시를 기억하는 순례의 징표 · 다음 길로 가져가요' }[IT[k].c]; if (cat) det.appendChild(el('div', 'mut', cat)).style.fontSize = '13px';
      if (IT[k].c === 'use') { const a = el('button', 'btn', '쓰기'); a.style.marginTop = '8px'; a.onclick = () => { if (useItem(k)) show('bag'); }; det.appendChild(a); }
      if (IT[k].c === 'wear') { const a = el('button', 'btn', Object.values(w).includes(k) ? '벗기' : '입기'); a.style.marginTop = '8px'; a.onclick = () => { setWear(k); show('bag'); }; det.appendChild(a); }
    }; g.appendChild(b); });
  body.appendChild(g); body.appendChild(det);
  const pan = gs.pan || {}, m = gs.mat || {};
  body.appendChild(el('p', 'mut', '저녁 재료: 빵, 물' + ['fish', 'fig', 'olive'].filter((k) => pan[k]).map((k) => ', ' + FOOD_NAME[k]).join('') + ` · 공방 재료: 염소털 ${m.hair || 0}, 실 ${m.thread || 0}, 가죽 ${m.leather || 0}`)).style.fontSize = '13px';
}
function tabBox(body) {
  const n = Object.keys(DATA.RELICS).filter(museumHas).length;
  body.appendChild(el('p', 'mut', `기억 상자 ${n} / ${Object.keys(DATA.RELICS).length}. 성경 이야기가 깃든 물건을 시메온 어른께 가져가 기증하세요. 지난 도시들에서 기증한 물건도 그대로 남아 있어요.`));
  for (const [k, [cite, txt]] of Object.entries(DATA.RELICS)) { const has = museumHas(k), r = el('div', 'note'); r.style.cssText = 'display:flex;gap:10px;align-items:flex-start'; const ic = matIcon(k); ic.style.cssText = `width:36px;height:36px;image-rendering:pixelated;flex:none;${has ? '' : 'filter:brightness(0) opacity(.35)'}`; r.appendChild(ic); const t = el('div'); if (has) { t.appendChild(el('b', '', IT[k].n + ' ')); t.appendChild(el('span', 'cite', cite)).style.fontSize = '13px'; t.appendChild(el('p', '', txt)).style.cssText = 'font-size:14px;margin:2px 0'; } else t.appendChild(el('b', 'mut', invN(k) ? `${IT[k].n} · 보따리에 있어요` : '아직 비어 있어요')); r.appendChild(t); body.appendChild(r); }
}
function tabPeople(body) {
  const met = gs.met || {}, aff = gs.aff || {}, ids = Object.keys(PEOPLE), n = ids.filter((k) => met[k]).length;
  body.appendChild(el('p', 'mut', `사람 도감 ${n} / ${ids.length}. 말을 나눌수록 마음(♥)이 쌓여요. ♥ 3개가 되면 그 사람의 속마음을 들을 수 있어요.`));
  for (const k of ids) {
    const b = el('div', 'note'); b.style.cssText = 'display:flex;gap:12px;align-items:flex-start';
    const pc = document.createElement('canvas'); pc.width = 32; pc.height = 32; pc.style.cssText = 'width:44px;height:44px;border-radius:10px;image-rendering:pixelated;flex:none;border:1px solid var(--line)';
    const t = el('div');
    if (met[k]) { ART.face(E[k].sp.sit ? SPEC.crip : E[k].sp, (aff[k] || 0) >= 3 ? 'joy' : 'n', pc); const h = el('div'); h.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap'; h.appendChild(el('b', '', PEOPLE[k][0])); if (ECON.peopleTag) ECON.peopleTag(h, k); h.appendChild(el('span', 'hearts', heartStr(aff[k] || 0))); if (gs.hs && gs.hs[k]) h.appendChild(el('span', 'mut', '속마음을 들었다')).style.fontSize = '12px'; t.appendChild(h); t.appendChild(el('p', '', PEOPLE[k][1])).style.cssText = 'font-size:14px;margin:2px 0'; t.appendChild(el('div', 'cite', PEOPLE[k][2])).style.fontSize = '13px'; }
    else { const g = pc.getContext('2d'); g.fillStyle = '#17344a'; g.fillRect(0, 0, 40, 40); g.fillStyle = '#2e5470'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.fillText('?', 16, 23); t.appendChild(el('b', 'mut', '아직 만나지 않은 사람')); }
    b.appendChild(pc); b.appendChild(t); body.appendChild(b);
  }
}
function tabSet(body, close) {
  const tog = (label, key) => { const b = el('button', 'btn ghost', ''); const up = () => { b.textContent = `${label} · ${SET[key] ? '켜짐' : '꺼짐'}`; b.setAttribute('aria-pressed', !!SET[key]); }; b.onclick = () => { SET[key] = !SET[key]; saveSet(); up(); audioWake(); if (key === 'sfx' && SET.sfx) sfx.ok(); if (key === 'vib') buzz(30); }; up(); return b; };
  body.appendChild(tog('도움 모드 (시간 제한 없음 · 길 안내)', 'help')); body.appendChild(tog('도움말 말풍선', 'tips'));
  body.appendChild(tog('배경음악', 'music')); body.appendChild(tog('효과음', 'sfx')); body.appendChild(tog('진동', 'vib')); body.appendChild(tog('큰 글씨', 'big'));
  body.appendChild(el('div', 'mut', '글자 나오는 속도'));
  const seg = el('div', 'seg');
  ['느리게', '보통', '빠르게', '바로'].forEach((t, i) => { const b = el('button', 'tab', t); b.setAttribute('aria-pressed', SET.speed === i); b.onclick = () => { SET.speed = i; saveSet(); [...seg.children].forEach((x, j) => x.setAttribute('aria-pressed', j === i)); }; seg.appendChild(b); });
  body.appendChild(seg);
  const hw = el('button', 'btn ghost', '조작 안내 다시 보기'); hw.onclick = () => { close(); setTimeout(() => howTo(false), 30); }; body.appendChild(hw);
  body.appendChild(el('p', 'mut', '진동은 기기와 브라우저에 따라 동작하지 않을 수 있어요.'));
}
function openMenu(tab = 'note') {
  if (!gs || ovl.classList.contains('show') || scriptOn) return;
  overlay((box, close) => {
    const head = el('div', 'seg'), body = el('div'); body.style.cssText = 'display:flex;flex-direction:column;gap:12px';
    const show = (k) => { [...head.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k)); body.innerHTML = ''; ({ note: tabNote, bag: tabBag, people: tabPeople, box: tabBox, set: tabSet })[k](body, close, show); };
    [['note', '수첩'], ['people', '사람'], ['set', '설정']].forEach(([k, t]) => { const b = el('button', 'tab', t); b.dataset.k = k; b.onclick = () => show(k); head.appendChild(b); });
    box.appendChild(head); box.appendChild(body);
    const c = el('button', 'btn', '계속하기'); c.onclick = () => close(); box.appendChild(c);
    show(tab);
  });
}
$('menuBtn').addEventListener('click', () => openMenu());
addEventListener('keydown', (ev) => { if (ev.target && ev.target.tagName === 'INPUT') return; if ((ev.key === 'b' || ev.key === 'B' || ev.key === 'i' || ev.key === 'I') && !busy()) openMenu('bag'); });
addEventListener('keydown', (ev) => { if (ev.target && ev.target.tagName === 'INPUT') return; if (ev.key === 'Escape' || ev.key === 'm' || ev.key === 'M') { if (ovl.classList.contains('show')) return; openMenu(); } });

/* ---------- 저장 ---------- */
function save() { if (!gs) return; if (!scriptOn && gs.step !== 'arrive') gs.pos = { step: gs.step, x: P0.x, y: P0.y, dir: P0.dir }; try { localStorage.setItem(SAVE, JSON.stringify(gs)); } catch (e) {} }
function load() { try { const v = JSON.parse(localStorage.getItem(SAVE) || 'null'); return v && v.step ? v : null; } catch (e) { return null; } }
window.claude?.hot?.snapshot?.(() => gs);

/* ---------- 캐릭터 만들기 ---------- */
function createChar() {
  const m = defaultMe(); m.name = '';
  let iv = 0;
  return overlay((box, close) => {
    box.appendChild(el('div', 'mut', '새 여정')).style.cssText = 'color:var(--gold);font-weight:700';
    box.appendChild(el('h2', '', '나의 동행자 만들기')).style.fontSize = '26px';
    const top = el('div'); top.style.cssText = 'display:flex;gap:14px;align-items:center';
    const pv = document.createElement('canvas'); pv.width = 24; pv.height = 26; pv.setAttribute('role', 'img'); pv.setAttribute('aria-label', '내 캐릭터 미리보기');
    pv.style.cssText = 'width:96px;height:104px;image-rendering:pixelated;background:#7c9b4a;border-radius:14px;border:2px solid var(--line);flex:none';
    const right = el('div'); right.style.cssText = 'flex:1;display:flex;flex-direction:column;gap:6px';
    const lab = el('label', 'lbl2', '이름'); lab.htmlFor = 'pname';
    const nr = el('div'); nr.style.cssText = 'display:flex;gap:6px';
    const inp = document.createElement('input'); inp.id = 'pname'; inp.className = 'inp'; inp.maxLength = 8; inp.autocomplete = 'off'; inp.placeholder = NAMES.m[0];
    const rb = el('button', 'tab', '추천'); rb.style.cssText = 'flex:none;padding:0 12px';
    let ni = 0; rb.onclick = () => { ni = (ni + 1) % 4; inp.value = NAMES[m.g][ni]; };
    nr.appendChild(inp); nr.appendChild(rb); right.appendChild(lab); right.appendChild(nr);
    right.appendChild(el('div', 'lbl2', '성경 속 바오로의 동역자 이름을 추천해 드려요'));
    top.appendChild(pv); top.appendChild(right); box.appendChild(top);
    const sec = (t) => box.appendChild(el('div', 'lbl2', t));
    const segRow = (opts, get, set) => { const r = el('div', 'seg'); const up = () => [...r.children].forEach((b, i) => b.setAttribute('aria-pressed', opts[i][0] === get())); opts.forEach(([v, t]) => { const b = el('button', 'tab', t); b.onclick = () => { set(v); up(); redraw(); }; r.appendChild(b); }); up(); return r; };
    const swRow = (cols, names, get, set) => { const r = el('div', 'sws'); const up = () => [...r.children].forEach((b, i) => b.setAttribute('aria-pressed', cols[i] === get())); cols.forEach((c, i) => { const b = el('button', 'sw'); b.style.background = c; b.setAttribute('aria-label', names[i]); b.onclick = () => { set(c); up(); redraw(); }; r.appendChild(b); }); up(); return r; };
    sec('성별');
    let styleWrap;
    box.appendChild(segRow([['m', '남성'], ['f', '여성']], () => m.g, (v) => { m.g = v; m.st = STYLES[v][0][0]; inp.placeholder = NAMES[v][0]; buildStyles(); beardWrap.style.display = v === 'm' ? '' : 'none'; }));
    sec('출신');
    const oc = el('div'); oc.style.cssText = 'display:flex;flex-direction:column;gap:6px';
    const upO = () => [...oc.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.o === m.o));
    for (const [k, [t, d]] of Object.entries(ORIGIN)) { const b = el('button', 'ocard'); b.dataset.o = k; b.appendChild(el('b', '', t)); b.appendChild(el('span', '', d)); b.onclick = () => { m.o = k; upO(); }; oc.appendChild(b); }
    upO(); box.appendChild(oc);
    sec('피부'); box.appendChild(swRow(SKIN, ['밝은 피부', '보통 피부', '구릿빛 피부', '짙은 피부'], () => m.skin, (v) => { m.skin = v; }));
    sec('머리 모양'); styleWrap = el('div'); box.appendChild(styleWrap);
    const buildStyles = () => { styleWrap.innerHTML = ''; styleWrap.appendChild(segRow(STYLES[m.g], () => m.st, (v) => { m.st = v; })); };
    buildStyles();
    sec('머리 색'); box.appendChild(swRow(HAIRC, ['검은 머리', '갈색 머리', '밤색 머리', '흰머리'], () => m.hc, (v) => { m.hc = v; }));
    const beardWrap = el('div'); beardWrap.appendChild(el('div', 'lbl2', '수염')); beardWrap.appendChild(segRow([[false, '없음'], [true, '있음']], () => m.beard, (v) => { m.beard = v; })); box.appendChild(beardWrap);
    sec('옷 색'); box.appendChild(swRow(ROBE, ['붉은 옷', '푸른 옷', '초록 옷', '자주 옷', '황토 옷'], () => m.robe, (v) => { m.robe = v; }));
    const go = el('button', 'btn', '이 모습으로 떠나기');
    go.onclick = () => { clearInterval(iv); m.name = (inp.value || inp.placeholder).replace(/[<>&"']/g, '').trim().slice(0, 8) || NAMES[m.g][0]; sfx.card(); close(m); };
    box.appendChild(go);
    const g = pv.getContext('2d'); g.imageSmoothingEnabled = false; let spec = meSpec(m), tick = 0;
    function redraw() { spec = meSpec(m); paint(); }
    function paint() { g.fillStyle = '#7c9b4a'; g.fillRect(0, 0, 24, 26); g.fillStyle = '#8aab55'; g.fillRect(3, 21, 18, 2); const dir = [0, 2, 3, 1][Math.floor(tick / 8) % 4], fr = RM.matches ? 0 : [1, 0, 2, 0][tick % 4]; g.drawImage(ART.sprite(spec, dir, fr), 4, 3); }
    paint(); iv = setInterval(() => { tick++; paint(); }, 180);
  });
}
/* ---------- 시작 화면 ---------- */
async function title() {
  const sv = load(); const can = sv && !sv.done && sv.step !== 'arrive';
  fx.fadeTo = 0; fx.fade = 0;
  gs = null; hud();
  view.demo = true; mood('day');
  try { await Promise.race([document.fonts.ready, sleep(1500)]); } catch (e) {}
  wrap.classList.add('ttl'); view.title = true;
  const M = meta();
  const v = EMBED ? (can && !EMBED_NEW ? 'cont' : 'new') : await overlay((box, close) => {
    box.appendChild(el('p', '', '첫 선교 여행의 마지막 길. 바오로와 바르나바를 떠나보냈던 시리아 안티오키아 교회로 함께 돌아가, 하느님께서 하신 일을 보고하세요.')).style.fontSize = '15px';
    box.appendChild(el('p', 'mut', '사도행전 14,24-28 · 약 20분 · 소리를 켜면 더 좋아요')).style.fontSize = '13px';
    const W = DATA.WORDS[daySeed() % DATA.WORDS.length]; box.appendChild(el('p', '', `오늘의 말씀 · ${W[1]} (${W[0]})`)).style.cssText = "font-family:'Noto Serif KR',serif;font-size:13px;color:#ffe2a8";
    if (SEASON) box.appendChild(el('div', 'mut', SEASON.msg)).style.cssText = 'font-size:13px;color:var(--gold)';
    if (M.letter && !M.letter.read) { const lb = el('button', 'btn ghost', `✉ ${M.letter.from}에게서 편지가 와 있어요`); lb.onclick = () => { const p2 = el('div', 'journal'); p2.appendChild(el('h3', '', M.letter.from + '의 편지')); p2.appendChild(el('p', '', M.letter.text)).style.margin = '0'; lb.replaceWith(p2); M.letter.read = true; saveMeta(M); }; box.appendChild(lb); }
    if (M.complete) { const dl = el('a', 'btn ghost', '첫 편(리스트라)부터 다시 걷기 →'); dl.href = /^\/game/.test(location.pathname) ? '/game/' + location.search : 'https://claude.ai/artifact/7mJvPcfxVtn9KBQ7xUgSpY'; dl.target = /^\/game/.test(location.pathname) ? '_self' : '_blank'; dl.style.cssText = 'display:flex;align-items:center;justify-content:center;text-decoration:none'; box.appendChild(dl); }
    if (M.clears) { const ALLT = ['천막을 함께 짓는 사람', '이야기를 전하러 떠난 사람', '믿음의 문을 지키는 사람', '머뭇거리다 머문 사람']; box.appendChild(el('div', 'mut', `걸어 본 여정 ${M.clears}번 · 모은 칭호 ${ALLT.filter((t) => M.titles[t]).length} / 4`)).style.cssText = 'font-size:13px;color:var(--gold)'; const tc = el('div', 'chipsT'); tc.style.justifyContent = 'flex-start'; ALLT.forEach((t) => tc.appendChild(el('span', M.titles[t] ? '' : 'off', M.titles[t] ? t : '???'))); box.appendChild(tc); }
    if (can) { const a = el('button', 'btn', '이어서 하기'); a.onclick = () => close('cont'); box.appendChild(a); }
    const b = el('button', can ? 'btn ghost' : 'btn', can ? '처음부터 시작' : '여정 시작하기'); b.onclick = () => close('new'); box.appendChild(b);
    if (/^\/game/.test(location.pathname)) { const h = el('a', 'mut', '← 성당 홈으로'); h.href = '/' + location.search; h.style.cssText = 'text-align:center;font-size:14px;color:var(--mute);padding:6px'; box.appendChild(h); }
  });
  wrap.classList.remove('ttl'); view.title = false;
  audioWake(); view.demo = false; dailyCheck();
  if (v === 'cont') { gs = norm(sv); gs.paused = 0; buildMe(); setWorld(gs.step); fx.fade = 0; fx.fadeTo = 0; if (gs.step === 'dawn' && !gs.f.dawnSeen) { gs.f.dawnSeen = 1; run(dawnScene); } }
  else newGame();
}
async function newGame() {
  gs = null; view.demo = true; hud();
  const M0 = meta(); let me = null, carried = null;
  if (M0.me) { const v = EMBED ? true : await overlay((box, close) => { box.appendChild(el('div', 'mut', '이어 하기')).style.cssText = 'color:var(--gold);font-weight:700'; box.appendChild(el('h2', '', '지난 여정의 동행자로 이어서 걸을까요?')).style.fontSize = '22px';
      const pv = document.createElement('canvas'); pv.width = 24; pv.height = 26; pv.style.cssText = 'width:72px;height:78px;image-rendering:pixelated;background:#7c9b4a;border-radius:12px;align-self:center'; pv.getContext('2d').drawImage(ART.sprite(meSpec(M0.me), 0, 0), 4, 3); box.appendChild(pv);
      box.appendChild(el('p', '', `${M0.me.name} · ${ORIGIN[M0.me.o][0]}`)).style.textAlign = 'center';
      if (M0.carry && (M0.carry.tokens.length || M0.carry.wear.length)) box.appendChild(el('p', 'mut', '가져가는 물건: ' + [...M0.carry.tokens, ...M0.carry.wear].map((k) => IT[k] ? IT[k].n : k).join(', '))).style.textAlign = 'center';
      const a = el('button', 'btn', '이 모습으로 이어 걷기'); a.onclick = () => close(true); box.appendChild(a); const b = el('button', 'btn ghost', '새 동행자 만들기'); b.onclick = () => close(false); box.appendChild(b); });
    if (v) { me = M0.me; carried = M0.carry; } }
  if (!me) me = await createChar(); audioWake();
  gs = freshGS(); gs.me = me; gs.ng = meta().clears || 0; Object.assign(gs, ORIGIN[me.o][2]); buildMe();
  if (!EMBED || EC.ep === 'lystra') await howTo(true); view.demo = false; initCritters(); { const M = meta(); M.lastDay = null; saveMeta(M); } dailyCheck();
  fx.fade = 0; fx.fadeTo = 0; view.place = null; TQ.length = 0; ['c1', 'c2', 'c3', 'c4'].forEach((id) => { E[id].wander = null; }); E.lucius.wander = [19, 11, 23, 13];
  P0.sp = SPEC.me; if (carried) { for (const k of [...(carried.wear || []), ...(carried.tokens || [])]) if (IT[k]) invAdd(k, 1, true); }
  setWorld('arrive'); save(); run(intro);
}

/* ---------- 살아 있는 마을 ---------- */
const CRIT = [];
let bumpCd = 0, smokeT = 0, leafT = 2;
function bump(dir) {
  if (bumpCd > 0) return; const o = entAt(P0.x + D[dir][0], P0.y + D[dir][1], P0); if (!o || !o.vis || scriptOn) return;
  bumpCd = 1.6; hop(o);
  if (o.sp.ox) { sfx.moo(); bubble(o, '음메?', 1.2); return; }
  if (o.sp.goat) { sfx.moo(); bubble(o, '매에!', 1.2); return; }
  bubble(o, ['어이쿠!', '앗, 조심하시오.', '길 좀 비켜 주겠소?', '무슨 일이오?'][Math.floor(Math.random() * 4)], 1.4); tone(300, .05, 'square', .02);
}
function initCritters() {
  CRIT.length = 0;
  for (let i = 0; i < 7; i++) { const [px0, py0, px1, py1] = CFG.doves; const x = px0 * T + rnd(0, (px1 - px0) * T), y = py0 * T + rnd(4, (py1 - py0) * T); CRIT.push({ k: 'dove', x, y, hx: x, hy: y, tx: x, ty: y, st: 'peck', t: rnd(0, 2), fr: 0, vx: 0, vy: 0, alt: 0, dir: 1 }); }
  for (const [x, y] of CFG.hens) CRIT.push({ k: 'hen', x: x * T, y: y * T + 4, hx: x * T, hy: y * T + 4, tx: x * T, ty: y * T + 4, dir: 1, t: rnd(1, 3), run: 0, fr: 0 });
  ['#f4ecdd', '#f2d36b', '#b8a6e0', '#e889a0', '#9fd0e0', '#f2d36b'].forEach((col, i) => CRIT.push({ k: 'bfly', x: rnd(0, MW * T), y: i < 4 ? rnd(20 * T, MH * T) : rnd(3 * T, 6 * T), ph: rnd(0, 6), col }));
}
initCritters();
function updCritters(dt, tnow, dark) {
  const px = P0.px + 8, py = P0.py + 12, live = !!gs;
  for (const c of CRIT) {
    if (c.k === 'dove') {
      const d = Math.hypot(c.x - px, c.y - py);
      if (c.st === 'peck') {
        c.t -= dt; if (c.t < 0) { c.t = rnd(.3, 1.8); c.fr = Math.random() < .5 ? 1 : 0; if (Math.random() < .45) { const [qx0, qy0, qx1, qy1] = CFG.doves; c.tx = Math.max(qx0 * T + 4, Math.min(qx1 * T + 8, c.x + rnd(-12, 12))); c.ty = Math.max(qy0 * T + 8, Math.min(qy1 * T + 8, c.y + rnd(-6, 6))); } }
        const dx = c.tx - c.x, dy = c.ty - c.y, L = Math.hypot(dx, dy); if (L > .5) { c.x += (dx / L) * 14 * dt; c.y += (dy / L) * 14 * dt; c.dir = dx < 0 ? 1 : 2; }
        const near = live && (d < 26 || (scriptOn && ents.some((e) => e.vis && e.moving && Math.hypot(e.px + 8 - c.x, e.py + 12 - c.y) < 18)));
        if (near) { if (gs && gs.step === 'free' && Math.random() < .2 && PICKS.length < 16) { const tx = Math.floor(c.x / T), ty = Math.floor(c.y / T); if (!solidAt(tx, ty) && !PICKS.some((p) => p.x === tx && p.y === ty) && !(tx === P0.x && ty === P0.y)) PICKS.push({ x: tx, y: ty, k: 'feather', id: 'f', tmp: true }); } c.st = 'fly'; c.vx = (c.x >= px ? 1 : -1) * rnd(55, 85); c.vy = rnd(-14, 14); c.dir = c.vx < 0 ? 1 : 2; if (Math.random() < .5) tone(rnd(900, 1300), .04, 'triangle', .015); }
      } else if (c.st === 'fly') { c.x += c.vx * dt; c.y += c.vy * dt; c.alt += 52 * dt; c.fr = Math.floor(tnow * 14) % 2; if (c.alt > 140) { c.st = 'gone'; c.t = rnd(6, 12); } }
      else if (c.st === 'gone') { c.t -= dt; if (c.t < 0 && Math.hypot(c.hx - px, c.hy - py) > 70) { c.st = 'land'; c.x = c.hx; c.y = c.hy; c.tx = c.hx; c.ty = c.hy; c.alt = 90; } }
      else if (c.st === 'land') { c.alt -= 60 * dt; c.fr = Math.floor(tnow * 14) % 2; if (c.alt <= 0) { c.alt = 0; c.st = 'peck'; } }
    } else if (c.k === 'hen') {
      const d = Math.hypot(c.x + 4 - px, c.y + 4 - py);
      if (live && d < 22 && c.run <= 0) { c.run = .7; const ang = Math.atan2(c.y - py, c.x - px); c.tx = c.x + Math.cos(ang) * 30; c.ty = c.y + Math.sin(ang) * 14; bubble0(c); tone(760, .05, 'square', .02); tone(520, .07, 'square', .02, .06); }
      c.t -= dt; if (c.run <= 0 && c.t < 0) { c.t = rnd(1, 3.5); c.tx = c.hx + rnd(-28, 28); c.ty = c.hy + rnd(-6, 6); }
      c.run -= dt; const sp2 = c.run > 0 ? 70 : 16, dx = c.tx - c.x, dy = c.ty - c.y, L = Math.hypot(dx, dy);
      c.tx = Math.max(4 * T, Math.min(31 * T, c.tx)); c.ty = Math.max(c.hy - 10, Math.min(c.hy + 10, c.ty));
      if (L > 1) { c.x += (dx / L) * sp2 * dt; c.y += (dy / L) * sp2 * dt; c.dir = dx < 0 ? 1 : 2; c.fr = Math.floor(tnow * (c.run > 0 ? 14 : 6)) % 2; } else c.fr = Math.floor(tnow * 2 + c.hx) % 4 === 0 ? 1 : 0;
      if (c.say) { c.say -= dt; if (c.say <= 0) c.say = 0; }
    } else if (c.k === 'bfly') {
      c.x += (Math.cos(tnow * .6 + c.ph) * 16 + Math.sin(tnow * 2.3 + c.ph * 2) * 8) * dt; c.y += (Math.sin(tnow * .9 + c.ph) * 10 + Math.cos(tnow * 3.1 + c.ph) * 6) * dt;
      if (c.x < 0) c.x += MW * T; if (c.x > MW * T) c.x -= MW * T; if (c.y < 2 * T) c.y = 2 * T; if (c.y > MH * T - 4) c.y = MH * T - 4;
    }
  }
  bumpCd -= dt;
  smokeT -= dt; if (smokeT <= 0) { smokeT = .55; for (const [x, y] of ART.chimneys) fx.parts.push({ k: 'smoke', x: x + rnd(-1, 1), y, vx: rnd(3, 9), vy: rnd(-11, -7), t: 0, d: rnd(2.6, 3.6) }); }
  leafT -= dt; if (leafT <= 0 && !RM.matches) { leafT = rnd(1.2, 3); const cs = ART.canopies.filter((c) => c.k === 'o' && Math.abs(c.x - P0.px) < 200 && Math.abs(c.y - P0.py) < 260); const c = cs[Math.floor(Math.random() * cs.length)]; if (c) fx.parts.push({ k: 'leaf', x: c.x + rnd(6, 30), y: c.y + rnd(8, 22), vx: rnd(4, 12), vy: rnd(10, 16), t: 0, d: rnd(2.2, 3.2), ph: rnd(0, 6) }); }
}
function bubble0(c) { c.say = 1; }
let chatT = 9;
function updChatter(dt) {
  if (!gs || busy() || gs.step !== 'free') return; chatT -= dt; if (chatT > 0) return; chatT = rnd(10, 16);
  const near = ['simeon', 'lucius', 'manaen', 'sailor', 'fishwife', 'kid3', 'kid4', 'roper', 'porter', 'toll'].map((id) => E[id]).filter((e) => e && e.vis && !e.bub && dist(e, P0) <= 6 && dist(e, P0) >= 2);
  const e = near[Math.floor(Math.random() * near.length)]; if (!e) return;
  const L = ['사도들이 돌아왔대!', '오늘 밤 온 교회가 모인대요.', '숭어 사세요, 숭어!', '배가 또 들어왔네.'];
  if (gs.ws >= 1) L.push('바오로 천막이 새것처럼 됐대!'); if (gs.ws >= 2) L.push('분수 옆에 그늘막 생겼다!'); if (gs.ws >= 3) L.push('모임의 집 앞에 큰 차양이 섰대요!');
  if (gs.q && gs.q.bundle === 3) L.push('도시들에서 선물이 왔다며?'); if (gs.q && gs.q.kids === 3) L.push('그리스도인! 그리스도인!'); if ((gs.aff[pidOf(e.id)] || 0) >= 2) L.push(fill('{n}, 또 보네요!'));
  bubble(e, L[Math.floor(Math.random() * L.length)], 2.6);
}
function drawSeason(tnow, dark, layer) {
  if (!SEASON || !gs) return;
  if (layer === 'ground') {
    if (SEASON.id === 'advent') { const X = CFG.wreath[0] * T + 8, Y = CFG.wreath[1] * T + 8, lit = adventCandles(); ctx.fillStyle = '#2f5a36'; for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2; ctx.fillRect(Math.round(X + Math.cos(an) * 7) - 1, Math.round(Y + Math.sin(an) * 4) - 1, 3, 2); } ctx.fillStyle = '#c0392b'; ctx.fillRect(X - 1, Y - 5, 2, 1);
      [[-6, -1], [-2, -4], [3, -4], [6, -1]].forEach(([dx, dy], i) => { const col = i === 2 ? '#e889a0' : '#7a4a9a'; ctx.fillStyle = col; ctx.fillRect(X + dx, Y + dy - 5, 2, 6); if (i < lit) { const f = Math.floor(tnow * 8 + i) % 2; ctx.fillStyle = '#f0a43a'; ctx.fillRect(X + dx, Y + dy - 7 - f, 2, 2); ctx.fillStyle = '#fff3cf'; ctx.fillRect(X + dx, Y + dy - 7, 1, 1); } }); }
    return;
  }
  // 광장 등불 줄
  const x0 = CFG.lanterns[0] * T, x1 = CFG.lanterns[1] * T, y0 = CFG.lanterns[2] * T - 10; ctx.fillStyle = '#5a3d25';
  for (let x = x0; x < x1; x += 2) { const k = ((x - x0) % 72) / 72; ctx.fillRect(x, Math.round(y0 + Math.sin(k * Math.PI) * 5), 2, 1); }
  for (let i = 0; i < Math.floor((x1 - x0) / 36) + 1; i++) { const lx = x0 + 8 + i * 36 + (i ? 0 : 0), k = ((lx - x0) % 72) / 72, ly = Math.round(y0 + Math.sin(k * Math.PI) * 5) + 1, sw = Math.round(Math.sin(tnow * 2 + i) * .6);
    ctx.fillStyle = '#3b2f2a'; ctx.fillRect(lx - 1 + sw, ly, 5, 1); ctx.fillStyle = SEASON.id === 'advent' ? (i % 2 ? '#7a4a9a' : '#e2b65c') : (i % 2 ? '#c0392b' : '#e2b65c'); ctx.fillRect(lx - 1 + sw, ly + 1, 5, 5); ctx.fillStyle = dark > .1 ? '#fff3cf' : '#f7e08a'; ctx.fillRect(lx + sw, ly + 2, 3, 3); }
  if (SEASON.id === 'xmas') { const sx = 17 * T + 8, sy = 3 * T + Math.round(Math.sin(tnow) * 1), a = .6 + Math.sin(tnow * 3) * .3; ctx.globalAlpha = a; ctx.fillStyle = '#fff3cf'; ctx.fillRect(sx, sy - 6, 1, 13); ctx.fillRect(sx - 6, sy, 13, 1); ctx.fillRect(sx - 2, sy - 2, 5, 5); ctx.globalAlpha = 1; }
}
function drawGuide(tnow) {
  const pth = view.guide; for (let i = 0; i < pth.length; i++) { const [x, y] = pth[i], a = .35 + .65 * Math.max(0, Math.sin(tnow * 4 - i * .55)); const nx = pth[i + 1] || [x + (x - (pth[i - 1] || [x, y])[0]), y + (y - (pth[i - 1] || [x, y])[1])], hor = nx[1] === y; const side = i % 2 ? 3 : -3;
    const fx2 = x * T + 7 + (hor ? 0 : side), fy2 = y * T + 9 + (hor ? side : 0); ctx.globalAlpha = a * .45; ctx.fillStyle = '#ffd98a'; ctx.fillRect(fx2 - 2, fy2 - 2, 7, 8); ctx.globalAlpha = a; ctx.fillStyle = '#7a5a2a'; ctx.fillRect(fx2, fy2 + 1, 3, 4); ctx.fillStyle = '#ffe9a8'; ctx.fillRect(fx2, fy2 + 1, 3, 3); ctx.fillRect(fx2, fy2 - 1, 1, 1); ctx.fillRect(fx2 + 2, fy2 - 1, 1, 1); ctx.fillStyle = '#fffbea'; ctx.fillRect(fx2 + 1, fy2 + 1, 1, 1); }
  ctx.globalAlpha = 1;
}

/* ---------- 메인 루프 ---------- */
const view = { s: 3, cx: 0, cy: 0, w: 0, h: 0, demo: true, dpr: 1, focus: null, cine: false, cineK: 0, near: null, place: null };
const CLOUDS = [{ x: 100, y: 120, rx: 70, ry: 34, v: 6 }, { x: 420, y: 330, rx: 92, ry: 40, v: 5 }, { x: 250, y: 470, rx: 60, ry: 28, v: 7 }];
const BIRDS = []; let birdT = 6;
function resize() {
  const r = wrap.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); view.dpr = dpr;
  view.s = Math.max(2, Math.round(cv.width / (T * 10.5)));
  view.w = cv.width / view.s; view.h = cv.height / view.s;
}
addEventListener('resize', resize); resize();

function update(dt) {
  // 플레이어 이동
  if (gs && (view.action ? !view.action.paused && !dlg.classList.contains('show') : !busy())) {
    let want = keyHeld.length ? keyHeld[keyHeld.length - 1] : held;
    if (want >= 0) { tapPath = null; }
    if (!P0.moving) {
      if (want >= 0) { if (!tryStep(P0, want)) { P0.dir = want; bump(want); } }
      else if (tapPath && tapPath.length) {
        const [nx, ny] = tapPath[0]; const dir = D.findIndex(([dx, dy]) => dx === nx - P0.x && dy === ny - P0.y);
        if (dir < 0 || !tryStep(P0, dir)) { tapPath = null; } else tapPath.shift();
      } else if (tapPath && !tapPath.length) {
        const t = tapTarget; tapPath = null; tapTarget = null;
        if (t && t.feat) { face(P0, t); examine(t.feat); } else if (t && dist(P0, t) === 1) { face(P0, t); interact(t); }
      }
    }
  }
  for (const e of ents) {
    if (!e.vis) continue;
    if (e.moving) {
      e.t += dt * e.speed; e.anim += dt * e.speed;
      if (e.t >= 1) { e.t = 1; e.moving = false; e.fx = e.x; e.fy = e.y; }
      e.px = (e.fx + (e.x - e.fx) * e.t) * T; e.py = (e.fy + (e.y - e.fy) * e.t) * T;
      if (!e.moving) { e.px = e.x * T; e.py = e.y * T; }
    }
    if (!e.moving && e.path.length) {
      const [nx, ny] = e.path[0]; const dir = D.findIndex(([dx, dy]) => dx === nx - e.x && dy === ny - e.y);
      if (dir < 0) { e.path = []; }
      else if (tryStep(e, dir)) { e.path.shift(); e.stuck = 0; }
      else { e.stuck = (e.stuck || 0) + dt; if (e.stuck > .8) { e.ghost = true; } }
      if (!e.path.length && !e.moving) { const f = e.onArrive; e.onArrive = null; f && f(); }
    } else if (!e.moving && !e.path.length && e.onArrive) { const f = e.onArrive; e.onArrive = null; f(); }
    if (e.moving && !e.path.length && e.onArrive && e.t >= 1) { const f = e.onArrive; e.onArrive = null; f(); }
    if (e.follow && gs && dist(e, P0) > 9 && !P0.moving) { const bx = P0.x - D[P0.dir][0], by = P0.y - D[P0.dir][1]; place(e, inMap(bx, by) && !solidAt(bx, by) ? bx : P0.x, inMap(bx, by) && !solidAt(bx, by) ? by : P0.y, P0.dir); dust(e.px + 8, e.py + 12, 4); }
    if (e.follow && !e.moving && !e.path.length && gs && dist(e, P0) > 1) { const pth = bfs(e.x, e.y, P0.x, P0.y, Object.assign({}, e, { ghost: true }), true); if (pth && pth.length) { e.path = pth.slice(0, 1); e.speed = P0.moving ? 5.2 : 3.6; } }
    // 배회
    if (e.wander && !e.moving && !e.path.length && !scriptOn && gs && !busy()) {
      if (e.paused > 0) e.paused -= dt;
      else { e.wt -= dt; if (e.wt <= 0) { e.wt = rnd(1.2, 3.5); const d = Math.floor(Math.random() * 4); const [dx, dy] = D[d]; const nx = e.x + dx, ny = e.y + dy, w = e.wander; if (nx >= w[0] && nx <= w[2] && ny >= w[1] && ny <= w[3] && !(P0.x === nx && P0.y === ny)) tryStep(e, d); else e.dir = d; } }
    }
    if (e.jump > 0) e.jump = Math.max(0, e.jump - dt * 2.6);
    if (e.bub) { e.bub.t -= dt; if (e.bub.t <= 0) e.bub = null; }
  }
  // 이야기 자동 진행
  if (gs && !busy()) {
    if (gs.step === 'meet' && dist(P0, E.simeon) <= 2) run(meetScene);
  }
  // 글자 효과
  if (typing && !typing.done) {
    typing.acc += dt * [26, 42, 80, 9999][SET.speed ?? 1]; const n = Math.floor(typing.acc);
    if (n > typing.i) { typing.i = Math.min(typing.full.length, n); dtext.textContent = typing.full.slice(0, typing.i); if (typing.i % 3 === 0) voiceBlip(typing.voice); if (typing.i >= typing.full.length) finishTyping(); }
  }
  // 효과
  for (let i = 0; i < 3; i++) fx.tint[i] += (fx.tintTo[i] - fx.tint[i]) * Math.min(1, dt * 1.2);
  if (fx.fade !== fx.fadeTo) { const s = (fx.fadeSpd || 1.5) * dt; fx.fade = fx.fade < fx.fadeTo ? Math.min(fx.fadeTo, fx.fade + s) : Math.max(fx.fadeTo, fx.fade - s); }
  fx.shake = Math.max(0, fx.shake - dt); fx.flash = Math.max(0, fx.flash - dt * 1.5);
  if (view.action && !view.action.paused && !dlg.classList.contains('show')) {
    const A = view.action; if (!A.help) A.t -= dt; $('actBar').style.width = Math.max(0, (A.t / A.T) * 100) + '%';
    if (!P0.moving) {
      const zi = CFG.zones.findIndex((z) => zoneHit(z)); if (zi >= 0) finishAction(zi);
      else if (A.t <= 0) finishAction(3);
    }
  }
  fx.white = Math.max(0, fx.white - dt * .9);
  for (const a of [fx.texts, fx.pillars, fx.rings]) { for (const x of a) x.t += dt; }
  fx.texts = fx.texts.filter((x) => x.t < x.d); fx.pillars = fx.pillars.filter((x) => x.t < x.d); fx.rings = fx.rings.filter((x) => x.t < .5);
  for (const p of fx.parts) p.t += dt;
  for (let i = fx.parts.length - 1; i >= 0; i--) { const p = fx.parts[i]; if (p.t >= p.d) { if (p.k === 'stone') dust(p.x1, p.y1, 3, '#bdb3a0'); fx.parts.splice(i, 1); } }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) { $('toast').classList.remove('show'); nextToast(); } }
  if (banT > 0) { banT -= dt; if (banT <= 0) $('banner').classList.remove('show'); }
  if (gs && !gs.done && !ovl.classList.contains('show')) gs.time = (gs.time || 0) + dt;
  if (gs) { const [inN, inS, outN, outS] = CFG.places, out = CFG.isOut(P0.x, P0.y), pl = out ? outN : inN; if (pl !== view.place) { if (view.place && !scriptOn) banner(pl, out ? outS : inS); view.place = pl; $('place').textContent = pl; } }
  for (const c of CLOUDS) { c.x += c.v * dt; if (c.x - c.rx > MW * T + 40) { c.x = -c.rx - 40; c.y = rnd(40, MH * T - 40); } }
  birdT -= dt; if (birdT <= 0) { birdT = rnd(14, 28); const y = rnd(40, MH * T - 120); for (let i = 0; i < 3; i++) BIRDS.push({ x: -30 - i * 14, y: y + i * 7 - (i === 1 ? 10 : 0), vx: rnd(40, 52), ph: rnd(0, 6) }); }
  for (const b of BIRDS) b.x += b.vx * dt;
  for (let i = BIRDS.length - 1; i >= 0; i--) if (BIRDS[i].x > MW * T + 40) BIRDS.splice(i, 1);
  updCritters(dt, performance.now() / 1000);
  updGuide(dt); updChatter(dt); updDaily();
  musicTick();
}

let demoT = 0;
const TT = { bg: null, c: null, W: 0, H: 0, t: 0, px: 0 };
function drawTitle(dt) {
  const s2 = Math.max(2, Math.round(cv.width / 140)), W = Math.ceil(cv.width / s2), H = Math.ceil(cv.height / s2);
  if (!TT.bg || TT.W !== W || TT.H !== H) { TT.W = W; TT.H = H; TT.bg = document.createElement('canvas'); TT.bg.width = W; TT.bg.height = H; ART.title(TT.bg.getContext('2d'), W, H, 0, 0, null, 'bg'); ART.grade(TT.bg, .6); TT.c = document.createElement('canvas'); TT.c.width = W; TT.c.height = H; }
  TT.t += RM.matches ? 0 : dt; const g = TT.c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(TT.bg, 0, 0);
  ART.title(g, W, H, TT.t, Math.sin(TT.t * .25) * .4, [SPEC.paul, SPEC.barn, SPEC.me], 'fg');
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(TT.c, 0, 0, W * s2, H * s2);
}
function draw(dt) {
  const s = view.s;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#0b1620'; ctx.fillRect(0, 0, cv.width, cv.height);
  if (view.title && !gs) { drawTitle(dt); return; }
  let tx, ty;
  if (view.demo || !gs) { demoT += dt * .15; tx = 17.5 * T + Math.sin(demoT) * 70; ty = 15 * T + Math.cos(demoT * .8) * 40; }
  else if (view.action) { tx = (P0.px + E.paul.px) / 2 + 8; ty = (P0.py + E.paul.py) / 2 - view.h * .06; }
  else { const f = view.focus || P0; tx = f.px + 8; ty = f.py + 8 + view.h * (dlg.classList.contains('show') ? .2 : .06); }
  if (view.tx === undefined || Math.hypot(tx - view.tx, ty - view.ty) > T * 7 || RM.matches) { view.tx = tx; view.ty = ty; }
  else { const k = 1 - Math.exp(-dt * 7); view.tx += (tx - view.tx) * k; view.ty += (ty - view.ty) * k; }
  let cx = view.tx - view.w / 2, cy = view.ty - view.h / 2;
  const mw = MW * T, mh = MH * T;
  cx = view.w >= mw ? (mw - view.w) / 2 : Math.max(0, Math.min(mw - view.w, cx));
  cy = view.h >= mh ? (mh - view.h) / 2 : Math.max(-40, Math.min(mh - view.h, cy));
  if (fx.shake > 0 && !RM.matches) { cx += rnd(-2, 2); cy += rnd(-2, 2); }
  cx = Math.round(cx * s) / s; cy = Math.round(cy * s) / s; view.cx = cx; view.cy = cy;
  ctx.setTransform(s, 0, 0, s, -Math.round(cx * s), -Math.round(cy * s));
  ctx.drawImage(ART.G, 0, 0);
  const tnow = performance.now() / 1000, dark = 1 - (fx.tint[0] + fx.tint[1] + fx.tint[2]) / 765, wind = .55 + Math.sin(tnow * .31) * .3 + Math.sin(tnow * 1.7) * .15;
  // 밀밭 물결
  const FLD = CFG.field; if (FLD && !RM.matches && cx < (FLD[2] + 1) * T && cx + view.w > FLD[0] * T && cy < (FLD[3] + 1) * T && cy + view.h > FLD[1] * T) {
    for (let ty = FLD[1]; ty <= FLD[3]; ty++) for (let x = FLD[0] * T; x < (FLD[2] + 1) * T; x += 2) { const v = Math.sin((x + ty * 9 - tnow * 34) / 17) * wind; if (v > .45) { ctx.fillStyle = `rgba(255,246,200,${(v - .45) * .55})`; ctx.fillRect(x, ty * T + 1, 2, 5); } else if (v < -.55) { ctx.fillStyle = `rgba(60,40,30,${(-v - .55) * .35})`; ctx.fillRect(x, ty * T + 2, 2, 12); } }
  }
  ART.workshop(ctx, gs ? gs.ws || 0 : 0, tnow, 'ground');
  if (view.guide && view.guide.length) drawGuide(tnow);
  drawPicks(tnow); ECON.draw(tnow); drawSeason(tnow, dark, 'ground');
  for (const c of CRIT) { if (c.k === 'dove' && c.st === 'peck') ART.dove(ctx, c.x, c.y, c.fr, false, c.dir === 1); else if (c.k === 'hen') ART.hen(ctx, c.x, c.y, c.dir, c.fr, c.run > 0); }
  if (dark > .08) { ctx.fillStyle = `rgba(255,190,100,${Math.min(.85, dark * 2)})`; for (const [hx, hy] of ART.houses) { ctx.fillRect(hx * T + 7, hy * T + 8, 7, 6); ctx.fillRect(hx * T + 47, hy * T + 8, 7, 6); } }
  for (const [wx, wy, ww, wh] of CFG.water || []) { if ((wx + ww) * T < cx || wx * T > cx + view.w || (wy + wh) * T < cy || wy * T > cy + view.h) continue; ctx.fillStyle = 'rgba(200,235,245,.55)'; const n = Math.max(3, ww * wh * 2); for (let k = 0; k < n; k++) { const ph = (tnow * .7 + k * .37) % 1, X = wx * T + 5 + ((k * 7 + Math.floor(tnow * .7 + k * .37) * 11) % (ww * T - 10)), Y = wy * T + 6 + ((k * 13) % (wh * T - 10)); ctx.fillRect(X, Y, Math.round(4 - Math.abs(ph - .5) * 6), 1); } }
  const list = ents.filter((e) => e.vis).sort((a, b) => (a.py + (a.lying ? -6 : 0)) - (b.py + (b.lying ? -6 : 0)));
  const R = (v) => Math.round(v * s) / s;
  let wsDrawn = false; const wsLv = gs ? gs.ws || 0 : 0; ART.wsDeco = gs ? gs.deco : null;
  for (const e of list) {
    if (!wsDrawn && e.py >= ART.ws.y * T) { wsDrawn = true; ART.workshop(ctx, wsLv, tnow, 'mid'); }
    const walkFr = e.moving ? [1, 0, 2, 0][Math.floor(e.anim * 2) % 4] : 0;
    const img = ART.sprite(e.sp, e.dir, walkFr);
    const jy = (e.jump > 0 && !RM.matches ? Math.sin(Math.PI * (1 - e.jump)) * 6 : 0) + (walkFr && !e.sp.ox ? 1 : 0);
    if (e.sp.ox) ctx.drawImage(img, R(e.px - 4), R(e.py - 4 - jy));
    else if (e.sp.goat) ctx.drawImage(img, R(e.px - 1), R(e.py + 1 - jy));
    else if (e.lying) { ctx.save(); ctx.translate(R(e.px + 8), R(e.py + 10)); ctx.rotate(-Math.PI / 2); ctx.drawImage(img, -10, -8); ctx.restore(); }
    else { const idle = !e.moving && !RM.matches && ((tnow + e.seed) % 2.4) > 1.8 ? 1 : 0; ctx.drawImage(img, R(e.px), R(e.py - 4 - jy + idle)); }
  }
  if (!wsDrawn) ART.workshop(ctx, wsLv, tnow, 'mid');
  if (false) { const x = Math.round(P0.px + 3), y = Math.round(P0.py - 9); ctx.fillStyle = '#5a3d25'; ctx.fillRect(x, y + 2, 10, 2); ctx.fillStyle = '#9a8a5a'; for (let k = 0; k < gs.wood; k++) ctx.fillRect(x + k * 3, y + k % 2, 4, 2); }
  if (false) { const x = Math.round(P0.px + 5), y = Math.round(P0.py - 10); ctx.fillStyle = '#261a14'; ctx.fillRect(x - 1, y - 1, 8, 7); ctx.fillStyle = '#b4553a'; ctx.fillRect(x, y + 1, 6, 4); ctx.fillStyle = '#8f3f2b'; ctx.fillRect(x + 4, y + 1, 2, 4); ctx.fillStyle = '#8fc0d6'; ctx.fillRect(x + 1, y, 4, 1); }
  ctx.drawImage(ART.O, 0, 0);
  for (const c of ART.canopies) { if (c.x > cx + view.w + 8 || c.x + c.c.width < cx - 8 || c.y > cy + view.h || c.y + c.c.height < cy) continue; const off = RM.matches ? 0 : Math.round((Math.sin(tnow * 1.15 + c.s) * .55 + Math.sin(tnow * .4 + c.s * .3) * .45) * wind * (c.k === 'c' ? .9 : 1.4)); ctx.drawImage(c.c, c.x + off, c.y); }
  ART.workshop(ctx, gs ? gs.ws || 0 : 0, tnow, 'top'); drawSeason(tnow, dark, 'top');
  drawSparkles(tnow);
  ART.laundry(ctx, tnow, RM.matches ? 0 : wind);
  for (const c of CRIT) { if (c.k === 'dove' && c.st !== 'peck' && c.st !== 'gone') ART.dove(ctx, c.x, c.y - c.alt, c.fr, true, c.dir === 1); else if (c.k === 'bfly' && dark < .1) ART.butterfly(ctx, c.x, c.y, Math.floor(tnow * 10 + c.ph) % 2, c.col); else if (c.k === 'hen' && c.say > 0) { ctx.fillStyle = '#f4ecdd'; ctx.font = '6px sans-serif'; ctx.fillText('꼬꼬!', Math.round(c.x - 2), Math.round(c.y - 4)); } }
  // 빛기둥
  if (fx.pillars.length) { ctx.globalCompositeOperation = 'lighter'; for (const pl of fx.pillars) { const env = Math.sin(Math.PI * Math.min(1, pl.t / pl.d)), [r, g2, b] = pl.col; for (const [w, a] of [[26, .18], [12, .42]]) { const gr = ctx.createLinearGradient(0, pl.y - 90, 0, pl.y + 4); gr.addColorStop(0, `rgba(${r},${g2},${b},0)`); gr.addColorStop(.8, `rgba(${r},${g2},${b},${a * env})`); gr.addColorStop(1, `rgba(${r},${g2},${b},0)`); ctx.fillStyle = gr; ctx.fillRect(pl.x - w / 2, pl.y - 90, w, 94); } ctx.fillStyle = `rgba(${r},${g2},${b},${.35 * env})`; ctx.beginPath(); ctx.ellipse(pl.x, pl.y, 14, 4, 0, 0, Math.PI * 2); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; }
  // 터치 물결
  for (const rg of fx.rings) { const k = rg.t / .5; ctx.strokeStyle = `rgba(226,182,92,${1 - k})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(rg.x, rg.y, 2 + k * 8, 1 + k * 4, 0, 0, Math.PI * 2); ctx.stroke(); }
  // 몸으로 고르기 자리
  if (view.action) { const pul = .5 + Math.sin(tnow * 6) * .5; ctx.lineWidth = 1.5; CFG.zones.forEach((z, i) => { const [zx, zy] = zonePos(z); ctx.strokeStyle = `rgba(${['240,160,124', '226,182,92', '143,193,164'][i]},${.5 + pul * .5})`; ctx.beginPath(); ctx.ellipse(zx, zy + 5, 14 + pul * 3, 6 + pul, 0, 0, Math.PI * 2); ctx.stroke(); }); }
  // 불꽃·횃불
  const flame = (x, y, big) => { const f = Math.floor(tnow * 9 + x) % 3; ctx.fillStyle = '#d9532b'; ctx.fillRect(x - 3, y - 2, 6, 4); ctx.fillStyle = '#f0a43a'; ctx.fillRect(x - 2, y - 4 - (f === 1 ? 1 : 0), 4, 5); ctx.fillStyle = '#f7d27a'; ctx.fillRect(x - 1, y - 2 - (f === 2 ? 1 : 0), 2, 3); if (big) { ctx.fillStyle = '#d9532b'; ctx.fillRect(x + f - 1, y - 7 - f, 1, 2); } };
  if (CFG.fire) { const fx2 = CFG.fire[0] * T + 8, fy2 = CFG.fire[1] * T + 2; ctx.fillStyle = '#5a3d25'; ctx.fillRect(fx2 - 5, fy2 + 2, 10, 2); ctx.fillStyle = '#7d7262'; ctx.fillRect(fx2 - 6, fy2 + 3, 2, 2); ctx.fillRect(fx2 + 4, fy2 + 3, 2, 2); flame(fx2, fy2, true); }
  for (const X of [16 * T + 3, 19 * T + 12]) { const Y = 16 * T + 4; ctx.fillStyle = '#4d341f'; ctx.fillRect(X - 1, Y, 2, 6); ctx.fillStyle = '#6b4a2e'; ctx.fillRect(X - 2, Y, 4, 1); if (dark > .08) flame(X, Y - 1, false); }
  // 구름 그림자와 새
  if (dark < .1) { ctx.fillStyle = `rgba(24,40,30,${.07 * (1 - dark * 9)})`; for (const c of CLOUDS) { ctx.beginPath(); ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#2b2622'; for (const b of BIRDS) { const x = Math.round(b.x), y = Math.round(b.y + Math.sin(tnow * 2 + b.ph) * 3), up = Math.floor(tnow * 7 + b.ph) % 2 ? -1 : 1; ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x - 3, y + up, 2, 1); ctx.fillRect(x + 2, y + up, 2, 1); } }
  // 말 걸 수 있는 사람
  const nr = view.near;
  if (nr && !nr.feat && !nr.mark && gs && !busy()) { const x = Math.round(nr.px + 4), y = Math.round(nr.py - 16 + (nr.sp.child ? 4 : 0) + (nr.sp.ox ? 6 : 0) + Math.sin(tnow * 4) * 1); ctx.fillStyle = '#261a14'; ctx.fillRect(x - 1, y - 1, 10, 7); ctx.fillRect(x + 1, y + 5, 4, 2); ctx.fillStyle = '#f4ecdd'; ctx.fillRect(x, y, 8, 5); ctx.fillRect(x + 2, y + 5, 2, 1); ctx.fillStyle = '#1f2a30'; ctx.fillRect(x + 1, y + 2, 1, 1); ctx.fillRect(x + 3, y + 2, 1, 1); ctx.fillRect(x + 5, y + 2, 1, 1); }
  // 표시
  const bob = Math.sin(performance.now() / 220) * 1.5;
  for (const e of list) if (e.mark && gs && !busy()) {
    const x = Math.round(e.px + 7), y = Math.round(e.py - 13 + (e.sp.tall ? -1 : 0) + bob);
    ctx.fillStyle = '#261a14'; ctx.fillRect(x - 1, y - 1, 4, 8); ctx.fillRect(x - 1, y + 7, 4, 4);
    ctx.fillStyle = '#e2b65c'; ctx.fillRect(x, y, 2, 6); ctx.fillRect(x, y + 8, 2, 2);
  }
  for (const p of fx.parts) {
    const k = p.t / p.d;
    if (p.k === 'stone') { const x = p.x0 + (p.x1 - p.x0) * k, y = p.y0 + (p.y1 - p.y0) * k - Math.sin(Math.PI * k) * 22; ctx.fillStyle = '#3b302a'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 4, 4); ctx.fillStyle = '#a49c8c'; ctx.fillRect(Math.round(x), Math.round(y), 2, 2); }
    else if (p.k === 'spark') { ctx.globalAlpha = (1 - k) * (.55 + .45 * Math.sin(p.t * 18 + p.ph)); ctx.fillStyle = p.col; const x = Math.round(p.x + p.vx * p.t), y = Math.round(p.y + p.vy * p.t + 10 * p.t * p.t); ctx.fillRect(x, y, 1, 1); if (k < .5) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); } ctx.globalAlpha = 1; }
    else if (p.k === 'smoke') { const r = 1 + k * 3; ctx.globalAlpha = (1 - k) * .45; ctx.fillStyle = dark > .1 ? '#8a8aa0' : '#e6e2ea'; ctx.fillRect(Math.round(p.x + p.vx * p.t + Math.sin(p.t * 2) * 2 - r), Math.round(p.y + p.vy * p.t - r), Math.round(r * 2), Math.round(r * 2)); ctx.globalAlpha = 1; }
    else if (p.k === 'leaf') { ctx.globalAlpha = Math.min(1, (1 - k) * 3); ctx.fillStyle = Math.floor(p.t * 4 + p.ph) % 2 ? '#a3b78a' : '#5d7a4f'; ctx.fillRect(Math.round(p.x + p.vx * p.t + Math.sin(p.t * 3 + p.ph) * 5), Math.round(p.y + p.vy * p.t), 2, 1); ctx.globalAlpha = 1; }
    else if (p.k === 'blade') { ctx.globalAlpha = 1 - k; ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x + p.vx * p.t), Math.round(p.y + p.vy * p.t + 60 * p.t * p.t), 1, 2); ctx.globalAlpha = 1; }
    else if (p.k === 'heart') { if (p.t < 0) continue; const y = p.y - p.t * 18, x = p.x + Math.sin(p.t * 5 + p.ph) * 3; ctx.globalAlpha = Math.min(1, (1 - k) * 2); ctx.fillStyle = '#2e2640'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 7, 6); ctx.fillStyle = '#e8607a'; ctx.fillRect(Math.round(x), Math.round(y), 2, 2); ctx.fillRect(Math.round(x) + 3, Math.round(y), 2, 2); ctx.fillRect(Math.round(x), Math.round(y) + 1, 5, 2); ctx.fillRect(Math.round(x) + 1, Math.round(y) + 3, 3, 1); ctx.fillRect(Math.round(x) + 2, Math.round(y) + 4, 1, 1); ctx.fillStyle = '#ffd0d8'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); ctx.globalAlpha = 1; }
    else if (p.k === 'petal') { ctx.globalAlpha = Math.min(1, (1 - k) * 2); ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x + p.vx * p.t + Math.sin(p.t * 5 + p.ph) * 4), Math.round(p.y + p.vy * p.t), 2, 1); ctx.globalAlpha = 1; }
    else { ctx.globalAlpha = 1 - k; ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x + p.vx * p.t), Math.round(p.y + p.vy * p.t + 40 * p.t * p.t), 2, 2); ctx.globalAlpha = 1; }
  }
  // 화면 효과
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const tc = fx.tint.map(Math.round);
  if (tc.some((v) => v < 254)) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(${tc[0]},${tc[1]},${tc[2]})`; ctx.fillRect(0, 0, cv.width, cv.height); ctx.globalCompositeOperation = 'source-over'; }
  if (dark > .05) {
    ctx.globalCompositeOperation = 'lighter';
    const LS = CFG.fire ? [[CFG.fire[0] * T + 8, CFG.fire[1] * T, 40, 1]] : [];
    if (dark > .08) { LS.push([16 * T + 3, 16 * T + 3, 36, .85], [19 * T + 12, 16 * T + 3, 36, .85]); if (gs && gs.ws >= 3) LS.push([ART.ws.x * T + 36, ART.ws.y * T - 8, 30, .9]); if (SEASON) for (let i = 0; i < Math.floor((CFG.lanterns[1] - CFG.lanterns[0]) * T / 36) + 1; i++) LS.push([CFG.lanterns[0] * T + 8 + i * 36, CFG.lanterns[2] * T - 4, 16, .6]); for (const [hx, hy] of ART.houses) LS.push([hx * T + 10, hy * T + 12, 20, .5], [hx * T + 50, hy * T + 12, 20, .5]); }
    for (const [lx, ly, r, a] of LS) { const sx = (lx - cx) * s, sy = (ly - cy) * s, R2 = r * s; if (sx < -R2 || sy < -R2 || sx > cv.width + R2 || sy > cv.height + R2) continue; const fl = .86 + Math.sin(tnow * 9 + lx) * .08 + Math.sin(tnow * 23 + ly) * .05; const gr = ctx.createRadialGradient(sx, sy, 0, sx, sy, R2); gr.addColorStop(0, `rgba(255,170,80,${Math.min(.5, dark * 1.25) * a * fl})`); gr.addColorStop(1, 'rgba(255,140,60,0)'); ctx.fillStyle = gr; ctx.fillRect(sx - R2, sy - R2, R2 * 2, R2 * 2); }
    ctx.globalCompositeOperation = 'source-over';
  }
  if (fx.flash > 0) { ctx.fillStyle = `rgba(200,40,30,${fx.flash * .35})`; ctx.fillRect(0, 0, cv.width, cv.height); }
  if (fx.white > 0) { ctx.fillStyle = `rgba(255,244,214,${fx.white})`; ctx.fillRect(0, 0, cv.width, cv.height); }
  if (!view.vig || view.vigW !== cv.width || view.vigH !== cv.height) { const vg = ctx.createRadialGradient(cv.width / 2, cv.height / 2, Math.min(cv.width, cv.height) * .35, cv.width / 2, cv.height / 2, Math.hypot(cv.width, cv.height) * .6); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(5,10,16,.42)'); view.vig = vg; view.vigW = cv.width; view.vigH = cv.height; }
  ctx.fillStyle = view.vig; ctx.fillRect(0, 0, cv.width, cv.height);
  // 말풍선
  const dpr = view.dpr, fs = (SET.big ? 14 : 12) * dpr;
  ctx.font = `700 ${fs}px 'Noto Sans KR', sans-serif`; ctx.textBaseline = 'top';
  for (const e of list) if (e.bub) {
    const maxW = 170 * dpr, words = e.bub.text.split(' '), lines = []; let ln = '';
    for (const w of words) { const t = ln ? ln + ' ' + w : w; if (ctx.measureText(t).width > maxW && ln) { lines.push(ln); ln = w; } else ln = t; } if (ln) lines.push(ln);
    const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 14 * dpr, h = lines.length * fs * 1.35 + 10 * dpr;
    let bx = (e.px + 8 - cx) * s - w / 2, by = (e.py - 10 - cy) * s - h - 6 * dpr;
    bx = Math.max(6 * dpr, Math.min(cv.width - w - 6 * dpr, bx)); by = Math.max(90 * dpr, by);
    ctx.globalAlpha = Math.min(1, e.bub.t * 3);
    ctx.fillStyle = '#261a14'; rr(bx - dpr, by - dpr, w + 2 * dpr, h + 2 * dpr, 8 * dpr); ctx.fill();
    ctx.fillStyle = '#f4ecdd'; rr(bx, by, w, h, 7 * dpr); ctx.fill();
    const ax = Math.max(bx + 10 * dpr, Math.min(bx + w - 10 * dpr, (e.px + 8 - cx) * s));
    ctx.beginPath(); ctx.moveTo(ax - 5 * dpr, by + h); ctx.lineTo(ax + 5 * dpr, by + h); ctx.lineTo(ax, by + h + 6 * dpr); ctx.fill();
    ctx.fillStyle = '#1f2a30'; lines.forEach((l, i) => ctx.fillText(l, bx + 7 * dpr, by + 5 * dpr + i * fs * 1.35));
    ctx.globalAlpha = 1;
  }
  // 떠오르는 수치
  ctx.textAlign = 'center'; ctx.font = `700 ${14 * dpr}px 'Noto Sans KR', sans-serif`;
  for (const ft of fx.texts) { if (ft.t < 0) continue; const k = ft.t / ft.d, x = (ft.x - cx) * s, y = (ft.y - cy) * s - ft.t * 30 * dpr; ctx.globalAlpha = k > .7 ? (1 - k) / .3 : 1; ctx.lineWidth = 4 * dpr; ctx.strokeStyle = '#1a120d'; ctx.strokeText(ft.text, x, y); ctx.fillStyle = ft.col; ctx.fillText(ft.text, x, y); ctx.globalAlpha = 1; }
  if (view.action) { ctx.font = `700 ${12 * dpr}px 'Noto Sans KR', sans-serif`; for (const z of CFG.zones) { const [zx, zy] = zonePos(z), x = (zx - cx) * s, y = (zy - 18 - cy) * s; ctx.lineWidth = 4 * dpr; ctx.strokeStyle = '#1a120d'; ctx.strokeText(z.label, x, y); ctx.fillStyle = '#f4ecdd'; ctx.fillText(z.label, x, y); } }
  ctx.textAlign = 'left';
  // 목표 방향 화살표
  const ot = gs && !busy() && !view.demo ? ({ meet: E.simeon, free: E.paul })[gs.step] : null;
  if (ot) {
    const sx = (ot.px + 8 - cx) * s, sy = (ot.py - cy) * s, m = 30 * dpr, top = 110 * dpr, bot = cv.height - 210 * dpr;
    if (sx < m || sx > cv.width - m || sy < top || sy > bot) {
      const ccx = cv.width / 2, ccy = (top + bot) / 2, ang = Math.atan2(sy - ccy, sx - ccx);
      const k = Math.min((cv.width / 2 - m) / Math.max(1e-6, Math.abs(Math.cos(ang))), ((bot - top) / 2) / Math.max(1e-6, Math.abs(Math.sin(ang))));
      ctx.save(); ctx.translate(ccx + Math.cos(ang) * k, ccy + Math.sin(ang) * k); ctx.rotate(ang);
      const z = dpr * (1 + Math.sin(tnow * 5) * .08);
      ctx.fillStyle = '#261a14'; ctx.beginPath(); ctx.moveTo(17 * z, 0); ctx.lineTo(-11 * z, -13 * z); ctx.lineTo(-11 * z, 13 * z); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e2b65c'; ctx.beginPath(); ctx.moveTo(12 * z, 0); ctx.lineTo(-8 * z, -9 * z); ctx.lineTo(-8 * z, 9 * z); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  // 영화식 띠
  view.cineK += ((view.cine ? 1 : 0) - view.cineK) * Math.min(1, dt * 5);
  if (view.cineK > .01) { const bh = cv.height * .07 * view.cineK; ctx.fillStyle = '#05080b'; ctx.fillRect(0, 0, cv.width, bh); ctx.fillRect(0, cv.height - bh, cv.width, bh); }
  if (fx.fade > 0) { ctx.fillStyle = `rgba(4,10,16,${fx.fade})`; ctx.fillRect(0, 0, cv.width, cv.height); }
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

let last = performance.now(), aT = 0;
function frame(t) {
  const dt = Math.min(.05, (t - last) / 1000); last = t;
  update(dt); draw(dt);
  if (tipT > 0) { tipT -= dt; if (tipT <= 0 || ovl.classList.contains('show')) hideTip(); }
  aT -= dt; if (aT <= 0) { aT = .15; aLabel();
    if (gs && !busy() && view.near && gs.step !== 'arrive') { const nr = view.near; if (nr.feat === 'ws') tip('ws', '빈 천막 공방이에요. 살펴보면 공방을 키울 수 있어요.', $('aBtn')); else if (nr.feat) tip('look', '물건도 살펴볼 수 있어요. 반짝이는 곳엔 이야기가 숨어 있어요.', $('aBtn')); else tip('talk', '버튼이 밝아졌어요! 눌러서 말을 걸어 보세요. 머리 위 말풍선이 보이는 사람과 이야기할 수 있어요.', $('aBtn')); } const hidePad = dlg.classList.contains('show') || ovl.classList.contains('show') || !gs || view.cine; $('pad').style.visibility = hidePad ? 'hidden' : 'visible'; $('hud').style.opacity = !gs || view.cine || view.action ? '0' : '1'; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* 테스트용 손잡이 */
window.__lystra = { get picks() { return PICKS; }, get gs() { return gs; }, E, P0, setWorld, place, run, advance, actionPress, busy, setTint, view };

const boot = (d) => {
  if (d && d.step && !d.done) { gs = norm(d); view.demo = false; buildMe(); setWorld(gs.step); hud(); return; }
  title();
};
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
