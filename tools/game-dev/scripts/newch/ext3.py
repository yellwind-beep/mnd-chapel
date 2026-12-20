import sys, json; sys.path.insert(0,'/home/claude/newch'); from stj import *
N='n'
# 3~6장은 Object.assign(STORY, ...) 블록, 나머지는 메인 STORY
P2='/home/claude/journey/story/chapters.js'
c,st,end,O=load()
# ---------- 갈라선 두 사람 ----------
S=O['split']['seq']
i=find(S,lambda x:isinstance(x,dict) and x.get('choice')=='mark')
S.insert(i,talk("mark","마르코의 마음",[
  ("팜필리아에서 도망친 건 사실이에요. 저 같은 겁쟁이가 다시 따라가도 될까요?",[["jerusalem.barnabas",2,"모두가 사울 선생님을 의심할 때 바르나바 아저씨가 받아 줬다고요… 저한테도 아저씨가 그러고 계시네요."],["damascus.grace",1,"은총으로 지금의 바오로 선생님이 됐다… 저도 그럴 수 있을까요."],["lystra.human",0,"네, 저도 사람이에요. 그래서 도망쳤죠."]]),
  ("바오로 선생님이 저를 다시 받아 주실까요?",[["damascus.brother",2,"하나니아스는 원수였던 사람을 ‘형제’라고 불렀다… 언젠가 선생님도 저를 그렇게 불러 주실지도."],["derbe.stephen",1,"용서를 비는 기도… 저도 선생님을 위해 기도할게요."],["antioch.hard",0,"…환난이요? 그게 제가 도망친 이유예요."]])],
  [["mark","저, 언젠가 선생님 앞에 다시 설 거예요. 그때는 도망치지 않을게요."]],[["mark","…모르겠어요. 그냥 집에 가고 싶어요."]],key="h_mark"))
j=find(S,lambda x:isinstance(x,list) and x[0]=='mark' and '다 지난 일이에요' in x[1])
S.insert(j+1,{"if":"h_mark=1","then":[["mark","(당신을 보며) 그날 안티오키아에서 당신이 건넨 말, 아직 기억해요. 그 말 붙잡고 여기까지 왔어요."]],"else":[]})
# ---------- 밀레토스 ----------
S=O['miletus']['seq']
i=find(S,lambda x:isinstance(x,dict) and x.get('choice')=='m1')
S.insert(i,talk("elder","원로의 마음",[
  ("선생님 없이 우리가 어떻게 에페소 교회를 지킵니까?",[["miletus.entrust",2,"우리를 하느님과 그 말씀에 맡기신다… 선생님이 아니라 그분이 지키신다는 거군요."],["antioch.hard",1,"환난이 있어도 그 길이 틀린 길은 아니라는 말씀, 기억하겠습니다."],["corinth.tent",0,"…천막 일은 우리도 할 수 있지요. 그런데 지금 그 얘기가 아닙니다."]]),
  ("다시는 선생님 얼굴을 못 뵌다니, 가슴이 찢어집니다.",[["miletus.weep",2,"우는 이들과 함께 울라… 지금은 그냥 함께 울어도 되는 거군요."],["philippi.content",1,"어떤 처지에서도… 그래도 지금은 너무 슬픕니다."],["ephesus.mob",0,"우리가 왜 모였는지는 압니다. 작별하러 왔지요."]])],
  [["elder","(눈물을 닦으며) 고맙소. 이제 배웅할 수 있겠소."]],[["elder","…아무 말도 들어오지 않습니다."]],key="h_elder"))
# ---------- 카이사리아 ----------
S=O['caesarea']['seq']
i=find(S,lambda x:isinstance(x,dict) and x.get('choice')=='w1')
S.insert(i,talk("luke","기다림에 지친 루카의 마음",[
  ("두 해째 아무 일도 없소. 하느님은 왜 이렇게 오래 내버려 두시오?",[["caesarea.courage",2,"‘로마에서도 증언해야 한다’… 그날 밤 그 말씀이 있었지. 끝난 게 아니라 아직 가는 중이구려."],["philippi.content",1,"어떠한 처지에서도 만족하는 법이라… 바오로 선생님은 정말 그렇게 사시는군."],["ephesus.renew",0,"새로워지라… 지금은 새로울 게 하나도 없소."]]),
  ("이 시간이 다 헛것 같소. 의사로서 할 일도, 길 떠날 일도 없으니.",[["corinth.notgiveup",2,"포기하지 않으면 제때에 거둔다… 그럼 이 시간에 내가 할 수 있는 일을 하겠소."],["return.grace",1,"은총에 맡겨진 시간이라면, 헛것은 아니겠지."],["athens.some",0,"몇 사람이라… 지금은 아무도 없소."]])],
  [["luke","(서판을 꺼내며) 그동안 들은 것을 처음부터 차례대로 적어 두어야겠소. 언젠가 누군가 읽을 수 있도록. (루카 1,3)"]],[["luke","…그래도 기다리는 건 힘드오."]],key="h_luke"))
# ---------- 폭풍 ----------
S=O['storm']['seq']
i=find(S,lambda x:isinstance(x,dict) and x.get('verse')=='takeheart')
S.insert(i+1,talk("sailor","절망한 선원의 마음",[
  ("열나흘째요. 해도 별도 안 보이오. 무슨 희망이 있단 말이오?",[["corinth.fear",2,"‘두려워하지 마라, 내가 너와 함께 있다’… 저 사람이 그 말을 듣고 버텼다는 거요?"],["caesarea.good",1,"모든 것이 선을 이룬다니… 이 폭풍도 말이오?"],["split.split",0,"갈라섰다는 얘기는 지금 듣고 싶지 않소. 배가 갈라지게 생겼는데."]]),
  ("당신네 신이 우리 같은 뱃사람도 구해 주겠소?",[["return.door",2,"모든 민족에게 열린 문이라면… 뱃사람도 들어갈 수 있겠군."],["philippi.here",1,"간수까지 살렸다고? 흠…"],["athens.unknown",0,"알지 못하는 신이라면 나도 많이 빌어 봤소."]])],
  [["sailor","(밧줄을 다시 붙잡으며) 좋소. 한 번만 더 버텨 보리다."]],[["sailor","…말은 좋소. 하지만 바다는 말을 듣지 않소."]],key="h_sailor2"))
j=find(S,lambda x:isinstance(x,dict) and x.get('verse')=='bread')
S.insert(j+1,{"if":"h_sailor2=1","then":[["sailor","(빵 한 조각을 받아 들며) …나부터 먹겠소. 다들 먹으시오!"],[N,"그러자 모두 용기를 얻어 음식을 먹었다. (사도 27,36)"]],"else":[[N,"한참 뒤에야 사람들이 하나둘 빵을 받아 들었다. (사도 27,36)"]]})
save(c,st,end,O)
# ---------- 3~6장 (Object.assign 블록) ----------
c=open(P2).read(); s2=c.index('Object.assign(STORY, ')+len('Object.assign(STORY, '); o2,e2=json.JSONDecoder().raw_decode(c[s2:])
S=o2['derbe']['seq']
i=find(S,lambda x:isinstance(x,dict) and x.get('choice')=='d2')
S[i]=talk("gaius","가이오스의 마음",[
  ("선생님도 약하다면… 저 같은 겁쟁이는요? 저는 돌만 봐도 다리가 떨려요.",[["derbe.weak",2,"약한 데서 힘이 드러난다… 겁쟁이라서 쓸모없는 게 아니군요."],["lystra.surround",1,"둘러서 주는 사람이 있으면 일어날 수 있다… 저도 둘러서 줄 수는 있어요."],["jerusalem.setapart",0,"따로 세워진 분들은 원래 용감한 거 아니에요?"]]),
  ("저도 언젠가 선생님처럼 길을 떠날 수 있을까요?",[["jerusalem.setapart",2,"성령께서 사람을 불러 세우신다면… 데르베 시골 청년이라도요!"],["lystra.rise",1,"일어서라… 네, 일단 일어서 볼게요."],["damascus.who",0,"박해하던 분을 부르셨다고요? 저는 아무도 박해 안 했는데…"]])],
  [["gaius","언젠가 꼭 선생님과 함께 갈 거예요. 예루살렘이든 어디든."],[N,"몇 해 뒤 데르베 사람 가이오스는 정말로 바오로와 함께 길을 떠난다. (사도 20,4)"]],[["gaius","…아직은 무서워요. 그래도 오늘 일은 잊지 않을게요."]],key="h_gaius")
S=o2['antioch']['seq']
i=find(S,lambda x:isinstance(x,dict) and x.get('choice')=='a2')
S[i]=talk("scribe","늙은 서기의 마음",[
  ("환난을 겪어야 한다니… 위로가 될 줄 알았는데 더 무섭소.",[["lystra.surround",2,"돌에 맞은 사람도 둘러서 준 이들 덕에 일어났다… 혼자 겪는 환난이 아니란 말이구려."],["derbe.weak",1,"약한 데서 힘이 드러난다… 늙은 나에게도 해당하겠지."],["jerusalem.christian",0,"새 이름이 생긴다고 덜 무서운 건 아니오."]]),
  ("우리 같은 늙은이들이 이 공동체를 맡을 수 있겠소?",[["jerusalem.setapart",2,"단식하고 기도하며 세웠다… 사람의 능력이 아니라 기도로 세우는 거로군."],["derbe.many",1,"돌에 맞은 다음 날 열매가 많았다니, 우리 같은 쭉정이도 쓰이겠소."],["lystra.human",0,"그렇소, 우리는 늙은 사람일 뿐이오."]])],
  [["scribe","…해 보겠소. 이 공동체를 주님께 맡기며."]],[["scribe","아직은 자신이 없소. 그래도 기도는 하겠소."]],key="h_scribe")
open(P2,'w').write(c[:s2]+json.dumps(o2,ensure_ascii=False,indent=1)+c[s2+e2:])
print('ok')
