# 게임 화면을 한 번 연 뒤 인터넷을 끊고 다시 열 수 있나(서비스 워커). 저장소 루트를 :8790 으로 띄우고 실행.
import asyncio
from playwright.async_api import async_playwright
B="http://localhost:8790"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        ctx=await b.new_context(viewport={"width":360,"height":640}); pg=await ctx.new_page()
        errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:100]))
        await pg.goto(B+"/game/"); await pg.wait_for_timeout(1500)
        await pg.evaluate("navigator.serviceWorker.register('/sw.js')")  # http 라 직접 등록
        await pg.wait_for_timeout(1500); await pg.reload(); await pg.wait_for_timeout(3000)
        await pg.goto(B+"/game/story/index.html?id=corinth&new=1"); await pg.wait_for_timeout(4000)
        await pg.goto(B+"/game/"); await pg.wait_for_timeout(2000)
        print('controlled', await pg.evaluate("!!navigator.serviceWorker.controller"))
        await ctx.set_offline(True)
        await pg.reload(); await pg.wait_for_timeout(3500)
        print('home offline:', (await pg.evaluate("document.body.innerText"))[:60].replace('\n',' '))
        await pg.screenshot(path='/tmp/swoff_home.png')
        await pg.goto(B+"/game/story/index.html?id=corinth"); await pg.wait_for_timeout(3500)
        print('story offline:', (await pg.evaluate("document.body.innerText"))[:60].replace('\n',' '), 'story ok', await pg.evaluate("!!window.__story"))
        await pg.screenshot(path='/tmp/swoff_story.png'); print('errs',errs[:3])
        await b.close()
asyncio.run(main())
