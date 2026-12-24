/* plays the main story in order, following only what the game shows: the guide's map and the gold arrows. Dialogue is read at once, questions are answered
   by trying (a wrong answer is remembered), fights are won at once, cave puzzles are skipped (cvmech.js covers them). Prints each step, what was open, and where it gets stuck. */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,200)));
p.on('console',m=>{const t=m.text();if(t.startsWith('§'))console.log(t.slice(1))});
await p.goto('file://'+process.cwd()+'/master/index.html');await p.waitForTimeout(5000);
const start=process.argv[2]||'Lafkenche · inicio',max=+(process.argv[3]||260);
await p.evaluate(async([start,max])=>{const O=s=>console.log('§'+s),W=ms=>new Promise(r=>setTimeout(r,ms));
 const Q=[],mem={},spoken=[];let lastK=null,lastV=null,why='';
 window.LOG=[];playCredits=function(d){O('  (credits)');Q.push(d)};kukuTour=function(d){Q.push(d)};buildVerb=function(q,cb){Q.push(()=>cb(true,q.target))};askText=function(p,cb){Q.push(()=>cb('x'))};for(const k of ['renderMap'])try{eval(k+'=function(){}')}catch(e){}
 say=function(ls,cb){const t=(Array.isArray(ls)?ls:[ls]).map(l=>l&&((l.who?l.who+': ':'')+(l.m?l.m+' ':'')+(l.es||''))).join(' / ');spoken.push(t);Q.push(()=>{for(const l of Array.isArray(ls)?ls:[ls])try{l&&l.fx&&l.fx()}catch(e){O('  ERR fx '+e.message)}cb&&cb()})};
 choose=function(q,opts,cb,cancel){const k=JSON.stringify([typeof q==='string'?q:(q&&(q.m||'')+(q.es||'')),opts.map(o=>o.m).sort()]);const bad=mem[k]=mem[k]||{};let c=opts.filter(o=>!bad[o.m]&&!(o.v==='x'||o.v==='_book'||o.v===null||o.v==='u'));if(!c.length){mem[k]={};c=opts.filter(o=>o.v!=='x'&&o.v!==null);if(!c.length)c=opts}
   if(B&&B.kyQ&&opts.some(o=>o.v===B.kyQ.a)){Q.push(()=>cb(B.kyQ.a));return}const pt=opts.find(o=>o.m==='Santiago mew amuan')||(opts.some(o=>o.m==='Wallmapu mew amuan')&&opts.find(o=>o.v===0));if(pt){Q.push(()=>cb(pt.v));return}window.RP=window.RP||{};const rk=typeof q==='string'?q:k.replace(/^\["[^"]*"/,'');RP[rk]=(RP[rk]||0)+1;if(RP[rk]>9){const ex=opts.find(o=>o.v==='x'||o.v===null||/Pewkayal|Volver|Wüño/.test(o.m||''))||(cancel?{v:null}:null);if(ex&&RP[rk]<30){Q.push(()=>cb(ex.v));return}}const o=c[Math.floor(Math.random()*c.length)];lastK=k;lastV=o.m;(window.CH=window.CH||[]).push([k,o.m]);if(CH.length>60)CH.shift();Q.push(()=>cb(o.v))};
 const _tr=track;track=function(topic,ok){if(!ok&&lastK)mem[lastK][lastV]=1;return _tr.apply(this,arguments)};
 const drain=async()=>{window.RP={};let idle=0,n=0;while(idle<6&&n++<9000){if(n===3300)O('  drain '+n+' mode '+mode+' cur '+CUR+' said '+(spoken.slice(-1)[0]||'').slice(0,160)+' ch '+JSON.stringify((window.CH||[]).slice(-1)).slice(0,200));if(mode==='palin'){window.PN=(window.PN||0)+1;if(PN>6){PN=0;Q.length=0;mode='map';active=null;continue}}
   if(Q.length){idle=0;const f=Q.shift();try{f()}catch(e){O('  ERR in callback '+e.message)}continue}
   if(B&&mode==='battle'){idle=0;if(!B._w||performance.now()-B._w>4000){B._w=performance.now();try{B.en.forEach(e=>{e.hp=0;e.dead=true});S.hp=maxHP();B.qok=1;victory()}catch(e){O('  ERR victory '+e.message);B=null;mode='map'}}await W(40);continue}
   if(mode!=='map'){idle=0;await W(50);if(n>1500){O('  mode stays '+mode);mode='map'}continue}
   if(active&&active.kind==='wait'){idle=0;await W(60);if(n>1200)active=null;continue}idle++;await W(25)}active=null};
 const okReq=(e,F)=>!e.req||F[e.req];
 /* everywhere you can walk now, without saving anything the loading does */
 const survey=(cheat)=>{const sv=JSON.stringify(S),at=[CUR,P.x,P.y],F0=JSON.parse(sv).flags,_s=say,_c=choose,_b=startBattle;say=()=>{};choose=()=>{};startBattle=()=>{};const C={},QQ=[at],seen=new Set();
  while(QQ.length){const [m,x,y,fr]=QQ.shift(),key=m+x+','+y;if(seen.has(key)||(C[m]&&C[m].bad))continue;seen.add(key);
   if(!C[m]){try{active=null;S=JSON.parse(sv);loadMap(m,x,y,true)}catch(e){C[m]={bad:1};continue}if(CUR!==m){C[m]={bad:1,jump:CUR};QQ.push([CUR,P.x,P.y,fr]);continue}C[m]={M,grid:grid.map(r=>r.slice()),ents:ents.map(e=>({id:e.id,kind:e.kind,x:e.x,y:e.y,fixed:e.fixed,boss:e.boss,mini:e.mini})),vis:{},fr}}
   const c=C[m],den=cheat&&/^[a-z]*d[1-5]$|^ngen/.test(m);const q=[[x,y]];c.vis[x+','+y]=1;
   while(q.length){const [a,d]=q.pop();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=a+dx,ny=d+dy,k=nx+','+ny;if(c.vis[k])continue;const M_=c.M,dr=(M_.doors||{})[k];
     if(dr&&dr.to&&(okReq(dr,F0)||den)){QQ.push([dr.to,dr.x,dr.y,m]);continue}
     if(!c.grid[ny]||c.grid[ny][nx]==null){const dir=nx<0?'left':ny<0?'up':ny>=M_.h?'down':nx>=M_.w?'right':null,E=dir&&(M_.edges||{})[dir];if(E&&E.to&&okReq(E,F0))QQ.push([E.to,E.x!=null?E.x:nx,E.y!=null?E.y:ny,m]);continue}
     const ch=c.grid[ny][nx];if(ch==='S'&&M_.stairs&&M_.stairs.to&&(okReq(M_.stairs,F0)||den)){QQ.push([M_.stairs.to,M_.stairs.x,M_.stairs.y,m]);continue}
     if(den?ch==='#':(!WALK.has(ch)&&ch!=='B'))continue;if(c.ents.some(e=>e.fixed&&e.kind==='npc'&&e.x===nx&&e.y===ny))continue;c.vis[k]=1;q.push([nx,ny])}}}
  S=JSON.parse(sv);active=null;loadMap(at[0],at[1],at[2],true);S=JSON.parse(sv);say=_s;choose=_c;startBattle=_b;active=null;return C};
 const next=(c,x,y)=>[[0,1],[0,-1],[1,0],[-1,0]].map(([a,d])=>[x+a,y+d,a?(a>0?'left':'right'):(d>0?'up':'down')]).find(([a,d])=>c.vis[a+','+d]);
 const sig=()=>JSON.stringify([S.flags]).length+'|'+Object.keys(S.flags).filter(k=>!/^vm:|^seen|Hint|_hint/.test(k)).map(k=>k+S.flags[k]).join();
 const goAct=async(C,m,x,y,label)=>{const c=C[m];const s=next(c,x,y);if(window.TR)O('  go '+m+' '+x+','+y+' '+label+' s '+s);if(!s)return false;active=null;const path=[];let t=m;while(t&&t!==CUR&&path.length<60){path.unshift(t);t=C[t]&&C[t].fr}
   if(CUR!==m){for(const id of path){const v=Object.keys(C[id].vis)[0].split(',').map(Number);loadMap(id,v[0],v[1]);await drain();if(CUR!==id&&!path.includes(CUR)){return 'moved'}}}
   if(CUR!==m)return 'moved';P.x=P.fx=s[0];P.y=P.fy=s[1];P.dir=s[2];P.moving=false;try{onStep()}catch(e){}await drain();if(CUR!==m)return 'moved';
   const e=ents.find(e=>e.id&&e.id===label);if(e){e.wait=200;const pp=next({vis:Object.fromEntries(Object.keys(c.vis).map(k=>[k,1]))},e.x,e.y);if(pp){P.x=P.fx=pp[0];P.y=P.fy=pp[1];P.dir=pp[2]}}
   if(window.TR)O('  interact');try{interact()}catch(er){O('  ERR interact '+er.message)}if(window.TR)O('  back');await drain();return CUR!==m?'moved':true};
 mStart(MCHK.find(c=>c.m.includes(start)));await drain();
 const tried={};const pk=()=>{const F=S.flags,g=guideTarget();return (g?g.map+g.es:'')+Object.keys(F).filter(k=>!/:|^seen|ch\d|_said|told|Hint/.test(k)).map(k=>k+F[k]).join('')};let stuck=0,lastGuide='';const maxTasks={};
 for(let step=0;step<max;step++){const F=S.flags;if(F.stgo_done){O('*** THE END reached at step '+step);break}
  const g=guideTarget(),before=sig();let C=survey(false);const gk=g?g.map+' · '+g.es:'(none)';
  const ar=[];for(const m in C)if(!C[m].bad)for(const e of C[m].ents)if(e.id&&e.kind==='npc'&&mainMarked(m,e.id))ar.push([m,e]);
  if(g&&/purple|moradas/.test(g.es+g.en))for(const q of optList())if(C[q.map]&&!C[q.map].bad&&/^s_/.test(q.map)){const e=C[q.map].ents.find(e=>e.id===q.id);if(e)ar.push([q.map,e])}
  const reach=g&&C[g.map]&&!C[g.map].bad;
  if(gk!==lastGuide){lastGuide=gk;const hops=(()=>{let n=0,t=g&&g.map;while(t&&t!==CUR&&n<60){t=C[t]&&C[t].fr;n++}return n})();
    O('['+step+'] '+Math.round(performance.now()/1000)+'s at '+CUR+' lvl '+S.lvl+' → '+gk+' | reachable '+(reach?'yes ('+hops+' maps)':'NO')+' | gold arrows: '+ar.map(a=>a[0]+':'+a[1].id).join(' ')+' | side tasks '+(()=>{try{return optList().length}catch(e){return '?'}})()+' | open in Küdaw '+(()=>{questLines();return QL.filter(q=>!q.done).length})())}
  /* the guide points off the edge of a map */
  if(g&&g.dir&&reach){const c=C[g.map],v=Object.keys(c.vis).map(q=>q.split(',').map(Number)).find(([x,y])=>g.dir==='left'?x===0:g.dir==='right'?x===c.M.w-1:g.dir==='up'?y===0:y===c.M.h-1);
   if(v){loadMap(g.map,v[0],v[1]);await drain();O('   (walks off '+g.map+' to the '+g.dir+')');tryMove(g.dir);await W(1500);await drain();if(CUR!==g.map||sig()!==before)continue}}
  /* things to do, in the order a player would: arrows (the guide's map first), then everything else on the guide's map */
  const L=ar.sort((a,b)=>(b[0]===(g&&g.map))-(a[0]===(g&&g.map))).map(([m,e])=>[m,e.x,e.y,e.id]);
  if(reach){const c=C[g.map];for(const e of c.ents)if(e.kind==='npc'||e.kind==='animal'||e.boss)L.push([g.map,e.x,e.y,e.id]);
    c.grid.forEach((r,y)=>r.forEach((ch,x)=>{if((!WALK.has(ch)&&!/^[#SFU~TtB]$/.test(ch)&&c.grid.flat().filter(q=>q===ch).length<5)||(c.M.signs&&c.M.signs[x+','+y])||(ch==='v'))L.push([g.map,x,y,'tile '+ch])}))}
  let moved=false;for(const [m,x,y,id] of L){const k=pk()+m+x+','+y+id;if((tried[k]=(tried[k]||0)+1)>2||(id&&/pal/.test(id)))continue;const r=await goAct(C,m,x,y,id);if(sig()!==before||r==='moved'){moved=true;LOG.push(id);break}}
  if(moved){stuck=0;await W(650);await drain();continue}
  /* a cave: skip its puzzles, go to its deepest unbeaten boss */
  if(g&&!reach){const fam=[['d1','d2','d3','ngen'],['nd1','nd2','nd3','ngen2'],['pd1','pd2','pd3','ngen3'],['wd1','wd2','wd3','ngen4'],['ed1','ed2','ed3','ngen5'],['fd1','fd2','fd3','fd4','fd5','g_ngoyman'],['s_m1','s_m2','s_m3']].map(m=>({maps:m})).find(c=>c.maps.includes(g.map));
    if(fam){const F1=fam.maps[0],door=Object.keys(C).some(m=>!C[m].bad&&(Object.values(C[m].M.doors||{}).concat(Object.values(C[m].M.edges||{}),C[m].M.stairs||[]).some(d=>d&&d.to===F1)));
      O('   (cave) '+fam.maps.join(' ')+' entrance reached: '+(!!(C[F1]&&!C[F1].bad))+(door?'':' (door not seen)'));
      if(C[F1]&&!C[F1].bad){for(const m of fam.maps){active=null;const at=(MAPS[m].ents||[]).find(e=>e.kind==='enemy')||{x:3,y:3};loadMap(m,at.x,at.y);await drain();
        for(let q=0;q<5;q++){if(CUR!==m)break;const en=ents.find(q=>q.kind==='enemy'&&(q.boss||(q.mini&&!q._dn)));if(!en)break;en._dn=1;O('      '+m+' '+(en.boss?'boss':'mini')+' '+en.party);try{engage(en)}catch(er){O('  ERR engage '+er.message)}await drain();await W(700);await drain()}}
        if(sig()!==before)continue}}}
  /* nothing from the people: look around (rare things on the ground to step on or touch), here and in the maps nearest the guide's */
  {const reg=g&&MAPS[g.map]?MAPS[g.map].region:'',ids=Object.keys(C).filter(m=>!C[m].bad&&MAPS[m].region===reg).sort((a,b)=>(b===g.map)-(a===g.map)||(ar.some(q=>q[0]===b))-(ar.some(q=>q[0]===a)));let mv=false;const pk0=pk();
   for(const m of ids){if(mv)break;const cnt={},c=C[m];c.grid.forEach(r=>r.forEach(ch=>cnt[ch]=(cnt[ch]||0)+1));const T_=[];
    c.grid.forEach((r,y)=>r.forEach((ch,x)=>{if(cnt[ch]>8||/^[#SFU~]$/.test(ch))return;if(WALK.has(ch)){if(c.vis[x+','+y])T_.push([x,y,1,ch])}else if(next(c,x,y))T_.push([x,y,0,ch])}));
    for(const e of c.ents)if(e.kind==='npc'||e.kind==='animal')T_.push([e.x,e.y,0,e.id||'npc']);
    for(const [x,y,st,ch] of T_){const k='x'+m+x+','+y+(st?'':pk());if(tried[k])continue;tried[k]=1;if(/pal/.test(ch))continue;let r;
      if(st){if(CUR!==m){const v=Object.keys(c.vis)[0].split(',').map(Number);loadMap(m,v[0],v[1]);await drain();if(CUR!==m){mv=true;break}}P.x=P.fx=x;P.y=P.fy=y;P.moving=false;try{onStep()}catch(e){O('  ERR step '+e.message)}await drain()}
      else r=await goAct(C,m,x,y,ch);
      if(pk()!==pk0||CUR!==m){mv=true;O('   (searching) '+m+' '+ch+' '+x+','+y);break}}}
   if(mv){stuck=0;continue}}
  /* still inside a den: whoever is here may lead out; then walk back out (its doors were opened on the way in) */
  if(/^[a-z]*d[1-5]$|^ngen|^g_ngoyman$|^s_m[123]$/.test(CUR)){const c=C[CUR],m0=CUR;let mv=false;for(const e of c.ents)if(e.kind==='npc'){const k='den'+pk()+m0+e.id;if((tried[k]=(tried[k]||0)+1)>4)continue;O('   (in the den) talks to '+e.id);await goAct(C,m0,e.x,e.y,e.id);if(CUR!==m0||sig()!==before){mv=true;break}}
   if(mv)continue;const out={ngen:['inaltu',21,5],ngen2:['n_mawida',28,4],ngen3:['p_pillan',28,4],ngen4:['w_inaltu',24,6],ngen5:['e_meseta',20,6]}[CUR];if(out){O('   (walks back out to '+out[0]+')');loadMap(...out);await drain();continue}}
  stuck++;if(stuck>3){O('!!! STUCK at '+CUR+' guide '+gk+' reach '+reach+' arrows '+ar.map(a=>a[1].id)+' last said: '+spoken.slice(-3).join(' || ').slice(0,900));break}}
 O('steps talked to: '+LOG.length)},[start,max]);
console.log('ERR',[...new Set(errs)].slice(0,8));await b.close()})();
