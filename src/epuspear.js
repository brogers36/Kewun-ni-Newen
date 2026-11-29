/* ======================================================================
   Epunamun's spear (Nov 29): in the last form of the final battle, if you beat the Epunamun, his second spear flies in
   from the upper right (the hero's side), trailing light, and sinks into Rüf Fütra Ngoymatulfe: flash, shake, a big damage number,
   then it quivers in the wound and fades. Damage is 15% of the form's newen (was a flat 15).
   ====================================================================== */
function epuSpear(e,d){if(!B)return;B.spear={e,d,t:0,hit:0}}
function epuSpearHit(){const sp=B&&B.spear;if(!sp||sp.hit)return;sp.hit=1;const e=sp.e;e.hp=Math.max(1,e.hp-sp.d);e.hit=16;
  B.flash=16;B.shake=14;sfx('hit');setTimeout(()=>sfx('cast'),90);const p=epos(e);B.pops.push({x:p.x,y:p.y-14,txt:'-'+sp.d,col:'#ffd27a',t:60})}
function drawSpear(c,x,y,ang,al){c.save();c.globalAlpha=al;c.translate(x,y);c.rotate(ang);if(Math.cos(ang)<0)c.scale(1,-1);
  // shaft (coligüe-dark wood), iron head, red and black tassel of the Epunamun
  c.fillStyle='#2a160a';c.fillRect(-62,-2,58,4);c.fillStyle='#7a4a22';c.fillRect(-62,-1,58,2);c.fillStyle='#b07a40';c.fillRect(-62,-1,58,1);
  c.fillStyle='#1c1c22';c.beginPath();c.moveTo(-5,-4);c.lineTo(12,0);c.lineTo(-5,4);c.closePath();c.fill();
  c.fillStyle='#d6dce6';c.beginPath();c.moveTo(-4,-3);c.lineTo(10,0);c.lineTo(-4,3);c.closePath();c.fill();c.fillStyle='#ffffff';c.fillRect(-2,-1,8,1);
  c.fillStyle='#c22a1e';c.fillRect(-8,-3,3,6);c.fillStyle='#1a0c0c';c.fillRect(-9,-3,1,6);
  for(let k=0;k<4;k++){c.fillStyle=k%2?'#1a0c0c':'#d23624';c.fillRect(-14-k,2+k*2,2,5)}
  c.restore()}
(function(){const _rb=renderBattle;renderBattle=function(){const r=_rb.apply(this,arguments);const sp=B&&B.spear;if(!sp||sp.t>130)return r;
  const c=lx,e=sp.e,p=epos(e),tx=p.x-6,ty=p.y-6,F=18,sx=LW+40,sy=-10;sp.t++;
  if(sp.t<=F){const k=sp.t/F,x=sx+(tx-sx)*k,y=sy+(ty-sy)*k-Math.sin(k*Math.PI)*16;
    c.save();c.globalCompositeOperation='lighter';for(let q=1;q<6;q++){const k2=Math.max(0,k-q*.05),x2=sx+(tx-sx)*k2,y2=sy+(ty-sy)*k2-Math.sin(k2*Math.PI)*16;c.fillStyle='rgba(255,214,140,'+(.32-q*.05)+')';c.fillRect(Math.round(x2)-6,Math.round(y2)-1,12,2)}c.restore();
    drawSpear(c,Math.round(x),Math.round(y),Math.atan2(ty-sy,tx-sx)+(.5-k)*.35,1);if(sp.t===F)epuSpearHit()}
  else{const k=sp.t-F,al=k>80?Math.max(0,1-(k-80)/30):1,wob=k<24?Math.sin(k*1.3)*(24-k)/24*.12:0;
    if(k<10){c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(tx,ty,2,tx,ty,40);g.addColorStop(0,'rgba(255,236,180,'+(.7*(1-k/10))+')');g.addColorStop(1,'rgba(255,200,120,0)');c.fillStyle=g;c.fillRect(tx-40,ty-40,80,80);c.restore()}
    drawSpear(c,tx,ty,Math.atan2(ty-sy,tx-sx)+wob,al)}
  return r}})();
