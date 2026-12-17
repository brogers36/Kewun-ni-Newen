"""Cut Gemini's Santiago 2x sheets (art/stgo/image1..6.jpg, from Kewun_Santiago_2x_Sprites.docx) and write src/stgoart.js.
Each item is keyed out of the magenta (JPEG, so with a tolerance and a de-spill), found as a column group of blobs, and
scaled down smoothly to its exact size at twice the game resolution."""
import numpy as np,base64,io,json,sys
from PIL import Image,ImageFilter
SRC='docs/stgo_src/image%d.jpg'
def key(im):
    a=np.asarray(im.convert('RGB')).astype(np.int16);r,g,b=a[...,0],a[...,1],a[...,2]
    mag=(r>150)&(b>150)&(g<120)&(np.abs(r-b)<90)
    near=(r>120)&(b>120)&(g<150)&((r+b)/2-g>70)
    al=np.where(mag,0,255).astype(np.uint8)
    rgb=a.copy();sp=near&~mag   # de-spill the pink fringe
    m=np.minimum(rgb[...,0],rgb[...,2]);rgb[...,0]=np.where(sp,np.minimum(rgb[...,0],rgb[...,1]+40),rgb[...,0]);rgb[...,2]=np.where(sp,np.minimum(rgb[...,2],rgb[...,1]+40),rgb[...,2])
    out=np.dstack([np.clip(rgb,0,255).astype(np.uint8),al]);return Image.fromarray(out,'RGBA')
def items(n,expect):
    im=key(Image.open(SRC%n));a=np.asarray(im)[...,3]>0
    cols=a.sum(0)>2;spans=[];x=0;W=len(cols)
    while x<W:
        if cols[x]:
            x0=x
            while x<W and cols[x]:x+=1
            spans.append([x0,x])
        else:x+=1
    # merge spans separated by small gaps (an antenna, a sign on its pole)
    m=[]
    for s in spans:
        if m and s[0]-m[-1][1]<12:m[-1][1]=s[1]
        else:m.append(s)
    m=[s for s in m if s[1]-s[0]>20]
    if len(m)!=expect:print('sheet',n,'found',len(m),'expected',expect,[s[1]-s[0] for s in m]);
    out=[]
    for x0,x1 in m:
        rows=np.where(a[:,x0:x1].any(1))[0];out.append(im.crop((x0,rows[0],x1,rows[-1]+1)))
    return out
def fit(im,w,h):
    s=im.resize((w,h),Image.LANCZOS);ar=np.asarray(s).copy();al=ar[...,3];ar[...,3]=np.where(al>110,255,0);return Image.fromarray(ar)
def uri(im):b=io.BytesIO();im.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
houses=items(1,6);mh=sorted(h.size[1] for h in houses)[len(houses)//2];houses=[h.crop((0,h.size[1]-mh,h.size[0],h.size[1])) if h.size[1]>mh+20 else h for h in houses];   # an antenna above the roof is cut off rather than squashing the house
blocks=items(2,6);towers=items(3,4);street=items(4,7);stalls=items(5,6);objs=items(6,10)
for k,v in [('houses',houses),('blocks',blocks),('towers',towers),('street',street),('stalls',stalls),('objs',objs)]:print(k,[i.size for i in v])
OUT={}
# buildings: the classic canvas is (bw*16+2) x (bh*16+14); at 2x twice that, with a 2 px margin round the art
def bld(cls,srcs,bh,bws):
    for bw in bws:
        W=(bw*16+2)*2;H=(bh*16+14)*2;res=[]
        nat=[s.size[0]/s.size[1]*(H-4) for s in srcs]
        order=sorted(range(len(srcs)),key=lambda i:abs(nat[i]-(W-4)))
        best=abs(nat[order[0]]-(W-4));pick=[i for i in order if abs(nat[i]-(W-4))<=best+40][:3]
        for i in pick:
            cv=Image.new('RGBA',(W,H),(0,0,0,0));cv.paste(fit(srcs[i],W-4,H-4),(2,2));res.append(uri(cv))
        OUT['%s%d'%(cls,bw)]=res
bld('h',houses,2,range(3,10));bld('b',blocks,3,range(3,10));bld('t',towers[:3],5,range(3,10))
OUT['tm']=[]   # the mural tower for opt.mural at five floors
for bw in range(3,10):W=(bw*16+2)*2;H=(5*16+14)*2;cv=Image.new('RGBA',(W,H),(0,0,0,0));cv.paste(fit(towers[3],W-4,H-4),(2,2));OUT['tm%d'%bw]=[uri(cv)]
# street-level pieces, in 2x pixels: doors 28x30, shop fronts 96x48, metro entrance 64x56
OUT['door']=[uri(fit(street[0],26,32)),uri(fit(street[1],26,32))]
OUT['shop']=[uri(fit(s,int(96*s.size[0]/s.size[0]),48)) for s in street[2:6]]
OUT['metro']=uri(fit(street[6],int(56*street[6].size[0]/street[6].size[1]),56))
OUT['stall']=[uri(fit(s,40,52)) for s in stalls]
names=['shelter','car_r','car_b','car_w','car_g','bus','lamp','bench','rail','totem']
size={'shelter':(64,52),'car_r':(64,44),'car_b':(64,44),'car_w':(64,44),'car_g':(64,44),'bus':(96,44),'lamp':(20,68),'bench':(32,20),'rail':(32,24),'totem':(28,88)}
for nm,s in zip(names,objs):OUT[nm]=uri(fit(s,*size[nm]))
js='/* built by tools/stgo_import.py from Gemini\'s Santiago 2x sheets (art/stgo, Dec 16): buildings by class and width, street pieces, stalls, street objects */\nconst KSTG='+json.dumps(OUT)+';\n'
open('src/stgoart.js','w').write(js);print(len(js),'bytes')
# a preview
prev=[Image.open(io.BytesIO(base64.b64decode(OUT[k][0].split(',')[1]))) for k in ['h4','h5','h6','b4','b6','b9','t6','t7','tm7']]+[Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))) for u in OUT['stall']+OUT['door']+OUT['shop']+[OUT['metro']]+[OUT[n] for n in names]]
Wp=sum(p.width+6 for p in prev);Hp=max(p.height for p in prev);c=Image.new('RGBA',(Wp,Hp),(70,70,80,255));x=0
for p in prev:c.paste(p,(x,Hp-p.height),p);x+=p.width+6
c.save('/home/claude/ward2/stgo_cut.png')
