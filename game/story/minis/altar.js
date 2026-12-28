/* 바오로의 길 새 놀이 '아테네에서 찾아라' (아테네, 사도 17,16-34) — 이 파일만 고치면 된다(작업 창: game/altar 브랜치). 공통 도구는 _kit.js(PaulKit).
   '월리를 찾아라'식: 사람·우상·제단으로 북적이는 아테네 그림을 손가락으로 밀고(두 손가락·두 번 누르기로 크게) 찾을 것을 눌러 찾는다.
   세 판(아고라 광장 → 아레오파고스 언덕 → 큰 장터), 판마다 더 북적인다. 제단 이름표는 크게 해야 읽힌다. 힌트는 판마다 1번(점수 깎임).
   찾을 것: 알지 못하는 신의 제단(17,23), 바오로, 디오니시오·다마리스(17,34), 에피쿠로스·스토아 철학자(17,18).
   화면은 이 파일이 스스로 전체 화면으로 띄운다. 이번 달 순위: A.score(점수). 최고 기록: localStorage paul-altar2 */
(function () {
  const M = window.PaulMinis; const { img } = window.PaulKit; const B = () => window.PAUL_BASE || '../';
  const WW = 760, WH = 520, GY = 168; /* 그림 세상 크기와 광장이 시작되는 높이 */
  const ROUNDS = [
    { name: '아고라 광장', t: 75, crowd: 44, altars: 7, statues: 4, trees: 5, stalls: 3, find: ['altar', 'paul', 'dion'] },
    { name: '아레오파고스 언덕', t: 90, crowd: 66, altars: 10, statues: 6, trees: 6, stalls: 4, find: ['altar', 'epi', 'sto', 'dam'] },
    { name: '아테네 큰 장터', t: 100, crowd: 90, altars: 13, statues: 8, trees: 7, stalls: 6, find: ['altar', 'paul', 'dion', 'dam'] }];
  const WHO = { paul: { s: 'paul_arms_hd', n: '바오로' }, dion: { s: 'gaius_hd', n: '디오니시오' }, dam: { s: 'lydia_hd', n: '다마리스' }, epi: { s: 'simeon_hd', n: '에피쿠로스 학파' }, sto: { s: 'ananias_hd', n: '스토아 학파' }, altar: { n: '알지 못하는 신의 제단' } };
  const CROWD = ['t_beard_hd', 't_cloth_hd', 't_young_hd', 't_woman_hd', 't_girl_hd', 't_boy_hd', 't_old_hd', 't_cape_hd', 'me_m_hd', 'me_f_hd', 'aquila_hd', 'mark_hd', 'luke_hd', 'demet_hd', 'eutych_hd', 'prisc_hd', 'tim_hd', 't_beard_arms_hd', 't_cloth_arms_hd', 't_young_arms_hd', 't_soldier_hd', 'crip_hd', 'jailer_hd', 'barn_hd', 'silas_hd', 'peter_hd', 'julius_hd', 'priest_hd', 'saul_hd', 'me_m_walk_hd', 'me_f_walk_hd', 't_woman_walk_hd', 't_old_walk_hd', 't_cloth_walk_hd', 't_beard_walk_hd', 't_young_walk_hd', 'cripple_x'].filter((s) => s !== 'cripple_x');
  const SITTERS = ['t_cloth_sit_hd', 't_young_sit_hd', 't_beard_sit_hd', 'aquila_sit_hd', 'me_m_sit_hd', 'me_f_sit_hd', 't_woman_kneel_hd', 't_old_kneel_hd', 'me_m_kneel_hd', 'crip_sit_hd'];
  /* 찾을 사람과 닮은 사람(헷갈리게) */
  const LOOK = { paul: ['saul_hd', 'barn_hd', 'silas_hd', 'peter_hd', 'aquila_hd'], dion: ['julius_hd', 'priest_hd', 'jailer_hd', 'gaius_x'].filter((x) => x !== 'gaius_x'), dam: ['prisc_hd', 't_woman_hd', 'me_f_hd', 't_woman_walk_hd'], epi: ['t_old_hd', 't_old_walk_hd', 'priest_hd'], sto: ['t_beard_hd', 't_old_hd', 'demet_hd'] };
  const GODS = ['제우스', '아테나', '아폴론', '헤르메스', '아레스', '포세이돈', '아르테미스', '헤라', '디오니소스', '데메테르', '헤파이스토스', '아프로디테', '니케', '헤스티아'];
  const PH = 34; /* 사람 키(세상 픽셀) */
  const CSS = `.ag{position:fixed;inset:0;z-index:9000;background:#1d1a14;color:#fff6e2;font:16px/1.5 'Noto Sans KR',system-ui,sans-serif;word-break:keep-all;user-select:none;-webkit-user-select:none;overflow:hidden;touch-action:none}
.ag .c{position:absolute;inset:0;width:100%;height:100%}
.ag .x{position:absolute;z-index:3;left:calc(8px + env(safe-area-inset-left));top:calc(8px + env(safe-area-inset-top));width:44px;height:44px;border:0;border-radius:22px;background:#1a140ccc;color:#fff6e2;font-size:20px}
.ag .hud{position:absolute;z-index:2;left:60px;right:10px;top:calc(8px + env(safe-area-inset-top));display:flex;align-items:center;gap:10px;pointer-events:none}
.ag .hud .nm{font-weight:900;font-size:15px;text-shadow:0 1px 2px #000;white-space:nowrap}.ag .hud .bar{flex:1;height:8px;border-radius:4px;background:#ffffff26;overflow:hidden}.ag .hud .bar i{display:block;height:100%;background:#e2b65c;border-radius:4px}.ag .hud .pt{font-weight:900;color:#ffe2a8;text-shadow:0 1px 2px #000;font-variant-numeric:tabular-nums}
.ag .tray{position:absolute;z-index:2;left:0;right:0;bottom:0;padding:8px 8px calc(8px + env(safe-area-inset-bottom));background:linear-gradient(#0000,#140f08ee 30%);display:flex;gap:6px;align-items:flex-end;justify-content:center}
.ag .card{flex:1;max-width:96px;background:#2a2116;border:2px solid #6a5434;border-radius:12px;padding:4px 2px 5px;text-align:center;font-size:11.5px;line-height:1.2;font-weight:700;position:relative}
.ag .card canvas{display:block;margin:0 auto 2px;width:44px;height:44px;image-rendering:pixelated}.ag .card.ok{border-color:#e2b65c;background:#3a2e14}.ag .card.ok:after{content:'✓';position:absolute;right:5px;top:2px;color:#ffd27a;font-size:18px;font-weight:900}
.ag .hint{flex:0 0 auto;min-width:58px;min-height:58px;border:0;border-radius:14px;background:#e2b65c;color:#1f2a30;font-weight:900;font-size:13px;line-height:1.15;box-shadow:0 3px 0 #8a6420}.ag .hint:disabled{background:#5a4c34;color:#a99a80;box-shadow:none}
.ag .zm{position:absolute;z-index:2;right:10px;display:flex;flex-direction:column;gap:6px}.ag .zm button{width:44px;height:44px;border:0;border-radius:22px;background:#1a140ccc;color:#fff6e2;font-size:22px;font-weight:900}
.ag .ov{position:absolute;inset:0;z-index:4;background:#120d06e8;overflow:auto;display:flex;padding:16px;touch-action:auto}.ag .ov>div{margin:auto;width:min(100%,420px);text-align:center}
.ag h2{font:900 30px/1.25 'Noto Serif KR',serif;margin:0 0 8px}.ag p{margin:8px 0}.ag .c2{font-size:14px;color:#d8c8a8}.ag .st{font-size:52px;line-height:1.1;letter-spacing:4px;color:#ffc93d}.ag .sc{font-size:34px;font-weight:900;font-variant-numeric:tabular-nums}
.ag .go{width:100%;min-height:54px;border:0;border-radius:16px;background:#e2b65c;color:#1f2a30!important;font-weight:900;font-size:18px;margin-top:12px;box-shadow:0 4px 0 #8a6420}.ag .go:active{transform:translateY(3px);box-shadow:none}.ag .sub{width:100%;min-height:46px;border:0;background:none;color:#fff6e2;font-size:16px;margin-top:6px;text-decoration:underline;text-underline-offset:4px}
.ag .who{display:flex;gap:8px;justify-content:center;margin:10px 0}.ag .who canvas{width:52px;height:52px;image-rendering:pixelated;background:#2a2116;border-radius:10px}
.ag .toast{position:absolute;z-index:3;left:50%;top:22%;transform:translateX(-50%);background:#1a140ce8;border:1px solid #e2b65c99;border-radius:14px;padding:8px 16px;font-weight:900;color:#ffe2a8;white-space:nowrap;pointer-events:none;transition:opacity .3s}`;

  M.altar = (A) => {
    const { tone, buzz, el } = A, ALL = !!window.PAUL_TEST || /[?&]try=altar/.test(location.search), SK = 'paul-altar2'; let rec = {}; try { rec = JSON.parse(localStorage.getItem(SK) || '{}') || {}; } catch (e) {}
    const root = el('div', 'ag'), css = el('style'), cv = el('canvas', 'c'); css.textContent = CSS; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', '아테네에서 찾아라');
    const mkb = (t, c, fn, lab) => { const b = el('button', c, t); b.type = 'button'; if (lab) b.setAttribute('aria-label', lab); b.onclick = fn; return b; };
    const hud = el('div', 'hud'), tray = el('div', 'tray'), zm = el('div', 'zm'), toast = el('div', 'toast'); toast.style.opacity = 0;
    hud.innerHTML = '<span class="nm"></span><span class="bar"><i></i></span><span class="pt">0</span>';
    zm.append(mkb('+', '', () => zoomBy(1.4), '크게'), mkb('−', '', () => zoomBy(1 / 1.4), '작게'));
    root.append(css, cv, hud, zm, tray, toast, mkb('✕', 'x', () => pause(), '멈춤')); document.body.appendChild(root);
    const g = cv.getContext('2d'), pic = (k) => img(B() + k + '.png'), play = (n, v) => { if (window.PaulSFX) PaulSFX.play(n, v); };
    ['bg/agora', 'spr/mg/altar', 'spr/mg/olive', 'spr/mg/cypress', ...CROWD.map((s) => 'spr/' + s), ...SITTERS.map((s) => 'spr/' + s), ...[].concat(...Object.values(LOOK)).map((s) => 'spr/' + s), ...Object.values(WHO).filter((w) => w.s).map((w) => 'spr/' + w.s)].forEach(pic);
    let W = 1, H = 1, D = 1, raf = 0, dead = false, last = 0, tt = 0;
    const fit = () => { W = root.clientWidth; H = root.clientHeight; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; zm.style.top = (H * .32) + 'px'; clampCam(); };
    /* 사진기: z = 세상 1픽셀이 화면 몇 픽셀인지, (cx, cy) = 화면 가운데에 오는 세상 자리 */
    let z = 1, cx = WW / 2, cy = WH / 2; const trayH = () => (tray.offsetHeight || 90);
    const zmin = () => Math.max(W / WW, (H - trayH()) / WH), zmax = () => zmin() * 3.2;
    const clampCam = () => { z = Math.max(zmin(), Math.min(zmax(), z)); const hw = W / 2 / z, hh = (H - trayH()) / 2 / z; cx = Math.max(hw, Math.min(WW - hw, cx)); cy = Math.max(hh, Math.min(WH - hh, cy)); };
    const toWorld = (sx, sy) => [cx + (sx - W / 2) / z, cy + (sy - (H - trayH()) / 2) / z];
    const zoomAt = (k, sx, sy) => { const [wx, wy] = toWorld(sx, sy); z *= k; clampCam(); const [wx2, wy2] = toWorld(sx, sy); cx += wx - wx2; cy += wy - wy2; clampCam(); };
    const zoomBy = (k) => zoomAt(k, W / 2, (H - trayH()) / 2);

    /* ===== 그림 세상 만들기 ===== */
    const R = Math.random, RN = (a, b) => a + R() * (b - a), pick = (a) => a[Math.floor(R() * a.length)];
    let ri = 0, objs = [], targets = [], found = new Set(), marks = [], rings = [], left = 0, pts = 0, wrong = 0, hints = 0, hintLeft = 1, mode = 'menu', totFound = 0, totNeed = 0, ground = null, statueC = new Map();
    const free = (x, y, r) => objs.every((o) => Math.hypot(o.x - x, (o.y - y) * 1.6) > r + (o.r || 10));
    const place = (r, tries = 60) => { for (let i = 0; i < tries; i++) { const x = RN(24, WW - 24), y = RN(GY + 34, WH - 8); if (free(x, y, r)) return [x, y]; } return [RN(24, WW - 24), RN(GY + 34, WH - 8)]; };
    const build = () => { const S = ROUNDS[ri]; objs = []; targets = []; found = new Set(); marks = []; rings = []; left = S.t; hintLeft = 1; ground = null;
      for (let i = 0; i < S.stalls; i++) { const [x, y] = place(26); objs.push({ k: 'stall', x, y, r: 26, c: pick(['#c0563a', '#3a7aa8', '#c9a43a', '#5a8a4a', '#8a4a8a']) }); }
      for (let i = 0; i < S.trees; i++) { const [x, y] = place(14); objs.push({ k: 'tree', x, y, r: 12, s: R() < .6 ? 'olive' : 'cypress' }); }
      for (let i = 0; i < S.statues; i++) { const [x, y] = place(14); objs.push({ k: 'statue', x, y, r: 12, s: pick(CROWD.filter((s) => !/soldier|boy|girl|_walk_/.test(s))), f: R() < .5 }); }
      const gods = GODS.slice().sort(() => R() - .5);
      const decoy = ['알지 못하는 신들에게', '알려진 신에게', '모든 신에게', '알 수 없는 영에게'];
      for (let i = 0; i < S.altars; i++) { const [x, y] = place(15); objs.push({ k: 'altar', x, y, r: 13, lab: i < ri * 2 ? decoy[i % decoy.length] : gods[i % gods.length] + '에게' }); }
      for (const key of S.find) { const r = key === 'altar' ? 13 : 10; const [x, y] = place(r, 120); const o = key === 'altar' ? { k: 'altar', x, y, r, lab: '알지 못하는 신에게', tg: key } : { k: 'person', x, y, r, s: WHO[key].s, f: R() < .5, tg: key, ph: R() * 6, walk: ri === 2 && key === 'paul' ? { a: x - 40, b: x + 40, v: 7 } : null };
        objs.push(o); targets.push(o); }
      const tgS = S.find.map((k) => WHO[k].s).filter(Boolean), pool = CROWD.filter((c) => !tgS.includes(c));
      const person = (sp, x, y, r) => { const walking = /_walk_/.test(sp); objs.push({ k: 'person', x, y, r: r || 8, s: sp, hue: R() < .55 ? RN(-160, 160) : 0, f: R() < .5, ph: R() * 6, walk: walking || R() < .22 ? { a: Math.max(16, x - RN(20, 60)), b: Math.min(WW - 16, x + RN(20, 60)), v: RN(5, 11) } : null }); };
      /* 닮은 사람: 찾을 사람마다 판이 갈수록 더 많이(같은 그림은 옷 색을 바꿔서) */
      for (const key of S.find) if (LOOK[key]) { const n = 2 + ri * 2; for (let i = 0; i < n; i++) { let sp = pick(LOOK[key]); const [x, y] = place(8, 40); person(sp, x, y); const o = objs[objs.length - 1]; o.walk = null; o.hue = R() < .4 ? RN(-160, 160) : 0; } }
      /* 무리: 서너 명이 겹쳐 서 있다 */
      for (let gi = 0; gi < 3 + ri * 2; gi++) { const [gx, gy] = place(10, 30); for (let k = 0; k < 3 + Math.floor(R() * 3); k++) person(pick(pool), Math.max(16, Math.min(WW - 16, gx + RN(-16, 16))), Math.max(GY + 34, Math.min(WH - 8, gy + RN(-7, 7))), 4); }
      /* 앉거나 무릎 꿇은 사람 */
      for (let i = 0; i < 4 + ri * 3; i++) { const [x, y] = place(8, 30); objs.push({ k: 'person', x, y, r: 8, s: pick(SITTERS), hue: R() < .5 ? RN(-160, 160) : 0, f: R() < .5, ph: R() * 6, sit: 1 }); }
      for (let i = 0; i < S.crowd; i++) { const [x, y] = place(8, 30); person(pick(pool), x, y); }
      totNeed += S.find.length; renderTray(); hud.querySelector('.nm').textContent = `${ri + 1}/3 · ${S.name}`; z = zmin(); cx = WW / 2; cy = WH / 2; clampCam(); };

    /* 광장 바닥과 뒤 배경은 한 번만 그려 둔다 */
    const drawGround = () => { const c = document.createElement('canvas'); c.width = WW * 2; c.height = WH * 2; const q = c.getContext('2d'); q.scale(2, 2); q.imageSmoothingEnabled = false;
      const sk = q.createLinearGradient(0, 0, 0, GY); sk.addColorStop(0, '#8cc4e8'); sk.addColorStop(1, '#f0dcb0'); q.fillStyle = sk; q.fillRect(0, 0, WW, GY);
      const bg = pic('bg/agora'); if (bg) { const h = GY + 24, w = bg.width * h / bg.height; for (let x = 0; x < WW; x += w - 1) q.drawImage(bg, x, 0, w, h); }
      const base = ['#d9c7a0', '#d2bf96', '#cdb88e', '#dccba6', '#c8b388']; for (let y = GY; y < WH; y += 12) for (let x = ((y / 12) % 2) * -9; x < WW; x += 18) { q.fillStyle = base[(Math.abs(x * 7 + y * 3) >> 2) % 5]; q.fillRect(x + .5, y + .5, 17, 11); q.fillStyle = 'rgba(255,248,230,.25)'; q.fillRect(x + .5, y + .5, 17, 1); }
      const sh = q.createLinearGradient(0, GY, 0, GY + 30); sh.addColorStop(0, 'rgba(60,40,20,.35)'); sh.addColorStop(1, 'rgba(60,40,20,0)'); q.fillStyle = sh; q.fillRect(0, GY, WW, 30); ground = bg ? c : null; return c; };
    /* 우상: 사람 그림을 돌빛으로 바꿔 둔다(필터를 못 쓰는 휴대폰도 같게) */
    const statueImg = (s) => { if (statueC.has(s)) return statueC.get(s); const im = pic('spr/' + s); if (!im) return null; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const q = c.getContext('2d'); q.drawImage(im, 0, 0); try { const d = q.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { const v = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11, w = 120 + v * .55; p[i] = w * 1.02; p[i + 1] = w; p[i + 2] = w * .92; } q.putImageData(d, 0, 0); } catch (e) { return im; } statueC.set(s, c); return c; };

    /* 옷 색 바꾸기: 살빛·머리빛은 두고 채도 높은 색만 돌린다(필터 없이 픽셀로, 한 번만) */
    const hueC = new Map(); const tint = (s, hue) => { if (!hue) return pic('spr/' + s); const key = s + '|' + Math.round(hue / 20); if (hueC.has(key)) return hueC.get(key); const im = pic('spr/' + s); if (!im) return null; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const q = c.getContext('2d'); q.drawImage(im, 0, 0);
      try { const d = q.getImageData(0, 0, c.width, c.height), p = d.data, sh = Math.round(hue / 20) * 20 / 360; for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const r = p[i] / 255, gg = p[i + 1] / 255, b = p[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), l = (mx + mn) / 2, dd = mx - mn; if (dd < .12) continue; const sat = dd / (1 - Math.abs(2 * l - 1)); let h = mx === r ? ((gg - b) / dd) % 6 : mx === gg ? (b - r) / dd + 2 : (r - gg) / dd + 4; h = (h * 60 + 360) % 360; if (h > 8 && h < 48 && sat < .75) continue; /* 살빛 */
          h = ((h / 360 + sh) % 1 + 1) % 1; const C = (1 - Math.abs(2 * l - 1)) * sat, X = C * (1 - Math.abs((h * 6) % 2 - 1)), m = l - C / 2, k = Math.floor(h * 6); const [r1, g1, b1] = [[C, X, 0], [X, C, 0], [0, C, X], [0, X, C], [X, 0, C], [C, 0, X]][k % 6]; p[i] = (r1 + m) * 255; p[i + 1] = (g1 + m) * 255; p[i + 2] = (b1 + m) * 255; } q.putImageData(d, 0, 0); } catch (e) { return im; } hueC.set(key, c); return c; };
    const spr = (im, x, y, h, f) => { if (!im) return; const w = h * im.width / im.height; g.save(); g.translate(x, y); if (f) g.scale(-1, 1); g.drawImage(im, -w / 2, -h, w, h); g.restore(); };
    const shadow = (x, y, rx) => { g.fillStyle = 'rgba(40,25,10,.28)'; g.beginPath(); g.ellipse(x, y, rx, rx * .32, 0, 0, 7); g.fill(); };
    const drawObj = (o) => { const x = o.x, y = o.y;
      if (o.k === 'person') { const bob = Math.abs(Math.sin(tt * (o.walk ? 7 : 1.6) + o.ph)) * (o.walk ? 1.2 : .5); shadow(x, y, 7); const im = tint(o.s, o.hue); if (im && /_walk_hd/.test(o.s)) { const fr = o.walk ? Math.floor(tt * 8 + o.ph) % 8 : 0, h = PH * 1.18; g.save(); g.translate(x, y + 2); if (o.f) g.scale(-1, 1); g.drawImage(im, (fr % 4) * 128, Math.floor(fr / 4) * 128, 128, 128, -h / 2, -h, h, h); g.restore(); } else spr(im, x, y - (o.sit ? 0 : bob) + 2, PH * 1.18, o.f); }
      else if (o.k === 'altar') { shadow(x, y, 11); spr(pic('spr/mg/altar'), x, y + 1, 22); g.font = "700 4.6px 'Noto Sans KR',sans-serif"; const tw = g.measureText(o.lab).width + 4; g.fillStyle = '#f4ead2'; g.fillRect(x - tw / 2, y + 2, tw, 6.4); g.strokeStyle = '#8a7656'; g.lineWidth = .5; g.strokeRect(x - tw / 2, y + 2, tw, 6.4); g.fillStyle = '#3e2f20'; g.textAlign = 'center'; g.fillText(o.lab, x, y + 6.9); g.textAlign = 'left'; }
      else if (o.k === 'statue') { shadow(x, y, 10); g.fillStyle = '#b8ab92'; g.fillRect(x - 9, y - 9, 18, 9); g.fillStyle = '#d6cbb4'; g.fillRect(x - 10, y - 11, 20, 3); spr(statueImg(o.s), x, y - 9, PH * 1.25, o.f); }
      else if (o.k === 'tree') { shadow(x, y, 10); spr(pic('spr/mg/' + o.s), x, y + 1, o.s === 'olive' ? 40 : 46); }
      else if (o.k === 'stall') { shadow(x, y, 24); g.fillStyle = '#7a5a36'; g.fillRect(x - 22, y - 26, 3, 26); g.fillRect(x + 19, y - 26, 3, 26); g.fillStyle = '#9a7246'; g.fillRect(x - 22, y - 10, 44, 10); g.fillStyle = '#f2e6c8'; for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#f2e6c8' : o.c; g.fillRect(x - 25 + k * 10, y - 34, 10, 9); } g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x - 25, y - 25, 50, 2);
        const goods = ['#e8b84a', '#7fae3c', '#c0563a', '#e8dcc0']; for (let k = 0; k < 4; k++) { g.fillStyle = goods[k]; g.beginPath(); g.arc(x - 14 + k * 9, y - 12, 3.2, 0, 7); g.fill(); } } };

    const draw = () => { g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = '#1d1a14'; g.fillRect(0, 0, W, H); const vh = H - trayH();
      g.save(); g.translate(W / 2, vh / 2); g.scale(z, z); g.translate(-cx, -cy); g.imageSmoothingEnabled = false;
      if (!ground) drawGround(); if (ground) g.drawImage(ground, 0, 0, WW, WH);
      const list = objs.slice().sort((a, b) => a.y - b.y); for (const o of list) drawObj(o);
      for (const m of marks) { g.strokeStyle = m.ok ? '#ffd27a' : '#ff6a5a'; g.lineWidth = 2.2 / z * 1.6; const r = m.ok ? 15 + Math.max(0, m.t) * 10 : 9; if (m.ok) { g.beginPath(); g.ellipse(m.x, m.y, r, r * 1.15, 0, 0, 7); g.stroke(); } else if (m.t > 0) { g.globalAlpha = Math.min(1, m.t * 2); g.beginPath(); g.moveTo(m.x - 6, m.y - 6); g.lineTo(m.x + 6, m.y + 6); g.moveTo(m.x + 6, m.y - 6); g.lineTo(m.x - 6, m.y + 6); g.stroke(); g.globalAlpha = 1; } }
      for (const r0 of rings) { const k = (tt * 1.4) % 1; g.strokeStyle = `rgba(255,214,120,${(1 - k) * .9})`; g.lineWidth = 3 / z * 1.6; g.beginPath(); g.arc(r0.x, r0.y, r0.r * (.4 + k), 0, 7); g.stroke(); }
      g.restore(); };

    /* ===== 아래 카드(찾을 것) ===== */
    const thumb = (key) => { const c = el('canvas'); c.width = c.height = 64; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; const im = key === 'altar' ? pic('spr/mg/altar') : pic('spr/' + WHO[key].s); if (im) { const s = key === 'altar' ? 56 : 64, w = s * im.width / im.height; q.drawImage(im, 32 - w / 2, key === 'altar' ? 2 : 2, w, s); } else setTimeout(() => { if (!dead && c.isConnected) { const n = thumb(key); c.replaceWith(n); } }, 400); return c; };
    const renderTray = () => { tray.innerHTML = ''; for (const key of ROUNDS[ri].find) { const d = el('div', 'card' + (found.has(key) ? ' ok' : '')); d.appendChild(thumb(key)); d.appendChild(document.createTextNode(WHO[key].n)); tray.appendChild(d); }
      const h = mkb(`💡 힌트\n${hintLeft}번`, 'hint', () => hint(), '힌트'); h.style.whiteSpace = 'pre-line'; h.disabled = hintLeft <= 0 || mode !== 'play'; tray.appendChild(h); };
    let toastT = 0; const say = (s) => { toast.textContent = s; toast.style.opacity = 1; toastT = 1.6; };

    /* ===== 누르기·밀기·크게 ===== */
    const ptrs = new Map(); let pinch = null, downAt = null, moved = 0, lastTap = 0;
    const hitObj = (wx, wy) => { let best = null, bd = 1e9; for (const o of objs) { const top = o.k === 'person' ? o.y - PH : o.k === 'altar' ? o.y - 20 : o.k === 'statue' ? o.y - 50 : o.y - 40, hw = o.k === 'person' ? 9 : o.k === 'altar' ? 12 : 12;
        if (wx > o.x - hw && wx < o.x + hw && wy > top && wy < o.y + (o.k === 'altar' ? 9 : 3)) { const d = Math.abs(wx - o.x) + Math.abs(wy - (o.y + top) / 2) * .6 - o.y * .001; if (o.tg && !found.has(o.tg)) { return o; } if (d < bd) { bd = d; best = o; } } } return best; };
    const tapAt = (sx, sy) => { if (mode !== 'play') return; const [wx, wy] = toWorld(sx, sy), o = hitObj(wx, wy);
      if (o && o.tg && !found.has(o.tg)) { found.add(o.tg); totFound++; const bonus = 300; pts += bonus; marks.push({ x: o.x, y: o.y - (o.k === 'person' ? PH / 2 : 8), ok: true, t: .6 }); rings = rings.filter((r) => r.o !== o); tone(784, .08, 'triangle', .06); tone(1175, .12, 'triangle', .05, .07); buzz(15); say(`${WHO[o.tg].n}을(를) 찾았어요! +${bonus}`);
        if (o.tg === 'altar') play('chime', .35); renderTray(); if (found.size >= ROUNDS[ri].find.length) roundEnd(true); }
      else if (o && (o.k === 'person' || o.k === 'altar' || o.k === 'statue')) { wrong++; pts = Math.max(0, pts - 25); marks.push({ x: wx, y: wy, ok: false, t: .7 }); tone(196, .1, 'square', .04); buzz(30); if (o.k === 'altar') say(`‘${o.lab}’ 제단이에요`); else if (o.k === 'statue') say('돌로 만든 우상이에요'); } };
    cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture && cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size === 1) { downAt = [e.clientX, e.clientY, performance.now()]; moved = 0; } else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z }; downAt = null; } });
    cv.addEventListener('pointermove', (e) => { if (!ptrs.has(e.pointerId)) return; const p0 = ptrs.get(e.pointerId), dx = e.clientX - p0[0], dy = e.clientY - p0[1]; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptrs.size === 2 && pinch) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomAt(pinch.z * d / pinch.d / z, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
      else if (ptrs.size === 1) { moved += Math.abs(dx) + Math.abs(dy); cx -= dx / z; cy -= dy / z; clampCam(); } });
    const up = (e) => { if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null;
      if (downAt && ptrs.size === 0 && moved < 10 && performance.now() - downAt[2] < 450) { const now = performance.now(); if (now - lastTap < 300 && mode === 'play') { zoomAt(z < zmin() * 1.8 ? 2 : .5, e.clientX, e.clientY); lastTap = 0; } else { lastTap = now; tapAt(e.clientX, e.clientY); } } downAt = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); }, { passive: false });

    const hint = () => { if (mode !== 'play' || hintLeft <= 0) return; const o = targets.find((t) => !found.has(t.tg)); if (!o) return; hintLeft--; hints++; pts = Math.max(0, pts - 150); const jx = o.x + RN(-30, 30), jy = o.y - 14 + RN(-20, 20); rings.push({ x: jx, y: jy, r: 70, o, t: 3.2 }); cx = jx; cy = jy; clampCam(); say('이 근처에 있어요 (−150)'); renderTray(); };

    /* ===== 흐름 ===== */
    const ov = (h) => { root.querySelectorAll('.ov').forEach((o) => o.remove()); const o = el('div', 'ov'), d = el('div'); d.innerHTML = h; o.appendChild(d); root.appendChild(o); return d; };
    const clearOv = () => root.querySelectorAll('.ov').forEach((o) => o.remove());
    const whoRow = (keys) => { const r = el('div', 'who'); keys.forEach((k) => r.appendChild(thumb(k))); return r; };
    const menu = () => { mode = 'menu'; window.__mgMusic = 'town'; const d = ov('<p class="c2">사도 17,16-34</p><h2>아테네에서 찾아라</h2><p>우상으로 가득한 아테네.<br>북적이는 그림 속에서 <b>‘알지 못하는 신에게’</b> 제단과<br>사람들을 찾아 눌러요.</p>'); d.appendChild(whoRow(['altar', 'paul', 'dion', 'dam']));
      const p = el('div'); p.innerHTML = `<p class="c2">손가락으로 밀어 둘러보고, 두 손가락이나 두 번 눌러 크게 봐요.<br>제단 이름표는 크게 해야 읽혀요. 세 판, 판마다 더 북적여요.</p>${rec.best ? `<p>내 최고 기록 ${rec.best}점</p>` : ''}`; d.appendChild(p);
      d.append(mkb('시작하기', 'go', () => { ri = 0; pts = 0; wrong = 0; hints = 0; totFound = 0; totNeed = 0; startRound(); })); if (!ALL) d.append(mkb('이야기로 넘어가기', 'sub', () => done())); };
    const startRound = () => { clearOv(); build(); const S = ROUNDS[ri]; mode = 'intro'; const d = ov(`<p class="c2">${ri + 1}번째 판</p><h2>${S.name}</h2><p>${S.t}초 안에 찾아요</p>`); d.appendChild(whoRow(S.find)); d.append(mkb('찾으러 가기', 'go', () => { clearOv(); mode = 'play'; renderTray(); })); };
    const roundEnd = (all) => { if (mode !== 'play') return; mode = 'between'; const tb = all ? Math.round(left) * 8 : 0; pts += tb; renderTray();
      if (!all) { for (const o of targets) if (!found.has(o.tg)) rings.push({ x: o.x, y: o.y - 12, r: 26, o, t: 9 }); say('시간이 다 됐어요 — 여기 있었어요'); } else say(`다 찾았어요! 남은 시간 +${tb}`);
      setTimeout(() => { if (dead) return; rings = []; if (ri < ROUNDS.length - 1) { ri++; startRound(); } else result(); }, all ? 1600 : 2600); };
    let sc = 1 / 3;
    const result = () => { mode = 'over'; if (A.score) A.score(pts); const r = totFound / Math.max(1, totNeed), s = r >= 1 ? 3 : r >= .7 ? 2 : 1, nb = pts > (rec.best || 0); sc = Math.max(sc, s / 3); if (nb) { rec.best = pts; try { localStorage.setItem(SK, JSON.stringify(rec)); } catch (e) {} }
      const d = ov(`<div class="st" aria-label="별 ${s}개">${'★'.repeat(s)}${'☆'.repeat(3 - s)}</div><h2>${s === 3 ? '모두 찾았어요' : '아테네를 다 둘러봤어요'}</h2><div class="sc">${pts}점</div><p>${totFound}/${totNeed} 찾음 · 힌트 ${hints}번 · 잘못 누름 ${wrong}번${nb ? '<br><b>새 최고 기록!</b>' : ''}</p><p class="c2">“여러분이 알지 못하고 섬기는 그분을 내가 여러분에게 선포하려고 합니다.” (사도 17,23)</p>`);
      d.append(mkb(ALL ? '다시 하기' : '이야기로 넘어가기', 'go', () => (ALL ? menu() : done()))); if (!ALL) d.append(mkb('한 번 더 하기', 'sub', () => menu())); };
    const pause = () => { if (mode !== 'play') { if (mode === 'menu' && !ALL) done(); return; } mode = 'pause'; const d = ov('<h2>잠시 멈춤</h2>'); d.append(mkb('계속하기', 'go', () => { clearOv(); mode = 'play'; }), mkb('처음부터 다시', 'sub', () => menu()), mkb(ALL ? '처음 화면으로' : '이야기로 넘어가기', 'sub', () => (ALL ? menu() : done()))); };
    const vis = () => { if (document.visibilityState !== 'visible') pause(); }; document.addEventListener('visibilitychange', vis); addEventListener('resize', fit);
    const close = () => { dead = true; cancelAnimationFrame(raf); removeEventListener('resize', fit); document.removeEventListener('visibilitychange', vis); root.remove(); window.__mgMusic = ''; };
    const done = () => { if (A.q && A.W) { const im = pic('bg/agora'); if (im) A.q.drawImage(im, 0, 0, A.W, A.H); } close(); A.finish(sc, true, sc >= 1 ? '아테네의 수많은 우상 사이에서 그 제단을 찾았어요. 바오로는 바로 거기서 하느님을 전했어요.' : '북적이는 아테네를 끝까지 둘러보았어요. 알지 못하는 분을 알려 주려고요.'); };

    const frame = (now) => { if (dead) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; tt += dt;
      if (mode === 'play') { left -= dt; if (left <= 0) { left = 0; roundEnd(false); } }
      for (const o of objs) if (o.walk && mode !== 'menu') { o.x += o.walk.v * dt * (o.f ? -1 : 1); if (o.x < o.walk.a) { o.x = o.walk.a; o.f = false; } if (o.x > o.walk.b) { o.x = o.walk.b; o.f = true; } }
      for (const m of marks) m.t -= dt; marks = marks.filter((m) => m.ok || m.t > 0); for (const r0 of rings) r0.t -= dt; rings = rings.filter((r0) => r0.t > 0);
      if (toastT > 0) { toastT -= dt; if (toastT <= 0) toast.style.opacity = 0; }
      const S = ROUNDS[ri]; hud.querySelector('.bar i').style.width = (100 * left / S.t) + '%'; hud.querySelector('.bar i').style.background = left < 10 ? '#e2705c' : '#e2b65c'; hud.querySelector('.pt').textContent = pts;
      draw(); };
    window.__play = Object.assign(window.__play || {}, { win: () => { sc = 1; done(); } });
    window.__ag = { get mode() { return mode; }, get ri() { return ri; }, get pts() { return pts; }, targets: () => targets.map((o) => ({ tg: o.tg, x: o.x, y: o.y - (o.k === 'person' ? PH / 2 : 6), found: found.has(o.tg) })), screenOf: (x, y) => [W / 2 + (x - cx) * z, (H - trayH()) / 2 + (y - cy) * z], focus: (x, y, k) => { z = zmin() * (k || 2); cx = x; cy = y; clampCam(); }, tapAt };
    fit(); menu(); raf = requestAnimationFrame(frame);
  };
  window.PAUL_MINI_AT.athens = { before: { place: '아레오파고스' }, step: { play: 'altar', title: '아테네에서 찾아라', desc: '북적이는 아테네 그림을 밀고 크게 해 보며 ‘알지 못하는 신에게’ 제단과 사람들을 찾아요.', cite: '사도 17,16-34', bg: 'agora' } };
})();
