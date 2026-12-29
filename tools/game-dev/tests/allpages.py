import asyncio, sys
from playwright.async_api import async_playwright
IDS=['damascus','jerusalem','split','philippi','athens','corinth','ephesus','miletus','caesarea','storm','rome']
async def main():
    async with async_playwright() as p:
        for eng in ['chromium','webkit']:
            try: b=await (p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]) if eng=='chromium' else p.webkit.launch())
            except Exception as e:
                print(eng, '건너뜀(설치 안 됨):', str(e).splitlines()[0][:80]); continue
            ctx=await b.new_context(viewport={"width":390,"height":844}); bad=[]
            urls=['index.html']+[f'story/index.html?id={i}&new=1' for i in IDS]+[f'story/index.html?id={i}&try=rhythm' for i in ['damascus','philippi','storm']]+[f'ch{n}/index.html' for n in range(1,5)]
            for u in urls:
                pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("console", lambda m: errs.append('console:'+m.text) if m.type=='error' else None)
                try:
                    await pg.goto("http://localhost:8769/"+u); await pg.wait_for_timeout(1800); await pg.mouse.click(195,400); await pg.wait_for_timeout(500)
                except Exception as e:
                    if eng=='webkit' and 'crash' in str(e).lower(): errs.append('webkit 쪽 멈춤(점검 환경 문제일 수 있음)')
                    else: raise
                if errs: bad.append((u,errs[:2]))
                await pg.close()
            print(eng, 'pages', len(urls), 'errors', bad); await b.close()
asyncio.run(main())
