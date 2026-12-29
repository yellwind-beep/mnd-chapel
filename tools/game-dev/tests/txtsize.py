# 놀이 그림(캔버스) 속 글자의 실제 화면 크기를 잰다.
# 글자 하나마다: 글꼴 크기(px) × 그리는 배율(변환 행렬) × (캔버스가 화면에 보이는 폭 ÷ 캔버스 픽셀 폭) = 화면 CSS px.
# 기준(기본 12.5px)보다 작은 글자를 놀이별로 보여 준다.
# 쓰는 법: python3 /tmp/txtsize.py [놀이 …] [--w 360 --h 640 --min 12.5 --wait 6]
#   놀이를 안 주면 모든 놀이. 예) python3 /tmp/txtsize.py stitch quake --w 360 --h 640
import asyncio, sys, re
from playwright.async_api import async_playwright
GAMES = {'altar': 'athens', 'books': 'ephesus', 'door': 'return', 'letters': 'rome', 'lights': 'antioch', 'runner': 'caesarea', 'sound': 'storm',
         'split2': 'split', 'stack': 'miletus', 'stitch': 'corinth', 'basket': 'damascus', 'revisit': 'derbe', 'doubt': 'jerusalem', 'oxen': 'lystra',
         'quake': 'philippi', 'dash': 'lystra', 'carry': 'philippi', 'sneak': 'antioch', 'leak': 'storm', 'lamps': 'miletus'}
args = sys.argv[1:]
def opt(k, d):
    if k in args: i = args.index(k); v = args[i + 1]; del args[i:i + 2]; return type(d)(v)
    return d
W, H, MIN, WAIT = opt('--w', 360), opt('--h', 640), opt('--min', 12.5), opt('--wait', 6)
PICK = [a for a in args if a in GAMES] or list(GAMES)
JS = r"""
(() => { const rec = window.__txt = {}; const P = CanvasRenderingContext2D.prototype;
  for (const fn of ['fillText', 'strokeText']) { const o = P[fn]; P[fn] = function (t, x, y, mw) { try {
    const m = /(\d+(?:\.\d+)?)px/.exec(this.font || ''); if (m && String(t).trim()) { const f = +m[1], T = this.getTransform(), sc = Math.hypot(T.a, T.b);
      const c = this.canvas, cw = c.clientWidth || (c.getBoundingClientRect && c.getBoundingClientRect().width) || c.width, k = c.width ? cw / c.width : 1;
      let px = f * sc * k; if (mw && this.measureText) { const w = this.measureText(t).width; if (w > mw) px *= mw / w; }
      const key = String(t).slice(0, 24); if (!(key in rec) || rec[key] > px) rec[key] = Math.round(px * 10) / 10; } } catch (e) {} return o.apply(this, arguments); }; } })();
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        tot = 0
        for g in PICK:
            pg = await b.new_page(viewport={"width": W, "height": H}, has_touch=True, is_mobile=True, device_scale_factor=2)
            await pg.add_init_script(JS)
            try:
                await pg.goto(f"http://localhost:8769/story/index.html?id={GAMES[g]}&try={g}"); await pg.wait_for_timeout(2200)
                await pg.touchscreen.tap(W // 2, int(H * .62)); await pg.wait_for_timeout(1200)
                for t in ['시작하기', '찾으러 가기', '달려가기']:
                    el = pg.get_by_text(t, exact=True).first
                    try:
                        if await el.is_visible(): await el.click(timeout=800); break
                    except Exception: pass
                await pg.wait_for_timeout(WAIT * 1000)
                rec = await pg.evaluate("() => window.__txt || {}")
            except Exception as e:
                print(f"{g}: 열지 못함 {str(e)[:60]}"); await pg.close(); continue
            small = sorted([(v, k) for k, v in rec.items() if v < MIN])
            tot += len(small)
            print(f"{g}: 글자 {len(rec)}개, {MIN}px 미만 {len(small)}개" + ("" if not small else " — " + ", ".join(f"'{k}' {v}px" for v, k in small[:8])))
            await pg.close()
        print(f"합계 {MIN}px 미만 {tot}개 ({W}×{H})"); await b.close()
asyncio.run(main())
