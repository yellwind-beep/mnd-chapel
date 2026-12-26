# 짧게 보기(기본)에서 장 끝 '금 배지' 판정과 첫 화면 배지(tierOf·goldMiss)가 같은 기준인지
# 장마다: 줄인 목표만큼만 채운 기록 → 짧게 보기면 금(2)·남은 것 0, 전체 대사면 은(1)·남은 것 있음
import asyncio, json, sys
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8769/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        bad = 0
        for mode in ['1', '0', None]:
            pg = await b.new_page(viewport={'width': 360, 'height': 640})
            await pg.goto(URL); await pg.wait_for_timeout(800)
            res = await pg.evaluate("""(mode) => { localStorage.clear(); if (mode) localStorage.setItem('paul-short', mode);
              const P = { done: {}, cur: 15, acts: {}, ans: {}, fu: {} }; const out = {};
              for (const ep in STORY) { P.done[ep] = 1; const ch = {}; for (const x of STORY[ep].seq) { if (!x || typeof x !== 'object') continue;
                if (x.day) { const a = x.day.acts, n = x.day.need; ch[x.day.key || 'hearts'] = a > 1 ? Math.max(1, Math.min(n - 1, a - 1)) : n; } if (x.talk && x.talk.key) ch[x.talk.key] = 1; }
                localStorage.setItem('paul-story-' + ep, JSON.stringify({ ch })); }
              localStorage.setItem('paul-journey-v2', JSON.stringify(P));
              return 1; }""", mode)
            await pg.reload(); await pg.wait_for_timeout(1200)
            res = await pg.evaluate("() => { const o = {}; document.querySelectorAll('.stp').forEach((d, i) => { o[i] = [d.classList.contains('g') ? 2 : d.classList.contains('s') ? 1 : 0, 0]; }); return o; }")
            await pg.evaluate("() => document.querySelector('.stg').parentElement.click()"); await pg.wait_for_timeout(800)
            miss = await pg.evaluate("() => (document.getElementById('badges').innerText.match(/금까지/g) || []).length")
            print('mode', mode, 'badge-screen 금까지', miss)
            if (mode == '0') != (miss > 0): bad += 1; print('BAD miss', mode, miss)
            want = 1 if mode == '0' else 2
            for ep, (t, m) in res.items():
                ok = t == want
                if not ok: bad += 1; print('BAD', mode, ep, t, m)
            print('mode', mode, 'tiers', sorted(set(v[0] for v in res.values())))
            await pg.close()
        await b.close(); print('TOTAL_BAD', bad)
asyncio.run(main())
