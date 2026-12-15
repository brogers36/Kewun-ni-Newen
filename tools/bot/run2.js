const {chromium}=require('playwright');const fs=require('fs');
const SEG=[[3,'boss',1],[10,'boss',2],[18,'boss',3],[26,'boss',4],[35,'boss',5]];
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const [ci,kind,want] of SEG){
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,250)));
await p.goto('file:///home/claude/kewun/master/index.html');await p.waitForTimeout(1500);await p.waitForFunction(()=>typeof GEM_READY!=='undefined'&&GEM_READY,null,{timeout:20000});
await p.addScriptTag({content:fs.readFileSync('bot_page.js','utf8')});
await p.evaluate(i=>{mStart(MCHK[i])},ci);await p.waitForTimeout(2500);
const name=await p.evaluate(i=>MCHK[i].m,ci);
if(kind==='boss')await p.evaluate(()=>{BOT.way=[{boss:true,map:CUR,done:()=>false}]});
const p0=await p.evaluate(()=>(S.pieces||[]).length);
const t0=Date.now();let ok=false,last='',lc=Date.now(),note='';
while(Date.now()-t0<180000){
  const st=await p.evaluate(()=>({mode,act:active?active.kind||'x':null,cur:CUR,x:P.x,y:P.y,pcs:(S.pieces||[]).length,f:S.flags,txt:(document.getElementById('dlg')||{}).innerText||''}));
  if(kind==='lof'&&st.f[want]&&!st.act){ok=true;note='met lonko on '+st.cur;break}
  if(kind==='boss'&&st.pcs>p0&&!st.act&&st.mode==='map'){ok=true;note='piece '+st.pcs+' on '+st.cur;break}
  const sig=JSON.stringify([st.mode,st.act,st.cur,st.x,st.y,st.txt.slice(0,40)]);if(sig!==last){last=sig;lc=Date.now()}
  if(Date.now()-lc>30000){note='STUCK: '+JSON.stringify({mode:st.mode,act:st.act,cur:st.cur,x:st.x,y:st.y,txt:st.txt.slice(0,120)})+' | bot: '+(await p.evaluate(()=>BOT.log.slice(-3).join(' / ')));await p.screenshot({path:'/home/claude/bot/stuck_'+ci+'.png'});break}
  if(st.mode==='battle'&&st.act==='menu'&&await p.evaluate(()=>!!(B&&!B.botWon))){await p.evaluate(()=>{B.botWon=1;B.en.forEach(e=>{e.hp=0;e.dead=true});victory()});await p.waitForTimeout(250);continue}
  if(st.mode==='battle'&&st.act!=='menu'){await p.keyboard.press('z');await p.waitForTimeout(250);continue}
  if(st.act==='menu'){const n=Math.floor(Math.random()*3);await p.waitForTimeout(450);await p.keyboard.press('z');for(let i=0;i<n;i++){await p.keyboard.press('ArrowDown');await p.waitForTimeout(60)}await p.waitForTimeout(320);await p.keyboard.press('z');await p.waitForTimeout(350);continue}
  if(st.act){await p.keyboard.press('z');await p.waitForTimeout(220);continue}
  const r=await p.evaluate(()=>{try{return BOT.tick()}catch(e){return 'ERR '+e.message}});if(String(r).startsWith('ERR'))note+=' '+r;
  await p.waitForTimeout(r==='step'||r==='final'?40:150)}
console.log((ok?'OK   ':'FAIL ')+name+' ('+((Date.now()-t0)/1000|0)+'s): '+note+(errs.length?' ERRORS: '+errs.join(' || '):''));
await p.context().close()}
await b.close()})();
