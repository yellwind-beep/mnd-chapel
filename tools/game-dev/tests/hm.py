import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto("http://localhost:8769/index.html"); await pg.wait_for_timeout(500)
        await pg.evaluate("""()=>{ localStorage.setItem('paul-journey-v2', JSON.stringify({done:{damascus:1,jerusalem:1},started:1,acts:{},ans:{},fu:{}}));
          localStorage.setItem('paul-lystra-rpg-v1-meta', JSON.stringify({me:{name:'정천진',g:'m',o:'sol',robe:'#8a3a3a'}})); }""")
        await pg.reload(); await pg.wait_for_timeout(1500); await pg.screenshot(path='/tmp/home1.png')
        await pg.click('details.more summary'); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>[...document.querySelectorAll('.morebtns button')].pop().click()"); await pg.wait_for_timeout(500); await pg.screenshot(path='/tmp/home2.png')
        code=await pg.evaluate("()=>document.querySelector('.bpop textarea').value")
        pg2=await b.new_page(viewport={"width":390,"height":844}); ctx2=None
        await pg.evaluate("()=>localStorage.clear()")
        await pg.reload(); await pg.wait_for_timeout(800); await pg.click('details.more summary') if await pg.is_visible('details.more summary') else None
        await pg.evaluate("()=>{ [...document.querySelectorAll('.morebtns button')].pop().click(); }"); await pg.wait_for_timeout(300)
        await pg.fill('.bpop textarea', code); await pg.evaluate("()=>[...document.querySelectorAll('.bpop button')].find(b=>b.textContent==='가져오기').click()"); await pg.wait_for_timeout(1500)
        print('restored', await pg.evaluate("()=>localStorage.getItem('paul-journey-v2')"))
        sp=await b.new_page(viewport={"width":390,"height":844}); sp.on("pageerror",lambda e:errs.append(str(e)))
        await sp.goto("http://localhost:8769/story/index.html?id=philippi&new=1"); await sp.wait_for_timeout(1500)
        await sp.evaluate("()=>{document.getElementById('ovl').classList.remove('show'); document.getElementById('goal').click()}"); await sp.wait_for_timeout(400); await sp.screenshot(path='/tmp/goal.png')
        print(errs); await b.close()
asyncio.run(main())
