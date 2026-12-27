/* 바오로의 길 새 놀이 — 이 파일만 고치면 된다(작업 창: game/revisit 브랜치). 공통 도구는 _kit.js(PaulKit). */
(function () {
  const M = window.PaulMinis; const { kit, R, RI, pick, shuf, img } = window.PaulKit;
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
  window.PAUL_MINI_AT.derbe = { before: { verse: 'many' }, step: { play: 'revisit', title: '왔던 길로 다시', desc: '지나온 도시를 차례로 눌러 찾아가고, 제자들을 모두 눌러 격려해요.', cite: '사도 14,21-22', bg: 'road' } };
})();
