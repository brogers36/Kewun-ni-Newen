/* ============================================================
   THE WALL OF WORDS (Ti Fütra Ngoymatulfe's hall, g_ngoyman)
   A wall of carved stones closes the hall in front of the boss. Touching it starts the great grammar review:
   one question from every speaking stone of the game (verb endings, -la-, -a-, tañi/tami/ñi, kinship, question words,
   numbers, plurals, commands...). Once every answer is right the wall crumbles and the way to the boss opens.
   Normal mode: a wrong answer just asks again. Weichafe mode: every wrong answer takes a heart (4 hp, never below 1),
   and from the first question on the fog seals the stairs and items cannot be used outside battle, so nobody can
   recover before the fight.
   ============================================================ */
const NGW_SETS=['conj','neg','negfut','poss','kin','plur','quest','num2','du','fe','fu','kead','dirmo','rke','ngoyst'];
function ngwQuestions(){const out=[];for(const k of NGW_SETS){const st=STONES[k];if(!st||!st.qs||!st.qs.length)continue;
    const pool=S.hm&&st.hq?st.qs.concat([st.hq]):st.qs;out.push(pool[rnd(pool.length)])}
  for(let a=out.length-1;a>0;a--){const b=rnd(a+1);[out[a],out[b]]=[out[b],out[a]]}return out}
function ngwOpen(anim){const row=9,xs=[];for(let x=0;x<M.w;x++)if(grid[row][x]==='E')xs.push(x);
  if(!anim){for(const x of xs)grid[row][x]=M.floor;return}
  const mid=(M.w-1)/2;xs.sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid));   // it crumbles from the middle outward
  xs.forEach((x,i)=>setTimeout(()=>{if(CUR!=='g_ngoyman')return;grid[row][x]=M.floor;sfx(i%2?'drag':'hit');if(i===xs.length-1)sfx('shatter')},120*i+200))}
function ngwLockStairs(){const st=MAPS.g_ngoyman.stairs;if(S.flags.ngw_lock){st.req='ngw_never';st.reqMsg=[N('La niebla se cerró sobre la escalera detrás de ti. Ya no hay vuelta atrás.','The fog has closed over the stairs behind you. There is no turning back now.')]}else{delete st.req;delete st.reqMsg}}
function ngwCur(){return ngwCur.q}
function ngWallBump(){say([N('Una muralla de piedras talladas cierra la sala de lado a lado. Cada piedra tiene palabras escritas en mapudungun.','A wall of carved stones closes the hall from side to side. Every stone has words written in Mapudungun.')])}
function ngWall(){
  if(S.flags.ngwall)return;
  const qs=ngwQuestions();let miss=0;
  const intro=[L('Kura','Kimimi tami dungun? Ti Fütra Ngoymatulfe ngoymalfi kom dungun.','¿Todavía sabes tu idioma? Ti Fütra Ngoymatulfe hace olvidar todas las palabras.','Do you still know your language? Ti Fütra Ngoymatulfe makes every word forgotten.'),
    N('La muralla te pregunta todo lo que aprendiste en el camino: '+qs.length+' preguntas. Si las respondes todas, se derrumba.','The wall asks you everything you learned on the road: '+qs.length+' questions. Answer them all and it will fall.')];
  if(S.hm)intro.push(N('Eres weichafe: cada respuesta equivocada te quitará un piwke, y desde ahora la niebla no te dejará recuperarte ni volver atrás antes de la pelea.','You are a weichafe: every wrong answer will take one piwke, and from now on the fog will not let you recover or turn back before the fight.'));
  say(intro,()=>{if(S.hm){S.flags.ngw_lock=1;ngwLockStairs();persist()}ask(0)});
  function ask(i){
    if(i>=qs.length){S.flags.ngwall=1;S.xp+=12;persist();ngwOpen(true);sfx('lvl');
      return say([praise(),L('Kura','Feley! Ngoymalaimi tami dungun.','¡Muy bien! No olvidaste tu idioma.','Well done! You did not forget your language.'),
        N('Las piedras se agrietan, una tras otra, y la muralla se viene abajo. Más allá, en el centro de la sala, la niebla respira. +12 kimün.','The stones crack, one after another, and the wall comes down. Beyond it, in the middle of the hall, the fog breathes. +12 kimün.')],()=>{if(S.xp>=xpNeed())levelUpCheck()})}
    const q=qs[i];ngwCur.q=q;
    choose(q.q,q.o.map(o=>({m:o,v:o})).concat(S.hm?[]:[{m:'Chillka',g:S.gloss==='en'?'Check the book':'Consultar el libro',v:'_book'}]),v=>{
      if(v==='_book')return openBook(()=>ask(i));
      if(trk('kura (muralla)',v,q)){sfx('ok');ask(i+1);return}
      sfx('bad');miss++;
      if(S.hm){S.hp=Math.max(1,S.hp-4);persist();return say([L('Kura','Feyngelay...','Eso no...','Not that...'),N('La muralla te devuelve el golpe: pierdes un piwke. ('+(i+1)+' de '+qs.length+')','The wall strikes back: you lose one piwke. ('+(i+1)+' of '+qs.length+')')],()=>ask(i))}
      say([L('Kura','Feyngelay...','Eso no...','Not that...'),N('Piénsalo otra vez. ('+(i+1)+' de '+qs.length+')','Think again. ('+(i+1)+' of '+qs.length+')')],()=>ask(i))},false,false)}
}
(function(){const _lm=loadMap;loadMap=function(id){const r=_lm.apply(this,arguments);if(id==='g_ngoyman'){ngwLockStairs();if(S.flags.ngwall)ngwOpen(false);
    else if(P.y<=9){P.x=P.fx=8;P.y=P.fy=10}}   /* saves made in this hall before the wall existed (or on its line) come back in front of it */
    return r};
  const _sb=startBattle;startBattle=function(party,o){if(o&&o.final&&S.flags.ngw_lock){delete S.flags.ngw_lock;ngwLockStairs()}return _sb.apply(this,arguments)}})();
