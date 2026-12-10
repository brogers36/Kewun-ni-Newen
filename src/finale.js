/* ============================================================
   THE TWO ENDINGS (Dec 10, Brandon)
   Normal ending (after Ngoymatulfe): the old shots, then two new ones of the lof celebrating, then the fireside with the
   kuku, where a faint Ngoymatulfe now rises over the far hills ("¿AFPUY?"). No credits film any more: the game goes on,
   and Lan Kewün rises.
   True ending (the first win against Langümkewünfe): the air over the island tears open; the player looks in and sees
   Fütra Ngoymatulfe, wounded, floating over a Santiago of the future; it turns and looks straight at the player; glitch,
   black, and then the credits film.
   ============================================================ */
function finCover(c,im,dark){if(!im||!im.complete||!im.naturalWidth){R(c,0,0,LW,LH,'#0a0814');return}
  const s=LH/im.naturalHeight,w=Math.round(im.naturalWidth*s);c.drawImage(im,Math.round((LW-w)/2),0,w,LH);
  if(dark){c.fillStyle='rgba(6,4,18,'+dark+')';c.fillRect(0,0,LW,LH)}}

/* --- normal ending: two celebration shots before the fireside, and the shadow on the horizon --- */
const FIN_CEL=[
  {im:()=>FIN.cel_laf,ppl:[['fisher','right',.16,0],['fisherw','left',.27,9],['childf','right',.43,4],['elder','left',.56,0],['kona','right',.70,6],['cook','left',.82,2]],
   words:['mari mari','chaltu may','challwa','lafken','kümey','newen','küpange','mapudungun']},
  {im:()=>FIN.cel_a,ppl:[['lonko2','right',.14,0],['weaver','left',.26,5],['elder2','right',.40,0],['childf','left',.50,8],['kona','right',.64,3],['walker','left',.78,6],['cook','right',.88,1]],
   words:['nütram','pewen','kimün','che','mapu','ülkantun','chaltu may','mari mari']}];
(function(){const _ecl=endCutLines;endCutLines=function(){const LS=_ecl(),n=nm(),last=LS[LS.length-1];
  const k=last.findIndex(x=>x&&x.es==='AFPUY · FIN');
  if(k>=0)last.splice(k,1,N('Pero lejos, sobre los cerros, algo te mira desde la noche. El gran olvido todavía no termina.','But far away, over the hills, something watches you from the night. The great forgetting is not over yet.'),
    N('¿AFPUY?','THE END?'));
  LS.splice(LS.length-1,0,
    [N('En la costa lafkenche hay fiesta. Los botes vuelven llenos, los fogones humean y en cada mesa se conversa en mapudungun, fuerte y sin vergüenza.','On the Lafkenche coast there is a celebration. The boats come back full, the fires smoke, and at every table people talk in Mapudungun, loud and unashamed.'),
     N('Los niños corren entre las redes gritando palabras que antes nadie les enseñaba.','The children run between the nets shouting words nobody used to teach them.')],
    [N('Y en cada lof pasa lo mismo: entre los pewen y los cerros, la gente se junta a comer, a tejer y a escuchar a los mayores. Los nütram vuelven a durar hasta la noche.','And the same happens in every lof: among the pewen and the hills, people gather to eat, to weave and to listen to the elders. The nütram last until nightfall again.'),
     L('Lonko','Chaltu may, '+n+'!','¡Gracias, '+n+'!','Thank you, '+n+'!')]);
  return LS}})();
function finCelDraw(k){const t=++ECUT.t,c=lx,sc=FIN_CEL[k];caXfade(c,'ec'+k);finCover(c,sc.im());
  const gy=LH-30;
  for(const [lk,d,fx,ph] of sc.ppl){const hop=((frame+ph*13)%90)<14?Math.round(Math.sin(((frame+ph*13)%90)/14*Math.PI)*5):0,
    s=ctCharSprite(lk,d,Math.floor((frame+ph*5)/14)%2),x=Math.round(LW*fx-s.width/2);
    ell(c,x+s.width/2,gy,s.width*.4,2,'rgba(0,0,0,.3)');c.drawImage(s,x,gy-s.height-hop)}
  caWords(sc.words,frame,150,10,'255,240,190',11);
  cutFx(c,false);caXfadeDraw(c);caLetterbox(c,t)}
let FIN_SIL=null;   // the ghost's shape in dark violet, laid under it so it reads against the dusk sky
function finGhost(c){const im=FIN.ghost.im;if(!ECUT||!im.complete||!im.naturalWidth)return;const t=ECUT.t,a=Math.max(0,Math.min(.9,(t-120)/260))*(.85+.15*Math.sin(frame/40));if(a<=0)return;
  if(!FIN_SIL){const [cv,x]=mk(im.naturalWidth,im.naturalHeight);x.drawImage(im,0,0);x.globalCompositeOperation='source-in';x.fillStyle='rgb(12,6,24)';x.fillRect(0,0,cv.width,cv.height);FIN_SIL=cv}
  /* left of the title, over the far hills, a little larger than in the painting */
  const Z=1.3,gw=Math.round(im.naturalWidth*Z),gh=Math.round(im.naturalHeight*Z),gx=Math.round(LW*.27-gw/2),gy=12+Math.round(Math.sin(frame/90)*1.5);
  c.save();c.globalAlpha=Math.min(1,a*1.05);c.drawImage(FIN_SIL,gx,gy,gw,gh);c.globalAlpha=a;c.drawImage(im,gx,gy,gw,gh);
  const e=a*(.6+.4*Math.sin(frame/25));c.globalCompositeOperation='lighter';   // two red eyes in the hood
  for(const ex of [44,51]){ell(c,gx+ex*Z,gy+22*Z,2.4,1.5,'rgba(255,40,40,'+e+')');ell(c,gx+ex*Z,gy+22*Z,4.5,2.8,'rgba(255,40,40,'+(e*.35)+')')}
  c.restore()}
(function(){const _rec=renderEndCut;renderEndCut=function(){if(!ECUT)return;const n=ECUT.L.length,i=ECUT.i;
  if(i===n-3||i===n-2)return finCelDraw(i-(n-3));
  if(i===n-1){ECUT.i=3;const cw=cutWater;cutWater=function(c,pk){const r=cw.apply(this,arguments);if(pk==='cut_dusk')finGhost(c);return r};
    try{return _rec.apply(this,arguments)}finally{cutWater=cw;ECUT.i=i}}
  return _rec.apply(this,arguments)}})();
/* the normal ending no longer plays the credits film: that belongs to the true ending now */
(function(){const _eec=endEndCut;endEndCut=function(){
  if(typeof S!=='undefined'&&S&&S.flags&&!S.flags.lk_won){$('ui').classList.remove('cutm');ECUT=null;$('skip').style.display='none';try{if(CREDV)CREDV.pause()}catch(e){}CREDV=null;return endEndCut2()}
  return _eec.apply(this,arguments)}})();

/* --- true ending --- */
let TCUT=null;
function startTrueEnd(){S.flags.lk_true=1;persist();TCUT={st:'rift',t:0,m:CUR,x:P.x,y:P.y,wy:0,fl:0};
  active=null;dlg.style.display='none';if(typeof menu!=='undefined')menu.style.display='none';
  $('ui').classList.add('cutm');mode='cut';if(typeof playSong==='function')playSong(null);if(typeof stopAmb==='function')stopAmb();credVideo()}
['pointerdown','touchend','keydown','click'].forEach(ev=>addEventListener(ev,()=>{if(TCUT)credUnlock()},true));
(function(){const _rc=renderCut;renderCut=function(){if(TCUT)return renderTrue();return _rc.apply(this,arguments)}})();
function finStrip(c,S0,i,x,y,sc){const im=S0.im;if(!im.complete||!im.naturalWidth)return;const w=S0.w*(sc||1),h=S0.h*(sc||1);c.drawImage(im,i*S0.w,0,S0.w,S0.h,Math.round(x-w/2),Math.round(y),Math.round(w),Math.round(h))}
function finRain(c,n,a){c.fillStyle='rgba(190,205,240,'+a+')';for(let k=0;k<n;k++){const x=((k*53+frame*6)%(LW+40))-20,y=((k*97+frame*9)%(LH+20))-10;for(let j=0;j<5;j++)c.fillRect(x-j,y+j*2,1,2)}}
function renderTrue(){const q=TCUT,t=++q.t,c=lx;
  if(q.st==='rift'||q.st==='walk'){
    finCover(c,typeof LK_MAPIMG!=='undefined'?LK_MAPIMG:null,.62);
    for(let k=0;k<40;k++)if((frame+k*7)%80<70)R(c,(k*97)%LW,(k*31)%70,1,1,'rgba(255,255,255,.7)');
    const op=t<8?0:t<16?1:t<26?2:3,i=(q.st!=='rift'||t>26)&&(frame%60<4)?4:op,cx=LW/2,ry=18;
    for(const [r,al] of [[60,.06],[40,.10],[24,.14]])ell(c,cx,ry+76,r*.6,r,'rgba(190,120,255,'+(op>=2?al:al*.4)+')');
    finStrip(c,FIN.rift,i,cx,ry);
    if(t===1)sfx('zap');if(t===16)sfx('cast');if(t===26)sfx('swirl');
    if(q.st==='walk')q.wy=Math.min(26,q.wy+.6);
    const hs=ctCharSprite(heroLook(),'up',q.st==='walk'&&q.wy<26?Math.floor(frame/8)%2:0),hy=LH-34-q.wy;
    ell(c,cx,hy,hs.width*.7,3,'rgba(0,0,0,.35)');c.drawImage(hs,Math.round(cx-hs.width),Math.round(hy-hs.height*2),hs.width*2,hs.height*2);
    if(q.st==='rift'&&t===40&&!q.s1){q.s1=1;say([N('Langümkewünfe ya no está. Pero el aire sobre la isla cruje... y se rasga.','Langümkewünfe is gone. But the air over the island cracks... and tears open.')],()=>{q.st='walk'})}
    if(q.st==='walk'&&q.wy>=26&&!q.s2){q.s2=1;say([N('Te acercas y miras adentro.','You step closer and look inside.')],()=>{q.st='beyond';q.t=0;q.fl=18;sfx('cast')})}}
  else if(q.st==='beyond'||q.st==='turn'){
    finCover(c,FIN.cyber,.15);finRain(c,70,.35);
    const fx=LW*.44,fy=16+Math.sin(frame/30)*3,i=q.st==='beyond'?(Math.floor(frame/24)%2):(t<20?2:t<40?3:4);
    for(const [r,al] of [[70,.07],[48,.10],[30,.14]])ell(c,fx,fy+70,r*.7,r,'rgba(150,60,200,'+al+')');
    finStrip(c,FIN.ngw,i,fx,fy);
    if(q.st==='beyond'&&t===24&&!q.s3){q.s3=1;say([N('Al otro lado hay una ciudad que no conoces... y sin embargo la reconoces: es Santiago, pero de otro tiempo.','On the other side is a city you do not know... and yet you recognize it: it is Santiago, but from another time.'),
      N('Sobre las torres flota Fütra Ngoymatulfe, herido, juntando los pedazos de su sombra.','Above the towers floats Fütra Ngoymatulfe, wounded, gathering the pieces of its shadow.')],()=>{q.st='turn';q.t=0})}
    if(q.st==='turn'){if(t===40){sfx('enc');q.fl=6}if(t>=95){q.st='eyes';q.t=0}}}
  else if(q.st==='eyes'){
    R(c,0,0,LW,LH,'#05030a');const S0=FIN.ngclose,z=1+Math.min(t,60)/300;
    if(t<70&&S0.im.complete&&S0.im.naturalWidth){const w=S0.w*z,h=S0.h*z;c.drawImage(S0.im,Math.round(LW/2-w/2),Math.round(LH/2-h/2),Math.round(w),Math.round(h))}
    if(t===1)sfx('boom');
    if(t>=46&&t<70){const im=c.getImageData(0,0,LW,LH);   // glitch: slices torn sideways, colour split
      for(let k=0;k<8;k++){const y0=Math.floor(Math.random()*LH),hh=2+Math.floor(Math.random()*14),dx=Math.floor((Math.random()-.5)*60);
        const sl=c.getImageData(0,y0,LW,Math.min(hh,LH-y0));c.putImageData(sl,dx,y0)}
      c.fillStyle='rgba('+(Math.random()<.5?'255,0,80':'0,220,255')+',.12)';c.fillRect(0,0,LW,LH);if(t===46)sfx('zap')}
    if(t>=70)R(c,0,0,LW,LH,'#000');
    if(t>=100)return endTrue()}
  if(q.fl>0){c.fillStyle='rgba(255,255,255,'+(q.fl/18)+')';c.fillRect(0,0,LW,LH);q.fl--}
  caLetterbox(c,t+30)}
function endTrue(){const q=TCUT;TCUT=null;$('ui').classList.remove('cutm');dlg.style.display='none';active=null;
  playCredits(()=>{mode='map';AU.name=null;loadMap(q.m,q.x,q.y,true);showBanner(M.name,G(M.g));
    setTimeout(()=>{if(!active)say([N('Chaltu may por jugar Kewün Newen.','Chaltu may for playing Kewün Newen.')])},400)})}
