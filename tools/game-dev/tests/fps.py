import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":390,"height":844})
        await pg.goto("http://localhost:8769/story/index.html?id=storm&try=rhythm"); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('#box button')].find(b=>/보통/.test(b.textContent)); b&&b.click()}")
        await pg.wait_for_timeout(5000)
        r=await pg.evaluate("()=>new Promise(res=>{let n=0,t0=performance.now(),worst=0,lt=t0;function f(){const t=performance.now();worst=Math.max(worst,t-lt);lt=t;n++; if(t-t0<3000) requestAnimationFrame(f); else res([n/3,worst])} requestAnimationFrame(f)})")
        print('fps,worst ms',r); await b.close()
asyncio.run(main())
