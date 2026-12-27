/* 바오로의 길 큰 화면 놀이 'revisit' — 왔던 길로 다시 (사도 14,21-23). 이 파일만 고치면 된다(작업 창: game/revisit 브랜치).
   크로시 로드식: 세로 큰 화면, 누르면 한 칸 앞으로, 옆으로 밀거나 화면 왼쪽·오른쪽을 누르면 옆으로.
   데르베 → 리스트라 → 이코니온 → 피시디아 안티오키아. 길에는 수레·말 탄 사람·강도·로마 군단 행렬, 강은 통나무를 밟고 건넌다.
   도시마다 기다리는 제자들에게 다가가 마음을 북돋우고(사도 14,22), 안티오키아에서는 원로를 세운다(14,23). 화면이 천천히 앞으로 밀려 오니 머뭇거리면 뒤처진다.
   점수 = 나아간 거리 + 격려한 제자 + 두루마리 + 빠르기 − 부딪힘. 이번 달 순위 'revisit'. 음악 'road'(직접 만든 곡). */
(function () {
  window.PaulBig = window.PaulBig || {};
  window.PAUL_MINI_AT = window.PAUL_MINI_AT || {};
  window.PAUL_MINI_AT.derbe = { before: { verse: 'many' }, step: { play: 'revisit', title: '왔던 길로 다시', desc: '누르면 한 칸 앞으로, 옆으로 밀면 옆으로. 수레와 강도를 피하고 통나무를 밟아 강을 건너, 도시마다 제자들을 만나 격려해요.', cite: '사도 14,21-23', bg: 'road' } };
  window.PaulBig.revisit = (X) => {
    const W = 128, Z = 192 / W, COLS = 9, CW = W / COLS, LH = 12; let H = 112 / Z, CH = 112;
    const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = (a) => a[Math.floor(Math.random() * a.length)];
    let state = 'ready', full = false, cd = 0, PT = 0, intro = 0;
    const setFull = (on) => { full = on; X.$('ovl').classList.toggle('stfs', on); X.box.classList.toggle('stfs', on); const vw = Math.max(320, innerWidth), vh = Math.max(480, innerHeight); CH = on ? Math.round(Math.min(470, Math.max(260, 192 * vh / vw))) : 112; H = CH / Z; X.cv.height = CH * X.MS; X.q.imageSmoothingEnabled = false; };
    addEventListener('resize', function rs() { if (X.done) { removeEventListener('resize', rs); return; } if (full) setFull(true); });

    /* ---------- 길 만들기: 줄(lane) 하나 = 한 칸 높이. 0번이 출발, 위로 갈수록 번호가 커진다 ---------- */
    const TOWNS = [{ n: '데르베', at: 0 }, { n: '리스트라', at: 52 }, { n: '이코니온', at: 112 }, { n: '피시디아 안티오키아', at: 178 }];
    const END = 182, lanes = []; /* 마지막 도시(178)의 다섯째 줄에 닿으면 끝 */
    let safeCol = 4;
    const mkGrass = (i, d) => { const L = { t: 'grass', i, trees: new Set(), scroll: -1 }; const nT = ri(0, 2 + Math.round(d * 2)); for (let k = 0; k < nT; k++) { const c = ri(0, COLS - 1); if (Math.abs(c - safeCol) > 0) L.trees.add(c); } if (Math.random() < .28) { let c = ri(0, COLS - 1); if (!L.trees.has(c)) L.scroll = c; } safeCol = Math.max(0, Math.min(COLS - 1, safeCol + ri(-1, 1))); L.trees.delete(safeCol); return L; };
    const mkRoad = (i, d, kind) => { const dir = Math.random() < .5 ? 1 : -1; const k = kind || pick(['cart', 'cart', 'rider', 'rider', 'robber']); const sp = { cart: rnd(9, 13), rider: rnd(20, 28), robber: rnd(6, 9) }[k] * (1 + d * .55);
      const len = { cart: 20, rider: 14, robber: 8 }[k], gap = rnd(28, 46) * (1.15 - d * .4) + len; const obs = []; for (let x = rnd(0, gap); x < W + gap; x += gap + rnd(0, 18)) obs.push({ x }); return { t: 'road', i, dir, sp, k, len, obs, wrapW: W + gap * 1.2 }; };
    const mkRiver = (i, d) => { const dir = Math.random() < .5 ? 1 : -1; const sp = rnd(7, 11) * (1 + d * .35); const len = rnd(26, 36) * (1.1 - d * .25); const gap = rnd(14, 22) * (1 + d * .5); const logs = []; for (let x = rnd(0, gap); x < W + 60; x += len + gap) logs.push({ x }); return { t: 'river', i, dir, sp, len, logs, wrapW: Math.max(W + 40, logs.length * (len + gap)) }; };
    const mkLegion = (i) => ({ t: 'legion', i, warn: 0, x: -400, dir: Math.random() < .5 ? 1 : -1, cool: rnd(3, 6) });
    const mkTown = (i, tw, row) => ({ t: 'town', i, tw, row });
    { let i = 0; for (let ti = 0; ti < TOWNS.length; ti++) { const tw = TOWNS[ti]; for (let r = 0; r < 5 && i <= END; r++, i++) lanes[i] = mkTown(i, ti, r); if (ti === TOWNS.length - 1) break; const next = TOWNS[ti + 1].at;
        while (i < next) { const d = Math.min(1, i / END); const roll = Math.random(); const room = next - i;
          if (roll < .30 || room < 3) { lanes[i] = mkGrass(i, d); i++; }
          else if (roll < .60) { const n = Math.min(room - 1, ri(1, 2 + Math.round(d * 2))); for (let k = 0; k < n; k++, i++) lanes[i] = mkRoad(i, d); lanes[i] = mkGrass(i, d); i++; }
          else if (roll < .80) { const n = Math.min(room - 1, ri(2, 3)); for (let k = 0; k < n; k++, i++) lanes[i] = mkRiver(i, d); lanes[i] = mkGrass(i, d); i++; }
          else if (roll < .90 && d > .25) { lanes[i] = mkLegion(i); i++; lanes[i] = mkGrass(i, d); i++; }
          else { const n = Math.min(room - 1, 2); for (let k = 0; k < n; k++, i++) lanes[i] = mkRoad(i, d, 'robber'); lanes[i] = mkGrass(i, d); i++; } } } }
    /* 갇히는 칸이 없게: 어느 칸에서든 옆으로 걸어가 앞줄로 올라갈 수 있는지 확인하고, 막히면 앞줄 나무를 하나 치운다 */
    { const free = (L, c) => !(L && ((L.t === 'grass' && L.trees.has(c)) || (L.t === 'town' && L.row === 0 && L.i > 0 && (c === 0 || c === COLS - 1))));
      for (let i = 0; i < END; i++) { const A = lanes[i], B = lanes[i + 1]; if (!A || !B) continue; const seen = new Array(COLS).fill(false);
        for (let c0 = 0; c0 < COLS; c0++) { if (!free(A, c0) || seen[c0]) continue; const grp = []; let c = c0; while (c > 0 && free(A, c - 1)) c--; while (c < COLS && free(A, c)) { grp.push(c); seen[c] = true; c++; }
          if (!grp.some((g) => free(B, g))) { const g = grp[Math.floor(grp.length / 2)]; if (B.t === 'grass') B.trees.delete(g); } } } }
    /* 도시마다 기다리는 제자들(마지막 도시는 원로 후보) */
    const DIS = []; TOWNS.forEach((tw, ti) => { if (ti === 0) return; const base = tw.at; const n = ti === 3 ? 4 : 3; const used = new Set(); for (let k = 0; k < n; k++) { let c; do { c = ri(0, COLS - 1); } while (used.has(c) || c === 4); used.add(c); DIS.push({ ti, lane: base + 1 + (k % 3), col: c, ok: 0, ai: pick(['t_young', 't_woman', 't_old', 't_beard', 't_girl', 't_cloth']), elder: ti === 3 && k === 0 }); } });
    const TOTD = DIS.length;

    /* ---------- 바오로 ---------- */
    const pl = { col: 4, lane: 1, x: 4 * CW + CW / 2, y: 0, hop: 0, fx: 0, fy: 0, tx: 0, ty: 0, face: 1, inv: 0, dead: 0, ride: 0 };
    const laneY = (i) => -i * LH; pl.y = laneY(pl.lane); pl.tx = pl.x; pl.ty = pl.y;
    let best = pl.lane, cheered = 0, scrolls = 0, hits = 0, camY = laneY(1) - 112 / Z * .15, creep = 0, msgT = 0, msg = '', townShown = 0, finished = 0, elderOk = 0;
    const bar = (b) => { X.hud.innerHTML = `<span>${TOWNS[Math.min(3, townShown)].n}${townShown < 3 ? ' → ' + TOWNS[townShown + 1].n : ''}</span><span>격려 <b>${cheered}</b>/${TOTD} · 부딪힘 <b>${hits}</b></span>`; };
    bar();
    const say = (s, t) => { msg = s; msgT = t || 2.2; };
    const scoreNow = () => Math.max(0, Math.round(best * 10 + cheered * 60 + scrolls * 25 + (finished ? Math.max(0, 900 - PT * 4) : 0) - hits * 90));
    window.__revisit = () => ({ lane: pl.lane, col: pl.col, best, cheered, hits, scrolls, state, finished, pts: scoreNow(), PT, lanes: lanes.length });

    const blocked = (lane, col) => { const L = lanes[lane]; if (!L) return true; if (col < 0 || col >= COLS) return true; if (L.t === 'grass' && L.trees.has(col)) return true; if (L.t === 'town' && L.row === 0 && lane > 0 && (col === 0 || col === COLS - 1)) return true; return false; };
    const move = (dc, dl) => { if (state !== 'play' || cd > 0 || X.over || pl.dead > 0 || finished) return; if (pl.hop > 0) return; const nl = pl.lane + dl; let nc = pl.col + dc;
      if (lanes[pl.lane] && lanes[pl.lane].t === 'river' && dl !== 0) nc = Math.round((pl.x - CW / 2) / CW); if (nl < 0 || nl > END) return; nc = Math.max(0, Math.min(COLS - 1, nc)); if (blocked(nl, nc)) { X.tone(140, .04, 'square', .03); return; }
      pl.fx = pl.x; pl.fy = pl.y; pl.col = nc; pl.lane = nl; pl.tx = nc * CW + CW / 2; pl.ty = laneY(nl); pl.hop = .14; if (dc) pl.face = dc; X.tone(dl > 0 ? 520 : 440, .03, 'triangle', .035);
      if (nl > best) { best = nl; } };
    /* 입력: 누르기 = 앞으로, 옆으로 밀기 = 옆으로, 아래로 밀기 = 뒤로. 화면 왼쪽·오른쪽 끝(1/5)을 누르면 옆으로 */
    let sx = 0, sy = 0, st = 0;
    const begin = () => { if (state !== 'ready') return; setFull(true); state = 'play'; cd = 4.2; intro = 0; window.__mgMusic = 'road'; };
    X.cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (state === 'ready') { begin(); return; } sx = e.clientX; sy = e.clientY; st = performance.now(); });
    X.cv.addEventListener('pointerup', (e) => { if (state !== 'play') return; const dx = e.clientX - sx, dy = e.clientY - sy, r = X.cv.getBoundingClientRect();
      if (Math.abs(dx) > 22 && Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1, 0); else if (dy > 26 && Math.abs(dy) > Math.abs(dx)) move(0, -1);
      else { const u = (e.clientX - r.left) / r.width; if (u < .2) move(-1, 0); else if (u > .8) move(1, 0); else move(0, 1); } });
    document.addEventListener('keydown', function kd(e) { if (X.done) { document.removeEventListener('keydown', kd); return; } const k = e.key; if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'w', 'a', 's', 'd'].includes(k)) return; e.preventDefault(); if (state === 'ready') { begin(); return; } if (k === 'ArrowUp' || k === 'w' || k === ' ') move(0, 1); else if (k === 'ArrowDown' || k === 's') move(0, -1); else if (k === 'ArrowLeft' || k === 'a') move(-1, 0); else move(1, 0); });
    document.addEventListener('visibilitychange', function vh() { if (X.done) { document.removeEventListener('visibilitychange', vh); return; } if (!document.hidden && state === 'play' && !X.over) cd = Math.max(cd, 2.2); });
    window.__mgFrz = () => state !== 'play' || cd > 0; window.__mgStart = () => { begin(); cd = 0; }; window.__revisitMove = (dc, dl) => move(dc, dl);
    /* 점검용: 지금 이 칸(줄·칸)이 0.35초 뒤에도 안전한지 */
    window.__revisitSafe = (lane, col) => { const Ln = lanes[lane]; if (!Ln || blocked(lane, col)) return false; const x = col * CW + CW / 2;
      if (Ln.t === 'road') return Ln.obs.every((o) => { for (let k = 0; k <= 4; k++) { const ox = o.x + Ln.dir * Ln.sp * (k * .12); if (Math.abs(x - ox) < Ln.len / 2 + 6) return false; } return true; });
      if (Ln.t === 'river') return Ln.logs.some((o) => { const ox = o.x + Ln.dir * Ln.sp * .15; return x > ox + 3 && x < ox + Ln.len - 3; });
      if (Ln.t === 'legion') return Ln.warn <= 0 && (Ln.x < -300 || Ln.x > W + 300); return true; };

    const hit = (why, behind) => { if (pl.inv > 0 || pl.dead > 0 || finished) return; hits++; X.miss = hits; if (behind) { pl.inv = 1.6; camY = pl.y - H * .15; creep = laneY(1) - camY; X.buzz(40); X.sfx.no(); X.pop(why, 'ms', 50, 34); bar(); return; } pl.dead = .9; X.shk = 1; X.buzz([50, 30, 50]); X.sfx.no(); X.pop(why, 'ms', 50, 34); bar(); };
    const respawn = () => { // 가장 가까운 아래쪽 풀밭·도시 줄로 돌아간다(2~4칸 뒤)
      let l = Math.max(0, pl.lane - 2); while (l > 0 && !(lanes[l] && (lanes[l].t === 'grass' || lanes[l].t === 'town'))) l--; let c = pl.col; if (blocked(l, c)) { for (let k = 0; k < COLS; k++) if (!blocked(l, k)) { c = k; break; } }
      pl.lane = l; pl.col = c; pl.x = pl.tx = c * CW + CW / 2; pl.y = pl.ty = laneY(l); pl.hop = 0; pl.inv = 1.6; pl.ride = 0; if (pl.y > camY + H * .3) { camY = pl.y - H * .15; creep = laneY(1) - camY; } };

    /* ---------- 그리기 도구 ---------- */
    const q = X.q, P = X.P;
    const txt = (s, x, y, sz, col, al) => { q.font = `700 ${sz}px sans-serif`; q.textAlign = al || 'center'; q.fillStyle = 'rgba(0,0,0,.7)'; q.fillText(s, x + .5, y + .5); q.fillStyle = col; q.fillText(s, x, y); q.textAlign = 'left'; };
    const hh = (a, b) => { let n = (a * 374761393 + b * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    const olive = (x, y, s) => { P('rgba(0,0,0,.18)', x - 5 * s, y + 1, 10 * s, 2); P('#5a4026', x - .7, y - 5 * s, 1.6, 5 * s); q.fillStyle = '#556b3a'; q.beginPath(); q.ellipse(x, y - 7 * s, 6 * s, 4.5 * s, 0, 0, 7); q.fill(); q.fillStyle = '#6f8a4c'; q.beginPath(); q.ellipse(x - 1.5 * s, y - 8 * s, 3.5 * s, 2.5 * s, 0, 0, 7); q.fill(); P('#8aa866', x - 2, y - 9.5 * s, 1, 1); };
    const rock = (x, y) => { q.fillStyle = '#8a8070'; q.beginPath(); q.ellipse(x, y - 2, 5, 3.2, 0, 0, 7); q.fill(); P('#a89c88', x - 3, y - 4, 3, 1); };
    const cart = (x, y, d) => { P('rgba(0,0,0,.2)', x - 10, y, 20, 2); P('#6a4a2a', x - 9, y - 7, 15, 5); P('#8a6a42', x - 9, y - 8, 15, 1.5); P('#3a2a1a', x - 7, y - 3, 3, 3); P('#3a2a1a', x + 2, y - 3, 3, 3); const ox = x + d * 9; P('#7a5a3a', ox - 4, y - 7, 8, 5); P('#6a4a2a', ox + d * 4 - 1.5, y - 9, 3, 4); P('#e8e0c8', ox + d * 5, y - 10, 1, 1.5); P('#3a2a1a', ox - 3, y - 2, 1.5, 2); P('#3a2a1a', ox + 2, y - 2, 1.5, 2); };
    const rider = (x, y, d, tt) => { const b = Math.sin(tt * 18 + x) * .6; P('rgba(0,0,0,.2)', x - 7, y, 14, 2); P('#5a3a22', x - 6, y - 7 + b, 12, 5); P('#4a2a12', x + d * 6 - 1.5, y - 10 + b, 3, 5); P('#2a1a10', x - 5, y - 2, 1.4, 2); P('#2a1a10', x + 4, y - 2, 1.4, 2); P('#a03028', x - 2, y - 13 + b, 4, 6); P('#d8b08a', x - 1.5, y - 15 + b, 3, 2.5); P('#8a8a92', x - 2, y - 16 + b, 4, 1.2); };
    const fig = (ai, x, y, d, sc, ex) => X.fig(Object.assign({ x, y, tx: x, dir: d, ai, sc: sc || 1.5 }, ex || {}), X.T);

    X.loop((dt0, tt) => {
      const play = state === 'play' && cd <= 0 && !document.hidden && !X.over, dt = play ? dt0 : 0; if (state === 'play' && cd > 0) cd -= dt0;
      if (play && !finished) PT += dt; msgT = Math.max(0, msgT - dt0); pl.inv = Math.max(0, pl.inv - dt);
      // 움직이는 것들
      for (const L of lanes) { if (!L) continue; if (L.t === 'road') for (const o of L.obs) { o.x += L.dir * L.sp * dt; if (L.dir > 0 && o.x > W + 30) o.x -= L.wrapW; if (L.dir < 0 && o.x < -30) o.x += L.wrapW; }
        if (L.t === 'river') for (const o of L.logs) { o.x += L.dir * L.sp * dt; if (L.dir > 0 && o.x > W + 10) o.x -= L.wrapW; if (L.dir < 0 && o.x + L.len < -10) o.x += L.wrapW; }
        if (L.t === 'legion' && Math.abs(L.i - pl.lane) < 14) { if (L.x < -300 || L.x > W + 300) { L.cool -= dt; if (L.cool <= 0 && L.warn <= 0) { L.warn = 1.4; L.dir = Math.random() < .5 ? 1 : -1; if (Math.abs(L.i - pl.lane) < 6) X.tone(392, .25, 'square', .03); } if (L.warn > 0) { L.warn -= dt; if (L.warn <= 0) { L.x = L.dir > 0 ? -150 : W + 150; } } } else { L.x += L.dir * 120 * dt; if (L.x < -300 || L.x > W + 300) L.cool = rnd(3, 6); } } }
      // 바오로 움직임
      if (pl.hop > 0) { pl.hop -= dt0; const u = Math.min(1, 1 - pl.hop / .14); pl.x = pl.fx + (pl.tx - pl.fx) * u; pl.y = pl.fy + (pl.ty - pl.fy) * u; if (pl.hop <= 0) { pl.x = pl.tx; pl.y = pl.ty; } }
      const L = lanes[pl.lane];
      if (pl.dead > 0) { pl.dead -= dt0; if (pl.dead <= 0) respawn(); }
      else if (play && pl.hop <= 0 && L && !finished) {
        if (L.t === 'road') { for (const o of L.obs) { const ox = o.x, half = L.len / 2; if (Math.abs(pl.x - ox) < half + 2.5) { hit({ cart: '수레에 부딪혔어요!', rider: '말에 치일 뻔했어요!', robber: '강도에게 붙잡혔어요!' }[L.k]); break; } } }
        if (L.t === 'river') { const on = L.logs.find((o) => pl.x > o.x + 1 && pl.x < o.x + L.len - 1); if (on) { pl.x += L.dir * L.sp * dt; pl.tx = pl.x; pl.col = Math.max(0, Math.min(COLS - 1, Math.round((pl.x - CW / 2) / CW))); if (pl.x < 1 || pl.x > W - 1) hit('강물에 휩쓸렸어요!'); } else hit('풍덩! 강에 빠졌어요'); }
        if (L.t === 'legion' && L.x > -300 && L.x < W + 300 && Math.abs(pl.x - L.x) < 90) hit('로마 군단 행렬에 밀려났어요!');
        if (L.t === 'grass' && L.scroll === pl.col) { L.scroll = -1; scrolls++; X.tone(784, .06, 'triangle', .04); X.pop('말씀 두루마리 +25', 'pf', 50, 30); }
        for (const d of DIS) if (!d.ok && d.lane === pl.lane && d.col === pl.col) { d.ok = 1; cheered++; X.burst(pl.x * Z, (pl.y - camY + H * .5) * Z - 10, '#ffd27a', 10); X.tone(660, .07); X.tone(880, .1, 'triangle', .04, .08); X.pop(d.elder ? '원로를 세웠어요! (사도 14,23)' : pick(['믿음에 굳건히 머무르시오!', '힘을 내시오!', '하느님 나라에 들어가려면…', '함께 기도합시다']), 'pf', 50, 26); if (d.elder) elderOk = 1; bar(); }
        // 도시에 닿음
        for (let ti = townShown + 1; ti < TOWNS.length; ti++) if (pl.lane >= TOWNS[ti].at) { townShown = ti; say(`${TOWNS[ti].n} — 제자들을 찾아가 격려하세요`, 2.6); X.tone(523, .1); X.tone(659, .12, 'triangle', .05, .1); X.tone(784, .2, 'triangle', .05, .2); bar(); }
        if (pl.lane >= END && !finished) { finished = 1; const pts = scoreNow(); X.pop(`안티오키아 도착! ${pts}점`, 'pf', 50, 30); X.tone(523, .12); X.tone(659, .14, 'triangle', .05, .12); X.tone(784, .3, 'triangle', .05, .26);
          setTimeout(() => { if (full) setFull(false); }, 1400); const cm = cheered >= TOTD ? '제자들을 모두 만나 마음을 북돋웠어요.' : cheered ? `제자 ${cheered}명의 마음을 북돋웠어요.` : '다음에는 도시에서 기다리는 제자들(…)도 만나 보세요.'; X.end([`${pts}점 · 한 번도 부딪히지 않고 세 도시로 다시 들어갔어요. ${cm} (사도 14,22)`, `${pts}점 · 아슬아슬했지만 쫓겨났던 도시들로 다시 들어갔어요. ${cm}`, `${pts}점 · 여러 번 넘어졌지만 끝까지 그 길을 되돌아갔어요. 그것이 용기예요. ${cm}`]); X.rankLater(PT, hits, pts); }
      }
      // 카메라: 천천히 앞으로 밀려 온다(머뭇거리면 뒤처짐)
      const target = pl.y - H * .15; const d = Math.min(1, best / END);
      if (play && !finished && intro <= 0) creep += dt * (2.2 + d * 3.4);
      const creepY = laneY(1) - creep, want = Math.min(target, creepY); camY = Math.min(camY, camY + (want - camY) * Math.min(1, dt0 * 4)); /* 카메라는 앞으로만 */
      if (play && pl.dead <= 0 && pl.inv <= 0 && !finished && pl.y > camY + H * .5 - 6) hit('뒤처졌어요! 조금 더 서둘러요', true);
      const S = (y) => y - camY + H * .5; // 세계 → 화면

      q.save(); q.scale(Z, Z); if (X.shk > 0) { q.translate((Math.random() - .5) * X.shk * 2.5, (Math.random() - .5) * X.shk); X.shk = Math.max(0, X.shk - dt0 * 2.5); }
      P('#3a4a2a', 0, 0, W, H);
      const i0 = Math.max(0, Math.floor(-(camY + H * .5) / LH) - 1), i1 = Math.min(lanes.length - 1, Math.ceil(-(camY - H * .5) / LH) + 1);
      const i1b = Math.ceil(-(camY - H * .5) / LH) + 1;
      for (let i = END + 1; i <= i1b; i++) { const y = S(laneY(i)), top = y - LH; P('#6a5a48', 0, top, W, LH); for (let c = -1; c < 10; c++) P(((c + i) % 2) ? '#7a6a56' : '#625240', c * 16 + (i % 2) * 8, top + 1, 15, LH - 2); if (i === END + 1) { P('#3a2a1a', W / 2 - 9, top - 2, 18, LH + 2); P('#ffd27a', W / 2 - 7, top, 14, LH - 2); txt('안티오키아 성문', W / 2, top - 3, 5, '#ffe2a8'); } } /* 마지막 도시 위: 안티오키아 성벽과 열린 성문 */
      for (let i = i0; i <= i1; i++) { const Ln = lanes[i]; if (!Ln) continue; const y = S(laneY(i)), top = y - LH;
        if (Ln.t === 'grass') { P(i % 2 ? '#5f7a3c' : '#6a8644', 0, top, W, LH); for (let k = 0; k < 6; k++) { const gx = hh(i, k) * W; P('#7a9a52', gx, top + 3 + (k % 3) * 3, 1, 2); } }
        else if (Ln.t === 'road') { P('#b49a72', 0, top, W, LH); P('#a08560', 0, top, W, 1); P('#c8b088', 0, top + LH - 1, W, 1); for (let k = 0; k < 8; k++) P('rgba(90,70,40,.25)', (hh(i, k) * W + tt * 0) % W, top + 4 + (k % 2) * 4, 4, 1); }
        else if (Ln.t === 'river') { P('#3a6a8a', 0, top, W, LH); for (let k = 0; k < 7; k++) P('rgba(255,255,255,.18)', ((hh(i, k) * W + tt * 6 * Ln.dir) % W + W) % W, top + 3 + (k % 3) * 3, 5, .8); }
        else if (Ln.t === 'legion') { P('#9a8a6a', 0, top, W, LH); for (let k = 0; k < W; k += 6) P('#7a6a4a', k, top + 5, 3, 1); if (Ln.warn > 0) { const a = .4 + .4 * Math.sin(tt * 20); P(`rgba(220,60,40,${a})`, 0, top, W, LH); txt('⚠ 로마 군단이 지나가요', W / 2, top + 8.5, 5.5, '#fff'); } }
        else if (Ln.t === 'town') { P('#c9b48a', 0, top, W, LH); for (let k = 0; k < COLS; k++) P(((k + i) % 2) ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)', k * CW, top, CW, LH); if (Ln.row === 0 && i > 0) { P('#8a7350', 0, top + 2, CW, LH - 2); P('#8a7350', W - CW, top + 2, CW, LH - 2); } } }
      // 물건·사람(아래 줄부터 그려야 겹침이 자연스럽다)
      for (let i = i1; i >= i0; i--) { const Ln = lanes[i]; if (!Ln) continue; const y = S(laneY(i)) - 1.5;
        if (Ln.t === 'grass') { for (const c of Ln.trees) (hh(i, c) < .55 ? olive : rock)(c * CW + CW / 2, y, .9); if (Ln.scroll >= 0) { const sx2 = Ln.scroll * CW + CW / 2, b = Math.sin(tt * 4 + i) * 1; P('#efe2c4', sx2 - 3, y - 6 + b, 6, 4); P('#a07a4a', sx2 - 4, y - 6.5 + b, 1.5, 5); P('#a07a4a', sx2 + 2.5, y - 6.5 + b, 1.5, 5); } }
        if (Ln.t === 'river') for (const o of Ln.logs) { P('#6a4a2a', o.x, y - 6, Ln.len, 5); P('#8a6a42', o.x, y - 6, Ln.len, 1.5); P('#4a321c', o.x, y - 6, 1.5, 5); P('#4a321c', o.x + Ln.len - 1.5, y - 6, 1.5, 5); }
        if (Ln.t === 'road') for (const o of Ln.obs) { if (Ln.k === 'cart') cart(o.x, y, Ln.dir); else if (Ln.k === 'rider') rider(o.x, y, Ln.dir, tt); else fig('t_cape', o.x, y, Ln.dir, 1.35, { tx: o.x - Ln.dir * 4 }); }
        if (Ln.t === 'legion' && Ln.x > -300 && Ln.x < W + 300) for (let k = -6; k <= 6; k++) { const lx = Ln.x - k * 13 * Ln.dir; if (lx > -12 && lx < W + 12) { fig('t_soldier', lx, y, Ln.dir, 1.4, { tx: lx - Ln.dir * 4 }); if (k === 0) P('#c9a14e', lx - .5, y - 26, 1, 10); } }
        if (Ln.t === 'town' && Ln.row === 2) { const tw = TOWNS[Ln.tw]; P('rgba(40,26,14,.75)', W / 2 - 34, y - 32, 68, 10); txt(tw.n, W / 2, y - 24.5, 6.5, '#ffe2a8'); }
        for (const dd of DIS) if (dd.lane === i) { const dx = dd.col * CW + CW / 2; fig(dd.ai, dx, y, -1, 1.45, dd.ok ? { pose: dd.elder ? 'arms' : 'kneel' } : {}); txt(dd.ok ? '♥' : (dd.elder ? '★' : '…'), dx, y - 22, 6.5, dd.ok ? '#e25a6a' : (dd.elder ? '#ffd27a' : '#fff4e0')); }
        if (i === pl.lane || (pl.hop > 0 && i === Math.round(-pl.fy / LH))) { if (i === pl.lane) { const jump = pl.hop > 0 ? Math.sin((1 - pl.hop / .14) * Math.PI) * 4 : 0, blink = pl.inv > 0 && Math.floor(pl.inv * 10) % 2; const py = S(pl.y) - 1.5 - jump;
            if (pl.dead > 0) { txt('✕', pl.x, py - 14, 7, '#ff8a6a'); } else if (!blink) { fig('barn', pl.x - pl.face * 6, py + 1, pl.face, 1.35); fig('paul', pl.x, py, pl.face, 1.5); } } } }
      // 위: 진행 막대(도시 표시)
      P('rgba(10,8,14,.72)', 0, 0, W, 11); const pr = Math.min(1, best / END); P('#3a3a4a', 8, 6, W - 16, 2); P('#e2b65c', 8, 6, (W - 16) * pr, 2); TOWNS.forEach((tw, ti) => { const tx = 8 + (W - 16) * tw.at / END; P(ti <= townShown ? '#ffd27a' : '#6a6a7a', tx - 1.5, 4.5, 3, 5); }); txt(`${scoreNow()}점`, W - 4, 4.6, 4.2, '#ffe2a8', 'right'); txt(`♥ ${cheered}/${TOTD}`, 4, 4.6, 4.2, '#ffb0b0', 'left');
      if (msgT > 0) { const a = Math.min(1, msgT * 2); q.globalAlpha = a; P('rgba(20,14,8,.78)', 6, H * .2, W - 12, 12); txt(msg, W / 2, H * .2 + 8.2, 5.6, '#ffe2a8'); q.globalAlpha = 1; }
      if (state === 'ready') { P('rgba(6,4,10,.78)', 0, 0, W, H); txt('왔던 길로 다시', W / 2, H * .38, 10, '#ffe2a8'); txt('데르베 → 리스트라 → 이코니온 → 안티오키아', W / 2, H * .38 + 10, 4.6, '#cfc4ae'); txt('화면을 누르면 시작', W / 2, H * .38 + 24, 6.5, `rgba(255,214,120,${.6 + .4 * Math.sin(tt * 4)})`); }
      else if (cd > 0) { P('rgba(6,4,10,.72)', 6, H * .26, W - 12, 78); txt('사도 14,21-23', W / 2, H * .26 + 9, 5, '#cfc4ae');
        ['👆 누르면 한 칸 앞으로', '↔ 옆으로 밀거나 양끝을 누르면 옆으로', '수레·말·강도·로마 군단을 피하고', '강은 통나무를 밟고 건너요', '도시의 제자들(…)에게 가서 격려해요', '머뭇거리면 화면이 밀려 와요'].forEach((l, k) => txt(l, W / 2, H * .26 + 20 + k * 8, 5.2, '#f4ecdd'));
        txt(cd > 1.2 ? '준비하세요' : String(Math.ceil(cd)), W / 2, H * .26 + 74, 7, '#ffe2a8'); }
      q.restore(); X.drawParts(dt0);
    });
  };
})();
