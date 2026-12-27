/* 바오로의 길 — 장마다 하나씩 더한 새 미니게임 15개 (2026-12-27).
   story.js 의 play() 가 PaulMinis[종류](A) 를 부른다. A: { p, W, H, cv, q, P, pop, burst, drawParts, fig, hud, ctrl, el, finish, loop, buzz, sfx, tone }
   화면 192×112(그림 3배). 30초 안팎, 끝나면 별 1~3개. 이야기를 막지 않도록 결과와 상관없이 '계속'할 수 있다. */
(function () {
  const M = {};
  const R = (a, b) => a + Math.random() * (b - a), RI = (a, b) => Math.floor(R(a, b + 1)), pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuf = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const IMG = {}; const img = (src) => { let im = IMG[src]; if (!im) { im = IMG[src] = new Image(); im.src = src; } return im.complete && im.naturalWidth ? im : null; };

  function kit(A) {
    const { W, H, q, P, cv } = A; let over = false, tt = 0;
    const bg = (n, dark) => { const im = img('../bg/' + n + '.png'); if (im) q.drawImage(im, 0, 0, W, H); else P('#1a1620', 0, 0, W, H); if (dark) { q.fillStyle = `rgba(8,8,16,${dark})`; q.fillRect(0, 0, W, H); } };
    const lp = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
    const txt = (s, x, y, sz = 7, col = '#fff4e0', al = 'center') => { q.font = `700 ${sz}px sans-serif`; q.textAlign = al; q.fillStyle = 'rgba(0,0,0,.65)'; q.fillText(s, x + .6, y + .6); q.fillStyle = col; q.fillText(s, x, y); q.textAlign = 'left'; };
    const rr = (x, y, w, h, r, fill, stroke) => { q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); if (fill) { q.fillStyle = fill; q.fill(); } if (stroke) { q.strokeStyle = stroke; q.lineWidth = .8; q.stroke(); } };
    const man = (ai, x, y, dir = 1, sc = 2, ex) => A.fig(Object.assign({ x, y, tx: x, ai, sc, dir }, ex || {}), tt);
    const row = A.el('div', 'gbtns'); A.ctrl.appendChild(row);
    const btn = (label, down, up) => { const b = A.el('button', 'btn gbtn', label); b.type = 'button'; b.addEventListener('pointerdown', (e) => { e.preventDefault(); down && down(); }); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => up && up()); row.appendChild(b); return b; };
    const tap = (fn) => cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!over) fn(lp(e)); });
    const bar = (v, col) => { P('rgba(10,20,30,.7)', 6, 4, W - 12, 4); P(col || '#e2b65c', 7, 5, Math.max(0, (W - 14) * Math.min(1, v)), 2); };
    const end = (sc, msgs) => { if (over) return; over = true; sc = Math.max(0, Math.min(1, sc)); window.__lastMiss = Math.round((1 - sc) * 5); A.pop(sc >= .85 ? '훌륭해요!' : sc >= .5 ? '잘했어요!' : '끝까지 했어요!', 'pf end', 50, 40); setTimeout(() => A.finish(sc, true, msgs[sc >= .85 ? 0 : sc >= .5 ? 1 : 2]), 1100); };
    const run = (fn) => A.loop((dt, t) => { tt = t; if (over) dt = 0; fn(dt, t); A.drawParts(dt); });
    window.__play.win = () => end(1, ['잘했어요!', '잘했어요!', '잘했어요!']);
    return { bg, lp, txt, rr, man, btn, tap, bar, end, run, get over() { return over; }, get tt() { return tt; } };
  }

  /* 1. 다마스쿠스 — 성벽에서 바구니 내리기 (사도 9,25): 누르고 있으면 내려가고, 등불이 비출 때는 멈춰야 한다 */
  M.basket = (A) => { const K = kit(A), { W, H, P, q } = A; let y = 14, hold = false, miss = 0, T = 0, light = 0, warn = 0, next = R(2, 3.5), caught = 0, lx = 0;
    K.btn('▼ 내리기 (누르고 있기)', () => { hold = true; }, () => { hold = false; });
    K.tap(() => { hold = true; setTimeout(() => { hold = false; }, 250); });
    A.cv.addEventListener('pointerup', () => { hold = false; });
    K.run((dt, t) => { T += dt; next -= dt; if (next <= 0 && !light && !warn) { warn = 1; lx = R(40, 150); } if (warn) { warn -= dt * 1.1; if (warn <= 0) { warn = 0; light = 1.6; } } if (light) { light = Math.max(0, light - dt); if (!light) next = R(1.6, 3.2); }
      if (hold && !caught) { y += dt * 20; if (light > 0) { miss++; caught = .9; y = Math.max(14, y - 12); A.pop('들켰어요! 멈춰요', 'ms', 50, 30); A.buzz(40); A.sfx.no(); } }
      if (caught) caught = Math.max(0, caught - dt);
      // 그림: 밤의 성벽
      P('#0b1020', 0, 0, W, H); for (let i = 0; i < 24; i++) P('#d8e4ff', (i * 37) % W, (i * 23) % 40, 1, 1);
      P('#3a3440', 60, 0, 72, H); for (let r = 0; r < H; r += 8) for (let c = (r / 8 % 2) * 6; c < 72; c += 12) P('#4a4250', 60 + c, r, 11, 7);
      P('#2a2430', 56, 6, 80, 6); P('#ffd27a', 96, 4, 2, 2);
      if (warn) K.txt('!', lx, 20, 12, '#ff9a6a');
      if (light) { const g = q.createRadialGradient(lx, 10, 2, lx, 40, 70); g.addColorStop(0, 'rgba(255,220,140,.65)'); g.addColorStop(1, 'rgba(255,220,140,0)'); q.fillStyle = g; q.fillRect(0, 0, W, H); K.man('t_soldier', lx, 12, -1, 1.6); }
      q.strokeStyle = '#c9a46a'; q.lineWidth = .7; q.beginPath(); q.moveTo(96, 8); q.lineTo(96, y); q.stroke();
      K.rr(86, y, 20, 12, 3, caught ? '#8a4a3a' : '#9a7a4a', '#5a4a2a'); for (let i = 0; i < 4; i++) P('#7a5a32', 88 + i * 5, y + 3, 1, 8); K.man('saul', 96, y + 3, 1, 1.5);
      P('#1a2a1a', 0, H - 8, W, 8); K.man('t_beard', 120, H - 8, -1, 1.7); K.man('t_young', 74, H - 8, 1, 1.7);
      K.bar((y - 14) / 76); A.hud.innerHTML = `<span>남은 높이 <b>${Math.max(0, Math.round(90 - y))}</b></span><span>들킴 <b>${miss}</b></span>`;
      if (y >= 90) K.end(1 - miss * .15 - Math.max(0, T - 22) * .01, ['한 번도 들키지 않고 성벽을 내려왔어요. 제자들이 사울을 받아 안아요.', '조마조마했지만 무사히 내려왔어요.', '여러 번 들킬 뻔했지만 끝내 성 밖으로 나왔어요.']);
    }); };

  /* 2. 예루살렘 — 의심 풀기 (사도 9,26-27): 제자들 머리 위 '?'가 붉어지기 전에 눌러 바르나바의 말을 전한다 */
  M.doubt = (A) => { const K = kit(A), { W, H, P } = A; const S = [['peter', 30], ['t_beard', 56], ['t_woman', 82], ['t_old', 110], ['t_young', 136], ['t_cloth', 162]].map(([ai, x]) => ({ ai, x, q: 0, ok: 0, away: 0 })); let left = 22, done = 0, miss = 0, nx = .6;
    K.tap((pt) => { const s = S.find((s) => s.q > 0 && Math.abs(pt.x - s.x) < 13 && pt.y > 40); if (s) { s.q = 0; s.ok = 1; done++; A.burst(s.x, 52, '#ffd27a', 8); A.tone(660, .08); A.pop('들어 볼게요', 'gd', s.x / W * 100, 30); } });
    K.run((dt) => { nx -= dt; if (nx <= 0 && left > 0) { const free = S.filter((s) => s.q <= 0 && s.away <= 0); if (free.length) { pick(free).q = 1; left--; } nx = Math.max(.45, 1.15 - (22 - left) * .03) + R(0, .3); }
      K.bg('room', .25); K.man('barn', 18, 104, 1, 2); K.man('saul', 8, 104, 1, 2);
      for (const s of S) { if (s.q > 0) { s.q += dt / 2.4; if (s.q >= 2) { s.q = 0; s.away = 1.2; miss++; A.pop('돌아섰어요', 'ms', s.x / W * 100, 30); } } if (s.away > 0) s.away -= dt; if (s.ok > 0) s.ok -= dt;
        K.man(s.ai, s.x, 100, s.away > 0 ? 1 : -1, 2);
        if (s.q > 0) { const r = Math.min(1, s.q - 1 > 0 ? s.q - 1 : 0); K.rr(s.x - 7, 48, 14, 13, 4, `rgb(${240},${Math.round(230 - r * 150)},${Math.round(200 - r * 170)})`, '#5a4a3a'); K.txt('?', s.x, 58, 9, '#3a2a1a'); }
        if (s.ok > 0) K.txt('♥', s.x, 58, 9, '#e26a6a'); }
      A.hud.innerHTML = `<span>마음 연 사람 <b>${done}</b></span><span>돌아선 사람 <b>${miss}</b></span>`;
      if (left <= 0 && S.every((s) => s.q <= 0)) K.end(done / (done + miss || 1), ['모두 바르나바의 말에 귀를 기울였어요. 사울이 공동체에 받아들여져요.', '몇은 돌아섰지만 많은 이가 마음을 열었어요.', '의심이 깊었지만 바르나바는 포기하지 않았어요.']);
    }); };

  /* 3. 갈라짐 — 두 갈래 길 (사도 15,39-40): 바르나바·마르코는 배로(왼쪽), 바오로·실라스는 길로(오른쪽) */
  M.split2 = (A) => { const K = kit(A), { W, H, P } = A; const L = ['barn', 'mark'], Rr = ['paul', 'silas']; let n = 0, ok = 0, miss = 0, cur = null, sp = 26; const N = 18;
    const nxt = () => { if (n >= N) { cur = null; return; } n++; const ai = pick([...L, ...Rr]); cur = { ai, y: 18, x: 96, go: 0 }; };
    const send = (d) => { if (!cur || cur.go) return; const right = Rr.includes(cur.ai); if ((d > 0) === right) { ok++; A.tone(600, .06); } else { miss++; A.pop('반대쪽이에요', 'ms', 50, 30); A.buzz(30); } cur.go = d; sp = Math.min(60, sp + 2); };
    K.btn('◀ 배로 (키프로스)', () => send(-1)); K.btn('길로 (시리아) ▶', () => send(1)); K.tap((pt) => send(pt.x < W / 2 ? -1 : 1)); nxt();
    K.run((dt) => { K.bg('harbor', .15); P('rgba(0,0,0,.35)', 0, 100, W, 12); A.q.fillStyle = 'rgba(255,226,168,.25)'; A.q.fillRect(W / 2 - .5, 14, 1, 86); K.txt('키프로스로 ⛵', 34, 108, 6.5); K.txt('시리아·킬리키아로 🚶', 156, 108, 6.5);
      if (cur) { if (cur.go) { cur.x += cur.go * dt * 120; cur.y += dt * 30; if (cur.x < -10 || cur.x > W + 10) nxt(); } else { cur.y += dt * sp; if (cur.y > 96) { miss++; A.pop('놓쳤어요', 'ms', 50, 40); nxt(); } } if (cur) { K.man(cur.ai, cur.x, cur.y + 18, cur.go || 1, 2.2); K.txt({ barn: '바르나바', mark: '마르코', paul: '바오로', silas: '실라스' }[cur.ai], cur.x, cur.y - 10, 6); } }
      A.hud.innerHTML = `<span>${Math.min(n, N)}/${N}</span><span>맞음 <b>${ok}</b> · 틀림 <b>${miss}</b></span>`;
      if (!cur && n >= N) K.end(ok / N, ['두 팀이 제 길을 갔어요. 갈라져도 복음은 두 배로 퍼졌어요.', '조금 헷갈렸지만 두 길이 열렸어요.', '갈라짐은 아팠지만 하느님은 두 길 모두에 계셨어요.']);
    }); };

  /* 4. 필리피 — 지진의 밤 (사도 16,26): 땅이 가장 크게 흔들릴 때 눌러 사슬을 끊는다 */
  M.quake = (A) => { const K = kit(A), { W, H, P, q } = A; const C = [['paul', 40], ['silas', 64], ['t_old', 104], ['t_young', 128], ['t_beard', 152]].map(([ai, x]) => ({ ai, x, free: 0 })); let ph = 0, spd = 2.4, tries = 0, hit = 0, shk = 0, cool = 0;
    const go = () => { if (cool > 0) return; const c = C.find((c) => !c.free); if (!c) return; tries++; const v = Math.abs(Math.sin(ph)); if (v > .86) { c.free = 1; hit++; shk = .5; A.burst(c.x, 80, '#ffd27a', 12); A.tone(300, .12, 'sawtooth'); A.pop(v > .96 ? '완벽!' : '끊어졌어요!', 'pf', c.x / W * 100, 40); spd += .35; } else { A.pop('조금 더 크게 흔들릴 때!', 'ms', 50, 30); cool = .5; } };
    K.btn('⛓ 사슬 끊기', go); K.tap(go);
    K.run((dt) => { ph += dt * spd; if (cool > 0) cool -= dt; if (shk > 0) shk -= dt; const v = Math.abs(Math.sin(ph)), ox = (Math.random() - .5) * (v * 3 + shk * 6);
      q.save(); q.translate(ox, 0); K.bg('jail2', .35); for (const c of C) { K.man(c.ai, c.x, 98, 1, 2, c.free ? {} : { pose: 'kneel' }); if (!c.free) { P('#8a8a8a', c.x - 6, 86, 12, 1); P('#6a6a6a', c.x - 1, 70, 1, 16); } else K.txt('✓', c.x, 66, 8, '#9fe08a'); } q.restore();
      P('rgba(0,0,0,.6)', 20, 8, 152, 10); P('#3a3a4a', 22, 10, 148, 6); P('rgba(255,210,120,.5)', 22 + 148 * .86, 10, 148 * .14, 6); P('#ffd27a', 22 + 148 * v - 1, 8, 2, 10); K.txt('흔들림 — 금빛 칸에서 누르기', W / 2, 26, 5.5, '#ffe2a8');
      A.hud.innerHTML = `<span>풀린 사람 <b>${hit}</b>/5</span><span>누른 횟수 <b>${tries}</b></span>`;
      if (hit >= 5) K.end(Math.min(1, 5 / tries + .1), ['한 번에 모든 사슬이 풀렸어요. 그래도 아무도 달아나지 않았어요.', '사슬이 모두 풀렸어요. “우리가 다 여기에 있소.”', '몇 번 만에 사슬이 모두 풀렸어요.']);
    }); };

  /* 5. 아테네 — 알지 못하는 신의 제단 (사도 17,23): 많은 제단 가운데 그 글씨가 새겨진 제단을 찾는다 */
  M.altar = (A) => { const K = kit(A), { W, H, P } = A; const NAMES = ['ΑΘΗΝΑ', 'ΖΕΥΣ', 'ΕΡΜΗΣ', 'ΑΠΟΛΛΩΝ', 'ΑΡΤΕΜΙΣ', 'ΠΟΣΕΙΔΩΝ', 'ΗΡΑ', 'ΑΡΗΣ']; const TG = 'ΑΓΝΩΣΤΩ ΘΕΩ'; let round = 0, found = 0, T = 0, rt = 0, al = [], wrong = 0;
    const setup = () => { round++; rt = 9; al = []; const n = 6 + round * 2; const cells = shuf([...Array(24).keys()]).slice(0, n); cells.forEach((c, i) => al.push({ x: 18 + (c % 8) * 22, y: 30 + Math.floor(c / 8) * 26, t: i === 0 ? TG : pick(NAMES), tg: i === 0 })); };
    K.tap((pt) => { const a = al.find((a) => Math.abs(pt.x - a.x) < 10 && pt.y > a.y - 12 && pt.y < a.y + 8); if (!a) return; if (a.tg) { found++; A.burst(a.x, a.y - 4, '#ffd27a', 12); A.tone(720, .1); A.pop('찾았어요!', 'pf', a.x / W * 100, 30); if (round < 5) setup(); else round = 99; } else { wrong++; rt -= 1.2; A.pop(a.t, 'ms', a.x / W * 100, 30); A.buzz(25); } });
    setup();
    K.run((dt) => { T += dt; if (round <= 5) { rt -= dt; if (rt <= 0) { A.pop('시간이 지났어요', 'ms', 50, 40); if (round < 5) setup(); else round = 99; } }
      K.bg('agora', .2); for (const a of al) { P('#cfc4ae', a.x - 7, a.y - 6, 14, 10); P('#e9e0cc', a.x - 8, a.y - 8, 16, 3); P('#a89c84', a.x - 7, a.y + 4, 14, 2); A.q.font = '600 3.4px serif'; A.q.textAlign = 'center'; A.q.fillStyle = '#4a3a2a'; const w = a.t.split(' '); w.forEach((s, i) => A.q.fillText(s, a.x, a.y - 1 + i * 3.6 - (w.length - 1) * 1.8)); A.q.textAlign = 'left'; }
      P('rgba(0,0,0,.6)', 0, 0, W, 18); K.txt('찾을 글씨:  ' + TG + '  (알지 못하는 신에게)', W / 2, 10, 6.5, '#ffe2a8'); P('#3a3a4a', 6, 14, W - 12, 2); P('#e2b65c', 6, 14, (W - 12) * Math.max(0, rt / 9), 2);
      A.hud.innerHTML = `<span>${Math.min(round, 5)}/5 제단</span><span>찾음 <b>${found}</b></span>`;
      if (round === 99) K.end(found / 5 - wrong * .03, ['다섯 번 모두 그 제단을 찾았어요. 바오로는 바로 거기서 말을 시작했어요.', '몇 번은 놓쳤지만 그 제단을 찾았어요.', '제단이 많았지만 끝까지 찾아보았어요.']);
    }); };

  /* 6. 코린토 — 천막 꿰매기 (사도 18,3): 손가락으로 바늘땀 점을 차례로 따라 긋는다 */
  M.stitch = (A) => { const K = kit(A), { W, H, P, q } = A; let tent = 0, pts = [], k = 0, T = 0, down = false, okc = 0, total = 0, tl = 0;
    const setup = () => { tent++; pts = []; k = 0; tl = 12; const n = 10 + tent * 2; for (let i = 0; i < n; i++) pts.push({ x: 26 + i * (140 / (n - 1)), y: 56 + Math.sin(i * 1.3 + tent) * (10 + tent * 4) }); total += n; };
    const hit = (pt) => { const p = pts[k]; if (p && Math.hypot(pt.x - p.x, pt.y - p.y) < 9) { k++; okc++; A.tone(500 + k * 20, .03); if (k >= pts.length) { A.pop('한 폭 완성!', 'pf', 50, 30); A.burst(W / 2, 56, '#ffd27a', 14); if (tent < 3) setup(); else tent = 99; } } };
    A.cv.addEventListener('pointerdown', (e) => { down = true; hit(K.lp(e)); }); A.cv.addEventListener('pointermove', (e) => { if (down && !K.over) hit(K.lp(e)); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) A.cv.addEventListener(ev, () => { down = false; });
    setup();
    K.run((dt) => { T += dt; if (tent <= 3) { tl -= dt; if (tl <= 0) { A.pop('다음 천막으로', 'ms', 50, 30); if (tent < 3) setup(); else tent = 99; } }
      K.bg('workshop', .2); K.rr(16, 30, 160, 54, 4, '#b89a6a', '#7a5a3a'); for (let i = 0; i < 160; i += 8) P('rgba(0,0,0,.06)', 16 + i, 30, 4, 54);
      q.strokeStyle = '#5a3a1a'; q.lineWidth = 1; q.setLineDash([2, 2]); q.beginPath(); pts.forEach((p, i) => (i ? q.lineTo(p.x, p.y) : q.moveTo(p.x, p.y))); q.stroke(); q.setLineDash([]);
      q.strokeStyle = '#e8d8b0'; q.lineWidth = 1.4; q.beginPath(); pts.slice(0, k).forEach((p, i) => (i ? q.lineTo(p.x, p.y) : q.moveTo(p.x, p.y))); q.stroke();
      pts.forEach((p, i) => { if (i < k) P('#e8d8b0', p.x - 1, p.y - 1, 2, 2); else if (i === k) { const s = 2 + Math.sin(T * 8); P('#ffd27a', p.x - s, p.y - s, s * 2, s * 2); } else P('#5a3a1a', p.x - 1, p.y - 1, 2, 2); });
      K.man('aquila', 12, 106, 1, 1.8); K.man('prisc', 180, 106, -1, 1.8); K.bar(Math.max(0, tl / 12));
      A.hud.innerHTML = `<span>천막 <b>${Math.min(tent, 3)}</b>/3</span><span>바늘땀 <b>${okc}</b>/${total}</span>`;
      if (tent === 99) K.end(okc / total, ['천막 세 폭을 빈틈없이 꿰맸어요. 일하는 손도 하느님을 찬미해요.', '조금 빠뜨렸지만 튼튼한 천막이 되었어요.', '서툴러도 끝까지 꿰맸어요. 내일은 더 나을 거예요.']);
    }); };

  /* 7. 에페소 — 마술책 태우기 (사도 19,19): 마술책만 눌러 불에 넣는다. 성경 두루마리는 누르지 않는다 */
  M.books = (A) => { const K = kit(A), { W, H, P } = A; let T = 30, it = [], sp = .7, ok = 0, bad = 0, miss = 0;
    K.tap((pt) => { const b = it.find((b) => !b.gone && Math.abs(pt.x - b.x) < 9 && Math.abs(pt.y - b.y) < 9); if (!b) return; b.gone = 1; if (b.m) { ok++; b.fly = 1; A.tone(400, .05, 'square'); } else { bad++; A.pop('말씀 두루마리예요!', 'ms', b.x / W * 100, 30); A.buzz(40); } });
    K.run((dt) => { T -= dt; sp -= dt; if (sp <= 0 && T > 1) { it.push({ x: R(20, 172), y: 112, vy: R(-62, -48), m: Math.random() < .72 }); sp = Math.max(.3, .7 - (30 - T) * .012); }
      K.bg('theatre', .3); const fx = W / 2, fy = 102; for (let i = 0; i < 6; i++) P(pick(['#ff9a3a', '#ffd27a', '#e85a2a']), fx - 12 + R(0, 24), fy - R(0, 14), 2, 3); P('#5a3a2a', fx - 14, fy, 28, 4);
      for (const b of it) { if (b.fly) { b.x += (fx - b.x) * dt * 5; b.y += (fy - b.y) * dt * 5; if (Math.abs(b.y - fy) < 3) { b.fly = 0; A.burst(fx, fy - 6, '#ffb84a', 8); } } else if (!b.gone) { b.y += b.vy * dt; b.vy += 40 * dt; if (b.y > 116 && b.vy > 0) { b.gone = 1; if (b.m) miss++; } } if (b.gone && !b.fly) continue;
        if (b.m) { P('#5a2a6a', b.x - 6, b.y - 5, 12, 10); P('#ffd27a', b.x - 1, b.y - 2, 2, 2); P('#ffd27a', b.x + 2, b.y + 1, 1, 1); P('#3a1a4a', b.x - 6, b.y - 5, 1, 10); } else { P('#efe6d0', b.x - 6, b.y - 3, 12, 6); P('#a07a4a', b.x - 7, b.y - 4, 2, 8); P('#a07a4a', b.x + 5, b.y - 4, 2, 8); } }
      it = it.filter((b) => !(b.gone && !b.fly)); K.bar(T / 30);
      A.hud.innerHTML = `<span>태운 마술책 <b>${ok}</b></span><span>놓침 ${miss} · 실수 ${bad}</span>`;
      if (T <= 0) K.end(ok / (ok + miss + bad * 2 || 1), ['마술책을 모두 불에 넣었어요. 주님의 말씀이 힘차게 퍼져요.', '많은 마술책을 태웠어요. 옛 습관을 버리는 용기예요.', '몇 권은 놓쳤지만 버리기로 한 마음이 중요해요.']);
    }); };

  /* 8. 밀레토스 — 배에 짐 싣기: 흔들리는 짐을 눌러 떨어뜨려 높이 쌓는다 (어긋난 만큼 잘려 나간다) */
  M.stack = (A) => { const K = kit(A), { W, H, P } = A; let st = [{ x: 76, w: 40 }], cur = null, ph = 0, n = 0, acc = 0, fall = null; const N = 8;
    const spawn = () => { const top = st[st.length - 1]; cur = { w: top.w, x: 0 }; ph = Math.random() * 6; };
    const drop = () => { if (!cur || fall) return; const top = st[st.length - 1]; const l = Math.max(cur.x, top.x), r = Math.min(cur.x + cur.w, top.x + top.w); n++; if (r - l <= 1) { A.pop('빗나갔어요', 'ms', 50, 30); A.buzz(40); fall = { x: cur.x, w: cur.w, y: 90 - st.length * 8, vy: 0 }; acc += 0; } else { const a = (r - l) / cur.w; acc += a; if (a > .95) { A.pop('딱 맞아요!', 'pf', 50, 30); A.tone(700, .08); st.push({ x: top.x, w: top.w }); } else { st.push({ x: l, w: r - l }); A.tone(500, .05); } } cur = null; if (n < N) setTimeout(spawn, 350); };
    K.btn('⬇ 내려놓기', drop); K.tap(drop); spawn();
    K.run((dt) => { if (cur) { ph += dt * (1.6 + n * .18); cur.x = 96 - cur.w / 2 + Math.sin(ph) * 60; }
      K.bg('harbor', .1); P('rgba(40,80,120,.6)', 0, 98, W, 14); K.rr(46, 92, 100, 10, 4, '#6a4a2a'); P('#8a6a42', 50, 90, 92, 3);
      const base = Math.max(0, st.length - 9) * 8; st.forEach((b, i) => { const y = 90 - i * 8 + base; if (i) { P('#b8864a', b.x, y, b.w, 8); P('#8a5a2a', b.x, y, b.w, 1); P('#8a5a2a', b.x, y, 1, 8); } });
      if (cur) { const y = 22; A.q.strokeStyle = '#c9a46a'; A.q.lineWidth = .6; A.q.beginPath(); A.q.moveTo(96, 0); A.q.lineTo(cur.x + cur.w / 2, y); A.q.stroke(); P('#d8a05a', cur.x, y, cur.w, 8); P('#8a5a2a', cur.x, y, cur.w, 1); }
      if (fall) { fall.vy += 200 * dt; fall.y += fall.vy * dt; P('#b8864a', fall.x, fall.y, fall.w, 8); if (fall.y > H) fall = null; }
      K.man('paul', 30, 104, 1, 1.8); K.man('t_old', 166, 104, -1, 1.8);
      A.hud.innerHTML = `<span>짐 <b>${n}</b>/${N}</span><span>정확도 <b>${n ? Math.round(acc / n * 100) : 0}%</b></span>`;
      if (n >= N && !cur && !fall) K.end(acc / N, ['짐을 반듯하게 다 실었어요. 장로들이 배까지 배웅해요.', '조금 삐뚤어도 짐을 다 실었어요. 이제 작별이에요.', '쉽지 않았지만 배가 떠날 준비가 되었어요.']);
    }); };

  /* 9. 카이사리아 — 조카의 달음질 (사도 23,16): 세 갈래 길에서 음모자들을 피해 천인대장에게 달려간다 */
  M.runner = (A) => { const K = kit(A), { W, H, P } = A; let lane = 1, dist = 0, ob = [], sp = 1, hits = 0, inv = 0; const GOAL = 900, LY = [70, 86, 102];
    const mv = (d) => { lane = Math.max(0, Math.min(2, lane + d)); };
    K.btn('▲ 위로', () => mv(-1)); K.btn('▼ 아래로', () => mv(1)); K.tap((pt) => mv(pt.y < LY[lane] - 6 ? -1 : 1));
    K.run((dt) => { const v = 70 + dist / GOAL * 40; dist += v * dt; sp -= dt; if (sp <= 0 && dist < GOAL - 60) { const l = RI(0, 2); ob.push({ x: W + 10, l, k: Math.random() < .7 ? 't_cape' : 'cart' }); if (Math.random() < .35) ob.push({ x: W + 10, l: (l + RI(1, 2)) % 3, k: 't_cape' }); sp = Math.max(.55, 1.2 - dist / GOAL * .5) + R(0, .3); } if (inv > 0) inv -= dt;
      K.bg('city', .15); for (const y of LY) { P('rgba(30,20,10,.28)', 0, y - 7, W, 9); P('rgba(255,240,200,.25)', 0, y + 2, W, 1); }
      for (const o of ob) { o.x -= v * dt; if (!o.hit && inv <= 0 && o.l === lane && Math.abs(o.x - 40) < 9) { o.hit = 1; hits++; inv = 1; A.pop('붙잡힐 뻔!', 'ms', 30, 40); A.buzz(40); } if (o.k === 'cart') { P('#7a5a3a', o.x - 9, LY[o.l] - 9, 18, 7); P('#3a2a1a', o.x - 7, LY[o.l] - 2, 4, 4); P('#3a2a1a', o.x + 3, LY[o.l] - 2, 4, 4); } else K.man('t_cape', o.x, LY[o.l], -1, 1.8); }
      ob = ob.filter((o) => o.x > -20); if (!(inv > 0 && Math.floor(inv * 10) % 2)) K.man('t_boy', 40, LY[lane], 1, 1.8, { walk: 1 });
      if (dist >= GOAL - 40) K.man('t_soldier', W - (dist - GOAL + 40) * .5 - 10, LY[1], -1, 2);
      K.bar(dist / GOAL); A.hud.innerHTML = `<span>남은 거리 <b>${Math.max(0, Math.round((GOAL - dist) / 10))}</b></span><span>붙잡힐 뻔 <b>${hits}</b></span>`;
      if (dist >= GOAL) K.end(1 - hits * .18, ['한 번도 붙잡히지 않고 소식을 전했어요. 바오로의 목숨을 구했어요.', '아슬아슬했지만 천인대장에게 닿았어요.', '여러 번 붙잡힐 뻔했지만 끝내 소식을 전했어요.']);
    }); };

  /* 10. 폭풍 — 물 깊이 재기 (사도 27,28): 추가 바닥에 닿는 순간 눌러 깊이를 잰다 (스무 길 → 열다섯 길) */
  M.sound = (A) => { const K = kit(A), { W, H, P, q } = A; const D = [20, 15, 12, 9]; let r = 0, y = 20, vy = 0, state = 'drop', bot = 0, flash = 0, sc = 0, wait = 0;
    const setR = () => { y = 20; vy = 0; state = 'drop'; bot = 40 + D[r] * 3; flash = 0; };
    const go = () => { if (state !== 'drop' && state !== 'hit') return; const d = Math.abs(y - bot); const s = state === 'hit' ? Math.max(0, 1 - flash * 2.2) : Math.max(0, 1 - d / 14) * .4; sc += s; A.pop(s > .8 ? `딱! ${D[r]}길` : s > .4 ? `${D[r]}길쯤` : '다시 잴게요…', s > .4 ? 'pf' : 'ms', 50, 30); A.tone(300 + s * 400, .1); state = 'pull'; wait = .9; };
    K.btn('✋ 지금! (닿았다)', go); K.tap(go); setR();
    K.run((dt) => { if (state === 'drop') { vy = Math.min(70, vy + dt * 60); y += vy * dt; if (y >= bot) { y = bot; state = 'hit'; flash = 0; } } else if (state === 'hit') { flash += dt; if (flash > .6) { state = 'pull'; wait = .9; A.pop('늦었어요', 'ms', 50, 30); } } else if (state === 'pull') { wait -= dt; y -= dt * 90; if (wait <= 0) { r++; if (r < D.length) setR(); else state = 'end'; } }
      K.bg('storm', .35); const ox = Math.sin(K.tt * 2) * 2; P('#5a3a22', 40 + ox, 22, 70, 8); K.man('t_beard', 92 + ox, 22, 1, 1.7);
      P('rgba(20,40,70,.75)', 0, 30, W, H - 30); for (let i = 0; i < 12; i++) P('rgba(255,255,255,.12)', (i * 31 + K.tt * 20) % W, 32 + (i * 7) % 6, 10, 1);
      P('#3a3020', 0, bot + 2, W, H - bot); for (let i = 0; i < W; i += 7) P('#4a3e2a', i, bot + 2, 4, 2);
      q.strokeStyle = '#d8c8a0'; q.lineWidth = .6; q.beginPath(); q.moveTo(98 + ox, 26); q.lineTo(98, y); q.stroke(); P('#6a6a72', 96, y - 2, 4, 5); if (state === 'hit') { const a = 1 - flash / .6; P(`rgba(255,226,120,${a})`, 90, y + 1, 16, 2); }
      for (let i = 0; i <= 20; i += 5) { const yy = 40 + i * 3; P('rgba(255,255,255,.3)', 150, yy, 6, 1); K.txt(i + '길', 166, yy + 2, 5, '#d8e4ff'); }
      A.hud.innerHTML = `<span>잰 횟수 <b>${Math.min(r + 1, 4)}</b>/4</span><span>${state === 'end' ? '' : '추가 바닥에 닿는 순간!'}</span>`;
      if (state === 'end') K.end(sc / 4, ['깊이를 정확히 재서 닻을 내렸어요. 날이 밝기를 기도해요.', '대충이지만 육지가 가까워졌음을 알았어요.', '파도 속에서도 끝까지 깊이를 쟀어요.']);
    }); };

  /* 11. 로마 — 편지 짝 맞추기: 바오로의 편지와 받는 교회를 짝짓는다 */
  M.letters = (A) => { const K = kit(A), { W, H, P } = A; const PR = [['로마서', '로마'], ['코린토서', '코린토'], ['갈라티아서', '갈라티아'], ['에페소서', '에페소'], ['필리피서', '필리피'], ['콜로새서', '콜로새']]; const cards = shuf(PR.flatMap(([a, b], i) => [{ t: a, i, l: 1 }, { t: b, i, l: 0 }])); cards.forEach((c, k) => { c.x = 14 + (k % 6) * 29; c.y = 22 + Math.floor(k / 6) * 40; c.o = 0; c.m = 0; });
    let open = [], flips = 0, pairs = 0, lock = 0;
    K.tap((pt) => { if (lock > 0) return; const c = cards.find((c) => !c.m && !c.o && pt.x > c.x && pt.x < c.x + 26 && pt.y > c.y && pt.y < c.y + 34); if (!c) return; c.o = 1; open.push(c); A.tone(520, .03); if (open.length === 2) { flips++; const [a, b] = open; if (a.i === b.i) { a.m = b.m = 1; pairs++; open = []; A.pop(`${PR[a.i][0]} → ${PR[a.i][1]} 교회`, 'pf', 50, 20); A.tone(780, .1); } else { lock = .8; } } });
    K.run((dt) => { if (lock > 0) { lock -= dt; if (lock <= 0) { open.forEach((c) => { c.o = 0; }); open = []; } }
      K.bg('rome', .45); for (const c of cards) { const up = c.o || c.m; K.rr(c.x, c.y, 26, 34, 3, up ? (c.l ? '#efe2c4' : '#d8e8f0') : '#6a4a2a', c.m ? '#ffd27a' : '#3a2a1a'); if (up) { K.txt(c.l ? '✉' : '⛪', c.x + 13, c.y + 14, 9, c.l ? '#8a3a2a' : '#2a4a6a'); A.q.font = '700 5.2px sans-serif'; A.q.textAlign = 'center'; A.q.fillStyle = '#2a1a10'; A.q.fillText(c.t, c.x + 13, c.y + 26); A.q.textAlign = 'left'; } else K.txt('✝', c.x + 13, c.y + 21, 8, '#c9a46a'); }
      A.hud.innerHTML = `<span>맞춘 짝 <b>${pairs}</b>/6</span><span>뒤집기 <b>${flips}</b></span>`;
      if (pairs >= 6) K.end(Math.min(1, 9 / flips), ['편지마다 받을 교회를 다 맞췄어요. 사슬에 묶여도 말씀은 묶이지 않아요.', '편지를 모두 제자리로 보냈어요.', '헷갈렸지만 모든 편지가 교회에 닿았어요.']);
    }); };

  /* 12. 리스트라 — 황소를 돌려보내라 (사도 14,13-15): 제단으로 끌려오는 화환 두른 황소를 눌러 돌려보낸다 */
  M.oxen = (A) => { const K = kit(A), { W, H, P } = A; let T = 28, ox = [], sp = .4, back = 0, miss = 0;
    K.tap((pt) => { const o = ox.find((o) => !o.back && Math.abs(pt.x - o.x) < 13 && Math.abs(pt.y - (o.y - 6)) < 12); if (o) { o.back = 1; back++; A.pop('우리도 똑같은 사람입니다!', 'gd', o.x / W * 100, 30); A.tone(560, .06); } });
    K.run((dt) => { T -= dt; sp -= dt; if (sp <= 0 && T > 2) { ox.push({ x: W + 12, y: pick([80, 92, 104]), v: R(18, 26) + (28 - T) * .9 }); sp = Math.max(.6, 1.5 - (28 - T) * .03) + R(0, .4); }
      K.bg('city', .15); P('#c9b48a', 8, 70, 18, 18); P('#e9d8b0', 6, 66, 22, 5); for (let i = 0; i < 4; i++) P(pick(['#ff9a3a', '#ffd27a']), 12 + R(0, 10), 62 - R(0, 6), 2, 3); K.man('paul', 36, 104, 1, 2, { pose: 'arms' }); K.man('barn', 34, 86, 1, 2);
      for (const o of ox) { o.x += (o.back ? 1.6 : -1) * o.v * dt; if (!o.back && o.x < 30) { o.back = 1; miss++; A.pop('제물이 바쳐질 뻔!', 'ms', 20, 40); A.buzz(40); }
        const x = o.x, y = o.y, d = o.back ? 1 : -1; P('#6a4a32', x - 10, y - 12, 20, 9); P('#5a3a22', x + d * 10 - 3, y - 15, 6, 7); P('#e8e0c8', x + d * 12 - 1, y - 17, 2, 3); P('#3a2a1a', x - 8, y - 3, 2, 4); P('#3a2a1a', x + 6, y - 3, 2, 4); P('#3a2a1a', x - 3, y - 3, 2, 4); P('#3a2a1a', x + 2, y - 3, 2, 4); for (let i = 0; i < 4; i++) P(pick(['#e24a6a', '#ffd27a', '#7ac46a']), x - 8 + i * 4, y - 13, 3, 2); }
      ox = ox.filter((o) => o.x < W + 20); K.bar(T / 28);
      A.hud.innerHTML = `<span>돌려보냄 <b>${back}</b></span><span>바쳐질 뻔 <b>${miss}</b></span>`;
      if (T <= 0 && ox.every((o) => o.back || o.x > W)) K.end(back / (back + miss || 1), ['제물 바치기를 모두 막았어요. “하느님께로 돌아오라고 기쁜 소식을 전합니다.”', '거의 다 막았어요. 군중을 겨우 말렸어요.', '군중을 말리기 쉽지 않았지만 끝까지 외쳤어요.']);
    }); };

  /* 13. 데르베 — 왔던 길로 다시 (사도 14,21-22): 지나온 도시를 차례로 찾아가 제자들의 마음을 북돋운다 */
  M.revisit = (A) => { const K = kit(A), { W, H, P, q } = A; const T0 = [{ n: '데르베', x: 160, y: 84 }, { n: '리스트라', x: 118, y: 66 }, { n: '이코니온', x: 86, y: 44 }, { n: '피시디아 안티오키아', x: 40, y: 30 }]; const DIS = [{ n: '타르수스', x: 176, y: 40 }, { n: '페르게', x: 54, y: 92 }]; let k = 1, wrong = 0, cheer = null, cheered = 0, total = 0, T = 0;
    const towns = [...T0, ...DIS];
    K.tap((pt) => { if (cheer) { const d = cheer.d.find((d) => !d.ok && Math.abs(pt.x - d.x) < 10 && pt.y > d.y - 22 && pt.y < d.y + 2); if (d) { d.ok = 1; cheered++; A.tone(600, .05); A.pop('힘내요!', 'gd', d.x / W * 100, 40); } return; } const t = towns.find((t) => Math.hypot(pt.x - t.x, pt.y - t.y) < 12); if (!t) return; if (t === T0[k]) { cheer = { t: 4.5, d: [0, 1, 2, 3].map((i) => ({ x: 40 + i * 36, y: 104, ok: 0, ai: pick(['t_young', 't_woman', 't_old', 't_beard', 't_girl']) })) }; total += 4; } else { wrong++; A.pop(t === T0[k - 1] ? '여기는 지금 있는 곳이에요' : `${t.n}은(는) 아니에요`, 'ms', t.x / W * 100, 30); A.buzz(25); } });
    K.run((dt) => { T += dt; K.bg('road', .25); P('rgba(232,214,170,.85)', 10, 14, 172, 88); q.strokeStyle = 'rgba(122,90,58,.6)'; q.setLineDash([2, 2]); q.beginPath(); T0.forEach((t, i) => (i ? q.lineTo(t.x, t.y) : q.moveTo(t.x, t.y))); q.stroke(); q.setLineDash([]);
      for (const t of towns) { const vis = T0.indexOf(t) >= 0 && T0.indexOf(t) < k; P(vis ? '#c94a3a' : '#7a5a3a', t.x - 3, t.y - 3, 6, 6); K.txt(t.n, t.x, t.y - 5, 5, '#3a2a1a'); }
      const at = T0[k - 1]; K.man('paul', at.x - 4, at.y + 8, -1, 1.3); K.man('barn', at.x + 4, at.y + 8, -1, 1.3);
      if (cheer) { cheer.t -= dt; P('rgba(10,8,14,.7)', 0, 60, W, 52); K.txt(`${T0[k].n} — 제자들의 마음을 북돋우세요 (모두 누르기)`, W / 2, 68, 6, '#ffe2a8'); for (const d of cheer.d) { K.man(d.ai, d.x, d.y, -1, 1.8); K.txt(d.ok ? '♥' : '…', d.x, d.y - 22, 8, d.ok ? '#e26a6a' : '#cfc4ae'); } if (cheer.t <= 0 || cheer.d.every((d) => d.ok)) { cheer = null; k++; } }
      else if (k < T0.length) K.txt(`다음에 찾아갈 곳을 누르세요 (${k}/3)`, W / 2, 110, 6, '#3a2a1a');
      A.hud.innerHTML = `<span>찾아간 도시 <b>${k - 1}</b>/3</span><span>격려 <b>${cheered}</b> · 헤맴 ${wrong}</span>`;
      if (k >= T0.length && !cheer) K.end(cheered / (total || 1) - wrong * .08, ['쫓겨났던 도시들로 다시 가서 모두의 마음을 북돋웠어요.', '길을 조금 헤맸지만 제자들을 다시 만났어요.', '두려운 길이었지만 끝까지 다시 찾아갔어요.']);
    }); };

  /* 14. 안티오키아 — 빛을 전하라 (사도 13,47): 차례로 켜지는 등불을 기억해 같은 순서로 누른다 */
  M.lights = (A) => { const K = kit(A), { W, H, P, q } = A; const LX = [36, 66, 96, 126, 156]; let seq = [], show = 0, si = 0, inp = 0, glow = [0, 0, 0, 0, 0], round = 0, best = 0, state = 'wait', wt = 1, fails = 0;
    const nextRound = () => { round++; seq.push(RI(0, 4)); state = 'show'; si = 0; show = .5; inp = 0; };
    K.tap((pt) => { if (state !== 'in') return; const i = LX.findIndex((x) => Math.abs(pt.x - x) < 14 && pt.y > 40 && pt.y < 100); if (i < 0) return; glow[i] = .35; A.tone(400 + i * 90, .12); if (seq[inp] === i) { inp++; if (inp >= seq.length) { best = round; A.pop(`${round}개 성공!`, 'pf', 50, 25); state = 'wait'; wt = .8; } } else { fails++; A.pop('순서가 달라요', 'ms', 50, 25); A.buzz(40); if (fails >= 2) state = 'end'; else { state = 'show'; si = 0; show = .8; inp = 0; } } });
    K.run((dt) => { for (let i = 0; i < 5; i++) glow[i] = Math.max(0, glow[i] - dt);
      if (state === 'wait') { wt -= dt; if (wt <= 0) { if (round >= 7) state = 'end'; else nextRound(); } }
      else if (state === 'show') { show -= dt; if (show <= 0) { if (si < seq.length) { glow[seq[si]] = .45; A.tone(400 + seq[si] * 90, .12); si++; show = .6; } else state = 'in'; } }
      K.bg('city', .65); for (let i = 0; i < 5; i++) { const x = LX[i], g = glow[i]; if (g > 0) { const gr = q.createRadialGradient(x, 62, 1, x, 62, 26); gr.addColorStop(0, `rgba(255,220,130,${g * 2})`); gr.addColorStop(1, 'rgba(255,220,130,0)'); q.fillStyle = gr; q.fillRect(x - 26, 36, 52, 52); } P('#6a5a3a', x - 1, 70, 2, 26); P('#8a7a5a', x - 6, 94, 12, 3); P(g > 0 ? '#fff0b0' : '#5a4a32', x - 4, 58, 8, 10); P('#3a2a1a', x - 5, 56, 10, 2); }
      K.man('paul', 18, 106, 1, 1.8); K.man('barn', 176, 106, -1, 1.8);
      K.txt(state === 'show' ? '잘 보세요…' : state === 'in' ? '같은 순서로 누르세요' : '', W / 2, 24, 7, '#ffe2a8');
      A.hud.innerHTML = `<span>등불 <b>${seq.length}</b>개</span><span>틀림 <b>${fails}</b>/2</span>`;
      if (state === 'end') K.end(best / 7, ['일곱 개의 빛을 모두 전했어요. 땅 끝까지 빛이 되라는 말씀처럼요.', '여러 등불에 빛을 전했어요.', '빛을 전하는 일은 한 등불부터 시작돼요.']);
    }); };

  /* 15. 귀환 — 믿음의 문 열기 (사도 14,27): 3×3 밀기 퍼즐로 열린 문 그림을 맞춘다 */
  M.door = (A) => { const K = kit(A), { W, H, P } = A; const pic = document.createElement('canvas'); pic.width = 66; pic.height = 66; { const g = pic.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 66); gr.addColorStop(0, '#4a3a5a'); gr.addColorStop(1, '#2a2030'); g.fillStyle = gr; g.fillRect(0, 0, 66, 66); g.fillStyle = '#8a6a4a'; g.fillRect(14, 10, 38, 56); g.fillStyle = '#ffe9b0'; g.beginPath(); g.moveTo(18, 66); g.lineTo(18, 26); g.arc(33, 26, 15, Math.PI, 0); g.lineTo(48, 66); g.fill(); g.fillStyle = '#ffd27a'; g.fillRect(31, 18, 4, 30); g.fillRect(24, 26, 18, 4); g.fillStyle = '#6a4a2a'; g.fillRect(48, 28, 10, 38); g.fillStyle = '#c9a46a'; g.fillRect(50, 46, 2, 3); }
    let b = [0, 1, 2, 3, 4, 5, 6, 7, 8]; const E = 8; const adj = (i) => [i - 3, i + 3, i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1].filter((j) => j >= 0 && j < 9);
    { let e = 8, last = -1; for (let s = 0; s < 40; s++) { const c = adj(e).filter((j) => j !== last); const j = pick(c); [b[e], b[j]] = [b[j], b[e]]; last = e; e = j; } }
    let moves = 0, T = 0, solved = 0; const X0 = 63, Y0 = 18, S = 22;
    K.tap((pt) => { if (solved) return; const c = Math.floor((pt.x - X0) / S), r = Math.floor((pt.y - Y0) / S); if (c < 0 || c > 2 || r < 0 || r > 2) return; const i = r * 3 + c, e = b.indexOf(E); if (adj(e).includes(i)) { [b[e], b[i]] = [b[i], b[e]]; moves++; A.tone(480, .03); if (b.every((v, k) => v === k)) { solved = 1; A.burst(W / 2, 50, '#ffd27a', 20); A.pop('문이 열렸어요!', 'pf', 50, 20); } } });
    K.run((dt) => { T += dt; K.bg('upper', .3); P('rgba(0,0,0,.5)', X0 - 3, Y0 - 3, S * 3 + 6, S * 3 + 6);
      b.forEach((v, k) => { if (v === E && !solved) return; const sx = (v % 3) * 22, sy = Math.floor(v / 3) * 22, x = X0 + (k % 3) * S, y = Y0 + Math.floor(k / 3) * S; A.q.drawImage(pic, sx, sy, 22, 22, x, y, S - (solved ? 0 : 1), S - (solved ? 0 : 1)); });
      A.q.drawImage(pic, 8, 30, 36, 36); K.txt('완성 그림', 26, 26, 5.5, '#ffe2a8'); K.man('paul', 160, 104, -1, 2); K.man('barn', 176, 104, -1, 2);
      A.hud.innerHTML = `<span>움직인 횟수 <b>${moves}</b></span><span>${solved ? '믿음의 문이 열렸어요' : '빈칸 옆 조각을 눌러 옮겨요'}</span>`;
      if (solved && !K.over) K.end(Math.min(1, 40 / Math.max(moves, 20)), ['적은 움직임으로 문을 열었어요. 하느님께서 다른 민족들에게 믿음의 문을 여셨어요.', '문을 열었어요. 함께하신 일을 교회에 보고해요.', '오래 걸렸지만 문은 끝내 열렸어요.']);
    }); };

  window.PaulMinis = M;
})();
/* 새 놀이를 넣을 자리: 각 장의 어느 단계 앞에 넣을지 (verse: 말씀 카드 키 / place: 장면 이름 / idx: 순서). 이야기 데이터(chapters.js)는 그대로 두고 불러올 때 끼워 넣는다. */
window.PAUL_MINI_AT = {
  damascus: { before: { place: '여러 해 뒤' }, step: { play: 'basket', title: '성벽에서 바구니 내리기', desc: '등불이 비추면 멈추고, 어두울 때만 바구니를 내려요.', cite: '사도 9,23-25', bg: 'city' } },
  jerusalem: { before: { verse: 'barnabas' }, step: { play: 'doubt', title: '의심 풀기', desc: '머리 위에 ‘?’가 뜬 제자를 눌러 바르나바의 말을 전해요. 붉어지면 돌아서요.', cite: '사도 9,26-27', bg: 'room' } },
  split: { before: { place: '여러 해 뒤, 로마' }, step: { play: 'split2', title: '두 갈래 길', desc: '바르나바·마르코는 배로(왼쪽), 바오로·실라스는 길로(오른쪽) 보내요.', cite: '사도 15,39-41', bg: 'harbor' } },
  philippi: { before: { verse: 'here' }, step: { play: 'quake', title: '지진의 밤', desc: '땅이 가장 크게 흔들릴 때(금빛 칸) 눌러 사슬을 끊어요.', cite: '사도 16,26', bg: 'prison' } },
  athens: { before: { place: '아레오파고스' }, step: { play: 'altar', title: '알지 못하는 신의 제단', desc: '수많은 제단 가운데 ‘알지 못하는 신에게’라고 새겨진 제단을 찾아 눌러요.', cite: '사도 17,16.23', bg: 'agora' } },
  corinth: { before: { verse: 'tent' }, step: { play: 'stitch', title: '천막 꿰매기', desc: '반짝이는 바늘땀부터 차례로 손가락으로 따라 그어요.', cite: '사도 18,3', bg: 'workshop' } },
  ephesus: { before: { idx: 3 }, step: { play: 'books', title: '마술책 태우기', desc: '보랏빛 마술책만 눌러 불에 넣어요. 흰 말씀 두루마리는 누르지 않아요.', cite: '사도 19,18-20', bg: 'theatre' } },
  miletus: { before: { verse: 'entrust' }, step: { play: 'stack', title: '배에 짐 싣기', desc: '흔들리는 짐이 아래 짐과 겹칠 때 눌러 내려놓아요. 어긋난 만큼 잘려요.', cite: '사도 20,36-38', bg: 'harbor' } },
  caesarea: { before: { place: '카이사리아, 총독 관저' }, step: { play: 'runner', title: '조카의 달음질', desc: '바오로를 죽이려는 음모를 알리러 달려요. 위·아래로 길을 바꿔 피해요.', cite: '사도 23,16-22', bg: 'city' } },
  storm: { before: { verse: 'bread' }, step: { play: 'sound', title: '물 깊이 재기', desc: '줄에 매단 추가 바닥에 닿는 순간 눌러요.', cite: '사도 27,27-29', bg: 'storm' } },
  rome: { before: { verse: 'useful' }, step: { play: 'letters', title: '편지 짝 맞추기', desc: '카드를 두 장씩 뒤집어 편지와 받는 교회를 짝지어요.', cite: '사도 28,30-31', bg: 'rome' } },
  lystra: { before: { verse: 'human' }, step: { play: 'oxen', title: '황소를 돌려보내라', desc: '제단으로 끌려오는 화환 두른 황소를 눌러 돌려보내요.', cite: '사도 14,13-18', bg: 'city' } },
  derbe: { before: { verse: 'many' }, step: { play: 'revisit', title: '왔던 길로 다시', desc: '지나온 도시를 차례로 눌러 찾아가고, 제자들을 모두 눌러 격려해요.', cite: '사도 14,21-22', bg: 'road' } },
  antioch: { before: { verse: 'light' }, step: { play: 'lights', title: '빛을 전하라', desc: '차례로 켜지는 등불을 기억해 같은 순서로 눌러요.', cite: '사도 13,47', bg: 'city' } },
  return: { before: { verse: 'door' }, step: { play: 'door', title: '믿음의 문 열기', desc: '빈칸 옆 조각을 눌러 옮겨 열린 문 그림을 맞춰요.', cite: '사도 14,27', bg: 'upper' } }
};
window.paulMiniInsert = (C, id) => { const m = window.PAUL_MINI_AT[id]; if (!m || !C || !Array.isArray(C.seq) || C.seq.some((s) => s && s.play === m.step.play)) return; const b = m.before; let i = -1;
  if (b.idx != null) i = b.idx; else i = C.seq.findIndex((s) => s && !Array.isArray(s) && ((b.verse && s.verse === b.verse) || (b.place && s.place && String(s.place).indexOf(b.place) === 0)));
  if (i < 0) i = C.seq.length; C.seq.splice(i, 0, Object.assign({}, m.step)); };
