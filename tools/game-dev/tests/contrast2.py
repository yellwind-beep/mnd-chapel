# 새 안내 화면 글자 대비: 금 첫 안내(.goaltip)·하루 일과판 꼬리표 안내(.day-legend)·리듬 결과 말씀 카드(.mgword)를 띄운 상태에서 contrast.py 와 같은 계산
# 사용: python3 /tmp/contrast2.py [360x640]
import asyncio,sys
from playwright.async_api import async_playwright
W,H=map(int,(sys.argv[1] if len(sys.argv)>1 else '360x640').split('x'))
JS=open('/tmp/contrast.py').read().split('JS=r"""')[1].split('"""')[0]
STEP=open('/tmp/gd4.py').read().split('st=await pg.evaluate("""')[1].split('""")')[0]
SCOPE=lambda sel: JS.replace("document.querySelectorAll('body *')",f"document.querySelectorAll('{sel} *, {sel}')")
async def walk(pg,cond,n=400):
    for i in range(n):
        if await pg.evaluate(cond): return True
        try: st=await pg.evaluate(STEP)
        except Exception: return False
        await pg.wait_for_timeout(250 if st=='walk' else 100)
    return False
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); tot=0
        ctx=await b.new_context(viewport={"width":W,"height":H})
        for name,sel in [('goaltip','.goaltip'),('daylegend','.day')]:
            c2=await b.new_context(viewport={"width":W,"height":H}); pg=await c2.new_page(); await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
            await pg.goto("http://localhost:8769/story/index.html?id=damascus&new=1"); await pg.wait_for_timeout(800)
            cond="()=>!!document.querySelector('.goaltip')" if name=='goaltip' else "()=>{const d=document.querySelector('.ov .day, .day');return !!(d&&d.querySelector('.day-list'))}"
            ok=await walk(pg,cond)
            if not ok: print(name,'NOT SEEN'); tot+=1; continue
            await pg.wait_for_timeout(400); o=await pg.evaluate(SCOPE(sel)); await pg.screenshot(path=f"/tmp/ss/c2_{name}_{W}.png")
            print(name,'글자',o['n'],'대비부족',len(o['bad']),'그림배경',o['unk']); [print('  ',x) for x in o['bad'][:12]]; tot+=len(o['bad'])
            await c2.close()
        for ch in ['damascus','storm']:
            pg=await ctx.new_page()
            await pg.goto(f'http://localhost:8769/story/index.html?id={ch}&try=rhythm&album=1'); await pg.wait_for_timeout(1500)
            await pg.wait_for_selector('.rdiff button', timeout=20000, state='attached')
            await pg.evaluate("()=>[...document.querySelectorAll('.rdiff button')][0].click()")
            for _ in range(40):
                await pg.wait_for_timeout(250)
                if await pg.evaluate("()=>!!(window.__rhy&&window.__rhy.playing)"): break
            await pg.wait_for_timeout(1200); await pg.evaluate("()=>window.__rhy.end()"); await pg.wait_for_timeout(1500)
            o=await pg.evaluate(SCOPE('#ovl')); await pg.screenshot(path=f"/tmp/ss/c2_rhy_{ch}_{W}.png")
            print('rhythm',ch,'글자',o['n'],'대비부족',len(o['bad']),'그림배경',o['unk']); [print('  ',x) for x in o['bad'][:12]]; tot+=len(o['bad'])
            await pg.close()
        for it in ['lystra:dash','storm:leak']:
            ch,kind=it.split(':'); pg=await ctx.new_page()
            await pg.goto(f'http://localhost:8769/story/index.html?id={ch}&try={kind}'); await pg.wait_for_timeout(2500)
            for _ in range(20):
                st = await pg.evaluate("""()=>{ if (document.querySelector('.mgword')) return 'word'; const o=document.querySelector('#ovl.show'); if(!o) return 'none'; const bs=[...o.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.disabled); const c=bs.find(b=>b.innerText.trim()==='계속'); if(c){c.click();return 'cont'} if(o.querySelector('.game')&&window.__play&&window.__play.win){window.__play.win();return 'win'} return 'wait' }""")
                if st=='word': break
                await pg.wait_for_timeout(500)
            await pg.wait_for_timeout(600); o=await pg.evaluate(SCOPE('#ovl')); await pg.screenshot(path=f"/tmp/ss/c2_mg_{ch}_{W}.png")
            print('mgend',ch,'글자',o['n'],'대비부족',len(o['bad']),'그림배경',o['unk']); [print('  ',x) for x in o['bad'][:12]]; tot+=len(o['bad'])
            await pg.close()
        pg=await ctx.new_page(); await pg.goto("http://localhost:8769/index.html"); await pg.wait_for_timeout(800)
        await pg.evaluate("""()=>{const eps=['damascus','jerusalem','lystra'];const P={done:{},cur:3,acts:{},ans:{},fu:{}};eps.forEach(e=>P.done[e]=1);localStorage.setItem('paul-journey-v2',JSON.stringify(P));}""")
        await pg.reload(); await pg.wait_for_timeout(1000); await pg.click(".stg"); await pg.wait_for_timeout(1500)
        o=await pg.evaluate(SCOPE('#badges')); await pg.screenshot(path=f"/tmp/ss/c2_badges_{W}.png")
        print('badges','글자',o['n'],'대비부족',len(o['bad']),'그림배경',o['unk']); [print('  ',x) for x in o['bad'][:12]]; tot+=len(o['bad'])
        await pg.close()
        await b.close(); print('TOTAL_BAD',tot)
asyncio.run(main())
