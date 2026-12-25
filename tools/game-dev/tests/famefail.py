# 보조 C: 미니게임 모음 '이번 달 명예의 전당'이 인터넷이 약할 때(끊김 abort·응답 없음 hang·오류 okfalse) 멈추지 않고
# 실패 안내와 '다시 불러오기' 단추가 나오는지, 다시 누르면 정상 응답으로 채워지는지
# 사용: python3 /tmp/famefail.py [기다릴 초=15]
import asyncio, sys
from playwright.async_api import async_playwright
WAIT = int(sys.argv[1]) if len(sys.argv) > 1 else 15
GOOD = '{"ok":true,"fame":{"dash":{"n":"요셉","c":"국방부","p":120}},"reset":"1월 1일"}'
async def one(b, mode):
    pg = await b.new_page(viewport={"width": 360, "height": 640})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    st = {'ok': False}
    async def h(route):
        if st['ok']: return await route.fulfill(status=200, content_type='application/json', body=GOOD)
        if mode == 'abort': await route.abort()
        elif mode == 'hang': await asyncio.sleep(120)
        else: await route.fulfill(status=200, content_type='application/json', body='{"ok":false}')
    await pg.route("**/script.google.com/**", h)
    await pg.goto("http://localhost:8769/index.html?mini=1"); await pg.wait_for_timeout(WAIT * 1000)
    t = await pg.evaluate("()=>{const f=document.querySelector('.fame');return f?f.innerText:'(없음)'}")
    bad = 0
    if '불러오는 중' in t: bad += 1; print(mode, 'BAD 아직 불러오는 중');
    btn = await pg.query_selector('.fame button')
    if not btn: bad += 1; print(mode, 'BAD 다시 불러오기 단추 없음')
    else:
        r = await btn.bounding_box(); fs = await btn.evaluate("e=>getComputedStyle(e).fontSize")
        if r['height'] < 36: bad += 1; print(mode, 'BAD 단추 높이', r['height'])
        st['ok'] = True; await btn.click(); await pg.wait_for_timeout(1500)
        t2 = await pg.evaluate("()=>document.querySelector('.fame').innerText")
        if '요셉' not in t2: bad += 1; print(mode, 'BAD 다시 불러와도 안 채워짐', t2[:60])
        print(mode, 'btn', round(r['height']), fs)
    await pg.screenshot(path=f"/tmp/ss/famefail_{mode}.png")
    if errs: bad += 1; print(mode, 'errs', errs)
    print(mode, repr(t[:80]), 'bad', bad)
    await pg.close(); return bad
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--no-sandbox"])
        n = await asyncio.gather(*[one(b, m) for m in ['abort', 'hang', 'okfalse']])
        print('TOTAL_BAD', sum(n)); await b.close()
asyncio.run(main())
