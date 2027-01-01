# 군종교구 성당 앱 (mndchapel.kr) — 작업 규칙

## 미사 자료(군종병용 PPT·PDF) 올리기 — 올리는 곳은 하나
- 미사 자료는 **`tools/publish_mass.py` 로만** 올린다. `files/` 폴더나 `files/list.json` 을 손으로 고치지 않는다.
  - `python3 tools/publish_mass.py "<MMDD 전례일 폴더>"` → 확인·복사·목록 갱신 → commit/push
  - 배포 전 점검: `python3 tools/publish_mass.py --check`
- **보편지향기도는 4개 모두** 들어간 배포용만 올린다 (스크립트가 4개 미만이면 멈춤).
  - 국방부 성당에서 실제로 쓰는 판(1·3번만)과 배포용은 다르다. 1·3번 판은 앱에 올리지 않는다.
  - 1·3번 판의 디자인 페이지에 2·4번을 같은 모양으로 넣으려면 `tools/add4.py <art 폴더> <시트 JSON>` (미사 PPT 자동화 도구의 art 폴더에 쓴다) 뒤 PDF·PPTX를 다시 뽑는다.
- 파일 이름: `MMDD 전례일 반주.pptx/.pdf`, `MMDD 전례일 반주없음.pptx/.pdf` (4개)만 폴더에 두면 된다.
  - 셋째 판 **미사곡없음**(반주판에서 미사곡 악보 — 자비송·거룩하시도다·신앙의 신비·주님의 기도·하느님의 어린양 — 만 반주없음판의 말로 하는 쪽으로 바꾼 것, 성가 번호는 그대로)은 `publish_mass.py` 가 **자동으로 만들어 함께 올린다** (`tools/make_nomass.py`, python-pptx·pypdf 필요). 따로 만들지 않는다.
  - 이미 올린 주일을 고쳐 다시 올려도 미사곡없음 판이 새 파일로 다시 만들어진다.
- **매주 월요일 자동**: `python3 tools/weekly_mass.py` 가 앞으로 올 주일 2개의 반주·반주없음 판(보편지향기도 4개)을 만들어 `publish_mass.py` 로 올릴 준비를 한다 (도구: `tools/mass_toolkit/mass_toolkit.zip`). 이미 올라간 주일은 건너뛰고, 시트에 빠진 항목(특히 보편지향기도)이 있으면 그 주일은 기다렸다가 다음 월요일에 만든다. 그 뒤 commit/push.
- 독서·복음에 **짧은 독서**(굿뉴스의 <또는> 뒤 같은 책의 짧은 판)가 있는 날은 앱에 **긴 독서판(기본)과 짧은 독서판 두 가지**를 올린다 (`tools/short_readings.js`, weekly_mass.py 가 자동으로: 긴 독서판 `publish_mass.py <폴더>` 뒤 짧은 독서판 `publish_mass.py <폴더> --variant short` → `files/날짜/short/`, 목록의 `short`). 미사 자료 화면에서 '긴 독서 / 짧은 독서'를 골라 받는다.
- 반주판의 대영광송은 **신상옥 안드레아 대영광송**(야훼이레 26번)을 B안으로 조판한 악보(`tools/mass_toolkit/gloria/gloria_00~13.png`, 쪽 나눔 `layout.json`)로 넣는다.
- **우리 공소용**(국방부 성당): 보편지향기도 1·3번만, 짧은 독서가 있으면 짧은 독서로, **PDF만**(반주·반주없음). `python3 tools/weekly_mass.py --gongso` 로 다음 주일 것을 만들고 매주 월요일 메일로 보낸다 (앱에는 올리지 않음).
- 슬라이드 글은 **어절(띄어쓰기) 단위로만 줄을 바꾼다** — 한 낱말이 두 줄로 갈라지지 않게 (도구 zip 의 `mass/project/deck.css` 에 `word-break:keep-all`). 새로 넣는 쪽(묵상·악보 등)도 이 규칙을 따른다.
- 미사곡 악보(자비송·거룩하시도다·신앙의 신비·주님의 기도·하느님의 어린양)는 **B안**(Verovio 조판, Leland 글꼴, 성가책식 '–' 줄표, 같은 마디의 임시표는 한 번만)을 쓴다. 그림은 도구 zip의 `mass/img/eng1~24.png`, 다시 그리는 도구는 zip 안 `score_b/` (음표 데이터 songs.py).
- 영성체 후 묵상 제목 쪽 뒤에 **청년 1분 묵상** 두 쪽("지금부터 1분, 조용히 머무르겠습니다 / 하느님, 저 요즘 이렇습니다…", "방금 여러분이 한 것이 기도입니다")을 넣는다 (`weekly_mass.py` 의 `add_meditation`, 모든 판).
- 미사 자료 화면에는 앞으로 올 주일 중 가장 가까운 하나만 보인다 (더 앞선 주일은 미리 올려 두어도 숨겨짐).
- 미사 자료 화면(`files/index.html`)에 보편지향기도 관련 안내 문구는 넣지 않는다.
- 본문은 홈페이지 구글 시트의 `전례문 MMDD` 탭에서 온다. 탭이 없는 주일은 만들지 않고 기다린다.

## 첫 화면
- 성당마다 첫 화면 메뉴를 다르게 할 수 있다: `index.html` 의 `LAYOUT` (지금은 충일공소 `chungil`: 주요 기도+평화 기도를 '기도' 한 칸으로 묶고 '이번 주 질문' 칸).
- **이번 주 질문**(`/question/`, 자료 `question/data.json`): 매주 월요일 다음 주일 복음으로 질문 하나를 만들어 data.json 에 덧붙인다 (date·title·question·verse·cite, verse 는 그 주일 복음 본문에서 그대로 인용). 화면은 오늘 이전 가장 최근 주일 것을 보여 준다.
  - 화면은 두 갈래: **나에게 묻기**(위 묵상 카드) / **신부님께 묻기**(이름 없이 질문 보내기 → Apps Script `type:'question'` → 그 성당 시트 '질문' 탭, 새 질문 푸시 알림, 관리자 화면 '질문' 탭에서 확인·'답함' 표시). 답변 공개는 신부님이 고른 것만.
  - 신부님께 묻기 제목은 `question/ask.json` (date·ask). 매주 월요일 이번 주 질문을 만들 때, 다음 주일 ask 가 없으면 짧은 열린 질문 하나를 함께 덧붙인다 (예: "요즘 무엇을 찾고 있나요?").
- 첫 화면은 어떤 휴대폰에서도 **항상 한 화면**에 들어가야 한다 (360×640 ~ 430×932 확인).

## 본당 신부님 요청사항
- 관리자 화면(`admin/`) 아래 '홈페이지 요청사항' 칸 → Apps Script 관리자 action `request` → 중앙 시트 '요청사항' 탭 (접수일시|성당아이디|성당이름|요청|처리상태|처리내용|처리일시). 처리상태: 새 요청 / 확인 중 / 반영함 / 어려움.
- 영내에 있는 성당의 주소·지도는 출입하는 위병소(정문)나 그 인근 주소로 넣는다. 출입 신청 방법 같은 세부 출입 정보는 홈페이지(공개)에 올리지 않는다 — 요청에 들어 있어도 '확인 중'으로 두고 정천진 신부님께 묻는다.
- 매일 05:47 예약 작업이 '새 요청'을 처리: 그 성당 시트 내용(공지·미사시간·미사변경·기본정보)은 바로 반영, 화면·기능·여러 성당에 영향·애매한 것은 '확인 중'으로 두고 정천진 신부님께 메일(yellwind@naver.com).

## 성당 목록
- 중앙 시트 '성당목록' 탭: 아이디|성당이름|시트주소|상담이메일|군|공유계정|공유상태|군종교구코드|미사자동|관리자비밀번호|주임신부|세례명|신부님 휴대폰(비공개)|부대. '부대'는 성당 고르기 창에서 이름 아래 보이고 검색에도 쓰인다. 휴대폰 칸은 홈페이지에 내보내지 않는다.
- 성당 이름은 군마다 겹칠 수 있다(예: 칠성대 — 공군 평택/육군 대전). 새 성당은 군종교구 사제단 자료의 소속 부대로 확인한다. 관리자 공유계정은 테스터 등록 이메일 기준.

## 배포
- main 에 push 하면 Vercel 이 자동 배포. 화면 파일을 바꾸면 `sw.js` 의 `CACHE` 번호를 하나 올린다.
- 새 화면은 먼저 `preview/` 에 만들어 보여 드리고, 확인 받은 뒤 실제 경로에 반영한다.

## 바오로의 길 게임 (game/)
- 원본과 도구는 `tools/game-dev/` (배포 제외, `.vercelignore`). 새 세션은 `bash tools/game-dev/bootstrap.sh` 부터. 자세한 절차는 `tools/game-dev/README.md`.
- 고친 뒤에는 `tools/game-dev/sync.sh` 로 원본을 저장소에 되돌려 놓고 함께 커밋한다.

### 여러 창에서 동시에 작업하기 (놀이 하나 = 파일 하나)
- 놀이마다 파일 하나: 원본 `tools/game-dev/journey/story/minis/<놀이이름>.js` → 배포되면 `preview/game/story/minis/<놀이이름>.js`, `game/story/minis/<놀이이름>.js`.
  - 작은 놀이는 `PaulMinis.<이름> = (A) => …`(공통 도구 `minis/_kit.js` 의 `PaulKit`), 큰 화면 놀이(dash·carry·sneak·leak·lamps·doubt·basket)는 `PaulBig.<이름> = (X) => …`(X = story.js 큰 화면 틀이 넘기는 살아 있는 값: `X.miss`, `X.FS`, `X.loopW` …).
  - 이야기 속 넣을 자리는 그 놀이 파일 안의 `PAUL_MINI_AT.<장>` 에 적는다.
  - **놀이 정보도 그 놀이 파일 끝에** `PAUL_MINI_META.<이름> = { name, alias, rank, kind, land, side, music, sfx, thumb, screen, t, order }` 로 적는다(뜻은 파일 안 설명). 앨범 이름·태그·썸네일, 명예의 전당, 순위(점수/시간), 시작 음악·효과음, 가로 큰 화면, 관리자 화면 목록을 공통 파일이 여기서 읽는다. 큰 화면 놀이는 `PaulBig.<이름>` 만 있으면 저절로 큰 화면 틀로 간다.
  - 그래서 **새 놀이 = 놀이 파일 하나**(+ 그림·소리 파일). index 두 곳의 놀이 파일 목록과 `story/minis/meta.json` 은 배포할 때 `tools/game-dev/scripts/minis_build.py` 가 저절로 만든다(작업 창은 시험할 때 돌려 보되 index.html 은 커밋하지 않음). 순위 놀이면 순위 서버(Apps Script)의 점수게임_·최소초·최대점 한 줄만 총괄 창이 넣는다.
  - 놀이 파일 이름에는 버전 번호를 넣지 않는다. 불러올 때 `?v=번호` 로 붙인다(`deploy_preview.py` 가 바꿔 씀).
- **작업 창**(놀이 하나를 맡은 창):
  - 최신 main 에서 새 브랜치 `game/<놀이이름>-<월일>`(예: `game/basket-1230`, 같은 날 또 하면 `-1230b`) 을 만들어 맡은 놀이 파일만 고친다. 고친 원본을 미리 보이고 싶으면 같은 파일을 `preview/game/story/minis/<놀이이름>.js` 에도 복사할 수 있다(그 파일 하나만).
  - main 에 직접 push 하지 않는다. 브랜치를 push 하고 총괄 창(또는 신부님)에게 알린다.
  - 공통 파일(story.js, chapters.js, short*.js, shell.js, index.html, minis/_kit.js, sw.js, LOG.md)과 버전 번호는 건드리지 않는다. 공통 파일을 바꿔야 하면 총괄 창에 부탁한다.
- **브랜치가 '비어 있는지'(작업 창이 그 놀이를 고를 수 있는지)**: 브랜치는 지우지 않아도 된다(이 작업 환경에서는 원격 브랜치를 지울 수 없음). 그 놀이의 `game/<놀이이름>`·`game/<놀이이름>-*` 브랜치마다 놀이 파일(`tools/game-dev/journey/story/minis/<놀이이름>.js`)이 main 의 그 파일 기록 어딘가와 같으면(=이미 합쳐짐) 비어 있는 것으로 본다. 아직 합쳐지지 않은 브랜치가 하나라도 있으면 그 놀이는 고르지 않는다.
  - 확인은 **`python3 tools/game-dev/scripts/free_games.py`** 로 한다(놀이마다 '비어 있음' / '막힘: 브랜치'. `--free` 는 비어 있는 놀이 이름만). 속으로는: 브랜치 파일 `git rev-parse origin/game/X:<파일>` 이 `git log --format=%h origin/main -- <파일>` 의 어느 커밋 `git rev-parse <커밋>:<파일>` 과 같은지 본다.
  - 양쪽 변경을 섞어 합쳤거나(파일이 똑같지 않음), 다른 브랜치·판에 같은 고침이 이미 들어간 브랜치는 총괄 창이 **`tools/game-dev/merged_branches.txt`** 에 '브랜치 이름 마지막커밋 # 까닭'을 적는다. 그 브랜치에 새 커밋이 생기면 다시 막힘으로 본다.
- **총괄 창**(공통 파일·배포 담당):
  - **총괄 창은 한 번에 하나만** 연다. 공통 파일(story.js, chapters, sw.js 등)과 버전 번호는 총괄 창만 고친다.
  - 합치기 전에 `python3 tools/game-dev/scripts/guard.py pull` 로 최신 main 을 받고 다른 창이 바꾼 파일을 이 창 원본(/home/claude/journey)에 합친다(`git pull` 만 하면 원본은 옛것 그대로라 배포 때 되돌아감). 브랜치를 합친 뒤 전체 놀이가 열리는지 확인한다: `python3 /tmp/mt3.py`(새 놀이 15개), 큰 화면 봇(`/tmp/run.py`·`bridge2.py`·`board2.py`·`stairs.py`·`leakbot.py`·`doubt.py`), `python3 /tmp/gd4.py <장>`(15장), `python3 /tmp/allpages.py`.
  - 확인한 뒤에만 `deploy_preview.py` → sw.js 번호(실제 게임일 때) → sync.sh → 커밋 → main 에 push → `guard.py mark` 한다.
  - **안전장치**: `deploy_preview.py`·`sync.sh` 는 먼저 `guard.py check` 를 돌려, 다른 창이 main 에 새로 올렸거나 이 창 원본이 다른 창의 고침을 아직 안 받았거나 같은 파일을 양쪽에서 고쳤거나 버전 번호가 이미 쓴 번호면 멈춘다. 멈추면 안내대로 `guard.py pull`(양쪽에서 고친 파일은 `<파일>.theirs` 를 보고 직접 합친 뒤 `guard.py mark`). `--force` 는 신부님 확인을 받은 때만.
  - 미리보기에는 실제 게임과 **다른** 소리 파일(audio·voice·sfx)만 들어간다. 같은 파일은 `vercel.json` 이 `/game/` 의 것을 내보낸다(미리보기에 파일이 있으면 그것이 먼저).
- **알림**(신부님이 휴대폰으로 확인): 일이 끝나면 `PushNotification` 도구로 한 줄 알림을 보낸다(200자 안, 쉬운 말, 첫머리에 놀이 이름).
  - 작업 창: 브랜치를 push 한 뒤 — 예: "의심 풀기 고침 완료: game/doubt-1230 브랜치에 올림. 총괄 창에서 합치면 반영돼요."
  - 총괄 창: 미리보기·실제 게임에 배포한 뒤 — 예: "v143 실제 게임 반영: 의심 풀기·바구니 내리기 합침."
  - 막혀서 신부님 결정이 필요할 때도 보낸다. 중간 진행 상황은 보내지 않는다.
