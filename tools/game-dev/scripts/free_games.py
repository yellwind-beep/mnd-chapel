#!/usr/bin/env python3
"""놀이마다 '비어 있는지'(작업 창·정기 점검이 그 놀이를 골라 고쳐도 되는지) 알려 준다.

  python3 tools/game-dev/scripts/free_games.py          놀이별로 비어 있음 / 막힘(안 합친 브랜치 이름)
  python3 tools/game-dev/scripts/free_games.py --free   비어 있는 놀이 이름만 한 줄에

브랜치 game/<놀이>·game/<놀이>-* (여러 놀이를 고친 game/auto-* 는 그 브랜치가 고친 놀이들에) 마다:
  1) 그 놀이 파일이 main 의 그 파일 기록 어딘가와 똑같으면 → 합쳐짐
  2) tools/game-dev/merged_branches.txt 에 '브랜치 이름 + 지금 마지막 커밋'이 적혀 있으면 → 합쳐짐(섞어 합쳤거나 다른 판에 이미 들어감)
  둘 다 아니면 그 놀이는 막힘.
"""
import os, re, subprocess, sys

R = '/home/claude/mnd-chapel'
J = 'tools/game-dev/journey/story/minis'


def git(*a):
    return subprocess.run(['git', '-C', R, *a], capture_output=True, text=True).stdout.strip()


git('fetch', '-q', 'origin', 'main', '+refs/heads/game/*:refs/remotes/origin/game/*')
closed = {}
mf = os.path.join(R, 'tools/game-dev/merged_branches.txt')
if os.path.exists(mf):
    for line in open(mf, encoding='utf8'):
        m = re.match(r'\s*(game/\S+)\s+([0-9a-f]{6,40})', line)
        if m: closed[m.group(1)] = m.group(2)

games = sorted(f[:-3] for f in os.listdir(os.path.join(R, J)) if f.endswith('.js') and not f.startswith('_'))
hist = {}
def main_blobs(path):
    if path not in hist:
        hist[path] = {git('rev-parse', f'{c}:{path}') for c in git('log', '--format=%h', 'origin/main', '--', path).split()}
    return hist[path]

blocked = {g: [] for g in games}
for ref in git('branch', '-r', '--format=%(refname:short)').split():
    if not ref.startswith('origin/game/'): continue
    br = ref[len('origin/'):]
    tip = git('rev-parse', ref)
    if br in closed and tip.startswith(closed[br]): continue
    base = git('merge-base', 'origin/main', ref)
    for path in git('diff', '--name-only', base, ref, '--', J + '/').split():
        g = os.path.basename(path)[:-3]
        if g not in blocked: continue
        b = git('rev-parse', f'{ref}:{path}')
        if b and b not in main_blobs(path): blocked[g].append(br)

if '--free' in sys.argv:
    print(' '.join(g for g in games if not blocked[g]))
else:
    for g in games:
        print(f'{g:9s} ' + ('비어 있음' if not blocked[g] else '막힘: ' + ', '.join(sorted(set(blocked[g])))))
