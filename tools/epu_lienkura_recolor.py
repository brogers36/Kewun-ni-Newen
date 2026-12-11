import numpy as np, cv2
from PIL import Image, ImageDraw
X={0: [(288, 255, 298, 268), (315, 255, 325, 268)], 1: [(313, 256, 324, 283), (336, 256, 347, 283)], 2: [(316, 252, 330, 270), (356, 252, 370, 270)], 3: [(321, 254, 334, 270), (346, 254, 362, 270)]}
P={0:dict(hem=290,hb=(277,215,320,228),sash=(292,257,336,268),dress=[(299,246),(312,243),(320,250),(329,252),(331,265),(342,270),(341,301),(289,301),(290,268),(296,262)]),
   1:dict(hem=294,hb=(316,204,346,218),sash=(316,259,355,283),dress=[(320,240),(334,238),(338,250),(338,262),(350,265),(355,280),(356,304),(310,304),(312,268),(318,262)]),
   2:dict(hem=288,hb=(326,193,362,210),sash=(320,250,368,281),dress=[(330,226),(345,224),(352,232),(356,252),(360,262),(370,266),(372,299),(320,299),(323,262),(328,252)]),
   3:dict(hem=294,hb=(328,207,362,222),sash=(322,255,372,271),dress=[(330,236),(345,234),(356,240),(360,258),(366,266),(374,304),(318,304),(322,268),(328,262)])}
def poly(sz,pts):
    m=Image.new('L',sz,0);ImageDraw.Draw(m).polygon(pts,fill=255);return np.asarray(m)>0
def rect(sz,r):
    m=np.zeros(sz[::-1],bool);m[r[1]:r[3],r[0]:r[2]]=True;return m
def run(k,src,dst):
    im=np.asarray(Image.open(src).convert('RGB')).astype(np.float32)/255;sz=(im.shape[1],im.shape[0]);p=P[k]
    hsv=cv2.cvtColor(im,cv2.COLOR_RGB2HSV);H,S,V=hsv[...,0],hsv[...,1],hsv[...,2]
    out=im.copy()
    # dress: dark, not skin/orange -> light blue, keeping the shading
    yy=np.mgrid[0:sz[1],0:sz[0]][0];hem=(yy>=p['hem'])&(V<.5)&(((H<50)|(H>320))&(S>.22)|(V<.36))
    m=poly(sz,p['dress'])&(((V<.36)&~((H<45)&(S>.35)))|hem)
    w=np.maximum(np.clip((.36-V)/.07,0,1),hem)*m
    v2=np.clip(.05+V*3.0,0,.92);blue=np.dstack([.44*v2/.8,.66*v2/.8,.80*v2/.8]).clip(0,1)
    o=np.clip((.13-V)/.05,0,1)[...,None];blue=blue*(1-o)+np.array([.10,.15,.25])*o
    out=out*(1-w[...,None])+blue*w[...,None]
    # sash: orange -> green
    nh=~(rect(sz,X[k][0])|rect(sz,X[k][1]))
    m=rect(sz,p['sash'])&nh&((H<30)|(H>335))&(S>.5)&(V>.22)
    g=cv2.cvtColor(np.dstack([np.full_like(H,115),S*.85,V*.82]).astype(np.float32),cv2.COLOR_HSV2RGB)
    out[m]=g[m]
    # headband: red -> silver
    m=rect(sz,p['hb'])&((H<13)|(H>335))&(S>.5)&(V>.15)
    l=np.clip(.35+V*.75,0,.95);sil=np.dstack([l*.95,l*.97,l*1.0]).clip(0,1);out[m]=sil[m]
    Image.fromarray((out*255).clip(0,255).astype(np.uint8)).save(dst,quality=92)
for k in range(4):run(k,'ayelen_%d.jpeg'%k,'lien_%d.jpeg'%k)
c=Image.new('RGB',(4*115*3,140*3))
for k in range(4):
    x0=[270,300,310,310][k];c.paste(Image.open('lien_%d.jpeg'%k).crop((x0,190,x0+115,330)).resize((345,420),Image.NEAREST),(k*345,0))
c.save('lien_zoom.png')
