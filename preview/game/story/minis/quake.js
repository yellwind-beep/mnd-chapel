/* 바오로의 길 새 놀이 — 이 파일만 고치면 된다(작업 창: game/quake 브랜치). 공통 도구는 _kit.js(PaulKit). */
(function () {
  const M = window.PaulMinis; const { kit, R, RI, pick, shuf, img } = window.PaulKit;
  /* 4. 필리피 — 지진의 밤 (사도 16,26): 땅이 가장 크게 흔들릴 때 눌러 사슬을 끊는다 */
  M.quake = (A) => { const K = kit(A), { W, H, P, q } = A; const C = [['paul', 40], ['silas', 64], ['t_old', 104], ['t_young', 128], ['t_beard', 152]].map(([ai, x]) => ({ ai, x, free: 0 })); let ph = 0, spd = 2.4, tries = 0, hit = 0, shk = 0, cool = 0;
    const go = () => { if (cool > 0) return; const c = C.find((c) => !c.free); if (!c) return; tries++; const v = Math.abs(Math.sin(ph)); if (v > .86) { c.free = 1; hit++; shk = .5; A.burst(c.x, 80, '#ffd27a', 12); A.tone(300, .12, 'sawtooth'); A.pop(v > .96 ? '완벽!' : '끊어졌어요!', 'pf', c.x / W * 100, 40); spd += .35; } else { A.pop('조금 더 크게 흔들릴 때!', 'ms', 50, 30); cool = .5; } };
    K.btn('⛓ 사슬 끊기', go); K.tap(go);
    K.run((dt) => { ph += dt * spd; if (cool > 0) cool -= dt; if (shk > 0) shk -= dt; const v = Math.abs(Math.sin(ph)), ox = (Math.random() - .5) * (v * 3 + shk * 6);
      q.save(); q.translate(ox, 0); K.bg('jail2', .35); for (const c of C) { K.man(c.ai, c.x, 98, 1, 2, c.free ? {} : { pose: 'kneel' }); if (!c.free) { P('#8a8a8a', c.x - 6, 86, 12, 1); P('#6a6a6a', c.x - 1, 70, 1, 16); } else K.txt('✓', c.x, 66, 8, '#9fe08a'); } q.restore();
      P('rgba(0,0,0,.6)', 20, 8, 152, 10); P('#3a3a4a', 22, 10, 148, 6); P('rgba(255,210,120,.5)', 22 + 148 * .86, 10, 148 * .14, 6); P('#ffd27a', 22 + 148 * v - 1, 8, 2, 10); K.txt('흔들림 — 금빛 칸에서 누르기', W / 2, 26, 5.5, '#ffe2a8');
      A.hud.innerHTML = `<span>풀린 사람 <b>${hit}</b>/5</span><span>누른 횟수 <b>${tries}</b></span>`;
      if (hit >= 5) K.end(Math.min(1, 5 / tries + .1), ['한 번에 모든 사슬이 풀렸어요. 그래도 아무도 달아나지 않았어요.', '사슬이 모두 풀렸어요. “우리가 다 여기에 있소.”', '몇 번 만에 사슬이 모두 풀렸어요.']);
    }); };
  window.PAUL_MINI_AT.philippi = { before: { verse: 'here' }, step: { play: 'quake', title: '지진의 밤', desc: '땅이 가장 크게 흔들릴 때(금빛 칸) 눌러 사슬을 끊어요.', cite: '사도 16,26', bg: 'prison' } };
})();
