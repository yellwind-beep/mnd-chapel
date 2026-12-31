/* 바오로의 길 큰 화면 놀이 'leak' — story.js 에서 옮겨 옴(동작 같음). 이 파일만 고치면 된다(작업 창: game/leak 브랜치).
   X: story.js 큰 화면 놀이 틀이 넘기는 살아 있는 값(X.miss, X.FS, X.loopW …). 읽고 쓰면 story.js 의 그 변수를 바로 읽고 쓴다. */
(function () {
  window.PaulBig = window.PaulBig || {};
  window.PaulBig.leak = (X) => {
        /* 폭풍(사도 27장): 과일 닌자식 '짐 내던지기' — 화물칸에서 솟는 짐을 손가락으로 그어 바다로. 사람·빵 바구니는 긋지 않기.
           뱃전에서 물이 새면 톡 눌러 막기. 놓친 짐·새는 물로 물이 차오르고, 가득 차면 그 구간을 다시. 3구간: 짐(27,18) → 배의 기구(27,19) → 밀(27,38).
           점수 겨루기(시간은 안 셈): 끊기지 않고 던지면 ×2(8개)·×3(20개), 한 번 그어 여러 개면 덤, 구간을 마칠 때 배에 물이 적을수록 덤. 사람·빵을 긋거나 짐을 놓치면 배수가 처음부터. 물이 가득 차면 그 구간 점수를 돌려놓고 −200. 순위 이름은 leakp(예전 초 기록 leak 과 안 섞이게). 가로 큰 화면, 폭풍 밤 갑판 배경(bg/storm_hd.png), 음악 'tempest'. */
        const bgS = new Image(); bgS.src = '../bg/storm_hd.png';
        const SEC = [{ t: '1구간 · 짐을 바다에', c: '사도 27,18', need: 16, kinds: ['crate', 'sack', 'amph', 'crate'], haz: .1, gap: [1.0, 1.5], many: 2 },
          { t: '2구간 · 배의 기구도', c: '사도 27,19', need: 12, kinds: ['spar', 'rope', 'pulley', 'crate'], haz: .14, gap: [.9, 1.35], many: 2 },
          { t: '3구간 · 밀을 바다에', c: '사도 27,38', need: 22, kinds: ['wheat', 'wheat', 'sack', 'wheat'], haz: .16, gap: [.7, 1.1], many: 3 }];
        const LK = [[34, 86], [56, 90], [80, 92], [128, 90], [150, 84]];
        let sec = 0, got = 0, water = .1, state = 'play', clrT = 0, runT = 0, spawnT = .8, flashT = 0, boltT = 3, slowT = 0, combo = 0, comboT = 0, bubT = 1.5, sinkT = 0, light = 0, falls = 0;
        /* 점수: 짐 하나 50(돛대 80) × 배수, 한 번 그어 2개째 +50·3개째부터 +100, 새는 곳 막기 30, 구간 끝 (물이 적을수록) 최대 300 */
        let dryB = 0, score = 0, secScore = 0, run = 0, best = 0, stroke = 0, strokeT = 0; const floats = [], mul = () => (run >= 20 ? 3 : run >= 8 ? 2 : 1);
        const add = (n, x, y, big) => { score = Math.max(0, score + n); floats.push({ x: Math.max(16, Math.min(X.W - 16, x)), y, t: 0, s: (n > 0 ? '+' : '−') + Math.abs(n), c: n < 0 ? '#ff9a86' : big ? '#ffd27a' : '#fff4e0', z: big ? 8.5 : 6.5 }); };
        const cool = () => { if (run >= 8) X.pop('배수가 끊겼어요', 'ms', 50, 40); run = 0; };
        const items = [], bits = [], leaks = [], trail = []; let leakT = 4, down = null;
        const SZ = { crate: [12, 1], sack: [11, 1], amph: [10, 1], spar: [16, 2], rope: [11, 1], pulley: [10, 1], wheat: [11, 1], bread: [11, 1], man: [10, 1] };
        const spawn = () => { const S2 = SEC[sec], n = 1 + Math.floor(Math.random() * S2.many); let hzSide = 0;
          const ks = []; for (let i = 0; i < n; i++) { const haz = Math.random() < S2.haz; ks.push(haz ? (Math.random() < .5 ? 'bread' : 'man') : S2.kinds[Math.floor(Math.random() * S2.kinds.length)]); }
          ks.sort((a, b) => (b === 'bread' || b === 'man') - (a === 'bread' || a === 'man'));
          for (const k of ks) {
            /* 사람·빵은 짐과 겹쳐 솟지 않게: 같은 무더기 안에서 사람·빵은 한쪽 끝에서 바깥으로, 짐은 반대쪽으로 */
            const hz = k === 'bread' || k === 'man'; let x = 88 + Math.random() * 28, vx = (x < 102 ? -1 : 1) * (8 + Math.random() * 46);
            if (hz) { hzSide = hzSide || (Math.random() < .5 ? -1 : 1); x = 102 + hzSide * 14; vx = hzSide * (34 + Math.random() * 22); }
            else if (hzSide) { x = 102 - hzSide * (2 + Math.random() * 12); vx = -hzSide * (8 + Math.random() * 40); }
            items.push({ k, x, y: 84, vx, vy: -(118 + Math.random() * 44), r: 0, vr: (Math.random() - .5) * 5, hp: SZ[k][1], haz: hz, hitT: 0, rise: .25 }); } };
        const drawItem = (it) => { const k = it.k; X.q.save(); X.q.translate(it.x, it.y); X.q.rotate(it.r); X.q.scale(1.3, 1.3);
          const gl = X.q.createRadialGradient(0, 0, 1, 0, 0, 12); gl.addColorStop(0, it.haz ? 'rgba(255,90,70,.35)' : 'rgba(220,236,255,.22)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); X.q.fillStyle = gl; X.q.fillRect(-12, -12, 24, 24);
          const R2 = (c, x, y, w, h) => { X.q.fillStyle = c; X.q.fillRect(x, y, w, h); };
          if (k === 'crate') { R2('#e8f0ff', -7.6, -6.6, 15.2, 13.2); R2('#3a2212', -7, -6, 14, 12); R2('#9a6234', -6, -5, 12, 10); R2('#c48c50', -6, -5, 12, 1.2); R2('#6e4422', -6, -2, 12, .8); R2('#6e4422', -6, 1.5, 12, .8); X.q.strokeStyle = '#6e4422'; X.q.lineWidth = .8; X.q.beginPath(); X.q.moveTo(-6, -5); X.q.lineTo(6, 5); X.q.stroke(); }
          else if (k === 'sack' || k === 'wheat') { X.q.fillStyle = '#e8f0ff'; X.q.beginPath(); X.q.ellipse(0, 1.5, 6.3, 6.3, 0, 0, 7); X.q.fill(); X.q.fillStyle = '#463420'; X.q.beginPath(); X.q.ellipse(0, 1.5, 5.6, 5.6, 0, 0, 7); X.q.fill(); X.q.fillStyle = k === 'wheat' ? '#e2c27a' : '#d6ba80'; X.q.beginPath(); X.q.ellipse(0, 1.5, 4.8, 4.8, 0, 0, 7); X.q.fill(); R2('#463420', -1.6, -6, 3.2, 3.6); if (k === 'wheat') { R2('#f4d890', -1, -8, .8, 3); R2('#f4d890', .6, -8.5, .8, 3); R2('#f4d890', -2.4, -7.6, .8, 2.6); } R2('rgba(255,255,255,.35)', -3, -1, 1.4, 1.4); }
          else if (k === 'amph') { X.q.fillStyle = '#e8f0ff'; X.q.beginPath(); X.q.ellipse(0, 1, 5, 6.6, 0, 0, 7); X.q.fill(); X.q.fillStyle = '#3c1c0e'; X.q.beginPath(); X.q.ellipse(0, 1, 4.4, 6, 0, 0, 7); X.q.fill(); X.q.fillStyle = '#ba6234'; X.q.beginPath(); X.q.ellipse(0, 1, 3.6, 5.2, 0, 0, 7); X.q.fill(); R2('#963e22', -1.2, -7.5, 2.4, 4); R2('rgba(255,210,170,.5)', -2, -2, 1, 3); }
          else if (k === 'spar') { R2('#e8f0ff', -14.6, -2.6, 29.2, 5.2); R2('#3c2412', -14, -2, 28, 4); R2('#aa7842', -13, -1, 26, 2); R2('#4a4a52', -5, -3.4, 3, 6.8); R2('#4a4a52', 4, -3.4, 2.4, 6.8); if (it.hp < 2) { R2('#ffe2a8', -1, -3, 1, 6); } }
          else if (k === 'rope') { X.q.strokeStyle = '#e8f0ff'; X.q.lineWidth = 3.6; X.q.beginPath(); X.q.arc(0, 0, 4.6, 0, 7); X.q.stroke(); X.q.strokeStyle = '#8a6a3a'; X.q.lineWidth = 2.4; X.q.beginPath(); X.q.arc(0, 0, 4.6, 0, 7); X.q.stroke(); X.q.strokeStyle = '#c8a466'; X.q.lineWidth = .8; X.q.beginPath(); X.q.arc(0, 0, 3, 0, 7); X.q.stroke(); }
          else if (k === 'pulley') { X.q.fillStyle = '#e8f0ff'; X.q.beginPath(); X.q.arc(0, 0, 5.4, 0, 7); X.q.fill(); X.q.fillStyle = '#5a3a20'; X.q.beginPath(); X.q.arc(0, 0, 4.8, 0, 7); X.q.fill(); X.q.fillStyle = '#a0784a'; X.q.beginPath(); X.q.arc(0, 0, 3.4, 0, 7); X.q.fill(); R2('#3a3a42', -.8, -7, 1.6, 4); R2('#2a1a10', -.8, -.8, 1.6, 1.6); }
          else if (k === 'bread') { R2('#ffb0a0', -7.6, -2.6, 15.2, 7.6); R2('#5a3c1e', -7, -2, 14, 6.4); R2('#a07038', -6, -1.2, 12, 4.6); for (const bx of [-5, -1, 3]) { X.q.fillStyle = '#e8b460'; X.q.beginPath(); X.q.ellipse(bx + 1.5, -2.6, 2.4, 1.8, 0, 0, 7); X.q.fill(); } }
          X.q.restore();
          if (k === 'man') { X.fig({ x: it.x, y: it.y + 9, tx: it.x, dir: it.vx < 0 ? -1 : 1, ai: 't_cloth', c: '#5a4a3a', sc: 1.2, rot: it.r * .4 }, X.T); }
          if (it.haz && it.y < 100) { X.q.strokeStyle = `rgba(255,90,70,${.6 + .3 * Math.sin(X.T * 10)})`; X.q.lineWidth = .8; X.q.beginPath(); X.q.arc(it.x, it.y + (k === 'man' ? 1 : 0), 13, 0, 7); X.q.stroke(); } };
        const splitItem = (it, ang) => { const col = { crate: '#9a6234', sack: '#d6ba80', wheat: '#e2c27a', amph: '#ba6234', spar: '#aa7842', rope: '#8a6a3a', pulley: '#a0784a' }[it.k] || '#9a6234';
          for (const sd of [-1, 1]) bits.push({ x: it.x, y: it.y, vx: it.vx * .4 + Math.cos(ang + Math.PI / 2) * sd * 34 + (it.x < 96 ? -40 : 40), vy: it.vy * .3 - 30, r: it.r, vr: sd * 6, half: sd, k: it.k, col, life: 2 });
          const n = it.k === 'wheat' ? 16 : 8; for (let i = 0; i < n; i++) X.parts.push({ x: it.x, y: it.y, vx: (Math.random() - .5) * 90, vy: -Math.random() * 70, life: .7, col: it.k === 'wheat' ? '#ffd27a' : col }); };
        const plugAt = (x, y) => { let b = -1, bd = 11; leaks.forEach((l, i) => { const d = Math.hypot(LK[l.s][0] - x, LK[l.s][1] - y); if (d < bd) { bd = d; b = i; } }); if (b < 0) return false; const l = leaks.splice(b, 1)[0]; X.burst(LK[l.s][0], LK[l.s][1], '#bfe6ff', 8); water = Math.max(0, water - .03); X.tone(880, .06, 'triangle', .04); score += 30; X.pop('막았어요! +30', 'gd', (LK[l.s][0]) / X.W * 100, 70); return true; };
        const cut = (x0, y0, x1, y1) => { if (state !== 'play' || X.cdT > 0) return; const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy; if (L2 < .5) return;
          for (const it of items) { if (it.dead || it.hitT > 0) continue; const t = Math.max(0, Math.min(1, ((it.x - x0) * dx + (it.y - y0) * dy) / L2)), cx = x0 + dx * t, cy = y0 + dy * t, rr = it.haz ? SZ[it.k][0] * .7 : SZ[it.k][0] + 2; /* 사람·빵은 몸통을 그어야만 실수(스치면 봐줌) */
            if (Math.hypot(it.x - cx, it.y - cy) > rr) continue;
            if (it.haz) { it.dead = 1; X.miss++; falls++; water = Math.min(1, water + .16); X.shk = 1; X.buzz(60); X.sfx.no(); flashT = .35; combo = 0; cool(); add(-100, it.x, it.y - 10); X.pop(it.k === 'man' ? '안 돼요! 사람이에요' : '빵은 남겨 둬요 (27,35)', 'ms', it.x / X.W * 100, 30); X.burst(it.x, it.y, '#ff8a6a', 10); continue; }
            it.hp--; it.hitT = .12; if (it.hp > 0) { X.tone(300, .05, 'square', .03); X.burst(it.x, it.y, '#ffe2a8', 5); it.vy -= 30; X.pop('한 번 더!', 'gd', it.x / X.W * 100, 24); continue; }
            it.dead = 1; got++; combo++; comboT = .35; const m0 = mul(); run++; best = Math.max(best, run); stroke = strokeT > 0 ? stroke + 1 : 1; strokeT = .45;
            add((it.k === 'spar' ? 80 : 50) * mul() + (stroke > 2 ? 100 : stroke > 1 ? 50 : 0), it.x, it.y - 8, stroke > 1 || mul() > 1); if (mul() > m0) { X.pop(`점수 ${mul()}배!`, 'pf', 50, 40); X.tone(784, .1); X.tone(1175, .18, 'triangle', .05, .1); } light = Math.min(1, light + .02); water = Math.max(0, water - .012); splitItem(it, Math.atan2(dy, dx)); if (combo % 2 === 1) (window.PaulSFX && PaulSFX.play('splash', .22));
            X.tone(520 + Math.min(10, combo) * 60, .06, 'triangle', .045); X.buzz(8); } };
        const lpt = (e) => { const p2 = X.lp(e); return [p2.x, p2.y]; };
        X.cv.addEventListener('pointerdown', (e) => { if (state === 'clear' && clrT <= 0) { state = 'play'; return; } if (state !== 'play') return; try { X.cv.setPointerCapture(e.pointerId); } catch (e2) {} const [x, y] = lpt(e); down = { x, y, t: performance.now(), moved: 0 }; trail.length = 0; trail.push({ x, y, t: X.T }); combo = 0; strokeT = 0; });
        X.cv.addEventListener('pointermove', (e) => { if (!down) return; const [x, y] = lpt(e), lt = trail[trail.length - 1]; if (lt) { cut(lt.x, lt.y, x, y); down.moved += Math.hypot(x - lt.x, y - lt.y); } trail.push({ x, y, t: X.T }); if (trail.length > 24) trail.shift(); });
        const upH = () => { if (!down) return; if (down.moved < 4) { if (!plugAt(down.x, down.y)) cut(down.x - 3, down.y - 3, down.x + 3, down.y + 3); } if (combo >= 3) { X.pop(`${combo}연속!`, 'pf', 50, 20); if (combo >= 5) slowT = .7; X.tone(660, .1); X.tone(990, .16, 'triangle', .05, .1); } combo = 0; down = null; };
        X.cv.addEventListener('pointerup', upH); X.cv.addEventListener('pointercancel', upH);
        window.__leak = () => ({ score, run, best, state, sec, got, need: SEC[sec].need, water, items: items.filter((it) => !it.dead).map((it) => ({ x: it.x, y: it.y, haz: it.haz, k: it.k, vy: it.vy })), leaks: leaks.map((l) => LK[l.s]) });
        window.__leakCut = (x0, y0, x1, y1) => cut(x0, y0, x1, y1); window.__leakTap = (x, y) => plugAt(x, y); window.__leakGo = () => { if (state === 'clear') { clrT = 0; state = 'play'; } };
        X.hud.innerHTML = '<span>짐을 그어 바다로 · 새는 곳은 톡</span><span></span>';
        X.hudFS = () => ({ l: `${SEC[sec].t} (${SEC[sec].c})`, r: `🏅 ${score}점${mul() > 1 ? ` ×${mul()}` : ''} · 던짐 ${Math.min(got, SEC[sec].need)}/${SEC[sec].need}`, p: (sec + got / SEC[sec].need) / 3 });
        X.sideFS = () => { const x = 6, y = 18, h = 46; X.q.fillStyle = 'rgba(10,22,34,.85)'; X.rrW(x, y, 13, h, 3); X.q.fill(); X.q.strokeStyle = 'rgba(120,170,210,.8)'; X.q.lineWidth = .5; X.q.stroke(); const wh = (h - 4) * water; X.q.fillStyle = water > .7 ? '#e48a6a' : '#5aa0d8'; X.q.fillRect(x + 2, y + 2 + (h - 4) - wh, 9, wh); X.q.fillStyle = '#d8f0ff'; X.q.fillRect(x + 2, y + 2 + (h - 4) - wh, 9, .5); X.q.fillStyle = '#d8ecff'; X.q.font = '700 5.5px sans-serif'; X.q.textAlign = 'center'; X.q.fillText('물', x + 6.5, y + h + 7); X.q.textAlign = 'left';
          const rx = X.FOX + X.W + 6; X.q.fillStyle = 'rgba(255,226,168,.9)'; X.q.font = '700 5.5px sans-serif'; X.q.textAlign = 'center'; X.q.fillText('던짐', rx + 6.5, 22); X.q.font = '800 9px sans-serif'; X.q.fillText(String(got), rx + 6.5, 33); X.q.font = '700 5px sans-serif'; X.q.fillStyle = 'rgba(244,236,221,.75)'; X.q.fillText(`/${SEC[sec].need}`, rx + 6.5, 40); if (mul() > 1) { X.q.fillStyle = mul() > 2 ? '#ffb35a' : '#ffd27a'; X.q.font = '800 11px sans-serif'; X.q.fillText(`×${mul()}`, rx + 6.5, 56); } X.q.textAlign = 'left'; };
        X.loopW((dt0, tt) => {
          const dt = slowT > 0 ? dt0 * .4 : dt0; slowT = Math.max(0, slowT - dt0); X.T += dt; comboT = Math.max(0, comboT - dt0); strokeT = Math.max(0, strokeT - dt0); flashT = Math.max(0, flashT - dt0);
          if (state === 'play' && dt0 > 0) runT += dt0;
          if (state === 'clear' && dt0 > 0) clrT -= dt0;
          if (state === 'play' && dt > 0 && !X.over) {
            spawnT -= dt; if (spawnT <= 0 && got < SEC[sec].need) { spawn(); const g = SEC[sec].gap; spawnT = g[0] + Math.random() * (g[1] - g[0]); }
            leakT -= dt; if (leakT <= 0) { const free = LK.map((_, i) => i).filter((i) => !leaks.some((l) => l.s === i)); if (free.length && leaks.length < 2) leaks.push({ s: free[Math.floor(Math.random() * free.length)], t: 0 }); leakT = 5 + Math.random() * 4 - sec; }
            for (const l of leaks) { l.t += dt; water += dt * .022; }
            boltT -= dt; if (boltT <= 0) { flashT = .25; boltT = 4 + Math.random() * 4; X.tone(70, .4, 'sawtooth', .03); }
            bubT -= dt; if (bubT < -2.6) bubT = 10 + Math.random() * 6;
            if (water >= 1) { state = 'sink'; sinkT = 1.4; X.miss++; falls++; X.shk = 1.2; X.buzz(80); X.sfx.no(); cool(); score = secScore; add(-200, 96, 50, 1); X.pop('물이 가득 찼어요! 이 구간을 다시 해요', 'ms', 50, 30); }
          }
          if (state === 'sink') { sinkT -= dt0; if (sinkT <= 0) { items.length = 0; leaks.length = 0; got = 0; water = .25; state = 'play'; spawnT = 1; } }
          for (const it of items) { if (it.dead) continue; it.vy += 170 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.r += it.vr * dt; it.hitT = Math.max(0, it.hitT - dt); if (it.x < 4 || it.x > X.W - 4) it.vx *= -.6;
            if (it.vy > 0 && it.y > 122) { it.dead = 1; if (!it.haz && state === 'play') { water = Math.min(1, water + .05); cool(); X.pop('놓쳤어요', 'ms', Math.max(10, Math.min(90, it.x / X.W * 100)), 74); } } }
          for (let i = items.length - 1; i >= 0; i--) if (items[i].dead) items.splice(i, 1);
          for (const b of bits) { b.vy += 170 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; b.life -= dt; if (!b.spl && b.y > 98 && (b.x < 26 || b.x > 160 || b.y > 104)) { b.spl = 1; for (let i = 0; i < 7; i++) X.parts.push({ x: b.x, y: 100, vx: (Math.random() - .5) * 50, vy: -30 - Math.random() * 50, life: .5, col: '#e8f6ff' }); } }
          for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0 || bits[i].y > 130) bits.splice(i, 1);
          if (state === 'play' && got >= SEC[sec].need && !X.over) { items.length = 0; leaks.length = 0; dryB = Math.round((1 - Math.min(1, water)) * 30) * 10; add(dryB, 96, 60, 1); secScore = score; if (sec < 2) { sec++; got = 0; state = 'clear'; clrT = .8; water = Math.max(0, water - .25); X.pop('▲ 배가 가벼워져요', 'gd', 50, 30); X.tone(660, .12); X.tone(990, .16, 'triangle', .05, .1); } else { state = 'done'; X.tone(523, .1); X.tone(784, .14, 'triangle', .05, .1); X.tone(1047, .3, 'triangle', .05, .22); X.pop('배가 버텨요!', 'pf', 50, 22); const fin = runT; X.rankLater(fin, falls, score);
            X.end([`${score}점! 한 번도 잘못 긋지 않고 세 구간을 마쳤어요. 가장 길게 이어 던진 짐은 ${best}개예요. "용기를 내시오" (27,22)`, `${score}점 · 몇 번 실수했지만 배는 버텼어요. 가장 길게 이어 던진 짐은 ${best}개예요.`, `${score}점 · 여러 번 실수했지만 끝까지 손을 놓지 않았어요.`]); } }
          // 그리기 — 폭풍 밤 갑판
          X.q.save(); if (X.shk > 0) { X.q.translate((Math.random() - .5) * X.shk * 3, 0); X.shk = Math.max(0, X.shk - dt0 * 3); }
          const bob = Math.sin(tt * 1.4) * 1.2 + water * 4 - light * 2;
          if (bgS.complete && bgS.naturalWidth) { X.q.imageSmoothingEnabled = false; X.q.drawImage(bgS, -2, -2 + bob, X.W + 4, X.H + 4); } else { X.P('#0c1622', 0, 0, X.W, X.H); }
          X.P('rgba(4,8,24,.28)', 0, 0, X.W, X.H);
          // 차오르는 물(배 안쪽에서 보이는 물결)
          if (water > .02) { const wy = 96 - water * 16 + bob; X.q.fillStyle = 'rgba(60,120,180,.42)'; X.q.fillRect(26, wy, 134, 100 - wy + bob); X.q.fillStyle = 'rgba(190,230,255,.6)'; for (let x = 26; x < 160; x += 5) X.q.fillRect(x + (tt * 8) % 5, wy, 2.5, .6); }
          // 새는 곳
          for (const l of leaks) { const [lx, ly0] = LK[l.s], ly = ly0 + bob, a = Math.min(1, l.t * 2); X.q.fillStyle = 'rgba(200,236,255,.9)'; for (let i = 0; i < 6; i++) X.q.fillRect(lx - 1 + Math.sin(tt * 20 + i) * .8, ly - i * 1.6 * a, 2, 1.6); const gg = X.q.createRadialGradient(lx, ly - 4, 1, lx, ly - 4, 8); gg.addColorStop(0, 'rgba(170,220,255,.45)'); gg.addColorStop(1, 'rgba(170,220,255,0)'); X.q.fillStyle = gg; X.q.fillRect(lx - 8, ly - 12, 16, 16);
            X.q.strokeStyle = `rgba(255,220,140,${.6 + .4 * Math.sin(tt * 8)})`; X.q.lineWidth = .7; X.q.beginPath(); X.q.arc(lx, ly - 3, 6.5, 0, 7); X.q.stroke(); X.q.fillStyle = '#ffe2a8'; X.q.font = '700 5px sans-serif'; X.q.textAlign = 'center'; X.q.fillText('톡!', lx, ly + 8); X.q.textAlign = 'left'; }
          // 바오로(갑판)
          X.fig({ x: 66, y: 77 + bob, tx: 66, dir: 1, ai: 'paul', sc: 1.3, pose: bubT < 0 ? 'arms' : null }, tt);
          if (bubT < 0 && bubT > -2.6) { X.q.font = '700 5px sans-serif'; const bt = '용기를 내시오! (27,22)', bw = Math.ceil(X.q.measureText(bt).width) + 8, bx = 72, by = 50 + bob; X.rrW(bx, by, bw, 10, 3); X.q.fillStyle = 'rgba(255,248,230,.95)'; X.q.fill(); X.q.strokeStyle = '#3a2814'; X.q.lineWidth = .4; X.q.stroke(); X.q.fillStyle = '#2a1a0c'; X.q.textAlign = 'center'; X.q.fillText(bt, bx + bw / 2, by + 6.6); X.q.textAlign = 'left'; }
          // 조각·짐
          for (const b of bits) { X.q.save(); X.q.translate(b.x, b.y); X.q.rotate(b.r); X.q.scale(1.3, 1.3); X.q.globalAlpha = Math.min(1, b.life * 2); X.q.fillStyle = '#e8f0ff'; X.q.fillRect(b.half < 0 ? -6.6 : -.6, -5.6, 7.2, 11.2); X.q.fillStyle = b.col; X.q.fillRect(b.half < 0 ? -6 : 0, -5, 6, 10); X.q.fillStyle = 'rgba(0,0,0,.25)'; X.q.fillRect(b.half < 0 ? -.8 : 0, -5, .8, 10); X.q.restore(); }
          for (const it of items) if (!it.dead) drawItem(it);
          // 칼날 빛줄기
          const tr = trail.filter((p2) => X.T - p2.t < .16); if (tr.length > 1) { X.q.lineCap = 'round'; X.q.lineJoin = 'round'; for (const [w2, col] of [[4.5, 'rgba(140,190,255,.28)'], [2.4, 'rgba(190,220,255,.6)'], [1, 'rgba(250,253,255,.95)']]) { X.q.strokeStyle = col; X.q.lineWidth = w2; X.q.beginPath(); tr.forEach((p2, i) => (i ? X.q.lineTo(p2.x, p2.y) : X.q.moveTo(p2.x, p2.y))); X.q.stroke(); } X.q.lineCap = 'butt'; }
          // 비
          X.q.fillStyle = 'rgba(200,220,255,.35)'; for (let i = 0; i < 46; i++) { const x = (i * 37 + tt * 120) % (X.W + 20) - 10, y = (i * 53 + tt * 240) % 116 - 4; X.q.fillRect(x, y, .6, 4); }
          if (flashT > 0) { X.q.fillStyle = `rgba(230,240,255,${flashT * 1.4})`; X.q.fillRect(0, 0, X.W, X.H); }
          if (state === 'sink') { X.q.fillStyle = `rgba(30,70,140,${Math.min(.45, sinkT * .4)})`; X.q.fillRect(0, 0, X.W, X.H); }
          if (slowT > 0) { X.q.strokeStyle = `rgba(190,220,255,${slowT * .5})`; X.q.lineWidth = 2; X.q.strokeRect(1, 1, X.W - 2, X.H - 2); }
          X.q.restore(); X.drawParts(dt);
          for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; f.t += dt0; if (f.t > .9) { floats.splice(i, 1); continue; } X.q.globalAlpha = Math.min(1, (.9 - f.t) * 3); X.q.font = `800 ${f.z}px sans-serif`; X.q.textAlign = 'center'; X.q.lineWidth = 1.6; X.q.lineJoin = 'round'; X.q.strokeStyle = 'rgba(10,16,28,.85)'; const fy = f.y - f.t * 14; X.q.strokeText(f.s, f.x, fy); X.q.fillStyle = f.c; X.q.fillText(f.s, f.x, fy); X.q.globalAlpha = 1; X.q.textAlign = 'left'; }
          if (state === 'clear') { const cy2 = X.H * .4; X.q.fillStyle = 'rgba(0,0,0,.45)'; X.q.fillRect(0, 0, X.W, X.H); X.rrW(26, cy2 - 20, X.W - 52, 46, 6); X.q.fillStyle = 'rgba(16,22,34,.94)'; X.q.fill(); X.q.strokeStyle = 'rgba(226,182,92,.8)'; X.q.lineWidth = .8; X.q.stroke(); X.q.textAlign = 'center';
            X.q.fillStyle = '#ffe2a8'; X.q.font = '700 8px sans-serif'; X.q.fillText(`${sec}구간 통과! 물이 적어 +${dryB}점`, X.W / 2, cy2 - 6); X.q.fillStyle = '#fff4e0'; X.q.font = '700 7.5px sans-serif'; X.q.fillText(`${SEC[sec].t} (${SEC[sec].c})`, X.W / 2, cy2 + 6); if (clrT <= 0 && Math.sin(tt * 5) > -.3) { X.q.fillStyle = '#ffd27a'; X.q.font = '700 6.5px sans-serif'; X.q.fillText('화면을 누르면 이어서 해요', X.W / 2, cy2 + 18); } X.q.textAlign = 'left'; }
          if (!X.FS) X.hud.innerHTML = `<span>${SEC[sec].t}</span><span>🏅 <b>${score}</b>점 · 던짐 <b>${Math.min(got, SEC[sec].need)}</b>/${SEC[sec].need}</span>`;
        });
  };
})();

/* ── 놀이 정보 (공통 파일이 이것을 읽어 씀: 앨범 이름·태그·썸네일, 명예의 전당, 순위, 음악·효과음, 가로 화면) ──
   name: 이름(명예의 전당·관리자)  alias: 이야기 제목이 없을 때 앨범 이름  rank: 순위 서버 이름(영문자만, 기본=놀이 이름, 0이면 순위 없음)
   kind: '점수'(높을수록 위, 기본) / '시간'(빠를수록 위)  land: 가로 큰 화면  side: 큰 화면 양옆 버튼 안내  music·sfx: 시작할 때 음악·효과음
   thumb: 앨범 그림(bg/<thumb>.png)  screen·t: 앨범 태그·걸리는 시간  order: 명예의 전당 순서  fame: 명예의 전당 줄을 직접 줄 때
   새 순위 놀이는 순위 서버(Apps Script)의 점수게임_·최소초·최대점에도 총괄 창이 한 줄 넣어야 기록이 올라가요. */
(window.PAUL_MINI_META = window.PAUL_MINI_META || {}).leak = {"name": "폭풍 속 짐 던지기", "alias": "짐 내던지기", "rank": "leakp", "kind": "점수", "land": 1, "side": 1, "music": "tempest", "sfx": "storm", "thumb": "storm_hd", "screen": "가로 화면", "t": "약 1분 반", "order": 23};
