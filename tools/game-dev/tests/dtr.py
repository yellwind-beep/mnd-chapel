import asyncio, sys
from playwright.async_api import async_playwright
EP=sys.argv[1]; picks=[x for x in sys.argv[2].split(",") if x]; cardmode=sys.argv[3]  # best|worst
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":390,"height":844}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto(f"http://localhost:8769/story/index.html?id={EP}&new=1"); await pg.evaluate("()=>{ for (const [e,k] of [['jerusalem','h_disc'],['lystra','h_tim'],['derbe','h_gaius'],['split','h_mark'],['philippi','h_lydia'],['corinth','h_crispus'],['storm','h_sailor2']]) localStorage.setItem('paul-story-'+e, JSON.stringify({v:1,ch:{[k]:1}})); }")
        await pg.wait_for_timeout(1200)
        shots=0
        for it in range(700):
            st=await pg.evaluate("""()=>{const o=document.getElementById('ovl'); const box=document.getElementById('box');
              if(o.classList.contains('show')){ if(box.classList.contains('recall')) return {k:'recall'}; if(box.classList.contains('day')){ return {k:'day', sp:[...box.querySelectorAll('.day-sp:not(:disabled)')].map(b=>b.querySelector('b').textContent), btn:!!box.querySelector('.btn')}; }
                if(box.classList.contains('talk')){ const cards=[...box.querySelectorAll('.tk-card')]; const nx=box.querySelector('.tk-hand .btn'); return {k:'talk', n:cards.length, nx:!!nx, say:box.querySelector('.tk-say').textContent.slice(0,30)}; }
                if(box.querySelector('.result')) return {k:'result'}; if(box.classList.contains('game')) return {k:'game'}; return {k:'ovl', t:box.innerText.slice(0,40)}; }
              if(document.querySelectorAll('#chs .ch').length) return {k:'choice'}; return {k:'text'}; }""")
            if st['k']=='recall':
                await pg.wait_for_timeout(3500); await pg.screenshot(path='/tmp/recall.png'); await pg.evaluate("()=>document.querySelector('#box .btn').click()"); await pg.wait_for_timeout(500); continue
            if st['k']=='day' and not st['sp']:
                await pg.evaluate("()=>document.querySelector('#box .btn').click()")
            elif st['k']=='day' and st['sp']:
                if shots<1: await pg.screenshot(path='/tmp/ly_day.png'); shots+=1
                want=next((x for x in st['sp'] if any(pk in x for pk in picks)), st['sp'][0])
                print('visit',want)
                await pg.evaluate("(w)=>[...document.querySelectorAll('.day-sp')].find(b=>b.querySelector('b').textContent===w).click()", want)
            elif st['k']=='talk':
                if st['nx']: await pg.evaluate("()=>document.querySelector('.tk-hand .btn').click()")
                else:
                    if shots<2: await pg.screenshot(path='/tmp/ly_talk.png'); shots+=1
                    # choose card by points: read from STORY config via data? approximate: use __story to get points not exposed; pick by reply mapping
                    await pg.evaluate("""(mode)=>{ const cards=[...document.querySelectorAll('.tk-card')]; window.__pick=cards; cards.sort((a,b)=>(+b.dataset.p)-(+a.dataset.p)); (mode==='best'?cards[0]:cards[cards.length-1]).click(); }""", cardmode)
                    await pg.wait_for_timeout(300)
                    if shots<3: await pg.screenshot(path='/tmp/ly_talk2.png'); shots+=1
            elif st['k']=='game':
                await pg.evaluate("()=>window.__play.win()"); await pg.wait_for_timeout(1500)
            elif st['k'] in ('result','ovl'):
                await pg.evaluate("()=>{const b=[...document.querySelectorAll('#box button')].pop(); b&&b.click();}")
            elif st['k']=='choice':
                await pg.evaluate("()=>document.querySelector('#chs .ch').click()")
            else:
                await pg.mouse.click(195,700)
            await pg.wait_for_timeout(120)
            done=await pg.evaluate("()=>{try{return JSON.parse(localStorage.getItem('paul-story-'+'"+EP+"')||'{}')}catch(e){return {}}}")
            if done.get('done'): print(EP,cardmode,'DONE', done.get('ch')); break
        print(EP,'errs',errs); await b.close()
import json
asyncio.run(main())
