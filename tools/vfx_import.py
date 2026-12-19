"""Cut Gemini's verb-animation sheets (docs/vfx_src/image1..7.png, from Kewun_Verb_Animations_1.docx, Dec 17) into
src/vfxart.js. Sheets 1-6 are 6 frames of 832 px (amutu, lef, trana, trafo, wüñotreka, kutrantu); sheet 7 is the
2-frame kutrantu sickness icon (1440 px). Magenta keyed out with a de-spill, then scaled to game pixels
(the battle is drawn at 1x): 64 px frames for the verbs, 22 px for the icon."""
import numpy as np,base64,io,json
from PIL import Image
def key(im):
    a=np.asarray(im.convert('RGB')).astype(np.int16);r,g,b=a[...,0],a[...,1],a[...,2]
    mag=(r>170)&(b>170)&(g<110)&(np.abs(r-b)<80)
    sp=(r-g>30)&(b-g>30)&~mag   # magenta mixed into a fading or edge pixel: take the pink out, keep the brightness of green
    mag=mag|(np.minimum(r-g,b-g)>45)   # a colour faded mostly into the magenta: drop it rather than leave a pink smear
    sp=sp&~mag
    al=np.where(mag,0,255).astype(np.uint8);rgb=a.copy()
    rgb[...,0]=np.where(sp,np.minimum(r,g+18),r);rgb[...,2]=np.where(sp,np.minimum(b,g+18),b)
    return Image.fromarray(np.dstack([np.clip(rgb,0,255).astype(np.uint8),al]),'RGBA')
def fit(im,s):
    # premultiplied downscale, so the keyed-out magenta does not bleed into the edges
    a=np.asarray(im).astype(np.float32)/255;pm=a.copy();pm[...,:3]*=a[...,3:4]
    small=np.asarray(Image.fromarray((pm*255).astype(np.uint8),'RGBA').resize((s,s),Image.LANCZOS)).astype(np.float32)/255
    al=small[...,3:4];rgb=np.where(al>0.01,small[...,:3]/np.maximum(al,1e-3),0)
    out=np.dstack([np.clip(rgb*255,0,255),np.where(al[...,0]>.35,255,0)]).astype(np.uint8);return Image.fromarray(out,'RGBA')
def feather(im,w=14):
    a=np.asarray(im).copy();al=a[...,3].astype(np.float32);H,W=al.shape;r=np.linspace(0,1,w)
    if (al[:,-2:]>0).any():al[:,W-w:]*=r[::-1][None,:]
    if (al[:,:2]>0).any():al[:,:w]*=r[None,:]
    if (al[-2:,:]>0).any():al[H-w:,:]*=r[::-1][:,None]
    if (al[:2,:]>0).any():al[:w,:]*=r[:,None]
    a[...,3]=al.astype(np.uint8);return Image.fromarray(a,'RGBA')
def uri(im):b=io.BytesIO();im.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def strip(fr):
    W=Image.new('RGBA',(sum(f.size[0] for f in fr),fr[0].size[1]));x=0
    for f in fr:W.paste(f,(x,0));x+=f.size[0]
    return W
OUT={}
for n,k in enumerate(['amutu','lef','trana','trafo','wüñotreka','kutrantu'],1):
    im=key(Image.open('docs/vfx_src/image%d.png'%n));c=im.size[0]//6
    fr=[fit(im.crop((i*c,0,(i+1)*c,im.size[1])),64) for i in range(6)]
    if k=='kutrantu':   # its last frame fades through pink in the sheet: bring the haze back to green
        x=np.asarray(fr[5]).copy();r,g,b=[x[...,j].astype(int) for j in range(3)];pk=(r-g>20)&(b-g>5)
        x[pk,0]=140;x[pk,1]=190;x[pk,2]=90;fr[5]=Image.fromarray(x,'RGBA')
    fr=[feather(f) for f in fr]   # Dec 18: Gemini's frames end in a hard cut where the wind reaches the cell edge
    OUT[k]=uri(strip(fr))
im=key(Image.open('docs/vfx_src/image7.png'));c=im.size[0]//2
fr=[im.crop((i*c,0,(i+1)*c,im.size[1])) for i in range(2)]
bb=[f.getbbox() for f in fr];x0=min(b[0] for b in bb);y0=min(b[1] for b in bb);x1=max(b[2] for b in bb);y1=max(b[3] for b in bb);S=max(x1-x0,y1-y0)+40
cx=(x0+x1)//2;cy=(y0+y1)//2   # both frames cut to the same square round the bubbles, so they do not jump
OUT['sick']=uri(strip([fit(f.crop((cx-S//2,cy-S//2,cx+S//2,cy+S//2)),22) for f in fr]))
open('src/vfxart.js','w').write('/* built by tools/vfx_import.py from Gemini\'s verb-animation sheets (Dec 17): 6-frame strips of 64 px, and the 2-frame sickness icon of 22 px */\nconst KVFX='+json.dumps(OUT,ensure_ascii=False)+';\n')
print({k:len(v) for k,v in OUT.items()})
