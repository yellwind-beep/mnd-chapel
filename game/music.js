/* 바오로의 길 — 장면별 배경음악 (Suno로 제작). 'paul-bgm' 이 'off'면 끔. 첫 터치 뒤에 재생. */
window.PaulMusic = (() => {
  const src = (document.currentScript && document.currentScript.src) || location.href;
  const base = src.replace(/[^/]*$/, '') + 'audio/';
  const K = 'paul-bgm';
  const isOn = () => { try { return localStorage.getItem(K) !== '"off"'; } catch (e) { return true; } };
  const A = {}; let want = '', started = false, muted = false, vol = .3;
  const get = (n) => { if (!A[n]) { const a = new Audio(base + n + '.mp3'); a.loop = true; a.preload = 'none'; a.volume = 0; a._raf = 0; A[n] = a; } return A[n]; };
  const fade = (a, to, ms, done) => { cancelAnimationFrame(a._raf); const from = a.volume, t0 = performance.now(); const f = (now) => { const k = Math.min(1, (now - t0) / ms); a.volume = Math.max(0, Math.min(1, from + (to - from) * k)); if (k < 1) a._raf = requestAnimationFrame(f); else if (done) done(); }; a._raf = requestAnimationFrame(f); };
  const target = () => (started && !muted && isOn() && document.visibilityState === 'visible') ? want : '';
  function apply() {
    const t = target();
    for (const n in A) { const a = A[n]; if (n !== t && !a.paused) fade(a, 0, 800, () => { if (target() !== n) a.pause(); }); }
    if (t) { const a = get(t); if (a.paused) { const p = a.play(); if (p && p.catch) p.catch(() => {}); } fade(a, vol, 1400); }
  }
  const start = () => { if (started) return; started = true; apply(); };
  addEventListener('pointerdown', start, true); addEventListener('keydown', start, true);
  document.addEventListener('visibilitychange', apply);
  return {
    set(n) { n = n || ''; if (n === want) return; want = n; apply(); },
    mute(m) { m = !!m; if (m === muted) return; muted = m; apply(); },
    volume(v) { vol = v; apply(); },
    toggle(on) { try { localStorage.setItem(K, JSON.stringify(on ? 'on' : 'off')); } catch (e) {} started = true; apply(); },
    isOn, apply, get now() { return target(); }
  };
})();
