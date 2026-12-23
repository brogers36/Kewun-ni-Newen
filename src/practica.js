/* ======================================================================
   Practice layer (Nov 30), from the simulated-learner evaluation:
   1. Stones: options shuffled on every ask; a wrong answer shows the right one and a one-line rule, then asks the
      same question again (weichafe still costs a heart); a flawless stone in weichafe gives a heart back.
   2. Kütral review: when resting, an optional 3-5 question review of what the player missed and of words met only
      once or twice (they were the first to be forgotten in the study).
   3. Kimün test: test 2 of the study (38 items) inside the game, at the start, after Lafkenche and at the end, or any
      time from Kimeltun. Scores go into the learning report.
   4. Kuyfi lawal: an old alerce in the Williche forest that teaches the family words on its own branches.
   New Mapudungun in this file is logged in docs/review.md (⚠).
   ====================================================================== */

/* ---------- shared helpers ---------- */
function enL(){return S&&S.gloss==='en'}

/* ---------- 1. stones ---------- */
const STONE_RULE={
  conj:['La terminación dice quién lo hace: -n yo, -imi tú, -y él o ella (después de consonante: -ün, -imi, -i; -imi no cambia).','The ending says who does it: -n I, -imi you, -y he or she (after a consonant: -ün, -imi, -i; -imi does not change).'],
  neg:['-la- niega el verbo: amun «fui» → amulan «no fui».','-la- negates the verb: amun "I went" → amulan "I did not go".'],
  poss:['tañi = mi (o su, según el contexto), tami = tu, ñi = su; para «nuestro» de muchos, tayiñ.','tañi = my (or his / her, by context), tami = your, ñi = his or her; for "our" (many), tayiñ.'],
  kin:['Lado del papá: laku (su papá) y kuku (su mamá). Lado de la mamá: cheche (su papá) y chuchu (su mamá).','Father\'s side: laku (his father) and kuku (his mother). Mother\'s side: cheche (her father) and chuchu (her mother).'],
  negfut:['No + futuro: -la- + -a- = -laya-. amulayan «no iré».','Not + future: -la- + -a- = -laya-. amulayan "I will not go".'],
  dirmo:['-me- = ir allá a hacer algo; -pa- = venir acá a hacer algo: ipan «vine a comer».','-me- = go over there to do something; -pa- = come here to do something: ipan "I came here to eat".'],
  rke:['-rke- = dicen que, o ¡resulta que!: amurkey «dicen que se fue».','-rke- = they say, or it turns out!: amurkey "they say he left".'],
  ngoyst:['Repasa: -la- niega, ñi es «su», -iñ es «nosotros (muchos)», -ingün es «ellos (muchos)».','Review: -la- negates, ñi is "his / her", -iñ is "we (many)", -ingün is "they (many)".'],
  quest:['chem = qué, iney = quién, chew = dónde, chumül = cuándo.','chem = what, iney = who, chew = where, chumül = when.'],
  du:['Para dos: -yu (nosotros dos), -imu (ustedes dos), -ingu (ellos dos). Después de consonante va una -i-: küdaw-i-yu.','For two: -yu (we two), -imu (you two), -ingu (they two). After a consonant add an -i-: küdaw-i-yu.'],
  fe:['-fe = la persona que lo hace: challwafe «pescador», küdawfe «trabajador».','-fe = the person who does it: challwafe "fisher", küdawfe "worker".'],
  fu:['-fu- = así era antes: kümelefun «estaba bien», kimfuimi «tú sabías».','-fu- = it used to be so: kümelefun "I was well", kimfuimi "you knew".'],
  kead:['Con varios, el adjetivo lleva -ke: pichike ruka «casas chicas», fütrake kawellu «caballos grandes».','With several, the adjective takes -ke: pichike ruka "little houses", fütrake kawellu "big horses".'],
  num2:['pataka = 100, warangka = 1000; primero va cuántos: küla warangka = 3000, epu pataka = 200.','pataka = 100, warangka = 1000; how many comes first: küla warangka = 3000, epu pataka = 200.'],
  plur:['Para tres o más: -ingün (ellos), -imün (ustedes), -iñ (nosotros). Para dos: -ingu (ellos dos).','For three or more: -ingün (they), -imün (you), -iñ (we). For two: -ingu (they two).']};
function ruleLine(id){const r=STONE_RULE[id];return r?N(r[0],r[1]):null}
stoneTalk=function(id){
  const st=STONES[id],sf=M.pz?'pz:'+CUR+':st':'pz:'+CUR;
  if(S.flags[sf])return say([L('Kura','Kümey! Amunge.','¡Bien! Pasa.','Good! Go on through.')]);
  const qs=S.hm&&st.hq?st.qs.concat([st.hq]):st.qs;let miss=0;
  const intro=st.intro.slice();
  if(id==='kin'&&!S.flags.kinTree&&!S.flags.trw_p_lof)intro.push(L('Kura','Laku, kuku. Cheche, chuchu.','Antes de preguntar, te enseño: del lado de tu papá, el abuelo es laku y la abuela, kuku. Del lado de tu mamá, el abuelo es cheche y la abuela, chuchu.','Before I ask, let me teach you: on your father\'s side, grandfather is laku and grandmother kuku. On your mother\'s side, grandfather is cheche and grandmother chuchu.'));
  if(id==='kin'&&!S.flags.kinTree)intro.push(N('Cerca de aquí, un viejo lawal conoce a todas las familias. Si no recuerdas, ve a hablar con él.','Near here an old lawal knows every family. If you do not remember, go and talk to it.'));
  say(intro,()=>ask(0));
  function ask(i){
    if(i>=qs.length){S.flags[sf]=1;pzOpen();sfx('lvl');S.xp+=4;
      const end=[praise(),L('Kura','Tuteley! Amunge.','¡Muy bien! Pasa.','Well done! Go on through.'),N('La puerta de piedra se abre. +4 kimün.','The stone door opens. +4 kimün.')];
      if(S.hm&&!miss&&S.hp<maxHP()){S.hp=Math.min(maxHP(),S.hp+4);end.push(L('Kura','Kiñe piwke elueyu.','Ni un error: la piedra te devuelve un piwke.','Not a single mistake: the stone gives you back one piwke.'))}
      persist();return say(end,()=>{if(S.xp>=xpNeed())levelUpCheck()})}
    const q=qs[i];
    choose(q.q,shuf(q.o).map(o=>({m:o,v:o})).concat(S.hm?[]:[{m:'Chillka',g:enL()?'Check the book':'Consultar el libro',v:'_book'}]),v=>{
      if(v==='_book')return openBook(()=>ask(i));
      if(trk('kura (piedras)',v,q)){sfx('ok');return ask(i+1)}
      sfx('bad');miss++;const hd=S.hm?heroHurt():0;
      const ls=[L('Kura','Fey no...','Eso no...','Not that...'),N((hd?'La piedra te golpea (−'+hd+'). ':'')+'Era: '+q.a+'.',(hd?'The stone strikes you (−'+hd+'). ':'')+'It was: '+q.a+'.')];
      const rl=ruleLine(id);if(rl)ls.push(rl);
      ls.push(N('Otra vez la misma pregunta.','The same question again.'));
      say(ls,()=>ask(i))},false,false)}
};
/* the wall of words: shuffle, and show the rule of the stone each question came from */
ngwQuestions=function(){const out=[];for(const k of NGW_SETS){const st=STONES[k];if(!st||!st.qs||!st.qs.length)continue;
    const pool=S.hm&&st.hq?st.qs.concat([st.hq]):st.qs;out.push(Object.assign({st:k},pool[rnd(pool.length)]))}
  return shuf(out)};
(function(){const _ch=choose;let inWall=false;
  const _nw=ngWall;ngWall=function(){inWall=true;try{return _nw.apply(this,arguments)}finally{inWall=false}};
  /* the wall builds its options inline; shuffle them when the prompt is the current wall question */
  choose=function(prompt,opts,cb,cancel,one,onSel){
    const q=typeof ngwCur==='function'?ngwCur():null;
    if(q&&prompt===q.q&&opts.length&&!opts.__sh){const bk=opts.filter(o=>o.v==='_book'),rest=shuf(opts.filter(o=>o.v!=='_book'));opts=rest.concat(bk);opts.__sh=1}
    return _ch.call(this,prompt,opts,cb,cancel,one,onSel)};
  /* after a wrong answer on the wall, add the rule line */
  const _say=say;say=function(lines,cb){
    if(Array.isArray(lines)&&lines.length&&typeof ngwCur==='function'&&ngwCur()&&CUR==='g_ngoyman'&&!S.flags.ngwall&&lines[0]&&lines[0].m==='Feyngelay...'&&!lines.__r){
      const q=ngwCur(),rl=ruleLine(q.st);lines=lines.slice();lines.__r=1;lines.splice(1,0,N('Era: '+q.a+'.','It was: '+q.a+'.'));if(rl)lines.splice(2,0,rl)}
    return _say.call(this,lines,cb)};
})();

/* ---------- 2. words met once or twice, and the kütral review ---------- */
const FIREW=[
  ['küyen','luna','moon'],['mawün','lluvia','rain'],['witral','telar','loom'],['makuñ','poncho','poncho'],['mamüll','leña, madera','firewood, wood'],
  ['ilo','carne','meat'],['poñü','papa','potato'],['lawen','remedio (plantas que sanan)','medicine (healing plants)'],['diweñ','digüeñe (hongo)','diweñ (a mushroom)'],
  ['trapelakucha','joya de plata del pecho','silver breast ornament'],['kawellu','caballo','horse'],['chadi','sal','salt'],['pire','nieve','snow'],['aliwen','árbol','tree'],
  ['tromü','nube','cloud'],['wangülen','estrella','star'],['menoko','humedal, vertiente','wetland, spring'],['foye','canelo (árbol)','canelo (a tree)'],['wampo','canoa','canoe'],
  ['kürüf','viento','wind'],['lelfün','pampa, llano','plain, grassland'],['kultrung','tambor ceremonial','ceremonial drum'],['kuwü','mano','hand'],['kachilla','trigo','wheat'],
  ['rayen','flor','flower'],['lewfü','río','river'],['trarilonko','cinta tejida para la cabeza','woven headband'],['ngülliw','piñones','pewen nuts'],
  ['Tunten tripantu nieimi?','¿Cuántos años tienes?','How old are you?'],['Wüle ka ngürekayan.','Mañana seguiré tejiendo.','Tomorrow I will keep weaving.'],
  ['Mamüll yemekefiñ ruka mew.','Llevo leña a la casa.','I am carrying firewood home.'],['Mawünay.','Va a llover.','It is going to rain.']];
const FIREW_RX=FIREW.map(w=>[w,new RegExp('(^|[^\\p{L}])'+w[0].toLowerCase().replace(/[.?¿!¡]/g,'').replace(/[-/\\^$*+()[\]{}|]/g,'\\$&')+'([^\\p{L}]|$)','u')]);
function fwScan(lines){if(!S||!Array.isArray(lines))return;S.fw=S.fw||{};
  for(const l of lines){if(!l||!l.m)continue;const t=String(l.m).toLowerCase().replace(/[.?¿!¡]/g,'');
    for(const [w,rx] of FIREW_RX)if(rx.test(t))S.fw[w[0]]=(S.fw[w[0]]||0)+1}}
(function(){const _say=say;say=function(lines,cb){try{fwScan(lines)}catch(e){}return _say.apply(this,arguments)}})();
function fwDue(){const fw=(S&&S.fw)||{};return FIREW.filter(w=>fw[w[0]]>0&&fw[w[0]]<=2&&!((S.fwOk||{})[w[0]]>=2))}
function reviewItems(){const out=[];
  for(const m of missList()){if(out.length>=3)break;if(m.q&&m.q.m&&m.q.m[0]==='⧉')continue;if(m.o&&m.o.length>1)out.push({kind:'miss',q:m.q,o:m.o,a:m.a,t:m.t})}
  for(const w of shuf(fwDue())){if(out.length>=5)break;const others=shuf(FIREW.filter(x=>x!==w&&x[0].indexOf(' ')<0===(w[0].indexOf(' ')<0))).slice(0,2);
    const en=enL(),gi=en?2:1;
    if(Math.random()<.5||w[0].indexOf(' ')>=0)out.push({kind:'fw',w,q:{m:w[0],es:'¿Qué significa?',en:'What does it mean?'},o:[w[gi]].concat(others.map(x=>x[gi])),a:w[gi]});
    else out.push({kind:'fw',w,q:{es:'¿Cómo se dice «'+w[1]+'»?',en:'How do you say "'+w[2]+'"?'},o:[w[0]].concat(others.map(x=>x[0])),a:w[0]})}
  return out}
function kutralReview(done){
  const its=reviewItems();if(!its.length)return done&&done();let ok=0;
  /* Dec 17 (Brandon: the review stays an option, now with a reward): each right answer is +2 kimün and a bonus heart
     above the maximum (up to 3, used up first in a fight) */
  const ask=i=>{if(i>=its.length){const bh=Math.min(3,ok);S.xp+=ok*2;if(bh)S.xhp=Math.min(3*HPQ,(S.xhp||0)+bh*HPQ);persist();if(bh)sfx('lvl');
      return say([N('El fuego chisporrotea. '+ok+' de '+its.length+' bien. +'+ok*2+' kimün'+(bh?' · +'+bh+' piwke extra (se gastan primero en las peleas).':'.'),'The fire crackles. '+ok+' of '+its.length+' right. +'+ok*2+' kimün'+(bh?' · +'+bh+' bonus hearts (used up first in fights).':'.'))],()=>{if(S.xp>=xpNeed())levelUpCheck();done&&done()})}
    const it=its[i];
    choose(it.q,shuf(it.o).map(o=>({m:o,v:o})),v=>{
      const good=v===it.a;
      if(it.kind==='miss')track(it.t||'repaso',good,it.q,it.o,it.a);else{track('palabras del camino',good);if(good){S.fwOk=S.fwOk||{};S.fwOk[it.w[0]]=(S.fwOk[it.w[0]]||0)+1}}
      if(good){ok++;sfx('ok');return ask(i+1)}
      sfx('bad');say([N('Era: '+it.a+'.','It was: '+it.a+'.')],()=>ask(i+1))},false,false)};
  ask(0)}
function ktDue(){if(!S||!S.flags||S.flags.ktOff)return null;const done=s=>(S.ktests||[]).some(t=>t.stage===s);
  if(S.flags.won&&!done('final'))return 'final';if(S.flags.ngen&&!done('lafkenche'))return 'lafkenche';if(S.flags.intro&&!done('inicio'))return 'inicio';return null}
fireSave=function(){
  S.hp=maxHP();S.sp=SPMAX;S.save={map:CUR,x:P.x,y:P.y};persist();sfx('heal');
  const ls=[L('','Kütral mew ürkütuimi.','Descansaste junto al kütral. Tus piwke y tu newen especial se recuperaron por completo, y tu camino quedó guardado.','You rested by the fire. Your hearts and your special newen are fully restored, and your journey is saved.')];
  S.fireN=(S.fireN||0)+1;const n=S.fireN,due=n>=(S.ktAt||0)?ktDue():null;   /* review and test offers come every 6th rest, not every rest (Brandon) */
  say(ls,()=>{
    if(due)return choose({es:'Junto al fuego: ¿haces la prueba de kimün? Son 38 preguntas, unos 10 minutos. Sirve para ver cuánto aprendes.',en:'By the fire: do you take the kimün test? It is 38 questions, about 10 minutes. It shows how much you are learning.'},
      [{m:'May',g:enL()?'Yes, the full test (38)':'Sí, la completa (38)',v:'y'},{m:enL()?'Short':'Corta',g:enL()?'10 questions, about 3 minutes':'10 preguntas, unos 3 minutos',v:'s'},{m:'Wüla',g:enL()?'Later':'Después',v:'n'},{m:enL()?'Never ask':'No volver a preguntar',v:'off'}],v=>{
        if(v==='y')return kimunTest(due);if(v==='s')return kimunTest(due,null,true);if(v==='off')S.flags.ktOff=1;else S.ktAt=n+6;persist()},true);
    if(n>=(S.revAt||6)&&reviewItems().length){S.revAt=n+6;persist();
      return choose({es:'El fuego crepita. ¿Repasas un poco antes de seguir?',en:'The fire crackles. Review a little before you go on?'},
        [{m:'May',g:enL()?'Yes: quick questions, for bonus hearts and kimün':'Sí: preguntas rápidas, por piwke extra y kimün',v:'y'},{m:'Wüla',g:enL()?'Later':'Después',v:'n'}],v=>{if(v==='y')kutralReview()},true)}})
};

/* ---------- 3. Kimün test (test 2 of the study) ---------- */
const KT_ITEMS=[
  ['A1','mc',{m:'lawen'},[['remedio (plantas que sanan)','medicine (healing plants)']]],['A2','mc',{m:'menoko'},[['humedal, vertiente','wetland, spring']]],
  ['A3','mc',{m:'foye'},[['canelo (árbol)','canelo (a tree)']]],['A4','mc',{m:'diweñ'},[['digüeñe (hongo)','diweñ (a mushroom)']]],['A5','mc',{m:'chadi'},[['sal','salt']]],
  ['A6','mc',{m:'makuñ'},[['poncho','poncho']]],['A7','mc',{m:'witral'},[['telar','loom']]],['A8','mc',{m:'kawellu'},[['caballo','horse']]],['A9','mc',{m:'pire'},[['nieve','snow']]],['A10','mc',{m:'mawün'},[['lluvia','rain']]],
  ['B1','tx',{es:'Estoy tejiendo un poncho.',en:'I am weaving a poncho.'},['makuñ petu ngürekan','kiñe makuñ petu ngürekan','petu ngürekan kiñe makuñ','petu ngürekan makuñ','makuñ ngürekan','kiñe makuñ ngürekan']],
  ['B2','tx',{es:'¿De dónde eres?',en:'Where are you from?'},['chew tuwimi','chew tuwimi am']],
  ['B3','tx',{es:'Vengo de la ciudad de Santiago.',en:'I come from the city of Santiago.'},['santiago waria mew tuwün','iñche santiago waria mew tuwün']],
  ['B4','tx',{es:'No voy a ir.',en:'I will not go.'},['amulayan','iñche amulayan']],['B5','tx',{es:'¡No vayas! (a una persona)',en:"Don't go! (to one person)"},['amukilnge']],
  ['B6','tx',{es:'Dame pan.',en:'Give me bread.'},['elumuen kofke','kofke elumuen']],['B7','tx',{es:'¡Vengan! (a dos personas)',en:'Come! (to two people)'},['küpamu']],
  ['B8','tx',{es:'Tengo veinte años.',en:'I am twenty years old.'},['epu mari tripantu nien','iñche epu mari tripantu nien']],
  ['C1','tx',{m:'Pu wentru ___ (amu-)',es:'Los hombres fueron.',en:'The men went.'},['amuingün']],['C2','tx',{m:'Epu domo ___ (küpa-)',es:'Dos mujeres vinieron.',en:'Two women came.'},['küpaingu']],
  ['C3','tx',{m:'Iñchiw ___ (küdaw-)',es:'Nosotros dos trabajamos (ayer).',en:'We two worked.'},['küdawiyu']],['C4','tx',{m:'Iñchiñ ___ (amu-)',es:'Nosotros (tres o más) fuimos.',en:'We (three or more) went.'},['amuiñ']],
  ['C5','tx',{m:'___ (umawtu-)',es:'Ella está durmiendo.',en:'She is sleeping.'},['umawtuley']],['C6','tx',{m:'___ (mapudungu-)',es:'Antes hablaba mapudungun.',en:'I used to speak Mapudungun.'},['mapudungukefun']],
  ['D1','mc',{m:'amuy → amurkey',es:'¿Qué agrega -rke-?',en:'What does -rke- add?'},[['dicen que / resulta que','they say / it turns out'],['futuro','future'],['negación','negation'],['costumbre','habit']]],
  ['D2','mc',{m:'-me-',es:'¿Qué agrega -me- a un verbo?',en:'What does -me- add to a verb?'},[['ir allá a hacer algo','go over there to do something'],['venir acá a hacer algo','come here to do something'],['negación','negation'],['dos personas','two people']]],
  ['D3','mc',{m:'-pa-',es:'¿Qué agrega -pa- a un verbo?',en:'What does -pa- add to a verb?'},[['venir acá a hacer algo','come here to do something'],['ir allá a hacer algo','go over there to do something'],['pasado','past'],['muchos','many']]],
  ['D4','tx',{es:'¿Cómo se dice «tu trarilonko»?',en:'How do you say "your trarilonko"?'},['tami trarilonko']],
  ['D5','mc',{m:'ngürekafe',es:'¿Qué es?',en:'What is it?'},[['tejedor o tejedora','weaver'],['telar','loom'],['tejer','to weave'],['lana','wool']]],
  ['D6','mc',{m:'amukilnge',es:'¿Qué hace -kil-?',en:'What does -kil- do?'},[['prohíbe: ¡no...!','forbids: don\'t...!'],['futuro','future'],['dos personas','two people'],['pasado','past']]],
  ['E1','num',{m:'pataka',es:'¿Qué número es? (escribe la cifra)',en:'Which number is it? (write the digits)'},['100']],
  ['E2','num',{m:'warangka',es:'¿Qué número es? (escribe la cifra)',en:'Which number is it? (write the digits)'},['1000']],
  ['E3','num',{m:'epu pataka kechu mari',es:'¿Qué número es? (escribe la cifra)',en:'Which number is it? (write the digits)'},['250']],
  ['F1','mc',{m:'Amutulayan. Mülekayan faw.',es:'¿Qué significa?',en:'What does it mean?'},[['No me voy a ir. Me quedo aquí.','I will not leave. I will stay here.'],['Me voy a ir. No me quedo aquí.','I will leave. I will not stay here.'],['No nos vamos. Nos quedamos.','We are not leaving. We are staying.'],['Ya me fui. Me quedé allá.','I already left. I stayed there.']]],
  ['F2','mc',{m:'Kisu ta ngünewkelaiñ tüfachi mapu mew.',es:'¿Qué significa?',en:'What does it mean?'},[['No nos gobernamos solos en esta tierra.','We do not govern ourselves alone on this earth.'],['No nos gobernamos en esta tierra.','We do not govern ourselves on this earth.'],['Nos gobernamos solos en esta tierra.','We govern ourselves alone on this earth.'],['Esta tierra no es nuestra.','This land is not ours.']]],
  ['F3','mc',{m:'Kiñe chillka elueyu.',es:'¿Qué significa?',en:'What does it mean?'},[['Te doy un libro.','I give you a book.'],['Me das un libro.','You give me a book.'],['Te doy pan.','I give you bread.'],['Leo un libro.','I read a book.']]],
  ['F4','mc',{m:'Mawünay.',es:'¿Qué significa?',en:'What does it mean?'},[['Va a llover.','It is going to rain.'],['Está lloviendo.','It is raining.'],['Llovió.','It rained.'],['Hace frío.','It is cold.']]],
  ['F5','mc',{m:'Mamüll yemekefiñ ruka mew.',es:'¿Qué significa?',en:'What does it mean?'},[['Llevo leña a la casa.','I am carrying firewood home.'],['Hay leña en la casa.','There is firewood in the house.'],['Corto leña en el monte.','I cut wood in the forest.'],['Llevo agua a la casa.','I am carrying water home.']]]];
const KT_A=KT_ITEMS.filter(x=>x[0][0]==='A');
function ktNorm(s){return String(s||'').normalize('NFC').toLowerCase().replace(/[¡!¿?.,;:«»"“”()]/g,' ').replace(/\s+/g,' ').trim()}
function ktLoose(s){return s.replace(/ü/g,'u').replace(/[áàä]/g,'a').replace(/[éèë]/g,'e').replace(/[íìï]/g,'i').replace(/[óòö]/g,'o').replace(/[úù]/g,'u')}
function ktGrade(it,ans){const t=ktNorm(ans);if(!t)return 0;
  if(it[1]==='num')return t.replace(/[ .]/g,'')===it[3][0]?1:0;
  const acc=it[3].map(ktNorm);if(acc.includes(t))return 1;if(acc.map(ktLoose).includes(ktLoose(t)))return .5;return 0}
function askText(prompt,cb){let ov=document.getElementById('ktin');
  if(!ov){ov=document.createElement('div');ov.id='ktin';ov.className='box';
    ov.innerHTML='<div class="p"></div><div class="row"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="opt ok">OK</button></div><div class="kb"></div>';
    dlg.parentNode.appendChild(ov)}
  const p=ov.querySelector('.p'),inp=ov.querySelector('input'),okb=ov.querySelector('.ok'),kb=ov.querySelector('.kb');
  p.innerHTML='';if(prompt.m){const d=document.createElement('div');d.className='m';d.textContent=GR(prompt.m);p.appendChild(d)}
  const g=G(prompt);if(g){const d=document.createElement('div');d.className='g';d.textContent=g;p.appendChild(d)}
  kb.innerHTML='';for(const ch of ['ü','ñ'])if(!prompt.num){const b=document.createElement('button');b.className='opt';b.textContent=ch;b.onclick=e=>{e.preventDefault();const s=inp.selectionStart||inp.value.length;inp.value=inp.value.slice(0,s)+ch+inp.value.slice(s);inp.focus();inp.setSelectionRange(s+1,s+1)};kb.appendChild(b)}
  inp.value='';inp.inputMode=prompt.num?'numeric':'text';ov.style.display='block';setTimeout(()=>inp.focus(),30);
  const done=()=>{inp.blur();ov.style.display='none';active=null;inp.onkeydown=null;sfx('ok');cb(inp.value)};
  okb.onclick=e=>{e.preventDefault();done()};
  inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();done()}};
  active={kind:'text',a(){done()},b(){},mv(){}}}
function ktRight(it,en){if(it[1]==='mc')return it[3][0][en?1:0];return it[3][0]}
function ktShortSet(){const by={};for(const it of KT_ITEMS)(by[it[0][0]]=by[it[0][0]]||[]).push(it);
  const n={A:3,B:2,C:2,D:1,E:1,F:1};return Object.keys(n).flatMap(k=>shuf(by[k]||[]).slice(0,n[k]))}
function kimunTestPick(stage,back){const en=enL();
  choose({m:'Kimün test',es:'¿Cuál prueba?',en:'Which test?'},[{m:en?'Short (10)':'Corta (10)',g:en?'About 3 minutes':'Unos 3 minutos',v:'s'},{m:en?'Full (38)':'Completa (38)',g:en?'About 10 minutes; best for comparing over time':'Unos 10 minutos; la mejor para comparar con el tiempo',v:'f'},{m:en?'Back':'Volver',v:'x'}],
    v=>{if(v==='s')kimunTest(stage,back,true);else if(v==='f')kimunTest(stage,back);else back&&back()},true)}
function kimunTest(stage,back,short){
  stage=stage||ktDue()||'libre';const en=enL(),ans={},ITEMS=short?ktShortSet():KT_ITEMS,MAX=ITEMS.length;let i=0;
  say([N('Prueba de kimün: '+MAX+' preguntas'+(short?' (versión corta, al azar)':', las mismas en cada etapa')+'. Responde sin el chillka; si no sabes, escribe lo que se te ocurra o deja en blanco.','Kimün test: '+MAX+' questions'+(short?' (short version, random)':', the same at every stage')+'. Answer without the chillka; if you do not know, write whatever comes to mind or leave it blank.')],()=>next());
  function next(){
    if(i>=ITEMS.length)return finish();const it=ITEMS[i],head=(i+1)+'/'+MAX+' · ';
    if(it[1]==='mc'){
      let opts;if(it[0][0]==='A'){const right=it[3][0],others=shuf(KT_A.filter(x=>x!==it)).slice(0,3).map(x=>x[3][0]);opts=shuf([right].concat(others))}else opts=shuf(it[3]);
      const pr=Object.assign({},it[2]);if(it[0][0]==='A'){pr.es='¿Qué significa?';pr.en='What does it mean?'}pr.es=head+(pr.es||'');pr.en=head+(pr.en||'');
      choose(pr,opts.map(o=>({m:o[en?1:0],v:o})).concat([{m:en?"I don't know":'No sé',v:null}]),v=>{const sc=v&&v===it[3][0]?1:0;ans[it[0]]=[v?v[en?1:0]:'',sc];i++;next()},false,false)}
    else{const pr=Object.assign({},it[2]);if(!pr.m){pr.m=en?pr.en:pr.es;pr.es=head+'Escríbelo en mapudungun.';pr.en=head+'Write it in Mapudungun.'}else{pr.es=head+(pr.es||'');pr.en=head+(pr.en||'')}
      if(it[1]==='num')pr.num=1;
      askText(pr,v=>{ans[it[0]]=[v,ktGrade(it,v)];i++;next()})}}
  function finish(){const score=Object.values(ans).reduce((a,b)=>a+b[1],0),parts={};
    for(const [k,[,s]] of Object.entries(ans)){const p=k[0];parts[p]=(parts[p]||0)+s}
    S.ktests=S.ktests||[];S.ktests.push({stage,date:new Date().toISOString().slice(0,10),score,max:MAX,short:short?1:0,parts,ans});S.xp+=5;persist();
    const prev=S.ktests.slice(0,-1).reverse().find(t=>(t.max||38)===MAX);
    const miss=ITEMS.filter(it=>!(ans[it[0]]&&ans[it[0]][1]===1));
    const end=()=>{if(S.xp>=xpNeed())levelUpCheck();back&&back()};
    say([N('Prueba terminada: '+fmtK(score)+' de '+MAX+'.'+(prev?' La vez anterior ('+prev.stage+'): '+fmtK(prev.score)+'.':'')+' Queda en tu informe de kimün. +5 kimün.',
      'Test finished: '+fmtK(score)+' out of '+MAX+'.'+(prev?' Last time ('+prev.stage+'): '+fmtK(prev.score)+'.':'')+' It is saved in your kimün report. +5 kimün.')],()=>{
      if(!miss.length)return end();
      choose({es:'Fallaste o dejaste a medias '+miss.length+'. ¿Las vemos con la respuesta?',en:'You missed or half-got '+miss.length+'. See them with the answer?'},[{m:'May',g:en?'Yes, show me':'Sí, muéstramelas',v:'y'},{m:'Wüla',g:en?'Later (they are in the report)':'Después (están en el informe)',v:'n'}],v=>{
        if(v!=='y')return end();
        say(miss.map(it=>{const q=it[2],a=ans[it[0]]||['',0],qx=en?(q.en||''):(q.es||''),qt=(q.m||'')+(q.m&&qx?' · ':'')+qx;
          return N(qt+' → '+ktRight(it,false)+(a[0]?'  (tú: '+a[0]+')':''),qt+' → '+ktRight(it,true)+(a[0]?'  (you: '+a[0]+')':''))}),end)},true)})}}
function fmtK(x){return (Math.round(x*2)/2).toString()}
function ktReport(){const en=enL(),T=S.ktests||[];if(!T.length)return '';
  const P={A:[en?'words':'palabras',10],B:[en?'sentences':'oraciones',8],C:[en?'endings':'terminaciones',6],D:[en?'grammar':'gramática',6],E:[en?'numbers':'números',3],F:[en?'meaning':'sentido',5]};
  const L1=[(en?'KIMÜN TEST (full 38 or short 10; typed answers: a missing ü or accent = half)':'PRUEBA DE KIMÜN (completa 38 o corta 10; escritas: sin ü o tilde = media)')];
  for(const t of T){if(!t||!t.parts)continue;const mx=t.max||38;L1.push('  '+t.date+'  '+String(t.stage).padEnd(10)+fmtK(t.score||0).padStart(4)+' / '+mx+(mx===38?'   '+Object.keys(P).map(p=>P[p][0]+' '+fmtK(t.parts[p]||0)+'/'+P[p][1]).join(' · '):(en?'   (short)':'   (corta)')))}
  const last=T[T.length-1];
  if(last&&last.ans){const ms=Object.entries(last.ans).filter(([,v])=>v[1]!==1).map(([k,v])=>{const it=KT_ITEMS.find(x=>x[0]===k);return it?k+' '+(it[2].m||it[2][en?'en':'es'])+' → '+ktRight(it,en)+(v[0]?' ('+(en?'answered':'respondió')+': '+v[0]+')':''):''}).filter(Boolean);
    if(ms.length){L1.push('  '+(en?'Missed in the last test, with the answer':'Falladas en la última prueba, con la respuesta')+':');for(const m of ms)L1.push('    '+m)}}
  if(last&&last.ans)L1.push('  '+(en?'Last answers':'Últimas respuestas')+': '+Object.entries(last.ans).map(([k,[a,s]])=>k+'='+(a||'—')+(s===1?'✓':s?'½':'✗')).join('  '));
  return L1.join('\n')}
reportText=(function(_rt){return function(){const k=ktReport();return _rt.apply(this,arguments)+(k?'\n\n'+k:'')}})(reportText);
openKim=function(){const en=enL(),n=missList().length,b=Object.keys(S.beaten||{}).length,kt=(S.ktests||[]).length;
  choose({m:'Adümkan',es:'Aprendizaje',en:'Learning'},[
    {m:'Wiñochillkatun',g:(en?'Practice: 10 questions':'Repaso: 10 preguntas')+(n?(en?', '+n+' you have missed':', '+n+' que te han costado'):''),v:'p'},
    {m:'Kuyfi lawal ñi pu che',g:en?'The family tree you learned from the old alerce':'El árbol de la familia que te enseñó el viejo lawal',v:'k',dis:!S.flags.kinTree},
    {m:'Kimün test'+(kt?' · '+kt:''),g:en?'Short (10) or full (38): see how much you are learning':'Corta (10) o completa (38): mira cuánto estás aprendiendo',v:'t'},
    {m:'Wekufü chillka · '+b,g:en?'The wekufü you have beaten':'Los wekufü que has vencido',v:'b'},
    {m:en?'Learning report':'Informe de kimün',g:en?'For you or your teacher: copy or print':'Para ti o tu profe: copiar o imprimir',v:'r'},
    {m:en?'Back':'Volver',v:'x'}],v=>{
    if(v==='p')practice();else if(v==='k')kinTreeShow(null,()=>openKim());else if(v==='t')kimunTestPick(null,openKim);else if(v==='b')openBestiary(openKim);else if(v==='r')openReport(openKim);else openPause()},true)};

/* ---------- 4. Kuyfi lawal: the family on the branches of an old alerce ---------- */
const KIN_NODES={   // x,y in a 320×230 drawing; side: f father, m mother
  laku:[62,38,'f','el papá de tu papá','your father\'s father'],kuku:[118,30,'f','la mamá de tu papá','your father\'s mother'],
  cheche:[202,30,'m','el papá de tu mamá (también chedki)','your mother\'s father (also chedki)'],chuchu:[258,38,'m','la mamá de tu mamá','your mother\'s mother'],
  malle:[34,92,'f','el hermano de tu papá','your father\'s brother'],palu:[78,110,'f','la hermana de tu papá','your father\'s sister'],
  chaw:[116,86,'f','tu papá','your father'],ñuke:[204,86,'m','tu mamá','your mother'],
  weku:[286,92,'m','el hermano de tu mamá','your mother\'s brother'],ñukentu:[242,110,'m','la hermana de tu mamá','your mother\'s sister'],
  peñi:[110,150,'s','tu hermano (lo dice un hombre)','your brother (a man says it)'],lamngen:[210,150,'s','tu hermana (la dicen hombres y mujeres; una mujer también dice deya)','your sister (men and women say it; a woman also says deya)'],
  müna:[30,146,'f','tu primo o prima (hijo de tus tíos)','your cousin (your aunts\' and uncles\' child)'],müna2:[290,146,'m','tu primo o prima (hijo de tus tíos)','your cousin (your aunts\' and uncles\' child)'],
  fotüm:[128,212,'c','hijo (lo dice el papá)','son (the father says it)'],ñawe:[192,212,'c','hija (lo dice el papá)','daughter (the father says it)'],
  'wentru püñeñ':[116,212,'c','hijo (lo dice la mamá)','son (the mother says it)'],'domo püñeñ':[204,212,'c','hija (lo dice la mamá)','daughter (the mother says it)']};
const kinLab=k=>k==='müna2'?'müna':k==='peñi'&&S.fem?'wentru lamngen':k;
const kinGl=(k,en)=>k==='peñi'&&S.fem?(en?'your brother (a woman says it)':'tu hermano (lo dice una mujer)'):KIN_NODES[k][en?4:3];
function kinShown(k){const f=!!S.fem;if(k==='fotüm'||k==='ñawe')return !f;if(k==='wentru püñeñ'||k==='domo püñeñ')return f;return true}
function kinSvg(hi){const en=enL(),me=S.name||'';const n=k=>KIN_NODES[k];
  const br=(a,b,w)=>{const A=typeof a==='string'?n(a):a,Bn=typeof b==='string'?n(b):b;return '<path d="M'+A[0]+' '+A[1]+' Q'+((A[0]+Bn[0])/2)+' '+(Math.min(A[1],Bn[1])-8)+' '+Bn[0]+' '+Bn[1]+'" stroke="#6b3a1f" stroke-width="'+w+'" fill="none" stroke-linecap="round"/>'};
  const trunk=[160,168];let s='<svg viewBox="0 0 320 236" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">';
  s+='<ellipse cx="160" cy="70" rx="150" ry="62" fill="#1f4a2a" opacity=".55"/><ellipse cx="160" cy="58" rx="120" ry="46" fill="#2c6236" opacity=".5"/>';
  s+='<path d="M148 230 L152 150 Q160 120 168 150 L172 230 Z" fill="#7a3a22"/><path d="M160 232 L160 150" stroke="#5a2414" stroke-width="3"/>';
  for(const k of ['chaw','peñi'])s+=br(trunk,k,k==='chaw'?7:4);for(const k of ['ñuke','lamngen'])s+=br(trunk,k,k==='ñuke'?7:4);
  for(const k of ['laku','kuku','malle','palu'])s+=br('chaw',k,4);for(const k of ['cheche','chuchu','weku','ñukentu'])s+=br('ñuke',k,4);s+=br('malle','müna',3)+br('palu','müna',3)+br('weku','müna2',3)+br('ñukentu','müna2',3);
  for(const k of (S.fem?['wentru püñeñ','domo püñeñ']:['fotüm','ñawe']))s+='<path d="M160 232 Q'+n(k)[0]+' 236 '+n(k)[0]+' '+(n(k)[1]+4)+'" stroke="#8a5a3a" stroke-width="2" fill="none" stroke-dasharray="3 3"/>';
  s+='<rect x="128" y="160" width="64" height="16" rx="4" fill="#ffe48a" stroke="#000"/><text x="160" y="172" text-anchor="middle" font-size="10" font-weight="bold" fill="#3a2000">'+esc(me||'iñche')+'</text>';
  for(const k in KIN_NODES){if(!kinShown(k))continue;const [x,y,side]=n(k),on=hi&&(hi===k||(Array.isArray(hi)&&hi.includes(k)));
    const fill=side==='f'?'#cfe8ff':side==='m'?'#ffd6e8':side==='s'?'#e8ffd0':'#fff4c8';
    const lab=GR(kinLab(k)),w=Math.max(30,lab.length*6.2+10)+(on?6:0),h=on?22:18;s+='<g'+(on?' class="kon"':'')+'><rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" rx="'+h/2+'" fill="'+(on?'#fff6a0':fill)+'" stroke="'+(on?'#ffb000':'#1a2a10')+'" stroke-width="'+(on?3:1.5)+'"/>'+
      '<text x="'+x+'" y="'+(y+3.5)+'" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#1a1a1a">'+esc(lab)+'</text></g>'}
  s+='<text x="8" y="14" font-size="9" fill="#cfe8ff">'+(en?'father\'s side':'lado del papá')+'</text><text x="312" y="14" text-anchor="end" font-size="9" fill="#ffd6e8">'+(en?'mother\'s side':'lado de la mamá')+'</text>';
  if(hi&&!Array.isArray(hi)&&KIN_NODES[hi])s+='<text x="160" y="132" text-anchor="middle" font-size="10" fill="#fff8d0">'+esc(GR(kinLab(hi)))+' = '+esc(kinGl(hi,en))+'</text>';
  return s+'</svg>'}
function kinPanel(hi){let pn=document.getElementById('kinp');if(!pn){pn=document.createElement('div');pn.id='kinp';pn.className='box';dlg.parentNode.appendChild(pn)}
  pn.innerHTML=kinSvg(hi);pn.style.display='block'}
function kinHide(){const pn=document.getElementById('kinp');if(pn)pn.style.display='none'}
function kinLine(k,m,es,en){const l=L('Kuyfi lawal',m,es,en);l.fx=()=>kinPanel(k);return l}
function kinTreeShow(after,back){const male=!S.fem,en=enL();
  const ls=[kinLine(null,'Lelinge! Tami pu che müley tañi changkiñ mew.','¡Mira! Tu gente está en mis ramas.','Look! Your people are on my branches.'),
    kinLine(['chaw','ñuke'],'Tami chaw, tami ñuke.','Abajo, las dos ramas grandes: tu chaw (papá) y tu ñuke (mamá).','Low down, the two big branches: your chaw (father) and your ñuke (mother).'),
    kinLine('laku','Tami chaw ñi chaw: laku.','Arriba, del lado de tu papá, su papá: laku.','Up on your father\'s side, his father: laku.'),
    kinLine('kuku','Tami chaw ñi ñuke: kuku.','Y la mamá de tu papá: kuku.','And your father\'s mother: kuku.'),
    kinLine('cheche','Tami ñuke ñi chaw: cheche.','Del lado de tu mamá, su papá: cheche (también se dice chedki).','On your mother\'s side, her father: cheche (also chedki).'),
    kinLine('chuchu','Tami ñuke ñi ñuke: chuchu.','Y la mamá de tu mamá: chuchu.','And your mother\'s mother: chuchu.'),
    kinLine('malle','Tami chaw ñi peñi: malle.','El hermano de tu papá es tu malle.','Your father\'s brother is your malle.'),
    kinLine('palu','Tami chaw ñi lamngen: palu.','La hermana de tu papá es tu palu.','Your father\'s sister is your palu.'),
    kinLine('weku','Tami ñuke ñi peñi: weku.','El hermano de tu mamá es tu weku.','Your mother\'s brother is your weku.'),
    kinLine('ñukentu','Tami ñuke ñi lamngen: ñukentu.','Y la hermana de tu mamá es tu ñukentu.','And your mother\'s sister is your ñukentu.'),
    kinLine(['malle','palu','weku','ñukentu'],'Malle, palu, weku, ñukentu.','Estas palabras van y vuelven: tu malle también te dice malle a ti, y tu palu, palu. Solo tu weku te dice choküm.','These words go both ways: your malle also calls you malle, and your palu calls you palu. Only your weku calls you choküm.'),
    kinLine(['chaw','malle','palu'],'Tañi chaw, tayu malle, taiñ palu.','Para decir de quién es: tañi (mi, o su según el contexto), tami (tu), ñi (su). Para dos: tayu (de nosotros dos), tamu (de ustedes dos). Para tres o más: taiñ (nuestro), tamün (de ustedes).','To say whose: tañi (my, or his/her by context), tami (your), ñi (his/her). For two: tayu (of us two), tamu (of you two). For three or more: taiñ (our), tamün (your, of you all).'),
    kinLine(['müna','müna2'],'Tami pu müna.','En las ramas de tus tíos, sus hijos: tus müna (primos). Ellos también te dicen müna.','On your aunts\' and uncles\' branches, their children: your müna (cousins). They call you müna too.'),
    kinLine(['peñi','lamngen'],male?'Tami peñi, tami lamngen.':'Tami wentru lamngen, tami lamngen.',
      male?'Cerca del tronco, tus hermanos. Tú eres hombre: a tu hermano le dices peñi, y a tu hermana, lamngen.':'Cerca del tronco, tus hermanos. Tú eres mujer: a tu hermano le dices wentru lamngen, y a tu hermana, lamngen o deya.',
      male?'Near the trunk, your siblings. You are a man: you call your brother peñi, and your sister lamngen.':'Near the trunk, your siblings. You are a woman: you call your brother wentru lamngen, and your sister lamngen or deya.'),
    male?kinLine(['fotüm','ñawe'],'Fotüm, ñawe.','Y las semillas al pie del tronco, los hijos que vendrán: tú, como papá, dirás fotüm a tu hijo y ñawe a tu hija. Una mamá dice püñeñ.','And the seeds at the foot of the trunk, the children to come: as a father, you will call your son fotüm and your daughter ñawe. A mother says püñeñ.')
      :kinLine(['wentru püñeñ','domo püñeñ'],'Tami pu püñeñ.','Y las semillas al pie del tronco, los hijos que vendrán: tú, como mamá, dirás püñeñ: wentru püñeñ a tu hijo, domo püñeñ a tu hija. Un papá dice fotüm y ñawe.','And the seeds at the foot of the trunk, the children to come: as a mother, you will say püñeñ: wentru püñeñ for your son, domo püñeñ for your daughter. A father says fotüm and ñawe.')];
  say(ls,()=>{kinHide();(after||back||(()=>{}))()})}
function kinTree(){const en=enL();
  const hi=[L('Kuyfi lawal','Mari mari, '+nm()+'.','Un lawal enorme, más viejo que todos los lof, abre dos ojos tranquilos en la corteza.','A huge lawal, older than every lof, opens two calm eyes in its bark.'),
    L('Kuyfi lawal','Kimniefimi am tami tuwün? Kimniefimi am tami pu che?','¿Conoces de dónde vienes? ¿Conoces a tu gente?','Do you know where you come from? Do you know your people?')];
  if(S.flags.kinTree)return say([L('Kuyfi lawal','Mari mari, '+nm()+'.','Las ramas se mueven sin viento. ¿Repasamos tu familia, o me preguntas tú?','The branches move without wind. Shall we go over your family, or will you quiz yourself?')],()=>
    choose({m:'Kuyfi lawal',es:'¿Qué haces?',en:'What do you do?'},[{m:en?'Go over it again':'Repasar otra vez',v:'r'},{m:en?'Answer its questions':'Responder sus preguntas',v:'q'},{m:en?'Family by marriage':'Familia política',g:en?'In-laws: llalla, nanüng, ngillañ...':'Suegros y cuñados: llalla, nanüng, ngillañ...',v:'p'},{m:'Pewkayael!',g:en?'Leave':'Irte',v:'x'}],v=>{
      if(v==='r')kinTreeShow();else if(v==='q')kinQuiz();else if(v==='p')kinInlaw()},true));
  say(hi,()=>kinTreeShow(()=>kinQuiz(true)))}
function kinQuiz(first){const en=enL(),male=!S.fem;
  const pool=[['laku','Tami chaw ñi chaw: ___'],['kuku','Tami chaw ñi ñuke: ___'],['cheche','Tami ñuke ñi chaw: ___'],['chuchu','Tami ñuke ñi ñuke: ___'],
    ['malle','Tami chaw ñi peñi: ___'],['palu','Tami chaw ñi lamngen: ___'],['weku','Tami ñuke ñi peñi: ___'],['ñukentu','Tami ñuke ñi lamngen: ___'],['müna','Tami ___']];
  const qs=shuf(pool).slice(0,4).concat([shuf(KIN_POSS)[0]]);let ok=0;
  say([L('Kuyfi lawal','Fewla eymi.','Ahora tú. Te muestro una rama: dime su nombre.','Now you. I point to a branch: tell me its name.')],()=>ask(0));
  function ask(i){
    if(i>=qs.length){kinHide();const gift=first&&!S.flags.kinTree;S.flags.kinTree=1;S.xp+=ok+(gift?4:0);if(gift)S.items.kulon=(S.items.kulon||0)+2;persist();
      return say([L('Kuyfi lawal',ok>=4?'Kümey!':'Ka rupa, wüla.',ok+' de 5. '+(ok>=4?'Tu familia vive en ti.':'Vuelve cuando quieras: mis ramas no se mueven de aquí.')+(gift?' El lawal deja caer dos maki (maqui) de sus ramas.':''),
        ok+' of 5. '+(ok>=4?'Your family lives in you.':'Come back whenever you like: my branches are not going anywhere.')+(gift?' The lawal drops two maki (maqui) from its branches.':''))],()=>{if(S.xp>=xpNeed())levelUpCheck()})}
    if(qs[i].poss)return askPoss(i,qs[i]);
    const [k,m]=qs[i],others=shuf(Object.keys(KIN_NODES).filter(x=>x!==k&&x!=='müna2'&&'fm'.includes(KIN_NODES[x][2]))).slice(0,2);kinPanel([k]);
    const pn=document.getElementById('kinp');if(pn)pn.innerHTML=kinSvg([k]).replace('>'+esc(GR(k))+'<','>?<');
    choose({m,es:KIN_NODES[k][3].replace(/^./,c=>c.toUpperCase())+'.',en:KIN_NODES[k][4].replace(/^./,c=>c.toUpperCase())+'.'},shuf([k].concat(others)).map(o=>({m:o,v:o})),v=>{
      const good=v===k;track('familia (lawal)',good);if(good){ok++;sfx('ok');kinPanel(k);return say([L('Kuyfi lawal','Feley.','Así es.','That is right.')],()=>ask(i+1))}
      sfx('bad');kinPanel(k);say([L('Kuyfi lawal','Feyngelay.','No. Mira: '+k+', '+KIN_NODES[k][3]+'.','No. Look: '+k+', '+KIN_NODES[k][4]+'.')],()=>ask(i+1))},false,false)}
  function askPoss(i,q){const node=KIN_NODES[q.k]?q.k:null;kinPanel(node);
    const opts=shuf([q.p].concat(shuf(['tañi','tami','tayu','taiñ','tamu','tamün'].filter(x=>x!==q.p)).slice(0,2)));
    choose({m:'___ '+q.k.replace('müna2','müna'),es:q.es,en:q.en},opts.map(o=>({m:o,v:o})),v=>{const good=v===q.p;track('familia (lawal)',good);track('posesivos: tañi, tayu, taiñ...',good);
      const full=q.p.replace(/^./,c=>c.toUpperCase())+' '+q.k+'.';
      if(good){ok++;sfx('ok');return say([L('Kuyfi lawal','Feley. '+full,q.es,q.en)],()=>ask(i+1))}
      sfx('bad');say([L('Kuyfi lawal','Feyngelay. '+full,q.es+' (tañi mi o su · tami tu · tayu de nosotros dos · taiñ nuestro · tamu de ustedes dos · tamün de ustedes)',q.en+' (tañi my or his/her · tami your · tayu our, of us two · taiñ our · tamu your, of you two · tamün your, of you all)')],()=>ask(i+1))},false,false)}}
/* possessives with kin words, from the Manual de Aprendizaje del Idioma Mapuche (Brandon, Nov 30) */
const KIN_POSS=[{poss:1,p:'tañi',k:'chaw',es:'Mi padre.',en:'My father.'},{poss:1,p:'tañi',k:'ñuke',es:'Mi madre.',en:'My mother.'},
  {poss:1,p:'tayu',k:'müna',es:'Nuestro primo (de nosotros dos).',en:'Our cousin (of us two).'},{poss:1,p:'tayu',k:'malle',es:'Nuestro tío paterno (de nosotros dos).',en:'Our paternal uncle (of us two).'},
  {poss:1,p:'taiñ',k:'palu',es:'Nuestra tía paterna.',en:'Our paternal aunt.'},{poss:1,p:'taiñ',k:'weku',es:'Nuestro tío materno.',en:'Our maternal uncle.'},
  {poss:1,p:'tamu',k:'chuchu',es:'Su abuela materna (de ustedes dos).',en:'Your maternal grandmother (of you two).'},{poss:1,p:'tamu',k:'cheche',es:'Su abuelo materno (de ustedes dos).',en:'Your maternal grandfather (of you two).'},
  {poss:1,p:'tamün',k:'kuku',es:'Su abuela paterna (de ustedes).',en:'Your paternal grandmother (of you all).'},{poss:1,p:'tamün',k:'laku',es:'Su abuelo paterno (de ustedes).',en:'Your paternal grandfather (of you all).'}];
/* family by marriage, from the same manual: a short lesson and quiz, no tree */
const KIN_INLAW=[['llalla','suegra / yerno (lo dicen hombres y mujeres; recíproco)','mother-in-law / son-in-law (men and women; reciprocal)'],
  ['nanüng','suegra / nuera (lo dice la mujer; recíproco)','mother-in-law / daughter-in-law (a woman says it; reciprocal)'],
  ['chedkuy','suegro / yerno (lo dice el hombre; recíproco)','father-in-law / son-in-law (a man says it; reciprocal)'],
  ['püñmo','suegro / nuera (lo dicen hombres y mujeres; recíproco)','father-in-law / daughter-in-law (men and women; reciprocal)'],
  ['ngillañ','cuñado (lo dice el hombre; recíproco)','brother-in-law (a man says it; reciprocal)'],
  ['fillka','cuñado o cuñada (recíproco)','brother- or sister-in-law (reciprocal)'],['ñadu','cuñada (recíproco)','sister-in-law (reciprocal)'],
  ['kürun','cuñado o cuñada (recíproco)','brother- or sister-in-law (reciprocal)']];
function kinInlaw(){const en=enL();kinHide();
  const ls=[L('Kuyfi lawal','Kurewün mew ka müley pu che.','Cuando alguien se casa, llega más familia. Estas palabras casi siempre van y vuelven: las dos personas se dicen lo mismo.','When someone marries, more family arrives. These words almost always go both ways: both people call each other the same.')]
    .concat(KIN_INLAW.map(t=>N('«'+t[0]+'»: '+t[1]+'.','"'+t[0]+'": '+t[2]+'.')));
  say(ls,()=>{const qs=shuf(KIN_INLAW).slice(0,3);let ok=0;(function ask(i){
    if(i>=qs.length)return say([L('Kuyfi lawal',ok>=2?'Kümey!':'Ka rupa, wüla.',ok+' de 3.',ok+' of 3.')]);
    const t=qs[i],mean=x=>x[1].split(' (')[0].split(/ \/ | o /),tm=mean(t),others=shuf(KIN_INLAW.filter(x=>x!==t&&!mean(x).some(w=>tm.includes(w)))).slice(0,2);
    choose({m:'___',es:t[1].replace(/^./,c=>c.toUpperCase())+'.',en:t[2].replace(/^./,c=>c.toUpperCase())+'.'},shuf([t].concat(others)).map(o=>({m:o[0],v:o[0]})),v=>{
      const good=v===t[0];track('familia política (lawal)',good);if(good){ok++;sfx('ok');return say([L('Kuyfi lawal','Feley.','Así es.','That is right.')],()=>ask(i+1))}
      sfx('bad');say([L('Kuyfi lawal','Feyngelay.','Era '+t[0]+': '+t[1]+'.','It was '+t[0]+': '+t[2]+'.')],()=>ask(i+1))},false,false)})(0)})}
/* the tree on the map: a tall alerce with two slow-blinking eyes */
(function(){const _dc=drawChar;drawChar=function(c,look,sx,sy){if(look!=='kuyfilawal')return _dc.apply(this,arguments);
  const tr=treeCanvas(1,'lawal'),w=tr.width*2,h=tr.height*2,x=sx+8-w/2,y=sy+16-h;c.imageSmoothingEnabled=false;
  ell(c,sx+8,sy+15,16,4,'rgba(0,0,0,.35)');c.drawImage(tr,x,y,w,h);
  const bl=(frame%280)<8,ey=sy-4;   /* face on the trunk: two eyes and a mouth in the bark */
  if(!bl){R(c,sx+4,ey,3,3,'#fff2b0');R(c,sx+10,ey,3,3,'#fff2b0');R(c,sx+5,ey+1,1,1,'#2a1408');R(c,sx+11,ey+1,1,1,'#2a1408')}else{R(c,sx+4,ey+1,3,1,'#2a1408');R(c,sx+10,ey+1,3,1,'#2a1408')}
  R(c,sx+6,ey+6,5,1,'#2a1408');R(c,sx+7,ey+7,3,1,'#2a1408');
  c.globalAlpha=.07+.05*Math.sin(frame/24);ell(c,sx+8,sy-30,22,18,'#fff6c8');c.globalAlpha=1}})();
MAPS.w_mawida.ents.push({id:'kuyfilawal',kind:'npc',look:'kuyfilawal',x:18,y:2,dir:'down',fixed:1,talk:()=>kinTree(),bub:['Kimniefimi am tami tuwün?','Kimniefimi am tami pu che?']});
/* nd3 stone puzzle (Brandon, Nov 30): the youngest stone is the player, so a father's word: fotüm for a boy, ñawe for a girl */
(function(){const t=MAPS.nd3&&MAPS.nd3.pz&&MAPS.nd3.pz.tiles['16,1'];if(t)Object.defineProperty(t,'lab',{get:()=>S&&S.fem?'ñawe':'fotüm',configurable:true});
  const h=MAPS.nd3&&MAPS.nd3.pz;if(h)h.hint={get es(){return 'Pista: de joven a viejo. «Tañi chaw ñi chaw» es mi laku, el chaw de mi chaw. Y para tu chaw, tú eres su '+(S&&S.fem?'ñawe (su hija).':'fotüm (su hijo).')},
    get en(){return 'Hint: from young to old. «Tañi chaw ñi chaw» is my laku, the chaw of my chaw. And to your chaw, you are his '+(S&&S.fem?'ñawe (his daughter).':'fotüm (his son).')}}})();
