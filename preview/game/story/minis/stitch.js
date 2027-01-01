/* 바오로의 길 새 놀이 '천막 꿰매기 — 실타래 한 바퀴' (코린토, 사도 18,3) — 이 파일만 고치면 된다(작업 창: game/stitch 브랜치). 공통 도구는 _kit.js(PaulKit).
   실타래를 누르면 천막 폭 둘레를 한 바퀴 돌며 같은 색 땀을 바깥부터 꿰맨다. 실이 남으면 대기 칸으로, 대기 칸이 넘치면 엉킨다(폭마다 한 번은 프리스킬라가 한 칸 더).
   다섯 폭(천막·등잔·물고기·배·십자가), 셋째 폭부터는 '여기까지 하고 천막 세우기'. 큰 화면은 이 파일이 스스로 띄운다.
   실타래 차례(seeds)는 봇으로 돌려 고른 것 — 무늬(map)·칸(slots)·크기(sizes)를 바꾸면 다시 골라야 깨지는 판이 안 생긴다.
   ※ 총괄 창: 이번 달 순위를 켜려면 story.js mkRank 의 RKP 목록에 'stitch' 를 넣고 story.js 에 window.PAUL_STITCH_RANK = 1, 순위 서버(rank_apps_script.gs)의 점수게임_·최소초(40)·최대점(40000)에 stitch 를 넣는다.
      코린토 장에는 같은 제목의 리듬 놀이(chapters.js corinth 의 play:'rhythm')가 남아 있다 — 이야기에서는 빼고 노래 모음에만 두면 된다. */
(function (root) {
  const N = 12;
  /* c 염소털색 · r 붉은 가죽색 · b 쪽빛 · y 등불색 · g 올리브색 */
  const PANELS = [
    { name: '천막 무늬', seeds: [11, 31, 58], slots: 4, sizes: [10, 18], map: ['cccccccccccc', 'cbbbbbbbbbbc', 'cbbbbrrbbbbc', 'cbbbrrrrbbbc', 'cbbrrrrrrbbc', 'cbrrrccrrrbc', 'crrrccccrrrc', 'crrrccccrrrc', 'crrrccccrrrc', 'crrrccccrrrc', 'cbbbbbbbbbbc', 'cccccccccccc'] },
    { name: '등잔 무늬', seeds: [10, 138, 210], slots: 4, sizes: [8, 15], hidden: 3, map: ['rrccrrccrrcc', 'cbbbbybbbbbr', 'cbbbyyybbbbr', 'rbbbyyybbbbc', 'rbbbbybbbbbc', 'cbbbbcbbccbr', 'crrrrrrrbbcr', 'rcrrrrrrrrcc', 'rbcrrrrrrcbc', 'cbbccccccbbr', 'cbbbccccbbbr', 'rrccrrccrrcc'] },
    { name: '물고기 무늬', seeds: [76, 113, 122], slots: 3, sizes: [8, 15], hidden: 2, link: 1, map: ['yrrgyrrgyrrg', 'rbbbbbbbbbbr', 'gbbbbccccbby', 'ybcbccrcccbg', 'rbccccrcbccr', 'gbbcccrccccy', 'ybccccrcccbg', 'rbcbccrcccbr', 'rbbbbccccbbr', 'gbbbbbbbbbby', 'yggbbggbbggb', 'gygygygygygy'] },
    { name: '배 무늬', seeds: [83, 128, 164], slots: 3, sizes: [8, 14], hidden: 3, link: 1, map: ['cggccggccggc', 'gbbbbbybbbbg', 'cbbbbcybbbbc', 'cbbbccyrbbbc', 'gbbcccyrrbbg', 'cbccccyrrrbc', 'cbbbbbybbbbc', 'grrrrrrrrrrg', 'cbrryrryrrbc', 'cbbrrrrrrbbc', 'ggbbggbbggbb', 'bbggbbggbbgg'] },
    { name: '십자가 무늬', seeds: [180, 121, 51], slots: 3, sizes: [7, 13], hidden: 4, link: 1, map: ['ryyrryyrryyr', 'ybbbbccbbbby', 'ybgbbccbbgby', 'rbbbbccbbbbr', 'rccccccccccr', 'yccccccccccy', 'ybbbbccbbbby', 'rbbbbccbbbbr', 'rbgbbccbbgbr', 'ybbbbccbbbby', 'yggggccggggy', 'ryyrryyrryyr'] }
  ];
  const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  /* 자리 k(0~47): 아래 왼→오, 오른쪽 아래→위, 위 오→왼, 왼쪽 위→아래. 그 줄에서 바깥부터 첫 빈 땀을 돌려준다(-1 없음) */
  const look = (done, k) => { const s = Math.floor(k / N), i = k % N; for (let d = 0; d < N; d++) { const c = s === 0 ? i : s === 1 ? N - 1 - d : s === 2 ? N - 1 - i : d, r = s === 0 ? N - 1 - d : s === 1 ? N - 1 - i : s === 2 ? d : i; if (!done[r * N + c]) return r * N + c; } return -1; };
  const lap = (cells, done, sp) => { let m = 0; for (let k = 0; k < 4 * N && sp.n > 0; k++) { const j = look(done, k); if (j >= 0 && cells[j] === sp.c) { done[j] = 1; sp.n--; m++; } } return m; };
  const deal = (pi, seed) => { const p = PANELS[pi], R = rng(seed * 977 + pi), cells = p.map.join('').split(''), cnt = {}; cells.forEach((c) => (cnt[c] = (cnt[c] || 0) + 1)); const L = [];
    for (const c in cnt) { let n = cnt[c]; const [a, b] = p.sizes; while (n > 0) { let k = a + Math.floor(R() * (b - a + 1)); if (n - k < a) k = n <= b + 3 ? n : Math.ceil(n / 2); L.push({ c, n: k }); n -= k; } }
    for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
    L.forEach((s, i) => { s.id = i; }); const cols = [[], [], []]; L.forEach((s, i) => cols[i % 3].push(s));
    for (let h = 0, t = 0; h < (p.hidden || 0) && t < 99; t++) { const s = L[3 + Math.floor(R() * (L.length - 3))]; if (!s.hid) { s.hid = 1; h++; } }
    if (p.link) { const r = 2 + Math.floor(R() * 2), k = Math.floor(R() * 2); if (cols[k][r] && cols[k + 1][r]) { cols[k][r].link = cols[k + 1][r].id; cols[k + 1][r].link = cols[k][r].id; } }
    return { cells, cols }; };
  root.StitchCore = { N, PANELS, look, lap, deal, rng };
})(typeof window !== 'undefined' ? window : globalThis);
(function () {
  window.PaulMinis = window.PaulMinis || {};
  const { N, PANELS, look, lap, deal } = window.StitchCore;
  const COL = { c: ['#ecd9b0', '#b8996a', '#fff6dc', '염소털색'], r: ['#c4503a', '#7d2a1d', '#ec8a72', '붉은색'], b: ['#4b78b0', '#274870', '#8fb6e2', '쪽빛'], y: ['#f2b233', '#a06a10', '#ffe08a', '등불색'], g: ['#7c9a48', '#465c22', '#b4cf80', '올리브색'] };
  const WHO = [['paul', '바오로'], ['aquila', '아퀼라'], ['prisc', '프리스킬라']];
  const CSS = `.st5{position:fixed;inset:0;z-index:9000;background:#1c120b;color:#fff4dc;font:16px/1.55 'Noto Sans KR','Apple SD Gothic Neo',system-ui,sans-serif;word-break:keep-all;user-select:none;-webkit-user-select:none;overflow:hidden;touch-action:none}
.st5 *{box-sizing:border-box}.st5 canvas.c{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.st5 button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}.st5 button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.st5 .x{position:absolute;z-index:2;width:44px;height:44px;border:0;border-radius:12px;background:#3b2718;display:grid;place-items:center}
.st5 .x i{width:5px;height:16px;border:solid #fff4dc;border-width:0 5px;box-sizing:content-box}
.st5 .ov{position:absolute;inset:0;z-index:4;background:#160d07d9;overflow:auto;display:flex;padding:16px;touch-action:auto}
.st5 .ov.low{background:linear-gradient(#160d0700 25%,#160d07f2 62%)}.st5 .ov.low>div{margin:auto auto 0}
.st5 .ov>div{margin:auto;width:min(100%,400px);text-align:center;animation:st5 .25s ease-out}@keyframes st5{from{transform:translateY(16px);opacity:0}}
.st5 h2{font:900 34px/1.15 'Gowun Batang','Noto Serif KR',serif;margin:0 0 8px}.st5 p{margin:8px 0}
.st5 ol{list-style:none;margin:16px 0;padding:0;text-align:left;display:grid;gap:12px}.st5 li{display:grid;grid-template-columns:76px 1fr;gap:12px;align-items:center}.st5 li canvas{width:76px;height:60px;border-radius:10px;background:#3b2718}
.st5 .say{display:grid;grid-template-columns:64px 1fr;gap:12px;align-items:center;text-align:left;margin:14px 0}.st5 .say img{width:64px;height:64px;image-rendering:pixelated;border-radius:12px}
.st5 .go{width:100%;min-height:54px;border:0;border-radius:14px;background:#e2b65c;color:#1f2a30!important;font-weight:900;font-size:18px;margin-top:10px;box-shadow:0 4px 0 #8a6420}.st5 .go:active{transform:translateY(3px);box-shadow:none}
.st5 .sub{width:100%;min-height:46px;border:0;background:none;margin-top:4px;text-decoration:underline;text-underline-offset:4px}
.st5 .sc{font-size:44px;font-weight:900;line-height:1.15;color:#ffd36b;font-variant-numeric:tabular-nums}.st5 .cite{font-size:14px;color:#dcc399}
.st5 .live{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media(orientation:landscape) and (max-height:520px){.st5 .ov>div{width:min(100%,560px)}.st5 ol{margin:8px 0;gap:6px}.st5 h2{font-size:26px}.st5 .sc{font-size:34px}}
@media(orientation:landscape){.st5 .ov.low{background:linear-gradient(90deg,#160d0700 48%,#160d07e6 66%)}.st5 .ov.low>div{margin:auto 3% auto auto;width:min(40%,400px)}}
@media(prefers-reduced-motion:reduce){.st5 *{animation:none!important}}`;

  window.PaulMinis.stitch = (A) => {
    const tone = A.tone || (() => {}), buzz = A.buzz || (() => {}), music = (n) => { window.__mgMusic = n || ''; }, BASE = window.PAUL_STITCH_BASE == null ? '../' : window.PAUL_STITCH_BASE, TEST = !!window.PAUL_STITCH_TEST;
    const SK = 'paul-stitch5'; let rec = {}; try { rec = JSON.parse(localStorage.getItem(SK) || '{}') || {}; } catch (e) {}
    /* 이번 달 순위: story.js mkRank 의 점수 놀이 목록(RKP)에 'stitch' 를 넣은 뒤 window.PAUL_STITCH_RANK = 1 이면 켜진다(목록에 없으면 시간 놀이로 잘못 올라가므로 끄고 시작) */
    let rk = null; try { if (!TEST && window.__mkRank && window.PAUL_STITCH_RANK) rk = window.__mkRank('stitch', () => tangles, () => A.ctrl); } catch (e) {}
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; };
    const root = el('div', 'st5'), css = el('style'), cv = el('canvas', 'c'), live = el('div', 'live'), px = el('button', 'x'); css.textContent = CSS; live.setAttribute('aria-live', 'polite'); px.type = 'button'; px.setAttribute('aria-label', '멈춤'); px.appendChild(el('i'));
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', '천막 꿰매기'); root.append(css, cv, px, live); document.body.appendChild(root);
    const g = cv.getContext('2d'), IM = {}; const pic = (k) => { let i = IM[k]; if (!i) { i = IM[k] = new Image(); i.src = BASE + k + '.png'; } return i.complete && i.naturalWidth ? i : null; };
    ['bg/workshop', 'faces/paul', 'faces/aquila', 'faces/prisc', 'spr/paul_hd', 'spr/aquila_hd', 'spr/prisc_hd', 'spr/luke_hd', 'spr/gaius_hd'].forEach(pic);

    /* ===== 화면 크기 ===== */
    const CS = 22, OFF = 27, GT = OFF / CS, SIDE = N + 2 * GT, LAPU = 4 * SIDE; let W = 1, H = 1, D = 1, S = 1, OX = 0, OY = 0, L = {}, tiles = {};
    const fit = () => { W = root.clientWidth; H = root.clientHeight; D = Math.min(2.5, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; const land = W > H * 1.05;
      L = land ? { w: 800, h: 408, bx: 68, by: 70, px: 404, hy: 14, sy: 118, fy: 178, qy: 254, rows: 3, gap: 54 } : { w: 400, h: 748, bx: 68, by: 112, px: 8, hy: 10, sy: 448, fy: 508, qy: 590, rows: 3, gap: 56 };
      S = Math.min(W / L.w, H / L.h); OX = (W - L.w * S) / 2; OY = (H - L.h * S) / 2; if (!land && OY > 0) OY *= .7;
      px.style.left = OX + (L.px + (land ? 336 : 332)) * S + 'px'; px.style.top = OY + L.hy * S + 'px'; tiles = {}; };
    /* 땀 그림: 색·모양·꿰맨 상태마다 한 번만 그려 둔다 */
    const mark = (q, c, x, y, r) => { q.beginPath(); if (c === 'c') q.arc(x, y, r * .85, 0, 7); else if (c === 'r') { q.moveTo(x, y - r); q.lineTo(x + r, y); q.lineTo(x, y + r); q.lineTo(x - r, y); q.closePath(); } else if (c === 'b') q.rect(x - r * .75, y - r * .75, r * 1.5, r * 1.5); else if (c === 'y') { q.moveTo(x, y - r); q.lineTo(x + r, y + r * .8); q.lineTo(x - r, y + r * .8); q.closePath(); } else { const a = r * .35; q.rect(x - a, y - r, a * 2, r * 2); q.rect(x - r, y - a, r * 2, a * 2); } q.fill(); };
    const tile = (c, on) => { const k = c + on; if (tiles[k]) return tiles[k]; const z = Math.ceil(CS * S * D), t = el('canvas'); t.width = t.height = z; const q = t.getContext('2d'); q.scale(z / CS, z / CS); const [m, d, h] = COL[c];
      if (!on) { q.fillStyle = '#241910'; q.fillRect(0, 0, CS, CS); q.globalAlpha = .4; q.fillStyle = m; q.beginPath(); q.roundRect(1.2, 1.2, CS - 2.4, CS - 2.4, 4); q.fill(); q.globalAlpha = .95; q.fillStyle = m; mark(q, c, CS / 2, CS / 2, 4.2); }
      else { q.fillStyle = d; q.fillRect(0, 0, CS, CS); q.lineCap = 'round'; const X = (a, b, e, f) => { q.strokeStyle = '#0005'; q.lineWidth = 8.4; q.beginPath(); q.moveTo(a, b + 1.2); q.lineTo(e, f + 1.2); q.stroke(); q.strokeStyle = m; q.lineWidth = 7; q.beginPath(); q.moveTo(a, b); q.lineTo(e, f); q.stroke(); q.strokeStyle = h; q.lineWidth = 1.6; q.beginPath(); q.moveTo(a + .5, b - 1.8); q.lineTo(e - .5, f - 1.8); q.stroke(); }; X(5, 5, 17, 17); X(17, 5, 5, 17); }
      return (tiles[k] = t); };

    /* ===== 상태 ===== */
    let pi = 0, G = null, mode = 'menu', score = 0, chain = 0, best = 0, tangles = 0, stt = 0, last = 0, raf = 0, dead = false, idle = 0, toast = null, shake = 0, parts = [], threads = [], fin = null, tries = PANELS.map(() => 0), pend = [];
    const cur = () => PANELS[pi];
    const start = (i, extra) => { pi = i; const p = cur(), d = deal(i, p.seeds[(tries[i] + (rec.plays || 0)) % p.seeds.length]); G = { cells: d.cells, cols: d.cols, done: new Uint8Array(N * N), at: new Float32Array(N * N).fill(-9), n: 0, slots: [], max: p.slots + (extra || 0), saved: false, run: [], t: 0, won: 0 }; mode = 'play'; idle = 0; pend = []; threads = []; close(); music('work'); if (i === 1) say('물음표 실타래는 맨 앞에 와야 색이 보여요'); if (i === 2) say('끈으로 묶인 두 실타래는 함께 나가요'); live.textContent = `${i + 1}번째 폭, ${p.name}`; };
    const say = (t, face) => { toast = { t, face, life: 3.2 }; live.textContent = t; };
    const front = (c) => { const s = G.cols[c][0]; if (!s) return null; if (s.link == null) return [[c, s]]; const j = G.cols.findIndex((d, k) => k !== c && d[0] && d[0].id === s.link); return j < 0 ? 'wait' : c < j ? [[c, s], [j, G.cols[j][0]]] : [[j, G.cols[j][0]], [c, s]]; };
    const onTrack = () => G.run.length + pend.length;
    const MAXRUN = 4;
    const colXY = (c, r) => [L.px + 72 + c * 120, L.qy + r * L.gap], slotXY = (i) => { const n = G.max, w = Math.min(66, 372 / n); return [L.px + 192 + (i - (n - 1) / 2) * w, L.sy]; };
    const send = (list) => { list.forEach((o, i) => pend.push({ s: o.s, x: o.x, y: o.y, wait: i * .34 })); idle = 0; tone(330, .05, 'triangle'); buzz(8); };
    const tapCol = (c) => { const f = front(c); if (!f) return; if (f === 'wait') { say('묶인 짝도 맨 앞에 와야 함께 나가요'); tone(160, .08); return; } if (onTrack() + f.length > MAXRUN) { full(); return; } send(f.map(([k, s]) => { const [x, y] = colXY(k, 0); G.cols[k].shift(); G.cols[k].slide = 1; return { s, x, y }; })); };
    const tapSlot = (i) => { const s = G.slots[i]; if (!s) return; if (onTrack() >= MAXRUN) { full(); return; } const [x, y] = slotXY(i); G.slots.splice(i, 1); send([{ s, x, y }]); };
    const full = () => { say('한 번에 네 개까지 돌 수 있어요'); tone(160, .08); };

    /* 둘레 길: u(0~LAPU) → 화면 자리 */
    const trackXY = (u) => { const s = Math.min(3, Math.floor(u / SIDE)), t = (u - s * SIDE - GT) * CS, F = N * CS; const x0 = L.bx, y0 = L.by; return s === 0 ? [x0 + t, y0 + F + OFF] : s === 1 ? [x0 + F + OFF, y0 + F - t] : s === 2 ? [x0 + F - t, y0 - OFF] : [x0 - OFF, y0 + t]; };
    const cellXY = (j) => [L.bx + (j % N + .5) * CS, L.by + (Math.floor(j / N) + .5) * CS];
    const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]; let note = 0, noteT = 0;
    const stitch = (r, j) => { { const nw = performance.now(); if (nw - (stitch.t || 0) > 220) { stitch.t = nw; window.PaulSFX && PaulSFX.play('stitch', .2); } } G.done[j] = 1; G.at[j] = stt; G.n++; r.s.n--; r.m++; note = stt - noteT < .5 ? Math.min(note + 1, 10) : 0; noteT = stt; tone(330 * Math.pow(2, SCALE[note] / 12), .05, 'triangle'); score += Math.round(10 * (1 + Math.min(5, chain) * .2)); const [x, y] = cellXY(j); threads.push({ r, x, y, c: r.s.c, l: .22 }); };
    const puff = (x, y, c, n) => { if (calm) return; for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = 40 + Math.random() * 90; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, l: .6, c }); } };
    const leave = (r) => { /* 한 바퀴를 다 돌았는데 실이 남음 */
      chain = 0; if (G.slots.length >= G.max) { if (!G.saved) { G.saved = true; G.max++; say('제가 하나 들고 있을게요!', 'prisc'); tone(520, .12); buzz(30); } else { G.slots.push(r.s); lose(); return; } }
      r.s.fx = trackXY(LAPU - .01); r.s.ft = 0; G.slots.push(r.s); tone(220, .07); if (G.slots.length === G.max) buzz(25); if (pi === 0 && !rec.told) { rec.told = 1; say('남은 실은 아래 칸에서 기다려요. 눌러서 다시 보내요'); } };
    const step = (dt) => { stt += dt; if (mode !== 'play') return; idle += dt; const free = !G.cols.some((c) => c.length), sp = 15 * (free ? 1.45 : 1);
      for (const p of pend) p.wait -= dt; pend = pend.filter((p) => { if (p.wait > 0) return true; const lastR = G.run[G.run.length - 1]; if (lastR && lastR.u < 2.6) return true; G.run.push({ s: p.s, u: 0, k: 0, m: 0, fx: p.x, fy: p.y, ft: 0 }); return false; });
      for (const r of G.run.slice()) { r.ft = Math.min(1, r.ft + dt / .22); if (r.ft < 1) continue; r.u += sp * dt;
        while (r.k < 4 * N && r.s.n > 0) { const need = Math.floor(r.k / N) * SIDE + GT + r.k % N + .5; if (r.u < need) break; const j = look(G.done, r.k); if (j >= 0 && G.cells[j] === r.s.c) stitch(r, j); r.k++; }
        if (r.s.n <= 0) { G.run.splice(G.run.indexOf(r), 1); const [x, y] = trackXY(r.u); puff(x, y, COL[r.s.c][0], 12); chain++; best = Math.max(best, chain); score += 50 * Math.min(6, chain); tone(780, .09, 'triangle'); buzz(12); if (chain > 1) parts.push({ x: Math.max(60, Math.min(L.px + 340, x)), y: y - 8, vx: 0, vy: -26, l: 1, txt: `연속 ${chain}` }); }
        else if (r.u >= LAPU) { G.run.splice(G.run.indexOf(r), 1); leave(r); if (mode !== 'play') return; } }
      if (G.n === N * N && !G.won) { G.won = stt; const b = (G.max - G.slots.length) * 100; score += b; G.bonus = b; [0, 4, 7, 12].forEach((n, i) => setTimeout(() => !dead && tone(392 * Math.pow(2, n / 12), .16, 'triangle'), i * 110)); buzz(40); mode = 'won'; live.textContent = '한 폭을 다 꿰맸어요'; for (let i = 0; i < 6; i++) puff(L.bx + Math.random() * 264, L.by + Math.random() * 264, ['#ecd9b0', '#f2b233', '#c4503a'][i % 3], 8); setTimeout(() => { if (dead || mode !== 'won') return; pi < PANELS.length - 1 ? between() : finale(); }, calm ? 900 : 1700); } };
    const lose = () => { mode = 'lost'; tangles++; tries[pi]++; shake = .4; tone(130, .25, 'sawtooth'); buzz(80); setTimeout(() => !dead && lostCard(), 500); };
    /* 도움말 빛: 오래 멈춰 있으면 가장 많이 꿰매는 실타래를 비춘다 */
    const hint = () => { if (idle < (pi === 0 && G.n < 1 ? .6 : 7) || onTrack()) return null; let b = null; const test = (s, o) => { const t = { c: s.c, n: s.n }, m = lap(G.cells, G.done.slice(), t), v = m + (t.n ? 0 : 60); if (m && (!b || v > b.v)) b = Object.assign(o, { v }); }; [0, 1, 2].forEach((c) => { const f = front(c); if (f && f !== 'wait') test(G.cols[c][0], { col: c }); }); G.slots.forEach((s, i) => test(s, { slot: i })); return b; };
    let hintAt = -1, hintV = null; const hintNow = () => { if (idle < .5) { hintAt = -1; hintV = null; return null; } if (stt - hintAt > .8) { hintAt = stt; hintV = hint(); } return hintV; };

    /* ===== 그리기 ===== */
    const txt = (s, x, y, z, c, al, w) => { g.font = `${w || 800} ${z}px 'Noto Sans KR','Apple SD Gothic Neo',system-ui,sans-serif`; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
    const rr = (x, y, w, h, r, f, s, lw) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw || 2; g.stroke(); } };
    const spool = (q, x, y, s, k, o) => { o = o || {}; const [m, d, h] = o.hid ? ['#7a6a58', '#4a3e32', '#9a8a76'] : COL[s.c]; q.save(); q.translate(x, y); q.scale(k, k); if (o.dim) q.globalAlpha = o.dim;
      const R2 = (a, b, w, hh, r, f) => { q.fillStyle = f; q.beginPath(); q.roundRect(a, b, w, hh, r); q.fill(); };
      R2(-21, -18, 42, 42, 8, '#0006'); R2(-20, -22, 40, 9, 4, '#a8743c'); R2(-20, -22, 40, 4, 3, '#d29d5c'); R2(-20, 13, 40, 9, 4, '#8a5a2a'); R2(-20, 13, 40, 3, 2, '#c08a4a');
      const fat = 15 + Math.min(3, (s.n || 0) / 6); R2(-fat, -14, fat * 2, 28, 6, d); q.save(); q.beginPath(); q.roundRect(-fat, -14, fat * 2, 28, 6); q.clip(); for (let i = -2; i < 6; i++) { q.strokeStyle = m; q.lineWidth = 5; q.beginPath(); q.moveTo(-20, -18 + i * 6.4 + 3); q.lineTo(20, -18 + i * 6.4 - 1); q.stroke(); q.strokeStyle = h; q.lineWidth = 1; q.beginPath(); q.moveTo(-20, -18 + i * 6.4 + 1.2); q.lineTo(20, -18 + i * 6.4 - 2.8); q.stroke(); } q.restore();
      /* 숫자표: 뒤에 기다리는 실타래(o.lab)는 작게 그려져도 숫자가 13px 넘게 또렷이 보이도록 크게·흐리지 않게 */
      if (!o.bare) { const z = o.lab || 15, bw = o.lab ? 34 : 28, bh = o.lab ? 22 : 18; q.globalAlpha = 1; R2(-bw / 2, -bh / 2, bw, bh, 7, o.lab ? '#1c120bf0' : '#1c120bdd'); q.font = `900 ${z}px 'Noto Sans KR',system-ui,sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#fff'; if (o.hid) q.fillText('?', 0, .8); else { q.fillText(s.n, o.lab ? 5.5 : 4.5, .8); q.fillStyle = h; mark(q, s.c, o.lab ? -10 : -8, 0, 3.4); } } q.restore(); };
    const board = () => { const F = N * CS, x0 = L.bx, y0 = L.by; rr(x0 - 47, y0 - 47, F + 94, F + 94, 24, '#0007'); rr(x0 - 45, y0 - 45, F + 90, F + 90, 22, '#6b4424'); rr(x0 - 41, y0 - 41, F + 82, F + 82, 19, '#3a2413');
      g.save(); g.setLineDash([9, 9]); g.lineDashOffset = mode === 'play' && !calm ? -stt * 34 : 0; rr(x0 - OFF, y0 - OFF, F + OFF * 2, F + OFF * 2, 8, null, '#8d6236', 3); g.restore(); rr(x0 - 9, y0 - 9, F + 18, F + 18, 8, '#c08a4a'); rr(x0 - 4, y0 - 4, F + 8, F + 8, 4, '#241910');
      /* 들어가는 곳 */ const [ex, ey] = trackXY(0); g.fillStyle = '#f2b233'; g.beginPath(); g.moveTo(ex - 5, ey - 7); g.lineTo(ex + 8, ey); g.lineTo(ex - 5, ey + 7); g.fill();
      for (let j = 0; j < N * N; j++) { const c = G.cells[j], X = x0 + (j % N) * CS, Y = y0 + Math.floor(j / N) * CS, a = stt - G.at[j]; if (G.done[j] && a < .16 && !calm) { g.drawImage(tile(c, 0), X, Y, CS, CS); const k = 1.5 - a / .16 * .5, z = CS * k; g.drawImage(tile(c, 1), X + (CS - z) / 2, Y + (CS - z) / 2, z, z); } else g.drawImage(tile(c, G.done[j]), X, Y, CS + .4, CS + .4); }
      if (mode === 'won' && !calm) { const t = (stt - G.won) / .9; if (t < 1) { g.save(); g.beginPath(); g.rect(x0, y0, F, F); g.clip(); g.fillStyle = 'rgba(255,240,190,.45)'; g.beginPath(); const u = t * F * 2.4 - 60; g.moveTo(x0 + u, y0); g.lineTo(x0 + u + 50, y0); g.lineTo(x0 + u + 50 - F, y0 + F); g.lineTo(x0 + u - F, y0 + F); g.fill(); g.restore(); } } };
    const draw = () => { g.setTransform(D, 0, 0, D, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = '#1c120b'; g.fillRect(0, 0, W, H); const im = pic('bg/workshop'); if (im) { const k = Math.max(W / im.width, H / im.height); g.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k); g.fillStyle = 'rgba(24,14,7,.62)'; g.fillRect(0, 0, W, H); }
      if (fin) { drawFin(); return; } if (!G) return; const sx = shake > 0 && !calm ? Math.sin(stt * 70) * 6 * shake : 0; g.setTransform(D * S, 0, 0, D * S, (OX + sx) * D, OY * D); g.imageSmoothingEnabled = true;
      /* 위쪽 표시 */ const hx = L.px + 8, hy = L.hy; for (let i = 0; i < PANELS.length; i++) { rr(hx + i * 30, hy + 4, 25, 25, 5, i < pi || (i === pi && mode === 'won') ? '#f2b233' : i === pi ? '#7a5230' : '#3b2718', i === pi ? '#ffd36b' : null, 2); txt(i + 1, hx + i * 30 + 12.5, hy + 17.5, 15, i < pi || (i === pi && mode === 'won') ? '#2a1806' : '#fff4dc'); }
      txt(score.toLocaleString(), L.px + 316, hy + 17, 24, '#ffd36b', 'right', 900); rr(hx, hy + 38, 316, 9, 4.5, '#0008'); rr(hx, hy + 38, Math.max(9, 316 * G.n / (N * N)), 9, 4.5, '#f2b233');
      board();
      for (const t of threads) { if (t.r.ft < 1) continue; const [x, y] = trackXY(Math.min(t.r.u, LAPU - .01)); g.globalAlpha = Math.min(1, t.l / .14); g.strokeStyle = COL[t.c][0]; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + t.x) / 2 + 9, (y + t.y) / 2 + 7, t.x, t.y); g.stroke(); g.globalAlpha = 1; }
      const h = mode === 'play' ? hintNow() : null, glow = (x, y) => { const r = calm ? 30 : 29 + Math.sin(stt * 6) * 3; g.strokeStyle = '#ffd36b'; g.lineWidth = 3.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
      /* 대기 칸 */ const warn = G.slots.length >= G.max - (G.max > 3 ? 1 : 0) && G.slots.length > 1; for (let i = 0; i < G.max; i++) { const [x, y] = slotXY(i), w = Math.min(58, 372 / G.max - 6), ex = i >= cur().slots; rr(x - w / 2, y - 28, w, 56, 10, '#1c120bcc', warn && (calm || Math.sin(stt * 8) > -.3) ? '#ff7a5c' : ex ? '#8fb6e2' : '#8d6236', 2.5); }
      G.slots.forEach((s, i) => { let [x, y] = slotXY(i); if (s.fx) { s.ft = Math.min(1, s.ft + .07); const e = 1 - (1 - s.ft) ** 3; x = s.fx[0] + (x - s.fx[0]) * e; y = s.fx[1] + (y - s.fx[1]) * e; if (s.ft >= 1) s.fx = null; } spool(g, x, y, s, 1); if (h && h.slot === i) glow(x, y); });
      /* 세 사람과 실타래 줄 */ for (let c = 0; c < 3; c++) { const [x] = colXY(c, 0), f = pic('faces/' + WHO[c][0]), q = G.cols[c]; rr(x - 56, L.fy - 22, 112, L.gap * L.rows + 80, 14, '#1c120ba8'); g.imageSmoothingEnabled = false; if (f) g.drawImage(f, x - 52, L.fy - 12, 27, 27); g.imageSmoothingEnabled = true; txt(WHO[c][1], x - 21, L.fy + 1, 14.8, '#fff4dc', 'left', 700); /* 이름 14.8 — 작은 휴대폰(360×640)에서도 화면 12.5px 이상 */
        q.slide = Math.max(0, (q.slide || 0) - .09); for (let r = Math.min(q.length, L.rows) - 1; r >= 0; r--) { const s = q[r], yy = L.qy + (r + q.slide) * L.gap - (r ? 0 : 6); spool(g, x, yy, s, r ? .82 : 1.12, { hid: s.hid && r > 0, dim: r ? .72 : 1, lab: r ? 19 : 0 }); if (!r && h && h.col === c) glow(x, yy); }
        if (q.length > L.rows) txt('+' + (q.length - L.rows), x + 40, L.qy + (L.rows - 1) * L.gap, 16, '#f0dcb4', 'center', 900); }
      /* 묶은 끈 */ for (let c = 0; c < 2; c++) G.cols[c].forEach((s, r) => { if (s.link == null || r >= L.rows) return; const q = G.cols[c + 1], k = q.findIndex((z) => z.id === s.link); if (k < 0 || k >= L.rows) return; const a = colXY(c, r + G.cols[c].slide), b = colXY(c + 1, k + q.slide); for (const [col, w] of [['#2a1806', 8], ['#d29d5c', 4.5]]) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0] + 22, a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 14, b[0] - 22, b[1]); g.stroke(); } });
      for (const p of pend) spool(g, p.x, p.y, p.s, 1); for (const r of G.run) { let [x, y] = trackXY(Math.min(r.u, LAPU - .01)); if (r.ft < 1) { const e = 1 - (1 - r.ft) ** 2; x = r.fx + (x - r.fx) * e; y = r.fy + (y - r.fy) * e; } spool(g, x, y, r.s, .84); }
      for (const p of parts) { g.globalAlpha = Math.max(0, Math.min(1, p.l * 2)); if (p.txt) { g.lineWidth = 4; g.strokeStyle = '#2a1806'; g.font = "900 20px 'Noto Sans KR',system-ui,sans-serif"; g.textAlign = 'center'; g.strokeText(p.txt, p.x, p.y); txt(p.txt, p.x, p.y, 20, '#ffd36b', 'center', 900); } else { g.fillStyle = p.c; g.fillRect(p.x - 2.5, p.y - 2.5, 5, 5); } } g.globalAlpha = 1;
      if (toast) { g.font = "700 15px 'Noto Sans KR','Apple SD Gothic Neo',system-ui,sans-serif"; const f = toast.face && pic('faces/' + toast.face), w = Math.min(384, g.measureText(toast.t).width + 32 + (f ? 40 : 0)), x = L.bx + 132 - w / 2, y = L.by + 264 - 34; g.globalAlpha = Math.min(1, toast.life * 3); rr(x, y, w, 44, 12, '#fff4dc', '#8d6236', 2); if (f) { g.imageSmoothingEnabled = false; g.drawImage(f, x + 7, y + 6, 32, 32); g.imageSmoothingEnabled = true; } txt(toast.t, x + w / 2 + (f ? 18 : 0), y + 23, 15, '#2a1806', 'center', 700); g.globalAlpha = 1; } };

    /* 마무리: 꿰맨 폭이 이어져 천막이 되고 사람들이 모인다 */
    const finale = () => { mode = 'fin'; music('reflect'); const m = PANELS.slice(0, pi + 1).map((p) => { const t = el('canvas'); t.width = t.height = N * 16; const q = t.getContext('2d'); p.map.join('').split('').forEach((c, j) => q.drawImage(tile(c, 1), (j % N) * 16, Math.floor(j / N) * 16, 16, 16)); return t; }); fin = { t: 0, m, shown: 0 }; };
    const drawFin = () => { const t = calm ? 9 : fin.t, k = W > H * 1.05 ? Math.min(W * .56 / 420, H / 400) : Math.min(W / 420, H / 560), land = W > H * 1.05, cx = W * (land ? .3 : .5), gy = H * (land ? .62 : .47), e = (a, b) => { const v = Math.max(0, Math.min(1, (t - a) / (b - a))); return 1 - (1 - v) ** 3; }; g.fillStyle = '#17233f'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff4dc'; for (let i = 0; i < 46; i++) { const a = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1, b = Math.abs(Math.sin(i * 78.233) * 12543.1) % 1; g.fillRect(a * W, b * gy * .85, i % 5 ? 2 : 3, i % 5 ? 2 : 3); }; g.fillStyle = '#5b4430'; g.fillRect(0, gy, W, H - gy); g.fillStyle = '#6d5239'; g.fillRect(0, gy, W, 6);
      const join = e(0, 1), up = e(1.1, 2.1), open = e(2.2, 3), TW = 330 * k, TH = 190 * k, by = gy + 40 * k;
      if (up < 1) { g.save(); g.globalAlpha = 1 - up; const n = fin.m.length, z = 330 / n * k, gap = (1 - join) * 60 / n * k; fin.m.forEach((m, i) => g.drawImage(m, cx + (i - n / 2) * z + (i - (n - 1) / 2) * gap, gy - 40 * k - z, z + .6, z)); g.restore(); }
      if (up > 0) { const h = TH * up; g.fillStyle = `rgba(242,178,51,${.16 * open})`; g.beginPath(); g.ellipse(cx, by, TW * .75, 60 * k, 0, 0, 7); g.fill(); g.save(); g.beginPath(); g.moveTo(cx, by - h); g.lineTo(cx + TW / 2, by); g.lineTo(cx - TW / 2, by); g.closePath(); g.clip(); fin.m.forEach((m, i) => { const z = TW / fin.m.length; for (let y = 0; y < TH * up; y += z) g.drawImage(m, cx - TW / 2 + i * z, by - y - z, z + .6, z + .6); }); g.restore(); g.strokeStyle = '#3a2413'; g.lineWidth = 6 * k; g.lineJoin = 'round'; g.beginPath(); g.moveTo(cx - TW / 2, by); g.lineTo(cx, by - h); g.lineTo(cx + TW / 2, by); g.stroke();
        if (open > 0) { const dw = 62 * k * open, dh = 118 * k; g.fillStyle = '#ffce6a'; g.beginPath(); g.moveTo(cx, by - dh); g.lineTo(cx + dw, by); g.lineTo(cx - dw, by); g.fill(); g.fillStyle = '#fff0b8'; g.beginPath(); g.arc(cx, by - dh * .5, 9 * k * open, 0, 7); g.fill(); } }
      g.imageSmoothingEnabled = false; [['luke', -28, .55, 2.6], ['gaius', 28, .55, 2.8], ['aquila', -108, .95, 2.2], ['prisc', 108, .95, 2.4], ['paul', -168, .95, 2]].forEach(([n, x, sc, at]) => { const a = e(at, at + .5), im = pic('spr/' + n + '_hd'); if (!im || a <= 0) return; const z = 112 * k * sc; g.globalAlpha = a; g.drawImage(im, cx + x * k - z / 2, by + (sc > .6 ? 22 * k : 2) - z, z, z); g.globalAlpha = 1; });
      if (t > 3.6 && !fin.shown) { fin.shown = 1; endCard(); } };

    /* ===== 카드 ===== */
    let ov = null, t0 = 0; const close = () => { if (ov) { ov.remove(); ov = null; } px.style.display = ''; };
    const card = (low) => { close(); ov = el('div', 'ov' + (low ? ' low' : '')); const b = el('div'); ov.appendChild(b); root.appendChild(ov); px.style.display = 'none'; return b; };
    const btn = (b, t, c, fn) => { const x = el('button', c, t); x.type = 'button'; x.onclick = fn; b.appendChild(x); return x; };
    const face = (b, n, t) => { const d = el('div', 'say'), i = new Image(); i.src = BASE + 'faces/' + n + '.png'; i.alt = ''; d.append(i, el('div', '', t)); b.appendChild(d); };
    const menu = () => { mode = 'menu'; const b = card(); b.append(el('h2', '', '천막 꿰매기'), el('p', '', '실타래를 보내 천막 다섯 폭을 꿰매요.')); const ol = el('ol'); b.appendChild(ol);
      const li = (t, f) => { const l = el('li'), c = el('canvas'); c.width = 228; c.height = 180; c.setAttribute('aria-hidden', 'true'); const q = c.getContext('2d'); q.scale(3, 3); f(q); l.append(c, el('span', '', t)); ol.appendChild(l); };
      const mini = (q, x, y, c, on) => q.drawImage(tile(c, on), x, y, 13, 13);
      li('맨 앞 실타래를 누르면 천막 둘레를 한 바퀴 돌아요.', (q) => { q.strokeStyle = '#8d6236'; q.lineWidth = 3; q.setLineDash([4, 4]); q.strokeRect(18, 12, 40, 36); q.setLineDash([]); q.fillStyle = '#ecd9b0'; q.fillRect(27, 20, 22, 20); spool(q, 18, 42, { c: 'r', n: 8 }, .6); });
      li('같은 색 땀을 바깥쪽부터 꿰매요. 다른 색이 막고 있으면 지나가요.', (q) => { for (let i = 0; i < 3; i++) { mini(q, 18 + i * 13, 5, 'b', 0); mini(q, 18 + i * 13, 18, i ? 'r' : 'b', 0); mini(q, 18 + i * 13, 31, 'r', i < 2 ? 1 : 0); } spool(q, 50, 50, { c: 'r', n: 6 }, .42); });
      li('실이 남으면 아래 칸에서 기다려요. 칸이 넘치면 실이 엉켜요.', (q) => { for (let i = 0; i < 3; i++) { q.strokeStyle = i === 2 ? '#ff7a5c' : '#8d6236'; q.lineWidth = 1.5; q.strokeRect(4 + i * 23, 18, 21, 25); spool(q, 14.5 + i * 23, 30.5, { c: 'rby'[i], n: 3 + i }, .44); } });
      if (rec.best) b.appendChild(el('p', 'cite', `내 최고 점수 ${rec.best.toLocaleString()}`)); btn(b, '시작하기', 'go', () => { score = 0; chain = best = tangles = 0; tries = PANELS.map(() => 0); t0 = performance.now(); start0(0, 0); }).focus({ preventScroll: true }); };
    const pause = () => { if (mode !== 'play') return; mode = 'pause'; const b = card(); b.append(el('h2', '', '잠깐 멈춤'), el('p', '', `${pi + 1}번째 폭, ${cur().name}`)); btn(b, '계속하기', 'go', () => { close(); mode = 'play'; }); btn(b, '이 폭 다시 하기', 'sub', () => { score = G.s0; start0(pi, 0); }); let on = TEST && A.sound ? A.sound() : null; if (on != null) { const s = btn(b, on ? '소리 끄기' : '소리 켜기', 'sub', () => { on = !on; A.sound(on); s.textContent = on ? '소리 끄기' : '소리 켜기'; }); } };
    const start0 = (i, x) => { const s = score; chain = 0; start(i, x); G.s0 = s; };
    const between = () => { mode = 'next'; const b = card(); const M = [['aquila', '오, 솜씨 좋은데! 바오로보다 낫군.'], ['paul', '서두르지 않아도 되오. 한 땀씩 하면 천막이 되니.'], ['prisc', '벌써 세 폭이에요. 여기까지만 해도 작은 천막은 되겠어요.'], ['aquila', '마지막 한 폭! 이것만 이으면 여럿이 쉴 수 있소.']][pi]; b.append(el('h2', '', `${pi + 1}폭 완성`), el('div', 'sc', score.toLocaleString()), el('p', '', `남긴 대기 칸 덕분에 +${G.bonus}`)); face(b, M[0], M[1]); btn(b, '다음 폭 꿰매기', 'go', () => start0(pi + 1, 0)).focus({ preventScroll: true }); if (pi >= 2) btn(b, '여기까지 하고 천막 세우기', 'sub', () => { close(); finale(); }); };
    const lostCard = () => { const b = card(), ex = Math.min(2, tries[pi]); b.append(el('h2', '', '실이 엉켰어요'), el('p', '', `${Math.round(G.n / 1.44)}%까지 꿰맸어요.`)); face(b, 'prisc', '처음엔 다 그래요. 바오로 선생님도 손가락을 많이 찔렸어요. 대기 칸을 하나 더 드릴게요.'); const s0 = G.s0; btn(b, '이 폭 다시 꿰매기', 'go', () => { score = s0; start0(pi, ex); }).focus({ preventScroll: true }); };
    const out = (sc) => { if (dead) return; const im = pic('bg/workshop'); close(); destroy(); if (A.q && im) { A.q.setTransform(A.cv.width / A.W, 0, 0, A.cv.height / A.H, 0, 0); A.q.drawImage(im, 0, 0, A.W, A.H); } /* 결과 카드 뒤 빈 화면 채우기 */
      window.__lastMiss = tangles; A.finish(sc, true, sc === 1 ? '천막을 빈틈없이 꿰맸어요. 일하는 손도 하느님을 찬미해요.' : '몇 번 엉켰지만 튼튼한 천막이 되었어요.'); if (rk) rk.later(Math.round((performance.now() - t0) / 100) / 10, tangles, score); };
    window.__play = Object.assign(window.__play || {}, { win: () => out(1) });
    const endCard = () => { if (A.score) A.score(score); const sc = tangles === 0 ? 1 : tangles < 3 ? .75 : .5, nw = score > (rec.best || 0); if (nw) rec.best = score; rec.plays = (rec.plays || 0) + 1; try { localStorage.setItem(SK, JSON.stringify(rec)); } catch (e) {}
      const b = card(true); b.append(el('h2', '', '천막이 섰어요'), el('div', 'sc', score.toLocaleString()), el('p', '', (nw ? '새 최고 점수예요. ' : `최고 점수 ${rec.best.toLocaleString()}. `) + `가장 긴 연속 ${best}`), el('p', '', '오늘 한 땀이 작아 보여도, 그것이 모여 누군가 쉬어 갈 천막이 돼요.'), el('p', 'cite', '사도 18,3'));
      if (A.finish) btn(b, '이야기로 돌아가기', 'go', () => out(sc)); btn(b, '한 번 더 하기', A.finish ? 'sub' : 'go', () => { fin = null; G = null; menu(); }); };

    /* ===== 손가락·글쇠·반복 ===== */
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (mode !== 'play') return; const r = cv.getBoundingClientRect(), x = (e.clientX - r.left - OX) / S, y = (e.clientY - r.top - OY) / S; if (Math.abs(y - L.sy) < 31) { for (let i = 0; i < G.slots.length; i++) if (Math.abs(x - slotXY(i)[0]) < Math.min(66, 372 / G.max) / 2) return tapSlot(i); return; } if (y > L.fy - 22) for (let c = 0; c < 3; c++) if (Math.abs(x - colXY(c, 0)[0]) < 59) return tapCol(c); });
    const key = (e) => { if (mode === 'play' && !ov) { if ('123'.includes(e.key)) tapCol(+e.key - 1); else if ('qwert'.includes(e.key)) tapSlot('qwert'.indexOf(e.key)); else if (e.key === 'Escape') pause(); } }; addEventListener('keydown', key);
    const vis = () => { if (document.hidden) pause(); }; document.addEventListener('visibilitychange', vis); addEventListener('resize', fit); px.onclick = pause;
    const frame = (now) => { if (dead) return; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; tick(dt); raf = requestAnimationFrame(frame); };
    const tick = (dt) => { step(dt); if (fin) fin.t += dt; shake = Math.max(0, shake - dt); if (toast && (toast.life -= dt) <= 0) toast = null; threads = threads.filter((t) => (t.l -= dt) > 0); parts = parts.filter((p) => { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.txt) p.vy += 260 * dt; return p.l > 0; }); draw(); };
    const destroy = () => { dead = true; cancelAnimationFrame(raf); music(''); removeEventListener('keydown', key); removeEventListener('resize', fit); document.removeEventListener('visibilitychange', vis); root.remove(); };
    window.__stitch = { get G() { return G; }, get mode() { return mode; }, get pi() { return pi; }, get score() { return score; }, get run() { return onTrack(); }, tapCol, tapSlot, front, tick, stop: () => { cancelAnimationFrame(raf); dead = true; }, start: start0, save: () => ({ pi, s: G ? G.s0 || 0 : 0, on: !!G && !fin }), load: (d) => { score = d.s; start0(d.pi, 0); } };
    fit(); menu(); raf = requestAnimationFrame(frame);
  };
  window.PAUL_MINI_AT = window.PAUL_MINI_AT || {};
  window.PAUL_MINI_AT.corinth = { before: { verse: 'tent' }, step: { play: 'stitch', title: '천막 꿰매기', desc: '실타래를 보내 같은 색 땀을 바깥부터 꿰매요. 남은 실이 대기 칸을 넘치지 않게!', cite: '사도 18,3', bg: 'workshop' } };
})();

/* ── 놀이 정보 (공통 파일이 이것을 읽어 씀: 앨범 이름·태그·썸네일, 명예의 전당, 순위, 음악·효과음, 가로 화면) ──
   name: 이름(명예의 전당·관리자)  alias: 이야기 제목이 없을 때 앨범 이름  rank: 순위 서버 이름(영문자만, 기본=놀이 이름, 0이면 순위 없음)
   kind: '점수'(높을수록 위, 기본) / '시간'(빠를수록 위)  land: 가로 큰 화면  side: 큰 화면 양옆 버튼 안내  music·sfx: 시작할 때 음악·효과음
   thumb: 앨범 그림(bg/<thumb>.png)  screen·t: 앨범 태그·걸리는 시간  order: 명예의 전당 순서  fame: 명예의 전당 줄을 직접 줄 때
   새 순위 놀이는 순위 서버(Apps Script)의 점수게임_·최소초·최대점에도 총괄 창이 한 줄 넣어야 기록이 올라가요. */
(window.PAUL_MINI_META = window.PAUL_MINI_META || {}).stitch = {"name": "천막 꿰매기", "thumb": "th_stitch", "screen": "전체 화면", "t": "약 2분", "order": 12};
