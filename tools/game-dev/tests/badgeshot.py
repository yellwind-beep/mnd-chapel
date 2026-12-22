# 여정 배지 화면 스크린샷 + 작은 글자 측정 (일부 장 금/은 상태로)
import asyncio,sys,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--no-sandbox"])
        for W,H in [(360,640),(390,844)]:
            pg=await b.new_page(viewport={"width":W,"height":H})
            await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
            await pg.goto("http://localhost:8769/index.html"); await pg.wait_for_timeout(800)
            await pg.evaluate("""()=>{const eps=['damascus','jerusalem','lystra','derbe','antioch'];const P={done:{},cur:5,acts:{},ans:{},fu:{}};eps.forEach(e=>P.done[e]=1);localStorage.setItem('paul-journey-v2',JSON.stringify(P));
              const ch={};for(const x of STORY.damascus.seq){if(x&&x.day)ch[x.day.key||'hearts']=99;if(x&&x.talk&&x.talk.key)ch[x.talk.key]=1;}localStorage.setItem('paul-story-damascus',JSON.stringify({ch}));}""")
            await pg.reload(); await pg.wait_for_timeout(1000)
            await pg.click(".stg"); await pg.wait_for_timeout(1500)
            await pg.screenshot(path=f"/tmp/ss/badges_{W}.png")
            await pg.evaluate("()=>document.getElementById('vGrid').scrollIntoView()"); await pg.wait_for_timeout(1500); await pg.screenshot(path=f"/tmp/ss/badges_v_{W}.png")
            sm=await pg.evaluate("""()=>{const o=[];document.querySelectorAll('#badges *').forEach(e=>{if(!e.childNodes.length)return;const t=[...e.childNodes].filter(n=>n.nodeType==3&&n.textContent.trim()).map(n=>n.textContent.trim()).join('');if(!t)return;const r=e.getBoundingClientRect();if(!r.width)return;const f=parseFloat(getComputedStyle(e).fontSize);if(f<13)o.push([e.className||e.tagName,f,t.slice(0,20)]);});return o;}""")
            print(W,'small',len(sm),[x for x in sm if not x[2].isdigit()][:20])
            if len(sys.argv)>1:
                await pg.click(sys.argv[1]); await pg.wait_for_timeout(1200); await pg.screenshot(path=f"/tmp/ss/badges_click_{W}.png")
            await pg.close()
        await b.close()
asyncio.run(main())
