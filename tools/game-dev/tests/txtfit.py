# 모든 대사를 실제 대사 칸(#txt)에 넣어 한 쪽이 3줄을 넘는지 센다. 사용: python3 /tmp/txtfit.py 300x533,360x640
import asyncio,sys
from playwright.async_api import async_playwright
JS=r"""async()=>{const src=await (await fetch("story.js")).text(); const a=src.indexOf("function pagesOf"); const fsrc=src.slice(a, src.indexOf("\n}\n",a)+2); const pagesOf=new Function("txt","let pgMeas;"+fsrc+";return pagesOf")(document.getElementById("txt"));const out=[];const seen=new Set();
const walk=(o,ch)=>{ if(Array.isArray(o)){ if(o.length==2&&typeof o[0]=='string'&&typeof o[1]=='string'&&o[1].length>=20&&(o[0]=='n'||o[0]=='me'||CAST[o[0]]||/^[a-z0-9_]+$/.test(o[0]))){ if(!seen.has(o[1])){seen.add(o[1]);out.push([ch,o[0],o[1]])} return;} o.forEach(x=>walk(x,ch)); } else if(o&&typeof o=='object'){ for(const k in o) if(k!='words') walk(o[k],ch);} };
for(const id in STORY) walk(STORY[id].seq,id);
const tx=document.getElementById('txt'); const bad=[]; let pages=0;
const lines=()=>{const r=document.createRange(); r.selectNodeContents(tx); return new Set([...r.getClientRects()].map(q=>Math.round(q.top))).size};
for(const [ch,sp,t] of out){ tx.className = sp=='n'?'narr':''; const ps=pagesOf(t); for(const p of ps){ pages++; tx.textContent=p; const n=lines(); if(n>3) bad.push([ch,n,p.slice(0,40)]);} }
return {n:out.length,pages,bad}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        tot=0
        for vp in sys.argv[1].split(','):
            w,h=map(int,vp.split('x'))
            pg=await b.new_page(viewport={"width":w,"height":h})
            await pg.goto("http://localhost:8769/story/index.html?id=ephesus&new=1"); await pg.wait_for_timeout(2500)
            r=await pg.evaluate(JS)
            print(vp,'lines',r['n'],'pages',r['pages'],'BAD',len(r['bad']))
            for x in r['bad'][:30]: print('  ',x)
            tot+=len(r['bad']); await pg.close()
        print('TOTAL_BAD',tot); await b.close()
asyncio.run(main())
