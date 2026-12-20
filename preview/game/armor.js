/* 하느님의 무기 (에페 6,13-17) — 바오로가 만난 군인 여섯 명에게서 한 조각씩 받는다 */
(function () {
  const PAL = { k: '#2a1a10', g: '#e2b65c', G: '#fff0b0', d: '#a8742e', s: '#c8d0d8', S: '#f4f8fc', m: '#7a8a98', l: '#9a6a42', L: '#c8925e', n: '#5a3a22', r: '#a83a2e', R: '#e06a50' };
  const MAP = {
    belt: ['................', '................', '................', '................', 'kkkkkkkkkkkkkkkk', 'LLLLLkGGGGGkLLLL', 'lllllGkkkkkGllll', 'lllllGksssGkllll'.slice(0, 16), 'lllllGkkkkkGllll', 'nnnnnkGGGGGknnnn', 'kkkkkkkkkkkkkkkk', '..........knk...', '..........knk...', '..........kkk...', '................', '................'],
    breast: ['................', '...kkk....kkk...', '..kSSSkkkkSSSk..', '..kSssSSSSssSk..', '.kSssssssssssSk.', '.kSsssGGGGsssSk.', '.kSsssGddGsssSk.', '.kSsssGddGsssSk.', '.kSsssGGGGsssSk.', '.kmssssssssssmk.', '..kmssssssssmk..', '..kmmssssssmmk..', '...kmmmmmmmmk...', '....kkkkkkkk....', '................', '................'],
    shoes: ['................', '................', '................', '................', '................', '................', '..kkk...........', '.kLLLk..........', '.kLllkkk........', '.kLlllGGkkk.....', '.kLllllllLLkk...', '.kLlllllllllLk..', '.knnnnnnnnnnnnk.', '..kkkkkkkkkkkk..', '................', '................'],
    shield: ['....kkkkkkkk....', '...kGGGGGGGGk...', '..kGddddddddGk..', '.kGddddGGddddGk.', '.kGddddGGddddGk.', '.kGdGGGGGGGGdGk.', '.kGdGGGGGGGGdGk.', '.kGddddGGddddGk.', '.kGddddGGddddGk.', '.kGddddGGddddGk.', '..kGdddGGdddGk..', '...kGddGGddGk...', '....kGGGGGGk....', '.....kkkkkk.....', '................', '................'],
    helmet: ['......kkkk......', '.....kRRRRk.....', '....kRrrrRRk....', '....kkkkkkkk....', '...kSSSSSSSSk...', '..kSssssssssSk..', '..kSsssssssssk..', '..kSsskkkkkssk..', '..kSsk.....ksk..', '..kSsk.....ksk..', '..kmsk.....kmk..', '..kmmk.....kmk..', '...kk.......kk..', '................', '................', '................'],
    sword: ['.......kk.......', '......kSSk......', '......kSsk......', '......kSsk......', '......kSsk......', '......kSsk......', '......kSsk......', '......kSsk......', '......kSsk......', '...kkkkkkkkkk...', '...kGGGGGGGGk...', '...kkkkllkkkk...', '......klLk......', '......klLk......', '.....kGGGGk.....', '......kkkk......'],
  };
  const LIST = [
    { id: 'belt', name: '진리의 띠', ref: '에페 6,14 참조', line: '진리로 허리에 띠를 두르십시오.', ep: 'damascus', who: '다마스쿠스 · 성전 경비병' },
    { id: 'breast', name: '의로움의 갑옷', ref: '에페 6,14 참조', line: '의로움의 갑옷을 입으십시오.', ep: 'caesarea', who: '카이사리아 · 천인대장' },
    { id: 'shoes', name: '평화의 신', ref: '에페 6,15 참조', line: '평화의 복음을 전할 준비로 발에 신을 신으십시오.', ep: 'antioch', who: '피시디아 안티오키아 · 퇴역 백인대장' },
    { id: 'shield', name: '믿음의 방패', ref: '에페 6,16 참조', line: '믿음의 방패를 드십시오.', ep: 'philippi', who: '필리피 · 간수' },
    { id: 'helmet', name: '구원의 투구', ref: '에페 6,17 참조', line: '구원의 투구를 쓰십시오.', ep: 'storm', who: '폭풍 속 바다 · 백인대장 율리우스' },
    { id: 'sword', name: '성령의 칼', ref: '에페 6,17 참조', line: '성령의 칼, 곧 하느님의 말씀을 받아 쥐십시오.', ep: 'rome', who: '로마 · 바오로와 사슬로 묶인 병사' },
  ];
  const cache = {};
  function icon(id, state, px) {
    px = px || 4; const key = id + state + px; if (cache[key]) return cache[key];
    const m = MAP[id], c = document.createElement('canvas'); c.width = c.height = 16 * px; const q = c.getContext('2d');
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const ch = (m[y] || '')[x]; if (!ch || ch === '.') continue; let col = PAL[ch] || '#000';
      if (state === 0) col = ch === 'k' ? '#1a2a38' : '#2e4458';
      else if (state === 1) { const n = parseInt(col.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, l = r * .3 + g * .59 + b * .11; col = `rgb(${Math.round(r * .55 + l * .25)},${Math.round(g * .55 + l * .25)},${Math.round(b * .55 + l * .3)})`; }
      q.fillStyle = col; q.fillRect(x * px, y * px, px, px); }
    return (cache[key] = c.toDataURL());
  }
  /* 상태: 0 아직 못 만남, 1 만났음(은), 2 마음이 열림(빛남). get(ep) → 그 장의 저장 ch */
  function state(id, getCh) { const a = LIST.find((x) => x.id === id); const ch = getCh(a.ep) || {}; return ch['arm_' + id] ? 2 : ch['arm_' + id + '_m'] ? 1 : 0; }
  window.PaulArmor = { LIST, icon, state };
})();
