const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:devices['iPhone 13'].userAgent});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto('file:///home/claude/kewun/www/index.html');await p.waitForTimeout(2500);
await p.evaluate(()=>{setSlot(1);S=newState('ayelen');persist();document.getElementById('title').style.display='none';loadMap('lof',10,10);S.flags.intro=1});await p.waitForTimeout(2500);
console.log('pad visible:',await p.evaluate(()=>getComputedStyle(document.getElementById('pad')).display));
const tapA=async()=>{const c=await p.evaluate(()=>{const d=document.getElementById('dlg');const m=document.getElementById('menu');const e=(d&&d.offsetParent&&getComputedStyle(d).display!=='none')?d:document.getElementById('cv');const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});await p.touchscreen.tap(c[0],c[1])};
// 1 quiz guard by tapping A fast
await p.evaluate(()=>{active=null;dlg.style.display='none';menu.style.display='none';window.PK=[];say([N('uno','one'),N('dos','two'),N('tres','three')],()=>choose({m:'Quiz?'},[{m:'A'},{m:'B'},{m:'C'}],k=>PK.push(k)))});await p.waitForTimeout(300);
for(let i=0;i<10;i++){await tapA();await p.waitForTimeout(110)}
console.log('fast taps x10: picked',await p.evaluate(()=>PK.length),'menu open',await p.evaluate(()=>!!active&&active.kind));
await p.screenshot({path:'/home/claude/ward2/ph_quiz.png'});
await p.waitForTimeout(500);await tapA();await p.waitForTimeout(450);await tapA();await p.waitForTimeout(300);
console.log('then two slow taps: picked',await p.evaluate(()=>PK.slice()));
// direct tap on an option right after dialogue
await p.evaluate(()=>{active=null;menu.style.display='none';PK=[];say([N('x','x')],()=>choose({m:'Q2'},[{m:'A'},{m:'B'}],k=>PK.push(k)))});await p.waitForTimeout(300);
await tapA();await p.waitForTimeout(120);const opt=await p.$('#menu .opt:nth-child(3), #menu [data-i="1"]');
const box=await p.evaluate(()=>{const o=[...menu.querySelectorAll('*')].filter(e=>e.textContent.trim()==='B'&&e.children.length===0)[0];if(!o)return null;const r=o.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
if(box){await p.touchscreen.tap(box[0],box[1]);await p.waitForTimeout(200);console.log('tap on option B 120ms after dialogue: picked',await p.evaluate(()=>PK.slice()));await p.waitForTimeout(500);await p.touchscreen.tap(box[0],box[1]);await p.waitForTimeout(300);console.log('tap on B again later:',await p.evaluate(()=>PK.slice()))}
// 2 ending hint
await p.evaluate(()=>{active=null;menu.style.display='none';dlg.style.display='none';startBattle(['laftrache','laftrache'],{})});await p.waitForTimeout(1500);
await p.evaluate(()=>{active=null;dlg.style.display='none';B.hintEnd=1;pickEnd(Object.keys(ROOTS)[0],0,'all')});await p.waitForTimeout(500);
await p.screenshot({path:'/home/claude/ward2/ph_end.png'});
// 3 flier
const fly=await p.evaluate(()=>Object.keys(ET).find(t=>ET[t].fly&&!ET[t].boss));
await p.evaluate(f=>{for(const r of ['nagtu','nepe'])if(!S.roots.includes(r))S.roots.push(r);S.flags.tipFly=0;active=null;menu.style.display='none';startBattle([f],{})},fly);await p.waitForTimeout(800);
for(let i=0;i<3;i++){const t=await p.evaluate(()=>active&&active.kind==='say'?dlg.innerText.slice(0,80):null);if(t&&t.includes('Nagtu')){await p.screenshot({path:'/home/claude/ward2/ph_tip.png'});break}await tapA();await p.waitForTimeout(600)}
await p.evaluate(()=>{active=null;dlg.style.display='none';menu.style.display='none';B.hintRoot='nagtu';battleMenu()});await p.waitForTimeout(500);await p.screenshot({path:'/home/claude/ward2/ph_fly.png'});
// 4 lof marker + guide arrows
await p.evaluate(()=>{active=null;menu.style.display='none';dlg.style.display='none';mode='map';S.flags.pentukun=0;S.flags.pentu_prac=0;loadMap('rupu',5,6)});await p.waitForTimeout(2500);await p.screenshot({path:'/home/claude/ward2/ph_rupu.png'});
await p.evaluate(()=>{loadMap('lof',6,11)});await p.waitForTimeout(3000);await p.screenshot({path:'/home/claude/ward2/ph_lof.png'});
console.log('errors',errs);await b.close()})();
