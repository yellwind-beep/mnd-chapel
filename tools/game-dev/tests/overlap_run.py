import asyncio,sys,json,hashlib
from playwright.async_api import async_playwright
OVL=open('/tmp/ovl_js.js').read()
STEP=open('/tmp/step_js.js').read()
async def run(b,ID,W,H,found):
    pg=await b.new_page(viewport={"width":W,"height":H},device_scale_factor=2)
    await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    await pg.goto(f"http://localhost:8769/story/index.html?id={ID}&new=1"); await pg.wait_for_timeout(700)
    for i in range(900):
        st=await pg.evaluate(STEP)
        await pg.wait_for_timeout(200 if st=='walk' else 160)
        if i%2==0:
            await pg.wait_for_timeout(350)
            iss=await pg.evaluate(OVL)
            for it in iss:
                key=(W,H,it[0],it[1],it[2] if it[0]!='cover' else it[4])
                if key in found: continue
                found[key]=f'{ID}#{i}'
                fn='/tmp/ovl/'+hashlib.md5(repr(key).encode()).hexdigest()[:8]+'.png'
                await pg.screenshot(path=fn); print(W,H,ID,i,json.dumps(it,ensure_ascii=False),fn,flush=True)
        done=await pg.evaluate(f"()=>{{try{{const s=JSON.parse(localStorage.getItem('paul-story-{ID}'));return !!(s&&s.done)}}catch(e){{return false}}}}")
        if done or st=='stuck': break
    await pg.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        found={}
        for vp in sys.argv[2].split(','):
            W,H=map(int,vp.split('x'))
            for ID in sys.argv[1].split(','): await run(b,ID,W,H,found)
        await b.close()
asyncio.run(main())
