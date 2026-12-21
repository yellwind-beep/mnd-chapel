import asyncio,sys
from playwright.async_api import async_playwright
import os
SEL=os.environ.get('SEL','.arm-grid'); OUT=os.environ.get('OUT','arm'); CH=os.environ.get('CH','rome')
STEP=open('/tmp/gd4.py').read().split('st=await pg.evaluate("""')[1].split('""")')[0]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        for W,H in [(360,640),(390,844)]:
            pg=await b.new_page(viewport={"width":W,"height":H})
            await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
            await pg.goto(f"http://localhost:8769/story/index.html?id={CH}&new=1"); await pg.wait_for_timeout(800)
            if len(sys.argv)>1: await pg.evaluate(sys.argv[1])
            for i in range(1500):
                if await pg.evaluate("()=>!!document.querySelector('#ovl.show "+SEL+"')"):
                    await pg.wait_for_timeout(3000); await pg.screenshot(path=f"/tmp/ss/{OUT}_{W}.png"); break
                st=await pg.evaluate(STEP); await pg.wait_for_timeout(250 if st=='walk' else 100)
            await pg.close()
        await b.close()
asyncio.run(main())
