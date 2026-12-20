import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        for u in ['index.html','story/index.html?id=philippi&new=1']:
            pg=await b.new_page(viewport={"width":360,"height":640}); tot={}
            async def onr(r):
                try: tot[r.url]=len(await r.body())
                except: pass
            pg.on("response",lambda r: asyncio.ensure_future(onr(r)))
            await pg.goto("http://localhost:8769/"+u); await pg.wait_for_timeout(4000)
            big=sorted(tot.items(),key=lambda x:-x[1])[:6]
            print(u,'total KB',sum(tot.values())//1024,'files',len(tot)); [print('  ',v//1024,k[-60:]) for k,v in big]
            await pg.close()
        await b.close()
asyncio.run(main())
