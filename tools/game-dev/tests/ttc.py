# 3초 안에 조작 가능한지 — 느린 휴대폰망(Slow 4G: 1.6Mbps·150ms, CPU 4배 느림)에서
# 첫 그림(FCP)과 '처음 누를 버튼이 보이고 누를 수 있게 된' 시각을 잰다.
# 사용: python3 /tmp/ttc.py [base]   (기본 http://localhost:8769/)
import asyncio, sys
from playwright.async_api import async_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8769/'
PAGES = [('index.html', '#homeView button, button'), ('story/index.html?id=philippi&new=1', 'button:not(#snd):not(#goal):not(#exit), .card button, #tap'), ('index.html?rhythm=1', 'button')]
JS = """(sel)=>{const vis=[...document.querySelectorAll(sel)].find(b=>{const r=b.getBoundingClientRect();if(r.width<20||r.height<20||r.bottom<0||r.top>innerHeight)return false;const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e&&(e===b||b.contains(e));});return !!vis;}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        worst = 0
        for u, sel in PAGES:
            ctx = await b.new_context(viewport={"width": 360, "height": 640}, is_mobile=True, has_touch=True)
            pg = await ctx.new_page(); cdp = await ctx.new_cdp_session(pg)
            await cdp.send('Network.enable')
            await cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 150, 'downloadThroughput': 1.6e6 / 8, 'uploadThroughput': 750e3 / 8})
            await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
            t0 = asyncio.get_event_loop().time()
            await pg.goto(BASE + u, wait_until='commit')
            tti = None
            while asyncio.get_event_loop().time() - t0 < 15:
                try:
                    if await pg.evaluate(JS, sel): tti = asyncio.get_event_loop().time() - t0; break
                except Exception: pass
                await asyncio.sleep(.1)
            fcp = await pg.evaluate("(performance.getEntriesByName('first-contentful-paint')[0]||{}).startTime||-1")
            t = tti if tti is not None else 99
            worst = max(worst, t)
            print(f"{u:40s} FCP {fcp/1000:5.2f}s  누를 수 있음 {t:5.2f}s  {'OK' if t <= 3 else 'SLOW'}")
            await ctx.close()
        print('worst', round(worst, 2), 'PASS' if worst <= 3 else 'FAIL')
        await b.close()
asyncio.run(main())
