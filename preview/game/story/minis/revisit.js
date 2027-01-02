/* 바오로의 길 큰 화면 놀이 'revisit' — 왔던 길로 다시 (사도 14,21-23). 이 파일만 고치면 된다(작업 창: game/revisit 브랜치).
   크로시 로드식: 세로 큰 화면, 누르면 한 칸 앞으로, 옆으로 밀거나 화면 왼쪽·오른쪽을 누르면 옆으로.
   데르베 → 리스트라 → 이코니온 → 피시디아 안티오키아. 길에는 수레·말 탄 사람·강도·로마 군단 행렬, 강은 통나무를 밟고 건넌다.
   도시마다 기다리는 제자들에게 다가가 마음을 북돋우고(사도 14,22), 안티오키아에서는 원로를 세운다(14,23). 화면이 천천히 앞으로 밀려 오니 머뭇거리면 뒤처진다.
   점수 = 나아간 거리 + 격려한 제자 + 두루마리 + 빠르기 − 부딪힘. 이번 달 순위 'revisit'. 음악 'road'(직접 만든 곡). */
(function () {
  window.PaulBig = window.PaulBig || {};
  window.PAUL_MINI_AT = window.PAUL_MINI_AT || {};
  window.PAUL_MINI_AT.derbe = { before: { verse: 'many' }, step: { play: 'revisit', title: '왔던 길로 다시', desc: '누르면 한 칸 앞으로, 옆으로 밀면 옆으로. 수레와 강도를 피하고 통나무를 밟아 강을 건너, 도시마다 제자들을 만나 격려해요.', cite: '사도 14,21-23', bg: 'road' } };
  window.PaulBig.revisit = (X) => { if (window.PaulKit) ['olive', 'cypress', 'cart', 'rider'].forEach((n) => PaulKit.img('../spr/mg/' + n + '.png'));
    const W = 128, Z = 192 / W, COLS = 9, CW = W / COLS, LH = 12; let H = 112 / Z, CH = 112;
    const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = (a) => a[Math.floor(Math.random() * a.length)];
    let state = 'ready', full = false, cd = 0, PT = 0, intro = 0;
    const setFull = (on) => { full = on; X.$('ovl').classList.toggle('stfs', on); X.box.classList.toggle('stfs', on); const vw = Math.max(320, innerWidth), vh = Math.max(480, innerHeight); CH = on ? Math.round(Math.min(470, Math.max(260, 192 * vh / vw))) : 112; H = CH / Z; X.cv.height = CH * X.MS; X.q.imageSmoothingEnabled = false; };
    addEventListener('resize', function rs() { if (X.done) { removeEventListener('resize', rs); return; } if (full) setFull(true); });

    /* ---------- 길 만들기: 줄(lane) 하나 = 한 칸 높이. 0번이 출발, 위로 갈수록 번호가 커진다 ---------- */
    const TOWNS = [{ n: '데르베', at: 0 }, { n: '리스트라', at: 34 }, { n: '이코니온', at: 72 }, { n: '피시디아 안티오키아', at: 112 }];
    const END = 116, lanes = []; /* 마지막 도시(112)의 다섯째 줄에 닿으면 끝 (약 1분 반~2분) */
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
    const DIS = []; TOWNS.forEach((tw, ti) => { if (ti === 0) return; const base = tw.at; const n = ti === 3 ? 4 : 3; const used = new Set(); for (let k = 0; k < n; k++) { let c; do { c = ri(0, COLS - 1); } while (used.has(c) || c === 4 || (k % 3 === 1 && c >= 2 && c <= COLS - 3)); /* 둘째 줄은 도시 이름판이 가운데에 있어 양옆에만 세움(이름판 위에 겹쳐 서지 않게) */ used.add(c); DIS.push({ ti, lane: base + 1 + (k % 3), col: c, ok: 0, ai: pick(['t_young', 't_woman', 't_old', 't_beard', 't_girl', 't_cloth']), elder: ti === 3 && k === 0 }); } });
    const TOTD = DIS.length;

    /* ---------- 바오로 ---------- */
    let dust = [], stepN = 0;
    const pl = { col: 4, lane: 1, x: 4 * CW + CW / 2, y: 0, hop: 0, fx: 0, fy: 0, tx: 0, ty: 0, face: 1, inv: 0, dead: 0, ride: 0 };
    const laneY = (i) => -i * LH; pl.y = laneY(pl.lane); pl.tx = pl.x; pl.ty = pl.y;
    let best = pl.lane, cheered = 0, scrolls = 0, hits = 0, camY = laneY(1) - 112 / Z * .15, creep = 0, msgT = 0, msg = '', townShown = 0, finished = 0, elderOk = 0;
    const bar = (b) => { X.hud.innerHTML = `<span>${TOWNS[Math.min(3, townShown)].n}${townShown < 3 ? ' → ' + TOWNS[townShown + 1].n : ''}</span><span>격려 <b>${cheered}</b>/${TOTD} · 부딪힘 <b>${hits}</b></span>`; };
    bar();
    const say = (s, t) => { msg = s; msgT = t || 2.2; };
    const scoreNow = () => Math.max(0, Math.round(best * 10 + cheered * 60 + scrolls * 25 + (finished ? Math.max(0, 800 - PT * 5) : 0) - hits * 90));
    window.__revisit = () => ({ lane: pl.lane, col: pl.col, best, cheered, hits, scrolls, state, finished, pts: scoreNow(), PT, lanes: lanes.length });

    const blocked = (lane, col) => { const L = lanes[lane]; if (!L) return true; if (col < 0 || col >= COLS) return true; if (L.t === 'grass' && L.trees.has(col)) return true; if (L.t === 'town' && L.row === 0 && lane > 0 && (col === 0 || col === COLS - 1)) return true; return false; };
    const move = (dc, dl) => { if (state !== 'play' || cd > 0 || X.over || pl.dead > 0 || finished) return; if (pl.hop > 0) return; const nl = pl.lane + dl; let nc = pl.col + dc;
      if (lanes[pl.lane] && lanes[pl.lane].t === 'river' && dl !== 0) nc = Math.round((pl.x - CW / 2) / CW); if (nl < 0 || nl > END) return; nc = Math.max(0, Math.min(COLS - 1, nc)); if (blocked(nl, nc)) { X.tone(140, .04, 'square', .03); return; }
      pl.fx = pl.x; pl.fy = pl.y; pl.col = nc; pl.lane = nl; pl.tx = nc * CW + CW / 2; pl.ty = laneY(nl); pl.hop = .14; if ((stepN = (stepN || 0) + 1) % 2 === 0) (window.PaulSFX && PaulSFX.play('step', .16)); if (dc) pl.face = dc; X.tone(dl > 0 ? 520 : 440, .03, 'triangle', .035);
      if (nl > best) { best = nl; } };
    /* 입력: 누르기 = 앞으로, 옆으로 밀기 = 옆으로, 아래로 밀기 = 뒤로. 화면 왼쪽·오른쪽 끝(1/5)을 누르면 옆으로 */
    let sx = 0, sy = 0, st = 0;
    const begin = () => { if (state !== 'ready') return; setFull(true); state = 'play'; cd = 3.4; intro = 0; window.__mgMusic = 'walk'; };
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
    const FONT = "'Noto Sans KR','Apple SD Gothic Neo',sans-serif";
    const txt = (s, x, y, sz, col, al, wt) => { q.font = `${wt || 700} ${sz}px ${FONT}`; q.textAlign = al || 'center'; q.fillStyle = 'rgba(0,0,0,.45)'; q.fillText(s, x + .4, y + .5); q.fillStyle = col; q.fillText(s, x, y); q.textAlign = 'left'; };
    const rr = (x, y, w, h, r, fill, stroke, lw) => { q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); if (fill) { q.fillStyle = fill; q.fill(); } if (stroke) { q.strokeStyle = stroke; q.lineWidth = lw || .5; q.stroke(); } };
    const ell = (x, y, rx, ry, c) => { q.fillStyle = c; q.beginPath(); q.ellipse(x, y, rx, ry, 0, 0, 7); q.fill(); };
    const hh = (a, b) => { let n = (a * 374761393 + b * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    /* 색: 저녁 햇살의 지중해 들판 */
    const C = { gA: '#86a052', gB: '#7d984c', gSide: '#5f7738', gTuft: '#9cb764', road: '#cdb386', roadSide: '#a08660', rut: 'rgba(120,92,56,.22)', water: '#5a9bb4', waterD: '#43829c', bank: '#d8c696', pave: '#ddcaa0', pave2: '#d3be93', paveSide: '#a7916a', via: '#b2a382', viaJ: '#958668', bg: '#2c3822' };
    const spr = (n, x, y, w, flip, bob) => { const im = window.PaulKit && PaulKit.img('../spr/mg/' + n + '.png'); if (!im) return false; const h = w * im.height / im.width; q.save(); q.imageSmoothingEnabled = false; q.translate(x, y + (bob || 0)); if (flip) q.scale(-1, 1); q.drawImage(im, -w / 2, -h, w, h); q.restore(); return true; }; /* 도트 그림(Retro Diffusion) */
    const olive = (x, y) => { ell(x, y + .5, 6.5, 2, 'rgba(30,40,10,.28)'); if (spr('olive', x, y + 1, 16)) return; ell(x, y + .5, 6, 2, 'rgba(30,40,10,.28)'); q.fillStyle = '#5a4026'; q.fillRect(x - .8, y - 6, 1.6, 6); ell(x, y - 8.5, 6.4, 4.6, '#4f6834'); ell(x - 1.2, y - 9.6, 4.6, 3.2, '#67844a'); ell(x - 2.2, y - 10.6, 2, 1.3, '#86a462'); };
    const cypress = (x, y) => { ell(x, y + .5, 4, 1.6, 'rgba(30,40,10,.28)'); if (spr('cypress', x, y + 1, 8.5)) return; ell(x, y + .5, 4, 1.6, 'rgba(30,40,10,.28)'); q.fillStyle = '#3e5a30'; q.beginPath(); q.moveTo(x, y - 17); q.quadraticCurveTo(x + 4.2, y - 8, x + 2.4, y - 1); q.lineTo(x - 2.4, y - 1); q.quadraticCurveTo(x - 4.2, y - 8, x, y - 17); q.fill(); q.fillStyle = '#527444'; q.beginPath(); q.moveTo(x - .4, y - 15); q.quadraticCurveTo(x - 3, y - 8, x - 1.6, y - 2); q.lineTo(x - .2, y - 2); q.fill(); };
    const rock = (x, y) => { ell(x, y + .5, 5.4, 1.8, 'rgba(30,40,10,.25)'); ell(x, y - 2.2, 5, 3.4, '#8f8573'); ell(x - 1, y - 3.2, 3.4, 2, '#aba08a'); };
    const cart = (x, y, d) => { ell(x, y + .4, 12, 1.8, 'rgba(0,0,0,.22)'); if (spr('cart', x, y + 1, 28, d < 0)) return; ell(x, y + .4, 11, 1.8, 'rgba(0,0,0,.22)'); rr(x - 9, y - 9, 15, 6, 1, '#7a5532'); q.fillStyle = '#9a7246'; q.fillRect(x - 9, y - 9, 15, 1.4); ['#e8d6a8', '#c9a86a'].forEach((c, k) => ell(x - 5 + k * 5, y - 10, 3, 1.8, c)); ell(x - 5.5, y - 2.2, 2.4, 2.4, '#3a2a1a'); ell(x - 5.5, y - 2.2, .8, .8, '#8a6a42'); ell(x + 3.5, y - 2.2, 2.4, 2.4, '#3a2a1a'); ell(x + 3.5, y - 2.2, .8, .8, '#8a6a42');
      const ox = x + d * 10; rr(ox - 4.5, y - 8, 9, 5.5, 2, '#8a6440'); ell(ox + d * 5, y - 8.5, 2.2, 2, '#7a5634'); q.fillStyle = '#efe6cf'; q.fillRect(ox + d * 5 - .5, y - 11.5, 1, 2); q.fillStyle = '#3a2a1a'; q.fillRect(ox - 3, y - 2.5, 1.4, 2.5); q.fillRect(ox + 2, y - 2.5, 1.4, 2.5); };
    const rider = (x, y, d, tt) => { ell(x, y + .4, 8, 1.6, 'rgba(0,0,0,.22)'); if (spr('rider', x, y + 1, 19, d < 0, -Math.abs(Math.sin(tt * 9 + x)) * 1.2)) return; const b = Math.sin(tt * 18 + x) * .6, g = Math.sin(tt * 18 + x); ell(x, y + .4, 8, 1.6, 'rgba(0,0,0,.22)'); q.fillStyle = '#2a1a10'; q.fillRect(x - 5 + g, y - 3, 1.4, 3); q.fillRect(x + 4 - g, y - 3, 1.4, 3); rr(x - 6.5, y - 8 + b, 13, 5.5, 2.5, '#6a4426'); rr(x + d * 5.5 - 2, y - 11.5 + b, 4, 6, 1.5, '#5a381e'); q.fillStyle = '#2a1a10'; q.fillRect(x - d * 7 - .5, y - 7 + b, 1.2, 4);
      rr(x - 2.2, y - 14 + b, 4.4, 6.5, 1.5, '#a8342a'); ell(x, y - 15.5 + b, 1.7, 1.7, '#d8b08a'); q.fillStyle = '#9a9aa4'; q.fillRect(x - 2, y - 17.4 + b, 4, 1.4); q.fillStyle = '#c9a14e'; q.fillRect(x - .5, y - 19 + b, 1, 1.8); };
    const logDraw = (x, y, len) => { ell(x + len / 2, y + 1.2, len / 2, 1.4, 'rgba(10,30,40,.3)'); rr(x, y - 6.5, len, 6, 3, '#7a5432'); q.fillStyle = '#946a42'; q.fillRect(x + 2, y - 6.5, len - 4, 1.4); q.fillStyle = 'rgba(60,40,20,.5)'; for (let k = 6; k < len - 4; k += 7) q.fillRect(x + k, y - 4.4, 3, .6); ell(x + len - 2.2, y - 3.5, 2, 2.8, '#c9a06c'); ell(x + len - 2.2, y - 3.5, .8, 1.2, '#8a6440'); };
    const tower = (x, top) => { q.fillStyle = 'rgba(0,0,0,.22)'; q.fillRect(x, top + LH - 1, CW, 2); q.fillStyle = '#b39d74'; q.fillRect(x + .5, top - 7, CW - 1, LH + 6); q.fillStyle = '#c9b48a'; q.fillRect(x + .5, top - 7, CW - 1, 2); for (let k = 0; k < 3; k++) { q.fillStyle = '#c9b48a'; q.fillRect(x + 1 + k * 4.5, top - 10, 3, 3); } q.fillStyle = 'rgba(80,60,40,.35)'; for (let r = 0; r < 4; r++) q.fillRect(x + 1 + (r % 2) * 3, top - 3 + r * 3.5, 5, .6); q.fillStyle = '#3a2a1a'; rr(x + CW / 2 - 1.5, top - 1, 3, 4, 1.5, '#4a3626'); };
    const fig = (ai, x, y, d, sc, ex) => X.fig(Object.assign({ x, y, tx: x, dir: d, ai, sc: sc || 1.5 }, ex || {}), X.T);

    X.loop((dt0, tt) => {
      const play = state === 'play' && cd <= 0 && !document.hidden && !X.over, dt = play ? dt0 : 0; if (state === 'play' && cd > 0) cd -= dt0;
      if (play && !finished) PT += dt; msgT = Math.max(0, msgT - dt0); pl.inv = Math.max(0, pl.inv - dt);
      // 움직이는 것들
      for (const L of lanes) { if (!L) continue; if (L.t === 'road') for (const o of L.obs) { o.x += L.dir * L.sp * dt; if (L.dir > 0 && o.x > W + 30) o.x -= L.wrapW; if (L.dir < 0 && o.x < -30) o.x += L.wrapW; }
        if (L.t === 'river') for (const o of L.logs) { o.x += L.dir * L.sp * dt; if (L.dir > 0 && o.x > W + 10) o.x -= L.wrapW; if (L.dir < 0 && o.x + L.len < -10) o.x += L.wrapW; }
        if (L.t === 'legion' && Math.abs(L.i - pl.lane) < 14) { if (L.x < -300 || L.x > W + 300) { L.cool -= dt; if (L.cool <= 0 && L.warn <= 0) { L.warn = 1.4; L.dir = Math.random() < .5 ? 1 : -1; if (Math.abs(L.i - pl.lane) < 6) X.tone(392, .25, 'square', .03); } if (L.warn > 0) { L.warn -= dt; if (L.warn <= 0) { L.x = L.dir > 0 ? -150 : W + 150; } } } else { L.x += L.dir * 120 * dt; if (L.x < -300 || L.x > W + 300) L.cool = rnd(3, 6); } } }
      // 바오로 움직임
      if (pl.hop > 0) { pl.hop -= dt0; const u = Math.min(1, 1 - pl.hop / .14); const e = 1 - (1 - u) * (1 - u); pl.x = pl.fx + (pl.tx - pl.fx) * e; pl.y = pl.fy + (pl.ty - pl.fy) * e; if (pl.hop <= 0) { pl.x = pl.tx; pl.y = pl.ty; for (let k = 0; k < 4; k++) dust.push({ x: pl.x + rnd(-3, 3), y: pl.y, vx: rnd(-9, 9), vy: rnd(-5, -1), t: .35 }); } }
      for (const p of dust) { p.t -= dt0; p.x += p.vx * dt0; p.y += p.vy * dt0; } dust = dust.filter((p) => p.t > 0);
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
      if (play && !finished && intro <= 0) creep += dt * (2.6 + d * 4);
      const creepY = laneY(1) - creep, want = Math.min(target, creepY); camY = Math.min(camY, camY + (want - camY) * Math.min(1, dt0 * 4)); /* 카메라는 앞으로만 */
      if (play && pl.dead <= 0 && pl.inv <= 0 && !finished && pl.y > camY + H * .5 - 6) hit('뒤처졌어요! 조금 더 서둘러요', true);
      const S = (y) => y - camY + H * .5; // 세계 → 화면

      q.save(); q.scale(Z, Z); if (X.shk > 0) { q.translate((Math.random() - .5) * X.shk * 2.5, (Math.random() - .5) * X.shk); X.shk = Math.max(0, X.shk - dt0 * 2.5); }
      P(C.bg, 0, 0, W, H);
      const i0 = Math.max(0, Math.floor(-(camY + H * .5) / LH) - 1), i1 = Math.min(lanes.length - 1, Math.ceil(-(camY - H * .5) / LH) + 1);
      const i1b = Math.ceil(-(camY - H * .5) / LH) + 2;
      for (let i = Math.floor(-(camY + H * .5) / LH) - 1; i < 0; i++) { const top = S(laneY(i)) - LH; P(i % 2 ? C.pave : C.pave2, 0, top, W, LH); } /* 출발 도시 아래쪽 */
      for (let i = END + 1; i <= i1b; i++) { const y = S(laneY(i)), top = y - LH; P('#b8a27a', 0, top, W, LH); q.fillStyle = 'rgba(80,60,40,.28)'; for (let c = -1; c < 10; c++) q.fillRect(c * 16 + (i % 2) * 8, top + LH - 1, 15, .6); q.fillRect(0, top + LH - 1, W, .5);
        if (i === END + 1) { q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(0, top + LH - 1, W, 2); rr(W / 2 - 10, top - 6, 20, LH + 6, 9, '#4a3626'); rr(W / 2 - 8, top - 4, 16, LH + 4, 7.5, '#ffd88a'); q.fillStyle = 'rgba(255,240,200,.5)'; q.fillRect(W / 2 - 1, top - 2, 2, LH + 2); txt('안티오키아', W / 2, top - 8, 5, '#ffe2a8'); } } /* 마지막 도시 위: 안티오키아 성벽과 열린 성문 */
      for (let i = i0; i <= i1; i++) { const Ln = lanes[i]; if (!Ln) continue; const y = S(laneY(i)), top = y - LH, below = lanes[i - 1], above = lanes[i + 1];
        if (Ln.t === 'grass') { P(i % 2 ? C.gA : C.gB, 0, top, W, LH); q.fillStyle = C.gTuft; for (let k = 0; k < 7; k++) { const gx = hh(i, k) * W, gy = top + 2 + hh(k, i) * (LH - 4); q.fillRect(gx, gy, .6, 1.6); q.fillRect(gx + 1, gy + .4, .6, 1.2); } if (hh(i, 9) < .5) { const fx = hh(i, 11) * W; q.fillStyle = hh(i, 12) < .5 ? '#f2e6c4' : '#e8a0a0'; q.fillRect(fx, top + 5, 1, 1); q.fillRect(fx + 5, top + 8, 1, 1); } }
        else if (Ln.t === 'road') { P(C.road, 0, top, W, LH); q.fillStyle = C.rut; q.fillRect(0, top + 3, W, 1); q.fillRect(0, top + LH - 4, W, 1); for (let k = 0; k < 6; k++) { q.fillStyle = 'rgba(255,240,210,.18)'; q.fillRect(hh(i, k) * W, top + 5 + (k % 3), 2, .6); } if (above && above.t === 'road') { q.fillStyle = 'rgba(120,92,56,.35)'; for (let x = 2; x < W; x += 8) q.fillRect(x, top, 4, .5); } }
        else if (Ln.t === 'river') { const g = q.createLinearGradient(0, top, 0, top + LH); g.addColorStop(0, C.waterD); g.addColorStop(1, C.water); q.fillStyle = g; q.fillRect(0, top, W, LH); for (let k = 0; k < 6; k++) { const wx = ((hh(i, k) * W + tt * 7 * Ln.dir) % W + W) % W; q.fillStyle = `rgba(255,255,255,${.12 + .1 * Math.sin(tt * 3 + k + i)})`; q.fillRect(wx, top + 3 + (k % 3) * 3, 4 + (k % 2) * 2, .5); }
          if (!above || above.t !== 'river') { q.fillStyle = C.bank; q.fillRect(0, top, W, 1.2); q.fillStyle = 'rgba(255,255,255,.25)'; q.fillRect(0, top + 1.2, W, .5); } if (!below || below.t !== 'river') { q.fillStyle = 'rgba(20,50,60,.35)'; q.fillRect(0, top + LH - 1, W, 1); } }
        else if (Ln.t === 'legion') { P(C.via, 0, top, W, LH); q.fillStyle = C.viaJ; for (let r = 0; r < 2; r++) { q.fillRect(0, top + r * 6, W, .5); for (let x = (r * 5) % 10; x < W; x += 10) q.fillRect(x, top + r * 6, .5, 6); } q.fillStyle = '#c9b48a'; q.fillRect(0, top, W, .8);
          if (Ln.warn > 0) { const a = .35 + .3 * Math.sin(tt * 20); P(`rgba(214,64,44,${a})`, 0, top, W, LH); rr(W / 2 - 36, top + 2, 72, 8, 4, 'rgba(60,10,6,.75)'); txt('⚠ 로마 군단이 지나가요', W / 2, top + 7.8, 5, '#fff'); } }
        else if (Ln.t === 'town') { P(i % 2 ? C.pave : C.pave2, 0, top, W, LH); q.fillStyle = 'rgba(120,96,62,.22)'; q.fillRect(0, top + LH - .5, W, .5); for (let k = 0; k < 7; k++) q.fillRect(((k * 19 + (i % 2) * 9) % W), top, .5, LH); }
        /* 줄마다 앞면 그늘(블록처럼 보이게) */
        if (below && below.t !== Ln.t && Ln.t !== 'river') { q.fillStyle = Ln.t === 'grass' ? C.gSide : Ln.t === 'town' ? C.paveSide : C.roadSide; q.fillRect(0, top + LH - 1.2, W, 1.2); }
        if (Ln.t === 'town' && Ln.row === 0 && i > 0) { tower(0, top); tower(W - CW, top); } }
      // 물건·사람(아래 줄부터 그려야 겹침이 자연스럽다)
      for (let i = i1; i >= i0; i--) { const Ln = lanes[i]; if (!Ln) continue; const y = S(laneY(i)) - 1.5;
        if (Ln.t === 'grass') { for (const c of Ln.trees) { const h0 = hh(i, c); (h0 < .45 ? olive : h0 < .7 ? cypress : rock)(c * CW + CW / 2, y); } if (Ln.scroll >= 0) { const sx2 = Ln.scroll * CW + CW / 2, b = Math.sin(tt * 4 + i) * 1; const gl = .35 + .25 * Math.sin(tt * 5 + i); ell(sx2, y - 4 + b, 6, 4, `rgba(255,220,130,${gl * .45})`); ell(sx2, y + .3, 3.5, 1, 'rgba(0,0,0,.2)'); rr(sx2 - 3, y - 6.5 + b, 6, 4, .6, '#f3e7c8'); q.fillStyle = 'rgba(120,90,50,.5)'; q.fillRect(sx2 - 2, y - 5.2 + b, 4, .4); q.fillRect(sx2 - 2, y - 4 + b, 3, .4); rr(sx2 - 4.2, y - 7.2 + b, 1.8, 5.4, .9, '#a8763e'); rr(sx2 + 2.4, y - 7.2 + b, 1.8, 5.4, .9, '#a8763e'); } }
        if (Ln.t === 'river') for (const o of Ln.logs) logDraw(o.x, y + .5, Ln.len);
        if (Ln.t === 'road') for (const o of Ln.obs) { if (Ln.k === 'cart') cart(o.x, y, Ln.dir); else if (Ln.k === 'rider') rider(o.x, y, Ln.dir, tt); else fig('t_cape', o.x, y, Ln.dir, 1.35, { tx: o.x - Ln.dir * 4 }); }
        if (Ln.t === 'legion' && Ln.x > -300 && Ln.x < W + 300) for (let k = -6; k <= 6; k++) { const lx = Ln.x - k * 13 * Ln.dir; if (lx > -12 && lx < W + 12) { fig('t_soldier', lx, y, Ln.dir, 1.4, { tx: lx - Ln.dir * 4 }); if (k === 0) P('#c9a14e', lx - .5, y - 26, 1, 10); } }
        if (Ln.t === 'town' && Ln.row === (Ln.tw === 0 ? 4 : 2)) { const tw = TOWNS[Ln.tw]; q.font = `700 6px ${FONT}`; const tw2 = Math.max(44, q.measureText(tw.n).width + 16); const on = (i === pl.lane || (pl.hop > 0 && i === Math.round(-pl.fy / LH))) && Math.abs(pl.x - W / 2) < tw2 / 2 + 7; q.globalAlpha = on ? .3 : 1; /* 바오로가 이름판 줄을 지날 때는 흐리게 — 바오로 그림 뒤로 글자가 비쳐 지저분하지 않게 */ rr(W / 2 - tw2 / 2, y - 11.5, tw2, 11, 5.5, 'rgba(36,24,14,.82)', 'rgba(226,182,92,.7)', .6); txt(tw.n, W / 2, y - 4.1, 6, '#ffe2a8'); q.globalAlpha = 1; } /* 도시 이름은 그 줄 바닥에 — 위 줄의 제자·바오로를 가리지 않게 */
        for (const dd of DIS) if (dd.lane === i) { const dx = dd.col * CW + CW / 2; fig(dd.ai, dx, y, -1, 1.45, dd.ok ? { pose: dd.elder ? 'arms' : 'kneel' } : {}); const by = y - 25 + (dd.ok ? 0 : Math.sin(tt * 3 + dd.col) * .8); if (!dd.ok) { ell(dx, y + .3, 4, 1.2, 'rgba(0,0,0,.18)'); rr(dx - 4.5, by - 4.5, 9, 7, 3.5, dd.elder ? '#ffe7a6' : '#fff8ea', 'rgba(80,60,30,.5)', .4); q.fillStyle = dd.elder ? '#ffe7a6' : '#fff8ea'; q.beginPath(); q.moveTo(dx - 1, by + 2.3); q.lineTo(dx + 1.2, by + 2.3); q.lineTo(dx, by + 4); q.fill(); txt(dd.elder ? '★' : '…', dx, by + 1.2, 5, dd.elder ? '#b07a12' : '#6a5030'); } else txt('♥', dx, by, 6, '#e25a6a'); }
        if (i === pl.lane || (pl.hop > 0 && i === Math.round(-pl.fy / LH))) { if (i === pl.lane) { const jump = pl.hop > 0 ? Math.sin((1 - pl.hop / .14) * Math.PI) * 4 : 0, blink = pl.inv > 0 && Math.floor(pl.inv * 10) % 2; const py = S(pl.y) - 1.5 - jump;
            const gy = S(pl.y) - 1; ell(pl.x - pl.face * 3, gy + .6, 7 - jump * .6, 1.8 - jump * .15, 'rgba(0,0,0,.25)'); for (const p of dust) { q.fillStyle = `rgba(240,225,190,${p.t * 2})`; q.fillRect(p.x, S(p.y) - 1.5, 1.2, 1.2); }
            if (pl.dead > 0) { txt('✕', pl.x, py - 14, 7, '#ff8a6a'); } else if (!blink) { fig('barn', pl.x - pl.face * 6, py + 1, pl.face, 1.35); fig('paul', pl.x, py, pl.face, 1.5); } } } }
      /* 저녁 햇살과 가장자리 그늘 */
      { const g = q.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,190,110,.10)'); g.addColorStop(.5, 'rgba(255,190,110,0)'); g.addColorStop(1, 'rgba(30,20,40,.18)'); q.fillStyle = g; q.fillRect(0, 0, W, H);
        const v = q.createRadialGradient(W / 2, H * .55, H * .25, W / 2, H * .55, H * .8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,6,4,.35)'); q.fillStyle = v; q.fillRect(0, 0, W, H); }
      // 위: 진행 막대(도시 표시) — 시작 전 화면에서는 그리지 않음(제목 글자와 겹치지 않게)
      if (state !== 'ready') { const g = q.createLinearGradient(0, 0, 0, 16); g.addColorStop(0, 'rgba(14,10,8,.85)'); g.addColorStop(1, 'rgba(14,10,8,0)'); q.fillStyle = g; q.fillRect(0, 0, W, 18);
        rr(3, 2, 29, 9, 4.5, 'rgba(255,255,255,.08)', 'rgba(255,176,176,.35)', .4); txt(`♥ ${cheered}/${TOTD}`, 17.5, 8.5, 5.6, '#ffc0c0');
        const sc = `${scoreNow()}`; rr(W - 32, 2, 29, 9, 4.5, 'rgba(255,255,255,.08)', 'rgba(255,214,120,.35)', .4); txt(sc, W - 17.5, 8.5, 5.6, '#ffe2a8');
        const x0 = 37, x1 = W - 37, pr = Math.min(1, best / END), px = x0 + (x1 - x0) * Math.min(1, -pl.y / LH / END); rr(x0, 5.4, x1 - x0, 1.4, .7, 'rgba(255,255,255,.14)'); rr(x0, 5.4, Math.max(1.4, (x1 - x0) * pr), 1.4, .7, '#e2b65c');
        TOWNS.forEach((tw, ti) => { const tx = x0 + (x1 - x0) * tw.at / END; ell(tx, 6.1, 1.9, 1.9, ti <= townShown ? '#ffd27a' : '#55505a'); ell(tx, 6.1, .8, .8, ti <= townShown ? '#fff4d0' : '#7a7480'); });
        ell(px, 6.1, 2.6, 2.6, 'rgba(255,220,140,.35)'); ell(px, 6.1, 1.4, 1.4, '#fff'); txt(TOWNS[Math.min(3, townShown + (townShown < 3 ? 1 : 0))].n.replace('피시디아 ', ''), W / 2, 15.4, 5.6, 'rgba(255,236,200,.85)', 'center', 600); }
      if (msgT > 0 && state !== 'ready') { const a = Math.min(1, msgT * 2); q.globalAlpha = a; q.font = `700 5.4px ${FONT}`; const mw = Math.min(W - 10, q.measureText(msg).width + 14); rr(W / 2 - mw / 2, H * .2, mw, 11, 5.5, 'rgba(28,18,10,.84)', 'rgba(226,182,92,.6)', .5); txt(msg, W / 2, H * .2 + 7.6, 5.4, '#ffe2a8'); q.globalAlpha = 1; }
      if (state === 'ready') { const g = q.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(10,6,4,.8)'); g.addColorStop(1, 'rgba(10,6,4,.92)'); q.fillStyle = g; q.fillRect(0, 0, W, H);
        txt('사도 14,21-23', W / 2, H * .34 - 1, 5.6, '#cdbb98', 'center', 500); txt('왔던 길로 다시', W / 2, H * .34 + 13, 11, '#ffe2a8', 'center', 900);
        q.fillStyle = 'rgba(226,182,92,.6)'; q.fillRect(W / 2 - 14, H * .34 + 18, 28, .5); txt('데르베 · 리스트라 · 이코니온 · 안티오키아', W / 2, H * .34 + 26, 5.6, '#e8dcc4', 'center', 500);
        rr(W / 2 - 30, H * .34 + 34, 60, 12, 6, `rgba(226,182,92,${.75 + .2 * Math.sin(tt * 4)})`); txt('눌러서 시작', W / 2, H * .34 + 42.1, 5.8, '#2a1a0a', 'center', 800); }
      else if (cd > 0) { const by = H * .3; rr(10, by, W - 20, 56, 6, 'rgba(20,13,8,.97)', 'rgba(226,182,92,.55)', .5); /* 거의 불투명 — 뒤 도시 이름·인물이 안내 글자와 겹쳐 보이지 않게 */
        [['누르기', '한 칸 앞으로'], ['옆으로 밀기', '옆으로 (양끝 눌러도)'], ['피하기', '수레 · 말 · 강도 · 로마 군단'], ['강', '통나무를 밟고 건너요'], ['도시', '‘…’ 뜬 제자를 찾아 격려']].forEach(([k, v], n) => { txt(k, 40, by + 10 + n * 7.6, 4.6, '#e2b65c', 'right', 700); txt(v, 44, by + 10 + n * 7.6, 4.6, '#f4ecdd', 'left', 500); });
        const n = cd > 2.4 ? '' : String(Math.ceil(cd)); txt(n || '머뭇거리면 화면이 밀려 와요', W / 2, by + 51, n ? 7 : 4.6, n ? '#ffe2a8' : '#cdbb98', 'center', n ? 900 : 500); }
      q.restore(); X.drawParts(dt0);
    });
  };
})();

/* ── 놀이 정보 (공통 파일이 이것을 읽어 씀: 앨범 이름·태그·썸네일, 명예의 전당, 순위, 음악·효과음, 가로 화면) ──
   name: 이름(명예의 전당·관리자)  alias: 이야기 제목이 없을 때 앨범 이름  rank: 순위 서버 이름(영문자만, 기본=놀이 이름, 0이면 순위 없음)
   kind: '점수'(높을수록 위, 기본) / '시간'(빠를수록 위)  land: 가로 큰 화면  side: 큰 화면 양옆 버튼 안내  music·sfx: 시작할 때 음악·효과음
   thumb: 앨범 그림(bg/<thumb>.png)  screen·t: 앨범 태그·걸리는 시간  order: 명예의 전당 순서  fame: 명예의 전당 줄을 직접 줄 때
   새 순위 놀이는 순위 서버(Apps Script)의 점수게임_·최소초·최대점에도 총괄 창이 한 줄 넣어야 기록이 올라가요. */
(window.PAUL_MINI_META = window.PAUL_MINI_META || {}).revisit = {"name": "왔던 길로 다시", "thumb": "th_revisit", "screen": "세로 큰 화면", "t": "약 2분", "order": 5};
