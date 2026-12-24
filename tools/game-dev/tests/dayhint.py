# 하루 일과판 첫 안내: 빈 기록으로 첫 하루 일과판이 뜨면 대화/돕기/알아보기 뜻 안내가 한 번만 보이는지, 잘림·작은 글자·넘침 없는지
import asyncio,sys
from playwright.async_api import async_playwright
STEP=open('/tmp/gd4.py').read().split('st=await pg.evaluate("""')[1].split('""")')[0]
CHS=(sys.argv[1] if len(sys.argv)>1 else 'damascus,jerusalem').split(',')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        fails=0
        for W,H in [(360,640),(390,844)]:
            ctx=await b.new_context(viewport={"width":W,"height":H}); errs=[]
            for k,ch in enumerate(CHS):
                pg=await ctx.new_page(); pg.on("pageerror",lambda e:errs.append(str(e)))
                await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
                await pg.goto(f"http://localhost:8769/story/index.html?id={ch}&new=1"); await pg.wait_for_timeout(800)
                seen=None
                for i in range(400):
                    r=await pg.evaluate("""()=>{const d=document.querySelector('.ov .day, .day');if(!d||!d.querySelector('.day-list'))return null;const h=d.querySelector('.day-legend');const box=d.getBoundingClientRect();
                      const sm=[...d.querySelectorAll('*')].filter(e=>[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim())&&e.getClientRects().length&&parseFloat(getComputedStyle(e).fontSize)<13).map(e=>e.className+':'+e.textContent.slice(0,12));
                      const clip=[...d.querySelectorAll('*')].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflow!='visible').length;
                      return {legend:h?h.innerText:null,small:sm,clip,overx:box.right>innerWidth+1||box.left<-1,scroll:d.scrollHeight>d.clientHeight+1,docx:document.documentElement.scrollWidth>innerWidth}}""")
                    if r: seen=r; await pg.wait_for_timeout(300); await pg.screenshot(path=f"/tmp/ss/dayhint_{ch}_{W}.png"); break
                    try: st=await pg.evaluate(STEP)
                    except Exception: break
                    await pg.wait_for_timeout(250 if st=='walk' else 100)
                want_leg = (k==0)
                ok = seen is not None and (bool(seen['legend'])==want_leg) and not seen['small'] and not seen['overx'] and not seen['docx']
                fails+= not ok
                print(W, ch, 'OK' if ok else 'FAIL', seen)
                await pg.close()
            print('errors', errs); fails+=len(errs); await ctx.close()
        await b.close(); print('RESULT', 'PASS' if not fails else 'FAIL')
asyncio.run(main())
