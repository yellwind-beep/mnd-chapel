/* 바오로의 길 새 놀이 — 이 파일만 고치면 된다(작업 창: game/sound 브랜치). 공통 도구는 _kit.js(PaulKit). */
(function () {
  const M = window.PaulMinis; const { kit, R, RI, pick, shuf, img } = window.PaulKit;
  /* 10. 폭풍 — 물 깊이 재기 (사도 27,28): 추가 바닥에 닿는 순간 눌러 깊이를 잰다 (스무 길 → 열다섯 길) */
  M.sound = (A) => { const K = kit(A), { W, H, P, q } = A; const D = [20, 15, 12, 9]; let r = 0, y = 20, vy = 0, state = 'drop', bot = 0, flash = 0, sc = 0, wait = 0;
    const setR = () => { y = 20; vy = 0; state = 'drop'; bot = 40 + D[r] * 3; flash = 0; };
    const go = () => { if (state !== 'drop' && state !== 'hit') return; const d = Math.abs(y - bot); const s = state === 'hit' ? Math.max(0, 1 - flash * 2.2) : Math.max(0, 1 - d / 14) * .4; sc += s; A.pop(s > .8 ? `딱! ${D[r]}길` : s > .4 ? `${D[r]}길쯤` : '다시 잴게요…', s > .4 ? 'pf' : 'ms', 50, 30); A.tone(300 + s * 400, .1); state = 'pull'; wait = .9; };
    K.btn('✋ 지금! (닿았다)', go); K.tap(go); setR();
    K.run((dt) => { if (state === 'drop') { vy = Math.min(70, vy + dt * 60); y += vy * dt; if (y >= bot) { y = bot; state = 'hit'; flash = 0; } } else if (state === 'hit') { flash += dt; if (flash > .6) { state = 'pull'; wait = .9; A.pop('늦었어요', 'ms', 50, 30); } } else if (state === 'pull') { wait -= dt; y -= dt * 90; if (wait <= 0) { r++; if (r < D.length) setR(); else state = 'end'; } }
      K.bg('storm', .35); const ox = Math.sin(K.tt * 2) * 2; P('#5a3a22', 40 + ox, 22, 70, 8); K.man('t_beard', 92 + ox, 22, 1, 1.7);
      P('rgba(20,40,70,.75)', 0, 30, W, H - 30); for (let i = 0; i < 12; i++) P('rgba(255,255,255,.12)', (i * 31 + K.tt * 20) % W, 32 + (i * 7) % 6, 10, 1);
      P('#3a3020', 0, bot + 2, W, H - bot); for (let i = 0; i < W; i += 7) P('#4a3e2a', i, bot + 2, 4, 2);
      q.strokeStyle = '#d8c8a0'; q.lineWidth = .6; q.beginPath(); q.moveTo(98 + ox, 26); q.lineTo(98, y); q.stroke(); P('#6a6a72', 96, y - 2, 4, 5); if (state === 'hit') { const a = 1 - flash / .6; P(`rgba(255,226,120,${a})`, 90, y + 1, 16, 2); }
      for (let i = 0; i <= 20; i += 5) { const yy = 40 + i * 3; P('rgba(255,255,255,.3)', 150, yy, 6, 1); K.txt(i + '길', 166, yy + 2, 5, '#d8e4ff'); }
      A.hud.innerHTML = `<span>잰 횟수 <b>${Math.min(r + 1, 4)}</b>/4</span><span>${state === 'end' ? '' : '추가 바닥에 닿는 순간!'}</span>`;
      if (state === 'end') K.end(sc / 4, ['깊이를 정확히 재서 닻을 내렸어요. 날이 밝기를 기도해요.', '대충이지만 육지가 가까워졌음을 알았어요.', '파도 속에서도 끝까지 깊이를 쟀어요.']);
    }); };
  window.PAUL_MINI_AT.storm = { before: { verse: 'bread' }, step: { play: 'sound', title: '물 깊이 재기', desc: '줄에 매단 추가 바닥에 닿는 순간 눌러요.', cite: '사도 27,27-29', bg: 'storm' } };
})();
