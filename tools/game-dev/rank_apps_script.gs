/* ---------- 바오로의 길: 미니게임 기록 겨루기 ----------
 * 달마다 따로 모음 → 매달 1일에 저절로 새로 시작. 게임별 이번 달 상위 30명만 남김(스크립트 속성, 시트에는 쓰지 않음).
 * 시간 게임(lamps·leak): 빠를수록 위. 점수 게임(dash·carry·sneak): 점수가 높을수록 위.
 * 요청: { type:'rank', game, view:1 } 순위 보기 · { type:'rank', game, name, chapel, sec, falls, pts, id } 올리기 · { type:'rank', fame:1 } 명예의 전당(게임별 1등)
 */
function 게임기록_(d) {
  const 목록게임 = ['lamps', 'leak', 'dash', 'carry', 'sneak'], 점수게임 = ['dash', 'carry', 'sneak'], 최소초 = { lamps: 20, leak: 15, dash: 10, carry: 15, sneak: 20 };
  const 달 = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM'), p = PropertiesService.getScriptProperties();
  const 새로 = Utilities.formatDate(new Date(Number(달.slice(0, 4)), Number(달.slice(5, 7)), 1), 'Asia/Seoul', 'M월 d일');
  const 읽기 = (g) => { try { return JSON.parse(p.getProperty('rank:' + g + ':' + 달) || '[]'); } catch (err) { return []; } };
  const 기기 = String(d.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 16);
  const 보기 = (r) => ({ n: r.n, c: r.c || '', s: r.s, f: r.f, p: r.p, t: r.t, me: !!기기 && r.id === 기기 });
  const 깨끗 = (v, n) => String(v || '').replace(/[<>&"'\\]/g, '').trim().slice(0, n);
  if (d.fame) { const 전당 = {}; 목록게임.forEach((g) => { const l = 읽기(g); if (l.length) 전당[g] = 보기(l[0]); }); return json_({ ok: true, month: 달, reset: 새로, fame: 전당 }); }
  const 게임 = String(d.game || '').replace(/[^a-z]/g, '').slice(0, 12);
  if (목록게임.indexOf(게임) < 0) return json_({ ok: false, error: '알 수 없는 게임' });
  const 점수 = 점수게임.indexOf(게임) >= 0, 키 = 'rank:' + 게임 + ':' + 달;
  const 순서 = (a, b) => (점수 ? (b.p - a.p) || (a.s - b.s) : (a.s - b.s) || (a.f - b.f));
  let 목록 = 읽기(게임), 내자리 = 0, 새1등 = false;
  if (!d.view) {
    const 초 = Math.round(Number(d.sec) * 10) / 10, 넘어짐 = Math.max(0, Math.min(99, Math.floor(Number(d.falls) || 0))), 점 = Math.max(0, Math.min(99999, Math.round(Number(d.pts) || 0)));
    const 이름 = 깨끗(d.name, 12) || '동행자', 성당 = 깨끗(d.chapel, 14);
    if (!(초 >= (최소초[게임] || 10) && 초 <= 3600) || !기기 || (점수 && !(점 > 0))) return json_({ ok: false, error: '기록이 올바르지 않습니다.' });
    const 이전1등 = 목록[0] ? 목록[0].id : '', 새 = { n: 이름, c: 성당, s: 초, f: 넘어짐, id: 기기, t: Utilities.formatDate(new Date(), 'Asia/Seoul', 'MM.dd') };
    if (점수) 새.p = 점;
    const 옛 = 목록.findIndex((r) => r.id === 기기);
    if (옛 < 0 || 순서(새, 목록[옛]) < 0) { if (옛 >= 0) 목록.splice(옛, 1); 목록.push(새); } else { 목록[옛].n = 이름; 목록[옛].c = 성당; }
    목록.sort(순서); 목록 = 목록.slice(0, 30); p.setProperty(키, JSON.stringify(목록));
    내자리 = 목록.findIndex((r) => r.id === 기기) + 1; 새1등 = 내자리 === 1 && 이전1등 !== 기기;
  }
  return json_({ ok: true, month: 달, reset: 새로, mine: 내자리, newTop: 새1등, score: 점수, top: 목록.slice(0, 10).map(보기) });
}
// doPost 안에:  if (d.type === 'rank') return 게임기록_(d);  (peace 줄 다음)
