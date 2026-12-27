# 바구니 내리기(가로 큰 화면) 봇: python3 /tmp/bk.py 844x390 [good|rush] [shots]
import asyncio,sys,time
from playwright.async_api import async_playwright
VP=sys.argv[1] if len(sys.argv)>1 else '844x390'; MODE=sys.argv[2] if len(sys.argv)>2 else 'good'; SHOT=len(sys.argv)>3
async def main():
    w,h=map(int,VP.split('x'))
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--autoplay-policy=no-user-gesture-required"])
        pg=await b.new_page(viewport={"width":w,"height":h},has_touch=False)
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
        await pg.goto("http://localhost:8769/story/index.html?id=damascus&try=basket"); await pg.wait_for_timeout(2500)
        if SHOT: await pg.screenshot(path=f'/tmp/ss/bk_{VP}_0.png')
        await pg.mouse.click(w//2,h//2); await pg.wait_for_timeout(3200)
        if SHOT: await pg.screenshot(path=f'/tmp/ss/bk_{VP}_1.png')
        seen=set(); t0=time.time(); down=False; shots=[60,150,262,330,420,500,560]; last=None; holdS=0
        while time.time()-t0<200:
            s=await pg.evaluate("()=>window.__basket&&window.__basket()")
            if not s: break
            if s['over']: break
            by=s['by']
            if MODE=='rush': want=True
            else:
                stop = (s['GA']!='walk' and by<280) or any(st!='shut' and -14<(y-by)<34 for st,y in zip(s['win'],[300,352,404,456])) or (s['MO']!='dark' and by>476) or (by>460 and abs(s['GP']-96)<62) or s['eye']>.5
                want = not stop
                if want and down: holdS+=.05
                if holdS>3.0: want=False; holdS=0
            if want and not down: await pg.mouse.move(w//2,h//2); await pg.mouse.down(); down=True
            if not want and down: await pg.mouse.up(); down=False; holdS=0
            if SHOT:
                for k,c in [('ga',s['GA']=='light' and by<250),('win',any(st=='open' and abs(y-by)<60 for st,y in zip(s['win'],[300,352,404,456]))),('moon',s['MO']=='lit'),('miss',s['miss']>0 and s['eye']==0)]:
                    if c and k not in seen: seen.add(k); await pg.screenshot(path=f'/tmp/ss/bk_{VP}_{k}.png')
            if SHOT and shots and by>=shots[0]: shots.pop(0); await pg.screenshot(path=f'/tmp/ss/bk_{VP}_by{int(by)}.png')
            await pg.wait_for_timeout(50)
        if down: await pg.mouse.up()
        print(VP,MODE,'time',round(time.time()-t0,1),'state',s,'errors',errs[:3])
        await pg.wait_for_timeout(2500)
        if SHOT: await pg.screenshot(path=f'/tmp/ss/bk_{VP}_end.png')
        await b.close()
asyncio.run(main())
