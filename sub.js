/* 앱 안의 새 화면 공통: 고른 성당의 정보 불러오기, 뒤로 가기, 복사 */
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbx-gFHU_phfT2KEgMIQEc4lPIZOSdz-cL_owQ6GxwQPAzwPcaYzNXo9fV_eUXAQ2n99/exec';
const PREVIEW = location.pathname.startsWith('/preview/');
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const getSaved = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const chapel = (() => {
  const q = new URLSearchParams(location.search).get('c');
  return (q && /^[a-z0-9-]+$/i.test(q) ? q.toLowerCase() : getSaved('chapel')) || '';
})();
const HOME = (PREVIEW ? '/preview/' : '/') + (chapel ? '?c=' + chapel : '');

// 뒤로: 홈에서 왔으면 history.back(), 아니면 홈으로
document.addEventListener('click', (ev) => {
  const a = ev.target.closest('a.back');
  if (!a) return;
  ev.preventDefault();
  if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) history.back();
  else location.href = HOME;
});
document.querySelectorAll('a.back').forEach((a) => { a.href = HOME; });
if (PREVIEW) { const b = document.createElement('div'); b.className = 'preview-bar'; b.textContent = '미리보기 화면입니다 · 실제 홈페이지에는 아직 반영되지 않았습니다'; document.body.prepend(b); }

function toast(t) {
  let el = $('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
  el.textContent = t; el.classList.add('on');
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 1800);
}
async function copyText(t, label) {
  try { await navigator.clipboard.writeText(t); }
  catch (e) {
    const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.append(ta); ta.select(); try { document.execCommand('copy'); } catch (e2) {} ta.remove();
  }
  toast((label || '') + ' 복사했습니다');
}

// 성당 정보: 홈에서 받아 둔 것을 먼저 쓰고, 최신으로 다시 받음
async function loadChapel(onData) {
  let shown = false;
  let fresh = false;
  try {
    const c = localStorage.getItem('church-data-v2-' + (chapel || 'default'));
    if (c) { const d = JSON.parse(c); onData(d); shown = true; fresh = d.updated && Date.now() - Date.parse(d.updated) < 10 * 60 * 1000; }
  } catch (e) {}
  if (fresh) return;   // 10분 안에 받은 내용이면 서버에 다시 묻지 않음 (빠르고 데이터 절약)
  try {
    const res = await fetch(SCRIPT_URL + '?chapel=' + encodeURIComponent(chapel) + '&t=' + Date.now());
    const data = await res.json();
    onData(data);
    try { localStorage.setItem('church-data-v2-' + (chapel || data.chapel || 'default'), JSON.stringify(data)); } catch (e) {}
  } catch (e) { if (!shown) onData(null); }
}
function chapelName(data) {
  const info = (data && data.info) || {};
  const c = data && Array.isArray(data.chapels) && data.chapels.find((x) => x.id === (data.chapel || chapel));
  return (c && c.name) || info['성당이름'] || '성당';
}
