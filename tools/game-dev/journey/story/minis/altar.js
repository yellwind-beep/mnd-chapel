/* 바오로의 길 새 놀이 — 이 파일만 고치면 된다(작업 창: game/altar 브랜치). 공통 도구는 _kit.js(PaulKit). */
(function () {
  const M = window.PaulMinis; const { kit, R, RI, pick, shuf, img } = window.PaulKit;
  /* 5. 아테네 — 알지 못하는 신의 제단 (사도 17,23): 많은 제단 가운데 그 글씨가 새겨진 제단을 찾는다
     4×3 칸의 큰 제단(글씨 약 10px), 틀리면 그 신 이름을 우리말로, 시간이 지나면 정답 제단을 잠깐 비춰 줌,
     4판부터는 비슷한 '알지 못하는 신들에게'(여럿) 제단이 하나 섞임 */
  M.altar = (A) => { const K = kit(A), { W, H, P, q } = A;
    const NAMES = { 'ΑΘΗΝΑ': '아테나', 'ΖΕΥΣ': '제우스', 'ΕΡΜΗΣ': '헤르메스', 'ΑΠΟΛΛΩΝ': '아폴론', 'ΑΡΤΕΜΙΣ': '아르테미스', 'ΠΟΣΕΙΔΩΝ': '포세이돈', 'ΗΡΑ': '헤라', 'ΑΡΗΣ': '아레스' };
    const TG = 'ΑΓΝΩΣΤΩ ΘΕΩ', DECOY = 'ΑΓΝΩΣΤΟΙΣ ΘΕΟΙΣ', NR = 5, COLS = 4, CX = [30, 74, 118, 162], CY = [41, 67, 93], AW = 40, AH = 20;
    let round = 0, found = 0, T = 0, rt = 0, rmax = 9, al = [], wrong = 0, hold = 0, glow = null, done = false;
    const setup = () => { round++; if (round > NR) { done = true; al = []; return; } rmax = round >= 4 ? 8 : 9; rt = rmax; al = []; glow = null;
      const n = Math.min(12, 4 + round * 2); const cells = shuf([...Array(12).keys()]).slice(0, n); const pool = shuf(Object.keys(NAMES));
      cells.forEach((c, i) => { const t = i === 0 ? TG : (i === 1 && round >= 4) ? DECOY : pool[(i - 1) % pool.length]; al.push({ x: CX[c % COLS], y: CY[Math.floor(c / COLS)], t, tg: i === 0, sh: 0 }); }); };
    const after = (s) => { hold = s; };
    K.tap((pt) => { if (hold > 0 || done) return; const a = al.find((a) => Math.abs(pt.x - a.x) < AW / 2 + 1 && Math.abs(pt.y - a.y) < AH / 2 + 2); if (!a) return;
      if (a.tg) { found++; glow = a; A.burst(a.x, a.y - 4, '#ffd27a', 14); A.tone(720, .1); A.pop('찾았어요!', 'pf', a.x / W * 100, 30); after(.45); }
      else if (!a.no) { wrong++; a.no = 1; a.sh = .3; rt -= 1.2; A.pop(a.t === DECOY ? '이건 ‘신들에게’ — 여럿이에요' : a.t + ' · ' + NAMES[a.t], 'ms', Math.max(20, Math.min(80, a.x / W * 100)), 30); A.buzz(25); A.tone(180, .08, 'square'); } });
    const fit = (s, mw, sz) => { q.font = `700 ${sz}px serif`; while (sz > 4 && q.measureText(s).width > mw) { sz -= .2; q.font = `700 ${sz}px serif`; } return sz; };
    setup();
    K.run((dt) => { T += dt;
      if (!done) { if (hold > 0) { hold -= dt; if (hold <= 0) setup(); } else { rt -= dt; if (rt <= 0) { glow = al.find((a) => a.tg); A.pop('여기 있었어요', 'ms', glow ? glow.x / W * 100 : 50, 30); after(1); } } }
      K.bg('agora', .25);
      for (const a of al) { const ox = a.sh > 0 ? Math.sin(a.sh * 60) * 1.2 : 0; if (a.sh > 0) a.sh -= dt; const x = a.x + ox, y = a.y, lit = glow === a;
        if (lit) { const g = .5 + .5 * Math.sin(T * 12); q.fillStyle = `rgba(255,214,120,${.35 + .35 * g})`; q.fillRect(x - AW / 2 - 3, y - AH / 2 - 4, AW + 6, AH + 7); }
        P('rgba(0,0,0,.28)', x - AW / 2 + 1, y + AH / 2 - 1, AW, 2);
        { const im = PaulKit.img('../spr/mg/altar.png'); if (im) { q.save(); q.imageSmoothingEnabled = false; if (a.no) q.globalAlpha = .55; q.drawImage(im, x - AW / 2 - 1, y - AH / 2 - 3, AW + 2, AH + 4); q.restore(); } else {         P(a.no ? '#a89e8c' : '#d6ccb6', x - AW / 2 + 1, y - AH / 2 + 2, AW - 2, AH - 4); P('#efe7d4', x - AW / 2 - 1, y - AH / 2 - 1, AW + 2, 3); P('#b3a68c', x - AW / 2, y + AH / 2 - 3, AW, 2); } }
        const w = a.t.split(' '); const sz = fit(w.reduce((m, s) => (s.length > m.length ? s : m), ''), AW - 5, w.length > 1 ? 6.2 : 7);
        q.textAlign = 'center'; q.fillStyle = a.no ? '#6a6050' : '#3e2f20'; w.forEach((s, i) => q.fillText(s, x, y + sz * .38 + (i - (w.length - 1) / 2) * (sz + .6))); q.textAlign = 'left'; }
      P('rgba(0,0,0,.6)', 0, 0, W, 18); K.txt('찾을 글씨:  ' + TG + '  (알지 못하는 신에게)', W / 2, 10, 6.5, '#ffe2a8'); P('#3a3a4a', 6, 14, W - 12, 2); P(rt / rmax < .3 ? '#e2705c' : '#e2b65c', 6, 14, (W - 12) * Math.max(0, rt / rmax), 2);
      A.hud.innerHTML = `<span>${Math.min(round, NR)}/${NR} 제단</span><span>찾음 <b>${found}</b></span>`;
      if (done) K.end(found / NR - wrong * .03, ['다섯 번 모두 그 제단을 찾았어요. 바오로는 바로 거기서 말을 시작했어요.', '몇 번은 놓쳤지만 그 제단을 찾았어요.', '제단이 많았지만 끝까지 찾아보았어요.']);
    }); };
  window.PAUL_MINI_AT.athens = { before: { place: '아레오파고스' }, step: { play: 'altar', title: '알지 못하는 신의 제단', desc: '수많은 제단 가운데 ‘알지 못하는 신에게’라고 새겨진 제단을 찾아 눌러요.', cite: '사도 17,16.23', bg: 'agora' } };
})();
