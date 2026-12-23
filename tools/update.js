/* Update test for the installed game: an old copy (OLD dir) is opened and saved, then the site changes to www/. Checks that the switch
   happens, that a cut download never breaks the saved game, that it opens without a connection, and what a later small update downloads.
     OLD=/tmp/oldsite/www NODE_PATH=... node tools/update.js */
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{chromium}=require('playwright');
const NEW=(process.env.NEW||path.join(__dirname,'..','www')),OLD=process.env.OLD;
let root=OLD,down=false,cutAfter=Infinity,bytes=0,art=0,over={};
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.txt':'text/plain','.webmanifest':'application/json','.png':'image/png','.mp4':'video/mp4'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]).replace(/^\/www/,'');if(u==='/'||u==='')u='/index.html';
  if(down){q.socket.destroy();return}
  const f=path.join(root,u);if(!over[u]&&!fs.existsSync(f)){r.writeHead(404);r.end('no');return}
  if(u.startsWith('/a/')){art++;if(art>cutAfter){q.socket.destroy();return}}
  if(process.env.LOG&&!u.startsWith('/a/'))console.log('     ',u,q.headers['sec-fetch-dest'],q.headers.referer||'');const b=over[u]||fs.readFileSync(f);if(!u.endsWith('.mp4'))bytes+=b.length;r.writeHead(200,{'Content-Type':T[path.extname(u)]||'application/octet-stream','Cache-Control':'no-store'});r.end(b)}).listen(8765);
const W=ms=>new Promise(r=>setTimeout(r,ms)),ver=d=>fs.readFileSync(path.join(d,fs.existsSync(path.join(d,'build.txt'))?'build.txt':'version.txt'),'utf8').trim();
let fails=0;const ok=(c,m,x)=>{console.log((c?'ok   ':'FAIL ')+m+(x!==undefined?'  '+x:''));if(!c)fails++};
const zero=()=>{bytes=0;art=0;cutAfter=Infinity};
(async()=>{
  const open=async d=>chromium.launchPersistentContext(d,{executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox'],proxy:undefined,viewport:{width:900,height:450}});
  const st=p=>p.evaluate(()=>({v:window.KEWUN_BUILD,m:typeof mode!=='undefined'?mode:'dead',boot:document.body.classList.contains('boot'),n:window.__An})).catch(e=>({v:'?',m:'nav'}));
  const wait=async(p,f,ms)=>{const t=Date.now();let s;while(Date.now()-t<ms){s=await st(p);if(f(s))return s;await W(400)}return s};
  const saved=p=>p.evaluate(async()=>{const o={};for(const k of await caches.keys()){const c=await caches.open(k),ks=await c.keys();o[k]=ks.filter(x=>/\/a\//.test(x.url)).length+' art, page '+(await(await c.match('./')||new Response('')).text()).match(/KEWUN_BUILD='([^']*)'/)?.[1]}return JSON.stringify(o)});
  const go=async ctx=>{const p=ctx.pages()[0]||await ctx.newPage();p.removeAllListeners('pageerror');p.on('pageerror',e=>console.log('   err',e.message.slice(0,100)));await p.goto('http://localhost:8765/www/',{timeout:60000}).catch(e=>console.log('   goto',e.message.slice(0,60)));return p};
  const V0=ver(OLD),V1=ver(NEW);
  for(const cut of[0,20]){
    console.log(cut?'\n== old copy installed; the first update is cut after '+cut+' files':'\n== old copy installed; the site changes');
    const d=fs.mkdtempSync(path.join(os.tmpdir(),'kyupd'));root=OLD;down=false;zero();over={};
    let c=await open(d),p=await go(c);await wait(p,s=>s.m==='title',30000);await W(3000);await go(c);await wait(p,s=>s.m==='title',30000);await W(3000);
    console.log('  ',await saved(p));await c.close();
    c=await open(d);down=true;p=await go(c);let s=await wait(p,s=>s.m==='title',30000);ok(s.v===V0&&s.m==='title','old copy opens without a connection');await c.close();
    root=NEW;down=false;zero();if(cut)cutAfter=cut;
    c=await open(d);p=await go(c);
    if(cut){await W(14000);console.log('  ',await saved(p));down=true;await c.close();
      c=await open(d);p=await go(c);s=await wait(p,s=>s.m==='title',20000);ok(s.m==='title'&&s.v===V0,'after the cut, still the whole old game, offline',JSON.stringify(s));await c.close();
      down=false;zero();c=await open(d);p=await go(c)}
    s=await wait(p,s=>s.v===V1&&s.m==='title',60000);ok(s.v===V1&&s.m==='title','switched to the new version by itself',JSON.stringify(s)+' '+(bytes/1e6).toFixed(1)+' MB, art files '+art);
    await W(6000);console.log('  ',await saved(p));await c.close();
    down=true;c=await open(d);p=await go(c);s=await wait(p,s=>s.m==='title',30000);ok(s.v===V1&&s.m==='title'&&!s.boot,'new copy opens without a connection',JSON.stringify(s));await c.close();
    if(!cut){ // a later update that changes one art file
      down=false;zero();const V2='test-202701010000';let h=fs.readFileSync(path.join(NEW,'index.html'),'utf8');const a=h.match(/src="a\/([0-9a-f]{12})\.js"/)[1];
      h=h.split(a).join('ffffffffffff').split(V1).join(V2);over={'/index.html':Buffer.from(h),'/build.txt':Buffer.from(V2),['/a/ffffffffffff.js']:Buffer.from(fs.readFileSync(path.join(NEW,'a',a+'.js'),'utf8').replace(a,'ffffffffffff'))};
      c=await open(d);p=await go(c);s=await wait(p,s=>s.v===V2&&s.m==='title',40000);ok(s.v===V2,'a later update',(bytes/1e6).toFixed(1)+' MB, art files '+art);await W(5000);console.log('  ',await saved(p));await c.close();over={}}
  }
  console.log('\n== a new player, the connection cut after 15 files');
  {const d=fs.mkdtempSync(path.join(os.tmpdir(),'kyupd'));root=NEW;down=false;zero();cutAfter=15;let c=await open(d),p=await go(c);await W(4000);
   ok((await p.evaluate(()=>document.body.innerText)).includes('Tap here'),'says the download was cut');await p.screenshot({path:'/tmp/cut.png'});
   zero();await p.mouse.click(300,200);let s=await wait(p,s=>s.m==='title',40000);ok(s.m==='title','one tap finishes it','art files asked for '+art);await W(6000);await c.close();
   down=true;c=await open(d);p=await go(c);s=await wait(p,s=>s.m==='title',30000);ok(s.m==='title','opens without a connection after one visit',JSON.stringify(s));await c.close()}
  console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)
})();
