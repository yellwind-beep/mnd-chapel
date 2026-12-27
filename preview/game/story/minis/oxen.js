/* 바오로의 길 새 놀이 — 이 파일만 고치면 된다(작업 창: game/oxen 브랜치). 공통 도구는 _kit.js(PaulKit). */
(function () {
  const M = window.PaulMinis; const { kit, R, RI, pick, shuf, img } = window.PaulKit;
  /* 12. 리스트라 — 황소를 돌려보내라 (사도 14,13-15): 제단으로 끌려오는 화환 두른 황소를 눌러 돌려보낸다 */
  M.oxen = (A) => { const K = kit(A), { W, H, P } = A; let T = 28, ox = [], sp = .4, back = 0, miss = 0;
    K.tap((pt) => { const o = ox.find((o) => !o.back && Math.abs(pt.x - o.x) < 13 && Math.abs(pt.y - (o.y - 6)) < 12); if (o) { o.back = 1; back++; A.pop('우리도 똑같은 사람입니다!', 'gd', o.x / W * 100, 30); A.tone(560, .06); } });
    K.run((dt) => { T -= dt; sp -= dt; if (sp <= 0 && T > 2) { ox.push({ x: W + 12, y: pick([80, 92, 104]), v: R(18, 26) + (28 - T) * .9 }); sp = Math.max(.6, 1.5 - (28 - T) * .03) + R(0, .4); }
      K.bg('city', .15); P('#c9b48a', 8, 70, 18, 18); P('#e9d8b0', 6, 66, 22, 5); for (let i = 0; i < 4; i++) P(pick(['#ff9a3a', '#ffd27a']), 12 + R(0, 10), 62 - R(0, 6), 2, 3); K.man('paul', 36, 104, 1, 2, { pose: 'arms' }); K.man('barn', 34, 86, 1, 2);
      for (const o of ox) { o.x += (o.back ? 1.6 : -1) * o.v * dt; if (!o.back && o.x < 30) { o.back = 1; miss++; A.pop('제물이 바쳐질 뻔!', 'ms', 20, 40); A.buzz(40); }
        const x = o.x, y = o.y, d = o.back ? 1 : -1; P('#6a4a32', x - 10, y - 12, 20, 9); P('#5a3a22', x + d * 10 - 3, y - 15, 6, 7); P('#e8e0c8', x + d * 12 - 1, y - 17, 2, 3); P('#3a2a1a', x - 8, y - 3, 2, 4); P('#3a2a1a', x + 6, y - 3, 2, 4); P('#3a2a1a', x - 3, y - 3, 2, 4); P('#3a2a1a', x + 2, y - 3, 2, 4); for (let i = 0; i < 4; i++) P(pick(['#e24a6a', '#ffd27a', '#7ac46a']), x - 8 + i * 4, y - 13, 3, 2); }
      ox = ox.filter((o) => o.x < W + 20); K.bar(T / 28);
      A.hud.innerHTML = `<span>돌려보냄 <b>${back}</b></span><span>바쳐질 뻔 <b>${miss}</b></span>`;
      if (T <= 0 && ox.every((o) => o.back || o.x > W)) K.end(back / (back + miss || 1), ['제물 바치기를 모두 막았어요. “하느님께로 돌아오라고 기쁜 소식을 전합니다.”', '거의 다 막았어요. 군중을 겨우 말렸어요.', '군중을 말리기 쉽지 않았지만 끝까지 외쳤어요.']);
    }); };
  window.PAUL_MINI_AT.lystra = { before: { verse: 'human' }, step: { play: 'oxen', title: '황소를 돌려보내라', desc: '제단으로 끌려오는 화환 두른 황소를 눌러 돌려보내요.', cite: '사도 14,13-18', bg: 'city' } };
})();
