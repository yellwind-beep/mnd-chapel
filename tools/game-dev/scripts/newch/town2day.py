import sys, json, copy; sys.path.insert(0,'/home/claude/newch'); from stj import load, save, find
P2='/home/claude/journey/story/chapters.js'
N='n'
def lines_of(T, pid):
    for m in T['maps'].values():
        for p in m.get('people',[]):
            if p['id']==pid: return copy.deepcopy(p['lines'])
        for t in m.get('things',[]):
            if t.get('n')==pid: return copy.deepcopy(t['lines'])
    raise KeyError(pid)
def mapinfo(T):
    m=list(T['maps'].values())[0]; return m['bg'], m.get('t') or T.get('t') or 'day', m['place']
def sp(T,id,name,desc,tag,lines=None,extra=(),key=None,face=None,src=None,who=None):
    bg,t,place=mapinfo(T)
    L=lines if lines is not None else lines_of(T,src or id)
    L=L+list(extra)
    if key: L=L+[{"inc":key}]
    w=who if who is not None else id
    cast=[["me",50]]+([[w,110,"stand",-1]] if w else [])
    d={"id":id,"name":name,"desc":desc,"tag":tag,"scene":{"bg":bg,"t":t,"place":place,"cast":cast},"steps":L}
    if face: d["face"]=face
    return d
CONF={}
def conf(ep, title, f): CONF.setdefault(ep,[]).append((title,f))

def damascus(T):
    k='clue'
    return {"title":"샘터에서 쉬는 동안","goal":"‘길’ 사람들이 어떤 사람들인지 알아보라","need":2,"acts":3,"key":k,"label":"알게 된 것","icon":"✦","endT":"‘길’ 사람들에 대해 {n}가지를 알게 되었어요",
      "intro":"일행이 쉬는 동안 세 번 움직일 수 있어요. 누구에게 말을 걸어 볼까요?","great":"사울이 쫓는 사람들이 어떤 사람들인지 조금 알 것 같아요.",
      "spots":[sp(T,"guard","샘터 · 성전 경비병","사울과 함께 예루살렘에서 사람들을 잡아 온 경비병","talk",key=k),
               sp(T,"trader","나무 그늘 · 낙타 상인","다마스쿠스를 오가는 상인","talk",key=k),
               sp(T,"well","길가의 샘","나그네들이 목을 축이며 소문을 나누는 곳","info",src="길가의 샘",key=k,who=None,face="old"),
               sp(T,"saul","길 앞쪽 · 사울","쉬지 않고 길을 재촉하는 바리사이","talk")]}
conf('damascus','샘터에서 쉬는 동안',damascus)

def split(T):
    k='heard'
    return {"title":"양쪽 이야기 듣기","goal":"판단하기 전에 여러 사람의 이야기를 들어라","need":3,"acts":3,"key":k,"label":"들은 이야기","icon":"✦","endT":"{n}사람의 이야기를 들었어요",
      "intro":"교회 마당이 술렁여요. 세 사람에게 이야기를 들을 수 있어요.","great":"한쪽 말만 듣지 않았어요. 이제 당신의 생각을 말할 차례예요.","ok":"모두의 이야기를 다 듣지는 못했어요. 그래도 판단은 해야 해요.",
      "spots":[sp(T,"barn","마당 한쪽 · 바르나바","마르코를 다시 데려가자는 사람","talk",key=k),
               sp(T,"mark","문간 · 마르코","팜필리아에서 돌아갔던 젊은이","talk",key=k),
               sp(T,"paul","마당 가운데 · 바오로","마르코는 안 된다는 사람","talk",key=k),
               sp(T,"silas","우물가 · 실라스","예루살렘에서 온 교회 지도자","talk",extra=[["silas","…그래도 어느 한쪽 말만 듣고 정하지는 마시오. 그게 내가 해 줄 수 있는 말이오."]],key=k)]}
conf('split','양쪽 이야기 듣기',split)

def tro(T):
    k='prep'
    bread=lines_of(T,'luke')+[["n","골목 아래 빵집으로 내려간다."]]+lines_of(T,'baker')
    return {"title":"트로아스의 밤","goal":"오늘 밤 모임을 함께 준비하라","need":2,"acts":3,"key":k,"label":"준비한 일","icon":"✦","endT":"모임 준비를 {n}가지 도왔어요",
      "intro":"바오로가 떠나기 전 마지막 밤이에요. 세 번 움직일 수 있어요.","great":"위층 방에 빵과 등불이 준비되었어요. 이제 올라가요.",
      "spots":[sp(T,"baker","빵집 · 빵 받아 오기","루카가 부탁한 빵을 받아 온다","help",lines=bread,key=k,who="baker"),
               sp(T,"boy","골목 · 등불 기름 채우기","위층 방 등불을 준비하는 아이","help",extra=[["n","아이와 함께 등잔마다 기름을 채운다. 위층 방에는 등불이 많이 켜져 있었다. (사도 20,8)"]],key=k),
               sp(T,"eutych","계단참 · 에우티코스","하루 종일 일하고 온 졸린 청년","talk",extra=[["me","창가는 위험하지 않을까? 안쪽에 앉아."],["eutych","괜찮아요, 바람이 들어야 안 졸죠! (창가 쪽으로 간다)"],{"set":{"warn_eu":1}}]),
               sp(T,"sailor","부두 · 뱃사람","내일 아침 아쏘스로 떠나는 배","info")]}
conf('miletus','트로아스의 밤',tro)

def mil(T):
    k='elders'
    def el(i,name,desc): return sp(T,i,name,desc,"talk",extra=[["me","바오로 선생님이 기다리고 계십니다. 이리 오세요."]],key=k)
    return {"title":"밀레토스 항구","goal":"에페소에서 온 원로들을 바오로에게 모셔라","need":3,"acts":4,"key":k,"label":"맞이한 원로","icon":"♥","endT":"원로 {n}명을 바오로에게 모셨어요",
      "intro":"원로들이 하나둘 항구에 닿고 있어요. 네 번 움직일 수 있어요.","great":"원로들이 모두 바오로 곁에 모였어요.","ok":"아직 길을 헤매는 원로도 있었지만, 이윽고 모두 모였어요.",
      "spots":[el("elder2","부두 입구 · 나이 든 원로","에페소에서 하루를 꼬박 걸어온 원로"),
               el("elder","창고 앞 · 원로","바오로의 예루살렘행을 걱정하는 원로"),
               el("elder3","시장 길 · 원로","마술 책을 태웠던 사람"),
               sp(T,"luke","배 옆 · 루카","짐을 다 실은 의사 루카","talk"),
               sp(T,"sailor","선착장 · 뱃사람","출항을 서두르는 뱃사람","info")]}
conf('miletus','밀레토스 항구',mil)

def caes(T):
    k='care'
    return {"title":"카이사리아의 날들","goal":"갇혀 기다리는 바오로를 위해 할 일을 찾아라","need":2,"acts":3,"key":k,"label":"돌본 일","icon":"♥","endT":"바오로를 위해 {n}가지 일을 했어요",
      "intro":"재판은 미뤄지기만 해요. 오늘 할 수 있는 일을 골라 보세요.","great":"총독은 친지들이 바오로를 돌보는 것을 막지 않았다. (사도 24,23) 당신도 그중 하나였어요.",
      "spots":[sp(T,"philip","필리포스의 집","예루살렘에 가지 말라고 말렸던 복음 선포자","help",extra=[["philip","오늘 구운 빵과 무화과예요. 바오로 형제에게 전해 주겠어요?"],["n","당신은 바구니를 들고 관저로 간다. 바오로가 빵을 떼어 경비병과 나눈다."]],key=k),
               sp(T,"soldier","관저 문 · 경비병","바오로를 지키는 로마 군인","help",extra=[["me","이 편지를 바오로 선생님께 전해 주시겠어요? 에페소 형제들이 보냈어요."],["soldier","…원래 안 되는데. 그 사람이라면 뭐, 괜찮겠지."]],key=k),
               sp(T,"luke","숙소 · 루카","사람들을 찾아다니며 지난 일을 묻는 의사","talk")]}
conf('caesarea','카이사리아의 날들',caes)

def malta(T):
    k='fire'
    return {"title":"불 지키기","goal":"젖은 사람들을 위해 불을 지켜라","need":2,"acts":3,"key":k,"label":"모은 땔감","icon":"✦","endT":"땔감을 {n}번 모아 왔어요",
      "intro":"비가 내리고 날이 추워요. 세 번 움직일 수 있어요.","great":"모닥불이 활활 타올라요. 이백칠십육 명이 몸을 녹여요.",
      "spots":[sp(T,"wood1","바닷가 · 젖은 나뭇가지","파도에 밀려온 나뭇가지","help",src="땔감",key=k,who=None,face="fisher"),
               sp(T,"wood2","바위 틈 · 마른 가지","바위 사이에 숨은 마른 가지","help",lines=[["n","바위 틈에서 마른 가지를 찾았다."]],key=k,who=None,face="farmer"),
               sp(T,"maltese","불 곁 · 몰타 사람","난파한 사람들을 맞아 준 섬 주민","talk")]}
conf('storm','불 지키기',malta)

def derbe(T):
    k='heal'
    return {"title":"데르베 둘러보기","goal":"가이오스네 집의 바오로를 위해 필요한 것을 구하라","need":2,"acts":3,"key":k,"label":"구해 온 것","icon":"✦","endT":"바오로를 위해 {n}가지를 구해 왔어요",
      "intro":"돌에 맞은 바오로가 가이오스네 집에서 쉬고 있어요. 세 번 움직일 수 있어요.","great":"상처를 싸매고 배를 채운 바오로가 웃어요.",
      "spots":[sp(T,"herbal","약초 가게","상처에 좋은 풀을 파는 여인","help",extra=[["n","약초 한 묶음을 받아 든다."]],key=k),
               sp(T,"baker","빵집","갓 구운 빵 냄새가 나는 집","help",key=k),
               sp(T,"smith","대장간","쇠를 두들기는 대장장이","talk"),
               sp(T,"shep","마을 어귀 · 목자","양을 치는 늙은 목자","talk"),
               sp(T,"caravan","대상 숙소 · 상인","타르수스까지 오가는 상인","talk"),
               sp(T,"roadguard","로마 길 · 경비병","소문을 들은 길 경비병","info")]}
conf('derbe','데르베 둘러보기',derbe)

def antioch(T):
    k='safe'
    return {"title":"안티오키아 장터","goal":"경비병 눈을 피해 오늘 밤 모일 길을 알아내라","need":2,"acts":3,"key":k,"label":"알아낸 것","icon":"✦","endT":"{n}가지를 알아냈어요",
      "intro":"쫓겨났던 도시예요. 조심해서 세 번만 움직일 수 있어요.","great":"모일 집과 경비병이 다니는 길을 알아냈어요.",
      "spots":[sp(T,"julia","골목 안 · 율리아","작은 소리로 말을 거는 여인","talk",key=k),
               sp(T,"cityguard","성문 · 경비병","골목 통행을 막는 경비병","info",extra=[["n","경비병이 고개를 돌리는 때를 눈여겨본다."]],key=k),
               sp(T,"spice","향료 가게","당신들 얼굴을 알아본 상인","talk",key=k),
               sp(T,"weaver","베 짜는 집","실을 꼬는 여인","talk"),
               sp(T,"kid2","골목 · 아이","밤마다 노랫소리를 듣는 아이","talk")]}
conf('antioch','안티오키아 장터',antioch)

def ret(T):
    k='left'
    return {"title":"아탈리아 항구","goal":"배를 기다리며 이 여행에서 남은 것을 돌아보라","need":2,"acts":3,"key":k,"label":"떠오른 것","icon":"✦","endT":"{n}가지가 마음에 남았어요",
      "intro":"내일 아침 배가 떠나요. 세 번 움직일 수 있어요.","great":"손에 든 건 없지만, 마음에 남은 것이 많아요.",
      "spots":[sp(T,"roper","밧줄 꼬는 사람","하루하루 밧줄을 꼬는 사람","talk",extra=[["me","(리스트라, 데르베, 안티오키아… 한 가닥씩 꼬아 온 길이었구나.)"]],key=k),
               sp(T,"toll","세관","먼 길을 돌고 빈손이냐고 묻는 세리","talk",key=k),
               sp(T,"porter","짐꾼","지친 얼굴을 알아본 짐꾼","help",extra=[["n","짐꾼과 함께 바르나바의 짐을 옮긴다. 바르나바가 웃는다. “고맙소. 짐보다 사람이 더 반갑구려.”"]],key=k),
               sp(T,"fishwife","생선 장수","바다 이야기를 하는 여인","talk"),
               sp(T,"sailor","선착장 · 뱃사람","안티오키아행 배의 뱃사람","info")]}
conf('return','아탈리아 항구',ret)

def last_scene(S,i):
    for j in range(i-1,-1,-1):
        x=S[j]
        if isinstance(x,dict) and (x.get('bg') or x.get('cast')) and not x.get('play'): return copy.deepcopy(x)
    return None
def apply(O):
    n=0
    for ep,lst in CONF.items():
        if ep not in O: continue
        S=O[ep]['seq']
        for title,f in lst:
            i=find(S,lambda x:isinstance(x,dict) and x.get('town') and x['town']['title']==title)
            T=S[i]['town']; D=f(T)
            S[i]={"day":D}
            nxt=S[i+1] if i+1<len(S) else None
            if not (isinstance(nxt,dict) and nxt.get('bg')):
                sc=last_scene(S,i)
                if sc: S.insert(i+1,sc)
            n+=1
    return n
c,st,end,O=load(); a=apply(O); save(c,st,end,O)
c=open(P2).read(); s2=c.index('Object.assign(STORY, ')+len('Object.assign(STORY, '); o2,e2=json.JSONDecoder().raw_decode(c[s2:]); b=apply(o2)
open(P2,'w').write(c[:s2]+json.dumps(o2,ensure_ascii=False,indent=1)+c[s2+e2:]); print(a,b)
