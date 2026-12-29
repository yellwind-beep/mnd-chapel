import asyncio,sys
from playwright.async_api import async_playwright
ERR=float(sys.argv[1]) if len(sys.argv)>1 else 0
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("console",lambda m:print("LOG",m.text) if "FALL" in m.text else None)
        await pg.goto("http://localhost:8769/story/index.html?id=miletus&try=lamps"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('#box button')].find(b=>/시작/.test(b.textContent)); b&&b.click();}")
        await pg.evaluate("()=>{window.__dbg=1;window.__lampTap('climb')}"); await pg.wait_for_timeout(500)
        await pg.evaluate("(err)=>setInterval(()=>{const s=window.__lamps&&window.__lamps(); if(!s) return; if(s.phase==='clear'){window.__lampTap('climb');return;} if(s.phase!=='input') return; let n=s.need; if(Math.random()<err) n = n==='turn'?'climb':'turn'; window.__lampTap(n);},300)", ERR)
        shots=0
        for i in range(150):
            await pg.wait_for_timeout(1000)
            if i in (3,15,22) : await pg.screenshot(path=f'/tmp/st_{shots}.png'); shots+=1
            s=await pg.evaluate("()=>window.__lamps()")
            if s['phase']=='done': await pg.wait_for_timeout(1200); await pg.screenshot(path=f'/tmp/st_{shots}.png'); break
        await pg.wait_for_timeout(4500); await pg.screenshot(path='/tmp/st_end.png', full_page=True)
        print('err',ERR,'falls',await pg.evaluate("()=>window.__lamps().falls"),'miss',await pg.evaluate("()=>window.__lastMiss"),'sec',i,errs); await b.close()
asyncio.run(main())
