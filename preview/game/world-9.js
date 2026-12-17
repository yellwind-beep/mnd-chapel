/* 바오로의 길 — 지중해 도트 지도 (회심부터 로마까지) */
const PaulWorld = (() => {
  const LAND = [
    [[11, 43.5], [11, 42.6], [11.6, 42.3], [12.3, 41.7], [13, 41.25], [13.9, 41.1], [14.4, 40.6], [15, 40.2], [15.6, 40.05], [15.8, 39.4], [16.1, 38.8], [15.65, 38.25], [15.9, 37.95], [16.1, 38], [16.6, 38.45], [17.15, 39], [17.1, 39.4], [16.5, 39.7], [17.2, 40.45], [18, 40.6], [18.5, 40.15], [18.4, 40.45], [17.8, 40.9], [16.5, 41.3], [16, 41.5], [16.1, 41.9], [15.2, 41.95], [14.3, 42.4], [13.7, 43.2], [13.5, 43.5]],
    [[12.4, 38.1], [13.3, 38.2], [14, 38.05], [15.1, 38.25], [15.65, 38.25], [15.3, 37.6], [15.1, 37], [15.25, 36.7], [14.4, 36.75], [13.5, 37.1], [12.6, 37.6]],
    [[10.9, 37.1], [11.1, 36.5], [10.6, 35.8], [11.1, 35.2], [10.2, 34.2], [11, 33.6], [12, 32.9], [13.2, 32.9], [15.2, 32.3], [15.8, 31.4], [17.5, 31], [19, 30.3], [20.1, 30.9], [20, 31.9], [20.6, 32.6], [21.6, 32.9], [22.9, 32.7], [23.3, 32.2], [25.1, 31.7], [26.5, 31.5], [28, 31.1], [29.9, 31.25], [30.3, 31.5], [31.2, 31.6], [32.3, 31.25], [33, 31.1], [34.2, 31.3], [34.6, 31.7], [34.9, 32.4], [35, 32.9], [35.2, 33.3], [35.5, 33.9], [35.9, 34.5], [35.85, 35.3], [35.9, 35.9], [36.15, 36.6], [35.8, 36.8], [35.3, 36.6], [34.7, 36.8], [34, 36.3], [33.2, 36.1], [32.6, 36.1], [32, 36.5], [31.3, 36.8], [30.6, 36.85], [30.4, 36.3], [29.6, 36.2], [29.1, 36.65], [28.2, 36.7], [27.6, 36.95], [27.3, 37.4], [27.2, 37.9], [26.7, 38.3], [26.5, 38.6], [26.9, 38.9], [26.7, 39.35], [26.2, 39.45], [26.15, 39.95], [26.5, 40.2], [27.3, 40.4], [28, 40.4], [29, 40.4], [29.4, 40.75], [29, 41.05], [29.1, 41.2], [30.2, 41.2], [31.4, 41.25], [32.5, 41.8], [33.5, 42], [35, 42.05], [35.2, 41.7], [36.3, 41.3], [37.6, 41.1], [37.6, 20], [10.4, 20]],
    [[16.4, 43.6], [17, 43.1], [17.8, 42.8], [18.5, 42.4], [19.3, 41.9], [19.5, 41.3], [19.4, 40.6], [19.9, 39.9], [20.2, 39.4], [20.7, 38.9], [21.1, 38.4], [21.4, 37.9], [21.7, 37.2], [21.9, 36.75], [22.4, 36.45], [22.8, 36.5], [23.1, 36.45], [23.2, 37], [22.75, 37.6], [23.15, 37.6], [23, 37.85], [23.4, 37.9], [24, 37.65], [24.1, 38.2], [23.6, 38.5], [23.2, 38.9], [22.8, 39.3], [23.3, 39.15], [22.9, 39.6], [22.6, 40.3], [22.9, 40.6], [23.5, 40.25], [23.9, 40.3], [24.2, 40.75], [24.4, 40.9], [25, 40.95], [25.9, 40.85], [26.2, 40.6], [26.2, 40.05], [26.6, 40.35], [27, 40.7], [27.6, 40.95], [28.6, 41.05], [29, 41.25], [28.1, 41.6], [27.9, 42.2], [27.7, 42.6], [27.9, 43], [28.5, 43.6]],
    [[23.5, 35.3], [24.3, 35.6], [25.5, 35.35], [26.3, 35.3], [26.2, 35], [25, 34.95], [24, 35]],
    [[32.3, 34.75], [32.4, 35.1], [32.9, 35.4], [34, 35.5], [34.6, 35.7], [34, 35.25], [33.9, 34.95], [33, 34.6]],
    [[27.75, 36.1], [28.25, 36.5], [28.25, 36.05]], [[25.8, 39.15], [26.6, 39.4], [26.5, 38.95]], [[25.85, 38.25], [26.15, 38.6], [26.15, 38.25]],
    [[22.8, 38.9], [24.1, 38.3], [24.6, 38], [24.4, 38.2], [23.3, 38.85]], [[14.2, 36], [14.6, 35.95], [14.55, 35.8], [14.3, 35.85]]
  ];
  const HILLS = [[30.5, 37.4], [31.6, 37.1], [32.8, 37.0], [34, 37.2], [35, 37.5], [32, 38.8], [29, 38.6], [21.7, 39.6], [22.2, 40.2], [21.4, 41.2], [13.2, 42.5], [14.3, 41.6], [15.6, 40.6], [36.5, 34.0], [35.6, 32.2], [33.6, 39.4], [28.2, 37.8], [23.8, 41.8]];
  const C = {
    jerusalem: ['예루살렘', 35.23, 31.78], damascus: ['다마스쿠스', 36.3, 33.51], tarsus: ['타르수스', 34.9, 36.92], antioch: ['안티오키아', 36.16, 36.2], seleucia: ['셀레우키아', 35.93, 36.12],
    salamis: ['살라미스', 33.9, 35.18], paphos: ['파포스', 32.41, 34.76], perge: ['페르게', 30.85, 36.96], attalia: ['아탈리아', 30.7, 36.88], pisidia: ['피시디아 안티오키아', 31.19, 38.3],
    iconium: ['이코니온', 32.49, 37.87], lystra: ['리스트라', 32.37, 37.58], derbe: ['데르베', 33.36, 37.35], troas: ['트로아스', 26.16, 39.75], neapolis: ['네아폴리스', 24.4, 40.93],
    philippi: ['필리피', 24.29, 41.01], thessalonica: ['테살로니카', 22.94, 40.64], berea: ['베로이아', 22.2, 40.52], athens: ['아테네', 23.73, 37.98], corinth: ['코린토', 22.88, 37.91],
    ephesus: ['에페소', 27.34, 37.94], miletus: ['밀레토스', 27.28, 37.53], rhodes: ['로도스', 28.22, 36.44], tyre: ['티로', 35.2, 33.27], caesarea: ['카이사리아', 34.89, 32.5],
    sidon: ['시돈', 35.37, 33.56], myra: ['미라', 29.98, 36.26], fairhavens: ['좋은 항구', 24.8, 34.93], malta: ['몰타', 14.4, 35.92], syracuse: ['시라쿠사', 15.29, 37.07],
    rhegium: ['레기온', 15.65, 38.11], puteoli: ['푸테올리', 14.12, 40.82], rome: ['로마', 12.48, 41.89]
  };
  const K = 0.8; // 위도 37도 부근 가로 축척
  const wx = (lon) => lon * K, wy = (lat) => -lat;
  const FULL = { x0: wx(11.2), x1: wx(37.4), y0: wy(43.2), y1: wy(30.4) };
  function camFor(ids, pad = 1.2, minW = 5) {
    if (!ids || !ids.length) return FULL;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const id of ids) { const c = C[id.replace('~', '')]; if (!c) continue; const x = wx(c[1]), y = wy(c[2]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    let w = Math.max(minW, x1 - x0 + pad * 2), h = Math.max(minW * .75, y1 - y0 + pad * 2); const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    if (w / h > 4 / 3) h = w * .75; else w = h * 4 / 3;
    return { x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 };
  }
  const lerp = (a, b, t) => a + (b - a) * t;
  const mixCam = (a, b, t) => ({ x0: lerp(a.x0, b.x0, t), x1: lerp(a.x1, b.x1, t), y0: lerp(a.y0, b.y0, t), y1: lerp(a.y1, b.y1, t) });
  let buf = null;
  function draw(cv, o = {}) {
    const W = cv.width, H = cv.height, S = 3, bw = Math.round(W / S), bh = Math.round(H / S);
    if (!buf || buf.width !== bw) { buf = document.createElement('canvas'); buf.width = bw; buf.height = bh; }
    const g = buf.getContext('2d'), t = o.t || 0;
    const route = o.route || [], cam = o.z !== undefined ? mixCam(FULL, camFor(route), o.z) : (route.length ? camFor(route) : FULL);
    const sx = bw / (cam.x1 - cam.x0), sy = bh / (cam.y1 - cam.y0);
    const P = (lon, lat) => [(wx(lon) - cam.x0) * sx, (wy(lat) - cam.y0) * sy];
    // 바다
    g.fillStyle = '#2c5f7e'; g.fillRect(0, 0, bw, bh);
    g.fillStyle = '#336b8a'; for (let i = 0; i < 70; i++) { const x = (i * 37 + Math.floor(t * 3)) % bw, y = (i * 23) % bh; g.fillRect(x, y, 3, 1); }
    // 땅
    const landPath = () => { g.beginPath(); for (const poly of LAND) { poly.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); } };
    g.save(); landPath(); g.lineWidth = 3; g.strokeStyle = '#3f7a96'; g.stroke(); g.lineWidth = 1.5; g.strokeStyle = '#e6d3ac'; g.stroke(); g.fillStyle = '#c9b48a'; g.fill(); g.clip();
    g.fillStyle = '#b8a179'; for (let i = 0; i < 200; i++) { const x = (i * 53) % bw, y = (i * 31 + (i % 7) * 5) % bh; g.fillRect(x, y, 2, 1); }
    const hs = Math.max(2, Math.min(6, sx * .5));
    for (const [lo, la] of HILLS) { const [x, y] = P(lo, la); g.fillStyle = '#9c8762'; g.beginPath(); g.moveTo(x - hs, y + hs * .6); g.lineTo(x, y - hs * .6); g.lineTo(x + hs, y + hs * .6); g.fill(); g.fillStyle = '#e8dcc0'; g.fillRect(Math.round(x - 1), Math.round(y - hs * .6), 2, 1); }
    g.restore();
    // 지난 길
    const drawPath = (ids, col, dash, upto) => {
      const pts = ids.map((id) => C[id.replace('~', '')]).filter(Boolean).map((c) => P(c[1], c[2])); if (pts.length < 2) return null;
      const lens = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(l); tot += l; }
      let left = (upto === undefined ? 1 : upto) * tot, head = pts[0], seg = 0;
      g.strokeStyle = col; g.lineWidth = 1.5; g.setLineDash(dash || []); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) { if (left <= 0) break; const l = lens[i - 1]; if (left >= l) { g.lineTo(pts[i][0], pts[i][1]); head = pts[i]; seg = i; left -= l; } else { const k = left / l; head = [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; g.lineTo(head[0], head[1]); seg = i; left = 0; } }
      g.stroke(); g.setLineDash([]); return { head, sea: seg > 0 && ids[seg] && ids[seg][0] === '~' };
    };
    for (const r of (o.past || [])) drawPath(r, 'rgba(244,236,221,.45)', [2, 2]);
    let headInfo = null; if (route.length) { drawPath(route, 'rgba(226,182,92,.35)', [1, 2]); headInfo = drawPath(route, '#e2b65c', [], o.p === undefined ? 1 : o.p); }
    // 도시
    const shown = new Set([...(o.cities || []), ...route.map((r) => r.replace('~', ''))]);
    const visited = new Set(o.visited || []);
    for (const id of shown) { const c = C[id]; if (!c) continue; const [x, y] = P(c[1], c[2]); if (x < -4 || y < -4 || x > bw + 4 || y > bh + 4) continue; g.fillStyle = '#1f2a30'; g.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4); g.fillStyle = id === o.now ? '#ffe2a8' : visited.has(id) ? '#e2b65c' : '#f4ecdd'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2); }
    if (headInfo && o.p !== undefined && o.p < 1) { const [x, y] = headInfo.head; if (headInfo.sea) { g.fillStyle = '#5a3a22'; g.fillRect(Math.round(x) - 3, Math.round(y), 7, 2); g.fillStyle = '#f4ecdd'; g.fillRect(Math.round(x), Math.round(y) - 5, 3, 4); } else { g.fillStyle = '#1f2a30'; g.fillRect(Math.round(x) - 2, Math.round(y) - 4, 4, 6); g.fillStyle = '#a63a2a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 3, 2, 4); g.fillStyle = '#e2b48c'; g.fillRect(Math.round(x) - 1, Math.round(y) - 5, 2, 2); } }
    // 확대
    const out = cv.getContext('2d'); out.imageSmoothingEnabled = false; out.drawImage(buf, 0, 0, W, H);
    // 이름표
    out.font = `700 ${Math.round(W / 34)}px 'Noto Sans KR', sans-serif`; out.textBaseline = 'middle';
    const placed = [];
    for (const id of shown) { const c = C[id]; if (!c) continue; let [x, y] = P(c[1], c[2]); x *= S; y *= S; if (x < 0 || y < 0 || x > W || y > H) continue;
      const imp = id === o.now || route.length && (id === route[route.length - 1].replace('~', '') || id === route[0].replace('~', ''));
      if (!imp && shown.size > 9 && !visited.has(id) && !(o.labels || []).includes(id)) continue;
      const tw = out.measureText(c[0]).width; let lx = x + 7, ly = y - 8; if (lx + tw > W - 4) lx = x - 7 - tw; if (ly < 10) ly = y + 10;
      if (placed.some(([a, b, w]) => Math.abs(ly - b) < 14 && lx < a + w && lx + tw > a)) { ly += 14; if (placed.some(([a, b, w]) => Math.abs(ly - b) < 14 && lx < a + w && lx + tw > a)) continue; }
      placed.push([lx, ly, tw]);
      out.fillStyle = 'rgba(15,36,51,.78)'; out.fillRect(lx - 3, ly - 9, tw + 6, 18); out.fillStyle = id === o.now ? '#ffe2a8' : '#f4ecdd'; out.fillText(c[0], lx, ly); }
  }
  return { draw, C, camFor };
})();
