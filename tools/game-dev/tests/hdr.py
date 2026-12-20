import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        for ep in ['philippi','caesarea','antioch']:
            pg=await b.new_page(viewport={"width":360,"height":640})
            await pg.goto(f"http://localhost:8769/story/index.html?id={ep}&new=1"); await pg.wait_for_timeout(1200)
            await pg.evaluate("()=>document.getElementById('ovl').classList.remove('show')")
            await pg.screenshot(path=f'/tmp/hdr_{ep}.png', clip={'x':0,'y':0,'width':360,'height':60}); await pg.close()
        await b.close()
asyncio.run(main())
