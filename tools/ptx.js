/* Portuguese (Brazil) gloss layer, applied at build time. The source stays as it is (Spanish + English).
   For every place that chooses the Spanish text, the string literals of that Spanish text are wrapped in __pt(...), which
   returns the Portuguese from PT (src/pt.js) when the gloss is 'pt' and the Spanish otherwise. Positions handled:
     L(who,m,ES,en)   N(ES,en)   {es:ES,en:...}   en?EN:ES   enL()?EN:ES   X==='en'?EN:ES   X==='es'?ES:EN
   Tests of the form X==='es' (LANG or a gloss) become (X==='es'||X==='pt') so Portuguese takes the Spanish branch.
   Usage: node tools/ptx.js transform <file>   → transformed source on stdout
          node tools/ptx.js keys <file>...      → JSON lines {k,file,line} for every wrapped string */
const acorn=require('acorn'),fs=require('fs');
const SKIP=new Set(['gemini','animdata','atlas','paintbg','retro','gemanim','walkdata','walkcyc','animwalk','epewart','defseq','spr','spr2','maprows','urban','polish','touchup','qsdata','ptrt']);
function parse(src){return acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',locations:true,allowReturnOutsideFunction:true})}
const LANGVAR=n=>n&&((n.type==='Identifier'&&/^(LANG|l|lang|gl)$/.test(n.name))||(n.type==='MemberExpression'&&!n.computed&&n.property.name==='gloss'));
const strLit=(n,v)=>n&&n.type==='Literal'&&n.value===v;
// which branch of a conditional is the Spanish one: 'alt', 'cons' or null
function esBranch(t){
  if(!t)return null;
  if(t.type==='Identifier'&&/^(en|en2|isEn|enM|EN)$/.test(t.name))return'alt';
  if(t.type==='CallExpression'&&t.callee.type==='Identifier'&&t.callee.name==='enL')return'alt';
  if(t.type==='UnaryExpression'&&t.operator==='!'){const b=esBranch(t.argument);return b==='alt'?'cons':b==='cons'?'alt':null}
  if(t.type==='BinaryExpression'&&(t.operator==='==='||t.operator==='==')){
    const [a,b]=[t.left,t.right];
    if((LANGVAR(a)&&strLit(b,'en'))||(LANGVAR(b)&&strLit(a,'en')))return'alt';
    if((LANGVAR(a)&&strLit(b,'es'))||(LANGVAR(b)&&strLit(a,'es')))return'cons'}
  if(t.type==='BinaryExpression'&&(t.operator==='!=='||t.operator==='!=')){
    const [a,b]=[t.left,t.right];
    if((LANGVAR(a)&&strLit(b,'en'))||(LANGVAR(b)&&strLit(a,'en')))return'cons';
    if((LANGVAR(a)&&strLit(b,'es'))||(LANGVAR(b)&&strLit(a,'es')))return'alt'}
  return null}
function walk(n,f,parent){if(!n||typeof n.type!=='string')return;f(n,parent);for(const k in n){if(k==='loc')continue;const v=n[k];
  if(Array.isArray(v))v.forEach(c=>c&&typeof c.type==='string'&&walk(c,f,n));else if(v&&typeof v.type==='string')walk(v,f,n)}}
let p0;function run(src0){
  const cut=src0.indexOf('\n</script>'),tail=cut>=0?src0.slice(cut):'',src=cut>=0?src0.slice(0,cut):src0;
  const ast=parse(src),edits=[],keys=[],seen=new Set();
  // wrap the string literals that make up a Spanish expression (top level, + chains, nested conditionals, templates)
  function wrapES(e,en){if(!e||seen.has(e))return;seen.add(e);const EN=en&&en.type==='Literal'&&typeof en.value==='string'&&e.type==='Literal'?en.value:undefined;
    if(e.type==='Literal'&&typeof e.value==='string'){if(/[A-Za-zÁÉÍÓÚáéíóúñÑ¿¡]/.test(e.value)&&!/^\s*$/.test(e.value)){edits.push([e.start,'__pt(']);edits.push([e.end,')']);keys.push({k:e.value,en:EN,line:e.loc.start.line})}return}
    if(e.type==='BinaryExpression'&&e.operator==='+'){wrapES(e.left);wrapES(e.right);return}
    if(e.type==='ConditionalExpression'){wrapES(e.consequent);wrapES(e.alternate);return}
    if(e.type==='LogicalExpression'){wrapES(e.left);wrapES(e.right);return}
    if(e.type==='ArrayExpression'){for(const el of e.elements)wrapES(el);return}
    if((e.type==='Identifier'&&!/^(undefined|null)$/.test(e.name))||e.type==='MemberExpression'||(e.type==='CallExpression'&&!(e.callee.type==='Identifier'&&/^(__pt|L|N)$/.test(e.callee.name)))){edits.push([e.start,'__pt(']);edits.push([e.end,')']);return}
    if(e.type==='TemplateLiteral'){for(const q of e.quasis){const v=q.value.cooked;if(v&&/[A-Za-zÁÉÍÓÚáéíóúñÑ]/.test(v)){edits.push([q.start,'${__pt('+JSON.stringify(v).replace(/`/g,'\\`').replace(/\$\{/g,'$\\{')+')}',q.end]);keys.push({k:v,line:q.loc.start.line})}}return}
  }
  walk(ast,(n)=>{
    if(n.type==='CallExpression'&&n.callee.type==='Identifier'){
      if(n.callee.name==='L'&&n.arguments.length>=3)wrapES(n.arguments[2],n.arguments[3]);
      if(n.callee.name==='N'&&n.arguments.length>=1)wrapES(n.arguments[0],n.arguments[1])}
    // parallel Spanish/English lists: fx.push(es) beside fxe.push(en); es.push(..) beside en.push(..)
    if(n.type==='CallExpression'&&n.callee.type==='MemberExpression'&&!n.callee.computed&&n.callee.property.name==='push'&&n.callee.object.type==='Identifier'&&/^(fx|es)$/.test(n.callee.object.name)&&n.arguments.length)wrapES(n.arguments[0])
    if(n.type==='ObjectExpression'){const ps=n.properties.filter(p=>p.type==='Property'&&!p.computed);
      const key=p=>p.key.type==='Identifier'?p.key.name:p.key.value;
      for(const pe of ps){const k=key(p0=pe);if(typeof k!=='string'||!/es$/.test(k))continue;const pn=ps.find(p=>key(p)===k.slice(0,-2)+'en');if(!pn)continue;if(pe.shorthand){seen.add(pe.value);edits.push([pe.start,k+':__pt('+k+')',pe.end])}else wrapES(pe.value,pn.value)}}
    if(n.type==='ConditionalExpression'){const b=esBranch(n.test);if(b)wrapES(b==='alt'?n.alternate:n.consequent,b==='alt'?n.consequent:n.alternate)}
    if(n.type==='BinaryExpression'&&(n.operator==='==='||n.operator==='!==')&&((LANGVAR(n.left)&&strLit(n.right,'es'))||(LANGVAR(n.right)&&strLit(n.left,'es')))){
      const v=LANGVAR(n.left)?n.left:n.right,vs=src.slice(v.start,v.end);
      edits.push([n.start,'(']);edits.push([n.end,n.operator==='==='?'||'+vs+"==='pt')":'&&'+vs+"!=='pt')"])}
  });
  // apply edits from the end; an edit is [pos,text] (insert) or [start,text,end] (replace)
  edits.sort((a,b)=>b[0]-a[0]||(a.length-b.length));let out=src;
  for(const e of edits)out=e.length===3?out.slice(0,e[0])+e[1]+out.slice(e[2]):out.slice(0,e[0])+e[1]+out.slice(e[0]);
  return {out:out+tail,keys}}
if(require.main===module){const [cmd,...fs_]=process.argv.slice(2);
  if(cmd==='transform'){process.stdout.write(run(fs.readFileSync(fs_[0],'utf8')).out)}
  else if(cmd==='bundle'){const dir=fs_[0],out={};for(const f of fs_.slice(1)){const t=fs.readFileSync(dir+'/'+f+'.js','utf8');
      out[f]=SKIP.has(f)?t:run(t).out}process.stdout.write(JSON.stringify(out))}
  else if(cmd==='keys'){for(const f of fs_){let r;try{r=run(fs.readFileSync(f,'utf8'))}catch(e){console.error('skip',f,e.message);continue}
    for(const k of r.keys)console.log(JSON.stringify({k:k.k,en:k.en,file:f.split('/').pop(),line:k.line}))}}}
module.exports={run};
