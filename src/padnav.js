/* ============================================================
   CONTROLLERS AND KEYBOARD ON THE TITLE SCREEN (Dec 11, for the desktop / Steam build; works on the web too)
   1. A game controller (standard mapping) is read every frame and turned into the keys the game already knows:
      d-pad or left stick = arrows, A = Z (accept), B = X (back), Start = M (menu). Held directions repeat like keys do.
   2. The title screen was mouse/touch only. Now the arrows move a highlight between its buttons (nearest one in that
      direction), and Z / Enter / Space presses it. Nothing changes while a menu or dialog is open over the title.
   ============================================================ */
(function(){
  const send=(type,key,code,rep)=>dispatchEvent(new KeyboardEvent(type,{key,code,bubbles:true,repeat:!!rep}));
  const DIRS=[['up','ArrowUp',12,1,-1],['down','ArrowDown',13,1,1],['left','ArrowLeft',14,0,-1],['right','ArrowRight',15,0,1]];
  const BTN=[[0,'z','KeyZ'],[1,'x','KeyX'],[9,'m','KeyM']];
  const st={};
  function poll(){
    const pads=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];const g=pads[0];const now=performance.now();
    if(g){
      for(const [n,key,bi,ax,sg] of DIRS){const on=!!(g.buttons[bi]&&g.buttons[bi].pressed)||(g.axes[ax]||0)*sg>.55,s=st[n]||(st[n]={on:false,t:0});
        if(on&&!s.on){s.on=true;s.t=now+380;send('keydown',key,key)}
        else if(on&&now>=s.t){s.t=now+140;send('keydown',key,key,true)}
        else if(!on&&s.on){s.on=false;send('keyup',key,key)}}
      for(const [bi,key,code] of BTN){const on=!!(g.buttons[bi]&&g.buttons[bi].pressed),s=st['b'+bi]||(st['b'+bi]={on:false});
        if(on&&!s.on){send('keydown',key,code)}if(!on&&s.on)send('keyup',key,code);s.on=on}}
    requestAnimationFrame(poll)}
  addEventListener('gamepadconnected',()=>{if(!st.run){st.run=1;requestAnimationFrame(poll)}});

  // title-screen navigation
  const css=document.createElement('style');css.textContent='#title .kbsel{outline:3px solid #ffd060!important;outline-offset:2px}';document.head.appendChild(css);
  let cur=null;
  const onTitle=()=>typeof mode!=='undefined'&&mode==='title'&&!active&&(!dlg||dlg.style.display==='none'||dlg.style.display==='')&&getComputedStyle($('title')).display!=='none';
  const btns=()=>[...document.querySelectorAll('#title button, #title a.ib')].filter(b=>b.offsetParent&&!b.disabled&&getComputedStyle(b).visibility!=='hidden');
  const mark=b=>{if(cur)cur.classList.remove('kbsel');cur=b;if(b){b.classList.add('kbsel');try{b.focus({preventScroll:true})}catch(e){}}};
  addEventListener('keydown',e=>{if(!onTitle())return;
    const k=e.key,dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]}[k];
    const bs=btns();if(!bs.length)return;
    if(cur&&!bs.includes(cur))mark(null);
    if(dir){e.preventDefault();e.stopImmediatePropagation();
      if(!cur)return mark(bs.find(b=>b.id==='bCont'&&b.offsetParent)||bs.find(b=>b.id==='bNew')||bs[0]);
      const r0=cur.getBoundingClientRect(),cx=r0.left+r0.width/2,cy=r0.top+r0.height/2;let best=null,bd=1e9;
      for(const b of bs){if(b===cur)continue;const r=b.getBoundingClientRect(),dx=r.left+r.width/2-cx,dy=r.top+r.height/2-cy,along=dx*dir[0]+dy*dir[1];
        if(along<=4)continue;const side=Math.abs(dx*dir[1])+Math.abs(dy*dir[0]),d=along+side*2.2;if(d<bd){bd=d;best=b}}
      if(best)mark(best);return}
    if(['z','Z','Enter',' '].includes(k)&&cur){e.preventDefault();e.stopImmediatePropagation();const b=cur;b.click()}
  },true);
  addEventListener('pointerdown',()=>mark(null),true);
})();
