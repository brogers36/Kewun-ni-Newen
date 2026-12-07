"""Cut Brandon's ChatGPT effect sheets (two rows: 8 frames over one wekufü; then 4+4 frames for the whole screen)
into game-scale frame strips and write them into src/fxart.js (other keys are kept).
  python3 tools/fxcut.py docs/art_src_lightning_chatgpt.png bolt [scale]
Row 1 -> <key>_r1 (8 frames), row 2 left half -> <key>_a (4), right half -> <key>_b (4)."""
import sys,json,io,base64,re
import numpy as np
from PIL import Image
src,key=sys.argv[1],sys.argv[2];SC=float(sys.argv[3]) if len(sys.argv)>3 else .34
im=Image.open(src).convert('RGBA');a=np.asarray(im).copy();a[a[:,:,3]<12]=0;im=Image.fromarray(a)
m=a[:,:,3]>20;rows=m.sum(1)
bands=[];s=None
for i in range(len(rows)+1):
    v=rows[i] if i<len(rows) else 0
    if v>0 and s is None:s=i
    if v==0 and s is not None:
        if i-s>40:bands.append((s,i))
        s=None
assert len(bands)==2,bands
def span(y0,y1,x0,x1):
    c=np.where(m[y0:y1,x0:x1].sum(0)>0)[0];return x0+c[0],x0+c[-1]+1
def cut(y0,y1,x0,x1,n,sc):
    w=(x1-x0)/n;cells=[(int(round(x0+i*w)),int(round(x0+(i+1)*w))) for i in range(n)]
    cw=max(b-a_ for a_,b in cells)
    # union of content inside each cell, measured from the cell's left edge
    lo,hi,top,bot=cw,0,y1,y0
    for a_,b in cells:
        sub=m[y0:y1,a_:b];ys,xs=np.where(sub)
        if len(xs):lo=min(lo,xs.min());hi=max(hi,xs.max()+1);top=min(top,y0+ys.min());bot=max(bot,y0+ys.max()+1)
    W,H=hi-lo,bot-top;fw,fh=max(1,round(W*sc)),max(1,round(H*sc))
    strip=Image.new('RGBA',(fw*n,fh))
    for i,(a_,b) in enumerate(cells):
        fr=Image.new('RGBA',(W,H));fr.paste(im.crop((a_+lo,top,min(a_+hi,b),bot)),(0,0))
        strip.paste(fr.resize((fw,fh),Image.LANCZOS),(i*fw,0))
    sa=np.asarray(strip).copy();sa[sa[:,:,3]<16]=0;strip=Image.fromarray(sa)
    bio=io.BytesIO();strip.save(bio,'PNG',optimize=True)
    return {'w':fw,'h':fh,'n':n,'src':'data:image/png;base64,'+base64.b64encode(bio.getvalue()).decode()},strip
(y0,y1),(z0,z1)=bands
out={}
x0,x1=span(y0,y1,0,a.shape[1]);out[key+'_r1'],s1=cut(y0,y1,x0,x1,8,SC)
xa0,xa1=span(z0,z1,0,a.shape[1]//2);out[key+'_a'],s2=cut(z0,z1,xa0,xa1,4,SC*1.08)
xb0,xb1=span(z0,z1,a.shape[1]//2,a.shape[1]);out[key+'_b'],s3=cut(z0,z1,xb0,xb1,4,SC*1.08)
for k,st in zip(out,[s1,s2,s3]):st.save('/tmp/'+k+'.png');print(k,out[k]['w'],out[k]['h'],out[k]['n'],len(out[k]['src'])//1024,'KB')
p='src/fxart.js';t=open(p,encoding='utf-8').read()
i=t.index('const FXART=')+len('const FXART=');j=t.index(';\nconst FXIMG')
d=json.loads(t[i:j]);d.update(out)
t=t[:i]+json.dumps(d)+t[j:]
t=re.sub(r'^/\*.*?\*/','/* hand-drawn effect sheets (ChatGPT, Dec 6): fire, ice, lightning, thunder; cut into frames at game scale by tools/fxcut.py */',t,count=1,flags=re.S)
open(p,'w',encoding='utf-8').write(t)
