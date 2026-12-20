import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        for ep,kind in [('lystra','dash'),('derbe','carry'),('antioch','sneak'),('return','sort')]:
            pg=await b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
            await pg.goto(f"http://localhost:8769/story/index.html?id={ep}&new=1"); await pg.wait_for_timeout(1500)
            await pg.evaluate(f"()=>{{ const p=STORY['{ep}'].seq.find(x=>x&&x.play==='{kind}'); window.__r=null; __playStep(p).then(r=>window.__r=String(r)); }}")
            await pg.wait_for_timeout(500)
            # simple bot
            if kind=='dash':
                await pg.evaluate("""()=>{ setInterval(()=>{ const ev=(k)=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k})); const r=Math.random(); if(r<.3) ev('ArrowUp'); else if(r<.6) ev('ArrowDown'); },500); }""")
            if kind=='carry':
                await pg.evaluate("""()=>{}""")
            if kind=='sneak':
                await pg.evaluate("""()=>{ setInterval(()=>{ const g=window.__sneak&&window.__sneak(); document.dispatchEvent(new KeyboardEvent(g==='away'?'keydown':'keyup',{key:'ArrowRight'})); },60); }""")
            if kind=='sort':
                words=await pg.evaluate(f"()=>STORY['{ep}'].seq.find(x=>x&&x.play==='sort').words")
                for i in range(len(words)):
                    await pg.evaluate(f"()=>[...document.querySelectorAll('.tile')].find(b=>b.dataset.i==='{i}').click()"); await pg.wait_for_timeout(400)
            await pg.wait_for_timeout(2500); await pg.screenshot(path=f'/tmp/m_{ep}.png')
            for i in range(70):
                if await pg.evaluate("()=>!!document.querySelector('.result')"): break
                await pg.wait_for_timeout(1000)
            res=await pg.evaluate("()=>{const r=document.querySelector('.result');return r?r.innerText.replace(/\\n/g,' '):'NO RESULT '+document.querySelector('.hud').innerText}")
            print(ep,kind,res[:100],errs); await pg.close()
        await b.close()
asyncio.run(main())
