/* 바오로의 길 새 놀이 — 이 파일만 고치면 된다(작업 창: game/runner 브랜치). 공통 도구는 _kit.js(PaulKit). */
(function () {
  const M = window.PaulMinis; const { kit, R, RI, pick, shuf, img } = window.PaulKit;
  /* 9. 카이사리아 — 조카의 달음질 (사도 23,16): 세 갈래 길에서 음모자들을 피해 천인대장에게 달려간다 */
  M.runner = (A) => { const K = kit(A), { W, H, P } = A; let lane = 1, dist = 0, ob = [], sp = 1, hits = 0, inv = 0; const GOAL = 900, LY = [70, 86, 102];
    const mv = (d) => { lane = Math.max(0, Math.min(2, lane + d)); };
    K.btn('▲ 위로', () => mv(-1)); K.btn('▼ 아래로', () => mv(1)); K.tap((pt) => mv(pt.y < LY[lane] - 6 ? -1 : 1));
    K.run((dt) => { const v = 70 + dist / GOAL * 40; dist += v * dt; sp -= dt; if (sp <= 0 && dist < GOAL - 60) { const l = RI(0, 2); ob.push({ x: W + 10, l, k: Math.random() < .7 ? 't_cape' : 'cart' }); if (Math.random() < .35) ob.push({ x: W + 10, l: (l + RI(1, 2)) % 3, k: 't_cape' }); sp = Math.max(.55, 1.2 - dist / GOAL * .5) + R(0, .3); } if (inv > 0) inv -= dt;
      K.bg('city', .15); for (const y of LY) { P('rgba(30,20,10,.28)', 0, y - 7, W, 9); P('rgba(255,240,200,.25)', 0, y + 2, W, 1); }
      for (const o of ob) { o.x -= v * dt; if (!o.hit && inv <= 0 && o.l === lane && Math.abs(o.x - 40) < 9) { o.hit = 1; hits++; inv = 1; A.pop('붙잡힐 뻔!', 'ms', 30, 40); A.buzz(40); } if (o.k === 'cart') { P('#7a5a3a', o.x - 9, LY[o.l] - 9, 18, 7); P('#3a2a1a', o.x - 7, LY[o.l] - 2, 4, 4); P('#3a2a1a', o.x + 3, LY[o.l] - 2, 4, 4); } else K.man('t_cape', o.x, LY[o.l], -1, 1.8); }
      ob = ob.filter((o) => o.x > -20); if (!(inv > 0 && Math.floor(inv * 10) % 2)) K.man('t_boy', 40, LY[lane], 1, 1.8, { walk: 1 });
      if (dist >= GOAL - 40) K.man('t_soldier', W - (dist - GOAL + 40) * .5 - 10, LY[1], -1, 2);
      K.bar(dist / GOAL); A.hud.innerHTML = `<span>남은 거리 <b>${Math.max(0, Math.round((GOAL - dist) / 10))}</b></span><span>붙잡힐 뻔 <b>${hits}</b></span>`;
      if (dist >= GOAL) K.end(1 - hits * .18, ['한 번도 붙잡히지 않고 소식을 전했어요. 바오로의 목숨을 구했어요.', '아슬아슬했지만 천인대장에게 닿았어요.', '여러 번 붙잡힐 뻔했지만 끝내 소식을 전했어요.']);
    }); };
  window.PAUL_MINI_AT.caesarea = { before: { place: '카이사리아, 총독 관저' }, step: { play: 'runner', title: '조카의 달음질', desc: '바오로를 죽이려는 음모를 알리러 달려요. 위·아래로 길을 바꿔 피해요.', cite: '사도 23,16-22', bg: 'city' } };
})();
