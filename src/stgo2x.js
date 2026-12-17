/* ============================================================
   KEWÜN NEWEN · SANTIAGO AT 2x (Dec 16, Brandon: "update santiago on the master as well")
   The city blocks of today's Santiago drawn again at twice the detail, in code, on the same footprint and anchor as
   buildingCanvas (src/urban.js): the same wall colour, roof, windows, door, shop awning, metro entrance, mural and
   drainpipe for the same seed, only finer: plaster grain and weathering, window frames with sills, mullions, curtains and
   reflections, thin rejas, balcony railings, zinc roofs with ridges, panelled doors, scalloped awnings, a crisp metro sign.
   The lamp, bench and railing are drawn at the fine size too; stalls, shelters and vehicles go through Scale2x (src/hd.js).
   ============================================================ */
const UB2={};
const ub=h=>hexRGB(h),uk=(c,k)=>[Math.max(0,Math.min(255,c[0]*k)),Math.max(0,Math.min(255,c[1]*k)),Math.max(0,Math.min(255,c[2]*k))],
  umx=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
{const _b=buildingCanvas;buildingCanvas=function(bw,bh,seed,opt){const cv=_b.apply(this,arguments);if(cv&&!cv._bld)cv._bld=[bw,bh,seed,opt||{}];return cv}}
function bld2x(bw,bh,seed,opt){opt=opt||{};const key='b2'+bw+'x'+bh+':'+seed+':'+(opt.door??'')+(opt.shop?'s':'')+(opt.mural?'m':'')+(opt.metro?'M':'');if(UB2[key])return UB2[key];
  const K=2,top=12,W0=bw*16,H0=bh*16,Wc=(W0+2)*K,Hc=(H0+top+2)*K,ox=K,oy=(top+1)*K,Wf=W0*K,Hf=H0*K,tf=top*K;
  const {cv,c,id,put}=px2(Wc,Hc),d=id.data;
  const r=k=>h2(seed,k,91),tall=bh>=3,house=!tall,wall=ub(UPAL.wall[Math.floor(r(1)*UPAL.wall.length)]),dark=uk(wall,.72),lite=uk(wall,1.12);
  const box=(u0,v0,w,h,col)=>{for(let v=v0;v<v0+h;v++)for(let u=u0;u<u0+w;u++)put(u,v,col)};
  const add=(u,v,col,a)=>{if(u<0||v<0||u>=Wc||v>=Hc)return;const i=(v*Wc+u)*4;if(!d[i+3])return;d[i]+=(col[0]-d[i])*a;d[i+1]+=(col[1]-d[i+1])*a;d[i+2]+=(col[2]-d[i+2])*a};
  /* the wall: lit from the upper left, plaster grain, weathering, darker toward the street, floor seams on the blocks */
  for(let v=oy;v<oy+Hf;v++)for(let u=ox;u<ox+Wf;u++){const fx=(u-ox)/Wf,fy=(v-oy)/Hf;let k=1+(.5-fx)*.12-Math.max(0,fy-.55)*.26;
    const n=h2(u,v,77);if(n<.07)k*=.93;else if(n>.94)k*=1.05;if(h2(u>>3,v>>3,78)<.07)k*=.95;if(!house&&(v-oy)%32===31)k*=.86;
    if(v-oy<5)k*=1-.15*(1-(v-oy)/5);if(oy+Hf-v<7)k*=1-.2*(1-(oy+Hf-v)/7);put(u,v,uk(wall,k*(((u+v)&1)?1.01:.99)))}
  for(let v=oy;v<oy+Hf;v++){put(ox,v,lite);put(ox+1,v,umx(wall,lite,.5));put(ox+Wf-1,v,dark);put(ox+Wf-2,v,dark);put(ox+Wf-3,v,uk(wall,.85))}
  for(let u=ox;u<ox+Wf;u++){put(u,oy,umx(lite,[255,250,235],.4));put(u,oy+Hf-1,dark);put(u,oy+Hf-2,dark);put(u,oy+Hf-3,uk(wall,.8))}
  /* the roof: corrugated zinc on a house, a parapet and cornice on a block */
  if(house){const rz=ub(UPAL.roofz[Math.floor(r(2)*3)]);
    for(let v=oy-tf+4;v<oy;v++)for(let u=ox-2;u<ox+Wf+2;u++){const t=(v-(oy-tf+4))/(tf-4),rib=(u-ox+2)%6;let k=1.02-t*.22+(.5-(u-ox)/Wf)*.1;k*=rib===0?.8:rib===1?1.12:1;if(h2(u>>1,v>>2,79)<.05)k*=.9;put(u,v,uk(rz,k))}
    for(let u=ox-2;u<ox+Wf+2;u++){put(u,oy-tf+4,uk(rz,1.3));put(u,oy-tf+5,uk(rz,1.15));put(u,oy-1,uk(rz,.55));put(u,oy-2,uk(rz,.7))}
    if(r(3)<.5){const u0=ox+Wf-20;box(u0,oy-tf-2,8,10,ub('#6a6a70'));box(u0,oy-tf-2,8,2,ub('#9a9aa0'));box(u0+6,oy-tf,2,8,ub('#4a4a50'))}   // chimney
    if(r(4)<.6){const ax=ox+8+Math.floor(r(5)*(Wf-16));box(ax,oy-tf-4,2,12,ub('#3a3a40'));box(ax-4,oy-tf-4,10,1,ub('#3a3a40'));box(ax-2,oy-tf,6,1,ub('#3a3a40'))}}   // TV antenna
  else{const pc=uk(wall,.9);for(let v=oy-tf+12;v<oy;v++)for(let u=ox-2;u<ox+Wf+2;u++)put(u,v,uk(pc,1-(v-(oy-tf+12))*.015));
    for(let u=ox-2;u<ox+Wf+2;u++){put(u,oy-tf+12,ub('#f4f0e8'));put(u,oy-tf+13,ub('#d8d2c8'));put(u,oy-tf+22,uk(wall,.6));put(u,oy-tf+23,dark)}
    if(r(3)<.7){const tx=ox+Wf-28;for(let v=oy-tf;v<oy-tf+12;v++)for(let u=tx;u<tx+16;u++){const t=(u-tx)/15;put(u,v,uk(ub('#3c4650'),1.15-t*.4-((v-oy)%4===0?.1:0)))}box(tx+2,oy-tf-2,12,2,ub('#5a6670'));box(tx+2,oy-tf+12,2,4,ub('#2a3038'));box(tx+12,oy-tf+12,2,4,ub('#2a3038'))}   // water tank
    if(r(4)<.7){const ax=ox+10;box(ax,oy-tf-4,2,16,ub('#2a2a30'));box(ax-4,oy-tf-2,10,1,ub('#2a2a30'));box(ax-6,oy-tf+2,14,1,ub('#2a2a30'))}}
  /* windows: frame, two panes with a mullion, curtains or a lit room, a sill; rejas below, balconies above */
  const rows=house?1:bh,cols=Math.max(1,Math.floor((W0-6)/12));
  for(let ry=0;ry<rows;ry++){const wy=oy+(house?8:8+ry*32);
    for(let cx=0;cx<cols;cx++){const wx=ox+8+cx*24+(house?4:0);if(wx+14>ox+Wf-6)continue;
      const isDoorCol=house&&opt.door!==undefined&&Math.abs(wx+6-(ox+opt.door*32+16))<18;if(isDoorCol)continue;
      const lit=r(10+ry*7+cx)<.14,cur=h2(seed*7+cx,ry,55),G=ub(UPAL.glass),GH=ub(UPAL.glassHi),GD=ub(UPAL.glassDk),F=ub(UPAL.frame);
      box(wx-2,wy-2,16,18,F);box(wx-1,wy-1,14,16,ub('#4a4644'));
      for(let v=wy;v<wy+14;v++)for(let u=wx;u<wx+12;u++){const t=(v-wy)/13,du=u-wx;let col;
        if(lit)col=umx(ub('#fff0b0'),ub('#e0b850'),t);else{col=umx(GH,G,Math.min(1,t*2.2));if(t>.45)col=umx(G,GD,(t-.45)*1.6);if(du-(v-wy)>2&&du-(v-wy)<5)col=umx(col,[255,255,255],.35)}
        if(!lit&&cur<.45&&(du<3||du>8))col=umx(ub(cur<.2?'#c86a5a':'#e8dcc0'),col,.25+((v-wy)%2)*.1);
        put(u,v,col)}
      for(let v=wy;v<wy+14;v++)put(wx+6,v,F);for(let u=wx;u<wx+12;u++)put(u,wy+7,uk(F,1.3));
      box(wx-3,wy+16,18,2,uk(wall,1.18));for(let u=wx-3;u<wx+15;u++)put(u,wy+18,uk(wall,.62));   // the sill and its shadow
      if(house||ry===bh-1)for(let k=0;k<5;k++)for(let v=wy-1;v<wy+15;v++)put(wx+k*3,v,ub('#2a2826'));   // rejas
      if(tall&&ry<bh-1&&(cx+ry+seed)%2===0){for(let u=wx-4;u<wx+18;u++){put(u,wy+19,ub('#3a3836'));put(u,wy+25,ub('#3a3836'));put(u,wy+26,uk(wall,.55))}for(let u=wx-4;u<wx+18;u+=3)for(let v=wy+19;v<wy+26;v++)put(u,v,ub('#3a3836'))}}}
  /* the street front */
  if(opt.door!==undefined&&opt.metro){const dx=ox+opt.door*32+2,dy=oy+Hf-28;
    box(dx-4,dy-2,36,30,ub('#2a2a30'));box(dx,dy,28,28,ub('#08080c'));
    for(let k=0;k<6;k++){const sy=dy+5+k*4;for(let u=dx+2;u<dx+26;u++){put(u,sy,uk(ub('#8a8a90'),1-k*.13));put(u,sy+1,uk(ub('#aaaab0'),1-k*.13));put(u,sy+2,ub('#16161c'))}}
    for(let v=dy-2;v<dy+28;v++){put(dx-4,v,ub('#d8d8e0'));put(dx-3,v,ub('#8a8a92'));put(dx+31,v,ub('#d8d8e0'));put(dx+30,v,ub('#8a8a92'))}
    const px=dx+6,py=dy-26;box(px-2,py-2,20,20,ub('#1a1a20'));for(let v=0;v<16;v++)for(let u=0;u<16;u++)put(px+u,py+v,umx(ub('#c8323a'),ub('#e85a5a'),Math.max(0,.6-v/16)));
    const W1=[255,255,255];for(let v=3;v<13;v++){put(px+2,py+v,W1);put(px+3,py+v,W1);put(px+12,py+v,W1);put(px+13,py+v,W1)}for(let k=0;k<4;k++){put(px+4+k,py+4+k,W1);put(px+4+k,py+5+k,W1);put(px+11-k,py+4+k,W1);put(px+11-k,py+5+k,W1)}
    box(px+6,py+16,4,6,ub('#4a4a52'))}
  else if(opt.door!==undefined){const dx=ox+opt.door*32+10,dy=oy+Hf-26,DC=ub(UPAL.doorc),DH=ub(UPAL.doorHi);
    box(dx-2,dy-2,16,28,ub(UPAL.frame));
    for(let v=dy;v<dy+26;v++)for(let u=dx;u<dx+12;u++){const du=u-dx,dv=v-dy;let col=du<3?DH:DC;if((dv===3||dv===12||dv===14||dv===23)&&du>1&&du<10)col=uk(DC,.7);if((du===2||du===9)&&dv>3&&dv<23&&dv!==12&&dv!==13)col=uk(DC,.75);put(u,v,col)}
    put(dx+9,dy+13,ub('#f0d878'));put(dx+9,dy+14,ub('#a88a40'));for(let u=dx-3;u<dx+15;u++)put(u,dy+26,ub('#9a948a'));   // the knob and the step
    if(opt.shop){const aw=UPAL.aw[Math.floor(r(6)*UPAL.aw.length)].map(ub),ax=dx-20,aww=52;
      for(let x=0;x<aww;x++)for(let v=dy-12;v<dy-4;v++){const t=(v-(dy-12))/8;put(ax+x,v,uk(((x>>3)&1)?aw[0]:aw[1],1.08-t*.25))}
      for(let x=0;x<aww;x++){const sc=Math.abs((x%8)-3.5)<2.5;if(sc)put(ax+x,dy-4,uk(((x>>3)&1)?aw[0]:aw[1],.8));if(Math.abs((x%8)-3.5)<1.5)put(ax+x,dy-3,uk(((x>>3)&1)?aw[0]:aw[1],.7))}   // the scalloped edge
      for(let u=ax;u<ax+aww;u++)put(u,dy-13,ub('#5a4a3a'));
      box(ax+4,dy-22,aww-8,7,ub('#f4f0e4'));for(let u=ax+4;u<ax+aww-4;u++){put(u,dy-22,ub('#c8c0b0'));put(u,dy-16,ub('#a8a090'))}
      box(ax+7,dy-20,4,3,aw[0]);for(let k=0;k<3;k++)box(ax+15+k*9,dy-20,6+((k+seed)%2)*2,3,ub('#4a4a52'))}}
  /* a mural, or a tag on the wall */
  if(opt.mural){const mx=ox+6,my=oy+Hf-28,mw=Math.min(Wf-12,76);box(mx,my,mw,20,ub('#f3e9c8'));
    const cols2=['#3870b8','#38a058','#e0a030','#c84848'].map(ub);
    for(let v=my+1;v<my+19;v++)for(let u=mx+1;u<mx+mw-1;u++){const t=(u-mx)/mw,wv=Math.sin(t*9+seed)*3+10;const k=Math.floor(((u-mx)/(mw/4)))%4;if(Math.abs(v-my-wv)<3)put(u,v,uk(cols2[(k+1)%4],1.1));else if(v>my+wv)put(u,v,uk(cols2[k],.92+((u+v)&1)*.06));else if(h2(u>>1,v>>1,58)<.08)put(u,v,cols2[(k+2)%4])}
    for(let u=mx;u<mx+mw;u++){put(u,my,ub('#d8ccaa'));put(u,my+19,ub('#a89a78'))}}
  else if(r(7)<.35){const gx=ox+4+Math.floor(r(8)*(Wf-28)),gy=oy+Hf-14,gc=ub(['#e03c8c','#38c8e8','#f0e040'][Math.floor(r(9)*3)]);
    for(let k=0;k<22;k++){const u=gx+k,v=gy+Math.round(Math.sin(k*.7+seed)*2.5);put(u,v,gc);put(u,v+1,gc);if(k%4===0)put(u,v+2,uk(gc,.6))}}
  /* Dec 16 (Brandon: upgrade the buildings): the life of a Santiago block. A moulded cornice and pilasters on some,
     brick on a few houses, air conditioners and satellite dishes, laundry hung on the balconies, pots on the sills,
     a shop sign over the ground floor, cables slung from the roof */
  if(!house&&r(20)<.55){for(let u=ox;u<ox+Wf;u++){put(u,oy+2,uk(wall,1.2));put(u,oy+3,uk(wall,1.08));put(u,oy+4,uk(wall,.78));if(u%4===0)put(u,oy+3,uk(wall,.9))}   // cornice with dentils
    for(const u0 of [ox+2,ox+Wf-6])for(let v=oy+5;v<oy+Hf-2;v++){put(u0,v,uk(wall,1.14));put(u0+1,v,uk(wall,1.05));put(u0+2,v,uk(wall,.86))}}
  if(house&&r(21)<.35){for(let v=oy+2;v<oy+Hf-3;v++)for(let u=ox+2;u<ox+Wf-3;u++){const row=(v-oy)>>2,off=(row&1)*4;if((v-oy)%4===3||((u-ox+off)%8===7)){const i=(v*Wc+u)*4;if(Math.abs(d[i]-wall[0])+Math.abs(d[i+1]-wall[1])+Math.abs(d[i+2]-wall[2])<60)put(u,v,uk(wall,.8))}}}   // brick courses on the bare wall
  for(let ry=0;ry<rows;ry++){const wy=oy+(house?8:8+ry*32);
    for(let cx=0;cx<cols;cx++){const wx=ox+8+cx*24+(house?4:0);if(wx+14>ox+Wf-6)continue;if(house&&opt.door!==undefined&&Math.abs(wx+6-(ox+opt.door*32+16))<18)continue;
      const q=h2(seed*13+cx,ry,71),bal=tall&&ry<bh-1&&(cx+ry+seed)%2===0;
      if(q<.16&&!(house||ry===bh-1)){const au=wx+(q<.08?-1:3);for(let v=wy+19;v<wy+26;v++)for(let u=au;u<au+10;u++)put(u,v,(v===wy+19)?ub('#f4f4f0'):((u-au)%2&&v>wy+20&&v<wy+25)?ub('#9a9a9c'):ub('#d8d8d4'));put(au+9,wy+25,ub('#5a6a7a'))}   // an air conditioner
      else if(q<.3&&bal){const cols3=['#e04848','#4878d0','#f0d040','#f4f4f0','#48a860'];for(let k=0;k<4;k++){const lu=wx-2+k*5,lc=ub(cols3[Math.floor(h2(seed+k,cx+ry,72)*5)]);for(let v=wy+20;v<wy+25-(k&1);v++)for(let u=lu;u<lu+4;u++)put(u,v,uk(lc,v===wy+20?1.1:1-(u-lu)*.04))}}   // laundry on the balcony
      else if(q<.5){const pu=wx+1+Math.floor(h2(cx,ry,73)*7);put(pu,wy+15,ub('#a85a30'));put(pu+1,wy+15,ub('#a85a30'));put(pu+2,wy+15,ub('#8a4420'));put(pu,wy+14,ub('#3a8a3a'));put(pu+1,wy+13,ub('#4aa84a'));put(pu+2,wy+14,ub('#2a6a2a'));put(pu+1,wy+14,ub('#e85a8a'))}}}   // a pot of geraniums on the sill
  if(r(22)<.4){const sx=ox+Wf-20,sy=oy-tf+(house?2:4);for(let v=0;v<8;v++)for(let u=0;u<8;u++){const q=Math.hypot(u-3.5,(v-3.5)*1.15);if(q<4)put(sx+u,sy+v,q>3?ub('#8a8a90'):ub('#e8e8ec'))}put(sx+3,sy+3,ub('#5a5a60'));for(let v=sy+8;v<sy+12;v++)put(sx+4,v,ub('#4a4a50'))}   // a satellite dish
  if(!house&&!opt.door&&opt.door!==0&&r(23)<.45){const sw=Math.min(Wf-16,44),sx=ox+8,sy=oy+Hf-36,sc=ub(['#c83838','#2a5aa8','#2a8a4a','#e09020'][Math.floor(r(24)*4)]);
    for(let v=sy;v<sy+8;v++)for(let u=sx;u<sx+sw;u++)put(u,v,uk(sc,v===sy?1.25:v===sy+7?.7:1));for(let k=0;k<Math.floor(sw/6);k++)if(h2(seed,k,74)<.8)for(let v=sy+2;v<sy+6;v++)put(sx+3+k*6,v,ub('#f4f0e4')),put(sx+4+k*6,v,ub('#f4f0e4'));}   // a shop sign
  if(r(25)<.5){const v0=oy-tf+(house?6:14),sag=5+Math.floor(r(26)*5);for(let u=ox;u<ox+Wf;u++){const t=(u-ox)/(Wf-1);put(u,v0+Math.round(sag*4*t*(1-t)),ub('#18181c'))}}   // a cable slung across
  /* the drainpipe with its brackets */
  if(r(12)<.6){const u=ox+Wf-8;for(let v=oy-tf+16;v<oy+Hf;v++){put(u,v,ub('#4a4a50'));put(u+1,v,ub('#6a6a72'))}for(let v=oy-tf+16;v<oy+Hf;v+=20){put(u-1,v,ub('#2a2a30'));put(u+2,v,ub('#2a2a30'))}box(u-2,oy-tf+16,2,4,ub('#4a4a50'))}
  c.putImageData(id,0,0);outline(cv,'#1a1a20');return UB2[key]=cv}
/* the lamp, the bench and the railing at the fine size */
function lamp2x(){if(UB2.lamp)return UB2.lamp;const {cv,c,id,put}=px2(20,68),P=ub('#3a3c44'),PL=ub('#5a5c66'),PD=ub('#2a2c34');
  for(let v=12;v<62;v++){put(8,v,PL);put(9,v,uk(PL,1.2));put(10,v,P);put(11,v,uk(P,.75))}for(let v=24;v<62;v+=12){put(7,v,PD);put(12,v,PD)}
  for(let v=60;v<67;v++)for(let u=4;u<16;u++)put(u,v,v===60?ub('#4a4c56'):u<6||u>13?PD:P);
  for(let v=2;v<12;v++)for(let u=4;u<16;u++)put(u,v,ub('#4a4c56'));
  for(let v=4;v<10;v++)for(let u=6;u<14;u++){const t=Math.hypot(u-8.5,v-5.5)/5;put(u,v,umx(ub('#fff8d8'),ub('#ffe090'),Math.min(1,t)))}for(let v=4;v<10;v++)put(10,v,ub('#c8b070'));
  for(let u=2;u<18;u++){put(u,0,PD);put(u,1,ub('#4a4c56'))}
  c.putImageData(id,0,0);outline(cv,'#101014');return UB2.lamp=cv}
function bench2x(){if(UB2.bench)return UB2.bench;const {cv,c,id,put}=px2(32,20),W=ub('#9a6a3a'),WL=ub('#c89058'),WM=ub('#b07a44'),WD=ub('#5a3a1e'),I=ub('#3a3a40');
  for(let u=2;u<30;u++){put(u,0,uk(W,1.15));put(u,1,W);put(u,2,(u%9)?W:WD);put(u,3,uk(W,.8));put(u,4,WD);put(u,5,WD)}
  for(let u=2;u<30;u++){put(u,6,WL);for(let v=7;v<12;v++)put(u,v,(u%11===0)?uk(WM,.85):WM);put(u,11,uk(WM,.8))}
  for(const u0 of [4,24])for(let v=12;v<20;v++){put(u0,v,uk(I,1.3));put(u0+1,v,I);put(u0+2,v,I);put(u0+3,v,uk(I,.7))}
  c.putImageData(id,0,0);outline(cv,'#1a1410');return UB2.bench=cv}
function rail2x(){if(UB2.rail)return UB2.rail;const {cv,c,id,put}=px2(32,24),S=ub('#2c2c34'),SL=ub('#4c4c58'),PO=ub('#3c3c46'),G=ub('#d8b040');
  for(let u=0;u<32;u++){put(u,6,SL);put(u,7,S);put(u,18,SL);put(u,19,S)}
  for(let u=2;u<32;u+=6){for(let v=4;v<22;v++){put(u,v,uk(PO,1.25));put(u+1,v,PO)}put(u,2,uk(G,1.1));put(u+1,2,G);put(u,3,G);put(u+1,3,uk(G,.75))}
  c.putImageData(id,0,0);outline(cv,'#101014');return UB2.rail=cv}
{const _l=lampCanvas;lampCanvas=function(){const cv=_l.apply(this,arguments);if(cv&&!cv._hd2)cv._hd2=lamp2x;return cv}}
{const _b=benchCanvas;benchCanvas=function(){const cv=_b.apply(this,arguments);if(cv&&!cv._hd2)cv._hd2=bench2x;return cv}}
{const _r=railCanvas;railCanvas=function(){const cv=_r.apply(this,arguments);if(cv&&!cv._hd2)cv._hd2=rail2x;return cv}}
{const _h=hdProp;hdProp=function(cv,lk){if(cv&&cv._bld&&hdLandOn()){const [bw,bh,seed,opt]=cv._bld;return bld2x(bw,bh,seed,opt)}return _h.apply(this,arguments)}}

/* the feria stall at 2x (Dec 16, Brandon: upgrade the foodstands): the same striped awning, posts and counter, drawn finer:
   a scalloped, shaded awning on a pole frame, a plank counter with grain, wooden crates of produce piled in rounds with
   highlights (tomatoes, paltas, lemons, oranges, apples, choclos, lettuces) and little price cards */
const PRODUCE=[['#e03838','#b02020','#ff9a8a'],['#4a7a2a','#2a5418','#8ab858'],['#f0d030','#c8a010','#fff4a0'],['#f08a20','#c86010','#ffc080'],['#d83040','#a01828','#ff8890'],['#f0e070','#c0a030','#fff8c0'],['#58b048','#3a8a30','#a8e080']];
function stall2x(seed){const key='st2'+seed;if(UB2[key])return UB2[key];const {cv,c,id,put}=px2(40,52),aw=UPAL.aw[seed%UPAL.aw.length].map(ub);
  const box=(u0,v0,w,h,col)=>{for(let v=v0;v<v0+h;v++)for(let u=u0;u<u0+w;u++)put(u,v,col)},WD=ub('#8a6a3a'),WL=ub('#b08a50'),WK=ub('#5a3a1e');
  /* posts */
  for(const u0 of [2,36])for(let v=8;v<50;v++){put(u0,v,uk(WK,1.25));put(u0+1,v,WK)}
  /* the awning: stripes shaded from the top, a scalloped edge, the roll at the top */
  for(let v=4;v<18;v++)for(let u=0;u<40;u++){const t=(v-4)/14;put(u,v,uk(((u>>2)&1)?aw[0]:aw[1],1.08-t*.3+((u&3)===0?-.06:0)))}
  for(let u=0;u<40;u++){const ph=(u%4);if(ph!==0&&ph!==3){put(u,18,uk(((u>>2)&1)?aw[0]:aw[1],.7))}if(ph===1||ph===2)put(u,19,uk(((u>>2)&1)?aw[0]:aw[1],.55))}
  for(let u=1;u<39;u++){put(u,2,uk(aw[0],1.15));put(u,3,aw[0]);put(u,4,uk(aw[0],.7))}
  /* shade under the awning */
  for(let v=20;v<28;v++)for(let u=4;u<36;u++)put(u,v,uk(ub('#3a2a1a'),1+(v-20)*.04));
  /* the counter: planks with grain, a lit front edge */
  for(let v=28;v<44;v++)for(let u=3;u<37;u++){const pl=(v-28)>>2;let col=(v-28)%4===3?WK:uk(WD,1+((pl+u*0)%2?-.06:.04));if(h2(u>>1,v,75)<.08)col=uk(col,.85);put(u,v,col)}
  for(let u=3;u<37;u++){put(u,28,WL);put(u,29,uk(WL,.92))}
  for(const u0 of [5,31])for(let v=44;v<52;v++){put(u0,v,WK);put(u0+1,v,WK);put(u0+2,v,uk(WK,.7))}
  /* three crates of produce on the counter */
  const kinds=[0,1,2,3,4,5,6].sort((a,b)=>h2(seed,a,76)-h2(seed,b,76)).slice(0,3);
  kinds.forEach((kd,i)=>{const cx0=5+i*11,cw=10,P=PRODUCE[kd].map(ub);
    for(let v=24;v<29;v++)for(let u=cx0;u<cx0+cw;u++)put(u,v,(v===24||v===28)?uk(WL,.95):((u-cx0)%3===2?WK:WD));   // the crate
    const balls=kd===5?[[2,22],[5,22],[8,22]]:[[1.5,22.5],[4.5,22],[7.5,22.5],[3,20],[6,20],[4.5,18.5]];
    for(const [bx,by] of balls){const R2=kd===1||kd===6?2.2:1.8;for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++){const q=Math.hypot(u,v*(kd===5?.55:1))/R2;if(q>1)continue;const X=Math.round(cx0+bx+u),Y=Math.round(by+v);
      let col=q>.75?P[1]:P[0];if(u<=-1&&v<=-1&&q<.6)col=P[2];if(kd===6&&((u+v)&1))col=uk(col,.9);put(X,Y,col)}}
    if(kd===5)for(let k=0;k<3;k++)for(let v=20;v<23;v++)put(cx0+2+k*3,v,ub('#4a8a2a'));   // choclo husks
    const pc=cx0+cw-4;box(pc,27,4,3,ub('#f4f0e4'));put(pc+1,28,ub('#2a2a30'));put(pc+2,28,ub('#c83838'))});   // the price card
  /* a hanging bunch of garlic or chillies under the awning */
  if(h2(seed,9,77)<.6){const hu=8+Math.floor(h2(seed,10,77)*22),ch=h2(seed,11,77)<.5;for(let k=0;k<4;k++){put(hu+k,20+k%2,ub('#6a5a3a'));for(let v=21;v<24;v++)put(hu+k,v+k%2,ch?ub('#d82818'):ub('#ece4d0'))}}
  c.putImageData(id,0,0);outline(cv,'#1a1410');return UB2[key]=cv}
{const _s=stallCanvas;stallCanvas=function(seed){const cv=_s.apply(this,arguments);if(cv&&!cv._hd2)cv._hd2=()=>stall2x(seed);return cv}}

/* ============================================================
   Dec 16 (evening): Gemini's Santiago (KSTG, src/stgoart.js, tools/stgo_import.py from Brandon's
   Kewun_Santiago_2x_Sprites.docx). Each building takes a Gemini front of its height class (houses: 2 tiles, blocks:
   3, towers: 5; the mural tower when the map asks for a mural), already scaled to its exact width, chosen by seed;
   the door, the shop front or the metro entrance is laid on the very tile where the map has the door. Stalls, the
   shelter, cars, the bus, lamps, benches, railings and the metro totem are Gemini's too. Until the pictures are
   decoded (a moment after a map opens) the code-drawn 2x versions above stand in.
   ============================================================ */
const KSI={};
function ksIm(u){if(!u)return null;let i=KSI[u];if(!i){i=KSI[u]=new Image();i.src=u}return i.complete&&i.naturalWidth?i:null}
function ksPick(arr,seed){return arr&&arr.length?arr[Math.floor(h2(seed,3,93)*arr.length)%arr.length]:null}
function bldG(bw,bh,seed,opt){if(typeof KSTG==='undefined')return null;opt=opt||{};
  const key='g'+bw+'x'+bh+':'+seed+':'+(opt.door??'')+(opt.shop?'s':'')+(opt.mural?'m':'')+(opt.metro?'M':'');if(UB2[key])return UB2[key];
  const cls=bh<=2?'h':bh===3?'b':(opt.mural?'tm':'t'),body=ksIm(ksPick(KSTG[cls+Math.max(3,Math.min(9,bw))],seed));if(!body)return null;
  let piece=null,pw=0,ph=0;
  if(opt.door!==undefined){if(opt.metro){piece=ksIm(KSTG.metro)}else if(opt.shop){piece=ksIm(ksPick(KSTG.shop,seed+1))}else piece=ksIm(KSTG.door[bh<=2?0:1]);if(!piece)return null}
  const W=(bw*16+2)*2,H=(bh*16+14)*2,[cv,c]=mk(W,H);c.imageSmoothingEnabled=false;c.drawImage(body,0,0,W,H);
  if(piece){const cx=2+opt.door*32+16,by=H-4,pw=piece.naturalWidth,ph=piece.naturalHeight,x=Math.max(2,Math.min(W-2-pw,Math.round(cx-pw/2)));c.drawImage(piece,x,by-ph)}
  return UB2[key]=cv}
{const _h=hdProp;hdProp=function(cv,lk){if(cv&&cv._bld&&hdLandOn()){const [bw,bh,seed,opt]=cv._bld;const g=bldG(bw,bh,seed,opt);if(g)return g}return _h.apply(this,arguments)}}
/* the street objects: tag the classic canvas with Gemini's picture, the code-drawn 2x as the stand-in */
const ksObj=(cv,u,fl,code)=>{if(!cv)return cv;cv._hd2=()=>{const im=ksIm(u);if(!im)return code?code():null;if(!fl)return im;const k='fl'+u.length+u.slice(-24);if(UB2[k])return UB2[k];const [o,c]=mk(im.naturalWidth,im.naturalHeight);c.translate(o.width,0);c.scale(-1,1);c.drawImage(im,0,0);return UB2[k]=o};return cv};
if(typeof KSTG!=='undefined'){
  {const _s=stallCanvas;stallCanvas=function(seed){return ksObj(_s.apply(this,arguments),KSTG.stall[seed%KSTG.stall.length],false,()=>stall2x(seed))}}
  {const _s=shelterCanvas;shelterCanvas=function(){return ksObj(_s.apply(this,arguments),KSTG.shelter)}}
  {const _v=vehicleCanvas;vehicleCanvas=function(n,seed){const cv=_v.apply(this,arguments),flip=h2(seed,1,77)<.5;
    const u=n>=3?KSTG.bus:[KSTG.car_r,KSTG.car_b,KSTG.car_w,KSTG.car_g,KSTG.car_w][Math.floor(h2(seed,2,77)*5)];return ksObj(cv,u,flip)}}
  {const _l=lampCanvas;lampCanvas=function(){return ksObj(_l.apply(this,arguments),KSTG.lamp,false,lamp2x)}}
  {const _b=benchCanvas;benchCanvas=function(){return ksObj(_b.apply(this,arguments),KSTG.bench,false,bench2x)}}
  {const _r=railCanvas;railCanvas=function(){return ksObj(_r.apply(this,arguments),KSTG.rail,false,rail2x)}}
  {const _t=metroTotemCanvas;metroTotemCanvas=function(){return ksObj(_t.apply(this,arguments),KSTG.totem)}}
  /* decode the city's pictures early, so the first look at Santiago is already Gemini's */
  setTimeout(()=>{for(const k in KSTG){const v=KSTG[k];(Array.isArray(v)?v:[v]).forEach(ksIm)}},2500)}
