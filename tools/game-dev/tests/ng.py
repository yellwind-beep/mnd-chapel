import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        for ep,kind,bot in [('storm','leak',"setInterval(()=>{const L=window.__leak&&window.__leak(); if(L&&L.length) window.__leakHit(L[0][0],L[0][1]);},250)"),
                            ('miletus','lamps',"setInterval(()=>{const s=window.__lamps&&window.__lamps(); if(s&&s.phase==='input') window.__lampTap(s.seq[s.at]);},300)")]:
            pg=await b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
            await pg.goto(f"http://localhost:8769/story/index.html?id={ep}&new=1"); await pg.wait_for_timeout(1500)
            await pg.evaluate(f"()=>{{ const p=STORY['{ep}'].seq.find(x=>x&&x.play==='{kind}'); __playStep(p); }}")
            await pg.wait_for_timeout(800)
            await pg.evaluate("()=>{const b=[...document.querySelectorAll('#box button')].find(b=>/시작/.test(b.textContent)); b&&b.click();}")
            await pg.wait_for_timeout(500); await pg.evaluate("()=>{"+bot+"}")
            await pg.wait_for_timeout(5000); await pg.screenshot(path=f'/tmp/ng_{kind}.png')
            for i in range(90):
                if await pg.evaluate("()=>!!document.querySelector('.result')"): break
                await pg.wait_for_timeout(1000)
            res=await pg.evaluate("()=>{const r=document.querySelector('.result');return r?r.innerText.replace(/\\n/g,' '):'NO RESULT '+document.querySelector('.hud').innerText}")
            print(ep,kind,res[:90],errs); await pg.close()
        await b.close()
asyncio.run(main())
