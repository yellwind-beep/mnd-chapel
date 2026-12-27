/* 바오로의 길 새 놀이 — 이 파일만 고치면 된다(작업 창: game/letters 브랜치). 공통 도구는 _kit.js(PaulKit). */
(function () {
  const M = window.PaulMinis; const { kit, R, RI, pick, shuf, img } = window.PaulKit;
  /* 11. 로마 — 편지 짝 맞추기: 바오로의 편지와 받는 교회를 짝짓는다 */
  M.letters = (A) => { const K = kit(A), { W, H, P } = A; const PR = [['로마서', '로마'], ['코린토서', '코린토'], ['갈라티아서', '갈라티아'], ['에페소서', '에페소'], ['필리피서', '필리피'], ['콜로새서', '콜로새']]; const cards = shuf(PR.flatMap(([a, b], i) => [{ t: a, i, l: 1 }, { t: b, i, l: 0 }])); cards.forEach((c, k) => { c.x = 14 + (k % 6) * 29; c.y = 22 + Math.floor(k / 6) * 40; c.o = 0; c.m = 0; });
    let open = [], flips = 0, pairs = 0, lock = 0;
    K.tap((pt) => { if (lock > 0) return; const c = cards.find((c) => !c.m && !c.o && pt.x > c.x && pt.x < c.x + 26 && pt.y > c.y && pt.y < c.y + 34); if (!c) return; c.o = 1; open.push(c); A.tone(520, .03); if (open.length === 2) { flips++; const [a, b] = open; if (a.i === b.i) { a.m = b.m = 1; pairs++; open = []; A.pop(`${PR[a.i][0]} → ${PR[a.i][1]} 교회`, 'pf', 50, 20); A.tone(780, .1); } else { lock = .8; } } });
    K.run((dt) => { if (lock > 0) { lock -= dt; if (lock <= 0) { open.forEach((c) => { c.o = 0; }); open = []; } }
      K.bg('rome', .45); for (const c of cards) { const up = c.o || c.m; K.rr(c.x, c.y, 26, 34, 3, up ? (c.l ? '#efe2c4' : '#d8e8f0') : '#6a4a2a', c.m ? '#ffd27a' : '#3a2a1a'); if (up) { K.txt(c.l ? '✉' : '⛪', c.x + 13, c.y + 14, 9, c.l ? '#8a3a2a' : '#2a4a6a'); A.q.font = '700 5.2px sans-serif'; A.q.textAlign = 'center'; A.q.fillStyle = '#2a1a10'; A.q.fillText(c.t, c.x + 13, c.y + 26); A.q.textAlign = 'left'; } else K.txt('✝', c.x + 13, c.y + 21, 8, '#c9a46a'); }
      A.hud.innerHTML = `<span>맞춘 짝 <b>${pairs}</b>/6</span><span>뒤집기 <b>${flips}</b></span>`;
      if (pairs >= 6) K.end(Math.min(1, 9 / flips), ['편지마다 받을 교회를 다 맞췄어요. 사슬에 묶여도 말씀은 묶이지 않아요.', '편지를 모두 제자리로 보냈어요.', '헷갈렸지만 모든 편지가 교회에 닿았어요.']);
    }); };
  window.PAUL_MINI_AT.rome = { before: { verse: 'useful' }, step: { play: 'letters', title: '편지 짝 맞추기', desc: '카드를 두 장씩 뒤집어 편지와 받는 교회를 짝지어요.', cite: '사도 28,30-31', bg: 'rome' } };
})();
