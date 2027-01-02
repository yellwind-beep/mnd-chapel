/* 바오로의 길 큰 화면 놀이 'sneak' — story.js 에서 옮겨 옴(동작 같음). 이 파일만 고치면 된다(작업 창: game/sneak 브랜치).
   X: story.js 큰 화면 놀이 틀이 넘기는 살아 있는 값(X.miss, X.FS, X.loopW …). 읽고 쓰면 story.js 의 그 변수를 바로 읽고 쓴다. */
(function () {
  window.PaulBig = window.PaulBig || {};
  window.PaulBig.sneak = (X) => {
        /* 피시디아 안티오키아: 히트맨 GO식 보드 — 내가 한 칸 움직이면 경비병도 한 칸. 등불이 비추는 칸에 서면 들킨다(숨는 칸 제외).
           다섯 판에서 한 사람씩 율리아의 집으로 데려온다. 밤 골목 디오라마(달·지붕·시장 차양·등불 빛줄기)로 그린다. 판마다 별 세 개: 들키지 않기 · 정해진 차례 안에 · 두루마리 줍기 */
        /* 보드 규칙 (story.js 의 sneak 과 같은 내용 — 레벨 검증용) */
        const DIRS = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] };
        function parseLevel(L) {
          const nodes = {}, key = (x, y) => x + ',' + y; let S = null, P = null, R = null;
          L.map.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === ' ') return; nodes[key(x, y)] = { x, y, hide: ch === 'H', ch }; if (ch === 'G') S = key(x, y); if (ch === 'P') P = key(x, y); if (ch === 'R') R = key(x, y); }));
          const cut = new Set((L.cut || []).map((c) => c.split('|').sort().join('|')));
          const nb = (k) => { const n = nodes[k]; return Object.values(DIRS).map(([dx, dy]) => key(n.x + dx, n.y + dy)).filter((k2) => nodes[k2] && !cut.has([k, k2].sort().join('|'))); };
          return { nodes, key, S, P, R, nb, guards: L.guards };
        }
        function guardAt(g, t) { // {k:'x,y', dir}
          t = t + (g.off || 0);
          if (g.type === 'stand') return { k: g.at, dir: g.dir };
          if (g.type === 'turn') return { k: g.at, dir: g.dirs[t % g.dirs.length] };
          const n = g.path.length, per = 2 * (n - 1), m = t % per, i = m < n ? m : per - m; const fwd = m < n - 1;
          const a = g.path[i], b2 = g.path[fwd ? i + 1 : i - 1] || g.path[i];
          const [ax, ay] = a.split(',').map(Number), [bx, by] = b2.split(',').map(Number); let dir = bx > ax ? 'R' : bx < ax ? 'L' : by > ay ? 'D' : 'U';
          return { k: a, dir };
        }
        function sight(B, g, t) { const G = guardAt(g, t), out = []; let [x, y] = G.k.split(',').map(Number), prev = G.k; const [dx, dy] = DIRS[G.dir];
          for (let i = 0; i < (g.range || 1); i++) { x += dx; y += dy; const k = x + ',' + y; if (!B.nodes[k] || !B.nb(prev).includes(k)) break; out.push(k); prev = k; } return { at: G.k, dir: G.dir, see: out }; }
        function caught(B, t, p, f) { for (const g of B.guards) { const s = sight(B, g, t); if (s.at === p || (f && s.at === f)) return true; if (s.see.includes(p) && !B.nodes[p].hide) return true; if (f && s.see.includes(f) && !B.nodes[f].hide) return true; } return false; }
        function step(B, st, to) { // st {p,f,picked,t,scroll} -> new state or null(blocked) ; returns {st, caught}
          if (to !== st.p && !B.nb(st.p).includes(to)) return null; if (B.guards.some((g) => guardAt(g, st.t).k === to)) return null;
          const ns = { p: to, f: st.picked ? (to === st.p ? st.f : st.p) : null, picked: st.picked, t: st.t + 1, scroll: st.scroll || to === B.R };
          if (!st.picked && to === B.P) { ns.picked = true; ns.f = to; }
          return { st: ns, caught: caught(B, ns.t, ns.p, ns.picked ? ns.f : null) };
        }
        function solve(B, st0, needScroll) { const per = 60; const seen = new Set(), q = [[st0, []]]; while (q.length) { const [st, path] = q.shift(); if (st.picked && st.p === B.S && (!needScroll || st.scroll)) return path; if (path.length > 40) continue;
          for (const to of B.nb(st.p).concat([st.p])) { const r = step(B, st, to); if (!r || r.caught) continue; const k = [r.st.p, r.st.f, r.st.picked, r.st.t % per, needScroll ? r.st.scroll : 0].join(';'); if (seen.has(k)) continue; seen.add(k); q.push([r.st, path.concat(to)]); } } return null; }
        const LEVELS = [
          { who: '회당 서기', map: ['G...R', '. ...', '..H.P'], guards: [{ type: 'stand', at: '2,0', dir: 'D', range: 2 }] },
          { who: '퇴역 백인대장', map: ['G.....', '. H  .', '....R.', '   P  '], guards: [{ type: 'patrol', path: ['1,0', '2,0', '3,0', '4,0', '5,0'], range: 1, off: 4 }, { type: 'turn', at: '5,2', dirs: ['U', 'R', 'D', 'L'], range: 2 }] },
          { who: '포도밭 처녀', map: ['G..H..', '.. . .', 'R....P', '..H. .'], guards: [{ type: 'patrol', path: ['1,0', '1,1', '1,2', '1,3'], range: 1, off: 0 }, { type: 'turn', at: '0,3', dirs: ['L', 'R'], range: 1 }, { type: 'stand', at: '2,3', dir: 'L', range: 2 }] },
          { who: '천막 장인', map: ['G..H...', '. . . .', '...R..P', '.H. . .'], guards: [{ type: 'patrol', path: ['0,3', '1,3', '2,3'], range: 1, off: 4 }, { type: 'stand', at: '0,2', dir: 'D', range: 2 }, { type: 'turn', at: '4,1', dirs: ['U', 'R', 'D', 'L'], range: 2 }] },
          { who: '어린 목동', map: ['R..H..G', '. .  . ', '.....H.', '. . . .', 'P...H..'], guards: [{ type: 'patrol', path: ['3,4', '4,4', '5,4'], range: 1, off: 0 }, { type: 'turn', at: '6,4', dirs: ['U', 'R', 'D', 'L'], range: 2 }, { type: 'turn', at: '2,1', dirs: ['U', 'R', 'D', 'L'], range: 1 }] },
        ];
        /* 판 바꾸기: 할 때마다 다섯 판을 조금씩 다르게 — 좌우·상하 뒤집기, 두루마리 자리, 경비병 출발 박자를 섞는다.
           바꾼 판은 길찾기(solve)로 '데려올 수 있는지·두루마리까지 가능한지'와 걸음 수가 원래와 비슷한지 확인하고, 아니면 다시 뽑는다(안 되면 원래 판). */
        const flipL = (L, hx, vy) => { const rows = L.map.length, cols = Math.max(...L.map.map((r) => r.length)); const fk = (k) => { let [x, y] = k.split(',').map(Number); if (hx) x = cols - 1 - x; if (vy) y = rows - 1 - y; return x + ',' + y; }; const fd = (d) => (hx && d === 'L' ? 'R' : hx && d === 'R' ? 'L' : vy && d === 'U' ? 'D' : vy && d === 'D' ? 'U' : d);
          let map = L.map.map((r) => r.padEnd(cols, ' ')); if (hx) map = map.map((r) => [...r].reverse().join('')); if (vy) map = map.slice().reverse();
          return { who: L.who, map, cut: (L.cut || []).map((c) => c.split('|').map(fk).join('|')), guards: L.guards.map((g) => Object.assign({}, g, g.at ? { at: fk(g.at) } : {}, g.dir ? { dir: fd(g.dir) } : {}, g.dirs ? { dirs: g.dirs.map(fd) } : {}, g.path ? { path: g.path.map(fk) } : {})) }; };
        const plen = (L, sc) => { const B0 = parseLevel(L); const p0 = solve(B0, { p: B0.S, f: null, picked: false, t: 0, scroll: false }, sc); return p0 ? p0.length : -1; };
        const varyL = (L0, seed) => { const base = plen(L0, false), baseS = plen(L0, true);
          for (let tries = 0; tries < 24; tries++) { let L = flipL(L0, Math.random() < .5, Math.random() < .5);
            /* 두루마리 자리: 빈 길(.) 가운데 하나로 */ if (Math.random() < .7) { const sp = []; L.map.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') sp.push([x, y]); })); const pick = sp[Math.floor(Math.random() * sp.length)]; if (pick) L.map = L.map.map((r, y) => [...r].map((ch, x) => (ch === 'R' ? '.' : x === pick[0] && y === pick[1] ? 'R' : ch)).join('')); }
            /* 경비병 출발 박자 */ L.guards = L.guards.map((g) => (g.type === 'stand' ? g : Object.assign({}, g, { off: (g.off || 0) + Math.floor(Math.random() * 4) })));
            const a = plen(L, false), b = plen(L, true); if (a > 0 && b > 0 && a >= base - 1 && a <= base + 3 && b <= Math.max(baseS + 4, a + 6)) return L; }
          return L0; };
        let PLAY = LEVELS.map((L) => varyL(L)); window.__sneakPlay = () => PLAY;
        const WHO_AI = { '회당 서기': ['t_beard', '#5a6a8a'], '퇴역 백인대장': ['t_old', '#7a5a3a'], '포도밭 처녀': ['t_girl', '#8a4a6a'], '천막 장인': ['t_cloth', '#6a6a3a'], '어린 목동': ['t_boy', '#4a7a5a'] };
        let turnSum = 0, hintSum = 0, banT = 0, lv = 0, B = null, st = null, par = 0, hints = 0, caughtLv = 0, anim = 0, from = null, phase = 'play', phaseT = 0; const stars = [];
        let OX = 28, OY = 26, CS = 26, RS = 21; const SX = (k) => { const [x, y] = k.split(',').map(Number); return OX + x * CS + y * 5; }, SY = (k) => { const y = +k.split(',')[1]; return OY + y * RS; };
        const startLv = () => { B = parseLevel(PLAY[lv]); { const m = PLAY[lv].map, cols = Math.max(...m.map((r) => r.length)), rows = m.length; CS = cols >= 7 ? 23 : 26; RS = rows >= 5 ? 18 : 21; OX = Math.round((X.W - ((cols - 1) * CS + (rows - 1) * 5)) / 2); OY = Math.round((X.H - (rows - 1) * RS) / 2) + 6; } st = { p: B.S, f: null, picked: false, t: 0, scroll: false }; from = null; anim = 1; phase = 'play'; banT = 1.8; caughtLv = 0; hints = 0; par = (solve(B, st, false) || []).length + 2; hudUp(); };
        /* 받침 있는 이름엔 '을/과', 없으면 '를/와' (퇴역 백인대장을 · 천막 장인과 · 어린 목동과) */
        const jo = (w, a1, b1) => { const c1 = w.charCodeAt(w.length - 1) - 0xAC00; return c1 >= 0 && c1 < 11172 && c1 % 28 ? a1 : b1; };
        const hudUp = () => { X.hud.innerHTML = `<span>${lv + 1}/${LEVELS.length}판 · ${LEVELS[lv].who}</span><span>차례 <b>${st ? st.t : 0}</b>/${par} · 들킴 <b>${X.miss}</b></span>`; };
        const move = (to) => { if (X.over || phase !== 'play' || anim < 1) return; const r = step(B, st, to); if (!r) { X.tone(220, .06, 'square', .03); return; }
          from = { p: st.p, f: st.f, t: st.t, picked: st.picked, sc: st.scroll }; st = r.st; anim = 0; X.tone(to === from.p ? 300 : 440 + (st.t % 4) * 30, .06, 'triangle', .04); X.buzz(6);
          if (!from.picked && st.picked) { X.pop(`${LEVELS[lv].who}${jo(LEVELS[lv].who, '과', '와')} 만났어요! 이제 집으로`, 'gd', 50, 22); X.tone(660, .1, 'triangle', .05); }
          if (st.scroll && !from.sc && to === B.R) { X.pop('두루마리를 주웠어요', 'gd', 50, 30); }
          if (r.caught) { phase = 'caught'; phaseT = 1.1; X.miss++; caughtLv++; X.shk = 1; X.buzz(50); X.sfx.no(); X.pop('들켰어요! 이 판을 다시 해요', 'ms', 50, 28); }
          else if (st.picked && st.p === B.S) { phase = 'clear'; phaseT = 1.6; turnSum += st.t; const s3 = [caughtLv === 0, st.t <= par && hints === 0, st.scroll]; stars[lv] = s3; const n = s3.filter(Boolean).length;
            X.pop(`${LEVELS[lv].who}${jo(LEVELS[lv].who, '을', '를')} 데려왔어요 ${'★'.repeat(n)}${'☆'.repeat(3 - n)}`, 'pf', 50, 24); X.tone(660, .1); X.tone(880, .12, 'triangle', .05, .1); X.tone(1175, .2, 'triangle', .05, .2); }
          hudUp(); };
        const hint = () => { if (phase !== 'play' || anim < 1) return; const sol = solve(B, st, !st.scroll && false); if (sol && sol.length) { hints++; hintSum++; hintK = sol[0]; hintT = 1.6; X.pop('반짝이는 칸으로 가 보세요 · 도움 −60점', 'gd', 50, 30); } else X.pop('이 판을 다시 해 보세요', 'ms', 50, 30); };
        let hintK = null, hintT = 0, dangerTold = false, dangerKey = '', dangerSet = null;
        const dangerAt = () => { const key = [lv, st.p, st.f, st.picked, st.t].join(';'); if (key !== dangerKey) { dangerKey = key; dangerSet = new Set(); for (const k of B.nb(st.p).concat([st.p])) { const r = step(B, st, k); if (r && r.caught) dangerSet.add(k); } } return dangerSet; };
        window.__sneakDanger = () => (caughtLv > 0 ? [...dangerAt()] : []);
        X.btnRow.style.gridTemplateColumns = '1.3fr 1fr 1fr'; X.mkBtn('⏸ 기다리기', () => move(st.p)); X.mkBtn('💡 도움', hint); X.mkBtn('↺ 다시', () => { if (phase === 'play') startLv(); });
        X.cv.addEventListener('pointerdown', (e) => { const pt = X.lp(e), mx = pt.x, my = pt.y + 4; let best = null, bd = 13; for (const k in B.nodes) { const d = Math.hypot(SX(k) - mx, SY(k) - my); if (d < bd) { bd = d; best = k; } }
          // 칸 사이를 눌렀거나 못 가는 칸 가장자리를 눌렀으면 가까운 '갈 수 있는 칸'(파랗게 빛나는 칸)으로 — 손가락이 조금 빗나가도 움직이게
          if (best !== st.p && phase === 'play') { const ok = B.nb(st.p).filter((k) => !B.guards.some((g) => guardAt(g, st.t).k === k)); if (!best || !ok.includes(best)) { let nb2 = null, nd = 21; for (const k of ok) { const d = Math.hypot(SX(k) - mx, SY(k) - my); if (d < nd) { nd = d; nb2 = k; } } if (nb2 && (!best || nd < bd + 6)) best = nb2; } }
          if (best) move(best); });
        document.addEventListener('keydown', function kd(e) { if (X.done) { document.removeEventListener('keydown', kd); return; } const d = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D' }[e.key]; if (d) { e.preventDefault(); const [x, y] = st.p.split(',').map(Number), [dx, dy] = DIRS[d]; move((x + dx) + ',' + (y + dy)); } else if (e.key === ' ') { e.preventDefault(); move(st.p); } });
        window.__sneak = () => 'board'; window.__board = () => ({ lv, phase, anim, st, hint: (solve(B, st, false) || [])[0] }); window.__boardMove = (k) => move(k); window.__boardPt = (k, dx, dy) => { const r = X.cv.getBoundingClientRect(); return [r.left + (X.FOX + SX(k) + (dx || 0)) / X.FW * r.width, r.top + (SY(k) + (dy || 0) - 4) / X.H * r.height]; };
        startLv();
        const pawn = (x, y, body, rim, h) => { h = h || 1; X.q.fillStyle = 'rgba(0,0,0,.35)'; X.q.beginPath(); X.q.ellipse(x, y + 1, 5, 2, 0, 0, 7); X.q.fill(); X.q.fillStyle = rim; X.q.beginPath(); X.q.ellipse(x, y, 4.5, 1.8, 0, 0, 7); X.q.fill(); X.q.fillStyle = body; X.q.beginPath(); X.q.moveTo(x - 3.5, y); X.q.lineTo(x - 1.6, y - 8 * h); X.q.lineTo(x + 1.6, y - 8 * h); X.q.lineTo(x + 3.5, y); X.q.fill(); X.q.beginPath(); X.q.arc(x, y - 9.5 * h, 2.6, 0, 7); X.q.fill(); X.q.fillStyle = 'rgba(255,255,255,.25)'; X.q.fillRect(x - 1.5, y - 7 * h, 1, 6 * h); };
        X.loopW((dt, tt) => {
          X.T += dt; anim = Math.min(1, anim + dt * 5.5); hintT = Math.max(0, hintT - dt);
          if (phase === 'caught') { phaseT -= dt; if (phaseT <= 0) { const keep = X.miss, cl = caughtLv; startLv(); caughtLv = cl; hudUp(); } }
          if (phase === 'clear') { phaseT -= dt; if (phaseT <= 0) { if (lv < LEVELS.length - 1) { lv++; startLv(); } else if (!X.over) { phase = 'done'; const tot = stars.flat().filter(Boolean).length; X.pop(`다섯 사람이 모두 모였어요 ★${tot}/${LEVELS.length * 3}`, 'pf', 50, 22); { const pts = Math.max(10, tot * 60 - X.miss * 40 - hintSum * 60 + Math.max(0, 400 - turnSum * 4)); X.pop(hintSum ? `${pts}점 · 도움 ${hintSum}번 −${hintSum * 60}` : `${pts}점 · 도움 없이!`, 'gd', 50, 34); X.rankLater(X.playT, X.miss, pts); } X.end(['한 번도 들키지 않고 다섯 사람을 모두 데려왔어요. 율리아의 집 창에 불이 켜져요.', '몇 번 들켰지만 다섯 사람을 모두 데려왔어요.', '여러 번 들켰지만 끝내 다섯 사람을 모두 데려왔어요.']); } } }
          // 밤하늘 · 달 · 먼 지붕 (디오라마 뒤쪽)
          const sk = X.q.createLinearGradient(0, 0, 0, X.H); sk.addColorStop(0, '#060a1c'); sk.addColorStop(.55, '#121836'); sk.addColorStop(1, '#1c1828'); X.q.fillStyle = sk; X.q.fillRect(-60, 0, X.W + 120, X.H);
          for (let i = 0; i < 46; i++) { const sx = (i * 47.3) % (X.W + 100) - 50, sy = (i * 19.7) % 58; X.P(`rgba(255,250,230,${.2 + .4 * Math.abs(Math.sin(tt * 1.3 + i * 1.7))})`, sx, sy, 1, 1); }
          { const mx2 = 170, my2 = 15, mg = X.q.createRadialGradient(mx2, my2, 2, mx2, my2, 28); mg.addColorStop(0, 'rgba(236,232,206,.32)'); mg.addColorStop(1, 'rgba(236,232,206,0)'); X.q.fillStyle = mg; X.q.fillRect(mx2 - 28, my2 - 28, 56, 56); X.q.fillStyle = '#ece8ce'; X.q.beginPath(); X.q.arc(mx2, my2, 6, 0, 7); X.q.fill(); X.q.fillStyle = 'rgba(190,186,160,.55)'; X.q.beginPath(); X.q.arc(mx2 - 2, my2 - 1.5, 1.6, 0, 7); X.q.arc(mx2 + 2, my2 + 2, 1.1, 0, 7); X.q.fill(); }
          for (let i = 0; i < 14; i++) { const bx = -50 + i * 22 + ((i * 5) % 7), bw2 = 16 + (i * 7) % 9, bh = 16 + (i * 13) % 22, by = 52 - bh; X.q.fillStyle = '#0d0f1e'; X.q.fillRect(bx, by, bw2, bh + 40); if (i % 3 === 0) { X.q.beginPath(); X.q.arc(bx + bw2 / 2, by, bw2 / 2.4, Math.PI, 0); X.q.fill(); } else X.q.fillRect(bx - 1, by - 2, bw2 + 2, 2);
            for (let wy = by + 4; wy < 50; wy += 7) for (let wx = bx + 3; wx < bx + bw2 - 3; wx += 6) if (((wx * 7 + wy * 3 + i) % 5) === 0) { X.P(`rgba(255,196,110,${.55 + .25 * Math.sin(tt * 2 + wx)})`, wx, wy, 2, 3); } }
          X.q.save(); if (X.shk > 0) { X.q.translate((Math.random() - .5) * X.shk * 3, 0); X.shk = Math.max(0, X.shk - dt * 3); }
          // 돌 광장 판(두께 · 그림자 · 자갈 무늬 · 낮은 담)
          const ks = Object.keys(B.nodes), xs = ks.map(SX), ys = ks.map(SY), x0 = Math.min(...xs) - 16, x1 = Math.max(...xs) + 16, y0 = Math.min(...ys) - 12, y1 = Math.max(...ys) + 9, bw3 = x1 - x0, bh3 = y1 - y0;
          X.q.fillStyle = 'rgba(0,0,0,.5)'; X.q.fillRect(x0 + 4, y0 + 8, bw3, bh3 + 2);
          X.P('#1a1512', x0, y1, bw3, 6); for (let bx = x0; bx < x1; bx += 8) X.P('#2a221c', bx + ((bx / 8) % 2) * 4, y1 + 1, 6, 2), X.P('#241d18', bx, y1 + 4, 7, 1);
          const tg = X.q.createLinearGradient(0, y0, 0, y1); tg.addColorStop(0, '#34323c'); tg.addColorStop(1, '#2a2730'); X.q.fillStyle = tg; X.q.fillRect(x0, y0, bw3, bh3);
          for (let cy = y0 + 2; cy < y1 - 1; cy += 4) for (let cx = x0 + 2 + ((cy / 4) % 2) * 3; cx < x1 - 2; cx += 6) { const h2 = (cx * 13 + cy * 7) % 9; X.P(h2 < 3 ? '#3c3a46' : h2 < 6 ? '#2e2c36' : '#38343e', cx, cy, 5, 3); }
          const mv2 = X.q.createRadialGradient(x1, y0, 4, x1, y0, bw3 * .8); mv2.addColorStop(0, 'rgba(190,200,240,.12)'); mv2.addColorStop(1, 'rgba(190,200,240,0)'); X.q.fillStyle = mv2; X.q.fillRect(x0, y0, bw3, bh3);
          X.P('#5a5662', x0, y0 - 3, bw3, 3); X.P('#706c78', x0, y0 - 3, bw3, 1); for (let bx = x0; bx < x1 - 3; bx += 10) X.P('#5a5662', bx, y0 - 5, 4, 2);
          X.P('#4a4652', x0 - 2, y0 - 3, 2, bh3 + 9); X.P('#4a4652', x1, y0 - 3, 2, bh3 + 9);
          // 모서리 소품: 항아리 · 화분
          for (const [px2, py2, kind] of [[x0 + 4, y0 + 3, 0], [x1 - 7, y0 + 3, 1], [x0 + 4, y1 - 4, 1], [x1 - 7, y1 - 4, 0]]) { if (ks.some((k) => Math.abs(SX(k) - px2 - 2) < 10 && Math.abs(SY(k) - py2) < 7)) continue; if (kind === 0) { X.P('#3a2414', px2, py2 - 6, 5, 6); X.P('#a8603a', px2 + 1, py2 - 5, 3, 4); } else { X.P('#5a3a22', px2, py2 - 3, 5, 3); X.P('#3a6a3a', px2 - 1, py2 - 8, 7, 5); X.P('#5a8a4a', px2 + 1, py2 - 9, 3, 2); } }
          // 자갈길
          for (const k of ks) for (const k2 of B.nb(k)) if (k < k2) { X.q.lineCap = 'round'; X.q.strokeStyle = '#1e1a16'; X.q.lineWidth = 5; X.q.beginPath(); X.q.moveTo(SX(k), SY(k) + 1); X.q.lineTo(SX(k2), SY(k2) + 1); X.q.stroke(); X.q.strokeStyle = '#6a5a44'; X.q.lineWidth = 3.6; X.q.beginPath(); X.q.moveTo(SX(k), SY(k)); X.q.lineTo(SX(k2), SY(k2)); X.q.stroke(); X.q.strokeStyle = 'rgba(200,176,130,.55)'; X.q.lineWidth = 1; X.q.setLineDash([1.5, 2]); X.q.stroke(); X.q.setLineDash([]); X.q.lineCap = 'butt'; }
          // 등불 시야
          const curT = st.t; const seeSet = new Set(), beams = [];
          for (const g of B.guards) { const s2 = sight(B, g, curT); for (const k of s2.see) seeSet.add(k); if (s2.see.length) beams.push([s2.at, s2.see[s2.see.length - 1]]); }
          const pad = (x, y, top, side) => { X.q.fillStyle = side; X.q.beginPath(); X.q.moveTo(x - 8, y); X.q.lineTo(x - 6, y - 3); X.q.lineTo(x + 6, y - 3); X.q.lineTo(x + 8, y); X.q.lineTo(x + 8, y + 2); X.q.lineTo(x + 6, y + 4.5); X.q.lineTo(x - 6, y + 4.5); X.q.lineTo(x - 8, y + 2); X.q.closePath(); X.q.fill(); X.q.fillStyle = top; X.q.beginPath(); X.q.moveTo(x - 8, y - .5); X.q.lineTo(x - 6, y - 3.5); X.q.lineTo(x + 6, y - 3.5); X.q.lineTo(x + 8, y - .5); X.q.lineTo(x + 6, y + 2.5); X.q.lineTo(x - 6, y + 2.5); X.q.closePath(); X.q.fill(); };
          const near = new Set(phase === 'play' && anim >= 1 ? B.nb(st.p).filter((k) => !B.guards.some((g) => guardAt(g, st.t).k === k)) : []);
          /* 이 판에서 한 번 들킨 뒤에는 다음 차례에 들킬 칸을 빨갛게 알려 준다(처음 도전은 그대로 수수께끼) — 같은 차례 동안은 한 번만 계산 */
          const danger = caughtLv > 0 && near.size ? dangerAt() : null;
          if (danger && danger.size && !dangerTold) { dangerTold = true; X.pop('빨간 칸은 다음 차례에 들켜요', 'gd', 50, 30); }
          for (const k of ks) { const x = SX(k), y = SY(k), n = B.nodes[k];
            pad(x, y, n.hide ? '#4a4038' : '#8a8478', n.hide ? '#2a221c' : '#4a463e'); if (!n.hide) { X.P('rgba(255,255,255,.18)', x - 5, y - 3, 10, 1); X.P('rgba(0,0,0,.18)', x - 2, y - 1, 1, 1); X.P('rgba(0,0,0,.18)', x + 3, y, 1, 1); }
            if (seeSet.has(k)) { X.q.fillStyle = `rgba(255,150,60,${.42 + .14 * Math.sin(tt * 7 + x)})`; X.q.beginPath(); X.q.ellipse(x, y - .5, 8.2, 3.8, 0, 0, 7); X.q.fill(); }
            if (danger && danger.has(k)) { X.q.strokeStyle = `rgba(255,90,70,${.6 + .35 * Math.sin(tt * 8)})`; X.q.lineWidth = 1.3; X.q.beginPath(); X.q.ellipse(x, y - .5, 9.4, 4.4, 0, 0, 7); X.q.stroke(); X.q.fillStyle = '#ff7a5c'; X.q.font = '900 7px sans-serif'; X.q.textAlign = 'center'; X.q.fillText('!', x + 9, y - 3); X.q.textAlign = 'left'; }
            else if (near.has(k)) { X.q.strokeStyle = `rgba(170,220,255,${.55 + .4 * Math.sin(tt * 6)})`; X.q.lineWidth = 1; X.q.beginPath(); X.q.ellipse(x, y - .5, 9.4, 4.4, 0, 0, 7); X.q.stroke(); }
            if (hintT > 0 && hintK === k) { X.q.strokeStyle = `rgba(255,240,180,${hintT})`; X.q.lineWidth = 1.6; X.q.beginPath(); X.q.ellipse(x, y, 11, 5, 0, 0, 7); X.q.stroke(); }
            if (k === B.R && !st.scroll) { const by = y - 5 + Math.sin(tt * 3) * 1; const rg = X.q.createRadialGradient(x, by, 0, x, by, 8); rg.addColorStop(0, 'rgba(255,230,160,.5)'); rg.addColorStop(1, 'rgba(255,230,160,0)'); X.q.fillStyle = rg; X.q.fillRect(x - 8, by - 8, 16, 16); X.P('#2a1a10', x - 4, by - 2, 9, 4); X.P('#f4ecdd', x - 3, by - 1, 7, 2); X.P('#c9a14e', x - 4, by - 2, 1, 4); X.P('#c9a14e', x + 4, by - 2, 1, 4); X.P('#a83a2e', x, by - 1, 1, 2); } }
          // 등불 빛줄기
          for (const [a3, b3] of beams) { const gx = SX(a3), gy = SY(a3) - 6, ex = SX(b3), ey = SY(b3), ang = Math.atan2(ey - gy, ex - gx), len3 = Math.hypot(ex - gx, ey - gy) + 7, nx = -Math.sin(ang), ny = Math.cos(ang);
            const bg2 = X.q.createLinearGradient(gx, gy, gx + Math.cos(ang) * len3, gy + Math.sin(ang) * len3); bg2.addColorStop(0, `rgba(255,200,110,${.32 + .06 * Math.sin(tt * 9)})`); bg2.addColorStop(1, 'rgba(255,170,80,0)'); X.q.fillStyle = bg2; X.q.beginPath(); X.q.moveTo(gx + nx, gy + ny); X.q.lineTo(gx + Math.cos(ang) * len3 + nx * 8, gy + Math.sin(ang) * len3 + ny * 4); X.q.lineTo(gx + Math.cos(ang) * len3 - nx * 8, gy + Math.sin(ang) * len3 - ny * 4); X.q.lineTo(gx - nx, gy - ny); X.q.closePath(); X.q.fill(); }
          // 말 위치(애니메이션)
          const ease = anim < 1 ? 1 - Math.pow(1 - anim, 3) : 1, lerpK = (a2, b2) => a2 && b2 && a2 !== b2 ? [SX(a2) + (SX(b2) - SX(a2)) * ease, SY(a2) + (SY(b2) - SY(a2)) * ease - Math.sin(ease * Math.PI) * 3] : b2 ? [SX(b2), SY(b2)] : null;
          const items = [], walkNow = anim < 1;
          const person = (x, y, ai, c, dir, hid, extra) => { if (hid) { X.q.save(); X.q.globalAlpha = .55; } X.fig({ x, y: y + 1, tx: x + (walkNow ? dir : 0) * 2, dir, ai, c, sc: 1, walk: walkNow }, tt); if (hid) X.q.restore(); if (extra) extra(); };
          // 집(목적지)
          { const hx = SX(B.S), hy = SY(B.S); items.push({ y: hy - 2, f: () => { X.P('#1a120c', hx - 10, hy - 17, 20, 15); X.P('#8a6a4a', hx - 9, hy - 16, 18, 13); X.P('#6a4a32', hx - 9, hy - 6, 18, 3); X.P('#4a2a1a', hx - 11, hy - 20, 22, 4); X.P('#6a3a22', hx - 10, hy - 21, 20, 2); X.P('#3a2414', hx - 2, hy - 10, 5, 8); const wl = .6 + .3 * Math.sin(tt * 3); X.P(`rgba(255,214,120,${wl})`, hx + 4, hy - 13, 3, 3); X.P(`rgba(255,214,120,${wl})`, hx - 7, hy - 13, 3, 3); const hg = X.q.createRadialGradient(hx, hy - 10, 1, hx, hy - 10, 16); hg.addColorStop(0, `rgba(255,210,130,${.25 * wl})`); hg.addColorStop(1, 'rgba(255,210,130,0)'); X.q.fillStyle = hg; X.q.fillRect(hx - 16, hy - 26, 32, 32); } }); }
          for (const g of B.guards) { const gp = from ? guardAt(g, from.t) : null, gn = guardAt(g, st.t), pos = lerpK(gp ? gp.k : gn.k, gn.k), [dx, dy] = DIRS[gn.dir], fd = dx || (g._fd || 1); g._fd = fd;
            items.push({ y: pos[1], f: () => { person(pos[0], pos[1], 't_soldier', '#7a2a22', fd, false); const lx = pos[0] + dx * 5 + (dx ? 0 : fd * 3), ly = pos[1] - 7 + dy * 1.5; const lg = X.q.createRadialGradient(lx, ly, 0, lx, ly, 7); lg.addColorStop(0, 'rgba(255,200,110,.95)'); lg.addColorStop(1, 'rgba(255,160,60,0)'); X.q.fillStyle = lg; X.q.fillRect(lx - 7, ly - 7, 14, 14); X.P('#3a2414', lx - 1, ly - 2, 3, 1); X.P('#ffd27a', lx - 1, ly - 1, 3, 3);
              if (g.type === 'turn') { const nd = guardAt(g, st.t + 1).dir, [ndx, ndy] = DIRS[nd]; X.q.fillStyle = 'rgba(255,240,200,.9)'; X.q.font = '700 6px sans-serif'; X.q.textAlign = 'center'; X.q.fillText({ L: '←', R: '→', U: '↑', D: '↓' }[nd], pos[0] + ndx * 7, pos[1] - 19 + ndy * 3); X.q.textAlign = 'left'; } } }); }
          const [wai, wc] = WHO_AI[LEVELS[lv].who] || ['t_young', '#6a5a4a'];
          if (!st.picked) items.push({ y: SY(B.P), f: () => person(SX(B.P), SY(B.P), wai, wc, -1, false, () => { const by = SY(B.P) - 22 + Math.sin(tt * 4); X.P('#1f2a30', SX(B.P) - 3, by - 1, 7, 8); X.P('#ffe2a8', SX(B.P) - 1, by, 3, 4); X.P('#ffe2a8', SX(B.P) - 1, by + 5, 3, 1); }) });
          else { const fp = lerpK(from && from.f ? from.f : st.f, st.f); if (fp) { const fk = st.f; items.push({ y: fp[1] - .1, f: () => person(fp[0] + (st.f === st.p ? 4 : 0), fp[1], wai, wc, fp[0] < (lerpK(from ? from.p : st.p, st.p) || [0])[0] ? 1 : -1, fk && B.nodes[fk] && B.nodes[fk].hide) }); } }
          const pp = lerpK(from ? from.p : st.p, st.p), pdir = from && SX(st.p) < SX(from.p) ? -1 : 1;
          items.push({ y: pp[1] + .1, f: () => person(pp[0], pp[1], X.MEc.ai || 'me_m', X.MEc.robe, pdir, B.nodes[st.p].hide, () => { if (phase === 'caught') { X.q.fillStyle = '#ff6a50'; X.q.font = '900 10px sans-serif'; X.q.textAlign = 'center'; X.q.fillText('!', pp[0], pp[1] - 19); X.q.textAlign = 'left'; } }) });
          // 시장 차양(숨는 칸): 사람보다 앞에 그려서 가려 준다
          for (const k of ks) if (B.nodes[k].hide) { const x = SX(k), y = SY(k); items.push({ y: y + .3, f: () => { X.P('#2a1a10', x - 8, y - 16, 1, 15); X.P('#2a1a10', x + 7, y - 16, 1, 15); for (let i = 0; i < 8; i++) X.P(i % 2 ? '#e8dcc0' : '#b8443a', x - 9 + i * 2.25, y - 18, 2.25, 4); X.P('rgba(0,0,0,.35)', x - 9, y - 14, 18, 1); for (let i = 0; i < 8; i++) X.P(i % 2 ? '#d8ccb0' : '#a83a30', x - 9 + i * 2.25, y - 14 + (i % 2), 2.25, 1.5); X.P('#5a3a22', x - 7, y - 4, 5, 4); X.P('#7a5a3a', x - 6, y - 4, 3, 1); X.P('#6a4a2a', x + 3, y - 3, 4, 3); } }); }
          items.sort((a2, b2) => a2.y - b2.y).forEach((it) => it.f());
          // 밤 안개
          for (let i = 0; i < 5; i++) { const fx = ((i * 61 + tt * 4) % (X.W + 80)) - 40, fy = 30 + (i * 17) % 70; const fgr = X.q.createRadialGradient(fx, fy, 2, fx, fy, 30); fgr.addColorStop(0, 'rgba(160,170,210,.06)'); fgr.addColorStop(1, 'rgba(160,170,210,0)'); X.q.fillStyle = fgr; X.q.fillRect(fx - 30, fy - 30, 60, 60); }
          if (phase === 'caught') { X.q.fillStyle = `rgba(200,40,40,${Math.min(.35, phaseT * .4)})`; X.q.fillRect(0, 0, X.W, X.H); }
          if (phase === 'clear') { const gl = X.q.createRadialGradient(SX(B.S), SY(B.S) - 8, 2, SX(B.S), SY(B.S) - 8, 40 * (1.6 - phaseT)); gl.addColorStop(0, 'rgba(255,220,140,.6)'); gl.addColorStop(1, 'rgba(255,220,140,0)'); X.q.fillStyle = gl; X.q.fillRect(0, 0, X.W, X.H); }
          X.q.restore(); X.drawParts(dt);
          banT = Math.max(0, banT - dt);
          X.hudFS = () => ({ l: `${lv + 1}/${LEVELS.length}판 · ${LEVELS[lv].who}`, r: `차례 ${st.t}/${par} · 들킴 ${X.miss}`, p: (lv + (phase === 'clear' ? 1 : 0)) / LEVELS.length });
          if (!X.FS && !X.RDY && lv === 0 && st.t === 0 && phase === 'play') { X.q.fillStyle = 'rgba(255,240,210,.92)'; X.q.font = '700 6.5px sans-serif'; X.q.textAlign = 'center'; X.q.fillText('반짝이는 칸을 눌러 이동 · 주황 칸은 등불 빛', X.W / 2, 9); X.q.textAlign = 'left'; }
          if (X.FS && lv === 0 && st.t === 0 && phase === 'play' && banT <= 0) { X.q.fillStyle = 'rgba(255,240,210,.92)'; X.q.font = '700 6.5px sans-serif'; X.q.textAlign = 'center'; X.q.fillText('반짝이는 칸을 눌러 이동 · 주황 칸은 등불 빛', X.W / 2, X.H - 4); X.q.textAlign = 'left'; }
          if (banT > 0 && phase === 'play' && !X.RDY && X.cdT <= 0) { const a4 = Math.min(1, banT * 2), by = X.H / 2 - 12; X.q.globalAlpha = a4; X.rrW(X.W / 2 - 52, by, 104, 24, 5); X.q.fillStyle = 'rgba(20,16,26,.88)'; X.q.fill(); X.q.strokeStyle = 'rgba(226,182,92,.8)'; X.q.lineWidth = 1; X.q.stroke(); X.q.textAlign = 'center'; X.q.fillStyle = '#ffe2a8'; X.q.font = '700 7px sans-serif'; X.q.fillText(`${lv + 1}/${LEVELS.length}판`, X.W / 2, by + 9); X.q.fillStyle = '#fff4e0'; X.q.font = '700 8px sans-serif'; { const wn = LEVELS[lv].who, cc = wn.charCodeAt(wn.length - 1) - 0xAC00; X.q.fillText(`${wn}${cc >= 0 && cc % 28 ? '을' : '를'} 데려와요`, X.W / 2, by + 19); } X.q.textAlign = 'left'; X.q.globalAlpha = 1; }
        });
  };
})();

/* ── 놀이 정보 (공통 파일이 이것을 읽어 씀: 앨범 이름·태그·썸네일, 명예의 전당, 순위, 음악·효과음, 가로 화면) ──
   name: 이름(명예의 전당·관리자)  alias: 이야기 제목이 없을 때 앨범 이름  rank: 순위 서버 이름(영문자만, 기본=놀이 이름, 0이면 순위 없음)
   kind: '점수'(높을수록 위, 기본) / '시간'(빠를수록 위)  land: 가로 큰 화면  side: 큰 화면 양옆 버튼 안내  music·sfx: 시작할 때 음악·효과음
   thumb: 앨범 그림(bg/<thumb>.png)  screen·t: 앨범 태그·걸리는 시간  order: 명예의 전당 순서  fame: 명예의 전당 줄을 직접 줄 때
   새 순위 놀이는 순위 서버(Apps Script)의 점수게임_·최소초·최대점에도 총괄 창이 한 줄 넣어야 기록이 올라가요. */
(window.PAUL_MINI_META = window.PAUL_MINI_META || {}).sneak = {"name": "경비병 몰래", "alias": "한 칸씩 보드판", "land": 1, "side": 1, "music": "sneak", "screen": "가로 화면", "t": "약 3분", "order": 21};
