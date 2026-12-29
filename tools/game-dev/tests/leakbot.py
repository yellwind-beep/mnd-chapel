import asyncio,sys
from playwright.async_api import async_playwright
ERR=float(sys.argv[1]) if len(sys.argv)>1 else 0
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":844,"height":390}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto("http://localhost:8769/story/index.html?id=storm&try=leak"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>window.__mgStart&&window.__mgStart()"); await pg.wait_for_timeout(300)
        await pg.evaluate("""(err)=>setInterval(()=>{ const s=window.__leak&&window.__leak(); if(!s) return; if(s.state==='clear'){ window.__leakGo(); return; }
          for (const l of s.leaks) window.__leakTap(l[0], l[1]-3);
          for (const it of s.items) { if (it.y>100) continue; if (it.haz) { if (Math.random()<err) window.__leakCut(it.x-3,it.y-3,it.x+3,it.y+3); continue; } if (Math.random()<err) continue; window.__leakCut(it.x-6,it.y-6,it.x+6,it.y+6); } },120)""", ERR)
        shots=0
        for i in range(200):
            await pg.wait_for_timeout(1000)
            if i in (4,30,55) : await pg.screenshot(path=f'/tmp/lk_{shots}.png'); shots+=1
            if await pg.evaluate("()=>window.__lastMiss!=null"): break
        await pg.wait_for_timeout(4000); await pg.screenshot(path='/tmp/lk_end.png', full_page=True)
        print('err',ERR,'miss',await pg.evaluate("()=>window.__lastMiss"),'sec',i, await pg.evaluate("()=>document.getElementById('box').className"), errs); await b.close()
asyncio.run(main())
