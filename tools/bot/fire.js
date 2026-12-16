const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto('file:///home/claude/kewun/master/index.html');await p.waitForTimeout(1500);await p.waitForFunction(()=>typeof GEM_READY!=='undefined'&&GEM_READY,null,{timeout:20000});
await p.evaluate(()=>{mStart(MCHK[1])});await p.waitForTimeout(2500);
for(const [hero,name,tag] of [['lienkura','Lienkura','carmen'],['llanka','Llanka','llanka']]){
await p.evaluate(([h,n])=>{S.hero=h;S.name=n;S.flags.wen_done=1;S.flags.lk_won=0;active=null;dlg.style.display='none';menu.style.display='none';startEndCut();ECUT.i=ECUT.L.length-1;ECUT.t=400},[hero,name]);
await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{try{renderEndCut();return 'ok'}catch(e){return 'ERR '+e.message+' '+(e.stack||'').split('\n').slice(0,3).join(' | ')}}));console.log(await p.evaluate(()=>({mode,ecut:!!ECUT,i:ECUT&&ECUT.i,n:ECUT&&ECUT.L.length,cut:typeof CUT!=='undefined'&&!!CUT})));await p.evaluate(()=>{dlg.style.display='none'});
const clip=await p.evaluate(()=>{const r=document.getElementById('cv').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}});
await p.screenshot({path:'/home/claude/ward2/fire_'+tag+'.png'});
await p.evaluate(()=>{ECUT=null;mode='map';document.getElementById('ui').classList.remove('cutm')});}
console.log('errors',errs);await b.close()})();
