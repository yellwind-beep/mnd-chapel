import asyncio,sys,random
from playwright.async_api import async_playwright
URL=sys.argv[1] if len(sys.argv)>1 else "http://localhost:8769/story/index.html"
SKILL=float(sys.argv[2]) if len(sys.argv)>2 else 1.0
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":844,"height":390},device_scale_factor=1,has_touch=True); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:150]))
        await pg.goto(URL+"?id=lystra&try=oxen"); await pg.wait_for_timeout(2500); await pg.mouse.click(422,250); await pg.wait_for_timeout(3800)
        r=await pg.evaluate("()=>{const c=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width-a.width)[0].getBoundingClientRect();return [c.left,c.top,c.width,c.height]}")
        done={}; t0=0; maxsim=0
        for i in range(3000):
            s=await pg.evaluate("()=>window.__oxen&&window.__oxen()")
            if not s: await pg.wait_for_timeout(50); continue
            if s['S']['over']: break
            H=s['H']; Y=lambda y: r[1]+y/H*r[3]
            act=[o for o in s['ox'] if not o['back'] and not o['gone'] and o['x']<s['W']]
            maxsim=max(maxsim,len(set(o['l'] for o in act)))
            if s['boss'] and not s['boss']['done']:
                await pg.mouse.click(r[0]+r[2]/2,Y(60)); continue
            for o in act:
                l=o['l']
                if o['gar'] and o['x']<s['W']-10:
                    y=Y(s['LY'][l]-11); x0=r[0]+r[2]*0.5
                    await pg.mouse.move(x0-60,y-20); await pg.mouse.down(); await pg.mouse.move(x0+60,y+15,steps=8); await pg.mouse.up(); continue
                if s['kid'] and abs(s['kid']['y']-s['LY'][l])<16: continue
                if o['x']<=s['PZ1']+8:
                    await pg.wait_for_timeout(int(random.uniform(60,260)/SKILL)); await pg.mouse.click(r[0]+r[2]*0.6, Y(s['LY'][l]-8)); await pg.wait_for_timeout(110); break
            await pg.wait_for_timeout(15)
        await pg.wait_for_timeout(1500)
        print({k:s['S'][k] for k in ('t','pts','fire','perf','back','best','chainMax')}, 'maxLanes',maxsim, errs)
        await b.close()
asyncio.run(main())
