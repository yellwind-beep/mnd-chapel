/* 바오로의 길 큰 화면 놀이 'dash' — story.js 에서 옮겨 옴(동작 같음). 이 파일만 고치면 된다(작업 창: game/dash 브랜치).
   X: story.js 큰 화면 놀이 틀이 넘기는 살아 있는 값(X.miss, X.FS, X.loopW …). 읽고 쓰면 story.js 의 그 변수를 바로 읽고 쓴다. */
(function () {
  window.PaulBig = window.PaulBig || {};
  window.PaulBig.dash = (X) => {
        /* 리스트라: 쿠키런식 옆으로 달리기 — 누르면 점프(두 번 누르면 이단 점프), 꾹 누르거나 ▼ 로 숙이기.
           항아리·구경꾼은 뛰어넘고, 황소는 이단 점프, 화환 줄은 숙여서 지나간다. 숨(체력)은 줄어들고 물병으로 채운다. 빛 3개마다 성령의 바람(잠깐 질주·무적). */
        /* 세 단계: 쉬움·보통·어려움 — 시작 화면에서 고른다. 단계마다 순위가 따로(dashe·dash·dashh). 보통은 처음 만든 그대로(화면 설명은 '조금 빠르게 · 황소 가끔'). */
        const DLV = [
          { k: 'dashe', nm: '쉬움', d: '천천히 · 장애물 적게', goal: 3200, sp0: 1.8, spMin: 1.0, v0: 76, vAdd: 24, hb: .08, inv: 1.5, drain: .009, hx: 1, pools: [['jar', 'jar', 'garland'], ['jar', 'cart', 'garland', 'man'], ['jar', 'cart', 'man', 'garland', 'ox']] },
          { k: 'dash', nm: '보통', d: '조금 빠르게 · 황소 가끔', goal: 4600, sp0: 1.45, spMin: .75, v0: 84, vAdd: 34, hb: .14, inv: 1.1, drain: .013, hx: 3, pools: [['jar', 'jar', 'cart', 'garland'], ['jar', 'cart', 'man', 'garland', 'ox'], ['cart', 'man', 'ox', 'garland', 'jar', 'ox']] },
          { k: 'dashh', nm: '어려움', d: '빠르게 · 황소 자주', goal: 5400, sp0: 1.25, spMin: .62, v0: 96, vAdd: 44, hb: .18, inv: .9, drain: .016, hx: 3, pools: [['jar', 'cart', 'man', 'garland'], ['cart', 'man', 'ox', 'garland', 'ox'], ['man', 'ox', 'garland', 'ox', 'cart', 'man']] }];
        let LV = DLV[1]; try { const sv = localStorage.getItem('paul-dash-lv'); if (sv != null && DLV[+sv]) LV = DLV[+sv]; } catch (e) {}
        const pickLv = (i) => { LV = DLV[i]; GOAL = LV.goal; try { localStorage.setItem('paul-dash-lv', String(i)); } catch (e) {} X.RK = X.mkRank(LV.k, () => X.miss, () => X.ctrl); X.rankBox = X.RK.box; X.rankLater = X.RK.later; };
        window.__dashLv = (i) => pickLv(i);
        X.lvPick = { list: DLV, cur: () => DLV.indexOf(LV), pick: pickLv, boxes: [] };
        const GY = 100, PX = 54; let GOAL = LV.goal; let sec = 0, dist = 0, vy = 0, py = GY, air = 0, jumps = 0, slide = 0, holdSlide = false, breath = 1, lights = 0, chain = 0, wind = 0, inv = 0, spawn = 1.4, lastK = '', hurt = 0;
        const obs = [], items = [], dust = [];
        X.meF.x = X.meF.tx = PX; X.meF.y = GY; const pa = Object.assign({ x: 22, y: GY, tx: 23, dir: 1 }, X.PAUL), ba = Object.assign({ x: 34, y: GY, tx: 35, dir: 1 }, X.BARN);
        const KINDS = { jar: { w: 9, h: 11, how: 'jump' }, cart: { w: 20, h: 13, how: 'jump' }, man: { w: 10, h: 22, how: 'jump2' }, ox: { w: 24, h: 20, how: 'jump2' }, garland: { w: 26, h: 0, how: 'slide' } };
        const jump = () => { if (X.over) return; if (!air) { vy = -205; air = 1; jumps = 1; X.tone(520, .07, 'square', .03); X.buzz(5); for (let i = 0; i < 5; i++) dust.push({ x: PX - 4 + i * 2, y: GY, vx: -20 - Math.random() * 30, vy: -10 - Math.random() * 20, l: .35 }); }
          else if (jumps < 2) { vy = -185; jumps = 2; X.tone(700, .07, 'square', .03); X.burst(PX, py - 10, '#f4ecdd', 6); } };
        X.up = (d) => { if (d < 0) jump(); else { slide = .55; if (air) vy = Math.max(vy, 160); } };
        const jb = X.mkBtn('▲ 점프 · 두 번', jump); const sb = X.mkBtn('▼ 숙이기 · 꾹', () => { holdSlide = true; slide = .3; if (air) vy = Math.max(vy, 160); }, () => { holdSlide = false; });
        let pDown = null; X.cv.addEventListener('pointerdown', (e) => { pDown = { y: X.lp(e).y, t: performance.now() }; }); X.cv.addEventListener('pointerup', (e) => { if (!pDown) return; const d = X.lp(e).y - pDown.y; if (d > 8) X.up(1); else jump(); pDown = null; });
        X.hud.innerHTML = '<span>누르면 점프 · ▼ 숙이기</span><span>빛 <b>0</b> · 부딪힘 <b>0</b></span>';
        const hudUp = () => { X.hud.innerHTML = `<span>${wind > 0 ? '<b style="color:#bfe6ff">성령의 바람!</b>' : '누르면 점프 · ▼ 숙이기'}</span><span>빛 <b>${lights}</b> · 부딪힘 <b>${X.miss}</b></span>`; };
        window.__runner = () => ({ py, air, slide, obs: obs.filter((o) => !o.hit && o.x > PX - 12).map((o) => ({ dx: o.x - PX, how: KINDS[o.k].how })), over: X.over });
        const spawnSet = () => { const pool = LV.pools[dist < GOAL * .3 ? 0 : dist < GOAL * .62 ? 1 : 2];
          let k = pool[Math.floor(Math.random() * pool.length)]; if (k === lastK && Math.random() < .6) k = pool[(pool.indexOf(k) + 1) % pool.length]; lastK = k; obs.push({ x: X.W + 20, k, hit: 0, ph: Math.random() * 6 });
          // 빛 줄: 장애물 위 아치 또는 땅 위 일렬
          const arc = KINDS[k].how !== 'slide'; for (let i = 0; i < 5; i++) items.push({ x: X.W + 20 + (i - 2) * 11, y: arc ? GY - 18 - Math.sin(i / 4 * Math.PI) * (k === 'ox' || k === 'man' ? 40 : 26) : GY - 6, t: 'light' });
          if (breath < (LV.hb < .1 ? .75 : .65) && Math.random() < (LV.hb < .1 ? .85 : .7)) items.push({ x: X.W + 70, y: GY - 10, t: 'water' }); if (Math.random() < .12) items.push({ x: X.W + 95, y: GY - 34, t: 'wind' });
          spawn = Math.max(LV.spMin, LV.sp0 - X.T * .02) + Math.random() * .5; };
        const WHY = (k) => k === 'ox' ? '황소는 두 번 점프!' : k === 'man' ? '구경꾼은 두 번 점프!' : k === 'garland' ? '화환 줄은 ▼ 숙이기!' : '한 번 점프로 넘어요';
        const hit = (o) => { if (inv > 0 || wind > 0) { o.hit = 2; X.burst(o.x, GY - 10, '#bfe6ff', 10); X.sfx.ok(); return; } o.hit = 1; X.miss++; hurt = LV.hb < .1 ? .45 : .6; inv = LV.inv; breath = Math.max(0, breath - LV.hb); X.shk = 1; X.buzz(40); X.sfx.no(); chain = 0; X.pop(['아야!', '비켜 주세요!', '잠깐만요!', '조심!'][X.miss % 4], 'ms', PX / X.W * 100, 30); X.pop(WHY(o.k), 'pf', 50, 44); hudUp(); };
        /* 처음 보는 장애물은 다가올 때 넘는 법을 한 번 알려 준다(종류마다 한 번) */
        const seen = {}; const CUE = (k) => (KINDS[k].how === 'jump' ? 'jump' : k);
        const cueTxt = { jump: '▲ 한 번 점프로 넘어요', man: '구경꾼 · 두 번 점프!', ox: '황소 · 두 번 점프!', garland: '화환 줄 · ▼ 숙여서!' };
        X.loopW((dt, tt) => {
          X.T += dt; inv = Math.max(0, inv - dt); hurt = Math.max(0, hurt - dt); const wOn = wind > 0; wind = Math.max(0, wind - dt); if (wOn && wind <= 0) hudUp(); if (!holdSlide) slide = Math.max(0, slide - dt);
          if (!X.over) breath = Math.max(0, breath - dt * LV.drain);
          const tired = breath <= 0, base = LV.v0 + Math.min(LV.vAdd, X.T * 1.1), sp = X.over ? 0 : wind > 0 ? base * 1.6 : tired ? base * .55 : base * (hurt > 0 ? .7 : 1); dist += sp * dt;
          // 물리
          vy += 620 * dt; py += vy * dt; if (py >= GY) { if (air && vy > 60) for (let i = 0; i < 4; i++) dust.push({ x: PX - 3 + i * 2, y: GY, vx: -30 + Math.random() * 20, vy: -15, l: .3 }); py = GY; vy = 0; air = 0; jumps = 0; }
          if (!X.over) { spawn -= dt; if (spawn <= 0 && dist < GOAL - 260) spawnSet(); }
          { const ns = dist >= GOAL * .62 ? 2 : dist >= GOAL * .3 ? 1 : 0; if (ns > sec) { sec = ns; X.pop(['', '2구간 · 광장의 군중', '3구간 · 성문 앞 제단으로'][ns], 'pf', 50, 22); X.tone(660, .1); X.tone(880, .14, 'triangle', .05, .1); } }
          X.q.save(); if (X.shk > 0) { X.q.translate((Math.random() - .5) * X.shk * 3, 0); X.shk = Math.max(0, X.shk - dt * 3); }
          X.bgDraw(dist * .35); X.P('rgba(30,18,8,.16)', 0, 0, X.W, X.H); const sky = X.q.createLinearGradient(0, 0, 0, X.H); sky.addColorStop(0, 'rgba(255,200,120,.10)'); sky.addColorStop(1, 'rgba(60,30,10,.15)'); X.q.fillStyle = sky; X.q.fillRect(0, 0, X.W, X.H);
          // 뒤쪽 군중 실루엣(시차)
          for (let i = 0; i < 14; i++) { const x = ((i * 19 - dist * .6) % (X.W + 40) + X.W + 40) % (X.W + 40) - 20, hh = 12 + (i * 7) % 8; X.P('rgba(40,26,18,.55)', x, GY - 6 - hh, 9, hh); X.P('rgba(40,26,18,.55)', x + 2, GY - 10 - hh, 5, 5); if ((i + Math.floor(tt * 2)) % 5 === 0) X.P('rgba(40,26,18,.55)', x + 8, GY - 8 - hh - 4, 2, 6); }
          // 돌길
          X.q.fillStyle = '#7a6550'; X.q.fillRect(0, GY, X.W, X.H - GY); { const o = dist % 10; for (let r = 0; r < 4; r++) { const yy = GY + .8 + r * 3, sh = (r % 2) * 5; for (let x = -o - sh - 10; x < X.W + 10; x += 10) { X.q.fillStyle = (Math.floor((x + dist) / 10) + r) % 3 ? '#8e7860' : '#857058'; X.q.fillRect(x + .4, yy, 9.2, 2.4); X.q.fillStyle = 'rgba(255,240,210,.12)'; X.q.fillRect(x + .4, yy, 9.2, .5); } } } X.q.fillStyle = '#3e3022'; X.q.fillRect(0, GY, X.W, .8);
          if (wind > 0) for (let i = 0; i < 10; i++) { const y = 20 + (i * 13) % 80, x = ((i * 37 - tt * 420) % X.W + X.W) % X.W; X.P('rgba(191,230,255,.5)', x, y, 16, 1); }
          // 장애물
          for (const o of obs) { o.x -= sp * dt; const K = KINDS[o.k], x = Math.round(o.x);
            if (!X.over && !o.cue && o.x < X.W - 6) { o.cue = 1; const c = CUE(o.k); if (!seen[c] && !(wind > 0)) { seen[c] = 1; X.pop(cueTxt[c], 'gd', Math.min(80, o.x / X.W * 100), 26); } }
            if (o.k === 'jar') { X.P('#3a2414', x - 5, GY - 11, 10, 11); X.P('#b8683a', x - 4, GY - 10, 8, 9); X.P('#d8884a', x - 3, GY - 9, 2, 6); X.P('#8a4a24', x - 3, GY - 12, 6, 2); }
            else if (o.k === 'cart') { X.P('#3a2414', x - 10, GY - 13, 20, 9); X.P('#8a5a32', x - 9, GY - 12, 18, 7); X.P('#c9a14e', x - 8, GY - 15, 5, 3); X.P('#e8584a', x - 2, GY - 15, 4, 3); X.P('#e2b65c', x + 3, GY - 16, 5, 4); for (const wx of [-6, 6]) { X.P('#2a1a10', x + wx - 3, GY - 6, 6, 6); X.P('#6a4a2a', x + wx - 2, GY - 5, 4, 4); } }
            else if (o.k === 'man') X.fig({ x: o.x, y: GY, tx: o.x - 1, dir: -1, c: ['#7a3a2a', '#3a5a7a', '#6a6a2a'][Math.floor(o.ph) % 3], hair: '#3a2a1a', walk: 1 }, tt);
            else if (o.k === 'ox') { const bob = Math.round(Math.sin(tt * 10 + o.ph)); X.P('#2a1a10', x - 13, GY - 19 + bob, 26, 13); X.P('#5a3a22', x - 12, GY - 18 + bob, 24, 11); X.P('#6a4a2a', x - 12, GY - 18 + bob, 24, 3); X.P('#5a3a22', x - 17, GY - 21 + bob, 7, 8); X.P('#e8e0cc', x - 18, GY - 24 + bob, 2, 4); X.P('#e8e0cc', x - 12, GY - 24 + bob, 2, 4); X.P('#e2b65c', x - 16, GY - 14 + bob, 6, 2); for (const lx of [-9, -4, 5, 10]) X.P('#3a2a1a', x + lx, GY - 7, 2, 7); X.P('#f4a8b8', x - 6, GY - 20 + bob, 3, 2); X.P('#f8e080', x - 2, GY - 21 + bob, 3, 2); }
            else if (o.k === 'garland') { X.P('#4a3020', x - 14, GY - 40, 2, 40); X.P('#4a3020', x + 12, GY - 40, 2, 40); for (let i = 0; i < 13; i++) { const gx = x - 12 + i * 2, gy = GY - 30 + Math.round(Math.sin(i / 12 * Math.PI) * 6); X.P(['#e8584a', '#f8e080', '#f4a8b8', '#7ac86a'][i % 4], gx, gy, 2, 3); } }
            if (!o.hit && !X.over) { const ox = Math.abs(o.x - PX) < (K.w / 2 + LV.hx);
              if (ox) { const top = slide > 0 ? GY - 9 : py - 18; if (K.how === 'slide') { if (slide <= 0 && py > GY - 22) hit(o); } else if (py > GY - K.h - 1) hit(o); }
              if (!o.hit && o.x < PX - K.w / 2 - 3 && !o.ok) { o.ok = 1; } } }
          for (let i = obs.length - 1; i >= 0; i--) if (obs[i].x < -30) obs.splice(i, 1);
          // 수집물
          for (const it of items) { it.x -= sp * dt; if (it.got) continue; if (wind > 0 && it.t === 'light' && it.x < PX + 70 && it.x > PX - 6) { const ty = (slide > 0 ? GY - 6 : py - 10); it.x += (PX - it.x) * Math.min(1, dt * 9); it.y += (ty - it.y) * Math.min(1, dt * 9); } /* 성령의 바람: 빛을 끌어당겨 다 먹을 수 있게 */ const yy = it.y + (it.t === 'light' && wind <= 0 ? Math.sin(tt * 6 + it.x * .1) : 0);
            if (it.t === 'light') { X.P('rgba(255,226,168,.35)', it.x - 3, yy - 3, 7, 7); X.P('#ffe2a8', it.x - 2, yy - 2, 5, 5); X.P('#ffffff', it.x - 1, yy - 1, 2, 2); }
            else if (it.t === 'water') { X.P('#2a1a10', it.x - 4, yy - 7, 8, 10); X.P('#7ab8d8', it.x - 3, yy - 6, 6, 8); X.P('#d8f0ff', it.x - 2, yy - 5, 2, 4); X.P('#8a6a3a', it.x - 2, yy - 9, 4, 2); }
            else { X.P('rgba(191,230,255,.4)', it.x - 6, yy - 6, 13, 13); X.P('#bfe6ff', it.x - 4, yy - 1, 9, 2); X.P('#bfe6ff', it.x - 2, yy - 4, 7, 2); X.P('#ffffff', it.x, yy + 2, 6, 2); }
            const ry = slide > 0 ? GY - 6 : py - 10; if (Math.abs(it.x - PX) < 8 && Math.abs(yy - ry) < (slide > 0 ? 9 : 16)) { it.got = 1;
              if (it.t === 'light') { lights++; chain++; X.tone(880 + Math.min(8, chain) * 40, .05, 'triangle', .03); X.burst(it.x, yy, '#ffe2a8', 3); if (lights % 15 === 0) { wind = 3; X.pop('성령의 바람!', 'pf', 50, 24); X.tone(660, .1); X.tone(990, .2, 'triangle', .05, .1); } }
              else if (it.t === 'water') { breath = Math.min(1, breath + .4); X.pop('숨 돌리기', 'gd', PX / X.W * 100, 34); X.sfx.ok(); }
              else { wind = 3; X.pop('성령의 바람!', 'pf', 50, 24); X.tone(660, .1); X.tone(990, .2, 'triangle', .05, .1); }
              hudUp(); } }
          for (let i = items.length - 1; i >= 0; i--) if (items[i].x < -20 || items[i].got) items.splice(i, 1);
          // 먼지
          if (!air && !X.over && Math.random() < dt * 14) dust.push({ x: PX - 5, y: GY, vx: -30 - Math.random() * 20, vy: -8 - Math.random() * 10, l: .3 });
          for (const d of dust) { d.l -= dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.l > 0) X.P(`rgba(200,170,130,${d.l * 2})`, d.x, d.y, 2, 2); } for (let i = dust.length - 1; i >= 0; i--) if (dust[i].l <= 0) dust.splice(i, 1);
          // 바오로·바르나바가 뒤따라 달린다
          pa.y = GY; ba.y = GY; pa.x = 18 + Math.sin(tt * 3) * 2; ba.x = 32 + Math.cos(tt * 2.6) * 2; pa.tx = pa.x + 1; ba.tx = ba.x + 1; X.fig(pa, tt * 2); X.fig(ba, tt * 2);
          // 주인공
          X.meF.y = slide > 0 ? GY : py; X.meF.pose = slide > 0 ? 'kneel' : null; X.meF.tx = X.meF.x + (X.over ? 0 : 1); X.meF.walk = !air && !X.over;
          if (!(inv > 0 && Math.floor(tt * 16) % 2) || wind > 0) { if (wind > 0) { X.q.save(); for (const [dx, al] of [[-14, .18], [-7, .32]]) { X.q.globalAlpha = al; X.q.translate(dx, 0); X.fig(X.meF, tt * 2); X.q.translate(-dx, 0); } X.q.restore(); const g6 = X.q.createRadialGradient(PX, X.meF.y - 12, 2, PX, X.meF.y - 12, 20); g6.addColorStop(0, 'rgba(191,230,255,.35)'); g6.addColorStop(1, 'rgba(191,230,255,0)'); X.q.fillStyle = g6; X.q.fillRect(PX - 20, X.meF.y - 32, 40, 40); } X.fig(X.meF, tt * 2); }
          // 끝: 성문 앞 제단
          if (dist > GOAL - 240) { const ax = X.W - (dist - (GOAL - 240)) * .9; X.P('#5a4a3a', ax - 1, GY - 15, 20, 15); X.P('#8a7a6a', ax, GY - 14, 18, 14); X.P('#b8a88e', ax - 2, GY - 16, 22, 3); X.P('#f7a24a', ax + 6, GY - 22, 6, 6); X.P('#fff1b0', ax + 8, GY - 25 + Math.sin(tt * 12), 2, 3);
            if (!X.over && ax < PX + 16) { X.pop('제단 앞에 닿았어요!', 'pf', 50, 22); { const pts = Math.max(10, 1000 + lights * 15 - X.miss * 80 + Math.round(breath * 200)); X.pop(`${pts}점`, 'gd', 50, 34); X.rankLater(X.playT, X.miss, pts); } X.end(['한 번도 부딪히지 않고 제단 앞에 닿았어요! 칼이 들리기 직전이에요.', '몇 번 부딪혔지만 제단 앞에 닿았어요.', '여러 번 부딪혔지만 끝내 제단 앞에 닿았어요.']); } }
          // 위쪽: 숨 막대 + 진행
          X.hudFS = () => ({ b: breath, l: wind > 0 ? '성령의 바람!' : ['1구간 · 시장 골목', '2구간 · 광장', '3구간 · 성문 앞'][sec], r: `빛 ${lights} · 부딪힘 ${X.miss}`, p: dist / GOAL });
          if (!X.FS) { X.P('rgba(10,20,30,.7)', 8, 5, 70, 6); X.P(breath < .25 ? '#e48a6a' : '#7ab8d8', 9, 6, 68 * breath, 4); X.q.fillStyle = '#e8f4ff'; X.q.font = '700 6px sans-serif'; X.q.fillText('숨', 80, 10.5);
          X.P('rgba(10,20,30,.7)', 96, 6, X.W - 104, 4); X.P('#e2b65c', 97, 7, (X.W - 106) * Math.min(1, dist / GOAL), 2); X.P('#f7a24a', X.W - 10, 5, 3, 6); }
          if (tired && !X.over && Math.floor(tt * 3) % 2) { X.q.fillStyle = '#ffe2a8'; X.q.font = '700 8px sans-serif'; X.q.textAlign = 'center'; X.q.fillText('숨이 차요… 물병을 찾으세요', X.W / 2, 30); X.q.textAlign = 'left'; }
          X.q.restore(); X.drawParts(dt);
        });
  };
})();

/* ── 놀이 정보 (공통 파일이 이것을 읽어 씀: 앨범 이름·태그·썸네일, 명예의 전당, 순위, 음악·효과음, 가로 화면) ──
   name: 이름(명예의 전당·관리자)  alias: 이야기 제목이 없을 때 앨범 이름  rank: 순위 서버 이름(영문자만, 기본=놀이 이름, 0이면 순위 없음)
   kind: '점수'(높을수록 위, 기본) / '시간'(빠를수록 위)  land: 가로 큰 화면  side: 큰 화면 양옆 버튼 안내  music·sfx: 시작할 때 음악·효과음
   thumb: 앨범 그림(bg/<thumb>.png)  screen·t: 앨범 태그·걸리는 시간  order: 명예의 전당 순서  fame: 명예의 전당 줄을 직접 줄 때
   새 순위 놀이는 순위 서버(Apps Script)의 점수게임_·최소초·최대점에도 총괄 창이 한 줄 넣어야 기록이 올라가요. */
(window.PAUL_MINI_META = window.PAUL_MINI_META || {}).dash = {"name": "군중 달리기 · 보통", "alias": "점프·숙이기 달리기", "fame": [["dashe", "군중 달리기 · 쉬움"], ["dash", "군중 달리기 · 보통"], ["dashh", "군중 달리기 · 어려움"]], "land": 1, "side": 1, "music": "run", "sfx": "crowd", "thumb": "city_hd", "screen": "가로 화면", "t": "약 40초", "order": 1};
