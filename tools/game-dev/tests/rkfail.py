# 순위표가 인터넷이 약할 때 어떻게 보이나: 서버가 끊김(abort)·응답 없음(hang)·오류(okfalse)일 때
# 몇 초 뒤에도 '불러오는 중…'/'올리는 중…'에 멈춰 있거나, 다시 해 볼 단추가 없으면 BAD.
# 사용: python3 /tmp/rkfail.py [대기초=16]
import asyncio, sys, json
from playwright.async_api import async_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 16
async def one(b,mode):
    pg=await b.new_page(viewport={"width":360,"height":640},has_touch=True); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    async def h(route):
        if mode=='abort': await route.abort()
        elif mode=='hang': await asyncio.sleep(120); 
        else: await route.fulfill(status=200,content_type='application/json',body='{"ok":false,"err":"x"}')
    await pg.route("**/script.google.com/**", h)
    await pg.goto("http://localhost:8769/story/index.html?id=derbe&new=1"); await pg.wait_for_timeout(1200)
    await pg.evaluate("()=>{const d=document.createElement('div');d.id='rkt';d.style.cssText='position:fixed;inset:0;overflow:auto;background:#123;z-index:99999;padding:10px';document.body.appendChild(d);d.appendChild(__mkRank('carry',()=>0,()=>d).box(42,1,520))}")
    await pg.wait_for_timeout(W*1000)
    st=lambda: pg.evaluate("()=>{const R=document.querySelector('#rkt .rank');const g=R.querySelector('.rk-form .btn');return {list:R.querySelector('.rk-list').textContent.slice(0,60),btns:[...R.querySelectorAll('button')].map(b=>b.textContent+(b.disabled?'(막힘)':''))}}")
    v=await st()
    await pg.evaluate("()=>document.querySelector('#rkt .rk-form .btn').click()"); await pg.wait_for_timeout(W*1000)
    p=await st(); await pg.screenshot(path=f'/tmp/ss/rkfail_{mode}.png')
    bad=[]
    if '중…' in v['list']: bad.append('view멈춤')
    if not any('다시' in x and '막힘' not in x for x in v['btns']): bad.append('view다시없음')
    if '중…' in p['list']: bad.append('post멈춤')
    if not any('다시' in x and '막힘' not in x for x in p['btns']): bad.append('post다시없음')
    print(json.dumps(dict(mode=mode,view=v,post=p,bad=bad,errs=errs[:2]),ensure_ascii=False)); await pg.close(); return len(bad)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--no-sandbox"])
        n=await asyncio.gather(*[one(b,m) for m in ['abort','hang','okfalse']])
        print('TOTAL_BAD',sum(n)); await b.close()
asyncio.run(main())
