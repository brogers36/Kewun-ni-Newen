/* ============================================================
   THE TWO ENDINGS (Dec 10, Brandon)
   Normal ending (after Ngoymalchefe): the old shots, then two new ones of the lof celebrating, then the fireside with the
   kuku, where a faint Ngoymalchefe now rises over the far hills ("¿AFPUY?"). No credits film any more: the game goes on,
   and Lan Kewün rises.
   True ending (the first win against Langümkewünfe): the air over the island tears open; the player looks in and sees
   Fütra Ngoymalchefe, wounded, floating over a Santiago of the future; it turns and looks straight at the player; glitch,
   black, and then the credits film.
   ============================================================ */
function finCover(c,im,dark){if(!im||!im.complete||!im.naturalWidth){R(c,0,0,LW,LH,'#0a0814');return}
  const s=LH/im.naturalHeight,w=Math.round(im.naturalWidth*s);c.drawImage(im,Math.round((LW-w)/2),0,w,LH);
  if(dark){c.fillStyle='rgba(6,4,18,'+dark+')';c.fillRect(0,0,LW,LH)}}

/* --- normal ending: two celebration shots before the fireside, and the shadow on the horizon --- */
const FIN_CEL=[
  {im:()=>FIN.cel_laf,ppl:[['fisher','right',.12,0],['fisherw','left',.26,9],['childf','right',.42,4],['elder','left',.57,0],['kona','right',.72,6],['cook','left',.87,2]],
   words:['mari mari','chaltu may','challwa','lafken','kümey','newen','küpange','mapudungun']},
  {im:()=>FIN.cel_nag,ppl:[['walker','right',.12,2],['cook','left',.27,7],['childf','right',.42,0],['elder2','left',.56,5],['kona','right',.71,3],['weaver','left',.86,8]],
   words:['kachilla','kelluwün','mapu','chaltu may','kümey','küdaw','che','nütram']},
  {im:()=>FIN.cel_a,ppl:[['lonko2','right',.12,0],['weaver','left',.26,5],['elder2','right',.42,0],['childf','left',.55,8],['kona','right',.70,3],['walker','left',.86,6]],
   words:['nütram','pewen','kimün','epew','mapu','ülkantun','chaltu may','mari mari']},
  {im:()=>FIN.cel_wil,ppl:[['elder','right',.14,1],['cook','left',.30,6],['weaver','right',.46,3],['childf','left',.60,9],['fisher','right',.75,4],['kona','left',.88,0]],
   words:['mawün','ko','mate','nütram','kümey','che','mapudungun','chaltu may']},
  {im:()=>FIN.cel_puel,ppl:[['lonko','right',.14,3],['kona','left',.30,0],['walker','right',.46,7],['childf','left',.60,2],['elder2','right',.75,5],['cook','left',.88,8]],
   words:['kürüf','kawellu','puel','mapu','newen','chaltu may','mari mari','kimün']}];

(function(){const _ecl=endCutLines;endCutLines=function(){const LS=_ecl(),n=nm(),last=LS[LS.length-1];
  const k=last.findIndex(x=>x&&x.es==='AFPUY · FIN');
  if(k>=0)last.splice(k,1,N('Pero lejos, sobre los cerros, algo te mira desde la noche. El gran olvido todavía no termina.','But far away, over the hills, something watches you from the night. The great forgetting is not over yet.'),
    L('','Rüf afpulayafuy am?...','¿Y si de verdad no terminó?...','What if it really is not over?...'));
  LS.splice(LS.length-1,0,
    [N('En la costa lafkenche hay fiesta. Los botes vuelven llenos, los fogones humean y en cada mesa se conversa en mapudungun, fuerte y sin vergüenza.','On the Lafkenche coast there is a celebration. The boats come back full, the fires smoke, and at every table people talk in Mapudungun, loud and unashamed.'),
     N('Los niños corren entre las redes gritando palabras que antes nadie les enseñaba.','The children run between the nets shouting words nobody used to teach them.')],
    [N('En los campos nagche la cosecha se termina entre todos, y las mesas se llenan de pan y de conversa.','In the Nagche fields everyone finishes the harvest together, and the tables fill with bread and talk.')],
    [N('Bajo los pewen, los mayores cuentan epew a los niños mientras se tuestan los piñones. Los nütram vuelven a durar hasta la noche.','Under the pewen, the elders tell epew to the children while the piñones roast. The nütram last until nightfall again.'),
     L('Lonko','Chaltu may, '+n+'!','¡Gracias, '+n+'!','Thank you, '+n+'!')],
    [N('En el sur williche llueve, como siempre; pero bajo el techo nadie se calla: hay mate, comida caliente y nütram para rato.','In the Williche south it rains, as always; but under the roof nobody is silent: there is mate, hot food and nütram for a long while.')],
    [N('Y al otro lado de la cordillera, en la pampa del Puelmapu, el viento lleva la lengua de un fogón a otro.','And on the other side of the mountains, on the Puelmapu pampa, the wind carries the language from one fire to the next.')]);
  return LS}})();
function finCelDraw(k){const t=++ECUT.t,c=lx,sc=FIN_CEL[k];caXfade(c,'ec'+k);finCover(c,sc.im());
  const gy=LH-26;
  for(const [lk,d,fx,ph] of sc.ppl){const hop=((frame+ph*13)%90)<14?Math.round(Math.sin(((frame+ph*13)%90)/14*Math.PI)*7):0,
    s=cutChar(lk,d,Math.floor((frame+ph*5)/14)%2),x=Math.round(LW*fx-s.width/2);   /* double size, as in the fireside shot */
    ell(c,x+s.width/2,gy,s.width*.4,3,'rgba(0,0,0,.3)');c.drawImage(s,x,gy-s.height-hop)}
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
  if(i>=n-6&&i<=n-2)return finCelDraw(i-(n-6));
  if(i===n-1){ECUT.i=3;const cw=cutWater;cutWater=function(c,pk){const r=cw.apply(this,arguments);if(pk==='cut_dusk')finGhost(c);return r};
    try{return _rec.apply(this,arguments)}finally{cutWater=cw;ECUT.i=i}}
  return _rec.apply(this,arguments)}})();
/* the normal ending no longer plays the credits film: that belongs to the true ending now */
(function(){const _eec=endEndCut;endEndCut=function(){
  if(typeof S!=='undefined'&&S&&S.flags&&!S.flags.lk_won){$('ui').classList.remove('cutm');ECUT=null;$('skip').style.display='none';try{if(CREDV)CREDV.pause()}catch(e){}CREDV=null;return endEndCut2()}
  return _eec.apply(this,arguments)}})();

/* Dec 10 (Brandon): the fireside title looks like the title screen: the woven logo, and the question in its gold */
function finTitle(al){const lg=document.querySelector('#title .logo'),X=ctx;X.save();X.globalAlpha=al;
  if(lg&&lg.width){const w=Math.min(160,LW*.44),h=w*lg.height/lg.width;X.imageSmoothingEnabled=false;X.drawImage(lg,Math.round((LW/2-w/2)*2),24,Math.round(w*2),Math.round(h*2))}
  else txt('Kewün Newen',LW/2,34,'#ffe9b0',22,'center');
  const s=(lg&&lg.width)?'Rüf afpulayafuy am?...':'Rüf afpulayafuy am?...',y=(lg&&lg.width)?24+Math.round(Math.min(160,LW*.44)*lg.height/lg.width*2)+24:104;
  X.font='bold 16px ui-monospace,Menlo,Consolas,monospace';X.textAlign='center';
  X.fillStyle='#000';for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])X.fillText(s,LW+dx,y+dy);
  X.fillStyle='#7a3a1a';X.fillText(s,LW,y+3);X.fillStyle='#ffe9b0';X.fillText(s,LW,y);X.textAlign='left';X.restore()}

/* --- true ending --- */
let TCUT=null;
function startTrueEnd(){S.flags.lk_true=1;persist();TCUT={st:'rift',t:0,m:CUR,x:P.x,y:P.y,wy:0,fl:0};
  active=null;dlg.style.display='none';if(typeof menu!=='undefined')menu.style.display='none';
  $('ui').classList.add('cutm');mode='cut';if(typeof playSong==='function')playSong(null);if(typeof stopAmb==='function')stopAmb();credVideo()}
['pointerdown','touchend','keydown','click'].forEach(ev=>addEventListener(ev,()=>{if(TCUT)credUnlock()},true));
(function(){const _rc=renderCut;renderCut=function(){if(TCUT)return renderTrue();return _rc.apply(this,arguments)}})();
function finStrip(c,S0,i,x,y,sc){const im=S0.im;if(!im.complete||!im.naturalWidth)return;const w=S0.w*(sc||1),h=S0.h*(sc||1);c.drawImage(im,i*S0.w,0,S0.w,S0.h,Math.round(x-w/2),Math.round(y),Math.round(w),Math.round(h))}
function finRain(c,n,a){c.fillStyle='rgba(190,205,240,'+a+')';for(let k=0;k<n;k++){const x=((k*53+frame*6)%(LW+40))-20,y=((k*97+frame*9)%(LH+20))-10;for(let j=0;j<5;j++)c.fillRect(x-j,y+j*2,1,2)}}
/* Dec 10 (Brandon): music for looking through the rift. riftEerie: a low drone rubbing against its tritone, a slow heartbeat,
   a music box and a thin high voice, all far apart. riftDread: from the moment Ngoymalchefe turns and looks at the player,
   a driving distorted pedal on D, tritone stabs and a falling lament. */
if(typeof SONGS!=='undefined'&&typeof mkSong==='function'){
SONGS.riftEerie=mkSong({bpm:60,loop:1,ch:[
  {w:'sine',v:.36,t:'D2 - - - - - - - | D2 - - - - - - - | D#2 - - - - - - - | D2 - - - - - - -'},
  {w:'triangle',v:.18,t:'A2 - - - - - - - | G#2 - - - - - - - | A2 - - - - - - - | G#2 - - - - - - -'},
  {w:'sine',v:.12,t:'. . . . F5 - - E5 | - - - . . . . . | . . G#5 - - - A5 - | - - - - . . . .'},
  {w:'square',v:.028,t:'D6 . . . . . A5 . | . . . . G#5 . . . | D6 . . F6 . . E6 . | . . . . . . . .'},
  {d:1,v:.4,t:'k . k . . . . . | . . . . . . . . | k . k . . . . . | . . . . . . . .'}]});
SONGS.riftDread=mkSong({bpm:112,loop:1,ch:[
  {w:'sawtooth',v:.08,dist:1,t:'D2 D2 . D2 D2 . D#2 . | D2 D2 . D2 D2 . C2 . | A#1 A#1 . A#1 A#1 . A1 . | G#1 - - - A1 - - -'},
  {w:'square',v:.045,t:'D4 - - - - - - - | D4 - - - - - - - | D4 - - - - - - - | D#4 - - - D4 - - -'},
  {w:'square',v:.04,t:'A4 - - - - - - - | G#4 - - - - - - - | F4 - - - - - - - | G#4 - - - A4 - - -'},
  {w:'triangle',v:.2,t:'D5 - - - F5 - E5 - | D#5 - - - - - - - | D5 - C5 - A#4 - A4 - | G#4 - - - A4 - - -'},
  {d:1,v:.55,t:'k . . k s . . . | k . . k s . k k | k . . k s . . . | k k s k s s k s'}]})}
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
    if(q.st==='walk'&&q.wy>=26&&!q.s2){q.s2=1;say([N('Te acercas y miras adentro.','You step closer and look inside.')],()=>{q.st='beyond';q.t=0;q.fl=18;sfx('cast');if(typeof playSong==='function')playSong('riftEerie')})}}
  else if(q.st==='beyond'||q.st==='turn'){
    finCover(c,FIN.cyber,.15);finRain(c,70,.35);
    const fx=LW*.44,fy=16+Math.sin(frame/30)*3,i=q.st==='beyond'?(Math.floor(frame/24)%2):(t<20?2:t<40?3:4);
    for(const [r,al] of [[70,.07],[48,.10],[30,.14]])ell(c,fx,fy+70,r*.7,r,'rgba(150,60,200,'+al+')');
    finStrip(c,FIN.ngw,i,fx,fy);
    if(q.st==='beyond'&&t===24&&!q.s3){q.s3=1;say([N('Al otro lado hay una ciudad que no conoces... y sin embargo la reconoces: es Santiago, pero de otro tiempo.','On the other side is a city you do not know... and yet you recognize it: it is Santiago, but from another time.'),
      N('Sobre las torres flota Fütra Ngoymalchefe, herido, juntando los pedazos de su sombra.','Above the towers floats Fütra Ngoymalchefe, wounded, gathering the pieces of its shadow.')],()=>{q.st='turn';q.t=0})}
    if(q.st==='turn'){if(t===40){sfx('enc');q.fl=6;if(typeof playSong==='function')playSong('riftDread')}if(t>=95){q.st='eyes';q.t=0}}}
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
    setTimeout(()=>{if(!active)say([N('Chaltu may por jugar Kewün Newen.','Chaltu may for playing Kewün Newen.'),L('','Küpalelu dewma epulechi troy "Kuyfi Mapu" pingey...','¡Ya se viene el segundo capítulo: "Kuyfi Mapu"!','The second chapter is coming: "Kuyfi Mapu"!')])},400)})}

/* Dec 10 (Brandon): once the five hidden evils (sb1-sb5) have fallen, the Epunamun calls the player himself, as a voice from
   nowhere, and says where to find him (Ngoyman mapu, by the carved stone), whether or not Ngoymalchefe has been beaten yet.
   Once only; the Küdaw list keeps the directions. Reuses his own «Weychayu?»; the rest is narration. */
(function(){const _um=updateMap;updateMap=function(){_um.apply(this,arguments);
  if(!S||!S.flags||mode!=='map'||active||S.flags.epu_call||S.flags.epu_won)return;
  if(!['sb1','sb2','sb3','sb4','sb5'].every(f=>S.flags[f]))return;
  S.flags.epu_call=1;S.flags.sbAll=1;if(typeof persist==='function')persist();
  if(typeof sfx==='function')sfx('enc');
  say([N('De pronto todo se queda en silencio. Una voz grave, que parece salir de dos bocas a la vez, te habla desde ninguna parte:','Suddenly everything goes silent. A deep voice, which seems to come from two mouths at once, speaks to you from nowhere:'),
    L('???','Weychayu?','¿Peleamos tú y yo?','Shall we fight, you and I?'),
    N('Venciste a los cinco males escondidos de las cinco tierras, y alguien lo ha notado. Sin saber cómo, sabes adónde te llama la voz: a Ngoyman mapu, el umbral de la niebla. Junto a la piedra tallada, un poco más abajo, te espera un kona de dos caras.','You defeated the five hidden evils of the five lands, and someone has noticed. Without knowing how, you know where the voice is calling you: to Ngoyman mapu, the threshold of the fog. By the carved stone, a little further down, a warrior with two faces is waiting for you.')])}})();
