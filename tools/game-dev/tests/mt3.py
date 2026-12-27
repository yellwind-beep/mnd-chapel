import asyncio,sys
from playwright.async_api import async_playwright
P=[('damascus','basket'),('jerusalem','doubt'),('split','split2'),('philippi','quake'),('athens','altar'),('corinth','stitch'),('ephesus','books'),('miletus','stack'),('caesarea','runner'),('storm','sound'),('rome','letters'),('lystra','oxen'),('derbe','revisit'),('antioch','lights'),('return','door')]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        for ep,g in P:
            pg=await b.new_page(viewport={"width":390,"height":844},device_scale_factor=2,has_touch=True,is_mobile=True); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:150]))
            await pg.route("**/script.google.com/**", lambda r: r.fulfill(body='{"ok":true}',content_type='application/json'))
            await pg.goto(f"http://localhost:8769/story/index.html?id={ep}&try={g}"); await pg.wait_for_timeout(1800)
            c=await pg.query_selector('#ovl.show canvas.play')
            if not c: print(ep,g,'NO CANVAS',errs); await pg.close(); continue
            bx=await c.bounding_box()
            for i in range(30):
                await pg.touchscreen.tap(bx['x']+bx['width']*(0.12+0.76*((i*37)%100)/100), bx['y']+bx['height']*(0.2+0.75*((i*53)%100)/100)); await pg.wait_for_timeout(110)
            await c.screenshot(path=f'/tmp/mg_{g}.png')
            await pg.evaluate("()=>window.__play.win()"); await pg.wait_for_timeout(1800)
            res=await pg.evaluate("()=>{const r=document.querySelector('#ovl .result');return r?r.innerText.replace(/\\n/g,' ').slice(0,40):'none'}")
            print(ep,g,res,errs); await pg.close()
        await b.close()
asyncio.run(main())
