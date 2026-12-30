#!/bin/bash
# 새 세션에서 게임 개발 환경을 다시 세운다. 저장소: /home/claude/mnd-chapel
set -u
R=/home/claude/mnd-chapel; D=$R/tools/game-dev
mkdir -p /home/claude/journey
cp -r $D/journey/. /home/claude/journey/
# 무거운 소리 파일은 배포본(game/)에 있는 것을 그대로 쓴다
for d in audio voice sfx; do rm -rf /home/claude/journey/$d; cp -r $R/game/$d /home/claude/journey/$d; done
# 미리보기에만 있는 곡(예: wall.mp3)도 받아 둔다(없으면 미리보기 배포 때 빠짐)
# 미리보기에는 실제 게임과 '다른' 소리 파일만 있으니(새 곡·고친 곡), 실제 게임 것 위에 덮어쓴다
for d in audio voice sfx; do [ -d $R/preview/game/$d ] && cp -r $R/preview/game/$d/. /home/claude/journey/$d/; done
# 안전장치 기준: 지금 원본은 저장소 그대로이므로 지금 커밋을 기준으로 적는다
git -C $R rev-parse HEAD > /home/claude/journey/.base
ln -sf $D/scripts/deploy_preview.py /home/claude/deploy_preview.py; ln -sf $D/scripts/guard.py /home/claude/guard.py; cp $D/scripts/srv.sh /home/claude/; cp $D/tests/shell_e2e.py /home/claude/
mkdir -p /home/claude/newch /home/claude/rhythm; cp $D/scripts/newch/*.py /home/claude/newch/; cp $D/scripts/rhythm/*.py /home/claude/rhythm/
cp $D/tests/*.py /tmp/
# 브라우저: 테스트는 /usr/bin/google-chrome 을 쓴다
if [ ! -x /usr/bin/google-chrome ]; then
  python3 -c "import playwright" 2>/dev/null || pip install -q --break-system-packages playwright
  python3 -m playwright install --with-deps chromium >/dev/null 2>&1
  C=$(ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome 2>/dev/null | head -1); [ -n "$C" ] && ln -sf "$C" /usr/bin/google-chrome
fi
(bash /home/claude/srv.sh >/dev/null 2>&1 &)
echo "ready: source=/home/claude/journey server=http://localhost:8769"
