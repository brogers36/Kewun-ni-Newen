const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto('file:///home/claude/kewun/master/index.html');await p.waitForTimeout(1500);await p.waitForFunction(()=>typeof GEM_READY!=='undefined'&&GEM_READY,null,{timeout:20000});
await p.evaluate(()=>{mStart(MCHK[1])});await p.waitForTimeout(2000);
for(const [h,n,tag] of [['lienkura','Lienkura','c'],['llanka','Llanka','l']]){
 await p.evaluate(([h,n])=>{S.hero=h;S.name=n;S.flags.wen_done=1;active=null;dlg.style.display='none';CREDV=null;playCredits(()=>{window.CDONE=1})},[h,n]);
 await p.waitForTimeout(1500);
 await p.evaluate(()=>{const v=document.getElementById('credv');v.muted=true;v.currentTime=103;v.play()});await p.waitForTimeout(2500);
 console.log(tag,await p.evaluate(()=>{const v=document.getElementById('credv');const c=document.querySelector('#credits canvas');return {t:v.currentTime.toFixed(1),ready:v.readyState,cv:c&&c.style.display}}));
 await p.screenshot({path:'/home/claude/ward2/true_'+tag+'.png'});
 await p.evaluate(()=>{const v=document.getElementById('credv');v.currentTime=109.5});await p.waitForTimeout(1200);
 console.log(' after',await p.evaluate(()=>{const c=document.querySelector('#credits canvas');return c&&c.style.display}));
 await p.evaluate(()=>{document.querySelector('#credits button').click()});await p.waitForTimeout(800);}
console.log('errors',errs);await b.close()})();
