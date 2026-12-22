/* ======================================================================
   Overworld walk cycles (Nov 28): the 11 enemies that walk on legs now really walk.
   Frames come from WALKD (src/walkdata.js). Walking left uses the side frames, right mirrors them,
   down / up use the front / back frames; when the enemy is close to the hero (chasing) it runs.
   Only with the new graphics; classic graphics and every other enemy keep the old two-frame bob.
   ====================================================================== */
const WALKI={};
(function(){for(const t in WALKD)for(const sz in WALKD[t])for(const d in WALKD[t][sz])WALKD[t][sz][d].forEach((u,i)=>{const im=new Image();im.src=u;
  im.onload=()=>{(WALKI[t+sz+d]=WALKI[t+sz+d]||[])[i]=im}})})();
const WALKC={};
/* Dec 21: the same 11 redrawn at 2x (KWALK, src/walk2xart.js, tools/walk2x.py). The canvas is at map size and carries the 2x
   picture (_hd2), which the 2x map frame draws instead (src/battle2x.js), as in Kuyfi Mapu. Until they load, the old frames show. */
const KWI={};
(function(){if(typeof KWALK==='undefined')return;for(const t in KWALK)for(const sz in KWALK[t])for(const d in KWALK[t][sz])KWALK[t][sz][d].forEach((u,i)=>{const im=new Image();im.src=u;KWI[t+sz+d+i]=im})})();
function kwFrame(t,sz,d,i,flip){const im=KWI[t+sz+d+i]||KWI[t+'16'+d+i];if(!im||!im.complete||!im.naturalWidth)return null;
  const W=im.naturalWidth,H=im.naturalHeight,w=Math.ceil(W/2),h=Math.ceil(H/2),[cv,c]=mk(w,h),[c2,x2]=mk(w*2,h*2);
  x2.imageSmoothingEnabled=false;if(flip){x2.translate(w*2,0);x2.scale(-1,1)}x2.drawImage(im,0,h*2-H);
  c.imageSmoothingEnabled=true;c.drawImage(c2,0,0,w,h);cv._hd2=()=>c2;return cv}
function owWalkCanvas(t,sz,d,i,flip){const key=t+sz+d+i+(flip?'f':'');if(WALKC[key])return WALKC[key];const kw=kwFrame(t,sz,d,i,flip);if(kw)return WALKC[key]=kw;const L=WALKI[t+sz+d];const im=L&&L[i];if(!im)return null;
  const [cv,c]=mk(im.width,im.height);c.imageSmoothingEnabled=false;if(flip){c.translate(im.width,0);c.scale(-1,1)}c.drawImage(im,0,0);return WALKC[key]=cv}
function owEnemy(e,t,sz){
  if(!WALKD[t]||!(sz===16||sz===22)||ET[t].fly||!(typeof GEM_ON!=='undefined'&&GEM_ON&&GEM_READY))return enemyCanvas(t,sz,Math.floor(frame/10)%2);
  const wd=e.wd||'left',moving=e.mvT!=null&&frame-e.mvT<26,near=Math.abs(e.x-P.x)+Math.abs(e.y-P.y)<=4&&!(S.pw&&S.pw.pewen>0);
  let d,flip=false;if(wd==='left'||wd==='right'){d=moving&&near?'R':'L';flip=wd==='right'}else d=wd==='down'?'D':'U';
  const rate=near?4:6,i=moving?Math.floor((frame-e.mvT)/rate)%4:0;
  return owWalkCanvas(t,sz,d,i,flip)||enemyCanvas(t,sz,Math.floor(frame/10)%2)}
(function(){const _um=updateMap;updateMap=function(){const r=_um.apply(this,arguments);
  for(const e of ents){if(e.kind!=='enemy')continue;if(e.lx!=null&&(e.x!==e.lx||e.y!==e.ly)){const dx=e.x-e.lx,dy=e.y-e.ly;
      e.wd=dx>0?'right':dx<0?'left':dy>0?'down':'up';e.mvT=frame}e.lx=e.x;e.ly=e.y}
  return r}})();
