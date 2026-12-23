# 말씀 잇기(바퀴) 작은 화면 점검: 넘침(스크롤)·설명 잘림·조각 글자 크기·겹침
import asyncio,sys
from playwright.async_api import async_playwright
IDS=(sys.argv[1] if len(sys.argv)>1 else 'antioch,return,split,athens,miletus,rome').split(',')
VPS=[(360,640),(390,844)]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        for w,h in VPS:
          for ID in IDS:
            pg=await b.new_page(viewport={"width":w,"height":h})
            await pg.goto(f"http://localhost:8769/story/index.html?id={ID}&try=sort"); await pg.wait_for_timeout(2200)
            await pg.mouse.click(w//2,h//2); await pg.wait_for_timeout(1200)
            r=await pg.evaluate("""()=>{const box=document.querySelector('#box.wsort'); if(!box) return null;
              const d=box.querySelector('p.mut'); const T=[...box.querySelectorAll('.wheel .tile')];
              const R=T.map(t=>t.getBoundingClientRect()); let ov=0; for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],c=R[j]; if(a.left<c.right&&c.left<a.right&&a.top<c.bottom&&c.top<a.bottom) ov++;}
              const fs=Math.min(...T.map(t=>parseFloat(getComputedStyle(t).fontSize)));
              const small=[...box.querySelectorAll('p,small,span,b,h2,div')].filter(e=>e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<13).map(e=>e.textContent.slice(0,20));
              return {over:box.scrollHeight-box.clientHeight, descClip:d.scrollHeight-d.clientHeight, desc:d.textContent, tileMin:fs, overlap:ov, small}}""")
            print(f"{w}x{h}",ID,r); await pg.screenshot(path=f"/tmp/ss/sort_{ID}_{w}.png"); await pg.close()
        await b.close()
asyncio.run(main())
