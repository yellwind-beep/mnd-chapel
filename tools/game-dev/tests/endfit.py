# 장 끝 화면(별 달기 카드)이 가로·세로 휴대폰에서 잘리지 않는지: 상자 위 잘림, 줄어든 자식(flex 찌그러짐), 버튼까지 스크롤량
import asyncio,sys,json
from playwright.async_api import async_playwright
STEP=open('/tmp/gd4.py').read().split('st=await pg.evaluate("""')[1].split('""")')[0]
CHS=(sys.argv[1] if len(sys.argv)>1 else 'derbe').split(',')
SIZES=[tuple(map(int,s.split('x'))) for s in (sys.argv[2] if len(sys.argv)>2 else '640x360,844x390,360x640,390x844').split(',')]
JS="""()=>{const b=document.getElementById('box');const bb=b.getBoundingClientRect();const kids=[...b.children].map(c=>{const r=c.getBoundingClientRect();return {cls:c.className,tag:c.tagName,h:Math.round(r.height),sh:c.scrollHeight,cut:c.scrollHeight-Math.round(r.height)}});
 const squeezed=kids.filter(k=>k.cut>2&&k.tag!=='BUTTON'||k.cut>2&&k.tag==='BUTTON');
 return {top:Math.round(bb.top),bot:Math.round(bb.bottom),scrollH:b.scrollHeight,clientH:b.clientHeight,scrollTop:b.scrollTop,squeezed:squeezed.map(k=>k.cls+'/'+k.tag+':'+k.cut)}}"""
async def main():
    bad=0
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--no-sandbox"])
        for ch in CHS:
            for W,H in SIZES:
                pg=await b.new_page(viewport={"width":W,"height":H})
                await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
                await pg.goto(f"http://localhost:8769/story/index.html?id={ch}&new=1"); await pg.wait_for_timeout(800)
                r=None
                for i in range(1500):
                    if await pg.evaluate("()=>!!document.querySelector('#ovl.show .endgoal')"):
                        await pg.wait_for_timeout(1200); r=await pg.evaluate(JS); await pg.screenshot(path=f"/tmp/ss/endfit_{ch}_{W}x{H}.png"); break
                    st=await pg.evaluate(STEP); await pg.wait_for_timeout(250 if st=='walk' else 100)
                ok = r is not None and not r['squeezed'] and r['top']>=0 and r['scrollTop']==0
                bad+= (not ok)
                print(ch,f"{W}x{H}",'OK' if ok else 'FAIL',json.dumps(r,ensure_ascii=False))
                await pg.close()
        await b.close()
    print('TOTAL_BAD',bad)
asyncio.run(main())
