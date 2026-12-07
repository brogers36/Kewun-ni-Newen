/* ============================================================
   KÜDAW ON SCREEN (Dec 7, beta feedback): a small pill on the right edge of the
   map shows the first pending task and how many are pending. The number turns
   red, and the pill glows, when a task appears that the player has not looked at;
   tapping it (or K) opens the full Küdaw list and marks them seen.
   ============================================================ */
let TOUR=null;   // set while Kuku's orientation is on screen, so the buttons she points at stay visible
const qKey=t=>String(t).replace(/\s+[\d·].*$/,'').trim();
function questPending(){questLines();return QL.filter(q=>!q.done)}
function qboxSync(){const b=$('qbox');if(!b||!S||!S.flags)return;
  const show=(mode==='map'&&(!active||(TOUR&&TOUR.q)))&&(S.flags.intro||TOUR);
  b.style.visibility=show?'visible':'hidden';if(!show)return;
  const P=questPending(),seen=new Set(S.qSeen||[]),nw=P.filter(q=>!seen.has(qKey(q.t)));
  if(!S.qSeen){S.qSeen=TOUR?[]:P.map(q=>qKey(q.t));persist();if(!TOUR)return}   // older saves start with everything marked seen; a new game shows its first task as new
  const n=P.length,t=n?P[0].t:'',en=enL(),g=n?(en?P[0].en:P[0].es):'';
  const tt=b.querySelector('.qt'),bd=b.querySelector('em');
  if(tt.textContent!==t)tt.textContent=t;b.title=g;
  bd.textContent=n?String(nw.length||n):'';bd.style.display=n?'':'none';bd.classList.toggle('new',nw.length>0);b.classList.toggle('new',nw.length>0)}
function qboxOpen(){if(!S||mode!=='map'||active)return;sfx('ok');const P=questPending();S.qSeen=[...new Set((S.qSeen||[]).concat(P.map(q=>qKey(q.t))))];persist();qboxSync();say(questLines())}
(function(){const b=$('qbox');if(b)b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(typeof auInit==='function')auInit();qboxOpen()});
  addEventListener('keydown',e=>{if((e.key==='k'||e.key==='K')&&!e.repeat&&mode==='map'&&!active){e.preventDefault();qboxOpen()}})})();

/* ============================================================
   EXITS (Dec 7, beta feedback: players could not see where to leave an area).
   Every opening on a map edge that leads somewhere gets bobbing gold chevrons
   pointing out, and the name of the land beyond appears as you come near.
   Closed ways (a flag or the trariwe still missing) show grey chevrons.
   Doors into rukas get a small arrow above them when you are close.
   ============================================================ */
let EXC={k:'',ops:[]};
function exitOpenings(){
  const k=CUR+'|'+grid.map(r=>r[0]+r[r.length-1]).join('')+grid[0].join('')+grid[M.h-1].join('');
  if(EXC.k===k)return EXC.ops;const ops=[];
  const run=(d,cells)=>{let cur=[];const flush=()=>{if(cur.length)ops.push({d,cells:cur});cur=[]};
    for(const [x,y] of cells){if(walk(x,y))cur.push([x,y]);else flush()}flush()};
  const E=M.edges||{};
  if(E.up)run('up',[...Array(M.w).keys()].map(x=>[x,0]));
  if(E.down)run('down',[...Array(M.w).keys()].map(x=>[x,M.h-1]));
  if(E.left)run('left',[...Array(M.h).keys()].map(y=>[0,y]));
  if(E.right)run('right',[...Array(M.h).keys()].map(y=>[M.w-1,y]));
  EXC={k,ops};return ops}
function exitName(E){const m=MAPS[E.to];if(!m)return '';return GR(m.name||'')}
function drawExits(c,cx,cy){
  if(!M||!M.edges||M.noExitMarks)return;
  for(const o of exitOpenings()){const E=M.edges[o.d];
    const shut=(E.need&&(S.pieces||[]).length<E.need&&!S.flags.ngoy_open)||(E.req&&!S.flags[E.req]);
    const mid=o.cells[o.cells.length>>1],X=mid[0]*T-cx+T/2,Y=mid[1]*T-cy+VY+T/2;
    if(X<-40||X>LW+40||Y<-40||Y>LH+40)continue;
    const [dx,dy]=DV[o.d],bob=shut?0:(Math.sin(frame/9)+1)*2.2,near=Math.abs(P.x-mid[0])+Math.abs(P.y-mid[1]);
    const col=shut?'rgba(170,170,180,.75)':'rgba(255,214,110,'+(.78+.2*Math.sin(frame/9)).toFixed(2)+')';
    // a soft glow on the opening itself
    if(!shut){c.save();c.globalCompositeOperation='lighter';c.fillStyle='rgba(255,200,90,'+(.10+.06*Math.sin(frame/12)).toFixed(2)+')';
      for(const [x,y] of o.cells)c.fillRect(x*T-cx,y*T-cy+VY,T,T);c.restore()}
    // two chevrons pointing out of the map
    c.save();c.translate(X-dx*(9-bob),Y-dy*(9-bob));c.rotate(Math.atan2(dy,dx));c.scale(1.5,1.5);
    for(let k=0;k<2;k++){const ox=k*5-4;c.beginPath();c.moveTo(ox-3,-6);c.lineTo(ox+3,0);c.lineTo(ox-3,6);
      c.lineWidth=4;c.strokeStyle='rgba(30,20,40,.75)';c.stroke();c.lineWidth=2;c.strokeStyle=col;c.stroke()}
    c.restore();
    {const nm=exitName(E),fa=near<=7?1:.6;if(nm){const lx=Math.max(34,Math.min(LW-34,X-dx*30)),ly=Math.max(14,Math.min(LH-8,Y-dy*26+(dy?0:-13)));
      OV.push(()=>{ctx.save();ctx.globalAlpha=fa;txt(nm,lx+1,ly+1,'rgba(20,14,30,.8)',9,'center');txt(nm,lx,ly,shut?'#c8c8d0':'#ffe7a8',9,'center');ctx.restore()})}}
  }
  if(M.doors&&!M.urban)for(const k in M.doors){const D=M.doors[k];if(/_(trawun|nemulwe|weichawe)$/.test(D.to))continue;
    const [qx,qy]=k.split(',').map(Number);if(Math.abs(P.x-qx)+Math.abs(P.y-qy)>5)continue;
    const X=qx*T-cx+T/2,Y=qy*T-cy+VY-4-(Math.sin(frame/9)+1)*2;
    c.beginPath();c.moveTo(X-5,Y-6);c.lineTo(X,Y);c.lineTo(X+5,Y-6);c.lineWidth=4;c.strokeStyle='rgba(30,20,40,.75)';c.stroke();c.lineWidth=2;c.strokeStyle='rgba(255,214,110,.9)';c.stroke()}
}
