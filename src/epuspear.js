/* ======================================================================
   Epunamun's spear (Nov 29): in the last form of the final battle, if you beat the Epunamun, his second spear flies in
   from the upper right (the hero's side), trailing light, and runs Rüf Fütra Ngoymatulfe through: the head drives into
   the body and comes out the far side, the part inside the body is hidden by it (masked with the boss's own silhouette),
   with dark wounds where it goes in and out. Flash, shake, a big damage number; it quivers and fades.
   Damage is 15% of the form's newen (was a flat 15).
   ====================================================================== */
function epuSpear(e,d){if(!B)return;B.spear={e,d,t:0,hit:0}}
function epuSpearHit(){const sp=B&&B.spear;if(!sp||sp.hit)return;sp.hit=1;const e=sp.e;e.hp=Math.max(1,e.hp-sp.d);e.hit=16;
  B.flash=16;B.shake=14;sfx('hit');setTimeout(()=>sfx('cast'),90);const p=epos(e);B.pops.push({x:p.x,y:p.y-14,txt:'-'+sp.d,col:'#ffd27a',t:60})}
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
(function(){const _rb=renderBattle;renderBattle=function(){const r=_rb.apply(this,arguments);const sp=B&&B.spear;if(!sp||sp.t>140)return r;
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
function epuScene(cb){if(typeof EPU_IMGS!=='undefined')EPU_IMG=EPU_IMGS[S&&S.hero]||EPU_IMGS.llanka;if(!B||typeof EPU_IMG==='undefined'||!EPU_IMG.every(im=>im.complete&&im.naturalWidth))return cb();
  const d=document.getElementById('dlg');if(d)d.style.display='none';active=null;
  B.epuSc={t:0,cb};if(typeof ngenWake==='function')ngenWake()}
function epuSceneEnd(){const s=B&&B.epuSc;if(!s)return;B.epuSc=null;s.cb()}
/* Dec 6: the frames move. Each frame pushes in slowly; fog drifts across; the crack of light flickers (frames 1-2);
   a small shake as he steps out (2); the raised spear pulses and sheds sparks (3); a flash, a shake and a streak of
   light along the thrown spear (4). Where the light is in each painting was measured from the frames (EPU_FX). */
const EPU_FX={"llanka": {"crack": [0.879, 0.34], "glow": [0.565, 0.182, 0.823, 0.399], "streak": [0.336, 0.406, 0.693]}, "millaray": {"crack": [0.869, 0.34], "glow": [0.63, 0.241, 0.893, 0.396], "streak": [0.424, 0.405, 0.638]}, "ayelen": {"crack": [0.899, 0.34], "glow": [0.586, 0.173, 0.948, 0.399], "streak": [0.367, 0.402, 0.625]}, "kallfurungi": {"crack": [0.916, 0.34], "glow": [0.547, 0.202, 0.922, 0.399], "streak": [0.349, 0.412, 0.737]}};
let EPU_FOG=null;
function epuFog(){if(EPU_FOG)return EPU_FOG;const W=LW*2,[cv,g]=mk(W,LH);let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<46;i++){const x=rn()*W,y=LH*(.35+rn()*.7),rx=30+rn()*70,ry=8+rn()*18,gr=g.createRadialGradient(x,y,1,x,y,rx);
    gr.addColorStop(0,'rgba(220,225,240,'+(.10+rn()*.12).toFixed(3)+')');gr.addColorStop(1,'rgba(220,225,240,0)');g.save();g.translate(x,y);g.scale(1,ry/rx);g.translate(-x,-y);g.fillStyle=gr;g.fillRect(x-rx,y-rx,rx*2,rx*2);g.restore()}
  return EPU_FOG=cv}
(function(){const _rb=renderBattle;renderBattle=function(){const r=_rb.apply(this,arguments);const s=B&&B.epuSc;if(!s)return r;
  const c=lx,t=s.t++;let i=0,t0=0;while(i<3&&t>=t0+EPU_T[i]){t0+=EPU_T[i];i++}
  const u=t-t0,fin=t>=EPU_TOT-EPU_X?Math.max(0,(EPU_TOT-t)/EPU_X):1,fin0=t<EPU_X?t/EPU_X:1,FX=EPU_FX[S&&S.hero]||EPU_FX.llanka;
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
