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
const SKY = { day: ['#6fa8d6', '#d8eaf0'], dusk: ['#3a3a6e', '#f0a070'], night: ['#08122a', '#1e3058'], storm: ['#161e28', '#36424e'], dark: ['#0a0c10', '#14181e'] };
const rnd2 = (i, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
function sky(t, tt = 0) {
  const [a, b] = SKY[t] || SKY.day; const gr = g.createLinearGradient(0, 0, 0, 78); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, W, 80);
  if (t === 'night') { for (let i = 0; i < 46; i++) { const tw = Math.sin(tt * 2 + i) > .7; px(i % 7 ? (tw ? '#ffffff' : '#c9d6f0') : '#fff6d0', Math.floor(rnd2(i) * W), Math.floor(rnd2(i, 2) * 52)); } px('#f4ecdd', 150, 12, 6, 6); px('#fff9e8', 151, 12, 4, 2); px(SKY.night[0], 153, 11, 4, 5); g.fillStyle = 'rgba(240,236,221,.07)'; g.beginPath(); g.arc(153, 15, 12, 0, 7); g.fill(); }
  if (t === 'day') { g.fillStyle = 'rgba(255,243,196,.25)'; g.beginPath(); g.arc(30, 14, 12, 0, 7); g.fill(); px('#fff3c4', 26, 10, 8, 8); px('#ffffff', 27, 11, 3, 2); }
  if (t === 'dusk') { g.fillStyle = 'rgba(247,194,122,.3)'; g.beginPath(); g.arc(150, 50, 18, 0, 7); g.fill(); px('#f7c27a', 145, 45, 10, 10); px('#ffe0a0', 147, 46, 6, 3); }
  if (t !== 'storm' && t !== 'dark') clouds(t, tt);
}
function clouds(t, tt) { const c = t === 'night' ? 'rgba(60,80,120,.45)' : t === 'dusk' ? 'rgba(250,200,170,.55)' : 'rgba(255,255,255,.75)'; for (let i = 0; i < 3; i++) { const x = ((rnd2(i, 5) * W + tt * (2 + i)) % (W + 50)) - 30, y = 14 + i * 11; px(c, x, y, 26, 4); px(c, x + 5, y - 3, 14, 3); px(c, x + 18, y - 1, 10, 3); } }
function hills(c, y, amp, seed) { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 3) g.lineTo(x, y + Math.round(Math.sin(x * .05 + seed) * amp + Math.sin(x * .13 + seed * 2) * amp * .4)); g.lineTo(W, H); g.fill(); }
function grain(c, y0, y1, n, seed, w = 3) { for (let i = 0; i < n; i++) px(c, Math.floor(rnd2(i, seed) * W), y0 + Math.floor(rnd2(i, seed + 1) * (y1 - y0)), w, 1); }
function cypress(x, y, h) { px('#2e4a2a', x - 2, y - h, 5, h); px('#3f6236', x - 1, y - h + 1, 2, h - 3); px('#24391f', x - 3, y - h + 5, 1, h - 8); px('#24391f', x + 3, y - h + 6, 1, h - 9); px('#5a3a22', x, y - 2, 1, 2); }
function olive(x, y) { px('#5a4430', x, y - 9, 2, 9); px('#5a4430', x - 2, y - 11, 2, 3); g.fillStyle = '#6f8a52'; g.beginPath(); g.ellipse(x + 1, y - 14, 9, 5, 0, 0, 7); g.fill(); px('#8aa66a', x - 4, y - 18, 6, 2); px('#55703e', x - 6, y - 12, 14, 2); }
function palm(x, y) { for (let i = 0; i < 18; i++) px('#7a5a3a', x + Math.round(i * .15), y - i, 2, 1); const tx = x + 3, ty = y - 18; for (const [dx, dy] of [[-8, 2], [8, 2], [-6, -3], [6, -3], [0, -5], [-10, 5], [10, 5]]) { for (let k = 0; k < 5; k++) px(k % 2 ? '#4f7a32' : '#3f6a28', tx + Math.round(dx * k / 5), ty + Math.round(dy * k / 5 + k * k * .15), 2, 1); } }
function house(x, y, w, h, c, o = {}) {
  px(shade(c, .8), x + w, y - h + 2, 2, h - 2); px(c, x, y - h, w, h); for (let i = 0; i < w * h / 18; i++) px(shade(c, .92), x + Math.floor(rnd2(i, x) * w), y - h + Math.floor(rnd2(i, x + 1) * h), 2, 1);
  px(shade(c, 1.12), x - 1, y - h - 2, w + 2, 2); px(shade(c, .75), x - 1, y - h, w + 2, 1);
  const dx = x + Math.floor(w / 2) - 2; px('#4a3424', dx, y - 8, 5, 8); px('#5e4430', dx, y - 9, 5, 1); px('#2a1a10', dx + 1, y - 7, 3, 7);
  if (h > 14) { px('#2a2420', x + 3, y - h + 5, 3, 3); if (w > 16) px('#2a2420', x + w - 6, y - h + 5, 3, 3); px(shade(c, 1.15), x + 2, y - h + 8, 5, 1); }
  if (o.awn) { for (let i = 0; i < w - 2; i += 2) px(i % 4 ? '#f4ecdd' : o.awn, x + 1 + i, y - 12, 2, 3); px(shade(o.awn, .7), x + 1, y - 9, w - 2, 1); }
  if (o.pot) { px('#a85a3a', x - 3, y - 4, 4, 4); px('#4f7a32', x - 3, y - 7, 4, 3); }
}
function column(x, y, h) { px('#ece4d0', x, y - h, 4, h); px('#cfc5ae', x + 3, y - h, 1, h); px('#ffffff', x, y - h, 1, h); px('#f4ecdd', x - 1, y - h - 2, 6, 2); px('#d8ccb4', x - 1, y - h - 3, 6, 1); px('#f4ecdd', x - 1, y - 1, 6, 1); }
function crowd(n, y, seed, cols, tt = 0) { for (let i = 0; i < n; i++) { const x = Math.floor(rnd2(i, seed) * (W - 8)) + 4, yy = y + Math.floor(rnd2(i, seed + 3) * 4) * 3; const c = cols[i % cols.length], up = Math.sin(tt * 5 + i) > .6; px(c, x - 2, yy - 6, 5, 6); px(['#c98f63', '#e2b48c', '#8a5a3a'][i % 3], x - 1, yy - 9, 3, 3); px(['#2a1a10', '#5a3a22', '#d8ccb0'][i % 3], x - 1, yy - 10, 3, 1); if (up) { px(c, x - 3, yy - 11, 1, 4); px(c, x + 3, yy - 11, 1, 4); } } }
function sea(y, t, c1 = '#2c5f7e', c2 = '#4a88a6', tt = 0) { const gr = g.createLinearGradient(0, y, 0, H); gr.addColorStop(0, shade(c1, 1.15)); gr.addColorStop(1, shade(c1, .8)); g.fillStyle = gr; g.fillRect(0, y, W, H - y); px(shade(c1, 1.35), 0, y, W, 1); for (let i = 0; i < 34; i++) { const x = (Math.floor(rnd2(i, 9) * W) + Math.floor(tt * 6 * (1 + i % 2))) % W, yy = y + 2 + Math.floor(rnd2(i, 4) * (H - y - 2)); px(c2, x, yy, 4 + (yy - y) / 6, 1); } }
function amphora(x, y) { px('#a85a3a', x - 2, y - 7, 4, 6); px('#c46a44', x - 1, y - 7, 1, 5); px('#7a3a22', x - 1, y - 9, 2, 2); px('#7a3a22', x - 1, y - 1, 2, 1); }
function crate(x, y) { px('#7a5232', x, y - 8, 10, 8); px('#9a6a42', x, y - 8, 10, 1); px('#5a3a22', x, y - 4, 10, 1); px('#5a3a22', x + 4, y - 8, 1, 8); }
function lampGlow(x, y, r, a = .14) { const fl = 1 + Math.sin(performance.now() / 110 + x) * .06; const gr = g.createRadialGradient(x, y, 1, x, y, r * fl); gr.addColorStop(0, `rgba(255,210,130,${a * 2})`); gr.addColorStop(1, 'rgba(255,210,130,0)'); g.fillStyle = gr; g.fillRect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4); }
function wallTex(c, y0, y1) { px(c, 0, y0, W, y1 - y0); for (let i = 0; i < 120; i++) px(shade(c, rnd2(i, 7) > .5 ? 1.07 : .93), Math.floor(rnd2(i, 3) * W), y0 + Math.floor(rnd2(i, 4) * (y1 - y0)), 3, 2); }
function floorBoards(y) { px('#5a4028', 0, y, W, H - y); for (let x = 0; x < W; x += 12) px('#4a3420', x, y, 1, H - y); px('#6e5034', 0, y, W, 1); for (let i = 0; i < 30; i++) px('#634830', Math.floor(rnd2(i, 11) * W), y + 2 + Math.floor(rnd2(i, 12) * (H - y - 2)), 4, 1); }
function rug(x, y, w) { px('#8a3a2a', x, y, w, 6); px('#c9a14e', x + 1, y + 1, w - 2, 1); px('#c9a14e', x + 1, y + 4, w - 2, 1); for (let i = 3; i < w - 3; i += 4) px('#3f5f7a', x + i, y + 2, 2, 2); }
const BG = {
  road(t, tt) {
    sky(t, tt); hills('#9aa6b4', 54, 5, 4); hills('#b59a72', 60, 6, 1); hills('#c9ae80', 69, 4, 3);
    olive(30, 72); olive(150, 70); cypress(170, 74, 18); cypress(176, 74, 14);
    px('#d6bd8e', 0, 76, W, 32); grain('#c8ad7e', 78, 108, 70, 2, 3); grain('#e2cda2', 78, 108, 40, 5, 2);
    g.fillStyle = '#e6d3ac'; g.beginPath(); g.moveTo(84, 76); g.lineTo(108, 76); g.lineTo(148, H); g.lineTo(44, H); g.fill();
    px('#d2bd92', 90, 84, 1, 8); px('#d2bd92', 102, 84, 1, 8); grain('#cdb68a', 80, 108, 20, 8, 2);
    for (const [x, y] of [[20, 86], [168, 90], [140, 80], [34, 100], [176, 104]]) { px('#6f7a3a', x, y - 3, 6, 3); px('#556030', x + 1, y - 5, 4, 2); px('#8a9a4a', x + 2, y - 4, 2, 1); }
    px('#a89a80', 120, 80, 4, 6); px('#c9bca0', 120, 80, 4, 1);
    for (let i = 0; i < 3; i++) { const bx = (tt * 9 + i * 40) % (W + 20) - 10, by = 26 + i * 5 + Math.round(Math.sin(tt * 3 + i)); px('#3a3a3a', bx, by, 1, 1); px('#3a3a3a', bx - 1 - (Math.floor(tt * 6 + i) % 2), by - 1, 1, 1); px('#3a3a3a', bx + 1 + (Math.floor(tt * 6 + i) % 2), by - 1, 1, 1); }
  },
  city(t, tt) {
    sky(t, tt); px('#a8926c', 0, 38, W, 6); for (let x = 0; x < W; x += 10) px('#a8926c', x, 34, 6, 4); px('#9a845e', 60, 22, 14, 22); for (let x = 60; x < 74; x += 4) px('#9a845e', x, 19, 3, 3); px('#2a2420', 65, 28, 3, 4);
    px('#bba57e', 0, 44, W, 36);
    house(4, 78, 30, 24, '#d8c6a2', { pot: 1 }); house(38, 78, 22, 18, '#c9b28a', { awn: '#a8423a' }); palm(70, 78); house(122, 78, 26, 22, '#d2bc94', { awn: '#3f6f8a' }); house(152, 78, 30, 26, '#c4ac82', { pot: 1 });
    px('#6a5236', 82, 50, 30, 30); g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(97, 62, 8, Math.PI, 0); g.fill(); px('#3a2a1a', 89, 62, 16, 18); px('#8a6e4a', 82, 48, 30, 3);
    px('#5a3a22', 34, 58, 1, 8); px('#f4ecdd', 30, 60, 4, 3); px('#a8423a', 26, 60, 3, 4);
    px('#d8c8a6', 0, 78, W, 30); for (let y = 80; y < H; y += 5) for (let x = (y / 5 % 2) * 4; x < W; x += 8) px('#cbb994', x, y, 7, 4); px('#e6d8ba', 0, 78, W, 1);
    amphora(118, 84); amphora(122, 85); crate(10, 86);
  },
  room(t) {
    wallTex('#6a5440', 0, 80); px('#4a3828', 0, 0, W, 4); for (let x = 8; x < W; x += 30) px('#3a2a1c', x, 0, 4, 8);
    const win = t === 'night' ? '#14244a' : '#a8d0e6'; px('#3a2a1c', 138, 18, 30, 26); px(win, 141, 21, 24, 20); px('#3a2a1c', 152, 21, 2, 20); px('#3a2a1c', 141, 30, 24, 2);
    if (t === 'night') { px('#f4ecdd', 158, 24, 3, 3); g.fillStyle = 'rgba(160,190,240,.08)'; } else g.fillStyle = 'rgba(255,240,200,.16)';
    g.beginPath(); g.moveTo(141, 41); g.lineTo(165, 41); g.lineTo(150, 96); g.lineTo(118, 96); g.fill();
    px('#5a4028', 10, 40, 40, 2); amphora(16, 40); amphora(26, 40); px('#c9b58f', 36, 36, 8, 4); px('#8a7a5c', 37, 37, 6, 1);
    floorBoards(80); rug(70, 88, 50);
    px('#7a5a3a', 30, 70, 40, 4); px('#5a4028', 34, 74, 3, 8); px('#5a4028', 63, 74, 3, 8); px('#e0b06a', 40, 67, 8, 3); px('#b4553a', 54, 66, 4, 4);
    px('#8a6a4a', 48, 66, 6, 4); px(Math.sin(performance.now() / 120) > 0 ? '#f7d27a' : '#f0b64a', 50, 62, 2, 4); lampGlow(51, 60, 32, .12);
  },
  prison(t, tt) {
    px('#121419', 0, 0, W, H); for (let y = 0; y < 86; y += 7) for (let x = (y / 7) % 2 * 9; x < W; x += 18) { px('#22252e', x, y, 16, 6); px('#2a2e38', x, y, 16, 1); if (rnd2(x, y) > .8) px('#2f3a2a', x + 3, y + 4, 5, 2); }
    px('#3a3e48', 60, 8, 14, 10); for (let x = 62; x < 74; x += 3) px('#121419', x, 10, 1, 7); g.fillStyle = 'rgba(170,190,230,.08)'; g.beginPath(); g.moveTo(60, 18); g.lineTo(74, 18); g.lineTo(96, 96); g.lineTo(50, 96); g.fill();
    px('#1a1c22', 0, 86, W, 22); grain('#4a4430', 88, 108, 60, 3, 4); grain('#5a5236', 90, 108, 30, 6, 3);
    for (let x = 120; x < 176; x += 7) { px('#3a3e48', x, 18, 2, 68); px('#5a5e68', x, 18, 1, 68); } px('#3a3e48', 118, 18, 60, 3); px('#4a4e58', 118, 50, 60, 2);
    for (let i = 0; i < 6; i++) px('#5a5e68', 100 + (i % 2), 40 + i * 3, 2, 2); px('#4a4e58', 98, 58, 6, 3);
    const fl = .6 + Math.sin(tt * 9) * .1; lampGlow(30, 30, 40, .12 * fl); px('#6a4a2a', 28, 30, 3, 8); px(Math.sin(tt * 11) > 0 ? '#f7a24a' : '#f7d27a', 27, 25, 5, 5); px('#fff1b0', 28, 26, 2, 2);
  },
  agora(t, tt) {
    sky(t, tt); hills('#a89a80', 46, 4, 2); px('#b8a888', 128, 26, 50, 22); px('#ece4d0', 136, 18, 34, 8); for (let x = 138; x < 170; x += 5) px('#d8ccb4', x, 26, 2, 6); g.fillStyle = '#ece4d0'; g.beginPath(); g.moveTo(134, 18); g.lineTo(153, 12); g.lineTo(172, 18); g.fill();
    px('#c2b496', 0, 58, W, 22); px('#d2c6a8', 0, 52, 112, 8); px('#bfb090', 0, 59, 112, 1);
    for (let x = 6; x < 106; x += 14) column(x, 52, 24);
    g.fillStyle = '#ece4d0'; g.beginPath(); g.moveTo(0, 26); g.lineTo(56, 12); g.lineTo(112, 26); g.fill(); g.fillStyle = '#d8ccb4'; g.beginPath(); g.moveTo(14, 25); g.lineTo(56, 15); g.lineTo(98, 25); g.fill(); px('#c9bfa8', 0, 26, 112, 3); px('#a8423a', 40, 20, 32, 2);
    px('#d8ccb0', 0, 78, W, 30); for (let y = 80; y < H; y += 6) for (let x = (y / 6 % 2) * 6; x < W; x += 12) px('#cbbfa2', x, y, 11, 5); px('#c9bc9c', 0, 77, W, 2);
    for (const [x, h] of [[124, 18], [184, 16]]) { px('#9a9a9a', x - 4, 78 - 6, 8, 6); px('#e8e0cc', x - 2, 78 - 6 - h, 4, h); px('#e8e0cc', x - 1, 78 - 9 - h, 2, 3); }
    olive(168, 78);
  },
  workshop(t) {
    BG.room.call(this, 'day'); px('#2a2018', 88, 0, 2, 52); px('#2a2018', 88, 4, 92, 2);
    for (let i = 0; i < 4; i++) { const c = ['#3a3430', '#5a4a3a', '#2e2a26', '#6a5a46'][i], hh = 36 + (i % 2) * 8; px(c, 94 + i * 21, 6, 18, hh); px(shade(c, 1.3), 94 + i * 21, 6, 18, 2); for (let y = 10; y < 6 + hh; y += 6) px(shade(c, .8), 94 + i * 21, y, 18, 1); px(shade(c, .6), 94 + i * 21 + 17, 6, 1, hh); }
    px('#8a6a4a', 96, 72, 72, 5); px('#6a4a2a', 98, 77, 3, 8); px('#6a4a2a', 162, 77, 3, 8); px('#3a3430', 104, 68, 26, 4); px('#e2b65c', 110, 69, 10, 1);
    for (let i = 0; i < 3; i++) { px(['#3a3430', '#6a5a46', '#2e2a26'][i], 172 + i * 2, 84 - i * 5, 14, 5); }
  },
  theatre(t, tt) {
    sky(t, tt); for (let r = 0; r < 6; r++) { const c = r % 2 ? '#cbbd9e' : '#bfb08f'; g.fillStyle = c; g.beginPath(); g.ellipse(96, 100 + r * 2, 140 - r * 10, 76 - r * 9, 0, Math.PI, 0); g.fill(); g.fillStyle = shade(c, .85); g.fillRect(0, 24 + r * 9, W, 1); }
    crowd(46, 30, 1, ['#8a3a2a', '#3f6f8a', '#6a8a4a', '#8a7a5a', '#5a4a6a', '#a87a3a'], tt); crowd(36, 46, 4, ['#8a3a2a', '#3f6f8a', '#6a8a4a', '#8a7a5a', '#c9a14e'], tt); crowd(24, 60, 7, ['#5a4a6a', '#8a3a2a', '#3f6f8a'], tt);
    px('#d8ccb0', 0, 78, W, 30); px('#c2b496', 0, 76, W, 3); for (let x = 4; x < W; x += 24) px('#cbbfa2', x, 82, 20, 1);
    for (const x of [10, 176]) { px('#5a3a22', x, 40, 1, 38); px('#a8423a', x + 1, 40, 6, 10); px('#e2b65c', x + 1, 44, 6, 1); }
  },
  upper(t) { BG.room.call(this, 'night'); for (const x of [20, 80, 110, 176]) { px('#8a6a4a', x, 50, 4, 3); px(Math.sin(performance.now() / 150 + x) > 0 ? '#f7d27a' : '#f0b64a', x + 1, 47, 2, 3); lampGlow(x + 2, 47, 18, .1); } px('#0b1530', 141, 21, 24, 20); for (let i = 0; i < 8; i++) px('#c9d6f0', 142 + Math.floor(rnd2(i, 21) * 22), 22 + Math.floor(rnd2(i, 22) * 18)); px('#6a5a46', 138, 41, 30, 3); },
  harbor(t, tt) {
    sky(t, tt); hills('#8a9aa8', 52, 3, 5); sea(56, t, '#2c5f7e', '#5a98b6', tt);
    g.fillStyle = 'rgba(255,230,180,.25)'; for (let i = 0; i < 6; i++) g.fillRect(140 + Math.sin(tt * 2 + i) * 3, 58 + i * 3, 12 - i, 1);
    px('#7a6a4a', 0, 74, 92, 34); for (let x = 0; x < 92; x += 6) px(x % 12 ? '#8a7a5a' : '#6e5e40', x, 74, 5, 34); px('#5a4a30', 0, 74, 92, 2); for (let x = 4; x < 92; x += 16) { px('#4a3a24', x, 70, 3, 38); px('#6a5a3a', x, 70, 3, 1); }
    crate(20, 84); crate(30, 84); amphora(46, 84); amphora(50, 85); px('#c9b58f', 58, 80, 8, 4);
    const bx = 112, by = 70 + Math.round(Math.sin(tt * 1.5)); px('#4a2e1a', bx, by, 64, 8); px('#6e4428', bx + 2, by - 2, 60, 3); for (let x = bx + 4; x < bx + 60; x += 6) px('#3a2414', x, by + 2, 1, 5); px('#2a1a10', bx - 4, by - 6, 6, 4);
    px('#3a2a1a', bx + 30, by - 46, 2, 46); px('#3a2a1a', bx + 14, by - 40, 34, 1); px('#efe6d2', bx + 14, by - 39, 34, 28); px('#a8423a', bx + 14, by - 26, 34, 3); px('#d8ccb4', bx + 14, by - 12, 34, 1);
    for (let i = 0; i < 2; i++) { const gx = (tt * 12 + i * 70) % (W + 20) - 10, gy = 20 + i * 8 + Math.round(Math.sin(tt * 4 + i) * 2); px('#f4ecdd', gx - 2, gy, 2, 1); px('#f4ecdd', gx + 1, gy, 2, 1); px('#f4ecdd', gx, gy + 1, 1, 1); }
  },
  storm(t, tt) {
    sky('storm'); for (let i = 0; i < 6; i++) { px(i % 2 ? '#202a34' : '#28323e', ((i * 40 + tt * 10) % (W + 60)) - 40, 4 + i * 5, 60, 8); }
    const roll = Math.sin(tt * 1.3) * 3; for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#1e3a4a' : '#24485a'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 6) g.lineTo(x, 40 + i * 9 + Math.sin(x * .06 + tt * 2 + i) * 5 + roll); g.lineTo(W, H); g.fill(); for (let x = 0; x < W; x += 18) px('rgba(220,235,240,.5)', x + ((tt * 20 + i * 7) % 18), 40 + i * 9 + Math.round(Math.sin(x * .06 + tt * 2 + i) * 5 + roll) - 1, 5, 1); }
    px('#4a2e1a', 0, 82 + roll, W, 26); px('#5e3a22', 0, 82 + roll, W, 2); for (let x = 0; x < W; x += 16) px('#3a2414', x, 84 + roll, 1, 24); px('#6e4428', 0, 74 + roll, W, 2); for (let x = 4; x < W; x += 20) px('#5e3a22', x, 74 + roll, 2, 8);
    px('#2a1a10', 150, 6, 3, 76); const fl = Math.sin(tt * 6) * 4; g.fillStyle = '#c9bfa8'; g.beginPath(); g.moveTo(153, 10); g.lineTo(178 + fl, 18); g.lineTo(170 + fl, 34); g.lineTo(153, 30); g.fill();
    if (Math.sin(tt * 3.7) > .985) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, 0, W, H); px('#ffffff', 40, 0, 2, 10); px('#ffffff', 42, 10, 2, 8); px('#ffffff', 40, 18, 2, 10); }
  },
  beach(t, tt) {
    sky(t, tt); sea(52, t, '#1e3a4a', '#3c6478', tt); for (let i = 0; i < 4; i++) px('rgba(230,240,245,.5)', ((tt * 14 + i * 50) % (W + 30)) - 20, 68 + i % 2, 22, 1);
    px('#7a6a52', 0, 70, W, 38); grain('#8a7a5e', 72, 108, 60, 13, 3); px('#9a8a6e', 0, 70, W, 2);
    for (const [x, w] of [[8, 14], [58, 10], [168, 16]]) { px('#3a3428', x, 62, w, 10); px('#4a4436', x + 2, 62, w - 4, 2); }
    px('#6a5038', 120, 92, 20, 2); px('#5a4028', 124, 94, 14, 2);
    const fx2 = 96, fy = 86; lampGlow(fx2, fy - 6, 40, .14); px('#4a3020', fx2 - 8, fy, 16, 3); px('#3a2418', fx2 - 6, fy - 2, 2, 3); px('#3a2418', fx2 + 4, fy - 2, 2, 3); const f1 = Math.sin(tt * 14) > 0; px('#f7a24a', fx2 - 4, fy - 6, 8, 6); px(f1 ? '#f7d27a' : '#fff1b0', fx2 - 2, fy - 9, 4, 4); px('#fff6d0', fx2 - 1, fy - 7, 2, 2);
    for (let i = 0; i < 4; i++) { const sy = fy - 12 - ((tt * 20 + i * 7) % 24); px('#f7d27a', fx2 + Math.round(Math.sin(tt * 3 + i) * 4), sy, 1, 1); }
  },
  rome(t, tt) {
    sky(t, tt); for (let x = -10; x < W; x += 16) { px('#b8a888', x, 30, 14, 4); g.fillStyle = '#b8a888'; g.fillRect(x, 34, 3, 12); g.fillRect(x + 11, 34, 3, 12); }
    px('#c8b898', 0, 44, W, 36);
    for (let x = 0; x < W; x += 34) { const h = 30 + (x % 3) * 4; px('#d2bc94', x, 80 - h, 30, h); px('#a8423a', x - 1, 78 - h, 32, 3); for (let fy = 80 - h + 6; fy < 68; fy += 8) for (let fx3 = x + 4; fx3 < x + 28; fx3 += 8) px('#3a2a1a', fx3, fy, 3, 4); g.fillStyle = '#6a5a42'; g.beginPath(); g.arc(x + 15, 70, 6, Math.PI, 0); g.fill(); px('#6a5a42', x + 9, 70, 12, 10); }
    cypress(70, 80, 20); cypress(172, 80, 16);
    px('#d8ccb0', 0, 78, W, 30); for (let y = 80; y < H; y += 5) for (let x = (y / 5 % 2) * 5; x < W; x += 10) px('#c9bc9c', x, y, 9, 4);
    px('#9a9a9a', 120, 80, 18, 6); px('#4a88a6', 122, 81, 14, 3); px('#c9c9c9', 128, 72, 2, 8); px('#8ac0d6', 129, 72 + Math.floor(tt * 8) % 6, 1, 2);
  },
  jail2(t) { BG.room.call(this, t); for (let x = 130; x < 178; x += 6) { px('#3a3e48', x, 14, 2, 66); px('#5a5e68', x, 14, 1, 66); } px('#3a3e48', 128, 14, 50, 3); px('#4a4e58', 100, 60, 2, 20); for (let i = 0; i < 5; i++) px('#5a5e68', 101, 62 + i * 3, 2, 2); }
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
function advance() { if (!typing) return; if (!typing.done) { finish(); return; } if (performance.now() - guardT < 120) return; typing = null; hint.textContent = ''; sfx.tap(); const r = waitRes; waitRes = null; if (r) r(); }
setInterval(() => { if (typing && !typing.done) { typing.i += 3; txt.textContent = typing.full.slice(0, typing.i); if (typing.i >= typing.full.length) finish(); } }, 33);
$('dlg').addEventListener('click', (e) => { if (e.target.closest('button') || (WK && !WK.busy)) return; advance(); });
sc.addEventListener('click', (e) => { if (WK) { walkTap(e); return; } advance(); });
document.addEventListener('keydown', (e) => { if (WK && !WK.busy) return; if ((e.key === 'Enter' || e.key === ' ') && !$('ovl').classList.contains('show') && !chs.children.length) { e.preventDefault(); advance(); } });
document.addEventListener('click', (e) => { if (performance.now() - guardT < 250 && e.target.closest && e.target.closest('#chs button, #box button')) { e.stopPropagation(); e.preventDefault(); } }, true);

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
    if (!p.done && p.need !== false) { const by = 58 + Math.round(Math.sin(tt * 4 + p.x) * 1.5) + (p.obj ? 8 : 0); px('#1f2a30', p.x - 3, by - 1, 7, 9); px('#ffe2a8', p.x - 2, by, 5, 7); px('#1f2a30', p.x, by + 1, 1, 3); px('#1f2a30', p.x, by + 5, 1, 1); }
    else if (near) { px('#1f2a30', p.x - 4, 62, 9, 5); px('#f4ecdd', p.x - 3, 63, 7, 3); }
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
window.__story = { scene: (s) => setScene(s), advance, get typing() { return typing; }, S, C, get walk() { return WK; }, talk: (p) => talkTo(p), exit: () => { if (WK) { WK.people.forEach((p) => p.done = true); WK.me.x = WK.w - 8; } } };
$('snd').onclick = (e) => { e.stopPropagation(); sndOn = !sndOn; put(SND_K, sndOn ? 1 : 0); sndBtn(); if (sndOn) { ambKind = ''; ambFor(cur.bg); } else ambStop(); };
sndBtn();
const wake = () => { const a = ac(); if (a && a.state === 'suspended') a.resume(); if (sndOn && !AMB) { ambKind = ''; ambFor(cur.bg); } };
document.addEventListener('pointerdown', wake); document.addEventListener('keydown', wake);
document.addEventListener('visibilitychange', () => { const a = AC; if (!a) return; if (document.hidden) a.suspend(); else a.resume(); });
draw(); run();
})();
