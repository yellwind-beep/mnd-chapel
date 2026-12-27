/* 바오로의 길 새 놀이 — 이 파일만 고치면 된다(작업 창: game/stitch 브랜치). 공통 도구는 _kit.js(PaulKit). */
(function () {
  const M = window.PaulMinis; const { kit, R, RI, pick, shuf, img } = window.PaulKit;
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
  window.PAUL_MINI_AT.corinth = { before: { verse: 'tent' }, step: { play: 'stitch', title: '천막 꿰매기', desc: '반짝이는 바늘땀부터 차례로 손가락으로 따라 그어요.', cite: '사도 18,3', bg: 'workshop' } };
})();
