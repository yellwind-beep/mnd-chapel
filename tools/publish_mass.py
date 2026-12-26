"""미사 자료(군종병용) 앱에 올리기 — 이 스크립트 하나로만 올립니다.

  python3 tools/publish_mass.py "<주일 폴더>"
  예) python3 tools/publish_mass.py "/path/1213 대림 제3주일"

폴더 안에 아래 4개 파일이 있어야 합니다 (이름 규칙 그대로):
  MMDD <전례일> 반주.pptx / 반주.pdf / 반주없음.pptx / 반주없음.pdf
셋째 판 '미사곡없음'(성가만, 미사곡은 말로)은 폴더에 없으면 반주판·반주없음판에서 자동으로 만들어 함께 올립니다
(tools/make_nomass.py). 폴더에 MMDD <전례일> 미사곡없음.pptx/.pdf 가 있으면 그것을 씁니다.

하는 일
  1) 보편지향기도 4개가 모두 들어 있는지 PPT에서 확인 (없으면 멈춤)
  2) files/YYYY-MM-DD/accomp|plain.pptx|pdf 로 복사
  3) files/list.json 에 그 주일을 넣거나 바꿈 (날짜순)
그다음 git commit / push 하면 앱에 나옵니다. 화면 안내 문구는 건드리지 않습니다.

짧은 독서판: python3 tools/publish_mass.py "<짧은 독서판 주일 폴더>" --variant short
  → files/YYYY-MM-DD/short/ 에 올리고 그 주일 목록에 'short' 로 붙입니다 (긴 독서판을 먼저 올린 뒤에).
"""
import json, os, re, shutil, sys, zipfile, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIST = os.path.join(ROOT, 'files', 'list.json')


def prayers_in_pptx(path):
    z = zipfile.ZipFile(path)
    t = ''.join(z.read(n).decode('utf8', 'ignore') for n in z.namelist() if re.match(r'ppt/slides/slide\d+\.xml$', n))
    return re.sub(r'<[^>]+>', '', t).count('기도를 들어주소서')


def check(path):
    n = prayers_in_pptx(path)
    if n < 4:
        sys.exit(f'멈춤: {os.path.basename(path)} 에 보편지향기도가 {n}개뿐입니다. 4개 모두 넣은 배포용을 만들어 주세요.')
    return n


def main(folder, variant=None):
    name = os.path.basename(os.path.normpath(folder))           # "1213 대림 제3주일"
    m = re.match(r'(\d{2})(\d{2})\s+(.+)$', name)
    if not m: sys.exit('폴더 이름은 "MMDD 전례일" 형식이어야 합니다. 예) 1213 대림 제3주일')
    mm, dd, title = m.group(1), m.group(2), m.group(3).strip()
    today = datetime.date.today()
    year = today.year + (1 if int(mm) < today.month - 6 else 0)
    date = f'{year}-{mm}-{dd}'
    src = {
        'accomp.pptx': f'{name} 반주.pptx', 'accomp.pdf': f'{name} 반주.pdf',
        'plain.pptx': f'{name} 반주없음.pptx', 'plain.pdf': f'{name} 반주없음.pdf',
    }
    for k, f in src.items():
        if not os.path.exists(os.path.join(folder, f)): sys.exit(f'멈춤: 파일이 없습니다 → {f}')
    opt = {'nomass.pptx': f'{name} 미사곡없음.pptx', 'nomass.pdf': f'{name} 미사곡없음.pdf'}
    if all(os.path.exists(os.path.join(folder, f)) for f in opt.values()): src.update(opt)
    for k in [k for k in ('accomp.pptx', 'plain.pptx', 'nomass.pptx') if k in src]: print(f'  {src[k]}: 보편지향기도 {check(os.path.join(folder, src[k]))}곳 확인')
    out = os.path.join(ROOT, 'files', date, *(['short'] if variant == 'short' else [])); os.makedirs(out, exist_ok=True)
    for k, f in src.items(): shutil.copyfile(os.path.join(folder, f), os.path.join(out, k))
    if 'nomass.pptx' not in src:     # 셋째 판 자동 만들기
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        try: from make_nomass import build
        except ImportError: sys.exit('멈춤: 미사곡없음 판을 만들려면 python-pptx, pypdf 가 필요합니다 → pip install python-pptx pypdf')
        j = lambda k: os.path.join(out, k)
        build(j('accomp.pptx'), j('accomp.pdf'), j('plain.pptx'), j('plain.pdf'), j('nomass.pptx'), j('nomass.pdf'))
        print(f'  미사곡없음(자동): 보편지향기도 {check(j("nomass.pptx"))}곳 확인')
        src.update({'nomass.pptx': '', 'nomass.pdf': ''})
    L = json.load(open(LIST)) if os.path.exists(LIST) else []
    base = f'/files/{date}/' + ('short/' if variant == 'short' else '')
    fs = {'ppt-반주': base + 'accomp.pptx', 'pdf-반주': base + 'accomp.pdf',
          'ppt-무반주': base + 'plain.pptx', 'pdf-무반주': base + 'plain.pdf',
          **({'ppt-미사곡없음': base + 'nomass.pptx', 'pdf-미사곡없음': base + 'nomass.pdf'} if 'nomass.pptx' in src else {})}
    if variant == 'short':
        e = next((x for x in L if x.get('date') == date), None)
        if not e: sys.exit('멈춤: 긴 독서판을 먼저 올려야 짧은 독서판을 붙일 수 있습니다')
        e['short'] = fs
    else:
        L = [x for x in L if x.get('date') != date]
        L.append({'date': date, 'title': title, 'name': name, 'files': fs})
        old = os.path.join(ROOT, 'files', date, 'short')      # 다시 올릴 때 예전 짧은 독서판은 지움 (짧은 독서판은 뒤이어 다시 올림)
        if os.path.isdir(old): shutil.rmtree(old)
    L.sort(key=lambda x: x['date'])
    open(LIST, 'w').write(json.dumps(L, ensure_ascii=False, indent=1) + '\n')
    print(f'올림 준비 끝: {date} {title} → git add files && git commit && git push')


def check_all():
    """올라가 있는 목록 전체 점검 (배포 전에 돌려 보기)"""
    bad = 0
    for x in json.load(open(LIST)):
        for tag, fs in (('', x['files']), (' 짧은독서', x.get('short') or {})):
            for k in [k for k in ('ppt-반주', 'ppt-무반주', 'ppt-미사곡없음') if k in fs]:
                p = os.path.join(ROOT, fs[k].lstrip('/'))
                n = prayers_in_pptx(p) if os.path.exists(p) else -1
                ok = n >= 4; bad += not ok
                print(('OK  ' if ok else 'NG  ') + f"{x['date']} {x['title']}{tag} {k}: 보편지향기도 {n}")
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    if len(sys.argv) == 2 and sys.argv[1] == '--check': check_all()
    elif len(sys.argv) == 2: main(sys.argv[1])
    elif len(sys.argv) == 4 and sys.argv[2] == '--variant': main(sys.argv[1], sys.argv[3])
    else: print(__doc__)
