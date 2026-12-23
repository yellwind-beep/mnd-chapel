# 놀이 끝 순위표(rankBox) 측정: 가짜 순위 응답(긴 이름 10명·새 1등)으로 놀이를 봇(pro)으로 끝까지 한 뒤
# 순위표가 360×640·390×844 에서 넘치거나 잘리거나 13px 미만 글자·36px 미만 버튼이 있는지 센다.
# 사용: python3 /tmp/rkshot.py [derbe,storm] [360x640,390x844]
import asyncio, sys, json, re
from playwright.async_api import async_playwright
sys.argv=[sys.argv[0],'pro']+sys.argv[1:]
src=open('/tmp/lsbot.py').read().split('async def run')[0]
exec(src)
EPS=(sys.argv[2] if len(sys.argv)>2 else 'derbe,storm').split(',')
VPS=[tuple(map(int,v.split('x'))) for v in (sys.argv[3] if len(sys.argv)>3 else '360x640,390x844').split(',')]
FAKE=lambda post: dict(ok=True,month='2026-12',reset='1월 1일',newTop=('name' in post),mine=1 if 'name' in post else 0,
  top=[dict(n=['임마누엘레안드로','다윗','바오로사도의친구','미카엘','요셉','베드로','안드레아','토마스','야고보','요한'][i],
            c=['국방부 성당','육군훈련소 연무대성당','해군 진해 성당','공군 성당','','계룡대 성당','성당','논산 성당','성당','국군수도병원성당'][i],
            s=40+i*3.3,p=900-i*50,f=i%3,me=(i==0 and 'name' in post)) for i in range(10)])
async def run2(b,ep,vw,vh):
    k=KIND[ep]; pg=await b.new_page(viewport={"width":vw,"height":vh},device_scale_factor=1,has_touch=True); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    async def fake(route):
        try: post=json.loads(route.request.post_data or '{}')
        except Exception: post={}
        await route.fulfill(status=200,content_type='application/json',body=json.dumps(FAKE(post),ensure_ascii=False))
    await pg.route("**/script.google.com/**", fake)
    await pg.goto(f"http://localhost:8769/story/index.html?id={ep}&new=1"); await pg.wait_for_timeout(1500)
    ok=await pg.evaluate(f"""()=>{{let f=null;const w=(y)=>{{if(f||!y||typeof y!=='object')return;if(y.play==='{k}'){{f=y;return}}Object.values(y).forEach(w)}};w(STORY['{ep}'].seq);if(!f)return false;__playStep(f);return true}}""")
    if not ok: print(ep,'no play'); return
    await pg.wait_for_timeout(900)
    await pg.evaluate("()=>{const b=[...document.querySelectorAll('#box button')].find(b=>/시작/.test(b.textContent)); b&&b.click(); window.__mgStart&&window.__mgStart();}")
    await pg.wait_for_timeout(600)
    await pg.evaluate("(S)=>{window.S=S;"+BOT[k].replace('S.','window.S.')+"}",P)
    t=0
    while t<200:
        await pg.wait_for_timeout(1000); t+=1
        if await pg.evaluate("()=>!!document.querySelector('.rank .rk-row')"): break
    if t>=200: print(json.dumps(dict(ep=ep,vp=f'{vw}x{vh}',err='no rank')));await pg.close();return
    await pg.wait_for_timeout(500)
    tag=f'{ep}_{vw}'
    async def measure(stage):
        await pg.evaluate("()=>document.querySelector('.rank').scrollIntoView({block:'start'})"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'/tmp/ss/rk_{tag}_{stage}.png')
        return await pg.evaluate("""()=>{const R=document.querySelector('.rank'),rb=R.getBoundingClientRect(),o={small:[],tap:[],over:[],clip:[]};
          o.hscroll=document.documentElement.scrollWidth>innerWidth+1; o.rankW=[Math.round(rb.left),Math.round(rb.right),innerWidth];
          R.querySelectorAll('*').forEach(e=>{const cs=getComputedStyle(e),r=e.getBoundingClientRect();if(!r.width||cs.visibility=='hidden')return;
            const own=[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim());
            if(own&&parseFloat(cs.fontSize)<13)o.small.push(e.className+':'+cs.fontSize+':'+e.textContent.slice(0,12));
            if((e.tagName=='BUTTON'||e.tagName=='INPUT')&&(r.height<36||r.width<36))o.tap.push(e.tagName+':'+Math.round(r.width)+'x'+Math.round(r.height));
            if(r.right>rb.right+1||r.left<rb.left-1)o.over.push(e.className+':'+e.textContent.slice(0,12));
            if(own&&e.scrollWidth>e.clientWidth+1&&cs.textOverflow!='ellipsis'&&cs.overflow!='visible')o.clip.push(e.className+':'+e.textContent.slice(0,12));
            if(own&&cs.textOverflow=='ellipsis'&&e.scrollWidth>e.clientWidth+1)o.clip.push('…'+e.className+':'+e.textContent.slice(0,14));});
          const cv=document.createElement('canvas').getContext('2d');R.querySelectorAll('input').forEach(i=>{const cs=getComputedStyle(i);cv.font=cs.fontSize+' '+cs.fontFamily;const w=cv.measureText(i.placeholder||'').width,avail=i.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);if(w>avail+1)o.clip.push('placeholder:'+i.placeholder);if(parseFloat(cs.fontSize)<16)o.small.push('input<16px(아이폰 확대):'+cs.fontSize)});
          return o}""")
    a=await measure('view')
    await pg.evaluate("()=>{const g=document.querySelector('.rk-form .btn');g&&g.click()}"); await pg.wait_for_timeout(800)
    bb=await measure('posted')
    print(json.dumps(dict(ep=ep,vp=f'{vw}x{vh}',sec=t,view=a,posted=bb,errs=errs[:3]),ensure_ascii=False)); await pg.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--no-sandbox"])
        await asyncio.gather(*[run2(b,ep,vw,vh) for ep in EPS for (vw,vh) in VPS])
        await b.close()
asyncio.run(main())
