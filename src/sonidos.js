/* ---------- Sonidos: how the letters sound (Dec 2) ----------
   A text chart of the Mapudungun sounds until there are recordings. Opens from the chillka, from the board in the
   Lafkenche lof, and once from the teacher before her first question. Letters follow the player's grafemario; hints
   follow the gloss language. Rows and hints are a draft (docs/review.md ⚠); the dentals are written t̪ n̪ l̪ in every grafemario here (the forms each grafemario uses are still to be checked; examples füt̪a, wen̪üy, kül̪a from the literature, approved).
   Later: an audio file per row, loaded only when ▶ is pressed. */
const SND=[ // [Unificado, Azümchefe, Ragileo, IPA, es, en, pt, example (Unificado)]
['a','a','a','a','Como la a del castellano.','Like a in "father", short.','Como o a tônico de "casa".','antü'],
['e','e','e','e','Como la e del castellano.','Like e in "bed", pure, no glide.','Como o e fechado de "dedo", também no fim da palavra: "mapuche" termina em e, não em i.','epu'],
['i','i','i','i','Como la i del castellano.','Like ee in "see", short.','Como o i de "vida".','iñche'],
['o','o','o','o','Como la o del castellano.','Like o in "low", without the w glide.','Como o ô de "bolo", também no fim da palavra (não vira u).','ko'],
['u','u','u','u','Como la u del castellano.','Like oo in "food", short.','Como o u de "tudo".','ruka'],
['ü','ü','v','ɨ','Entre la i y la u, sin redondear los labios: lengua atrás, labios estirados.','Between i and u with spread lips: tongue pulled back, no rounding.','Entre i e u: diga "i" e puxe a língua para trás, sem fazer bico com os lábios.','kütral'],
['p','p','p','p','Como la p del castellano.','Like p in "spin" (no puff of air).','Como o p do português.','pewen'],
['t','t','t','t','Con la punta de la lengua en la encía, detrás de los dientes de arriba (no en los dientes, como la t del castellano).','Like t in "stop": tongue tip on the ridge behind the upper teeth, no puff of air.','Com a ponta da língua na gengiva, logo atrás dos dentes de cima (não nos dentes, como o t do português); e sem chiar antes de i.','tami'],
['k','k','k','k','Como la c de «casa».','Like k in "skin".','Como o c de "casa".','kofke'],
['ch','ch','c','tʃ','Como la ch de «chileno».','Like ch in "church".','Como o tch de "tchau".','chaw'],
['tr','tx','x','ʈʂ','Un solo sonido, con la punta de la lengua doblada hacia atrás; como «tr» dicho muy rápido.','One sound, tongue tip curled back; like "tr" in "tree" said as one quick sound.','Um só som: a ponta da língua dobrada para trás, como t e r caipira juntos num golpe só. Não é o "tr" de "trem".','trewa'],
['f','f','b','f ~ v','Como la f; algunos hablantes la suavizan hacia v.','Like f; some speakers soften it toward v.','Como o f; alguns falantes o pronunciam quase como v.','foye'],
['d','z','z','θ ~ ð','Como la z de España o la th inglesa: la lengua entre los dientes.','Like th in "this" or "thin": tongue between the teeth.','Como o th do inglês ("this", "think"): a língua entre os dentes. Não é o d do português (nem "dj" antes de i).','dungun'],
['s','s','s','s','Como la s del castellano.','Like s in "see".','Como o s de "sol", sempre: entre vogais não vira z, e no fim da sílaba não chia.',''],
['sh','sh','sh','ʃ','Como la sh inglesa; poco frecuente, según el territorio.','Like sh in "she"; rare, depends on the territory.','Como o x de "xícara"; é pouco usado e só aparece em alguns territórios.',''],
['g','q','q','ɣ ~ ɰ','Una g muy suave, sin cerrar la garganta.','A very soft g, without closing the throat; close to "gh".','Um g que não fecha: a parte de trás da língua chega perto do céu da boca sem encostar, e o ar continua passando.','wakag'],
['m','m','m','m','Como la m.','Like m.','Como o m; no fim da sílaba, feche os lábios de verdade ("kom" não é "cõ").','mapu'],
['n','n','n','n','Con la punta de la lengua en la encía, detrás de los dientes (no en los dientes).','Like n, tongue tip on the ridge behind the upper teeth.','Com a ponta da língua na gengiva, atrás dos dentes; no fim da sílaba, encoste a língua de verdade, sem só anasalar a vogal.','newen'],
['ñ','ñ','h','ɲ','Como la ñ.','Like ny in "canyon".','Como o nh de "ninho", com o meio da língua bem colado no céu da boca; também no começo da palavra (ñuke).','ñuke'],
['ng','g','g','ŋ','Como la n de «tengo», pero también al comienzo de palabra.','Like ng in "sing", also at the start of a word.','Um n feito com a parte de trás da língua, onde se faz o g, mas sem soltar o g. Aparece também no começo da palavra.','ngen'],
['l','l','l','l','Con la punta de la lengua en la encía, detrás de los dientes (no en los dientes).','Like l in "leaf", tongue tip on the ridge behind the upper teeth.','Com a ponta da língua na gengiva, atrás dos dentes; nunca como u no fim da sílaba.','lafken'],
['ll','ll','j','ʎ','Como la ll antigua (lengua en el paladar), no como y.','Like lli in "million", as one sound.','Como o lh de "filho", com o meio da língua colado no céu da boca; nunca como "fio".','llüka'],
['r','r','r','ɻ ~ ʐ','No vibra: la lengua se dobla hacia atrás, como la r del inglés.','Not trilled: tongue curled back, close to the English r.','Não vibra: a língua se dobra para trás, como o r caipira de "porta" ou o r do inglês. Nunca como o r de "rato".','ruka'],
['w','w','w','w','Como la u de «huevo».','Like w.','Como o u de "quase".','wekufü'],
['y','y','y','j','Como la y de «yo», sin sonar a sh.','Like y in "yes".','Como o i de "maio" ou de "pai".','yewen'],
['t̪','t̪','t̪','t̪','Interdental: la punta de la lengua entre los dientes, más adelante que la t. En algunos territorios se distingue de la t; muchos textos la escriben igual que t.','Interdental: tongue tip between the teeth, further forward than t. Some territories keep it apart from t; many texts write it the same as t.','Interdental: a ponta da língua entre os dentes, mais à frente que o t do português (e sem chiar antes de i). Alguns territórios o distinguem do t; muitos textos o escrevem igual ao t.','füt̪a'],
['n̪','n̪','n̪','n̪','Interdental: como la n, con la punta de la lengua entre los dientes. Muchos textos la escriben igual que n.','Interdental: like n, with the tongue tip between the teeth. Many texts write it the same as n.','Interdental: como o n, com a ponta da língua entre os dentes. Muitos textos o escrevem igual ao n.','wen̪üy'],
['l̪','l̪','l̪','l̪','Interdental: como la l, con la punta de la lengua entre los dientes. Muchos textos la escriben igual que l.','Interdental: like l, with the tongue tip between the teeth. Many texts write it the same as l.','Interdental: como o l, com a ponta da língua entre os dentes. Muitos textos o escrevem igual ao l.','kül̪a']];
function sndHide(){const p=document.getElementById('sndp');if(p)p.style.display='none'}
function openSounds(after){
  let p=document.getElementById('sndp');if(!p){p=document.createElement('div');p.id='sndp';p.className='box';dlg.parentNode.appendChild(p)}
  const l=S?S.gloss:LANG,gi=l==='en'?5:l==='pt'?6:4,ci=GRAF==='a'?1:GRAF==='r'?2:0;
  const T={es:['Cómo suenan las letras','Letra','Cómo suena','Ejemplo','Pronto, con audio. Las letras siguen el grafemario que elegiste ('+GRAF_NAME[GRAF]+').','Cerrar'],
    en:['How the letters sound','Letter','How it sounds','Example','Audio coming soon. Letters follow your grafemario ('+GRAF_NAME[GRAF]+').','Close'],
    pt:['Como soam as letras','Letra','Como soa','Exemplo','Em breve, com áudio. As letras seguem o grafemario escolhido ('+GRAF_NAME[GRAF]+').','Fechar']}[l==='en'?'en':l==='pt'?'pt':'es'];
  p.innerHTML='<div class="sh"><b>Sonidos</b> · '+esc(T[0])+'<button class="opt sx">'+esc(T[5])+'</button></div><div class="sc"><div class="sn">'+esc(T[4])+'</div><table><tr><th>'+esc(T[1])+'</th><th>'+esc(T[2])+'</th><th>'+esc(T[3])+'</th></tr>'+
    SND.map(r=>'<tr><td class="sl">'+esc(r[ci])+'<span>['+esc(r[3])+']</span></td><td>'+esc(r[gi])+'</td><td class="se">'+esc(r[7]?GR(r[7]):'—')+'</td></tr>').join('')+'</table></div>';
  p.style.display='flex';const sc=p.querySelector('.sc');sc.scrollTop=0;sfx('ok');
  const close=()=>{sndHide();active=null;after&&after()};
  p.querySelector('.sx').onclick=e=>{e.stopPropagation();close()};
  active={kind:'snd',a:close,b:close,mv:d=>{sc.scrollTop+=d*56}}}
BOOK.sonidos={m:'Sonidos',es:'Cómo suenan las letras del mapudungun',en:'How the letters of Mapudungun sound',fn:openSounds};
