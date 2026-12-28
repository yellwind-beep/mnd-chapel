/* 바오로의 길 — 새 놀이 공통 도구(kit)와 끼워 넣기.  ※ 공통 파일: 총괄 창만 고친다.
   놀이 하나 = 파일 하나: story/minis/<놀이이름>.js 가 PaulMinis.<이름>(놀이)과 PAUL_MINI_AT.<장>(넣을 자리)을 등록한다.
   A: { p, W, H, cv, q, P, pop, burst, drawParts, fig, hud, ctrl, el, finish, loop, buzz, sfx, tone } — story.js play() 가 넘김. */
window.PaulMinis = window.PaulMinis || {}; window.PAUL_MINI_AT = window.PAUL_MINI_AT || {};
(function () {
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
    const end = (sc, msgs) => { if (over) return; over = true; sc = Math.max(0, Math.min(1, sc)); if (A.score) A.score(Math.round(sc * 1000 + Math.max(0, 1 - tt / 90) * 300)); if (window.PaulSFX && sc >= .5) PaulSFX.play('chime', .35); window.__lastMiss = Math.round((1 - sc) * 5); A.pop(sc >= .85 ? '훌륭해요!' : sc >= .5 ? '잘했어요!' : '끝까지 했어요!', 'pf end', 50, 40); setTimeout(() => A.finish(sc, true, msgs[sc >= .85 ? 0 : sc >= .5 ? 1 : 2]), 1100); };
    const run = (fn) => A.loop((dt, t) => { tt = t; if (over) dt = 0; fn(dt, t); A.drawParts(dt); });
    window.__play.win = () => end(1, ['잘했어요!', '잘했어요!', '잘했어요!']);
    return { bg, lp, txt, rr, man, btn, tap, bar, end, run, get over() { return over; }, get tt() { return tt; } };
  }
  window.PaulKit = { kit, R, RI, pick, shuf, img };
})();
window.paulMiniInsert = (C, id) => { const m = window.PAUL_MINI_AT[id]; if (!m || !C || !Array.isArray(C.seq) || C.seq.some((s) => s && s.play === m.step.play)) return; const b = m.before; let i = -1;
  if (b.idx != null) i = b.idx; else i = C.seq.findIndex((s) => s && !Array.isArray(s) && ((b.verse && s.verse === b.verse) || (b.place && s.place && String(s.place).indexOf(b.place) === 0)));
  if (i < 0) i = C.seq.length; C.seq.splice(i, 0, Object.assign({}, m.step)); };
