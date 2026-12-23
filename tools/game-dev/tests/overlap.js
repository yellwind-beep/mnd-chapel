()=>{
 const vw=innerWidth, vh=innerHeight, out=[];
 const vis=e=>{const s=getComputedStyle(e); if(s.visibility==='hidden'||s.display==='none'||+s.opacity<0.05) return false; const r=e.getBoundingClientRect(); return r.width>2&&r.height>2;};
 const name=e=>{let s=e.tagName.toLowerCase(); if(e.id) s+='#'+e.id; if(e.className&&typeof e.className==='string') s+='.'+e.className.trim().split(/\s+/).slice(0,2).join('.'); return s;};
 const path=e=>{const a=[]; for(let x=e;x&&x!==document.body&&a.length<4;x=x.parentElement) a.unshift(name(x)); return a.join('>');};
 const modals=[...document.querySelectorAll('#ovl.show,.bpop,.ws-modal,[role=dialog]')].filter(vis); const scope=modals.length?modals[modals.length-1]:document.body;
 const els=[...scope.querySelectorAll('button,a,input,textarea,select,[role=button],h1,h2,h3,p,small,b,label,.btn,.tile,canvas,img,li,span,div')].filter(e=>{
   if(!vis(e)) return false;
   const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>0);
   return own||/^(BUTTON|A|INPUT|TEXTAREA|SELECT|CANVAS|IMG)$/.test(e.tagName)||e.getAttribute('role')==='button';
 });
 for(const e of els){
   const r=e.getBoundingClientRect();
   // 화면 밖으로 잘림 (가로)
   if(r.right>vw+1.5||r.left<-1.5){ let clip=false; for(let p=e.parentElement;p;p=p.parentElement){const s=getComputedStyle(p); if(/(auto|scroll|hidden)/.test(s.overflowX)&&p!==document.documentElement&&p!==document.body){clip=true;break}} if(!clip) out.push(['offx',path(e),(e.innerText||e.alt||'').slice(0,30),Math.round(r.left),Math.round(r.right)]); }
   // 글자가 상자에서 넘침
   if(e.scrollWidth>e.clientWidth+2&&e.clientWidth>0&&getComputedStyle(e).overflowX==='hidden'&&getComputedStyle(e).textOverflow!=='ellipsis') out.push(['clipx',path(e),(e.innerText||'').slice(0,30)]);
   if(e.scrollHeight>e.clientHeight+3&&e.clientHeight>0&&/(hidden|clip)/.test(getComputedStyle(e).overflowY)&&(e.innerText||'').trim()&&!/max-height/.test(e.getAttribute('style')||'')) out.push(['clipy',path(e),(e.innerText||'').slice(0,30),e.scrollHeight,e.clientHeight]);
   // 가려짐: 안쪽 점들을 찍어 맨 위 요소 확인
   if(r.bottom<0||r.top>vh) continue;
   const pts=[[.5,.5],[.15,.5],[.85,.5],[.5,.2],[.5,.8]]; let bad=0, by=null;
   for(const [fx,fy] of pts){ const x=r.left+r.width*fx, y=r.top+r.height*fy; if(x<0||y<0||x>=vw||y>=vh) continue; const h=document.elementFromPoint(x,y); if(!h) continue; if(h===e||e.contains(h)||h.contains(e)) continue;
     // 같은 버튼 안 등 공통 조상이 클릭 요소면 무시
     const hs=getComputedStyle(h); if(hs.pointerEvents==='none') continue;
     bad++; by=h; }
   if(bad>=2 && e.tagName!=='CANVAS' && scope.contains(by)) out.push(['cover',path(e),(e.innerText||e.alt||e.tagName).slice(0,30),'by',path(by),(by.innerText||'').slice(0,20)]);
 }
 return out;
}
