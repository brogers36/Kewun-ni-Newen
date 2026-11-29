/* ======================================================================
   Chaway (Nov 29): the kuku gives the hero her silver chaway after the fight tutorial:
   "Dumiñ mew pelomtuñmakeaeymew rüpü" (they will light the way for you in the dark).
   In every dungeon (the Santiago metro included) a soft light surrounds the hero. Saves already past the tutorial get the chaway on load.
   ====================================================================== */
GEAR.chaway={m:'chaway',es:'los chaway de plata de tu kuku: te alumbran el camino en los lugares oscuros',en:"your kuku's silver chaway: they light your way in dark places",p:0,hide:1};
function chawayOn(){return !!(S&&S.gear&&S.gear.chaway)}
(function(){
  const _lm=loadMap;loadMap=function(){if(S&&S.flags&&S.flags.intro&&S.gear&&!S.gear.chaway)S.gear.chaway=1;return _lm.apply(this,arguments)};
  const _hud=drawHUD;drawHUD=function(c){
    if(mode==='map'&&M&&M.dungeon&&chawayOn()&&typeof P!=='undefined'&&typeof CAM!=='undefined'){
      const px=Math.round(P.fx*T-CAM.x+8),py=Math.round(P.fy*T-CAM.y+VY+5),pu=.92+.08*Math.sin(frame/26),r=62*pu;
      c.save();c.beginPath();c.rect(0,VY,LW,VH);c.clip();c.globalCompositeOperation='lighter';
      const g=c.createRadialGradient(px,py,3,px,py,r);g.addColorStop(0,'rgba(255,244,214,'+(.30*pu).toFixed(3)+')');g.addColorStop(.35,'rgba(236,226,210,.15)');g.addColorStop(.7,'rgba(200,206,230,.05)');g.addColorStop(1,'rgba(200,206,230,0)');
      c.fillStyle=g;c.fillRect(px-r,py-r,r*2,r*2);
      // the two chaway catch the light now and then
      if(P.dir!=='up')for(const s of [-1,1]){const k=(frame+(s>0?37:0))%90;if(k<10)R(c,px+s*4,py-7,1,1,'rgba(255,255,255,'+(1-k/10).toFixed(2)+')')}
      c.restore()}
    return _hud.apply(this,arguments)}})();
