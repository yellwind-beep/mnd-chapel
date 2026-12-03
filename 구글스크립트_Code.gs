/**
 * 부대 성당 홈페이지 - 구글 Apps Script
 *
 * 이 코드는 구글 스프레드시트의 [확장 프로그램 → Apps Script]에 붙여넣어 사용합니다.
 * - 홈페이지가 '기본정보', '미사시간', '공지사항' 탭의 내용을 읽어갑니다.
 * - 상담 신청은 '상담신청' 탭에 저장됩니다. 이 탭은 홈페이지에 절대 공개되지 않습니다.
 *
 * 처음 한 번: 위쪽 함수 선택 목록에서 'setup'을 고르고 [실행]을 누르세요.
 * 복음 자동 채우기: 'setupGospel'을 한 번 실행하세요. (굿뉴스 매일미사에서 복음 출처·핵심구절을 가져옵니다)
 * 빠르게 열리기: 'setupSpeed'를 한 번 실행하세요. (주보·주교님 동정·공통 내용을 30분마다 미리 받아 둡니다)
 */

// 새 상담 신청이 들어오면 알림을 받을 이메일 (비워두면 알림 없음)
// 알림 메일에는 신청 내용이 담기지 않고 "새 신청이 있다"는 사실만 갑니다.
const 알림이메일 = '';

const 탭 = {
  정보: '기본정보',
  미사: '미사시간',
  변경: '미사변경',
  복음: '복음',
  공지: '공지사항',
  상담: '상담신청',
  성당: '성당목록',
  기도: '기도부탁',
  구독: '알림구독',
};
const 기도_머리글 = ['접수일시', '구분', '기도받을 분', '기도 지향', '부탁하신 분', '미사예물', '처리상태', '메모'];

const 상담_머리글 = ['접수일시', '접수번호', '이름(세례명)', '소속', '연락방법', '상담분야', '상담방식', '편한시간', '내용', '처리상태', '메모'];

/* ---------- 홈페이지가 내용을 읽어갈 때 ---------- */
function doGet(e) {
  if (e && e.parameter && e.parameter.youtube) return json_({ youtube: 유튜브_() });
  if (e && e.parameter && e.parameter.bishop) return json_({ bishop: e.parameter.bishop === 'list' ? 동정목록_() : 동정글_(e.parameter.bishop) });
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  // 전례문 한 개: ?mass=2026-11-26
  const 요청날짜 = e && e.parameter && e.parameter.mass;
  if (요청날짜) {
    // 빠르게: 30분 동안 저장해 두고 다시 씀 (시트를 고치면 30분 안에 반영)
    const mc = CacheService.getScriptCache(), 키 = 'mass:' + String(요청날짜).trim();
    const 저장 = mc.get(키);
    if (저장) return ContentService.createTextOutput(저장).setMimeType(ContentService.MimeType.JSON);
    const mass = 전례문_(ss, 요청날짜);
    if (mass) {
      // 전날·다음날 전례문이 있으면 화면에 이동 버튼을 보여 주도록 함께 보냄 (그 날짜 탭만 확인)
      const 옆 = (n) => { const o = 전례문_(ss, 날짜더하기_(mass.date, n), true); return o && o['전례일'] ? { date: o.date, title: o['전례일'] } : null; };
      mass.nav = { prev: 옆(-1), next: 옆(1) };
    }
    const 글 = JSON.stringify({ mass: mass });
    if (mass && 글.length < 95000) { try { mc.put(키, 글, 1800); } catch (err) {} }
    return ContentService.createTextOutput(글).setMimeType(ContentService.MimeType.JSON);
  }
  // 성당별 내용(?chapel=아이디): 기본정보·미사시간·미사변경·공지사항은 그 성당 시트에서,
  // 복음·전례문·주보·주교님 동정은 모든 성당이 함께 씀
  // 성당이 많아져도 빠르도록 잠시(1~5분) 저장해 두고 다시 씀
  const 성당 = 성당찾기_(ss, e && e.parameter && e.parameter.chapel);
  const 공통 = 잠깐저장_('shared', 300, () => ({
    chapels: 성당목록_(ss).map((c) => ({ id: c.id, name: c.name, group: c.group })),
    gospel: 표읽기_(ss.getSheetByName(탭.복음)),
    massTexts: 전례문목록_(ss),
  }));
  const 내용 = 잠깐저장_('c:' + 성당.id, 60, () => {
    const cs = 성당시트_(ss, 성당);
    return {
      info: 키값읽기_(cs.getSheetByName(탭.정보)),
      masses: 표읽기_(cs.getSheetByName(탭.미사)),
      changes: 표읽기_(cs.getSheetByName(탭.변경)),
      notices: 표읽기_(cs.getSheetByName(탭.공지)),
    };
  });
  return json_(Object.assign({ chapel: 성당.id }, 공통, 내용, {
    jubo: 주보_(),
    bishop: 동정_(),
    updated: new Date().toISOString(),
  }));
}

// 계산한 결과를 초 단위로 잠시 저장 (너무 크면 저장하지 않음)
function 잠깐저장_(키, 초, 만들기) {
  const cache = CacheService.getScriptCache();
  const hit = cache.get(키);
  if (hit) { try { return JSON.parse(hit); } catch (err) {} }
  const o = 만들기();
  const t = JSON.stringify(o);
  if (t.length < 95000) { try { cache.put(키, t, 초); } catch (err) {} }
  return o;
}

/* ---------- 미사 전례문 ----------
 * '전례문 양식' 탭을 복사해 탭 이름을 '전례문 1126'처럼 '전례문 '으로 시작하게 바꾸고
 * 날짜와 기도문·독서·복음을 채우면 홈페이지에 그날 전례문이 나타납니다.
 * (A열: 항목, B열: 내용. '전례문 양식' 탭 자체는 홈페이지에 나오지 않습니다)
 */
const 전례문_양식 = '전례문 양식';

function 전례문탭들_(ss) {
  return ss.getSheets().filter((sh) => /^전례문\s/.test(sh.getName()) && sh.getName() !== 전례문_양식);
}

function 전례문읽기_(sh) {
  const n = sh.getLastRow();
  if (n < 2) return null;
  const o = {};
  sh.getRange(1, 1, n, 2).getDisplayValues().forEach((r) => {
    const k = String(r[0]).trim();
    if (k && k !== '항목') o[k] = String(r[1]).replace(/\r\n?/g, '\n').trim();
  });
  const d = String(o['날짜'] || '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
  if (!d) return null;
  o.date = d[1] + '-' + ('0' + d[2]).slice(-2) + '-' + ('0' + d[3]).slice(-2);
  return o;
}

function 날짜더하기_(ymd, n) {
  const p = String(ymd).split('-').map(Number);
  const d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n));
  return d.toISOString().slice(0, 10);
}

function 전례문목록_(ss) {
  return 전례문탭들_(ss).map(전례문읽기_).filter((o) => o && o['전례일'])
    .map((o) => ({ date: o.date, title: o['전례일'] }));
}

function 전례문_(ss, 날짜, 탭만) {
  const 찾기 = String(날짜).trim();
  // 먼저 '전례문 MMDD' 탭을 바로 열어 봄 (탭 30개를 다 읽지 않음)
  const m = 찾기.match(/^\d{4}-(\d{2})-(\d{2})$/);
  if (m) {
    const sh = ss.getSheetByName('전례문 ' + m[1] + m[2]);
    const o = sh && 전례문읽기_(sh);
    if (o && o.date === 찾기) return o;
  }
  if (탭만) return null;
  for (const sh of 전례문탭들_(ss)) {
    const o = 전례문읽기_(sh);
    if (o && o.date === 찾기) return o;
  }
  return null;
}

/* ---------- 군종교구 주보 (최신 PDF) ----------
 * 군종교구 홈페이지 주보 목록에서 맨 위(최신) 주보의 제목·발행일·PDF 주소를 가져옵니다.
 * 1시간 동안 저장해 두고 다시 씁니다. 못 가져오면 홈페이지 배너가 숨겨집니다.
 */
const 주보_목록 = 'https://www.gunjong.or.kr/parish/weekly.asp';

function 주보_(새로) {
  const cache = CacheService.getScriptCache();
  const hit = !새로 && cache.get('jubo');
  if (hit) return JSON.parse(hit);
  const 예전 = () => { const o = cache.get('jubo:old'); return o ? JSON.parse(o) : null; };
  try {
    const res = UrlFetchApp.fetch(주보_목록, { muteHttpExceptions: true, followRedirects: true });
    if (res.getResponseCode() !== 200) return 예전();
    const j = 주보뽑기_(res.getContentText('UTF-8'));
    if (j) { const t = JSON.stringify(j); cache.put('jubo', t, 3600); cache.put('jubo:old', t, 21600); }
    return j || 예전();
  } catch (err) {
    console.warn('주보 불러오기 실패: ' + err.message);
    return 예전();
  }
}

function 주보뽑기_(html) {
  // 주소 안의 점(.)이 %2E로 적혀 있어 풀어서 확인합니다
  const pdf경로 = (t) => [...t.matchAll(/savepath=([^"'&]+)/gi)]
    .map((m) => { try { return decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { return ''; } })
    .find((p) => /\.pdf$/i.test(p));
  const 줄 = html.split(/<tr[\s>]/i).slice(1).find((t) => pdf경로(t));
  if (!줄) return null;
  const 경로 = pdf경로(줄);
  const 제목 = 글자만_((줄.match(/weekly_detail\.asp[^>]*>([\s\S]*?)<\/a>/i) || [])[1] || '');
  const 날짜 = (줄.match(/(\d{4}-\d{2}-\d{2})/) || [])[1] || '';
  return { title: 제목, date: 날짜, pdf: 'https://www.gunjong.or.kr' + encodeURI(경로) };
}

/* ---------- 주교님 동정 (최근 게시물) ----------
 * 군종교구 홈페이지 '주교님 동정' 사진 게시판의 맨 위(최신) 글 제목·날짜·주소를 가져옵니다.
 */
const 동정_목록 = 'https://www.gunjong.or.kr/parish/photo.asp';

function 동정_(새로) {
  const cache = CacheService.getScriptCache();
  const hit = !새로 && cache.get('bishop');
  if (hit) return JSON.parse(hit);
  const 예전 = () => { const o = cache.get('bishop:old'); return o ? JSON.parse(o) : null; };
  try {
    const res = UrlFetchApp.fetch(동정_목록, { muteHttpExceptions: true, followRedirects: true });
    if (res.getResponseCode() !== 200) return 예전();
    const b = 동정뽑기_(res.getContentText('UTF-8'));
    if (b) { const t = JSON.stringify(b); cache.put('bishop', t, 3600); cache.put('bishop:old', t, 21600); }
    return b || 예전();
  } catch (err) {
    console.warn('주교님 동정 불러오기 실패: ' + err.message);
    return 예전();
  }
}

function 동정뽑기_(html) {
  const m = html.match(/<a[^>]*href="\.?\/?(photo_detail\.asp\?idx=(\d+))[^"]*"[^>]*>([\s\S]*?)<\/a>/i);
  if (!m) return null;
  const 제목 = 글자만_((m[3].match(/<strong>([\s\S]*?)<\/strong>/i) || [])[1] || '');
  const 날짜 = (m[3].match(/(\d{4}-\d{2}-\d{2})/) || [])[1] || '';
  return { title: 제목, date: 날짜, url: 'https://www.gunjong.or.kr/parish/photo_detail.asp?idx=' + m[2] };
}

/* ---------- 주교님 동정 (앱 안 화면용) ----------
 * ?bishop=list → 최근 글 12개 (제목·날짜·대표사진)
 * ?bishop=24326 → 글 하나 (제목·날짜·설명·사진 전부)
 */
function 동정사진주소_(src) {
  const p = String(src).replace(/^https?:\/\/(www\.)?gunjong\.or\.kr/i, '').replace(/&amp;/g, '&');
  if (!/^\/upfiles\//.test(p)) return '';
  let raw = p;
  try { raw = decodeURI(p); } catch (e) {}
  return 'https://www.gunjong.or.kr' + encodeURI(raw);
}

function 동정목록_() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('bplist');
  if (hit) return JSON.parse(hit);
  const posts = [];
  try {
    [0, 6].forEach((row) => {
      const res = UrlFetchApp.fetch(동정_목록 + '?startRow=' + row, { muteHttpExceptions: true });
      if (res.getResponseCode() !== 200) return;
      const html = res.getContentText('UTF-8');
      const re = /<a[^>]*href="\.?\/?photo_detail\.asp\?idx=(\d+)[^"]*"[^>]*>([\s\S]*?)<\/a>/gi;
      let m;
      while ((m = re.exec(html))) {
        if (posts.some((p) => p.idx === m[1])) continue;
        posts.push({
          idx: m[1],
          title: 글자만_((m[2].match(/<strong>([\s\S]*?)<\/strong>/i) || [])[1] || ''),
          date: (m[2].match(/(\d{4}-\d{2}-\d{2})/) || [])[1] || '',
          thumb: 동정사진주소_((m[2].match(/<img[^>]*src="([^"]+)"/i) || [])[1] || ''),
        });
      }
    });
  } catch (err) {
    console.warn('주교님 동정 목록 실패: ' + err.message);
  }
  const out = { list: 동정_목록, posts: posts };
  if (posts.length) cache.put('bplist', JSON.stringify(out), 1800);
  return out;
}

function 동정글_(idx) {
  idx = String(idx).replace(/\D/g, '');
  if (!idx) return null;
  const cache = CacheService.getScriptCache();
  const hit = cache.get('bp:' + idx);
  if (hit) return JSON.parse(hit);
  try {
    const url = 'https://www.gunjong.or.kr/parish/photo_detail.asp?idx=' + idx;
    const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) return null;
    const html = res.getContentText('UTF-8');
    const items = html.match(/<li class="list-group-item">([\s\S]*?)<\/li>/gi) || [];
    const 칸 = (s) => 글자만_(String(s).replace(/<!--[\s\S]*?-->/g, '').replace(/<\/?li[^>]*>/gi, ''));
    const title = 칸(items[0] || '').replace(/^제목\s*:\s*/, '');
    const date = (칸(items[1] || '').match(/(\d{4}-\d{2}-\d{2})/) || [])[1] || '';
    const text = items[2] && !/divDisplayImage/.test(items[2]) ? 칸(items[2]) : '';
    const photos = [];
    const re = /<div class="divDisplayImage"[\s\S]*?<div class="clearfix"/gi;
    (html.match(re) || []).forEach((blk) => {
      (blk.match(/<img[^>]*src="([^"]+)"/gi) || []).forEach((t) => {
        const u = 동정사진주소_(t.match(/src="([^"]+)"/i)[1]);
        if (u && photos.indexOf(u) < 0) photos.push(u);
      });
    });
    const out = { idx: idx, title: title, date: date, text: text, photos: photos, url: url };
    cache.put('bp:' + idx, JSON.stringify(out), 3600);
    return out;
  } catch (err) {
    console.warn('주교님 동정 글 실패: ' + err.message);
    return null;
  }
}

/* ---------- 교구 유튜브 (최근 영상) ----------
 * 군종교구 유튜브 채널의 공개 목록(RSS)에서 최근 영상 제목·날짜·썸네일을 가져옵니다. 30분 저장.
 * 홈페이지는 ?youtube=1 로 따로 불러, 첫 화면이 느려지지 않게 합니다.
 */
const 유튜브_채널 = 'UCBoPC6tQ87O3rIyEuedFb3g';
const 유튜브_주소 = 'https://www.youtube.com/@cagunjong';

function 유튜브_() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('yt');
  if (hit) return JSON.parse(hit);
  try {
    const res = UrlFetchApp.fetch('https://www.youtube.com/feeds/videos.xml?channel_id=' + 유튜브_채널, { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) return { channel: 유튜브_주소, videos: [] };
    const xml = res.getContentText('UTF-8');
    const 칸 = (t, re) => { const m = t.match(re); return m ? 글자만_(m[1]) : ''; };
    const videos = xml.split('<entry>').slice(1).map((t) => ({
      id: 칸(t, /<yt:videoId>([^<]+)<\/yt:videoId>/),
      title: 칸(t, /<title>([\s\S]*?)<\/title>/),
      date: 칸(t, /<published>(\d{4}-\d{2}-\d{2})/),
      thumb: (t.match(/<media:thumbnail[^>]*url="([^"]+)"/) || [])[1] || '',
      views: Number((t.match(/<media:statistics[^>]*views="(\d+)"/) || [])[1] || 0),
    })).filter((v) => /^[\w-]{11}$/.test(v.id));
    const out = { channel: 유튜브_주소, videos: videos.slice(0, 15) };
    cache.put('yt', JSON.stringify(out), 1800);
    return out;
  } catch (err) {
    console.warn('유튜브 불러오기 실패: ' + err.message);
    return { channel: 유튜브_주소, videos: [] };
  }
}

/* ---------- 상담 신청이 들어올 때 ---------- */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // 스팸 로봇이 숨은 칸을 채운 경우: 성공한 척하고 저장하지 않음
    if (d.website) return json_({ ok: true });
    if (d.type === 'pray') return 기도부탁받기_(d);
    if (d.type === 'admin') return 관리자_(d);
    if (d.type === 'peace') return 평화알림_(d);

    const 이름 = 자르기_(d.name, 40);
    const 연락 = 자르기_(d.contact, 80);
    if (!이름 || !연락) return json_({ ok: false, error: '이름과 연락 방법은 꼭 필요합니다.' });
    if (d.agree !== true) return json_({ ok: false, error: '개인정보 동의가 필요합니다.' });

    // 고른 성당의 시트에 저장하고, 그 성당 신부님께 알림
    const main = SpreadsheetApp.getActiveSpreadsheet();
    const 성당 = 성당찾기_(main, d.chapel);
    const ss = 성당시트_(main, 성당);
    const sh = 상담탭_(ss);
    const 지금 = new Date();
    const 번호 = Utilities.formatDate(지금, 'Asia/Seoul', 'MMdd') + '-' + Math.floor(100 + Math.random() * 900);

    const 행 = [
      Utilities.formatDate(지금, 'Asia/Seoul', 'yyyy-MM-dd HH:mm'),
      번호,
      이름,
      자르기_(d.unit, 60),
      연락,
      자르기_(d.topic, 20),
      자르기_(d.method, 20),
      자르기_(d.when, 80),
      자르기_(d.message, 1500),
      '접수',
      '',
    ].map(안전하게_);

    const r = sh.getLastRow() + 1;
    sh.getRange(r, 1, 1, 행.length).setNumberFormat('@').setValues([행]);

    // 성당목록에 상담이메일이 없으면 기본 알림이메일로 (내용은 담지 않고 접수 사실만)
    const 받는이 = 성당.email || 알림이메일;
    if (받는이) {
      MailApp.sendEmail(
        받는이,
        '[' + 성당.name + '] 새 상담 신청이 있습니다',
        성당.name + '에 새 상담 신청이 1건 접수되었습니다.\n아래 스프레드시트의 "상담신청" 탭에서 확인해 주세요.\n\n' + ss.getUrl()
      );
    }
    푸시보내기_(성당.id, '💬 새 상담 신청이 왔습니다', 성당.name + ' · 눌러서 확인하세요', '/admin/?t=consult');
    return json_({ ok: true, id: 번호 });
  } catch (err) {
    return json_({ ok: false, error: '서버 오류: ' + err.message });
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

/* ---------- 처음 한 번 실행: 탭과 예시 내용 만들기 ---------- */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone('Asia/Seoul');

  탭만들기_(ss, 탭.정보, [
    ['항목', '내용'],
    ['성당이름', '군종교구 성당'],
    ['소개', '환영합니다'],
    ['주소', '국방부 후문 앞 군종교구청 1층 경당'],
    ['오시는길', '군종교구청으로 오셔서 전화 주세요.'],
    ['연락처', '010-9443-1239'],
    ['사무실시간', '화–금 12:00–13:00'],
    ['지도링크', 'https://map.naver.com/p/search/%EC%B2%9C%EC%A3%BC%EA%B5%90%20%EA%B5%B0%EC%A2%85%EA%B5%90%EA%B5%AC%EC%B2%AD'],
  ]);
  탭만들기_(ss, 탭.미사, [
    ['이름', '요일', '시간', '장소', '비고'],
    ['직원미사', '목', '11:45', '군종교구청 경당', ''],
  ]);
  탭만들기_(ss, 탭.공지, [
    ['날짜', '제목', '내용', '고정', '이미지'],
    [Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'), '직원미사 안내', '직원미사는 매주 목요일 11:45에 있습니다.\n수요일이나 금요일로 바뀌는 주에는 홈페이지 첫 화면과 미사 시간에 따로 안내합니다.', 'Y', ''],
    ['2026-11-04', '미사 후 컵라면·김밥 나눔', '이번 주 미사(11월 5일 목요일)부터 미사 후에 컵라면과 김밥을 드립니다.\n점심시간에 드리는 미사인 만큼, 미사 마치고 간단히 요기하고 가세요.', '', 'images/ramen-gimbap.svg'],
  ]);

  // 미사 요일이 바뀌는 주에만 한 줄씩 적는 탭
  if (!ss.getSheetByName(탭.변경)) {
    탭만들기_(ss, 탭.변경, [['날짜', '시간', '장소', '안내', '이름']]);
    const ch = ss.getSheetByName(탭.변경);
    ch.getRange('A2:A').setNumberFormat('yyyy-mm-dd')
      .setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false)
        .setHelpText('미사가 있을 날짜를 입력하세요. 예: 2026-11-13').build());
    ch.getRange('A1').setNote(
      '요일이 바뀌는 주에만 한 줄 추가하세요.\n' +
      '· 날짜만 적으면 평소 시간·장소로 안내됩니다.\n' +
      '· 그 주의 평소 목요일 미사는 홈페이지에서 자동으로 빠집니다.\n' +
      '· 그 주에 미사가 없으면 시간 칸에 "없음"을 적으세요.\n' +
      '· 안내 칸에 적은 문장이 홈페이지에 함께 표시됩니다.\n' +
      '· 지난 날짜는 자동으로 표시되지 않으니 지우지 않아도 됩니다.'
    );
    ch.setColumnWidths(1, 5, 140);
    ch.setColumnWidth(4, 320);
  }

  // 미사 날마다 복음 핵심 구절과 요약을 적는 탭
  if (!ss.getSheetByName(탭.복음)) {
    탭만들기_(ss, 탭.복음, [['날짜', '복음', '핵심구절', '요약']]);
    const gs = ss.getSheetByName(탭.복음);
    gs.getRange('A2:A').setNumberFormat('yyyy-mm-dd')
      .setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false)
        .setHelpText('미사 날짜를 입력하세요. 예: 2026-11-12').build());
    gs.getRange('A1').setNote(
      '미사가 있는 날마다 한 줄씩 적으세요.\n' +
      '· 홈페이지 첫 화면에 오늘 이후 가장 가까운 날짜의 복음이 나옵니다.\n' +
      '· 복음: 성경 출처 (예: 루카 16,1-8)\n' +
      '· 핵심구절: 매일미사 본문에서 한두 문장\n' +
      '· 요약: 두 줄 정도 (칸 안 줄바꿈은 Ctrl+Enter)\n' +
      '· 지난 날짜는 자동으로 표시되지 않습니다.'
    );
    gs.appendRow([
      new Date(2026, 10, 6), '루카 16,1-8', '',
      '재산을 낭비했다는 고발을 받은 집사가 해고를 앞두고, 주인에게 빚진 이들의 빚을 덜어 주며 앞날을 대비합니다.\n' +
      '예수님은 세상 사람들의 이런 영리함을 들어, 신앙인인 우리도 하느님 나라를 위해 지혜롭게 준비하라고 하십니다.',
    ]);
    gs.setColumnWidth(1, 110);
    gs.setColumnWidth(2, 120);
    gs.setColumnWidth(3, 320);
    gs.setColumnWidth(4, 420);
    gs.getRange('C:D').setWrap(true);
  }
  상담탭_(ss);

  // 처리상태 칸을 목록에서 고를 수 있게
  const sh = ss.getSheetByName(탭.상담);
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(['접수', '연락함', '상담완료'], true).build();
  sh.getRange('J2:J').setDataValidation(rule);

  ss.toast('초기설정이 끝났습니다. 각 탭의 내용을 고쳐 쓰세요.');
}

/* ---------- 복음 자동 채우기 (굿뉴스 매일미사) ----------
 * 날마다(또는 미사가 있는 날만) 복음 출처와 핵심구절을
 * 굿뉴스 매일미사에서 가져와 '복음' 탭에 채웁니다.
 * - 미사시간·미사변경 탭을 고치면 바로, 그리고 매일 새벽 5시에 한 번 실행됩니다.
 * - 직접 적은 칸은 덮어쓰지 않습니다.
 * - 자동으로 만든 줄은 '자동' 칸에 Y가 표시되고, 미사 날짜가 바뀌면 알아서 정리됩니다.
 *   그 줄을 직접 고치면 Y가 지워져 그대로 남습니다.
 */
const 굿뉴스_주소 = 'https://maria.catholic.or.kr/mi_pr/missa/missa.asp?menu=missa&missatype=DA&gomonth=';
const 취소표시 = /없음|취소|쉼|휴/;
// true: 미사와 상관없이 날마다 그날 복음을 채움 (홈페이지에 '오늘의 복음'이 매일 바뀜)
// false: 우리 성당 미사가 있는 날의 복음만 채움
const 복음_매일 = true;
const 복음_며칠앞까지 = 7;

// 처음 한 번 실행: 자동 실행 예약을 만들고 바로 한 번 채웁니다.
function setupGospel() {
  ScriptApp.getProjectTriggers().forEach((t) => {
    if (['복음편집감지', '복음채우기'].includes(t.getHandlerFunction())) ScriptApp.deleteTrigger(t);
  });
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ScriptApp.newTrigger('복음편집감지').forSpreadsheet(ss).onEdit().create();
  ScriptApp.newTrigger('복음채우기').timeBased().everyDays(1).atHour(5).inTimezone('Asia/Seoul').create();
  const n = 복음채우기();
  ss.toast(`복음 자동 채우기를 켰습니다. (${n}개 날짜 확인)`);
}

function 복음편집감지(e) {
  const sh = e && e.range && e.range.getSheet();
  if (!sh) return;
  const 이름 = sh.getName();
  if (이름 === 탭.복음) {
    // 사람이 복음·핵심구절 칸을 고치면 그 줄은 자동 관리에서 빠짐
    const 열 = 복음열_(sh);
    if (!열.자동) return;
    for (let r = e.range.getRow(); r <= e.range.getLastRow(); r++) {
      if (r < 2) continue;
      const c1 = e.range.getColumn(), c2 = e.range.getLastColumn();
      const 고친칸 = [열.복음, 열.핵심구절, 열.요약, 열.전례].some((c) => c && c >= c1 && c <= c2);
      if (고친칸) sh.getRange(r, 열.자동).setValue('');
    }
    return;
  }
  if (이름 === 탭.성당) { 새성당만들기(); CacheService.getScriptCache().removeAll(['shared', 'chapels']); return; }
  if (이름 === 탭.변경 || 이름 === 탭.미사) 복음채우기();
}

function 복음채우기() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return 0;
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(탭.복음);
    if (!sh) return 0;
    const 열 = 복음열_(sh, true);
    const 대상 = 복음_매일 ? 날마다_(복음_며칠앞까지) : 미사날짜들_(ss);   // 'yyyy-MM-dd' 목록
    const 오늘 = 날짜키_(new Date());

    const 값 = sh.getDataRange().getValues();

    // 미사가 없어진 날의 자동 줄 정리 (오늘 이후만, 아래에서부터 지움)
    for (let i = 값.length - 1; i >= 1; i--) {
      const k = 날짜키_(값[i][열.날짜 - 1]);
      if (k && k >= 오늘 && 값[i][열.자동 - 1] === 'Y' && !대상.includes(k)) sh.deleteRow(i + 1);
    }

    // 대상 날짜 채우기
    let 확인 = 0;
    const 최신 = sh.getDataRange().getValues();
    const 위치 = {};
    for (let i = 1; i < 최신.length; i++) {
      const k = 날짜키_(최신[i][열.날짜 - 1]);
      if (k && !위치[k]) 위치[k] = i + 1;
    }
    대상.forEach((k) => {
      const r = 위치[k];
      const 기존 = r ? 최신[r - 1] : null;
      const 출처있음 = 기존 && String(기존[열.복음 - 1]).trim();
      const 구절있음 = 기존 && String(기존[열.핵심구절 - 1]).trim();
      const 전례있음 = 기존 && String(기존[열.전례 - 1] || '').trim();
      if (출처있음 && 구절있음 && 전례있음) return;
      const g = 굿뉴스복음_(k);
      확인++;
      if (!g) return;
      if (r) {
        if (!출처있음 && g.출처) sh.getRange(r, 열.복음).setValue(g.출처);
        if (!구절있음 && g.핵심구절) sh.getRange(r, 열.핵심구절).setValue(g.핵심구절);
        if (!전례있음 && g.전례) sh.getRange(r, 열.전례).setValue(g.전례);
      } else {
        const 새줄 = Array(Math.max(열.자동, 열.전례, sh.getLastColumn())).fill('');
        const [y, m, d] = k.split('-').map(Number);
        새줄[열.날짜 - 1] = new Date(y, m - 1, d);
        새줄[열.복음 - 1] = g.출처;
        새줄[열.핵심구절 - 1] = g.핵심구절;
        새줄[열.전례 - 1] = g.전례;
        새줄[열.자동 - 1] = 'Y';
        sh.appendRow(새줄);
        // 날짜 표시 형식은 첫 줄(2행)에 맞춤
        const 형식 = sh.getLastRow() > 2 ? sh.getRange(2, 열.날짜).getNumberFormat() : '';
        sh.getRange(sh.getLastRow(), 열.날짜).setNumberFormat(형식 && 형식 !== '@' ? 형식 : 'yyyy. m. d');
      }
    });
    return 확인;
  } finally {
    lock.releaseLock();
  }
}

// 오늘부터 n일 동안 날마다
function 날마다_(n) {
  const 오늘 = 글날짜_(날짜키_(new Date()));
  const out = [];
  for (let i = 0; i < n; i++) { const d = new Date(오늘); d.setDate(d.getDate() + i); out.push(날짜키_(d)); }
  return out;
}

// 앞으로 3주 동안 미사가 있는 날짜 (홈페이지 계산 방식과 같음)
function 미사날짜들_(ss) {
  const 요일글자 = ['일', '월', '화', '수', '목', '금', '토'];
  const 미사 = 표읽기_(ss.getSheetByName(탭.미사)).filter((r) => /미사/.test(r['이름'] || ''));
  const 변경 = 표읽기_(ss.getSheetByName(탭.변경))
    .map((r) => ({ 날짜: 글날짜_(r['날짜']), 취소: 취소표시.test(r['시간'] || ''), 이름: r['이름'] || '' }))
    .filter((c) => c.날짜);
  const 오늘 = 글날짜_(날짜키_(new Date()));   // 한국 시간 기준 오늘
  const 주키 = (d) => { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return 날짜키_(x); };
  const out = new Set();

  for (let i = 0; i < 21; i++) {
    const d = new Date(오늘); d.setDate(d.getDate() + i);
    미사.forEach((r) => {
      const 요일 = String(r['요일'] || '');
      const 해당 = /매일/.test(요일) || (/평일/.test(요일) && d.getDay() >= 1 && d.getDay() <= 5) ||
        (/주일/.test(요일) && d.getDay() === 0) || 요일.replace(/주일/g, '').includes(요일글자[d.getDay()]);
      if (!해당) return;
      const 바뀜 = 변경.some((c) => 주키(c.날짜) === 주키(d) && (!c.이름 || c.이름 === r['이름']));
      if (!바뀜) out.add(날짜키_(d));
    });
  }
  const 끝 = new Date(오늘); 끝.setDate(끝.getDate() + 60);
  변경.forEach((c) => { if (!c.취소 && c.날짜 >= 오늘 && c.날짜 <= 끝) out.add(날짜키_(c.날짜)); });
  return [...out].sort();
}

// 굿뉴스 매일미사에서 그날 복음의 출처와 핵심구절(꺾쇠 안 문장)을 가져옴
function 굿뉴스복음_(날짜키) {
  try {
    const res = UrlFetchApp.fetch(굿뉴스_주소 + 날짜키, { muteHttpExceptions: true, followRedirects: true });
    if (res.getResponseCode() !== 200) return null;
    return 복음뽑기_(res.getContentText('UTF-8'));
  } catch (err) {
    console.warn('굿뉴스 연결 실패 ' + 날짜키 + ': ' + err.message);
    return null;
  }
}

function 복음뽑기_(html) {
  const i = html.search(/<h3[^>]*>\s*복음\s*<\/h3>/);
  if (i < 0) return null;
  const span = (html.slice(i, i + 6000).match(/<span[^>]*>([\s\S]*?)<\/span>/) || [])[1] || '';
  const 줄 = span.split(/<br\s*\/?>/i).map((s) => 글자만_(s)).filter(Boolean);
  const 핵심구절 = ((줄[0] || '').match(/^<\s*([\s\S]+?)\s*>$/) || [])[1] || '';
  const 출처줄 = 줄.find((l) => /거룩한\s*복음입니다/.test(l)) || '';
  const m = 출처줄.match(/✠?\s*(\S+?)(?:가|이)\s*전한\s*거룩한\s*복음입니다\.?\s*(.*)$/);
  const 출처 = m ? (m[1] + ' ' + m[2].trim()).trim() : '';
  if (!출처 && !핵심구절) return null;
  return { 출처, 핵심구절, 전례: 전례뽑기_(html) };
}

// 전례일: '[(녹) 연중 제32주일(평신도 주일)]' → '(녹)연중 제32주일'
// 끝에 붙은 괄호 설명과 ' - 첫째 미사' 같은 미사 구분은 뺍니다.
function 전례뽑기_(html) {
  const raw = 글자만_((html.match(/<p[^>]*class="[^"]*m_t_today01[^"]*"[^>]*>([\s\S]*?)<\/p>/) || [])[1] || '');
  let t = raw.replace(/^\[\s*/, '').replace(/\s*\]$/, '');
  const 색 = (t.match(/^\(([^)]{1,2})\)\s*/) || [])[0] || '';
  t = t.slice(색.length).replace(/\s+-\s+.*$/, '');
  while (/\s*\([^()]*\)\s*$/.test(t)) t = t.replace(/\s*\([^()]*\)\s*$/, '');
  t = t.trim();
  return t ? 색.replace(/\s+$/, '') + t : '';
}

function 글자만_(s) {
  return String(s)
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ').trim();
}

// 복음 탭의 열 위치 (없으면 '자동' 열을 만듦)
function 복음열_(sh, 만들기) {
  const 머리 = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getDisplayValues()[0].map((h) => String(h).trim());
  const 찾기 = (n) => { const i = 머리.indexOf(n); return i < 0 ? 0 : i + 1; };
  const 열 = { 날짜: 찾기('날짜') || 1, 복음: 찾기('복음') || 2, 핵심구절: 찾기('핵심구절') || 3, 요약: 찾기('요약'), 자동: 찾기('자동'), 전례: 찾기('전례') };
  if (!열.자동 && 만들기) {
    열.자동 = 머리.length + 1;
    sh.getRange(1, 열.자동).setValue('자동').setFontWeight('bold').setBackground('#e6ece6')
      .setNote('Y: 굿뉴스에서 자동으로 채운 줄 (직접 고치면 지워지고, 그 줄은 그대로 남습니다)');
    머리[열.자동 - 1] = '자동';
  }
  if (!열.전례 && 만들기) {
    열.전례 = 머리.length + 1;
    sh.getRange(1, 열.전례).setValue('전례').setFontWeight('bold').setBackground('#e6ece6')
      .setNote('그날 전례일 (예: (녹)연중 제32주일). 홈페이지 복음 카드 제목 옆에 표시됩니다.');
  }
  return 열;
}

function 날짜키_(v) {
  if (v instanceof Date && !isNaN(v)) return Utilities.formatDate(v, 'Asia/Seoul', 'yyyy-MM-dd');
  const d = 글날짜_(v);
  return d ? Utilities.formatDate(d, 'Asia/Seoul', 'yyyy-MM-dd') : '';
}

function 글날짜_(t) {
  const m = String(t || '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}

/* ---------- 여러 성당 ----------
 * 이 시트의 '성당목록' 탭에 성당을 한 줄씩 적습니다.
 *   아이디 | 성당이름 | 시트주소 | 상담이메일 | 군 | 공유계정 | 공유상태
 * - 새 성당: 아이디·성당이름·군(육군/해군/공군/해병대/국직)만 적으면
 *   그 성당 시트가 자동으로 만들어지고 시트주소가 채워집니다.
 * - 공유계정에 그 성당 신부님의 구글(Gmail) 주소를 적으면 그 시트만 편집자로 공유됩니다.
 * - 시트주소가 '기본'이면 이 시트(국방부 성당)를 씁니다.
 * - 상담이메일·공유계정은 홈페이지에 공개되지 않습니다.
 */
function 성당목록_(ss) {
  const sh = ss.getSheetByName(탭.성당);
  const 목록 = 표읽기_(sh)
    .map((r) => ({
      id: String(r['아이디'] || '').trim().toLowerCase(),
      name: String(r['성당이름'] || '').trim(),
      sheet: String(r['시트주소'] || '').trim(),
      email: String(r['상담이메일'] || '').trim(),
      group: String(r['군'] || '').trim(),
      pin: String(r['관리자비밀번호'] || '').trim(),
    }))
    .filter((c) => /^[a-z0-9-]+$/.test(c.id) && c.name);
  return 목록.length ? 목록 : [{ id: 'mnd', name: '국방부 성당', sheet: '', email: '', group: '' }];
}

function 성당찾기_(ss, id) {
  // 요청마다 '성당목록' 탭을 읽지 않도록 5분 저장 (탭을 고치면 바로 지워짐)
  const 목록 = 잠깐저장_('chapels', 300, () => 성당목록_(ss));
  const k = String(id || '').trim().toLowerCase();
  return 목록.find((c) => c.id === k) || 목록[0];
}

function 성당시트_(ss, 성당) {
  if (!성당 || !성당.sheet || 성당.sheet === '기본') return ss;
  try {
    const m = 성당.sheet.match(/\/d\/([\w-]{20,})/) || 성당.sheet.match(/^([\w-]{20,})$/);
    return m ? SpreadsheetApp.openById(m[1]) : ss;
  } catch (err) {
    console.warn('성당 시트 열기 실패(' + 성당.id + '): ' + err.message);
    return ss;
  }
}

// 처음 한 번: 성당목록 탭을 만들고 지금 성당을 기본 성당으로 넣음
function setupChapels() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  탭만들기_(ss, 탭.성당, [
    ['아이디', '성당이름', '시트주소', '상담이메일', '군', '공유계정', '공유상태'],
    ['mnd', '국방부 성당', '기본', 알림이메일, '국직', '', ''],
  ]);
  const sh = ss.getSheetByName(탭.성당);
  sh.getRange('A1').setNote('아이디: 영어 소문자·숫자로 (주소에 쓰임, 바꾸면 신자들이 다시 골라야 함)\n시트주소: 비우면 이 시트\n상담이메일: 상담 신청 알림을 받을 주소 (홈페이지에 공개되지 않음)');
  sh.setColumnWidth(3, 380);
  ss.toast('성당목록 탭을 만들었습니다.');
}

// 새 성당 만들기: '성당목록'에서 시트주소가 빈 줄마다 시트를 만들고, 공유계정이 있으면 공유
// (성당목록 탭을 고치면 자동으로 실행됩니다. 직접 실행해도 됩니다)
function 새성당만들기() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return;
  try {
    const main = SpreadsheetApp.getActiveSpreadsheet();
    const sh = main.getSheetByName(탭.성당);
    if (!sh) return;
    const v = sh.getDataRange().getValues();
    const 머리 = v[0].map((h) => String(h).trim());
    const 열 = (이름) => {
      let i = 머리.indexOf(이름);
      if (i < 0) { i = 머리.length; 머리.push(이름); sh.getRange(1, i + 1).setValue(이름).setFontWeight('bold').setBackground('#e6ece6'); }
      return i;
    };
    const cId = 열('아이디'), cName = 열('성당이름'), cSheet = 열('시트주소'), cShare = 열('공유계정'), cState = 열('공유상태');
    for (let r = 1; r < v.length; r++) {
      const id = String(v[r][cId] || '').trim().toLowerCase();
      const name = String(v[r][cName] || '').trim();
      if (!/^[a-z0-9-]+$/.test(id) || !name) continue;
      let url = String(v[r][cSheet] || '').trim();
      if (!url) {
        url = 성당시트새로_(name).getUrl();
        sh.getRange(r + 1, cSheet + 1).setValue(url);
      }
      const 계정 = String(v[r][cShare] || '').trim();
      const 상태 = String(v[r][cState] || '').trim();
      if (계정 && url !== '기본' && 상태 !== '공유함: ' + 계정) {
        try {
          const m = url.match(/\/d\/([\w-]{20,})/);
          if (m) SpreadsheetApp.openById(m[1]).addEditor(계정);
          sh.getRange(r + 1, cState + 1).setValue('공유함: ' + 계정);
        } catch (err) {
          sh.getRange(r + 1, cState + 1).setValue('공유 실패: ' + err.message.slice(0, 80));
        }
      }
    }
  } finally {
    lock.releaseLock();
  }
}

function 성당시트새로_(이름) {
  const ns = SpreadsheetApp.create(이름 + ' 홈페이지');
  ns.setSpreadsheetTimeZone('Asia/Seoul');
  탭만들기_(ns, 탭.정보, [
    ['항목', '내용'],
    ['성당이름', 이름],
    ['소개', ''],
    ['주소', '(주소를 적어 주세요)'],
    ['오시는길', ''],
    ['연락처', ''],
    ['사무실시간', ''],
    ['지도링크', 'https://map.naver.com/p/search/' + encodeURIComponent(이름)],
  ]);
  탭만들기_(ns, 탭.미사, [
    ['이름', '요일', '시간', '장소', '비고'],
    ['주일미사', '일', '10:00', 이름, '(시간을 확인해 고쳐 주세요)'],
  ]);
  탭만들기_(ns, 탭.변경, [['날짜', '시간', '장소', '안내', '이름']]);
  ns.getSheetByName(탭.변경).getRange('A2:A').setNumberFormat('yyyy-mm-dd');
  탭만들기_(ns, 탭.공지, [
    ['날짜', '제목', '내용', '고정', '이미지'],
    [Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd'), 이름 + ' 홈페이지를 시작합니다', '미사 시간과 공지를 이곳에서 안내합니다.', '', ''],
  ]);
  상담탭_(ns);
  기도탭_(ns);
  ns.getSheetByName(탭.상담).getRange('J2:J').setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(['접수', '연락함', '상담완료'], true).build());
  const 첫탭 = ns.getSheetByName('Sheet1') || ns.getSheetByName('시트1');
  if (첫탭 && ns.getSheets().length > 1) ns.deleteSheet(첫탭);
  // 제목 줄은 이 시트 주인만 고칠 수 있게 (경고만 띄움: 실수 방지)
  ns.getSheets().forEach((t) => {
    const p = t.getRange(1, 1, 1, t.getLastColumn() || 1).protect().setDescription('제목 줄: 바꾸면 홈페이지가 내용을 못 읽습니다');
    p.setWarningOnly(true);
  });
  ns.getSheetByName(탭.정보).getRange('A:A').protect().setDescription('항목 이름(A열): 바꾸면 홈페이지가 내용을 못 읽습니다').setWarningOnly(true);
  return ns;
}

/* ---------- 내부 도우미 ---------- */
function 표읽기_(sh) {
  if (!sh) return [];
  const v = sh.getDataRange().getDisplayValues();
  const 머리 = (v.shift() || []).map((h) => String(h).trim());
  return v
    .filter((r) => r.some((c) => String(c).trim()))
    .map((r) => {
      const o = {};
      머리.forEach((h, i) => { if (h) o[h] = String(r[i] || '').trim(); });
      return o;
    });
}

function 키값읽기_(sh) {
  const o = {};
  if (!sh) return o;
  sh.getDataRange().getDisplayValues().slice(1).forEach((r) => {
    const k = String(r[0] || '').trim();
    if (k) o[k] = String(r[1] || '').trim();
  });
  return o;
}

/* ---------- 휴대폰 알림(푸시) ----------
 * 신부님 전용 화면에서 '알림 받기'를 누른 휴대폰을 '알림구독' 탭(숨김)에 적어 두고,
 * 그 성당에 기도 부탁·상담이 들어오면 Firebase(mndchapel-d3dea)로 알림을 보냅니다.
 * 알림에는 이름·내용을 넣지 않고 "새 기도 부탁이 왔다"는 것만 보냅니다(잠금 화면 노출 방지).
 */
const FCM_프로젝트 = 'mndchapel-d3dea';
function 구독탭_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(탭.구독);
  if (!sh) {
    sh = ss.insertSheet(탭.구독);
    sh.appendRow(['성당아이디', '토큰', '등록일시', '기기']);
    sh.setFrozenRows(1);
    sh.hideSheet();
  }
  return sh;
}
// 처음 한 번: 휴대폰 알림 준비 (알림 보내기 권한 승인 + '알림구독' 탭 만들기)
function setupPush() {
  구독탭_();
  ScriptApp.getOAuthToken();
  SpreadsheetApp.getActiveSpreadsheet().toast('휴대폰 알림 준비가 끝났습니다.');
}

// 한 휴대폰이 신부님 알림과 평화 기도 알림을 함께 받을 수 있게, '평화기도'와 성당 알림은 따로 한 줄씩 둡니다
const 평화_아이디 = '평화기도';
function 구독저장_(id, token, 기기) {
  const sh = 구독탭_();
  const v = sh.getDataRange().getValues();
  const 지금 = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm');
  const 평화 = id === 평화_아이디;
  for (let i = 1; i < v.length; i++) {
    if (String(v[i][1]) === token && (String(v[i][0]) === 평화_아이디) === 평화) { sh.getRange(i + 1, 1, 1, 4).setValues([[id, token, 지금, 기기]]); return; }
  }
  sh.appendRow([id, token, 지금, 기기]);
}
function 구독삭제_(token, 평화) {
  const sh = 구독탭_();
  const v = sh.getDataRange().getValues();
  for (let i = v.length - 1; i >= 1; i--) {
    if (String(v[i][1]) === token && (String(v[i][0]) === 평화_아이디) === !!평화) sh.deleteRow(i + 1);
  }
}
function 푸시보내기_(성당id, 제목, 내용, 주소, 꼬리표) {
  try {
    const sh = 구독탭_();
    const v = sh.getDataRange().getValues();
    const 대상 = [];
    for (let i = 1; i < v.length; i++) if (String(v[i][0]) === 성당id && v[i][1]) 대상.push({ t: String(v[i][1]), row: i + 1 });
    if (!대상.length) return 0;
    const auth = 'Bearer ' + ScriptApp.getOAuthToken();
    const res = UrlFetchApp.fetchAll(대상.map((x) => ({
      url: 'https://fcm.googleapis.com/v1/projects/' + FCM_프로젝트 + '/messages:send',
      method: 'post', contentType: 'application/json', headers: { Authorization: auth }, muteHttpExceptions: true,
      payload: JSON.stringify({ message: { token: x.t, data: { title: 제목, body: 내용, url: 주소 || '/admin/', tag: 꼬리표 || 'chapel-admin' },
        webpush: { headers: { Urgency: 'high', TTL: '86400' } } } }),
    })));
    const 지울 = [];
    let 보냄 = 0;
    res.forEach((r, i) => {
      const c = r.getResponseCode();
      if (c === 200) 보냄++;
      else if (c === 404 || /UNREGISTERED/.test(r.getContentText())) 지울.push(대상[i].row);
      else console.warn('푸시 실패 ' + c + ': ' + r.getContentText().slice(0, 300));
    });
    지울.sort((a, b) => b - a).forEach((row) => sh.deleteRow(row));
    return 보냄;
  } catch (err) {
    console.warn('푸시 실패: ' + err.message);
    return 0;
  }
}

/* ---------- 한반도 평화를 위한 밤 9시 주모경 (알림 신청한 분께만 매일 밤 9시 알림) ----------
 * 주교회의 민족화해위원회 제2026-30호 · 기간 2026. 12. 8. ~ 2027. 12. 8.
 * 처음 한 번 setupPeace 를 실행하면 매일 저녁 8시대에 '오늘 밤 9시 정각' 알림을 예약합니다.
 */
function 평화알림_(d) {
  // 함께 기도한 사람 수: 'amen'은 하나 더하고, 'count'는 보기만 (하루 한 번만 세는 것은 휴대폰에서 막음)
  if (d.action === 'amen' || d.action === 'count') {
    const p = PropertiesService.getScriptProperties();
    const 오늘 = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
    let today = Number(p.getProperty('peace:' + 오늘) || 0);
    let total = Number(p.getProperty('peace:total') || 0);
    if (d.action === 'amen') {
      today++; total++;
      p.setProperties({ ['peace:' + 오늘]: String(today), 'peace:total': String(total) });
    }
    return json_({ ok: true, today: today, total: total });
  }
  const token = String(d.token || '').trim();
  if (!token || token.length > 400) return json_({ ok: false, error: '알림 정보가 올바르지 않습니다.' });
  if (d.action === 'subscribe') {
    const 성당 = String(d.chapel || '').replace(/[^a-z0-9-]/gi, '').slice(0, 30);
    구독저장_(평화_아이디, token, 자르기_(d.device, 20) + (성당 ? ' · ' + 성당 : ''));
    return json_({ ok: true, on: true });
  }
  if (d.action === 'unsubscribe') { 구독삭제_(token, true); return json_({ ok: true, on: false }); }
  if (d.action === 'test') {
    // 신청한 그 휴대폰 한 대에만 시험 알림
    const r = UrlFetchApp.fetch('https://fcm.googleapis.com/v1/projects/' + FCM_프로젝트 + '/messages:send', {
      method: 'post', contentType: 'application/json', headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true,
      payload: JSON.stringify({ message: { token: token, data: { title: '🕊 평화를 위한 밤 9시 기도', body: '알림이 잘 옵니다. 매일 밤 9시에 이렇게 알려 드립니다.', url: '/peace/#pray', tag: 'peace' } } }),
    });
    return json_({ ok: r.getResponseCode() === 200 });
  }
  return json_({ ok: false, error: '알 수 없는 요청입니다.' });
}

function 평화알림보내기() {
  const n = 푸시보내기_(평화_아이디, '🕊 밤 9시, 평화를 위한 기도', '주님의 기도·성모송·영광송을 바치고 한반도와 세계의 평화를 위해 함께 기도해요.', '/peace/#pray', 'peace');
  console.log('평화 기도 알림 ' + n + '명에게 보냄');
}
// 매일 저녁 8시대에 실행: 오늘 밤 9시 정각에 한 번 보내도록 예약 (지난 예약은 정리)
function 평화알림예약() {
  ScriptApp.getProjectTriggers().filter((t) => t.getHandlerFunction() === '평화알림보내기').forEach((t) => ScriptApp.deleteTrigger(t));
  const 오늘 = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
  const 아홉시 = new Date(오늘 + 'T21:00:00+09:00');
  if (아홉시.getTime() - Date.now() < 60 * 1000) return;
  ScriptApp.newTrigger('평화알림보내기').timeBased().at(아홉시).create();
}
// 처음 한 번만 실행
function setupPeace() {
  ScriptApp.getProjectTriggers().filter((t) => t.getHandlerFunction() === '평화알림예약').forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('평화알림예약').timeBased().everyDays(1).atHour(20).inTimezone('Asia/Seoul').create();
  평화알림예약();
  SpreadsheetApp.getActiveSpreadsheet().toast('밤 9시 평화 기도 알림을 준비했습니다.');
}

/* ---------- 신부님 전용: 내 성당 기도 부탁·상담 목록 ----------
 * '성당목록' 탭의 '관리자비밀번호' 칸에 적은 번호로만 그 성당 것을 볼 수 있습니다.
 * 틀린 번호를 10분에 5번 넘게 넣으면 잠시 막습니다.
 */
function 관리자_(d) {
  const main = SpreadsheetApp.getActiveSpreadsheet();
  const 성당 = 성당찾기_(main, d.chapel);
  const cache = CacheService.getScriptCache();
  const 키 = 'adm-fail:' + 성당.id;
  const 실패 = Number(cache.get(키) || 0);
  if (실패 >= 5) return json_({ ok: false, error: '비밀번호를 여러 번 틀려 잠시 막았습니다. 10분 뒤 다시 해 주세요.' });
  const pin = String(d.pin || '').trim();
  if (!성당.pin || pin !== 성당.pin) {
    cache.put(키, String(실패 + 1), 600);
    return json_({ ok: false, error: 성당.pin ? '비밀번호가 맞지 않습니다.' : '이 성당은 아직 관리자 비밀번호가 정해지지 않았습니다.' });
  }
  cache.remove(키);
  const ss = 성당시트_(main, 성당);

  // 이 휴대폰으로 알림 받기 / 그만 받기 / 시험 알림
  let 시험 = null;
  if (d.action === 'subscribe' && d.token) 구독저장_(성당.id, 자르기_(d.token, 400), 자르기_(d.device, 80));
  if (d.action === 'unsubscribe' && d.token) 구독삭제_(String(d.token));
  if (d.action === 'testpush') 시험 = 푸시보내기_(성당.id, '🔔 알림 시험', 성당.name + ' · 이 휴대폰으로 알림이 잘 옵니다', '/admin/');

  // 기도 부탁 처리 표시 바꾸기
  if (d.action === 'mark') {
    const sh = 기도탭_(ss);
    const r = Number(d.row);
    if (r >= 2 && r <= sh.getLastRow()) sh.getRange(r, 7).setValue(d.done ? '미사 봉헌함' : '접수');
  }

  const 읽기 = (sh, n) => {
    if (!sh || sh.getLastRow() < 2) return [];
    const 첫 = Math.max(2, sh.getLastRow() - n + 1);
    const v = sh.getRange(첫, 1, sh.getLastRow() - 첫 + 1, sh.getLastColumn()).getDisplayValues();
    const h = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
    return v.map((row, i) => { const o = { row: 첫 + i }; h.forEach((k, j) => { o[k] = row[j]; }); return o; }).reverse();
  };
  return json_({
    ok: true,
    name: 성당.name,
    pushed: 시험,
    prays: 읽기(기도탭_(ss), 80),
    consults: 읽기(ss.getSheetByName(탭.상담), 40),
  });
}

/* ---------- 기도 부탁 ----------
 * 고른 성당 시트의 '기도부탁' 탭에 저장하고, 그 성당 신부님께 내용을 담아 메일로 알림
 */
function 기도부탁받기_(d) {
  const 구분 = 자르기_(d.kind, 20);
  const 대상 = 자르기_(d.for, 60);
  if (!구분 || !대상) return json_({ ok: false, error: '기도 종류와 기도받을 분은 꼭 필요합니다.' });
  if (d.agree !== true) return json_({ ok: false, error: '개인정보 동의가 필요합니다.' });
  const main = SpreadsheetApp.getActiveSpreadsheet();
  const 성당 = 성당찾기_(main, d.chapel);
  const ss = 성당시트_(main, 성당);
  const sh = 기도탭_(ss);
  const 지금 = new Date();
  const 지향 = 자르기_(d.message, 200);
  const 부탁 = 자르기_(d.name, 40);
  const 예물 = d.offering === true ? '봉헌 예정' : '';
  const 행 = [Utilities.formatDate(지금, 'Asia/Seoul', 'yyyy-MM-dd HH:mm'), 구분, 대상, 지향, 부탁, 예물, '접수', ''].map(안전하게_);
  const r = sh.getLastRow() + 1;
  sh.getRange(r, 1, 1, 행.length).setNumberFormat('@').setValues([행]);

  const 받는이 = 성당.email || 알림이메일;
  if (받는이) {
    const 연 = /떠난/.test(구분);
    MailApp.sendEmail(
      받는이,
      '[' + 성당.name + '] ' + (연 ? '🕯️ 연미사' : '🙏 생미사') + ' 기도 부탁 · ' + 대상,
      성당.name + '에 기도 부탁이 들어왔습니다.\n\n' +
      '· 구분: ' + 구분 + (연 ? ' (연미사)' : ' (생미사)') + '\n' +
      '· 기도받을 분: ' + 대상 + '\n' +
      (지향 ? '· 기도 지향: ' + 지향 + '\n' : '') +
      (부탁 ? '· 부탁하신 분: ' + 부탁 + '\n' : '') +
      (예물 ? '· 미사 예물: 봉헌하겠다고 하셨습니다 (계좌 안내됨)\n' : '') +
      '\n전체 목록: ' + ss.getUrl()
    );
  }
  푸시보내기_(성당.id, (/떠난/.test(구분) ? '🕯️ 연미사' : '🙏 생미사') + ' 기도 부탁이 왔습니다', 성당.name + ' · 눌러서 확인하세요', '/admin/');
  return json_({ ok: true });
}

function 기도탭_(ss) {
  let sh = ss.getSheetByName(탭.기도);
  if (!sh) {
    sh = ss.insertSheet(탭.기도);
    sh.appendRow(기도_머리글);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, 기도_머리글.length).setFontWeight('bold').setBackground('#e6ece6');
    sh.getRange('G2:G').setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(['접수', '미사 봉헌함'], true).build());
    sh.getRange(1, 1, 1, 기도_머리글.length).protect().setDescription('제목 줄: 바꾸면 기도 부탁이 저장되지 않습니다').setWarningOnly(true);
  }
  return sh;
}

function 상담탭_(ss) {
  let sh = ss.getSheetByName(탭.상담);
  if (!sh) {
    sh = ss.insertSheet(탭.상담);
    sh.appendRow(상담_머리글);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, 상담_머리글.length).setFontWeight('bold').setBackground('#e6ece6');
  }
  return sh;
}

function 탭만들기_(ss, 이름, 행들) {
  if (ss.getSheetByName(이름)) return; // 이미 있으면 건드리지 않음
  const sh = ss.insertSheet(이름);
  const 폭 = Math.max(...행들.map((r) => r.length));
  const 채움 = 행들.map((r) => r.concat(Array(폭 - r.length).fill('')));
  sh.getRange(1, 1, 채움.length, 폭).setNumberFormat('@').setValues(채움);
  sh.setFrozenRows(1);
  sh.getRange(1, 1, 1, 폭).setFontWeight('bold').setBackground('#e6ece6');
  sh.autoResizeColumns(1, 폭);
}

function 자르기_(v, n) {
  return String(v == null ? '' : v).trim().slice(0, n);
}

// '=', '+', '-', '@'로 시작하는 값이 수식으로 실행되지 않도록
function 안전하게_(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- 매일 미사 전례문 자동 가져오기 ----------
 * 굿뉴스 매일미사에서 오늘부터 2주 동안의 전례문을 읽어,
 * 아직 '전례문 …' 탭이 없는 날짜만 '전례문 양식'을 복사해 새 탭으로 채웁니다.
 * - 이미 있는 탭(직접 넣거나 고친 것)은 건드리지 않습니다.
 * - 처음 한 번 'setupLiturgy'를 실행하면 매일 새벽 4시에 자동으로 돕니다.
 */
const 전례문_며칠앞까지 = 14;

function setupLiturgy() {
  ScriptApp.getProjectTriggers().forEach((t) => {
    if (t.getHandlerFunction() === '전례문채우기') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('전례문채우기').timeBased().everyDays(1).atHour(4).inTimezone('Asia/Seoul').create();
  const n = 전례문채우기();
  SpreadsheetApp.getActiveSpreadsheet().toast(`전례문 자동 가져오기를 켰습니다. (새로 만든 날짜 ${n}개)`);
}

function 전례문채우기() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return 0;
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const 양식 = ss.getSheetByName(전례문_양식);
    if (!양식) return 0;
    const 있는날 = new Set(전례문탭들_(ss).map(전례문읽기_).filter(Boolean).map((o) => o.date));
    let 만든수 = 0;
    날마다_(전례문_며칠앞까지).forEach((k) => {
      if (있는날.has(k)) return;
      const o = 굿뉴스전례문_(k);
      if (!o) return;
      const 이름 = 빈탭이름_(ss, '전례문 ' + k.slice(5, 7) + k.slice(8, 10));
      const sh = 양식.copyTo(ss).setName(이름);
      // 날짜 순서대로 놓기
      const 뒤 = 전례문탭들_(ss).filter((x) => x.getName() !== 이름 && (전례문읽기_(x) || {}).date > k)
        .sort((a, b) => a.getIndex() - b.getIndex())[0];
      ss.setActiveSheet(sh);
      ss.moveActiveSheet(뒤 ? 뒤.getIndex() : ss.getNumSheets());
      const 항목 = sh.getRange(1, 1, sh.getLastRow(), 1).getValues().map((r) => String(r[0]).trim());
      항목.forEach((h, i) => {
        if (i === 0 || !(h in o)) return;
        sh.getRange(i + 1, 2).setNumberFormat('@').setValue(o[h]);
      });
      있는날.add(k);
      만든수++;
    });
    return 만든수;
  } finally {
    lock.releaseLock();
  }
}

function 빈탭이름_(ss, 이름) {
  let n = 이름, i = 2;
  while (ss.getSheetByName(n)) n = 이름 + ' (' + (i++) + ')';
  return n;
}

function 굿뉴스전례문_(날짜키) {
  try {
    const res = UrlFetchApp.fetch(굿뉴스_주소 + 날짜키, { muteHttpExceptions: true, followRedirects: true });
    if (res.getResponseCode() !== 200) return null;
    return 전례문뽑기_(res.getContentText('UTF-8'), 날짜키);
  } catch (err) {
    console.warn('굿뉴스 전례문 실패 ' + 날짜키 + ': ' + err.message);
    return null;
  }
}

// 굿뉴스 페이지 → 시트 항목 { '전례일': …, '제1독서 본문': … }
function 전례문뽑기_(html, 날짜키) {
  const 줄글 = (x) => String(x)
    .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d)>/gi, '\n').replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\r/g, '');
  const 칸 = {};
  html.split(/<h3[^>]*class="[^"]*bd_tit[^"]*"[^>]*>/i).slice(1).forEach((p) => {
    const i = p.indexOf('</h3>');
    if (i < 0) return;
    const 제목 = 줄글(p.slice(0, i)).trim();
    if (!(제목 in 칸)) 칸[제목] = 줄글(p.slice(i + 5));
  });
  if (!칸['복음'] || !칸['제1독서']) return null;

  const 줄들 = (t) => String(t || '').split('\n').map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const 표시 = /^<[^>]*>$/;
  const 전체 = Object.keys(칸).map((k) => 칸[k]).join('\n');
  const 맺음 = (L) => L.map((s) => s
    .replace(/^성부와 성령과\s*…+\.?$/, '성부와 성령과 함께 천주로서 영원히 살아 계시며 다스리시는 성자 우리 주 예수 그리스도를 통하여 비나이다.')
    .replace(/^우리 주\s*…+\.?$/, '우리 주 그리스도를 통하여 비나이다.')
    .replace(/^(\S+께서는) 성부와\s*…+\.?$/, '$1 성부와 성령과 함께 천주로서 영원히 살아 계시며 다스리시나이다.')
    .replace(/^(\S+께서는) 영원히\s*…+\.?$/, '$1 영원히 살아 계시며 다스리시나이다.'));
  const 기도 = (t) => 맺음(줄들(t).filter((s) => !표시.test(s))).join('\n');
  const 절번호빼기 = (s) => s.replace(/(^|\s)\d+(?:,\d+)?(?=\s)/g, '$1').replace(/\s+/g, ' ').trim();
  const 문장나누기 = (s) => s.split(/(?<=[.?!]['’”]?)\s+/).map((x) => x.trim()).filter(Boolean).join('\n');
  const 출처같음 = (s) => /\d/.test(s) && /[,.]/.test(s) && s.length < 60 && !/[다요]\.$/.test(s);

  // 독서·복음: 소제목, 출처, 본문
  const 읽기 = (t, 복음) => {
    const L = 줄들(t);
    let 소제목 = '', 출처 = '', 본문 = [], 본문중 = false;
    for (const s of L) {
      if (!본문중) {
        if (!소제목 && 표시.test(s)) { 소제목 = s.slice(1, -1).trim(); continue; }
        const m = 복음
          ? s.match(/^✠?\s*(\S+?)(?:가|이)\s*전한\s*거룩한\s*복음(?:의\s*시작)?입니다\.?\s*(.*)$/)
          : s.match(/^▥?\s*(.+?)의?\s*말씀입니다\.?\s*(.*)$/);
        if (m) {
          let 책 = m[1].replace(/^사도\s+\S+의\s+/, '').replace(/의$/, '').trim();
          if (복음) 책 = { 마태오: '마태', 마르코: '마르', 루카: '루카', 요한: '요한' }[책] || 책;
          출처 = (책 + ' ' + m[2].trim()).trim();
          본문중 = true;
        }
        continue;
      }
      if (/^주님의 말씀입니다/.test(s) || /^<(또는|강론)/.test(s) || /^◎/.test(s)) break;
      본문.push(절번호빼기(s));
    }
    return { 소제목, 출처, 본문: 본문.filter(Boolean).join('\n') };
  };

  const o = {};
  o['날짜'] = 날짜키;
  const 전례 = 전례뽑기_(html);                           // '(녹)연중 제34주간 월요일'
  const 색 = (전례.match(/^\((.)/) || [])[1] || '';
  o['전례일'] = 전례.replace(/^\([^)]*\)\s*/, '');
  o['시기 색'] = { 녹: '녹색', 자: '자색', 백: '백색', 홍: '홍색', 장: '장미색' }[색] || '녹색';
  o['대영광송'] = /<대영광송>/.test(전체) ? '예' : '아니요';
  o['신경'] = /<신경/.test(전체) ? '예' : '아니요';

  // 입당송
  const 입 = 줄들(칸['입당송']).map((s) => s.replace(/<[^>]*>/g, '').trim()).filter(Boolean);
  if (입.length) {
    if (입.length > 1 && 출처같음(입[0])) { o['입당송 출처'] = 입[0]; o['입당송'] = 입.slice(1).join(' '); }
    else o['입당송'] = 입.join(' ');
  }
  o['본기도'] = 기도(칸['본기도']);

  const r1 = 읽기(칸['제1독서']);
  o['제1독서 출처'] = r1.출처; o['제1독서 소제목'] = r1.소제목; o['제1독서 본문'] = r1.본문;

  // 화답송
  const 화 = 줄들(칸['화답송']);
  if (화.length) {
    if (!/^[◎○]/.test(화[0])) o['화답송 출처'] = 화[0].replace(/\s*\(◎[^)]*\)\s*$/, '');
    o['화답송 후렴'] = ((화.find((s) => /^◎/.test(s)) || '').replace(/^◎\s*/, ''));
    o['화답송 본문'] = 화.filter((s) => /^○/.test(s)).map((s) => 문장나누기(s.replace(/^○\s*/, '').replace(/\s*◎\s*$/, ''))).join('\n\n');
  }

  if (칸['제2독서']) {
    const r2 = 읽기(칸['제2독서']);
    o['제2독서 출처'] = r2.출처; o['제2독서 소제목'] = r2.소제목; o['제2독서 본문'] = r2.본문;
  }

  // 복음 환호송
  const 환 = 줄들(칸['복음 환호송']);
  if (환.length) {
    if (!/^[◎○]/.test(환[0])) o['복음 환호송 출처'] = 환[0];
    o['복음 환호송'] = 환.filter((s) => /^○/.test(s)).map((s) => 문장나누기(s.replace(/^○\s*/, ''))).join('\n');
  }

  const g = 읽기(칸['복음'], true);
  o['복음 출처'] = g.출처; o['복음 소제목'] = g.소제목; o['복음 본문'] = g.본문;

  // 보편 지향 기도 (주일·대축일): 지향마다 응답을 붙임
  if (칸['보편 지향 기도']) {
    const 묶음 = [];
    줄들(칸['보편 지향 기도']).filter((s) => !표시.test(s)).forEach((s) => {
      if (/^\d+\./.test(s) || !묶음.length) 묶음.push([s]); else 묶음[묶음.length - 1].push(s);
    });
    o['보편 지향 기도'] = 묶음.map((b) => b.concat('◎ 주님, 저희의 기도를 들어주소서.').join('\n')).join('\n\n');
  }

  o['예물 기도'] = 기도(칸['예물기도'] || 칸['예물 기도']);
  if (칸['감사송']) o['감사송'] = 줄들(칸['감사송']).join('\n');

  // 영성체송: <또는>으로 나뉜 것은 빈 줄로
  const 영 = 줄들(칸['영성체송']);
  if (영.length) {
    const 묶음 = [[]];
    영.forEach((s) => { if (/^<\s*또는\s*>$/.test(s)) 묶음.push([]); else if (!표시.test(s)) 묶음[묶음.length - 1].push(s); });
    o['영성체송'] = 묶음.filter((b) => b.length).map((b) => b.join('\n')).join('\n\n');
  }
  const 묵상 = 줄들(칸['영성체 후 묵상']).filter((s) => !표시.test(s)).join('\n');
  if (묵상) o['영성체 후 묵상'] = 묵상;
  o['영성체 후 기도'] = 기도(칸['영성체 후 기도']);
  return o;
}

/* ---------- 빠르게 열리기: 30분마다 미리 받아 두기 ----------
 * 교구 홈페이지(주보·주교님 동정)에서 받아 오는 데 몇 초씩 걸리므로,
 * 성당 앱을 여는 사람이 그 시간을 기다리지 않도록 미리 받아 저장해 둡니다.
 */
function 미리받아두기() {
  주보_(true);
  동정_(true);
}
// 처음 한 번만 실행
function setupSpeed() {
  ScriptApp.getProjectTriggers().filter((t) => t.getHandlerFunction() === '미리받아두기').forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('미리받아두기').timeBased().everyMinutes(30).create();
  미리받아두기();
  SpreadsheetApp.getActiveSpreadsheet().toast('30분마다 미리 받아 두도록 준비했습니다.');
}
