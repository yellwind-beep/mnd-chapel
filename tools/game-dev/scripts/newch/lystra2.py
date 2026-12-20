import json
p='/home/claude/journey/story/chapters.js'; c=open(p).read()
st=c.index('Object.assign(STORY, '); obj=json.loads(c[st+len('Object.assign(STORY, '):c.rindex(');')])
L=obj['lystra']; seq=L['seq']; N='n'
idx_town=next(i for i,x in enumerate(seq) if isinstance(x,dict) and 'town' in x)
idx_dash=next(i for i,x in enumerate(seq) if isinstance(x,dict) and x.get('play')=='dash')
idx_stone=next(i for i,x in enumerate(seq) if isinstance(x,dict) and x.get('place')=='리스트라, 며칠 뒤')
idx_night=next(i for i,x in enumerate(seq) if isinstance(x,dict) and x.get('place')=='리스트라 성 밖')
head=seq[:idx_town]
TOWN={"bg":"city","t":"day","place":"리스트라 거리","cast":[["me",50],["barn",76]]}
day={"day":{"title":"리스트라의 하루","goal":"해 지기 전까지 세 사람의 마음을 열어라","need":3,"acts":4,"key":"hearts",
 "intro":"제우스 신전에서 제물을 준비하는 동안 시간이 조금 있어요. 네 번 움직일 수 있어요. 누구를 찾아갈까요? 다 만날 수는 없어요.",
 "great":"세 사람 넘게 마음을 열었어요. 이 사람들이 오늘 밤 기억할 거예요.",
 "spots":[
  {"id":"tim","name":"로이스네 집 · 티모테오","desc":"유다인 할머니와 어머니, 그리스인 아버지를 둔 소년","tag":"talk",
   "scene":{"bg":"room","t":"day","place":"로이스의 집","cast":[["me",40],["lois",70],["eunice",92],["tim",124,"stand",-1]]},
   "steps":[["lois","나는 로이스요. 딸 에우니케, 손자 티모테오와 함께 살지. 우리는 유다인이라 제우스가 아니라 한 분이신 하느님을 믿소."],
     ["eunice","남편은 그리스 사람이에요. 그래도 아이에게는 어려서부터 성경을 가르쳤어요. (사도 16,1; 2티모 3,15)"],
     {"talk":{"who":"tim","title":"티모테오의 마음","need":3,"key":"h_tim",
       "rounds":[{"say":"아빠는 그리스 사람이라 회당 어른들이 저를 반쪽짜리라고 해요. 저도 하느님 백성 맞아요?",
          "cards":[["damascus.brother",2,"원수였던 사람을 처음 만나서 ‘형제’라고 불렀다고요? …그럼 반쪽짜리인 저도 형제일 수 있겠네요."],
                   ["jerusalem.christian",1,"‘그리스도인’… 유다인도 그리스인도 아닌 새 이름이네요. 조금 좋아요."],
                   ["jerusalem.setapart",0,"따로 세운다고요? 저는 이미 따로인걸요…"]]},
         {"say":"저도 언젠가 저 아저씨들처럼 떠날 수 있을까요? 아직 어린데요.",
          "cards":[["jerusalem.setapart",2,"성령께서 사람을 불러 세우신다면… 나이는 상관없겠네요! 저도 기다려 볼래요."],
                   ["lystra.rise",1,"일어서라… 네, 일단 일어서는 것부터 해 볼게요."],
                   ["damascus.who",0,"박해…? 그런 무서운 얘기 말고요."]]}],
       "win":[["tim","언젠가 꼭 같이 갈 거예요. 약속해요!"],[N,"이 소년 티모테오는 몇 해 뒤 바오로의 가장 가까운 동역자가 된다. (사도 16,1-3)"]],
       "lose":[["tim","…잘 모르겠어요. 그래도 아저씨 이야기는 또 듣고 싶어요."]]}}]},
  {"id":"potter","name":"장터 · 질그릇 장수","desc":"“신이든 아니든 장사만 잘되면 그만”이라는 상인","tag":"talk",
   "scene":{"bg":"city","t":"day","place":"리스트라 장터","cast":[["me",50],["potter",110,"stand",-1]]},
   "steps":[["potter","제우스 축제라니! 오늘은 그릇이 불티나게 팔리겠군. 당신도 하나 사겠소?"],
     {"talk":{"who":"potter","title":"질그릇 장수의 마음","need":3,"key":"h_potter",
       "rounds":[{"say":"솔직히 신이 오셨든 말든 나는 상관없소. 나 같은 장사꾼한테 하늘이 무슨 관심이 있겠소?",
          "cards":[["damascus.grace",2,"가장 보잘것없는 자가 은총으로 지금이 됐다고? …나도 보잘것없는 장사꾼인데. 흠."],
                   ["jerusalem.barnabas",1,"누가 대신 보증해 줬다는 얘기군. 그런 사람 하나 있으면 든든하겠지."],
                   ["damascus.who",0,"박해? 난 아무도 박해한 적 없소. 장사만 했지."]]},
         {"say":"축제가 끝나면 또 똑같은 날이 오겠지. 깨진 그릇 붙이고, 팔고, 또 깨지고. 뭐가 달라지겠소?",
          "cards":[["lystra.rise",2,"평생 앉아만 있던 사람도 일어섰지… 내 그릇 가게도 다시 일어설 수 있을까. 허허."],
                   ["jerusalem.christian",1,"새 이름이라… 새 이름을 얻으면 날도 새로워지려나."],
                   ["jerusalem.setapart",0,"따로 세운다? 난 장터 한복판이 좋소."]]}],
       "win":[["potter","이 그릇 하나 가져가시오. 공짜요. 나중에 그 하느님 얘기 더 해 주시오."]],
       "lose":[["potter","좋은 말씀이오. 그래도 오늘은 장사가 먼저요."]]}}]},
  {"id":"priest","name":"제우스 신전 · 사제","desc":"평생 제우스를 섬긴 사람. 지금 제물을 준비하고 있다","tag":"talk",
   "scene":{"bg":"agora","t":"day","place":"성 앞 제우스 신전","cast":[["me",46],["priest",112,"stand",-1]]},
   "steps":[["priest","이방인이 여기 무슨 일이오? 곧 제우스와 헤르메스께 황소를 바칠 거요."],
     {"talk":{"who":"priest","title":"제우스 사제의 마음","need":3,"key":"h_priest",
       "rounds":[{"say":"나는 평생 제우스를 섬겼소. 이제 와서 그게 다 틀렸다고 하면 내 인생은 뭐가 되오?",
          "cards":[["damascus.grace",2,"교회를 박해하던 자가 은총으로 사도가 됐다고…? 지난 인생이 끝이 아니라는 말이오?"],
                   ["damascus.who",1,"그 바오로라는 자도 한때 반대편이었단 말이오? …흥미롭군."],
                   ["jerusalem.christian",0,"새 이름 따위가 내 오십 년을 대신할 수는 없소."]]},
         {"say":"그 하느님이라는 분은… 나 같은 자도 받아 주시오?",
          "cards":[["jerusalem.barnabas",2,"아무도 믿지 않던 사람을 누군가 받아들여 데려갔다… 나에게도 그런 사람이 있을까."],
                   ["lystra.rise",1,"앉은뱅이를 일으킨 분이라면… 나 같은 늙은이도 일으키시려나."],
                   ["jerusalem.setapart",0,"따로 세운 사람들만 받는다면 나는 안 되겠구려."]]}],
       "win":[["priest","…오늘 제사는 조금 늦게 시작하겠소. 생각할 시간이 필요하오."],[N,"사제의 손이 화환 위에서 멈칫한다. 제사 행렬이 늦어질 것 같다."]],
       "lose":[["priest","말은 그럴듯하오. 그래도 제사는 예정대로 하겠소."]]}}]},
  {"id":"crip","name":"성문 앞 · 일어선 사람","desc":"평생 처음 걷는 사람. 어머니 집까지 가는 길을 돕는다","tag":"help",
   "scene":{"bg":"city","t":"day","place":"리스트라 골목","cast":[["me",56],["crip",80],["wom",128,"stand",-1]]},
   "steps":[["crip","다리가 후들거려요. 걷는 게 이렇게 어려운 거였군요. 어머니 집까지만 같이 가 줄래요?"],
     [N,"당신은 그의 팔을 붙잡고 한 걸음씩 골목을 걷는다. 넘어질 뻔할 때마다 웃음이 터진다."],
     ["wom","(달려 나오며) 내 아들! 네가… 네 발로 걸어서 왔구나!"],
     ["crip","{n}, 오늘 일 잊지 않을게요. 당신은 내 첫 길동무예요."],
     {"set":{"h_crip":1}},{"set":{"hearts_add":1}}]},
  {"id":"old","name":"우물가 · 노인","desc":"리스트라의 옛이야기를 잘 아는 노인. 군중을 설득할 실마리를 얻을 수 있다","tag":"info",
   "scene":{"bg":"city","t":"day","place":"리스트라 우물가","cast":[["me",50],["old",108,"stand",-1]]},
   "steps":[["old","옛이야기가 있지. 제우스와 헤르메스가 사람 모습으로 이 고장을 찾아왔는데, 아무도 대접하지 않아서 벌을 받았다고."],
     ["old","그래서 다들 이번엔 놓치지 않으려는 게요. 두려워서 바치는 거지, 사랑해서가 아니오."],
     ["me","(두려워서… 그렇다면 신이 아니라 우리와 같은 사람이라는 걸 알려 주면 두려움이 풀릴지도 몰라.)"],
     {"set":{"know_myth":1}},[N,"실마리를 얻었어요. 나중에 군중을 설득하기가 쉬워져요."]]}]}}
# crip help adds heart: implement via a tiny 'if' after day? simpler: crip steps increment hearts by set trick not available -> use talk with count? use special: set hearts via inc step
day['day']['spots'][3]['steps']=day['day']['spots'][3]['steps'][:-2]+[{"inc":"hearts"},{"set":{"h_crip":1}}]
mid=[TOWN, [N,"제우스 신전 쪽에서 북소리가 들린다. 사제들이 황소와 화환을 준비하고 있다."],["barn","{n}, 제물이 준비되기까지 시간이 좀 있소. 저 사람들을 만나 봅시다. 해가 지기 전에."], day]
gate=seq[idx_dash-5:idx_dash]  # gate scene + lines leading into dash
dash=dict(seq[idx_dash]); dash['setKey']='dash'; dash['fastMax']=1
after_dash=[{"if":"h_priest=1","then":[[N,"사제가 머뭇거린 덕분에 아직 제물이 시작되지 않았다!"]],"else":[]},
  {"if":"dash=slow","then":[[N,"늦었다. 이미 황소의 목에 화환이 걸리고 칼이 들려 있다."]],"else":[[N,"제때 닿았다. 칼이 들리기 직전이다."]]},
  ["paul","여러분, 왜 이런 일을 하십니까!"],{"verse":"human"},
  {"talk":{"who":"man","title":"군중을 설득하라","need":3,"count":"crowd_ok","adj":[["dash=slow",1],["know_myth=1",-1],["h_priest=1",-1]],
    "rounds":[{"say":"신이 아니라면 저 앉은뱅이를 어떻게 일으켰단 말이오!",
       "cards":[["lystra.rise",2,"“두 발로 일어서시오”… 말은 저 사람이 했지만, 일으킨 분은 따로 계시다고?"],
                ["damascus.who",1,"예수? 처음 듣는 이름이오. 그분이 일으켰단 말이오?"],
                ["jerusalem.setapart",0,"따로 세운 사람이면 결국 신과 비슷한 것 아니오?"]]},
      {"say":"그럼 우리가 준비한 황소와 화환은 다 헛것이란 말이오? 신들이 노하시면 어쩌려고!",
       "cards":[["lystra.human",2,"…우리와 똑같은 사람이라고? 그러고 보니 저 사람도 땀을 흘리고 숨이 차 있군."],
                ["damascus.grace",1,"은총이라… 두려워서 바치는 게 아니라 받는 거라니, 이상한 말이군."],
                ["jerusalem.christian",0,"그리스도인? 그건 또 무슨 신이오?"]]}],
    "win":[["man","…알았소. 신이 아니라면 바칠 이유도 없지. 황소를 돌려보내시오!"]],
    "lose":[["man","무슨 소린지 모르겠소! …그래도 사도라는 분들이 이렇게까지 말리니 오늘은 그만두겠소."]]}},
  [N,"그들은 이렇게 말하면서 군중이 자기들에게 제물을 바치지 못하게 겨우 말렸다. (사도 14,18)"]]
stone=seq[idx_stone:idx_night]
night_head=[{"bg":"road","t":"night","place":"리스트라 성 밖","fx":None,"cast":[["me",48],["paul",78,"lie"],["barn",104]]},
  [N,"모두 돌아간 성 밖. 바오로는 움직이지 않는다."],
  {"if":"hearts>=1","then":[[N,"그런데 어둠 속에서 하나둘 사람들이 다가온다. 낮에 당신이 만났던 얼굴들이다."]],"else":[[N,"바르나바와 당신, 단둘뿐이다."]]},
  {"if":"h_tim=1","then":[{"add":[["tim",128,"stand",-1]]},["tim","아저씨… 죽은 거 아니죠? 할머니가 기도하라고 보냈어요."]],"else":[]},
  {"if":"h_crip=1","then":[{"add":[["crip",144,"stand",-1]]},["crip","오늘 아침엔 이분이 나를 일으켰어요. 이번엔 내가 곁에 있을게요."]],"else":[]},
  {"if":"h_potter=1","then":[{"add":[["potter",20,"stand",1]]},["potter","(등불을 들고) 그릇 장수도 끼워 주시오. 혼자 집에 있을 수가 없었소."]],"else":[]},
  {"if":"h_priest=1","then":[{"add":[["priest",160,"stand",-1]]},["priest","(멀찍이 서서) …나는 여기 없던 걸로 해 주시오. 그래도 이 사람이 일어나는 건 보고 싶소."]],"else":[]},
  ["barn","{n}, 둘러섭시다. 혼자 두지 맙시다."]]
night_rest=seq[idx_night+4:]  # after original barn line
L['seq']=head+mid+gate+[dash]+after_dash+stone+night_head+night_rest
open(p,'w').write(c[:st]+'Object.assign(STORY, '+json.dumps(obj,ensure_ascii=False,indent=1)+');\n')
for i,x in enumerate(L['seq']): print(i, json.dumps(x,ensure_ascii=False)[:110])
