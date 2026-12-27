/* 바오로의 길 새 놀이 — 이 파일만 고치면 된다(작업 창: game/door 브랜치). 공통 도구는 _kit.js(PaulKit). */
(function () {
  const M = window.PaulMinis; const { kit, R, RI, pick, shuf, img } = window.PaulKit;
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
  window.PAUL_MINI_AT.return = { before: { verse: 'door' }, step: { play: 'door', title: '믿음의 문 열기', desc: '빈칸 옆 조각을 눌러 옮겨 열린 문 그림을 맞춰요.', cite: '사도 14,27', bg: 'upper' } };
})();
