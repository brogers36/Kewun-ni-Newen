from PIL import Image
HAIR=(28,24,30);HAIR2=(48,42,52);SV=(222,222,216);SV2=(150,152,156);SK=(230,168,123);SKD=(215,137,97)
K=(40,24,22);WH=(246,240,232);PU=(26,16,12);MO=(150,50,55);TE=(250,245,240)
DR=(30,30,44);DR2=(44,44,62);BR=(110,62,36);BR2=(80,44,28)
BELT=[(160,40,50),(225,220,212),(70,82,150),(225,220,212)]
def isskin(p):r,g,b=p[:3];return r>180 and r-b>50
def isdark(p):return sum(p[:3])<330 and not isskin(p)
def proc(name,kind):
    im=Image.open(f'cm_{name}.png').convert('RGBA');a=im.load();w,h=im.size
    top=next(y for y in range(h) if any(a[x,y][3] for x in range(w)));dy=top-1
    def S(x,y,c):
        y+=dy
        if 0<=x<w and 0<=y<h and a[x,y][3]:a[x,y]=c+(255,)
    # hair: everything non-skin above row 13 becomes hair (removes grey streaks)
    for y in range(0,14):
        for x in range(w):
            yy=y+dy
            if 0<=yy<h and a[x,yy][3] and not isskin(a[x,yy]):a[x,yy]=(HAIR if (x+y)%3 else HAIR2)+(255,)
    if kind=='down':
        for x in range(4,14):S(x,4,SV if x%2 else SV2)
        for x in range(4,14,2):S(x,5,SV2)
        for x in range(5,13):S(x,6,SK)
        rows={7:". S S S S S S S S .",8:"S S K K S S K K S S",9:"S S W P S S P W S S",10:"S S S S S S S S S S",11:". s S S T T S S s .",12:". . s S S S S s . ."}
        C={'S':SK,'s':SKD,'K':K,'W':WH,'P':PU,'M':MO,'T':TE}
        for r,l in rows.items():
            for k,ch in enumerate(l.split()):
                if ch!='.':S(4+k,r,C[ch])
        # dress, trapelakucha, belt
        for y in range(13,28):
            for x in range(w):
                yy=y+dy
                if 0<=yy<h and a[x,yy][3] and not isskin(a[x,yy]):a[x,yy]=(DR if (x+y)%4 else DR2)+(255,)
        for x,y in [(8,15),(9,15),(7,16),(8,16),(9,16),(10,16),(8,17),(9,17),(7,18),(10,18),(8,18),(9,18)]:S(x,y,SV if y!=18 or x in(7,10) else SV2)
        for i,x in enumerate(range(5,13)):S(x,20,BELT[i%4])
        for y in (21,22,23):S(11,y,BELT[y%4]);S(12,y,BELT[(y+2)%4])
    if kind=='left':
        for x in range(4,12):S(x,4,SV if x%2 else SV2)
        for x in range(5,12,2):S(x,5,SV2)
        S(12,6,SV2);S(13,8,SV2);S(14,10,SV)
        rows={6:". S S S S . . .",7:". S S S K K . .",8:". S S S P W . .",9:". s S S S S . .",10:". . T S S . . .",11:". . . S . . . ."}
        C={'S':SK,'s':SKD,'K':K,'W':WH,'P':PU,'M':MO,'T':TE}
        for r,l in rows.items():
            for k,ch in enumerate(l.split()):
                if ch!='.':S(3+k,r,C[ch])
        for y in range(14,28):
            for x in range(w):
                yy=y+dy
                if 0<=yy<h and a[x,yy][3] and not isskin(a[x,yy]):a[x,yy]=(DR if (x+y)%4 else DR2)+(255,)
        for x,y in [(6,15),(6,16),(5,16),(6,17)]:S(x,y,SV)
        for i,x in enumerate(range(5,13)):S(x,20,BELT[i%4])
        for y in (21,22,23):S(7,y,BELT[y%4])
    if kind=='up':
        for x in range(4,14):S(x,4,SV if x%2 else SV2)
        S(8,4,SV);S(9,4,SV);S(8,5,SV);S(9,5,SV)
        for x,y in [(6,6),(11,6),(7,7),(10,7),(8,8),(9,8),(6,9),(11,9)]:S(x,y,SV2 if y<9 else SV)
        for y in range(14,28):
            for x in range(w):
                yy=y+dy
                if 0<=yy<h and a[x,yy][3] and not isskin(a[x,yy]) and y>15:a[x,yy]=(DR if (x+y)%4 else DR2)+(255,)
        for i,x in enumerate(range(5,13)):S(x,20,BELT[i%4])
        for y in (21,22,23):S(10,y,BELT[y%4])
    for y in range(26,31):
        for x in range(w):
            yy=y+dy
            if 0<=yy<h and a[x,yy][3]:
                p=a[x,yy];r,g,b=p[:3]
                if r>g+25 and r>60:a[x,yy]=(BR if r>100 else BR2)+(255,)
    im.save(f'cg_{name}.png');return im
out={f'{d}_{i}':proc(f'{d}_{i}',d) for d in ['down','left','up'] for i in range(4)}
prev=Image.new('RGBA',(12*120+10,200),(40,90,40,255));x=5
for k,f in out.items():
    g=f.resize((f.width*6,f.height*6),Image.NEAREST);prev.paste(g,(x,5),g);x+=f.width*6+12
prev.save('/home/claude/ward2/cg_prev.png')
