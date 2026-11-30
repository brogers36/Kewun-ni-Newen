/* ======================================================================
   Epew «Pangi ka dewü» as a cutscene (Nov 29): while the first lonko tells it, the story plays behind the dialogue on nine
   painted panels (src/epewart.js): a slow drift across each picture, a soft fade from one to the next, firelight embers.
   Panel for each line: 1→1, 2→2, 3→3, 4-5→4, 6→5, 7-8→6, 9→7, 10→8, 11-12→9. The title line fades the first panel in;
   the lonko's two morals fade back to the fire.
   ====================================================================== */
const EPEW_PIC=[];EPEW_IMG.forEach((u,i)=>{const im=new Image();im.src=u;EPEW_PIC[i]=im});
const EPEW_LINE_PANEL=[0,1,2,3,3,4,5,5,6,7,8,8];
let EPEWV=null;   // {i: panel shown (-1 = none), from: previous panel, t: frames since the change, start: frame}
function epewPanel(i){if(!EPEWV)EPEWV={i:-1,from:-1,t:0,start:frame};if(EPEWV.i===i)return;EPEWV.from=EPEWV.i;EPEWV.i=i;EPEWV.t=0;EPEWV.ts=frame}
function epewEnd(){if(EPEWV){epewPanel(-1);EPEWV.closing=1}}
/* The dialogue box covers the lower third of the screen, so each picture is shown whole in the space above it, like a page
   held up by the fire, with a dimmed, softened copy of itself filling the sides. */
const EPEW_SOFT=[];
function epewSoft(i){if(EPEW_SOFT[i])return EPEW_SOFT[i];const im=EPEW_PIC[i];if(!im||!im.complete||!im.naturalWidth)return null;
  const [a,ga]=mk(24,14);ga.imageSmoothingEnabled=true;ga.drawImage(im,0,0,24,14);const [b,gb]=mk(96,54);gb.imageSmoothingEnabled=true;gb.drawImage(a,0,0,96,54);return EPEW_SOFT[i]=b}
function drawEpewPanel(c,i,age,al){const im=EPEW_PIC[i];if(!im||!im.complete||!im.naturalWidth||al<=0)return;
  const k=Math.min(1,age/600),dir=i%2?1:-1;
  c.save();c.globalAlpha=al;c.imageSmoothingEnabled=true;
  const sf=epewSoft(i);if(sf){c.drawImage(sf,-10,-6,LW+20,LH+12);c.fillStyle='rgba(10,6,4,.55)';c.fillRect(0,0,LW,LH)}
  const ph=Math.round(LH*.70),pw=Math.round(ph*im.naturalWidth/im.naturalHeight),px=Math.round((LW-pw)/2),py=3;
  // inside the page, a slow drift: zoom in a little and slide, alternating direction
  const z=1+.05*k,sw=im.naturalWidth/z,sh=im.naturalHeight/z,sx=(im.naturalWidth-sw)/2+dir*(im.naturalWidth-sw)*.4*(k-.5)*2*.5,sy=(im.naturalHeight-sh)*(.3+.4*k);
  c.fillStyle='rgba(0,0,0,.5)';c.fillRect(px+2,py+3,pw,ph);
  c.drawImage(im,sx,sy,sw,sh,px,py,pw,ph);
  c.strokeStyle='rgba(235,205,150,.55)';c.lineWidth=1;c.strokeRect(px+.5,py+.5,pw-1,ph-1);
  c.restore()}
function drawEpew(c){const E=EPEWV;if(!E)return;E.t++;
  const fin=Math.min(1,E.t/28);
  // the lof dims behind the story
  const show=E.i>=0?1:(E.from>=0?1-fin:0);
  if(E.i>=0||E.from>=0){c.save();c.globalAlpha=E.i>=0?Math.min(1,(E.from>=0?1:fin)):1-fin;c.fillStyle='#0b0806';c.fillRect(0,0,LW,LH);c.restore()}
  if(E.from>=0)drawEpewPanel(c,E.from,frame-(E.fromTs||E.ts)+300,E.i>=0?1:1-fin);
  if(E.i>=0)drawEpewPanel(c,E.i,frame-E.ts,fin);
  if(E.t>=28&&E.from!==-2){E.fromTs=E.ts;if(E.i<0&&E.closing){EPEWV=null;return}}
  if(E.i>=0||E.from>=0){
    // warm firelight: a flicker over the picture, a vignette, a few embers rising from the bottom
    const fl=.05+.03*Math.sin(frame/5)+.02*Math.sin(frame/2.3);
    c.save();c.globalAlpha=show;c.globalCompositeOperation='overlay';c.fillStyle='rgba(255,150,60,'+fl+')';c.fillRect(0,0,LW,LH);c.restore();
    c.save();c.globalAlpha=show;const g=c.createRadialGradient(LW/2,LH/2,LH*.35,LW/2,LH/2,LW*.62);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(8,4,2,.35)');c.fillStyle=g;c.fillRect(0,0,LW,LH);
    for(let k=0;k<7;k++){const a2=((frame*.6+k*41)%220)/220;R(c,Math.round((k*67+Math.sin(frame/30+k)*14)%LW),Math.round(LH-a2*LH*.8),1,1,'rgba(255,200,120,'+(1-a2)*.7+')')}
    c.restore();OV=[]}
}
(function(){const _p=present;present=function(){if(EPEWV&&mode==='map')drawEpew(lx);return _p.apply(this,arguments)}})();
