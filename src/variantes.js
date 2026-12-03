/* ======================================================================
   Variantes (Brandon, Nov 30): forms that change by territory or by grafemario are labelled, not unified.
   The first three times a form shows up in dialogue, its gloss gets a small note with the other form.
   The chillka has a page with all of them. Add a group here to label a new pair.
   ====================================================================== */
const VARIANTS=[
  // [forms (regex sources, matched as whole words), shown forms, meaning es, meaning en, kind: t = territory, g = grafemario]
  [['tunten','chunten'],['tunten','chunten'],'¿cuánto?','how much?','t'],
  [['taiñ','tayiñ'],['taiñ','tayiñ'],'nuestro (de tres o más)','our (three or more)','t'],
  [['warangka','waranka'],['warangka','waranka'],'mil','thousand','t'],
  [['ofisha','ofisa','ufisa'],['ofisha','ofisa','ufisa'],'oveja','sheep','t'],
  [['ayüw\\w*','ayiw\\w*'],['ayüw-','ayiw-'],'alegrarse','to be glad','t'],
  [['eluen','elumuen'],['eluen','elumuen'],'dame','give me','t'],
  [['imün','iymün'],['imün','iymün'],'ustedes (tres o más) comen','you (three or more) eat','t'],
  [['wakag','llüngki'],['wakag','llüngki'],'rana','frog','t'],
  [['lig','lüq'],['lig','lüq'],'blanco','white','g'],
  [['\\w*lonko\\w*','\\w*longko\\w*'],['lonko','longko'],'cabeza; jefe del lof','head; leader of the lof','g']];
const VAR_RX=VARIANTS.map(v=>v[0].map(f=>new RegExp('(^|[^\\p{L}])('+f+')(?=[^\\p{L}]|$)','iu')));
function varNote(g,hit,en){const v=VARIANTS[g],other=v[1].filter((f,i)=>i!==hit).join(', ');
  return v[4]==='g'?(en?' · also written '+other+' (another grafemario)':' · también se escribe '+other+' (otro grafemario)')
    :(en?' · variant: '+other+' (both are used; it depends on the territory)':' · variante: '+other+' (las dos se usan, según el territorio)')}
(function(){const _say=say;say=function(lines,cb){
  if(S&&Array.isArray(lines)){S.varN=S.varN||{};lines=lines.map(l=>{
    if(!l||l.nv||typeof l.m!=='string'||!l.m||(!l.es&&!l.en))return l;let add=null;
    for(let g=0;g<VARIANTS.length&&!add;g++){if((S.varN[g]||0)>=3)continue;
      for(let i=0;i<VAR_RX[g].length;i++)if(VAR_RX[g][i].test(l.m)){S.varN[g]=(S.varN[g]||0)+1;add=[g,i];break}}
    if(!add)return l;const c=Object.assign({},l);if(c.es)c.es+=varNote(add[0],add[1],false);if(c.en)c.en+=varNote(add[0],add[1],true);return c})}
  return _say.call(this,lines,cb)}})();
BOOK.variantes={m:'Variantes',es:'Palabras que cambian según el territorio o el grafemario',en:'Words that change by territory or grafemario',lines:[
  N('El mapudungun no se habla igual en todas partes. Algunas palabras cambian según el territorio, y algunas se escriben distinto según el grafemario. Las dos formas están bien; el juego usa una y te muestra la otra.',
    'Mapudungun is not spoken the same everywhere. Some words change by territory, and some are written differently depending on the grafemario. Both forms are right; the game uses one and shows you the other.')]
  .concat(VARIANTS.map(v=>Object.assign(L('',v[1].join(' / '),v[2]+(v[4]==='g'?' (otro grafemario)':' (según el territorio)'),v[3]+(v[4]==='g'?' (another grafemario)':' (by territory)')),{nv:1})))};
