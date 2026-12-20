"""Dec 20: the dungeons in Gemini's drawings -> src/dgart.js (DGART), used by src/dgskin.js. Input (art/dungeons), from
docs/Kewun_Dungeons_Gemini.docx:
  dg_<skin>.png      four objects side by side, in equal shares of the width: two outcrops (c0, c1), two features (i0, i1)
  dgtile_<skin>.png  three seamless squares: floor, wall face, wall top
  chests_main.png    plain chest closed, open; iron-bound chest closed, open (main, lock)
  chests_a/_b/_c.png two dungeons each: closed, open, closed, open (lafken nagche / pewen wil / puel ngoy)
  dgdoor_<skin>.png  four doors side by side: konew riddle door (K), locked door (L), carved stone door (E), iron grate (G)
  skins: lafken nagche pewen wil puel ngoy. Magenta background, or green for the skins listed in GREEN (the prompt says which).
A sheet that has not come yet is skipped: the game keeps painting that one itself.
Usage: python3 -I tools/dg_art.py"""
import os, io, json, base64
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
SRC=os.path.join(ROOT,'art','dungeons'); OUT=os.path.join(ROOT,'src','dgart.js')
SKINS=['lafken','nagche','pewen','wil','puel','ngoy']
GREEN={'dg_ngoy','dgtile_ngoy','dgdoor_ngoy','chests_c'}   # the violet cave of forgetting: keyed on green, not magenta
def key(im,green):
    im=im.convert('RGBA'); px=im.load(); w,h=im.size
    for y in range(h):
        for x in range(w):
            r,g,b,a=px[x,y]
            if green:
                if g>170 and r<110 and b<110: px[x,y]=(0,0,0,0)
                elif g>r+60 and g>b+60: k=max(0,min(1,(max(r,b)-40)/120)); px[x,y]=(r,min(g,max(r,b)+25),b,int(255*k))
            else:
                if r>200 and b>200 and g<90: px[x,y]=(0,0,0,0)
                elif r>200 and b>200 and r>g+50 and b>g+50: k=max(0,min(1,(g-40)/120)); px[x,y]=(min(r,g+25),g,min(b,g+25),int(255*k))
    return im
def load(name): return key(Image.open(os.path.join(SRC,name+'.png')),name in GREEN)
def uri(im):
    b=io.BytesIO(); im.save(b,'WEBP',lossless=True,method=4); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def crisp(im):
    px=im.load(); w,h=im.size
    for y in range(h):
        for x in range(w):
            c=px[x,y]; px[x,y]=(c[0]&~7,c[1]&~7,c[2]&~7,255 if c[3]>110 else 0)
    return im
def cells(name,n):
    im=load(name); w,h=im.size; px=im.load(); out=[]
    for i in range(n):   # equal shares of the width, then trimmed to what is drawn
        c=im.crop((i*w//n,0,(i+1)*w//n,h)); bb=c.getbbox(); assert bb,(name,i); out.append(c.crop(bb))
    return out
def squares(name):
    im=load(name); w,h=im.size; px=im.load(); cols=[any(px[x,y][3]>200 for y in range(0,h,3)) for x in range(w)]; runs=[]; x=0
    while x<w:
        if cols[x]:
            x0=x
            while x<w and cols[x]: x+=1
            if x-x0>60: runs.append((x0,x))
        else: x+=1
    out=[]
    for x0,x1 in runs:
        ys=[y for y in range(h) if sum(px[x,y][3]>200 for x in range(x0,x1,3))>(x1-x0)/6]; y0,y1=ys[0],ys[-1]+1; m=4
        q=im.crop((x0+m,y0+m,x1-m,y1-m)).convert('RGB'); w2,h2=q.size; k=min(w2,h2)   # not quite square: keep the middle square (stretching would warp it)
        out.append(q.crop(((w2-k)//2,(h2-k)//2,(w2-k)//2+k,(h2-k)//2+k)))
    return out
# map heights (map pixels, one tile = 16): outcrops up to about a tile and a half, features about one tile
HT={'c0':22,'c1':22,'i0':18,'i1':18}
out={'o':{},'t':{}}
for sk in SKINS:
    f=os.path.join(SRC,'dg_'+sk+'.png')
    if os.path.exists(f):
        for c,k in zip(cells('dg_'+sk,4),['c0','c1','i0','i1']):
            sc=2*HT[k]/c.height; sc=min(sc,2*20/c.width)   # never wider than a tile and a bit
            r=crisp(c.resize((max(2,round(c.width*sc)),max(2,round(c.height*sc))),Image.LANCZOS))
            out['o'][sk+'_'+k]=[uri(r),round(r.width/2,1),round(r.height/2,1)]
        print('objects',sk)
    f=os.path.join(SRC,'dgdoor_'+sk+'.png')
    if os.path.exists(f):
        for c,k in zip(cells('dgdoor_'+sk,4),'KLEG'):   # each fills its tile from side to side (16 map px = 32 at 2x)
            sc=32/c.width; r=crisp(c.resize((32,max(2,round(c.height*sc))),Image.LANCZOS))
            out['o'][sk+'_door'+k]=[uri(r),16,round(r.height/2,1)]
        print('doors',sk)
    f=os.path.join(SRC,'dgtile_'+sk+'.png')
    if os.path.exists(f):
        sq=squares('dgtile_'+sk); assert len(sq)==3,(sk,len(sq))
        out['t'][sk]=[uri(q.resize((96,96),Image.LANCZOS)) for q in sq]; print('tiles',sk,[q.size for q in sq])
CH={'chests_main':['main_c','main_o','lock_c','lock_o'],'chests_a':['lafken_c','lafken_o','nagche_c','nagche_o'],'chests_b':['pewen_c','pewen_o','wil_c','wil_o'],'chests_c':['puel_c','puel_o','ngoy_c','ngoy_o']}
for sheet,keys in CH.items():
    if not os.path.exists(os.path.join(SRC,sheet+'.png')): continue
    cs=cells(sheet,4); sc=2*14/max(c.width for c in cs)
    if sheet!='chests_c':   # the sheets came as JPEG: purple left from the magenta around the dark wood goes back to grey-brown
        for c in cs:
            px=c.load()
            for y in range(c.height):
                for x in range(c.width):
                    r,g,b,a=px[x,y]
                    if a and r-g>22 and b-g>22: v=(r+g+b)//3; px[x,y]=(v,max(g,v-6),max(g,v-12),a)   # the widest is a little less than a tile (14 map px); all at one scale, so open lids stand taller
    for c,k in zip(cs,keys):
        r=crisp(c.resize((max(2,round(c.width*sc)),max(2,round(c.height*sc))),Image.LANCZOS)); out['o']['chest_'+k]=[uri(r),round(r.width/2,1),round(r.height/2,1)]
    print('chests',sheet)
open(OUT,'w',encoding='utf-8').write('/* generated by tools/dg_art.py: the dungeons\' floors, walls and objects drawn by Gemini */\nconst DGART='+json.dumps(out,separators=(',',':'))+';\n')
print('wrote',OUT,os.path.getsize(OUT)//1024,'KB')
