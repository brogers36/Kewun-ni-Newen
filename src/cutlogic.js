/* ============================================================
   INTRO CUTSCENE
   ============================================================ */
let CUT=null;
function cutLines(){const n=S.name;return[
  [N('Hace mucho tiempo, en todo Wallmapu se escuchaba mapudungun: junto al lafken (el mar), en la mawida (el monte), arriba en la cordillera.','Long ago, Mapudungun was heard all over Wallmapu: beside the lafken (the sea), in the mawida (the forest), high up in the mountains.'),
   N('La gente le hablaba a los ngen, los dueños espirituales de cada lugar: del agua, del bosque, del viento, del mar. Y los ngen respondían.','People spoke to the ngen, the spirit owners of each place: of the water, the forest, the wind, the sea. And the ngen answered.')],
  [N('Pero el silencio fue entrando, despacio. Muchas familias tuvieron que irse a la waria, la ciudad. En las escuelas castigaban a los niños por hablar mapudungun, y muchos padres dejaron de enseñarlo.','But silence crept in, slowly. Many families had to move to the waria, the city. In schools children were punished for speaking Mapudungun, and many parents stopped teaching it.'),
   N('Con el silencio llegó una niebla de olvido: Ti Fütra Ngoymatulfe, el gran olvido. Donde pasa, las palabras se borran, los nütram (las conversaciones) se apagan y los nombres de las cosas se pierden.','With the silence came a fog of forgetting: Ti Fütra Ngoymatulfe, the great forgetting. Wherever it passes, words fade, the nütram (conversations) die out, and the names of things are lost.')],
  [N('Tú eres '+n+'. Naciste en Santiago: eres wariache, mapuche de la ciudad. Entiendes algunas palabras de tu kuku, pero casi no hablas la lengua.','You are '+n+'. You were born in Santiago: you are wariache, a Mapuche person of the city. You understand a few of your kuku\'s words, but you hardly speak the language.')],
  [N('Sin nadie que les hable, los ngen se quedaron dormidos y callados. Y en su silencio despertaron los wekufü: el choñchoñ, el laftrache, el anchümalleñ... y otros peores.','With no one to speak to them, the ngen fell asleep and went silent. And in their silence the wekufü awoke: the choñchoñ, the laftrache, the anchümalleñ... and worse.'),
   N('Los wekufü no le temen a la fuerza. Le temen a la lengua: solo se van cuando se les habla bien, en mapudungun.','The wekufü do not fear strength. They fear the language: they only leave when they are spoken to properly, in Mapudungun.')],
  [L('Kuku','Küpange, '+n+'!','"¡Ven, '+n+'!" Tu kuku te llama desde la costa lafkenche. (küpa- es "venir"; -nge le habla a una persona.)','"Come, '+n+'!" Your kuku calls you from the Lafkenche coast. (küpa- means "come"; -nge speaks to one person.)'),
   N('Es hora de volver. Aprende la lengua, despierta a los ngen uno por uno y devuélvele la voz a tu pueblo: a su lengua y a su cultura.','It is time to go back. Learn the language, wake the ngen one by one, and give your people back their voice: their language and their culture.')]
];}
function startCut(){$('ui').classList.add('cutm');mode='cut';CUT={i:0,t:0,L:cutLines()};$('skip').style.display='block';playSong('epew');nextCut()}
function nextCut(){if(!CUT)return;if(CUT.i>=CUT.L.length)return endCut();CUT.t=0;const ls=CUT.L[CUT.i];say(ls,()=>{if(!CUT)return;CUT.i++;nextCut()})}
function skipCut(){if(!CUT)return;dlg.style.display='none';active=null;endCut()}
function endCut(){$('ui').classList.remove('cutm');CUT=null;$('skip').style.display='none';mode='map';loadMap('rupu',1,6,true);showBanner(M.name,G(M.g));setTimeout(()=>{if(!active)introScript()},400)}
let ECUT=null;
function endCutLines(){const n=nm();return[
  [N('La niebla del gran olvido se deshace sobre Wallmapu. Donde pasaba borrando, ahora pasa el viento, limpio y liviano.','The fog of the great forgetting dissolves over Wallmapu. Where it once passed erasing, now the wind passes, clean and light.'),
   N('Y entonces las oyes: todas las palabras que se había tragado, volviendo como pájaros a sus tierras.','And then you hear them: all the words it had swallowed, returning like birds to their lands.')],
  [N('Los cinco ngen caminan juntos una última vez: agua, monte, pewen, viento y pasto. No dicen nada. Inclinan la cabeza, y eso lo dice todo.','The five ngen walk together one last time: water, forest, pewen, wind and grass. They say nothing. They bow their heads, and that says everything.'),
   L('','Kom mapu tukulpaturkey!','¡Toda la tierra vuelve a recordar!','All the land remembers again!')],
  [N('Y lejos, en la waria, en Santiago, las palabras también llegan: caen sobre las calles como lluvia tibia. En las cocinas, en las micros, en los patios de las escuelas, alguien dice "mari mari"... y otro responde.','And far away, in the waria, in Santiago, the words arrive too: they fall over the streets like warm rain. In kitchens, on buses, in schoolyards, someone says "mari mari"... and someone answers.')],
  [L('Kuku','Küme küdaw, '+n+'.','"Buen trabajo, '+n+'." Tu kuku te espera junto al kütral, como siempre.','"Good work, '+n+'." Your kuku waits for you by the fire, as always.'),
   L('Kuku','Mañumeyu, pichi dewü.','«Te lo agradezco, ratoncito.» Tu kuku sonríe: es lo que el pangi le dijo al dewü en el epew del lonko. Eras '+GA('pequeño','pequeña')+', como el ratón, y desataste a toda la tierra.','"Thank you, little mouse." Your kuku smiles: it is what the pangi said to the dewü in the lonko\'s epew. You were small, like the mouse, and you untied the whole land.'),
   N('El trariwe en tu cintura brilla una última vez: cinco tierras, una sola lengua viva. Mientras alguien la hable, el gran olvido no podrá volver.','The trariwe at your waist glows one last time: five lands, one living language. As long as someone speaks it, the great forgetting cannot return.'),
   N('AFPUY · FIN','AFPUY · THE END')]
];}
function startEndCut(){$('ui').classList.add('cutm');mode='cut';ECUT={i:0,t:0,L:endCutLines()};credVideo();$('skip').style.display='block';AU.name=null;playSong('ending');nextEndCut()}
function nextEndCut(){if(!ECUT)return;if(ECUT.i>=ECUT.L.length)return endEndCut();ECUT.t=0;const ls=ECUT.L[ECUT.i];say(ls,()=>{if(!ECUT)return;ECUT.i++;nextEndCut()})}
/* the end credits: a film ("Kelluaeyu") that plays once the ending is over, with its own skip button.
   Nov 29: made to start by itself on PC, iPhone and Android. The video is created and starts loading when the ending
   cutscene begins; the first tap or key during the cutscene "unlocks" it (a silent play and pause inside the gesture,
   which browsers and the app's web view require before a video may play on its own later). A black poster hides the
   grey play button phones draw while a video loads. If sound is still refused it plays muted with a 🔊 button, and only
   if even that is refused (iPhone Low Power Mode) does it ask for one tap. */
let CREDV=null;
function credVideo(){if(CREDV)return CREDV;
  if(!document.getElementById('credcss')){const st=document.createElement('style');st.id='credcss';st.textContent='#credits video::-webkit-media-controls,#credits video::-webkit-media-controls-start-playback-button,#credv::-webkit-media-controls-start-playback-button{display:none!important;-webkit-appearance:none}';document.head.appendChild(st)}
  const v=document.createElement('video');v.id='credv';v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.preload='auto';v.controls=false;v.disablePictureInPicture=true;
  v.poster='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  v.style.cssText='width:100%;height:100%;object-fit:contain;background:#000';
  for(const u of ['ending.mp4?v=19','../www/ending.mp4?v=19']){const so=document.createElement('source');so.src=u;so.type='video/mp4';v.appendChild(so)}
  try{v.load()}catch(e){}return CREDV=v}
function credUnlock(){const v=credVideo();if(v._unl||v._go)return;v._unl=1;v.muted=true;
  try{const p=v.play();if(p&&p.then)p.then(()=>{if(!v._go){v.pause();try{v.currentTime=0}catch(e){}}v.muted=false}).catch(()=>{v._unl=0;v.muted=false});else{v.pause();v.muted=false}}catch(e){v._unl=0}}
['pointerdown','touchend','keydown','click'].forEach(ev=>addEventListener(ev,()=>{if(typeof ECUT!=='undefined'&&ECUT)credUnlock()},true));
function playCredits(done){gcEvent('creditos','Créditos finales');
  let fin=false;const v=credVideo();v._go=1;const end=()=>{if(fin)return;fin=true;try{v.pause()}catch(e){}ov.remove();CREDV=null;done()};
  const en=(S&&S.gloss==='en')||LANG==='en';
  const ov=document.createElement('div');ov.id='credits';ov.style.cssText='position:fixed;inset:0;background:#000;z-index:9999;display:flex;align-items:center;justify-content:center';
  v.lastElementChild.addEventListener('error',end);v.addEventListener('ended',end);
  const btn=(t,css)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='position:absolute;font:600 14px sans-serif;color:#f3ead2;background:rgba(0,0,0,.55);border:1px solid rgba(243,234,210,.5);border-radius:6px;'+css;return b};
  const sk=btn(en?'Skip ▶':'Saltar ▶','right:14px;bottom:14px;padding:8px 14px;opacity:.75');sk.onclick=e=>{e.stopPropagation();end()};
  const snd=btn('🔊','left:14px;bottom:14px;padding:8px 12px;display:none');snd.onclick=e=>{e.stopPropagation();v.muted=false;v.play().catch(()=>{});snd.style.display='none'};
  const tap=btn(en?'▶  Tap to watch':'▶  Toca para ver','left:50%;top:50%;transform:translate(-50%,-50%);padding:14px 22px;font-size:18px;display:none');
  const go=()=>{tap.style.display='none';v.muted=false;v.play().catch(()=>{v.muted=true;snd.style.display='';v.play().catch(()=>{})})};
  tap.onclick=e=>{e.stopPropagation();go()};
  ov.appendChild(v);ov.appendChild(sk);ov.appendChild(snd);ov.appendChild(tap);document.body.appendChild(ov);
  /* Dec 15 (Brandon): the film's fireside shot (99.2 to 108.83 s) was filmed with Ayelen; it is now drawn live over the film
     with the player's own hero (and Papay Wentelao for Carmen/Lienkura), from the same scene as the normal ending. */
  if(typeof homeFire==='function'){const F0=99.2,F1=108.8333,fc=document.createElement('canvas');fc.width=1280;fc.height=720;
    fc.style.cssText='position:absolute;display:none;image-rendering:pixelated;pointer-events:none';ov.insertBefore(fc,sk);
    const fx=fc.getContext('2d'),[oc,ox]=mk(LW,LH);
    const tick=()=>{if(fin)return;const ct=v.currentTime||0;
      if(ct>=F0&&ct<F1){const sc=Math.min(innerWidth/1280,innerHeight/720),w=1280*sc,h=720*sc;
        fc.style.left=((innerWidth-w)/2)+'px';fc.style.top=((innerHeight-h)/2)+'px';fc.style.width=w+'px';fc.style.height=h+'px';fc.style.display='block';
        try{ox.clearRect(0,0,LW,LH);homeFire(ox,Math.round((ct-F0)*60));fx.imageSmoothingEnabled=false;const s2=Math.max(1280/LW,720/LH);
          fx.fillStyle='#000';fx.fillRect(0,0,1280,720);fx.drawImage(oc,Math.round((1280-LW*s2)/2),Math.round((720-LH*s2)/2),Math.round(LW*s2),Math.round(LH*s2))}catch(e){fc.style.display='none'}}
      else fc.style.display='none';
      requestAnimationFrame(tick)};requestAnimationFrame(tick)}
  if(typeof playSong==='function')playSong(null);if(typeof stopAmb==='function')stopAmb();mode='credits';
  try{v.currentTime=0}catch(e){}v.muted=false;
  const pr=v.play();if(pr&&pr.catch)pr.catch(()=>{v.muted=true;snd.style.display='';const p2=v.play();if(p2&&p2.catch)p2.catch(()=>{v.muted=false;snd.style.display='none';tap.style.display=''})});
}
function endEndCut(){$('ui').classList.remove('cutm');ECUT=null;$('skip').style.display='none';
  playCredits(endEndCut2)}
function endEndCut2(){mode='map';AU.name=null;loadMap('ngoyman',8,8,true);showBanner(M.name,G(M.g));
  setTimeout(()=>{if(!active)say([N('Puedes seguir jugando: las tierras, los wekufü escondidos y el Epunamun siguen ahí... y dicen que el mundo todavía guarda secretos bajo el agua.','You can keep playing: the lands, the hidden wekufü and the Epunamun are still there... and they say the world still keeps secrets under the water.'),
    N('Chaltu may por jugar Kewün Newen.','Chaltu may for playing Kewün Newen.')])},400)}
$('skip').addEventListener('click',()=>{if(ECUT){dlg.style.display='none';active=null;endEndCut();return}skipCut()});
