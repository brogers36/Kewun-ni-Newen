/* ======================================================================
   Nicolasa and Berta Quintremán (Nov 2026), in homage to the two Pewenche sisters of Ralco Lepoy (Alto Biobío)
   who defended their land and the Biobío river against the Ralco dam in the 1990s.
     · Nicolasa, by the river on the Pewenche road: "Mongeley ti lewfü" (the river is alive).
       1) learn her answer (amutulayan · mülekayan faw · tüfa ta taiñ mapu)  2) answer the man with papers for her
       (amutulayay, 3rd person)  3) carry her words to Berta with quotative pi  4) come back to her.
     · Berta, in the Pewenche lof: piñones for the winter.
       1) ask three old pewen for their ngülliw (eluen)  2) count what you gathered (epu + küla + kechu)  3) bring them to her.
   New Mapudungun is listed in docs/review.md (Quintremán sisters, Nov 28).
   ====================================================================== */
Object.assign(LOOKS,{nicolasa:{t:'F',c:'#26262c',C:'#141418',r:'#3446a8'},berta:{t:'F',c:'#26262c',C:'#141418',r:'#8a2a48'}});
MAPS.p_rupu.ents.push({id:'nicolasa',kind:'npc',look:'nicolasa',fem:1,x:19,y:3,dir:'down',fixed:1,talk:()=>nicolasaTalk(),bub:['Mongeley ti lewfü.','Mülekayan faw.']});
MAPS.p_lof.ents.push({id:'berta',kind:'npc',look:'berta',fem:1,x:13,y:4,dir:'down',fixed:1,talk:()=>bertaTalk(),bub:['Mari mari!','Ngülliw...']});
const QS_PEWEN={'4,12':[1,2],'14,10':[2,3],'22,13':[3,5]};   // the three old pewen: [which, how many ngülliw they give]
/* the man in the white helmet (Gemini sheet, Nov 28): walks up the road from the east, holds out his folder while he talks, and walks back down */
LOOKS.casco={t:'M',p:'#b8ae94',P:'#8a8270',b:'#d8e4ee',r:'#f4f4f4',w:'#f4f4f4'};LOOKS.casco_t=LOOKS.casco;   // casco_t: holding out his folder (row 4 of his sheet)
let qsCasco=null;
function nqCome(){if(CUR!=='p_rupu'||qsCasco)return;
  const t=[[20,4],[21,3],[20,5],[21,4]].find(([x,y])=>!(x===P.x&&y===P.y)&&!entAt(x,y))||[21,5];
  const e={id:'casco',kind:'npc',look:'casco',x:30,y:7,fx:30,fy:7,ox:30,oy:7,dir:'left',path:[[30,7],[t[0],7],t],pi:1,spd:12,pause:0,cd:0,wait:30,tn:1,ey2:0,hr2:0,bt:0,talk:()=>{if(qsCasco&&qsCasco.st==='talk')nqVisit()}};
  ents.push(e);qsCasco={e,st:'in',t:0,to:t}}
function nqLeave(){if(!qsCasco)return;const e=qsCasco.e;qsCasco.st='out';e.look='casco';e.path=[[e.x,e.y],[e.x,7],[31,7]];e.pi=1;e.wait=40;e.cd=0}
(function(){const _um=updateMap;updateMap=function(){const r=_um.apply(this,arguments);const q=qsCasco;if(!q)return r;
  if(!ents.includes(q.e)){qsCasco=null;return r}const e=q.e;q.t++;
  if(q.st==='in'){if(q.t>900&&!active){e.x=e.fx=q.to[0];e.y=e.fy=q.to[1]}
    if(e.x===q.to[0]&&e.y===q.to[1]&&!active){q.st='talk';delete e.path;e.mv=false;e.look='casco_t';nqVisit()}}
  else if(q.st==='out'&&e.x===31&&e.y===7){ents=ents.filter(x=>x!==e);qsCasco=null}
  return r}})();
const NQ='Nicolasa Quintremán',BQ='Berta Quintremán';
function qsNote(){if(S.flags.qs_note||!(S.flags.nq_d&&S.flags.bq_d))return [];S.flags.qs_note=1;persist();
  return [N('Nicolasa y Berta Quintremán Calpán, pewenche de Ralco Lepoy, en el Alto Biobío, defendieron su tierra y el río Biobío contra la central Ralco en los años noventa. En el año 2000 recibieron el premio Petra Kelly por su lucha no violenta.',
    'Nicolasa and Berta Quintremán Calpán, Pewenche women of Ralco Lepoy in Alto Biobío, defended their land and the Biobío river against the Ralco dam in the 1990s. In 2000 they received the Petra Kelly Prize for their nonviolent struggle.')]}

/* ---------- Nicolasa: the river is alive ---------- */
function nicolasaTalk(){const en=S.gloss==='en';
  if(S.flags.nq_d)return say([L(NQ,'Mongeley ti lewfü, '+addr(true)+'.','«El río está vivo. Mientras alguien lo diga en mapudungun, va a seguir vivo.»','"The river is alive. As long as someone says it in Mapudungun, it will stay alive."')].concat(qsNote()));
  if(S.flags.nq_b){S.flags.nq_d=1;S.gold+=60;S.items.lawen=(S.items.lawen||0)+1;persist();sfx('lvl');
    return say([N('Nicolasa escucha lo que dijo Berta y se ríe bajito, mirando el agua.','Nicolasa hears what Berta said and laughs softly, looking at the water.'),
      L(NQ,'Chaltu may, '+addr(true)+'.','«Así somos las dos: ni el agua ni los papeles nos mueven. Toma, un lawen de mi huerta, y unos ngülliw para el camino.»','"That is how we both are: neither water nor papers will move us. Here, a lawen from my garden, and some ngülliw for the road."'),
      L('','+'+numW(60)+' ngülliw · lawen','Ganas '+numP(60)+' ngülliw y un lawen.','You get '+numP(60)+' ngülliw and a lawen.')].concat(qsNote()))}
  if(S.flags.nq_m)return say([L(NQ,'','«Anda donde mi lamngen Berta, en el lof, y cuéntale lo que dije.»','"Go to my lamngen Berta, in the lof, and tell her what I said."')]);
  if(S.flags.nq_l)return qsCasco?(qsCasco.st==='talk'?nqVisit():say([L(NQ,'','«Ahí viene.»','"Here he comes."')])):say([L(NQ,'','«Ese hombre del casco va a volver. Espéralo conmigo.» Nicolasa mira hacia el camino.','"That man in the helmet will be back. Wait for him with me." Nicolasa looks toward the road.')],nqCome);
  say([L(NQ,'Mari mari, '+addr(true)+'. Iñche Nicolasa pingen.','«Hola. Me llamo Nicolasa.»','"Hello. My name is Nicolasa."'),
    N('«Este río baja de la cordillera y pasa por nuestras tierras. Mi chaw me enseñó que tiene su ngen, y que en esta tierra descansan nuestros antiguos.»','"This river comes down from the mountains and runs through our land. My chaw taught me that it has its ngen, and that our ancestors rest in this land."'),
    L(NQ,'Mongeley ti lewfü.','El río está vivo.','The river is alive.'),
    N('«Vinieron unos hombres con papeles. Quieren que nos vayamos, para cerrar el río con un muro de cemento y hacer luz para las ciudades. Hoy vuelven a buscar mi firma.»','"Some men came with papers. They want us to leave, so they can close the river with a cement wall and make light for the cities. Today they are coming back for my signature."'),
    N('«No me voy a ir. Y los jóvenes también tienen que saber decirlo, en nuestra lengua. ¿Lo aprendes conmigo?»','"I am not leaving. And the young ones must know how to say it too, in our language. Will you learn it with me?"')],()=>
    choose(L(NQ,'','¿Aprendes con ella?','Learn it with her?'),[{m:'May',g:en?'Yes, teach me':'Sí, enséñeme',v:1},{m:'Wüla feman',g:en?'Later':'Después',v:0}],v=>{
      if(!v)return say([L(NQ,'','«Aquí voy a estar. Yo no me muevo.»','"I will be here. I am not moving."')]);
      convo([{q:N('«No me voy a ir.»','"I am not going to leave."'),o:['Amutulayan.','Amutuan.','Amutulan.'],a:'Amutulayan.',hint:['Amutuan es «me voy a ir» y amutulan, «no me fui». Para «no me voy a ir» van las dos: amutu-la-a-n, amutulayan.','Amutuan is "I will go" and amutulan, "I did not go". For "I will not go" you need both: amutu-la-a-n, amutulayan.']},
        {q:N('«Me quedo aquí.»','"I am staying here."'),o:['Mülekayan faw.','Mülekaimi faw.','Amutuan.'],a:'Mülekayan faw.',hint:['Habla de sí misma: la -n es «yo». Mülekaimi es «tú te vas a quedar», y amutuan, «me voy a ir»: justo lo contrario.','She is talking about herself: -n is "I". Mülekaimi is "you will stay", and amutuan, "I will leave": just the opposite.']},
        {q:N('«Esta es nuestra tierra.»','"This is our land."'),o:['Tüfa ta taiñ mapu.','Tüfa ta tami mapu.','Tüfa ta tamün mapu.'],a:'Tüfa ta taiñ mapu.',hint:['Taiñ es «nuestra»; tami es «tu» y tamün, «de ustedes».','Taiñ is "our"; tami is "your" and tamün, "your (plural)".']}],()=>{
        S.flags.nq_l=1;persist();sfx('ok');
        say([L(NQ,'Amutulayan. Mülekayan faw. Tüfa ta taiñ mapu.','No me voy a ir. Me quedo aquí. Esta es nuestra tierra.','I am not leaving. I am staying here. This is our land.'),
          N('Nicolasa mira hacia el camino. «Ahí viene.»','Nicolasa looks toward the road. "Here he comes."')],nqCome)},'Nicolasa (no me voy)')},true,true))}
function nqVisit(){if(qsCasco)qsCasco.e.dir=qsCasco.e.x>P.x?'left':qsCasco.e.x<P.x?'right':qsCasco.e.y>P.y?'up':'down';
  say([N('El hombre del casco no le habla a Nicolasa: te habla a ti, en castellano. «Tú, joven: explícale a la señora. Le damos una casa nueva, lejos de aquí, y plata. ¿Se va a ir o no?»','The man in the helmet does not speak to Nicolasa: he speaks to you, in Spanish. "You, young one: explain it to the lady. We will give her a new house, far from here, and money. Is she leaving or not?"')],()=>
    convo([{q:N('Respóndele por ella, en mapudungun: «Ella no se va a ir.»','Answer him for her, in Mapudungun: "She is not going to leave."'),o:['Amutulayay.','Amutulayan.','Amutuay.'],a:'Amutulayay.',hint:['Ahora hablas de ella, no de ti: la -y es «ella». Amutulayan es «no me voy a ir» y amutuay, «se va a ir».','Now you are talking about her, not yourself: -y is "she". Amutulayan is "I will not go" and amutuay, "she will go".']},
      {q:N('El hombre golpea la carpeta: «Esta tierra va a ser de la empresa.» Contéstale con las palabras de Nicolasa.','The man taps his folder: "This land is going to belong to the company." Answer with Nicolasa\'s words.'),o:['Tüfa ta taiñ mapu.','Tüfa ta tami mapu.','Fey ta tamün mapu.'],a:'Tüfa ta taiñ mapu.',hint:['Nicolasa te enseñó «nuestra tierra»: taiñ mapu.','Nicolasa taught you "our land": taiñ mapu.']}],()=>{
      S.flags.nq_m=1;persist();sfx('lvl');nqLeave();
      say([N('El hombre no entiende las palabras, pero entiende la respuesta. Guarda la carpeta sin firma y baja por el camino.','The man does not understand the words, but he understands the answer. He puts the folder away unsigned and goes back down the road.'),
        L(NQ,'Amutulayan. Mülekayan faw.','«Van a volver. Y nosotras vamos a seguir aquí.»','"They will come back. And we will still be here."'),
        N('«Anda donde mi lamngen Berta, en el lof, y cuéntale lo que dije. Ella también es de no moverse.»','"Go to my lamngen Berta, in the lof, and tell her what I said. She is not one to be moved either."')])},'Nicolasa (el hombre del casco)'))}

/* ---------- Berta: piñones for the winter (and Nicolasa's message) ---------- */
function bertaTalk(){const en=S.gloss==='en';
  if(S.flags.nq_m&&!S.flags.nq_b){
    const q={m:'',es:'Cuéntale a Berta lo que dijo Nicolasa.',en:'Tell Berta what Nicolasa said.'},{o,a}={o:['«Amutulayan» pi Nicolasa.','«Amutulayan» pin Nicolasa.','«Amutulayan» piimi Nicolasa.'],a:'«Amutulayan» pi Nicolasa.'};
    const ask=()=>choose(q,o.slice().sort(()=>Math.random()-.5).map(x=>({m:x,v:x})),v=>{track('Berta (lo que dijo Nicolasa)',v===a,q,o,a);
      if(v!==a){sfx('bad');return say([N('Lo dijo Nicolasa, no tú ni Berta: pi es «dijo». Pin es «dije» y piimi, «dijiste».','Nicolasa said it, not you or Berta: pi is "said". Pin is "I said" and piimi, "you said".')],ask)}
      S.flags.nq_b=1;persist();sfx('lvl');
      say([L(S.name,'«Amutulayan» pi Nicolasa.','«No me voy a ir», dijo Nicolasa.','"I am not leaving," said Nicolasa.'),
        L(BQ,'May. Iñche ka amutulayan.','«Sí. Yo tampoco me voy a ir.» Berta se arregla el pañuelo y sonríe.','"Yes. I am not leaving either." Berta straightens her headscarf and smiles.'),
        N('«Vuelve donde mi hermana y dile que aquí estamos las dos.»','"Go back to my sister and tell her we are both still here."')])},false,true);
    return ask()}
  if(S.flags.bq_d)return say([L(BQ,'Mari mari, '+addr(true)+'!','«Con esos piñones pasamos el invierno. Los pewen viejos se acuerdan de ti.»','"Those piñones will see us through the winter. The old pewen remember you."')].concat(qsNote()));
  if(S.flags.bq_q){const got=[1,2,3].filter(k=>S.flags['bq_t'+k]).length;
    if(got<3)return say([L(BQ,'','«Te faltan pewen: son tres, viejos y grandes, en el bosque de pewenes. Llevas '+numP(got)+'. Pídeles bien.»','"You are missing some pewen: there are three, old and tall, in the pewen forest. You have '+numP(got)+'. Ask them properly."')]);
    const q={m:'Tunten ngülliw tuimi?',es:'¿Cuántos piñones juntaste?',en:'How many piñones did you gather?'},{o,a}={o:['Mari ngülliw.','Kechu ngülliw.','Meli ngülliw.','Pura ngülliw.'],a:'Mari ngülliw.'};
    const ask=()=>choose(q,o.slice().sort(()=>Math.random()-.5).map(x=>({m:x,v:x})),v=>{track('Berta (contar piñones)',v===a,q,o,a);
      if(v!==a){sfx('bad');return say([L(BQ,'','«Cuéntalos otra vez: epu, más küla, más kechu.»','"Count them again: epu, plus küla, plus kechu."')],ask)}
      S.flags.bq_d=1;S.gold+=50;S.items.kofke=(S.items.kofke||0)+2;persist();sfx('lvl');
      say([L(S.name,'Mari ngülliw.','Diez piñones.','Ten piñones.'),
        L(BQ,'Feley! Chaltu may, '+addr(true)+'.','«¡Eso es! Los pongo a cocer en el fogón, y con los del año pasado hice mültrün. Toma: pan de piñón, y unos ngülliw para el camino.»','"That\'s right! I will boil them on the fire, and with last year\'s I made mültrün. Here: piñón bread, and some ngülliw for the road."'),
        L('','+'+numW(50)+' ngülliw · epu kofke','Ganas '+numP(50)+' ngülliw de plata (la moneda, no piñones) y dos panes.','You get '+numP(50)+' ngülliw in money (the currency, not piñones) and two loaves of bread.')].concat(qsNote()))},false,true);
    return ask()}
  say([L(BQ,'Mari mari, '+addr(true)+'. Iñche Berta pingen.','«Hola. Me llamo Berta. Soy la hermana mayor de Nicolasa, la que vive junto al río.»','"Hello. My name is Berta. I am the older sister of Nicolasa, who lives by the river."'),
    N('«Se viene el invierno, y en invierno los pewenche vivimos del ngülliw, el piñón del pewen. Pero al pewen no se le saca nada sin pedirle permiso.»','"Winter is coming, and in winter we Pewenche live on ngülliw, the seed of the pewen. But you take nothing from a pewen without asking its permission."'),
    N('«En el bosque de pewenes hay tres pewen viejos, más viejos que mi abuela. ¿Me traes piñones de ellos? Pídeselos bien, en mapudungun.»','"In the pewen forest there are three old pewen, older than my grandmother. Will you bring me piñones from them? Ask them properly, in Mapudungun."')],()=>
    choose(L(BQ,'','¿Vas por los piñones?','Will you fetch the piñones?'),[{m:'May',g:en?'Yes, I will go':'Sí, voy',v:1},{m:'Wüla feman',g:en?'Later':'Después',v:0}],v=>{
      if(!v)return say([L(BQ,'','«Ya. Aquí te espero, con el fogón prendido.»','"Fine. I will wait for you here, with the fire lit."')]);
      S.flags.bq_q=1;persist();
      say([L(BQ,'Chaltu may!','«Los vas a reconocer: brillan un poco, como si te estuvieran esperando. Y cuenta bien lo que te den.»','"You will know them: they shine a little, as if they were waiting for you. And count well what they give you."')])},true,true))}
function qsTile(tx,ty){if(CUR!=='p_pewen'||!S.flags.bq_q||S.flags.bq_d)return false;const t=QS_PEWEN[tx+','+ty];if(!t)return false;
  const [k,n]=t;if(S.flags['bq_t'+k]){say([N('Este pewen ya te dio sus piñones.','This pewen has already given you its piñones.')]);return true}
  const q={m:'',es:'Un pewen viejo, enorme. Le pides piñones.',en:'An old, enormous pewen. You ask it for piñones.'},{o,a}={o:['Pewen, eluen ngülliw.','Pewen, eluaeyu ngülliw.','Pewen, elufiñ ngülliw.'],a:'Pewen, eluen ngülliw.'};
  const asked=[1,2,3].some(j=>S.flags['bq_t'+j]);
  const ask=()=>asked?win():choose(q,o.slice().sort(()=>Math.random()-.5).map(x=>({m:x,v:x})),v=>{track('Berta (pedir al pewen)',v===a,q,o,a);
    if(v!==a){sfx('bad');return say([N(v==='Pewen, eluaeyu ngülliw.'?'Le ofreciste piñones al pewen: eluaeyu es «te voy a dar». Para pedir: eluen, «dame».':'Elufiñ es «le di»: cuenta algo que ya pasó. Para pedir: eluen, «dame».',
      v==='Pewen, eluaeyu ngülliw.'?'You offered the pewen piñones: eluaeyu is "I will give you". To ask: eluen, "give me".':'Elufiñ is "I gave him": it tells of something already done. To ask: eluen, "give me".')],ask)}
    win()},false,true);
  const win=()=>{S.flags['bq_t'+k]=1;persist();sfx('ok');
    say([L(S.name,'Pewen, eluen ngülliw.','Pewen, dame piñones.','Pewen, give me piñones.'),
      N('Las ramas se mueven sin viento y caen piñones a tus pies. Recoges '+numW(n)+' ngülliw.','The branches move without wind and piñones fall at your feet. You gather '+numW(n)+' ngülliw.'),
      L(S.name,'Chaltu may, pewen.','Gracias, pewen.','Thank you, pewen.')])};
  if(!S.flags.bq_teach){S.flags.bq_teach=1;return say([N('Antes de pedir: eluen es «dame». Eluaeyu es «te voy a dar», elueyu «te di» (o «te doy», en el momento de entregarlo) y elufiñ «le di».','Before you ask: eluen is "give me". Eluaeyu is "I will give you", elueyu "I gave you" (or "here you go", as you hand it over) and elufiñ "I gave him".')],ask),true}
  ask();return true}
function qsDraw(c,cx,cy){if(CUR!=='p_pewen'||!S.flags.bq_q||S.flags.bq_d)return;
  for(const key in QS_PEWEN){const [k]=QS_PEWEN[key];if(S.flags['bq_t'+k])continue;const [x,y]=key.split(',').map(Number),px=x*T-cx+8,py=y*T-cy+VY+2;
    ell(c,px,py,11,9,'rgba(255,230,140,'+(.14+.08*Math.sin(frame/25)).toFixed(3)+')');
    for(let j=0;j<6;j++){const a=frame/30+j*1.047,r=8+Math.sin(frame/20+j)*2,al=.55+.45*Math.sin(frame/15+j*2);
      c.fillStyle='rgba(255,240,160,'+al.toFixed(2)+')';const sx=Math.round(px+Math.cos(a)*r),sy=Math.round(py+Math.sin(a)*r*.7);c.fillRect(sx,sy,2,2);if(j%2)c.fillRect(sx-1,sy,4,1)}}}
/* ---------- Berta, part two (Dec 1): share the piñones with your laku ----------
   After the count, Berta asks you to take half to your laku, who no longer climbs to the forest. You offer them to him
   (eluaeyu, "I will give you"), then tell Berta you did (elufiñ, "I gave him"). Together with eluen at the pewen this
   puts the three forms players mixed up in one short story. Optional; a small reward at the end. New lines in review.md. */
function bertaShare(){const F=S.flags,en=enL();
  if(F.bq_g===2){
    const q={m:'',es:'Cuéntale a Berta lo que hiciste.',en:'Tell Berta what you did.'},o=['Elufiñ ngülliw tañi laku.','Elueyu ngülliw tañi laku.','Eluen ngülliw tañi laku.'],a=o[0];
    const ask=()=>choose(q,shuf(o).map(x=>({m:x,v:x})),v=>{track('Berta (contar lo que diste)',v===a,q,o,a);
      if(v!==a){sfx('bad');return say([N(v===o[1]?'Elueyu es «te di» (a ti, a Berta). Para contar que se los diste a él: elufiñ, «le di».':'Eluen es «dame»: estarías pidiendo. Para contar que se los diste a él: elufiñ, «le di».',
        v===o[1]?'Elueyu is "I gave you" (you, Berta). To tell her you gave them to him: elufiñ, "I gave him".':'Eluen is "give me": you would be asking. To tell her you gave them to him: elufiñ, "I gave him".')],ask)}
      F.bq_g=3;S.xp+=3;S.items.kulon=(S.items.kulon||0)+1;persist();sfx('lvl');
      say([L(S.name,'Elufiñ ngülliw tañi laku.','Le di piñones a mi laku.','I gave my laku piñones.'),
        L(BQ,'Feley! Kümey.','«¡Así se hace! Lo que el pewen te da, se comparte.» Berta te pasa un maki.','"That\'s the way! What the pewen gives you, you share." Berta hands you a maki.'),
        L('','+3 kimün · kiñe maki','Eluen «dame», eluaeyu «te voy a dar», elueyu «te di» (o «te doy», al entregarlo), elufiñ «le di».','Eluen "give me", eluaeyu "I will give you", elueyu "I gave you" (or "here you go"), elufiñ "I gave him".')],()=>{if(S.xp>=xpNeed())levelUpCheck()})},false,true);
    return ask(),true}
  if(F.bq_g===1)return say([L(BQ,'','«¿Ya le llevaste los piñones a tu laku? Vive al otro lado del lof, cerca de la leña.»','"Have you taken the piñones to your laku yet? He lives on the other side of the lof, near the woodpile."')]),true;
  if(!F.bq_g){
    say([L(BQ,'','«Una cosa más. Tu laku ya no sube al bosque de pewenes; las piernas no le dan. ¿Le llevas kechu ngülliw?»','"One more thing. Your laku no longer climbs to the pewen forest; his legs won\'t take him. Will you take him kechu ngülliw?"')],()=>
      choose(L(BQ,'','¿Le llevas piñones a tu laku?','Will you take piñones to your laku?'),[{m:'May',g:en?'Yes':'Sí',v:1},{m:'Wüla feman',g:en?'Later':'Después',v:0}],v=>{
        if(!v)return say([L(BQ,'','«Cuando quieras. Los piñones aguantan.»','"Whenever you like. Piñones keep."')]);
        F.bq_g=1;persist();say([L(BQ,'Chaltu may!','«Ofréceselos tú, que es tu laku.»','"Offer them yourself; he is your laku."')])},true,true));
    return true}
  return false}
(function(){const _bt=bertaTalk;bertaTalk=function(){if(S.flags.bq_d&&!(S.flags.nq_m&&!S.flags.nq_b)&&S.flags.bq_g!==3&&bertaShare())return;return _bt.apply(this,arguments)}})();
(function(){const _lk=lakuTalk;lakuTalk=function(){if(CUR==='p_lof'&&S.flags.bq_g===1&&S.flags.laku){
    const q={m:'',es:'Le ofreces kechu ngülliw a tu laku.',en:'You offer your laku kechu ngülliw.'},o=['Laku, eluaeyu ngülliw.','Laku, eluen ngülliw.','Laku, elufiñ ngülliw.'],a=o[0];
    const ask=()=>choose(q,shuf(o).map(x=>({m:x,v:x})),v=>{track('Berta (ofrecer al laku)',v===a,q,o,a);
      if(v!==a){sfx('bad');return say([N(v===o[1]?'Eluen es «dame»: le estarías pidiendo a él. Para ofrecer: eluaeyu, «te voy a dar».':'Elufiñ es «le di»: cuenta lo que ya pasó, y habla de otra persona. Para ofrecer: eluaeyu, «te voy a dar».',
        v===o[1]?'Eluen is "give me": you would be asking him. To offer: eluaeyu, "I will give you".':'Elufiñ is "I gave him": it tells of something done, about someone else. To offer: eluaeyu, "I will give you".')],ask)}
      S.flags.bq_g=2;persist();sfx('ok');
      say([L(S.name,'Laku, eluaeyu ngülliw.','Laku, te voy a dar piñones.','Laku, I will give you piñones.'),
        L('Laku','Chaltu may, '+nm()+'!','«¡Gracias! Hace dos inviernos que no como ngülliw de los pewen viejos.»','"Thank you! It has been two winters since I ate ngülliw from the old pewen."'),
        N('Vuelve donde Berta y cuéntale.','Go back to Berta and tell her.')])},false,true);
    return ask()}
  return _lk.apply(this,arguments)}})();
(function(){const _ql=questLines;questLines=function(){const ls=_ql.apply(this,arguments),F=S.flags;
  if(F.bq_q&&F.bq_g!==3){const got=[1,2,3].filter(k=>F['bq_t'+k]).length,
    st=!F.bq_d?(got<3?['Pide piñones a los tres pewen viejos ('+got+'/3).','Ask the three old pewen for piñones ('+got+'/3).']:['Lleva los piñones a Berta y cuéntalos.','Take the piñones to Berta and count them.'])
      :!F.bq_g?['Habla con Berta: tiene algo más que pedirte.','Talk to Berta: she has one more thing to ask.']
      :F.bq_g===1?['Llévale kechu ngülliw a tu laku.','Take kechu ngülliw to your laku.']:['Vuelve donde Berta y cuéntale lo que hiciste.','Go back to Berta and tell her what you did.'],
    n=!F.bq_d?1:!F.bq_g?2:F.bq_g===1?3:4;
    ls.push(L('','▶ Ngülliw ('+n+'/4)',st[0],st[1]))}
  return ls}})();
