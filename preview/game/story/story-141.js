/* 바오로의 길 — 이야기 장 엔진 (장면 + 대사 + 선택 + 말씀 카드 + 작은 놀이) */
(() => {
const $ = (id) => document.getElementById(id);
const Q = new URLSearchParams(location.search), ID = Q.get('id') || Object.keys(STORY)[0], EMBED = Q.get('embed') === '1';
const C = STORY[ID]; if (!C) { document.body.textContent = '이야기를 찾을 수 없어요.'; return; } try { if (window.paulMiniInsert) window.paulMiniInsert(C, ID); } catch (e) {}
const MK = 'paul-lystra-rpg-v1-meta', SK = 'paul-story-' + ID;
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
/* 저장이 막힌 브라우저(사생활 보호 모드·일부 앱 안 브라우저·저장 공간 가득): 한 번만 아래에 알림 */
const noSave = () => { try { if (window.top.__paulNoSave) return; window.top.__paulNoSave = 1; } catch (e) { if (window.__paulNoSave) return; window.__paulNoSave = 1; }
  const show = () => { const t = document.createElement('div'); t.className = 'nosave'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite');
    t.style.cssText = 'position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:min(92vw,420px);box-sizing:border-box;z-index:99999;background:#2a1d0c;color:#ffe2a8;border:1px solid #c9a35a;border-radius:12px;padding:11px 14px;font-size:14px;line-height:1.5;word-break:keep-all;box-shadow:0 6px 22px rgba(0,0,0,.55);cursor:pointer';
    t.textContent = '⚠ 이 브라우저에서는 기록이 저장되지 않아요. 시크릿(사생활 보호) 모드나 앱 안 브라우저라면 크롬·사파리로 열어 주세요. (누르면 닫힘)';
    const off = () => { try { t.remove(); } catch (e) {} }; t.onclick = off; setTimeout(off, 9000); document.body.appendChild(t); };
  if (document.body) show(); else addEventListener('DOMContentLoaded', show); };
try { localStorage.setItem('paul-probe', '1'); localStorage.removeItem('paul-probe'); } catch (e) { noSave(); }
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { noSave(); } };
if (Q.get('new') === '1') { try { localStorage.removeItem(SK); } catch (e) {} }
const M = get(MK, {}); const ME = M.me || { name: '동행자', g: 'm', skin: '#c98f63', hc: '#3a2a1a', robe: '#3f6f8a', beard: false };
const myName = () => ME.name || '동행자';
const fill = (s) => s.replace(/\{n\}/g, myName());
let S = get(SK, null); if (!S || S.v !== C.v) S = { v: C.v, i: 0, sc: 0, ch: {} };
const goalsOf = (seq) => { const days = [], talks = []; for (const x of (seq || [])) { if (!x || typeof x !== 'object') continue; if (x.day) days.push(x.day); if (x.talk && x.talk.key && !/^arm_/.test(x.talk.key)) talks.push(x.talk.key); } return { days, talks, tn: Math.ceil(talks.length / 2) }; }; const GOALS = goalsOf(C.seq);
const goalUp = () => { const b = document.getElementById('goal'); if (!b || (!GOALS.days.length && !GOALS.talks.length) || Q.get('try')) return; const ch = S.ch || {}; const dOk = GOALS.days.filter((d) => (+ch[d.key || 'hearts'] || 0) >= d.need).length, tw = Math.min(GOALS.tn, GOALS.talks.filter((k) => ch[k]).length);
  const tot = GOALS.days.length + GOALS.tn, got = dOk + tw; b.hidden = false; b.classList.toggle('ok', got >= tot); b.innerHTML = `금 <span class="gx">${'◆'.repeat(got)}${'◇'.repeat(Math.max(0, tot - got))}</span>`; if (typeof fitCite === 'function') fitCite();
  b.setAttribute('aria-label', got >= tot ? '금 배지 조건을 모두 채웠어요. 눌러서 보기' : `금 배지 조건 ${tot}개 중 ${got}개 채움. 눌러서 보기`);
  const showTip = (first) => { const old = document.querySelector('.goaltip'); if (old) { old.remove(); return; } const tip = document.createElement('div'); tip.className = 'goaltip'; tip.setAttribute('role', 'status'); tip.onclick = () => tip.remove(); tip.innerHTML = (first ? '<span class="gfirst">위의 <b>금</b> 단추를 누르면 언제든 다시 볼 수 있어요</span>' : '') + (got >= tot ? '<b>금 배지 조건을 모두 채웠어요!</b><br>' : '<b>이 장에서 금 배지를 받으려면</b><br>') + GOALS.days.map((d) => `${(+ch[d.key || 'hearts'] || 0) >= d.need ? '◆' : '◇'} ${d.title}: ${d.goal}`).join('<br>') + (GOALS.tn ? `<br>${tw >= GOALS.tn ? '◆' : '◇'} 말씀 카드 대화 ${GOALS.tn}번 성공 (지금 ${tw}번)` : ''); document.body.appendChild(tip); setTimeout(() => tip.remove(), first ? 8000 : 5000); };
  b.onclick = () => showTip(false);
  try { if (!localStorage.getItem('paul-goal-hint') && nSave >= 2 && got < tot) { localStorage.setItem('paul-goal-hint', '1'); let n = 0; const iv = setInterval(() => { if (++n > 90) return clearInterval(iv); if (n > 1 && !document.querySelector('#ovl.show') && !document.querySelector('.goaltip')) { clearInterval(iv); showTip(true); } }, 500); } } catch (e) {} };
let nSave = 0; const save = () => { put(SK, S); nSave++; goalUp(); };
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

$('ttl').textContent = C.title;
function fitCite() { const c = $('cite'); if (!c) return; const f = C.cite || '', a = f.split(';')[0].trim(), m = a.match(/^(.*?)(\d+)[,:][\d.]+[-–](\d+)[,:]/) || a.match(/^(.*?)(\d+)[,:]/); const opts = [f, a, m ? m[1] + m[2] + (m[3] ? '-' + m[3] : '') + '장' : a, '']; c.title = f; for (const o of opts) { c.textContent = o ? ' · ' + o : ''; if (c.scrollWidth <= c.clientWidth + 1) break; } }
fitCite(); addEventListener('resize', fitCite); if (document.fonts) { document.fonts.ready.then(fitCite); document.fonts.addEventListener('loadingdone', fitCite); }
const WQ = (Q.get('w') || '').split('|'); const WORRY = WQ.length === 2 ? { who: WQ[0], sum: WQ[1] } : null;
if (WORRY) { const w = $('worry'); w.hidden = false; w.textContent = `${WORRY.who}의 고민 · ${WORRY.sum}`; }
if (EMBED) { const x = $('exit'); x.hidden = false; fitCite(); x.onclick = () => parent.postMessage({ paul: 'home', ep: ID }, '*'); }

/* ---------- 소리 ---------- */
let AC = null; const ac = () => { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } return AC; };
function tone(f, d, type = 'triangle', v = .05, at = 0) { const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; const t = a.currentTime + at; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02); }
const sfx = { tap: () => tone(660, .05, 'square', .02), card: () => { tone(784, .12); tone(1046, .16, 'triangle', .05, .1); tone(1318, .22, 'triangle', .04, .2); }, ok: () => { tone(880, .08); tone(1175, .12, 'triangle', .05, .07); }, no: () => tone(220, .12, 'sawtooth', .03) };


/* ---------- 배경 소리 ---------- */
const SND_K = 'paul-story-sound'; let sndOn = get(SND_K, 'on') !== 'off' && get(SND_K, 1) !== 0, AMB = null, ambKind = '', noiseBuf = null;
const AMB_OF = { road: 'wind', city: 'crowd', agora: 'crowd', rome: 'crowd', theatre: 'mob', room: 'room', upper: 'room', jail2: 'room', workshop: 'work', prison: 'cell', harbor: 'sea', storm: 'storm', beach: 'shore' };
function noise() { const a = ac(); if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = noiseBuf.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = (b + .02 * w) / 1.02; d[i] = w * .5 + b * 3; } } const n = a.createBufferSource(); n.buffer = noiseBuf; n.loop = true; return n; }
function ambStop() { if (!AMB) return; const a = ac(), A = AMB; AMB = null; try { A.out.gain.setTargetAtTime(0, a.currentTime, .4); } catch (e) {} setTimeout(() => { A.stop.forEach((f) => { try { f(); } catch (e) {} }); }, 1500); }
function ambStart(kind) {
  if (window.PaulSFX && (kind === 'storm' || kind === 'mob' || kind === 'sea')) return;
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
function sndBtn() { const b = $('snd'); b.textContent = sndOn ? '🔊' : '🔇'; b.setAttribute('aria-label', sndOn ? '소리 끄기' : '소리 켜기'); b.setAttribute('aria-pressed', sndOn ? 'true' : 'false'); }

/* ---------- 그림: 사람 ---------- */
const sc = $('scene'); const RES = 3; sc.width = 160 * RES; sc.height = 100 * RES; let g = sc.getContext('2d'); g.imageSmoothingEnabled = false;
const W = 192, H = 108;
function px(c, x, y, w = 1, h = 1) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255; r = Math.max(0, Math.min(255, r * k)); gg = Math.max(0, Math.min(255, gg * k)); b = Math.max(0, Math.min(255, b * k)); return '#' + ((1 << 24) + (Math.round(r) << 16) + (Math.round(gg) << 8) + Math.round(b)).toString(16).slice(1); }
function specOf(id) { if (id === 'me') return { robe: ME.robe || '#3f6f8a', skin: ME.skin || '#c98f63', hair: ME.hc || '#3a2a1a', beard: ME.g !== 'f' && !!ME.beard, fem: ME.g === 'f', ai: ME.g === 'f' ? 'me_f' : 'me_m' }; return (CAST[id] && CAST[id].sp) || { robe: '#7a6a5a', skin: '#c98f63', hair: '#3a2a1a' }; }
function nameOf(id) { if (id === 'me') return myName(); return (CAST[id] && CAST[id].n) || id; }
let EMO = null;
function emote(x, y) { if (!EMO || RM) return; const k = (performance.now() - EMO.t) / 1000; if (k > 1.6) return; const a = Math.min(1, k * 6) * Math.min(1, (1.6 - k) * 3), yy = Math.round(y - 32 - Math.min(1, k * 5) * 3); g.globalAlpha = a; g.fillStyle = '#140c08'; g.fillRect(x - 4, yy - 1, 9, 9); g.fillStyle = '#f4ecdd'; g.fillRect(x - 3, yy, 7, 7); g.fillRect(x - 1, yy + 7, 2, 2); g.fillStyle = EMO.ch === '!' ? '#c0392b' : '#2a2420';
  if (EMO.ch === '!') { g.fillRect(x, yy + 1, 1, 3); g.fillRect(x, yy + 5, 1, 1); } else if (EMO.ch === '?') { g.fillRect(x - 1, yy + 1, 3, 1); g.fillRect(x + 1, yy + 2, 1, 1); g.fillRect(x, yy + 3, 1, 1); g.fillRect(x, yy + 5, 1, 1); } else { g.fillRect(x - 2, yy + 4, 1, 1); g.fillRect(x, yy + 4, 1, 1); g.fillRect(x + 2, yy + 4, 1, 1); } g.globalAlpha = 1; }
/* 사람 그리기: 도트를 한 번 그려 캐시에 두고, 어두운 외곽선·음영을 입혀 배경 위에서도 또렷하게 */
const PCACHE = new Map();
/* AI 도트 인물 (Retro Diffusion). 장면 3배 해상도에서 1:1로 그림.
   고유 인물은 그대로, 체형 틀(t_*, me_*)은 초록 옷을 인물의 옷 색으로 다시 칠한다. */
/* 촘촘한 인물(128×128, 2026-12-23): 장면에서 크게 그릴 때(PSC 2) 2배로 늘리지 않고 그대로 그린다 */
const AIHD = new Set(['ananias', 'aquila', 'barn', 'crip', 'demet', 'eutych', 'gaius', 'jailer', 'julius', 'luke', 'lydia', 'mark', 'me_f', 'me_m', 'paul', 'peter', 'priest', 'prisc', 'saul', 'silas', 'simeon', 't_beard', 't_boy', 't_cape', 't_cloth', 't_girl', 't_old', 't_soldier', 't_woman', 't_young', 'tim']);
const AIARMS = new Set(['ananias', 'simeon', 'crip', 'paul', 'peter', 'demet', 't_young', 't_beard', 't_cloth']); /* 두 팔을 든 그림이 따로 있는 인물 */
const AISIT = new Set(['paul', 'saul', 'silas', 't_cloth', 't_young', 't_beard', 'aquila', 'me_m', 'me_f', 'julius', 'crip']), AIKNEEL = new Set(['paul', 'me_m', 'me_f', 't_soldier', 't_beard', 't_cloth', 'julius', 'jailer', 't_old', 't_woman']); /* 앉은·무릎 꿇은 그림이 따로 있는 인물 */
/* 의자에 앉은 그림 아래 깔 자리 — [엉덩이 왼쪽 x, 오른쪽 x, 앉는 면 y] (128px 그림 기준, 발바닥 y=125) */
const AISEAT = { paul: [30, 76, 112], saul: [40, 73, 94], silas: [42, 75, 104], t_beard: [36, 64, 107], t_young: [32, 62, 114], crip: [32, 62, 114], julius: [46, 70, 96] };
function seatDraw(g, x0, x1, top, bot, kind) { const w = x1 - x0, h = bot - top; g.save();
  if (kind === 'stone') { g.fillStyle = '#2a2320'; g.fillRect(x0 - 1, top - 1, w + 2, h + 1); g.fillStyle = '#7d7468'; g.fillRect(x0, top, w, h); g.fillStyle = '#9a9184'; g.fillRect(x0, top, w, 2); g.fillStyle = '#5d554b'; g.fillRect(x0, bot - 3, w, 3); g.fillRect(x0 + Math.round(w * .55), top + 4, 2, h - 7); g.fillStyle = '#8a8276'; g.fillRect(x0 + 4, top + 5, 5, 2); }
  else { const lw = 4; g.fillStyle = '#24170c'; g.fillRect(x0 - 1, top - 1, w + 2, 6); g.fillRect(x0 + 2, top + 4, lw + 2, h - 4); g.fillRect(x1 - lw - 4, top + 4, lw + 2, h - 4);
    g.fillStyle = '#7a5232'; g.fillRect(x0, top, w, 4); g.fillStyle = '#a06e44'; g.fillRect(x0, top, w, 1); g.fillStyle = '#5a3a20'; g.fillRect(x0 + 3, top + 4, lw, h - 4); g.fillRect(x1 - lw - 3, top + 4, lw, h - 4); g.fillStyle = '#4a2e18'; g.fillRect(x0 + 3, top + Math.round(h * .6), w - 6, 2); }
  g.restore(); }
const AILIE = new Set(['paul', 'silas', 'saul', 'me_m', 'me_f', 'eutych', 't_young']); /* 누운 그림이 있는 인물 (돌려 눕히면 넘어진 조각상 같아 따로 그림) */
const AIHDW = new Set(['paul', 'me_m', 'me_f', 't_soldier', 't_young', 't_woman', 't_old', 't_beard', 't_cloth', 'barn']); /* 걷는 촘촘한 그림(128×128 8칸, spr/<이름>_walk_hd.png) */
const AISPR = {}; const AIWALK = new Set(['ananias', 'aquila', 'barn', 'crip', 'demet', 'eutych', 'gaius', 'jailer', 'julius', 'luke', 'lydia', 'mark', 'me_f', 'me_m', 'paul', 'peter', 'priest', 'prisc', 'saul', 'silas', 'simeon', 't_beard', 't_boy', 't_cape', 't_cloth', 't_girl', 't_old', 't_soldier', 't_woman', 't_young', 'tim']);
function aiLoad(k) { if (AISPR[k]) return AISPR[k]; const w = new Image(), i = new Image(); const A = AISPR[k] = { w, i, ok: 0, tint: {} }; let n = 0; const done = () => { if (++n < 2) return; if (A.bad) return; A.ok = 1; A.ai = aiAnchor(i, 0, 0, i.naturalWidth, i.naturalHeight); A.aw = A.noWalk ? A.ai : aiAnchor(w, 0, 0, 64, 96); }; w.onload = done; i.onload = done; w.onerror = () => { A.noWalk = 1; done(); }; i.onerror = () => { A.bad = 1; }; if (AIWALK.has(k)) w.src = '../spr/' + k + '_walk.png'; else { A.noWalk = 1; n++; } i.src = '../spr/' + k + '_idle.png'; if (AIHD.has(k)) { const h = new Image(); h.onload = () => { A.ah = aiAnchor(h, 0, 0, h.naturalWidth, h.naturalHeight); A.h = h; }; h.src = '../spr/' + k + '_hd.png'; } if (AIHDW.has(k)) { const hw = new Image(); hw.onload = () => { A.awh = aiAnchor(hw, 0, 0, 128, 128); A.wh = hw; }; hw.src = '../spr/' + k + '_walk_hd.png'; } if (AIARMS.has(k)) { const h2 = new Image(); h2.onload = () => { A.am = aiAnchor(h2, 0, 0, h2.naturalWidth, h2.naturalHeight); A.harm = h2; }; h2.src = '../spr/' + k + '_arms_hd.png'; } for (const [ps, set] of [['sit', AISIT], ['kneel', AIKNEEL], ['lie', AILIE]]) if (set.has(k)) { const h3 = new Image(); h3.onload = () => { A['p_' + ps] = h3; A['a_' + ps] = aiAnchor(h3, 0, 0, h3.naturalWidth, h3.naturalHeight); }; h3.src = '../spr/' + k + '_' + ps + '_hd.png'; } return A; }
function aiAnchor(im, sx, sy, sw, sh) { try { const c = document.createElement('canvas'); c.width = sw; c.height = sh; const q = c.getContext('2d'); q.drawImage(im, sx, sy, sw, sh, 0, 0, sw, sh); const d = q.getImageData(0, 0, sw, sh).data; let x0 = sw, x1 = 0, y0 = sh, y1 = 0; for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (d[(y * sw + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { cx: Math.round((x0 + x1) / 2), fy: y1, top: y0 }; } catch (e) { return { cx: 32, fy: sh - 2, top: 0 }; } }
function aiTint(A, im, hex) { /* 초록 계열 픽셀만 밝기를 유지한 채 hex 색으로 */
  const key = (im === A.w ? 'w' : im === A.wh ? 'W' : im === A.h ? 'h' : im === A.harm ? 'a' : im === A.p_sit ? 's' : im === A.p_kneel ? 'k' : im === A.p_lie ? 'l' : 'i') + hex; if (A.tint[key]) return A.tint[key];
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const q = c.getContext('2d'); q.drawImage(im, 0, 0);
  try { const id = q.getImageData(0, 0, c.width, c.height), d = id.data; const t = parseInt(hex.slice(1), 16), tr = t >> 16, tg = (t >> 8) & 255, tb = t & 255; const tl = (tr * .3 + tg * .59 + tb * .11) || 1;
    for (let k = 0; k < d.length; k += 4) { if (d[k + 3] < 20) continue; const r = d[k], gg = d[k + 1], b = d[k + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b); if (mx - mn < 22 || gg < r + 8 || gg < b) continue; let h = 0; const dd = mx - mn; if (mx === gg) h = 60 * ((b - r) / dd + 2); else if (mx === r) h = 60 * (((gg - b) / dd) % 6); else h = 60 * ((r - gg) / dd + 4); if (h < 0) h += 360; if (h < 65 || h > 175) continue;
      const l = (r * .3 + gg * .59 + b * .11) / 150, f = Math.max(.25, Math.min(1.6, l)) * 150 / tl; d[k] = Math.min(255, tr * f); d[k + 1] = Math.min(255, tg * f); d[k + 2] = Math.min(255, tb * f); }
    q.putImageData(id, 0, 0); } catch (e) {}
  return (A.tint[key] = c); }
let PSC = 1; const INDOOR = new Set(['room', 'upper', 'jail2', 'prison', 'workshop']);
function aiPerson(x, y, sp, pose, dir, step) {
  const A = aiLoad(sp.ai); if (!A.ok) return false;
  const HD = PSC >= 2 && A.h ? 2 : 1;
  let walking = step >= 0 && (pose === 'stand' || !pose || pose === 'back'); const WH = walking && HD > 1 && A.wh; const bobW = walking && !WH && (A.noWalk || HD > 1) ? (step % 2) * HD : 0; if (A.noWalk || (HD > 1 && !WH)) walking = false;
  const ARM = HD > 1 && pose === 'arms' && A.harm, PZ = HD > 1 && (pose === 'sit' || pose === 'kneel' || pose === 'lie') && A['p_' + pose] ? pose : HD > 1 && pose === 'pray' && A.p_kneel ? 'kneel' : null; /* 기도 → 무릎 꿇은 그림 */ let im = WH ? A.wh : walking ? A.w : PZ ? A['p_' + PZ] : ARM ? A.harm : HD > 1 ? A.h : A.i; if (sp.ai.startsWith('t_') || sp.ai.startsWith('me_')) im = aiTint(A, im, sp.robe || '#7a6a5a');
  const an = WH ? A.awh : walking ? A.aw : PZ ? A['a_' + PZ] : ARM ? A.am : HD > 1 ? A.ah : A.ai, f = dir < 0 ? -1 : 1, iw = HD > 1 ? A.h.naturalWidth : A.i.naturalWidth, ih = HD > 1 ? A.h.naturalHeight : A.i.naturalHeight;
  g.fillStyle = 'rgba(0,0,0,.28)'; if (pose !== 'lie') { g.fillRect(x - 5 * PSC, y, 11 * PSC, 1); g.fillRect(x - 4 * PSC, y + 1, 9 * PSC, 1); }
  g.save(); g.translate(x, y + 1 - bobW / HD); g.scale(f * PSC / RES / HD, PSC / RES / HD); g.imageSmoothingEnabled = false;
  const H = an.fy - an.top, rc = sp.robe || '#7a6a5a', skin = sp.skin || '#c98f63';
  if (WH) { const fr = Math.floor(performance.now() / 115) % 8; g.drawImage(im, (fr % 4) * 128, Math.floor(fr / 4) * 128, 128, 128, -an.cx, -an.fy, 128, 128); }
  else if (walking) { const fr = Math.floor(performance.now() / 115) % 8; g.drawImage(im, (fr % 4) * 64, Math.floor(fr / 4) * 96, 64, 96, -an.cx, -an.fy, 64, 96); }
  else if (pose === 'lie' && !PZ) { g.rotate(-Math.PI / 2); g.drawImage(im, 0, 0, iw, ih, -(an.cx - 13 * HD), -Math.round((an.top + an.fy) / 2), iw, ih); g.restore(); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 11 * PSC, y, 22 * PSC, 1); return true; }
  else if (PZ) { const st = PZ === 'sit' && AISEAT[sp.ai]; if (st) seatDraw(g, st[0] - an.cx, st[1] - an.cx, st[2] - an.fy, 126 - an.fy, INDOOR.has(cur.bg) && cur.bg !== 'prison' && cur.bg !== 'jail2' ? 'stool' : 'stone'); g.drawImage(im, 0, 0, iw, ih, -an.cx, -an.fy, iw, ih); }
  else if (pose === 'sit' || pose === 'kneel') { const cut = an.top + Math.round(H * .58), low = an.fy - cut, sq = Math.round(low * .38); g.drawImage(im, 0, 0, iw, cut, -an.cx, -(cut - an.top) - sq - an.top, iw, cut); g.drawImage(im, 0, cut, iw, low + 1, -an.cx, -sq - 1, iw, sq + 1); }
  else { g.drawImage(im, 0, 0, iw, ih, -an.cx, -an.fy, iw, ih); if (HD > 1) g.scale(HD, HD);
    const sh = -H / HD * .68, top = -H / HD; const arm = (x0, y0, x1, y1) => { g.strokeStyle = '#1a120c'; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = rc; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.fillStyle = '#1a120c'; g.fillRect(x1 - 3, y1 - 3, 6, 6); g.fillStyle = skin; g.fillRect(x1 - 2, y1 - 2, 4, 4); };
    if (pose === 'arms' && !ARM) { arm(-6, sh, -10, top - 2); arm(6, sh, 11, top - 3); }
    else if (pose === 'point') arm(4, sh + 2, 20, sh + 4);
    else if (pose === 'bound') { const hy = Math.round(top * .44); /* 손목 높이에 쇠고랑 두 개와 사슬 */ g.fillStyle = '#1a120c'; g.fillRect(-7, hy - 1, 14, 4); g.fillStyle = '#6e6e68'; g.fillRect(-6, hy, 12, 2); g.fillStyle = '#b8b8b0'; for (let i = -5; i < 6; i += 2) g.fillRect(i, hy, 1, 1); g.fillStyle = '#1a120c'; g.fillRect(-9, hy - 2, 4, 5); g.fillRect(5, hy - 2, 4, 5); g.fillStyle = '#9a9a92'; g.fillRect(-8, hy - 1, 2, 3); g.fillRect(6, hy - 1, 2, 3); } }
  g.restore(); return true;
}
function person(x, y, sp, pose = 'stand', dir = 1, bob = 0, step = -1) {
  x = Math.round(x); y = Math.round(y);
  if (sp.ai && g.getTransform().a >= RES - .01 && aiPerson(x, y, sp, pose, dir, step)) return;
  const key = JSON.stringify(sp) + '|' + pose + '|' + dir + '|' + bob + '|' + step;
  let spr = PCACHE.get(key);
  if (!spr) {
    const W0 = 34, H0 = 38, ax = 17, ay = 34;
    const a = document.createElement('canvas'); a.width = W0; a.height = H0; const ac = a.getContext('2d');
    const keep = g; g = ac; try { personRaw(ax, ay, sp, pose, dir, bob, true, step); } finally { g = keep; }
    /* 음영: 몸 오른쪽(빛 반대편)을 살짝 어둡게 */
    ac.globalCompositeOperation = 'source-atop'; ac.fillStyle = 'rgba(20,10,0,.16)'; ac.fillRect(ax + (dir > 0 ? -1 : 1) * 0 + 1, 0, W0, H0); ac.fillStyle = 'rgba(255,240,210,.10)'; ac.fillRect(0, 0, ax - 2, H0); ac.globalCompositeOperation = 'source-over';
    const sil = document.createElement('canvas'); sil.width = W0; sil.height = H0; const sc2 = sil.getContext('2d'); sc2.drawImage(a, 0, 0); sc2.globalCompositeOperation = 'source-in'; sc2.fillStyle = '#140c08'; sc2.fillRect(0, 0, W0, H0);
    const o = document.createElement('canvas'); o.width = W0; o.height = H0; const oc = o.getContext('2d');
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) oc.drawImage(sil, dx, dy);
    oc.drawImage(a, 0, 0);
    spr = { c: o, ax, ay }; if (PCACHE.size > 600) PCACHE.clear(); PCACHE.set(key, spr);
  }
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 5, y, 11, 1); g.fillRect(x - 4, y + 1, 9, 1);
  g.drawImage(spr.c, x - spr.ax, y - spr.ay);
}
function personRaw(x, y, sp, pose = 'stand', dir = 1, bob = 0, noShadow, step = -1) {
  const robe = sp.robe, dk = shade(robe, .72), lt = shade(robe, 1.22), skin = sp.skin || '#c98f63', skd = shade(skin, .8), hair = sp.hair || '#3a2a1a', sand = '#4a3220';
  const walking = step >= 0 && (pose === 'stand' || pose === 'back' || !pose), up = walking && (step === 1 || step === 3) ? 1 : 0;
  x = Math.round(x); y = Math.round(y) - bob - up;
  if (!noShadow) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 5, y + up, 10, 1); }
  if (pose === 'lie') { px(dk, x - 9, y - 4, 14, 4); px(robe, x - 9, y - 5, 14, 2); px(lt, x - 9, y - 5, 14, 1); px(skin, x + 5, y - 6, 5, 5); px(skd, x + 5, y - 2, 5, 1); px(hair, x + 6, y - 7, 4, 2); if (sp.beard) px(sp.beardC || hair, x + 5, y - 2, 2, 2); px(sand, x - 11, y - 3, 2, 2); return; }
  const kneel = pose === 'kneel' || pose === 'sit', h = kneel ? 6 : 0, f = dir > 0 ? 1 : -1;
  // 다리와 발: 걸을 때 4단계 (앞발·모음·뒷발·모음)
  if (!kneel) {
    const sw = walking ? [3, 0, -3, 0][step] : 0, lg = shade(robe, .45);
    const fx1 = x - 2 + sw * f, fx2 = x + 1 - sw * f;
    px(lg, Math.min(fx1, x - 2), y - 3 + up, Math.abs(fx1 - (x - 2)) + 1, 1); px(lg, Math.min(fx2, x + 1), y - 3 + up, Math.abs(fx2 - (x + 1)) + 1, 1);
    px(skd, fx1, y - 2 + up, 1, 1); px(skd, fx2, y - 2 + up, 1, 1);
    px(sand, fx1 - (f > 0 ? 0 : 1), y - 1 + up, 2, 1); px(sand, fx2 - (f > 0 ? 0 : 1), y - 1 + up, 2, 1); px(sand, fx1 + (f > 0 ? 2 : -2), y - 1 + up, 1, 1); px(sand, fx2 + (f > 0 ? 2 : -2), y - 1 + up, 1, 1);
  } else { px(sand, x - 5 * f - (f > 0 ? 1 : 0), y - 2, 3, 2); }
  // 옷 (아래 자락은 걸음에 따라 살짝 벌어짐)
  const flare = walking && (step === 0 || step === 2) ? 1 : 0;
  px(dk, x - 4 - flare, y - 9 + h, 8 + flare * 2, kneel ? 9 : 6); px(robe, x - 3, y - 15 + h, 6, 1); px(robe, x - 4, y - 14 + h, 8, 6); px(robe, x - 5 - flare, y - 8 + h, 10 + flare * 2, 2);
  px(lt, x - 4, y - 14 + h, 1, 6); px(shade(robe, 1.3), x - 5 - flare, y - 4 + (kneel ? 2 : 0), 10 + flare * 2, 1); px(shade(robe, .6), x - 1 + (f > 0 ? 0 : 1), y - 14 + h, 1, 5);
  px(shade(robe, .55), x - 4 - flare, y - 3 + (kneel ? 2 : 0), 8 + flare * 2, 1);
  if (sp.belt) { px(sp.belt, x - 4, y - 9 + h, 8, 1); px(shade(sp.belt, 1.25), x - 4 + (f > 0 ? 5 : 1), y - 9 + h, 2, 1); }
  if (sp.cape) { px(sp.cape, x - 5 * f - (f > 0 ? 0 : 1), y - 15 + h, 2, 10); px(shade(sp.cape, .75), x - 5 * f - (f > 0 ? 0 : 1), y - 7 + h, 2, 2); }
  // 목
  px(skd, x - 1, y - 16 + h, 3, 1);
  // 팔
  if (pose === 'arms') { px(robe, x - 7, y - 19 + h, 2, 6); px(robe, x + 5, y - 19 + h, 2, 6); px(lt, x - 7, y - 19 + h, 1, 6); px(skin, x - 7, y - 21 + h, 2, 2); px(skin, x + 5, y - 21 + h, 2, 2); }
  else if (pose === 'pray') { px(robe, x - 2 * dir, y - 13 + h, 3, 3); px(skin, x + 1 * dir, y - 15 + h, 2, 2); px(skd, x + 1 * dir, y - 14 + h, 2, 1); }
  else if (pose === 'bound') { px(dk, x - 5, y - 13 + h, 10, 3); px('#8a8a8a', x - 5, y - 12 + h, 10, 1); px('#b0b0b0', x - 2, y - 12 + h, 2, 1); }
  else if (pose === 'point') { px(dk, x - 5 * f - (f > 0 ? 0 : 0), y - 14 + h, 1, 6); px(robe, x + 4 * dir - (dir < 0 ? 3 : 0), y - 14 + h, 4, 2); px(skin, x + (dir > 0 ? 8 : -9), y - 14 + h, 2, 2); }
  else {
    const as = walking ? [2, 0, -2, 0][step] : 0; // 팔 흔들기 (다리와 반대)
    const ax1 = x - 5, ax2 = x + 4;
    px(dk, ax1 - as * f * (f > 0 ? 1 : 0), y - 14 + h, 1, 6); px(dk, ax2 + as * f * (f < 0 ? 1 : 0), y - 14 + h, 1, 6);
    px(robe, ax1 + (f > 0 ? -as : 0), y - 14 + h, 1, 2); px(robe, ax2 + (f < 0 ? as : 0), y - 14 + h, 1, 2);
    px(skin, ax1 - (f > 0 ? as : 0), y - 8 + h - Math.abs(as), 1, 2); px(skin, ax2 + (f < 0 ? as : 0), y - 8 + h - Math.abs(as), 1, 2);
  }
  // 머리: 턱 그림자·코·눈
  const hy = y - 22 + h; px(skin, x - 2, hy, 4, 1); px(skin, x - 3, hy + 1, 6, 4); px(skin, x - 2, hy + 5, 4, 1); px(skd, x - 2, hy + 5, 4, 1); px(skd, x - 3 + (f > 0 ? 0 : 5), hy + 1, 1, 4);
  if (pose !== 'back') px(skin, x + (f > 0 ? 3 : -4), hy + 3, 1, 1);
  if (sp.helm) { px(sp.helm, x - 3, hy - 1, 6, 3); px(shade(sp.helm, 1.25), x - 3, hy - 1, 6, 1); px(sp.crest || '#a8423a', x - 1, hy - 3, 2, 2); px(sp.helm, x + (f > 0 ? -3 : 2), hy + 1, 1, 3); }
  else if (sp.fem) { const v = sp.veil || hair; px(v, x - 4, hy - 1, 8, 3); px(shade(v, 1.2), x - 3, hy - 1, 6, 1); px(v, x - 4, hy + 1, 2, 7); px(v, x + 2, hy + 1, 2, 7); px(shade(v, .75), x - 4, hy + 6, 2, 2); }
  else if (sp.cloth) { px(sp.cloth, x - 4, hy - 1, 8, 3); px(shade(sp.cloth, 1.15), x - 3, hy - 1, 6, 1); px(sp.cloth, x - 4, hy + 1, 1, 5); px(sp.cloth, x + 3, hy + 1, 1, 5); px(shade(sp.cloth, .8), x + (f > 0 ? -4 : 3), hy + 2, 1, 5); }
  else if (sp.bald) { px(hair, x - 3, hy + 1, 1, 2); px(hair, x + 2, hy + 1, 1, 2); px(shade(skin, 1.15), x - 1, hy, 2, 1); }
  else { px(hair, x - 3, hy - 1, 6, 2); px(hair, x + (f > 0 ? -3 : 2), hy + 1, 1, 2); px(shade(hair, 1.3), x - 2, hy - 1, 2, 1); }
  if (sp.beard) { const bc = sp.beardC || hair; px(bc, x - 3, hy + 4, 1, 1); px(bc, x + 2, hy + 4, 1, 1); px(bc, x - 2, hy + 5, 4, 1); px(bc, x - 1, hy + 6, 2, 1); }
  if (pose === 'back') { if (!sp.helm && !sp.fem && !sp.cloth) px(hair, x - 3, hy, 6, sp.bald ? 3 : 5); else px(sp.helm || sp.veil || sp.cloth || hair, x - 3, hy, 6, 5); return; }
  px('#1a1410', x + (f > 0 ? 1 : -2), hy + 2, 1, 1); px(shade(hair, .9), x + (f > 0 ? 1 : -2), hy + 1, 1, 1);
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
  jail2(t) { BG.room.call(this, t); for (let x = 130; x < 178; x += 6) { px('#3a3e48', x, 14, 2, 66); px('#5a5e68', x, 14, 1, 66); } px('#3a3e48', 128, 14, 50, 3); px('#4a4e58', 120, 56, 2, 20); for (let i = 0; i < 5; i++) px('#5a5e68', 121, 58 + i * 3, 2, 2); } /* 벽 사슬: 앉은 바오로 몸에 겹쳐 보여 옆으로 */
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
let fadeT = 0;
/* 인물 도감: 만난 사람 기록 (paul-lystra-rpg-v1-meta.met) */
function meet(id) { if (!id || id === 'me' || id === 'n' || typeof CAST === 'undefined' || !CAST[id]) return; try { const M = get(MK, {}); M.met = M.met || {}; if (!M.met[id]) { M.met[id] = 1; put(MK, M); } } catch (e) {} }
function setScene(s) { (s.cast || []).forEach((c) => meet(c[0])); fadeT = performance.now(); cur = { bg: s.bg || cur.bg, t: s.t || cur.t, fx: s.fx === undefined ? null : s.fx, cast: (s.cast || []).map((c, i) => ({ id: c[0], x: c[1], tx: c[1], x0: c[1] + (c[1] < 96 ? -14 - i * 3 : 14 + i * 3), t0: performance.now() + i * 60, pose: c[2] || 'stand', dir: c[3] || 1 })), place: s.place || cur.place }; $('place').textContent = cur.place; $('place').style.display = cur.place ? 'block' : 'none'; if (AC || sndOn) ambFor(cur.bg); if (s.quake) { shake = 1.4; tone(70, .6, 'sawtooth', .06); } }
/* AI 도트 배경 (Retro Diffusion으로 제작, 2026-12-23 512×296 촘촘한 그림으로 교체 — 192×112 칸에 맞춰 그림) — 없으면 기존 그림으로 */
/* 인물 그림 이름 고르기(옷·머리 모양으로 비슷한 그림) — 장면 그리기와 미리 받기가 함께 씀 */
function aiGuessSp(a) { if (!a || a.ring || a.crown || a.noai) return null; if (a.ai) return a.ai; if (a.helm) return 't_soldier'; if (a.fem) return 't_woman'; const lum = (h) => { const n = parseInt((h || '#000').slice(1), 16); return ((n >> 16) + ((n >> 8) & 255) + (n & 255)) / 3; }; if (a.beard && (a.hair === '#7a7a7a' || a.hair === '#6a6a6a')) return 'barn'; if (a.beard) return lum(a.hair) > 150 ? 't_old' : 't_beard'; return 't_young'; }
/* 부대 와이파이가 장 도중 끊겨도 인물·놀이 배경이 그대로 나오게: 첫 장면이 뜬 뒤 이 장에 나오는 인물 그림과 놀이 배경을 조용히 미리 받아 둔다(이미 받은 것은 브라우저가 다시 쓰고, 데이터 절약 모드면 안 함) */
const PRE = [];
addEventListener('load', () => setTimeout(() => { try {
  if (navigator.onLine === false || (navigator.connection && navigator.connection.saveData)) return;
  const ids = new Set(['me', 'paul']), bgs = new Set(), seen = new WeakSet();
  const walk = (v) => { if (typeof v === 'string') { if (CAST[v]) ids.add(v); return; } if (!v || typeof v !== 'object' || seen.has(v)) return; seen.add(v); if (v.play === 'dash') bgs.add('city_hd'); if (v.play === 'leak') bgs.add('storm_hd'); for (const kk in v) walk(v[kk]); };
  walk(C); /* 이 장의 보통 배경은 처음에 이미 받음(BGI·bgLoad) — 큰 놀이 배경만 더 */
  const keys = new Set(['t_young']); for (const id of ids) { const k = id === 'me' ? specOf('me').ai : aiGuessSp(specOf(id)); if (k && AIWALK.has(k)) keys.add(k); }
  const go = [...keys].map((k) => () => aiLoad(k)).concat([...bgs].map((b) => () => { const im = new Image(); im.src = '../bg/' + b + '.png'; PRE.push(im); }));
  const step = () => { const f = go.shift(); if (!f) return; f(); (window.requestIdleCallback || setTimeout)(step, { timeout: 400 }); }; step();
} catch (e) {} }, 4500));
/* 보통 배경: 이 장에 나오는 것만 처음에 받고(느린 부대 와이파이에서 첫 장면 가볍게), 다른 것은 쓸 때 받음(그동안은 기존 그림) */
const BGN = new Set(['upper', 'rome', 'beach', 'storm', 'harbor', 'theatre', 'workshop', 'agora', 'prison', 'city', 'road', 'room', 'jail2']), BGI = {};
const bgLoad = (k) => { if (!BGI[k] && BGN.has(k)) { const im = new Image(); im.src = '../bg/' + k + '.png'; BGI[k] = im; } return BGI[k]; };
try { const need = new Set(['road', 'city']), seen = new WeakSet(); const w = (v, kk) => { if (typeof v === 'string') { if (kk === 'bg' && BGN.has(v)) need.add(v); return; } if (!v || typeof v !== 'object' || seen.has(v)) return; seen.add(v); for (const k2 in v) w(v[k2], k2); }; w(C); need.forEach(bgLoad); } catch (e) { BGN.forEach(bgLoad); }
function bgImg(t, tt) {
  const im = bgLoad(cur.bg); if (!im || !im.complete || !im.naturalWidth) return false;
  g.drawImage(im, 0, -4, 192, 112);
  if (t === 'night' && cur.bg !== 'upper' && cur.bg !== 'prison') { g.fillStyle = 'rgba(8,14,44,.42)'; g.fillRect(0, 0, W, H); }
  else if (t === 'dusk') { g.fillStyle = 'rgba(150,70,30,.16)'; g.fillRect(0, 0, W, H); }
  if (!RM && cur.bg === 'storm') { g.fillStyle = 'rgba(200,220,255,.35)'; for (let i = 0; i < 40; i++) { const x = (i * 37 + tt * 160) % 200 - 4, y = (i * 53 + tt * 260) % 112; g.fillRect(x, y, 1, 4); } if (Math.sin(tt * 1.7) > .985) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, W, H); } }
  if (!RM && (cur.bg === 'harbor' || cur.bg === 'beach')) { g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 8; i++) { const x = (i * 29 + Math.floor(tt * 6) * 3) % 192, y = (cur.bg === 'harbor' ? 64 : 72) + (i * 7) % 12; g.fillRect(x, y, 2, 1); } }
  // 인물이 배경에 묻히지 않도록 발밑 그림자
  g.fillStyle = 'rgba(0,0,0,.28)'; for (const c of cur.cast) g.fillRect(Math.round(c.x) - 5, (c.y || 96) + 1, 10, 2);
  return true;
}
const T0 = performance.now(), OVL = $('ovl');
function draw() {
  try { if (!OVL.classList.contains('rhyfs')) { g.setTransform(RES, 0, 0, RES, 0, 0); g.imageSmoothingEnabled = false; drawFrame(); } } catch (e) { try { console.error(e); } catch (e2) {} }
  requestAnimationFrame(draw);
}
function drawFrame() {
  const tt = RM ? 0 : (performance.now() - T0) / 1000;
  const fa = RM ? 0 : Math.max(0, 1 - (performance.now() - fadeT) / 380);
  if (TW) twTick();
  if (TW) { g.save(); twDraw(tt); effect(cur.fx, tt); g.restore(); if (fa > 0) { g.fillStyle = `rgba(8,16,24,${fa})`; g.fillRect(0, 0, 160, VH); } return; }
  if (WK) walkTick();
  g.save(); g.translate(WK ? -Math.round(WK.cam) : -16 - Math.round(camPan()), -6); if (shake > 0 && !RM) { g.translate(Math.round((Math.random() - .5) * 4 * shake), Math.round((Math.random() - .5) * 3 * shake)); shake -= 1 / 60; }
  if (WK) { for (let k = 0; k * W < WK.w + 32; k++) { g.save(); g.translate(k * W, 0); (BG[cur.bg] || BG.road).call({}, cur.t, tt); g.restore(); } walkDraw(tt); }
  else if (!bgImg(cur.t, tt)) (BG[cur.bg] || BG.road).call({}, cur.t, tt);
  if (cur.props && !WK) drawProps(tt);
  const order = WK ? [] : cur.cast.slice().sort((a, b) => (a.y || 0) - (b.y || 0)); PSC = !WK ? 2 : 1; /* 촘촘한 인물이 생겨 바깥 장면도 크게 */
  const now = performance.now();
  for (const c of order) { let x = c.x, walk = 0, step = -1, wdir = c.dir; if (c.x0 !== undefined && !RM) { const k = Math.min(1, Math.max(0, (now - c.t0) / (c.dur || 500))); x = c.x0 + (c.tx - c.x0) * (c.dur > 1500 ? k : 1 - Math.pow(1 - k, 2)); if (k < 1 && Math.abs(c.tx - c.x0) > 2) { step = Math.floor(now / 130) % 4; wdir = c.tx > c.x0 ? 1 : -1; } else if (k >= 1) c.x0 = undefined; }
    const bob = speaking === c.id && !RM && step < 0 ? (Math.floor(tt * 4) % 2) : 0; if (speaking === c.id) { const gy = (c.y || 96) + 1, gl = g.createRadialGradient(x, gy, 1, x, gy, 12); gl.addColorStop(0, 'rgba(255,226,168,.45)'); gl.addColorStop(1, 'rgba(255,226,168,0)'); g.fillStyle = gl; g.fillRect(x - 12, gy - 6, 24, 10); } person(x, c.y || 96, specOf(c.id), c.pose, step >= 0 ? wdir : c.dir, bob, (c.pose || 'stand') === 'stand' ? step : -1); if (EMO && EMO.id === c.id) emote(x, (c.y || 96) - (PSC - 1) * 19 + (c.pose === 'sit' || c.pose === 'kneel' ? 6 * PSC : c.pose === 'lie' ? 16 : 0)); }
  PSC = 1;
  if (WK) { g.restore(); g.save(); g.translate(-16, -6); }
  effect(cur.fx, tt);
  if (cur.t === 'night' && cur.bg !== 'prison') { g.fillStyle = 'rgba(10,20,50,.22)'; g.fillRect(0, 0, W, H); }
  g.restore();
  if (fa > 0) { g.fillStyle = `rgba(8,16,24,${fa})`; g.fillRect(0, 0, 160, VH); }
}

/* ---------- 대사 ---------- */
let typing = null, waitRes = null, guardT = 0;
/* 이미 끝낸 장을 다시 걸을 때(금 배지 다시 도전)는 대사가 한 글자씩 나오지 않고 바로 다 나옴 — 누름 한 번에 한 쪽씩 */
const SEEN = !Q.get('try') && !!((get('paul-journey-v2', {}) || {}).done || {})[ID];
const who = $('who'), txt = $('txt'), hint = $('hint'), chs = $('chs');
function show(id, text) { meet(id);
  text = fill(text); const narr = id === 'n'; speaking = narr ? null : id;
  { const tx = String(text).trim(); EMO = narr ? null : { id, ch: /^\(/.test(tx) ? '…' : /!/.test(tx.slice(0, 40)) ? '!' : /\?\s*$|\?”?$/.test(tx) ? '?' : null, t: performance.now() }; if (EMO && !EMO.ch) EMO = null; }
  who.className = narr ? 'narr' : ''; who.textContent = narr ? '' : nameOf(id);
  const pc = $('por'); pc.style.display = narr ? 'none' : 'block'; if (!narr) { if (!(window.PFACE && PFACE(id, pc))) { if (pc.width !== 32) { pc.width = 32; pc.height = 32; } const q = pc.getContext('2d'); q.imageSmoothingEnabled = false; q.clearRect(0, 0, 32, 32); q.drawImage(faceOf(id), 0, 0); } pc.setAttribute('aria-label', nameOf(id) + ' 얼굴'); } txt.className = narr ? 'narr' : '';
  txt.textContent = ''; hint.textContent = ''; chs.innerHTML = '';
  const pg = pagesOf(String(text));
  return new Promise((res) => { typing = { full: pg[0], rest: pg.slice(1), i: 0, done: false }; waitRes = res; if (RM || SEEN) finish(); });
}
/* 긴 대사는 작은 화면에서 3줄이 넘지 않게 문장 단위로 나눠 차례로 보여 준다(글은 그대로) */
let pgMeas = null;
function pagesOf(text) {
  if (text.length < 56 || !txt.clientWidth) return [text];
  const sents = []; let cur = '', dq = 0, sq = 0;
  for (let i = 0; i < text.length; i++) { const c = text[i]; cur += c;
    if (c === '“') dq++; else if (c === '”') dq = Math.max(0, dq - 1); else if (c === '‘') sq++; else if (c === '’') sq = Math.max(0, sq - 1);
    if (/[.!?…]/.test(c) && !dq && !sq && /\s/.test(text[i + 1] || '') && !/[.!?…]/.test(text[i + 1] || '')) { sents.push(cur); cur = ''; }
    else if (/[”’]/.test(c) && !dq && !sq && /[.!?…]/.test(text[i - 1] || '') && /\s/.test(text[i + 1] || '')) { sents.push(cur); cur = ''; } }
  if (cur) sents.push(cur);
  if (!pgMeas) { pgMeas = document.createElement('div'); pgMeas.setAttribute('aria-hidden', 'true'); pgMeas.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;min-height:0;height:auto'; document.body.appendChild(pgMeas); }
  pgMeas.id = ''; pgMeas.className = txt.className; const cs = getComputedStyle(txt);
  pgMeas.style.width = txt.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) + 'px';
  for (const k of ['fontFamily', 'fontSize', 'lineHeight', 'letterSpacing', 'whiteSpace', 'wordBreak']) pgMeas.style[k] = cs[k];
  const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.75;
  const lines = (t) => { pgMeas.textContent = t; return Math.round(pgMeas.scrollHeight / lh); };
  if (lines(text) <= 3) return [text];
  /* 한 문장이 3줄을 넘으면 쉼표 뒤에서 나눈다(글자는 그대로) */
  const parts = []; for (const s of sents) { if (lines(s.trim()) <= 3) { parts.push(s); continue; } const cl = s.split(/(?<=,\s)/); if (cl.length < 2) { parts.push(s); continue; } parts.push(...cl); }
  if (parts.length < 2) return [text];
  const out = []; let pg = '';
  for (const s of parts) { const t = (pg + s); if (pg && lines(t.trim()) > 3) { out.push(pg.trim()); pg = s; } else pg = t; }
  if (pg.trim()) out.push(pg.trim());
  return out.length ? out : [text];
}
function finish() { if (!typing) return; txt.textContent = typing.full; typing.done = true; hint.textContent = typing.rest && typing.rest.length ? '다음 ▾' : '다음'; guardT = performance.now(); }
function advance() { if (!typing) return; if (!typing.done) { finish(); return; } if (performance.now() - guardT < 120) return;
  if (typing.rest && typing.rest.length) { const rest = typing.rest; typing = { full: rest.shift(), rest, i: 0, done: false }; txt.textContent = ''; hint.textContent = ''; sfx.tap(); if (RM || SEEN) finish(); return; }
  typing = null; hint.textContent = ''; sfx.tap(); const r = waitRes; waitRes = null; if (r) r(); }
setInterval(() => { if (typing && !typing.done) { typing.i += 3; txt.textContent = typing.full.slice(0, typing.i); if (typing.i >= typing.full.length) finish(); } }, 33);
$('dlg').addEventListener('click', (e) => { if (e.target.closest('button') || (WK && !WK.busy) || (TW && !TW.busy)) return; advance(); });
let drag = null;
sc.addEventListener('pointerdown', (e) => { if (!TW || TW.busy) return; drag = { x: e.clientX, y: e.clientY, on: false }; try { sc.setPointerCapture(e.pointerId); } catch (e2) {} });
sc.addEventListener('pointermove', (e) => { if (!drag || !TW) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.on && Math.hypot(dx, dy) > 14) drag.on = true; if (drag.on) { TW.path = null; TW.goTalk = null; TW.mark = null; TW.hold = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 1) : (dy > 0 ? 0 : 3); } });
const dragEnd = () => { if (drag && drag.on && TW) TW.hold = -1; };
sc.addEventListener('pointerup', dragEnd); sc.addEventListener('pointercancel', () => { dragEnd(); drag = null; });
sc.addEventListener('click', (e) => { if (TW) { const was = drag && drag.on; drag = null; if (!was) twTap(e); return; } if (WK) { walkTap(e); return; } advance(); });
document.addEventListener('keydown', (e) => { if ((WK && !WK.busy) || (TW && !TW.busy)) return; if ((e.key === 'Enter' || e.key === ' ') && !$('ovl').classList.contains('show') && !chs.children.length) { e.preventDefault(); advance(); } });
document.addEventListener('click', (e) => { if (performance.now() - guardT < 250 && e.target.closest && e.target.closest('#chs button, #box button')) { e.stopPropagation(); e.preventDefault(); } }, true);

function choose(q, opts) {
  speaking = null; who.className = 'narr'; who.textContent = '나라면?'; $('por').style.display = 'none'; txt.className = ''; txt.textContent = fill(q); hint.textContent = ''; chs.innerHTML = '';
  return new Promise((res) => { guardT = performance.now(); opts.forEach((o, i) => { const b = document.createElement('button'); b.className = 'ch'; b.innerHTML = ''; b.textContent = fill(o[0]); b.onclick = () => { sfx.ok(); chs.innerHTML = ''; res(i); }; chs.appendChild(b); }); });
}
function overlay(build) { return new Promise((res) => { const box = $('box'); box.innerHTML = ''; box.className = ''; $('ovl').classList.remove('rhyfs'); build(box, (v) => { $('ovl').classList.remove('show'); res(v); }); $('ovl').classList.add('show'); box.scrollTop = 0; guardT = performance.now(); }); } /* 앞 상자에서 내려 둔 스크롤이 새 상자에 남지 않게(가로 휴대폰 장 끝 제목 가려짐) */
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
  const [t, full, cite, note0] = C.words[k]; const note = SHORT ? PaulShort.lastSentence(note0) : note0; sfx.card(); if (window.PaulSFX) PaulSFX.play('chime', .5); heardSave(k); S.heard = S.heard || {}; S.heard[k] = 1; save();
  return overlay((box, close) => {
    box.appendChild(el('div', 'kick', '말씀을 들었어요'));
    box.appendChild(el('h2', '', t));
    const heardNow = lastLine && normV(full).includes(normV(lastLine).slice(0, 24));
    const c = el('div', 'card'); const fp = el('p', '', full); c.appendChild(fp); c.appendChild(el('small', '', cite)); if (note) c.appendChild(el('div', 'nt', note)); box.appendChild(c);
    if (heardNow && note) { fp.style.display = 'none'; const sb = el('button', 'btn ghost', '본문 다시 보기'); sb.style.minHeight = '40px'; sb.onclick = () => { fp.style.display = ''; sb.remove(); }; c.insertBefore(sb, c.firstChild.nextSibling); }
    if (WORRY) { const w = el('p', 'mut', `${WORRY.who}의 고민을 떠올려 보세요 · “${WORRY.sum}” 이 말씀을 건넬 수 있을까요?`); w.style.cssText = 'font-size:13.5px;color:#ffe2a8;margin:0'; box.appendChild(w); }
    if (window.PaulVoice) { const vb = PaulVoice.button(ID + '.' + k); vb.style.minHeight = '44px'; box.appendChild(vb); if (sndOn && !heardNow) setTimeout(() => { if (vb.isConnected) vb.click(); }, 450); }
    const b = el('button', 'btn', '마음에 담기'); b.onclick = () => { if (window.PaulVoice) PaulVoice.stop(); close(); }; box.appendChild(b); setTimeout(() => b.focus(), 50);
  });
}

/* ---------- 작은 놀이 ---------- */
/* 기록 겨루기 공통(미니게임 7종 + 말씀 잇기 6판): 게임마다 이번 달 순위, 매달 1일 새로. 서버는 성당 홈페이지 구글 스크립트(type:'rank'). */
/* 앱(mndchapel.kr)에서 고른 성당 이름: 같은 주소라 앱이 기기에 남긴 값을 읽는다. 없으면 '' */
/* 리듬 놀이 줄 섞기: 세 줄(왼·가운데·오른)의 배치 6가지 중 하나를 고른다. 지난번과 같은 배치는 피한다. */
function laneShuffle() { const P = [[0, 1, 2], [2, 1, 0], [1, 0, 2], [0, 2, 1], [1, 2, 0], [2, 0, 1]]; let last = -1; try { last = +(localStorage.getItem('paul-rhy-perm') ?? -1); } catch (e) {} let i = Math.floor(Math.random() * P.length); if (i === last) i = (i + 1 + Math.floor(Math.random() * (P.length - 1))) % P.length; try { localStorage.setItem('paul-rhy-perm', String(i)); } catch (e) {} return P[i]; }
/* 이야기 진행 요약(전체 순위의 진행 점수용): 끝낸 장 · 금 배지 · 모은 말씀 카드 · 놀이 별. 서버가 장 ×20 · 금 ×6 · 카드 ×3 · 별 ×1.5 로 셈(최대 약 600). */
function progSummary() { const g = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
  const P = g('paul-journey-v2', {}), M = g(MK, {}), eps = new Set(Object.keys((P && P.done) || {}));
  try { (typeof STORY !== 'undefined' ? Object.keys(STORY) : []).forEach((ep) => { const s2 = g('paul-story-' + ep, null); if (s2 && s2.done) eps.add(ep); }); } catch (e) {}
  const heard = (M && M.heard) || {}, cards = Object.keys(heard).reduce((a, ep) => a + Object.keys(heard[ep] || {}).length, 0);
  const ST = g('paul-stars', {}), stars = Object.keys(ST || {}).reduce((a, ep) => a + Object.values(ST[ep] || {}).reduce((b, x) => b + (+x || 0), 0), 0);
  return { ch: eps.size, gold: Object.keys((M && M.gold) || {}).length, cards, stars }; }
/* 장을 끝낼 때: 이름을 한 번이라도 올린 휴대폰이면 진행 점수를 순위에 저절로 올린다(통계와 같은 조건: 실제 사이트에서만) */
window.__progSummary = () => progSummary();
function progPush() { try { if (!/(^|\.)mndchapel\.kr$/.test(location.hostname) || /\/preview\//.test(location.pathname) || navigator.webdriver) return; const nm = localStorage.getItem('paul-rank-name'), id = localStorage.getItem('paul-rank-id'); if (!nm || !id) return;
  fetch('https://script.google.com/macros/s/AKfycbx-gFHU_phfT2KEgMIQEc4lPIZOSdz-cL_owQ6GxwQPAzwPcaYzNXo9fV_eUXAQ2n99/exec', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ type: 'rank', progOnly: 1, id, name: nm, chapel: appChapel() || localStorage.getItem('paul-rank-chapel') || '', prog: progSummary() }) }).catch(() => {}); } catch (e) {} }
function appChapel() { try { const id = localStorage.getItem('chapel') || ''; const d = JSON.parse(localStorage.getItem('church-data-v2-' + (id || 'default')) || 'null'); if (!d || !Array.isArray(d.chapels)) return ''; const c = d.chapels.find((x) => x.id === (d.chapel || id)); return c && c.name ? String(c.name).slice(0, 14) : ''; } catch (e) { return ''; } }
function mkRank(G, getMiss, getCtrl) {
  /* 기록 겨루기: 게임마다 이번 달 순위(매달 1일 새로 시작). 시간 게임(계단·짐 던지기)은 빠를수록, 점수 게임(달리기·다리·보드판)은 점수가 높을수록 위.
     올릴 때 '성당 · 별명'을 적는다. 서버는 성당 홈페이지 구글 스크립트(type:'rank'). */
  const RKP = /^dash/.test(G) || ['carry', 'sneak', 'doubt'].includes(G);
  const RK_URL = 'https://script.google.com/macros/s/AKfycbx-gFHU_phfT2KEgMIQEc4lPIZOSdz-cL_owQ6GxwQPAzwPcaYzNXo9fV_eUXAQ2n99/exec', rkId = (() => { try { let v = localStorage.getItem('paul-rank-id'); if (!v) { v = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-6); localStorage.setItem('paul-rank-id', v); } return v; } catch (e) { return ''; } })();
  const rkGet = (k) => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, rkSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  /* 부대 와이파이가 약해 응답이 오지 않으면 12초 뒤 실패로 보고 '다시' 단추를 보여 준다(서버는 한 사람의 가장 좋은 기록만 두므로 다시 올려도 겹치지 않음). */
  const rkPost = (body) => Promise.race([fetch(RK_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ type: 'rank', game: G, id: rkId }, body)) }).then((r) => r.json()).catch(() => null), new Promise((ok) => setTimeout(() => ok(null), 12000))]);
  let topR = null; rkPost({ view: 1 }).then((r) => { if (r && r.ok) topR = r; });
  const rkFmt = (t) => (RKP ? `${t.p}점` : `${Number(t.s).toFixed(1)}초`);
  const rankBox = (sec, falls, pts) => { const wrap = el('div', 'rank'), mk = 'paul-rank-best:' + G + ':' + new Date().toISOString().slice(0, 7), myBest = parseFloat(rkGet(mk)) || 0;
    const isBest = RKP ? pts > myBest : (!myBest || sec < myBest); if (isBest) rkSet(mk, String(RKP ? pts : sec));
    wrap.appendChild(el('div', 'rk-me', RKP ? `🏅 이번 점수 ${pts}점${isBest ? ' · 내 최고 기록!' : ` · 내 최고 ${myBest}점`}` : `⏱ 이번 기록 ${sec.toFixed(1)}초${isBest ? ' · 내 최고 기록!' : ` · 내 최고 ${myBest.toFixed(1)}초`}`));
    /* 성당은 앱에서 고른 성당으로 저절로(고른 적이 없으면 직접 적기). 적는 것은 이름과 세례명(선택)뿐. */
    const AC = appChapel(); const form = el('div', 'rk-form'); const inC = el('input'); inC.type = 'text'; inC.maxLength = 14; inC.placeholder = '성당 (예: 국방부 성당)'; inC.setAttribute('aria-label', '성당 이름'); inC.autocomplete = 'off'; inC.value = rkGet('paul-rank-chapel');
    const chTag = el('div', 'rk-ch', AC ? `⛪ ${AC}` : '');
    const inp = el('input'); inp.type = 'text'; inp.maxLength = 8; inp.placeholder = '이름 (예: 정천진)'; inp.setAttribute('aria-label', '이름'); inp.autocomplete = 'off'; inp.value = rkGet('paul-rank-nm');
    const inB = el('input'); inB.type = 'text'; inB.maxLength = 8; inB.placeholder = '세례명 (선택)'; inB.setAttribute('aria-label', '세례명, 적지 않아도 돼요'); inB.autocomplete = 'off'; inB.value = rkGet('paul-rank-bap');
    const go = el('button', 'btn', '순위에 올리기'); if (AC) form.append(chTag, inp, inB, go); else form.append(inC, inp, inB, go); wrap.appendChild(form);
    const ovl = el('div', 'rk-ov'); ovl.style.display = 'none'; wrap.appendChild(ovl);
    const list = el('div', 'rk-list', '이번 달 순위를 불러오는 중…'); wrap.appendChild(list);
    wrap.appendChild(el('p', 'rk-note', '순위는 게임을 하는 사람 누구나 볼 수 있어요. 매달 전체 순위 1~3등에게 선물을 드려서, 성당에서 알아볼 수 있는 이름을 적어 주세요. 순위는 매달 1일에 새로 시작하고, 한 사람(한 휴대폰)은 가장 좋은 기록 하나만 올라가요.'));
    const load = () => { list.textContent = '이번 달 순위를 불러오는 중…'; rkPost({ view: 1 }).then((r) => draw(r)); };
    const draw = (r, msg) => { list.innerHTML = ''; if (!r || !r.ok) { list.appendChild(el('div', 'rk-msg', msg || '지금은 순위를 불러올 수 없어요. 인터넷 연결을 확인해 주세요. 내 기록은 이 휴대폰에 남아 있어요.')); if (!msg) { const rb = el('button', 'btn ghost', '순위 다시 불러오기'); rb.onclick = load; list.appendChild(rb); } return; }
      if (r.newTop) { const nt = el('div', 'rk-new', '🥇 새 1등! 이번 달 명예의 전당에 이름이 올라갔어요'); list.appendChild(nt); }
      list.appendChild(el('div', 'rk-h', `${r.month.replace('-', '년 ')}월 순위 · ${r.reset}에 새로 시작`));
      if (!r.top.length) list.appendChild(el('div', 'rk-row', '아직 기록이 없어요. 첫 기록을 올려 보세요!'));
      r.top.forEach((t, i) => { const row = el('div', 'rk-row' + (t.me ? ' me' : '')); const nm = el('span', 'rk-nm'); nm.appendChild(el('b', '', t.n)); if (t.c) nm.appendChild(el('small', '', t.c)); row.append(el('span', 'rk-n', ['🥇', '🥈', '🥉'][i] || `${i + 1}`), nm, el('span', 'rk-s', rkFmt(t)), el('span', 'rk-f', RKP ? `${Number(t.s).toFixed(0)}초` : (t.f ? `떨어짐 ${t.f}` : '한 번에!'))); list.appendChild(row); });
      if (r.mine > 10) list.appendChild(el('div', 'rk-row me', `내 순위 ${r.mine}등`)); };
    load();
    go.onclick = () => { const n0 = inp.value.trim().slice(0, 8), b0 = inB.value.trim().slice(0, 8); if (!n0) { inp.focus(); inp.placeholder = '이름을 적어 주세요'; return; } const nm = b0 ? `${n0} ${b0}` : n0, ch = AC || inC.value.trim().slice(0, 14); rkSet('paul-rank-nm', n0); rkSet('paul-rank-bap', b0); rkSet('paul-rank-name', nm); if (!AC) rkSet('paul-rank-chapel', ch); go.disabled = true; go.textContent = '올리는 중…'; list.textContent = '올리는 중…';
      rkPost({ prog: progSummary(), name: nm, chapel: ch, sec: Math.round(sec * 10) / 10, falls: falls == null ? getMiss() : falls, pts: pts || 0 }).then((r) => { draw(r, '기록을 올리지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.'); if (r && r.ok) { go.textContent = r.mine ? `${r.mine}등으로 올렸어요` : '올렸어요'; if (r.overall && r.overall.mine) { ovl.style.display = ''; ovl.textContent = `🏆 이달의 전체 순위 ${r.overall.mine}등 · ${r.overall.s}점 (${r.overall.total}명 중)`; } if (r.newTop) { tone(784, .12); tone(1047, .2, 'triangle', .05, .12); } } else { go.disabled = false; go.textContent = '다시 올리기'; } }); };
    return wrap; };
  const rankLater = (sec, falls, pts) => setTimeout(() => { const c = getCtrl(); if (c && c.isConnected) c.appendChild(rankBox(sec, falls, pts)); }, 1700);
  return { box: rankBox, later: rankLater, get top() { return topR; } };
}
/* 몰래 세는 통계(이름 없이): 장 시작·끝, 놀이 시작·끝. 신부님 관리 화면(game/admin)에서 봄. */
function stat(ev, k, once) { try { if (!/(^|\.)mndchapel\.kr$/.test(location.hostname) || /\/preview\//.test(location.pathname) || navigator.webdriver) return; /* 실제 사이트에서 사람이 한 것만 (점검 프로그램·미리보기 제외) */ if (once) { const fk = 'paul-st-' + ev + '-' + k + '-' + new Date().toISOString().slice(0, 7); if (localStorage.getItem(fk)) return; localStorage.setItem(fk, '1'); }
  fetch('https://script.google.com/macros/s/AKfycbx-gFHU_phfT2KEgMIQEc4lPIZOSdz-cL_owQ6GxwQPAzwPcaYzNXo9fV_eUXAQ2n99/exec', { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ type: 'stat', ev, k }) }).catch(() => {}); } catch (e) {} }
function play(p) {
  window.__plays = (window.__plays || []).concat(p.play); if (p.play !== 'rhythm') stat('gt', (p.play === 'sort' ? 'w' : '') + p.play + '_' + ID); window.__popX = null; window.__mgMusic = ''; try { $('ovl').classList.remove('lsfs', 'stfs'); } catch (e) {}
  return overlay((box, close) => {
    box.classList.add('game');
    box.appendChild(el('div', 'kick', p.cite || C.cite)); box.appendChild(el('h2', '', p.title)); box.appendChild(el('p', 'mut', p.desc));
    const stage = el('div', 'stage'); const cv = el('canvas', 'play'); cv.width = 160; cv.height = 112; stage.appendChild(cv); box.appendChild(stage);
    const pops = el('div', 'pops'); stage.appendChild(pops);
    const q = cv.getContext('2d'); q.imageSmoothingEnabled = false;
    const hud = el('div', 'hud'); box.appendChild(hud);
    const ctrl = el('div', 'ctrl'); box.appendChild(ctrl);
    const st = el('p', 'mut', ''); st.style.textAlign = 'center'; st.style.minHeight = '20px'; box.appendChild(st);
    let done = false, raf = 0, t0 = performance.now(), stars = 0;
    const P = (c, x, y, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
    const pop = (text, cls, x = 50, y = 30) => { if (window.__popX) x = window.__popX(x); const d = el('div', 'pop ' + (cls || ''), text); const mg = Math.min(30, String(text).length * 2.4 + 3); d.style.left = Math.max(mg, Math.min(100 - mg, x)) + '%'; d.style.top = y + '%'; pops.appendChild(d);
      /* 실제 글자 폭으로 한 번 더: 긴 글자가 그림 가장자리에 붙거나 잘리지 않게 */
      try { const pw = pops.clientWidth, hw = d.offsetWidth * 1.15 / 2 + 6; if (pw > 0 && hw * 2 < pw) { const lx = Math.max(hw, Math.min(pw - hw, x / 100 * pw)); d.style.left = (lx / pw * 100) + '%'; } } catch (e) {}
      setTimeout(() => d.remove(), / end/.test(' ' + (cls || '')) ? 2000 : 700); };
    const buzz = (ms) => { try { if (localStorage.getItem('paul-vib') === '0') return; if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
    const parts = []; const burst = (x, y, col, n = 8) => { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 60, vy: -Math.random() * 60, life: .6, col }); };
    const drawParts = (dt) => { for (const s of parts) { s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 120 * dt; if (s.life > 0) P(s.col, s.x, s.y, 2, 2); } for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0) parts.splice(i, 1); };
    /* 작은 사람 그리기 */
    const aiGuess = (a) => (a === window.__meF && !(a.ring || a.crown || a.noai || a.ai) ? specOf('me').ai : aiGuessSp(a));
    const aiFig = (a, tt) => { if (MS < 2) return false; if (a.ai === undefined) a.ai = aiGuess(a); if (!a.ai) return false; const A = aiLoad(a.ai); if (!A.ok) return false;
      const mv = Math.abs(a.tx - a.x) > .6 || a.walk, walking = mv && !A.noWalk && a.pose !== 'kneel', tpl = a.ai.startsWith('t_') || a.ai.startsWith('me_');
      if (MS >= 3 && A.h) { /* 2026-12-26: 가로 전체 화면처럼 촘촘한 화면에선 이야기 장면과 같은 128px 그림 */
        const wk = mv && a.pose !== 'kneel', kn = a.pose === 'kneel' && A.p_kneel, ar = a.pose === 'arms' && A.harm;
        let im = wk && A.wh ? A.wh : kn ? A.p_kneel : ar ? A.harm : A.h; if (tpl) im = aiTint(A, im, a.c || '#7a6a5a'); const an = wk && A.wh ? A.awh : kn ? A.a_kneel : ar ? A.am : A.ah, k = (a.sc || 2) / 4 / (SPR || MS), f = a.dir < 0 ? -1 : 1, bob = wk && !A.wh ? Math.floor(performance.now() / 140) % 2 : 0;
        q.fillStyle = 'rgba(0,0,0,.28)'; q.fillRect(-6, 0, 13, 1); q.fillRect(-4, 1, 9, 1);
        q.save(); q.translate(0, -bob); q.scale(f * k, k); q.imageSmoothingEnabled = false;
        if (wk && A.wh) { const fr = Math.floor(performance.now() / 110) % 8; q.drawImage(im, (fr % 4) * 128, Math.floor(fr / 4) * 128, 128, 128, -an.cx, -an.fy, 128, 128); }
        else q.drawImage(im, -an.cx, -an.fy);
        q.restore();
        if (a.mark) { const by = -Math.round((an.fy - an.top) * k) - 10 + Math.round(Math.sin(tt * 6)); P('#1f2a30', -2, by - 1, 5, 8); P(a.markC || '#ffe2a8', -1, by, 3, 4); P(a.markC || '#ffe2a8', -1, by + 5, 3, 1); }
        return true; }
      let im = walking ? A.w : A.i; if (tpl) im = aiTint(A, im, a.c || '#7a6a5a'); const an = walking ? A.aw : A.ai, k = (a.sc || 2) / 2 / (SPR || MS), f = a.dir < 0 ? -1 : 1, iw = A.i.naturalWidth, ih = A.i.naturalHeight, Hh = an.fy - an.top;
      q.fillStyle = 'rgba(0,0,0,.28)'; q.fillRect(-6, 0, 13, 1); q.fillRect(-4, 1, 9, 1);
      q.save(); q.scale(f * k, k); q.imageSmoothingEnabled = false;
      if (walking) { const fr = Math.floor(performance.now() / 110) % 8; q.drawImage(im, (fr % 4) * 64, Math.floor(fr / 4) * 96, 64, 96, -an.cx, -an.fy, 64, 96); }
      else if (a.pose === 'kneel') { const cut = an.top + Math.round(Hh * .58), low = an.fy - cut, sq = Math.round(low * .38); q.drawImage(im, 0, 0, iw, cut, -an.cx, -(cut - an.top) - sq - an.top, iw, cut); q.drawImage(im, 0, cut, iw, low + 1, -an.cx, -sq - 1, iw, sq + 1); }
      else { q.drawImage(im, 0, 0, iw, ih, -an.cx, -an.fy, iw, ih);
        if (a.pose === 'arms') { const sh = -Hh * .68, top = -Hh; const arm = (x0, y0, x1, y1) => { q.strokeStyle = '#1a120c'; q.lineWidth = 6; q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.stroke(); q.strokeStyle = a.c || '#7a6a5a'; q.lineWidth = 3; q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.stroke(); q.fillStyle = a.skin || '#c98f63'; q.fillRect(x1 - 2, y1 - 2, 4, 4); }; arm(-6, sh, -10, top - 2); arm(6, sh, 11, top - 3); } }
      q.restore();
      if (a.mark) { const by = -Math.round(Hh * k) - 10 + Math.round(Math.sin(tt * 6)); P('#1f2a30', -2, by - 1, 5, 8); P(a.markC || '#ffe2a8', -1, by, 3, 4); P(a.markC || '#ffe2a8', -1, by + 5, 3, 1); }
      return true; };
    const fig = (a, tt) => { if (a.hide) return; q.save(); q.translate(Math.round(a.x), Math.round(a.y)); if (a.rot) q.rotate(a.rot); if (!aiFig(a, tt)) { q.scale(a.sc || 2, a.sc || 2); fig1(a, tt); } q.restore(); };
    const fig1 = (a, tt) => { const x = 0, mv = Math.abs(a.tx - a.x) > .6, y = -(mv ? (Math.floor(tt * 10) % 2) : 0); const dk = a.dk || '#2a2420', r = a.c;
      q.fillStyle = 'rgba(0,0,0,.28)'; q.fillRect(x - 4, 0, 9, 1);
      if (a.pose === 'kneel') { P(r, x - 4, y - 8, 8, 8); P(a.skin || '#c98f63', x - 2, y - 13, 5, 5); P(a.hair || '#3a2a1a', x - 2, y - 14, 5, 2); return; }
      P(dk, x - 3, y - 6, 7, 6); P(r, x - 3, y - 12, 7, 7); P(r, x - 4, y - 6, 9, 2);
      if (a.pose === 'arms') { P(r, x - 6, y - 15, 2, 5); P(r, x + 5, y - 15, 2, 5); P(a.skin || '#c98f63', x - 6, y - 17, 2, 2); P(a.skin || '#c98f63', x + 5, y - 17, 2, 2); }
      P(a.skin || '#c98f63', x - 2, y - 17, 5, 5); if (a.fem) { P(a.hair || '#5a3a5a', x - 3, y - 18, 7, 2); P(a.hair || '#5a3a5a', x - 3, y - 16, 1, 6); P(a.hair || '#5a3a5a', x + 3, y - 16, 1, 6); } else { P(a.hair || '#3a2a1a', x - 2, y - 18, 5, 2); if (a.beard) P(a.hair || '#3a2a1a', x - 2, y - 13, 5, 1); }
      P('#1a1410', x + (a.dir > 0 ? 1 : -1), y - 15, 1, 1);
      if (a.mark) { const by = y - 26 + Math.round(Math.sin(tt * 6) * 1); P('#1f2a30', x - 2, by - 1, 5, 8); P(a.markC || '#ffe2a8', x - 1, by, 3, 4); P(a.markC || '#ffe2a8', x - 1, by + 5, 3, 1); }
      if (a.ring) { P('#c94a6a', x - 4, y - 19, 9, 1); P('#e8c84a', x - 3, y - 20, 2, 1); P('#e8c84a', x + 2, y - 20, 2, 1); }
        if (a.crown) { q.strokeStyle = '#7ac46a'; q.lineWidth = 1.5; q.beginPath(); q.ellipse(x + .5, y - 18, 4, 1.6, 0, 0, 7); q.stroke(); P('#ffe2a8', x - 4, y - 19, 1, 1); P('#ffe2a8', x + 4, y - 19, 1, 1); } };
    const finish = (score, good, msg) => { if (p.play !== 'rhythm' && !done) stat('gd', (p.play === 'sort' ? 'w' : '') + p.play + '_' + ID);
      if (done) return; done = true; cancelAnimationFrame(raf); stars = score >= .9 ? 3 : score >= .6 ? 2 : 1; try { const SK = 'paul-stars', S = JSON.parse(localStorage.getItem(SK) || '{}'); const e = S[ID] = S[ID] || {}; const key = p.play || 'g'; if (!(e[key] >= stars)) { e[key] = stars; localStorage.setItem(SK, JSON.stringify(S)); } } catch (e2) {}
      ctrl.innerHTML = ''; const res = el('div', 'result'); res.appendChild(el('div', 'stars', '★'.repeat(stars) + '☆'.repeat(3 - stars))); res.appendChild(el('p', '', msg)); ctrl.appendChild(res);
      const row = el('div', 'row'); const again = el('button', 'btn ghost', '다시 하기'); again.onclick = () => close('again'); const go = el('button', 'btn', '계속'); go.onclick = () => close(good); row.append(again, go); ctrl.appendChild(row); setTimeout(() => go.focus(), 60);
      (good ? sfx.ok : sfx.no)(); if (good) buzz([20, 40, 20]);
    };
    window.__play = { win: () => finish(1, true, '잘했어요!') };
    let last = performance.now(), MS = 1, SPR = 0;
    const loop = (fn) => { const f = () => { const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; if (MS > 1) { q.setTransform(MS, 0, 0, MS, 0, 0); q.imageSmoothingEnabled = false; } fn(dt, (now - t0) / 1000); if (!done) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };

    /* ---- 0. 찬미가 리듬 게임: 실제 노래(Suno)에 맞춰 떨어지는 음표 ---- */
    if (p.play === 'rhythm' && p.song) {
      /* 찬미가 리듬 게임 — 전체 화면, 줄 직접 누르기, 박자 보정, 등급 결과 */
      const RK = 'paul-rhythm', OK_ = 'paul-rhythm-opt', W = 180;
      const opt = Object.assign({ speed: 3, hit: true, off: null }, (() => { try { return JSON.parse(localStorage.getItem(OK_) || '{}'); } catch (e) { return {}; } })());
      const saveOpt = () => { try { localStorage.setItem(OK_, JSON.stringify(opt)); } catch (e) {} };
      const SPF = [0, .7, .85, 1, 1.2, 1.4], BASE = { easy: 104, normal: 128, hard: 156 };
      const DIFF = [['easy', '쉬움'], ['normal', '보통'], ['hard', '어려움']];
      const rec = () => { try { return JSON.parse(localStorage.getItem(RK) || '{}'); } catch (e) { return {}; } };
      const lvOf = (arr, len) => { const ts = new Set(arr.map((n) => n[0])).size, holds = arr.filter((n) => n[2]).length, ch = arr.length - ts; return Math.max(1, Math.min(12, Math.round(ts / len * 3 + holds / len * 4 + ch / len * 6))); };
      const gradeOf = (a) => a >= .95 ? 'S' : a >= .9 ? 'A' : a >= .8 ? 'B' : a >= .6 ? 'C' : 'D';
      let H = 228, HIT = 194, LW = 52, LX0 = 13;
      const LX = (l) => LX0 + l * LW + LW / 2;
      MS = 2; cv.width = W * MS; cv.height = H * MS; cv.classList.add('rhy'); q.imageSmoothingEnabled = false;
      const lay = el('div', 'rlay'); const rj = el('div', 'rj'), rc = el('div', 'rc'), rtop = el('div', 'rtop'); const rprog = el('i', 'rprog'); const rsc = el('b', 'rsc', '0'); const rpz = el('button', 'rpz', 'Ⅱ'); rpz.type = 'button'; rpz.setAttribute('aria-label', '잠시 멈춤');
      const rh = el('div', 'rh', '▲ 파란 막대는 누른 채 위로 쓸어 올려요'); let fSeen = (() => { try { return !!localStorage.getItem('paul-rhythm-flick'); } catch (e) { return true; } })();
      rtop.append(rprog, rsc, rpz); lay.append(rtop, rj, rc, rh); stage.appendChild(lay);
      let map = null, ab = null, actx = null, gain = null, srcN = null, T0 = 0, diff = 'normal', notes = [], N = 0, HT = 0, SP = 116;
      let combo = 0, best = 0, pf = 0, gd = 0, ms = 0, hok = 0, early = 0, late = 0, score = 0, light = 0, playing = false, ended = false, fever = false, shake = 0, jt = 0;
      const hfx = [0, 0, 0], held = [false, false, false], rings = [], ptr = {}, SPK = [], hbar = [0, 0, 0], mfx = [0, 0, 0]; let flash = 0, mflash = 0, msT = 0, msN = 0;
      const spark = (x, y, n, col, up) => { for (let i = 0; i < n; i++) { const a = up ? -Math.PI / 2 + (Math.random() - .5) * 1.1 : Math.random() * Math.PI * 2, v = (up ? 90 : 45) + Math.random() * 70; SPK.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (up ? 0 : 25), life: .45 + Math.random() * .35, col, sz: Math.random() < .3 ? 3 : 2 }); } };
      const off = () => (opt.off == null ? .03 : opt.off);
      const now = () => (actx ? actx.currentTime - T0 - off() : -9);
      const bgI = p.bg ? (() => { const im = new Image(); im.src = '../bg/' + p.bg + '.png'; return im; })() : null, PRISON = !p.bg || p.bg === 'prison';
      const pluck = (l, pfct) => { if (!actx || !opt.hit) return; try { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'triangle'; o.frequency.value = [523.25, 659.25, 783.99][l] * (pfct ? 2 : 1); g.gain.setValueAtTime(pfct ? .06 : .04, actx.currentTime); g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + .16); o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + .18); } catch (e) {} };
      const judge = (txt, cls) => { rj.textContent = txt; rj.className = 'rj ' + cls; void rj.offsetWidth; rj.classList.add('on'); jt = performance.now(); };
      const showCombo = () => { rc.innerHTML = combo >= 3 ? `<b>${combo}</b><small>${fever ? '찬양 모드 · 점수 ×2' : '콤보'}</small>` : ''; rc.className = 'rc' + (fever ? ' fv' : ''); };
      const KY = (y) => .46 + .54 * Math.max(0, Math.min(1.15, y / HIT)), CXm = W / 2, KX = (x, y) => CXm + (x - CXm) * KY(y);
      const quad = (xl, xr, y0, y1) => { q.beginPath(); q.moveTo(KX(xl, y0), y0); q.lineTo(KX(xr, y0), y0); q.lineTo(KX(xr, y1), y1); q.lineTo(KX(xl, y1), y1); q.closePath(); };
      const boom = [0, 0, 0];
      const scene = (t, dt) => {
        q.setTransform(MS, 0, 0, MS, 0, 0); q.imageSmoothingEnabled = false;
        const sx = shake > 0 ? (Math.random() - .5) * shake * 4 : 0, sy = shake > 0 ? (Math.random() - .5) * shake * 4 : 0; shake = Math.max(0, shake - dt * 3);
        q.save(); q.translate(sx, sy);
        P('#0b0d12', -4, -4, W + 8, H + 8);
        if (bgI && bgI.complete && bgI.naturalWidth) { const dw = H * bgI.naturalWidth / bgI.naturalHeight; q.drawImage(bgI, (W - dw) / 2 + Math.sin(t * .2) * 6, 0, dw, H); P(`rgba(6,10,16,${Math.max(.46, .66 - light * .25)})`, 0, 0, W, H); }
        else for (let y = 0; y < H; y += 8) for (let x = ((y / 8) % 2) * 9 - 9; x < W; x += 18) P('#151922', x, y, 17, 7);
        const gr = q.createRadialGradient(W / 2, H - 20, 4, W / 2, H - 20, 30 + light * 200); gr.addColorStop(0, `rgba(255,220,140,${.1 + light * .4})`); gr.addColorStop(1, 'rgba(255,220,140,0)'); q.fillStyle = gr; q.fillRect(0, 0, W, H);
        if (fever) for (let k = 0; k < 5; k++) { const x = (k * 47 + t * 30) % (W + 40) - 20; q.fillStyle = `rgba(255,226,168,${.06 + .04 * Math.sin(t * 4 + k)})`; q.beginPath(); q.moveTo(x, 0); q.lineTo(x + 16, 0); q.lineTo(x - 30, H); q.lineTo(x - 46, H); q.fill(); }
        if (PRISON) for (const cx of [3, W - 7]) for (let k = 0; k < 9; k++) { const xx = light > .85 ? cx + (cx < 50 ? -1 : 1) * k * 1.5 : cx + Math.sin(t * 3 + k) * .6; P(k % 2 ? '#6a6a72' : '#8a8a92', xx, 10 + k * 7, 4, 5); }
        const pulse = map ? Math.max(0, 1 - ((Math.max(0, t) % (60 / map.bpm)) / (60 / map.bpm)) * 2.5) : 0;
        /* DJMAX풍 레일: 안쪽으로 좁아지는 원근 트랙, 빛나는 경계선, 아래 둥근 판정 패드 */
        quad(LX0 - 3, LX0 + 3 * LW + 3, 0, H); q.fillStyle = 'rgba(4,8,16,.62)'; q.fill();
        for (let l = 0; l < 3; l++) { const xl = LX0 + l * LW + 1, xr = xl + LW - 2;
          const gL = q.createLinearGradient(0, 0, 0, HIT); gL.addColorStop(0, 'rgba(60,90,140,0)'); gL.addColorStop(1, held[l] ? 'rgba(255,214,140,.32)' : 'rgba(80,130,190,.16)'); quad(xl, xr, 0, HIT); q.fillStyle = gL; q.fill();
          if (hfx[l] > 0) { const g2 = q.createLinearGradient(0, HIT, 0, HIT - 160); g2.addColorStop(0, `rgba(255,236,190,${hfx[l] * .6})`); g2.addColorStop(1, 'rgba(255,226,168,0)'); quad(xl, xr, HIT - 160, HIT); q.fillStyle = g2; q.fill(); hfx[l] = Math.max(0, hfx[l] - dt * 3.5); } }
        q.save(); q.shadowBlur = 6; for (let k = 0; k <= 3; k++) { const x = LX0 + k * LW; const edge = k === 0 || k === 3; q.shadowColor = fever ? '#ffe2a8' : edge ? '#7ad0ff' : '#4a8ac0'; q.strokeStyle = fever ? `rgba(255,236,190,${edge ? .95 : .5})` : edge ? 'rgba(140,215,255,.95)' : 'rgba(120,170,220,.45)'; q.lineWidth = edge ? 1.6 : .8; q.beginPath(); q.moveTo(KX(x, 0), 0); q.lineTo(KX(x, H), H); q.stroke(); } q.restore();
        for (let k = 1; k < 8; k++) { const ph = ((t * (map ? map.bpm / 60 : 1.6)) % 1), yy = HIT * Math.pow((k - ph) / 7, 1.6); if (yy > 0 && yy < HIT) { q.strokeStyle = `rgba(140,200,255,${.05 + .07 * (yy / HIT)})`; q.lineWidth = .6; q.beginPath(); q.moveTo(KX(LX0, yy), yy); q.lineTo(KX(LX0 + 3 * LW, yy), yy); q.stroke(); } }
        q.save(); q.shadowBlur = 10 + pulse * 8; q.shadowColor = fever ? '#fff0c8' : '#ffcf70'; P(fever ? '#fff4d8' : '#ffd27a', LX0, HIT - 1, 3 * LW, 2.5); q.restore(); P(`rgba(255,210,120,${.12 + pulse * .25})`, LX0, HIT - 6, 3 * LW, 12);
        for (let l = 0; l < 3; l++) { const px = LX(l), py = HIT + Math.min(22, (H - HIT) * .5), r0 = Math.min(13, (H - HIT) * .38);
          const pg = q.createRadialGradient(px, py, 1, px, py, r0); pg.addColorStop(0, held[l] ? 'rgba(255,240,200,.95)' : 'rgba(60,90,130,.7)'); pg.addColorStop(1, held[l] ? 'rgba(255,180,80,.55)' : 'rgba(10,20,36,.8)'); q.fillStyle = pg; q.beginPath(); q.arc(px, py, r0, 0, 7); q.fill();
          q.save(); q.shadowBlur = held[l] ? 12 : 4; q.shadowColor = held[l] ? '#ffd27a' : '#7ad0ff'; q.strokeStyle = held[l] ? '#fff0c8' : 'rgba(140,215,255,.85)'; q.lineWidth = 1.4; q.beginPath(); q.arc(px, py, r0, 0, 7); q.stroke(); q.restore();
          if (boom[l] > 0) { const e = 1 - boom[l], R = 8 + e * 26; q.save(); q.globalCompositeOperation = 'lighter'; const bg2 = q.createRadialGradient(px, HIT, 0, px, HIT, R); bg2.addColorStop(0, `rgba(255,255,240,${boom[l]})`); bg2.addColorStop(.4, `rgba(255,200,110,${boom[l] * .7})`); bg2.addColorStop(1, 'rgba(255,140,60,0)'); q.fillStyle = bg2; q.beginPath(); q.arc(px, HIT, R, 0, 7); q.fill();
            q.strokeStyle = `rgba(255,240,210,${boom[l]})`; q.lineWidth = 1.2; for (let a = 0; a < 4; a++) { const an = Math.PI / 4 + a * Math.PI / 2, L1 = 4 + e * 6, L2 = 10 + e * 22; q.beginPath(); q.moveTo(px + Math.cos(an) * L1, HIT + Math.sin(an) * L1); q.lineTo(px + Math.cos(an) * L2, HIT + Math.sin(an) * L2); q.stroke(); } q.restore(); boom[l] = Math.max(0, boom[l] - dt * 3.2); } }
        { const gv = fever ? 1 : Math.min(1, combo / 30); P('rgba(4,8,16,.7)', 6, 4, W - 12, 4); const gg = q.createLinearGradient(6, 0, W - 6, 0); gg.addColorStop(0, '#5ac8ff'); gg.addColorStop(.6, '#ffd27a'); gg.addColorStop(1, '#ff8a5a'); q.fillStyle = gg; q.fillRect(6.5, 4.5, (W - 13) * gv, 3); if (fever) { P('rgba(255,255,255,.6)', 6.5 + ((t * 80) % (W - 20)), 4.5, 6, 3); } }
        for (const r of rings) { r.a -= dt * 2.2; r.r += dt * 60; if (r.a > 0) { q.strokeStyle = `rgba(255,226,168,${r.a})`; q.lineWidth = 2; q.beginPath(); q.arc(r.x, HIT, r.r, 0, 7); q.stroke(); } } for (let k = rings.length - 1; k >= 0; k--) if (rings[k].a <= 0) rings.splice(k, 1);
        for (let l = 0; l < 3; l++) { const x = LX0 + l * LW + 2, w = LW - 4;
          if (hbar[l] > 0) { const e = 1 - hbar[l]; q.fillStyle = `rgba(255,248,220,${hbar[l] * .9})`; q.fillRect(x - e * 6, HIT - 5 - e * 6, w + e * 12, 10 + e * 12); hbar[l] = Math.max(0, hbar[l] - dt * 4); }
          if (mfx[l] > 0) { const g4 = q.createLinearGradient(0, HIT + 10, 0, HIT - 120); g4.addColorStop(0, `rgba(228,90,80,${mfx[l] * .45})`); g4.addColorStop(1, 'rgba(228,90,80,0)'); q.fillStyle = g4; q.fillRect(x, HIT - 120, w, 130); mfx[l] = Math.max(0, mfx[l] - dt * 3); } }
        for (const k of SPK) { k.life -= dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 160 * dt; k.vx *= .97; if (k.life > 0) { q.globalAlpha = Math.min(1, k.life * 2.5); P(k.col, k.x, k.y, k.sz, k.sz); if (k.sz > 2) { P(k.col, k.x - 1, k.y + 1, 5, 1); } q.globalAlpha = 1; } } for (let k = SPK.length - 1; k >= 0; k--) if (SPK[k].life <= 0) SPK.splice(k, 1);
        if (held.some(Boolean) && fever) for (let l = 0; l < 3; l++) if (held[l] && Math.random() < .5) spark(LX(l) + (Math.random() - .5) * 30, HIT, 1, '#ffe2a8', true);
        if (fever) { const fx = (t * 120) % (W + 60) - 30; q.fillStyle = 'rgba(255,240,200,.18)'; q.fillRect(fx, HIT - 2, 30, 4); }
        if (flash > 0) { q.fillStyle = `rgba(255,246,220,${flash * .55})`; q.fillRect(0, 0, W, H); flash = Math.max(0, flash - dt * 2.4); }
        if (mflash > 0) { const g5 = q.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .75); g5.addColorStop(0, 'rgba(200,40,40,0)'); g5.addColorStop(1, `rgba(200,40,40,${mflash * .5})`); q.fillStyle = g5; q.fillRect(0, 0, W, H); mflash = Math.max(0, mflash - dt * 2.5); }
        if (msT > 0) { msT -= dt; const a = Math.min(1, msT * 2), sc3 = 1 + (1.2 - Math.min(1.2, msT)) * .25; q.save(); q.translate(W / 2, H * .38); q.scale(sc3, sc3); q.globalAlpha = a; q.textAlign = 'center'; q.font = '900 22px sans-serif'; q.lineWidth = 4; q.strokeStyle = '#3a2410'; q.strokeText(msN + ' 콤보!', 0, 0); q.fillStyle = '#ffe2a8'; q.fillText(msN + ' 콤보!', 0, 0); q.restore(); q.globalAlpha = 1; }
        if (light > .45 || fever) for (let i2 = 0; i2 < (fever ? 8 : 4); i2++) { const yy = HIT - 30 - ((t * 18 + i2 * 14) % 100); const xx = W / 2 + Math.sin(t * 2 + i2 * 1.7) * (30 + i2 * 5); P('#ffe2a8', xx, yy, 2, 3); P('#ffe2a8', xx + 2, yy - 3, 1, 3); }
        q.restore();
      };
      const drawNote = (n, y, t) => {
        const ky = KY(y), x = KX(LX(n.l), y), near = Math.abs(n.t - t) < .15, bw = (LW - 8) * ky, bh = 4 + 4 * ky, x0 = x - bw / 2, yy = y - bh / 2;
        const gold = fever || near, base = n.f ? (gold ? '#dff3ff' : '#8fd0ff') : gold ? '#ffe2a8' : '#f4ecdd', edge = n.f ? '#3a7ab0' : '#b8862e';
        if (n.d) { const tailY = HIT - (n.t + n.d - t) * SP, top = Math.max(-10, tailY), bot = n.st === 3 ? HIT : y, hw = 26;
          if (bot > top) { const on = n.st === 3, cx0 = LX(n.l); quad(cx0 - hw / 2 - 1, cx0 + hw / 2 + 1, top, bot); q.fillStyle = '#1a1410'; q.fill(); const g3 = q.createLinearGradient(0, top, 0, bot); g3.addColorStop(0, on ? 'rgba(255,240,200,.95)' : 'rgba(244,236,221,.35)'); g3.addColorStop(1, on ? 'rgba(255,200,110,.95)' : 'rgba(226,182,92,.6)'); quad(cx0 - hw / 2, cx0 + hw / 2, top, bot); q.fillStyle = g3; q.fill(); if (on) { q.save(); q.globalCompositeOperation = 'lighter'; q.shadowBlur = 10; q.shadowColor = '#ffd27a'; quad(cx0 - 3, cx0 + 3, top, bot); q.fillStyle = 'rgba(255,250,230,.5)'; q.fill(); q.restore(); }
            P(on ? '#fff8e0' : 'rgba(255,255,255,.35)', x - hw / 2 + 2, top, 2, bot - top); if (on) for (let k = 0; k < 3; k++) P('rgba(255,255,255,.8)', x - hw / 2 + 4 + ((t * 60 + k * 9) % (hw - 8)), top + ((t * 140 + k * 37) % Math.max(1, bot - top)), 2, 4);
            { const kt = KY(top), tx2 = KX(LX(n.l), top), tw = (LW - 8) * kt; P(edge, tx2 - tw / 2, top - 3, tw, 5); P(base, tx2 - tw / 2 + 1, top - 2, tw - 2, 3); } }
          if (n.st === 3) { const gl = .5 + Math.sin(t * 30) * .3; P(`rgba(255,240,200,${gl})`, x0 - 3, HIT - 6, bw + 6, 12); P('#fff8e0', x0, HIT - 4, bw, 8); return; } }
        q.save(); q.shadowBlur = near || fever ? 10 : 5; q.shadowColor = n.f ? '#7ad0ff' : '#ffcf70'; P(n.f ? 'rgba(159,214,255,.35)' : 'rgba(255,226,168,.3)', x0 - 1, yy - 1, bw + 2, bh + 2); q.restore();
        P('#1a1410', x0 - 1, yy - 1, bw + 2, bh + 2); P(edge, x0, yy, bw, bh); P(base, x0 + 1, yy + 1, bw - 2, bh - 3); P('#ffffff', x0 + 2, yy + 1, bw - 4, 1);
        if (n.f) { const bob = Math.round(Math.sin(t * 14) * 1.5); for (let k = 0; k < 2; k++) { const ay = yy - 5 - k * 4 + bob; P('#0e1a26', x - 6, ay, 12, 3); P(gold ? '#ffffff' : '#bfe6ff', x - 4, ay, 8, 2); P(gold ? '#ffffff' : '#bfe6ff', x - 1, ay - 2, 2, 2); } }
      };
      const setFull = (on) => { $('ovl').classList.toggle('rhyfs', on); box.classList.toggle('rhyfs', on); if (on) box.classList.remove('rmenu');
        if (on) { const vw = Math.max(320, innerWidth), vh = Math.max(480, innerHeight); H = Math.round(Math.min(460, Math.max(300, W * vh / vw))); } else H = 228;
        HIT = Math.round(H * (on ? .8 : .85)); cv.height = H * MS; q.imageSmoothingEnabled = false; lay.style.display = on ? '' : 'none'; };
      setFull(false);
      /* ---- 시작 메뉴: 난이도(Lv·최고 등급), 박자 맞추기, 속도, 타격음 ---- */
      const menu = () => {
        playing = false; setFull(false); ctrl.innerHTML = ''; st.textContent = ''; const R = (rec()[p.song] || {});
        { const dp = box.querySelector(':scope > p.mut'); if (dp) dp.style.display = ''; }
        const wrap = el('div', 'rdiff'); for (const [k, nm] of DIFF) { const b = el('button', 'btn ghost'); const r = R[k]; const lv = map ? lvOf(map[k], map.len) : ''; const top = el('div', 'rd1'); top.append(el('b', '', nm), el('span', 'lv', 'Lv.' + lv)); if (r) top.appendChild(el('span', 'gr g' + (r.grade || gradeOf(r.acc)), r.grade || gradeOf(r.acc))); const sm = el('small', '', r ? `최고 ${Math.round(r.acc * 100)}%` : '아직 기록 없음'); if (r) { sm.appendChild(el('span', 'rpt', ` · ${r.score || 0}점`)); if (r.fc) sm.appendChild(document.createTextNode(' · 풀콤보')); } b.append(top, sm); b.onclick = () => go(k); wrap.appendChild(b); }
        const setRow = el('div', 'rset');
        const cal = el('button', 'btn ghost', opt.off == null ? '박자 맞추기 · 처음이면 꼭!' : `박자 맞추기 · ${Math.round(opt.off * 1000)}ms`); if (opt.off == null) cal.classList.add('hl'); cal.onclick = calibrate;
        const spd = el('button', 'btn ghost', `막대 속도 ${opt.speed}`); spd.onclick = () => { opt.speed = opt.speed % 5 + 1; saveOpt(); spd.textContent = `막대 속도 ${opt.speed}`; };
        const hs = el('button', 'btn ghost', opt.hit ? '타격음 켬' : '타격음 끔'); hs.onclick = () => { opt.hit = !opt.hit; saveOpt(); hs.textContent = opt.hit ? '타격음 켬' : '타격음 끔'; };
        setRow.append(cal, spd, hs);
        ctrl.append(wrap, setRow);
        if (Q.get('album')) { const bk = el('button', 'btn ghost', '← 찬미가 앨범으로'); bk.onclick = () => { try { parent.postMessage({ paul: 'album' }, '*'); } catch (e) {} }; ctrl.appendChild(bk); }
        scene(0, 0); hud.innerHTML = '<span style="flex:1;text-align:center;line-height:1.45"><i class="nw">줄을 직접 누르세요 · 긴 막대는 끝까지</i><br><b class="nw" style="color:#9fd6ff">▲ 파란 막대는 눌러서 위로 쓸기</b><br><i class="nw">30콤보 = 찬양 모드</i></span>'; box.classList.add('rmenu');
      };
      /* ---- 박자 맞추기: 똑똑 소리에 맞춰 8번 누르면 이어폰 지연을 잰다 ---- */
      const calibrate = () => {
        ctrl.innerHTML = ''; const pad = el('button', 'rcal'); pad.type = 'button'; pad.append(el('b', '', '똑, 똑 소리에 맞춰 여기를 누르세요'), el('small', '', '평소 쓰는 이어폰을 낀 채로 해 주세요')); const msg = el('p', 'mut', ''); ctrl.append(pad, msg);
        let cx = null; try { cx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { msg.textContent = '소리를 켤 수 없어요.'; return; }
        const IV = .6, n = 14, t0 = cx.currentTime + .8, taps = [];
        for (let k = 0; k < n; k++) { const o = cx.createOscillator(), g = cx.createGain(); o.type = 'square'; o.frequency.value = k % 4 ? 880 : 1320; g.gain.setValueAtTime(.0001, t0 + k * IV); g.gain.exponentialRampToValueAtTime(.12, t0 + k * IV + .005); g.gain.exponentialRampToValueAtTime(.0001, t0 + k * IV + .08); o.connect(g); g.connect(cx.destination); o.start(t0 + k * IV); o.stop(t0 + k * IV + .1); }
        pad.addEventListener('pointerdown', (e) => { e.preventDefault(); taps.push(cx.currentTime); pad.classList.add('hit'); setTimeout(() => pad.classList.remove('hit'), 80); });
        setTimeout(() => {
          const d = []; for (const tt of taps) { const k = Math.round((tt - t0) / IV); if (k >= 3 && k < n) { const x = tt - (t0 + k * IV); if (Math.abs(x) < .3) d.push(x); } }
          try { cx.close(); } catch (e) {}
          if (d.length < 5) { msg.textContent = '누른 횟수가 모자라요. 다시 해 볼까요?'; const again = el('button', 'btn', '다시 하기'); again.onclick = calibrate; const bk = el('button', 'btn ghost', '돌아가기'); bk.onclick = menu; ctrl.append(again, bk); return; }
          d.sort((a, b) => a - b); const med = d[Math.floor(d.length / 2)]; opt.off = Math.max(-.1, Math.min(.4, med)); saveOpt();
          msg.textContent = `맞췄어요! 지연 ${Math.round(opt.off * 1000)}ms. ${opt.off > .12 ? '블루투스 이어폰처럼 소리가 늦게 들리네요. 이제 박자에 맞게 판정해요.' : '소리가 거의 바로 들려요.'}`;
          const ok = el('button', 'btn', '좋아요'); ok.onclick = menu; ctrl.appendChild(ok);
        }, (n * IV + 1.4) * 1000);
      };
      const breakC = () => { if (combo >= 10) mflash = 1; else mflash = Math.max(mflash, .45); shake = Math.max(shake, .4); combo = 0; showCombo(); if (fever) { fever = false; judge('찬양 모드 끝', 'ms'); } };
      const addC = () => { combo++; best = Math.max(best, combo); if (combo % 25 === 0) { msN = combo; msT = 1.2; flash = .7; rings.push({ x: W / 2, r: 10, a: 1 }); for (let l = 0; l < 3; l++) spark(LX(l), HIT, 10, '#ffe2a8', true); } if (combo === 30 && !fever) { fever = true; shake = 1.2; judge('찬양 모드!', 'fv'); buzz([30, 40, 30]); } showCombo(); };
      const tap = (l, pid) => {
        if (!playing || ended) return; hfx[l] = 1; const t = now(); let n = null, bd = 9;
        for (const o of notes) { if (o.st || o.l !== l) continue; const d = Math.abs(o.t - t); if (d < bd) { bd = d; n = o; } }
        const mult = fever ? 2 : 1;
        if (!n || bd > .2) return;
        if (n.f && pid !== 'kb' && bd < .15) { n.st = 4; n.pt = t; n.pid = pid; n.pw = performance.now(); return; }
        const isEarly = n.t - t > 0;
        if (bd < .075) { pf++; addC(); score += (100 + Math.min(combo, 50) * 2) * mult; light = Math.min(1, light + .03); judge('완벽', 'pf'); burst(LX(l), HIT, '#ffe2a8', 10); spark(LX(l), HIT, 14, fever ? '#fff4c0' : '#ffd27a'); spark(LX(l), HIT, 4, '#ffffff', true); hbar[l] = 1; boom[l] = 1; rings.push({ x: LX(l), r: 4, a: .9 }); pluck(l, true); buzz(8); }
        else if (bd < .15) { gd++; isEarly ? early++ : late++; addC(); score += (60 + Math.min(combo, 50)) * mult; light = Math.min(1, light + .015); judge(isEarly ? '좋아요 · 빨라요' : '좋아요 · 느려요', 'gd'); burst(LX(l), HIT, '#f4ecdd', 5); spark(LX(l), HIT, 6, '#f4ecdd'); hbar[l] = .6; boom[l] = .6; pluck(l, false); }
        else { n.st = -1; ms++; if (n.d) ms++; isEarly ? early++ : late++; breakC(); light = Math.max(0, light - .05); judge(isEarly ? '너무 빨라요' : '너무 느려요', 'ms'); mfx[l] = 1; return; }
        n.st = n.d ? 3 : (bd < .075 ? 2 : 1);
        if (notes.some((o) => o !== n && Math.abs(o.t - n.t) < .01)) shake = Math.max(shake, .5);
      };
      const flickDone = (n, swiped) => { const bd = Math.abs(n.t - n.pt), mult = fever ? 2 : 1, isEarly = n.t - n.pt > 0; n.st = 2;
        if (swiped && bd < .1) { pf++; addC(); score += (130 + Math.min(combo, 50) * 2) * mult; light = Math.min(1, light + .04); judge('완벽 ↑', 'pf'); burst(LX(n.l), HIT - 10, '#bfe6ff', 14); spark(LX(n.l), HIT, 18, '#bfe6ff', true); hbar[n.l] = 1; boom[n.l] = 1; rings.push({ x: LX(n.l), r: 6, a: 1 }); pluck(n.l, true); buzz(12); shake = Math.max(shake, .35); }
        else { gd++; isEarly ? early++ : late++; addC(); score += (60 + Math.min(combo, 50)) * mult; judge(swiped ? '좋아요 ↑' : '위로 쓸어 올려요!', 'gd'); burst(LX(n.l), HIT, '#bfe6ff', 5); pluck(n.l, false); } };
      const flickMove = (pid) => { for (const n of notes) if (n.st === 4 && n.pid === pid) flickDone(n, true); };
      const flickUp = (pid) => { for (const n of notes) if (n.st === 4 && n.pid === pid) flickDone(n, false); };
      const holdOK = (n) => { n.st = 2; hok++; spark(LX(n.l), HIT, 16, '#ffe2a8', true); hbar[n.l] = 1; boom[n.l] = 1; score += 80 * (fever ? 2 : 1); judge('끝까지!', 'pf'); rings.push({ x: LX(n.l), r: 4, a: .9 }); pluck(n.l, true); };
      const release = (l) => { held[l] = false; if (!playing) return; const t = now(); for (const n of notes) { if (n.st === 3 && n.l === l) { if (t >= n.t + n.d - .16) holdOK(n); else { n.st = -1; ms++; breakC(); judge('손을 뗐어요', 'ms'); mfx[l] = 1; } } } };
      const press = (l, pid) => { held[l] = true; tap(l, pid == null ? 'kb' : pid); };
      const stopAudio = () => { try { if (gain) { gain.gain.cancelScheduledValues(actx.currentTime); gain.gain.setTargetAtTime(0, actx.currentTime, .3); } const a = actx, sN = srcN; setTimeout(() => { try { sN.stop(); a.close(); } catch (e) {} }, 1200); } catch (e) {} };
      const end = () => {
        if (ended) return; ended = true; playing = false; stopAudio(); setFull(false);
        if (window.PaulMusic) PaulMusic.mute(false);
        const acc = (N + HT) ? (pf + gd * .6 + hok) / (N + HT) : 0, grade = gradeOf(acc), fc = ms === 0, ap = fc && gd === 0;
        const R = rec(); R[p.song] = R[p.song] || {}; const old = R[p.song][diff]; const nb = !old || score > (old.score || 0); if (nb) R[p.song][diff] = { acc: Math.max(acc, old ? old.acc : 0), stars: acc >= .9 ? 3 : acc >= .6 ? 2 : 1, score, combo: best, grade: (old && old.acc > acc) ? old.grade : grade, fc: fc || !!(old && old.fc) }; else if (fc && !old.fc) R[p.song][diff].fc = true; try { localStorage.setItem(RK, JSON.stringify(R)); } catch (e) {}
        const MS = p.msgs || ['한밤의 감옥이 노래로 가득 찼어요. 다른 수인들이 숨죽여 듣고 있어요.', '떨렸지만 끝까지 불렀어요. 그 노래를 누군가 듣고 있었어요.', '목소리가 자꾸 끊겼어요. 그래도 실라스가 곁에서 계속 불러요.'];
        rj.className = 'rj'; rc.innerHTML = '';
        finish(acc, acc >= .5, acc >= .9 ? MS[0] : acc >= .5 ? MS[1] : MS[2]);
        const res = ctrl.querySelector('.result'); if (res) {
          const g = el('div', 'rgrade'); g.append(el('b', 'g' + grade, grade)); if (ap) g.appendChild(el('span', 'badge ap', '올퍼펙트!')); else if (fc) g.appendChild(el('span', 'badge fc', '풀콤보!')); if (nb) g.appendChild(el('span', 'badge nb', '새 기록'));
          const sc2 = el('div', 'rscore'); sc2.append(el('b', '', score.toLocaleString()), el('small', '', `정확도 ${Math.round(acc * 100)}% · 최고 콤보 ${best}`));
          const tot = Math.max(1, pf + gd + ms + hok); const bar = el('div', 'rbar'); for (const [v, c] of [[pf + hok, 'p'], [gd, 'g'], [ms, 'm']]) { const i3 = el('i', c); i3.style.width = (v / tot * 100) + '%'; bar.appendChild(i3); }
          const cnt = el('div', 'rcnt'); cnt.innerHTML = `<span>완벽 <b>${pf}</b></span><span>좋아요 <b>${gd}</b></span><span>롱노트 <b>${hok}/${HT}</b></span><span>놓침 <b>${ms}</b></span><span>빨라요 <b>${early}</b></span><span>느려요 <b>${late}</b></span>`;
          res.prepend(g, sc2, bar, cnt);
          if (Q.get('try') === 'rhythm') { const wc = mgWordCard(p.cite); if (wc) { wc.style.margin = '8px 0 4px'; const wp = wc.querySelector('p'); if (wp) { const fold = (on) => { wp.style.cssText = 'font-size:15px;margin:4px 0' + (on ? ';display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden' : ''); wc.setAttribute('aria-expanded', on ? 'false' : 'true'); }; fold(true); { const sm = wc.querySelectorAll('small'); if (sm.length > 1) { sm[0].textContent += ' · ' + sm[sm.length - 1].textContent; sm[sm.length - 1].remove(); } } wc.style.cursor = 'pointer'; wc.tabIndex = 0; wc.onclick = () => fold(wc.getAttribute('aria-expanded') === 'true'); } res.appendChild(wc); } }
          if (early + late >= 8 && Math.abs(early - late) > (early + late) * .5) res.appendChild(el('small', 'rtip', early > late ? '자꾸 빨리 눌러요. “박자 맞추기”를 다시 해 보세요.' : '자꾸 늦게 눌러요. 블루투스 이어폰이면 “박자 맞추기”를 다시 해 보세요.'));
          const again = ctrl.querySelector('.row .btn.ghost'); if (again) again.textContent = '다시 하기 ↻';
        }
      };
      let pauseEl = null;
      const pause = () => { if (!playing || ended || !actx) return; playing = false; try { actx.suspend(); } catch (e) {} pauseEl = el('div', 'rpause'); const c1 = el('button', 'btn', '계속하기'), c2 = el('button', 'btn ghost', '처음부터'), c3 = el('button', 'btn ghost', '그만하기'); pauseEl.append(el('b', '', '잠시 멈춤'), c1, c2, c3); lay.appendChild(pauseEl);
        c1.onclick = () => { pauseEl.remove(); pauseEl = null; let k = 3; judge('3', 'gd'); const iv = setInterval(() => { k--; if (k > 0) judge(String(k), 'gd'); else { clearInterval(iv); rj.className = 'rj'; try { actx.resume(); } catch (e) {} playing = true; } }, 600); };
        c2.onclick = () => { pauseEl.remove(); pauseEl = null; ended = true; stopAudio(); ended = false; go(diff); };
        c3.onclick = () => { pauseEl.remove(); pauseEl = null; ended = true; stopAudio(); ended = false; if (window.PaulMusic) PaulMusic.mute(false); menu(); }; };
      rpz.onclick = (e) => { e.stopPropagation(); pause(); };
      document.addEventListener('visibilitychange', function vc() { if (done) { document.removeEventListener('visibilitychange', vc); return; } if (document.hidden) pause(); });
      const go = async (k) => {
        diff = k; ctrl.innerHTML = ''; st.textContent = '노래 준비 중…'; cancelAnimationFrame(raf);
        try { actx = new (window.AudioContext || window.webkitAudioContext)(); const b = await actx.decodeAudioData(ab.slice(0)); gain = actx.createGain(); gain.gain.value = 0; gain.connect(actx.destination); srcN = actx.createBufferSource(); srcN.buffer = b; srcN.connect(gain);
          T0 = actx.currentTime + 2.6; srcN.start(T0, map.start, map.len + .5); gain.gain.setValueAtTime(0, T0); gain.gain.linearRampToValueAtTime(.95, T0 + .8); gain.gain.setValueAtTime(.95, T0 + map.len - 2); gain.gain.linearRampToValueAtTime(0, T0 + map.len);
        } catch (e) { st.textContent = '소리를 켤 수 없어요. 간단한 방식으로 할게요.'; p.song = null; setTimeout(() => close('again'), 900); return; }
        if (window.PaulMusic) PaulMusic.mute(true); if (window.PaulSFX) PaulSFX.only([]);
        setFull(true); SP = BASE[k] * SPF[opt.speed] * (H / 228);
        const PERM = laneShuffle(); /* 할 때마다 줄 배치를 바꾼다(박자는 노래 그대로, 6가지 중 하나 · 지난번과 다르게) */ notes = map[k].map(([t, l, d]) => ({ t, l: PERM[l] != null ? PERM[l] : l, d: d > 0 ? d : 0, f: d < 0, st: 0 })); N = notes.length; HT = notes.filter((n) => n.d).length; combo = best = pf = gd = ms = hok = early = late = score = 0; light = 0; fever = false; ended = false; playing = true; st.textContent = ''; showCombo(); rj.className = 'rj';
        hud.innerHTML = '';
        last = performance.now(); done = false;
        loop((dt) => {
          const t = now(); scene(Math.max(0, t), dt);
          if (t < 0 && playing) { const c = Math.ceil(-t - .2); if (c >= 1 && c <= 3 && rj.textContent !== String(c)) judge(String(c), 'cd'); }
          for (const n of notes) {
            if (!fSeen && n.f && !n.st && n.t - t < 1.6 && n.t > t) { fSeen = true; try { localStorage.setItem('paul-rhythm-flick', '1'); } catch (e) {} rh.classList.add('on'); setTimeout(() => rh.classList.remove('on'), 2600); }
            if (n.st === 4) { if (performance.now() - n.pw > 380) flickDone(n, false); else drawNote(n, HIT, t); continue; }
            if (n.st === 3) { if (t >= n.t + n.d) holdOK(n); else { if (Math.floor(t * 12) % 2) burst(LX(n.l), HIT, '#ffe2a8', 1); drawNote(n, HIT, t); } continue; }
            if (n.st) continue; const y = HIT - (n.t - t) * SP; if (y < -16 - (n.d || 0) * SP) continue;
            if (playing && t - n.t > .2) { n.st = -1; ms++; if (n.d) ms++; late++; mfx[n.l] = 1; breakC(); light = Math.max(0, light - .04); judge('놓침', 'ms'); continue; }
            drawNote(n, y, t);
          }
          drawParts(dt);
          if (performance.now() - jt > 520 && rj.classList.contains('on') && !/^\d$/.test(rj.textContent)) rj.classList.remove('on');
          rsc.textContent = score.toLocaleString(); rprog.style.width = Math.max(0, Math.min(100, t / map.len * 100)) + '%';
          if (playing && (t > map.len - .2 || (notes.every((o) => o.st && o.st !== 3) && t > notes[N - 1].t + (notes[N - 1].d || 0) + 1))) end();
        });
      };
      window.__rhy = { now, tap: press, release, flick: (l) => { press(l, 'bot'); flickMove('bot'); }, get notes() { return notes; }, get playing() { return playing; }, end: () => end() };
      const laneAt = (e) => { const r = cv.getBoundingClientRect(); const xx = (e.clientX - r.left) / r.width * W; return Math.max(0, Math.min(2, Math.floor((xx - LX0) / LW))); };
      const py0 = {}; cv.addEventListener('pointerdown', (e) => { if (!playing) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (e2) {} const l = laneAt(e); ptr[e.pointerId] = l; py0[e.pointerId] = e.clientY; press(l, e.pointerId); });
      cv.addEventListener('pointermove', (e) => { if (py0[e.pointerId] != null && py0[e.pointerId] - e.clientY > 22) { flickMove(e.pointerId); py0[e.pointerId] = null; } });
      for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, (e) => { if (py0[e.pointerId] != null && py0[e.pointerId] - e.clientY > 22) flickMove(e.pointerId); else flickUp(e.pointerId); delete py0[e.pointerId]; const l = ptr[e.pointerId]; if (l != null) { delete ptr[e.pointerId]; if (!Object.values(ptr).includes(l)) release(l); } });
      const KM = { a: 0, s: 1, d: 2, j: 0, k: 1, l: 2, ArrowLeft: 0, ArrowDown: 1, ArrowRight: 2 };
      document.addEventListener('keydown', function kd(e) { if (done && !playing) { if (ended) document.removeEventListener('keydown', kd); return; } if (e.key === 'Escape' || e.key === 'p') { pause(); return; } const k = KM[e.key]; if (k !== undefined && playing) { e.preventDefault(); if (!e.repeat) press(k); } });
      document.addEventListener('keyup', function ku(e) { const k = KM[e.key]; if (k !== undefined && playing) release(k); });
      window.__play = { win: () => finish(1, true, '잘했어요!') };
      st.textContent = '노래를 불러오는 중…'; scene(0, 0);
      Promise.all([fetch('../rhythm/' + p.song + '.json').then((r) => r.json()), fetch('../audio/' + p.song + '.mp3').then((r) => r.arrayBuffer())])
        .then(([m, b]) => { map = m; ab = b; menu(); })
        .catch(() => { st.textContent = '노래를 불러오지 못했어요. 간단한 방식으로 할게요.'; p.song = null; setTimeout(() => close('again'), 900); });
    }
    else if (p.play === 'rhythm') {
      const pat = [0, 1, 2, 1, 0, 2, 1, 1, 0, 2, 0, 1, 2, 2, 1, 0, 1, 2], N = Math.min(pat.length, (p.n || 10) + 6), SPD = 46, HIT = 92;
      const PERM = laneShuffle(); const notes = pat.slice(0, N).map((l, i) => ({ l: PERM[l], t: 1.6 + i * .62 - (i > 9 ? (i - 9) * .05 : 0), st: 0 }));
      let combo = 0, best = 0, perfect = 0, good2 = 0, miss = 0, light = 0, ct = 0, hold = 0;
      /* 잠깐 나갔다 오기: 자기 시계(ct)로 움직여 화면이 꺼진 동안 멈추고, 돌아오면 1.5초 '다시 시작' 뒤 이어서 */
      document.addEventListener('visibilitychange', function vs() { if (done) { document.removeEventListener('visibilitychange', vs); return; } if (!document.hidden) hold = Math.max(hold, 1.5); });
      window.__mgFrz = () => hold > 0;
      const lanes = ['왼쪽', '가운데', '오른쪽'];
      const tap = (l) => { if (done || hold > 0) return; const now = ct; const n = notes.filter((o) => !o.st && o.l === l).sort((a, b) => Math.abs(a.t - now) - Math.abs(b.t - now))[0]; const x = 20 + l * 60;
        if (n && Math.abs(n.t - now) < .2) { const pf = Math.abs(n.t - now) < .09; n.st = pf ? 2 : 1; combo++; best = Math.max(best, combo); if (pf) perfect++; else good2++; light = Math.min(1, light + (pf ? .07 : .045)); tone([523, 659, 784][l] * (pf ? 1 : .99), .18, 'triangle', .05); pop(pf ? '완벽!' : '좋아요', pf ? 'pf' : 'gd', 18 + l * 32, 62); burst(28 + l * 52, HIT, pf ? '#ffe2a8' : '#f4ecdd', pf ? 10 : 6); buzz(10); if (combo > 0 && combo % 5 === 0) pop(combo + ' 연속!', 'cb', 50, 18); }
        else { combo = 0; sfx.no(); pop('놓침', 'ms', 18 + l * 32, 62); } };
      const row = el('div', 'lanes'); for (let l = 0; l < 3; l++) { const b = el('button', 'lane', '♪'); b.setAttribute('aria-label', lanes[l] + ' 음 부르기'); b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 120); tap(l); }); row.appendChild(b); } ctrl.appendChild(row);
      cv.addEventListener('pointerdown', (e) => { const r = cv.getBoundingClientRect(); tap(Math.min(2, Math.floor((e.clientX - r.left) / r.width * 3))); });
      document.addEventListener('keydown', function kd(e) { if (done) { document.removeEventListener('keydown', kd); return; } const k = { a: 0, s: 1, d: 2, ArrowLeft: 0, ArrowDown: 1, ArrowRight: 2 }[e.key]; if (k !== undefined) { e.preventDefault(); tap(k); } });
      loop((dt) => { if (document.hidden) hold = Math.max(hold, 1.5); else if (hold > 0) hold -= dt; else ct += dt; const now = ct;
        P('#0b0d12', 0, 0, 160, 112);
        for (let y = 0; y < 112; y += 7) for (let x = (y / 7 % 2) * 8; x < 160; x += 16) P('#161a22', x, y, 15, 6);
        const gr = q.createRadialGradient(80, 96, 4, 80, 96, 20 + light * 110); gr.addColorStop(0, `rgba(255,220,140,${.15 + light * .45})`); gr.addColorStop(1, 'rgba(255,220,140,0)'); q.fillStyle = gr; q.fillRect(0, 0, 160, 112);
        for (let l = 0; l < 3; l++) { P('rgba(244,236,221,.06)', 8 + l * 52, 0, 40, 112); P('#e2b65c', 10 + l * 52, HIT, 36, 2); P('rgba(226,182,92,.25)', 10 + l * 52, HIT - 3, 36, 8); }
        for (const n of notes) { if (n.st) continue; const y = HIT - (n.t - now) * SPD; if (y < -10) continue; if (y > HIT + 14) { n.st = -1; miss++; combo = 0; pop('놓침', 'ms', 18 + n.l * 32, 62); continue; } const x = 28 + n.l * 52; P('rgba(255,226,168,.25)', x - 5, y - 5, 10, 10); P('#f4ecdd', x - 3, y - 2, 5, 4); P('#f4ecdd', x + 1, y - 9, 1, 8); P('#f4ecdd', x + 2, y - 9, 3, 1); }
        // 노래하는 두 사람
        const bob = Math.floor(now * 4) % 2; for (const [x, c] of [[66, '#8a5a3a'], [92, '#7a4a3a']]) { P(c, x - 4, 100 - bob, 8, 10); P('#d8a07a', x - 3, 94 - bob, 6, 6); P('#3a2a1a', x - 3, 98 - bob, 6, 2); P('#8a8a8a', x - 5, 108, 10, 2); }
        if (light > .5) for (let i = 0; i < 3; i++) { const yy = 80 - ((now * 20 + i * 12) % 40); P('#ffe2a8', 74 + Math.sin(now * 3 + i) * 10, yy, 2, 3); }
        drawParts(dt);
        if (hold > 0) { P('rgba(11,13,18,.6)', 0, 40, 160, 30); q.fillStyle = '#ffe2a8'; q.font = 'bold 12px sans-serif'; q.textAlign = 'center'; q.fillText('다시 시작 ' + Math.ceil(hold), 80, 59); q.textAlign = 'left'; }
        hud.innerHTML = `<span>콤보 <b>${combo}</b></span><span>완벽 <b>${perfect}</b></span><span>남은 음 <b>${notes.filter((o) => !o.st).length}</b></span>`;
        if (notes.every((o) => o.st)) { const sc = (perfect + good2 * .7) / N; finish(sc, sc >= .5, sc >= .9 ? '어둠 속에 노래가 울려 퍼졌어요. 다른 수인들이 귀를 기울여요.' : sc >= .5 ? '떨렸지만 끝까지 불렀어요. 그 노래를 누군가 듣고 있어요.' : (p.ok || '목소리가 자꾸 끊겼어요. 그래도 노래는 멈추지 않았어요.')); }
      });
    }
    /* ---- 4. 말씀 잇기: 두루마리 ---- */
    else if (window.PaulMinis && window.PaulMinis[p.play] && p.play !== 'basket') { /* 장마다 하나씩 더한 새 놀이(minis.js) */ window.__mgMusic = '';
      const W = 192, H = 112; MS = 3; SPR = 3; cv.width = W * MS; cv.height = H * MS; cv.classList.add('wide'); q.imageSmoothingEnabled = false;
      window.PaulMinis[p.play]({ p, W, H, cv, q, P, pop, burst, drawParts, fig, hud, ctrl, el, finish, loop, buzz, sfx, tone });
    }
    else if (['dash', 'carry', 'sneak', 'leak', 'lamps', 'doubt', 'basket'].includes(p.play)) { window.__mgMusic = '';
      /* 3~6장 미니게임: 군중 헤치고 달리기 / 바오로 부축하기 / 경비병 피해 걷기 */
      const W = 192, H = 112, G = p.play; MS = 2; SPR = 2; cv.width = W * MS; cv.height = H * MS; cv.classList.add('wide'); q.imageSmoothingEnabled = false;
      const bgI = new Image(); bgI.src = '../bg/' + (p.bg || 'city') + '.png'; const bgHD = new Image(); if (p.play === 'dash') bgHD.src = '../bg/city_hd.png';
      const MEc = specOf('me'), meF = { x: 40, y: 104, tx: 40, dir: 1, c: MEc.robe, skin: MEc.skin, hair: MEc.hair, fem: MEc.fem, beard: MEc.beard, ai: MEc.ai };
      const PAUL = { c: '#8a5a3a', hair: '#3a2a1a', beard: 1, ai: 'paul' }, BARN = { c: '#4a6a4a', hair: '#6a6a6a', beard: 1, ai: 'barn' };
      let miss = 0, T = 0, over = false, shk = 0;
      const btnRow = el('div', 'gbtns'); ctrl.appendChild(btnRow);
      const mkBtn = (label, down, up) => { const b = el('button', 'btn gbtn', label); b.type = 'button'; fsB.push({ label, down, up }); b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (RDY) { goStart(); return; } try { b.setPointerCapture(e.pointerId); } catch (e2) {} b.classList.add('on'); down(); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => { if (b.classList.contains('on')) { b.classList.remove('on'); if (up) up(); } }); btnRow.appendChild(b); return b; };
      const bgDraw = (off, dark) => { if (bgHD.complete && bgHD.naturalWidth) { /* 촘촘한 배경: 한 장씩 좌우를 뒤집어 이어 붙여 이음매가 없게 */ const o = ((off % (W * 2)) + W * 2) % (W * 2); for (let i = 0; i < 3; i++) { const x = -o + i * W, flip = i % 2 === 1; if (x > W || x + W < 0) continue; q.save(); q.imageSmoothingEnabled = false; if (flip) { q.translate(x + W, 0); q.scale(-1, 1); q.drawImage(bgHD, 0, 0, W + .5, H); } else q.drawImage(bgHD, x, 0, W + .5, H); q.restore(); } if (dark) P(`rgba(8,12,30,${dark})`, 0, 0, W, H); return; } if (bgI.complete && bgI.naturalWidth) { const o = ((off % W) + W) % W; q.drawImage(bgI, -o, 0, W, H); q.drawImage(bgI, W - o, 0, W, H); } else P('#2a3a4a', 0, 0, W, H); if (dark) P(`rgba(8,12,30,${dark})`, 0, 0, W, H); };
      const bar = (v, col) => { P('rgba(10,20,30,.7)', 8, 5, W - 16, 6); P(col || '#e2b65c', 9, 6, Math.max(0, (W - 18) * Math.min(1, v)), 4); };
      const end = (msgs) => { if (over) return; over = true; window.__lastMiss = miss; const sc = miss === 0 ? 1 : miss <= 2 ? .7 : .45; setTimeout(() => { if (FS) fsOn(false); window.__mgMusic = ''; window.__popX = null; }, 1400); setTimeout(() => finish(sc, true, miss === 0 ? msgs[0] : miss <= 2 ? msgs[1] : msgs[2]), 1500); };
      window.__play.win = () => { miss = 0; end(['잘했어요!', '잘했어요!', '잘했어요!']); };
      const KEYS = {}; document.addEventListener('keydown', function kd(e) { if (done) { document.removeEventListener('keydown', kd); return; } KEYS[e.key] = 1; if (G === 'dash') { if (e.key === 'ArrowUp' || e.key === 'w') up(-1); if (e.key === 'ArrowDown' || e.key === 's') up(1); } });
      document.addEventListener('keyup', function ku(e) { if (done) { document.removeEventListener('keyup', ku); return; } KEYS[e.key] = 0; });
      let up = () => {};
      /* 가로 큰 화면(달리기·다리 놓기·보드판): 처음 누르면 화면 전체로, 휴대폰을 세워 들고 있으면 그림을 90° 돌려 그린다(옆으로 돌려 잡기).
         양옆 빈 곳에는 버튼을 그림으로 그린다. 게임마다 전용 음악(run / dusk / sneak). */
      const LS = ['dash', 'carry', 'sneak', 'leak', 'doubt'].includes(G), MUS = { dash: 'run', carry: 'dusk', sneak: 'sneak', leak: 'tempest', doubt: 'barnabas' }[G] || '';
      let FS = false, FW = W, FOX = 0, RDY = LS, cdT = 0, lvPick = null; const fsB = [], fsHeld = {};
      const fsSize = () => { if (!FS) { box.classList.remove('rot'); FW = W; FOX = 0; MS = 2; } else { const vw = innerWidth, vh = innerHeight, L = Math.max(vw, vh), S = Math.min(vw, vh); box.classList.toggle('rot', vh > vw); FW = Math.round(Math.max(W, Math.min(W + 110, H * L / S))); FOX = Math.floor((FW - W) / 2);
          MS = Math.max(2, Math.min(6, Math.round(S * (window.devicePixelRatio || 1) / H))); }
        cv.width = FW * MS; cv.height = H * MS; q.imageSmoothingEnabled = false; window.__popX = FS ? ((x) => (FOX + x / 100 * W) / FW * 100) : null; };
      const fsOn = (on) => { FS = on; $('ovl').classList.toggle('lsfs', on); box.classList.toggle('lsfs', on);
        try { const de = document.documentElement; if (on && de.requestFullscreen && !document.fullscreenElement) { const pr = de.requestFullscreen({ navigationUI: 'hide' }); if (pr && pr.then) pr.then(() => { try { const o = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (o && o.catch) o.catch(() => {}); } catch (e) {} setTimeout(fsSize, 300); }).catch(() => {}); } else if (!on && document.fullscreenElement) { const x = document.exitFullscreen(); if (x && x.catch) x.catch(() => {}); } } catch (e) {}
        fsSize(); };
      // 가로로 들고 들어오면 시작 전부터 큰 화면 모양으로 보여 준다(첫 화면이 잘리지 않게). 실제 전체 화면은 누를 때.
      const landView = () => LS && RDY && !FS && innerWidth > innerHeight && innerHeight < 560;
      if (LS) addEventListener('resize', function rs() { if (done) { removeEventListener('resize', rs); return; } if (landView()) { FS = true; $('ovl').classList.add('lsfs'); box.classList.add('lsfs'); } if (FS) fsSize(); });
      const lp = (e) => { const r = cv.getBoundingClientRect(), rot = FS && box.classList.contains('rot'); const u = rot ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width, v = rot ? (r.right - e.clientX) / r.width : (e.clientY - r.top) / r.height; return { x: u * FW - FOX, y: v * H, sx: u * FW }; };
      if (landView()) { FS = true; setTimeout(() => { $('ovl').classList.add('lsfs'); box.classList.add('lsfs'); fsSize(); }, 0); }
      const goStart = () => { if (!RDY) return; if (lvPick && !lvPick.done) { lvPick.pick(lvPick.cur()); lvPick.done = 1; } RDY = false; fsOn(true); cdT = 2.4; window.__mgMusic = MUS; };
      /* 놀이 도중 화면이 꺼지거나 다른 앱으로 갔다 오면: 돌아온 즉시 부딪히지 않게 '준비하세요 3·2·1' 을 다시 센다 */
      document.addEventListener('visibilitychange', function vh() { if (done) { document.removeEventListener('visibilitychange', vh); return; } if (!document.hidden && LS && !RDY && !over) cdT = Math.max(cdT, 2.4); });
      window.__mgFrz = () => RDY || cdT > 0;
      window.__mgStart = () => { goStart(); cdT = 0; }; window.__fsInfo = () => ({ FW, FOX, FS, rot: box.classList.contains('rot') });
      const fsLay = () => { const n = fsB.length; if (!n) return; const bw = Math.max(30, FOX - 4), L = 2, Rx = FW - bw - 2;
        if (n === 1) fsB[0].r = [Rx, H * .46, bw, H * .48];
        else if (n === 2) { fsB[0].r = [L, H * .46, bw, H * .48]; fsB[1].r = [Rx, H * .46, bw, H * .48]; }
        else if (n >= 3) { fsB[0].r = [L, H * .46, bw, H * .48]; fsB[1].r = [Rx, H * .46, bw, H * .22]; fsB[2].r = [Rx, H * .72, bw, H * .22]; } };
      const fsHit = (x, y) => fsB.find((b) => b.r && x >= b.r[0] - 2 && x <= b.r[0] + b.r[2] + 2 && y >= b.r[1] - 2 && y <= b.r[1] + b.r[3] + 2);
      if (LS) { cv.addEventListener('pointerdown', (e) => { if (RDY) { e.stopImmediatePropagation(); e.preventDefault(); if (lvPick && lvPick.boxes.length) { const pt = lp(e), i = lvPick.boxes.findIndex((b) => pt.sx >= b[0] - 3 && pt.sx <= b[0] + b[2] + 3 && pt.y >= b[1] - 3 && pt.y <= b[1] + b[3] + 3); if (i < 0) return; lvPick.pick(i); lvPick.done = 1; } goStart(); return; } if (!FS) return; const pt = lp(e), b = fsHit(pt.sx, pt.y); if (b) { e.stopImmediatePropagation(); e.preventDefault(); fsHeld[e.pointerId] = b; b.on = 1; if (cdT <= 0) b.down(); } });
        for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, (e) => { const b = fsHeld[e.pointerId]; if (b) { delete fsHeld[e.pointerId]; b.on = 0; if (b.up) b.up(); e.stopImmediatePropagation(); } }); }
      const rrW = (x, y, w, h, r) => { q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); };
      let hudFS = null, sideFS = null; // 게임마다 { l: 왼쪽 글, r: 오른쪽 글, p: 진행 0~1, b: 숨(있으면) }
      const fsSide = (tt) => {
        // 양옆 판: 어두운 돌기둥 + 금테 (세 게임 같은 모양)
        if (FOX > 0) for (const x0 of [0, FOX + W]) { const g = q.createLinearGradient(x0, 0, x0 + FOX, 0); g.addColorStop(0, '#120f16'); g.addColorStop(.5, '#1c1820'); g.addColorStop(1, '#120f16'); q.fillStyle = g; q.fillRect(x0, 0, FOX, H); for (let y = 6; y < H; y += 14) P('rgba(255,255,255,.035)', x0 + 2, y, FOX - 4, 1); }
        // 가장자리 은은한 그늘(그림과 판이 이어지게)
        for (const [x0, d] of [[FOX, 1], [FOX + W, -1]]) { const g = q.createLinearGradient(x0, 0, x0 + d * 10, 0); g.addColorStop(0, 'rgba(10,8,14,.55)'); g.addColorStop(1, 'rgba(10,8,14,0)'); q.fillStyle = g; q.fillRect(d > 0 ? x0 : x0 - 10, 0, 10, H); }
        P('rgba(226,182,92,.45)', FOX - 1, 0, 1, H); P('rgba(226,182,92,.45)', FOX + W, 0, 1, H);
        // 위쪽 알림 줄(같은 모양)
        const hd = hudFS ? hudFS() : null; if (hd) { const g = q.createLinearGradient(0, 0, 0, 15); g.addColorStop(0, 'rgba(8,8,14,.78)'); g.addColorStop(1, 'rgba(8,8,14,0)'); q.fillStyle = g; q.fillRect(0, 0, FW, 15);
          let lx = FOX + 5; q.font = '700 6.5px sans-serif'; q.textBaseline = 'middle';
          if (hd.b != null) { P('rgba(255,255,255,.15)', lx, 3, 34, 4); P(hd.b < .25 ? '#e48a6a' : '#7ab8d8', lx, 3, 34 * Math.max(0, hd.b), 4); q.fillStyle = '#d8ecff'; q.fillText('숨', lx + 37, 5.5); lx += 48; }
          q.fillStyle = '#fff4e0'; q.textAlign = 'left'; q.fillText(hd.l || '', lx, 5.5); q.textAlign = 'right'; q.fillText(hd.r || '', FOX + W - 5, 5.5); q.textAlign = 'left'; q.textBaseline = 'alphabetic';
          if (hd.p != null) { P('rgba(255,255,255,.12)', FOX + 5, 10, W - 10, 1.5); P('#e2b65c', FOX + 5, 10, (W - 10) * Math.min(1, hd.p), 1.5); } }
        if (sideFS) sideFS();
        // 버튼
        fsLay(); for (const b of fsB) { const [x, y, w, h] = b.r; q.fillStyle = 'rgba(0,0,0,.35)'; rrW(x + 1, y + 2, w, h, 6); q.fill(); rrW(x, y, w, h, 6); const bg = q.createLinearGradient(0, y, 0, y + h); bg.addColorStop(0, b.on ? 'rgba(255,232,180,.9)' : 'rgba(58,48,40,.78)'); bg.addColorStop(1, b.on ? 'rgba(226,182,92,.9)' : 'rgba(28,22,26,.78)'); q.fillStyle = bg; q.fill(); q.strokeStyle = b.on ? '#fff0c8' : 'rgba(226,182,92,.85)'; q.lineWidth = .8; q.stroke(); P(b.on ? 'rgba(255,255,255,.5)' : 'rgba(255,240,210,.18)', x + 4, y + 1.5, w - 8, .8);
          const words = String(b.label).split(' · ')[0].split(' '), icon = /^[▲▼◀▶⏸↺💡]/.test(words[0]) ? words.shift() : null; q.fillStyle = b.on ? '#1a1208' : '#fff4e0'; q.textAlign = 'center'; q.textBaseline = 'middle'; const cy = y + h / 2;
          if (icon) { q.font = '700 12px sans-serif'; q.fillText(icon.replace('⏸', '⏳'), x + w / 2, cy - (words.length ? 5 : 0)); } q.font = '700 6.5px sans-serif'; words.forEach((wd, i) => q.fillText(wd, x + w / 2, cy + (icon ? 6 : -(words.length - 1) * 4) + i * 8)); q.textAlign = 'left'; q.textBaseline = 'alphabetic'; } };
      const rdyDraw = (tt) => { const ww = FS ? FW : W; q.fillStyle = 'rgba(0,0,0,.55)'; q.fillRect(0, 0, ww, H); q.textAlign = 'center'; q.fillStyle = '#ffe2a8';
        if (RDY && lvPick) { /* 달리기 단계 고르기: 세 칸 중 하나를 누르면 시작 */
          q.font = '700 9px sans-serif'; q.fillText('단계를 골라 누르면 시작해요', ww / 2, 22); q.font = '700 7px sans-serif'; q.fillStyle = '#f4ecdd'; q.fillText(innerWidth > innerHeight ? '단계마다 순위가 따로 있어요' : '휴대폰을 옆으로 돌려 잡고 해요 · 단계마다 순위가 따로', ww / 2, 33);
          const n = lvPick.list.length, bw = Math.min(56, (Math.min(ww, W + 40) - 16) / n - 6), gap = 6, tot = n * bw + (n - 1) * gap, x0 = ww / 2 - tot / 2, cur = lvPick.cur(), pa = .7 + .3 * Math.sin((tt || 0) * 3); lvPick.boxes = [];
          lvPick.list.forEach((L, i) => { const x = x0 + i * (bw + gap), y = 42, h = 46; lvPick.boxes.push([x, y, bw, h]); rrW(x, y, bw, h, 6); q.fillStyle = i === cur ? 'rgba(70,52,22,.92)' : 'rgba(16,12,22,.88)'; q.fill(); q.strokeStyle = i === cur ? `rgba(255,214,120,${pa.toFixed(2)})` : 'rgba(226,182,92,.55)'; q.lineWidth = 1; q.stroke();
            q.fillStyle = ['#9fd48a', '#ffe2a8', '#f4a07a'][i] || '#ffe2a8'; q.font = '700 10px sans-serif'; q.fillText(L.nm, x + bw / 2, y + 17); q.fillStyle = '#e9dcc0'; q.font = '600 5.6px sans-serif'; L.d.split(' · ').forEach((t, j) => q.fillText(t, x + bw / 2, y + 28 + j * 7.5)); });
          q.textAlign = 'left'; return; }
        if (RDY) { { const t1 = innerWidth > innerHeight ? '화면을 누르면 시작해요' : '화면을 누르면 가로 큰 화면으로 시작해요'; q.font = '700 9px sans-serif'; const w1 = q.measureText(t1).width; q.font = '700 8px sans-serif'; const w2 = q.measureText(innerWidth > innerHeight ? '버튼은 화면 양옆에 있어요' : '휴대폰을 옆으로 돌려 잡고 해요').width; const pw = Math.min(ww - 12, Math.max(w1, w2) + 24), px = ww / 2 - pw / 2, py = H / 2 - 21, pa = .75 + .25 * Math.sin((tt || 0) * 3); rrW(px, py, pw, 33, 6); q.fillStyle = 'rgba(16,12,22,.86)'; q.fill(); q.strokeStyle = `rgba(226,182,92,${pa.toFixed(2)})`; q.lineWidth = 1; q.stroke(); q.fillStyle = '#ffe2a8'; } q.font = '700 9px sans-serif'; q.fillText(innerWidth > innerHeight ? '화면을 누르면 시작해요' : '화면을 누르면 가로 큰 화면으로 시작해요', ww / 2, H / 2 - 8); q.font = '700 8px sans-serif'; q.fillStyle = '#f4ecdd'; q.fillText(innerWidth > innerHeight ? '버튼은 화면 양옆에 있어요' : '휴대폰을 옆으로 돌려 잡고 해요', ww / 2, H / 2 + 6); }
        else { q.font = '700 9px sans-serif'; q.fillText(box.classList.contains('rot') ? '휴대폰을 옆으로 돌려 잡으세요' : '준비하세요', ww / 2, H / 2 - 12); q.font = '900 22px sans-serif'; q.fillStyle = '#fff4e0'; q.fillText(String(Math.ceil(cdT)), ww / 2, H / 2 + 16); }
        q.textAlign = 'left'; };
      let RK = mkRank(G, () => miss, () => ctrl), rankBox = RK.box, rankLater = RK.later; let playT = 0;
      const loopW = (fn) => loop((dt, tt) => { if (FS) { q.setTransform(MS, 0, 0, MS, FOX * MS, 0); q.imageSmoothingEnabled = false; } const frz = RDY || cdT > 0; if (cdT > 0 && !RDY) cdT -= dt;
        if (!frz && !over) playT += dt; fn(frz ? 0 : dt, tt); if (FS) { q.setTransform(MS, 0, 0, MS, 0, 0); fsSide(tt); } if (frz) rdyDraw(tt); });
      if (G === 'dash') {
        /* 리스트라: 쿠키런식 옆으로 달리기 — 누르면 점프(두 번 누르면 이단 점프), 꾹 누르거나 ▼ 로 숙이기.
           항아리·구경꾼은 뛰어넘고, 황소는 이단 점프, 화환 줄은 숙여서 지나간다. 숨(체력)은 줄어들고 물병으로 채운다. 빛 3개마다 성령의 바람(잠깐 질주·무적). */
        /* 세 단계: 쉬움·보통·어려움 — 시작 화면에서 고른다. 단계마다 순위가 따로(dashe·dash·dashh). 보통은 처음 만든 그대로. */
        const DLV = [
          { k: 'dashe', nm: '쉬움', d: '천천히 · 장애물 적게', goal: 3200, sp0: 1.8, spMin: 1.0, v0: 76, vAdd: 24, hb: .08, inv: 1.5, drain: .009, hx: 1, pools: [['jar', 'jar', 'garland'], ['jar', 'cart', 'garland', 'man'], ['jar', 'cart', 'man', 'garland', 'ox']] },
          { k: 'dash', nm: '보통', d: '처음 만든 그대로', goal: 4600, sp0: 1.45, spMin: .75, v0: 84, vAdd: 34, hb: .14, inv: 1.1, drain: .013, hx: 3, pools: [['jar', 'jar', 'cart', 'garland'], ['jar', 'cart', 'man', 'garland', 'ox'], ['cart', 'man', 'ox', 'garland', 'jar', 'ox']] },
          { k: 'dashh', nm: '어려움', d: '빠르게 · 황소 자주', goal: 5400, sp0: 1.25, spMin: .62, v0: 96, vAdd: 44, hb: .18, inv: .9, drain: .016, hx: 3, pools: [['jar', 'cart', 'man', 'garland'], ['cart', 'man', 'ox', 'garland', 'ox'], ['man', 'ox', 'garland', 'ox', 'cart', 'man']] }];
        let LV = DLV[1]; try { const sv = localStorage.getItem('paul-dash-lv'); if (sv != null && DLV[+sv]) LV = DLV[+sv]; } catch (e) {}
        const pickLv = (i) => { LV = DLV[i]; GOAL = LV.goal; try { localStorage.setItem('paul-dash-lv', String(i)); } catch (e) {} RK = mkRank(LV.k, () => miss, () => ctrl); rankBox = RK.box; rankLater = RK.later; };
        window.__dashLv = (i) => pickLv(i);
        lvPick = { list: DLV, cur: () => DLV.indexOf(LV), pick: pickLv, boxes: [] };
        const GY = 100, PX = 54; let GOAL = LV.goal; let sec = 0, dist = 0, vy = 0, py = GY, air = 0, jumps = 0, slide = 0, holdSlide = false, breath = 1, lights = 0, chain = 0, wind = 0, inv = 0, spawn = 1.4, lastK = '', hurt = 0;
        const obs = [], items = [], dust = [];
        meF.x = meF.tx = PX; meF.y = GY; const pa = Object.assign({ x: 22, y: GY, tx: 23, dir: 1 }, PAUL), ba = Object.assign({ x: 34, y: GY, tx: 35, dir: 1 }, BARN);
        const KINDS = { jar: { w: 9, h: 11, how: 'jump' }, cart: { w: 20, h: 13, how: 'jump' }, man: { w: 10, h: 22, how: 'jump2' }, ox: { w: 24, h: 20, how: 'jump2' }, garland: { w: 26, h: 0, how: 'slide' } };
        const jump = () => { if (over) return; if (!air) { vy = -205; air = 1; jumps = 1; tone(520, .07, 'square', .03); buzz(5); for (let i = 0; i < 5; i++) dust.push({ x: PX - 4 + i * 2, y: GY, vx: -20 - Math.random() * 30, vy: -10 - Math.random() * 20, l: .35 }); }
          else if (jumps < 2) { vy = -185; jumps = 2; tone(700, .07, 'square', .03); burst(PX, py - 10, '#f4ecdd', 6); } };
        up = (d) => { if (d < 0) jump(); else { slide = .55; if (air) vy = Math.max(vy, 160); } };
        const jb = mkBtn('▲ 점프 · 두 번', jump); const sb = mkBtn('▼ 숙이기 · 꾹', () => { holdSlide = true; slide = .3; if (air) vy = Math.max(vy, 160); }, () => { holdSlide = false; });
        let pDown = null; cv.addEventListener('pointerdown', (e) => { pDown = { y: lp(e).y, t: performance.now() }; }); cv.addEventListener('pointerup', (e) => { if (!pDown) return; const d = lp(e).y - pDown.y; if (d > 8) up(1); else jump(); pDown = null; });
        hud.innerHTML = '<span>누르면 점프 · ▼ 숙이기</span><span>빛 <b>0</b> · 부딪힘 <b>0</b></span>';
        const hudUp = () => { hud.innerHTML = `<span>${wind > 0 ? '<b style="color:#bfe6ff">성령의 바람!</b>' : '누르면 점프 · ▼ 숙이기'}</span><span>빛 <b>${lights}</b> · 부딪힘 <b>${miss}</b></span>`; };
        window.__runner = () => ({ py, air, slide, obs: obs.filter((o) => !o.hit && o.x > PX - 12).map((o) => ({ dx: o.x - PX, how: KINDS[o.k].how })), over });
        const spawnSet = () => { const pool = LV.pools[dist < GOAL * .3 ? 0 : dist < GOAL * .62 ? 1 : 2];
          let k = pool[Math.floor(Math.random() * pool.length)]; if (k === lastK && Math.random() < .6) k = pool[(pool.indexOf(k) + 1) % pool.length]; lastK = k; obs.push({ x: W + 20, k, hit: 0, ph: Math.random() * 6 });
          // 빛 줄: 장애물 위 아치 또는 땅 위 일렬
          const arc = KINDS[k].how !== 'slide'; for (let i = 0; i < 5; i++) items.push({ x: W + 20 + (i - 2) * 11, y: arc ? GY - 18 - Math.sin(i / 4 * Math.PI) * (k === 'ox' || k === 'man' ? 40 : 26) : GY - 6, t: 'light' });
          if (breath < (LV.hb < .1 ? .75 : .65) && Math.random() < (LV.hb < .1 ? .85 : .7)) items.push({ x: W + 70, y: GY - 10, t: 'water' }); if (Math.random() < .12) items.push({ x: W + 95, y: GY - 34, t: 'wind' });
          spawn = Math.max(LV.spMin, LV.sp0 - T * .02) + Math.random() * .5; };
        const hit = (o) => { if (inv > 0 || wind > 0) { o.hit = 2; burst(o.x, GY - 10, '#bfe6ff', 10); sfx.ok(); return; } o.hit = 1; miss++; hurt = LV.hb < .1 ? .45 : .6; inv = LV.inv; breath = Math.max(0, breath - LV.hb); shk = 1; buzz(40); sfx.no(); chain = 0; pop(['아야!', '비켜 주세요!', '잠깐만요!', '조심!'][miss % 4], 'ms', PX / W * 100, 30); hudUp(); };
        loopW((dt, tt) => {
          T += dt; inv = Math.max(0, inv - dt); hurt = Math.max(0, hurt - dt); const wOn = wind > 0; wind = Math.max(0, wind - dt); if (wOn && wind <= 0) hudUp(); if (!holdSlide) slide = Math.max(0, slide - dt);
          if (!over) breath = Math.max(0, breath - dt * LV.drain);
          const tired = breath <= 0, base = LV.v0 + Math.min(LV.vAdd, T * 1.1), sp = over ? 0 : wind > 0 ? base * 1.6 : tired ? base * .55 : base * (hurt > 0 ? .7 : 1); dist += sp * dt;
          // 물리
          vy += 620 * dt; py += vy * dt; if (py >= GY) { if (air && vy > 60) for (let i = 0; i < 4; i++) dust.push({ x: PX - 3 + i * 2, y: GY, vx: -30 + Math.random() * 20, vy: -15, l: .3 }); py = GY; vy = 0; air = 0; jumps = 0; }
          if (!over) { spawn -= dt; if (spawn <= 0 && dist < GOAL - 260) spawnSet(); }
          { const ns = dist >= GOAL * .62 ? 2 : dist >= GOAL * .3 ? 1 : 0; if (ns > sec) { sec = ns; pop(['', '2구간 · 광장의 군중', '3구간 · 성문 앞 제단으로'][ns], 'pf', 50, 22); tone(660, .1); tone(880, .14, 'triangle', .05, .1); } }
          q.save(); if (shk > 0) { q.translate((Math.random() - .5) * shk * 3, 0); shk = Math.max(0, shk - dt * 3); }
          bgDraw(dist * .35); P('rgba(30,18,8,.16)', 0, 0, W, H); const sky = q.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, 'rgba(255,200,120,.10)'); sky.addColorStop(1, 'rgba(60,30,10,.15)'); q.fillStyle = sky; q.fillRect(0, 0, W, H);
          // 뒤쪽 군중 실루엣(시차)
          for (let i = 0; i < 14; i++) { const x = ((i * 19 - dist * .6) % (W + 40) + W + 40) % (W + 40) - 20, hh = 12 + (i * 7) % 8; P('rgba(40,26,18,.55)', x, GY - 6 - hh, 9, hh); P('rgba(40,26,18,.55)', x + 2, GY - 10 - hh, 5, 5); if ((i + Math.floor(tt * 2)) % 5 === 0) P('rgba(40,26,18,.55)', x + 8, GY - 8 - hh - 4, 2, 6); }
          // 돌길
          q.fillStyle = '#7a6550'; q.fillRect(0, GY, W, H - GY); { const o = dist % 10; for (let r = 0; r < 4; r++) { const yy = GY + .8 + r * 3, sh = (r % 2) * 5; for (let x = -o - sh - 10; x < W + 10; x += 10) { q.fillStyle = (Math.floor((x + dist) / 10) + r) % 3 ? '#8e7860' : '#857058'; q.fillRect(x + .4, yy, 9.2, 2.4); q.fillStyle = 'rgba(255,240,210,.12)'; q.fillRect(x + .4, yy, 9.2, .5); } } } q.fillStyle = '#3e3022'; q.fillRect(0, GY, W, .8);
          if (wind > 0) for (let i = 0; i < 10; i++) { const y = 20 + (i * 13) % 80, x = ((i * 37 - tt * 420) % W + W) % W; P('rgba(191,230,255,.5)', x, y, 16, 1); }
          // 장애물
          for (const o of obs) { o.x -= sp * dt; const K = KINDS[o.k], x = Math.round(o.x);
            if (o.k === 'jar') { P('#3a2414', x - 5, GY - 11, 10, 11); P('#b8683a', x - 4, GY - 10, 8, 9); P('#d8884a', x - 3, GY - 9, 2, 6); P('#8a4a24', x - 3, GY - 12, 6, 2); }
            else if (o.k === 'cart') { P('#3a2414', x - 10, GY - 13, 20, 9); P('#8a5a32', x - 9, GY - 12, 18, 7); P('#c9a14e', x - 8, GY - 15, 5, 3); P('#e8584a', x - 2, GY - 15, 4, 3); P('#e2b65c', x + 3, GY - 16, 5, 4); for (const wx of [-6, 6]) { P('#2a1a10', x + wx - 3, GY - 6, 6, 6); P('#6a4a2a', x + wx - 2, GY - 5, 4, 4); } }
            else if (o.k === 'man') fig({ x: o.x, y: GY, tx: o.x - 1, dir: -1, c: ['#7a3a2a', '#3a5a7a', '#6a6a2a'][Math.floor(o.ph) % 3], hair: '#3a2a1a', walk: 1 }, tt);
            else if (o.k === 'ox') { const bob = Math.round(Math.sin(tt * 10 + o.ph)); P('#2a1a10', x - 13, GY - 19 + bob, 26, 13); P('#5a3a22', x - 12, GY - 18 + bob, 24, 11); P('#6a4a2a', x - 12, GY - 18 + bob, 24, 3); P('#5a3a22', x - 17, GY - 21 + bob, 7, 8); P('#e8e0cc', x - 18, GY - 24 + bob, 2, 4); P('#e8e0cc', x - 12, GY - 24 + bob, 2, 4); P('#e2b65c', x - 16, GY - 14 + bob, 6, 2); for (const lx of [-9, -4, 5, 10]) P('#3a2a1a', x + lx, GY - 7, 2, 7); P('#f4a8b8', x - 6, GY - 20 + bob, 3, 2); P('#f8e080', x - 2, GY - 21 + bob, 3, 2); }
            else if (o.k === 'garland') { P('#4a3020', x - 14, GY - 40, 2, 40); P('#4a3020', x + 12, GY - 40, 2, 40); for (let i = 0; i < 13; i++) { const gx = x - 12 + i * 2, gy = GY - 30 + Math.round(Math.sin(i / 12 * Math.PI) * 6); P(['#e8584a', '#f8e080', '#f4a8b8', '#7ac86a'][i % 4], gx, gy, 2, 3); } }
            if (!o.hit && !over) { const ox = Math.abs(o.x - PX) < (K.w / 2 + LV.hx);
              if (ox) { const top = slide > 0 ? GY - 9 : py - 18; if (K.how === 'slide') { if (slide <= 0 && py > GY - 22) hit(o); } else if (py > GY - K.h - 1) hit(o); }
              if (!o.hit && o.x < PX - K.w / 2 - 3 && !o.ok) { o.ok = 1; } } }
          for (let i = obs.length - 1; i >= 0; i--) if (obs[i].x < -30) obs.splice(i, 1);
          // 수집물
          for (const it of items) { it.x -= sp * dt; if (it.got) continue; if (wind > 0 && it.t === 'light' && it.x < PX + 70 && it.x > PX - 6) { const ty = (slide > 0 ? GY - 6 : py - 10); it.x += (PX - it.x) * Math.min(1, dt * 9); it.y += (ty - it.y) * Math.min(1, dt * 9); } /* 성령의 바람: 빛을 끌어당겨 다 먹을 수 있게 */ const yy = it.y + (it.t === 'light' && wind <= 0 ? Math.sin(tt * 6 + it.x * .1) : 0);
            if (it.t === 'light') { P('rgba(255,226,168,.35)', it.x - 3, yy - 3, 7, 7); P('#ffe2a8', it.x - 2, yy - 2, 5, 5); P('#ffffff', it.x - 1, yy - 1, 2, 2); }
            else if (it.t === 'water') { P('#2a1a10', it.x - 4, yy - 7, 8, 10); P('#7ab8d8', it.x - 3, yy - 6, 6, 8); P('#d8f0ff', it.x - 2, yy - 5, 2, 4); P('#8a6a3a', it.x - 2, yy - 9, 4, 2); }
            else { P('rgba(191,230,255,.4)', it.x - 6, yy - 6, 13, 13); P('#bfe6ff', it.x - 4, yy - 1, 9, 2); P('#bfe6ff', it.x - 2, yy - 4, 7, 2); P('#ffffff', it.x, yy + 2, 6, 2); }
            const ry = slide > 0 ? GY - 6 : py - 10; if (Math.abs(it.x - PX) < 8 && Math.abs(yy - ry) < (slide > 0 ? 9 : 16)) { it.got = 1;
              if (it.t === 'light') { lights++; chain++; tone(880 + Math.min(8, chain) * 40, .05, 'triangle', .03); burst(it.x, yy, '#ffe2a8', 3); if (lights % 15 === 0) { wind = 3; pop('성령의 바람!', 'pf', 50, 24); tone(660, .1); tone(990, .2, 'triangle', .05, .1); } }
              else if (it.t === 'water') { breath = Math.min(1, breath + .4); pop('숨 돌리기', 'gd', PX / W * 100, 34); sfx.ok(); }
              else { wind = 3; pop('성령의 바람!', 'pf', 50, 24); tone(660, .1); tone(990, .2, 'triangle', .05, .1); }
              hudUp(); } }
          for (let i = items.length - 1; i >= 0; i--) if (items[i].x < -20 || items[i].got) items.splice(i, 1);
          // 먼지
          if (!air && !over && Math.random() < dt * 14) dust.push({ x: PX - 5, y: GY, vx: -30 - Math.random() * 20, vy: -8 - Math.random() * 10, l: .3 });
          for (const d of dust) { d.l -= dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.l > 0) P(`rgba(200,170,130,${d.l * 2})`, d.x, d.y, 2, 2); } for (let i = dust.length - 1; i >= 0; i--) if (dust[i].l <= 0) dust.splice(i, 1);
          // 바오로·바르나바가 뒤따라 달린다
          pa.y = GY; ba.y = GY; pa.x = 18 + Math.sin(tt * 3) * 2; ba.x = 32 + Math.cos(tt * 2.6) * 2; pa.tx = pa.x + 1; ba.tx = ba.x + 1; fig(pa, tt * 2); fig(ba, tt * 2);
          // 주인공
          meF.y = slide > 0 ? GY : py; meF.pose = slide > 0 ? 'kneel' : null; meF.tx = meF.x + (over ? 0 : 1); meF.walk = !air && !over;
          if (!(inv > 0 && Math.floor(tt * 16) % 2) || wind > 0) { if (wind > 0) { q.save(); for (const [dx, al] of [[-14, .18], [-7, .32]]) { q.globalAlpha = al; q.translate(dx, 0); fig(meF, tt * 2); q.translate(-dx, 0); } q.restore(); const g6 = q.createRadialGradient(PX, meF.y - 12, 2, PX, meF.y - 12, 20); g6.addColorStop(0, 'rgba(191,230,255,.35)'); g6.addColorStop(1, 'rgba(191,230,255,0)'); q.fillStyle = g6; q.fillRect(PX - 20, meF.y - 32, 40, 40); } fig(meF, tt * 2); }
          // 끝: 성문 앞 제단
          if (dist > GOAL - 240) { const ax = W - (dist - (GOAL - 240)) * .9; P('#5a4a3a', ax - 1, GY - 15, 20, 15); P('#8a7a6a', ax, GY - 14, 18, 14); P('#b8a88e', ax - 2, GY - 16, 22, 3); P('#f7a24a', ax + 6, GY - 22, 6, 6); P('#fff1b0', ax + 8, GY - 25 + Math.sin(tt * 12), 2, 3);
            if (!over && ax < PX + 16) { pop('제단 앞에 닿았어요!', 'pf', 50, 22); { const pts = Math.max(10, 1000 + lights * 15 - miss * 80 + Math.round(breath * 200)); pop(`${pts}점`, 'gd', 50, 34); rankLater(playT, miss, pts); } end(['한 번도 부딪히지 않고 제단 앞에 닿았어요! 칼이 들리기 직전이에요.', '몇 번 부딪혔지만 제단 앞에 닿았어요.', '여러 번 부딪혔지만 끝내 제단 앞에 닿았어요.']); } }
          // 위쪽: 숨 막대 + 진행
          hudFS = () => ({ b: breath, l: wind > 0 ? '성령의 바람!' : ['1구간 · 시장 골목', '2구간 · 광장', '3구간 · 성문 앞'][sec], r: `빛 ${lights} · 부딪힘 ${miss}`, p: dist / GOAL });
          if (!FS) { P('rgba(10,20,30,.7)', 8, 5, 70, 6); P(breath < .25 ? '#e48a6a' : '#7ab8d8', 9, 6, 68 * breath, 4); q.fillStyle = '#e8f4ff'; q.font = '700 6px sans-serif'; q.fillText('숨', 80, 10.5);
          P('rgba(10,20,30,.7)', 96, 6, W - 104, 4); P('#e2b65c', 97, 7, (W - 106) * Math.min(1, dist / GOAL), 2); P('#f7a24a', W - 10, 5, 3, 6); }
          if (tired && !over && Math.floor(tt * 3) % 2) { q.fillStyle = '#ffe2a8'; q.font = '700 8px sans-serif'; q.textAlign = 'center'; q.fillText('숨이 차요… 물병을 찾으세요', W / 2, 30); q.textAlign = 'left'; }
          q.restore(); drawParts(dt);
        });
      }
      if (G === 'carry') {
        /* 데르베: 스틱 히어로식 '다리 놓으며 건너기' — 노을 속 실루엣 산길. 누르고 있으면 판자가 자라고, 떼면 넘어가 다리가 된다.
           열여덟 골짜기(노을 · 별밤 · 새벽 세 구간)를 건너는 동안 하늘이 노을 → 별밤 → 새벽으로 바뀌고 마지막에 데르베 성문이 보인다 (사도 14,20 "이튿날"). */
        const TOP = 76, NG = 18; let camX = -8, crossed = 0, state = 'idle', len = 0, ang = -Math.PI / 2, walkX = 0, combo = 0, perf = 0, fixT = 0, stumble = 0, holding = false, msg = 0;
        const pillars = [{ x: 0, w: 42 }]; const planks = [];
        const rnd = (a2, b2) => a2 + Math.random() * (b2 - a2);
        const addP = () => { const L = pillars[pillars.length - 1], k = pillars.length / NG, last = pillars.length === NG; pillars.push({ x: L.x + L.w + rnd(18 + k * 16, 34 + k * 30), w: last ? 46 : Math.max(7, rnd(22 - k * 12, 30 - k * 14)), gate: last }); };
        addP(); let cur = 0; walkX = pillars[0].x + pillars[0].w - 6;
        const SILC = {}; const sil = (im, col) => { const key = im.src + col; if (SILC[key]) return SILC[key]; const c2 = document.createElement('canvas'); c2.width = im.naturalWidth; c2.height = im.naturalHeight; const g2 = c2.getContext('2d'); g2.drawImage(im, 0, 0); g2.globalCompositeOperation = 'source-in'; g2.fillStyle = col; g2.fillRect(0, 0, c2.width, c2.height); return (SILC[key] = c2); };
        const drawSil = (id, x, y, walking, tilt, dir) => { const A = aiLoad(id); if (!A.ok) return; const HDs = MS >= 3 && A.h && (!walking || A.wh), im = HDs ? (walking ? A.wh : A.h) : walking && !A.noWalk ? A.w : A.i, an = HDs ? (walking ? A.awh : A.ah) : walking && !A.noWalk ? A.aw : A.ai, fr = Math.floor(performance.now() / 120) % 8;
          const dark = sil(im, '#0b0710'), rim = sil(im, '#ffcf80'); const FW2 = HDs ? 128 : 64, FH2 = HDs ? 128 : 96, sx = walking && !A.noWalk ? (fr % 4) * FW2 : 0, sy = walking && !A.noWalk ? Math.floor(fr / 4) * FH2 : 0, sw = walking && !A.noWalk ? FW2 : im.naturalWidth, sh = walking && !A.noWalk ? FH2 : im.naturalHeight;
          q.save(); q.translate(x, y); if (tilt) q.rotate(tilt); q.scale((dir || 1) / (SPR || MS) / (HDs ? 2 : 1), 1 / (SPR || MS) / (HDs ? 2 : 1));
          for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1]]) q.drawImage(rim, sx, sy, sw, sh, -an.cx + ox, -an.fy + oy, sw, sh);
          q.drawImage(dark, sx, sy, sw, sh, -an.cx, -an.fy, sw, sh); q.restore(); };
        const ME_ID = specOf('me').ai || 'me_m';
        const press = () => { if (over || state !== 'idle') return; state = 'grow'; holding = true; len = 0; };
        const release = () => { holding = false; if (state !== 'grow') return; state = 'fall'; ang = -Math.PI / 2; tone(330, .08, 'triangle', .04); };
        mkBtn('꾹 누르고 있다가 떼기', press, release).classList.add('wide1');
        cv.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) cv.addEventListener(ev, release);
        document.addEventListener('keydown', function kd(e) { if (done) { document.removeEventListener('keydown', kd); return; } if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); if (!e.repeat) press(); } });
        document.addEventListener('keyup', function ku(e) { if (done) { document.removeEventListener('keyup', ku); return; } if (e.key === ' ' || e.key === 'ArrowUp') release(); });
        const hudUp = () => { hud.innerHTML = `<span>골짜기 <b>${crossed}</b>/${NG}</span><span>완벽 <b>${perf}</b> · 휘청 <b>${miss}</b></span>`; }; hudUp();
        window.__carry = () => 0; window.__bridge = () => { const P0 = pillars[cur], N1 = pillars[cur + 1]; return N1 ? { state, len, need: N1.x + N1.w / 2 - (P0.x + P0.w) } : { state: 'end' }; };
        const STARS = Array.from({ length: 40 }, () => [Math.random() * W, Math.random() * 60, Math.random()]);
        const lerpC = (c1, c2, t) => { const a2 = parseInt(c1.slice(1), 16), b2 = parseInt(c2.slice(1), 16); const r = Math.round((a2 >> 16) + ((b2 >> 16) - (a2 >> 16)) * t), g3 = Math.round(((a2 >> 8) & 255) + (((b2 >> 8) & 255) - ((a2 >> 8) & 255)) * t), bl = Math.round((a2 & 255) + ((b2 & 255) - (a2 & 255)) * t); return `rgb(${r},${g3},${bl})`; };
        const SKY = [[0, ['#3a2448', '#e8784a', '#f8c070']], [.35, ['#1a1430', '#6a3a5a', '#c86a4a']], [.55, ['#070a1c', '#141c3a', '#2a2a4a']], [.8, ['#0a1030', '#2a3060', '#5a4a6a']], [1, ['#3a4a7a', '#f4a070', '#ffe2a8']]];
        const skyAt = (k) => { let i = 0; while (i < SKY.length - 2 && k > SKY[i + 1][0]) i++; const [k0, c0] = SKY[i], [k1, c1] = SKY[i + 1], t = Math.max(0, Math.min(1, (k - k0) / (k1 - k0))); return c0.map((c, j) => lerpC(c, c1[j], t)); };
        let prog = 0, accPts = 0;
        loopW((dt, tt) => {
          T += dt; prog += ((crossed / NG) - prog) * Math.min(1, dt * 1.5);
          const P0 = pillars[cur], N1 = pillars[cur + 1], pr = P0.x + P0.w;
          if (state === 'grow') { len = Math.min(170, len + dt * 64); if (Math.floor(len / 6) !== Math.floor((len - dt * 64) / 6)) tone(380 + len * 2, .03, 'sine', .015); }
          if (state === 'fall') { ang = Math.min(0, ang + dt * 6.2); if (ang >= 0) { const end2 = pr + len, ok = N1 && end2 >= N1.x && end2 <= N1.x + N1.w, pf = N1 && Math.abs(end2 - (N1.x + N1.w / 2)) <= 2.2; if (ok) { const a = Math.max(0, 1 - Math.abs(end2 - (N1.x + N1.w / 2)) / (N1.w / 2)); accPts += Math.round(50 * a * a); } /* 가운데에 가까울수록 점수: 정확도² × 50 */
              if (ok) { if (pf) { perf++; combo++; if (combo >= 2) accPts += combo * 3; pop(combo >= 3 ? `완벽 ×${combo}` : '완벽!', 'pf', 50, 26); burst(N1.x + N1.w / 2 - camX, TOP - 2, '#ffe2a8', 14); tone(660, .1, 'triangle', .05); tone(990, .16, 'triangle', .05, .1); } else { combo = 0; tone(520, .08, 'triangle', .04); } planks.push({ x: pr, len, pf }); state = 'walk'; }
              else { miss++; combo = 0; stumble = .8; shk = .8; buzz(40); sfx.no(); pop(end2 < (N1 ? N1.x : 0) ? '짧아요! 휘청…' : '길어요! 휘청…', 'ms', 50, 26); fixT = .55; state = 'fix'; }
              hudUp(); } }
          if (state === 'fix') { fixT -= dt; const want = N1.x + N1.w / 2 - pr; len += (want - len) * Math.min(1, dt * 8); if (fixT <= 0) { len = want; planks.push({ x: pr, len, fixed: 1 }); if (msg++ === 0) pop('바르나바가 판자를 고쳐 놓았어요', 'gd', 50, 40); state = 'walk'; } }
          if (state === 'walk') { const tgt = N1.x + N1.w - 6; walkX = Math.min(tgt, walkX + dt * 42); if (walkX >= tgt) { crossed++; cur++; hudUp(); if (crossed === 6 || crossed === 12) { pop(crossed === 6 ? '2구간 · 별밤 길' : '3구간 · 새벽 길', 'pf', 50, 22); tone(660, .1); tone(880, .14, 'triangle', .05, .1); } if (cur + 1 < NG + 1 && pillars.length < NG + 1) addP(); state = pillars[cur + 1] ? 'scroll' : 'arrive'; len = 0; } }
          if (state === 'scroll') { const goal = pillars[cur].x + pillars[cur].w - 46; camX += (goal - camX) * Math.min(1, dt * 5); if (Math.abs(goal - camX) < .6) { camX = goal; state = 'idle'; } }
          if (state === 'arrive' && !over) { camX += ((pillars[cur].x - 40) - camX) * Math.min(1, dt * 3); if (Math.abs((pillars[cur].x - 40) - camX) < 1) { pop('데르베에 닿았어요!', 'pf', 50, 22); { const pts = Math.max(10, crossed * 10 + accPts + perf * 15 - miss * 50 + Math.max(0, Math.round(120 - playT * 1.5))); pop(`${pts}점`, 'gd', 50, 34); rankLater(playT, miss, pts); } end(['한 번도 휘청이지 않고 데르베에 닿았어요. 새벽빛이 두 사람을 비춰요.', '몇 번 휘청였지만 무사히 데르베에 닿았어요.', '여러 번 휘청였지만 끝내 데르베에 닿았어요.']); } }
          stumble = Math.max(0, stumble - dt);
          // 하늘
          const [c0, c1, c2] = skyAt(prog), sg = q.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, c0); sg.addColorStop(.55, c1); sg.addColorStop(1, c2); q.fillStyle = sg; q.fillRect(0, 0, W, H);
          const night = Math.max(0, 1 - Math.abs(prog - .62) / .22); if (night > 0) for (const [sx, sy, sb] of STARS) P(`rgba(255,250,230,${night * (.4 + .6 * Math.abs(Math.sin(tt * 2 + sb * 9)))})`, sx, sy, 1, 1);
          // 해 / 달
          if (prog < .45) { const sy = 40 + prog * 90; const sgr = q.createRadialGradient(150, sy, 2, 150, sy, 22); sgr.addColorStop(0, 'rgba(255,220,150,.95)'); sgr.addColorStop(.3, 'rgba(255,170,90,.6)'); sgr.addColorStop(1, 'rgba(255,140,60,0)'); q.fillStyle = sgr; q.fillRect(120, sy - 24, 60, 48); }
          else if (prog < .82) { const ma = Math.min(1, (prog - .45) / .08) * Math.min(1, (.82 - prog) / .06); q.save(); q.globalAlpha = ma; const mg = q.createRadialGradient(38, 20, 2, 38, 20, 14); mg.addColorStop(0, 'rgba(240,236,210,.35)'); mg.addColorStop(1, 'rgba(240,236,210,0)'); q.fillStyle = mg; q.fillRect(22, 4, 32, 32); q.fillStyle = '#f0ecd2'; q.beginPath(); q.arc(38, 20, 5, 0, 7); q.fill(); q.fillStyle = c0; q.beginPath(); q.arc(40.5, 18.5, 4.4, 0, 7); q.fill(); q.restore(); }
          else { const sy = 78 - (prog - .82) * 120; const sgr = q.createRadialGradient(40, sy, 2, 40, sy, 30); sgr.addColorStop(0, 'rgba(255,236,180,.95)'); sgr.addColorStop(1, 'rgba(255,190,120,0)'); q.fillStyle = sgr; q.fillRect(8, sy - 32, 64, 64); }
          // 먼 산 (시차)
          const mt = (off, hh, col, seed) => { q.fillStyle = col; q.beginPath(); q.moveTo(0, H); for (let x = 0; x <= W; x += 4) { const wx = x + off; q.lineTo(x, TOP - hh + Math.sin(wx * .031 + seed) * 9 + Math.sin(wx * .011 + seed * 2) * 14); } q.lineTo(W, H); q.fill(); };
          mt(camX * .2, 24, `rgba(20,10,30,${.35 + night * .2})`, 1); mt(camX * .45, 8, `rgba(14,8,20,${.55 + night * .2})`, 3);
          q.save(); if (shk > 0) { q.translate((Math.random() - .5) * shk * 3, 0); shk = Math.max(0, shk - dt * 3); }
          // 기둥
          for (const pl of pillars) { const x = pl.x - camX; if (x > W + 4 || x + pl.w < -4) continue; P('#0b0710', x, TOP, pl.w, H - TOP); P('rgba(255,207,128,.55)', x, TOP, pl.w, 1);
            { let sd = Math.floor(pl.x * 7) % 97; const rn = () => (sd = (sd * 37 + 11) % 97) / 97; q.fillStyle = '#0b0710'; for (let gx = x + 1; gx < x + pl.w - 1; gx += 2 + rn() * 3) { const gh = 1 + rn() * 2.5; q.fillRect(gx, TOP - gh, .7, gh); } if (pl.w > 20 && !pl.gate) { const rx = x + 3 + rn() * (pl.w - 10); q.beginPath(); q.ellipse(rx + 2, TOP, 2.6, 1.6, 0, Math.PI, 0); q.fill(); } q.fillStyle = 'rgba(255,207,128,.08)'; for (let yy = TOP + 6; yy < H; yy += 7) q.fillRect(x + 1, yy, pl.w - 2, .5); }
            if (pl.gate) { P('#0b0710', x + 10, TOP - 30, 26, 30); P('#0b0710', x + 7, TOP - 34, 32, 5); P('#0b0710', x + 6, TOP - 40, 6, 8); P('#0b0710', x + 34, TOP - 40, 6, 8); P(`rgba(255,226,168,${.5 + .3 * Math.sin(tt * 3)})`, x + 19, TOP - 18, 8, 18); }
            else if (pl !== pillars[0]) { const cx = x + pl.w / 2; const lit = planks.some((k) => k.pf && Math.abs(k.x + k.len - (pl.x + pl.w / 2)) < 3); P(lit ? '#fff0b0' : '#c84a3a', cx - .5, TOP - 4, 1, 4); P(lit ? '#fff0b0' : '#c84a3a', cx - 1.5, TOP - 3, 3, 1); if (lit) { const lg = q.createRadialGradient(cx, TOP - 3, 0, cx, TOP - 3, 8); lg.addColorStop(0, 'rgba(255,240,180,.7)'); lg.addColorStop(1, 'rgba(255,240,180,0)'); q.fillStyle = lg; q.fillRect(cx - 8, TOP - 11, 16, 16); } } }
          // 놓인 판자
          for (const k of planks) { P(k.pf ? '#ffe2a8' : '#c9a14e', k.x - camX, TOP - 1.5, k.len, 1.5); }
          // 자라는/넘어가는 판자
          if (state === 'grow' || state === 'fall' || state === 'fix') { const x0 = pr - camX; q.save(); q.translate(x0, TOP); q.rotate(state === 'grow' ? -Math.PI / 2 : state === 'fix' ? 0 : ang); q.shadowBlur = 6; q.shadowColor = '#ffcf80'; P('#e2b65c', 0, -1.5, len, 1.6); q.restore(); }
          // 인물: 바오로가 주인공 어깨에 기대어 절뚝이며 걷는다
          const walking = state === 'walk' || state === 'arrive', bx = walkX - camX, lean = -.16 + (walking ? Math.sin(tt * 7) * .05 : 0) + (stumble > 0 ? Math.sin(tt * 30) * .15 : 0);
          drawSil('paul', bx - 7, TOP, walking, lean, 1); drawSil(ME_ID, bx, TOP, walking, stumble > 0 ? Math.sin(tt * 30) * .1 : 0, 1);
          if (crossed >= 3 || state === 'fix') drawSil('barn', pillars[Math.max(0, cur - 1)].x + pillars[Math.max(0, cur - 1)].w - 10 - camX, TOP, false, 0, 1);
          q.restore(); drawParts(dt);
          hudFS = () => ({ l: `골짜기 ${crossed}/${NG}`, r: `완벽 ${perf} · 휘청 ${miss}`, p: crossed / NG });
          if (!RDY && state === 'idle' && crossed === 0 && T < 6) { q.fillStyle = 'rgba(255,240,210,.9)'; q.font = '700 7px sans-serif'; q.textAlign = 'center'; q.fillText('누르고 있으면 판자가 자라요', W / 2, 24); q.fillText('빨간 십자 한가운데에 닿으면 완벽!', W / 2, 33); q.textAlign = 'left'; }
        });
      }
      if (G === 'sneak') {
        /* 피시디아 안티오키아: 히트맨 GO식 보드 — 내가 한 칸 움직이면 경비병도 한 칸. 등불이 비추는 칸에 서면 들킨다(숨는 칸 제외).
           다섯 판에서 한 사람씩 율리아의 집으로 데려온다. 밤 골목 디오라마(달·지붕·시장 차양·등불 빛줄기)로 그린다. 판마다 별 세 개: 들키지 않기 · 정해진 차례 안에 · 두루마리 줍기 */
        /* 보드 규칙 (story.js 의 sneak 과 같은 내용 — 레벨 검증용) */
        const DIRS = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] };
        function parseLevel(L) {
          const nodes = {}, key = (x, y) => x + ',' + y; let S = null, P = null, R = null;
          L.map.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === ' ') return; nodes[key(x, y)] = { x, y, hide: ch === 'H', ch }; if (ch === 'G') S = key(x, y); if (ch === 'P') P = key(x, y); if (ch === 'R') R = key(x, y); }));
          const cut = new Set((L.cut || []).map((c) => c.split('|').sort().join('|')));
          const nb = (k) => { const n = nodes[k]; return Object.values(DIRS).map(([dx, dy]) => key(n.x + dx, n.y + dy)).filter((k2) => nodes[k2] && !cut.has([k, k2].sort().join('|'))); };
          return { nodes, key, S, P, R, nb, guards: L.guards };
        }
        function guardAt(g, t) { // {k:'x,y', dir}
          t = t + (g.off || 0);
          if (g.type === 'stand') return { k: g.at, dir: g.dir };
          if (g.type === 'turn') return { k: g.at, dir: g.dirs[t % g.dirs.length] };
          const n = g.path.length, per = 2 * (n - 1), m = t % per, i = m < n ? m : per - m; const fwd = m < n - 1;
          const a = g.path[i], b2 = g.path[fwd ? i + 1 : i - 1] || g.path[i];
          const [ax, ay] = a.split(',').map(Number), [bx, by] = b2.split(',').map(Number); let dir = bx > ax ? 'R' : bx < ax ? 'L' : by > ay ? 'D' : 'U';
          return { k: a, dir };
        }
        function sight(B, g, t) { const G = guardAt(g, t), out = []; let [x, y] = G.k.split(',').map(Number), prev = G.k; const [dx, dy] = DIRS[G.dir];
          for (let i = 0; i < (g.range || 1); i++) { x += dx; y += dy; const k = x + ',' + y; if (!B.nodes[k] || !B.nb(prev).includes(k)) break; out.push(k); prev = k; } return { at: G.k, dir: G.dir, see: out }; }
        function caught(B, t, p, f) { for (const g of B.guards) { const s = sight(B, g, t); if (s.at === p || (f && s.at === f)) return true; if (s.see.includes(p) && !B.nodes[p].hide) return true; if (f && s.see.includes(f) && !B.nodes[f].hide) return true; } return false; }
        function step(B, st, to) { // st {p,f,picked,t,scroll} -> new state or null(blocked) ; returns {st, caught}
          if (to !== st.p && !B.nb(st.p).includes(to)) return null; if (B.guards.some((g) => guardAt(g, st.t).k === to)) return null;
          const ns = { p: to, f: st.picked ? (to === st.p ? st.f : st.p) : null, picked: st.picked, t: st.t + 1, scroll: st.scroll || to === B.R };
          if (!st.picked && to === B.P) { ns.picked = true; ns.f = to; }
          return { st: ns, caught: caught(B, ns.t, ns.p, ns.picked ? ns.f : null) };
        }
        function solve(B, st0, needScroll) { const per = 60; const seen = new Set(), q = [[st0, []]]; while (q.length) { const [st, path] = q.shift(); if (st.picked && st.p === B.S && (!needScroll || st.scroll)) return path; if (path.length > 40) continue;
          for (const to of B.nb(st.p).concat([st.p])) { const r = step(B, st, to); if (!r || r.caught) continue; const k = [r.st.p, r.st.f, r.st.picked, r.st.t % per, needScroll ? r.st.scroll : 0].join(';'); if (seen.has(k)) continue; seen.add(k); q.push([r.st, path.concat(to)]); } } return null; }
        const LEVELS = [
          { who: '회당 서기', map: ['G...R', '. ...', '..H.P'], guards: [{ type: 'stand', at: '2,0', dir: 'D', range: 2 }] },
          { who: '퇴역 백인대장', map: ['G.....', '. H  .', '....R.', '   P  '], guards: [{ type: 'patrol', path: ['1,0', '2,0', '3,0', '4,0', '5,0'], range: 1, off: 4 }, { type: 'turn', at: '5,2', dirs: ['U', 'R', 'D', 'L'], range: 2 }] },
          { who: '포도밭 처녀', map: ['G..H..', '.. . .', 'R....P', '..H. .'], guards: [{ type: 'patrol', path: ['1,0', '1,1', '1,2', '1,3'], range: 1, off: 0 }, { type: 'turn', at: '0,3', dirs: ['L', 'R'], range: 1 }, { type: 'stand', at: '2,3', dir: 'L', range: 2 }] },
          { who: '천막 장인', map: ['G..H...', '. . . .', '...R..P', '.H. . .'], guards: [{ type: 'patrol', path: ['0,3', '1,3', '2,3'], range: 1, off: 4 }, { type: 'stand', at: '0,2', dir: 'D', range: 2 }, { type: 'turn', at: '4,1', dirs: ['U', 'R', 'D', 'L'], range: 2 }] },
          { who: '어린 목동', map: ['R..H..G', '. .  . ', '.....H.', '. . . .', 'P...H..'], guards: [{ type: 'patrol', path: ['3,4', '4,4', '5,4'], range: 1, off: 0 }, { type: 'turn', at: '6,4', dirs: ['U', 'R', 'D', 'L'], range: 2 }, { type: 'turn', at: '2,1', dirs: ['U', 'R', 'D', 'L'], range: 1 }] },
        ];
        /* 판 바꾸기: 할 때마다 다섯 판을 조금씩 다르게 — 좌우·상하 뒤집기, 두루마리 자리, 경비병 출발 박자를 섞는다.
           바꾼 판은 길찾기(solve)로 '데려올 수 있는지·두루마리까지 가능한지'와 걸음 수가 원래와 비슷한지 확인하고, 아니면 다시 뽑는다(안 되면 원래 판). */
        const flipL = (L, hx, vy) => { const rows = L.map.length, cols = Math.max(...L.map.map((r) => r.length)); const fk = (k) => { let [x, y] = k.split(',').map(Number); if (hx) x = cols - 1 - x; if (vy) y = rows - 1 - y; return x + ',' + y; }; const fd = (d) => (hx && d === 'L' ? 'R' : hx && d === 'R' ? 'L' : vy && d === 'U' ? 'D' : vy && d === 'D' ? 'U' : d);
          let map = L.map.map((r) => r.padEnd(cols, ' ')); if (hx) map = map.map((r) => [...r].reverse().join('')); if (vy) map = map.slice().reverse();
          return { who: L.who, map, cut: (L.cut || []).map((c) => c.split('|').map(fk).join('|')), guards: L.guards.map((g) => Object.assign({}, g, g.at ? { at: fk(g.at) } : {}, g.dir ? { dir: fd(g.dir) } : {}, g.dirs ? { dirs: g.dirs.map(fd) } : {}, g.path ? { path: g.path.map(fk) } : {})) }; };
        const plen = (L, sc) => { const B0 = parseLevel(L); const p0 = solve(B0, { p: B0.S, f: null, picked: false, t: 0, scroll: false }, sc); return p0 ? p0.length : -1; };
        const varyL = (L0, seed) => { const base = plen(L0, false), baseS = plen(L0, true);
          for (let tries = 0; tries < 24; tries++) { let L = flipL(L0, Math.random() < .5, Math.random() < .5);
            /* 두루마리 자리: 빈 길(.) 가운데 하나로 */ if (Math.random() < .7) { const sp = []; L.map.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') sp.push([x, y]); })); const pick = sp[Math.floor(Math.random() * sp.length)]; if (pick) L.map = L.map.map((r, y) => [...r].map((ch, x) => (ch === 'R' ? '.' : x === pick[0] && y === pick[1] ? 'R' : ch)).join('')); }
            /* 경비병 출발 박자 */ L.guards = L.guards.map((g) => (g.type === 'stand' ? g : Object.assign({}, g, { off: (g.off || 0) + Math.floor(Math.random() * 4) })));
            const a = plen(L, false), b = plen(L, true); if (a > 0 && b > 0 && a >= base - 1 && a <= base + 3 && b <= Math.max(baseS + 4, a + 6)) return L; }
          return L0; };
        let PLAY = LEVELS.map((L) => varyL(L)); window.__sneakPlay = () => PLAY;
        const WHO_AI = { '회당 서기': ['t_beard', '#5a6a8a'], '퇴역 백인대장': ['t_old', '#7a5a3a'], '포도밭 처녀': ['t_girl', '#8a4a6a'], '천막 장인': ['t_cloth', '#6a6a3a'], '어린 목동': ['t_boy', '#4a7a5a'] };
        let turnSum = 0, hintSum = 0, banT = 0, lv = 0, B = null, st = null, par = 0, hints = 0, caughtLv = 0, anim = 0, from = null, phase = 'play', phaseT = 0; const stars = [];
        let OX = 28, OY = 26, CS = 26, RS = 21; const SX = (k) => { const [x, y] = k.split(',').map(Number); return OX + x * CS + y * 5; }, SY = (k) => { const y = +k.split(',')[1]; return OY + y * RS; };
        const startLv = () => { B = parseLevel(PLAY[lv]); { const m = PLAY[lv].map, cols = Math.max(...m.map((r) => r.length)), rows = m.length; CS = cols >= 7 ? 23 : 26; RS = rows >= 5 ? 18 : 21; OX = Math.round((W - ((cols - 1) * CS + (rows - 1) * 5)) / 2); OY = Math.round((H - (rows - 1) * RS) / 2) + 6; } st = { p: B.S, f: null, picked: false, t: 0, scroll: false }; from = null; anim = 1; phase = 'play'; banT = 1.8; caughtLv = 0; hints = 0; par = (solve(B, st, false) || []).length + 2; hudUp(); };
        const hudUp = () => { hud.innerHTML = `<span>${lv + 1}/${LEVELS.length}판 · ${LEVELS[lv].who}</span><span>차례 <b>${st ? st.t : 0}</b>/${par} · 들킴 <b>${miss}</b></span>`; };
        const move = (to) => { if (over || phase !== 'play' || anim < 1) return; const r = step(B, st, to); if (!r) { tone(220, .06, 'square', .03); return; }
          from = { p: st.p, f: st.f, t: st.t, picked: st.picked, sc: st.scroll }; st = r.st; anim = 0; tone(to === from.p ? 300 : 440 + (st.t % 4) * 30, .06, 'triangle', .04); buzz(6);
          if (!from.picked && st.picked) { pop(`${LEVELS[lv].who}와 만났어요! 이제 집으로`, 'gd', 50, 22); tone(660, .1, 'triangle', .05); }
          if (st.scroll && !from.sc && to === B.R) { pop('두루마리를 주웠어요', 'gd', 50, 30); }
          if (r.caught) { phase = 'caught'; phaseT = 1.1; miss++; caughtLv++; shk = 1; buzz(50); sfx.no(); pop('들켰어요! 이 판을 다시 해요', 'ms', 50, 28); }
          else if (st.picked && st.p === B.S) { phase = 'clear'; phaseT = 1.6; turnSum += st.t; const s3 = [caughtLv === 0, st.t <= par && hints === 0, st.scroll]; stars[lv] = s3; const n = s3.filter(Boolean).length;
            pop(`${LEVELS[lv].who}를 데려왔어요 ${'★'.repeat(n)}${'☆'.repeat(3 - n)}`, 'pf', 50, 24); tone(660, .1); tone(880, .12, 'triangle', .05, .1); tone(1175, .2, 'triangle', .05, .2); }
          hudUp(); };
        const hint = () => { if (phase !== 'play' || anim < 1) return; const sol = solve(B, st, !st.scroll && false); if (sol && sol.length) { hints++; hintSum++; hintK = sol[0]; hintT = 1.6; pop('반짝이는 칸으로 가 보세요 · 도움 −60점', 'gd', 50, 30); } else pop('이 판을 다시 해 보세요', 'ms', 50, 30); };
        let hintK = null, hintT = 0;
        btnRow.style.gridTemplateColumns = '1.3fr 1fr 1fr'; mkBtn('⏸ 기다리기', () => move(st.p)); mkBtn('💡 도움', hint); mkBtn('↺ 다시', () => { if (phase === 'play') startLv(); });
        cv.addEventListener('pointerdown', (e) => { const pt = lp(e), mx = pt.x, my = pt.y + 4; let best = null, bd = 13; for (const k in B.nodes) { const d = Math.hypot(SX(k) - mx, SY(k) - my); if (d < bd) { bd = d; best = k; } }
          // 칸 사이를 눌렀거나 못 가는 칸 가장자리를 눌렀으면 가까운 '갈 수 있는 칸'(파랗게 빛나는 칸)으로 — 손가락이 조금 빗나가도 움직이게
          if (best !== st.p && phase === 'play') { const ok = B.nb(st.p).filter((k) => !B.guards.some((g) => guardAt(g, st.t).k === k)); if (!best || !ok.includes(best)) { let nb2 = null, nd = 21; for (const k of ok) { const d = Math.hypot(SX(k) - mx, SY(k) - my); if (d < nd) { nd = d; nb2 = k; } } if (nb2 && (!best || nd < bd + 6)) best = nb2; } }
          if (best) move(best); });
        document.addEventListener('keydown', function kd(e) { if (done) { document.removeEventListener('keydown', kd); return; } const d = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D' }[e.key]; if (d) { e.preventDefault(); const [x, y] = st.p.split(',').map(Number), [dx, dy] = DIRS[d]; move((x + dx) + ',' + (y + dy)); } else if (e.key === ' ') { e.preventDefault(); move(st.p); } });
        window.__sneak = () => 'board'; window.__board = () => ({ lv, phase, anim, st, hint: (solve(B, st, false) || [])[0] }); window.__boardMove = (k) => move(k); window.__boardPt = (k, dx, dy) => { const r = cv.getBoundingClientRect(); return [r.left + (FOX + SX(k) + (dx || 0)) / FW * r.width, r.top + (SY(k) + (dy || 0) - 4) / H * r.height]; };
        startLv();
        const pawn = (x, y, body, rim, h) => { h = h || 1; q.fillStyle = 'rgba(0,0,0,.35)'; q.beginPath(); q.ellipse(x, y + 1, 5, 2, 0, 0, 7); q.fill(); q.fillStyle = rim; q.beginPath(); q.ellipse(x, y, 4.5, 1.8, 0, 0, 7); q.fill(); q.fillStyle = body; q.beginPath(); q.moveTo(x - 3.5, y); q.lineTo(x - 1.6, y - 8 * h); q.lineTo(x + 1.6, y - 8 * h); q.lineTo(x + 3.5, y); q.fill(); q.beginPath(); q.arc(x, y - 9.5 * h, 2.6, 0, 7); q.fill(); q.fillStyle = 'rgba(255,255,255,.25)'; q.fillRect(x - 1.5, y - 7 * h, 1, 6 * h); };
        loopW((dt, tt) => {
          T += dt; anim = Math.min(1, anim + dt * 5.5); hintT = Math.max(0, hintT - dt);
          if (phase === 'caught') { phaseT -= dt; if (phaseT <= 0) { const keep = miss, cl = caughtLv; startLv(); caughtLv = cl; hudUp(); } }
          if (phase === 'clear') { phaseT -= dt; if (phaseT <= 0) { if (lv < LEVELS.length - 1) { lv++; startLv(); } else if (!over) { phase = 'done'; const tot = stars.flat().filter(Boolean).length; pop(`다섯 사람이 모두 모였어요 ★${tot}/${LEVELS.length * 3}`, 'pf', 50, 22); { const pts = Math.max(10, tot * 60 - miss * 40 - hintSum * 60 + Math.max(0, 400 - turnSum * 4)); pop(hintSum ? `${pts}점 · 도움 ${hintSum}번 −${hintSum * 60}` : `${pts}점 · 도움 없이!`, 'gd', 50, 34); rankLater(playT, miss, pts); } end(['한 번도 들키지 않고 다섯 사람을 모두 데려왔어요. 율리아의 집 창에 불이 켜져요.', '몇 번 들켰지만 다섯 사람을 모두 데려왔어요.', '여러 번 들켰지만 끝내 다섯 사람을 모두 데려왔어요.']); } } }
          // 밤하늘 · 달 · 먼 지붕 (디오라마 뒤쪽)
          const sk = q.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#060a1c'); sk.addColorStop(.55, '#121836'); sk.addColorStop(1, '#1c1828'); q.fillStyle = sk; q.fillRect(-60, 0, W + 120, H);
          for (let i = 0; i < 46; i++) { const sx = (i * 47.3) % (W + 100) - 50, sy = (i * 19.7) % 58; P(`rgba(255,250,230,${.2 + .4 * Math.abs(Math.sin(tt * 1.3 + i * 1.7))})`, sx, sy, 1, 1); }
          { const mx2 = 170, my2 = 15, mg = q.createRadialGradient(mx2, my2, 2, mx2, my2, 28); mg.addColorStop(0, 'rgba(236,232,206,.32)'); mg.addColorStop(1, 'rgba(236,232,206,0)'); q.fillStyle = mg; q.fillRect(mx2 - 28, my2 - 28, 56, 56); q.fillStyle = '#ece8ce'; q.beginPath(); q.arc(mx2, my2, 6, 0, 7); q.fill(); q.fillStyle = 'rgba(190,186,160,.55)'; q.beginPath(); q.arc(mx2 - 2, my2 - 1.5, 1.6, 0, 7); q.arc(mx2 + 2, my2 + 2, 1.1, 0, 7); q.fill(); }
          for (let i = 0; i < 14; i++) { const bx = -50 + i * 22 + ((i * 5) % 7), bw2 = 16 + (i * 7) % 9, bh = 16 + (i * 13) % 22, by = 52 - bh; q.fillStyle = '#0d0f1e'; q.fillRect(bx, by, bw2, bh + 40); if (i % 3 === 0) { q.beginPath(); q.arc(bx + bw2 / 2, by, bw2 / 2.4, Math.PI, 0); q.fill(); } else q.fillRect(bx - 1, by - 2, bw2 + 2, 2);
            for (let wy = by + 4; wy < 50; wy += 7) for (let wx = bx + 3; wx < bx + bw2 - 3; wx += 6) if (((wx * 7 + wy * 3 + i) % 5) === 0) { P(`rgba(255,196,110,${.55 + .25 * Math.sin(tt * 2 + wx)})`, wx, wy, 2, 3); } }
          q.save(); if (shk > 0) { q.translate((Math.random() - .5) * shk * 3, 0); shk = Math.max(0, shk - dt * 3); }
          // 돌 광장 판(두께 · 그림자 · 자갈 무늬 · 낮은 담)
          const ks = Object.keys(B.nodes), xs = ks.map(SX), ys = ks.map(SY), x0 = Math.min(...xs) - 16, x1 = Math.max(...xs) + 16, y0 = Math.min(...ys) - 12, y1 = Math.max(...ys) + 9, bw3 = x1 - x0, bh3 = y1 - y0;
          q.fillStyle = 'rgba(0,0,0,.5)'; q.fillRect(x0 + 4, y0 + 8, bw3, bh3 + 2);
          P('#1a1512', x0, y1, bw3, 6); for (let bx = x0; bx < x1; bx += 8) P('#2a221c', bx + ((bx / 8) % 2) * 4, y1 + 1, 6, 2), P('#241d18', bx, y1 + 4, 7, 1);
          const tg = q.createLinearGradient(0, y0, 0, y1); tg.addColorStop(0, '#34323c'); tg.addColorStop(1, '#2a2730'); q.fillStyle = tg; q.fillRect(x0, y0, bw3, bh3);
          for (let cy = y0 + 2; cy < y1 - 1; cy += 4) for (let cx = x0 + 2 + ((cy / 4) % 2) * 3; cx < x1 - 2; cx += 6) { const h2 = (cx * 13 + cy * 7) % 9; P(h2 < 3 ? '#3c3a46' : h2 < 6 ? '#2e2c36' : '#38343e', cx, cy, 5, 3); }
          const mv2 = q.createRadialGradient(x1, y0, 4, x1, y0, bw3 * .8); mv2.addColorStop(0, 'rgba(190,200,240,.12)'); mv2.addColorStop(1, 'rgba(190,200,240,0)'); q.fillStyle = mv2; q.fillRect(x0, y0, bw3, bh3);
          P('#5a5662', x0, y0 - 3, bw3, 3); P('#706c78', x0, y0 - 3, bw3, 1); for (let bx = x0; bx < x1 - 3; bx += 10) P('#5a5662', bx, y0 - 5, 4, 2);
          P('#4a4652', x0 - 2, y0 - 3, 2, bh3 + 9); P('#4a4652', x1, y0 - 3, 2, bh3 + 9);
          // 모서리 소품: 항아리 · 화분
          for (const [px2, py2, kind] of [[x0 + 4, y0 + 3, 0], [x1 - 7, y0 + 3, 1], [x0 + 4, y1 - 4, 1], [x1 - 7, y1 - 4, 0]]) { if (ks.some((k) => Math.abs(SX(k) - px2 - 2) < 10 && Math.abs(SY(k) - py2) < 7)) continue; if (kind === 0) { P('#3a2414', px2, py2 - 6, 5, 6); P('#a8603a', px2 + 1, py2 - 5, 3, 4); } else { P('#5a3a22', px2, py2 - 3, 5, 3); P('#3a6a3a', px2 - 1, py2 - 8, 7, 5); P('#5a8a4a', px2 + 1, py2 - 9, 3, 2); } }
          // 자갈길
          for (const k of ks) for (const k2 of B.nb(k)) if (k < k2) { q.lineCap = 'round'; q.strokeStyle = '#1e1a16'; q.lineWidth = 5; q.beginPath(); q.moveTo(SX(k), SY(k) + 1); q.lineTo(SX(k2), SY(k2) + 1); q.stroke(); q.strokeStyle = '#6a5a44'; q.lineWidth = 3.6; q.beginPath(); q.moveTo(SX(k), SY(k)); q.lineTo(SX(k2), SY(k2)); q.stroke(); q.strokeStyle = 'rgba(200,176,130,.55)'; q.lineWidth = 1; q.setLineDash([1.5, 2]); q.stroke(); q.setLineDash([]); q.lineCap = 'butt'; }
          // 등불 시야
          const curT = st.t; const seeSet = new Set(), beams = [];
          for (const g of B.guards) { const s2 = sight(B, g, curT); for (const k of s2.see) seeSet.add(k); if (s2.see.length) beams.push([s2.at, s2.see[s2.see.length - 1]]); }
          const pad = (x, y, top, side) => { q.fillStyle = side; q.beginPath(); q.moveTo(x - 8, y); q.lineTo(x - 6, y - 3); q.lineTo(x + 6, y - 3); q.lineTo(x + 8, y); q.lineTo(x + 8, y + 2); q.lineTo(x + 6, y + 4.5); q.lineTo(x - 6, y + 4.5); q.lineTo(x - 8, y + 2); q.closePath(); q.fill(); q.fillStyle = top; q.beginPath(); q.moveTo(x - 8, y - .5); q.lineTo(x - 6, y - 3.5); q.lineTo(x + 6, y - 3.5); q.lineTo(x + 8, y - .5); q.lineTo(x + 6, y + 2.5); q.lineTo(x - 6, y + 2.5); q.closePath(); q.fill(); };
          const near = new Set(phase === 'play' && anim >= 1 ? B.nb(st.p).filter((k) => !B.guards.some((g) => guardAt(g, st.t).k === k)) : []);
          for (const k of ks) { const x = SX(k), y = SY(k), n = B.nodes[k];
            pad(x, y, n.hide ? '#4a4038' : '#8a8478', n.hide ? '#2a221c' : '#4a463e'); if (!n.hide) { P('rgba(255,255,255,.18)', x - 5, y - 3, 10, 1); P('rgba(0,0,0,.18)', x - 2, y - 1, 1, 1); P('rgba(0,0,0,.18)', x + 3, y, 1, 1); }
            if (seeSet.has(k)) { q.fillStyle = `rgba(255,150,60,${.42 + .14 * Math.sin(tt * 7 + x)})`; q.beginPath(); q.ellipse(x, y - .5, 8.2, 3.8, 0, 0, 7); q.fill(); }
            if (near.has(k)) { q.strokeStyle = `rgba(170,220,255,${.55 + .4 * Math.sin(tt * 6)})`; q.lineWidth = 1; q.beginPath(); q.ellipse(x, y - .5, 9.4, 4.4, 0, 0, 7); q.stroke(); }
            if (hintT > 0 && hintK === k) { q.strokeStyle = `rgba(255,240,180,${hintT})`; q.lineWidth = 1.6; q.beginPath(); q.ellipse(x, y, 11, 5, 0, 0, 7); q.stroke(); }
            if (k === B.R && !st.scroll) { const by = y - 5 + Math.sin(tt * 3) * 1; const rg = q.createRadialGradient(x, by, 0, x, by, 8); rg.addColorStop(0, 'rgba(255,230,160,.5)'); rg.addColorStop(1, 'rgba(255,230,160,0)'); q.fillStyle = rg; q.fillRect(x - 8, by - 8, 16, 16); P('#2a1a10', x - 4, by - 2, 9, 4); P('#f4ecdd', x - 3, by - 1, 7, 2); P('#c9a14e', x - 4, by - 2, 1, 4); P('#c9a14e', x + 4, by - 2, 1, 4); P('#a83a2e', x, by - 1, 1, 2); } }
          // 등불 빛줄기
          for (const [a3, b3] of beams) { const gx = SX(a3), gy = SY(a3) - 6, ex = SX(b3), ey = SY(b3), ang = Math.atan2(ey - gy, ex - gx), len3 = Math.hypot(ex - gx, ey - gy) + 7, nx = -Math.sin(ang), ny = Math.cos(ang);
            const bg2 = q.createLinearGradient(gx, gy, gx + Math.cos(ang) * len3, gy + Math.sin(ang) * len3); bg2.addColorStop(0, `rgba(255,200,110,${.32 + .06 * Math.sin(tt * 9)})`); bg2.addColorStop(1, 'rgba(255,170,80,0)'); q.fillStyle = bg2; q.beginPath(); q.moveTo(gx + nx, gy + ny); q.lineTo(gx + Math.cos(ang) * len3 + nx * 8, gy + Math.sin(ang) * len3 + ny * 4); q.lineTo(gx + Math.cos(ang) * len3 - nx * 8, gy + Math.sin(ang) * len3 - ny * 4); q.lineTo(gx - nx, gy - ny); q.closePath(); q.fill(); }
          // 말 위치(애니메이션)
          const ease = anim < 1 ? 1 - Math.pow(1 - anim, 3) : 1, lerpK = (a2, b2) => a2 && b2 && a2 !== b2 ? [SX(a2) + (SX(b2) - SX(a2)) * ease, SY(a2) + (SY(b2) - SY(a2)) * ease - Math.sin(ease * Math.PI) * 3] : b2 ? [SX(b2), SY(b2)] : null;
          const items = [], walkNow = anim < 1;
          const person = (x, y, ai, c, dir, hid, extra) => { if (hid) { q.save(); q.globalAlpha = .55; } fig({ x, y: y + 1, tx: x + (walkNow ? dir : 0) * 2, dir, ai, c, sc: 1, walk: walkNow }, tt); if (hid) q.restore(); if (extra) extra(); };
          // 집(목적지)
          { const hx = SX(B.S), hy = SY(B.S); items.push({ y: hy - 2, f: () => { P('#1a120c', hx - 10, hy - 17, 20, 15); P('#8a6a4a', hx - 9, hy - 16, 18, 13); P('#6a4a32', hx - 9, hy - 6, 18, 3); P('#4a2a1a', hx - 11, hy - 20, 22, 4); P('#6a3a22', hx - 10, hy - 21, 20, 2); P('#3a2414', hx - 2, hy - 10, 5, 8); const wl = .6 + .3 * Math.sin(tt * 3); P(`rgba(255,214,120,${wl})`, hx + 4, hy - 13, 3, 3); P(`rgba(255,214,120,${wl})`, hx - 7, hy - 13, 3, 3); const hg = q.createRadialGradient(hx, hy - 10, 1, hx, hy - 10, 16); hg.addColorStop(0, `rgba(255,210,130,${.25 * wl})`); hg.addColorStop(1, 'rgba(255,210,130,0)'); q.fillStyle = hg; q.fillRect(hx - 16, hy - 26, 32, 32); } }); }
          for (const g of B.guards) { const gp = from ? guardAt(g, from.t) : null, gn = guardAt(g, st.t), pos = lerpK(gp ? gp.k : gn.k, gn.k), [dx, dy] = DIRS[gn.dir], fd = dx || (g._fd || 1); g._fd = fd;
            items.push({ y: pos[1], f: () => { person(pos[0], pos[1], 't_soldier', '#7a2a22', fd, false); const lx = pos[0] + dx * 5 + (dx ? 0 : fd * 3), ly = pos[1] - 7 + dy * 1.5; const lg = q.createRadialGradient(lx, ly, 0, lx, ly, 7); lg.addColorStop(0, 'rgba(255,200,110,.95)'); lg.addColorStop(1, 'rgba(255,160,60,0)'); q.fillStyle = lg; q.fillRect(lx - 7, ly - 7, 14, 14); P('#3a2414', lx - 1, ly - 2, 3, 1); P('#ffd27a', lx - 1, ly - 1, 3, 3);
              if (g.type === 'turn') { const nd = guardAt(g, st.t + 1).dir, [ndx, ndy] = DIRS[nd]; q.fillStyle = 'rgba(255,240,200,.9)'; q.font = '700 6px sans-serif'; q.textAlign = 'center'; q.fillText({ L: '←', R: '→', U: '↑', D: '↓' }[nd], pos[0] + ndx * 7, pos[1] - 19 + ndy * 3); q.textAlign = 'left'; } } }); }
          const [wai, wc] = WHO_AI[LEVELS[lv].who] || ['t_young', '#6a5a4a'];
          if (!st.picked) items.push({ y: SY(B.P), f: () => person(SX(B.P), SY(B.P), wai, wc, -1, false, () => { const by = SY(B.P) - 22 + Math.sin(tt * 4); P('#1f2a30', SX(B.P) - 3, by - 1, 7, 8); P('#ffe2a8', SX(B.P) - 1, by, 3, 4); P('#ffe2a8', SX(B.P) - 1, by + 5, 3, 1); }) });
          else { const fp = lerpK(from && from.f ? from.f : st.f, st.f); if (fp) { const fk = st.f; items.push({ y: fp[1] - .1, f: () => person(fp[0] + (st.f === st.p ? 4 : 0), fp[1], wai, wc, fp[0] < (lerpK(from ? from.p : st.p, st.p) || [0])[0] ? 1 : -1, fk && B.nodes[fk] && B.nodes[fk].hide) }); } }
          const pp = lerpK(from ? from.p : st.p, st.p), pdir = from && SX(st.p) < SX(from.p) ? -1 : 1;
          items.push({ y: pp[1] + .1, f: () => person(pp[0], pp[1], MEc.ai || 'me_m', MEc.robe, pdir, B.nodes[st.p].hide, () => { if (phase === 'caught') { q.fillStyle = '#ff6a50'; q.font = '900 10px sans-serif'; q.textAlign = 'center'; q.fillText('!', pp[0], pp[1] - 19); q.textAlign = 'left'; } }) });
          // 시장 차양(숨는 칸): 사람보다 앞에 그려서 가려 준다
          for (const k of ks) if (B.nodes[k].hide) { const x = SX(k), y = SY(k); items.push({ y: y + .3, f: () => { P('#2a1a10', x - 8, y - 16, 1, 15); P('#2a1a10', x + 7, y - 16, 1, 15); for (let i = 0; i < 8; i++) P(i % 2 ? '#e8dcc0' : '#b8443a', x - 9 + i * 2.25, y - 18, 2.25, 4); P('rgba(0,0,0,.35)', x - 9, y - 14, 18, 1); for (let i = 0; i < 8; i++) P(i % 2 ? '#d8ccb0' : '#a83a30', x - 9 + i * 2.25, y - 14 + (i % 2), 2.25, 1.5); P('#5a3a22', x - 7, y - 4, 5, 4); P('#7a5a3a', x - 6, y - 4, 3, 1); P('#6a4a2a', x + 3, y - 3, 4, 3); } }); }
          items.sort((a2, b2) => a2.y - b2.y).forEach((it) => it.f());
          // 밤 안개
          for (let i = 0; i < 5; i++) { const fx = ((i * 61 + tt * 4) % (W + 80)) - 40, fy = 30 + (i * 17) % 70; const fgr = q.createRadialGradient(fx, fy, 2, fx, fy, 30); fgr.addColorStop(0, 'rgba(160,170,210,.06)'); fgr.addColorStop(1, 'rgba(160,170,210,0)'); q.fillStyle = fgr; q.fillRect(fx - 30, fy - 30, 60, 60); }
          if (phase === 'caught') { q.fillStyle = `rgba(200,40,40,${Math.min(.35, phaseT * .4)})`; q.fillRect(0, 0, W, H); }
          if (phase === 'clear') { const gl = q.createRadialGradient(SX(B.S), SY(B.S) - 8, 2, SX(B.S), SY(B.S) - 8, 40 * (1.6 - phaseT)); gl.addColorStop(0, 'rgba(255,220,140,.6)'); gl.addColorStop(1, 'rgba(255,220,140,0)'); q.fillStyle = gl; q.fillRect(0, 0, W, H); }
          q.restore(); drawParts(dt);
          banT = Math.max(0, banT - dt);
          hudFS = () => ({ l: `${lv + 1}/${LEVELS.length}판 · ${LEVELS[lv].who}`, r: `차례 ${st.t}/${par} · 들킴 ${miss}`, p: (lv + (phase === 'clear' ? 1 : 0)) / LEVELS.length });
          if (!FS && !RDY && lv === 0 && st.t === 0 && phase === 'play') { q.fillStyle = 'rgba(255,240,210,.92)'; q.font = '700 6.5px sans-serif'; q.textAlign = 'center'; q.fillText('반짝이는 칸을 눌러 이동 · 주황 칸은 등불 빛', W / 2, 9); q.textAlign = 'left'; }
          if (FS && lv === 0 && st.t === 0 && phase === 'play' && banT <= 0) { q.fillStyle = 'rgba(255,240,210,.92)'; q.font = '700 6.5px sans-serif'; q.textAlign = 'center'; q.fillText('반짝이는 칸을 눌러 이동 · 주황 칸은 등불 빛', W / 2, H - 4); q.textAlign = 'left'; }
          if (banT > 0 && phase === 'play' && !RDY && cdT <= 0) { const a4 = Math.min(1, banT * 2), by = H / 2 - 12; q.globalAlpha = a4; rrW(W / 2 - 52, by, 104, 24, 5); q.fillStyle = 'rgba(20,16,26,.88)'; q.fill(); q.strokeStyle = 'rgba(226,182,92,.8)'; q.lineWidth = 1; q.stroke(); q.textAlign = 'center'; q.fillStyle = '#ffe2a8'; q.font = '700 7px sans-serif'; q.fillText(`${lv + 1}/${LEVELS.length}판`, W / 2, by + 9); q.fillStyle = '#fff4e0'; q.font = '700 8px sans-serif'; { const wn = LEVELS[lv].who, cc = wn.charCodeAt(wn.length - 1) - 0xAC00; q.fillText(`${wn}${cc >= 0 && cc % 28 ? '을' : '를'} 데려와요`, W / 2, by + 19); } q.textAlign = 'left'; q.globalAlpha = 1; }
        });
      }
      if (G === 'doubt') {
        /* 예루살렘(사도 9,26-27): '의심 풀기' — 다이너 대시·굿 피자식. 제자들이 문으로 들어와 자리에서 의심하는 말을 하고, 하트(기다림)가 닳는다.
           제자를 눌러 말을 듣고, 바르나바가 전할 알맞은 이야기 카드 3장 중 하나를 고른다. 맞으면 마음이 열려 식탁에 앉고, 틀리면 하트가 깎인다.
           점수 겨루기(이번 달 순위 'doubt'). 가로 큰 화면, 음악 'barnabas'. */
        const PAIRS = [['그는 스테파노가 죽을 때 거기 있던 사람이오!', '다마스쿠스 길에서 주님을 뵙고 완전히 바뀌었소', '사도 9,3-6'],
          ['우리를 잡으러 온 첩자 아니오?', '다마스쿠스 회당에서 예수님을 담대히 전했소', '사도 9,20.27'],
          ['대사제의 편지를 들고 다니던 자요.', '그 일로 이제는 자기가 쫓기는 몸이 되었소', '사도 9,23'],
          ['말로만 바뀐 척하는 거겠지.', '예수님을 전하다 목숨까지 위협받았소', '사도 9,23-24'],
          ['왜 하필 그런 사람을 믿어야 하오?', '주님께서 그를 당신의 그릇으로 고르셨소', '사도 9,15'],
          ['그가 눈이 멀었다던데?', '아나니아스가 안수하자 다시 보게 되었소', '사도 9,17-18'],
          ['밤에 성을 빠져나왔다던데?', '제자들이 바구니에 태워 성벽으로 내려 주었소', '사도 9,25'],
          ['그를 아는 사람이 하나도 없잖소.', '내가 그를 보증하겠소. 내 손을 잡으시오', '사도 9,27'],
          ['세례는 받았소?', '아나니아스에게서 세례를 받았소', '사도 9,18'],
          ['예수님을 무엇이라 전하오?', '“예수님은 하느님의 아드님이시다” 하고 전하오', '사도 9,20']];
        /* 헷갈리지 않게: 이 질문에도 그럴듯한 다른 대답(번호)은 틀린 카드로 내지 않는다 */
        const ALSO = { 0: [4], 1: [2, 3, 7, 9], 2: [1, 3], 3: [1, 2], 4: [0, 7], 7: [4], 9: [1] };
        const WHO = ['peter', 't_beard', 't_woman', 't_old', 't_young', 't_cloth', 't_girl', 't_beard', 't_old', 't_woman'];
        const SLOT = [[126, 98]]; const TOT = 10; /* 차분하게: 한 사람씩, 들어와 말하면 카드가 저절로 열림 */
        let made = 0, ok = 0, wrong = 0, left = 0, combo = 0, pts = 0, sel = -1, nextT = .6, runT = 0, cards = null, flashBad = 0; const ppl = [];
        const comeIn = () => { const free = SLOT.map((_, i) => i).filter((i) => !ppl.some((p2) => p2.s === i && !p2.gone)); if (!free.length || made >= TOT) return; const s2 = free[Math.floor(Math.random() * free.length)]; const pi = Math.floor(Math.random() * PAIRS.length);
          const used = ppl.map((x) => x.pi); let pj = pi; for (let k = 0; k < PAIRS.length && used.includes(pj); k++) pj = (pj + 1) % PAIRS.length; ppl.push({ s: s2, x: 200, ai: WHO[made % WHO.length], pi: pj, pat: 1, rate: 1 / Math.max(7, 12 - made * .5), st: 'walk', t: 0, gone: 0 }); made++; };
        const pickP = (i) => { const p2 = ppl[i]; if (!p2 || p2.st !== 'wait') return; sel = i; const right = PAIRS[p2.pi][1]; const bad = [p2.pi].concat(ALSO[p2.pi] || []); const pool = PAIRS.filter((_, k) => !bad.includes(k)).map((x) => x[1]); for (let k = pool.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [pool[k], pool[j]] = [pool[j], pool[k]]; }
          const opts = [right, pool[0], pool[1]]; for (let k = 2; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [opts[k], opts[j]] = [opts[j], opts[k]]; } cards = opts.map((t2) => ({ t: t2, ok: t2 === right })); tone(520, .04); };
        const answer = (k) => { const p2 = ppl[sel]; if (!p2 || !cards) return; const c = cards[k]; if (!c) return;
          if (c.ok) { ok++; combo++; const g = Math.round(100 + p2.pat * 120 + Math.min(combo, 8) * 15); pts += g; p2.st = 'happy'; p2.t = 0; burst(SLOT[p2.s][0], SLOT[p2.s][1] - 26, '#ffd27a', 12); tone(660, .08); tone(880, .1); pop(combo >= 3 ? `${combo}연속! +${g}` : `마음이 열렸어요 +${g}`, 'pf', SLOT[p2.s][0] / W * 100, 26); sel = -1; cards = null; }
          else { wrong++; miss++; combo = 0; pts = Math.max(0, pts - 40); p2.pat = Math.max(0, p2.pat - .3); flashBad = .12; buzz(25); sfx.no(); pop('다른 이야기를 골라 봐요 −40', 'ms', 50, 30); cards.splice(k, 1); } };
        const cardBox = (k, n) => { const y0 = H - 2 - n * 12.5, w2 = W - 16; return { x: 8, y: y0 + k * 12.5, w: w2, h: 11.5 }; };
        cv.addEventListener('pointerdown', (e) => { if (RDY || cdT > 0 || over) return; const pt = lp(e);
          if (cards) { for (let k = 0; k < cards.length; k++) { const b = cardBox(k, cards.length); if (pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h) { answer(k); return; } } }
          let best = -1, bd = 20; ppl.forEach((p2, i) => { if (p2.st !== 'wait') return; const d = Math.hypot(pt.x - SLOT[p2.s][0], (pt.y - (SLOT[p2.s][1] - 14)) * .7); if (d < bd) { bd = d; best = i; } }); if (best >= 0) pickP(best); else if (cards && pt.y < H - 50) { sel = -1; cards = null; } });
        window.__doubt = () => ({ ppl: ppl.map((p2, i) => ({ i, st: p2.st, pat: p2.pat, right: PAIRS[p2.pi][1] })), cards: cards && cards.map((c) => c.t), sel, ok, wrong, left, made, pts });
        window.__doubtPick = pickP; window.__doubtAns = answer;
        hud.innerHTML = '<span>제자를 눌러 말을 듣고, 알맞은 이야기를 골라요</span><span></span>';
        hudFS = () => ({ l: '의심 풀기 (사도 9,26-27)', r: `${pts}점 · ${Math.min(made, TOT)}/${TOT}번째 제자`, p: (ok + left) / TOT });
        sideFS = () => { const rx = FOX + W + 6; q.fillStyle = 'rgba(255,226,168,.9)'; q.font = '700 5.5px sans-serif'; q.textAlign = 'center'; q.fillText('점수', rx + 6.5, 22); q.font = '800 8px sans-serif'; q.fillText(String(pts), rx + 6.5, 32); q.font = '700 5px sans-serif'; q.fillText('연속', rx + 6.5, 44); q.font = '800 8px sans-serif'; q.fillText(String(combo), rx + 6.5, 54);
          const lx = FOX - 19; q.font = '700 5px sans-serif'; q.fillText('돌아섬', lx + 6.5, 22); q.font = '800 8px sans-serif'; q.fillStyle = left ? '#ff9a7a' : '#ffe2a8'; q.fillText(String(left), lx + 6.5, 32); q.textAlign = 'left'; };
        const bgR = new Image(); bgR.src = '../bg/room.png';
        const heart = (x, y, f) => { q.fillStyle = 'rgba(0,0,0,.55)'; q.fillRect(x - 1, y - 1, 26, 6); for (let k = 0; k < 4; k++) { const v = Math.max(0, Math.min(1, f * 4 - k)); q.fillStyle = '#4a2a2a'; q.fillRect(x + k * 6.4, y, 5, 4); q.fillStyle = f > .5 ? '#e25a6a' : f > .25 ? '#e8a04a' : '#ff5a4a'; q.fillRect(x + k * 6.4, y, 5 * v, 4); } };
        const bubble = (x, y, t2, hot) => { q.font = '700 5.4px sans-serif'; const lines = []; let cur2 = ''; for (const ch of t2) { if (q.measureText(cur2 + ch).width > 60) { lines.push(cur2); cur2 = ch; } else cur2 += ch; } lines.push(cur2); const bw = Math.min(66, Math.max(...lines.map((l) => q.measureText(l).width)) + 8), bh = lines.length * 7 + 4, bx = Math.max(2, Math.min(W - bw - 2, x - bw / 2));
          rrW(bx, y - bh, bw, bh, 3); q.fillStyle = hot ? 'rgba(255,236,226,.97)' : 'rgba(255,250,238,.95)'; q.fill(); q.strokeStyle = hot ? '#e2725a' : '#8a6a42'; q.lineWidth = .6; q.stroke(); q.fillStyle = '#2a1a10'; q.textAlign = 'center'; lines.forEach((l, i) => q.fillText(l, bx + bw / 2, y - bh + 7 + i * 7)); q.textAlign = 'left'; };
        loopW((dt, tt) => {
          if (!over && dt > 0) { runT += dt; const busy = ppl.some((p2) => !p2.gone); if (!busy && made < TOT) { nextT -= dt; if (nextT <= 0) { comeIn(); nextT = .7; } } }
          for (let i = 0; i < ppl.length; i++) { const p2 = ppl[i]; if (p2.gone) continue; p2.t += dt; const [sx] = SLOT[p2.s];
            if (p2.st === 'walk') { p2.x += (sx - p2.x) * Math.min(1, dt * 3.2); if (Math.abs(p2.x - sx) < 1) { p2.x = sx; p2.st = 'wait'; p2.t = 0; } }
            else if (p2.st === 'wait') { if (sel !== i && p2.t > .7) pickP(i); if (p2.t > .7) p2.pat -= p2.rate * dt; if (p2.pat <= 0) { p2.st = 'leave'; left++; miss++; combo = 0; if (sel === i) { sel = -1; cards = null; } pop('돌아서 나갔어요', 'ms', sx / W * 100, 30); buzz(30); } }
            else if (p2.st === 'happy') { p2.x -= dt * 26; if (p2.t > 1.3) { p2.st = 'sit'; p2.gone = 1; } }
            else if (p2.st === 'leave') { p2.x += dt * 70; if (p2.x > 210) p2.gone = 1; } }
          if (!over && made >= TOT && ppl.every((p2) => p2.gone)) { const fin = runT; end([`${pts}점 · 한 사람도 돌아서지 않고 모두 마음을 열었어요. 사울이 공동체에 받아들여져요. (사도 9,28)`, `${pts}점 · 몇 사람은 돌아섰지만 많은 이가 마음을 열었어요.`, `${pts}점 · 의심이 깊었지만 바르나바는 끝까지 사울 곁에 있었어요.`]); rankLater(fin, miss, pts); }
          // 그리기 — 사도들이 모인 집
          if (bgR.complete && bgR.naturalWidth) { q.imageSmoothingEnabled = false; q.drawImage(bgR, 0, 0, W, H); } else P('#2a1e18', 0, 0, W, H); P('rgba(10,6,4,.18)', 0, 0, W, H);
          for (let k = 0; k < Math.min(ok, 7); k++) fig({ x: 100 + k * 10, y: 84, tx: 100 + k * 10, dir: k % 2 ? -1 : 1, ai: WHO[k % WHO.length], sc: 1.6 }, tt); /* 마음 연 제자들이 식탁에 둘러앉음 */
          P('#6a4a2a', 92, 78, 74, 5); P('#4a321c', 96, 83, 3, 14); P('#4a321c', 158, 83, 3, 14); for (let k = 0; k < Math.min(ok, 10); k++) P('#e9dcc0', 96 + k * 7, 75, 4, 3);
          fig({ x: 24, y: 100, tx: 24, dir: 1, ai: 'saul', sc: 2 }, tt); fig({ x: 44, y: 100, tx: 44, dir: 1, ai: 'barn', sc: 2, pose: cards ? 'arms' : null }, tt);
          P('#3a2616', 186, 50, 8, 50); P('#5a3a22', 187, 52, 6, 46);
          ppl.forEach((p2, i) => { if (p2.gone) return; const [sx, sy] = SLOT[p2.s]; fig({ x: p2.x, y: sy, tx: p2.st === 'walk' || p2.st === 'leave' ? p2.x - 5 : p2.x, dir: p2.st === 'leave' ? 1 : -1, ai: p2.ai, sc: 2 }, tt);
            if (p2.st === 'wait') { heart(sx - 12, sy - 62 - (p2.s % 2) * 16, p2.pat); if (sel !== i) bubble(sx, sy - 37 - (p2.s % 2) * 16, PAIRS[p2.pi][0], p2.pat < .3); if (sel === i) { q.strokeStyle = `rgba(255,214,120,${.6 + .4 * Math.sin(tt * 8)})`; q.lineWidth = .8; q.beginPath(); q.ellipse(sx, sy + 1, 9, 3, 0, 0, 7); q.stroke(); } }
            if (p2.st === 'happy') { q.font = '700 9px sans-serif'; q.textAlign = 'center'; q.fillStyle = '#e25a6a'; q.fillText('♥', sx, sy - 30 - p2.t * 8); q.textAlign = 'left'; } });
          if (cards) { const p2 = ppl[sel]; if (p2) bubble(SLOT[p2.s][0], SLOT[p2.s][1] - 37 - (p2.s % 2) * 16, PAIRS[p2.pi][0], p2.pat < .3); P('rgba(8,6,12,.6)', 0, H - 10 - cards.length * 12.5, W, cards.length * 12.5 + 10); q.font = '700 5.2px sans-serif'; q.fillStyle = '#ffe2a8'; q.fillText('바르나바가 전할 이야기를 고르세요', 8, H - 4.5 - cards.length * 12.5);
            cards.forEach((c, k) => { const b = cardBox(k, cards.length); rrW(b.x, b.y, b.w, b.h, 3); q.fillStyle = 'rgba(255,248,232,.96)'; q.fill(); q.strokeStyle = '#c9a14e'; q.lineWidth = .6; q.stroke(); q.fillStyle = '#8a3a2a'; q.font = '800 6px sans-serif'; q.fillText(['①', '②', '③'][k], b.x + 4, b.y + 8); q.fillStyle = '#2a1a10'; q.font = '700 5.8px sans-serif'; q.fillText(c.t, b.x + 13, b.y + 8); }); }
          else if (!over && ppl.some((p2) => p2.st === 'wait')) { q.font = '700 5.6px sans-serif'; q.fillStyle = 'rgba(255,240,210,.85)'; q.textAlign = 'center'; q.fillText('제자의 말을 들어 보세요…', W / 2, H - 4); q.textAlign = 'left'; }
          if (flashBad > 0) { flashBad -= dt; q.fillStyle = `rgba(220,60,40,${flashBad * .6})`; q.fillRect(0, 0, W, H); }
          drawParts(dt);
          if (!FS) hud.innerHTML = `<span>마음 연 사람 <b>${ok}</b>/${TOT} · 돌아섬 ${left}</span><span><b>${pts}</b>점</span>`;
        });
      }
      if (G === 'leak') {
        /* 폭풍(사도 27장): 과일 닌자식 '짐 내던지기' — 화물칸에서 솟는 짐을 손가락으로 그어 바다로. 사람·빵 바구니는 긋지 않기.
           뱃전에서 물이 새면 톡 눌러 막기. 놓친 짐·새는 물로 물이 차오르고, 가득 차면 그 구간을 다시. 3구간: 짐(27,18) → 배의 기구(27,19) → 밀(27,38).
           시간 겨루기(⏱)와 이번 달 순위. 가로 큰 화면, 폭풍 밤 갑판 배경(bg/storm_hd.png), 음악 'tempest'. */
        const bgS = new Image(); bgS.src = '../bg/storm_hd.png';
        const SEC = [{ t: '1구간 · 짐을 바다에', c: '사도 27,18', need: 16, kinds: ['crate', 'sack', 'amph', 'crate'], haz: .1, gap: [1.0, 1.5], many: 2 },
          { t: '2구간 · 배의 기구도', c: '사도 27,19', need: 12, kinds: ['spar', 'rope', 'pulley', 'crate'], haz: .14, gap: [.9, 1.35], many: 2 },
          { t: '3구간 · 밀을 바다에', c: '사도 27,38', need: 22, kinds: ['wheat', 'wheat', 'sack', 'wheat'], haz: .16, gap: [.7, 1.1], many: 3 }];
        const LK = [[34, 86], [56, 90], [80, 92], [128, 90], [150, 84]];
        let sec = 0, got = 0, water = .1, state = 'play', clrT = 0, runT = 0, spawnT = .8, flashT = 0, boltT = 3, slowT = 0, combo = 0, comboT = 0, bubT = 1.5, sinkT = 0, light = 0, falls = 0;
        const items = [], bits = [], leaks = [], trail = []; let leakT = 4, down = null;
        const SZ = { crate: [12, 1], sack: [11, 1], amph: [10, 1], spar: [16, 2], rope: [11, 1], pulley: [10, 1], wheat: [11, 1], bread: [11, 1], man: [10, 1] };
        const spawn = () => { const S2 = SEC[sec], n = 1 + Math.floor(Math.random() * S2.many);
          for (let i = 0; i < n; i++) { const haz = Math.random() < S2.haz, k = haz ? (Math.random() < .5 ? 'bread' : 'man') : S2.kinds[Math.floor(Math.random() * S2.kinds.length)];
            const x = 88 + Math.random() * 28; items.push({ k, x, y: 84, vx: (x < 102 ? -1 : 1) * (8 + Math.random() * 46), vy: -(118 + Math.random() * 44), r: 0, vr: (Math.random() - .5) * 5, hp: SZ[k][1], haz: k === 'bread' || k === 'man', hitT: 0, rise: .25 }); } };
        const drawItem = (it) => { const k = it.k; q.save(); q.translate(it.x, it.y); q.rotate(it.r); q.scale(1.3, 1.3);
          const gl = q.createRadialGradient(0, 0, 1, 0, 0, 12); gl.addColorStop(0, it.haz ? 'rgba(255,90,70,.35)' : 'rgba(220,236,255,.22)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gl; q.fillRect(-12, -12, 24, 24);
          const R2 = (c, x, y, w, h) => { q.fillStyle = c; q.fillRect(x, y, w, h); };
          if (k === 'crate') { R2('#e8f0ff', -7.6, -6.6, 15.2, 13.2); R2('#3a2212', -7, -6, 14, 12); R2('#9a6234', -6, -5, 12, 10); R2('#c48c50', -6, -5, 12, 1.2); R2('#6e4422', -6, -2, 12, .8); R2('#6e4422', -6, 1.5, 12, .8); q.strokeStyle = '#6e4422'; q.lineWidth = .8; q.beginPath(); q.moveTo(-6, -5); q.lineTo(6, 5); q.stroke(); }
          else if (k === 'sack' || k === 'wheat') { q.fillStyle = '#e8f0ff'; q.beginPath(); q.ellipse(0, 1.5, 6.3, 6.3, 0, 0, 7); q.fill(); q.fillStyle = '#463420'; q.beginPath(); q.ellipse(0, 1.5, 5.6, 5.6, 0, 0, 7); q.fill(); q.fillStyle = k === 'wheat' ? '#e2c27a' : '#d6ba80'; q.beginPath(); q.ellipse(0, 1.5, 4.8, 4.8, 0, 0, 7); q.fill(); R2('#463420', -1.6, -6, 3.2, 3.6); if (k === 'wheat') { R2('#f4d890', -1, -8, .8, 3); R2('#f4d890', .6, -8.5, .8, 3); R2('#f4d890', -2.4, -7.6, .8, 2.6); } R2('rgba(255,255,255,.35)', -3, -1, 1.4, 1.4); }
          else if (k === 'amph') { q.fillStyle = '#e8f0ff'; q.beginPath(); q.ellipse(0, 1, 5, 6.6, 0, 0, 7); q.fill(); q.fillStyle = '#3c1c0e'; q.beginPath(); q.ellipse(0, 1, 4.4, 6, 0, 0, 7); q.fill(); q.fillStyle = '#ba6234'; q.beginPath(); q.ellipse(0, 1, 3.6, 5.2, 0, 0, 7); q.fill(); R2('#963e22', -1.2, -7.5, 2.4, 4); R2('rgba(255,210,170,.5)', -2, -2, 1, 3); }
          else if (k === 'spar') { R2('#e8f0ff', -14.6, -2.6, 29.2, 5.2); R2('#3c2412', -14, -2, 28, 4); R2('#aa7842', -13, -1, 26, 2); R2('#4a4a52', -5, -3.4, 3, 6.8); R2('#4a4a52', 4, -3.4, 2.4, 6.8); if (it.hp < 2) { R2('#ffe2a8', -1, -3, 1, 6); } }
          else if (k === 'rope') { q.strokeStyle = '#e8f0ff'; q.lineWidth = 3.6; q.beginPath(); q.arc(0, 0, 4.6, 0, 7); q.stroke(); q.strokeStyle = '#8a6a3a'; q.lineWidth = 2.4; q.beginPath(); q.arc(0, 0, 4.6, 0, 7); q.stroke(); q.strokeStyle = '#c8a466'; q.lineWidth = .8; q.beginPath(); q.arc(0, 0, 3, 0, 7); q.stroke(); }
          else if (k === 'pulley') { q.fillStyle = '#e8f0ff'; q.beginPath(); q.arc(0, 0, 5.4, 0, 7); q.fill(); q.fillStyle = '#5a3a20'; q.beginPath(); q.arc(0, 0, 4.8, 0, 7); q.fill(); q.fillStyle = '#a0784a'; q.beginPath(); q.arc(0, 0, 3.4, 0, 7); q.fill(); R2('#3a3a42', -.8, -7, 1.6, 4); R2('#2a1a10', -.8, -.8, 1.6, 1.6); }
          else if (k === 'bread') { R2('#ffb0a0', -7.6, -2.6, 15.2, 7.6); R2('#5a3c1e', -7, -2, 14, 6.4); R2('#a07038', -6, -1.2, 12, 4.6); for (const bx of [-5, -1, 3]) { q.fillStyle = '#e8b460'; q.beginPath(); q.ellipse(bx + 1.5, -2.6, 2.4, 1.8, 0, 0, 7); q.fill(); } }
          q.restore();
          if (k === 'man') { fig({ x: it.x, y: it.y + 9, tx: it.x, dir: it.vx < 0 ? -1 : 1, ai: 't_cloth', c: '#5a4a3a', sc: 1.2, rot: it.r * .4 }, T); }
          if (it.haz && it.y < 100) { q.strokeStyle = `rgba(255,90,70,${.6 + .3 * Math.sin(T * 10)})`; q.lineWidth = .8; q.beginPath(); q.arc(it.x, it.y + (k === 'man' ? 1 : 0), 13, 0, 7); q.stroke(); } };
        const splitItem = (it, ang) => { const col = { crate: '#9a6234', sack: '#d6ba80', wheat: '#e2c27a', amph: '#ba6234', spar: '#aa7842', rope: '#8a6a3a', pulley: '#a0784a' }[it.k] || '#9a6234';
          for (const sd of [-1, 1]) bits.push({ x: it.x, y: it.y, vx: it.vx * .4 + Math.cos(ang + Math.PI / 2) * sd * 34 + (it.x < 96 ? -40 : 40), vy: it.vy * .3 - 30, r: it.r, vr: sd * 6, half: sd, k: it.k, col, life: 2 });
          const n = it.k === 'wheat' ? 16 : 8; for (let i = 0; i < n; i++) parts.push({ x: it.x, y: it.y, vx: (Math.random() - .5) * 90, vy: -Math.random() * 70, life: .7, col: it.k === 'wheat' ? '#ffd27a' : col }); };
        const plugAt = (x, y) => { let b = -1, bd = 11; leaks.forEach((l, i) => { const d = Math.hypot(LK[l.s][0] - x, LK[l.s][1] - y); if (d < bd) { bd = d; b = i; } }); if (b < 0) return false; const l = leaks.splice(b, 1)[0]; burst(LK[l.s][0], LK[l.s][1], '#bfe6ff', 8); water = Math.max(0, water - .03); tone(880, .06, 'triangle', .04); pop('막았어요!', 'gd', (LK[l.s][0]) / W * 100, 70); return true; };
        const cut = (x0, y0, x1, y1) => { if (state !== 'play' || cdT > 0) return; const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy; if (L2 < .5) return;
          for (const it of items) { if (it.dead || it.hitT > 0) continue; const t = Math.max(0, Math.min(1, ((it.x - x0) * dx + (it.y - y0) * dy) / L2)), cx = x0 + dx * t, cy = y0 + dy * t, rr = SZ[it.k][0] + 2;
            if (Math.hypot(it.x - cx, it.y - cy) > rr) continue;
            if (it.haz) { it.dead = 1; miss++; falls++; water = Math.min(1, water + .16); shk = 1; buzz(60); sfx.no(); flashT = .35; combo = 0; pop(it.k === 'man' ? '안 돼요! 사람이에요' : '빵은 남겨 둬요 (27,35)', 'ms', it.x / W * 100, 30); burst(it.x, it.y, '#ff8a6a', 10); continue; }
            it.hp--; it.hitT = .12; if (it.hp > 0) { tone(300, .05, 'square', .03); burst(it.x, it.y, '#ffe2a8', 5); it.vy -= 30; pop('한 번 더!', 'gd', it.x / W * 100, 24); continue; }
            it.dead = 1; got++; combo++; comboT = .35; light = Math.min(1, light + .02); water = Math.max(0, water - .012); splitItem(it, Math.atan2(dy, dx));
            tone(520 + Math.min(10, combo) * 60, .06, 'triangle', .045); buzz(8); } };
        const lpt = (e) => { const p2 = lp(e); return [p2.x, p2.y]; };
        cv.addEventListener('pointerdown', (e) => { if (state === 'clear' && clrT <= 0) { state = 'play'; return; } if (state !== 'play') return; try { cv.setPointerCapture(e.pointerId); } catch (e2) {} const [x, y] = lpt(e); down = { x, y, t: performance.now(), moved: 0 }; trail.length = 0; trail.push({ x, y, t: T }); combo = 0; });
        cv.addEventListener('pointermove', (e) => { if (!down) return; const [x, y] = lpt(e), lt = trail[trail.length - 1]; if (lt) { cut(lt.x, lt.y, x, y); down.moved += Math.hypot(x - lt.x, y - lt.y); } trail.push({ x, y, t: T }); if (trail.length > 24) trail.shift(); });
        const upH = () => { if (!down) return; if (down.moved < 4) { if (!plugAt(down.x, down.y)) cut(down.x - 3, down.y - 3, down.x + 3, down.y + 3); } if (combo >= 3) { pop(`${combo}연속!`, 'pf', 50, 20); if (combo >= 5) slowT = .7; tone(660, .1); tone(990, .16, 'triangle', .05, .1); } combo = 0; down = null; };
        cv.addEventListener('pointerup', upH); cv.addEventListener('pointercancel', upH);
        window.__leak = () => ({ state, sec, got, need: SEC[sec].need, water, items: items.filter((it) => !it.dead).map((it) => ({ x: it.x, y: it.y, haz: it.haz, k: it.k, vy: it.vy })), leaks: leaks.map((l) => LK[l.s]) });
        window.__leakCut = (x0, y0, x1, y1) => cut(x0, y0, x1, y1); window.__leakTap = (x, y) => plugAt(x, y); window.__leakGo = () => { if (state === 'clear') { clrT = 0; state = 'play'; } };
        hud.innerHTML = '<span>짐을 그어 바다로 · 새는 곳은 톡</span><span></span>';
        hudFS = () => ({ l: `${SEC[sec].t} (${SEC[sec].c})`, r: `⏱ ${runT.toFixed(1)}초 · 던짐 ${got}/${SEC[sec].need}`, p: (sec + got / SEC[sec].need) / 3 });
        sideFS = () => { const x = 6, y = 18, h = 46; q.fillStyle = 'rgba(10,22,34,.85)'; rrW(x, y, 13, h, 3); q.fill(); q.strokeStyle = 'rgba(120,170,210,.8)'; q.lineWidth = .5; q.stroke(); const wh = (h - 4) * water; q.fillStyle = water > .7 ? '#e48a6a' : '#5aa0d8'; q.fillRect(x + 2, y + 2 + (h - 4) - wh, 9, wh); q.fillStyle = '#d8f0ff'; q.fillRect(x + 2, y + 2 + (h - 4) - wh, 9, .5); q.fillStyle = '#d8ecff'; q.font = '700 5.5px sans-serif'; q.textAlign = 'center'; q.fillText('물', x + 6.5, y + h + 7); q.textAlign = 'left';
          const rx = FOX + W + 6; q.fillStyle = 'rgba(255,226,168,.9)'; q.font = '700 5.5px sans-serif'; q.textAlign = 'center'; q.fillText('던짐', rx + 6.5, 22); q.font = '800 9px sans-serif'; q.fillText(String(got), rx + 6.5, 33); q.font = '700 5px sans-serif'; q.fillStyle = 'rgba(244,236,221,.75)'; q.fillText(`/${SEC[sec].need}`, rx + 6.5, 40); q.textAlign = 'left'; };
        loopW((dt0, tt) => {
          const dt = slowT > 0 ? dt0 * .4 : dt0; slowT = Math.max(0, slowT - dt0); T += dt; comboT = Math.max(0, comboT - dt0); flashT = Math.max(0, flashT - dt0);
          if (state === 'play' && dt0 > 0) runT += dt0;
          if (state === 'clear' && dt0 > 0) clrT -= dt0;
          if (state === 'play' && dt > 0 && !over) {
            spawnT -= dt; if (spawnT <= 0 && got < SEC[sec].need) { spawn(); const g = SEC[sec].gap; spawnT = g[0] + Math.random() * (g[1] - g[0]); }
            leakT -= dt; if (leakT <= 0) { const free = LK.map((_, i) => i).filter((i) => !leaks.some((l) => l.s === i)); if (free.length && leaks.length < 2) leaks.push({ s: free[Math.floor(Math.random() * free.length)], t: 0 }); leakT = 5 + Math.random() * 4 - sec; }
            for (const l of leaks) { l.t += dt; water += dt * .022; }
            boltT -= dt; if (boltT <= 0) { flashT = .25; boltT = 4 + Math.random() * 4; tone(70, .4, 'sawtooth', .03); }
            bubT -= dt; if (bubT < -2.6) bubT = 10 + Math.random() * 6;
            if (water >= 1) { state = 'sink'; sinkT = 1.4; miss++; falls++; shk = 1.2; buzz(80); sfx.no(); pop('물이 가득 찼어요! 이 구간을 다시 해요', 'ms', 50, 30); }
          }
          if (state === 'sink') { sinkT -= dt0; if (sinkT <= 0) { items.length = 0; leaks.length = 0; got = 0; water = .25; state = 'play'; spawnT = 1; } }
          for (const it of items) { if (it.dead) continue; it.vy += 170 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.r += it.vr * dt; it.hitT = Math.max(0, it.hitT - dt); if (it.x < 4 || it.x > W - 4) it.vx *= -.6;
            if (it.vy > 0 && it.y > 122) { it.dead = 1; if (!it.haz && state === 'play') { water = Math.min(1, water + .05); pop('놓쳤어요', 'ms', Math.max(10, Math.min(90, it.x / W * 100)), 74); } } }
          for (let i = items.length - 1; i >= 0; i--) if (items[i].dead) items.splice(i, 1);
          for (const b of bits) { b.vy += 170 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; b.life -= dt; if (!b.spl && b.y > 98 && (b.x < 26 || b.x > 160 || b.y > 104)) { b.spl = 1; for (let i = 0; i < 7; i++) parts.push({ x: b.x, y: 100, vx: (Math.random() - .5) * 50, vy: -30 - Math.random() * 50, life: .5, col: '#e8f6ff' }); } }
          for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0 || bits[i].y > 130) bits.splice(i, 1);
          if (state === 'play' && got >= SEC[sec].need && !over) { items.length = 0; leaks.length = 0; if (sec < 2) { sec++; got = 0; state = 'clear'; clrT = .8; water = Math.max(0, water - .25); pop('▲ 배가 가벼워져요', 'gd', 50, 30); tone(660, .12); tone(990, .16, 'triangle', .05, .1); } else { state = 'done'; tone(523, .1); tone(784, .14, 'triangle', .05, .1); tone(1047, .3, 'triangle', .05, .22); pop('배가 버텨요!', 'pf', 50, 22); const fin = runT; setTimeout(() => { if (ctrl.isConnected) ctrl.appendChild(rankBox(fin, falls)); }, 1700);
            end([`${fin.toFixed(1)}초 만에, 한 번도 잘못 긋지 않고 세 구간을 마쳤어요. "용기를 내시오" (27,22)`, `${fin.toFixed(1)}초 · 몇 번 실수했지만 배는 버텼어요.`, `${fin.toFixed(1)}초 · 여러 번 물이 찼지만 끝까지 손을 놓지 않았어요.`]); } }
          // 그리기 — 폭풍 밤 갑판
          q.save(); if (shk > 0) { q.translate((Math.random() - .5) * shk * 3, 0); shk = Math.max(0, shk - dt0 * 3); }
          const bob = Math.sin(tt * 1.4) * 1.2 + water * 4 - light * 2;
          if (bgS.complete && bgS.naturalWidth) { q.imageSmoothingEnabled = false; q.drawImage(bgS, -2, -2 + bob, W + 4, H + 4); } else { P('#0c1622', 0, 0, W, H); }
          P('rgba(4,8,24,.28)', 0, 0, W, H);
          // 차오르는 물(배 안쪽에서 보이는 물결)
          if (water > .02) { const wy = 96 - water * 16 + bob; q.fillStyle = 'rgba(60,120,180,.42)'; q.fillRect(26, wy, 134, 100 - wy + bob); q.fillStyle = 'rgba(190,230,255,.6)'; for (let x = 26; x < 160; x += 5) q.fillRect(x + (tt * 8) % 5, wy, 2.5, .6); }
          // 새는 곳
          for (const l of leaks) { const [lx, ly0] = LK[l.s], ly = ly0 + bob, a = Math.min(1, l.t * 2); q.fillStyle = 'rgba(200,236,255,.9)'; for (let i = 0; i < 6; i++) q.fillRect(lx - 1 + Math.sin(tt * 20 + i) * .8, ly - i * 1.6 * a, 2, 1.6); const gg = q.createRadialGradient(lx, ly - 4, 1, lx, ly - 4, 8); gg.addColorStop(0, 'rgba(170,220,255,.45)'); gg.addColorStop(1, 'rgba(170,220,255,0)'); q.fillStyle = gg; q.fillRect(lx - 8, ly - 12, 16, 16);
            q.strokeStyle = `rgba(255,220,140,${.6 + .4 * Math.sin(tt * 8)})`; q.lineWidth = .7; q.beginPath(); q.arc(lx, ly - 3, 6.5, 0, 7); q.stroke(); q.fillStyle = '#ffe2a8'; q.font = '700 5px sans-serif'; q.textAlign = 'center'; q.fillText('톡!', lx, ly + 8); q.textAlign = 'left'; }
          // 바오로(갑판)
          fig({ x: 66, y: 77 + bob, tx: 66, dir: 1, ai: 'paul', sc: 1.3, pose: bubT < 0 ? 'arms' : null }, tt);
          if (bubT < 0 && bubT > -2.6) { q.font = '700 5px sans-serif'; const bt = '용기를 내시오! (27,22)', bw = Math.ceil(q.measureText(bt).width) + 8, bx = 72, by = 50 + bob; rrW(bx, by, bw, 10, 3); q.fillStyle = 'rgba(255,248,230,.95)'; q.fill(); q.strokeStyle = '#3a2814'; q.lineWidth = .4; q.stroke(); q.fillStyle = '#2a1a0c'; q.textAlign = 'center'; q.fillText(bt, bx + bw / 2, by + 6.6); q.textAlign = 'left'; }
          // 조각·짐
          for (const b of bits) { q.save(); q.translate(b.x, b.y); q.rotate(b.r); q.scale(1.3, 1.3); q.globalAlpha = Math.min(1, b.life * 2); q.fillStyle = '#e8f0ff'; q.fillRect(b.half < 0 ? -6.6 : -.6, -5.6, 7.2, 11.2); q.fillStyle = b.col; q.fillRect(b.half < 0 ? -6 : 0, -5, 6, 10); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(b.half < 0 ? -.8 : 0, -5, .8, 10); q.restore(); }
          for (const it of items) if (!it.dead) drawItem(it);
          // 칼날 빛줄기
          const tr = trail.filter((p2) => T - p2.t < .16); if (tr.length > 1) { q.lineCap = 'round'; q.lineJoin = 'round'; for (const [w2, col] of [[4.5, 'rgba(140,190,255,.28)'], [2.4, 'rgba(190,220,255,.6)'], [1, 'rgba(250,253,255,.95)']]) { q.strokeStyle = col; q.lineWidth = w2; q.beginPath(); tr.forEach((p2, i) => (i ? q.lineTo(p2.x, p2.y) : q.moveTo(p2.x, p2.y))); q.stroke(); } q.lineCap = 'butt'; }
          // 비
          q.fillStyle = 'rgba(200,220,255,.35)'; for (let i = 0; i < 46; i++) { const x = (i * 37 + tt * 120) % (W + 20) - 10, y = (i * 53 + tt * 240) % 116 - 4; q.fillRect(x, y, .6, 4); }
          if (flashT > 0) { q.fillStyle = `rgba(230,240,255,${flashT * 1.4})`; q.fillRect(0, 0, W, H); }
          if (state === 'sink') { q.fillStyle = `rgba(30,70,140,${Math.min(.45, sinkT * .4)})`; q.fillRect(0, 0, W, H); }
          if (slowT > 0) { q.strokeStyle = `rgba(190,220,255,${slowT * .5})`; q.lineWidth = 2; q.strokeRect(1, 1, W - 2, H - 2); }
          q.restore(); drawParts(dt);
          if (state === 'clear') { const cy2 = H * .4; q.fillStyle = 'rgba(0,0,0,.45)'; q.fillRect(0, 0, W, H); rrW(26, cy2 - 20, W - 52, 46, 6); q.fillStyle = 'rgba(16,22,34,.94)'; q.fill(); q.strokeStyle = 'rgba(226,182,92,.8)'; q.lineWidth = .8; q.stroke(); q.textAlign = 'center';
            q.fillStyle = '#ffe2a8'; q.font = '700 8px sans-serif'; q.fillText(`${sec}구간 통과! ▲ 배가 가벼워져요`, W / 2, cy2 - 6); q.fillStyle = '#fff4e0'; q.font = '700 7.5px sans-serif'; q.fillText(`${SEC[sec].t} (${SEC[sec].c})`, W / 2, cy2 + 6); if (clrT <= 0 && Math.sin(tt * 5) > -.3) { q.fillStyle = '#ffd27a'; q.font = '700 6.5px sans-serif'; q.fillText('화면을 누르면 이어서 해요', W / 2, cy2 + 18); } q.textAlign = 'left'; }
          if (!FS) hud.innerHTML = `<span>${SEC[sec].t}</span><span>⏱ <b>${runT.toFixed(1)}</b>초 · 던짐 <b>${got}</b>/${SEC[sec].need}</span>`;
        });
      }
      if (G === 'basket') {
        /* 다마스쿠스(사도 9,23-25): 밤에 성벽에서 바구니로 내려가기. 세로 큰 화면(휴대폰을 돌리지 않음, 계단 놀이와 같은 방식).
           버튼 없이 화면 어디든 꾹 누르면 내려가고 떼면 멈춘다. 세 구간: ① 성벽 위 순찰병 등불 ② 성벽에 난 창문들 ③ 성 밖 순찰병 횃불과 달빛.
           빛 속에서 움직이면 '눈길'이 차고, 가득 차면 들켜 줄이 끌어올려진다. 오래 꾹 누르고 있으면 줄이 삐걱거려 눈길이 찬다(끊어 누르기).
           음악 'wall'(직접 만든 곡, tools/game-dev/music/wall.py), 위험할수록 심장 소리가 빨라진다. */
        const W = 128, Z = 192 / W, TOP = 46, GROUND = 640, RX = 64, Y0 = TOP + 12, YEND = GROUND - 15, rnd = (a, b) => a + Math.random() * (b - a);
        let H = 112 / Z, CH = 112;
        const hh = (a, b) => { let n = (a * 374761393 + b * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
        let state = 'ready', full = false, cd = 0, by = Y0, v = 0, holdT = 0, cam = 0, eye = 0, safe = 0, stun = 0, pull = 0, beatT = 0, sec = 0, introT = 5, landed = 0, creakCd = 0, everHeld = 0, PT = 0;
        const setFull = (on) => { full = on; $('ovl').classList.toggle('stfs', on); box.classList.toggle('stfs', on); const vw = Math.max(320, innerWidth), vh = Math.max(480, innerHeight); CH = on ? Math.round(Math.min(470, Math.max(260, 192 * vh / vw))) : 112; H = CH / Z; cv.height = CH * MS; q.imageSmoothingEnabled = false; };
        addEventListener('resize', function rs() { if (done) { removeEventListener('resize', rs); return; } if (full) setFull(true); });
        const holds = new Set(); let keyHold = false; const holding = () => (holds.size > 0 || keyHold) && !over && state === 'play' && cd <= 0;
        const begin = () => { if (state !== 'ready') return; setFull(true); state = 'play'; cd = 2.2; window.__mgMusic = 'wall'; };
        cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (state === 'ready') { begin(); return; } if (over) return; holds.add(e.pointerId); try { cv.setPointerCapture(e.pointerId); } catch (e2) {} });
        for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(ev, (e) => holds.delete(e.pointerId));
        addEventListener('blur', () => holds.clear());
        document.addEventListener('keydown', function kd(e) { if (done) { document.removeEventListener('keydown', kd); return; } if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 's') { e.preventDefault(); if (state === 'ready') begin(); else keyHold = true; } });
        document.addEventListener('keyup', function ku(e) { if (done) { document.removeEventListener('keyup', ku); return; } if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 's') keyHold = false; });
        /* 놀이 도중 화면이 꺼지거나 다른 앱에 갔다 오면: 손을 뗀 것으로 보고 '준비하세요 2·1'을 다시 센다 */
        document.addEventListener('visibilitychange', function vh() { if (done) { document.removeEventListener('visibilitychange', vh); return; } holds.clear(); keyHold = false; if (!document.hidden && state === 'play' && !over) cd = Math.max(cd, 2.2); });
        window.__mgFrz = () => state !== 'play' || cd > 0; window.__mgStart = () => { begin(); cd = 0; };
        /* ① 성벽 위 순찰병: 걷다가 멈춰 등불을 성벽 아래로 비춘다(먼저 '!'와 발소리) */
        const GA = { x: 20, tx: 40, st: 'walk', t: 3.2, d: 1, stepT: 0 };
        const gaNext = () => { GA.st = 'walk'; GA.tx = RX + (Math.random() < .72 ? rnd(-14, 14) : rnd(-50, 50)); GA.t = rnd(1.6, 3.4); };
        /* ② 성벽에 난 창문: 닫힘 → 틈새 빛이 깜빡(삐걱) → 활짝 열림(얼굴) → 닫힘 */
        const WIN = [[RX - 19, 320], [RX + 19, 378], [RX - 19, 436], [RX + 19, 494]].map(([x, y], i) => ({ x, y, st: 'shut', t: 1.2 + i * .9 }));
        /* ③ 성 밖: 횃불 든 순찰병이 성벽 밑을 오가고, 구름이 걷히면 달빛 */
        const GP = { x: 8, d: 1, wait: 0 }, MO = { st: 'dark', t: 3.5 };
        const S1 = 288, S2 = 528, SECN = ['성벽 위 순찰병', '성벽의 창문들', '성 밖 · 횃불과 달빛'];
        const caughtNow = () => { miss++; eye = 0; safe = 2; stun = 1.1; pull = 36; v = 0; holdT = 0; shk = 1.2; buzz([60, 40, 60]); sfx.no(); tone(880, .12, 'square', .04); tone(660, .16, 'square', .04, .14);
          pop(['들켰어요! 줄을 끌어올려요', '“저기 누가 있다!”', '들켰어요! 잠깐 숨어요'][miss % 3], 'ms', 50, 30);
          if (GA.st !== 'walk') gaNext(); for (const w of WIN) if (w.st !== 'shut') { w.st = 'shut'; w.t = rnd(2, 3.5); } if (MO.st !== 'dark') { MO.st = 'dark'; MO.t = 3; } hudUp(); };
        const left = () => Math.max(0, Math.round((YEND - by) / 5));
        const hudUp = () => { hud.innerHTML = `<span>꾹 누르면 내려가요 · 떼면 멈춤</span><span>남은 높이 <b>${left()}</b> · 들킴 <b>${miss}</b></span>`; };
        hudUp();
        window.__basket = () => ({ by, v, eye, miss, sec, GA: GA.st, win: WIN.map((w) => w.st), wy: WIN.map((w) => w.y), GP: Math.round(GP.x), RX, MO: MO.st, over, state, full });
        const stoneCol = ['#4b4553', '#443f4c', '#504a58', '#3f3a47', '#47424f'];
        const glow = (x, y, r, rgb, a) => { const g = q.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = g; q.fillRect(x - r, y - r, r * 2, r * 2); };
        const flame = (x, y, tt, s) => { s = s || 1; const f = Math.sin(tt * 23 + x) * .5 + .5; P('#5a3a22', x - .5, y, 1.2, 5 * s); q.fillStyle = '#ff8a3a'; q.beginPath(); q.ellipse(x + .1, y - 1.5 * s, 1.8 * s, (2.8 + f) * s, 0, 0, 7); q.fill(); q.fillStyle = '#ffe2a0'; q.beginPath(); q.ellipse(x + .1, y - 1 * s, .9 * s, (1.5 + f * .5) * s, 0, 0, 7); q.fill(); };
        const txt = (s, x, y, sz, col, al) => { q.font = `700 ${sz}px sans-serif`; q.textAlign = al || 'center'; q.fillStyle = 'rgba(0,0,0,.7)'; q.fillText(s, x + .5, y + .5); q.fillStyle = col; q.fillText(s, x, y); q.textAlign = 'left'; };
        loop((dt0, tt) => {
          const play = state === 'play' && cd <= 0 && !document.hidden, dt = play ? dt0 : 0; if (state === 'play' && cd > 0) cd -= dt0;
          q.save(); q.scale(Z, Z);
          T += dt; if (play && !over) PT += dt; introT = Math.max(0, introT - dt); safe = Math.max(0, safe - dt); stun = Math.max(0, stun - dt); creakCd = Math.max(0, creakCd - dt);
          const hold = holding() && !landed; if (hold) everHeld = 1;
          // 움직임: 꾹 누르면 점점 빨라지고(줄이 풀림), 떼면 곧 멈춘다
          if (pull > 0) { const d = Math.min(pull, 80 * dt); pull -= d; by = Math.max(Y0, by - d); }
          else if (hold && stun <= 0) { holdT += dt; const tv = Math.min(31, 12 + holdT * 9); v += (tv - v) * Math.min(1, dt * 6); }
          else { holdT = 0; v *= Math.exp(-dt * 11); if (v < .4) v = 0; }
          if (!landed) by = Math.min(YEND, by + v * dt);
          const moving = v > 2.5, bx = RX + Math.sin(tt * 2.1) * Math.min(3, v * .09);
          if (holdT > 3.6 && creakCd <= 0 && !over) { creakCd = 2.2; eye = Math.min(.92, eye + .34); tone(170, .22, 'sawtooth', .025); tone(140, .18, 'sawtooth', .02, .12); pop('줄이 삐걱거려요! 잠깐 손을 떼요', 'ms', 50, 40); }
          const ns = by >= S2 ? 2 : by >= S1 ? 1 : 0; if (ns > sec) { sec = ns; pop(SECN[ns] + (ns === 1 ? ' · 창이 열리면 멈춰요' : ''), 'pf', 50, 22); tone(587, .1); tone(784, .16, 'triangle', .05, .1); }
          // ① 순찰병
          const gaOn = by < TOP + 236 && !over && play;
          if (GA.st === 'walk') { const dx = GA.tx - GA.x; if (Math.abs(dx) > .8) { GA.d = Math.sign(dx); GA.x += GA.d * 20 * dt; } GA.t -= dt; if (GA.t <= 0 && Math.abs(dx) <= .8 && gaOn && safe <= 0) { GA.st = 'warn'; GA.t = 1.25; } }
          else if (GA.st === 'warn') { GA.t -= dt; if (gaOn) { GA.stepT -= dt; if (GA.stepT <= 0) { GA.stepT = .28; tone(95, .05, 'square', .035); } } if (GA.t <= 0) { GA.st = 'light'; GA.t = 1.9; } }
          else if (GA.st === 'light') { GA.t -= dt; if (GA.t <= 0) gaNext(); }
          const depth = by - TOP, inA = GA.st === 'light' && depth < 236 && Math.abs(bx - GA.x) < 7 + depth * .2;
          // ② 창문
          let inW = false;
          for (const w of WIN) { const near = Math.abs(by - w.y) < 105 && !over && play; if (w.st === 'shut') { if (near && safe <= 0) w.t -= dt; if (w.t <= 0) { w.st = 'warn'; w.t = 1.05; tone(250, .18, 'sawtooth', .018); } }
            else if (w.st === 'warn') { w.t -= dt; if (w.t <= 0) { w.st = 'open'; w.t = 1.8; tone(330, .1, 'triangle', .03); } }
            else { w.t -= dt; if (w.t <= 0) { w.st = 'shut'; w.t = rnd(1.6, 4); } }
            if (w.st === 'open' && Math.abs(by - w.y) < 17) inW = true; }
          // ③ 성 밖 순찰병 · 달빛
          const cOn = by > S2 - 24 && !over;
          if (cOn && play) { if (GP.wait > 0) GP.wait -= dt; else { GP.x += GP.d * 18 * dt; if (GP.x > W + 28 || GP.x < -28) { GP.d *= -1; GP.wait = rnd(.8, 2.2); GP.x = Math.max(-28, Math.min(W + 28, GP.x)); } } }
          const tx2 = GP.x + GP.d * 5, ty2 = GROUND - 17, inC = cOn && Math.hypot(bx - tx2, (by + 4) - ty2) < 44;
          if (by > S2 - 10 && !over && play) { MO.t -= dt; if (MO.st === 'dark' && MO.t <= 0 && safe <= 0) { MO.st = 'warn'; MO.t = 1.5; tone(988, .4, 'sine', .018); } else if (MO.st === 'warn' && MO.t <= 0) { MO.st = 'lit'; MO.t = 2.1; } else if (MO.st === 'lit' && MO.t <= 0) { MO.st = 'dark'; MO.t = rnd(3.2, 5.5); } }
          const inM = MO.st === 'lit';
          // 눈길(들킴 게이지)
          const lit = inA || inW || inC || inM;
          if (safe > 0 || landed) eye = Math.max(0, eye - dt * .8); else if (lit && moving) eye += dt * (inM ? 1.3 : 1.85); else eye = Math.max(0, eye - dt * .42);
          if (eye >= 1 && !over) caughtNow();
          // 심장 소리: 빛이 가까울수록·눈길이 찰수록 빨라진다
          const danger = Math.max(eye, GA.st !== 'walk' && gaOn ? .35 : 0, WIN.some((w) => w.st !== 'shut' && Math.abs(by - w.y) < 40) ? .35 : 0, cOn && Math.abs(bx - tx2) < 50 ? .3 : 0, MO.st !== 'dark' ? .3 : 0);
          if (danger > .2 && !over && play) { beatT -= dt; if (beatT <= 0) { beatT = .95 - danger * .5; tone(58, .1, 'sine', .14); tone(52, .09, 'sine', .11, .13); } }
          // 도착
          if (by >= YEND && !landed && !over) { landed = 1; v = 0; pop('성 밖에 닿았어요!', 'pf', 50, 30); tone(523, .1); tone(659, .12, 'triangle', .05, .1); tone(784, .2, 'triangle', .05, .2); burst(bx, by - cam, '#ffe2a8', 12);
            setTimeout(() => { if (full) setFull(false); cam = Math.max(0, Math.min(GROUND + 16 - H, by - H * .5)); }, 1350);
            end(['한 번도 들키지 않고 성벽을 내려왔어요. 제자들이 어둠 속에서 사울을 받아 안아요.', '조마조마했지만 무사히 성 밖으로 나왔어요.', '여러 번 들킬 뻔했지만 끝내 성 밖으로 빠져나왔어요.']); }
          // 카메라: 바구니를 따라 내려간다(바구니는 화면 위쪽 1/3)
          const camT = Math.max(0, Math.min(GROUND + 16 - H, by - H * .36)); cam += (camT - cam) * Math.min(1, dt0 * 5 + (T < .1 ? 1 : 0)); const S = (y) => y - cam;
          q.save(); if (shk > 0) { q.translate((Math.random() - .5) * shk * 3, (Math.random() - .5) * shk * 1.5); shk = Math.max(0, shk - dt0 * 2.5); }
          // 하늘 · 달 · 성 안 지붕
          const sk = q.createLinearGradient(0, S(-40), 0, S(TOP)); sk.addColorStop(0, '#05081a'); sk.addColorStop(1, '#141a38'); q.fillStyle = sk; q.fillRect(-10, 0, W + 20, H);
          if (S(TOP) > 0) {
            for (let i = 0; i < 30; i++) { const sx = (i * 41.7) % W, sy = S((i * 17.3) % 40); P(`rgba(255,250,230,${.25 + .45 * Math.abs(Math.sin(tt * 1.1 + i * 1.9))})`, sx, sy, 1, 1); }
            glow(104, S(14), 24, '236,232,206', .28); q.fillStyle = '#ece8ce'; q.beginPath(); q.arc(104, S(14), 6, 0, 7); q.fill(); P('rgba(190,186,160,.6)', 101, S(12), 2, 2);
            for (let i = 0; i < 3; i++) { const cx = ((i * 61 + tt * 3) % (W + 60)) - 30; q.fillStyle = 'rgba(30,36,64,.85)'; q.beginPath(); q.ellipse(cx, S(10 + i * 8), 18, 3.5, 0, 0, 7); q.fill(); }
            for (let i = 0; i < 8; i++) { const hx = -8 + i * 18 + (i * 7) % 6, hw = 12 + (i * 5) % 8, ht = 8 + (i * 11) % 14, hy = TOP - 8 - ht; P('#0e1022', hx, S(hy), hw, ht + 8); if (i % 3 === 1) { q.fillStyle = '#0e1022'; q.beginPath(); q.arc(hx + hw / 2, S(hy), hw / 2.3, Math.PI, 0); q.fill(); }
              if (i % 3 === 0) P(`rgba(255,190,100,${.5 + .3 * Math.sin(tt * 2 + i)})`, hx + 4, S(hy + 3), 2, 2); }
          }
          // 성벽 돌
          const wy0 = Math.max(TOP, cam - 8), wy1 = Math.min(GROUND, cam + H + 8);
          P('#2e2a34', -10, S(TOP), W + 20, GROUND - TOP);
          for (let r = Math.floor((wy0 - TOP) / 8); TOP + r * 8 < wy1; r++) { const y = TOP + r * 8, off = (r % 2) * 8, dk = Math.min(.35, (y - TOP) / (GROUND - TOP) * .35);
            for (let c = -1; c < 10; c++) { const x = c * 16 - off, h = hh(r, c); P(stoneCol[Math.floor(h * 5)], x + .5, S(y) + .5, 15, 7); P('rgba(255,255,255,.05)', x + .5, S(y) + .5, 15, .7); if (h > .86) P('rgba(20,16,24,.6)', x + 4 + h * 6, S(y) + 2, 1, 4); if (h < .1 && y > 380) P('#34442e', x + 1, S(y) + 5, 7, 2); }
            if (dk > 0) P(`rgba(6,8,18,${dk})`, -10, S(y), W + 20, 8); }
          // 성벽 탑(양옆 기둥) · 화살 구멍
          for (const tx of [-6, 110]) { P('rgba(170,180,230,.07)', tx, S(TOP - 14), 24, GROUND - TOP + 14); P('rgba(255,255,255,.06)', tx + (tx < 0 ? 22 : 0), S(TOP - 14), 2, GROUND - TOP + 14); P('rgba(0,0,0,.34)', tx < 0 ? tx + 24 : tx - 4, S(TOP), 4, GROUND - TOP); for (let yy = Math.floor(wy0 / 16) * 16; yy < wy1; yy += 16) P('rgba(0,0,0,.22)', tx, S(yy), 24, .8);
            for (let yy = Math.ceil((wy0 - 70) / 90) * 90 + 70; yy < wy1; yy += 90) { P('#141018', tx + 11, S(yy), 2, 9); P('rgba(255,190,110,.18)', tx + 11, S(yy) + 1, 2, 2); } }
          // 담쟁이·물 자국
          for (let i = 0; i < 7; i++) { const vx = 4 + i * 19 + hh(i, 3) * 8, vy = TOP + 40 + hh(i, 4) * (GROUND - TOP - 120), vl = 24 + hh(i, 5) * 40; if (vy + vl < wy0 || vy > wy1 || Math.abs(vx - RX) < 9) continue;
            if (i % 3 === 0) P('rgba(10,8,14,.22)', vx, S(vy), 3, vl * 1.4); else for (let k = 0; k < vl; k += 3) { const sx = vx + Math.sin(k * .3 + i) * 2; P(k % 6 ? '#24361f' : '#2e4426', sx, S(vy + k), 2.5, 2.5); if (k % 9 === 0) P('#3a5430', sx + 2, S(vy + k), 2, 1.5); } }
          // 양쪽 탑 위 횃불(장식)
          if (S(TOP) > -30) for (const fx of [6, 122]) { P('#3a3542', fx - 10, S(TOP - 22), 20, 10); flame(fx, S(TOP - 27), tt); }
          // ② 창문
          for (const w of WIN) { const sy = S(w.y); if (sy < -30 || sy > H + 30) continue; const x = w.x;
            P('#1a120c', x - 7, sy - 8, 14, 16); P('#2a1a10', x - 8, sy - 9, 16, 2); P('#2a1a10', x - 8, sy + 7, 16, 2);
            if (w.st === 'open') { P('#ffcf7a', x - 6, sy - 7, 12, 14); P('#ffe8b0', x - 5, sy - 6, 10, 4); q.fillStyle = '#3a2418'; q.beginPath(); q.arc(x, sy - 1, 3, 0, 7); q.fill(); P('#3a2418', x - 4, sy + 2, 8, 5); P('#5a3a22', x - 10, sy - 7, 3, 14); P('#5a3a22', x + 7, sy - 7, 3, 14); }
            else { P('#3a2616', x - 6, sy - 7, 6, 14); P('#352214', x, sy - 7, 6, 14); for (let k = -5; k < 6; k += 3) P('rgba(0,0,0,.25)', x - 6, sy + k, 12, .7);
              if (w.st === 'warn') { const f = .45 + .55 * Math.abs(Math.sin(tt * 18)); P(`rgba(255,210,120,${f})`, x - .5, sy - 7, 1.2, 14); glow(x, sy, 10, '255,200,110', .25 * f); } } }
          // 땅(성 밖): 풀·길·덤불, 기다리는 제자들
          if (S(GROUND) < H + 4) { const gy = S(GROUND); P('#16201a', -10, gy, W + 20, 40); P('#22301f', -10, gy, W + 20, 2); P('#2a2620', -10, gy + 7, W + 20, 6); for (let i = 0; i < 9; i++) { const bx2 = -4 + i * 17, h2 = hh(i, 9); if (Math.abs(bx2 - RX) < 12) continue; q.fillStyle = h2 > .5 ? '#1a2a1a' : '#203220'; q.beginPath(); q.ellipse(bx2, gy, 6 + h2 * 4, 4 + h2 * 3, 0, Math.PI, 0); q.fill(); }
            fig({ x: RX + 18, y: gy + 1, tx: RX + 18, ai: 't_beard', sc: 1.5, dir: -1 }, tt); fig({ x: RX + 30, y: gy + 1, tx: RX + 30, ai: 't_young', sc: 1.5, dir: -1 }, tt);
            q.fillStyle = '#16241a'; q.beginPath(); q.ellipse(RX + 26, gy + 1, 14, 6, 0, Math.PI, 0); q.fill(); }
          // ③ 성 밖 순찰병
          if (cOn) { const gy = S(GROUND); fig({ x: GP.x, y: gy + 1, tx: GP.x + (GP.wait > 0 || !play ? 0 : GP.d * 2), ai: 't_soldier', sc: 1.5, dir: GP.d }, tt); flame(tx2, S(ty2) - 2, tt, 1.1); }
          // ① 순찰병(성벽 위)과 줄 잡은 제자들 — 성가퀴 뒤에 서 있다
          if (S(TOP) > -30) { fig({ x: RX - 8, y: S(TOP + 5), tx: RX - 8, ai: 't_beard', sc: 1.4, dir: 1 }, tt); fig({ x: RX + 8, y: S(TOP + 5), tx: RX + 8, ai: 't_young', sc: 1.4, dir: -1 }, tt);
            fig({ x: GA.x, y: S(TOP + 5), tx: GA.st === 'walk' && Math.abs(GA.tx - GA.x) > .8 && play ? GA.x + GA.d * 2 : GA.x, ai: 't_soldier', sc: 1.4, dir: GA.d }, tt);
            P('#3e3946', -10, S(TOP - 4), W + 20, 8); P('rgba(255,255,255,.08)', -10, S(TOP - 4), W + 20, .8); for (let x = -6; x < W + 6; x += 13) { P('#4a4452', x, S(TOP - 12), 8, 9); P('rgba(255,255,255,.1)', x, S(TOP - 12), 8, .8); P('rgba(0,0,0,.3)', x + 7, S(TOP - 12), 1, 9); } }
          if (GA.st !== 'walk' && gaOn) { const lx = GA.x + GA.d * 4, ly = S(TOP - 8); if (ly > -6) { P('#3a2414', lx - 1, ly - 2, 3, 1); P('#ffd27a', lx - 1.5, ly - 1, 3, 3); glow(lx, ly, GA.st === 'light' ? 12 : 7, '255,200,110', .8); }
            const a = .6 + .4 * Math.sin(tt * 14); q.globalAlpha = ly > 30 ? 1 : a; txt('!', GA.x, ly > 30 ? ly - 14 : 30, 11, '#ff7a5a'); if (ly <= 30) txt('▼ 등불', Math.max(16, Math.min(W - 16, GA.x)), 39, 6.5, '#ff9a7a'); q.globalAlpha = 1; }
          // 줄 · 바구니 · 사울
          const byS = S(by), ry = Math.max(-2, S(TOP - 4)); q.strokeStyle = '#c9a46a'; q.lineWidth = .8; q.beginPath(); q.moveTo(RX, ry); q.quadraticCurveTo(RX + (bx - RX) * .4, (ry + byS) / 2, bx, byS - 9); q.stroke();
          q.beginPath(); q.moveTo(bx, byS - 9); q.lineTo(bx - 7, byS - 3); q.moveTo(bx, byS - 9); q.lineTo(bx + 7, byS - 3); q.stroke();
          fig({ x: bx, y: byS + 4, tx: bx, ai: 'saul', sc: 1.3, dir: 1 }, tt);
          q.fillStyle = 'rgba(0,0,0,.35)'; q.beginPath(); q.ellipse(bx + 2, byS + 7, 9, 2, 0, 0, 7); q.fill();
          rrW(bx - 8, byS - 3, 16, 10, 3); q.fillStyle = stun > 0 ? '#8a4a3a' : '#9a7a4a'; q.fill(); q.strokeStyle = '#4a3a22'; q.lineWidth = .8; q.stroke();
          for (let i = 0; i < 5; i++) P('rgba(60,42,22,.6)', bx - 6 + i * 3, byS - 2, 1, 8); P('rgba(255,230,180,.25)', bx - 7, byS - 2, 14, 1); P('rgba(60,42,22,.55)', bx - 7, byS + 2, 14, .8);
          // 어둠, 그 위에 빛을 더한다
          q.fillStyle = 'rgba(4,6,20,.42)'; q.fillRect(-10, 0, W + 20, H);
          q.globalCompositeOperation = 'lighter';
          if (S(TOP) > -40) for (const fx of [6, 122]) glow(fx, S(TOP - 28), 20, '255,170,80', .22);
          if (GA.st === 'light' && gaOn) { const ax = GA.x, ay = S(TOP - 6), len = 236, wd = 7 + len * .2; const g = q.createLinearGradient(0, ay, 0, ay + len); g.addColorStop(0, `rgba(255,205,120,${.42 + .05 * Math.sin(tt * 9)})`); g.addColorStop(1, 'rgba(255,180,90,0)'); q.fillStyle = g; q.beginPath(); q.moveTo(ax - 4, ay); q.lineTo(ax + 4, ay); q.lineTo(ax + wd, ay + len); q.lineTo(ax - wd, ay + len); q.closePath(); q.fill(); }
          for (const w of WIN) if (w.st === 'open') { const sy = S(w.y); if (sy < -30 || sy > H + 30) continue; const g = q.createLinearGradient(0, sy - 18, 0, sy + 18); g.addColorStop(0, 'rgba(255,200,110,0)'); g.addColorStop(.5, 'rgba(255,200,110,.36)'); g.addColorStop(1, 'rgba(255,200,110,0)'); q.fillStyle = g; q.fillRect(-10, sy - 18, W + 20, 36); glow(w.x, sy, 18, '255,210,130', .5); }
          if (cOn) glow(tx2, S(ty2), 44, '255,170,80', .3 + .05 * Math.sin(tt * 17));
          if (MO.st !== 'dark') { q.fillStyle = `rgba(150,175,255,${MO.st === 'warn' ? .1 * (1 - MO.t / 1.5) : .17})`; q.fillRect(-10, 0, W + 20, H); }
          q.globalCompositeOperation = 'source-over';
          if (MO.st === 'warn') { q.globalAlpha = .6 + .4 * Math.sin(tt * 10); txt('☾ 달이 구름 밖으로 나와요', W / 2, 34, 7, '#dce6ff'); q.globalAlpha = 1; }
          if (cOn) { q.strokeStyle = 'rgba(255,190,110,.35)'; q.setLineDash([2, 2]); q.lineWidth = .7; q.beginPath(); q.arc(tx2, S(ty2), 44, 0, 7); q.stroke(); q.setLineDash([]); }
          if (lit && !safe) { q.strokeStyle = `rgba(255,120,90,${.6 + .4 * Math.sin(tt * 16)})`; q.lineWidth = 1; rrW(bx - 10, byS - 12, 20, 22, 4); q.stroke(); }
          drawParts(dt0); q.restore();
          // 눈길: 붉은 가장자리 + 바구니 위 눈 게이지
          if (eye > .02) { const a = Math.min(.5, eye * .55); for (const d of [1, -1]) { const x0 = d > 0 ? 0 : W, g = q.createLinearGradient(x0, 0, x0 + d * 16, 0); g.addColorStop(0, `rgba(200,30,30,${a})`); g.addColorStop(1, 'rgba(200,30,30,0)'); q.fillStyle = g; q.fillRect(d > 0 ? 0 : W - 16, 0, 16, H); } }
          if (eye > .02 && stun <= 0) { const ex = bx - 12, ey = byS - 21; rrW(ex - 10, ey - 3.5, 44, 8, 4); q.fillStyle = 'rgba(10,10,18,.75)'; q.fill(); q.fillStyle = '#e9e2d0'; q.beginPath(); q.ellipse(ex - 4.5, ey + .5, 3.6, 2.1, 0, 0, 7); q.fill(); q.fillStyle = eye > .6 ? '#c2382a' : '#3a2a20'; q.beginPath(); q.arc(ex - 4.5, ey + .5, 1.2, 0, 7); q.fill();
            P('rgba(255,255,255,.14)', ex + 1, ey - .5, 30, 2.5); P(eye > .6 ? '#e04a3a' : eye > .3 ? '#e2a04a' : '#c9b48a', ex + 1, ey - .5, 30 * Math.min(1, eye), 2.5); }
          if (stun > 0) txt('숨죽이고 기다려요…', W / 2, byS - 17, 6.5, '#ff8a6a');
          if (hold && stun <= 0 && !over) { q.globalAlpha = .5 + .5 * Math.sin(tt * 10); txt('▼', bx + 14, byS + 4, 7, '#ffe2a8'); q.globalAlpha = 1; }
          // 위쪽 알림 줄: 구간 · 남은 높이 · 들킴 · 진행 막대
          if (state === 'play') { const g = q.createLinearGradient(0, 0, 0, 18); g.addColorStop(0, 'rgba(8,8,14,.85)'); g.addColorStop(1, 'rgba(8,8,14,0)'); q.fillStyle = g; q.fillRect(0, 0, W, 18);
            txt(SECN[sec], 4, 8, 6.5, '#ffe2a8', 'left'); txt(`높이 ${left()} · 들킴 ${miss}`, W - 4, 8, 6.5, '#fff4e0', 'right');
            P('rgba(255,255,255,.14)', 4, 12, W - 8, 1.5); P('#e2b65c', 4, 12, (W - 8) * Math.min(1, (by - Y0) / (YEND - Y0)), 1.5); }
          // 처음 안내(버튼 대신): 화면 어디든 꾹
          if (state === 'play' && cd <= 0 && !over && (introT > 0 || !everHeld)) { const a = everHeld ? Math.min(1, introT) : 1; if (a > .02) { q.globalAlpha = a; const pw = W - 12, px = 6, py = H - 40; rrW(px, py, pw, 30, 6); q.fillStyle = 'rgba(14,12,22,.88)'; q.fill(); q.strokeStyle = 'rgba(226,182,92,.8)'; q.lineWidth = .8; q.stroke();
            const rp = (tt * 1.4) % 1; q.strokeStyle = `rgba(255,226,168,${1 - rp})`; q.beginPath(); q.arc(px + 14, py + 15, 3 + rp * 7, 0, 7); q.stroke(); q.fillStyle = '#ffe2a8'; q.beginPath(); q.arc(px + 14, py + 15, 3, 0, 7); q.fill();
            txt('화면 어디든 꾹 → 내려가요', px + 27, py + 12, 7, '#fff4e0', 'left'); txt('떼면 멈춰요 · 빛이 오면 손 떼기', px + 27, py + 23, 6, '#e9dcc0', 'left'); q.globalAlpha = 1; } }
          else if (state === 'play' && cd <= 0 && !over && !hold && stun <= 0 && !landed) { const a = .35 + .2 * Math.sin(tt * 3); q.globalAlpha = a; q.strokeStyle = '#ffe2a8'; q.lineWidth = .8; q.beginPath(); q.arc(W / 2, H - 16, 6, 0, 7); q.stroke(); txt('꾹', W / 2, H - 13.5, 6.5, '#ffe2a8'); q.globalAlpha = 1; }
          // 시작 전 · 준비
          if (state === 'ready') { q.fillStyle = 'rgba(0,0,0,.5)'; q.fillRect(0, 0, W, H); const pw = W - 16, ph = 34, px = 8, py = H / 2 - ph / 2, pa = .75 + .25 * Math.sin(tt * 3); rrW(px, py, pw, ph, 6); q.fillStyle = 'rgba(16,12,22,.88)'; q.fill(); q.strokeStyle = `rgba(226,182,92,${pa.toFixed(2)})`; q.lineWidth = 1; q.stroke();
            txt('화면을 누르면 큰 화면으로 시작해요', W / 2, py + 14, 7, '#ffe2a8'); txt('휴대폰은 세운 그대로', W / 2, py + 26, 6.5, '#f4ecdd'); }
          else if (cd > 0) { q.fillStyle = 'rgba(0,0,0,.45)'; q.fillRect(0, 0, W, H); txt('준비하세요', W / 2, H / 2 - 14, 8, '#ffe2a8'); txt(String(Math.ceil(cd)), W / 2, H / 2 + 10, 22, '#fff4e0'); }
          q.restore();
          if (dt > 0 && Math.floor(T * 4) !== Math.floor((T - dt) * 4)) hudUp();
        });
      }
      if (G === 'lamps') {
        /* 트로아스: 무한의 계단식 '등불이 켜지는 계단' — 3층 위층 방(사도 20,8-9)까지 어둠 속 계단을 오른다. 큰 화면(전체 화면)으로 한다.
           오르기: 보는 방향으로 한 칸 · 방향 바꾸기: 반대로 꺾어 한 칸. 3단계(아래층 40칸 · 바람 부는 계단 50칸 · 위층 방으로 60칸).
           틀리면 떨어져 그 단계 처음부터 다시. 같은 단계에서 여러 번 떨어지면 숨 막대가 천천히 줄어 조금 쉬워진다. 배경음악 'stairs'. */
        const FL = [40, 90], NS = 151, STW = 12, STH = 8, STG = [['1단계 · 아래층 계단', '천천히 방향을 익혀요'], ['2단계 · 바람 부는 계단', '창문 바람이 등불을 줄여요'], ['3단계 · 위층 방으로', '숨이 빨리 차요. 끝까지!']];
        const MID = [20, 65, 120], stOf = (i) => i >= FL[1] ? 2 : i >= FL[0] ? 1 : 0, st0 = (s2) => [0, FL[0], FL[1]][s2];
        const dirs = [1]; { let d = 1, run = 0; for (let i = 1; i < NS; i++) { if (FL.includes(i) || FL.includes(i - 1) || MID.includes(i) || MID.includes(i - 1)) { dirs.push(d); continue; } run++; const sg2 = stOf(i), lim = [3, 2, 1][sg2] + Math.floor(Math.random() * [4, 4, 3][sg2]); if (run >= lim) { d = -d; run = 0; } dirs.push(d); } }
        window.__mgMusic = 'stairs';
        const SXw = [0], SYw = [0]; for (let i = 1; i < NS; i++) { SXw.push(SXw[i - 1] + dirs[i] * STW); SYw.push(SYw[i - 1] - STH); }
        const OIL0 = []; for (let i = 6; i < NS - 3; i += 7 + Math.floor(Math.random() * 4)) OIL0.push(i);
        let HH = H, full = false, state = 'ready', stFalls = 0, clrT = 0, runT = 0, k = 0, face = 1, tm = 1, lit = new Set([0]), camX = 0, camY = 0, rad = 40, gust = 0, gustT = 7, combo = 0, lastT = 0, fallT = 0, fallY = 0, best = 0, falls = 0, outT = 0, oil = new Set(OIL0); const hopA = { t: 1, fx: 0, fy: 0 }, best0 = new Set();
        const setFull = (on) => { full = on; $('ovl').classList.toggle('stfs', on); box.classList.toggle('stfs', on); const vw = Math.max(320, innerWidth), vh = Math.max(480, innerHeight); HH = on ? Math.round(Math.min(470, Math.max(260, W * vh / vw))) : H; cv.height = HH * MS; q.imageSmoothingEnabled = false; };
        const restart = () => { const sg2 = stOf(k), ck = stFalls >= 2 && best >= MID[sg2] ? MID[sg2] : st0(sg2); k = ck; face = dirs[ck + 1] || 1; tm = 1; rad = 40; gust = 0; combo = 0; hopA.t = 1; state = 'play'; for (const i of [...lit]) if (i > ck) lit.delete(i); lit.add(ck); oil = new Set(OIL0.filter((i) => i > ck)); camX = SXw[k]; camY = SYw[k];
          pop(MID.includes(ck) ? '계단참부터 다시!' : `${stOf(ck) + 1}단계 처음부터 다시!`, 'gd', 50, 30); };
        const fallDown = (why) => { if (state !== 'play') return; state = 'fall'; fallT = 1.1; fallY = 0; miss++; falls++; stFalls++; combo = 0; shk = 1; buzz(60); sfx.no(); pop(why, 'ms', 50, 28); };
        const climb = (turn) => { if (over) return; if (state === 'ready') { setFull(true); state = 'play'; T = 0; return; } if (state === 'clear') { if (clrT <= 0) { state = 'play'; tm = 1; lastT = T; } return; } if (state !== 'play' || k >= NS - 1) return; if (turn) face = -face; const nd = dirs[k + 1];
          if (nd !== face) { fallDown(turn ? '반대쪽이에요! 떨어졌어요' : '헛디뎌 떨어졌어요!'); return; }
          hopA.fx = SXw[k]; hopA.fy = SYw[k]; hopA.t = 0; k++; best = Math.max(best, k); lit.add(k); tm = Math.min(1, tm + .045); combo = T - lastT < .45 ? combo + 1 : 1; lastT = T;
          tone(392 * Math.pow(2, (k % 12) / 12), .05, 'triangle', .035); if (combo > 0 && combo % 10 === 0) { pop(`열심 ×${combo}`, 'gd', 50, 30); rad = Math.min(56, rad + 6); }
          if (oil.has(k)) { oil.delete(k); rad = Math.min(58, rad + 14); tm = Math.min(1, tm + .15); pop('기름 한 방울', 'gd', 50, 34); tone(880, .1, 'triangle', .05); }
          if (MID.includes(k) && !best0.has(k)) { best0.add(k); pop('계단참', 'pf', 50, 22); tone(660, .1); }
          if (FL.includes(k)) { state = 'clear'; clrT = .8; stFalls = 0; combo = 0; rad = Math.min(58, rad + 10); tone(660, .12); tone(990, .16, 'triangle', .05, .1); tone(1320, .22, 'triangle', .04, .22); }
          if (k >= NS - 1) { state = 'top'; pop('위층 방에 닿았어요!', 'pf', 50, 22); tone(523, .1); tone(784, .14, 'triangle', .05, .1); tone(1047, .3, 'triangle', .05, .22); outT = 1.8; } };
        mkBtn('◀ 방향 바꾸기', () => climb(true)); mkBtn('오르기 ▶', () => climb(false));
        cv.addEventListener('pointerdown', (e) => { e.preventDefault(); const r = cv.getBoundingClientRect(); climb((e.clientX - r.left) / r.width < .5); });
        document.addEventListener('keydown', function kd(e) { if (done) { document.removeEventListener('keydown', kd); return; } if (e.repeat) return; if (['ArrowLeft', 'a', 'z'].includes(e.key)) { e.preventDefault(); climb(true); } else if (['ArrowRight', 'd', 'x', ' '].includes(e.key)) { e.preventDefault(); climb(false); } });
        window.__lamps = () => ({ phase: state === 'top' || over ? 'done' : state === 'play' ? 'input' : state === 'clear' && clrT <= 0 ? 'clear' : state, need: dirs[k + 1] === face ? 'climb' : 'turn', k, falls, stage: stOf(k) + 1 }); window.__lampTap = (t) => climb(t === 'turn');
        const hudUp = () => { hud.innerHTML = `<span>${stOf(k) + 1}단계 · 계단 <b>${k}</b>/${NS - 1}</span><span>⏱ <b>${runT.toFixed(1)}</b>초 · 떨어짐 <b>${miss}</b></span>`; };
        window.__lampsRank = () => ({ runT, topR: RK.top });
        const rr = (x, y, w, h, r) => { q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); };
        loop((dt, tt) => {
          T += dt; hopA.t = Math.min(1, hopA.t + dt * 9);
          if (state === 'clear') clrT -= dt;
          if (state === 'play' || state === 'fall') runT += dt;
          if (state === 'play') { const sg2 = stOf(k), ease = Math.max(.6, 1 - stFalls * .12); tm -= dt * ([.032, .04, .05][sg2] + Math.min(.02, (k - st0(sg2)) * .0004)) * ease; if (tm <= 0) fallDown('숨이 차 떨어졌어요'); if (sg2 >= 1) gustT -= dt; if (gustT <= 0) { gust = 2.2; gustT = 6 + Math.random() * 5; pop('창문 바람!', 'ms', 50, 18); } }
          if (state === 'fall') { fallT -= dt; fallY += dt * (40 + (1.1 - fallT) * 260); if (fallT <= 0) restart(); }
          gust = Math.max(0, gust - dt); const R0 = (gust > 0 ? Math.max(18, rad * .5) : rad) * (full ? 1.35 : 1); rad = Math.max(32, rad - dt * .6);
          const e2 = 1 - Math.pow(1 - hopA.t, 2), px = hopA.t < 1 ? hopA.fx + (SXw[k] - hopA.fx) * e2 : SXw[k], py = (hopA.t < 1 ? hopA.fy + (SYw[k] - hopA.fy) * e2 : SYw[k]) - Math.sin(hopA.t * Math.PI) * 4 + (state === 'fall' ? fallY : 0);
          if (state !== 'fall') { camX += (px - camX) * Math.min(1, dt * 8); camY += (py - camY) * Math.min(1, dt * 8); }
          const toS = (wx, wy) => [W / 2 + (wx - camX), HH * (full ? .6 : .66) + (wy - camY)];
          q.save(); if (shk > 0) { q.translate((Math.random() - .5) * shk * 3, 0); shk = Math.max(0, shk - dt * 3); }
          if (full) { const Z = 1.45, cy = HH * .6; q.translate(W / 2, cy); q.scale(Z, Z); q.translate(-W / 2, -cy); }
          const prog = k / (NS - 1), sg = q.createLinearGradient(0, 0, 0, HH); sg.addColorStop(0, '#05060f'); sg.addColorStop(1, `rgb(${18 + prog * 20},${14 + prog * 12},${24 + prog * 10})`); q.fillStyle = sg; q.fillRect(-W, -HH, W * 3, HH * 3);
          for (let i = 0; i < 50; i++) { const sx = (i * 53) % W, sy = ((i * 37 - camY * .1) % HH + HH) % HH; P(`rgba(255,250,230,${.3 + .3 * Math.sin(tt + i)})`, sx, sy, 1, 1); }
          const BH = 18, rows = Math.ceil(HH / BH) + 3; for (let r = -2; r < rows; r++) { const by = ((r * BH - camY * .5) % (rows * BH) + rows * BH) % (rows * BH) - 30; for (let c = -1; c < 10; c++) P('rgba(40,30,26,.5)', c * 24 + (((r % 2) + 2) % 2) * 12 - ((camX * .5) % 24), by, 22, 16); }
          const [plx, ply] = toS(px, py - 8), span = full ? 22 : 9;
          for (let i = Math.max(0, k - 30); i < Math.min(NS, k + span); i++) { const [sx, sy] = toS(SXw[i], SYw[i]), d = Math.hypot(sx - plx, sy - ply), on = lit.has(i), ahead = i > k && i <= k + 9 ? .62 - (i - k) * .035 : 0, vis = on ? 1 : Math.max(ahead, Math.min(1, 1.25 - d / R0));
            if (vis <= .02 || sy < -10 || sy > HH + 10) continue; q.globalAlpha = vis; P('#140e0a', sx - STW / 2 - 1, sy - 1, STW + 2, 7); P(on ? '#b08a5a' : '#8a7458', sx - STW / 2, sy, STW, 2); P(on ? '#6a5036' : '#54463a', sx - STW / 2, sy + 2, STW, 4); P(on ? 'rgba(255,236,190,.7)' : 'rgba(255,230,180,.45)', sx - STW / 2, sy, STW, 1);
            if (FL.includes(i) || MID.includes(i) || i === NS - 1) { P('#3a2a1e', sx - 22, sy, 44, 4); P('#8a6a46', sx - 22, sy, 44, 1); }
            if (oil.has(i)) { P('#2a1a10', sx - 2, sy - 6, 5, 6); P('#e2b65c', sx - 1, sy - 5, 3, 4); P('#fff0b0', sx, sy - 7 + Math.sin(tt * 5), 1, 1); }
            q.globalAlpha = 1;
            if (on) { const lx = sx + (dirs[i] > 0 ? -STW / 2 - 3 : STW / 2 + 2), ly = sy - 9; const lg = q.createRadialGradient(lx, ly, 0, lx, ly, 9); lg.addColorStop(0, `rgba(255,210,120,${.55 + .15 * Math.sin(tt * 9 + i)})`); lg.addColorStop(1, 'rgba(255,180,80,0)'); q.fillStyle = lg; q.fillRect(lx - 9, ly - 9, 18, 18); P('#7a5a3a', lx - 1, ly + 2, 3, 2); P('#ffe2a8', lx, ly - 1 + Math.round(Math.sin(tt * 11 + i)), 1, 2); } }
          q.strokeStyle = 'rgba(255,214,140,.35)'; q.lineWidth = 1; q.beginPath(); for (let i = Math.max(0, k - 30); i <= k; i++) { const [sx, sy] = toS(SXw[i], SYw[i]); if (i === Math.max(0, k - 30)) q.moveTo(sx, sy - 1); else q.lineTo(sx, sy - 1); } q.stroke();
          for (const f of FL) { if (Math.abs(f - k) > 16) continue; const [sx, sy] = toS(SXw[f], SYw[f]); for (const ox of [-16, 12]) { P('rgba(20,14,10,.9)', sx + ox, sy - 9, 6, 9); P('rgba(20,14,10,.9)', sx + ox + 1, sy - 13, 4, 4); } }
          const pg = q.createRadialGradient(plx, ply, 2, plx, ply, R0); pg.addColorStop(0, 'rgba(255,214,140,.32)'); pg.addColorStop(1, 'rgba(255,214,140,0)'); q.fillStyle = pg; q.fillRect(plx - R0, ply - R0, R0 * 2, R0 * 2);
          const [mx, my] = toS(px, py); meF.x = mx; meF.y = my; meF.tx = mx + face; meF.dir = face; meF.sc = full ? 1.5 : 1.25; meF.walk = hopA.t < 1; meF.rot = state === 'fall' ? (1.1 - fallT) * 4 * face : 0; fig(meF, tt * 2);
          if (state !== 'fall') { P('#2a1a10', mx + face * 4 - 1, my - 16, 4, 4); P('#ffe2a8', mx + face * 4, my - 18 + Math.round(Math.sin(tt * 12)), 2, 2); }
          if (k > NS - 14) { const [tx, ty] = toS(SXw[NS - 1], SYw[NS - 1]); P('#1a120c', tx - 30, ty - 34, 60, 34); P('#2a1e16', tx - 28, ty - 32, 56, 30); const a2 = state === 'top' ? Math.min(1, (1.8 - outT) * 1.2) : .15; for (let j = 0; j < 7; j++) { const lx2 = tx - 24 + j * 8, ly2 = ty - 26 + (j % 2) * 4; const lg = q.createRadialGradient(lx2, ly2, 0, lx2, ly2, 8); lg.addColorStop(0, `rgba(255,214,130,${a2})`); lg.addColorStop(1, 'rgba(255,214,130,0)'); q.fillStyle = lg; q.fillRect(lx2 - 8, ly2 - 8, 16, 16); P(`rgba(255,240,190,${a2})`, lx2, ly2, 1, 2); }
            P('#0b0710', tx + 20, ty - 22, 7, 9); P('rgba(20,14,10,.95)', tx + 21, ty - 20, 4, 6); }
          if (gust > 0) for (let i = 0; i < 12; i++) { const y = 10 + (i * 29) % (HH - 20), x = ((i * 47 + tt * 300) % (W + 30)) - 15; P('rgba(200,220,255,.35)', W - x, y, 14, 1); }
          if (state === 'fall') { q.fillStyle = `rgba(160,30,30,${Math.min(.35, fallT * .35)})`; q.fillRect(0, 0, W, HH); }
          q.restore();
          // 위: 시간 막대와 층 / 아래: 큰 화면에서는 두 버튼을 그림으로
          P('rgba(10,20,30,.75)', 8, 5, W - 16, 5); P(tm < .25 ? '#e48a6a' : '#ffd27a', 9, 6, (W - 18) * Math.max(0, tm), 3);
          if (full) { q.fillStyle = '#f4ecdd'; q.font = '700 8px sans-serif'; q.textAlign = 'left'; q.fillText(`${stOf(k) + 1}단계 · ${k - st0(stOf(k))}/${[FL[0], FL[1] - FL[0], NS - 1 - FL[1]][stOf(k)]}`, 9, 20); q.textAlign = 'center'; q.fillStyle = '#ffe2a8'; q.font = '700 9px sans-serif'; q.fillText(`⏱ ${runT.toFixed(1)}초`, W / 2, 21); q.font = '700 8px sans-serif'; q.fillStyle = '#f4ecdd'; q.textAlign = 'right'; q.fillText(`떨어짐 ${miss}`, W - 9, 20); q.textAlign = 'left';
            if (RK.top && RK.top.top && RK.top.top[0]) { q.font = '700 6.5px sans-serif'; q.fillStyle = 'rgba(255,226,168,.75)'; q.textAlign = 'center'; q.fillText(`이번 달 1등 ${RK.top.top[0].s.toFixed(1)}초`, W / 2, 30); q.textAlign = 'left'; }
            const by = HH - 34; for (const [x, lab, hot] of [[6, '◀ 방향 바꾸기', false], [W / 2 + 3, '오르기 ▶', true]]) { rr(x, by, W / 2 - 9, 26, 6); q.fillStyle = hot ? 'rgba(226,182,92,.28)' : 'rgba(120,160,200,.22)'; q.fill(); q.strokeStyle = hot ? 'rgba(255,226,168,.7)' : 'rgba(180,210,240,.6)'; q.lineWidth = 1; q.stroke(); q.fillStyle = '#fff4e0'; q.font = '700 9px sans-serif'; q.textAlign = 'center'; q.fillText(lab, x + (W / 2 - 9) / 2, by + 16.5); q.textAlign = 'left'; } }
          if (state === 'ready') { q.fillStyle = 'rgba(0,0,0,.45)'; q.fillRect(0, 0, W, HH); q.fillStyle = '#ffe2a8'; q.font = '700 9px sans-serif'; q.textAlign = 'center'; q.fillText('화면을 누르면 큰 화면으로 시작해요', W / 2, HH / 2 - 10); q.font = '700 7px sans-serif'; q.fillStyle = '#f4ecdd'; q.fillText('3단계 · 오른쪽: 오르기 · 왼쪽: 방향 바꾸기', W / 2, HH / 2 + 3); q.fillText('틀리면 떨어져서 그 단계 처음부터 다시 올라요', W / 2, HH / 2 + 14); q.fillStyle = '#ffd27a'; q.fillText('⏱ 시간 겨루기 · 이번 달 순위는 매달 1일에 새로 시작', W / 2, HH / 2 + 27); if (RK.top && RK.top.top && RK.top.top[0]) q.fillText(`이번 달 1등 ${RK.top.top[0].n} ${RK.top.top[0].s.toFixed(1)}초`, W / 2, HH / 2 + 38); q.textAlign = 'left'; }
          if (state === 'clear') { const ns = stOf(k), cy2 = HH * .36; q.fillStyle = 'rgba(0,0,0,.5)'; q.fillRect(0, 0, W, HH); rr(18, cy2 - 26, W - 36, 64, 8); q.fillStyle = 'rgba(30,22,16,.92)'; q.fill(); q.strokeStyle = 'rgba(255,214,140,.7)'; q.lineWidth = 1; q.stroke();
            q.textAlign = 'center'; q.fillStyle = '#ffe2a8'; q.font = '700 10px sans-serif'; q.fillText(`${ns}단계 통과!`, W / 2, cy2 - 9); q.fillStyle = '#fff4e0'; q.font = '700 8px sans-serif'; q.fillText(STG[ns][0], W / 2, cy2 + 6); q.fillStyle = '#d8ccb8'; q.font = '700 7px sans-serif'; q.fillText(STG[ns][1], W / 2, cy2 + 18); if (clrT <= 0 && Math.sin(tt * 5) > -.3) { q.fillStyle = '#ffd27a'; q.fillText('화면을 누르면 이어서 올라요', W / 2, cy2 + 31); } q.textAlign = 'left'; }
          drawParts(dt); hudUp();
          if (state === 'top' && outT > 0 && !over) { outT -= dt; if (outT <= 0) { setFull(false); window.__mgMusic = ''; const fin = runT; setTimeout(() => { if (ctrl.isConnected) ctrl.appendChild(rankBox(fin)); }, 1700); end([`${runT.toFixed(1)}초 만에, 한 번도 떨어지지 않고 위층 방에 닿았어요. 등불이 많이 켜져 있었다 (사도 20,8).`, `${runT.toFixed(1)}초 · 몇 번 떨어졌지만 다시 올라 위층 방에 닿았어요. 방 안 가득 등불이 켜져요.`, `${runT.toFixed(1)}초 · 여러 번 떨어졌지만 끝내 위층 방에 닿았어요. 등불이 하나둘 켜져요.`]); } }
        });
      }
    }
    else if (p.play === 'sort') {
      /* 말씀 잇기 2.0 — 조각을 이을수록 장면이 움직이고, 성경에 없는 말(가짜 조각)도 섞여 있다 */
      const W0 = p.words, N0 = W0.length, DEC = p.decoys || [], KIND = p.stage || 'gather';
      const W = 192, H = 112; MS = 2; cv.width = W * MS; cv.height = H * MS; cv.classList.add('wide'); q.imageSmoothingEnabled = false;
      const bgI = new Image(); bgI.src = '../bg/' + (p.bg || 'city') + '.png';
      const scroll = el('div', 'scroll'); const slots = W0.map(() => { const s2 = el('span', 'slot', '　'); scroll.appendChild(s2); return s2; }); box.insertBefore(scroll, hud);
      const pad = el('div', 'tiles'); ctrl.appendChild(pad);
      let k = 0, miss = 0, flow = 0, lastOk = performance.now(), fin = false, finT = 0, runT = 0; const RKW = mkRank('w' + ID, () => miss, () => ctrl);
      const PAUL = { c: '#7a4a3a', hair: '#5a4030', beard: 1, ai: 'paul' }, PAL = ['#3f6f8a', '#6a7a3a', '#8a6a3a', '#5a4a7a', '#7a3a3a', '#3a6a5a', '#8a7a5a', '#4a5a7a'];
      const A = []; const add = (o) => { const a = Object.assign({ x: 0, y: 106, tx: null, dir: 1, c: '#6a5a4a' }, o); if (a.tx == null) a.tx = a.x; A.push(a); return a; };
      const S = {}; /* 장면별 상태 */
      if (KIND === 'gather') { S.p = add(Object.assign({ x: 86, dir: 1, pose: 'arms' }, PAUL)); S.b = add({ x: 104, dir: -1, c: '#3a5a7a', hair: '#7a7a7a', beard: 1 });
        S.d = []; for (let i = 0; i < N0 + 1; i++) { const left = i % 2 === 0; S.d.push(add({ x: left ? -16 : W + 16, tx: left ? -16 : W + 16, dir: left ? 1 : -1, c: PAL[i % PAL.length], fem: i % 3 === 1, hair: i % 3 === 1 ? '#4a3a5a' : '#2a2018', y: 106 + (i % 2) * 3 })); } }
      if (KIND === 'bridge') { S.p = add(Object.assign({ x: 22, y: 100, dir: 1 }, PAUL)); S.m = add({ x: 160, y: 100, dir: -1, c: '#5a7a4a', hair: '#2a1a10' }); S.b = add({ x: 178, y: 100, dir: -1, c: '#3a5a7a', hair: '#7a7a7a', beard: 1 }); }
      if (KIND === 'crowd') { S.p = add(Object.assign({ x: 24, y: 102, dir: 1, pose: 'arms' }, PAUL)); S.l = []; for (let i = 0; i < N0 + 1; i++) S.l.push(add({ x: 64 + i * (122 / (N0 + 1)), y: 105 + (i % 2) * 4, dir: 1, c: PAL[(i * 3) % PAL.length], fem: i === 2 || i === 5, hair: i % 2 ? '#d8d0c0' : '#3a2a1a', beard: i % 2 === 1 })); }
      if (KIND === 'farewell') { S.p = add(Object.assign({ x: 160, dir: -1 }, PAUL)); S.e = []; for (let i = 0; i < N0; i++) S.e.push(add({ x: 12 + i * 15, dir: 1, c: PAL[(i + 2) % PAL.length], hair: '#d8d0c0', beard: 1, y: 105 + (i % 2) * 3 })); }
      if (KIND === 'race') { S.p = add(Object.assign({ x: 14, y: 104, dir: 1 }, PAUL)); S.fx = 176; }
      if (KIND === 'door') { S.open = 0; S.p = add(Object.assign({ x: 40, y: 106, dir: 1 }, PAUL)); S.b = add({ x: 22, y: 106, dir: 1, c: '#4a6a4a', hair: '#6a6a6a', beard: 1 }); S.g = []; for (let i = 0; i < 5; i++) S.g.push(add({ x: 140 + i * 11, y: 104 + (i % 2) * 4, dir: -1, c: PAL[(i * 2 + 1) % PAL.length], fem: i % 2 === 1, skin: ['#c98f63', '#8a5a3a', '#e0b08a', '#6a4028', '#d8a070'][i], hair: i % 2 ? '#4a3a5a' : '#1a1410' })); }
      const step = () => { /* 맞힌 조각 하나마다 장면이 한 걸음 */
        if (KIND === 'gather') { for (let n = 0; n < 1 + (k === N0 ? 1 : 0); n++) { const d = S.d.find((x) => x.tx < 0 || x.tx > W); if (d) { const side = d.x < 0 ? -1 : 1, j = S.d.indexOf(d); d.tx = 95 + side * (30 + (j >> 1) * 18); d.dir = -side; } } }
        if (KIND === 'bridge') { /* 다리 판자는 그리기에서 k로 */ }
        if (KIND === 'crowd') { const l = S.l[k - 1]; if (l) { l.dir = -1; l.mark = 1; setTimeout(() => { l.mark = 0; }, 900); } }
        if (KIND === 'farewell') { const e = S.e[k - 1]; if (e) { e.tx = 142 - (k - 1) * 15; e.dir = 1; e.pose = 'arms'; } }
        if (KIND === 'race') { S.p.tx = 14 + (S.fx - 26) * k / N0; }
        if (KIND === 'door') { const gg = S.g[k - 1]; if (gg) { gg.mark = 1; setTimeout(() => { gg.mark = 0; }, 800); } }
      };
      const stumble = () => { /* 틀렸을 때 장면 반응 */
        if (KIND === 'crowd') { const l = S.l[Math.min(S.l.length - 1, k + 1 + Math.floor(Math.random() * 2))]; if (l) pop('“떠버리!”', 'ms', l.x / W * 100, 30); }
        else if (KIND === 'race') { S.p.pose = 'kneel'; setTimeout(() => { S.p.pose = null; }, 450); }
        else if (KIND === 'bridge') pop('출렁…', 'ms', 50, 55);
        else S.p.jump = 0; };
      const ending = () => { fin = true; finT = 0;
        if (KIND === 'gather') { pop('“그리스도인!”', 'pf end', 50, 20); S.p.pose = 'arms'; for (const d of S.d) d.pose = 'arms'; }
        if (KIND === 'bridge') { S.p.tx = 84; S.m.tx = 104; S.b.tx = 124; setTimeout(() => pop('용서', 'pf end', 50, 28), 900); }
        if (KIND === 'crowd') { S.l[0].tx = 44; S.l[2].tx = 60; pop('몇몇 사람이 믿게 되었어요', 'pf end', 62, 18); }
        if (KIND === 'farewell') { for (const e of S.e) e.pose = 'arms'; setTimeout(() => { S.p.tx = W + 24; pop('배에 오르는 바오로', 'pf end', 70, 22); }, 700); }
        if (KIND === 'door') { S.g.forEach((gg, i) => setTimeout(() => { gg.tx = 96; gg.dir = -1; }, 300 + i * 260)); pop('믿음의 문', 'pf end', 50, 18); }
        if (KIND === 'race') { S.p.tx = S.fx + 4; setTimeout(() => { S.p.crown = 1; S.p.pose = 'arms'; pop('의로움의 화관', 'pf end', 92, 22); }, 700); } };
      loop((dt, tt) => { if (!fin && !done) runT += dt;
        if (bgI.complete && bgI.naturalWidth) q.drawImage(bgI, 0, 0, W, H); else P('#2a3a4a', 0, 0, W, H);
        P('rgba(8,14,22,.18)', 0, 0, W, H);
        if (KIND === 'bridge') { P('#1c3a52', 40, 98, 112, 14); for (let x = 40; x < 152; x += 5) P('#4a86a8', x + ((Math.floor(tt * 3) + x) % 4), 102 + (x % 3) * 3, 3, 1);
          P('#6a5a44', 0, 100, 42, 12); P('#8a7a5e', 0, 100, 42, 2); P('#6a5a44', 150, 100, 42, 12); P('#8a7a5e', 150, 100, 42, 2); const nP = fin ? N0 : k; for (let i = 0; i < N0; i++) { const x0 = 42 + i * 108 / N0, w = Math.ceil(108 / N0) - 1; if (i < nP) { P('#5a3a22', x0, 100, w, 4); P('#a8844a', x0, 100, w, 2); P('#3a2a1a', x0 + 2, 104, 2, 8); } } P('#c9a14e', 42, 99, 108 * nP / N0, 1); }
                if (KIND === 'race') { P('rgba(255,226,168,.45)', 8, 105, S.fx - 8, 1); P('#3a2a1a', S.fx, 64, 2, 42); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) P((i + j) % 2 ? '#1a1410' : '#f4ecdd', S.fx + 2 + i * 3, 64 + j * 3, 3, 3); const gl = q.createRadialGradient(S.fx, 90, 2, S.fx, 90, 34); gl.addColorStop(0, `rgba(255,226,168,${.25 + k / N0 * .35})`); gl.addColorStop(1, 'rgba(255,226,168,0)'); q.fillStyle = gl; q.fillRect(S.fx - 34, 56, 68, 56); }
        if (KIND === 'door') { S.open += ((fin ? 1 : k / N0) - S.open) * Math.min(1, dt * 3); const o = S.open, dx = 74, dy = 38, dw = 44, dh = 68;
          P('#3a2a1a', dx - 5, dy - 6, dw + 10, dh + 6); P('#5a4030', dx - 3, dy - 4, dw + 6, 3);
          const gl = q.createRadialGradient(dx + dw / 2, dy + dh * .6, 2, dx + dw / 2, dy + dh * .6, 30 + o * 50); gl.addColorStop(0, `rgba(255,240,190,${.3 + o * .6})`); gl.addColorStop(1, 'rgba(255,226,168,0)');
          P(`rgba(255,236,180,${.15 + o * .8})`, dx, dy, dw, dh); q.fillStyle = gl; q.fillRect(dx - 60, dy - 20, dw + 120, dh + 40);
          const lw = dw / 2 * (1 - o * .85); P('#6a4a2a', dx, dy, lw, dh); P('#6a4a2a', dx + dw - lw, dy, lw, dh); P('#8a6a3a', dx + 2, dy + 4, Math.max(0, lw - 4), 2); P('#8a6a3a', dx + dw - lw + 2, dy + 4, Math.max(0, lw - 4), 2); P('#e2b65c', dx + lw - 3, dy + dh / 2, 2, 3); P('#e2b65c', dx + dw - lw + 1, dy + dh / 2, 2, 3);
          for (const gg of S.g) if (Math.abs(gg.x - 96) < 3) gg.hide = 1; }
        for (const a of A) { a.x += (a.tx - a.x) * Math.min(1, dt * 3.2); if (Math.abs(a.tx - a.x) > .5) a.dir = a.tx > a.x ? 1 : -1; }
        [...A].sort((a, b) => a.y - b.y).forEach((a) => fig(a, tt));
        if (fin) { finT += dt; for (let i = 0; i < 2; i++) { const xx = (Math.sin(tt * 3 + i * 3) * .5 + .5) * W, yy = 20 + ((tt * 30 + i * 47) % 70); P('#ffe2a8', xx, yy, 1, 2); } const gl = q.createLinearGradient(0, 0, 0, H); gl.addColorStop(0, `rgba(255,226,168,${Math.min(.22, finT * .12)})`); gl.addColorStop(1, 'rgba(255,226,168,0)'); q.fillStyle = gl; q.fillRect(0, 0, W, H); }
        drawParts(dt);
      });
      const pieces = W0.map((w, i) => ({ w, i })).concat(DEC.map((w) => ({ w, i: -1 })));
      const order = pieces.map((_, i) => i); for (let tries = 0; tries < 20; tries++) { for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } let run = 0; for (let i = 1; i < order.length; i++) if (pieces[order[i]].i >= 0 && pieces[order[i]].i === pieces[order[i - 1]].i + 1) run++; const decEnd = DEC.length && order.slice(-DEC.length).every((o) => pieces[o].i < 0); if (run <= Math.floor(N0 / 3) && !decEnd && pieces[order[0]].i !== 0) break; }
      const btns = [];
      const hudUp = () => { hud.innerHTML = `<span>이은 조각 <b>${k}/${N0}</b></span><span>틀림 <b>${miss}</b>${DEC.length ? ` · 가짜 조각 ${DEC.length}개 섞임` : ''}</span>`; };
      const complete = () => { st.textContent = ''; scroll.classList.add('done'); pad.querySelectorAll('.tile').forEach((b) => { b.disabled = true; b.classList.add('used'); }); ending();
        if (p.voice && window.PaulVoice && sndOn) setTimeout(() => PaulVoice.play(p.voice), 600);
        const sc = miss === 0 ? 1 : miss <= 2 ? .7 : .4; const wt = runT; pop(`⏱ ${wt.toFixed(1)}초`, 'gd', 50, 34); setTimeout(() => { setTimeout(() => { if (ctrl.isConnected) ctrl.appendChild(RKW.box(Math.max(wt, 0), miss)); }, 200); finish(sc, miss <= 3, miss === 0 ? (p.perfect || '한 번도 틀리지 않고 이었어요. 이 말씀, 오래 기억하세요.') : (p.good || '말씀을 이었어요!'));
          const res = ctrl.querySelector('.result'); if (res && p.voice && window.PaulVoice) { const vb = PaulVoice.button(p.voice); vb.style.minHeight = '44px'; res.appendChild(vb); } }, 2400); };
      window.__play.win = () => { while (k < N0) { slots[k].textContent = W0[k]; slots[k].classList.add('on'); k++; step(); } complete(); };
      /* 워드 커넥트식: 둥글게 놓인 말씀 조각을 손가락으로 순서대로 이어 긋는다(한 번에 여러 조각). 하나씩 눌러도 된다. */
      pad.classList.add('wheel'); const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'wline'); pad.appendChild(svg);
      const pick = (b, pc) => { if (done || fin || b.disabled) return false;
        if (pc.i === k) { slots[k].textContent = pc.w; slots[k].classList.add('on'); b.classList.add('used'); b.disabled = true; k++; tone(523 + k * 40, .12); buzz(8); btns.forEach((x) => x.classList.remove('hint'));
          const now = performance.now(); if (now - lastOk < 2600 && k > 1) flow++; else flow = 0; lastOk = now; step(); burst(96, 60, '#ffe2a8', 6); if (k === N0) complete(); hudUp(); return true; }
        miss++; flow = 0; sfx.no(); buzz(30); b.animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 220 }); stumble();
        if (pc.i < 0) { st.textContent = `“${pc.w}” — 성경에는 없는 말이에요.`; b.classList.add('used'); b.disabled = true; }
        else st.textContent = '순서가 달라요. 앞의 말에 이어질 조각을 찾아요.';
        if (miss % 2 === 0) { const nb = btns.find((x) => x.dataset.i == k); if (nb) nb.classList.add('hint'); } hudUp(); return false; };
      const nT = order.length; order.forEach((oi, n) => { const pc = pieces[oi], b = el('button', 'tile' + (pc.i < 0 ? ' dec' : ''), pc.w); b.type = 'button'; b._pc = pc;
        const a = -Math.PI / 2 + n * 2 * Math.PI / nT; b.style.left = (50 + Math.cos(a) * 38) + '%'; b.style.top = (50 + Math.sin(a) * 38) + '%';
        b.dataset.i = pc.i; btns.push(b); pad.appendChild(b); });
      pad.appendChild(el('div', 'whub', '잇기'));
      /* 작은 휴대폰에서도 한 화면에: 장면 그림 높이를 줄여 맞추고, 바퀴 조각끼리 겹치면 글씨를 줄이고 서로 밀어낸다 */
      box.classList.add('wsort');
      { const d0 = box.querySelector('p.mut'); if (d0 && innerHeight <= 700) { const f = (d0.textContent.match(/^.*?[.!?](?=\s|$)/) || [d0.textContent])[0]; if (f !== d0.textContent) { d0.title = d0.textContent; d0.textContent = f; } } }
      const fitSort = () => { if (!pad.isConnected || fin) return; cv.style.height = ''; pad.style.height = '';
        const over = () => box.scrollHeight - box.clientHeight; let o = over();
        if (o > 0) { const ch = cv.getBoundingClientRect().height, nh = Math.max(72, ch - o); cv.style.height = nh + 'px'; o = over(); }
        if (o > 0) { const ph = pad.getBoundingClientRect().height; pad.style.height = Math.max(176, ph - o) + 'px'; }
        const T = btns.filter((x) => x.isConnected); let fs = 14.5; T.forEach((x) => { x.style.fontSize = ''; x.style.left = x._l0 || x.style.left; x.style.top = x._t0 || x.style.top; x._l0 = x.style.left; x._t0 = x.style.top; });
        const R = () => T.map((x) => x.getBoundingClientRect()); const hit = (r1, r2) => r1.left < r2.right + 1 && r2.left < r1.right + 1 && r1.top < r2.bottom + 1 && r2.top < r1.bottom + 1;
        const cnt = () => { const r = R(); let n = 0; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) if (hit(r[i], r[j])) n++; return n; };
        while (cnt() && fs > 13) { fs -= .5; T.forEach((x) => { x.style.fontSize = fs + 'px'; }); }
        const pr = pad.getBoundingClientRect(); for (let it = 0; it < 90 && cnt(); it++) { const r = R(); const P = T.map((x, i) => [r[i].left + r[i].width / 2 - pr.left, r[i].top + r[i].height / 2 - pr.top]);
          for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) if (hit(r[i], r[j])) { const dx = P[j][0] - P[i][0] || 1, dy = P[j][1] - P[i][1] || 1, d = Math.hypot(dx, dy); P[i][0] -= dx / d * 4; P[i][1] -= dy / d * 4; P[j][0] += dx / d * 4; P[j][1] += dy / d * 4; }
          T.forEach((x, i) => { const hw = r[i].width / 2 + 2, hh = r[i].height / 2 + 2; x.style.left = Math.min(pr.width - hw, Math.max(hw, P[i][0])) + 'px'; x.style.top = Math.min(pr.height - hh, Math.max(hh, P[i][1])) + 'px'; }); } };
      requestAnimationFrame(() => requestAnimationFrame(fitSort)); setTimeout(fitSort, 400); addEventListener('resize', () => setTimeout(fitSort, 60));
      let path = [], drag = null; const ctr = (b) => { const r = b.getBoundingClientRect(), pr = pad.getBoundingClientRect(); return [r.left + r.width / 2 - pr.left, r.top + r.height / 2 - pr.top]; };
      const drawLine = (fx, fy) => { const pts = path.map(ctr); if (fx != null) pts.push([fx, fy]); svg.innerHTML = pts.length > 1 ? `<polyline points="${pts.map((q2) => q2.join(',')).join(' ')}" />` : ''; };
      const tileAt = (x, y, strict) => { const e2 = document.elementFromPoint(x, y), b = e2 && e2.closest && e2.closest('.wheel .tile'); if (!b || !strict) return b; const r = b.getBoundingClientRect(); return Math.abs(x - (r.left + r.width / 2)) < r.width * .36 && Math.abs(y - (r.top + r.height / 2)) < r.height * .4 ? b : null; };
      pad.addEventListener('pointerdown', (e) => { if (done || fin) return; const b = (e.target.closest && e.target.closest('.wheel .tile')) || tileAt(e.clientX, e.clientY); if (!b || b.disabled) return; e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (e2) {} drag = e.pointerId; path = [b]; b.classList.add('sel'); tone(440, .04, 'triangle', .03); drawLine(); });
      pad.addEventListener('pointermove', (e) => { if (drag !== e.pointerId) return; const b = tileAt(e.clientX, e.clientY, true); if (b && !b.disabled && !path.includes(b)) { path.push(b); b.classList.add('sel'); tone(440 + path.length * 50, .04, 'triangle', .03); buzz(5); } const pr = pad.getBoundingClientRect(); drawLine(e.clientX - pr.left, e.clientY - pr.top); });
      const upW = (e) => { if (drag !== e.pointerId) return; drag = null; const sel = path.slice(); path = []; btns.forEach((x) => x.classList.remove('sel')); svg.innerHTML = '';
        let got = 0; for (const b of sel) { if (!pick(b, b._pc)) break; got++; } if (got >= 3 && !fin) pop(`술술! ${got}조각 한 번에`, 'cb', 50, 14); else if (flow >= 2 && got) pop('술술!', 'cb', 50, 14); };
      pad.addEventListener('pointerup', upW); pad.addEventListener('pointercancel', upW);
      window.__wordPick = (n) => { const b = btns.find((x) => x.dataset.i == n && !x.disabled); return b ? pick(b, b._pc) : false; };
      hudUp(); st.textContent = '조각을 손가락으로 순서대로 이어 그어요(하나씩 눌러도 돼요). 두 번 틀리면 다음 조각이 반짝여요.';
    }
  }).then((r) => r === 'again' ? play(p) : r);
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
    if (o.me) { const m = WK.me; person(m.x, 97, specOf('me'), 'stand', m.dir, 0, m.moving ? Math.floor(now / 120) % 4 : -1); continue; }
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

/* ---------- 마을 돌아다니기 (위에서 내려다보는 도트 지도) ---------- */
let TW = null, twLast = 0, VH = 100;
function setView(town) { const h = town ? 124 : 100; if (sc.height === h * RES) return; sc.height = h * RES; VH = h; sc.style.aspectRatio = town ? '160/124' : '16/10'; g.imageSmoothingEnabled = false; }
const OVER = new Set(['c', 'T', 'Y', 'L', 'a', 'e', 'n', 'b', 's', 'F', 'f']);
const TS = 10, SOLID = new Set(['O', 'A', 'W', 'i', '#', 'r', 'R', 'T', 'Y', 'c', 's', 'x', 'f', 'w', 'b', 'k', 'F', 'v', 'h', 'o', 'u', 'q', 'a', 'e', 'j']);
const TALL = new Set(['i', '#', 'r', 'h', 'c', 'T', 'Y', 'a', 'L', 'n']);
const TPAL = { day: { st: '#cdbb94', st2: '#bfab82', st3: '#d9c9a4', road: '#b9a47c', grass: '#7f9c55', sand: '#d8c49a', dirt: '#a88c64' }, dusk: { st: '#c4a888', st2: '#b29676', st3: '#d0b696', road: '#a8916e', grass: '#6f8a4d', sand: '#cdb48c', dirt: '#987c58' }, night: { st: '#6f6a78', st2: '#625e6c', st3: '#7a7584', road: '#5a5666', grass: '#3f5240', sand: '#77705e', dirt: '#5e5446' } };
/* AI 바닥 질감 (Retro Diffusion, 이음매 없는 64px) — 시간대 색으로 물들여 씀 */
const TEXI = {}; for (const k of ['stone', 'grass', 'sand', 'dirt']) { const im = new Image(); im.src = '../tex/' + k + '.png'; TEXI[k] = im; }
const TEXC = {};
function texOf(k, col) {
  const key = k + col; if (TEXC[key]) return TEXC[key]; const im = TEXI[k]; if (!im || !im.complete || !im.naturalWidth) return null;
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const q = c.getContext('2d');
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) q.drawImage(im, i * 128, j * 128, 128, 128);
  try { const d = q.getImageData(0, 0, 256, 256), a = d.data; let r = 0, gg = 0, b = 0, n = 0; for (let i = 0; i < a.length; i += 4) { r += a[i]; gg += a[i + 1]; b += a[i + 2]; n++; }
    const h = col.replace('#', ''), tr = parseInt(h.slice(0, 2), 16), tg = parseInt(h.slice(2, 4), 16), tb = parseInt(h.slice(4, 6), 16), kr = tr / (r / n), kg = tg / (gg / n), kb = tb / (b / n);
    for (let i = 0; i < a.length; i += 4) { a[i] = Math.min(255, a[i] * kr); a[i + 1] = Math.min(255, a[i + 1] * kg); a[i + 2] = Math.min(255, a[i + 2] * kb); } q.putImageData(d, 0, 0); } catch (e) {}
  return (TEXC[key] = c);
}
function twDrawTile(c, x, y, tt, P) {
  const X = x * TS, Y = y * TS, F = (col, a, b, w, h) => px(col, X + a, Y + b, w, h), seed = ((x * 73 + y * 37) ^ (x * y)) % 13;
  const nb = (dx, dy) => twTile(x + dx, y + dy);
  const tex = (k, col) => { const t = texOf(k, col); if (!t) return false; g.drawImage(t, ((X % 128) + 128) % 128, ((Y % 128) + 128) % 128, TS, TS, X, Y, TS, TS); return true; };
  const cobble = (base) => { if (tex('stone', base)) { if (seed === 3) F(P.grass, 2, 8, 2, 1); return; } F(base, 0, 0, TS, TS); const off = (y % 2) * 3; for (let r = 0; r < 2; r++) for (let k = -1; k < 3; k++) { const sx = k * 5 + off + (r ? 2 : 0), sy = r * 5; F(shade(base, .9), sx, sy + 4, 5, 1); F(shade(base, .9), sx + 4, sy, 1, 5); F(shade(base, 1.06), sx, sy, 4, 1); } if (seed === 3) F(P.grass, 2, 8, 2, 1); if (seed === 7) F(shade(base, .82), 6, 2, 2, 2); };
  const base = TW && twMap().base;
  const ground = () => { if (base === ':') { if (tex('sand', P.sand)) return; F(P.sand, 0, 0, TS, TS); if (seed < 4) F(shade(P.sand, .9), seed * 2 % 8, 5, 2, 1); return; } if (base === 'g') { if (tex('grass', P.grass)) return; F(P.grass, 0, 0, TS, TS); if (seed < 4) F(shade(P.grass, 1.15), seed * 2, 3, 1, 2); return; } cobble(P.st); if (seed === 1) F(P.st3, 1, 1, 3, 3); };
  const shadowS = () => { if (TALL.has(nb(0, -1))) { F('rgba(40,30,20,.22)', 0, 0, TS, 3); } if (TALL.has(nb(-1, 0)) && nb(-1, 0) !== 'c') F('rgba(40,30,20,.12)', 0, 0, 2, TS); };
  switch (c) {
    case 'g': if (!tex('grass', P.grass)) { F(P.grass, 0, 0, TS, TS); for (let i = 0; i < 4; i++) { const a = (seed * 3 + i * 7) % 9, b = (seed * 5 + i * 3) % 9; F(shade(P.grass, i % 2 ? 1.18 : .82), a, b, 1, 2); } } if (seed === 2) { F('#e8d070', 3, 4, 1, 1); F('#e07a7a', 6, 6, 1, 1); } if (nb(0, -1) !== 'g' && !SOLID.has(nb(0, -1))) F(shade(P.grass, 1.25), 0, 0, TS, 1); shadowS(); break;
    case 'y': if (!tex('grass', P.grass)) F(P.grass, 0, 0, TS, TS); for (let i = 0; i < 5; i++) { const a = (seed * 3 + i * 5) % 9, b = (seed * 7 + i * 4) % 8; F(['#e8d070', '#e07a7a', '#f4ecdd', '#b48ae0'][i % 4], a, b, 1, 1); F(shade(P.grass, .8), a, b + 1, 1, 1); } break;
    case ':': if (!tex('sand', P.sand)) { F(P.sand, 0, 0, TS, TS); } if (seed < 5 && !TEXC['sand' + P.sand]) { F(shade(P.sand, .9), seed * 2 % 8, 5, 2, 1); F(shade(P.sand, 1.08), (seed * 3) % 8, 2, 1, 1); } if (nb(0, -1) === 'w') { const k = Math.floor(tt * 2 + x) % 3; F('rgba(255,255,255,.55)', 0, k, TS, 1); } shadowS(); break;
    case 'd': if (!tex('dirt', P.dirt)) { F(P.dirt, 0, 0, TS, TS); F(shade(P.dirt, .88), seed % 7, 3, 3, 1); F(shade(P.dirt, 1.1), (seed * 2) % 8, 7, 2, 1); } shadowS(); break;
    case 'z': cobble(P.st); F('rgba(60,110,140,.55)', 2, 3, 6, 4); F('rgba(200,230,245,.6)', 3 + Math.floor(tt) % 3, 4, 2, 1); break;
    case '=': { F(P.road, 0, 0, TS, TS); F(shade(P.road, .86), 0, 4, TS, 1); F(shade(P.road, .86), (y % 2) * 5, 0, 1, 4); F(shade(P.road, .86), (y % 2) * 5 + 5, 5, 1, 5); F(shade(P.road, 1.07), (y % 2) * 5 + 1, 1, 3, 1); if (nb(0, -1) !== '=') F(shade(P.road, .7), 0, 0, TS, 1); if (nb(0, 1) !== '=') F(shade(P.road, .7), 0, 9, TS, 1); if (seed === 5) { F('#8a7656', 3, 6, 1, 1); F('#8a7656', 6, 7, 1, 1); } shadowS(); break; }
    case 'w': { F('#2a5c7c', 0, 0, TS, TS); const k = Math.floor(tt * 2 + x * .7 + y) % 4; F('#3f7a9c', (k * 3) % 8, 3 + (x % 3), 4, 1); F('#36708f', (k * 3 + 5) % 8, 7, 3, 1); if (Math.sin(tt * 3 + x * 1.7 + y) > .93) F('#e8f4f8', (x * 3) % 8, (y * 5) % 8, 1, 1);
      const land = (q) => q !== 'w' && q !== 'b'; if (land(nb(0, -1))) { F('#5a98b6', 0, 0, TS, 2); F('rgba(255,255,255,.6)', (Math.floor(tt * 3) + x) % 6, 1, 4, 1); } if (land(nb(-1, 0))) F('#5a98b6', 0, 0, 1, TS); if (land(nb(1, 0))) F('#5a98b6', 9, 0, 1, TS); break; }
    case 'p': F('#8a6a44', 0, 0, TS, TS); F('#6e5034', 0, 4, TS, 1); F('#6e5034', 0, 9, TS, 1); F('#9e7c52', 0, 0, TS, 1); F('#5a3e28', (x % 2) * 6 + 2, 1, 1, 2); F('#5a3e28', ((x + 1) % 2) * 6 + 2, 6, 1, 2); if (nb(0, 1) === 'w') { F('#4a3424', 1, 9, 2, 3); F('#4a3424', 7, 9, 2, 3); } if (nb(-1, 0) === 'w') F('#4a3424', 0, 0, 1, TS); if (nb(1, 0) === 'w') F('#4a3424', 9, 0, 1, TS); break;
    case '#': { const top = nb(0, -1) !== '#', bot = nb(0, 1) !== '#'; F('#dcc8a4', 0, 0, TS, TS); F('#cdb790', 0, 4, TS, 1); F('#cdb790', (y % 2) * 5, 0, 1, 4); F('#cdb790', (y % 2) * 5 + 5, 5, 1, 5); if (top) F('#bda680', 0, 0, TS, 1); if (bot) { F('#a8916c', 0, 8, TS, 2); }
      if (x % 3 === 1 && nb(0, 1) !== 'D' && nb(-1, 0) !== 'D' && nb(1, 0) !== 'D') { F('#2a2420', 3, 2, 4, 4); F('#4a3a2a', 2, 2, 1, 4); F('#4a3a2a', 7, 2, 1, 4); F('#8a6a44', 2, 6, 6, 1); if ((TW && (twMap().t || TW.t)) === 'night' && (x + y) % 2) F('#f2c86a', 3, 3, 4, 3); } break; }
    case 'r': { F('#b4553a', 0, 0, TS, TS); for (let i = 0; i < TS; i += 3) F('#c86a48', i + (y % 2), 0, 2, TS); F('#9a4430', 0, 4, TS, 1); F('#9a4430', 0, 9, TS, 1); if (nb(0, -1) !== 'r') { F('#d8805a', 0, 0, TS, 2); F('#7a3424', 0, 2, TS, 1); } if (nb(0, 1) !== 'r') F('#6a2e20', 0, 8, TS, 2); if (nb(-1, 0) !== 'r') F('#8a3a28', 0, 0, 1, TS); if (nb(1, 0) !== 'r') F('#8a3a28', 9, 0, 1, TS); if (seed === 4 && nb(0, -1) !== 'r') { F('#7a6a5a', 6, -4, 3, 6); F('rgba(200,200,200,.35)', 6 + Math.round(Math.sin(tt * 2) * 1), -8 - (Math.floor(tt * 4) % 4), 2, 2); } break; }
    case 'h': F('#d2c09a', 0, 0, TS, TS); F('#c6b48e', 2, 2, 6, 6); if (nb(0, -1) !== 'h') F('#e8d8b6', 0, 0, TS, 2); if (nb(0, 1) !== 'h') F('#a8946e', 0, 8, TS, 2); if (nb(-1, 0) !== 'h') F('#e2d2ae', 0, 0, 2, TS); if (nb(1, 0) !== 'h') F('#b8a47e', 8, 0, 2, TS); if (seed === 2) { F('#a8423a', 3, 3, 4, 3); F('#e2b65c', 3, 4, 4, 1); } if (seed === 6) { F('#a85a3a', 4, 3, 2, 3); F('#4f7a32', 3, 1, 4, 2); } break;
    case 'D': F('#dcc8a4', 0, 0, TS, TS); F('#3a2a1a', 1, 0, 8, TS); F('#5a3a22', 2, 1, 6, TS - 1); F('#6e4a2c', 2, 1, 1, TS - 1); F('#6e4a2c', 5, 1, 1, TS - 1); F('#e2b65c', 6, 5, 1, 1); F('#b8a078', 0, 0, TS, 1); F('#c9b48e', 1, -1, 8, 1); break;
    case 'c': ground(); F('rgba(40,30,20,.18)', 5, 7, 6, 3); F('#ece4d0', 3, -8, 4, 17); F('#ffffff', 3, -8, 1, 17); F('#cfc5ae', 6, -8, 1, 17); F('#d8ceb6', 4, -6, 1, 13); F('#f4ecdd', 2, -10, 6, 2); F('#d8ccb4', 2, -11, 6, 1); F('#c9bfa8', 2, 8, 6, 2); break;
    case 'T': F(P.grass, 0, 0, TS, TS); F('rgba(20,40,10,.3)', 0, 5, TS, 5); F('#5a4430', 4, 2, 2, 8); F('#4a3424', 4, 6, 1, 4); g.fillStyle = '#4f6f38'; g.beginPath(); g.ellipse(X + 5, Y - 2, 8, 7, 0, 0, 7); g.fill(); g.fillStyle = '#6a8c4a'; g.beginPath(); g.ellipse(X + 3, Y - 4, 5, 4, 0, 0, 7); g.fill(); F('#8aac64', 1, -7, 3, 2); F('#3f5a2c', 6, 1, 4, 2); if (seed % 3 === 0) { F('#2a3a1a', 2, -2, 1, 1); F('#2a3a1a', 7, -4, 1, 1); } break;
    case 'Y': F(P.grass, 0, 0, TS, TS); F('rgba(20,40,10,.3)', 3, 7, 6, 3); F('#24391f', 2, -12, 6, 21); F('#2e4a2a', 3, -14, 4, 23); F('#3f6236', 4, -12, 2, 18); F('#4f7444', 4, -13, 1, 4); F('#5a3a22', 4, 8, 2, 2); break;
    case 's': ground(); F('rgba(40,30,20,.2)', 1, 8, 9, 2); F('#7a5232', 1, 3, 8, 6); F('#5a3a22', 1, 8, 8, 1); for (let i = 0; i < 8; i += 2) F(i % 4 ? '#f4ecdd' : (TW && TW.awn || '#a8423a'), 1 + i, -3, 2, 5); F('#3a2a1a', 1, -3, 1, 11); F('#3a2a1a', 8, -3, 1, 11); const goods = [['#d8ccb0', '#c9a14e'], ['#e07a3a', '#a8c060'], ['#c0c0c8', '#e8e0f0']][seed % 3]; F(goods[0], 2, 3, 2, 2); F(goods[1], 5, 3, 2, 2); F(shade(goods[0], .8), 2, 5, 2, 1); break;
    case 'x': ground(); F('rgba(40,30,20,.22)', 2, 8, 9, 2); F('#7a5232', 1, 1, 8, 8); F('#9a6a42', 1, 1, 8, 1); F('#5a3a22', 1, 4, 8, 1); F('#5a3a22', 4, 1, 1, 8); F('#3a2414', 1, 8, 8, 1); break;
    case 'u': ground(); F('rgba(40,30,20,.22)', 2, 8, 8, 2); F('#6e4a2c', 2, 1, 6, 8); F('#8a5e38', 3, 1, 1, 8); F('#3a3a3a', 2, 2, 6, 1); F('#3a3a3a', 2, 6, 6, 1); F('#4a2e1a', 3, 0, 4, 1); break;
    case 'v': ground(); F('rgba(40,30,20,.2)', 3, 8, 6, 2); F('#a85a3a', 3, 2, 4, 7); F('#c46a44', 4, 2, 1, 6); F('#7a3a22', 4, 0, 2, 2); F('#7a3a22', 2, 3, 1, 2); F('#7a3a22', 7, 3, 1, 2); if (seed % 2) { F('#a85a3a', 7, 4, 2, 5); F('#7a3a22', 7, 3, 2, 1); } break;
    case 'o': ground(); F('#a85a3a', 2, 4, 6, 5); F('#c46a44', 2, 4, 6, 1); F('#4f7a32', 1, 0, 8, 4); F('#6a9a42', 2, 0, 3, 2); F(['#e07a7a', '#e8d070', '#b48ae0'][seed % 3], 3, 1, 1, 1); F(['#e07a7a', '#e8d070', '#b48ae0'][(seed + 1) % 3], 6, 2, 1, 1); break;
    case 'q': ground(); F('rgba(40,30,20,.2)', 0, 8, TS, 2); F('#8a6a44', 0, 2, 9, 5); F('#6e5034', 0, 6, 9, 1); F('#3a2a1a', 1, 6, 3, 3); F('#5a4a3a', 2, 7, 1, 1); F('#3a2a1a', 6, 6, 3, 3); F('#e0b06a', 1, 0, 3, 2); F('#a8c060', 5, 0, 3, 2); F('#5a3a22', 9, 4, 1, 1); break;
    case 'a': ground(); F('rgba(40,30,20,.2)', 3, 8, 7, 2); F('#9a9a9a', 1, 5, 8, 4); F('#b8b8b8', 1, 5, 8, 1); F('#e8e0cc', 3, -9, 4, 14); F('#ffffff', 3, -9, 1, 14); F('#e8e0cc', 4, -12, 2, 3); F('#e8e0cc', 2, -6, 1, 4); F('#e8e0cc', 7, -7, 1, 4); break;
    case 'e': ground(); F('rgba(40,30,20,.2)', 1, 8, 9, 2); F('#8a7a62', 0, 2, 10, 7); F('#a89a7e', 0, 2, 10, 2); F('#1a2a3a', 2, 3, 6, 2); F('#3a2a1a', 1, -7, 1, 9); F('#3a2a1a', 8, -7, 1, 9); F('#5a3a22', 0, -8, 10, 2); F('#6e4a2c', 4, -6, 2, 4); break;
    case 'j': ground(); F('#8a3a2a', 0, 1, TS, 8); F('#c9a14e', 0, 2, TS, 1); F('#c9a14e', 0, 7, TS, 1); F('#e0b06a', 1, 3, 2, 2); F('#a8c060', 4, 4, 2, 2); F('#e07a3a', 7, 3, 2, 2); break;
    case 'k': ground(); F('#7a5a3a', 0, 0, TS, 9); for (let i = 0; i < 4; i++) { F('#efe4cf', 1 + i * 2, 2, 1, 3); F('#c9b48e', 1 + i * 2, 5, 1, 1); } F('#e2b65c', 0, 0, TS, 1); F('#5a3a22', 0, 8, TS, 1); break;
    case 'f': ground(); F('rgba(40,30,20,.2)', 0, 8, TS, 2); F('#9a9a9a', 0, 2, TS, 7); F('#b8b8b8', 0, 2, TS, 1); F('#4a88a6', 1, 3, 8, 5); F('#8ac0d6', 2 + Math.floor(tt * 6) % 5, 4, 2, 1); F('#c9c9c9', 4, -4, 2, 7); F('#8ac0d6', 4, -6 + Math.floor(tt * 8) % 3, 1, 2); F('#8ac0d6', 5, -5 + Math.floor(tt * 8 + 1) % 3, 1, 2); break;
    case 'R': { const tier = y % 2; F(tier ? '#c8ba9a' : '#d6c8a8', 0, 0, TS, TS); F('#a89a7a', 0, 0, TS, 1); F('#e4d8bc', 0, 1, TS, 1); F(tier ? '#b8aa8a' : '#c6b898', 0, 6, TS, 4); F('#a89a7a', 0, 9, TS, 1); if (x % 5 === 2) { F('#b4a684', 3, 0, 4, TS); F('#9a8c6c', 3, 0, 4, 1); F('#9a8c6c', 3, 5, 4, 1); } break; }
    case 'i': { const bot = nb(0, 1) !== 'i'; F('#e4d6b8', 0, 0, TS, TS); F('#d8c8a6', 0, 0, TS, 2); if (bot) { F('#8a6a44', 0, 7, TS, 3); F('#a8845a', 0, 7, TS, 1); } if (nb(0, -1) !== 'i') F('#f0e4c8', 0, 0, TS, 1); if (x % 6 === 3 && y === 0) { F('#5a7a9a', 3, 2, 4, 4); F('#8a6a44', 2, 2, 1, 4); F('#8a6a44', 7, 2, 1, 4); } break; }
    case 'b': F('#2a5c7c', 0, 0, TS, TS); F('#5a3a22', 0, 2, TS, 7); F('#7a5232', 0, 2, TS, 1); F('#3a2414', 0, 8, TS, 1); if (nb(-1, 0) !== 'b') { F('#5a3a22', 0, 3, 2, 4); } if (x % 2) { F('#3a2a1a', 4, -14, 1, 16); F('#efe6d2', 0, -12, 9, 9); F('#a8423a', 0, -7, 9, 2); } break;
    case 'F': ground(); { const gr = g.createRadialGradient(X + 5, Y + 4, 1, X + 5, Y + 4, 22 + Math.sin(tt * 9) * 1.5); gr.addColorStop(0, 'rgba(255,190,100,.35)'); gr.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = gr; g.fillRect(X - 20, Y - 20, 50, 50); } F('#4a3020', 1, 7, 8, 2); F('#3a2418', 0, 6, 3, 2); F('#3a2418', 7, 6, 3, 2); F('#f7a24a', 3, 3, 4, 4); F(Math.sin(tt * 14 + x) > 0 ? '#f7d27a' : '#fff1b0', 4, 1, 2, 3); for (let i = 0; i < 3; i++) { const sy = -((tt * 12 + i * 5) % 14); F('rgba(120,110,100,.4)', 4 + Math.round(Math.sin(tt * 2 + i) * 2), sy, 2, 2); } break;
    case 'L': ground(); F('#3a2a1a', 4, -8, 2, 17); F('#5a3a22', 3, 8, 4, 1); F('#3a2a1a', 3, -10, 4, 2); F(Math.sin(tt * 9 + x) > 0 ? '#f7d27a' : '#f0b64a', 4, -12, 2, 2); if ((twMap().t || TW.t) !== 'day') { g.fillStyle = 'rgba(255,200,120,.16)'; g.beginPath(); g.arc(X + 5, Y - 11, 14, 0, 7); g.fill(); } break;
    case 'n': ground(); F('#3a2a1a', 4, -12, 1, 21); const fl = Math.round(Math.sin(tt * 4 + x) * 1); F('#a8423a', 5, -12, 4 + fl, 6); F('#e2b65c', 5, -10, 4 + fl, 1); break;
    case 'O': ground(); F('rgba(30,30,30,.25)', 1, 7, 9, 3); F('#7a7468', 1, 2, 8, 6); F('#948e80', 2, 2, 5, 2); F('#5e584c', 1, 7, 8, 1); F('#6a6458', 6, 4, 2, 3); break;
    case 'A': ground(); F('rgba(40,30,20,.22)', 1, 8, 10, 2); F('#8a7a6a', 0, 1, TS, 8); F('#b8a88e', -1, 0, 12, 2); F('#6a5a4a', 2, 4, 6, 1); F('#6a5a4a', 2, 6, 4, 1); F('#f7d27a', 4, -2, 2, 2); break;
    case 'W': ground(); F('rgba(40,30,20,.2)', 0, 7, TS, 2); F('#6a4a2a', 0, 5, TS, 2); F('#8a5a32', 1, 3, 8, 2); F('#5a3a22', 2, 7, 7, 1); F('#a87a4a', 0, 5, 1, 2); F('#a87a4a', 9, 3, 1, 2); break;
    default: ground(); shadowS();
  }
}

function twMap() { return TW.maps[TW.cur]; }
function twTile(x, y) { const m = twMap(); if (y < 0 || y >= m.rows.length || x < 0 || x >= m.rows[0].length) return '#'; return m.rows[y][x] || '.'; }
function twSolid(x, y, self) { if (SOLID.has(twTile(x, y))) return true; const m = twMap(); return m.people.some((p) => p !== self && !p.gone && p.x === x && p.y === y) || (self !== TW.me && TW.me.x === x && TW.me.y === y); }
function X0(v) { return v; }
function twTick() {
  const now = performance.now(), dt = Math.min(.05, (now - (twLast || now)) / 1000); twLast = now; const me = TW.me, m = twMap();
  // 주인공 이동
  if (me.moving) { me.t += dt * 5.2; if (me.t >= 1) { me.t = 1; me.moving = false; me.x = me.tx; me.y = me.ty; if (sndOn && AC) { const tl = twTile(me.x, me.y); tone(tl === 'p' ? 180 : tl === 'g' || tl === ':' ? 120 : 150, .04, 'triangle', .012); } twArrive(); } }
  if (!TW) return;
  if (!me.moving && !TW.busy) {
    let d = TW.hold; if (d < 0 && TW.path && TW.path.length) { const [nx, ny] = TW.path.shift(); d = nx > me.x ? 2 : nx < me.x ? 1 : ny > me.y ? 0 : 3; if (!TW.path.length) TW.path = null; }
    if (d >= 0) { me.dir = d; const [dx, dy] = [[0, 1], [-1, 0], [1, 0], [0, -1]][d], nx = me.x + dx, ny = me.y + dy; const blocker = m.people.find((p) => !p.gone && p.x === nx && p.y === ny); if (!twSolid(nx, ny, me)) { me.tx = nx; me.ty = ny; me.t = 0; me.moving = true; } else if (blocker && blocker.wander && !SOLID.has(twTile(me.x, me.y))) { blocker.x = me.x; blocker.y = me.y; me.tx = nx; me.ty = ny; me.t = 0; me.moving = true; } else if (TW.path) { TW.path = null; } }
    else if (TW.goTalk) { const p = TW.goTalk; TW.goTalk = null; if (Math.abs(p.x - me.x) + Math.abs(p.y - me.y) <= 1) twTalk(p); }
  }
  // 사람들 어슬렁
  for (const p of m.people) { if (!p.wander || p.gone || TW.busy) continue; p.wt = (p.wt || Math.random() * 3) - dt; if (p.wt < 0) { p.wt = 2 + Math.random() * 3; const d = Math.floor(Math.random() * 4), [dx, dy] = [[0, 1], [-1, 0], [1, 0], [0, -1]][d], nx = p.x + dx, ny = p.y + dy; if (Math.abs(nx - p.hx) <= 2 && Math.abs(ny - p.hy) <= 2 && !twSolid(nx, ny, p) && !(twMap().doors || []).some((q) => q.x === nx && q.y === ny)) { p.x = nx; p.y = ny; } p.dir = dx > 0 ? 1 : dx < 0 ? -1 : p.dir; } }
  const mx = me.moving ? lerp2(me.x, me.tx, me.t) : me.x, my = me.moving ? lerp2(me.y, me.ty, me.t) : me.y; me.px = mx; me.py = my;
  const MW = m.rows[0].length * TS, MH = m.rows.length * TS;
  TW.cx = MW <= 160 ? (MW - 160) / 2 : Math.max(0, Math.min(MW - 160, mx * TS + 5 - 80)); TW.cy = MH <= VH ? (MH - VH) / 2 : Math.max(0, Math.min(MH - VH, my * TS + 5 - VH / 2 - 5));
  const near = twNear(); if (near !== TW.near) { TW.near = near; twUI(); }
}
const lerp2 = (a, b, t) => a + (b - a) * t;
function twNear() { const me = TW.me, m = twMap(); if (me.moving) return null; const [dx, dy] = [[0, 1], [-1, 0], [1, 0], [0, -1]][me.dir]; const f = m.people.find((p) => !p.gone && p.x === me.x + dx && p.y === me.y + dy); if (f) return f; return m.people.find((p) => !p.gone && Math.abs(p.x - me.x) + Math.abs(p.y - me.y) === 1) || (m.things || []).find((q) => Math.abs(q.x - me.x) + Math.abs(q.y - me.y) <= 1) || null; }
async function twArrive() {
  const me = TW.me, m = twMap();
  const door = (m.doors || []).find((d) => d.x === me.x && d.y === me.y);
  if (door) {
    if (door.exit) { if (TW.ok()) { const r = TW.res; TW = null; r(); return; } TW.busy = true; await show('n', door.wait || '아직 만나야 할 사람이 있어요. 머리 위에 느낌표가 뜬 사람을 찾아보세요.'); TW.busy = false; me.dir = (me.dir + 0) % 4; twStepBack(door); twUI(); return; }
    if (door.to) { if (window.PaulSFX) PaulSFX.play('door', .45); TW.busy = true; TW.cur = door.to; const t2 = twMap(); me.x = me.tx = door.tx; me.y = me.ty = door.ty; me.dir = door.tdir !== undefined ? door.tdir : 0; TW.path = null; setScene({ bg: t2.bg || 'city', t: t2.t || TW.t, place: t2.place, fx: t2.fx || null, cast: [] }); if (t2.enter && !t2.entered) { t2.entered = 1; for (const l of t2.enter) await runStep(l); } TW.busy = false; twUI(); return; }
  }
  const trg = (m.triggers || []).find((q) => !q.fired && me.x >= q.x && me.x < q.x + (q.w || 1) && me.y >= q.y && me.y < q.y + (q.h || 1) && (!q.after || q.after.every((id) => twDone(id))));
  if (trg) { trg.fired = true; TW.busy = true; TW.hold = -1; TW.path = null; for (const l of trg.lines) await runStep(l); if (TW) { TW.busy = false; twUI(); } }
}
function twStepBack(door) { const me = TW.me; const back = door.back || [0, -1]; if (!twSolid(me.x + back[0], me.y + back[1], me)) { me.x += back[0]; me.y += back[1]; me.tx = me.x; me.ty = me.y; } }
function twDone(id) { for (const m of Object.values(TW.maps)) { const p = m.people.find((q) => q.id === id || q.key === id); if (p) return !!p.done; } return false; }
async function twTalk(p) { meet(p.id);
  if (!TW || TW.busy) return; TW.busy = true; TW.hold = -1; TW.path = null;
  if (p.x !== undefined && !p.obj) { const me = TW.me; p.face = me.x < p.x ? -1 : 1; }
  const lines = p.done && p.again ? p.again : p.lines;
  for (const l of lines) await runStep(l);
  p.done = true; if (p.leave) p.gone = true;
  if (TW) { TW.busy = false; twUI(); if (TW.ok() && !TW.okSaid) { TW.okSaid = true; if (TW.doneLine) { TW.busy = true; await show('n', TW.doneLine); TW.busy = false; twUI(); } } }
}
function twDraw(tt) {
  const m = twMap(), P = TPAL[m.t || TW.t] || TPAL.day, R = m.rows;
  px('#1a1410', 0, 0, 160, VH);
  g.save(); g.translate(-Math.round(TW.cx), -Math.round(TW.cy));
  const x0 = Math.max(0, Math.floor(TW.cx / TS) - 1), y0 = Math.max(0, Math.floor(TW.cy / TS) - 1), x1 = Math.min(R[0].length, x0 + 19), y1 = Math.min(R.length, y0 + 16);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = R[y][x]; if (!OVER.has(c)) twDrawTile(c, x, y, tt, P); else twDrawTile(c === 'T' || c === 'Y' ? 'g' : c === 'b' ? 'w' : '.', x, y, tt, P); }
  // 위로 솟은 것과 사람: 아래 줄부터
  if (TW.mark && TW.path) { const k = (performance.now() - TW.mark.t) / 1000, a = Math.max(0, .9 - k * .25); if (a > 0) { g.strokeStyle = `rgba(255,226,168,${a})`; g.lineWidth = 1; const r = 2 + (Math.floor(k * 4) % 2); g.strokeRect(TW.mark.x * TS + 5 - r - .5, TW.mark.y * TS + 5 - r - .5, r * 2 + 1, r * 2 + 1); } } else if (!TW.path) TW.mark = null;
  const ents = m.people.filter((p) => !p.gone).map((p) => ({ y: p.y, p })); ents.push({ y: TW.me.py, me: 1 });
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) { const c = R[y][x]; if (OVER.has(c)) twDrawTile(c, x, y, tt, P); }
    for (const e of ents) { if (Math.round(e.y) !== y) continue;
      if (e.me) { const me = TW.me; const dir = me.dir === 1 ? -1 : me.dir === 2 ? 1 : (TW.lastH || 1); if (me.dir === 1 || me.dir === 2) TW.lastH = dir; person(me.px * TS + 5, me.py * TS + 10, specOf('me'), me.dir === 3 ? 'back' : 'stand', dir, 0, me.moving ? Math.floor(performance.now() / 120) % 4 : -1); continue; }
      const p = e.p; if (p.obj) continue; person(p.x * TS + 5, p.y * TS + 10, specOf(p.id), p.pose || 'stand', p.face || p.dir || -1, speaking === p.id && !RM ? Math.floor(tt * 4) % 2 : 0);
      if (!p.done && p.need !== false) { const by = p.y * TS - 22 + Math.round(Math.sin(tt * 4 + p.x) * 1.5); px('#1f2a30', p.x * TS + 2, by - 1, 7, 9); px('#ffe2a8', p.x * TS + 3, by, 5, 7); px('#1f2a30', p.x * TS + 5, by + 1, 1, 3); px('#1f2a30', p.x * TS + 5, by + 5, 1, 1); }
    }
  }
  if (!m.birds) { m.birds = []; const H2 = R.length, W2 = R[0].length; for (let i = 0; i < 40 && m.bg !== 'room' && m.birds.length < (m.t === 'night' || TW.t === 'night' ? 0 : 5); i++) { const bx = Math.floor(rnd2(i, 31) * W2), by = Math.floor(rnd2(i, 32) * H2); if ('.=:dg'.includes(R[by][bx])) m.birds.push({ x: bx * TS + 5, y: by * TS + 7, fly: 0, ph: i }); } }
  for (const b of m.birds) { const d = Math.hypot(b.x - (TW.me.px * TS + 5), b.y - (TW.me.py * TS + 8)); if (d < 16 && !b.fly) b.fly = 1; if (b.fly) { b.fly += .02; b.x += 1.6; b.y -= 1.1; if (b.y < TW.cy - 20) { b.fly = 0; b.x = b.x - 60 + rnd2(b.ph, tt | 0) * 40; b.y = TW.cy + 30 + rnd2(b.ph, 9) * 50; } const w = Math.floor(tt * 12) % 2; px('#7a7a84', b.x - 2, b.y - w, 2, 1); px('#7a7a84', b.x + 1, b.y - w, 2, 1); px('#5a5a64', b.x, b.y, 1, 1); } else { const pk = Math.sin(tt * 3 + b.ph * 2) > .6 ? 1 : 0; px('rgba(0,0,0,.2)', b.x - 1, b.y + 2, 4, 1); px('#8a8a94', b.x - 1, b.y - 1 + pk, 3, 2); px('#6a6a74', b.x + (b.ph % 2 ? 1 : -1), b.y - 2 + pk * 2, 1, 1); px('#c9a14e', b.x + (b.ph % 2 ? 2 : -2), b.y - 1 + pk * 2, 1, 1); } }
  for (const q of (m.things || [])) { if (!q.done && q.need !== false) { const by = q.y * TS - 10 + Math.round(Math.sin(tt * 4 + q.x) * 1.5); px('#1f2a30', q.x * TS + 2, by - 1, 7, 9); px('#ffe2a8', q.x * TS + 3, by, 5, 7); px('#1f2a30', q.x * TS + 5, by + 1, 1, 3); px('#1f2a30', q.x * TS + 5, by + 5, 1, 1); } }
  for (const d of (m.doors || [])) if (d.exit && TW.ok()) { const b = Math.round(Math.sin(tt * 5) * 2); px('#1f2a30', d.x * TS + 1, d.y * TS - 12 + b, 9, 9); px('#e2b65c', d.x * TS + 2, d.y * TS - 11 + b, 7, 7); px('#1f2a30', d.x * TS + 5, d.y * TS - 10 + b, 1, 5); px('#1f2a30', d.x * TS + 3, d.y * TS - 8 + b, 5, 1); }
  if (TW.path && TW.path.length) { const [tx, ty] = TW.path[TW.path.length - 1]; g.strokeStyle = 'rgba(255,226,168,.7)'; g.strokeRect(tx * TS + .5, ty * TS + .5, TS - 1, TS - 1); }
  g.restore();
  if ((m.t || TW.t) === 'night') { const gr = g.createRadialGradient(80, VH / 2, 20, 80, VH / 2, 120); gr.addColorStop(0, 'rgba(10,20,50,0)'); gr.addColorStop(1, 'rgba(10,20,50,.5)'); g.fillStyle = gr; g.fillRect(0, 0, 160, VH); }
}
function twUI() {
  if (!TW || TW.busy) return;
  speaking = null; $('por').style.display = 'none'; who.className = 'narr'; who.textContent = twMap().place || TW.title || '둘러보기';
  const left = Object.values(TW.maps).flatMap((m) => m.people.concat(m.things || [])).filter((p) => !p.done && p.need !== false).length;
  txt.className = ''; txt.textContent = TW.ok() ? (TW.doneHint || '이제 깜빡이는 화살표가 있는 곳으로 가세요.') : `${TW.hint || '느낌표가 뜬 사람을 찾아 말을 걸어 보세요.'} (남은 ${left})`;
  hint.textContent = '방향 버튼으로 걷거나, 화면을 눌러 그곳으로 가요';
  chs.innerHTML = '';
  const wrap = el('div', ''); wrap.style.cssText = 'display:flex;gap:10px;align-items:center;justify-content:space-between';
  const pad = el('div', ''); pad.style.cssText = 'display:grid;grid-template-columns:repeat(3,54px);grid-template-rows:repeat(3,48px);gap:4px;touch-action:none';
  const mk = (lab, d, col, row) => { const b = el('button', 'ch', lab); b.style.cssText = `grid-column:${col};grid-row:${row};min-height:0;padding:0;text-align:center;font-size:18px`; b.setAttribute('aria-label', ['아래', '왼쪽', '오른쪽', '위'][d] + '로 걷기'); const on = (e) => { e.preventDefault(); if (TW) { TW.hold = d; TW.path = null; } }, off = () => { if (TW) TW.hold = -1; }; b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); return b; };
  pad.append(mk('▲', 3, 2, 1), mk('◀', 1, 1, 2), mk('▶', 2, 3, 2), mk('▼', 0, 2, 3));
  const n = TW.near, nm = n ? (n.obj ? n.n : nameOf(n.id)) : '';
  const tgt = twNextTarget(); const talkFirst = n && (!n.done || !tgt);
  const go = () => { if (!TW || TW.busy) return; const t2 = twNextTarget(); if (!t2) return; if (t2.exit) { const pth = twBFS(t2.x, t2.y, false); if (pth) { TW.path = pth; TW.goTalk = null; TW.mark = { x: t2.x, y: t2.y, t: performance.now() }; } } else { const pth = twBFS(t2.x, t2.y, true); if (pth && pth.length) { TW.path = pth; TW.goTalk = t2; TW.mark = { x: t2.x, y: t2.y, t: performance.now() }; } else if (pth) twTalk(t2); } };
  const a = el('button', 'btn', talkFirst ? `말 걸기\n${nm}` : tgt ? (tgt.exit ? '출구로\n가기 ▶' : '다음 사람에게\n가기 ▶') : '말 걸기'); a.style.cssText = 'flex:1;min-height:108px;white-space:pre-line;font-size:16px;line-height:1.3'; if (!talkFirst && !tgt) { a.disabled = true; a.style.opacity = '.45'; }
  if (!talkFirst && tgt) a.classList.add('ghost');
  a.onclick = () => { if (!TW || TW.busy) return; if (talkFirst && TW.near) { twTalk(TW.near); return; } go(); };
  const col = el('div', ''); col.style.cssText = 'flex:1;display:flex;flex-direction:column;gap:6px'; col.appendChild(a);
  if (n && !talkFirst) { const b2 = el('button', 'ch', `${nm}에게 다시 말 걸기`); b2.style.cssText = 'min-height:40px;font-size:13.5px;text-align:center'; b2.onclick = () => { if (TW && TW.near) twTalk(TW.near); }; col.appendChild(b2); a.style.minHeight = '62px'; }
  wrap.append(pad, col); chs.appendChild(wrap);
}
/* 가장 가까운 '아직 못 만난 사람' (없으면 이 지도에서 나가는 문/출구) */
function twNextTarget() {
  if (!TW) return null; const m = twMap(), me = TW.me; const cand = m.people.concat(m.things || []).filter((p) => !p.gone && !p.done && p.need !== false);
  let best = null, bd = 1e9; for (const p of cand) { const pth = twBFS(p.x, p.y, true); if (pth && pth.length < bd) { bd = pth.length; best = p; } }
  if (best) return best;
  const others = Object.entries(TW.maps).some(([k, mm]) => k !== TW.cur && mm.people.concat(mm.things || []).some((p) => !p.done && p.need !== false));
  const doors = (m.doors || []).filter((d) => TW.ok() ? d.exit || (d.to && TW.cur !== Object.keys(TW.maps)[0]) : d.to && others);
  let bdoor = null; bd = 1e9; for (const d of doors) { const pth = twBFS(d.x, d.y, false); if (pth && pth.length < bd) { bd = pth.length; bdoor = d; } }
  return bdoor ? { x: bdoor.x, y: bdoor.y, exit: true } : null;
}
function twBFS(tx, ty, adj, avoid = true) {
  const me = TW.me, m = twMap(), H = m.rows.length, Wd = m.rows[0].length, key = (x, y) => y * Wd + x, prev = new Map([[key(me.x, me.y), null]]), q = [[me.x, me.y]];
  while (q.length) { const [x, y] = q.shift(); if (adj ? Math.abs(x - tx) + Math.abs(y - ty) === 1 : x === tx && y === ty) { const path = []; let k = key(x, y); while (prev.get(k) !== null) { path.unshift([k % Wd, Math.floor(k / Wd)]); k = prev.get(k); } return path; }
    for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= Wd || ny >= H) continue; const k = key(nx, ny); if (prev.has(k) || SOLID.has(m.rows[ny][nx]) || (avoid && m.people.some((p) => !p.gone && !p.wander && p.x === nx && p.y === ny))) continue; prev.set(k, key(x, y)); q.push([nx, ny]); } if (prev.size > 4000) break; }
  return avoid ? twBFS(tx, ty, adj, false) : null;
}
function twTap(e) {
  if (!TW || TW.busy) return; const r = sc.getBoundingClientRect(), lx = (e.clientX - r.left) / r.width * 160 + TW.cx, ly = (e.clientY - r.top) / r.height * VH + TW.cy;
  const tx = Math.floor(lx / TS), ty = Math.floor(ly / TS), m = twMap();
  const p = m.people.find((q) => !q.gone && ((q.x === tx && (q.y === ty || q.y === ty + 1)))) || (m.things || []).find((q) => q.x === tx && q.y === ty);
  if (p) { const me = TW.me; if (Math.abs(p.x - me.x) + Math.abs(p.y - me.y) === 1) { me.dir = p.x > me.x ? 2 : p.x < me.x ? 1 : p.y > me.y ? 0 : 3; twTalk(p); return; } const path = twBFS(p.x, p.y, true); if (path) { TW.path = path; TW.goTalk = p; } return; }
  const path = twBFS(tx, ty, false); if (path) { TW.path = path; TW.goTalk = null; TW.mark = { x: tx, y: ty, t: performance.now() }; }
}
function townStep(st) {
  const T = st.town, prev = cur;
  return new Promise((res0) => {
    const res = () => { setView(false); if (T.keep) return res0(); cur = prev; $('place').textContent = cur.place || ''; res0(); };
    const maps = {}; for (const [k, m] of Object.entries(T.maps)) maps[k] = Object.assign({}, m, { people: (m.people || []).map((p) => Object.assign({ hx: p.x, hy: p.y }, p)), things: (m.things || []).map((q) => Object.assign({ obj: true }, q)), doors: m.doors || [], triggers: (m.triggers || []).map((q) => Object.assign({}, q)) });
    const s0 = T.start; TW = { maps, cur: s0.map, t: T.t || 'day', me: { x: s0.x, y: s0.y, tx: s0.x, ty: s0.y, t: 1, moving: false, dir: s0.dir || 0, px: s0.x, py: s0.y }, hold: -1, path: null, busy: false, near: null, res, title: T.title, hint: T.hint, doneHint: T.doneHint, doneLine: T.doneLine, awn: T.awn, cx: 0, cy: 0 };
    TW.ok = () => Object.values(TW.maps).every((m) => m.people.concat(m.things).filter((p) => p.need !== false).every((p) => p.done));
    const m0 = maps[s0.map]; setScene({ bg: m0.bg || 'city', t: m0.t || TW.t, place: m0.place, fx: m0.fx || null, cast: [] }); setView(true);
    twLast = 0; twUI();
    (async () => { if (m0.enter && !m0.entered) { m0.entered = 1; TW.busy = true; for (const l of m0.enter) await runStep(l); TW.busy = false; twUI(); } })();
  });
}
document.addEventListener('keydown', (e) => { if (!TW || TW.busy) return; const d = { ArrowDown: 0, ArrowLeft: 1, ArrowRight: 2, ArrowUp: 3 }[e.key]; if (d !== undefined) { TW.hold = d; TW.path = null; e.preventDefault(); } if ((e.key === 'Enter' || e.key === ' ') && TW.near) { e.preventDefault(); twTalk(TW.near); } });
document.addEventListener('keyup', (e) => { if (TW && ['ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowUp'].includes(e.key)) TW.hold = -1; });

/* ---------- 진행 ---------- */
/* 짧게 보기(기본): story/short.js — 덜 중요한 대사를 줄인 사본으로 진행 (원래 글은 chapters.js 그대로) */
const SHORT_DEF = '1'; /* 짧게 보기가 기본 (더 보기에서 전체 대사로 바꿀 수 있음) */
const SHORT = (() => { try { return (localStorage.getItem('paul-short') || SHORT_DEF) === '1'; } catch (e) { return false; } })() && !!window.PaulShort;
const CSH = SHORT ? PaulShort.shorten(C, ID) : C;
const SEQ = CSH.seq; if (SHORT) Object.assign(GOALS, goalsOf(SEQ)); /* 짧게 보기에선 줄인 하루 탐색 기준으로 금 배지 */
if (SHORT) document.body.classList.add('short');
/* ⏩ 다음 선택·놀이까지 건너뛰기 */
let SKIP = false;
if (SHORT) { const sk = document.createElement('button'); sk.type = 'button'; sk.id = 'skipBtn'; sk.className = 'skipb'; sk.textContent = '⏩ 건너뛰기'; sk.setAttribute('aria-label', '다음 선택이나 놀이까지 대사 건너뛰기');
  sk.onclick = (e) => { e.stopPropagation(); SKIP = true; if (typing) { typing.rest = []; finish(); guardT = 0; advance(); } };
  $('dlg').appendChild(sk); }
function choiceVal(key) { if (key.includes(':')) { const [ep, k] = key.split(':'); const o = ep === ID ? S : get('paul-story-' + ep, {}); return ((o && o.ch) || {})[k]; } if (key === 'origin') { const M2 = get(MK, {}); return M2.me && M2.me.o; } if (key.includes('.')) { const [, k] = key.split('.'); const M2 = get(MK, {}); return (M2.choices || {})[k]; } return S.ch[key]; }
async function runStep(st) {
  if (st && st.nop) return;
  if (Array.isArray(st) && SKIP) { lastLine = fill(st[1]); return; }
  if (st && !Array.isArray(st) && !((st.bg || st.cast) && !st.play) && !st.add && !st.pose && !st.drop && !st.quake && st.fx === undefined) SKIP = false;
  if (Array.isArray(st)) { for (const part of pages(fill(st[1]))) await show(st[0], part); lastLine = fill(st[1]); return; }
  if ((st.bg || st.cast) && !st.play) { setScene(st); return; }
  if (st.fx !== undefined && Object.keys(st).length === 1) { cur.fx = st.fx; return; }
  if (st.add || st.pose || st.drop || st.quake) {
    if (st.drop) cur.cast = cur.cast.filter((c) => !st.drop.includes(c.id));
    if (st.add) for (const c of st.add) meet(c[0]);
    if (st.add) cur.cast = cur.cast.filter((a) => !st.add.some((c) => c[0] === a.id)); /* 이미 있는 사람을 또 넣어 두 명으로 보이던 것 */
    if (st.add) for (const c of st.add) cur.cast.push({ id: c[0], x: c[1], tx: c[1], x0: c[1] < 96 ? -10 : W + 10, t0: performance.now(), dur: 900, pose: c[2] || 'stand', dir: c[3] || 1 });
    if (st.pose) for (const [id, p, d] of st.pose) { const c = cur.cast.find((x) => x.id === id); if (c) { c.pose = p; if (d) c.dir = d; } }
    if (st.quake) { shake = 1.6; if (window.PaulSFX && PaulSFX.on()) PaulSFX.play('quake', .7); else tone(70, .6, 'sawtooth', .06); }
    return;
  }
  if (st.verse) { await verseCard(st.verse); return; }
  if (st.verseQuiet) { const k = st.verseQuiet; heardSave(k); S.heard = S.heard || {}; S.heard[k] = 1; save(); const w = C.words[k]; if (w) { const t = document.createElement('div'); t.className = 'vq'; t.setAttribute('role', 'status'); t.textContent = '✦ 말씀 카드를 수첩에 담았어요 · “' + w[0] + '”'; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); } return; }
  if (st.choice) { const i = await choose(st.q, st.o); S.ch[st.choice] = i; const M2 = get(MK, {}); M2.choices = M2.choices || {}; M2.choices[st.choice] = i; put(MK, M2); save(); for (const l of (st.o[i][1] || [])) await runStep(l); return; }
  if (st.if) { const hit = condOk(st.if); for (const l of (hit ? st.then : st.else) || []) await runStep(l); return; }
  if (st.set) { Object.assign(S.ch, st.set); save(); return; }
  if (st.recall) { await recallStep(st.recall); return; }
  if (st.armor) { await armorStep(st.armor); return; }
  if (st.armorAll) { await armorAllStep(); return; }
  if (st.inc) { S.ch[st.inc] = (+S.ch[st.inc] || 0) + 1; save(); return; }
  if (st.day) { await dayStep(st); return; }
  if (st.talk) { await talkStep(st); return; }
  if (st.walk) { await walkStep(st); return; }
  if (st.town) { await townStep(st); return; }
  if (st.play) { window.__lastMiss = null; const good = await play(st); if (st.setKey) { S.ch[st.setKey] = (window.__lastMiss != null && window.__lastMiss <= (st.fastMax != null ? st.fastMax : 1)) ? 'fast' : 'slow'; save(); } for (const l of ((good ? st.win : st.lose) || [])) await runStep(l); return; }
}


const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/* ---------- 영상 장면(프롤로그): 카메라 이동·인물 걸어 들어오기·소품·자동 낭독 ---------- */
let CAM = null;
function camPan() { if (!CAM) return 0; const k = Math.min(1, Math.max(0, (performance.now() - CAM.t0) / CAM.dur)), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; return Math.max(-16, Math.min(16, CAM.a + (CAM.b - CAM.a) * e)); }
function drawProps(tt) {
  for (const pr of cur.props) { const [k, x, y = 96] = pr;
    if (k === 'cloaks') { px('#6a4a6a', x - 6, y - 3, 12, 3); px('#8a7a5a', x - 5, y - 5, 10, 2); px('#4a6a7a', x - 3, y - 7, 8, 2); }
    else if (k === 'tent') { px('#3a2a1a', x - 12, y - 30, 1, 30); px('#3a2a1a', x + 12, y - 30, 1, 30); px('#3a2a1a', x - 12, y - 30, 25, 1); px('#2a2420', x - 10, y - 29, 21, 16); for (let i = 0; i < 5; i++) px('#3a3430', x - 10, y - 27 + i * 3, 21, 1); }
    else if (k === 'scrolls') { px('#7a5a3a', x - 8, y - 8, 16, 8); for (let i = 0; i < 5; i++) px('#efe4cf', x - 7 + i * 3, y - 11, 2, 3); px('#e2b65c', x - 8, y - 8, 16, 1); }
    else if (k === 'letter') { px('#efe4cf', x - 2, y - 15, 4, 6); px('#a8423a', x - 1, y - 12, 2, 2); }
    else if (k === 'stones' && !RM) { const tx = pr[3]; for (let i = 0; i < 5; i++) { const ph = ((tt * .9 + i * .23) % 1), sx = x + (i % 3) * 6, ex = tx + (i % 2) * 3; const xx = sx + (ex - sx) * ph, yy = y - 18 - Math.sin(ph * Math.PI) * 22 + ph * 10; px('#2a2420', xx - 1, yy - 1, 5, 5); px('#a8a898', xx, yy, 3, 3); px('#d8d8c8', xx, yy, 1, 1); } }
    else if (k === 'beam') { const a = .22 + Math.sin(tt * 2) * .06; const gl = g.createLinearGradient(0, 0, 0, y); gl.addColorStop(0, `rgba(255,244,200,${a + .2})`); gl.addColorStop(1, 'rgba(255,244,200,0)'); g.fillStyle = gl; g.beginPath(); g.moveTo(x - 6, 0); g.lineTo(x + 6, 0); g.lineTo(x + 14, y); g.lineTo(x - 14, y); g.fill(); }
    else if (k === 'lamp') { px('#7a5a3a', x - 2, y - 3, 5, 3); px('#f7a24a', x, y - 6, 2, 3); const gl = g.createRadialGradient(x, y - 5, 1, x, y - 5, 26); gl.addColorStop(0, 'rgba(255,210,140,.35)'); gl.addColorStop(1, 'rgba(255,210,140,0)'); g.fillStyle = gl; g.fillRect(x - 26, y - 31, 52, 52); }
  } }
async function cine(shots, opts = {}) {
  const sw = $('sw'); sw.classList.add('cine'); let skipAll = false, skipOne = null, au = null;
  chs.innerHTML = ''; const sk = document.createElement('button'); sk.className = 'ch cine-skip'; sk.textContent = '영상 건너뛰기'; sk.onclick = (e) => { e.stopPropagation(); skipAll = true; if (skipOne) skipOne(); }; chs.appendChild(sk);
  const vol = () => { try { const v = parseFloat(localStorage.getItem('paul-vol-s')); return isNaN(v) ? 1 : Math.max(0, Math.min(1, v)); } catch (e) { return 1; } };
  if (window.PaulMusic) try { PaulMusic.volume(.08); } catch (e) {}
  for (const sh of shots) { if (skipAll) break;
    setScene(sh); cur.props = sh.props || null; const now = performance.now();
    (sh.cast || []).forEach((c, i) => { const cc = cur.cast[i]; if (!cc) return; if (c[4] != null) { cc.x0 = c[4]; cc.t0 = now + (c[6] || 0); cc.dur = c[5] || 2200; } else { cc.x0 = undefined; } });
    CAM = sh.pan ? { a: sh.pan[0], b: sh.pan[1], t0: now, dur: sh.panDur || 9000 } : null;
    if (sh.shake) shake = sh.shake;
    speaking = null; who.className = 'narr'; who.textContent = ''; $('por').style.display = 'none'; txt.className = 'cine-txt'; txt.textContent = ''; hint.textContent = '';
    /* 긴 자막은 3줄씩 나눠 목소리(또는 시간) 진행에 맞춰 넘긴다 */
    const cp = pagesOf(String(sh.text)); txt.textContent = cp[0]; const cEnd = []; { let a = 0; const tot = cp.reduce((n, x) => n + x.length, 0); cp.forEach((x) => { a += x.length; cEnd.push(a / tot); }); }
    const cT0 = performance.now(), cDur = (sh.min || 3500) + sh.text.length * 60; let cI = 0;
    const cTick = cp.length > 1 ? setInterval(() => { const f = (au && au.duration && au.currentTime > 0) ? au.currentTime / au.duration : (performance.now() - cT0) / cDur; let k = 0; while (k < cp.length - 1 && f > cEnd[k]) k++; if (k !== cI) { cI = k; txt.textContent = cp[k]; } }, 120) : 0;
    await new Promise((res) => { let doneA = false, tmr = 0; const fin = () => { if (doneA) return; doneA = true; clearTimeout(tmr); clearInterval(cTick); if (au) { try { au.pause(); } catch (e) {} au = null; } skipOne = null; res(); };
      skipOne = fin; const minT = sh.min || 3500;
      if (sh.voice && sndOn) { au = new Audio('../voice/' + sh.voice + '.mp3'); au.volume = vol(); au.onended = () => { tmr = setTimeout(fin, 900); }; au.onerror = () => { tmr = setTimeout(fin, minT + sh.text.length * 60); }; const pr = au.play(); if (pr && pr.catch) pr.catch(() => { tmr = setTimeout(fin, minT + sh.text.length * 60); }); }
      else tmr = setTimeout(fin, minT + sh.text.length * 60);
      const tap = (e) => { if (e.target.closest && e.target.closest('.cine-skip')) return; document.removeEventListener('pointerdown', tap); fin(); }; setTimeout(() => document.addEventListener('pointerdown', tap), 400); });
  }
  if (!skipAll && opts.title) { cur.fx = 'light'; const t = el('div', 'cine-title', opts.title); sw.appendChild(t); await sleep(2600); t.classList.add('out'); await sleep(700); t.remove(); }
  CAM = null; cur.props = null; sw.classList.remove('cine'); chs.innerHTML = ''; txt.className = ''; txt.textContent = '';
  if (window.PaulMusic) try { PaulMusic.volume(window.__musicVol || .22); } catch (e) {}
}
/* ---------- 하루 미션: 정해진 행동 횟수 안에 누구를 찾아갈지 고른다 ---------- */
const faceImg = (id, cls) => { const im = el('img', cls || 'tk-face'); im.alt = ''; im.src = '../faces/' + id + '.png'; im.onerror = () => { im.style.visibility = 'hidden'; }; return im; };
/* ---------- 엔딩: 길 위에서 마음을 연 얼굴들 ---------- */
async function recallStep(R) {
  const got = R.items.filter((it) => condOk(it.c)), n = got.length; S.ch[R.key || 'tally'] = n; save();
  const tier = R.tiers.find((t) => n >= t[0]) || R.tiers[R.tiers.length - 1];
  await overlay((box, close) => { box.classList.add('day', 'recall');
    box.appendChild(el('div', 'kick', R.title)); box.appendChild(el('h2', '', tier[1])); box.appendChild(el('p', 'mut', tier[2].replace('{n}', n)));
    const L = el('div', 'rc-list');
    got.forEach((it, i) => { const r = el('div', 'rc-it'); r.style.animationDelay = (i * .18) + 's'; r.appendChild(faceImg(it.who, 'day-face')); const tx = el('span', 'day-tx'); tx.append(el('b', '', nameOf(it.who) + (it.where ? ' · ' + it.where : '')), el('small', '', it.text)); r.appendChild(tx); L.appendChild(r); });
    const miss = R.items.length - n; if (miss) { const r = el('div', 'rc-it rc-miss'); r.appendChild(el('span', 'rc-q', '?')); const tx = el('span', 'day-tx'); tx.append(el('b', '', `아직 만나지 못한 얼굴 ${miss}`), el('small', '', '다른 말씀을 건네면 다른 사람의 마음이 열려요. 장을 다시 걸어 보세요.')); r.appendChild(tx); L.appendChild(r); }
    box.appendChild(L); const b = el('button', 'btn', '계속'); b.onclick = () => close(); box.appendChild(b); setTimeout(() => b.focus(), 50); sfx.card(); });
}
/* ---------- 하느님의 무기: 군인에게서 받는 조각 (armor.js) ---------- */
const armCh = (ep) => (ep === ID ? S.ch : ((get('paul-story-' + ep, {}) || {}).ch)) || {};
async function armorStep(id) {
  if (!window.PaulArmor) return; const A = PaulArmor.LIST.find((x) => x.id === id); if (!A) return; S.ch['arm_' + id + '_m'] = 1; save();
  const st = PaulArmor.state(id, armCh), got = PaulArmor.LIST.filter((x) => PaulArmor.state(x.id, armCh)).length;
  await overlay((box, close) => { box.classList.add('armor'); box.style.textAlign = 'center';
    box.appendChild(el('div', 'kick', `하느님의 무기 · ${got}/6`)); const im = el('img', 'arm-big' + (st === 2 ? ' on' : '')); im.src = PaulArmor.icon(id, st, 6); im.alt = A.name; box.appendChild(im);
    box.appendChild(el('h2', '', A.name)); const l = el('p', 'arm-line', A.line); box.appendChild(l); box.appendChild(el('small', 'mut', A.ref));
    box.appendChild(el('p', 'mut', st === 2 ? `${A.who}의 마음이 열려, 빛나는 조각을 받았어요.` : `${A.who}을(를) 만나 조각을 받았어요. 다시 걸으며 마음을 열면 조각이 빛나요.`));
    const row = el('div', 'arm-row'); for (const x of PaulArmor.LIST) { const i2 = el('img'); i2.src = PaulArmor.icon(x.id, PaulArmor.state(x.id, armCh), 3); i2.alt = x.name; i2.title = x.name; row.appendChild(i2); } box.appendChild(row);
    const b = el('button', 'btn', '계속'); b.onclick = () => close(); box.appendChild(b); setTimeout(() => b.focus(), 60); try { sfx.card(); tone(880, .12, 'triangle', .05); tone(1175, .18, 'triangle', .05, .12); } catch (e) {} });
}
const ARM_PL = { belt: '다마스쿠스', shoes: '안티오키아', shield: '필리피', breast: '카이사리아', helmet: '폭풍', sword: '로마' }, ARM_ORDER = ['belt', 'shoes', 'shield', 'breast', 'helmet', 'sword'];
async function armorAllStep() {
  if (!window.PaulArmor) return; const sts = PaulArmor.LIST.map((x) => PaulArmor.state(x.id, armCh)), got = sts.filter(Boolean).length, shine = sts.filter((x) => x === 2).length; S.ch.arm_n = got; S.ch.arm_shine = shine; if (got === 6) S.ch.arm_all = 1; save();
  await overlay((box, close) => { box.classList.add('armor'); box.style.textAlign = 'center';
    box.appendChild(el('div', 'kick', '하느님의 무기 (에페 6,13-17 참조)'));
    const grid = el('div', 'arm-grid'); PaulArmor.LIST.forEach((x, i) => { const c = el('div', 'arm-it' + (sts[i] === 2 ? ' on' : '')); c.style.animationDelay = (i * .2) + 's'; const im = el('img'); im.src = PaulArmor.icon(x.id, sts[i], 4); im.alt = ''; const pl = ARM_PL[x.id] || '?'; const lb = el('small', sts[i] ? '' : 'arm-pl', sts[i] ? x.name : '? ' + pl); if (!sts[i]) c.title = pl + '에서 받을 수 있어요'; c.append(im, lb); grid.appendChild(c); }); box.appendChild(grid);
    if (got === 6) { box.appendChild(el('h2', '', shine === 6 ? '빛나는 하느님의 무기를 모두 갖추었어요' : '하느님의 무기를 모두 갖추었어요'));
      box.appendChild(el('p', 'mut', '바오로를 지키던 병사들 사이에, 그가 갇힌 것이 그리스도 때문이라는 사실이 온 친위대에 알려졌다. (필리 1,13 참조) 길 위에서 만난 여섯 군인이 그 소식의 첫 증인이었어요.')); }
    else { const miss = ARM_ORDER.filter((id) => !sts[PaulArmor.LIST.findIndex((x) => x.id === id)]).map((id) => ARM_PL[id]); box.appendChild(el('p', 'mut', `여섯 조각 가운데 ${got}조각을 모았어요. 남은 조각은 ${miss.join('·')}에서 만나는 군인${miss.length > 1 ? '들' : ''}에게서 받을 수 있어요.`)); }
    const b = el('button', 'btn', '계속'); b.onclick = () => close(); box.appendChild(b); setTimeout(() => b.focus(), 60); try { sfx.card(); } catch (e) {} });
}
async function dayStep(st) {
  const D = st.day, key = D.key || 'hearts'; S.ch[key] = S.ch[key] || 0; let left = D.acts; const seen = {};
  while (left > 0 && D.spots.some((sp) => !seen[sp.id])) {
    const pick = await overlay((box, close) => {
      box.classList.add('day');
      box.appendChild(el('div', 'kick', D.title)); box.appendChild(el('h2', '', D.goal));
      const st2 = el('div', 'day-st'); const sun = el('div', 'day-sun'); for (let i = 0; i < D.acts; i++) sun.appendChild(el('i', i < left ? 'on' : '')); st2.append(el('span', '', '남은 시간'), sun);
      const hs = el('div', 'day-h'); const ic = D.icon || '♥', ic0 = ic === '♥' ? '♡' : '✧'; for (let i = 0; i < D.need; i++) hs.appendChild(el('i', i < S.ch[key] ? 'on' : '', i < S.ch[key] ? ic : ic0)); st2.append(el('span', '', D.label || '마음을 연 사람'), hs); box.appendChild(st2);
      if (left === D.acts && D.intro) box.appendChild(el('p', 'mut', D.intro));
      /* 처음 한 번만: 꼬리표(대화·돕기·알아보기) 뜻 한 줄 */
      let dh = 0; try { dh = left === D.acts && !localStorage.getItem('paul-day-hint'); } catch (e) {}
      if (dh) { const TG = { talk: '대화 = 사람과 이야기 나누기', help: '돕기 = 일손을 보태기', info: '알아보기 = 그곳을 살피며 소식 듣기' }; const has = [...new Set(D.spots.map((sp) => sp.tag || 'talk'))]; const lg = el('div', 'day-legend'); lg.setAttribute('role', 'note'); has.forEach((t) => { if (TG[t]) lg.appendChild(el('span', '', TG[t])); }); box.appendChild(lg); try { localStorage.setItem('paul-day-hint', '1'); } catch (e) {} }
      const L = el('div', 'day-list');
      for (const sp of D.spots) { const b = el('button', 'day-sp' + (seen[sp.id] ? ' done' : '')); b.type = 'button'; b.appendChild(faceImg(sp.face || sp.id, 'day-face'));
        const tx = el('span', 'day-tx'); tx.append(el('b', '', sp.name), el('small', '', sp.desc)); const tg = el('em', 'day-tag t-' + (sp.tag || 'talk'), seen[sp.id] ? '다녀옴' : ({ talk: '대화', help: '돕기', info: '알아보기' }[sp.tag || 'talk'])); b.append(tx, tg);
        if (seen[sp.id]) b.disabled = true; else b.onclick = () => { sfx.ok(); close(sp); }; L.appendChild(b); }
      box.appendChild(L);
    });
    seen[pick.id] = 1; left--; S.ch['v_' + pick.id] = 1; save();
    if (pick.scene) setScene(pick.scene);
    for (const l of pick.steps || []) await runStep(l);
  }
  const n = S.ch[key]; save();
  await overlay((box, close) => { box.classList.add('day'); box.appendChild(el('div', 'kick', D.title + (D.endK || ' · 시간이 다 되었어요')));
    box.appendChild(el('h2', '', D.endT ? (n ? D.endT.replace('{n}', n) + (n >= D.need ? '!' : '') : '오늘은 별다른 소득이 없었어요') : n >= D.need ? `${n}명의 마음이 열렸어요!` : n ? `${n}명의 마음이 열렸어요` : '아무도 마음을 열지 않았어요'));
    box.appendChild(el('p', 'mut', n >= D.need ? (D.great || '목표를 이뤘어요.') : (D.ok || '목표에는 못 미쳤지만, 오늘 만난 사람들은 당신을 기억할 거예요.')));
    const b = el('button', 'btn', '계속'); b.onclick = () => close(); box.appendChild(b); setTimeout(() => b.focus(), 50); });
}
/* ---------- 말씀 카드 대화: 상대의 말에 맞는 말씀을 골라 마음 문을 연다 ---------- */
const CH_NAME = { damascus: '다마스쿠스', jerusalem: '예루살렘', lystra: '리스트라', derbe: '데르베', antioch: '피시디아 안티오키아', return: '시리아 안티오키아', split: '갈라선 두 사람', philippi: '필리피', athens: '아테네', corinth: '코린토', ephesus: '에페소', miletus: '밀레토스', caesarea: '카이사리아', storm: '폭풍 속 바다', rome: '로마' };
function cardOf(ref) { const [ep, k] = ref.split('.'); const w = STORY[ep] && STORY[ep].words[k]; const cx = (typeof CTX !== 'undefined' && CTX[ref]) || ''; return w ? { t: w[0], full: w[1], cite: w[2], ep, cx } : { t: ref, full: '', cite: '', ep, cx }; }
async function talkStep(st) {
  const T = st.talk; let need = T.need || 3; for (const [cond, d] of (T.adj || [])) { if (condOk(cond)) need += d; } need = Math.max(1, need);
  let g = 0; const sh = (a) => a.map((x) => [Math.random(), x]).sort((a2, b2) => a2[0] - b2[0]).map((x) => x[1]);
  const ok = await overlay((box, close) => {
    box.classList.add('talk'); let r = 0;
    const head = el('div', 'tk-head'); head.appendChild(faceImg(T.who, 'tk-face')); const hn = el('div', 'tk-hn'); hn.append(el('div', 'kick', T.title || '말씀으로 다가가기'), el('b', '', nameOf(T.who))); head.appendChild(hn); box.appendChild(head);
    const gauge = el('div', 'tk-g'); const gi = el('i'); gauge.appendChild(gi); const gm = el('b', 'tk-need'); gm.style.left = Math.min(100, need / (T.rounds.length * 2) * 100) + '%'; gauge.appendChild(gm); const gl = el('div', 'tk-gl'); box.append(gl, gauge);
    const bub = el('div', 'tk-say'); box.appendChild(bub); const fb = el('div', 'tk-fb'); box.appendChild(fb); const hand = el('div', 'tk-hand'); box.appendChild(hand);
    const upd = () => { gi.style.width = Math.min(100, g / (T.rounds.length * 2) * 100) + '%'; gi.classList.toggle('full', g >= need); gl.textContent = `마음의 문 ${g >= need ? '열림!' : `${g}/${need}`}`; };
    const round = () => { const R = T.rounds[r]; bub.textContent = fill(R.say); fb.textContent = r === 0 ? '어떤 말씀을 건넬까요? 지금까지 모은 말씀 카드 가운데 고르세요.' : ''; fb.className = 'tk-fb'; hand.innerHTML = '';
      for (const [ref, pts, reply] of sh(R.cards)) { const c = cardOf(ref); const b = el('button', 'tk-card'); b.type = 'button'; b.dataset.p = pts; b.append(el('b', '', '“' + c.t + '”'), el('span', 'tk-cx', c.cx), el('small', '', c.cite + (CH_NAME[c.ep] ? ' · ' + CH_NAME[c.ep] + '에서 들은 말씀' : '')));
        b.onclick = () => { if (hand.dataset.lock) return; hand.dataset.lock = 1; g += pts; upd(); b.classList.add('pick', 'p' + pts); [...hand.children].forEach((x) => { if (x !== b) x.classList.add('dim'); });
          if (pts >= 2) { tone(660, .1); tone(880, .14, 'triangle', .05, .1); try { if (localStorage.getItem('paul-vib') !== '0' && navigator.vibrate) navigator.vibrate(10); } catch (e) {} } else if (pts === 1) tone(660, .1); else sfx.no();
          bub.textContent = fill(reply); fb.textContent = pts >= 2 ? '마음이 크게 움직였어요 +2' : pts === 1 ? '조금 와닿았어요 +1' : '아직 마음에 닿지 않았어요'; fb.className = 'tk-fb f' + pts;
          const nx = el('button', 'btn', r + 1 < T.rounds.length ? '다음' : '마무리'); nx.onclick = () => { delete hand.dataset.lock; r++; if (r < T.rounds.length) round(); else close(g >= need); }; hand.appendChild(nx); setTimeout(() => nx.focus(), 50); };
        hand.appendChild(b); } };
    upd(); round();
  });
  if (ok) { if (T.key) S.ch[T.key] = 1; if (T.count !== false) S.ch[T.count || 'hearts'] = (S.ch[T.count || 'hearts'] || 0) + 1; save(); }
  for (const l of (ok ? T.win : T.lose) || []) await runStep(l);
}
function condOk(cond) { const m = /^([\w.:]+)\s*(>=|<=|=|!=)\s*(.*)$/.exec(cond); if (!m) return !!choiceVal(cond); const v = choiceVal(m[1]); if (m[2] === '=') return String(v) === m[3]; if (m[2] === '!=') return String(v) !== m[3]; return m[2] === '>=' ? (+v || 0) >= +m[3] : (+v || 0) <= +m[3]; }
function titleCard() {
  const n = Q.get('n');
  return overlay((box, close) => { box.style.textAlign = 'center'; box.appendChild(el('div', 'kick', (n ? n + '장 · ' : '') + C.cite)); box.appendChild(el('h2', '', C.title)); const l = el('p', 'mut', C.lesson); box.appendChild(l); if (WORRY) { const w = el('p', 'mut', `${WORRY.who}의 고민 · ${WORRY.sum}`); w.style.color = '#ffe2a8'; box.appendChild(w); } const b = el('button', 'btn', '길을 걷기 시작하기'); b.onclick = () => close(); box.appendChild(b); setTimeout(() => b.focus(), 50); });
}
async function run() {
  if (C.prologue && ((!(S.sc > 0) && !S.done) || Q.get('prologue'))) { await cine(CSH.prologue || C.prologue, { title: '바오로의 길' }); if (Q.get('prologue')) { if (EMBED) parent.postMessage({ paul: 'home', ep: ID }, '*'); else location.href = location.pathname + '?id=' + ID; return; } }
  if (!(S.sc > 0) && !S.done) await titleCard();
  stat('cs', ID, true);
  // 이어 하기: 마지막 장면부터
  let i = S.sc || 0; if (i > SEQ.length) i = 0;
  for (let k = i; k >= 0; k--) { const s = SEQ[k]; if (s && !Array.isArray(s) && (s.bg || s.cast) && !s.play) { setScene(s); i = k + 1; break; } if (s && (s.walk || s.town || s.day)) { i = k; break; } }
  for (; i < SEQ.length; i++) { const s = SEQ[i]; if (s && !Array.isArray(s) && ((s.bg || s.cast) && !s.play || s.walk || s.town || s.day)) { S.sc = i; save(); } await runStep(s); }
  S.done = 1; save(); stat('cd', ID, true); ending();
}
function mgWordCard(cite) { /* 놀이 뒤에도 말씀 한 장: 이 장의 말씀 카드 중 놀이 구절과 같은 책·장, 가장 가까운 절 (본문은 기존 카드 그대로) */
  try { const pc = (c) => { const m = /^(\S+)\s*(\d+),(\d+)/.exec(c || ''); return m ? [m[1], +m[2], +m[3]] : null; }, me = pc(cite); let best = null, bd = 1e9;
        for (const k of Object.keys(C.words || {})) { const w = C.words[k], c = pc(w[2]); const d = !me || !c ? 5000 : c[0] === me[0] && c[1] === me[1] ? Math.abs(c[2] - me[2]) : c[0] === me[0] ? 1000 + Math.abs(c[1] - me[1]) : 3000; if (d < bd) { bd = d; best = w; } }
        if (best) { const wc = el('div', 'card mgword'); wc.style.cssText = 'text-align:left;margin:4px 0 12px;cursor:default'; wc.setAttribute('role', 'note'); wc.setAttribute('aria-label', '이 장의 말씀: ' + best[1] + ' ' + best[2]); wc.appendChild(el('small', '', '이 장의 말씀')).style.cssText = 'display:block;font-size:13px;color:#7a6a5a'; wc.appendChild(el('b', '', best[0])).style.cssText = "display:block;font-family:'Noto Serif KR',serif;color:#8a3a2a;margin:2px 0"; wc.appendChild(el('p', '', best[1])).style.cssText = 'font-size:15px;margin:4px 0'; wc.appendChild(el('small', '', best[2])).style.fontSize = '13px'; return wc; } } catch (e) {} return null;
}
function ending() {
  speaking = null; who.textContent = ''; txt.textContent = ''; chs.innerHTML = ''; $('por').style.display = 'none';
  const M2 = get(MK, {}); M2.path = M2.path || {}; M2.path[ID] = C.badge;
  { const ch0 = S.ch || {}; const allD = GOALS.days.every((d) => (+ch0[d.key || 'hearts'] || 0) >= d.need), tOk = !GOALS.tn || GOALS.talks.filter((k) => ch0[k]).length >= GOALS.tn; if ((GOALS.days.length || GOALS.talks.length) && allD && tOk) { M2.gold = M2.gold || {}; M2.gold[ID] = 1; } }
  put(MK, M2); setTimeout(progPush, 800);
  if (EMBED) parent.postMessage({ paul: 'clear', ep: ID }, '*');
  overlay((box, close) => {
    box.classList.add('endbox');
    box.appendChild(el('div', 'kick', `${C.title} · 다 걸었어요`)); box.appendChild(el('h2', '', C.lesson));
    if (GOALS.days.length || GOALS.talks.length) { const ch = S.ch || {}, miss = GOALS.days.filter((d) => (+ch[d.key || 'hearts'] || 0) < d.need).map((d) => `◇ ${d.title}: ${d.goal}`), tw = GOALS.talks.filter((k) => ch[k]).length; if (GOALS.tn && tw < GOALS.tn) miss.push(`◇ 말씀 카드 대화 ${GOALS.tn}번 성공 (이번에 ${tw}번)`);
      const eg = el('div', 'endgoal' + (miss.length ? '' : ' ok')); eg.appendChild(el('b', '', miss.length ? '🥈 은 배지를 받았어요' : '🥇 금 배지를 받았어요!')); if (miss.length) { eg.appendChild(el('small', '', '다시 걸으면 금 배지까지 —')); miss.forEach((m) => eg.appendChild(el('span', '', m))); } box.appendChild(eg); }
    const CORE = SHORT && window.PAUL_CORE && window.PAUL_CORE[ID]; const M3 = get(MK, {}); let keep = (M3.keep || {})[ID]; const cards = [];
    if (CORE && C.words[CORE.k]) { /* 짧게 보기: 핵심 말씀 하나 + '오늘 나에게' 질문 */
      const [t0, full0, cite0] = C.words[CORE.k]; heardSave(CORE.k); M3.keep = M3.keep || {}; M3.keep[ID] = CORE.k; put(MK, M3);
      const vc = el('div', 'card corev'); vc.appendChild(el('small', 'corek', '이 장의 말씀')); vc.appendChild(el('b', '', t0)); vc.appendChild(el('p', '', full0)); vc.appendChild(el('small', 'corec', cite0)); box.appendChild(vc);
      const qa = el('div', 'applyq'); qa.appendChild(el('b', 'applyh', '🙏 오늘 나에게')); qa.appendChild(el('p', '', CORE.q)); const ans = el('div', 'applya'); const resp = el('p', 'applyr'); resp.style.display = 'none';
      const AP = (get(MK, {}).apply || {})[ID];
      CORE.a.forEach((txt, i) => { const bt = el('button', 'applyb' + (AP && AP.i === i ? ' on' : ''), txt); bt.type = 'button'; bt.onclick = () => { ans.querySelectorAll('.applyb').forEach((x) => x.classList.remove('on')); bt.classList.add('on'); resp.style.display = ''; resp.textContent = CORE.r[i] || ''; const M4 = get(MK, {}); M4.apply = M4.apply || {}; M4.apply[ID] = { i, a: txt, q: CORE.q }; put(MK, M4); try { sfx.ok(); } catch (e) {} }; ans.appendChild(bt); });
      if (AP && CORE.r[AP.i]) { resp.style.display = ''; resp.textContent = CORE.r[AP.i]; }
      qa.append(ans, resp); qa.appendChild(el('small', 'applyn', '고른 다짐은 말씀 수첩에 남아요.')); box.appendChild(qa);
    } else {
    box.appendChild(el('p', 'mut', '이 장에서 들은 말씀이에요. 가장 마음에 남는 하나에 별을 달아 간직하세요.'));
    for (const k of Object.keys(C.words)) { const [t, full, cite] = C.words[k]; const c = el('button', 'card' + (keep === k ? ' keep' : '')); c.style.textAlign = 'left'; c.style.width = '100%'; c.appendChild(el('b', '', (keep === k ? '★ ' : '') + t)).style.cssText = "display:block;font-family:'Noto Serif KR',serif;color:#8a3a2a"; c.appendChild(el('p', '', full)).style.fontSize = '15px'; c.appendChild(el('small', '', cite)); c.onclick = () => { keep = k; const M4 = get(MK, {}); M4.keep = M4.keep || {}; M4.keep[ID] = k; put(MK, M4); heardSave(k); cards.forEach(([kk, cc]) => { cc.classList.toggle('keep', kk === k); cc.firstChild.textContent = (kk === k ? '★ ' : '') + C.words[kk][0]; }); sfx.ok(); }; cards.push([k, c]); box.appendChild(c); }
    for (const k of Object.keys(C.words)) heardSave(k);
    }
    const b = el('button', 'btn', EMBED ? '오늘로 돌아가기' : '처음부터 다시 보기'); b.onclick = () => { if (EMBED) parent.postMessage({ paul: 'next', ep: ID }, '*'); else { put(SK, null); location.reload(); } }; box.appendChild(b);
  });
}
window.__mkRank = (g, m, c) => mkRank(g, m, c);
window.__playStep = (p) => play(p);
window.__dbg = () => { const t = twNextTarget(); return { t: t && (t.id || t), pth: t && (twBFS(t.x, t.y, !t.exit) || 'null').length, hold: TW.hold, path: TW.path }; };
window.__sheet = (ids, cv) => { const q2 = cv.getContext('2d'); q2.imageSmoothingEnabled = false; const keep = g; g = q2; try { ids.forEach((id, r) => { [['stand', 1, -1], ['stand', 1, 0], ['stand', 1, 1], ['stand', 1, 2], ['stand', 1, 3], ['stand', -1, 0], ['stand', -1, 2], ['arms', 1, -1], ['kneel', 1, -1], ['pray', -1, -1]].forEach(([po, d, st], c) => person(14 + c * 28, 30 + r * 34, specOf(id), po, d, 0, st)); }); } finally { g = keep; } };
window.__sheetOne = (ids, cv, st) => { const keep = g; g = cv.getContext('2d'); try { ids.forEach((id, i) => person(46 + i * 30, 54, specOf(id), 'stand', 1, 0, st)); } finally { g = keep; } };
window.__story = { get cur() { return cur; }, aiOf: (id) => { try { const sp = specOf(id); return id === 'me' ? sp.ai : aiGuessSp(sp); } catch (e) { return null; } }, play: (p) => play(p), get town() { return TW; }, ttalk: (p) => twTalk(p), tgo: (x, y, map) => { if (map) TW.cur = map; TW.me.x = TW.me.tx = x; TW.me.y = TW.me.ty = y; TW.me.moving = false; twArrive(); }, scene: (s) => setScene(s), advance, get typing() { return typing; }, S, C, get walk() { return WK; }, talk: (p) => talkTo(p), exit: () => { if (WK) { WK.people.forEach((p) => p.done = true); WK.me.x = WK.w - 8; } } };
$('snd').onclick = (e) => { e.stopPropagation(); sndOn = !sndOn; put(SND_K, sndOn ? 'on' : 'off'); sndBtn(); if (sndOn) { ambKind = ''; ambFor(cur.bg); } else ambStop(); };
sndBtn();
const wake = () => { const a = ac(); if (a && a.state === 'suspended') a.resume(); if (sndOn && !AMB) { ambKind = ''; ambFor(cur.bg); } };
document.addEventListener('pointerdown', wake); document.addEventListener('keydown', wake);
document.addEventListener('visibilitychange', () => { const a = AC; if (!a) return; if (document.hidden) a.suspend(); else a.resume(); });
window.__scene = setScene; goalUp(); draw(); if (Q.get('try') === 'rhythm') { const stp = SEQ.find((x) => x && x.song); setScene({ bg: stp && stp.bg ? stp.bg : 'prison', t: 'night', cast: [] }); (function again() { play(stp).then(() => again()); })(); } else if (Q.get('try')) { const stp = SEQ.filter((x) => x && x.play === Q.get('try'))[+(Q.get('k') || 0)] || SEQ.find((x) => x && x.play === Q.get('try'));
  if (!stp) run(); else { setScene({ bg: stp.bg || 'road', t: 'day', cast: [] }); (async function again() { await play(stp);
    const go = await overlay((box, close) => { box.style.textAlign = 'center'; box.appendChild(el('div', 'kick', stp.cite || '')); box.appendChild(el('h2', '', stp.title || '미니게임'));
      { const wc = mgWordCard(stp.cite); if (wc) box.appendChild(wc); }
      const a = el('button', 'btn', '다시 하기'); a.onclick = () => close('again'); const bk = el('button', 'btn ghost', '← 미니게임 목록으로'); bk.onclick = () => close('back'); box.append(a, bk); setTimeout(() => a.focus(), 50); });
    if (go === 'back') { if (EMBED) { try { parent.postMessage({ paul: 'mini' }, '*'); } catch (e) {} } else location.href = '../index.html?mini=1'; } else again(); })(); } } else run();
/* ---------- 장면별 배경음악: 마을 = 시장 음악, 필리피 감옥 = 한밤의 찬미가, 바다 = 바닷길, 소동·폭풍 = 긴장, 로마 끝 = 엔딩 ---------- */
if (window.PaulMusic) { const PM = window.PaulMusic; window.__musicVol = .22; PM.volume(.22);
  setInterval(() => { const RHY = !!(window.__rhy && window.__rhy.playing); PM.mute(!sndOn || RHY);
    if (RHY) { if (AMB) { ambStop(); ambKind = ''; } if (window.PaulSFX) PaulSFX.only([]); window.__wasRhy = 1; return; } if (window.__wasRhy) { window.__wasRhy = 0; if (sndOn) { ambKind = ''; ambFor(cur.bg); } }
    const g = document.querySelector('.game'), tense = (g && (ID === 'ephesus' || ID === 'storm')) || cur.fx === 'storm' || cur.bg === 'prison' || (ID === 'ephesus' && /소동|극장|군중/.test(($('place') || {}).textContent || ''));
    { const SF = window.PaulSFX; if (SF) { const L = []; const g2 = document.querySelector('.game'); const bg = TW ? '' : cur.bg; if (sndOn) { if (bg === 'storm' || cur.fx === 'storm' || (g2 && ID === 'storm')) L.push('storm'); if (bg === 'theatre' || (g2 && ID === 'ephesus')) L.push('crowd'); if (bg === 'harbor' || bg === 'beach') L.push('sail'); if (!TW && cur.cast.some((c) => c.id === 'magus')) L.push('fire'); } for (const n of L) SF.loop(n, n === 'sail' ? .25 : .32); SF.only(L); if (bg === 'prison' && window.__lastBg !== 'prison' && sndOn) SF.play('chains', .5); window.__lastBg = bg; } }
    const hymn = cur.bg === 'prison' && ID === 'philippi', sea = !tense && !TW && (cur.bg === 'harbor' || cur.bg === 'beach' || (ID === 'storm' && cur.fx !== 'storm'));
    PM.set(window.__mgMusic && document.querySelector('#ovl.show') ? window.__mgMusic : TW ? 'town' : hymn ? 'hymn' : tense ? 'tense' : sea ? 'sea' : (ID === 'rome' && document.querySelector('#ovl.show') && /끝|마침|다 달려/.test(($('ovl') || {}).textContent || '')) ? 'ending' : ''); }, 500); }
})();
