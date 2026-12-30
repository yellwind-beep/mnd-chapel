#!/usr/bin/env python3
"""놀이 파일(story/minis/*.js)에서 공통 목록 두 가지를 저절로 만든다. deploy_preview.py 가 배포 전에 부른다.

  1) index.html · story/index.html 의 놀이 파일 <script> 줄 — 폴더에 있는 놀이 파일 전부(_kit.js 먼저)
  2) story/minis/meta.json — 놀이 파일마다 적은 정보(PAUL_MINI_META)를 모은 것 (관리자 화면이 읽음)

작업 창에서 새 놀이 파일을 만들어 시험할 때도 돌려도 된다(원본의 index.html 이 바뀌지만, 그 파일은 커밋하지 않는다).
  python3 minis_build.py [원본 폴더, 기본 /home/claude/journey]
"""
import os, re, sys, json, subprocess

SRC = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/journey'
MD = os.path.join(SRC, 'story', 'minis')
names = sorted(f[:-3] for f in os.listdir(MD) if f.endswith('.js'))
names = (['_kit'] if '_kit' in names else []) + [n for n in names if n != '_kit']

for ix, pre in (('index.html', 'story/minis/'), ('story/index.html', 'minis/')):
    p = os.path.join(SRC, ix); h = open(p, encoding='utf8').read()
    run = re.compile(r'(?:<script src="' + re.escape(pre) + r'[\w-]+\.js(?:\?v=[^"]*)?"></script>\s*)+')
    m = run.search(h)
    if not m:
        sys.exit(f'{ix}: 놀이 파일 <script> 줄을 찾지 못했어요')
    v = re.search(r'\?v=([^"]*)"', m.group(0)); v = v.group(1) if v else 'dev'
    tail = re.search(r'\s*$', m.group(0)).group(0)
    new = ''.join(f'<script src="{pre}{n}.js?v={v}"></script>' for n in names) + tail
    if run.search(h, m.end()):
        sys.exit(f'{ix}: 놀이 파일 줄이 두 군데 있어요. 손으로 하나로 합쳐 주세요')
    h = h[:m.start()] + new + h[m.end():]
    open(p, 'w', encoding='utf8').write(h)

js = r"""
const fs = require('fs'), path = require('path'), D = process.argv[1]; const window = {}; const out = {}, bad = [];
for (const f of fs.readdirSync(D).filter((f) => f.endsWith('.js') && f !== '_kit.js').sort()) {
  const s = fs.readFileSync(path.join(D, f), 'utf8'), i = s.indexOf('(window.PAUL_MINI_META');
  if (i < 0) { bad.push(f); continue; }
  try { new Function('window', s.slice(i))(window); } catch (e) { bad.push(f + ' ' + e.message); }
}
Object.assign(out, window.PAUL_MINI_META || {});
process.stdout.write(JSON.stringify({ meta: out, bad }));
"""
r = json.loads(subprocess.run(['node', '-e', js, MD], capture_output=True, text=True, check=True).stdout)
json.dump(r['meta'], open(os.path.join(MD, 'meta.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(f'놀이 파일 {len(names) - 1}개 목록 갱신, 정보 {len(r["meta"])}개 → story/minis/meta.json')
if r['bad']:
    print('⚠ 놀이 정보(PAUL_MINI_META)가 없거나 읽지 못한 파일:', ', '.join(r['bad']))
