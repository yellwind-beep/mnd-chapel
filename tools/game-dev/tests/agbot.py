import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,device_scale_factor=2); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:200]))
        await pg.goto("http://localhost:8769/story/index.html?id=athens&try=altar"); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='/tmp/ag0.png')
        await pg.get_by_text('시작하기',exact=True).click(); await pg.wait_for_timeout(800); await pg.screenshot(path='/tmp/ag1.png')
        for r in range(3):
            await pg.get_by_text('찾으러 가기',exact=True).click(); await pg.wait_for_timeout(1500)
            await pg.screenshot(path=f'/tmp/ag_r{r}.png')
            ts=await pg.evaluate("()=>__ag.targets()")
            for i in range(len(ts)):
                t=(await pg.evaluate("()=>__ag.targets()"))[i]
                await pg.evaluate(f"()=>__ag.focus({t['x']},{t['y']},2.2)"); await pg.wait_for_timeout(500)
                if r==1 and i==0: await pg.screenshot(path='/tmp/ag_zoom.png')
                sx,sy=await pg.evaluate(f"()=>__ag.screenOf({t['x']},{t['y']})")
                await pg.touchscreen.tap(sx,sy); await pg.wait_for_timeout(700)
            await pg.wait_for_timeout(2200)
        await pg.wait_for_timeout(800); await pg.screenshot(path='/tmp/ag_end.png')
        print(await pg.evaluate("()=>({mode:__ag.mode,pts:__ag.pts})"), errs); await b.close()
asyncio.run(main())
