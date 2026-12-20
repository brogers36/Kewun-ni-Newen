/* ============================================================
   BATTLE
   ============================================================ */
let B=null;
const SUMMONP=Object.keys(ET).filter(k=>!ET[k].boss);
function engage(e){
  if(grace>0||active)return;
  const go=()=>startBattle(e.party,{ent:e,boss:e.boss,mini:e.mini,final:e.final,chain:e.chain,song:e.song,...(e.bg?{bg:e.bg,fog:e.fog}:{})});
  {const pre=(e.pre||[]).concat(e.prex?e.prex():[]);if(pre.length)say(pre,go);else go()}
}
function relabel(){const cnt={},seen={};B.en.forEach(e=>cnt[e.t]=(cnt[e.t]||0)+1);
  B.en.forEach(e=>{seen[e.t]=(seen[e.t]||0)+1;if(e.label)return;e.label=GR(ET[e.t].name)+(cnt[e.t]>1||ET[e.t].name==='laftrache'&&B.en.length>1?' '+'ABCDE'[seen[e.t]-1]:'')})}
function progK(){const F=S.flags||{};return ['ngen','ngen2','ngen3','ngen4','ngen5'].filter(k=>F[k]).length+(F.won?1:0)}
const YEWEN_KIN=['wenangkun','illkun','llukalfe','ayentufe','profe'];
const YEWEN_CALL={wenangkun:['la pena que se queda callada. Despiértala (nepe-).','the sorrow that keeps quiet. Wake it (nepe-).'],
  illkun:['la rabia de que te hagan callar. Arde: enfríala (wütre-) o cálmala (llako-).','the rage at being silenced. It burns: cool it (wütre-) or calm it (llako-).'],
  llukalfe:['el miedo que se agranda. Es altísimo: hazlo retroceder (wüñotreka-).','the fear that grows bigger. It towers: make it step back (wüñotreka-).'],
  ayentufe:['la burla del patio. Se esconde entre la gente: hazlo salir (tripa-).','the schoolyard mockery. It hides in the crowd: make it come out (tripa-).'],
  profe:['la escuela que prohibió la lengua. Su regla es dura como piedra: quiébrala (trafo-).','the school that banned the language. Its rule is hard as stone: break it (trafo-).'],
  ngoysum:['el gran olvido en persona, que vuelve cuando la palabra se te escapa. Te roba las palabras: ¡háblale fuerte!','the great forgetting itself, back because the word slipped away. It steals your words: speak to it loudly!']};
/* (Replaced on Dec 7 by balance(), below mkEnemy; lvGap is no longer called.) Nov 29: enemies scale up with the hero, to an extent. Each region has the level a player usually reaches it at;
   for every level above that the wekufü get +3% newen, +2.5% strength and shrug off 1.5% more of your damage
   (capped at +60%, +50% and 30%; bosses half as much). Not in weichafe mode (it has its own scaling) or the tutorial. */
const REGLV={lafkenche:4,nagche:10,pewenche:15,williche:20,puelmapu:24,ngoyman:28,chumpall:29,santiago:31,ngoyun:33};
function lvGap(t){if(S.hm||typeof M==='undefined'||!M||REGLV[M.region]==null)return 0;return Math.max(0,S.lvl-REGLV[M.region])*(ET[t].boss?.5:1)}
function eRed(e,d){return e&&e.dr?Math.max(1,Math.round(d*(1-e.dr))):d}
function mkEnemy(t){const sc=mkEnemy0(t),bl=balance(t);if(bl){sc.hp=sc.max=Math.max(1,Math.round(sc.max*bl.hm*(LONGF&&!ET[t].boss?lfHP():1)));sc.am=bl.dm}
  const bl2=ET[t].boss&&!S.hm&&S.bossLoss&&S.bossLoss[t];if(bl2)sc.hp=sc.max=Math.max(1,Math.round(sc.max*(1-.1*bl2)));   /* Dec 16: easier after each loss (gameover.js) */
  return sc}
/* Dec 7 (Brandon: easier for beginners, not a walkover once you have every heart and secret). Replaces the Nov 29
   level-gap rule. The wekufü are measured against the hero this region expects (its usual level, plus the hearts and
   weapon a player normally has by then) and against the hero who actually walks in:
   · their hits scale with your newen: a hero with fewer hearts than expected takes smaller hits (down to ×0.6),
     one with every heart and secret takes bigger ones (up to ×1.5), so a hit costs about the same share of your newen;
   · their own newen scales with your strength (×0.75 to ×1.5), so fights take about as many turns.
   Bosses move half as far, the tutorial and weichafe mode (which has its own scaling) are left alone. */
/* Dec 7 (Brandon): the middle regions' ordinary wekufü fell in one or two hits even for a player on the expected
   level, so they get more newen; this brings an on-curve fight to about two turns, like Lafkenche and Ngoyman mapu. */
const REGHP={nagche:1.6,pewenche:1.6,williche:1.3,puelmapu:1.6};
function regExp(){if(typeof M==='undefined'||!M||REGLV[M.region]==null)return null;
  const L=REGLV[M.region],k=progK();return{hp:24+HPQ*(L-1)+4*k,atk:5+(L-1)+(k>=1?3:0)}}
/* Dec 11 (Brandon: levelling and hearts had little consequence). The rule above compensated fully in both directions, so
   every level and heart gained was cancelled out. Now: below the hero the region expects, the wekufü still soften a lot
   (a little less than before); above it they grow back only partly (ratio^0.35, at most ×1.2), so extra hearts and
   strength are felt as shorter fights and smaller bites. Ordinary wekufü also bite harder (×1.3) so a fight's hits and
   a wrong answer's free turn cost real newen; bosses, the tutorial, the arena and weichafe are unchanged by that. */
const ORDHIT=1.3;   // Dec 11: parked, not used in the live game (see docs/ideas/kimun-piwke.md)
/* Dec 11 (Brandon: test before it goes in the game): the long-fights trial, MAESTRO copy only, switched in the Maestro menu.
   Ordinary wekufü get LF_HP times their newen so an on-curve fight lasts two to three rounds and strength shortens it;
   their bite goes back to ×1 because the extra rounds already cost newen. The players' copy never sets LONGF. */
const LF_HPR={lafkenche:1.5,nagche:1.8},LF_HP=2.2,LF_HIT=1.0;let LONGF=false;   // Dec 11: parked (Brandon); switch it on in the Maestro menu to try it   // the first two lands get less, so a beginner is not worn down
const lfHP=()=>(typeof M!=='undefined'&&M&&LF_HPR[M.region])||LF_HP;
function balance(t){if(S.hm)return null;const X=regExp();if(!X)return null;
  const bs=ET[t].boss?.5:1;
  if(!LONGF){   // Dec 11 (Brandon): the live game keeps the Dec 7 rule (full compensation both ways); the asymmetric rule below is parked with the long-fights trial
    const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
    const dm=Math.pow(cl(maxHP()/X.hp,.6,1.5),bs),hm=Math.pow(cl(atk()/X.atk,.75,1.5),bs)*(ET[t].boss?1:(REGHP[M.region]||1));
    return{dm:+dm.toFixed(3),hm:+hm.toFixed(3)}}
  const f=(r,lo,hi,eo)=>r<1?Math.max(lo,Math.pow(r,.8)):Math.min(hi,Math.pow(r,eo||.35));
  const dm=Math.pow(f(maxHP()/X.hp,.6,1.2),bs),hm=Math.pow(f(atk()/X.atk,.75,1.2,.15),bs)*(ET[t].boss?1:(REGHP[M.region]||1));
  return{dm:+dm.toFixed(3),hm:+hm.toFixed(3)}}
function mkEnemy0(t){const k=progK(),bs=ET[t].boss?.5:1,hp0=Math.round(ET[t].hp*(1+.07*k*bs)*(S.hm?1+(heroMul()*Math.max(1,atk()/heroExp().atk)-1)*(ET[t].boss?.75:1):1));return{t,hp:hp0,max:hp0,gr:0,sl:0,hit:0,dead:false,fadeT:0,fear:0,stun:0,tall:t==='witranalwe'||ET[t].tower?1:0,armor:ET[t].armor?1:0,burn:ET[t].fire?1:0,hidden:ET[t].hide?1:0,dreaming:ET[t].dream?1:0,dreamT:0,down:0,seals:ET[t].seals?ET[t].seals.slice():null}}
function startBattle(party,o){o=o||{};const bwx=(typeof wxNow==='function'&&M)?wxNow():null;
  let snap=null;try{snap=document.createElement('canvas');snap.width=LW;snap.height=LH;const sg=snap.getContext('2d');sg.imageSmoothingEnabled=false;sg.drawImage(cv,0,0,LW,LH)}catch(e){snap=null}
  if(typeof stopAmb==='function')stopAmb();
  if(typeof playAmb==='function'&&(M.urban||M.bg==='metro')){playAmb(typeof wxAmbKey==='function'&&wxKey()?wxAmbKey():ambFor(M.bg));ambVol(.2)}   // the city keeps going, quieter, under the fight
  mode='battle';banner.style.display='none';held.up=held.down=held.left=held.right=0;
  const vph={day:'day',dusk:'dusk',night:'night',dawn:'dusk'}[typeof dayPhase==='function'?dayPhase().name:'day'],mbg=o.bg||M.bg,mfog=o.bg?o.fog:M.fog,bgv=(typeof PAINTBG!=='undefined'&&PAINTBG[mbg+'@'+vph])?mbg+'@'+vph:mbg;   // the city backdrops are painted for each time of day
  B={wx:bwx,snap,wipe:snap?22:0,en:party.map(mkEnemy),o,tele:false,teleHint:false,shake:0,area:(mfog&&mbg!=='fjord'?'fog:':'')+bgv,turn:0,cursor:null,pops:[],parts:[],flash:0,red:0,intro:24,blocked:null,rush:null,shownHP:S.hp};
  if(M&&M.region==='santiago'&&!S.roots.includes('nagtu'))for(const e of B.en)if(ET[e.t]&&ET[e.t].fly)e.gr=999;   // Dec 18: in the city the fliers stay within reach without nagtu- (the blocks boss too)
  if(o.tut){B.en[0].hp=B.en[0].max=20}
  relabel();sfx('enc');if(snap)sfx('swirl');playSong(o.song||(o.final?'ngoyFinal':rsong(o.boss?'boss':'battle')));
  const alive=B.en.length,bt=party.find(t=>ET[t].boss);
  if(bt&&o._retry){o._retry=0;return battleMenu()}   // Dec 18 (battle review): «Ka rupa weichayan» goes straight back to the fight
  if(bt){const bn=ET[bt].name;say([L('','Wefürkey '+bn+'!','¡Apareció '+bn+'!',bn+' appeared!')],battleMenu);return}
  const grp=[];for(const t of party){const g=grp.find(x=>x.t===t);if(g)g.n++;else grp.push({t,n:1})}
  const jn=(a,k)=>a.length<2?a[0]:a.slice(0,-1).join(', ')+' '+k+' '+a[a.length-1];
  const mw=jn(grp.map(g=>numW(g.n)+' '+ET[g.t].name),'ka'),NW=(n,l)=>(l==='pt'?['','um','dois','três','quatro','cinco','seis']:l==='en'?['','a','two','three','four','five','six']:['','un','dos','tres','cuatro','cinco','seis'])[n]||String(n),enA=(n,w)=>n===1&&/^[aeiouü]/i.test(w)?'an':NW(n,'en'),me=jn(grp.map(g=>NW(g.n,S.gloss)+' '+ET[g.t].name),S.gloss==='pt'?'e':'y'),mn=jn(grp.map(g=>enA(g.n,ET[g.t].name)+' '+ET[g.t].name),'and');
  const vb=alive===1?'Wefi':alive===2?'Wefingu':'Wefingün';
  const stL=ordStates(o);
  say([L('',vb+' '+mw+'!',(alive>1?'¡Aparecieron ':'¡Apareció ')+me+'!',mn[0].toUpperCase()+mn.slice(1)+(alive>1?' appeared!':' appeared!'))].concat(stL?[stL]:[]),battleMenu);
}
const aliveE=()=>B.en.filter(e=>!e.dead);
/* Dec 18 (battle review, open item; like the FF V/VI weakness design): about one ordinary group in three brings a state,
   so a fight is decided by choosing the word that fits, not by the same blow every time. Only a state the player can
   already undo: a stone crust (trafo-), the fog (tripa-, or the lightning nagpe llüfke), a grey dream (nepe-, or the
   thunder). Never on bosses, minis, the tutorial, the arena, the hard areas or a group that already has one. */
/* Dec 18 (battle review, open item): «Kiñe dungun», one word for a fight far below the hero. In an ordinary fight where
   the hero is 5 or more levels above the land, a chip offers it before the first command: one correct ★ order to all of
   them (Kom with the right ending, or -nge to a lone one) ends the fight. The language input stays; the rounds go. */
function kdOK(){const o=B&&B.o;if(!o||o.boss||o.mini||o.tut||o.arena||o.final||o.chain||B.turn>0||B.kdUsed||B.kd||B.epu||S.hm)return false;
  if(!M||REGLV[M.region]==null||(M.g&&/difícil/.test(M.g.es||'')))return false;if(S.lvl<REGLV[M.region]+5)return false;
  return aliveE().every(e=>!ET[e.t].boss&&!ET[e.t].mini&&!(ET[e.t].fly&&e.gr<=0)&&!e.hidden&&!e.dreaming&&!e.tall&&!e.armor&&!(e.seals&&e.seals.length))}
function ordStates(o){if(o.boss||o.mini||o.tut||o.arena||o.final||o.chain||!B||!B.en.length)return null;
  if(M&&M.g&&/difícil/.test(M.g.es||''))return null;
  if(B.en.some(e=>e.armor||e.hidden||e.dreaming||e.tall||ET[e.t].boss||ET[e.t].mini))return null;
  if(Math.random()>=1/3)return null;const has=r=>S.roots.includes(r),c=[];
  if(has('trafo'))c.push('armor');if(has('tripa')||has('nag'))c.push('hidden');if(has('nepe')||has('tralkantu'))c.push('dreaming');
  if(!c.length)return null;const st=c[rnd(c.length)],e=B.en[rnd(B.en.length)];e[st]=1;e.addSt=st;
  if(st==='armor')return N(e.label+' trae una coraza de piedra: los golpes le rebotan.',e.label+' wears a stone crust: blows bounce off it.');
  if(st==='hidden')return N(e.label+' se esconde en la niebla: no lo ves.',e.label+' hides in the fog: you cannot see it.');
  return N(e.label+' camina dormido, perdido en un sueño gris.',e.label+' walks in its sleep, lost in a grey dream.')}
function bossBlock(e){const T=ET[e.t];if(!T.boss)return false;if(e.down||e.sl||e.stag||e.dreaming||e.hidden||e.hp<=0)return false;
  if(e.parry){e.parry=0;return true}
  return Math.random()<(T.blk||.22)+(S.hm?.08:0)}
const quizPend=e=>!!B&&ET[e.t].boss&&!B.qok&&!/^ngoyman[1-4]$/.test(e.t)&&!(B.o.chain==='llufu'&&e.t!=='llufu5');
function battleMenu(){
  if(B&&B.ngenA&&!B.ngenA.done)return;
  if(B&&B.defA&&!B.defA.done)return;
  if(B&&B.o.tut&&tutStep())return;
  if(B&&B.lanPending){const le=B.lanPending;B.lanPending=null;if(!le.dead)return lanKewun(le)}
  if(B&&B.llawPending){const le=B.llawPending;B.llawPending=null;if(!le.dead&&le.hp>0)return llawKewun(le)}
  const en=S.gloss==='en';B.cursor=null;
  /* Dec 15 (playtest feedback): the first time a flier or a sleepwalker shows up, Kuku says how to deal with it
     before the first turn (once per kind, per save); after a blow that cannot land, the next root menu shows
     the word to use («Vuela → nagtu-», «Duerme → nepe-»), the same way the ending menu shows «Kom · epu (2) → -mu». */
  if(!B.o.tut&&!B.tipDone){B.tipDone=1;const ak=aliveE(),ls=[],F=S.flags;
    if(!F.tipFly&&S.roots.includes('nagtu')&&ak.some(e=>ET[e.t].fly&&e.gr<=0)){F.tipFly=1;
      spotNext(o=>o.v==='r:nagtu',{es:'nagtu-: «bajar», que baje al suelo',en:'nagtu-: "come down", to the ground'});
      ls.push(L('Kuku','Nagtu-!','«Ese vuela: tus golpes no lo alcanzan allá arriba. Primero dile que baje: nagtu-. Ya en el suelo, pégale.»','"That one flies: your blows will not reach it up there. First tell it to come down: nagtu-. Once it is on the ground, hit it."'))}
    if(!ls.length&&!F.tipDream&&S.roots.includes('nepe')&&ak.some(e=>e.dreaming)){F.tipDream=1;
      spotNext(o=>o.v==='r:nepe',{es:'nepe-: «despertar»',en:'nepe-: "wake up"'});
      ls.push(L('Kuku','Nepe-!','«Ese duerme caminando: mientras sueñe, tus golpes se pierden. Primero despiértalo: nepe-. Después pégale.»','"That one sleeps as it walks: while it dreams, your blows are lost. First wake it: nepe-. Then hit it."'))}
    if(!ls.length&&!F.tipLef&&!B.o.boss&&!B.o.mini&&!B.o.arena){F.tipLef=1;
      spotNext('🏃',{es:'Huir: escapar de esta pelea',en:'Run: get away from this fight'});
      ls.push(L('Kuku','Lef!','«Si una pelea no te conviene, toca «🏃 Huir», arriba: casi siempre puedes escaparte. De los jefes no se huye.»','"If a fight is not worth it, tap «🏃 Run» up top: you can almost always get away. You cannot run from bosses."'))}
    if(!ls.length&&!F.tipEpu&&!B.o.boss&&(S.sp||0)>=SPMAX&&S.roots.filter(r=>KW_DMG[r]).length>=2){F.tipEpu=1;   // Dec 18: Epu dungun
      spotNext('Newen',{es:'Newen → Epu dungun: dos órdenes seguidas',en:'Newen → Epu dungun: two commands in a row'});
      ls.push(L('Kuku','Epu dungun!','«Con tu newen lleno puedes decir dos órdenes seguidas: toca «Newen» y luego «Epu dungun». Si la segunda es otra palabra ★, pega más fuerte.»','"With your newen full you can say two commands in a row: tap «Newen», then «Epu dungun». If the second is a different ★ word, it hits harder."'))}
    if(ls.length){persist();B.tipShown=1;return say(ls,battleMenu)}}   // Dec 17 (evaluation): one tip per fight, the rest come in later fights
  let rmh;if(B.hintRoot){const hr=B.hintRoot;B.hintRoot=0;
    if(S.roots.includes(hr)&&aliveE().some(e=>hr==='nagtu'?ET[e.t].fly&&e.gr<=0:e.dreaming)){
      const w=hr==='nagtu'?(en?'It flies':S.gloss==='pt'?'Voa':'Vuela'):(en?'Sleepwalking':S.gloss==='pt'?'Dorme':'Duerme');
      rmh='<span class="endhint">'+w+' → '+ROOTS[hr].m+'</span>'}}
  if(B.o.tut&&!B.tut.r){B.tut.r=1;spotNext(o=>o.v==='r:amutu',{es:'amutu- · «irse»: dile que se vaya',en:'amutu- · "go away": tell it to leave'},true);return say([L('Kuku','Amutu- pingey.','"amutu- quiere decir «irse de aquí». Es la primera raíz de tu chillka. Elígela."','"amutu- means «go away from here». It is the first root in your chillka. Choose it."')],battleMenu)}
  /* Dec 8: the roots are the first menu (no «Dungun» step); -kil- is a switch on the same screen */
  if(B.kd)rmh='<span class="endhint">Kiñe dungun → ★ · '+(aliveE().length>1?'Kom':'-nge')+'</span>';
  if(B.epu)rmh='<span class="endhint">Epu dungun · '+(B.epu.step===1?'1':'2')+'/2</span>';
  const sky=B.sky||0,kil=!!B.kilOn,rm=r=>kil?ROOTS[r].m.replace(/-$/,'kil-'):ROOTS[r].m;
  if(kwTeachKutran())return;
  const ropts=S.roots.filter(r=>ROOTS[r]).map(r=>({m:(KW_DMG[r]&&!kil?'★ ':'')+rm(r),g:G(ROOTS[r])+(ROOTS[r].imp&&sky>0?'  ☁'+sky:''),v:'r:'+r}));   // ★ = it does damage (Dec 17)
  if(!kil)ropts.sort((a,b)=>(KW_DMG[b.v.slice(2)]?1:0)-(KW_DMG[a.v.slice(2)]?1:0));   // and those come first, so on a phone they show without scrolling
  const opts=[...(B.lanBoon?[{m:'Epu wiño!',g:en?'Gift of the lof: a double wiño strike, no newen needed (this turn only)':'Regalo del lof: doble golpe de wiño, sin gastar newen (solo este turno)',v:'ww'}]:[]),
    ...(typeof lkOpts==='function'?lkOpts():[]),   // Lan Kewün's virtue phrases, only in that fight
    ...ropts];
  /* the other actions are a row of small buttons above the roots, so they never scroll out of reach (keys: K -kil-, S Newen, I Chemkün, T Trutruka, F Lef) */
  /* Dec 16 (playtest feedback): «Ka rupa» (same verb again) lives in this fixed row, so the root list never shifts under the player's finger */
  const rep=kaRupaFull();const chips=[...(B.last?[{m:'Ka rupa: '+(rep?rep+'!':ROOTS[B.last.r].m.replace('-','')+(B.last.k?'kil':'')+'-'),t:en?'Once more (same verb)':'Otra vez (el mismo verbo)',v:'again',key:'a'}]:[]),...(S.runes.includes('kil')?[{m:kil?'-kil- ✓':'-kil-',t:kil?(en?'On: "don\'t...!" (tap to remove)':'Activado: «¡no...!» (toca para quitarlo)'):(en?'Add "don\'t...!" to the next command':'Agregar «¡no...!» a la próxima orden'),v:'kil',key:'k',on:kil}]:[]),
    ...(kdOK()?[{m:'Kiñe dungun',t:en?'One ★ command to all of them ends this easy fight':'Una orden ★ a todos termina esta pelea fácil',v:'kd',key:'q'}]:[]),
    {m:'Newen '+(S.sp||0)+'/'+SPMAX,t:en?'Special ability':'Habilidad especial',v:'s',key:'s',dis:(S.sp||0)<2},
    {m:'Chemkün',t:en?'Items':'Cosas',v:'i',key:'i'},
    ...(S.gear.trutruka?[{m:'Trutruka',t:en?'Blow the horn: stuns all (once per fight)':'Tocar la trutruka: aturde a todos (1 vez por pelea)',v:'t',key:'t',dis:!!B.trut}]:[]),
    {m:en?'🏃 Run':'🏃 Huir',t:en?'Run away (Lef!)':'Huir (¡Lef!)',v:'r',key:'f'}];   // Dec 17 (evaluation): not «Lef», which is now also the root ★ lef-
  battleMenu.help=0;B.skipT=0;
  if(kdOK()&&!S.flags.tipKd){S.flags.tipKd=1;spotNext('Kiñe dungun',{es:'Kiñe dungun: una orden ★ a todos y se van',en:'Kiñe dungun: one ★ command to all and they leave'})}   // Dec 18: first time the quick resolve is offered
  else   if(B.last&&!B.o.tut&&!S.flags.tipRupa){S.flags.tipRupa=1;spotNext('Ka rupa',{es:'Ka rupa: otra vez el mismo verbo',en:'Ka rupa: the same verb again'})}   // Dec 17: first time the shortcut appears
  const go=v=>{
    if(v&&String(v).indexOf('lkv:')===0)return lkVirtue(+String(v).slice(4));
    if(v&&String(v).indexOf('r:')===0){const r=v.slice(2);
      if(battleMenu.help){battleMenu.help=0;return say(rootHelpLines(r),battleMenu)}   // "?" armed: show the root instead of using it
      if(ROOTS[r].imp&&(B.sky||0)>0){sfx('bad');return say([N('El cielo descansa: todavía no puedes pedirle nada. ☁ '+B.sky+(B.sky===1?' turno más.':' turnos más.'),'The sky is resting: you cannot call on it yet. ☁ '+B.sky+(B.sky===1?' more turn.':' more turns.'))],battleMenu)}
      if(B.lanBoon)B.lanBoon=0;const k=B.kilOn?1:0;B.kilOn=0;return pickTarget(r,k)}
    if(v==='kil'){B.kilOn=!B.kilOn;sfx('move');return battleMenu()}
    if(v==='kd'){B.kd=1;B.kdUsed=1;sfx('move');return battleMenu()}
    if(v!=='ww')B.lanBoon=0;
    if(v==='ww'){B.lanBoon=0;const tg=aliveE().find(x=>/^ngoyman/.test(x.t))||aliveE()[0];return doSpecial('wino2',tg)}
    if(v==='again'){if(kaRupaFull())resolve(B.last.r,B.last.k,B.last.tg,B.last.ei);else pickTarget(B.last.r,B.last.k)}   // Dec 18: same count, same target: the whole word again
    else if(v==='s')pickSpecial();
    else if(v==='t'){B.trut=1;sfx('trut');
      const ls=[L('','Trutruka!','¡El sonido largo de la trutruka retumba por todas partes!','The long blast of the trutruka booms all around!')];
      for(const e of aliveE()){const T=ET[e.t];e.fear=Math.max(e.fear,2);if(!T.boss)e.stun=1}
      ls.push(N('Los wekufü se tapan los oídos: pierden su turno y quedan asustados. Los más grandes solo se asustan.','The wekufü cover their ears: they lose their turn and are left scared. The biggest ones are only scared.'));
      return say(ls,enemyPhase)}
    else if(v==='i')choose({es:'Chemkün',en:'Items'},itemOpts().concat([{m:en?'Back':'Volver',v:'x'}]),k=>{if(!k||k==='x')return battleMenu();const l=useItem(k);say([l],enemyPhase)},true);
    else if(v==='r'&&B.o.tut){return say([L('Kuku','Petu, '+nm()+'!','¡Todavía no, '+nm()+'! Primero aprende a hablarles. (En las peleas normales, «Lef» sirve para huir; de los jefes no se puede huir.)','Not yet, '+nm()+'! First learn to speak to them. (In ordinary fights «Lef» lets you run away; you cannot run from bosses.)')],battleMenu)}
    else if(v==='r'&&B.o.arena){return say([L('','Lef!','Sales del Weichawe.','You leave the Weichawe.')],()=>endBattle('flee'))}
    else if(v==='r'){if(B.o.boss||B.o.mini){sfx('bad');return say([N('¡No puedes huir de esta pelea!','You cannot run from this fight!')],battleMenu)}
      if(Math.random()<.8)return say([L('','Lef!','Huyes corriendo.','You run away.')],()=>endBattle('flee'));
      sfx('bad');say([N('¡No pudiste escapar!','You could not get away!')],enemyPhase)}
  };
  choose({mh:rmh,es:'Elige una raíz para hablarles. (Hay '+aliveE().length+')',en:'Choose a root to speak to them. ('+aliveE().length+' left)'},opts,go,false,false,(i,o)=>{battleMenu.sel=o&&String(o.v).indexOf('r:')===0?o.v.slice(2):null});
  const row=document.createElement('div');row.className='bchips';const t0=performance.now();
  const fire=c=>{if(c.dis||!active||active.kind!=='menu')return;menu.style.display='none';active=null;if(c.v!=='kil')sfx('ok');go(c.v)};
  for(const c of chips){const bt=document.createElement('button');bt.className='hc'+(c.on?' on':'');bt.textContent=c.m;bt.title=c.t+' ('+c.key.toUpperCase()+')';if(c.dis)bt.disabled=true;
    bt.addEventListener('pointerdown',()=>{bt._pd=performance.now()});bt.onclick=e=>{e.stopPropagation();if(active&&active.ok&&active.ok(bt._pd||0))fire(c)};row.appendChild(bt)}
  menu.insertBefore(row,menu.querySelector('.list'));   // between the prompt and the roots, so it is never scrolled or squeezed out of view
  if(active)active.bkeys=k=>{const c=chips.find(x=>x.key===k);if(c){fire(c);return true}return false};
  const f0=opts.find(o=>!o.dis);battleMenu.sel=f0&&String(f0.v).indexOf('r:')===0?f0.v.slice(2):null;
  if(typeof rootHelpBtn==='function'&&ropts.length)rootHelpBtn(()=>battleMenu.sel,battleMenu,on=>{battleMenu.help=on?1:0});
}
addEventListener('keydown',e=>{if(e.repeat||!active||!active.bkeys||e.ctrlKey||e.metaKey||e.altKey)return;if(active.bkeys(e.key.toLowerCase()))e.preventDefault()},true);
/* the kuku's guided first fight (o.tut): she steps in at each new idea */
function tutStep(){
  const T=B.tut||(B.tut={});const k=(es,en,m)=>L('Kuku',m||'',es,en);
  if(!T.a){T.a=1;return say([
    k('"Mira: un laftrache, un wekufü chico. A los wekufü no se les pega con los puños: se les habla, en mapudungun."','"Look: a laftrache, a small wekufü. You do not hit wekufü with your fists: you speak to them, in Mapudungun."','Adkintunge!'),
    k('"En cada turno eliges qué hacer. Elige una raíz de tu chillka y arma una orden con tus palabras."','"Each turn you choose what to do. Choose a root from your chillka and build a command with your words."')],battleMenu),true}
  if(B.turn>=1&&!T.b&&aliveE().length===1){T.b=1;const ne=mkEnemy('laftrache');B.en.push(ne);relabel();sfx('enc');return say([
    (B.tut.spotK=1,k('"¡Mira, viene otro! Ahora son epu, dos."','"Look, another one is coming! Now there are epu, two."','Ka kiñe laftrache!')),
    k('"Puedes hablarle a uno solo, y le pega más fuerte. O elegir «Kom» y hablarles a los dos juntos: más suave, pero a los dos. Para dos, la terminación es -mu."','"You can speak to just one, and it hits harder. Or choose «Kom» and speak to both together: softer, but to both. For two, the ending is -mu."')],battleMenu),true}
  if(T.b&&!T.c&&S.hp<maxHP()){T.c=1;spotNext('Chemkün',{es:'Chemkün: tus cosas (un maki te devuelve piwke)',en:'Chemkün: your things (a maki gives back piwke)'});return say([
    k('"¡Ay! Te alcanzó. Cuida tus piwke, esos corazones de arriba: si se acaban, pierdes la pelea."','"Ouch! It got you. Watch your piwke, those hearts up top: if they run out, you lose the fight."','Adkintufinge mi pu piwke!'),
    k('"Si te pegan mucho, abre «Chemkün», tus cosas, y come un maki (maqui): te devuelve piwke. Junto a cada kütral te recuperas entero."','"If they hit you a lot, open «Chemkün», your things, and eat a maki (maqui): it gives you piwke back. By every kütral you recover completely."')],battleMenu),true}
  if(!T.d&&(S.sp||0)>=2){T.d=1;spotNext('Newen',{es:'Newen: el golpe de wiño, pega el triple',en:'Newen: the wiño strike, triple damage'});return say([
    k('"Cada orden bien dicha carga tu newen: la barrita verde. Con dos, ya puedes usar «Newen»: el golpe de wiño pega el triple."','"Every command said correctly charges your newen: the little green bar. With two you can already use «Newen»: the wiño strike hits three times as hard."','Newentuleimi!')],battleMenu),true}
  return false}
/* Dec 18 (battle review; like FFVI's cursor memory): Ka rupa repeats the whole command, ending included, while the
   number of wekufü it spoke to is the same; when the count changes it asks for target and ending again. */
function kaRupaFull(){const l=B&&B.last;if(!l||l.tg==null||!l.form)return null;const al=aliveE();
  if(l.tg==='all'){if(al.length!==l.n)return null}else{const e=B.en[l.tg];if(!e||e.dead||e.hp<=0||al.length!==l.n)return null}
  return l.form}
function pickRoot(){battleMenu()}   // Dec 8: the root list is now the battle menu itself
function pickTarget(r,k){
  const en=S.gloss==='en',al=aliveE(),base=r+(k?'kil':'');
  if(ROOTS[r].imp)return resolve(r,k,'all',endFor(al.length));
  const BK={m:'‹ '+(en?'Back':'Volver'),g:en?'choose another verb':'elegir otro verbo',v:'back'};   // Dec 17 (playtest): a visible way back after a mistaken tap
  if(al.length===1)return pickEnd(r,k,B.en.indexOf(al[0]));
  const opts=[{m:'Kom · '+al.length,g:en?'all of them (collective)':'todos (colectivo)',v:'all'}].concat(al.filter(e=>!(e.hp<=0&&quizPend(e))).map(e=>({m:e.label,g:en?'just this one (individual)':'solo este (individual)',v:B.en.indexOf(e)}))).concat([BK]);   // Dec 18: a staggering boss is not a target of its own
  if(B.o.tut&&B.tut.spotK){B.tut.spotK=0;spotNext(o=>o.v==='all',{es:'Kom: a los dos juntos',en:'Kom: both of them together'},true)}
  choose({m:base+'-___',es:'¿A quién le hablas? ¿A todos juntos o a uno solo?',en:'Who are you speaking to? All of them together, or just one?'},opts,v=>{
    if(v===null||v==='back'){B.cursor=null;return pickRoot()}pickEnd(r,k,v)},true,false,(i,o)=>{B.cursor=o.v});
  backChip(()=>{B.cursor=null;pickRoot()});
}
/* Dec 17 (evaluation): on a phone the «‹ Volver» at the end of a list can sit below the fold, so it is also a button in the fixed row */
function backChip(fn){if(!active||active.kind!=='menu'||!matchMedia('(pointer:coarse)').matches)return;const en=S.gloss==='en';
  const row=document.createElement('div');row.className='bchips';const bt=document.createElement('button');bt.className='hc';bt.textContent='‹ '+(en?'Back':'Volver');
  bt.addEventListener('pointerdown',()=>{bt._pd=performance.now()});bt.onclick=e=>{e.stopPropagation();if(active&&active.kind==='menu'&&active.ok&&active.ok(bt._pd||0)){menu.style.display='none';active=null;sfx('ok');fn()}};
  row.appendChild(bt);menu.insertBefore(row,menu.querySelector('.list'))}
function pickEnd(r,k,tg){
  const en=S.gloss==='en',base=r+(k?'kil':''),coll=tg==='all',n=coll?aliveE().length:1;B.cursor=tg;
  if(B.o.tut&&!B.tut['e'+n]){B.tut['e'+n]=1;B.tut.spotE=n;const one=n===1;
    return say([L('Kuku',one?'Kiñe: amutunge.':'Epu: amutumu.',one?'"Le hablas a uno solo: '+base+'-nge. La terminación dice a cuántos les hablas."':'"Les hablas a los dos juntos: '+base+'-mu. Si fueran tres o más: -mün."',one?'"You are speaking to just one: '+base+'-nge. The ending says how many you are speaking to."':'"You are speaking to the two together: '+base+'-mu. If there were three or more: -mün."')],()=>pickEnd(r,k,tg))}
  const hint=S.hints?[en?'to one':'a uno',en?'to two':'a dos',en?'to three or more':'a tres o más']:['','',''];
  const who=coll?{es:'Les hablas a todos juntos. ¿Cuántos son?',en:'You are speaking to all of them together. How many are there?'}:{es:'Le hablas solo a '+B.en[tg].label+'.',en:'You are speaking only to '+B.en[tg].label+'.'};
  /* Dec 14 (playtest feedback): after a wrong ending, the next ending menu keeps the rule in view: «Kom · epu (2) → -mu» */
  let mh;if(B.hintEnd){B.hintEnd=0;const NW=['','kiñe','epu','küla','meli','kechu','kayu','regle','pura','aylla','mari'],nw=NW[n]||String(n),e=ENDS[endFor(n)];
    mh='<span class="endhint">'+(coll?'Kom · ':'')+nw+' ('+n+') → -'+e+'</span>'}
  if(B.o.tut&&B.tut.spotE===n){B.tut.spotE=0;const e=endFor(n);spotNext(o=>o.v===e,n===1?{es:'-nge: a uno solo',en:'-nge: to just one'}:{es:'-mu: a dos',en:'-mu: to two'},true)}
  choose({mh,m:base+'-___',es:who.es,en:who.en},ENDS.map((e,i)=>({m:'-'+e,g:hint[i],v:i})).concat([{m:'‹ '+(en?'Back':'Volver'),g:'',v:'back'}]),i=>{
    if(i===null||i==='back'){if(aliveE().length===1){B.cursor=null;return pickRoot()}return pickTarget(r,k)}resolve(r,k,tg,i)},true);
  backChip(()=>{if(aliveE().length===1){B.cursor=null;return pickRoot()}pickTarget(r,k)});
  void n;
}
const SPECIALS={
  kuruf:{m:'Kürüf',cost:3,es:'Viento: golpea fuerte a todos y baja a los que vuelan',en:'Wind: hits everyone hard and brings flyers down'},
  epu:{m:'Epu dungun',cost:3,es:'Dos órdenes en un turno (1 vez por pelea); la segunda, si es otra palabra ★, pega ×1.5',en:'Two commands in one turn (once per fight); the second, if another ★ word, hits ×1.5'},
  wino2:{m:'Epu wiño',cost:0,hide:1,es:'Dos golpes de wiño con el newen del lof',en:'Two wiño strikes with the lof\'s newen'},
  wino:{m:'Wiño',cost:2,es:'Golpe de wiño: daño triple a uno',en:'Wiño strike: triple damage to one'},
  lawen:{m:'Lawentun',cost:2,es:'Sanar: +2 piwke y quita la maldición',en:'Heal: +2 hearts and lifts the curse'},
  laww:{m:'Lawentuwün',cost:1,es:'Sanarse entero: recupera newen (cada uso sana 25% menos)',en:'Heal yourself whole: restores newen (each use heals 25% less)'}};
function spark(x,y,col,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=.6+Math.random()*1.6;B.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,t:30+rnd(15),col})}}
function pickSpecial(){
  const en=S.gloss==='en';
  choose({es:'Newen: '+(S.sp||0)+'/'+SPMAX+'. Cada orden bien dicha carga uno.',en:'Newen: '+(S.sp||0)+'/'+SPMAX+'. Every command said correctly charges one.'},
    Object.keys(SPECIALS).filter(k=>!SPECIALS[k].hide&&(k!=='laww'||S.flags.lawW)&&(k!=='epu'||(S.roots.filter(r=>KW_DMG[r]).length>=2&&!B.epuUsed))).map(k=>({m:SPECIALS[k].m+' · '+SPECIALS[k].cost,g:G(SPECIALS[k]),v:k,dis:(S.sp||0)<SPECIALS[k].cost})).concat([{m:en?'Back':'Volver',v:'x'}]),k=>{
    if(!k||k==='x')return battleMenu();
    if(k==='epu'){S.sp-=SPECIALS.epu.cost;B.epu={step:1};B.epuUsed=1;   /* once per fight */sfx('lvl');B.flash=8;return say([N('Epu dungun: dos órdenes seguidas. Elige la primera.','Epu dungun: two commands in a row. Choose the first.')],battleMenu)}
    if(k==='wino'){const al=aliveE();if(al.length===1)return doSpecial(k,al[0]);
      return choose({es:'¿A cuál?',en:'Which one?'},al.map(e=>({m:e.label,v:B.en.indexOf(e)})),i=>{B.cursor=null;if(i===null)return pickSpecial();doSpecial(k,B.en[i])},true,false,(i,o)=>{B.cursor=o.v})}
    doSpecial(k)},true);
}
function doSpecial(k,tgt){
  const sp=SPECIALS[k];S.sp-=sp.cost;B.cursor=null;const fx=[],fxe=[];let targets=[];
  const head=L(S.name,sp.m+'!',G(sp),G(sp));head.fx=()=>{sfx('cast');B.flash=12;B.shake=8};
  if(k==='laww'){const pct=Math.max(25,100-25*(S.lawuses||0));S.lawuses=(S.lawuses||0)+1;persist();
    const amt=Math.ceil(maxHP()*pct/100);S.hp=Math.min(maxHP(),S.hp+amt);
    fx.push('La palabra te recorre entera: recuperas el '+pct+'% de tu newen.'+(pct>25?' (La próxima vez sanará menos.)':''));
    fxe.push('The word runs through your whole body: you recover '+pct+'% of your newen.'+(pct>25?' (It will heal less next time.)':''));
    head.fx=()=>{sfx('heal');spark(60,30,'#aef2c0',24)}}
  else if(k==='lawen'){const hadK=S.kutran;S.hp=Math.min(maxHP(),S.hp+8);S.curse=0;S.kutran=0;fx.push('Recuperas dos piwke.'+(hadK?' El weda kutran te suelta.':''));fxe.push('You recover two hearts.'+(hadK?' The weda kutran lets you go.':''));head.fx=()=>{sfx('heal');spark(60,30,'#80ff90',16)}}
  else{targets=k==='wino'||k==='wino2'?[tgt]:aliveE();
    let burnT=0;for(const e of targets){if(e.hidden&&k!=='wino2'){fx.push(e.label+' está escondido en la niebla: no lo alcanzas.');fxe.push(e.label+' is hidden in the fog: you cannot reach it.');continue}if(k!=='wino2'&&bossBlock(e)){fx.push(e.label+' se cubre: ¡bloquea tu newen!');fxe.push(e.label+' guards: it blocks your newen!');continue}let d=k==='wino2'?(atk()*3+rnd(3))*2:k==='wino'?atk()*3+rnd(3):Math.round(atk()*1.5)+rnd(3);if(k!=='wino2'){if(e.tall)d=Math.max(1,Math.round(d/3));if(e.armor)d=Math.max(1,Math.round(d/2));if(ET[e.t].spres){d=Math.max(1,Math.round(d/2));fx.push(e.label+' resiste tu newen.');fxe.push(e.label+' resists your newen.')}}if(ET[e.t].thick)d=Math.max(1,Math.round(d/2));if(e.seals&&e.seals.length)d=Math.min(2,d);if(e.dreaming){B.hintRoot='nepe';d=Math.min(1,d);fx.push(e.label+' duerme caminando: hay que despertarlo.');fxe.push(e.label+' sleeps as it walks: it must be woken.')}if(e.down){d+=4;e.down=0}if(e.burn)burnT+=2;if(k==='kuruf'&&ET[e.t].fly)e.gr=3;d=eRed(e,d);e.pend=d;e.hp-=d;
      fx.push(e.label+' −'+d+(e.hp<=0?(quizPend(e)?' (se tambalea)':(B.o.chain==='llufu'&&ET[e.t].boss?' (cambia de forma)':' (se va)')):'')+'.');fxe.push(e.label+' −'+d+(e.hp<=0?(quizPend(e)?' (staggers)':(B.o.chain==='llufu'&&ET[e.t].boss?' (shifts form)':' (gone)')):'')+'.')}
    if(burnT){S.hp=Math.max(1,S.hp-burnT);fx.push('¡Te quemas! (−'+burnT+')');fxe.push('You get burned! (−'+burnT+')')}}
  const eff=N(fx.join(' '),fxe.join(' '));
  eff.fx=()=>{for(const e of targets){const p=epos(e);spark(p.x,p.y,k==='kuruf'?'#e8f4ff':'#ffd060',16);if(e.pend){e.hit=14;pop(p.x,p.y-10,'-'+e.pend,'#ffffff');sfx('hit');if(e.hp<=0&&!quizPend(e)){e.dead=true;e.fadeT=20}e.pend=0}}};
  say([head,eff],()=>{for(const e of targets)if(e.hp<=0&&!e.dead&&!quizPend(e)){e.dead=true;e.fadeT=20}bossSweep();if(!aliveE().some(x=>x.hp>0))return victory();enemyPhase()});
}
function epos(e){return{x:e.px||128,y:e.py||100}}
function pop(x,y,txt,col){B.pops.push({x,y,txt,col,t:50})}
/* trafo- ("break"): a shockwave, glowing cracks running across the wekufü, its stone crust bursting into shards and dust,
   and a big «TRAFO!»; bigger still when it really had a crust to break */
function trafoFx(e){const p=epos(e),brk=!!e.trB,cv=enemyCanvas(e.t,ET[e.t].bs,0),w=cv.width,h=cv.height;e.trB=0;
  B.trf=B.trf||[];const cr=[];for(let k=0;k<(brk?9:5);k++){const a=k/(brk?9:5)*6.28+Math.random()*.5,pts=[[0,0]];let x=0,y=0,len=(brk?.55:.35)*Math.max(w,h);
    for(let j=1;j<=5;j++){const r=len*j/5;x=Math.cos(a)*r+(Math.random()-.5)*6;y=Math.sin(a)*r*.8+(Math.random()-.5)*6;pts.push([x,y])}cr.push(pts)}
  B.trf.push({x:p.x,y:p.y,t:0,brk,w,h,cr});
  B.flash=brk?16:10;B.shake=brk?20:10;e.hit=brk?26:16;sfx('shatter');if(brk)setTimeout(()=>sfx('hit'),90);
  const n=brk?46:18;for(let i=0;i<n;i++){const a=Math.random()*6.28,v=(brk?1.6:1)+Math.random()*(brk?3.4:2);
    B.parts.push({x:p.x+(Math.random()-.5)*w*.4,y:p.y+(Math.random()-.5)*h*.4,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1.8,t:38+rnd(22),col:['#5a5560','#7a7480','#3e3a44','#a29aa8','#ff9a3c','#ffd27a'][i%6],big:i%3===0})}
  B.pops.push({x:p.x,y:p.y-h*.5-6,txt:'TRAFO!',col:'#ffcf6a',t:50,sz:brk?40:30,metal:1})}
/* heavy-metal lettering: slanted, chrome from bright to a dark horizon line and back, a hard black outline with sharp corners,
   a red-orange fire glow behind it, and a glint that sweeps across the letters */
function metalTxt(s,x,y,size,t){const c=ctx,px=size*2,X=x*2,Y=Math.max(y*2,px*.9+8),al=Math.min(1,t/10);c.save();c.globalAlpha=al;
  c.translate(X,Y);c.transform(1,0,-.22,1,0,0);   // slant forward
  c.font='italic 900 '+px+'px Impact,"Arial Black","Franklin Gothic Heavy",sans-serif';c.textAlign='center';c.textBaseline='alphabetic';
  try{c.letterSpacing=Math.round(px*.06)+'px'}catch(e){}
  const top=-px*.78,bot=px*.05;
  c.lineJoin='miter';c.miterLimit=2;
  c.shadowColor='rgba(255,70,20,.95)';c.shadowBlur=px*.45;c.lineWidth=px*.2;c.strokeStyle='#1a0604';c.strokeText(s,0,0);   // fire glow + thick outline
  c.shadowBlur=0;c.lineWidth=px*.12;c.strokeStyle='#000';c.strokeText(s,0,0);
  const g=c.createLinearGradient(0,top,0,bot);g.addColorStop(0,'#ffffff');g.addColorStop(.28,'#d6dae2');g.addColorStop(.48,'#7c828e');g.addColorStop(.5,'#2a2d34');
  g.addColorStop(.62,'#8d939f');g.addColorStop(.85,'#e9ecf1');g.addColorStop(1,'#ffffff');c.fillStyle=g;c.fillText(s,0,0);
  c.lineWidth=Math.max(1,px*.025);c.strokeStyle='rgba(255,255,255,.7)';c.strokeText(s,0,0);   // bright bevel edge
  const w=c.measureText(s).width,sx=-w/2-px+((50-t)/50)*(w+px*2);   // glint sweeping across
  const gl=c.createLinearGradient(sx-px*.4,0,sx+px*.4,0);gl.addColorStop(0,'rgba(255,255,255,0)');gl.addColorStop(.5,'rgba(255,255,255,.9)');gl.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=gl;c.fillText(s,0,0);c.restore()}
/* wütrengepe ("let it be cold"): the air turns icy blue, frost creeps in from the corners, snow swirls down,
   ice crystallizes over every wekufü; fire wekufü hiss out in steam, snow wekufü glitter with delight */
function freezeFx(targets){const fl=[];for(let i=0;i<70;i++)fl.push({x:Math.random()*LW,y:-Math.random()*LH,v:.5+Math.random()*1.1,s:Math.random()*6.28,z:Math.random()<.25?2:1});
  const st=[];B.frz={t:0,fl,st,sp:fxSpots(targets)};B.flash=Math.max(B.flash||0,8);sfx('cast');setTimeout(()=>sfx('shatter'),260);
  for(const e of targets){if(e.dead)continue;const p=epos(e),T=ET[e.t];e.icy=T.snow?0:120;
    if(T.fire||e.burn){e.doused=1;for(let i=0;i<9;i++)st.push({x:p.x+(Math.random()-.5)*26,y:p.y+(Math.random()-.5)*10,r:4+Math.random()*4,d:i*4,v:.5+Math.random()*.5})}
    if(T.fire||e.burn)for(let i=0;i<26;i++)B.parts.push({x:p.x+(Math.random()-.5)*30,y:p.y+(Math.random()-.5)*16,vx:(Math.random()-.5)*.8,vy:-1.6-Math.random()*1.6,t:30+rnd(24),col:['#f4f6fa','#d8dee8','#b8c0cc','#ffffff'][i%4],big:i%3===0});
    else if(T.snow)for(let i=0;i<20;i++){const a=Math.random()*6.28,v=.6+Math.random()*1.4;B.parts.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1.2,t:34+rnd(16),col:['#e8fbff','#9fe0ff','#ffffff','#c8f0ff'][i%4]})}
    else for(let i=0;i<14;i++){const a=Math.random()*6.28,v=.8+Math.random()*1.6;B.parts.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,t:26+rnd(14),col:['#ffffff','#bfe8ff','#8fd0ff'][i%3]})}}
  B.pops.push({x:LW/2,y:44,txt:'WÜTRE!',col:'#cfeeff',t:50,sz:30})}
function fxFrame(c,key,i,x,y,o){const im=FXIMG&&FXIMG[key],A=FXART&&FXART[key];if(!im||!im.complete||!im.naturalWidth)return false;   // o: {fx,fy (flip), a (alpha), cx (centre x), by (bottom y)}
  o=o||{};const w=A.w,h=A.h,f=Math.max(0,Math.min(A.n-1,i|0));c.save();if(o.a!=null)c.globalAlpha*=o.a;
  const dx=o.cx!=null?Math.round(o.cx-w/2):x,dy=o.by!=null?Math.round(o.by-h):y;
  c.translate(dx+(o.fx?w:0),dy+(o.fy?h:0));c.scale(o.fx?-1:1,o.fy?-1:1);c.drawImage(im,f*w,0,w,h,0,0,w,h);c.restore();return true}
function fxSpots(targets){return targets.filter(e=>!e.dead).map(e=>{const p=epos(e),cv=e._cvs;return{x:e._cx!=null?e._cx:p.x,b:cv?e._y+cv.height-2:p.y+24,fire:!!ET[e.t].fire,snow:!!ET[e.t].snow}})}
/* lüpümngepe kom ("let it all burn"): the air goes hot orange and shimmers, flames lick up from the ground,
   embers rise; snow wekufü melt into drips, fire wekufü flare up bigger */
function burnFx(targets){const em=[];for(let i=0;i<70;i++)em.push({x:Math.random()*LW,y:LH+Math.random()*LH*.6,v:.6+Math.random()*1.3,s:Math.random()*6.28,z:Math.random()<.3?2:1});
  const fl=[];B.brn={t:0,em,fl,sp:fxSpots(targets)};B.flash=Math.max(B.flash||0,10);B.shake=Math.max(B.shake||0,6);sfx('cast');setTimeout(()=>sfx('hit'),220);
  for(const e of targets){if(e.dead)continue;const p=epos(e),T=ET[e.t],w=(e._cvs?e._cvs.width:40),base=T.fly&&e.gr<=0&&e._cvs?e._y+e._cvs.height-4:(e._bse||p.y+20);   // flyers burn where they hang, not on the ground below
    if(T.fire){e.flare=90;for(let i=0;i<18;i++){const a=Math.random()*6.28,v=.8+Math.random()*1.8;B.parts.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1.5,t:30+rnd(16),col:['#fff2a0','#ffb030','#ff6a20'][i%3]})}continue}
    for(let k=0;k<7;k++)fl.push({x:p.x+(k-3)*w*.13,b:base,h:14+Math.random()*16,d:k*2,ph:Math.random()*6.28});
    if(T.snow)for(let i=0;i<24;i++)B.parts.push({x:p.x+(Math.random()-.5)*w*.6,y:p.y+(Math.random()-.5)*20,vx:(Math.random()-.5)*.4,vy:.6+Math.random()*1.2,t:30+rnd(20),col:['#bfe8ff','#8fd0ff','#e8fbff'][i%3]});
    else e.scorch=90}
  B.pops.push({x:LW/2,y:44,txt:'LÜPÜM!',col:'#ffcf6a',t:50,sz:30})}
function drawBurnFx(c){const f=B.brn;if(!f)return;f.t++;const t=f.t,T=110,a=t<12?t/12:t>T-30?Math.max(0,(T-t)/30):1;
  c.save();c.fillStyle='rgba(255,120,40,'+(.2*a).toFixed(3)+')';c.fillRect(0,0,LW,LH);   // the air goes hot
  const g=c.createLinearGradient(0,LH,0,LH*.55);g.addColorStop(0,'rgba(255,90,20,'+(.35*a).toFixed(3)+')');g.addColorStop(1,'rgba(255,90,20,0)');c.fillStyle=g;c.fillRect(0,LH*.55,LW,LH*.45);
  if(FXIMG&&FXIMG.fire_r1&&FXIMG.fire_r1.complete&&FXIMG.fire_r1.naturalWidth){c.globalAlpha=a;
    const ti=Math.floor(t/5)%4,EA=FXART.fire_a;for(let y=0;y<LH;y+=EA.h)for(let x=0;x<LW;x+=EA.w)fxFrame(c,'fire_a',(ti+((x/80+y/77)|0))%4,x,y-((t*.7)%EA.h)+EA.h*.5);   // embers rising
    const gi=t<20?Math.floor(t/7):2+Math.floor(t/8)%2,GB=FXART.fire_b;for(let x=-((t>>1)%GB.w);x<LW;x+=GB.w)fxFrame(c,'fire_b',gi,x,158-GB.h,{a:.95});   // flames along the ground, just above the text box
    for(const s of f.sp){if(s.fire)continue;const fr=Math.floor(t/7);if(fr<8)fxFrame(c,'fire_r1',fr,0,0,{cx:s.x,by:s.b+4})}   // fire rising around each wekufü, then smoke and ash
    c.restore();if(t>=T)B.brn=null;return}
  for(const fz of f.fl){const u=t-fz.d;if(u<0||u>T-20)continue;const k=Math.min(1,u/10)*(u>T-45?Math.max(0,(T-20-u)/25):1),h=fz.h*k*(1+.25*Math.sin(u/3+fz.ph));   // flames licking up from the ground
    for(const [col,s] of [['rgba(255,70,20,.8)',1],['rgba(255,170,40,.85)',.68],['rgba(255,240,170,.9)',.36]]){c.fillStyle=col;c.beginPath();c.moveTo(fz.x-5*s,fz.b);
      c.quadraticCurveTo(fz.x-4*s+Math.sin(u/4+fz.ph)*2,fz.b-h*s*.6,fz.x+Math.sin(u/5+fz.ph)*3,fz.b-h*s);c.quadraticCurveTo(fz.x+4*s,fz.b-h*s*.5,fz.x+5*s,fz.b);c.fill()}}
  for(const s of f.em){s.y-=s.v;s.s+=.08;const x=Math.round(s.x+Math.sin(s.s)*3),y=Math.round(s.y);if(y<0||y>LH)continue;   // embers rising
    c.globalAlpha=a;c.fillStyle=s.z>1?'#ffd060':'#ff8030';c.fillRect(x,y,s.z,s.z)}
  c.restore();if(t>=T)B.brn=null}
/* nagpe llüfke ("let the lightning come down"): the sky darkens, storm clouds roll across the top, rain sweeps in,
   and a bolt strikes each wekufü (from its own little cloud, so flyers are hit where they hang) */
function boltFx(targets){B.blt={t:0,sp:fxSpots(targets)};B.flash=Math.max(B.flash||0,4);sfx('cast');setTimeout(()=>{sfx('zap');B.flash=16;B.shake=Math.max(B.shake||0,8)},330);setTimeout(()=>sfx('zap'),560);
  for(const e of targets){if(e.dead)continue;if(e.t!=='mawek')e.zap=70;const p=epos(e);
    setTimeout(()=>{for(let i=0;i<14;i++){const a=Math.random()*6.28,v=.8+Math.random()*1.8;B.parts.push({x:p.x,y:p.y+8,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,t:20+rnd(14),col:['#ffffff','#cfe4ff','#7fb0ff'][i%3]})}},340)}
  B.pops.push({x:LW/2,y:44,txt:'LLÜFKE!',col:'#d8e8ff',t:50,sz:30})}
function drawBoltFx(c){const f=B.blt;if(!f)return;f.t++;const t=f.t,T=104,a=t<10?t/10:t>T-26?Math.max(0,(T-t)/26):1;
  c.save();c.fillStyle='rgba(20,26,60,'+(.34*a).toFixed(3)+')';c.fillRect(0,0,LW,LH);   // the sky goes dark
  const art=FXIMG&&FXIMG.bolt_r1&&FXIMG.bolt_r1.complete&&FXIMG.bolt_r1.naturalWidth;
  if(art){c.globalAlpha=a*.55;const RA=FXART.bolt_a,ri=Math.floor(t/4)%2?3:1,fl=(t>=20&&t<30)?2:ri;   // rain sweeping across (the bright frame on the strike)
      for(let y=-RA.h+((t*3)%(RA.h-10));y<158;y+=RA.h-10)for(let x=-((t*1.5)%(RA.w-10));x<LW;x+=RA.w-10)fxFrame(c,'bolt_a',fl,x,y);
    c.globalAlpha=a;const CB=FXART.bolt_b,ci=t>=18&&t<34?(t<26?2:1):Math.floor(t/12)%2?3:0;   // storm clouds rolling along the top, flaring when the bolts fall
      for(let x=-((t>>2)%CB.w)-10;x<LW;x+=CB.w-14)fxFrame(c,'bolt_b',ci,x,-CB.h*.38);
    for(const s of f.sp){const fr=Math.min(7,Math.floor(t/7));fxFrame(c,'bolt_r1',fr,0,0,{cx:s.x,by:s.b+4})}
    c.restore();if(t>=T)B.blt=null;return}
  if(t>=18&&t<30){c.strokeStyle='#ffffff';c.lineWidth=2;for(const s of f.sp){let x=s.x,y=0;c.beginPath();c.moveTo(x,y);while(y<s.b){y+=8;x+=(Math.random()-.5)*10;c.lineTo(x,y)}c.stroke()}}   // (fallback) jagged bolts
  c.restore();if(t>=T)B.blt=null}
/* tralkantupe ("let it thunder"): no bolt at all, only sound: heavy clouds, shock rings and jumping dust over each
   wekufü, a rolling wave along the ground, and the whole screen shaking with the rumble */
function thunFx(targets){B.thn={t:0,sp:fxSpots(targets)};sfx('cast');setTimeout(()=>{sfx('boom');B.shake=Math.max(B.shake||0,14)},300);setTimeout(()=>{B.shake=Math.max(B.shake||0,8)},700);
  B.pops.push({x:LW/2,y:44,txt:'TRALKAN!',col:'#c8c8e8',t:50,sz:30})}
function drawThunFx(c){const f=B.thn;if(!f)return;f.t++;const t=f.t,T=110,a=t<10?t/10:t>T-28?Math.max(0,(T-t)/28):1;
  c.save();c.fillStyle='rgba(30,28,50,'+(.3*a).toFixed(3)+')';c.fillRect(0,0,LW,LH);
  const art=FXIMG&&FXIMG.thun_r1&&FXIMG.thun_r1.complete&&FXIMG.thun_r1.naturalWidth;
  if(art){c.globalAlpha=a;const CA=FXART.thun_a,ci=t>=18&&t<30?2:Math.floor(t/10)%2?1:0;   // heavy clouds churning along the top
      for(let x=-((t>>2)%CA.w)-8;x<LW;x+=CA.w-12)fxFrame(c,'thun_a',ci,x,-CA.h*.42);
    const GB=FXART.thun_b,gi=t<16?0:t<24?1:t<34?2:3,gk=t<14?0:t<60?1:Math.max(0,(80-t)/20);c.globalAlpha=a*.55*gk;   // the pressure wave rolling low along the ground, half hidden by the text box
      if(gk>0)for(let x=-((t>>1)%GB.w)-6;x<LW;x+=GB.w-12)fxFrame(c,'thun_b',gi,x,204-GB.h*.55);
    c.globalAlpha=a;for(const s of f.sp){const fr=Math.min(7,Math.floor(t/7));fxFrame(c,'thun_r1',fr,0,0,{cx:s.x,by:s.b+4,a:fr>=3&&fr<=6?.72:.95})}   // the rings stay see-through so the wekufü shows
    c.restore();if(t>=T)B.thn=null;return}
  if(t>=18&&t<60){const q=(t-18)/42;c.strokeStyle='rgba(220,220,255,'+(1-q).toFixed(2)+')';c.lineWidth=2;for(const s of f.sp){c.beginPath();c.ellipse(s.x,s.b-20,10+q*40,6+q*20,0,0,6.28);c.stroke()}}   // (fallback) shock rings
  c.restore();if(t>=T)B.thn=null}
function drawZap(c,e,cx,y,cvs){if((e.zap|0)%6>=3)return;   // struck by lightning: the body flickers electric white-blue
  const k=Math.min(1,e.zap/30),[tcv,tg]=mk(cvs.width,cvs.height);tg.drawImage(cvs,0,0);tg.globalCompositeOperation='source-atop';tg.fillStyle='rgba(200,225,255,.85)';tg.fillRect(0,0,cvs.width,cvs.height);
  c.save();c.globalAlpha=.75*k;c.scale(-1,1);c.drawImage(tcv,-(cx+Math.ceil(cvs.width/2)),y);c.restore()}
function drawFreezeFx(c){const f=B.frz;if(!f)return;f.t++;const t=f.t,T=110;
  const a=t<14?t/14:t>T-30?Math.max(0,(T-t)/30):1;
  c.save();c.fillStyle='rgba(170,214,255,'+(.22*a).toFixed(3)+')';c.fillRect(0,0,LW,LH);   // the air goes icy
  const art=FXIMG&&FXIMG.ice_r1&&FXIMG.ice_r1.complete&&FXIMG.ice_r1.naturalWidth;
  if(art){c.globalAlpha=a;const ti=Math.floor(t/6)%4;for(let y=0;y<LH;y+=FXART.ice_a.h)for(let x=0;x<LW;x+=FXART.ice_a.w)fxFrame(c,'ice_a',(ti+((x/80+y/78)|0))%4,x,y+((t*.6)%FXART.ice_a.h)-FXART.ice_a.h);   // snow falling (the sheet's loop)
    const fi=Math.min(3,Math.floor(t/7)),B2=FXART.ice_b;fxFrame(c,'ice_b',fi,LW-B2.w,LH-B2.h,{});fxFrame(c,'ice_b',fi,0,LH-B2.h,{fx:1});fxFrame(c,'ice_b',fi,0,0,{fx:1,fy:1});fxFrame(c,'ice_b',fi,LW-B2.w,0,{fy:1});   // frost from the four corners
    for(const s of f.sp){if(s.snow)continue;const fr=Math.floor(t/7);if(fr<8)fxFrame(c,'ice_r1',fr,0,0,{cx:s.x,by:s.b+3,a:fr>=4&&fr<=6?.88:1})}   // ice growing over each wekufü, then shattering
    c.restore();for(const p of f.st){const u=t-p.d;if(u<0||u>60)continue;const k=u/60,r=p.r*(1+k*1.6);c.save();c.globalAlpha=.6*(1-k);c.fillStyle='#eef3f8';c.beginPath();c.ellipse(p.x+Math.sin(u/9+p.r)*3,p.y-u*p.v,r,r*.7,0,0,6.28);c.fill();c.restore()}
    if(t>=T)B.frz=null;return}
  const grow=Math.min(1,t/28);c.strokeStyle='rgba(235,248,255,'+(.75*a).toFixed(2)+')';c.lineWidth=1;   // (fallback, if the sheet has not loaded) frost creeping in from the four corners
  for(const [ox,oy,sx,sy] of [[0,0,1,1],[LW,0,-1,1],[0,LH,1,-1],[LW,LH,-1,-1]])for(let k=0;k<5;k++){const ang=(k/4)*Math.PI/2,len=(22+k*7%13)*grow*1.6;
    const x2=ox+sx*Math.cos(ang)*len,y2=oy+sy*Math.sin(ang)*len;c.beginPath();c.moveTo(ox,oy);c.lineTo(x2,y2);
    for(let j=1;j<=3;j++){const bx=ox+sx*Math.cos(ang)*len*j/4,by=oy+sy*Math.sin(ang)*len*j/4,bl=6*grow*(4-j)/3;
      c.moveTo(bx,by);c.lineTo(bx+sx*Math.cos(ang+.7)*bl,by+sy*Math.sin(ang+.7)*bl);c.moveTo(bx,by);c.lineTo(bx+sx*Math.cos(ang-.7)*bl,by+sy*Math.sin(ang-.7)*bl)}c.stroke()}
  for(const s of f.fl){s.y+=s.v;s.s+=.05;const x=Math.round(s.x+Math.sin(s.s)*3),y=Math.round(s.y);if(y<0||y>LH)continue;   // snow swirling down
    c.globalAlpha=a;c.fillStyle='#ffffff';c.fillRect(x,y,s.z,s.z);if(s.z>1){c.fillRect(x-1,y+.5,s.z+2,1);c.fillRect(x+.5,y-1,1,s.z+2)}}
  for(const p of f.st){const u=t-p.d;if(u<0||u>60)continue;const k=u/60,r=p.r*(1+k*1.6);   // steam hissing off the doused fire
    c.globalAlpha=.6*(1-k);c.fillStyle='#eef3f8';c.beginPath();c.ellipse(p.x+Math.sin(u/9+p.r)*3,p.y-u*p.v,r,r*.7,0,0,6.28);c.fill()}
  c.restore();if(t>=T)B.frz=null}
function drawHot(c,e,cx,y,cvs){   // scorched (orange-dark tint) or flaring (a bright glow behind a fire wekufü)
  const k=Math.min(1,(e.scorch||e.flare)/30);
  if(e.flare){c.save();c.globalCompositeOperation='lighter';const r=cvs.width*.7,gy=y+cvs.height*.5,g=c.createRadialGradient(cx,gy,2,cx,gy,r);
    g.addColorStop(0,'rgba(255,200,90,'+(.55*k).toFixed(2)+')');g.addColorStop(1,'rgba(255,80,20,0)');c.fillStyle=g;c.fillRect(cx-r,gy-r,r*2,r*2);c.restore();return}
  const [tcv,tg]=mk(cvs.width,cvs.height);tg.drawImage(cvs,0,0);tg.globalCompositeOperation='source-atop';
  const g=tg.createLinearGradient(0,cvs.height,0,0);g.addColorStop(0,'rgba(60,20,10,.75)');g.addColorStop(.6,'rgba(255,110,30,.45)');g.addColorStop(1,'rgba(255,200,90,.2)');tg.fillStyle=g;tg.fillRect(0,0,cvs.width,cvs.height);
  c.save();c.globalAlpha=.8*k;c.scale(-1,1);c.drawImage(tcv,-(cx+Math.ceil(cvs.width/2)),y);c.restore()}
function drawIcy(c,e,cx,y,cvs){   // a crust of ice over the sprite: tinted body, bright rim, little crystals
  const k=Math.min(1,e.icy/30),[tcv,tg]=mk(cvs.width,cvs.height),dz=e.doused;tg.drawImage(cvs,0,0);tg.globalCompositeOperation='source-atop';
  const g=tg.createLinearGradient(0,0,0,cvs.height);g.addColorStop(0,dz?'rgba(150,170,190,.9)':'rgba(235,250,255,.75)');g.addColorStop(1,dz?'rgba(70,95,130,.85)':'rgba(120,190,255,.55)');tg.fillStyle=g;tg.fillRect(0,0,cvs.width,cvs.height);
  c.save();c.globalAlpha=.85*k;c.scale(-1,1);c.drawImage(tcv,-(cx+Math.ceil(cvs.width/2)),y);c.restore();
  c.save();c.globalAlpha=k;for(let q=0;q<6;q++){const px=Math.round(cx+Math.sin(q*2.4)*cvs.width*.36),py=Math.round(y+cvs.height*(.25+.12*q)),tw=(Math.floor(frame/6)+q)%4===0;
    c.fillStyle=tw?'#ffffff':'#d8f2ff';c.fillRect(px,py-2,1,5);c.fillRect(px-2,py,5,1);if(tw){c.fillRect(px-1,py-1,3,3)}}c.restore()}
function drawTrafoFx(c){if(!B.trf||!B.trf.length)return;
  for(const f of B.trf){f.t++;const t=f.t,R0=Math.max(f.w,f.h);
    if(t<26){const q=t/26;c.save();c.globalCompositeOperation='lighter';   // the shockwave ring
      c.strokeStyle='rgba(255,214,140,'+(1-q).toFixed(2)+')';c.lineWidth=(f.brk?5:3)*(1-q)+1;c.beginPath();c.ellipse(f.x,f.y,R0*(.2+q*(f.brk?1.1:.7)),R0*(.14+q*(f.brk?.6:.4)),0,0,6.28);c.stroke();
      const g=c.createRadialGradient(f.x,f.y,1,f.x,f.y,R0*.7);g.addColorStop(0,'rgba(255,240,200,'+(.7*(1-q)).toFixed(2)+')');g.addColorStop(1,'rgba(255,150,60,0)');c.fillStyle=g;c.fillRect(f.x-R0,f.y-R0,R0*2,R0*2);c.restore()}
    if(t<56){const grow=Math.min(1,t/10),al=t<34?1:(56-t)/22;c.save();c.globalCompositeOperation='lighter';   // glowing cracks spreading across the body
      for(const pts of f.cr){const m=Math.max(1,Math.round(grow*(pts.length-1)));c.beginPath();c.moveTo(f.x+pts[0][0],f.y+pts[0][1]);for(let j=1;j<=m;j++)c.lineTo(f.x+pts[j][0],f.y+pts[j][1]);
        c.strokeStyle='rgba(255,120,40,'+(.85*al).toFixed(2)+')';c.lineWidth=3;c.stroke();c.strokeStyle='rgba(255,246,210,'+al.toFixed(2)+')';c.lineWidth=1;c.stroke()}c.restore()}}
  B.trf=B.trf.filter(f=>f.t<56)}
function sealGloss(code,lg){
  const kil=code.endsWith('kil'),r=kil?code.slice(0,-3):code,vg=VG[r],g2=(kil?(lg==='en'?vg.nen:vg.nes):(lg==='en'?vg.en:vg.es))[0];
  return lg==='en'?'The next seal whispers: «'+g2+'»':'El siguiente sello susurra: «'+g2+'»';
}
const LLF_WATER=new Set(['kowek','nguruvilu','nirivilu','kaleuche','skaleuche','drone']);   // beings of water (and the metal bird) that lightning hits hard
function resolve(r,kil,tg,ei){
  const al=aliveE(),coll=tg==='all',targets=coll?al:[B.en[tg]],n=targets.length,need=coll?endFor(n):0;
  B.cursor=null;const kdQ=B.kd;B.kd=0;
  const ep=B.epu;if(ep){if(ep.step===1){ep.step=2;ep.r1=r;ep.wait=1}else if(ep.step===2)ep.second=1}   // Epu dungun (pickSpecial): two commands in one turn
  const imp=ROOTS[r].imp,form=imp?(ROOTS[r].pf?ROOTS[r].pf(kil):r+'nge'+(kil?'kil':'')+'pe'+(ROOTS[r].kom?' kom':'')):r+(kil?'kil':'')+ENDS[ei];
  const vg=VG[r],gl={es:(kil?vg.nes:vg.es)[ei],en:(kil?vg.nen:vg.en)[ei]};
  const lines=[L(S.name,form+'!',gl.es,gl.en)];lines[0].auto=1;
  if(imp)track('-pe',true);else if(!coll||n>1)track('-nge / -mu / -mün',ei===need);
  if(ei!==need){
    sfx('bad');B.hintEnd=1;
    if(coll)lines.push(N('Los wekufü se miran confundidos. Les hablas a todos y son '+numP(n)+': para '+(n===2?'dos':'tres o más')+' se usa -'+ENDS[need]+'.',
      'The wekufü look at each other, confused. You are speaking to all of them and there are '+numP(n)+': for '+(n===2?'two':'three or more')+' you use -'+ENDS[need]+'.'));
    else lines.push(N(B.en[tg].label+' no entiende. Le hablas a uno solo: se usa -nge.',B.en[tg].label+' does not understand. You are speaking to just one: you use -nge.'));
    if(B.o.tut){lines.push(L('Kuku','Ka rupa!','"¡Otra vez! Cuenta a quién le hablas y elige la terminación."','"Once more! Count who you are speaking to and choose the ending."'));return say(lines,battleMenu)}
    return say(lines,enemyPhase);
  }
  const pr=praise();B.last={r,k:kil,tg,ei,form,n:aliveE().length};   /* Dec 18: the whole command, for Ka rupa */if(!ep&&!(B.noSp&&!B.noSp.dead&&B.en.includes(B.noSp)))S.sp=Math.min(SPMAX,(S.sp||0)+1);   /* Dec 18: the two words of Epu dungun charge no newen */
  {const e0=targets[0];
  if((!coll||n===1||imp)&&e0.seals&&e0.seals.length&&(r+(kil?'kil':''))===e0.seals[0]){
    e0.seals.shift();lines[0].fx=()=>{sfx('lvl');B.flash=14;B.shake=6};
    if(e0.seals.length)lines.push(N('¡CRAC! Un sello de luz se quiebra sobre '+e0.label+'. Quedan '+e0.seals.length+'. '+sealGloss(e0.seals[0],'es'),
      'CRACK! A seal of light shatters over '+e0.label+'. '+e0.seals.length+' left. '+sealGloss(e0.seals[0],'en')));
    else lines.push(N('¡CRAC! ¡El último sello se quiebra sobre '+e0.label+'! Ahora tus palabras y tu newen sí pueden herirlo.',
      'CRACK! The last seal shatters over '+e0.label+'! Now your words and your newen can truly hurt it.'));
    return say(lines,enemyPhase);
  }}
  const fx=[],fxe=[];
  if(imp)B.sky=4;   // the sky rests 3 turns after any weather word (counted down at the end of each turn, this one included)
  const wxStun=e=>!ET[e.t].boss&&!e.stun&&e.skipT!==B.turn-1;   // no stun lock: weather cannot take the turn of a wekufü that lost its last one
  const castFx=()=>{sfx('cast');B.flash=8;if(!imp)B.vfx={r,t:0,sp:fxSpots(targets.filter(e=>!e.miss))}};   // Dec 17 (evaluation): no hit animation on a miss   // Dec 17: every verb has its own little animation (drawVerbFx)
  /* Dec 17 (playtest: «amutu- every turn»). Kewün trawün: a different verb from last turn's adds +2 to a blow; the same
     verb on the same wekufü turn after turn loses force (it gets used to the word); a wekufü called close with küpa-
     takes +3. Nothing to manage: it shows in the battle text. */
  const combo=!!(B.prevR&&B.prevR!==r&&B.prevR2!==r);B.prevR2=B.prevR;B.prevR=r;   /* Dec 18: a word not said in the last two turns (A-B-A-B no longer pays) */let comboSaid=0;
  /* Dec 17 (Brandon): no penalty for saying the same word again (Ka rupa stays a plain shortcut); other words are made attractive instead */
  const dmgMod=(e,d)=>{
    if(combo){d+=2;if(!comboSaid){comboSaid=1;fx.push('Una palabra nueva: ¡lo sorprende! (+2)');fxe.push('A new word: it catches them off guard! (+2)')}}
    if(ep&&ep.second&&ep.r1!==r&&KW_DMG[r]){d=Math.round(d*1.5);if(!ep.said){ep.said=1;fx.push('Epu dungun: ¡las dos palabras se juntan! (×1.5)');fxe.push('Epu dungun: the two words join forces! (×1.5)')}}
    if(e.near>0){const b=Math.max(3,Math.round(d*.5));d+=b;e.near--;fx.push(e.label+' está cerca: ¡el golpe entra fuerte! (+'+b+')');fxe.push(e.label+' is up close: the blow lands hard! (+'+b+')')}
    return d};
  lines[0].fx=castFx;
  let burnT=0,selfT=0;
  const kd=kwRootDmg(r,targets,coll,kil,fx,fxe,dmgMod);
  if(kd==='done'){}
  else if(r==='amutu'&&!kil){
    for(const e of targets){const T=ET[e.t];
      if(T.fly&&e.gr<=0){B.hintRoot='nagtu';fx.push(e.label+' vuela muy alto: no te alcanza.');fxe.push(e.label+' flies too high: it does not reach.');e.miss=1;continue}
      if(e.hidden){fx.push(e.label+' está escondido en la niebla: tus palabras se pierden.');fxe.push(e.label+' is hidden in the fog: your words are lost.');e.miss=1;continue}
      if(e.tall){fx.push(e.label+' está erguido, altísimo: tus palabras le pasan por debajo.');fxe.push(e.label+' stands tall, towering: your words pass beneath it.');e.miss=1;continue}
      if(bossBlock(e)){e.miss=1;fx.push(e.label+' se cubre: ¡bloquea tu golpe!'+(B.blkHint?'':' (En el suelo no podría cubrirse...)'));fxe.push(e.label+' guards: it blocks your blow!'+(B.blkHint?'':' (On the ground it could not guard...)'));B.blkHint=1;continue}
      let d=coll?Math.max(1,Math.round((atk()+rnd(4))*.75)):atk()+rnd(4)+2;if(e.burn)burnT+=2;
      if(S.roots.some(x=>x!=='amutu'&&KW_DMG[x]))d=Math.max(1,Math.round(d*.85));   // Dec 17 (Brandon): amutu- a little weaker than the later damaging words, once there are some
      if(e.armor){d=Math.max(1,Math.round(d*.25));fx.push(e.label+': el golpe rebota en su coraza de piedra.');fxe.push(e.label+': the blow bounces off its stone crust.')}
      if(ET[e.t].thick){d=Math.max(1,Math.round(d/2));fx.push(e.label+': su cuerpo de niebla espesa amortigua el golpe.');fxe.push(e.label+': its body of thick fog softens the blow.')}
      if(e.seals&&e.seals.length){d=Math.min(2,d);fx.push(e.label+': la barrera de luz desvía casi todo el golpe.');fxe.push(e.label+': the barrier of light turns aside most of the blow.')}
      if(e.dreaming){B.hintRoot='nepe';d=Math.min(1,d);fx.push(e.label+' duerme caminando: tus golpes se pierden en su sueño gris. Algo te dice que hay que despertarlo.');fxe.push(e.label+' sleeps as it walks: your blows are lost in its grey dream. Something tells you it must be woken.')}
      if(e.sl>0){d+=3;fx.push(e.label+' duerme y no se defiende (+3).');fxe.push(e.label+' is asleep and cannot defend itself (+3).')}   /* Dec 16: sleep pays off; the blow does not wake it */
      if(e.down){d+=4;e.down=0;fx.push(e.label+' está en el suelo: el golpe entra con todo (+4).');fxe.push(e.label+' is on the ground: the blow lands full force (+4).')}
      d=dmgMod(e,d);
      if(B.cm)d=Math.max(1,Math.round(d*B.cm));   /* contra (kontra.js): ×2 for a right answer, ×.5 if let be */
      d=eRed(e,d);e.pend=d;e.hp-=d;
      if(e.hp<=0&&quizPend(e)){fx.push(e.label+' se tambalea (−'+d+')...');fxe.push(e.label+' staggers (−'+d+')...')}else if(e.hp<=0){const sh=B.o.chain==='llufu'&&ET[e.t].boss;fx.push(e.label+(sh?' cambia de forma (−':' se va (−')+d+(sh?')...':').'));fxe.push(e.label+(sh?' shifts form (−':' goes away (−')+d+(sh?')...':').'))}else{fx.push(e.label+' −'+d+'.');fxe.push(e.label+' −'+d+'.')}}
  }else if(r==='amutu'){fx.push('Les dijiste que no se fueran... y se quedan, felices.');fxe.push('You told them not to leave... so they stay, happily.')}
  else if(r==='küpa'&&!kil){fx.push('¡Les dijiste que vinieran! Se acercan y quedan a tu alcance: tus dos próximos golpes les entran con más fuerza (+50%).');fxe.push('You told them to come! They come close, within your reach: your next two blows land harder on them (+50%).');for(const e of targets)e.near=2;   // Dec 17 (Brandon): no longer a trap; no rush ×1.5
    if(!S.flags.tipKupa){S.flags.tipKupa=1;fx.push('(Kuku: «küpa- los trae cerca: así tus palabras pegan más fuerte dos veces. Y si no quieres que se te acerquen, «küpakilnge»: ese turno no te alcanzan.»)');fxe.push('(Kuku: "küpa- brings them close: then your words hit harder twice. And if you do not want them near you, «küpakilnge»: that turn they cannot reach you.")')}}
  else if(r==='küpa'){B.blocked=new Set(targets);fx.push(coll?'Los wekufü se detienen: este turno no pueden alcanzarte.':targets[0].label+' se detiene: este turno no puede alcanzarte.');fxe.push(coll?'The wekufü stop: this turn they cannot reach you.':targets[0].label+' stops: this turn it cannot reach you.')}
  else if(r==='umawtu'&&!kil){for(const e of targets){const T=ET[e.t];if(T.boss){fx.push(e.label+' no se duerme.');fxe.push(e.label+' does not fall asleep.');continue}
      if(Math.random()<(coll?.7:.9)){e.sl=3;fx.push(e.label+' se duerme.');fxe.push(e.label+' falls asleep.')}else{fx.push(e.label+' bosteza, pero no se duerme.');fxe.push(e.label+' yawns, but stays awake.')}}}
  else if(r==='umawtu'){let w=0;for(const e of targets)if(e.sl){e.sl=0;w=1}fx.push(w?'¡Los despertaste!':'Ninguno dormía.');fxe.push(w?'You woke them up!':'None of them was asleep.')}
  else if(r==='nagtu'&&!kil){let any=0;for(const e of targets)if(ET[e.t].fly){e.gr=3;any=1;fx.push(e.label+' baja al suelo.');fxe.push(e.label+' comes down to the ground.')}
      if(!any){fx.push('No vuela: ya está abajo.');fxe.push('It does not fly: it is already down.')}}
  else if(r==='nagtu'){fx.push('Les dijiste que no bajaran. Siguen donde estaban.');fxe.push('You told them not to come down. They stay where they were.')}
  else if(r==='lef'&&!kil&&false){for(const e of targets){const T=ET[e.t];
      if(T.boss||T.mini){fx.push(e.label+' no tiene miedo: no va a correr.');fxe.push(e.label+' is not afraid: it will not run.');continue}
      if(e.hp<=e.max*.5){e.hp=0;e.pend=0;e.dead=true;e.fadeT=20;fx.push(e.label+' sale corriendo y no vuelve.');fxe.push(e.label+' runs off and does not come back.')}
      else{fx.push(e.label+' todavía tiene fuerzas: no quiere correr.');fxe.push(e.label+' still has strength: it does not want to run.')}}}
  else if(r==='lef'){fx.push('Les dijiste que no corrieran. Se quedan.');fxe.push('You told them not to run. They stay.')}
  else if(r==='ñam'&&!kil){for(const e of targets){const T=ET[e.t];
      if(T.boss){fx.push(e.label+' es demasiado fuerte para perderse.');fxe.push(e.label+' is too strong to get lost.');continue}
      if(e.hp<=Math.ceil(e.max/3)){e.hp=0;e.pend=0;e.dead=true;e.fadeT=20;fx.push(e.label+' se desvanece en el aire... ¡y no vuelve!');fxe.push(e.label+' fades into the air... and does not come back!')}
      else{fx.push(e.label+' todavía tiene fuerzas: no se pierde.');fxe.push(e.label+' still has strength: it does not get lost.')}}}
  else if(r==='ñam'){fx.push('Les dijiste que no se perdieran. Ahí siguen.');fxe.push('You told them not to get lost. There they stay.')}
  else if(r==='tripa'&&!kil){for(const e of targets){if(e.hidden){e.hidden=0;e.hideT=3;fx.push(e.label+' sale de la niebla: ¡ahora sí lo ves!');fxe.push(e.label+' comes out of the fog: now you can see it!')}else{fx.push(e.label+' ya está a la vista.');fxe.push(e.label+' is already in sight.')}}}
  else if(r==='tripa'){fx.push('Les dijiste que no salieran. Nada cambia.');fxe.push('You told them not to come out. Nothing changes.')}
  else if(r==='trafo'&&!kil){for(const e of targets){if(e.hp<=0||e.miss)continue;   /* Dec 17 (QA): no side effect on a wekufü the blow finished or missed */if(e.armor){e.armor=0;e.armorT=ET[e.t].boss?4:0;e.trB=1;fx.push(e.label+': ¡se le quiebra la coraza de piedra!');fxe.push(e.label+': its stone crust cracks apart!')}else{fx.push(e.label+' no tiene coraza que quebrar.');fxe.push(e.label+' has no crust to break.')}}}
  else if(r==='trafo'){fx.push('Les dijiste que no se quebraran. Nada cambia.');fxe.push('You told them not to break. Nothing changes.')}
  else if(r==='lüpüm'&&!kil){for(const e of targets){const T=ET[e.t];   // the opposite of wütrengepe: fire feeds on it, snow melts, the rest only get scorched
      if(T.fire){e.hp=Math.min(e.max,e.hp+4);e.burn=1;fx.push(e.label+' es de fuego: ¡le encanta! (+4)');fxe.push(e.label+' is made of fire: it loves it! (+4)');continue}
      if(e.hidden){fx.push(e.label+' está escondido en la niebla: el fuego no lo encuentra.');fxe.push(e.label+' is hidden in the fog: the fire cannot find it.');e.miss=1;continue}
      const b0=atk()+rnd(4);let d=Math.max(1,Math.round(b0*.45));   // Dec 6 balance: about half a blow to each, unless it is the right weather for that wekufü
      if(T.snow){d=Math.round(b0*.7*2)+4;if(wxStun(e))e.stun=1;fx.push(e.label+' es de nieve: ¡se derrite!');fxe.push(e.label+' is made of snow: it melts!')}
      else if(e.armor){d=Math.max(1,Math.round(d*.4));fx.push(e.label+': su coraza de piedra apenas se calienta.');fxe.push(e.label+': its stone crust barely warms.')}
      if(e.seals&&e.seals.length)d=Math.min(2,d);
      d=eRed(e,d);e.pend=d;e.hp-=d;
      if(e.hp<=0&&quizPend(e)){fx.push(e.label+' se tambalea (−'+d+')...');fxe.push(e.label+' staggers (−'+d+')...')}
      else if(e.hp<=0){fx.push(e.label+' se va entre las llamas (−'+d+').');fxe.push(e.label+' goes off in the flames (−'+d+').')}
      else if(!T.snow){fx.push(e.label+' se chamusca (−'+d+').');fxe.push(e.label+' gets scorched (−'+d+').')}
      else{fx.push('(−'+d+')');fxe.push('(−'+d+')')}}
    const sd=Math.max(2,Math.round(maxHP()*.08));selfT=sd;fx.push('Kom quiere decir todo: el fuego también te alcanza a ti.');fxe.push('Kom means everything: the fire reaches you too.')}
  else if(r==='lüpüm'){fx.push('Pediste que no se quemara todo. Los wekufü siguen igual.');fxe.push('You asked for it not all to burn. The wekufü stay as they are.')}
  else if(r==='wütre'&&!kil){for(const e of targets){const T=ET[e.t];
      if(T.snow){e.hp=Math.min(e.max,e.hp+4);fx.push(e.label+' es de nieve: ¡le encanta el frío! (+4)');fxe.push(e.label+' is made of snow: it loves the cold! (+4)')}
      else if(e.burn){e.burn=0;e.cool=T.boss?3:0;if(wxStun(e))e.stun=1;fx.push(e.label+': ¡su fuego se apaga!');fxe.push(e.label+': its fire goes out!')}
      else if(wxStun(e)&&Math.random()<.35){e.stun=1;fx.push(e.label+' tirita de frío y pierde su turno.');fxe.push(e.label+' shivers with cold and loses its turn.')}
      else{fx.push(e.label+' tirita, pero sigue ahí.');fxe.push(e.label+' shivers, but stays put.')}}
    S.chill=Math.max(S.chill||0,2);fx.push('El frío es para todos: también se te entumen las manos (fuerza −2 el próximo turno).');fxe.push('The cold is for everyone: your hands go numb too (strength −2 next turn).')}
  else if(r==='wütre'){fx.push('Pediste que no hiciera frío. Los wekufü se ven contentos.');fxe.push('You asked for it not to be cold. The wekufü look pleased.')}
  else if(r==='nag'&&!kil){for(const e of targets){const T=ET[e.t];   // nagpe llüfke: lightning finds what flies, what lives in water, and the metal birds; it lights up the fog
      if(e.t==='mawek'){e.hp=Math.min(e.max,e.hp+4);fx.push(e.label+' es de lluvia y tormenta: ¡le encanta el relámpago! (+4)');fxe.push(e.label+' is made of rain and storm: it loves the lightning! (+4)');continue}
      const wasHid=e.hidden;if(wasHid){e.hidden=0;e.hideT=3;fx.push('El relámpago ilumina la niebla: ¡'+e.label+' queda a la vista!');fxe.push('The lightning lights up the fog: '+e.label+' is in plain sight!')}
      const hit=T.fly||LLF_WATER.has(e.t),b0=atk()+rnd(4);let d=Math.max(1,Math.round(b0*.4));
      if(hit){d=Math.round(b0*.7*2)+3;if(T.fly&&!T.boss)e.gr=3;fx.push(e.label+(T.fly?': ¡el relámpago lo busca en el aire y lo baja!':': ¡el agua lleva el relámpago por todo su cuerpo!'));fxe.push(e.label+(T.fly?': the lightning finds it in the air and brings it down!':': the water carries the lightning through its whole body!'))}
      else if(e.armor){d=Math.max(1,Math.round(d*.3));fx.push(e.label+': su coraza de piedra no deja pasar el relámpago.');fxe.push(e.label+': its stone crust does not let the lightning through.')}
      if(e.seals&&e.seals.length)d=Math.min(2,d);
      d=eRed(e,d);e.pend=d;e.hp-=d;
      if(e.hp<=0&&quizPend(e)){fx.push(e.label+' se tambalea (−'+d+')...');fxe.push(e.label+' staggers (−'+d+')...')}
      else if(e.hp<=0){fx.push(e.label+' se apaga con el relámpago (−'+d+').');fxe.push(e.label+' goes out with the lightning (−'+d+').')}
      else if(!hit&&!e.armor){fx.push(e.label+' se sacude (−'+d+').');fxe.push(e.label+' is jolted (−'+d+').')}
      else{fx.push('(−'+d+')');fxe.push('(−'+d+')')}}
    const wet=B.wx==='mawun';const sd=Math.max(1,Math.round(maxHP()*(wet?.1:.05)));selfT=sd;
    fx.push(wet?'Con la lluvia, el relámpago corre por el suelo mojado y te alcanza.':'El relámpago no elige: una chispa te alcanza a ti también.');fxe.push(wet?'In the rain, the lightning runs along the wet ground and reaches you.':'The lightning does not choose: a spark reaches you too.')}
  else if(r==='nag'){fx.push('Pediste que no bajara el relámpago. El cielo se queda quieto.');fxe.push('You asked for the lightning not to come down. The sky stays still.')}
  else if(r==='tralkantu'&&!kil){for(const e of targets){const T=ET[e.t];   // tralkantupe: no damage; a fright for everyone, the end of every dream, and a rude awakening for sleepers
      if(e.dreaming){e.dreaming=0;e.dreamT=4;if(wxStun(e))e.stun=1;fx.push('El trueno rompe el sueño gris de '+e.label+(e.stun?': despierta de golpe y pierde el turno.':': despierta de golpe.'));fxe.push('The thunder breaks '+e.label+"'s grey dream"+(e.stun?': it wakes with a start and loses its turn.':': it wakes with a start.'));continue}
      if(e.sl){e.sl=0;fx.push(e.label+' dormía... ¡y el trueno lo despierta!');fxe.push(e.label+' was asleep... and the thunder wakes it!');continue}
      if(T.boss&&e.tall){fx.push(e.label+' no siente miedo mientras está erguido.');fxe.push(e.label+' feels no fear while it stands tall.');continue}
      if(Math.random()<(T.boss?.3:.5)){e.fear=Math.max(e.fear||0,2);fx.push(e.label+' se encoge con el trueno: golpeará más débil.');fxe.push(e.label+' cowers at the thunder: it will hit weaker.')}
      else{fx.push(e.label+' se sobresalta, pero no se asusta.');fxe.push(e.label+' starts, but is not scared.')}}
    if((S.sp||0)>0){S.sp--;fx.push('El trueno te asusta a ti también: pierdes un punto de newen (−✦).');fxe.push('The thunder frightens you too: you lose one newen point (−✦).')}
    else{fx.push('El trueno te hace saltar a ti también.');fxe.push('The thunder makes you jump too.')}}
  else if(r==='tralkantu'){fx.push('Pediste que no tronara. El cielo guarda silencio.');fxe.push('You asked for it not to thunder. The sky keeps quiet.')}
  else if(r==='llüka'&&!kil){for(const e of targets){const T=ET[e.t];
      if(T.boss&&e.tall){fx.push(e.label+' no siente miedo mientras está erguido.');fxe.push(e.label+' feels no fear while it stands tall.');continue}
      if(T.boss||Math.random()<(coll?.75:.92)){e.fear=3;fx.push(e.label+' tiembla de miedo: golpeará más débil.');fxe.push(e.label+' trembles with fear: it will hit weaker.')}else{fx.push(e.label+' no se asusta.');fxe.push(e.label+' is not scared.')}}}
  else if(r==='llüka'){let w=0;for(const e of targets)if(e.fear){e.fear=0;w=1}fx.push(w?'Les quitaste el miedo... ¡vuelven con toda su fuerza!':'Ninguno tenía miedo.');fxe.push(w?'You took away their fear... they come back at full strength!':'None of them was afraid.')}
  else if(r==='trana'&&!kil){for(const e of targets){if(e.hp<=0||e.miss)continue;   /* Dec 17 (QA): no side effect on a wekufü the blow finished or missed */const T=ET[e.t];
      if(e.tall)continue;   // stands tall: the word passed beneath it (kwRootDmg said so)
      if(T.fly&&e.gr<=0){fx.push(e.label+' está volando: no tiene dónde caerse.');fxe.push(e.label+' is flying: it has nowhere to fall.');continue}
      if(T.boss){e.down=2;fx.push(e.label+' se tambalea e hinca una rodilla: el próximo golpe le dolerá más.');fxe.push(e.label+' staggers and drops to one knee: the next blow will hurt it more.');continue}
      if(!wxStun(e)){e.down=2;fx.push(e.label+' se tambalea, pero se queda de pie: el próximo golpe le dolerá más.');fxe.push(e.label+' staggers but stays on its feet: the next blow will hurt it more.');continue}   // no stun lock (it lost its last turn)
      e.stun=1;e.stunWhy='down';e.down=2;fx.push(e.label+' cae al suelo: pierde su turno, y el próximo golpe le dolerá más.');fxe.push(e.label+' falls to the ground: it loses its turn, and the next blow will hurt it more.')}}
  else if(r==='trana'){fx.push('Les dijiste que no se cayeran. Se quedan bien parados.');fxe.push('You told them not to fall. They stay firmly on their feet.')}
  else if(r==='llako'&&!kil){for(const e of targets){const T=ET[e.t];
      if(e.hidden){fx.push(e.label+' está escondido: tu canto se pierde en el agua oscura.');fxe.push(e.label+' is hidden: your song is lost in the dark water.');e.miss=1;continue}
      const ulk=B.o.chain==='llufu'&&T.boss;
      if(ulk){
        let d=atk()+rnd(4)+3;
        if(e.armor){d=Math.max(1,Math.round(d*.25));fx.push(e.label+': la coraza de huesos apaga el canto.');fxe.push(e.label+': the bone breastplate muffles the song.')}
        if(e.seals&&e.seals.length){d=Math.min(2,d);fx.push(e.label+': la barrera de luz apaga casi todo el canto.');fxe.push(e.label+': the barrier of light smothers most of the song.')}
        if(e.down){d+=4;e.down=0}
        d=eRed(e,d);e.pend=d;e.hp-=d;
        fx.push('El ül envuelve a '+e.label+': su furia se enfría, más cerca de la calma (−'+d+').');fxe.push('The ül wraps around '+e.label+': his fury cools, closer to calm (−'+d+').');
      }else if(T.boss){fx.push(e.label+' no se aquieta con palabras.');fxe.push(e.label+' is not stilled by words.')}
      else{const d=e.seals&&e.seals.length?Math.min(2,2):2;e.pend=d;e.hp-=d;if(!ET[e.t].fly&&Math.random()<.35)e.sl=1;
        fx.push(e.label+' se aquieta un poco (−'+d+').');fxe.push(e.label+' settles a little (−'+d+').');}}}
  else if(r==='llako'){fx.push('Les dijiste que no se calmaran. Se agitan, pero nada más pasa.');fxe.push('You told them not to calm down. They stir, but nothing more happens.')}
  else if(r==='nepe'&&!kil){for(const e of targets){
      if(e.sl){e.sl=0;const d=8;e.pend=d;e.hp-=d;fx.push(e.label+' despierta de golpe: ¡el susto lo sacude! (−'+d+')');fxe.push(e.label+' wakes with a start: the shock rattles it! (−'+d+')');continue}
      if(e.dreaming){e.dreaming=0;e.dreamT=4;e.stun=1;fx.push(e.label+' abre los ojos: su sueño gris se deshace y pierde el turno. ¡Ahora tus golpes sí le llegan!');fxe.push(e.label+' opens its eyes: its grey dream falls apart and it loses its turn. Now your blows can reach it!');continue}
      fx.push(e.label+' no dormía: te mira extrañado.');fxe.push(e.label+' was not asleep: it gives you a puzzled look.')}}
  else if(r==='nepe'){fx.push('Les dijiste que no despertaran. Nada cambia.');fxe.push('You told them not to wake up. Nothing changes.')}
  else if(r==='wüñotreka'&&!kil){for(const e of targets){if(e.hp<=0||e.miss)continue;   /* Dec 17 (QA): no side effect on a wekufü the blow finished or missed */const T=ET[e.t];
      if(e.tall){e.tall=0;e.low=3;e.stun=1;e.stunWhy='back';fx.push(e.label+' retrocede, se encoge y queda a tu alcance.');fxe.push(e.label+' steps back, shrinks down and is within your reach.');continue}
      if(T.boss&&B.tele){B.tele=false;fx.push(e.label+' retrocede y pierde el impulso: ya no se lanza.');fxe.push(e.label+' steps back and loses its momentum: it no longer lunges.');continue}
      if(!T.boss&&wxStun(e)&&Math.random()<(coll?.6:.85)){e.stun=1;e.stunWhy='back';fx.push(e.label+' retrocede y pierde su turno.');fxe.push(e.label+' steps back and loses its turn.')}else{fx.push(e.label+' se tambalea, pero sigue ahí.');fxe.push(e.label+' staggers, but stays put.')}}}
  else if(r==='wüñotreka'){fx.push('Les dijiste que no retrocedieran. Se quedan firmes.');fxe.push('You told them not to go back. They hold their ground.')}
  if(burnT){S.hp=Math.max(1,S.hp-burnT);fx.push('¡Te quemas con su fuego! (−'+burnT+')');fxe.push('You get burned by its fire! (−'+burnT+')')}
  if(selfT){S.hp=Math.max(1,S.hp-selfT);fx.push('(−'+selfT+')');fxe.push('(−'+selfT+')')}   // weather hits your side too, but never knocks you out
  briefFx(fx,fxe);const eff=L('',pr.m+(S.sp>=2?'  ✦'+S.sp:''),fx.join(' '),fxe.join(' '));eff.auto=1;
  eff.fx=()=>{if(r==='trafo')for(const e of targets)trafoFx(e);if(r==='wütre'&&!kil)freezeFx(targets);if(r==='lüpüm'&&!kil)burnFx(targets);if(r==='nag'&&!kil)boltFx(targets);if(r==='tralkantu'&&!kil)thunFx(targets);if(selfT)setTimeout(()=>{pop(60,30,'-'+selfT,'#ff6050');B.red=Math.max(B.red||0,6)},500);for(const e of targets){const p=epos(e);spark(p.x,p.y,r==='amutu'?'#fff6a0':r==='umawtu'?'#a0c8ff':r==='nagtu'?'#ffe080':'#ffffff',10);
      if(e.pend){e.hit=12;pop(p.x,p.y-10,'-'+e.pend,'#ffffff');sfx('hit');if(e.hp<=0&&!quizPend(e)){e.dead=true;e.fadeT=20}e.pend=0}
      else if(e.miss){pop(p.x,p.y-10,'MISS','#a0c0ff');e.miss=0}
      else if(r==='umawtu'&&e.sl){pop(p.x,p.y-10,'zZ','#c0e0ff');sfx('sleep')}
      else if(r==='nagtu'&&e.gr===3){pop(p.x,p.y-10,'↓','#ffe080')}
      else if(r==='küpa'&&kil){pop(p.x,p.y-10,'✋','#ffe080');sfx('block')}}};
  lines.push(eff);
  if(kdQ){if(KW_DMG[r]&&!kil&&targets.length===al.length){for(const e of aliveE())if(e.hp>0){e.hp=0;e.pend=e.pend||1}
      lines.push(N('Kiñe dungun: los wekufü entienden que no tienen nada que hacer contra ti, y se van todos.','Kiñe dungun: the wekufü understand they stand no chance against you, and they all leave.'))}
    else lines.push(N('Kiñe dungun se pierde: hacía falta una orden ★ a todos.','Kiñe dungun is lost: it needed one ★ command to all of them.'))}
  {const sb=aliveE().find(e=>e.hp<=0&&quizPend(e));if(sb){sb.hp=0;if(!B.stagHint&&aliveE().some(e=>e!==sb&&e.hp>0)){B.stagHint=1;lines.push(N(sb.label+' se tambalea, pero no cae mientras los demás sigan aquí: ahuyéntalos primero.',sb.label+' staggers, but it will not fall while the others are still here: drive them off first.'))}}}   // Dec 18 (battle review)
  say(lines,()=>{for(const e of targets)if(e.hp<=0&&!e.dead&&!quizPend(e)){e.dead=true;e.fadeT=20}bossSweep();if(!aliveE().some(x=>x.hp>0))return victory();enemyPhase()});
}
function enemyPhase(){
  const fx=[],fxe=[];let dmgTotal=0;const hitsFx=[];
  if(B.epu&&B.epu.wait){B.epu.wait=0;return say([N('Ka kiñe dungun: la segunda orden.','Ka kiñe dungun: the second command.')],battleMenu)}
  if(B.epu)B.epu=null;
  const tele0=B.tele;   // Dec 18: was the hero brought down by a gathered blow? (the defeat screen then says how to stop it)
  kwSickTick(fx,fxe,hitsFx);   // kutrantu- (Dec 17)
  if(B.o.chain==='llufu'&&B.turn%3===2&&S.hp<maxHP()){S.hp=Math.min(maxHP(),S.hp+6);fx.push('Los chumpall cantan a tu alrededor: su ül te devuelve fuerzas (+6).');fxe.push('The chumpall sing around you: their ül gives you strength back (+6).');hitsFx.push(()=>{spark(60,30,'#7ae0c0',10);sfx('heal')})}
  const hitP=(e,mult,tag)=>{
    if(B.blocked&&B.blocked.has(e)){fx.push(e.label+': ¡bloqueado!');fxe.push(e.label+': blocked!');hitsFx.push(()=>{const p=epos(e);pop(p.x,p.y-10,'✋','#ffe080');sfx('block')});return}
    const T=ET[e.t],rush=B.rush&&B.rush.has(e);
    const dm=(mult||1)*(rush?1.5:1)*(e.fear>0?.5:1)*(e.sick>0?.7:1)*(e.am||1)*(e.am&&!T.boss&&!S.hm&&!B.o.arena&&!B.o.tut&&LONGF?LF_HIT:1);const rawD=Math.round((T.atk+Math.floor(progK()*(T.boss?.3:.6))+rnd(3)-1)*dm);let d=rawD-(S.hm?heroExp().def:def());/* Nov 29: defense used to be subtracted after the floor of 1, so a strong defense turned hits into healing; the floor now comes last */if(!S.hm){d=Math.max(1,d,Math.round(rawD*.6));   /* defense softens a hit but never takes off more than 40% of it, so every region's wekufü still matter */
    /* Ngoyman mapu (the stolen lands and Ngoyman ñi lolo): the last region's wekufü hit through a late-game defense */if(typeof M!=='undefined'&&M&&M.region==='ngoyman'&&!T.boss)d=Math.max(d,Math.round((6+T.atk*.35+rnd(3)-1)*dm))}if(S.hm){const X=heroExp();if(S.hmDef0==null)S.hmDef0=def();d=Math.max(1,Math.round(Math.max(1.5,d,rawD*.6)*heroMul()*maxHP()/X.hp*Math.min(1,Math.max(.4,1-.04*(def()-S.hmDef0)))))}/* weichafe: each defense point gained since the mode began takes 4% off (up to 60%) */if(B.o.tut)d=Math.min(3,Math.max(1,Math.round(d*.4)));let xab=0;if(S.xhp>0){xab=Math.min(S.xhp,d);S.xhp-=xab;d-=xab}S.hp-=d;dmgTotal+=d;
    if(xab&&!d){fx.push(e.label+(tag?tag.es:' te golpea')+', pero un corazón extra recibe el golpe (−'+xab+' ♥ extra).');fxe.push(e.label+(tag?tag.en:' hits you')+', but a bonus heart takes the blow (−'+xab+' bonus ♥).')}   // Dec 17 (evaluation): not «(−0)»
    else{fx.push(e.label+(tag?tag.es:' te golpea')+' (−'+d+(xab?', −'+xab+' ♥ extra':'')+').');fxe.push(e.label+(tag?tag.en:' hits you')+' (−'+d+(xab?', −'+xab+' bonus ♥':'')+').')}
    if(T.drain&&d>0){const hl=Math.ceil(d/2);e.hp=Math.min(e.max,e.hp+hl);fx.push(e.label+' bebe tu fuerza (+'+hl+').');fxe.push(e.label+' drinks your strength (+'+hl+').');hitsFx.push(()=>{const p=epos(e);pop(p.x,p.y-10,'+'+hl,'#80ff90')})}
    hitsFx.push(()=>{const g=!ET[e.t].fly&&!ET[e.t].boss&&GEM_ON;e.lunge=g?22:16;e.lunge0=e.lunge;if(d>0)pop(60,30,'-'+d,'#ff6050');else pop(60,30,'♥','#ffd86a')})};
  for(const e of aliveE()){const T=ET[e.t];
    if(e.hp<=0)continue; // staggered by the ngen's question: it does not act
    if(B.o.final&&/^ngoyman[1-5]$/.test(e.t)){e.ft=(e.ft||0)+1;const ln=e.lanN||0,lim=e.t==='ngoyman5'?2:1;
      if(ln<lim&&!B.lanPending&&((ln===0&&e.ft===2)||(ln===1&&e.ft>=4&&e.hp<e.max*.6))){e.lanN=ln+1;e.hidden=0;B.lanPending=e;
        fx.push(e.label+' alza los brazos y la niebla se vuelve palabras muertas...');fxe.push(e.label+' raises its arms and the fog turns into dead words...');hitsFx.push(()=>{sfx('cast');B.flash=14;B.shake=10;B.lanFx={e,t:0,cast:0}});continue}}
    if(e.sl>0){e.sl--;fx.push(e.label+' duerme.');fxe.push(e.label+' is asleep.');continue}
    if(e.stun>0){e.stun--;e.skipT=B.turn;const w=e.stunWhy;e.stunWhy=0;
      if(w==='down'){fx.push(e.label+' se levanta del suelo y pierde su turno.');fxe.push(e.label+' gets up off the ground and loses its turn.')}
      else if(w==='back'){fx.push(e.label+' todavía retrocede.');fxe.push(e.label+' is still backing away.')}
      else{fx.push(e.label+' pierde su turno.');fxe.push(e.label+' loses its turn.')}continue}
    if(e.t==='ngoyam'&&Math.random()<.3&&(S.sp||0)>0){S.sp--;fx.push(e.label+' te susurra el olvido: pierdes un punto de newen (✦).');fxe.push(e.label+' whispers forgetting to you: you lose one newen point (✦).');hitsFx.push(()=>{pop(60,30,'−✦','#c0b8ff');sfx('bad')});continue}
    if(e.t==='ngoyman1'||e.t==='llufu1'){const wat=e.t==='llufu1';
      if(!e.hidden&&e.hideT>0){e.hideT--;if(e.hideT<=0){e.hidden=1;fx.push(wat?'El agua oscura vuelve a tragarse al Millalobo.':'La niebla vuelve a tragarse a Ti Fütra Ngoymatulfe.');fxe.push(wat?'The dark water swallows the Millalobo again.':'The fog swallows Ti Fütra Ngoymatulfe again.');continue}}
      if(!e.hidden&&!e.hideT&&B.turn===0){e.hidden=1;fx.push(wat?'El Millalobo se hunde en el agua oscura: no ves dónde golpear.':'El velo de niebla se cierra sobre el gran olvido: no ves dónde golpear.');fxe.push(wat?'The Millalobo sinks into the dark water: you cannot see where to strike.':'The veil of fog closes over the great forgetting: you cannot see where to strike.');continue}
      if(!wat&&B.turn>0&&B.turn%3===2){hitP(e,2.0,{es:': dos garras de niebla salen del velo y te cruzan el pecho',en:': two claws of fog lash out of the veil and rake your chest'});hitsFx.push(()=>B.shake=10);continue}
      hitP(e,e.hidden?1:1.3,wat?{es:' te golpea con una aleta desde lo oscuro',en:' strikes you with a flipper from the dark'}:{es:' te azota con un jirón de niebla',en:' lashes you with a shred of fog'});continue}
    if(e.t==='llufu2'){
      if(!e.armor){e.armorT=(e.armorT||0)-1;if(e.armorT<=0){e.armor=1;fx.push('La coraza de huesos de ballena del Millalobo vuelve a cerrarse.');fxe.push('The Millalobo\'s whalebone breastplate closes again.');continue}}
      hitP(e,B.turn%3===2?1.5:1,{es:' golpea con sus puños',en:' strikes with his fists'});continue}
    if(e.t==='llufu4'){
      if(!e.seals)e.seals=[];
      if(!e.seals.length&&B.turn>0&&B.turn%3===0){const pool=S.roots.filter(q=>!ROOTS[q].imp);let code=pool[rnd(pool.length)];if(Math.random()<.4)code+='kil';e.seals=[code];
        fx.push('¡El piwke del Millalobo alza una barrera de luz! '+sealGloss(code,'es'));fxe.push('The Millalobo\'s heart raises a barrier of light! '+sealGloss(code,'en'));hitsFx.push(()=>{sfx('cast');B.flash=10});continue}
      hitP(e,1.1,{es:' late con fuerza y el agua te golpea',en:' beats hard and the water slams you'});continue}
    if(e.t==='llufu5'){
      if(B.en.length<4&&Math.random()<.3){const t2=Math.random()<.5?'kowek':'mawek',ne=mkEnemy(t2);B.en.push(ne);relabel();
        fx.push('El Millalobo llama a las aguas: ¡'+ne.label+' aparece!');fxe.push('The Millalobo calls the waters: '+ne.label+' appears!');continue}
      if(B.turn%3===2){hitP(e,1.9,{es:' se deja caer entero sobre ti',en:' crashes his whole body down on you'});continue}
      hitP(e,.9);hitP(e,.9,{es:' barre con las aletas',en:' sweeps with his flippers'});continue}
    if(e.t==='ngoyman3'){
      if(B.turn>0&&B.turn%4===3){if((S.sp||0)>0)S.sp--;hitP(e,1.9,{es:': un latido de losa te aplasta contra el suelo (−✦)',en:': a stone-slab beat crushes you to the ground (−✦)'});hitsFx.push(()=>{B.shake=12;pop(60,30,'−✦','#c0b8ff');sfx('bad')});continue}
      if(!e.armor){e.armorT=(e.armorT||0)-1;if(e.armorT<=0){e.armor=1;fx.push('La coraza gris del piwke vuelve a cerrarse.');fxe.push('The grey crust of the heart closes again.');continue}}
      if(B.turn%2===1&&(S.sp||0)>0){S.sp--;fx.push('El piwke del olvido late: una palabra tuya se borra (−✦).');fxe.push('The heart of forgetting beats: one of your words is erased (−✦).');hitsFx.push(()=>{pop(60,30,'−✦','#c0b8ff');sfx('bad')});hitP(e,.7,{es:' te golpea con su latido',en:' strikes you with its beat'});continue}
      hitP(e);continue}
    if(e.t==='ngoyman2'){
      if(B.tele){B.tele=false;hitP(e,2.6,{es:': el puño de piedra, cargado con toda la niebla de la sala, cae entero sobre ti',en:': the stone fist, laden with all the fog in the hall, comes down whole upon you'});hitsFx.push(()=>B.shake=14);continue}
      if(B.turn>0&&B.turn-(e.lastTele||-9)>3&&Math.random()<.3){B.tele=true;e.lastTele=B.turn;fx.push('Fütra Ngoymatulfe junta toda la niebla de la sala sobre su puño...');fxe.push('Fütra Ngoymatulfe gathers all the fog in the hall over its fist...');continue}
      if(!e.seals)e.seals=[];
      if(!e.seals.length&&B.turn>0&&B.turn%4===0){const pool=S.roots.filter(q=>!ROOTS[q].imp);let code=pool[rnd(pool.length)];if(Math.random()<.4)code+='kil';e.seals=[code];
        fx.push('¡Fütra Ngoymatulfe alza una barrera de luz robada! '+sealGloss(code,'es'));fxe.push('Fütra Ngoymatulfe raises a barrier of stolen light! '+sealGloss(code,'en'));hitsFx.push(()=>{sfx('cast');B.flash=10});continue}
      if(B.en.length<4&&Math.random()<.3){const t2=SUMMONP[rnd(SUMMONP.length)],ne=mkEnemy(t2);B.en.push(ne);relabel();
        fx.push('El olvido recuerda a tus enemigos: ¡'+ne.label+' sale de la niebla!');fxe.push('The forgetting remembers your enemies: '+ne.label+' steps out of the fog!');continue}
      if(B.turn%3===2){hitP(e,2.0,{es:' descarga el golpe del olvido',en:' brings down the blow of forgetting'});continue}
      if(Math.random()<.25&&(S.sp||0)>0){S.sp--;fx.push('Fütra Ngoymatulfe aspira tus palabras (−✦).');fxe.push('Fütra Ngoymatulfe breathes in your words (−✦).');hitsFx.push(()=>{pop(60,30,'−✦','#c0b8ff');sfx('bad')})}
      hitP(e,.8);hitP(e,.8,{es:' golpea otra vez',en:' strikes again'});continue}
    if(e.t==='ngoyman4'){
      if(B.turn>0&&B.turn%4===2&&!S.curse){S.curse=1;hitP(e,1.6,{es:': los seis ojos arden a la vez y su mirada te marca (maldición: fuerza −2)',en:': all six eyes blaze at once and their gaze marks you (curse: strength −2)'});hitsFx.push(()=>sfx('bad'));continue}
      if(!e.armor){e.armorT=(e.armorT||0)-1;if(e.armorT<=0){e.armor=1;fx.push('La oscuridad se espesa alrededor de Füta Dumiñ: su coraza de sombra se rehace.');fxe.push('The darkness thickens around Füta Dumiñ: its crust of shadow reforms.');continue}}
      if(B.turn>0&&B.turn%3===0){hitP(e,2.0,{es:': la noche entera se te viene encima',en:': the whole night comes down on you'});hitsFx.push(()=>B.shake=10);continue}
      if(Math.random()<.25&&(S.sp||0)>0){S.sp--;fx.push('Seis ojos apagados te miran a la vez: una palabra se te borra (−✦).');fxe.push('Six burnt-out eyes look at you at once: one of your words is erased (−✦).');hitsFx.push(()=>{pop(60,30,'−✦','#c0b8ff');sfx('bad')})}
      hitP(e,.85);hitP(e,.85,{es:' golpea con un brazo de humo',en:' strikes with an arm of smoke'});continue}
    if(e.t==='ngoyman5'){
      if(B.turn>0&&B.turn%4===2){const st2=Math.min(2,S.sp||0);S.sp-=st2;const hl=Math.min(e.max||ET[e.t].hp,e.hp+12)-e.hp;e.hp+=hl;
        hitP(e,1.2,{es:': la boca sin fondo aspira: te roba palabras (−'+st2+'✦) y recupera fuerzas (+'+hl+')',en:': the bottomless mouth inhales: it steals your words (−'+st2+'✦) and recovers strength (+'+hl+')'});
        hitsFx.push(()=>{sfx('bad');const p2=epos(e);pop(p2.x,p2.y-10,'+'+hl,'#80ff90')});continue}
      if(!e.seals)e.seals=[];
      if(!e.seals.length&&B.turn>0&&B.turn%3===0){const pool=S.roots.filter(q=>!ROOTS[q].imp);let code=pool[rnd(pool.length)];if(Math.random()<.4)code+='kil';e.seals=[code];
        fx.push('¡Rüf Fütra Ngoymatulfe alza una barrera de luz robada! '+sealGloss(code,'es'));fxe.push('Rüf Fütra Ngoymatulfe raises a barrier of stolen light! '+sealGloss(code,'en'));hitsFx.push(()=>{sfx('cast');B.flash=10});continue}
      if(B.en.length<4&&Math.random()<.3){const t2=SUMMONP[rnd(SUMMONP.length)],ne=mkEnemy(t2);B.en.push(ne);relabel();
        fx.push('El olvido recuerda a tus enemigos: ¡'+ne.label+' sale de la niebla!');fxe.push('The forgetting remembers your enemies: '+ne.label+' steps out of the fog!');continue}
      if(B.turn%3===2){hitP(e,2.3,{es:': la boca sin fondo se cierra sobre ti',en:': the bottomless mouth closes over you'});hitsFx.push(()=>B.shake=12);continue}
      if(Math.random()<.3&&(S.sp||0)>0){S.sp--;fx.push('Rüf Fütra Ngoymatulfe aspira tus palabras (−✦).');fxe.push('Rüf Fütra Ngoymatulfe breathes in your words (−✦).');hitsFx.push(()=>{pop(60,30,'−✦','#c0b8ff');sfx('bad')})}
      hitP(e,.85);hitP(e,.85,{es:' golpea otra vez',en:' strikes again'});continue}
    if(ET[e.t].art&&!(e.dreaming||e.hidden)){   // the shades in the cave of forgetting: every third turn they swell with fog and strike hard
      if(e.tl){e.tl=0;B.tele=false;hitP(e,1.9,{es:' descarga todo su olvido sobre ti',en:' unloads all its forgetting on you'});hitsFx.push(()=>B.shake=12);continue}
      if(B.turn>0&&B.turn%3===0&&!B.tele){B.tele=true;e.tl=1;fx.push(e.label+' se hincha de niebla, a punto de lanzarse.');fxe.push(e.label+' swells with fog, about to strike.');continue}
      hitP(e);continue}
    if(e.t==='walichu'){
      if(!e.dreaming&&e.dreamT>0){e.dreamT--;
        if(e.dreamT<=0){e.dreaming=1;fx.push('El Walichu vuelve a envolverse en su sueño gris.');fxe.push('The Walichu wraps itself in its grey dream again.');continue}}
      if(e.dreaming&&B.turn%2===0&&(S.sp||0)>0){S.sp--;fx.push('El Walichu te susurra el olvido: pierdes un punto de newen (✦).');fxe.push('The Walichu whispers forgetting to you: you lose one newen point (✦).');hitsFx.push(()=>{pop(60,30,'−✦','#c0b8ff');sfx('bad')});hitP(e,.6,{es:' te roza con sus dedos de polvo',en:' brushes you with its dust fingers'});continue}
      hitP(e,e.dreaming?.8:1.3,e.dreaming?{es:' te golpea entre sueños',en:' strikes you from inside its dream'}:{es:' te desgarra con sus garras, bien despierto',en:' tears at you with its claws, wide awake'});continue}
    if(e.t==='kaleuche'){
      if(B.tele){B.tele=false;hitP(e,2.2,{es:' te embiste con su proa',en:' rams you with its prow'});continue}
      if(!e.hidden&&e.hideT>0){e.hideT--;if(e.hideT<=0){e.hidden=1;fx.push('La niebla se cierra: el Kalewche desaparece en ella.');fxe.push('The fog closes in: the Kalewche disappears into it.');continue}}
      if(!e.hidden&&!e.hideT&&B.turn===0){e.hidden=1;fx.push('El Kalewche se esconde en la niebla.');fxe.push('The Kalewche hides in the fog.');continue}
      const roll=Math.random(),mc=aliveE().filter(x=>x.t==='mawek').length;
      if(roll<.28&&B.turn>0&&B.turn-(e.lastTele||-9)>2){B.tele=true;e.lastTele=B.turn;fx.push('El Kalewche despliega sus velas: el viento muerto lo empuja hacia ti.');fxe.push('The Kalewche unfurls its sails: a dead wind pushes it toward you.');continue}
      if(roll<.45&&mc<1&&B.en.length<5){const ne=mkEnemy('mawek');if(!S.roots.includes('nagtu'))ne.gr=999;B.en.push(ne);relabel();fx.push('¡Del barco baja '+ne.label+'!'+(ne.gr>99?' Se posa en el agua, al alcance de tus palabras.':''));fxe.push(ne.label+' comes down from the ship!'+(ne.gr>99?' It settles on the water, within reach of your words.':''));continue}   // Dec 17 (QA): without nagtu- (an optional lesson) it does not fly
      hitP(e);continue}
    if(e.t==='cherrufe'){
      if(B.tele){B.tele=false;hitP(e,2.2,{es:' te cae encima como un río de lava',en:' falls on you like a river of lava'});continue}
      if(!e.armor&&e.armorT>0){e.armorT--;if(e.armorT<=0){e.armor=1;fx.push('La lava se endurece: la coraza del Cherufe vuelve.');fxe.push("The lava hardens: the Cherufe's crust comes back.");continue}}
      if(!e.burn&&e.cool>0){e.cool--;if(e.cool<=0){e.burn=1;fx.push('El Cherufe vuelve a arder.');fxe.push('The Cherufe bursts into flame again.');continue}}
      const roll=Math.random(),kc=aliveE().filter(x=>x.t==='kutral').length;
      if(roll<.28&&B.turn>0&&B.turn-(e.lastTele||-9)>2){B.tele=true;e.lastTele=B.turn;fx.push('El Cherufe levanta los brazos: la lava hierve a sus pies.');fxe.push('The Cherufe raises its arms: the lava boils at its feet.');continue}
      if(roll<.45&&kc<1&&B.en.length<5){const ne=mkEnemy('kutral');B.en.push(ne);relabel();fx.push('¡El Cherufe lanza una chispa: aparece '+ne.label+'!');fxe.push('The Cherufe throws a spark: '+ne.label+' appears!');continue}
      hitP(e);continue}
    if(e.t==='witranalwe'){
      if(B.tele){B.tele=false;hitP(e,2.2,{es:' se lanza sobre ti',en:' lunges at you'});continue}
      if(!e.tall&&e.low>0){e.low--;if(e.low<=0){e.tall=1;fx.push('Witranalwe vuelve a erguirse, altísimo.');fxe.push('The Witranalwe rises up again, towering.');continue}}
      const roll=Math.random(),kc=aliveE().filter(x=>x.t==='kolokolo').length;
      if(roll<.3&&B.turn>0&&B.turn-(e.lastTele||-9)>2){B.tele=true;e.lastTele=B.turn;fx.push('Witranalwe se agacha y junta fuerza para lanzarse.');fxe.push('The Witranalwe crouches and gathers strength to lunge.');continue}
      if(roll<.48&&kc<1&&B.en.length<5){const ne=mkEnemy('kolokolo');B.en.push(ne);relabel();fx.push('¡Witranalwe llama a '+ne.label+'!');fxe.push('The Witranalwe calls '+ne.label+'!');continue}
      hitP(e);continue}
    if(e.t==='trelke'){
      if(B.tele){B.tele=false;hitP(e,2.2,{es:' te envuelve',en:' wraps around you'});continue}
      const roll=Math.random(),laf=aliveE().filter(x=>x.t==='laftrache').length;
      if(roll<.32&&B.turn>0){B.tele=true;fx.push('Trülke-wekufü se estira, listo para envolverte.');fxe.push('Trülke-wekufü stretches out, ready to wrap you up.');continue}
      if(roll<.52&&laf<1&&B.en.length<5){const ne=mkEnemy('laftrache');B.en.push(ne);relabel();fx.push('¡Trülke-wekufü llama a '+ne.label+'!');fxe.push('Trülke-wekufü calls up '+ne.label+'!');continue}
      hitP(e);continue}
    if(e.t==='llawfen'){llawTurn(e,hitP,fx,fxe,hitsFx);continue}
    const SBK={chinifilu:['El Chiñifilu te salpica con el barro podrido del fondo','The Chiñifilu splashes you with the rotten mud of the deep'],
      piwuchen:['El Piwüchen alcanza a rozarte el cuello con su boca de aguja','The Piwüchen grazes your neck with its needle mouth'],
      wallipen:['La sombra torcida del Wallepeñ te pasa por encima','The Wallepeñ\'s crooked shadow passes over you'],
      trawko:['El Trawko te lanza un puñado de astillas envenenadas','The Trawko flings a handful of poisoned splinters at you'],
      chadikura:['El polvo de sal del Elëngasëm te entra en la boca y los ojos','The Elëngasëm\'s salt dust gets into your mouth and eyes'],
      kalku:['El Fütra Kalku sopla un aliento de enfermedad sobre ti','The Fütra Kalku breathes a sickness over you']};
    if(SBK[e.t]&&!S.kutran&&B.turn>0&&Math.random()<.22){S.kutran=1;
      fx.push(SBK[e.t][0]+': te entra un weda kutran (fuerza −3, defensa −2). Solo el Lawentun lo cura.');
      fxe.push(SBK[e.t][1]+': a weda kutran takes hold of you (strength −3, defense −2). Only Lawentun can cure it.');
      hitsFx.push(()=>sfx('bad'));continue}
    if(e.t==='chinifilu'){
      if(B.turn>0&&B.turn%3===0){hitP(e,2.1,{es:' te envuelve en sus anillos y aprieta hasta crujir',en:' wraps you in its coils and squeezes until something creaks'});continue}
      if(!S.curse&&Math.random()<.3){S.curse=1;fx.push('El Chiñifilu escupe un chorro de agua helada: quedas con maldición (fuerza −2). El lawen la quita.');fxe.push('The Chiñifilu spits a jet of icy water: you are cursed (strength −2). Lawen lifts it.');hitsFx.push(()=>sfx('bad'));continue}
      hitP(e);continue}
    if(e.t==='piwuchen'){
      if(B.turn>0&&B.turn%3===0&&(S.sp||0)>0){S.sp--;fx.push('El silbido agudo del Piwüchen te aturde: pierdes un punto de newen (✦).');fxe.push('The Piwüchen\'s shrill whistle rattles you: you lose one newen point (✦).');hitsFx.push(()=>{pop(60,30,'−✦','#c0b8ff');sfx('bad')});continue}
      hitP(e,Math.random()<.35?1.8:1,{es:' baja en picada y te muerde',en:' dives and bites you'});continue}
    if(e.t==='wallipen'){
      if(B.turn>0&&B.turn%3===0){hitP(e,1.8,{es:' exhala un aliento de escarcha que te golpea como una ola',en:' breathes out a frost that slams into you like a wave'});hitsFx.push(()=>B.shake=8);continue}
      if(!S.chill&&Math.random()<.3){S.chill=3;fx.push('El Wallepeñ te clava su mirada torcida: te tiemblan las manos (fuerza −2 por unos turnos).');fxe.push('The Wallepeñ fixes you with its crooked gaze: your hands shake (strength −2 for a few turns).');hitsFx.push(()=>sfx('bad'));continue}
      if(!e.armor&&e.armorT>0){e.armorT--;if(e.armorT<=0){e.armor=1;fx.push('El agua se congela sobre el Wallepeñ: su coraza de hielo vuelve.');fxe.push('Water freezes over the Wallepeñ: its ice crust returns.');continue}}
      hitP(e);continue}
    if(e.t==='trawko'){
      if(B.tele){B.tele=false;hitP(e,2.6,{es:' descarga su hacha con las dos manos',en:' brings its axe down with both hands'});continue}
      if(Math.random()<.3&&B.turn>0&&B.turn-(e.lastTele||-9)>2){B.tele=true;e.lastTele=B.turn;fx.push('El Trawko levanta su hacha sobre la cabeza...');fxe.push('The Trawko raises its axe over its head...');continue}
      hitP(e);continue}
    if(e.t==='chadikura'){
      if(B.turn>0&&B.turn%3===0){hitP(e,2.1,{es:' golpea el suelo: una ola de sal te sacude',en:' pounds the ground: a wave of salt rocks you'});hitsFx.push(()=>{B.shake=10});continue}
      if(!e.armor&&e.armorT>0){e.armorT--;if(e.armorT<=0){e.armor=1;fx.push('La sal vuelve a cristalizar: la coraza del Elëngasëm se rehace.');fxe.push('The salt crystallizes again: the Elëngasëm\'s crust reforms.');continue}}
      hitP(e);continue}
    if(e.t==='epunamun'){
      if(!e.parry&&Math.random()<.3){e.parry=1;fx.push('El Epunamun cruza sus dos lanzas y espera tu golpe.');fxe.push('The Epunamun crosses his two spears and waits for your blow.');continue}
      hitP(e,.85);hitP(e,.85,{es:' gira y golpea con la segunda lanza',en:' spins and strikes with the second spear'});continue}
    if(e.t==='yewen'){
      // it calls up what shame is made of: sorrow, anger, fear, mockery, the school that forbade the language
      const YK=B.ngoyCall?YEWEN_KIN.concat(['ngoysum']):YEWEN_KIN,mins=aliveE().filter(x=>YK.includes(x.t)).length;
      // it keeps calling them for the whole fight: on the first turn, every third turn, and every other turn once the field is clear
      if(mins<2&&(B.turn===0||B.turn%3===0||(mins===0&&B.turn%2===0))){
        B.en=B.en.filter(x=>!x.dead||x.fadeT>0);   // clear out the fallen so the line never fills up
        const have=new Set(aliveE().map(x=>x.t)),pool=YK.filter(t=>!have.has(t));let t=pool[rnd(pool.length)]||YK[rnd(YK.length)];
        if(B.ngoyCall===1&&!have.has('ngoysum')){t='ngoysum';B.ngoyCall=2}
        const ne=mkEnemy(t);B.en.push(ne);relabel();const L2=YEWEN_CALL[t];
        fx.push('El Yewen abre la capucha y de adentro sale '+ne.label+': '+L2[0]);fxe.push('The Yewen opens its hood and out comes '+ne.label+': '+L2[1]);hitsFx.push(()=>{sfx('bad');B.shake=6});continue}
      if(B.turn>0&&B.turn%4===1&&(S.sp||0)>0){S.sp--;hitP(e,1.0,{es:' susurra desde la capucha: «lo dices mal, mejor cállate». Las palabras se te atascan (−✦)',en:' whispers from inside the hood: "you say it wrong, better stay quiet". The words stick in your throat (−✦)'});hitsFx.push(()=>pop(60,30,'−✦','#c0b8ff'));continue}
      if(B.turn>0&&B.turn%4===3){hitP(e,2.4,{es:' te mira por fin, y la mirada pesa como una mochila de piedras: se te hunden los hombros',en:' finally looks at you, and the look weighs like a backpack of stones: your shoulders sink'});hitsFx.push(()=>B.shake=10);continue}
      if(Math.random()<.3){hitP(e,1.5,{es:' descarga el bastón del candado contra ti',en:' brings the padlock staff down on you'});hitsFx.push(()=>B.shake=7);continue}
      if(!S.curse&&Math.random()<.25){S.curse=1;fx.push('El Yewen se ríe bajito, sin boca. Te arde la cara: quedas con maldición (fuerza −2). El lawen la quita.');fxe.push('The Yewen laughs quietly, without a mouth. Your face burns: you are cursed (strength −2). Lawen lifts it.');hitsFx.push(()=>sfx('bad'));continue}
      hitP(e,1.15);continue}
    if(e.t==='wenangkun'){
      if((S.sp||0)>0&&Math.random()<.3){S.sp--;fx.push(e.label+' llora en silencio, y la pena se te contagia: pierdes un punto de newen (✦).');fxe.push(e.label+' weeps in silence, and the sorrow spreads to you: you lose one newen point (✦).');hitsFx.push(()=>pop(60,30,'−✦','#9ad0ff'));continue}
      hitP(e,1,{es:' te deja caer encima su lluvia gris',en:' lets its grey rain fall on you'});continue}
    if(e.t==='llukalfe'){
      if(e.tall&&Math.random()<.4){hitP(e,1.6,{es:' se inclina sobre ti, enorme, y te aplasta con su sombra',en:' leans over you, huge, and crushes you with its shadow'});continue}
      hitP(e);continue}
    if(e.t==='ayentufe'){
      if(!e.hidden&&e.hideT>0){e.hideT--;if(e.hideT<=0){e.hidden=1;fx.push(e.label+' se vuelve a esconder entre la gente, riéndose.');fxe.push(e.label+' hides in the crowd again, laughing.');continue}}
      hitP(e,1,{es:' te apunta y se ríe: «¡Ja! ¿Y eso qué idioma es? ¡Habla bien!»',en:' points at you and laughs: "Ha! What language is that even? Talk properly!"'});continue}
    if(e.t==='ngoysum'){
      if((S.sp||0)>0&&Math.random()<.35){S.sp--;hitP(e,.8,{es:' te sopla su niebla en la boca: se te olvida una palabra (−✦)',en:' breathes its fog into your mouth: a word is forgotten (−✦)'});hitsFx.push(()=>pop(60,30,'−✦','#c0b8ff'));continue}
      hitP(e,1.3,{es:' te cubre con la niebla del gran olvido',en:' wraps you in the fog of the great forgetting'});continue}
    if(e.t==='profe'){
      if(Math.random()<.35){hitP(e,1.7,{es:' te golpea la mano con la regla: «¡En esta sala se habla castellano!»',en:' cracks the ruler across your hand: "In this classroom we speak Spanish!"'});hitsFx.push(()=>B.shake=6);continue}
      if(!S.curse&&Math.random()<.3){S.curse=1;fx.push(e.label+' te manda al rincón con las orejas rojas: quedas con maldición (fuerza −2). El lawen la quita.');fxe.push(e.label+' sends you to the corner with burning ears: you are cursed (strength −2). Lawen lifts it.');hitsFx.push(()=>sfx('bad'));continue}
      hitP(e);continue}
    if(e.t==='kalku'){
      const ac=aliveE().filter(x=>x.t==='anchi').length;
      if(ac<1&&B.en.length<5&&Math.random()<.35){const ne=mkEnemy('anchi');B.en.push(ne);relabel();fx.push('El Fütra Kalku llama a su creación: ¡aparece '+ne.label+'!');fxe.push('The Fütra Kalku calls his creation: '+ne.label+' appears!');continue}
      if(!S.curse&&Math.random()<.3){S.curse=1;fx.push('El Fütra Kalku te apunta con el dedo y susurra: quedas con maldición (fuerza −2). El lawen la quita.');fxe.push('The Fütra Kalku points at you and whispers: you are cursed (strength −2). Lawen lifts it.');hitsFx.push(()=>sfx('bad'));continue}
      if(B.turn>0&&B.turn%3===0){hitP(e,2.0,{es:' descarga un latigazo de sombra',en:' lashes you with a whip of shadow'});continue}
      hitP(e);continue}
    if(T.boss){
      if(B.turn>0&&B.turn%3===0)hitP(e,1.6,{es:' te embiste con todas sus fuerzas',en:' charges you with all its strength'});
      else hitP(e);continue}
    if(e.t==='anchi'&&Math.random()<.3){const hurt=aliveE().filter(x=>x!==e&&x.hp<x.max);if(hurt.length){const h=hurt[0];h.hp=Math.min(h.max,h.hp+5);fx.push(e.label+' brilla y cura a '+h.label+' (+5).');fxe.push(e.label+' glows and heals '+h.label+' (+5).');hitsFx.push(()=>{const p=epos(h);pop(p.x,p.y-10,'+5','#80ff90');sfx('heal')});continue}}
    if(T.twice){hitP(e,.7);hitP(e,.7,{es:' vuelve a morder',en:' bites again'});continue}
    if((e.t==='chonchon'||T.curse)&&!S.curse&&Math.random()<.25&&!(B.blocked&&B.blocked.has(e))){S.curse=1;fx.push(e.label+' grita "¡tue, tue!": quedas con maldición (fuerza −2). El lawen la quita.');fxe.push(e.label+' cries "tue, tue!": you are cursed (strength −2). Lawen lifts it.');hitsFx.push(()=>sfx('bad'));continue}
    hitP(e)}
  for(const e of aliveE()){if(e.gr>0)e.gr--;if(e.fear>0)e.fear--}
  if(S.chill>0)S.chill--;
  if(S.gear.lafkenkura&&S.hp>0&&S.hp<maxHP()){S.hp=Math.min(maxHP(),S.hp+2)}
  B.blocked=null;B.rush=null;if(B.sky>0)B.sky--;B.turn++;
  const lines=[];
  if(fx.length){briefFx(fx,fxe);const l=N(fx.join(' '),fxe.join(' '));l.auto=1;l.fx=()=>{hitsFx.forEach(f=>f());if(dmgTotal){B.pendHurt=aliveE().some(e=>e.lunge0===22&&e.lunge>0)?10:1}};lines.push(l)}
  const bossE=aliveE().find(x=>ET[x.t].boss),bn=bossE?ET[bossE.t].name:'';
  if(bossE&&bossE.hp<=0)B.tele=false;   // Dec 18: a staggering boss gathers nothing
  if(B.tele&&bossE)lines.push(L(bn,'Küpaley '+bn+'!','¡'+bn+' viene!',bn+' is coming!'));
  if(bossE&&bossE.hidden&&!B.hideHint&&B.turn>=1&&S.roots.includes('tripa')){B.hideHint=1;lines.push(N('Pista: escondido en la niebla, nada lo alcanza. Quizás si le dices que salga...','Hint: hidden in the fog, nothing reaches it. Maybe if you tell it to come out...'))}
  if(aliveE().some(x=>x.armor)&&!B.armorHint&&B.turn>=1){B.armorHint=1;lines.push(N('Pista: los golpes rebotan en la coraza de piedra. Quizás si le dices que se quiebre...','Hint: blows bounce off the stone crust. Maybe if you tell it to break...'))}
  if(bossE&&bossE.t==='cherrufe'&&bossE.burn&&!B.fireHint&&B.turn>=2&&S.roots.includes('wütre')){B.fireHint=1;lines.push(N('Pista: su fuego te quema cada vez que lo atacas. El frío podría apagarlo.','Hint: its fire burns you every time you attack it. The cold could put it out.'))}
  if(bossE&&bossE.t==='witranalwe'&&bossE.tall&&!B.tallHint&&B.turn>=1){B.tallHint=1;lines.push(N('Pista: erguido así, nada lo alcanza. Quizás si le dices que vuelva atrás...','Hint: standing tall like that, nothing reaches it. Maybe if you tell it to go back...'))}
  if(bossE&&bossE.seals&&bossE.seals.length&&B.turn%3===1){lines.push(N('Los sellos de luz giran alrededor de '+bossE.label+'. '+sealGloss(bossE.seals[0],'es'),'The seals of light spin around '+bossE.label+'. '+sealGloss(bossE.seals[0],'en')))}
  if(B.tele&&!B.teleHint&&bossE){B.teleHint=1;lines.push(N('Pista: dile que no venga (küpa- con -kil-), a él solo o a todos, con la terminación correcta.','Hint: tell it not to come (küpa- with -kil-), to it alone or to all of them, with the right ending.'))}
  if(tele0&&!B.tele&&S.hp<=0)B.teleKO=1;
  say(lines,()=>{
    if(S.hp<=0&&B.o.tut)S.hp=1;
    if(S.hp<=0){S.hp=0;return defeat()}
    battleMenu()});
}
const LLSING=[['Kallfüko','de pelo como agua quieta','with hair like still water'],['Milla ül','que canta con dos voces','who sings with two voices'],['Lafkenray','coronada de espuma','crowned with foam'],['Kürüko','el más viejo de todos','the oldest of them all']];
function llufuStage(nx){
  const e=mkEnemy(nx);B.en=[e];relabel();B.tele=false;B.blocked=null;B.rush=null;sfx('lvl');B.flash=16;B.shake=10;
  S.hp=maxHP();S.sp=SPMAX;e.hp-=12;
  const k={llufu2:0,llufu3:1,llufu4:2,llufu5:3}[nx],[snm,sd,sde]=LLSING[k];
  const forms={llufu2:[N('¡Las aguas se abren! El Millalobo se alza hasta la cintura: lleva una coraza de huesos de ballena atada con cochayuyo.','The waters part! The Millalobo rises to the waist, wearing a breastplate of whale bones lashed with kelp.')],
    llufu3:[N('¡Al Millalobo le brotan alas! Salta del agua en un gran arco, con las alas abiertas y las aletas tendidas: el agua entera se vuelve un remolino.','The Millalobo sprouts wings! He leaps from the water in a great arc, wings spread and flippers out: the whole water becomes a whirlpool.')],
    llufu4:[N('Su pecho se abre y aparece su piwke: un corazón de oro que late luz robada, protegido por barreras.','His chest opens and his piwke appears: a heart of gold beating with stolen light, guarded by barriers.')],
    llufu5:[N('El Millalobo entero se alza sobre una ola, más grande que la ruka más grande: Rüf Millalobo, el rey del mar.','The whole Millalobo rises on a swell, bigger than the biggest ruka: Rüf Millalobo, the king of the sea.')]}[nx];
  forms.push(N('El chumpall '+snm+', '+sd+', canta a tu lado: tu piwke y tu newen se llenan de nuevo, y su ül alcanza al Millalobo (−12).','The chumpall '+snm+', '+sde+', sings at your side: your hearts and your newen fill again, and their ül reaches the Millalobo (−12).'));
  say(forms,battleMenu);
}
function postLlufu(){
  S.flags.chboss=1;S.gear.lafkenkura=1;persist();sfx('lvl');
  say([N('El Rüf Millalobo deja de luchar: el ül de los chumpall lo envuelve y le enfría la furia. En paz, inclina la corona ante ti y se hunde despacio hacia su palacio, tan hondo que ni los chumpall lo conocen. El agua queda limpia y quieta.','The Rüf Millalobo stops fighting: the chumpall\'s ül wraps around him and cools his fury. At peace, he bows his crown to you and sinks slowly toward his palace, so deep not even the chumpall know it. The water is left clean and still.'),
    L('Ñidol chumpall','Chaltu may, '+nm()+'. Taiñ lafken montülngerkey.','Gracias, '+nm()+'. Nuestro mar se salvó.','Thank you, '+nm()+'. Our sea has been saved.'),
    N('Los cinco cantores chumpall te rodean y cantan juntos una sola vez. El agua entera brilla.','The five chumpall singers surround you and sing together, just once. The whole water glows.'),
    Object.assign(L('','Lafkenkura!','La ñidol chumpall te regala una lafkenkura, una piedra del mar: desde ahora recuperas 2 de newen en cada turno de pelea.','The chumpall leader gives you a lafkenkura, a sea stone: from now on you recover 2 newen every battle turn.'),{fx:()=>sfx('lvl')})],
    ()=>gainPiwke([N('Y entre las algas, algo rojo brilla...','And among the kelp, something red glints...')]));
}
function ngoyStage(n){
  const e=mkEnemy('ngoyman'+n);B.en=[e];relabel();B.tele=false;B.blocked=null;B.rush=null;sfx('lvl');B.flash=16;B.shake=10;
  const ls=n===2?[N('El velo de niebla se rasga de arriba abajo... y detrás se levanta un coloso de piedra, bloque sobre bloque, sostenido solo por la luz del olvido que brilla entre las junturas. Dos ojos como lunas apagadas te buscan.','The veil of fog tears from top to bottom... and behind it rises a colossus of stone, block on block, held together only by the light of the forgetting shining between the joints. Two eyes like burnt-out moons search for you.'),
      N('Fütra Ngoymatulfe: el gran olvido tiene cuerpo.','Fütra Ngoymatulfe: the great forgetting has a body.')]
    :n===3?[L('','Kalewetuy!','¡Cambió de forma!','It has changed form!'),N('¡El coloso se desmorona, bloque por bloque! Entre las piedras caídas queda lo único que lo sostenía: un piwke enorme de piedra, envuelto en raíces y en una coraza de olvido, latiendo despacio.','The colossus crumbles, block by block! Among the fallen stones is left the only thing that held it up: a huge heart of stone, wrapped in roots and in a crust of forgetting, beating slowly.'),
      N('Es el corazón del gran olvido. Cada latido borra una palabra en alguna parte.','It is the heart of the great forgetting. Every beat erases a word somewhere.')]
    :n===4?[L('','Kalewetuy!','¡Cambió de forma!','It has changed form!'),N('¡El piwke de piedra se parte en dos... y no deja de latir! Lo que sale de la grieta es noche pura: la niebla entera se dobla hacia adentro y se levanta una figura más vasta todavía, con seis ojos apagados y cuernos de humo.','The stone heart splits in two... and does not stop beating! What pours from the crack is pure night: the whole fog folds inward and a vaster figure yet rises, with six burnt-out eyes and horns of smoke.'),
      N('Füta Dumiñ: la gran oscuridad del olvido. Hasta el suelo parece olvidar que existe.','Füta Dumiñ: the great darkness of the forgetting. Even the ground seems to forget it exists.')]
    :[L('','Wefürkey rüf Fütra Ngoymatulfe, awem!','¡Apareció el verdadero Fütra Ngoymatulfe! ¡Rayos!','The true Fütra Ngoymatulfe has appeared. Awem!'),N('La noche se parte como un telón podrido. Detrás estaba esperando lo que el olvido es de verdad: una corona de niebla como astas, una boca como cueva sin fondo, un ojo enorme que ya no recuerda la luz.','The night splits like a rotten curtain. Behind it waited what the forgetting truly is: a crown of fog like antlers, a mouth like a bottomless cave, one enormous eye that no longer remembers the light.'),
      N('Rüf Fütra Ngoymatulfe: el verdadero gran olvido. Ya no quedan velos.','Rüf Fütra Ngoymatulfe: the true great forgetting. There are no veils left.')];
  let epuL=null;
  if(n===5&&S.flags.epu_won){S.hp=maxHP();S.sp=SPMAX;const sd=Math.round(e.max*.15);   // Nov 29: the spear is animated (src/epuspear.js) and hits harder (was 15); Dec 6: his painted scene plays first
    epuL=[];epuL.push(Object.assign(N('Entonces una lanza cruza la niebla y se clava en el gran olvido (−'+sd+'). El Epunamun aparece a tu lado, con las dos caras de frente al olvido.','Then a spear crosses the fog and sinks into the great forgetting (−'+sd+'). The Epunamun appears at your side, both faces turned to the forgetting.'),{fx:()=>epuSpear(e,sd)}),
      L('Epunamun','Feypieyu tañi kelluntukufiel eymi tami weichan mu!','¡Te dije que te ayudaría en tu pelea!','I told you I would help you in your fight!'),
      N('Su newen te llena de nuevo: piwke y palabras al máximo.','His newen fills you again: hearts and words restored.'))}
  const fin=()=>{if(B&&B.spear&&!B.spear.hit)epuSpearHit();battleMenu()};
  if(epuL)say(ls,()=>epuScene(()=>say(epuL,fin)));else say(ls,fin);
}
function bossSweep(){
  if((B.o.final||B.o.chain==='llufu'||B.o.sflag==='yewen_won')&&aliveE().length&&!aliveE().some(x=>ET[x.t].boss)){
    for(const x of aliveE()){x.hp=0;x.pend=0;x.dead=true;x.fadeT=20}}}

/* La voz del ngen: pregunta final (no imperativa) antes de que caiga un jefe.
   Bien respondida, el jefe cae; mal respondida, recupera fuerzas. */
const NGENQ=[
  {m:'Amun.',es:'¿Quién fue?',en:'Who went?',o:['iñche','eymi','fey'],a:0},
  {m:'Amuimi.',es:'¿Quién fue?',en:'Who went?',o:['iñche','eymi','fey'],a:1},
  {m:'Umawtuy.',es:'¿Quién durmió?',en:'Who slept?',o:['iñche','eymi','fey'],a:2},
  {m:'Amuan.',es:'¿Qué dice?',en:'What does it say?',o:[['voy a ir','I will go'],['fui','I went'],['suelo ir','I usually go']],a:0},
  {m:'Amuken.',es:'¿Qué dice?',en:'What does it say?',o:[['suelo ir','I usually go'],['voy a ir','I will go'],['no voy','I do not go']],a:0},
  {m:'Umawtukefun.',es:'¿Qué dice?',en:'What does it say?',o:[['antes solía dormir','I used to sleep'],['voy a dormir','I will sleep'],['estoy durmiendo','I am sleeping']],a:0},
  {m:'Amurkey.',es:'¿Qué dice el -rke-?',en:'What does -rke- say?',o:[['dicen que fue','they say it went'],['fue dos veces','it went twice'],['quiere ir','it wants to go']],a:0},
  {m:'Amulan.',es:'¿Qué dice?',en:'What does it say?',o:[['no voy / no fui','I do not go / did not go'],['voy a ir','I will go'],['ve tú','you go']],a:0},
  {m:'Küpalay.',es:'¿Qué dice?',en:'What does it say?',o:[['no viene / no vino','it does not come / did not come'],['ya viene','it is coming'],['ven tú','you come']],a:0},
  {m:'ñi ruka',es:'¿Qué significa?',en:'What does it mean?',o:[['mi casa','my house'],['tu casa','your house'],['nuestra casa','our house']],a:0},
  {m:'mi chaw',es:'¿Qué significa?',en:'What does it mean?',o:[['tu padre','your father'],['mi padre','my father'],['su padre','their father']],a:0},
  {m:'taiñ mapu',es:'¿Qué significa?',en:'What does it mean?',o:[['nuestra tierra','our land'],['mi tierra','my land'],['tu tierra','your land']],a:0},
  {m:'pu che',es:'¿Qué significa?',en:'What does it mean?',o:[['las personas','the people'],['una persona','one person'],['la tierra','the land']],a:0},
  {m:'Chem am ta "challwa"?',es:'',en:'',o:[['el pez','fish'],['el fuego','fire'],['la lluvia','rain']],a:0},
  {m:'Chem am ta "kütral"?',es:'',en:'',o:[['el fuego','fire'],['la piedra','stone'],['el viento','wind']],a:0},
  {m:'Chem am ta "mawün"?',es:'',en:'',o:[['la lluvia','rain'],['la nieve','snow'],['el mar','the sea']],a:0},
  {m:'Chem am ta "kürüf"?',es:'',en:'',o:[['el viento','wind'],['el sol','the sun'],['el canto','the song']],a:0},
  {m:'Chem am ta "wangülen"?',es:'',en:'',o:[['la estrella','star'],['la luna','moon'],['la noche','night']],a:0},
  {m:'Chem am ta "piwke"?',es:'',en:'',o:[['el corazón','the heart'],['la cabeza','the head'],['la mano','the hand']],a:0},
  {m:'Chem am ta "newen"?',es:'',en:'',o:[['la fuerza','strength'],['el miedo','fear'],['el sueño','sleep']],a:0},
  {m:'Chem am ta "kimün"?',es:'',en:'',o:[['el conocimiento','knowledge'],['el olvido','forgetting'],['la comida','food']],a:0},
  {m:'epu mari kiñe',es:'¿Qué número es?',en:'Which number is it?',o:['21','12','31'],a:0},
  {m:'küla mari',es:'¿Qué número es?',en:'Which number is it?',o:['30','13','33'],a:0},
  {m:'kiñe pataka',es:'¿Qué número es?',en:'Which number is it?',o:['100','10','1000'],a:0}];
function ngenQuiz(qb){
  const en=S.gloss==='en';
  const Q=NGENQ[rnd(NGENQ.length)];
  const who=B.o.chain==='llufu'?['las voces de los chumpall',"the chumpall's voices"]:B.o.final?['las cinco voces de los ngen','the five voices of the ngen']:['la voz del ngen de esta tierra',"the voice of this land's ngen"];
  say([N(qb.label+' se tambalea, a punto de caer... y el tiempo se detiene. En tu cabeza '+(B.o.final||B.o.chain==='llufu'?'suenan, hondas':'suena, honda')+' como la tierra, '+who[0]+'.',qb.label+' staggers, about to fall... and time stops. Deep as the earth, '+who[1]+' sounds inside your head.'),
    L('','Kiñe ramtun.','«Una pregunta. Si respondes bien, tu palabra será el golpe final.»','"One question. Answer well, and your word will be the final blow."')],()=>{
    const opts=Q.o.map((o,i)=>({m:Array.isArray(o)?(en?o[1]:o[0]):o,v:i}));
    for(let a=opts.length-1;a>0;a--){const b=rnd(a+1);[opts[a],opts[b]]=[opts[b],opts[a]]}
    choose({m:'«'+Q.m+'»',es:Q.es,en:Q.en},opts,v=>{
      {const op=Q.o.map(o=>Array.isArray(o)?(en?o[1]:o[0]):o);track('pregunta del ngen',v===Q.a,{m:'«'+Q.m+'»',es:Q.es,en:Q.en},op,op[Q.a])}
      if(v===Q.a){sfx('lvl');B.flash=16;B.shake=10;qb.hp=0;B.qok=1;
        say([N('Respondes, y la palabra sale de ti como un golpe de luz. '+qb.label+' cae.','You answer, and the word leaves you like a blow of light. '+qb.label+' falls.')],victory);}
      else{sfx('bad');qb.stag=0;const QA=Array.isArray(Q.o[Q.a])?Q.o[Q.a]:[Q.o[Q.a],Q.o[Q.a]],NQM=['La respuesta era: '+QA[0]+'.','The answer was: '+QA[1]+'.'];   /* Dec 17 (evaluation): the question is drawn at random from many, so the hint-first rule would hide the answer for good */const rg=Math.max(4,Math.round(ET[qb.t].hp*(.15+Math.random()*.25)));qb.hp=Math.min(ET[qb.t].hp,qb.hp+rg);
        say([N('La palabra se te escapa... El tiempo vuelve a correr y '+qb.label+' se endereza, recuperando fuerzas (+'+rg+'). '+NQM[0],'The word slips away... Time runs again and '+qb.label+' straightens, recovering strength (+'+rg+'). '+NQM[1])].concat(B.o.sflag==='yewen_won'&&!B.ngoyCall?[N('El Yewen se ríe bajito dentro de la capucha. Tu silencio le dio fuerzas: ahora puede llamar también al Fütra Ngoymatulfe.','The Yewen laughs quietly inside its hood. Your silence gave it strength: now it can also call up the Fütra Ngoymatulfe.')]:[]),()=>{if(B.o.sflag==='yewen_won'&&!B.ngoyCall)B.ngoyCall=1;battleMenu()});}
    },false,true);
  });
}
function victory(){
  S.beaten=S.beaten||{};S.beatW=S.beatW||{};B.en.forEach(e=>{S.beaten[e.t]=(S.beaten[e.t]||0)+1;if(typeof M!=='undefined'&&M&&M.name&&!S.beatW[e.t])S.beatW[e.t]=M.name});
  if(B.o.final){const st=B.en[0].t;
    if(st==='ngoyman1')return ngoyStage(2);
    if(st==='ngoyman2')return ngoyStage(3);
    if(st==='ngoyman3')return ngoyStage(4);
    if(st==='ngoyman4')return ngoyStage(5);}
  if(B.o.chain==='llufu'){const st=B.en.find(e=>ET[e.t].boss);
    const nx={llufu1:'llufu2',llufu2:'llufu3',llufu3:'llufu4',llufu4:'llufu5'}[st&&st.t];
    if(nx)return llufuStage(nx);}
  {const qb=B.en.find(e=>ET[e.t].boss);
   if(qb&&!B.qok){qb.dead=false;qb.fadeT=0;qb.hit=0;qb.hp=1;qb.stag=1;return qb.t==='llawfen'?llawLast(qb):ngenQuiz(qb)}}
  {const yb=B.en.find(e=>ET[e.t].boss);   // not wekufü: Epunamun and the Millalobo yield in their painted frames instead of breaking
   if(yb&&!B.defA&&(yb.t==='epunamun'||(yb.t==='llufu5'&&B.o.chain==='llufu'))&&typeof dseqOK==='function'&&dseqOK(yb.t)){yb.stag=1;dseqStart(yb,null,{yld:1,keep:yb.t==='epunamun'});return}}
  {const vb=B.en.find(e=>ET[e.t].boss);
   if(vb&&!B.defA&&typeof DEFEAT!=='undefined'&&DEFEAT[vb.t]){defStart(vb);return}   // the Santiago wardens and the Yewen come apart on screen
   if(vb&&!B.ngenA&&!B.defA&&B.o.chain!=='llufu'&&vb.t!=='epunamun'){
     if(vb.t==='ngoyman5'){vb.stag=1;B.ngenA={t:0,e:vb,kind:'final'};document.getElementById('dlg').style.display='none';active=null;sfx('cast');return}
     if(!/^ngoyman/.test(vb.t)){
       const v=(B.o.arena&&'av' in B.o)?B.o.av:{lafkenche:'lafken',nagche:'mawida',pewenche:'pewen',williche:'kuruf',puelmapu:'lelfun',ngoyman:'lelfun'}[M.region];
       if(v&&typeof dseqOK==='function'&&dseqOK(vb.t)){vb.stag=1;dseqStart(vb,v);return}   // the ngen wakes (heard, not seen) and the wekufü breaks apart in its painted frames
       if(v){vb.stag=1;B.ngenA={t:0,e:vb,v};document.getElementById('dlg').style.display='none';active=null;sfx('cast');return}}}
   if(vb&&vb.hp<=0&&!vb.dead){vb.dead=true;vb.fadeT=20}}
  if(B.ngenA&&!B.ngenA.done)return;
  if(B.defA&&!B.defA.done)return;
  const xp=B.en.reduce((a,e)=>a+ET[e.t].xp,0);let gold=B.en.reduce((a,e)=>{const g=ET[e.t].gold;return a+g[0]+rnd(g[1]-g[0]+1)},0);
  if(S.pw.gold){gold*=2;S.pw.gold=0}
  S.xp+=xp;S.gold+=gold;
  const wn=(B.o.boss||B.o.final||B.o.chain)?'win':'winS';const after=SONGS[wn];after.after=()=>mapSong();playSong(wn);
  const NGN={lafken:'Ngen-lafken',mawida:'Ngen-mawida',pewen:'Ngen-pewen',kuruf:'Ngen-kürüf',lelfun:'Ngen-lelfün'};
  const ls=[(B.ngenA&&B.ngenA.kind==='final')?N('¡Los cinco ngen del mapu responden a la vez! Mar, monte, pewen, viento y pampa descargan su newen, uno tras otro... y Ti Fütra Ngoymatulfe se quiebra en mil pedazos que la luz deshace.','The five ngen of the land answer as one! Sea, forest, pewen, wind and plain unleash their newen, one after another... and Ti Fütra Ngoymatulfe shatters into a thousand pieces that the light unmakes.'):B.o.chain==='llufu'?N('El ül se cierra como una marea mansa: el Millalobo se aquieta y su furia se apaga en el fondo del mar.','The ül closes like a gentle tide: the Millalobo grows calm and his fury dies away at the bottom of the sea.'):(B.defA&&B.defA.D&&B.defA.D.v)?N('Bajo el newen de '+NGN[B.defA.D.v]+', el wekufü se quiebra y se deshace, y la luz se lleva lo que queda. La tierra respira de nuevo.','Under the newen of '+NGN[B.defA.D.v]+', the wekufü cracks and comes apart, and the light carries away what is left. The land breathes again.'):(B.ngenA&&B.ngenA.v)?N('¡'+NGN[B.ngenA.v]+' despierta y descarga su newen sobre el wekufü: el maligno estalla en mil pedazos que la luz deshace! La tierra respira de nuevo.',NGN[B.ngenA.v]+' awakens and unleashes its newen upon the wekufü: the evil one shatters into a thousand pieces that the light unmakes! The land breathes again.'):(B.en.some(e=>e.t==='epunamun'))?N('El Epunamun baja sus dos lanzas y asiente con las dos caras: la prueba terminó, y la pasaste.','The Epunamun lowers his two spears and nods with both faces: the trial is over, and you have passed it.'):(B.en.some(e=>e.t==='llawfen'))?N('Tu sombra deja de pelear. No huye ni se deshace: se queda quieta, mirándote con tus propios ojos.','Your shadow stops fighting. It does not flee or break apart: it stands still, looking at you with your own eyes.'):L('','Wewaimi!','¡Venciste!','You won!'),L('','+'+numW(gold)+' ngülliw','Ganas '+numP(gold)+' ngülliw y '+numP(xp)+' de kimün.','You gain '+numP(gold)+' ngülliw and '+numP(xp)+' kimün.')];
  if(B.ngenA&&B.ngenA.kind==='final'&&S.flags.epu_won)ls.push(N('Y al final, entre los ngen, el Epunamun: sus dos caras arden en rojo y sus lanzas disparan el último fuego contra el olvido.','And last, among the ngen, the Epunamun: both his faces burn red and his spears fire the last blaze against the forgetting.'));
  if(!S.flags.tipKim&&!B.o.tut&&xp>0){S.flags.tipKim=1;   // Dec 11: the first real win explains what kimün and piwke are for
    ls.push(N('El kimün es lo que vas sabiendo: llena la barra de kimün (arriba a la izquierda) y subes de nivel.','Kimün is what you come to know: fill the kimün bar (top left) and you level up.'),
      N('Cada nivel te da un piwke más, más fuerza y, cada dos niveles, más defensa. Los piwke son tu newen: cuantos más tienes, más golpes y más errores aguantas.','Each level gives you one more heart, more strength and, every second level, more defense. Your hearts are your newen: the more you have, the more hits and mistakes you can take.'),
      N('También ganas kimün en los repasos junto al kütral y en el nemülwe. En el menú, «Kimün» te muestra todo.','You also gain kimün in the reviews by the kütral and in the nemülwe. In the menu, «Kimün» shows it all.'))}
  ls.push(...lvlUpLines());
  say(ls,()=>endBattle('win'));
}
function defeat(){
  if(B&&B.o&&B.o.arena)return arenaLose();
  const lost=Math.floor(S.gold/4);S.gold-=lost;playSong('intro');
  const gm=MAPS[CUR].region==='nagche'?'chuchu':MAPS[CUR].region==='pewenche'?'laku':MAPS[CUR].region==='williche'?'cheche':'kuku';
  say([N('Te quedas sin fuerzas... Tu '+gm+' te encuentra y te lleva junto al kütral.'+(lost?' Pierdes '+numP(lost)+' ngülliw.':''),'You collapse... Your '+gm+' finds you and carries you back to the fire.'+(lost?' You lose '+numP(lost)+' ngülliw.':''))],()=>{
    S.curse=0;S.hp=maxHP();mode='map';B=null;const sv=S.save;AU.name=null;loadMap(sv.map,sv.x,sv.y)});
}
function endBattle(how){
  const o=B.o;mode='map';grace=how==='flee'?150:45;if(how==='flee'&&o.ent)o.ent.calm=1;
  if(how==='win'&&o.ent){ents=ents.filter(e=>e!==o.ent);if(o.ent.flag)S.flags[o.ent.flag]=1}
  B=null;persist();
  if(o.arena){if(how!=='win'||!AU.song||(AU.name!=='win'&&AU.name!=='winS'))playSong(mapSong());
    if(typeof playAmb==='function'){playAmb(typeof wxAmbKey==='function'?wxAmbKey():ambFor(M.bg));ambVol(.5)}
    return arenaEnd(how)}
  const entPost=how==='win'&&o.ent&&o.ent.post;
  if(how!=='win'||!AU.song||(AU.name!=='win'&&AU.name!=='winS'))playSong(mapSong());
  if(typeof playAmb==='function'){playAmb(typeof wxAmbKey==='function'?wxAmbKey():ambFor(M.bg));ambVol(.5)}
  if(entPost)return o.ent.post();
  if(how==='win'&&o.sflag==='epu_won'){S.flags.epu_won=1;S.gear.waiki=1;persist();sfx('lvl');
    return say([N('El Epunamun baja las dos lanzas a la vez. No se deshace, no huye: te saluda, con las dos caras sonriendo.','The Epunamun lowers both spears at once. He does not break apart, he does not flee: he salutes you, both faces smiling.'),
      L('Epunamun','Tutelu llemay! Newentuleimi. Kimün may nieimi tati.','¡Lo lograste! Tienes fuerza. Y conocimiento, sí que tienes.','You did it! You are strong. And knowledge, you truly have.'),
      L('Epunamun','Tüfa tañi waiki. Yefinge.','Esta es mi lanza. Llévala.','This is my spear. Carry it.'),
      Object.assign(L('','Epunamun ñi waiki!','El Epunamun te regala una de sus lanzas: tu fuerza sube +2 para siempre. Dice que la otra la guardará para pelear a tu lado, algún día, al otro lado de la niebla.','The Epunamun gives you one of his spears: your strength rises +2 for good. He says he will keep the other, to fight at your side one day, on the far side of the fog.'),{fx:()=>sfx('lvl')})],
      ()=>gainPiwke([N('Donde golpearon sus lanzas, algo rojo brilla en el suelo...','Where his spears struck, something red glints on the ground...')]));}
  if(how==='win'&&o.sflag==='yewen_won'){S.flags.yewen_won=1;S.flags.stgo_done=1;persist();sfx('lvl');
    return say([N('El Yewen no se deshace: se encoge. Las manos bajan de la boca, la capucha cae, y abajo hay una cara cualquiera, de cualquier esquina de Santiago. Te mira, y por primera vez no baja los ojos.','The Yewen does not break apart: it shrinks. The hands come down from the mouth, the hood falls back, and underneath there is an ordinary face, from any corner of Santiago. It looks at you, and for the first time it does not lower its eyes.'),
      L('','Mari mari.','Lo dice bajito, mal pronunciado, y con todo el cuerpo. Después se va caminando por la calle, y en cada esquina alguien se lo devuelve.','It says it quietly, badly pronounced, and with its whole body. Then it walks off down the street, and on every corner someone says it back.'),
      N('Y entonces lo notas: en la plaza, en la feria, en la población, en la ruka urbana... la gente se saluda en mapudungun. Chiquillos contando en el paradero. Una abuela enseñando. Un mural que dice MAPU.','And then you notice it: in the plaza, at the market, in the neighborhood, in the urban ruka... people greet each other in Mapudungun. Kids counting at the bus stop. A grandmother teaching. A mural that says MAPU.'),
      L('','Waria mew ka mongeley taiñ dungun!','¡También en la ciudad vive nuestra lengua!','In the city, too, our language lives!'),
      ...(S.flags.epew_pangi?[N('Bastó un dewü: un «mari mari» bajito, y la waria entera empezó a responder.','One dewü was enough: a quiet "mari mari", and the whole city began to answer.')]:[]),
      N('Santiago también es Wallmapu cuando se habla mapudungun. Tu viaje empezó aquí... y aquí vuelve a empezar, cada vez que alguien dice "mari mari". Yewelkilnge: no tengas vergüenza.','Santiago is Wallmapu too when Mapudungun is spoken. Your journey began here... and here it begins again, every time someone says "mari mari". Yewelkilnge: do not be ashamed.')],()=>gainPiwke([N('Donde estaba parado el Yewen, algo rojo brilla en el suelo...','Where the Yewen stood, something red glints on the ground...')]));}
  if(how==='win'&&o.sflag==='llaw_won')return llawWon();
  if(how==='win'&&o.sflag){S.flags[o.sflag]=1;persist();sfx('lvl');
    return say([N('El wekufü secreto se deshace en jirones de sombra que el viento se lleva.','The secret wekufü breaks apart into shreds of shadow that the wind carries away.'),
      L('','Newen!','Venciste a uno de los wekufü escondidos. Pocos pueden contarlo.','You defeated one of the hidden wekufü. Few can say the same.')],()=>gainPiwke([N('Donde estaba, algo rojo brilla en el suelo...','Where it stood, something red glints on the ground...')]));}
  if(how==='win'&&o.tut&&o.after)return o.after();
  if(how==='win'&&o.final)return postFinal();
  if(how==='win'&&o.chain==='llufu')return postLlufu();
  if(how==='win'&&o.boss)postBoss();
}
function stepBackFromNgen(){
  const [sx2,sy2]=placeNear(8,9);P.x=sx2;P.y=sy2;P.fx=sx2;P.fy=sy2;P.ox=sx2;P.oy=sy2;P.moving=false;P.dir='up';
}
function postBoss(){
  if(CUR==='ngen2')return postBoss2();
  if(CUR==='ngen3')return postBoss3();
  if(CUR==='ngen4')return postBoss4();
  if(CUR==='ngen5')return postBoss5();
  say([N('El cuero de Trülke-wekufü se hunde y el agua se aclara. Una figura de espuma y luz se levanta de la laguna.','Trülke-wekufü\'s hide sinks and the water clears. A figure of foam and light rises from the lagoon.')],()=>{
    S.flags.ngen=1;S.flags.dive=1;S.pieces=S.pieces||[];if(!S.pieces.includes('lafkenche'))S.pieces.push('lafkenche');S.flags.awake_lafkenche=1;if(CUR==='ngen')grid[7][8]='A';S.hp=Math.min(maxHP(),S.hp+HPQ);AU.name=null;playSong('ngen');
    stepBackFromNgen();const e=Object.assign({},MAPS.ngen.ents[1]);e.fx=e.x;e.fy=e.y;ents.push(e);persist();sfx('lvl');
    say([L('Ngen-lafken','Mari mari, '+nm()+'.','Hola, '+nm()+'.','Hello, '+nm()+'.'),
      N('Hacía mucho tiempo que nadie me hablaba en mapudungun.','It had been a long time since anyone spoke to me in Mapudungun.'),
      L('Ngen-lafken','Chaltu may, '+nm()+'. Taiñ lafken montülngerkey.','Gracias, '+nm()+'. Nuestro mar se salvó.','Thank you, '+nm()+'. Our sea has been saved.'),
      N('Ngen-lafken te da su newen: ahora puedes sumergirte en los remolinos oscuros del agua. Además ganas un corazón nuevo.','Ngen-lafken gives you its newen: now you can dive into the dark whirlpools in the water. You also gain a new heart.'),
      L('Ngen-lafken','Mapudungukeaiñ!','¡Hablemos mapudungun!',"Let's speak Mapudungun!"),
      Object.assign(L('','Kiñe trariwe trokiñ!','Entre la espuma queda algo tejido: un trokiñ (pedazo) de un trariwe antiguo, con figuras del mar. Tienes 1 de 5.','Something woven is left in the foam: a trokiñ (piece) of an ancient trariwe, with figures of the sea. You have 1 of 5.'),{fx:()=>{sfx('lvl')}}),
      ...epewEcho(1),
      N('Dicen que un trariwe completo, con un trokiñ de cada tierra, es lo único que puede atravesar la niebla del olvido y llegar hasta su origen: Ti Fütra Ngoymatulfe, el gran olvido.','They say a complete trariwe, with one trokiñ from each land, is the only thing that can pass through the fog of forgetting and reach its source: Ti Fütra Ngoymatulfe, the great forgetting.'),
      N('Un círculo de luz aparece en el islote: pisándolo puedes volver a la entrada de la cueva o al lof.','A circle of light appears on the islet: step on it to return to the cave entrance or to the lof.'),
      N('Fin de la región lafkenche. Puedes volver a los remolinos de las dunas y de la orilla: ahora sí puedes explorarlos. Las demás regiones esperan: Nagche, Pewenche, Williche y Puelmapu.','End of the Lafkenche region. You can go back to the whirlpools in the dunes and on the shore: now you can explore them. The other regions are waiting: Nagche, Pewenche, Williche and Puelmapu.')]);
  });
}


/* Nov 29: small echoes of the lonko's epew «Pangi ka dewü» (only for players who heard it): the bound pangi is the whole
   land, the hero is the dewü, and each ngen woken is one of its cords gnawed through. */
function epewEcho(n){if(!S.flags.epew_pangi)return [];const T={
  1:['Te acuerdas del epew del lonko. El pangi amarrado es la tierra entera, y tú eres el dewü: acabas de roer la primera amarra.','You remember the lonko\'s epew. The bound pangi is the whole land, and you are the dewü: you have just gnawed through the first cord.'],
  2:['Otra amarra cede. El dewü no las corta todas de una vez: las roe una por una.','Another cord gives way. The dewü does not cut them all at once: it gnaws them one by one.'],
  3:['Tres amarras sueltas. Y ya no roes solo: cada lof que despierta roe contigo.','Three cords loose. And you no longer gnaw alone: every lof that wakes gnaws with you.'],
  4:['Cuatro amarras. Casi oyes al pangi moverse bajo la niebla.','Four cords. You can almost hear the pangi stir beneath the fog.'],
  5:['Las amarras de las cinco tierras están rotas. Pero el pangi todavía no se levanta: falta la cuerda más gruesa, la que lo ata al olvido mismo.','The cords of the five lands are broken. But the pangi does not rise yet: the thickest rope is still there, the one that ties it to the forgetting itself.']}[n];
  return T?[N(T[0],T[1])]:[]}
function postBoss2(){
  say([N('El Witranalwe se deshace en una luz fría que se apaga entre los árboles. El claro se llena de olor a tierra mojada, y del tronco más viejo sale una figura verde y dorada.','The Witranalwe breaks apart into a cold light that fades among the trees. The clearing fills with the smell of wet earth, and a green and golden figure steps out of the oldest trunk.')],()=>{
    S.flags.ngen2=1;S.flags.bramble=1;S.pieces=S.pieces||[];if(!S.pieces.includes('nagche'))S.pieces.push('nagche');
    grid[7][8]='A';for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++)if(grid[y][x]==='Ñ')grid[y][x]=M.floor;
    S.hp=Math.min(maxHP(),S.hp+HPQ);AU.name=null;playSong(rsong('ngen'));
    stepBackFromNgen();const e=Object.assign({},MAPS.ngen2.ents[1]);e.fx=e.x;e.fy=e.y;ents.push(e);persist();sfx('lvl');
    say([L('Ngen-mawida','Mari mari, '+nm()+'.','Hola, '+nm()+'.','Hello, '+nm()+'.'),
      L('Ngen-mawida','Alün umawtun. Tami piel mew nepen.','Dormí mucho tiempo. Con tus palabras desperté.','I slept a long time. With your words I woke up.'),
      N('Ngen-mawida es el ngen del monte: cuida los árboles, el lawen y los animales que viven entre ellos.','Ngen-mawida is the ngen of the forest: it looks after the trees, the medicine plants, and the animals that live among them.'),
      N('Ngen-mawida te da su newen: ahora los zarzales espinudos se apartan cuando pasas. Además ganas un corazón nuevo.','Ngen-mawida gives you its newen: now the thorny brambles move aside when you pass. You also gain a new heart.'),
      Object.assign(L('','Epu trariwe trokiñ!','Entre las raíces queda otro trokiñ del trariwe antiguo, tejido en verde y amarillo. Tienes 2 de 5.','Among the roots lies another trokiñ of the ancient trariwe, woven in green and yellow. You have 2 of 5.'),{fx:()=>sfx('pick')}),
      ...epewEcho(2),
      N('Un círculo de luz aparece en el claro: pisándolo puedes volver a la entrada de la guarida, al lof nagche o a las tierras lafkenche.','A circle of light appears in the clearing: step on it to return to the lair entrance, the Nagche lof, or the Lafkenche lands.'),
      N('Fin de la región nagche. Vuelve a los zarzales que viste en el camino: ahora puedes pasar. Faltan Pewenche, Williche y Puelmapu.','End of the Nagche region. Go back to the brambles you saw on the road: now you can get through. Pewenche, Williche and Puelmapu remain.')]);
  });
}

function postBoss3(){
  say([N('La coraza del Cherufe se parte en mil pedazos y su fuego se hunde en la lava, que se enfría y se vuelve piedra. Desde una grieta brota una semilla, y en un instante crece un pewen joven y dorado.','The Cherufe\'s crust splits into a thousand pieces and its fire sinks into the lava, which cools and turns to stone. A seed sprouts from a crack, and in an instant a young golden pewen grows.')],()=>{
    S.flags.ngen3=1;S.flags.snow=1;S.pieces=S.pieces||[];if(!S.pieces.includes('pewenche'))S.pieces.push('pewenche');
    grid[7][8]='A';for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++)if(grid[y][x]==='^')grid[y][x]=M.floor;
    S.hp=Math.min(maxHP(),S.hp+HPQ);AU.name=null;playSong(rsong('ngen'));
    stepBackFromNgen();const e=Object.assign({},MAPS.ngen3.ents[1]);e.fx=e.x;e.fy=e.y;ents.push(e);persist();sfx('lvl');
    say([L('Ngen-pewen','Mari mari, '+nm()+'.','Hola, '+nm()+'.','Hello, '+nm()+'.'),
      L('Ngen-pewen','Tami dungun mew nepen.','Con tus palabras desperté.','With your words I woke up.'),
      N('Ngen-pewen es el ngen de los pewenes: cuida los árboles, sus ngülliw y a la gente que vive de ellos.','Ngen-pewen is the ngen of the pewen trees: it looks after the trees, their nuts, and the people who live from them.'),
      N('Ngen-pewen te da su newen: ahora la nieve dura se abre cuando pasas. Además ganas un corazón nuevo.','Ngen-pewen gives you its newen: now the hard snow opens when you pass. You also gain a new heart.'),
      Object.assign(L('','Küla trariwe trokiñ!','Entre la piedra todavía tibia queda otro trariwe trokiñ, tejido en café y blanco. Tienes 3 de 5.','In the still-warm stone lies another trariwe trokiñ, woven in brown and white. You have 3 of 5.'),{fx:()=>sfx('pick')}),
      ...epewEcho(3),
      N('Un círculo de luz aparece en el cráter: pisándolo puedes volver a la entrada de la morada, al lof pewenche o a las otras tierras.','A circle of light appears in the crater: step on it to return to the lair entrance, the Pewenche lof, or the other lands.'),
      N('Fin de la región pewenche. Vuelve a los montones de nieve que viste en el camino: ahora puedes pasar. Faltan Williche y Puelmapu.','End of the Pewenche region. Go back to the snow heaps you saw on the road: now you can get through. Williche and Puelmapu remain.')]);
  });
}

function postBoss4(){
  say([N('Las velas del Kalewche se rasgan y sus luces se apagan una a una. El barco se hunde en la niebla... y entonces sopla un viento fresco que la deshace por completo. Sobre el agua aparece una figura de aire, blanca y celeste.','The Kalewche\'s sails tear and its lights go out one by one. The ship sinks into the fog... and then a fresh wind blows and scatters it completely. Above the water appears a figure made of air, white and sky blue.')],()=>{
    S.flags.ngen4=1;S.flags.wind=1;S.pieces=S.pieces||[];if(!S.pieces.includes('williche'))S.pieces.push('williche');
    grid[7][8]='A';for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++)if(grid[y][x]==='X')grid[y][x]=M.floor;
    S.hp=Math.min(maxHP(),S.hp+HPQ);AU.name=null;playSong(rsong('ngen'));
    stepBackFromNgen();const e=Object.assign({},MAPS.ngen4.ents[1]);e.fx=e.x;e.fy=e.y;ents.push(e);persist();sfx('lvl');
    say([L('Ngen-kürüf','Mari mari, '+nm()+'.','Hola, '+nm()+'.','Hello, '+nm()+'.'),
      L('Ngen-kürüf','Tami dungun mew nepen.','Con tus palabras desperté.','With your words I woke up.'),
      N('Ngen-kürüf es el ngen del viento: lleva la lluvia, mueve el mar y despeja la niebla.','Ngen-kürüf is the ngen of the wind: it carries the rain, moves the sea and clears away the fog.'),
      N('Ngen-kürüf te da su newen: ahora los remolinos de viento ya no te empujan. Los que viste en la costa lafkenche y en el sur se abren. Además ganas un corazón nuevo.','Ngen-kürüf gives you its newen: now the whirls of wind no longer push you back. The ones you saw on the Lafkenche coast and in the south open up. You also gain a new heart.'),
      Object.assign(L('','Meli trariwe trokiñ nierkeimi dewma!','Entre la espuma queda otro trariwe trokiñ, tejido en morado y blanco. Tienes 4 de 5.','In the foam lies another trariwe trokiñ, woven in purple and white. You have 4 of 5.'),{fx:()=>sfx('pick')}),
      ...epewEcho(4),
      N('Un círculo de luz aparece en el muelle: pisándolo puedes volver a los acantilados, al lof williche o a las otras tierras.','A circle of light appears on the pier: step on it to return to the cliffs, the Williche lof, or the other lands.'),
      N('Fin de la región williche. Solo falta Puelmapu, al otro lado de la cordillera.','End of the Williche region. Only Puelmapu remains, on the other side of the mountains.')]);
  });
}

function postBoss5(){
  say([N('El Walichu se deshace en polvo gris que el viento se lleva lejos, hacia el oeste. El pasto vuelve a ponerse dorado, y de la tierra misma se levanta una figura alta de pasto, semilla y luz.','The Walichu crumbles into grey dust that the wind carries far away, to the west. The grass turns golden again, and out of the earth itself rises a tall figure of grass, seed and light.')],()=>{
    S.flags.ngen5=1;S.flags.lelfun=1;S.pieces=S.pieces||[];if(!S.pieces.includes('puelche'))S.pieces.push('puelche');
    grid[7][8]='A';for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++)if(grid[y][x]==='D')grid[y][x]=M.floor;
    S.hp=Math.min(maxHP(),S.hp+HPQ);AU.name=null;playSong(rsong('ngen'));
    stepBackFromNgen();const e=Object.assign({},MAPS.ngen5.ents[1]);e.fx=e.x;e.fy=e.y;ents.push(e);persist();sfx('lvl');
    say([L('Ngen-lelfün','Mari mari, '+nm()+'.','Hola, '+nm()+'.','Hello, '+nm()+'.'),
      L('Ngen-lelfün','Tami piel mew nepen. Afpun mapu mew akuimi.','Con tus palabras desperté. Llegaste hasta el fin de la tierra.','With your words I woke up. You have come to the end of the land.'),
      N('Ngen-lelfün es el ngen de la pampa abierta: cuida el pasto, los luan, los choyke y a la gente que vive del campo.','Ngen-lelfün is the ngen of the open plain: it looks after the grass, the guanacos, the rheas, and the people who live from the land.'),
      N('Ngen-lelfün te da su newen: ahora los cercos de espino seco se apartan cuando pasas. Además ganas un corazón nuevo.','Ngen-lelfün gives you its newen: now the fences of dry thorn move aside when you pass. You also gain a new heart.'),
      Object.assign(L('','Kechu trariwe trokiñ nierkeimi dewma!','Entre el pasto dorado queda el último trokiñ, tejido en amarillo y negro. ¡Tienes los 5: el trariwe antiguo está COMPLETO!','In the golden grass lies the last trokiñ, woven in yellow and black. You have all 5: the ancient trariwe is COMPLETE!'),{fx:()=>{sfx('lvl')}}),
      ...epewEcho(5),
      N('Los cinco trokiñ se tejen solos entre tus manos: mar, monte, pewen, viento y pampa, una sola faja. El Walichu era un sirviente de Ti Fütra Ngoymatulfe: el gran olvido te espera al oeste del primer camino, donde todo empezó.','The five trokiñ weave themselves together in your hands: sea, forest, pewen, wind and plain, one single sash. The Walichu was a servant of Ti Fütra Ngoymatulfe: the great forgetting awaits you west of the first road, where everything began.'),
      N('Un círculo de luz aparece en el círculo de piedras: pisándolo puedes volver a la meseta, al lof puelche o a las otras tierras.','A circle of light appears in the stone circle: step on it to return to the meseta, the Puelche lof, or the other lands.'),
      N('Fin de la región puelche. Con el trariwe completo, la niebla del oeste ya puede abrirse...','End of the Puelche region. With the trariwe complete, the fog in the west can now be opened...')]);
  });
}

function postFinal(){
  S.flags.won=1;persist();
  say([N('El coloso se detiene... y suspira. La niebla entera tiembla, se afina, se deshace en hilos de plata que el viento se lleva hacia arriba.','The colossus stops... and sighs. The whole fog trembles, thins, and comes apart into silver threads that the wind carries upward.'),
    ...(S.flags.epew_pangi?[N('La cuerda más gruesa cede. En algún lugar, muy hondo, el pangi se levanta y se sacude.','The thickest rope gives way. Somewhere, very deep, the pangi rises and shakes itself free.')]:[]),
    N('Y en el silencio nuevo te llega algo más: una voz muy bajita, como un canto bajo el agua, que te llama desde abajo de la isla del lago williche...','And in the new silence something else reaches you: a faint voice, like a song beneath the water, calling you from under the island in the williche lake...')],
    ()=>startEndCut());
}

/* ---------- Lan kewün: Ti Fütra Ngoymatulfe's spell of language death (once per form, twice in the last).
   A quiz on what the player has learned; a miss makes one lof forget Mapudungun, a pass makes it send its newen. ---------- */
const LAN_LOFS=[['lof','Pu lafkenche ñi lof'],['n_lof','Pu nagche ñi lof'],['p_lof','Pu pewenche ñi lof'],['w_lof','Pu williche ñi lof'],['e_lof','Pu puelche ñi lof']];
function lanPool(){const en=S.gloss==='en',P=[],sh=o=>{const a=o.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
  for(const Q of NGENQ){const op=Q.o.map(o=>Array.isArray(o)?(en?o[1]:o[0]):o);P.push({q:{m:'«'+Q.m+'»',es:Q.es,en:Q.en},o:sh(op),a:op[Q.a]})}
  if(typeof STONES!=='undefined')for(const k in STONES)for(const q of STONES[k].qs.concat(STONES[k].hq?[STONES[k].hq]:[]))P.push({q:q.q,o:sh(q.o),a:q.a});
  if(typeof TABLETS!=='undefined')for(const k in TABLETS)for(const q of TABLETS[k].qs)P.push({q:q.q,o:sh(q.o),a:q.a});
  if(typeof NUTK!=='undefined'){const f=s=>s.replace('@',S.name);for(const k in NUTK)for(const q of NUTK[k].set.concat(S.flags['ntk2_'+k]?NUTK2[k]:[]))P.push({q:Object.assign({},q.q,{m:f(q.q.m)}),o:sh(q.o.map(f)),a:f(q.a)})}
  return P}
function lanForm(e){return +e.t.slice(-1)}
function lanKewun(e){
  const en=S.gloss==='en',form=lanForm(e),n=S.hm?2+form:3;
  B.lanUsed=B.lanUsed||[];const left=LAN_LOFS.filter(l=>!B.lanUsed.includes(l[0])),lofP=(left.length?left:LAN_LOFS)[rnd((left.length?left:LAN_LOFS).length)];
  const pool=lanPool(),qs=[];for(const m of missList()){if(qs.length>=Math.ceil(n/2))break;if(m.q.m&&m.q.m[0]!=='⧉'&&m.t!=='palin'&&m.t!=='trafkintu (números)')qs.push({q:m.q,o:m.o.slice().sort(()=>Math.random()-.5),a:m.a})}
  while(qs.length<n&&pool.length){const p=pool.splice(rnd(pool.length),1)[0];if(!qs.some(x=>x.q.m===p.q.m&&x.q.es===p.q.es))qs.push(p)}
  say([Object.assign(L(e.label,'Lan kewün!','¡Muerte de la lengua!','Death of the language!'),{fx:()=>{sfx('bad');B.flash=18;B.shake=14;if(!B.lanFx||B.lanFx.e!==e)B.lanFx={e,t:40,cast:0};B.lanFx.cast=1}}),
    N(e.label+' lanza el lan kewün sobre '+lanName({lof:lofP},false)+'. Si fallas una sola de sus '+n+' preguntas, ese lof olvidará todo su mapudungun: perderás 6 piwke y tu newen (la barra verde) no se cargará más contra esta forma.',
      e.label+' casts lan kewün on '+lanName({lof:lofP},true)+'. Miss even one of its '+n+' questions and that lof will forget all its Mapudungun: you will lose 6 hearts, and your newen (the green bar) will not charge again against this form.'),
    N('Responde con lo que has aprendido en tu viaje.','Answer with what you have learned on your journey.')],()=>ask(0));
  function ask(i){
    if(i>=qs.length)return win();
    const q=qs[i];
    choose(Object.assign({},q.q,{es:'('+(i+1)+'/'+qs.length+') '+(q.q.es||''),en:'('+(i+1)+'/'+qs.length+') '+(q.q.en||'')}),q.o.map(o=>({m:o,v:o})),v=>{
      track('lan kewün',v===q.a,q.q,q.o,q.a);if(v===q.a){sfx('ok');ask(i+1)}else{sfx('bad');lose(q.a)}},false,true)}
  function lose(ans){
    B.lanUsed.push(lofP[0]);B.noSp=e;const d=6*HPQ;S.hp=Math.max(1,S.hp-d);
    B.lanScene={lof:lofP,good:0,t:0};
    say([N('La respuesta era: '+ans+'.','The answer was: '+ans+'.'),
      N('La niebla entra por las puertas de las ruka en '+lanName({lof:lofP},false)+'. La gente se mira, asustada, buscando palabras que ya no están.','The fog seeps through the doors of the rukas in '+lanName({lof:lofP},true)+'. People look at each other, frightened, searching for words that are no longer there.'),
      N('«¿Cómo se decía...? No me acuerdo», susurra un niño. «Mi chuchu me hablaba en mapudungun... y ya no le entiendo nada», llora una mujer.','"How did you say...? I can\'t remember," a child whispers. "My chuchu used to talk to me in Mapudungun... and now I don\'t understand a thing," a woman weeps.'),
      N('El lonko abre la boca para saludar como saludaban sus antepasados, y no le sale ni una palabra.','The lonko opens his mouth to greet the way his ancestors greeted, and not a single word comes out.'),
      Object.assign(N('Pierdes 6 piwke (−'+d+'). Tu newen ya no se carga contra esta forma.','You lose 6 hearts (−'+d+'). Your newen no longer charges against this form.'),{fx:()=>{B.lanScene=null;sfx('bad');B.red=12;pop(60,30,'-'+d,'#ff6050')}})],()=>{B.lanScene=null;battleMenu()})}
  function win(){
    B.lanScene={lof:lofP,good:1,t:0};
    say([N('La última palabra sale de ti clara y fuerte. El hechizo se quiebra.','The last word leaves you clear and strong. The spell shatters.'),
      N('Lejos, en '+lanName({lof:lofP},false)+', la gente sale de sus ruka. Las ruka, el kütral y las personas empiezan a brillar.','Far away, in '+lanName({lof:lofP},true)+', people come out of their rukas. The rukas, the kütral and the people begin to glow.'),
      N('«¡Sentimos que estás venciendo a Ti Fütra Ngoymatulfe!», gritan todos.','"We can feel you overcoming Ti Fütra Ngoymatulfe!" they all shout.'),
      L('Pu che','Werkülewaiñ taiñ newen tami llowafiel!','¡Te enviaremos nuestra fuerza para que la recibas!','We will send you our strength so you can receive it!'),
      ...(S.flags.epew_pangi?[L('Pu che','Kisu ta ngünewkelaiñ tüfachi mapu mew!','¡No nos gobernamos solos en esta tierra!','We do not govern ourselves alone on this earth!')]:[]),
      Object.assign(N('El newen del lof te llega en un río de luz: recuperas todos tus piwke, y tus manos sostienen dos wiño a la vez.','The lof\'s newen reaches you in a river of light: all your hearts return, and your hands hold two wiño at once.'),{fx:()=>{B.lanScene=null;S.hp=maxHP();sfx('heal');spark(60,30,'#ffe890',30)}})],
      ()=>{B.lanScene=null;S.hp=maxHP();B.lanBoon=1;battleMenu()})}
}
/* Dec 17 (Brandon: a small animation per verb, for a sense of variety). B.vfx={r,t,sp} is set when the word is cast;
   about a second long, drawn over the wekufü it was said to. Weather words and trafo- keep their own big effects. */
/* Gemini's frame sheets (src/vfxart.js): six frames of 64 px for each damaging order, the code drawing below stays as the fallback */
const KVFXI={};function kvfxIm(k){if(typeof KVFX==='undefined'||!KVFX[k])return null;let i=KVFXI[k];if(!i){i=KVFXI[k]=new Image();i.src=KVFX[k]}return i.complete&&i.naturalWidth?i:null}
function drawSickIcons(c){if(!B||!B.en)return;const im=kvfxIm('sick');if(!im)return;const f=(Math.floor(Date.now()/350)%2);
  for(const e of B.en){if(e.dead||e.hp<=0||!(e.sick>0))continue;const sp=fxSpots([e])[0];if(!sp)continue;const top=e._y!=null?e._y:sp.b-48;
    c.drawImage(im,f*22,0,22,22,Math.round(sp.x+8),Math.round(top-6),22,22)}}
function drawVerbFx(c){drawSickIcons(c);const V=B&&B.vfx;if(!V)return;V.t++;const t=V.t,T=60,q=t/T,r=V.r;if(t>T){B.vfx=null;return}
  const SH=kvfxIm(r);if(SH){   /* Dec 18 (Brandon: «looks chopped»): crossfade between the six frames instead of cutting, and the gust of
      amutu- travels from the hero onto the wekufü in its first frames */
    const ft=Math.min(5,t/10),f0=Math.floor(ft),u=ft-f0,dx=r==='amutu'?Math.round(28*Math.max(0,1-t/18)):0,a0=c.globalAlpha;
    for(const p of V.sp){const X=Math.round(p.x-32+dx),Y=Math.round(p.b-54);
      c.globalAlpha=a0*(f0<5?1-u:1);c.drawImage(SH,f0*64,0,64,64,X,Y,64,64);
      if(f0<5&&u>0){c.globalAlpha=a0*u;c.drawImage(SH,(f0+1)*64,0,64,64,X,Y,64,64)}}
    c.globalAlpha=a0;return}
  const al=q<.15?q/.15:1-Math.max(0,(q-.6)/.4);c.save();
  const ring=(x,y,R,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,R,0,6.28);c.stroke()};
  const hx=B&&B.hxy?Math.round(B.hxy[0]):Math.round(LW*.86),hy=B&&B.hxy?Math.round(B.hxy[1]):Math.round(LH*.56);   // where the hero speaks from (where the hero stands now: Dec 20)
  /* the blow of the damaging orders (Dec 17): a white star that lands at q≈.3, with sparks flying off */
  const hit=(x,y,col)=>{const u=(q-.22)/.25;if(u<0||u>1)return;const s=5+u*16;c.globalAlpha=Math.max(0,al*(1-u));c.fillStyle='#ffffff';c.beginPath();
    for(let k=0;k<16;k++){const a=k*Math.PI/8+.2,R=k%2?s*.4:s;c.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R)}c.closePath();c.fill();ring(x,y,s*1.3,col,2);
    c.fillStyle=col;for(let k=0;k<6;k++){const a=k*1.05+.4;c.fillRect(x+Math.cos(a)*s*1.8,y+Math.sin(a)*s*1.4,2,2)}c.globalAlpha=Math.max(0,al)};
  for(const p of V.sp){const x=p.x,y=p.b-20;c.globalAlpha=Math.max(0,al);
    if(r==='amutu'){c.strokeStyle='#e8f4ff';c.lineWidth=2;for(let k=0;k<5;k++){const yy=y-16+k*8,x0=x+40-((t*6+k*17)%80);c.beginPath();c.moveTo(x0,yy);c.lineTo(x0-18,yy-2);c.stroke()}hit(x,y-4,'#bfe4ff')}   // a gust pushing it away, and the blow
    else if(r==='lef'){hit(x,y-4,'#ffe0a0');if(q>.4){const u=(q-.4)/.6;c.fillStyle='rgba(210,190,150,.85)';for(let k=0;k<7;k++)c.fillRect(x-10-u*50-k*5,p.b-3-(k%2)*3-Math.sin(u*9+k)*2,4,3);
        c.fillStyle='#fff2a0';c.font='bold 12px monospace';c.textAlign='center';c.fillText('!',x+2,y-30-Math.sin(u*12)*2)}}   // the blow, then "!" and dust as it runs off
    else if(r==='trana'){const u=Math.min(1,q/.3);if(q<.4){c.strokeStyle='#fff0d0';c.lineWidth=3;c.beginPath();c.moveTo(x+10,y-36+u*10);c.lineTo(x-6,y-36+u*34);c.stroke()}hit(x,y,'#ffd890');
        if(q>.45){const v=(q-.45)/.55;c.fillStyle='rgba(200,180,140,.85)';for(let k=0;k<10;k++)c.fillRect(x-24+k*5,p.b-2-Math.abs(Math.sin(k*1.7+v*5))*9*(1-v),3,3);
          c.fillStyle='#ffe870';for(let k=0;k<3;k++){const a=t/7+k*2.09;c.fillRect(x+Math.cos(a)*12,y-26+Math.sin(a)*4,3,3)}}}   // a downward strike, it falls in a puff of dust, stars over its head
    else if(r==='trafo'){hit(x,y-4,'#ffc070');if(q>.3){const v=Math.min(1,(q-.3)/.3);c.strokeStyle='#fff6e0';c.lineWidth=2;
        for(let k=0;k<5;k++){const a=k*1.26+.3;c.beginPath();c.moveTo(x,y-4);c.lineTo(x+Math.cos(a)*7*v,y-4+Math.sin(a)*7*v);c.lineTo(x+Math.cos(a+.35)*16*v,y-4+Math.sin(a+.35)*16*v);c.stroke()}}}   // the blow, and cracks spreading (trafoFx throws the shards)
    else if(r==='wüñotreka'){hit(x,y-4,'#d0f0ff');const dx=q*26;c.strokeStyle='#d0f0ff';c.lineWidth=2;for(let k=0;k<2;k++){const o=dx+k*9;c.beginPath();c.moveTo(x-10-o,y-8);c.lineTo(x-20-o,y);c.lineTo(x-10-o,y+8);c.stroke()}
        if(q>.35){c.fillStyle='rgba(220,220,230,.7)';for(let k=0;k<4;k++)c.fillRect(x-6-(q-.35)*40-k*3,p.b-2,6,1)}}   // the blow, chevrons pushing it back, skid marks
    else if(r==='kutrantu'){hit(x,y-4,'#a8e070');if(q>.25){c.strokeStyle='rgba(150,210,90,.7)';c.lineWidth=2;c.beginPath();for(let j=0;j<24;j++){const a=j*.5+t/9,R=8+j*.9;c.lineTo(x+Math.cos(a)*R,y-6+Math.sin(a)*R*.45)}c.stroke();
        for(let k=0;k<6;k++){const yy=y+10-((t*.7+k*9)%34),xx=x-12+k*5+Math.sin(t/6+k)*3;c.fillStyle=k%2?'#9ad060':'#c8f090';c.beginPath();c.arc(xx,yy,2+(k%3),0,6.28);c.fill()}}}   // a little blow, then a green sick haze and bubbles
    else if(r==='umawtu'){c.fillStyle='#bcd8ff';c.font='bold 10px monospace';for(let k=0;k<3;k++){const yy=y-(t*.6+k*12)%36;c.fillText('z',x+6+k*5,yy)}}   // zzz
    else if(r==='nagtu'){c.strokeStyle='#ffe080';c.lineWidth=2;for(let k=0;k<3;k++){const yy=y-40+((t*2+k*12)%36);c.beginPath();c.moveTo(x-6,yy-4);c.lineTo(x,yy);c.lineTo(x+6,yy-4);c.stroke()}}   // down, down
    else if(r==='llüka'){c.strokeStyle='#c890ff';c.lineWidth=2;for(let k=-1;k<=1;k+=2){c.beginPath();for(let j=0;j<6;j++)c.lineTo(x+k*(18+(j%2)*5+Math.sin(t)*2),y-18+j*7);c.stroke()}}   // it shivers
    else if(r==='küpa'){c.strokeStyle='#ffd0a0';c.lineWidth=1;for(let k=0;k<4;k++){const u=(q*2+k*.25)%1;c.beginPath();c.moveTo(x+u*40,y-8+k*5);c.lineTo(x+u*40+10,y-8+k*5);c.stroke()}}   // pulled toward you
    else if(r==='tripa'){c.strokeStyle='rgba(230,240,255,.9)';c.lineWidth=2;c.beginPath();c.ellipse(x,y,10+q*30,6+q*14,0,0,6.28);c.stroke()}   // the fog parts
    else if(r==='nepe'){c.strokeStyle='#fff0a0';c.lineWidth=2;for(let k=0;k<8;k++){const a=k*Math.PI/4,R0=8+q*8;c.beginPath();c.moveTo(x+Math.cos(a)*R0,y+Math.sin(a)*R0);c.lineTo(x+Math.cos(a)*(R0+10),y+Math.sin(a)*(R0+10));c.stroke()}}   // it wakes, like sunrise
    else if(r==='ñam'){for(let k=0;k<10;k++){c.fillStyle=k%2?'#e0c8ff':'#ffffff';c.fillRect(x+Math.cos(k*2.4)*(6+q*26),y+Math.sin(k*2.4)*(6+q*20)-q*10,2,2)}}   // it fades into sparks
    else if(r==='llako'){for(let k=0;k<3;k++){const R=((t+k*14)%42)+2;ring(x,y,R,'rgba(150,230,220,'+(1-R/44).toFixed(2)+')',2)}}   // it settles, in calm waves
  }
  c.restore()}
/* ============================================================
   Dec 17 (Brandon, the system Kuyfi Mapu uses): orders that do damage besides amutu-, each keeping its old effect.
   kwRootDmg runs inside resolve() before the old branches; 'done' means the whole effect is here (lef-, kutrantu-).
   ============================================================ */
/* Dec 18 (Brandon, from the battle review): effect lines in one short phrase; the full explanation only the first
   time a mechanic happens in this save (S.seenFx). fx and fxe run side by side. */
const BRIEF=[
  ['near',/^(.+) está cerca: ¡el golpe entra fuerte! \(\+(\d+)\)$/,'$1 de cerca (+$2).',/^(.+) is up close: the blow lands hard! \(\+(\d+)\)$/,'$1 up close (+$2).'],
  ['down',/^(.+) está en el suelo: el golpe entra con todo \(\+4\)\.$/,'$1 en el suelo (+4).',/^(.+) is on the ground: the blow lands full force \(\+4\)\.$/,'$1 on the ground (+4).'],
  ['sleep',/^(.+) duerme y no se defiende \(\+3\)\.$/,'$1 dormido (+3).',/^(.+) is asleep and cannot defend itself \(\+3\)\.$/,'$1 asleep (+3).'],
  ['fall',/^(.+) cae al suelo: pierde su turno, y el próximo golpe le dolerá más\.$/,'$1 cae al suelo.',/^(.+) falls to the ground: it loses its turn, and the next blow will hurt it more\.$/,'$1 falls down.'],
  ['back',/^(.+) retrocede y pierde su turno\.$/,'$1 retrocede.',/^(.+) steps back and loses its turn\.$/,'$1 steps back.'],
  ['run',/^(.+) sale corriendo y no vuelve\.$/,'$1 huye.',/^(.+) runs off and does not come back\.$/,'$1 runs off.'],
  ['fly',/^(.+) vuela muy alto: la palabra no lo alcanza\.$/,'$1: muy alto.',/^(.+) flies too high: the word does not reach it\.$/,'$1: too high.'],
  ['armor',/^(.+): el golpe rebota en su coraza de piedra\.$/,'$1: rebota en la coraza.',/^(.+): the blow bounces off its stone crust\.$/,'$1: bounces off the crust.'],
  ['sick',/^(.+) se enferma: cada ronda pierde fuerza, y pega más débil\.$/,'$1 se enferma.',/^(.+) gets sick: each round it loses strength, and it hits weaker\.$/,'$1 gets sick.'],
  ['stag',/^(.+) se tambalea, pero se queda de pie: el próximo golpe le dolerá más\.$/,'$1 se tambalea.',/^(.+) staggers but stays on its feet: the next blow will hurt it more\.$/,'$1 staggers.'],
  ['crust',/^(.+): ¡la coraza revienta con el golpe!$/,'$1: ¡coraza rota!',/^(.+): the crust bursts with the blow!$/,'$1: crust broken!'],
  ['hide',/^(.+) está escondido en la niebla: tus palabras se pierden\.$/,'$1: escondido.',/^(.+) is hidden in the fog: your words are lost\.$/,'$1: hidden.'],
  ['tall',/^(.+) está erguido, muy alto: la palabra le pasa por debajo\.$/,'$1: muy erguido.',/^(.+) stands tall, far above: the word passes beneath it\.$/,'$1: too tall.'],
  ['up',/^(.+) se levanta del suelo y pierde su turno\.$/,'$1 se levanta.',/^(.+) gets up off the ground and loses its turn\.$/,'$1 gets up.'],
  ['new',/^Una palabra nueva: ¡lo sorprende! \(\+2\)$/,'Palabra nueva (+2).',/^A new word: it catches them off guard! \(\+2\)$/,'New word (+2).']];
function briefFx(fx,fxe){const seen=S.seenFx=S.seenFx||{},now={};
  for(let i=0;i<fx.length;i++)for(const [k,re,sh,ren,shen] of BRIEF){if(!re.test(fx[i]))continue;
    if(seen[k]){fx[i]=fx[i].replace(re,typeof __pt==='function'?__pt(sh):sh);if(fxe[i]&&ren.test(fxe[i]))fxe[i]=fxe[i].replace(ren,shen)}else now[k]=1;break}
  Object.assign(seen,now)}
function kwHit(e,d,fx,fxe,mod){
  if(e.seals&&e.seals.length){d=Math.min(2,d);fx.push(e.label+': la barrera de luz desvía casi todo el golpe.');fxe.push(e.label+': the barrier of light turns aside most of the blow.')}
  if(ET[e.t].thick)d=Math.max(1,Math.round(d/2));
  if(e.dreaming){B.hintRoot='nepe';d=Math.min(1,d)}
  if(e.sl>0){d+=3;fx.push(e.label+' duerme y no se defiende (+3).');fxe.push(e.label+' is asleep and cannot defend itself (+3).')}
  if(e.down){d+=4;e.down=0;fx.push(e.label+' está en el suelo: el golpe entra con todo (+4).');fxe.push(e.label+' is on the ground: the blow lands full force (+4).')}
  d=mod(e,d);if(B.cm)d=Math.max(1,Math.round(d*B.cm));d=eRed(e,d);e.pend=d;e.hp-=d;
  if(e.hp<=0&&quizPend(e)){fx.push(e.label+' se tambalea (−'+d+')...');fxe.push(e.label+' staggers (−'+d+')...')}
  else if(e.hp<=0){fx.push(e.label+' se va (−'+d+').');fxe.push(e.label+' goes away (−'+d+').')}
  else{fx.push(e.label+' −'+d+'.');fxe.push(e.label+' −'+d+'.')}}
function kwRootDmg(r,targets,coll,kil,fx,fxe,mod){
  if(r==='kutrantu'&&kil){fx.push('Les dijiste que no se enfermaran. Se ven muy sanos.');fxe.push('You told them not to get sick. They look very healthy.');return 'done'}
  const m=KW_DMG[r];if(kil||!m||r==='amutu')return 0;
  for(const e of targets){const T=ET[e.t];
    const base=coll?Math.max(1,Math.round((atk()+rnd(4))*.75)):atk()+rnd(4)+2;let d=Math.max(1,Math.round(base*m));
    if(e.hidden){fx.push(e.label+' está escondido en la niebla: tus palabras se pierden.');fxe.push(e.label+' is hidden in the fog: your words are lost.');e.miss=1;continue}
    if(e.tall){if(r!=='wüñotreka'){B.hintRoot='wüñotreka';fx.push(e.label+' está erguido, muy alto: la palabra le pasa por debajo.');fxe.push(e.label+' stands tall, far above: the word passes beneath it.');e.miss=1}continue}   // wüñotreka- only shrinks it (its old branch); then the blows land   // Dec 17 (evaluation): the wüñotreka- puzzle stays
    if(T.fly&&e.gr<=0&&r!=='kutrantu'){B.hintRoot='nagtu';fx.push(e.label+' vuela muy alto: la palabra no lo alcanza.');fxe.push(e.label+' flies too high: the word does not reach it.');e.miss=1;continue}
    if(r!=='kutrantu'&&bossBlock(e)){e.miss=1;fx.push(e.label+' se cubre: ¡bloquea tu golpe!');fxe.push(e.label+' guards: it blocks your blow!');continue}
    if(r==='trafo'&&e.armor){d=Math.round(d*1.8);fx.push(e.label+': ¡la coraza revienta con el golpe!');fxe.push(e.label+': the crust bursts with the blow!')}   // the old branch then breaks it for good
    else if(e.armor){d=Math.max(1,Math.round(d*.25));fx.push(e.label+': el golpe rebota en su coraza de piedra.');fxe.push(e.label+': the blow bounces off its stone crust.')}
    kwHit(e,d,fx,fxe,mod);
    if(r==='kutrantu'&&e.seals&&e.seals.length){fx.push(e.label+': la barrera de luz no deja entrar la enfermedad.');fxe.push(e.label+': the barrier of light keeps the sickness out.');continue}   // Dec 17 (evaluation): the seal puzzle stays
    if(r==='kutrantu'){if(e.hp>0){e.sick=T.boss||T.mini?2:3;e.sickN=0;fx.push(e.label+' se enferma: cada ronda pierde fuerza, y pega más débil.');fxe.push(e.label+' gets sick: each round it loses strength, and it hits weaker.')}continue}
    if(r==='lef'){if(T.boss||T.mini)continue;   // bosses and minis do not run (no line: it was noise after every blow)
      if(e.hp>0&&!quizPend(e)&&(e.hp<=e.max*.33||(e.hp<=e.max*.5&&Math.random()<.4))){e.hp=0;   /* Dec 18: sure only at a third of its newen, a chance up to half */e.dead=true;e.fadeT=20;fx.push(e.label+' sale corriendo y no vuelve.');fxe.push(e.label+' runs off and does not come back.')}}}
  return r==='lef'||r==='kutrantu'?'done':0}
/* the sickness, at the start of each enemy phase; it never finishes a wekufü off (that takes a word) */
function kwSickTick(fx,fxe,hitsFx){for(const e of aliveE()){if(!(e.sick>0)||e.hp<=1)continue;e.sickN=(e.sickN||0)+1;let d=Math.max(2,Math.round(atk()*.3))+e.sickN;if(e.seals&&e.seals.length)d=Math.min(1,d);if(e.armor||ET[e.t].thick||ET[e.t].spres)d=Math.max(1,Math.round(d/2));d=Math.min(e.hp-1,d);e.sick--;   // seals, crusts and hides slow the sickness too
  if(d<=0)continue;e.hp-=d;fx.push(e.label+' está enfermo (−'+d+').');fxe.push(e.label+' is sick (−'+d+').');hitsFx.push(()=>{const p=epos(e);e.hit=8;pop(p.x,p.y-10,'-'+d,'#a8e070');spark(p.x,p.y,'#9ad060',8)})}}
/* kutrantu- is new: Kuku teaches it once the first ngen is awake (older saves get it at their next fight) */
function kwTeachKutran(){const F=S.flags;if(!F||F.kw_kutr||!F.ngen||B.o.tut||B.tipShown)return false;   // the first boss sets ngen (Dec 17 QA: ngen1 never existed)
  F.kw_kutr=1;if(!S.roots.includes('kutrantu'))S.roots.push('kutrantu');S.roots=S.roots.filter(r=>ROOTS[r]);persist();sfx('lvl');
  say([L('Kuku','Kutrantunge!','¡Enférmate!','Get sick!'),
    N('Una palabra nueva en tu chillka: kutrantu-, «enfermarse». Dicha como orden («kutrantunge»), el wekufü se enferma: le duele un poco ahora, y más cada ronda, y pega más débil.','A new word in your chillka: kutrantu-, "get sick". Said as an order («kutrantunge»), the wekufü gets sick: it hurts a little now, and more each round, and it hits weaker.'),
    (()=>{const k=Object.keys(KW_DMG).filter(r=>S.roots.includes(r)).map(r=>ROOTS[r].m),j=(a,y)=>a.length>1?a.slice(0,-1).join(', ')+' '+y+' '+a[a.length-1]:a[0];
      return N('Las órdenes que dañan llevan ★: '+j(k,'y')+'. Cada una hace además lo suyo, y vas a aprender más.','The orders that hurt are marked ★: '+j(k,'and')+'. Each also does its own thing, and you will learn more.')})()],battleMenu);
  return true}
