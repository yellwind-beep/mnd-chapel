"""배포용: 보편지향기도 1·3만 있는 디자인 페이지에 2·4를 같은 모양으로 끼워 넣음.
usage: python3 add4.py art/x1206a sheet/1206.json
"""
import json, re, sys
R, SHEET = sys.argv[1], sys.argv[2]
rows = json.load(open(SHEET)); v = {r[0]: (r[1] if len(r) > 1 else '') for r in rows[1:]}
P = f'{R}/project'
o = json.load(open(f'{P}/order.json'))

# 시트의 기도 4개 나누기
items = {}
for blk in re.split(r'\n\s*\n', v['보편 지향 기도'].strip()):
    ls = [l.strip() for l in blk.split('\n') if l.strip() and not l.strip().startswith('◎')]
    m = re.match(r'(\d)\.\s*(.*)', ls[0])
    if m: items[int(m.group(1))] = (m.group(2), ' '.join(ls[1:]))

def wrap(text, maxc):
    # 괄호 밖 쉼표에서 구절 나누기
    parts, cur, depth = [], '', 0
    for ch in text:
        cur += ch
        depth += ch == '(' ; depth -= ch == ')'
        if ch == ',' and depth == 0: parts.append(cur.strip()); cur = ''
    if cur.strip(): parts.append(cur.strip())
    out = []
    for p in parts:
        if out and len(out[-1]) + 1 + len(p) <= maxc and len(p) <= 8: out[-1] += ' ' + p; continue
        if len(p) <= maxc: out.append(p); continue
        ws = p.split(' '); k = -(-len(p) // maxc)
        while True:   # 비슷한 길이로 k줄
            target = len(p) / k; lines, cur = [], ''
            for w in ws:
                if cur and len(cur) + 1 + len(w) > max(target + 3, 1) and len(lines) < k - 1: lines.append(cur); cur = w
                else: cur = (cur + ' ' + w).strip()
            lines.append(cur)
            if max(len(l) for l in lines) <= maxc or k > 6: break
            k += 1
        out += lines
    return out

# 1번 페이지를 본보기로 찾기
def find(num):
    for s in o['order']:
        t = open(f'{P}/slides/{s}.html').read()
        if '보편지향기도' in t and re.search(rf'>{num}\.</p>', t): return s, t
    return None, None
s1, tpl = find(1)
s3, _ = find(3)
assert s1 and s3, 'prayer pages not found'
head = tpl.split('<div class="body"')[0]

def page(sid, num):
    title, body = items[num]
    for size, maxc in ((88, 20), (80, 22), (72, 25), (66, 27)):
        lines = wrap(title, maxc) + wrap(body, maxc)
        if len(lines) <= {88: 7, 80: 8, 72: 9, 66: 10}[size]: break
    mkw = round(size * 1.25)
    h = head.replace(f'id="{s1}"', f'id="{sid}"')
    h += f'<div class="body" style="font-size:{size}px;line-height:1.24">\n'
    for i, l in enumerate(lines):
        h += f'<div class="ln"><p class="mk tx" style="width:{mkw}px">{f"{num}." if i == 0 else ""}</p><p class="t tx">{l}</p></div>\n'
    h += f'<div class="ln" style="margin-top:{round(size * 0.27)}px"><p class="mk pp" style="width:{mkw}px">◎</p><p class="t pp"><span class="pp">주님, 저희의 기도를 들어주소서.</span></p></div>\n</div>\n</section>\n'
    open(f'{P}/slides/{sid}.html', 'w').write(h)
    return lines, size

if f'{s1}_p2' not in o['order']:
    print(2, page(f'{s1}_p2', 2)); o['order'].insert(o['order'].index(s1) + 1, f'{s1}_p2')
    print(4, page(f'{s3}_p4', 4)); o['order'].insert(o['order'].index(s3) + 1, f'{s3}_p4')
    json.dump(o, open(f'{P}/order.json', 'w'), ensure_ascii=False)
print('ok', s1, s3)
