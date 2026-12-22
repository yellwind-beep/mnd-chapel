# 가로 큰 화면 놀이 4종(달리기·다리 놓기·보드판·짐 던지기)을 '사람 같은' 봇으로 끝까지 해 보기.
# 사용: python3 /tmp/lsbot.py [good|novice] [lystra,derbe,antioch,storm]
import asyncio, sys, json
from playwright.async_api import async_playwright
SK=sys.argv[1] if len(sys.argv)>1 else 'good'
EPS=(sys.argv[2] if len(sys.argv)>2 else 'lystra,derbe,antioch,storm').split(',')
KIND={'lystra':'dash','derbe':'carry','antioch':'sneak','storm':'leak'}
# good: 잘하는 사람(작은 흔들림), novice: 처음 하는 사람(큰 흔들림·가끔 실수)
P={'pro':dict(sig=.01,react=0,err=0,lag=0),'good':dict(sig=.035,react=.0,err=.02,lag=.25),'novice':dict(sig=.09,react=.06,err=.12,lag=.7)}[SK]
BOT={
'carry':"""(()=>{let busy=0;setInterval(()=>{const b=window.__bridge&&window.__bridge();if(!b||busy||b.state!=='idle')return;busy=1;
 const g=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
 const ms=Math.max(30,(b.need/64+g()*S.sig)*1000);
 window.dispatchEvent(new KeyboardEvent('keydown',{key:' '}));document.dispatchEvent(new KeyboardEvent('keydown',{key:' '}));
 setTimeout(()=>{document.dispatchEvent(new KeyboardEvent('keyup',{key:' '}));setTimeout(()=>busy=0,300)},ms)},50)})()""",
'dash':"""(()=>{let last={},sp=95,pdx=null,pt=performance.now();const R=(a)=>a*(1+(Math.random()*2-1)*S.sig*4);
 setInterval(()=>{const r=window.__runner&&window.__runner();if(!r||r.over)return;const now=performance.now();
  const o=r.obs.filter(o=>o.dx>-14).sort((a,b)=>a.dx-b.dx)[0];if(!o)return;
  if(pdx!==null&&o.dx<pdx){const v=(pdx-o.dx)/((now-pt)/1000);if(v>40&&v<260)sp=sp*.8+v*.2}pdx=o.dx;pt=now;
  const id=o.how+Math.round((o.dx+now/1000*sp)/30);
  if(Math.random()<S.err*0.02)return; // 가끔 멍하니
  if(o.how==='slide'){ if(o.dx<R(sp*.32)&&o.dx>-12){document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown'}));} return;}
  const at=o.how==='jump'?sp*.30:sp*.34;
  if(o.dx<R(at)&&o.dx>0&&!last[id]&&!r.air){last[id]=1;document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp'}));
   if(o.how==='jump2')setTimeout(()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp'})),R(230));}
 },30)})()""",
'sneak':"""(()=>{setInterval(()=>{const b=window.__board&&window.__board();if(!b||b.anim<1)return;
  if(b.phase!=='play')return;
  if(b.hint===undefined||b.hint===null)return; if(Math.random()<S.err*0.5){/* 엉뚱하게 기다림 */window.__boardMove(b.st.p);return}
  window.__boardMove(b.hint)},Math.round(500+S.lag*600))})()""",
'leak':"""(()=>{const seen=new Set();setInterval(()=>{const L=window.__leak&&window.__leak();if(!L)return;if(L.state==='clear'){setTimeout(()=>window.__leakGo(),800);return}
  if(L.state!=='play')return;
  if(L.leaks.length&&(S.lag===0||Math.random()<.35/(1+S.lag)))window.__leakTap(L.leaks[0][0],L.leaks[0][1]);
  for(const it of L.items){if(it.y>80||it.vy>60)continue;
   if(it.haz){ if(Math.random()<S.err*0.05) window.__leakCut(it.x-14,it.y,it.x+14,it.y); continue;}
   if(S.lag===0){const near=L.items.some(h=>h.haz&&Math.hypot(h.x-it.x,h.y-it.y)<22);if(!near)window.__leakCut(it.x-4,it.y-2,it.x+4,it.y+2);continue}
   if(Math.random()<.5/(1+S.lag*2)){ // 근처 사람·빵을 함께 긋지 않게 짧게
     window.__leakCut(it.x-6,it.y-3,it.x+6,it.y+3);}}
 },120)})()""",
}
async def run(b,ep):
    k=KIND[ep]; pg=await b.new_page(viewport={"width":844,"height":390}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    await pg.goto(f"http://localhost:8769/story/index.html?id={ep}&new=1"); await pg.wait_for_timeout(1500)
    ok=await pg.evaluate(f"""()=>{{let f=null;const w=(y)=>{{if(f||!y||typeof y!=='object')return;if(y.play==='{k}'){{f=y;return}}Object.values(y).forEach(w)}};w(STORY['{ep}'].seq);if(!f)return false;__playStep(f);return true}}""")
    if not ok: print(ep,'no play'); return
    await pg.wait_for_timeout(900)
    await pg.evaluate("()=>{const b=[...document.querySelectorAll('#box button')].find(b=>/시작/.test(b.textContent)); b&&b.click(); window.__mgStart&&window.__mgStart();}")
    await pg.wait_for_timeout(600)
    await pg.evaluate("(S)=>{window.S=S;"+BOT[k].replace('S.','window.S.')+"}",P)
    t=0; shots=0
    while t<240:
        await pg.wait_for_timeout(1000); t+=1
        if t in (8,30): await pg.screenshot(path=f'/tmp/ss/lsbot_{ep}_{SK}_{t}.png')
        if await pg.evaluate("()=>!!document.querySelector('#ovl .result, .result')"): break
    res=await pg.evaluate("()=>{const r=document.querySelector('.result');return r?r.innerText.replace(/\\n/g,' '):'NO RESULT '+((document.querySelector('.hud')||{}).innerText||'')}")
    miss=await pg.evaluate("()=>window.__lastMiss")
    extra=await pg.evaluate("()=>{try{return JSON.stringify(window.__board?window.__board().st:'')}catch(e){return ''}}") if k=='sneak' else ''
    print(json.dumps(dict(ep=ep,kind=k,skill=SK,sec=t,miss=miss,res=res[:80],errs=errs[:3]),ensure_ascii=False)); await pg.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        await asyncio.gather(*[run(b,ep) for ep in EPS])
        await b.close()
asyncio.run(main())
