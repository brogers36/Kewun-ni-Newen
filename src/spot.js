/* Dec 17 (beta feedback, Pokémon-style): a spotlight that dims the screen around the one button the player should
   press now, with a short label saying what it does. In the kuku's first fight it is also locked: only that button
   answers (mouse, touch or keys) until it is pressed. Later "first time" tips only highlight, never lock.
   spotNext(match,label,lock): the next menu opened (choose) puts its spotlight on the option that match(opt) accepts,
   or, when match is a string, on the battle-row button whose text starts with it.
   spotOn(target,label): a spotlight on an element (or a rect function) right now, used by the kuku's screen tour.
   Settings: S.spotOff turns all of it off. */
let SPOT=null,SPOTQ=null;
function spotEnabled(){return !(S&&S.spotOff)}
function spotTxt(l){if(!l)return'';if(typeof l==='string')return l;const g=S&&S.gloss;return g==='en'?l.en:(g==='pt'&&typeof __pt==='function'?__pt(l.es):l.es)}
function spotNext(match,label,lock){if(!spotEnabled())return;SPOTQ={match,label,lock:!!lock}}
function spotRect(t){if(!t)return null;if(typeof t==='function')return t();const el=typeof t==='string'?$(t):t;if(!el||!el.isConnected)return null;
  const r=el.getBoundingClientRect();if(!r.width||!r.height)return null;
  for(let p=el;p&&p!==document.body;p=p.parentElement){const cs=getComputedStyle(p);if(cs.display==='none'||cs.visibility==='hidden')return null}
  return r}
function spotOff(){if(SPOT){SPOT.d.remove();document.body.classList.remove('spoton','spotlock');SPOT=null}}
function spotOn(target,label,opt){spotOff();if(!spotEnabled())return;opt=opt||{};
  const d=document.createElement('div');d.id='spot';d.innerHTML='<div class="sdim"></div><div class="sdim"></div><div class="sdim"></div><div class="sdim"></div><div class="sbox"></div><div class="slab"></div><div class="shand">👆</div>';
  d.querySelector('.slab').textContent=spotTxt(label);document.body.appendChild(d);
  SPOT={target,d,lock:!!opt.lock,el:typeof target==='object'&&target.nodeType?target:null,keep:!!opt.keep,miss:0};
  document.body.classList.add('spoton');if(SPOT.lock)document.body.classList.add('spotlock');spotPos()}
function spotPos(){if(!SPOT)return;const r=spotRect(SPOT.target),d=SPOT.d,bx=d.querySelector('.sbox'),lb=d.querySelector('.slab'),hd=d.querySelector('.shand');
  if(!r){if(!SPOT.keep&&++SPOT.miss>3)return spotOff();d.style.display='none';return requestAnimationFrame(spotPos)}
  SPOT.miss=0;d.style.display='block';const pad=4;
  Object.assign(bx.style,{left:(r.left-pad)+'px',top:(r.top-pad)+'px',width:(r.width+pad*2)+'px',height:(r.height+pad*2)+'px'});
  {const x0=r.left-pad,y0=r.top-pad,x1=r.right+pad,y1=r.bottom+pad,dm=d.querySelectorAll('.sdim');   // four dark panes around the hole
   const set=(e,l,t,w,h)=>Object.assign(e.style,{left:l+'px',top:t+'px',width:Math.max(0,w)+'px',height:Math.max(0,h)+'px'});
   set(dm[0],0,0,innerWidth,y0);set(dm[1],0,y1,innerWidth,innerHeight-y1);set(dm[2],0,y0,x0,y1-y0);set(dm[3],x1,y0,innerWidth-x1,y1-y0)}
  const W=innerWidth,H=innerHeight,lw=Math.min(280,W*.42);lb.style.maxWidth=lw+'px';
  const lh=lb.offsetHeight||30,lwr=lb.offsetWidth||lw;let lx=r.left+r.width/2-lwr/2;lx=Math.max(6,Math.min(W-lwr-6,lx));
  let ly=r.top-lh-14;if(ly<6)ly=r.bottom+14;if(ly+lh>H-6)ly=Math.max(6,r.top+r.height/2-lh/2),lx=r.left-lwr-16<6?Math.min(W-lwr-6,r.right+16):r.left-lwr-16;
  Object.assign(lb.style,{left:lx+'px',top:ly+'px'});
  Object.assign(hd.style,{left:(r.left+r.width*.7)+'px',top:(r.top+r.height*.55)+'px'});
  requestAnimationFrame(spotPos)}
/* called by choose() once its options exist (and again after the battle row of buttons is built) */
function spotApply(opts,btns,setIdx){const q=SPOTQ;if(!q)return;
  let el=null;
  if(typeof q.match==='function'){const k=opts.findIndex(q.match);if(k<0)return;el=btns[k];if(setIdx)setIdx(k)}
  else{el=[...menu.querySelectorAll('.bchips button')].find(b=>b.textContent.trim().indexOf(q.match)===0);if(!el)return}
  SPOTQ=null;spotOn(el,q.label,{lock:q.lock});
  if(q.lock&&active&&active.kind==='menu'){const A=active;   // keys: A / Z presses the lit button; arrows, B and the row keys do nothing
    A.a=()=>{if(!el.isConnected)return;const n=performance.now();if(!A.ok(n))return;el._pd=n;el.click()};A.mv=()=>{};A.b=()=>{};A.bkeys=()=>true}}
/* while locked, taps on any other button of the menu are swallowed */
(function(){const m=typeof menu!=='undefined'&&menu;if(!m)return;
  m.addEventListener('click',e=>{if(!SPOT||!SPOT.lock||!SPOT.el)return;const b=e.target.closest('button');if(b&&b!==SPOT.el&&!SPOT.el.contains(b)){e.stopPropagation();e.preventDefault();if(typeof sfx==='function')sfx('bad')}},true);
  m.addEventListener('mouseover',e=>{if(SPOT&&SPOT.lock&&SPOT.el&&e.target.closest('button')&&!SPOT.el.contains(e.target))e.stopPropagation()},true)})();
/* the HUD hearts are drawn on the canvas: their box, as a share of the canvas */
function spotHearts(){const c=$('cv');if(!c)return null;const r=c.getBoundingClientRect();if(typeof mode!=='undefined'&&mode==='battle')return{left:r.left+r.width*.77,top:r.top+r.height*.015,width:r.width*.22,height:r.height*.19,right:r.left+r.width*.99,bottom:r.top+r.height*.205};
  return{left:r.left+r.width*.765,top:r.top+r.height*.008,width:r.width*.225,height:r.height*.075,right:r.left+r.width*.99,bottom:r.top+r.height*.083}}
