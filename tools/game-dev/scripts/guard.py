#!/usr/bin/env python3
"""여러 창 동시 작업 안전장치.

이 창의 원본(/home/claude/journey)이 저장소(tools/game-dev/journey)보다 뒤처져서,
배포(deploy_preview.py)나 저장(sync.sh)이 다른 창이 한 일을 되돌리는 것을 막는다.

  python3 guard.py pull          저장소 최신을 받고, 다른 창이 바꾼 파일을 이 창 원본에 합친다
  python3 guard.py check         배포·저장해도 되는지 확인 (문제가 있으면 끝 코드 1)
  python3 guard.py check --v 164 + 버전 번호가 이미 쓴 번호보다 큰지 확인
  python3 guard.py mark          지금 저장소 상태를 이 창 원본의 기준으로 기록 (커밋·push 뒤 sync.sh 가 부름)

기준(.base): 이 창 원본을 마지막으로 저장소와 맞춘 커밋. /home/claude/journey/.base 에 적는다.
  - 기준 뒤로 다른 창이 바꾼 파일을 이 창이 아직 받지 않았으면 → 멈춤 (pull 로 해결)
  - 같은 파일을 양쪽에서 고쳤으면 → 멈춤, 어느 파일인지 알려 줌 (직접 합쳐야 함)
"""
import os, sys, subprocess, re, glob, hashlib

R = '/home/claude/mnd-chapel'
SRC = '/home/claude/journey'
REL = 'tools/game-dev/journey'
BASE = os.path.join(SRC, '.base')
SKIP_DIRS = ('audio/', 'voice/', 'sfx/')          # 저장소 원본에 넣지 않는 무거운 소리 폴더
SKIP_END = ('.wav', '.pyc', '.base')


def git(*a, check=True):
    p = subprocess.run(['git', '-C', R, *a], capture_output=True)
    if check and p.returncode:
        sys.stderr.write(p.stderr.decode('utf8', 'replace'))
        raise SystemExit(f'git {" ".join(a)} 실패')
    return p.stdout


def skip(rel):
    return rel.startswith(SKIP_DIRS) or rel.endswith(SKIP_END) or '__pycache__' in rel


def blob(commit, rel):
    """커밋 안의 파일 내용(없으면 None)."""
    p = subprocess.run(['git', '-C', R, 'show', f'{commit}:{REL}/{rel}'], capture_output=True)
    return p.stdout if p.returncode == 0 else None


def local(rel):
    f = os.path.join(SRC, rel)
    return open(f, 'rb').read() if os.path.isfile(f) else None


def tree(commit):
    out = git('ls-tree', '-r', '--name-only', commit, '--', REL).decode()
    return {l[len(REL) + 1:] for l in out.splitlines() if l and not skip(l[len(REL) + 1:])}


def local_files():
    s = set()
    for root, _, fs in os.walk(SRC):
        for f in fs:
            rel = os.path.relpath(os.path.join(root, f), SRC)
            if not skip(rel):
                s.add(rel)
    return s


def read_base():
    return open(BASE).read().strip() if os.path.exists(BASE) else None


def write_base(c):
    open(BASE, 'w').write(c + '\n')


def fetch():
    git('fetch', '-q', 'origin', 'main')


def analyse(head):
    """기준·저장소(head)·이 창 원본을 비교. (받을 것, 겹침, 이 창만 고친 것)"""
    base = read_base()
    if not base:
        return None
    changed = set(git('diff', '--name-only', base, head, '--', REL).decode().split())
    changed = {c[len(REL) + 1:] for c in changed if not skip(c[len(REL) + 1:])}
    take, clash, mine = [], [], []
    for rel in sorted(changed | local_files()):
        L, H = local(rel), blob(head, rel)
        if L == H:
            continue
        if rel in changed:                       # 다른 창(또는 기준 뒤 커밋)이 바꾼 파일
            B = blob(base, rel)
            (take if L == B else clash).append(rel)
        else:
            mine.append(rel)
    return take, clash, mine


def cmd_pull():
    if git('status', '--porcelain', '--untracked-files=no').strip():
        print('저장소에 커밋하지 않은 변경이 있어요. 먼저 커밋하거나 정리한 뒤 다시 하세요.')
        git('status', '--short', '--untracked-files=no'); return 1
    fetch(); git('pull', '-q', '--rebase', 'origin', 'main')
    head = git('rev-parse', 'HEAD').decode().strip()
    if not read_base():
        # 기준이 없으면: 이 창에서 고친 게 없다고 볼 수 없으니, 다른 파일만 알려 주고 저장소 것으로 맞추지 않는다
        diff = [rel for rel in sorted(tree(head) | local_files()) if local(rel) != blob(head, rel)]
        if not diff:
            write_base(head); print('기준을 새로 기록했어요:', head[:7]); return 0
        print('이 창 원본에 기준(.base)이 없어요. 저장소와 다른 파일:')
        for d in diff[:40]: print('  ', d)
        print('이 창에서 고친 것이 없으면: python3 guard.py pull --take-all  (저장소 것으로 모두 맞춤)')
        if '--take-all' in sys.argv:
            for d in diff: put(d, blob(head, d))
            write_base(head); print('저장소 것으로 맞추고 기준을 기록했어요.'); return 0
        return 1
    take, clash, mine = analyse(head)
    for rel in take:
        put(rel, blob(head, rel))
    if take: print('다른 창이 바꾼 파일을 받았어요:', ', '.join(take))
    if mine: print('이 창에서만 고친 파일(그대로 둠):', ', '.join(mine))
    if clash:
        print('⚠ 양쪽에서 같은 파일을 고쳤어요. 직접 합친 뒤 python3 guard.py mark 하세요:')
        for c in clash:
            t = os.path.join(SRC, c + '.theirs'); open(t, 'wb').write(blob(head, c) or b'')
            print(f'   {c}  (저장소 판: {c}.theirs)')
        return 1
    write_base(head); print('최신으로 맞췄어요. 기준:', head[:7]); return 0


def put(rel, data):
    f = os.path.join(SRC, rel)
    if data is None:
        if os.path.exists(f): os.remove(f)
        return
    os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(data)


def used_versions():
    vs = set()
    for d in ('game', 'preview/game'):
        for p in glob.glob(f'{R}/{d}/**/*-[0-9]*.js', recursive=True):
            m = re.search(r'-(\d+)\.js$', p); vs.add(int(m.group(1))) if m else None
        for p in glob.glob(f'{R}/{d}/**/index.html', recursive=True):
            vs |= {int(x) for x in re.findall(r'\?v=(\d+)"', open(p, encoding='utf8').read())}
    return vs


def cmd_check():
    fetch()
    head, up = git('rev-parse', 'HEAD').decode().strip(), git('rev-parse', 'origin/main').decode().strip()
    bad = []
    if subprocess.run(['git', '-C', R, 'merge-base', '--is-ancestor', up, head]).returncode != 0:
        bad.append('다른 창이 main 에 새로 올린 것이 있어요 → python3 tools/game-dev/scripts/guard.py pull')
    a = analyse(head)
    if a is None:
        bad.append('이 창 원본에 기준(.base)이 없어요 → python3 tools/game-dev/scripts/guard.py pull')
    else:
        take, clash, _ = a
        if take: bad.append('다른 창이 바꾼 파일을 아직 안 받았어요(이대로 하면 되돌아감): ' + ', '.join(take) + ' → guard.py pull')
        if clash: bad.append('양쪽에서 고친 파일: ' + ', '.join(clash) + ' → 직접 합친 뒤 guard.py mark')
    if '--v' in sys.argv:
        v = int(sys.argv[sys.argv.index('--v') + 1]); top = max(used_versions() or {0})
        if v <= top: bad.append(f'버전 {v} 은 이미 쓴 번호예요(지금까지 가장 큰 번호 {top}) → {top + 1} 이상으로')
    if bad:
        print('⛔ 멈춤 — 다른 창의 작업을 덮어쓸 수 있어요:'); [print('  -', b) for b in bad]
        print('  (정말 괜찮으면 끝에 --force)'); return 1
    print('안전 확인 통과'); return 0


def cmd_mark():
    head = git('rev-parse', 'HEAD').decode().strip()
    for f in glob.glob(SRC + '/**/*.theirs', recursive=True): os.remove(f)
    write_base(head); print('기준을 기록했어요:', head[:7]); return 0


if __name__ == '__main__':
    c = sys.argv[1] if len(sys.argv) > 1 else 'check'
    if '--force' in sys.argv and c == 'check':
        print('안전 확인을 건너뜀(--force)'); sys.exit(0)
    sys.exit({'pull': cmd_pull, 'check': cmd_check, 'mark': cmd_mark}[c]())
