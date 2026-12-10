/* ============================================================
   LAN KEWÜN (Dec 9, Brandon; names preliminary): a secret boss after the ending.
   A tower rises on an island between Ngoyman mapu and the coast. It is built from
   what kills a language from the inside, one tier each:
     lk1 Ütriruwün            envy among the speakers themselves   (the beast at the base)
     lk2 Kelluchekenon        not helping one another              (the tangled people)
     lk3 Kidutu maneluwkenon  no trust in oneself                  (the crowned figure on top)
   Each tier falls fastest to its "virtue" phrase, said in the future (Brandon's forms):
     Yafülchean! (I will give people strength)   Kelluafiñ kom! (I will help them all)   Maneluwan! (I will trust myself)
   The crowned figure cannot be hurt while the tiers below it stand. All other roots
   hit the tower at three quarters strength, with the usual -mün / -mu / -nge.
   The three lof quests that teach the phrases are still to be written; until then the
   tower only rises when the master copy asks for it (LK_LIVE false).
   ============================================================ */
const LK_LIVE=false;
/* Dec 9 (Brandon): the tower cannot be reached until the quest is done in all five lof. One flag per lof part (lkq_<region>). */
const LK_LOFS=[['lkq_laf','lafkenche'],['lkq_nag','nagche'],['lkq_pew','pewenche'],['lkq_wil','williche'],['lkq_puel','puelmapu']];
const lkLofsDone=()=>LK_LOFS.filter(([f])=>S.flags[f]).length;
ET.lk1={name:'Ütriruwün',hp:300,atk:18,xp:0,gold:[0,0],boss:true,bs:74,lk:1};
ET.lk2={name:'Kelluchekenon',hp:320,atk:19,xp:0,gold:[0,0],boss:true,bs:93,lk:2};
ET.lk3={name:'Kidutu maneluwkenon',hp:380,atk:22,xp:700,gold:[600,600],boss:true,bs:63,lk:3};
const LKV={1:{m:'Yafülchean!',es:'¡Les daré fuerzas a los demás!',en:'I will give the others strength!',t:'lk1'},
  2:{m:'Kelluafiñ kom!',es:'¡Los ayudaré a todos!',en:'I will help them all!',t:'lk2'},
  3:{m:'Maneluwan!',es:'¡Tendré confianza en mí!',en:'I will trust myself!',t:'lk3'}};
/* where the tiers stand: one tower, one centre, each tier at its own height (art cut at y 20 / 285 / 680 of the 1024 px image,
   scaled 222/990 so the tower fills the whole height of the battle screen). The menus move to the right half in this fight (body.lkb),
   the hero is drawn smaller, and the backdrop is grey mountains, so the tower towers. */
const LK_SC=222/990,LK_CX=54,LK_Y={lk3:-2,lk2:Math.round(1+265*LK_SC)-3,lk1:Math.round(1+660*LK_SC)-3};
setInterval(()=>{const on=typeof mode!=='undefined'&&mode==='battle'&&lkBattle();if(document.body.classList.contains('lkb')!==on)document.body.classList.toggle('lkb',on)},150);
const lkBattle=()=>!!(typeof B!=='undefined'&&B&&B.en&&B.en.some(e=>ET[e.t]&&ET[e.t].lk));
const lkTier=k=>B.en.find(e=>e.t==='lk'+k&&!e.dead&&e.hp>0);
const lkShield=()=>!!(lkTier(1)||lkTier(2));

/* the virtue phrases in the battle menu (only the ones learned, only in this fight) */
function lkOpts(){if(!lkBattle())return[];const en=S.gloss==='en',R=B.lkRest||{};
  return [1,2,3].filter(k=>S.flags['lkv'+k]).map(k=>{const v=LKV[k],tg=lkTier(k),rest=R[k]||0;
    return {m:v.m,g:(en?v.en:v.es)+' · '+ET[v.t].name+(rest?'  ⏳'+rest:''),v:'lkv:'+k,dis:!tg||rest>0}})}
function lkVirtue(k){const v=LKV[k],e=lkTier(k);if(!e)return battleMenu();
  B.lkRest=B.lkRest||{};B.lkRest[k]=3;B.lanBoon=0;
  const head=L(S.name,v.m,v.es,v.en);head.fx=()=>{sfx('cast');B.flash=12};
  let eff;
  if(k===3&&lkShield()){eff=N('Tus palabras suben por la torre, pero la figura coronada sigue fuera de tu alcance: la sostienen los pisos de abajo.','Your words climb the tower, but the crowned figure is still out of reach: the tiers below hold it up.')}
  else{const d=Math.max(1,Math.round(e.max*.28));e.pend=d;e.hp-=d;
    eff=N([0,'La envidia se resquebraja: ','La gente enredada se suelta un poco: ','La figura coronada vacila: '][k]+ET[e.t].name+' retrocede (−'+d+').',
      [0,'The envy cracks: ','The tangled people loosen a little: ','The crowned figure wavers: '][k]+ET[e.t].name+' falls back (−'+d+').');
    eff.fx=()=>{const p=epos(e);pop(p.x,p.y-10,'−'+d,'#ffe080');e.hit=18;B.shake=12;sfx('hit')}}
  say([head,eff],()=>{for(const x of B.en)if(x.hp<=0&&!x.dead){x.dead=true;x.fadeT=20}
    if(!aliveE().some(x=>x.hp>0))return victory();enemyPhase()})}

/* the tower's defences: three quarters from ordinary roots, nothing at all on the crown while it is held up */
(function(){const _er=eRed;eRed=function(e,d){
  if(e&&ET[e.t]&&ET[e.t].lk){if(e.t==='lk3'&&lkShield()){B.lkBlk=1;return 0}d=Math.max(1,Math.round(d*.75))}
  return _er(e,d)}})();
(function(){const _ep=enemyPhase;enemyPhase=function(){
  if(lkBattle()){if(B.lkRest)for(const k in B.lkRest)if(B.lkRest[k]>0)B.lkRest[k]--;
    if(B.lkBlk){B.lkBlk=0;B.lkBlkN=(B.lkBlkN||0)+1;if(B.lkBlkN<=2)return say([N('La figura coronada no siente nada: mientras la sostengan los pisos de abajo, ninguna palabra la alcanza.','The crowned figure feels nothing: while the tiers below hold it up, no word can reach it.')],()=>_ep.apply(this,arguments))}}
  return _ep.apply(this,arguments)}})();
(function(){const _bm=battleMenu;battleMenu=function(){
  if(lkBattle()&&!B.lkIntro){B.lkIntro=1;const n=[1,2,3].filter(k=>S.flags['lkv'+k]).length;
    return say([N('La torre respira. Abajo, Ütriruwün, la envidia entre los mismos hablantes; en medio, Kelluchekenon, la gente que ya no se ayuda; arriba, Kidutu maneluwkenon, que no confía en sí.','The tower breathes. Below, Ütriruwün, envy among the speakers themselves; in the middle, Kelluchekenon, people who no longer help each other; on top, Kidutu maneluwkenon, who does not trust itself.'),
      N(n?'Las palabras que aprendiste en los lof son lo que más daño le hace a cada piso. Después de decir una, descansa unos turnos.':'Cualquier raíz la hiere un poco; háblales a los tres juntos con -mün.',n?'The words you learned in the lof hurt each tier the most. After you say one, it rests for a few turns.':'Any root hurts it a little; speak to all three together with -mün.')],_bm)}
  return _bm.apply(this,arguments)}})();

/* the island */
MAPROWS.lk_wapi=['~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~....~~~~~~~~~',
  '~~~~..........~~~~~~',
  '~~~............~~~~~',
  '~~~............~~~~~',
  '~~~............~~~~~',
  '~~~...#....#...~~~~~',
  '~~~.............~~~~',
  '~~~~............~~~~',
  '~~~~~..........~~~~~',
  '~~~~~~........~~~~~~',
  '~~~~~~~~....~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~'];
MAPS.lk_wapi={region:'ngoyman',name:'Lan Kewün ñi wapi',g:{es:'La isla de la torre',en:'The island of the tower'},floor:'.',bg:'fjord',song:'ngoy',pal:'niebla',fog:1,edges:{},
  rows:MAPROWS.lk_wapi,w:20,h:13,solid:new Set(['3,2','4,2','5,2','6,2','3,3','4,3','5,3','6,3','3,4','4,4','5,4','6,4','5,5','13,2','14,2','15,2','13,3','14,3','15,3','13,4','14,4','15,4','12,5','13,5','14,5','15,5','4,5']),deco:(c,cx,cy)=>lkPeaks(c,cx,cy),
  ents:[{id:'lkboss',kind:'enemy',x:9,y:7,party:['lk1','lk2','lk3'],fixed:1,boss:1,flag:'lk_won',song:'lanKewun',bg:'mount',fog:1,
      pre:[N('La torre sube hasta perderse en las nubes. Está hecha de raíces, de gente gris enredada y de hilos que se deshacen. Nadie la construyó desde afuera.','The tower climbs until it is lost in the clouds. It is made of roots, of grey tangled people and of unravelling threads. Nobody built it from outside.'),
        L('','Wefi Lan Kewün!','¡Apareció Lan Kewün!','Lan Kewün appeared!')],
      post:()=>lkAfter()},
    {id:'lkback',kind:'npc',look:'kona',x:11,y:10,dir:'up',fixed:1,talk:()=>lkBoat(true),bub:['Wampo']}]};
/* grey peaks on both sides of the island, so the tower has something to tower over */
let LKPK=null;
function lkPeaks(c,cx,cy){if(!LKPK){const [cv,g]=mk(20*T,6*T);
    const peak=(x0,w,h,base,tone)=>{const top=base-h,mx=x0+w/2;g.fillStyle=tone[0];g.beginPath();g.moveTo(x0,base);g.lineTo(mx-w*.08,top+h*.06);g.lineTo(mx,top);g.lineTo(mx+w*.12,top+h*.1);g.lineTo(x0+w,base);g.closePath();g.fill();
      g.fillStyle=tone[1];g.beginPath();g.moveTo(mx,top);g.lineTo(mx+w*.12,top+h*.1);g.lineTo(x0+w,base);g.lineTo(mx+w*.05,base);g.closePath();g.fill();   // shaded side
      g.fillStyle='#d8dde4';g.beginPath();g.moveTo(mx,top);g.lineTo(mx-w*.1,top+h*.2);g.lineTo(mx-w*.02,top+h*.16);g.lineTo(mx+w*.06,top+h*.22);g.lineTo(mx+w*.12,top+h*.1);g.closePath();g.fill();   // snow
      for(let k=0;k<5;k++){g.fillStyle='rgba(20,22,30,.35)';g.fillRect(Math.round(mx-w*.25+k*w*.12),Math.round(top+h*(.35+.1*(k%3))),2,Math.round(h*.25))}};
    const A=['#5c6270','#3c414c'],Bt=['#4c515c','#30343d'];
    peak(2*T,4*T,4.6*T,6*T,Bt);peak(3.4*T,3.6*T,5.6*T,6*T,A);peak(12.6*T,3.8*T,5.4*T,6*T,A);peak(14*T,3.6*T,4.4*T,6*T,Bt);
    LKPK=cv}
  c.drawImage(LKPK,-cx,VY-cy)}
/* the boat from Ngoyman mapu, once the tower has risen */
MAPS.ngoyman.ents.push({id:'lkboat',kind:'npc',look:'kona',x:3,y:9,dir:'right',fixed:1,req:'lk_risen',talk:()=>lkBoat(false),bub:['Wampo','Lan Kewün...']});
function lkBoat(back){const en=S.gloss==='en';
  if(back)return choose({es:'¿Vuelves a la costa de Ngoyman mapu?',en:'Go back to the coast of Ngoyman mapu?'},[{m:en?'Go back':'Volver',v:1},{m:en?'Stay':'Quedarme',v:0}],v=>{if(v){sfx('door');loadMap('ngoyman',4,9)}},true);
  const n=lkLofsDone();
  if(S.flags.lk_won)return say([N('El bote espera junto a la orilla. En la isla ya no hay torre: solo piedras, y el viento.','The boat waits by the shore. There is no tower on the island any more: only stones, and the wind.')],()=>lkGo());
  if(n<5)return say([N('Un wampo amarrado a la orilla. Desde aquí se ve la torre, al otro lado del agua.','A wampo moored at the shore. From here you can see the tower, across the water.'),
    N('«Todavía no. El bote no cruza hasta que los cinco lof hayan hecho su parte ('+n+'/5).»','"Not yet. The boat will not cross until all five lof have done their part ('+n+'/5)."')]);
  lkGo();
  function lkGo(){choose({es:'¿Cruzas a la isla de la torre?',en:'Cross to the island of the tower?'},[{m:en?'Cross':'Cruzar',v:1},{m:en?'Not now':'Ahora no',v:0}],v=>{if(v){sfx('door');loadMap('lk_wapi',9,10)}},true)}}
function lkAfter(){S.flags.lk_won=1;persist();
  say([N('La torre se dobla sobre sí misma. Las raíces se aflojan, la gente gris levanta la cara, y los hilos dejan de deshacerse.','The tower folds in on itself. The roots loosen, the grey people lift their faces, and the threads stop unravelling.'),
    N('Donde estaba Lan Kewün queda una isla tranquila. Las tres palabras se quedan contigo: Yafülchean. Kelluafiñ kom. Maneluwan.','Where Lan Kewün stood, a quiet island remains. The three words stay with you: Yafülchean. Kelluafiñ kom. Maneluwan.'),
    N('Desde ahora, Lan Kewün también espera en el Weichawe.','From now on, Lan Kewün also waits in the Weichawe.')])}

/* the tower rises: the next time you reach a lof after the ending */
(function(){const _um=updateMap;updateMap=function(){_um.apply(this,arguments);
  if(!S||!S.flags||mode!=='map'||active||S.flags.lk_risen||!S.flags.won||!(LK_LIVE||S.flags.lk_on))return;
  if(!LOFIDS.includes(CUR))return;lkRise()}})();
function lkRise(){S.flags.lk_risen=1;persist();sfx('enc');setTimeout(()=>sfx('swirl'),400);
  say([N('La tierra tiembla bajo el lof. Lejos, sobre el mar, entre Ngoyman mapu y la costa, algo enorme se levanta entre la niebla.','The ground shakes under the lof. Far away over the sea, between Ngoyman mapu and the coast, something enormous rises through the fog.'),
    L('Kuku','Fey ta Lan Kewün.','Esa es Lan Kewün.','That is Lan Kewün.'),
    N('«No la levantó ningún wekufü de afuera. La levantamos nosotros: la envidia entre los que hablamos, el no ayudarnos, el no confiar en uno mismo.»','"No wekufü from outside raised it. We raised it ourselves: envy among those of us who speak, not helping each other, not trusting ourselves."'),
    N('«Las raíces de siempre no alcanzan allá arriba. Recorre los cinco lof: en cada uno hay gente que te necesita, y gente que todavía guarda palabras. Cuando los cinco hayan hecho su parte, un bote te espera en Ngoyman mapu.»','"Your usual roots will not reach up there. Go through all five lof: in each there are people who need you, and people who still keep words. When all five have done their part, a boat waits for you in Ngoyman mapu."')],()=>{if(typeof qboxSync==='function')qboxSync()})}

/* Küdaw */
(function(){const _ql=questLines;questLines=function(){const ls=_ql.apply(this,arguments);const F=S.flags;
  if(F.lk_risen&&!F.lk_won){const n=lkLofsDone(),es=n<5?'Una torre se alzó en la isla entre Ngoyman mapu y la costa. Recorre los cinco lof: cada uno tiene su parte en derribarla ('+n+'/5).':'Los cinco lof hicieron su parte. Toma el bote en Ngoyman mapu y cruza a la torre.',
      en=n<5?'A tower rose on the island between Ngoyman mapu and the coast. Go through all five lof: each has its part in bringing it down ('+n+'/5).':'All five lof have done their part. Take the boat in Ngoyman mapu and cross to the tower.';
    QL.unshift({t:'Lan Kewün',done:false,es,en});ls.unshift(L('','▶ Lan Kewün',es,en))}
  return ls}})();

/* the Weichawe: fight it again once beaten */
ARENA.push({g:1,t:'lk1',party:['lk1','lk2','lk3'],nm:'Lan Kewün',f:'lk_won',bg:'mount',fog:1,o:{song:'lanKewun'}});
(function(){const _an=arenaName;arenaName=function(a){return a&&a.nm?a.nm:_an.apply(this,arguments)}})();
