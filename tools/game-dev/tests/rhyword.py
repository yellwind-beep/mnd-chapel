# 찬미가 앨범(?try=rhythm) 결과 화면에 그 장 말씀 카드가 뜨는지, 360x640 등에서 버튼이 화면 안·작은 글자 0인지
import sys, asyncio
from playwright.async_api import async_playwright
CH = (sys.argv[1] if len(sys.argv) > 1 else 'damascus,lystra,antioch,philippi,corinth,ephesus,storm,rome').split(',')
VP = sys.argv[2] if len(sys.argv) > 2 else '360x640'
W, H = map(int, VP.split('x'))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); bad = 0
        for ch in CH:
            pg = await b.new_page(viewport={'width': W, 'height': H}); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(f'http://localhost:8769/story/index.html?id={ch}&try=rhythm&album=1'); await pg.wait_for_timeout(1500)
            await pg.evaluate("()=>{localStorage.setItem('paul-rhythm-opt',JSON.stringify({speed:3,hit:true,off:0}))}")
            try: await pg.wait_for_selector('.rdiff button', timeout=20000, state='attached')
            except Exception: print(ch, 'NO RHYTHM'); bad += 1; await pg.close(); continue
            await pg.evaluate("()=>[...document.querySelectorAll('.rdiff button')][0].click()")
            for _ in range(40):
                await pg.wait_for_timeout(250)
                if await pg.evaluate("()=>!!(window.__rhy&&window.__rhy.playing)"): break
            await pg.wait_for_timeout(1500)
            await pg.evaluate("()=>window.__rhy.end()"); await pg.wait_for_timeout(1500)
            r = await pg.evaluate("""() => { const c = document.querySelector('.result .mgword'); const o = document.querySelector('#ovl .box') || document.querySelector('#ovl');
              const btns = [...document.querySelectorAll('#ovl .row button')].filter(b=>b.offsetParent);
              const small = c ? [...c.querySelectorAll('*')].filter(e => parseFloat(getComputedStyle(e).fontSize) < 13).length : -1;
              return { word: c ? c.innerText.replace(/\\n/g,' / ').slice(0,80) : null, btnBottom: Math.max(0,...btns.map(b=>b.getBoundingClientRect().bottom)), nb: btns.length, small,
                ovfx: document.documentElement.scrollWidth > innerWidth, sc: [...document.querySelectorAll("#ovl, #ovl *")].filter(e=>e.scrollTop>0).map(e=>e.className+":"+e.scrollTop+"/"+e.scrollHeight+"/"+e.clientHeight), gradeTop: (document.querySelector(".rgrade")||{getBoundingClientRect:()=>({top:-1})}).getBoundingClientRect().top }; }""")
            await pg.screenshot(path=f'/tmp/shots/rhw_{ch}_{VP}.png')
            ok = r['word'] and r['small'] == 0 and not errs and not r['ovfx']
            fit = r['btnBottom'] <= H
            bad += not ok
            print(ch, 'OK' if ok else 'FAIL', 'fit' if fit else 'SCROLL', r, errs[:2]); await pg.close()
        await b.close(); print('fail', bad)
asyncio.run(main())
