#!/bin/bash
# 고친 원본(/home/claude/journey)과 도구를 저장소에 되돌려 놓는다. 배포 커밋 전에 실행.
R=/home/claude/mnd-chapel; D=$R/tools/game-dev
# 안전장치: 이 창 원본이 뒤처졌으면(다른 창이 바꾼 파일을 아직 안 받았으면) 멈춘다. 정말 괜찮으면 bash sync.sh --force
if [ "${1:-}" != "--force" ]; then python3 $D/scripts/guard.py check || exit 1; fi
python3 - <<'PY'
import shutil
shutil.rmtree('/home/claude/mnd-chapel/tools/game-dev/journey', ignore_errors=True)
shutil.copytree('/home/claude/journey','/home/claude/mnd-chapel/tools/game-dev/journey', ignore=shutil.ignore_patterns('audio','voice','sfx','__pycache__','*.wav','.base','*.theirs'))
PY
cp /home/claude/shell_e2e.py $D/tests/ 2>/dev/null
cp /home/claude/newch/*.py $D/scripts/newch/ 2>/dev/null; cp /home/claude/rhythm/map*.py $D/scripts/rhythm/ 2>/dev/null
echo synced
