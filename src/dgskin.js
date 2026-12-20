/* ============================================================
   Dec 20: every dungeon its own stone (Brandon: "the dungeons are all the same color and vibe").
   - Each dungeon has a skin: its floor, the face of its walls and the top of its walls are painted squares (96 px at the 2x size,
     laid mirrored so no seam shows, as in Kuyfi Mapu's caves), in place of the one slab floor and brick wall every dungeon
     shared in a different tint:
       d*  Trülke-wekufü's sea cave   wet dark sand with shells; black sea rock with barnacles and kelp
       nd* the Witranalwe's lair      packed earth and leaf litter; an earth bank with roots and timber props
       pd* the Cherufe's dwelling     basalt slabs with glowing seams; basalt columns; ash on top
       wd* the Kalewche's sea cave    wet shingle; blue-green water-worn rock with mussels
       ed* the Walichu's chenque      pale earth with flat stones; dry-stacked slabs (pirka)
       fd* the cave of forgetting     faded violet flagstones; grey rock with pale crystals
   - The rooms are reshaped by outcrops and features (src/dgdecor.js, made by tools/dg_decor.js): solid tiles drawn here per skin.
   - When Gemini's drawings arrive (docs/Kewun_Dungeons_Gemini.docx -> tools/dg_art.py -> DGART), they replace the painted squares
     and objects; until then this file paints them itself.
   ============================================================ */
const DGSKIN_OF=id=>{const m=/^(nd|pd|wd|ed|fd|d)\d$/.exec(id||'');return m?{d:'lafken',nd:'nagche',pd:'pewen',wd:'wil',ed:'puel',fd:'ngoy'}[m[1]]:null};
function dgRng(s){let a=s>>>0||1;return()=>{a^=a<<13;a>>>=0;a^=a>>17;a^=a<<5;a>>>=0;return a/4294967296}}
const dgHex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
/* paints a 96x96 square from a function f(u,v,rnd)->[r,g,b] */
function dgSquare(seed,f){const [cv,c]=mk(96,96),id=c.createImageData(96,96),d=id.data,r=dgRng(seed);
  for(let v=0;v<96;v++)for(let u=0;u<96;u++){const col=f(u,v,r),i=(v*96+u)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=255}c.putImageData(id,0,0);return cv}
const dgN=(u,v,s,k)=>{const x=Math.floor(u/s),y=Math.floor(v/s);let h=Math.sin(x*127.1+y*311.7+k*74.7)*43758.5453;return h-Math.floor(h)};
const dgV=(u,v,s,k)=>{const fx=u/s,fy=v/s,x0=Math.floor(fx),y0=Math.floor(fy),ax=fx-x0,ay=fy-y0,H=(x,y)=>{let h=Math.sin(x*127.1+y*311.7+k*74.7)*43758.5453;return h-Math.floor(h)};
  const a=H(x0,y0)*(1-ax)+H(x0+1,y0)*ax,b=H(x0,y0+1)*(1-ax)+H(x0+1,y0+1)*ax;return a*(1-ay)+b*ay};
const dgRamp=(R,t)=>R[Math.max(0,Math.min(R.length-1,Math.floor(t*R.length)))];
/* stones laid on a plane: returns [cellDist, edgeDist, cellId] of a jittered grid (Worley) */
function dgCell(u,v,s,k){const gx=Math.floor(u/s),gy=Math.floor(v/s);let d1=1e9,d2=1e9,id=0;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const cx=gx+i,cy=gy+j,px=(cx+.15+.7*dgN(cx,cy,1,k))*s,py=(cy+.15+.7*dgN(cx,cy,1,k+9))*s,d=Math.hypot(u-px,v-py);
    if(d<d1){d2=d1;d1=d;id=cx*31+cy*17}else if(d<d2)d2=d}return [d1/s,(d2-d1)/s,id]}
const DGP={
  lafken:{fl:['#2e2a24','#3c362c','#4a4236','#5a5040'],shell:['#e8dcc8','#d8a8a0'],wf:['#14181c','#20262c','#2c343a','#3c464c'],kelp:['#1e4a2c','#2e6a3a'],bar:'#b8b4a4',tp:['#161a1e','#1e2428'],moss:'#2a5034'},
  nagche:{fl:['#2c2016','#3a2a1c','#4a3624','#5a4630'],leaf:['#6a5a24','#8a6a2c','#4e5a26'],wf:['#24180e','#342214','#46301c','#5a4024'],root:['#1a120a','#6a4c2c'],beam:['#3a2614','#5a3c20','#7a5430'],tp:['#1c2a16','#26381c'],moss:'#3a5a26'},
  pewen:{fl:['#120c0c','#1c1414','#261c1a','#302422'],glow:['#c83010','#f86018','#ffb040'],wf:['#141010','#201818','#2c2222','#3c302e'],tp:['#2a2626','#3a3534','#4a4442'],ember:'#ff9040'},
  wil:{fl:['#1e2a2e','#2a3a40','#3a4c52','#4e6268'],wet:'#7a9aa2',wf:['#0e1c22','#16282e','#20363e','#2e4850'],mus:['#141824','#2a3448'],tp:['#12201e','#1a2c28'],moss:'#2e5a44'},
  puel:{fl:['#5a4a32','#6e5c40','#82704e','#968460'],slab:['#7a7468','#968e80','#aaa294'],wf:['#3a3226','#5a4e3c','#766a54','#92866c'],grass:['#8a7a3a','#b0a050'],tp:['#4a4230','#5e5440']},
  ngoy:{fl:['#26202e','#302a3a','#3c3448','#4a4258'],wf:['#18141e','#221c2a','#2e2638','#3c3448'],cry:['#8a80b0','#c8c0e8','#f0ecff'],tp:['#1e1a24','#28222e']}};
const DGT={};   // the painted squares, by skin: [floor, wall face, wall top]
function dgTextures(sk){if(DGT[sk])return DGT[sk];const P=DGP[sk],H=dgHex,seed={lafken:11,nagche:22,pewen:33,wil:44,puel:55,ngoy:66}[sk];
  const R=a=>a.map(H);let fl,wf,tp;
  if(sk==='lafken'){const F=R(P.fl),W=R(P.wf),K=R(P.kelp),T=R(P.tp);
    fl=dgSquare(seed,(u,v)=>{const rip=Math.sin((v+6*Math.sin(u/14))/4.2);let t=dgV(u,v,24,1)*.55+dgV(u,v,6,2)*.3+(rip>.85?.25:0);const n=dgN(u,v,1,3);
      if(n>.992)return H(P.shell[n>.997?1:0]);if(dgN(u,v,2,4)>.985)return F[0];return dgRamp(F,t)});
    wf=dgSquare(seed+1,(u,v)=>{const st=Math.floor((v+4*dgV(u,0,16,5))/12);let t=.25+dgV(u,v,10,6)*.45+(st%2?.12:0);if(((v+4*dgV(u,0,16,5))%12)<1.2)return W[0];
      const kx=(u%24),kl=8+18*dgN(Math.floor(u/24),0,1,7);if(kx>=10&&kx<=12&&v<kl)return K[(kx===11)?1:0];
      if(dgN(u,v,1,8)>.985&&v>40)return H(P.bar);return dgRamp(W,t)});
    tp=dgSquare(seed+2,(u,v)=>{if(dgN(u,v,3,9)>.9)return H(P.moss);return dgRamp(T,dgV(u,v,5,10))})}
  else if(sk==='nagche'){const F=R(P.fl),L=R(P.leaf),W=R(P.wf),Rt=R(P.root),B=R(P.beam),T=R(P.tp);
    fl=dgSquare(seed,(u,v)=>{const n=dgN(u,v,3,1);if(n>.93){const k=Math.floor(dgN(u,v,3,2)*3);return L[k]}if(dgN(u,v,1,3)>.97)return F[3];return dgRamp(F,dgV(u,v,20,4)*.6+dgV(u,v,4,5)*.35)});
    wf=dgSquare(seed+1,(u,v)=>{const bx=u%48;if(bx<6){if(bx===0||bx===5)return B[0];return B[(bx<3)?2:1]}   // a timber prop every 48 px (24 at 1x)
      if(v<7&&v>=4)return B[1];if(v<4)return B[0];
      const rx=u%13,rl=10+30*dgN(Math.floor(u/13),0,1,6);if(rx===6&&v<rl+Math.sin(v/5)*2)return Rt[(v%7<4)?1:0];
      if(Math.abs(((v+6*dgV(u,0,20,7))%14)-7)<.8)return W[0];return dgRamp(W,.2+dgV(u,v,8,8)*.6)});
    tp=dgSquare(seed+2,(u,v)=>{const r=Math.abs(Math.sin(u/9+dgV(u,v,30,1)*5)-Math.cos(v/11));if(r<.06)return Rt[1];return dgN(u,v,3,2)>.88?H(P.moss):dgRamp(T,dgV(u,v,4,3))})}
  else if(sk==='pewen'){const F=R(P.fl),G=R(P.glow),W=R(P.wf),T=R(P.tp);
    fl=dgSquare(seed,(u,v)=>{const [d1,e]=dgCell(u,v,24,1);if(e<.025)return G[dgN(u,v,4,2)>.8?1:0];if(e<.06)return F[0];return dgRamp(F,.3+dgV(u,v,6,3)*.5-d1*.2)});
    wf=dgSquare(seed+1,(u,v)=>{const cx=u%16;if(cx===0)return W[0];if(cx===1)return W[3];const seg=Math.floor((v+((Math.floor(u/16)*7)%20))/26);if(((v+((Math.floor(u/16)*7)%20))%26)<1)return W[0];
      if(dgN(u,v,1,4)>.992)return G[1];return dgRamp(W,.25+(cx<6?.25:0)+dgV(u,v,6,5)*.3+(seg%2)*.05)});
    tp=dgSquare(seed+2,(u,v)=>{if(dgN(u,v,1,6)>.994)return H(P.ember);return dgRamp(T,dgV(u,v,12,7)*.6+dgV(u,v,3,8)*.3)})}
  else if(sk==='wil'){const F=R(P.fl),W=R(P.wf),Mu=R(P.mus),T=R(P.tp);
    fl=dgSquare(seed,(u,v)=>{const [d1,e,id]=dgCell(u,v,10,1);if(e<.12)return F[0];const t=.35+.4*(1-d1)+(id%5)*.04;if(d1<.18)return H(P.wet);return dgRamp(F,Math.min(.99,t))});
    wf=dgSquare(seed+1,(u,v)=>{const w=v+5*Math.sin(u/11)+3*dgV(u,0,20,2);if((w%16)<1.2)return W[0];
      if(v>60){const [d1]=dgCell(u,v,7,3);if(d1<.3&&dgN(u,v,7,4)>.5)return Mu[d1<.15?1:0]}
      if(u%17===5&&dgN(u,0,17,5)>.5&&v<50)return H(P.wet);return dgRamp(W,.25+dgV(u,v,9,6)*.55)});
    tp=dgSquare(seed+2,(u,v)=>dgN(u,v,3,7)>.9?H(P.moss):dgRamp(T,dgV(u,v,4,8)))}
  else if(sk==='puel'){const F=R(P.fl),S=R(P.slab),W=R(P.wf),G=R(P.grass),T=R(P.tp);
    fl=dgSquare(seed,(u,v)=>{const [d1,e,id]=dgCell(u,v,20,1);if(id%3===0){if(e<.05)return F[0];if(d1<.42)return dgRamp(S,.2+dgV(u,v,5,2)*.7)}if(dgN(u,v,1,3)>.98)return F[3];return dgRamp(F,.3+dgV(u,v,16,4)*.45+dgV(u,v,3,5)*.2)});
    wf=dgSquare(seed+1,(u,v)=>{const row=Math.floor(v/8),off=(row*13)%24,bx=(u+off)%24,bw=16+Math.floor(dgN(Math.floor((u+off)/24),row,1,6)*8);   // dry-stacked flat stones
      if(v%8===0||bx===0)return W[0];if(v%8===1)return W[3];return dgRamp(W,.3+dgV(u,v,5,7)*.45+(row%3)*.05)});
    tp=dgSquare(seed+2,(u,v)=>{if(dgN(u,v,2,8)>.9)return G[dgN(u,v,2,9)>.5?1:0];const [,e]=dgCell(u,v,16,10);if(e<.06)return T[0];return dgRamp(T.concat([S[0]]),dgV(u,v,6,11))})}
  else{const F=R(P.fl),W=R(P.wf),C=R(P.cry),T=R(P.tp);
    fl=dgSquare(seed,(u,v)=>{const x=u%24,y=v%24,off=(Math.floor(v/24)%2)*12,xx=(u+off)%24;if(y===0||xx===0)return F[0];if(dgN(u,v,1,1)>.993)return C[0];return dgRamp(F,.35+dgV(u,v,10,2)*.4+dgV(u,v,3,3)*.2)});
    wf=dgSquare(seed+1,(u,v)=>{const cx=(u+7)%32,cy=v%40;if(cy>20&&cy<34&&Math.abs(cx-16)<(34-cy)*.35)return C[Math.abs(cx-16)<2?2:(cx<16?1:0)];
      if(Math.abs(((v+5*dgV(u,0,18,4))%15)-7)<.7)return W[0];return dgRamp(W,.25+dgV(u,v,8,5)*.55)});
    tp=dgSquare(seed+2,(u,v)=>dgRamp(T,dgV(u,v,6,6)))}
  return DGT[sk]=[fl,wf,tp]}
/* Gemini's squares, when they have come (DGART.t[skin] = [floor, face, top] data URLs) */
const DGARTI={t:{},o:{}};
if(typeof DGART!=='undefined'){const ld=(u,f)=>{const im=new Image();im.onload=()=>f(im);im.src=u};
  for(const sk in (DGART.t||{}))DGART.t[sk].forEach((u,i)=>ld(u,im=>{(DGARTI.t[sk]=DGARTI.t[sk]||[])[i]=im;for(const k in DGG)delete DGG[k]}));
  for(const k in (DGART.o||{}))ld(DGART.o[k][0],im=>{DGARTI.o[k]={im,w:DGART.o[k][1],h:DGART.o[k][2]}})}
function dgSq(sk){const a=DGARTI.t[sk];if(a&&a[0]&&a[1]&&a[2])return a;return dgTextures(sk)}
function dgSuper(im){const [cv,c]=mk(192,192);c.imageSmoothingEnabled=false;for(const [fx,fy] of [[0,0],[1,0],[0,1],[1,1]]){c.save();c.translate(fx?192:0,fy?192:0);c.scale(fx?-1:1,fy?-1:1);c.drawImage(im,0,0,96,96);c.restore()}return cv}
/* ---------- the ground ---------- */
const DGG={};
function dgGround(wf){const sk=DGSKIN_OF(CUR);if(!sk)return null;const key=CUR+'|'+wf;if(DGG[key])return DGG[key];
  const T3=dgSq(sk),LIFT={lafken:1.55,pewen:1.35,wil:1.2,nagche:1.25,puel:1,ngoy:1.1}[sk],
    fl=(()=>{const f=dgSuper(T3[0]);if(!DGARTI.t[sk]||LIFT===1)return f;const [g,gx]=mk(192,192);gx.filter='brightness('+LIFT+') saturate(1.1)';gx.drawImage(f,0,0);return g})(),   // Gemini's floors are dark under the dungeon's own shade: lifted so the floor stands apart from the walls
    tp=dgSuper(T3[2]),
    fc=(()=>{const [f,fx]=mk(192,40);fx.imageSmoothingEnabled=false;const im=T3[1],n=im.naturalWidth||im.width,sc=n/96;   // the wall's face: the lower part of the square (its foot, where the barnacles, mussels and roots are), mirrored side to side
      fx.drawImage(im,0,56*sc,n,40*sc,0,0,96,40);fx.save();fx.translate(192,0);fx.scale(-1,1);fx.drawImage(im,0,56*sc,n,40*sc,0,0,96,40);fx.restore();return f})(),[cv,c]=mk(M.w*32,M.h*32);c.imageSmoothingEnabled=false;
  const W=(x,y)=>y<0||x<0||y>=M.h||x>=M.w||M.rows[y][x]==='%',deep=(/\d$/.exec(CUR)||['1'])[0]-1;
  for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){const X=x*32,Y=y*32,u=X%192,v=Y%192;
    if(!W(x,y)){if(M.rows[y][x]==='~'){c.drawImage(LAYERS[wf],x*16,y*16,16,16,X,Y,32,32)}else c.drawImage(fl,u,v,32,32,X,Y,32,32);
      if(W(x,y-1)){const g=c.createLinearGradient(0,Y,0,Y+12);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(X,Y,32,12)}
      continue}
    c.drawImage(tp,u,v,32,32,X,Y,32,32);c.fillStyle='rgba(0,0,0,.68)';c.fillRect(X,Y,32,32);
    if(!W(x,y+1)){c.drawImage(fc,u,0,32,40,X,Y+10,32,22);c.fillStyle='rgba(0,0,0,.55)';c.fillRect(X,Y+9,32,2);c.fillRect(X,Y+30,32,2)}
    c.fillStyle='rgba(0,0,0,.55)';if(!W(x-1,y))c.fillRect(X,Y,2,W(x,y+1)?32:10);if(!W(x+1,y))c.fillRect(X+30,Y,2,W(x,y+1)?32:10);if(!W(x,y-1))c.fillRect(X,Y,32,2)}
  if(deep>0){c.fillStyle='rgba(0,0,0,'+(.06*deep)+')';c.fillRect(0,0,cv.width,cv.height)}   // each floor down a little darker
  return DGG[key]=cv}
{const _hg=hdGround;hdGround=function(wf){if(typeof M!=='undefined'&&M&&DGSKIN_OF(CUR)&&LAYERS&&LAYERS[wf]){try{const g=dgGround(wf);if(g)return g}catch(e){}}return _hg.apply(this,arguments)}}
/* ---------- the outcrops and features ---------- */
const DGOC={};
function dgObj(sk,kind,v){const k=sk+kind+v;if(DGOC[k])return DGOC[k];const P=DGP[sk],H=dgHex;
  const W=40,Hh=44,[cv,c]=mk(W,Hh);c.imageSmoothingEnabled=false;const r=dgRng(v*97+kind.charCodeAt(0)*13+sk.length);
  const blob=(cx,cy,rx,ry,cols,out)=>{for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++){const q=(x*x)/(rx*rx)+(y*y)/(ry*ry);if(q>1)continue;
      const lit=(-x/rx-y/ry)*.5+.5,t=Math.max(0,Math.min(.999,lit*.8+(r()-.5)*.18));c.fillStyle=q>.82?out:cols[Math.floor(t*cols.length)];c.fillRect(cx+x,cy+y,1,1)}};
  const flat=kind==='i'&&(sk==='pewen'||sk==='wil'||sk==='lafken');
  if(flat){   // a pool on the floor: lava, or sea water, ringed by stones
    const ring=sk==='pewen'?P.wf:sk==='wil'?P.wf:P.wf,inner=sk==='pewen'?P.glow:['#0e3040','#164a5a','#2a6a78'];
    blob(20,30,17,11,ring.slice(1),ring[0]);blob(20,30,13,8,inner,inner[0]);
    if(sk!=='pewen'){c.fillStyle=H(P.kelp?P.kelp[1]:P.moss);c.fillRect(13,27,2,4);c.fillRect(25,31,2,3)}
    cv._flat=1}
  else if(sk==='lafken'){blob(20,30,15,12,P.wf.slice(1),P.wf[0]);blob(13,24,8,7,P.wf.slice(1),P.wf[0]);
    for(let i=0;i<7;i++){c.fillStyle=P.bar;c.fillRect(8+Math.floor(r()*24),28+Math.floor(r()*10),1,1)}c.fillStyle=P.kelp[1];c.fillRect(24,20,2,9);c.fillRect(27,23,2,7)}
  else if(sk==='nagche'){if(kind==='i'||v%2){blob(20,34,14,8,P.root,'#120c06');for(let k=0;k<5;k++){c.fillStyle=P.root[1];const a=r()*Math.PI;for(let s=0;s<12;s++)c.fillRect(20+Math.round(Math.cos(a)*s),34+Math.round(Math.sin(a)*s*.5)-2,2,1)}
      blob(20,26,8,9,P.beam,P.beam[0]);c.fillStyle=P.beam[2];c.fillRect(15,18,10,2)}
    else{blob(20,30,15,12,P.wf.slice(1),P.wf[0]);c.fillStyle=P.moss;for(let k=0;k<12;k++)c.fillRect(8+Math.floor(r()*24),19+Math.floor(r()*5),2,1);c.fillStyle=P.root[1];for(let s=0;s<10;s++)c.fillRect(12+(s%3),24+s,1,1)}}
  else if(sk==='pewen'){for(let k=0;k<3;k++){const x=10+k*8+Math.floor(r()*3),h=14+Math.floor(r()*12);c.fillStyle=P.wf[0];c.fillRect(x-1,40-h-1,9,h+2);c.fillStyle=P.wf[2];c.fillRect(x,40-h,7,h);c.fillStyle=P.wf[3];c.fillRect(x,40-h,2,h);c.fillStyle=P.tp[2];c.fillRect(x,40-h,7,2)}
    c.fillStyle=P.glow[1];c.fillRect(17,37,3,1)}
  else if(sk==='wil'){blob(20,30,15,11,P.wf.slice(1),P.wf[0]);c.fillStyle=P.moss;for(let k=0;k<10;k++)c.fillRect(9+Math.floor(r()*22),20+Math.floor(r()*4),2,1);
    for(let k=0;k<6;k++){const x=9+Math.floor(r()*22),y=31+Math.floor(r()*7);c.fillStyle=P.mus[0];c.fillRect(x,y,3,2);c.fillStyle=P.mus[1];c.fillRect(x,y,1,1)}}
  else if(sk==='puel'){if(kind==='i'){c.fillStyle='#2a241a';c.fillRect(15,8,11,32);blob(20,24,5,15,P.slab,P.slab[0]);c.fillStyle=P.slab[2];c.fillRect(16,10,2,26)}
    else for(let k=0;k<5;k++){const w=22-k*3,y=38-k*5;c.fillStyle=P.wf[0];c.fillRect(20-w/2-1,y-1,w+2,6);c.fillStyle=P.wf[2+(k%2)];c.fillRect(20-w/2,y,w,4);c.fillStyle=P.slab[2];c.fillRect(20-w/2,y,w,1)}
    c.fillStyle=P.grass[1];c.fillRect(8,36,1,3);c.fillRect(9,35,1,4);c.fillRect(31,37,1,2)}
  else{blob(20,32,14,9,P.wf.slice(1),P.wf[0]);for(let k=0;k<4;k++){const x=11+k*5+Math.floor(r()*3),h=8+Math.floor(r()*10);c.fillStyle=P.cry[0];c.fillRect(x,30-h,3,h);c.fillStyle=P.cry[1];c.fillRect(x,30-h,1,h);c.fillStyle=P.cry[2];c.fillRect(x+1,30-h,1,2)}}
  /* the 1x canvas the game places; the 2x version (sharper) is what HD draws */
  const [c1,x1]=mk(20,22);x1.imageSmoothingEnabled=false;x1.drawImage(cv,0,0,20,22);c1._flat=cv._flat;
  c1._hd2=()=>cv;return DGOC[k]=c1}
/* Gemini's object for this spot, if it has come: a canvas at its map size whose 2x drawing is the picture itself */
function dgArtObj(sk,kind,v){const g=DGARTI.o[sk+'_'+(kind==='i'?'i':'c')+(v%2)];if(!g)return null;const k='art'+sk+kind+(v%2);if(DGOC[k])return DGOC[k];
  const w=Math.round(g.w),h=Math.round(g.h),[c1,x1]=mk(w,h);x1.imageSmoothingEnabled=false;x1.drawImage(g.im,0,0,w,h);c1._hd2=()=>g.im;return DGOC[k]=c1}
/* reshaping: the decor tiles are solid, and drawn as props among the people (flat pools under them) */
function dgApply(){const L=typeof DGDECOR!=='undefined'&&DGDECOR[CUR];if(!L||!DGSKIN_OF(CUR))return;
  M.solid=M.solid||new Set();for(const [x,y] of L)M.solid.add(x+','+y)}
{const _bl=buildLayers;buildLayers=function(){dgApply();const r=_bl.apply(this,arguments);const L=typeof DGDECOR!=='undefined'&&DGDECOR[CUR],sk=DGSKIN_OF(CUR);
  if(L&&sk)for(const [x,y,kind] of L){const v=(x*7+y*3)%4,ga=dgArtObj(sk,kind,v);
    if(ga){PROPS.push({y:kind==='i'&&ga.height<14?y-.4:y+.9,cvs:ga,dx:x*16+8-(ga.width>>1),dy:y*16+16-ga.height,sh:[x*16+8,y*16+14,8,2]});continue}
    const cv=dgObj(sk,kind,v);if(cv._flat)PROPS.push({y:y-.4,cvs:cv,dx:x*16-2,dy:y*16-6,sh:[x*16+8,y*16+14,1,1]});
    else PROPS.push({y:y+.9,cvs:cv,dx:x*16-2,dy:y*16+16-22,sh:[x*16+8,y*16+14,8,2]})}
  return r}}
/* the doors and the grate in each dungeon's own make (Gemini: dgdoor_<skin>.png -> DGART.o[skin+'_door'+K|L|E|G]):
   K the konew's riddle door, L the locked door, E the carved stone door a puzzle opens, G the iron grate the plates lift.
   Drawn standing in their tile with the top reaching up into the wall above; until they come, the game's own small doors. */
function dgDoor(c,ch,X,Y){const sk=DGSKIN_OF(CUR);if(!sk)return false;const g=DGARTI.o[sk+'_door'+ch];if(!g)return false;
  c.drawImage(g.im,Math.round(X+8-g.w/2),Math.round(Y+16-g.h),g.w,g.h);return true}
/* Dec 20: treasure chests in each dungeon's own make, and outside the dungeons the plain one (Gemini: chests_*.png -> DGART.o:
   chest_<skin>_c / chest_<skin>_o, skin 'main' outside, 'lock' for the chest behind the wind). Once drawn, an opened chest stays
   where it was, open and empty (still solid: no chest was ever a way through), instead of vanishing. */
function dgChestKey(){return DGSKIN_OF(CUR)||'main'}
function dgChest(c,X,Y,x,y){const k=dgChestKey(),lock=M.chests&&M.chests[x+','+y]==='locked'&&DGARTI.o.chest_lock_c,g=lock?DGARTI.o.chest_lock_c:DGARTI.o['chest_'+k+'_c'];if(!g)return false;
  ell(c,X+8,Y+15,7,2,'rgba(0,0,0,.28)');dgChestDraw(c,g,X,Y,k);return true}
/* the Cherufe's charred chest vanished into its dark floor: drawn brighter there */
function dgChestDraw(c,g,X,Y,k){if(k==='pewen'){c.save();c.filter='brightness(1.9) saturate(1.2)'}c.drawImage(g.im,Math.round(X+8-g.w/2),Math.round(Y+16-g.h),g.w,g.h);if(k==='pewen')c.restore()}
function dgOpenChests(c,cx,cy,VY){if(!M||!S||!M.rows)return;const k=dgChestKey();
  for(let y=0;y<M.h;y++){const r=M.rows[y];if(r.indexOf('C')<0)continue;for(let x=0;x<M.w;x++){if(r[x]!=='C'||grid[y][x]==='C'||!S.flags['t:'+CUR+':'+x+','+y])continue;
    const lock=M.chests&&M.chests[x+','+y]==='locked',g=(lock&&DGARTI.o.chest_lock_o)||DGARTI.o['chest_'+k+'_o'];if(!g)continue;
    M.solid=M.solid||new Set();M.solid.add(x+','+y);const X=x*16-cx,Y=y*16-cy+VY;if(X<-32||Y<-40||X>LW+32||Y>LH+40)continue;
    ell(c,X+8,Y+15,7,2,'rgba(0,0,0,.28)');dgChestDraw(c,g,X,Y,lock?'lock':k)}}}
