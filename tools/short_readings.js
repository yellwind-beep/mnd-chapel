// 굿뉴스 매일미사 페이지에서 독서·복음의 '짧은 독서'(<또는> 뒤에 오는 같은 책의 짧은 판)를 찾아 JSON으로 출력
// 사용: node tools/short_readings.js page.html
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', '구글스크립트_Code.gs'), 'utf8');
function fn(name) {
  const i = src.indexOf('function ' + name + '(');
  let j = src.indexOf('{', i), d = 0;
  for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}' && --d === 0) return src.slice(i, k + 1); }
}
eval(['글자만_', '전례뽑기_', '전례문뽑기_'].map(fn).join('\n'));
const html = fs.readFileSync(process.argv[2], 'utf8');
const main = 전례문뽑기_(html, '') || {};
const out = { main: {}, short: {} };
const MARK = /&lt;\s*또는\s*&gt;|<\s*또는\s*>/;
for (const sec of ['제1독서', '제2독서', '복음']) {
  out.main[sec] = main[sec + ' 출처'] || '';
  // 그 칸의 HTML에서 <또는> 앞부분을 지운 페이지를 만들어 같은 해석기로 읽음
  const parts = html.split(/(<h3[^>]*class="[^"]*bd_tit[^"]*"[^>]*>)/i);
  let changed = false;
  for (let i = 1; i < parts.length; i += 2) {
    const body = parts[i + 1] || '';
    const t = body.indexOf('</h3>');
    if (t < 0 || body.slice(0, t).replace(/<[^>]+>/g, '').trim() !== sec) continue;
    const rest = body.slice(t + 5), m = rest.search(MARK);
    if (m < 0) break;
    parts[i + 1] = body.slice(0, t + 5) + rest.slice(m).replace(MARK, '');
    changed = true; break;
  }
  if (!changed) continue;
  const alt = 전례문뽑기_(parts.join(''), '') || {};
  const a = { 출처: alt[sec + ' 출처'] || '', 소제목: alt[sec + ' 소제목'] || '', 본문: alt[sec + ' 본문'] || '' };
  const book = (s) => (s.match(/^(.*?)\s*\d/) || [])[1] || '';
  const chap = (s) => (s.match(/(\d+),/) || [])[1] || '';
  if (a.본문 && book(a.출처) === book(main[sec + ' 출처'] || '') && chap(a.출처) === chap(main[sec + ' 출처'] || '')
      && a.본문.length < (main[sec + ' 본문'] || '').length) out.short[sec] = a;
}
console.log(JSON.stringify(out));
