/* ======================================================================
   Cosmetic touch-ups (Nov 28). Nothing here changes layout, colours or gameplay.
   1) Landscapes: where two kinds of open ground meet (grass, sand, path, snow) the border was a ruler-straight
      tile edge with square corners. softenGround() runs once per map on the finished ground layers: it rounds the
      outer corners of patches and breaks straight borders into a ragged 1-3 px edge, using the ground's own pixels.
      Not indoors, in dungeons or in the city (paved lawns are meant to be square).
   2) Battles: battleTouch() adds a faint edge vignette and a few slow motes of light in daylight scenes, drawn
      between the backdrop and the fighters. The backdrops themselves are untouched.
   ====================================================================== */
const SOFTG=new Set(['.',',','=','"']);
function softenGround(){
  if(!M||M.interior||M.dungeon||M.under||M.region==='santiago'||/^cave/.test(M.bg||'')||!LAYERS.length)return;
  const mw=M.w*T,mh=M.h*T,g=(x,y)=>(x<0||y<0||x>=M.w||y>=M.h)?null:GT[y][x];
  for(const cv of LAYERS){const c=cv.getContext('2d'),id=c.getImageData(0,0,mw,mh),d=id.data,s=new Uint8ClampedArray(d);
    const cp=(px,py,qx,qy)=>{if(px<0||py<0||px>=mw||py>=mh||qx<0||qy<0||qx>=mw||qy>=mh)return;const i=(py*mw+px)*4,j=(qy*mw+qx)*4;d[i]=s[j];d[i+1]=s[j+1];d[i+2]=s[j+2]};
    for(let y=0;y<M.h;y++)for(let x=0;x<M.w;x++){const a=g(x,y);if(!SOFTG.has(a))continue;const X=x*T,Y=y*T;
      // ragged straight borders (each border handled once, from its left / upper tile)
      const b=g(x+1,y);if(SOFTG.has(b)&&b!==a)for(let k=0;k<T;k++){const h=h2(x*T+T,y*T+(k>>1),61),n=h<.3?0:h<.6?1:h<.85?2:3,into=h2(x,y*T+(k>>2),62)<.5;
        for(let q=0;q<n;q++)into?cp(X+T-1-q,Y+k,X+T+7-q,Y+k):cp(X+T+q,Y+k,X+T-8+q,Y+k)}
      const u=g(x,y+1);if(SOFTG.has(u)&&u!==a)for(let k=0;k<T;k++){const h=h2(x*T+(k>>1),y*T+T,63),n=h<.3?0:h<.6?1:h<.85?2:3,into=h2(x*T+(k>>2),y,64)<.5;
        for(let q=0;q<n;q++)into?cp(X+k,Y+T-1-q,X+k,Y+T+7-q):cp(X+k,Y+T+q,X+k,Y+T-8+q)}
      // rounded outer corners
      for(const [sx,sy] of [[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=g(x+sx,y),ny=g(x,y+sy);if(!SOFTG.has(nx)||nx===a||ny!==nx)continue;
        const r=4+Math.floor(h2(x+sx,y+sy,65)*3),ox=sx>0?X+T-r:X+r-1,oy=sy>0?Y+T-r:Y+r-1;   // circle centre, r px in from the corner
        for(let j=0;j<r;j++)for(let i=0;i<r;i++){const px=ox+sx*i,py=oy+sy*j;if(i*i+j*j<=(r-1)*(r-1)+h2(px,py,66)*4)continue;cp(px,py,px+sx*8,py)}}}
    c.putImageData(id,0,0)}}
(function(){const _bl=buildLayers;buildLayers=function(){const r=_bl.apply(this,arguments);try{softenGround()}catch(e){}return r}})();
function battleTouch(c){const ar=B.area||'',dark=/cave|deep|crater|fog:|waria/.test(ar);
  if(!dark&&!B.wx&&!B.grey){for(let k=0;k<9;k++){const sp=.12+(k%3)*.05,px=((k*71+frame*sp)%(LW+20))-10,py=40+((k*53)%110)+Math.sin(frame/50+k*1.7)*6,al=.10+.10*Math.sin(frame/33+k*2.1);
    if(al>.02){c.fillStyle='rgba(255,246,214,'+al.toFixed(2)+')';c.fillRect(Math.round(px),Math.round(py),1,1);if(k%4===0)c.fillRect(Math.round(px)+1,Math.round(py),1,1)}}}
  const v=dRad(LW/2,LH*.5,LH*.42,LW/2,LH*.5,LW*.72);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,dark?'rgba(0,0,10,.30)':'rgba(8,6,24,.22)');v.fill(c,0,0,LW,LH)}
