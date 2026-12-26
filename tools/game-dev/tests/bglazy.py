# 이야기 화면이 처음에 받는 보통 배경(bg/*.png): 이 장에 나오는 배경은 모두 받고(빠짐 0), 안 나오는 배경은 안 받는지(낭비 KB)
import asyncio, json, subprocess, sys, re
from playwright.async_api import async_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8769/'
SRC = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/journey'
need = json.loads(subprocess.check_output(['node', '-e', r'''
const fs=require('fs');const STORY=new Function(fs.readFileSync(process.argv[1]+'/story/chapters.js','utf8')+';return STORY;')();
const N=new Set(['upper','rome','beach','storm','harbor','theatre','workshop','agora','prison','city','road','room','jail2']);const o={};
for(const id in STORY){const s=new Set(['road','city']),seen=new Set();const w=(v,k)=>{if(typeof v==='string'){if(N.has(v))s.add(v);return;}if(!v||typeof v!=='object'||seen.has(v))return;seen.add(v);for(const kk in v)w(v[kk],kk);};w(STORY[id]);o[id]=[...s];}
console.log(JSON.stringify(o));''', SRC]))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        miss_t = waste_t = 0
        for ep, nd in need.items():
            pg = await b.new_page(viewport={"width": 360, "height": 640}); got = {}
            async def onr(r):
                m = re.search(r'/bg/([a-z0-9]+)\.png', r.url)
                if m:
                    try: got[m.group(1)] = len(await r.body())
                    except Exception: pass
            pg.on("response", lambda r: asyncio.ensure_future(onr(r)))
            await pg.goto(BASE + 'story/index.html?id=' + ep + '&new=1'); await pg.wait_for_timeout(3500)
            plain = {k: v for k, v in got.items() if not k.endswith('_hd')}
            miss = [k for k in nd if k not in plain]; waste = sum(v for k, v in plain.items() if k not in nd) // 1024
            miss_t += len(miss); waste_t += waste
            print(ep, 'bg', sum(plain.values()) // 1024, 'KB', 'miss', miss, 'wasteKB', waste)
            await pg.close()
        print('TOTAL_MISS', miss_t, 'TOTAL_WASTE_KB', waste_t)
        await b.close()
asyncio.run(main())
