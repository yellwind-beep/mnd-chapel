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
- 미사곡 악보(자비송·거룩하시도다·신앙의 신비·주님의 기도·하느님의 어린양)는 **B안**(Verovio 조판, Leland 글꼴, 성가책식 '–' 줄표, 같은 마디의 임시표는 한 번만)을 쓴다. 그림은 도구 zip의 `mass/img/eng1~24.png`, 다시 그리는 도구는 zip 안 `score_b/` (음표 데이터 songs.py).
- 미사 자료 화면에는 앞으로 올 주일 중 가장 가까운 하나만 보인다 (더 앞선 주일은 미리 올려 두어도 숨겨짐).
- 미사 자료 화면(`files/index.html`)에 보편지향기도 관련 안내 문구는 넣지 않는다.
- 본문은 홈페이지 구글 시트의 `전례문 MMDD` 탭에서 온다. 탭이 없는 주일은 만들지 않고 기다린다.

## 첫 화면
- 성당마다 첫 화면 메뉴를 다르게 할 수 있다: `index.html` 의 `LAYOUT` (지금은 충일공소 `chungil`: 주요 기도+평화 기도를 '기도' 한 칸으로 묶고 '이번 주 질문' 칸).
- **이번 주 질문**(`/question/`, 자료 `question/data.json`): 매주 월요일 다음 주일 복음으로 질문 하나를 만들어 data.json 에 덧붙인다 (date·title·question·verse·cite, verse 는 그 주일 복음 본문에서 그대로 인용). 화면은 오늘 이전 가장 최근 주일 것을 보여 준다.
  - 화면은 두 갈래: **나에게 묻기**(위 묵상 카드) / **신부님께 묻기**(이름 없이 질문 보내기 → Apps Script `type:'question'` → 그 성당 시트 '질문' 탭, 새 질문 푸시 알림, 관리자 화면 '질문' 탭에서 확인·'답함' 표시). 답변 공개는 신부님이 고른 것만.
  - 신부님께 묻기 제목은 `question/ask.json` (date·ask). 매주 월요일 이번 주 질문을 만들 때, 다음 주일 ask 가 없으면 짧은 열린 질문 하나를 함께 덧붙인다 (예: "요즘 무엇을 찾고 있나요?").
- 첫 화면은 어떤 휴대폰에서도 **항상 한 화면**에 들어가야 한다 (360×640 ~ 430×932 확인).

## 배포
- main 에 push 하면 Vercel 이 자동 배포. 화면 파일을 바꾸면 `sw.js` 의 `CACHE` 번호를 하나 올린다.
- 새 화면은 먼저 `preview/` 에 만들어 보여 드리고, 확인 받은 뒤 실제 경로에 반영한다.

## 바오로의 길 게임 (game/)
- 원본과 도구는 `tools/game-dev/` (배포 제외, `.vercelignore`). 새 세션은 `bash tools/game-dev/bootstrap.sh` 부터. 자세한 절차는 `tools/game-dev/README.md`.
- 고친 뒤에는 `tools/game-dev/sync.sh` 로 원본을 저장소에 되돌려 놓고 함께 커밋한다.
