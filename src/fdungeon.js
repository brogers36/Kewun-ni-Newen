/* ============================================================
   THE SHADES (am) IN THE CAVE OF FORGETTING (Ngoyman ñi lolo, fd1-fd3)
   An enemy type with art:'<boss>' is drawn with that boss's art at its own (smaller) size,
   washed in the cold violet grey of the fog, so it reads as a memory of the wekufü, not the wekufü itself.
   ============================================================ */
(function(){const _ec=enemyCanvas;
  enemyCanvas=function(t,size,fr){const T=ET[t];if(!T||!T.art)return _ec.apply(this,arguments);
    const key='AM:'+t+':'+size+'_'+fr;if(ECACHE[key])return ECACHE[key];
    const base=_ec(T.art,size,fr),[cv,c]=mk(base.width,base.height);c.imageSmoothingEnabled=false;c.drawImage(base,0,0);
    c.globalCompositeOperation='saturation';c.fillStyle='hsl(0,0%,50%)';c.globalAlpha=.55;c.fillRect(0,0,cv.width,cv.height);   // drained of colour
    c.globalAlpha=1;c.globalCompositeOperation='source-atop';c.fillStyle='rgba(70,48,120,.38)';c.fillRect(0,0,cv.width,cv.height);   // the fog's violet
    c.globalCompositeOperation='destination-in';c.drawImage(base,0,0);c.globalCompositeOperation='source-over';
    return ECACHE[key]=cv}})();
