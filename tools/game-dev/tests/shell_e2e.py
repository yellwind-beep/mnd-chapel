import asyncio,sys
from playwright.async_api import async_playwright
URL=sys.argv[1]; ONLY=int(sys.argv[2]) if len(sys.argv)>2 else 99
async def drive_story(fr, pg):
    for i in range(1200):
        ovl=await fr.evaluate("()=>document.getElementById('ovl').classList.contains('show')")
        if ovl:
            t=await fr.evaluate("()=>document.getElementById('box').innerText.slice(0,40)")
            if await fr.evaluate("()=>!!document.querySelector('#box canvas.play')"):
                await fr.evaluate("()=>window.__play.win()"); await pg.wait_for_timeout(450)
            else: await pg.wait_for_timeout(420)
            await fr.evaluate("()=>{let b=[...document.querySelectorAll('#box .btn')].filter(x=>!x.disabled); if(!b.length) b=[...document.querySelectorAll('#box button')].filter(x=>!x.disabled&&x.offsetParent); if(b.length) b[b.length-1].click()}"); await pg.wait_for_timeout(200)
            if '다 걸었어요' in t: return True
            continue
        tw=await fr.evaluate("()=>{const T=window.__story.town; if(!T) return 0; if(T.busy) return -1; for(const [k,m] of Object.entries(T.maps)){const p=m.people.concat(m.things).find(p=>!p.done&&p.need!==false); if(p){T.cur=k; window.__story.ttalk(p); return 1}} for(const [k,m] of Object.entries(T.maps)){const d=m.doors.find(d=>d.exit); if(d){window.__story.tgo(d.x,d.y,k); return 2}} return 3}")
        if tw in (1,2,3): await pg.wait_for_timeout(400); continue
        wk=await fr.evaluate("()=>{const w=window.__story.walk; if(!w) return 0; if(w.busy) return -1; const p=w.people.find(p=>!p.done); if(p){window.__story.talk(p);return 1} window.__story.exit(); return 2}")
        if wk==1 or wk==2: await pg.wait_for_timeout(400); continue
        if tw==-1: wk=-1
        n=0 if wk not in (0,-1) else await fr.evaluate("()=>document.querySelectorAll('#chs .ch').length")
        if n:
            await pg.wait_for_timeout(420); await fr.evaluate(f"()=>document.querySelectorAll('#chs .ch')[{i}%{n}].click()"); await pg.wait_for_timeout(100); continue
        await fr.evaluate("()=>{window.__story.advance();}"); await pg.wait_for_timeout(30)
        await fr.evaluate("()=>{window.__story.advance();}"); await pg.wait_for_timeout(150)
    return False
async def click_opt(pg, idx=0):
    for k in range(80):
        bs=await pg.query_selector_all('#tdOpt button')
        if bs: await pg.wait_for_timeout(150); await bs[min(idx,len(bs)-1)].click(); await pg.wait_for_timeout(150); return True
        await pg.wait_for_timeout(150)
    return False
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":390,"height":844})
        errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='/tmp/sh_home.png', full_page=True)
        await pg.click('#mainBtns .btn'); await pg.wait_for_timeout(500)
        await pg.screenshot(path='/tmp/sh_make.png')
        await pg.fill('#tdOpt input','요셉'); await pg.click('#tdOpt >> text=길을 나서기'); await pg.wait_for_timeout(300)
        CH=await pg.evaluate("()=>window.__journey.CH.map(c=>[c.ep,c.kind])")
        for i,(ep,kind) in enumerate(CH):
            if i>=ONLY: break
            for k in range(120):
                if await pg.evaluate("()=>document.getElementById('travel').classList.contains('on')"): break
                txt=await pg.evaluate("()=>[...document.querySelectorAll('#tdOpt button')].map(b=>b.innerText)")
                if await pg.evaluate("()=>!!document.querySelector('#tdOpt textarea')"): await pg.evaluate("()=>{const t=document.querySelector('#tdOpt textarea'); if(t) t.value='시험으로 적은 한 줄'}")
                if await pg.is_visible('#bpClose'): await pg.click('#bpClose'); await pg.wait_for_timeout(300); continue
                if txt:
                    if any('걷기' in t for t in txt):
                        if i in (0,1): await pg.screenshot(path=f'/tmp/sh_today{i}.png')
                        await pg.click('#tdOpt button >> nth=0')
                    else: await pg.click('#tdOpt button >> nth=0')
                await pg.wait_for_timeout(250)
            await pg.wait_for_timeout(500)
            if i in (0,7,14): await pg.wait_for_timeout(4000); await pg.screenshot(path=f'/tmp/sh_travel{i}.png')
            await pg.click('#trGo'); await pg.wait_for_timeout(1500)
            if kind=='story':
                fr=pg.frame_locator('#frame'); f=[x for x in pg.frames if 'story/index.html' in x.url][0]
                ok=await drive_story(f, pg)
            else:
                await pg.evaluate(f"()=>{{window.postMessage({{paul:'clear',ep:'{ep}'}},'*');window.postMessage({{paul:'next',ep:'{ep}'}},'*')}}"); ok='skip'
            await pg.wait_for_timeout(800)
            for kk in range(300):
                await pg.wait_for_timeout(300)
                if await pg.evaluate("()=>!!document.querySelector('#tdOpt textarea')"):
                    await pg.evaluate("()=>{const t=document.querySelector('#tdOpt textarea'); if(t) t.value='시험으로 적은 한 줄'}"); await pg.evaluate("()=>document.querySelector('#tdOpt .btn:not(.ghost)').click()"); continue
                txt=await pg.evaluate("()=>[...document.querySelectorAll('#tdOpt button')].map(b=>b.innerText)")
                if not txt: continue
                nx=[n for n,t in enumerate(txt) if '다음 길' in t or '여정을 마치며' in t]
                if nx:
                    if i in (0,10): await pg.screenshot(path=f'/tmp/sh_after{i}.png')
                    await pg.evaluate("(n)=>document.querySelectorAll('#tdOpt button')[n].click()", nx[0]); break
                n=(i+kk)%len(txt)
                if '처음 화면' in txt[n]: n=0
                await pg.evaluate("(n)=>document.querySelectorAll('#tdOpt button')[n].click()", n)
            await pg.wait_for_timeout(600)
            print(i,ep,kind,ok,errs[-1:] if errs else '')
        await pg.wait_for_timeout(500); await pg.screenshot(path='/tmp/sh_end.png', full_page=True)
        print('errors',errs); await b.close()
N=15
asyncio.run(main())
