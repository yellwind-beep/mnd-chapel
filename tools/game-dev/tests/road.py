import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":390,"height":844},device_scale_factor=2,has_touch=True,is_mobile=True); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:200]))
        await pg.route("**/script.google.com/**", lambda r: r.fulfill(body='{"ok":true,"top":[],"mine":1,"month":"2026-12","reset":"1월 1일"}',content_type='application/json'))
        base=sys.argv[1] if len(sys.argv)>1 else "http://localhost:8769/story/index.html"
        await pg.goto(f"{base}?id=derbe&try=revisit"); await pg.wait_for_timeout(1800)
        await pg.screenshot(path='/tmp/rd0.png')
        await pg.touchscreen.tap(195,400); await pg.wait_for_timeout(1500); await pg.screenshot(path="/tmp/rd0.png"); await pg.evaluate("()=>window.__mgStart()"); await pg.wait_for_timeout(600)
        shots=[18,36,74,113]; si=0
        for step in range(2500):
            s=await pg.evaluate("()=>window.__revisit()")
            if s['finished']: break
            if si<len(shots) and s['lane']>=shots[si]: await pg.screenshot(path=f'/tmp/rd{si+1}.png'); si+=1
            L,C=s['lane'],s['col']
            # prefer forward; else wait; else sidestep
            mv=None
            if await pg.evaluate(f"()=>window.__revisitSafe({L+1},{C})"): mv=(0,1)
            else:
                cur=await pg.evaluate(f"()=>window.__revisitSafe({L},{C})")
                for dc in ([1,-1] if step%2 else [-1,1]):
                    if await pg.evaluate(f"()=>window.__revisitSafe({L},{C+dc})") and await pg.evaluate(f"()=>window.__revisitSafe({L+1},{C+dc})"): mv=(dc,0); break
                if mv is None and not cur and await pg.evaluate(f"()=>window.__revisitSafe({L-1},{C})"): mv=(0,-1)
            if mv: await pg.evaluate(f"()=>window.__revisitMove({mv[0]},{mv[1]})")
            await pg.wait_for_timeout(170)
        await pg.wait_for_timeout(2500)
        s=await pg.evaluate("()=>window.__revisit()")
        res=await pg.evaluate("()=>{const r=document.querySelector('#ovl .result');return r?r.innerText.replace(/\\n/g,' ').slice(0,80):'none'}")
        print(s, res, errs, await pg.evaluate("()=>window.__rvLog")); await b.close()
asyncio.run(main())
