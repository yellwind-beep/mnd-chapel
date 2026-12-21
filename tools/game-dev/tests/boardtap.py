# 안티오키아 보드판: 칸 사이를 조금 빗나가게 눌러도 갈 수 있는 칸으로 움직이는지 (가로 844x390)
import asyncio
from playwright.async_api import async_playwright
STEP=open('/tmp/gd4.py').read().split('st=await pg.evaluate("""')[1].split('""")')[0].replace("window.__play.win();return 'win'","return 'game'")
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page(viewport={"width":844,"height":390},has_touch=False)
    errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
    await pg.goto("http://localhost:8769/story/index.html?id=antioch&new=1"); await pg.wait_for_timeout(800)
    for i in range(1500):
      st=await pg.evaluate(STEP)
      if st=='game' and await pg.evaluate("()=>!!window.__boardPt"): break
      await pg.wait_for_timeout(200 if st=='walk' else 100)
    await pg.evaluate("()=>window.__mgStart()"); await pg.wait_for_timeout(1500)
    ok=0; tries=0
    for t in range(6):
      bd=await pg.evaluate("()=>{const b=window.__board();return {p:b.st.p,phase:b.phase,anim:b.anim,hint:b.hint}}")
      if bd['phase']!='play' or not bd['hint'] or bd['hint']==bd['p']: await pg.wait_for_timeout(800); continue
      # 현재 칸에서 정답 칸 쪽으로 60% 지점(두 칸 사이 빈 곳) 누르기
      x,y=await pg.evaluate(f"()=>{{const a=window.__boardPt('{bd['p']}'),h=window.__boardPt('{bd['hint']}'),r=document.querySelector('#ovl.show canvas').getBoundingClientRect();const vx=a[0]-h[0],vy=a[1]-h[1];return [h[0]+vx*.45-vy*.4,h[1]+vy*.45+vx*.4*(r.height/r.height)]}}")
      await pg.mouse.click(x,y); await pg.wait_for_timeout(900); tries+=1
      p2=await pg.evaluate("()=>window.__board().st.p")
      print(bd['p'],'->',bd['hint'],'got',p2); ok+= p2==bd['hint']
    await pg.screenshot(path="/tmp/ss/boardtap.png")
    print('moved',ok,'/',tries,'errors',errs)
asyncio.run(main())
