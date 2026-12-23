/* the art files (www/a/, see build.py): each calls __art(name,pictures). The name on the loading screen shows how far along they are.
   A file that did not arrive (a cut connection) is asked for again; the game never starts with holes in it. */
window.__A={};window.__An=0;
function __art(k,v){__A[k]=v;__An++;const b=document.body;if(b)b.dataset.p='\n'+Math.round(100*__An/__Al.length)+' %'}
function __artOK(){
  const miss=()=>__Al.filter(k=>!__A[k]);
  if(!miss().length)return true;
  const d=document.createElement('div');
  d.style.cssText='position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;background:#0d0b10;color:#e8d49a;font:14px/1.6 ui-monospace,Menlo,monospace;white-space:pre-line;opacity:1!important;cursor:pointer';
  document.body.appendChild(d);
  let busy=0;
  const get=async()=>{
    if(busy)return;busy=1;const left=miss();let n=0;
    const say=()=>{d.textContent='Descargando los dibujos… / Downloading the art…\n'+Math.round(100*(__Al.length-left.length+n)/__Al.length)+' %'};say();
    const cn='caches'in window?(await caches.keys().catch(()=>[])).filter(k=>k.startsWith('kewun-')).pop():0;
    const c=cn?await caches.open(cn).catch(()=>0):0;
    try{
      for(const k of left){
        const u='a/'+k+'.js';let r=c?await c.match(u):0;
        if(!r||!r.ok){r=await fetch(u);if(!r.ok)r=await fetch(u,{cache:'reload'});if(!r.ok)throw r.status;const t=await r.blob();
          if(c)await c.put(u,new Response(t,{headers:{'Content-Type':'text/javascript; charset=utf-8'}}))}
        n++;say()}
      location.reload();
    }catch(e){
      /* 404: this page is older than the files on the site; take the page again */
      if(e===404&&c&&!sessionStorage.getItem('kyart404')){sessionStorage.setItem('kyart404','1');await c.delete('./');await c.delete('index.html');location.reload();return}
      busy=0;d.textContent='Falta parte del juego: se cortó la conexión.\nToca aquí para seguir descargando. Lo que ya llegó queda guardado.\n\nPart of the game is missing: the connection was cut.\nTap here to go on downloading. What has arrived is kept.'}
  };
  d.onclick=get;addEventListener('online',get);get();
  return false}
