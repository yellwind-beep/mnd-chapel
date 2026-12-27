/* 바오로의 길 새 놀이 — 이 파일만 고치면 된다(작업 창: game/stack 브랜치). 공통 도구는 _kit.js(PaulKit). */
(function () {
  const M = window.PaulMinis; const { kit, R, RI, pick, shuf, img } = window.PaulKit;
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
  window.PAUL_MINI_AT.miletus = { before: { verse: 'entrust' }, step: { play: 'stack', title: '배에 짐 싣기', desc: '흔들리는 짐이 아래 짐과 겹칠 때 눌러 내려놓아요. 어긋난 만큼 잘려요.', cite: '사도 20,36-38', bg: 'harbor' } };
})();
