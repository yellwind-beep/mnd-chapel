/* 바오로의 길 — 효과음 (ElevenLabs로 제작). '소리 끄기'(paul-story-sound = off)면 울리지 않음 */
window.PaulSFX = (() => {
  const src = (document.currentScript && document.currentScript.src) || location.href;
  const base = src.replace(/[^/]*$/, '') + 'sfx/';
  const on = () => { try { return localStorage.getItem('paul-story-sound') !== '"off"'; } catch (e) { return true; } };
  const sv = () => { try { const v = parseFloat(localStorage.getItem('paul-vol-s')); return isNaN(v) ? 1 : Math.max(0, Math.min(1, v)); } catch (e) { return 1; } };
  const L = {};
  const V = { set: (a, v) => (window.PaulVol ? PaulVol.set(a, v) : (a.volume = Math.max(0, Math.min(1, v)))), get: (a) => (window.PaulVol ? PaulVol.get(a) : a.volume) };
  const fade = (a, to, ms, done) => { cancelAnimationFrame(a._raf); const from = V.get(a), t0 = performance.now(); const f = (n) => { const k = Math.min(1, (n - t0) / ms); V.set(a, from + (to - from) * k); if (k < 1) a._raf = requestAnimationFrame(f); else if (done) done(); }; a._raf = requestAnimationFrame(f); };
  return {
    play(n, vol = .6) { if (!on() || document.visibilityState !== 'visible') return; try { const a = new Audio(base + n + '.mp3'); V.set(a, vol * sv()); const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} },
    loop(n, vol = .35) {
      if (!on() || document.visibilityState !== 'visible') { this.stop(n); return; }
      let a = L[n]; if (!a) { a = L[n] = new Audio(base + n + '.mp3'); a.loop = true; V.set(a, 0); a._raf = 0; }
      if (a.paused) { const p = a.play(); if (p && p.catch) p.catch(() => {}); }
      const tv = vol * sv(); if (a._to !== tv) { a._to = tv; fade(a, tv, 900); }
    },
    stop(n) { const a = L[n]; if (!a || a.paused) return; a._to = 0; fade(a, 0, 700, () => { if (!a._to) a.pause(); }); },
    only(names) { for (const n in L) if (!names.includes(n)) this.stop(n); },
    on, level: sv, setLevel(v) { try { localStorage.setItem('paul-vol-s', String(v)); } catch (e) {} for (const n in L) { const a = L[n]; if (!a.paused && a._to) { a._to = -1; } } }
  };
})();
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible' && window.PaulSFX) PaulSFX.only([]); });
