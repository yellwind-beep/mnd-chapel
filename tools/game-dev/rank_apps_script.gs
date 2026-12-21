/* ---------- 바오로의 길: 미니게임 기록 겨루기 (타임어택) ----------
 * 달마다 따로 모음 → 매달 1일에 저절로 새로 시작. 이번 달 상위 30명만 남김(스크립트 속성에 저장, 시트에는 쓰지 않음).
 * 요청: { type:'rank', game:'lamps', view:1 } → 순위만 보기
 *       { type:'rank', game:'lamps', name:'별명', sec:52.3, falls:1, id:'기기 아이디' } → 기록 올리기(같은 기기는 더 좋은 기록만 남김)
 */
function 게임기록_(d) {
  const 게임 = String(d.game || '').replace(/[^a-z]/g, '').slice(0, 12);
  if (['lamps', 'leak', 'dash', 'carry', 'sneak'].indexOf(게임) < 0) return json_({ ok: false, error: '알 수 없는 게임' });
  const 달 = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM');
  const p = PropertiesService.getScriptProperties(), 키 = 'rank:' + 게임 + ':' + 달;
  let 목록 = []; try { 목록 = JSON.parse(p.getProperty(키) || '[]'); } catch (err) { 목록 = []; }
  let 내자리 = 0;
  if (!d.view) {
    const 초 = Math.round(Number(d.sec) * 10) / 10, 넘어짐 = Math.max(0, Math.min(99, Math.floor(Number(d.falls) || 0)));
    const 이름 = String(d.name || '동행자').replace(/[<>&"'\\]/g, '').trim().slice(0, 12) || '동행자', 기기 = String(d.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 16);
    if (!(초 >= 20 && 초 <= 3600) || !기기) return json_({ ok: false, error: '기록이 올바르지 않습니다.' });
    const 옛 = 목록.findIndex((r) => r.id === 기기);
    if (옛 < 0 || 초 < 목록[옛].s) { if (옛 >= 0) 목록.splice(옛, 1); 목록.push({ n: 이름, s: 초, f: 넘어짐, id: 기기, t: Utilities.formatDate(new Date(), 'Asia/Seoul', 'MM.dd') }); }
    else 목록[옛].n = 이름;
    목록.sort((a, b) => a.s - b.s || a.f - b.f); 목록 = 목록.slice(0, 30);
    p.setProperty(키, JSON.stringify(목록));
    내자리 = 목록.findIndex((r) => r.id === 기기) + 1;
  }
  const 다음달 = new Date(Number(달.slice(0, 4)), Number(달.slice(5, 7)), 1);
  return json_({ ok: true, month: 달, reset: Utilities.formatDate(다음달, 'Asia/Seoul', 'M월 d일'), mine: 내자리, top: 목록.slice(0, 10).map((r) => ({ n: r.n, s: r.s, f: r.f, t: r.t, me: !!d.id && r.id === String(d.id).replace(/[^a-z0-9]/gi, '').slice(0, 16) })) });
}

// doPost 안에:  if (d.type === 'rank') return 게임기록_(d);  (peace 줄 다음)
