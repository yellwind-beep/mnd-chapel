import asyncio,sys
from playwright.async_api import async_playwright
ERR=float(sys.argv[1]) if len(sys.argv)>1 else 0
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto("http://localhost:8769/story/index.html?id=derbe&try=carry"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('#box button')].find(b=>/시작/.test(b.textContent)); b&&b.click();}")
        await pg.evaluate("()=>window.__mgStart&&window.__mgStart()"); await pg.wait_for_timeout(300)
        await pg.evaluate("""(err)=>{ let tgt=null; setInterval(()=>{ const R=window.__bridge&&window.__bridge(); if(!R) return; const ev=(t)=>document.dispatchEvent(new KeyboardEvent(t,{key:' '}));
          if(R.state==='idle'){ tgt=R.need+(Math.random()-.5)*2*err*R.need; ev('keydown'); } else if(R.state==='grow' && tgt!=null && R.len>=tgt-0.5){ ev('keyup'); tgt=null; } },15); }""", ERR)
        shots=0
        for i in range(120):
            await pg.wait_for_timeout(1000)
            if i in (3,14,24,33): await pg.screenshot(path=f'/tmp/br_{shots}.png'); shots+=1
            t=await pg.evaluate("()=>document.getElementById('ovl').classList.contains('show') ? document.getElementById('box').innerText : ''")
            if await pg.evaluate('()=>window.__lastMiss!=null'): break
        print('err',ERR,'miss', await pg.evaluate("()=>window.__lastMiss"), 'sec', i, errs); await pg.wait_for_timeout(2500); print('SCORE', await pg.evaluate("()=>{const e=document.querySelector('.rk-me');return e?e.textContent:''}")); await b.close()
asyncio.run(main())
