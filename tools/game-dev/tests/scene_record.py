import asyncio,sys,json,os
from playwright.async_api import async_playwright
STEP=open('/tmp/step_js.js').read()
async def run(b,ID,out):
    pg=await b.new_page(viewport={"width":412,"height":892},device_scale_factor=2)
    await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    await pg.goto(f"http://localhost:8769/story/index.html?id={ID}&new=1"); await pg.wait_for_timeout(700)
    last=None; n=0
    for i in range(900):
        st=await pg.evaluate(STEP); await pg.wait_for_timeout(170)
        info=await pg.evaluate("""()=>{const c=window.__story.cur; if(!c) return null; return {bg:c.bg,place:c.place,cast:(c.cast||[]).map(a=>({id:a.id,x:Math.round(a.x),pose:a.pose||'',dir:a.dir||1,ai:window.__story.aiOf(a.id),tx:a.tx}))}}""")
        ov=await pg.evaluate("()=>!!document.querySelector('#ovl.show')")
        if info and not ov:
            sig=json.dumps([info['bg'],[(a['id'],a['x'],a['pose']) for a in info['cast']]])
            if sig!=last and info['cast']:
                await pg.wait_for_timeout(1300)
                info=await pg.evaluate("""()=>{const c=window.__story.cur; return {bg:c.bg,place:c.place,cast:(c.cast||[]).map(a=>({id:a.id,x:Math.round(a.x),pose:a.pose||'',dir:a.dir||1,ai:window.__story.aiOf(a.id)}))}}""")
                sig2=json.dumps([info['bg'],[(a['id'],a['x'],a['pose']) for a in info['cast']]])
                if sig2!=last:
                    fn=f'/tmp/scn/{ID}_{n:03d}.png'; el=await pg.query_selector('#scene'); await el.screenshot(path=fn)
                    txt=await pg.evaluate("()=>{const d=document.querySelector('#txt,#say,.say,#dlg');return d?d.innerText.slice(0,80):''}")
                    out.append({'ep':ID,'n':n,'step':i,'file':fn,**info,'txt':txt}); n+=1; last=sig2
        done=await pg.evaluate(f"()=>{{try{{const s=JSON.parse(localStorage.getItem('paul-story-{ID}'));return !!(s&&s.done)}}catch(e){{return false}}}}")
        if done or st=='stuck': break
    await pg.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        out=[]
        for ID in sys.argv[1].split(','): await run(b,ID,out)
        json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False)
        print(len(out))
        await b.close()
asyncio.run(main())
