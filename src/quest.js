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
/* Dec 16 (playtest feedback: the full list was too dense). Küdaw first says only what to do right now (the guide hint
   for the main task); the full list is one tap away, titles only, and each task opens on its own. */
function openKudaw(back,guide){const en=enL(),P=questPending(),D=QL.filter(q=>q.done),bk=()=>back&&back();
  const list=()=>choose({es:'Küdaw · '+P.length+' pendientes',en:'Küdaw · '+P.length+' pending'},
    P.map((q,i)=>({m:q.t,v:i})).concat(D.length?[{m:'■ '+(en?'Done':'Hechas')+' ('+D.length+')',v:'d'}]:[]).concat([{m:en?'Close':'Cerrar',v:'x'}]),v=>{
      if(v==='x'||v===undefined||v===null)return bk();
      if(v==='d')return say(D.map(q=>L('','■ '+q.t,q.es,q.en)),list);
      const q=P[v];say([L('','▶ '+q.t,q.es,q.en)],list)},true);
  if(!P.length)return say([N('No tienes küdaw pendientes.','You have no pending tasks.')],bk);
  say([guideHint(guide)],()=>choose({es:'¿Algo más?',en:'Anything else?'},[{m:(en?'See all tasks':'Ver todas las tareas')+' ('+P.length+')',v:'all'},{m:en?'Close':'Cerrar',v:'x'}],v=>v==='all'?list():bk(),true))}
function qboxOpen(){if(!S||mode!=='map'||active)return;sfx('ok');const P=questPending();S.qSeen=[...new Set((S.qSeen||[]).concat(P.map(q=>qKey(q.t))))];persist();qboxSync();openKudaw(null,true)}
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
  const k=CUR+'|'+grid.map(r=>r.join('')).join('');
  if(EXC.k===k)return EXC.ops;const ops=[];
  const run=(d,cells)=>{let cur=[];const flush=()=>{if(cur.length)ops.push({d,cells:cur});cur=[]};
    for(const [x,y] of cells){if(walk(x,y))cur.push([x,y]);else flush()}flush()};
  const E=M.edges||{};
  if(E.up)run('up',[...Array(M.w).keys()].map(x=>[x,0]));
  if(E.down)run('down',[...Array(M.w).keys()].map(x=>[x,M.h-1]));
  if(E.left)run('left',[...Array(M.h).keys()].map(y=>[0,y]));
  if(E.right)run('right',[...Array(M.h).keys()].map(y=>[M.w-1,y]));
  // only openings the player can actually walk to (a stray gap in a closed-off corner gets no arrows)
  const seen=new Set([P.x+','+P.y]),q=[[P.x,P.y]];while(q.length){const [x,y]=q.pop();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,kk=nx+','+ny;
    if(nx<0||ny<0||nx>=M.w||ny>=M.h||seen.has(kk))continue;if(walk(nx,ny)){seen.add(kk);q.push([nx,ny])}}}
  const ok=ops.filter(o=>o.cells.some(([x,y])=>seen.has(x+','+y)));
  EXC={k,ops:ok};return ok}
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
    const off=GNX&&GUIDE&&!(GNX.door===k);   /* Dec 17: with a guide on, only the door on its path is gold */
    c.beginPath();c.moveTo(X-5,Y-6);c.lineTo(X,Y);c.lineTo(X+5,Y-6);c.lineWidth=4;c.strokeStyle='rgba(30,20,40,'+(off?.35:.75)+')';c.stroke();c.lineWidth=2;c.strokeStyle=off?'rgba(220,220,230,.45)':'rgba(255,214,110,.9)';c.stroke()}
}

/* ============================================================
   WHERE DO I GO? (Dec 7, beta feedback). Opening the Küdaw list ends with a hint for the main task and
   turns on a guide: the way out of this map toward it gets big pulsing arrows (and an arrow on the screen
   edge when that exit is off screen), map after map, until you arrive. Double tap or hold the Küdaw tab
   to get just the hint.
   ============================================================ */
let GUIDE=null;   // {map, dir?, q, es, en}
const PIECE_LOF=[['lafkenche','lof'],['nagche','n_lof'],['pewenche','p_lof'],['williche','w_lof'],['puelche','e_lof']];
function guideTarget(){const F=S.flags,pcs=S.pieces||[];
  if(!F.pentukun)return{map:'lof',q:'Chalin',es:'El lonko está en el lof lafkenche.',en:'The lonko is in the Lafkenche lof.'};
  if(F.pentukun&&!F.won){
    if(pcs.length<5){const nx=PIECE_LOF.find(([k])=>!pcs.includes(k));if(nx){const nm=MAPS[nx[1]]?GR(MAPS[nx[1]].name):nx[1];
      /* Dec 17 (evaluation): once that lof's lonko has spoken, point on to its ngen, not back to the lof */
      const lk=LONKO_OF[nx[1]],ng=['ngen','ngen2','ngen3','ngen4','ngen5'][PIECE_LOF.indexOf(nx)];
      if(ng==='ngen3'&&lk&&F[lk[1]]&&!F.pew_llawe){   /* Dec 17 (QA): the volcano pass needs chachay Nawel's key first */
        if(F.pew_chaiwe&&!F.pew_basket)return{map:'p_pewen',q:'Chaiwe',es:'El canasto del chachay Nawel quedó en el bosque de pewenes, en un rincón escondido al sur, donde crecen los külon.',en:"Chachay Nawel's basket was left in the pewen forest, in a hidden corner to the south, where the maqui grows."};
        return{map:'p_ruka2',q:'Chaiwe',es:F.pew_basket?'Lleva el canasto al chachay Nawel, en su ruka.':'El paso del volcán está cerrado: el chachay Nawel, en su ruka, sabe cómo abrirlo.',en:F.pew_basket?'Take the basket to chachay Nawel, in his ruka.':'The volcano pass is closed: chachay Nawel, in his ruka, knows how to open it.'}}
      if(lk&&F[lk[1]]&&MAPS[ng]){const gn=GR(MAPS[ng].name);return{map:ng,q:'Trariwe trokiñ',es:'El lonko ya te habló: el trokiñ está con el ngen, en '+gn+'.',en:'The lonko has spoken to you: the trokiñ is with the ngen, at '+gn+'.'}}
      return{map:nx[1],q:'Trariwe trokiñ',es:'El siguiente trokiñ se busca desde '+nm+': habla con su lonko.',en:'The next trokiñ starts at '+nm+': speak with its lonko.'}}}
    else{
      /* Dec 17 (QA): inside the fog, point on to the next captive, then to the gate and the great forgetting */
      if((M&&M.region==='ngoyman')||F.gm1||F.gm2||F.gm3||F.gm4||F.gm5){
        const C=[['gm1','g_lafken','el niño','the child'],['gm2','g_nag','el pescador','the fisherman'],['gm3','g_pewen','la recolectora','the gatherer'],['gm4','g_wil','la pescadora','the fisherwoman'],['gm5','g_puel','el werken','the werken']];
        const c=C.find(x=>!F[x[0]]&&MAPS[x[1]]);
        if(c)return{map:c[1],q:'Fütra Ngoymalchefe',es:'En la tierra robada de '+GR(MAPS[c[1]].name)+', la niebla tiene '+(/^la /.test(c[2])?'presa a ':'preso a')+(/^el /.test(c[2])?'l '+c[2].slice(3):/^la /.test(c[2])?c[2]:' '+c[2])+'.',en:'In the stolen land of '+GR(MAPS[c[1]].name)+', the fog holds '+c[3]+' captive.'};
        if(MAPS.g_ngoyman)return{map:'g_ngoyman',q:'Fütra Ngoymalchefe',es:'Los cinco cautivos volvieron a sus tierras: la puerta del gran olvido está abierta. Baja por la cueva hasta el fondo.',en:'The five captives have gone home: the gate of the great forgetting is open. Go down through the cave to the very bottom.'}}
      return{map:'rupu',dir:'left',q:'Fütra Ngoymalchefe',es:'La niebla está al oeste del camino del mar.',en:'The fog is west of the sea road.'}}}
  /* Dec 17 (Brandon): arrows in Santiago too: kuku's ruka, then each district's errands and its silence, then the Yewen */
  if(F.won&&F.stgo_seen&&!F.stgo_done&&M&&M.region!=='santiago'&&MAPS.l_ruka2)return{map:'l_ruka2',q:'Santiago waria',es:'La puerta de luz de tu kuku, en su ruka del lof lafkenche, te lleva de vuelta a Santiago.',en:'Your kuku\'s door of light, in her ruka in the Lafkenche lof, takes you back to Santiago.'};   // Dec 17: the way back
  if(F.won&&F.stgo_call&&!F.stgo_seen&&MAPS.l_ruka2)return{map:'l_ruka2',q:'Kuku ñi ruka',es:'Tu kuku te llama desde su ruka, en el lof lafkenche. Allí te espera una puerta de luz.',en:'Your kuku calls you from her ruka, in the Lafkenche lof. A door of light awaits you there.'};
  if(F.stgo_seen&&!F.stgo_done){
    if(!F.sw1){if(!F.feria_ok)return{map:'s_feria',q:'Ngoyngoyün',es:'En la feria, al oeste de la plaza: ayuda a la casera con los precios.',en:'In the market, west of the plaza: help the stallholder with the prices.'};
      if(!F.radio_ok)return{map:'s_radio',q:'Ngoyngoyün',es:'La radio de la ruka, en la feria, no encuentra su señal.',en:'The ruka radio, in the market, cannot find its signal.'};
      return{map:'s_feria',q:'Ngoyngoyün',es:'El ruido se amontona en medio de la feria. Cálmalo.',en:'The noise is piling up in the middle of the market. Calm it.'}}
    if(!F.sw2){if(!F.spk_all)return{map:'s_metro',q:'Ngamkülen',es:'En el metro (entrada en la calle): encuentra a los hablantes perdidos.',en:'In the metro (entrance on the street): find the lost speakers.'};
      return{map:'s_m3',q:'Ngamkülen',es:'Los tres hablantes se encontraron. Algo los separa en las cocheras.',en:'The three speakers have found each other. Something keeps them apart in the depot.'}}
    if(!F.sw3){if(!F.cena_ok)return{map:'s_depto',q:'Mapudungukenoel fillantü',es:'En los blocks: ayuda a una familia en la cena.',en:'In the blocks: help a family at dinner.'};
      if(!F.tel_ok)return{map:'s_chuchu',q:'Mapudungukenoel fillantü',es:'En los blocks: ayuda a una chuchu con el teléfono.',en:'In the blocks: help a chuchu with the phone.'};
      return{map:'s_blocks',q:'Mapudungukenoel fillantü',es:'Algo gris bosteza en el patio de los blocks.',en:'Something grey is yawning in the courtyard of the blocks.'}}
    /* Dec 23 (release check): the Yewen only comes once the five wariache have been helped too; the arrow sent players to an empty cancha */
    if(!F.st_all){const w=[['st1','s_plaza'],['st3','s_plaza'],['st2','s_centro'],['st4','s_centro'],['st5','s_poblacion']].find(x=>!F[x[0]]);
      if(w)return{map:w[1],q:'Santiago waria',es:'Cayeron los tres silencios, pero el Yewen no sale mientras haya wariache con vergüenza. Ayuda a los que faltan: las flechas moradas los marcan.',en:'The three silences have fallen, but the Yewen will not come out while there are wariache who feel ashamed. Help the ones who are left: the purple arrows mark them.'}}
    return{map:'s_poblacion',q:'Santiago waria',es:'Cayeron los tres silencios: en la población te espera el Yewen.',en:'The three silences have fallen: the Yewen awaits you in the población.'}}
  return null}
/* Dec 17 (Brandon): optional quests get purple arrows (main quest gold). For now the Santiago side quests: Papay
   Wentelao's cassette and the five wariache. The nearest pending one: on this map first, else the first in the list. */
function optList(){const F=S.flags,G=S.gear||{},it=S.items||{},dug=(m,k)=>!!F['dig:'+m+':'+k],pc=m=>typeof pickCount==='function'?pickCount(m):0,L=[];
  const A=(on,map,id,xy)=>{if(on&&MAPS[map])L.push({map,id,xy})};
  if(F.stgo_seen&&!F.stgo_done){   // Santiago
    A(!F.wen_met||(F.wen_kaset&&!F.wen_done),'s_blocks','wentelao');A(F.wen_met&&!F.wen_kaset,'s_feria','fkaset');
    A(!F.st1,'s_plaza','sk1');A(!F.st3,'s_plaza','smural');A(!F.st2,'s_centro','sabuela');A(!F.st4,'s_centro','slider');A(!F.st5,'s_poblacion','steen')}
  // the five machi errands: the lonko's part, the thing to dig up, then back to the machi
  const MQ=[['laf','lof','lonko','l_wapi','12,8'],['nag','n_lof','nlonko','n_menoko','21,3'],['pew','p_lof','plonko','p_pewen','16,12'],['wil','w_lof','wlonko','w_trayen','13,9'],['puel','e_lof','elonko','e_lelfun','9,11']];
  for(const [r,lof,lk,dm,dk] of MQ){if(F['mq_done_'+r])continue;
    A(F['mqd_'+r],lof,'machi_'+r);A(F['mql_'+r]&&!F['mqd_'+r],dm,null,dk);A(F['mq_'+r]&&!F['mql_'+r],lof,lk)}
  A(F.nico_q&&!F.nico_t,'rupu','nico');A(F.nico_t&&!F.nico_d,'lof','nico2');
  A(F.seba_q&&!F.seba_dog&&!F.seba_d,'n_kullin','sebadog');A(F.seba_dog&&!F.seba_d,'n_lof','seba');
  A(F.carmen_q&&!F.carmen_d&&(it.kulon||0)>=3,'w_lof','carmen');
  A(F.l_diwq&&!F.l_diwd,'l_wapi',pc('l_wapi')>=3?'diwfe':null);
  A(F.n_lawq&&!F.n_lawd,'n_menoko',pc('n_menoko')>=3?'lawfe':null);
  A(F.n_trut_q&&!G.trutruka,'n_menoko',dug('n_menoko','13,9')?'trutfe':null,dug('n_menoko','13,9')?null:'13,9');
  A(F.herd_task&&!F.herd,'n_kullin','farmer');
  A(F.puel_kidq&&!F.puel_pichd,'e_lelfun',null,'12,8');
  A(F.laf_paliq&&!F.laf_palid,'kuyum',null,'7,3');
  if(F.intro&&!G.trarilongko&&typeof TABLETS!=='undefined')for(const k in MAPS){const tb=MAPS[k].tablets;if(tb)for(const xy in tb)A(!F['tab_'+tb[xy]],k,null,xy)}
  if(F.intro&&typeof TRW_IDS!=='undefined')for(const k of TRW_IDS)A(!F['trw_'+k],{lof:'l_trawun',n_lof:'n_trawun',p_lof:'p_trawun',w_lof:'w_trawun',e_lof:'e_trawun'}[k]||'','kimeltuchefe');
  if(['lof','n_lof','p_lof','w_lof','e_lof'].some(k=>F['ntk_'+k]))for(const k of ['lof','n_lof','p_lof','w_lof','e_lof'])A(!F['ntk_'+k],k,'ntk');
  if(F.won){A(!F.chboss,'w_wapi',null,'16,10');A(F.llaw_seen&&!F.llaw_won,'rupu','llawcrack')}
  A(F.sbAll&&!F.epu_won,'ngoyman','epuwar');
  return L}
/* Dec 17 (Brandon): purple arrows for every optional quest (gold stays the main quest). The pending one on this map
   first, else the nearest by the map graph; recomputed when the map changes or every couple of seconds. */
let OPTc=null,OPTt=0;
function optTarget(){const F=S.flags;if(!F||!M||!F.pentukun)return null;   // not during the opening, when the gold path is all a new player needs
  if(OPTc&&OPTc.cur===CUR&&frame-OPTt<120)return OPTc.o;OPTt=frame;
  const g=guideTarget(),L=optList().filter(x=>!(g&&g.map===x.map&&!x.xy&&x.id&&typeof mainMarked==='function'&&mainMarked(x.map,x.id)));
  let o=L.find(x=>x.map===CUR)||null;
  if(!o&&L.length){const dist={[CUR]:0},q=[CUR];while(q.length){const id=q.shift(),m=MAPS[id];if(!m)continue;
      const nb=[...Object.values(m.edges||{}),...Object.values(m.doors||{})].map(e=>e.to).concat(m.stairs?[m.stairs.to]:[]);
      for(const t of nb)if(t&&MAPS[t]&&!(t in dist)){dist[t]=dist[id]+1;q.push(t)}}
    o=L.filter(x=>x.map in dist).sort((a,b)=>dist[a.map]-dist[b.map])[0]||null}
  OPTc={cur:CUR,o};return o}
function bfsStep(to){if(CUR===to)return null;const prev={[CUR]:null},q=[CUR];
  while(q.length){const id=q.shift();if(id===to)break;const m=MAPS[id];if(!m)continue;
    for(const d in (m.edges||{})){const t=m.edges[d].to;if(t&&MAPS[t]&&!(t in prev)){prev[t]={from:id,dir:d};q.push(t)}}
    for(const k in (m.doors||{})){const t=m.doors[k].to;if(t&&MAPS[t]&&!(t in prev)){prev[t]={from:id,door:k};q.push(t)}}}
  if(!(to in prev))return null;let t=to;while(prev[t]&&prev[t].from!==CUR)t=prev[t].from;return prev[t]?Object.assign({to:t},prev[t]):null}
let OPTk=null,OPTs=null;
function drawOptGuide(c,cx,cy){const o=optTarget();if(!o)return;const pul=(Math.sin(frame/6+1.5)+1)/2,PUR='rgba(206,150,255,';
  let X,Y;
  if(o.map===CUR){if(o.xy){const [qx,qy]=o.xy.split(',').map(Number);X=qx*T-cx+T/2;Y=qy*T-cy+VY+T/2;
      if(X>8&&X<LW-8&&Y>8&&Y<LH-8){c.save();c.strokeStyle=PUR+(.45+.5*pul).toFixed(2)+')';c.lineWidth=2;c.beginPath();c.arc(X,Y,8+4*pul,0,6.283);c.stroke();c.restore();return}}
    else{if(!o.id)return;const e=typeof ents!=='undefined'&&ents.find(e=>e.id===o.id);if(!e)return;if(typeof mainMarked==='function'&&mainMarked(CUR,e.id))return;
    X=(e.fx!=null?e.fx:e.x)*T-cx+T/2;Y=(e.fy!=null?e.fy:e.y)*T-cy+VY+T/2;
    if(X>8&&X<LW-8&&Y>8&&Y<LH-8){c.save();c.strokeStyle=PUR+(.45+.5*pul).toFixed(2)+')';c.lineWidth=2;c.beginPath();c.ellipse(X,Y+6,10+4*pul,5+2*pul,0,0,6.283);c.stroke();c.restore();return}}}
  else{const k=CUR+'>'+o.map;if(k!==OPTk){OPTk=k;OPTs=bfsStep(o.map)}const g=OPTs;if(!g)return;
    const gs=typeof GNX!=='undefined'&&GNX&&GUIDE?GNX:null;   // the gold arrow already marks this way out: the purple one sits beside it
    if(g.dir){const op=exitOpenings().find(x=>x.d===g.dir);if(!op)return;const mid=op.cells[op.cells.length>>1];X=mid[0]*T-cx+T/2;Y=mid[1]*T-cy+VY+T/2}
    else if(g.door){const [qx,qy]=g.door.split(',').map(Number);X=qx*T-cx+T/2;Y=qy*T-cy+VY}else return;
    const same=gs&&((gs.dir&&gs.dir===g.dir)||(gs.door&&gs.door===g.door));
    if(X>8&&X<LW-8&&Y>8&&Y<LH-8){c.save();c.strokeStyle=PUR+(.5+.5*pul).toFixed(2)+')';c.lineWidth=2;c.beginPath();c.arc(X,Y,(same?18:10)+5*pul,0,6.283);c.stroke();c.restore();return}}
  const ang=Math.atan2(Y-LH/2,X-LW/2),r=Math.min((LW/2-14)/Math.abs(Math.cos(ang)||1e-6),(LH/2-14)/Math.abs(Math.sin(ang)||1e-6))-10;
  c.save();c.translate(LW/2+Math.cos(ang)*r,LH/2+Math.sin(ang)*r);c.rotate(ang);c.scale(.85+.15*pul,.85+.15*pul);c.beginPath();c.moveTo(9,0);c.lineTo(-5,-7);c.lineTo(-2,0);c.lineTo(-5,7);c.closePath();
  c.fillStyle=PUR+'.95)';c.strokeStyle='rgba(30,20,40,.85)';c.lineWidth=2;c.fill();c.stroke();c.restore()}
function guideNext(){if(!GUIDE)return null;if(CUR===GUIDE.map)return GUIDE.dir?{dir:GUIDE.dir}:null;
  // breadth-first over map edges and doors, from here to the target
  const prev={[CUR]:null},q=[CUR];
  while(q.length){const id=q.shift();if(id===GUIDE.map)break;const m=MAPS[id];if(!m)continue;
    for(const d in (m.edges||{})){const t=m.edges[d].to;if(t&&MAPS[t]&&!(t in prev)){prev[t]={from:id,dir:d};q.push(t)}}
    for(const k in (m.doors||{})){const t=m.doors[k].to;if(t&&MAPS[t]&&!(t in prev)){prev[t]={from:id,door:k};q.push(t)}}
    if(m.stairs&&m.rows&&MAPS[m.stairs.to]&&!(m.stairs.to in prev)){const y=m.rows.findIndex(r=>r.indexOf('S')>=0);   // Dec 17: stairs down into the ngen's caves count too
      if(y>=0){prev[m.stairs.to]={from:id,door:m.rows[y].indexOf('S')+','+y};q.push(m.stairs.to)}}}
  if(!(GUIDE.map in prev))return null;let t=GUIDE.map;while(prev[t]&&prev[t].from!==CUR)t=prev[t].from;return prev[t]?Object.assign({to:t},prev[t]):null}
function guideHint(start){const g=guideTarget(),en=enL();if(!g)return N('Pista: sigue las tareas de tu küdaw; las flechas doradas marcan las salidas.','Hint: follow the tasks in your küdaw; the gold arrows mark the ways out.');
  if(start)GUIDE=g;const nx=guideNext(),here=CUR===g.map&&!g.dir;
  const tail=here?(en?' You are there.':' Ya estás ahí.'):(en?' Follow the big gold arrows.':' Sigue las flechas doradas grandes.');
  return N('Pista · '+g.q+': '+g.es+tail,'Hint · '+g.q+': '+g.en+tail)}
let GNX=null,GNXk='';
/* Dec 15 (playtest feedback: "I wandered aimlessly"): until the player has met the first lonko and has the first trokiñ,
   the guide is on by itself (no need to open the Küdaw list first); it stays quiet on arrival. After that it is on request again. */
function autoGuide(){const F=S.flags;if(!F||!F.intro)return null;const stg=F.won&&!F.stgo_done&&F.stgo_call;if(F.pentukun&&(S.pieces||[]).length>=1&&!stg)return null;/* Dec 17: also on in Santiago */const g=guideTarget();return g&&CUR!==g.map?Object.assign({auto:1},g):null}
/* and a gold marker over the lonko the main task needs next, the one in render.js that the Lan Kewün quests use */
const LONKO_OF={lof:['lonko','pentukun'],n_lof:['nlonko','nag_lonko'],p_lof:['plonko','pew_lonko'],w_lof:['wlonko','wil_lonko'],e_lof:['elonko','puel_lonko']};
function mainMarked(map,id){if((map==='p_ruka2'&&id==='nawel')||(map==='l_ruka2'&&id==='kukuhome')){const g=guideTarget();return !!g&&g.map===map}   // Dec 17 (QA; Santiago)
  const k=LONKO_OF[map];if(!k||!S.flags||S.flags[k[1]])return false;
  if(map==='lof'&&!S.flags.pentu_prac){if(id!=='kuku2')return false}else if(id!==k[0])return false;   /* the lonko sends you to practise with your kuku first: mark her until then */
  const g=guideTarget();return !!g&&g.map===map}
function guideStep(){if(!GUIDE)GUIDE=autoGuide();if(!GUIDE)return null;const k=CUR+'>'+GUIDE.map;if(k!==GNXk){GNXk=k;GNX=guideNext();if(CUR===GUIDE.map&&!GUIDE.dir){const g=GUIDE;GUIDE=null;GNX=null;
    if(!g.auto)setTimeout(()=>{if(mode==='map'&&!active)showBanner(g.q,enL()?'You have arrived':'Llegaste')},600)}}return GNX}
function drawGuide(c,cx,cy){const g=guideStep();if(!g)return;let X,Y,dx=0,dy=0;
  if(g.dir){const o=exitOpenings().find(o=>o.d===g.dir);if(!o)return;const mid=o.cells[o.cells.length>>1];X=mid[0]*T-cx+T/2;Y=mid[1]*T-cy+VY+T/2;[dx,dy]=DV[g.dir]}
  else if(g.door){const [qx,qy]=g.door.split(',').map(Number);X=qx*T-cx+T/2;Y=qy*T-cy+VY;dy=-1}else return;
  const pul=(Math.sin(frame/6)+1)/2,on=X>8&&X<LW-8&&Y>8&&Y<LH-8;
  if(on){c.save();c.strokeStyle='rgba(255,236,150,'+(.5+.5*pul).toFixed(2)+')';c.lineWidth=2;c.beginPath();c.arc(X,Y,10+6*pul,0,6.283);c.stroke();c.restore();return}
  // off screen: an arrow on the screen edge pointing at it
  const ang=Math.atan2(Y-LH/2,X-LW/2),r=Math.min((LW/2-14)/Math.abs(Math.cos(ang)||1e-6),(LH/2-14)/Math.abs(Math.sin(ang)||1e-6));
  const ax=LW/2+Math.cos(ang)*r,ay=LH/2+Math.sin(ang)*r;
  c.save();c.translate(ax,ay);c.rotate(ang);c.scale(1+.15*pul,1+.15*pul);c.beginPath();c.moveTo(9,0);c.lineTo(-5,-7);c.lineTo(-2,0);c.lineTo(-5,7);c.closePath();
  c.fillStyle='rgba(255,214,110,.95)';c.strokeStyle='rgba(30,20,40,.85)';c.lineWidth=2;c.fill();c.stroke();c.restore()}
(function(){const b=$('qbox');if(!b)return;let t0=0,hold=null;
  b.addEventListener('pointerdown',()=>{const now=performance.now();if(now-t0<350){clearTimeout(hold);hold=null;return guideOnly()}t0=now;hold=setTimeout(()=>{hold=null;guideOnly()},550)});
  b.addEventListener('pointerup',()=>{if(hold){clearTimeout(hold);hold=null}});
  function guideOnly(){if(mode!=='map')return;if(active&&active.kind==='say'){dlg.style.display='none';active=null}sfx('ok');say([guideHint(true)])}})();

/* ============================================================
   REPORT SOMETHING (Dec 7, beta feedback): from the menu, a note for the team with where the player is,
   copied or sent by e-mail. Notes are also kept on this device (kw_fb).
   ============================================================ */
const FB_EMAIL='mapupeyumfe@gmail.com';   // the beta inbox (Brandon, Dec 8)
function fbInfo(){const P=questPending(),en=enL();
  return ['Kewün Newen · '+(window.KEWUN_BUILD||'')+(window.KEWUN_MASTER?' · MAESTRO':''),
    (en?'Place: ':'Lugar: ')+CUR+' ('+P_x()+','+P_y()+') · '+(M&&M.name?M.name:''),
    (en?'Hero: ':'Héroe: ')+(S.hero||'')+' · kimün '+S.lvl+' · newen '+S.hp+'/'+maxHP()+' · trokiñ '+(S.pieces||[]).length+'/5',
    (en?'Task: ':'Küdaw: ')+(P[0]?P[0].t:'—'),
    (en?'Gloss: ':'Glosa: ')+S.gloss+' · '+GRAF+' · '+(matchMedia('(pointer:coarse)').matches?'touch':'keys')+' · '+innerWidth+'×'+innerHeight,
    (()=>{const d=new Date(),z=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+' '+z(d.getHours())+':'+z(d.getMinutes())})()].join('\n')}
function P_x(){return P?P.x:'?'}function P_y(){return P?P.y:'?'}
function openFeedback(back){const en=enL();let p=$('fbp');if(!p){p=document.createElement('div');p.id='fbp';p.className='box';dlg.parentNode.appendChild(p)}
  const info=fbInfo();
  p.innerHTML='<div class="hh"><b>'+esc(en?'Report something':'Informar algo')+'</b><button class="opt hx">'+esc(en?'Close':'Cerrar')+'</button></div>'
    +'<div class="fq">'+esc(en?'What happened? (stuck, a bug, a word that looks wrong, an idea)':'¿Qué pasó? (te quedaste atascado, un error, una palabra que se ve mal, una idea)')+'</div>'
    +'<textarea rows="4" maxlength="1500"></textarea><pre class="fi">'+esc(info)+'</pre>'
    +'<div class="fq">'+esc(en?'Or write to mapupeyumfe@gmail.com':'O escribe a mapupeyumfe@gmail.com')+'</div><div class="fb"><button class="opt fc">'+esc(en?'Copy':'Copiar')+'</button><button class="opt fm">'+esc(en?'E-mail':'Correo')+'</button></div><div class="fs"></div>';
  p.style.display='flex';const ta=p.querySelector('textarea'),st=p.querySelector('.fs');
  ta.addEventListener('keydown',e=>e.stopPropagation());ta.addEventListener('keyup',e=>e.stopPropagation());setTimeout(()=>ta.focus(),50);
  const body=()=>ta.value.trim()+'\n\n'+info;
  const keep=()=>{try{const a=JSON.parse(localStorage.getItem('kw_fb')||'[]');a.push(body());localStorage.setItem('kw_fb',JSON.stringify(a.slice(-30)))}catch(_){}};
  const close=()=>{p.style.display='none';active=null;ta.blur();back&&back()};
  p.querySelector('.hx').onclick=e=>{e.stopPropagation();close()};
  p.querySelector('.fc').onclick=e=>{e.stopPropagation();keep();const ok=()=>{st.textContent=en?'Copied. Paste it in an e-mail to mapupeyumfe@gmail.com.':'Copiado. Pégalo en un correo a mapupeyumfe@gmail.com.'};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(body()).then(ok,()=>{ta.value=body();ta.select();try{document.execCommand('copy');ok()}catch(_){st.textContent=en?'Select the text and copy it.':'Selecciona el texto y cópialo.'}});
    else{ta.value=body();ta.select();try{document.execCommand('copy');ok()}catch(_){}}};
  p.querySelector('.fm').onclick=e=>{e.stopPropagation();keep();const u='mailto:'+FB_EMAIL+'?subject='+encodeURIComponent('Kewün Newen beta')+'&body='+encodeURIComponent(body());
    let w=null;try{w=window.open(u,'_blank')}catch(_){}if(!w)try{location.href=u}catch(_){}
    st.textContent=en?'If no e-mail opened, use Copy and send it to mapupeyumfe@gmail.com.':'Si no se abrió el correo, usa Copiar y envíalo a mapupeyumfe@gmail.com.'};
  active={kind:'fb',a(){},b(){close()}}}

/* hold A (Z, Enter, Space) or hold a finger on the dialogue box to run through the lines quickly */
addEventListener('keydown',e=>{if(!e.repeat||!active||active.kind!=='say')return;if(!['z','Z','Enter',' ','x','X'].includes(e.key))return;
  if(performance.now()-SAYT>90){e.preventDefault();active.a()}});
(function(){let iv=null,to=null;const stop=()=>{clearTimeout(to);clearInterval(iv);to=iv=null};
  dlg.addEventListener('pointerdown',()=>{stop();to=setTimeout(()=>{iv=setInterval(()=>{if(active&&active.kind==='say'&&dlg.style.display!=='none')active.a();else stop()},170)},500)});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>dlg.addEventListener(ev,stop))})();

/* Dec 17 (playtest feedback). (1) The diweñ and lawen to gather twinkle once their quest is on, so they stand out in
   the crowded marsh. (2) On the map the guide leads to, the marked person gets a ring, and an arrow on the screen
   edge points at them when they are off screen, so arriving in a place (or a room) always shows where to go. */
function drawPickGlints(c,cx,cy){if(!M||!grid)return;const F=S.flags||{};
  const on=(CUR==='l_wapi'&&F.l_diwq&&!F.l_diwd)||(CUR==='n_menoko'&&F.n_lawq&&!F.n_lawd);if(!on)return;
  for(let y=0;y<grid.length;y++)for(let x=0;x<grid[y].length;x++){if(grid[y][x]!=='x')continue;
    const X=x*T-cx+T/2,Y=y*T-cy+VY+T/2;if(X<-10||X>LW+10||Y<-10||Y>LH+10)continue;const ph=(frame/10+x*1.7+y*2.3)%6.283,a=(Math.sin(ph)+1)/2;
    c.save();c.globalCompositeOperation='lighter';c.fillStyle='rgba(255,240,170,'+(.35+.55*a).toFixed(2)+')';const R=3+4*a;
    c.fillRect(X-.5,Y-R-4,1,R*2);c.fillRect(X-R,Y-4-.5,R*2,1);c.fillStyle='rgba(255,220,120,'+(.28*a).toFixed(2)+')';c.beginPath();c.arc(X,Y-4,9+4*a,0,6.283);c.fill();c.restore()}}
function drawMainPointer(c,cx,cy){if(!M||typeof ents==='undefined')return;const e=ents.find(e=>e.kind==='npc'&&mainMarked(CUR,e.id));if(!e)return;
  const X=(e.fx!=null?e.fx:e.x)*T-cx+T/2,Y=(e.fy!=null?e.fy:e.y)*T-cy+VY+T/2,pul=(Math.sin(frame/6)+1)/2;
  if(X>8&&X<LW-8&&Y>8&&Y<LH-8){c.save();c.strokeStyle='rgba(255,236,150,'+(.45+.5*pul).toFixed(2)+')';c.lineWidth=2;c.beginPath();c.ellipse(X,Y+6,10+4*pul,5+2*pul,0,0,6.283);c.stroke();c.restore();return}
  const ang=Math.atan2(Y-LH/2,X-LW/2),r=Math.min((LW/2-14)/Math.abs(Math.cos(ang)||1e-6),(LH/2-14)/Math.abs(Math.sin(ang)||1e-6)),ax=LW/2+Math.cos(ang)*r,ay=LH/2+Math.sin(ang)*r;
  c.save();c.translate(ax,ay);c.rotate(ang);c.scale(1+.15*pul,1+.15*pul);c.beginPath();c.moveTo(9,0);c.lineTo(-5,-7);c.lineTo(-2,0);c.lineTo(-5,7);c.closePath();
  c.fillStyle='rgba(255,214,110,.95)';c.strokeStyle='rgba(30,20,40,.85)';c.lineWidth=2;c.fill();c.stroke();c.restore()}
