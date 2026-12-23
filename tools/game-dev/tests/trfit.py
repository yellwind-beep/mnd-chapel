# 모든 장의 이동 화면 글(제목·구절·출처)을 넣어 '도착하기' 버튼이 화면 안에 다 들어오는지 (보조 D, 작은 화면)
import asyncio,sys,re,json
from playwright.async_api import async_playwright
SRC=open('/home/claude/journey/shell.js').read()
LEGS=[(m.group(1),m.group(2),m.group(3),m.group(4),m.group(5)) for m in re.finditer(r"ep: '(\w+)'.*?leg: \['([^']*)', '([^']*)', '([^']*)', '([^']*)'\]",SRC)]
SIZES=sys.argv[1].split(',') if len(sys.argv)>1 else ['360x640','375x667','390x844']
W2='하준의 고민 · 괴롭혔던 친구를 다시 마주쳤다. 나 같은 사람도 달라질 수 있을까?'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--no-sandbox"])
        for s in SIZES:
            W,H=map(int,s.split('x'))
            pg=await b.new_page(viewport={"width":W,"height":H})
            await pg.goto('http://localhost:8769/index.html'); await pg.wait_for_timeout(1500)
            bad=[]; worst=0
            for ep,k,t,v,c in LEGS:
                r=await pg.evaluate("([k,t,v,c,w])=>{document.querySelectorAll('.scr').forEach(x=>x.classList.remove('on'));const T=document.getElementById('travel');T.classList.add('on');T.scrollTop=0;const $=i=>document.getElementById(i);$('trK').textContent=k;$('trT').textContent=t;$('trV').textContent=v;$('trC').textContent=c;$('trW').textContent=w;$('trGo').textContent='도착하기';return Math.round($('trGo').getBoundingClientRect().bottom)}",[k,t,v,c,W2])
                worst=max(worst,r)
                if r>H: bad.append((ep,r))
            print(s,'legs',len(LEGS),'worst',worst,'cut',bad)
            await pg.close()
        await b.close()
asyncio.run(main())
