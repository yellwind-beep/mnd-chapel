/* 바오로의 길 새 놀이 — 이 파일만 고치면 된다(작업 창: game/lights 브랜치). 공통 도구는 _kit.js(PaulKit). */
(function () {
  const M = window.PaulMinis; const { kit, R, RI, pick, shuf, img } = window.PaulKit;
  /* 14. 안티오키아 — 빛을 전하라 (사도 13,47): 차례로 켜지는 등불을 기억해 같은 순서로 누른다 */
  M.lights = (A) => { const K = kit(A), { W, H, P, q } = A; const LX = [36, 66, 96, 126, 156]; let seq = [], show = 0, si = 0, inp = 0, glow = [0, 0, 0, 0, 0], round = 0, best = 0, state = 'wait', wt = 1, fails = 0;
    const nextRound = () => { round++; seq.push(RI(0, 4)); state = 'show'; si = 0; show = .5; inp = 0; };
    K.tap((pt) => { if (state !== 'in') return; const i = LX.findIndex((x) => Math.abs(pt.x - x) < 14 && pt.y > 40 && pt.y < 100); if (i < 0) return; glow[i] = .35; A.tone(400 + i * 90, .12); if (seq[inp] === i) { inp++; if (inp >= seq.length) { best = round; A.pop(`${round}개 성공!`, 'pf', 50, 25); state = 'wait'; wt = .8; } } else { fails++; A.pop('순서가 달라요', 'ms', 50, 25); A.buzz(40); if (fails >= 2) state = 'end'; else { state = 'show'; si = 0; show = .8; inp = 0; } } });
    K.run((dt) => { for (let i = 0; i < 5; i++) glow[i] = Math.max(0, glow[i] - dt);
      if (state === 'wait') { wt -= dt; if (wt <= 0) { if (round >= 7) state = 'end'; else nextRound(); } }
      else if (state === 'show') { show -= dt; if (show <= 0) { if (si < seq.length) { glow[seq[si]] = .45; A.tone(400 + seq[si] * 90, .12); si++; show = .6; } else state = 'in'; } }
      K.bg('city', .65); for (let i = 0; i < 5; i++) { const x = LX[i], g = glow[i]; if (g > 0) { const gr = q.createRadialGradient(x, 62, 1, x, 62, 26); gr.addColorStop(0, `rgba(255,220,130,${g * 2})`); gr.addColorStop(1, 'rgba(255,220,130,0)'); q.fillStyle = gr; q.fillRect(x - 26, 36, 52, 52); } P('#6a5a3a', x - 1, 70, 2, 26); P('#8a7a5a', x - 6, 94, 12, 3); P(g > 0 ? '#fff0b0' : '#5a4a32', x - 4, 58, 8, 10); P('#3a2a1a', x - 5, 56, 10, 2); }
      K.man('paul', 18, 106, 1, 1.8); K.man('barn', 176, 106, -1, 1.8);
      K.txt(state === 'show' ? '잘 보세요…' : state === 'in' ? '같은 순서로 누르세요' : '', W / 2, 24, 7, '#ffe2a8');
      A.hud.innerHTML = `<span>등불 <b>${seq.length}</b>개</span><span>틀림 <b>${fails}</b>/2</span>`;
      if (state === 'end') K.end(best / 7, ['일곱 개의 빛을 모두 전했어요. 땅 끝까지 빛이 되라는 말씀처럼요.', '여러 등불에 빛을 전했어요.', '빛을 전하는 일은 한 등불부터 시작돼요.']);
    }); };
  window.PAUL_MINI_AT.antioch = { before: { verse: 'light' }, step: { play: 'lights', title: '빛을 전하라', desc: '차례로 켜지는 등불을 기억해 같은 순서로 눌러요.', cite: '사도 13,47', bg: 'city' } };
})();
