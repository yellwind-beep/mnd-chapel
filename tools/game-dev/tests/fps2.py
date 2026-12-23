# 느린 휴대폰(CPU 4배 느리게)에서 미니게임 프레임 측정
# 사용: python3 /tmp/fps2.py [play,...] [rate=4]
import asyncio, sys, json
from playwright.async_api import async_playwright
BASE = "http://localhost:8769/story/index.html"
WANT = sys.argv[1].split(',') if len(sys.argv) > 1 and sys.argv[1] else None
RATE = float(sys.argv[2]) if len(sys.argv) > 2 else 4
MEAS = """()=>new Promise(res=>{const d=[];let lt=performance.now(),t0=lt;function f(){const t=performance.now();d.push(t-lt);lt=t;if(t-t0<6000)requestAnimationFrame(f);else{d.shift();d.sort((a,b)=>a-b);const n=d.length;res({fps:+(n/6).toFixed(1),p95:+d[Math.floor(n*.95)].toFixed(1),worst:+d[n-1].toFixed(1),jank:+(100*d.filter(x=>x>50).length/n).toFixed(1)})}}requestAnimationFrame(f)})"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page(viewport={"width": 390, "height": 844})
        await pg.goto(BASE + "?id=damascus"); await pg.wait_for_timeout(1500)
        items = await pg.evaluate("""()=>{const out=[];const seen={};for(const ep in STORY){const cnt={};(STORY[ep].seq||[]).forEach(x=>{if(!x||!x.play)return;const k=cnt[x.play]=(cnt[x.play]===undefined?0:cnt[x.play]+1);const key=x.play==='sort'||x.play==='rhythm'?x.play:x.play+':'+ep;if(seen[key])return;seen[key]=1;out.push([ep,x.play,k])})}return out}""")
        await pg.close()
        res = []
        for ep, play, k in items:
            if WANT and play not in WANT: continue
            pg = await b.new_page(viewport={"width": 390, "height": 844}, has_touch=False)
            await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
            errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(f"{BASE}?id={ep}&try={play}&k={k}&embed=1"); await pg.wait_for_timeout(2500)
            cdp = await pg.context.new_cdp_session(pg)
            await cdp.send("Emulation.setCPUThrottlingRate", {"rate": RATE})
            if play == 'rhythm':
                await pg.evaluate("()=>{const b=[...document.querySelectorAll('#box button')].find(b=>/보통/.test(b.textContent)); b&&b.click()}")
            for _ in range(3):
                await pg.mouse.click(195, 500); await pg.wait_for_timeout(700)
            await pg.wait_for_timeout(3500)
            # 놀이 중 가끔 누르기
            tap = asyncio.ensure_future(taps(pg))
            r = await pg.evaluate(MEAS)
            tap.cancel()
            r.update(ep=ep, play=play, err=len(errs)); res.append(r); print(json.dumps(r, ensure_ascii=False), flush=True)
            await pg.close()
        await b.close()
async def taps(pg):
    try:
        while True:
            await pg.mouse.click(200, 560); await asyncio.sleep(0.6)
    except Exception: pass
asyncio.run(main())
