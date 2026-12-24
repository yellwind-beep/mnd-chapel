# 미니게임 모음(?try=) 놀이 끝 카드에 말씀 카드가 뜨는지, 360x640에서 잘림·작은 글자 확인
import sys, asyncio
from playwright.async_api import async_playwright
CH = (sys.argv[1] if len(sys.argv) > 1 else 'lystra:dash,derbe:carry,antioch:sneak,storm:leak,miletus:lamps,athens:sort').split(',')
VP = sys.argv[2] if len(sys.argv) > 2 else '360x640'
W, H = map(int, VP.split('x'))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); bad = 0
        for it in CH:
            ch, kind = it.split(':')
            pg = await b.new_page(viewport={'width': W, 'height': H}); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(f'http://localhost:8769/story/index.html?id={ch}&try={kind}'); await pg.wait_for_timeout(2500)
            for _ in range(20):
                st = await pg.evaluate("""()=>{ if (document.querySelector('.mgword')) return 'word'; const o=document.querySelector('#ovl.show'); if(!o) return 'none'; const bs=[...o.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.disabled); const c=bs.find(b=>b.innerText.trim()==='계속'); if(c){c.click();return 'cont'} if(o.querySelector('.game')&&window.__play&&window.__play.win){window.__play.win();return 'win'} return 'wait' }""")
                if st == 'word': break
                await pg.wait_for_timeout(500)
            await pg.wait_for_timeout(500)
            r = await pg.evaluate("""() => { const c = document.querySelector('.mgword'); if (!c) return null; const box = c.closest('.box') || c.parentElement; const R = c.getBoundingClientRect(); const btns=[...box.querySelectorAll('button')].map(b=>b.getBoundingClientRect().bottom);
              const small = [...c.querySelectorAll('*')].filter(e => parseFloat(getComputedStyle(e).fontSize) < 13).length;
              return { t: c.innerText.replace(/\\n/g,' / ').slice(0,90), bottom: Math.max(R.bottom, ...btns), sh: box.scrollHeight, ch: box.clientHeight, small }; }""")
            await pg.screenshot(path=f'/tmp/shots/mgw_{ch}_{VP}.png')
            ok = r and r['bottom'] <= H and r['small'] == 0 and not errs
            bad += not ok
            print(ch, kind, 'OK' if ok else 'FAIL', r, errs[:2]); await pg.close()
        await b.close(); print('fail', bad)
asyncio.run(main())
