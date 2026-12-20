import asyncio,sys
from playwright.async_api import async_playwright
STEP=open('/tmp/gd4.py').read().split('st=await pg.evaluate("""')[1].split('""")')[0]
# don't auto-win: replace win call with wait
STEP2=STEP.replace("window.__play.win();return 'win'","return 'game'")
async def run(b,ID,want):
    pg=await b.new_page(viewport={"width":360,"height":640})
    await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    await pg.goto(f"http://localhost:8769/story/index.html?id={ID}&new=1"); await pg.wait_for_timeout(800)
    got=0;seen=set()
    for i in range(1500):
        st=await pg.evaluate(STEP2)
        if st=='game':
            k=await pg.evaluate("()=>{const g=document.querySelector('#ovl.show .game');return g?g.className:''}")
            if k not in seen:
                seen.add(k); await pg.screenshot(path=f"/tmp/ss/mg_{ID}_{len(seen)}a.png"); await pg.wait_for_timeout(2500)
                await pg.mouse.click(180,450); await pg.wait_for_timeout(300); await pg.mouse.click(120,450);await pg.wait_for_timeout(1200)
                await pg.screenshot(path=f"/tmp/ss/mg_{ID}_{len(seen)}b.png"); print(ID,k)
            await pg.evaluate("()=>window.__play&&window.__play.win&&window.__play.win()")
            if len(seen)>=want: break
        await pg.wait_for_timeout(250 if st=='walk' else 120)
    await pg.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        for a in sys.argv[1:]:
            ID,n=a.split(':'); await run(b,ID,int(n))
        await b.close()
asyncio.run(main())
