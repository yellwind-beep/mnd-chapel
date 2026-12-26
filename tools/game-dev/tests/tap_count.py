import asyncio,sys,json,collections
from playwright.async_api import async_playwright
STEP=open('/tmp/step_js.js').read()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        for ID in sys.argv[1].split(','):
            pg=await b.new_page(viewport={"width":412,"height":892})
            await pg.route("**/script.google.com/**", lambda r: r.fulfill(body='{}',content_type='application/json'))
            await pg.goto(f"http://localhost:8769/story/index.html?id={ID}&new=1"); await pg.wait_for_timeout(600)
            c=collections.Counter(); chars=collections.Counter()
            for i in range(900):
                info=await pg.evaluate("""()=>{const o=document.querySelector('#ovl.show'); if(o){const t=o.innerText||''; return ['ovl:'+(o.querySelector('.game,canvas.play')?'game':o.querySelector('.tk-say')?'talk':o.querySelector('.vcard,.card')?'card':'other'), t.length]} const d=document.querySelector('#txt,#say,.say,#dlg'); return ['line',(d&&d.innerText||'').length]}""")
                st=await pg.evaluate(STEP); await pg.wait_for_timeout(120)
                c[info[0]]+=1; chars[info[0]]+=info[1]
                done=await pg.evaluate(f"()=>{{try{{const s=JSON.parse(localStorage.getItem('paul-story-{ID}'));return !!(s&&s.done)}}catch(e){{return false}}}}")
                if done or st=='stuck': break
            print(ID, dict(c), {k:v for k,v in chars.items()}, flush=True); await pg.close()
        await b.close()
asyncio.run(main())
