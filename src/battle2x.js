/* ============================================================
   BATTLES AT 2x (Dec 21). Brandon: "the battle sprites need to be upgraded to the same level of kuyfi".
   Ported from Kuyfi Mapu (its src/kuybattle2x.js and src/kuyherob.js):
   - The battle frame is drawn at twice the resolution (setHD in src/render.js) with the 2x transform, so every
     coordinate stays in game pixels: anything with no 2x art looks exactly as before; what has it shows it.
   - A canvas may carry _hd2(): a function returning the same picture at twice the pixels. Drawn into the 2x frame,
     the frame draws that instead, in the same place and at the same size (any form of drawImage).
   - The heroes: Gemini's 2x drawings of their four battle poses (src/herob2x.js), standing on the same feet.
   - The wekufü: those with a new Gemini sheet (art/battle2x, tools/battle2x.py -> src/bt2art.js) get both a new
     1x drawing and the same drawing at twice the size; the rest stay as they are until their sheets come.
   - The scene tint (src/touchup.js sceneTint) is applied to the 2x picture too.
   ============================================================ */
{const _di=lx.drawImage.bind(lx);
  lx.drawImage=function(im,...a){
    if(HDK===2&&im&&im._hd2){let h=null;try{h=im._hd2()}catch(e){}
      const hw=h&&(h.naturalWidth||h.width);
      if(hw){const iw=im.width,ih=im.height,hh=h.naturalHeight||h.height,kx=hw/iw,ky=hh/ih;
        if(a.length===2)return _di(h,a[0],a[1],iw,ih);
        if(a.length===4)return _di(h,a[0],a[1],a[2],a[3]);
        if(a.length===8)return _di(h,a[0]*kx,a[1]*ky,a[2]*kx,a[3]*ky,a[4],a[5],a[6],a[7])}}
    return _di(im,...a)}}

/* a wekufü's battle canvas at twice the pixels, from GEMI2 (the same drawing as its new 1x art in GEMI) */
const E2C={};
function en2x(t,fr,cv){if(typeof GEMI2==='undefined'||!GEMI2.en[t])return null;
  const W=cv.width*2,H=cv.height*2,key=t+'_'+fr+'_'+cv.width+'x'+cv.height;if(E2C[key])return E2C[key];
  const k2=t==='ngamlef'&&cv===ECACHE['GEMNG'+fr]?NGK:(typeof GEM_SHRINK!=='undefined'&&GEM_SHRINK[t])||1;   // Ngamleftripael is drawn at four fifths (src/gemini.js)
  let src=fr>=10?(GEMI2.idl[t]&&GEMI2.idl[t][fr-10]):GEMI2.en[t];if(!src||!src.naturalWidth)return null;
  const w=Math.round(src.naturalWidth*k2),h=Math.round(src.naturalHeight*k2),[o,c]=mk(W,H);c.imageSmoothingEnabled=k2<.9;
  c.drawImage(src,Math.round((W-w)/2),H-h-(fr>=10?6:(fr?2:0)+6),w,h);return E2C[key]=o}
/* Dec 21: a boss (drawn at 30, the final one at 72, Yewen at 34) or miniboss (22) waiting on the map: its standing
   drawing (GEMI.mp / GEMI.mm, src/gemini.js) is the new one too, and in the 2x map frame it is drawn at twice the pixels */
function mp2x(t,size,fr,cv){const src=size===22?GEMI2.mm[t]:GEMI2.mp[t];if(!src||!src.naturalWidth)return null;const key='M'+t+size+'_'+fr;if(E2C[key])return E2C[key];
  const [o,c]=mk(cv.width*2,cv.height*2);c.imageSmoothingEnabled=false;c.drawImage(src,4,fr?2:4);return E2C[key]=o}
{const _ec=enemyCanvas;enemyCanvas=function(t,size,fr){const cv=_ec.apply(this,arguments);
  if(cv&&!cv._hd2&&typeof GEMI2!=='undefined'&&GEM_ON&&GEM_READY&&cv===ECACHE['GEMM'+t+size+'_'+fr]&&((size===22?GEMI2.mm:GEMI2.mp)||{})[t])cv._hd2=()=>mp2x(t,size,fr,cv);
  if(cv&&!cv._hd2&&typeof GEMI2!=='undefined'&&GEMI2.en[t]&&GEM_ON&&GEM_READY){
    const bs=(ET[t]&&ET[t].bs)||44,plain=cv===ECACHE['GEMI'+t+'_'+fr]||(t==='ngamlef'&&cv===ECACHE['GEMNG'+fr])||(size===bs&&cv===ECACHE['GEM'+t+size+'_'+fr]);
    if(plain)cv._hd2=()=>en2x(t,fr,cv)}
  return cv}}

/* the heroes */
const kwHbOk=l=>typeof KWHBI!=='undefined'&&KWHBI.h2[l]&&KWHBI.h2[l].length===4&&KWHBI.h2[l].every(i=>i.complete&&i.naturalWidth);
const KWHBB=new Map(),KWHB2C={};
function kwHbBox(im){let b=KWHBB.get(im);if(b)return b;const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,[c,x]=mk(w,h);x.drawImage(im,0,0);
  const d=x.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let X=0;X<w;X++)if(d[(y*w+X)*4+3]>40){if(X<x0)x0=X;if(X>x1)x1=X;if(y<y0)y0=y;if(y>y1)y1=y}
  b=x1<0?[0,0,w-1,h-1]:[x0,y0,x1,y1];KWHBB.set(im,b);return b}
/* the 2x frame for a 1x battle canvas made by gemCv(src, dir!=='left', 48, 74): same feet, same body centre */
function kwHb2(cv,look,k,dir,src){if(!kwHbOk(look))return null;const key=look+'|'+k+'|'+dir+'|'+cv.width+'x'+cv.height;if(KWHB2C[key])return KWHB2C[key];
  const im=KWHBI.h2[look][k],sw=src.naturalWidth||src.width,sh=src.naturalHeight||src.height,b=kwHbBox(src),W=cv.width,H=cv.height,p=cv._padL||0;
  const cx=p+Math.round((W-2*p-sw)/2)+(b[0]+b[2]+1)/2,by=H-sh+b[3]+1,[o,c]=mk(W*2,H*2);c.imageSmoothingEnabled=false;
  if(dir!=='left'){c.translate(W*2,0);c.scale(-1,1)}c.drawImage(im,Math.round(2*cx-im.naturalWidth/2),2*by-im.naturalHeight);return KWHB2C[key]=o}
{const _cb=ctCharSpriteBig;ctCharSpriteBig=function(look,dir,fr){
  const on=typeof GEM_ON!=='undefined'&&GEM_ON&&GEM_READY,k=(typeof B!=='undefined'&&B&&(B.red>0||B.hurtT>0))?3:fr>0?(fr>=2?1:2):0;
  const cv=_cb.apply(this,arguments);
  if(on&&cv&&!cv._hd2&&KWHB.h2[look]&&GEMI.pc[look]&&GEMI.pc[look].battle){const src=GEMI.pc[look].battle[k];if(src){cv._hd2=()=>kwHb2(cv,look,k,dir,src);cv._hb=[look,k,dir,src]}}
  // a hero with no 2x sheet: her own pixels doubled, crisp (not smoothed)
  else if(on&&cv&&!cv._hd2){cv._hd2=()=>{if(cv._crisp)return cv._crisp;const [o,c]=mk(cv.width*2,cv.height*2);c.imageSmoothingEnabled=false;c.drawImage(cv,0,0,cv.width*2,cv.height*2);return cv._crisp=o}}
  return cv}}
/* the 1x frame is only as wide as the 1x drawing, and a 2x strike pose can be wider: the battle draws the hero through
   this, the same frame with room on both sides; _padL tells it how far to move back */
function kwHbPad(cv){if(!cv||!cv._hd2)return cv;if(cv._pad)return cv._pad;const p=14,[P,c]=mk(cv.width+2*p,cv.height);c.drawImage(cv,p,0);P._padL=p;
  if(cv._hb){const [look,k,dir,src]=cv._hb;P._hd2=()=>kwHb2(P,look,k,dir,src)}
  else P._hd2=()=>{const h=cv._hd2();if(!h)return null;if(P._h2)return P._h2;const [o,x]=mk(P.width*2,P.height*2);x.drawImage(h,2*p,0);return P._h2=o};
  return cv._pad=P}
