# 보조 F(다시 오는 이유): 첫 화면 '더 보기'에서 미니게임 모음(이번 달 순위)로 가고 돌아오는지, 요약 줄이 한 줄인지
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--no-sandbox"])
        for W,H in [(360,640),(390,844)]:
            pg=await b.new_page(viewport={"width":W,"height":H})
            errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
            await pg.route("**/script.google.com/**", lambda r: r.fulfill(body='{"ok":true,"fame":{},"reset":"1월 1일"}',content_type='application/json'))
            await pg.goto("http://localhost:8769/index.html"); await pg.wait_for_timeout(1500)
            sm=await pg.evaluate("()=>{const s=document.querySelector('details.more summary');const r=s.getBoundingClientRect();return [s.textContent,Math.round(r.height),getComputedStyle(s).fontSize, s.scrollWidth<=s.clientWidth+1]}")
            await pg.click('details.more summary'); await pg.wait_for_timeout(300)
            await pg.get_by_text('미니게임 모음 · 이번 달 순위').click(); await pg.wait_for_timeout(1200)
            t=await pg.evaluate("()=>[document.getElementById('alT').textContent, document.querySelectorAll('#alList .al').length, document.querySelector('.fame')?.innerText.slice(0,40)]")
            await pg.screenshot(path=f"/tmp/ss/homemini_{W}.png")
            await pg.click('#alBack'); await pg.wait_for_timeout(1500)
            back=await pg.evaluate("()=>document.getElementById('home').classList.contains('on')")
            print(W,sm,t,'back',back,'errs',errs)
            await pg.close()
        await b.close()
asyncio.run(main())
