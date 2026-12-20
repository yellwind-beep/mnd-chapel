#!/bin/bash
# 고친 원본(/home/claude/journey)과 도구를 저장소에 되돌려 놓는다. 배포 커밋 전에 실행.
R=/home/claude/mnd-chapel; D=$R/tools/game-dev
python3 - <<'PY'
import shutil
shutil.rmtree('/home/claude/mnd-chapel/tools/game-dev/journey', ignore_errors=True)
shutil.copytree('/home/claude/journey','/home/claude/mnd-chapel/tools/game-dev/journey', ignore=shutil.ignore_patterns('audio','voice','sfx','__pycache__','*.wav'))
PY
cp /home/claude/deploy_preview.py /home/claude/srv.sh $D/scripts/ 2>/dev/null; cp /home/claude/shell_e2e.py $D/tests/ 2>/dev/null
cp /home/claude/newch/*.py $D/scripts/newch/ 2>/dev/null; cp /home/claude/rhythm/map*.py $D/scripts/rhythm/ 2>/dev/null
echo synced
