/* 바오로의 길 새 놀이 — 이 파일만 고치면 된다(작업 창: game/lights 브랜치). 공통 도구는 _kit.js(PaulKit). */
(function () {
  const M = window.PaulMinis; const { kit, R, RI, pick, shuf, img } = window.PaulKit;
  /* 14. 안티오키아 — 빛을 전하라 (사도 13,47): 붐샤인(Boomshine)식 '빛의 연쇄'.
     밤하늘에 꺼진 등잔들이 떠다닌다. 화면을 누르면 빛이 번지고, 빛에 닿은 등잔이 켜져 또 옆으로 빛을 전한다.
     4단계(안티오키아 골목 → 키프로스 항구 → 페르게 길 → 땅 끝까지), 3단계부터 바오로·바르나바 두 번 누르기, 큰 등잔은 빛이 멀리.
     작은 놀이 틀 안에서 화면 전체를 덮는 자기 캔버스를 열어 그린다(세로·가로 모두, 휴대폰 해상도 그대로) — 공통 파일은 바꾸지 않는다.
     시험 고리: window.__lights (상태 보기), window.__play.win() */
  const STAGES = [
    { name: '안티오키아 골목', n: 14, need: 6, taps: 1, big: 0, m: 1.5, hint: '등잔이 많이 모인 곳을 눌러 보세요. 켜진 등잔은 옆 등잔에 빛을 전해요.' },
    { name: '키프로스 항구', n: 20, need: 9, taps: 1, big: 1, m: 1.5, hint: '금테 두른 큰 등잔은 빛이 더 멀리 퍼져요.' },
    { name: '페르게 길', n: 26, need: 16, taps: 2, big: 2, m: 1.4, hint: '이제 바르나바와 함께 — 두 번 누를 수 있어요.' },
    { name: '땅 끝까지', n: 34, need: 20, taps: 2, big: 3, m: 1.3, hint: '마지막 길이에요. 빛이 땅 끝까지 닿게 하세요.' }
  ];
  const PENTA = [0, 2, 4, 7, 9];
  M.lights = (A) => { const K = kit(A), { W, H, P, q } = A;
    /* ── 작은 화면: 미리보기 그림 + 시작 ── */
    const pv = Array.from({ length: 16 }, () => ({ x: R(10, W - 10), y: R(22, H - 14), vx: R(-6, 6), vy: R(-4, 4), ph: R(0, 6) }));
    let opened = false, closed = false;
    K.run((dt, t) => { P('#090c22', 0, 0, W, H); const g = q.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1030'); g.addColorStop(1, '#2a1a24'); q.fillStyle = g; q.fillRect(0, 0, W, H);
      for (const l of pv) { l.x += l.vx * dt; l.y += l.vy * dt; if (l.x < 6 || l.x > W - 6) l.vx *= -1; if (l.y < 20 || l.y > H - 8) l.vy *= -1; const on = ((t * .6 + l.ph) % 4) < 1.4; if (on) { const rg = q.createRadialGradient(l.x, l.y, 0, l.x, l.y, 10); rg.addColorStop(0, 'rgba(255,220,140,.55)'); rg.addColorStop(1, 'rgba(255,220,140,0)'); q.fillStyle = rg; q.fillRect(l.x - 10, l.y - 10, 20, 20); } P(on ? '#ffe9a8' : '#7a4a2a', l.x - 1, l.y - 1, 2, 2); }
      K.txt('빛을 전하라', W / 2, 40, 13, '#ffe2a8'); K.txt(opened ? '큰 화면에서 진행 중…' : '눌러서 큰 화면으로 시작 ▶', W / 2, 62, 8.5, '#fff4e0');
      A.hud.innerHTML = '<span>4단계 · 빛의 연쇄</span><span>세로·가로 모두</span>'; });
    const startBtn = K.btn('▶ 큰 화면으로 시작', () => open()); startBtn.classList.add('wide1'); startBtn.setAttribute('aria-label', '빛을 전하라 큰 화면으로 시작');
    K.tap(() => open());
    const finishAll = (sc) => { if (closed) return; closed = true; if (A.score) A.score(Math.max(0, totalLit * 10 - misses * 50)); teardown(); window.__mgMusic = ''; setTimeout(() => A.finish(sc, true, sc >= 1 ? '땅 끝까지 빛을 전했어요. 민족들의 빛이 되라는 말씀처럼요.' : sc >= .7 ? '등잔에서 등잔으로, 빛이 멀리 퍼졌어요.' : '빛을 전하는 일은 한 등잔부터 시작돼요.'), 60); };
    window.__play.win = () => { window.__lastMiss = 0; finishAll(1); };

    /* ── 큰 화면 ── */
    let CMP = false, root = null, cv = null, c = null, raf = 0, dpr = 1, w = 0, h = 0, u = 1, top = 0, bot = 0, safeT = 0;
    let si = 0, phase = 'intro', phT = 0, taps = 0, lamps = [], blooms = [], links = [], sparks = [], floats = [], lit = 0, need = 0, chainN = 0, lastTone = 0, misses = 0, tries = 0, totalLit = 0, totalN = 0, stageRes = [], hidden = false, resume = 0, flash = 0, stars = [], winCity = [], scene = null, best = 0;
    try { best = +localStorage.getItem('paul-lights-best') || 0; } catch (e) {}
    const teardown = () => { cancelAnimationFrame(raf); raf = 0; document.removeEventListener('visibilitychange', onVis); window.removeEventListener('resize', onResize); if (root && root.parentNode) root.parentNode.removeChild(root); root = null; };
    const onVis = () => { if (document.hidden) hidden = true; else if (hidden) { hidden = false; resume = 1.2; } };
    const measure = () => { const ow = w, otop = top, obot = bot; dpr = Math.min(3, window.devicePixelRatio || 1); w = root.clientWidth || innerWidth; h = root.clientHeight || innerHeight; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px';
      safeT = parseFloat(getComputedStyle(root).paddingTop) || 0; CMP = h < 520; top = safeT + (CMP ? 70 : 100); bot = h - Math.max(CMP ? 48 : 64, h * .12); u = Math.sqrt(w * (bot - top)) / 14;
      if (ow) for (const l of lamps) { l.x *= w / ow; l.y = top + (l.y - otop) * (bot - top) / Math.max(1, obot - otop); }
      stars = Array.from({ length: Math.round(w * h / 2600) }, () => ({ x: Math.random() * w, y: Math.random() * h * .8, r: Math.random() * 1.1 + .3, p: Math.random() * 6 }));
      winCity = []; let x = -10; while (x < w + 10) { const bw = R(26, 64), bh = R(.05, .12) * h + (Math.random() < .2 ? h * .06 : 0), dome = Math.random() < .28; const wins = []; for (let yy = 10; yy < bh - 8; yy += 13) for (let xx = 6; xx < bw - 8; xx += 11) if (Math.random() < .55) wins.push({ x: xx, y: yy, k: Math.random() }); winCity.push({ x, bw, bh, dome, wins }); x += bw + R(-4, 6); } };
    /* 단계마다 다른 땅 그림(그림만 다르고 놀이는 같음): 0 안티오키아 골목(성) · 1 키프로스 항구(바다·배·등대) · 2 페르게 길(언덕·사이프러스·외딴집) · 3 땅 끝까지(둥근 땅·새벽) */
    const lights0 = (n) => Array.from({ length: n }, () => Math.random());
    const buildScene = () => { const k = si, sc = { k, items: [] };
      if (k === 1) { const sea = h * .91; sc.sea = sea; let x = -10; while (x < w * .42) { const bw = R(22, 44), bh = R(.04, .08) * h; const wins = []; for (let yy = 8; yy < bh - 6; yy += 12) for (let xx = 5; xx < bw - 7; xx += 10) if (Math.random() < .55) wins.push({ x: xx, y: yy, k: Math.random() }); sc.items.push({ t: 'house', x, bw, bh, base: sea, wins }); x += bw + R(-3, 4); }
        sc.items.push({ t: 'ship', x: w * .58, s: Math.max(.8, h / 800), k: [Math.random(), Math.random()] }); sc.items.push({ t: 'ship', x: w * .8, s: Math.max(.6, h / 1100), k: [Math.random()] }); sc.items.push({ t: 'tower', x: w - Math.max(18, w * .05), base: sea, hh: h * .14 }); sc.waves = Array.from({ length: Math.round(w / 14) }, () => ({ x: Math.random() * w, y: sea + 4 + Math.random() * (h - sea - 6), l: R(6, 16), p: R(0, 6) })); }
      else if (k === 2) { sc.hills = [0, 1].map((j) => ({ y: h * (j ? .935 : .875), a: h * (j ? .02 : .035), f: R(1.2, 2.2) * (j ? 1.6 : 1), p: R(0, 6), col: j ? '#090914' : '#11112a' }));
        const hy = (H0, x) => H0.y - H0.a * Math.sin(x / w * Math.PI * H0.f + H0.p); sc.hy = hy;
        for (let n = Math.round(w / 34), i = 0; i < n; i++) { const x = R(0, w); sc.items.push({ t: 'tree', x, y: hy(sc.hills[0], x) + 2, hh: R(.035, .07) * h }); }
        for (let i = 0; i < 6; i++) { const x = (i + .5) / 6 * w + R(-14, 14); sc.items.push({ t: 'hut', x, y: hy(sc.hills[i % 2], x) + 3, bw: R(16, 26), k: Math.random() }); } }
      else if (k === 3) { sc.R = w * 1.6 + h * .5; sc.cy = h * .93 + sc.R; for (let i = 0; i < 7; i++) { const a = (i - 3) / 3 * Math.min(.9, w / sc.R * .55); sc.items.push({ t: 'town', a, n: RI(2, 4), k: lights0(4) }); } }
      else { sc.items = winCity; }
      scene = sc; };
    const onResize = () => { if (root) { measure(); buildScene(); } };
    const open = () => { if (opened || closed) return; opened = true; A.tone(660, .05, 'square', .02);
      root = document.createElement('div'); root.className = 'paul-lights-fs'; root.setAttribute('role', 'application'); root.setAttribute('aria-label', '빛을 전하라 — 꺼진 등잔이 모인 곳을 눌러 빛을 전하세요');
      root.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#070a1c;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overscroll-behavior:none;padding-top:env(safe-area-inset-top);box-sizing:border-box;';
      cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;left:0;top:0;display:block;'; root.appendChild(cv); document.body.appendChild(root); c = cv.getContext('2d');
      measure(); document.addEventListener('visibilitychange', onVis); window.addEventListener('resize', onResize);
      cv.addEventListener('pointerdown', onDown); window.__mgMusic = 'reflect'; setStage(0); let last = performance.now();
      const frame = (now) => { if (!root) return; const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (!A.cv.isConnected || !document.querySelector('#ovl.show')) { teardown(); return; }
        if (!hidden) { if (resume > 0) resume -= dt; else step(dt); draw(now / 1000); }
        raf = requestAnimationFrame(frame); };
      raf = requestAnimationFrame(frame); };

    const setStage = (i, retry) => { si = i; buildScene(); const S = STAGES[i]; need = retry ? Math.max(Math.ceil(S.need * .7), need - 1) : S.need; taps = S.taps; phase = 'intro'; phT = 0; blooms = []; links = []; sparks = []; floats = []; lit = 0; chainN = 0;
      lamps = []; const pad = u * .9; for (let k = 0; k < S.n; k++) { let x, y, ok = false; for (let tr = 0; tr < 30 && !ok; tr++) { x = R(pad, w - pad); y = R(top + pad, bot - pad); ok = lamps.every((o) => Math.hypot(o.x - x, o.y - y) > u * .9); } const a = R(0, Math.PI * 2), sp = R(.55, 1.05) * u; lamps.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, big: k < S.big, st: 0, ph: R(0, 6), t: 0, r: 0 }); } };
    /* 빛 반지름: 한 빛 안에 꺼진 등잔이 평균 m개쯤 들도록(화면 크기·방향과 상관없이 같은 난이도) */
    const bloomR = (big) => Math.sqrt(STAGES[si].m * w * (bot - top) / (Math.PI * STAGES[si].n)) * (big ? 1.55 : 1);
    const onDown = (e) => { e.preventDefault(); const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (resume > 0) return;
      if (phase === 'intro') { if (phT > .35) { phase = 'play'; phT = 0; A.tone(523, .06, 'triangle', .04); } return; }
      if (phase === 'result') { if (phT > .5) nextFromResult(); return; }
      if (phase === 'final') { if (phT > .8) finishAll(scoreOf()); return; }
      if (phase !== 'play' || taps <= 0) return;
      const S = STAGES[si], who = S.taps - taps; taps--; const yy = Math.max(top, Math.min(bot, y));
      const node = { x, y: yy, fixed: 1, who };
      blooms.push({ n: node, r: 0, R: bloomR(false) * 1.8, t: 0, hold: 1.7, gold: who === 0 ? 1 : 2 });
      A.tone(who === 0 ? 392 : 330, .25, 'sine', .06); A.tone(784, .3, 'triangle', .03, .05); A.buzz(15); flash = .25;
      for (let k = 0; k < 18; k++) { const a = Math.random() * 6.28, s = R(.8, 2.4) * u; sparks.push({ x, y: yy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: R(.4, .8) }); } };
    const ignite = (l, from) => { { const nw = performance.now(); if (nw - (ignite.t || 0) > 160) { ignite.t = nw; (window.PaulSFX && PaulSFX.play('ignite', .18)); } } l.st = 1; l.t = 0; lit++; chainN++; totalLit++;
      blooms.push({ n: l, r: 0, R: bloomR(l.big), t: 0, hold: l.big ? 1.6 : 1.25 });
      links.push({ a: from, b: l, t: 0 });
      const now = performance.now(); if (now - lastTone > 45) { lastTone = now; const k = chainN - 1, semi = PENTA[k % 5] + 12 * Math.min(2, Math.floor(k / 5)); A.tone(392 * Math.pow(2, semi / 12), .18, 'triangle', .035); }
      if (chainN % 5 === 0) { A.buzz(10); floats = floats.filter((f) => !f.big); floats.push({ x: w / 2, y: top + (bot - top) * .18, s: `연쇄 ${chainN}!`, t: 0, big: 1 }); }
      floats.push({ x: l.x, y: l.y - u * .5, s: '+1', t: 0 });
      for (let k = 0; k < (l.big ? 16 : 8); k++) { const a = Math.random() * 6.28, s = R(.5, 1.8) * u; sparks.push({ x: l.x, y: l.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: R(.35, .7) }); } };
    const scoreOf = () => misses <= 1 ? 1 : misses <= 3 ? .7 : .45;
    const nextFromResult = () => { const ok = stageRes[stageRes.length - 1].ok; if (!ok) { misses++; tries++; setStage(si, true); return; } tries = 0; if (si + 1 < STAGES.length) setStage(si + 1); else { phase = 'final'; phT = 0; window.__lastMiss = misses; try { if (totalLit > best) { localStorage.setItem('paul-lights-best', String(totalLit)); } } catch (e) {} A.tone(523, .2); A.tone(659, .2, 'triangle', .05, .12); A.tone(784, .35, 'triangle', .05, .24); A.tone(1046, .5, 'triangle', .05, .38); } };
    const step = (dt) => { phT += dt; if (flash > 0) flash -= dt;
      for (const l of lamps) { if (l.st === 0 || phase === 'intro') { l.x += l.vx * dt; l.y += l.vy * dt; const pad = u * .5; if (l.x < pad) { l.x = pad; l.vx = Math.abs(l.vx); } if (l.x > w - pad) { l.x = w - pad; l.vx = -Math.abs(l.vx); } if (l.y < top + pad) { l.y = top + pad; l.vy = Math.abs(l.vy); } if (l.y > bot - pad) { l.y = bot - pad; l.vy = -Math.abs(l.vy); } } else { l.vx *= .9; l.vy *= .9; l.x += l.vx * dt; l.y += l.vy * dt; l.t += dt; } }
      for (const b of blooms) { b.t += dt; const grow = .32, fade = .45; b.r = b.t < grow ? b.R * (1 - Math.pow(1 - b.t / grow, 3)) : b.t < grow + b.hold ? b.R : b.R * Math.max(0, 1 - (b.t - grow - b.hold) / fade); b.dead = b.t > grow + b.hold + fade; }
      if (phase === 'play') { for (const b of blooms) { if (b.dead || b.r <= 0) continue; for (const l of lamps) if (l.st === 0 && Math.hypot(l.x - b.n.x, l.y - b.n.y) < b.r + u * .22) ignite(l, b.n); } }
      blooms = blooms.filter((b) => !b.dead);
      for (const L of links) L.t += dt;
      for (const s of sparks) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= .94; s.vy *= .94; } sparks = sparks.filter((s) => s.t < s.life);
      for (const f of floats) f.t += dt; floats = floats.filter((f) => f.t < (f.big ? 1.2 : .7));
      if (phase === 'play' && taps <= 0 && blooms.length === 0 && phT > .4) { const S = STAGES[si]; totalN += S.n; stageRes.push({ ok: lit >= need, lit, n: S.n, need, all: lit >= S.n }); phase = 'result'; phT = 0;
        if (lit >= need) { A.tone(659, .15); A.tone(880, .25, 'triangle', .05, .1); A.buzz([20, 40, 20]); } else { A.tone(300, .2, 'sine', .05); A.tone(240, .3, 'sine', .05, .12); } }
      if (phase === 'result' && phT > 3.2 && stageRes[stageRes.length - 1].ok) nextFromResult(); };

    /* ── 그리기 ── */
    const font = (sz, wt = 700) => `${wt} ${sz}px "Noto Sans KR", "Apple SD Gothic Neo", sans-serif`;
    const T = (s, x, y, sz, col, al = 'center', wt = 700, sh = true) => { c.font = font(sz, wt); c.textAlign = al; c.textBaseline = 'middle'; if (sh) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(s, x + 1, y + 1.5); } c.fillStyle = col; c.fillText(s, x, y); };
    const rr = (x, y, ww, hh, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + ww, y, x + ww, y + hh, r); c.arcTo(x + ww, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + ww, y, r); c.closePath(); };
    const wrap = (s, maxW, sz) => { c.font = font(sz, 500); const out = []; let line = ''; for (const wd of s.split(' ')) { const t = line ? line + ' ' + wd : wd; if (c.measureText(t).width > maxW && line) { out.push(line); line = wd; } else line = t; } if (line) out.push(line); return out; };
    const glow = (x, y, r, a, col = '255,214,130') => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.45, `rgba(${col},${a * .35})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
    const lampShape = (x, y, s, on, big, tt, ph) => { /* 흙으로 빚은 기름등잔 */ { const im = window.PaulKit && PaulKit.img('../spr/mg/' + (on ? 'lamp_on' : 'lamp_off') + '.png'); if (im) { const w0 = s * 2.5, h0 = w0 * im.height / im.width, fl = on ? 1 + Math.sin(tt * 9 + (ph || 0)) * .04 : 1; c.save(); c.imageSmoothingEnabled = false; c.translate(x, y + s * .7); c.scale(1, fl); c.drawImage(im, -w0 * .5, -h0, w0, h0); c.restore(); return; } } c.save(); c.translate(x, y);
      c.fillStyle = on ? '#c07a4a' : '#7a5238'; c.beginPath(); c.ellipse(0, s * .25, s * 1.0, s * .45, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(s * .7, s * .05); c.quadraticCurveTo(s * 1.5, s * .05, s * 1.45, s * .3); c.lineTo(s * .7, s * .45); c.fill();
      c.fillStyle = on ? '#e8b080' : '#9a6a48'; c.beginPath(); c.ellipse(0, s * .12, s * .45, s * .14, 0, 0, Math.PI * 2); c.fill();
      if (big) { c.strokeStyle = on ? '#ffe08a' : 'rgba(230,190,110,.75)'; c.lineWidth = Math.max(1.2, s * .14); c.beginPath(); c.ellipse(0, s * .25, s * 1.15, s * .58, 0, 0, Math.PI * 2); c.stroke(); }
      const fx = s * 1.35, fy = s * .05, fl = on ? 1 + Math.sin(tt * 13 + ph) * .12 : .45 + Math.sin(tt * 3 + ph) * .15;
      if (on) { c.fillStyle = '#fff6d0'; c.beginPath(); c.moveTo(fx, fy - s * 1.15 * fl); c.quadraticCurveTo(fx + s * .42, fy - s * .2, fx, fy + s * .05); c.quadraticCurveTo(fx - s * .42, fy - s * .2, fx, fy - s * 1.15 * fl); c.fill(); c.fillStyle = '#ffb648'; c.beginPath(); c.ellipse(fx, fy - s * .18, s * .16, s * .26, 0, 0, Math.PI * 2); c.fill(); }
      else { c.fillStyle = `rgba(255,120,50,${.35 + fl * .4})`; c.beginPath(); c.arc(fx, fy - s * .05, s * .16, 0, Math.PI * 2); c.fill(); }
      c.restore(); };
    const winLit = (x, y, k, prog, tt, ww = 4, hh = 6) => { if (k < prog) { c.fillStyle = `rgba(255,${190 + Math.round(k * 40)},110,${.7 + .2 * Math.sin(tt * 2 + k * 9)})`; } else c.fillStyle = 'rgba(70,70,110,.35)'; c.fillRect(x, y, ww, hh); };
    const drawScene = (tt, prog) => { const sc = scene; if (!sc) return;
      if (sc.k === 0) { const base = h; for (const b of sc.items) { const y0 = base - b.bh; c.fillStyle = '#0a0a1a'; c.fillRect(b.x, y0, b.bw, b.bh); if (b.dome) { c.beginPath(); c.arc(b.x + b.bw / 2, y0, b.bw * .32, Math.PI, 0); c.fill(); } for (const wn of b.wins) winLit(b.x + wn.x, y0 + wn.y, wn.k, prog, tt); } return; }
      if (sc.k === 1) { const sea = sc.sea; const g = c.createLinearGradient(0, sea, 0, h); g.addColorStop(0, '#0d1838'); g.addColorStop(1, '#060a1c'); c.fillStyle = g; c.fillRect(0, sea, w, h - sea);
        for (const v of sc.waves) { c.fillStyle = `rgba(150,180,255,${.1 + .08 * Math.sin(tt * 1.6 + v.p)})`; c.fillRect(v.x + Math.sin(tt * .7 + v.p) * 4, v.y, v.l, 1.2); }
        for (const it of sc.items) {
          if (it.t === 'house') { const y0 = it.base - it.bh; c.fillStyle = '#0a0a1a'; c.fillRect(it.x, y0, it.bw, it.bh + 2); for (const wn of it.wins) { winLit(it.x + wn.x, y0 + wn.y, wn.k, prog, tt); if (wn.k < prog) { c.fillStyle = 'rgba(255,200,120,.18)'; c.fillRect(it.x + wn.x, it.base + 3 + (it.bh - wn.y) * .3, 4, 2); } } }
          else if (it.t === 'ship') { const s2 = it.s * 1.0, y = sea + 2 + Math.sin(tt * 1.1 + it.x) * 1.2, L = 70 * s2; c.fillStyle = '#080816'; c.beginPath(); c.moveTo(it.x - L / 2, y - 9 * s2); c.lineTo(it.x + L / 2, y - 9 * s2); c.lineTo(it.x + L * .38, y); c.lineTo(it.x - L * .4, y); c.closePath(); c.fill(); c.fillRect(it.x - 1.2 * s2, y - 58 * s2, 2.4 * s2, 50 * s2); c.beginPath(); c.moveTo(it.x + 2 * s2, y - 54 * s2); c.lineTo(it.x + 26 * s2, y - 16 * s2); c.lineTo(it.x + 2 * s2, y - 14 * s2); c.closePath(); c.fill(); c.beginPath(); c.moveTo(it.x - 2 * s2, y - 48 * s2); c.lineTo(it.x - 22 * s2, y - 16 * s2); c.lineTo(it.x - 2 * s2, y - 14 * s2); c.closePath(); c.fill();
            it.k.forEach((k, n) => { const lx = it.x + (n ? -L * .36 : L * .4), ly = y - 12 * s2; if (k < prog) { glow(lx, ly, 10 * s2, .6); c.fillStyle = '#ffe2a0'; c.fillRect(lx - 1.5, ly - 1.5, 3, 3); c.fillStyle = 'rgba(255,200,120,.25)'; c.fillRect(lx - 1, y + 3, 2, 10 * s2); } else { c.fillStyle = 'rgba(90,90,130,.5)'; c.fillRect(lx - 1.5, ly - 1.5, 3, 3); } }); }
          else if (it.t === 'tower') { const tw = Math.max(10, w * .025), y0 = it.base - it.hh; c.fillStyle = '#0a0a1a'; c.beginPath(); c.moveTo(it.x - tw * .7, it.base); c.lineTo(it.x - tw * .45, y0); c.lineTo(it.x + tw * .45, y0); c.lineTo(it.x + tw * .7, it.base); c.closePath(); c.fill(); c.fillRect(it.x - tw * .6, y0 - tw * .9, tw * 1.2, tw * .9);
            const on = prog > .25; if (on) { const a = tt * .9, len = Math.min(w, h) * (.35 + prog * .45); c.save(); c.globalCompositeOperation = 'lighter'; const bg = c.createLinearGradient(it.x, y0, it.x + Math.cos(a) * len, y0); bg.addColorStop(0, `rgba(255,225,150,${.18 + prog * .2})`); bg.addColorStop(1, 'rgba(255,225,150,0)'); c.fillStyle = bg; c.beginPath(); c.moveTo(it.x, y0 - tw * .45); c.lineTo(it.x + Math.cos(a) * len, y0 - tw * .45 - len * .08); c.lineTo(it.x + Math.cos(a) * len, y0 - tw * .45 + len * .08); c.closePath(); c.fill(); c.restore(); glow(it.x, y0 - tw * .45, tw * 1.6, .8); }
            c.fillStyle = on ? '#fff0c0' : 'rgba(90,90,130,.6)'; c.fillRect(it.x - tw * .3, y0 - tw * .7, tw * .6, tw * .5); } }
        return; }
      if (sc.k === 2) { for (let j = 0; j < 2; j++) { const H0 = sc.hills[j]; c.fillStyle = H0.col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) c.lineTo(x, sc.hy(H0, x)); c.lineTo(w, h); c.closePath(); c.fill();
          if (j === 0) { for (const it of sc.items) if (it.t === 'tree') { c.fillStyle = '#0b0b1e'; c.beginPath(); c.moveTo(it.x, it.y - it.hh); c.quadraticCurveTo(it.x + it.hh * .2, it.y - it.hh * .4, it.x + it.hh * .08, it.y); c.lineTo(it.x - it.hh * .08, it.y); c.quadraticCurveTo(it.x - it.hh * .2, it.y - it.hh * .4, it.x, it.y - it.hh); c.fill(); }
            /* 길: 언덕 사이를 굽이치는 흐린 띠, 다 켤수록 밝아짐 */ c.strokeStyle = `rgba(230,200,150,${.08 + prog * .22})`; c.lineWidth = Math.max(2, h * .006); c.setLineDash([6, 7]); c.beginPath(); for (let x = 0; x <= w; x += 10) { const y = (sc.hy(sc.hills[0], x) + sc.hy(sc.hills[1], x)) / 2 + 4 + Math.sin(x / 40) * 3; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.setLineDash([]); }
          for (const it of sc.items) if (it.t === 'hut' && (it.y > sc.hy(sc.hills[1], it.x) + 1 ? j === 1 : j === 0)) { const bw = it.bw, bh = bw * .6; c.fillStyle = H0.col === '#090914' ? '#06060f' : '#0c0c22'; c.fillRect(it.x - bw / 2, it.y - bh, bw, bh); c.beginPath(); c.moveTo(it.x - bw * .6, it.y - bh); c.lineTo(it.x, it.y - bh - bw * .35); c.lineTo(it.x + bw * .6, it.y - bh); c.fill(); winLit(it.x - 2, it.y - bh * .7, it.k, prog, tt, 4, 5); if (it.k < prog) glow(it.x, it.y - bh * .5, bw * .9, .35); } }
        return; }
      if (sc.k === 3) { /* 새벽빛이 다 켤수록 땅 끝에서 올라온다 */ const dg = c.createRadialGradient(w / 2, sc.cy - sc.R, 0, w / 2, sc.cy - sc.R, Math.max(w, h) * .8); dg.addColorStop(0, `rgba(255,170,110,${.05 + prog * .3})`); dg.addColorStop(1, 'rgba(255,170,110,0)'); c.fillStyle = dg; c.fillRect(0, 0, w, h);
        c.fillStyle = '#0a0b1c'; c.beginPath(); c.arc(w / 2, sc.cy, sc.R, 0, Math.PI * 2); c.fill(); c.strokeStyle = `rgba(255,200,140,${.25 + prog * .5})`; c.lineWidth = 2; c.beginPath(); c.arc(w / 2, sc.cy, sc.R, Math.PI * 1.2, Math.PI * 1.8); c.stroke();
        for (const it of sc.items) { const ax = w / 2 + Math.sin(it.a) * sc.R, ay = sc.cy - Math.cos(it.a) * sc.R; c.save(); c.translate(ax, ay); c.rotate(it.a); for (let n = 0; n < it.n; n++) { const bw = 9 + n * 2, bh = 10 + ((n * 7) % 9), x = (n - it.n / 2) * 11; c.fillStyle = '#0a0b1c'; c.fillRect(x, -bh, bw, bh + 2); winLit(x + 3, -bh + 3, it.k[n], prog, tt, 3, 4); } if (it.k[0] < prog) glow(0, -8, 16, .4); c.restore(); }
        return; } };
    const draw = (tt) => { c.setTransform(dpr, 0, 0, dpr, 0, 0); const S = STAGES[si], prog = Math.min(1, lit / S.n);
      /* 밤하늘 */ const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#070a1f'); g.addColorStop(.55, '#141236'); g.addColorStop(1, '#2b1a2a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (const s of stars) { const a = .35 + .35 * Math.sin(tt * 1.3 + s.p); c.fillStyle = `rgba(230,236,255,${a})`; c.fillRect(s.x, s.y, s.r, s.r); }
      glow(w * .5, bot, Math.max(w, h) * .7, .05 + prog * .22, '255,170,90');
      /* 땅 그림 — 켠 등잔만큼 창문·배·마을에 불이 든다 */ drawScene(tt, prog);
      /* 빛이 전해진 길(별자리 선) */ c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      for (const L of links) { const k = Math.min(1, L.t / .22), ax = L.a.x, ay = L.a.y, bx = ax + (L.b.x - ax) * k, by = ay + (L.b.y - ay) * k; c.strokeStyle = `rgba(255,214,140,${L.t < .6 ? .75 : .32})`; c.lineWidth = L.t < .6 ? 2.2 : 1.2; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
      /* 번지는 빛 */ for (const b of blooms) { if (b.r <= 0) continue; const col = b.gold === 2 ? '190,225,255' : '255,214,140'; const gg = c.createRadialGradient(b.n.x, b.n.y, b.r * .1, b.n.x, b.n.y, b.r); gg.addColorStop(0, `rgba(${col},.34)`); gg.addColorStop(.75, `rgba(${col},.14)`); gg.addColorStop(1, `rgba(${col},.03)`); c.fillStyle = gg; c.beginPath(); c.arc(b.n.x, b.n.y, b.r, 0, Math.PI * 2); c.fill(); c.strokeStyle = `rgba(${col},.32)`; c.lineWidth = 1.2; c.stroke(); }
      for (const l of lamps) if (l.st) glow(l.x + u * .25, l.y - u * .1, u * (l.big ? 1.3 : .95), .55);
      c.restore();
      /* 등잔 */ const ls = Math.max(9, Math.min(16, u * .36)); for (const l of lamps) { if (!l.st) { glow(l.x + ls * .3, l.y, ls * 2.6, .16, '255,150,80'); c.strokeStyle = 'rgba(255,205,150,.22)'; c.lineWidth = 1; c.beginPath(); c.arc(l.x + ls * .25, l.y + ls * .1, ls * 1.75, 0, Math.PI * 2); c.stroke(); } lampShape(l.x - ls * .3, l.y, l.big ? ls * 1.25 : ls, !!l.st, l.big, tt, l.ph); }
      /* 누른 자리 불씨 */ for (const b of blooms) if (b.n.fixed) { glow(b.n.x, b.n.y, u * .9, .8, b.gold === 2 ? '200,230,255' : '255,230,170'); }
      /* 불꽃 튐 */ c.save(); c.globalCompositeOperation = 'lighter'; for (const s of sparks) { const a = 1 - s.t / s.life; c.fillStyle = `rgba(255,${200 + Math.round(a * 40)},140,${a})`; c.fillRect(s.x - 1.2, s.y - 1.2, 2.4, 2.4); } c.restore();
      for (const f of floats) { const a = 1 - f.t / (f.big ? 1.2 : .7); c.globalAlpha = Math.max(0, a); T(f.s, f.x, f.y - f.t * u * (f.big ? .6 : 1.1), f.big ? Math.max(26, u * 1.1) : Math.max(15, u * .55), f.big ? '#ffe7a8' : '#fff1c8'); c.globalAlpha = 1; }
      if (flash > 0) { c.fillStyle = `rgba(255,240,200,${flash * .35})`; c.fillRect(0, 0, w, h); }
      /* 위 알림 줄 (가로·키 낮은 화면은 한 줄로 얇게) */ const hy = safeT + (CMP ? 8 : 14), ph = CMP ? 54 : 74; c.fillStyle = 'rgba(6,8,22,.55)'; rr(10, hy - 4, w - 20, ph, 14); c.fill(); c.strokeStyle = 'rgba(226,182,92,.35)'; c.lineWidth = 1; c.stroke();
      T(`${si + 1}/4 · ${S.name}`, 24, hy + 15, 15, '#ffe2a8', 'left');
      for (let k = 0; k < S.taps; k++) { const x = w - 30 - k * 30, used = k >= taps; c.globalAlpha = used ? .3 : 1; lampShape(x - 9, hy + 20, 9, !used, false, tt, k); c.globalAlpha = 1; }
      const tagX = w - 30 - (S.taps - 1) * 30 - 22; T(S.taps > 1 ? '남은 손길' : '손길', tagX, hy + 15, 13, 'rgba(255,240,220,.75)', 'right', 500, false);
      const bx = 24, bw = w - 48, by = hy + (CMP ? 32 : 36); c.fillStyle = 'rgba(255,255,255,.12)'; rr(bx, by, bw, CMP ? 8 : 10, 4); c.fill(); const pg = c.createLinearGradient(bx, 0, bx + bw, 0); pg.addColorStop(0, '#e2a24c'); pg.addColorStop(1, '#ffe59a'); c.fillStyle = pg; if (lit > 0) { rr(bx, by, Math.max(8, bw * prog), CMP ? 8 : 10, 4); c.fill(); }
      const tx = bx + bw * need / S.n; c.fillStyle = lit >= need ? '#9be59b' : '#ffffff'; c.fillRect(tx - 1, by - 4, 2, CMP ? 16 : 18);
      if (CMP) { c.font = font(15); const nx = 24 + c.measureText(`${si + 1}/4 · ${S.name}`).width + 18; T(`${lit} / ${S.n}`, nx, hy + 15, 15, '#fff4e0', 'left', 700, false); c.font = font(15); T(`목표 ${need}`, nx + c.measureText(`${lit} / ${S.n}`).width + 12, hy + 15, 13, lit >= need ? '#9be59b' : 'rgba(255,240,220,.8)', 'left', 700, false); }
      else { T(`${lit} / ${S.n}`, bx, by + 21, 13, '#fff4e0', 'left', 700, false); T(`목표 ${need}`, Math.min(bx + bw - 24, Math.max(bx + 70, tx)), by + 21, 13, lit >= need ? '#9be59b' : 'rgba(255,240,220,.8)', 'center', 700, false); }
      /* 아래 안내 */ if (phase === 'play') T(taps > 0 ? (STAGES[si].taps > 1 && taps === 1 ? '바르나바의 차례 — 한 번 더 누르세요' : '꺼진 등잔이 모인 곳을 누르세요') : '빛이 번지는 중…', w / 2, bot + (h - bot) * .42, 15, 'rgba(255,240,220,.85)', 'center', 500);
      /* 단계 안내·결과 카드 */
      if (phase === 'intro' || phase === 'result' || phase === 'final') { c.fillStyle = `rgba(4,6,18,${Math.min(.55, phT * 2)})`; c.fillRect(0, 0, w, h);
        const cw = Math.min(w - 40, 360); const lines = phase === 'intro' ? wrap(S.hint, cw - 44, 15) : []; const ch = phase === 'intro' ? 196 + lines.length * 22 : phase === 'final' ? 240 : 196; const cx = (w - cw) / 2, cy = (h - ch) / 2;
        const ap = Math.min(1, phT * 4); c.globalAlpha = ap; const cg = c.createLinearGradient(0, cy, 0, cy + ch); cg.addColorStop(0, '#1d2350'); cg.addColorStop(1, '#141633'); c.fillStyle = cg; rr(cx, cy, cw, ch, 18); c.fill(); c.strokeStyle = 'rgba(226,182,92,.7)'; c.lineWidth = 1.5; c.stroke();
        if (phase === 'intro') { T(`${si + 1}단계${tries ? ' · 다시' : ''}`, w / 2, cy + 32, 14, '#e2b65c'); T(S.name, w / 2, cy + 64, 24, '#fff4e0'); T(`등잔 ${S.n}개 중 ${need}개 이상 켜기`, w / 2, cy + 100, 16, '#ffe2a8', 'center', 700, false); T(S.taps > 1 ? '누르기 2번 · 바오로와 바르나바' : '누르기 1번 · 바오로', w / 2, cy + 126, 14, 'rgba(255,240,220,.8)', 'center', 500, false);
          lines.forEach((ln, k) => T(ln, w / 2, cy + 156 + k * 22, 15, 'rgba(230,236,255,.9)', 'center', 500, false)); if (tries) T('목표를 조금 낮췄어요', w / 2, cy + 156 + lines.length * 22, 13, '#9be59b', 'center', 500, false);
          T('눌러서 시작', w / 2, cy + ch - 24, 15, `rgba(255,226,168,${.6 + .4 * Math.sin(tt * 4)})`); }
        else if (phase === 'result') { const r = stageRes[stageRes.length - 1]; T(r.ok ? (r.all ? '모두 켰어요 ✦' : '통과!') : '조금 모자라요', w / 2, cy + 46, 26, r.ok ? '#ffe59a' : '#ffb59a'); T(`켠 등잔 ${r.lit} / ${r.n}`, w / 2, cy + 90, 17, '#fff4e0', 'center', 700, false); T(`목표 ${r.need}`, w / 2, cy + 116, 14, 'rgba(255,240,220,.75)', 'center', 500, false);
          T(r.ok ? (si + 1 < STAGES.length ? '눌러서 다음 길로' : '눌러서 마치기') : '눌러서 다시 — 등잔이 새로 놓여요', w / 2, cy + ch - 30, 15, `rgba(255,226,168,${.6 + .4 * Math.sin(tt * 4)})`); }
        else { T('땅 끝까지 빛이 닿았어요', w / 2, cy + 44, 22, '#ffe59a'); T(`켠 등잔 모두 ${totalLit}개`, w / 2, cy + 86, 17, '#fff4e0', 'center', 700, false); T(misses > 1 ? `다시 한 길 ${misses}번` : misses ? '다시 한 길 1번 · ★★★' : '한 번에 모든 길 통과 ★★★', w / 2, cy + 114, 15, misses ? 'rgba(255,240,220,.8)' : '#9be59b', 'center', 600, false);
          T(totalLit > best ? '내 최고 기록!' : best ? `내 최고 ${best}개` : '', w / 2, cy + 142, 14, '#e2b65c', 'center', 600, false); T('사도 13,47', w / 2, cy + 174, 13, 'rgba(230,236,255,.7)', 'center', 500, false); T('눌러서 마치기', w / 2, cy + ch - 26, 15, `rgba(255,226,168,${.6 + .4 * Math.sin(tt * 4)})`); }
        c.globalAlpha = 1; }
      if (resume > 0) { c.fillStyle = 'rgba(4,6,18,.6)'; c.fillRect(0, 0, w, h); T(`다시 시작 ${Math.ceil(resume / .6)}`, w / 2, h / 2, 24, '#ffe2a8'); }
    };
    /* 시험 고리 */
    window.__lights = { get phase() { return phase; }, get stage() { return si; }, get lamps() { return lamps.map((l) => ({ x: l.x, y: l.y, st: l.st, big: l.big })); }, get lit() { return lit; }, get need() { return need; }, get taps() { return taps; }, get u() { return u; }, get misses() { return misses; }, get open() { return !!root; }, bloomR, go: (i) => setStage(i) };
  };
  window.PAUL_MINI_AT.antioch = { before: { verse: 'light' }, step: { play: 'lights', title: '빛을 전하라', desc: '꺼진 등잔이 모인 곳을 눌러 빛을 번지게 하세요. 켜진 등잔이 옆 등잔에 빛을 전해요.', cite: '사도 13,47', bg: 'city' } };
})();

/* ── 놀이 정보 (공통 파일이 이것을 읽어 씀: 앨범 이름·태그·썸네일, 명예의 전당, 순위, 음악·효과음, 가로 화면) ──
   name: 이름(명예의 전당·관리자)  alias: 이야기 제목이 없을 때 앨범 이름  rank: 순위 서버 이름(영문자만, 기본=놀이 이름, 0이면 순위 없음)
   kind: '점수'(높을수록 위, 기본) / '시간'(빠를수록 위)  land: 가로 큰 화면  side: 큰 화면 양옆 버튼 안내  music·sfx: 시작할 때 음악·효과음
   thumb: 앨범 그림(bg/<thumb>.png)  screen·t: 앨범 태그·걸리는 시간  order: 명예의 전당 순서  fame: 명예의 전당 줄을 직접 줄 때
   새 순위 놀이는 순위 서버(Apps Script)의 점수게임_·최소초·최대점에도 총괄 창이 한 줄 넣어야 기록이 올라가요. */
(window.PAUL_MINI_META = window.PAUL_MINI_META || {}).lights = {"name": "빛을 전하라", "thumb": "th_lights", "screen": "큰 화면", "t": "약 2분", "order": 14};
