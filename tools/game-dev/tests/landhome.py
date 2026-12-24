# 가로 휴대폰 첫 화면: 시작(이어서) 버튼이 스크롤 없이 화면 안에 보이는지, 가로 넘침 없는지 (세로 휴대폰도 함께)
import asyncio,json
from playwright.async_api import async_playwright
SIZES=[(640,360),(740,360),(844,390),(932,430),(360,640),(390,844),(768,1024)]
P={"done":{"damascus":1,"jerusalem":1,"lystra":1},"cur":3,"acts":{},"ans":{},"fu":{}}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); fails=0
        for st in ['new','ret']:
            for W,H in SIZES:
                pg=await b.new_page(viewport={"width":W,"height":H}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
                await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
                await pg.goto("http://localhost:8769/index.html")
                if st=='ret': await pg.evaluate("p=>localStorage.setItem('paul-journey-v2',p)",json.dumps(P)); await pg.reload()
                await pg.wait_for_timeout(1500)
                r=await pg.evaluate("()=>{const b=document.querySelector('#mainBtns .btn');const r=b.getBoundingClientRect();const h=document.querySelector('#home .hero').getBoundingClientRect();return {btn:b.textContent.trim(),bottom:Math.round(r.bottom),H:innerHeight,docx:document.documentElement.scrollWidth>innerWidth,hero:[Math.round(h.width),Math.round(h.height)]}}")
                ok=r['bottom']<=H and not r['docx'] and not errs; fails+=not ok
                print(st,f"{W}x{H}",'OK' if ok else 'FAIL',r,errs[:1]); await pg.close()
        await b.close(); print('RESULT','PASS' if not fails else 'FAIL')
asyncio.run(main())
