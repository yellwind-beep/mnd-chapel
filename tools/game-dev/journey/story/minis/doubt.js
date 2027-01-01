/* 바오로의 길 큰 화면 놀이 'doubt' — story.js 에서 옮겨 옴(동작 같음). 이 파일만 고치면 된다(작업 창: game/doubt 브랜치).
   X: story.js 큰 화면 놀이 틀이 넘기는 살아 있는 값(X.miss, X.FS, X.loopW …). 읽고 쓰면 story.js 의 그 변수를 바로 읽고 쓴다. */
(function () {
  window.PaulBig = window.PaulBig || {};
  window.PAUL_MINI_AT = window.PAUL_MINI_AT || {}; window.PAUL_MINI_AT.jerusalem = { before: { verse: 'barnabas' }, step: { play: 'doubt', title: '의심 풀기', desc: '의심하는 제자를 눌러 말을 듣고, 바르나바가 전할 알맞은 이야기를 골라 주세요. 하트가 다 닳으면 돌아서요.', cite: '사도 9,26-27', bg: 'room' } };
  window.PaulBig.doubt = (X) => {
        /* 예루살렘(사도 9,26-27): '의심 풀기' — 다이너 대시·굿 피자식. 제자들이 문으로 들어와 자리에서 의심하는 말을 하고, 하트(기다림)가 닳는다.
           제자를 눌러 말을 듣고, 바르나바가 전할 알맞은 이야기 카드 3장 중 하나를 고른다. 맞으면 마음이 열려 식탁에 앉고, 틀리면 하트가 깎인다.
           점수 겨루기(이번 달 순위 'doubt'). 가로 큰 화면, 음악 'barnabas'. */
        const PAIRS = [['그는 스테파노가 죽을 때 거기 있던 사람이오!', '다마스쿠스 길에서 주님을 뵙고 완전히 바뀌었소', '사도 9,3-6'],
          ['우리를 잡으러 온 첩자 아니오?', '다마스쿠스 회당에서 예수님을 담대히 전했소', '사도 9,20.27'],
          ['대사제의 편지를 들고 다니던 자요.', '그 일로 이제는 자기가 쫓기는 몸이 되었소', '사도 9,23'],
          ['말로만 바뀐 척하는 거겠지.', '예수님을 전하다 목숨까지 위협받았소', '사도 9,23-24'],
          ['왜 하필 그런 사람을 믿어야 하오?', '주님께서 그를 당신의 그릇으로 고르셨소', '사도 9,15'],
          ['그가 눈이 멀었다던데?', '아나니아스가 안수하자 다시 보게 되었소', '사도 9,17-18'],
          ['밤에 성을 빠져나왔다던데?', '제자들이 바구니에 태워 성벽으로 내려 주었소', '사도 9,25'],
          ['그를 아는 사람이 하나도 없잖소.', '내가 그를 보증하겠소. 내 손을 잡으시오', '사도 9,27'],
          ['세례는 받았소?', '아나니아스에게서 세례를 받았소', '사도 9,18'],
          ['예수님을 무엇이라 전하오?', '“예수님은 하느님의 아드님이시다” 하고 전하오', '사도 9,20']];
        /* 헷갈리지 않게: 이 질문에도 그럴듯한 다른 대답(번호)은 틀린 카드로 내지 않는다 */
        const ALSO = { 0: [4], 1: [2, 3, 7, 9], 2: [1, 3], 3: [1, 2], 4: [0, 7], 7: [4], 9: [1] };
        /* 모두 어른(아이 그림 t_girl 은 혼자 작아 보여 뺌). ROBE: 저마다 다른 자연스러운 옷 빛깔 */
        const WHO = ['peter', 't_beard', 't_woman', 't_old', 't_young', 't_cloth', 'prisc', 't_beard', 't_old', 't_woman'], ROBE = ['#3a5a7a', '#8a5a3a', '#7a3f4a', '#6a7046', '#46688a', '#9a7a42', '#6a7046', '#5f4a72', '#8a6f52', '#46707a'];
        /* 식탁 자리: 오른쪽 끝부터 채운다(왼쪽은 지금 말하는 제자가 앞에 서므로 나중에) */
        const seatX = (k) => 175 - k * 8.6;
        const SLOT = [[112, 100]]; const TOT = 10; /* 차분하게: 한 사람씩, 들어와 말하면 카드가 저절로 열림 */
        let made = 0, ok = 0, wrong = 0, left = 0, combo = 0, pts = 0, sel = -1, nextT = .6, runT = 0, cards = null, flashBad = 0, say = null; const ppl = [], seated = [];
        const comeIn = () => { const free = SLOT.map((_, i) => i).filter((i) => !ppl.some((p2) => p2.s === i && !p2.gone)); if (!free.length || made >= TOT) return; const s2 = free[Math.floor(Math.random() * free.length)]; const pi = Math.floor(Math.random() * PAIRS.length);
          const used = ppl.map((x) => x.pi); let pj = pi; for (let k = 0; k < PAIRS.length && used.includes(pj); k++) pj = (pj + 1) % PAIRS.length; ppl.push({ s: s2, x: 200, ai: WHO[made % WHO.length], c: ROBE[made % ROBE.length], pi: pj, pat: 1, rate: 1 / Math.max(7, 12 - made * .5), st: 'walk', t: 0, gone: 0 }); made++; };
        const pickP = (i) => { const p2 = ppl[i]; if (!p2 || p2.st !== 'wait') return; sel = i; const right = PAIRS[p2.pi][1]; const bad = [p2.pi].concat(ALSO[p2.pi] || []); const pool = PAIRS.filter((_, k) => !bad.includes(k)).map((x) => x[1]); for (let k = pool.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [pool[k], pool[j]] = [pool[j], pool[k]]; }
          const opts = [right, pool[0], pool[1]]; for (let k = 2; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [opts[k], opts[j]] = [opts[j], opts[k]]; } cards = opts.map((t2) => ({ t: t2, ok: t2 === right })); X.tone(520, .04); };
        const right0 = (p2) => PAIRS[p2.pi][1]; /* 바르나바가 실제로 전한 이야기(맞힌 뒤·돌아선 뒤 바르나바 말풍선과 성경 출처로 보여 줌) */
        const answer = (k) => { const p2 = ppl[sel]; if (!p2 || !cards) return; const c = cards[k]; if (!c) return;
          if (c.ok) { ok++; combo++; const g = Math.round(100 + p2.pat * 120 + Math.min(combo, 8) * 15); pts += g; p2.st = 'happy'; p2.t = 0; p2.seat = ok - 1; seated.push({ ai: p2.ai, c: p2.c, a: 0 }); X.burst(SLOT[p2.s][0], SLOT[p2.s][1] - 26, '#ffd27a', 12); X.tone(660, .08); X.tone(880, .1); X.pop(combo >= 3 ? `${combo}연속! +${g}` : `마음이 열렸어요 +${g}`, 'pf', SLOT[p2.s][0] / X.W * 100, 26); say = { t: right0(p2), c: PAIRS[p2.pi][2], ok: 1, T: 2.6 }; sel = -1; cards = null; }
          else { wrong++; X.miss++; combo = 0; pts = Math.max(0, pts - 40); p2.pat = Math.max(0, p2.pat - .3); flashBad = .12; X.buzz(25); X.sfx.no(); X.pop('다른 이야기를 골라 봐요 −40', 'ms', 50, 30); cards.splice(k, 1); } };
        /* 고를 이야기 카드는 화면 위쪽(벽 자리)에 — 아래에 두면 말하는 제자·바르나바·사울이 카드에 가려 안 보였음 */
        const CY = 19, cardBox = (k, n) => ({ x: 8, y: CY + k * 12, w: X.W - 16, h: 11 }), cardEnd = (n) => CY + n * 12 + 1;
        X.cv.addEventListener('pointerdown', (e) => { if (X.RDY || X.cdT > 0 || X.over) return; const pt = X.lp(e);
          if (cards) { for (let k = 0; k < cards.length; k++) { const b = cardBox(k, cards.length); if (pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h) { answer(k); return; } } }
          let best = -1, bd = 20; ppl.forEach((p2, i) => { if (p2.st !== 'wait') return; const d = Math.hypot(pt.x - SLOT[p2.s][0], (pt.y - (SLOT[p2.s][1] - 14)) * .7); if (d < bd) { bd = d; best = i; } }); if (best >= 0) pickP(best); else if (cards && pt.y > cardEnd(cards.length) + 2 && pt.y < 66) { sel = -1; cards = null; } });
        window.__doubt = () => ({ ppl: ppl.map((p2, i) => ({ i, st: p2.st, pat: p2.pat, right: PAIRS[p2.pi][1] })), cards: cards && cards.map((c) => c.t), sel, ok, wrong, left, made, pts });
        window.__doubtPick = pickP; window.__doubtAns = answer;
        X.hud.innerHTML = '<span>제자를 눌러 말을 듣고, 알맞은 이야기를 골라요</span><span></span>';
        X.hudFS = () => ({ l: '의심 풀기 (사도 9,26-27)', r: `${pts}점 · ${Math.min(made, TOT)}/${TOT}번째 제자`, p: (ok + left) / TOT });
        X.sideFS = () => { const rx = X.FOX + X.W + 6; X.q.fillStyle = 'rgba(255,226,168,.9)'; X.q.font = '700 5.5px sans-serif'; X.q.textAlign = 'center'; X.q.fillText('점수', rx + 6.5, 22); X.q.font = '800 8px sans-serif'; X.q.fillText(String(pts), rx + 6.5, 32); X.q.font = '700 5px sans-serif'; X.q.fillText('연속', rx + 6.5, 44); X.q.font = '800 8px sans-serif'; X.q.fillText(String(combo), rx + 6.5, 54);
          const lx = X.FOX - 19; X.q.font = '700 5px sans-serif'; X.q.fillText('돌아섬', lx + 6.5, 22); X.q.font = '800 8px sans-serif'; X.q.fillStyle = left ? '#ff9a7a' : '#ffe2a8'; X.q.fillText(String(left), lx + 6.5, 32); X.q.textAlign = 'left'; };
        const bgR = new Image(); bgR.src = '../bg/room.png';
        const heart = (x, y, f) => { X.q.fillStyle = 'rgba(0,0,0,.55)'; X.q.fillRect(x - 7, y - 1, 32, 6); X.q.font = '700 5.5px sans-serif'; X.q.textAlign = 'center'; X.q.fillStyle = '#ff8a9a'; X.q.fillText('♥', x - 3.5, y + 4.2); X.q.textAlign = 'left'; for (let k = 0; k < 4; k++) { const v = Math.max(0, Math.min(1, f * 4 - k)); X.q.fillStyle = '#4a2a2a'; X.q.fillRect(x + k * 6.4, y, 5, 4); X.q.fillStyle = f > .5 ? '#e25a6a' : f > .25 ? '#e8a04a' : '#ff5a4a'; X.q.fillRect(x + k * 6.4, y, 5 * v, 4); } };
        const bubble = (x, y, t2, hot, mw = 60) => { X.q.font = '700 5.4px sans-serif'; const lines = []; let cur2 = ''; for (const wd of t2.split(' ')) { const tryL = cur2 ? cur2 + ' ' + wd : wd; if (X.q.measureText(tryL).width <= mw) { cur2 = tryL; continue; } if (cur2) lines.push(cur2); cur2 = ''; for (const ch of wd) { if (X.q.measureText(cur2 + ch).width > mw) { lines.push(cur2); cur2 = ch; } else cur2 += ch; } } lines.push(cur2); /* 낱말 사이에서 줄을 나눔(낱말이 반으로 갈리지 않게) */ const bw = Math.min(mw + 6, Math.max(...lines.map((l) => X.q.measureText(l).width)) + 8), bh = lines.length * 7 + 4, bx = Math.max(2, Math.min(X.W - bw - 2, x - bw / 2));
          X.rrW(bx, y - bh, bw, bh, 3); X.q.fillStyle = hot ? 'rgba(255,236,226,.97)' : 'rgba(255,250,238,.95)'; X.q.fill(); X.q.strokeStyle = hot ? '#e2725a' : '#8a6a42'; X.q.lineWidth = .6; X.q.stroke(); X.q.fillStyle = '#2a1a10'; X.q.textAlign = 'center'; lines.forEach((l, i) => X.q.fillText(l, bx + bw / 2, y - bh + 7 + i * 7)); X.q.textAlign = 'left'; return { bx, by: y - bh, bw, bh }; };
        X.loopW((dt, tt) => {
          if (!X.over && dt > 0) { runT += dt; const busy = ppl.some((p2) => !p2.gone); if (!busy && made < TOT) { nextT -= dt; if (nextT <= 0) { comeIn(); nextT = .7; } } }
          for (let i = 0; i < ppl.length; i++) { const p2 = ppl[i]; if (p2.gone) continue; p2.t += dt; const [sx] = SLOT[p2.s];
            if (p2.st === 'walk') { p2.x += (sx - p2.x) * Math.min(1, dt * 3.2); if (Math.abs(p2.x - sx) < 1) { p2.x = sx; p2.st = 'wait'; p2.t = 0; } }
            else if (p2.st === 'wait') { if (sel !== i && p2.t > .7) pickP(i); if (p2.t > .7) p2.pat -= p2.rate * dt; if (p2.pat <= 0) { p2.st = 'leave'; left++; X.miss++; combo = 0; if (sel === i) { sel = -1; cards = null; } X.pop('돌아서 나갔어요', 'ms', sx / X.W * 100, 30); say = { t: right0(p2), c: PAIRS[p2.pi][2], ok: 0, T: 3.2 }; X.buzz(30); } }
            else if (p2.st === 'happy') { if (p2.t > 1.3) { p2.st = 'sit'; p2.gone = 1; } }
            else if (p2.st === 'leave') { p2.x += dt * 70; if (p2.x > 210) p2.gone = 1; } }
          if (!X.over && made >= TOT && ppl.every((p2) => p2.gone)) { const fin = runT; X.end([`${pts}점 · 한 사람도 돌아서지 않고 모두 마음을 열었어요. 사울이 공동체에 받아들여져요. (사도 9,28)`, `${pts}점 · 몇 사람은 돌아섰지만 많은 이가 마음을 열었어요.`, `${pts}점 · 의심이 깊었지만 바르나바는 끝까지 사울 곁에 있었어요.`]); X.rankLater(fin, X.miss, pts); }
          // 그리기 — 사도들이 모인 집
          if (bgR.complete && bgR.naturalWidth) { X.q.imageSmoothingEnabled = false; X.q.drawImage(bgR, 0, 0, X.W, X.H); } else X.P('#2a1e18', 0, 0, X.W, X.H); X.P('rgba(10,6,4,.18)', 0, 0, X.W, X.H);
          /* 마음 연 제자들이 식탁 뒤에 둘러앉음(발은 식탁보에 가림). 서 있던 제자는 흐려지고 자리에 나타난다 */
          const Q = X.q; seated.forEach((d, k) => { d.a = Math.min(1, d.a + dt * .9); if (d.a < .35) return; Q.globalAlpha = (d.a - .35) / .65; X.fig({ x: seatX(k), y: 86, tx: seatX(k), dir: k % 2 ? 1 : -1, ai: d.ai, c: d.c, sc: 1.6 }, tt); Q.globalAlpha = 1; });
          { const x0 = 90, x1 = 184, ty = 77; X.P('rgba(0,0,0,.3)', x0 + 2, 97, x1 - x0 - 4, 2); for (const lx of [x0 + 3, x1 - 7]) { X.P('#2e1d10', lx, 84, 4, 14); X.P('#6b4526', lx + .5, 84, 2.5, 13.5); X.P('#8a5c34', lx + .5, 84, .8, 13.5); }
            X.P('#2e1d10', x0 - .5, ty - .5, x1 - x0 + 1, 6.5); X.P('#a8764a', x0, ty, x1 - x0, 3.4); X.P('#c08e5c', x0, ty, x1 - x0, .8); X.P('#6b4526', x0, ty + 3.4, x1 - x0, 2.2);
            /* 삼베 식탁보 */ X.P('#e8dcc0', x0 + 9, ty, x1 - x0 - 18, 3.4); X.P('#d8c9a6', x0 + 9, ty + 3.4, x1 - x0 - 18, 9); for (let k = 0; k < 9; k++) X.P('#c4b38c', x0 + 13 + k * 8.6, ty + 4, .7, 8); X.P('#8a3f3a', x0 + 9, ty + 10.2, x1 - x0 - 18, 1); X.P('#b9a77e', x0 + 9, ty + 12.4, x1 - x0 - 18, .6);
            /* 빵과 잔: 앉은 사람마다 하나씩 */ seated.forEach((d, k) => { if (d.a < .6) return; const bx = seatX(k); if (k % 3 === 2) { X.P('#5a3320', bx - 1.3, ty - 1.6, 2.6, 3.4); X.P('#a85a3a', bx - 1, ty - 1.3, 2, 2.8); X.P('#6e2430', bx - 1, ty - 1.3, 2, .6); } else { Q.fillStyle = '#7a4a22'; Q.beginPath(); Q.ellipse(bx, ty + 1, 2.7, 1.6, 0, 0, 7); Q.fill(); Q.fillStyle = '#d09a56'; Q.beginPath(); Q.ellipse(bx, ty + .7, 2.3, 1.2, 0, 0, 7); Q.fill(); X.P('#f0cc8c', bx - 1.2, ty + .1, 1.6, .4); } }); }
          X.fig({ x: 24, y: 100, tx: 24, dir: 1, ai: 'saul', sc: 2 }, tt); X.fig({ x: 44, y: 100, tx: 44, dir: 1, ai: 'barn', sc: 2, pose: cards || (say && say.ok) ? 'arms' : null }, tt);
          if (say && say.T > 0) { say.T -= dt; const a = Math.min(1, say.T * 3); X.q.globalAlpha = a; const bb = bubble(44, 56, say.t, false); const lab = say.ok ? `바르나바 · ${say.c}` : `이렇게 전할 수 있었어요 · ${say.c}`; X.q.font = '700 4.8px sans-serif'; const lw = X.q.measureText(lab).width + 6, lx2 = Math.max(2, Math.min(X.W - lw - 2, bb.bx + bb.bw / 2 - lw / 2)); X.rrW(lx2, bb.by - 7.5, lw, 6.5, 2); X.q.fillStyle = say.ok ? 'rgba(60,40,12,.92)' : 'rgba(70,24,18,.92)'; X.q.fill(); X.q.fillStyle = say.ok ? '#ffd98a' : '#ffb3a0'; X.q.textAlign = 'center'; X.q.fillText(lab, lx2 + lw / 2, bb.by - 2.6); X.q.textAlign = 'left'; X.q.globalAlpha = 1; } /* 바르나바가 전한 말과 성경 출처 */
          X.P('#3a2616', 186, 50, 8, 50); X.P('#5a3a22', 187, 52, 6, 46);
          ppl.forEach((p2, i) => { if (p2.gone) return; const [sx, sy] = SLOT[p2.s]; if (p2.st === 'happy') X.q.globalAlpha = Math.max(0, Math.min(1, 1.6 - p2.t * 1.6)); X.fig({ x: p2.x, y: sy, tx: p2.st === 'walk' || p2.st === 'leave' ? p2.x - 5 : p2.x, dir: p2.st === 'leave' ? 1 : -1, ai: p2.ai, c: p2.c, sc: 2 }, tt); X.q.globalAlpha = 1;
            if (p2.st === 'wait') { if (sel !== i || !cards) heart(sx - 12, sy - 62 - (p2.s % 2) * 16, p2.pat); if (sel !== i) bubble(sx, sy - 37 - (p2.s % 2) * 16, PAIRS[p2.pi][0], p2.pat < .3); if (sel === i) { X.q.strokeStyle = `rgba(255,214,120,${.6 + .4 * Math.sin(tt * 8)})`; X.q.lineWidth = .8; X.q.beginPath(); X.q.ellipse(sx, sy + 1, 9, 3, 0, 0, 7); X.q.stroke(); } }
            if (p2.st === 'happy') { X.q.font = '700 9px sans-serif'; X.q.textAlign = 'center'; X.q.fillStyle = '#e25a6a'; X.q.fillText('♥', sx, sy - 30 - p2.t * 8); X.q.textAlign = 'left'; } });
          if (cards) { const p2 = ppl[sel]; X.P('rgba(8,6,12,.6)', 0, CY - 9, X.W, cardEnd(cards.length) - CY + 10); X.q.font = '700 5.2px sans-serif'; X.q.fillStyle = '#ffe2a8'; X.q.fillText('바르나바가 전할 이야기를 고르세요', 8, CY - 2.5);
            /* 제자의 말은 머리 바로 위에(카드와 안 겹치게), 기다림 하트는 말풍선 오른쪽 */ if (p2) { const [sx, sy] = SLOT[p2.s], bb = bubble(sx, sy - 27, PAIRS[p2.pi][0], p2.pat < .3, 92); heart(Math.min(X.W - 28, bb.bx + bb.bw + 10), bb.by + bb.bh / 2 - 2, p2.pat); }
            cards.forEach((c, k) => { const b = cardBox(k, cards.length); X.rrW(b.x, b.y, b.w, b.h, 3); X.q.fillStyle = 'rgba(255,248,232,.96)'; X.q.fill(); X.q.strokeStyle = '#c9a14e'; X.q.lineWidth = .6; X.q.stroke(); X.q.fillStyle = '#8a3a2a'; X.q.font = '800 6px sans-serif'; X.q.fillText(['①', '②', '③'][k], b.x + 4, b.y + 8); X.q.fillStyle = '#2a1a10'; X.q.font = '700 5.8px sans-serif'; X.q.fillText(c.t, b.x + 13, b.y + 8); }); }
          else if (!X.over && ppl.some((p2) => p2.st === 'wait')) { X.q.font = '700 5.6px sans-serif'; X.q.fillStyle = 'rgba(255,240,210,.85)'; X.q.textAlign = 'center'; X.q.fillText('제자의 말을 들어 보세요…', X.W / 2, X.H - 4); X.q.textAlign = 'left'; }
          if (flashBad > 0) { flashBad -= dt; X.q.fillStyle = `rgba(220,60,40,${flashBad * .6})`; X.q.fillRect(0, 0, X.W, X.H); }
          X.drawParts(dt);
          if (!X.FS) X.hud.innerHTML = `<span>마음 연 사람 <b>${ok}</b>/${TOT} · 돌아섬 ${left}</span><span><b>${pts}</b>점</span>`;
        });
  };
})();

/* ── 놀이 정보 (공통 파일이 이것을 읽어 씀: 앨범 이름·태그·썸네일, 명예의 전당, 순위, 음악·효과음, 가로 화면) ──
   name: 이름(명예의 전당·관리자)  alias: 이야기 제목이 없을 때 앨범 이름  rank: 순위 서버 이름(영문자만, 기본=놀이 이름, 0이면 순위 없음)
   kind: '점수'(높을수록 위, 기본) / '시간'(빠를수록 위)  land: 가로 큰 화면  side: 큰 화면 양옆 버튼 안내  music·sfx: 시작할 때 음악·효과음
   thumb: 앨범 그림(bg/<thumb>.png)  screen·t: 앨범 태그·걸리는 시간  order: 명예의 전당 순서  fame: 명예의 전당 줄을 직접 줄 때
   새 순위 놀이는 순위 서버(Apps Script)의 점수게임_·최소초·최대점에도 총괄 창이 한 줄 넣어야 기록이 올라가요. */
(window.PAUL_MINI_META = window.PAUL_MINI_META || {}).doubt = {"name": "의심 풀기", "land": 1, "music": "barnabas", "sfx": "crowd", "thumb": "th_doubt", "screen": "가로 화면", "t": "약 1분", "order": 4};
