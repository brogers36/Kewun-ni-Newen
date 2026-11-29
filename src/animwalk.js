/* ======================================================================
   Choyke and luan on the overworld (Nov 29): realistic rhea and guanaco from Gemini sheets (ANIMD, src/animdata.js).
   They walk in four directions (right mirrors left) and, standing still, look around, lower the head and graze / peck.
   Only with the new graphics; classic graphics and the other animals keep the two-frame sprites.
   ====================================================================== */
const ANIMI={},ANIMC={};
(function(){for(const t in ANIMD)for(const s in ANIMD[t])for(const d in ANIMD[t][s])ANIMD[t][s][d].forEach((u,i)=>{const im=new Image();im.src=u;im.onload=()=>{(ANIMI[t+s+d]=ANIMI[t+s+d]||[])[i]=im}})})();
function animFrame(t,s,d,i,flip){const key=t+s+d+i+(flip?'f':'');if(ANIMC[key])return ANIMC[key];const L=ANIMI[t+s+d],im=L&&L[i];if(!im)return null;
  const [cv,c]=mk(im.width,im.height);c.imageSmoothingEnabled=false;if(flip){c.translate(im.width,0);c.scale(-1,1)}c.drawImage(im,0,0);return ANIMC[key]=cv}
function animNew(t){return !!ANIMD[t]&&typeof GEM_ON!=='undefined'&&GEM_ON&&GEM_READY}
/* idle: mostly alert; now and then head down for a while (frames: 0 alert, 1 lowering, 2 head down, 3 rising) */
function animIdleFrame(e){const ph=(e.ip==null?(e.ip=(e.x*37+e.y*91)%400):e.ip),q=(frame+ph)%400;
  return q<170?0:q<184?1:q<330?(Math.floor(q/22)%4===3?1:2):q<346?1:q<372?3:0}
function owAnimal(e){const t=e.look;if(!animNew(t))return null;
  const moving=e.mvT!=null&&frame-e.mvT<24,wd=e.wd||e.dir||'left';
  if(moving){if(wd==='down'||wd==='up')return animFrame(t,'s',wd==='down'?'D':'U',Math.floor((frame-e.mvT)/6)%4,false);
    return animFrame(t,'s','L',Math.floor((frame-e.mvT)/6)%4,wd==='right')}
  return animFrame(t,'s','I',animIdleFrame(e),e.dir==='right')}
function animBig(t,good,flip){if(!animNew(t))return null;return good?animFrame(t,'b','I',[0,0,1,2,2,2,1,3][Math.floor(frame/26)%8],flip):animFrame(t,'b','I',0,flip)}
(function(){const _as=animalStep;animalStep=function(e){const x=e.x,y=e.y,r=_as.apply(this,arguments);
  if(e.x!==x||e.y!==y){e.wd=e.x>x?'right':e.x<x?'left':e.y>y?'down':'up';e.mvT=frame}return r}})();
