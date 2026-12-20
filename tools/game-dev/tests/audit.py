# 360x640 화면 품질 측정: 작은 글자, 작은 버튼, 넘침, 잘린 글
import asyncio,sys,json,collections
from playwright.async_api import async_playwright
STEP=open('/tmp/gd4.py').read().split('st=await pg.evaluate("""')[1].split('""")')[0]
AUD=r"""()=>{const R=[];const W=innerWidth,H=innerHeight;
const vis=e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);if(e.closest('details:not([open])')&&!e.closest('summary'))return false;return r.width>0&&r.height>0&&cs.visibility!='hidden'&&+cs.opacity>0.05&&r.bottom>0&&r.top<H&&r.right>0&&r.left<W};
const key=e=>(e.id?'#'+e.id:'')+(e.className&&typeof e.className=='string'?'.'+e.className.trim().split(/\s+/).join('.'):'')+'<'+e.tagName.toLowerCase();
for(const e of document.querySelectorAll('body *')){ if(!vis(e))continue; const own=[...e.childNodes].filter(n=>n.nodeType==3&&n.textContent.trim()).map(n=>n.textContent.trim()).join(' ');
 const cs=getComputedStyle(e); const fs=parseFloat(cs.fontSize);
 if(own&&fs>0&&fs<13) R.push(['small',key(e),fs,own.slice(0,24)]);
 if(own&&(cs.overflow=='hidden'||cs.textOverflow=='ellipsis')&&(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+3)) R.push(['clip',key(e),fs,own.slice(0,24)]);
 const tap=e.tagName=='BUTTON'||e.tagName=='A'||e.getAttribute('onclick')||e.getAttribute('role')=='button';
 if(tap&&!e.disabled){const r=e.getBoundingClientRect(); const a=getComputedStyle(e,'::after'); let ew=r.width,eh=r.height; if(a.content!='none'&&a.position=='absolute'){eh-=2*Math.min(0,parseFloat(a.top)||0); ew-=2*Math.min(0,parseFloat(a.left)||0)} if(eh<36||ew<36) R.push(['tap',key(e),Math.round(ew)+'x'+Math.round(eh),(e.innerText||e.getAttribute('aria-label')||'').trim().slice(0,16)]);}
 const r=e.getBoundingClientRect(); if(r.right>W+1&&cs.position!='fixed'&&own) R.push(['overx',key(e),Math.round(r.right),own.slice(0,16)]);}
for(const e of document.querySelectorAll('button,a,[role=button],[onclick]')){ if(!vis(e))continue; const nm=(e.innerText||'').trim()||e.getAttribute('aria-label')||e.getAttribute('title')||[...e.querySelectorAll('img')].map(i=>i.alt).join('').trim(); if(!nm) R.push(['noname',key(e),'',e.outerHTML.slice(0,40)]);}
const tx=document.getElementById('txt'); if(tx&&vis(tx)&&tx.textContent.trim()){const lh=parseFloat(getComputedStyle(tx).lineHeight)||27; const n=Math.round(tx.scrollHeight/lh); const rr=document.createRange(); rr.selectNodeContents(tx); const ln=new Set([...rr.getClientRects()].map(r=>Math.round(r.top))).size; if(ln>3) R.push(['lines','#txt',ln,tx.textContent.trim().slice(0,40)]);}
if(document.documentElement.scrollWidth>W+1) R.push(['hscroll','doc',document.documentElement.scrollWidth,'']);
return R}"""
async def run(b,ID,agg,w,h):
    pg=await b.new_page(viewport={"width":w,"height":h})
    await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    url="http://localhost:8769/index.html" if ID=='home' else f"http://localhost:8769/story/index.html?id={ID}&new=1"
    await pg.goto(url); await pg.wait_for_timeout(900)
    n=1 if ID=='home' else 1500
    for i in range(n):
        if i%3==0 or ID=='home':
            for it in await pg.evaluate(AUD): agg[(it[0],it[1] if it[0]!='lines' else it[3])].append((ID,it[2],it[3]))
        if ID=='home': break
        st=await pg.evaluate('"""+STEP+"""') if False else await pg.evaluate(STEP)
        done=await pg.evaluate(f"()=>{{try{{const s=JSON.parse(localStorage.getItem('paul-story-{ID}'));return !!(s&&s.done)}}catch(e){{return false}}}}")
        if done or st=='stuck': break
        await pg.wait_for_timeout(250 if st=='walk' else 120)
    await pg.close()
async def main():
    ids=sys.argv[1].split(','); w,h=(int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '360x640').split('x'))
    agg=collections.defaultdict(list)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        for ID in ids: await run(b,ID,agg,w,h)
        await b.close()
    cnt=collections.Counter(k[0] for k in agg)
    print('KINDS',dict(cnt))
    for k,v in sorted(agg.items()): print(k[0],k[1][:60] if k[0]!='lines' else k[1],'|',v[0][1],'|',v[0][2],'| seen',len(v),'in',sorted(set(x[0] for x in v))[:4])
asyncio.run(main())
