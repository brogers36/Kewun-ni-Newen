/* ============================================================
   LAN KEWÜN (Dec 9, Brandon): a secret boss after the ending.
   A tower rises on an island between Ngoyman mapu and the coast. Its three tiers are three levels of learning
   the language, each one an opponent named after the level of Mapudungun it is weak to (Brandon's names):
     lk1 We chillkatufe      beginner      (the beast at the base)     weak to roots and first phrases
     lk2 Kiñeke kimün        intermediate  (the tangled people)        weak to grammar: endings, -la-, ñi / tami...
     lk3 Füta chillkatufe    advanced      (the crowned figure on top) weak to conversation: answering as in a nütramkan
   In the battle menu each tier has its own option: one question of that level from what the game has already taught
   (beginner: root meanings and the greeting tablets; intermediate: the speaking stones and the ngen's questions;
   advanced: two nütramkan turns in a row). A right answer hits that tier hard; a wrong one shows the answer and the tier
   recovers. Ordinary commands are beginner language: full strength on We chillkatufe, weak on Kiñeke kimün, and
   Füta chillkatufe cannot be reached at all until the two below have fallen.
   The tower only rises when the master copy asks for it (LK_LIVE false) until Brandon opens it.
   ============================================================ */
const LK_LIVE=true;   // Dec 9 (Brandon): switched on for the beta players
/* Dec 9 (Brandon): the tower cannot be reached until the quest is done in all five lof. One flag per lof part (lkq_<region>). */
const LK_LOFS=[['lkq_laf','lafkenche'],['lkq_nag','nagche'],['lkq_pew','pewenche'],['lkq_wil','williche'],['lkq_puel','puelmapu']];
const lkLofsDone=()=>LK_LOFS.filter(([f])=>S.flags[f]).length;
ET.lk1={name:'We chillkatufe',hp:300,atk:18,xp:0,gold:[0,0],boss:true,bs:70,lk:1};
ET.lk2={name:'Kiñeke kimün',hp:320,atk:19,xp:0,gold:[0,0],boss:true,bs:104,lk:2};
ET.lk3={name:'Füta chillkatufe',hp:380,atk:22,xp:700,gold:[600,600],boss:true,bs:53,lk:3};
ET.lk4={name:'Langümkewünfe',hp:460,atk:24,xp:300,gold:[300,300],boss:true,bs:171,lk:4,fly:0};
const LKL={4:{es:'todo lo aprendido: una pregunta de cada nivel, mezcladas (tres seguidas)',en:'everything you have learned: one question of each level, mixed (three in a row)'},1:{es:'principiante: raíces y primeras frases (dos respuestas seguidas)',en:'beginner: roots and first phrases (two answers in a row)'},
  2:{es:'intermedio: terminaciones, -la-, ñi / tami...',en:'intermediate: endings, -la-, ñi / tami...'},
  3:{es:'avanzado: conversar (dos respuestas seguidas)',en:'advanced: conversation (two answers in a row)'}};
/* how much ordinary commands hurt each tier */
const LK_ROOTMUL={lk1:1,lk2:.35,lk3:.25,lk4:.15};
/* where the tiers stand: one tower, one centre, each tier at its own height (art cut at y 20 / 285 / 680 of the 1024 px image,
   scaled 222/990 so the tower fills the whole height of the battle screen). The menus move to the right half in this fight (body.lkb),
   the hero is drawn smaller, and the backdrop is grey mountains, so the tower towers. */
const LK_SC=222/482,LK_CX=54,LK_Y={lk3:-2,lk2:48,lk1:150,lk4:49},LK_CXT={lk4:81};   // Dec 9 (4): tiers re-cut from the collapse sheet (rows 19-134 / 128-354 / 348-502 of a 512 px frame)
setInterval(()=>{const on=typeof mode!=='undefined'&&mode==='battle'&&lkBattle();if(document.body.classList.contains('lkb')!==on)document.body.classList.toggle('lkb',on)},150);
const lkPhase4=()=>!!(typeof B!=='undefined'&&B&&B.en&&(B.lkFin||B.en.some(e=>e.t==='lk4'&&!e.dead)));
setInterval(()=>{const on=typeof mode!=='undefined'&&mode==='battle';if(document.body.classList.contains('inbat')!==on)document.body.classList.toggle('inbat',on)},150);   // Dec 17: phone battle menu layout
setInterval(()=>{const on=typeof mode!=='undefined'&&mode==='battle'&&lkPhase4();if(document.body.classList.contains('lkb4')!==on)document.body.classList.toggle('lkb4',on)},150);
const lkBattle=()=>!!(typeof B!=='undefined'&&B&&B.en&&B.en.some(e=>ET[e.t]&&ET[e.t].lk));
const lkTier=k=>B.en.find(e=>e.t==='lk'+k&&!e.dead&&e.hp>0);
const lkShield=()=>!!(lkTier(1)||lkTier(2));

/* the question pools, one per level, built from what the game teaches */
function lkPool(k){const en=S.gloss==='en',P=[],sh=o=>{const a=o.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
  if(k===1){const rs=S.roots.filter(r=>ROOTS[r]&&!ROOTS[r].imp);
    for(const r of rs){const oth=sh(rs.filter(x=>x!==r)).slice(0,2);if(oth.length<2)continue;
      P.push({q:{m:ROOTS[r].m,es:'¿Qué quiere decir esta raíz?',en:'What does this root mean?'},o:sh([r].concat(oth).map(x=>G(ROOTS[x]))),a:G(ROOTS[r]),t:'raíces'})}
    if(typeof TABLETS!=='undefined')for(const t in TABLETS)for(const q of TABLETS[t].qs)P.push({q:q.q,o:sh(q.o),a:q.a,t:'frases'})}
  if(k===2){if(typeof STONES!=='undefined')for(const t in STONES)for(const q of STONES[t].qs.concat(STONES[t].hq?[STONES[t].hq]:[]))P.push({q:q.q,o:sh(q.o),a:q.a,t:'gramática'});
    for(const Q of NGENQ){const op=Q.o.map(o=>Array.isArray(o)?(en?o[1]:o[0]):o);P.push({q:{m:'«'+Q.m+'»',es:Q.es,en:Q.en},o:sh(op),a:op[Q.a],t:'gramática'})}}
  if(k===3&&typeof NUTK!=='undefined'){const f=s=>s.replace('@',S.name);
    for(const t in NUTK)for(const q of NUTK[t].set.concat(typeof NUTK2!=='undefined'&&NUTK2[t]?NUTK2[t]:[]))P.push({q:Object.assign({},q.q,{m:f(q.q.m)}),o:sh(q.o.map(f)),a:f(q.a),t:'nütramkan'})}
  return P}
/* n questions of level k, not repeating within a fight (or within one drill) until the pool runs out */
function lkPick(k,n,seen){const P=lkPool(k);let fresh=P.filter(p=>!seen.has(k+'|'+(p.q.m||'')+'|'+(p.q.es||'')));
  if(fresh.length<n){for(const x of [...seen])if(x.indexOf(k+'|')===0)seen.delete(x);fresh=P}
  const out=[];while(out.length<n&&fresh.length){const p=fresh.splice(rnd(fresh.length),1)[0];seen.add(k+'|'+(p.q.m||'')+'|'+(p.q.es||''));out.push(p)}return out}
/* ask a list of questions in a row: done(true) if all right; a miss shows the answer and stops */
function lkAsk(qs,tag,done){let i=0;const nx=()=>{if(i>=qs.length)return done(true);const q=qs[i],n=qs.length;window.__lkA=q.a;
    choose(Object.assign({},q.q,n>1?{es:'('+(i+1)+'/'+n+') '+(q.q.es||''),en:'('+(i+1)+'/'+n+') '+(q.q.en||'')}:{}),q.o.map(o=>({m:o,v:o})),v=>{
      track(tag,v===q.a,q.q,q.o,q.a);if(v===q.a){sfx('ok');i++;return nx()}
      sfx('bad');const qa=String(q.a).replace(/[.!?]$/,'');say([N('La respuesta era: '+qa+'.','The answer was: '+qa+'.')],()=>done(false))},false,true)};nx()}

/* the three level options in the battle menu */
function lkOpts(){if(!lkBattle())return[];const en=S.gloss==='en';
  return [4,1,2,3].map(k=>{const tg=lkTier(k),sh=k===3&&lkShield();if(!tg)return null;
    if(k===4&&tg.lkSh>0){const lv=4-tg.lkSh,G4=[null,['primera capa de la barrera: principiante','first layer of the barrier: beginner'],['segunda capa de la barrera: intermedio','second layer of the barrier: intermediate'],['tercera capa de la barrera: avanzado','third layer of the barrier: advanced']][lv];
      return {m:(en?'Barrier':'Barrera')+' '+lv+'/3',g:(en?G4[1]:G4[0])+(S.hm?(en?' (four answers in a row)':' (cuatro respuestas seguidas)'):(en?' (two answers in a row)':' (dos respuestas seguidas)')),v:'lkv:4'}}
    return {m:ET['lk'+k].name,g:(k===4&&tg.lkF2&&S.hm?(en?'everything you have learned: one question of each level plus one more of conversation (four in a row)':'todo lo aprendido: una pregunta de cada nivel y otra de conversación (cuatro seguidas)'):en?LKL[k].en:LKL[k].es)+(sh?(en?' · out of reach while the tiers below stand':' · fuera de alcance mientras estén los de abajo'):''),v:'lkv:'+k,dis:sh}}).filter(Boolean)}
function lkVirtue(k){const e=lkTier(k);if(!e)return battleMenu();B.lanBoon=0;
  if(k===4&&e.lkSh>0)return lkBarrier(e);
  B.lkSeen=B.lkSeen||new Set();const qs=k===4?(e.lkF2&&S.hm?[1,2,3,3]:[1,2,3]).map(l=>lkPick(l,1,B.lkSeen)[0]).filter(Boolean).sort(()=>Math.random()-.5):lkPick(k,k===2?1:2,B.lkSeen);   // Dec 9 (Brandon): beginner made harder, two questions per attack like advancedif(!qs.length)return battleMenu();
  lkAsk(qs,'Lan Kewün ('+['','principiante','intermedio','avanzado','Langümkewünfe'][k]+')',ok=>{let ls;
    if(ok){const d=Math.max(1,Math.round(e.max*(k===4?(e.lkF2?(S.hm?.22:.25):.2):k===3?.3:.24)));e.pend=d;e.hp-=d;S.sp=Math.min(SPMAX,(S.sp||0)+1);
      ls=[Object.assign(N('Tus palabras dan justo en lo que '+ET[e.t].name+' no sabe sostener. Retrocede (−'+d+').','Your words strike exactly what '+ET[e.t].name+' cannot hold up against. It falls back (−'+d+').'),
        {fx:()=>{const p=epos(e);sfx('cast');B.flash=12;setTimeout(()=>{pop(p.x,p.y-10,'−'+d,'#ffe080');e.hit=18;B.shake=12;sfx('hit')},200)}})]}
    else{const h=Math.max(1,Math.round(e.max*.08));e.hp=Math.min(e.max,e.hp+h);
      ls=[N(ET[e.t].name+' se ríe y se endereza (+'+h+').',ET[e.t].name+' laughs and straightens up (+'+h+').')]}
    say(ls,()=>{for(const x of B.en)if(x.hp<=0&&!x.dead){x.dead=true;x.fadeT=20}
      if(!aliveE().some(x=>x.hp>0))return victory();enemyPhase()})})}

/* Dec 10 (Brandon): Langümkewünfe's barrier. Three layers, one per level (beginner, intermediate, advanced), each broken by
   2 right answers in a row (4 in weichafe mode); while any layer holds she takes no damage at all. */
function lkBarrier(e){const lv=4-e.lkSh,n=S.hm?4:2;B.lkSeen=B.lkSeen||new Set();const qs=lkPick(lv,n,B.lkSeen);
  lkAsk(qs,'Lan Kewün (barrera, '+['','principiante','intermedio','avanzado'][lv]+')',ok=>{let ls;
    if(ok){e.lkSh--;sfx('lvl');B.flash=14;B.shake=8;S.sp=Math.min(SPMAX,(S.sp||0)+1);
      ls=e.lkSh?[e.lkSh===2?N('¡CRAC! La primera capa de la barrera se quiebra. Quedan dos.','CRACK! The first layer of the barrier shatters. Two left.'):N('¡CRAC! La segunda capa de la barrera se quiebra. Queda una.','CRACK! The second layer of the barrier shatters. One left.')]
        :[N('¡La barrera estalla! Ahora tus palabras pueden alcanzar a Langümkewünfe.','The barrier bursts! Now your words can reach Langümkewünfe.')]}
    else ls=[N('La barrera resiste y brilla con más fuerza.','The barrier holds and glows brighter.')];
    say(ls,enemyPhase)})}
/* the tower's defences: ordinary commands are beginner language (see LK_ROOTMUL); nothing reaches the top while it is held up */
(function(){const _er=eRed;eRed=function(e,d){
  if(e&&ET[e.t]&&ET[e.t].lk){if(e.t==='lk3'&&lkShield()){B.lkBlk=1;return 0}if(e.t==='lk4'&&e.lkSh>0){B.lkBlk4=1;return 0}d=Math.max(1,Math.round(d*LK_ROOTMUL[e.t]*(e.lkF2?.6:1)))}
  return _er(e,d)}})();
(function(){const _ep=enemyPhase;enemyPhase=function(){
  if(lkBattle()&&B.lkBlk4){B.lkBlk4=0;B.lkBlk4N=(B.lkBlk4N||0)+1;if(B.lkBlk4N<=2)return say([N('El golpe rebota en la barrera. Primero tienes que romper sus capas.','The blow bounces off the barrier. First you have to break its layers.')],()=>_ep.apply(this,arguments))}
  if(lkBattle()&&B.lkBlk){B.lkBlk=0;B.lkBlkN=(B.lkBlkN||0)+1;if(B.lkBlkN<=2)return say([N('Füta chillkatufe no siente nada: mientras estén los dos de abajo, nadie llega hasta arriba.','Füta chillkatufe feels nothing: while the two below still stand, nobody reaches the top.')],()=>_ep.apply(this,arguments))}
  /* Dec 10 (2, Brandon): she casts far more often: every turn in weichafe (and her second form often casts twice), 85% otherwise;
     the crowned figure on top of the tower already throws your weather at you, a little less often */
  if(lkBattle()&&B.lkSpT!==B.turn){const e4=B.en.find(x=>x.t==='lk4'&&!x.dead&&x.hp>0&&!x.stag),args=arguments,go=()=>_ep.apply(this,args);
    if(e4&&Math.random()<(S.hm||e4.lkF2===3?1:e4.lkF2?.9:.85)){B.lkSpT=B.turn;
      const two=Math.random()<(S.hm?(e4.lkF2===3?.6:e4.lkF2?.45:.3):(e4.lkF2===3?.25:e4.lkF2?.15:0));   /* Dec 10 (4, Brandon): her later forms in normal mode too, gentler */return lkCurse(e4,two?()=>lkCurse(e4,go):go)}
    const e3=!e4&&B.en.find(x=>x.t==='lk3'&&!x.dead&&x.hp>0);
    if(e3&&!B.lkFin&&Math.random()<(S.hm?.45:.3)){B.lkSpT=B.turn;return lkCurse(e3,go,1)}}
  return _ep.apply(this,arguments)}})();
/* Dec 10 (Brandon): Langümkewünfe fights with what she took from you. On most turns, before her blow, she either steals your
   newen or casts one of your own weather commands back at you (the same words the game teaches you): cold numbs your hands,
   fire burns, the lightning finds you (worse in the rain), the thunder makes you lose your next turn. Never kills by itself. */
const LK_CURSES=['steal','wutre','lupum','nag','tralkantu'];
function lkCurse(e,next,tower){const en=S.gloss==='en',nm=ET[e.t].name;
  if(B.lkShield>0){B.lkShield--;B.lkShHit=18;const l=N(B.lkShield?'Sus palabras chocan contra tu escudo de palabras y se deshacen. Al escudo le queda una carga.':'Sus palabras chocan contra tu escudo de palabras y se deshacen. El escudo se apaga.',
      B.lkShield?'Her words crash against your word shield and come apart. The shield has one charge left.':'Her words crash against your word shield and come apart. The shield goes out.');
    l.fx=()=>{sfx('shatter');B.flash=Math.max(B.flash||0,6);pop(LK_HX4+8,LH-70,en?'Blocked!':'¡Bloqueado!','#a0e8ff')};return say([l],next)}let k;do{k=LK_CURSES[rnd(LK_CURSES.length)]}while(k===B.lkLastCurse||(tower&&k==='steal')||(B.lkHeroStun&&k==='tralkantu'));B.lkLastCurse=k;
  const mh=maxHP(),hurt=f=>{let d=Math.max(1,Math.round(mh*f*(S.hm?1.25:1)));d=Math.min(d,Math.max(0,S.hp-1));S.hp-=d;return d};
  const spot=()=>[{x:(typeof lkPhase4==='function'&&lkPhase4()?LK_HX4:LK_HXT)+8,b:LH-30,fire:false,snow:false}];
  const hitFx=d=>()=>{pop(60,30,'-'+d,'#ff6050');B.shake=Math.max(B.shake||0,6)};
  if(k==='steal'){const n=Math.min(S.sp||0,S.hm?3:2);
    if(!n){const d=hurt(.08);const l0=N('Langümkewünfe estira la mano hacia ti buscando tu newen... no encuentra nada y te arranca fuerzas.','Langümkewünfe reaches for your newen... finds none, and tears at your strength instead.');l0.fx=hitFx(d);return say([l0],next)}
    S.sp-=n;let h=0;if(!(e.lkSh>0)){h=Math.round(e.max*.03*n);e.hp=Math.min(e.max,e.hp+h)}
    const l=N(h?'Langümkewünfe estira la mano: tu newen se le va a ella, y con él recupera fuerzas.':'Langümkewünfe estira la mano: tu newen se le va a ella.',h?'Langümkewünfe reaches out: your newen flows to her, and with it she recovers her strength.':'Langümkewünfe reaches out: your newen flows to her.');
    l.fx=()=>{sfx('swirl');pop(60,44,'-'+n+' newen','#8cf08c');if(h){const p=epos(e);pop(p.x,p.y-10,'+'+h,'#80ff90')}};
    return say([l,L('','Weñeñmaeymew mi newen!','¡Te robó tu newen!','She stole your newen!')],next)}   /* Dec 10 (Brandon): weñen 'to steal' */
  if(k==='wutre'){const d=hurt(.09);S.chill=Math.max(S.chill||0,2);
    const a=L(nm,'Wütrengepe!','¡Que haga frío!','Let it be cold!');a.fx=()=>{freezeFx([]);B.frz.sp=spot()};
    const b=N('Tus propias palabras se vuelven contra ti: el frío te muerde y se te entumen las manos (fuerza −2).','Your own words turn against you: the cold bites and your hands go numb (strength −2).');b.fx=hitFx(d);return say([a,b],next)}
  if(k==='lupum'){const d=hurt(.12);
    const a=L(nm,'Lüpümngepe kom!','¡Que todo arda!','Let it all burn!');a.fx=()=>{burnFx([]);B.brn.sp=spot()};
    const b=N('Las llamas que tú llamabas ahora suben a tu alrededor.','The flames you used to call now rise around you.');b.fx=hitFx(d);return say([a,b],next)}
  if(k==='nag'){const wet=B.wx==='mawun',d=hurt(wet?.15:.11);
    const a=L(nm,'Nagpe llüfke!','¡Que baje el relámpago!','Let the lightning come down!');a.fx=()=>{boltFx([]);B.blt.sp=spot()};
    const b=N(wet?'Con la lluvia, el relámpago corre por el suelo y te encuentra.':'El relámpago te busca y te encuentra.',wet?'In the rain, the lightning runs along the ground and finds you.':'The lightning seeks you out and finds you.');b.fx=hitFx(d);return say([a,b],next)}
  const a=L(nm,'Tralkantupe!','¡Que truene!','Let it thunder!');a.fx=()=>{B.flash=12;B.shake=12;sfx('zap')};B.lkHeroStun=1;
  return say([a,N('El trueno te revienta en los oídos. Te quedas aturdida, aturdido: pierdes tu próximo turno.','The thunder bursts in your ears. You are stunned: you lose your next turn.')],next)}
(function(){const _bm=battleMenu;battleMenu=function(){
  if(lkBattle()&&B.lkHeroStun){B.lkHeroStun=0;return say([N('Todavía te zumban los oídos por el trueno. No alcanzas a hacer nada.','Your ears are still ringing from the thunder. You cannot do anything.')],enemyPhase)}
  if(lkBattle()&&!B.lkIntro){B.lkIntro=1;ET.lk4.name='Langümkewünfe';lkArt(1);
    return say([N('La torre respira. Abajo, We chillkatufe; en medio, Kiñeke kimün; arriba, Füta chillkatufe. Cada uno cae ante su propio nivel de mapudungun.','The tower breathes. Below, We chillkatufe; in the middle, Kiñeke kimün; on top, Füta chillkatufe. Each one falls to its own level of Mapudungun.'),
      N('Elige su nombre en el menú para responderle con lo que aprendiste: palabras y frases al de abajo, gramática al del medio, conversación al de arriba. Tus órdenes de siempre solo le hacen daño de verdad a We chillkatufe.','Choose its name in the menu to answer it with what you have learned: words and phrases for the one below, grammar for the one in the middle, conversation for the one on top. Your usual commands only really hurt We chillkatufe.')],_bm)}
  return _bm.apply(this,arguments)}})();

/* the island */
MAPROWS.lk_wapi=["~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~", "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~", "~~~~~~~~~~~~~~..........~~~~~~~~~~~~~~~~", "~~~~~~~~~~~~~~..........~~~~~~~~~~~~~~~~", "~~~~..............................~~~~~~", "~~~~..............................~~~~~~", "~~~~................................~~~~", "~~~~................................~~~~", "~~~~................................~~~~", "~~~~................................~~~~", "~~~~................................~~~~", "~~~~................................~~~~", "~~~~................................~~~~", "~~~~................................~~~~", "~~~~..................................~~", "~~~~..................................~~", "~~~~................................~~~~", "~~~~................................~~~~", "~~~~~~..............................~~~~", "~~~~~~..............................~~~~", "~~~~~~~~..........................~~~~~~", "~~~~~~~~..........................~~~~~~", "~~~~~~~~~~........~~~~~~~~........~~~~~~", "~~~~~~~~~~........~~~~~~~~........~~~~~~", "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~", "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~"];
MAPS.lk_wapi={region:'ngoyman',name:'Lan Kewün ñi wapi',g:{es:'La isla de la torre',en:'The island of the tower'},floor:'.',bg:'fjord',song:'ngoy',edges:{},
  rows:MAPROWS.lk_wapi,w:40,h:26,camY:-90,solid:new Set(["14,2", "15,2", "16,2", "17,2", "18,2", "19,2", "20,2", "21,2", "22,2", "23,2", "14,3", "15,3", "16,3", "17,3", "18,3", "19,3", "20,3", "21,3", "22,3", "23,3", "4,4", "5,4", "6,4", "7,4", "8,4", "9,4", "10,4", "11,4", "12,4", "13,4", "14,4", "15,4", "16,4", "17,4", "18,4", "19,4", "20,4", "21,4", "22,4", "23,4", "24,4", "25,4", "26,4", "27,4", "28,4", "29,4", "30,4", "31,4", "32,4", "33,4", "4,5", "5,5", "6,5", "7,5", "8,5", "9,5", "10,5", "11,5", "12,5", "13,5", "14,5", "15,5", "16,5", "17,5", "18,5", "19,5", "20,5", "21,5", "22,5", "23,5", "24,5", "25,5", "26,5", "27,5", "28,5", "29,5", "30,5", "31,5", "32,5", "33,5", "4,6", "5,6", "6,6", "7,6", "8,6", "9,6", "10,6", "11,6", "12,6", "13,6", "14,6", "15,6", "16,6", "17,6", "18,6", "19,6", "20,6", "21,6", "22,6", "23,6", "24,6", "25,6", "26,6", "27,6", "28,6", "29,6", "30,6", "31,6", "32,6", "33,6", "34,6", "35,6", "4,7", "5,7", "6,7", "7,7", "8,7", "9,7", "10,7", "11,7", "12,7", "13,7", "14,7", "15,7", "16,7", "17,7", "18,7", "19,7", "20,7", "21,7", "22,7", "23,7", "24,7", "25,7", "26,7", "27,7", "28,7", "29,7", "30,7", "31,7", "32,7", "33,7", "34,7", "35,7", "4,8", "5,8", "6,8", "7,8", "8,8", "9,8", "10,8", "11,8", "12,8", "13,8", "14,8", "15,8", "16,8", "17,8", "18,8", "19,8", "20,8", "21,8", "22,8", "23,8", "24,8", "25,8", "26,8", "27,8", "28,8", "29,8", "30,8", "31,8", "32,8", "33,8", "34,8", "35,8", "4,9", "5,9", "6,9", "7,9", "8,9", "9,9", "10,9", "11,9", "12,9", "13,9", "14,9", "15,9", "16,9", "17,9", "18,9", "19,9", "20,9", "21,9", "22,9", "23,9", "24,9", "25,9", "26,9", "27,9", "28,9", "29,9", "30,9", "31,9", "32,9", "33,9", "34,9", "35,9", "4,10", "5,10", "6,10", "7,10", "8,10", "9,10", "10,10", "11,10", "12,10", "13,10", "14,10", "15,10", "16,10", "17,10", "18,10", "19,10", "20,10", "21,10", "22,10", "23,10", "24,10", "25,10", "26,10", "27,10", "28,10", "29,10", "30,10", "31,10", "32,10", "33,10", "34,10", "35,10", "4,11", "5,11", "6,11", "7,11", "8,11", "9,11", "10,11", "11,11", "12,11", "13,11", "14,11", "15,11", "16,11", "17,11", "18,11", "20,11", "21,11", "22,11", "23,11", "24,11", "25,11", "26,11", "27,11", "28,11", "29,11", "30,11", "31,11", "32,11", "33,11", "34,11", "35,11", "4,12", "5,12", "6,12", "7,12", "34,12", "35,12", "4,13", "5,13", "6,13", "7,13", "34,13", "35,13", "4,14", "5,14", "6,14", "7,14", "34,14", "35,14", "36,14", "37,14", "4,15", "5,15", "6,15", "7,15", "34,15", "35,15", "36,15", "37,15", "4,16", "5,16", "6,16", "7,16", "8,16", "9,16", "10,16", "11,16", "24,16", "25,16", "26,16", "27,16", "32,16", "33,16", "34,16", "35,16", "4,17", "5,17", "6,17", "7,17", "8,17", "9,17", "10,17", "11,17", "24,17", "25,17", "26,17", "27,17", "32,17", "33,17", "34,17", "35,17", "6,18", "7,18", "8,18", "9,18", "10,18", "11,18", "16,18", "17,18", "24,18", "25,18", "26,18", "27,18", "28,18", "29,18", "30,18", "31,18", "32,18", "33,18", "34,18", "35,18", "6,19", "7,19", "8,19", "9,19", "10,19", "11,19", "16,19", "17,19", "24,19", "25,19", "26,19", "27,19", "28,19", "29,19", "30,19", "31,19", "32,19", "33,19", "34,19", "35,19", "8,20", "9,20", "10,20", "11,20", "12,20", "13,20", "14,20", "15,20", "16,20", "17,20", "26,20", "27,20", "28,20", "29,20", "30,20", "31,20", "32,20", "33,20", "8,21", "9,21", "10,21", "11,21", "12,21", "13,21", "14,21", "15,21", "16,21", "17,21", "26,21", "27,21", "28,21", "29,21", "30,21", "31,21", "32,21", "33,21", "10,22", "11,22", "12,22", "13,22", "14,22", "15,22", "16,22", "17,22", "26,22", "27,22", "28,22", "29,22", "30,22", "31,22", "32,22", "33,22", "10,23", "11,23", "12,23", "13,23", "14,23", "15,23", "16,23", "17,23", "26,23", "27,23", "28,23", "29,23", "30,23", "31,23", "32,23", "33,23"]),deco:(c,cx,cy)=>{if(LK_MAPIMG.complete&&LK_MAPIMG.naturalWidth)c.drawImage(LK_MAPIMG,-cx,VY-cy)},
  ents:[{id:'lkboss',kind:'enemy',x:19,y:11,party:['lk1','lk2','lk3'],fixed:1,boss:1,flag:'lk_won',song:'lanKewun',bg:'lkspire',fog:0,
      pre:[N('La torre sube hasta perderse en las nubes. Está hecha de raíces, de gente gris enredada y de hilos que se deshacen. Nadie la construyó desde afuera.','The tower climbs until it is lost in the clouds. It is made of roots, of grey tangled people and of unravelling threads. Nobody built it from outside.'),
        L('','Wefi Lan Kewün!','¡Apareció Lan Kewün!','Lan Kewün appeared!')],
      post:()=>lkAfter()},
    {id:'lkback',kind:'npc',look:'kona',x:24,y:20,dir:'left',fixed:1,talk:()=>lkBoat(true),bub:['Wampo']}]};
/* the boat from Ngoyman mapu, once the tower has risen */
MAPS.ngoyman.ents.push({id:'lkboat',kind:'npc',look:'kona',x:3,y:9,dir:'right',fixed:1,req:'lk_risen',talk:()=>lkBoat(false),bub:['Wampo','Lan Kewün...']});
function lkBoat(back){const en=S.gloss==='en';
  /* Dec 9 (Brandon): the boat's prompts in Mapudungun, with the gloss below (⚠ my Mapudungun, for review) */
  if(back)return choose({m:'Wiñotuaimi?',es:'¿Vuelves a la costa de Ngoyman mapu?',en:'Go back to the coast of Ngoyman mapu?'},
    [{m:'Wiñotuan',g:en?'I will go back':'Volveré',v:1},{m:'Mülekayan faw',g:en?'I will stay here':'Me quedaré aquí',v:0}],v=>{if(v){sfx('door');loadMap('ngoyman',4,9)}},true);
  const n=lkLofsDone();
  if(S.flags.lk_won)return say([L('Wampofe','Ñami Lan Kewün. Kura müten müley faw.','Desapareció Lan Kewün. Aquí solo quedan piedras.','Lan Kewün is gone. Only stones remain here.')],()=>lkGo());
  if(n<5)return say([N('Un wampo amarrado a la orilla. Desde aquí se ve la torre, al otro lado del agua.','A wampo moored at the shore. From here you can see the tower, across the water.'),
    L('Wampofe','Petu no. Müley mi kelluntukuael kom lof mew ('+n+'/5).','Todavía no. Tienes que ayudar en todos los lof ('+n+'/5).','Not yet. You have to help in every lof ('+n+'/5).')]);
  lkGo();
  function lkGo(){choose({m:'Amupelayaimi kewün wapi mew?',es:'¿Cruzas a la isla de la torre?',en:'Cross to the island of the tower?'},
    [{m:'Amuan',g:en?'I will go':'Iré',v:1},{m:'Fewla no',g:en?'Not now':'Ahora no',v:0}],v=>{if(v){sfx('door');loadMap('lk_wapi',21,20)}},true)}}
function lkAfter(){S.flags.lk_won=1;persist();
  say([N('Langümkewünfe se deshace en polvo y en notas que se apagan.','Langümkewünfe comes apart into dust and fading notes.'),N('La torre se dobla sobre sí misma. Las raíces se aflojan, la gente gris levanta la cara, y los hilos dejan de deshacerse.','The tower folds in on itself. The roots loosen, the grey people lift their faces, and the threads stop unravelling.'),
    N('Donde estaba Lan Kewün queda una isla tranquila. Lo que aprendiste, desde las primeras palabras hasta la conversación, se queda contigo.','Where Lan Kewün stood, a quiet island remains. What you have learned, from the first words to conversation, stays with you.'),
    N('Desde ahora, Lan Kewün también espera en el Weichawe.','From now on, Lan Kewün also waits in the Weichawe.')],()=>{if(typeof startTrueEnd==='function'&&!S.flags.lk_true)startTrueEnd()})}   /* Dec 10: the first win opens the true ending */

/* the tower rises: the next time you reach a lof after the ending */
(function(){const _um=updateMap;updateMap=function(){_um.apply(this,arguments);
  if(!S||!S.flags||mode!=='map'||active||S.flags.lk_risen||!S.flags.won||!(LK_LIVE||S.flags.lk_on))return;
  if(!LOFIDS.includes(CUR))return;
  /* Dec 10 (Brandon): the tower only rises once every boss in the game has fallen: the 6 of the main story, the 8 secret
     wekufü and the 5 of the secret areas (Santiago and Münche lafken), 19 in all (the Weichawe list, arena.js ARENA) */
  const AB=typeof ARENA!=='undefined'?ARENA.filter(a=>!/^lk/.test(a.t)):[],nb=AB.filter(a=>S.flags[a.f]).length,tb=AB.length||19;
  if(nb<tb){if((S.flags.lk_hint|0)<nb&&!(S.flags.lk_hint>0)){S.flags.lk_hint=nb;persist();
      say([N('Por un momento el mar se queda quieto, como si algo bajo el agua contuviera la respiración... y luego nada.','For a moment the sea goes still, as if something under the water were holding its breath... and then nothing.'),
        N('Dicen los mayores que hay algo dormido que solo despierta cuando han caído todos los wekufü de Wallmapu, también los secretos y los de los lugares escondidos.','The elders say something sleeps that only wakes when every wekufü of Wallmapu has fallen, the secret ones and those of the hidden places too.'),N('Wekufü: '+nb+' / '+tb,'Wekufü: '+nb+' / '+tb)])}
    return}
  lkRise()}})();
function lkRise(){S.flags.lk_risen=1;persist();sfx('enc');setTimeout(()=>sfx('swirl'),400);
  say([N('La tierra tiembla bajo el lof. Lejos, sobre el mar, entre Ngoyman mapu y la costa, algo enorme se levanta entre la niebla.','The ground shakes under the lof. Far away over the sea, between Ngoyman mapu and the coast, something enormous rises through the fog.'),
    L('Kuku','Fey ta Lan Kewün.','Esa es Lan Kewün.','That is Lan Kewün.'),
    N('«Tiene tres pisos, como el camino de quien aprende la lengua: abajo, We chillkatufe; en medio, Kiñeke kimün; arriba, Füta chillkatufe. Cada uno cae ante su propio nivel de mapudungun.»','"It has three tiers, like the road of anyone learning the language: below, We chillkatufe; in the middle, Kiñeke kimün; on top, Füta chillkatufe. Each one falls to its own level of Mapudungun."'),
    N('«Tus órdenes de siempre no alcanzan allá arriba: vas a necesitar todo lo que aprendiste. Recorre los cinco lof: en cada uno hay gente que te necesita, y gente que te hará practicar. Cuando los cinco hayan hecho su parte, un bote te espera en Ngoyman mapu.»','"Your usual commands will not reach up there: you will need everything you have learned. Go through all five lof: in each there are people who need you, and people who will make you practise. When all five have done their part, a boat waits for you in Ngoyman mapu."')],()=>{if(typeof qboxSync==='function')qboxSync()})}


/* Dec 10 (Brandon): make it obvious who to talk to. lkTargets() lists, for every lof part still open, the people the player
   needs next (a bobbing gold marker over them on the map, render.js) and lkStepText() says it in words for the Küdaw list.
   When all five are done, the marker moves to the wampofe on the west shore of Ngoyman mapu. */
function lkSteps(){const F=S.flags,T=[];if(!F.lk_risen||F.lk_won)return T;
  const add=(m,ids,es,en)=>T.push({m,ids,es,en});
  if(!F.lkq_laf){if(!F.lkl_n)add('lof',['lknawel'],'Lafkenche: habla con Nawel, el pescador de la caleta.','Lafkenche: talk to Nawel, the fisherman at the cove.');
    else if(!F.lkl_a)add('lof',['lkayelen'],'Lafkenche: habla con Ayelen, la que remienda la red.','Lafkenche: talk to Ayelen, who is mending the net.');
    else if(!F.lkl_r)add('lof',['lknawel'],'Lafkenche: vuelve con Nawel y cuéntale lo que dijo Ayelen.','Lafkenche: go back to Nawel and tell him what Ayelen said.');
    else add('lof',['lknawel'],'Lafkenche: Nawel quiere ver lo que sabes antes de que vayas a la torre; habla con él.','Lafkenche: Nawel wants to see what you know before you go to the tower; talk to him.')}
  if(!F.lkq_nag){if(!F.lkn_ask)add('n_lof',['lkpapay'],'Nagche: habla con la papay del trigo.','Nagche: talk to the papay with the wheat.');
    else if(lkHN()<3)add('n_lof',[1,2,3].filter(k=>!F['lkh'+k]).map(k=>'lkh'+k),'Nagche: pide ayuda a los jóvenes que trabajan cerca ('+lkHN()+'/3).','Nagche: ask the young people working nearby for help ('+lkHN()+'/3).');
    else add('n_lof',['lkpapay'],'Nagche: vuelve con la papay.','Nagche: go back to the papay.')}
  if(!F.lkq_pew){if(!F.lkp_ask)add('p_lof',['lkkona'],'Pewenche: habla con el kona del lof.','Pewenche: talk to the kona of the lof.');
    else if(!F.lkp_seen)add('p_lof',['lkkuku'],'Pewenche: visita a la kuku que vive arriba, apartada.','Pewenche: visit the kuku who lives up above, apart from the others.');
    else add('p_lof',['lkkona'],'Pewenche: vuelve con el kona.','Pewenche: go back to the kona.')}
  if(!F.lkq_wil)add('w_lof',['lkweche'],'Williche: habla con la joven que escucha a los mayores.','Williche: talk to the young woman listening to the elders.');
  if(!F.lkq_puel){if(!F.lke_ask)add('e_lof',['lkulfe'],'Puelmapu: habla con la ülkantufe, la que canta sola.','Puelmapu: talk to the ülkantufe, who sings alone.');
    else if(lkSN()<3)add('e_lof',[1,2,3].filter(k=>!F['lks'+k]).map(k=>'lks'+k),'Puelmapu: busca a los tres que todavía saben los cantos ('+lkSN()+'/3).','Puelmapu: find the three who still know the songs ('+lkSN()+'/3).');
    else add('e_lof',['lkulfe'],'Puelmapu: vuelve con la ülkantufe.','Puelmapu: go back to the ülkantufe.')}
  if(!T.length)add('ngoyman',['lkboat'],'El wampofe te espera con su bote en la orilla oeste (izquierda) de Ngoyman mapu.','The wampofe is waiting with his boat on the west (left) shore of Ngoyman mapu.');
  return T}
function lkMarked(map,id){for(const t of lkSteps())if(t.m===map&&t.ids.includes(id))return true;return false}

/* Küdaw */
(function(){const _ql=questLines;questLines=function(){const ls=_ql.apply(this,arguments);const F=S.flags;
  if(F.lk_risen&&!F.lk_won){const n=lkLofsDone(),NM={lafkenche:'Lafkenche',nagche:'Nagche',pewenche:'Pewenche',williche:'Williche',puelmapu:'Puelmapu'},left=LK_LOFS.filter(([f])=>!F[f]).map(([,r])=>NM[r]).join(', '),
      st=lkSteps(),es=n<5?'Una torre se alzó en la isla entre Ngoyman mapu y la costa. Cada lof tiene su parte en derribarla ('+n+'/5). '+st.map(t=>t.es).join(' '):'Los cinco lof hicieron su parte. '+st.map(t=>t.es).join(' '),
      en=n<5?'A tower rose on the island between Ngoyman mapu and the coast. Each lof has its part in bringing it down ('+n+'/5). '+st.map(t=>t.en).join(' '):'All five lof have done their part. '+st.map(t=>t.en).join(' ');
    QL.unshift({t:'Lan Kewün',done:false,es,en});ls.unshift(L('','▶ Lan Kewün',es,en))}
  return ls}})();

/* the Weichawe: fight it again once beaten */
ARENA.push({g:1,t:'lk1',party:['lk1','lk2','lk3'],nm:'Lan Kewün',f:'lk_won',bg:'lkspire',fog:0,o:{song:'lanKewun'}});
(function(){const _an=arenaName;arenaName=function(a){return a&&a.nm?a.nm:_an.apply(this,arguments)}})();

/* ============================================================
   THE FIVE LOF (Dec 9, Brandon chose option 1; reworked the same day when the tiers became levels of learning): three lof
   make you practise one level each (Lafkenche beginner, Nagche intermediate, Williche advanced), two give help for the fight.
   Each part sets lkq_<region>; the boat crosses when all five are done. Everything appears only once the tower has risen.
   All new Mapudungun here is mine (⚠ in docs/review.md) except the three phrases, which are Brandon's.
   ============================================================ */
/* a practice drill of level k (3 questions); pass sets the lof's flag and plays the closing lines, a miss lets you try again later */
function lkDrill(k,flag,post){lkAsk(lkPick(k,3,new Set()),'Lan Kewün (práctica)',ok=>{
  if(!ok)return say([N('«Todavía no. Repasa y vuelve a hablarme cuando quieras.»','"Not yet. Review, and come back to talk to me whenever you like."')]);
  lkSet(flag);sfx('lvl');say(post.concat(lkPartDone()))})}
const lkSet=f=>{S.flags[f]=1;persist();if(typeof qboxSync==='function')qboxSync()};
function lkPartDone(f){const n=lkLofsDone();return [N('Tu parte en este lof está hecha. ('+n+'/5)','Your part in this lof is done. ('+n+'/5)')].concat(n<5?[]:[
  N('¡Los cinco lof hicieron su parte! El wampofe te espera con su bote en Ngoyman mapu, en la orilla oeste (a la izquierda). Desde allí se cruza a la torre.','All five lof have done their part! The wampofe is waiting with his boat in Ngoyman mapu, on the west shore (to the left). From there you cross to the tower.')])}

/* Lafkenche: envy between two fishers, then a beginner drill */
MAPS.lof.ents.push({id:'lknawel',kind:'npc',look:'fisher',x:27,y:7,dir:'left',fixed:1,req:'lk_risen',talk:()=>lkNawel(),bub:['...']},
  {id:'lkayelen',kind:'npc',look:'fisherw',fem:1,x:13,y:7,dir:'right',fixed:1,req:'lk_risen',talk:()=>lkAyelen(),bub:['Challwa...']});
function lkNawel(){const F=S.flags;
  if(F.lkq_laf)return say([L('Nawel','Ayelen iñchiw challwakeyu.','Ayelen y yo pescamos juntos.','Ayelen and I fish together.')]);
  const drill=()=>say([N('«Antes de que vayas a la torre, muéstrame lo que sabes. We chillkatufe, el de abajo, cae con las primeras palabras: raíces y frases de todos los días.»','"Before you go to the tower, show me what you know. We chillkatufe, the one at the bottom, falls to first words: roots and everyday phrases."')],
    ()=>lkDrill(1,'lkq_laf',[L('Ayelen','Yafülchean!','¡Les daré fuerzas a los demás!','I will give the others strength!'),
      N('Con eso, We chillkatufe no te va a durar mucho.','With that, We chillkatufe will not last long against you.')]));
  if(F.lkl_r)return drill();
  if(F.lkl_a){lkSet('lkl_r');
    return say([N('Le cuentas a Nawel lo que dijo Ayelen. Se queda callado mucho rato, mirando el mar.','You tell Nawel what Ayelen said. He stays quiet for a long time, looking at the sea.'),
      L('Nawel','Feley. Ayelen iñchiw challwayayu.','Está bien. Ayelen y yo pescaremos juntos.','All right. Ayelen and I will fish together.'),
      N('Esa tarde, los dos sacan los botes juntos. Ayelen vuelve a la orilla y te llama.','That evening the two of them take the boats out together. Ayelen comes back to the shore and calls you over.')],drill)}
  lkSet('lkl_n');
  say([L('Nawel','Mari mari. Ayelen ñi challwa doy fütrangey.','Hola. Los pescados de Ayelen son más grandes.','Hello. Ayelen\'s fish are bigger.'),
    N('«Desde que ella pesca más que yo, no le hablo. Y ella tampoco me habla. Antes en esta caleta todos conversábamos en mapudungun; ahora cada uno pesca callado.»','"Since she catches more than I do, I don\'t speak to her. And she doesn\'t speak to me either. This cove used to talk in Mapudungun all day; now everyone fishes in silence."')])}
function lkAyelen(){const F=S.flags;
  if(F.lkl_r&&!F.lkq_laf)return lkNawel();
  if(F.lkq_laf)return say([L('Ayelen','Yafülchean!','¡Les daré fuerzas a los demás!','I will give the others strength!')]);
  if(F.lkl_a)return say([N('«Dile a Nawel lo que te conté. Que no tenga vergüenza.»','"Tell Nawel what I told you. He has nothing to be ashamed of."')]);
  if(!F.lkl_n)return say([L('Ayelen','Mari mari.','Hola.','Hello.'),N('Ayelen remienda una red sola. Mira de reojo hacia donde trabaja Nawel.','Ayelen mends a net alone. She glances toward where Nawel works.')]);
  lkSet('lkl_a');
  say([L('Ayelen','Nawel iñchiw challwakeyu.','Nawel y yo pescábamos juntos.','Nawel and I used to fish together.'),
    N('«No quiero ganarle a nadie. Sé dónde están los peces grandes porque mi chaw me lo enseñó. Si Nawel quiere, le muestro. Díselo tú: a mí no me escucha.»','"I don\'t want to beat anyone. I know where the big fish are because my chaw taught me. If Nawel wants, I will show him. Tell him for me: he won\'t listen to me."')])}

/* Nagche: an elder harvesting alone, then an intermediate drill */
MAPS.n_lof.ents.push({id:'lkpapay',kind:'npc',look:'elder',fem:1,x:26,y:6,dir:'left',fixed:1,req:'lk_risen',talk:()=>lkPapay(),bub:['Kachilla...']},
  {id:'lkh1',kind:'npc',look:'walker',x:12,y:3,dir:'down',fixed:1,req:'lk_risen',talk:()=>lkHelper(1),bub:['...']},
  {id:'lkh2',kind:'npc',look:'childf',fem:1,x:12,y:7,dir:'right',fixed:1,req:'lk_risen',talk:()=>lkHelper(2),bub:['...']},
  {id:'lkh3',kind:'npc',look:'walker',x:30,y:7,dir:'left',fixed:1,req:'lk_risen',talk:()=>lkHelper(3),bub:['...']});
const lkHN=()=>[1,2,3].filter(k=>S.flags['lkh'+k]).length;
function lkPapay(){const F=S.flags;
  if(F.lkq_nag)return say([L('Papay','Kom kelluwiñ.','Todos nos ayudamos.','We all helped each other.')]);
  if(!F.lkn_ask){lkSet('lkn_ask');
    return say([L('Papay','Kisu küdawün.','He trabajado sola.','I have worked alone.'),
      N('«La kachilla ya está lista, pero mis hijos se fueron a la ciudad y los vecinos dicen que están ocupados. Si no la corto pronto, se pierde. Antes la cosecha era de todos: nos ayudábamos un día en cada casa.»','"The kachilla is ready, but my children went to the city and the neighbours say they are busy. If I don\'t cut it soon, it will be lost. The harvest used to belong to everyone: we helped one day at each house."'),
      N('Tres jóvenes del lof andan cerca. Quizás si les hablas...','Three young people of the lof are nearby. Maybe if you speak to them...')])}
  if(lkHN()<3)return say([N('«¿Vendrá alguien? ('+lkHN()+'/3)»','"Will anyone come? ('+lkHN()+'/3)"')]);
  const drill=()=>say([N('«Mientras comemos, te pregunto. Kiñeke kimün, el del medio, sabe algo, pero se enreda en las terminaciones, en -la-, en ñi y tami. A ver si tú no.»','"While we eat, I will ask you. Kiñeke kimün, the one in the middle, knows a little, but gets tangled in the endings, in -la-, in ñi and tami. Let us see if you do not."')],
    ()=>lkDrill(2,'lkq_nag',[L('Papay','Kelluafiñ kom!','¡Los ayudaré a todos!','I will help them all!'),
      N('«Así se dice al llegar a ayudar. Y así, bien dicho, se le gana a Kiñeke kimün.»','"That is what people say when they come to help. And said like that, correctly, is how you beat Kiñeke kimün."')]));
  if(F.lkn_done)return drill();
  lkSet('lkn_done');
  say([N('Llegan los tres jóvenes con sus hoces. En una tarde, la kachilla está cortada y atada, y la papay cocina para todos.','The three young people arrive with their sickles. In one afternoon the kachilla is cut and tied, and the papay cooks for everyone.'),
    L('Papay','Chaltu may. Kom kelluwiñ.','Gracias. Todos nos ayudamos.','Thank you. We all helped each other.')],drill)}
function lkHelper(k){const F=S.flags,en=S.gloss==='en';
  if(F['lkh'+k])return say([L('Weche','Kelluafiyu.','La ayudaremos.','We will help her.')]);
  if(!F.lkn_ask)return say([L('Weche','Küdawkülen.','Estoy ocupado.','I am busy.')]);
  say([L('Weche','Küdawkülen.','Estoy ocupado.','I am busy.')],()=>choose({es:'¿Qué le dices?',en:'What do you tell them?'},
    [{m:'Papay kelluafiyu?',g:en?'Shall we help the papay?':'¿Ayudamos a la papay?',v:1},{m:'Feley',g:en?'All right':'Está bien',v:0}],v=>{
      if(!v)return;lkSet('lkh'+k);say([L('Weche','May, kelluafiyu.','Sí, la ayudaremos.','Yes, we will help her.'),N('('+lkHN()+'/3)','('+lkHN()+'/3)')])},true))}

/* Williche: a young woman ashamed to speak, then an advanced (conversation) drill */
MAPS.w_lof.ents.push({id:'lkweche',kind:'npc',look:'childf',fem:1,x:21,y:6,dir:'down',fixed:1,req:'lk_risen',talk:()=>lkWeche(),bub:['...']});
const LKW_Q=[{q:{es:'¿Qué le dices primero?',en:'What do you tell her first?'},o:[{m:'Kümey tami dungun',es:'Tu manera de hablar es buena',en:'The way you speak is good'},{m:'Wingkadungunge',es:'Habla castellano',en:'Speak Spanish'}]},
  {q:{es:'Ella duda. ¿Y ahora?',en:'She hesitates. And now?'},o:[{m:'Kimimi',es:'Tú sabes',en:'You know it'},{m:'Kimlaimi',es:'No sabes',en:'You do not know it'}]},
  {q:{es:'Te mira. ¿Qué le pides?',en:'She looks at you. What do you ask of her?'},o:[{m:'Dungunge!',es:'¡Habla!',en:'Speak!'},{m:'Petu no',es:'Todavía no',en:'Not yet'}]}];
function lkWDrill(){say([N('«Ahora tú», te dice. «Füta chillkatufe, el de arriba, solo cae conversando: hay que entender lo que te dicen y contestar bien. Conversa conmigo.»','"Now you," she tells you. "Füta chillkatufe, the one on top, only falls to conversation: you have to understand what they say and answer well. Talk with me."')],
  ()=>lkDrill(3,'lkq_wil',[N('«Kümey! Así se le habla a Füta chillkatufe.»','"Kümey! That is how you speak to Füta chillkatufe."')]))}
function lkWeche(){const F=S.flags,en=S.gloss==='en';
  if(F.lkw_spoke&&!F.lkq_wil)return lkWDrill();
  if(F.lkq_wil)return say([L('Weche domo','Maneluwan. Mapudunguan.','Tendré confianza en mí. Hablaré mapudungun.','I will trust myself. I will speak Mapudungun.')]);
  const intro=F.lkw_seen?[]:[N('Una joven escucha a los mayores conversar en mapudungun. Entiende todo, pero cuando le preguntan algo, contesta en castellano.','A young woman listens to the elders talking in Mapudungun. She understands everything, but when they ask her something she answers in Spanish.'),
    N('«Mi chuchu me habló siempre en mapudungun. Lo entiendo todo. Pero cuando hablo me equivoco, y se ríen. Mejor no hablo.»','"My chuchu always spoke to me in Mapudungun. I understand all of it. But when I speak I make mistakes, and people laugh. Better not to speak."')];
  lkSet('lkw_seen');
  let k=0;const ask=()=>{const Q=LKW_Q[k],o=Q.o.map((x,i)=>({m:x.m,g:en?x.en:x.es,v:i===0?1:2})).sort(()=>Math.random()-.5);
    choose(Q.q,o,v=>{if(v!==1)return say([N('Ella baja la vista. Eso no la ayuda. Inténtalo de nuevo cuando quieras.','She looks down. That does not help her. Try again whenever you like.')]);
      if(++k<LKW_Q.length)return ask();
      lkSet('lkw_spoke');
      say([N('La joven respira hondo. Le tiembla la voz, pero habla:','The young woman takes a deep breath. Her voice shakes, but she speaks:'),
        L('Weche domo','Maneluwan. Mapudunguan.','Tendré confianza en mí. Hablaré mapudungun.','I will trust myself. I will speak Mapudungun.'),
        N('Los mayores se dan vuelta y le contestan en mapudungun, sin reírse. Ella sonríe.','The elders turn and answer her in Mapudungun, without laughing. She smiles.')],lkWDrill)},true)};
  say(intro.length?intro:[N('«¿Otra vez? Bueno...»','"Again? All right..."')],ask)}

/* Pewenche: a kuku forgotten up the mountain -> the tower hits you a quarter softer */
MAPS.p_lof.ents.push({id:'lkkona',kind:'npc',look:'kona',x:13,y:5,dir:'down',fixed:1,req:'lk_risen',talk:()=>lkKona(),bub:['...']},
  {id:'lkkuku',kind:'npc',look:'kuku',fem:1,x:31,y:2,dir:'down',fixed:1,req:'lk_risen',talk:()=>lkKukuP(),bub:['...']});
function lkKona(){const F=S.flags;
  if(F.lkq_pew)return say([N('«Ese poncho aguanta cualquier golpe. Lo tejimos entre todos.»','"That poncho takes any blow. We wove it together."')]);
  if(F.lkp_seen){lkSet('lkq_pew');lkSet('lkdef');sfx('lvl');
    return say([N('Le cuentas al kona que la kuku está bien y que pregunta por todos.','You tell the kona that the kuku is well and asks after everyone.'),
      L('Kona','Chaltu may.','Gracias.','Thank you.'),
      N('El kona te pasa un poncho grueso, tejido en el lof: «Para la torre. Allá arriba no te va a alcanzar el frío de nadie.» Los golpes de Lan Kewün te harán menos daño.','The kona hands you a thick poncho woven in the lof: "For the tower. Up there nobody\'s cold will reach you." Lan Kewün\'s blows will hurt you less.')].concat(lkPartDone()))}
  lkSet('lkp_ask');
  say([L('Kona','Kiñe kuku kisu müley, wenu.','Una kuku vive sola, allá arriba.','A kuku lives alone, up there.'),
    N('«Desde que cayó la nieve, nadie sube a verla. Todos dicen que otro irá. Anda tú: está en la última ruka, arriba a la derecha.»','"Since the snow fell, nobody goes up to see her. Everyone says someone else will go. You go: she is in the last ruka, up on the right."')])}
function lkKukuP(){const F=S.flags;
  if(!F.lkp_ask)return say([L('Kuku','Mari mari.','Hola.','Hello.')]);
  if(F.lkp_seen)return say([L('Kuku','Ngoymalaenew.','No me olvidaron.','I was not forgotten.')]);
  lkSet('lkp_seen');
  say([L('Kuku','Mari mari, '+addr(1)+'!','¡Hola!','Hello!'),
    N('La kuku te hace pasar y te sirve mate. Hace días que no habla con nadie; te cuenta cómo era el lof cuando ella era niña, todo en mapudungun.','The kuku invites you in and serves you mate. She has not spoken to anyone in days; she tells you what the lof was like when she was a girl, all in Mapudungun.'),
    L('Kuku','Ngoymalaenew. Chaltu may.','No me olvidaron. Gracias.','I was not forgotten. Thank you.'),
    N('Vuelve a contarle al kona.','Go back and tell the kona.')])}

/* Puelmapu: singing together again -> Ülkantun, once per fight, heals you */
MAPS.e_lof.ents.push({id:'lkulfe',kind:'npc',look:'elder2',fem:1,x:8,y:7,dir:'right',fixed:1,req:'lk_risen',talk:()=>lkUlfe(),bub:['Ül...']},
  {id:'lks1',kind:'npc',look:'walker',x:13,y:8,dir:'down',fixed:1,req:'lk_risen',talk:()=>lkSinger(1),bub:['...']},
  {id:'lks2',kind:'npc',look:'childf',fem:1,x:25,y:8,dir:'down',fixed:1,req:'lk_risen',talk:()=>lkSinger(2),bub:['...']},
  {id:'lks3',kind:'npc',look:'gatherer',fem:1,x:29,y:9,dir:'left',fixed:1,req:'lk_risen',talk:()=>lkSinger(3),bub:['...']});
const lkSN=()=>[1,2,3].filter(k=>S.flags['lks'+k]).length;
function lkUlfe(){const F=S.flags;
  if(F.lkq_puel)return say([L('Ülkantufe','Kiñewün ülkantuiñ.','Cantamos juntos.','We sang together.')]);
  if(!F.lke_ask){lkSet('lke_ask');
    return say([L('Ülkantufe','Kisu ülkantun.','Canto sola.','I sing alone.'),
      N('«En este lof se cantaba entre todos. Ahora cada uno escucha la radio en su casa. Tres de los nuestros todavía saben los cantos, aunque digan que no. Tráemelos.»','"In this lof everyone used to sing together. Now each one listens to the radio at home. Three of ours still know the songs, even if they say they don\'t. Bring them to me."')])}
  if(lkSN()<3)return say([N('«¿Vienen? ('+lkSN()+'/3)»','"Are they coming? ('+lkSN()+'/3)"')]);
  lkSet('lkq_puel');lkSet('lksong');sfx('lvl');
  say([N('Los cuatro se sientan en ronda. La ülkantufe empieza; los otros la siguen, primero bajito, después con todo el pecho. Te enseñan el canto.','The four sit in a circle. The ülkantufe begins; the others follow, softly at first, then with their whole chest. They teach you the song.'),
    L('Ülkantufe','Kiñewün ülkantuiñ.','Cantamos juntos.','We sang together.'),
    N('Frente a Lan Kewün podrás cantarlo una vez por pelea («Ülkantun»): te devuelve las fuerzas.','Before Lan Kewün you can sing it once per fight ("Ülkantun"): it gives you your strength back.')].concat(lkPartDone()))}
function lkSinger(k){const F=S.flags,en=S.gloss==='en';
  if(F['lks'+k])return say([L('Ülkantufe','Kiñewün ülkantuaiñ!','¡Cantaremos juntos!','We will sing together!')]);
  if(!F.lke_ask)return say([L('Che','Ül kimlan.','No sé cantos.','I don\'t know any songs.')]);
  say([L('Che','Ül kimlan.','No sé cantos.','I don\'t know any songs.')],()=>choose({es:'¿Qué le dices?',en:'What do you tell them?'},
    [{m:'Kiñewün ülkantuaiñ',g:en?'We will sing together':'Cantaremos juntos',v:1},{m:'Feley',g:en?'All right':'Está bien',v:0}],v=>{
      if(!v)return;lkSet('lks'+k);say([L('Che','May! Kimün ta ül.','¡Sí! Sí sé los cantos.','Yes! I do know the songs.'),N('('+lkSN()+'/3)','('+lkSN()+'/3)')])},true))}

/* Dec 10 (Brandon): in weichafe mode, against her last forms, the player can raise a word shield: answer two questions in a row
   (one intermediate, one advanced) and it blocks her next two spells (stolen newen and thrown weather alike), even the ones she
   casts this same turn. A miss raises nothing. Holds two charges at most; her ordinary blows still land.
   ⚠ the option has no Mapudungun name yet (Brandon to give one). */
(function(){const _lo=lkOpts;lkOpts=function(){const r=_lo();if(!lkBattle()||!lkPhase4()||B.lkFin||!B.en.some(e=>e.t==='lk4'&&!e.dead))return r;const en=S.gloss==='en',n=B.lkShield||0;
  return r.concat([{m:en?'Word shield':'Escudo de palabras',g:(S.hm?(en?'two answers in a row: blocks her next two spells':'dos respuestas seguidas: detiene sus dos próximos hechizos'):(en?'one answer: blocks her next two spells':'una respuesta: detiene sus dos próximos hechizos'))+(n?(en?' (charges: ':' (cargas: ')+n+'/2)':''),v:'lkv:8',dis:n>=2}])}})();
(function(){const _lv=lkVirtue;lkVirtue=function(k){if(k!==8)return _lv(k);B.lanBoon=0;B.lkSeen=B.lkSeen||new Set();
  const qs=(S.hm?[2,3]:[2]).map(l=>lkPick(l,1,B.lkSeen)[0]).filter(Boolean);
  lkAsk(qs,'Lan Kewün (escudo)',ok=>{let ls;
    if(ok){B.lkShield=2;sfx('lvl');B.lkShHit=24;ls=[N('Tus palabras se tejen a tu alrededor como un escudo. Detendrá sus dos próximos hechizos.','Your words weave around you like a shield. It will stop her next two spells.')]}
    else ls=[N('Las palabras se te deshacen antes de cerrarse. No hay escudo.','The words come apart before they close. There is no shield.')];
    say(ls,()=>enemyPhase())})}})();
/* the shield around the hero: a woven ring of light, brighter for each charge, flaring when it stops a spell */
(function(){const _rb=renderBattle;renderBattle=function(){_rb.apply(this,arguments);if(!B||!lkBattle())return;const n=B.lkShield||0,h=B.lkShHit||0;if(!n&&!h)return;if(h)B.lkShHit--;
  const c=lx,cx=LK_HX4+10,cy=LH-46,a=(n?.35+.18*n:0)+h/30;c.save();c.globalCompositeOperation='lighter';
  for(let k=0;k<3;k++){c.globalAlpha=Math.min(1,a*(1-k*.28));c.strokeStyle=['#9fe4ff','#d8f4ff','#6fb8ff'][k];c.lineWidth=k?1:2;c.beginPath();c.ellipse(cx,cy,24+k*3+Math.sin(frame/8+k)*1.2,34+k*3,0,0,6.283);c.stroke()}
  for(let i=0;i<10;i++){const t=frame/24+i*.628;c.globalAlpha=Math.min(1,a);c.fillStyle='#e8fbff';c.fillRect(Math.round(cx+Math.cos(t)*26),Math.round(cy+Math.sin(t)*36),2,2)}
  c.restore()}})();
/* Dec 10 (4): losing to her last forms and choosing «Ka rupa weichayan» starts again from the form you lost to (the tower and
   the earlier forms are not fought again). Form 1 comes back with her barrier whole. */
function lkResumeForm(){if(!B||!lkBattle())return 0;const e=B.en.find(x=>x.t==='lk4');return e?(e.lkF2||1):0}
(function(){const _sb=startBattle;startBattle=function(party,o){const f=window.LK_RESUME;window.LK_RESUME=0;const r=_sb.apply(this,arguments);
  if(f&&lkBattle()){for(const x of B.en)if(ET[x.t].lk){x.dead=true;x.hp=0;x.lkGone=frame-99}
    B.lkIntro=1;B.lkRub=1;ET.lk4.name='Langümkewünfe';lkArt(1);const e=mkEnemy('lk4');e.lkY=LK_Y.lk4;e.lkSh=3;B.en=[e];relabel();
    if(f===2){lkFormSet(e,2,S.hm?.85:.7,'Füta Langümkewünfe');lkArt(2)}
    if(f===3){lkFormSet(e,3,S.hm?.7:.6,'Langümkewünfe');lkArt(3)}
    active=null;setTimeout(()=>say([N('Vuelves a enfrentarla donde caíste.','You face her again where you fell.')],battleMenu),300)}
  return r}})();
/* the two helps in the fight: the poncho (Pewenche) and the song (Puelmapu) */
(function(){const _lo=lkOpts;lkOpts=function(){const r=_lo();if(!lkBattle()||!S.flags.lksong)return r;const en=S.gloss==='en';
  return r.concat([{m:'Ülkantun',g:en?'Sing the song of the Puelmapu lof: your strength comes back (once per fight)':'Cantar el canto del lof de Puelmapu: recuperas tus fuerzas (una vez por pelea)',v:'lkv:9',dis:!!B.lkSang}])}})();
(function(){const _lv=lkVirtue;lkVirtue=function(k){if(k!==9)return _lv(k);B.lkSang=1;B.lanBoon=0;
  S.hp=maxHP();S.sp=Math.max(S.sp||0,Math.min(SPMAX,(S.sp||0)+2));sfx('lvl');
  say([L(S.name,'Kiñewün ülkantuiñ...','Cantamos juntos...','We sang together...'),
    N('Cantas el canto que te enseñó el lof de Puelmapu. No estás sola ni solo: tus fuerzas vuelven.','You sing the song the Puelmapu lof taught you. You are not alone: your strength comes back.')],()=>enemyPhase())}})();
(function(){const _bm=battleMenu;battleMenu=function(){
  if(lkBattle()&&!B.lkDef){B.lkDef=1;if(S.flags.lkdef)for(const e of B.en)if(ET[e.t].lk)e.am=(e.am||1)*.75}
  return _bm.apply(this,arguments)}})();

/* Dec 9 (Brandon): a storm over the tower. Dark sky, slanting rain in front of everything, lightning bolts
   behind the tower with a white flash, and the thunder a moment later (sfx 'boom', the same rumble as wütrengepe). */
(function(){const _sb=startBattle;startBattle=function(party,o){const r=_sb.apply(this,arguments);
  if(lkBattle()){B.lkShield=0;B.wx='mawun';B.lkStorm={next:frame+70,bolt:null};if(typeof playAmb==='function'){playAmb('wind|mawun');ambVol(.8)}}
  return r}})();
function lkBolt(){const x0=20+rnd(LW-40),pts=[[x0,-4]];let x=x0,y=-4;
  while(y<70+rnd(40)){y+=6+rnd(10);x+=rnd(19)-9;pts.push([x,y])}
  const br=[];if(Math.random()<.7){const k=2+rnd(Math.max(1,pts.length-3));let bx=pts[k][0],by=pts[k][1];br.push([bx,by]);for(let i=0;i<4;i++){by+=5+rnd(7);bx+=(Math.random()<.5?-1:1)*(3+rnd(7));br.push([bx,by])}}
  return{pts,br,t:0}}
function lkStormDraw(c,front){const S0=B.lkStorm;if(!S0)return;
  if(!front){
    c.fillStyle='rgba(14,18,34,.32)';c.fillRect(0,0,LW,LH);   // storm-dark sky
    if(frame>=S0.next){S0.bolt=lkBolt();B.flash=Math.max(B.flash||0,11);S0.f2=frame+5+rnd(4);
      const big=Math.random()<.45;setTimeout(()=>{if(B&&B.lkStorm){sfx('boom');if(big)B.shake=Math.max(B.shake||0,10)}},250+rnd(650));
      S0.next=frame+150+rnd(200)}
    if(S0.f2&&frame>=S0.f2){B.flash=Math.max(B.flash||0,7);S0.f2=0}   // the second flicker
    if(B.lkRub&&typeof LK_RUB!=='undefined'&&LK_RUB.complete&&LK_RUB.naturalWidth){c.save();c.scale(-1,1);c.drawImage(LK_RUB,-(LK_CX+Math.round(LK_RUB.width/2)),LK_RUBY);c.restore()}
    const b=S0.bolt;if(b&&b.t<14){b.t++;const a=b.t<4?1:Math.max(0,1-(b.t-4)/10),line=(P,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
      c.save();c.lineJoin='round';line(b.pts,5,'rgba(150,180,255,'+(a*.35).toFixed(2)+')');line(b.pts,2,'rgba(220,235,255,'+a.toFixed(2)+')');line(b.pts,1,'rgba(255,255,255,'+a.toFixed(2)+')');
      if(b.br.length)line(b.br,1,'rgba(220,235,255,'+(a*.8).toFixed(2)+')');c.restore()}
    return}
  lkSeqDraw(c);lkFinDraw(c);lkDieDraw(c);
  /* rain in front of the tower and the hero, slanting with the wind */
  for(let k=0;k<90;k++){const sp=5+(k%3),x=((k*37+Math.floor(frame*sp*.45))%(LW+40)+LW+40)%(LW+40)-20,y=Math.floor((k*53+frame*sp)%(LH+20))-10;
    c.fillStyle=k%3?'rgba(185,205,235,.42)':'rgba(215,228,250,.58)';c.save();c.translate(x,y);c.rotate(.28);c.fillRect(0,0,1,k%3?5:7);c.restore()}
  for(let k=0;k<14;k++){const ph=(frame+k*11)%18,x=(k*61+Math.floor((frame+k*11)/18)*43)%LW,y=LH-26+((k*13)%22);   // splashes at the foot
    if(ph<5){c.fillStyle='rgba(205,220,245,'+(.45-ph*.08).toFixed(2)+')';c.fillRect(x-ph,y,ph*2+1,1)}}}
(function(){const _wb=wxBattle;wxBattle=function(c,w){if(B&&B.lkStorm)return lkStormDraw(c,false);return _wb.apply(this,arguments)}})();
(function(){const _rb=renderBattle;renderBattle=function(){_rb.apply(this,arguments);if(B&&B.lkStorm)lkStormDraw(lx,true)}})();

/* Dec 9 (Brandon): when a tier is beaten it crumbles, and whatever stood above it falls and slams down onto the tier
   below (or onto the ground). Each tier keeps a live height e.lkY; its resting place is its own spot lowered by the height
   of every beaten tier under it. */
const LK_H={lk1:Math.round(125*LK_SC),lk2:Math.round(204*LK_SC)};   // how far the tiers above drop, measured on Brandon's sheet (frame 6 against frame 1)
const LK_SEQN=5,LK_SEQF=9;   // five frames of the sheet, nine game frames each
function lkSeqDraw(c){const q=B&&B.lkSeq;if(!q||typeof LK_SEQ==='undefined')return;const im=LK_SEQ[q.row];if(!im.complete||!im.naturalWidth)return;
  const W=118,FH=236,i=Math.min(LK_SEQN-1,Math.floor(q.t/LK_SEQF)),x=LK_CX-W/2,y=Math.round(1-19*LK_SC);c.save();c.scale(-1,1);c.drawImage(im,i*W,0,W,FH,-Math.round(x)-W,y,W,FH);c.restore()}   // mirrored, like every wekufü in battle (they face the hero)
function lkCollapseStep(){if(!B||!lkBattle())return;
  for(const e of B.en){if(!ET[e.t]||!ET[e.t].lk)continue;
    if(e.t==='lk4'){if(!e.dead)e.lkY=LK_Y.lk4+Math.round(Math.sin(frame/22)*2);continue}   // Langümkewünfe floats, she does not stand on the stack
    if(e.lkY==null){e.lkY=LK_Y[e.t];e.lkV=0}
    if(e.dead&&e.lkGone==null){e.lkGone=frame;B.shake=Math.max(B.shake||0,10);sfx('shatter');
      const up=t=>B.en.some(x=>x.t===t&&!x.dead);   /* Brandon's drawn collapse when the whole tower is still there to fall */
      if(typeof LK_SEQ!=='undefined'&&((e.t==='lk1'&&up('lk2')&&up('lk3'))||(e.t==='lk2'&&up('lk1')&&up('lk3')))){B.lkSeq={row:e.t==='lk1'?0:1,t:0};continue}   // the tier breaks apart
      const cy=e.lkY+(LK_H[e.t]||60)/2;for(let k=0;k<5;k++)spark(LK_CX+(k-2)*12,cy+(k%2?8:-8),['#8a8478','#5e5a52','#b0a898'][k%3],10)}}
  const lower=t=>B.en.filter(x=>x.t<t&&ET[x.t]&&ET[x.t].lk&&x.lkGone!=null&&frame>=x.lkGone+14);   // the fall starts once the tier below has crumbled
  if(B.lkSeq){const q=B.lkSeq;q.t++;
    if(q.t===18){B.shake=Math.max(B.shake||0,18);sfx('boom');B.flash=Math.max(B.flash||0,3)}   // frame 4 of the sheet: the slam
    if(q.t<LK_SEQN*LK_SEQF)return;
    if(q.row===0)B.lkRub=1;   // Dec 9 (5, Brandon): keep the rubble pile
    B.lkSeq=null;for(const e of B.en)if(e.lkGone!=null)e.lkGone=frame-99;   // the fall is already drawn: place the tiers where the sheet leaves them
    for(const e of B.en){if(!ET[e.t]||!ET[e.t].lk||e.dead)continue;e.lkY=LK_Y[e.t]+B.en.filter(x=>x.t<e.t&&x.dead).reduce((s,x)=>s+(LK_H[x.t]||0),0);e.lkV=0}
    return}
  let landed=0;const live=B.en.filter(e=>ET[e.t]&&ET[e.t].lk&&!e.dead&&e.t!=='lk4'),raw=e=>LK_Y[e.t]+lower(e.t).reduce((s,x)=>s+(LK_H[x.t]||0),0);
  /* the stack that has fallen stands on the ground, not sunk below the screen: lift it all by the same amount */
  const bot=live.filter(e=>lower(e.t).length&&e._cvs).map(e=>raw(e)+e._cvs.height),lift=bot.length?Math.max(0,Math.max(...bot)-(LH-4)):0;
  for(const e of live){const tgt=raw(e)-lift;
    if(e.lkY<tgt-.5){e.lkV=(e.lkV||0)+.45;e.lkY=Math.min(tgt,e.lkY+e.lkV);
      if(e.lkY>=tgt){if(e.lkV>2.5)landed=Math.max(landed,e.lkV);e.lkV=0}}}
  if(landed){B.shake=Math.max(B.shake||0,16);sfx('boom');B.flash=Math.max(B.flash||0,3);
    const lo=B.en.filter(e=>ET[e.t]&&ET[e.t].lk&&!e.dead).sort((a,b)=>b.lkY-a.lkY)[0];
    if(lo&&typeof battleDust==='function'){const cv=lo._cvs,by=lo.lkY+(cv?cv.height:60)-2;battleDust(LK_CX-20,by,14,-1);battleDust(LK_CX+20,by,14,1)}}}
(function(){const _rb=renderBattle;renderBattle=function(){lkCollapseStep();return _rb.apply(this,arguments)}})();

/* Dec 9 (7, Brandon): when the last tier falls the fight is not over. A dust cloud swallows everything, the crowned figure
   floats out of it, her lantern bursts, and she becomes Langümkewünfe (Brandon's name), who falls only to everything the
   player has learned: each answer to her is three questions in a row, one of each level, mixed. */
const LK_HXT=128;   /* Dec 10 (Brandon): and during the tower too (was 116) */
const LK_HX4=180;   /* Dec 10 (Brandon): against her final forms the hero stands further right (was 140, then 168) */
const LK_F2DX=28;   /* and Füta Langümkewünfe stands further right, so her far arm is not cut off by the edge */
const LK_FCX=64,LK_FTOP=Math.round(LH-6-270*.65);LK_Y.lk4=LK_FTOP+1;LK_CXT.lk4=LK_FCX-83+82;   // where the idle sprite sits inside the 166x187 frame
/* her idle loop goes in once all three frames have loaded (the battle draws 0,1,0,2) */
(function(){if(typeof GEMI==='undefined'||typeof LK_IDLE==='undefined')return;const ims=LK_IDLE.map(u=>{const i=new Image();i.src=u;return i});let n=0;ims.forEach(i=>i.onload=()=>{if(++n===ims.length){GEMI.idl=GEMI.idl||{};GEMI.idl.lk4=ims}})})();
function lkFinDraw(c){const q=B&&B.lkFin;if(!q||typeof LK_FIN==='undefined')return;const S0=LK_FIN[q.st];if(!S0||!S0.im.complete||!S0.im.naturalWidth)return;
  let i;if(q.st==='dust')i=q.wait?4+Math.floor(frame/10)%4:Math.min(7,Math.floor(q.t/8));else i=Math.min(S0.n-1,Math.floor(q.t/10));
  c.save();c.scale(-1,1);c.drawImage(S0.im,i*LK_FW,0,LK_FW,LK_FH,-(LK_FCX+LK_FW/2),LK_FTOP,LK_FW,LK_FH);c.restore()}
const LK_DIEI=typeof LK_DIEA!=='undefined'?(()=>{const i=new Image();i.src=LK_DIEA.src;return i})():null;
function lkDieDraw(c){const q=B&&B.lkDie;if(!q||q.done||typeof LK_FIN==='undefined')return;
  const e4=B.en.find(x=>x.t==='lk4');
  if(e4&&e4.lkF2===3&&LK_DIEI&&LK_DIEI.complete&&LK_DIEI.naturalWidth){const A=LK_DIEA,i=Math.min(A.n-1,Math.floor(q.t/11)),a=q.t>80?Math.max(0,1-(q.t-80)/12):1,
      cx=LK_CXT.lk4,y=e4.lkY!=null?Math.round(e4.lkY):LK_Y.lk4;   /* Dec 10 (Brandon): the ember form burns out (placed where her idle stood, mirrored like it) */
    c.save();c.globalAlpha=a;c.scale(-1,1);c.drawImage(LK_DIEI,i*A.fw,0,A.fw,A.fh,Math.round(-cx-A.w/2-A.ox),Math.round(y+3-A.oy),A.fw,A.fh);c.restore();return}const S0=LK_FIN.defeat;if(!S0||!S0.im.complete||!S0.im.naturalWidth)return;
  const i=Math.min(5,Math.floor(q.t/11)),a=q.t>66?Math.max(0,1-(q.t-66)/24):1;   /* frames 1-6 of the sheet, then the last one fades (7-8 were only haze) */
  c.save();c.globalAlpha=a;c.drawImage(S0.im,i*LK_FW,0,LK_FW,LK_FH,LK_FCX-83,LK_FTOP,LK_FW,LK_FH);c.restore()}
function lkDieStep(){const q=B&&B.lkDie;if(!q||q.done)return;q.t++;const t=q.t;
  if(t===1){B.flash=14;B.shake=12;sfx('hit')}
  if(t===12)sfx('zap');if(t===23){sfx('shatter');B.shake=10}if(t===45){sfx('shatter');B.flash=8}
  if(t===56){sfx('boom');B.shake=16}
  if(t>=92){q.done=1;victory()}}
function lkFinStep(){lkDieStep();const q=B&&B.lkFin;if(!q||q.wait)return;q.t++;
  if(q.st==='dust'&&q.t>=64){q.wait=1;say([N('El polvo lo cubre todo. Ya no se ve la torre... pero algo se mueve adentro.','Dust covers everything. The tower is gone... but something is moving inside.')],()=>{q.st='rise';q.t=0;q.wait=0;sfx('swirl')})}
  else if(q.st==='rise'&&q.t===70){sfx('shatter');B.flash=Math.max(B.flash||0,10)}
  else if(q.st==='rise'&&q.t>=80){q.wait=1;say([N('La figura coronada sale flotando del polvo. Su lámpara arde hasta romperse.','The crowned figure floats out of the dust. Her lantern burns until it shatters.')],()=>{q.st='trans';q.t=0;q.wait=0;B.flash=16;B.shake=10;sfx('cast')})}
  else if(q.st==='trans'&&q.t%10===0&&q.t<60)sfx(q.t%20?'cast':'zap');
  else if(q.st==='trans'&&q.t>=62){B.lkFin=null;ET.lk4.name='Langümkewünfe';lkArt(1);const e=mkEnemy('lk4');e.lkY=LK_Y.lk4;e.lkSh=3;B.en.push(e);relabel();B.flash=12;B.shake=14;sfx('boom');
    say([L('','Wefi Langümkewünfe!','¡Apareció Langümkewünfe!','Langümkewünfe appeared!'),
      N('Ya no es un piso de la torre: es todo lo que hace callar una lengua, junto. Solo cae con todo lo que aprendiste: palabras, gramática y conversación, mezcladas.','It is no longer a tier of the tower: it is everything that silences a language, all at once. It falls only to everything you have learned: words, grammar and conversation, mixed together.'),
      N('Pero una barrera de tres capas la protege, y nada la toca mientras resista. Cada capa cae ante un nivel: la primera ante lo de principiante, la segunda ante lo intermedio, la tercera ante lo avanzado.','But a barrier of three layers protects her, and nothing touches her while it holds. Each layer falls to one level: the first to beginner language, the second to intermediate, the third to advanced.')],battleMenu)}}
(function(){const _v=victory;victory=function(){
  if(typeof B!=='undefined'&&B&&lkBattle()&&!B.lkFin&&!B.en.some(e=>e.t==='lk4')){B.lkFin={st:'dust',t:0,wait:0};active=null;if(typeof menu!=='undefined')menu.style.display='none';sfx('boom');B.shake=16;return}
  /* Dec 9 (9): Langümkewünfe breaks apart in Brandon's drawn frames before the win */
  /* Dec 9 (10, Brandon): before she falls, a last test: 2 questions (4 in weichafe), mixed levels. One miss and she recharges 30% (50%). */
  if(typeof B!=='undefined'&&B&&lkBattle()&&B.en.some(e=>e.t==='lk4')&&!B.lkLast&&!B.lkDie){return lkLastTest()}
  if(typeof B!=='undefined'&&B&&lkBattle()&&B.en.some(e=>e.t==='lk4')&&!(B.lkDie&&B.lkDie.done)){if(!B.lkDie){B.lkDie={t:0};active=null;if(typeof menu!=='undefined')menu.style.display='none'}return}
  /* the real win: no ngen question and no ngen waking for the tower (the generic boss ending would pick the first tier) */
  if(typeof B!=='undefined'&&B&&lkBattle()){B.qok=1;if(!B.ngenA)B.ngenA={done:1}}
  return _v.apply(this,arguments)}})();
(function(){const _rb=renderBattle;renderBattle=function(){lkFinStep();return _rb.apply(this,arguments)}})();

/* Dec 10 (2-3, Brandon): weichafe mode only. After her last test Langümkewünfe does not fall. She takes two more forms (Brandon's art):
   F2 Füta Langümkewünfe (⚠ name for review): the stones and woven rings of the tower close round her mask, with the moons of her
      weather circling it. No barrier; she casts every turn (45% twice); ordinary commands do 40% less; four questions per answer.
   F3 then that shell breaks, the embers gather again and she is back, burning: «Awem! Petu mongeley Langümkewünfe!» (Brandon's
      line). Casts every turn (60% twice); four questions per answer; her last test is five. Then she really falls. */
const LK_ART={};
function lkArt(f){if(typeof GEMI==='undefined')return;GEMI.idl=GEMI.idl||{};GEMI.en=GEMI.en||{};
  if(!LK_ART[1]){LK_ART[1]={en:GEMI.en.lk4,idl:GEMI.idl.lk4};const ld=a=>a.map(u=>{const i=new Image();i.src=u;return i});
    if(typeof LK_F2!=='undefined'){const g=ld(LK_F2);LK_ART[2]={en:g[0],idl:[g[0],g[0],g[0]]}}
    if(typeof LK_F3!=='undefined'){const m=ld(LK_F3);LK_ART[3]={en:m[0],idl:m}}}
  const A=LK_ART[f]||LK_ART[1];if(!A||!A.en)return;if(f===1&&!LK_ART[1].en){LK_ART[1]={en:GEMI.en.lk4,idl:GEMI.idl.lk4}}
  GEMI.en.lk4=A.en;GEMI.idl.lk4=A.idl;for(const k in ECACHE)if(/lk4/.test(k))delete ECACHE[k]}
function lkFormSet(e,f,pct,name){e.lkF2=f;ET.lk4.name=name;e.dead=false;e.fadeT=0;e.stag=0;e.lkSh=0;e.max0=e.max0||e.max;
  const mx=Math.round(e.max0*pct);e.max=mx;e.hp=mx;e.label=GR(name);active=null;if(typeof menu!=='undefined')menu.style.display='none'}
function lkForm2(e){e.stag=0;active=null;if(typeof menu!=='undefined')menu.style.display='none';
  B.flash=18;B.shake=18;sfx('boom');
  say([N('Langümkewünfe se deshace... y los pedazos no caen. Las piedras y los anillos tejidos de la torre se cierran alrededor de su máscara, y sus lunas giran a su alrededor.','Langümkewünfe comes apart... and the pieces do not fall. The stones and woven rings of the tower close round her mask, and her moons circle around her.')],()=>{e.lkGhost=1;
    B.lkRing={t:0,e,done:()=>{lkFormSet(e,2,S.hm?.85:.7,'Füta Langümkewünfe');lkArt(2);e.lkGhost=0;B.flash=6;B.shake=12;sfx('boom');
  say([L('','Wefi Füta Langümkewünfe!','¡Apareció Füta Langümkewünfe!','Füta Langümkewünfe appeared!'),
    S.hm?N('Ya no tiene barrera: ahora ataca. Lanzará tus propias palabras en tu contra cada turno, a veces dos veces. Para alcanzarla tendrás que responder cuatro preguntas seguidas.','She has no barrier now: now she attacks. She will throw your own words back at you every turn, sometimes twice. To reach her you will have to answer four questions in a row.')
      :N('Ya no tiene barrera: ahora ataca. Lanzará tus propias palabras en tu contra casi cada turno. Para alcanzarla tendrás que responder tres preguntas seguidas.','She has no barrier now: now she attacks. She will throw your own words back at you almost every turn. To reach her you will have to answer three questions in a row.'),
    N('Si sus hechizos te agobian, elige «Escudo de palabras»: detiene los dos próximos.','If her spells wear you down, choose "Word shield": it stops the next two.')],battleMenu)}}})}
/* Dec 10 (5, Brandon): from Langümkewünfe to Füta Langümkewünfe. She shudders and comes apart into stone; the stones of the
   fallen tower fly in from all sides and gather round her mask; bronze woven rings close in spinning; the shell takes form
   (her figure fades out, Brandon's art of the new form fades in) and her four moons flare out into orbit. Drawn by the game. */
const LK_RINGI=typeof LK_RINGA!=='undefined'?(()=>{const i=new Image();i.src=LK_RINGA.src;return i})():null;
function lkRingStep(c){const q=B&&B.lkRing;if(!q)return;const e=q.e;
  /* Dec 10 (6, Brandon): his drawn frames (as seen on screen, so not mirrored); the cell slides from where she floated to where
     the new form will stand, and the last frame lands exactly on it */
  if(LK_RINGI&&LK_RINGI.complete&&LK_RINGI.naturalWidth){const A=LK_RINGA,F=16;q.t++;const t=q.t,i=Math.min(A.n-1,Math.floor(t/F)),
      x0=LK_CXT.lk4,x2=x0+(typeof LK_F2DX!=='undefined'?LK_F2DX:0),cx=x0+(x2-x0)*i/(A.n-1),y=e.lkY!=null?Math.round(e.lkY):LK_Y.lk4;
    c.save();c.imageSmoothingEnabled=false;c.drawImage(LK_RINGI,i*A.fw,0,A.fw,A.fh,Math.round(cx-A.w/2-A.ox),Math.round(y+3-A.oy),A.fw,A.fh);c.restore();
    if(t%F===1){const sd=['shatter','shatter','swirl','swirl','cast','boom','cast'][i];sfx(sd);if(i===5)B.shake=10;if(i===6)B.flash=Math.max(B.flash||0,5)}
    if(t>=A.n*F+10){B.lkRing=null;q.done()}return}
  q.t++;const t=q.t,T=130;
  const A1=LK_ART[1]&&LK_ART[1].idl&&LK_ART[1].idl[0],A2=LK_ART[2]&&LK_ART[2].en;if(!LK_ART[2])lkArt(1);
  const x1=LK_CXT.lk4,y1=e.lkY!=null?Math.round(e.lkY):LK_Y.lk4,cx=x1+(typeof LK_F2DX!=='undefined'?LK_F2DX*t/T:0),cy=y1+86;
  const fade=k=>Math.max(0,Math.min(1,k));c.save();c.scale(-1,1);c.imageSmoothingEnabled=false;
  /* her figure: shaking, then crumbling away from the bottom up */
  if(A1&&A1.complete&&A1.naturalWidth){const a=1-fade((t-30)/50),sh=t<40?Math.round(Math.sin(t*1.9)*Math.min(3,t/8)):0;
    if(a>0){c.globalAlpha=a;const cut=Math.round(A1.height*fade((t-30)/60));c.drawImage(A1,0,0,A1.width,A1.height-cut,-x1-A1.width/2+sh,y1+3,A1.width,A1.height-cut)}}
  /* the new form, growing out of the gathered stone */
  if(A2&&A2.complete&&A2.naturalWidth){const a=fade((t-62)/40);if(a>0){const k=.82+.18*fade((t-62)/50),w=A2.width*k,h=A2.height*k;c.globalAlpha=a;
    c.drawImage(A2,-cx-w/2,y1+3+(A2.height-h)/2,w,h)}}
  c.restore();
  /* stones of the tower flying in from all sides */
  q.st=q.st||Array.from({length:46},(_,n)=>({a:Math.random()*6.283,d:150+Math.random()*120,s:2+rnd(4),t0:8+rnd(50),c:['#6e6a62','#8a857a','#4e4b46','#a49e90'][n%4]}));
  c.save();for(const p of q.st){const k=fade((t-p.t0)/34);if(k<=0||t>p.t0+44)continue;const r=p.d*(1-k)*(1-k),x=cx+Math.cos(p.a)*r*1.2,y=cy+Math.sin(p.a)*r*.8;
    c.globalAlpha=1;c.fillStyle=p.c;c.fillRect(Math.round(x),Math.round(y),p.s,p.s);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(Math.round(x),Math.round(y)+p.s-1,p.s,1)}
  /* bronze woven rings closing in, spinning */
  for(let n=0;n<4;n++){const k=fade((t-30-n*8)/45);if(k<=0)continue;const out=t>108?fade((t-108)/16):0,R=58*(1-k)+30+n*5,tilt=frame/18*(n%2?-1:1)+n*.8;
    c.globalAlpha=(1-out)*.9;c.strokeStyle=n%2?'#b08a3e':'#d8b060';c.lineWidth=3;c.beginPath();c.ellipse(cx,cy,R,R*(.25+.2*Math.abs(Math.sin(tilt))),tilt*.6,0,6.283);c.stroke();
    c.strokeStyle='rgba(60,40,10,.7)';c.lineWidth=1;c.stroke()}
  /* purple fire in the cracks, then the moons flaring out into orbit */
  c.globalCompositeOperation='lighter';
  if(t>50&&t<100){const g=c.createRadialGradient(cx,cy-20,0,cx,cy-20,40);g.addColorStop(0,'rgba(190,110,255,'+(.6*fade((t-50)/20)*(1-fade((t-85)/15)))+')');g.addColorStop(1,'rgba(120,40,200,0)');c.globalAlpha=1;c.fillStyle=g;c.fillRect(cx-50,cy-70,100,100)}
  if(t>92){const k=fade((t-92)/26);[['#dfe8ef',0],['#e8b860',1.6],['#a888e8',3.1],['#8ad8c0',4.7]].forEach(([col,a0])=>{const a=a0+k*2.2,x=cx+Math.cos(a)*70*k,y=cy-20+Math.sin(a)*52*k;
    c.globalAlpha=1-fade((t-118)/12);c.fillStyle=col;c.beginPath();c.arc(x,y,5,0,6.283);c.fill();c.globalAlpha*=.4;c.beginPath();c.arc(x,y,9,0,6.283);c.fill()})}
  c.restore();
  if(t===2)sfx('shatter');if(t===30||t===50)sfx('swirl');if(t===62){B.shake=10;sfx('boom')}if(t===92){sfx('cast');B.flash=Math.max(B.flash||0,5)}
  if(t>=T){B.lkRing=null;q.done()}}
(function(){const _rb=renderBattle;renderBattle=function(){_rb.apply(this,arguments);if(B&&B.lkRing)lkRingStep(lx)}})();
function lkForm3(e){active=null;if(typeof menu!=='undefined')menu.style.display='none';
  B.flash=16;B.shake=16;sfx('shatter');e.lkGhost=1;
  say([N('Las piedras se parten y los anillos caen al suelo. De la máscara solo quedan brasas...','The stones split and the rings fall to the ground. Of the mask only embers are left...')],()=>{
    B.lkEmb={t:0,e,done:()=>{lkFormSet(e,3,S.hm?.7:.6,'Langümkewünfe');lkArt(3);e.lkGhost=0;B.flash=18;B.shake=14;sfx('boom');
      say([L('','Awem! Petu mongeley Langümkewünfe!','¡Awem! ¡Langümkewünfe todavía vive!','Awem! Langümkewünfe is still alive!'),
        S.hm?N('Las brasas se juntan otra vez y ella vuelve, ardiendo. Ahora lanza tus palabras con más rabia. Cuatro preguntas seguidas para alcanzarla; su última prueba será de cinco.','The embers gather again and she comes back, burning. Now she throws your words with more rage. Four questions in a row to reach her; her last test will be five.')
          :N('Las brasas se juntan otra vez y ella vuelve, ardiendo. Ahora lanza tus palabras cada turno. Tres preguntas seguidas para alcanzarla; su última prueba también será de tres.','The embers gather again and she comes back, burning. Now she throws your words every turn. Three questions in a row to reach her; her last test will be three as well.')],battleMenu)}}})}
/* the embers drifting back together (until there is drawn art for it) */
const LK_EMBI=typeof LK_EMBA!=='undefined'?(()=>{const i=new Image();i.src=LK_EMBA.src;return i})():null;
function lkEmbStep(c){const q=B&&B.lkEmb;if(!q)return;const e=q.e;
  /* Dec 10 (Brandon): his drawn frames of the embers gathering, placed so the last one lands where her idle sprite will stand */
  if(LK_EMBI&&LK_EMBI.complete&&LK_EMBI.naturalWidth){const A=LK_EMBA,F=11;q.t++;const i=Math.min(A.n-1,Math.floor(q.t/F)),cx=e._cx!=null?e._cx:LK_FCX,y=e._y!=null?e._y:LK_FTOP;
    c.save();c.scale(-1,1);c.imageSmoothingEnabled=false;c.drawImage(LK_EMBI,i*A.fw,0,A.fw,A.fh,Math.round(-cx-A.w/2-A.ox),Math.round(y+3-A.oy),A.fw,A.fh);c.restore();
    if(q.t%22===1)sfx(i<3?'swirl':'cast');if(i===A.n-1&&q.t===(A.n-1)*F)B.flash=Math.max(B.flash||0,6);
    if(q.t>=A.n*F+8){B.lkEmb=null;q.done()}return}
  q.t++;const cx=e._cx!=null?e._cx:LK_FCX,cy=(e._y!=null?e._y:LK_FTOP)+(e._cvs?e._cvs.height*.42:80);
  q.p=q.p||Array.from({length:120},()=>({a:Math.random()*6.283,r:50+Math.random()*110,s:.7+Math.random()*.6,y0:(Math.random()-.5)*150}));
  const k=Math.min(1,q.t/70);c.save();c.globalCompositeOperation='lighter';
  for(const p of q.p){const f=Math.max(0,1-k*p.s),r=p.r*f+3,a=p.a+q.t*.03*p.s,x=cx+Math.cos(a)*r*.6,y=cy+Math.sin(a)*r*.4+p.y0*(1-k)*.9;
    c.fillStyle=['#ff6a20','#ffb040','#ff3010'][(p.r|0)%3];c.globalAlpha=.5+.5*Math.random();c.fillRect(Math.round(x),Math.round(y),2,2);if(p.r%7<1)c.fillRect(Math.round(x),Math.round(y)-2,1,1)}
  if(q.t>55){const g=c.createRadialGradient(cx,cy,0,cx,cy,8+(q.t-55)*.35);g.addColorStop(0,'rgba(255,200,120,.7)');g.addColorStop(1,'rgba(255,60,10,0)');c.globalAlpha=Math.min(1,(q.t-55)/30);c.fillStyle=g;c.fillRect(cx-40,cy-40,80,80)}
  c.restore();if(q.t%14===0)sfx('cast');
  if(q.t>=96){B.lkEmb=null;q.done()}}
(function(){const _rb=renderBattle;renderBattle=function(){_rb.apply(this,arguments);if(B&&B.lkEmb)lkEmbStep(lx)}})();
function lkLastTest(){const e=B.en.find(x=>x.t==='lk4'),hm=!!S.hm,n=e.lkF2===3?(hm?5:3):hm?4:e.lkF2?3:2,pct=hm?.5:.3;B.lkSeen=B.lkSeen||new Set();
  const lv=e.lkF2===3&&hm?[1,2,3,3,1+rnd(3)]:hm?[1,2,3,1+rnd(3)]:e.lkF2?[1,2,3]:[1,2,3].sort(()=>Math.random()-.5).slice(0,2);
  const qs=lv.map(l=>lkPick(l,1,B.lkSeen)[0]).filter(Boolean).sort(()=>Math.random()-.5);
  e.dead=false;e.fadeT=0;e.hp=1;e.stag=1;active=null;
  say([N('Langümkewünfe se tambalea, a punto de deshacerse... pero todavía no cae. Te queda una última prueba: '+n+' preguntas seguidas. Si fallas una, recupera fuerzas.','Langümkewünfe staggers, about to come apart... but she has not fallen yet. One last test remains: '+n+' questions in a row. Miss one and she gets her strength back.')],
    ()=>lkAsk(qs,'Lan Kewün (última prueba)',ok=>{e.stag=0;
      if(ok&&!e.lkF2)return lkForm2(e);   /* Dec 10 (2, Brandon): in weichafe mode she is not done yet: two more forms */
      if(ok&&e.lkF2===2)return lkForm3(e);
      if(ok){B.lkLast=1;e.hp=0;sfx('lvl');B.flash=14;return say([N('Respondes la última pregunta sin dudar.','You answer the last question without hesitating.')],()=>{e.dead=true;e.fadeT=20;victory()})}   /* Dec 10: she stays on screen through this line so her barrier can shatter */
      const h=Math.round(e.max*pct);e.hp=h;sfx('bad');B.flash=8;
      say([N('Langümkewünfe se endereza y recupera fuerzas (+'+h+').','Langümkewünfe straightens up and recovers her strength (+'+h+').')],enemyPhase)}))}
