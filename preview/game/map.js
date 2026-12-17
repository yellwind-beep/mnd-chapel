/* 바오로의 길 — 1차 선교 여행 지도 (도트 지도 그리기) */
(() => {
const W = 240, H = 180, S = 2;                       // 지도 한 점 = 화면 2점
const LON0 = 29.6, LAT0 = 38.9, KX = W / 7.2, KY = H / 4.5;
const P = (lon, lat) => [(lon - LON0) * KX, (LAT0 - lat) * KY];

const CITY = {
  antioch: { n: '안티오키아', ll: [36.16, 36.2], lx: -4, ly: -9, al: 'right' },
  seleucia: { n: '셀레우키아', ll: [35.93, 36.12], lx: -4, ly: 11, al: 'right' },
  salamis: { n: '살라미스', ll: [33.9, 35.18], lx: 5, ly: -6, al: 'left' },
  paphos: { n: '파포스', ll: [32.41, 34.76], lx: -5, ly: 9, al: 'right' },
  perga: { n: '페르게', ll: [30.85, 36.96], lx: 5, ly: -6, al: 'left' },
  attalia: { n: '아탈리아', ll: [30.7, 36.89], lx: -5, ly: 10, al: 'right' },
  pisidia: { n: '피시디아 안티오키아', ll: [31.19, 38.31], lx: 5, ly: -7, al: 'left' },
  iconium: { n: '이코니온', ll: [32.49, 37.87], lx: 6, ly: -6, al: 'left' },
  lystra: { n: '리스트라', ll: [32.33, 37.58], lx: -6, ly: 9, al: 'right' },
  derbe: { n: '데르베', ll: [33.36, 37.35], lx: 6, ly: 3, al: 'left' },
  tarsus: { n: '타르소스', ll: [34.9, 36.92], lx: 5, ly: -6, al: 'left', minor: true }
};
for (const c of Object.values(CITY)) c.p = P(...c.ll);
const SEA_WAY = {
  // 바닷길 중간 지점
  sal: [[35.6, 35.75], [34.7, 35.35]],
  per: [[31.6, 35.6], [31.0, 36.4]],
  home: [[31.6, 36.45], [32.9, 35.85], [34.5, 35.85], [35.55, 35.98]]
};
/* 경로: [도시, 바닷길 여부, 중간 지점] */
const JOURNEY = [
  ['antioch'], ['seleucia'], ['salamis', 1, SEA_WAY.sal], ['paphos'], ['perga', 1, SEA_WAY.per], ['pisidia'], ['iconium'], ['lystra'], ['derbe'],
  ['lystra'], ['iconium'], ['pisidia'], ['perga'], ['attalia'], ['seleucia', 1, SEA_WAY.home], ['antioch']
];
/* 게임의 구간: JOURNEY 칸 번호 [시작, 끝] */
const LEGS = [[6, 7], [7, 8], [8, 11], [11, 15]];
const GAME = ['lystra', 'derbe', 'pisidia', 'antioch'];

/* ---------- 바탕 그림 (한 번만) ---------- */
const COAST = [[29.6, 36.3], [30.2, 36.22], [30.45, 36.3], [30.55, 36.6], [30.7, 36.88], [31.0, 36.85], [31.4, 36.77], [32.0, 36.54], [32.4, 36.22], [32.8, 36.03], [33.3, 36.13], [33.93, 36.3], [34.3, 36.6], [34.63, 36.8], [35.0, 36.77], [35.5, 36.6], [35.8, 36.75], [36.1, 36.78], [36.2, 36.58], [36.0, 36.3], [35.93, 36.12], [35.85, 35.85], [35.78, 35.52], [35.9, 35.0], [35.92, 34.4]];
const CYPRUS = [[32.27, 35.08], [32.6, 35.2], [32.95, 35.4], [33.6, 35.36], [34.1, 35.47], [34.62, 35.7], [34.05, 35.3], [33.95, 35.05], [33.6, 34.95], [33.0, 34.65], [32.6, 34.68], [32.3, 34.88]];
const TAURUS = [[29.7, 37.05], [30.4, 37.3], [31.2, 37.3], [31.9, 37.12], [32.6, 36.92], [33.3, 36.95], [33.9, 37.18], [34.5, 37.35], [35.2, 37.65], [35.9, 38.0], [36.6, 38.3]];
const SULTAN = [[30.9, 38.75], [31.5, 38.35], [31.9, 38.05]];
const AMANUS = [[36.25, 36.45], [36.35, 36.85], [36.5, 37.25]];
const TROODOS = [[32.75, 34.95], [33.05, 34.95]];
const LAKES = [[[31.5, 37.75], 5, 8], [[30.85, 37.95], 3, 7], [[33.4, 38.75], 10, 6], [[31.65, 38.2], 3, 2]];
const ORONTES = [[36.65, 35.5], [36.55, 35.9], [36.4, 36.1], [36.16, 36.2], [36.0, 36.07], [35.95, 36.03]];
const CESTRUS = [[30.95, 37.3], [30.88, 37.1], [30.85, 36.96], [30.88, 36.85]];

const hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const vnoise = (x, y, sc, s) => { const gx = x / sc, gy = y / sc, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0, sm = (t) => t * t * (3 - 2 * t); const a = hash(x0, y0, s), b = hash(x0 + 1, y0, s), c = hash(x0, y0 + 1, s), d = hash(x0 + 1, y0 + 1, s); return a + (b - a) * sm(fx) + (c - a) * sm(fy) + (a - b - c + d) * sm(fx) * sm(fy); };
function segDist(px, py, line) { let m = 1e9; for (let i = 0; i < line.length - 1; i++) { const [ax, ay] = P(...line[i]), [bx, by] = P(...line[i + 1]); const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); m = Math.min(m, Math.hypot(px - ax - t * dx, py - ay - t * dy)); } return m; }
const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];

let BASE = null;
function base() {
  if (BASE) return BASE;
  const m = document.createElement('canvas'); m.width = W; m.height = H; const g = m.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff';
  g.beginPath(); g.moveTo(...P(LON0, LAT0 + 1)); g.lineTo(...P(37.5, LAT0 + 1)); g.lineTo(...P(37.5, 34.0)); for (const q of COAST.slice().reverse()) g.lineTo(...P(...q)); g.lineTo(...P(29.0, 36.3)); g.lineTo(...P(29.0, LAT0 + 1)); g.closePath(); g.fill();
  g.beginPath(); CYPRUS.forEach((q, i) => (i ? g.lineTo(...P(...q)) : g.moveTo(...P(...q)))); g.closePath(); g.fill();
  const md = g.getImageData(0, 0, W, H).data; const land = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) land[i] = md[i * 4] > 127 ? 1 : 0;
  // 바다·땅 거리
  const dist = (target) => { const d = new Int16Array(W * H).fill(999), q = []; for (let i = 0; i < W * H; i++) if (land[i] !== target) { const x = i % W, y = (i / W) | 0; if ((x > 0 && land[i - 1] === target) || (x < W - 1 && land[i + 1] === target) || (y > 0 && land[i - W] === target) || (y < H - 1 && land[i + W] === target)) { d[i] = 0; q.push(i); } }
    for (let h = 0; h < q.length; h++) { const i = q[h], x = i % W, y = (i / W) | 0; for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny * W + nx; if (land[j] === target || d[j] <= d[i] + 1) continue; d[j] = d[i] + 1; q.push(j); } } return d; };
  const dSea = dist(0), dLand = dist(1);   // dSea: 바다 칸의 땅까지 거리 / dLand: 땅 칸의 바다까지 거리
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); const img = x.createImageData(W, H), d = img.data;
  const C = { deep: hex('#2c5f7e'), mid: hex('#36739a'), shal: hex('#4f94b4'), foam: hex('#a9d6df'), rip: hex('#5aa6c2'), sand: hex('#ead9a8'), plain: hex('#a7b16c'), plain2: hex('#98a45f'), plat: hex('#d8c592'), plat2: hex('#cbb47f'), plat3: hex('#e2d1a2'), steppe: hex('#b9b878'), hill: hex('#b4956a'), mtn: hex('#9a7a52'), mtn2: hex('#8a6b46') };
  for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
    const i = y * W + xx; let col;
    if (!land[i]) { const s = dSea[i]; col = s === 0 ? C.foam : s < 3 ? C.shal : s < 9 ? C.mid : C.deep; if (s > 1 && hash(xx >> 2, y, 3) > .93 && (xx + y * 3) % 5 < 3) col = C.rip; }
    else {
      const l = dLand[i], tm = Math.min(segDist(xx, y, TAURUS), segDist(xx, y, AMANUS) + 1, segDist(xx, y, TROODOS) + 1), n = hash(xx, y, 7), v = vnoise(xx, y, 14, 3) * .7 + vnoise(xx, y, 5, 4) * .3, dith = ((xx + y) & 1) ? .06 : -.06;
      if (l === 0) col = C.sand;
      else if (tm < 3.5 + v * 2) col = (v + dith) > .5 ? C.mtn : C.mtn2;
      else if (tm < 7 + v * 3) col = (v + dith) > .45 ? C.hill : C.plat2;
      else if (l < 6 + v * 4) col = (v + dith) > .5 ? C.plain : C.plain2;
      else { const w = v + dith + (n - .5) * .12; col = w > .68 ? C.steppe : w > .5 ? C.plat3 : w > .3 ? C.plat : C.plat2; }
    }
    d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  // 호수
  for (const [[lo, la], rx, ry] of LAKES) { const [cx, cy] = P(lo, la); x.fillStyle = '#4f94b4'; x.beginPath(); x.ellipse(Math.round(cx), Math.round(cy), rx / 2, ry / 2, .5, 0, 7); x.fill(); x.fillStyle = '#a9d6df'; x.fillRect(Math.round(cx - rx / 4), Math.round(cy - ry / 4), 1, 1); }
  // 강
  const river = (L) => { x.strokeStyle = '#4f94b4'; x.lineWidth = 1; x.beginPath(); L.forEach((q, k) => { const [a, b] = P(...q); k ? x.lineTo(Math.round(a) + .5, Math.round(b) + .5) : x.moveTo(Math.round(a) + .5, Math.round(b) + .5); }); x.stroke(); };
  river(ORONTES); river(CESTRUS);
  // 산 (작은 봉우리)
  const peaks = (L, gap, big) => { for (let k = 0; k < L.length - 1; k++) { const [ax, ay] = P(...L[k]), [bx, by] = P(...L[k + 1]); const len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.floor(len / gap)); for (let s = 0; s < n; s++) { const t = (s + .5) / n, px = Math.round(ax + (bx - ax) * t + (hash(k, s, 1) - .5) * 4), py = Math.round(ay + (by - ay) * t + (hash(k, s, 2) - .5) * 5); if (Object.values(CITY).some((c) => Math.hypot(c.p[0] - px, c.p[1] - py) < 8)) continue; const h = big && hash(k, s, 3) > .4 ? 6 : 4; for (let r = 0; r < h; r++) { x.fillStyle = '#6e5234'; x.fillRect(px - r, py - h + r, 1, 1); x.fillStyle = '#a5855c'; x.fillRect(px - r + 1, py - h + r, r, 1); x.fillStyle = '#7d5f3d'; x.fillRect(px + 1, py - h + r, r, 1); } x.fillStyle = '#f4efe2'; x.fillRect(px, py - h, 1, 1); if (h > 4) { x.fillRect(px - 1, py - h + 1, 3, 1); } x.fillStyle = 'rgba(60,40,20,.25)'; x.fillRect(px - h + 1, py, h * 2 - 1, 1); } } };
  peaks(TAURUS, 9, true); peaks(SULTAN, 11, false); peaks(AMANUS, 8, false); peaks(TROODOS, 7, false);
  // 나무 몇 그루 (해안 평야)
  for (let k = 0; k < 70; k++) { const xx = (hash(k, 1, 9) * W) | 0, yy = (hash(k, 2, 9) * H) | 0, i = yy * W + xx; if (!land[i] || dLand[i] < 1 || dLand[i] > 7 || segDist(xx, yy, TAURUS) < 6) continue; x.fillStyle = '#5f7a3a'; x.fillRect(xx, yy, 2, 2); x.fillStyle = '#7d9a4a'; x.fillRect(xx, yy, 1, 1); }
  // 확대 + 글씨
  const o = document.createElement('canvas'); o.width = W * S; o.height = H * S; const og = o.getContext('2d'); og.imageSmoothingEnabled = false; og.drawImage(c, 0, 0, W * S, H * S);
  BASE = o; return o;
}

/* ---------- 경로 ---------- */
function pathPts(a, b) {   // JOURNEY a..b 의 점들 [x,y,sea]
  const pts = [[...CITY[JOURNEY[a][0]].p, 0]];
  for (let k = a + 1; k <= b; k++) { const [id, sea, way] = JOURNEY[k]; if (way) for (const w of way) pts.push([...P(...w), 1]); pts.push([...CITY[id].p, sea ? 1 : 0]); }
  return pts;
}
let CAM = { x: 0, y: 0, k: 1 };                         // 화면 = (지도 x*S - CAM.x) * CAM.k
const sx = (x) => (x * S - CAM.x) * CAM.k, sy = (y) => (y * S - CAM.y) * CAM.k;
function strokePts(g, pts, upto, style) {
  let total = 0; const L = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); total += l; }
  let left = total * upto, head = [...pts[0]]; const z = Math.min(1.8, CAM.k);
  for (let i = 1; i < pts.length && left > 0; i++) {
    const f = Math.min(1, left / L[i - 1]), a = pts[i - 1], b = pts[i], ex = a[0] + (b[0] - a[0]) * f, ey = a[1] + (b[1] - a[1]) * f, sea = b[2];
    g.save(); g.lineCap = 'round';
    if (style === 'ghost') { g.strokeStyle = sea ? 'rgba(220,240,245,.5)' : 'rgba(90,60,30,.4)'; g.lineWidth = 2 * z; g.setLineDash([3 * z, 5 * z]); }
    else { g.strokeStyle = sea ? 'rgba(220,240,248,.35)' : 'rgba(255,248,230,.9)'; g.lineWidth = (sea ? 5 : 6) * z; g.beginPath(); g.moveTo(sx(a[0]), sy(a[1])); g.lineTo(sx(ex), sy(ey)); g.stroke(); g.strokeStyle = sea ? '#f4ecdd' : '#a8423a'; g.lineWidth = (sea ? 2.5 : 3) * z; g.setLineDash(sea ? [2 * z, 5 * z] : [7 * z, 4 * z]); }
    g.beginPath(); g.moveTo(sx(a[0]), sy(a[1])); g.lineTo(sx(ex), sy(ey)); g.stroke(); g.restore();
    head = [ex, ey, sea]; left -= L[i - 1];
  }
  return head;
}
function town(g, c, kind, t) {
  const x = Math.round(sx(c.p[0])), y = Math.round(sy(c.p[1])), u = Math.max(1, Math.round(Math.min(2.2, CAM.k) * 10) / 10);
  const R = (a, b, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x + a * u), Math.round(y + b * u), Math.ceil(w * u), Math.ceil(h * u)); };
  if (kind === 'now') { const r = (9 + (Math.sin(t * 4) + 1) * 3) * u; g.strokeStyle = 'rgba(247,210,122,.9)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
  if (c.minor) { R(-2, -2, 4, 4, '#6e5234'); return; }
  const big = kind !== 'off';
  R(-8, 4, 16, 3, 'rgba(40,25,10,.35)'); R(-8, -6, 16, 11, '#3a2a1e'); R(-7, -3, 14, 7, big ? '#efe4cf' : '#cfc3a6');
  R(-7, -5, 6, 3, big ? '#b4553a' : '#8e7f64'); R(1, -5, 6, 3, big ? '#b4553a' : '#8e7f64'); R(-3, -7, 6, 3, big ? '#b4553a' : '#8e7f64'); R(-1, 0, 2, 4, '#3a2a1e');
  if (kind === 'done') { R(6, -10, 4, 4, '#f7d27a'); R(7, -9, 2, 2, '#3a2a1e'); }
}
function label(g, c, kind) {
  const u = Math.min(1.6, Math.max(1, CAM.k * .8)), x = sx(c.p[0]) + c.lx * S * u, y = sy(c.p[1]) + c.ly * S * u;
  g.font = `700 ${Math.round((kind === 'off' || c.minor ? 11 : 13) * u)}px 'Noto Sans KR', sans-serif`; g.textAlign = c.al; g.textBaseline = 'middle';
  g.lineWidth = 4; g.strokeStyle = 'rgba(20,14,8,.85)'; g.lineJoin = 'round'; g.strokeText(c.n, x, y);
  g.fillStyle = kind === 'now' ? '#ffe08a' : kind === 'done' ? '#fff3d6' : kind === 'off' ? '#e8dcc2' : '#fff'; g.fillText(c.n, x, y);
}
const REGION = [['피 시 디 아', 30.45, 37.75, 11, '#5a4128'], ['리 카 오 니 아', 33.9, 38.4, 11, '#5a4128'], ['팜 필 리 아', 31.55, 36.98, 10, '#3f4f22'], ['킬 리 키 아', 34.25, 36.95, 10, '#3f4f22'], ['시 리 아', 36.45, 35.15, 11, '#5a4128'], ['갈 라 티 아', 32.4, 38.72, 10, '#5a4128'], ['타 우 루 스 산 맥', 32.95, 36.55, 9, '#4a3520'], ['지 중 해', 30.9, 35.25, 13, '#cfe7ee', 1], ['키프로스', 33.3, 34.86, 10, '#5a4128']];
function walker(g, h, t) {
  const x = Math.round(sx(h[0])), y = Math.round(sy(h[1])), u = Math.max(1, Math.min(2, CAM.k)) * 1.2;
  const R = (a, b, w, hh, col) => { g.fillStyle = col; g.fillRect(Math.round(x + a * u), Math.round(y + b * u), Math.ceil(w * u), Math.ceil(hh * u)); };
  if (h[2]) { const b = Math.sin(t * 6) * 1.5;
    R(-11, 5 + b, 22, 2, 'rgba(10,30,50,.4)'); R(-10, b, 20, 5, '#5a3d25'); R(-10, b, 20, 2, '#7a5634'); R(-12, -2 + b, 3, 4, '#7a5634'); R(9, -2 + b, 3, 4, '#7a5634');
    R(-1, -14 + b, 2, 14, '#4a3523'); R(-8, -13 + b, 7, 10, '#efe4cf'); R(1, -12 + b, 6, 9, '#efe4cf'); R(-8, -9 + b, 15, 2, '#a8423a'); return; }
  const st = Math.floor(t * 8) % 2;
  R(-4, 7, 9, 2, 'rgba(40,25,10,.4)'); R(-3, 3, 2, 4 - st, '#4a3523'); R(1, 3, 2, 3 + st, '#4a3523');
  R(-4, -4, 8, 8, '#8a6a45'); R(-4, -4, 3, 8, '#e8dcc2'); R(-3, -10, 6, 6, '#d9a57c'); R(-3, -6, 6, 2, '#3a2d22'); R(4, -9, 1, 15, '#5a3d25');
}
function legView(leg) {
  const pts = pathPts(...LEGS[leg]); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  let w = Math.max(x1 - x0 + 50, 96), h = Math.max(y1 - y0 + 40, 72); if (w / h > 4 / 3) h = w * 3 / 4; else w = h * 4 / 3; w = Math.min(w, W); h = Math.min(h, H);
  const cx = Math.max(w / 2, Math.min(W - w / 2, (x0 + x1) / 2)), cy = Math.max(h / 2, Math.min(H - h / 2, (y0 + y1) / 2));
  return { x: (cx - w / 2) * S, y: (cy - h / 2) * S, k: W / w };
}
/* opts: { doneLegs, leg, p(0..1 경로), z(0..1 확대), done:[ids], now:id } */
function draw(cv, o) {
  const g = cv.getContext('2d'); if (cv.width !== W * S) { cv.width = W * S; cv.height = H * S; } g.imageSmoothingEnabled = false;
  const full = { x: 0, y: 0, k: 1 }, tgt = o.leg != null ? legView(o.leg) : full, e = o.z == null ? 1 : o.z, ease = e * e * (3 - 2 * e);
  CAM = { x: full.x + (tgt.x - full.x) * ease, y: full.y + (tgt.y - full.y) * ease, k: full.k + (tgt.k - full.k) * ease };
  g.fillStyle = '#2c5f7e'; g.fillRect(0, 0, W * S, H * S);
  g.drawImage(base(), CAM.x, CAM.y, W * S / CAM.k, H * S / CAM.k, 0, 0, W * S, H * S);
  const t = performance.now() / 1000;
  g.save(); g.globalAlpha = .5; for (const [tx, lo, la, sz, col, it] of REGION) { const [a, b] = P(lo, la); g.font = `${it ? 'italic ' : ''}700 ${Math.round(sz * Math.min(1.5, CAM.k))}px 'Noto Serif KR', serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(tx, sx(a), sy(b)); } g.restore();
  strokePts(g, pathPts(0, JOURNEY.length - 1), 1, 'ghost');
  for (let k = 0; k < (o.doneLegs || 0); k++) strokePts(g, pathPts(...LEGS[k]), 1, 'solid');
  let head = null; if (o.leg != null) head = strokePts(g, pathPts(...LEGS[o.leg]), o.p || 0, 'solid');
  const kinds = {}; for (const id of Object.keys(CITY)) kinds[id] = 'off'; for (const id of o.done || []) kinds[id] = 'done'; if (o.now) kinds[o.now] = 'now';
  for (const [id, c] of Object.entries(CITY)) town(g, c, kinds[id], t);
  for (const [id, c] of Object.entries(CITY)) label(g, c, kinds[id]);
  if (head && o.p > 0) walker(g, head, t);
  // 나침반·테두리
  { const cx = 34, cy = H * S - 34; g.fillStyle = 'rgba(15,36,51,.35)'; g.beginPath(); g.arc(cx, cy, 15, 0, 7); g.fill(); g.fillStyle = '#efe4cf'; g.beginPath(); g.moveTo(cx, cy - 14); g.lineTo(cx + 4, cy); g.lineTo(cx - 4, cy); g.closePath(); g.fill(); g.fillStyle = '#a8423a'; g.beginPath(); g.moveTo(cx, cy + 14); g.lineTo(cx + 4, cy); g.lineTo(cx - 4, cy); g.closePath(); g.fill(); g.fillStyle = '#efe4cf'; g.font = "700 9px 'Noto Sans KR', sans-serif"; g.textAlign = 'center'; g.fillText('북', cx, cy - 20); }
  g.strokeStyle = '#3a2a1e'; g.lineWidth = 4; g.strokeRect(2, 2, W * S - 4, H * S - 4); g.strokeStyle = '#c9a14e'; g.lineWidth = 1; g.strokeRect(6.5, 6.5, W * S - 13, H * S - 13);
}
window.PaulMap = { draw, LEGS, GAME, CITY };
})();
