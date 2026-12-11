// render one of the game's own songs offline: node rendsong.js name seconds out.raw  (float32 stereo interleaved, 44.1 kHz)
const {chromium}=require('playwright');const fs=require('fs');
const [name,secs,out]=process.argv.slice(2);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const p=await (await b.newContext()).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/kewun/master/index.html');await p.waitForTimeout(2500);
const b64=await p.evaluate(async([name,secs])=>{
  const SR=44100,c=new OfflineAudioContext(2,Math.ceil(SR*secs),SR);
  AU.c=c;AU.m=c.createGain();AU.m.connect(c.destination);AU.mus=c.createGain();AU.mus.gain.value=.2;AU.mus.connect(AU.m);
  AU.dist=c.createWaveShaper();{const n=1024,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;cv[i]=Math.tanh(x*6)*.8}AU.dist.curve=cv}
  AU.distG=c.createGain();AU.distG.gain.value=.55;AU.dist.connect(AU.distG);AU.distG.connect(AU.mus);mkDist2(c);
  const nb=c.createBuffer(1,SR,SR),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.noise=nb;
  const so=SONGS[name];const sd=60/so.bpm/2;let t=.05,step=0;
  while(t<secs){for(const ch of so.ch){const ev=ch.at[step%ch.len];if(ev)for(const e of ev)playNote(ch,e,t,sd)}step++;t+=so.tern?sd*(step%2?4/3:2/3):sd}
  const buf=await c.startRendering();const L=buf.getChannelData(0),R=buf.getChannelData(1),il=new Float32Array(L.length*2);
  for(let i=0;i<L.length;i++){il[2*i]=L[i];il[2*i+1]=R[i]}
  const u8=new Uint8Array(il.buffer);let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)},[name,+secs]);
fs.writeFileSync(out,Buffer.from(b64,'base64'));console.log(name,secs,errs.slice(0,3));await b.close()})();
