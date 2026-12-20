import sys, json; sys.path.insert(0,'/home/claude/newch'); from stj import load, save, find, talk
P2='/home/claude/journey/story/chapters.js'; N='n'
def T(who,title,rounds,win,lose,key): 
    t=talk(who,title,rounds,win,lose,need=3,key=key,count='soldiers'); return t
c,st,end,O=load()
# 1 다마스쿠스 · 성전 경비병 → 진리의 띠
S=O['damascus']['seq']; i=find(S,lambda x:isinstance(x,list) and '여러 회당에서' in x[1])
S[i+1:i+1]=[{"bg":"city","t":"day","place":"다마스쿠스, 성문 앞","cast":[["me",60],["guard",112,"stand",-1]]},
 ["guard","{n}! 자네도 그 길 위에 있었지. 대사제님께 사울 나리를 모셔 가야 하는데… 나리는 회당에서 예수가 하느님의 아드님이라고 외치고 있어."],
 ["guard","나는 명령대로 했을 뿐이야. 잡아 오라기에 잡아 왔지. 그런데 그날 길 위에서 들은 그 목소리가… 자꾸 귀에 남아."],
 T("guard","성전 경비병의 마음",[
  ("시키는 대로 한 것뿐인데, 내가 잘못한 건가? 그 목소리는 ‘왜 나를 박해하느냐’고 했어.",[["damascus.who",2,"…우리가 끌고 간 사람들이 곧 그분이었다는 말인가. 그럼 나는 대체 무엇을 지키고 있었던 거지?"],["damascus.brother",1,"‘형제’라… 그 사울 나리를 그렇게 불렀다고? 나 같은 사람에게도 그럴까."]]),
  ("이제 어떻게 해야 하지? 돌아가서 거짓으로 보고할 수도, 본 대로 말할 수도 없어.",[["damascus.brother",2,"원수였던 사람을 형제라 부른 하나니아스처럼… 나도 숨지 말고 본 대로 말해야겠군."],["damascus.who",1,"그분이 직접 부르셨다… 그렇다면 나도 피할 수만은 없겠지."]])],
  [["guard","(허리띠를 고쳐 매며) 본 대로 말하겠네. 사울 나리가 무엇을 보았는지, 내가 무엇을 들었는지."]],
  [["guard","…모르겠어. 일단은 명령대로 돌아가야지."]],"arm_belt"),
 {"armor":"belt"}]
# 8 필리피 · 간수 → 믿음의 방패
S=O['philippi']['seq']; i=find(S,lambda x:isinstance(x,dict) and x.get('if')=='origin=sol' and 'jailer' in json.dumps(x))
S[i+1:i+1]=[T("jailer","간수의 마음",[
  ("나는 죄수 하나라도 놓치면 끝장이라는 두려움으로 살았소. 그날 밤에는 칼을 뽑아 들 만큼.",[["philippi.here",2,"‘우리가 다 여기에 있소.’ 그 한마디가 나를 살렸지. 두려움보다 큰 것이 있다는 걸 그때 처음 알았소."],["damascus.grace",1,"은총으로 새사람이 된다… 나 같은 사람도 그럴 수 있을까."],["split.split",0,"갈라선 이야기는… 지금 내 마음과는 거리가 있구려."]]),
  ("내일 또 감옥 문을 지켜야 하오. 무엇을 붙잡고 그 자리에 서야 하오?",[["philippi.midnight",2,"갇힌 한밤중에도 찬미가를 불렀지… 나도 그 노래를 붙잡고 서겠소."],["lystra.surround",1,"곁에 둘러서 줄 사람들이 생겼으니, 이제 혼자는 아니구려."],["antioch.light",0,"땅 끝까지라… 내게는 이 감옥 문 앞이 전부요."]])],
  [["jailer","(식구들을 돌아보며) 이제 두려움 대신 믿음을 방패로 들겠소. 내 집안 모두와 함께."]],
  [["jailer","…믿고 싶소. 하지만 내일 아침 감옥에 서면 또 떨릴 것 같소."]],"arm_shield"),
 {"armor":"shield"}]
# 13 카이사리아 · 천인대장 → 의로움의 갑옷
S=O['caesarea']['seq']; i=find(S,lambda x:isinstance(x,dict) and x.get('place')=='카이사리아, 아그리파스 임금 앞')
S[i+1:i+1]=[["tribune","(낮은 소리로) {n}, 그대도 그날 성전 앞에 있었지. 나는 아직도 그날 일을 생각하오."],
 T("tribune","천인대장의 마음",[
  ("그날 모두가 소리쳤소. 누가 옳은지도 모른 채 나는 우선 이 사람을 쇠사슬로 묶었지.",[["ephesus.mob",2,"왜 모였는지도 모르고 소리만 질렀다… 맞소, 그날 군중이 그랬소. 판단은 소리가 아니라 사실로 해야 했소."],["ephesus.renew",1,"휩쓸리지 말고 새로워져라… 쉽지 않지만 맞는 말이오."],["miletus.give",0,"주는 것이 더 행복하다… 좋은 말이지만 지금 고민과는 다르오."]]),
  ("죄 없는 사람인 줄 알면서도 윗사람 눈치에 풀어 주지 못했소. 나는 정의로운 군인이오?",[["caesarea.courage",2,"갇힌 사람에게도 ‘용기를 내어라’ 하셨다니… 나도 옳은 쪽에 서는 용기를 내겠소."],["corinth.fear",1,"두려워하지 마라… 군인도 두려울 때가 있소. 그걸 아는 분이구려."],["athens.some",0,"몇몇 사람만 믿었다니… 그건 위로가 되지 않소."]])],
  [["tribune","(투구를 벗어 들며) 이제 큰 소리가 아니라 의로움을 따르겠소. 이 사람의 재판이 바르게 되도록 보고서를 다시 쓰겠소."]],
  [["tribune","…나는 명령을 따를 뿐이오. 그게 군인이오."]],"arm_breast"),
 {"armor":"breast"}]
# 14 폭풍 · 율리우스 → 구원의 투구
S=O['storm']['seq']; i=find(S,lambda x:isinstance(x,dict) and x.get('if')=='origin=sol' and '27,42' in json.dumps(x,ensure_ascii=False))
S[i:i]=[{"add":[["julius",154,"stand",-1]]},
 ["julius","(부서지는 배를 보며 이를 악물고) {n}, 잠깐 이리 오시오."],
 T("julius","백인대장 율리우스의 마음",[
  ("나는 바오로의 말 대신 선장 말을 믿었소. 그 결과가 이 폭풍이오. 이제 무슨 낯으로 그 사람 말을 듣겠소?",[["storm.takeheart",2,"‘용기를 내십시오’… 내 잘못을 탓하지 않고 그렇게 말해 주었지."],["damascus.grace",1,"박해하던 자도 새사람이 되었다니, 판단을 그르친 백인대장도 다시 설 수 있겠지."],["athens.unknown",0,"알지 못하는 신이라… 지금은 바다 신에게 빌 힘도 없소."]]),
  ("배가 부서지면 군사들은 수인들을 죽이자고 할 거요. 도망치면 우리 목이 달아나니까. 다들 그러자는데, 나 혼자 막을 수 있겠소?",[["philippi.here",2,"도망칠 수 있었는데도 ‘우리가 다 여기에 있소’ 했던 사람들… 이들은 달아나지 않소. 내가 책임지겠소."],["storm.bread",1,"모두 앞에서 감사하며 빵을 나눈 사람… 저런 사람을 죽게 둘 수는 없지."],["ephesus.mob",0,"군중이 소리친다고 다 따를 수는 없지만… 그래서 어쩌란 말이오."]])],
  [["julius","(투구 끈을 조이며) 모두 살아서 뭍에 닿을 것이오. 한 사람도 죽이지 않겠소."]],
  [["julius","…모르겠소. 그때 가서 정하겠소."]],"arm_helmet"),
 {"armor":"helmet"}]
# 15 로마 · 사슬 끝의 병사 → 성령의 칼
S=O['rome']['seq']; i=find(S,lambda x:isinstance(x,dict) and x.get('choice')=='r1')
S[i+1:i+1]=[{"bg":"room","t":"night","place":"로마, 셋집의 밤","cast":[["me",40],["paul",80,"sit"],["soldier",122,"stand",-1]]},
 ["n","바오로의 손목에는 늘 쇠사슬이 있었고, 그 끝에는 교대로 바뀌는 로마 병사가 있었다."],
 ["soldier","{n}, 이 사람과 묶여 지낸 지 오늘로 백 일째요. 이상하지. 묶인 건 저 사람인데, 내가 더 갇혀 사는 것 같소."],
 T("soldier","사슬 끝 병사의 마음",[
  ("매일 같은 방, 같은 사슬, 같은 교대. 고향 소식도 없고. 이렇게 지내는 게 무슨 의미가 있소?",[["philippi.content",2,"어떠한 처지에서도 만족하는 법을 배웠다… 저 사람이 묶여서도 웃는 까닭이 이거였군."],["caesarea.good",1,"모든 것이 선을 이룬다… 이 지루한 근무도 말이오?"],["lystra.rise",0,"일어서라… 나는 매일 서 있소. 그게 문제요."]]),
  ("저 사람은 매일 편지를 쓰고, 찾아온 사람들에게 말씀을 전하오. 나도 옆에서 다 들었소. 그런데 그 말씀을 나도 가져도 되는 거요?",[["return.door",2,"모든 민족에게 열린 믿음의 문… 로마 병사에게도 열려 있다는 거구려."],["rome.welcome",1,"형제들이 마중 나와 힘을 얻었다… 나도 그런 형제가 될 수 있다면."],["ephesus.idols",0,"사람이 만든 신이라… 우리 군기에도 신상이 있소. 그건 좀 곤란하오."]])],
  [["soldier","(사슬을 바라보며) 내 칼은 황제의 것이지만, 이제 나도 다른 칼을 하나 쥐었소. 저 사람이 매일 전하는 말씀 말이오."]],
  [["soldier","…좋은 말이오. 하지만 아직은 그냥 근무일 뿐이오."]],"arm_sword"),
 ["n","바오로는 곁에 선 병사의 띠와 갑옷과 신과 방패와 투구와 칼을 바라보며, 에페소의 신자들에게 하느님의 무기를 입으라고 썼다. 그 마지막은 성령의 칼, 곧 하느님의 말씀이었다. (에페 6,13-17 참조)"],
 {"armor":"sword"}]
i=find(S,lambda x:isinstance(x,dict) and x.get('recall'))
S.insert(i+2,{"armorAll":True})
save(c,st,end,O)
# 5 안티오키아 (Object.assign 블록) · 퇴역 백인대장 → 평화의 신
c=open(P2).read(); s2=c.index('Object.assign(STORY, ')+len('Object.assign(STORY, '); o2,e2=json.JSONDecoder().raw_decode(c[s2:])
S=o2['antioch']['seq']; i=find(S,lambda x:isinstance(x,list) and x[0]=='centurion' and '맡겨지는 건 처음' in x[1])
S[i+1:i+1]=[T("centurion","퇴역 백인대장의 마음",[
  ("나는 평생 칼로 지켜 왔소. 그런데 이제 칼 없이 이 공동체를 지키라니. 무엇으로 지킨단 말이오?",[["antioch.joy",2,"쫓겨나면서도 기뻐했다… 칼이 아니라 그 기쁨이 이들을 지켜 왔구려."],["jerusalem.setapart",1,"기도하며 일꾼을 세웠다… 군대처럼 명령으로 세우는 게 아니군."],["lystra.human",0,"우리도 똑같은 사람이라… 그래서 더 걱정이오."]]),
  ("그자들이 또 돌을 들고 오면, 나는 다시 칼을 잡고 싶어질 거요.",[["derbe.stephen",2,"자기를 치는 사람을 위해 기도했다고… 그게 이 길의 싸움 방식이구려."],["antioch.hard",1,"환난을 겪을 줄 알고도 가는 길이라… 각오는 해야겠지."],["jerusalem.christian",0,"그리스도인이라는 이름은 좋지만, 이름으로 돌을 막을 수는 없소."]])],
  [["centurion","(칼집을 벽에 걸며) 이제 이 발로 평화를 전하러 다니겠소. 이웃 마을까지."]],
  [["centurion","…아직은 칼을 내려놓을 자신이 없소."]],"arm_shoes"),
 {"armor":"shoes"}]
open(P2,'w').write(c[:s2]+json.dumps(o2,ensure_ascii=False,indent=1)+c[s2+e2:]); print('ok')
