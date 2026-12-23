# 보조 D(처음 하는 사람): 빈 기록으로 첫 화면→나는 누구→오늘의 친구→이동 지도→첫 장 영상까지 스크린샷 /tmp/ss/ftue/<폭>_c*.png  사용: python3 ftue.py 360x640
import os; os.makedirs("/tmp/ss/ftue",exist_ok=True)
import asyncio,sys
from playwright.async_api import async_playwright
W,H=[int(x) for x in sys.argv[1].split('x')]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":W,"height":H})
        await pg.goto('http://localhost:8769/index.html'); await pg.wait_for_timeout(1500)
        await pg.get_by_text('여정 시작하기').first.click(); await pg.wait_for_timeout(1500)
        await pg.get_by_text('길을 나서기').last.click(); await pg.wait_for_timeout(6000)
        print(await pg.evaluate("()=>{const r=[];for(const e of document.querySelectorAll('*')){if(e.scrollHeight>e.clientHeight+4&&getComputedStyle(e).overflowY!='visible'&&e.clientHeight>0)r.push(e.id+'.'+e.className+' '+e.scrollTop+'/'+e.scrollHeight+'/'+e.clientHeight)}return r.concat([scrollY,document.documentElement.scrollHeight])}"))
        await pg.evaluate("()=>{for(const e of document.querySelectorAll('*'))e.scrollTop=0;scrollTo(0,0)}"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'/tmp/ss/ftue/{W}_c0.png')
        await pg.evaluate("()=>{for(const e of document.querySelectorAll('*'))e.scrollTop=99999;scrollTo(0,99999)}"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'/tmp/ss/ftue/{W}_c1.png')
        await pg.get_by_text('이 고민을 안고 길을 걷기').click(); await pg.wait_for_timeout(9000)
        await pg.evaluate("()=>{for(const e of document.querySelectorAll('*'))e.scrollTop=99999;scrollTo(0,99999)}"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'/tmp/ss/ftue/{W}_c2.png')
        await pg.get_by_text('가는 길에 도착').first.click(); await pg.wait_for_timeout(4000)
        print(pg.url)
        for k in range(3,12):
            await pg.screenshot(path=f'/tmp/ss/ftue/{W}_c{k:02d}.png'); await pg.mouse.click(W/2,H*0.5); await pg.wait_for_timeout(2500)
        await b.close()
asyncio.run(main())
