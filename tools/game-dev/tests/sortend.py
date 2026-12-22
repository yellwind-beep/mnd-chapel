import asyncio,sys
# 로마 말씀 잇기(결승선) 끝 장면: 정답을 차례로 눌러 끝낸 뒤 360·390 스크린샷 3장씩 + 남은 효과 글자 위치
from playwright.async_api import async_playwright
OUT=sys.argv[1] if len(sys.argv)>1 else "/tmp/ss"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for vw,vh in [(360,640),(390,844)]:
      pg=await b.new_page(viewport={"width":vw,"height":vh})
      await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
      await pg.goto("http://localhost:8769/story/index.html?id=rome&try=sort"); await pg.wait_for_timeout(1500)
      for w in ["나는","훌륭히 싸웠고","달릴 길을","다 달렸으며","믿음을","지켰습니다."]:
        await pg.evaluate("""(w)=>{const t=[...document.querySelectorAll('#ovl.show .tiles button')].find(b=>b.textContent.trim()===w); t&&t.click()}""", w); await pg.wait_for_timeout(500)
      for i,ms in enumerate([400,800,1000]):
        await pg.wait_for_timeout(ms); await pg.screenshot(path=f"{OUT}/race_{vw}_{i}.png")
      print(await pg.evaluate("()=>[...document.querySelectorAll('.pop')].map(e=>{const r=e.getBoundingClientRect();return [e.textContent,e.className,Math.round(r.left),Math.round(r.right),Math.round(r.top),getComputedStyle(e).fontSize]})"))
      await pg.close()
    await b.close()
asyncio.run(main())
