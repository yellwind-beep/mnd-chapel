"""모든 미니게임 설명(desc)·제목이 360×640에서 몇 줄인지 센다. 설명 3줄 넘으면 표시.
사용: python3 /tmp/mgdesc.py [폭x높이]"""
import asyncio, sys, json
from playwright.async_api import async_playwright
VW, VH = (sys.argv[1] if len(sys.argv) > 1 else '360x640').split('x')
JS = r"""()=>{
 const out=[]; const ovl=document.getElementById('ovl'); const box=document.getElementById('box')||ovl.querySelector('.box')||ovl;
 ovl.classList.add('show'); const keep=box.innerHTML;
 const walk=(o,path,ch)=>{ if(!o||typeof o!=='object') return; if(Array.isArray(o)){o.forEach((x,i)=>walk(x,path,ch));return;}
   if(o.play&&o.desc){ box.innerHTML=''; const g=document.createElement('div'); g.className='game'; box.appendChild(g);
     const h=document.createElement('h2'); h.textContent=o.title||''; const p=document.createElement('p'); p.className='mut'; p.textContent=o.desc;
     box.appendChild(h); box.appendChild(p);
     const n=(e)=>{const r=document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map(x=>Math.round(x.top))).size;};
     out.push([ch,o.play,o.title||'',n(h),n(p),o.desc.slice(0,30)]); }
   for(const k in o) if(k!=='play') walk(o[k],path,ch); };
 for(const id in STORY) walk(STORY[id],'',id);
 box.innerHTML=keep; ovl.classList.remove('show'); return out; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page(viewport={"width": int(VW), "height": int(VH)})
        await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
        await pg.goto("http://localhost:8769/story/index.html?id=antioch&new=1"); await pg.wait_for_timeout(1500)
        res = await pg.evaluate(JS); bad = 0
        for ch, play, t, th, dl, d in res:
            flag = ' <-- 3줄 넘음' if dl > 3 else ''
            bad += dl > 3
            print(f'{ch:9} {play:7} 제목{th}줄 설명{dl}줄 {t} | {d}{flag}')
        print('DESC_OVER3', bad, 'of', len(res))
        await b.close()
asyncio.run(main())
