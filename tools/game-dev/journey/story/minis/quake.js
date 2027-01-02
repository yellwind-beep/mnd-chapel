/* 바오로의 길 새 놀이 '지진의 밤' (필리피, 사도 16,25-28) — 이 파일만 고치면 된다(작업 창: game/quake 브랜치). 공통 도구는 _kit.js(PaulKit).
   바오로를 손가락으로 끌어 움직이며 감옥 안을 다닌다. 약 2분 30초, 네 구간:
   1) 첫 흔들림: 돌을 피하며 등잔 기름을 모은다(모은 만큼 다음 구간 등잔이 밝다). 끝에 큰 지진이 나며 사슬과 문이 저절로 한꺼번에 풀린다 — 사람이 끊는 것이 아니다.
   2) 어둠 속 여진: 등잔 빛으로 흩어진 수인 열둘을 찾는다. 뒤로 줄지어 따라오며(스네이크), 안쪽 방에 한꺼번에 많이 데려갈수록 점수가 크다.
   3) 열린 문: 문으로 향하는 이들에게 다가가 불러 세운다(안쪽 방을 벗어난 뒤에만 불러 세울 수 있고, 문에 가까울수록 점수가 크다). 문턱을 밟아도 곧 돌아온다(모두 남아 있었다는 성경 내용을 지킨다).
   4) 간수의 등불: 꾹 눌러 외친다.
   구간 사이에 도움 카드 3장 중 하나를 고른다. 끝까지 못 가는 일은 없다(쓰러지면 실라스가 일으킨다).
   놀이 알맹이는 core(E) 하나. PaulMinis.quake = 지금 화면(세로, 작은 그림), PaulBig.quake = 가로 큰 화면+순위(총괄 창이 story.js 의 큰 화면 목록에 'quake' 를 넣으면 그쪽으로 열린다). */
(function () {
  const M = window.PaulMinis; const { kit, R, RI, pick, shuf } = window.PaulKit;
  const WW = 336, WH = 190, T1 = 36, T2 = 68, T3 = 48; /* 감옥 전체 크기 · 구간 길이(초) */
  /* 벽 [x, y, 너비, 높이] */
  const WALL = [[0, 0, WW, 14], [0, 176, WW, 14], [0, 0, 8, WH], [328, 0, 8, 78], [328, 112, 8, 78], [76, 0, 6, 78], [76, 112, 6, 78]];
  for (const x of [134, 190, 246]) WALL.push([x, 0, 4, 50], [x, 140, 4, 50]);
  const BARS = []; for (const [a, b] of [[82, 134], [138, 190], [194, 246], [250, 328]]) for (const y of [47, 140]) { BARS.push([a, y, 9, 3], [b - 9, y, 9, 3]); }
  const PIL = [[144, 88, 12, 12], [200, 88, 12, 12], [256, 88, 12, 12]]; const SOLID = WALL.concat(BARS, PIL);
  const free = (x, y, r = 4) => !SOLID.some(([a, b, w, h]) => x + r > a && x - r < a + w && y + r * .7 > b && y - r * .7 < b + h);
  const inRoom = (x) => x < 76;
  const FOLK = [['silas', 0], ['t_old', '#7a6a8a'], ['t_young', '#4a7a8a'], ['t_beard', '#8a5a3a'], ['t_cloth', '#6a7a4a'], ['t_young', '#a06a3a'], ['t_beard', '#5a6a8a'], ['t_old', '#8a7a5a'], ['t_cloth', '#8a5a6a'], ['t_beard', '#4a7a5a'], ['t_young', '#7a5a9a'], ['t_cloth', '#4a6a8a']], N = FOLK.length;
  const CELL = [[108, 34], [164, 34], [220, 34], [288, 34], [108, 164], [164, 164], [220, 164], [288, 164], [276, 30], [122, 168], [206, 168], [152, 30]];
  const SEAT = [[24, 72], [44, 66], [62, 72], [20, 94], [20, 116], [42, 126], [62, 118], [52, 96], [34, 108], [28, 138], [58, 140], [32, 84]];
  const CARDS = [
    { k: 'lamp', n: '밝은 등잔', d: ['빛이 더', '멀리 닿아요'], i: '#ffd27a' }, { k: 'hymn', n: '실라스의 찬미', d: ['더 잘 따라오고', '천천히 나가요'], i: '#9fe08a' }, { k: 'faith', n: '굳센 믿음', d: ['돌을 구간마다', '한 번 막아요'], i: '#bfe6ff' },
    { k: 'feet', n: '가벼운 발', d: ['더 빨리', '움직여요'], i: '#f4a07a' }, { k: 'voice', n: '큰 목소리', d: ['멀리서도', '불러 세워요'], i: '#f59ac0' }, { k: 'ear', n: '밝은 귀', d: ['돌 떨어질 곳을', '먼저 알아요'], i: '#d8c8ff' }];

  /* ---- 감옥 바닥과 벽: 한 번만 그려 둔다 (3배 촘촘하게) ---- */
  let MAP = null; function mapArt() { if (MAP) return MAP; const S = 3, c = document.createElement('canvas'); c.width = WW * S; c.height = WH * S; const g = c.getContext('2d'); g.scale(S, S); const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }; const rnd = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5; return v - Math.floor(v); };
    r(0, 0, WW, WH, '#2c2a31'); for (let j = 0; j * 9 < WH; j++) for (let i = -1; i * 14 < WW; i++) { const x = i * 14 + (j % 2) * 7, k = rnd(i, j); r(x + .4, j * 9 + .4, 13.2, 8.2, k > .72 ? '#5d5862' : k > .3 ? '#544f59' : '#4b4751'); r(x + .4, j * 9 + .4, 13.2, .7, 'rgba(255,255,255,.07)'); if (k > .9) { r(x + 4, j * 9 + 3, 4, .6, '#37343d'); r(x + 7, j * 9 + 3.6, .6, 2.6, '#37343d'); } }
    r(8, 14, 68, 162, 'rgba(120,80,40,.16)'); r(16, 60, 54, 72, 'rgba(150,70,40,.38)'); r(18, 62, 50, 68, 'rgba(190,120,60,.22)'); /* 안쪽 방의 돗자리 */
    for (const [x, y] of CELL.slice(0, 8)) for (let i = 0; i < 26; i++) r(x + (rnd(i, x) - .5) * 38, y + (rnd(i, y + 3) - .5) * 16, 5, .9, rnd(i, 9) > .5 ? '#a08a4a' : '#7e6c3c'); /* 짚 */
    const block = (x, y, w, h) => { r(x, y, w, h, '#1b191f'); for (let j = 0; j * 5 < h; j++) for (let i = 0; i * 10 < w + 10; i++) { const bx = x + i * 10 - (j % 2) * 5, x0 = Math.max(x, bx + .3), x1 = Math.min(x + w, bx + 9.7), y1 = Math.min(y + h, y + j * 5 + 4.7); if (x1 > x0) r(x0, y + j * 5 + .3, x1 - x0, y1 - y - j * 5 - .3, rnd(i + x, j + y) > .5 ? '#77707c' : '#6a6470'); } r(x, y, w, .8, '#9a929f'); r(x, y + h - 1.2, w, 1.2, '#1b191f'); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, y + h, w, 3); };
    for (const w of WALL) block(...w);
    for (const [x, y, w] of BARS) { r(x, y - 15, w, 1.4, '#22252c'); for (let i = 0; i < w; i += 3) { r(x + i, y - 15, 1.4, 18, '#22252c'); r(x + i, y - 15, .5, 18, '#7d8794'); } r(x, y + 2, w, 1.4, '#22252c'); }
    for (const [x, y, w, h] of PIL) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 1, y + h, w + 4, 3); r(x - 1, y + h - 5, w + 2, 5, '#8d8592'); r(x + 1, y - 18, w - 2, h + 13, '#7d7583'); r(x + 2, y - 18, 2, h + 13, '#a29aa8'); r(x + w - 4, y - 18, 2.4, h + 13, '#58525e'); r(x - 1, y - 21, w + 2, 4, '#9a929f'); }
    r(82, 78, 1, 34, 'rgba(0,0,0,.2)'); return (MAP = c); }

  /* E: { W, H, P, q, fig(a, tt), burst, drawParts, tone, buzz, sfx, txt, rr, down, move, up, run, hud, fin, big } */
  function core(E) {
    const { W, H, P, q } = E, FK = E.big ? .72 : 1, FS1 = 2 * FK;
    const S = { t: 0, all: 0, ph: E.big ? 1 : 0, pts: 0, oil: 0, falls: 0, hits: 0, saved: 0, outs: 0, turned: 0, line: 0, over: 0, perk: {}, shield: 0, hp: 3 };
    const me = { x: 200, y: 116, dx: 0, dy: 0, dir: 1, inv: 0, stun: 0, down: 0 }; let joy = null, keys = {}, trail = [], stones = [], rub = [], oils = [], folk = [], line = [], floats = [], ban = null, card = null, cine = 0, shk = 0, trem = 0, tremT = 6, sp = 1.2, leaveT = 1.5, flash = 0, call = null, combo = 0, comboT = 0, lastLit = 0, guideT = 0, trips = 0;
    const cam = { x: 100, y: 40 }; const dark = document.createElement('canvas'); dark.width = W; dark.height = H; const dg = dark.getContext('2d');
    const say = (s, x, y, col = '#ffe9a8', sz = 7) => { for (let i = floats.length - 1; i >= 0; i--) if (Math.abs(floats[i].y - y) < 9 && Math.abs(floats[i].x - x) < 60) floats.splice(i, 1); floats.push({ s, x, y, col, sz, l: 1 }); };
    const banner = (a, b, t = 2.6) => { ban = { a, b, t, T: t }; }; const add = (n) => { S.pts = Math.max(0, S.pts + n); };
    const boom = (v = .05) => { E.tone(70, .22, 'sawtooth', v); E.tone(48, .3, 'sawtooth', v, .05); };
    const lampR = () => (40 + Math.min(12, S.oil) * 1.4) * (S.perk.lamp ? 1.35 : 1), speed = () => 58 * (S.perk.feet ? 1.18 : 1), reachR = () => (S.perk.voice ? 27 : 16);
    const begin1 = () => { S.ph = 1; S.t = 0; banner('1구간 · 첫 흔들림', '화면을 끌어 움직이며 돌을 피하고 기름을 모으기', 3); };
    /* 수인: st = chain(묶임) · idle(어둠 속) · line(따라옴) · seat(방으로 감/앉음) · leave(문으로) · back(돌아옴) */
    CELL.forEach(([x, y], i) => folk.push({ id: i, ai: FOLK[i][0], c: FOLK[i][1] || undefined, x, y, tx: x, ty: y, st: 'chain', w: 0, dir: i % 2 ? 1 : -1 }));
    if (E.big) begin1();

    E.down((pt) => { if (S.over) return; if (S.ph === 0) { begin1(); joy = { x: pt.x, y: pt.y, cx: pt.x, cy: pt.y }; E.tone(520, .08); return; }
      if (card) { if (card.t < .5 || card.sel != null) return; const i = card.box.findIndex((b) => pt.x >= b[0] && pt.x <= b[0] + b[2] && pt.y >= b[1] && pt.y <= b[1] + b[3]); if (i >= 0) { card.sel = i; card.st = .45; const c = card.list[i]; S.perk[c.k] = 1; if (c.k === 'faith') S.shield = 1; E.tone(660, .08); E.tone(990, .14, 'triangle', .05, .08); E.buzz(15); } return; }
      if (S.ph === 4) { if (call && !call.done && call.wait <= 0) call.on = 1; return; }
      joy = { x: pt.x, y: pt.y, cx: pt.x, cy: pt.y }; });
    E.move((pt) => { if (!joy) return; joy.cx = pt.x; joy.cy = pt.y; const dx = pt.x - joy.x, dy = pt.y - joy.y, d = Math.hypot(dx, dy); if (d > 15) { joy.x += dx / d * (d - 15); joy.y += dy / d * (d - 15); } });
    E.up(() => { joy = null; if (call && call.on && !call.done) { call.on = 0; judge(); } });
    const kd = (v) => (e) => { if (!E.cv.isConnected) { document.removeEventListener('keydown', kdn); document.removeEventListener('keyup', kup); return; } const k = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' }[e.key]; if (k) { e.preventDefault(); keys[k] = v; } }; const kdn = kd(1), kup = kd(0); document.addEventListener('keydown', kdn); document.addEventListener('keyup', kup);

    /* ---- 돌 ---- */
    const drop = (x, y, big) => { if (inRoom(x) || x > 326 || y < 18 || y > 172) return; const w = (S.ph === 1 ? 1.15 : 1.25) * (S.perk.ear ? 1.35 : 1); stones.push({ x, y, r: big ? 14 : 9, t: w, T: w, big }); };
    const spawnStone = () => { const k = S.ph === 1 ? S.t / T1 : .5; if (Math.random() < .5) { const l = R(.2, .8); drop(me.x + me.dx * speed() * l + R(-8, 8), me.y + me.dy * speed() * l + R(-8, 8), Math.random() < k * .35); } else drop(cam.x + R(8, W - 8), cam.y + R(10, H - 8), Math.random() < k * .4); };
    const scatter = (i) => { const cut = line.splice(i); for (const f of cut) { f.st = 'idle'; f.w = .9; f.kneel = .9; f.tx = f.x; f.ty = f.y; } if (cut.length) say(`${cut.length}명이 놓쳤어요`, me.x, me.y - 30, '#ffb09a'); };
    const hurt = () => { if (me.inv > 0 || me.down > 0) return; if (S.shield) { S.shield = 0; me.inv = 1; E.burst(me.x - cam.x, me.y - 14 - cam.y, '#bfe6ff', 16); say('믿음이 막아 줬어요!', me.x, me.y - 28, '#bfe6ff'); E.sfx.ok(); return; }
      S.hp--; S.hits++; me.inv = 1.6; me.stun = .35; shk = .5; E.buzz(50); E.sfx.no(); add(-30); scatter(0);
      if (S.hp <= 0) { S.falls++; me.down = 1.8; add(-120); joy = null; say('실라스가 일으켜 줘요', me.x, me.y - 30, '#9fe08a', 7.5); } else say('아야! −30', me.x, me.y - 28, '#ffb09a'); };
    const land = (s) => { const near = Math.abs(s.x - cam.x - W / 2) < W * .6 && Math.abs(s.y - cam.y - H / 2) < H * .65; if (near) { shk = Math.max(shk, s.big ? .4 : .2); E.tone(s.big ? 60 : 95, .14, 'sawtooth', .035); E.burst(s.x - cam.x, s.y - cam.y, '#9a929f', s.big ? 12 : 7); } rub.push({ x: s.x, y: s.y, r: s.r, l: 1.6 });
      const d = Math.hypot(me.x - s.x, (me.y - s.y) * 1.25); if (d < s.r + 1) hurt(); else if (d < s.r + 9 && me.inv <= 0 && me.down <= 0) { add(10); say('아슬아슬 +10', me.x, me.y - 28, '#dfe8f0', 6); }
      const i = line.findIndex((f) => Math.hypot(f.x - s.x, (f.y - s.y) * 1.25) < s.r); if (i >= 0) scatter(i); };

    /* ---- 구간 넘기기 ---- */
    const openCards = (nx) => { joy = null; stones = []; scatterNone(); const L = shuf(CARDS.filter((c) => !S.perk[c.k]).slice()).slice(0, 3); const bw = E.big ? 63 : 54, g = E.big ? 3 : 7, x0 = (W - bw * 3 - g * 2) / 2; card = { t: 0, list: L, nx, sel: null, st: 0, box: L.map((_, i) => [x0 + i * (bw + g), E.big ? 34 : 36, bw, E.big ? 65 : 62]) }; E.tone(440, .1); E.tone(554, .12, 'triangle', .04, .1); };
    const scatterNone = () => { me.dx = me.dy = 0; };
    const start2 = () => { S.ph = 2; S.t = 0; S.hp = 3; if (S.perk.faith) S.shield = 1; sp = 2.5; tremT = 7; me.x = 170; me.y = 112; trail = [];
      const pos = shuf(CELL.slice()); folk.forEach((f, i) => { let [x, y] = pos[i]; if (f.id === 0) { x = 186; y = 114; } else { x += R(-9, 9); y += R(-6, 6); } Object.assign(f, { x, y, tx: x, ty: y, st: 'idle', w: 0, kneel: 0 }); }); banner('2구간 · 어둠 속 여진', '사람들을 찾아 왼쪽 안쪽 방으로 · 줄이 길수록 큰 점수', 3); };
    const start3 = () => { S.ph = 3; S.t = 0; S.hp = 3; if (S.perk.faith) S.shield = 1; line = []; sp = 3; leaveT = 1.2; tremT = 9; me.x = 100; me.y = 95; trail = []; folk.forEach((f, i) => { const [x, y] = SEAT[i]; Object.assign(f, { x, y, tx: x, ty: y, st: 'seat', kneel: 0, out: 0 }); }); banner('3구간 · 열린 문', '문으로 가는 이에게 다가가 부르기 · 문 앞일수록 큰 점수', 3); };
    const start4 = () => { S.ph = 4; S.t = 0; stones = []; joy = null; me.x = 88; me.y = 95; me.dx = me.dy = 0; folk.forEach((f, i) => { const [x, y] = SEAT[i]; Object.assign(f, { x, y, tx: x, ty: y, st: 'seat', kneel: 0 }); }); call = { v: 0, on: 0, done: 0, wait: 1.6, t: 0, lx: 330 }; banner('간수의 등불이 다가와요', '꾹 누르고 있다가 금빛 칸에서 떼어 외치기', 2.8); };
    const judge = (auto) => { if (!call || call.done) return; const v = call.v; if (!auto && v < .3) { call.v = 0; say('조금 더 길게!', me.x + 10, me.y - 34, '#e6dcc8'); return; } const pf = v >= .7 && v <= .92, g = auto ? 100 : pf ? 400 : 200; call.done = .01; call.pf = pf; add(g); E.buzz(40); for (const [i, n] of [392, 494, 587, 784].entries()) E.tone(n, .35, 'triangle', .05, i * .09); say(pf ? `온 감옥에 울렸어요! +${g}` : `들렸어요! +${g}`, 100, 42, '#ffe27a', 8.5); };
    const finish = () => { if (S.over) return; S.over = 1; const bad = S.falls * 2 + S.outs + Math.max(0, N - 2 - S.saved) + (S.hits > 6 ? 1 : 0); S.bad = bad; const sc = bad === 0 ? 1 : bad <= 2 ? .86 : bad <= 5 ? .7 : .45;
      E.fin({ sc: bad <= 1 ? 1 : sc, miss: bad <= 1 ? 0 : bad <= 5 ? 2 : 4, pts: S.pts, falls: S.falls, msgs: [`${S.pts}점 · 문이 활짝 열렸는데도 모두 함께 남았어요. 그날 밤 간수의 온 가족이 새 삶을 시작해요.`, `${S.pts}점 · 흔들리는 밤이었지만 끝내 모두 한자리에 모였어요.`, tip()] }); };
    /* 별이 덜 나온 까닭에 맞춘 끝 인사(넘어지지 않았는데 '여러 번 넘어져도'가 나오지 않게) + 다음 판 도움말 */
    const tip = () => { const lost = Math.max(0, N - 2 - S.saved), why = [[S.falls * 2, `${S.pts}점 · 여러 번 넘어져도 바오로는 사람들 곁을 떠나지 않았어요. 붉은 원을 보면 비켜 서세요.`], [lost, `${S.pts}점 · 어둠 속에서 다 찾지 못한 이들은 실라스가 데려왔어요. 등잔 빛을 비추면 사람들이 다가와요.`], [S.outs, `${S.pts}점 · 문턱을 밟았던 이들도 곧 돌아와 모두 함께 남았어요. 문 앞에 닿기 전에 불러 세워 보세요.`], [S.hits > 6 ? 1 : 0, `${S.pts}점 · 돌에 여러 번 부딪혔지만 끝내 모두 한자리에 모였어요. 붉은 원을 보면 비켜 서세요.`]]; return why.reduce((a, b) => (b[0] > a[0] ? b : a))[1]; };
    window.__quake = () => ({ S: Object.assign({}, S, { perk: Object.keys(S.perk) }), me: Object.assign({}, me), stones: stones.map((s) => ({ x: s.x, y: s.y, r: s.r, t: s.t })), oils: oils.map((o) => [o.x, o.y]), folk: folk.map((f) => ({ id: f.id, x: f.x, y: f.y, st: f.st, w: f.w })), line: line.length, card: card && { t: card.t, box: card.box, sel: card.sel }, call: call && { v: call.v, wait: call.wait, done: call.done }, cine, free });
    window.__quakeSkip = (n) => { card = null; cine = 0; if (n === 2) start2(); if (n === 3) start3(); if (n === 4) start4(); };

    const go = (o, tx, ty, v, dt) => { const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy); if (d < 1) { o.mv = 0; return true; } const s = Math.min(d, v * dt); o.x += dx / d * s; o.y += dy / d * s; o.mv = 1; if (Math.abs(dx) > .5) o.dir = dx > 0 ? 1 : -1; return d <= s + .5; };

    const step = (dt) => { S.all += dt;
      if (S.hold > 0) { S.hold -= dt; me.mv = 0; for (const f of folk) if (f.st === 'seat') go(f, f.tx, f.ty, 60, dt); if (S.hold <= 0) { S.hold = 0; if (S.ph === 2) openCards(start3); else start4(); } return; } /* 구간 끝: 잠깐 멈췄다가 다음으로 */
      S.t += dt;
      /* 움직이기 */
      let dx = 0, dy = 0; if (joy) { const ax = joy.cx - joy.x, ay = joy.cy - joy.y, d = Math.hypot(ax, ay); if (d > 2) { const k = Math.min(1, d / 9); dx = ax / d * k; dy = ay / d * k; } } const kx = (keys.r || 0) - (keys.l || 0), ky = (keys.d || 0) - (keys.u || 0); if (kx || ky) { const d = Math.hypot(kx, ky); dx = kx / d; dy = ky / d; }
      me.inv -= dt; me.stun -= dt; if (me.down > 0) { me.down -= dt; dx = dy = 0; if (me.down <= 0) { S.hp = 3; me.inv = 2; } } if (me.stun > 0) { dx *= .3; dy *= .3; }
      const sv = speed() * dt, ox = me.x, oy = me.y; if (free(me.x + dx * sv, me.y)) me.x += dx * sv; if (free(me.x, me.y + dy * sv)) me.y += dy * sv; me.x = Math.max(12, Math.min(326, me.x)); me.dx = dx; me.dy = dy; if (Math.abs(dx) > .15) me.dir = dx > 0 ? 1 : -1; me.mv = Math.hypot(me.x - ox, me.y - oy) > .05;
      const L = trail[0]; if (!L || Math.hypot(L.x - me.x, L.y - me.y) > 2) { trail.unshift({ x: me.x, y: me.y }); if (trail.length > 90) trail.pop(); }
      /* 여진과 돌 */
      tremT -= dt; if (tremT <= 0) { trem = 1.6; tremT = R(8, 11); boom(); E.buzz(80); } if (trem > 0) { trem -= dt; shk = Math.max(shk, .3); }
      sp -= dt; if (sp <= 0) { spawnStone(); sp = S.ph === 1 ? Math.max(.42, 1.15 - S.t * .022) : S.ph === 2 ? 1.15 : 1.5; if (trem > 0) sp *= .45; }
      for (const s of stones) { s.t -= dt; if (s.t <= 0) land(s); } stones = stones.filter((s) => s.t > 0);

      if (S.ph === 1) { while (oils.length < 3) { let x, y, n = 0; do { x = R(90, 318); y = R(24, 168); } while ((!free(x, y, 7) || Math.hypot(x - me.x, y - me.y) < 34 || Math.hypot(x - me.x, y - me.y) > 150) && ++n < 60); oils.push({ x, y, a: 0 }); }
        oils = oils.filter((o) => { o.a += dt; if (Math.hypot(o.x - me.x, o.y - me.y) < 10) { S.oil++; add(25); say(`기름 ${S.oil} +25`, o.x, o.y - 20, '#ffd27a', 6.5); E.tone(700 + S.oil * 25, .07); E.burst(o.x - cam.x, o.y - cam.y - 4, '#ffd27a', 6); return false; } return true; });
        if (S.t >= T1) { cine = 4.2; stones = []; joy = null; oils = []; boom(.08); E.buzz(200); } }
      else if (S.ph === 2) { for (const f of folk) { if (f.kneel > 0) f.kneel -= dt; if (f.w > 0) f.w -= dt;
          /* 등잔 빛이 닿으면 어둠 속 사람이 바오로 쪽으로 걸어 나온다(창살 틈·감방 안까지 찾아 들어가지 않아도 되게) */
          if (f.st === 'idle' && f.w <= 0 && me.down <= 0) { const ux = me.x - f.x, uy = me.y - f.y, d = Math.hypot(ux, uy); f.mv = 0; if (d < lampR() * .75 && d > 6) { const v = 38 * dt / d; if (free(f.x + ux * v, f.y, 3)) f.x += ux * v; if (free(f.x, f.y + uy * v, 3)) f.y += uy * v; f.mv = 1; if (Math.abs(ux) > .5) f.dir = ux > 0 ? 1 : -1; if (!f.cm) { f.cm = 1; say('빛이다!', f.x, f.y - 24, '#bcd4ff', 6); } } }
          if (f.st === 'idle' && f.w <= 0 && me.down <= 0 && Math.hypot(f.x - me.x, (f.y - me.y) * 1.1) < Math.max(12, reachR() * .85)) { f.st = 'line'; line.push(f); add(30); S.line = Math.max(S.line, line.length); say(f.id === 0 ? '실라스와 함께! +30' : `${line.length}명째 +30`, f.x, f.y - 26, '#9fe08a', 6.5); E.tone(520 + line.length * 50, .08); E.tone(780 + line.length * 50, .1, 'triangle', .04, .06); E.buzz(10); } }
        line.forEach((f, i) => { const t = trail[Math.min(trail.length - 1, Math.round((i + 1) * (S.perk.hymn ? 4 : 5)))] || me; go(f, t.x, t.y, S.perk.hymn ? 110 : 92, dt); });
        if (inRoom(me.x) && line.length) { const n = line.length, g = 40 * n * (n + 1) / 2; add(g); S.saved += n; trips++; for (const f of line) { f.st = 'seat'; [f.tx, f.ty] = SEAT[f.id]; } line = []; say(n >= 4 ? `${n}명을 한꺼번에! +${g}` : `${n}명 도착 +${g}`, me.x + 14, me.y - 30, '#ffe27a', 8); E.sfx.ok(); E.buzz(30); E.burst(me.x - cam.x, me.y - cam.y - 10, '#ffe2a8', 14); }
        for (const f of folk) if (f.st === 'seat') go(f, f.tx, f.ty, 60, dt);
        if (S.saved >= N || S.t >= T2) { if (S.saved >= N) { const g = Math.round((T2 - S.t) * 12); add(g); say(`모두 모였어요! +${g}`, me.x + 20, me.y - 40, '#ffe27a', 8.5); } else { say('나머지는 실라스가 데려왔어요', me.x, me.y - 40, '#9fe08a'); } line = []; stones = []; S.hold = 1.1; } }
      else if (S.ph === 3) { comboT -= dt; if (comboT <= 0) combo = 0; leaveT -= dt; const left = T3 - S.t, act = folk.filter((f) => f.st === 'leave').length, k = S.t / T3, cap = k < .2 ? 1 : k < .5 ? 3 : 5;
        if (leaveT <= 0 && left > 7) { const c = folk.filter((f) => f.st === 'seat' && !f.mv && f.id !== 0); if (act < cap && c.length) { const f = pick(c); f.st = 'leave'; f.wp = 0; f.ly = pick([70, 122]) + R(-3, 3); f.v = (23 + k * 13) * (S.perk.hymn ? .78 : 1) + R(-2, 2); say('나가도 될까…', f.x, f.y - 26, '#ffd0c0', 6); E.tone(330, .06); } leaveT = R(1.6, 2.4) - k * .9; }
        for (const f of folk) { if (f.st === 'leave') { const W1 = [[70, 95], [94, 95], [112, f.ly], [308, f.ly], [324, 95]]; if (go(f, W1[f.wp][0], W1[f.wp][1], f.v, dt)) { f.wp++; if (f.wp >= W1.length) { f.st = 'out'; f.w = 1.6; S.outs++; add(-80); say('문턱을 밟았어요 −80', 290, 60, '#ffb09a', 7); E.sfx.no(); E.buzz(40); } }
            if (f.st === 'leave' && f.x > 126 && me.down <= 0 && Math.hypot(f.x - me.x, (f.y - me.y) * 1.1) < reachR()) { f.st = 'back'; f.wb = f.x > 104 ? 0 : 1; combo++; comboT = 4; S.turned++; const g = (f.x > 265 ? 120 : f.x > 195 ? 70 : 35) + Math.min(combo - 1, 6) * 15; add(g); say(f.x > 265 ? `문 앞에서! +${g}` : combo > 1 ? `${combo}연속 +${g}` : `함께 있읍시다 +${g}`, f.x, f.y - 26, f.x > 265 ? '#ffe27a' : '#9fe08a', 7); E.tone(560 + combo * 60, .08); E.tone(840 + combo * 60, .1, 'triangle', .04, .06); E.buzz(12); } }
          else if (f.st === 'out') { f.w -= dt; if (f.w <= 0) { f.st = 'back'; f.wb = 0; f.ly = f.ly || 70; } }
          else if (f.st === 'back') { const W2 = [[112, f.ly], [94, 95], [70, 95], SEAT[f.id]]; if (go(f, W2[f.wb][0], W2[f.wb][1], 50, dt)) { f.wb++; if (f.wb >= 4) { f.st = 'seat'; f.mv = 0; } } } }
        if (S.t >= T3) { stones = []; S.hold = .8; } }
    };

    const step4 = (dt) => { S.t += dt; const c = call; c.t += dt; if (c.wait > 0) c.wait -= dt; c.lx = Math.max(112, c.lx - dt * (c.done ? 60 : 17));
      if (!c.done && c.wait <= 0) { if (c.on) { c.v += dt / 2.1; if (Math.floor(c.v * 14) !== Math.floor((c.v - dt / 2.1) * 14)) E.tone(260 + c.v * 380, .06, 'triangle', .04); if (c.v >= 1) { c.v = 1; c.on = 0; judge(true); } } if (c.t > 15) judge(true); }
      if (c.done) { c.done += dt; if (c.done > 3.2) finish(); } };

    const person = (o, tt, ex) => { const x = o.x - cam.x, y = o.y - cam.y; if (x < -14 || x > W + 14 || y < -6 || y > H + 34) return; E.fig(Object.assign({ x, y, tx: x, dir: o.dir || 1, ai: o.ai, c: o.c, sc: FS1, walk: o.mv ? 1 : 0 }, ex || {}), tt); };
    const arrow = (wx, wy, col, a = 1) => { const x = wx - cam.x, y = wy - cam.y; if (x > 6 && x < W - 6 && y > 14 && y < H - 4) return; const cx = W / 2, cy = H / 2 + 6, an = Math.atan2(y - cy, x - cx), k = Math.min((W / 2 - 9) / Math.abs(Math.cos(an) || .001), (H / 2 - 15) / Math.abs(Math.sin(an) || .001)); q.save(); q.globalAlpha = a; q.translate(cx + Math.cos(an) * k, cy + Math.sin(an) * k); q.rotate(an); q.fillStyle = 'rgba(0,0,0,.6)'; q.beginPath(); q.moveTo(7, 0); q.lineTo(-5, -6); q.lineTo(-5, 6); q.fill(); q.fillStyle = col; q.beginPath(); q.moveTo(5, 0); q.lineTo(-3.6, -4.2); q.lineTo(-3.6, 4.2); q.fill(); q.restore(); };

    E.run((dt0, tt) => { let dt = S.over || S.ph === 0 ? 0 : dt0; if (shk > 0) shk -= dt0;
      if (dt > 0) { if (card) { card.t += dt; if (card.sel != null) { card.st -= dt; if (card.st <= 0) { const n = card.nx; card = null; n(); } } }
        else if (cine > 0) { const b = cine; cine -= dt; shk = cine > 1.6 ? .9 : .2; if (b > 3.2 && cine <= 3.2) { flash = 1; boom(.09); E.tone(38, .8, 'sawtooth', .08); for (const f of folk) f.st = 'idle'; for (const f of folk) E.burst(f.x - cam.x, f.y - cam.y - 6, '#ffd27a', 5); } if (cine <= 0) openCards(start2); }
        else if (S.ph === 4) step4(dt); else step(dt); }
      if (flash > 0) flash -= dt0 * .8;
      /* 화면이 바오로를 따라간다 */
      const vx = S.ph === 4 ? 0 : Math.max(0, Math.min(WW - W, me.x + me.dx * 14 - W / 2)), vy = Math.max(0, Math.min(WH - H, me.y - 8 - H / 2)), ck = Math.min(1, dt0 * 5); cam.fx = (cam.fx == null ? vx : cam.fx + (vx - cam.fx) * ck); cam.fy = (cam.fy == null ? vy : cam.fy + (vy - cam.fy) * ck); cam.x = Math.round(cam.fx); cam.y = Math.round(cam.fy);

      q.save(); if (shk > 0) q.translate((Math.random() - .5) * Math.min(1, shk) * 5, (Math.random() - .5) * Math.min(1, shk) * 4);
      q.imageSmoothingEnabled = false; q.drawImage(mapArt(), cam.x * 3, cam.y * 3, W * 3, H * 3, 0, 0, W, H);
      const open = S.ph >= 2 || (cine > 0 && cine < 3.2) || (card && S.ph === 1);
      { const x = 328 - cam.x, y = 78 - cam.y; if (x < W + 4) { P(open ? '#26406a' : '#4a321c', x, y, 8, 34); if (!open) { for (let i = 0; i < 4; i++) P('#6a4a2a', x + 1, y + 1 + i * 8.5, 6, 7); P('#c9a14e', x + 1, y + 16, 2, 3); } else { P('#4a321c', x - 14, y - 3, 15, 4); P('#6a4a2a', x - 14, y - 2, 14, 2); } } }
      /* 벽 횃불: 처음에는 켜져 있다가 큰 지진에 꺼진다 */
      const TOR = [[108, 12], [164, 12], [220, 12], [288, 12], [44, 12]]; for (const [x, y] of TOR) { const X1 = x - cam.x, Y1 = y - cam.y; if (Y1 < -10) continue; P('#4a321c', X1 - 1, Y1 - 4, 2, 6); if (!open || x < 76) { P('#ff9a3a', X1 - 2, Y1 - 8 + Math.sin(tt * 13 + x), 4, 4); P('#fff0b0', X1 - 1, Y1 - 6 + Math.sin(tt * 13 + x), 2, 2); } }
      for (const r of rub) { r.l -= dt0; const a = Math.min(1, r.l); if (a <= 0) continue; q.globalAlpha = a; const x = r.x - cam.x, y = r.y - cam.y; P('#6a6470', x - r.r * .6, y - 3, r.r * .5, 3); P('#8d8592', x, y - 4, r.r * .5, 4); P('#544f59', x + r.r * .3, y, r.r * .35, 2); q.globalAlpha = 1; } rub = rub.filter((r) => r.l > 0);
      for (const o of oils) { const x = o.x - cam.x, y = o.y - cam.y + Math.sin(tt * 4 + o.x) * .8; q.fillStyle = 'rgba(255,210,120,.28)'; q.beginPath(); q.arc(x, y - 3, 8 + Math.sin(tt * 5) * 1, 0, 7); q.fill(); P('#5a2f18', x - 4, y - 7, 8, 8); P('#c4683a', x - 3, y - 6, 6, 6); P('#e89a5a', x - 2, y - 5, 2, 4); P('#5a2f18', x - 2, y - 10, 4, 3); P('#ffd27a', x - 1, y - 10, 2, 1); }
      /* 돌 그림자 */
      for (const s of stones) { const k = 1 - s.t / s.T, x = s.x - cam.x, y = s.y - cam.y; q.fillStyle = `rgba(0,0,0,${.25 + k * .4})`; q.beginPath(); q.ellipse(x, y, s.r * (.35 + k * .65), s.r * .72 * (.35 + k * .65), 0, 0, 7); q.fill(); }
      /* 사람들 */
      const L = folk.filter((f) => f.st !== 'out').map((f) => [f.y, () => { person(f, tt, f.st === 'chain' ? { pose: 'kneel' } : f.kneel > 0 ? { pose: 'kneel' } : S.ph === 4 && call && call.done ? { pose: 'arms' } : f.st === 'leave' ? { mark: 1, markC: '#ffb09a' } : null); if (f.st === 'chain') { const x = f.x - cam.x, y = f.y - cam.y; for (let i = 0; i < 5; i++) P(i % 2 ? '#c8ccd4' : '#7d8794', x - 9 + i * 2, y - 2 + (i % 2), 2, 2); P('#c8ccd4', x - 10, y - 5, 2, 3); } }]);
      L.push([me.y, () => { if (me.inv > 0 && me.down <= 0 && Math.floor(tt * 14) % 2) return; person(Object.assign({ ai: 'paul' }, me), tt, me.down > 0 ? { pose: 'kneel' } : S.ph === 4 && call && (call.on || call.done) ? { pose: 'arms', walk: 0 } : null); const x = me.x - cam.x + me.dir * 6, y = me.y - cam.y - 10; if (S.ph >= 2 && S.ph < 4) { P('#c4683a', x - 2, y, 4, 2); P('#ffd27a', x - 1, y - 3 - Math.floor(tt * 9) % 2, 2, 3); } if (S.shield) { q.strokeStyle = `rgba(191,230,255,${.55 + .25 * Math.sin(tt * 5)})`; q.lineWidth = 1; q.beginPath(); q.ellipse(me.x - cam.x, me.y - cam.y - 10, 10, 14, 0, 0, 7); q.stroke(); } }]);
      if (S.ph === 4 && call) L.push([96, () => person({ x: call.lx, y: 98, dir: -1, ai: 'jailer', mv: call.lx > 113 }, tt)]);
      L.sort((a, b) => a[0] - b[0]).forEach((l) => l[1]());
      /* 떨어지는 돌 */
      for (const s of stones) if (s.t < .42) { const x = s.x - cam.x, y = s.y - cam.y - s.t * 260, r = s.r * .62; P('#1b191f', x - r - 1, y - r * 1.6 - 1, r * 2 + 2, r * 1.7 + 2); P('#8d8592', x - r, y - r * 1.6, r * 2, r * 1.7); P('#b4acba', x - r, y - r * 1.6, r * 1.3, r * .6); P('#5d5862', x + r * .2, y - r * .6, r * .8, r * .6); }

      /* 어둠과 빛 */
      if (S.ph >= 2 || (cine > 0 && cine < 3.2)) { dg.globalCompositeOperation = 'source-over'; dg.clearRect(0, 0, W, H); dg.fillStyle = `rgba(6,7,20,${S.ph === 3 ? .8 : S.ph === 4 ? .62 : .93})`; dg.fillRect(0, 0, W, H); dg.globalCompositeOperation = 'destination-out';
        const hole = (x, y, r, a = 1) => { x -= cam.x; y -= cam.y; if (x < -r || x > W + r || y < -r || y > H + r) return; const g = dg.createRadialGradient(x, y, r * .25, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.6, `rgba(0,0,0,${a * .75})`); g.addColorStop(1, 'rgba(0,0,0,0)'); dg.fillStyle = g; dg.fillRect(x - r, y - r, r * 2, r * 2); };
        const fl = 1 + Math.sin(tt * 9) * .025; if (S.ph >= 2) hole(me.x, me.y - 8, lampR() * fl); hole(42, 92, 62, .9); hole(330, 95, S.ph === 3 ? 70 : 46, .7); for (const f of line) hole(f.x, f.y - 8, 17, .5); if (S.ph === 3) for (const f of folk) if (f.st === 'leave' || f.st === 'back') hole(f.x, f.y - 8, 20, .7); if (S.ph === 4 && call) { hole(call.lx, 88, 48); if (call.done) hole(80, 90, 40 + call.done * 90); }
        q.imageSmoothingEnabled = true; q.drawImage(dark, 0, 0, W, H); q.imageSmoothingEnabled = false;
        const warm = (x, y, r, a) => { x -= cam.x; y -= cam.y; const g = q.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(255,180,90,${a})`); g.addColorStop(1, 'rgba(255,160,70,0)'); q.fillStyle = g; q.fillRect(x - r, y - r, r * 2, r * 2); }; if (S.ph >= 2) warm(me.x, me.y - 8, lampR(), .2); warm(44, 90, 56, .16); if (S.ph === 4 && call) { warm(call.lx, 86, 46, .35); if (call.done) warm(80, 90, 60 + call.done * 60, .25); } }
      /* 어둠 위에도 보이는 것: 돌 떨어질 자리, 사람 기척 */
      for (const s of stones) { const k = 1 - s.t / s.T, x = s.x - cam.x, y = s.y - cam.y; q.strokeStyle = `rgba(255,${Math.round(190 - k * 130)},${Math.round(110 - k * 60)},${.35 + k * .6})`; q.lineWidth = .8 + k * .6; q.beginPath(); q.ellipse(x, y, s.r + (1 - k) * 5, (s.r + (1 - k) * 5) * .72, 0, 0, 7); q.stroke(); for (let i = 0; i < 2; i++) P('rgba(200,190,205,.7)', x + Math.sin(i * 9 + s.x) * s.r * .6, y - ((tt * 60 + i * 17) % 26), 1, 2); }
      if (S.ph === 2 && !card) { const T = folk.filter((f) => f.st === 'idle'); let n = null, nd = 1e9; for (const f of T) { const x = f.x - cam.x, y = f.y - cam.y, d = Math.hypot(f.x - me.x, f.y - me.y); if (d < nd) { nd = d; n = f; } if (d > lampR() * .8 && Math.sin(tt * 2.2 + f.id * 1.7) > .55) E.txt('…', x, y - 18, 8, 'rgba(190,215,255,.8)'); }
        if (n) arrow(n.x, n.y - 8, '#bcd4ff', .8); if (line.length) arrow(46, 95, '#9fe08a'); }
      if (S.ph === 3 && !card) for (const f of folk) if (f.st === 'leave') arrow(f.x, f.y - 8, f.x > 230 ? (Math.floor(tt * 8) % 2 ? '#ff6a4a' : '#ffd0a0') : '#ffb09a');
      E.drawParts(dt0); if (flash > 0) { q.fillStyle = `rgba(255,244,214,${Math.min(1, flash)})`; q.fillRect(-6, -6, W + 12, H + 12); } q.restore();

      /* 조이스틱 */
      if (joy && !card && S.ph > 0 && S.ph < 4) { q.strokeStyle = 'rgba(255,255,255,.28)'; q.lineWidth = 1; q.beginPath(); q.arc(joy.x, joy.y, 13, 0, 7); q.stroke(); q.fillStyle = 'rgba(255,255,255,.35)'; q.beginPath(); q.arc(joy.cx, joy.cy, 5, 0, 7); q.fill(); }
      for (const f of floats) { f.l -= dt0; f.y -= 8 * dt0; q.globalAlpha = Math.max(0, Math.min(1, f.l * 3)); q.font = `700 ${f.sz}px sans-serif`; const hw = q.measureText(f.s).width / 2 + 3; E.txt(f.s, Math.max(hw, Math.min(W - hw, f.x - cam.x)), Math.max(24, Math.min(H - 5, f.y - cam.y)), f.sz, f.col); q.globalAlpha = 1; } floats = floats.filter((f) => f.l > 0);
      /* 위쪽 표시 */
      const TT = { 1: T1, 2: T2, 3: T3 }[S.ph], prog = S.ph === 4 ? 1 : TT ? ([0, 0, .27, .67][S.ph] + S.t / TT * [0, .27, .4, .33][S.ph]) : 0, hy = E.big ? 15 : 10;
      if (!E.big) { P('rgba(10,20,30,.7)', 6, 3, W - 12, 4); P('#e2b65c', 7, 4, (W - 14) * Math.min(1, prog), 2); }
      if (S.ph >= 1 && S.ph <= 3) { for (let i = 0; i < 3; i++) { const x = 8 + i * 9, c = i < S.hp ? '#e25a6a' : '#3a3440'; P('#14101a', x - 1, hy, 8, 7); P(c, x, hy + 1, 2.4, 2); P(c, x + 3.2, hy + 1, 2.6, 2); P(c, x, hy + 2, 6, 2); P(c, x + 1, hy + 4, 4, 1); P(c, x + 2, hy + 5, 2, 1); }
        const t = Math.max(0, Math.ceil(TT - S.t)); E.txt(S.ph === 1 ? `기름 ${S.oil}` : S.ph === 2 ? `모인 사람 ${S.saved}/${N}` : `불러 세움 ${S.turned}`, W / 2, hy + 6.5, 7, '#ffe2a8'); E.txt(`${t}초`, W - 16, hy + 6.5, 7, t <= 5 ? '#ff9a7a' : '#fff4e0'); }
      if (cine > 0 && cine < 3) { E.rr(12, 38, W - 24, 34, 5, 'rgba(14,12,22,.86)', '#e2b65c'); E.txt('사슬이 모두 풀리고', W / 2, 52, 9.5, '#ffe2a8'); E.txt('감옥 문이 활짝 열렸어요', W / 2, 65, 9.5, '#ffe2a8'); }
      if (S.ph === 4 && call) { if (!call.done && call.wait <= 0) { E.rr(30, H - 21, W - 60, 12, 4, 'rgba(14,12,22,.86)', '#e2b65c'); const w = W - 66; P('rgba(255,214,90,.6)', 33 + w * .7, H - 18, w * .22, 6); P('#f0a050', 33, H - 18, w * call.v, 6); if (!call.on) E.txt('꾹 누르고 있다가 금빛 칸에서 떼기', W / 2, H - 27, 7.5, '#ffe27a'); else E.txt('우리가…', 92, 60, 7 + call.v * 6, '#fff4e0'); }
        if (call.done) { E.rr(16, 16, W - 32, 20, 5, 'rgba(14,12,22,.8)', '#e2b65c'); E.txt('“우리가 다 여기에 있소.”', W / 2, 29.5, 11, '#ffe9b0'); } }
      if (ban && !card) { ban.t -= dt0; const a = Math.min(1, ban.t * 3, (ban.T - ban.t) * 6); q.globalAlpha = Math.max(0, a); E.rr(7, 24, W - 14, E.big ? 30 : 27, 5, 'rgba(14,12,22,.88)', '#e2b65c'); E.txt(ban.a, W / 2, 35.5, 9, '#ffe2a8'); E.txt(ban.b, W / 2, E.big ? 48 : 46, 6.6, '#fff4e0'); q.globalAlpha = 1; if (ban.t <= 0) ban = null; }
      if (card) { q.fillStyle = 'rgba(8,7,16,.8)'; q.fillRect(0, 0, W, H); E.txt(card.nx === start2 ? '여진이 잠시 멎었어요' : '모두 한숨 돌려요', W / 2, 19, 9.5, '#ffe2a8'); E.txt('도움 하나를 고르세요', W / 2, 30, 7);
        card.list.forEach((c, i) => { const [x, y, w, h] = card.box[i], on = card.sel === i; q.globalAlpha = card.sel != null && !on ? .35 : 1; E.rr(x, y, w, h, 5, on ? 'rgba(92,68,28,.98)' : 'rgba(38,32,44,.98)', on ? '#fff0b0' : '#e2b65c'); q.fillStyle = c.i; q.globalAlpha *= .22; q.beginPath(); q.arc(x + w / 2, y + 15, 11, 0, 7); q.fill(); q.globalAlpha = card.sel != null && !on ? .35 : 1; icon(c.k, x + w / 2, y + 15, c.i); E.txt(c.n, x + w / 2, y + 36, c.n.length > 6 ? 7 : 8, c.i); c.d.forEach((t, j) => E.txt(t, x + w / 2, y + 47 + j * (E.big ? 9.5 : 8.5), 6.4)); q.globalAlpha = 1; }); }
      if (S.ph === 0) { q.fillStyle = 'rgba(8,7,16,.74)'; q.fillRect(0, 0, W, H); E.txt('흔들리는 감옥에서 모두를 지키세요', W / 2, 21, 9.5, '#ffe2a8'); const a = tt * 1.6, jx = 96 + Math.cos(a) * 9, jy = 48 + Math.sin(a) * 9; q.strokeStyle = 'rgba(255,255,255,.5)'; q.lineWidth = 1; q.beginPath(); q.arc(96, 48, 14, 0, 7); q.stroke(); q.fillStyle = '#ffe2a8'; q.beginPath(); q.arc(jx, jy, 5.5, 0, 7); q.fill(); E.txt('화면 아무 데나 끌면 바오로가 움직여요', W / 2, 76, 7.5); E.txt('붉은 원에는 곧 돌이 떨어져요', W / 2, 87, 7.5); if (Math.floor(tt * 2) % 2 === 0 || tt < 1) E.txt('▶ 화면을 누르면 시작', W / 2, 103, 8.5, '#ffe27a'); }
      E.hud(S, prog, line.length); });

    function icon(k, x, y, c) { if (k === 'lamp') { P(c, x - 6, y + 1, 11, 4); P(c, x + 5, y - 1, 3, 3); P('#fff0b0', x + 5, y - 6, 3, 4); } else if (k === 'hymn') { P(c, x - 5, y + 3, 4, 3); P(c, x - 2, y - 6, 1.4, 10); P(c, x + 3, y + 1, 4, 3); P(c, x + 6, y - 8, 1.4, 10); P(c, x - 2, y - 8, 9, 2); } else if (k === 'faith') { P(c, x - 6, y - 7, 12, 8); P(c, x - 4, y + 1, 8, 3); P(c, x - 2, y + 4, 4, 3); P('#26202c', x - 1, y - 5, 2, 8); P('#26202c', x - 3, y - 3, 6, 2); } else if (k === 'feet') { P(c, x - 5, y - 6, 4, 9); P(c, x - 5, y + 2, 8, 3); P(c, x + 2, y - 4, 5, 1); P(c, x + 1, y - 1, 6, 1); } else if (k === 'voice') { P(c, x - 7, y - 2, 4, 5); P(c, x - 3, y - 5, 3, 11); P(c, x + 2, y - 2, 1.4, 5); P(c, x + 5, y - 5, 1.4, 11); } else { P(c, x - 3, y - 7, 7, 3); P(c, x + 3, y - 5, 3, 7); P(c, x - 5, y - 5, 3, 5); P(c, x, y + 1, 4, 4); P(c, x - 2, y + 4, 4, 3); } }
  }

  const upEv = (cv, fn) => { for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(ev, fn); };
  const cap = (cv, e) => { try { cv.setPointerCapture(e.pointerId); } catch (x) {} };

  /* 지금 화면(세로에서 바로 하는 작은 그림) */
  M.quake = (A) => { const K = kit(A), { cv } = A; cv.style.touchAction = 'none'; const BK = 'paul-quake-best'; let bestK = 0; try { bestK = +localStorage.getItem(BK) || 0; } catch (e) {}
    core({ W: A.W, H: A.H, P: A.P, q: A.q, cv, fig: A.fig, burst: A.burst, drawParts: () => {}, tone: A.tone, buzz: A.buzz, sfx: A.sfx, txt: K.txt, rr: K.rr, big: false,
      down: (fn) => cv.addEventListener('pointerdown', (e) => { e.preventDefault(); cap(cv, e); if (!K.over) fn(K.lp(e)); }), move: (fn) => cv.addEventListener('pointermove', (e) => { if (!K.over) fn(K.lp(e)); }), up: (fn) => upEv(cv, fn),
      run: K.run, hud: (S, p, n) => { A.hud.innerHTML = `<span><b>${S.pts}</b>점</span><span>${S.ph === 2 ? `따라오는 사람 <b>${n}</b>` : S.ph === 3 ? `문턱 밟음 <b>${S.outs}</b>` : `부딪힘 <b>${S.hits}</b>`}</span>`; },
      fin: ({ sc, pts, msgs }) => { const nb = pts > bestK; if (nb) try { localStorage.setItem(BK, String(pts)); } catch (e) {} const tail = !bestK && !nb ? '' : nb ? ' 내 최고 기록이에요!' : ` 내 최고 기록은 ${bestK}점이에요.`; K.end(sc, msgs.map((m) => m + tail)); } });
  };

  /* 가로 큰 화면 + 이번 달 순위: story.js 큰 화면 틀(X)에 얹는다. 총괄 창이 목록에 'quake' 를 넣으면 쓰인다 */
  window.PaulBig = window.PaulBig || {};
  window.PaulBig.quake = (X) => { const live = () => !(X.RDY || X.cdT > 0 || X.over); let last = null; const { cv } = X;
    const txt = (s, x, y, sz = 7, col = '#fff4e0') => { const q = X.q; sz = Math.max(sz, 8.4); /* 큰 화면: 작은 휴대폰(360×640)에서도 글자가 12.5px 아래로 내려가지 않게 */ q.font = `700 ${sz}px sans-serif`; q.textAlign = 'center'; q.fillStyle = 'rgba(0,0,0,.65)'; q.fillText(s, x + .6, y + .6); q.fillStyle = col; q.fillText(s, x, y); q.textAlign = 'left'; };
    X.hudFS = () => (last ? { l: ['', '첫 흔들림', '어둠 속 여진', '열린 문', '간수의 등불'][last.S.ph] || '', r: `${last.S.pts}점`, p: last.p } : null);
    core({ W: X.W, H: X.H, P: X.P, q: X.q, cv, fig: X.fig, burst: X.burst, drawParts: X.drawParts, tone: X.tone, buzz: X.buzz, sfx: X.sfx, txt, rr: (x, y, w, h, r, f, s) => { X.rrW(x, y, w, h, r); if (f) { X.q.fillStyle = f; X.q.fill(); } if (s) { X.q.strokeStyle = s; X.q.lineWidth = .8; X.q.stroke(); } }, big: true,
      down: (fn) => cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (live()) { cap(cv, e); fn(X.lp(e)); } }), move: (fn) => cv.addEventListener('pointermove', (e) => { if (live()) fn(X.lp(e)); }), up: (fn) => upEv(cv, fn),
      run: X.loopW, hud: (S, p) => { last = { S, p }; if (!X.FS) X.hud.innerHTML = `<span><b>${S.pts}</b>점</span><span>부딪힘 <b>${S.hits}</b></span>`; },
      fin: ({ miss, pts, falls, msgs }) => { X.miss = miss; X.rankLater(X.playT, falls, pts); X.end(msgs); } });
  };
  window.PAUL_MINI_AT.philippi = { before: { verse: 'here' }, step: { play: 'quake', title: '지진의 밤', desc: '바오로를 끌어 움직여 돌을 피하고, 흩어진 이들을 안쪽 방으로 모아요. 문이 열려도 모두 함께 남아요.', cite: '사도 16,25-28', bg: 'prison' } };
})();

/* ── 놀이 정보 (공통 파일이 이것을 읽어 씀: 앨범 이름·태그·썸네일, 명예의 전당, 순위, 음악·효과음, 가로 화면) ──
   name: 이름(명예의 전당·관리자)  alias: 이야기 제목이 없을 때 앨범 이름  rank: 순위 서버 이름(영문자만, 기본=놀이 이름, 0이면 순위 없음)
   kind: '점수'(높을수록 위, 기본) / '시간'(빠를수록 위)  land: 가로 큰 화면  side: 큰 화면 양옆 버튼 안내  music·sfx: 시작할 때 음악·효과음
   thumb: 앨범 그림(bg/<thumb>.png)  screen·t: 앨범 태그·걸리는 시간  order: 명예의 전당 순서  fame: 명예의 전당 줄을 직접 줄 때
   새 순위 놀이는 순위 서버(Apps Script)의 점수게임_·최소초·최대점에도 총괄 창이 한 줄 넣어야 기록이 올라가요. */
(window.PAUL_MINI_META = window.PAUL_MINI_META || {}).quake = {"name": "지진의 밤", "land": 1, "music": "tense", "sfx": "quake", "thumb": "th_quake", "screen": "가로 화면", "t": "약 2분 30초", "order": 7};
