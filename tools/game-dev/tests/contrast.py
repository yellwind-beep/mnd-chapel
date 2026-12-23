# 글자 대비 측정: 보이는 글자마다 글자색과 뒤 배경색(겹친 반투명 배경을 합성)의 대비비를 계산, 4.5 미만(큰 글자 3 미만)을 센다.
# 배경이 그림(캔버스·background-image)인 글자는 '판단 불가'로 따로 센다.
# 사용: python3 /tmp/contrast.py [home,damascus,mini] [360x640]
import asyncio, sys, json
from playwright.async_api import async_playwright
PG=(sys.argv[1] if len(sys.argv)>1 else 'home,damascus,mini').split(',')
W,H=map(int,(sys.argv[2] if len(sys.argv)>2 else '360x640').split('x'))
JS=r"""()=>{const P=s=>{const m=s.match(/[\d.]+/g);if(!m)return[0,0,0,0];return[+m[0],+m[1],+m[2],m[3]===undefined?1:+m[3]]};
const L=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
const mix=(top,bot)=>{const a=top[3];return[top[0]*a+bot[0]*(1-a),top[1]*a+bot[1]*(1-a),top[2]*a+bot[2]*(1-a),1]};
const out={bad:[],unk:0,n:0};
document.querySelectorAll('body *').forEach(e=>{const own=[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim());if(!own)return;
 const r=e.getBoundingClientRect();if(r.width<1||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return;const cs=getComputedStyle(e);
 if(cs.visibility=='hidden'||+cs.opacity<.2)return;let op=1;for(let a=e;a;a=a.parentElement)op*=+getComputedStyle(a).opacity;if(op<.3)return;
 const layers=[];let img=false;for(let a=e;a;a=a.parentElement){const s=getComputedStyle(a);if(s.backgroundImage!='none'&&!/gradient/.test(s.backgroundImage)){img=true;break}
  let bg=P(s.backgroundColor);if(/gradient/.test(s.backgroundImage)){const m=s.backgroundImage.match(/rgba?\([^)]*\)/);if(m)bg=P(m[0])}
  if(bg[3]>0)layers.push(bg);if(bg[3]>=1)break}
 out.n++;if(img){out.unk++;return}
 let b=[8,21,32,1];for(let i=layers.length-1;i>=0;i--)b=mix(layers[i],b);
 let fg=P(cs.color);fg=mix(fg,b);const l1=L(fg),l2=L(b),cr=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);
 const fs=parseFloat(cs.fontSize),big=fs>=24||(fs>=18.66&&+cs.fontWeight>=700);
 if(cr<(big?3:4.5))out.bad.push(`${cr.toFixed(2)} ${fs}px ${e.tagName}.${e.className} "${e.textContent.trim().slice(0,16)}"`)});return out}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--no-sandbox"])
        for name in PG:
            pg=await b.new_page(viewport={"width":W,"height":H})
            await pg.route("**/fonts.googleapis.com/**", lambda r: r.abort())
            url={'home':'index.html','mini':'index.html?mini=1'}.get(name,f'story/index.html?id={name}&new=1')
            await pg.goto('http://localhost:8769/'+url); await pg.wait_for_timeout(2500)
            if name not in('home','mini'):
                for _ in range(3):
                    await pg.mouse.click(W//2,H*0.8); await pg.wait_for_timeout(900)
            o=await pg.evaluate(JS); print(name,'글자',o['n'],'대비부족',len(o['bad']),'그림배경',o['unk']); [print('  ',x) for x in o['bad'][:12]]
            await pg.close()
        await b.close()
asyncio.run(main())
