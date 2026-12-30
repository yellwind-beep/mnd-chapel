/* 바오로의 길 새 놀이 '아테네에서 찾아라' (아테네, 사도 17,16-34) — 이 파일만 고치면 된다(작업 창: game/altar 브랜치). 공통 도구는 _kit.js(PaulKit).
   '월리를 찾아라'식: 사람·우상·제단으로 북적이는 아테네 그림을 손가락으로 밀고(두 손가락·두 번 누르기로 크게) 찾을 것을 눌러 찾는다.
   세 판(아고라 광장 → 아레오파고스 언덕 → 큰 장터), 판마다 더 북적인다. 제단 이름표는 크게 해야 읽힌다. 힌트는 판마다 1번(점수 깎임).
   찾을 것: 알지 못하는 신의 제단(17,23), 바오로, 디오니시오·다마리스(17,34), 에피쿠로스·스토아 철학자(17,18).
   사람·우상·제단은 서로 겹치지 않게 놓고(hits), 사람들은 제자리 둘레를 조금씩 거닐되 부딪힐 것 같으면 멈추고 돌아선다(roam).
   옷은 자연 염색 빛깔로만 물들인다(DYE) — 살빛·머리빛은 건드리지 않는다.
   화면은 이 파일이 스스로 전체 화면으로 띄운다. 이번 달 순위: A.score(점수). 최고 기록: localStorage paul-altar2 */
(function () {
  const M = window.PaulMinis; const { img } = window.PaulKit; const B = () => window.PAUL_BASE || '../';
  const WW = 860, WH = 520, GY = 168; /* 그림 세상 크기와 광장이 시작되는 높이 */
  const ROUNDS = [
    { name: '아고라 광장', t: 75, crowd: 40, altars: 7, statues: 4, trees: 5, stalls: 3, find: ['altar', 'paul', 'dion'] },
    { name: '아레오파고스 언덕', t: 90, crowd: 58, altars: 10, statues: 6, trees: 6, stalls: 4, find: ['altar', 'epi', 'sto', 'dam'] },
    { name: '아테네 큰 장터', t: 100, crowd: 84, altars: 13, statues: 8, trees: 7, stalls: 6, find: ['altar', 'paul', 'dion', 'dam'] }];
  const WHO = { paul: { s: 'paul_arms_hd', n: '바오로' }, dion: { s: 'gaius_hd', n: '디오니시오' }, dam: { s: 'lydia_hd', n: '다마리스' }, epi: { s: 'simeon_hd', n: '에피쿠로스 학파' }, sto: { s: 'ananias_hd', n: '스토아 학파' }, altar: { n: '알지 못하는 신의 제단' } };
  const CROWD = ['t_beard_hd', 't_cloth_hd', 't_young_hd', 't_woman_hd', 't_girl_hd', 't_boy_hd', 't_old_hd', 't_cape_hd', 'me_m_hd', 'me_f_hd', 'aquila_hd', 'mark_hd', 'luke_hd', 'demet_hd', 'eutych_hd', 'prisc_hd', 'tim_hd', 't_beard_arms_hd', 't_cloth_arms_hd', 't_young_arms_hd', 't_soldier_hd', 'crip_hd', 'jailer_hd', 'barn_hd', 'silas_hd', 'peter_hd', 'julius_hd', 'priest_hd', 'saul_hd', 'me_m_hd', 'me_f_hd', 't_woman_hd', 't_old_hd', 't_cloth_hd', 't_beard_hd', 't_young_hd'];
  /* 걷는 그림이 따로 있는 사람: 걸을 때만 바꿔 그린다 */
  const WALKS = ['me_m_hd', 'me_f_hd', 't_woman_hd', 't_old_hd', 't_cloth_hd', 't_beard_hd', 't_young_hd'], walkOf = (s) => WALKS.includes(s) ? s.replace('_hd', '_walk_hd') : null;
  const SITTERS = ['t_cloth_sit_hd', 't_young_sit_hd', 't_beard_sit_hd', 'aquila_sit_hd', 'me_m_sit_hd', 'me_f_sit_hd', 't_woman_kneel_hd', 't_old_kneel_hd', 'me_m_kneel_hd', 'crip_sit_hd'];
  /* 찾을 사람과 닮은 사람(헷갈리게) */
  const LOOK = { paul: ['saul_hd', 'barn_hd', 'silas_hd', 'peter_hd', 'aquila_hd'], dion: ['julius_hd', 'priest_hd', 'jailer_hd', 'gaius_x'].filter((x) => x !== 'gaius_x'), dam: ['prisc_hd', 't_woman_hd', 'me_f_hd', 't_woman_hd'], epi: ['t_old_hd', 'priest_hd'], sto: ['t_beard_hd', 't_old_hd', 'demet_hd'] };
  const GODS = ['제우스', '아테나', '아폴론', '헤르메스', '아레스', '포세이돈', '아르테미스', '헤라', '디오니소스', '데메테르', '헤파이스토스', '아프로디테', '니케', '헤스티아'];
  /* 옷 물감 [색상, 진하기, 밝기]: 쪽빛·꼭두서니·황토·올리브·자주·삼베 */
  const DYE = [[212, .42, 1], [352, .42, .95], [28, .42, 1], [95, .25, .95], [275, .24, 1], [40, .3, 1.35]];
  const GREEN = /^(t_|me_)/; /* 원본 옷이 형광 초록인 그림: 반드시 물들인다 */
  const PH = 34; /* 사람 키(세상 픽셀) */
  const CSS = `.ag{position:fixed;inset:0;z-index:9000;background:#1d1a14;color:#fff6e2;font:16px/1.5 'Noto Sans KR',system-ui,sans-serif;word-break:keep-all;user-select:none;-webkit-user-select:none;overflow:hidden;touch-action:none}
.ag .c{position:absolute;inset:0;width:100%;height:100%}
.ag .x{position:absolute;z-index:3;left:calc(8px + env(safe-area-inset-left));top:calc(8px + env(safe-area-inset-top));width:44px;height:44px;border:0;border-radius:22px;background:#1a140ccc;color:#fff6e2;font-size:20px}
.ag .hud{position:absolute;z-index:2;left:60px;right:10px;top:calc(8px + env(safe-area-inset-top));display:flex;align-items:center;gap:10px;pointer-events:none}
.ag .hud .nm{font-weight:900;font-size:15px;text-shadow:0 1px 2px #000;white-space:nowrap}.ag .hud .bar{flex:1;height:8px;border-radius:4px;background:#ffffff26;overflow:hidden}.ag .hud .bar i{display:block;height:100%;background:#e2b65c;border-radius:4px}.ag .hud .pt{font-weight:900;color:#ffe2a8;text-shadow:0 1px 2px #000;font-variant-numeric:tabular-nums}
.ag .tray{position:absolute;z-index:2;left:0;right:0;bottom:0;padding:8px 8px calc(8px + env(safe-area-inset-bottom));background:linear-gradient(#0000,#140f08ee 30%);display:flex;gap:6px;align-items:stretch;justify-content:center}
.ag .tgt{flex:1 1 0;min-width:0;max-width:112px;height:104px;box-sizing:border-box;background:#2a2116;border:2px solid #8a6f45;border-radius:12px;padding:5px 2px 4px;text-align:center;font-size:12px;line-height:1.22;font-weight:700;color:#fff6e2;position:relative;display:flex;flex-direction:column;align-items:center}
.ag .tgt canvas{display:block;flex:0 0 auto;width:52px;height:56px;image-rendering:pixelated}.ag .tgt span{flex:1;display:flex;align-items:center;justify-content:center;width:100%;white-space:pre-line}.ag .tgt.al span{flex:0 0 auto;width:auto;margin:auto 0;padding:1px 2px 2px;white-space:pre;font-size:11.5px;letter-spacing:-.6px;background:#f4ead2;color:#3e2f20;border:1px solid #8a7656;border-radius:2px}
.ag .tgt.ok{border-color:#ffd27a;background:#4a3a16}.ag .tgt.ok:after{content:'✓';position:absolute;right:3px;top:1px;width:20px;height:20px;border-radius:10px;background:#ffd27a;color:#2a2116;font-size:14px;line-height:20px;font-weight:900}
.ag .hint{flex:0 0 auto;min-width:58px;height:104px;border:0;border-radius:14px;background:#e2b65c;color:#1f2a30;font-weight:900;font-size:13px;line-height:1.15;box-shadow:0 3px 0 #8a6420}.ag .hint:disabled{background:#5a4c34;color:#a99a80;box-shadow:none}
.ag .zm{position:absolute;z-index:2;right:10px;display:flex;flex-direction:column;gap:6px}.ag .zm button{width:44px;height:44px;border:0;border-radius:22px;background:#1a140ccc;color:#fff6e2;font-size:22px;font-weight:900}
.ag .ov{position:absolute;inset:0;z-index:4;background:#120d06e8;overflow:auto;display:flex;padding:16px;touch-action:auto}.ag .ov>div{margin:auto;width:min(100%,420px);text-align:center}
.ag h2{font:900 30px/1.25 'Noto Serif KR',serif;margin:0 0 8px}.ag p{margin:8px 0}.ag .c2{font-size:14px;color:#d8c8a8}.ag .st{font-size:52px;line-height:1.1;letter-spacing:4px;color:#ffc93d}.ag .sc{font-size:34px;font-weight:900;font-variant-numeric:tabular-nums}
.ag .go{width:100%;min-height:54px;border:0;border-radius:16px;background:#e2b65c;color:#1f2a30!important;font-weight:900;font-size:18px;margin-top:12px;box-shadow:0 4px 0 #8a6420}.ag .go:active{transform:translateY(3px);box-shadow:none}.ag .sub{width:100%;min-height:46px;border:0;background:none;color:#fff6e2;font-size:16px;margin-top:6px;text-decoration:underline;text-underline-offset:4px}
.ag .who{display:flex;gap:6px;justify-content:center;margin:10px 0}
@media (max-height:430px){.ag .tgt,.ag .hint{height:84px}.ag .tgt canvas{width:39px;height:42px}}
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
    ['bg/agora', 'spr/mg/altar', 'spr/mg/olive', 'spr/mg/cypress', ...CROWD.map((s) => 'spr/' + s), ...SITTERS.map((s) => 'spr/' + s), ...[].concat(...Object.values(LOOK)).map((s) => 'spr/' + s), ...WALKS.map((s) => 'spr/' + walkOf(s)), ...Object.values(WHO).filter((w) => w.s).map((w) => 'spr/' + w.s)].forEach(pic);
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
    /* 차지하는 네모(세상 픽셀): 그림이 보이는 크기에 맞춤. 제단은 아래 이름표까지 */
    const LW = (t) => t.length * 4.9 + 6;
    const box = (o, x = o.x, y = o.y) => { let hw = 8, t = 35, b = 2; if (o.k === 'person') { if (/_arms_/.test(o.s)) hw = 12; else if (/demet|peter|silas/.test(o.s)) hw = 10; if (o.sit) { hw = 10; t = 25; } } else if (o.k === 'altar') { hw = Math.max(12, LW(o.lab) / 2 + 1); t = 22; b = 10; } else if (o.k === 'statue') { hw = 10; t = 49; } else if (o.k === 'tree') { hw = o.s === 'olive' ? 17 : 8; t = o.s === 'olive' ? 38 : 44; } else if (o.k === 'stall') { hw = 26; t = 35; } return [x - hw, y - t, x + hw, y + b]; };
    /* 겹치나: 사람끼리는 앞사람 머리가 뒷사람 발치에 살짝 닿는 것까지만 */
    const hits = (o, x, y) => { const a = box(o, x, y); for (const p of objs) { if (p === o) continue; const b = box(p), sl = o.k === 'person' && p.k === 'person' ? 7 : 2; if (a[0] < b[2] - 1 && a[2] > b[0] + 1 && a[1] < b[3] - sl && a[3] > b[1] + sl) return p; } return null; };
    /* 빈자리에 놓기. 없으면 놓지 않는다(찾을 것은 자리가 날 때까지 다른 사람을 비킨다) */
    const put = (o, tries = 260, near) => { const hw = (box(o, 0, 0)[2]), top = o.k === 'person' ? GY + 34 : GY + 30; for (let i = 0; i < tries; i++) { const x = near ? near[0] + RN(-near[2], near[2]) : RN(hw + 4, WW - hw - 4), y = near ? near[1] + RN(-near[3], near[3]) : RN(top, WH - 10); if (x < hw + 2 || x > WW - hw - (o.tg ? 74 : 2) || /* 찾을 것은 오른쪽 +/− 단추 뒤에 숨지 않게 */ y < top || y > WH - 10 || hits(o, x, y)) continue; o.x = o.hx = x; o.y = o.hy = y; objs.push(o); return o; } return null; };
    const build = () => { const S = ROUNDS[ri]; objs = []; targets = []; found = new Set(); marks = []; rings = []; left = S.t; hintLeft = 1; ground = null;
      for (let i = 0; i < S.stalls; i++) put({ k: 'stall', x: 0, y: 0, c: pick(['#b0563c', '#3f7296', '#b8963c', '#64824a', '#7c4a78']) });
      for (let i = 0; i < S.trees; i++) put({ k: 'tree', x: 0, y: 0, s: R() < .6 ? 'olive' : 'cypress' });
      for (let i = 0; i < S.statues; i++) put({ k: 'statue', x: 0, y: 0, s: pick(CROWD.filter((s) => !/soldier|boy|girl/.test(s))), f: R() < .5 });
      const gods = GODS.slice().sort(() => R() - .5), decoy = ['알지 못하는 신들에게', '알려진 신에게', '모든 신에게', '알 수 없는 영에게'];
      const man = (sp, more) => Object.assign({ k: 'person', x: 0, y: 0, s: sp, dye: GREEN.test(sp) ? Math.floor(R() * DYE.length) : R() < .5 ? Math.floor(R() * DYE.length) : -1, f: R() < .5, ph: R() * 6, wt: RN(0, 4) }, more);
      for (const key of S.find) { const o = key === 'altar' ? { k: 'altar', x: 0, y: 0, lab: '알지 못하는 신에게', tg: key } : man(WHO[key].s, { dye: -1, tg: key }); if (!put(o, 4000)) { o.x = o.hx = WW / 2; o.y = o.hy = WH - 20; objs.push(o); } targets.push(o); }
      for (let i = 0; i < S.altars; i++) put({ k: 'altar', x: 0, y: 0, lab: i < ri * 2 ? decoy[i % decoy.length] : gods[i % gods.length] + '에게' });
      const tgS = S.find.map((k) => WHO[k].s).filter(Boolean), pool = CROWD.filter((c) => !tgS.includes(c));
      /* 닮은 사람: 찾을 사람마다 판이 갈수록 더 많이 */
      for (const key of S.find) if (LOOK[key]) for (let i = 0; i < 2 + ri * 2; i++) put(man(pick(LOOK[key])));
      /* 이야기 나누는 무리: 겹치지 않게 나란히, 서로 마주 본다 */
      for (let gi = 0; gi < 4 + ri * 2; gi++) { const h = put(man(pick(pool), { chat: 1 })); if (!h) continue; for (let k = 0; k < 1 + Math.floor(R() * 2); k++) { const p = put(man(pick(pool), { chat: 1 }), 60, [h.x, h.y, 26, 8]); if (p) { p.f = p.x > h.x; h.f = p.x < h.x; } } }
      /* 앉거나 무릎 꿇은 사람 */
      for (let i = 0; i < 4 + ri * 3; i++) put(man(pick(SITTERS), { sit: 1 }));
      for (let i = 0; i < S.crowd; i++) put(man(pick(pool)), 120);
      totNeed += S.find.length; renderTray(); hud.querySelector('.nm').textContent = `${ri + 1}/3 · ${S.name}`; z = zmin(); cx = WW / 2; cy = WH / 2; clampCam(); };

    /* 조금씩 거닐기: 쉬었다가 제자리 둘레 가까운 곳으로. 누군가와 겹칠 것 같으면 멈추고 다른 데로. 찾은 사람은 그 자리에 선다 */
    const roam = (dt) => { for (const o of objs) { if (o.k !== 'person' || o.sit || (o.tg && found.has(o.tg))) { o.go = null; continue; }
        if (!o.go) { o.wt -= dt; if (o.wt > 0) continue; if (o.chat) { if (R() < .3) o.f = !o.f; o.wt = RN(3, 7); continue; } const x = Math.max(16, Math.min(WW - 16, o.hx + RN(-38, 38))), y = Math.max(GY + 34, Math.min(WH - 10, o.hy + RN(-12, 12))); if (Math.abs(x - o.x) < 8) { o.wt = .3; continue; } o.go = [x, y, RN(7, 11), 6]; o.f = x < o.x; }
        const t = o.go, dx = t[0] - o.x, dy = t[1] - o.y, d = Math.hypot(dx, dy), v = t[2] * dt; t[3] -= dt; if (d <= v || t[3] < 0) { o.go = null; o.wt = RN(1, 4.5); continue; } const nx = o.x + dx / d * v, ny = o.y + dy / d * v; if (hits(o, nx, ny)) { o.go = null; o.wt = RN(.5, 1.8); continue; } o.x = nx; o.y = ny; } };

    /* 광장 바닥과 뒤 배경은 한 번만 그려 둔다 */
    const drawGround = () => { const c = document.createElement('canvas'); c.width = WW * 2; c.height = WH * 2; const q = c.getContext('2d'); q.scale(2, 2); q.imageSmoothingEnabled = false;
      const sk = q.createLinearGradient(0, 0, 0, GY); sk.addColorStop(0, '#8cc4e8'); sk.addColorStop(1, '#f0dcb0'); q.fillStyle = sk; q.fillRect(0, 0, WW, GY);
      const bg = pic('bg/agora'); if (bg) { const h = GY + 24, w = bg.width * h / bg.height; for (let x = 0; x < WW; x += w - 1) q.drawImage(bg, x, 0, w, h); }
      const base = ['#d9c7a0', '#d2bf96', '#cdb88e', '#dccba6', '#c8b388']; for (let y = GY; y < WH; y += 12) for (let x = ((y / 12) % 2) * -9; x < WW; x += 18) { q.fillStyle = base[(Math.abs(x * 7 + y * 3) >> 2) % 5]; q.fillRect(x + .5, y + .5, 17, 11); q.fillStyle = 'rgba(255,248,230,.25)'; q.fillRect(x + .5, y + .5, 17, 1); }
      const sh = q.createLinearGradient(0, GY, 0, GY + 30); sh.addColorStop(0, 'rgba(60,40,20,.35)'); sh.addColorStop(1, 'rgba(60,40,20,0)'); q.fillStyle = sh; q.fillRect(0, GY, WW, 30); ground = bg ? c : null; return c; };
    /* 우상: 사람 그림을 돌빛으로 바꿔 둔다(필터를 못 쓰는 휴대폰도 같게) */
    const statueImg = (s) => { if (statueC.has(s)) return statueC.get(s); const im = pic('spr/' + s); if (!im) return null; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const q = c.getContext('2d'); q.drawImage(im, 0, 0); try { const d = q.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { const v = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11, w = 120 + v * .55; p[i] = w * 1.02; p[i + 1] = w; p[i + 2] = w * .92; } q.putImageData(d, 0, 0); } catch (e) { return im; } statueC.set(s, c); return c; };

    /* 옷 물들이기: 살빛·머리빛·가죽(누런빛~붉은빛)은 두고 초록~보라 옷만 자연 염색 빛깔로(필터 없이 픽셀로, 한 번만) */
    const dyeC = new Map(); const tint = (s, dy) => { if (dy == null || dy < 0) return pic('spr/' + s); const key = s + '|' + dy; if (dyeC.has(key)) return dyeC.get(key); const im = pic('spr/' + s); if (!im) return null; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const q = c.getContext('2d'); q.drawImage(im, 0, 0);
      try { const d = q.getImageData(0, 0, c.width, c.height), p = d.data, [dh, ds, dl] = DYE[dy]; for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const r = p[i] / 255, gg = p[i + 1] / 255, b = p[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), dd = mx - mn; if (dd < .1) continue; let h = mx === r ? ((gg - b) / dd) % 6 : mx === gg ? (b - r) / dd + 2 : (r - gg) / dd + 4; h = (h * 60 + 360) % 360; if (h < 52 || h > 335) continue;
          const l0 = (mx + mn) / 2, sat = Math.min(ds, dd / Math.max(.01, 1 - Math.abs(2 * l0 - 1)) * .8 + .05), l = Math.min(.9, l0 * .95 * dl + .02), C = (1 - Math.abs(2 * l - 1)) * sat, hh = dh / 60, X = C * (1 - Math.abs(hh % 2 - 1)), m = l - C / 2, [r1, g1, b1] = [[C, X, 0], [X, C, 0], [0, C, X], [0, X, C], [X, 0, C], [C, 0, X]][Math.floor(hh) % 6]; p[i] = (r1 + m) * 255; p[i + 1] = (g1 + m) * 255; p[i + 2] = (b1 + m) * 255; } q.putImageData(d, 0, 0); } catch (e) { return im; } dyeC.set(key, c); return c; };
    const spr = (im, x, y, h, f) => { if (!im) return; const w = h * im.width / im.height; g.save(); g.translate(x, y); if (f) g.scale(-1, 1); g.drawImage(im, -w / 2, -h, w, h); g.restore(); };
    const shadow = (x, y, rx) => { g.fillStyle = 'rgba(40,25,10,.28)'; g.beginPath(); g.ellipse(x, y, rx, rx * .32, 0, 0, 7); g.fill(); };
    const drawObj = (o) => { const x = o.x, y = o.y;
      if (o.k === 'person') { const go = !!o.go, bob = go ? Math.abs(Math.sin(tt * 6 + o.ph)) * 1.2 : Math.abs(Math.sin(tt * 1.6 + o.ph)) * .5; shadow(x, y, 7); const wk = go && walkOf(o.s), im = wk && tint(wk, o.dye); if (im) { const fr = Math.floor(tt * 7 + o.ph) % 8, h = PH * 1.18; g.save(); g.translate(x, y + 2); if (o.f) g.scale(-1, 1); g.drawImage(im, (fr % 4) * 128, Math.floor(fr / 4) * 128, 128, 128, -h / 2, -h, h, h); g.restore(); } else spr(tint(o.s, o.dye), x, y - (o.sit ? 0 : bob) + 2, PH * 1.18, o.f); }
      else if (o.k === 'altar') { shadow(x, y, 11); spr(pic('spr/mg/altar'), x, y + 1, 22); g.font = "700 5.2px 'Noto Sans KR',sans-serif"; const tw = g.measureText(o.lab).width + 4; g.fillStyle = '#f4ead2'; g.fillRect(x - tw / 2, y + 2, tw, 7); g.strokeStyle = '#8a7656'; g.lineWidth = .5; g.strokeRect(x - tw / 2, y + 2, tw, 7); g.fillStyle = '#3e2f20'; g.textAlign = 'center'; g.fillText(o.lab, x, y + 7.3); g.textAlign = 'left'; }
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
    const thumb = (key) => { const c = el('canvas'); c.width = 104; c.height = 112; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; const im = pic(key === 'altar' ? 'spr/mg/altar' : 'spr/' + WHO[key].s);
      if (im) { let bx = [0, 0, im.width, im.height]; try { const t = document.createElement('canvas'); t.width = im.width; t.height = im.height; const k = t.getContext('2d'); k.drawImage(im, 0, 0); const p = k.getImageData(0, 0, t.width, t.height).data; let x0 = 1e4, y0 = 1e4, x1 = 0, y1 = 0; for (let y = 0; y < t.height; y++) for (let x = 0; x < t.width; x++) if (p[(y * t.width + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (x1 > x0) bx = [x0, y0, x1 - x0 + 1, y1 - y0 + 1]; } catch (e) {}
        const s = Math.min(100 / bx[2], (key === 'altar' ? 80 : 106) / bx[3]), w = bx[2] * s, h = bx[3] * s; q.drawImage(im, bx[0], bx[1], bx[2], bx[3], 52 - w / 2, 110 - h, w, h); } else setTimeout(() => { if (!dead && c.isConnected) c.replaceWith(thumb(key)); }, 400); return c; };
    const card = (key, ok) => { const d = el('div', 'tgt' + (ok ? ' ok' : '') + (key === 'altar' ? ' al' : '')); d.append(thumb(key), el('span', '', key === 'altar' ? '알지 못하는\n신에게' : WHO[key].n.replace(' ', '\n'))); d.setAttribute('aria-label', WHO[key].n + (ok ? ' 찾음' : '')); return d; };
    const jo = (n) => n + ((n.charCodeAt(n.length - 1) - 0xAC00) % 28 ? '을' : '를');
    const renderTray = () => { tray.innerHTML = ''; for (const key of ROUNDS[ri].find) tray.appendChild(card(key, found.has(key)));
      const h = mkb(`💡 힌트\n${hintLeft}번`, 'hint', () => hint(), '힌트'); h.style.whiteSpace = 'pre-line'; h.disabled = hintLeft <= 0 || mode !== 'play'; tray.appendChild(h); };
    let toastT = 0; const say = (s) => { toast.textContent = s; toast.style.opacity = 1; toastT = 1.6; };

    /* ===== 누르기·밀기·크게 ===== */
    const ptrs = new Map(); let pinch = null, downAt = null, moved = 0, lastTap = 0;
    const hitObj = (wx, wy) => { let best = null, bd = 1e9; for (const o of objs) { const top = o.k === 'person' ? o.y - PH : o.k === 'altar' ? o.y - 20 : o.k === 'statue' ? o.y - 50 : o.y - 40, hw = o.k === 'person' ? 9 : o.k === 'altar' ? 12 : 12;
        if (wx > o.x - hw && wx < o.x + hw && wy > top && wy < o.y + (o.k === 'altar' ? 9 : 3)) { const d = Math.abs(wx - o.x) + Math.abs(wy - (o.y + top) / 2) * .6 - o.y * .001; if (o.tg && !found.has(o.tg)) { return o; } if (d < bd) { bd = d; best = o; } } } return best; };
    const tapAt = (sx, sy) => { if (mode !== 'play') return; const [wx, wy] = toWorld(sx, sy), o = hitObj(wx, wy);
      if (o && o.tg && !found.has(o.tg)) { found.add(o.tg); totFound++; const bonus = 300; pts += bonus; marks.push({ x: o.x, y: o.y - (o.k === 'person' ? PH / 2 : 8), ok: true, t: .6 }); rings = rings.filter((r) => r.o !== o); tone(784, .08, 'triangle', .06); tone(1175, .12, 'triangle', .05, .07); buzz(15); say(`${jo(WHO[o.tg].n)} 찾았어요! +${bonus}`);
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
    const whoRow = (keys) => { const r = el('div', 'who'); keys.forEach((k) => r.appendChild(card(k))); return r; };
    const menu = () => { mode = 'menu'; window.__mgMusic = 'town'; const d = ov('<p class="c2">사도 17,16-34</p><h2>아테네에서 찾아라</h2><p>우상으로 가득한 아테네.<br>북적이는 사람들 속에서<br><b>‘알지 못하는 신에게’</b> 제단과<br>아래 사람들을 찾아 눌러요.</p>'); d.appendChild(whoRow(['altar', 'paul', 'dion', 'dam']));
      const p = el('div'); p.innerHTML = `<p class="c2">밀어서 둘러보고, 두 번 누르면 크게 보여요.<br>제단 글귀는 크게 해서 읽어 보세요.</p>${rec.best ? `<p>내 최고 기록 ${rec.best}점</p>` : ''}`; d.appendChild(p);
      d.append(mkb('시작하기', 'go', () => { ri = 0; pts = 0; wrong = 0; hints = 0; totFound = 0; totNeed = 0; startRound(); })); if (!ALL) d.append(mkb('이야기로 넘어가기', 'sub', () => done())); };
    const startRound = () => { clearOv(); build(); const S = ROUNDS[ri]; mode = 'intro'; const d = ov(`<p class="c2">${ri + 1}번째 판</p><h2>${S.name}</h2><p>${S.t}초 안에 찾아요</p>`); d.appendChild(whoRow(S.find)); d.append(mkb('찾으러 가기', 'go', () => { clearOv(); mode = 'play'; renderTray(); })); };
    const roundEnd = (all) => { if (mode !== 'play') return; mode = 'between'; const tb = all ? Math.round(left) * 8 : 0; pts += tb; renderTray();
      if (!all) { for (const o of targets) if (!found.has(o.tg)) rings.push({ x: o.x, y: o.y - 12, r: 26, o, t: 9 }); say('시간이 다 됐어요 — 여기 있었어요'); } else say(`다 찾았어요! 남은 시간 +${tb}`);
      setTimeout(() => { if (dead) return; rings = []; if (ri < ROUNDS.length - 1) { ri++; startRound(); } else result(); }, all ? 1600 : 2600); };
    let sc = 1 / 3;
    const result = () => { mode = 'over'; if (A.score) A.score(pts); const r = totFound / Math.max(1, totNeed), s = r >= 1 ? 3 : r >= .7 ? 2 : 1, nb = pts > (rec.best || 0); sc = Math.max(sc, s / 3); if (nb) { rec.best = pts; try { localStorage.setItem(SK, JSON.stringify(rec)); } catch (e) {} }
      const d = ov(`<div class="st" aria-label="별 ${s}개">${'★'.repeat(s)}${'☆'.repeat(3 - s)}</div><h2>${s === 3 ? '모두 찾았어요' : '아테네를 다 둘러봤어요'}</h2><div class="sc">${pts}점</div><p>${totFound}/${totNeed} 찾음 · 힌트 ${hints}번 · 잘못 누름 ${wrong}번${nb ? '<br><b>새 최고 기록!</b>' : ''}</p><p class="c2">“여러분이 알지 못하고 섬기는 그분을 내가 여러분에게 선포하려고 합니다.” (사도 17,23)</p>`);
      d.append(mkb(ALL ? '다시 하기' : '이야기로 넘어가기', 'go', () => (ALL ? menu() : done()))); if (!ALL) d.append(mkb('한 번 더 하기', 'sub', () => menu())); if (A.rankIn) A.rankIn(d, d.querySelector('button'), pts); /* 이번 달 순위 등록 칸을 이 결과 화면 안에 */ };
    const pause = () => { if (mode !== 'play') { if (mode === 'menu' && !ALL) done(); return; } mode = 'pause'; const d = ov('<h2>잠시 멈춤</h2>'); d.append(mkb('계속하기', 'go', () => { clearOv(); mode = 'play'; }), mkb('처음부터 다시', 'sub', () => menu()), mkb(ALL ? '처음 화면으로' : '이야기로 넘어가기', 'sub', () => (ALL ? menu() : done()))); };
    const vis = () => { if (document.visibilityState !== 'visible') pause(); }; document.addEventListener('visibilitychange', vis); addEventListener('resize', fit);
    const close = () => { dead = true; cancelAnimationFrame(raf); removeEventListener('resize', fit); document.removeEventListener('visibilitychange', vis); root.remove(); window.__mgMusic = ''; };
    const done = () => { { const im = pic('bg/agora'); const cv = A.q && A.q.canvas; if (cv && cv.width && im) { const CW = cv.width, CH = cv.height, s = Math.max(CW / im.width, CH / im.height), w = im.width * s, h = im.height * s; A.q.save(); A.q.setTransform(1, 0, 0, 1, 0, 0); A.q.imageSmoothingEnabled = false; A.q.drawImage(im, (CW - w) / 2, CH - h, w, h); A.q.restore(); } /* 결과 카드 뒤 그림 칸을 화면 배율과 상관없이 꽉 채움 */ } close(); A.finish(sc, true, sc >= 1 ? '아테네의 수많은 우상 사이에서 그 제단을 찾았어요. 바오로는 바로 거기서 하느님을 전했어요.' : '북적이는 아테네를 끝까지 둘러보았어요. 알지 못하는 분을 알려 주려고요.'); };

    const frame = (now) => { if (dead) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; tt += dt;
      if (mode === 'play') { left -= dt; if (left <= 0) { left = 0; roundEnd(false); } }
      if (mode === 'play') roam(dt);
      for (const m of marks) m.t -= dt; marks = marks.filter((m) => m.ok || m.t > 0); for (const r0 of rings) r0.t -= dt; rings = rings.filter((r0) => r0.t > 0);
      if (toastT > 0) { toastT -= dt; if (toastT <= 0) toast.style.opacity = 0; }
      const S = ROUNDS[ri]; hud.querySelector('.bar i').style.width = (100 * left / S.t) + '%'; hud.querySelector('.bar i').style.background = left < 10 ? '#e2705c' : '#e2b65c'; hud.querySelector('.pt').textContent = pts;
      draw(); };
    window.__play = Object.assign(window.__play || {}, { win: () => { sc = 1; done(); } });
    window.__ag = { /* 지금 겹친 짝의 수 */ overlaps: () => objs.filter((o) => o.k === 'person' && hits(o, o.x, o.y)).length, people: () => objs.filter((o) => o.k === 'person').length, moving: () => objs.filter((o) => o.go).length, skip: (n) => { ri = n; startRound(); }, get mode() { return mode; }, get ri() { return ri; }, get pts() { return pts; }, targets: () => targets.map((o) => ({ tg: o.tg, x: o.x, y: o.y - (o.k === 'person' ? PH / 2 : 6), found: found.has(o.tg) })), screenOf: (x, y) => [W / 2 + (x - cx) * z, (H - trayH()) / 2 + (y - cy) * z], focus: (x, y, k) => { z = zmin() * (k || 2); cx = x; cy = y; clampCam(); }, tapAt };
    fit(); menu(); raf = requestAnimationFrame(frame);
  };
  window.PAUL_MINI_AT.athens = { before: { place: '아레오파고스' }, step: { play: 'altar', title: '아테네에서 찾아라', desc: '북적이는 아테네 그림을 밀고 크게 해 보며 ‘알지 못하는 신에게’ 제단과 사람들을 찾아요.', cite: '사도 17,16-34', bg: 'agora' } };
})();

/* ── 놀이 정보 (공통 파일이 이것을 읽어 씀: 앨범 이름·태그·썸네일, 명예의 전당, 순위, 음악·효과음, 가로 화면) ──
   name: 이름(명예의 전당·관리자)  alias: 이야기 제목이 없을 때 앨범 이름  rank: 순위 서버 이름(영문자만, 기본=놀이 이름, 0이면 순위 없음)
   kind: '점수'(높을수록 위, 기본) / '시간'(빠를수록 위)  land: 가로 큰 화면  side: 큰 화면 양옆 버튼 안내  music·sfx: 시작할 때 음악·효과음
   thumb: 앨범 그림(bg/<thumb>.png)  screen·t: 앨범 태그·걸리는 시간  order: 명예의 전당 순서  fame: 명예의 전당 줄을 직접 줄 때
   새 순위 놀이는 순위 서버(Apps Script)의 점수게임_·최소초·최대점에도 총괄 창이 한 줄 넣어야 기록이 올라가요. */
(window.PAUL_MINI_META = window.PAUL_MINI_META || {}).altar = {"name": "아테네에서 찾아라", "music": "town", "sfx": "crowd", "thumb": "th_altar", "screen": "전체 화면", "t": "약 4분", "order": 16};
