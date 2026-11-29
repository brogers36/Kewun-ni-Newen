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
function owWalkCanvas(t,sz,d,i,flip){const key=t+sz+d+i+(flip?'f':'');if(WALKC[key])return WALKC[key];const L=WALKI[t+sz+d];const im=L&&L[i];if(!im)return null;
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
