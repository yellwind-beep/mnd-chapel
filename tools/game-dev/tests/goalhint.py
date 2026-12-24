# 금 배지 첫 안내: 빈 기록으로 장을 시작하면 '금 ◇' 안내가 한 번만 저절로 뜨는지, 잘림·작은 글자 없는지
import asyncio,sys
from playwright.async_api import async_playwright
STEP=open('/tmp/gd4.py').read().split('st=await pg.evaluate("""')[1].split('""")')[0]
CHS=(sys.argv[1] if len(sys.argv)>1 else 'damascus,athens').split(',')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        for W,H in [(360,640),(390,844)]:
            ctx=await b.new_context(viewport={"width":W,"height":H}); errs=[]
            for k,ch in enumerate(CHS):
                pg=await ctx.new_page(); pg.on("pageerror",lambda e:errs.append(str(e)))
                await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
                await pg.goto(f"http://localhost:8769/story/index.html?id={ch}&new=1"); await pg.wait_for_timeout(800)
                seen=None
                for i in range(260):
                    r=await pg.evaluate("""()=>{const t=document.querySelector('.goaltip');if(!t)return null;const b=t.getBoundingClientRect();const sm=[...t.querySelectorAll('*'),t].filter(e=>e.childNodes.length&&parseFloat(getComputedStyle(e).fontSize)<13).length;return {first:!!t.querySelector('.gfirst'),l:b.left,r:b.right,t:b.top,bt:b.bottom,small:sm,txt:t.innerText.slice(0,80)}}""")
                    if r: seen=r; await pg.wait_for_timeout(300); await pg.screenshot(path=f"/tmp/ss/goalhint_{ch}_{W}.png"); break
                    try: st=await pg.evaluate(STEP)
                    except Exception: break
                    await pg.wait_for_timeout(250 if st=='walk' else 100)
                lab=await pg.evaluate("()=>document.getElementById('goal').getAttribute('aria-label')")
                ok = (seen is not None and seen['first'] and 0<=seen['l'] and seen['r']<=W and seen['bt']<=H and seen['small']==0) if k==0 else (seen is None)
                print(W, ch, 'OK' if ok else 'FAIL', seen, lab)
                await pg.close()
            print('errors', errs); await ctx.close()
        await b.close()
asyncio.run(main())
