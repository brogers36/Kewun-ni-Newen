const {chromium}=require('playwright');const fs=require('fs');
const MAXMIN=+process.argv[2]||12;
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('file:///home/claude/kewun/www/index.html');await p.waitForTimeout(2000);
await p.addScriptTag({content:fs.readFileSync('bot_page.js','utf8')});
await p.evaluate(()=>{setSlot(1);S=newState('llanka');persist();document.getElementById('title').style.display='none';startCut()});
await p.evaluate(()=>{BOT.way=[
 {map:'ngen',boss:true,when:()=>S.flags.pentukun&&S.flags.epew_pangi,done:()=>(S.pieces||[]).length>=1}]});
const t0=Date.now();let last='',lastChange=Date.now(),wins=0,menus=0,says=0,stuckN=0;const seen=new Set();
const shot=async n=>{try{await p.screenshot({path:'/home/claude/bot/'+n+'.png'})}catch(e){}};
while(Date.now()-t0<MAXMIN*60000){
  const st=await p.evaluate(()=>({mode:typeof mode!=='undefined'?mode:'?',act:typeof active!=='undefined'&&active?active.kind||'x':null,cur:typeof CUR!=='undefined'?CUR:'?',x:typeof P!=='undefined'?P.x:0,y:typeof P!=='undefined'?P.y:0,pcs:S&&S.pieces?S.pieces.length:0,lvl:S?S.lvl:0,txt:(document.getElementById('dlg')||{}).innerText||'',cut:typeof CUT!=='undefined'&&!!CUT}));
  const sig=JSON.stringify([st.mode,st.act,st.cur,st.x,st.y,st.txt.slice(0,40)]);
  if(sig!==last){last=sig;lastChange=Date.now()}
  if(!seen.has(st.cur)){seen.add(st.cur);console.log(((Date.now()-t0)/1000|0)+'s map',st.cur,'lvl',st.lvl,'pieces',st.pcs)}
  if(Date.now()-lastChange>25000){stuckN++;console.log('STUCK 25s:',JSON.stringify(st).slice(0,300));await shot('stuck'+stuckN);
    const bl=await p.evaluate(()=>BOT.log.slice(-6));console.log('  bot:',bl.join(' | '));lastChange=Date.now();if(stuckN>=4)break;
    await p.keyboard.press('Escape');await p.keyboard.press('x');}
  if(st.pcs>=1&&!st.done1){console.log('PIECE 1 at',((Date.now()-t0)/1000|0)+'s');await shot('piece1');break}
  if(st.mode==='battle'){
    if(st.act==='choose'||st.act==='menu'){await p.evaluate(()=>{if(B&&!B.botWon){B.botWon=1;B.en.forEach(e=>{e.hp=0;e.dead=true});victory()}});wins++}
    else await p.keyboard.press('z');
    await p.waitForTimeout(250);continue}
  if(st.act){
    if(st.act==='say'||st.act==='x'){says++;await p.keyboard.press('z');await p.waitForTimeout(220);continue}
    if(st.act==='choose'||st.act==='menu'){menus++;const n=Math.floor(Math.random()*3);await p.waitForTimeout(450);await p.keyboard.press('z');for(let i=0;i<n;i++){await p.keyboard.press('ArrowDown');await p.waitForTimeout(60)}await p.waitForTimeout(320);await p.keyboard.press('z');await p.waitForTimeout(350);continue}
    await p.keyboard.press('z');await p.waitForTimeout(250);continue}
  if(st.cut){await p.keyboard.press('z');await p.waitForTimeout(300);continue}
  const r=await p.evaluate(()=>{try{return BOT.tick()}catch(e){return 'ERR '+e.message}});
  if(r&&String(r).startsWith('ERR'))console.log('bot',r);
  await p.waitForTimeout(r==='step'||r==='final'?40:150);
}
console.log('END',((Date.now()-t0)/1000|0)+'s','wins',wins,'menus',menus,'says',says);
console.log('bot log tail:',(await p.evaluate(()=>BOT.log.slice(-12))).join('\n  '));
console.log('flags:',await p.evaluate(()=>Object.keys(S.flags).join(',')));
console.log('errors',errs.slice(0,10));await shot('end');await b.close()})();
