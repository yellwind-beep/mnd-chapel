/* 말씀 낭독 (ElevenLabs로 제작) — PaulVoice.play('damascus.who') */
window.PaulVoice = (() => {
  const src = (document.currentScript && document.currentScript.src) || location.href;
  const base = src.replace(/[^/]*$/, '') + 'voice/';
  let cur = null, curBtn = null;
  const label = (b, on) => { if (b) { b.textContent = on ? '■ 낭독 멈추기' : '▶ 말씀 듣기'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); } };
  const duck = (on) => { try { if (window.PaulMusic) window.PaulMusic.volume(on ? .08 : (window.__musicVol || .3)); } catch (e) {} };
  const stop = () => { if (cur) { try { cur.pause(); } catch (e) {} cur = null; } label(curBtn, false); curBtn = null; duck(false); };
  const play = (key, btn) => {
    stop(); const a = new Audio(base + key + '.mp3'); try { const v = parseFloat(localStorage.getItem('paul-vol-s')); const vv = isNaN(v) ? 1 : Math.max(0, Math.min(1, v)); if (window.PaulVol) PaulVol.set(a, vv); else a.volume = vv; } catch (e) {} cur = a; curBtn = btn || null; label(curBtn, true); duck(true);
    a.onended = () => { if (cur === a) stop(); }; a.onerror = () => { if (cur === a) { stop(); if (btn) btn.remove(); } };
    const p = a.play(); if (p && p.catch) p.catch(() => { if (cur === a) stop(); });
  };
  const button = (key, cls) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls || 'btn ghost vbtn'; label(b, false); b.onclick = (e) => { e.stopPropagation(); if (cur && curBtn === b) stop(); else play(key, b); }; return b; };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') stop(); });
  return { play, stop, button };
})();
