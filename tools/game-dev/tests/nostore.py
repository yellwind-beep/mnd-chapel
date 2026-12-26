# 보조 K(저장 막힘): 사생활 보호 모드·일부 앱 안 브라우저처럼 localStorage 가 막히거나(던짐) 가득 찼을 때(setItem 던짐)
# 첫 화면·이야기 첫 장면·미니게임 모음이 오류 없이 뜨고, 진행이 저장되지 않는다는 안내가 보이는지.
# 사용: python3 nostore.py   → 모드별 오류·안내 유무, TOTAL_BAD
import asyncio, sys
from playwright.async_api import async_playwright
BASE = 'http://localhost:8769/'
MODES = {
 'normal': '',
 'blocked': "Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('denied','SecurityError')}});",
 'full': "(()=>{const s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){throw new DOMException('quota','QuotaExceededError')};})();",
}
PAGES = [('home','index.html'),('story','story/index.html?id=damascus'),('mini','index.html?mini=1')]
async def main():
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--no-sandbox"])
        for m, js in MODES.items():
            for nm, u in PAGES:
                ctx = await b.new_context(viewport={"width":360,"height":640})
                if js: await ctx.add_init_script(js)
                pg = await ctx.new_page(); errs = []
                pg.on('pageerror', lambda e: errs.append(str(e)[:120]))
                await pg.goto(BASE + u); await pg.wait_for_timeout(3500)
                txt = await pg.evaluate("()=>document.body.innerText")
                warn = ('저장' in txt and ('안 돼' in txt or '되지 않' in txt or '않아요' in txt))
                vis = await pg.evaluate("()=>document.body.innerText.trim().length")
                ok = not errs and vis > 20 and (warn == (m != 'normal'))
                if not ok: bad += 1
                print(m, nm, 'errs', errs[:3], 'text', vis, 'warn', warn, 'OK' if ok else 'BAD')
                await pg.screenshot(path=f'/tmp/ss/nostore_{m}_{nm}.png')
                await ctx.close()
        await b.close()
    print('TOTAL_BAD', bad)
asyncio.run(main())
