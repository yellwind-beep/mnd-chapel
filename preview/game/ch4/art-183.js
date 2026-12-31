/* 리스트라 — 지도와 도트 그림 (모든 그림은 코드로 그림) */
const T = 16, MW = 36, MH = 32;
const ART = {};
{
const hash = (x, y, k) => { const s = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const P = (g, col, x, y, w = 1, h = 1) => { if (col) { g.fillStyle = col; g.fillRect(x, y, w, h); } };
const disc = (g, cx, cy, r, col) => { g.fillStyle = col; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) g.fillRect(cx + x, cy + y, 1, 1); };
const ell = (g, cx, cy, rx, ry, col) => { g.fillStyle = col; for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1.05) g.fillRect(cx + x, cy + y, 1, 1); };
/* 값 잡음과 디더링 */
const h2 = (x, y, s) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
function vnoise(x, y, sc, s) { const fx = x / sc, fy = y / sc, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0; const u = tx * tx * (3 - 2 * tx), v = ty * ty * (3 - 2 * ty); const a = h2(x0, y0, s), b = h2(x0 + 1, y0, s), c = h2(x0, y0 + 1, s), d = h2(x0 + 1, y0 + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - .47);
const bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
/* 색 보정: 그림자는 푸른 보라, 밝은 곳은 따뜻한 노랑 */
function grade(c, k = 1) {
  const x = c.getContext('2d'), id = x.getImageData(0, 0, c.width, c.height), d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    let r = d[i], g = d[i + 1], b = d[i + 2]; const L = (r * .299 + g * .587 + b * .114) / 255, m = (r + g + b) / 3;
    r = m + (r - m) * 1.1; g = m + (g - m) * 1.1; b = m + (b - m) * 1.1;
    if (L < .52) { const q = (.52 - L) * .5 * k; r = r * (1 - q) + 46 * q; g = g * (1 - q) + 38 * q; b = b * (1 - q) + 92 * q; }
    else if (L > .7) { const q = (L - .7) * .45 * k; r = r * (1 - q) + 255 * q; g = g * (1 - q) + 240 * q; b = b * (1 - q) + 196 * q; }
    d[i] = r < 0 ? 0 : r > 255 ? 255 : r; d[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g; d[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
  }
  x.putImageData(id, 0, 0); return c;
}
ART.grade = grade;

/* ---------- 지형 ---------- */
const ter = []; const solid = new Uint8Array(MW * MH); const feat = {};
for (let y = 0; y < MH; y++) { ter.push([]); for (let x = 0; x < MW; x++) ter[y].push('.'); }
const R = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) ter[y][x] = c; };
const S = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) solid[y * MW + x] = 1; };
const F = (x0, y0, x1, y1, k) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) feat[x + ',' + y] = k; };
R(0, 27, 35, 31, 'q'); S(0, 27, 35, 31);                  // 오론테스 강
R(0, 25, 35, 26, '#');                                    // 부두(돌 선창)
R(17, 27, 18, 28, '=');                                   // 나무 잔교
R(17, 17, 18, 24, '=');                                   // 성문 길
R(6, 7, 29, 7, '=');                                      // 북쪽 거리
R(12, 8, 23, 13, '#'); R(17, 14, 18, 15, '#'); R(16, 16, 19, 16, '#'); // 광장·성문
R(11, 14, 15, 15, '=');                                   // 공방 앞 흙마당
for (let x = 17; x <= 18; x++) for (let y = 27; y <= 28; y++) solid[y * MW + x] = 0;

const wallH = [], wallV = [];
for (let x = 6; x <= 29; x++) { wallH.push([x, 2]); if (x < 16 || x > 19) wallH.push([x, 16]); }
for (let y = 3; y <= 15; y++) { wallV.push([6, y]); wallV.push([29, y]); }
for (const [x, y] of wallH) { solid[y * MW + x] = 1; feat[x + ',' + y] = 'wall'; }
for (const [x, y] of wallV) { solid[y * MW + x] = 1; feat[x + ',' + y] = 'wall'; }
S(16, 15, 16, 16); S(19, 15, 19, 16); F(16, 15, 16, 16, 'gate'); F(19, 15, 19, 16, 'gate');

const houses = [[7, 4], [24, 4], [7, 9], [24, 9], [7, 13], [24, 13]];
houses.forEach(([hx, hy], i) => { S(hx, hy, hx + 3, hy + 1); F(hx, hy, hx + 3, hy + 1, 'house' + i); });
const stalls = [[20, 14, 0]];
for (const [sx, sy] of stalls) S(sx, sy, sx + 2, sy);
const trees = [[12, 5, 'c'], [22, 5, 'c'], [11, 9, 'o'], [27, 7, 'o'], [3, 17, 'o'], [1, 22, 'c'], [11, 21, 'o'], [25, 21, 'o'], [32, 18, 'c'], [34, 22, 'o'], [1, 9, 'o'], [3, 3, 'c'], [31, 4, 'o'], [33, 12, 'c'], [8, 18, 'c'], [28, 18, 'o']];
for (const [x, y] of trees) { solid[y * MW + x] = 1; feat[x + ',' + y] = 'tree'; }
const pots = [[11, 12], [23, 8], [12, 6], [28, 12], [13, 6], [23, 15]];
for (const [x, y] of pots) solid[y * MW + x] = 1;
const fence = [];
S(14, 3, 21, 6); F(14, 3, 21, 6, 'temple');               // 신전
const racks = [[2, 19], [4, 19], [2, 21], [4, 21]];          // 생선 말리는 시렁
for (const [x, y] of racks) { solid[y * MW + x] = 1; feat[x + ',' + y] = 'rack'; }
const cols = []; for (const y of [18, 20, 22]) { cols.push([16, y]); cols.push([19, y]); }   // 열주 거리
for (const [x, y] of cols) { solid[y * MW + x] = 1; feat[x + ',' + y] = 'column'; }
const crates = [[3, 24], [8, 24], [12, 24], [23, 24], [29, 24], [33, 24]];
crates.forEach(([x, y], i) => { solid[y * MW + x] = 1; feat[x + ',' + y] = 'crate' + i; });
const boats = [[4, 28], [11, 29], [27, 29]];                // 작은 고깃배 (3칸)
boats.forEach(([x, y], i) => { for (let k = 0; k < 3; k++) feat[(x + k) + ',' + y] = 'boat'; });
for (let x = 19; x <= 24; x++) for (let y = 27; y <= 28; y++) feat[x + ',' + y] = 'ship';   // 타고 온 배
for (let x = 0; x <= 35; x++) for (const y of [29, 30, 31]) if (!feat[x + ',' + y]) feat[x + ',' + y] = 'river';
for (let x = 0; x <= 35; x++) for (const y of [27, 28]) if (!feat[x + ',' + y] && !(x === 17 || x === 18)) feat[x + ',' + y] = 'river';
S(20, 9, 21, 10); F(20, 9, 21, 10, 'pool');
solid[18 * MW + 21] = 1; feat['21,18'] = 'mile';
pots.forEach(([x, y], i) => { feat[x + ',' + y] = 'pot' + i; });
for (const [sx, sy] of stalls) for (let i = 0; i < 3; i++) feat[(sx + i) + ',' + sy] = 'stall';
S(12, 15, 14, 15); F(12, 15, 14, 15, 'ws');                // 천막 공방
ART.ws = { x: 12, y: 15 };
const rocks = [], brush = [];
ART.brush = brush;

/* ---------- 바닥: 픽셀 단위로 풀과 흙을 칠함 ---------- */
const G = mk(MW * T, MH * T), O = mk(MW * T, MH * T);
const g = G.getContext('2d'), o = O.getContext('2d');
const isGrassy = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH || ter[y][x] === '.' || ter[y][x] === 'w';
const WT = [[22, 62, 84], [31, 84, 106], [44, 110, 134], [70, 140, 160], [150, 200, 210]];
const GR = ['#3b5f3a', '#4a743d', '#5a8642', '#6c984a', '#83ad56', '#a2c26a'].map(rgb);
const DR = ['#8a6644', '#a67c51', '#bb915f', '#cda36d', '#dcb983', '#e9cf9f'].map(rgb);
{
  const W = MW * T, H = MH * T, PT = new Uint8Array(W * H), id = g.createImageData(W, H), d = id.data;
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const tx = px >> 4, ty = py >> 4, c = ter[ty][tx];
    let t = c === '=' || c === 'p' ? 1 : c === '#' || c === 's' ? 2 : c === 'q' ? 3 : 0;
    if (t === 1) {
      const lx = px & 15, ly = py & 15, wob = 1 + Math.floor(vnoise(px, py, 5, 9) * 3.2);
      if ((isGrassy(tx, ty - 1) && ly < wob) || (isGrassy(tx, ty + 1) && 15 - ly < wob - 1) || (isGrassy(tx - 1, ty) && lx < wob) || (isGrassy(tx + 1, ty) && 15 - lx < wob)) t = 0;
    }
    PT[py * W + px] = t;
  }
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const i = py * W + px, t = PT[i]; let col;
    if (t === 0) {
      const tx = px >> 4, ty = py >> 4;
      const n = vnoise(px, py, 46, 1) * .62 + vnoise(px, py, 13, 2) * .38 + (ty >= 19 ? .04 : 0);
      let k = Math.floor(n * 4.2 + bay(px, py) * .9) + 1;
      if (ty > 0 && solid[(ty - 1) * MW + tx] && ter[ty - 1][tx] !== 'w' && (py & 15) < 3) k -= 1;
      if (py > 0 && PT[i - W] === 1) k += 1;
      col = GR[Math.max(1, Math.min(4, k))];
    } else if (t === 1) {
      const n = vnoise(px, py, 22, 3) * .6 + vnoise(px, py, 6, 4) * .4;
      let k = Math.floor(n * 3.4 + bay(px, py) * .8) + 1;
      if (py > 0 && PT[i - W] === 0) k = 0; else if (py > 1 && PT[i - 2 * W] === 0) k = Math.min(k, 1);
      col = DR[Math.max(0, Math.min(4, k))];
    } else if (t === 3) { const n = vnoise(px, py, 18, 5) * .7 + vnoise(px, py, 5, 6) * .3; let k = Math.floor(n * 3 + bay(px, py) * .8) + 1; if (py > 0 && PT[i - W] !== 3) k = 4; else if (py > 1 && PT[i - 2 * W] !== 3) k = 0; col = WT[Math.max(0, Math.min(4, k))]; } else col = [150, 140, 120];
    d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = 255;
  }
  g.putImageData(id, 0, 0);
  ART.isGrassPx = (px, py) => px >= 0 && py >= 0 && px < W && py < H && PT[py * W + px] === 0;
}
const GH = GR.map((c) => `rgb(${c})`), DH = DR.map((c) => `rgb(${c})`);
/* 풀 장식: 풀잎 다발, 꽃밭, 조약돌 */
for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
  const c = ter[ty][tx]; if (c !== '.' || solid[ty * MW + tx]) continue;
  const X = tx * T, Y = ty * T, out = ty >= 19 || tx < 3 || tx > 32 || ty < 2;
  const nt = 1 + Math.floor(hash(tx, ty, 1) * (out ? 4 : 3));
  for (let i = 0; i < nt; i++) {
    const a = 1 + Math.floor(hash(tx, ty, i + 10) * 12), b = 3 + Math.floor(hash(tx, ty, i + 20) * 11);
    P(g, GH[1], X + a, Y + b + 1); P(g, GH[1], X + a + 2, Y + b + 1); P(g, GH[3], X + a + 1, Y + b); P(g, GH[4], X + a + 1, Y + b - 1);
    if (hash(tx, ty, i + 30) < .5) { P(g, GH[3], X + a + 3, Y + b); P(g, GH[5], X + a + 3, Y + b - 1); }
  }
  const meadow = vnoise(tx * 16, ty * 16, 90, 7);
  const nf = meadow > (out ? .6 : .74) ? 1 + Math.floor(hash(tx, ty, 40) * 3) : hash(tx, ty, 41) < .08 ? 1 : 0;
  const FC = [['#f4ecdd', '#e8c34a'], ['#e889a0', '#f7d27a'], ['#b8a6e0', '#f4ecdd'], ['#f2d36b', '#c9973e']];
  for (let i = 0; i < nf; i++) {
    const a = 2 + Math.floor(hash(tx, ty, i + 50) * 12), b = 2 + Math.floor(hash(tx, ty, i + 60) * 12), [pc, cc] = FC[Math.floor(hash(tx, ty, i + 70) * (out ? 4 : 2))];
    P(g, GH[1], X + a, Y + b + 2); P(g, pc, X + a - 1, Y + b); P(g, pc, X + a + 1, Y + b); P(g, pc, X + a, Y + b - 1); P(g, pc, X + a, Y + b + 1); P(g, cc, X + a, Y + b);
  }
  if (hash(tx, ty, 80) < (out ? .12 : .05)) { const a = 3 + Math.floor(hash(tx, ty, 81) * 9), b = 4 + Math.floor(hash(tx, ty, 82) * 9); P(g, '#6f6a78', X + a, Y + b + 1, 4, 1); P(g, '#a8a29a', X + a, Y + b, 4, 1); P(g, '#c9c3b6', X + a, Y + b, 2, 1); }
}
/* 흙길 장식: 자갈과 바퀴 자국 */
for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
  const c = ter[ty][tx]; if (c !== '=' && c !== 'p') continue; const X = tx * T, Y = ty * T;
  for (let i = 0; i < 3; i++) if (hash(tx, ty, i + 90) < .55) { const a = 3 + Math.floor(hash(tx, ty, i + 91) * 10), b = 3 + Math.floor(hash(tx, ty, i + 92) * 10); P(g, DH[0], X + a, Y + b + 1, 2, 1); P(g, DH[5], X + a, Y + b, 2, 1); }
  if (ty === 7 && tx > 4 && tx < 31) { for (let x = 0; x < 16; x++) if (hash(tx * 16 + x, 1, 93) < .7) { P(g, DH[1], X + x, Y + 5); P(g, DH[1], X + x, Y + 11); } }
  if (c === 'p') for (let i = 0; i < 6; i++) P(g, '#e0cc8a', X + Math.floor(hash(tx, ty, i + 200) * 15), Y + Math.floor(hash(tx, ty, i + 220) * 15), 2, 1);
  if ((tx === 17 || tx === 18) && ty > 20) for (let y = 0; y < 16; y++) if (hash(tx, ty * 16 + y, 94) < .6) P(g, DH[1], X + (tx === 17 ? 5 : 10), Y + y);
}

/* ---------- 포장돌 ---------- */
function paving(X, Y, tx, ty, pal) {
  P(g, pal.gr, X, Y, 16, 16);
  g.save(); g.beginPath(); g.rect(X, Y, 16, 16); g.clip();
  const wear = vnoise(tx * 16, ty * 16, 70, 11);
  for (let r = 0; r < 2; r++) {
    const off = ((ty * 2 + r) % 2) * 4;
    for (let bx = -8 + off; bx < 16; bx += 8) {
      const gx = X + bx, gy = Y + r * 8, hv = hash(tx * 7 + bx, ty * 3 + r, 1), col = pal.s[Math.min(pal.s.length - 1, Math.floor(hv * 3 + wear * 1.6))];
      P(g, col, gx + 1, gy + 1, 7, 7); P(g, pal.hi, gx + 1, gy + 1, 6, 1); P(g, pal.hi, gx + 1, gy + 1, 1, 6); P(g, pal.sh, gx + 2, gy + 7, 6, 1); P(g, pal.sh, gx + 7, gy + 2, 1, 6);
      if (hash(tx + bx, ty + r, 9) < .22) { const cx2 = gx + 3 + Math.floor(hash(tx, bx, r) * 3); P(g, pal.sh, cx2, gy + 3, 1, 2); P(g, pal.sh, cx2 + 1, gy + 5, 1, 1); }
      if (pal.moss && hash(tx * 3 + bx, ty + r, 12) < .18) { P(g, '#6f8a4a', gx, gy + 3 + Math.floor(hash(tx, ty, bx) * 4), 1, 2); P(g, '#87a259', gx + 1, gy + 8, 2, 1); }
    }
  }
  g.restore();
}
const PAVE = { s: ['#d6c8a8', '#cbbc9a', '#ddd0b2', '#e4d9be', '#eadfc6'], gr: '#988a6e', hi: '#f1e8d2', sh: '#b2a284', moss: true };
const PAVE_T = { s: ['#e8e3d8', '#dcd6c9', '#efeae0', '#f4f0e7', '#f7f4ee'], gr: '#aba291', hi: '#fbf9f4', sh: '#c9c1b0' };
function wheat(X, Y, tx, ty) {
  P(g, '#8a6a44', X, Y, 16, 16); for (let k = 0; k < 10; k++) P(g, '#a67c51', X + Math.floor(hash(tx, ty, k) * 16), Y + Math.floor(hash(ty, tx, k) * 16), 2, 1);
  P(g, '#5a3d25', X + 2, Y + 3, 1, 12); P(g, '#5a3d25', X + 13, Y + 3, 1, 12); P(g, '#7d5838', X + 2, Y + 4, 12, 1);
  for (let k = 0; k < 16; k++) { P(g, k % 2 ? '#4a743d' : '#5a8642', X + k, Y + 4 + Math.round(Math.sin(k * .8 + tx) * 1.5), 1, 5); }
  for (let k = 0; k < 5; k++) P(g, '#83ad56', X + 1 + k * 3, Y + 4, 2, 1);
  for (let k = 0; k < 3; k++) { const gx = X + 3 + Math.floor(hash(tx, ty, k + 9) * 9), gy = Y + 9; P(g, '#4a2a5a', gx, gy, 3, 3); P(g, '#6a3a7a', gx, gy, 2, 2); P(g, '#9a6aaa', gx, gy, 1, 1); }
  P(g, 'rgba(46,38,92,.3)', X, Y + 14, 16, 2);
}
for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
  const X = x * T, Y = y * T, c = ter[y][x];
  if (c === '#') paving(X, Y, x, y, PAVE);
  else if (c === 's') paving(X, Y, x, y, PAVE_T);
  else if (c === 'w') wheat(X, Y, x, y);
}
/* 광장 가운데 모자이크 */
{ const cx = 14 * T + 8, cy = 12 * T + 8;
  for (let yy = -13; yy <= 13; yy++) for (let xx = -13; xx <= 13; xx++) { const r = Math.hypot(xx, yy); if (r > 13) continue;
    const ring = r > 11.2 ? '#7d6b50' : r > 10 ? '#c9973e' : r > 4 ? ((Math.floor(Math.atan2(yy, xx) / (Math.PI / 4) + 8) + Math.floor(r / 3)) % 2 ? '#b4553a' : '#e9dcc2') : r > 2.6 ? '#3f5f8a' : '#e2b65c';
    if (((xx + yy) & 1) && r <= 10 && r > 4) continue; P(g, ring, cx + xx, cy + yy); } }

/* ---------- 성벽 ---------- */
const ST = { base: '#c7bfac', light: '#e3dccb', dark: '#958c78', mortar: '#a39a86', top: '#d6cfbd', shadow: '#5e5270' };
function stones(X, Y, w, h, seed) {
  for (let ry = 0, r = 0; ry < h; ry += 4, r++) {
    let x = -((r * 3 + seed) % 6);
    while (x < w) { const bw = 4 + Math.floor(hash(seed, r, x) * 4), v = hash(x, r, seed); const col = v < .3 ? '#b8af9b' : v < .7 ? ST.base : '#d3ccba';
      const x0 = Math.max(0, x), x1 = Math.min(w, x + bw - 1); if (x1 > x0) { P(g, col, X + x0, Y + ry, x1 - x0, 3); P(g, ST.light, X + x0, Y + ry, x1 - x0, 1); P(g, ST.dark, X + x1 - 1, Y + ry + 1, 1, 2); }
      x += bw; }
  }
}
function wallTileH(x, y) {
  const X = x * T, Y = y * T;
  P(g, ST.mortar, X, Y + 5, 16, 11); stones(X, Y + 6, 16, 10, x * 7 + y);
  for (const mx of [0, 8]) { P(g, ST.top, X + mx, Y + 1, 6, 4); P(g, ST.light, X + mx, Y + 1, 6, 1); P(g, ST.dark, X + mx + 5, Y + 1, 1, 4); P(g, ST.mortar, X + mx, Y + 5, 6, 1); }
  P(g, ST.light, X, Y + 5, 16, 1); P(g, ST.dark, X, Y + 15, 16, 1);
  if (hash(x, y, 5) < .28) { const vx = X + 2 + Math.floor(hash(x, y, 6) * 10); for (let k = 0; k < 7; k++) { P(g, k % 2 ? '#5a8642' : '#4a743d', vx + (k % 3 === 0 ? 1 : 0), Y + 6 + k, 2, 1); } P(g, '#83ad56', vx - 1, Y + 9, 1, 1); P(g, '#83ad56', vx + 2, Y + 11, 1, 1); }
  if (y === 16) { P(g, 'rgba(46,38,92,.28)', X, Y + 16, 16, 3); }
}
function wallTileV(x, y) {
  const X = x * T, Y = y * T;
  P(g, ST.mortar, X + 3, Y, 10, 16); stones(X + 3, Y, 10, 16, x * 5 + y * 3);
  P(g, ST.light, X + 3, Y, 1, 16); P(g, ST.dark, X + 12, Y, 1, 16); P(g, 'rgba(46,38,92,.22)', X + 13, Y, 2, 16);
}
for (const [x, y] of wallH) wallTileH(x, y);
for (const [x, y] of wallV) { if (!(y === 2 || y === 16)) wallTileV(x, y); }
function tower(x) {
  const X = x * T;
  P(g, '#9e8d70', X, 16 * T, 16, 16); stones(X, 16 * T + 1, 15, 15, x * 11); P(g, '#7a6b52', X + 15, 16 * T, 1, 16);
  P(g, '#2f2638', X + 6, 16 * T + 5, 3, 6); P(g, '#4a3f52', X + 6, 16 * T + 5, 3, 1);
  P(g, 'rgba(46,38,92,.25)', X, 17 * T, 16, 3);
  P(o, '#a8977a', X, 15 * T, 16, 16); P(o, '#c4b593', X, 15 * T + 4, 16, 1); P(o, '#857559', X + 15, 15 * T, 1, 16);
  for (let ry = 6; ry < 16; ry += 4) { P(o, '#8b7b5f', X, 15 * T + ry, 15, 1); for (let k = (ry / 2) % 6; k < 15; k += 6) P(o, '#8b7b5f', X + k, 15 * T + ry - 3, 1, 3); }
  for (const mx of [0, 6, 12]) { P(o, '#b9a986', X + mx, 15 * T - 3, 4, 7); P(o, '#dbcfae', X + mx, 15 * T - 3, 4, 1); P(o, '#8b7b5f', X + mx + 3, 15 * T - 2, 1, 6); }
  P(o, '#b4553a', X + 4, 15 * T + 6, 8, 10); P(o, '#cf6d4c', X + 4, 15 * T + 6, 8, 1); P(o, '#e2b65c', X + 7, 15 * T + 9, 2, 3); P(o, '#8f3f2b', X + 4, 15 * T + 15, 8, 1);
}
tower(16); tower(19);
P(o, '#a8977a', 17 * T, 16 * T, 32, 5); P(o, '#d0c3a2', 17 * T, 16 * T, 32, 1); P(o, '#5e5270', 17 * T, 16 * T + 5, 32, 1);
P(o, '#857559', 17 * T + 15, 16 * T, 2, 6); P(o, '#e2b65c', 17 * T + 14, 16 * T + 1, 4, 2);
for (let i = 0; i < 4; i++) { P(o, '#a8977a', 17 * T + i, 16 * T + 5 + i, 1, 1); P(o, '#a8977a', 19 * T - 1 - i, 16 * T + 5 + i, 1, 1); }

/* ---------- 집 ---------- */
const chimneys = [];
function house(hx, hy, i) {
  const X = hx * T, Y = hy * T, W = 64, alt = i % 2;
  const wall = alt ? '#eadcc0' : '#efe3cb', wsh = alt ? '#cdbb98' : '#d6c6a6';
  P(g, wall, X, Y, W, 32);
  for (let k = 0; k < 40; k++) P(g, hash(hx, k, 1) < .5 ? wsh : '#f6eedd', X + Math.floor(hash(hx, k, 2) * 62), Y + 5 + Math.floor(hash(hy, k, 3) * 20));
  if (hash(hx, hy, 9) < .7) { const cx2 = X + 40 + Math.floor(hash(hx, hy, 8) * 10); P(g, wsh, cx2, Y + 6, 1, 3); P(g, wsh, cx2 + 1, Y + 9, 1, 2); P(g, wsh, cx2, Y + 11, 1, 2); }
  P(g, wsh, X + W - 3, Y, 3, 32); P(g, 'rgba(46,38,92,.22)', X, Y + 4, W, 3);
  P(g, '#b9a888', X, Y + 27, W, 5); P(g, '#a39274', X, Y + 27, W, 1); for (let k = 0; k < 6; k++) P(g, '#a39274', X + 5 + k * 11, Y + 28, 1, 4);
  const dx = X + 27;
  P(g, '#9c8b6b', dx - 3, Y + 11, 16, 3); P(g, '#c2b08c', dx - 3, Y + 11, 16, 1);
  P(g, '#3a2618', dx - 1, Y + 13, 12, 19); P(g, '#6b4a2e', dx, Y + 14, 10, 18); P(g, '#7d5838', dx, Y + 14, 4, 18); P(g, '#55391f', dx + 5, Y + 14, 1, 18);
  for (let r = 0; r < 3; r++) P(g, '#4d341f', dx, Y + 18 + r * 5, 10, 1);
  P(g, '#e2b65c', dx + 7, Y + 23, 1, 1);
  P(g, '#a8987a', dx - 2, Y + 31, 14, 2); P(g, '#cdbd9c', dx - 2, Y + 31, 14, 1);
  for (const wx of [X + 7, X + 47]) {
    P(g, '#5f7f6a', wx - 3, Y + 7, 3, 8); P(g, '#7a9a84', wx - 3, Y + 7, 1, 8); P(g, '#5f7f6a', wx + 7, Y + 7, 3, 8); P(g, '#45604f', wx + 9, Y + 7, 1, 8);
    P(g, '#2b2236', wx, Y + 7, 7, 8); P(g, '#4a3f52', wx, Y + 7, 7, 1); P(g, '#3a2e44', wx + 3, Y + 7, 1, 8);
    P(g, '#cdbd9c', wx - 1, Y + 15, 9, 2); P(g, '#a39274', wx - 1, Y + 16, 9, 1);
    if (hash(wx, hy, 4) < .55) { P(g, '#b4553a', wx + 1, Y + 13, 5, 2); P(g, '#5a8642', wx + 1, Y + 11, 5, 2); P(g, hash(wx, hy, 5) < .5 ? '#e889a0' : '#f4ecdd', wx + 2, Y + 11, 1, 1); P(g, '#f2d36b', wx + 4, Y + 11, 1, 1); }
  }
  if (i === 1 || i === 5) { const rx = X + 4; P(g, '#8a4a3a', rx, Y + 18, 12, 8); for (let k = 0; k < 4; k++) P(g, k % 2 ? '#c9973e' : '#3f5f8a', rx, Y + 19 + k * 2, 12, 1); P(g, '#5a3d25', rx - 1, Y + 17, 14, 1); }
  if (i === 0) { P(g, '#7a5634', X + 50, Y + 24, 8, 5); P(g, '#9a7048', X + 50, Y + 24, 8, 1); P(g, '#c98f4a', X + 51, Y + 22, 3, 2); P(g, '#e0b06a', X + 54, Y + 22, 3, 2); }
  if (i === 5) { P(g, '#c9a14e', dx + 12, Y + 16, 2, 6); P(g, '#e2c070', dx + 12, Y + 16, 1, 1); for (let k = 0; k < 3; k++) { P(g, '#7a5634', X + 4 + k * 5, Y + 24, 3, 3); P(g, '#f0a43a', X + 5 + k * 5, Y + 22, 1, 2); } }
  if (i === 4) { P(g, '#5a2a6a', X + 6, Y + 16, 8, 12); P(g, '#7a3a8a', X + 6, Y + 16, 8, 2); P(g, '#c9a14e', X + 6, Y + 27, 8, 1); P(g, '#5a2a6a', X + 50, Y + 16, 8, 12); P(g, '#7a3a8a', X + 50, Y + 16, 8, 2); P(g, '#c9a14e', X + 50, Y + 27, 8, 1); }
  P(g, 'rgba(46,38,92,.24)', X + W, Y + 4, 3, 28); P(g, 'rgba(46,38,92,.2)', X, Y + 32, W + 3, 2);
  const RY = Y - 30;
  P(o, '#a04a32', X - 2, RY, W + 4, 34);
  for (let r = 0; r < 8; r++) {
    const yy = RY + 3 + r * 4, lt = r < 3;
    for (let x = 0; x < W + 4; x += 4) { const ox = (r % 2) * 2; P(o, '#7e3726', X - 2 + x + ox, yy + 3, 3, 1); P(o, lt || x < 20 ? '#d7795a' : '#c4664a', X - 2 + x + ox, yy, 2, 1); P(o, '#b4553a', X - 2 + x + ox, yy + 1, 3, 2); }
  }
  P(o, '#6e2f20', X - 2, RY, W + 4, 3); P(o, '#c4664a', X - 2, RY + 1, W + 4, 1); P(o, '#a14a33', X - 2, RY + 3, W + 4, 1);
  P(o, '#5e281b', X - 2, RY + 33, W + 4, 1); P(o, '#8f3f2b', X - 2, RY, 2, 34); P(o, '#8f3f2b', X + W, RY, 2, 34);
  for (let k = 0; k < 6; k++) if (hash(hx, k, 21) < .4) P(o, '#6f8a4a', X + Math.floor(hash(hx, k, 22) * 60), RY + 30 + Math.floor(hash(hx, k, 23) * 3), 2, 1);
  if (i === 1 || i === 4) { const cx2 = X + 46, cy2 = RY - 4; P(o, '#9e8d70', cx2, cy2, 7, 10); P(o, '#c4b593', cx2, cy2, 7, 1); P(o, '#7a6b52', cx2 + 6, cy2, 1, 10); P(o, '#3b302a', cx2 + 1, cy2 + 1, 5, 1); chimneys.push([cx2 + 3, cy2]); }
}
houses.forEach(([hx, hy], i) => house(hx, hy, i));

/* ---------- 시장 좌판 ---------- */
function stall(sx, sy, kind) {
  const X = sx * T, Y = sy * T, W = 48;
  P(g, 'rgba(46,38,92,.22)', X - 2, Y + 14, W + 4, 3);
  P(g, '#6b4a2e', X + 1, Y - 12, 2, 28); P(g, '#6b4a2e', X + W - 3, Y - 12, 2, 28);
  P(g, '#8a5f3a', X, Y + 6, W, 10); P(g, '#a8744a', X, Y + 4, W, 3); P(g, '#c48a58', X, Y + 4, W, 1); P(g, '#6e4a2c', X, Y + 15, W, 1);
  for (let i = 8; i < W; i += 10) P(g, '#7a5232', X + i, Y + 7, 1, 8);
  if (kind === 0) {
    const fr = [['#c0392b', '#e8705f'], ['#e67e22', '#f5b04c'], ['#7da34a', '#a9cc6a'], ['#6a3a5a', '#9a5a8a'], ['#e8c34a', '#f7e08a']];
    for (let i = 0; i < 9; i++) { const [c, h] = fr[i % 5]; P(g, '#7a5232', X + 2 + i * 5, Y + 3, 5, 2); P(g, c, X + 3 + i * 5, Y, 3, 3); P(g, c, X + 2 + i * 5, Y + 1, 5, 2); P(g, h, X + 3 + i * 5, Y, 1, 1); }
    P(g, '#9a7048', X + W + 2, Y + 6, 8, 8); P(g, '#b88a58', X + W + 2, Y + 6, 8, 1); P(g, '#7a5232', X + W + 5, Y + 6, 1, 8); P(g, '#e67e22', X + W + 3, Y + 4, 3, 2);
  } else {
    for (let i = 0; i < 5; i++) { const px = X + 4 + i * 9; P(g, '#b4553a', px, Y - 3, 6, 7); P(g, '#8f3f2b', px + 5, Y - 3, 1, 7); P(g, '#b4553a', px + 1, Y - 5, 4, 2); P(g, '#d7795a', px + 1, Y - 2, 1, 4); P(g, '#e2b65c', px, Y, 6, 1); }
    P(g, '#d9c38f', X + W + 2, Y + 4, 7, 10); P(g, '#b9a26e', X + W + 7, Y + 4, 2, 10); P(g, '#efe0b0', X + W + 3, Y + 4, 3, 1);
  }
  const AY = Y - 18;
  for (let i = 0; i < W + 4; i += 6) { P(o, '#f1e6d0', X - 2 + i, AY, 3, 12); P(o, kind ? '#5f7f6a' : '#c9973e', X + 1 + i, AY, 3, 12); P(o, kind ? '#4a6655' : '#a67a2e', X + 3 + i, AY + 1, 1, 11); }
  P(o, 'rgba(255,250,230,.35)', X - 2, AY, W + 4, 1); P(o, 'rgba(46,38,92,.25)', X - 2, AY + 11, W + 4, 1);
  for (let i = 0; i < W + 4; i += 3) P(o, i % 6 ? (kind ? '#5f7f6a' : '#c9973e') : '#f1e6d0', X - 2 + i, AY + 12, 2, 1 + (i % 6 === 0 ? 1 : 0));
  P(g, 'rgba(46,38,92,.2)', X - 2, Y - 5, W + 4, 3);
}
stalls.forEach(([sx, sy, k]) => stall(sx, sy, k));

/* ---------- 샘터 연못 ---------- */
{ const X = 20 * T, Y = 9 * T;
  P(g, 'rgba(46,38,92,.28)', X + 2, Y + 30, 32, 3);
  P(g, '#9c8f78', X - 1, Y - 1, 34, 34); P(g, '#c9bfa8', X - 1, Y - 1, 34, 2); P(g, '#c9bfa8', X - 1, Y - 1, 2, 34); P(g, '#7d7262', X + 31, Y, 2, 33); P(g, '#7d7262', X, Y + 31, 33, 2);
  for (let k = 0; k < 8; k++) { P(g, '#8a7f6c', X - 1 + k * 4, Y - 1, 1, 2); P(g, '#8a7f6c', X - 1 + k * 4, Y + 31, 1, 2); }
  P(g, '#1f4a5e', X + 2, Y + 2, 28, 28); P(g, '#2f6a80', X + 3, Y + 3, 26, 20); P(g, '#3f8aa0', X + 4, Y + 4, 10, 2); P(g, '#5fa8bf', X + 5, Y + 5, 4, 1);
  P(g, '#6f8a4a', X + 2, Y + 26, 6, 4); P(g, '#5a8642', X + 24, Y + 2, 6, 3); P(g, '#e889a0', X + 4, Y + 25, 2, 2);
  P(g, '#8a7f6c', X + 13, Y + 29, 6, 3); P(g, '#5fa8bf', X + 15, Y + 30, 2, 2); }

/* ---------- 연단(베마) ---------- */
{ const X = 16 * T, Y = 9 * T;
  P(g, 'rgba(46,38,92,.22)', X + 2, Y + 15, 64, 3);
  P(g, '#bfb39a', X, Y + 2, 64, 13); P(g, '#e0d6be', X, Y + 2, 64, 2); P(g, '#9e9279', X, Y + 14, 64, 2);
  for (let i = 0; i < 64; i += 16) { P(g, '#b0a58c', X + i, Y + 4, 1, 10); P(g, '#d0c6ae', X + i + 1, Y + 4, 1, 10); }
  for (let i = 0; i < 64; i += 4) P(g, i % 8 ? '#a8423a' : '#c9973e', X + i, Y + 6, 2, 1); }

/* ---------- 항아리 ---------- */
pots.forEach(([x, y], i) => { const X = x * T, Y = y * T, big = i % 3 === 0;
  ell(g, X + 8, Y + 14, 6, 2, 'rgba(46,38,92,.3)');
  if (big) { P(g, '#a04a32', X + 3, Y + 3, 10, 11); P(g, '#a04a32', X + 2, Y + 6, 12, 6); P(g, '#7e3726', X + 11, Y + 4, 2, 10); P(g, '#7e3726', X + 13, Y + 6, 1, 6); P(g, '#d7795a', X + 4, Y + 5, 2, 5); P(g, '#f0a48a', X + 4, Y + 6, 1, 2); P(g, '#8f3f2b', X + 5, Y + 1, 6, 2); P(g, '#6e2f20', X + 6, Y + 1, 4, 1); P(g, '#e2b65c', X + 3, Y + 8, 10, 1); P(g, '#3b2f2a', X + 3, Y + 10, 10, 1); }
  else { P(g, '#b4553a', X + 4, Y + 5, 8, 9); P(g, '#b4553a', X + 3, Y + 7, 10, 5); P(g, '#8f3f2b', X + 10, Y + 6, 2, 8); P(g, '#d7795a', X + 5, Y + 7, 1, 4); P(g, '#a14a33', X + 5, Y + 3, 6, 2); P(g, '#7a3424', X + 6, Y + 3, 4, 1); P(g, '#e2b65c', X + 4, Y + 10, 8, 1); }
});

/* ---------- 나무: 줄기는 바닥, 잎은 따로 그려 바람에 흔들림 ---------- */
const canopies = [];
const OL = ['#2f4a36', '#43603f', '#5d7a4f', '#7b9566', '#a3b78a', '#cdd7b2'];
function tree(x, y, kind) {
  const X = x * T, Y = y * T;
  ell(g, X + 9, Y + 14, 10, 3, 'rgba(46,38,92,.3)');
  if (kind === 'c') {
    P(g, '#4d341f', X + 7, Y + 8, 3, 7); P(g, '#6b4a2e', X + 7, Y + 8, 1, 7);
    const c = mk(16, 42), q = c.getContext('2d'), cx = 8;
    for (let yy = 0; yy < 38; yy++) { const w = Math.max(1, Math.round(5.5 * Math.sin(Math.PI * Math.min(1, (yy + 2) / 40)))); P(q, '#24402c', cx - w, yy + 1, w * 2 + 1, 1); }
    for (let yy = 2; yy < 36; yy += 2) { const w = Math.max(1, Math.round(4.6 * Math.sin(Math.PI * Math.min(1, (yy + 2) / 40)))); const jit = Math.floor(hash(x, yy, 3) * 2); P(q, '#35573a', cx - w + jit, yy, w + 1, 1); if (yy % 4 === 0) P(q, '#4f7a4c', cx - w + 1 + jit, yy - 1, Math.max(1, w - 1), 1); if (yy % 6 === 0) P(q, '#7aa06a', cx - w + 1, yy - 1, 1, 1); }
    canopies.push({ c: grade(c), x: X, y: Y - 27, k: 'c', s: hash(x, y, 1) * 6 });
  } else {
    P(g, '#5a3d25', X + 6, Y + 3, 4, 11); P(g, '#7d5838', X + 6, Y + 3, 1, 11); P(g, '#3f2a19', X + 9, Y + 3, 1, 11); P(g, '#5a3d25', X + 4, Y + 12, 2, 2); P(g, '#5a3d25', X + 10, Y + 12, 2, 2); P(g, '#7d5838', X + 7, Y + 6, 1, 3); P(g, '#3f2a19', X + 8, Y + 9, 1, 2);
    const c = mk(36, 32), q = c.getContext('2d'), cx = 18, cy = 15;
    const cl = [];
    for (let i = 0; i < 24; i++) { const a = hash(x, y, i) * Math.PI * 2, d = hash(x, y, i + 30) * 9; cl.push([cx + Math.round(Math.cos(a) * d * 1.25), cy + Math.round(Math.sin(a) * d * .85), 4 + Math.floor(hash(x, y, i + 60) * 3)]); }
    cl.sort((a, b) => a[1] - b[1]);
    for (const [a, b, r] of cl) disc(q, a, b + 2, r, OL[0]);
    for (const [a, b, r] of cl) disc(q, a, b + 1, r - 1, OL[1]);
    for (const [a, b, r] of cl) disc(q, a, b, r - 2, OL[2]);
    for (const [a, b, r] of cl) if (a < cx + 4 && b < cy + 3) disc(q, a - 1, b - 1, Math.max(1, r - 3), OL[3]);
    for (const [a, b, r] of cl) if (a < cx && b < cy) disc(q, a - 2, b - 2, Math.max(1, r - 4), OL[4]);
    for (let i = 0; i < 22; i++) { const px = 4 + Math.floor(hash(x, y, i + 90) * 28), py = 3 + Math.floor(hash(x, y, i + 120) * 22); const id = q.getImageData(px, py, 1, 1).data; if (id[3]) { P(q, py < 14 ? OL[5] : OL[3], px, py); P(q, OL[1], px + 1, py + 1); } }
    if (hash(x, y, 7) < .6) for (let i = 0; i < 5; i++) { const px = 6 + Math.floor(hash(x, y, i + 140) * 24), py = 8 + Math.floor(hash(x, y, i + 150) * 16); const id = q.getImageData(px, py, 1, 1).data; if (id[3]) { P(q, '#4a3a5a', px, py); P(q, '#7a6a8a', px, py - 1); } }
    canopies.push({ c: grade(c), x: X - 10, y: Y - 23, k: 'o', s: hash(x, y, 1) * 6 });
  }
}
for (const [x, y, k] of trees) tree(x, y, k);
ART.canopies = canopies;

/* ---------- 신전 ---------- */
{ const X = 14 * T, Y = 3 * T, W = 128;
  P(g, '#ebe5d9', X, Y, W, 64);
  P(g, '#6d6273', X + 10, Y, W - 20, 36); P(g, '#5a4f62', X + 10, Y, W - 20, 3);
  for (let i = 0; i < 9; i++) P(g, '#7d7282', X + 12 + i * 12, Y + 6, 6, 1);
  P(g, '#3f2a19', X + 54, Y + 12, 20, 24); P(g, '#5a3d25', X + 56, Y + 13, 16, 23); P(g, '#c9a14e', X + 62, Y + 18, 4, 4);
  for (let i = 0; i < 3; i++) { const sy = Y + 48 + i * 5; P(g, ['#e6dfd0', '#d8d0bf', '#cfc6b3'][i], X - i * 2, sy, W + i * 4, 5); P(g, '#f7f3ea', X - i * 2, sy, W + i * 4, 1); P(g, '#b8ae98', X - i * 2, sy + 4, W + i * 4, 1); }
  for (let i = 0; i < 6; i++) { const cx = X + 6 + i * 22; P(g, 'rgba(46,38,92,.25)', cx + 8, Y + 4, 4, 42); P(g, '#d8d0bf', cx - 1, Y + 42, 10, 6); P(g, '#f4efe4', cx, Y, 8, 42); P(g, '#cfc6b2', cx + 6, Y, 2, 42); P(g, '#fbf8f1', cx + 1, Y, 1, 42); P(g, '#ddd6c6', cx + 3, Y, 1, 42); }
  const PY = Y - 26;
  P(o, '#ebe5d9', X - 4, PY + 14, W + 8, 14); P(o, '#d8cfbd', X - 4, PY + 22, W + 8, 2); P(o, '#bfb6a2', X - 4, PY + 27, W + 8, 2);
  for (let i = 0; i < W + 8; i += 8) { P(o, '#cfc6b2', X - 4 + i, PY + 15, 3, 6); P(o, '#f7f3ea', X - 4 + i, PY + 15, 1, 6); }
  for (let r = 0; r < 14; r++) { const w = Math.round((W + 8) * (r + 1) / 14 / 2); P(o, '#f2ede2', X + W / 2 - w, PY + r, w * 2, 1); }
  for (let r = 3; r < 13; r++) { const w = Math.round((W - 12) * (r - 2) / 11 / 2); P(o, '#d8cfbd', X + W / 2 - w, PY + r + 1, w * 2, 1); }
  P(o, '#c9a14e', X + W / 2 - 10, PY + 8, 20, 3); P(o, '#a5822f', X + W / 2 - 10, PY + 10, 20, 1);
}
/* ---------- 열주 ---------- */
for (const [x, y] of cols) { const X = x * T, Y = y * T;
  ell(g, X + 8, Y + 14, 7, 2, 'rgba(46,38,92,.3)'); P(g, '#d8d0bf', X + 3, Y + 10, 10, 5); P(g, '#f4efe4', X + 5, Y - 18, 6, 28); P(g, '#cfc6b2', X + 9, Y - 18, 2, 28); P(g, '#fbf8f1', X + 6, Y - 18, 1, 28);
  P(o, '#e6dfd0', X + 3, Y - 22, 10, 4); P(o, '#f7f3ea', X + 3, Y - 22, 10, 1); P(o, '#b8ae98', X + 3, Y - 19, 10, 1); }
{ const Y = 17 * T - 24; P(o, 'rgba(46,38,92,.2)', 16 * T + 3, Y + 6, 4 * T - 6, 2); }
/* ---------- 생선 시렁 ---------- */
for (const [x, y] of racks) { const X = x * T, Y = y * T; ell(g, X + 8, Y + 14, 7, 2, 'rgba(46,38,92,.3)'); P(g, '#6b4a2e', X + 2, Y + 1, 1, 13); P(g, '#6b4a2e', X + 13, Y + 1, 1, 13); P(g, '#8a6a45', X + 1, Y + 2, 14, 1);
  for (let k = 0; k < 4; k++) { P(g, '#9fb3bf', X + 3 + k * 3, Y + 3, 2, 6); P(g, '#c9d6de', X + 3 + k * 3, Y + 3, 1, 3); P(g, '#7f939f', X + 3 + k * 3, Y + 8, 2, 1); } }
/* ---------- 화물 ---------- */
crates.forEach(([x, y], i) => { const X = x * T, Y = y * T; ell(g, X + 8, Y + 14, 7, 2, 'rgba(46,38,92,.3)');
  if (i % 2) { P(g, '#a04a32', X + 4, Y + 2, 8, 12); P(g, '#d7795a', X + 5, Y + 3, 2, 8); P(g, '#7e3726', X + 10, Y + 3, 2, 11); P(g, '#7e3726', X + 6, Y, 4, 2); P(g, '#a04a32', X + 3, Y + 4, 1, 4); P(g, '#a04a32', X + 12, Y + 4, 1, 4); }
  else { P(g, '#8a6a45', X + 2, Y + 3, 12, 11); P(g, '#a8844f', X + 2, Y + 3, 12, 2); P(g, '#6b4a2e', X + 2, Y + 8, 12, 1); P(g, '#6b4a2e', X + 7, Y + 3, 1, 11); P(g, '#d9cfb8', X + 4, Y + 1, 8, 2); } });
/* ---------- 선창 가장자리 ---------- */
for (let x = 0; x < MW; x++) { if (x === 17 || x === 18) continue; P(g, '#8e8572', x * T, 27 * T - 3, 16, 3); P(g, '#b8ae98', x * T, 27 * T - 3, 16, 1); if (x % 4 === 1) { P(g, '#5a4a3e', x * T + 6, 26 * T + 6, 4, 6); P(g, '#7a6a5e', x * T + 6, 26 * T + 6, 4, 1); } }
/* ---------- 잔교 ---------- */
for (let y = 27; y <= 28; y++) { const Y = y * T; P(g, '#7a5634', 17 * T, Y, 32, 16); for (let k = 0; k < 16; k += 4) { P(g, '#a8844f', 17 * T, Y + k, 32, 3); P(g, '#5a3d25', 17 * T, Y + k + 3, 32, 1); } }
for (const px of [17 * T, 19 * T - 3]) { P(g, '#4a3523', px, 29 * T - 2, 3, 6); }
/* ---------- 고깃배 ---------- */
for (const [x, y] of boats) { const X = x * T, Y = y * T;
  P(g, 'rgba(10,30,50,.35)', X + 2, Y + 12, 44, 3); P(g, '#5a3d25', X + 2, Y + 4, 44, 9); P(g, '#7a5634', X + 4, Y + 4, 40, 2); P(g, '#3f2a19', X + 2, Y + 11, 44, 2); P(g, '#5a3d25', X, Y + 2, 4, 6); P(g, '#5a3d25', X + 44, Y + 2, 4, 6);
  P(g, '#c9bfa8', X + 14, Y + 6, 10, 3); P(g, '#8a7a5a', X + 26, Y + 6, 6, 3); }
/* ---------- 타고 온 배 ---------- */
{ const X = 19 * T, Y = 27 * T;
  P(g, 'rgba(10,30,50,.35)', X + 4, Y + 28, 92, 4); P(g, '#4a3523', X + 2, Y + 8, 94, 20); P(g, '#6b4a2e', X + 4, Y + 8, 90, 3); P(g, '#3f2a19', X + 2, Y + 24, 94, 4); for (let k = 0; k < 6; k++) P(g, '#2a1d14', X + 10 + k * 14, Y + 14, 4, 3);
  P(g, '#6b4a2e', X + 90, Y + 2, 8, 10); P(g, '#a8423a', X + 92, Y + 4, 4, 2);
  P(g, '#5a3d25', X + 46, Y - 30, 3, 40); P(o, '#5a3d25', X + 46, Y - 34, 3, 8);
  P(o, '#efe4cf', X + 28, Y - 30, 40, 26); P(o, '#d9cfb8', X + 28, Y - 10, 40, 6); P(o, '#a8423a', X + 28, Y - 22, 40, 3); P(o, '#5a3d25', X + 26, Y - 31, 44, 2); }
/* ---------- 이정표 ---------- */
{ const X = 21 * T, Y = 18 * T;
  ell(g, X + 8, Y + 14, 6, 2, 'rgba(46,38,92,.3)'); P(g, '#c9c3b6', X + 5, Y - 6, 7, 20); P(g, '#e9e5dc', X + 5, Y - 6, 7, 1); P(g, '#a8a29a', X + 11, Y - 5, 1, 19); P(g, '#e9e5dc', X + 4, Y - 7, 9, 2);
  for (let i = 0; i < 4; i++) P(g, '#7a7468', X + 6, Y - 2 + i * 3, 5, 1); }
for (let i = 0; i < 26; i++) { const x = Math.floor(hash(i, 3, 5) * MW), y = 17 + Math.floor(hash(i, 7, 2) * 8); if (ter[y][x] !== '.' || solid[y * MW + x]) continue; const X = x * T + 4, Y = y * T + 8; P(g, 'rgba(46,38,92,.3)', X + 1, Y + 3, 6, 1); P(g, '#8a8478', X, Y, 6, 3); P(g, '#bdb8ac', X, Y, 5, 1); }
/* 공방 자리 흙바닥 위 그림자 */
P(g, 'rgba(46,38,92,.18)', ART.ws.x * T, (ART.ws.y + 1) * T, 48, 2);

grade(G); grade(O);
ART.houses = houses; ART.G = G; ART.O = O; ART.solid = solid; ART.ter = ter; ART.feat = feat; ART.chimneys = chimneys;


/* ---------- 인물 그림 ---------- */
function outlineShadow(c, sw, sy) {
  const g2 = c.getContext('2d'), w = c.width, h = c.height;
  const id = g2.getImageData(0, 0, w, h), d = id.data, a = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] > 200 ? 1 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (a[i]) continue;
    let n = -1; if (y > 0 && a[i - w]) n = i - w; else if (x > 0 && a[i - 1]) n = i - 1; else if (x < w - 1 && a[i + 1]) n = i + 1; else if (y < h - 1 && a[i + w]) n = i + w;
    if (n < 0) continue;
    // 선택적 외곽선: 맞닿은 색을 어둡고 푸르게
    d[i * 4] = Math.round(d[n * 4] * .32 + 10); d[i * 4 + 1] = Math.round(d[n * 4 + 1] * .28 + 8); d[i * 4 + 2] = Math.round(d[n * 4 + 2] * .3 + 26); d[i * 4 + 3] = 245;
  }
  g2.putImageData(id, 0, 0);
  ART.grade(c, .8);
  g2.globalCompositeOperation = 'destination-over';
  ell(g2, Math.floor(w / 2), sy, sw, 1, 'rgba(30,24,60,.3)');
  g2.globalCompositeOperation = 'source-over';
}
function genChar(sp, dir, fr) {
  const c = mk(16, 20), x = c.getContext('2d');
  const Q = (col, a, b, w, h) => P(x, col, a, b, w, h);
  let hy = 2, by = 8, bx0 = 4, bx1 = 11;
  if (sp.tall) { hy = 1; by = 7; }
  if (sp.child) { hy = 6; by = 12; bx0 = 5; bx1 = 10; }
  if (sp.sit) { hy += 4; by += 4; bx0 -= 1; bx1 += 1; }
  const st = fr === 1 ? 1 : fr === 2 ? -1 : 0, feet = sp.feet || '#4d341f';
  const fy = 18;
  if (sp.sit) { if (dir !== 3) { Q(feet, bx0, fy, 3, 1); Q(feet, bx1 - 2, fy, 3, 1); } }
  else if (dir === 0 || dir === 3) { if (st !== -1) Q(feet, 5, fy, 2, 1); if (st !== 1) Q(feet, 9, fy, 2, 1); }
  else { const s = dir === 1 ? -1 : 1; Q(feet, 6 + st * s, fy, 2, 1); Q(feet, 8 - st * s, fy, 2, 1); }
  if (sp.pack && dir === 0) { Q('#7a5634', 4, by + 1, 1, 4); Q('#7a5634', 11, by + 1, 1, 4); }
  if (sp.pack && dir === 1) Q('#7a5634', 10, by, 4, 6);
  if (sp.pack && dir === 2) Q('#7a5634', 2, by, 4, 6);
  const bh = 18 - by;
  Q(sp.robe, bx0, by, bx1 - bx0 + 1, bh);
  if (dir === 1) Q(sp.robe2, bx1, by, 1, bh); else if (dir === 2) Q(sp.robe2, bx0, by, 1, bh); else Q(sp.robe2, bx1, by, 1, bh);
  if (sp.mantle) { if (dir === 0) { Q(sp.mantle, bx0, by, 3, bh - 2); Q(sp.mantle, bx0 + 3, by, 1, 3); } else if (dir === 3) Q(sp.mantle, bx0 + 2, by, bx1 - bx0 - 3, bh - 3); else if (dir === 1) Q(sp.mantle, bx0 + 3, by, 4, bh - 2); else Q(sp.mantle, bx0 + 1, by, 4, bh - 2); }
  Q(sp.trim, bx0, 17, bx1 - bx0 + 1, 1);
  if (!sp.sit) { Q('rgba(255,245,220,.22)', bx0, by, 1, bh - 1); if (dir === 0 || dir === 3) { Q(sp.robe2, 8, by + 7, 1, bh - 8); Q('rgba(255,245,220,.16)', 7, by + 8, 1, bh - 9); } Q('rgba(30,20,50,.2)', bx0, 16, bx1 - bx0 + 1, 1);
    if (st === 1) { Q(sp.robe, bx0 - 1, 16, 1, 2); Q(sp.trim, bx0 - 1, 17, 1, 1); } else if (st === -1) { Q(sp.robe, bx1 + 1, 16, 1, 2); Q(sp.trim, bx1 + 1, 17, 1, 1); } }
  if (dir === 0) Q(sp.trim, 7, by, 2, 1);
  if (sp.belt) Q(sp.belt, bx0, by + 4, bx1 - bx0 + 1, 1);
  if (sp.pack && dir === 3) { Q('#7a5634', 5, by + 1, 6, 6); Q('#5a3d25', 5, by + 1, 6, 1); Q('#9a7048', 6, by + 3, 4, 1); }
  if (sp.pack && dir === 0) { Q('#5a3d25', 6, by, 1, 4); Q('#5a3d25', 9, by, 1, 4); }
  if (dir === 0 || dir === 3) {
    const la = st === 1 ? 1 : 0, ra = st === -1 ? 1 : 0;
    Q(sp.robe, bx0 - 1, by + 1, 1, 5 - la); Q(sp.robe, bx1 + 1, by + 1, 1, 5 - ra);
    Q(sp.skin, bx0 - 1, by + 6 - la, 1, 1); Q(sp.skin, bx1 + 1, by + 6 - ra, 1, 1);
  } else { const ax = dir === 1 ? 7 : 8; Q(sp.robe2, ax + st, by + 1, 2, 5); Q(sp.skin, ax + st, by + 6, 2, 1); }
  Q(sp.skin, 5, hy, 6, 6);
  Q(sp.skin2 || 'rgba(60,30,50,.14)', 5, hy + 5, 6, 1); Q('rgba(60,30,50,.12)', 10, hy + 1, 1, 4); Q('rgba(255,240,220,.18)', 5, hy + 1, 1, 3);
  const eye = '#2a1d17', H = sp.hair, sc = sp.scarf;
  if (dir === 0) { Q(eye, 6, hy + 3, 1, 1); Q(eye, 9, hy + 3, 1, 1); Q('rgba(200,90,70,.25)', 6, hy + 4, 1, 1); Q('rgba(200,90,70,.25)', 9, hy + 4, 1, 1); }
  if (dir === 1) { Q(eye, 6, hy + 3, 1, 1); Q(sp.skin, 4, hy + 3, 1, 1); }
  if (dir === 2) { Q(eye, 9, hy + 3, 1, 1); Q(sp.skin, 11, hy + 3, 1, 1); }
  const style = sp.style;
  if (style === 'short' || style === 'curly' || style === 'long') {
    if (dir === 0) { Q(H, 5, hy, 6, 2); Q(H, 5, hy + 2, 1, 1); Q(H, 10, hy + 2, 1, 1); }
    if (dir === 1) { Q(H, 5, hy, 6, 2); Q(H, 8, hy + 2, 3, 2); }
    if (dir === 2) { Q(H, 5, hy, 6, 2); Q(H, 5, hy + 2, 3, 2); }
    if (dir === 3) Q(H, 5, hy, 6, 5);
    if (dir !== 3) Q('rgba(255,250,235,.22)', 6, hy, 2, 1); else Q('rgba(255,250,235,.18)', 6, hy + 1, 3, 1);
    if (style === 'curly') { Q(H, 5, hy - 1, 6, 1); Q(H, 4, hy + 1, 1, 2); Q(H, 11, hy + 1, 1, 2); Q('rgba(255,255,255,.15)', 6, hy - 1, 1, 1); Q('rgba(255,255,255,.15)', 9, hy, 1, 1); }
    if (style === 'long') { if (dir !== 2) Q(H, 10, hy + 2, 1, 5); if (dir !== 1) Q(H, 5, hy + 2, 1, 5); if (dir === 3) Q(H, 5, hy + 4, 6, 3); }
  } else if (style === 'bald') {
    if (dir === 0) { Q(H, 5, hy + 2, 1, 2); Q(H, 10, hy + 2, 1, 2); Q('#f0c9a3', 7, hy, 2, 1); }
    if (dir === 1) { Q(H, 9, hy + 2, 2, 3); Q('#f0c9a3', 6, hy, 2, 1); }
    if (dir === 2) { Q(H, 5, hy + 2, 2, 3); Q('#f0c9a3', 8, hy, 2, 1); }
    if (dir === 3) { Q(H, 5, hy + 3, 6, 3); Q('#f0c9a3', 7, hy + 1, 2, 1); }
  } else if (style === 'scarf' || style === 'hood') {
    const cc = style === 'hood' ? sp.robe2 : sc;
    if (H && dir === 0) Q(H, 6, hy + 1, 4, 1);
    if (dir === 0) { Q(cc, 4, hy - 1, 8, 2); Q(cc, 4, hy + 1, 1, 6); Q(cc, 11, hy + 1, 1, 6); }
    if (dir === 1) { Q(cc, 4, hy - 1, 8, 2); Q(cc, 8, hy + 1, 4, 6); }
    if (dir === 2) { Q(cc, 4, hy - 1, 8, 2); Q(cc, 4, hy + 1, 4, 6); }
    if (dir === 3) Q(cc, 4, hy - 1, 8, 8);
    Q('rgba(255,255,255,.18)', 5, hy - 1, 3, 1);
  }
  if (sp.beard && dir !== 3) {
    const B = sp.beard;
    if (dir === 0) { Q(B, 5, hy + 4, 6, 2); Q(B, 6, hy + 6, 4, 1); Q(sp.skin, 7, hy + 4, 2, 1); }
    if (dir === 1) { Q(B, 5, hy + 4, 4, 2); Q(B, 5, hy + 6, 3, 1); }
    if (dir === 2) { Q(B, 7, hy + 4, 4, 2); Q(B, 8, hy + 6, 3, 1); }
  }
  if (sp.head === 'hat') { Q('#c9a956', 3, hy, 10, 1); Q('#d9bc6a', 5, hy - 2, 6, 2); Q('#a8873e', 5, hy - 1, 6, 1); Q('#e8d08a', 6, hy - 2, 3, 1); }
  if (sp.head === 'wreath') { Q('#4f7a32', 4, hy, 8, 1); for (const k of [4, 6, 8, 10]) Q('#86b555', k, hy - 1, 1, 1); if (dir === 3) Q('#4f7a32', 4, hy + 1, 8, 1); }
  if (sp.stripe && (style === 'scarf')) { Q('#3f5f8a', 4, hy, 8, 1); if (dir !== 3) { Q('#a8423a', 4, hy + 3, 1, 1); Q('#a8423a', 11, hy + 3, 1, 1); } else Q('#a8423a', 4, hy + 3, 8, 1); }
  if (sp.head === 'crown') { Q('#4f7a32', 4, hy, 8, 1); Q('#e889a0', 4, hy - 1, 2, 1); Q('#f2d36b', 7, hy - 1, 2, 1); Q('#b8a6e0', 10, hy - 1, 2, 1); }
  if (sp.staff) { const sx = dir === 1 ? 3 : 12; Q('#7d5838', sx, hy - 1, 1, 19 - hy); Q('#a8844f', sx, hy - 1, 1, 1); Q('#5a3d25', sx - (dir === 1 ? 0 : 1), hy - 2, 2, 1); }
  outlineShadow(c, sp.child ? 4 : 5, 18);
  return c;
}
function genOx(dir, fr, garland) {
  const c = mk(24, 20), x = c.getContext('2d');
  const Q = (col, a, b, w, h) => P(x, col, a, b, w, h);
  const left = dir === 1 || dir === 0;
  const legs = fr === 1 ? [0, 1, 1, 0] : fr === 2 ? [1, 0, 0, 1] : [0, 0, 0, 0];
  [6, 9, 15, 18].forEach((lx, i) => { Q('#5f4029', lx, 14, 2, 4 - legs[i]); Q('#2f2118', lx, 18 - legs[i], 2, 1); });
  Q('#7b5537', 5, 7, 15, 8); Q('#946a47', 6, 7, 13, 1); Q('#5f4029', 6, 14, 13, 1); Q('#8c6040', 7, 9, 3, 2); Q('#6a4830', 13, 9, 3, 2); Q('#6a4830', 16, 11, 2, 1);
  Q('#7b5537', 1, 5, 6, 6); Q('#d9b89a', 0, 8, 3, 3); Q('#3b2a20', 0, 9, 1, 1); Q('#1e1410', 3, 7, 1, 1); Q('#5f4029', 6, 6, 1, 2);
  Q('#efe4cf', 1, 3, 1, 2); Q('#efe4cf', 5, 3, 1, 2); Q('#efe4cf', 0, 2, 1, 1); Q('#efe4cf', 6, 2, 1, 1);
  Q('#5f4029', 20, 8, 1, 6); Q('#3b2a20', 20, 13, 1, 2);
  if (garland) { Q('#c45a7a', 6, 7, 2, 8); for (let k = 7; k < 15; k += 2) Q('#86b555', 6, k, 1, 1); Q('#e8c34a', 7, 10, 1, 1); }
  outlineShadow(c, 9, 19);
  if (left) return c;
  const m = mk(24, 20), mx = m.getContext('2d'); mx.translate(24, 0); mx.scale(-1, 1); mx.drawImage(c, 0, 0); return m;
}
function genCamel(dir, fr) {
  const c = mk(26, 26), x = c.getContext('2d'); const Q = (col, a, b, w, h) => P(x, col, a, b, w, h);
  const lg = fr === 1 ? [0, 1, 1, 0] : fr === 2 ? [1, 0, 0, 1] : [0, 0, 0, 0];
  [8, 10, 17, 19].forEach((lx, i) => { Q('#a8844f', lx, 17, 2, 7 - lg[i]); Q('#5a3d25', lx, 24 - lg[i], 2, 1); });
  Q('#c49a62', 7, 11, 15, 7); Q('#d8b27a', 8, 11, 13, 1); Q('#a8844f', 8, 17, 13, 1);
  Q('#c49a62', 11, 7, 7, 5); Q('#dcb984', 12, 7, 5, 1); Q('#a8423a', 9, 10, 11, 3); Q('#e2b65c', 9, 11, 11, 1);
  Q('#c49a62', 4, 5, 3, 8); Q('#c49a62', 1, 3, 6, 4); Q('#d8b27a', 2, 3, 4, 1); Q('#1e1410', 3, 4, 1, 1); Q('#a8844f', 0, 5, 2, 2); Q('#8a6a45', 5, 2, 1, 2);
  Q('#c49a62', 22, 12, 1, 5); Q('#8a6a45', 22, 16, 1, 2); Q('#e2b65c', 5, 9, 2, 2);
  outlineShadow(c, 10, 25);
  if (dir === 1 || dir === 0) return c;
  const m = mk(26, 26), mx = m.getContext('2d'); mx.translate(26, 0); mx.scale(-1, 1); mx.drawImage(c, 0, 0); return m;
}
function genSheep(dir, fr, small) {
  const c = mk(18, 16), x = c.getContext('2d'); const Q = (col, a, b, w, h) => P(x, col, a, b, w, h);
  const lg = fr === 1 ? [0, 1, 1, 0] : fr === 2 ? [1, 0, 0, 1] : [0, 0, 0, 0], o = small ? 2 : 0;
  [5, 7, 11, 13].forEach((lx, i) => { if (small && (i === 1 || i === 2)) return; Q('#3b302a', lx, 11 + o, 1, 3 - lg[i]); });
  for (let k = 0; k < 7; k++) Q(k % 2 ? '#e9e3d4' : '#f6f2ea', 4 + k * 1.5 + o / 2, 5 + o + (k % 2), 3, 6 - o);
  Q('#f6f2ea', 4 + o, 5 + o, 11 - o * 2, 6 - o); Q('#fffdf6', 5 + o, 5 + o, 6, 1); Q('#d9d1bf', 5 + o, 10, 9 - o, 1);
  Q('#3b302a', 1 + o, 4 + o, 4, 4); Q('#5a4a3e', 1 + o, 4 + o, 4, 1); Q('#f6f2ea', 2 + o, 3 + o, 2, 1); Q('#1e1410', 2 + o, 5 + o, 1, 1);
  outlineShadow(c, small ? 5 : 7, 15);
  if (dir === 1 || dir === 0) return c;
  const m = mk(18, 16), mx = m.getContext('2d'); mx.translate(18, 0); mx.scale(-1, 1); mx.drawImage(c, 0, 0); return m;
}
function genGoat(dir, fr) {
  const c = mk(18, 16), x = c.getContext('2d');
  const Q = (col, a, b, w, h) => P(x, col, a, b, w, h);
  const lg = fr === 1 ? [0, 1, 1, 0] : fr === 2 ? [1, 0, 0, 1] : [0, 0, 0, 0];
  [5, 7, 11, 13].forEach((lx, i) => { Q('#bdb6a6', lx, 10, 1, 4 - lg[i]); Q('#3b302a', lx, 14 - lg[i], 1, 1); });
  Q('#ebe5d6', 4, 5, 11, 6); Q('#f7f3ea', 5, 5, 9, 1); Q('#cfc7b5', 5, 10, 9, 1); Q('#d9d1bf', 13, 6, 2, 3);
  Q('#ebe5d6', 1, 2, 4, 5); Q('#d9b89a', 0, 5, 2, 2); Q('#1e1410', 2, 3, 1, 1); Q('#cfc7b5', 2, 7, 2, 2);
  Q('#8a806d', 2, 0, 1, 2); Q('#8a806d', 4, 0, 1, 2); Q('#ebe5d6', 15, 4, 2, 2);
  outlineShadow(c, 7, 15);
  if (dir === 1 || dir === 0) return c;
  const m = mk(18, 16), mx = m.getContext('2d'); mx.translate(18, 0); mx.scale(-1, 1); mx.drawImage(c, 0, 0); return m;
}
const cache = new Map();
ART.sprite = (sp, dir, fr) => {
  const key = sp.__k + '|' + dir + '|' + fr;
  let c = cache.get(key);
  if (!c) { c = sp.ox ? genOx(dir, fr, sp.garland) : sp.goat ? genGoat(dir, fr) : sp.camel ? genCamel(dir, fr) : sp.sheep ? genSheep(dir, fr, sp.small) : genChar(sp, dir, fr); cache.set(key, c); }
  return c;
};
/* 표정 있는 얼굴 (32x32) */
function genFace(sp, ex) {
  const c = mk(32, 32), x = c.getContext('2d'); const Q = (col, a, b, w, h) => P(x, col, a, b, w, h);
  const sk = sp.skin, sk2 = 'rgba(80,40,20,.18)', H = sp.hair, eye = '#2a1d17', st = sp.style;
  const bg = x.createRadialGradient(16, 14, 2, 16, 16, 22); bg.addColorStop(0, '#2a5574'); bg.addColorStop(1, '#14304a'); x.fillStyle = bg; x.fillRect(0, 0, 32, 32);
  Q(sp.robe, 4, 25, 24, 7); Q(sp.robe2, 22, 25, 6, 7); Q(sp.trim, 13, 25, 6, 1); if (sp.mantle) Q(sp.mantle, 4, 25, 7, 7);
  Q(sk, 13, 21, 6, 4); Q(sk2, 13, 21, 6, 2);
  const cy = sp.child ? 1 : 0;
  Q(sk, 9, 7 + cy, 14, 15); Q(sk, 10, 6 + cy, 12, 17); Q(sk2, 21, 8 + cy, 2, 13); Q(sk, 8, 13 + cy, 1, 4); Q(sk, 23, 13 + cy, 1, 4);
  // 머리카락
  if (st === 'short' || st === 'curly' || st === 'long') { Q(H, 9, 4 + cy, 14, 5); Q(H, 8, 6 + cy, 2, 6); Q(H, 22, 6 + cy, 2, 6); Q(H, 11, 9 + cy, 3, 1); Q(H, 17, 9 + cy, 4, 1); Q('rgba(255,255,255,.14)', 11, 5 + cy, 5, 1); }
  if (st === 'curly') { for (const [a, b] of [[8, 4], [11, 3], [14, 3], [17, 3], [20, 4], [23, 6], [7, 7]]) Q(H, a, b + cy, 3, 2); }
  if (st === 'long') { Q(H, 7, 8 + cy, 3, 17); Q(H, 22, 8 + cy, 3, 17); }
  if (st === 'bald') { Q(H, 8, 11 + cy, 2, 6); Q(H, 22, 11 + cy, 2, 6); Q('rgba(255,255,255,.35)', 12, 7 + cy, 5, 1); Q('rgba(255,255,255,.2)', 13, 8 + cy, 3, 1); }
  if (st === 'scarf' || st === 'hood') { const cc = st === 'hood' ? sp.robe2 : sp.scarf; if (H) Q(H, 11, 8 + cy, 10, 2); Q(cc, 7, 3 + cy, 18, 6); Q(cc, 6, 7 + cy, 4, 19); Q(cc, 22, 7 + cy, 4, 19); Q('rgba(255,255,255,.16)', 9, 4 + cy, 8, 1); }
  const ey = 14 + cy, lx = 12, rx = 18;
  const brow = (dy1, dy2) => { if (st === 'bald' || !H) return; Q(H, lx - 1, ey - 3 + dy1, 3, 1); Q(H, rx, ey - 3 + dy2, 3, 1); };
  if (ex === 'joy') { for (const ox of [lx, rx]) { Q(eye, ox, ey + 1, 1, 1); Q(eye, ox + 1, ey, 1, 1); Q(eye, ox + 2, ey + 1, 1, 1); } brow(-1, -1); Q('rgba(230,110,100,.45)', 10, ey + 3, 3, 1); Q('rgba(230,110,100,.45)', 19, ey + 3, 3, 1); }
  else if (ex === 'surprise') { for (const ox of [lx, rx]) { Q('#f4ecdd', ox - 1, ey - 1, 3, 3); Q(eye, ox, ey, 1, 1); } brow(-3, -3); }
  else if (ex === 'sad') { for (const ox of [lx, rx]) { Q(eye, ox, ey + 1, 2, 1); } Q(H || eye, lx - 1, ey - 2, 1, 1); Q(H || eye, lx + 1, ey - 3, 1, 1); Q(H || eye, rx + 2, ey - 2, 1, 1); Q(H || eye, rx, ey - 3, 1, 1); Q('rgba(140,180,220,.7)', lx, ey + 2, 1, 2); }
  else if (ex === 'angry') { for (const ox of [lx, rx]) Q(eye, ox, ey, 2, 2); if (H && st !== 'bald') { Q(H, lx - 1, ey - 3, 1, 1); Q(H, lx, ey - 2, 2, 1); Q(H, rx, ey - 2, 2, 1); Q(H, rx + 2, ey - 3, 1, 1); } else { Q(eye, lx, ey - 2, 2, 1); Q(eye, rx, ey - 2, 2, 1); } }
  else { for (const ox of [lx, rx]) { Q(eye, ox, ey, 2, 2); Q('#f4ecdd', ox, ey, 1, 1); } brow(0, 0); }
  Q('rgba(80,40,20,.25)', 15, ey + 2, 2, 2);
  const my = ey + 5, lip = '#8f4a3a';
  if (sp.beard) { Q(sp.beard, 9, my - 2, 14, 6); Q(sp.beard, 11, my + 4, 10, 2); Q(sp.beard, 8, ey + 1, 2, 5); Q(sp.beard, 22, ey + 1, 2, 5); }
  if (ex === 'joy') { Q(lip, 13, my, 6, 1); Q(lip, 12, my - 1, 1, 1); Q(lip, 19, my - 1, 1, 1); Q('#f4ecdd', 14, my, 4, 1); Q(lip, 14, my + 1, 4, 1); }
  else if (ex === 'surprise') { Q(lip, 14, my - 1, 4, 4); Q('#3b1d16', 15, my, 2, 2); }
  else if (ex === 'sad') { Q(lip, 14, my, 4, 1); Q(lip, 13, my + 1, 1, 1); Q(lip, 18, my + 1, 1, 1); }
  else if (ex === 'angry') { Q(lip, 13, my, 6, 1); Q(lip, 13, my + 1, 1, 1); Q(lip, 18, my + 1, 1, 1); }
  else { Q(lip, 14, my, 4, 1); }
  if (sp.head === 'wreath') { for (let i = 0; i < 16; i += 2) Q(i % 4 ? '#86b555' : '#4f7a32', 8 + i, 4 + cy + (i % 4 ? 0 : 1), 2, 2); }
  if (sp.head === 'crown') { for (let i = 0; i < 16; i += 2) Q(['#e889a0', '#86b555', '#f2d36b', '#86b555', '#b8a6e0'][i / 2 % 5], 8 + i, 4 + cy + (i % 4 ? 0 : 1), 2, 2); }
  if (sp.head === 'hat') { Q('#c9a956', 5, 6 + cy, 22, 2); Q('#d9bc6a', 9, 1 + cy, 14, 5); Q('#a8873e', 9, 5 + cy, 14, 1); }
  Q('rgba(255,240,210,.16)', 10, 7 + cy, 2, 10); Q('rgba(40,20,60,.16)', 20, 8 + cy, 3, 13);
  return ART.grade(c, .7);
}
const fcache = new Map();
ART.face = (sp, ex, canvas) => {
  const g3 = canvas.getContext('2d'); g3.imageSmoothingEnabled = false; g3.clearRect(0, 0, canvas.width, canvas.height);
  if (sp.ox || sp.goat || sp.camel || sp.sheep) { g3.fillStyle = '#17344a'; g3.fillRect(0, 0, canvas.width, canvas.height); g3.drawImage(ART.sprite(sp, 0, 0), 0, 0, 12, 12, 2, 2, canvas.width - 4, canvas.height - 4); return; }
  const key = sp.__k + '|' + (ex || 'n'); let f = fcache.get(key); if (!f) { f = genFace(sp.sit ? Object.assign({}, sp, { sit: false }) : sp, ex); fcache.set(key, f); }
  g3.drawImage(f, 0, 0, canvas.width, canvas.height);
};
/* 음식 아이콘 (10x10) */
const foodCache = new Map();
ART.food = (k) => { if (foodCache.has(k)) return foodCache.get(k); const r = foodRaw(k); foodCache.set(k, r); return r; };
const foodRaw = (k) => {
  const c = mk(10, 10), x = c.getContext('2d'); const Q = (col, a, b, w, h) => P(x, col, a, b, w, h);
  if (k === 'bread') { Q('#9a6a34', 1, 3, 8, 5); Q('#c98f4a', 1, 3, 8, 3); Q('#e0b06a', 2, 3, 6, 1); Q('#7a4f24', 3, 4, 1, 2); Q('#7a4f24', 6, 4, 1, 2); }
  if (k === 'water') { Q('#b4553a', 2, 2, 6, 7); Q('#8f3f2b', 6, 2, 2, 7); Q('#cf6d4c', 3, 1, 4, 1); Q('#8fc0d6', 3, 2, 4, 1); Q('#e2b65c', 2, 5, 6, 1); }
  if (k === 'fig') { Q('#6a3a5a', 2, 3, 6, 6); Q('#8a4a7a', 2, 3, 4, 3); Q('#4f7a32', 4, 1, 2, 2); Q('#c45a7a', 3, 6, 2, 1); Q('#6a3a5a', 3, 2, 4, 1); }
  if (k === 'olive') { Q('#4f6a2a', 1, 4, 3, 4); Q('#6b8a3a', 5, 2, 3, 4); Q('#3f5a22', 4, 6, 3, 3); Q('#9ab35a', 2, 4, 1, 1); Q('#9ab35a', 6, 2, 1, 1); Q('#5d7c3a', 7, 1, 2, 1); }
  if (k === 'fish') { Q('#9fb3bf', 1, 3, 7, 4); Q('#c9d6de', 2, 3, 5, 1); Q('#7f939f', 8, 2, 2, 6); Q('#2a1d17', 2, 4, 1, 1); Q('#7f939f', 3, 6, 4, 1); }
  if (k === 'hair') { Q('#e9e3d4', 1, 3, 8, 5); Q('#cfc7b5', 2, 6, 7, 2); Q('#fbf8ef', 2, 3, 4, 1); Q('#bdb6a6', 7, 4, 2, 3); Q('#e9e3d4', 3, 2, 3, 1); }
  if (k === 'thread') { Q('#8a5a2e', 4, 1, 2, 8); Q('#c45a3a', 2, 2, 6, 6); Q('#e0805a', 2, 2, 6, 1); Q('#9a3f28', 2, 6, 6, 1); Q('#e0805a', 3, 4, 4, 1); }
  if (k === 'leather') { Q('#8a5a32', 1, 2, 8, 6); Q('#a8744a', 1, 2, 8, 1); Q('#6b4428', 1, 7, 8, 1); Q('#d9b45a', 3, 4, 1, 1); Q('#d9b45a', 6, 4, 1, 1); Q('#6b4428', 8, 3, 1, 4); }
  if (k === 'grape') { for (const [a, b] of [[3, 2], [5, 2], [2, 4], [4, 4], [6, 4], [3, 6], [5, 6], [4, 8]]) { Q('#4a2a5a', a, b, 2, 2); Q('#8a5aaa', a, b, 1, 1); } Q('#4f7a32', 4, 0, 2, 2); Q('#5a3d25', 4, 1, 1, 1); }
  if (k === 'honey') { Q('#a04a32', 2, 3, 6, 6); Q('#d7795a', 3, 3, 3, 1); Q('#7e3726', 7, 4, 1, 5); Q('#e2a43a', 2, 2, 6, 2); Q('#f7d27a', 3, 1, 3, 2); Q('#f7d27a', 6, 4, 1, 3); }
  if (k === 'milk') { Q('#c9bfa8', 2, 2, 6, 7); Q('#f6f2ea', 3, 2, 4, 1); Q('#a39274', 7, 3, 1, 6); Q('#ffffff', 3, 1, 4, 1); Q('#8a7a5c', 2, 5, 6, 1); }
  if (k === 'oilflask') { Q('#a04a32', 3, 3, 4, 6); Q('#d7795a', 4, 3, 1, 4); Q('#7e3726', 4, 1, 2, 2); Q('#c9a14e', 3, 6, 4, 1); Q('#9ab35a', 4, 0, 2, 1); }
  if (k === 'honeycomb') { Q('#c98a2a', 1, 2, 8, 6); for (const [a, b] of [[2, 3], [5, 3], [3, 5], [6, 5]]) Q('#f2c34a', a, b, 2, 2); Q('#f7e08a', 7, 7, 1, 2); }
  if (k === 'vinebranch') { Q('#5a3d25', 1, 7, 8, 1); Q('#5a3d25', 4, 4, 1, 3); Q('#4a743d', 2, 1, 4, 4); Q('#6c984a', 3, 1, 2, 2); Q('#4a2a5a', 6, 4, 2, 2); }
  if (k === 'dust') { Q('#a67c51', 2, 6, 6, 2); Q('#c49a62', 3, 5, 4, 1); Q('#dcb984', 4, 4, 2, 1); Q('#8a6644', 1, 7, 8, 1); }
  if (k === 'spice') { Q('#8a4a24', 1, 3, 8, 2); Q('#a8582a', 1, 5, 8, 2); Q('#c0733a', 2, 3, 2, 1); Q('#5a2e16', 1, 7, 8, 1); }
  if (k === 'net') { for (let a = 1; a < 9; a += 2) { Q('#a8956a', a, 1, 1, 8); Q('#a8956a', 1, a, 8, 1); } Q('#c9b58f', 1, 1, 8, 1); Q('#e2c070', 7, 7, 2, 2); }
  if (k === 'sail') { Q('#efe4cf', 2, 1, 6, 7); Q('#d9cfb8', 2, 6, 6, 2); Q('#a8423a', 2, 3, 6, 1); Q('#5a3d25', 1, 1, 1, 8); Q('#fbf8ef', 3, 1, 3, 1); }
  if (k === 'purple') { Q('#5a2a6a', 1, 3, 8, 5); Q('#7a3a8a', 1, 3, 8, 2); Q('#9a5aaa', 2, 3, 3, 1); Q('#c9a14e', 1, 7, 8, 1); Q('#3f1a4a', 8, 4, 1, 3); }
  if (k === 'figcake') { Q('#6a3a5a', 1, 3, 8, 5); Q('#8a4a7a', 1, 3, 8, 2); Q('#c45a7a', 3, 4, 1, 1); Q('#c45a7a', 6, 5, 1, 1); Q('#4a2a3a', 1, 7, 8, 1); Q('#d9a05a', 2, 2, 6, 1); }
  if (k === 'key') { Q('#8a6a45', 1, 2, 4, 4); Q('#3a2a1e', 2, 3, 2, 2); Q('#8a6a45', 5, 3, 4, 2); Q('#8a6a45', 7, 5, 1, 2); Q('#8a6a45', 5, 5, 1, 2); Q('#a8844f', 1, 2, 4, 1); }
  if (k === 'wick') { Q('#efe4cf', 2, 4, 6, 1); Q('#c9bfa8', 2, 5, 6, 1); Q('#f0a43a', 7, 2, 2, 2); Q('#f7d27a', 8, 1, 1, 1); Q('#7a5634', 1, 4, 1, 2); }
  if (k === 'dates') { Q('#6b3a1e', 2, 3, 3, 5); Q('#8a4a24', 5, 2, 3, 5); Q('#5a2e16', 4, 5, 3, 4); Q('#c0733a', 3, 3, 1, 1); Q('#c0733a', 6, 2, 1, 1); Q('#4f7a32', 4, 1, 3, 1); }
  if (k === 'cheese') { Q('#e9dfb8', 1, 4, 8, 4); Q('#f7f0d4', 1, 3, 6, 2); Q('#c9bf98', 1, 7, 8, 1); Q('#d9cfa8', 3, 5, 1, 1); Q('#d9cfa8', 6, 6, 1, 1); }
  if (k === 'lentil') { Q('#7a5634', 1, 5, 8, 4); Q('#9a7048', 1, 5, 8, 1); Q('#c0733a', 2, 3, 6, 2); Q('#e0904a', 3, 3, 1, 1); Q('#e0904a', 6, 4, 1, 1); Q('#a8582a', 4, 4, 1, 1); }
  if (k === 'knot') { for (let i = 0; i < 9; i++) Q(i % 2 ? '#3f7f78' : '#e2c070', i, 4 + Math.round(Math.sin(i * .9) * 2), 1, 2); Q('#a8423a', 4, 3, 2, 3); }
  if (k === 'sandal') { Q('#8a5a32', 3, 1, 4, 8); Q('#a8744a', 3, 1, 4, 1); Q('#5a3d25', 2, 3, 6, 1); Q('#5a3d25', 2, 6, 6, 1); Q('#d9b45a', 4, 4, 2, 1); }
  if (k === 'barley') { Q('#8a7a3a', 5, 3, 1, 7); for (let i = 0; i < 4; i++) { Q('#d9c070', 3, 1 + i * 2, 2, 1); Q('#e9d48a', 6, 2 + i * 2, 2, 1); } Q('#e9d48a', 5, 0, 1, 2); }
  if (k === 'camelhair') { Q('#c49a62', 1, 4, 8, 4); Q('#d8b27a', 2, 3, 6, 2); Q('#a8844f', 1, 7, 8, 1); Q('#e8c890', 3, 3, 2, 1); }
  if (k === 'milechip') { Q('#a8a29a', 1, 3, 8, 5); Q('#c9c3b6', 2, 3, 5, 1); Q('#7a7468', 3, 5, 4, 1); Q('#8a8478', 8, 4, 1, 4); }
  if (k === 'flower') { Q('#4a743d', 4, 5, 1, 5); Q('#4a743d', 6, 6, 1, 4); Q('#e889a0', 2, 2, 3, 3); Q('#f2d36b', 6, 1, 3, 3); Q('#b8a6e0', 4, 4, 2, 2); Q('#fff3cf', 3, 3, 1, 1); Q('#c9973e', 3, 8, 5, 1); }
  if (k === 'cake') { Q('#9a6a34', 1, 4, 8, 4); Q('#d9a05a', 1, 4, 8, 2); Q('#f2c96a', 2, 3, 6, 2); Q('#fff0b0', 3, 3, 2, 1); Q('#7a4f24', 1, 7, 8, 1); }
  if (k === 'herb') { Q('#3b5f3a', 4, 3, 1, 6); Q('#6c984a', 1, 2, 3, 3); Q('#83ad56', 5, 1, 3, 3); Q('#5a8642', 2, 5, 3, 2); Q('#a2c26a', 6, 4, 3, 2); }
  if (k === 'skin') { Q('#7a5634', 2, 3, 6, 6); Q('#9a7048', 2, 3, 4, 2); Q('#5a3d25', 4, 1, 2, 2); Q('#8fc0d6', 4, 1, 2, 1); Q('#5a3d25', 7, 4, 1, 4); }
  if (k === 'pebble') { Q('#bdb8ac', 2, 3, 6, 5); Q('#f4f0e6', 3, 3, 4, 2); Q('#8a8478', 2, 7, 6, 1); Q('#ffffff', 3, 3, 1, 1); }
  if (k === 'feather') { Q('#d9d6e4', 2, 6, 2, 2); Q('#c9c6d4', 3, 4, 2, 3); Q('#e9e6f0', 4, 2, 2, 3); Q('#f6f4fa', 6, 1, 2, 2); Q('#8c88a0', 1, 8, 2, 1); Q('#8c88a0', 3, 6, 4, 1); }
  if (k === 'shard') { Q('#a04a32', 2, 3, 6, 4); Q('#d7795a', 3, 3, 3, 1); Q('#e2b65c', 2, 5, 6, 1); Q('#7e3726', 7, 3, 1, 4); Q('#a04a32', 4, 7, 3, 1); }
  if (k === 'coin') { Q('#a5822f', 2, 2, 6, 6); Q('#e2b65c', 3, 2, 4, 5); Q('#f7e08a', 3, 3, 2, 1); Q('#a5822f', 4, 4, 2, 2); }
  if (k === 'mustard') { Q('#c9a14e', 3, 4, 1, 1); Q('#e2b65c', 5, 5, 1, 1); Q('#c9a14e', 6, 3, 1, 1); Q('#a5822f', 4, 6, 1, 1); Q('#86b555', 2, 7, 6, 1); }
  if (k === 'salt') { Q('#c9bfa8', 1, 6, 8, 2); Q('#f4f0e6', 2, 4, 6, 2); Q('#ffffff', 3, 3, 3, 1); Q('#e9e3d4', 4, 2, 1, 1); }
  if (k === 'scroll') { Q('#efe4cf', 1, 3, 8, 4); Q('#c9b58f', 1, 2, 1, 6); Q('#c9b58f', 8, 2, 1, 6); Q('#8a7a5c', 3, 4, 3, 1); Q('#8a7a5c', 3, 5, 4, 1); }
  if (k === 'lamp') { Q('#a04a32', 1, 5, 8, 3); Q('#d7795a', 2, 5, 5, 1); Q('#7e3726', 7, 6, 2, 2); Q('#f0a43a', 1, 3, 2, 2); Q('#f7d27a', 1, 2, 1, 1); }
  if (k === 'garland') { for (let i = 0; i < 8; i++) Q(i % 2 ? '#86b555' : '#4f7a32', 1 + i, 4 + Math.round(Math.sin(i) * 1.5), 1, 2); Q('#c45a7a', 3, 3, 1, 1); Q('#e8c34a', 6, 4, 1, 1); }
  if (k === 'staff') { Q('#7d5838', 4, 1, 2, 9); Q('#a8844f', 4, 1, 1, 8); Q('#5a3d25', 3, 1, 4, 1); Q('#5a3d25', 6, 2, 1, 1); }
  if (k === 'cloak') { Q('#3a3438', 2, 2, 6, 7); Q('#4a4448', 2, 2, 2, 7); Q('#2e292c', 7, 2, 1, 7); Q('#d9b45a', 4, 2, 2, 1); }
  if (k === 'crown') { for (let i = 0; i < 8; i++) Q(i % 2 ? '#86b555' : '#4f7a32', 1 + i, 5, 1, 2); Q('#e889a0', 2, 4, 2, 2); Q('#f2d36b', 5, 3, 2, 2); Q('#b8a6e0', 7, 4, 2, 2); }
  if (k === 'scarf') { Q('#c9973e', 1, 2, 8, 6); Q('#3f5f8a', 1, 4, 8, 1); Q('#a8423a', 1, 6, 8, 1); Q('#e2c070', 1, 2, 8, 1); }
  return ART.grade(c, .6);
};
let kN = 0;
ART.spec = (o) => { o.__k = 'k' + (kN++); return o; };
ART.portrait = (sp, canvas) => {
  const g3 = canvas.getContext('2d'); g3.imageSmoothingEnabled = false; g3.clearRect(0, 0, canvas.width, canvas.height);
  g3.fillStyle = '#17344a'; g3.fillRect(0, 0, canvas.width, canvas.height);
  const src = ART.sprite(sp, 0, 0);
  if (sp.ox || sp.goat) { g3.drawImage(src, 0, 0, 10, 10, 2, 2, canvas.width - 4, canvas.height - 4); return; }
  const top = sp.child ? 4 : sp.tall ? 0 : 1, sx = 3, sz = 10;
  g3.drawImage(src, sx, top + (sp.sit ? 4 : 0), sz, sz, 0, 0, canvas.width, canvas.height);
};

/* ---------- 천막 공방 (단계별 모습) ---------- */
ART.workshop = (q, lv, t, layer) => {
  const X = ART.ws.x * T, Y = ART.ws.y * T, Qc = (col, a, b, w = 1, h = 1) => { q.fillStyle = col; q.fillRect(X + a, Y + b, w, h); };
  if (layer === 'ground') {
    Qc('rgba(46,38,92,.22)', 2, 12, 46, 3);
    // 돗자리
    Qc('#a88a52', 4, 3, 40, 10); for (let i = 0; i < 40; i += 2) Qc(i % 4 ? '#c4a466' : '#8f7442', 4 + i, 3, 1, 10); Qc('#d9c08a', 4, 3, 40, 1); Qc('#7a6238', 4, 12, 40, 1);
    if (lv >= 2) Qc('rgba(40,30,70,.22)', 0, 0, 48, 14);
    if (lv === 0) {
      Qc('#6b4a2e', 8, 6, 16, 2); Qc('#8a6040', 8, 6, 16, 1); Qc('#6b4a2e', 22, 9, 12, 2); Qc('#4d341f', 30, 4, 2, 6);
      Qc('#4a4246', 34, 6, 8, 5); Qc('#625a5e', 34, 6, 8, 1); Qc('#33292e', 41, 6, 1, 5);
      Qc('#5a3d25', 45, -6, 2, 18); Qc('#c9a46b', 42, -6, 8, 5); Qc('#e0c08a', 42, -6, 8, 1); Qc('#8a6a45', 43, -4, 6, 1);
    }
  } else if (layer === 'mid') {
    if (lv >= 1) {
      // 바느질 틀과 검은 염소털 천
      Qc('#5a3d25', 5, -10, 2, 22); Qc('#5a3d25', 39, -10, 2, 22); Qc('#7d5838', 5, -10, 1, 22); Qc('#4d341f', 4, -11, 38, 2); Qc('#4d341f', 4, 6, 38, 2);
      Qc('#3a3438', 7, -9, 32, 15); for (let yy = -9; yy < 6; yy += 2) Qc('#4a4448', 7, yy, 32, 1); for (let xx = 7; xx < 39; xx += 3) Qc('#2e292c', xx, -9, 1, 15); Qc('#625a5e', 7, -9, 32, 1);
      Qc('#d9cfb8', 11, -3, 14, 1); for (let k = 0; k < 7; k++) Qc('#e9dfcc', 11 + k * 2, -4, 1, 1);
      Qc('#9a7048', 41, 6, 6, 5); Qc('#b88a58', 41, 6, 6, 1); Qc('#c45a3a', 42, 4, 3, 2); Qc('#e9e3d4', 44, 4, 2, 2);
      Qc('#5a3d25', 45, -6, 2, 18); Qc('#c9a46b', 42, -6, 8, 5); Qc('#e0c08a', 42, -6, 8, 1); Qc('#3a3438', 44, -5, 4, 3);
    }
    if (lv >= 3) { for (let k = 0; k < 3; k++) { Qc('#2e292c', 12 + k * 7, 8, 6, 4); Qc('#4a4448', 12 + k * 7, 8, 6, 1); Qc('#c9a14e', 14 + k * 7, 9, 2, 3); } }
    if (lv >= 2 && lv < 3) {
      // 차양
      for (const px of [0, 46]) { Qc('#5a3d25', px, -20, 2, 30); Qc('#7d5838', px, -20, 1, 30); }
      for (let i = 0; i < 48; i += 6) { Qc('#f1e6d0', i, -22, 3, 10); Qc('#a8423a', i + 3, -22, 3, 10); }
      Qc('rgba(255,250,230,.3)', 0, -22, 48, 1);
      for (let i = 0; i < 48; i += 3) { const w2 = Math.round(Math.sin(t * 3 + i * .4)); Qc(i % 6 < 3 ? '#f1e6d0' : '#a8423a', i, -12, 3, 2 + w2); }
    }
    if (lv >= 3) {
      // 검은 염소털 천막
      for (let r = 0; r < 18; r++) { const w = 26 + Math.round(r * 1.3); Qc(r < 2 ? '#4a4448' : '#2e292c', 24 - w, -24 + r, w * 2, 1); for (let xx = 24 - w; xx < 24 + w; xx += 4) Qc('#3a3438', xx + (r % 2) * 2, -24 + r, 1, 1); }
      Qc('#1d191c', 14, -8, 20, 12); Qc('#120f12', 16, -6, 16, 10); Qc('#3a3438', 14, -8, 1, 12); Qc('#3a3438', 33, -8, 1, 12);
      Qc('#5a3d25', 23, -30, 2, 8); const fl = Math.round(Math.sin(t * 5) * 1.5);
      Qc('#c9a14e', 25, -30, 7 + fl, 2); Qc('#a8423a', 25, -28, 6 + fl, 2); Qc('#e2c070', 25, -30, 2, 1);
      Qc('#6b4a2e', -2, -6, 2, 18); Qc('#6b4a2e', 48, -6, 2, 18); Qc('#d9cfb8', -1, -18, 1, 12); Qc('#d9cfb8', 49, -18, 1, 12);
      Qc('#7a5634', 34, -10, 4, 5); Qc('#f0a43a', 35, -9, 2, 2); Qc('#3b2f2a', 34, -11, 4, 1);
      (ART.wsDeco || []).forEach((k, i) => { if (!k) return; const [dx, dy] = [[2, -10], [42, -10], [6, 2], [38, 2]][i]; const sw2 = i < 2 ? Math.round(Math.sin(t * 2 + i) * .6) : 0; if (i < 2) Qc('#d9cfb8', dx + 4, dy - 4, 1, 4); q.drawImage(ART.food(k), X + dx + sw2, Y + dy); });
    }
  }
};
/* ---------- 빨랫줄 ---------- */
ART.laundry = (q, t, wind) => {
  const x0 = 7 * T + 3, x1 = 11 * T + 12, y = 22 * T + 3;
  q.fillStyle = '#4d341f'; q.fillRect(x0 - 1, y - 2, 2, 20); q.fillRect(x1, y - 2, 2, 20); q.fillStyle = '#7d5838'; q.fillRect(x0 - 1, y - 2, 1, 20);
  q.fillStyle = '#d9cfb8'; for (let x = x0; x < x1; x++) q.fillRect(x, y + Math.round(Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 3), 1, 1);
  const CL = [['#3f6f8a', '#5f8faa'], ['#f1e6d0', '#ffffff'], ['#a8423a', '#d06a5a'], ['#d9c38f', '#efe0b0'], ['#8a5a7a', '#aa7a9a']];
  for (let k = 0; k < 5; k++) {
    const cx = x0 + 6 + k * 11, cy = y + Math.round(Math.sin(((cx - x0) / (x1 - x0)) * Math.PI) * 3) + 1, [c1, c2] = CL[k], ph = t * 3.2 + k * 1.3;
    for (let r = 0; r < 8; r++) { const sw = Math.round(Math.sin(ph - r * .5) * (r / 8) * 2 * wind); q.fillStyle = r === 0 ? c2 : c1; q.fillRect(cx + sw, cy + r, 7, 1); q.fillStyle = 'rgba(30,20,60,.25)'; q.fillRect(cx + sw + 6, cy + r, 1, 1); }
    q.fillStyle = '#6b4a2e'; q.fillRect(cx + 1, cy - 1, 1, 2); q.fillRect(cx + 5, cy - 1, 1, 2);
  }
};
/* ---------- 작은 동물 ---------- */
ART.dove = (q, x, y, fr, fly, L) => {
  x = Math.round(x); y = Math.round(y); const f = (a) => (L ? x + 5 - a : x + a), Q = (c, a, b, w = 1, h = 1) => { q.fillStyle = c; for (let i = 0; i < w; i++) q.fillRect(f(a + i), y + b, 1, h); };
  if (!fly) Q('rgba(30,24,60,.3)', 0, 4, 5);
  Q('#8c88a0', 0, 1, 4, 2); Q('#a9a6b8', 1, 1, 3, 1); Q('#d9d6e4', 1, 1, 1, 1); Q('#7c7890', 4, 0 + (fly ? 0 : fr), 2, 2); Q('#6a9a8a', 4, 2, 1, 1); Q('#2a1d17', 5, 0 + (fly ? 0 : fr), 1, 1); Q('#e2b65c', 6, 1 + (fly ? 0 : fr), 1, 1); Q('#6f6a84', 0, 0, 1, 1);
  if (fly) { if (fr) { Q('#d9d6e4', 1, -2, 1, 3); Q('#d9d6e4', 3, -2, 1, 3); } else { Q('#c9c6d4', 0, 3, 2, 1); Q('#c9c6d4', 3, 3, 2, 1); } }
  else { Q('#c0504a', 2, 3, 1, 1); Q('#c0504a', 3, 3, 1, 1); }
};
ART.hen = (q, x, y, dir, fr, flap) => {
  x = Math.round(x); y = Math.round(y); const L = dir === 1; const fx = (a) => (L ? x + 7 - a : x + a);
  q.fillStyle = 'rgba(30,24,60,.28)'; q.fillRect(x, y + 7, 8, 1);
  q.fillStyle = '#2e2640'; q.fillRect(x - 1, y - 1, 10, 8);
  q.fillStyle = '#efe6d2'; q.fillRect(x, y + 1, 7, 5); q.fillRect(fx(5) - (L ? 0 : 0), y - 1, 2, 3);
  q.fillStyle = '#d9cbb0'; q.fillRect(x + 1, y + 4, 5, 1);
  q.fillStyle = '#d0483a'; q.fillRect(fx(5), y - 2, 2, 1); q.fillRect(fx(6), y + 1, 1, 1);
  q.fillStyle = '#e2a43a'; q.fillRect(fx(7), y, 1, 1);
  q.fillStyle = '#1e1410'; q.fillRect(fx(6), y, 1, 1);
  q.fillStyle = '#e2a43a'; q.fillRect(x + 2 + (fr ? 1 : 0), y + 6, 1, 1); q.fillRect(x + 4 - (fr ? 1 : 0), y + 6, 1, 1);
  if (flap) { q.fillStyle = '#fbf8ef'; q.fillRect(x + 1, y - (fr ? 2 : 0), 3, 2); }
  q.fillStyle = '#cfc4ad'; q.fillRect(fx(0), y + 1, 1, 2);
};
ART.butterfly = (q, x, y, fr, col) => { x = Math.round(x); y = Math.round(y); q.fillStyle = '#2e2640'; q.fillRect(x, y, 1, 2); q.fillStyle = col; if (fr) { q.fillRect(x - 2, y - 1, 2, 2); q.fillRect(x + 1, y - 1, 2, 2); } else { q.fillRect(x - 1, y, 1, 2); q.fillRect(x + 1, y, 1, 2); } };

/* ---------- 시작 화면 그림 ---------- */
ART.title = (q, W, H, t, par, specs, layer) => {
  const hz = Math.round(H * .46), BG = layer !== 'fg', FG = layer !== 'bg';
  const cx = Math.round(W * .44), cy = hz + 6;
  if (BG) {
  const SKY = [[38, 54, 104], [70, 82, 140], [150, 110, 150], [232, 150, 110], [248, 206, 140]];
  for (let y = 0; y < hz; y++) { const k = Math.pow(y / hz, 1.25) * (SKY.length - 1); for (let x = 0; x < W; x++) { const i = Math.min(SKY.length - 2, Math.floor(k + bay(x, y) * .55)), f = Math.max(0, Math.min(1, k - i)), a = SKY[Math.max(0, i)], b = SKY[Math.min(SKY.length - 1, i + 1)], d = f > .5 + bay(x + 1, y) * .4 ? b : a; q.fillStyle = `rgb(${d[0]},${d[1]},${d[2]})`; q.fillRect(x, y, 1, 1); } }
  const sx = Math.round(W * .7), sy = hz - 18;
  for (const [r, a] of [[26, .08], [18, .12], [12, .2]]) { q.fillStyle = `rgba(255,236,180,${a})`; q.beginPath(); q.arc(sx, sy, r, 0, Math.PI * 2); q.fill(); }
  disc(q, sx, sy, 8, '#fff3cf'); disc(q, sx - 2, sy - 2, 4, '#fffbea');

  const ridge = (base, amp, sc, seed, col, off, snow) => { for (let x = 0; x < W; x++) { const wx = x + off; const h = Math.round(base - (vnoise(wx, 0, sc, seed) * .7 + vnoise(wx, 0, sc / 3, seed + 1) * .3) * amp); q.fillStyle = col; q.fillRect(x, h, 1, hz + 40 - h); if (snow && base - h > amp * .62) { q.fillStyle = '#e6e0f0'; q.fillRect(x, h, 1, 2 + (x % 3 === 0 ? 1 : 0)); } } };
  ridge(hz - 2, 40, 46, 3, '#6e6496', 40, true);
  ridge(hz + 6, 26, 30, 7, '#5a5a7e', 10, false);
  for (let y = hz; y < H; y++) { q.fillStyle = y < hz + 10 ? '#6f7f56' : '#5f7a48'; q.fillRect(0, y, W, 1); }
  ridge(hz + 14, 18, 40, 11, '#66804e', 0, false);
  for (let i = 0; i < 30; i++) { const ox = Math.round(((hash(i, 9, 2) * (W + 40))) % (W + 40)) - 20, oy = hz + 4 + Math.floor(hash(i, 8, 2) * 16); q.fillStyle = '#3f5a3a'; q.fillRect(ox, oy, 3, 2); q.fillStyle = '#7b9566'; q.fillRect(ox, oy, 2, 1); }
  // 언덕 위 리스트라
  ell(q, cx, cy + 6, 40, 8, '#7d8a52'); ell(q, cx, cy + 4, 36, 6, '#8a9a5a');
  q.fillStyle = '#c9b48e'; q.fillRect(cx - 30, cy - 6, 60, 9); q.fillStyle = '#e2d2ae'; q.fillRect(cx - 30, cy - 6, 60, 1); q.fillStyle = '#a8977a'; q.fillRect(cx - 30, cy + 2, 60, 1);
  for (let k = -30; k < 30; k += 4) { q.fillStyle = '#c9b48e'; q.fillRect(cx + k, cy - 8, 2, 2); }
  for (const tx of [-32, -6, 4, 28]) { q.fillStyle = '#bfa983'; q.fillRect(cx + tx, cy - 13, 6, 16); q.fillStyle = '#e2d2ae'; q.fillRect(cx + tx, cy - 13, 6, 1); q.fillStyle = '#3b2f2a'; q.fillRect(cx + tx + 2, cy - 9, 2, 3); }
  q.fillStyle = '#2f2638'; q.fillRect(cx - 1, cy - 3, 4, 6);
  for (const [rx, rw] of [[-24, 10], [-12, 8], [10, 9], [20, 7]]) { q.fillStyle = '#b4553a'; q.fillRect(cx + rx, cy - 12, rw, 4); q.fillStyle = '#d7795a'; q.fillRect(cx + rx, cy - 12, rw, 1); q.fillStyle = '#efe3cb'; q.fillRect(cx + rx + 1, cy - 8, rw - 2, 2); }
  q.fillStyle = '#f2ede2'; q.fillRect(cx + 36, cy - 4, 14, 8); for (let k = 0; k < 4; k++) { q.fillStyle = '#fbf8f1'; q.fillRect(cx + 37 + k * 4, cy - 3, 1, 7); } q.fillStyle = '#e0d8c7'; q.fillRect(cx + 35, cy - 7, 16, 3); q.fillRect(cx + 38, cy - 9, 10, 2);
  // 길
  for (let y = cy + 4; y < H; y++) { const k = (y - cy) / (H - cy), w = 2 + Math.round(k * k * 26), x = Math.round(cx + 1 + Math.sin(k * 3.2) * 14 * k); q.fillStyle = '#c9a46b'; q.fillRect(x - w, y, w * 2, 1); q.fillStyle = '#e0c08a'; if (y % 3 === 0) q.fillRect(x - w + 2, y, Math.max(1, w - 3), 1); q.fillStyle = '#a8844f'; q.fillRect(x - w, y, 1, 1); }
  // 앞 풀밭
  for (let i = 0; i < 90; i++) { const gx = Math.round((hash(i, 3, 9) * (W + 30)) % (W + 30)) - 15, gy = hz + 26 + Math.floor(hash(i, 4, 9) * (H - hz - 26)); q.fillStyle = '#4a743d'; q.fillRect(gx, gy, 1, 2); q.fillRect(gx + 2, gy, 1, 2); q.fillStyle = '#83ad56'; q.fillRect(gx + 1, gy - 1, 1, 2); }
  for (let i = 0; i < 26; i++) { const fx = Math.round((hash(i, 7, 9) * (W + 30)) % (W + 30)) - 15, fy = hz + 30 + Math.floor(hash(i, 8, 9) * (H - hz - 34)); q.fillStyle = ['#f4ecdd', '#e889a0', '#f2d36b', '#b8a6e0'][i % 4]; q.fillRect(fx, fy, 1, 1); q.fillRect(fx - 1, fy + 1, 3, 1); q.fillRect(fx, fy + 2, 1, 1); }
  }
  if (FG) {
  for (let i = 0; i < 26; i++) { const sx2 = Math.floor(hash(i, 1, 3) * W), sy2 = Math.floor(hash(i, 2, 3) * hz * .3); if (Math.sin(t * 2 + i) > .2) { q.fillStyle = 'rgba(255,248,230,.7)'; q.fillRect(sx2, sy2, 1, 1); } }
  for (let c = 0; c < 4; c++) { const ccx = ((hash(c, 5, 1) * W + t * (2 + c)) % (W + 60)) - 30, cy = 14 + hash(c, 6, 1) * hz * .32; q.fillStyle = c % 2 ? 'rgba(255,214,190,.55)' : 'rgba(250,190,170,.45)'; q.fillRect(Math.round(ccx), Math.round(cy), 22 + c * 6, 2); q.fillRect(Math.round(ccx) + 5, Math.round(cy) - 2, 12 + c * 3, 2); q.fillStyle = 'rgba(160,110,150,.35)'; q.fillRect(Math.round(ccx) + 2, Math.round(cy) + 2, 20 + c * 6, 1); }
  // 세 사람
  if (specs) { const k = .3, by = Math.round(cy + (H - cy) * k), bx = Math.round(cx + 1 + Math.sin(k * 3.2) * 14 * k); const fr = [1, 0, 2, 0][Math.floor(t * 5) % 4];
    specs.forEach((s2, i) => { const img = ART.sprite(s2, 3, (fr + i) % 3); q.drawImage(img, bx - 26 + i * 16, by - 18 + (i === 1 ? -1 : 0) + ((Math.floor(t * 5) + i) % 2)); }); }
  // 앞 올리브 나무
  { const ox = Math.round(-10 + par * 6), oy = Math.round(H * .78); q.fillStyle = '#3f2a19'; q.fillRect(ox + 14, oy - 46, 5, 46); q.fillRect(ox + 18, oy - 40, 8, 3); q.fillStyle = '#5a3d25'; q.fillRect(ox + 14, oy - 46, 2, 46);
    const sw = Math.round(Math.sin(t * 1.2) * 1.2);
    for (let i = 0; i < 30; i++) { const a = hash(i, 1, 77) * Math.PI * 2, d = hash(i, 2, 77) * 20; disc(q, ox + 16 + Math.round(Math.cos(a) * d * 1.4) + sw, oy - 62 + Math.round(Math.sin(a) * d * .7), 4 + Math.floor(hash(i, 3, 77) * 3), i % 3 ? '#2f4a36' : '#43603f'); }
    for (let i = 0; i < 40; i++) { q.fillStyle = i % 2 ? '#7b9566' : '#a3b78a'; q.fillRect(ox + 2 + Math.floor(hash(i, 5, 77) * 36) + sw, oy - 74 + Math.floor(hash(i, 6, 77) * 22), 2, 1); } }
  // 새
  for (let i = 0; i < 4; i++) { const bx2 = Math.round((t * (9 + i) + hash(i, 1, 5) * W) % (W + 20)) - 10, by2 = Math.round(26 + i * 7 + Math.sin(t * 2 + i) * 3), up = Math.floor(t * 6 + i) % 2 ? -1 : 1; q.fillStyle = '#2b2236'; q.fillRect(bx2, by2, 1, 1); q.fillRect(bx2 - 2, by2 + up, 2, 1); q.fillRect(bx2 + 1, by2 + up, 2, 1); }
  }
};
}
