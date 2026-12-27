import asyncio,sys
from playwright.async_api import async_playwright
ACC=1.0; LV=int(sys.argv[1])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":390,"height":844}); await pg.add_init_script("localStorage.setItem(\"chapel\",\"mnd\");localStorage.setItem(\"church-data-v2-mnd\",JSON.stringify({chapel:\"mnd\",chapels:[{id:\"mnd\",name:\"국방부 직원 성당\"}]}))"); await pg.route("**/script.google.com/**", lambda r: r.fulfill(body='{"ok":true,"top":[],"reset":"1월 1일","month":"2026-12","mine":2,"overall":{"mine":3,"s":180,"total":9}}',content_type="application/json")); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto("http://localhost:8769/story/index.html?id=lystra&try=dash"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('#box button')].find(b=>/시작/.test(b.textContent)); b&&b.click();}")
        await pg.evaluate("(l)=>{window.__dashLv(l);window.__mgStart()}", LV); await pg.wait_for_timeout(300)
        await pg.evaluate("""(acc)=>{ let done2={}; setInterval(()=>{ const R=window.__runner&&window.__runner(); if(!R||R.over) return; const o=R.obs[0]; if(!o) return; const key=Math.round(o.dx/8);
          if(Math.random()>acc) return;
          const ev=(k)=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k}));
          if(o.how==='slide' && o.dx<30 && o.dx>-10) ev('ArrowDown');
          else if(o.how==='jump' && o.dx<16 && o.dx>4 && !R.air) ev('ArrowUp');
          else if(o.how==='jump2' && o.dx<22 && o.dx>6){ if(!R.air) ev('ArrowUp'); else if(R.py<80 && !done2[o.dx|0]) { ev('ArrowUp'); } }
        },40); }""", ACC)
        shots=0
        for i in range(90):
            await pg.wait_for_timeout(1000)
            if i in (6,14,22): await pg.screenshot(path=f'/tmp/run_{shots}.png'); shots+=1
            t=await pg.evaluate("()=>document.getElementById('box') && document.getElementById('ovl').classList.contains('show') ? document.getElementById('box').innerText.slice(0,80) : ''")
            if await pg.evaluate('()=>window.__lastMiss!=null'): break
        await pg.wait_for_timeout(2500); await pg.screenshot(path=f"/tmp/rank_{LV}.png",full_page=True); print('after', await pg.evaluate("()=>[document.getElementById('box').className, document.getElementById('ovl').className, document.getElementById('box').innerText.slice(-60).replace(/\\n/g,' '), window.PaulMusic&&PaulMusic.now]"))
        print('miss', await pg.evaluate("()=>window.__lastMiss"), 'time', i, t.replace('\n',' ')[:80], errs); await b.close()
asyncio.run(main())
