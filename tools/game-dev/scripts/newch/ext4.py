import sys, json; sys.path.insert(0,'/home/claude/newch'); from stj import talk, find
P2='/home/claude/journey/story/chapters.js'
c=open(P2).read(); s2=c.index('Object.assign(STORY, ')+len('Object.assign(STORY, '); o2,e2=json.JSONDecoder().raw_decode(c[s2:])
S=o2['return']['seq']
i=find(S,lambda x:isinstance(x,dict) and x.get('choice')=='r1')
S.insert(i,talk("barn","바르나바의 마음",[
  ("{n}, 페르게를 지나니 마르코 생각이 나오. 다음 여행에 그 아이를 다시 데려가자고 하면, 바오로가 받아 줄까?",[["damascus.brother",2,"원수였던 사울을 ‘형제’라 부른 하나니아스가 있었지. 바오로도 그 말을 기억할 거요."],["lystra.surround",1,"쓰러진 사람을 둘러서 주는 것… 마르코에게도 그런 사람이 필요하오."],["antioch.light",0,"이방인의 빛이라… 좋은 말씀이지만 지금 고민과는 거리가 있구려."]]),
  ("솔직히 나도 지쳤소. 이 길에서 상처만 늘어난 것 같소.",[["return.grace",2,"은총에 맡겨졌던 길이니, 상처까지도 맡길 수 있겠지."],["derbe.many",1,"돌에 맞은 다음 날에도 제자가 많이 생겼지… 그건 맞소."],["jerusalem.christian",0,"새 이름은 고맙지만 상처는 그대로요."]])],
  [["barn","(웃으며) 당신 덕에 힘이 나오. 나는 마르코를 포기하지 않겠소."]],[["barn","…그래도 마르코 일은 쉽지 않을 것 같소."]],key="h_barn2"))
open(P2,'w').write(c[:s2]+json.dumps(o2,ensure_ascii=False,indent=1)+c[s2+e2:])
