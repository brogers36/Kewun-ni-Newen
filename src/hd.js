/* ============================================================
   KEWÜN NEWEN · THE OVERWORLD AT TWICE THE DETAIL (ported Dec 16 from Kuyfi Mapu's src/kuyhd.js, where it was built Dec 13)
   Brandon (Dec 16): do the same art overhaul for Kewün. The walk sheets (src/owart.js) and the landscape drawings
   (src/landart.js) are Kuyfi's, which were drawn from Kewün's own characters and objects. Master copy first (HD_ON).
   Brandon: "sharpen/polish up the look of all sprites in the overworld". The overworld frame is drawn at 2x (setHD in
   src/core1.js), so art with twice the detail can be shown at the same size and place:
   1) People. Each look's walk sheet at 2x (KYOW, src/kuyowart.js, from Gemini's ow_<look> sheets: down / left / up,
      four frames each, tools/kuyfi_ow.py) when it exists. Until then, standing still, the 2x cutscene body that every
      NPC already has (GEMI.cc, 36 x 64, the same drawing); walking, the classic frames, so a walk never mixes
      the two. The four heroes have their walk sheets; Liwen uses the sheet of the heroine the player did not choose,
      re-dyed as on the classic map (src/kuyworld.js). Seated people keep their own sprites.
   2) Wekufü wandering the map: built from their battle art at twice the scale instead of shrunk to a tile and a half.
   Same position, same height, same shadow as the classic sprites; only the detail changes.
   ============================================================ */
let DCMV=null;   // set by the map renderer around drawChar: is this person walking (render.js)
const KYOWI={};
function kyOwFrames(look){if(typeof KYOW==='undefined'||!KYOW[look])return null;let q=KYOWI[look];
  if(!q){q=KYOWI[look]={};for(const d in KYOW[look])q[d]=KYOW[look][d].map(u=>{const i=new Image();i.src=u;return i})}
  for(const d in q)if(!q[d].every(i=>i.complete&&i.naturalWidth>0))return null;return q}
function hdChar(look,dir,fr){
  const d=dir==='right'?'left':(dir||'down'),flip=dir==='right',moving=DCMV==null?!!fr:DCMV;
  // Liwen is the heroine the player did not choose, re-dyed teal (kuyworld.js): her 2x art is that heroine's, dyed the same way
  const lw=look==='liwen',src=lw?(heroLook()==='ayelen'?'millaray':'ayelen'):look,dye=(im,k)=>!lw?im:(CCACHE['HDL'+src+k]||(CCACHE['HDL'+src+k]=kyDye(gemCv(im,false,im.naturalWidth||im.width,im.naturalHeight||im.height))));
  const W=kyOwFrames(src);
  if(W&&W[d]){const i=[0,1,0,2][fr%4]===0?0:fr%4,j=moving?i:0,im=W[d][j];return im?{im:dye(im,'w'+d+j),flip}:null}
  if(moving||!(typeof GEM_ON!=='undefined'&&GEM_ON&&GEM_READY))return null;
  if(look===heroLook()||lw)return null;   // the hero and Liwen walk nearly all the time: they wait for their walk sheets, so they never switch detail on every stop
  const q=GEMI.cc&&GEMI.cc[src],im=q&&q[d];return im&&im.complete&&im.naturalWidth?{im:dye(im,'c'+d),flip}:null}
var HDLAST=null;   // the last 2x walk frame drawn and where (Dec 15: the palin players grip the wiño with that frame's hand)
/* seated people at 2x (Dec 16): KYSIT (tools/kuyfi_sit.py), on their own stool; the nod comes every few seconds, each at its own time */
const KYSITI={};
function kySitFrames(look){if(typeof KYSIT==='undefined'||!KYSIT[look])return null;let q=KYSITI[look];
  if(!q){q=KYSITI[look]={};for(const d in KYSIT[look])q[d]=KYSIT[look][d].map(u=>{const i=new Image();i.src=u;return i})}
  for(const d in q)if(!q[d].every(i=>i.complete&&i.naturalWidth>0))return null;return q}
{const _dc=drawChar;drawChar=function(c,look,x,y,dir,fr,seated){
  if(seated&&c===lx&&HDK===2&&CT){const q=kySitFrames(look);if(q){const d=dir==='right'?'left':(q[dir]?dir:'down'),flip=dir==='right',
      nod=((frame+x*7+y*13)%300)>255?1:0,im=q[d][nod]||q[d][0],w=im.naturalWidth/2,hh=im.naturalHeight/2,X=Math.round((x+8-w/2)*2)/2,Y=y+16-hh;
    ell(c,x+8.5,y+15.5,8,2.6,'rgba(0,10,20,.32)');const sm=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;
    if(flip){c.save();c.translate(X+w,Y);c.scale(-1,1);c.drawImage(im,0,0,w,hh);c.restore()}else c.drawImage(im,X,Y,w,hh);
    c.imageSmoothingEnabled=sm;return}}
  if(c!==lx||HDK<2||seated||!CT)return _dc.apply(this,arguments);
  const h=hdChar(look,dir,fr|0);if(!h)return _dc.apply(this,arguments);
  const iw=h.im.naturalWidth||h.im.width,ih=h.im.naturalHeight||h.im.height,w=iw/2,hh=ih/2,X=Math.round((x+8-w/2)*2)/2,Y=y+16-hh;
  ell(c,x+9,y+15,7,2.4,'rgba(0,10,20,.3)');
  const sm=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;
  HDLAST={h,X,Y,w,hh};
  if(h.flip){c.save();c.translate(X+w,Y);c.scale(-1,1);c.drawImage(h.im,0,0,w,hh);c.restore()}else c.drawImage(h.im,X,Y,w,hh);
  c.imageSmoothingEnabled=sm}}
/* the wekufü on the map: the same box as the classic sprite (gemini.js _gEC2, size 16), drawn at twice its pixels */
function enemyCanvasHD(t,fr){
  if(!(typeof GEM_ON!=='undefined'&&GEM_ON&&GEM_READY))return null;const im=GEMI.en&&GEMI.en[t];if(!im||!im.width)return null;
  const key='HDE'+t+'_'+fr;if(ECACHE[key])return ECACHE[key];
  const s=GEMD.sz[t]||{cw:im.width+6},sc=owScale(t,im),w=Math.round(im.width*sc),h=Math.round(im.height*sc),cw=Math.max(Math.round(s.cw*sc),w+4),ch=h+3+Math.round(3*sc);
  const K=2,[cv,c]=mk(cw*K,ch*K),W2=w*K,H2=h*K,k=W2/im.width;
  c.imageSmoothingEnabled=k<.9;if(k<.9)c.imageSmoothingQuality='high';   // shrinking a lot: averaged; near 1:1 or growing: the art's own pixels
  c.drawImage(im,Math.round((cw*K-W2)/2),ch*K-H2-(fr?K:0)-Math.round(3*sc)*K,W2,H2);
  if(k<.9){const d=c.getImageData(0,0,cv.width,cv.height),a=d.data;for(let p=3;p<a.length;p+=4)a[p]=a[p]>110?255:0;c.putImageData(d,0,0)}   // crisp edges, no soft halo
  return ECACHE[key]=cv}

/* ============================================================
   THE LANDSCAPE AT 2x: PILOT IN THE LOF (Dec 13)
   Brandon: the people are now more polished than the landscape. Pilot on one map (HDLAND):
   1) The ground (and everything baked into it: fences, walls, field patches) is enlarged with Scale2x, a pixel-art
      2x that adds a step to every diagonal edge, so shorelines, paths and patches come out rounder instead of in big
      stairs; flat colour, dithers and textures stay exactly as they are.
   2) The objects (trees, rukas, rocks, the loom, the pot, the doorway): Gemini's 2x drawings when they are in
      (KYLAND, src/kuyland.js, from art/kuyfi/land_<name>.png), otherwise the classic drawing through Scale2x.
   Same places and sizes as before; only the density of pixels changes. ============================================================ */
const HDLAND=new Set(['k_lof']);   // the pilot; since the roll-out (Dec 13) every map is on unless HDLAND_OFF says otherwise
let HDLAND_ALL=true;const HDLAND_OFF=new Set();
function hdLandOn(){return HDK>1&&typeof M!=='undefined'&&M&&!M.climb&&!HDLAND_OFF.has(CUR)&&(HDLAND_ALL||HDLAND.has(CUR))}   // the tower climb draws its own ground
function sc2xCv(src){const w=src.width,h=src.height;if(!w||!h)return src;const [a,ac]=mk(w,h);ac.drawImage(src,0,0);
  const s=ac.getImageData(0,0,w,h).data,[o,oc]=mk(w*2,h*2),od=oc.createImageData(w*2,h*2),d=od.data;
  const px=(x,y)=>{x=x<0?0:x>=w?w-1:x;y=y<0?0:y>=h?h-1:y;return (y*w+x)*4},eq=(i,j)=>s[i]===s[j]&&s[i+1]===s[j+1]&&s[i+2]===s[j+2]&&s[i+3]===s[j+3];
  const put=(X,Y,i)=>{const q=(Y*w*2+X)*4;d[q]=s[i];d[q+1]=s[i+1];d[q+2]=s[i+2];d[q+3]=s[i+3]};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const E=px(x,y),B=px(x,y-1),D=px(x-1,y),F=px(x+1,y),H=px(x,y+1);let e0=E,e1=E,e2=E,e3=E;
    if(!eq(B,H)&&!eq(D,F)){if(eq(D,B))e0=D;if(eq(B,F))e1=F;if(eq(D,H))e2=D;if(eq(H,F))e3=F}
    put(2*x,2*y,e0);put(2*x+1,2*y,e1);put(2*x,2*y+1,e2);put(2*x+1,2*y+1,e3)}
  oc.putImageData(od,0,0);return o}
let HDG=null;   // {L: the LAYERS array it was made from, c: [2x canvases]}
function hdGround(wf){if(!hdLandOn()||!LAYERS||!LAYERS[wf])return null;if(!HDG||HDG.L!==LAYERS)HDG={L:LAYERS,c:[]};return HDG.c[wf]||(HDG.c[wf]=sc2xCv(LAYERS[wf]))}
/* which object a classic canvas is, so Gemini's 2x drawing can stand in for it */
{const _t=treeCanvas;treeCanvas=function(v,style){const cv=_t.apply(this,arguments);if(cv&&!cv._lk)cv._lk='tree_'+(style||'lafken')+'_'+v;return cv}}
{const _r=rockCanvas;rockCanvas=function(v){const cv=_r.apply(this,arguments);if(cv&&!cv._lk)cv._lk='rock_'+v;return cv}}
{const _k=kulonCanvas;kulonCanvas=function(v){const cv=_k.apply(this,arguments);if(cv&&!cv._lk)cv._lk='kulon_'+v;return cv}}
{const _p=pickCanvas;pickCanvas=function(style,v){const cv=_p.apply(this,arguments);if(cv&&!cv._lk)cv._lk='pick_'+style+'_'+v;return cv}}
{const _b=boardCanvas;boardCanvas=function(){const cv=_b.apply(this,arguments);if(cv&&!cv._lk)cv._lk='board';return cv}}
{const _k=rukaCanvas;rukaCanvas=function(bw,bh){const r=_k.apply(this,arguments);if(r&&r.cvs&&!r.cvs._lk)r.cvs._lk='ruka_'+bw+'x'+bh;return r}}
const HDP=new WeakMap(),KYLANDI={};
function kyLandIm(k){if(typeof KYLAND==='undefined'||!k||!KYLAND[k])return null;let i=KYLANDI[k];if(!i){i=KYLANDI[k]=new Image();i.src=KYLAND[k]}return i.complete&&i.naturalWidth?i:null}
/* the lit doorway of a ruka you can enter, drawn at the fine size: the same firelight, banded more finely, the same frame and woven trim */
function doorway2x(f){const k='dw2x'+f;if(PCACHE[k])return PCACHE[k];const [cv,c]=mk(20,26),id=c.createImageData(20,26),dd=id.data;
  const C=['#ffe9a8','#f8c060','#c07828','#5a3014'].map(hexRGB),put=(u,v,col)=>{const i=(v*20+u)*4;dd[i]=col[0];dd[i+1]=col[1];dd[i+2]=col[2];dd[i+3]=255};
  for(let v=0;v<24;v++)for(let u=0;u<20;u++){const X=(u+.5)/2,Y=(v+.5)/2;
    if(X<1||X>=9){put(u,v,hexRGB('#3a2410'));continue}
    const d=Math.abs(X-5)/4+(12-Y)/14,t=(BAYER[v&3][u&3]+.5)/16*.12,band=d+t-.06<.55?0:d+t-.06<.8?1:d+t-.06<1.05?2:3;put(u,v,C[band])}
  for(let v=2;v<22;v++)if(((v>>1)&1)){put(2,v,hexRGB('#8a2a2a'));put(17,v,hexRGB('#1a1a3a'))}
  c.putImageData(id,0,0);if(f){c.fillStyle='#fff4cc';c.fillRect(8,4,4,14)}return PCACHE[k]=cv}
{const _d=doorwayCanvas;doorwayCanvas=function(f){const cv=_d.apply(this,arguments);if(cv&&!cv._hd2)cv._hd2=()=>doorway2x(f?1:0);return cv}}
/* the loom and the cooking pot, drawn at the fine size in code (they animate, so they are not pictures):
   the loom's posts and bars have grain and lashings, the warp is single threads, the rhombus weave is cut on the fine grid
   and grows by half rows with the beater stick at its edge; the pot is shaded metal on three shaded stones over live flames */
function px2(w,h){const [cv,c]=mk(w,h),id=c.createImageData(w,h),d=id.data,put=(u,v,col)=>{if(u<0||v<0||u>=w||v>=h)return;const i=(v*w+u)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=255};return {cv,c,id,put}}
const HXC={},HX=h=>HXC[h]||(HXC[h]=hexRGB(h)),mixC=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function loom2x(prog){const rf=Math.min(28,Math.floor(prog*2)),k='lm2x'+rf;if(PCACHE[k])return PCACHE[k];const {cv,c,id,put}=px2(32,44);
  /* warp: single threads with a shadow between them */
  for(let v=8;v<36;v++)for(let u=6;u<26;u++)put(u,v,HX((u&1)?'#cfc2a2':'#eee4cc'));
  /* the weave so far, from the bottom up: red rhombi edged in black on cream */
  for(let r=0;r<rf;r++){const v=35-r;for(let u=6;u<26;u++){const X=(u+.5)/2,Y=(r+.5)/2,qx=((X-8)%6+6)%6-3,qy=((Y%6)+6)%6-3,dd=Math.abs(qx)+Math.abs(qy);
    let col=HX(dd<=1.25?'#c82828':dd<=2.1?'#181018':'#f0e8d0');if((u+v)&1)col=mixC(col,[0,0,0],.05);put(u,v,col)}}
  /* the beater stick at the weaving edge */
  if(rf<28){const v=35-rf;for(let u=4;u<28;u++){put(u,v-1,HX('#c8a070'));put(u,v,HX('#8a6034'))}}
  /* posts with grain */
  for(let v=4;v<44;v++){for(const [u0] of [[2],[26]]){const g=h2(u0,v>>1,71)<.25;put(u0,v,HX('#9a6a3a'));put(u0+1,v,HX(g?'#5a3618':'#7a4c26'));put(u0+2,v,HX('#6a4020'));put(u0+3,v,HX('#4a2c14'))}}
  /* bars, with rope lashings where they cross the posts */
  for(const v0 of [4,36]){for(let u=0;u<32;u++){put(u,v0,HX('#b88a54'));put(u,v0+1,HX(h2(u>>1,v0,73)<.2?'#6a4626':'#8a5a30'));put(u,v0+2,HX('#7a4e28'));put(u,v0+3,HX('#5a3a1c'))}
    for(const u0 of [2,26])for(let t=0;t<4;t++){put(u0+t,v0+t,HX('#e0d0a8'));put(u0+t,v0+3-t,HX('#c8b48a'))}}
  c.putImageData(id,0,0);outline(cv,'#181018');return PCACHE[k]=cv}
function pot2x(f){f=f&3;const k='pt2x'+f;if(PCACHE[k])return PCACHE[k];const {cv,c,id,put}=px2(32,32);
  const shade=(u,v,cx,cy,rx,ry)=>{const nx=(u+.5-cx)/rx,ny=(v+.5-cy)/ry,r2=nx*nx+ny*ny;if(r2>1)return -1;const nz=Math.sqrt(1-r2);return Math.max(0,Math.min(1,.45-nx*.35-ny*.45+nz*.35))},dz=(u,v)=>(BAYER[v&3][u&3]/16-.5)*.5;
  /* the pot, lit from above left and warmed by the fire below */
  const PC=['#17171b','#26262d','#383842','#50505c','#7a7a88'].map(HX),warm=HX('#ff8a2a');
  for(let v=6;v<25;v++)for(let u=3;u<29;u++){const l=shade(u,v,16,15.5,12.6,8.6);if(l<0)continue;const sp=Math.max(0,1-Math.hypot(u+.5-11,v+.5-11.5)/3.2);
    const b=Math.min(4.4,l*4+sp*2.2+dz(u,v));let col=PC[Math.max(0,Math.min(4,Math.floor(b)))];if(v>17)col=mixC(col,warm,Math.min(.5,(v-17)/6*.5)*(1-Math.abs(u+.5-16)/13));put(u,v,col)}
  /* the rim and the stew, bubbling */
  for(let u=4;u<28;u++){put(u,8,HX('#70707e'));put(u,9,HX('#4a4a56'));put(u,10,HX('#3a3a44'));put(u,11,HX('#22222a'))}
  for(let u=6;u<26;u++){put(u,8,HX('#9a7a52'));put(u,9,HX('#7a5c3a'))}
  for(const [bu,ph] of [[9,0],[14,1],[19,2],[23,3]])if(((f+ph)&3)<2){put(bu,8,HX('#c8a470'));if(((f+ph)&3)===0)put(bu+1,8,HX('#e0c290'))}
  for(const [u0,dir] of [[2,1],[28,-1]]){put(u0,10,HX('#4a4a56'));put(u0+dir,9,HX('#5a5a66'));put(u0,11,HX('#2a2a32'))}
  /* the fire: three tongues that lick up over the pot's belly in turn */
  const T=[[10.5,5+(f&1)*2],[16,7+((f+1)&1)*2],[21.5,5+((f+2)%3?0:2)]],FC=['#fff4b0','#ffc040','#f07020','#c02c10'].map(HX);
  for(let v=16;v<29;v++)for(let u=6;u<26;u++){let best=2;for(const [tx,H] of T){const t=(28.5-v)/H;if(t<0||t>1)continue;const hw=3.2*Math.sqrt(1-t)+.3,dx=Math.abs(u+.5-tx+Math.sin(v*.9+f*1.6)*.6*t)/hw;if(dx>1)continue;best=Math.min(best,Math.max(t*.9,dx))}
    if(best<=1){const b=best+dz(u,v)*.25;put(u,v,FC[b<.35?0:b<.6?1:b<.85?2:3])}}
  /* the stones */
  const SC=['#34343c','#50505a','#6e6e7a','#9494a0'].map(HX);
  for(const cx of [5.5,16,26.5])for(let v=23;v<32;v++)for(let u=0;u<32;u++){const l=shade(u,v,cx,27.5,4.4,3.4);if(l<0)continue;const b=l*4+dz(u,v);put(u,v,SC[Math.max(0,Math.min(3,Math.floor(b)))])}
  c.putImageData(id,0,0);outline(cv,'#101014');return PCACHE[k]=cv}
{const _l=loomCanvas;loomCanvas=function(prog){const cv=_l.apply(this,arguments);if(cv&&!cv._hd2)cv._hd2=()=>loom2x(prog);return cv}}
{const _p=potCanvas;potCanvas=function(f){const cv=_p.apply(this,arguments);if(cv&&!cv._hd2)cv._hd2=()=>pot2x(f);return cv}}
function hdProp(cv,lk){if(!cv||!hdLandOn())return null;if(cv._hd2)return cv._hd2();const k=lk||cv._lk,g=(k&&M.region&&kyLandIm(k+'@'+M.region))||kyLandIm(k);if(g)return g;let q=HDP.get(cv);if(!q){q=sc2xCv(cv);HDP.set(cv,q)}return q}

/* the ground itself at 2x (replaces the Scale2x of the pilot's first pass): gpix is evaluated on the fine grid (GS=2,
   src/mapstate.js), so edges, curves, dithers and grain come out at the fine size; the walls and fences baked into the
   ground (drawGroundStatics) go through Scale2x; the ragged borders between snow, path and grass are redone at the fine size */
function hdSoften(cv,K){
  if(!M||M.interior||M.dungeon||M.under||M.region==='santiago'||/^cave/.test(M.bg||''))return;
  const mw=cv.width,mh=cv.height,T2=T*K,g=(x,y)=>(x<0||y<0||x>=M.w||y>=M.h)?null:GT[y][x];
  const c=cv.getContext('2d'),id=c.getImageData(0,0,mw,mh),d=id.data,s=new Uint8ClampedArray(d);
  const cp=(px,py,qx,qy)=>{if(px<0||py<0||px>=mw||py>=mh||qx<0||qy<0||qx>=mw||qy>=mh)return;const i=(py*mw+px)*4,j=(qy*mw+qx)*4;d[i]=s[j];d[i+1]=s[j+1];d[i+2]=s[j+2]};
  for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){const a=g(x,y);if(!SOFTG.has(a))continue;const X=x*T2,Y=y*T2;
    const b=g(x+1,y);if(SOFTG.has(b)&&b!==a)for(let k=0;k<T2;k++){const h=.55*h2(x*T2+T2,y*T2+(k>>1),61)+.45*vnoise(k,y*T2,5,67),n=Math.round(Math.max(0,h*3.6-.6)*K),into=vnoise(k,x*T2+y*91,9,62)<.5;
      for(let q=0;q<n;q++)into?cp(X+T2-1-q,Y+k,X+T2+7*K-q,Y+k):cp(X+T2+q,Y+k,X+T2-8*K+q,Y+k)}
    const u=g(x,y+1);if(SOFTG.has(u)&&u!==a)for(let k=0;k<T2;k++){const h=.55*h2(x*T2+(k>>1),y*T2+T2,63)+.45*vnoise(k,x*T2,5,68),n=Math.round(Math.max(0,h*3.6-.6)*K),into=vnoise(k,y*T2+x*91,9,64)<.5;
      for(let q=0;q<n;q++)into?cp(X+k,Y+T2-1-q,X+k,Y+T2+7*K-q):cp(X+k,Y+T2+q,X+k,Y+T2-8*K+q)}
    for(const [sx,sy] of [[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=g(x+sx,y),ny=g(x,y+sy);if(!SOFTG.has(nx)||nx===a||ny!==nx)continue;
      const r=(4+Math.floor(h2(x+sx,y+sy,65)*3))*K,ox=sx>0?X+T2-r:X+r-1,oy=sy>0?Y+T2-r:Y+r-1;
      for(let j=0;j<r;j++)for(let i=0;i<r;i++){const px=ox+sx*i,py=oy+sy*j;if(i*i+j*j<=(r-1)*(r-1)+h2(px,py,66)*4*K)continue;cp(px,py,px+sx*8*K,py)}}}
  c.putImageData(id,0,0)}
/* built a few rows at a time (about 6 ms per frame), so entering a map never stalls: the classic ground is shown until the
   2x one is finished, a fraction of a second later (the slowest map, with water, takes about half a second in all) */
function* hdGroundJob(){
  const mw=M.w*T,mh=M.h*T,W2=mw*2,H2=mh*2,out=[];const [sc,sx]=mk(mw,mh);drawGroundStatics(sx);const st=sc2xCv(sc);let base=null;
  for(let f=0;f<3;f++){const [cvs,c]=mk(W2,H2),id=c.createImageData(W2,H2),d=id.data;
    if(!base){for(let v=0;v<H2;v++){GS=2;try{const gy=v/2-.25;for(let u=0;u<W2;u++){const col=gpix(u/2-.25,gy,0),i=(v*W2+u)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=255}}finally{GS=1}if(v%4===3)yield}base=new Uint8ClampedArray(d)}
    else{d.set(base);let any=false;for(let ty=0;ty<M.h;ty++){for(let tx=0;tx<M.w;tx++){if(GT[ty][tx]!=='~')continue;any=true;GS=2;
          try{for(let v=ty*32;v<ty*32+32;v++)for(let u=tx*32;u<tx*32+32;u++){const col=gpix(u/2-.25,v/2-.25,f),i=(v*W2+u)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2]}}finally{GS=1}}yield}
      if(!any){out.push(out[0]);continue}}
    c.putImageData(id,0,0);hdSoften(cvs,2);c.drawImage(st,0,0);out.push(cvs);yield}
  return out}
function hdBuildGround(){const g=hdGroundJob();let r;do r=g.next();while(!r.done);return r.value}
hdGround=function(wf){if(!hdLandOn()||!LAYERS||!LAYERS[wf])return null;
  if(!HDG||HDG.L!==LAYERS){HDG={L:LAYERS,c:null,ms:0,job:M.cyber?null:hdGroundJob()};if(M.cyber){const t0=performance.now();HDG.c=LAYERS.map(l=>sc2xCv(l));HDG.ms=Math.round(performance.now()-t0)}}   /* Santiago of the future: its ground is filtered after it is built (kuycyber.js), so it is enlarged as it is */
  if(!HDG.c&&HDG.job){const t0=performance.now();try{let r;do r=HDG.job.next();while(!r.done&&performance.now()-t0<6);HDG.ms+=performance.now()-t0;if(r.done){HDG.c=r.value;HDG.job=null;HDG.ms=Math.round(HDG.ms)}}catch(e){console.error(e);HDG.job=null;HDG.c=[]}}
  return HDG.c&&HDG.c[wf]||null};


setTimeout(()=>{if(typeof KYSIT!=='undefined')kySitFrames('elder')},1500);
/* Dec 16, 21:55: Brandon approved the 2x graphics for everyone (it was master-only until then) */
function HD_ON(){return true}
/* the hand that holds the wiño (Dec 15): the palin kit sheets swing bare fists, so the stick starts in the fist nearest the front
   (found once per frame from its skin-coloured blobs between belt and knee) and the fist is drawn again over the stick */
const HDFIST=new Map();
function hdFists(im){let r=HDFIST.get(im);if(r)return r;r=[];HDFIST.set(im,r);
  const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const g=cv.getContext('2d');g.drawImage(im,0,0);let d;try{d=g.getImageData(0,0,w,h).data}catch(e){return r}
  const y0=Math.round(h*.42),y1=Math.round(h*.8),sk=new Uint8Array(w*h),seen=new Uint8Array(w*h);
  for(let y=y0;y<y1;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,R=d[i],G=d[i+1],B=d[i+2];if(d[i+3]>100&&R>150&&G>85&&G<175&&B<135&&R-G>45&&R-B>80)sk[y*w+x]=1}
  for(let y=y0;y<y1;y++)for(let x=0;x<w;x++){const k=y*w+x;if(!sk[k]||seen[k])continue;
    const st=[k],pts=[];seen[k]=1;let n=0,a=w,b=h,A=0,B=0;
    while(st.length){const q=st.pop(),qx=q%w,qy=(q/w)|0;n++;pts.push([qx,qy]);a=Math.min(a,qx);b=Math.min(b,qy);A=Math.max(A,qx);B=Math.max(B,qy);
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const nx=qx+dx,ny=qy+dy;if(nx<0||nx>=w||ny<y0||ny>=y1)continue;const m=ny*w+nx;if(sk[m]&&!seen[m]){seen[m]=1;st.push(m)}}}
    if(n<5)continue;
    // the fist is the lowest part of the blob (a hanging hand, or the end of a forearm swung forward): grip there, box only that part
    const lo=pts.filter(q=>q[1]>B-6),gx=lo.reduce((t,q)=>t+q[0],0)/lo.length,gy=lo.reduce((t,q)=>t+q[1],0)/lo.length;
    r.push({x:gx,y:gy,a:Math.min(...lo.map(q=>q[0])),A:Math.max(...lo.map(q=>q[0])),b:B-5,B})}
  return r}
/* the grip of the last frame drawn (HDLAST) in canvas coordinates: {x,y,box}, or null at 1x */
function hdGrip(dir,fd){const L=HDLAST;if(!L||!L.h)return null;const f=hdFists(L.h.im);if(!f.length)return null;
  const prof=dir==='left'||dir==='right',sg=L.h.flip?-1:1;
  const best=f.slice().sort((p,q)=>prof?p.x-q.x:(fd*sg)*(q.x-p.x))[0];
  const tx=x=>L.h.flip?L.X+L.w-x/2:L.X+x/2,ty=y=>L.Y+y/2;
  const x0=Math.min(tx(best.a),tx(best.A+1)),x1=Math.max(tx(best.a),tx(best.A+1));
  return {x:tx(best.x+.5),y:ty(best.y+.5),box:[x0-.5,ty(best.b)-.5,x1-x0+1,(best.B+1-best.b)/2+1],L}}
/* the fist again over the stick, so the hand closes round it */
function hdGripOver(c,g){if(!g)return;const L=g.L,b=g.box;c.save();c.beginPath();c.rect(b[0],b[1],b[2],b[3]);c.clip();
  const sm=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;
  if(L.h.flip){c.translate(L.X+L.w,L.Y);c.scale(-1,1);c.drawImage(L.h.im,0,0,L.w,L.hh)}else c.drawImage(L.h.im,L.X,L.Y,L.w,L.hh);
  c.imageSmoothingEnabled=sm;c.restore()}
/* the wiño at the finer grain: a curved stick with a dark edge, lit along its top, the hooked end at the ground */
function winoHD(c,hx,hy,ex,ey,fd,w){w=w||1;const mx=(hx+ex)/2-fd*1.2,my=(hy+ey)/2-1.5,hk=[ex+fd*3.2,ey-1.6];
  const path=()=>{c.beginPath();c.moveTo(hx,hy);c.quadraticCurveTo(mx,my,ex,ey);c.quadraticCurveTo(ex+fd*2.4,ey+.6,hk[0],hk[1])};
  c.save();c.lineCap='round';c.lineJoin='round';
  path();c.strokeStyle='#1e1008';c.lineWidth=2.6*w;c.stroke();
  path();c.strokeStyle='#9a6430';c.lineWidth=1.4*w;c.stroke();
  c.beginPath();c.moveTo(hx,hy-.4);c.quadraticCurveTo(mx,my-.4,ex,ey-.4);c.strokeStyle='#d8a060';c.lineWidth=.5;c.stroke();
  c.restore()}
