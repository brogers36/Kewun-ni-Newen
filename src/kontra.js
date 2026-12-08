/* ======================================================================
   Contra (Nov 30): sometimes a wekufü talks back when you tell it to go away.
   It refuses in the negative future ("Amutulayan!", I will not go!), and you may answer it in the future
   with the right person and number ("Amutuaimi!", you WILL go!). Right: your command hits twice as hard.
   Wrong: the command is lost. Or let it be: the command lands at half strength.
   It only happens on amutu- commands, at most once per fight, about one fight in five, never in the tutorial
   or against bosses, so the fights stay quick. New Mapudungun forms are logged in docs/review.md (⚠).
   ====================================================================== */
const KONTRA={   // by how many speak back: [their line, gloss es, gloss en, right answer, two wrong answers]
  1:['Amutulayan!','¡No me voy a ir!',"I won't go!",['Amutuaimi!','¡Te vas a ir!','You will go!'],[['Amutulaimi!','No te vas.','You are not going.'],['Amutuaimu!','Ustedes dos se van a ir.','You two will go.']]],
  2:['Amutulayayu!','¡No nos vamos a ir (los dos)!',"We two won't go!",['Amutuaimu!','¡Ustedes dos se van a ir!','You two will go!'],[['Amutuaimün!','Ustedes (muchos) se van a ir.','You (many) will go.'],['Amutulaimu!','Ustedes dos no se van.','You two are not going.']]],
  3:['Amutulayaiñ!','¡No nos vamos a ir!',"We won't go!",['Amutuaimün!','¡Ustedes se van a ir!','You (many) will go!'],[['Amutuaimu!','Ustedes dos se van a ir.','You two will go.'],['Amutulaimün!','Ustedes no se van.','You are not going.']]]};
function kontraOk(r,kil,tg,ei){
  if(r!=='amutu'||kil||!B||!B.o||B.o.tut||B.o.boss||B.o.final||B.o.mini||B.ctr)return false;
  if(!S.flags.intro||(S.lvl||1)<3||ROOTS[r].imp)return false;   // nobody to talk back to an impersonal wish
  const al=aliveE(),coll=tg==='all',targets=coll?al:[B.en[tg]];if(!targets.length||targets.some(e=>!e||e.hidden||e.tall||(ET[e.t].fly&&e.gr<=0)||ET[e.t].boss))return false;
  const need=coll?endFor(targets.length):0;if(ei!==need)return false;
  if(!B.ctrRoll){B.ctrRoll=1;B.ctrOn=Math.random()<.22}
  return B.ctrOn}
(function(){const _res=resolve;
  resolve=function(r,kil,tg,ei){
    if(!kontraOk(r,kil,tg,ei))return _res.apply(this,arguments);
    B.ctr=1;const en=S.gloss==='en',al=aliveE(),coll=tg==='all',n=coll?al.length:1,K=KONTRA[Math.min(3,n)];
    const who=coll&&n>1?(en?'The wekufü':'Los wekufü')+' ('+n+')':(coll?al[0]:B.en[tg]).label;
    const form=r+ENDS[ei],vg=VG[r];
    const lines=[L(S.name,form+'!',vg.es[ei],vg.en[ei]),L(who,K[0],K[1],K[2])];
    const cnt=n===1?(en?'one':'uno'):n===2?(en?'two':'dos'):(en?'three or more':'tres o más'),end=n===1?'-imi':n===2?'-imu':'-imün';
    if(!S.flags.ctr1)lines.push(N('¡Te contesta! Su «-la-» quiere decir «no». Respóndele sin el -la-: con -a- (futuro) dile que SÍ se va a ir. Para uno -imi, para dos -imu, para tres o más -imün. Aquí son '+cnt+': '+end+'. Si aciertas, tu orden pega el doble.',
      'It talks back! Its "-la-" means "not". Answer without the -la-: with -a- (future) tell it that it WILL go. For one -imi, for two -imu, for three or more -imün. Here there are '+cnt+': '+end+'. Get it right and your command hits twice as hard.'));
    else if(!S.flags['ctrN'+n])lines.push(N('Son '+cnt+'. Sin -la-, con -a-: '+end+'.','There are '+cnt+'. No -la-, with -a-: '+end+'.'));
    say(lines,()=>{S.flags.ctr1=1;S.flags['ctrN'+n]=1;
      const hint=S.hints&&!S.hm,plain=t=>t.replace(/^[¡!]+|[!.]+$/g,''),opts=shuf([K[3]].concat(K[4])).map(o=>({m:o[0],g:hint?plain(en?o[2]:o[1]):'',v:o[0]}));
      opts.push({m:'—',g:en?'Let it be (your command lands at half strength)':'Dejarlo (tu orden pega a medias)',v:'_'});
      choose({m:K[0],es:'¿Qué le respondes?',en:'What do you answer?'},opts,v=>{
        if(v==='_'){B.cm=.5;B.ctrSkip=form+'!';try{return _res(r,kil,tg,ei)}finally{B.cm=0}}
        const good=v===K[3][0];track('contra: -a-, -la- y persona',good);
        if(good){sfx('ok');return say([L(S.name,v,K[3][1],K[3][2]),N('¡Contra! Tus palabras pegan el doble.','Counter! Your words hit twice as hard.')],()=>{B.cm=2;B.ctrSkip=form+'!';try{_res(r,kil,tg,ei)}finally{B.cm=0}})}
        sfx('bad');const w=K[4].find(o=>o[0]===v)||['','',''];
        say([L(S.name,v,w[1],w[2]),N(who+(coll&&n>1?' se ríen':' se ríe')+': no era eso. Era «'+K[3][0]+'» ('+K[3][1]+') Tu orden se pierde.',who+(coll&&n>1?' laugh':' laughs')+': that was not it. It was "'+K[3][0]+'" ('+K[3][2]+') Your command is lost.')],enemyPhase)},false,false)});
  }})();

/* the doubled command should not repeat the player's line that was already shown before the counter */
(function(){const _say=say;say=function(lines,cb){
  if(B&&B.ctrSkip&&Array.isArray(lines)){const k=lines.findIndex(l=>l&&l.who===S.name&&l.m===B.ctrSkip);if(k>=0){lines=lines.slice();lines.splice(k,1);B.ctrSkip=0}}
  return _say.call(this,lines,cb)}})();
