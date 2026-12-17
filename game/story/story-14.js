/* 바오로의 길 — 이야기 장 엔진 (장면 + 대사 + 선택 + 말씀 카드 + 작은 놀이) */
(() => {
const $ = (id) => document.getElementById(id);
const Q = new URLSearchParams(location.search), ID = Q.get('id') || Object.keys(STORY)[0], EMBED = Q.get('embed') === '1';
const C = STORY[ID]; if (!C) { document.body.textContent = '이야기를 찾을 수 없어요.'; return; }
const MK = 'paul-lystra-rpg-v1-meta', SK = 'paul-story-' + ID;
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
if (Q.get('new') === '1') { try { localStorage.removeItem(SK); } catch (e) {} }
const M = get(MK, {}); const ME = M.me || { name: '동행자', g: 'm', skin: '#c98f63', hc: '#3a2a1a', robe: '#3f6f8a', beard: false };
const myName = () => ME.name || '동행자';
const fill = (s) => s.replace(/\{n\}/g, myName());
let S = get(SK, null); if (!S || S.v !== C.v) S = { v: C.v, i: 0, sc: 0, ch: {} };
const save = () => put(SK, S);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

$('ttl').textContent = C.title; $('cite').textContent = ' · ' + C.cite;
const WQ = (Q.get('w') || '').split('|'); const WORRY = WQ.length === 2 ? { who: WQ[0], sum: WQ[1] } : null;
if (WORRY) { const w = $('worry'); w.hidden = false; w.textContent = `${WORRY.who}의 고민 · ${WORRY.sum}`; }
if (EMBED) { const x = $('exit'); x.hidden = false; x.onclick = () => parent.postMessage({ paul: 'home', ep: ID }, '*'); }

/* ---------- 소리 ---------- */
let AC = null; const ac = () => { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } return AC; };
function tone(f, d, type = 'triangle', v = .05, at = 0) { const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; const t = a.currentTime + at; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02); }
const sfx = { tap: () => tone(660, .05, 'square', .02), card: () => { tone(784, .12); tone(1046, .16, 'triangle', .05, .1); tone(1318, .22, 'triangle', .04, .2); }, ok: () => { tone(880, .08); tone(1175, .12, 'triangle', .05, .07); }, no: () => tone(220, .12, 'sawtooth', .03) };


/* ---------- 배경 소리 ---------- */
const SND_K = 'paul-story-sound'; let sndOn = get(SND_K, 1) !== 0, AMB = null, ambKind = '', noiseBuf = null;
const AMB_OF = { road: 'wind', city: 'crowd', agora: 'crowd', rome: 'crowd', theatre: 'mob', room: 'room', upper: 'room', jail2: 'room', workshop: 'work', prison: 'cell', harbor: 'sea', storm: 'storm', beach: 'shore' };
function noise() { const a = ac(); if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = noiseBuf.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = (b + .02 * w) / 1.02; d[i] = w * .5 + b * 3; } } const n = a.createBufferSource(); n.buffer = noiseBuf; n.loop = true; return n; }
function ambStop() { if (!AMB) return; const a = ac(), A = AMB; AMB = null; try { A.out.gain.setTargetAtTime(0, a.currentTime, .4); } catch (e) {} setTimeout(() => { A.stop.forEach((f) => { try { f(); } catch (e) {} }); }, 1500); }
function ambStart(kind) {
  if (!sndOn || !kind) return; const a = ac(); if (!a) return; if (a.state === 'suspended') a.resume();
  const out = a.createGain(); out.gain.value = 0; out.connect(a.destination); out.gain.setTargetAtTime(1, a.currentTime, .8);
  const stop = [], iv = (fn, ms) => { const h = setInterval(() => { if (!document.hidden) fn(); }, ms); stop.push(() => clearInterval(h)); };
  const bed = (f, q, v, type = 'lowpass', lfo = 0) => { const n = noise(), fl = a.createBiquadFilter(), gn = a.createGain(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; gn.gain.value = v; n.connect(fl).connect(gn).connect(out); n.start(); stop.push(() => n.stop()); if (lfo) { const o = a.createOscillator(), og = a.createGain(); o.frequency.value = lfo; og.gain.value = v * .8; o.connect(og).connect(gn.gain); o.start(); stop.push(() => o.stop()); } return gn; };
  const blip = (f, d, v, type = 'sine', f2) => { const o = a.createOscillator(), gn = a.createGain(), t = a.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(gn).connect(out); o.start(t); o.stop(t + d + .05); };
  const burst = (f, d, v, type = 'bandpass') => { const n = noise(), fl = a.createBiquadFilter(), gn = a.createGain(), t = a.currentTime; fl.type = type; fl.frequency.value = f; gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(fl).connect(gn).connect(out); n.start(t); n.stop(t + d + .05); };
  if (kind === 'wind') { bed(420, .7, .05, 'lowpass', .12); iv(() => { if (Math.random() < .5) { const f = 2600 + Math.random() * 900; blip(f, .09, .012, 'sine', f * 1.3); setTimeout(() => blip(f * 1.1, .08, .01, 'sine', f * 1.4), 120); } }, 2600); }
  if (kind === 'crowd' || kind === 'mob') { bed(600, 1.4, kind === 'mob' ? .09 : .035, 'bandpass', .3); bed(250, .7, .03); iv(() => { if (Math.random() < .6) burst(700 + Math.random() * 500, .25, kind === 'mob' ? .05 : .02); }, kind === 'mob' ? 600 : 1400); if (kind === 'mob') iv(() => { for (let i = 0; i < 3; i++) setTimeout(() => burst(480, .35, .07), i * 380); }, 3200); }
  if (kind === 'room') { bed(180, .5, .015); iv(() => { if (Math.random() < .4) burst(3000, .03, .01, 'highpass'); }, 900); }
  if (kind === 'work') { bed(200, .5, .015); iv(() => { burst(1800, .05, .02); }, 1100); }
  if (kind === 'cell') { const o = a.createOscillator(), og = a.createGain(); o.frequency.value = 55; og.gain.value = .02; o.connect(og).connect(out); o.start(); stop.push(() => o.stop()); bed(150, .5, .012); iv(() => { if (Math.random() < .7) blip(1400 + Math.random() * 400, .12, .02, 'sine', 700); }, 2300); }
  if (kind === 'sea' || kind === 'shore') { bed(500, .6, .06, 'lowpass', .09); iv(() => { if (Math.random() < .35) blip(1700, .25, .01, 'triangle', 1200); }, 3000); if (kind === 'shore') iv(() => { if (Math.random() < .8) burst(2400, .04, .025, 'highpass'); }, 350); }
  if (kind === 'storm') { bed(320, .8, .13, 'lowpass', .2); bed(1400, .6, .03, 'highpass'); iv(() => { if (Math.random() < .3) { burst(120, 2.2, .18, 'lowpass'); } }, 5000); }
  AMB = { out, stop };
}
function ambFor(bg) { const k = AMB_OF[bg] || ''; if (k === ambKind && AMB) return; ambKind = k; ambStop(); ambStart(k); }
function sndBtn() { const b = $('snd'); b.textContent = sndOn ? '소리 끄기' : '소리 켜기'; b.setAttribute('aria-pressed', sndOn ? 'true' : 'false'); }

/* ---------- 그림: 사람 ---------- */
const sc = $('scene'), g = sc.getContext('2d'); g.imageSmoothingEnabled = false;
const W = 192, H = 108;
function px(c, x, y, w = 1, h = 1) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255; r = Math.max(0, Math.min(255, r * k)); gg = Math.max(0, Math.min(255, gg * k)); b = Math.max(0, Math.min(255, b * k)); return '#' + ((1 << 24) + (Math.round(r) << 16) + (Math.round(gg) << 8) + Math.round(b)).toString(16).slice(1); }
function specOf(id) { if (id === 'me') return { robe: ME.robe || '#3f6f8a', skin: ME.skin || '#c98f63', hair: ME.hc || '#3a2a1a', beard: ME.g !== 'f' && !!ME.beard, fem: ME.g === 'f' }; return (CAST[id] && CAST[id].sp) || { robe: '#7a6a5a', skin: '#c98f63', hair: '#3a2a1a' }; }
function nameOf(id) { if (id === 'me') return myName(); return (CAST[id] && CAST[id].n) || id; }
function person(x, y, sp, pose = 'stand', dir = 1, bob = 0) {
  const robe = sp.robe, dk = shade(robe, .72), skin = sp.skin || '#c98f63', hair = sp.hair || '#3a2a1a';
  x = Math.round(x); y = Math.round(y) - bob;
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 5, y, 10, 1);
  if (pose === 'lie') { px(dk, x - 9, y - 4, 14, 4); px(robe, x - 9, y - 5, 14, 2); px(skin, x + 5, y - 6, 5, 5); px(hair, x + 6, y - 7, 4, 2); if (sp.beard) px(sp.beardC || hair, x + 5, y - 2, 2, 2); return; }
  const kneel = pose === 'kneel' || pose === 'sit', h = kneel ? 6 : 0;
  // 옷
  px(dk, x - 4, y - 9 + h, 8, 9 - h); px(robe, x - 4, y - 15 + h, 8, 7); px(robe, x - 5, y - 8 + h, 10, 2);
  if (sp.belt) px(sp.belt, x - 4, y - 9 + h, 8, 1);
  if (sp.cape) { px(sp.cape, x - 5, y - 15 + h, 2, 9); }
  // 팔
  if (pose === 'arms') { px(robe, x - 7, y - 19 + h, 2, 6); px(robe, x + 5, y - 19 + h, 2, 6); px(skin, x - 7, y - 21 + h, 2, 2); px(skin, x + 5, y - 21 + h, 2, 2); }
  else if (pose === 'pray') { px(robe, x - 2 * dir, y - 13 + h, 3, 3); px(skin, x + 1 * dir, y - 15 + h, 2, 2); }
  else if (pose === 'bound') { px(dk, x - 5, y - 13 + h, 10, 3); px('#8a8a8a', x - 5, y - 12 + h, 10, 1); }
  else if (pose === 'point') { px(robe, x + 4 * dir - (dir < 0 ? 3 : 0), y - 14 + h, 4, 2); px(skin, x + (dir > 0 ? 8 : -9), y - 14 + h, 2, 2); }
  else { px(dk, x - 5, y - 14 + h, 1, 6); px(dk, x + 4, y - 14 + h, 1, 6); px(skin, x - 5, y - 8 + h, 1, 1); px(skin, x + 4, y - 8 + h, 1, 1); }
  // 머리
  const hy = y - 21 + h; px(skin, x - 3, hy, 6, 6);
  if (sp.helm) { px(sp.helm, x - 3, hy - 1, 6, 3); px(sp.crest || '#a8423a', x - 1, hy - 3, 2, 2); }
  else if (sp.fem) { px(sp.veil || hair, x - 4, hy - 1, 8, 3); px(sp.veil || hair, x - 4, hy + 1, 2, 7); px(sp.veil || hair, x + 2, hy + 1, 2, 7); }
  else if (sp.cloth) { px(sp.cloth, x - 4, hy - 1, 8, 3); px(sp.cloth, x - 4, hy + 1, 1, 5); px(sp.cloth, x + 3, hy + 1, 1, 5); }
  else if (sp.bald) { px(hair, x - 3, hy + 1, 1, 2); px(hair, x + 2, hy + 1, 1, 2); }
  else px(hair, x - 3, hy - 1, 6, 2);
  if (sp.beard) px(sp.beardC || hair, x - 3, hy + 4, 6, 2);
  px('#1a1410', x + (dir > 0 ? 1 : -2), hy + 2, 1, 1);
}


/* ---------- 얼굴 (대화창 초상) ---------- */
const faceCache = new Map();
function faceOf(id) {
  if (faceCache.has(id)) return faceCache.get(id);
  const c = document.createElement('canvas'); c.width = 32; c.height = 32; const q = c.getContext('2d'); const F = (col, x, y, w = 1, h = 1) => { q.fillStyle = col; q.fillRect(x, y, w, h); };
  F('#17344a', 0, 0, 32, 32);
  if (id === 'voice') { const gr = q.createRadialGradient(16, 16, 2, 16, 16, 16); gr.addColorStop(0, '#fffbe8'); gr.addColorStop(.5, '#f7d27a'); gr.addColorStop(1, 'rgba(247,210,122,0)'); q.fillStyle = gr; q.fillRect(0, 0, 32, 32); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; F('#fff3c4', Math.round(16 + Math.cos(a) * 12), Math.round(16 + Math.sin(a) * 12), 2, 2); } faceCache.set(id, c); return c; }
  const sp = specOf(id), robe = sp.robe, dk = shade(robe, .7), skin = sp.skin || '#c98f63', sk2 = shade(skin, .85), hair = sp.hair || '#3a2a1a';
  F(dk, 4, 25, 24, 7); F(robe, 6, 25, 20, 7); F(shade(robe, 1.15), 10, 25, 12, 1);
  if (sp.cape) { F(sp.cape, 4, 25, 4, 7); F(sp.cape, 24, 25, 4, 7); }
  if (sp.belt) F(sp.belt, 6, 30, 20, 1);
  F(sk2, 13, 22, 6, 3);
  F(skin, 9, 8, 14, 15); F(sk2, 9, 20, 14, 3); F(skin, 8, 13, 1, 4); F(skin, 23, 13, 1, 4);
  // 머리
  if (sp.helm) { F(sp.helm, 8, 5, 16, 7); F(shade(sp.helm, 1.25), 9, 5, 14, 2); F(shade(sp.helm, .7), 8, 11, 16, 1); F(sp.helm, 7, 11, 3, 7); F(sp.helm, 22, 11, 3, 7); F(sp.crest || '#a8423a', 13, 1, 6, 4); }
  else if (sp.fem) { const v = sp.veil || hair; F(v, 7, 5, 18, 6); F(shade(v, 1.15), 9, 5, 14, 2); F(v, 6, 10, 4, 15); F(v, 22, 10, 4, 15); F(shade(v, .75), 6, 24, 20, 2); }
  else if (sp.cloth) { F(sp.cloth, 7, 5, 18, 6); F(shade(sp.cloth, 1.12), 9, 5, 14, 1); F(sp.cloth, 7, 10, 3, 13); F(sp.cloth, 22, 10, 3, 13); F(shade(sp.cloth, .75), 7, 10, 18, 1); }
  else if (sp.bald) { F(shade(skin, 1.08), 11, 8, 8, 2); F(hair, 8, 12, 2, 6); F(hair, 22, 12, 2, 6); }
  else { F(hair, 8, 6, 16, 5); F(shade(hair, 1.2), 10, 6, 8, 1); F(hair, 8, 10, 2, 5); F(hair, 22, 10, 2, 5); }
  // 눈썹·눈·입
  const brow = sp.helm ? '#3a2a1a' : shade(hair, .8);
  F(brow, 11, 12, 3, 1); F(brow, 18, 12, 3, 1);
  F('#f4ecdd', 11, 14, 3, 2); F('#f4ecdd', 18, 14, 3, 2); F('#1a1410', 12, 14, 2, 2); F('#1a1410', 19, 14, 2, 2);
  F(sk2, 15, 15, 2, 3);
  if (sp.beard) { const b = sp.beardC || hair; F(b, 9, 18, 14, 5); F(b, 8, 15, 2, 6); F(b, 22, 15, 2, 6); F(shade(b, 1.2), 11, 18, 10, 1); F('#7a3a2a', 14, 19, 4, 1); }
  else F('#9a4a3a', 14, 19, 4, 1);
  faceCache.set(id, c); return c;
}

/* ---------- 그림: 배경 ---------- */
const SKY = { day: ['#7fb2d6', '#cfe3ec'], dusk: ['#3c3f6e', '#e39a6a'], night: ['#0b1530', '#23365a'], storm: ['#1c2530', '#3a4650'], dark: ['#0a0c10', '#14181e'] };
function sky(t) { const [a, b] = SKY[t] || SKY.day; const gr = g.createLinearGradient(0, 0, 0, 70); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, W, 80); if (t === 'night') { for (let i = 0; i < 40; i++) px(i % 7 ? '#c9d6f0' : '#fff6d0', (i * 53) % W, (i * 29) % 50); px('#f4ecdd', 160, 12, 5, 5); px(SKY.night[0], 162, 11, 4, 4); } if (t === 'day') { px('#fff3c4', 26, 10, 8, 8); } if (t === 'dusk') { px('#f7c27a', 150, 44, 10, 10); } }
function hills(c, y, amp, seed) { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 4) g.lineTo(x, y + Math.round(Math.sin(x * .05 + seed) * amp + Math.sin(x * .13 + seed * 2) * amp * .4)); g.lineTo(W, H); g.fill(); }
function house(x, y, w, h, c) { px(c, x, y - h, w, h); px(shade(c, 1.12), x - 1, y - h - 2, w + 2, 2); px(shade(c, .55), x + 2, y - 7, 3, 7); px(shade(c, .5), x + w - 6, y - h + 4, 3, 3); }
function column(x, y, h) { px('#e8e0cc', x, y - h, 4, h); px('#c9bfa8', x + 3, y - h, 1, h); px('#f4ecdd', x - 1, y - h - 2, 6, 2); px('#f4ecdd', x - 1, y - 1, 6, 1); }
function crowd(n, y, seed, cols) { for (let i = 0; i < n; i++) { const x = (i * 53 + seed * 29 + ((i * i * 7) % 23)) % (W - 8) + 4, yy = y + ((i * 5) % 4) * 3; const c = cols[i % cols.length]; px(c, x - 2, yy - 6, 5, 6); px('#c98f63', x - 1, yy - 9, 3, 3); } }
function sea(y, t, c1 = '#2c5f7e', c2 = '#3f7a96', tt = 0) { px(c1, 0, y, W, H - y); for (let i = 0; i < 26; i++) { const x = (i * 41 + Math.floor(tt * 8)) % W, yy = y + 2 + (i * 7) % (H - y - 2); px(c2, x, yy, 6, 1); } }
const BG = {
  road(t, tt) { sky(t); hills('#a88a62', 58, 6, 1); hills('#c9a878', 68, 4, 3); px('#d8bf92', 0, 76, W, 32); g.fillStyle = '#e6d3ac'; g.beginPath(); g.moveTo(80, 76); g.lineTo(112, 76); g.lineTo(150, H); g.lineTo(40, H); g.fill(); for (const [x, y] of [[20, 84], [170, 88], [140, 79], [30, 98]]) { px('#6f7a3a', x, y - 3, 5, 3); px('#556030', x + 1, y - 5, 3, 2); } if (this._city) { house(150, 70, 14, 8, '#cdb48a'); house(164, 70, 12, 10, '#bfa47a'); } },
  city(t) { sky(t); px('#b9a37e', 0, 40, W, 40); for (let x = 0; x < W; x += 24) px('#a8916a', x, 36, 12, 4); house(8, 78, 30, 22, '#d6c4a0'); house(44, 78, 22, 16, '#c8b28a'); house(128, 78, 26, 20, '#d0ba92'); house(160, 78, 28, 24, '#c2aa80'); px('#6a5236', 80, 52, 30, 28); px('#3a2a1a', 88, 60, 14, 20); px('#d8c8a6', 0, 78, W, 30); for (let i = 0; i < 14; i++) px('#cbb994', (i * 29) % W, 82 + (i * 11) % 22, 8, 1); },
  room(t) { px('#5a4634', 0, 0, W, 80); for (let y = 0; y < 80; y += 8) for (let x = (y / 8) % 2 * 8; x < W; x += 16) px('#634e3a', x, y, 14, 7); px('#4a3a2a', 0, 78, W, 30); px('#3e3024', 0, 80, W, 2); const win = t === 'night' ? '#1a2a4a' : '#9cc4dc'; px('#2a2018', 140, 20, 26, 22); px(win, 142, 22, 22, 18); if (t === 'night') px('#f4ecdd', 156, 26, 3, 3); px('#7a5a3a', 30, 70, 40, 4); px('#5a4028', 34, 74, 3, 8); px('#5a4028', 63, 74, 3, 8); const fl = Math.sin(performance.now() / 120) > 0 ? '#f7d27a' : '#f0b64a'; px('#8a6a4a', 48, 66, 6, 4); px(fl, 50, 62, 2, 4); g.fillStyle = 'rgba(247,210,122,.10)'; g.beginPath(); g.arc(51, 60, 28, 0, 7); g.fill(); },
  prison(t, tt) { px('#14161c', 0, 0, W, H); for (let y = 0; y < 84; y += 7) for (let x = (y / 7) % 2 * 9; x < W; x += 18) px('#22252e', x, y, 16, 6); px('#1a1c22', 0, 84, W, 24); for (let x = 120; x < 176; x += 7) px('#3a3e48', x, 18, 2, 66); px('#3a3e48', 118, 18, 60, 2); const fl = .6 + Math.sin(tt * 9) * .1; g.fillStyle = `rgba(240,170,80,${.14 * fl})`; g.beginPath(); g.arc(30, 30, 34, 0, 7); g.fill(); px('#6a4a2a', 28, 30, 3, 8); px(Math.sin(tt * 11) > 0 ? '#f7a24a' : '#f7d27a', 27, 25, 5, 5); },
  agora(t) { sky(t); px('#b6a98e', 0, 60, W, 20); px('#cfc3a6', 0, 54, 110, 8); for (let x = 6; x < 106; x += 14) column(x, 54, 26); g.fillStyle = '#e8e0cc'; g.beginPath(); g.moveTo(2, 28); g.lineTo(56, 14); g.lineTo(110, 28); g.fill(); px('#9a8a6a', 130, 44, 60, 36); px('#8a7a5a', 140, 38, 46, 8); px('#d8ccb0', 0, 78, W, 30); px('#c9bc9c', 0, 78, W, 2); px('#e8e0cc', 160, 30, 6, 10); px('#a89a7a', 158, 40, 10, 4); },
  workshop(t) { BG.room.call(this, 'day'); px('#2a2018', 90, 0, 2, 50); for (let i = 0; i < 4; i++) { const c = ['#3a3430', '#5a4a3a', '#2e2a26', '#6a5a46'][i]; px(c, 96 + i * 22, 8, 18, 36 + (i % 2) * 6); px(shade(c, 1.3), 96 + i * 22, 8, 18, 2); } px('#8a6a4a', 100, 72, 70, 5); },
  theatre(t, tt) { sky(t); for (let r = 0; r < 6; r++) { px(r % 2 ? '#cbbd9e' : '#bfb08f', 0, 24 + r * 9, W, 9); } crowd(40, 34, 1, ['#8a3a2a', '#3f6f8a', '#6a8a4a', '#8a7a5a', '#5a4a6a']); crowd(30, 52, 4, ['#8a3a2a', '#3f6f8a', '#6a8a4a', '#8a7a5a']); px('#d8ccb0', 0, 78, W, 30); px('#c2b496', 0, 76, W, 3); },
  upper(t) { BG.room.call(this, 'night'); for (const x of [20, 80, 110]) { px('#8a6a4a', x, 50, 4, 3); px(Math.sin(performance.now() / 150 + x) > 0 ? '#f7d27a' : '#f0b64a', x + 1, 47, 2, 3); } px('#0b1530', 142, 22, 22, 18); px('#6a5a46', 140, 40, 26, 3); },
  harbor(t, tt) { sky(t); sea(58, t, '#2c5f7e', '#4a88a6', tt); px('#8a7a5a', 0, 74, 90, 34); px('#6a5a3a', 0, 74, 90, 2); for (let x = 4; x < 90; x += 12) px('#5a4a30', x, 74, 2, 34); const bx = 120, by = 66 + Math.round(Math.sin(tt * 1.5)); px('#5a3a22', bx, by, 56, 8); px('#7a5232', bx + 4, by - 2, 48, 3); px('#3a2a1a', bx + 26, by - 40, 2, 40); px('#e8e0cc', bx + 10, by - 36, 16, 24); px('#e8e0cc', bx + 28, by - 32, 12, 20); },
  storm(t, tt) { sky('storm'); const roll = Math.sin(tt * 1.3) * 3; for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#1e3a4a' : '#24485a'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 6) g.lineTo(x, 40 + i * 9 + Math.sin(x * .06 + tt * 2 + i) * 5 + roll); g.lineTo(W, H); g.fill(); } px('#4a2e1a', 0, 82 + roll, W, 26); px('#5e3a22', 0, 82 + roll, W, 2); for (let x = 0; x < W; x += 16) px('#3a2414', x, 84 + roll, 1, 24); px('#2a1a10', 150, 10, 3, 74); if (Math.sin(tt * 3.7) > .985) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, 0, W, H); } },
  beach(t, tt) { sky(t); sea(54, t, '#1e3a4a', '#2c5468', tt); px('#8a7a62', 0, 70, W, 38); px('#9a8a6e', 0, 70, W, 2); for (const x of [10, 60, 170]) { px('#3a3428', x, 60, 10, 12); } const fx = 96, fy = 86; px('#4a3020', fx - 8, fy, 16, 3); const f1 = Math.sin(tt * 14) > 0; px('#f7a24a', fx - 4, fy - 6, 8, 6); px(f1 ? '#f7d27a' : '#fff1b0', fx - 2, fy - 9, 4, 4); g.fillStyle = 'rgba(247,170,80,.12)'; g.beginPath(); g.arc(fx, fy - 4, 34, 0, 7); g.fill(); },
  rome(t) { sky(t); px('#b8a88a', 0, 40, W, 40); for (let x = 0; x < W; x += 30) { px('#cdbd9c', x, 30, 26, 50); g.fillStyle = '#7a6a52'; g.beginPath(); g.arc(x + 13, 62, 7, Math.PI, 0); g.fill(); px('#7a6a52', x + 6, 62, 14, 18); } px('#a83a2a', 70, 30, 40, 4); px('#d8ccb0', 0, 78, W, 30); for (let i = 0; i < 18; i++) px('#c9bc9c', (i * 23) % W, 82 + (i * 7) % 24, 10, 2); },
  jail2(t) { BG.room.call(this, t); for (let x = 130; x < 176; x += 6) px('#3a3e48', x, 14, 2, 66); },
};

/* ---------- 효과 ---------- */
function effect(fx, tt) {
  if (!fx) return;
  if (fx === 'light') { const a = .35 + Math.sin(tt * 3) * .2; g.fillStyle = `rgba(255,250,225,${a})`; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,240,.5)'; g.beginPath(); g.moveTo(80, 0); g.lineTo(112, 0); g.lineTo(130, H); g.lineTo(62, H); g.fill(); }
  if (fx === 'white') { g.fillStyle = 'rgba(255,252,236,.92)'; g.fillRect(0, 0, W, H); }
  if (fx === 'blind') { g.fillStyle = 'rgba(8,10,14,.86)'; g.fillRect(0, 0, W, H); }
  if (fx === 'rain' || fx === 'storm') { g.fillStyle = 'rgba(200,220,240,.45)'; for (let i = 0; i < 60; i++) { const x = (i * 31 + tt * 220) % W, y = (i * 17 + tt * 300) % H; g.fillRect(x, y, 1, 4); } }
  if (fx === 'dawn') { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,200,140,.25)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  if (fx === 'glow') { g.fillStyle = 'rgba(255,220,140,.18)'; g.beginPath(); g.arc(W / 2, 60, 60, 0, 7); g.fill(); }
}
let shake = 0;

/* ---------- 장면 상태 ---------- */
let cur = { bg: 'road', t: 'day', fx: null, cast: [], place: '' }, speaking = null;
function setScene(s) { cur = { bg: s.bg || cur.bg, t: s.t || cur.t, fx: s.fx === undefined ? null : s.fx, cast: (s.cast || []).map((c, i) => ({ id: c[0], x: c[1], tx: c[1], x0: c[1] + (c[1] < 96 ? -14 - i * 3 : 14 + i * 3), t0: performance.now() + i * 60, pose: c[2] || 'stand', dir: c[3] || 1 })), place: s.place || cur.place }; $('place').textContent = cur.place; $('place').style.display = cur.place ? 'block' : 'none'; if (AC || sndOn) ambFor(cur.bg); if (s.quake) { shake = 1.4; tone(70, .6, 'sawtooth', .06); } }
const T0 = performance.now();
function draw() {
  const tt = RM ? 0 : (performance.now() - T0) / 1000;
  if (WK) walkTick();
  g.save(); g.translate(WK ? -Math.round(WK.cam) : -16, -6); if (shake > 0 && !RM) { g.translate(Math.round((Math.random() - .5) * 4 * shake), Math.round((Math.random() - .5) * 3 * shake)); shake -= 1 / 60; }
  if (WK) { for (let k = 0; k * W < WK.w + 32; k++) { g.save(); g.translate(k * W, 0); (BG[cur.bg] || BG.road).call({}, cur.t, tt); g.restore(); } walkDraw(tt); }
  else (BG[cur.bg] || BG.road).call({}, cur.t, tt);
  const order = WK ? [] : cur.cast.slice().sort((a, b) => (a.y || 0) - (b.y || 0));
  const now = performance.now();
  for (const c of order) { let x = c.x, walk = 0; if (c.x0 !== undefined && !RM) { const k = Math.min(1, Math.max(0, (now - c.t0) / (c.dur || 500))); x = c.x0 + (c.tx - c.x0) * (1 - Math.pow(1 - k, 2)); if (k < 1) walk = Math.floor(now / 120) % 2; else c.x0 = undefined; }
    const bob = speaking === c.id && !RM ? (Math.floor(tt * 4) % 2) : walk; person(x, c.y || 96, specOf(c.id), c.pose, c.dir, bob); }
  if (WK) { g.restore(); g.save(); g.translate(-16, -6); }
  effect(cur.fx, tt);
  if (cur.t === 'night' && cur.bg !== 'prison') { g.fillStyle = 'rgba(10,20,50,.22)'; g.fillRect(0, 0, W, H); }
  g.restore();
  requestAnimationFrame(draw);
}

/* ---------- 대사 ---------- */
let typing = null, waitRes = null, guardT = 0;
const who = $('who'), txt = $('txt'), hint = $('hint'), chs = $('chs');
function show(id, text) {
  text = fill(text); const narr = id === 'n'; speaking = narr ? null : id;
  who.className = narr ? 'narr' : ''; who.textContent = narr ? '' : nameOf(id);
  const pc = $('por'); pc.style.display = narr ? 'none' : 'block'; if (!narr) { const q = pc.getContext('2d'); q.imageSmoothingEnabled = false; q.clearRect(0, 0, 32, 32); q.drawImage(faceOf(id), 0, 0); pc.setAttribute('aria-label', nameOf(id) + ' 얼굴'); } txt.className = narr ? 'narr' : '';
  txt.textContent = ''; hint.textContent = ''; chs.innerHTML = '';
  return new Promise((res) => { typing = { full: text, i: 0, done: false }; waitRes = res; if (RM) finish(); });
}
function finish() { if (!typing) return; txt.textContent = typing.full; typing.done = true; hint.textContent = '화면을 누르면 다음 ▸'; guardT = performance.now(); }
function advance() { if (!typing) return; if (!typing.done) { finish(); return; } if (performance.now() - guardT < 180) return; typing = null; hint.textContent = ''; sfx.tap(); const r = waitRes; waitRes = null; if (r) r(); }
setInterval(() => { if (typing && !typing.done) { typing.i += 2; txt.textContent = typing.full.slice(0, typing.i); if (typing.i >= typing.full.length) finish(); } }, 33);
$('dlg').addEventListener('click', (e) => { if (e.target.closest('button') || (WK && !WK.busy)) return; advance(); });
sc.addEventListener('click', (e) => { if (WK) { walkTap(e); return; } advance(); });
document.addEventListener('keydown', (e) => { if (WK && !WK.busy) return; if ((e.key === 'Enter' || e.key === ' ') && !$('ovl').classList.contains('show') && !chs.children.length) { e.preventDefault(); advance(); } });
document.addEventListener('click', (e) => { if (performance.now() - guardT < 380 && e.target.closest && e.target.closest('#chs button, #box button')) { e.stopPropagation(); e.preventDefault(); } }, true);

function choose(q, opts) {
  speaking = null; who.className = 'narr'; who.textContent = '나라면?'; $('por').style.display = 'none'; txt.className = ''; txt.textContent = fill(q); hint.textContent = ''; chs.innerHTML = '';
  return new Promise((res) => { guardT = performance.now(); opts.forEach((o, i) => { const b = document.createElement('button'); b.className = 'ch'; b.innerHTML = ''; b.textContent = fill(o[0]); b.onclick = () => { sfx.ok(); chs.innerHTML = ''; res(i); }; chs.appendChild(b); }); });
}
function overlay(build) { return new Promise((res) => { const box = $('box'); box.innerHTML = ''; build(box, (v) => { $('ovl').classList.remove('show'); res(v); }); $('ovl').classList.add('show'); guardT = performance.now(); }); }
const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x !== undefined) n.textContent = x; return n; };


/* 긴 문장은 두 쪽으로 나누어 보여 주기 */
let lastLine = '';
function pages(t) {
  if (t.length <= 105) return [t];
  const parts = t.match(/[^.!?。]+[.!?。]+["”’)]*\s*(\([^)]*\))?\s*|.+$/g) || [t]; const out = []; let cur2 = '';
  for (const p of parts) { if ((cur2 + p).length > 105 && cur2) { out.push(cur2.trim()); cur2 = p; } else cur2 += p; }
  if (cur2.trim()) out.push(cur2.trim());
  return out;
}
const normV = (x) => x.replace(/\([^)]*\)/g, '').replace(/[\s“”‘’"'…\.,]/g, '');

/* ---------- 말씀 카드 ---------- */
function heardSave(k) { const M2 = get(MK, {}); M2.heard = M2.heard || {}; M2.heard[ID] = M2.heard[ID] || {}; M2.heard[ID][k] = C.words[k]; put(MK, M2); }
function verseCard(k) {
  const [t, full, cite, note] = C.words[k]; sfx.card(); heardSave(k); S.heard = S.heard || {}; S.heard[k] = 1; save();
  return overlay((box, close) => {
    box.appendChild(el('div', 'kick', '말씀을 들었어요'));
    box.appendChild(el('h2', '', t));
    const heardNow = lastLine && normV(full).includes(normV(lastLine).slice(0, 24));
    const c = el('div', 'card'); const fp = el('p', '', full); c.appendChild(fp); c.appendChild(el('small', '', cite)); if (note) c.appendChild(el('div', 'nt', note)); box.appendChild(c);
    if (heardNow && note) { fp.style.display = 'none'; const sb = el('button', 'btn ghost', '본문 다시 보기'); sb.style.minHeight = '40px'; sb.onclick = () => { fp.style.display = ''; sb.remove(); }; c.insertBefore(sb, c.firstChild.nextSibling); }
    if (WORRY) { const w = el('p', 'mut', `${WORRY.who}의 고민을 떠올려 보세요 · “${WORRY.sum}” 이 말씀을 건넬 수 있을까요?`); w.style.cssText = 'font-size:13.5px;color:#ffe2a8;margin:0'; box.appendChild(w); }
    const b = el('button', 'btn', '마음에 담기'); b.onclick = () => close(); box.appendChild(b); setTimeout(() => b.focus(), 50);
  });
}

/* ---------- 작은 놀이 ---------- */
function play(p) {
  return overlay((box, close) => {
    box.appendChild(el('div', 'kick', p.cite || C.cite)); box.appendChild(el('h2', '', p.title)); box.appendChild(el('p', 'mut', p.desc));
    const cv = el('canvas', 'play'); cv.width = 160; cv.height = 100; box.appendChild(cv); const q = cv.getContext('2d'); q.imageSmoothingEnabled = false;
    const st = el('p', 'mut', ''); st.style.textAlign = 'center'; st.style.minHeight = '22px'; box.appendChild(st);
    const btn = el('button', 'btn', p.btn || '누르기'); box.appendChild(btn);
    let done = false, raf = 0, t0 = performance.now();
    const end = (good, msg) => { if (done) return; done = true; cancelAnimationFrame(raf); st.textContent = msg; btn.textContent = '계속'; btn.onclick = () => close(good); (good ? sfx.ok : sfx.no)(); };
    window.__play = { win: () => end(true, '잘했어요!') };
    const P = (c, x, y, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
    if (p.play === 'rhythm') { // 박자 맞추기: 내려오는 음표가 줄에 닿을 때 누르기
      const N = p.n || 10, gap = .9, notes = Array.from({ length: N }, (_, i) => ({ t: 1.2 + i * gap + (i % 3 === 2 ? .3 : 0), hit: 0 })); let hits = 0, miss = 0;
      const tap = () => { if (done) return; const now = (performance.now() - t0) / 1000; const n = notes.find((o) => !o.hit && Math.abs(o.t - now) < .26); if (n) { n.hit = 1; hits++; tone(523 + hits * 40, .14, 'triangle', .05); } else { miss++; sfx.no(); } };
      btn.onclick = tap; cv.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(); });
      const loop = () => { const now = (performance.now() - t0) / 1000; const lit = hits / N; P('#0b0d12', 0, 0, 160, 100); q.fillStyle = `rgba(247,210,122,${.08 + lit * .5})`; q.beginPath(); q.arc(80, 60, 20 + lit * 70, 0, 7); q.fill(); P('#3a3e48', 0, 78, 160, 1); P('#e2b65c', 60, 77, 40, 3);
        for (const n of notes) { if (n.hit) continue; const y = 78 - (n.t - now) * 60; if (y < -6 || y > 100) continue; P('#f4ecdd', 77, y - 4, 5, 4); P('#f4ecdd', 81, y - 10, 1, 7); if (now - n.t > .28 && !n.miss) { n.miss = 1; } }
        st.textContent = `찬미 ${hits} / ${N}`; if (now > notes[N - 1].t + .6) return end(hits >= Math.ceil(N * .6), hits >= Math.ceil(N * .6) ? p.good || '어둠 속에 노래가 울려 퍼졌어요.' : p.ok || '목소리가 떨렸지만, 끝까지 불렀어요.'); raf = requestAnimationFrame(loop); };
      loop();
    } else if (p.play === 'timing') { // 멈추기: 움직이는 바늘을 금빛 칸에서 멈추기
      const R = p.n || 5; let r = 0, ok = 0, pos = 0, sp = 1.4, zone = 0;
      const nz = () => { zone = 20 + Math.random() * 100; };
      nz();
      const tap = () => { if (done) return; const x = 10 + pos * 140; if (Math.abs(x - zone - 10) <= 12) { ok++; tone(660 + ok * 60, .1); } else sfx.no(); r++; sp += .25; nz(); if (r >= R) end(ok >= Math.ceil(R * .6), ok >= Math.ceil(R * .6) ? p.good || '반듯하게 해냈어요.' : p.ok || '삐뚤빼뚤하지만, 끝까지 해냈어요.'); };
      btn.onclick = tap; cv.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(); });
      const loop = () => { const now = (performance.now() - t0) / 1000; pos = (Math.sin(now * sp) + 1) / 2; P('#2a2420', 0, 0, 160, 100); P(p.cloth || '#3a3430', 10, 20, 140, 40); for (let i = 0; i < ok; i++) P('#e2b65c', 18 + i * 26, 38, 14, 2);
        P('#5a4a3a', 10, 74, 140, 8); P('#e2b65c', zone, 74, 24, 8); P('#f4ecdd', 10 + pos * 140 - 1, 68, 3, 18); st.textContent = `${p.unit || '바늘땀'} ${ok} / ${R} · ${R - r}번 남음`; if (!done) raf = requestAnimationFrame(loop); };
      loop();
    } else if (p.play === 'sort') { // 말씀 잇기: 조각을 순서대로 눌러 구절 완성
      cv.style.display = 'none'; const W0 = p.words, order = W0.map((_, i) => i).sort((a, b) => ((a * 7 + 3) % W0.length) - ((b * 7 + 3) % W0.length) || a - b);
      const line = el('div', 'card'); line.style.minHeight = '84px'; const lp = el('p', '', ''); line.appendChild(lp); box.insertBefore(line, st);
      const pad = el('div', ''); pad.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px'; box.insertBefore(pad, st); btn.style.display = 'none';
      let k = 0, miss = 0;
      window.__play.win = () => { while (k < W0.length) { lp.textContent += (k ? ' ' : '') + W0[k]; k++; } pad.innerHTML = ''; btn.style.display = ''; end(true, p.good || '말씀을 이었어요!'); };
      order.forEach((i) => { const b = el('button', 'ch', W0[i]); b.style.cssText = 'min-height:44px;padding:6px 12px;font-family:\'Noto Serif KR\',serif'; b.onclick = () => { if (done) return; if (i === k) { lp.textContent += (k ? ' ' : '') + W0[i]; b.remove(); k++; tone(523 + k * 30, .1); if (k === W0.length) { btn.style.display = ''; end(miss <= 2, miss <= 2 ? (p.good || '말씀을 이었어요!') : (p.ok || '조금 헤맸지만 끝까지 이었어요.')); } } else { miss++; sfx.no(); b.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 220 }); } }; pad.appendChild(b); });
      st.textContent = '조각을 순서대로 눌러 보세요';
    } else if (p.play === 'mash') { // 연타: 빠르게 눌러 게이지 채우기
      const goal = p.goal || 26, TL = p.time || 9; let v = 0;
      const tap = () => { if (done) return; v = Math.min(goal, v + 1); tone(300 + v * 12, .05, 'square', .025); if (v >= goal) end(true, p.good || '해냈어요!'); };
      btn.onclick = tap; cv.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(); });
      const loop = () => { const now = (performance.now() - t0) / 1000; v = Math.max(0, v - .045); const k = v / goal; P('#14202a', 0, 0, 160, 100); P('#24485a', 0, 50 - k * 30, 160, 60); for (let i = 0; i < 10; i++) P('#4a88a6', (i * 19 + now * 30) % 160, 52 - k * 30 + (i % 3) * 6, 8, 1); P('#4a2e1a', 30, 70, 100, 14); P('#e2b65c', 10, 92, 140 * k, 4); P('#3a4650', 10 + 140 * k, 92, 140 - 140 * k, 4); st.textContent = `${Math.max(0, TL - now).toFixed(1)}초`; if (now > TL) return end(k > .55, k > .55 ? p.good || '버텨 냈어요!' : p.ok || '힘이 모자랐지만, 함께 버텼어요.'); raf = requestAnimationFrame(loop); };
      loop();
    }
  });
}


/* ---------- 걸어 다니기 (옆으로 넓은 장면) ---------- */
let WK = null, walkLast = 0;
const OBJ = {
  altar(x, y) { px('#8a7a6a', x - 7, y - 12, 14, 12); px('#b8a88e', x - 8, y - 14, 16, 3); px('#6a5a4a', x - 5, y - 9, 10, 1); px('#6a5a4a', x - 5, y - 6, 8, 1); },
  statue(x, y) { px('#9a9a9a', x - 5, y - 4, 10, 4); px('#e8e0cc', x - 3, y - 18, 6, 14); px('#e8e0cc', x - 2, y - 22, 4, 4); px('#c9c0aa', x + 1, y - 18, 2, 14); },
  scrolls(x, y) { px('#7a5a3a', x - 6, y - 10, 12, 10); for (let i = 0; i < 4; i++) { px('#efe4cf', x - 5 + i * 3, y - 13, 2, 3); } px('#e2b65c', x - 6, y - 10, 12, 1); },
  fire(x, y, t) { px('#4a3020', x - 6, y - 2, 12, 2); px('#f7a24a', x - 3, y - 7, 6, 5); px(Math.sin(t * 14) > 0 ? '#f7d27a' : '#fff1b0', x - 1, y - 10, 3, 4); },
  wood(x, y) { px('#6a4a2a', x - 6, y - 3, 12, 2); px('#8a5a32', x - 5, y - 5, 10, 2); px('#5a3a22', x - 4, y - 1, 9, 1); },
  well(x, y) { px('#8a7a62', x - 7, y - 8, 14, 8); px('#a89a7e', x - 7, y - 9, 14, 2); px('#3a2a1a', x - 6, y - 18, 1, 10); px('#3a2a1a', x + 5, y - 18, 1, 10); px('#5a3a22', x - 7, y - 19, 14, 2); },
  tent(x, y) { g.fillStyle = '#3a3430'; g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x, y - 18); g.lineTo(x + 12, y); g.fill(); px('#1a1410', x - 2, y - 7, 4, 7); },
  sign(x, y) { px('#5a3a22', x, y - 14, 2, 14); px('#c9a46b', x - 5, y - 16, 12, 6); px('#e2b65c', x + 3, y - 14, 3, 2); }
};
function walkDraw(tt) {
  const now = performance.now();
  const list = WK.people.map((p) => ({ p, y: 96 })).concat([{ me: 1, y: 97 }]);
  for (const o of list) {
    if (o.me) { const m = WK.me; person(m.x, 97, specOf('me'), 'stand', m.dir, m.moving ? Math.floor(now / 110) % 2 : 0); continue; }
    const p = o.p;
    if (p.obj) (OBJ[p.obj] || OBJ.sign)(p.x, 96, tt); else person(p.x, 96, specOf(p.id), p.pose || 'stand', p.dir || (WK.me.x < p.x ? -1 : 1), speaking === p.id && !RM ? Math.floor(tt * 4) % 2 : 0);
    const near = WK.near === p;
    if (!p.done && p.need !== false) { const by = 72 + Math.round(Math.sin(tt * 4 + p.x) * 1.5) - (p.obj ? 6 : 0); px('#1f2a30', p.x - 3, by - 1, 7, 9); px('#ffe2a8', p.x - 2, by, 5, 7); px('#1f2a30', p.x, by + 1, 1, 3); px('#1f2a30', p.x, by + 5, 1, 1); }
    else if (near) { px('#1f2a30', p.x - 4, 70, 9, 5); px('#f4ecdd', p.x - 3, 71, 7, 3); }
  }
  if (WK.ok()) { const ax = WK.w - 10, b = Math.round(Math.sin(tt * 5) * 2); px('#1f2a30', ax - 6 + b, 60, 12, 9); px('#e2b65c', ax - 5 + b, 61, 6, 7); px('#e2b65c', ax + 1 + b, 62, 2, 5); px('#e2b65c', ax + 3 + b, 63, 1, 3); }
}
function walkTick() {
  const now = performance.now(), dt = Math.min(.05, (now - (walkLast || now)) / 1000); walkLast = now;
  const m = WK.me; let v = 0;
  if (!WK.busy) { if (WK.hold) v = WK.hold; else if (WK.target !== null) { const d = WK.target - m.x; if (Math.abs(d) < 1.5) { WK.target = null; if (WK.goTalk) { const p = WK.goTalk; WK.goTalk = null; talkTo(p); } } else v = Math.sign(d); } }
  m.moving = !!v; if (v) { m.dir = v; m.x = Math.max(8, Math.min(WK.w - 6, m.x + v * 46 * dt)); }
  WK.cam = Math.max(0, Math.min(WK.w - 160, m.x - 80));
  let best = null, bd = 16; for (const p of WK.people) { const d = Math.abs(p.x - m.x); if (d < bd) { bd = d; best = p; } }
  if (best !== WK.near) { WK.near = best; walkUI(); }
  if (WK.ok() && m.x >= WK.w - 12 && !WK.busy) { const r = WK.res; WK = null; r(); }
}
function walkUI() {
  if (!WK || WK.busy) return;
  speaking = null; $('por').style.display = 'none'; who.className = 'narr'; who.textContent = WK.title || '둘러보기';
  const left = WK.people.filter((p) => !p.done && p.need !== false).length;
  txt.className = ''; txt.textContent = WK.ok() ? (WK.doneHint || '오른쪽 끝 화살표로 가면 다음 장면으로 넘어가요.') : `${WK.hint || '사람들에게 다가가 말을 걸어 보세요.'} (남은 사람 ${left})`;
  hint.textContent = '화면을 누른 곳으로 걸어가요';
  chs.innerHTML = ''; const row = el('div', ''); row.style.cssText = 'display:flex;gap:8px';
  const mk = (label, dirv) => { const b = el('button', 'ch', label); b.style.cssText = 'flex:none;width:64px;text-align:center;font-size:20px'; b.setAttribute('aria-label', dirv < 0 ? '왼쪽으로 걷기' : '오른쪽으로 걷기'); const on = (e) => { e.preventDefault(); WK && (WK.hold = dirv, WK.target = null); }, off = () => { if (WK) WK.hold = 0; }; b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); return b; };
  const t = el('button', 'ch', WK.near ? `말 걸기 · ${WK.near.obj ? WK.near.n : nameOf(WK.near.id)}` : '가까이 가서 말 걸기'); t.style.flex = '1'; t.style.textAlign = 'center'; t.disabled = !WK.near; if (!WK.near) t.style.opacity = '.5';
  t.onclick = () => { if (WK && WK.near) talkTo(WK.near); };
  row.append(mk('◀', -1), t, mk('▶', 1)); chs.appendChild(row);
  if (WK.ok()) { const n = el('button', 'btn ghost', '다음 장면으로 ▸'); n.onclick = () => { if (WK) { WK.target = WK.w - 8; WK.goTalk = null; } }; chs.appendChild(n); }
}
async function talkTo(p) {
  if (!WK || WK.busy) return; WK.busy = true; WK.hold = 0; WK.target = null; WK.me.dir = p.x > WK.me.x ? 1 : -1;
  const lines = p.done && p.again ? p.again : p.lines;
  for (const l of lines) await runStep(l);
  p.done = true; if (WK) { WK.busy = false; walkUI(); }
}
function walkStep(st) {
  const w = st.walk, prev = cur; setScene({ bg: w.bg, t: w.t, place: w.place, fx: w.fx === undefined ? null : w.fx, cast: [] });
  return new Promise((res0) => {
    const res = () => { if (w.keep) return res0(); cur = prev; $('place').textContent = cur.place || ''; res0(); };
    WK = { w: w.w || 384, cam: 0, me: { x: w.start || 20, dir: 1, moving: false }, people: w.people.map((p) => Object.assign({}, p)), hold: 0, target: null, busy: false, near: null, res, title: w.title, hint: w.hint, doneHint: w.doneHint };
    WK.ok = () => WK.people.filter((p) => p.need !== false).every((p) => p.done);
    walkLast = 0; walkUI();
  });
}
function walkTap(e) {
  if (!WK || WK.busy) return false;
  const r = sc.getBoundingClientRect(), lx = (e.clientX - r.left) / r.width * 160, wxp = WK.cam + lx;
  const p = WK.people.find((q) => Math.abs(q.x - wxp) < 10);
  if (p) { WK.goTalk = p; WK.target = Math.max(8, Math.min(WK.w - 6, p.x + (WK.me.x < p.x ? -12 : 12))); } else { WK.goTalk = null; WK.target = Math.max(8, Math.min(WK.w - 6, wxp)); }
  return true;
}
document.addEventListener('keydown', (e) => { if (!WK || WK.busy) return; if (e.key === 'ArrowLeft') { WK.hold = -1; e.preventDefault(); } if (e.key === 'ArrowRight') { WK.hold = 1; e.preventDefault(); } if ((e.key === 'Enter' || e.key === ' ') && WK.near) { e.preventDefault(); talkTo(WK.near); } });
document.addEventListener('keyup', (e) => { if (WK && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) WK.hold = 0; });

/* ---------- 진행 ---------- */
const SEQ = C.seq;
function choiceVal(key) { if (key.includes('.')) { const [, k] = key.split('.'); const M2 = get(MK, {}); return (M2.choices || {})[k]; } return S.ch[key]; }
async function runStep(st) {
  if (Array.isArray(st)) { for (const part of pages(fill(st[1]))) await show(st[0], part); lastLine = fill(st[1]); return; }
  if (st.bg || st.cast) { setScene(st); return; }
  if (st.fx !== undefined && Object.keys(st).length === 1) { cur.fx = st.fx; return; }
  if (st.add || st.pose || st.drop || st.quake) {
    if (st.drop) cur.cast = cur.cast.filter((c) => !st.drop.includes(c.id));
    if (st.add) for (const c of st.add) cur.cast.push({ id: c[0], x: c[1], tx: c[1], x0: c[1] < 96 ? -10 : W + 10, t0: performance.now(), dur: 900, pose: c[2] || 'stand', dir: c[3] || 1 });
    if (st.pose) for (const [id, p, d] of st.pose) { const c = cur.cast.find((x) => x.id === id); if (c) { c.pose = p; if (d) c.dir = d; } }
    if (st.quake) { shake = 1.6; tone(70, .6, 'sawtooth', .06); }
    return;
  }
  if (st.verse) { await verseCard(st.verse); return; }
  if (st.choice) { const i = await choose(st.q, st.o); S.ch[st.choice] = i; const M2 = get(MK, {}); M2.choices = M2.choices || {}; M2.choices[st.choice] = i; put(MK, M2); save(); for (const l of (st.o[i][1] || [])) await runStep(l); return; }
  if (st.if) { const [k, v] = st.if.split('='); const val = choiceVal(k); const hit = String(val) === v; for (const l of (hit ? st.then : st.else) || []) await runStep(l); return; }
  if (st.walk) { await walkStep(st); return; }
  if (st.play) { const good = await play(st); for (const l of ((good ? st.win : st.lose) || [])) await runStep(l); return; }
}
async function run() {
  // 이어 하기: 마지막 장면부터
  let i = S.sc || 0; if (i > SEQ.length) i = 0;
  for (let k = i; k >= 0; k--) { const s = SEQ[k]; if (s && !Array.isArray(s) && (s.bg || s.cast)) { setScene(s); i = k + 1; break; } if (s && s.walk) { i = k; break; } }
  for (; i < SEQ.length; i++) { const s = SEQ[i]; if (s && !Array.isArray(s) && (s.bg || s.cast || s.walk)) { S.sc = i; save(); } await runStep(s); }
  S.done = 1; save(); ending();
}
function ending() {
  speaking = null; who.textContent = ''; txt.textContent = ''; chs.innerHTML = ''; $('por').style.display = 'none';
  const M2 = get(MK, {}); M2.path = M2.path || {}; M2.path[ID] = C.badge; put(MK, M2);
  if (EMBED) parent.postMessage({ paul: 'clear', ep: ID }, '*');
  overlay((box, close) => {
    box.appendChild(el('div', 'kick', `${C.title} · 다 걸었어요`)); box.appendChild(el('h2', '', C.lesson));
    box.appendChild(el('p', 'mut', '이 장에서 들은 말씀이에요. 가장 마음에 남는 하나에 별을 달아 간직하세요.'));
    const M3 = get(MK, {}); let keep = (M3.keep || {})[ID]; const cards = [];
    for (const k of Object.keys(C.words)) { const [t, full, cite] = C.words[k]; const c = el('button', 'card' + (keep === k ? ' keep' : '')); c.style.textAlign = 'left'; c.style.width = '100%'; c.appendChild(el('b', '', (keep === k ? '★ ' : '') + t)).style.cssText = "display:block;font-family:'Noto Serif KR',serif;color:#8a3a2a"; c.appendChild(el('p', '', full)).style.fontSize = '15px'; c.appendChild(el('small', '', cite)); c.onclick = () => { keep = k; const M4 = get(MK, {}); M4.keep = M4.keep || {}; M4.keep[ID] = k; put(MK, M4); heardSave(k); cards.forEach(([kk, cc]) => { cc.classList.toggle('keep', kk === k); cc.firstChild.textContent = (kk === k ? '★ ' : '') + C.words[kk][0]; }); sfx.ok(); }; cards.push([k, c]); box.appendChild(c); }
    for (const k of Object.keys(C.words)) heardSave(k);
    const b = el('button', 'btn', EMBED ? '오늘로 돌아가기' : '처음부터 다시 보기'); b.onclick = () => { if (EMBED) parent.postMessage({ paul: 'next', ep: ID }, '*'); else { put(SK, null); location.reload(); } }; box.appendChild(b);
  });
}
window.__story = { advance, get typing() { return typing; }, S, C, get walk() { return WK; }, talk: (p) => talkTo(p), exit: () => { if (WK) { WK.people.forEach((p) => p.done = true); WK.me.x = WK.w - 8; } } };
$('snd').onclick = (e) => { e.stopPropagation(); sndOn = !sndOn; put(SND_K, sndOn ? 1 : 0); sndBtn(); if (sndOn) { ambKind = ''; ambFor(cur.bg); } else ambStop(); };
sndBtn();
const wake = () => { const a = ac(); if (a && a.state === 'suspended') a.resume(); if (sndOn && !AMB) { ambKind = ''; ambFor(cur.bg); } };
document.addEventListener('pointerdown', wake); document.addEventListener('keydown', wake);
document.addEventListener('visibilitychange', () => { const a = AC; if (!a) return; if (document.hidden) a.suspend(); else a.resume(); });
draw(); run();
})();
