curl -s -o /dev/null http://localhost:8769/index.html || (cd /home/claude/journey && setsid nohup python3 -m http.server 8769 >/dev/null 2>&1 & sleep 1)
