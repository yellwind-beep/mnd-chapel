/* 바오로의 길 새 놀이 — 이 파일만 고치면 된다(작업 창: game/books 브랜치). 공통 도구는 _kit.js(PaulKit). */
(function () {
  const M = window.PaulMinis; const { kit, R, RI, pick, shuf, img } = window.PaulKit;
  /* 7. 에페소 — 마술책 태우기 (사도 19,19): 마술책만 눌러 불에 넣는다. 성경 두루마리는 누르지 않는다 */
  M.books = (A) => { const K = kit(A), { W, H, P } = A; let T = 30, it = [], sp = .7, ok = 0, bad = 0, miss = 0;
    K.tap((pt) => { const b = it.find((b) => !b.gone && Math.abs(pt.x - b.x) < 9 && Math.abs(pt.y - b.y) < 9); if (!b) return; b.gone = 1; if (b.m) { ok++; b.fly = 1; A.tone(400, .05, 'square'); } else { bad++; A.pop('말씀 두루마리예요!', 'ms', b.x / W * 100, 30); A.buzz(40); } });
    K.run((dt) => { T -= dt; sp -= dt; if (sp <= 0 && T > 1) { it.push({ x: R(20, 172), y: 112, vy: R(-62, -48), m: Math.random() < .72 }); sp = Math.max(.3, .7 - (30 - T) * .012); }
      K.bg('theatre', .3); const fx = W / 2, fy = 102; for (let i = 0; i < 6; i++) P(pick(['#ff9a3a', '#ffd27a', '#e85a2a']), fx - 12 + R(0, 24), fy - R(0, 14), 2, 3); P('#5a3a2a', fx - 14, fy, 28, 4);
      for (const b of it) { if (b.fly) { b.x += (fx - b.x) * dt * 5; b.y += (fy - b.y) * dt * 5; if (Math.abs(b.y - fy) < 3) { b.fly = 0; A.burst(fx, fy - 6, '#ffb84a', 8); } } else if (!b.gone) { b.y += b.vy * dt; b.vy += 40 * dt; if (b.y > 116 && b.vy > 0) { b.gone = 1; if (b.m) miss++; } } if (b.gone && !b.fly) continue;
        if (b.m) { P('#5a2a6a', b.x - 6, b.y - 5, 12, 10); P('#ffd27a', b.x - 1, b.y - 2, 2, 2); P('#ffd27a', b.x + 2, b.y + 1, 1, 1); P('#3a1a4a', b.x - 6, b.y - 5, 1, 10); } else { P('#efe6d0', b.x - 6, b.y - 3, 12, 6); P('#a07a4a', b.x - 7, b.y - 4, 2, 8); P('#a07a4a', b.x + 5, b.y - 4, 2, 8); } }
      it = it.filter((b) => !(b.gone && !b.fly)); K.bar(T / 30);
      A.hud.innerHTML = `<span>태운 마술책 <b>${ok}</b></span><span>놓침 ${miss} · 실수 ${bad}</span>`;
      if (T <= 0) K.end(ok / (ok + miss + bad * 2 || 1), ['마술책을 모두 불에 넣었어요. 주님의 말씀이 힘차게 퍼져요.', '많은 마술책을 태웠어요. 옛 습관을 버리는 용기예요.', '몇 권은 놓쳤지만 버리기로 한 마음이 중요해요.']);
    }); };
  window.PAUL_MINI_AT.ephesus = { before: { idx: 3 }, step: { play: 'books', title: '마술책 태우기', desc: '보랏빛 마술책만 눌러 불에 넣어요. 흰 말씀 두루마리는 누르지 않아요.', cite: '사도 19,18-20', bg: 'theatre' } };
})();
