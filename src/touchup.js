/* ======================================================================
   Cosmetic touch-ups (Nov 28). Nothing here changes layout, colours or gameplay.
   1) Landscapes: where two kinds of open ground meet (grass, sand, path, snow) the border was a ruler-straight
      tile edge with square corners. softenGround() runs once per map on the finished ground layers: it rounds the
      outer corners of patches and breaks straight borders into a ragged 1-3 px edge, using the ground's own pixels.
      Not indoors, in dungeons or in the city (paved lawns are meant to be square).
   2) Battles: battleTouch() adds a faint edge vignette and a few slow motes of light in daylight scenes, drawn
      between the backdrop and the fighters. The backdrops themselves are untouched.
   3) (Dec 1) Pewenche snow fields in the new graphics: the snow ramp was almost flat white, so the fields read as
      grey squares. snowPix() gives them soft blue shadow along grass and trees, faint wind drifts, a few sparkles
      and bits of scree. Only snow-coloured pixels of '.' ground in the Pewenche palette are touched.
   ====================================================================== */
const SOFTG=new Set(['.',',','=','"']);
function softenGround(){
  if(!M||M.interior||M.dungeon||M.under||M.region==='santiago'||/^cave/.test(M.bg||'')||!LAYERS.length)return;
  const mw=M.w*T,mh=M.h*T,g=(x,y)=>(x<0||y<0||x>=M.w||y>=M.h)?null:GT[y][x];
  for(const cv of LAYERS){const c=cv.getContext('2d'),id=c.getImageData(0,0,mw,mh),d=id.data,s=new Uint8ClampedArray(d);
    const cp=(px,py,qx,qy)=>{if(px<0||py<0||px>=mw||py>=mh||qx<0||qy<0||qx>=mw||qy>=mh)return;const i=(py*mw+px)*4,j=(qy*mw+qx)*4;d[i]=s[j];d[i+1]=s[j+1];d[i+2]=s[j+2]};
    for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){const a=g(x,y);if(!SOFTG.has(a))continue;const X=x*T,Y=y*T;
      // ragged straight borders (each border handled once, from its left / upper tile)
      const b=g(x+1,y);if(SOFTG.has(b)&&b!==a)for(let k=0;k<T;k++){const h=h2(x*T+T,y*T+(k>>1),61),n=h<.3?0:h<.6?1:h<.85?2:3,into=h2(x,y*T+(k>>2),62)<.5;
        for(let q=0;q<n;q++)into?cp(X+T-1-q,Y+k,X+T+7-q,Y+k):cp(X+T+q,Y+k,X+T-8+q,Y+k)}
      const u=g(x,y+1);if(SOFTG.has(u)&&u!==a)for(let k=0;k<T;k++){const h=h2(x*T+(k>>1),y*T+T,63),n=h<.3?0:h<.6?1:h<.85?2:3,into=h2(x*T+(k>>2),y,64)<.5;
        for(let q=0;q<n;q++)into?cp(X+k,Y+T-1-q,X+k,Y+T+7-q):cp(X+k,Y+T+q,X+k,Y+T-8+q)}
      // rounded outer corners
      for(const [sx,sy] of [[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=g(x+sx,y),ny=g(x,y+sy);if(!SOFTG.has(nx)||nx===a||ny!==nx)continue;
        const r=4+Math.floor(h2(x+sx,y+sy,65)*3),ox=sx>0?X+T-r:X+r-1,oy=sy>0?Y+T-r:Y+r-1;   // circle centre, r px in from the corner
        for(let j=0;j<r;j++)for(let i=0;i<r;i++){const px=ox+sx*i,py=oy+sy*j;if(i*i+j*j<=(r-1)*(r-1)+h2(px,py,66)*4)continue;cp(px,py,px+sx*8,py)}}}
    c.putImageData(id,0,0)}}
(function(){const _bl=buildLayers;buildLayers=function(){const r=_bl.apply(this,arguments);try{softenGround()}catch(e){}return r}})();
function battleTouch(c){const ar=B.area||'',dark=/cave|deep|crater|fog:|waria/.test(ar);
  if(!dark&&!B.wx&&!B.grey){for(let k=0;k<9;k++){const sp=.12+(k%3)*.05,px=((k*71+frame*sp)%(LW+20))-10,py=40+((k*53)%110)+Math.sin(frame/50+k*1.7)*6,al=.10+.10*Math.sin(frame/33+k*2.1);
    if(al>.02){c.fillStyle='rgba(255,246,214,'+al.toFixed(2)+')';c.fillRect(Math.round(px),Math.round(py),1,1);if(k%4===0)c.fillRect(Math.round(px)+1,Math.round(py),1,1)}}}
  const v=dRad(LW/2,LH*.5,LH*.42,LW/2,LH*.5,LW*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,dark?'rgba(0,0,10,.30)':'rgba(8,6,24,.22)');v.fill(c,0,0,LW,LH)}

/* 3) Battle backdrops, more realistic (Nov 28, Brandon: they may change only toward realism). realBG() runs once on each
      painted backdrop when it is built: the sky pales toward the horizon, far terrain sits in aerial haze, the ground
      darkens toward the viewer, light falls from the upper left, and a fine grain breaks up flat bands of colour.
      Composition, colours and every painted object stay where they were. Nature scenes only get the full pass;
      caves, the crater, the sea floor and the city get the grain alone. */
const REALHZ={};   // the Gemini repaints (Nov 28) carry their own light and haze: only the grain is added now
function realBG(c,area){const W=LW,H=LH,base=String(area).split('@')[0],cfg=REALHZ[base];
  const lin=(y0,y1,stops)=>{const g=c.createLinearGradient(0,y0,0,y1);for(const [o,col] of stops)g.addColorStop(o,col);return g};
  c.save();
  if(cfg){const [hz,mood]=cfg;
    const glow={day:'255,244,224',grey:'226,232,236',night:'120,140,196',shade:'190,214,170'}[mood],ga={day:.22,grey:.15,night:.14,shade:.08}[mood];
    const haze={day:'206,220,240',grey:'198,208,214',night:'70,86,130',shade:'120,160,120'}[mood],ha={day:.15,grey:.16,night:.14,shade:.10}[mood];
    // the sky pales toward the horizon
    c.globalCompositeOperation='screen';c.fillStyle=lin(hz-70,hz,[[0,'rgba('+glow+',0)'],[1,'rgba('+glow+','+ga+')']]);c.fillRect(0,Math.max(0,hz-70),W,Math.min(70,hz));
    // aerial haze where land meets sky: far things lose contrast
    c.globalCompositeOperation='source-over';c.fillStyle=lin(hz-24,hz+8,[[0,'rgba('+haze+',0)'],[.75,'rgba('+haze+','+ha+')'],[1,'rgba('+haze+',0)']]);c.fillRect(0,hz-24,W,32);
    // the ground darkens and deepens toward the viewer
    c.globalCompositeOperation='multiply';c.fillStyle=lin(hz,H,[[0,'rgb(255,255,255)'],[.45,'rgb(238,236,240)'],[1,'rgb(178,172,192)']]);c.fillRect(0,hz,W,H-hz);
    // light from the upper left, cool shade lower right
    c.globalCompositeOperation='soft-light';
    let r=c.createRadialGradient(W*.12,0,10,W*.12,0,W*.9);r.addColorStop(0,mood==='night'?'rgba(150,170,230,.22)':'rgba(255,238,196,.34)');r.addColorStop(1,'rgba(128,128,128,0)');c.fillStyle=r;c.fillRect(0,0,W,H);
    r=c.createRadialGradient(W,H,10,W,H,W*.8);r.addColorStop(0,'rgba(30,30,80,.30)');r.addColorStop(1,'rgba(128,128,128,0)');c.fillStyle=r;c.fillRect(0,0,W,H)}
  c.restore();
  // fine grain (fixed pattern, so it does not shimmer)
  try{const id=c.getImageData(0,0,W,H),d=id.data;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,n=Math.round((h2(x,y,91)-.5)*4);d[i]+=n;d[i+1]+=n;d[i+2]+=n}c.putImageData(id,0,0)}catch(e){}}


/* 4) Fighters blended into the repainted backdrops (Nov 28). In battle, each enemy and the hero is tinted a little toward
      the backdrop's overall colour and brightness, black outlines lean toward the scene's shadow colour, and the outer
      pixel of the silhouette is softened so sprites stop reading as cut-outs. Cached per backdrop; battle only. */
const TONE={},TINTC={};
function sceneTone(){const a=B.area,cv=BG[a];if(!cv)return null;if(TONE[a])return TONE[a];
  try{const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let r=0,g=0,b=0,n=0;for(let i=0;i<d.length;i+=28){r+=d[i];g+=d[i+1];b+=d[i+2];n++}r/=n;g/=n;b/=n;
    const mx=Math.max(r,g,b,1),L=(r*.3+g*.59+b*.11)/255;return TONE[a]={r,g,b,tr:r/mx,tg:g/mx,tb:b/mx,bf:Math.max(.84,Math.min(1.03,.7+L*.6))}}catch(e){return TONE[a]={skip:1}}}
function sceneTint(src,key){if(!B||!src||!src.width)return src;const base=String(B.area).replace('fog:','');if(!(typeof PAINTBG!=='undefined'&&PAINTBG[base]&&PAINTBG[base].v2))return src;
  const tn=sceneTone();if(!tn||tn.skip)return src;const k=B.area+'|'+key;if(TINTC[k])return TINTC[k];
  const W=src.width,H=src.height,[cv,c]=mk(W,H);c.drawImage(src,0,0);
  try{const id=c.getImageData(0,0,W,H),d=id.data,s=.24,A=(x,y)=>x<0||y<0||x>=W||y>=H?0:d[(y*W+x)*4+3];const soft=[];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(d[i+3]<40)continue;let r=d[i],g=d[i+1],b=d[i+2];
      if(!(r>226&&g>226&&b>226)){r*=((1-s)+s*tn.tr)*tn.bf;g*=((1-s)+s*tn.tg)*tn.bf;b*=((1-s)+s*tn.tb)*tn.bf;
        if(r*.3+g*.59+b*.11<44){r=r*.62+tn.r*.11;g=g*.62+tn.g*.11;b=b*.62+tn.b*.11}}
      d[i]=r;d[i+1]=g;d[i+2]=b;if(!(A(x-1,y)>40&&A(x+1,y)>40&&A(x,y-1)>40&&A(x,y+1)>40))soft.push(i)}
    for(const i of soft)d[i+3]=Math.round(d[i+3]*.74);c.putImageData(id,0,0)}catch(e){return src}
  if(src._hd2)cv._hd2=()=>{const h=src._hd2();return h?sceneTint(h,key+'@2'):null};   // Dec 21: the 2x battle picture gets the same tint (src/battle2x.js)
  return TINTC[k]=cv}
(function(){const _ec=enemyCanvas;enemyCanvas=function(t,size,fr){const r=_ec.apply(this,arguments);
    return (mode==='battle'&&B&&ET[t]&&size===ET[t].bs)?sceneTint(r,'e'+t+'_'+fr):r};
  const _hb=ctCharSpriteBig;ctCharSpriteBig=function(look,dir,fr){const r=_hb.apply(this,arguments);return (mode==='battle'&&B)?sceneTint(r,'h'+look+dir+fr):r}})();

/* 5) Where each repainted backdrop's open ground begins (Nov 28): [rows to lift the scene, ground line in the painting]. buildBG lifts the
      scene by that much and stretches the ground below the line, so fighters stand on the ground and not on fences, walls, water or rails. */
const BGSHIFT={forest:[26,160],deep:[16,142],field:[12,148],lagoon:[6,140],metro:[36,156],blocks:[14,150]};

/* 6) On the lake bed the hero's feet sink a little into the sand: a darker contact shadow and a low drift of sand over the toes, in the sand's own colour. */
const SANDC={};
function sandFeet(c,x,y,w){if(!B||String(B.area).replace('fog:','').split('@')[0]!=='deep')return;const cv=BG[B.area];if(!cv)return;
  let col=SANDC[B.area];if(!col){try{const d=cv.getContext('2d').getImageData(Math.max(0,Math.round(x)-20),y+5,40,1).data;let r=0,g=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2]}col=SANDC[B.area]=[r/40|0,g/40|0,b/40|0]}catch(e){col=SANDC[B.area]=[170,170,140]}}
  ell(c,x,y+1,w*.5,3.4,'rgba(10,30,34,.30)');
  ell(c,x-w*.22,y,w*.16,1.6,'rgba('+col.map(v=>Math.min(255,v+14)).join(',')+',.9)');ell(c,x+w*.2,y,w*.14,1.4,'rgba('+col.map(v=>Math.max(0,v-18)).join(',')+',.9)')}

/* 3) snow fields (see the header) */
(function(){const _gp=gpix,mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t|0,a[1]+(b[1]-a[1])*t|0,a[2]+(b[2]-a[2])*t|0],SH=[164,180,206];
  gpix=function(gx,gy,f,gov){const col=_gp(gx,gy,f,gov);if(gov)return col;
    if(!CT||M.pal!=='pewenche'||M.interior||M.dungeon)return col;
    const tx=gx>>4,ty=gy>>4;if(GT[ty][tx]!=='.'||!(col[0]>185&&col[2]>205))return col;
    if(h2(gx,gy,93)<.010)return [255,255,255];
    if(h2(gx>>1,gy>>1,94)<.008)return (gy&1)?[112,120,134]:[146,154,170];
    const dg=edgeDist(tx,ty,gx&15,gy&15,x=>x!==null&&x!=='.'&&x!=='='),dgr=edgeDist(tx,ty,gx&15,gy&15,isGrass),rim=2+vnoise(gx,gy,7,97)*7;
    if(dgr<rim){return dgr<rim-1?ctGrass(gx,gy):PL.G0}   // an uneven, rounded rim of grass instead of a square edge
    let c=col;
    if(dg<4)c=mix(c,SH,(4-dg)/4*.55);
    const n=vnoise(gx,gy,20,91),band=Math.sin(gx*.32+gy*.85+n*8);
    if(band>.9)c=mix(c,SH,.35);else if(band<-.96&&h2(gx,gy,95)<.6)c=mix(c,[255,255,255],.6);
    return c}})();
