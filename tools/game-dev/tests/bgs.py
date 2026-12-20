import asyncio, json, subprocess
from playwright.async_api import async_playwright
sc=json.loads(subprocess.check_output(['node','-e',"""
global.window={};eval(require('fs').readFileSync('/home/claude/journey/story/chapters.js','utf8').replace(/^const STORY/m,'global.STORY').replace(/^const CAST/m,'global.CAST').replace(/^const CTX/m,'global.CTX'));
const seen={},out=[]; const walk=(ep,y)=>{ if(Array.isArray(y)) return y.forEach(z=>walk(ep,z)); if(!(y&&typeof y==='object')) return; if(y.bg&&y.cast&&!y.play&&!seen[y.bg]){ seen[y.bg]=1; out.push([ep,y]); } Object.values(y).forEach(z=>walk(ep,z)); };
for(const ep in STORY) walk(ep,STORY[ep].seq); console.log(JSON.stringify(out))"""]))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        for ep,st in sc:
            pg=await b.new_page(viewport={"width":390,"height":844})
            await pg.goto(f"http://localhost:8769/story/index.html?id={ep}&new=1"); await pg.wait_for_timeout(1200)
            await pg.evaluate("(s)=>{document.getElementById('ovl').classList.remove('show'); window.__scene(s)}", st); await pg.wait_for_timeout(3500)
            el=await pg.query_selector('canvas'); await el.screenshot(path=f"/tmp/bg_{st['bg']}.png"); print(st['bg'], ep, [c[0] for c in st['cast']]); await pg.close()
        await b.close()
asyncio.run(main())
