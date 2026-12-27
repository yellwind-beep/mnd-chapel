"""매주 월요일 자동: 앞으로 올 주일 2개의 배포용 미사 자료(반주·반주없음, 보편지향기도 4개)를 만들어 앱에 올릴 준비를 합니다.
미사곡없음 판은 publish_mass.py 가 함께 만듭니다. 이미 올라간 주일은 건너뜁니다(--force 로 다시 만들기).

  python3 tools/weekly_mass.py            # 오늘(한국 시간) 기준 다음 주일 2개
  python3 tools/weekly_mass.py 2026-12-27 2027-01-03 [--force]
  python3 tools/weekly_mass.py --gongso [날짜]   # 우리 공소용(보편지향기도 1·3번, 짧은 독서, PDF만) — 다음 주일 하나
짧은 독서가 있는 날은 앱에 긴 독서판(기본)과 짧은 독서판을 함께 올립니다.
그다음: git add files && git commit && git push
"""
import datetime, json, os, re, subprocess, sys, urllib.request, zipfile, shutil, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = '/home/claude/work'
TPL = '/mnt/user-data/outputs/artifacts/mass'
API = 'https://script.google.com/macros/s/AKfycbx-gFHU_phfT2KEgMIQEc4lPIZOSdz-cL_owQ6GxwQPAzwPcaYzNXo9fV_eUXAQ2n99/exec?mass='


def setup():
    if os.path.exists(f'{W}/run_week.py') and os.path.exists(f'{TPL}/project/deck.css'): return
    tmp = '/tmp/mass_toolkit_src'; shutil.rmtree(tmp, ignore_errors=True)
    zipfile.ZipFile(f'{ROOT}/tools/mass_toolkit/mass_toolkit.zip').extractall(tmp)
    os.makedirs(W, exist_ok=True)
    for n in os.listdir(tmp):
        if n == 'mass': continue
        s, d = f'{tmp}/{n}', f'{W}/{n}'
        shutil.copytree(s, d, dirs_exist_ok=True) if os.path.isdir(s) else shutil.copy(s, d)
    shutil.rmtree(TPL, ignore_errors=True); shutil.copytree(f'{tmp}/mass', TPL)
    if not glob.glob(f'{W}/eng/자비송_*.png'): raise SystemExit('멈춤: 악보 그림 파일을 풀지 못했습니다')
    for d in ('sheet', 'art'): os.makedirs(f'{W}/{d}', exist_ok=True)
    shutil.rmtree(f'{W}/un', ignore_errors=True); zipfile.ZipFile(f'{W}/orig.pptx').extractall(f'{W}/un')


def add_gloria_score(mmdd):
    """반주판: 대영광송 글 쪽을 신상옥 대영광송 악보 쪽으로 바꿈 (그림·쪽 나눔은 tools/mass_toolkit/gloria/layout.json)"""
    from PIL import Image
    src = f'{ROOT}/tools/mass_toolkit/gloria'
    lay = json.load(open(f'{src}/layout.json', encoding='utf-8'))['slides']
    os.makedirs(f'{TPL}/img', exist_ok=True)
    for f in os.listdir(src):
        if f.endswith('.png'): shutil.copy(f'{src}/{f}', f'{TPL}/img/{f}')
    art = f'{W}/art/x{mmdd}h/project'
    o = json.load(open(f'{art}/order.json'))
    txt = lambda sid: ' '.join(re.sub(r'<[^>]+>', ' ', open(f'{art}/slides/{sid}.html', encoding='utf-8').read()).split())
    vis = [x for x in o['order'] if x not in o.get('hidden', []) and os.path.exists(f'{art}/slides/{x}.html')]
    old = [x for x in vis if txt(x).startswith('대영광송') and txt(x) != '대영광송']
    if not old: return
    new = []
    for i, imgs in enumerate(lay, 1):
        sid = f'sgl{i}'; new.append(sid); tags = []
        for k, f in enumerate(imgs):
            w, h = Image.open(f'{src}/{f}').size
            tags.append(f'<img src="file://{TPL}/img/{f}" alt="대영광송 악보 {k+1}째 줄" style="width:1700px;height:{int(1700*h/w)}px;object-fit:contain">')
        open(f'{art}/slides/{sid}.html', 'w', encoding='utf-8').write(
            f'<section id="{sid}" class="slide score">\n<div class="card"></div>\n<p class="label">대영광송</p>\n<div class="staves">\n'
            + '\n'.join(tags) + '\n</div>\n</section>\n')
    at = o['order'].index(old[0])
    o['order'] = [x for x in o['order'] if x not in old]
    o['order'][at:at] = new
    o.setdefault('hidden', []).extend(old); o['order'][at + len(new):at + len(new)] = old   # 글 판은 숨겨 둠
    json.dump(o, open(f'{art}/order.json', 'w'), ensure_ascii=False)


def add_meditation(mmdd):
    """영성체 후 묵상 제목 쪽 뒤에 '1분 묵상' 안내 두 쪽을 넣음 (청년 묵상 1분)"""
    T = '<p style="margin:0;font-size:60px;font-weight:700;color:var(--ink);line-height:1.45">'
    G = '<p style="margin:{m};font-size:124px;font-weight:800;color:var(--gold);line-height:1.15">'
    pages = {
        'smed1': T + '지금부터 1분, 조용히 머무르겠습니다.</p>'
                 + G.format(m='40px 0 44px') + '하느님,<br>저 요즘 이렇습니다.</p>'
                 + T + '속으로 한마디만, 있는 그대로 해 보세요.<br>그냥 쉬어도, 세례를 받지 않았어도,<br>하느님이 계신지 잘 몰라도 괜찮습니다.</p>',
        'smed2': '<p style="margin:0;font-size:124px;font-weight:800;color:var(--ink);line-height:1.15">방금 여러분이 한 것이<br><span style="color:var(--gold)">기도입니다.</span></p>'
                 + '<p style="margin:44px 0 0;font-size:60px;font-weight:700;color:var(--ink)">하느님께서는 다 듣고 계십니다.</p>',
    }
    for ver in 'ah':
        art = f'{W}/art/x{mmdd}{ver}/project'
        o = json.load(open(f'{art}/order.json'))
        hid = set(o.get('hidden', []))
        tid = next((x for x in o['order'] if x not in hid and os.path.exists(f'{art}/slides/{x}.html')
                    and '<p class="label">영성체 후 묵상</p>' in open(f'{art}/slides/{x}.html', encoding='utf-8').read()), None)
        if not tid or 'smed1' in o['order']: continue
        mark = re.search(r'<div class="mark">.*?</div>', open(f'{art}/slides/{tid}.html', encoding='utf-8').read(), re.S)
        for sid, body in pages.items():
            open(f'{art}/slides/{sid}.html', 'w', encoding='utf-8').write(
                f'<section id="{sid}" class="slide">\n{mark.group(0) if mark else ""}\n<p class="label">영성체 후 묵상</p>\n'
                f'<div style="position:absolute;left:120px;top:150px;width:1680px">{body}</div>\n</section>\n')
        at = o['order'].index(tid) + 1
        o['order'][at:at] = list(pages)
        json.dump(o, open(f'{art}/order.json', 'w'), ensure_ascii=False)


def use_short(iso, m):
    """굿뉴스에 '짧은 독서'(같은 책의 짧은 판)가 있으면 그것으로 바꿈"""
    try:
        page = f'{W}/sheet/gn_{iso}.html'
        urllib.request.urlretrieve(f'https://maria.catholic.or.kr/mi_pr/missa/missa.asp?menu=missa&missatype=DA&gomonth={iso}', page)
        r = json.loads(subprocess.run(['node', f'{ROOT}/tools/short_readings.js', page], capture_output=True, text=True, check=True).stdout)
    except Exception as e:
        print(f'  {iso}: 짧은 독서 확인 못 함 ({e}) — 긴 독서로만 만듦'); return False
    hit = False
    for sec, a in r.get('short', {}).items():
        if r['main'].get(sec, '').replace(' ', '') != str(m.get(sec + ' 출처', '')).replace(' ', ''): continue   # 다른 미사(성탄 밤·낮 등)면 건너뜀
        print(f"  {iso}: {sec} 짧은 독서로 — {m.get(sec + ' 출처')} → {a['출처']}")
        m[sec + ' 출처'], m[sec + ' 본문'] = a['출처'], a['본문']
        if a.get('소제목'): m[sec + ' 소제목'] = a['소제목']
        hit = True
    return hit


def sundays():
    today = (datetime.datetime.utcnow() + datetime.timedelta(hours=9)).date()
    first = today + datetime.timedelta(days=(6 - today.weekday()) or 7)
    return [first, first + datetime.timedelta(days=7)]


def published():
    try: return {x['date'] for x in json.load(open(f'{ROOT}/files/list.json'))}
    except Exception: return set()


def fetch(day):
    iso = day.isoformat()
    m = json.load(urllib.request.urlopen(API + iso, timeout=90)).get('mass')
    if not m: return None, f'{iso}: 시트에 전례문 탭이 아직 없어 기다립니다'
    need = ['전례일', '시기 색', '입당송', '본기도', '제1독서 본문', '화답송 후렴', '화답송 본문', '복음 환호송', '복음 본문', '보편 지향 기도', '예물 기도', '영성체송', '영성체 후 기도']
    miss = [k for k in need if not str(m.get(k, '')).strip() or '……' in str(m.get(k, ''))]
    if miss: return None, f'{iso}: 시트에 아직 없는 항목({", ".join(miss)})이 있어 기다립니다 — 다음 주 월요일에 다시 만듭니다'
    if not str(m.get('입당송 출처', '')).strip():   # 굿뉴스가 입당송 두 가지를 출처 없이 붙여 준 날: 첫째 것만 쓰고 출처 칸은 비움
        t = str(m.get('입당송', '')); hit = re.search(r'\s([가-힣]{1,4} \d[\d,.;ㄱ-ㅎ가-힣 ]*?참조)\s', t)
        if hit: m['입당송'] = t[:hit.start()].strip()
        m['입당송 출처'] = '-'   # 화면에는 안 나옴
    return m, None


def render(day, m, out, four=True, pdf_only=False):
    """한 판 만들기: 반주·반주없음. four=True 면 보편지향기도 2·4를 넣은 배포용, False 면 1·3번만(국방부 성당·공소용)"""
    mmdd = day.strftime('%m%d')
    rows = [['항목', '내용']] + [[k, v] for k, v in m.items() if k not in ('date', 'nav')]
    sheet = f'{W}/sheet/{mmdd}.json'; json.dump(rows, open(sheet, 'w'), ensure_ascii=False)
    title = m['전례일'].strip()
    shutil.rmtree(out, ignore_errors=True)
    run = lambda *a: subprocess.run(list(a), cwd=W, check=True, stdout=subprocess.DEVNULL)
    run('python3', 'run_week.py', sheet, out)
    for f in glob.glob(f'{out}/*'): os.remove(f)          # run_week 의 중간 결과는 버리고 아래에서 다시 뽑음
    # 표지 제목이 두 줄로 갈라지지 않게: 한 줄에 들어가도록 글자 크기를 줄임 (너무 작아지면 두 줄 그대로)
    em = sum(0.3 if c == ' ' else (1.0 if ord(c) > 0x2E80 else 0.6) for c in title)
    size = min(150, int(980 * 0.97 / em))
    if size < 150 and size >= 100:
        for f in glob.glob(f'{W}/art/x{mmdd}[ah]/project/slides/s01.html'):
            t = open(f, encoding='utf-8').read()
            open(f, 'w', encoding='utf-8').write(t.replace('<h1 class="title">', f'<h1 class="title" style="font-size:{size}px;white-space:nowrap">', 1))
    if re.search(r'주님 성탄 대축일|주님 탄생 예고 대축일', title):   # 신경 '성령으로 인하여…'에서 무릎을 꿇는 날
        for f in glob.glob(f'{W}/art/x{mmdd}[ah]/project/slides/*.html'):
            t = open(f, encoding='utf-8').read()
            if '밑줄에서 고개를 숙이며' in t: open(f, 'w', encoding='utf-8').write(t.replace('밑줄에서 고개를 숙이며', '밑줄에서 무릎을 꿇으며'))
    add_meditation(mmdd)                              # 영성체 후 묵상: 청년 1분 묵상 안내 두 쪽
    if str(m.get('대영광송', '')).strip() == '예':   # 반주판: 대영광송을 신상옥 대영광송 악보로
        add_gloria_score(mmdd)
    files = []
    for ver, nm in (('a', '반주없음'), ('h', '반주')):
        if four: run('python3', 'add4.py', f'art/x{mmdd}{ver}', sheet)        # 보편지향기도 2·4 넣기
        base = f'{out}/{mmdd} {title} {nm}'
        run('python3', 'render_pdf.py', f'art/x{mmdd}{ver}', base + '.pdf'); files.append(base + '.pdf')
        if not pdf_only: run('python3', 'html2pptx.py', f'art/x{mmdd}{ver}', base + '.pptx', '1600')
    return title, files


def build(day):
    """앱 배포용: 긴 독서판(기본)을 올리고, 짧은 독서가 있으면 짧은 독서판도 함께 올림"""
    iso = day.isoformat(); mmdd = day.strftime('%m%d')
    m, why = fetch(day)
    if not m: return why
    ms = json.loads(json.dumps(m)); has_short = use_short(iso, ms)
    title, _ = render(day, m, f'{W}/out/{mmdd} {m["전례일"].strip()}')
    subprocess.run(['python3', f'{ROOT}/tools/publish_mass.py', f'{W}/out/{mmdd} {title}'], check=True)
    if has_short:
        render(day, ms, f'{W}/out/short/{mmdd} {title}')
        subprocess.run(['python3', f'{ROOT}/tools/publish_mass.py', f'{W}/out/short/{mmdd} {title}', '--variant', 'short'], check=True)
    return f'{iso}: {title} 올림 준비 끝' + (' (긴 독서·짧은 독서 두 가지)' if has_short else '')


def gongso(day):
    """우리 공소용: 보편지향기도 1·3번만, 짧은 독서가 있으면 짧은 독서로, PDF만 (반주·반주없음). 메일로 보낼 파일 경로를 돌려줌"""
    iso = day.isoformat(); mmdd = day.strftime('%m%d')
    m, why = fetch(day)
    if not m: print(why); return []
    use_short(iso, m)
    title, files = render(day, m, f'{W}/gongso/{mmdd} {m["전례일"].strip()}', four=False, pdf_only=True)
    for f in files: print('공소판:', f)
    return files


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if '--gongso' in sys.argv:          # 우리 공소용 PDF (다음 주일 하나)
        setup()
        for d in ([datetime.date.fromisoformat(a) for a in args] or sundays()[:1]): gongso(d)
        sys.exit(0)
    days = [datetime.date.fromisoformat(a) for a in args] or sundays()
    done = published(); setup(); log = []
    for d in days:
        if d.isoformat() in done and '--force' not in sys.argv: log.append(f'{d}: 이미 올라가 있어 건너뜀'); continue
        try: log.append(build(d))
        except SystemExit as e: log.append(f'{d}: 멈춤 — {e}')
        except Exception as e: log.append(f'{d}: 실패 — {e}')
    print('\n'.join(log))
