"""Split the built game into several files for publishing as a Claude artifact.
  python3 tools/artsplit.py www/index.html OUTDIR
The artifact reviewer cannot clear one file that holds hundreds of embedded images, so every
base64 image string in the main script is moved into OUTDIR/a/NN.js (at most PER per file),
loaded by plain <script src> tags before the main script, and replaced by __AT[i].
The game code is unchanged; GitHub Pages and the APK keep using the single file."""
import re,sys,os,json
PER=120
src,out=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
i=s.index('<script>\n/* Kewün Newen')
head,js=s[:i],s[i+len('<script>'):]
idx={};tab=[]
def rep(m):
    u=m.group(2)
    if u not in idx: idx[u]=len(tab);tab.append(u)
    return '__AT[%d]'%idx[u]
js2=re.sub(r'(["\'])(data:image/[a-z]+;base64,[A-Za-z0-9+/=]+)\1',rep,js)
left=len(re.findall(r'data:image/[a-z]+;base64,',js2))
os.makedirs(os.path.join(out,'a'),exist_ok=True)
for f in os.listdir(os.path.join(out,'a')):os.remove(os.path.join(out,'a',f))
tags=['<script>var __AT=[];</script>']
for k in range(0,len(tab),PER):
    n='a/%02d.js'%(k//PER)
    open(os.path.join(out,n),'w',encoding='utf-8').write('__AT.push('+','.join(json.dumps(u) for u in tab[k:k+PER])+');\n')
    tags.append('<script src="%s"></script>'%n)
open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(head+'\n'.join(tags)+'\n<script>'+js2)
print('images',len(tab),'files',len(tags)-1,'left in main script',left,'head data URIs',len(re.findall(r'data:image/[a-z]+;base64,',head)))
