/* ---------- Sonidos: how the letters sound (Dec 2) ----------
   A text chart of the Mapudungun sounds until there are recordings. Opens from the chillka, from the board in the
   Lafkenche lof, and once from the teacher before her first question. Letters follow the player's grafemario; hints
   follow the gloss language. Rows and hints are a draft (docs/review.md ⚠); the dentals wait for Brandon's decision.
   Later: an audio file per row, loaded only when ▶ is pressed. */
const SND=[ // [Unificado, Azümchefe, Ragileo, IPA, es, en, pt, example (Unificado)]
['a','a','a','a','Como la a del castellano.','Like a in "father", short.','Como o a de "casa".','antü'],
['e','e','e','e','Como la e del castellano.','Like e in "bed", pure, no glide.','Como o e fechado de "dedo".','epu'],
['i','i','i','i','Como la i del castellano.','Like ee in "see", short.','Como o i de "vida".','iñche'],
['o','o','o','o','Como la o del castellano.','Like o in "low", without the w glide.','Como o o fechado de "bolo".','ko'],
['u','u','u','u','Como la u del castellano.','Like oo in "food", short.','Como o u de "tudo".','ruka'],
['ü','ü','v','ɨ','Entre la i y la u, sin redondear los labios: lengua atrás, labios estirados.','Between i and u with spread lips: tongue pulled back, no rounding.','Entre i e u, sem arredondar os lábios: língua recuada, lábios esticados.','kütral'],
['p','p','p','p','Como la p del castellano.','Like p in "spin" (no puff of air).','Como o p do português.','pewen'],
['t','t','t','t','Como la t del castellano.','Like t in "stop" (no puff of air).','Como o t de "tatu", sem chiar antes de i.','tami'],
['k','k','k','k','Como la c de «casa».','Like k in "skin".','Como o c de "casa".','kofke'],
['ch','ch','c','tʃ','Como la ch de «chileno».','Like ch in "church".','Como o tch de "tchau".','chaw'],
['tr','tx','x','ʈʂ','Un solo sonido, con la punta de la lengua doblada hacia atrás; como «tr» dicho muy rápido.','One sound, tongue tip curled back; like "tr" in "tree" said as one quick sound.','Um só som, com a ponta da língua dobrada para trás; como "tr" dito numa só batida.','trewa'],
['f','f','b','f ~ v','Como la f; algunos hablantes la suavizan hacia v.','Like f; some speakers soften it toward v.','Como o f; alguns falantes a suavizam para v.','foye'],
['d','z','z','θ ~ ð','Como la z de España o la th inglesa: la lengua entre los dientes.','Like th in "this" or "thin": tongue between the teeth.','Como o th do inglês: a língua entre os dentes. Não é o d do português.','dungun'],
['s','s','s','s','Como la s del castellano.','Like s in "see".','Como o s de "sol".',''],
['sh','sh','sh','ʃ','Como la sh inglesa; poco frecuente, según el territorio.','Like sh in "she"; rare, depends on the territory.','Como o x de "xícara"; pouco frequente, conforme o território.',''],
['g','q','q','ɣ ~ ɰ','Una g muy suave, sin cerrar la garganta.','A very soft g, without closing the throat; close to "gh".','Um g muito suave, sem fechar a garganta.','wakag'],
['m','m','m','m','Como la m.','Like m.','Como o m.','mapu'],
['n','n','n','n','Como la n.','Like n.','Como o n.','newen'],
['ñ','ñ','h','ɲ','Como la ñ.','Like ny in "canyon".','Como o nh de "ninho".','ñuke'],
['ng','g','g','ŋ','Como la n de «tengo», pero también al comienzo de palabra.','Like ng in "sing", also at the start of a word.','Como o ng de "sing" em inglês, também no começo da palavra.','ngen'],
['l','l','l','l','Como la l.','Like l in "leaf".','Como o l de "lua", nunca como u no fim da sílaba.','lafken'],
['ll','ll','j','ʎ','Como la ll antigua (lengua en el paladar), no como y.','Like lli in "million", as one sound.','Como o lh de "filho".','llüka'],
['r','r','r','ɻ ~ ʐ','No vibra: la lengua se dobla hacia atrás, como la r del inglés.','Not trilled: tongue curled back, close to the English r.','Não vibra: a língua se dobra para trás.','ruka'],
['w','w','w','w','Como la u de «huevo».','Like w.','Como o u de "quase".','wekufü'],
['y','y','y','j','Como la y de «yo», sin sonar a sh.','Like y in "yes".','Como o i de "iate".','yewen']];
function sndHide(){const p=document.getElementById('sndp');if(p)p.style.display='none'}
function openSounds(after){
  let p=document.getElementById('sndp');if(!p){p=document.createElement('div');p.id='sndp';p.className='box';dlg.parentNode.appendChild(p)}
  const l=S?S.gloss:LANG,gi=l==='en'?5:l==='pt'?6:4,ci=GRAF==='a'?1:GRAF==='r'?2:0;
  const T={es:['Cómo suenan las letras','Letra','Cómo suena','Ejemplo','Pronto, con audio. Las letras siguen tu grafemario ('+GRAF_NAME[GRAF]+').','Cerrar'],
    en:['How the letters sound','Letter','How it sounds','Example','Audio coming soon. Letters follow your grafemario ('+GRAF_NAME[GRAF]+').','Close'],
    pt:['Como soam as letras','Letra','Como soa','Exemplo','Em breve, com áudio. As letras seguem o seu grafemario ('+GRAF_NAME[GRAF]+').','Fechar']}[l==='en'?'en':l==='pt'?'pt':'es'];
  p.innerHTML='<div class="sh"><b>Sonidos</b> · '+esc(T[0])+'<button class="opt sx">'+esc(T[5])+'</button></div><div class="sn">'+esc(T[4])+'</div><table><tr><th>'+esc(T[1])+'</th><th>'+esc(T[2])+'</th><th>'+esc(T[3])+'</th></tr>'+
    SND.map(r=>'<tr><td class="sl">'+esc(r[ci])+'<span>['+esc(r[3])+']</span></td><td>'+esc(r[gi])+'</td><td class="se">'+esc(r[7]?GR(r[7]):'—')+'</td></tr>').join('')+'</table>';
  p.style.display='block';p.scrollTop=0;sfx('ok');
  const close=()=>{sndHide();active=null;after&&after()};
  p.querySelector('.sx').onclick=e=>{e.stopPropagation();close()};
  active={kind:'snd',a:close,b:close,mv:d=>{p.scrollTop+=d*56}}}
BOOK.sonidos={m:'Sonidos',es:'Cómo suenan las letras del mapudungun',en:'How the letters of Mapudungun sound',fn:openSounds};
