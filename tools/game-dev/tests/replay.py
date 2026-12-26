# 다시 걷는 사람: 이미 끝낸 장을 다시 할 때 대사를 빨리 넘기면 '글자 다 나오게 하는 데만 쓰인 누름'이 몇 번인가
# (빠르게 0.3초마다 누르는 사람 흉내). 처음 하는 장(new)은 그대로 한 글자씩, 끝낸 장(done)은 바로 다 나와야 함.
import asyncio,sys,json
from playwright.async_api import async_playwright
STEP=open('/tmp/gd4.py').read().split('st=await pg.evaluate("""')[1].split('""")')[0]
CHS=(sys.argv[1] if len(sys.argv)>1 else 'damascus,athens').split(',')
PAGES=40
async def run(b,ch,done):
    ctx=await b.new_context(viewport={"width":360,"height":640}); pg=await ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)[:100]))
    await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    await pg.goto("http://localhost:8769/story/index.html?id=damascus&new=1"); await pg.wait_for_timeout(300)
    P={"done":{c:1 for c in CHS} if done else {},"cur":0,"acts":{},"ans":{},"fu":{}}
    await pg.evaluate(f"localStorage.setItem('paul-journey-v2',JSON.stringify({json.dumps(P)}));localStorage.setItem('paul-goal-hint','1')")
    await pg.goto(f"http://localhost:8769/story/index.html?id={ch}&new=1"); await pg.wait_for_timeout(900)
    pages=wasted=0
    for i in range(900):
        r=await pg.evaluate("()=>{const t=window.__story&&window.__story.typing;return t?(t.done?1:0):-1}")
        if r>=0:
            await pg.wait_for_timeout(300)
            r=await pg.evaluate("()=>{const t=window.__story&&window.__story.typing;return t?(t.done?1:0):-1}")
            if r==0: wasted+=1
            if r>=0:
                if r==1: pages+=1
                await pg.evaluate("()=>window.__story.advance()")
            if pages>=PAGES: break
            continue
        try: st=await pg.evaluate(STEP)
        except Exception: break
        await pg.wait_for_timeout(250 if st=='walk' else 100)
    await ctx.close(); return pages,wasted,errs
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); bad=0
        for ch in CHS:
            for done in (False,True):
                pg_,w,e=await run(b,ch,done)
                ok = (w==0) if done else (w>0)
                if not ok or e: bad+=1
                print(ch,'done' if done else 'new ','pages',pg_,'wasted',w,'OK' if ok else 'BAD',e[:2])
        print('TOTAL_BAD',bad); await b.close()
asyncio.run(main())
