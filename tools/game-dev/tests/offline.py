# 보조 관점 E: 이야기 도중 인터넷이 끊겨도 장을 끝까지 갈 수 있나.
# 사용: python3 /tmp/offline.py damascus,athens [끊는 걸음=40]
import asyncio,sys
from playwright.async_api import async_playwright
STEP = """()=>{const o=document.querySelector('#ovl.show'); if(o){ const bs=[...o.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.disabled); const c=bs.find(b=>b.innerText.trim()==='계속'); if(c){c.click();return 'cont'} if(o.querySelector('.game')&&window.__play&&window.__play.win){window.__play.win();return 'win'} if(bs.length){bs[bs.length-1].click(); return 'ovl:'+bs[bs.length-1].innerText.slice(0,8)} return 'ovlw'}
  const T=window.__story.town; if(T){ if(T.busy){const c=[...document.querySelectorAll('#chs button')].filter(b=>b.offsetParent); if(c.length){c[0].click();return 'tch'} window.__story.advance(); return 'tb'} if(T.path||T.me.moving) return 'walk'; const btn=[...document.querySelectorAll('#chs .btn')].pop(); if(btn&&!btn.disabled){btn.click(); return 'guide'} return 'stuck' }
  const ch=[...document.querySelectorAll('#chs button')].filter(b=>b.offsetParent); if(ch.length){ch[0].click(); return 'ch'} window.__story.advance(); return 'adv'}"""
BROKEN = """()=>[...document.querySelectorAll('img')].filter(i=>i.offsetParent&&i.complete&&i.naturalWidth===0&&i.getAttribute('src')&&i.style.visibility!=='hidden'&&!i.src.startsWith('data:')).map(i=>i.getAttribute('src'))"""
async def run(b,ID,K):
    ctx=await b.new_context(viewport={"width":360,"height":640})
    pg=await ctx.new_page(); errs=[]; fails=set(); broken=set(); texts=set()
    pg.on("pageerror",lambda e:errs.append(str(e)[:120]))
    pg.on("requestfailed",lambda r:fails.add(r.url.split('/')[-1][:40]))
    await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    await pg.goto(f"http://localhost:8769/story/index.html?id={ID}&new=1"); await pg.wait_for_timeout(int(__import__("os").environ.get("WAIT","700")))
    res='TIMEOUT'
    for i in range(1500):
        if i==K: await ctx.set_offline(True)
        st=await pg.evaluate(STEP)
        if i>=K:
            for s in await pg.evaluate(BROKEN): broken.add(s)
            t=await pg.evaluate("()=>{const o=document.querySelector('#ovl.show');return o?o.innerText:''}")
            for kw in ['불러오지','인터넷','연결']:
                if kw in t: texts.add(t[:60].replace('\n',' '))
        if i in (K+15,K+35,K+60): await pg.screenshot(path=f'/tmp/off_{ID}_{i}.png')
        done=await pg.evaluate(f"()=>{{try{{const s=JSON.parse(localStorage.getItem('paul-story-{ID}'));return !!(s&&s.done)}}catch(e){{return false}}}}")
        if done: res=f'DONE@{i}'; break
        if st=='stuck': res='STUCK'; break
        await pg.wait_for_timeout(250 if st=='walk' else 120)
    shot=f"/tmp/off_{ID}.png"; await pg.screenshot(path=shot)
    print(sorted(fails)); print(ID,res,'errs',errs[:3],'broken',sorted(broken)[:6],'failN',len(fails),'msgs',list(texts)[:3])
    await ctx.close()
async def main():
    K=int(sys.argv[2]) if len(sys.argv)>2 else 40
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        for ID in sys.argv[1].split(','): await run(b,ID,K)
        await b.close()
asyncio.run(main())
