import os,shutil,re,sys,glob,subprocess,filecmp
# 쓰는 법: python3 deploy_preview.py <버전> [실제 게임 폴더] [--force]
#   먼저 안전장치(guard.py)로 이 창 원본이 뒤처져 다른 창의 작업을 되돌리지 않는지, 버전 번호가 새 번호인지 확인한다.
FORCE='--force' in sys.argv; ARGS=[a for a in sys.argv[1:] if a!='--force']
V=ARGS[0]; SRC='/home/claude/journey'; DST=ARGS[1] if len(ARGS)>1 else '/home/claude/mnd-chapel/preview/game'
LIVE='/home/claude/mnd-chapel/game'; PREVIEW=os.path.realpath(DST)!=os.path.realpath(LIVE)
G=os.path.join(os.path.dirname(os.path.realpath(__file__)),'guard.py')
if not FORCE and subprocess.run([sys.executable,G,'check','--v',V]).returncode: sys.exit(1)
# 놀이 파일 목록(index 두 곳)과 놀이 정보 모음(story/minis/meta.json)을 놀이 파일에서 새로 만든다
subprocess.run([sys.executable,os.path.join(os.path.dirname(G),'minis_build.py'),SRC],check=True)
shutil.rmtree(DST); os.makedirs(DST+'/story')
def cp(a,b): shutil.copy(os.path.join(SRC,a),os.path.join(DST,b))
for f in ['world-geo','world','frames','dex','shell']: cp(f+'.js',f'{f}-{V}.js')
for f in ['story','chapters','short','short-edit']:
    if os.path.exists(f'{SRC}/story/{f}.js'): cp(f'story/{f}.js',f'story/{f}-{V}.js')
h=open(SRC+'/index.html').read()
for f in ['world-geo','world','frames','dex','shell']: h=h.replace(f'src="{f}.js"',f'src="{f}-{V}.js"')
h=h.replace('src="story/chapters.js"',f'src="story/chapters-{V}.js"').replace('src="story/short.js"',f'src="story/short-{V}.js"').replace('src="story/short-edit.js"',f'src="story/short-edit-{V}.js"'); open(DST+'/index.html','w').write(h)
s=open(SRC+'/story/index.html').read().replace('src="chapters.js"',f'src="chapters-{V}.js"').replace('src="story.js"',f'src="story-{V}.js"').replace('src="short.js"',f'src="short-{V}.js"').replace('src="short-edit.js"',f'src="short-edit-{V}.js"'); open(DST+'/story/index.html','w').write(s)
for i in '1234':
    os.makedirs(f'{DST}/ch{i}')
    for f in ['data','art','game']: cp(f'ch{i}/{f}.js',f'ch{i}/{f}-{V}.js')
    t=open(f'{SRC}/ch{i}/index.html').read()
    for f in ['data','art','game']: t=re.sub(rf'src="{f}(-\d+)?\.js"',f'src="{f}-{V}.js"',t)
    open(f'{DST}/ch{i}/index.html','w').write(t)
# 놀이 파일: 이름에 버전을 넣지 않고 그대로 복사, 불러올 때 ?v=버전 (story/minis/<놀이>.js)
if os.path.isdir(SRC+'/story/minis'): shutil.copytree(SRC+'/story/minis',DST+'/story/minis')
def snd(d):
    # 실제 게임(game/)과 내용이 같은 소리 파일은 미리보기에 복사하지 않는다.
    # 미리보기 주소로 오는 요청은 파일이 없으면 vercel.json 이 /game/<d>/ 의 같은 파일로 돌려준다.
    if not PREVIEW: shutil.copytree(SRC+'/'+d,DST+'/'+d); return
    n=0
    for root,_,fs in os.walk(SRC+'/'+d):
        for f in fs:
            a=os.path.join(root,f); rel=os.path.relpath(a,SRC); l=os.path.join(LIVE,rel)
            if os.path.isfile(l) and filecmp.cmp(a,l,shallow=False): continue
            os.makedirs(os.path.dirname(os.path.join(DST,rel)),exist_ok=True); shutil.copy(a,os.path.join(DST,rel)); n+=1
    print(f'{d}: 실제 게임과 다른 파일 {n}개만 미리보기에 둠')
snd('audio')
shutil.copy(SRC+'/music.js',DST+'/music.js')
shutil.copy(SRC+'/hero.png',DST+'/hero.png')
shutil.copy(SRC+'/finale.png',DST+'/finale.png')
shutil.copy(SRC+'/faces.js',DST+'/faces.js')
shutil.copy(SRC+'/armor.js',DST+'/armor.js')
shutil.copy(SRC+'/sfx.js',DST+'/sfx.js')
snd('sfx')
shutil.copytree(SRC+'/bg',DST+'/bg')
if os.path.isdir(SRC+'/admin'): shutil.copytree(SRC+'/admin',DST+'/admin')
shutil.copy(SRC+'/voice.js',DST+'/voice.js')
snd('voice')
shutil.copytree(SRC+'/tex',DST+'/tex')
shutil.copytree(SRC+'/rhythm',DST+'/rhythm')
shutil.copytree(SRC+'/faces',DST+'/faces')
if os.path.exists(DST+'/spr'): shutil.rmtree(DST+'/spr')
shutil.copytree(SRC+'/spr',DST+'/spr')
for hp in glob.glob(DST+'/**/index.html',recursive=True):
    t=open(hp).read().replace('music.js"',f'music.js?v={V}"').replace('faces.js"',f'faces.js?v={V}"').replace('sfx.js"',f'sfx.js?v={V}"').replace('voice.js"',f'voice.js?v={V}"'); open(hp,'w').write(t)
for hp in [DST+'/index.html', DST+'/story/index.html']:
    t=open(hp).read(); t=re.sub(r'(src="(?:story/)?minis/[\w-]+\.js)\?v=[^"]*"', r'\1?v='+V+'"', t); open(hp,'w').write(t)
print('ok', sorted(glob.glob(DST+'/**',recursive=True))[:4])
# 마지막 확인: 새 버전 파일이 실제로 들어갔는지 (2026-12-31 v174 가 game/ 없이 커밋된 일 뒤로 넣음)
bad=[]
for f in ['shell','story/story','story/chapters']:
    if not os.path.isfile(f'{DST}/{f}-{V}.js'): bad.append(f'{f}-{V}.js 없음')
for hp in [DST+'/index.html', DST+'/story/index.html']:
    if f'-{V}.js' not in open(hp).read(): bad.append(os.path.relpath(hp,DST)+f' 에 -{V}.js 참조 없음')
if bad: print('⛔ 배포 확인 실패:', '; '.join(bad)); sys.exit(1)
print(f'✅ 배포 확인: {os.path.relpath(DST,"/home/claude/mnd-chapel")} 가 v{V} (shell·story·chapters 와 index 참조 모두 새 번호)')
