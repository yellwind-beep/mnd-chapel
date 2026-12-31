import asyncio, sys
from playwright.async_api import async_playwright
ids=sys.argv[1].split(','); acc=float(sys.argv[2]) if len(sys.argv)>2 else .95; diffi=int(sys.argv[3]) if len(sys.argv)>3 else 1
async def one(b,ep):
    pg=await b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:print("ERR",ep,e))
    await pg.goto(f"http://localhost:8769/story/index.html?id={ep.split(":")[0]}&try=rhythm&album=1&embed=1"+("&song="+ep.split(":")[1] if ":" in ep else "")+""); await pg.wait_for_timeout(2500)
    await pg.evaluate("()=>{localStorage.setItem('paul-rhythm-opt',JSON.stringify({speed:3,hit:true,off:0}))}")
    await pg.wait_for_selector(".rdiff button", timeout=20000, state="attached")
    await pg.evaluate(f"()=>[...document.querySelectorAll('.rdiff button')][{diffi}].click()")
    await pg.evaluate("""(acc)=>{ const go=()=>{ const R=window.__rhy; if(!R||!R.playing){ return setTimeout(go,50);} const tick=()=>{ const t=R.now(); for(const n of R.notes){ if(!n.st && !n._b && Math.abs(n.t-t)<0.03){ n._b=1; if(Math.random()<acc){ if(n.f) R.flick(n.l); else { R.tap(n.l); setTimeout(()=>R.release(n.l), n.d? n.d*1000+30:60);} } } } if(R.playing) requestAnimationFrame(tick); }; tick(); }; go(); }""", acc)
    shot=False
    for i in range(80):
        await pg.wait_for_timeout(1000)
        if not shot:
            near=await pg.evaluate("()=>{const R=window.__rhy;const t=R.now();return R.notes.some(n=>n.f&&!n.st&&n.t-t<.7&&n.t-t>.3)}")
            if near: await pg.wait_for_timeout(250); await pg.screenshot(path=f'/tmp/f_{ep}.png'); shot=True
        if await pg.evaluate("()=>!!document.querySelector('.result')"): break
    txt=await pg.evaluate("()=>document.querySelector('.result').innerText.replace(/\\n/g,' ')")
    print(ep, txt[:110], errs); await pg.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--autoplay-policy=no-user-gesture-required"])
        await asyncio.gather(*[one(b,e) for e in ids]); await b.close()
asyncio.run(main())
