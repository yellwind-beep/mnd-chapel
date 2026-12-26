# 안드로이드 '뒤로' 버튼 측정: 게임 안 화면·장 중에 뒤로를 누르면 게임 밖으로 튕기거나, 숨은 틀에서 지난 장이 다시 열리는지
import asyncio, sys
from playwright.async_api import async_playwright
U = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8769/index.html"
BASE = U.rsplit('/', 1)[0]
async def state0(pg):
    return await pg.evaluate("""()=>{const on=[...document.querySelectorAll('.scr.on')].map(s=>s.id).join(',');const f=document.getElementById('frame');if(!f)return {url:location.href,on:'',frame:'',fu:''};let fu='';try{fu=f.contentWindow.location.href}catch(e){fu='x'}
      return {url:location.href,on,frame:f.style.display,fu:fu.replace(/^.*\\/(story|game|preview)/,'$1').slice(0,60)}}""")
async def back(pg):
    try: await pg.evaluate("()=>{setTimeout(()=>history.back(),0)}")
    except Exception: pass
async def state2(pg):
    for _ in range(3):
        try: return await state0(pg)
        except Exception: await pg.wait_for_timeout(500)
    return {'url':pg.url,'on':'','frame':'','fu':''}
async def startch(pg):
    if await pg.evaluate("()=>!!(window.__journey&&window.__journey.play)"):
        await pg.evaluate("()=>__journey.play(1)")
    else:
        await pg.evaluate("()=>__travel(1)")
        for _ in range(60):
            if await pg.evaluate("()=>!document.getElementById('trGo').disabled"): break
            await pg.wait_for_timeout(500)
        await pg.click('#trGo')
async def main():
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
        async def fresh(seed=True):
            pg = await b.new_page(viewport={"width": 360, "height": 640})
            await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
            await pg.goto("about:blank#outside")
            await pg.goto(U); await pg.wait_for_timeout(1200)
            if seed:
                await pg.evaluate("""()=>{localStorage.setItem('paul-journey-v2',JSON.stringify({done:{damascus:1},cur:1,acts:{},ans:{},fu:{},started:1}));}""")
                await pg.reload(); await pg.wait_for_timeout(1200)
            return pg
        # 1. 첫 화면 → 다른 화면(배지·앨범·도감·말씀 수첩) → 뒤로
        for fn in ['__journey.badges', '__travel']:
            pg = await fresh()
            ok = await pg.evaluate(f"()=>typeof window.{fn}==='function'")
            if not ok: print('skip', fn); await pg.close(); continue
            await pg.evaluate(f"()=>window.{fn}(1)"); await pg.wait_for_timeout(500)
            s0 = await state2(pg)
            await back(pg); await pg.wait_for_timeout(700)
            s1 = await state2(pg)
            good = s1['url'].startswith(BASE) and 'home' in s1['on']
            print('screen', fn, s0['on'], '→ back →', s1['url'][-30:], s1['on'], 'OK' if good else 'BAD'); bad += (not good)
            await pg.close()
        # 2. 장을 하는 중 → 뒤로 : 게임 밖으로 나가지 않고 첫 화면, 진행은 남아야
        pg = await fresh()
        await startch(pg); await pg.wait_for_timeout(3500)
        s0 = await state2(pg)
        await back(pg); await pg.wait_for_timeout(1200)
        s1 = await state2(pg)
        good = s1['url'].startswith(BASE) and s1['frame'] != 'block' and 'home' in s1['on']
        print('chapter', s0['frame'], s0['fu'], '→ back →', s1['url'][-30:], s1['on'], s1['frame'], s1['fu'], 'OK' if good else 'BAD'); bad += (not good)
        await pg.close()
        # 3. 장을 끝내고(첫 화면으로 돌아옴) → 뒤로 : 숨은 틀에서 지난 장이 다시 열리면 안 됨
        pg = await fresh()
        await startch(pg); await pg.wait_for_timeout(3000)
        await pg.evaluate("()=>window.postMessage({paul:'home',ep:'jerusalem'},'*')"); await pg.wait_for_timeout(800)
        s0 = await state2(pg)
        await back(pg); await pg.wait_for_timeout(1500)
        s1 = await state2(pg)
        good = s1['frame'] != 'block' and 'story' not in s1['fu']  # 첫 화면에서 뒤로 = 게임 밖으로 나가는 것은 정상
        print('after', s0['on'], s0['fu'], '→ back →', s1['url'][-30:], s1['on'], s1['frame'], s1['fu'], 'OK' if good else 'BAD'); bad += (not good)
        await pg.close()
        # 4. 기록 옮기기 상자 → 뒤로 : 상자만 닫히고 첫 화면에 남음
        pg = await fresh()
        opened = await pg.evaluate("()=>{const b=[...document.querySelectorAll('button,a')].find(x=>/기록 옮기기/.test(x.textContent));if(!b)return false;b.click();return true}")
        await pg.wait_for_timeout(500)
        if opened:
            await back(pg); await pg.wait_for_timeout(800); s1 = await state2(pg)
            n = await pg.evaluate("()=>document.querySelectorAll('body > .bpop[role=dialog]:not([id])').length") if s1['url'].startswith(BASE) else -1
            good = s1['url'].startswith(BASE) and 'home' in s1['on'] and n == 0
            print('backup → back →', s1['url'][-20:], s1['on'], 'dialogs', n, 'OK' if good else 'BAD'); bad += (not good)
            await back(pg); await pg.wait_for_timeout(800); print('backup 2nd back →', pg.url[-20:])
        else: print('skip backup')
        await pg.close()
        # 5. 장을 끝낸 뒤 다른 화면 → 뒤로 → 첫 화면 → 뒤로 = 밖 (한 번에 나가야, 두 번 눌러야 하면 BAD)
        pg = await fresh()
        await pg.evaluate("()=>__journey.badges()"); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>__journey.home()"); await pg.wait_for_timeout(500)
        await back(pg); await pg.wait_for_timeout(900)
        good = pg.url.startswith('about:blank')
        print('home-after-screen → back →', pg.url[-20:], 'OK' if good else 'BAD'); bad += (not good)
        await pg.close()
        await b.close()
    print('TOTAL_BAD', bad)
asyncio.run(main())
