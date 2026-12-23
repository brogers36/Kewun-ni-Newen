/* ============================================================
   NUMERALS, TEXT, UI
   ============================================================ */
const UN=['','kiñe','epu','küla','meli','kechu','kayu','regle','pura','aylla'];
function numW(n){
  if(n<=0)return'0';
  if(n<10)return UN[n];
  if(n<100){const t=Math.floor(n/10),u=n%10;return (t>1?UN[t]+' ':'')+'mari'+(u?' '+UN[u]:'')}
  if(n<1000){const h=Math.floor(n/100),r=n%100;return (h>1?UN[h]+' ':'')+'pataka'+(r?' '+numW(r):'')}
  return String(n);
}
const numP=n=>numW(n)+' ('+n+')';
const L=(who,m,es,en)=>({who,m,es,en});
const N=(es,en)=>({es,en});
const PRAISE=[{m:'Kümey!',es:'¡Bien!',en:'Good!'},{m:'Tuteley!',es:'¡Muy bien hecho!',en:'Well done!'}];
let praiseI=0;const praise=()=>{const p=PRAISE[praiseI++%2];return L('',p.m,p.es,p.en)};
const dlg=$('dlg'),menu=$('menu'),hud=$('hud'),banner=$('banner');
let TALKER=null;
const WHOLOOK={Kuku:'kuku',Lonko:'lonko',Machi:'machi',Papay:'kuku'};
const PORT={};
function portraitFor(l){
  if(!l.who||typeof ctCharSpriteBig!=='function'||!S)return null;
  let look=null,tn,ey,hr;
  if(S.name&&(l.who===S.name||l.who.indexOf(S.name+' ñi ')===0)){look=heroLook()}
  else if(WHOLOOK[l.who]&&(!TALKER||TALKER.look!==WHOLOOK[l.who])){look=WHOLOOK[l.who]}
  else if(TALKER&&TALKER.kind==='npc'&&typeof LOOKS!=='undefined'&&LOOKS[TALKER.look]){look=TALKER.look;tn=TALKER.tn;ey=TALKER.ey2;hr=TALKER.hr2}
  if(!look||!LOOKS[look])return null;
  const key=look+':'+tn+ey+hr;if(PORT[key])return PORT[key];
  const raw=ctCharSpriteRaw(look,'down',0,false,tn,ey,hr),big=repaintSmall(scale2xCanvas(raw),{amp:.95,capG:9,capP:5,lift:.16,sh:.7});
  const [cv,c]=mk(44,40);const g=c.createLinearGradient(0,0,0,40);g.addColorStop(0,'#5a6a9e');g.addColorStop(1,'#1a2250');c.fillStyle=g;c.fillRect(0,0,44,40);
  c.fillStyle='rgba(255,230,160,.10)';c.beginPath();c.ellipse(16,12,18,14,0,0,6.283);c.fill();
  c.drawImage(big,0,0,big.width,40,(44-big.width)/2,2,big.width,40);
  return PORT[key]=cv}
function say(lines,cb){
  lines=lines.filter(Boolean);
  if(!lines.length){active=null;cb&&cb();return}
  let i=0;
  const show=()=>{const l=lines[i];
    const w=dlg.querySelector('.who'),m=dlg.querySelector('.m'),g=dlg.querySelector('.g'),pc=dlg.querySelector('.por');
    const pt=portraitFor(l);if(pt&&pc){pc.width=pt.width;pc.height=pt.height;pc.getContext('2d').drawImage(pt,0,0);dlg.classList.add('hasp')}else dlg.classList.remove('hasp');
    w.textContent=l.who||'';w.style.display=l.who?'':'none';
    m.textContent=GR(l.m)||'';m.style.display=l.m?'':'none';
    const dw0=desgWords(l.m);if(dw0.length)desgWrap(m,l.m,dw0);   // Dec 7: tap a word in the line for its breakdown
    const full=G(l),hid=!!(S&&S.nogloss&&l.m&&full);g.textContent=hid?'':full;g.style.display=full&&!hid?'':'none';
    let rv=dlg.querySelector('.rv');if(!rv){rv=document.createElement('button');rv.className='rv';rv.textContent='?';dlg.appendChild(rv)}
    rv.style.display=hid?'':'none';rv.onclick=e=>{e.stopPropagation();g.textContent=full;g.style.display='';rv.style.display='none';S.peek=(S.peek||0)+1};
    let ds=dlg.querySelector('.ds');if(!ds){ds=document.createElement('button');ds.className='ds';ds.textContent='÷';dlg.appendChild(ds)}
    const dw=dw0;ds.style.display=dw.length?'':'none';ds.title=LANG==='es'?'Desglose de palabras':'Word breakdown';ds.onclick=e=>{e.stopPropagation();if(active&&active.kind==='desg')active.a();else desgOpen(dw)};
    dlg.classList.toggle('hasds',dw.length>0);dlg.classList.toggle('hasrv',hid);   // Dec 7: keep the ÷ and ? buttons off the words
    dlg.style.display='block';SAYT=performance.now();if(l.fx)l.fx();
    if(S&&S.autoAdv){const me=act,k=i,txt=(l.m||'')+' '+(full||''),ms=(S.autoAdv===2?700:1400)+txt.length*(S.autoAdv===2?28:50);
      setTimeout(()=>{if(active===me&&i===k&&dlg.style.display!=='none')me.a()},ms)}
    else if(l.auto){const me=act,k=i,txt=G(l)||l.m||'',sp=[1,.6,.35][S&&S.bspd||0],ms=(typeof B!=='undefined'&&B&&B.skipT)?220:Math.min(5000,900+txt.length*32)*sp;   // Dec 18: battle text speed (S.bspd), and a tap skips the rest of the turn's routine lines   // Dec 8: routine battle lines (your command, its effect, the enemies' hits) go by on their own; a tap still skips
      setTimeout(()=>{if(active===me&&i===k&&dlg.style.display!=='none')me.a(1)},ms)}};
  const act=active={kind:'say',a(byTimer){if(!byTimer&&lines[i]&&lines[i].auto&&typeof B!=='undefined'&&B&&typeof mode!=='undefined'&&mode==='battle')B.skipT=1;SAYADV=performance.now();i++;if(i>=lines.length){dlg.style.display='none';active=null;cb&&cb()}else{sfx('move');show()}},b(){this.a()}};
  show();
}
let SAYT=0,SAYADV=0;   // SAYADV: when the player last moved a dialogue on (tap, A, Z or Enter)
/* word breakdown: approved rows of docs/Kewun_desglose.xlsx (src/desglose.js); the master build also shows unreviewed ones with ⚠ */
function desgWords(m){if(!m||typeof DESG==='undefined')return[];const out=[],seen=new Set();
  let prev='';
  for(const t of String(m).split(/\s+/)){let k=t.toLowerCase().replace(/^[^\p{L}']+|[^\p{L}']+$/gu,'');let d=DESG[k];const pv=prev;prev=k;
    if(!d||seen.has(k)||(d.p.length<2&&!d.k)||!(d.ok||window.KEWUN_MASTER))continue;
    const L=d.p.length;   // a verb in -n right after a possessive or a demonstrative is a verbal noun (ñi mülen, taiñ mapuchengen, tüfachi awkantun)
    if(DESG_VN.has(pv)&&L>=2&&/^(ü?n|en)$/.test(d.p[L-1])){d=Object.assign({},d,{vn:pv,m:d.m.slice(0,-1).concat([['nominalizador (-n)','nominalizer (-n)']])});k+=' '+pv}
    seen.add(k);out.push([t.replace(/[¡!¿?.,;:«»"“”()…]/g,''),d])}return out}
function desgWrap(el,raw,dw){const a=String(raw).split(/(\s+)/),b=String(GR(raw)).split(/(\s+)/);if(a.length!==b.length)return;
  const by=new Map(dw.map(x=>[x[0],x]));el.textContent='';
  a.forEach((t,i)=>{const k=t.replace(/[¡!¿?.,;:«»"“”()…]/g,''),hit=by.get(k);
    if(!hit){el.appendChild(document.createTextNode(b[i]));return}
    const sp=document.createElement('span');sp.className='dwk';sp.textContent=b[i];
    sp.onclick=e=>{e.stopPropagation();if(active&&active.kind==='desg')active.a();else desgOpen([hit])};el.appendChild(sp)})}
const DESG_VN=new Set(['ñi','tañi','tami','taiñ','tayiñ','tamün','tamu','tayu','taiyu','iñ','mi','mün','ñingu','ñingün','tüfachi','fachi','feychi'])
function desgOpen(list){let pn=$('desgp');if(!pn){pn=document.createElement('div');pn.id='desgp';pn.className='box';dlg.parentNode.appendChild(pn)}
  const en=LANG!=='es',h=[];
  for(const [w,d] of list){const gl=[d.r[en?1:0]].concat(d.m.map(x=>x[en?1:0]));
    const k=d.k,pt=typeof ptOn==='function'&&ptOn();   // compound or reduplicated root: the root piece shows its parts joined by +, and a line names the kind
    const rt=k?(k.t==='r'?(en?'reduplicated root':pt?'raiz reduplicada':'raíz reduplicada'):k.t==='d'?(en?'derived stem':pt?'tema derivado':'tema derivado'):(en?'compound root':pt?'raiz composta':'raíz compuesta')):'';
    h.push('<div class="dw"><b>'+esc(GR(w))+(d.ok?'':' <span class="dwarn">⚠</span>')+'</b><div class="dilg">'+d.p.map((p,i)=>'<span'+(i||!k?'':' class="dk"')+'><em>'+(i?'-':'')+esc(GR(i||!k?p:k.p.join('+')))+'</em><i>'+esc(gl[i]||'')+'</i></span>').join('')+'</div>'
      +(k?'<div class="drt">'+(k.t==='r'?'⟲ ':k.t==='d'?'◇ ':'⊕ ')+rt+': '+k.p.map(x=>esc(GR(x))).join(' + ')+'</div>':'')
      +(d.vn?'<div class="drt">▭ '+(en?'verbal noun':pt?'substantivo verbal':'sustantivo verbal')+': '+esc(GR(d.vn+' '+w))+'</div>':'')+'</div>')}
  if(list.some(x=>!x[1].ok))h.push('<div class="dnote">⚠ '+(en?'not yet reviewed':'sin revisar todavía')+'</div>');
  pn.innerHTML='';h.unshift('<div class="sc">');h.push('</div>');h.push('<div style="position:absolute;right:8px;top:calc(3px*var(--s) + 6px);font:bold 1.1em ui-monospace,monospace;color:#c8f0d8;cursor:pointer">✕</div>');
  pn.innerHTML=h.join('');pn.style.display='flex';pn.style.zIndex=30;pn.style.pointerEvents='auto';sfx('move');
  const prev=active,close=()=>{pn.style.display='none';active=prev};
  active={kind:'desg',a:close,b:close};pn.onclick=e=>{e.stopPropagation();close()}}
let DLGDOWN=0;   // Dec 8: lines advance on pointerdown (no wait for the finger to lift); the click that follows is then ignored
dlg.addEventListener('pointerdown',e=>{if(e.button>0||e.target.closest('button,.dwk'))return;if(active&&active.kind==='say'&&performance.now()-SAYT>90){DLGDOWN=performance.now();active.a()}});
dlg.addEventListener('click',e=>{if(performance.now()-DLGDOWN<700){DLGDOWN=0;return}if(active&&active.kind==='desg'){active.a();return}if(e.target.closest('button,.dwk'))return;if(active&&active.kind==='say'&&performance.now()-SAYT>90)active.a()});
document.addEventListener('click',e=>{if(active&&active.kind==='desg'&&!(e.target.closest&&e.target.closest('#dlg,#desgp')))active.a()},true);   // a click anywhere else closes the word breakdown too
/* answer options written in Spanish (meaning quizzes): shown in English when the gloss is English; the value stays the same */
const OPT_EN={"El más chico puede hacer una gran diferencia, y nos necesitamos unos a otros.": "The smallest can make a big difference, and we need one another.", "El más fuerte no necesita a nadie.": "The strongest needs no one.", "Es mejor no ayudar a los demás.": "It is better not to help others.", "Tengo sueño.": "I am sleepy.", "¡No me comas!": "Don't eat me!", "¡Despierta!": "Wake up!", "¡Corre al monte!": "Run to the forest!", "el dewü": "the mouse (dewü)", "el wentru": "the man (wentru)", "el pangi": "the puma (pangi)", "Te lo agradezco, ratoncito.": "Thank you, little mouse.", "Ven, ratoncito.": "Come here, little mouse.", "Corre, ratoncito.": "Run, little mouse.", "Estoy en la casa.": "I am at home.", "Voy a la casa.": "I am going home.", "Mi casa es grande.": "My house is big.", "el pie": "the foot", "la mano": "the hand", "la oreja": "the ear", "ayer": "yesterday", "mañana": "tomorrow", "ahora": "now", "antiguo": "long ago", "Ayer fui.": "I went yesterday.", "Mañana iré.": "I will go tomorrow.", "Ahora voy.": "I am going now.", "el puma": "the puma", "el ñandú": "the rhea", "el cóndor": "the condor", "Estoy triste.": "I am sad.", "Estoy feliz.": "I am happy.", "Estoy cansado.": "I am tired.", "Yo canté.": "I sang.", "Tú cantaste.": "You sang.", "Él o ella cantó.": "He or she sang.", "Mi mamá y yo trabajamos.": "My mom and I worked.", "Mi mamá trabajó.": "My mom worked.", "Ellas dos trabajaron.": "The two of them worked.", "¿Cuántos años tienes?": "How old are you?", "¿Dónde vives?": "Where do you live?", "¿Cómo te llamas?": "What is your name?", "¿Dónde?": "Where?", "¿Cuándo?": "When?", "¿Quién?": "Who?", "De noche suelo dormir.": "I usually sleep at night.", "Anoche dormí.": "I slept last night.", "Esta noche dormiré.": "I will sleep tonight.", "Solía hablar mapudungun.": "He or she used to speak Mapudungun.", "Habla mapudungun ahora.": "He or she speaks Mapudungun now.", "Hablará mapudungun.": "He or she will speak Mapudungun.", "Nuestro lof.": "Our lof.", "Tu lof.": "Your lof.", "Su lof.": "His or her lof.", "Está durmiendo.": "He or she is sleeping.", "Va a dormir.": "He or she is going to sleep.", "Duerme siempre.": "He or she always sleeps.", "Ayer vi un ñandú.": "I saw a rhea yesterday.", "Mañana veré un ñandú.": "I will see a rhea tomorrow.", "Hoy veo dos ñandúes.": "Today I see two rheas."};
const optTxt=m=>{const en=(typeof S!=='undefined'&&S&&S.gloss)?S.gloss==='en':(typeof LANG!=='undefined'&&LANG==='en');return en&&OPT_EN[m]?OPT_EN[m]:GRm(m)};
function choose(prompt,opts,cb,cancel,one,onSel){
  const pe=menu.querySelector('.p'),le=menu.querySelector('.list');
  pe.innerHTML='';le.innerHTML='';le.classList.toggle('one',!!one);
  if(prompt){if(prompt.mh){const d=document.createElement('div');d.innerHTML=prompt.mh;d.style.lineHeight='1.7';pe.appendChild(d)}
    if(prompt.m){const d=document.createElement('div');d.className='m';d.textContent=GR(prompt.m);pe.appendChild(d)}
    const g=G(prompt);if(g){const d=document.createElement('div');d.className='g';d.textContent=g;pe.appendChild(d)}}
  const ng=!!(S&&S.nogloss);
  menu.querySelectorAll('.bchips').forEach(x=>x.remove());
  let idx=opts.findIndex(o=>!o.dis);if(idx<0)idx=0;const t0=performance.now();
  /* Dec 8-9: a battle menu that opens right after the player tapped through dialogue ("fresh") fades in, and its options cannot be touched until it is fully shown
     (the finger must come down on the option after that). With A or the keys, the first press only shows the cursor; the next one, after a short pause, chooses. */
  const fresh=t0-SAYADV<700,ready=t0+(fresh?380:100);let cur=!fresh,lastA=0;   /* Dec 14 (playtest feedback): the same guard now covers every menu, quizzes included, not only battle */
  const ok=n=>n>ready;
  if(fresh){menu.classList.add('arm');setTimeout(()=>menu.classList.remove('arm'),ready-t0)}else menu.classList.remove('arm');
  const pick=k=>{menu.style.display='none';active=null;sfx('ok');cb(opts[k].v!==undefined?opts[k].v:k)};
  const btns=opts.map((o,k)=>{const b=document.createElement('button');b.className='opt';
    const mp=o.m&&!_isEsp(o.m);const om=(typeof ptOn==='function'&&ptOn()&&o.m&&PT[o.m]!==undefined)?PT[o.m]:optTxt(o.m||'');   /* Portuguese: options written in Spanish show their translation */
    b.innerHTML='<span class="om">'+esc(om)+'</span>'+(o.g?'<span class="og'+(ng&&mp?' hid':'')+'">'+esc(typeof __pt==='function'?__pt(o.g):o.g)+'</span>':'');
    if(o.dis)b.disabled=true;b.addEventListener('pointerdown',()=>{b._pd=performance.now()});   // Dec 8: a tap counts only if the finger came down on this button after the menu was on screen,
    b.onclick=()=>{if(!o.dis&&ok(b._pd||0))pick(k)};             // so tapping through dialogue never lands on an option you have not seen
    b.onmouseenter=()=>{if(!o.dis&&performance.now()>ready&&(idx!==k||!cur)){idx=k;cur=true;hl()}};le.appendChild(b);return b});
  if(ng){const hide=[...pe.querySelectorAll('.g')].filter(()=>prompt&&prompt.m);hide.forEach(d=>d.classList.add('hid'));
    if(hide.length||le.querySelector('.og.hid')){const rv=document.createElement('button');rv.className='rv';rv.textContent='?';
      rv.onclick=e=>{e.stopPropagation();menu.querySelectorAll('.hid').forEach(d=>d.classList.remove('hid'));rv.remove();S.peek=(S.peek||0)+1};pe.appendChild(rv)}}
  const hl=()=>{btns.forEach((b,k)=>b.classList.toggle('sel',cur&&k===idx));if(onSel)onSel(idx,opts[idx])};
  active={kind:'menu',ok,a(){const n=performance.now(),quick=n-lastA<300;lastA=n;if(!ok(n)||quick)return;if(!cur){cur=true;sfx('move');hl();return}if(!opts[idx].dis)pick(idx)},
    b(){if(cancel){menu.style.display='none';active=null;sfx('move');cb(null)}},
    mv(d){if(!cur){cur=true;hl();return}let n=idx;for(let t=0;t<opts.length;t++){n=(n+d+opts.length)%opts.length;if(!opts[n].dis)break}idx=n;sfx('move');hl();btns[idx].scrollIntoView({block:'nearest'})}};
  menu.style.display='flex';le.scrollTop=0;pe.scrollTop=0;hl();
  if(typeof SPOTQ!=='undefined'&&SPOTQ){if(typeof SPOTQ.match==='function')spotApply(opts,btns,k=>{idx=k;cur=true;hl();btns[k].scrollIntoView({block:'nearest'})});else setTimeout(()=>spotApply(opts,btns),0)}   // Dec 17: the spotlight (spot.js)
}
function showBanner(m,g){if(S&&S.nogloss&&m)g='';banner.querySelector('b').textContent=GR(m);banner.querySelector('span').textContent=g;banner.style.display='block';clearTimeout(showBanner.t);showBanner.t=setTimeout(()=>banner.style.display='none',2200)}

