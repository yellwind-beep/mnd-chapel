import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":390,"height":844},device_scale_factor=2); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:150]))
        await pg.route("**/script.google.com/**", lambda r: r.fulfill(body='{"ok":true,"fame":{}}',content_type='application/json'))
        await pg.goto("http://localhost:8769/index.html?mini=1"); await pg.wait_for_timeout(2500)
        print(await pg.evaluate("()=>[...document.querySelectorAll('#alList .alh b')].map(x=>x.textContent)"))
        print(await pg.evaluate("()=>document.querySelectorAll('#alList button').length"), errs)
        h=await pg.query_selector('#alList .alh'); 
        await pg.evaluate("()=>document.querySelectorAll('#alList .alh')[0].scrollIntoView()"); await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/alb.png')
        # open first new game
        await pg.evaluate("()=>{const h=document.querySelectorAll('#alList .alh')[0]; let n=h.nextElementSibling; n.click()}"); await pg.wait_for_timeout(2500)
        fr=pg.frames[-1]; print('frame', fr.url[-60:], await fr.evaluate("()=>!!document.querySelector('#ovl.show canvas.play')"))
        await b.close()
asyncio.run(main())
