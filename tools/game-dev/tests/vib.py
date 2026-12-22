import asyncio,sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); out=[]
    for W,H in [(360,640),(390,844)]:
      pg=await b.new_page(viewport={'width':W,'height':H})
      errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
      await pg.add_init_script("window.__vb=[];navigator.vibrate=(x)=>{window.__vb.push(x);return true}")
      await pg.goto('http://localhost:8769/index.html'); await pg.wait_for_timeout(1500)
      await pg.click('button.bgm'); await pg.wait_for_timeout(300)
      await pg.screenshot(path=f'{sys.argv[1]}/vib{W}.png')
      vb=pg.locator('.bgmP button',has_text='진동')
      t0=await vb.text_content(); await vb.click(); t1=await vb.text_content()
      v=await pg.evaluate("localStorage.getItem('paul-vib')")
      box=await vb.bounding_box(); pan=await pg.locator('.bgmP').bounding_box()
      await vb.click(); t2=await vb.text_content(); n=await pg.evaluate("window.__vb.length")
      out.append((W,t0,t1,v,t2,n,box['height'],pan['y']+pan['height']<=H,errs))
    print(out); await b.close()
asyncio.run(main())
