/* 바오로의 길 새 놀이 — 이 파일만 고치면 된다(작업 창: game/altar 브랜치). 공통 도구는 _kit.js(PaulKit). */
(function () {
  const M = window.PaulMinis; const { kit, R, RI, pick, shuf, img } = window.PaulKit;
  /* 5. 아테네 — 알지 못하는 신의 제단 (사도 17,23): 많은 제단 가운데 그 글씨가 새겨진 제단을 찾는다 */
  M.altar = (A) => { const K = kit(A), { W, H, P } = A; const NAMES = ['ΑΘΗΝΑ', 'ΖΕΥΣ', 'ΕΡΜΗΣ', 'ΑΠΟΛΛΩΝ', 'ΑΡΤΕΜΙΣ', 'ΠΟΣΕΙΔΩΝ', 'ΗΡΑ', 'ΑΡΗΣ']; const TG = 'ΑΓΝΩΣΤΩ ΘΕΩ'; let round = 0, found = 0, T = 0, rt = 0, al = [], wrong = 0;
    const setup = () => { round++; rt = 9; al = []; const n = 6 + round * 2; const cells = shuf([...Array(24).keys()]).slice(0, n); cells.forEach((c, i) => al.push({ x: 18 + (c % 8) * 22, y: 30 + Math.floor(c / 8) * 26, t: i === 0 ? TG : pick(NAMES), tg: i === 0 })); };
    K.tap((pt) => { const a = al.find((a) => Math.abs(pt.x - a.x) < 10 && pt.y > a.y - 12 && pt.y < a.y + 8); if (!a) return; if (a.tg) { found++; A.burst(a.x, a.y - 4, '#ffd27a', 12); A.tone(720, .1); A.pop('찾았어요!', 'pf', a.x / W * 100, 30); if (round < 5) setup(); else round = 99; } else { wrong++; rt -= 1.2; A.pop(a.t, 'ms', a.x / W * 100, 30); A.buzz(25); } });
    setup();
    K.run((dt) => { T += dt; if (round <= 5) { rt -= dt; if (rt <= 0) { A.pop('시간이 지났어요', 'ms', 50, 40); if (round < 5) setup(); else round = 99; } }
      K.bg('agora', .2); for (const a of al) { P('#cfc4ae', a.x - 7, a.y - 6, 14, 10); P('#e9e0cc', a.x - 8, a.y - 8, 16, 3); P('#a89c84', a.x - 7, a.y + 4, 14, 2); A.q.font = '600 3.4px serif'; A.q.textAlign = 'center'; A.q.fillStyle = '#4a3a2a'; const w = a.t.split(' '); w.forEach((s, i) => A.q.fillText(s, a.x, a.y - 1 + i * 3.6 - (w.length - 1) * 1.8)); A.q.textAlign = 'left'; }
      P('rgba(0,0,0,.6)', 0, 0, W, 18); K.txt('찾을 글씨:  ' + TG + '  (알지 못하는 신에게)', W / 2, 10, 6.5, '#ffe2a8'); P('#3a3a4a', 6, 14, W - 12, 2); P('#e2b65c', 6, 14, (W - 12) * Math.max(0, rt / 9), 2);
      A.hud.innerHTML = `<span>${Math.min(round, 5)}/5 제단</span><span>찾음 <b>${found}</b></span>`;
      if (round === 99) K.end(found / 5 - wrong * .03, ['다섯 번 모두 그 제단을 찾았어요. 바오로는 바로 거기서 말을 시작했어요.', '몇 번은 놓쳤지만 그 제단을 찾았어요.', '제단이 많았지만 끝까지 찾아보았어요.']);
    }); };
  window.PAUL_MINI_AT.athens = { before: { place: '아레오파고스' }, step: { play: 'altar', title: '알지 못하는 신의 제단', desc: '수많은 제단 가운데 ‘알지 못하는 신에게’라고 새겨진 제단을 찾아 눌러요.', cite: '사도 17,16.23', bg: 'agora' } };
})();
