/* ============================================================
   DEFEAT SCREEN (Dec 10, Brandon)
   Losing a fight now has weight but costs no progress: the battle freezes under a dark fade, a sting plays,
   «Newe ta newentuwelaimi...» (Te quedas sin fuerzas...), the answers that slipped away in that fight are listed,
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


/* the title-screen lettering for any text: blocky stepped capitals with the logo's colours, row by row from cream to
   ember red, a lighter left edge, a dark outline and drop shadow, and under it the ñimin band of red and white diamonds
   (one tile cut from the logo). Drawn at 1x on a canvas and shown scaled up with crisp pixels. */
const WOV_L=[[255,255,230],[255,255,230],[255,255,230],[255,255,170],[255,255,170],[255,255,170],[255,226,110],[255,226,110],[255,180,80],[255,180,80],[255,180,80],[255,126,70],[255,126,70],[255,126,70],[220,90,66],[220,90,66],[165,67,49]];
const WOV_D=[[255,255,230],[255,246,200],[255,246,200],[255,226,140],[255,226,140],[255,226,140],[255,196,80],[255,196,80],[250,150,50],[250,150,50],[250,150,50],[226,96,40],[226,96,40],[226,96,40],[190,60,36],[190,60,36],[142,45,27]];
const WOV_BAND=(()=>{const i=new Image();i.src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAJCAYAAAALpr0TAAAAV0lEQVR4XmM8oaLxn4EIwCjFJ4Sh8NatAwxqag4o2pnQDQMpumITBqaRAYpCmCIQQFcMV4isSOfIKgzFKG5EVgwCIA0wt6JYDRKEmYasCASI9jUjseEIAEPkL3sJSNHQAAAAAElFTkSuQmCC';return i})();
function wovenText(str,band){str=String(str).toUpperCase();
  const m=document.createElement('canvas').getContext('2d');const F='bold 22px ui-monospace,Menlo,Consolas,"DejaVu Sans Mono",monospace';m.font=F;
  const tw=Math.ceil(m.measureText(str).width)+8,th=30,c=document.createElement('canvas');c.width=tw;c.height=th;const g=c.getContext('2d');
  g.font=F;g.textBaseline='alphabetic';g.fillStyle='#fff';g.fillText(str,4,24);
  const src=g.getImageData(0,0,tw,th).data,on=(x,y)=>x>=0&&y>=0&&x<tw&&y<th&&src[(y*tw+x)*4+3]>110;
  let y0=th,y1=0;for(let y=0;y<th;y++)for(let x=0;x<tw;x++)if(on(x,y)){y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const W=tw+2,H=(y1-y0+1)+3+(band?12:0),out=document.createElement('canvas');out.width=W;out.height=H;const o=out.getContext('2d'),id=o.createImageData(W,H),d=id.data;
  const set=(x,y,r,gg,b)=>{if(x<0||y<0||x>=W||y>=H)return;const k=(y*W+x)*4;d[k]=r;d[k+1]=gg;d[k+2]=b;d[k+3]=255};
  const hh=y1-y0+1;
  for(let y=y0;y<=y1;y++)for(let x=0;x<tw;x++)if(on(x,y)){for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[1,1],[2,2],[1,2],[2,1]])if(!on(x+dx,y+dy))set(x+1+dx,y-y0+1+dy,40,10,10)}
  for(let y=y0;y<=y1;y++)for(let x=0;x<tw;x++)if(on(x,y)){const r=Math.min(16,Math.floor((y-y0)*17/hh)),C=on(x-1,y)?WOV_D[r]:WOV_L[r];set(x+1,y-y0+1,C[0],C[1],C[2])}
  o.putImageData(id,0,0);
  if(band&&WOV_BAND.complete&&WOV_BAND.naturalWidth){const by=H-10;for(let x=2;x<W-2;x+=10)o.drawImage(WOV_BAND,0,0,Math.min(10,W-2-x),9,x,by,Math.min(10,W-2-x),9)}
  return out}
function goT(es,en){return G({es,en})}
function defeat(){
  if(B&&B.o&&B.o.arena)return arenaLose();
  /* Dec 17 (QA, Brandon): in the five-form final fight, a loss can be picked up at the form where it happened */
  const ngF=(()=>{if(!B||!B.o||!B.o.final)return 0;const b=B.en.find(e=>/^ngoyman\d$/.test(e.t));const n=b?+b.t.slice(7):0;return n>1?n:0})();
  const args=B&&B._args,missed=(B&&B.missed)||[],lost=S.hm?Math.floor(S.gold/4):0;S.gold-=lost;
  /* Dec 16 (playtest feedback: too much grinding before a boss). Every loss to the same boss takes 10% off its newen for
     the next tries, up to 30%, so a stuck player can get through by trying again (not in weichafe mode). */
  let ease=0;if(B&&!S.hm){const bt=[...new Set(B.en.filter(e=>ET[e.t]&&ET[e.t].boss).map(e=>e.t))];if(bt.length){S.bossLoss=S.bossLoss||{};for(const t of bt){const n=Math.min(3,(S.bossLoss[t]||0)+1);if(n>(S.bossLoss[t]||0))ease=n;S.bossLoss[t]=n}}}
  if(typeof playSong==='function')playSong(null);sfx('bad');active={kind:'gover',a:()=>{}};if(B)B.pops=[];dlg.style.display='none';
  let el=document.getElementById('gover');if(!el){el=document.createElement('div');el.id='gover';document.body.appendChild(el)}
  const mw=missed.slice(0,6).map(w=>'<li>'+(w.q?'<span class="q">'+esc(w.q)+'</span> → ':'')+'<b>'+esc(GR(w.a))+'</b></li>').join('');
  el.innerHTML='<div class="gv"><div class="t1"></div><div class="t2">'+esc(goT('Te quedas sin fuerzas...','You have no strength left...'))+'</div>'+
    (missed.length?'<div class="ms"><div class="mh">'+esc(goT('Las respuestas que se te escaparon:','The answers that slipped away:'))+'</div><ul>'+mw+'</ul></div>':'')+
    (B&&B.teleKO&&S.runes.includes('kil')&&S.roots.includes('küpa')?'<div class="ls">'+esc(goT('Consejo: cuando el jefe junta fuerza para lanzarse, «küpakilnge» lo frena ese turno.','Tip: when the boss gathers strength to lunge, «küpakilnge» stops it that turn.'))+'</div>':'')+
    (ease?'<div class="ls">'+esc(goT('Tu esfuerzo no se pierde: este wekufü tendrá '+(ease*10)+'% menos newen la próxima vez.','Your effort is not wasted: this wekufü will have '+(ease*10)+'% less newen next time.'))+'</div>':'')+(lost?'<div class="ls">'+esc(goT('Modo weichafe: pierdes ','Weichafe mode: you lose ')+numP(lost)+' ngülliw.')+'</div>':'')+
    '<div class="bt"><button class="opt" data-k="r"><span class="om">'+esc(GR('Ka rupa weichayan'))+'</span><span class="og">'+esc(goT('Reintentar la pelea','Fight again'))+'</span></button>'+
    (ngF?'<button class="opt" data-k="f"><span class="om">'+esc(GR('Wiñoweichayan chew ñi lan mew'))+'</span><span class="og">'+esc(goT('Seguir desde esta forma ('+ngF+' de 5)','Continue from this form ('+ngF+' of 5)'))+'</span></button>':'')+
    '<button class="opt" data-k="k"><span class="om">'+esc(GR('Inaltu kütral mew wiñotuan'))+'</span><span class="og">'+esc(goT('Volver al kütral','Back to the fire'))+'</span></button></div></div>';
  {const t1=el.querySelector('.t1'),cv=wovenText(GR('Newe ta newentuwelaimi...'),true);cv.className='wov';cv.setAttribute('role','img');cv.setAttribute('aria-label',GR('Newe ta newentuwelaimi...'));
    cv.style.width='min(88vw,'+Math.round(cv.width*2.4)+'px)';t1.appendChild(cv)}
  el.style.display='flex';requestAnimationFrame(()=>el.classList.add('on'));
  const bs=[...el.querySelectorAll('button')];let sel=ngF?1:0;const mark=()=>bs.forEach((b,i)=>b.classList.toggle('sel',i===sel));mark();
  const done=k=>{removeEventListener('keydown',kd,true);el.classList.remove('on');el.style.display='none';active=null;
    S.curse=0;S.hp=maxHP();
    if(k==='f'&&args&&ngF){S.sp=SPMAX;B=null;mode='map';startBattle(args.p,args.o);active=null;dlg.style.display='none';menu.style.display='none';
      setTimeout(()=>say([N('Vuelves a enfrentarlo donde caíste.','You face it again where you fell.')],()=>ngoyStage(ngF)),300);return}
    if(k==='r'&&args){S.sp=SPMAX;window.LK_RESUME=typeof lkResumeForm==='function'?lkResumeForm():0;B=null;mode='map';if(args.o&&!args.o.final&&!args.o.chain)args.o._retry=1;startBattle(args.p,args.o);return}
    const gm=MAPS[CUR].region==='nagche'?'chuchu':MAPS[CUR].region==='pewenche'?'laku':MAPS[CUR].region==='williche'?'cheche':'kuku';
    playSong('intro');mode='map';B=null;const sv=S.save;AU.name=null;
    say([N('Tu '+gm+' te encuentra y te lleva junto al kütral.','Your '+gm+' finds you and carries you back to the fire.')],()=>loadMap(sv.map,sv.x,sv.y))};
  /* Dec 10 (Brandon's bug): the tap that advanced the last battle line ended (its click) on top of the new screen and chose
     «Volver al kütral» before the screen had even faded in. Now nothing counts for the first second, and a tap counts only
     if the finger came down on that button after the screen was up. */
  const t0=performance.now(),ready=()=>performance.now()-t0>1000;
  const kd=e=>{const k=e.key;if(!ready()){e.preventDefault();e.stopPropagation();return}if(['ArrowRight','ArrowDown','d','s'].includes(k)){sel=(sel+1)%bs.length;mark()}else if(['ArrowLeft','ArrowUp','a','w'].includes(k)){sel=(sel+bs.length-1)%bs.length;mark()}
    else if(k==='Enter'||k===' '||k==='z'||k==='x'){done(bs[sel].dataset.k)}else if(k>='1'&&k<=String(bs.length))done(bs[+k-1].dataset.k);else return;
    e.preventDefault();e.stopPropagation()};
  addEventListener('keydown',kd,true);if(active&&active.kind==='gover')active.a=()=>{if(ready())done(bs[sel].dataset.k)};   /* the touch A button picks the highlighted one */bs.forEach((b,i)=>{b.addEventListener('pointerdown',()=>{b._pd=performance.now()});b.onclick=e=>{e.stopPropagation();if(!ready()||!b._pd||b._pd-t0<1000)return;done(b.dataset.k)}});
}
