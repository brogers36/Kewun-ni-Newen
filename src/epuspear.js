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
(function(){const _rb=renderBattle;renderBattle=function(){const r=_rb.apply(this,arguments);const s=B&&B.epuSc;if(!s)return r;
  const c=lx,t=s.t++;let i=0,t0=0;while(i<3&&t>=t0+EPU_T[i]){t0+=EPU_T[i];i++}
  const fin=t>=EPU_TOT-EPU_X?Math.max(0,(EPU_TOT-t)/EPU_X):1,fin0=t<EPU_X?t/EPU_X:1;
  const draw=(im,a)=>{const k=LH/im.naturalHeight,w=im.naturalWidth*k,x0=Math.round((LW-w)/2);c.save();c.globalAlpha=a;c.imageSmoothingEnabled=true;   // fitted to the screen height, so nothing (the hero!) is cut off
    if(x0>0){const sw=Math.min(40,im.naturalWidth*.06);c.drawImage(im,0,0,sw,im.naturalHeight,0,0,x0+1,LH);c.drawImage(im,im.naturalWidth-sw,0,sw,im.naturalHeight,LW-x0-1,0,x0+1,LH);   // wide screens: the frame's own edges stretched into the side bands, darkened
      c.fillStyle='rgba(10,12,20,.55)';c.fillRect(0,0,x0,LH);c.fillRect(LW-x0,0,x0,LH)}
    c.drawImage(im,x0,0,Math.round(w),LH);c.restore()};
  c.save();c.fillStyle='rgba(0,0,0,'+(.85*fin0*fin).toFixed(2)+')';c.fillRect(0,0,LW,LH);c.restore();
  draw(EPU_IMG[i],fin0*fin);
  const into=t-t0;if(i>0&&into<EPU_X)draw(EPU_IMG[i-1],(1-into/EPU_X)*fin);   // cross-fade from the frame before
  if(i===2&&into===10)sfx('cast');
  OV=[];   // no names or bars over the painting
  if(t>=EPU_TOT)epuSceneEnd();return r}})();
const _epuPA=pressA;pressA=function(){if(mode==='battle'&&B&&B.epuSc){B.epuSc.t=Math.max(B.epuSc.t,EPU_TOT-EPU_X);return}return _epuPA()};
const _epuPB=pressB;pressB=function(){if(mode==='battle'&&B&&B.epuSc){B.epuSc.t=Math.max(B.epuSc.t,EPU_TOT-EPU_X);return}return _epuPB()};
