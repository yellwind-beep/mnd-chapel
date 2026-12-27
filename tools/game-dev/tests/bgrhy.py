# 노래를 못 불러와 '간단한 리듬'으로 할 때, 놀이 도중 화면 꺼짐/다른 앱 → 돌아와도 그동안 음표를 다 놓치지 않는지
import asyncio,sys,re
from playwright.async_api import async_playwright
STEP=open('/tmp/gd4.py').read().split('st=await pg.evaluate("""')[1].split('""")')[0]
STEP2=STEP.replace("window.__play.win();return 'win'","return 'game'")
HIDE="""(h)=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>h?'hidden':'visible'});document.dispatchEvent(new Event('visibilitychange'))}"""
REM="""()=>{const h=document.querySelector('.hud');if(!h)return null;const m=h.textContent.match(/남은 음\\s*(\\d+)/);return m?+m[1]:null}"""
async def run(b,ID):
    pg=await b.new_page(viewport={"width":360,"height":640})
    await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    await pg.route("**/audio/*.mp3", lambda r: r.abort())
    await pg.goto(f"http://localhost:8769/story/index.html?id={ID}&new=1"); await pg.wait_for_timeout(800)
    bad=None
    for i in range(1500):
        plays=await pg.evaluate("()=>(window.__plays||[]).slice(-1)[0]||''")
        st=await pg.evaluate(STEP2)
        if st=='game':
            if plays=='rhythm':
                await pg.wait_for_timeout(2500)
                r0=await pg.evaluate(REM)
                if r0 is None: await pg.wait_for_timeout(300); continue
                await pg.wait_for_timeout(1200); r0=await pg.evaluate(REM)
                await pg.evaluate(HIDE,True); await pg.wait_for_timeout(2000); await pg.evaluate(HIDE,False); await pg.wait_for_timeout(250)
                r1=await pg.evaluate(REM); f1=await pg.evaluate("()=>window.__mgFrz?window.__mgFrz():null")
                await pg.screenshot(path=f"/tmp/ss/bgr_{ID}.png")
                bad = 0 if (r0==r1 and f1 is True) else 1
                print(ID,'remain before',r0,'after-return',r1,'frz',f1,'BAD' if bad else 'OK'); break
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
