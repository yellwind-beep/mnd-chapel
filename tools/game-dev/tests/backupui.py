# 보조 A(입력 칸)·편의: '기록 옮기기' 상자 — 붙여넣기 쉬움, 덜 걸은 코드로 덮어쓸 때 확인, 상자 잘림, 대화상자 이름
# 사용: python3 backupui.py [360x640,390x844]   결과 TOTAL_BAD 0 이면 OK, 스크린샷 /tmp/ss/backup_<폭>.png
import asyncio, sys, json, base64, os
from playwright.async_api import async_playwright
os.makedirs('/tmp/ss', exist_ok=True)
SIZES = (sys.argv[1] if len(sys.argv) > 1 else '360x640,390x844').split(',')
def code_of(d): return 'PAUL1:' + base64.b64encode(json.dumps(d, ensure_ascii=False).encode()).decode()
async def run(p, W, H):
    bad = []
    b = await p.chromium.launch(args=["--no-sandbox"])
    ctx = await b.new_context(viewport={"width": W, "height": H}, permissions=["clipboard-read", "clipboard-write"])
    pg = await ctx.new_page()
    await pg.goto('http://localhost:8769/index.html'); await pg.wait_for_timeout(500)
    # 이 휴대폰: 3장 걸음
    await pg.evaluate("()=>{localStorage.setItem('paul-journey-v2',JSON.stringify({done:{damascus:1,jerusalem:1,lystra:1},acts:{},ans:{},fu:{}}))}")
    await pg.reload(); await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{const b=[...document.querySelectorAll('button')].find(x=>/기록 옮기기/.test(x.textContent));b.click()}"); await pg.wait_for_timeout(500)
    info = await pg.evaluate("""()=>{const w=document.querySelector('.bpop:last-of-type'),c=w.querySelector('.bpc'),r=c.getBoundingClientRect();
      const bt=[...c.querySelectorAll('button')].map(x=>{const q=x.getBoundingClientRect();return [x.textContent.trim(),Math.round(q.height),x.scrollWidth>x.clientWidth+1]});
      return {role:w.getAttribute('role')||c.getAttribute('role'),modal:w.getAttribute('aria-modal')||c.getAttribute('aria-modal'),label:w.getAttribute('aria-label')||c.getAttribute('aria-labelledby'),top:r.top,bottom:r.bottom,bt}}""")
    print(W, info)
    if info['role'] != 'dialog': bad.append('role!=dialog')
    if info['top'] < 0 or info['bottom'] > H: bad.append('box clipped %d-%d' % (info['top'], info['bottom']))
    for t, h, ov in info['bt']:
        if h < 36: bad.append('small btn ' + t)
        if ov: bad.append('btn text overflow ' + t)
    if not any('붙여' in t for t, _, _ in info['bt']): bad.append('no paste button')
    await pg.screenshot(path=f'/tmp/ss/backup_{W}.png')
    # 붙여넣기: 덜 걸은 코드(1장)
    small = code_of({'paul-journey-v2': json.dumps({'done': {'damascus': 1}, 'acts': {}, 'ans': {}, 'fu': {}})})
    await pg.evaluate("(c)=>navigator.clipboard.writeText(c)", small)
    pb = pg.locator('.bpc button', has_text='붙여')
    if await pb.count():
        await pb.first.click(); await pg.wait_for_timeout(400)
        v = await pg.evaluate("()=>document.querySelector('.bpc textarea').value")
        if v != small: bad.append('paste did not fill textarea')
    else:
        await pg.fill('.bpc textarea', small)
    await pg.locator('.bpc button', has_text='가져오기').first.click(); await pg.wait_for_timeout(400)
    d = await pg.evaluate("()=>Object.keys(JSON.parse(localStorage.getItem('paul-journey-v2')).done).length")
    msg = await pg.evaluate("()=>document.querySelector('.bpc')?document.querySelector('.bpc').innerText:''")
    print(W, 'after 1st import done=', d)
    await pg.screenshot(path=f'/tmp/ss/backup_{W}_warn.png')
    if d != 3: bad.append('overwrote more-progress phone without confirm')
    # 한 번 더 누르면 가져옴
    btn = pg.locator('.bpc button', has_text='가져오기')
    if await btn.count():
        await btn.first.click(); await pg.wait_for_timeout(400)
        d2 = await pg.evaluate("()=>Object.keys(JSON.parse(localStorage.getItem('paul-journey-v2')).done).length")
        print(W, 'after confirm done=', d2)
        if d2 != 1: bad.append('confirm did not import')
    else: bad.append('no import button after warn')
    await b.close()
    return bad
async def main():
    tot = 0
    async with async_playwright() as p:
        for s in SIZES:
            W, H = map(int, s.split('x')); bad = await run(p, W, H); print(s, 'BAD', bad); tot += len(bad)
    print('TOTAL_BAD', tot)
asyncio.run(main())
