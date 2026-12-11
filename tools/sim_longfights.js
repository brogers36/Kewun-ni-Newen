const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/kewun/master/index.html');await p.waitForTimeout(3000);
const idx=await p.evaluate(()=>MCHK.map((m,i)=>[i,m.m,m.lvl]));
const pick={};for(const [i,m,l] of idx){for(const r of ['Lafkenche','Nagche','Pewenche','Williche','Puel']){if(!pick[r]&&m&&m.startsWith(r))pick[r]=i}}
console.log(JSON.stringify(pick));
for(const [r,ck] of Object.entries(pick)){await p.evaluate((ck)=>mStart(MCHK[ck]),ck);await p.waitForTimeout(1300);
 const out=await p.evaluate(()=>{const S0=JSON.stringify(S),res=[];
  const parties=ents.filter(e=>e.party&&!e.boss&&!e.mini&&e.party.every(t=>ET[t]&&!ET[t].boss)).map(e=>e.party);
  if(!parties.length)return 'no parties on '+CUR;
  const sim=(dl,mode,hpm)=>{const s0=JSON.parse(S0);Object.assign(S,s0);S.lvl+=dl;S.baseMax+=HPQ*dl;S.baseAtk+=dl;S.baseDef+=Math.floor(dl/2);
    LONGF=(mode==='lf');let rounds=0,loss=0,N=600;
    for(let n=0;n<N;n++){const party=parties[n%parties.length],en=party.map(t=>{return mkEnemy(t)});
      let r=0,lost=0;while(en.some(e=>e.hp>0)&&r<30){r++;
        if(Math.random()>.2){const d=Math.round(atk()*1.5)+Math.floor(Math.random()*3);en.forEach(e=>{if(e.hp>0)e.hp-=eRed(e,d)})}
        for(const e of en){if(e.hp<=0)continue;const T=ET[e.t],dm=(e.am||1)*(mode==='new'?ORDHIT:mode==='lf'?LF_HIT:1);
          const raw=Math.round((T.atk+Math.floor(progK()*.6)+Math.floor(Math.random()*3)-1)*dm);lost+=Math.max(1,raw-def(),Math.round(raw*.6))}}
      rounds+=r;loss+=lost/maxHP()}
    return {dl,mode,lvl:S.lvl,piwke:Math.ceil(maxHP()/HPQ),rounds:+(rounds/N).toFixed(2),pctNewenPerFight:Math.round(100*loss/N)}};
  for(const dl of [-3,0,5])for(const [m,h] of [['new',1],['lf',1]]){
    // 'old' = before today (balance as of Dec 7 is gone; approximate with today's balance and ×1 bite)
    res.push(sim(dl,m,h))}
  Object.assign(S,JSON.parse(S0));LONGF=true;return {map:CUR,region:M.region,parties:parties.length,res}});
 console.log(r,out.res.map(x=>x.mode+' lv'+x.lvl+' ('+(x.dl>0?'+':'')+x.dl+') piwke '+x.piwke+': '+x.rounds+' rounds, '+x.pctNewenPerFight+'% newen').join(' | '))}
console.log(errs);await b.close()})();
