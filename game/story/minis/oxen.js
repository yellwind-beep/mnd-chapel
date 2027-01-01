/* 바오로의 길 새 놀이 '황소를 돌려보내라' (리스트라, 사도 14,13-18) — 이 파일만 고치면 된다(작업 창: game/oxen 브랜치). 공통 도구는 _kit.js(PaulKit).
   세 길로 끌려오는 제물 황소를 제단 앞에서 돌려세운다. 약 1분, 세 구간:
   1) 길목: 그 길을 누르면 맨 앞 황소를 막는다. 금빛 길에 들어왔을 때 누르면 '완벽' — 돌아서며 뒤따르던 황소까지 몰고 간다(연쇄). 일찍 누르면 한 번 멈칫할 뿐.
   2) 화환과 아이: 화환 두른 황소는 먼저 손가락으로 그어 화환을 벗긴다. 아이가 지나가는 길은 누르지 않는다.
   3) 큰 황소: 사제가 끄는 큰 황소를 연타로 멈춰 세운다.
   황소가 제단에 닿을 때마다 제단 불이 커지고, 세 번이면 놀이가 끝난다(이야기는 그대로 이어짐).
   놀이 알맹이는 core(E) 하나. PaulMinis.oxen = 지금 화면(세로, 작은 그림), PaulBig.oxen = 가로 큰 화면+순위(총괄 창이 story.js 의 큰 화면 목록에 'oxen' 을 넣으면 그쪽으로 열린다). */
(function () {
  const M = window.PaulMinis; const { kit, R, pick, img } = window.PaulKit;
  const LY = [53, 79, 105], GX = 38, PZ0 = 42, PZ1 = 70, FAR = 112; /* 길 세 줄의 발 높이 · 막는 자리 · 금빛 길(완벽) · 막을 수 있는 가장 먼 곳 */
  const T1 = 17, T2 = 40; /* 2구간 시작 · 새 황소가 그만 나오는 때(초) */

  /* ---- 황소 그림: 도트로 한 번만 그려 두고 쓴다 (걷는 그림 4장, 털색 3가지, 화환) ---- */
  const SPR = {};
  const COAT = [['#7a4e30', '#935f3c', '#5a3822'], ['#d9cbb4', '#efe5d2', '#a8977c'], ['#4a3a34', '#5f4b43', '#30241f']];
  function oxSpr(coat, fr, gar, flash) {
    const key = coat + '-' + fr + (gar ? 'g' : '') + (flash ? 'f' : ''); if (SPR[key]) return SPR[key];
    const w = 90, h = 66, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), [b, l, d] = COAT[coat];
    const e = (x, y, rx, ry, col) => { g.fillStyle = col; for (let j = -Math.ceil(ry); j <= ry; j++) { const s = Math.sqrt(Math.max(0, 1 - (j / ry) * (j / ry))) * rx; g.fillRect(Math.round(x - s), Math.round(y + j), Math.max(1, Math.round(s * 2)), 1); } };
    const r = (x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); };
    /* 왼쪽을 보고 걷는다 */
    const sw = [[-4, 3], [-1, 1], [4, -3], [1, -1]][fr];
    const leg = (x, k, col) => { r(x + k, 42, 6, 12, col); r(x + k * 2, 52, 5, 9, col); r(x + k * 2 - 1, 60, 6, 4, '#241812'); };
    leg(30, sw[1], d); leg(66, sw[0], d);
    r(79, 24, 3, 20, d); r(80, 42, 4, 8, '#2a1c14'); /* 꼬리 */
    e(56, 33, 25, 14, b); e(36, 30, 15, 16, b); e(50, 25, 22, 6, l); e(35, 18, 11, 6, l); e(58, 44, 18, 4, d);
    leg(36, sw[0], b); leg(71, sw[1], b);
    e(22, 29, 9, 11, b); e(24, 41, 6, 7, d); /* 목 · 목주름 */
    e(14, 27, 9, 9, b); e(8, 33, 7, 6, l); e(5, 34, 4, 4, '#d8a08a'); r(3, 33, 2, 2, '#4a2a22'); r(10, 24, 3, 3, '#140e0a'); r(10, 24, 1, 1, '#ffffff');
    e(23, 22, 5, 3, d); /* 귀 */
    const horn = '#f2ead6'; r(12, 14, 4, 5, horn); r(9, 9, 4, 7, horn); r(8, 5, 3, 6, '#cfc3a6'); r(20, 13, 4, 6, horn); r(23, 8, 4, 7, horn); r(25, 4, 3, 6, '#cfc3a6');
    if (gar) { const F = ['#e8484a', '#ffd84a', '#f59ac0', '#ffffff', '#ff9a3a']; for (let i = 0; i < 11; i++) { const t = i / 10, x = 24 + Math.sin(t * 3.14) * 13, y = 13 + t * 34; e(x, y, 4, 4, i % 2 ? '#4f9a48' : '#6cba5a'); } for (let i = 0; i < 9; i++) { const t = i / 8, x = 25 + Math.sin(t * 3.14) * 13, y = 14 + t * 32; e(x, y, 3, 3, F[i % 5]); r(Math.round(x), Math.round(y), 1, 1, '#7a4a10'); } }
    /* 바깥 테두리 */
    const im = g.getImageData(0, 0, w, h), D = im.data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && D[(y * w + x) * 4 + 3] > 0, out = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) out.push([x, y]);
    if (flash) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,236,170,.35)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }
    g.fillStyle = flash ? '#fff0b0' : '#1c120c'; for (const [x, y] of out) g.fillRect(x, y, 1, 1);
    return (SPR[key] = c);
  }

  /* E: { W, H, P, q, fig(a), pop, burst, drawParts, tone, buzz, sfx, txt, rr, down(fn), move(fn), up(fn), run(fn), hud(html), fin({sc, pts, fires, msgs}), big } */
  function core(E) {
    const { W, H, P, q } = E, FK = E.big ? .72 : 1; /* 큰 화면 그림은 사람이 더 크게 나와 줄인다 */ const S = { t: 0, ph: E.big ? 1 : 0, pts: 0, fire: 0, combo: 0, best: 0, perf: 0, back: 0, chainMax: 0, over: 0 };
    let ox = [], kid = null, kidT = 5, sp = .3, boss = null, ban = null, shk = 0, slow = 0, seed = 0, petals = [], drag = null, hold = 0;
    const cool = [0, 0, 0], arm = [0, 0, 0], lit = [0, 0, 0], floats = [];
    const banner = (a, b, t = 2) => { ban = { a, b, t, T: t }; };
    const say = (s, x, y, col = '#ffe9a8', sz = 7) => { for (let i = floats.length - 1; i >= 0; i--) if (Math.abs(floats[i].y - y) < 13 && Math.abs(floats[i].x - x) < 85) floats.splice(i, 1); /* 글자가 겹치지 않게 앞 글자는 지운다 */ floats.push({ s, x: Math.max(18, Math.min(W - 18, x)), y, col, sz, l: .95 }); };
    const add = (n) => { S.pts = Math.max(0, S.pts + n); };
    const laneOf = (y) => (y < (LY[0] + LY[1]) / 2 - 11 ? 0 : y < (LY[1] + LY[2]) / 2 - 11 ? 1 : 2);
    const head = (l) => ox.filter((o) => o.l === l && !o.back && !o.gone).sort((a, b) => a.x - b.x)[0]; /* 그 길의 맨 앞 황소 (x = 코끝) */
    const turn = (o, k) => { if (Math.random() < .35) (window.PaulSFX && PaulSFX.play('ox', .3)); o.back = 1; o.v = 105; o.gar = 0; S.back++; E.burst(o.x + 10, LY[o.l] - 8, '#ffe2a8', 6 + k * 2); };
    if (E.big) banner('1구간 · 길목을 지켜라', '금빛 길에 들어오면 그 길을 누르기', 2.4);

    const block = (l) => { if (cool[l] > 0) return; arm[l] = .4;
      const o0 = head(l); /* 아이보다 앞서(제단 쪽으로) 지나간 황소는 막아도 된다 — 아이가 붙잡고 있는 황소만 기다리기 */
      if (kid && Math.abs(kid.y - LY[l]) < 13 && !(o0 && o0.x < kid.x - 4)) { cool[l] = .5; S.combo = 0; add(-50); say('아이가 있어요! −50', kid.x, LY[l] - 30, '#ffb09a'); E.sfx.no(); E.buzz(30); return; }
      const o = head(l); if (!o || o.x > FAR) { cool[l] = .35; if (o) say('아직 멀어요', 78, LY[l] - 22, '#e6dcc8', 6); E.tone(240, .05); return; }
      if (o.gar) { cool[l] = .25; say('화환을 그어서 벗겨요', o.x + 18, LY[l] - 24, '#ffc6dc', 6); E.tone(260, .06); return; }
      if (o.x <= PZ1) { /* 완벽 */ S.combo++; S.best = Math.max(S.best, S.combo); S.perf++; const g = 100 + Math.min(S.combo, 10) * 10; add(g); o.chain = 1; turn(o, 2); lit[l] = .5; slow = .09; shk = .25; E.buzz(18);
        E.tone(620 + Math.min(S.combo, 10) * 35, .09); E.tone(930 + Math.min(S.combo, 10) * 45, .15, 'triangle', .05, .07); say(S.combo >= 3 ? `완벽 ${S.combo}연속! +${g}` : `완벽! +${g}`, o.x + 18, LY[l] - 26, '#ffe27a', 8); }
      else if (!o.st) { o.st = 1; o.stop = .55; o.x += 7; add(10); say('멈칫! 더 가까이서', o.x + 16, LY[l] - 24, '#dfe8f0', 6); cool[l] = .3; E.tone(400, .06); }
      else { cool[l] = .4; say('금빛 길에서!', o.x + 16, LY[l] - 24, '#e6dcc8', 6); E.tone(240, .05); } };
    const strip = (o) => { o.gar = 0; add(30); say('화환 벗김 +30', o.x + 16, LY[o.l] - 26, '#ffc6dc', 6.5); E.tone(740, .06); E.tone(880, .08, 'triangle', .04, .05); E.buzz(8);
      for (let i = 0; i < 16; i++) petals.push({ x: o.x + R(6, 16), y: LY[o.l] - R(4, 18), vx: R(-26, 40), vy: R(-46, -8), l: R(.6, 1.1), c: pick(['#e8484a', '#ffd84a', '#f59ac0', '#ffffff', '#6cba5a']) }); };
    const cut = (a, b) => { for (const o of ox) { if (!o.gar || o.back || o.gone || o.x > W - 6) continue; const cx = o.x + 11, cy = LY[o.l] - 11; const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1, k = Math.max(0, Math.min(1, ((cx - a.x) * dx + (cy - a.y) * dy) / L2)); if (Math.abs(a.x + dx * k - cx) < 17 && Math.abs(a.y + dy * k - cy) < 13) strip(o); } };
    const shout = () => { if (!boss || boss.done || boss.wait > 0) return; boss.n++; boss.g = Math.min(1, boss.g + 1 / 26); boss.x = Math.min(W - 34, boss.x + 1.9); boss.hit = .1; shk = Math.max(shk, .12); arm[0] = arm[1] = arm[2] = .3; E.buzz(6); E.tone(300 + boss.g * 420, .05);
      if (boss.n % 6 === 1) say(['멈추시오!', '우리도 사람이오!', '헛된 일을 버리시오!', '하느님께 돌아오시오!'][Math.floor(boss.n / 6) % 4], 96, 50 + (boss.n % 12 > 5 ? 6 : 0), '#ffe9a8', 7.5);
      if (boss.g >= 1) { boss.done = 1; boss.v = 0; slow = .16; shk = .6; const g = 300 + Math.max(0, Math.round((boss.x - GX) * 2)); add(g); S.back++; say(`돌아섰다! +${g}`, 96, 44, '#ffe27a', 10); E.burst(boss.x + 12, 66, '#ffe2a8', 26); E.sfx.ok(); E.buzz(60); } };

    E.down((pt) => { if (S.over) return; if (S.ph === 0) { S.ph = 1; hold = .25; banner('1구간 · 길목을 지켜라', '금빛 길에 들어오면 그 길을 누르기', 2.2); E.tone(520, .08); return; } if (hold > 0) return;
      if (boss) { shout(); return; } const l = laneOf(pt.y), o = head(l);
      drag = { a: pt, l, d: 0, wait: !!(o && o.gar && o.x < W - 6) }; if (!drag.wait) block(l); });
    E.move((pt) => { if (!drag || S.over || boss) return; drag.d += Math.hypot(pt.x - drag.a.x, pt.y - drag.a.y); if (drag.d > 5) cut(drag.a, pt); drag.a = pt; });
    E.up(() => { if (drag && drag.wait && drag.d <= 5 && !S.over && !boss) block(drag.l); drag = null; });

    const spawn = () => { const p2 = S.t >= T1, free = [0, 1, 2].filter((l) => !ox.some((o) => o.l === l && !o.back && !o.gone && o.x > W - 40)); if (!free.length) { sp = .3; return; }
      /* 동시에 여러 길: 시간이 갈수록 두 길·세 길 동시 돌진이 잦아진다 */
      const multi = S.t < 4 ? 1 : Math.random() < Math.min(.75, .3 + S.t * .012) ? (p2 && free.length === 3 && S.fire < 2 && Math.random() < .35 ? 3 : 2) : 1;
      const ls = shufL(free).slice(0, multi); if (multi >= 3) { say('세 길 동시 돌진!', W / 2 + 20, 24, '#ffb07a', 8); E.tone(180, .2, 'sawtooth', .05); E.buzz(25); } else if (multi === 2 && Math.random() < .3) say('두 길에서 와요!', W / 2 + 20, 24, '#ffd0a0', 7);
      const base = (34 + Math.min(28, S.t * .7)) * (S.fire >= 2 ? .88 : 1); /* 두 번 뚫리면 조금 느리게 — 처음 하는 사람도 끝까지 */
      ls.forEach((l, j) => { const n = S.t < 6 ? 1 : multi >= 2 ? pick([1, 1, 2]) : p2 ? pick([1, 2, 2, 3]) : pick([1, 2, 2]), rush = S.t > 8 && S.fire < 2 && Math.random() < Math.min(.3, .08 + S.t * .005) * (S.fire ? .5 : 1), v = (base + R(-3, 3)) * (rush ? 1.6 : 1), g0 = p2 && j === 0 && !rush && (S.t < T1 + 3 || Math.random() < .42);
        for (let i = 0; i < n; i++) ox.push({ l, x: W + 4 + i * 27 + j * R(0, 14), v0: v, v, c: (seed++) % 3, gar: g0 && i === 0 ? 1 : 0, ph: R(0, 4), st: 0, stop: 0, rush: rush ? 1 : 0 });
        if (rush) say('성난 황소!', W - 30, LY[l] - 24, '#ff9a7a', 6.5); });
      sp = Math.max(.85, (p2 ? 1.9 : 2.1) - S.t * .03) + multi * .35 + R(0, .3); };
    const shufL = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const reach = () => { S.fire++; S.combo = 0; shk = .7; E.buzz(60); E.sfx.no(); say(['제단 불이 커졌어요!', '한 번만 더 닿으면 끝!', '제물이…'][S.fire - 1] || '', 58, 26, '#ff9a7a', 8);
      /* 뚫리면 잠깐 숨 고르기: 오던 황소가 멈칫하고 다음 황소는 조금 늦게 — 잘하는 사람은 뚫리지 않으니 그대로 */
      if (S.fire < 3 && !boss) { for (const o of ox) if (!o.back && !o.gone) o.stop = Math.max(o.stop, .8); sp = Math.max(sp, 2.2); if (S.fire === 1) say('금빛 길에 들어오면 눌러요', W / 2 + 20, 40, '#ffe9a8', 6); } };
    const finish = (lost) => { if (S.over) return; S.over = 1; const bonus = lost ? 0 : (3 - S.fire) * 100; add(bonus);
      const rate = S.perf / Math.max(1, S.back + S.fire), sc = lost ? .4 : S.fire === 0 ? (rate >= .3 ? 1 : .88) : S.fire === 1 ? .78 : .62;
      E.fin({ sc, pts: S.pts, fires: S.fire, msgs: [`${S.pts}점 · 황소를 모두 돌려보냈어요. 사도들은 군중이 제물을 바치지 못하게 가까스로 말렸어요. (사도 14,18 참조)`, `${S.pts}점 · 몇 번 뚫렸지만 가까스로 군중을 말렸어요. (사도 14,18 참조)`, `${S.pts}점 · 군중을 말리기는 쉽지 않았어요. 그래도 사도들은 끝까지 외쳤어요.`] }); };
    window.__oxen = () => ({ S: Object.assign({}, S), ox: ox.map((o) => ({ l: o.l, x: o.x, gar: o.gar, back: !!o.back, gone: !!o.gone })), kid: kid && { x: kid.x, y: kid.y }, boss: boss && { x: boss.x, g: boss.g, done: boss.done, wait: boss.wait }, LY, PZ0, PZ1, W, H });

    const drawOx = (o, x, y, sc, tt, dir) => { const moving = !(o.stop > 0), fr = moving ? Math.floor(tt * (o.back ? 14 : 7) + o.ph) % 4 : 1, hot = !o.back && !o.big && !o.gar && !o.gone && o.x <= PZ1 && o.x >= GX, s = oxSpr(o.c, fr, o.gar, hot || (o.hit > 0)), k = sc / 3; q.fillStyle = 'rgba(30,16,8,.3)'; q.beginPath(); q.ellipse(x + 16 * sc, y - .2, 14 * sc, 1.8 * sc, 0, 0, 7); q.fill();
      { const im = window.PaulKit && PaulKit.img('../spr/mg/' + (o.gar ? 'ox_garland' : 'ox') + '.png'); /* 도트 황소 그림(Retro Diffusion) — 없으면 아래 그리던 그림 */
        if (im) { const w0 = 34 * sc, h0 = w0 * im.height / im.width, ph2 = tt * (o.back ? 14 : 7) + o.ph, bb = moving ? -Math.abs(Math.sin(ph2 * 1.6)) * .9 * sc : 0; q.save(); q.imageSmoothingEnabled = false;
          let f = o.c === 1 ? 'sepia(.85) saturate(1.6) brightness(.72)' : o.c === 2 ? 'grayscale(.5) sepia(.3) brightness(.62)' : ''; if (hot || o.hit > 0) f += ' brightness(1.45)'; if (f) q.filter = f.trim();
          if (dir > 0) { q.translate(x + w0, y - h0 + bb); q.scale(-1, 1); } else q.translate(x, y - h0 + bb); if (moving) q.rotate(Math.sin(ph2 * 1.6) * .025); q.drawImage(im, 0, 0, w0, h0); q.restore(); return; } }
      q.save(); q.imageSmoothingEnabled = false; const bob = moving && fr % 2 ? -.4 : 0; if (dir > 0) { q.translate(x + 30 * sc, y - 21.3 * sc + bob); q.scale(-1, 1); } else q.translate(x, y - 21.3 * sc + bob); q.drawImage(s, 0, 0, 90 * k, 66 * k); q.restore(); };

    E.run((dt0, tt) => { let dt = S.ph === 0 || S.over ? 0 : dt0; if (slow > 0) { slow -= dt0; dt *= .12; } if (hold > 0) hold -= dt0;
      for (let i = 0; i < 3; i++) { cool[i] -= dt; arm[i] -= dt0; lit[i] -= dt0; } if (shk > 0) shk -= dt0;
      if (dt > 0) { S.t += dt;
        if (S.t >= T1 && S.ph === 1) { S.ph = 2; sp = Math.max(sp, 1.4); banner('2구간 · 화환과 아이', '화환은 그어서 벗기기 · 아이가 있으면 기다리기', 2.6); E.tone(660, .1); E.tone(880, .14, 'triangle', .05, .1); }
        if (S.t < T2) { sp -= dt; if (sp <= 0) spawn(); }
        else if (!boss && !kid && ox.every((o) => o.back || o.gone)) { S.ph = 3; drag = null; boss = { x: W + 8, v: 15, g: 0, n: 0, wait: 1.3, done: 0, big: 1, c: 1, gar: 1, ph: 0, hit: 0 }; banner('3구간 · 사제의 큰 황소', '화면을 빠르게 눌러 외치세요!', 2.4); E.tone(150, .3, 'sawtooth'); E.tone(120, .4, 'sawtooth', .04, .25); }
        /* 아이: 2구간에 길을 가로질러 지나간다. 아이 앞의 황소는 멈춰 준다 */
        if (S.ph === 2 && !kid) { kidT -= dt; if (kidT <= 0 && S.t < T2 - 3) { const dn = Math.random() < .5; kid = { x: R(74, 96), y: dn ? 30 : H + 12, d: dn ? 1 : -1, ai: pick(['t_boy', 't_girl']) }; kidT = R(6, 8); say('아이가 지나가요', kid.x, dn ? 40 : 96, '#c8f0ff', 6.5); } }
        if (kid) { kid.y += kid.d * 27 * dt; if (kid.y < 28 || kid.y > H + 14) kid = null; }
        for (const o of ox) { if (o.gone) { o.x -= 60 * dt; continue; } if (o.back) { o.x += o.v * dt; continue; }
          if (o.stop > 0) { o.stop -= dt; continue; } const byKid = kid && Math.abs(kid.y - LY[o.l]) < 15 && o.x > kid.x - 4 && o.x < kid.x + 14; if (byKid) continue;
          const f = ox.find((p) => p !== o && p.l === o.l && !p.back && !p.gone && p.x < o.x && o.x - p.x < 25); if (f) continue; o.x -= o.v * dt;
          if (o.x < GX - 4) { o.gone = 1; reach(); } }
        /* 연쇄: 돌아선 황소가 뒤따르던 황소를 몰고 간다 */
        for (const a of ox) if (a.back && a.chain) for (const b of ox) if (b !== a && b.l === a.l && !b.back && !b.gone && b.x < a.x + 24 && b.x > a.x - 4) { b.chain = a.chain + 1; turn(b, b.chain); const g = 60 * b.chain; add(g); S.chainMax = Math.max(S.chainMax, b.chain); shk = .3; say(`${b.chain}마리 연쇄! +${g}`, b.x + 14, LY[b.l] - 27, '#ffb84a', 8.5); E.tone(520 + b.chain * 160, .1); E.tone(780 + b.chain * 160, .14, 'triangle', .05, .06); E.buzz(20); }
        ox = ox.filter((o) => o.x < W + 90 && o.x > -40);
        if (boss) { if (boss.wait > 0) { boss.wait -= dt; boss.x -= 26 * dt; } else if (!boss.done) { boss.x -= (boss.v + boss.g * 5) * dt; if (boss.x < GX + 2) { boss.done = 2; reach(); finish(S.fire >= 3); } } else { boss.x += (boss.v = Math.min(80, boss.v + 90 * dt)) * dt; if (boss.x > W + 12) finish(false); } boss.hit -= dt; }
        if (S.fire >= 3 && !S.over) finish(true); }

      /* ---- 그리기 ---- */
      q.save(); if (shk > 0) q.translate((Math.random() - .5) * shk * 5, (Math.random() - .5) * shk * 3);
      const bg = img('../bg/city.png'); if (bg) { q.imageSmoothingEnabled = false; q.drawImage(bg, 0, 0, bg.naturalWidth, bg.naturalHeight * .62, 0, 0, W, 34); } else P('#caa877', 0, 0, W, 34);
      { const g = q.createLinearGradient(0, 0, 0, 34); g.addColorStop(0, 'rgba(255,180,90,.10)'); g.addColorStop(1, 'rgba(70,36,14,.32)'); q.fillStyle = g; q.fillRect(0, 0, W, 34); }
      /* 돌길 세 줄 */
      P('#8a6f52', 0, 30, W, H - 30);
      for (let l = 0; l < 3; l++) { const y0 = LY[l] - 19, y1 = LY[l] + 4; P('#b89a74', 0, y0, W, 23);
        for (let r = 0; r < 4; r++) for (let x = (r % 2) * 7 - 7; x < W; x += 14) { const v = (x * 7 + r * 13 + l * 5) % 5; q.fillStyle = ['#c6a983', '#bea078', '#b39570', '#c9ad88', '#b89b74'][v]; q.fillRect(x + .5, y0 + r * 5.8 + .5, 13, 4.9); q.fillStyle = 'rgba(255,240,210,.16)'; q.fillRect(x + .5, y0 + r * 5.8 + .5, 13, .6); }
        { const g = q.createLinearGradient(0, y0, 0, y0 + 8); g.addColorStop(0, 'rgba(60,36,18,.35)'); g.addColorStop(1, 'rgba(60,36,18,0)'); q.fillStyle = g; q.fillRect(0, y0, W, 8); } /* 위 연석이 드리운 그늘 */
        const o = head(l), inZ = !boss && o && !o.gar && o.x <= PZ1, a = lit[l] > 0 ? .9 : inZ ? .6 + .25 * Math.sin(tt * 22) : .32;
        if (!boss) { const zw = PZ1 - PZ0, g = q.createLinearGradient(PZ0, 0, PZ1, 0); g.addColorStop(0, `rgba(255,214,110,${a * .35})`); g.addColorStop(.5, `rgba(255,206,84,${a * .8})`); g.addColorStop(1, `rgba(255,214,110,${a * .35})`); q.fillStyle = g; q.fillRect(PZ0, y0, zw, 23);
          q.fillStyle = `rgba(255,246,200,${Math.min(1, a + .2)})`; q.fillRect(PZ0, y0, .7, 23); q.fillRect(PZ1 - .7, y0, .7, 23);
          q.fillStyle = `rgba(255,250,225,${a * .55})`; for (let k = 0; k < 3; k++) { const cx = PZ1 - 6 - ((tt * 14 + k * 9) % 27), cy = LY[l] - 7.5; q.beginPath(); q.moveTo(cx + 3, cy - 3.5); q.lineTo(cx, cy); q.lineTo(cx + 3, cy + 3.5); q.lineTo(cx + 4.4, cy + 3.5); q.lineTo(cx + 1.4, cy); q.lineTo(cx + 4.4, cy - 3.5); q.fill(); } }
        /* 연석: 밝은 윗면 + 어두운 앞면 */
        P('#d8c29a', 0, y1 - .2, W, 1.2); P('#8e7052', 0, y1 + 1, W, 2.2); q.fillStyle = 'rgba(40,24,12,.35)'; for (let x = 6; x < W; x += 18) q.fillRect(x, y1 + 1, .5, 2.2); }
      /* 저녁 햇살(왼쪽 위에서) */
      { const g = q.createLinearGradient(0, 30, W, H); g.addColorStop(0, 'rgba(255,190,110,.10)'); g.addColorStop(1, 'rgba(40,20,30,.16)'); q.fillStyle = g; q.fillRect(0, 30, W, H - 30); }
      /* 제단: 닿을 때마다 불이 커진다 */
      { q.fillStyle = 'rgba(30,18,10,.35)'; q.fillRect(1, 104, 30, 3); P('#bfae8c', -1, 100, 31, 5); P('#d6c7a6', -1, 100, 31, 1); P('#cbbb98', 2, 62, 23, 38); { const g = q.createLinearGradient(2, 0, 25, 0); g.addColorStop(0, 'rgba(255,250,235,.35)'); g.addColorStop(.6, 'rgba(255,250,235,0)'); g.addColorStop(1, 'rgba(60,40,20,.25)'); q.fillStyle = g; q.fillRect(2, 62, 23, 38); } P('#e9dfc6', 0, 57, 27, 5.5); P('#fff6e0', 0, 57, 27, 1); P('#a8977a', 0, 62, 27, 1.2); P('#b3a282', 4, 66, 19, .8); P('#b3a282', 4, 95, 19, .8); q.strokeStyle = '#5f8a44'; q.lineWidth = 1.4; q.beginPath(); q.moveTo(3, 66); q.quadraticCurveTo(13.5, 74, 24, 66); q.stroke(); for (let i = 0; i < 5; i++) { const t = (i + .5) / 5, fx = 3 + 21 * t, fy = 66 + Math.sin(t * 3.14) * 4; P(['#e8484a', '#ffd84a', '#f59ac0', '#ffffff', '#ff9a3a'][i], fx - .8, fy - .8, 1.6, 1.6); } for (let i = 0; i < 3; i++) { const on = i < S.fire; q.fillStyle = on ? '#2a140c' : '#9e8e72'; q.beginPath(); q.arc(7.5 + i * 6, 84, 2.4, 0, 7); q.fill(); if (on) { q.fillStyle = '#ff7a3a'; q.beginPath(); q.arc(7.5 + i * 6, 84, 1.5, 0, 7); q.fill(); } } P('#7a5a2c', 5, 52, 17, 5); P('#b8863e', 5, 52, 17, 1.4); P('#5a3e1c', 7, 56.5, 13, 1); }
      { const n = 1 + S.fire, hh = 5 + S.fire * 7; for (let i = 0; i < 4 + n * 3; i++) { const fx = 13 + Math.sin(i * 2.4 + tt * 5) * (3 + n * 2), f = (i * .37 + tt * 1.6) % 1; q.fillStyle = ['rgba(255,236,170,.95)', 'rgba(255,170,60,.85)', 'rgba(232,96,40,.6)'][Math.floor(f * 3)]; q.beginPath(); q.ellipse(fx + 1.5, 53 - f * hh, (2.4 - f * 1.4) * (1 + S.fire * .15), 2.8 - f * 1.2, 0, 0, 7); q.fill(); } const gl = q.createRadialGradient(13, 52, 1, 13, 52, 16 + S.fire * 10); gl.addColorStop(0, `rgba(255,170,70,${.3 + S.fire * .12})`); gl.addColorStop(1, 'rgba(255,150,50,0)'); q.fillStyle = gl; q.fillRect(-10, 10, 70, 90); }
      /* 사람과 황소: 뒤쪽 길부터 */
      const G3 = [{ ai: 'barn' }, { ai: 'paul' }, { ai: 't_young', c: '#4a7a8a' }];
      for (let l = 0; l < 3; l++) { E.fig({ x: GX - 5, y: LY[l] + 1, tx: GX - 5, dir: 1, ai: G3[l].ai, c: G3[l].c, sc: 2.1 * FK, pose: arm[l] > 0 ? 'arms' : null }, tt);
        for (const o of ox.filter((o) => o.l === l).sort((a, b) => b.x - a.x)) { if (o.rush && !o.back && !o.gone) { for (let k = 0; k < 4; k++) { const f = (tt * 3 + k * .25 + o.ph) % 1; q.fillStyle = `rgba(214,190,150,${.5 * (1 - f)})`; q.beginPath(); q.ellipse(o.x + 26 + f * 14, LY[l] - 1 - f * 4, 2 + f * 3, 1.4 + f * 2, 0, 0, 7); q.fill(); } q.fillStyle = 'rgba(255,80,40,.18)'; q.beginPath(); q.ellipse(o.x + 15, LY[l] - 9, 17, 10, 0, 0, 7); q.fill(); } drawOx(o, o.x, LY[l] + 2, 1, tt, o.back ? 1 : -1); if (o.stop > 0) E.txt('!', o.x + 6, LY[l] - 22, 9, '#fff4c0');
          if (o.gar && !o.back && o.x < W - 24) { const k = (tt * 1.4) % 1; q.strokeStyle = `rgba(255,255,255,${.9 - k * .6})`; q.lineWidth = 1.2; q.beginPath(); q.moveTo(o.x + 4, LY[l] - 22 + 2); q.lineTo(o.x + 4 + 16 * k, LY[l] - 20 + 18 * k); q.stroke(); } }
        if (boss && l === 1) { drawOx(boss, boss.x, 100, 2.1, tt, boss.done === 1 ? 1 : -1); E.fig({ x: boss.x + (boss.done === 1 ? -4 : 70), y: 100, tx: boss.x, dir: boss.done === 1 ? 1 : -1, ai: 'priest', sc: 2.6 * FK, walk: 1 }, tt); }
        if (kid && Math.abs(kid.y - LY[l]) <= 13) E.fig({ x: kid.x, y: kid.y, tx: kid.x, dir: 1, ai: kid.ai, c: '#5a9ab0', sc: 1.7 * FK, walk: 1, mark: 1, markC: '#9fe4ff' }, tt); }
      if (kid && LY.every((y) => Math.abs(kid.y - y) > 13)) E.fig({ x: kid.x, y: kid.y, tx: kid.x, dir: 1, ai: kid.ai, c: '#5a9ab0', sc: 1.7 * FK, walk: 1 }, tt);
      for (const p of petals) { p.l -= dt0; p.x += p.vx * dt0; p.y += p.vy * dt0; p.vy += 90 * dt0; if (p.l > 0) P(p.c, p.x, p.y, 2, 2); } petals = petals.filter((p) => p.l > 0);
      E.drawParts(dt0); q.restore();
      for (const f of floats) { f.l -= dt0; f.y -= 9 * dt0; q.globalAlpha = Math.max(0, Math.min(1, f.l * 3)); { q.font = `700 ${f.sz}px sans-serif`; const tw = q.measureText(f.s).width + 8; E.rr(f.x - tw / 2, f.y - f.sz * .95, tw, f.sz * 1.35, f.sz * .67, 'rgba(20,12,8,.55)'); } E.txt(f.s, f.x, f.y, f.sz, f.col); q.globalAlpha = 1; } for (let i = floats.length - 1; i >= 0; i--) if (floats[i].l <= 0) floats.splice(i, 1);
      const prog = boss ? .8 + .2 * (boss.done ? 1 : boss.g) : Math.min(.8, S.t / T2 * .8);
      if (!E.big) { P('rgba(10,20,30,.7)', 6, 3, W - 12, 4); P('#e2b65c', 7, 4, (W - 14) * prog, 2); }
      if (boss && !boss.done && boss.wait <= 0) { E.rr(50, 14, 92, 9, 3, 'rgba(20,12,10,.8)', '#ffe2a8'); P('#e8703a', 52, 16, 88 * boss.g, 5); E.txt('외침', 96, 21.2, 6); if (Math.floor(tt * 5) % 2) E.txt('빠르게 누르기!', 96, 32, 7, '#ffe27a'); }
      if (ban) { ban.t -= dt0; const a = Math.min(1, ban.t * 3, (ban.T - ban.t) * 6); q.globalAlpha = Math.max(0, a); { const g = q.createLinearGradient(0, 40, 0, 70); g.addColorStop(0, 'rgba(34,20,12,.92)'); g.addColorStop(1, 'rgba(18,10,6,.92)'); E.rr(18, 40, W - 36, 30, 6, g, 'rgba(226,182,92,.85)'); E.rr(20.5, 42.5, W - 41, 25, 4.5, null, 'rgba(226,182,92,.3)'); P('rgba(226,182,92,.55)', W / 2 - 18, 56.5, 36, .5); } E.txt(ban.a, W / 2, 53, 9.5, '#ffe2a8'); E.txt(ban.b, W / 2, 64.5, 6.8, '#f4ead8'); q.globalAlpha = 1; if (ban.t <= 0) ban = null; }
      if (S.ph === 0) { q.fillStyle = 'rgba(16,10,8,.72)'; q.fillRect(0, 0, W, H); E.txt('황소를 제단 앞에서 돌려세우세요', W / 2, 24, 9.5, '#ffe2a8');
        const y = 58, k = (tt * .45) % 1, x = 150 - k * 96, z = x <= 78; P('#ad9069', 34, y - 19, 126, 23); P(z ? 'rgba(255,214,90,.95)' : 'rgba(255,206,84,.6)', 46, y - 19, 32, 23); drawOx({ c: 0, ph: 0, x: 200, stop: 0, hit: z ? 1 : 0 }, x, y + 2, 1, tt, -1); if (z) E.txt('지금!', 62, y - 22, 9, '#ffe27a');
        E.txt('금빛 길에 들어왔을 때 그 길을 누르면', W / 2, 76, 7.5); E.txt('뒤따르던 황소까지 함께 돌아가요', W / 2, 86, 7.5); if (Math.floor(tt * 2) % 2 === 0 || tt < 1) E.txt('▶ 화면을 누르면 시작', W / 2, 102, 8.5, '#ffe27a'); }
      E.hud(S, prog, boss);
    });
  }

  /* 지금 화면(세로에서 바로 하는 작은 그림) */
  M.oxen = (A) => { const K = kit(A), { cv } = A; cv.style.touchAction = 'none'; let bestK = 0; const BK = 'paul-oxen-best'; try { bestK = +localStorage.getItem(BK) || 0; } catch (e) {}
    core({ W: A.W, H: A.H, P: A.P, q: A.q, fig: A.fig, pop: A.pop, burst: A.burst, drawParts: () => {}, tone: A.tone, buzz: A.buzz, sfx: A.sfx, txt: K.txt, rr: K.rr, big: false,
      down: (fn) => K.tap(fn), move: (fn) => cv.addEventListener('pointermove', (e) => { if (!K.over) fn(K.lp(e)); }), up: (fn) => { for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) cv.addEventListener(ev, fn); },
      run: K.run, hud: (S) => { A.hud.innerHTML = `<span><b>${S.pts}</b>점${S.combo >= 2 ? ` · 완벽 ${S.combo}연속` : ''}</span><span>제단 불 <b>${S.fire}</b>/3</span>`; },
      fin: ({ sc, pts, msgs }) => { const nb = pts > bestK; if (nb) try { localStorage.setItem(BK, String(pts)); } catch (e) {} const tail = !bestK && !nb ? '' : nb ? ' 내 최고 기록이에요!' : ` 내 최고 기록은 ${bestK}점이에요.`; K.end(sc, msgs.map((m) => m + tail)); } });
  };

  /* 가로 큰 화면 + 이번 달 순위: story.js 큰 화면 틀(X)에 얹는다. 총괄 창이 목록에 'oxen' 을 넣으면 쓰인다 */
  window.PaulBig = window.PaulBig || {};
  window.PaulBig.oxen = (X) => { if (window.PaulKit) ['ox', 'ox_garland'].forEach((n) => PaulKit.img('../spr/mg/' + n + '.png')); const live = () => !(X.RDY || X.cdT > 0 || X.over); let last = null;
    const txt = (s, x, y, sz = 7, col = '#fff4e0') => { const q = X.q; q.font = `700 ${sz}px sans-serif`; q.textAlign = 'center'; q.fillStyle = 'rgba(0,0,0,.65)'; q.fillText(s, x + .6, y + .6); q.fillStyle = col; q.fillText(s, x, y); q.textAlign = 'left'; };
    X.hudFS = () => (last ? { l: ['', '1구간 · 길목', '2구간 · 화환과 아이', '3구간 · 큰 황소'][last.S.ph] || '', r: `${last.S.pts}점 · 제단 불 ${last.S.fire}/3`, p: last.p } : null);
    core({ W: X.W, H: X.H, P: X.P, q: X.q, fig: X.fig, pop: X.pop, burst: X.burst, drawParts: X.drawParts, tone: X.tone, buzz: X.buzz, sfx: X.sfx, txt, rr: (x, y, w, h, r, f, s) => { X.rrW(x, y, w, h, r); if (f) { X.q.fillStyle = f; X.q.fill(); } if (s) { X.q.strokeStyle = s; X.q.lineWidth = .8; X.q.stroke(); } }, big: true,
      down: (fn) => X.cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (live()) fn(X.lp(e)); }), move: (fn) => X.cv.addEventListener('pointermove', (e) => { if (live()) fn(X.lp(e)); }), up: (fn) => { for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) X.cv.addEventListener(ev, fn); },
      run: X.loopW, hud: (S, p) => { last = { S, p }; if (!X.FS) X.hud.innerHTML = `<span><b>${S.pts}</b>점</span><span>제단 불 <b>${S.fire}</b>/3</span>`; },
      fin: ({ pts, fires, msgs }) => { X.miss = fires; X.rankLater(X.playT, fires, pts); X.end(msgs); } });
  };
  window.PAUL_MINI_AT.lystra = { before: { verse: 'human' }, step: { play: 'oxen', title: '황소를 돌려보내라', desc: '황소가 금빛 길에 들어오면 그 길을 눌러 돌려세워요. 화환은 그어서 벗기고, 아이가 있으면 기다려요.', cite: '사도 14,13-18', bg: 'city' } };
})();

/* ── 놀이 정보 (공통 파일이 이것을 읽어 씀: 앨범 이름·태그·썸네일, 명예의 전당, 순위, 음악·효과음, 가로 화면) ──
   name: 이름(명예의 전당·관리자)  alias: 이야기 제목이 없을 때 앨범 이름  rank: 순위 서버 이름(영문자만, 기본=놀이 이름, 0이면 순위 없음)
   kind: '점수'(높을수록 위, 기본) / '시간'(빠를수록 위)  land: 가로 큰 화면  side: 큰 화면 양옆 버튼 안내  music·sfx: 시작할 때 음악·효과음
   thumb: 앨범 그림(bg/<thumb>.png)  screen·t: 앨범 태그·걸리는 시간  order: 명예의 전당 순서  fame: 명예의 전당 줄을 직접 줄 때
   새 순위 놀이는 순위 서버(Apps Script)의 점수게임_·최소초·최대점에도 총괄 창이 한 줄 넣어야 기록이 올라가요. */
(window.PAUL_MINI_META = window.PAUL_MINI_META || {}).oxen = {"name": "황소를 돌려보내라", "land": 1, "music": "town", "sfx": "crowd", "thumb": "th_oxen", "screen": "가로 화면", "t": "약 1분", "order": 6};
