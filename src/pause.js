/* ============================================================
   PAUSE MENU
   ============================================================ */
function openPause(){
  const en=S.gloss==='en',n=missList().length;
  choose({es:'Menú',en:'Menu',mh:langChips()},[
    {m:'Adümkan'+(n?' · '+n:''),g:en?'Learning: sounds, book, words, review, report':'Aprendizaje: sonidos, libro, palabras, repaso, informe',v:'hub'},
    {m:'Chemkün',g:en?'Items':'Cosas',v:'items'},
    {m:'Kimün',g:en?'Status: level, hearts, strength, defense':'Estado: nivel, piwke, fuerza, defensa',v:'stats'},
    {m:en?'How kimün and hearts work':'Cómo funcionan el kimün y los piwke',g:en?'What levels give you and how to grow':'Qué te da cada nivel y cómo crecer',v:'how'},
    {m:'Küdaw',g:en?'Quest log':'Misiones y pistas',v:'kudaw'},
    {m:'Mapa',g:en?'Progress by land':'Avance por tierra',v:'mapa'},
    {m:'Trariwe · '+(S.pieces||[]).length+'/5',g:en?'Pieces of the ancient sash':'Pedazos del trariwe antiguo',v:'trariwe'},
    {m:en?'Settings':'Configuración',g:en?'Glosses, hints, grafemario, music':'Glosas, pistas, grafemario, música',v:'cfg'},
    {m:en?'Report something':'Informar algo',g:en?'A note for the team: stuck, a bug, an idea':'Una nota para el equipo: atascado, un error, una idea',v:'fb'},
    {m:en?'Title screen':'Volver al inicio',g:en?'Your progress is saved':'Se guarda tu avance',v:'title'},
    {m:en?'Close':'Cerrar',v:'x'}],v=>{
    if(v==='title')return goTitle();
    if(v==='hub')return openHub(openPause);
    if(v==='fb')return openFeedback(openPause);
    if(v==='items'){choose({es:'Chemkün',en:'Items'},itemOpts().concat([{m:en?'Back':'Volver',v:'x'}]),k=>{if(!k||k==='x')return;if(S.flags.ngw_lock)return say([N('Aquí no: la niebla te tiene agarrado y no te deja recuperarte antes de la pelea.','Not here: the fog has hold of you and will not let you recover before the fight.')]);const l=useItem(k);persist();say([l])},true)}
    else if(v==='stats'){const g=Object.keys(GEAR).filter(k=>S.gear[k]).map(k=>GEAR[k].m).join(', ')||'∅',mx=maxHP(),hs=Math.ceil(mx/HPQ),fx=(S.curse?' · MALDICIÓN':'')+(S.kutran?' · WEDA KUTRAN':''),fxe=(S.curse?' · CURSED':'')+(S.kutran?' · WEDA KUTRAN':'');
      say([N(S.name+' · kimün '+S.lvl+' · '+S.xp+'/'+xpNeed()+' para el próximo nivel',S.name+' · kimün '+S.lvl+' · '+S.xp+'/'+xpNeed()+' to the next level'),
        N('Piwke '+hs+' · newen '+Math.max(0,S.hp)+'/'+mx+' (cada piwke son '+HPQ+') · fuerza '+atk()+' · defensa '+def()+fx,'Hearts '+hs+' · newen '+Math.max(0,S.hp)+'/'+mx+' (each heart is '+HPQ+') · strength '+atk()+' · defense '+def()+fxe),
        N('Pedazos de piwke '+(S.piwke%4)+'/4 · ngülliw '+numP(S.gold)+' · llaves '+(S.keys||0),'Heart pieces '+(S.piwke%4)+'/4 · ngülliw '+numP(S.gold)+' · keys '+(S.keys||0)),
        N('Equipo: '+g,'Gear: '+g)])}
    else if(v==='how')say([
      N('El kimün es lo que vas sabiendo. Lo ganas venciendo wekufü (los grandes dan más), en los repasos junto al kütral, en el nemülwe y ayudando a la gente de cada lof.','Kimün is what you come to know. You earn it by beating wekufü (the big ones give more), in the reviews by the kütral, in the nemülwe and by helping the people of each lof.'),
      N('Cuando llenas la barra de kimün subes de nivel: un piwke más, fuerza +1, defensa +1 cada dos niveles, y tu newen se llena entero.','When you fill the kimün bar you level up: one more heart, strength +1, defense +1 every second level, and your newen fills up completely.'),
      N('Los piwke son tu newen. Los wekufü te quitan newen cada turno, y equivocarte les regala una vuelta, porque esa vez tus palabras no los hieren. Si te quedas sin newen, puedes reintentar la pelea o volver al kütral.','Your hearts are your newen. The wekufü take newen every turn, and a mistake hands them a free round, because that time your words do not hurt them. If your newen runs out, you can fight again or go back to the fire.'),
      N('Fuerza: cuánto hieren tus palabras. Defensa: cuánto te quita cada golpe. Los wekufü comunes se ajustan a ti para que nadie quede atascado; donde más se nota tu kimün es contra los jefes.','Strength: how much your words hurt. Defense: how much each hit takes from you. Ordinary wekufü adjust to you so nobody gets stuck; your kimün shows most against the bosses.'),
      N('Más piwke: subir de nivel, juntar 4 pedazos de piwke, el trariwe y la ayuda de cada ngen. Más fuerza: subir de nivel y los wiño. Más defensa: subir de nivel y el makuñ.','More hearts: level up, collect 4 heart pieces, the trariwe and the help of each ngen. More strength: level up and the wiño sticks. More defense: level up and the makuñ.')])
    else if(v==='trariwe'){const R5=[['lafkenche','Lafkenche'],['nagche','Nagche'],['pewenche','Pewenche'],['williche','Williche'],['puelche','Puelmapu']];
      say([L('','Trariwe trokiñ · '+(S.pieces||[]).length+'/5',R5.map(([k,n])=>((S.pieces||[]).includes(k)?'■ ':'□ ')+n).join('   '),R5.map(([k,n])=>((S.pieces||[]).includes(k)?'■ ':'□ ')+n).join('   ')),
        N('Con los cinco trokiñ, el trariwe completo podrá atravesar la niebla de Fütra Ngoymalchefe, al oeste del camino del mar.','With all five trokiñ, the complete trariwe will be able to pass through the fog of Fütra Ngoymalchefe, west of the sea road.')])}
    else if(v==='kudaw')openKudaw(openPause,true);
    else if(v==='mapa')openAtlas(()=>openPause());
    else if(v==='cfg')openCfg();
  },true);
  langChipBind(openPause);
}
/* quick gloss chips in the menu header (Dec 7): ES · EN · PT without opening Configuración */
function langChips(){return '<span class="lchips">'+['es','en','pt'].map(l=>'<button class="hc'+(S.gloss===l?' on':'')+'" data-ql="'+l+'">'+l.toUpperCase()+'</button>').join('')+'</span>'}
function langChipBind(again){menu.querySelectorAll('[data-ql]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(S.gloss===b.dataset.ql)return;hubLang(b.dataset.ql);sfx('move');menu.style.display='none';active=null;again()})}
/* the words learned (Dungun), from the menu or the Kimeltun panel */
function showWords(cb){return openBook(cb,'dungun');const ls=S.roots.map(r=>L('',ROOTS[r].m,ROOTS[r].es,ROOTS[r].en));
  ls.push(L('','-nge · -mu · -mün','a uno · a dos · a tres o más','to one · to two · to three or more'));
  if(S.runes.includes('kil'))ls.push(L('','-kil-','prohibición: "¡no...!"','prohibition: "don\'t...!"'));
  const vl=vocabLines();if(vl.length){ls.push(N('— Pu dungu —','— Words —'));ls.push(...vl)}say(ls,cb)}


function openCfg(){const en=S.gloss==='en';
  choose({es:'Configuración',en:'Settings'},[    {m:en?'Hints: '+(S.hints?'on':'off'):'Pistas: '+(S.hints?'sí':'no'),g:en?'Show how many each ending addresses':'Mostrar a cuántos se dirige cada terminación',v:'hints'},{m:en?'Highlight buttons: '+(S.spotOff?'off':'on'):'Destacar botones: '+(S.spotOff?'no':'sí'),g:en?'Light up the button to press the first time something is taught':'Iluminar el botón que hay que tocar la primera vez que se enseña algo',v:'spot'},
    {m:en?'Gloss: English':S.gloss==='pt'?'Glosa: Português':'Glosa: Español',g:'Español → English → Português',v:'lang'},
    {m:'Re mapudungun: '+(S.nogloss?(en?'yes':'sí'):'no'),g:en?'Hide the translation of Mapudungun lines':'Ocultar la traducción de las líneas en mapudungun',v:'nogloss'},
    {m:'Grafemario: '+GRAF_NAME[GRAF],g:en?'Unificado → Azümchefe → Ragileo':'Unificado → Azümchefe → Ragileo',v:'graf'},
    {m:AU.muted?(en?'Music: off':'Música: no'):(en?'Music: on':'Música: sí'),g:en?'Turn the music on or off':'Encender o apagar la música',v:'mus'},
    {m:'Afeluwuchi choñchoñ: '+(S.kch!==0?(en?'on':'sí'):'no'),g:en?'A choñchoñ chases you when your review is overdue':'Un choñchoñ te persigue si tienes el repaso atrasado',v:'kch'},
    {m:en?'Battle text: '+['normal','fast','very fast'][S.bspd||0]:'Texto en peleas: '+['normal','rápido','muy rápido'][S.bspd||0],g:en?'How long the routine battle lines stay. A tap on one skips the rest of that turn':'Cuánto duran las líneas de rutina de las peleas. Un toque en una salta el resto de ese turno',v:'bspd'},
    {m:en?'Auto-advance: '+['off','slow','fast'][S.autoAdv||0]:'Avance automático: '+['no','lento','rápido'][S.autoAdv||0],g:en?'Lines move on by themselves. Hold A (or a finger on the box) to run through them':'Las líneas avanzan solas. Mantén A (o el dedo en el cuadro) para pasarlas rápido',v:'adv'},
    {m:en?"Kuku's tour":'Recorrido de la kuku',g:en?'See again how the screen works':'Ver otra vez cómo funciona la pantalla',v:'tour'},
    {m:en?'Back':'Volver',v:'x'}],v=>{
    if(v==='tour')return kukuTour();
    if(v==='adv'){S.autoAdv=((S.autoAdv||0)+1)%3;persist();return openCfg()}
    if(v==='bspd'){S.bspd=((S.bspd||0)+1)%3;persist();return openCfg()}
    if(v==='hints'){S.hints=!S.hints;persist();openCfg()}
    else if(v==='spot'){S.spotOff=S.spotOff?0:1;if(S.spotOff&&typeof spotOff==='function')spotOff();persist();openCfg()}
    else if(v==='kch'){S.kch=S.kch===0?1:0;if(!S.kch&&typeof KCH!=='undefined')KCH=null;persist();openCfg()}
    else if(v==='lang'){S.gloss=S.gloss==='es'?'en':S.gloss==='en'?'pt':'es';try{localStorage.setItem('kw_gloss',S.gloss)}catch(_){}LANG=S.gloss;persist();openCfg()}
    else if(v==='nogloss'){S.nogloss=S.nogloss?0:1;persist();openCfg()}
    else if(v==='graf'){setGraf({u:'a',a:'r',r:'u'}[GRAF]);openCfg()}
    else if(v==='mus'){toggleMute();openCfg()}
    else openPause()},true)}
function openKim(){const en=S.gloss==='en',n=missList().length,b=Object.keys(S.beaten||{}).length;
  choose({m:'Adümkan',es:'Aprendizaje',en:'Learning'},[
    {m:'Wiñochillkatun',g:(en?'Practice: 10 questions':'Repaso: 10 preguntas')+(n?(en?', '+n+' you have missed':', '+n+' que te han costado'):''),v:'p'},
    {m:'Wekufü chillka · '+b,g:en?'The wekufü you have beaten':'Los wekufü que has vencido',v:'b'},
    {m:en?'Learning report':'Informe de kimün',g:en?'For you or your teacher: copy or print':'Para ti o tu profe: copiar o imprimir',v:'r'},
    {m:en?'Back':'Volver',v:'x'}],v=>{
    if(v==='p')practice();else if(v==='b')openBestiary(openKim);else if(v==='r')openReport(openKim);else openPause()},true)}

/* ---------- Küdaw: quest log ---------- */
let QL=[];   // the quests as data (title, done, es, en), refreshed by every questLines() call
function questLines(){
  const F=S.flags,ls=[],pcs=(S.pieces||[]).length;
  QL=[];const Q=(t,done,es,en)=>{QL.push({t,done:!!done,es,en});ls.push(L('',(done?'■ ':'▶ ')+t,(done?'(hecho) ':'')+es,(done?'(done) ':'')+en))};
  if(!F.pentukun)Q('Chalin',0,'Preséntate con el lonko del lof lafkenche.','Introduce yourself to the lonko of the Lafkenche lof.');
  if(F.sbAll&&!F.epu_won)Q('Epunamun',0,'El Epunamun espera a quien venció a los cinco males escondidos de las cinco tierras: un kona de dos caras, en el umbral de la niebla (Ngoyman mapu, junto a la piedra tallada).','The Epunamun awaits the one who defeated the five hidden evils of the five lands: a two-faced warrior at the threshold of the fog (Ngoyman mapu, by the carved stone).');
  if(F.pentukun&&!F.won){
    if(pcs<5)Q('Trariwe trokiñ '+pcs+'/5',0,'Reúne los cinco trokiñ del trariwe antiguo, uno por cada tierra.','Gather the five trokiñ of the ancient sash, one from each land.');
    else Q('Fütra Ngoymalchefe',0,'Con el trariwe completo, cruza la niebla al oeste del camino del mar.','With the complete sash, cross the fog west of the sea road.');
  }else{
    const sbs=['sb1','sb2','sb3','sb4','sb5','sb6'].filter(k=>F[k]).length;
    if(!F.chboss)Q('Münche lafken',0,'Una voz débil suena bajo el islote de las piedras del agua, en Willi mapu.','A faint voice sounds beneath the islet of the water stones, in Willi mapu.');
    if(sbs<6)Q('Pu llum wekufü '+sbs+'/6',0,'Seis males antiguos siguen escondidos en los rincones del mapu; el terreno los delata.','Six ancient evils remain hidden in the corners of the land; the ground gives them away.');
    if(F.stgo_call&&!F.stgo_seen)Q('Kuku ñi ruka',0,'Tu kuku te llama desde su ruka, en el lof lafkenche. Allí te espera una puerta de luz.','Your kuku calls you from her ruka, in the Lafkenche lof. A door of light awaits you there.');
    if(F.stgo_seen&&!F.stgo_done){
      {const r=F.feria_ok&&F.radio_ok;Q('Ngoyngoyün',!!F.sw1,r?'El ruido se amontona en medio de la feria. Cálmalo.':'En la feria, al oeste de la plaza: ayuda a la casera con los precios y a la radio de la ruka con la señal.',r?'The noise is piling up in the middle of the market. Calm it.':'In the market, west of the plaza: help the stallholder with prices and the ruka radio with its signal.')}
      Q('Ngamkülen',!!F.sw2,F.spk_all?'Los tres hablantes se encontraron. Algo los separa en las cocheras.':'En el metro (entrada en la calle): encuentra a los hablantes perdidos ('+['spk1','spk2','spk3'].filter(k=>F[k]).length+'/3).',F.spk_all?'The three speakers have found each other. Something keeps them apart in the depot.':'In the metro (entrance on the street): find the lost speakers ('+['spk1','spk2','spk3'].filter(k=>F[k]).length+'/3).');
      {const r=F.cena_ok&&F.tel_ok;Q('Mapudungukenoel fillantü',!!F.sw3,r?'Algo gris bosteza en el patio de los blocks.':'En los blocks, al este de la población: ayuda a una familia en la cena y a una chuchu con el teléfono.',r?'Something grey is yawning in the courtyard of the blocks.':'In the blocks, east of the población: help a family at dinner and a chuchu with the phone.')}
      if(F.wen_met&&!F.wen_done)Q('Papay Wentelao',0,F.wen_kaset?'Lleva el casete a la papay, en los blocks.':'En la feria venden casetes viejos: busca el que tiene la letra de la mamá de la papay.',F.wen_kaset?'Take the cassette to the papay, in the blocks.':'Old cassettes are sold at the feria: find the one with the papay\'s mother\'s handwriting.');
      Q('Santiago waria',0,'Ayuda a los wariache a hablar sin vergüenza ('+['st1','st2','st3','st4','st5'].filter(k=>F[k]).length+'/5). Cuando caigan los tres silencios, enfrenta al Yewen.','Help the wariache speak without shame ('+['st1','st2','st3','st4','st5'].filter(k=>F[k]).length+'/5). When the three silences fall, face the Yewen.')}
    if(F.llaw_seen&&!F.llaw_won)Q('Llawfeñ',0,'Tu sombra ya no te sigue: se metió en una grieta gris en el camino del mar, donde empezó tu viaje.','Your shadow no longer follows you: it stepped into a grey crack on the sea road, where your journey began.');
    if(F.epu_won&&F.chboss&&sbs>=6)Q('Mapu',1,'La tierra respira. Lo que queda es caminar y aprender.','The land breathes. What remains is to walk and to learn.');
  }
  const MQ=[['laf','Machi (Lafkenche)','pentukun','Saca hojas del foye solo de Fotra mapu, por el lado norte.','Take leaves from the lone foye of Fotra mapu, on the north side.'],
    ['nag','Machi (Nagche)','nag_lonko','Llena el metawe en el ojo de agua del nororiente del menoko.','Fill the metawe at the north-east pool of the menoko.'],
    ['pew','Machi (Pewenche)','pew_lonko','Recoge ngülliw bajo la abuela pewen, en lo más tupido del bosque de abajo.','Gather ngülliw under the grandmother pewen, in the thickest lower forest.'],
    ['wil','Machi (Williche)','wil_lonko','Llena el yiwe al pie del salto de Trayen mapu, donde el agua golpea la piedra.','Fill the yiwe at the foot of the falls in Trayen mapu.'],
    ['puel','Machi (Puelmapu)','puel_lonko','Escarba junto al chacay solo del lelfün de abajo, donde el suelo se pone blanco.','Dig beside the lone chacay of the lower lelfün, where the ground turns white.']];
  for(const [r,t,gate,hes,hen] of MQ){
    if(F['mq_done_'+r])Q(t,1,'La machi te sanará cuando la visites.','The machi will heal you when you visit.');
    else if(F['mqd_'+r])Q(t,0,'Vuelve con la machi: ya tienes lo que pidió.','Return to the machi: you carry what she asked for.');
    else if(F['mql_'+r])Q(t,0,hes,hen);
    else if(F['mq_'+r])Q(t,0,'Habla con el lonko: él tiene su parte.','Speak with the lonko: he has his part.');
  }
  if(F.nico_d)Q('Nico',1,'Nico se presentó con el lonko lafkenche.','Nico introduced himself to the Lafkenche lonko.');
  else if(F.nico_t)Q('Nico',0,'Nico te espera en el lof lafkenche, junto al lonko.','Nico is waiting for you in the Lafkenche lof, beside the lonko.');
  else if(F.nico_q)Q('Nico',0,'Ayuda a Nico a ensayar su presentación, en el camino del mar.','Help Nico practise his introduction, on the sea road.');
  if(F.seba_d)Q('Seba',1,'El Kiltro volvió con Seba.','Kiltro is back with Seba.');
  else if(F.seba_dog)Q('Seba',0,'El Kiltro volvió al lof nagche: ve a ver a Seba.','Kiltro ran back to the Nagche lof: go and see Seba.');
  else if(F.seba_q)Q('Seba',0,'El perro de Seba anda por los campos de los animales. Llámalo en mapudungun.','Seba\'s dog is out in the animal fields. Call him in Mapudungun.');
  if(F.carmen_d)Q('Carmen Lienkura',1,'El mushay de Carmen está listo para el trawün.','Carmen\'s mushay is ready for the trawün.');
  else if(F.carmen_q)Q('Carmen Lienkura',0,'Llévale tres maki (maqui) a Carmen, en el lof williche ('+(S.items.kulon||0)+'/3).','Take three maki (maqui) to Carmen, in the Williche lof ('+(S.items.kulon||0)+'/3).');
  if(F.nacho_d)Q('Nacho',1,'La chuchu de Nacho recibió su audio.','Nacho\'s chuchu got his voice message.');
  if(F.l_diwd)Q('Diweñ',1,'La diweñfe quedó contenta.','The diweñ gatherer is happy.');
  else if(F.l_diwq)Q('Diweñ',0,'Junta tres diweñes en Fotra mapu para la diweñfe.','Gather three diweñ in Fotra mapu for the diweñfe.');
  if(F.n_lawd)Q('Lawen kachu',1,'La lawentuchefe tiene sus hierbas.','The healer has her herbs.');
  else if(F.n_lawq)Q('Lawen kachu',0,'Junta tres matas de lawen en el borde del agua del menoko.','Gather three lawen plants at the water edge of the menoko.');
  {const tn=TAB_IDS.filter(t=>S.flags['tab_'+t]).length;if(S.gear.trarilongko)Q('Kuyfi chillka',1,'Las seis piedras despertaron: el trarilongko es tuyo (defensa +3).','All six stones are awake: the trarilongko is yours (defense +3).');
   else if(S.flags.intro)Q('Kuyfi chillka '+tn+'/6',0,'Piedras antiguas talladas con lecciones de mapudungun, una en cada tierra. Despierta las seis.','Ancient stones carved with Mapudungun lessons, one in each land. Wake all six.')}
  {const tn=TRW_IDS.filter(k=>S.flags['trw_'+k]).length;if(S.flags.intro)Q('Trawün '+tn+'/5',tn>=5,'En cada lof hay una ruka del trawün (con su cartel) donde un kimeltuchefe da una lección de mapudungun.','In every lof there is a trawün ruka (with its sign) where a kimeltuchefe gives a Mapudungun lesson.')}
  {const nk=['lof','n_lof','p_lof','w_lof','e_lof'].filter(k=>S.flags['ntk_'+k]).length;if(nk)Q('Nütramkan '+nk+'/5',nk>=5,'En cada lof hay alguien joven que quiere conversar contigo.','In every lof there is a young person who wants to talk with you.')}
  if(S.gear.trutruka)Q('Trutruka',1,'La trutruka es tuya: tócala en las peleas.','The trutruka is yours: blow it in battle.');
  else if(F.n_trut_q)Q('Trutruka',0,'Cayó entre los juncos, junto al agua del medio del menoko.','It fell among the reeds, beside the middle pool of the menoko.');
  if(F.herd)Q('Kulliñ',1,'Los animales volvieron al corral.','The animals are back in the pen.');
  else if(F.herd_task)Q('Kulliñ',0,'Arrea las ovejas y la waka de vuelta al corral del campo.','Herd the sheep and the waka back to the field pen.');
  if(F.pew_llawe)Q('Chaiwe',1,'El chachay Nawel tiene su canasto.','Chachay Nawel has his basket.');
  else if(F.pew_basket)Q('Chaiwe',0,'Llévale el chaiwe al chachay Nawel.','Take the chaiwe back to chachay Nawel.');
  else if(F.pew_chaiwe)Q('Chaiwe',0,'El chaiwe del chachay se perdió entre los árboles de Mawida mapu.','The chachay\'s basket was lost among the trees of Mawida mapu.');
  if(F.puel_pichd)Q('Choyke pichuñ',1,'El niño recuperó su pluma.','The boy has his plume back.');
  else if(F.puel_kidq)Q('Choyke pichuñ',0,'La pluma del niño anda perdida por el lelfün.','The boy\'s plume is lost somewhere on the lelfün.');
  if(!ls.length)ls.push(N('No tienes küdaw pendientes.','You have no pending tasks.'));
  return ls}
/* ---------- Mapa: progress overview ---------- */
function mapaLines(){
  const F=S.flags,pcs=S.pieces||[];
  const RG=[['Lafkenche','pentukun','laf','lafkenche'],['Nagche','nag_lonko','nag','nagche'],
    ['Pewenche','pew_lonko','pew','pewenche'],['Williche','wil_lonko','wil','williche'],['Puelmapu','puel_lonko','puel','puelche']];
  const bx=v=>v?'■':'□';
  const ls=RG.map(([n,lk,mr,pk])=>L('',n,
    bx(F[lk])+' lonko   '+bx(F['mq_done_'+mr])+' machi   '+bx(pcs.includes(pk))+' trokiñ',
    bx(F[lk])+' lonko   '+bx(F['mq_done_'+mr])+' machi   '+bx(pcs.includes(pk))+' trokiñ'));
  const ng=['ngen','ngen2','ngen3','ngen4','ngen5'].filter(k=>F[k]).length;
  const sbs=['sb1','sb2','sb3','sb4','sb5','sb6'].filter(k=>F[k]).length;
  ls.push(L('','Mapu',
    'Ngen despiertos '+ng+'/5 · Llum wekufü '+sbs+'/6 · '+(F.chboss?'■':'□')+' Münche lafken · '+(F.won?'■':'□')+' Fütra Ngoymalchefe · '+(F.epu_won?'■':'□')+' Epunamun · '+(F.yewen_won?'■':'□')+' Yewen'+(F.llaw_seen?' · '+(F.llaw_won?'■':'□')+' Ngoymatuchi nemül mapu':''),
    'Ngen awakened '+ng+'/5 · Hidden wekufü '+sbs+'/6 · '+(F.chboss?'■':'□')+' Münche lafken · '+(F.won?'■':'□')+' Fütra Ngoymalchefe · '+(F.epu_won?'■':'□')+' Epunamun · '+(F.yewen_won?'■':'□')+' Yewen'+(F.llaw_seen?' · '+(F.llaw_won?'■':'□')+' Ngoymatuchi nemül mapu':'')));
  if(S.hm)ls.push(L('','Weichafe'+(S.hm>1?' ×'+S.hm:''),'Modo héroe: conservas tu kimün y tus cosas, pero los wekufü crecen contigo y las pruebas no dan pistas.','Hero mode: you keep your kimün and your things, but the wekufü grow with you and the trials give no hints.'));
  return ls}
/* ---------- vocabulary unlocked outside battle roots ---------- */
function vocabLines(){
  const F=S.flags,ls=[];
  const V=[[()=>F.lawW,'Lawentuwün','palabra de sanación: te cura en batalla','healing word: heals you in battle'],
    [()=>S.gear.trutruka,'trutruka','trompeta larga de colihue con cuerno','long colihue horn'],
    [()=>S.gear.trarilongko,'trarilongko','cinta tejida que se amarra en la frente','woven band tied around the forehead'],
    [()=>F.mq_done_laf||F.mq_laf,'foye · tapül','canelo, árbol sagrado de la machi · hoja','canelo, the machi\'s sacred tree · leaf'],
    [()=>F.mq_done_nag||F.mq_nag,'metawe · menoko','cántaro de greda · ojo de agua','clay jug · spring pool'],
    [()=>F.mq_done_pew||F.mq_pew,'ngülliw · llellipun','piñón del pewen · rogativa','pewen nut · rogation ceremony'],
    [()=>F.mq_done_wil||F.mq_wil,'trayen · yiwe','cascada · vaso de madera','waterfall · wooden cup'],
    [()=>F.mq_done_puel||F.mq_puel,'chadi','sal de la tierra','salt of the earth'],
    [()=>F.mq_done_laf,'rewe','el altar escalonado de la machi','the machi\'s stepped altar'],
    [()=>S.items.mate>0||F.mq_done_nag,'mate','infusión caliente que repone newen','hot infusion that restores newen']];
  for(const [cond,m,es,en] of V)if(cond())ls.push(L('',m,es,en));
  return ls}
/* ---------- Chillka: conjugation book ---------- */
const BOOK={
  pers:{m:'Iñche, eymi, fey...',es:'Personas (sin otra marca)',en:'Persons (no other mark)',lines:[
    N('Ejemplo con pe- ("ver"), que termina en vocal:','Example with pe- ("see"), which ends in a vowel:'),
    L('','iñche pen · eymi peimi · fey pey','yo vi · tú viste · él/ella vio','I saw · you saw · he/she saw'),
    L('','iñchiw peyu · eymu peimu · feyengu peingu','nosotros dos vimos · ustedes dos vieron · ellos dos vieron','we two saw · you two saw · they two saw'),
    L('','iñchiñ peiñ · eymün peimün · feyengün peingün','nosotros vimos · ustedes vieron · ellos vieron','we saw · you all saw · they saw'),
    N('Si la raíz termina en consonante, se agrega -i- o -ü-. Ejemplo con kon- ("entrar"):','If the root ends in a consonant, -i- or -ü- is added. Example with kon- ("enter"):'),
    L('','iñche konün · eymi konimi · fey koni','yo entré · tú entraste · él/ella entró','I went in · you went in · he/she went in'),
    L('','feyengu koningu · feyengün koningün','ellos dos entraron · ellos entraron','they two went in · they went in')]},
  poss:{m:'Tañi, tami, ñi',es:'¿De quién es?',en:'Whose is it?',lines:[
    N('Estas palabras van antes del sustantivo y dicen de quién es.','These words go before the noun and say whose it is.'),
    L('','tañi chillka · tami chillka · ñi chillka','mi libro · tu libro · su libro (de él o de ella)','my book · your book · his / her book'),
    N('Tañi también puede ser «su», y ñi también «mi»: el contexto lo aclara.','Tañi can also mean «his / her», and ñi can also mean «my»: context makes it clear.'),
    L('','taiñ chillka · tamün chillka','nuestro libro · el libro de ustedes','our book · your (plural) book')]},
  plur:{m:'Pu ...',es:'Dos y muchos',en:'Two and many',lines:[
    N('pu va antes del sustantivo cuando son muchas personas o animales.','pu goes before the noun when there are many people or animals.'),
    L('','pu che · pu domo · pu kawellu','la gente · las mujeres · los caballos','the people · the women · the horses'),
    N('Y el verbo cambia: -ngu para dos, -ngün para tres o más. Ejemplo con pe- ("ver"):','And the verb changes: -ngu for two, -ngün for three or more. Example with pe- ("see"):'),
    L('','epu wentru peingu · pu wentru peingün','dos hombres vieron · los hombres vieron','two men saw · the men saw')]},
  dir:{m:'Pikun, puel...',es:'Los rumbos',en:'Directions',lines:[
    N('Los cuatro rumbos. Con püle se dice «hacia»: pikun püle, «hacia el norte».','The four directions. With püle you say «toward»: pikun püle, «toward the north».'),
    L('','pikun · willi · puel · ngulu','norte · sur · este · oeste (en la costa el oeste también es lafken, el mar)','north · south · east · west (on the coast the west is also lafken, the sea)'),
    N('Por eso la gente del sur es williche y la tierra del este es Puelmapu.','That is why the people of the south are williche and the land of the east is Puelmapu.')]},
  kin:{m:'Pu che',es:'La familia',en:'The family',lines:[
    L('','chaw · ñuke','papá · mamá','father · mother'),
    L('','kuku · laku','la mamá y el papá de tu papá','your father\'s mother and father'),
    L('','chuchu · cheche','la mamá y el papá de tu mamá','your mother\'s mother and father'),
    N('Con tañi y ñi se dice de quién: tañi chaw ñi ñuke, «la mamá de mi papá».','With tañi and ñi you say whose: tañi chaw ñi ñuke, «my father\'s mother».')]},
  time:{m:'Wiya, fachantü, wüle',es:'Ayer, hoy, mañana',en:'Yesterday, today, tomorrow',lines:[
    L('','wiya · fachantü · wüle','ayer · hoy · mañana','yesterday · today · tomorrow'),
    N('Sin -a-, un verbo de acción cuenta lo que ya pasó (amun, fui) y uno de estado, lo que pasa ahora (nien, tengo); con -a-, lo que todavía no pasa.','Without -a-, an action verb tells what already happened (amun, I went) and a state verb what is so now (nien, I have); with -a-, what has not happened yet.')]},
  quest:{m:'Chem, iney, chew...',es:'Preguntas',en:'Questions',lines:[
    L('','chem · iney · chew · chumül · chunten','qué · quién · dónde · cuándo · cuánto','what · who · where · when · how much'),
    L('','Chem pimi? · Iney am ta eymi? · Chew amuaimi?','¿Qué dijiste? · ¿Quién eres? · ¿A dónde irás?','What did you say? · Who are you? · Where will you go?')]},
  fe:{m:'-fe',es:'Los oficios',en:'Trades and doers',lines:[
    N('-fe convierte una acción en la persona que la hace, como «-dor» en español:','-fe turns an action into the person who does it, like "-er" in English:'),
    L('','challwan → challwafe','pescar → pescador(a)','to fish → fisher'),
    L('','ngillakan → ngillakafe','comprar y vender → comerciante','to trade → trader'),
    L('','ngüreka- → ngürekafe','tejer → tejedor(a)','to weave → weaver'),
    L('','trutrukatun → trutrukatufe','tocar la trutruka → trutruquero',"to play the trutruka → trutruka player"),
    L('','lawentun → lawentuchefe','dar remedios → persona que sana con lawen','to heal with remedies → healer')]},
  ke:{m:'-ke-',es:'Lo que se suele hacer',en:'What is usually done',lines:[
    N('-ke- va antes de la terminación de persona y dice lo que se suele hacer, por costumbre. Ejemplo con pe- ("ver"):','-ke- goes before the person ending and says what is usually done, as a habit. Example with pe- ("see"):'),
    L('','peken · pekeimi · pekey','yo suelo ver · tú sueles ver · él/ella suele ver','I usually see · you usually see · he/she usually sees'),
    L('','pekeingu · pekeingün','ellos dos suelen ver · ellos suelen ver','they two usually see · they usually see')]},
  seasons:{m:'Pewü, walüng...',es:'Las estaciones',en:'The seasons',lines:[
    L('','pewü · walüng · rimü · pukem','primavera · verano · otoño · invierno','spring · summer · autumn · winter'),
    N('El año empieza a florecer en pewü; en rimü caen los ngülliw de los pewenes, y en pukem llega la nieve.','The year begins to bloom in pewü; in rimü the nuts fall from the pewen trees, and in pukem the snow arrives.')]},
  fu:{m:'Kuyfi · -fu-',es:'Lo que pasaba antes',en:'What used to happen',lines:[
    N('En los relatos, -fu- marca algo que pasaba o que había antes.','In stories, -fu- marks something that happened or existed before.'),
    L('','mülefuy · pefun · konfuy','había, estaba · vi, había visto · entró, había entrado','there was · I saw, had seen · he/she went in, had gone in'),
    N('Con -ke- se dice lo que se solía hacer: pekefun, «yo solía ver».','With -ke- you say what used to be done: pekefun, «I used to see».')]},
  neg:{m:'-la-',es:'Negación',en:'Negation',lines:[
    N('-la- va antes de la terminación de persona y niega el verbo.','-la- goes before the person ending and negates the verb.'),
    L('','pelan · pelaimi · pelay','no vi · no viste · no vio','I did not see · you did not see · he/she did not see'),
    L('','konlan · konlaimi · konlay','no entré · no entraste · no entró','I did not go in · you did not go in · he/she did not go in')]},
  fut:{m:'-a-',es:'Futuro',en:'Future',lines:[
    N('-a- marca lo que todavía no pasa: lo que vas a hacer.','-a- marks what has not happened yet: what you are going to do.'),
    L('','pean · peaimi · peay','veré · verás · verá','I will see · you will see · he/she will see'),
    L('','ngillayafiñ · ngillalayafiñ','lo voy a comprar · no lo voy a comprar','I will buy it · I will not buy it')]},
  imp:{m:'-nge, -mu, -mün, -kil-',es:'Órdenes (imperativo)',en:'Commands (imperative)',lines:[
    L('','amutunge · amutumu · amutumün','¡vete! (a uno) · (a dos) · (a tres o más)','go away! (to one) · (to two) · (to three or more)'),
    L('','küpakilnge · küpakilmu · küpakilmün','¡no vengas! · ¡no vengan (dos)! · ¡no vengan!','don\'t come! · (to two) · (to three or more)'),
    N('A uno solo siempre -nge, aunque haya más wekufü. A todos juntos: -mu si son dos, -mün si son tres o más.','To just one, always -nge, even if there are more wekufü. To all together: -mu if there are two, -mün if three or more.')]},
  num:{m:'Kiñe, epu, küla...',es:'Números',en:'Numbers',lines:[
    L('','kiñe 1 · epu 2 · küla 3 · meli 4 · kechu 5','',''),
    L('','kayu 6 · regle 7 · pura 8 · aylla 9 · mari 10','',''),
    L('','epu mari 20 · küla mari 30 · kechu mari 50 · pataka 100','','')]},
  col:{m:'Kelü, kallfü, lig...',es:'Colores',en:'Colors',lines:[
    L('','kelü · kallfü · lig · kurü · karü · chod','rojo · azul · blanco · negro · verde · amarillo','red · blue · white · black · green · yellow')]}};
/* Dec 16 (playtest feedback: the book was cumbersome to browse). The Chillka is now a full-screen book: tabs down the
   side (Dungun, Chillka, Kuyfi chillka, Trawün, Kake), the entries of the tab on the left page, the chosen entry on the
   right page. Entries that are tools of their own (Sonidos, Variantes) open with a button. The old list is gone. */
function bookTabs(){
  const en=S.gloss==='en',ok=k=>!BOOK[k].req||S.flags[BOOK[k].req];
  const words={m:'Dungun',es:'Palabras aprendidas',en:'Words learned',lines:(()=>{const ls=S.roots.map(r=>L('',ROOTS[r].m,ROOTS[r].es,ROOTS[r].en));
    ls.push(L('','-nge · -mu · -mün','a uno · a dos · a tres o más','to one · to two · to three or more'));
    if(S.runes.includes('kil'))ls.push(L('','-kil-','prohibición: «¡no...!»','prohibition: "don\'t...!"'));ls.push(...vocabLines());return ls})()};
  const ks=Object.keys(BOOK).filter(ok);
  const T=[{id:'dungun',m:'Dungun',es:'Palabras',en:'Words',items:[{k:'_w',e:words}]},
    {id:'chillka',m:'Chillka',es:'Gramática',en:'Grammar',items:ks.filter(k=>!/^(tab_|trw_)/.test(k)&&!BOOK[k].fn&&k!=='wx').map(k=>({k,e:BOOK[k]}))},
    {id:'kuyfi',m:'Kuyfi chillka',es:'Piedras',en:'Stones',items:ks.filter(k=>/^tab_/.test(k)).map(k=>({k,e:BOOK[k]}))},
    {id:'trawun',m:'Trawün',es:'Reuniones',en:'Gatherings',items:ks.filter(k=>/^trw_/.test(k)).map(k=>({k,e:BOOK[k]}))},
    {id:'kake',m:'Kake',es:'Más',en:'More',items:ks.filter(k=>BOOK[k].fn||k==='wx').map(k=>({k,e:BOOK[k]}))}];
  return T.filter(t=>t.items.length)}
function openBook(back,tab,item){
  const en=S.gloss==='en',T=bookTabs();let ti=Math.max(0,T.findIndex(t=>t.id===tab)),ii=typeof item==='number'?item:0;
  if(typeof item==='string'){for(let i=0;i<T.length;i++){const j=T[i].items.findIndex(x=>x.k===item);if(j>=0){ti=i;ii=j;break}}}   // Dec 17 (QA): open at a BOOK key, e.g. the page a stone asks about
  let p=$('bookp');if(!p){p=document.createElement('div');p.id='bookp';dlg.parentNode.appendChild(p)}
  const prevActive=active;menu.style.display='none';dlg.style.display='none';
  const close=()=>{p.style.display='none';active=null;sfx('move');back&&back()};
  const draw=()=>{const t=T[ti];if(ii>=t.items.length)ii=t.items.length-1;if(ii<0)ii=0;const it=t.items[ii],e=it.e;
    p.innerHTML='<div class="btabs">'+T.map((x,i)=>'<button class="btab'+(i===ti?' on':'')+'" data-t="'+i+'"><b>'+esc(GR(x.m))+'</b><i>'+esc(G(x))+'</i></button>').join('')+'</div>'
      +'<div class="bspread"><div class="bpage bl"><div class="bh">'+esc(GR(t.m))+'</div><div class="bsc">'
      +t.items.map((x,i)=>'<button class="bent'+(i===ii?' on':'')+'" data-i="'+i+'"><b>'+esc(GR(x.e.m))+'</b>'+(G(x.e)?'<i>'+esc(G(x.e))+'</i>':'')+'</button>').join('')+'</div></div>'
      +'<div class="bpage br"><div class="bh">'+esc(GR(e.m))+'<span>'+esc(G(e)||'')+'</span></div><div class="bsc">'
      +(e.fn?'<button class="opt bopen">'+esc(en?'Open':'Abrir')+'</button>':(e.lines||[]).map(l=>'<div class="bln">'+(l.m?'<b>'+esc(GR(l.m))+'</b>':'')+(G(l)?'<i>'+esc(G(l))+'</i>':'')+'</div>').join(''))
      +'</div></div></div><button class="opt bx">'+esc(en?'Close':'Cerrar')+'</button>';
    p.querySelectorAll('[data-t]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();ti=+b.dataset.t;ii=0;sfx('move');draw()});
    p.querySelectorAll('[data-i]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();ii=+b.dataset.i;sfx('move');draw()});
    p.querySelector('.bx').onclick=ev=>{ev.stopPropagation();close()};
    const bo=p.querySelector('.bopen');if(bo)bo.onclick=ev=>{ev.stopPropagation();openIt()};
    const on=p.querySelector('.bent.on');if(on)on.scrollIntoView({block:'nearest'})};
  const openIt=()=>{const e=T[ti].items[ii].e;if(!e.fn)return;p.style.display='none';active=null;sfx('ok');const t0=T[ti].id,i0=ii;e.fn(()=>openBook(back,t0,i0))};
  p.style.display='flex';draw();
  active={kind:'book',a(){openIt()},b(){close()},
    mv(d){const n=T[ti].items.length;if(ii+d>=n&&ti<T.length-1){ti++;ii=0}else if(ii+d<0&&ti>0){ti--;ii=T[ti].items.length-1}else ii=Math.max(0,Math.min(n-1,ii+d));sfx('move');draw()},
    bkeys(k){if(k==='arrowright'||k==='e'){ti=(ti+1)%T.length;ii=0;sfx('move');draw();return true}if(k==='arrowleft'||k==='q'){ti=(ti+T.length-1)%T.length;ii=0;sfx('move');draw();return true}return false}};
}
/* the kuyfi chillka lessons go into the book once their stone is awake */
for(const id of TAB_IDS){const T=TABLETS[id];BOOK['tab_'+id]={m:'Kuyfi chillka',es:T.t.es,en:T.t.en,req:'tab_'+id,lines:T.lines}}
BOOK.wx={m:'Antü, mawün, pire',es:'El tiempo: sol, nube, lluvia, nieve, viento',en:'Weather: sun, cloud, rain, snow, wind',req:'wx_book',lines:[L('','Antü · Tromü · Mawün','sol · nube · lluvia','sun · cloud · rain'),L('','Pire · Kürüf','nieve · viento','snow · wind'),L('','Alüy ti mawün! · Alüy ti kürüf!','¡Llueve mucho! · ¡Hay mucho viento!','It rains a lot! · It is very windy!')]};
for(const id of TRW_IDS){const T=TRAWUN[id];BOOK['trw_'+id]={m:'Trawün',es:T.t.es,en:T.t.en,req:'trw_'+id,lines:T.sum}}
