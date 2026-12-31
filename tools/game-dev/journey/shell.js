/* 바오로의 길 — 여정 껍데기: 오늘의 친구 → 길 → 장 → 다시 오늘 */
(() => {
const $ = (id) => document.getElementById(id);
/* 몰래 세는 통계(이름 없이): 신부님 관리 화면(game/admin)에서 봄 */
function stat(ev, k, once) { try { if (!/(^|\.)mndchapel\.kr$/.test(location.hostname) || /\/preview\//.test(location.pathname) || navigator.webdriver) return; /* 실제 사이트에서 사람이 한 것만 (점검 프로그램·미리보기 제외) */ if (once) { const fk = 'paul-st-' + ev + '-' + k + '-' + new Date().toISOString().slice(0, 7); if (localStorage.getItem(fk)) return; localStorage.setItem(fk, '1'); } fetch('https://script.google.com/macros/s/AKfycbx-gFHU_phfT2KEgMIQEc4lPIZOSdz-cL_owQ6GxwQPAzwPcaYzNXo9fV_eUXAQ2n99/exec', { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ type: 'stat', ev, k }) }).catch(() => {}); } catch (e) {} }
stat('p', 'game', true);
const PK = 'paul-journey-v2', MK = 'paul-lystra-rpg-v1-meta';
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
const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x !== undefined) n.textContent = x; return n; };
let FAST = false;
const sleep = (ms) => new Promise((r) => setTimeout(r, FAST || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms * .7));

const PARTS = ['1부 · 부르심', '2부 · 첫 선교 여행', '3부 · 두 번째 선교 여행', '4부 · 세 번째 선교 여행', '5부 · 로마로'];
const CH = [
  { ep: 'damascus', kind: 'story', part: 0, name: '다마스쿠스 가는 길', sub: '틀린 길 위에서 들은 부르심', cite: '사도 9,1-20', route: ['jerusalem', '@35.5,32.5', '@35.8,33.0', 'damascus'], leg: ['여정의 시작', '예루살렘에서 다마스쿠스로', '사울은 여전히 주님의 제자들을 향하여 살기를 내뿜으며 대사제에게 가서, 다마스쿠스에 있는 회당들에 보내는 서한을 청하였다.', '사도 9,1-2'] },
  { ep: 'jerusalem', kind: 'story', part: 0, name: '바르나바가 내민 손', sub: '아무도 믿어 주지 않을 때', cite: '사도 9,26–13,3', route: ['damascus', '@35.8,33.0', '@35.5,32.5', 'jerusalem', 'caesarea', '@34.6,33.2', '@35.0,34.5', '@35.2,36.2', '~tarsus', '@35.6,36.9', '@36.2,36.6', 'antioch'], leg: ['예루살렘, 그리고 안티오키아', '다마스쿠스에서 예루살렘을 거쳐 안티오키아로', '사울은 예루살렘에 이르러 제자들과 어울리려고 하였지만 모두 그를 두려워하였다.', '사도 9,26'] },
  { ep: 'lystra', kind: 'story', oldSave: 'paul-lystra-rpg-v1', part: 1, name: '리스트라', sub: '걷지 못하던 사람이 일어서다', cite: '사도 14,8-20', route: ['antioch', 'seleucia', '@35.0,35.6', '~salamis', '@33.3,35.1', 'paphos', '@32.0,35.7', '@30.9,36.6', '~perge', '@30.8,37.4', 'pisidia', 'iconium', 'lystra'], leg: ['첫 선교 여행', '키프로스를 거쳐 리스트라로', '이코니온에서 돌을 던지려는 이들을 피해, 두 사도는 리카오니아의 도시 리스트라와 데르베와 그 주변 지방으로 피신하여, 거기에서 복음을 전하였다.', '사도 14,6-7'] },
  { ep: 'derbe', kind: 'story', oldSave: 'paul-derbe-rpg-v1', part: 1, name: '데르베', sub: '돌에 맞은 다음 날, 새 친구들', cite: '사도 14,20-21', route: ['lystra', 'derbe'], leg: ['이튿날', '리스트라에서 데르베로', '그러나 제자들이 둘러싸자 그는 일어나 도시 안으로 들어갔다. 이튿날 그는 바르나바와 함께 데르베로 떠나갔다.', '사도 14,20'] },
  { ep: 'antioch', kind: 'story', oldSave: 'paul-antioch-rpg-v1', part: 1, name: '피시디아 안티오키아', sub: '쫓겨난 도시로 되돌아가다', cite: '사도 14,21-25', route: ['derbe', 'lystra', 'iconium', 'pisidia'], leg: ['돌아가는 길', '데르베에서 피시디아 안티오키아로', '바오로와 바르나바는 그 도시에서 복음을 전하고 수많은 사람을 제자로 삼은 다음, 리스트라와 이코니온으로 갔다가 이어서 안티오키아로 돌아갔다.', '사도 14,21'] },
  { ep: 'return', kind: 'story', oldSave: 'paul-return-rpg-v1', part: 1, name: '시리아 안티오키아', sub: '믿음의 문을 보고하다', cite: '사도 14,26-28', route: ['pisidia', '@30.8,37.4', 'perge', 'attalia', '@31.5,36.5', '@32.5,36.1', '@34.8,35.9', '~seleucia', 'antioch'], leg: ['바닷길', '아탈리아에서 시리아 안티오키아로', '바로 그곳에서 그들은 선교 활동을 위하여 하느님의 은총에 맡겨졌었는데, 이제 그들이 그 일을 완수한 것이다.', '사도 14,26'] },
  { ep: 'split', kind: 'story', part: 2, name: '갈라선 두 사람', sub: '마르코를 데려갈 것인가', cite: '사도 15,36-40', route: ['antioch'], leg: ['며칠 뒤', '시리아 안티오키아', '며칠 뒤에 바오로가 바르나바에게, “자, 우리가 주님의 말씀을 전한 모든 고을로 형제들을 찾아가 그들이 어떻게 지내고 있는지 살펴봅시다.” 하고 말하였다.', '사도 15,36'] },
  { ep: 'philippi', kind: 'story', part: 2, name: '한밤의 찬미가', sub: '억울하게 갇힌 밤', cite: '사도 16,9-34', route: ['antioch', '@36.2,36.6', '@35.6,36.9', 'tarsus', 'derbe', 'lystra', '@31.0,38.8', '@29.0,39.4', '@27.5,39.8', 'troas', '@25.8,40.0', '@25.0,40.6', '~neapolis', 'philippi'], leg: ['바다 건너', '소아시아를 지나 마케도니아로', '그런데 어느 날 밤 바오로가 환시를 보았다. 마케도니아 사람 하나가 바오로 앞에 서서, “마케도니아로 건너와 저희를 도와주십시오.” 하고 청하는 것이었다.', '사도 16,9'] },
  { ep: 'athens', kind: 'story', part: 2, name: '알지 못하는 신에게', sub: '생각이 다른 사람들 앞에서', cite: '사도 17,16-34', route: ['philippi', 'thessalonica', 'berea', '@22.75,40.15', '@23.5,39.6', '@24.4,38.9', '@24.2,37.8', '~athens'], leg: ['남쪽으로', '테살로니카와 베로이아를 거쳐 아테네로', '바오로는 아테네에서 그들을 기다리는 동안, 그 도시가 우상으로 가득 찬 것을 보고 격분하였다.', '사도 17,16'] },
  { ep: 'corinth', kind: 'story', part: 2, name: '천막 공방의 밤', sub: '일터에서, 두려움 속에서', cite: '사도 18,1-11', route: ['athens', '@23.4,38.03', '@23.05,37.95', 'corinth'], leg: ['코린토로', '아테네에서 코린토로', '그 뒤에 바오로는 아테네를 떠나 코린토로 갔다.', '사도 18,1'] },
  { ep: 'ephesus', kind: 'story', part: 3, name: '에페소의 소동', sub: '군중이 외칠 때', cite: '사도 19,23-40', route: ['corinth', '@24.5,37.6', '@26.0,37.8', '~ephesus', '@27.1,37.2', '@27.9,36.4', '@31.0,35.6', '@33.0,34.4', '@34.5,33.7', '~caesarea', '@35.5,33.5', '@36.0,35.0', 'antioch', '@35.6,36.9', 'derbe', 'pisidia', '@29.5,38.1', '@28.2,37.9', 'ephesus'], leg: ['세 번째 여행', '안티오키아를 다녀와 다시 에페소로', '이 일이 두 해 동안 계속되어, 아시아에 사는 사람들은 유다인 그리스인 할 것 없이 모두 주님의 말씀을 듣게 되었다.', '사도 19,10'] },
  { ep: 'miletus', kind: 'story', part: 3, name: '눈물의 작별', sub: '떠나보내는 법', cite: '사도 20,7-38', route: ['ephesus', '@26.9,39.1', 'troas', '@25.8,40.0', '@25.0,40.6', '~neapolis', 'philippi', 'thessalonica', '@22.4,40.3', '@22.3,39.4', '@22.7,39.0', '@22.9,38.5', '@23.1,38.2', 'corinth', '@23.1,38.2', '@22.9,38.5', '@22.7,39.0', '@22.3,39.4', '@22.4,40.3', 'thessalonica', 'philippi', '~neapolis', '@25.0,40.6', '@25.9,40.1', '~troas', '@26.5,39.3', '@26.3,38.6', '@26.8,37.9', '@27.0,37.4', '~miletus'], leg: ['작별의 길', '마케도니아와 그리스를 돌아 밀레토스로', '바오로가 아시아에서 시간을 허비하지 않으려고 에페소를 그냥 지나치기로 결정하였던 것이다. 사실 그는 되도록 오순절에는 예루살렘에 있으려고 서둘렀다.', '사도 20,16'] },
  { ep: 'caesarea', kind: 'story', part: 4, name: '사슬과 기다림', sub: '아무 일도 일어나지 않는 두 해', cite: '사도 21,13–26,29', route: ['miletus', '@27.1,37.2', '@27.9,36.4', '~rhodes', '@30.0,35.8', '@33.0,34.4', '@34.5,33.7', '~tyre', '@35.0,32.9', 'caesarea', 'jerusalem'], leg: ['예루살렘으로', '밀레토스에서 예루살렘으로', '나는 주 예수님의 이름을 위하여 예루살렘에서 결박될 뿐만 아니라 죽을 각오까지 되어 있습니다.', '사도 21,13'] },
  { ep: 'storm', kind: 'story', part: 4, name: '폭풍 속의 빵', sub: '모두 두려울 때', cite: '사도 27,1–28,2', route: ['caesarea', '@34.8,33.0', '~sidon', '@34.8,35.9', '@32.0,36.1', '@30.2,36.1', '~myra', '@28.3,36.2', '@26.5,35.4', '@25.5,34.9', '~fairhavens', '@22.0,35.0', '@17.5,35.5', '@14.6,35.9', '~malta'], leg: ['로마로 가는 배', '카이사리아에서 크레타를 지나', '우리가 배를 타고 이탈리아에 가기로 결정되자, 그들은 바오로와 다른 수인 몇을 ‘황제 부대’의 율리우스라는 백인대장에게 넘겼다.', '사도 27,1'] },
  { ep: 'rome', kind: 'story', part: 4, name: '달릴 길을 다 달려', sub: '끝까지 가는 믿음', cite: '사도 28,14-31', route: ['malta', '@15.0,36.5', '~syracuse', '@15.6,37.6', '~rhegium', '@15.4,38.9', '@14.4,40.3', '~puteoli', '@13.5,41.3', 'rome'], leg: ['마지막 길', '몰타에서 로마로', '형제들을 만났는데, 그들의 청을 받고 이레 동안 그곳에 머물렀다. 그렇게 하여 우리는 로마에 도착하였다.', '사도 28,14'] }
];
const N = CH.length;
const iga = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c % 28 ? '이' : '가'); };
const prog = () => { const P = get(PK, null) || { done: {}, cur: 0, acts: {}, ans: {}, fu: {} }; P.done = P.done || {}; P.acts = P.acts || {}; P.ans = P.ans || {}; P.fu = P.fu || {}; return P; };
const saveP = (P) => put(PK, P);
/* 2026-12-27: 안드로이드 '뒤로' 버튼 — 게임 안 화면·장에서 뒤로를 누르면 게임 밖으로 튕기지 않고 첫 화면(리듬·미니게임 전용은 곡 목록)으로. 틀(iframe)을 바꿀 때 방문 기록을 남기지 않음(전엔 장을 끝낸 뒤 뒤로를 누르면 숨은 틀에서 지난 장이 다시 열림) */
const fgo = (u) => { const f = $('frame'); try { f.contentWindow.location.replace(u); } catch (e) { f.src = u; } };
let popSkip = 0;
const BASE_SCR = () => (/[?&](rhythm|mini)=1/.test(location.search) ? 'album' : 'home');
function markIn() { try { if (!(history.state && history.state.paulIn)) history.pushState({ paulIn: 1 }, ''); } catch (e) {} }
function markOut() { try { if (history.state && history.state.paulIn) { popSkip++; history.back(); } } catch (e) { popSkip = 0; } }
function openFrame(u) { if (window.PaulVoice) PaulVoice.stop(); const f = $('frame'); markIn(); document.querySelectorAll('.scr').forEach((x) => x.classList.remove('on')); cancelAnimationFrame(loop); f.style.display = 'block'; fgo(u); f.onload = () => { try { f.contentWindow.focus(); } catch (e) {} }; }
addEventListener('popstate', () => {
  if (popSkip > 0) { popSkip--; if ($('frame').style.display === 'block' || !document.querySelector('.scr.on#' + BASE_SCR())) markIn(); return; }
  const dx = $('dxPop'); if (dx && !dx.hidden) { dx.hidden = true; markIn(); return; }
  const bp = document.querySelectorAll('body > .bpop[role=dialog]:not([id])'); if (bp.length) { bp.forEach((x) => x.remove()); if (!document.querySelector('.scr.on#' + BASE_SCR())) markIn(); return; }
  const f = $('frame'); let u = '';
  if (f.style.display === 'block') { try { u = f.contentWindow.location.href; } catch (e) {} fgo('about:blank'); f.style.display = 'none'; }
  if (/album=1/.test(u) || (!u && /[?&]rhythm=1/.test(location.search))) album(); else if (/[?&]try=/.test(u) || /[?&]mini=1/.test(location.search)) miniAlbum(); else home();
});
window.__back = { markIn, markOut };
function show(id) { if (window.PaulVoice) PaulVoice.stop(); if (id === BASE_SCR()) markOut(); else markIn(); if (window.PaulSFX) PaulSFX.stop('sail'); document.querySelectorAll('.scr').forEach((s) => s.classList.toggle('on', s.id === id)); $('frame').style.display = 'none'; window.scrollTo(0, 0); }
let loop = 0;
function mapLoop(fn) { cancelAnimationFrame(loop); const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; const t0 = performance.now(); const f = () => { fn(reduce ? 99 : (performance.now() - t0) / 1000); if (!reduce) loop = requestAnimationFrame(f); }; f(); }
const lastCity = (c) => c.route.filter((r) => r[0] !== '@').slice(-1)[0].replace('~', '');


/* ---------- 장 아이콘 (도트) ---------- */
const ICON = { damascus: 'light', jerusalem: 'hands', lystra: 'stone', derbe: 'bread', antioch: 'road', return: 'ship', split: 'split', philippi: 'chain', athens: 'column', corinth: 'needle', ephesus: 'crowd', miletus: 'lamp', caesarea: 'hour', storm: 'wave', rome: 'arch' };
const icCache = {};
function iconOf(ep) {
  if (icCache[ep]) return icCache[ep]; const c = document.createElement('canvas'); c.width = 22; c.height = 22; const q = c.getContext('2d'); const F = (col, x, y, w = 1, h = 1) => { q.fillStyle = col; q.fillRect(x, y, w, h); };
  const bg = { light: '#2a3a5a', hands: '#3a2a3a', stone: '#4a3a2a', bread: '#4a3a24', road: '#3a4a2a', ship: '#1e4a6a', split: '#3a2a2a', philippi: '#1a1c24', chain: '#1a1c24', column: '#3a4a6a', needle: '#3a2a20', crowd: '#5a4a2a', lamp: '#1a2440', hour: '#2a2a3a', wave: '#14263a', arch: '#4a3a2a' }[ICON[ep]] || '#17344a';
  F(bg, 0, 0, 22, 22); F('rgba(255,255,255,.08)', 0, 0, 22, 8);
  switch (ICON[ep]) {
    case 'light': for (let i = 0; i < 6; i++) F('#fff3c4', 10, 1 + i * 2, 2, 1); F('#fff3c4', 6, 4, 10, 1); F('#ffe2a8', 4, 8, 14, 2); F('#8a5a3a', 7, 16, 8, 3); F('#d8a07a', 15, 16, 3, 3); break;
    case 'hands': F('#d8a07a', 3, 10, 7, 4); F('#e2b48c', 12, 10, 7, 4); F('#d8a07a', 9, 11, 4, 2); F('#5a6a4a', 1, 12, 3, 6); F('#6a4a6a', 18, 12, 3, 6); break;
    case 'stone': F('#8a8070', 4, 12, 6, 5); F('#a89a80', 4, 12, 6, 1); F('#7a7060', 12, 10, 6, 6); F('#a89a80', 12, 10, 6, 1); F('#8a5a3a', 9, 3, 4, 7); F('#d8a07a', 9, 1, 4, 3); break;
    case 'bread': F('#c98f4a', 4, 9, 14, 7); F('#e0b06a', 5, 8, 12, 2); F('#8a5a2a', 7, 11, 1, 3); F('#8a5a2a', 11, 11, 1, 3); F('#8a5a2a', 15, 11, 1, 3); break;
    case 'road': F('#c9ae80', 0, 14, 22, 8); F('#e6d3ac', 8, 14, 6, 8); F('#6f8a52', 2, 6, 5, 5); F('#5a4430', 4, 11, 1, 3); F('#f7c27a', 15, 4, 4, 4); break;
    case 'ship': F('#2c5f7e', 0, 15, 22, 7); F('#5a3a22', 3, 13, 16, 3); F('#3a2a1a', 10, 2, 1, 11); F('#efe6d2', 5, 3, 5, 9); F('#efe6d2', 11, 4, 4, 8); F('#a8423a', 5, 7, 5, 1); break;
    case 'split': F('#8a5a3a', 3, 8, 5, 8); F('#d8a07a', 4, 5, 3, 3); F('#4a6a4a', 14, 8, 5, 8); F('#d8a07a', 15, 5, 3, 3); F('#e48a6a', 10, 6, 2, 10); break;
    case 'chain': case 'philippi': for (let x = 2; x < 20; x += 4) F('#5a5e68', x, 2, 2, 18); F('#ffe2a8', 9, 9, 4, 4); F('#f4ecdd', 13, 5, 1, 5); F('#f4ecdd', 13, 5, 3, 1); break;
    case 'column': F('#ece4d0', 2, 4, 18, 2); F('#ece4d0', 4, 6, 3, 12); F('#ece4d0', 10, 6, 3, 12); F('#ece4d0', 16, 6, 3, 12); F('#d8ccb4', 2, 18, 18, 2); F('#ece4d0', 5, 1, 12, 3); break;
    case 'needle': F('#3a3430', 2, 6, 18, 12); F('#e2b65c', 4, 11, 3, 1); F('#e2b65c', 9, 11, 3, 1); F('#e2b65c', 14, 11, 3, 1); F('#d8d8d8', 16, 2, 1, 9); F('#c9a14e', 15, 2, 3, 1); break;
    case 'crowd': for (let i = 0; i < 8; i++) { const x = 1 + (i * 5) % 20, y = 8 + (i % 2) * 5; F(['#8a3a2a', '#3f6f8a', '#6a8a4a', '#a87a3a'][i % 4], x, y, 3, 5); F('#d8a07a', x, y - 2, 3, 2); } F('#d8a07a', 3, 2, 1, 4); F('#d8a07a', 18, 2, 1, 4); break;
    case 'lamp': F('#8a6a4a', 7, 13, 8, 3); F('#a8845a', 6, 12, 10, 1); F('#f7d27a', 10, 7, 2, 5); F('#fff1b0', 10, 6, 2, 2); F('rgba(255,210,130,.25)', 4, 2, 14, 14); break;
    case 'hour': F('#c9a14e', 5, 2, 12, 2); F('#c9a14e', 5, 18, 12, 2); F('#e8dcc0', 7, 4, 8, 5); F('#e8dcc0', 9, 9, 4, 4); F('#e8dcc0', 7, 13, 8, 5); F('#d8b46a', 8, 14, 6, 4); F('#d8b46a', 10, 10, 2, 3); break;
    case 'wave': F('#24485a', 0, 10, 22, 12); F('#4a88a6', 2, 9, 6, 2); F('#4a88a6', 12, 12, 7, 2); F('#e8f4f8', 3, 8, 3, 1); F('#e8f4f8', 14, 11, 3, 1); F('#f4ecdd', 9, 2, 2, 2); F('#ffffff', 16, 1, 1, 6); break;
    case 'arch': F('#cdbd9c', 2, 4, 18, 16); F('#7a6a52', 7, 10, 8, 10); F('#7a6a52', 8, 8, 6, 2); F('#a8423a', 1, 3, 20, 2); F('#e8e0cc', 3, 6, 2, 12); F('#e8e0cc', 17, 6, 2, 12); break;
  }
  return (icCache[ep] = c.toDataURL());
}

/* ---------- 처음 화면 ---------- */
function home() {
  const P = prog(), M = get(MK, {}); show('home');
  const doneN = CH.filter((c) => P.done[c.ep]).length;
  const visited = [...new Set(CH.filter((c) => P.done[c.ep]).flatMap((c) => c.route.filter((r) => r[0] !== '@').map((r) => r.replace('~', ''))))];
  const past = CH.filter((c) => P.done[c.ep]).map((c) => c.route);
  const next = CH.findIndex((c) => !P.done[c.ep]);
  const meH = M.me || {}; mapLoop((t) => PaulWorld.draw($('homeMap'), { t, past, visited, me: meH, z: 0, ws: 2, ...(next >= 0 ? { route: [CH[next].route[0]], p: 0 } : {}), now: next >= 0 ? lastCity(CH[next]) : 'rome', cities: ['jerusalem', 'damascus', 'antioch', 'lystra', 'philippi', 'athens', 'corinth', 'ephesus', 'caesarea', 'malta', 'rome'], labels: ['jerusalem', 'antioch', 'ephesus', 'athens', 'philippi', 'malta', 'rome'] }));
  const fr = $('friends'); fr.innerHTML = ''; for (const f of Object.values(FRIENDS)) { const s = el('span', ''); const im = el('img', 'av'); im.src = avatarOf(f); im.alt = ''; const fid = Object.keys(FRIENDS).find((k) => FRIENDS[k] === f); const nDone = CH.filter((c) => FRAME[c.ep] && FRAME[c.ep].f === fid && P.done[c.ep]).length + (P.done.rome ? 1 : 0); const stt = (STATUS[fid] || [])[Math.min(nDone, (STATUS[fid] || ['']).length - 1)]; const tx = el('div', 'frt'); const l1 = el('div'); l1.append(el('b', 'fn', f.n), el('em', 'bn', f.b), document.createTextNode(` · ${f.about}`)); tx.appendChild(l1); if (stt) tx.appendChild(el('i', 'fst', '“' + stt + '”')); s.append(im, tx); s.style.borderColor = f.c; fr.appendChild(s); }
  $('who').textContent = M.me ? `${titleNow(P)} ${M.me.name}` + (doneN ? ` · ${N}장 가운데 ${doneN}장을 걸었어요` : '') : '';
  $('prog').innerHTML = `<span>${doneN}/${N}장</span><div class="bar"><i style="width:${Math.round(doneN / N * 100)}%"></i></div>`;
  const ST = get('paul-stars', {}); const PLAYK = (ep) => (typeof STORY !== 'undefined' && STORY[ep]) ? new Set(STORY[ep].seq.filter((x) => x && x.play).map((x) => x.play)) : null;
  const starN = Object.entries(ST).reduce((a, [ep, e]) => { const ok = PLAYK(ep); return a + Object.entries(e || {}).reduce((x, [k, y]) => x + ((!ok || ok.has(k)) ? Math.min(3, +y || 0) : 0), 0); }, 0);
  const sp = $('stamps'); sp.innerHTML = ''; const sh = el('div', 'sth'); sh.append(el('b', '', '여정 배지 ›'), el('span', '', `${doneN}/${N}` + (starN ? ` · 놀이 별 ★ ${starN}` : ''))); sp.appendChild(sh);
  sp.onclick = badges; sp.setAttribute('role', 'button'); sp.setAttribute('aria-label', '여정 배지와 마을 지도 보기'); const sg = el('div', 'stg'); CH.forEach((c, i) => { const tr = tierOf(c.ep); const d = el('div', 'stp' + (P.done[c.ep] ? ' on' : '') + (tr === 2 ? ' g' : tr === 1 ? ' s' : '')); const im = el('img'); im.src = iconOf(c.ep); im.alt = ''; d.append(im, el('small', '', String(i + 1))); d.title = `${i + 1}장 ${c.name}` + (P.done[c.ep] ? ' · 도장 받음' : ''); sg.appendChild(d); }); sp.appendChild(sg);
  const mb = $('mainBtns'); mb.innerHTML = '';
  if (next < 0) { const t = el('div', 'box'); t.innerHTML = '<b>바오로의 길을 끝까지 걸었어요!</b><p class="mut" style="margin-top:4px">수첩에서 내 여정 카드를 만들어 보거나, 원하는 장을 골라 다른 선택으로 다시 걸어 보세요.</p>'; mb.appendChild(t); }
  else { const b = el('button', 'btn', doneN || P.started ? `이어서 걷기 · ${next + 1}장 ${CH[next].name}` : '여정 시작하기'); b.onclick = () => begin(next); mb.appendChild(b); }
  const more = el('div', 'morebtns');
  { const b = el('button', 'btn ghost', '프롤로그 · 회심 전의 사울 (1분 영상)'); b.onclick = () => openFrame('story/index.html?id=damascus&embed=1&prologue=1'); if (doneN || P.started) more.appendChild(b); }
  const nb = notebookData(); if (nb.length) { const b = el('button', 'btn ghost', `말씀 수첩 · ${nb.length}장의 기록`); b.onclick = notebook; more.appendChild(b); }
  { const b = el('button', 'btn ghost', '🏆 미니게임 모음 · 이번 달 순위 겨루기'); b.onclick = () => { cancelAnimationFrame(loop); miniAlbum(); }; more.appendChild(b); }
  { const b = el('button', 'btn ghost', '모임용 나눔지 · 장마다 함께 나눌 질문'); b.onclick = nanumSheet; more.appendChild(b); }
  if (typeof DEX !== 'undefined') { const st = dexState(); const nw = DEX.filter((d) => st.has(d.k) && !(st.seen || {})[d.k]).length; const b = el('button', 'btn ghost', `사도행전 인물 도감 · ${st.n}/${DEX.length}${nw ? ` · 새 카드 ${nw}` : ''}`); b.onclick = dex; more.appendChild(b); }
  { const op = ALBUM.filter((a) => P.done[a[0]]).length; if (op) { const b = el('button', 'btn ghost', `찬미가 앨범 · ${op}/${ALBUM.length}곡 · 리듬 게임 다시 부르기`); b.onclick = album; more.appendChild(b); } }
  if (doneN || P.started) { const b = el('button', 'btn ghost', '처음부터 새 여정'); b.onclick = () => show('confirm'); more.appendChild(b); }
  { const b = el('button', 'btn ghost', '기록 옮기기 · 다른 휴대폰으로 배지와 진행 가져가기'); b.onclick = backupUI; more.appendChild(b); }
  { const shDef = '1'; let sh = shDef === '1'; try { sh = (localStorage.getItem('paul-short') || shDef) === '1'; } catch (e) {} const b = el('button', 'btn ghost', sh ? '이야기 길이 · 짧게 (눌러서 전체 대사로)' : '이야기 길이 · 전체 대사 (눌러서 짧게)'); b.onclick = () => { try { localStorage.setItem('paul-short', sh ? '0' : '1'); } catch (e) {} sh = !sh; b.textContent = sh ? '이야기 길이 · 짧게 (눌러서 전체 대사로)' : '이야기 길이 · 전체 대사 (눌러서 짧게)'; }; more.appendChild(b); }
  if (more.children.length) { const dt = el('details', 'more'); const sm = el('summary', '', `더 보기 · 미니게임 · 수첩 · 도감 · 앨범`); dt.append(sm, more); mb.appendChild(dt); }
  const L = $('chList'); L.innerHTML = '';
  let part = -1;
  CH.forEach((c, i) => {
    if (c.part !== part) { part = c.part; L.appendChild(el('div', 'part', PARTS[part])); }
    const done = P.done[c.ep], now = i === next, fr2 = FRAME[c.ep] && FRIENDS[FRAME[c.ep].f];
    const b = el('button', 'ch' + (done ? ' done' : '') + (now ? ' now' : ''));
    const a = P.acts[c.ep];
    b.innerHTML = `<img class="ic" alt="" src="${iconOf(c.ep)}"><span><b></b><small></small>${a ? '<small style="color:#ffe2a8"></small>' : ''}</span>${fr2 ? `<img class="fav" alt="" src="${avatarOf(fr2)}">` : ''}<span class="st">${done ? '✓ 다시' : now ? '지금 여기' : '걷기'}</span>`;
    b.querySelector('b').textContent = `${i + 1}. ${c.name}`; b.querySelectorAll('small')[0].textContent = `${c.cite} · ${fr2 ? fr2.n + '의 고민' : '모두의 이야기'} · 약 ${MIN[c.ep] || 10}분`; if (a) b.querySelectorAll('small')[1].textContent = '다짐 · ' + a;
    b.setAttribute('aria-label', `${i + 1}장 ${c.name}, ${done ? '다 걸음, 다시 걷기' : now ? '지금 걸을 차례' : '걷기'}`);
    b.onclick = () => begin(i, done); L.appendChild(b);
  });
  $('homeLink').style.display = /^\/(preview\/)?game/.test(location.pathname) ? 'block' : 'none';
}



/* ---------- 여정 배지: 장을 마치면 회색 마을에 색이 돌아오고 배지(금/은)를 받는다 ---------- */
const VBG = { damascus: 'road', jerusalem: 'city', lystra: 'city', derbe: 'road', antioch: 'city', return: 'harbor', split: 'room', philippi: 'prison', athens: 'agora', corinth: 'workshop', ephesus: 'theatre', miletus: 'upper', caesarea: 'room', storm: 'storm', rome: 'rome' };
const BNAME = { damascus: '빛의 배지', jerusalem: '맞잡은 손 배지', lystra: '일어섬 배지', derbe: '나눈 빵 배지', antioch: '다시 걷는 길 배지', return: '열린 문 배지', split: '화해 배지', philippi: '풀린 사슬 배지', athens: '알지 못하는 신 배지', corinth: '천막 바늘 배지', ephesus: '군중 속 용기 배지', miletus: '등불 배지', caesarea: '기다림 배지', storm: '닻 배지', rome: '달릴 길 배지' };
/* 짧게 보기(기본)에선 이야기 화면과 같이 줄인 하루 탐색 기준으로 금 배지를 매긴다 (story/short.js) */
const shortOn = () => { try { return (localStorage.getItem('paul-short') || '1') === '1' && !!(window.PaulShort && PaulShort.dayShort); } catch (e) { return false; } };
const dayG = (D) => (D.acts > 1 && shortOn() ? PaulShort.dayShort(D) : D);
function tierOf(ep) {
  const P = prog(); if (!P.done[ep]) return 0; if (typeof STORY === 'undefined' || !STORY[ep]) return 1;
  const ch = (get('paul-story-' + ep, {}) || {}).ch || {}; let ok = true, tk = 0, tw = 0;
  for (const x of STORY[ep].seq) { if (!x || typeof x !== 'object') continue; if (x.day) { if ((+ch[x.day.key || 'hearts'] || 0) < dayG(x.day).need) ok = false; } if (x.talk && x.talk.key && !/^arm_/.test(x.talk.key)) { tk++; if (ch[x.talk.key]) tw++; } }
  return ok && (tk === 0 || tw >= Math.ceil(tk / 2)) ? 2 : 1;
}
// 은 배지 장에서 금까지 남은 것(하루 일과 목표·말씀 카드 대화)
function goldMiss(ep) {
  if (typeof STORY === 'undefined' || !STORY[ep]) return []; const ch = (get('paul-story-' + ep, {}) || {}).ch || {}; const out = []; let tk = 0, tw = 0;
  for (const x of STORY[ep].seq) { if (!x || typeof x !== 'object') continue; if (x.day) { const D = dayG(x.day); if ((+ch[D.key || 'hearts'] || 0) < D.need) out.push(`${D.title || '하루 일과'}: ${D.goal || '목표 채우기'}`); } if (x.talk && x.talk.key && !/^arm_/.test(x.talk.key)) { tk++; if (ch[x.talk.key]) tw++; } }
  const tn = Math.ceil(tk / 2); if (tk && tw < tn) out.push(`말씀 카드 대화 ${tn}번 성공 (지난번 ${tw}번)`); return out;
}
function badgeEl(ep, tier, cls) { const b = el('div', 'badge ' + (tier === 2 ? 'g' : tier === 1 ? 's' : 'off') + (cls ? ' ' + cls : '')); const im = el('img'); im.src = iconOf(ep); im.alt = ''; b.appendChild(im); return b; }
function badges() {
  show('badges'); if (window.PaulSFX) PaulSFX.play('page', .4);
  const P = prog(), M = get(MK, {}), me = M.me || {}; const tiers = CH.map((c) => tierOf(c.ep)); const gold = tiers.filter((x) => x === 2).length, got = tiers.filter(Boolean).length;
  let hearts = 0; for (const c of CH) { const ch = (get('paul-story-' + c.ep, {}) || {}).ch || {}; for (const [k, v] of Object.entries(ch)) if (/^h_/.test(k) && v) hearts++; }
  const R = get('paul-rhythm', {}); const grades = Object.values(R).flatMap((r) => Object.values(r || {}).map((x) => x && x.grade)).filter(Boolean); const sN = grades.filter((g) => g === 'S').length;
  const card = $('bCard'); card.innerHTML = ''; const bin = el('div', 'bin'); const av = el('img'); av.alt = ''; { const src = new Image(); src.onload = () => { try { const c2 = document.createElement('canvas'); c2.width = src.naturalWidth; c2.height = src.naturalHeight; const q2 = c2.getContext('2d'); q2.drawImage(src, 0, 0); const id = q2.getImageData(0, 0, c2.width, c2.height), d = id.data, hx = parseInt((me.robe || '#3f6f8a').slice(1), 16), tr = hx >> 16, tg = (hx >> 8) & 255, tb = hx & 255, tl = (tr * .3 + tg * .59 + tb * .11) || 1;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 20) continue; const r = d[i], g2 = d[i + 1], b2 = d[i + 2], mx = Math.max(r, g2, b2), mn = Math.min(r, g2, b2); if (mx - mn < 18) continue; let h = 0; if (mx === g2) h = 60 * ((b2 - r) / (mx - mn)) + 120; else if (mx === r) h = 60 * ((g2 - b2) / (mx - mn)); else h = 60 * ((r - g2) / (mx - mn)) + 240; if (h < 0) h += 360; if (h < 65 || h > 175) continue; const l = (r * .3 + g2 * .59 + b2 * .11) / tl; d[i] = Math.min(255, tr * l); d[i + 1] = Math.min(255, tg * l); d[i + 2] = Math.min(255, tb * l); }
    q2.putImageData(id, 0, 0); av.src = c2.toDataURL(); } catch (e) { av.src = src.src; } }; src.src = `spr/${me.g === 'f' ? 'me_f' : 'me_m'}_idle.png`; }
  const tx = el('div'); tx.appendChild(el('b', '', `${me.name || '동행자'}`)); tx.appendChild(el('small', '', `${titleNow(P)} · 걸은 장 ${got}/${N}`)); tx.appendChild(el('small', '', `배지 ${got}개 (금 ${gold} · 은 ${got - gold}) · 마음을 연 사람 ${hearts}명`)); if (grades.length) tx.appendChild(el('small', '', `찬미가 리듬 S등급 ${sN}곡`));
  bin.append(av, tx); card.appendChild(bin);
  const cs = $('bCase'); cs.innerHTML = ''; CH.forEach((c, i) => { const d = el('div', 'bs'); d.append(badgeEl(c.ep, tiers[i]), el('span', '', String(i + 1))); d.title = `${i + 1}장 ${c.name} · ${tiers[i] ? BNAME[c.ep] : '아직 받지 못한 배지'}`; cs.appendChild(d); });
  { const ap = $('bArm'); if (ap && window.PaulArmor) { ap.innerHTML = ''; const gc = (ep) => (get('paul-story-' + ep, {}) || {}).ch || {}; const sts = PaulArmor.LIST.map((x) => PaulArmor.state(x.id, gc)), got = sts.filter(Boolean).length, sh = sts.filter((x) => x === 2).length;
      const hd = el('div', 'arm-hd'); hd.append(el('b', '', '하느님의 무기'), el('span', '', `${got}/6` + (sh ? ` · 빛나는 조각 ${sh}` : ''))); ap.appendChild(hd);
      const row = el('div', 'arm-slots'); PaulArmor.LIST.forEach((x, i) => { const d = el('div', 'arm-sl' + (sts[i] === 2 ? ' on' : '')); const im = el('img'); im.src = PaulArmor.icon(x.id, sts[i], 3); im.alt = ''; d.append(im, el('small', '', sts[i] ? x.name : '?')); d.title = `${x.name} · ${x.who}`; row.appendChild(d); }); ap.appendChild(row);
      ap.appendChild(el('p', 'arm-note', got === 6 ? '여섯 군인에게서 하느님의 무기를 모두 받았어요. (에페 6,13-17)' : '바오로가 만난 군인 여섯 명의 고민에 말씀으로 답하면, 조각을 하나씩 받아요. (에페 6,13-17)')); } }
  const vg = $('vGrid'); vg.innerHTML = ''; const next = CH.findIndex((c) => !P.done[c.ep]);
  CH.forEach((c, i) => { const b = el('button', 'vt' + (tiers[i] ? ' on' : '') + (i === next ? ' now' : '')); b.type = 'button'; const im = el('img', 'v'); im.src = `bg/${VBG[c.ep] || 'road'}.png`; im.alt = ''; b.appendChild(im);
    const gm = tiers[i] === 1 ? goldMiss(c.ep) : []; if (tiers[i]) b.appendChild(badgeEl(c.ep, tiers[i])); else b.appendChild(el('span', 'vq', i === next ? '다음 마을' : '빈 마을'));
    if (gm.length) { const t = el('span', 'vgo', `금까지 ${gm.length}`); b.appendChild(t); b.title = '금 배지까지 — ' + gm.join(' / '); }
    b.appendChild(el('span', 'vn', `${i + 1}. ${c.name}`)); b.setAttribute('aria-label', `${i + 1}장 ${c.name}${tiers[i] ? ', ' + (tiers[i] === 2 ? '금' : '은') + ' 배지' : ', 아직 빈 마을'}${gm.length ? ', 금 배지까지 남은 것: ' + gm.join(', ') : ''}`); b.onclick = () => begin(i, !!P.done[c.ep]); vg.appendChild(b); });
  $('bgBack').onclick = home;
}
function badgePop(ep) { return new Promise((res) => { const t = tierOf(ep); if (!t) return res(); const box = $('bPop'), bb = $('bpBadge'); bb.innerHTML = ''; bb.appendChild(badgeEl(ep, t)); $('bpN').textContent = BNAME[ep] || '배지';
  const i = CH.findIndex((c) => c.ep === ep); $('bpT').textContent = `${i + 1}장 ${CH[i].name} 마을에 색이 돌아왔어요. ` + (t === 2 ? '목표만큼 마음을 열어 금 배지를 받았어요!' : '은 배지예요. 다시 걸으면 금 배지까지 — ' + (goldMiss(ep).join(' · ') || '더 많은 마음 열기'));
  box.hidden = false; if (window.PaulSFX) try { PaulSFX.play('stamp', .6); } catch (e) {} $('bpClose').onclick = () => { box.hidden = true; res(); }; setTimeout(() => $('bpClose').focus(), 60); }); }

/* ---------- 기록 옮기기: 진행·배지를 코드로 내보내고 가져오기 ---------- */
function backupUI() {
  const keys = Object.keys(localStorage).filter((k) => /^paul-/.test(k) && !/sound|opt$/.test(k)); const data = {}; for (const k of keys) data[k] = localStorage.getItem(k);
  const code = 'PAUL1:' + btoa(unescape(encodeURIComponent(JSON.stringify(data))));
  const nDone = (pk) => { try { return Object.keys((JSON.parse(pk || 'null') || {}).done || {}).length; } catch (e) { return 0; } };
  const myDone = nDone(localStorage.getItem(PK));
  const wrap = el('div', 'bpop'); wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', '기록 옮기기'); const c = el('div', 'bpc'); c.appendChild(el('div', 'kick', '기록 옮기기'));
  c.appendChild(el('small', '', '① 이 휴대폰: "코드 복사"를 눌러 카톡 나와의 채팅 등에 붙여 두세요. ② 새 휴대폰: 코드를 복사해 온 뒤 "붙여넣기", 그다음 "가져오기"를 누르세요.'));
  const ta = el('textarea'); ta.value = code; ta.setAttribute('aria-label', '기록 옮기기 코드'); ta.spellcheck = false; ta.style.cssText = 'width:100%;height:90px;font-size:16px;line-height:1.35;word-break:break-all;border-radius:8px;background:#0b1b27;color:#cfe;border:1px solid #2e5470;padding:6px'; c.appendChild(ta);
  const msg = el('div', ''); msg.setAttribute('aria-live', 'polite'); msg.style.cssText = 'min-height:0;font-size:14px;line-height:1.45;color:#ffe2a8'; c.appendChild(msg);
  const say = (t) => { msg.textContent = t; };
  const row = el('div', ''); row.style.cssText = 'display:flex;gap:8px;width:100%';
  const cp = el('button', 'btn', '코드 복사'); cp.onclick = async () => { try { await navigator.clipboard.writeText(code); } catch (e) { ta.value = code; ta.select(); try { document.execCommand('copy'); } catch (e2) {} } cp.textContent = '복사했어요!'; say(''); };
  const ps = el('button', 'btn ghost', '붙여넣기'); ps.onclick = async () => { let v = ''; try { v = (await navigator.clipboard.readText() || '').trim(); } catch (e) {} if (v) { ta.value = v; say(v.startsWith('PAUL1:') ? '코드를 붙여 넣었어요. "가져오기"를 누르세요.' : '복사한 글이 기록 코드가 아니에요. PAUL1: 로 시작하는 코드를 복사해 오세요.'); } else { ta.value = ''; ta.focus(); say('칸을 길게 눌러 붙여 넣으세요.'); } armed = false; im.textContent = '가져오기'; };
  cp.style.flex = ps.style.flex = '1'; row.append(cp, ps); c.appendChild(row);
  let armed = false;
  const im = el('button', 'btn', '가져오기'); im.style.width = '100%';
  ta.oninput = () => { armed = false; im.textContent = '가져오기'; };
  im.onclick = () => { const v = ta.value.trim(); if (v === code) { say('새 휴대폰에서 다른 휴대폰의 코드를 붙여 넣은 뒤 누르세요.'); ta.focus(); return; }
    let d; try { if (!v.startsWith('PAUL1:')) throw 0; d = JSON.parse(decodeURIComponent(escape(atob(v.slice(6))))); if (!d || typeof d !== 'object') throw 0; } catch (e) { say('코드가 올바르지 않아요. 처음부터 끝까지 빠짐없이 복사했는지 확인해 주세요.'); return; }
    const theirs = nDone(d[PK]);
    if (!armed && myDone > 0 && theirs < myDone) { armed = true; im.textContent = '그래도 가져오기'; say(`이 휴대폰은 ${myDone}장, 코드는 ${theirs}장까지 걸었어요. 가져오면 이 휴대폰 기록이 코드 기록으로 바뀌어요. 그래도 가져오려면 한 번 더 누르세요.`); return; }
    let n = 0; for (const [k, val] of Object.entries(d)) if (/^paul-/.test(k) && typeof val === 'string') { try { localStorage.setItem(k, val); n++; } catch (e) {} }
    im.textContent = `${n}개 기록을 가져왔어요`; say(`${theirs}장까지 걸은 기록이에요.`); setTimeout(() => { wrap.remove(); home(); }, 1100); };
  c.appendChild(im);
  const x = el('button', 'btn ghost', '닫기'); x.onclick = () => { wrap.remove(); if (document.querySelector('.scr.on#' + BASE_SCR())) markOut(); }; c.appendChild(x); wrap.appendChild(c); document.body.appendChild(wrap); markIn();
  ta.onfocus = () => { if (ta.value === code) ta.select(); };
}

/* ---------- 미니게임 모음 (?mini=1): 리듬 말고 모든 놀이를 바로 해 보기 ---------- */
/* 놀이 이름·태그·썸네일은 놀이 파일마다 적은 정보(PAUL_MINI_META)에서 온다. 여기는 놀이 파일이 없는 '말씀 잇기'만. */
const MNAME = { sort: '말씀 잇기' }, MINFO = { sort: { tag: ['손가락으로 잇기', '⏱ 이번 달 순위'], t: '약 1분' } }, MTHUMB = {};
function miniMeta() { const M = window.PAUL_MINI_META || {}; for (const k in M) { const m = M[k];
    if (m.alias || m.name) MNAME[k] = m.alias || m.name; if (m.thumb) MTHUMB[k] = m.thumb;
    const tag = []; if (m.screen) tag.push(m.screen); if (m.rank !== 0) tag.push(m.kind === '시간' ? '⏱ 이번 달 순위' : '🏅 이번 달 순위'); MINFO[k] = { tag, t: m.t || '' }; }
  return M; }
function miniAlbum() {
  show('album'); stat('mini', 'list'); if (window.PaulSFX) PaulSFX.play('page', .4); if ($('alK')) $('alK').textContent = '바로 하는 놀이';
  $('alT').textContent = '바오로의 길 · 미니게임 모음'; $('alSub').textContent = '이야기 속 놀이를 바로 해 볼 수 있어요. 별은 지금까지 받은 가장 좋은 점수예요. 찬미가 리듬 게임은 따로 있어요.';
  $('alBack').textContent = '바오로의 길 이야기로 들어가기'; $('alBack').onclick = () => { location.href = location.pathname; };
  const L = $('alList'); L.innerHTML = '';
  if (typeof STORY === 'undefined') return;
  let SS = {}; try { SS = JSON.parse(localStorage.getItem('paul-stars') || '{}'); } catch (e) {}
  const all = [];
  CH.forEach((c, i) => { const seq = (STORY[c.ep] && STORY[c.ep].seq) || []; const cnt = {};
    seq.forEach((x) => { if (!x || !x.play || x.play === 'rhythm' || x.skip) return; const idx = cnt[x.play] = (cnt[x.play] === undefined ? 0 : cnt[x.play] + 1); all.push({ c, i, x, idx }); }); });
  // 명예의 전당: 게임별 이번 달 1등(매달 1일 새로)
  /* 명예의 전당 줄: 놀이 파일의 정보(order 순서) + 찬미 리듬. 이름은 놀이 파일의 name. */
  const MM = Object.assign({ rhythm: { name: '찬미 리듬', order: 19 } }, miniMeta()); const FG = Object.entries(MM).filter(([, m]) => m.rank !== 0)
    .sort((a, b) => (a[1].order || 99) - (b[1].order || 99)).flatMap(([k, m]) => m.fame || [[m.rank || k, m.name || k]]);
  const fame = el('div', 'fame'); fame.appendChild(el('b', 'fh', '🏆 이번 달 명예의 전당')); const fl = el('div', 'fl', '불러오는 중…'); fame.appendChild(fl); L.appendChild(fame);
  const fameFail = () => { fl.innerHTML = ''; fl.appendChild(el('div', 'fe', '지금은 불러올 수 없어요. 인터넷 연결을 확인해 주세요.')); const rb = el('button', 'frt', '명예의 전당 다시 불러오기'); rb.type = 'button'; rb.onclick = loadFame; fl.appendChild(rb); };
  function loadFame() { fl.textContent = '불러오는 중…'; const fn0 = fame.querySelector('.fn'); if (fn0) fn0.remove();
  Promise.race([fetch('https://script.google.com/macros/s/AKfycbx-gFHU_phfT2KEgMIQEc4lPIZOSdz-cL_owQ6GxwQPAzwPcaYzNXo9fV_eUXAQ2n99/exec', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ type: 'rank', fame: 1, id: (() => { try { return localStorage.getItem('paul-rank-id') || ''; } catch (e) { return ''; } })() }) }).then((r) => r.json()).catch(() => null), new Promise((ok) => setTimeout(() => ok(null), 12000))]).then((r) => {
    fl.innerHTML = ''; if (!r || !r.ok) { fameFail(); return; }
    const FW = [['wjerusalem', '말씀 잇기 · 바르나바'], ['wsplit', '말씀 잇기 · 두 사람'], ['wathens', '말씀 잇기 · 아테네'], ['wmiletus', '말씀 잇기 · 작별'], ['wrome', '말씀 잇기 · 달릴 길'], ['wreturn', '말씀 잇기 · 안티오키아']].filter(([g]) => r.fame && r.fame[g]);
    /* 이달의 전체 순위(모든 놀이 합산) — 매달 1~3등 선물 */
    { const O = r.overall; const ov = el('div', 'fov'); ov.appendChild(el('b', 'fovh', '🎁 이달의 전체 순위 · 1~3등 선물'));
      if (!O || !O.top || !O.top.length) ov.appendChild(el('div', 'fe', '아직 기록이 없어요. 놀이를 하고 순위에 올리면 모든 놀이 점수를 합쳐 순위를 매겨요.'));
      else { O.top.slice(0, 5).forEach((t, i) => { const row = el('div', 'fr' + (t.me ? ' me' : '')); row.appendChild(el('span', 'fg', ['🥇', '🥈', '🥉'][i] || `${i + 1}등`)); const w = el('span', 'fw'); w.appendChild(el('b', '', t.n)); if (t.c) w.appendChild(el('small', '', t.c)); row.appendChild(w); const sc = el('span', 'fs', `${t.s}점`); if (t.gs != null) sc.title = `놀이 ${t.gs} · 이야기 ${t.ps || 0}`; row.appendChild(sc); if (t.gs != null) w.appendChild(el('small', '', `놀이 ${t.gs} · 이야기 ${t.ps || 0}`)); ov.appendChild(row); });
        if (O.mine > 5) ov.appendChild(el('div', 'fr me', `내 순위 ${O.mine}등 · ${O.mineS}점`)); }
      ov.appendChild(el('small', 'fn', '놀이 점수: 놀이마다 1등 기록을 100점으로 놓고 내 기록을 비율로 더해요(달리기는 단계 중 가장 좋은 것, 말씀 잇기는 판마다 절반). 이야기 점수: 끝낸 장 20점 · 금 배지 6점 · 말씀 카드 3점 · 놀이 별 1.5점. 놀이 기록을 한 번 올리면 장을 끝낼 때마다 이야기 점수가 저절로 올라가요.')); fl.appendChild(ov); }
    const anyTop = FG.some(([g]) => r.fame && r.fame[g]) || FW.length;
    if (!anyTop) fl.appendChild(el('div', 'fe', '아직 이번 달 1등이 없어요. 아래 놀이로 첫 주인공이 되어 보세요!'));
    else FG.concat(FW).forEach(([g, nm]) => { const t = r.fame && r.fame[g], row = el('div', 'fr'); row.appendChild(el('span', 'fg', nm));
      if (t) { const w = el('span', 'fw'); w.appendChild(el('b', '', `🥇 ${t.n}`)); if (t.c) w.appendChild(el('small', '', t.c)); row.appendChild(w); row.appendChild(el('span', 'fs', t.p != null ? `${t.p}점` : `${Number(t.s).toFixed(1)}초`)); }
      else row.appendChild(el('span', 'fw none', '아직 없음 · 첫 1등 도전!'));
      fl.appendChild(row); });
    fame.appendChild(el('small', 'fn', `${r.reset}에 새로 시작해요`)); }).catch(fameFail); }
  loadFame();
  /* 2026-12-27 새 놀이 15개(story/minis.js): 장마다 하나씩 — 맨 위에 따로 모음 */
  const NEW = []; try { if (window.PAUL_MINI_AT) CH.forEach((c, i) => { const m = window.PAUL_MINI_AT[c.ep]; if (m) NEW.push({ c, i, x: m.step, idx: 0 }); }); } catch (e) {}
  const groups = [['✨ 새 놀이 15개', '장마다 하나씩 새로 만든 놀이예요. 30초 안팎, 해 보고 느낌을 알려 주세요.', NEW], ['몸으로 하는 놀이', '달리고, 다리를 놓고, 몰래 걷고, 계단을 올라요.', all.filter((g) => g.x.play !== 'sort')], ['말씀 잇기', '장마다 그날 들은 말씀을 이어 맞춰요.', all.filter((g) => g.x.play === 'sort')]];
  for (const [ht, hs, list] of groups) { if (!list.length) continue;
    const h = el('div', 'alh'); h.appendChild(el('b', '', ht)); h.appendChild(el('small', '', hs)); L.appendChild(h);
    list.forEach(({ c, i, x, idx }, n) => {
      const b = el('button', 'al'); b.type = 'button'; const im = el('img'); const tb = MTHUMB[x.play] || (x.bg && /^[a-z0-9]+$/.test(x.bg) ? x.bg : (VBG[c.ep] || 'road')); im.src = `bg/${tb}.png`; im.onerror = () => { im.src = `bg/${VBG[c.ep] || 'road'}.png`; }; im.alt = ''; b.appendChild(im);
      const tx = el('span', 'tx'); const nm = x.play === 'sort' && (x.title || '') === '말씀 잇기' ? c.name : (x.title || MNAME[x.play] || '미니게임');
      tx.appendChild(el('b', '', `${n + 1}. ${nm}`)); tx.appendChild(el('small', '', `${i + 1}장 ${c.name}${x.cite ? ' · ' + x.cite : ''}`));
      const inf = MINFO[x.play] || (window.PaulMinis && window.PaulMinis[x.play] ? { tag: ['새 놀이'], t: '약 30초' } : { tag: [] }); const gs = el('span', 'gs'); for (const t of inf.tag) gs.appendChild(el('span', '', t)); if (inf.t) gs.appendChild(el('span', '', inf.t)); tx.appendChild(gs);
      const sv = (SS[c.ep] || {})[x.play] || 0; const sr = el('span', 'stars' + (sv ? '' : ' none'), sv ? '★'.repeat(sv) + '☆'.repeat(3 - sv) : '☆☆☆'); b.appendChild(tx); b.appendChild(sr);
      b.onclick = () => openFrame(`story/index.html?id=${c.ep}&embed=1&try=${x.play}&k=${idx}`);
      L.appendChild(b); }); }
}
/* ---------- 찬미가 앨범: 장을 마치면 열리는 리듬 노래 다시 부르기 ---------- */
const RHY_ONLY = /[?&]rhythm=1/.test(location.search), MINI_ONLY = /[?&]mini=1/.test(location.search);
/* [장, 곡, 이름, 그림, 덧붙임] — 덧붙임 practice: 처음부터 열림·순위 없음, extra: 이야기 밖 노래(주소에 곡 이름) */
const ALBUM = [['damascus', 'walk', '연습 · 첫 걸음', 'road', { practice: 1, extra: 1 }], ['damascus', 'road', '다마스쿠스 가는 길', 'road'], ['lystra', 'surround', '둘러서서 기도하기', 'road'], ['antioch', 'joy', '등잔 아래 기쁨의 노래', 'room'], ['philippi', 'hymn', '자정의 찬미가', 'prison'], ['corinth', 'work', '천막 짓는 노래', 'workshop'], ['ephesus', 'tense', '에페소 소동', 'theatre'], ['caesarea', 'wait', '하루씩 견디기', 'room'], ['storm', 'storm', '폭풍 속 노래', 'storm'], ['rome', 'theme', '바오로의 길 (주제가)', 'rome', { extra: 1 }]];
const lvOf = (arr, len) => { const ts = new Set(arr.map((n) => n[0])).size, holds = arr.filter((n) => n[2]).length, ch = arr.length - ts; return Math.max(1, Math.min(12, Math.round(ts / len * 3 + holds / len * 4 + ch / len * 6))); };
function album() { if ($('alK')) $('alK').textContent = '함께 부른 노래';
  show('album'); if (window.PaulSFX) PaulSFX.play('page', .4);
  const P = prog(), R = get('paul-rhythm', {}), L = $('alList'); L.innerHTML = '';
  let open = 0;
  ALBUM.forEach(([ep, song, name, bg, ex], k) => { ex = ex || {};
    const i = CH.findIndex((c) => c.ep === ep), on = RHY_ONLY || ex.practice || !!P.done[ep]; if (on && !ex.practice) open++;
    const b = el('button', 'al' + (on ? '' : ' off')); b.type = 'button';
    if (on) { const im = el('img'); im.src = `bg/${bg}.png`; im.alt = ''; b.appendChild(im); } else b.appendChild(el('span', 'lk', '?'));
    const no = ex.practice ? '' : `${k}. `; const tx = el('span', 'tx'); tx.appendChild(el('b', '', on ? no + name : no + '???'));
    tx.appendChild(el('small', '', ex.practice ? '처음이면 여기서 · 순위 없음' : on ? (ex.extra ? '마지막 장까지 걸은 사람의 노래' : `${i + 1}장 ${CH[i].name}`) : `${i + 1}장을 마치면 열려요`));
    if (on) { const gs = el('span', 'gs'); const r = R[song] || {}; for (const [d, nm] of (ex.practice ? [['easy', '연습']] : [['easy', '쉬움'], ['normal', '보통'], ['hard', '어려움']])) { const x = el('span', ''); x.dataset.d = d; x.append(nm + ' '); const g = r[d]; const gb = el('b', g ? 'g' + (g.grade || 'D') : '', g ? (g.grade || '·') + (g.fc ? '★' : '') : '–'); x.appendChild(gb); gs.appendChild(x); } tx.appendChild(gs);
      fetch(`rhythm/${song}.json`).then((r2) => r2.json()).then((m) => { for (const x of gs.children) x.firstChild.textContent = `${ex.practice ? '연습' : { easy: '쉬움', normal: '보통', hard: '어려움' }[x.dataset.d]} Lv.${lvOf(m[x.dataset.d], m.len)} `; }).catch(() => {});
      b.onclick = () => openFrame(`story/index.html?id=${ep}&embed=1&try=rhythm&album=1` + (ex.extra ? `&song=${song}` : '')); }
    else b.disabled = true;
    b.appendChild(tx); L.appendChild(b);
  });
  if (RHY_ONLY) { $('alT').textContent = '바오로의 길 · 찬미가 리듬 게임'; $('alSub').textContent = `${ALBUM.length - 1}곡과 연습 곡을 바로 불러 볼 수 있어요. 처음이면 곡을 고른 뒤 “박자 맞추기”부터 해 보세요.`; $('alBack').textContent = '바오로의 길 이야기로 들어가기'; $('alBack').onclick = () => { location.href = location.pathname; }; return; }
  $('alSub').textContent = open ? `${ALBUM.length - 1}곡 가운데 ${open}곡이 열렸어요. 등급 옆 ★은 풀콤보예요.` : '이야기 속 노래를 한 번 부르면 여기서 언제든 다시 부를 수 있어요.';
  $('alBack').onclick = home;
}

/* ---------- 동행자 만들기 ---------- */
function makeMe() {
  return new Promise((res) => {
    show('today'); $('tdK').textContent = '길을 나서기 전에'; $('tdT').textContent = '나는 누구일까요?'; const C = $('chat'); C.innerHTML = '';
    C.appendChild(el('div', 'bub sys', '바오로 사도의 짐을 지고 다마스쿠스에서 로마까지 함께 걷는 길동무가 되어요.'));
    const O = $('tdOpt'); O.innerHTML = '';
    const st = { g: 'm', o: 'sol' };
    const nm = el('input'); nm.type = 'text'; nm.maxLength = 8; nm.placeholder = '이름 (예: 가이오스)'; nm.setAttribute('aria-label', '이름'); nm.style.cssText = 'min-height:48px;border-radius:12px;border:1px solid var(--line);background:#0d1e2a;color:var(--sand);font:inherit;padding:0 12px';
    const row = (opts, key) => { const r = el('div', 'row'); opts.forEach(([v, t]) => { const b = el('button', 'btn ghost', t); b.style.minHeight = '46px'; if (opts.length > 2) { b.style.padding = '0 4px'; b.style.whiteSpace = 'nowrap'; b.style.fontSize = '15.5px'; } const upd = () => [...r.children].forEach((x, i) => { x.style.background = opts[i][0] === st[key] ? 'var(--gold)' : 'transparent'; x.style.color = opts[i][0] === st[key] ? '#1f2a30' : 'var(--sand)'; x.setAttribute('aria-pressed', String(opts[i][0] === st[key])); }); b.onclick = () => { st[key] = v; upd(); if (key === 'o') oDesc(); }; b.setAttribute('aria-pressed', 'false'); r.appendChild(b); setTimeout(upd); }); return r; };
    /* 처음 하는 사람: 고르는 길마다 무엇이 다른지 빈 상자에 보여 줌 */
    const OD = { sol: ['퇴역 군인', '칼을 내려놓은 옛 병사. 필리피 감옥과 폭풍 속 배에서 군인만 할 수 있는 선택을 해요.'], mer: ['떠돌이 상인', '길과 셈을 잘 아는 장사꾼. 자색 옷감 장수 리디아와 에페소 은장이 소동에서 상인의 눈으로 봐요.'], med: ['길 위의 의원', '아픈 이를 먼저 살피는 손. 창문에서 떨어진 에우티코스와 몰타의 독사 앞에서 의원만 할 수 있는 일을 해요.'] };
    const od = el('div', 'bub sys'); od.setAttribute('aria-live', 'polite'); od.style.cssText = 'margin-top:10px;color:var(--sand);line-height:1.6;word-break:keep-all';
    const oDesc = () => { const [t, d] = OD[st.o]; od.innerHTML = ''; const bt = el('b', '', t); bt.style.color = 'var(--gold)'; od.append(bt, el('div', '', d), el('div', 'mut', '고른 길에 따라 이야기 속 몇 장면이 달라져요.')); };
    oDesc(); C.appendChild(od);
    O.append(nm, row([['m', '남자'], ['f', '여자']], 'g'), row([['sol', '퇴역 군인'], ['mer', '떠돌이 상인'], ['med', '길 위의 의원']], 'o'));
    const go = el('button', 'btn', '길을 나서기'); go.onclick = () => {
      const NAMES = { m: ['가이오스', '아리스타르코스', '세쿤두스', '루포스'], f: ['유니아', '리디아', '다마리스', '페르시스'] };
      const name = (nm.value || '').trim() || NAMES[st.g][Math.floor(Math.random() * 4)];
      const M = get(MK, {}); M.me = { name, g: st.g, o: st.o, skin: '#e2b48c', hc: '#3b2a1c', st: st.g === 'f' ? 'long' : 'short', beard: false, robe: st.o === 'sol' ? '#5a6a4a' : st.o === 'mer' ? '#8a5a2a' : '#3f6f8a' }; put(MK, M); res();
    }; O.appendChild(go); nm.focus();
  });
}


/* ---------- 친구 얼굴 (도트) ---------- */
const avCache = {};
const FRIMG = {}; for (const [k, f] of Object.entries(FRIENDS)) { const im = new Image(); im.onload = () => { delete avCache[f.n]; if (Object.values(FRIMG).every((x) => x.complete) && document.getElementById('home').classList.contains('on')) { try { home(); } catch (e) {} } }; im.src = 'faces/fr_' + k + '.png'; FRIMG[f.n] = im; }
function avatarOf(f) {
  if (avCache[f.n]) return avCache[f.n];
  const fi = FRIMG[f.n]; if (fi && fi.complete && fi.naturalWidth) { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.fillStyle = f.c; q.fillRect(0, 0, 64, 64); q.fillStyle = 'rgba(255,255,255,.18)'; q.fillRect(0, 0, 64, 22); q.drawImage(fi, 0, 0, 64, 64); return (avCache[f.n] = c.toDataURL()); }
  const c = document.createElement('canvas'); c.width = 32; c.height = 32; const q = c.getContext('2d'); const F = (col, x, y, w = 1, h = 1) => { q.fillStyle = col; q.fillRect(x, y, w, h); };
  const L = f.look || { hair: '#2a1a10', st: 'short', top: '#3f6f8a' }, skin = '#f0c8a0', sk2 = '#d9a982', hair = L.hair;
  F(f.c, 0, 0, 32, 32); F('rgba(255,255,255,.18)', 0, 0, 32, 12);
  if (L.st === 'long') F(hair, 7, 8, 18, 20);
  F(L.top, 4, 25, 24, 7); if (L.hood) { F(L.top, 5, 22, 22, 4); F('#e8e0cc', 14, 26, 1, 4); F('#e8e0cc', 18, 26, 1, 4); }
  if (L.tie) { F('#d8d0bc', 12, 24, 8, 3); F(L.tie, 15, 25, 2, 7); }
  F(sk2, 13, 21, 6, 4); F(skin, 9, 8, 14, 15); F(sk2, 9, 20, 14, 2); F(skin, 8, 13, 1, 4); F(skin, 23, 13, 1, 4);
  if (L.st === 'short') { F(hair, 8, 5, 16, 6); F(hair, 8, 10, 2, 3); F(hair, 22, 10, 2, 3); F(hair, 11, 10, 6, 1); }
  if (L.st === 'side') { F(hair, 8, 5, 16, 5); F(hair, 8, 9, 2, 4); F(hair, 22, 9, 2, 3); F(hair, 9, 9, 8, 2); }
  if (L.st === 'long') { F(hair, 8, 5, 16, 5); F(hair, 16, 9, 7, 2); F(hair, 7, 9, 3, 16); F(hair, 22, 9, 3, 16); }
  if (L.st === 'bob') { F(hair, 7, 5, 18, 6); F(hair, 9, 10, 14, 2); F(hair, 6, 9, 4, 11); F(hair, 22, 9, 4, 11); if (L.pin) F(L.pin, 20, 8, 3, 2); }
  F('#1a1410', 12, 14, 2, 2); F('#1a1410', 18, 14, 2, 2); F('#e89a8a', 10, 17, 2, 1); F('#e89a8a', 20, 17, 2, 1); F('#a85a4a', 14, 19, 4, 1);
  if (L.glasses) { q.strokeStyle = '#2a2a2a'; q.lineWidth = 1; q.strokeRect(10.5, 12.5, 5, 4); q.strokeRect(16.5, 12.5, 5, 4); }
  return (avCache[f.n] = c.toDataURL());
}

/* ---------- 오늘: 친구 단톡방 ---------- */
const C$ = () => $('chat');
const nowTm = () => { const d = new Date(); return `${d.getHours() < 12 ? '오전' : '오후'} ${((d.getHours() + 11) % 12) + 1}:${String(d.getMinutes()).padStart(2, '0')}`; };
function bub(kind, text, f) { const b = el('div', 'bub ' + kind); let row = b; if (kind === 'f' && f) { const n = el('span', 'nm', f.n); n.style.color = f.c; if (f.b) n.appendChild(el('i', 'bn', f.b)); b.appendChild(n); row = el('div', 'frow'); const im = el('img', 'av'); im.src = avatarOf(f); im.alt = ''; row.append(im, b);
    if (!FAST && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const ty = el('div', 'typing'); ty.innerHTML = '<i></i><i></i><i></i>'; b.style.display = 'none'; row.appendChild(ty); setTimeout(() => { ty.remove(); b.style.display = ''; }, 300); } }
  b.appendChild(document.createTextNode(text)); if (kind === 'f' || kind === 'me') b.appendChild(el('span', 'tm', nowTm())); C$().appendChild(row); row.scrollIntoView({ block: 'end', behavior: 'smooth' }); return b; }
function friendMsg(fid, text) { let f = FRIENDS[fid]; const m = /^\[(.+?)\] (.*)$/.exec(text); if (m) { f = Object.values(FRIENDS).find((x) => x.n === m[1]) || f; text = m[2]; } return bub('f', text, f); }
function opts(list) { FAST = false; const O = $('tdOpt'); O.innerHTML = ''; return new Promise((res) => { list.forEach((o, i) => { const b = el('button', 'o'); if (typeof o === 'string') b.textContent = o; else { b.appendChild(el('b', '', o[0])); if (o[1]) b.appendChild(el('small', '', o[1])); } b.onclick = () => { O.innerHTML = ''; res(i); }; O.appendChild(b); }); const f = O.querySelector('button'); if (f && !matchMedia('(pointer:coarse)').matches) f.focus(); }); }
function chatHead(c, i, after) { const F = FRAME[c.ep]; show('today'); $('tdK').textContent = `${i + 1}장 · ${c.name}`; $('tdT').textContent = after ? '다시, 오늘' : '오늘'; C$().innerHTML = ''; $('tdOpt').innerHTML = '';
  let hd = $('chathd'); if (!hd) { hd = el('div', 'chathd'); hd.id = 'chathd'; C$().parentNode.insertBefore(hd, C$()); } hd.innerHTML = ''; const avs = el('div', 'avs'); for (const f of Object.values(FRIENDS)) { const im = el('img'); im.src = avatarOf(f); im.alt = ''; avs.appendChild(im); } hd.append(avs, el('b', '', '우리 다섯'), el('small', '', after ? '방금 전' : '새 메시지'));
  C$().appendChild(el('div', 'chd', F.f === 'all' ? '모두 함께' : `${FRIENDS[F.f].n}의 메시지`)); }
async function begin(i, replay) {
  const c = CH[i], F = FRAME[c.ep], P = prog();
  if (!get(MK, {}).me) await makeMe();
  P.started = 1; saveP(P);
  chatHead(c, i, false);
  // 지난 다짐 돌아보기
  const prev = CH.slice(0, i).reverse().find((x) => P.acts[x.ep] && !P.fu[x.ep]);
  if (prev && !replay) {
    bub('sys', `지난번 다짐 · “${P.acts[prev.ep]}”`); await sleep(350);
    const k = await opts(['해 봤어요', '아직이에요', '조금 해 봤어요']);
    bub('me', pickFU('me' + k, FU_ME[k]), null); await sleep(400);
    const fid = FRAME[prev.ep].f === 'all' ? pickFU('allf', Object.keys(FU)) : FRAME[prev.ep].f, act = String(P.acts[prev.ep] || '').replace(/\s*\([^)]*\)/g, '').trim();
    friendMsg(fid, pickFU(fid + k, FU[fid][['done', 'not', 'some'][k]]).replace('{a}', act));
    if (k === 0) { /* 해 봤다면 한 번 더 물어봄 */ await sleep(650); friendMsg(fid, pickFU('ask', FU_ASK)); const h = await opts(['생각보다 괜찮았어', '좀 어색했어', '별일은 없었어']);
      bub('me', ['생각보다 괜찮았어', '좀 어색하더라', '별일은 없었어'][h]); await sleep(450); friendMsg(fid, pickFU('how' + h, FU_HOW[h])); }
    P.fu[prev.ep] = 1; saveP(P); await sleep(700);
  }
  const pk = i > 0 ? CH[i - 1].kind : null;
  if (pk && pk !== c.kind && !replay) bub('sys', c.kind === 'rpg' ? '여기부터 네 장은 도트 마을을 직접 걸어 다니는 장이에요. 화면을 끌거나 방향 버튼으로 움직이고, 느낌표가 뜬 사람에게 말을 걸어요. 장마다 10분 남짓 걸려요. 시간이 없으면 “이야기로 보기”로 3분 만에 줄거리를 볼 수도 있어요.' : '다시 이야기 장으로 돌아와요. 화면을 눌러 넘기고, 마을이 나오면 내 캐릭터로 걸어 다니며 사람들을 만나요.');
  bub('sys', `이번 장은 약 ${MIN[c.ep] || 10}분 걸려요. 중간에 나가도 이어서 할 수 있어요.`);
  if (!replay && F.f !== 'all') { const pc = CH.slice(0, i).reverse().find((x) => FRAME[x.ep] && FRAME[x.ep].f === F.f && P.ans[x.ep]); if (pc && RECALL[F.f]) { await sleep(450); friendMsg(F.f, RECALL[F.f](P.ans[pc.ep])); } }
  for (const m of F.pre) { await sleep(520); friendMsg(F.f === 'all' ? 'hajun' : F.f, m); }
  await sleep(400);
  bub('sys', F.f === 'all' ? '모두의 마음을 안고 마지막 길을 걸어요.' : `${FRIENDS[F.f].n}의 고민을 마음에 두고 바오로의 길을 걸어요. 길에서 들은 말씀으로 돌아와 답해 줄 수 있어요.`);
  if (c.kind === 'rpg' && BRIEF[c.ep]) {
    const k = await opts([['직접 걸으며 하기', `도트 마을 · 약 ${MIN[c.ep] || 10}분`], ['이야기로 보기', '그림과 줄거리 · 약 3분'], '처음 화면으로']);
    if (k === 2) return home(); if (k === 1) return brief(i);
    return travel(i, replay);
  }
  const k = await opts([['이 고민을 안고 길을 걷기', `${c.cite} · ${c.sub}`], '처음 화면으로']);
  if (k === 1) return home();
  travel(i, replay);
}

/* ---------- 길 ---------- */
function travel(i, replay) {
  const c = CH[i]; show('travel'); const [k, t, v, cite] = c.leg;
  $('trK').textContent = `${i + 1}장 · ${k}`; $('trT').textContent = t; const F0 = FRAME[c.ep]; $('trW').textContent = F0 ? `마음에 둔 고민 · ${F0.f === 'all' ? '친구들' : FRIENDS[F0.f].n}: ${F0.sum}` : ''; $('trV').textContent = v; $('trC').textContent = cite;
  $('trMap').setAttribute('aria-label', t + ' 경로 지도');
  const P = prog(); const past = CH.filter((x, j) => j < i && P.done[x.ep]).map((x) => x.route);
  $('trGo').dataset.ready = '0'; $('trGo').textContent = '길을 걷는 중…'; $('trGo').disabled = true; $('trGo').classList.add('ghost');
  window.__trSea = false; const me = get(MK, {}).me || {}; const dur = Math.max(8, Math.min(22, PaulWorld.routeLen(c.route) * 1.5)); /* 2026-12-24: 너무 급해 보여 천천히(예전 ×0.7, 3.5~11초) */ let lastNow = '';
  mapLoop((tt) => { const ez = (x) => x * x * (3 - 2 * x), z = ez(Math.min(1, tt / 2)), p0 = Math.max(0, Math.min(1, (tt - 2.3) / dur)), p = p0 < 1 ? p0 * p0 * (3 - 2 * p0) * .5 + p0 * .5 : 1, follow = ez(Math.min(1, Math.max(0, (tt - 1.6) / 1.4))) * (p < 1 ? 1 : Math.max(0, 1 - (tt - 2.3 - dur) / 2));
    const r = PaulWorld.draw($('trMap'), { t: tt, z, p, follow, route: c.route, past, me, now: p >= 1 ? lastCity(c) : null, tint: p * .8 });
    const now = r ? (p >= 1 ? `도착 · ${r.city}` : (r.sea ? '바닷길 · ' : '걷는 중 · ') + r.city + (r.sea ? '에서 출항' : '')) : '';
    if (now !== lastNow) { $('trNow').textContent = now; lastNow = now; } if (r && r.sea) window.__trSea = true; if (window.PaulSFX) { if (r && r.sea && p < 1) PaulSFX.loop('sail', .22); else PaulSFX.stop('sail'); }
    if (tt > 2.5 && p < 1 && $('trGo').disabled) { $('trGo').disabled = false; $('trGo').textContent = '건너뛰고 도착하기'; }
    if (p >= 1 && $('trGo').dataset.ready !== '1') { $('trGo').disabled = false; $('trGo').classList.remove('ghost'); $('trGo').dataset.ready = '1'; $('trGo').textContent = `${c.name}에 도착하기`; } });
  $('trGo').onclick = () => { if ($('trGo').disabled) return; if (window.PaulSFX) PaulSFX.stop('sail'); cancelAnimationFrame(loop); play(i, replay); }; $('trGo').focus();
}
function play(i, replay) {
  const c = CH[i], f = $('frame'); document.querySelectorAll('.scr').forEach((s) => s.classList.remove('on'));
  markIn(); cancelAnimationFrame(loop); f.style.display = 'block'; f.dataset.i = i;
  const fresh = replay || !inProg(c);
  const F1 = FRAME[c.ep], wq = F1 ? `&w=${encodeURIComponent((F1.f === 'all' ? '친구들' : FRIENDS[F1.f].n) + '|' + F1.sum)}` : '';
  fgo(c.kind === 'story' ? `story/index.html?id=${c.ep}&embed=1&n=${i + 1}${fresh ? '&new=1' : ''}${wq}` : `${c.dir}/index.html?embed=1${replay ? '&new=1' : ''}${wq}`);
  f.onload = () => { try { f.contentWindow.focus(); } catch (e) {} };
}
function inProg(c) { if (c.kind === 'story') { const s = get('paul-story-' + c.ep, null); return s && !s.done && s.sc > 0; } const s = get(c.save, null); return s && !s.done && s.step && s.step !== 'arrive'; }
window.addEventListener('message', (e) => {
  const d = e.data; if (!d || !d.paul) return; if (d.paul === 'mini') { fgo('about:blank'); $('frame').style.display = 'none'; miniAlbum(); return; } if (d.paul === 'album') { fgo('about:blank'); $('frame').style.display = 'none'; album(); return; } const i = CH.findIndex((c) => c.ep === d.ep); if (i < 0) return;
  const P = prog();
  if (d.paul === 'clear') { if (!P.done[d.ep]) window.__newBadge = d.ep; P.done[d.ep] = 1; saveP(P); }
  if (d.paul === 'next') { fgo('about:blank'); after(i); }
  if (d.paul === 'home') { fgo('about:blank'); home(); }
});

/* ---------- 다시 오늘: 말씀으로 답하기 + 이번 주 다짐 ---------- */
function ansOf(c) { const F = FRAME[c.ep]; return F.ans.map((a) => { if (a[0] && typeof STORY !== 'undefined' && STORY[c.ep]) { const w = STORY[c.ep].words[a[0]]; return { k: a[0], t: w[0], full: w[1], cite: w[2], reply: a[1] }; } return { k: a[1], t: a[1], full: a[2], cite: a[3], reply: a[4] }; }); }
async function after(i) {
  const c = CH[i], F = FRAME[c.ep], P = prog();
  if (window.__newBadge === c.ep) { window.__newBadge = null; await badgePop(c.ep); }
  chatHead(c, i, true);
  const fid = F.f === 'all' ? 'hajun' : F.f;
  bub('sys', F.f === 'all' ? '이 길을 시작할 때 친구들이 보낸 메시지' : `이 길을 시작할 때 ${iga(FRIENDS[F.f].n)} 보낸 고민`);
  const rec = el('div', 'recap'); rec.appendChild(el('div', '', F.sum)); C$().appendChild(rec); await sleep(700);
  const L = typeof LISTEN !== 'undefined' && LISTEN[c.ep]; const FN = F.f === 'all' ? '친구들' : FRIENDS[F.f].n; let good = 0;
  if (L) {
    friendMsg(fid, '아까 그 얘기 말이야…'); await sleep(500);
    bub('sys', `바로 답하기 전에, ${FN}의 이야기를 먼저 들어 봐요. 무엇을 물어볼까요?`);
    for (const round0 of L.q) { const round = round0.slice().sort(() => Math.random() - .5); const qk = await opts(round.map((q) => q[0])); const q = round[qk]; bub('me', q[0]); await sleep(650); friendMsg(fid, q[1]); good += q[2] ? 1 : 0; await sleep(700); }
    bub('sys', good === 2 ? '✎ 마음 메모 · ' + L.hint : good === 1 ? '✎ 마음 메모 · ' + L.hint.replace('필요해 보여요', '필요한 것 같기도 해요') : `${FN}의 마음을 다 듣지는 못했어요. 그래도 말씀을 건네 볼 수 있어요.`); await sleep(500);
    friendMsg(fid, '너라면 나한테 뭐라고 해 줄래?'); await sleep(400);
    bub('sys', F.ask); bub('sys', `틀린 말씀은 없어요. 다만 지금 ${FN}에게 더 닿는 말이 있어요.`);
  } else {
    friendMsg(fid, F.f === 'all' ? '[하준] 다 모였다! 근데 너는 요즘 뭐 붙잡고 살아?' : '아까 그 얘기… 너라면 나한테 뭐라고 해 줄래?'); await sleep(500);
    bub('sys', F.ask); bub('sys', '정답은 없어요. 길에서 들은 말씀 가운데 지금 내 마음에 가장 닿은 것을 골라 보세요.');
  }
  const A = ansOf(c);
  const give = async (a) => { const vb = bub('me v', a.full); vb.appendChild(el('small', '', a.cite)); if (window.PaulVoice && VOICED.has(c.ep + '.' + a.k)) { const pb = PaulVoice.button(c.ep + '.' + a.k, 'vb'); vb.appendChild(pb); } await sleep(900); };
  const perm = A.map((_, j) => j).sort(() => Math.random() - .5); const cx = (a) => { try { const t = typeof CTX !== 'undefined' && CTX[c.ep + '.' + a.k]; return t ? `${a.cite} · ${t}` : a.cite; } catch (e) { return a.cite; } }; let k = perm[await opts(perm.map((j) => [A[j].t, cx(A[j])]))]; let a = A[k]; await give(a); let fitS = 0;
  if (L && !L.fit.includes(k)) {
    friendMsg(fid, L.miss[k] || '맞는 말인데… 지금 나한테는 조금 멀게 들려'); await sleep(700);
    bub('sys', `${FN}에게 지금 더 닿는 말이 있을지도 몰라요.`);
    const rk = await opts(['다른 말씀으로 다시 건네기', '이 말씀 그대로 두기']);
    if (rk === 0) { const rest = A.map((x, j) => j).filter((j) => j !== k); const r2 = await opts(rest.map((j) => [A[j].t, A[j].cite])); k = rest[r2]; a = A[k]; await give(a);
      if (L.fit.includes(k)) { fitS = 1; friendMsg(fid, a.reply); } else { friendMsg(fid, L.miss[k] || '맞는 말인데… 지금은 잘 모르겠다'); await sleep(600); friendMsg(fid, '그래도 이렇게까지 생각해 줘서 고마워. 기억해 둘게'); } }
    else { await sleep(300); friendMsg(fid, '그래도 생각해 줘서 고마워. 이 말 기억해 둘게'); }
  } else { if (L) fitS = 2; friendMsg(fid, a.reply); }
  P.ans[c.ep] = a.t; if (L) { P.tr = P.tr || {}; P.tr[c.ep] = good + fitS; } saveP(P); await sleep(700);
  // 나라면? · 한 줄 적기 — 각 부의 끝에서만
  if (PART_END.has(c.ep)) {
  friendMsg(fid, F.f === 'all' ? '[수아] 근데 너는? 너도 요즘 붙잡고 있는 거 있어?' : '근데 너는? 너도 이런 적 있어?');
  const NR = ['나도 요즘 비슷해', '예전에 겪어 봤어', '지금은 아니지만 알 것 같아', '잘 모르겠어'];
  const r = await opts(NR); bub('me', NR[r] + (r === 3 ? '…' : '')); await sleep(350);
  friendMsg(fid, ['그랬구나… 말해 줘서 고마워. 우리 둘 다 이 말씀 붙잡자', '겪어 본 사람이 해 주는 말이라 더 와닿았나 봐', '알 것 같다는 것만으로도 큰 위로야', '괜찮아. 모르겠으면 모르겠다고 해도 돼'][r]); await sleep(400);
  P.my = P.my || {}; P.my[c.ep] = { r, t: '' }; saveP(P);
  bub('sys', '이 말씀이 내 삶 어디에 닿는지 한 줄로 적어 둘 수 있어요. (내 휴대폰에만 저장돼요)');
  const wr = await opts(['한 줄 적기', '넘어가기']);
  if (wr === 0) { const line = await new Promise((res) => { const O = $('tdOpt'); O.innerHTML = ''; const ta = el('textarea'); ta.maxLength = 120; ta.placeholder = '예: 나도 먼저 연락해 볼 사람이 있다'; ta.setAttribute('aria-label', '나의 한 줄'); const b = el('button', 'btn', '적어 두기'), sk = el('button', 'btn ghost', '그만두기'); b.onclick = () => { const v = ta.value.trim(); if (v) res(v); else ta.focus(); }; sk.onclick = () => res(''); O.append(ta, b, sk); ta.focus(); });
    if (line) { bub('me', '✎ ' + line); P.my[c.ep].t = line; saveP(P); await sleep(400); } }
  }
  bub('sys', '이번 주 나는…');
  const acts = F.acts.concat(['내 다짐 직접 쓰기']);
  let j = await opts(acts);
  let act = F.acts[j];
  if (j === acts.length - 1) {
    act = await new Promise((res) => { const O = $('tdOpt'); O.innerHTML = ''; const ta = el('textarea'); ta.maxLength = 80; ta.placeholder = '이번 주에 해 볼 작은 일 하나'; ta.setAttribute('aria-label', '이번 주 다짐'); const b = el('button', 'btn', '다짐하기'); b.onclick = () => { const v = ta.value.trim(); if (v) res(v); else ta.focus(); }; O.append(ta, b); ta.focus(); });
  }
  bub('me', act); P.acts[c.ep] = act; delete P.fu[c.ep]; P.done[c.ep] = 1; saveP(P); await sleep(500);
  friendMsg(fid, ['좋다. 다음에 만나면 어땠는지 물어볼게', '오 멋있다. 나도 따라 해 볼까', '응원할게. 우리 같이 하자'][(i + j) % 3]);
  await sleep(400);
  if (NANUM[c.ep]) { const nb = el('div', 'nanum'); nb.append(el('b', '', '함께 나눠 볼 질문'), el('p', '', '① ' + NANUM[c.ep][0]), el('p', '', '② ' + NANUM[c.ep][1]), el('small', '', '성당 모임이나 친구와 이야기해 보세요. 말씀 수첩에도 남아요.')); C$().appendChild(nb); nb.scrollIntoView({ block: 'end', behavior: 'smooth' }); await sleep(900); }
  bub('sys', `${i + 1}장 순례 도장을 받았어요.`); if (window.PaulSFX) PaulSFX.play('stamp', .55);
  if (typeof DEX !== 'undefined') { const st = dexState(), M = get(MK, {}); M.dexAnn = M.dexAnn || {}; const nw = DEX.filter((d) => st.has(d.k) && !M.dexAnn[d.k]); if (nw.length) { nw.forEach((d) => { M.dexAnn[d.k] = 1; }); put(MK, M); await sleep(400); bub('sys', `인물 카드 ${nw.length}장을 새로 모았어요 · ${nw.slice(0, 3).map((d) => d.n).join(', ')}${nw.length > 3 ? ' 외' : ''} (도감 ${st.n}/${DEX.length})`); } }
  if (PART_END.has(c.ep)) await partEnd(c.part);
  const nx = i + 1 < N ? CH[i + 1] : null;
  if (!nx) await finale();
  const k2 = await opts(nx ? [[`다음 길로 · ${i + 2}장 ${nx.name}`, nx.cite], '처음 화면으로'] : [['여정을 마치며 · 말씀 수첩 보기', '내가 들은 말씀과 다짐을 모아 봐요'], '처음 화면으로']);
  if (k2 === 1) return home();
  if (nx) begin(i + 1); else notebook();
}

/* ---------- 롤플레잉 장을 짧게: 이야기로 보기 ---------- */
function brief(i) {
  const c = CH[i], B = BRIEF[c.ep], F = FRAME[c.ep]; show('brief'); $('brK').textContent = `${i + 1}장 · ${c.name} · ${c.cite}`;
  const A = ansOf(c); const pages = B.map(([bg, t]) => ({ bg, t })).concat([{ bg: B[B.length - 1][0], words: A }]); let n = 0;
  const draw = () => { const pg = pages[n]; $('brImg').src = 'bg/' + pg.bg + '.png'; const T = $('brTxt'); T.innerHTML = '';
    if (pg.words) { T.appendChild(el('b', '', '이 길에서 들은 말씀')); for (const a of pg.words) { const w = el('div', 'wc'); w.append(el('b', '', a.t), el('span', '', a.full), el('small', '', a.cite)); T.appendChild(w); } } else T.appendChild(el('p', '', pg.t));
    $('brDots').textContent = pages.map((_, j) => (j === n ? '●' : '○')).join(' ');
    $('brNext').textContent = n < pages.length - 1 ? '다음 ▶' : (F.f === 'all' ? '친구들에게 돌아가기' : `${FRIENDS[F.f].n}에게 돌아가기`); $('brPrev').disabled = n === 0;
    if (window.PaulSFX && n) PaulSFX.play('page', .35); };
  $('brNext').onclick = () => { if (n < pages.length - 1) { n++; draw(); } else after(i); };
  $('brPrev').onclick = () => { if (n) { n--; draw(); } };
  $('brHome').onclick = () => home();
  draw();
}
const PART_END = new Set(['jerusalem', 'return', 'corinth', 'miletus']);
/* ---------- 사도행전 인물 도감 ---------- */
function dexState() {
  const M = get(MK, {}), met = M.met || {}; const R = Object.assign({}, M.dexR || {});
  CH.forEach((c) => { if (!c.oldSave) return; const sv = get(c.oldSave, null); if (sv && sv.met) for (const pid in sv.met) R[c.ep + ':' + pid] = 1; });
  if (JSON.stringify(R) !== JSON.stringify(M.dexR || {})) { M.dexR = R; put(MK, M); }
  const open = new Set(DEX.filter((d) => (d.s || []).some((x) => met[x]) || (d.r || []).some((x) => R[x])).map((d) => d.k));
  return { has: (k) => open.has(k), n: open.size, seen: M.dexSeen || {} };
}
function dex() {
  show('dex'); if (window.PaulSFX) PaulSFX.play('page', .4); const st = dexState(); const L = $('dxList'); L.innerHTML = '';
  $('dxSub').textContent = `${st.n} / ${DEX.length}명을 만났어요. 장을 걸으며 사람들과 이야기하면 카드가 열려요. 보라색 테두리는 숨은 인물이에요.`;
  $('dxBar').style.width = (st.n / DEX.length * 100).toFixed(1) + '%';
  CH.forEach((c, i) => {
    const list = DEX.filter((d) => d.ch[0] === c.ep); if (!list.length) return;
    const got = list.filter((d) => st.has(d.k)).length; L.appendChild(el('h3', 'dx-ch', `${i + 1}장 · ${c.name}  ${got}/${list.length}`));
    const g = el('div', 'dx-grid');
    for (const d of list) { const on = st.has(d.k); const b = el('button', 'dx' + (on ? '' : ' lock') + (d.h ? ' hid' : '')); b.type = 'button'; const im = el('img'); im.src = 'faces/' + d.f + '.png'; im.alt = ''; im.loading = 'lazy'; b.append(im, el('span', '', on ? d.n : (d.h ? '숨은 인물' : '???'))); if (on && !st.seen[d.k]) b.appendChild(el('i', 'nw', 'NEW')); b.onclick = () => dexPop(d, on, i); g.appendChild(b); }
    L.appendChild(g);
  });
  const M = get(MK, {}); M.dexSeen = Object.assign({}, M.dexSeen); DEX.forEach((d) => { if (st.has(d.k)) M.dexSeen[d.k] = 1; }); put(MK, M);
}
function dexPop(d, on, i) {
  const P = $('dxPop'); $('dxImg').src = 'faces/' + d.f + '.png'; $('dxImg').style.filter = on ? '' : 'grayscale(1) brightness(.28) contrast(1.6) blur(1px)';
  $('dxN').textContent = on ? d.n : (d.h ? '숨은 인물' : '아직 만나지 못한 사람');
  $('dxC').textContent = on ? d.c : ''; $('dxD').textContent = on ? d.d : (d.h ? `${i + 1}장 마을 어딘가에 숨어 있어요. 꼭 만나야 하는 사람이 아니라서, 이곳저곳 다니며 말을 걸어야 만날 수 있어요.` : `${i + 1}장 ${CH[i].name}에서 만날 수 있어요.`);
  $('dxW').textContent = on ? '만난 곳 · ' + d.ch.map((e) => { const j = CH.findIndex((c) => c.ep === e); return `${j + 1}장 ${CH[j].name}`; }).join(', ') : '';
  P.hidden = false; if (on && window.PaulSFX) PaulSFX.play('chime', .35);
}
$('dxClose').onclick = () => { $('dxPop').hidden = true; }; $('dxPop').onclick = (e) => { if (e.target.id === 'dxPop') $('dxPop').hidden = true; }; $('dxBack').onclick = home;
/* ---------- 동역자로 자라기: 칭호와 부 마무리 ---------- */
function partsDone(P) { P = P || prog(); let n = 0; for (let k = 0; k < PARTS.length; k++) { if (CH.filter((c) => c.part === k).every((c) => P.done[c.ep])) n++; else break; } return n; }
function titleNow(P) { return TITLES[Math.min(partsDone(P), TITLES.length - 1)]; }
async function partEnd(k) {
  const D = PARTEND[k]; if (!D) return; const me = (get(MK, {}).me || {}).name || '길동무';
  await sleep(700); if (window.PaulSFX) PaulSFX.play('chime', .5);
  const card = el('div', 'pe-card'); const im = el('img'); im.src = D.img; im.alt = '';
  card.append(el('div', 'pe-k', `제${k + 1}부 완주`), im, el('b', '', PARTS[k].replace(/^\d부 · /, '')), el('p', 'pe-r', D.recap));
  if (window.PaulVoice) { const vb = PaulVoice.button(D.voice, 'vb'); card.appendChild(vb); if (window.PaulSFX && PaulSFX.on()) setTimeout(() => { try { vb.click(); } catch (e) {} }, 600); }
  C$().appendChild(card); card.scrollIntoView({ block: 'end', behavior: 'smooth' }); await sleep(FAST ? 300 : 3200);
  const q = el('div', 'pe-say'); q.append(el('small', '', D.who), el('p', '', '“' + D.say.replace(/\{n\}/g, me) + '”')); C$().appendChild(q); q.scrollIntoView({ block: 'end', behavior: 'smooth' }); await sleep(FAST ? 300 : 2200);
  const t = TITLES[Math.min(k + 1, TITLES.length - 1)]; const bd = el('div', 'pe-title'); bd.append(el('small', '', '새 칭호'), el('b', '', t), el('span', '', '맡은 일 · ' + D.task)); C$().appendChild(bd); bd.scrollIntoView({ block: 'end', behavior: 'smooth' });
  if (window.PaulSFX) PaulSFX.play('stamp', .6); await sleep(900);
}
function paulLetter() {
  const M = get(MK, {}), ch = M.choices || {}, me = (M.me || {}).name || '길동무', P = prog();
  const deeds = []; for (const [k, map] of DEEDS) { if (ch[k] != null && map[ch[k]]) deeds.push(map[ch[k]]); }
  const deep = Object.keys(BOND).filter((fid) => { const eps = CH.filter((c) => FRAME[c.ep] && FRAME[c.ep].f === fid); const sc = eps.reduce((t, c) => t + ((P.tr && P.tr[c.ep]) || 0), 0) / BOND[fid].max; return sc >= .75; }).length;
  const st = typeof DEX !== 'undefined' ? dexState() : null;
  const L = el('div', 'letter'); L.appendChild(el('div', 'lt-h', '로마에서, 바오로가'));
  L.appendChild(el('p', 'lt-g', `나의 협력자 ${me}에게 안부를 전해 주십시오.`));
  const pick = deeds.length > 4 ? [deeds[0], ...deeds.slice(-3)] : deeds;
  for (const d of pick) L.appendChild(el('p', '', `그는 ${d.replace(/바오로 곁에/g, '내 곁에').replace(/바오로에게/g, '나에게').replace(/바오로의/g, '나의').replace(/바오로를/g, '나를')}입니다.`));
  if (deep >= 2) L.appendChild(el('p', '', '그는 길 위에서 만난 젊은이들의 이야기를 끝까지 들어 주었습니다.'));
  if (st && st.n >= 20) L.appendChild(el('p', '', `그가 이 길에서 만나 마음에 새긴 이가 ${st.n}명이나 됩니다.`));
  L.appendChild(el('p', '', '그는 다마스쿠스에서 로마까지 나와 함께 달릴 길을 다 달렸습니다. 주님의 은총이 그와 함께하기를 빕니다.'));
  L.appendChild(el('div', 'lt-s', '— 바오로'));
  L.appendChild(el('small', 'lt-n', '로마서 16장의 안부 인사를 본떠 만든, 이 게임 속 편지예요.'));
  return L;
}
/* ---------- 앞서 건넨 말씀을 친구가 기억함 ---------- */
/* 지난 다짐 돌아보기 답장: 친구마다 말투가 다른 여러 줄 중에서, 지난번과 겹치지 않게 고른다. {a} = 그 다짐 */
const FU = {
  hajun: { done: ['오 진짜? 그 한 걸음이 제일 어려운 건데. 고마워', '“{a}”… 그걸 진짜 했다고? 야 나 좀 놀랐다', '대박. 나는 아직 못 했는데 너 보니까 나도 해 봐야겠다', '알바 끝나고 이거 보니까 기분 좋네. 잘했다 진짜'],
    not: ['괜찮아, 다짐한 것만으로도 반은 온 거야. 이번 주에 같이 해 보자', '나도 그래. 생각만 하다가 한 주가 그냥 가더라', '아직이면 아직인 거지 뭐. 내일 딱 하나만 해 보자'],
    some: ['조금이면 충분해. 천막도 한 땀부터잖아', '조금이라도 했으면 한 거야. 0이랑 1은 완전 다르잖아', '반만 해도 어디야. 나머지 반은 다음 주의 너한테 맡기자'] },
  sua: { done: ['와 진짜 해냈네. 이런 얘기 들으면 나도 하루 버틸 힘이 생겨', '“{a}”, 쉽지 않았을 텐데. 너 진짜 멋있다', '너 해냈구나. 나도 오늘 자소서 하나 더 써 볼 힘 났어'],
    not: ['나도 계획만 세우고 못 지킨 게 한가득이야. 우리 천천히 하자', '괜찮아. 마음에 계속 품고 있었다는 게 중요하지', '못 한 주도 있는 거지. 자책은 하지 말기로 해'],
    some: ['조금이라도 움직였다는 게 대단해. 나는 그게 제일 어렵더라', '조금 해 본 거, 그거 진짜야. 작아도 진짜', '시작한 게 어디야. 다음엔 한 뼘만 더 가 보자'] },
  doyun: { done: ['오 ㅋㅋ 멋지다. 나도 내일 근무 끝나고 해 본다', '와 진짜 했네. 분대원들한테 자랑하고 싶다', '“{a}”, 그거 생각보다 용기 필요한 건데. 인정'],
    not: ['괜찮다. 나도 이번 주 훈련 때문에 아무것도 못 했다', '아직이면 다음 주에 같이 하자. 휴가 나가면 얘기해 줄게', '뭐 어때. 다짐 안 잊은 것만 해도 충분'],
    some: ['조금이라도 했으면 된 거지. 행군도 한 걸음씩이더라', '조금 한 것도 한 거다. 오늘은 그걸로 충분', '반 걸음도 걸음이지 ㅋㅋ 잘했다'] },
  yerin: { done: ['헐 진짜?! 너무 멋지다 진짜로', '“{a}”라니. 듣기만 해도 마음이 따뜻해진다', '와 이거 캡처해 둘래. 나도 이번 주에 해 볼 거야'],
    not: ['아직이어도 괜찮아! 마음먹은 게 벌써 시작이야', '나도 과제에 치여서 다 못 했어. 이번 주에 같이 해 보자', '괜찮아 괜찮아. 다음에 하면 되지'],
    some: ['조금이라도 했다는 게 너무 좋다. 작은 게 쌓이는 거잖아', '그 조금이 진짜 소중한 거 알지?', '시작이 반이랬어. 넌 벌써 반 넘었다'] }
};
const FU_ME = [['해 봤어!', '응, 해 봤어', '해 봤어. 진짜로'], ['아직이야…', '아직 못 했어…', '사실 아직이야'], ['조금은 해 봤어', '조금 해 봤어', '반쯤 해 봤어']]; /* 친구 단톡방이라 반말로 */
const FU_ASK = ['어땠어?', '해 보니까 어땠어?', '그래서 어땠는데? 궁금하다'];
const FU_HOW = [['그치? 막상 하면 별거 아닌데 하기 전이 제일 무섭지', '그 느낌 기억해 둬. 다음에 또 꺼내 쓰게', '역시. 해 보길 잘했다'],
  ['어색한 게 당연하지. 처음 해 보는 거잖아', '어색했는데도 했다는 게 더 대단한 거야', '두 번째는 덜 어색할 거야. 진짜로'],
  ['별일 없어도 괜찮아. 씨앗은 원래 바로 안 보여', '네가 한 건 사라지지 않아. 언젠가 돌아와', '눈에 안 보여도 뭔가는 달라졌을 거야']];
/* 같은 자리에서 지난번과 다른 줄을 고른다(기기에 마지막 고른 번호를 기억) */
function pickFU(key, list) { let m = {}; try { m = JSON.parse(localStorage.getItem('paul-fu-pick') || '{}'); } catch (e) {}
  let i = Math.floor(Math.random() * list.length); if (list.length > 1 && i === m[key]) i = (i + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
  m[key] = i; try { localStorage.setItem('paul-fu-pick', JSON.stringify(m)); } catch (e) {} return list[i]; }
const RECALL = {
  hajun: (t) => `저번에 네가 보내 준 “${t}”, 그거 아직 폰 메모장에 있다`,
  sua: (t) => `네가 해 준 “${t}”, 아직 붙잡고 있어. 근데 또 일이 생겼어`,
  doyun: (t) => `네가 보내 준 “${t}”, 근무 설 때 가끔 생각나`,
  yerin: (t) => `너 저번에 “${t}” 보내 줬잖아. 그거 진짜 힘 됐어`
};
const THANKS = {
  hajun: (t) => `네가 보내 준 “${t}”, 입대할 때 수첩 맨 앞에 적어 갔어. 힘들 때마다 꺼내 봐`,
  sua: (t) => `“${t}”. 기다리는 동안 이 말 붙잡고 버텼어. 진짜로`,
  doyun: (t) => `“${t}”. 이거 근무 설 때 속으로 계속 되뇌었어. 진짜야`,
  yerin: (t) => `네가 건넨 “${t}” 덕분에 지수한테 먼저 연락할 수 있었어`
};
/* ---------- 여정의 끝: 로마 도착, 네가 건넨 말씀, 사도행전 29장 ---------- */
async function finale() {
  const P = prog(), me = (get(MK, {}).me || {}).name || '길동무', bond = {};
  await sleep(700); bub('sys', '— 여정의 끝 —');
  const hero = el('div', 'fin-hero'); const im = el('img'); im.src = 'finale.png'; im.alt = '아피우스 가도를 따라 로마에 닿는 바오로 일행과 마중 나온 형제들'; hero.append(im, el('b', '', '로마에 닿았어요'), el('p', '', '“형제들이 로마에서 우리 소문을 듣고 아피우스 광장과 트레스 타베르내까지 우리를 맞으러 왔다. 그들을 본 바오로는 하느님께 감사를 드리고 용기를 얻었다.”'), el('small', '', '사도 28,15'));
  C$().appendChild(hero); hero.scrollIntoView({ block: 'end', behavior: 'smooth' }); if (window.PaulSFX) PaulSFX.play('chime', .5); await sleep(2200);
  const og = { sol: '퇴역 군인', mer: '떠돌이 상인', med: '길 위의 의원' }[(get(MK, {}).me || {}).o]; bub('sys', `다마스쿠스에서 로마까지, ${og ? og + ' ' : ''}${me}도 바오로와 함께 걸었어요. 그 길에서 친구들에게 건넨 말씀이 이렇게 남았어요.`); await sleep(900);
  for (const [fid, f] of Object.entries(FRIENDS)) {
    const eps = CH.filter((c) => FRAME[c.ep] && FRAME[c.ep].f === fid && P.ans[c.ep]); if (!eps.length) continue;
    const pick = { hajun: 'miletus', sua: 'caesarea', doyun: 'storm', yerin: 'split' }[fid];
    const lines = [THANKS[fid](P.ans[pick] || P.ans[eps[eps.length - 1].ep])];
    const bd = typeof BOND !== 'undefined' && BOND[fid]; if (bd) { const sc = eps.reduce((t, c) => t + ((P.tr && P.tr[c.ep]) || 0), 0) / bd.max; const lv = sc >= .75 ? 'deep' : sc >= .45 ? 'mid' : 'low'; bond[fid] = lv; for (const m of bd[lv]) lines.push(m.replace(/^\[.+?\] /, '')); }
    const card = el('div', 'fin-card'); const av = el('img', 'av'); av.src = avatarOf(f); av.alt = ''; const hd = el('div', 'fin-hd'); hd.append(av, el('b', '', f.n), el('em', '', f.b || '')); card.appendChild(hd);
    const q = el('div', 'fin-q'); card.appendChild(q);
    const tg = el('button', 'fin-tg', `내가 건넨 말씀 ${eps.length}개 보기 ▾`); tg.type = 'button'; const ul = el('div', 'fin-v'); ul.hidden = true;
    for (const c of eps) { const r = el('div', ''); r.append(el('small', '', `${CH.indexOf(c) + 1}장 · ${c.name}`), el('span', '', `“${P.ans[c.ep]}”`)); ul.appendChild(r); }
    tg.onclick = () => { ul.hidden = !ul.hidden; tg.textContent = ul.hidden ? `내가 건넨 말씀 ${eps.length}개 보기 ▾` : '접기 ▴'; };
    card.append(tg, ul); card.style.borderColor = f.c; C$().appendChild(card);
    for (const t of lines) { q.appendChild(el('p', '', t)); card.scrollIntoView({ block: 'end', behavior: 'smooth' }); await sleep(FAST ? 150 : 1100); }
    await sleep(400);
  }
  const nA = Object.keys(P.acts).length, nM = Object.values(P.my || {}).filter((x) => x && x.t).length;
  const st = el('div', 'fin-stat'); for (const [n, u] of [[15, '장을 걸었어요'], [nA, '개의 다짐'], [nM, '줄의 기록']]) { const d = el('div'); d.append(el('b', '', String(n)), el('span', '', u)); st.appendChild(d); } C$().appendChild(st); await sleep(900);
  friendMsg('hajun', bond.hajun === 'low' ? '[하준] 그래도 우리 이렇게 버틴 거, 너 덕분인 건 맞아' : '[하준] 우리 이렇게 버틴 거, 진짜 너 덕분이야'); await sleep(700);
  friendMsg('yerin', '[예린] 이번 주일에 같이 미사 갈 사람?'); await sleep(500); friendMsg('doyun', bond.doyun === 'low' ? '[도윤] 외출 되면 갈게. 안 되면 부대 성당에서 같이 기도할게' : '[도윤] 나 그 주에 외출 나가. 같이 가자'); await sleep(500); friendMsg('hajun', bond.hajun === 'low' ? '[하준] 미사는… 이번엔 생각해 볼게. 근데 밥은 같이 먹자' : '[하준] 나 휴가 마지막 날이라 갈 수 있어!'); await sleep(700);
  { await sleep(600); bub('sys', '— 그리고 며칠 뒤, 바오로가 편지 한 통을 건넸어요 —'); await sleep(700); const lt = paulLetter(); C$().appendChild(lt); lt.scrollIntoView({ block: 'end', behavior: 'smooth' }); if (window.PaulSFX) PaulSFX.play('page', .5); await sleep(FAST ? 400 : 3500); }
  bub('sys', '사도행전은 28장에서 끝맺음 없이 열린 채로 끝나요. 바오로는 로마에서도 찾아오는 이들을 맞아 담대하게 하느님 나라를 전했어요. 29장은 이제 당신이 써요.'); await sleep(600);
  const k = await opts([['나의 사도행전 29장 첫 줄 쓰기', '내 휴대폰에만 저장돼요'], '마음에만 담기']);
  if (k === 0) {
    const line = await new Promise((res) => { const O = $('tdOpt'); O.innerHTML = ''; const ta = el('textarea'); ta.maxLength = 140; ta.placeholder = '예: 다음 주, 혼자 밥 먹는 후임에게 먼저 말을 건다'; ta.setAttribute('aria-label', '나의 사도행전 29장'); const b = el('button', 'btn', '적어 두기'), sk = el('button', 'btn ghost', '그만두기'); b.onclick = () => { const v = ta.value.trim(); if (v) res(v); else ta.focus(); }; sk.onclick = () => res(''); O.append(ta, b, sk); ta.focus(); });
    if (line) { P.my = P.my || {}; P.my.acts29 = { t: line }; saveP(P); const c29 = el('div', 'fin-29'); c29.append(el('small', '', '사도행전 29장 1절'), el('p', '', line), el('b', '', '— ' + me)); C$().appendChild(c29); c29.scrollIntoView({ block: 'end', behavior: 'smooth' }); if (window.PaulSFX) PaulSFX.play('stamp', .5); await sleep(900); }
  }
  bub('sys', '이 단톡방도, 바오로의 길도 이제 당신이 이어 가요. 함께 걸어 줘서 고마워요.'); await sleep(400);
}
/* ---------- 수첩 ---------- */
const VOICED = new Set(["athens.near", "athens.some", "athens.unknown", "caesarea.chain", "caesarea.courage", "caesarea.good", "corinth.fear", "corinth.notgiveup", "corinth.tent", "damascus.brother", "damascus.grace", "damascus.who", "ephesus.idols", "ephesus.mob", "ephesus.renew", "jerusalem.barnabas", "jerusalem.christian", "jerusalem.setapart", "miletus.entrust", "miletus.give", "miletus.weep", "philippi.content", "philippi.here", "philippi.midnight", "rome.race", "rome.useful", "rome.welcome", "split.forgive", "split.mark", "split.split", "storm.bread", "storm.kind", "storm.takeheart"]);
const SRC = (c) => (/^사도/.test(c) ? '사도행전' : /^(1|2)?(코린|테살|티모|로마|갈라|에페|필리|콜로)/.test(c) ? '바오로의 편지' : /^(마태|마르|루카|요한)/.test(c) ? '복음서' : '성경');
function notebookData() { const M = get(MK, {}), P = prog(); const H = M.heard || {}, K = M.keep || {}; const AP = M.apply || {}; return CH.map((c, i) => ({ i, ep: c.ep, name: c.name, keep: K[c.ep], ans: P.ans[c.ep], act: P.acts[c.ep] || (AP[c.ep] && AP[c.ep].a), my: P.my && P.my[c.ep] && P.my[c.ep].t, words: Object.entries(H[c.ep] || {}) })).filter((x) => x.words.length || x.act); }
function notebook() {
  show('notebook'); if (window.PaulSFX) PaulSFX.play('page', .45); const D = notebookData(); const n = D.reduce((a, x) => a + x.words.length, 0);
  $('nbSub').textContent = D.length ? `${D.length}개 장에서 들은 말씀 ${n}개 · 별표는 간직한 말씀, 노란 줄은 내 다짐이에요.` : '아직 기록이 없어요. 길을 걸으며 말씀을 들어 보세요.';
  const L = $('nbList'); L.innerHTML = '';
  { const P0 = prog(); const a29 = P0.my && P0.my.acts29 && P0.my.acts29.t; if (a29) { const c29 = el('div', 'fin-29'); c29.append(el('small', '', '나의 사도행전 29장 1절'), el('p', '', a29)); L.appendChild(c29); } }
  for (const x of D) { const sec = el('div', 'nb-city'); sec.appendChild(el('h3', '', `${x.i + 1}장 · ${x.name}`)); if (x.act) sec.appendChild(el('div', 'act', '다짐 · ' + x.act)); if (x.my) sec.appendChild(el('div', 'act', '나의 한 줄 · ' + x.my));
    for (const [k, [t, full, c, nt]] of x.words) { const w = el('div', 'wc' + (x.keep === k ? ' keep' : '')); if (x.keep === k) w.appendChild(el('div', 'kp', '★ 간직한 말씀')); w.append(el('b', '', t), el('span', '', full), el('small', '', c + ' · ' + SRC(c))); if (window.PaulVoice && VOICED.has(x.ep + '.' + k)) { const vb = PaulVoice.button(x.ep + '.' + k, 'vb'); w.appendChild(vb); } if (nt) { const nn = el('small', '', '풀이 · ' + nt); nn.style.cssText = 'display:block;margin-top:4px;color:#5a4a3a'; w.appendChild(nn); } sec.appendChild(w); }
    if (NANUM[x.ep] && (x.act || x.words.length)) { const q = el('div', 'nanum'); q.append(el('b', '', '함께 나눠 볼 질문'), el('p', '', '① ' + NANUM[x.ep][0]), el('p', '', '② ' + NANUM[x.ep][1])); sec.appendChild(q); }
    L.appendChild(sec); }
  $('nbImg').disabled = $('nbPrint').disabled = !D.length; $('nbMsg').textContent = '';
}
function wrapText(g, t, maxW) { const out = []; let line = ''; for (const ch of t) { const tl = line + ch; if (g.measureText(tl).width > maxW && line) { out.push(line); line = ch.trim() ? ch : ''; } else line = tl; } if (line) out.push(line); return out; }
async function notebookImage() {
  const D = notebookData(), W = 1080, PAD = 72, M = get(MK, {}); const c = document.createElement('canvas'); c.width = W; const g = c.getContext('2d');
  const F = { h: "700 34px 'Noto Serif KR', serif", v: "400 29px 'Noto Serif KR', serif", s: "400 24px 'Noto Sans KR', sans-serif", a: "500 27px 'Noto Sans KR', sans-serif" };
  const items = []; let h = 320;
  for (const x of D) { const kk = x.keep || (x.words[0] && x.words[0][0]); const w = x.words.find(([k]) => k === kk); g.font = F.v; const lines = w ? wrapText(g, w[1][1], W - PAD * 2 - 48) : []; g.font = F.a; const al = x.act ? wrapText(g, '다짐 · ' + x.act, W - PAD * 2 - 48) : []; items.push([x, w, lines, al]); h += 70 + lines.length * 44 + (w ? 40 : 0) + al.length * 38 + 40; }
  h += 120; c.height = h;
  g.fillStyle = '#efe3c6'; g.fillRect(0, 0, W, h); for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(120,90,50,${Math.random() * .06})`; g.fillRect(Math.random() * W, Math.random() * h, 3, 3); }
  g.strokeStyle = '#7a5634'; g.lineWidth = 8; g.strokeRect(20, 20, W - 40, h - 40); g.strokeStyle = '#c9a14e'; g.lineWidth = 2; g.strokeRect(36, 36, W - 72, h - 72);
  g.textAlign = 'center'; g.fillStyle = '#8a3a2a'; g.font = "700 30px 'Noto Sans KR', sans-serif"; g.fillText('사도행전 9–28장 · 다마스쿠스에서 로마까지', W / 2, 120);
  g.fillStyle = '#2a2420'; g.font = "700 64px 'Noto Serif KR', serif"; g.fillText('나의 바오로의 길', W / 2, 200); g.font = "400 28px 'Noto Sans KR', sans-serif"; g.fillStyle = '#5a4a3a'; g.fillText(`${M.me && M.me.name ? M.me.name + ' · ' : ''}간직한 말씀과 다짐`, W / 2, 250);
  let y = 300; g.textAlign = 'left';
  for (const [x, w, lines, al] of items) {
    g.fillStyle = '#7a5634'; g.font = F.h; g.fillText(`${x.i + 1}장 · ${x.name}`, PAD, y + 40); g.fillRect(PAD, y + 54, W - PAD * 2, 2); y += 70;
    if (w) { g.fillStyle = '#2a2420'; g.font = F.v; lines.forEach((l, i) => g.fillText(l, PAD + 24, y + 30 + i * 44)); y += lines.length * 44; g.fillStyle = '#7a6a5a'; g.font = F.s; g.fillText(w[1][2], PAD + 24, y + 30); y += 40; }
    if (al.length) { g.fillStyle = '#c9a14e'; g.fillRect(PAD + 8, y + 6, 5, al.length * 38); g.fillStyle = '#5a3a22'; g.font = F.a; al.forEach((l, i) => g.fillText(l, PAD + 24, y + 30 + i * 38)); y += al.length * 38; }
    y += 40;
  }
  g.textAlign = 'center'; g.fillStyle = '#7a6a5a'; g.font = "400 24px 'Noto Sans KR', sans-serif"; g.fillText('성경 본문: 한국천주교주교회의 「성경」', W / 2, h - 60);
  return new Promise((res) => c.toBlob(res, 'image/png'));
}
$('nbBack').onclick = home;
$('nbImg').onclick = async () => {
  const msg = $('nbMsg'); msg.textContent = '이미지를 만드는 중이에요…';
  try { await document.fonts.ready; } catch (e) {}
  const blob = await notebookImage(); const file = new File([blob], '나의 바오로의 길.png', { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: '나의 바오로의 길' }); msg.textContent = '공유 창을 열었어요. 사진첩에 저장하거나 보낼 수 있어요.'; return; } } catch (e) { if (e && e.name === 'AbortError') { msg.textContent = ''; return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); msg.textContent = '이미지를 저장했어요. 다운로드 폴더를 확인해 보세요.';
};
$('nbPrint').onclick = () => {
  const D = notebookData(), P = $('printArea'); P.innerHTML = '';
  P.appendChild(el('h1', '', '바오로의 길 · 내가 들은 말씀과 다짐'));
  for (const x of D) { P.appendChild(el('h2', '', `${x.i + 1}장 · ${x.name}`)); if (x.act) P.appendChild(el('p', '', '다짐 · ' + x.act)); for (const [k, [t, full, c]] of x.words) { const d = el('div', 'pv'); d.append(el('b', '', (x.keep === k ? '★ ' : '') + t), el('span', '', full), el('small', '', ' ' + c)); P.appendChild(d); } }
  P.appendChild(el('p', '', '성경 본문: 한국천주교주교회의 「성경」'));
  window.print();
};
function nanumSheet() {
  const P = $('printArea'); P.innerHTML = '';
  P.appendChild(el('h1', '', '바오로의 길 · 모임용 나눔지'));
  P.appendChild(el('p', '', '게임에서 한 장을 걸은 뒤, 함께 모여 아래 질문으로 이야기를 나눠 보세요. 정답은 없습니다. 판단하지 않고 듣는 것이 먼저입니다.'));
  CH.forEach((c, i) => { const F = FRAME[c.ep]; if (!F || !NANUM[c.ep]) return; const d = el('div', 'pv'); d.append(el('b', '', `${i + 1}장 · ${c.name} (${c.cite})`), el('small', '', `친구의 고민 · ${F.f === 'all' ? '친구들' : FRIENDS[F.f].n}: ${F.sum}`)); d.appendChild(el('p', '', '① ' + NANUM[c.ep][0])); d.appendChild(el('p', '', '② ' + NANUM[c.ep][1])); P.appendChild(d); });
  P.appendChild(el('p', '', '성경 본문: 한국천주교주교회의 「성경」 · mndchapel.kr/game'));
  show('nanum'); const L = $('nnList'); L.innerHTML = '';
  CH.forEach((c, i) => { const F = FRAME[c.ep]; if (!F || !NANUM[c.ep]) return; const q = el('div', 'nanum'); q.append(el('b', '', `${i + 1}장 · ${c.name}`), el('small', '', `${c.cite} · ${F.f === 'all' ? '친구들' : FRIENDS[F.f].n}: ${F.sum}`), el('p', '', '① ' + NANUM[c.ep][0]), el('p', '', '② ' + NANUM[c.ep][1])); L.appendChild(q); });
}
$('nnPrint').onclick = () => window.print();
$('nnBack').onclick = home;
$('cfNo').onclick = home;
$('cfYes').onclick = () => { CH.forEach((c) => { try { localStorage.removeItem(c.kind === 'story' ? 'paul-story-' + c.ep : c.save); } catch (e) {} }); const M = get(MK, {}); delete M.me; put(MK, M); put(PK, { done: {}, acts: {}, ans: {}, fu: {} }); begin(0); };
$('chat').addEventListener('click', () => { FAST = true; });
/* ---------- 배경음악: 첫 화면·지도 = 메인 테마, 뱃길 이동 = 바닷길, 단톡 = 성찰, 여정 끝 = 엔딩 (Suno로 제작) ---------- */
(() => {
  if (!window.PaulMusic) return; const M = window.PaulMusic;
  const btn = el('button', 'bgm'); btn.type = 'button'; document.body.appendChild(btn);
  const label = () => { const on = M.isOn(); btn.textContent = on ? '♪ 켬' : '♪ 끔'; btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.setAttribute('aria-label', on ? '배경음악 끄기' : '배경음악 켜기'); };
  const pan = el('div', 'bgmP'); pan.hidden = true; document.body.appendChild(pan);
  const tg = el('button', 'btn ghost'); tg.type = 'button'; const tgL = () => { tg.textContent = M.isOn() ? '배경음악 끄기' : '배경음악 켜기'; };
  tg.onclick = () => { M.toggle(!M.isOn()); label(); tgL(); };
  const slider = (name, get0, setv) => { const w = el('label', 'vsl'); w.append(el('span', '', name)); const r = el('input'); r.type = 'range'; r.min = 0; r.max = 100; r.step = 5; r.value = Math.round(get0() * 100); r.setAttribute('aria-label', name + ' 크기'); r.oninput = () => setv(r.value / 100); r.onchange = () => { if (window.PaulSFX && name !== '배경음악') PaulSFX.play('chime', .5); }; w.append(r); return w; };
  pan.append(el('b', '', '소리'), tg, slider('배경음악', () => M.level, (v) => M.master(v)), slider('효과음·말씀 낭독', () => (window.PaulSFX ? PaulSFX.level() : 1), (v) => { try { localStorage.setItem('paul-vol-s', String(v)); } catch (e) {} if (window.PaulSFX) PaulSFX.setLevel(v); }));
  /* 진동 끄기: 'paul-vib' = '0' 이면 이야기·미니게임 모두 진동하지 않음 */
  const vb = el('button', 'btn ghost'); vb.type = 'button'; const vibOn = () => { try { return localStorage.getItem('paul-vib') !== '0'; } catch (e) { return true; } };
  const vbL = () => { const on = vibOn(); vb.textContent = on ? '진동 끄기' : '진동 켜기'; vb.setAttribute('aria-pressed', on ? 'true' : 'false'); };
  vb.onclick = () => { const on = !vibOn(); try { localStorage.setItem('paul-vib', on ? '1' : '0'); } catch (e) {} if (on) try { navigator.vibrate && navigator.vibrate(30); } catch (e) {} vbL(); };
  pan.append(vb); vbL();
  btn.onclick = (e) => { e.stopPropagation(); pan.hidden = !pan.hidden; tgL(); vbL(); };
  pan.addEventListener('click', (e) => e.stopPropagation()); pan.addEventListener('pointerdown', (e) => e.stopPropagation());
  document.addEventListener('click', () => { pan.hidden = true; });
  const pick = () => {
    const inFrame = $('frame').style.display === 'block'; btn.style.display = inFrame ? 'none' : ''; if (inFrame) pan.hidden = true; M.mute(inFrame); if (inFrame) return;
    const on = (id) => $(id) && $(id).classList.contains('on'); const P = prog(); const all = CH.every((c) => P.done[c.ep]);
    M.set(on('travel') && window.__trSea ? 'sea' : on('today') ? (all && /로마|달릴 길/.test($('tdK').textContent) ? 'ending' : 'reflect') : (on('notebook') && all ? 'ending' : 'theme'));
  };
  setInterval(pick, 600); pick(); label();
})();
window.__journey = { CH, begin, after, home, badges, play }; window.__travel = (i) => travel(i);
if (RHY_ONLY) album(); else if (MINI_ONLY) miniAlbum(); else home();
})();
