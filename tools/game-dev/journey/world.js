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
  const FULL = { x0: wx(11.0), x1: wx(37.6), y0: wy(43.6), y1: wy(29.6) };
  const lerp = (a, b, t) => a + (b - a) * t;
  function fit(cx, cy, w, h) { if (w / h > 4 / 3) h = w * .75; else w = h * 4 / 3; return { x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 }; }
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
    g.fillStyle = 'rgba(120,180,210,.18)'; for (let i = 0; i < 140; i++) { const x = ((i * 53.3) % (bw + 20)) - 10, y = (i * 37.7) % bh; g.fillRect(Math.round(x), Math.round(y), 3 + i % 3, 1); }
    // 얕은 바다 띠
    path(G.land, true); g.lineJoin = 'round';
    g.strokeStyle = 'rgba(70,140,170,.30)'; g.lineWidth = Math.max(3, Math.min(5, sx * .3)); g.stroke();
    g.strokeStyle = 'rgba(110,175,195,.40)'; g.lineWidth = Math.max(1.5, Math.min(2.5, sx * .12)); g.stroke();
    // 땅
    g.fillStyle = '#c8b386'; g.fill();
    g.save(); g.clip();
    const land2 = ['#bfa979', '#d2be92', '#b9a273'];
    for (let i = 0; i < 520; i++) { const x = (i * 71.37) % bw, y = (i * 43.13 + (i % 11) * 7) % bh; g.fillStyle = land2[i % 3]; g.fillRect(Math.round(x), Math.round(y), 2 + (i % 2), 1); }
    const gr = g.createLinearGradient(0, PX(0, 43)[1], 0, PX(0, 33)[1]); gr.addColorStop(0, 'rgba(110,140,80,.32)'); gr.addColorStop(1, 'rgba(110,140,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, bw, bh);
    const ds = g.createLinearGradient(0, PX(0, 32.5)[1], 0, PX(0, 30)[1]); ds.addColorStop(0, 'rgba(225,200,140,0)'); ds.addColorStop(1, 'rgba(225,200,140,.55)'); g.fillStyle = ds; g.fillRect(0, 0, bw, bh);
    // 산맥
    path(G.mts, true); g.fillStyle = 'rgba(150,125,90,.16)'; g.fill();
    const step = Math.max(5, Math.round(sx * .45)), hs = Math.max(2.5, Math.min(7, sx * .32));
    g.save(); path(G.mts, true); g.clip();
    for (let y = 0; y < bh + step; y += step) for (let x = ((y / step) % 2) * step / 2; x < bw + step; x += step) { const jx = x + ((x * 7 + y * 3) % 5) - 2, jy = y + ((x * 3 + y * 5) % 4) - 2; g.fillStyle = '#8a7150'; g.beginPath(); g.moveTo(jx - hs, jy + hs * .6); g.lineTo(jx, jy - hs * .7); g.lineTo(jx + hs, jy + hs * .6); g.fill(); g.fillStyle = '#a58a62'; g.beginPath(); g.moveTo(jx - hs, jy + hs * .6); g.lineTo(jx, jy - hs * .7); g.lineTo(jx - hs * .1, jy + hs * .6); g.fill(); g.fillStyle = '#efe6d2'; g.fillRect(Math.round(jx - 1), Math.round(jy - hs * .7), 2, 1); }
    g.restore();
    g.restore();
    path(G.land, true); g.strokeStyle = '#e8d8b0'; g.lineWidth = 1; g.stroke();
    path(G.lakes, true); g.fillStyle = '#2e6a8e'; g.fill();
    g.strokeStyle = '#3f7fa6'; g.lineWidth = Math.max(1, sx * .06); path(G.rivers, false); g.stroke();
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
  let buf = null;
  function draw(cv, o = {}) {
    const W = cv.width, H = cv.height, S = 2, bw = Math.round(W / S), bh = Math.round(H / S);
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
    g.fillStyle = 'rgba(20,30,40,.08)'; for (let i = 0; i < 4; i++) { const x = ((i * 97 + t * 4) % (bw + 80)) - 40, y = (i * 61) % bh; g.beginPath(); g.ellipse(x, y, 26, 9, 0, 0, 7); g.fill(); }
    // 길
    const drawLine = (ids, col, w, dash, upto) => {
      const RR = buildRoute(ids), pp = RR.pts; if (pp.length < 2) return; g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash); g.lineJoin = 'round'; g.beginPath();
      const h = upto === undefined ? null : headAt(RR, upto), end = h ? h.di : pp.length - 1;
      for (let i = 0; i <= end; i++) { const [x, y] = PW(pp[i].x, pp[i].y); i ? g.lineTo(x, y) : g.moveTo(x, y); }
      if (h) { const [hx, hy] = PW(h.x, h.y); g.lineTo(hx, hy); }
      g.stroke(); g.setLineDash([]);
    };
    for (const r of (o.past || [])) drawLine(r, 'rgba(250,240,220,.55)', 1, [2, 2]);
    if (pts.length > 1) { drawLine(route, 'rgba(250,230,180,.45)', 1, [1, 2]); drawLine(route, '#a63a2a', 2.5, [], o.p === undefined ? 1 : o.p); drawLine(route, '#f2c86a', 1, [], o.p === undefined ? 1 : o.p); }
    // 도시
    const shown = new Set([...(o.cities || []), ...route.filter((r) => r[0] !== '@').map((r) => r.replace('~', ''))]);
    const visited = new Set(o.visited || []);
    const reachedIds = new Set(head ? R.marks.slice(0, head.reached).map((m) => m.id) : route.filter((r) => r[0] !== '@').map((r) => r.replace('~', '')));
    for (const id of shown) { const c = C[id]; if (!c) continue; const [x, y] = PX(c[1], c[2]); if (x < -6 || y < -6 || x > bw + 6 || y > bh + 6) continue; const on = visited.has(id) || (route.length && reachedIds.has(id)); const X = Math.round(x), Y = Math.round(y);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(X - 3, Y - 1, 7, 2); g.fillStyle = on ? '#f4ecdd' : '#d8ccb0'; g.fillRect(X - 3, Y - 4, 6, 4); g.fillStyle = on ? '#a63a2a' : '#7a6a5a'; g.fillRect(X - 3, Y - 5, 6, 1); g.fillRect(X - 1, Y - 7, 2, 2); g.fillStyle = '#3a2a1a'; g.fillRect(X, Y - 2, 1, 2);
      if (id === o.now) { g.strokeStyle = `rgba(255,226,168,${.5 + Math.sin(t * 5) * .3})`; g.lineWidth = 1; g.strokeRect(X - 5, Y - 9, 10, 11); } }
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
      const tw = out.measureText(c[0]).width; let lx = x + 9, ly = y - 14; if (lx + tw > W - 4) lx = x - 9 - tw; if (ly < 12) ly = y + 12;
      if (placed.some(([a, b, w]) => Math.abs(ly - b) < 16 && lx < a + w + 4 && lx + tw + 4 > a)) { ly += 18; if (placed.some(([a, b, w]) => Math.abs(ly - b) < 16 && lx < a + w + 4 && lx + tw + 4 > a)) continue; }
      placed.push([lx, ly, tw]);
      out.fillStyle = 'rgba(15,36,51,.8)'; out.fillRect(lx - 4, ly - 10, tw + 8, 20); out.fillStyle = id === o.now ? '#ffe2a8' : '#f4ecdd'; out.fillText(c[0], lx, ly); }
    // 이동하는 사람·배
    if (head && o.p !== undefined) {
      const [hx, hy] = PW(head.x, head.y); const X = hx * S, Y = hy * S, s = o.ws || Math.max(2, Math.round(W / 160));
      if (head.sea) boat(out, X, Y, t, head.dir, s);
      else { const me = o.me || {}; const still = o.p >= 1 ? 0 : t; walker(out, X - head.dir * 5 * s, Y, me.robe || '#3f6f8a', me.skin || '#e2b48c', me.hc || '#3b2a1c', still + .13, head.dir, false, s); walker(out, X + head.dir * 3 * s, Y, '#8a5a3a', '#d8a07a', '#3a2a1a', still, head.dir, true, s); }
    }
    if (o.tint) { out.fillStyle = `rgba(255,170,90,${o.tint * .16})`; out.fillRect(0, 0, W, H); }
    return head ? { city: head.reached && R.marks[head.reached - 1] ? C[R.marks[head.reached - 1].id][0] : '', sea: head.sea } : null;
  }
  function setGeo() { if (typeof WORLD_GEO === 'undefined' || G === WORLD_GEO) return; G = WORLD_GEO; LB = mkLB(); RC.clear(); SC = null; }
  const hasGeo = () => G.land.length > 0;
  return { draw, C, camFor, routeLen: (ids) => buildRoute(ids).len, onLand, buildRoute, setGeo, hasGeo };
})();
