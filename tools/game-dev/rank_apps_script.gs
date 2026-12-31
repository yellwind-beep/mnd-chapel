/* ---------- 바오로의 길: 미니게임 기록 겨루기 · 통계 · 관리 ----------
 * 달마다 따로 모음 → 매달 1일에 저절로 새로 시작. 게임별 이번 달 상위 30명만 남김(스크립트 속성, 시트에는 쓰지 않음).
 * 시간 게임(lamps·leak·말씀 잇기 w+장): 빠를수록 위. 점수 게임(dash·carry·sneak): 점수가 높을수록 위.
 * 요청: { type:'rank', game, view:1 } 보기 · { type:'rank', game, name, chapel, sec, falls, pts, id } 올리기 · { type:'rank', fame:1, month? } 명예의 전당
 *       { type:'rank', admin:열쇠, act:'list'|'del'|'stats', game?, id?, month? } 신부님 관리 · { type:'stat', ev, k } 통계(이름 없음)
 */
const 관리열쇠_ = '(신부님께 따로 알려 드린 관리 열쇠 — 저장소에는 적지 않음)';
const 시간게임_ = ['lamps', 'leak', 'wjerusalem', 'wsplit', 'wathens', 'wmiletus', 'wrome', 'wreturn'], 점수게임_ = ['dash', 'carry', 'sneak', 'dashe', 'dashh', 'doubt', 'revisit', 'oxen', 'quake', 'basket', 'rhythm', 'altar', 'books', 'door', 'letters', 'lights', 'runner', 'sound', 'twoway', 'stack', 'stitch', 'leakp'];
function 이달_(d) { return d && /^\d{4}-\d{2}$/.test(String(d.month || '')) ? String(d.month) : Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM'); }
function 게임기록_(d) {
  const 목록게임 = 시간게임_.concat(점수게임_), 최소초 = { lamps: 20, leak: 15, dash: 10, dashe: 10, dashh: 10, carry: 15, sneak: 20, doubt: 20, revisit: 25, oxen: 20, quake: 40, leakp: 15 }, 최대점 = { dash: 4000, dashe: 4000, dashh: 6000, doubt: 6000, revisit: 6000, oxen: 20000, quake: 9000, carry: 2400, sneak: 1400, leakp: 12000 };
  const 달 = 이달_(d), p = PropertiesService.getScriptProperties();
  const 새로 = Utilities.formatDate(new Date(Number(달.slice(0, 4)), Number(달.slice(5, 7)), 1), 'Asia/Seoul', 'M월 d일');
  const 읽기 = (g) => { try { return JSON.parse(p.getProperty('rank:' + g + ':' + 달) || '[]'); } catch (err) { return []; } };
  const 기기 = String(d.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 16);
  const 보기 = (r) => ({ n: r.n, c: r.c || '', s: r.s, f: r.f, p: r.p, t: r.t, me: !!기기 && r.id === 기기 });
  const 깨끗 = (v, n) => String(v || '').replace(/[<>&"'\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
  if (d.admin) {
    // (실제 스크립트에는 act:'sreset' 도 있음 — 이번 달 통계 비우기)
    if (String(d.admin) !== 관리열쇠_) return json_({ ok: false, error: '관리 열쇠가 맞지 않습니다.' });
    if (d.act === 'stats') { let s = {}; try { s = JSON.parse(p.getProperty('stat:' + 달) || '{}'); } catch (err) {} return json_({ ok: true, month: 달, stats: s }); }
    if (d.act === 'del') { const g = String(d.game || ''); if (목록게임.indexOf(g) < 0) return json_({ ok: false, error: '알 수 없는 게임' }); const l = 읽기(g).filter((r) => r.id !== String(d.id)); p.setProperty('rank:' + g + ':' + 달, JSON.stringify(l)); return json_({ ok: true, left: l.length }); }
    const 전체 = {}; 목록게임.forEach((g) => { const l = 읽기(g); if (l.length) 전체[g] = l; }); return json_({ ok: true, month: 달, all: 전체, overall: 전체순위_(읽기, 목록게임, '', true) });
  }
  if (d.fame) { const 전당 = {}; 목록게임.forEach((g) => { const l = 읽기(g); if (l.length) 전당[g] = 보기(l[0]); }); return json_({ ok: true, month: 달, reset: 새로, fame: 전당, overall: 전체순위_(읽기, 목록게임, 기기) }); }
  const 게임 = String(d.game || '').replace(/[^a-z]/g, '').slice(0, 14);
  if (목록게임.indexOf(게임) < 0) return json_({ ok: false, error: '알 수 없는 게임' });
  const 점수 = 점수게임_.indexOf(게임) >= 0, 키 = 'rank:' + 게임 + ':' + Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM');
  const 순서 = (a, b) => (점수 ? (b.p - a.p) || (a.s - b.s) : (a.s - b.s) || (a.f - b.f));
  let 목록 = 읽기(게임), 내자리 = 0, 새1등 = false;
  if (!d.view) {
    const 초 = Math.round(Number(d.sec) * 10) / 10, 넘어짐 = Math.max(0, Math.min(99, Math.floor(Number(d.falls) || 0))), 점 = Math.max(0, Math.round(Number(d.pts) || 0));
    const 이름 = 깨끗(d.name, 18) || '동행자', 성당 = 깨끗(d.chapel, 14);
    const 나쁜말 = /(시발|씨발|씨빨|ㅅㅂ|ㅆㅂ|시1발|병신|ㅂㅅ|븅신|좆|존나|졸라|썅|개새|개색|개세|ㄱㅅㄲ|새끼|미친놈|미친년|니미|느금|엠창|애미|애비|지랄|ㅈㄹ|꺼져|닥쳐|섹스|야동|보지|자지|fuck|shit|sex|bitch|porn)/i;
    if (나쁜말.test(이름.replace(/\s/g, '')) || 나쁜말.test(성당.replace(/\s/g, ''))) return json_({ ok: false, error: '쓸 수 없는 말이 들어 있어요. 다른 별명이나 성당 이름을 적어 주세요.' });
    if (!(초 >= (최소초[게임] || 6) && 초 <= 3600) || !기기 || (점수 && !(점 > 0 && 점 <= (최대점[게임] || 9999)))) return json_({ ok: false, error: '기록이 올바르지 않습니다.' });
    const 이전1등 = 목록[0] ? 목록[0].id : '', 새 = { n: 이름, c: 성당, s: 초, f: 넘어짐, id: 기기, t: Utilities.formatDate(new Date(), 'Asia/Seoul', 'MM.dd') };
    if (점수) 새.p = 점;
    const 옛 = 목록.findIndex((r) => r.id === 기기);
    if (옛 < 0 || 순서(새, 목록[옛]) < 0) { if (옛 >= 0) 목록.splice(옛, 1); 목록.push(새); } else { 목록[옛].n = 이름; 목록[옛].c = 성당; }
    목록.sort(순서); 목록 = 목록.slice(0, 30); p.setProperty(키, JSON.stringify(목록));
    내자리 = 목록.findIndex((r) => r.id === 기기) + 1; 새1등 = 내자리 === 1 && 이전1등 !== 기기;
  }
  return json_({ ok: true, month: 달, reset: 새로, mine: 내자리, newTop: 새1등, score: 점수, top: 목록.slice(0, 10).map(보기), overall: (() => { const o = 전체순위_(읽기, 목록게임, 기기); return { mine: o.mine, s: o.mineS, total: o.total }; })() });
}
/* 이달의 전체 순위: 놀이마다 1등 기록을 100점으로 놓고 내 기록을 비율로 환산해 더한다.
 * 시간 놀이는 (1등 시간 ÷ 내 시간), 점수 놀이는 (내 점수 ÷ 1등 점수). 달리기는 단계 중 가장 좋은 것 하나(쉬움 ×0.6, 보통 ×0.8, 어려움 ×1), 말씀 잇기는 판마다 ×0.5.
 * 같은 점수면 놀이를 더 많이 한 사람이 위. 한 사람 = 한 휴대폰(id). */
function 전체순위_(읽기, 목록게임, 기기, 전부) {
  const 무게 = { dashe: .6, dash: .8, dashh: 1 }, 사람 = {};
  목록게임.forEach((g) => { const l = 읽기(g); if (!l.length) return; const 점수 = 점수게임_.indexOf(g) >= 0, 최고 = l[0], 묶음 = /^dash/.test(g) ? 'dash' : g;
    l.forEach((r) => { if (!r.id) return; let v = 점수 ? (r.p || 0) / (최고.p || 1) : (최고.s || 1) / (r.s || 1); v = Math.min(1, v) * 100 * (무게[g] || (/^w/.test(g) ? .5 : 1));
      const u = 사람[r.id] = 사람[r.id] || { id: r.id, n: r.n, c: r.c || '', g: {}, t: '' }; if (!u.t || (r.t || '') >= u.t) { u.n = r.n; u.c = r.c || ''; u.t = r.t || ''; } u.g[묶음] = Math.max(u.g[묶음] || 0, v); }); });
  const 목록 = Object.keys(사람).map((k) => { const u = 사람[k], 판 = Object.keys(u.g); return { id: u.id, n: u.n, c: u.c, s: Math.round(판.reduce((a, x) => a + u.g[x], 0)), k: 판.length }; }).sort((a, b) => (b.s - a.s) || (b.k - a.k));
  const 내 = 기기 ? 목록.findIndex((x) => x.id === 기기) + 1 : 0;
  const 보 = (x) => ({ n: x.n, c: x.c, s: x.s, k: x.k, me: !!기기 && x.id === 기기 });
  return { top: 목록.slice(0, 전부 ? 30 : 10).map((x) => (전부 ? Object.assign(보(x), { id: x.id }) : 보(x))), mine: 내, mineS: 내 ? 목록[내 - 1].s : 0, total: 목록.length };
}
function 게임통계_(d) {
  const 사건 = String(d.ev || ''), 열쇠 = String(d.k || '_').replace(/[^a-z0-9_]/gi, '').slice(0, 28) || '_';
  if (['p', 'cs', 'cd', 'gt', 'gd', 'mini', 'rhy'].indexOf(사건) < 0) return json_({ ok: false });
  const p = PropertiesService.getScriptProperties(), 키 = 'stat:' + Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM');
  let s = {}; try { s = JSON.parse(p.getProperty(키) || '{}'); } catch (err) {}
  s[사건] = s[사건] || {}; s[사건][열쇠] = (s[사건][열쇠] || 0) + 1;
  const t = JSON.stringify(s); if (t.length < 8500) p.setProperty(키, t);
  return json_({ ok: true });
}
// doPost 안에(peace 줄 다음): if (d.type === 'rank') return 게임기록_(d);  if (d.type === 'stat') return 게임통계_(d);
// v25~26 (2026-12-27): 진행읽기·진행저장(prog:달)·progOnly·act 'pdel' 추가, 전체순위_(읽기, 목록게임, 진행, 기기, 전부) — 실제 스크립트가 기준
// v34 (2026-12-28): 점수게임_에 basket·rhythm·altar·books·door·letters·lights·runner·sound·twoway(split2)·stack·stitch 추가, 최소초·최대점 함께 — 실제 스크립트가 기준
// (넣을 것, 2026-12-31): 폭풍 속 짐 던지기를 점수로 — 점수게임_에 leakp, 최소초 leakp: 15, 최대점 leakp: 12000. 예전 시간 기록 leak 은 그대로 둠. 실제 스크립트에 넣은 뒤 이 줄을 고칠 것
