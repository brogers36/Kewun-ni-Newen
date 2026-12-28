"""Build the game from src/.
  python3 build.py           -> www/index.html  (the player version, Chrono Trigger-style)
  python3 build.py --master  -> master/index.html (testing copy: start at any region; not committed)
"""
import os,sys,subprocess,time
ROOT=os.path.dirname(os.path.abspath(__file__))
ORDER=['core1','audio','ui','spot','state','desglose','spr','spr2','paintbg','retro','urban','polish','maprows','maps','mapstate','weather','maplogic','cutlogic','scripts','pause','learn','waria','battle','ngoyun','kompa','arena','atlas','wardart','render','defeat','cutart','gemanim','qsdata','lkart','lkforms','gemini','bt2art','herob2x','battle2x','defseq','dog','fdungeon','ngwall','quintreman','walkdata','walk2xart','walkcyc','animdata','animwalk','chaway','epuart','epulay','epuspear','epewart','epewscene','practica','nemulwe','variantes','sonidos','kontra','touchup','owart','sitart','landart','hd','dgdecor','dgart','dgskin','stgoart','stgo2x','vfxart','kch','hub','lankewun','finart','finale','gameover','quest','fxart','boot','padnav']
MASTER='--master' in sys.argv
HD_MASTER_ONLY={'owart','sitart','landart','stgoart'}   # Dec 16: the 2x art rides in the master copy only until Brandon approves it
# (Dec 16: approved for the player copy too; the filter is off)
src=lambda f:open(os.path.join(ROOT,'src',f),encoding='utf-8').read()
try:BUILD=subprocess.run(['git','rev-parse','--short','HEAD'],cwd=ROOT,capture_output=True,text=True).stdout.strip() or time.strftime('%Y%m%d%H%M%S')
except Exception:BUILD=time.strftime('%Y%m%d%H%M%S')
BUILD+='-'+time.strftime('%Y%m%d%H%M')
ORDER=ORDER[:1]+['ptrt']+ORDER[1:]
import json,subprocess
_tx=json.loads(subprocess.run(['node',os.path.join(ROOT,'tools','ptx.js'),'bundle',os.path.join(ROOT,'src')]+ORDER,capture_output=True,check=True).stdout)
_tx['ptrt']='const PT='+json.dumps(json.load(open(os.path.join(ROOT,'docs','pt','pt_br.json'),encoding='utf-8')),ensure_ascii=False)+';\n'+_tx['ptrt']
import hashlib
# Dec 23 (Brandon: split the art into separate files): the player version was one 52 MB page, so every fix made each player download all of
# it again. Every embedded picture now goes into www/a/<hash>.js, named after its contents: a file is downloaded once and kept until its
# pictures change (sw.js). The page keeps the code. Where one file ends and the next begins depends on the pictures themselves, so adding a
# picture changes one or two files and leaves the rest alone. The testing copy stays one file (tools/artsplit.py cuts it for the artifact).
def split_art(js):
    import re,json
    pat=re.compile(r"""(["'])(data:image/[a-z+]+;base64,[A-Za-z0-9+/=]+)\1""")
    where={};files=[[]];size=0
    for m in pat.finditer(js):
        u=m.group(2)
        if u in where:continue
        where[u]=(len(files)-1,len(files[-1]));files[-1].append(u);size+=len(u)
        if size>1800000 or(size>600000 and int(hashlib.md5(u.encode()).hexdigest(),16)%12==0):files.append([]);size=0
    if not files[-1]:files.pop()
    js2=pat.sub(lambda m:' __a%d[%d]'%where[m.group(2)],js)
    assert 'data:image/webp' not in js2,'a picture was left in the code'
    d=os.path.join(ROOT,'www','a');os.makedirs(d,exist_ok=True);names=[]
    for f in files:
        body=json.dumps(f,separators=(',',':'));h=hashlib.md5(body.encode()).hexdigest()[:12];names.append(h)
        fp=os.path.join(d,h+'.js')
        if not os.path.exists(fp):open(fp,'w',encoding='utf-8').write('__art("'+h+'",'+body+');\n')
    # the files of the version now on GitHub stay for one more build: a player may be half way through downloading it
    keep=set(names)
    old=subprocess.run(['git','show','origin/main:www/index.html'],cwd=ROOT,capture_output=True)
    if old.returncode==0:keep|=set(re.findall(r'src="a/([0-9a-f]{12})\.js"',old.stdout.decode('utf-8','replace')))
    for f in os.listdir(d):
        if f.endswith('.js') and f[:-3] not in keep:os.remove(os.path.join(d,f))
    tags='<script>window.__Al='+json.dumps(names,separators=(',',':'))+';\n'+src('artload.js')+'</script>\n'
    tags+='\n'.join('<script src="a/%s.js"></script>'%h for h in names)+'\n'
    pre='if(!__artOK())throw new Error("art files missing");\nconst '+','.join('__a%d=__A["%s"]'%(i,h) for i,h in enumerate(names))+';\n'
    print('art: %d pictures in %d files, %.1f MB; code %.1f MB'%(len(where),len(names),sum(sum(map(len,f)) for f in files)/1e6,len(js2.encode())/1e6))
    return tags,pre,js2
js='\n'.join(_tx[f] for f in ORDER).replace('</script>\n</body>\n</html>\n','')
head=src('head.html').replace('KEWUN_BUILD_ID',BUILD)
if MASTER:
    js='window.KEWUN_MASTER=1;\n'+js+'\n'+src('master.js')
    head=head.replace('<title>Kewün Newen','<title>MAESTRO · Kewün Newen',1)
    i0=head.find('<!--PWA-->');i1=head.find('<!--/PWA-->')
    if i0>=0 and i1>=0:head=head[:i0]+head[i1+len('<!--/PWA-->'):]
else:
    ONE=head+js+'\n</script>\n</body>\n</html>\n'   # still one page for the artifact copy (tools/artsplit.py)
    tags,pre,js=split_art(js)
    i=head.rindex('<script>');head=head[:i]+tags+head[i:]+pre
out=os.path.join(ROOT,'master' if MASTER else 'www')
os.makedirs(out,exist_ok=True)
open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(head+js+'\n</script>\n</body>\n</html>\n')
one=os.path.join(out,'index.html')
if not MASTER:
    import tempfile
    one=os.path.join(tempfile.mkdtemp(),'index.html');open(one,'w',encoding='utf-8').write(ONE)
if not MASTER:subprocess.run([sys.executable,os.path.join(ROOT,'tools','csp.py')],check=True)   # Dec 27: the browser runs only this page's own scripts
# split copy for publishing as a Claude artifact (images moved into a/NN.js; see tools/artsplit.py)
subprocess.run([sys.executable,os.path.join(ROOT,'tools','artsplit.py'),one,os.path.join(ROOT,'art','master' if MASTER else 'player')],check=True,capture_output=True)
# version.txt stays empty for good: copies installed before Dec 23 read it, and would have their old worker save the new page without its art.
# Those copies are moved over by the new worker (www/sw.js, moveOver). The build number is in build.txt.
if not MASTER:
    open(os.path.join(out,'version.txt'),'w').write('')
    open(os.path.join(out,'build.txt'),'w',encoding='utf-8').write(BUILD+'\n')
print('built',os.path.relpath(os.path.join(out,'index.html'),ROOT),BUILD)
if not MASTER and '--no-stats' not in sys.argv:  # refresh the website's numbers (www/stats.json); skipped quietly without playwright
    try:subprocess.run([sys.executable,os.path.join(ROOT,'tools','sitestats.py')],cwd=ROOT,capture_output=True,timeout=90)
    except Exception:pass
