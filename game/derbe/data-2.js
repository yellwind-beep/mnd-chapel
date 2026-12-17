/* 바오로의 길 — 데르베 편 데이터 표 */
const DATA = {
  /* 물건: c = gift(선물) relic(기억 상자) use(쓰기) wear(입기) token(징표) */
  ITEMS: {
    flower: { n: '들꽃 다발', c: 'gift', d: '성 밖 풀밭에서 꺾은 들꽃. 누군가에게 주면 좋아하겠다.' },
    cake: { n: '꿀과자', c: 'gift', d: '꿀을 발라 구운 과자. 아이들이 특히 좋아한다.' },
    herb: { n: '약초', c: 'use', d: '상처에 붙이면 좋은 풀. 쓰면 체력 +1.' },
    skin: { n: '물주머니', c: 'use', d: '우물물을 채운 가죽 주머니. 쓰면 체력 +1.' },
    pebble: { n: '하얀 조약돌', c: 'relic', d: '반들반들한 흰 돌.' },
    feather: { n: '비둘기 깃털', c: 'relic', d: '광장 비둘기가 떨어뜨린 깃털.' },
    shard: { n: '질그릇 조각', c: 'relic', d: '깨진 항아리 조각. 안쪽에 유약이 반짝인다.' },
    coin: { n: '로마 동전', c: 'relic', d: '황제의 얼굴이 새겨진 작은 동전.' },
    mustard: { n: '겨자씨', c: 'relic', d: '눈에 겨우 보이는 작은 씨앗.' },
    salt: { n: '소금 한 줌', c: 'relic', d: '바닷가에서 온 굵은 소금.' },
    scroll: { n: '두루마리 조각', c: 'relic', d: '해진 두루마리의 한 귀퉁이. 히브리 글자가 보인다.' },
    lamp: { n: '기름 등잔', c: 'relic', d: '질그릇 장수가 빚은 작은 등잔.' },
    garland: { n: '화환 조각', c: 'token', d: '제우스 신전 시종이 엮던 화환. 리스트라를 기억하는 순례의 징표.' },
    staff: { n: '순례 지팡이', c: 'wear', slot: 'hand', d: '먼 길을 걷는 사람의 지팡이.' },
    cloak: { n: '염소털 겉옷', c: 'wear', slot: 'body', d: '공방에서 남은 천으로 지은 검은 겉옷.' },
    crown: { n: '들꽃 화관', c: 'wear', slot: 'head', d: '들꽃을 엮은 화관. 화환보다 훨씬 소박하다.' },
    scarf: { n: '줄무늬 머릿수건', c: 'wear', slot: 'head', d: '아낙이 짜 준 줄무늬 수건.' },
    barley: { n: '보리 이삭', c: 'relic', d: '데르베 들판의 여문 보리 이삭.' },
    camelhair: { n: '낙타 털', c: 'relic', d: '대상 숙소 마당에 떨어진 거친 낙타 털.' },
    milechip: { n: '이정표 돌 조각', c: 'relic', d: '로마 이정표에서 떨어진 돌 조각. 숫자 한 획이 남아 있다.' },
    sandal: { n: '낡은 샌들 끈', c: 'relic', d: '바오로가 돌길을 걸어온 샌들의 해진 끈.' },
    knot: { n: '가이오의 매듭 끈', c: 'token', d: '가이오의 어머니가 꼬아 준 끈. 데르베를 기억하는 순례의 징표.' }
  },
  /* 기억 상자(박물관): 기증하면 성경 이야기가 열린다 */
  RELICS: {
    coin: ['마태 22,21', '황제의 얼굴이 새겨진 동전을 보시고, 예수님은 황제의 것은 황제에게, 하느님의 것은 하느님께 돌려드리라고 하셨다.'],
    lamp: ['마태 25,1-13', '신랑을 기다리며 등잔에 기름을 넉넉히 준비한 슬기로운 처녀들의 비유. 깨어 기다리는 마음을 가르친다.'],
    shard: ['2코린 4,7', '우리는 보물을 질그릇에 지니고 있다. 그 놀라운 힘은 우리가 아니라 하느님에게서 온다.'],
    scroll: ['신명 6,4-9', '“이스라엘아, 들어라!” 하느님의 말씀을 마음에 새기고 자녀에게 거듭 들려주라는 가르침.'],
    feather: ['마태 3,16', '예수님께서 세례를 받고 물에서 올라오실 때, 하느님의 영이 비둘기처럼 내려오셨다.'],
    mustard: ['마태 13,31-32', '하늘 나라는 가장 작은 겨자씨가 자라 새들이 깃드는 큰 나무가 되는 것과 같다.'],
    salt: ['마태 5,13', '너희는 세상의 소금이다. 소금이 제맛을 잃으면 무엇으로 짜게 하겠느냐.'],
    pebble: ['묵시 2,17', '이기는 이에게는 아무도 모르는 새 이름이 새겨진 흰 돌을 주겠다.'],
    barley: ['요한 6,9', '한 아이가 내놓은 보리빵 다섯 개와 물고기 두 마리로 오천 명이 배불리 먹었다.'],
    camelhair: ['마태 3,4', '세례자 요한은 낙타 털옷을 입고 메뚜기와 들꿀을 먹으며 광야에서 길을 닦았다.'],
    milechip: ['이사 40,3', '광야에 주님의 길을 닦아라. 사막에 우리 하느님의 길을 곧게 내어라.'],
    sandal: ['마르 1,7', '요한은 말했다. 나보다 더 큰 분이 오시는데, 나는 몸을 굽혀 그분의 신발 끈을 풀어 드릴 자격도 없다.']
  },
  /* 좋아하는 선물: [아주 좋아함, 좋아함] */
  LIKES: {
    gaius: [['feather', 'pebble', 'milechip'], ['cake', 'flower']], mother: [['flower', 'scroll'], ['cake', 'herb']], smith: [['coin', 'shard'], ['cake']],
    baker: [['herb', 'salt'], ['flower']], caravan: [['salt', 'coin'], ['camelhair']], shep: [['skin', 'barley'], ['cake']],
    boy: [['cake', 'feather'], ['pebble', 'flower']], herbal: [['herb', 'mustard'], ['flower']], guard: [['milechip', 'coin'], ['skin']],
    girl: [['flower', 'pebble'], ['cake']], barn: [['cake'], ['salt', 'skin']], lamb: [['barley'], ['flower']]
  },
  LOVE_LINE: {
    gaius: '이걸 저한테요? 언젠가 길을 떠날 때 꼭 가져갈게요!', mother: '어머나, 우리 가이오보다 더 다정하시네요.', smith: '(헛기침을 하더니) …쓸 만하군. 고맙소.',
    baker: '이거면 빵 반죽이 더 맛있어지겠어요!', caravan: '이건 사막에서도 귀한 물건이오. 친구로 인정하지!', shep: '허허, 늙은 양치기 마음을 이렇게 잘 알다니.',
    boy: '우와! 할아버지한테 자랑할래요!', herbal: '오호, 눈이 밝구먼. 이 늙은이 제자 해도 되겠소.', guard: '군대 시절이 생각나는구려. 고맙소, 전우.',
    girl: '샘터에서 다들 부러워하겠어요!', barn: '하하, 위로의 아들이 위로를 받는구려!', lamb: '메에에! (꼬리를 마구 흔든다.)'
  },
  /* 마음(♥3) 장면에서 받는 선물 */
  HEART_GIFT: { gaius: 'feather', mother: 'scroll', smith: 'staff', baker: 'cake', caravan: 'camelhair', shep: 'barley', boy: 'pebble', herbal: 'herb', guard: 'milechip', girl: 'flower', barn: 'cake' },
  /* 시장 물물교환 (날마다 3가지가 바뀜) */
  BARTER: [[['flower', 2], ['cake', 1]], [['pebble', 2], ['salt', 1]], [['feather', 2], ['coin', 1]], [['herb', 2], ['skin', 1]], [['flower', 3], ['crown', 1]], [['mustard', 1], ['cake', 1]], [['shard', 2], ['staff', 1]], [['cake', 1], ['mustard', 1]]],
  /* 땅에서 줍는 물건: 구역별 */
  PICK_ZONE: { out: ['flower', 'herb', 'pebble', 'barley', 'milechip', 'camelhair', 'flower'], plaza: ['feather', 'feather', 'coin', 'pebble'], market: ['shard', 'flower', 'mustard', 'salt'] },
  /* 실제 달력과 이어지는 시기 */
  SEASONS: [
    { id: 'advent', from: [12, 1], to: [12, 24], name: '대림 시기', msg: '대림 시기 · 데르베 샘터에 등불이 걸렸어요' },
    { id: 'xmas', from: [12, 25], to: [1, 6], name: '성탄 시기', msg: '성탄 시기 · 마을 위에 별이 떴어요' }
  ],
  /* 오늘의 말씀 (날짜마다 바뀜) */
  WORDS: [['사도 14,17', '하느님께서는 하늘에서 비와 열매 맺는 절기를 주시며 여러분의 마음을 기쁨으로 채워 주셨습니다.'], ['2티모 1,5', '그대 안에 있는 거짓 없는 믿음을 기억합니다.'], ['사도 14,22', '우리가 하느님 나라에 들어가려면 많은 환난을 겪어야 합니다.'], ['로마 12,13', '나그네를 후하게 대접하십시오.'], ['갈라 6,9', '좋은 일을 하다가 지치지 맙시다.'], ['필리 4,4', '주님 안에서 늘 기뻐하십시오.'], ['1테살 5,17', '끊임없이 기도하십시오.'], ['마태 5,14', '너희는 세상의 빛이다.'], ['히브 13,2', '나그네 대접을 잊지 마십시오.'], ['시편 23,1', '주님은 나의 목자, 아쉬울 것 없어라.']],
  WEAR_SPEC: { crown: { head: 'crown' }, scarf: { style: 'scarf', scarf: '#c9973e', stripe: true }, cloak: { mantle: '#3a3438' }, staff: { staff: true } },
  CFG: {
    save: 'paul-derbe-rpg-v1',
    doves: [13, 8, 19, 13], hens: [[9, 8], [24, 8], [11, 13], [3, 23]], wreath: [15, 12], lanterns: [13, 23, 8], field: [7, 18, 14, 22], water: [[20, 9, 2, 2]], fire: [3, 22],
    places: ['데르베', '리카오니아 남쪽 끝의 흙벽돌 도시', '데르베 성 밖', '로마 길과 대상 숙소'], isOut: (x, y) => y >= 17,
    pickZone: (x, y, t) => (y >= 17 && t === '.' ? 'out' : t === '#' && y >= 8 && y <= 13 ? 'plaza' : (y === 6 || y === 7) && x >= 8 && x <= 27 && (t === '.' || t === '=') ? 'market' : null),
    actTime: 12, actScene: '2-4',
    zones: [{ ent: 'paul', label: '함께 돌아가기', how: '동쪽 길의 바오로 곁에 서면', what: '함께 돌아간다' }, { rect: [7, 27, 10, 31], label: '남쪽 지름길', how: '남쪽 갈림길로 가면', what: '지름길을 묻는다' }, { near: [25, 13], label: '남아서 지키기', how: '가이오의 집 앞으로 가면', what: '남는다' }]
  }
};
