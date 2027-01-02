/* 바오로의 길 큰 화면 놀이 'basket' — story.js 에서 옮겨 옴(동작 같음). 이 파일만 고치면 된다(작업 창: game/basket 브랜치).
   X: story.js 큰 화면 놀이 틀이 넘기는 살아 있는 값(X.miss, X.FS, X.loopW …). 읽고 쓰면 story.js 의 그 변수를 바로 읽고 쓴다. */
(function () {
  window.PaulBig = window.PaulBig || {};
  window.PAUL_MINI_AT = window.PAUL_MINI_AT || {}; window.PAUL_MINI_AT.damascus = { before: { place: '여러 해 뒤' }, step: { play: 'basket', title: '성벽에서 바구니 내리기', desc: '화면을 꾹 누르면 바구니가 내려가고, 떼면 멈춰요. 등불·창문·달빛이 비출 땐 손을 떼고 숨죽여요.', cite: '사도 9,23-25', bg: 'city' } };
  window.PaulBig.basket = (X) => { const bkT0 = performance.now(); let ropeT = 0;
        /* 다마스쿠스(사도 9,23-25): 밤에 성벽에서 바구니로 내려가기. 세로 큰 화면(휴대폰을 돌리지 않음, 계단 놀이와 같은 방식).
           버튼 없이 화면 어디든 꾹 누르면 내려가고 떼면 멈춘다. 세 구간: ① 성벽 위 순찰병 등불 ② 성벽에 난 창문들 ③ 성 밖 순찰병 횃불과 달빛.
           빛 속에서 움직이면 '눈길'이 차고, 가득 차면 들켜 줄이 끌어올려진다. 오래 꾹 누르고 있으면 줄이 삐걱거려 눈길이 찬다(끊어 누르기).
           음악 'wall'(직접 만든 곡, tools/game-dev/music/wall.py), 위험할수록 심장 소리가 빨라진다.
           점수 = 3000 − 걸린 초×12 − 들킴×300(최소 200) + 아슬아슬×100 + 안 들키고 지난 구간×200. */
        const W = 128, Z = 192 / W, TOP = 46, GROUND = 640, RX = 64, Y0 = TOP + 12, YEND = GROUND - 15, rnd = (a, b) => a + Math.random() * (b - a);
        let H = 112 / Z, CH = 112;
        const hh = (a, b) => { let n = (a * 374761393 + b * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
        let lastSrc = '', state = 'ready', full = false, cd = 0, by = Y0, v = 0, holdT = 0, cam = 0, eye = 0, safe = 0, stun = 0, pull = 0, beatT = 0, sec = 0, introT = 5, landed = 0, creakCd = 0, everHeld = 0, PT = 0;
        /* 아슬아슬: 빛이 닿기 바로 전(0.7초 안)에 손을 떼 멈춰 있으면 +100. 구간을 한 번도 안 들키고 지나면 +200. 위험을 무릅쓸 이유 */
        const NEAR = 100, CLEAN = 200; let near = 0, clean = 0, movedAgo = 9, litBits = 0, gaPrev = '', winPrev = [], moPrev = '', nearCd = 0, missAt = 0, nearTip = 0; const fl = []; /* 바구니 곁에 잠깐 뜨는 큰 글자 */
        const flash = (a, b, c, T) => { fl.length = 0; fl.push({ a, b, c, t: T || 1.3, T: T || 1.3 }); };
        const setFull = (on) => { full = on; X.$('ovl').classList.toggle('stfs', on); X.box.classList.toggle('stfs', on); const vw = Math.max(320, innerWidth), vh = Math.max(480, innerHeight); CH = on ? Math.round(Math.min(470, Math.max(260, 192 * vh / vw))) : 112; H = CH / Z; X.cv.height = CH * X.MS; X.q.imageSmoothingEnabled = false; };
        addEventListener('resize', function rs() { if (X.done) { removeEventListener('resize', rs); return; } if (full) setFull(true); });
        const holds = new Set(); let keyHold = false; const holding = () => (holds.size > 0 || keyHold) && !X.over && state === 'play' && cd <= 0;
        const begin = () => { if (state !== 'ready') return; setFull(true); state = 'play'; cd = 2.2; window.__mgMusic = 'wall'; };
        X.cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (state === 'ready') { begin(); return; } if (X.over) return; holds.add(e.pointerId); try { X.cv.setPointerCapture(e.pointerId); } catch (e2) {} });
        for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) X.cv.addEventListener(ev, (e) => holds.delete(e.pointerId));
        addEventListener('blur', () => holds.clear());
        document.addEventListener('keydown', function kd(e) { if (X.done) { document.removeEventListener('keydown', kd); return; } if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 's') { e.preventDefault(); if (state === 'ready') begin(); else keyHold = true; } });
        document.addEventListener('keyup', function ku(e) { if (X.done) { document.removeEventListener('keyup', ku); return; } if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 's') keyHold = false; });
        /* 놀이 도중 화면이 꺼지거나 다른 앱에 갔다 오면: 손을 뗀 것으로 보고 '준비하세요 2·1'을 다시 센다 */
        document.addEventListener('visibilitychange', function vh() { if (X.done) { document.removeEventListener('visibilitychange', vh); return; } holds.clear(); keyHold = false; if (!document.hidden && state === 'play' && !X.over) cd = Math.max(cd, 2.2); });
        window.__mgFrz = () => state !== 'play' || cd > 0; window.__mgStart = () => { begin(); cd = 0; };
        /* ① 성벽 위 순찰병: 걷다가 멈춰 등불을 성벽 아래로 비춘다(먼저 '!'와 발소리) */
        const GA = { x: 20, tx: 40, st: 'walk', t: 3.2, d: 1, stepT: 0 };
        const gaNext = () => { GA.st = 'walk'; GA.tx = RX + (Math.random() < .72 ? rnd(-14, 14) : rnd(-50, 50)); GA.t = rnd(1.6, 3.4); };
        /* ② 성벽에 난 창문: 닫힘 → 틈새 빛이 깜빡(삐걱) → 활짝 열림(얼굴) → 닫힘 */
        const WIN = [[RX - 19, 320], [RX + 19, 378], [RX - 19, 436], [RX + 19, 494]].map(([x, y], i) => ({ x, y, st: 'shut', t: 1.2 + i * .9 }));
        /* ③ 성 밖: 횃불 든 순찰병이 성벽 밑을 오가고, 구름이 걷히면 달빛 */
        const GP = { x: 8, d: 1, wait: 0 }, MO = { st: 'dark', t: 3.5 };
        const S1 = 288, S2 = 528, SECN = ['성벽 위 순찰병', '성벽의 창문들', '성 밖 · 횃불과 달빛'];
        const CAUGHT = { a: '성벽 위 등불에 들켰어요!', w: '창가 사람에게 들켰어요!', c: '횃불에 들켰어요!', m: '달빛에 들켰어요!', r: '줄이 삐걱해 들켰어요!' };
        const caughtNow = (src) => { X.miss++; eye = 0; safe = 2; stun = 1.1; pull = 36; v = 0; holdT = 0; X.shk = 1.2; X.buzz([60, 40, 60]); X.sfx.no(); X.tone(880, .12, 'square', .04); X.tone(660, .16, 'square', .04, .14);
          X.pop(CAUGHT[src] || ['들켰어요! 줄을 끌어올려요', '“저기 누가 있다!”', '들켰어요! 잠깐 숨어요'][X.miss % 3], 'ms', 50, 30);
          if (GA.st !== 'walk') gaNext(); for (const w of WIN) if (w.st !== 'shut') { w.st = 'shut'; w.t = rnd(2, 3.5); } if (MO.st !== 'dark') { MO.st = 'dark'; MO.t = 3; } hudUp(); };
        const left = () => Math.max(0, Math.round((YEND - by) / 5));
        const hudUp = () => { X.hud.innerHTML = `<span style="white-space:nowrap">${landed ? '성 밖에 닿았어요' : '꾹 → 내려감 · 떼면 멈춤'}</span><span style="white-space:nowrap">높이 <b>${left()}</b> · 들킴 <b>${X.miss}</b>${near ? ` · 아슬 <b>${near}</b>` : ''}</span>`; };
        hudUp();
        window.__basket = () => ({ by, v, eye, miss: X.miss, near, clean, moving: v > 2.5, sec, GA: GA.st, gat: GA.t, wt: WIN.map((w) => w.t), mot: MO.t, GAx: GA.x, win: WIN.map((w) => w.st), wy: WIN.map((w) => w.y), GP: Math.round(GP.x), RX, MO: MO.st, over: X.over, state, full });
        const stoneCol = ['#4b4553', '#443f4c', '#504a58', '#3f3a47', '#47424f'];
        const glow = (x, y, r, rgb, a) => { const g = X.q.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); X.q.fillStyle = g; X.q.fillRect(x - r, y - r, r * 2, r * 2); };
        const flame = (x, y, tt, s) => { s = s || 1; const f = Math.sin(tt * 23 + x) * .5 + .5; X.P('#5a3a22', x - .5, y, 1.2, 5 * s); X.q.fillStyle = '#ff8a3a'; X.q.beginPath(); X.q.ellipse(x + .1, y - 1.5 * s, 1.8 * s, (2.8 + f) * s, 0, 0, 7); X.q.fill(); X.q.fillStyle = '#ffe2a0'; X.q.beginPath(); X.q.ellipse(x + .1, y - 1 * s, .9 * s, (1.5 + f * .5) * s, 0, 0, 7); X.q.fill(); };
        const txt = (s, x, y, sz, col, al) => { X.q.font = `700 ${sz}px sans-serif`; X.q.textAlign = al || 'center'; X.q.fillStyle = 'rgba(0,0,0,.7)'; X.q.fillText(s, x + .5, y + .5); X.q.fillStyle = col; X.q.fillText(s, x, y); X.q.textAlign = 'left'; };
        X.loop((dt0, tt) => {
          const play = state === 'play' && cd <= 0 && !document.hidden, dt = play ? dt0 : 0; if (state === 'play' && cd > 0) cd -= dt0;
          X.q.save(); X.q.scale(Z, Z);
          X.T += dt; if (play && !X.over) PT += dt; introT = Math.max(0, introT - dt); safe = Math.max(0, safe - dt); stun = Math.max(0, stun - dt); creakCd = Math.max(0, creakCd - dt); nearCd = Math.max(0, nearCd - dt);
          const hold = holding() && !landed; if (hold) everHeld = 1;
          // 움직임: 꾹 누르면 점점 빨라지고(줄이 풀림), 떼면 곧 멈춘다
          if (pull > 0) { const d = Math.min(pull, 80 * dt); pull -= d; by = Math.max(Y0, by - d); }
          else if (hold && stun <= 0) { holdT += dt; const tv = Math.min(31, 12 + holdT * 9); v += (tv - v) * Math.min(1, dt * 6); }
          else { holdT = 0; v *= Math.exp(-dt * 11); if (v < .4) v = 0; }
          if (!landed) by = Math.min(YEND, by + v * dt); if (v > 6) { ropeT = (ropeT || 0) - dt; if (ropeT <= 0) { ropeT = 1.6; window.PaulSFX && PaulSFX.play('rope', .2); } }
          const moving = v > 2.5, bx = RX + Math.sin(tt * 2.1) * Math.min(3, v * .09);
          if (holdT > 3.6 && creakCd <= 0 && !X.over) { creakCd = 2.2; eye = Math.min(.92, eye + .34); X.tone(170, .22, 'sawtooth', .025); X.tone(140, .18, 'sawtooth', .02, .12); X.pop('줄이 삐걱거려요! 잠깐 손을 떼요', 'ms', 50, 40); }
          const ns = by >= S2 ? 2 : by >= S1 ? 1 : 0; if (ns > sec) { const cl = X.miss === missAt; missAt = X.miss; if (cl) { clean++; setTimeout(() => { if (!X.done) flash('안 들키고 지나왔어요', '+' + CLEAN, '#bfe8a0', 1.6); }, 900); } sec = ns; X.pop(SECN[ns] + (ns === 1 ? ' · 창이 열리면 멈춰요' : ''), 'pf', 50, 22); X.tone(587, .1); X.tone(784, .16, 'triangle', .05, .1); }
          // ① 순찰병
          const gaOn = by < TOP + 236 && !X.over && play;
          if (GA.st === 'walk') { const dx = GA.tx - GA.x; if (Math.abs(dx) > .8) { GA.d = Math.sign(dx); GA.x += GA.d * 20 * dt; } GA.t -= dt; if (GA.t <= 0 && Math.abs(dx) <= .8 && gaOn && safe <= 0) { GA.st = 'warn'; GA.t = 1.25; } }
          else if (GA.st === 'warn') { GA.t -= dt; if (gaOn) { GA.stepT -= dt; if (GA.stepT <= 0) { GA.stepT = .28; X.tone(95, .05, 'square', .035); } } if (GA.t <= 0) { GA.st = 'light'; GA.t = 1.9; } }
          else if (GA.st === 'light') { GA.t -= dt; if (GA.t <= 0) gaNext(); }
          const depth = by - TOP, inA = GA.st === 'light' && depth < 236 && Math.abs(bx - GA.x) < 7 + depth * .2;
          // ② 창문
          let inW = false;
          for (const w of WIN) { const near = Math.abs(by - w.y) < 105 && !X.over && play; if (w.st === 'shut') { if (near && safe <= 0) w.t -= dt; if (w.t <= 0) { w.st = 'warn'; w.t = 1.05; X.tone(250, .18, 'sawtooth', .018); } }
            else if (w.st === 'warn') { w.t -= dt; if (w.t <= 0) { w.st = 'open'; w.t = 1.8; X.tone(330, .1, 'triangle', .03); } }
            else { w.t -= dt; if (w.t <= 0) { w.st = 'shut'; w.t = rnd(1.6, 4); } }
            if (w.st === 'open' && Math.abs(by - w.y) < 17) inW = true; }
          // ③ 성 밖 순찰병 · 달빛
          const cOn = by > S2 - 24 && !X.over;
          if (cOn && play) { if (GP.wait > 0) GP.wait -= dt; else { GP.x += GP.d * 18 * dt; if (GP.x > W + 28 || GP.x < -28) { GP.d *= -1; GP.wait = rnd(.8, 2.2); GP.x = Math.max(-28, Math.min(W + 28, GP.x)); } } }
          const tx2 = GP.x + GP.d * 5, ty2 = GROUND - 17, inC = cOn && Math.hypot(bx - tx2, (by + 4) - ty2) < 44;
          if (by > S2 - 10 && !X.over && play) { MO.t -= dt; if (MO.st === 'dark' && MO.t <= 0 && safe <= 0) { MO.st = 'warn'; MO.t = 1.5; X.tone(988, .4, 'sine', .018); } else if (MO.st === 'warn' && MO.t <= 0) { MO.st = 'lit'; MO.t = 2.1; } else if (MO.st === 'lit' && MO.t <= 0) { MO.st = 'dark'; MO.t = rnd(3.2, 5.5); } }
          const inM = MO.st === 'lit';
          // 눈길(들킴 게이지)
          const lit = inA || inW || inC || inM;
          if (moving) movedAgo = 0; else movedAgo += dt;
          { /* 불이 켜지는 그 순간, 바구니가 빛 안이나 바로 곁(한 뼘)에 멈춰 있으면 아슬아슬 */
            const dA = by - TOP, nA = GA.st === 'light' && gaPrev !== 'light' && gaOn && dA < 250 && Math.abs(bx - GA.x) < 13 + dA * .2;
            const nW = WIN.some((w, i) => w.st === 'open' && winPrev[i] !== 'open' && Math.abs(by - w.y) < 31);
            const nM = MO.st === 'lit' && moPrev !== 'lit' && by > S2 - 10, nC = inC && !(litBits & 4);
            gaPrev = GA.st; WIN.forEach((w, i) => { winPrev[i] = w.st; }); moPrev = MO.st; litBits = inC ? 4 : 0;
            if ((nA || nW || nM || nC) && play && !moving && movedAgo < .7 && safe <= 0 && stun <= 0 && !landed && !X.over && nearCd <= 0) { near++; nearCd = 1.2; flash('아슬아슬!', '+' + NEAR, '#ffe27a'); X.tone(880, .07, 'triangle', .05); X.tone(1175, .12, 'triangle', .05, .07); X.burst(bx, by - cam, '#ffe2a8', 8); hudUp(); } }
          if (!nearTip && play && PT > 7 && !X.over && everHeld) { nearTip = 1; flash('빛이 닿기 바로 전에 멈추면', '아슬아슬 +' + NEAR, '#ffe2a8', 2.6); }
          if (safe > 0 || landed) eye = Math.max(0, eye - dt * .8); else if (lit && moving) eye += dt * (inM ? 1.3 : 1.85); else eye = Math.max(0, eye - dt * .42);
          if (lit && moving) lastSrc = inM ? 'm' : inW ? 'w' : inC ? 'c' : 'a';
          if (eye >= 1 && !X.over) caughtNow(holdT > 3.6 && !lit ? 'r' : lastSrc);
          // 심장 소리: 빛이 가까울수록·눈길이 찰수록 빨라진다
          const danger = Math.max(eye, GA.st !== 'walk' && gaOn ? .35 : 0, WIN.some((w) => w.st !== 'shut' && Math.abs(by - w.y) < 40) ? .35 : 0, cOn && Math.abs(bx - tx2) < 50 ? .3 : 0, MO.st !== 'dark' ? .3 : 0);
          if (danger > .2 && !X.over && play) { beatT -= dt; if (beatT <= 0) { beatT = .95 - danger * .5; X.tone(58, .1, 'sine', .14); X.tone(52, .09, 'sine', .11, .13); } }
          // 도착
          if (by >= YEND && !landed && !X.over) { landed = 1; v = 0; hudUp(); X.pop('성 밖에 닿았어요!', 'pf', 50, 30); X.tone(523, .1); X.tone(659, .12, 'triangle', .05, .1); X.tone(784, .2, 'triangle', .05, .2); X.burst(bx, by - cam, '#ffe2a8', 12);
            setTimeout(() => { if (full) setFull(false); cam = Math.max(0, Math.min(GROUND + 16 - H, by - H * .5)); }, 1350);
            { const bs = (performance.now() - bkT0) / 1000; if (X.miss === missAt) clean++; const pts = Math.max(200, Math.round(3000 - bs * 12 - X.miss * 300)) + near * NEAR + clean * CLEAN; window.__basketPts = { pts, near, clean, bs: Math.round(bs) }; X.rankLater(bs, X.miss, pts); }
            X.end(['한 번도 들키지 않고 성벽을 내려왔어요. 제자들이 어둠 속에서 사울을 받아 안아요.', '조마조마했지만 무사히 성 밖으로 나왔어요.', '여러 번 들킬 뻔했지만 끝내 성 밖으로 빠져나왔어요.'].map((m) => m + (near ? ` 아슬아슬 ${near}번!` : ''))); }
          // 카메라: 바구니를 따라 내려간다(바구니는 화면 위쪽 1/3)
          const camT = Math.max(0, Math.min(GROUND + 16 - H, by - H * .36)); cam += (camT - cam) * Math.min(1, dt0 * 5 + (X.T < .1 ? 1 : 0)); const S = (y) => y - cam;
          X.q.save(); if (X.shk > 0) { X.q.translate((Math.random() - .5) * X.shk * 3, (Math.random() - .5) * X.shk * 1.5); X.shk = Math.max(0, X.shk - dt0 * 2.5); }
          // 하늘 · 달 · 성 안 지붕
          const sk = X.q.createLinearGradient(0, S(-40), 0, S(TOP)); sk.addColorStop(0, '#05081a'); sk.addColorStop(1, '#141a38'); X.q.fillStyle = sk; X.q.fillRect(-10, 0, W + 20, H);
          if (S(TOP) > 0) {
            for (let i = 0; i < 30; i++) { const sx = (i * 41.7) % W, sy = S((i * 17.3) % 40); X.P(`rgba(255,250,230,${.25 + .45 * Math.abs(Math.sin(tt * 1.1 + i * 1.9))})`, sx, sy, 1, 1); }
            glow(104, S(14), 24, '236,232,206', .28); X.q.fillStyle = '#ece8ce'; X.q.beginPath(); X.q.arc(104, S(14), 6, 0, 7); X.q.fill(); X.P('rgba(190,186,160,.6)', 101, S(12), 2, 2);
            for (let i = 0; i < 3; i++) { const cx = ((i * 61 + tt * 3) % (W + 60)) - 30; X.q.fillStyle = 'rgba(30,36,64,.85)'; X.q.beginPath(); X.q.ellipse(cx, S(10 + i * 8), 18, 3.5, 0, 0, 7); X.q.fill(); }
            for (let i = 0; i < 8; i++) { const hx = -8 + i * 18 + (i * 7) % 6, hw = 12 + (i * 5) % 8, ht = 8 + (i * 11) % 14, hy = TOP - 8 - ht; X.P('#0e1022', hx, S(hy), hw, ht + 8); if (i % 3 === 1) { X.q.fillStyle = '#0e1022'; X.q.beginPath(); X.q.arc(hx + hw / 2, S(hy), hw / 2.3, Math.PI, 0); X.q.fill(); }
              if (i % 3 === 0) X.P(`rgba(255,190,100,${.5 + .3 * Math.sin(tt * 2 + i)})`, hx + 4, S(hy + 3), 2, 2); }
          }
          // 성벽 돌
          const wy0 = Math.max(TOP, cam - 8), wy1 = Math.min(GROUND, cam + H + 8);
          X.P('#2e2a34', -10, S(TOP), W + 20, GROUND - TOP);
          for (let r = Math.floor((wy0 - TOP) / 8); TOP + r * 8 < wy1; r++) { const y = TOP + r * 8, off = (r % 2) * 8, dk = Math.min(.35, (y - TOP) / (GROUND - TOP) * .35);
            for (let c = -1; c < 10; c++) { const x = c * 16 - off, h = hh(r, c); X.P(stoneCol[Math.floor(h * 5)], x + .5, S(y) + .5, 15, 7); X.P('rgba(255,255,255,.05)', x + .5, S(y) + .5, 15, .7); if (h > .86) X.P('rgba(20,16,24,.6)', x + 4 + h * 6, S(y) + 2, 1, 4); if (h < .1 && y > 380) X.P('#34442e', x + 1, S(y) + 5, 7, 2); }
            if (dk > 0) X.P(`rgba(6,8,18,${dk})`, -10, S(y), W + 20, 8); }
          // 성벽 탑(양옆 기둥) · 화살 구멍
          for (const tx of [-6, 110]) { X.P('rgba(170,180,230,.07)', tx, S(TOP - 14), 24, GROUND - TOP + 14); X.P('rgba(255,255,255,.06)', tx + (tx < 0 ? 22 : 0), S(TOP - 14), 2, GROUND - TOP + 14); X.P('rgba(0,0,0,.34)', tx < 0 ? tx + 24 : tx - 4, S(TOP), 4, GROUND - TOP); for (let yy = Math.floor(wy0 / 16) * 16; yy < wy1; yy += 16) X.P('rgba(0,0,0,.22)', tx, S(yy), 24, .8);
            for (let yy = Math.ceil((wy0 - 70) / 90) * 90 + 70; yy < wy1; yy += 90) { X.P('#141018', tx + 11, S(yy), 2, 9); X.P('rgba(255,190,110,.18)', tx + 11, S(yy) + 1, 2, 2); } }
          // 담쟁이·물 자국
          for (let i = 0; i < 7; i++) { const vx = 4 + i * 19 + hh(i, 3) * 8, vy = TOP + 40 + hh(i, 4) * (GROUND - TOP - 120), vl = 24 + hh(i, 5) * 40; if (vy + vl < wy0 || vy > wy1 || Math.abs(vx - RX) < 9) continue;
            if (i % 3 === 0) X.P('rgba(10,8,14,.22)', vx, S(vy), 3, vl * 1.4); else for (let k = 0; k < vl; k += 3) { const sx = vx + Math.sin(k * .3 + i) * 2; X.P(k % 6 ? '#24361f' : '#2e4426', sx, S(vy + k), 2.5, 2.5); if (k % 9 === 0) X.P('#3a5430', sx + 2, S(vy + k), 2, 1.5); } }
          // 양쪽 탑 위 횃불(장식)
          if (S(TOP) > -30) for (const fx of [6, 122]) { X.P('#3a3542', fx - 10, S(TOP - 22), 20, 10); flame(fx, S(TOP - 27), tt); }
          // ② 창문
          for (const w of WIN) { const sy = S(w.y); if (sy < -30 || sy > H + 30) continue; const x = w.x;
            X.P('#1a120c', x - 7, sy - 8, 14, 16); X.P('#2a1a10', x - 8, sy - 9, 16, 2); X.P('#2a1a10', x - 8, sy + 7, 16, 2);
            if (w.st === 'open') { X.P('#ffcf7a', x - 6, sy - 7, 12, 14); X.P('#ffe8b0', x - 5, sy - 6, 10, 4); X.q.fillStyle = '#3a2418'; X.q.beginPath(); X.q.arc(x, sy - 1, 3, 0, 7); X.q.fill(); X.P('#3a2418', x - 4, sy + 2, 8, 5); X.P('#5a3a22', x - 10, sy - 7, 3, 14); X.P('#5a3a22', x + 7, sy - 7, 3, 14); }
            else { X.P('#3a2616', x - 6, sy - 7, 6, 14); X.P('#352214', x, sy - 7, 6, 14); for (let k = -5; k < 6; k += 3) X.P('rgba(0,0,0,.25)', x - 6, sy + k, 12, .7);
              if (w.st === 'warn') { const f = .45 + .55 * Math.abs(Math.sin(tt * 18)); X.P(`rgba(255,210,120,${f})`, x - .5, sy - 7, 1.2, 14); glow(x, sy, 10, '255,200,110', .25 * f); } } }
          // 땅(성 밖): 풀·길·덤불, 기다리는 제자들
          if (S(GROUND) < H + 4) { const gy = S(GROUND); X.P('#16201a', -10, gy, W + 20, 40); X.P('#22301f', -10, gy, W + 20, 2); X.P('#2a2620', -10, gy + 7, W + 20, 6); for (let i = 0; i < 9; i++) { const bx2 = -4 + i * 17, h2 = hh(i, 9); if (Math.abs(bx2 - RX) < 12) continue; X.q.fillStyle = h2 > .5 ? '#1a2a1a' : '#203220'; X.q.beginPath(); X.q.ellipse(bx2, gy, 6 + h2 * 4, 4 + h2 * 3, 0, Math.PI, 0); X.q.fill(); }
            X.fig({ x: RX + 18, y: gy + 1, tx: RX + 18, ai: 't_beard', sc: 1.5, dir: -1 }, tt); X.fig({ x: RX + 30, y: gy + 1, tx: RX + 30, ai: 't_young', sc: 1.5, dir: -1 }, tt);
            X.q.fillStyle = '#16241a'; X.q.beginPath(); X.q.ellipse(RX + 26, gy + 1, 14, 6, 0, Math.PI, 0); X.q.fill(); }
          // ③ 성 밖 순찰병
          if (cOn) { const gy = S(GROUND); X.fig({ x: GP.x, y: gy + 1, tx: GP.x + (GP.wait > 0 || !play ? 0 : GP.d * 2), ai: 't_soldier', sc: 1.5, dir: GP.d }, tt); flame(tx2, S(ty2) - 2, tt, 1.1); }
          // ① 순찰병(성벽 위)과 줄 잡은 제자들 — 성가퀴 뒤에 서 있다
          if (S(TOP) > -30) { X.fig({ x: RX - 8, y: S(TOP + 5), tx: RX - 8, ai: 't_beard', sc: 1.4, dir: 1 }, tt); X.fig({ x: RX + 8, y: S(TOP + 5), tx: RX + 8, ai: 't_young', sc: 1.4, dir: -1 }, tt);
            X.fig({ x: GA.x, y: S(TOP + 5), tx: GA.st === 'walk' && Math.abs(GA.tx - GA.x) > .8 && play ? GA.x + GA.d * 2 : GA.x, ai: 't_soldier', sc: 1.4, dir: GA.d }, tt);
            X.P('#3e3946', -10, S(TOP - 4), W + 20, 8); X.P('rgba(255,255,255,.08)', -10, S(TOP - 4), W + 20, .8); for (let x = -6; x < W + 6; x += 13) { X.P('#4a4452', x, S(TOP - 12), 8, 9); X.P('rgba(255,255,255,.1)', x, S(TOP - 12), 8, .8); X.P('rgba(0,0,0,.3)', x + 7, S(TOP - 12), 1, 9); } }
          if (GA.st !== 'walk' && gaOn) { const lx = GA.x + GA.d * 4, ly = S(TOP - 8); if (ly > -6) { X.P('#3a2414', lx - 1, ly - 2, 3, 1); X.P('#ffd27a', lx - 1.5, ly - 1, 3, 3); glow(lx, ly, GA.st === 'light' ? 12 : 7, '255,200,110', .8); }
            const a = .6 + .4 * Math.sin(tt * 14); X.q.globalAlpha = ly > 30 ? 1 : a; txt('!', GA.x, ly > 30 ? ly - 14 : 30, 11, '#ff7a5a'); if (ly <= 30) txt('▼ 등불', Math.max(16, Math.min(W - 16, GA.x)), 39, 6.5, '#ff9a7a'); X.q.globalAlpha = 1; }
          // 줄 · 바구니 · 사울
          const byS = S(by), ry = Math.max(-2, S(TOP - 4)); X.q.strokeStyle = '#c9a46a'; X.q.lineWidth = .8; X.q.beginPath(); X.q.moveTo(RX, ry); X.q.quadraticCurveTo(RX + (bx - RX) * .4, (ry + byS) / 2, bx, byS - 9); X.q.stroke();
          X.q.beginPath(); X.q.moveTo(bx, byS - 9); X.q.lineTo(bx - 7, byS - 3); X.q.moveTo(bx, byS - 9); X.q.lineTo(bx + 7, byS - 3); X.q.stroke();
          X.fig({ x: bx, y: byS + 4, tx: bx, ai: 'saul', sc: 1.3, dir: 1 }, tt);
          X.q.fillStyle = 'rgba(0,0,0,.35)'; X.q.beginPath(); X.q.ellipse(bx + 2, byS + 7, 9, 2, 0, 0, 7); X.q.fill();
          X.rrW(bx - 8, byS - 3, 16, 10, 3); X.q.fillStyle = stun > 0 ? '#8a4a3a' : '#9a7a4a'; X.q.fill(); X.q.strokeStyle = '#4a3a22'; X.q.lineWidth = .8; X.q.stroke();
          for (let i = 0; i < 5; i++) X.P('rgba(60,42,22,.6)', bx - 6 + i * 3, byS - 2, 1, 8); X.P('rgba(255,230,180,.25)', bx - 7, byS - 2, 14, 1); X.P('rgba(60,42,22,.55)', bx - 7, byS + 2, 14, .8);
          // 어둠, 그 위에 빛을 더한다
          X.q.fillStyle = 'rgba(4,6,20,.42)'; X.q.fillRect(-10, 0, W + 20, H);
          X.q.globalCompositeOperation = 'lighter';
          if (S(TOP) > -40) for (const fx of [6, 122]) glow(fx, S(TOP - 28), 20, '255,170,80', .22);
          if (GA.st === 'light' && gaOn) { const ax = GA.x, ay = S(TOP - 6), len = 236, wd = 7 + len * .2; const g = X.q.createLinearGradient(0, ay, 0, ay + len); g.addColorStop(0, `rgba(255,205,120,${.42 + .05 * Math.sin(tt * 9)})`); g.addColorStop(1, 'rgba(255,180,90,0)'); X.q.fillStyle = g; X.q.beginPath(); X.q.moveTo(ax - 4, ay); X.q.lineTo(ax + 4, ay); X.q.lineTo(ax + wd, ay + len); X.q.lineTo(ax - wd, ay + len); X.q.closePath(); X.q.fill(); }
          for (const w of WIN) if (w.st === 'open') { const sy = S(w.y); if (sy < -30 || sy > H + 30) continue; const g = X.q.createLinearGradient(0, sy - 18, 0, sy + 18); g.addColorStop(0, 'rgba(255,200,110,0)'); g.addColorStop(.5, 'rgba(255,200,110,.36)'); g.addColorStop(1, 'rgba(255,200,110,0)'); X.q.fillStyle = g; X.q.fillRect(-10, sy - 18, W + 20, 36); glow(w.x, sy, 18, '255,210,130', .5); }
          if (cOn) glow(tx2, S(ty2), 44, '255,170,80', .3 + .05 * Math.sin(tt * 17));
          if (MO.st !== 'dark') { X.q.fillStyle = `rgba(150,175,255,${MO.st === 'warn' ? .1 * (1 - MO.t / 1.5) : .17})`; X.q.fillRect(-10, 0, W + 20, H); }
          X.q.globalCompositeOperation = 'source-over';
          if (MO.st === 'warn') { X.q.globalAlpha = .6 + .4 * Math.sin(tt * 10); txt('☾ 달이 구름 밖으로 나와요', W / 2, 34, 7, '#dce6ff'); X.q.globalAlpha = 1; }
          else if (MO.st === 'lit' && !X.over) { txt('☾ 달빛 · 손 떼고 기다려요', W / 2, 30, 7, '#dce6ff'); X.P('rgba(220,230,255,.18)', W / 2 - 24, 34, 48, 1.5); X.P('#dce6ff', W / 2 - 24, 34, 48 * Math.max(0, MO.t / 2.1), 1.5); }
          if (cOn) { X.q.strokeStyle = 'rgba(255,190,110,.35)'; X.q.setLineDash([2, 2]); X.q.lineWidth = .7; X.q.beginPath(); X.q.arc(tx2, S(ty2), 44, 0, 7); X.q.stroke(); X.q.setLineDash([]); }
          if (lit && !safe) { X.q.strokeStyle = `rgba(255,120,90,${.6 + .4 * Math.sin(tt * 16)})`; X.q.lineWidth = 1; X.rrW(bx - 10, byS - 12, 20, 22, 4); X.q.stroke(); }
          X.drawParts(dt0); X.q.restore();
          // 눈길: 붉은 가장자리 + 바구니 위 눈 게이지
          if (eye > .02) { const a = Math.min(.5, eye * .55); for (const d of [1, -1]) { const x0 = d > 0 ? 0 : W, g = X.q.createLinearGradient(x0, 0, x0 + d * 16, 0); g.addColorStop(0, `rgba(200,30,30,${a})`); g.addColorStop(1, 'rgba(200,30,30,0)'); X.q.fillStyle = g; X.q.fillRect(d > 0 ? 0 : W - 16, 0, 16, H); } }
          if (eye > .02 && stun <= 0) { const ex = bx - 12, ey = byS - 21; X.rrW(ex - 10, ey - 3.5, 44, 8, 4); X.q.fillStyle = 'rgba(10,10,18,.75)'; X.q.fill(); X.q.fillStyle = '#e9e2d0'; X.q.beginPath(); X.q.ellipse(ex - 4.5, ey + .5, 3.6, 2.1, 0, 0, 7); X.q.fill(); X.q.fillStyle = eye > .6 ? '#c2382a' : '#3a2a20'; X.q.beginPath(); X.q.arc(ex - 4.5, ey + .5, 1.2, 0, 7); X.q.fill();
            X.P('rgba(255,255,255,.14)', ex + 1, ey - .5, 30, 2.5); X.P(eye > .6 ? '#e04a3a' : eye > .3 ? '#e2a04a' : '#c9b48a', ex + 1, ey - .5, 30 * Math.min(1, eye), 2.5); }
          if (stun > 0) txt('숨죽이고 기다려요…', W / 2, byS - 17, 6.5, '#ff8a6a');
          for (let i = fl.length - 1; i >= 0; i--) { const f = fl[i]; f.t -= dt0; if (f.t <= 0) { fl.splice(i, 1); continue; } const k = 1 - f.t / f.T, sc = k < .08 ? .6 + k * 5 : 1, y = Math.min(H - 48, byS + 30) - k * 6; X.q.globalAlpha = Math.min(1, f.t * 3); const big = f.a.length <= 6;
            txt(f.a, W / 2, y, (big ? 10 : 7.5) * sc, f.c); txt(f.b, W / 2, y + (big ? 11 : 10), (big ? 8 : 7.5) * sc, '#fff4e0'); X.q.globalAlpha = 1; }
          if (hold && stun <= 0 && !X.over) { X.q.globalAlpha = .5 + .5 * Math.sin(tt * 10); txt('▼', bx + 14, byS + 4, 7, '#ffe2a8'); X.q.globalAlpha = 1; }
          // 위쪽 알림 줄: 구간 · 남은 높이 · 들킴 · 진행 막대
          if (state === 'play') { const g = X.q.createLinearGradient(0, 0, 0, 18); g.addColorStop(0, 'rgba(8,8,14,.85)'); g.addColorStop(1, 'rgba(8,8,14,0)'); X.q.fillStyle = g; X.q.fillRect(0, 0, W, 18);
            txt(SECN[sec], 4, 8, 6.5, '#ffe2a8', 'left'); txt(`높이 ${left()} · 들킴 ${X.miss}` + (near ? ` · 아슬 ${near}` : ''), W - 4, 8, 6.5, '#fff4e0', 'right');
            X.P('rgba(255,255,255,.14)', 4, 12, W - 8, 1.5); X.P('#e2b65c', 4, 12, (W - 8) * Math.min(1, (by - Y0) / (YEND - Y0)), 1.5); }
          // 처음 안내(버튼 대신): 화면 어디든 꾹
          if (state === 'play' && cd <= 0 && !X.over && (introT > 0 || !everHeld)) { const a = everHeld ? Math.min(1, introT) : 1; if (a > .02) { X.q.globalAlpha = a; const pw = W - 12, px = 6, py = H - 40; X.rrW(px, py, pw, 30, 6); X.q.fillStyle = 'rgba(14,12,22,.88)'; X.q.fill(); X.q.strokeStyle = 'rgba(226,182,92,.8)'; X.q.lineWidth = .8; X.q.stroke();
            const rp = (tt * 1.4) % 1; X.q.strokeStyle = `rgba(255,226,168,${1 - rp})`; X.q.beginPath(); X.q.arc(px + 14, py + 15, 3 + rp * 7, 0, 7); X.q.stroke(); X.q.fillStyle = '#ffe2a8'; X.q.beginPath(); X.q.arc(px + 14, py + 15, 3, 0, 7); X.q.fill();
            txt('화면 어디든 꾹 → 내려가요', px + 27, py + 12, 7, '#fff4e0', 'left'); txt('떼면 멈춰요 · 빛이 오면 손 떼기', px + 27, py + 23, 6, '#e9dcc0', 'left'); X.q.globalAlpha = 1; } }
          else if (state === 'play' && cd <= 0 && !X.over && !hold && stun <= 0 && !landed) { const a = .35 + .2 * Math.sin(tt * 3); X.q.globalAlpha = a; X.q.strokeStyle = '#ffe2a8'; X.q.lineWidth = .8; X.q.beginPath(); X.q.arc(W / 2, H - 16, 6, 0, 7); X.q.stroke(); txt('꾹', W / 2, H - 13.5, 6.5, '#ffe2a8'); X.q.globalAlpha = 1; }
          // 시작 전 · 준비
          if (state === 'ready') { X.q.fillStyle = 'rgba(0,0,0,.5)'; X.q.fillRect(0, 0, W, H); const pw = W - 16, ph = 34, px = 8, py = H / 2 - ph / 2, pa = .75 + .25 * Math.sin(tt * 3); X.rrW(px, py, pw, ph, 6); X.q.fillStyle = 'rgba(16,12,22,.88)'; X.q.fill(); X.q.strokeStyle = `rgba(226,182,92,${pa.toFixed(2)})`; X.q.lineWidth = 1; X.q.stroke();
            txt('화면을 누르면 큰 화면으로 시작해요', W / 2, py + 14, 7, '#ffe2a8'); txt('휴대폰은 세운 그대로', W / 2, py + 26, 6.5, '#f4ecdd'); }
          else if (cd > 0) { X.q.fillStyle = 'rgba(0,0,0,.45)'; X.q.fillRect(0, 0, W, H); txt('준비하세요', W / 2, H / 2 - 14, 8, '#ffe2a8'); txt(String(Math.ceil(cd)), W / 2, H / 2 + 10, 22, '#fff4e0'); }
          X.q.restore();
          if (dt > 0 && Math.floor(X.T * 4) !== Math.floor((X.T - dt) * 4)) hudUp();
        });
  };
})();

/* ── 놀이 정보 (공통 파일이 이것을 읽어 씀: 앨범 이름·태그·썸네일, 명예의 전당, 순위, 음악·효과음, 가로 화면) ──
   name: 이름(명예의 전당·관리자)  alias: 이야기 제목이 없을 때 앨범 이름  rank: 순위 서버 이름(영문자만, 기본=놀이 이름, 0이면 순위 없음)
   kind: '점수'(높을수록 위, 기본) / '시간'(빠를수록 위)  land: 가로 큰 화면  side: 큰 화면 양옆 버튼 안내  music·sfx: 시작할 때 음악·효과음
   thumb: 앨범 그림(bg/<thumb>.png)  screen·t: 앨범 태그·걸리는 시간  order: 명예의 전당 순서  fame: 명예의 전당 줄을 직접 줄 때
   새 순위 놀이는 순위 서버(Apps Script)의 점수게임_·최소초·최대점에도 총괄 창이 한 줄 넣어야 기록이 올라가요. */
(window.PAUL_MINI_META = window.PAUL_MINI_META || {}).basket = {"name": "성벽에서 바구니 내리기", "thumb": "th_basket", "screen": "세로 큰 화면", "t": "약 1분", "order": 8};
