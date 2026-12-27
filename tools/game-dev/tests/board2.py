import asyncio,sys
from playwright.async_api import async_playwright
MODE=sys.argv[1] if len(sys.argv)>1 else 'solve'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto("http://localhost:8769/story/index.html?id=antioch&try=sneak"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('#box button')].find(b=>/시작/.test(b.textContent)); b&&b.click();}")
        await pg.evaluate("()=>window.__mgStart&&window.__mgStart()"); await pg.wait_for_timeout(300)
        await pg.wait_for_timeout(600); await pg.screenshot(path='/tmp/bd_0.png')
        shots=1
        for i in range(400):
            s=await pg.evaluate("()=>window.__board&&window.__board()")
            if not s: await pg.wait_for_timeout(200); continue
            if s['phase']=='done': break
            if s['phase']=='play' and s['anim']>=1:
                if MODE=='rand' and i%3==0:
                    await pg.evaluate("()=>{const B=window.__board(); }")
                if s.get('hint'): await pg.evaluate(f"()=>window.__boardMove('{s['hint']}')")
                if i in (5,30,55) and shots<4: await pg.wait_for_timeout(250); await pg.screenshot(path=f'/tmp/bd_{shots}.png'); shots+=1
            await pg.wait_for_timeout(220)
        await pg.wait_for_timeout(1500)
        print('phase', s and s['phase'], 'miss', await pg.evaluate("()=>window.__lastMiss"), errs); await pg.wait_for_timeout(2500); print('SCORE', await pg.evaluate("()=>{const e=document.querySelector('.rk-me');return e?e.textContent:''}")); await b.close()
asyncio.run(main())
