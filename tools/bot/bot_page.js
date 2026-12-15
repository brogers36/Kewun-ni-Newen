window.BOT=(function(){
const log=[];const L=s=>{log.push((performance.now()/1000).toFixed(0)+'s ['+(typeof CUR!=='undefined'?CUR:'?')+'] '+s);};
const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
function free(x,y,tx,ty){return walk(x,y)&&(!entAt(x,y)||(x===tx&&y===ty))}
function bfs(goalFn){const k=(x,y)=>x+','+y,prev={[k(P.x,P.y)]:null},q=[[P.x,P.y]];
  while(q.length){const [x,y]=q.shift();if(goalFn(x,y)&&!(x===P.x&&y===P.y)||goalFn(x,y)&&q.length===0&&x===P.x&&y===P.y){let c=k(x,y),path=[];while(prev[c]){path.unshift(prev[c].d);c=prev[c].f}return path}
    for(const d in DIRS){const nx=x+DIRS[d][0],ny=y+DIRS[d][1],kk=k(nx,ny);if(kk in prev)continue;if(!walk(nx,ny)||entAt(nx,ny))continue;prev[kk]={f:k(x,y),d};q.push([nx,ny])}}
  return null}
function mapRoute(target){const prev={[CUR]:null},q=[CUR];
  while(q.length){const id=q.shift();if(id===target)break;const m=MAPS[id];if(!m)continue;
    for(const d in (m.edges||{})){const t=m.edges[d].to;if(t&&MAPS[t]&&!(t in prev)){prev[t]={from:id,dir:d};q.push(t)}}
    for(const k in (m.doors||{})){const t=m.doors[k].to;if(t&&MAPS[t]&&!(t in prev)){prev[t]={from:id,door:k};q.push(t)}}
    if(m.stairs&&m.stairs.to&&MAPS[m.stairs.to]&&!(m.stairs.to in prev)){prev[m.stairs.to]={from:id,stairs:1};q.push(m.stairs.to)}}
  if(!(target in prev))return null;let t=target;while(prev[t]&&prev[t].from!==CUR)t=prev[t].from;return prev[t]}
let lastKey='',same=0;
function stepToward(goalFn,finalDir){
  if(goalFn(P.x,P.y)){if(finalDir){tryMove(finalDir);return 'final'}return 'at'}
  const p=bfs(goalFn);if(!p||!p.length)return 'nopath';tryMove(p[0]);return 'step'}
function adjTo(x,y){return (a,b)=>Math.abs(a-x)+Math.abs(b-y)===1}
function faceAndTalk(e){const dx=e.x-P.x,dy=e.y-P.y;P.dir=dx>0?'right':dx<0?'left':dy>0?'down':'up';interact()}
function goal(){const F=S.flags;
  // 1) a marked NPC on this map (main-task lonko or Lan Kewün)
  for(const e of ents){if(e.kind!=='npc')continue;if((typeof mainMarked==='function'&&mainMarked(CUR,e.id))||(F.lk_risen&&!F.lk_won&&typeof lkMarked==='function'&&lkMarked(CUR,e.id)))return {npc:e}}
  // 2) the region's main path (from the Maestro checkpoints), else the guide target
  const W=BOT.way;if(W&&W.length){const w=W[0];if(w.done())return W.shift()&&goal();if(!w.when||w.when())return w}
  const g=guideTarget();return g?{map:g.map}:null}
function tick(){
  if(mode==='battle'||typeof active==='undefined')return;
  if(active)return;
  if(P.moving)return;
  const g=goal();if(!g){L('no goal');return 'nogoal'}
  const key=JSON.stringify([CUR,P.x,P.y]);if(key===lastKey)same++;else{same=0;lastKey=key}
  if(g.npc){const e=g.npc;if(Math.abs(e.x-P.x)+Math.abs(e.y-P.y)===1){L('talk '+e.id);faceAndTalk(e);return 'talk'}
    const r=stepToward(adjTo(e.x,e.y));if(r==='nopath'){L('no path to '+e.id);return 'stuck'}return r}
  if(g.map&&g.map!==CUR&&true){const r=mapRoute(g.map);if(!r){L('no map route to '+g.map);return 'stuck'}
    if(r.dir){const d=r.dir,W=M.w,H=M.h;const fn=d==='left'?(x,y)=>x===0:d==='right'?(x,y)=>x===W-1:d==='up'?(x,y)=>y===0:(x,y)=>y===H-1;
      const s=stepToward(fn,d);if(s==='nopath'){L('no path to edge '+d+' (toward '+g.map+')');return 'stuck'}return s}
    if(r.stairs){let sx=-1,sy=-1;for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++)if(grid[y][x]==='S'){sx=x;sy=y}
      if(sx<0){L('no stairs tile');return 'stuck'}const s=stepToward(adjTo(sx,sy));if(s==='at'){tryMove(sx>P.x?'right':sx<P.x?'left':sy>P.y?'down':'up')}else if(s==='nopath'){L('no path to stairs');return 'stuck'}return s}
    const [dx,dy]=r.door.split(',').map(Number);const s=stepToward((x,y)=>x===dx&&y===dy+1,'up');if(s==='nopath'){L('no path to door '+r.door);return 'stuck'}return s}
  if(g.map===CUR&&g.x!=null){const s=stepToward((x,y)=>x===g.x&&y===g.y,g.dir);if(s==='nopath'){L('no path to '+g.x+','+g.y);return 'stuck'}return s}
  if(g.boss||g.enemy){const e=ents.find(e=>e.kind==='enemy'&&(g.enemy?e.party&&e.party.includes(g.enemy):e.boss));if(!e){L('no boss here');return 'stuck'}
    const s=stepToward(adjTo(e.x,e.y));if(s==='at'){const dx=e.x-P.x,dy=e.y-P.y;tryMove(dx>0?'right':dx<0?'left':dy>0?'down':'up')}return s}
  return 'idle'}
return {log,tick,L,mapRoute}})();
