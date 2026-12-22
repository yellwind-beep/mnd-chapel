# 첫 화면 도장 줄(.stp) 금/은 구분 확인 — 1~5장 끝, 1장만 금
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--no-sandbox"])
        for W,H in [(360,640),(390,844)]:
            pg=await b.new_page(viewport={"width":W,"height":H},device_scale_factor=2)
            await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
            await pg.goto("http://localhost:8769/index.html"); await pg.wait_for_timeout(800)
            await pg.evaluate("""()=>{const eps=['damascus','jerusalem','lystra','derbe','antioch'];const P={done:{},cur:5,acts:{},ans:{},fu:{}};eps.forEach(e=>P.done[e]=1);localStorage.setItem('paul-journey-v2',JSON.stringify(P));
              const ch={};for(const x of STORY.damascus.seq){if(x&&x.day)ch[x.day.key||'hearts']=99;if(x&&x.talk&&x.talk.key)ch[x.talk.key]=1;}localStorage.setItem('paul-story-damascus',JSON.stringify({ch}));}""")
            await pg.reload(); await pg.wait_for_timeout(1200)
            await pg.screenshot(path=f"/tmp/ss/home_{W}.png")
            el=await pg.query_selector('.stg'); await el.screenshot(path=f"/tmp/ss/stg_{W}.png")
            print(W, await pg.evaluate("()=>[...document.querySelectorAll('.stp')].slice(0,6).map(d=>d.className+' '+getComputedStyle(d).borderColor+' '+getComputedStyle(d).backgroundColor).join(' | ')"))
        await b.close()
asyncio.run(main())
