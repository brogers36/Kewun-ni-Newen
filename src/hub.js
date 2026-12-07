/* ============================================================
   KIMELTUN HUB (Dec 7): every learning tool one tap away.
   A book button sits beside the menu button on the map and in battle (when a
   choice is on screen). It opens one panel of tiles: Sonidos, Chillka, Dungun,
   Wiñochillkatun (with the number of words waiting), the family tree, the
   Kimün test, the wekufü chillka and the report, plus quick chips for the gloss
   language and the grafemario. In battle only the look-up tiles work; the battle
   menu is set aside and put back exactly as it was when the panel closes.
   ============================================================ */
let HUB=null;   // {back, sv}: sv holds the battle menu set aside while the panel is open
function hubCan(){
  if(mode==='map')return !active;
  if(mode==='battle')return !!(active&&active.kind==='menu'&&B&&!(B.defA&&!B.defA.done));
  return false}
function hubBadge(){return missList().length}
function hubTiles(){
  const en=enL(),bat=mode==='battle',n=hubBadge(),b=Object.keys(S.beaten||{}).length,kt=(S.ktests||[]).length;
  const t=[
    {k:'snd',m:'Sonidos',g:en?'How the letters sound':'Cómo suenan las letras'},
    {k:'book',m:'Chillka',g:en?'Your book of words':'Tu libro de palabras'},
    {k:'words',m:'Dungun',g:en?'Words learned':'Palabras aprendidas'},
    {k:'rev',m:'Wiñochillkatun',g:n?(en?'Review: '+n+' waiting':'Repaso: '+n+' pendientes'):(en?'Review':'Repaso'),badge:n,dis:bat},
    {k:'test',m:'Kimün test'+(kt?' · '+kt:''),g:en?'See how much you are learning':'Mira cuánto estás aprendiendo',dis:bat},
    {k:'best',m:'Wekufü chillka · '+b,g:en?'The wekufü you have beaten':'Los wekufü que has vencido',dis:bat},
    {k:'rep',m:en?'Report':'Informe',g:en?'For you or your teacher':'Para ti o tu profe',dis:bat}];
  if(S.flags.kinTree)t.splice(4,0,{k:'kin',m:'Kuyfi lawal ñi pu che',g:en?'The family tree':'El árbol de la familia',dis:bat});
  return t}
function hubSave(){   // battle: set the menu (and the line above it) aside, nodes and handlers intact
  const pe=menu.querySelector('.p'),le=menu.querySelector('.list');
  const q=s=>{const e=dlg.querySelector(s);return e?[e.textContent,e.style.display]:null};
  return {pe:[...pe.childNodes],le:[...le.childNodes],one:le.classList.contains('one'),st:le.scrollTop,act:active,
    dl:dlg.style.display,dw:q('.who'),dm:q('.m'),dg:q('.g')}}
function hubRestore(sv){
  const pe=menu.querySelector('.p'),le=menu.querySelector('.list');
  pe.replaceChildren(...sv.pe);le.replaceChildren(...sv.le);le.classList.toggle('one',sv.one);menu.style.display='flex';le.scrollTop=sv.st;
  for(const [s,v] of [['.who',sv.dw],['.m',sv.dm],['.g',sv.dg]]){const e=dlg.querySelector(s);if(e&&v){e.textContent=v[0];e.style.display=v[1]}}
  dlg.style.display=sv.dl;active=sv.act}
function openHub(back){
  if(!HUB){HUB={back:back||null,sv:null};if(mode==='battle'){HUB.sv=hubSave();menu.style.display='none'}}
  else if(back!==undefined)HUB.back=back;
  hubShow()}
function hubHide(){const p=$('hubp');if(p)p.style.display='none'}
function hubClose(){hubHide();const h=HUB;HUB=null;active=null;sfx('move');
  if(h&&h.sv)hubRestore(h.sv);else if(h&&h.back)h.back()}
function hubShow(){
  let p=$('hubp');if(!p){p=document.createElement('div');p.id='hubp';p.className='box';dlg.parentNode.appendChild(p)}
  const en=enL(),bat=mode==='battle',T=hubTiles();
  const chip=(a,v,on,txt)=>'<button class="hc'+(on?' on':'')+'" data-'+a+'="'+v+'">'+esc(txt)+'</button>';
  p.innerHTML='<div class="hh"><b>Kimeltun</b><span>'+esc(en?'Learning':'Aprender')+'</span><button class="opt hx">'+esc(en?'Close':'Cerrar')+'</button></div>'
    +'<div class="hrow"><span>'+esc(en?'Gloss':'Glosa')+'</span>'+chip('l','es',S.gloss==='es','ES')+chip('l','en',S.gloss==='en','EN')+chip('l','pt',S.gloss==='pt','PT')
    +'<span class="hs">'+esc('Grafemario')+'</span>'+['u','a','r'].map(g=>chip('g',g,GRAF===g,GRAF_NAME[g])).join('')+'</div>'
    +(bat?'<div class="hn">'+esc(en?'In battle you can look things up; the rest waits until the fight is over.':'En la pelea puedes consultar; lo demás espera a que termine.')+'</div>':'')
    +'<div class="sc"><div class="tg">'+T.map((t,i)=>'<button class="tile'+(t.dis?' dis':'')+'" data-i="'+i+'"'+(t.dis?' disabled':'')+'><b>'+esc(GR(t.m))+'</b><i>'+esc(t.g)+'</i>'+(t.badge?'<em class="bd'+(typeof kchDue==='function'&&kchDue()?' hot':'')+'">'+t.badge+'</em>':'')+'</button>').join('')+'</div></div>';
  p.style.display='flex';
  const tiles=[...p.querySelectorAll('.tile')];let idx=T.findIndex(t=>!t.dis);if(idx<0)idx=0;
  const hl=()=>tiles.forEach((b,k)=>b.classList.toggle('sel',k===idx));hl();
  const pick=k=>{const t=T[k];if(!t||t.dis)return;sfx('ok');hubHide();active=null;hubGo(t.k)};
  tiles.forEach((b,k)=>{b.onclick=e=>{e.stopPropagation();pick(k)};b.onmouseenter=()=>{if(!T[k].dis){idx=k;hl()}}});
  p.querySelector('.hx').onclick=e=>{e.stopPropagation();hubClose()};
  p.querySelectorAll('[data-l]').forEach(b=>b.onclick=e=>{e.stopPropagation();hubLang(b.dataset.l);sfx('move');hubShow()});
  p.querySelectorAll('[data-g]').forEach(b=>b.onclick=e=>{e.stopPropagation();setGraf(b.dataset.g);sfx('move');hubShow()});
  active={kind:'hub',a(){pick(idx)},b(){hubClose()},
    mv(d){let n=idx;for(let s=0;s<T.length;s++){n=(n+d+T.length)%T.length;if(!T[n].dis)break}idx=n;sfx('move');hl();tiles[idx].scrollIntoView({block:'nearest'})}}}
function hubLang(l){S.gloss=l;LANG=l;try{localStorage.setItem('kw_gloss',l)}catch(_){}persist();if(typeof updLang==='function')updLang()}
function hubGo(k){
  const re=()=>hubShow();
  if(k==='snd')openSounds(re);
  else if(k==='book')openBook(re);
  else if(k==='words')showWords(re);
  else if(k==='rev'){HUB=null;practice(()=>{})}       // the review runs on its own and returns to the map
  else if(k==='kin')kinTreeShow(null,re);
  else if(k==='test')kimunTestPick(null,re);
  else if(k==='best')openBestiary(re);
  else if(k==='rep')openReport(re);
  else re()}
function hubBtnSync(){const b=$('lbtn');if(!b)return;const v=hubCan()?'visible':'hidden';if(b.style.visibility!==v)b.style.visibility=v;
  b.classList.toggle('bt',mode==='battle');const n=S?hubBadge():0,d=b.querySelector('em');if(d){const t=n?String(n):'';if(d.textContent!==t)d.textContent=t;d.style.display=n?'':'none'}}
(function(){const go=e=>{e.preventDefault();e.stopPropagation();if(typeof auInit==='function')auInit();if(hubCan())openHub()};
  const b=$('lbtn');if(b)b.addEventListener('pointerdown',go);const pl=$('pL');if(pl)pl.addEventListener('pointerdown',go);
  addEventListener('keydown',e=>{if((e.key==='l'||e.key==='L')&&!e.repeat&&hubCan()){e.preventDefault();openHub()}})})();
