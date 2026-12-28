/* 바오로의 길 새 놀이 — 이 파일만 고치면 된다(작업 창: game/letters 브랜치). 공통 도구는 _kit.js(PaulKit). */
(function () {
  const M = window.PaulMinis; const { kit, R, RI, pick, shuf, img } = window.PaulKit;
  /* 11. 로마 — 편지 짝 맞추기: 바오로의 편지와 받는 교회를 짝짓는다
     카드 4×3(넓은 카드, 이름 글자 크게 — 작은 휴대폰에서도 약 12~14px), 틀린 짝은 흔들림·낮은 소리·짧은 진동,
     틀린 두 장이 열려 있을 때 다른 카드를 누르면 기다리지 않고 바로 닫고 그 카드를 연다. */
  M.letters = (A) => { const K = kit(A), { W, H, P, q } = A; const PR = [['로마서', '로마'], ['코린토서', '코린토'], ['갈라티아서', '갈라티아'], ['에페소서', '에페소'], ['필리피서', '필리피'], ['콜로새서', '콜로새']];
    const CW = 43, CH = 33, GX = 4, GY = 4, X0 = (W - (CW * 4 + GX * 3)) / 2, Y0 = (H - (CH * 3 + GY * 2)) / 2;
    const cards = shuf(PR.flatMap(([a, b], i) => [{ t: a, i, l: 1 }, { t: b, i, l: 0 }])); cards.forEach((c, k) => { c.x = X0 + (k % 4) * (CW + GX); c.y = Y0 + Math.floor(k / 4) * (CH + GY); c.o = 0; c.m = 0; c.sh = 0; c.gl = 0; });
    let open = [], flips = 0, pairs = 0, lock = 0;
    const closeOpen = () => { open.forEach((c) => { c.o = 0; c.sh = 0; }); open = []; lock = 0; };
    K.tap((pt) => { const c = cards.find((c) => !c.m && pt.x > c.x - 1 && pt.x < c.x + CW + 1 && pt.y > c.y - 1 && pt.y < c.y + CH + 1); if (!c) return;
      if (lock > 0) { if (c.o) return; closeOpen(); }
      if (c.o) return; c.o = 1; open.push(c); A.tone(520, .03);
      if (open.length === 2) { flips++; const [a, b] = open; if (a.i === b.i) { a.m = b.m = 1; a.gl = b.gl = .6; pairs++; open = []; A.pop(`${PR[a.i][0]} → ${PR[a.i][1]} 교회`, 'pf', 50, 20); A.tone(780, .1); }
        else { lock = 1.1; a.sh = b.sh = .35; A.tone(220, .08); A.buzz(25); } } });
    const name = (s, cx, y, col) => { let sz = 9.5; q.font = `700 ${sz}px sans-serif`; const w = q.measureText(s).width; if (w > CW - 3) { sz = sz * (CW - 3) / w; q.font = `700 ${sz}px sans-serif`; } q.textAlign = 'center'; q.fillStyle = col; q.fillText(s, cx, y); q.textAlign = 'left'; };
    K.run((dt) => { if (lock > 0) { lock -= dt; if (lock <= 0) closeOpen(); }
      K.bg('rome', .45);
      for (const c of cards) { const up = c.o || c.m; if (c.sh > 0) c.sh = Math.max(0, c.sh - dt); if (c.gl > 0) c.gl = Math.max(0, c.gl - dt);
        const x = c.x + (c.sh > 0 ? Math.sin(c.sh * 60) * 1.4 : 0), y = c.y, bad = lock > 0 && c.o && !c.m;
        if (c.gl > 0) K.rr(x - 1.5, y - 1.5, CW + 3, CH + 3, 4, `rgba(255,214,120,${c.gl})`);
        K.rr(x, y, CW, CH, 3, up ? (c.l ? '#efe2c4' : '#d8e8f0') : '#6a4a2a', bad ? '#d0503a' : c.m ? '#ffd27a' : '#3a2a1a');
        if (up) { K.txt(c.l ? '✉ 편지' : '⛪ 교회', x + CW / 2, y + 10, 6, c.l ? '#8a3a2a' : '#2a4a6a'); name(c.t, x + CW / 2, y + 25, '#2a1a10'); if (c.m) K.txt('✓', x + CW - 5, y + 8, 6, '#b8862a'); }
        else { const im = PaulKit.img('../spr/mg/letter.png'); if (im) { const sz = Math.min(CW - 6, CH - 6); q.imageSmoothingEnabled = false; q.drawImage(im, x + (CW - sz) / 2, y + (CH - sz) / 2, sz, sz * im.height / im.width); } else K.txt('✝', x + CW / 2, y + CH / 2 + 3, 9, '#c9a46a'); } }
      A.hud.innerHTML = `<span>맞춘 짝 <b>${pairs}</b>/6</span><span>뒤집기 <b>${flips}</b></span>`;
      if (pairs >= 6) K.end(Math.min(1, 9 / flips), ['편지마다 받을 교회를 다 맞췄어요. 사슬에 묶여도 말씀은 묶이지 않아요.', '편지를 모두 제자리로 보냈어요.', '헷갈렸지만 모든 편지가 교회에 닿았어요.']);
    }); };
  window.PAUL_MINI_AT.rome = { before: { verse: 'useful' }, step: { play: 'letters', title: '편지 짝 맞추기', desc: '카드를 두 장씩 뒤집어 편지와 받는 교회를 짝지어요.', cite: '사도 28,30-31', bg: 'rome' } };
})();
