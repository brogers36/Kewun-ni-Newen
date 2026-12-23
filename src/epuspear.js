/* Dec 11: Lienkura's Epunamun frames are Ayelen's with the clothes recoloured (light-blue küpam, green trariwe, silver trarilonko); heroes without frames fall back */
function epuLook(){const h=heroLook();return (typeof EPU_ART!=='undefined'&&EPU_ART[h])?h:((HEROES[h]&&HEROES[h].proxy)||'llanka')}
/* ======================================================================
   Epunamun's spear (Nov 29): in the last form of the final battle, if you beat the Epunamun, his second spear flies in
   from the upper right (the hero's side), trailing light, and runs Rüf Fütra Ngoymalchefe through: the head drives into
   the body and comes out the far side, the part inside the body is hidden by it (masked with the boss's own silhouette),
   with dark wounds where it goes in and out. Flash, shake, a big damage number; it quivers and fades.
   Damage is 15% of the form's newen (was a flat 15).
   ====================================================================== */
function epuCracks(){return [...Array(7)].map((_,k)=>{const a0=k/7*6.28+Math.random()*.5;let x=0,y=0;const pts=[[0,0]];for(let j=0;j<4;j++){x+=Math.cos(a0+(Math.random()-.5)*.9)*(3+Math.random()*4);y+=Math.sin(a0+(Math.random()-.5)*.9)*(3+Math.random()*4);pts.push([x,y])}return pts})}
function epuSpear(e,d){if(!B)return;
  if(B.epuLay){B.spear={e,d,t:0,hit:0,lay:B.epuLay,g0:99};epuSpearHit(1);return}   // option 2: the scene already threw it; it stays where the scene left it
  B.spear={e,d,t:0,hit:0,lay:{ang:2.92,dep:18,cr:epuCracks(),fly:1},g0:0}}   // option 1 (Dec 6): after the paintings the spear flies in from his side and sinks into the same spot on the chest   // after the layered scene the spear is already in: it stays where the scene left it
function epuSpearHit(quiet){const sp=B&&B.spear;if(!sp||sp.hit)return;sp.hit=1;const e=sp.e;e.hp=Math.max(1,e.hp-sp.d);e.hit=16;
  if(!quiet){B.flash=7;B.shake=14;sfx('hit');setTimeout(()=>sfx('cast'),90)}const p=epos(e);B.pops.push({x:p.x,y:p.y-14,txt:'-'+sp.d,col:'#ffd27a',t:60})}
/* a spear lying along +x with its point at (0,0) and its butt at (-len,0) */
function drawSpear(c,x,y,ang,al,len){len=len||70;c.save();c.globalAlpha=al;c.translate(x,y);c.rotate(ang);if(Math.cos(ang)<0)c.scale(1,-1);
  c.fillStyle='#2a160a';c.fillRect(-len,-2,len-16,4);c.fillStyle='#7a4a22';c.fillRect(-len,-1,len-16,2);c.fillStyle='#b07a40';c.fillRect(-len,-1,len-16,1);
  c.fillStyle='#1c1c22';c.beginPath();c.moveTo(-17,-4);c.lineTo(0,0);c.lineTo(-17,4);c.closePath();c.fill();
  c.fillStyle='#d6dce6';c.beginPath();c.moveTo(-16,-3);c.lineTo(-2,0);c.lineTo(-16,3);c.closePath();c.fill();c.fillStyle='#ffffff';c.fillRect(-14,-1,8,1);
  c.fillStyle='#c22a1e';c.fillRect(-20,-3,3,6);c.fillStyle='#1a0c0c';c.fillRect(-21,-3,1,6);
  for(let k=0;k<4;k++){c.fillStyle=k%2?'#1a0c0c':'#d23624';c.fillRect(-26-k,2+k*2,2,5)}
  c.restore()}
/* the boss's silhouette on screen, as an alpha mask the size of the battle screen */
let SPMASK=null;
function spearMask(e){const cv=e._cvs;if(!cv)return null;const k=cv.width+'|'+e._cx+'|'+e._y+'|'+(e._ly||0)+'|'+(cv.__id||(cv.__id=Math.random()));
  if(SPMASK&&SPMASK.k===k)return SPMASK;const [m,g]=mk(LW,LH);g.save();g.scale(-1,1);g.drawImage(cv,-(e._cx+Math.ceil(cv.width/2)),e._y+(e._ly||0));g.restore();
  const d=g.getImageData(0,0,LW,LH).data;return SPMASK={k,m,a:(x,y)=>{x=Math.round(x);y=Math.round(y);return x<0||y<0||x>=LW||y>=LH?0:d[(y*LW+x)*4+3]}}}
(function(){const _rb=renderBattle;renderBattle=function(){const r=_rb.apply(this,arguments);const sp=B&&B.spear;if(sp&&sp.lay){drawLaySpear(lx,sp);return r}if(!sp||sp.t>140)return r;
  const c=lx,e=sp.e,p=epos(e),F=18,sx=LW+40,sy=-10,M=spearMask(e);sp.t++;
  // aim at the body: the middle of the silhouette, a little above centre
  const tx=e._cx!=null?e._cx:p.x,ty=e._y!=null&&e._cvs?Math.round(e._y+e._cvs.height*.42):p.y;
  const ang=Math.atan2(ty-sy,tx-sx),ux=Math.cos(ang),uy=Math.sin(ang);
  // where the line enters and leaves the body
  if(!sp.geo&&M){let a=0;while(a<200&&M.a(tx-ux*a,ty-uy*a)>40)a++;let b=0;while(b<260&&M.a(tx+ux*b,ty+uy*b)>40)b++;
    sp.geo={inX:tx-ux*a,inY:ty-uy*a,outX:tx+ux*b,outY:ty+uy*b}}
  const G=sp.geo||{inX:tx,inY:ty,outX:tx,outY:ty};
  if(sp.t<=F){const k=sp.t/F,x=sx+(G.inX-sx)*k,y=sy+(G.inY-sy)*k-Math.sin(k*Math.PI)*16;
    c.save();c.globalCompositeOperation='lighter';for(let q=1;q<6;q++){const k2=Math.max(0,k-q*.05),x2=sx+(G.inX-sx)*k2,y2=sy+(G.inY-sy)*k2-Math.sin(k2*Math.PI)*16;c.fillStyle='rgba(255,214,140,'+(.32-q*.05)+')';c.fillRect(Math.round(x2)-6,Math.round(y2)-1,12,2)}c.restore();
    drawSpear(c,Math.round(x),Math.round(y),ang+(.5-k)*.35,1);if(sp.t===F)epuSpearHit();return r}
  // through the body: the point travels from the entry to past the exit in a few frames, then stays; the shaft stays outside on our side
  const k=sp.t-F,pen=Math.min(1,k/7),thru=Math.hypot(G.outX-G.inX,G.outY-G.inY),poke=22,tipD=pen*(thru+poke),
        wob=k>7&&k<30?Math.sin(k*1.3)*(30-k)/23*.05:0,al=k>95?Math.max(0,1-(k-95)/30):1;
  const tipX=G.inX+ux*tipD,tipY=G.inY+uy*tipD,len=tipD+54;
  const [sc,sg]=mk(LW,LH);drawSpear(sg,Math.round(tipX),Math.round(tipY),ang+wob,1,len);
  if(M){sg.globalCompositeOperation='destination-out';sg.drawImage(M.m,0,0)}   // the body hides the part of the spear inside it
  // dark wounds where it goes in and comes out, leaking fog
  const wound=(x,y)=>{ell(c,x,y,3,4,'rgba(20,10,24,'+(.75*al)+')');for(let q=0;q<3;q++){const f=((frame+q*17)%40)/40;ell(c,x+Math.sin(q*2+frame/9)*3,y-f*12,1.5+f*3,1.5+f*2,'rgba(150,140,170,'+((1-f)*.35*al).toFixed(2)+')')}};
  if(k>1)wound(G.inX,G.inY);if(tipD>thru)wound(G.outX,G.outY);
  c.save();c.globalAlpha=al;c.drawImage(sc,0,0);c.restore();
  if(k<10){c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(G.inX,G.inY,2,G.inX,G.inY,40);g.addColorStop(0,'rgba(255,236,180,'+(.7*(1-k/10))+')');g.addColorStop(1,'rgba(255,200,120,0)');c.fillStyle=g;c.fillRect(G.inX-40,G.inY-40,80,80);c.restore()}
  return r}})();

/* ======================================================================
   The Epunamun's scene (Dec 6): before his spear flies, four painted frames, about 5 seconds:
   the fog and a crack of light behind the worn-out hero; the Epunamun steps out of it at the hero's side;
   he raises a spear as light gathers on it; the throw. Cross-fades between frames; A or B skips.
   Then the spear animation above takes over. If the frames have not loaded, it goes straight to the spear.
   ====================================================================== */
const EPU_T=[60,90,90,60],EPU_TOT=EPU_T.reduce((a,b)=>a+b,0),EPU_X=12;
let EPU_STYLE='paint';   // 'paint': the four animated paintings (in the game); 'layers': option 2, the scene built from separate pieces (for comparison)
const eplReady=()=>typeof EPL_IMG!=='undefined'&&[EPL_IMG.bg,EPL_IMG.spear,...EPL_IMG.epu,...(EPL_IMG.hero[S&&epuLook()]||EPL_IMG.hero.llanka)].every(im=>im.complete&&im.naturalWidth);
function epuScene(cb){if((EPU_STYLE==='layers'||(S&&S.flags&&S.flags.epu_opt2))&&B&&eplReady()){const d=document.getElementById('dlg');if(d)d.style.display='none';active=null;B.epuSc={t:0,cb,lay:1,pt:[]};B.epuLaid=1;if(typeof ngenWake==='function')ngenWake();return}
  if(typeof EPU_IMGS!=='undefined')EPU_IMG=EPU_IMGS[S&&epuLook()]||EPU_IMGS.llanka;if(!B||typeof EPU_IMG==='undefined'||!EPU_IMG.every(im=>im.complete&&im.naturalWidth))return cb();
  const d=document.getElementById('dlg');if(d)d.style.display='none';active=null;
  B.epuSc={t:0,cb};if(typeof ngenWake==='function')ngenWake()}
function epuSceneEnd(){const s=B&&B.epuSc;if(!s)return;if(s.lay&&s.sp)B.epuLay={ang:s.sp.angF,dep:18,cr:s.sp.cr};B.epuSc=null;s.cb()}
/* Dec 6: the frames move. Each frame pushes in slowly; fog drifts across; the crack of light flickers (frames 1-2);
   a small shake as he steps out (2); the raised spear pulses and sheds sparks (3); a flash, a shake and a streak of
   light along the thrown spear (4). Where the light is in each painting was measured from the frames (EPU_FX). */
const EPU_FX={"llanka": {"crack": [0.879, 0.34], "glow": [0.565, 0.182, 0.823, 0.399], "streak": [0.336, 0.406, 0.693]}, "millaray": {"crack": [0.869, 0.34], "glow": [0.63, 0.241, 0.893, 0.396], "streak": [0.424, 0.405, 0.638]}, "ayelen": {"crack": [0.899, 0.34], "glow": [0.586, 0.173, 0.948, 0.399], "streak": [0.367, 0.402, 0.625]}, "lienkura": {"crack": [0.899, 0.34], "glow": [0.586, 0.173, 0.948, 0.399], "streak": [0.367, 0.402, 0.625]}, "kallfurungi": {"crack": [0.916, 0.34], "glow": [0.547, 0.202, 0.922, 0.399], "streak": [0.349, 0.412, 0.737]}};
let EPU_FOG=null;
function epuFog(){if(EPU_FOG)return EPU_FOG;const W=LW*2,[cv,g]=mk(W,LH);let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<46;i++){const x=rn()*W,y=LH*(.35+rn()*.7),rx=30+rn()*70,ry=8+rn()*18,gr=g.createRadialGradient(x,y,1,x,y,rx);
    gr.addColorStop(0,'rgba(220,225,240,'+(.10+rn()*.12).toFixed(3)+')');gr.addColorStop(1,'rgba(220,225,240,0)');g.save();g.translate(x,y);g.scale(1,ry/rx);g.translate(-x,-y);g.fillStyle=gr;g.fillRect(x-rx,y-rx,rx*2,rx*2);g.restore()}
  return EPU_FOG=cv}
(function(){const _rb=renderBattle;renderBattle=function(){const r=_rb.apply(this,arguments);const s=B&&B.epuSc;if(!s)return r;
  if(s.lay){drawEpuLayers(lx,s);OV=[];if(s.t>=EPL_TOT)epuSceneEnd();return r}
  const c=lx,t=s.t++;let i=0,t0=0;while(i<3&&t>=t0+EPU_T[i]){t0+=EPU_T[i];i++}
  const u=t-t0,fin=t>=EPU_TOT-EPU_X?Math.max(0,(EPU_TOT-t)/EPU_X):1,fin0=t<EPU_X?t/EPU_X:1,FX=EPU_FX[S&&epuLook()]||EPU_FX.llanka;
  const geo=im=>{const k=LH/im.naturalHeight;return{w:im.naturalWidth*k,x0:Math.round((LW-im.naturalWidth*k)/2)}};
  let shx=0,shy=0;const shk=(amp,len)=>{if(u<len){const q=amp*(1-u/len);shx=Math.round((Math.random()-.5)*2*q);shy=Math.round((Math.random()-.5)*2*q)}};
  if(i===1)shk(2.5,20);if(i===3)shk(4,16);
  // push-in toward the right-hand group (the hero and the Epunamun)
  const tf=(fi,uu,G)=>{const z=1+.045*Math.min(1,uu/EPU_T[fi]),ax=G.x0+G.w*.72,ay=LH*.62;c.translate(ax+shx,ay+shy);c.scale(z,z);c.translate(-ax,-ay)};
  const draw=(fi,a,uu)=>{const im=EPU_IMG[fi],G=geo(im);c.save();c.globalAlpha=a;c.imageSmoothingEnabled=true;
    if(G.x0>0){const sw=Math.min(40,im.naturalWidth*.06);c.drawImage(im,0,0,sw,im.naturalHeight,0,0,G.x0+1,LH);c.drawImage(im,im.naturalWidth-sw,0,sw,im.naturalHeight,LW-G.x0-1,0,G.x0+1,LH);
      c.fillStyle='rgba(10,12,20,.55)';c.fillRect(0,0,G.x0,LH);c.fillRect(LW-G.x0,0,G.x0,LH)}
    tf(fi,uu,G);c.drawImage(im,G.x0,0,Math.round(G.w),LH);c.restore();return G};
  c.save();c.fillStyle='rgba(0,0,0,'+(.85*fin0*fin).toFixed(2)+')';c.fillRect(0,0,LW,LH);c.restore();
  const G=draw(i,fin0*fin,u);
  if(i>0&&u<EPU_X)draw(i-1,(1-u/EPU_X)*fin,EPU_T[i-1]);   // cross-fade from the frame before
  const P=(nx,ny)=>[G.x0+nx*G.w,ny*LH];
  c.save();tf(i,u,G);c.globalCompositeOperation='lighter';c.globalAlpha=fin0*fin;
  if(i<=1){const [x,y]=P(FX.crack[0],FX.crack[1]),fl=.35+.25*Math.sin(t*.9)+.2*Math.sin(t*2.3+1)+(Math.random()<.06?.3:0),rr=G.w*.09;   // the crack of light flickers
    c.save();c.translate(x,y);c.scale(.45,1.9);const g=c.createRadialGradient(0,0,1,0,0,rr);g.addColorStop(0,'rgba(255,140,80,'+(.55*fl).toFixed(3)+')');g.addColorStop(1,'rgba(255,60,30,0)');c.fillStyle=g;c.fillRect(-rr,-rr,rr*2,rr*2);c.restore()}
  if(i===2){const [ax,ay]=P(FX.glow[0],FX.glow[1]),[bx,by]=P(FX.glow[2],FX.glow[3]),cx=(ax+bx)/2,cy=(ay+by)/2,rr=Math.max(bx-ax,by-ay)*.65,pl=.45+.3*Math.sin(u*.25);   // the raised spear pulses
    const g=c.createRadialGradient(cx,cy,1,cx,cy,rr);g.addColorStop(0,'rgba(255,200,110,'+(.45*pl).toFixed(3)+')');g.addColorStop(1,'rgba(255,120,40,0)');c.fillStyle=g;c.fillRect(cx-rr,cy-rr,rr*2,rr*2);
    s.pt=s.pt||[];if(u%2===0)for(let q=0;q<2;q++)s.pt.push({x:ax+Math.random()*(bx-ax),y:ay+Math.random()*(by-ay),vx:(Math.random()-.5)*.4,vy:-.3-Math.random()*.6,l:30+Math.random()*20})}
  if(i===3){const [x1,y]=P(FX.streak[2],FX.streak[1]),[x0]=P(FX.streak[0],0),k=Math.min(1,u/16),hx=x1+(x0-x1)*k;   // a streak of light runs along the thrown spear
    const g=c.createLinearGradient(hx,0,hx+(x1-x0)*.6,0);g.addColorStop(0,'rgba(255,245,200,.9)');g.addColorStop(1,'rgba(255,170,60,0)');c.fillStyle=g;c.fillRect(Math.min(hx,x1),y-2,Math.abs(x1-hx)+1,4);
    if(u<20)for(let q=0;q<2;q++){s.pt=s.pt||[];s.pt.push({x:hx,y:y+(Math.random()-.5)*4,vx:.6+Math.random()*.8,vy:(Math.random()-.5)*.5,l:18+Math.random()*10})}}
  if(s.pt){for(const p of s.pt){p.x+=p.vx;p.y+=p.vy;p.l--;c.fillStyle=p.l>20?'#fff2c0':'#ffb050';c.fillRect(Math.round(p.x),Math.round(p.y),1,1)}s.pt=s.pt.filter(p=>p.l>0)}
  c.restore();
  // fog drifting across, in front of everything
  {const fg=epuFog(),ox=-((t*.45)%fg.width);c.save();c.globalAlpha=.55*fin0*fin;c.drawImage(fg,Math.round(ox),0);c.drawImage(fg,Math.round(ox+fg.width),0);c.restore()}
  if(i===3&&u<9){c.save();c.fillStyle='rgba(255,250,235,'+(.55*(1-u/9)).toFixed(3)+')';c.fillRect(0,0,LW,LH);c.restore()}   // the flash of the throw
  if(i===2&&u===10)sfx('cast');if(i===3&&u===0)sfx('hit');
  OV=[];   // no names or bars over the painting
  if(t>=EPU_TOT)epuSceneEnd();return r}})();
const _epuPA=pressA;pressA=function(){if(mode==='battle'&&B&&B.epuSc){B.epuSc.t=Math.max(B.epuSc.t,EPU_TOT-EPU_X);return}return _epuPA()};
const _epuPB=pressB;pressB=function(){if(mode==='battle'&&B&&B.epuSc){B.epuSc.t=Math.max(B.epuSc.t,EPU_TOT-EPU_X);return}return _epuPB()};

/* ======================================================================
   Option 2 (Dec 6, for comparison): the same scene built from separate pieces and moved in code.
   0-70: the crack of light opens behind the worn-out hero. 60-110: the Epunamun steps out of it, glowing, and walks to the
   hero's side (a small shake); the hero looks up. 150: he raises a spear, which pulses and sheds sparks. 230: the throw:
   the spear flies across the screen with a golden trail into the giant; flash, shake, sparks; the hero stands firm.
   ====================================================================== */
const EPL_TOT=300;
function drawEpuLayers(c,s){const t=s.t++,I=EPL_IMG,H0=I.hero[S&&epuLook()]||I.hero.llanka,HD=EPL.hero[S&&epuLook()]||EPL.hero.llanka;
  const w=Math.round(LH*EPL.bg.w/EPL.bg.h),x0=Math.round((LW-w)/2),X=n=>x0+n*w,Y=n=>n*LH,GY=Math.round(Y(.82));
  const ease=q=>q<0?0:q>1?1:q*q*(3-2*q),fin=t>EPL_TOT-16?Math.max(0,(EPL_TOT-t)/16):1,fin0=Math.min(1,t/12);
  let shx=0,shy=0;const shk=(a,t0,len)=>{if(t>=t0&&t<t0+len){const q=a*(1-(t-t0)/len);shx+=Math.round((Math.random()-.5)*2*q);shy+=Math.round((Math.random()-.5)*2*q)}};
  shk(2,62,16);shk(7,244,22);
  // at the end the camera drifts so the painted giant lands where the battle sprite stands (head centre at .232 of the painting)
  const be=B.en&&B.en[0],cam=ease((t-250)/40),camX=be&&be._cx!=null?Math.round(cam*(be._cx-(x0+.232*w))):0,camY=be&&be._y!=null&&be._cvs?Math.round(cam*((be._y+(be._ly||0)+be._cvs.height*.5)-Y(.385))):0;
  c.save();c.globalAlpha=fin0*fin;c.fillStyle='#0b0d16';c.fillRect(0,0,LW,LH);c.translate(shx+camX,shy+camY);
  c.imageSmoothingEnabled=true;c.drawImage(I.bg,x0,0,w,LH);c.drawImage(I.bg,0,0,8,EPL.bg.h,x0-60,0,61,LH);c.drawImage(I.bg,0,EPL.bg.h-8,EPL.bg.w,8,x0-60,LH-1,w+120,40);c.imageSmoothingEnabled=false;   // the painting's own edges fill any gap the drift opens
  const spr=(im,d,x,a,tint)=>{const dx=Math.round(x-d.ax),dy=GY-d.h;c.save();c.globalAlpha*=a;c.drawImage(im,dx,dy);
    if(tint>0){const [k,g]=mk(d.w,d.h);g.drawImage(im,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,210,150,1)';g.fillRect(0,0,d.w,d.h);c.globalCompositeOperation='lighter';c.globalAlpha*=tint;c.drawImage(k,dx,dy)}c.restore();return[dx,dy]};
  // the crack of light
  const cx=X(.79),cy0=Y(.2),cy1=Y(.62),open=ease(t/25),shut=1-ease((t-95)/35);
  if(open*shut>0){const fl=.65+.2*Math.sin(t*.9)+.15*Math.sin(t*2.3);c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=open*shut;
    const g=c.createRadialGradient(cx,(cy0+cy1)/2,1,cx,(cy0+cy1)/2,(cy1-cy0)*.7);g.addColorStop(0,'rgba(255,110,60,'+(.45*fl).toFixed(3)+')');g.addColorStop(1,'rgba(255,50,30,0)');
    c.save();c.translate(cx,(cy0+cy1)/2);c.scale(.35,1);c.translate(-cx,-(cy0+cy1)/2);c.fillStyle=g;c.fillRect(cx-(cy1-cy0),cy0-20,(cy1-cy0)*2,cy1-cy0+40);c.restore();
    c.strokeStyle='rgba(255,220,170,'+fl.toFixed(2)+')';c.lineWidth=1.5;c.beginPath();const len=(cy1-cy0)*open;let x=cx,y=(cy0+cy1)/2-len/2;c.moveTo(x,y);
    for(let k=1;k<=9;k++){y+=len/9;x=cx+((k*37+Math.floor(t/4)*13)%7-3)*.8;c.lineTo(x,y)}c.stroke();c.restore()}
  // the Epunamun
  const ex0=cx,ex1=X(.69),ep=t<60?-1:t<150?(t<110?0:1):t<230?2:3,exq=ease((t-60)/50),ex=ex0+(ex1-ex0)*exq;
  let eDx=0,eDy=0;
  const lean=ep===2&&t>=214?Math.round(2*Math.min(1,(t-214)/10)):ep===3?-Math.round(4*Math.max(0,1-(t-230)/12)):0;   // he leans back before the throw and lunges into it
  if(ep>=0){const d=EPL.epu[ep],a=Math.min(1,(t-60)/20);[eDx,eDy]=spr(I.epu[ep],d,(ep===0?ex:ex1)+lean,a,Math.max(0,1-(t-60)/40))}
  // the hero
  const hp=t<85?0:t<232?1:2;spr(H0[hp],HD[hp],X(.87),1,0);
  c.save();c.globalCompositeOperation='lighter';
  // the raised spear pulses and sheds sparks
  if(ep===2){const d=EPL.epu[2],tx=eDx+d.tip[0],ty=eDy+d.tip[1],pl=.5+.3*Math.sin((t-150)*.25),rr=14;
    const g=c.createRadialGradient(tx+4,ty+4,1,tx+4,ty+4,rr);g.addColorStop(0,'rgba(255,215,130,'+(.7*pl).toFixed(3)+')');g.addColorStop(1,'rgba(255,120,40,0)');c.fillStyle=g;c.fillRect(tx-rr,ty-rr,rr*2+8,rr*2+8);
    if(t%2===0)s.pt.push({x:tx+Math.random()*16,y:ty+Math.random()*10,vx:(Math.random()-.5)*.4,vy:-.3-Math.random()*.6,l:26+Math.random()*16})}
  // the throw: the spear speeds from his hand in a low arc, turning with its path, and pierces the giant's chest:
  // a short hit-stop, a shockwave, stone chips, glowing cracks; the head sinks in (only the shaft outside stays visible) and quivers
  const tgx=X(.29),tgy=Y(.385),SK=.7,SD={w:Math.round(EPL.spear.w*SK),h:Math.round(EPL.spear.h*SK)},TF=230,TH=244;   // the spear drawn a bit smaller: the throw is short on a narrow screen
  if(t>=TF){const d=EPL.epu[3],hx=eDx+d.hand[0]-6,hy=eDy+d.hand[1]+2;   // the point leaves from just in front of his hand
    if(!s.sp)s.sp={hx,hy,cr:[...Array(7)].map((_,k)=>{const a0=k/7*6.28+Math.random()*.5;let x=0,y=0;const pts=[[0,0]];for(let j=0;j<4;j++){x+=Math.cos(a0+(Math.random()-.5)*.9)*(3+Math.random()*4);y+=Math.sin(a0+(Math.random()-.5)*.9)*(3+Math.random()*4);pts.push([x,y])}return pts})};
    const P0=s.sp,qq=Math.min(1,(t-TF)/(TH-TF)),q=qq*qq*(1.6-.6*qq),arc=-Math.sin(q*Math.PI)*5;   // speeding up, a low arc
    let tx=P0.hx+(tgx-P0.hx)*q,ty=P0.hy+(tgy-P0.hy)*q+arc,ang=Math.atan2((tgy-P0.hy)-Math.cos(q*Math.PI)*5*Math.PI,(tgx-P0.hx));
    const angF=Math.atan2((tgy-P0.hy)+5*Math.PI,tgx-P0.hx),hs=t===TH&&(s.hs=(s.hs||0)+1)<6,dep=t<TH?0:Math.min(18,(t-TH)*4.5);   // hs: hit-stop; dep: how deep the head sinks in
    if(t>=TH){tx=tgx+Math.cos(angF)*dep;ty=tgy+Math.sin(angF)*dep;ang=angF;P0.angF=angF}
    const quiv=t>TH+4?Math.sin((t-TH)*1.4)*.09*Math.max(0,1-(t-TH)/45):0;
    // the trail and speed lines while it flies
    if(t<TH){const tl=40+30*q;c.save();c.translate(tx,ty);c.rotate(ang-Math.PI);const g=c.createLinearGradient(SD.w*.3,0,SD.w+tl,0);g.addColorStop(0,'rgba(255,240,190,.95)');g.addColorStop(1,'rgba(255,150,50,0)');c.fillStyle=g;c.fillRect(Math.round(SD.w*.3),-2,Math.round(SD.w*.7+tl),4);   // the golden trail, along the spear
      c.fillStyle='rgba(255,230,170,.35)';for(let k=0;k<3;k++)c.fillRect(Math.round(SD.w*.5+k*9),Math.round((k-1)*6+((t*7+k*5)%5)-2),24+k*8,1);c.restore();   // speed lines
      for(let k=0;k<2;k++)s.pt.push({x:tx+SD.w*.55,y:ty+(Math.random()-.5)*5,vx:.8+Math.random(),vy:(Math.random()-.5)*.5,l:18+Math.random()*10})}
    if(t===TH&&!s.boom){s.boom=1;for(let k=0;k<22;k++){const a=Math.random()*6.28,v=.6+Math.random()*1.8;s.pt.push({x:tgx,y:tgy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:20+Math.random()*14})}
      for(let k=0;k<16;k++){const a=-Math.PI/2+(Math.random()-.5)*2.6,v=.8+Math.random()*1.6;(s.ch=s.ch||[]).push({x:tgx,y:tgy,vx:Math.cos(a)*v+.4,vy:Math.sin(a)*v,l:40+Math.random()*20,c:['#b8ab90','#8e826c','#d8ccb0'][k%3]})}}
    // the wound: dark cracks lined with light, spreading from where the spear went in
    if(t>=TH){const g2=Math.min(1,(t-TH)/10);c.restore();c.save();c.lineCap='round';
      for(const pts of P0.cr){const m=Math.max(1,Math.round(g2*(pts.length-1)));c.beginPath();c.moveTo(tgx+pts[0][0],tgy+pts[0][1]);for(let j=1;j<=m;j++)c.lineTo(tgx+pts[j][0],tgy+pts[j][1]);
        c.strokeStyle='rgba(255,140,50,.85)';c.lineWidth=2.5;c.stroke();c.strokeStyle='rgba(40,20,10,.95)';c.lineWidth=1;c.stroke()}
      c.restore();c.save();c.globalCompositeOperation='lighter';
      const rq=Math.min(1,(t-TH)/16);if(rq<1){c.strokeStyle='rgba(255,230,170,'+(1-rq).toFixed(2)+')';c.lineWidth=2;c.beginPath();c.ellipse(tgx,tgy,4+rq*34,3+rq*20,0,0,6.28);c.stroke()}}   // the shockwave
    // the spear itself, drawn normally; once it is in, everything left of the entry point is hidden inside the giant
    c.restore();c.save();if(t>=TH){c.beginPath();c.rect(tgx,0,LW,LH);c.clip()}
    c.translate(Math.round(tx),Math.round(ty));c.rotate(ang-Math.PI+quiv);c.drawImage(I.spear,0,-Math.round(SD.h/2),SD.w,SD.h);c.restore();
    if(hs)s.t--;   // hit-stop: the moment of impact holds for a few frames
    if(s.ch){for(const p of s.ch){p.x+=p.vx;p.y+=p.vy;p.vy+=.12;p.l--;c.fillStyle=p.c;c.fillRect(Math.round(p.x),Math.round(p.y),2,2)}s.ch=s.ch.filter(p=>p.l>0)}
    c.save();c.globalCompositeOperation='lighter'}
  for(const p of s.pt){p.x+=p.vx;p.y+=p.vy;p.l--;c.fillStyle=p.l>18?'#fff2c0':'#ffb050';c.fillRect(Math.round(p.x),Math.round(p.y),1,1)}s.pt=s.pt.filter(p=>p.l>0);
  c.restore();
  // fog drifting in front; flashes
  {const fg=epuFog(),ox=-((t*.45)%fg.width);c.save();c.globalAlpha*=.5;c.drawImage(fg,Math.round(ox),0);c.drawImage(fg,Math.round(ox+fg.width),0);c.restore()}
  if(t>=230&&t<238){c.fillStyle='rgba(255,250,235,'+(.35*(1-(t-230)/8)).toFixed(3)+')';c.fillRect(-10,-10,LW+20,LH+20)}
  if(t>=244&&t<253){c.fillStyle='rgba(255,250,235,'+(.55*(1-(t-244)/9)).toFixed(3)+')';c.fillRect(-10,-10,LW+20,LH+20)}
  c.restore();
  if(t===62)sfx('cast');if(t===150)sfx('cast');if(t===230)sfx('zap');if(t===244&&!s.hitS){s.hitS=1;sfx('hit');setTimeout(()=>sfx('shatter'),60)}}

/* The Epunamun's spear in the battle (both options): it sits in the battle sprite's chest at the spot the scene used
   (15 px right of centre, half way from the antler tips to the foot of the throne), at the scene's angle and depth.
   Option 1 flies it in first (fast, with a trail), then hit-stop, flash, shake, stone chips, a shockwave and cracks.
   The spear quivers and fades after about two seconds; the wound (a dark hole and glowing cracks) stays on the giant
   for the rest of the battle, and goes away only when it is defeated. */
function drawLaySpear(c,sp){if(typeof EPL_IMG==='undefined')return;const e=sp.e,cv=e._cvs;if(!cv||e.dead||B.defA||!B.en.includes(e))return;sp.t++;
  const L=sp.lay,FT=12,tx=e._cx+Math.ceil(cv.width/2)-EPU_WX,ty=e._y+(e._ly||0)+EPU_WY,SK=.7,w=Math.round(EPL.spear.w*SK),h=Math.round(EPL.spear.h*SK),ca=Math.cos(L.ang),sa=Math.sin(L.ang);
  const k=L.fly?sp.t-FT:sp.t+40;sp.k=k;   // frames since the spear went in (option 2: it went in during the scene)
  if(k>=-1)e.wnd=sp;   // one frame early, so the lodged spear is already drawn when the flying one arrives   // from here the wound and the spear are part of the sprite (woundCanvas)
  if(L.fly&&k===0){epuSpearHit();for(let i=0;i<16;i++){const a=-Math.PI/2+(Math.random()-.5)*2.6,v=.8+Math.random()*1.6;B.parts.push({x:tx,y:ty,vx:Math.cos(a)*v+.4,vy:Math.sin(a)*v,t:34+rnd(16),col:['#b8ab90','#8e826c','#d8ccb0'][i%3],big:i%3===0})}
    for(let i=0;i<18;i++){const a=Math.random()*6.28,v=.6+Math.random()*1.8;B.parts.push({x:tx,y:ty,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:20+rnd(14),col:['#fff2c0','#ffd27a','#ffb050'][i%3]})}}
  if(L.fly&&k>=0&&k<16){const q=k/16;c.save();c.globalCompositeOperation='lighter';c.strokeStyle='rgba(255,230,170,'+(1-q).toFixed(2)+')';c.lineWidth=2;c.beginPath();c.ellipse(tx,ty,4+q*34,3+q*20,0,0,6.28);c.stroke();c.restore()}   // the shockwave
  if(k<0){   /* Dec 11 (Brandon: it tipped and looked flimsy, then cut to a straight shot): the spear now comes from beyond the
     right edge, high, on one arc that ends exactly along the line it lodges on, so the flight and the hit are one motion.
     It turns with its path, moves fast from the first frame, and leaves a motion blur and a glowing wake. */
    const Sx=LW+70,Sy=ty-20,Dc=150,Cx=tx-ca*Dc,Cy=ty-sa*Dc;
    const at=q=>{const a=(1-q)*(1-q),b=2*(1-q)*q,d=q*q;return[a*Sx+b*Cx+d*tx,a*Sy+b*Cy+d*ty]};
    const tan=q=>Math.atan2(2*(1-q)*(Cy-Sy)+2*q*(ty-Cy),2*(1-q)*(Cx-Sx)+2*q*(tx-Cx));
    const qq=u=>Math.min(1,Math.max(0,u)),q=qq((k+FT)/FT);
    c.save();c.globalCompositeOperation='lighter';c.lineCap='round';   // the wake along the path already flown
    for(let j=0;j<10;j++){const q0=qq(q-(j+1)*.045),q1=qq(q-j*.045);if(q1<=0)break;const [x0,y0]=at(q0),[x1,y1]=at(q1);
      c.strokeStyle='rgba(255,'+(226-j*12)+','+(160-j*12)+','+(.55-j*.05).toFixed(2)+')';c.lineWidth=Math.max(1,5-j*.45);c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()}
    c.restore();
    for(let j=3;j>=0;j--){const qj=qq(q-j*.03),[x,y]=at(qj);c.save();c.globalAlpha=j?.22/j:1;c.translate(Math.round(x),Math.round(y));c.rotate(tan(qj)-Math.PI);
      c.drawImage(EPL_IMG.spear,0,-Math.round(h/2),w,h);c.restore()}
    if(k===-FT)sfx('cast')}}
/* Dec 6: the wound itself is ChatGPT's (Brandon's wounded-giant sheet): its hole, cracks and glow were cut out of that
   drawing, flipped for the battle's mirror, and are laid onto the giant's own frames at the same spot on the body.
   The giant alternates two slightly different drawings, so for each frame the chest is matched against the first one
   (a small search for the best fit) and the wound is shifted with it: it stays on the stone, it does not slide. */
const EPU_WOUND=(()=>{const im=new Image();im.src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAaCAYAAACpSkzOAAAEzklEQVR4Xu1VW1BTVxRd9+YBSVCQIJiEGN6hRBwFBRFRIeqIilqr4rO1th2r5aPTdqzjaMc6tdqOWj5qX4O2Hz7q6DioU7VYK77xUYUK46MgKsozgURCws3j7g6X8SpNHP3ww4+uv7vvPmudtc8++wCvCnasWUovYy/ss0iykvS0YUYmyVxOMWXy+CxBtOzn9aL4G/m5L7QR5r9CY9KGUH2LFYNYH/LiohAeH4PEIYngOA92/X4FR8ov+K3pwek9X9PY+SsD/uuBn6MBqmDwHi/qOxyobOnE7WYbZn+0ldFHawWR/HGZNL/ATNPNo2lO/njRjc1iFQjnTHmOwwv7v6GdG1fQ4mm5lBw7WCAwqkPp7RHJIll5cRHt3fxhn1Kd379V/J4+YewLlVFEqjGeYrRRpO6noALDQHp9aCLNyE4TSEpWv0P7tnzsR5iXnUGjhpvEeMbQlD45AWsarR1EUVJAKWPQbLFjhUmL8y4WDbwEmtAQ9FcGAUTo4Lxw+wi2TicieBcKctMQOzwVk5Z85scrntHx7eto28pFwi7kLIMOHzAzcSA0CgkeuruxPCUMM8IUSCU3tA4b9JwDh8ovMqHkRkVlNfPpEjNSMtIDigiYOSG7j8XeM9JTnF4rxEsXDKcMjYoOLh5K99ZNpXMrZ9GZtfOobM1i4f+PBclUt+uT556Nn8VZuaPowMkKZkTiYBoZrcFsYyhsrB1rfq3CxqUJ0EX0gywkDLfL/kG1w4vCwkkwLftJ5FkyMZNUXjdG56Rj4foSMS593AGb3p1JN+614K7VLoRcPh7fn7zIZOnyaV7+YFy+2YbCzdVQBssAtxdvxirx+YbpuNYqx94vlhPXYUdHqxWX65pg6XKisfZenyvK7ivu7aBVJaWMw+OD5ZGrV6jbjSJzBkWqWLR2utDR0gmFRAYOEnQxMhy08LhUUQvjo9uwVFxCedlZHC6/gpM19TjbZMNvNx4IPDvWvifwS4PloinYur2oqa0X7MqlElid3XB6ONRcb8fRmjbIFQq4eB5geTTYPVi27TJy9SqcetCNZp6FUaNGRLgS7ZwH1++3wGiIpmNn/+6dDAUrvhKIJ48ZQScqroo1JVYCYlk02TioI/vDGKkC6+UxIFgOtUyOUBAMmhDsuNPFmE16vJWZgqsNzYwpPhrpr8UhWT8I7Q4nTly7JQgJdhZMGUe7j5zq0xherw/BSiU+OHCGqRxmpqlpA+E8dh/eTh4NPCEmQonv3h8GV5eK/mpiIdPqgHNV2P3Hk1k4d3IOVdc9gNVmC3xhexCriaIEgwYpqiCYJF3YU1mHoqkGROvVqKlqxC+XmjBtZBxi4tIwt3inX/fu3VREhau+FePPfCakUimCACSESFF6oxnZhlDEaPQIDtNBHdQfEw0aXLvVDkvjfZRuKvK7R0+LiKULBM7nQ8/qgzcbwbg5JMbGI/3L48yW2Wa6et2ONokEZbeaGauDI1NT7+R+jIK8LDr8Z9/nxM/y00jQRdEAhkeOLgz2EDW2n6gQ8nNiNMQpFEgy6LDz2BlmnCGSvBIZwrQ68CyDo6cv+vE+6e0AqH3YIixIigqnxnaHmNHo9qHu7h0mSR0ulGzhomlwtbbh3M0GtHkkASv00nDoh9XPnXf/49XGv9Hs8fK8Ni9MAAAAAElFTkSuQmCC";return im})(),EPU_WX=79,EPU_WY=77,EPU_WR=13;
function woundOffset(e,src){e._woff=e._woff||new Map();if(e._woff.has(src))return e._woff.get(src);
  const W=src.width,H=src.height,lum=c=>{const d=c.getContext('2d').getImageData(0,0,W,H).data,o=new Float32Array(W*H);for(let i=0;i<W*H;i++)o[i]=d[i*4+3]>40?d[i*4]*.3+d[i*4+1]*.55+d[i*4+2]*.15:-60;return o};
  if(!e._wref){e._wref=lum(src);e._woff.set(src,[0,0]);return[0,0]}
  const A=e._wref,Bv=lum(src);let best=[0,0],bs=1e18;
  for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){let sum=0;for(let y=EPU_WY-16;y<EPU_WY+16;y++)for(let x=EPU_WX-18;x<EPU_WX+18;x++){const v=A[y*W+x]-Bv[(y+dy)*W+x+dx];sum+=v*v}if(sum<bs){bs=sum;best=[dx,dy]}}
  e._woff.set(src,best);return best}
function woundCanvas(e,src){const sp=e.wnd,L=sp.lay,W=src.width,H=src.height;
  if(!e._wc||e._wc.width!==W||e._wc.height!==H){e._wc=document.createElement('canvas');e._wc.width=W;e._wc.height=H}
  const g=e._wc.getContext('2d'),k=sp.k==null?999:sp.k,SK=.7,w=Math.round(EPL.spear.w*SK),h=Math.round(EPL.spear.h*SK),[ox,oy]=woundOffset(e,src);
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;g.drawImage(src,0,0);
  const lx=EPU_WX+ox,ly=EPU_WY+oy;
  if(EPU_WOUND.complete&&EPU_WOUND.naturalWidth){g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=Math.min(1,Math.max(0,k+2)/6);g.drawImage(EPU_WOUND,lx-EPU_WR,ly-EPU_WR);g.restore()}
  const al=k>95?Math.max(0,1-(k-95)/30):1;
  if(al>0&&typeof EPL_IMG!=='undefined'){const dep=L.fly?Math.min(L.dep,Math.max(0,k)*4.5):L.dep,qv=k>4?Math.sin(k*1.4)*.09*Math.max(0,1-k/45):0,tx=Math.ceil(W/2)-lx,ty=ly;
    g.save();g.translate(Math.ceil(W/2),0);g.scale(-1,1);g.globalAlpha=al;g.beginPath();g.rect(tx,-H,W*2,H*3);g.clip();g.translate(Math.round(tx+Math.cos(L.ang)*dep),Math.round(ty+Math.sin(L.ang)*dep));g.rotate(L.ang-Math.PI+qv);g.drawImage(EPL_IMG.spear,0,-Math.round(h/2),w,h);g.restore()}
  return e._wc}
