// stepped capture of a scripted battle: node capb.js outdir
const {chromium}=require('playwright');const fs=require('fs');const OUT=process.argv[2];fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:1600,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/kewun/master/index.html');await p.waitForTimeout(1500);await p.waitForFunction(()=>typeof GEM_READY!=='undefined'&&GEM_READY,null,{timeout:20000});
await p.addStyleTag({content:'#pad,#mdbtn,#mTag,.mbtn,#fsbtn{display:none!important}'});
await p.evaluate(()=>{try{mStart(MCHK[1])}catch(e){}});await p.waitForTimeout(2500);
await p.evaluate(()=>{const m=document.querySelector('[id^=mast],#mbar');if(m)m.style.display='none';if(typeof fit==='function')fit()});
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;window.__ts=performance.now();window.__step=n=>{for(let i=0;i<n;i++){window.__ts+=1000/30;loopBody(window.__ts)}};_lt=0;_acc=0});
await p.evaluate(()=>{active=null;dlg.style.display='none';startBattle(['laftrache','laftrache'],{})});
const r=await p.evaluate(()=>{const r=document.getElementById('cv').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}});console.log('clip',r);
let f=0;const shot=async n=>{for(let i=0;i<n;i++){await p.evaluate(()=>__step(1));await p.screenshot({path:OUT+'/'+String(f++).padStart(4,'0')+'.jpg',type:'jpeg',quality:92,clip:r})}};
const enter=async()=>{await p.keyboard.press('Enter')};
const pick=async t=>{await p.locator('#menu .opt',{hasText:t}).first().click()};
const st=async()=>p.evaluate(()=>[active&&active.kind,(active&&active.kind==='menu'?document.getElementById('menu').innerText:dlg.innerText).replace(/\n/g,' | ').slice(0,140)]);
await shot(40);await enter();await shot(50);
await pick('amutu-');await shot(45);console.log(await st());
await pick('Kom');await shot(45);console.log(await st());
await pick('-mu');await shot(10);console.log(await st());
for(let k=0;k<6;k++){await shot(45);const s=await st();console.log(s);if(s[0]==='say')await enter();else break}
await shot(20);
console.log('frames',f,errs.slice(0,3));
console.log(await p.evaluate(()=>[active&&active.kind,dlg.innerText.slice(0,120)]));
await b.close()})();
