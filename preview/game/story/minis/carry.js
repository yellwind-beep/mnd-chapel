/* 바오로의 길 큰 화면 놀이 'carry' — story.js 에서 옮겨 옴(동작 같음). 이 파일만 고치면 된다(작업 창: game/carry 브랜치).
   X: story.js 큰 화면 놀이 틀이 넘기는 살아 있는 값(X.miss, X.FS, X.loopW …). 읽고 쓰면 story.js 의 그 변수를 바로 읽고 쓴다. */
(function () {
  window.PaulBig = window.PaulBig || {};
  window.PaulBig.carry = (X) => {
        /* 데르베: 스틱 히어로식 '다리 놓으며 건너기' — 노을 속 실루엣 산길. 누르고 있으면 판자가 자라고, 떼면 넘어가 다리가 된다.
           열여덟 골짜기(노을 · 별밤 · 새벽 세 구간)를 건너는 동안 하늘이 노을 → 별밤 → 새벽으로 바뀌고 마지막에 데르베 성문이 보인다 (사도 14,20 "이튿날"). */
        const TOP = 76, NG = 18; let camX = -8, crossed = 0, state = 'idle', len = 0, ang = -Math.PI / 2, walkX = 0, combo = 0, perf = 0, fixT = 0, stumble = 0, holding = false, msg = 0;
        const pillars = [{ x: 0, w: 42 }]; const planks = [];
        const rnd = (a2, b2) => a2 + Math.random() * (b2 - a2);
        const addP = () => { const L = pillars[pillars.length - 1], k = pillars.length / NG, last = pillars.length === NG; pillars.push({ x: L.x + L.w + rnd(18 + k * 16, 34 + k * 30), w: last ? 46 : Math.max(7, rnd(22 - k * 12, 30 - k * 14)), gate: last }); };
        addP(); let cur = 0; walkX = pillars[0].x + pillars[0].w - 6;
        const SILC = {}; const sil = (im, col) => { const key = im.src + col; if (SILC[key]) return SILC[key]; const c2 = document.createElement('canvas'); c2.width = im.naturalWidth; c2.height = im.naturalHeight; const g2 = c2.getContext('2d'); g2.drawImage(im, 0, 0); g2.globalCompositeOperation = 'source-in'; g2.fillStyle = col; g2.fillRect(0, 0, c2.width, c2.height); return (SILC[key] = c2); };
        const drawSil = (id, x, y, walking, tilt, dir) => { const A = X.aiLoad(id); if (!A.ok) return; const HDs = X.MS >= 3 && A.h && (!walking || A.wh), im = HDs ? (walking ? A.wh : A.h) : walking && !A.noWalk ? A.w : A.i, an = HDs ? (walking ? A.awh : A.ah) : walking && !A.noWalk ? A.aw : A.ai, fr = Math.floor(performance.now() / 120) % 8;
          const dark = sil(im, '#0b0710'), rim = sil(im, '#ffcf80'); const FW2 = HDs ? 128 : 64, FH2 = HDs ? 128 : 96, sx = walking && !A.noWalk ? (fr % 4) * FW2 : 0, sy = walking && !A.noWalk ? Math.floor(fr / 4) * FH2 : 0, sw = walking && !A.noWalk ? FW2 : im.naturalWidth, sh = walking && !A.noWalk ? FH2 : im.naturalHeight;
          X.q.save(); X.q.translate(x, y); if (tilt) X.q.rotate(tilt); X.q.scale((dir || 1) / (X.SPR || X.MS) / (HDs ? 2 : 1), 1 / (X.SPR || X.MS) / (HDs ? 2 : 1));
          for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1]]) X.q.drawImage(rim, sx, sy, sw, sh, -an.cx + ox, -an.fy + oy, sw, sh);
          X.q.drawImage(dark, sx, sy, sw, sh, -an.cx, -an.fy, sw, sh); X.q.restore(); };
        const ME_ID = X.specOf('me').ai || 'me_m';
        const press = () => { if (X.over || state !== 'idle') return; state = 'grow'; holding = true; len = 0; };
        const release = () => { holding = false; if (state !== 'grow') return; state = 'fall'; ang = -Math.PI / 2; X.tone(330, .08, 'triangle', .04); };
        X.mkBtn('꾹 눌렀다 떼기', press, release).classList.add('wide1');
        X.cv.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) X.cv.addEventListener(ev, release);
        document.addEventListener('keydown', function kd(e) { if (X.done) { document.removeEventListener('keydown', kd); return; } if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); if (!e.repeat) press(); } });
        document.addEventListener('keyup', function ku(e) { if (X.done) { document.removeEventListener('keyup', ku); return; } if (e.key === ' ' || e.key === 'ArrowUp') release(); });
        const hudUp = () => { X.hud.innerHTML = `<span>골짜기 <b>${crossed}</b>/${NG}</span><span>완벽 <b>${perf}</b> · 휘청 <b>${X.miss}</b></span>`; }; hudUp();
        window.__carry = () => 0; window.__bridge = () => { const P0 = pillars[cur], N1 = pillars[cur + 1]; return N1 ? { state, len, need: N1.x + N1.w / 2 - (P0.x + P0.w) } : { state: 'end' }; };
        const STARS = Array.from({ length: 40 }, () => [Math.random() * X.W, Math.random() * 60, Math.random()]);
        const lerpC = (c1, c2, t) => { const a2 = parseInt(c1.slice(1), 16), b2 = parseInt(c2.slice(1), 16); const r = Math.round((a2 >> 16) + ((b2 >> 16) - (a2 >> 16)) * t), g3 = Math.round(((a2 >> 8) & 255) + (((b2 >> 8) & 255) - ((a2 >> 8) & 255)) * t), bl = Math.round((a2 & 255) + ((b2 & 255) - (a2 & 255)) * t); return `rgb(${r},${g3},${bl})`; };
        const SKY = [[0, ['#3a2448', '#e8784a', '#f8c070']], [.35, ['#1a1430', '#6a3a5a', '#c86a4a']], [.55, ['#070a1c', '#141c3a', '#2a2a4a']], [.8, ['#0a1030', '#2a3060', '#5a4a6a']], [1, ['#3a4a7a', '#f4a070', '#ffe2a8']]];
        const skyAt = (k) => { let i = 0; while (i < SKY.length - 2 && k > SKY[i + 1][0]) i++; const [k0, c0] = SKY[i], [k1, c1] = SKY[i + 1], t = Math.max(0, Math.min(1, (k - k0) / (k1 - k0))); return c0.map((c, j) => lerpC(c, c1[j], t)); };
        let prog = 0, accPts = 0;
        X.loopW((dt, tt) => {
          X.T += dt; prog += ((crossed / NG) - prog) * Math.min(1, dt * 1.5);
          const P0 = pillars[cur], N1 = pillars[cur + 1], pr = P0.x + P0.w;
          if (state === 'grow') { const gs = 64; len = Math.min(170, len + dt * gs); if (Math.floor(len / 6) !== Math.floor((len - dt * gs) / 6)) X.tone(380 + len * 2, .03, 'sine', .015); }
          if (state === 'fall') { ang = Math.min(0, ang + dt * 6.2); if (ang >= 0) { const end2 = pr + len, ok = N1 && end2 >= N1.x && end2 <= N1.x + N1.w, pf = N1 && Math.abs(end2 - (N1.x + N1.w / 2)) <= 2.2; if (ok) { const a = Math.max(0, 1 - Math.abs(end2 - (N1.x + N1.w / 2)) / (N1.w / 2)); accPts += Math.round(50 * a * a); } /* 가운데에 가까울수록 점수: 정확도² × 50 */
              if (ok) { if (pf) { perf++; combo++; if (combo >= 2) accPts += combo * 3; X.pop(combo >= 3 ? `완벽 ×${combo}` : '완벽!', 'pf', 50, 26); X.burst(N1.x + N1.w / 2 - camX, TOP - 2, '#ffe2a8', 14); X.tone(660, .1, 'triangle', .05); X.tone(990, .16, 'triangle', .05, .1); } else { combo = 0; X.tone(520, .08, 'triangle', .04); const dd = end2 - (N1.x + N1.w / 2); if (Math.abs(dd) > 4) X.pop(dd < 0 ? '조금 짧았어요' : '조금 길었어요', 'gd', 50, 30); } /* 완벽을 노리도록 어느 쪽으로 빗나갔는지 알려 줌 */ planks.push({ x: pr, len, pf }); state = 'walk'; }
              else { X.miss++; combo = 0; stumble = .8; X.shk = .8; X.buzz(40); X.sfx.no(); X.pop(end2 < (N1 ? N1.x : 0) ? '짧아요! 휘청…' : '길어요! 휘청…', 'ms', 50, 26); fixT = .55; state = 'fix'; }
              hudUp(); } }
          if (state === 'fix') { fixT -= dt; const want = N1.x + N1.w / 2 - pr; len += (want - len) * Math.min(1, dt * 8); if (fixT <= 0) { len = want; planks.push({ x: pr, len, fixed: 1 }); if (msg++ === 0) X.pop('바르나바가 판자를 고쳐 놓았어요', 'gd', 50, 40); state = 'walk'; } }
          if (state === 'walk') { const tgt = N1.x + N1.w - 6; walkX = Math.min(tgt, walkX + dt * 42); if (walkX >= tgt) { crossed++; cur++; hudUp(); if (crossed === 6 || crossed === 12) { X.pop(crossed === 6 ? '2구간 · 별밤 길' : '3구간 · 새벽 길', 'pf', 50, 22); X.tone(660, .1); X.tone(880, .14, 'triangle', .05, .1); } if (cur + 1 < NG + 1 && pillars.length < NG + 1) addP(); state = pillars[cur + 1] ? 'scroll' : 'arrive'; len = 0; } }
          if (state === 'scroll') { const goal = pillars[cur].x + pillars[cur].w - 46; camX += (goal - camX) * Math.min(1, dt * 5); if (Math.abs(goal - camX) < .6) { camX = goal; state = 'idle'; } }
          if (state === 'arrive' && !X.over) { camX += ((pillars[cur].x - 40) - camX) * Math.min(1, dt * 3); if (Math.abs((pillars[cur].x - 40) - camX) < 1) { X.pop('데르베에 닿았어요!', 'pf', 50, 22); { const pts = Math.max(10, crossed * 10 + accPts + perf * 15 - X.miss * 50 + Math.max(0, Math.round(120 - X.playT * 1.5))); X.pop(`${pts}점`, 'gd', 50, 34); X.rankLater(X.playT, X.miss, pts); } X.end(['한 번도 휘청이지 않고 데르베에 닿았어요. 새벽빛이 두 사람을 비춰요.', '몇 번 휘청였지만 무사히 데르베에 닿았어요.', '여러 번 휘청였지만 끝내 데르베에 닿았어요.']); } }
          stumble = Math.max(0, stumble - dt);
          // 하늘
          const [c0, c1, c2] = skyAt(prog), sg = X.q.createLinearGradient(0, 0, 0, X.H); sg.addColorStop(0, c0); sg.addColorStop(.55, c1); sg.addColorStop(1, c2); X.q.fillStyle = sg; X.q.fillRect(0, 0, X.W, X.H);
          const night = Math.max(0, 1 - Math.abs(prog - .62) / .22); if (night > 0) for (const [sx, sy, sb] of STARS) X.P(`rgba(255,250,230,${night * (.4 + .6 * Math.abs(Math.sin(tt * 2 + sb * 9)))})`, sx, sy, 1, 1);
          // 해 / 달
          if (prog < .45) { const sy = 40 + prog * 90; const sgr = X.q.createRadialGradient(150, sy, 2, 150, sy, 22); sgr.addColorStop(0, 'rgba(255,220,150,.95)'); sgr.addColorStop(.3, 'rgba(255,170,90,.6)'); sgr.addColorStop(1, 'rgba(255,140,60,0)'); X.q.fillStyle = sgr; X.q.fillRect(120, sy - 24, 60, 48); }
          else if (prog < .82) { const ma = Math.min(1, (prog - .45) / .08) * Math.min(1, (.82 - prog) / .06); X.q.save(); X.q.globalAlpha = ma; const mg = X.q.createRadialGradient(38, 20, 2, 38, 20, 14); mg.addColorStop(0, 'rgba(240,236,210,.35)'); mg.addColorStop(1, 'rgba(240,236,210,0)'); X.q.fillStyle = mg; X.q.fillRect(22, 4, 32, 32); X.q.fillStyle = '#f0ecd2'; X.q.beginPath(); X.q.arc(38, 20, 5, 0, 7); X.q.fill(); X.q.fillStyle = c0; X.q.beginPath(); X.q.arc(40.5, 18.5, 4.4, 0, 7); X.q.fill(); X.q.restore(); }
          else { const sy = 78 - (prog - .82) * 120; const sgr = X.q.createRadialGradient(40, sy, 2, 40, sy, 30); sgr.addColorStop(0, 'rgba(255,236,180,.95)'); sgr.addColorStop(1, 'rgba(255,190,120,0)'); X.q.fillStyle = sgr; X.q.fillRect(8, sy - 32, 64, 64); }
          // 먼 산 (시차)
          const mt = (off, hh, col, seed) => { X.q.fillStyle = col; X.q.beginPath(); X.q.moveTo(0, X.H); for (let x = 0; x <= X.W; x += 4) { const wx = x + off; X.q.lineTo(x, TOP - hh + Math.sin(wx * .031 + seed) * 9 + Math.sin(wx * .011 + seed * 2) * 14); } X.q.lineTo(X.W, X.H); X.q.fill(); };
          mt(camX * .2, 24, `rgba(20,10,30,${.35 + night * .2})`, 1); mt(camX * .45, 8, `rgba(14,8,20,${.55 + night * .2})`, 3);
          X.q.save(); if (X.shk > 0) { X.q.translate((Math.random() - .5) * X.shk * 3, 0); X.shk = Math.max(0, X.shk - dt * 3); }
          // 기둥
          for (const pl of pillars) { const x = pl.x - camX; if (x > X.W + 4 || x + pl.w < -4) continue; X.P('#0b0710', x, TOP, pl.w, X.H - TOP); X.P('rgba(255,207,128,.55)', x, TOP, pl.w, 1);
            { let sd = Math.floor(pl.x * 7) % 97; const rn = () => (sd = (sd * 37 + 11) % 97) / 97; X.q.fillStyle = '#0b0710'; const mc = pl.gate || pl === pillars[0] ? -99 : x + pl.w / 2; /* 과녁(빨간 십자) 둘레에는 풀·돌을 두지 않아 가리지 않게 */ for (let gx = x + 1; gx < x + pl.w - 1; gx += 2 + rn() * 3) { const gh = 1 + rn() * 2.5; if (Math.abs(gx + .35 - mc) > 3.2) X.q.fillRect(gx, TOP - gh, .7, gh); } if (pl.w > 20 && !pl.gate) { let rx = x + 3 + rn() * (pl.w - 10); if (Math.abs(rx + 2 - mc) < 6) rx = rx + 2 < mc ? mc - 8.5 : mc + 4.5; X.q.beginPath(); X.q.ellipse(rx + 2, TOP, 2.6, 1.6, 0, Math.PI, 0); X.q.fill(); } X.q.fillStyle = 'rgba(255,207,128,.08)'; for (let yy = TOP + 6; yy < X.H; yy += 7) X.q.fillRect(x + 1, yy, pl.w - 2, .5); }
            if (pl.gate) { X.P('#0b0710', x + 10, TOP - 30, 26, 30); X.P('#0b0710', x + 7, TOP - 34, 32, 5); X.P('#0b0710', x + 6, TOP - 40, 6, 8); X.P('#0b0710', x + 34, TOP - 40, 6, 8); X.P(`rgba(255,226,168,${.5 + .3 * Math.sin(tt * 3)})`, x + 19, TOP - 18, 8, 18); }
            else if (pl !== pillars[0]) { const cx = x + pl.w / 2; const lit = planks.some((k) => k.pf && Math.abs(k.x + k.len - (pl.x + pl.w / 2)) < 3); if (!lit && pl === pillars[cur + 1]) { /* 다음 과녁: '완벽' 범위(가운데 ±2.2)를 기둥 윗면에 빛 띠로, 십자 뒤에 붉은 빛 — 어두운 실루엣 속에서도 보이게 */ const pu = .5 + .5 * Math.sin(tt * 5); const rg = X.q.createRadialGradient(cx, TOP - 2, 0, cx, TOP - 2, 7); rg.addColorStop(0, `rgba(255,120,90,${.45 + .25 * pu})`); rg.addColorStop(1, 'rgba(255,120,90,0)'); X.q.fillStyle = rg; X.q.fillRect(cx - 7, TOP - 9, 14, 11); X.P(`rgba(255,${Math.round(150 + 60 * pu)},120,${.75 + .25 * pu})`, cx - 2.2, TOP - .2, 4.4, 1.2); } X.P(lit ? '#fff0b0' : '#c84a3a', cx - .5, TOP - 4, 1, 4); X.P(lit ? '#fff0b0' : '#c84a3a', cx - 1.5, TOP - 3, 3, 1); if (lit) { const lg = X.q.createRadialGradient(cx, TOP - 3, 0, cx, TOP - 3, 8); lg.addColorStop(0, 'rgba(255,240,180,.7)'); lg.addColorStop(1, 'rgba(255,240,180,0)'); X.q.fillStyle = lg; X.q.fillRect(cx - 8, TOP - 11, 16, 16); } } }
          // 놓인 판자
          for (const k of planks) { X.P(k.pf ? '#ffe2a8' : '#c9a14e', k.x - camX, TOP - 1.5, k.len, 1.5); }
          // 자라는/넘어가는 판자
          if (state === 'grow' || state === 'fall' || state === 'fix') { const x0 = pr - camX; X.q.save(); X.q.translate(x0, TOP); X.q.rotate(state === 'grow' ? -Math.PI / 2 : state === 'fix' ? 0 : ang); X.q.shadowBlur = 6; X.q.shadowColor = '#ffcf80'; X.P('#e2b65c', 0, -1.5, len, 1.6); X.q.restore(); }
          // 인물: 바오로가 주인공 어깨에 기대어 절뚝이며 걷는다
          const walking = state === 'walk' || state === 'arrive', bx = walkX - camX, lean = -.16 + (walking ? Math.sin(tt * 7) * .05 : 0) + (stumble > 0 ? Math.sin(tt * 30) * .15 : 0);
          drawSil('paul', bx - 7, TOP, walking, lean, 1); drawSil(ME_ID, bx, TOP, walking, stumble > 0 ? Math.sin(tt * 30) * .1 : 0, 1);
          if (crossed >= 3 || state === 'fix') drawSil('barn', pillars[Math.max(0, cur - 1)].x + pillars[Math.max(0, cur - 1)].w - 10 - camX, TOP, false, 0, 1);
          X.q.restore(); X.drawParts(dt);
          X.hudFS = () => ({ l: `골짜기 ${crossed}/${NG}`, r: `완벽 ${perf} · 휘청 ${X.miss}`, p: crossed / NG });
          if (!X.RDY && state === 'idle' && crossed === 0 && X.T < 6) { X.q.fillStyle = 'rgba(255,240,210,.9)'; X.q.font = '700 7px sans-serif'; X.q.textAlign = 'center'; X.q.fillText('누르고 있으면 판자가 자라요', X.W / 2, 24); X.q.fillText('빨간 십자 한가운데에 닿으면 완벽!', X.W / 2, 33); X.q.textAlign = 'left'; }
        });
  };
})();

/* ── 놀이 정보 (공통 파일이 이것을 읽어 씀: 앨범 이름·태그·썸네일, 명예의 전당, 순위, 음악·효과음, 가로 화면) ──
   name: 이름(명예의 전당·관리자)  alias: 이야기 제목이 없을 때 앨범 이름  rank: 순위 서버 이름(영문자만, 기본=놀이 이름, 0이면 순위 없음)
   kind: '점수'(높을수록 위, 기본) / '시간'(빠를수록 위)  land: 가로 큰 화면  side: 큰 화면 양옆 버튼 안내  music·sfx: 시작할 때 음악·효과음
   thumb: 앨범 그림(bg/<thumb>.png)  screen·t: 앨범 태그·걸리는 시간  order: 명예의 전당 순서  fame: 명예의 전당 줄을 직접 줄 때
   새 순위 놀이는 순위 서버(Apps Script)의 점수게임_·최소초·최대점에도 총괄 창이 한 줄 넣어야 기록이 올라가요. */
(window.PAUL_MINI_META = window.PAUL_MINI_META || {}).carry = {"name": "바오로 부축하기", "alias": "판자 다리 놓기", "land": 1, "side": 1, "music": "dusk", "screen": "가로 화면", "t": "약 1분", "order": 20};
