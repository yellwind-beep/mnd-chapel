import asyncio,sys
from playwright.async_api import async_playwright
ACC=float(sys.argv[1]) if len(sys.argv)>1 else 1.0
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":844,"height":390},device_scale_factor=2,has_touch=True,is_mobile=True); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e.stack)[:400]))
        await pg.route("**/script.google.com/**", lambda r: r.fulfill(body='{"ok":true,"top":[],"mine":1}',content_type='application/json'))
        await pg.goto("http://localhost:8769/story/index.html?id=jerusalem&try=doubt"); await pg.wait_for_timeout(1800)
        await pg.evaluate("()=>window.__mgStart&&window.__mgStart()"); await pg.wait_for_timeout(3500)
        shot=0; import random
        for i in range(400):
            s=await pg.evaluate("()=>window.__doubt&&window.__doubt()")
            if not s: break
            if s['made']>=14 and all(x['st'] in ('sit','happy') or True for x in s['ppl']) and await pg.evaluate("()=>!!document.querySelector('#ovl .result')"): break
            if s['cards']:
                if shot==0: await pg.screenshot(path='/tmp/doubt1.png'); shot=1
                w=[x for x in s['ppl'] if x['i']==s['sel']]
                right=w[0]['right'] if w else None
                k=s['cards'].index(right) if right in s['cards'] and random.random()<ACC else (0 if s['cards'][0]!=right else 1)
                await pg.evaluate(f"()=>window.__doubtAns({k})")
            else:
                ws=[x for x in s['ppl'] if x['st']=='wait']
                if ws:
                    if shot==1 and s["ok"]>=3: await pg.screenshot(path="/tmp/doubt2.png"); shot=2
                    await pg.evaluate(f"()=>window.__doubtPick({min(ws,key=lambda x:x['pat'])['i']})")
            await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(2500)
        print('state', await pg.evaluate("()=>window.__doubt()"), 'res', await pg.evaluate("()=>{const r=document.querySelector('#ovl .result');return r?r.innerText.replace(/\\n/g,' ').slice(0,70):'none'}"), errs)
        await b.close()
asyncio.run(main())
