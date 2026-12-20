import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto("http://localhost:8769/index.html"); await pg.wait_for_timeout(800)
        await pg.evaluate("""()=>{ localStorage.setItem('paul-journey-v2', JSON.stringify({done:{damascus:1,jerusalem:1,lystra:1,derbe:1,antioch:1},started:1,acts:{},ans:{},fu:{}}));
          localStorage.setItem('paul-lystra-rpg-v1-meta', JSON.stringify({me:{name:'정천진',g:'m',o:'sol'}}));
          localStorage.setItem('paul-story-damascus', JSON.stringify({v:1,ch:{clue:3}})); localStorage.setItem('paul-story-jerusalem', JSON.stringify({v:1,ch:{hearts:2,h_disc:1}}));
          localStorage.setItem('paul-story-lystra', JSON.stringify({v:1,ch:{hearts:1}})); }""")
        await pg.reload(); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/tmp/home_b.png')
        await pg.evaluate("()=>window.__journey.badges()"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/tmp/badges.png', full_page=True)
        await pg.evaluate("()=>{window.__newBadge='derbe'; window.__journey.after(3)}"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/tmp/bpop.png'); print(errs); await b.close()
asyncio.run(main())
