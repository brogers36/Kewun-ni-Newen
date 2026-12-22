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
js='\n'.join(_tx[f] for f in ORDER).replace('</script>\n</body>\n</html>\n','')
head=src('head.html').replace('KEWUN_BUILD_ID',BUILD)
if MASTER:
    js='window.KEWUN_MASTER=1;\n'+js+'\n'+src('master.js')
    head=head.replace('<title>Kewün Newen','<title>MAESTRO · Kewün Newen',1)
    i0=head.find('<!--PWA-->');i1=head.find('<!--/PWA-->')
    if i0>=0 and i1>=0:head=head[:i0]+head[i1+len('<!--/PWA-->'):]
out=os.path.join(ROOT,'master' if MASTER else 'www')
os.makedirs(out,exist_ok=True)
open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(head+js+'\n</script>\n</body>\n</html>\n')
# split copy for publishing as a Claude artifact (images moved into a/NN.js; see tools/artsplit.py)
subprocess.run([sys.executable,os.path.join(ROOT,'tools','artsplit.py'),os.path.join(out,'index.html'),os.path.join(ROOT,'art','master' if MASTER else 'player')],check=True,capture_output=True)
if not MASTER:open(os.path.join(out,'version.txt'),'w',encoding='utf-8').write(BUILD+'\n')
print('built',os.path.relpath(os.path.join(out,'index.html'),ROOT),BUILD)
if not MASTER and '--no-stats' not in sys.argv:  # refresh the website's numbers (www/stats.json); skipped quietly without playwright
    try:subprocess.run([sys.executable,os.path.join(ROOT,'tools','sitestats.py')],cwd=ROOT,capture_output=True,timeout=90)
    except Exception:pass
