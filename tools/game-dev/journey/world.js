/* 바오로의 길 — 지중해 도트 지도. 해안선·강·호수·산맥은 Natural Earth(공개 자료)에서 가져와 도트풍으로 칠함 */
const PaulWorld = (() => {
  /* 지형(world-geo.js)은 첫 화면이 뜬 뒤에 받음 — 오기 전엔 바다만 그리고, 오면 setGeo()로 다시 그림 */
  let G = typeof WORLD_GEO !== 'undefined' ? WORLD_GEO : { land: [], lakes: [], rivers: [], mts: [] };
  const C = {
    jerusalem: ['예루살렘', 35.23, 31.78], damascus: ['다마스쿠스', 36.3, 33.51], tarsus: ['타르수스', 34.9, 36.92], antioch: ['안티오키아', 36.16, 36.2], seleucia: ['셀레우키아', 35.93, 36.12],
    salamis: ['살라미스', 33.9, 35.18], paphos: ['파포스', 32.41, 34.76], perge: ['페르게', 30.85, 36.96], attalia: ['아탈리아', 30.7, 36.88], pisidia: ['피시디아 안티오키아', 31.19, 38.3],
    iconium: ['이코니온', 32.49, 37.87], lystra: ['리스트라', 32.37, 37.58], derbe: ['데르베', 33.36, 37.35], troas: ['트로아스', 26.16, 39.75], neapolis: ['네아폴리스', 24.4, 40.93],
    philippi: ['필리피', 24.29, 41.01], thessalonica: ['테살로니카', 22.94, 40.64], berea: ['베로이아', 22.2, 40.52], athens: ['아테네', 23.73, 37.98], corinth: ['코린토', 22.88, 37.91],
    ephesus: ['에페소', 27.34, 37.94], miletus: ['밀레토스', 27.28, 37.53], rhodes: ['로도스', 28.22, 36.44], tyre: ['티로', 35.2, 33.27], caesarea: ['카이사리아', 34.89, 32.5],
    sidon: ['시돈', 35.37, 33.56], myra: ['미라', 29.98, 36.26], fairhavens: ['좋은 항구', 24.8, 34.93], malta: ['몰타', 14.4, 35.92], syracuse: ['시라쿠사', 15.29, 37.07],
    rhegium: ['레기온', 15.65, 38.11], puteoli: ['푸테올리', 14.12, 40.82], rome: ['로마', 12.48, 41.89]
  };
  const REGIONS = [['마케도니아', 22.6, 41.2], ['아카이아', 22.1, 37.5], ['아시아', 28.4, 38.9], ['갈라티아', 32.6, 39.4], ['리카오니아', 32.9, 38.1], ['킬리키아', 34.4, 37.3], ['시리아', 37.1, 35.3], ['유다', 35.4, 31.3], ['이탈리아', 15.4, 41.4], ['크레타', 24.8, 35.45], ['키프로스', 33.2, 35.15], ['팜필리아', 30.6, 37.2]];
  const SEAS = [['지중해', 19.5, 34.2], ['에게해', 25.2, 38.7], ['아드리아해', 16.5, 42.6], ['검은 바다', 32.5, 42.8]];
  const ROADS = [
    [[19.45, 41.31], [20.0, 41.1], [20.8, 41.1], [21.4, 41.0], [22.2, 40.52], [22.94, 40.64], [23.7, 40.8], [24.29, 41.01], [24.4, 40.93], [25.4, 40.95], [26.6, 40.9]],
    [[12.48, 41.89], [13.2, 41.3], [14.25, 41.08], [14.8, 41.05], [16.0, 40.8], [17.0, 40.6], [17.94, 40.63]],
    [[14.25, 41.08], [14.12, 40.82]],
    [[30.85, 36.96], [30.7, 37.5], [31.19, 38.3], [32.49, 37.87], [32.37, 37.58], [33.36, 37.35], [34.0, 37.2], [34.9, 36.92], [35.6, 36.6], [36.16, 36.2]],
    [[27.34, 37.94], [28.2, 37.9], [29.1, 37.8], [30.3, 38.1], [31.19, 38.3]],
    [[36.16, 36.2], [36.3, 35.2], [36.6, 34.4], [36.3, 33.51], [35.9, 32.9], [35.5, 32.4], [35.23, 31.78]],
    [[35.23, 31.78], [34.95, 32.15], [34.89, 32.5], [35.1, 32.9], [35.2, 33.27], [35.37, 33.56]],
    [[26.16, 39.75], [26.6, 39.0], [27.1, 38.4], [27.34, 37.94], [27.28, 37.53]],
    [[23.73, 37.98], [23.3, 37.95], [22.88, 37.91]]
  ];
  const K = 0.8;
  const wx = (lon) => lon * K, wy = (lat) => -lat;
  const FULL0 = { x0: wx(11.0), x1: wx(37.6), y0: wy(43.6), y1: wy(29.6) }; let FULL = FULL0; /* 아래 fit()로 4:3 맞춤 — 가로세로 비율이 달라 아래가 비던 것 */
  const lerp = (a, b, t) => a + (b - a) * t;
  function fit(cx, cy, w, h) { if (w / h > 4 / 3) h = w * .75; else w = h * 4 / 3; return { x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 }; }
  FULL = fit((FULL0.x0 + FULL0.x1) / 2, (FULL0.y0 + FULL0.y1) / 2, FULL0.x1 - FULL0.x0, FULL0.y1 - FULL0.y0);
  function camFor(ids, pad = 1.2, minW = 5) {
    if (!ids || !ids.length) return FULL;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const id of ids) { const c = C[id.replace('~', '')]; if (!c) continue; const x = wx(c[1]), y = wy(c[2]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return fit((x0 + x1) / 2, (y0 + y1) / 2, Math.max(minW, x1 - x0 + pad * 2), Math.max(minW * .75, y1 - y0 + pad * 2));
  }
  const mixCam = (a, b, t) => ({ x0: lerp(a.x0, b.x0, t), x1: lerp(a.x1, b.x1, t), y0: lerp(a.y0, b.y0, t), y1: lerp(a.y1, b.y1, t) });
  /* 땅 판정 (경도·위도) */
  const mkLB = () => G.land.map((p) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, y] of p) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } return { p, a, b, c, d }; });
  let LB = mkLB();
  function onLand(lon, lat) { let ins = false; for (const q of LB) { if (lon < q.a || lon > q.b || lat < q.c || lat > q.d) continue; const p = q.p; let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) c = !c; } if (c) ins = !ins; } return ins; }
  /* 경로: 도시 id, '~도시'(바닷길로 닿는 도시), '@경도,위도'(경유점) → 부드러운 곡선 */
  const RC = new Map();
  function buildRoute(ids) {
    const key = ids.join('|'); if (RC.has(key)) return RC.get(key);
    const ctrl = []; for (const id of ids) { if (id[0] === '@') { const [lo, la] = id.slice(1).split(',').map(Number); ctrl.push({ x: wx(lo), y: wy(la), lo, la, id: null }); } else { const c = C[id.replace('~', '')]; if (c) ctrl.push({ x: wx(c[1]), y: wy(c[2]), lo: c[1], la: c[2], id: id.replace('~', '') }); } }
    const pts = [], marks = [];
    for (let i = 0; i < ctrl.length; i++) {
      if (ctrl[i].id) marks.push({ id: ctrl[i].id, di: pts.length });
      if (i === ctrl.length - 1) { pts.push({ x: ctrl[i].x, y: ctrl[i].y }); break; }
      const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
      const n = Math.max(6, Math.ceil(Math.hypot(p2.x - p1.x, p2.y - p1.y) / .12));
      for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; const f = (a, b, c, d) => .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3); pts.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) }); }
    }
    const raw = pts.map((p) => !onLand(p.x / K, -p.y));
    pts.forEach((p, i) => { let s = 0, n = 0; for (let j = Math.max(0, i - 3); j <= Math.min(pts.length - 1, i + 3); j++) { s += raw[j]; n++; } p.sea = s / n > .5; });
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const r = { pts, marks, cum, len: cum[cum.length - 1], ctrl }; RC.set(key, r); return r;
  }
  function routePts(ids) { return buildRoute(ids).ctrl.filter((c) => c.id); }
  function headAt(R, p) {
    const pts = R.pts; if (pts.length < 2) return { x: pts[0] ? pts[0].x : 0, y: pts[0] ? pts[0].y : 0, sea: false, dir: 1, di: 0, reached: R.marks.length };
    const L = Math.max(0, Math.min(1, p)) * R.len; let lo = 0, hi = R.cum.length - 1; while (lo < hi - 1) { const m = (lo + hi) >> 1; if (R.cum[m] <= L) lo = m; else hi = m; }
    const seg = R.cum[hi] - R.cum[lo], k = seg ? (L - R.cum[lo]) / seg : 0, a = pts[lo], b = pts[hi];
    let dir = b.x >= a.x ? 1 : -1; for (let j = lo; j < Math.min(pts.length - 1, lo + 4); j++) { const d = pts[j + 1].x - pts[j].x; if (Math.abs(d) > .002) { dir = d > 0 ? 1 : -1; break; } }
    const reached = R.marks.filter((m) => m.di <= lo + (k > .999 ? 1 : 0)).length;
    return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), sea: p < 1 && (k < .5 ? a.sea : b.sea), dir, di: lo, reached };
  }
  function shadeC(hex) { const n = parseInt(hex.slice(1), 16); const r = (n >> 16) * .7, g = ((n >> 8) & 255) * .7, b = (n & 255) * .7; return `rgb(${r | 0},${g | 0},${b | 0})`; }
  // 걷는 사람 (도트)
  function walker(g, x, y, robe, skin, hair, t, dir, bald, s) {
    const f = Math.floor(t * 8) % 4; x = Math.round(x); y = Math.round(y);
    const P = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + (dir > 0 ? a : -a - w) * s, y + b * s, w * s, h * s); };
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 4 * s, y - s, 8 * s, 2 * s);
    const lg = [[0, 0], [1, -1], [0, 0], [-1, 1]][f], bob = f % 2 ? -1 : 0;
    P('#3a2a1a', -2 + lg[0], -3, 2, 3); P('#3a2a1a', 1 + lg[1], -3, 2, 3);
    P(robe, -3, -10 + bob, 6, 7); P(shadeC(robe), -3, -5 + bob, 6, 2);
    P(skin, -2, -14 + bob, 4, 4); P(hair, -2, -15 + bob, 4, bald ? 1 : 2); if (bald) P(hair, -2, -13 + bob, 1, 2);
    P('#1a1410', 1, -13 + bob, 1, 1);
    P('#7a5a3a', 4, -14 + bob, 1, 13);
  }
  function boat(g, x, y, t, dir, s) {
    const bob = Math.round(Math.sin(t * 3) * s * .8); x = Math.round(x); y = Math.round(y) + bob;
    const P = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + (dir > 0 ? a : -a - w) * s, y + b * s, w * s, h * s); };
    g.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 1; i < 6; i++) g.fillRect(x - dir * (6 + i * 4) * s, y + ((i + Math.floor(t * 4)) % 2) * s, 2 * s, s);
    P('#5a3a22', -7, 0, 14, 2); P('#7a5232', -6, -1, 12, 1); P('#3a2618', -5, 2, 10, 1);
    P('#3a2a1a', 0, -13, 1, 12); P('#f4ecdd', -5, -12, 5, 9); P('#d8ccb0', -5, -4, 5, 1); P('#a63a2a', 1, -13, 2, 2);
    P('#8a5a3a', 3, -3, 2, 2); P('#d8a07a', 3, -5, 2, 2);
  }
  function paintStatic(g, cam, bw, bh) {
    const sx = bw / (cam.x1 - cam.x0), sy = bh / (cam.y1 - cam.y0);
    const PX = (lon, lat) => [(wx(lon) - cam.x0) * sx, (wy(lat) - cam.y0) * sy];
    const path = (polys, close) => { g.beginPath(); for (const poly of polys) { poly.forEach(([lo, la], i) => { const [x, y] = PX(lo, la); i ? g.lineTo(x, y) : g.moveTo(x, y); }); if (close) g.closePath(); } };
    // 바다
    const sea = g.createLinearGradient(0, 0, 0, bh); sea.addColorStop(0, '#24557a'); sea.addColorStop(1, '#1d4a6b'); g.fillStyle = sea; g.fillRect(0, 0, bw, bh);
    const RN = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
    // 물결 무늬 (작은 ˜ 모양)
    for (let i = 0; i < Math.round(bw * bh / 900); i++) { const x = Math.round(RN(i) * bw), y = Math.round(RN(i + 9e3) * bh), a = .10 + RN(i + 7e3) * .12; g.fillStyle = `rgba(150,200,225,${a})`; g.fillRect(x, y, 3, 1); g.fillRect(x + 3, y - 1, 3, 1); g.fillRect(x + 6, y, 2, 1); }
    // 얕은 바다 띠 (해안에서 멀어질수록 깊게)
    path(G.land, true); g.lineJoin = 'round';
    const k0 = Math.max(.3, Math.min(2.2, sx * .06));
    [[22, 'rgba(60,125,160,.16)'], [14, 'rgba(70,140,170,.20)'], [8, 'rgba(95,160,185,.26)'], [4, 'rgba(130,190,205,.34)']].forEach(([w, c]) => { g.strokeStyle = c; g.lineWidth = w * k0; g.stroke(); });
    g.strokeStyle = 'rgba(235,245,240,.55)'; g.lineWidth = Math.max(1, 1.4 * k0); g.setLineDash([2, 3]); g.stroke(); g.setLineDash([]);
    // 땅
    g.fillStyle = '#c8b386'; g.fill();
    g.save(); g.clip();
    { const nc = document.createElement('canvas'), nw = Math.max(8, Math.round(bw / 14)), nh = Math.max(8, Math.round(bh / 14)); nc.width = nw; nc.height = nh; const nq = nc.getContext('2d');
      for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) { const v = RN(x * 31 + y * 977 + 5); nq.fillStyle = v < .33 ? 'rgba(150,125,80,.22)' : v < .66 ? 'rgba(220,205,160,.18)' : 'rgba(120,140,85,.14)'; nq.fillRect(x, y, 1, 1); }
      g.imageSmoothingEnabled = true; g.drawImage(nc, 0, 0, bw, bh); g.imageSmoothingEnabled = false; }
    const land2 = ['#bfa979', '#d2be92', '#b9a273', '#c9b58a'];
    for (let i = 0; i < Math.round(bw * bh / 320); i++) { const x = RN(i + 3e3) * bw, y = RN(i + 4e3) * bh; g.fillStyle = land2[i % 4]; g.fillRect(Math.round(x), Math.round(y), 2 + (i % 2), 1); }
    const gr = g.createLinearGradient(0, PX(0, 43)[1], 0, PX(0, 33)[1]); gr.addColorStop(0, 'rgba(110,140,80,.32)'); gr.addColorStop(1, 'rgba(110,140,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, bw, bh);
    // 숲·덤불 (북쪽 초록 땅에 점점이)
    { const ty = PX(0, 38.6)[1], by = PX(0, 34.5)[1], ts = Math.max(1.8, Math.min(4.5, sx * .17)); for (let i = 0; i < Math.round(bw * bh / 1400); i++) { const x = RN(i + 11e3) * bw, y = RN(i + 12e3) * bh; const w = y < ty ? .9 : y < by ? .45 : .08; if (RN(i + 13e3) > w) continue; const X = Math.round(x), Y = Math.round(y); g.fillStyle = 'rgba(40,55,25,.35)'; g.fillRect(X - ts + 1, Y + 1, ts * 2, ts * .8); g.fillStyle = '#6f7f45'; g.beginPath(); g.arc(X, Y, ts, 0, 7); g.fill(); g.fillStyle = '#8d9a58'; g.fillRect(X - ts * .5, Y - ts * .6, ts * .7, ts * .5); } }
    const ds = g.createLinearGradient(0, PX(0, 32.5)[1], 0, PX(0, 30)[1]); ds.addColorStop(0, 'rgba(225,200,140,0)'); ds.addColorStop(1, 'rgba(225,200,140,.55)'); g.fillStyle = ds; g.fillRect(0, 0, bw, bh);
    // 산맥
    path(G.mts, true); g.fillStyle = 'rgba(140,112,78,.28)'; g.fill();
    const hs = Math.max(4, Math.min(15, sx * .34)), step = Math.max(9, Math.round(hs * 2.5));
    g.save(); path(G.mts, true); g.clip();
    for (let y = 0; y < bh + step; y += step) for (let x = ((y / step) % 2) * step / 2; x < bw + step; x += step) { const jx = x + ((x * 7 + y * 3) % 5) - 2, jy = y + ((x * 3 + y * 5) % 4) - 2; g.fillStyle = '#8a7150'; g.beginPath(); g.moveTo(jx - hs, jy + hs * .6); g.lineTo(jx, jy - hs * .7); g.lineTo(jx + hs, jy + hs * .6); g.fill(); g.fillStyle = '#a58a62'; g.beginPath(); g.moveTo(jx - hs, jy + hs * .6); g.lineTo(jx, jy - hs * .7); g.lineTo(jx - hs * .1, jy + hs * .6); g.fill(); g.fillStyle = '#6b5538'; g.beginPath(); g.moveTo(jx, jy - hs * .7); g.lineTo(jx + hs, jy + hs * .6); g.lineTo(jx + hs * .35, jy + hs * .6); g.fill(); g.fillStyle = '#efe6d2'; g.fillRect(Math.round(jx - 1), Math.round(jy - hs * .7), 2, Math.max(1, Math.round(hs * .25))); }
    g.restore();
    g.restore();
    path(G.land, true); g.save(); g.clip(); g.strokeStyle = 'rgba(245,232,200,.55)'; g.lineWidth = 3; g.stroke(); g.restore(); path(G.land, true); g.strokeStyle = '#5a4a30'; g.lineWidth = 1; g.stroke();
    path(G.lakes, true); g.fillStyle = '#2e6a8e'; g.fill();
    g.strokeStyle = '#3f7fa6'; g.lineWidth = Math.max(1, Math.min(1.8, sx * .05)); path(G.rivers, false); g.stroke();
    g.strokeStyle = 'rgba(120,90,55,.55)'; g.lineWidth = 1; g.setLineDash([2, 2]); path(ROADS, false); g.stroke(); g.setLineDash([]);
  }
  let SC = null;
  function staticFor(cam, bw, bh, hint) {
    const ppu = bw / (cam.x1 - cam.x0), inside = (c, d) => d.x0 >= c.x0 - 1e-9 && d.x1 <= c.x1 + 1e-9 && d.y0 >= c.y0 - 1e-9 && d.y1 <= c.y1 + 1e-9;
    if (SC && Math.abs(SC.ppu - ppu) < ppu * 1e-6 && inside(SC.cam, cam)) return SC;
    let big = cam;
    if (hint) { const h = { x0: Math.min(hint.x0, cam.x0), x1: Math.max(hint.x1, cam.x1), y0: Math.min(hint.y0, cam.y0), y1: Math.max(hint.y1, cam.y1) }; if ((h.x1 - h.x0) * ppu < 2600 && (h.y1 - h.y0) * ppu < 2600) big = h; }
    const w = Math.ceil((big.x1 - big.x0) * ppu), h = Math.ceil((big.y1 - big.y0) * ppu);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; paintStatic(cv.getContext('2d'), { x0: big.x0, x1: big.x0 + w / ppu, y0: big.y0, y1: big.y0 + h / ppu }, w, h);
    SC = { cam: big, ppu, cv }; return SC;
  }
  /* AI 도트 인물(걷는 8칸 그림 64×96)·배 그림 — 없으면 예전 손그림으로 */
  const IMG = {}, base = (document.currentScript && document.currentScript.src || '').replace(/world\.js.*$/, '');
  function img(k) { if (IMG[k]) return IMG[k]; const im = new Image(); im.src = base + k; IMG[k] = im; return im; }
  const TC = {};
  function tinted(im, hex) { const key = im.src + hex; if (TC[key]) return TC[key]; if (!im.complete || !im.naturalWidth) return null; const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const q = c.getContext('2d'); q.drawImage(im, 0, 0);
    try { const id = q.getImageData(0, 0, c.width, c.height), d = id.data, v = parseInt(hex.slice(1), 16), tr = v >> 16, tg = (v >> 8) & 255, tb = v & 255, tl = (tr * .3 + tg * .59 + tb * .11) || 1;
      for (let k = 0; k < d.length; k += 4) { if (d[k + 3] < 20) continue; const r = d[k], gg = d[k + 1], b = d[k + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b); if (mx - mn < 22 || gg < r + 8 || gg < b) continue; const l = (r * .3 + gg * .59 + b * .11) / 150, f = Math.max(.25, Math.min(1.6, l)) * 150 / tl; d[k] = Math.min(255, tr * f); d[k + 1] = Math.min(255, tg * f); d[k + 2] = Math.min(255, tb * f); }
      q.putImageData(id, 0, 0); } catch (e) {}
    return (TC[key] = c); }
  function sprDraw(g, k, x, y, s, dir, moving, t, robe) {
    let im = img('spr/' + k + '_walk.png'); if (!im.complete || !im.naturalWidth) return false; if (robe && k.startsWith('me_')) { const ti = tinted(im, robe); if (ti) im = ti; }
    const fr = moving ? Math.floor(t * 9) % 8 : 0, sc = s * 18 / 62, w = 64 * sc, h = 96 * sc; /* 그림 속 사람 키 ≈ 62칸 → 화면에서 s*18 */
    g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); if (dir < 0) g.scale(-1, 1);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(0, -s * .2, s * 4, s * 1.1, 0, 0, 7); g.fill();
    g.drawImage(im, (fr % 4) * 64, Math.floor(fr / 4) * 96, 64, 96, -w / 2, -h + 2 * sc, w, h); g.restore(); return true; }
  function shipDraw(g, x, y, t, dir, s) { const im = img('spr/ship.png'); if (!im.complete || !im.naturalWidth) return false; const bob = Math.sin(t * 2.4) * s * .7, rk = Math.sin(t * 1.7) * .05, w = s * 30, h = w * im.naturalHeight / im.naturalWidth;
    g.save(); g.translate(Math.round(x), Math.round(y + bob)); g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 1; i < 7; i++) g.fillRect(-dir * (w * .35 + i * s * 3), s * .4 + ((i + Math.floor(t * 4)) % 2) * s * .5, s * 1.6, s * .5);
    g.rotate(rk); if (dir < 0) g.scale(-1, 1); g.imageSmoothingEnabled = false; g.drawImage(im, -w / 2, -h * .86, w, h); g.restore(); return true; }
  let VG = null;
  let buf = null;
  function draw(cv, o = {}) {
    const W = cv.width, H = cv.height, S = 1, bw = Math.round(W / S), bh = Math.round(H / S); /* 2026-12-24: 반 해상도(S=2) → 전체 해상도 */
    if (!buf || buf.width !== bw || buf.height !== bh) { buf = document.createElement('canvas'); buf.width = bw; buf.height = bh; }
    const g = buf.getContext('2d'), t = o.t || 0;
    const route = o.route || [], R = route.length ? buildRoute(route) : null, pts = R ? R.ctrl.filter((c) => c.id) : [];
    let cam = o.z !== undefined ? mixCam(FULL, camFor(route), o.z) : (route.length ? camFor(route) : FULL);
    let head = null;
    if (pts.length && o.p !== undefined) {
      head = headAt(R, o.p);
      if (o.follow && (cam.x1 - cam.x0) > 7.5) cam = mixCam(cam, fit(head.x, head.y, 7.5, 5.6), Math.min(1, o.follow));
    }
    const sx = bw / (cam.x1 - cam.x0), sy = bh / (cam.y1 - cam.y0);
    const PX = (lon, lat) => [(wx(lon) - cam.x0) * sx, (wy(lat) - cam.y0) * sy];
    const PW = (x, y) => [(x - cam.x0) * sx, (y - cam.y0) * sy];
    const path = (polys, close) => { g.beginPath(); for (const poly of polys) { poly.forEach(([lo, la], i) => { const [x, y] = PX(lo, la); i ? g.lineTo(x, y) : g.moveTo(x, y); }); if (close) g.closePath(); } };
    const st = staticFor(cam, bw, bh, o.follow >= 1 && pts.length ? (() => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of R.pts) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); } return { x0: x0 - 4.2, x1: x1 + 4.2, y0: y0 - 3.2, y1: y1 + 3.2 }; })() : null);
    g.imageSmoothingEnabled = false; g.drawImage(st.cv, -Math.round((cam.x0 - st.cam.x0) * st.ppu), -Math.round((cam.y0 - st.cam.y0) * st.ppu));
    const U = Math.max(1, Math.round(W / 320)); /* 전체 해상도에서 도트 한 칸 크기 */
    g.fillStyle = 'rgba(20,30,40,.08)'; for (let i = 0; i < 4; i++) { const x = ((i * 97 * U + t * 6) % (bw + 80 * U)) - 40 * U, y = (i * 61 * U) % bh; g.beginPath(); g.ellipse(x, y, 26 * U, 9 * U, 0, 0, 7); g.fill(); }
    // 길
    const drawLine = (ids, col, w, dash, upto) => {
      const RR = buildRoute(ids), pp = RR.pts; if (pp.length < 2) return; g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash); g.lineJoin = 'round'; g.beginPath();
      const h = upto === undefined ? null : headAt(RR, upto), end = h ? h.di : pp.length - 1;
      for (let i = 0; i <= end; i++) { const [x, y] = PW(pp[i].x, pp[i].y); i ? g.lineTo(x, y) : g.moveTo(x, y); }
      if (h) { const [hx, hy] = PW(h.x, h.y); g.lineTo(hx, hy); }
      g.stroke(); g.setLineDash([]);
    };
    for (const r of (o.past || [])) drawLine(r, 'rgba(250,240,220,.55)', U, [2 * U, 2 * U]);
    if (pts.length > 1) { const pp = o.p === undefined ? 1 : o.p; drawLine(route, 'rgba(40,25,15,.35)', 1.2 * U, [2 * U, 3 * U]); drawLine(route, 'rgba(250,230,180,.6)', .8 * U, [U, 2 * U]); drawLine(route, 'rgba(30,15,8,.55)', 4 * U, [], pp); drawLine(route, '#b8402c', 2.6 * U, [], pp); drawLine(route, '#f2c86a', .9 * U, [3 * U, 2 * U], pp); }
    // 도시
    const shown = new Set([...(o.cities || []), ...route.filter((r) => r[0] !== '@').map((r) => r.replace('~', ''))]);
    const visited = new Set(o.visited || []);
    const reachedIds = new Set(head ? R.marks.slice(0, head.reached).map((m) => m.id) : route.filter((r) => r[0] !== '@').map((r) => r.replace('~', '')));
    for (const id of shown) { const c = C[id]; if (!c) continue; const [x, y] = PX(c[1], c[2]); if (x < -6 || y < -6 || x > bw + 6 || y > bh + 6) continue; const on = visited.has(id) || (route.length && reachedIds.has(id)); const X = Math.round(x), Y = Math.round(y);
      const q = (c2, a, b, w, h) => { g.fillStyle = c2; g.fillRect(X + a * U, Y + b * U, w * U, h * U); }; /* 작은 성곽 도시: 성벽·탑·지붕 */
      q('rgba(0,0,0,.35)', -5, 0, 11, 2); q('#2a1c10', -5, -6, 11, 6); q(on ? '#f1e6cf' : '#cfc2a4', -4, -5, 9, 5); q(on ? '#d9c9a8' : '#b4a686', -4, -2, 9, 2);
      q('#2a1c10', -6, -9, 4, 9); q(on ? '#f6eedc' : '#d8ccb0', -5, -8, 2, 7); q('#2a1c10', 3, -9, 4, 9); q(on ? '#f6eedc' : '#d8ccb0', 4, -8, 2, 7);
      q(on ? '#b8402c' : '#7a6a5a', -6, -10, 4, 1); q(on ? '#b8402c' : '#7a6a5a', 3, -10, 4, 1); q(on ? '#b8402c' : '#7a6a5a', -2, -8, 5, 2); q('#3a2a1a', 0, -3, 1, 3);
      if (id === o.now) { g.strokeStyle = `rgba(255,226,168,${.5 + Math.sin(t * 4) * .35})`; g.lineWidth = U; g.strokeRect(X - 8 * U, Y - 13 * U, 16 * U, 15 * U); } }
    const out = cv.getContext('2d'); out.imageSmoothingEnabled = false; out.drawImage(buf, 0, 0, W, H);
    // 이름
    out.textBaseline = 'middle'; out.textAlign = 'center';
    const zoomed = (cam.x1 - cam.x0) < 14;
    out.font = `italic 500 ${Math.round(W / 40)}px 'Noto Serif KR', serif`;
    for (const [n, lo, la] of SEAS) { const [x, y] = PX(lo, la); out.fillStyle = 'rgba(200,225,240,.55)'; out.fillText(n, x * S, y * S); }
    if (zoomed) { out.font = `600 ${Math.round(W / 42)}px 'Noto Serif KR', serif`; for (const [n, lo, la] of REGIONS) { const [x, y] = PX(lo, la); if (x < 0 || y < 0 || x > bw || y > bh) continue; out.fillStyle = 'rgba(90,60,30,.55)'; out.fillText(n.split('').join(' '), x * S, y * S); } }
    out.textAlign = 'left'; out.font = `700 ${Math.round(W / 34)}px 'Noto Sans KR', sans-serif`;
    const placed = [];
    for (const id of shown) { const c = C[id]; if (!c) continue; let [x, y] = PX(c[1], c[2]); x *= S; y *= S; if (x < 0 || y < 0 || x > W || y > H) continue;
      const imp = id === o.now || (route.length && (reachedIds.has(id) || id === route[route.length - 1].replace('~', '')));
      if (!imp && !(o.labels || []).includes(id) && !visited.has(id)) continue;
      const tw = out.measureText(c[0]).width; let lx = x + 9 * U, ly = y - 12 * U; if (lx + tw > W - 4) lx = x - 9 * U - tw; if (ly < 12) ly = y + 12;
      if (placed.some(([a, b, w]) => Math.abs(ly - b) < 16 && lx < a + w + 4 && lx + tw + 4 > a)) { ly += 18; if (placed.some(([a, b, w]) => Math.abs(ly - b) < 16 && lx < a + w + 4 && lx + tw + 4 > a)) continue; }
      placed.push([lx, ly, tw]);
      out.fillStyle = 'rgba(15,36,51,.8)'; out.fillRect(lx - 4, ly - 10, tw + 8, 20); out.fillStyle = id === o.now ? '#ffe2a8' : '#f4ecdd'; out.fillText(c[0], lx, ly); }
    // 이동하는 사람·배
    if (head && o.p !== undefined) {
      const [hx, hy] = PW(head.x, head.y); const X = hx * S, Y = hy * S, s = o.ws || Math.max(2, Math.round(W / 160));
      const moving = o.p < 1 && o.p > 0;
      if (head.sea) { if (!shipDraw(out, X, Y, t, head.dir, s)) boat(out, X, Y, t, head.dir, s); }
      else { const me = o.me || {}; const still = o.p >= 1 ? 0 : t;
        const okA = sprDraw(out, me.g === 'f' ? 'me_f' : 'me_m', X - head.dir * 6 * s, Y, s, head.dir, moving, t + .3, me.robe || '#3f6f8a') && sprDraw(out, 'paul', X + head.dir * 4 * s, Y, s, head.dir, moving, t);
        if (!okA) { walker(out, X - head.dir * 5 * s, Y, me.robe || '#3f6f8a', me.skin || '#e2b48c', me.hc || '#3b2a1c', still + .13, head.dir, false, s); walker(out, X + head.dir * 3 * s, Y, '#8a5a3a', '#d8a07a', '#3a2a1a', still, head.dir, true, s); } }
    }
    if (o.tint) { out.fillStyle = `rgba(255,170,90,${o.tint * .16})`; out.fillRect(0, 0, W, H); }
    if (!VG || VG.w !== W || VG.h !== H) { const vc = document.createElement('canvas'); vc.width = W; vc.height = H; const vq = vc.getContext('2d'); const rg = vq.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .42, W / 2, H / 2, Math.max(W, H) * .72); rg.addColorStop(0, 'rgba(20,12,6,0)'); rg.addColorStop(1, 'rgba(20,12,6,.42)'); vq.fillStyle = rg; vq.fillRect(0, 0, W, H); VG = { w: W, h: H, cv: vc }; }
    out.drawImage(VG.cv, 0, 0);
    return head ? { city: head.reached && R.marks[head.reached - 1] ? C[R.marks[head.reached - 1].id][0] : '', sea: head.sea } : null;
  }
  function setGeo() { if (typeof WORLD_GEO === 'undefined' || G === WORLD_GEO) return; G = WORLD_GEO; LB = mkLB(); RC.clear(); SC = null; }
  const hasGeo = () => G.land.length > 0;
  return { draw, C, camFor, routeLen: (ids) => buildRoute(ids).len, onLand, buildRoute, setGeo, hasGeo };
})();
