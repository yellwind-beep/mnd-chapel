# 놀이 도중 화면 꺼짐/다른 앱 → 돌아왔을 때 바로 이어 달려 부딪히지 않고 3·2·1 다시 세는지 (가로 큰 화면 놀이 4종)
import asyncio,sys
from playwright.async_api import async_playwright
STEP=open('/tmp/gd4.py').read().split('st=await pg.evaluate("""')[1].split('""")')[0]
STEP2=STEP.replace("window.__play.win();return 'win'","return 'game'")
HIDE="""(h)=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>h?'hidden':'visible'});document.dispatchEvent(new Event('visibilitychange'))}"""
async def run(b,ID):
    pg=await b.new_page(viewport={"width":360,"height":640})
    await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    await pg.goto(f"http://localhost:8769/story/index.html?id={ID}&new=1"); await pg.wait_for_timeout(800)
    bad=None
    for i in range(1500):
        st=await pg.evaluate(STEP2)
        if st=='game':
            ok=await pg.evaluate("()=>!!window.__mgStart")
            if ok:
                await pg.evaluate("()=>window.__mgStart()"); await pg.wait_for_timeout(1500)
                f0=await pg.evaluate("()=>window.__mgFrz?window.__mgFrz():null")
                await pg.evaluate(HIDE,True); await pg.wait_for_timeout(1500); await pg.evaluate(HIDE,False); await pg.wait_for_timeout(200)
                f1=await pg.evaluate("()=>window.__mgFrz?window.__mgFrz():null")
                await pg.screenshot(path=f"/tmp/ss/bgp_{ID}.png")
                bad = 0 if (f0 is False and f1 is True) else 1
                print(ID,'before',f0,'after-return',f1,'BAD' if bad else 'OK'); break
            await pg.evaluate("()=>window.__play&&window.__play.win&&window.__play.win()")
        await pg.wait_for_timeout(250 if st=='walk' else 120)
    await pg.close(); return 1 if bad is None else bad
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        t=0
        for ID in sys.argv[1].split(','): t+=await run(b,ID)
        await b.close(); print('TOTAL_BAD',t)
asyncio.run(main())
