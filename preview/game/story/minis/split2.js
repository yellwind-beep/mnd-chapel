/* 바오로의 길 새 놀이 — 이 파일만 고치면 된다(작업 창: game/split2 브랜치). 공통 도구는 _kit.js(PaulKit). */
(function () {
  const M = window.PaulMinis; const { kit, R, RI, pick, shuf, img } = window.PaulKit;
  /* 3. 갈라짐 — 두 갈래 길 (사도 15,39-40): 바르나바·마르코는 배로(왼쪽), 바오로·실라스는 길로(오른쪽) */
  M.split2 = (A) => { const K = kit(A), { W, H, P } = A; const L = ['barn', 'mark'], Rr = ['paul', 'silas']; let n = 0, ok = 0, miss = 0, cur = null, sp = 26; const N = 18;
    const nxt = () => { if (n >= N) { cur = null; return; } n++; const ai = pick([...L, ...Rr]); cur = { ai, y: 18, x: 96, go: 0 }; };
    const send = (d) => { if (!cur || cur.go) return; const right = Rr.includes(cur.ai); if ((d > 0) === right) { ok++; A.tone(600, .06); } else { miss++; A.pop('반대쪽이에요', 'ms', 50, 30); A.buzz(30); } cur.go = d; sp = Math.min(60, sp + 2); };
    K.btn('◀ 배로 (키프로스)', () => send(-1)); K.btn('길로 (시리아) ▶', () => send(1)); K.tap((pt) => send(pt.x < W / 2 ? -1 : 1)); nxt();
    K.run((dt) => { K.bg('harbor', .15); P('rgba(0,0,0,.35)', 0, 100, W, 12); A.q.fillStyle = 'rgba(255,226,168,.25)'; A.q.fillRect(W / 2 - .5, 14, 1, 86); K.txt('키프로스로 ⛵', 34, 108, 6.5); K.txt('시리아·킬리키아로 🚶', 156, 108, 6.5);
      if (cur) { if (cur.go) { cur.x += cur.go * dt * 120; cur.y += dt * 30; if (cur.x < -10 || cur.x > W + 10) nxt(); } else { cur.y += dt * sp; if (cur.y > 96) { miss++; A.pop('놓쳤어요', 'ms', 50, 40); nxt(); } } if (cur) { K.man(cur.ai, cur.x, cur.y + 18, cur.go || 1, 2.2); K.txt({ barn: '바르나바', mark: '마르코', paul: '바오로', silas: '실라스' }[cur.ai], cur.x, cur.y - 10, 6); } }
      A.hud.innerHTML = `<span>${Math.min(n, N)}/${N}</span><span>맞음 <b>${ok}</b> · 틀림 <b>${miss}</b></span>`;
      if (!cur && n >= N) K.end(ok / N, ['두 팀이 제 길을 갔어요. 갈라져도 복음은 두 배로 퍼졌어요.', '조금 헷갈렸지만 두 길이 열렸어요.', '갈라짐은 아팠지만 하느님은 두 길 모두에 계셨어요.']);
    }); };
  window.PAUL_MINI_AT.split = { before: { place: '여러 해 뒤, 로마' }, step: { play: 'split2', title: '두 갈래 길', desc: '바르나바·마르코는 배로(왼쪽), 바오로·실라스는 길로(오른쪽) 보내요.', cite: '사도 15,39-41', bg: 'harbor' } };
})();
