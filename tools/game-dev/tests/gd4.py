import asyncio,sys
from playwright.async_api import async_playwright
async def run(b,ID):
    pg=await b.new_page(viewport={"width":390,"height":844})
    errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    await pg.goto(f"http://localhost:8769/story/index.html?id={ID}&new=1"); await pg.wait_for_timeout(700)
    g=0; last=''; same=0
    for i in range(1500):
        st=await pg.evaluate("""()=>{const o=document.querySelector('#ovl.show'); if(o){ const bs=[...o.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.disabled); const c=bs.find(b=>b.innerText.trim()==='계속'); if(c){c.click();return 'cont'} if(o.querySelector('.game')&&window.__play&&window.__play.win){window.__play.win();return 'win'} if(bs.length){bs[bs.length-1].click(); return 'ovl:'+bs[bs.length-1].innerText.slice(0,8)} return 'ovlw'}
          const T=window.__story.town; if(T){ if(T.busy){const c=[...document.querySelectorAll('#chs button')].filter(b=>b.offsetParent); if(c.length){c[0].click();return 'tch'} window.__story.advance(); return 'tb'} if(T.path||T.me.moving) return 'walk'; const btn=[...document.querySelectorAll('#chs .btn')].pop(); if(btn&&!btn.disabled){btn.click(); return 'guide'} return 'stuck' }
          const ch=[...document.querySelectorAll('#chs button')].filter(b=>b.offsetParent); if(ch.length){ch[0].click(); return 'ch'} window.__story.advance(); return 'adv'}""")
        if st=='guide': g+=1
        done=await pg.evaluate(f"()=>{{try{{const s=JSON.parse(localStorage.getItem('paul-story-{ID}'));return !!(s&&s.done)}}catch(e){{return false}}}}")
        if done: print(ID,'DONE',i,await pg.evaluate('()=>window.__plays||[]'),errs[:2]); break
        if st=='stuck': print(ID,'STUCK'); break
        await pg.wait_for_timeout(250 if st=='walk' else 120)
    else: print(ID,'TIMEOUT',st,g)
    await pg.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        for ID in sys.argv[1].split(','): await run(b,ID)
        await b.close()
asyncio.run(main())
