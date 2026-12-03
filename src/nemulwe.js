/* ======================================================================
   Nemülwe (Brandon, Nov 30): a ruka of words in each lof. A kimche teaches ten new words of that lof
   (from Brandon's dictionary, Tañi Nemülkawe), reviews what you have seen and missed, and offers the Kimün test.
   Learned words join the kütral review so they come back later. Optional: no gate, no reminders.
   ====================================================================== */
const NEMW={"lof": [["achawall", "gallina", "chicken"], ["ufisa", "oveja", "sheep"], ["ñarki", "gato", "cat"], ["ngürü", "zorro", "fox"], ["ñamku", "aguilucho", "hawk"], ["kanin", "jote", "turkey vulture"], ["wakag", "rana", "frog"], ["chiñge", "chingue, zorrillo", "skunk"], ["tralka", "trueno; escopeta", "thunder; gun"], ["trufken", "ceniza", "ash"]], "n_lof": [["mürke", "harina tostada", "toasted flour"], ["muday", "muday (bebida de trigo o maíz)", "muday (wheat or maize drink)"], ["kako", "mote (trigo pelado)", "hulled wheat (mote)"], ["trapi", "ají", "chili pepper"], ["lichi", "leche", "milk"], ["kuram", "huevo", "egg"], ["dengüll", "poroto", "bean"], ["allfida", "arveja", "pea"], ["rüngo", "harina cruda", "flour"], ["mansana", "manzana", "apple"]], "p_lof": [["rüngi", "colihue", "colihue (native cane)"], ["folil", "raíz", "root"], ["anümka", "planta", "plant"], ["foki", "enredadera, boqui", "vine (boqui)"], ["triwe", "laurel", "laurel tree"], ["kawitu", "cama", "bed"], ["wangku", "silla, banco", "chair, bench"], ["rali", "plato", "plate"], ["challa", "olla", "pot"], ["meñkuwe", "tinaja", "large clay jar"]], "w_lof": [["püdu", "pudú", "pudú (small deer)"], ["chukaw", "chucao", "chucao (forest bird)"], ["wemul", "huemul", "huemul (Andean deer)"], ["lipang", "brazo", "arm"], ["chang", "pierna", "leg"], ["pütra", "estómago, barriga", "stomach, belly"], ["ikülla", "rebozo", "shawl"], ["chumpiru", "sombrero", "hat"], ["llangka", "chaquiras verdes", "green beads"], ["kolü", "café (color)", "brown"]], "e_lof": [["kochi", "dulce", "sweet"], ["kotrü", "salado", "salty"], ["füre", "picante", "spicy"], ["yafü", "duro", "hard"], ["eñum", "tibio, caliente", "warm"], ["atreg", "helado, muy frío", "freezing"], ["motri", "gordo", "fat"], ["pürun", "bailar", "to dance"], ["allkütun", "escuchar", "to listen"], ["trekan", "caminar, dar pasos", "to walk, to take steps"]]};
const NEMDOOR={lof:[4,12],n_lof:[4,8],p_lof:[3,3],w_lof:[3,7],e_lof:[3,7]};
const NEMTHEME={lof:['Animales del lof','Animals of the lof'],n_lof:['Comida del campo','Food of the fields'],p_lof:['La ruka y el monte','The ruka and the forest'],
  w_lof:['El cuerpo, la ropa y el bosque','Body, clothing and the forest'],e_lof:['Cómo son las cosas, y lo que hacemos','What things are like, and what we do']};
(function(){for(const lof in NEMDOOR){const L0=MAPS[lof],tw=MAPS[(L0.doors&&Object.values(L0.doors).find(d=>/_trawun$/.test(d.to))||{}).to]||MAPS.l_trawun;
  const id=lof.replace(/_?lof$/,'')+(lof==='lof'?'l':'')+'_nemulwe',[dx,dy]=NEMDOOR[lof];L0.doors[dx+','+dy]={to:id,x:6,y:7};
  MAPS[id]={name:'Nemülwe',g:{es:'La ruka de las palabras',en:'The ruka of words'},floor:'_',bg:tw.bg,song:tw.song||'lof',pal:'rukain',wall:'ruka',interior:1,region:L0.region||tw.region,w:14,h:9,
    rows:['%%%%%%%%%%%%%%','%____________%','%_U___U____U_%','%______F_____%','%____________%','%____________%','%____________%','%____________%','%%%%%%__%%%%%%'],
    edges:{down:{to:lof,x:dx,y:dy+1}},
    ents:[{id:'kimche_'+lof,kind:'npc',look:'teacher',fem:1,x:7,y:2,dir:'down',act:'teach',fixed:1,talk:()=>nemTalk(lof),bub:['Mari mari!','Chem pingey tüfa?']}]};
  NEMW[lof].forEach(w=>{if(!FIREW.some(x=>x[0]===w[0])){FIREW.push(w);FIREW_RX.push([w,new RegExp('(^|[^\\p{L}])'+w[0]+'([^\\p{L}]|$)','u')])}})}})();
function nemLearned(lof){const n=(S&&S.nem)||{};return NEMW[lof].filter(w=>n[w[0]]>0).length}
function nemTalk(lof){const en=enL(),T=NEMTHEME[lof],got=nemLearned(lof),all=Object.keys(NEMW).reduce((a,k)=>a+nemLearned(k),0);
  const first=!(S.flags||{})['nem:'+lof];S.flags['nem:'+lof]=1;
  const intro=first?[L('Kimche','Mari mari, '+nm()+'!','Esta es la nemülwe, la ruka de las palabras. Aquí puedes aprender palabras nuevas de este lof, repasar las que ya oíste, o ver cuánto sabes.','This is the nemülwe, the ruka of words. Here you can learn new words of this lof, go over the ones you have heard, or see how much you know.')]
    :[L('Kimche','Mari mari, '+nm()+'!','¿Qué hacemos hoy?','What shall we do today?')];
  say(intro,function menu(){choose({m:'Nemülwe',es:'Palabras de este lof: '+got+'/10 · en total: '+all+'/50',en:'Words of this lof: '+got+'/10 · in all: '+all+'/50'},[
    {m:en?'New words':'Palabras nuevas',g:(en?T[1]:T[0])+(got>=10?(en?' · all learned':' · todas aprendidas'):''),v:'n'},
    {m:en?'Review':'Repasar',g:en?'Words you have seen, and questions you missed':'Palabras que ya viste y preguntas que fallaste',v:'r'},
    {m:'Kimün test',g:en?'Short (10) or full (38)':'Corta (10) o completa (38)',v:'t'},
    {m:'Pewkayael!',g:en?'Leave':'Irte',v:'x'}],v=>{
      if(v==='n')nemLesson(lof,()=>nemTalk(lof));else if(v==='r')nemReview(()=>nemTalk(lof));else if(v==='t')kimunTestPick(null,()=>nemTalk(lof))},true)})}
function nemLesson(lof,back){const en=enL(),n=S.nem=S.nem||{};
  let set=NEMW[lof].filter(w=>!(n[w[0]]>0)).slice(0,5);const fresh=set.length>0;
  if(!fresh)set=shuf(NEMW[lof].filter(w=>(n[w[0]]||0)<3)).slice(0,5);if(!set.length)set=shuf(NEMW[lof]).slice(0,5);
  const teach=fresh?[L('Kimche','Allkütunge.','Escucha. Te digo cinco palabras; después te pregunto.','Listen. I will say five words; then I will ask you.')].concat(set.map(w=>L('Kimche',w[0].replace(/^./,c=>c.toUpperCase())+'.',w[1].replace(/^./,c=>c.toUpperCase())+'.',w[2].replace(/^./,c=>c.toUpperCase())+'.')))
    :[L('Kimche','Ka kiñe rupa.','Ya conoces las diez. Vamos a repasar algunas.','You already know all ten. Let us go over some again.')];
  const olds=fresh?shuf(Object.values(NEMW).flat().filter(w=>n[w[0]]>0&&!set.includes(w))).slice(0,2):[],qset=set.concat(olds);
  say(teach,()=>{let ok=0,newly=0;const pool=NEMW[lof].concat(...Object.values(NEMW));
    (function ask(i){
      if(i>=qset.length){S.xp+=ok;const done=NEMW[lof].every(w=>n[w[0]]>0),gift=done&&!S.flags['nemAll:'+lof];if(gift){S.flags['nemAll:'+lof]=1;S.xp+=5;S.items.kulon=(S.items.kulon||0)+2}persist();
        return say([L('Kimche',ok>=4?'Kümey!':'Ka kiñe rupa, wüla.',ok+' de '+qset.length+'. +'+(ok+(gift?5:0))+' kimün.'+(newly?' Estas palabras volverán a aparecer junto al kütral.':'')+(gift?' ¡Ya sabes las diez palabras de este lof! La kimche te regala dos maki.':''),
          ok+' of '+qset.length+'. +'+(ok+(gift?5:0))+' kimün.'+(newly?' These words will come back by the kütral.':'')+(gift?' You know all ten words of this lof! The kimche gives you two maki.':''))],()=>{if(S.xp>=xpNeed())levelUpCheck();
          const left=NEMW[lof].filter(w=>!(n[w[0]]>0)).length;
          if(fresh&&left)return choose({m:'Kimche',es:'¿Otras '+Math.min(5,left)+'? Te quedan '+left+' palabras de este lof.',en:'Another '+Math.min(5,left)+'? You have '+left+' words of this lof left.'},
            [{m:'May',g:en?'Yes, more words':'Sí, más palabras',v:'y'},{m:'Wüla',g:en?'Later':'Después',v:'n'}],v=>{if(v==='y')nemLesson(lof,back);else back&&back()},true);
          back&&back()})}
      const w=qset[i],old=i>=set.length,dir=old?1:i%2,gi=en?2:1,others=shuf((old?pool:NEMW[lof]).filter(x=>x[0]!==w[0]&&x[gi]!==w[gi])).slice(0,2);
      const q=dir?{m:w[0],es:old?'De antes: ¿qué significa?':'¿Qué significa?',en:old?'From before: what does it mean?':'What does it mean?'}:{m:'___',es:'¿Cómo se dice «'+w[1]+'»?',en:'How do you say "'+w[2]+'"?'};
      const a=dir?w[gi]:w[0],opts=shuf([w].concat(others)).map(x=>dir?x[gi]:x[0]);
      choose(q,opts.map(o=>({m:o,v:o})),v=>{const good=v===a;track('nemülwe: palabras',good,q,opts,a);
        if(good){ok++;sfx('ok');if(!(n[w[0]]>0)){newly++;S.fw=S.fw||{};S.fw[w[0]]=Math.max(1,S.fw[w[0]]||0)}n[w[0]]=(n[w[0]]||0)+1;return ask(i+1)}
        sfx('bad');say([L('Kimche','Feyngelay.','Era: '+w[0]+', '+w[1]+'.','It was: '+w[0]+', '+w[2]+'.')],()=>ask(i+1))},false,false)})(0)})}
function nemReview(back){const n=(S&&S.nem)||{},its=reviewItems();
  const learned=shuf(Object.values(NEMW).flat().filter(w=>n[w[0]]>0&&!its.some(it=>it.w===w))),en=enL(),gi=en?2:1,pool=Object.values(NEMW).flat();
  for(const w of learned){if(its.length>=8)break;const others=shuf(pool.filter(x=>x!==w&&x[gi]!==w[gi])).slice(0,2);
    its.push({kind:'nem',w,q:{m:w[0],es:'¿Qué significa?',en:'What does it mean?'},o:[w[gi]].concat(others.map(x=>x[gi])),a:w[gi]})}
  if(!its.length)return say([L('Kimche','','Todavía no hay nada que repasar. Aprende unas palabras primero, o vuelve después de caminar un poco.','There is nothing to review yet. Learn some words first, or come back after walking a while.')],back);
  let ok=0;(function ask(i){
    if(i>=its.length){S.xp+=ok;persist();return say([L('Kimche',ok>=its.length-1?'Kümey!':'Ka kiñe rupa, wüla.',ok+' de '+its.length+'. +'+ok+' kimün.',ok+' of '+its.length+'. +'+ok+' kimün.')],()=>{if(S.xp>=xpNeed())levelUpCheck();back&&back()})}
    const it=its[i];choose(it.q,shuf(it.o).map(o=>({m:o,v:o})),v=>{const good=v===it.a;
      if(it.kind==='miss')track(it.t||'repaso',good,it.q,it.o,it.a);else if(it.kind==='nem'){track('nemülwe: palabras',good);if(good)S.nem[it.w[0]]=(S.nem[it.w[0]]||0)+1}
      else{track('palabras del camino',good);if(good){S.fwOk=S.fwOk||{};S.fwOk[it.w[0]]=(S.fwOk[it.w[0]]||0)+1}}
      if(good){ok++;sfx('ok');return ask(i+1)}sfx('bad');say([N('Era: '+it.a+'.','It was: '+it.a+'.')],()=>ask(i+1))},false,false)})(0)}
