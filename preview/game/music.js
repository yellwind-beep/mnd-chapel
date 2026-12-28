/* 바오로의 길 — 장면별 배경음악 (Suno로 제작. wall 은 tools/game-dev/music/wall.py 로 직접 합성). 'paul-bgm' 이 'off'면 끔. 첫 터치 뒤에 재생. */
/* 아이폰은 audio.volume 을 바꿀 수 없어서 Web Audio 의 gain 으로 소리 크기를 맞춤 */
window.PaulVol = window.PaulVol || (() => {
  let fixed = false; try { const t = new Audio(); t.volume = .5; fixed = Math.abs(t.volume - .5) > .01; } catch (e) {}
  let ctx = null;
  const ensure = () => { if (!fixed) return null; try { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') { const r = ctx.resume(); if (r && r.catch) r.catch(() => {}); } } catch (e) { return null; } return ctx; };
  addEventListener('pointerdown', ensure, true); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ensure(); });
  const node = (a) => { if (a._g) return a._g; const c = ensure(); if (!c || c.state !== 'running') return null; try { const sN = c.createMediaElementSource(a), gN = c.createGain(); sN.connect(gN); gN.connect(c.destination); a._g = gN; return gN; } catch (e) { return null; } };
  return { fixed, set(a, v) { v = Math.max(0, Math.min(1, v)); const g = fixed ? node(a) : null; if (g) g.gain.value = v; else a.volume = v; a._v = v; }, get(a) { return a._g ? a._g.gain.value : (a._v != null ? a._v : a.volume); } };
})();
window.PaulMusic = (() => {
  const src = (document.currentScript && document.currentScript.src) || location.href;
  const base = src.replace(/[^/]*$/, '') + 'audio/';
  const K = 'paul-bgm';
  const isOn = () => { try { return localStorage.getItem(K) !== '"off"'; } catch (e) { return true; } };
  const mv = () => { try { const v = parseFloat(localStorage.getItem('paul-vol-m')); return isNaN(v) ? 1 : Math.max(0, Math.min(1, v)); } catch (e) { return 1; } };
  const A = {}; let want = '', started = false, muted = false, vol = .3;
  /* 곡마다 녹음 크기가 달라(평균 -16.4~-22.2dB) 바뀔 때 갑자기 커지거나 작아지지 않게 -18.5dB 쪽으로 맞춤(±3dB 안, ffmpeg volumedetect 기준) */
  const TRIM = { walk: 1, dusk: .89, ending: 1.22, hymn: 1.16, reflect: 1.41, road: .9, sea: 1.24, sneak: .87, storm: .86, surround: .79, tense: 1.35, theme: 1.27, town: 1.36, wait: .94, wall: 1.02, work: .85 };
  const get = (n) => { if (!A[n]) { const a = new Audio(base + n + '.mp3'); a.loop = true; a.preload = 'none'; a.volume = 0; a._v = 0; a._raf = 0; A[n] = a; } return A[n]; };
  const fade = (a, to, ms, done) => { cancelAnimationFrame(a._raf); const from = PaulVol.get(a), t0 = performance.now(); const f = (now) => { const k = Math.min(1, (now - t0) / ms); PaulVol.set(a, from + (to - from) * k); if (k < 1) a._raf = requestAnimationFrame(f); else if (done) done(); }; a._raf = requestAnimationFrame(f); };
  const target = () => (started && !muted && isOn() && document.visibilityState === 'visible') ? want : '';
  function apply() {
    const t = target();
    for (const n in A) { const a = A[n]; if (n !== t && !a.paused) fade(a, 0, 800, () => { if (target() !== n) a.pause(); }); }
    if (t) { const a = get(t); if (a.paused) { const p = a.play(); if (p && p.catch) p.catch(() => {}); } fade(a, Math.min(1, vol * mv() * (TRIM[t] || 1)), 1400); }
  }
  const start = () => { if (started) return; started = true; apply(); };
  addEventListener('pointerdown', start, true); addEventListener('keydown', start, true);
  document.addEventListener('visibilitychange', apply);
  return {
    set(n) { n = n || ''; if (n === want) return; want = n; apply(); },
    mute(m) { m = !!m; if (m === muted) return; muted = m; apply(); },
    volume(v) { vol = v; apply(); },
    master(v) { try { localStorage.setItem('paul-vol-m', String(v)); } catch (e) {} apply(); }, get level() { return mv(); },
    toggle(on) { try { localStorage.setItem(K, JSON.stringify(on ? 'on' : 'off')); } catch (e) {} started = true; apply(); },
    isOn, apply, get now() { return target(); }
  };
})();
