import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":412,"height":892},device_scale_factor=2)
        await pg.route("**/script.google.com/**", lambda r: r.fulfill(body='{}',content_type='application/json'))
        await pg.goto("http://localhost:8769/index.html"); await pg.wait_for_timeout(2000)
        i=int(sys.argv[1]); tag=sys.argv[2]
        await pg.evaluate(f"()=>window.__travel({i})"); 
        t0=0
        for t in [float(x) for x in sys.argv[3].split(',')]:
            await pg.wait_for_timeout(int((t-t0)*1000)); t0=t
            el=await pg.query_selector('#trMap'); await el.screenshot(path=f'/tmp/tr_{tag}_{t}.png')
        print(await pg.evaluate("()=>document.querySelector('#trNow').textContent"))
        await b.close()
asyncio.run(main())
