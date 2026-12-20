/* Dec 20: reshapes the dungeon rooms without touching their rows: rock (or root, basalt, stone...) outcrops fill the inside corners
   and a few features stand in the open rooms, as M.solid tiles (src/dgdecor.js, painted per dungeon by src/dgskin.js).
   Rules: never on or within 2 tiles of anything that is not plain floor or wall (doors, stairs, chests, plates, stones, torches,
   blocks, keys...), of an entity, sign, chest, konew, puzzle tile or edge exit; never where it would cut any floor tile off
   from the others; interior features only where all 8 neighbours are floor and the map has no push blocks.
   Usage: node tools/dg_decor.js  (rewrites src/dgdecor.js)
   Runs the rules inside the built master copy (master/index.html), where the maps with all their parts are loaded. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
function GEN(){const LOG=[];const console={log:(...a)=>LOG.push(a.join(' '))};
const IDS=['d1','d2','d3','nd1','nd2','nd3','pd1','pd2','pd3','wd1','wd2','wd3','ed1','ed2','ed3','fd1','fd2','fd3','fd4','fd5'];
function avoidSet(id,rows){const A=[];const m=MAPS&&MAPS[id]||{};
  const add=k=>{const [x,y]=String(k).split(',').map(Number);if(!isNaN(x))A.push([x,y])};
  for(const o of [m.chests,m.signs,m.konew,m.doors,m.pz&&m.pz.tiles])if(o)Object.keys(o).forEach(add);
  for(const e of (m.ents||[]))if(e.x!=null)A.push([e.x,e.y]);
  for(const k of ['edges'])if(m[k])for(const d in m[k]){const v=m[k][d];if(v&&v.x!=null)A.push([v.x,v.y])}
  if(m.stairs&&m.stairs.x!=null)A.push([m.stairs.x,m.stairs.y]);
  rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=='_'&&c!=='%')A.push([x,y])}));
  // open map edges (exits): floor on the border
  rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=='%'&&(x===0||y===0||x===r.length-1||y===rows.length-1))A.push([x,y])}));
  // every place another map (or a script) can drop the hero here: any {to:id,x,y} anywhere in the map data
  const seen=new Set();const scan=o=>{if(!o||typeof o!=='object'||seen.has(o))return;seen.add(o);if(o.to===id&&o.x!=null&&o.y!=null)A.push([o.x,o.y]);for(const k in o)scan(o[k])};
  for(const k in MAPS)scan(MAPS[k]);if(typeof MCHK!=='undefined')for(const c of MCHK)if(c.at&&c.at[0]===id)A.push([c.at[1],c.at[2]]);
  return A}
function connected(rows,sol){const H=rows.length,W=rows[0].length,ok=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&rows[y][x]!=='%'&&!sol.has(x+','+y);
  let start=null,tot=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(ok(x,y)){tot++;if(!start)start=[x,y]}
  const seen=new Set([start+'']),q=[start];while(q.length){const [a,b]=q.pop();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(a+dx)+','+(b+dy);if(!seen.has(k)&&ok(a+dx,b+dy)){seen.add(k);q.push([a+dx,b+dy])}}}
  return seen.size===tot}
const h=(x,y,s)=>{let v=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};
const OUT={};
for(const id of IDS){const rows=MAPROWS[id];if(!rows){console.log('missing',id);continue}const H=rows.length,W=rows[0].length;
  const base0=connected(rows,new Set());   // some maps are split on purpose (a locked part): only keep what does not change the count
  const comps=s=>{const ok=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&rows[y][x]!=='%'&&!s.has(x+','+y);const seen=new Set();let n=0;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!ok(x,y)||seen.has(x+','+y))continue;n++;const q=[[x,y]];seen.add(x+','+y);
      while(q.length){const [a,b]=q.pop();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(a+dx)+','+(b+dy);if(!seen.has(k)&&ok(a+dx,b+dy)){seen.add(k);q.push([a+dx,b+dy])}}}}return n};
  const C0=comps(new Set());const av=avoidSet(id,rows);const far=(x,y,d)=>av.every(([a,b])=>Math.max(Math.abs(a-x),Math.abs(b-y))>d);
  const BP=[];rows.forEach((r,y)=>[...r].forEach((c,x)=>{if('BQqO'.includes(c))BP.push([x,y])}));const DB={};{const q=BP.map(p=>[p[0],p[1],0]);for(const [a,b] of BP)DB[a+','+b]=0;while(q.length){const [a,b,d]=q.shift();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=a+dx,yy=b+dy,k=xx+','+yy;if(xx<0||yy<0||xx>=W||yy>=H||rows[yy][xx]==='%'||k in DB)continue;DB[k]=d+1;q.push([xx,yy,d+1])}}}
  const farB=(x,y)=>!BP.length||!((x+','+y) in DB)||DB[x+','+y]>8;   // block puzzles keep all the room they had: nothing within 8 steps of a block or a plate
  const hasB=rows.some(r=>r.includes('B')),F=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&rows[y][x]==='_',Wl=(x,y)=>x<0||y<0||x>=W||y>=H||rows[y][x]==='%';
  const sol=new Set(),list=[];const tryAdd=(x,y,k)=>{const key=x+','+y;sol.add(key);if(comps(sol)!==C0){sol.delete(key);return false}list.push([x,y,k]);return true};
  // inside corners
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){if(!F(x,y)||!far(x,y,1)||!farB(x,y))continue;
    const u=Wl(x,y-1),d=Wl(x,y+1),l=Wl(x-1,y),r=Wl(x+1,y);if(!((u||d)&&(l||r)))continue;if((u&&d)||(l&&r))continue;   // a corner, not a corridor
    const ox=l?1:-1,oy=u?1:-1;if(!F(x+ox,y)||!F(x,y+oy)||!F(x+ox,y+oy))continue;   // room continues away from the corner
    if(h(x,y,3)<.25)continue;tryAdd(x,y,'c')}
  // bumps along the straight walls: how organic a dungeon's rooms are depends on what it is (a sea cave is ragged, the chenque is built)
  const RATE={d:.5,wd:.55,nd:.35,pd:.4,ed:0,fd:.25}[id.replace(/\d+$/,'')]||0;
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){if(!RATE||!F(x,y)||!far(x,y,1)||!farB(x,y)||sol.has(x+','+y))continue;
    const u=Wl(x,y-1),d=Wl(x,y+1),l=Wl(x-1,y),r=Wl(x+1,y),nw=[u,d,l,r].filter(Boolean).length;if(nw!==1)continue;
    const ox=l?1:r?-1:0,oy=u?1:d?-1:0;if(!F(x+ox,y+oy)||!F(x+ox*2,y+oy*2))continue;   // the room is at least 3 deep here
    if(oy){if(!F(x-1,y)||!F(x+1,y))continue}else{if(!F(x,y-1)||!F(x,y+1))continue}
    if(list.some(([a,b])=>Math.abs(a-x)+Math.abs(b-y)<3))continue;if(h(x,y,11)>RATE)continue;tryAdd(x,y,'e')}
  // features in the open
  if(!hasB){const cand=[];for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){if(!F(x,y)||!far(x,y,2))continue;let all=true;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(!F(x+dx,y+dy)||sol.has((x+dx)+','+(y+dy)))all=false;if(all)cand.push([x,y])}
    cand.sort((a,b)=>h(a[0],a[1],7)-h(b[0],b[1],7));let n=0,max=Math.max(1,Math.round(cand.length/9));
    for(const [x,y] of cand){if(n>=max)break;if(list.some(([a,b])=>Math.abs(a-x)+Math.abs(b-y)<4))continue;if(tryAdd(x,y,'i'))n++}}
  OUT[id]=list;console.log(id.padEnd(4),'corners',list.filter(e=>e[2]==='c').length,'edges',list.filter(e=>e[2]==='e').length,'features',list.filter(e=>e[2]==='i').length,hasB?'(blocks: no features)':'')}
return {OUT,LOG}}
(async()=>{const {chromium}=require('playwright');const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await b.newPage();await p.goto('file://'+R+'/master/index.html');await p.waitForTimeout(2500);
const {OUT,LOG}=await p.evaluate('('+GEN.toString()+')()');console.log(LOG.join('\n'));await b.close();
fs.writeFileSync(R+'/src/dgdecor.js','/* generated by tools/dg_decor.js (Dec 20): solid outcrops and features that reshape the dungeon rooms; [x,y,kind] kind c=corner, i=in the open */\nconst DGDECOR='+JSON.stringify(OUT)+';\n');})()
