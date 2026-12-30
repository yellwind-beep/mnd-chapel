# 바오로의 길 — 게임 개발 메모 (배포되지 않음)

- 원본: 이 폴더의 `journey/` (소리 파일 audio·voice·sfx 는 `game/` 에 있는 것을 씀)
- 실제 게임: `game/` (https://mndchapel.kr/game/), 미리보기: `preview/game/`, 리듬 전용: `/rhythm/` → `/game/?rhythm=1`
- 새 세션: `bash tools/game-dev/bootstrap.sh` → 원본이 `/home/claude/journey` 에, 테스트가 `/tmp/` 에, 서버가 :8769 에 뜬다.

## 구조
- `journey/story/chapters.js`: 15장 이야기 데이터(`const STORY` JSON + 뒤쪽 `Object.assign(STORY, …)` 블록에 3~6장). 편집은 `scripts/newch/stj.py`(load/save/find/talk).
- `journey/story/story.js`: 이야기 엔진(장면, 하루 일과 dayStep, 말씀 카드 talkStep, 엔딩 recallStep, 미니게임 틀 play: rhythm·sort 는 안에, 나머지는 놀이 파일).
- `journey/story/minis/`: 놀이 하나 = 파일 하나. `_kit.js`(공통 도구·끼워 넣기, 총괄만), 작은 놀이 `PaulMinis.<이름>`, 큰 화면 놀이 `PaulBig.<이름>(X)`. 여러 창 작업 규칙은 저장소 CLAUDE.md '여러 창에서 동시에 작업하기'.
- `journey/shell.js`: 첫 화면, 오늘의 친구, 이동 화면, 여정 배지(badges/tierOf), 앨범, 기록 옮기기.
- 리듬 악보: `journey/rhythm/*.json` (map5.py 로 생성, demucs 스템 필요).

## 점검 (서버 :8769)
- `python3 /tmp/gd4.py damascus,jerusalem,...,rome` — 15장 끝까지, 미니게임 실행 목록
- `python3 /home/claude/shell_e2e.py http://localhost:8769/index.html [장수]` — 처음부터 이어서(느림, 4장 정도 권장)
- `python3 /tmp/allpages.py` — 페이지 19개 불러오기
- `python3 /tmp/dt.py <장> "" best|worst` — 하루 일과·카드 대화 봇, `/tmp/rhy6.py <장들> 0.95 <0|1|2>` — 리듬 봇
- 서버가 죽으면 `bash /home/claude/srv.sh`

## 배포
0. `python3 tools/game-dev/scripts/guard.py pull` — 최신 main + 다른 창이 바꾼 파일을 원본에 합침 (기준 커밋은 원본의 `.base`)
1. `python3 /home/claude/deploy_preview.py <V>` (미리보기) → `python3 /home/claude/deploy_preview.py <V> /home/claude/mnd-chapel/game` (실제)
   - 먼저 `guard.py check --v <V>` 로 안전 확인, `minis_build.py` 로 놀이 파일 목록·`meta.json` 을 새로 만든다. 미리보기에는 실제 게임과 다른 소리 파일만 복사.
   - `/home/claude/deploy_preview.py` 는 `tools/game-dev/scripts/deploy_preview.py` 를 가리키는 바로가기(도구는 저장소 안에서 바로 고친다).
2. `sw.js` 의 `chapel-vNN` 번호 하나 올리기
3. `bash tools/game-dev/sync.sh` 후 커밋: `git -c user.name=yellwind-beep -c user.email=yellwind-beep@users.noreply.github.com commit`
4. `git -c push.negotiate=true push origin HEAD:main` (거부되면 `git -c pull.rebase=true pull origin main` 후 다시)
5. `python3 tools/game-dev/scripts/guard.py mark` — 지금 커밋을 원본의 기준으로 기록
- 버전 번호 V 는 `game/story/` 안 `chapters-V.js` 의 가장 큰 수 + 1.
