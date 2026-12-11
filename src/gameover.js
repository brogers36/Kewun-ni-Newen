/* ============================================================
   DEFEAT SCREEN (Dec 10, Brandon)
   Losing a fight now has weight but costs no progress: the battle freezes under a dark fade, a sting plays,
   «Newe ta newentuwelaymi...» (Te quedas sin fuerzas...), the answers that slipped away in that fight are listed,
   and the player chooses «Ka rupa weichayan» (fight again, at full strength) or «Inaltu kütral mew wiñotuan»
   (back to the fire, as before). Only weichafe mode still loses a quarter of the ngülliw. Arena losses keep their own flow.
   ============================================================ */
// remember how each fight began, so it can be fought again
(function(){const _sb=startBattle;startBattle=function(p,o){const r=_sb.apply(this,arguments);
  if(B&&!B._args)B._args={p:Array.isArray(p)?p.slice():p,o:o||{}};return r}})();
// remember the last question asked, so a missed answer can be shown with its question
(function(){const _ch=choose;choose=function(q){if(B&&mode==='battle'&&q&&typeof q==='object')B._lastQ=q;return _ch.apply(this,arguments)}})();
// collect the answers that slipped away during the fight (every quiz in the game says «La respuesta era: X.»)
(function(){const _say=say;say=function(lines,cb){
  if(B&&mode==='battle'&&Array.isArray(lines))for(const l of lines){const t=l&&typeof l.es==='string'?l.es:'';
    const mm=t.match(/La respuesta era: (.+?)\.(?:\s|$)/);if(mm){B.missed=B.missed||[];
      const q=B._lastQ,qt=q?String(q.m?GR(q.m):G(q)).replace(/^\(\d+\/\d+\)\s*/,''):'';
      if(!B.missed.some(x=>x.a===mm[1]))B.missed.push({q:qt.length>70?qt.slice(0,68)+'…':qt,a:mm[1]})}}
  return _say.apply(this,arguments)}})();

function goT(es,en){return G({es,en})}
function defeat(){
  if(B&&B.o&&B.o.arena)return arenaLose();
  const args=B&&B._args,missed=(B&&B.missed)||[],lost=S.hm?Math.floor(S.gold/4):0;S.gold-=lost;
  if(typeof playSong==='function')playSong(null);sfx('bad');active={kind:'gover',a:()=>{}};dlg.style.display='none';
  let el=document.getElementById('gover');if(!el){el=document.createElement('div');el.id='gover';document.body.appendChild(el)}
  const mw=missed.slice(0,6).map(w=>'<li>'+(w.q?'<span class="q">'+esc(w.q)+'</span> → ':'')+'<b>'+esc(GR(w.a))+'</b></li>').join('');
  el.innerHTML='<div class="gv"><div class="t1">'+esc(GR('Newe ta newentuwelaymi...'))+'</div><div class="t2">'+esc(goT('Te quedas sin fuerzas...','You have no strength left...'))+'</div>'+
    (missed.length?'<div class="ms"><div class="mh">'+esc(goT('Las respuestas que se te escaparon:','The answers that slipped away:'))+'</div><ul>'+mw+'</ul></div>':'')+
    (lost?'<div class="ls">'+esc(goT('Modo weichafe: pierdes ','Weichafe mode: you lose ')+numP(lost)+' ngülliw.')+'</div>':'')+
    '<div class="bt"><button class="opt" data-k="r"><span class="om">'+esc(GR('Ka rupa weichayan'))+'</span><span class="og">'+esc(goT('Reintentar la pelea','Fight again'))+'</span></button>'+
    '<button class="opt" data-k="k"><span class="om">'+esc(GR('Inaltu kütral mew wiñotuan'))+'</span><span class="og">'+esc(goT('Volver al kütral','Back to the fire'))+'</span></button></div></div>';
  el.style.display='flex';requestAnimationFrame(()=>el.classList.add('on'));
  const bs=[...el.querySelectorAll('button')];let sel=0;const mark=()=>bs.forEach((b,i)=>b.classList.toggle('sel',i===sel));mark();
  const done=k=>{removeEventListener('keydown',kd,true);el.classList.remove('on');el.style.display='none';active=null;
    S.curse=0;S.hp=maxHP();
    if(k==='r'&&args){S.sp=SPMAX;B=null;mode='map';startBattle(args.p,args.o);return}
    const gm=MAPS[CUR].region==='nagche'?'chuchu':MAPS[CUR].region==='pewenche'?'laku':MAPS[CUR].region==='williche'?'cheche':'kuku';
    playSong('intro');mode='map';B=null;const sv=S.save;AU.name=null;
    say([N('Tu '+gm+' te encuentra y te lleva junto al kütral.','Your '+gm+' finds you and carries you back to the fire.')],()=>loadMap(sv.map,sv.x,sv.y))};
  const kd=e=>{const k=e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','a','d','w','s'].includes(k)){sel=1-sel;mark()}
    else if(k==='Enter'||k===' '||k==='z'||k==='x'){done(bs[sel].dataset.k)}else if(k==='1')done('r');else if(k==='2')done('k');else return;
    e.preventDefault();e.stopPropagation()};
  addEventListener('keydown',kd,true);bs.forEach((b,i)=>b.onclick=e=>{e.stopPropagation();done(b.dataset.k)});
}
