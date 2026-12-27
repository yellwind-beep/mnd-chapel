/* 바오로의 길 새 놀이 — 이 파일만 고치면 된다(작업 창: game/sound 브랜치). 공통 도구는 _kit.js(PaulKit). */
(function () {
  const M = window.PaulMinis; const { kit, R, RI, pick, shuf, img } = window.PaulKit;
  /* 10. 폭풍 — 물 깊이 재기 (사도 27,28): 추가 바닥에 닿는 순간 눌러 깊이를 잰다 (스무 길 → 열다섯 길 → …)
     파도가 줄을 흔들어 추가 빨라졌다 느려졌다 하므로(뒤 차례일수록 세게) 끝까지 지켜보고 눌러야 한다. */
  M.sound = (A) => { const K = kit(A), { W, H, P, q } = A; const D = [20, 15, 12, 9], NAME = ['스무', '열다섯', '열두', '아홉'], AMP = [0, .45, .6, .75];
    let r = 0, y = 30, vy = 0, state = 'ready', bot = 0, flash = 0, sc = 0, wait = 0, seed = 0, ring = 0; const got = [];
    const setR = () => { y = 30; vy = 0; state = 'ready'; wait = .7; bot = 40 + D[r] * 3; flash = 0; seed = R(0, 6); };
    const go = () => { if (state !== 'drop' && state !== 'hit') return; const d = Math.abs(y - bot);
      const s = state === 'hit' ? (flash < .2 ? 1 : Math.max(0, 1 - (flash - .2) * 2.2)) : (d < 3 ? .75 : Math.max(0, 1 - d / 14) * .4);
      sc += s; got.push(s); const ok = s > .4;
      A.pop(s > .8 ? `딱! ${NAME[r]} 길` : ok ? `${NAME[r]} 길쯤` : state === 'drop' ? '아직 내려가는 중…' : '다시 잴게요…', ok ? 'pf' : 'ms', 50, 30);
      A.tone(300 + s * 400, .1); if (ok) { ring = .5; A.burst(98, bot, '#d8c08a', s > .8 ? 12 : 6); A.buzz(25); } else A.buzz(60);
      state = 'pull'; wait = .9; };
    K.btn('✋ 지금! (닿았다)', go); K.tap(go); setR(); window.__snd = () => ({ state, r, flash });
    K.run((dt) => { const by = Math.sin(K.tt * 1.7) * 1.4, ox = Math.sin(K.tt * 2) * 2;
      if (state === 'ready') { wait -= dt; if (wait <= 0) state = 'drop'; }
      else if (state === 'drop') { vy = Math.min(62, vy + dt * 55); const surge = 1 + AMP[r] * Math.sin(K.tt * 3.1 + seed); y += vy * dt * Math.max(.25, surge); if (y >= bot) { y = bot; state = 'hit'; flash = 0; A.burst(98, bot, 'rgba(216,192,138,.8)', 4); } }
      else if (state === 'hit') { flash += dt; if (flash > .65) { got.push(0); state = 'pull'; wait = .9; A.pop('늦었어요', 'ms', 50, 30); A.buzz(60); } }
      else if (state === 'pull') { wait -= dt; y = Math.max(28, y - dt * 110); if (wait <= 0) { r++; if (r < D.length) setR(); else state = 'end'; } }
      ring = Math.max(0, ring - dt);
      /* 하늘·배 */
      K.bg('storm', .35); P('#5a3a22', 40 + ox, 22 + by, 70, 8); P('#3e2816', 40 + ox, 29 + by, 70, 1); K.man('t_beard', 92 + ox, 22 + by, 1, 1.7);
      /* 물속(아래로 갈수록 어둡게) */
      const g = q.createLinearGradient(0, 30, 0, H); g.addColorStop(0, 'rgba(24,52,88,.72)'); g.addColorStop(1, 'rgba(6,14,30,.9)'); q.fillStyle = g; q.fillRect(0, 30, W, H - 30);
      for (let i = 0; i < 12; i++) P('rgba(255,255,255,.14)', (i * 31 + K.tt * 20) % W, 31 + by * .5 + (i * 7) % 6, 10, 1);
      /* 바닥 */
      P('#3a3020', 0, bot + 2, W, H - bot); for (let i = 0; i < W; i += 7) P('#4a3e2a', i, bot + 2, 4, 2);
      /* 줄과 추 */
      const rx = 98 + ox * .4, sw = state === 'drop' ? Math.sin(K.tt * 3.1 + seed) * 2 : 0;
      q.strokeStyle = '#e4d4aa'; q.lineWidth = .7; q.beginPath(); q.moveTo(98 + ox, 26 + by); q.quadraticCurveTo(98 + ox * .7 + sw, (26 + y) / 2, rx, y - 3); q.stroke();
      P('#8a8a94', rx - 3, y - 3, 6, 6); P('#b4b4bc', rx - 3, y - 3, 6, 1); P('#5a5a64', rx - 3, y + 2, 6, 1);
      if (state === 'drop') for (let i = 1; i <= 3; i++) P('rgba(200,230,255,.35)', rx - 1 + Math.sin(K.tt * 6 + i) * 1.5, y - 4 - i * 5, 1, 1);
      if (state === 'hit') { const a = 1 - flash / .65; P(`rgba(255,226,120,${a})`, rx - 9, y + 2, 18, 2); K.txt('지금!', rx, y - 8, 7, `rgba(255,232,140,${a})`); }
      if (ring > 0) { q.strokeStyle = `rgba(255,226,120,${ring * 2})`; q.lineWidth = .8; q.beginPath(); q.arc(rx, bot, 4 + (.5 - ring) * 24, 0, Math.PI * 2); q.stroke(); }
      /* 오른쪽 눈금, 왼쪽 잰 기록 */
      for (let i = 0; i <= 20; i += 5) { const yy = 40 + i * 3; P('rgba(255,255,255,.3)', 150, yy, 6, 1); K.txt(i + '길', 166, yy + 2, 5, '#d8e4ff'); }
      got.forEach((s, i) => K.txt(`${D[i]}길 ${s > .8 ? '★' : s > .4 ? '✓' : '…'}`, 6, 42 + i * 9, 6, s > .4 ? '#ffe9a8' : '#b8c4d8', 'left'));
      A.hud.innerHTML = `<span>잰 횟수 <b>${Math.min(r + 1, 4)}</b>/4</span><span>${state === 'end' ? '' : r > 0 ? '파도가 줄을 흔들어요!' : '추가 바닥에 닿는 순간!'}</span>`;
      if (state === 'end') K.end(sc / 4, ['깊이를 정확히 재서 닻을 내렸어요. 날이 밝기를 기도해요.', '대충이지만 육지가 가까워졌음을 알았어요.', '파도 속에서도 끝까지 깊이를 쟀어요.']);
    }); };
  window.PAUL_MINI_AT.storm = { before: { verse: 'bread' }, step: { play: 'sound', title: '물 깊이 재기', desc: '줄에 매단 추가 바닥에 닿는 순간 눌러요.', cite: '사도 27,27-29', bg: 'storm' } };
})();
