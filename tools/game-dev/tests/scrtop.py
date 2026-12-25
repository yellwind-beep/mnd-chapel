# 첫 화면 쪽 화면(.scr) 스크롤: ① 앨범을 내려 본 뒤 첫 화면 → 다시 앨범이면 맨 위(BAD if >0)
# ② 미니게임 모음에서 놀이를 하고 돌아오면(틀 → 목록) 보던 자리 그대로(BAD if 0)
import asyncio, json
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--no-sandbox"]); pg=await b.new_page(viewport={"width":360,"height":640})
        await pg.route("**/script.google.com/**", lambda r: r.abort())
        await pg.goto("http://localhost:8769/index.html?mini=1"); await pg.wait_for_timeout(1800)
        s1=await pg.evaluate("()=>{const s=document.getElementById('album');s.scrollTop=400;return s.scrollTop}")
        # 놀이 열고(틀) 끝나서 목록으로 돌아오기 흉내
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('#alList button')].pop(); b.click();}"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>window.postMessage({paul:'mini'},'*')"); await pg.wait_for_timeout(800)
        s2=await pg.evaluate("()=>document.getElementById('album').scrollTop")
        # 돌아가기 → 첫 화면 → 다시 목록
        await pg.evaluate("()=>document.getElementById('alBack').click()"); await pg.wait_for_timeout(800)
        on=await pg.evaluate("()=>(document.querySelector('.scr.on')||{}).id")
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('button')].find(b=>/미니게임 모음/.test(b.textContent)); b&&b.click()}"); await pg.wait_for_timeout(800)
        s3=await pg.evaluate("()=>[(document.querySelector('.scr.on')||{}).id,document.getElementById('album').scrollTop]")
        bad=int(s2==0)+int(s3[1]>0)
        print(json.dumps(dict(scrolled=s1,afterGame=s2,backTo=on,reopen=s3)),'TOTAL_BAD',bad); await b.close()
asyncio.run(m())
