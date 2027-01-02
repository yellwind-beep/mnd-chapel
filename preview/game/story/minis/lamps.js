/* 바오로의 길 큰 화면 놀이 'lamps' — story.js 에서 옮겨 옴(동작 같음). 이 파일만 고치면 된다(작업 창: game/lamps 브랜치).
   X: story.js 큰 화면 놀이 틀이 넘기는 살아 있는 값(X.miss, X.FS, X.loopW …). 읽고 쓰면 story.js 의 그 변수를 바로 읽고 쓴다. */
(function () {
  window.PaulBig = window.PaulBig || {};
  window.PaulBig.lamps = (X) => {
        /* 트로아스: 무한의 계단식 '등불이 켜지는 계단' — 3층 위층 방(사도 20,8-9)까지 어둠 속 계단을 오른다. 큰 화면(전체 화면)으로 한다.
           오르기: 보는 방향으로 한 칸 · 방향 바꾸기: 반대로 꺾어 한 칸. 3단계(아래층 40칸 · 바람 부는 계단 50칸 · 위층 방으로 60칸).
           틀리면 떨어져 그 단계 처음부터 다시. 같은 단계에서 여러 번 떨어지면 숨 막대가 천천히 줄어 조금 쉬워진다. 배경음악 'stairs'. */
        const FL = [40, 90], NS = 151, STW = 12, STH = 8, STG = [['1단계 · 아래층 계단', '천천히 방향을 익혀요'], ['2단계 · 바람 부는 계단', '창문 바람이 등불을 줄여요'], ['3단계 · 위층 방으로', '숨이 빨리 차요. 끝까지!']];
        const MID = [20, 65, 120], stOf = (i) => i >= FL[1] ? 2 : i >= FL[0] ? 1 : 0, st0 = (s2) => [0, FL[0], FL[1]][s2];
        const dirs = [1]; { let d = 1, run = 0; for (let i = 1; i < NS; i++) { if (FL.includes(i) || FL.includes(i - 1) || MID.includes(i) || MID.includes(i - 1)) { dirs.push(d); continue; } run++; const sg2 = stOf(i), lim = [3, 2, 1][sg2] + Math.floor(Math.random() * [4, 4, 3][sg2]); if (run >= lim) { d = -d; run = 0; } dirs.push(d); } }
        window.__mgMusic = 'stairs';
        const SXw = [0], SYw = [0]; for (let i = 1; i < NS; i++) { SXw.push(SXw[i - 1] + dirs[i] * STW); SYw.push(SYw[i - 1] - STH); }
        const OIL0 = []; for (let i = 6; i < NS - 3; i += 7 + Math.floor(Math.random() * 4)) OIL0.push(i);
        let HH = X.H, full = false, state = 'ready', stFalls = 0, clrT = 0, runT = 0, k = 0, face = 1, tm = 1, lit = new Set([0]), camX = 0, camY = 0, rad = 40, gust = 0, gustT = 7, combo = 0, lastT = 0, fallT = 0, fallY = 0, best = 0, falls = 0, outT = 0, oil = new Set(OIL0); const hopA = { t: 1, fx: 0, fy: 0 }, best0 = new Set();
        /* 길잡이: 처음 1단계 12칸과 떨어진 뒤 4칸은 눌러야 할 단추가 반짝임. 떨어질 때는 까닭·눌렀어야 할 단추·돌아갈 곳을 화면 가운데 판에 */
        let hintK = 0, fallWhy = '', fallNeed = '', fallBack = 0;
        const backTo = () => { const sg2 = stOf(k); return stFalls >= 2 && best >= MID[sg2] ? MID[sg2] : st0(sg2); };
        const setFull = (on) => { full = on; X.$('ovl').classList.toggle('stfs', on); X.box.classList.toggle('stfs', on); const vw = Math.max(320, innerWidth), vh = Math.max(480, innerHeight); HH = on ? Math.round(Math.min(470, Math.max(260, X.W * vh / vw))) : X.H; X.cv.height = HH * X.MS; X.q.imageSmoothingEnabled = false; };
        const restart = () => { const ck = backTo(); k = ck; hintK = ck + 4; face = dirs[ck + 1] || 1; tm = 1; rad = 40; gust = 0; combo = 0; hopA.t = 1; state = 'play'; for (const i of [...lit]) if (i > ck) lit.delete(i); lit.add(ck); oil = new Set(OIL0.filter((i) => i > ck)); camX = SXw[k]; camY = SYw[k];
          X.pop(MID.includes(ck) ? '계단참부터 다시!' : `${stOf(ck) + 1}단계 처음부터 다시!`, 'gd', 50, 30); };
        const fallDown = (why, need) => { if (state !== 'play') return; state = 'fall'; fallT = 1.1; fallY = 0; X.miss++; falls++; stFalls++; combo = 0; X.shk = 1; X.buzz(60); X.sfx.no(); fallWhy = why; fallNeed = need || ''; fallBack = backTo(); };
        const climb = (turn) => { if (X.over) return; if (state === 'ready') { setFull(true); state = 'play'; X.T = 0; return; } if (state === 'clear') { if (clrT <= 0) { state = 'play'; tm = 1; lastT = X.T; } return; } if (state !== 'play' || k >= NS - 1) return; if (turn) face = -face; const nd = dirs[k + 1];
          if (nd !== face) { fallDown(turn ? '반대쪽이에요! 떨어졌어요' : '헛디뎌 떨어졌어요!', turn ? '오르기 ▶' : '◀ 방향 바꾸기'); return; }
          hopA.fx = SXw[k]; hopA.fy = SYw[k]; hopA.t = 0; k++; best = Math.max(best, k); lit.add(k); tm = Math.min(1, tm + .045); combo = X.T - lastT < .45 ? combo + 1 : 1; lastT = X.T;
          X.tone(392 * Math.pow(2, (k % 12) / 12), .05, 'triangle', .035); if (combo > 0 && combo % 10 === 0) { X.pop(`열심 ×${combo}`, 'gd', 50, 30); rad = Math.min(56, rad + 6); }
          if (oil.has(k)) { oil.delete(k); rad = Math.min(58, rad + 14); tm = Math.min(1, tm + .15); X.pop('기름 한 방울', 'gd', 50, 34); X.tone(880, .1, 'triangle', .05); }
          if (MID.includes(k) && !best0.has(k)) { best0.add(k); X.pop('계단참', 'pf', 50, 22); X.tone(660, .1); }
          if (FL.includes(k)) { state = 'clear'; clrT = .8; stFalls = 0; combo = 0; rad = Math.min(58, rad + 10); X.tone(660, .12); X.tone(990, .16, 'triangle', .05, .1); X.tone(1320, .22, 'triangle', .04, .22); }
          if (k >= NS - 1) { state = 'top'; X.pop('위층 방에 닿았어요!', 'pf', 50, 22); X.tone(523, .1); X.tone(784, .14, 'triangle', .05, .1); X.tone(1047, .3, 'triangle', .05, .22); outT = 1.8; } };
        X.mkBtn('◀ 방향 바꾸기', () => climb(true)); X.mkBtn('오르기 ▶', () => climb(false));
        X.cv.addEventListener('pointerdown', (e) => { e.preventDefault(); const r = X.cv.getBoundingClientRect(); climb((e.clientX - r.left) / r.width < .5); });
        document.addEventListener('keydown', function kd(e) { if (X.done) { document.removeEventListener('keydown', kd); return; } if (e.repeat) return; if (['ArrowLeft', 'a', 'z'].includes(e.key)) { e.preventDefault(); climb(true); } else if (['ArrowRight', 'd', 'x', ' '].includes(e.key)) { e.preventDefault(); climb(false); } });
        window.__lamps = () => ({ phase: state === 'top' || X.over ? 'done' : state === 'play' ? 'input' : state === 'clear' && clrT <= 0 ? 'clear' : state, need: dirs[k + 1] === face ? 'climb' : 'turn', k, falls, stage: stOf(k) + 1 }); window.__lampTap = (t) => climb(t === 'turn');
        const hudUp = () => { X.hud.innerHTML = `<span>${stOf(k) + 1}단계 · 계단 <b>${k}</b>/${NS - 1}</span><span>⏱ <b>${runT.toFixed(1)}</b>초 · 떨어짐 <b>${X.miss}</b></span>`; };
        window.__lampsRank = () => ({ runT, topR: X.RK.top });
        const fitT = (t, y, px, col) => { let f = px; X.q.font = `700 ${f}px sans-serif`; const mw = X.W - 28, w0 = X.q.measureText(t).width; if (w0 > mw) { f = Math.max(7, px * mw / w0); X.q.font = `700 ${f}px sans-serif`; } X.q.fillStyle = col; X.q.fillText(t, X.W / 2, y); };
        const rr = (x, y, w, h, r) => { X.q.beginPath(); X.q.moveTo(x + r, y); X.q.arcTo(x + w, y, x + w, y + h, r); X.q.arcTo(x + w, y + h, x, y + h, r); X.q.arcTo(x, y + h, x, y, r); X.q.arcTo(x, y, x + w, y, r); X.q.closePath(); };
        X.loop((dt, tt) => {
          X.T += dt; hopA.t = Math.min(1, hopA.t + dt * 9);
          if (state === 'clear') clrT -= dt;
          if (state === 'play' || state === 'fall') runT += dt;
          if (state === 'play') { const sg2 = stOf(k), ease = Math.max(.6, 1 - stFalls * .12); tm -= dt * ([.032, .04, .05][sg2] + Math.min(.02, (k - st0(sg2)) * .0004)) * ease; if (tm <= 0) fallDown('숨이 차 떨어졌어요', ''); if (sg2 >= 1) gustT -= dt; if (gustT <= 0) { gust = 2.2; gustT = 6 + Math.random() * 5; X.pop('창문 바람!', 'ms', 50, 18); } }
          if (state === 'fall') { fallT -= dt; fallY += dt * (40 + (1.1 - fallT) * 260); if (fallT <= 0) restart(); }
          gust = Math.max(0, gust - dt); const R0 = (gust > 0 ? Math.max(18, rad * .5) : rad) * (full ? 1.35 : 1); rad = Math.max(32, rad - dt * .6);
          const e2 = 1 - Math.pow(1 - hopA.t, 2), px = hopA.t < 1 ? hopA.fx + (SXw[k] - hopA.fx) * e2 : SXw[k], py = (hopA.t < 1 ? hopA.fy + (SYw[k] - hopA.fy) * e2 : SYw[k]) - Math.sin(hopA.t * Math.PI) * 4 + (state === 'fall' ? fallY : 0);
          if (state !== 'fall') { camX += (px - camX) * Math.min(1, dt * 8); camY += (py - camY) * Math.min(1, dt * 8); }
          const toS = (wx, wy) => [X.W / 2 + (wx - camX), HH * (full ? .6 : .66) + (wy - camY)];
          X.q.save(); if (X.shk > 0) { X.q.translate((Math.random() - .5) * X.shk * 3, 0); X.shk = Math.max(0, X.shk - dt * 3); }
          if (full) { const Z = 1.45, cy = HH * .6; X.q.translate(X.W / 2, cy); X.q.scale(Z, Z); X.q.translate(-X.W / 2, -cy); }
          const prog = k / (NS - 1), sg = X.q.createLinearGradient(0, 0, 0, HH); sg.addColorStop(0, '#05060f'); sg.addColorStop(1, `rgb(${18 + prog * 20},${14 + prog * 12},${24 + prog * 10})`); X.q.fillStyle = sg; X.q.fillRect(-X.W, -HH, X.W * 3, HH * 3);
          for (let i = 0; i < 50; i++) { const sx = (i * 53) % X.W, sy = ((i * 37 - camY * .1) % HH + HH) % HH; X.P(`rgba(255,250,230,${.3 + .3 * Math.sin(tt + i)})`, sx, sy, 1, 1); }
          const BH = 18, rows = Math.ceil(HH / BH) + 3; for (let r = -2; r < rows; r++) { const by = ((r * BH - camY * .5) % (rows * BH) + rows * BH) % (rows * BH) - 30; for (let c = -1; c < 10; c++) X.P('rgba(40,30,26,.5)', c * 24 + (((r % 2) + 2) % 2) * 12 - ((camX * .5) % 24), by, 22, 16); }
          const [plx, ply] = toS(px, py - 8), span = full ? 22 : 9;
          for (let i = Math.max(0, k - 30); i < Math.min(NS, k + span); i++) { const [sx, sy] = toS(SXw[i], SYw[i]), d = Math.hypot(sx - plx, sy - ply), on = lit.has(i), ahead = i > k && i <= k + 9 ? .62 - (i - k) * .035 : 0, vis = on ? 1 : Math.max(ahead, Math.min(1, 1.25 - d / R0));
            if (vis <= .02 || sy < -10 || sy > HH + 10) continue; X.q.globalAlpha = vis; X.P('#140e0a', sx - STW / 2 - 1, sy - 1, STW + 2, 7); X.P(on ? '#b08a5a' : '#8a7458', sx - STW / 2, sy, STW, 2); X.P(on ? '#6a5036' : '#54463a', sx - STW / 2, sy + 2, STW, 4); X.P(on ? 'rgba(255,236,190,.7)' : 'rgba(255,230,180,.45)', sx - STW / 2, sy, STW, 1);
            if (FL.includes(i) || MID.includes(i) || i === NS - 1) { X.P('#3a2a1e', sx - 22, sy, 44, 4); X.P('#8a6a46', sx - 22, sy, 44, 1); }
            if (oil.has(i)) { X.P('#2a1a10', sx - 2, sy - 6, 5, 6); X.P('#e2b65c', sx - 1, sy - 5, 3, 4); X.P('#fff0b0', sx, sy - 7 + Math.sin(tt * 5), 1, 1); }
            X.q.globalAlpha = 1;
            if (on) { const lx = sx + (dirs[i] > 0 ? -STW / 2 - 3 : STW / 2 + 2), ly = sy - 9; const lg = X.q.createRadialGradient(lx, ly, 0, lx, ly, 9); lg.addColorStop(0, `rgba(255,210,120,${.55 + .15 * Math.sin(tt * 9 + i)})`); lg.addColorStop(1, 'rgba(255,180,80,0)'); X.q.fillStyle = lg; X.q.fillRect(lx - 9, ly - 9, 18, 18); X.P('#7a5a3a', lx - 1, ly + 2, 3, 2); X.P('#ffe2a8', lx, ly - 1 + Math.round(Math.sin(tt * 11 + i)), 1, 2); } }
          X.q.strokeStyle = 'rgba(255,214,140,.35)'; X.q.lineWidth = 1; X.q.beginPath(); for (let i = Math.max(0, k - 30); i <= k; i++) { const [sx, sy] = toS(SXw[i], SYw[i]); if (i === Math.max(0, k - 30)) X.q.moveTo(sx, sy - 1); else X.q.lineTo(sx, sy - 1); } X.q.stroke();
          for (const f of FL) { if (Math.abs(f - k) > 16) continue; const [sx, sy] = toS(SXw[f], SYw[f]); for (const ox of [-16, 12]) { X.P('rgba(20,14,10,.9)', sx + ox, sy - 9, 6, 9); X.P('rgba(20,14,10,.9)', sx + ox + 1, sy - 13, 4, 4); } }
          const pg = X.q.createRadialGradient(plx, ply, 2, plx, ply, R0); pg.addColorStop(0, 'rgba(255,214,140,.32)'); pg.addColorStop(1, 'rgba(255,214,140,0)'); X.q.fillStyle = pg; X.q.fillRect(plx - R0, ply - R0, R0 * 2, R0 * 2);
          const [mx, my] = toS(px, py); X.meF.x = mx; X.meF.y = my; X.meF.tx = mx + face; X.meF.dir = face; X.meF.sc = full ? 1.5 : 1.25; X.meF.walk = hopA.t < 1; X.meF.rot = state === 'fall' ? (1.1 - fallT) * 4 * face : 0; X.fig(X.meF, tt * 2);
          if (state !== 'fall') { X.P('#2a1a10', mx + face * 4 - 1, my - 16, 4, 4); X.P('#ffe2a8', mx + face * 4, my - 18 + Math.round(Math.sin(tt * 12)), 2, 2); }
          if (k > NS - 14) { const [tx, ty] = toS(SXw[NS - 1], SYw[NS - 1]); X.P('#1a120c', tx - 30, ty - 34, 60, 34); X.P('#2a1e16', tx - 28, ty - 32, 56, 30); const a2 = state === 'top' ? Math.min(1, (1.8 - outT) * 1.2) : .15; for (let j = 0; j < 7; j++) { const lx2 = tx - 24 + j * 8, ly2 = ty - 26 + (j % 2) * 4; const lg = X.q.createRadialGradient(lx2, ly2, 0, lx2, ly2, 8); lg.addColorStop(0, `rgba(255,214,130,${a2})`); lg.addColorStop(1, 'rgba(255,214,130,0)'); X.q.fillStyle = lg; X.q.fillRect(lx2 - 8, ly2 - 8, 16, 16); X.P(`rgba(255,240,190,${a2})`, lx2, ly2, 1, 2); }
            X.P('#0b0710', tx + 20, ty - 22, 7, 9); X.P('rgba(20,14,10,.95)', tx + 21, ty - 20, 4, 6); }
          if (gust > 0) for (let i = 0; i < 12; i++) { const y = 10 + (i * 29) % (HH - 20), x = ((i * 47 + tt * 300) % (X.W + 30)) - 15; X.P('rgba(200,220,255,.35)', X.W - x, y, 14, 1); }
          if (state === 'fall') { X.q.fillStyle = `rgba(160,30,30,${Math.min(.35, fallT * .35)})`; X.q.fillRect(0, 0, X.W, HH); }
          X.q.restore();
          // 위: 시간 막대와 층 / 아래: 큰 화면에서는 두 버튼을 그림으로
          X.P('rgba(10,20,30,.75)', 8, 5, X.W - 16, 5); X.P(tm < .25 ? '#e48a6a' : '#ffd27a', 9, 6, (X.W - 18) * Math.max(0, tm), 3);
          if (full) { X.q.fillStyle = '#f4ecdd'; X.q.font = '700 8px sans-serif'; X.q.textAlign = 'left'; X.q.fillText(`${stOf(k) + 1}단계 · ${k - st0(stOf(k))}/${[FL[0], FL[1] - FL[0], NS - 1 - FL[1]][stOf(k)]}`, 9, 20); X.q.textAlign = 'center'; X.q.fillStyle = '#ffe2a8'; X.q.font = '700 9px sans-serif'; X.q.fillText(`⏱ ${runT.toFixed(1)}초`, X.W / 2, 21); X.q.font = '700 8px sans-serif'; X.q.fillStyle = '#f4ecdd'; X.q.textAlign = 'right'; X.q.fillText(`떨어짐 ${X.miss}`, X.W - 9, 20); X.q.textAlign = 'left';
            if (X.RK.top && X.RK.top.top && X.RK.top.top[0]) { X.q.font = '700 7.5px sans-serif'; X.q.fillStyle = 'rgba(255,226,168,.92)'; X.q.textAlign = 'center'; X.q.fillText(`이번 달 1등 ${X.RK.top.top[0].s.toFixed(1)}초`, X.W / 2, 31); X.q.textAlign = 'left'; }
            const by = HH - 34, guide = state === 'play' && k < NS - 1 && ((stOf(k) === 0 && best < 12) || k < hintK), gNeed = dirs[k + 1] === face ? 1 : 0, gA = .55 + .45 * Math.sin(tt * 8); for (const [x, lab, hot, gi] of [[6, '◀ 방향 바꾸기', false, 0], [X.W / 2 + 3, '오르기 ▶', true, 1]]) { const gl = guide && gi === gNeed; rr(x, by, X.W / 2 - 9, 26, 6); X.q.fillStyle = gl ? `rgba(255,214,120,${.3 + .25 * gA})` : guide ? 'rgba(60,60,70,.25)' : hot ? 'rgba(226,182,92,.28)' : 'rgba(120,160,200,.22)'; X.q.fill(); X.q.strokeStyle = gl ? `rgba(255,236,170,${.7 + .3 * gA})` : hot ? 'rgba(255,226,168,.7)' : 'rgba(180,210,240,.6)'; X.q.lineWidth = gl ? 2 : 1; X.q.stroke(); X.q.fillStyle = '#fff4e0'; X.q.font = '700 9px sans-serif'; X.q.textAlign = 'center'; X.q.fillText(lab, x + (X.W / 2 - 9) / 2, by + 16.5); X.q.textAlign = 'left'; } }
          if (state === 'ready') { X.q.fillStyle = 'rgba(0,0,0,.45)'; X.q.fillRect(0, 0, X.W, HH); const cy0 = HH / 2; rr(10, cy0 - 30, X.W - 20, 64, 7); X.q.fillStyle = 'rgba(16,12,10,.82)'; X.q.fill(); X.q.strokeStyle = 'rgba(255,214,140,.55)'; X.q.lineWidth = .8; X.q.stroke(); X.q.textAlign = 'center';
            /* 작은 휴대폰(상자 안 캔버스가 약 300px)에서도 13px 이상으로 읽히게 8.5px 이상, 넘치면 폭에 맞춰 줄임 */
            fitT('화면을 누르면 큰 화면으로 시작해요', cy0 - 15, 10, '#ffe2a8'); fitT('오른쪽 = 오르기 · 왼쪽 = 방향 바꾸기', cy0 - 1, 8.5, '#f4ecdd'); fitT('틀리면 그 단계 처음부터 다시 올라요', cy0 + 12, 8.5, '#f4ecdd');
            const t1 = X.RK.top && X.RK.top.top && X.RK.top.top[0]; const n1 = t1 ? (String(t1.n).length > 12 ? String(t1.n).split(' · ').pop().slice(0, 10) : String(t1.n)) : ''; fitT(t1 ? `⏱ 이번 달 1등 ${n1} ${t1.s.toFixed(1)}초` : '⏱ 시간 겨루기 · 이번 달 순위', cy0 + 26, 8.5, '#ffd27a'); X.q.textAlign = 'left'; }
          if (state === 'fall' && fallWhy) { const cy3 = HH * .3, lost = Math.max(0, k - fallBack); rr(12, cy3 - 20, X.W - 24, fallNeed ? 56 : 44, 7); X.q.fillStyle = 'rgba(30,12,10,.9)'; X.q.fill(); X.q.strokeStyle = 'rgba(240,150,120,.75)'; X.q.lineWidth = 1; X.q.stroke(); X.q.textAlign = 'center';
            fitT(fallWhy, cy3 - 4, 10, '#ffc4a8'); if (fallNeed) fitT(`여기서는 '${fallNeed}'를 눌러야 했어요`, cy3 + 10, 8.5, '#fff4e0'); fitT(MID.includes(fallBack) ? `계단참(${fallBack - st0(stOf(fallBack))}칸)부터 다시` : `${stOf(fallBack) + 1}단계 처음부터 다시${lost ? ` · ${lost}칸 아래로` : ''}`, cy3 + (fallNeed ? 24 : 12), 8.5, '#ffd27a'); X.q.textAlign = 'left'; }
          if (state === 'clear') { const ns = stOf(k), cy2 = HH * .36; X.q.fillStyle = 'rgba(0,0,0,.5)'; X.q.fillRect(0, 0, X.W, HH); rr(18, cy2 - 26, X.W - 36, 64, 8); X.q.fillStyle = 'rgba(30,22,16,.92)'; X.q.fill(); X.q.strokeStyle = 'rgba(255,214,140,.7)'; X.q.lineWidth = 1; X.q.stroke();
            X.q.textAlign = 'center'; X.q.fillStyle = '#ffe2a8'; X.q.font = '700 10px sans-serif'; X.q.fillText(`${ns}단계 통과!`, X.W / 2, cy2 - 9); X.q.fillStyle = '#fff4e0'; X.q.font = '700 8px sans-serif'; X.q.fillText(STG[ns][0], X.W / 2, cy2 + 6); X.q.fillStyle = '#e4d8c4'; X.q.font = '700 8px sans-serif'; X.q.fillText(STG[ns][1], X.W / 2, cy2 + 18); if (clrT <= 0 && Math.sin(tt * 5) > -.3) { X.q.fillStyle = '#ffd27a'; X.q.font = '700 8.5px sans-serif'; X.q.fillText('화면을 누르면 이어서 올라요', X.W / 2, cy2 + 31); } X.q.textAlign = 'left'; }
          X.drawParts(dt); hudUp();
          if (state === 'top' && outT > 0 && !X.over) { outT -= dt; if (outT <= 0) { setFull(false); window.__mgMusic = ''; const fin = runT; X.rankLater(fin); X.end([`${runT.toFixed(1)}초 만에, 한 번도 떨어지지 않고 위층 방에 닿았어요. 등불이 많이 켜져 있었다 (사도 20,8).`, `${runT.toFixed(1)}초 · 몇 번 떨어졌지만 다시 올라 위층 방에 닿았어요. 방 안 가득 등불이 켜져요.`, `${runT.toFixed(1)}초 · 여러 번 떨어졌지만 끝내 위층 방에 닿았어요. 등불이 하나둘 켜져요.`]); } }
        });
  };
})();

/* ── 놀이 정보 (공통 파일이 이것을 읽어 씀: 앨범 이름·태그·썸네일, 명예의 전당, 순위, 음악·효과음, 가로 화면) ──
   name: 이름(명예의 전당·관리자)  alias: 이야기 제목이 없을 때 앨범 이름  rank: 순위 서버 이름(영문자만, 기본=놀이 이름, 0이면 순위 없음)
   kind: '점수'(높을수록 위, 기본) / '시간'(빠를수록 위)  land: 가로 큰 화면  side: 큰 화면 양옆 버튼 안내  music·sfx: 시작할 때 음악·효과음
   thumb: 앨범 그림(bg/<thumb>.png)  screen·t: 앨범 태그·걸리는 시간  order: 명예의 전당 순서  fame: 명예의 전당 줄을 직접 줄 때
   새 순위 놀이는 순위 서버(Apps Script)의 점수게임_·최소초·최대점에도 총괄 창이 한 줄 넣어야 기록이 올라가요. */
(window.PAUL_MINI_META = window.PAUL_MINI_META || {}).lamps = {"name": "등불 계단", "alias": "좌우 계단 오르기", "kind": "시간", "screen": "큰 화면", "t": "약 1분", "order": 22};
