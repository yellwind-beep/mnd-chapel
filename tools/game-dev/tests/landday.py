# 가로 휴대폰 하루 일과판·말씀 카드 대화: 상자 안 스크롤 필요량, 마지막 버튼이 보이는지, 작은 글자
# 사용: python3 /tmp/landday.py [장들] [WxH,...]
import asyncio,sys
from playwright.async_api import async_playwright
STEP=open('/tmp/gd4.py').read().split('st=await pg.evaluate("""')[1].split('""")')[0]
CHS=(sys.argv[1] if len(sys.argv)>1 else 'damascus,philippi').split(',')
VPS=[tuple(map(int,v.split('x'))) for v in (sys.argv[2] if len(sys.argv)>2 else '640x360,740x360,844x390').split(',')]
M="""(kind)=>{const d=document.querySelector('#ovl.show .'+kind);if(!d)return null;if(kind=='day'&&!d.querySelector('.day-list'))return null;if(kind=='talk'&&!d.querySelector('.tk-card'))return null;
 const sc=[d,...d.querySelectorAll('*')].find(e=>e.scrollHeight>e.clientHeight+2&&/auto|scroll/.test(getComputedStyle(e).overflowY));
 const btn=[...d.querySelectorAll(kind=='day'?'.day-list button':'.tk-card')];const last=btn[btn.length-1].getBoundingClientRect();
 const sm=[...d.querySelectorAll('*')].filter(e=>[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim())&&e.getClientRects().length&&parseFloat(getComputedStyle(e).fontSize)<13).length;
 const vis=btn.filter(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>=0}).length;
 return {over:sc?sc.scrollHeight-sc.clientHeight:0,btns:btn.length,visible:vis,small:sm,box:Math.round(d.getBoundingClientRect().height)}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        tot=0
        for W,H in VPS:
            for ch in CHS:
                ctx=await b.new_context(viewport={"width":W,"height":H});pg=await ctx.new_page()
                await pg.add_init_script("try{localStorage.setItem('paul-day-hint','1');localStorage.setItem('paul-goal-hint','1')}catch(e){}")
                await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
                await pg.goto(f"http://localhost:8769/story/index.html?id={ch}&new=1"); await pg.wait_for_timeout(800)
                got={}
                for i in range(900):
                    for kind in ('day','talk'):
                        if kind in got: continue
                        r=await pg.evaluate(M,kind)
                        if r:
                            got[kind]=r; await pg.wait_for_timeout(300); await pg.screenshot(path=f"/tmp/ss/land_{kind}_{ch}_{W}.png")
                            if kind=='talk':
                                await pg.evaluate("()=>document.querySelector('#ovl.show .tk-card').click()"); await pg.wait_for_timeout(500)
                                nv=await pg.evaluate("()=>{const b=document.querySelector('#ovl.show .tk-hand .btn');if(!b)return 'none';const r=b.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>=0?'visible':'hidden'}")
                                r['next']=nv; await pg.screenshot(path=f"/tmp/ss/land_talk2_{ch}_{W}.png")
                                if nv!='visible': r['over']+=1
                    if len(got)==2: break
                    try: st=await pg.evaluate(STEP)
                    except Exception: break
                    if st=='end': break
                    await pg.wait_for_timeout(250 if st=='walk' else 100)
                for k,v in got.items():
                    tot+=v['over']; print(f"{W}x{H} {ch} {k} {v}")
                await ctx.close()
        print('TOTAL_OVER',tot); await b.close()
asyncio.run(main())
