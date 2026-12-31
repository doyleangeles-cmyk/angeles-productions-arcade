/* Shared kit for the Bish-up games: stage, input, sound, the character rig, hospital scenery.
   Looks come from the KM Crew Database. Every game draws in "logical" pixels: the view is
   at least 760 wide and 540 tall, whatever the screen. */
const K=(()=>{
const TAU=Math.PI*2,OL='#120a0d',$=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0],hash=n=>{const s=Math.sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s)};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* house pass: the shared angeles_player name namespaces this game's progress save
   (kmcTripleShift); kit-wide prefs (kmcMusic, kmcDevice) and the shared score
   table stay under their plain keys, and with no player set nothing changes. */
const PLAYER=(()=>{try{return (localStorage.getItem('angeles_player')||'').trim()}catch(e){return ''}})();
const pk=k=>k==='kmcTripleShift'&&PLAYER?k+'.p.'+PLAYER:k;
const store={get(k,d){try{const v=localStorage.getItem(pk(k));return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(pk(k),JSON.stringify(v))}catch(e){}}};

/* ---------- stage ---------- */
const cv=$('c'),g=cv.getContext('2d'),view={W:960,H:540,s:1};
function fit(){
 const r=$('stage').getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width||!r.height)return;
 const a=r.width/r.height;let H=540,W=H*a;if(W<760){W=760;H=W/a}if(W>1280){W=1280;H=W/a}
 cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);view.W=W;view.H=H;view.s=cv.width/W;
}
const stageRO=new ResizeObserver(fit);stageRO.observe($('stage'));fit();

/* ---------- input: names, not key codes ---------- */
const held={},edge={};let keymap={};
function press(k){if(!held[k])edge[k]=true;held[k]=true}
function release(k){held[k]=false}
addEventListener('keydown',e=>{const k=keymap[e.code];if(!k||e.ctrlKey||e.metaKey||e.altKey)return;if(e.target.closest&&e.target.closest('button')&&(e.code==='Space'||e.code==='Enter'))return;e.preventDefault();if(!e.repeat)press(k)});
addEventListener('keyup',e=>{const k=keymap[e.code];if(k)release(k)});
addEventListener('blur',()=>{for(const k in held)held[k]=false});
function pad(cols,items){
 const p=$('pad');p.style.gridTemplateColumns=cols;
 for(const it of items){
  if(it.stick){const el=document.createElement('div');el.className='stick sl';el.innerHTML='<i></i>';if(it.css)el.style.cssText=it.css;const nub=el.firstChild;
   const move=e=>{const r=el.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}nub.style.transform=`translate(${x*36}px,${y*36}px)`;const set=(k,on)=>on?press(k):release(k);set('right',x>.35);set('left',x<-.35);set('down',y>.35);set('up',y<-.35)};
   const end=()=>{nub.style.transform='';for(const k of['left','right','up','down'])release(k)};
   el.addEventListener('pointerdown',e=>{try{el.setPointerCapture(e.pointerId)}catch(x){}move(e)});el.addEventListener('pointermove',e=>{if(e.buttons)move(e)});el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);p.append(el);continue}
  const b=document.createElement('button');b.type='button';b.id='pad-'+it.k;b.textContent=it.t;b.className=(it.c||'')+(it.left?' sl':'');if(it.css)b.style.cssText=it.css;
  b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}b.classList.add('on');press(it.k)});
  const up=()=>{b.classList.remove('on');release(it.k)};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('contextmenu',e=>e.preventDefault());
  p.append(b)}
}

/* ---------- sound: everything synthesised ---------- */
let ac=null,mg=null,nb=null,song=null,stepN=0,nextT=0,on=store.get('kmcMusic',true)!==false;
function audio(){
 if(ac){if(ac.state==='suspended')ac.resume();return}
 try{ac=new(window.AudioContext||window.webkitAudioContext)();mg=ac.createGain();mg.gain.value=on?.7:0;mg.connect(ac.destination);
  nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;nextT=ac.currentTime+.1}catch(e){ac=null}
}
function tone(f,d=.12,v=.2,type='square',to,at=0){if(!ac)return;const t=ac.currentTime+at,o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a);a.connect(mg);o.start(t);o.stop(t+d+.02)}
function noise(d=.2,v=.3,f=900,type='lowpass',at=0){if(!ac)return;const t=ac.currentTime+at,s=ac.createBufferSource(),a=ac.createGain(),q=ac.createBiquadFilter();s.buffer=nb;s.loop=true;q.type=type;q.frequency.value=f;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q);q.connect(a);a.connect(mg);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
const sfx={
 step(){noise(.07,.22,180)},toot(){tone(120,.42,.3,'sawtooth',62);tone(96,.36,.22,'square',70,.05);noise(.35,.12,260)},jump(){tone(170,.18,.18,'square',340)},land(){noise(.16,.45,150);tone(70,.15,.35,'sine',40)},
 bonk(){tone(190,.28,.5,'sine',60);tone(900,.05,.2,'square',300);noise(.08,.3,1500)},
 smash(){noise(.4,.6,1100);noise(.25,.4,3200,'highpass',.04);tone(90,.35,.5,'sine',35)},
 hit(){noise(.1,.5,700);tone(150,.12,.35,'sine',60)},whiff(){noise(.09,.12,1400,'bandpass')},
 stomp(){tone(80,.5,.7,'sine',28);noise(.4,.5,220)},charge(){tone(110,.35,.16,'sawtooth',260);noise(.3,.2,600,'bandpass')},
 slip(){tone(700,.45,.14,'sine',1600)},coin(){tone(990,.08,.14);tone(1320,.2,.14,'square',0,.08)},
 radio(){noise(.09,.16,2200,'bandpass');tone(1200,.04,.05,'square',0,.09)},bad(){tone(220,.2,.2,'square',150);tone(150,.35,.2,'square',90,.18)},
 win(){[523,659,784,1047].forEach((f,i)=>tone(f,.22,.16,'square',0,i*.1))},squawk(){for(let i=0;i<4;i++)tone(1700+i*140,.09,.14,'sawtooth',700,i*.1)},
 cash(){noise(.05,.2,5000,'highpass');tone(1560,.18,.12,'triangle',0,.04)},cluck(){tone(620,.07,.14,'sawtooth',380);tone(720,.09,.14,'sawtooth',340,.09)},quack(){tone(360,.12,.2,'sawtooth',240);tone(330,.12,.2,'sawtooth',220,.14)}};
const nf=n=>440*2**((n-69)/12);
function music(){ // 16-step patterns, midi notes, 0 = rest
 if(!ac||!song)return;const sp=60/song.bpm/4;if(nextT<ac.currentTime-.5)nextT=ac.currentTime+.05;
 while(nextT<ac.currentTime+.15){const at=nextT-ac.currentTime,bar=stepN/16|0,i=stepN%16,b=song.bass[bar%song.bass.length][i],l=song.lead[bar%song.lead.length][i];
  if(b)tone(nf(b),sp*1.7,.11,'triangle',0,at);if(l)tone(nf(l),sp*1.4,.035,'square',0,at);if(i%8===0)tone(110,.09,.2,'sine',42,at);if(i%8===4)noise(.08,.09,1800,'highpass',at);else if(i%2===0)noise(.025,.04,6000,'highpass',at);
  nextT+=sp;stepN++}
}
setInterval(()=>{if(!document.hidden)music()},50);
const snd=$('snd'),label=()=>{snd.textContent=on?'Sound on':'Sound off';snd.setAttribute('aria-pressed',on)};label();
snd.addEventListener('click',()=>{on=!on;store.set('kmcMusic',on);audio();if(mg)mg.gain.value=on?.7:0;label()});

/* ---------- particles, shake, pop-up words ---------- */
let bits=[],words=[],shakeV=0;
const fx={
 burst(x,y,n,cols,o={}){for(let i=0;i<n&&bits.length<260;i++){const a=rnd(TAU),v=rnd(.3,1)*(o.v||320);bits.push({x,y,vx:Math.cos(a)*v+(o.vx||0),vy:Math.sin(a)*v-(o.up||120),r:rnd(3,o.r||10),a:rnd(TAU),va:rnd(-9,9),c:pick(cols),t:0,life:rnd(.5,1.1),floor:o.floor||1e9,sq:o.sq!==false})}},
 ring(x,y,r,c='#e7b94a'){bits.push({x,y,ring:r,c,t:0,life:.4})},
 word(x,y,t,c='#fff',s=34){words.push({x,y,t,c,s,a:0});if(words.length>14)words.shift()},
 shake(v){if(!calm)shakeV=Math.max(shakeV,v)},clear(){bits=[];words=[];shakeV=0},
 update(dt){shakeV=Math.max(0,shakeV-dt*40);
  bits=bits.filter(b=>{b.t+=dt;if(!b.ring){b.vy+=1100*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.va*dt;if(b.y>b.floor){b.y=b.floor;b.vy*=-.35;b.vx*=.6}}return b.t<b.life});
  words=words.filter(w=>(w.a+=dt)<1.1)},
 draw(g){for(const b of bits){const k=1-b.t/b.life;g.globalAlpha=Math.min(1,k*2);
   if(b.ring){g.strokeStyle=b.c;g.lineWidth=12*k;g.beginPath();g.ellipse(b.x,b.y,b.ring*(1-k*k)+10,(b.ring*(1-k*k)+10)*.28,0,0,TAU);g.stroke();continue}
   g.save();g.translate(b.x,b.y);g.rotate(b.a);g.fillStyle=b.c;if(b.sq)g.fillRect(-b.r,-b.r*.6,b.r*2,b.r*1.2);else{g.beginPath();g.arc(0,0,b.r,0,TAU);g.fill()}g.restore()}
  g.globalAlpha=1;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  for(const w of words){const k=w.a<.12?w.a/.12:1;g.save();g.translate(w.x,w.y-w.a*52);g.scale(k,k);g.globalAlpha=clamp((1.1-w.a)*3,0,1);g.font=`${w.s}px "Archivo Black",Impact,sans-serif`;g.lineWidth=8;g.strokeStyle=OL;g.strokeText(w.t,0,0);g.fillStyle=w.c;g.fillText(w.t,0,0);g.restore()}g.globalAlpha=1}
};

/* ---------- drawing helpers ---------- */
function box(g,x,y,w,h,r,f,s,lw=3){g.beginPath();g.roundRect(x,y,w,h,r);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw;g.stroke()}}
function oval(g,x,y,rx,ry,f,s,lw=3,rot=0){g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw;g.stroke()}}
function poly(g,pts,f,s,lw=3){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw;g.lineJoin='round';g.stroke()}}
function tint(h,a){const n=parseInt(h.slice(1),16),t=a<0?0:255,p=Math.abs(a),m=v=>Math.round(v+(t-v)*p);return`rgb(${m(n>>16)},${m(n>>8&255)},${m(n&255)})`}
function limb(g,p,w,c,out=5){g.lineCap='round';g.lineJoin='round';for(const[lw,col]of[[w+out,OL],[w,c]]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}}
function knee(x0,y0,x2,y2,l){const dx=x2-x0,dy=y2-y0,d=clamp(Math.hypot(dx,dy),1,l*2-.5),a=Math.atan2(dy,dx),c=Math.acos(clamp(d/(2*l),-1,1));return[x0+Math.cos(a-c)*l,y0+Math.sin(a-c)*l]}

/* ---------- the cast ---------- */
const LOOK={
 rook:{h:1.27,w:1.42,skin:'#4a2c1d',hair:'cornrows',hc:'#120c0a',belly:.5,vest:1,badge:1},
 gurty:{h:1.16,w:1.3,skin:'#e1a882',hair:'short',hc:'#3a2416',beard:'square',badge:1,eyes:'wide',glove:'#26282c'},
 missile:{h:.94,w:.95,skin:'#6b4430',hair:'braids',hc:'#120c0a',badge:1,lash:1,mood:'happy'},
 roberts:{h:1.02,w:1.05,skin:'#efc8ab',hair:'balding',hc:'#a8553a',badge:1},
 crystal:{h:1.08,w:1.4,skin:'#7a4a2c',hair:'afro',hc:'#17100c',shirt:'#5b2d8e',pants:'#43206b',belly:.9,shades:1,chain:1,mood:'happy'},
 angeles:{h:1.02,w:1.2,skin:'#d6a682',hair:'cap',hc:'#5b4a3c',beard:'gray',shirt:'#1d1f25',belly:.5,specs:1,badge:1},
 nurse:{h:.95,w:.88,skin:'#b57a4c',hair:'bun',hc:'#2b1a12',shirt:'#2a9d9a',pants:'#1f7a74',lash:1},
 pct:{h:1,w:.95,skin:'#e8b48f',hair:'short',hc:'#3a2210',shirt:'#7a1f3a',pants:'#5c162b'},
 gown:{h:1,w:.95,skin:'#f1c9a5',hair:'bald',hc:'#6b4a2e',gown:'#b9dbe6',mood:'happy'},
 kim:{h:.84,w:.9,skin:'#e8c39a',hair:'bun',hc:'#cfcfcf',shirt:'#8aa86b',pants:'#6b5b7a',specs:1},
 skeeter:{h:1,w:1,skin:'#f1c9a5',hair:'mullet',hc:'#8a5a2b',shirt:'#f1c9a5',pants:'#49699a',belly:.7,mood:'happy'},
 dwayne:{h:1.05,w:1.25,skin:'#f1c9a5',hair:'cap',capc:'#c8581e',hc:'#6b4a2e',shirt:'#5d6b34',pants:'#3f4a24',belly:1,beard:'stache'},
 kevin:{h:1,w:.95,skin:'#e8c39a',hair:'short',hc:'#141012',shirt:'#22262d',pants:'#5a6168',mood:'happy'},
 sixteen:{h:1.42,w:1.75,skin:'#dcae8a',hair:'mess',hc:'#2b1d14',shirt:'#6a5a41',pants:'#4d422f',belly:1,beard:'big',num:'16'}
};
/* pose: phase+stride (legs), crouch 0..1, lean, arms [front,back] as [angle,bend] (0 = straight down, + = forward), mood, tilt, y lift */
function guy(g,x,y,s,L,P={},dir=1){
 const h=L.h,w=L.w,cr=P.crouch||0,st=P.stride||0,p=P.phase||0,leg=60*h,tor=66*h,mood=P.mood||L.mood||'calm';
 g.save();g.translate(x,y);if(!P.noShadow)oval(g,0,0,36*w*s,8*s,'rgba(0,0,0,.25)');
 g.translate(0,-(P.lift||0));if(P.roll){g.translate(0,-90*h*s);g.rotate(P.roll);g.translate(0,90*h*s)}
 g.scale(s*dir,s);
 const hipY=-leg*(1-.5*cr)-Math.abs(Math.sin(p))*5*st,hipX=-14*cr,lean=(P.lean||0)+cr*.95,lw=17*w;
 const feet=[0,Math.PI].map((o,i)=>P.air?[i?-20*w:24*w,-(i?6:26)]:[lerp(i?-13*w:13*w,Math.sin(p+o)*34*h,st),-Math.max(0,Math.cos(p+o))*24*st]);
 const pants=L.gown?L.skin:L.pants||'#1c1c22',shirt=L.gown||L.shirt||'#23232b',A=P.arms||[[.15,.35],[-.15,.35]];
 const drawLeg=i=>{const f=feet[i],hx=hipX+(i?-9:9)*w,k=knee(hx,hipY,f[0],f[1]-7,leg*.53),c=i?tint(pants[0]==='#'?pants:'#222222',-.28):pants;
  limb(g,[hx,hipY,k[0],k[1],f[0],f[1]-7],lw*(L.gown?.62:1),c);g.save();g.translate(f[0]+5,f[1]-5);g.rotate(st*Math.sin(p+(i?Math.PI:0))*-.3);box(g,-13,-6,27,12,6,L.gown?'#e3bf3f':'#0b0b0d',OL,2.5);g.restore()};
 const arm=(i)=>{const a=A[i][0],b=a+A[i][1],sx=(i?-21:19)*w,sy=-tor+14,u=30*h,f=27*h,ex=sx+Math.sin(a)*u,ey=sy+Math.cos(a)*u,hx=ex+Math.sin(b)*f,hy=ey+Math.cos(b)*f,sh=i?-.25:0;
  limb(g,[sx,sy,ex,ey,hx,hy],12.5*w,tint(L.skin,sh));limb(g,[sx,sy,lerp(sx,ex,.72),lerp(sy,ey,.72)],15*w,i?tint(shirt,-.25):shirt);if(!i&&P.hold)P.hold(g,hx,hy,b);oval(g,hx,hy,9*w,8.5*w,L.glove||tint(L.skin,sh),OL,2.5)};
 const T=f=>{g.save();g.translate(hipX,hipY);g.rotate(lean);f();g.restore()};
 T(()=>arm(1));drawLeg(1);drawLeg(0);
 T(()=>{
  // torso
  const sw=29*w,ww=23*w,by=(L.belly||0)*13*w;g.beginPath();g.moveTo(-sw,-tor+12);g.quadraticCurveTo(-sw,-tor,-sw+14,-tor);g.lineTo(sw-14,-tor);g.quadraticCurveTo(sw,-tor,sw,-tor+12);g.quadraticCurveTo(sw+by,-tor*.35,ww+by*.5,8);
  if(L.gown){g.lineTo(ww+13,34);g.lineTo(-ww-10,34)}g.quadraticCurveTo(0,14,-ww-by*.3,L.gown?30:8);g.quadraticCurveTo(-sw-by*.2,-tor*.4,-sw,-tor+12);g.closePath();g.fillStyle=shirt;g.fill();
  g.save();g.clip();g.fillStyle='rgba(0,0,0,.2)';g.fillRect(-60*w,-tor,38*w,tor+50);
  if(L.gown){g.fillStyle='#5f9db3';for(let i=0;i<18;i++)oval(g,-34+(i%5)*17,-tor+14+(i/5|0)*22,2.6,2.6,'#5f9db3')}
  if(L.vest){g.fillStyle='#3a4048';g.fillRect(-sw+5,-tor+7,sw*2-10,tor-4);g.fillStyle='#2b3037';g.fillRect(-sw+5,-tor+7,16*w,tor-4);g.strokeStyle='#23272d';g.lineWidth=2.5;for(const yy of[.3,.52,.74]){g.beginPath();g.moveTo(-sw,-tor*yy);g.lineTo(sw,-tor*yy);g.stroke()}
   g.fillStyle='#f3f1e8';g.font=`900 ${10.5*w}px Nunito,sans-serif`;g.textAlign='center';g.textBaseline='middle';if(dir<0){g.save();g.scale(-1,1);g.fillText('SECURITY',0,-tor*.41);g.restore()}else g.fillText('SECURITY',0,-tor*.41)}
  else if(!L.gown){g.fillStyle='rgba(255,255,255,.08)';g.fillRect(8*w,-tor,14*w,tor)}
  g.fillStyle='#0b0b0d';if(!L.gown)g.fillRect(-60*w,1,120*w,9);g.restore();
  g.strokeStyle=OL;g.lineWidth=3;g.stroke();
  if(L.badge){g.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-1.57,r=i%2?4:9;g.lineTo(13*w+Math.cos(a)*r,-tor*.76+Math.sin(a)*r)}g.closePath();g.fillStyle='#f2c230';g.fill();g.strokeStyle='#8a6414';g.lineWidth=1.5;g.stroke()}
  if(L.chain){g.strokeStyle='#f2b632';g.lineWidth=4;g.beginPath();g.arc(2,-tor+4,17,.3,2.84);g.stroke()}
  if(L.num){g.fillStyle='#e9dfc8';g.font='30px "Archivo Black",Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.save();if(dir<0)g.scale(-1,1);g.fillText(L.num,0,-tor*.5);g.restore()}
  // head
  limb(g,[1,-tor+4,3,-tor-10],13*Math.min(w,1.25),tint(L.skin,-.18),4);g.save();g.translate(4,-tor-21);g.rotate(-lean*.85+(P.tilt||0));head(g,L,mood);g.restore()});
 T(()=>arm(0));g.restore();
}
function head(g,L,mood='calm'){
 const sk=L.skin,hc=L.hc,H=L.hair;g.lineCap='round';
 if(H==='afro'){for(let i=0;i<12;i++)oval(g,Math.cos(i/12*TAU)*27,-12+Math.sin(i/12*TAU)*24,13,13,hc,OL,2);oval(g,0,-12,31,29,hc);box(g,15,-58,5,26,1,'#f2b632',OL,1.5);box(g,10,-63,15,8,2,'#f2b632',OL,1.5)}
 if(H==='bun')oval(g,-10,-27,11,10,hc,OL,2.5);
 if(H==='braids'){for(let i=0;i<5;i++)limb(g,[-20+i*3,-10,-23+i*4,30-i],5,i%2?tint(hc,.12):hc,3)}
 if(H==='pony'){limb(g,[-12,-20,-33,-14,-38,14],13,hc);oval(g,-20,-19,5,6,L.bow||'#f28bb4',OL,2)}
 if(H==='bob')box(g,-29,-26,50,48,[24,20,8,14],hc,OL,2.5);
 if(H==='puffs'){oval(g,-19,-24,13,13,hc,OL,2.5);oval(g,13,-28,12,12,hc,OL,2.5)}
 if(H==='mullet'){g.beginPath();g.moveTo(-6,-20);g.quadraticCurveTo(-34,0,-29,30);g.lineTo(-10,20);g.closePath();g.fillStyle=hc;g.fill();g.strokeStyle=OL;g.lineWidth=2.5;g.stroke()}
 oval(g,-20,1,5,6.5,tint(sk,-.15),OL,2.5);oval(g,0,0,21,23,sk,OL,3);
 g.save();g.beginPath();g.ellipse(0,0,20,22,0,0,TAU);g.clip();g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.ellipse(-16,3,13,26,0,0,TAU);g.fill();
 if(H==='short'||H==='bun'||H==='braids'||H==='mullet'||H==='pony'||H==='bob'||H==='puffs'||H==='curly'||H==='pomp'||H==='curtain'||H==='edgar'||H==='afro2'){g.fillStyle=hc;g.beginPath();g.moveTo(-24,4);g.quadraticCurveTo(-13,-6,-8,-9);g.quadraticCurveTo(8,-14,24,-9);g.lineTo(24,-30);g.lineTo(-24,-30);g.fill();
  }
 g.restore();
 if(H==='cornrows'){ // braided straight back, tight to the head, ending above the ear
  g.save();g.beginPath();g.moveTo(-22.5,-1);g.bezierCurveTo(-26,-18,-14,-27,1,-27);g.bezierCurveTo(14,-27,21,-20,21,-9);g.quadraticCurveTo(13,-17,3,-16.500);g.quadraticCurveTo(-8,-16,-11.500,-9);g.quadraticCurveTo(-13,-5,-15.500,-3);g.closePath();g.fillStyle=hc;g.fill();g.save();g.clip();g.lineCap='butt';
  const row=(a,b,c,d,x,y)=>{g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(c,d,x,y);g.stroke()};
  g.strokeStyle=tint(hc,.13);g.lineWidth=2.8;g.setLineDash([1.5,1.7]);row(20,-14,7,-28,-13,-22);row(15,-14.500,1,-25,-19,-15.500);row(7,-15,-6,-21,-22.500,-9.500);row(-2,-13.500,-11,-16,-23,-4);
  g.setLineDash([]);g.strokeStyle=tint(sk,.3);g.lineWidth=1.5;row(19,-12.500,6,-28,-15,-21);row(12,-15,-1,-25,-20,-14.500);row(4,-15.500,-8,-20.500,-23,-8.500);
  g.restore();g.strokeStyle=OL;g.lineWidth=2.5;g.stroke();g.restore()}
 if(H==='curly')for(let i=0;i<9;i++){const a=Math.PI*(1.02+i*.115);oval(g,Math.cos(a)*20,-4+Math.sin(a)*21,7,7,i%2?tint(hc,.1):hc,OL,1.5)}
 if(H==='pomp'){g.beginPath();g.moveTo(-21,-6);g.bezierCurveTo(-25,-34,6,-42,25,-30);g.bezierCurveTo(31,-20,20,-13,8,-13);g.quadraticCurveTo(-8,-14,-21,-6);g.closePath();g.fillStyle=hc;g.fill();g.strokeStyle=OL;g.lineWidth=2.5;g.stroke();g.strokeStyle=tint(hc,.35);g.lineWidth=2;g.beginPath();g.moveTo(-8,-26);g.quadraticCurveTo(6,-34,20,-27);g.stroke()}
 if(H==='curtain')for(const s of[-1,1]){g.beginPath();g.moveTo(5,-19);g.bezierCurveTo(5+s*7,-32,5+s*24,-26,5+s*(s<0?27:19),-2);g.quadraticCurveTo(5+s*14,-12,5,-19);g.closePath();g.fillStyle=hc;g.fill();g.strokeStyle=OL;g.lineWidth=2;g.stroke()}
 if(H==='edgar')box(g,-17,-21,38,12,[8,8,1,1],hc,OL,2);
 if(H==='afro2')for(let i=0;i<9;i++){const a=Math.PI*(.95+i*.138);oval(g,Math.cos(a)*22,-6+Math.sin(a)*21,11,11,hc)}
 if(L.curl)for(let i=0;i<4;i++)oval(g,-21+i*2,-6+i*6,6,6,hc,OL,1.5);
 if(H==='balding'){for(const[x,y]of[[-17,-6],[-19,2],[-15,-12],[17,-10]])oval(g,x,y,5,6,hc);oval(g,4,-17,6,3,'rgba(255,255,255,.35)')}
 if(H==='mess'){for(let i=0;i<9;i++)oval(g,-20+i*5,-16-((i*7)%4)*2,7,8,hc)}
 if(H==='cap'){const c=L.capc||'#1a1a1d';g.beginPath();g.moveTo(-22,-8);g.quadraticCurveTo(-22,-30,1,-30);g.quadraticCurveTo(22,-30,22,-8);g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=OL;g.lineWidth=3;g.stroke();box(g,2,-12,32,6,3,tint(c,-.2),OL,2.5)}
 if(H==='bald')oval(g,5,-14,6,3.5,'rgba(255,255,255,.4)');
 const B=L.beard;
 if(B==='square'||B==='big'||B==='gray'){const c=B==='gray'?'#7d6c5c':hc,d=B==='gray'?25:33;g.beginPath();g.moveTo(-19,2);g.lineTo(-17,d-9);g.lineTo(-6,d);g.lineTo(9,d);g.lineTo(19,d-10);g.lineTo(20,4);g.quadraticCurveTo(6,10,-19,2);g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=OL;g.lineWidth=2.5;g.stroke();if(B==='gray')oval(g,4,20,7,4,'#dcd6cc')}
 if(B==='stache')box(g,-3,6,20,6,3,hc);
 if(L.mask){box(g,-20,-9,41,12,4,L.mask,OL,2);oval(g,-2,-3,5,4,'#fff');oval(g,12,-3,5,4,'#fff')}
 if(L.ncap){box(g,-9,-35,24,13,3,'#fff',OL,2.5);g.fillStyle='#e0483c';g.fillRect(1.5,-33,3.500,9);g.fillRect(-1.300,-30.200,9,3.500)}
 if(L.cute){oval(g,-6,7,4.5,2.8,'rgba(240,90,110,.45)');oval(g,17,7,3.500,2.800,'rgba(240,90,110,.45)')}
 // eyes and brows
 const wide=L.eyes==='wide'||mood==='yell'&&!L.vest||mood==='ouch';
 if(mood==='ouch'){g.strokeStyle='#fff';g.lineWidth=3;for(const x of[-2,13]){g.beginPath();g.moveTo(x-4,-7);g.lineTo(x+4,1);g.moveTo(x+4,-7);g.lineTo(x-4,1);g.stroke()}}
 else if(L.cute)for(const x of[-2,12]){oval(g,x,-2,5.4,6.4,'#fff',OL,1.6);oval(g,x+1.2,-1.4,3.4,4.500,'#2a150d');oval(g,x+2.200,-3.400,1.400,1.600,'#fff')}
 else for(const x of[-1,13]){oval(g,x,-3,wide?5:4.2,wide?5.6:3.5,'#fff',OL,1.4);oval(g,x+1,-2.8,2.3,2.7,'#140d0a')}
 g.strokeStyle=H==='bald'?tint(sk,-.4):hc==='#cfcfcf'?hc:'#120c0a';g.lineWidth=3.2;const br=mood==='grit'||mood==='yell'&&L.vest?1.8:wide?-3:0;g.beginPath();g.moveTo(-7,-10-br+(wide?-3:0));g.lineTo(3,-10+br*.8+(wide?-3:0));g.moveTo(10,-10+br*.8+(wide?-3:0));g.lineTo(18,-10-br+(wide?-3:0));g.stroke();
 if(L.lash){g.lineWidth=1.8;g.strokeStyle='#120c0a';for(const x of[-1,13]){g.beginPath();g.moveTo(x+3,-6);g.lineTo(x+7,-9);g.stroke()}}
 if(L.shades){box(g,-9,-9,30,11,4,'#0a0a0c',OL,2);g.strokeStyle='#cfe3ff';g.lineWidth=1.5;g.beginPath();g.moveTo(-5,-6);g.lineTo(2,-6);g.moveTo(10,-6);g.lineTo(16,-6);g.stroke()}
 if(L.specs){g.strokeStyle='#0d0d0d';g.lineWidth=2.4;g.strokeRect(-7,-9,11,10);g.strokeRect(8,-9,11,10);g.fillStyle='#c0262b';g.fillRect(-12,-7,4,3)}
 g.beginPath();g.moveTo(6,0);g.quadraticCurveTo(13,6,5,6);g.strokeStyle=tint(sk,-.4);g.lineWidth=2.2;g.stroke();
 // mouth
 if(mood==='yell'&&L.vest){g.beginPath();g.moveTo(-1,9);g.quadraticCurveTo(8,12,16,8);g.quadraticCurveTo(13,21,5,20);g.quadraticCurveTo(0,17,-1,9);g.closePath();g.fillStyle='#3a0f0c';g.fill();g.strokeStyle=OL;g.lineWidth=2;g.stroke();g.beginPath();g.moveTo(1,10.5);g.quadraticCurveTo(8,12.5,15,9.5);g.lineTo(13,13);g.quadraticCurveTo(7,14.5,2,13.5);g.closePath();g.fillStyle='#fffdf6';g.fill()}
 else if(mood==='yell')oval(g,7,14,6,6.5,'#3a0f0c',OL,2);
 else if(mood==='grit'){g.strokeStyle='#1c0d08';g.lineWidth=2.8;g.beginPath();g.moveTo(0,12);g.quadraticCurveTo(8,16,16,9.5);g.stroke()}
 else if(mood==='happy'){g.beginPath();g.moveTo(-2,9);g.quadraticCurveTo(7,22,16,9);g.closePath();g.fillStyle='#fffdf6';g.fill();g.strokeStyle=OL;g.lineWidth=2;g.stroke()}
 else if(mood==='ouch'){g.strokeStyle='#3a0f0c';g.lineWidth=3;g.beginPath();g.moveTo(0,15);g.quadraticCurveTo(4,9,8,14);g.quadraticCurveTo(11,18,15,12);g.stroke()}
 else if(L.cute){g.strokeStyle='#8a2f2f';g.lineWidth=2.8;g.beginPath();g.arc(8,9,5,.3,2.8);g.stroke()}
 else{g.strokeStyle=L.eyes==='wide'?'#3a0f0c':'#2a120c';g.lineWidth=2.8;g.beginPath();if(L.eyes==='wide'){g.ellipse(7,14,3.5,4.5,0,0,TAU)}else{g.moveTo(1,13);g.quadraticCurveTo(7,15,14,12)}g.stroke()}
}

/* ---------- critters ---------- */
function raccoon(g,x,y,s,P={},dir=1){const p=P.phase||0;g.save();g.translate(x,y);oval(g,0,0,32*s,6*s,'rgba(0,0,0,.25)');g.translate(0,-(P.lift||0));if(P.roll)g.rotate(P.roll);g.scale(s*dir,s);
 limb(g,[-24,-26,-42,-40,-52,-58],13,'#6f7680');g.strokeStyle='#2b2f36';g.lineWidth=13;g.lineCap='butt';for(const[a,b,c,d]of[[-34,-34,-38,-37],[-45,-46,-48,-51]]){g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}
 for(const[lx,o]of[[-18,0],[-8,3],[12,2],[20,5]])limb(g,[lx,-18,lx+Math.sin(p+o)*9,-4],6,'#2b2f36',4);
 oval(g,0,-27,29,18,'#8a919b',OL,3);oval(g,-6,-32,18,8,'#a5acb5');
 g.save();g.translate(27,-42);poly(g,[[-13,-8],[-12,-23],[-2,-13]],'#6f7680',OL);poly(g,[[4,-14],[13,-22],[13,-7]],'#6f7680',OL);oval(g,0,0,18,15,'#a5acb5',OL,3);oval(g,3,-1,17,6,'#23262c');oval(g,-2,-1,3.4,3.4,'#fff');oval(g,10,-1,3.4,3.4,'#fff');oval(g,-1,-1,1.6,1.6,'#111');oval(g,11,-1,1.6,1.6,'#111');oval(g,11,8,9,6,'#e9ecef',OL,2);oval(g,18,6,3.4,2.8,'#111');g.restore();
 if(P.food){box(g,30,-36,24,8,3,'#d9a75a',OL,2);box(g,30,-30,24,4,1,'#7ab648');box(g,30,-27,24,7,3,'#d9a75a',OL,2)}g.restore()}
function rooster(g,x,y,s,P={},dir=1,c='#d98c2b',tl='#1d3b2a'){const p=P.phase||0,b=Math.sin(p*2)*3;g.save();g.translate(x,y);oval(g,0,0,28*s,6*s,'rgba(0,0,0,.25)');g.translate(0,-(P.lift||0));if(P.roll)g.rotate(P.roll);g.scale(s*dir,s);
 for(const o of[0,Math.PI]){const fx=Math.sin(p+o)*13*(P.stride??1);limb(g,[0,-26,fx-3,-14,fx+2,-3],4,'#e0952c',3);g.strokeStyle='#e0952c';g.lineWidth=4;g.beginPath();g.moveTo(fx-6,-2);g.lineTo(fx+11,-2);g.stroke()}
 for(let i=0;i<4;i++){g.beginPath();g.moveTo(-14,-40);g.quadraticCurveTo(-42-i*4,-92+i*15,-58+i*3,-58+i*13);g.quadraticCurveTo(-42,-58+i*8,-14,-32);g.closePath();g.fillStyle=i%2?tint(tl,.2):tl;g.fill();g.strokeStyle=OL;g.lineWidth=2.5;g.stroke()}
 g.beginPath();g.moveTo(-24,-42);g.quadraticCurveTo(-18,-16,6,-18);g.quadraticCurveTo(28,-22,24,-50);g.quadraticCurveTo(26,-66,22,-76+b);g.lineTo(6,-76+b);g.quadraticCurveTo(4,-54,-24,-42);g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=OL;g.lineWidth=3;g.stroke();
 g.save();g.translate(-4,-38);g.rotate(P.flap?Math.sin(p*4)*.9-.5:0);g.beginPath();g.ellipse(-4,3,17,10,.3,0,TAU);g.fillStyle=tint(c,-.22);g.fill();g.stroke();g.restore();
 g.translate(14,-80+b);for(const[a,q]of[[-8,-13],[0,-17],[8,-13]])oval(g,a,q,6,8,'#d8262b',OL,2.5);oval(g,0,0,13,12,c,OL,3);poly(g,[[10,-5],[27,1],[10,6]],'#f2b632',OL,2.5);oval(g,10,11,4.5,7,'#d8262b',OL,2);oval(g,4,-3,4,4,'#fff',OL,1.5);oval(g,5.2,-2.6,1.8,1.8,'#111');g.strokeStyle=OL;g.lineWidth=3;g.beginPath();g.moveTo(-2,-9);g.lineTo(9,-6);g.stroke();g.restore()}

/* ---------- hospital furniture ---------- */
const prop={
 gurney(g,x,y,sheet='#e9f2f2'){oval(g,x,y,66,7,'rgba(0,0,0,.25)');g.strokeStyle='#8b979b';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(x-46,y-36);g.lineTo(x+36,y-10);g.moveTo(x+46,y-36);g.lineTo(x-36,y-10);g.stroke();for(const o of[-40,40]){oval(g,x+o,y-8,8,8,'#22262d',OL,2);oval(g,x+o,y-8,3,3,'#9aa4a8')}box(g,x-62,y-44,124,9,4,'#aebbbf',OL,2.5);box(g,x-58,y-60,116,17,7,sheet,OL,2.5);box(g,x-56,y-72,32,15,7,'#fff',OL,2.5);g.fillStyle='#2a9d9a';g.fillRect(x-14,y-58,62,13);g.strokeStyle='#8b979b';g.lineWidth=5;g.beginPath();g.moveTo(x+62,y-42);g.lineTo(x+66,y-74);g.stroke()},
 wet(g,x,y,w=110){g.beginPath();g.ellipse(x,y+2,w/2,9,0,0,TAU);g.fillStyle='rgba(150,220,240,.75)';g.fill();oval(g,x-14,y,w/5,3,'rgba(255,255,255,.75)')},
 sign(g,x,y,rot=0){g.save();g.translate(x,y);g.rotate(rot);poly(g,[[-17,0],[-6,-52],[10,-52],[20,0],[10,0],[2,-12],[-8,0]],'#f2c230',OL,3);poly(g,[[2,-44],[-6,-22],[11,-22]],'#141414');g.fillStyle='#f2c230';g.fillRect(1,-37,3,8);g.fillRect(1,-27,3,3);g.restore()},
 coffee(g,x,y,t=0){const b=Math.sin(t*4)*4;poly(g,[[x-12,y-34+b],[x+12,y-34+b],[x+9,y+b],[x-9,y+b]],'#f4efe6',OL,3);g.fillStyle='#8a5a33';g.fillRect(x-10,y-24+b,20,11);box(g,x-14,y-41+b,28,8,3,'#2b2b2b',OL,2);},
 donut(g,x,y,t=0,c='#f28bb4'){const b=Math.sin(t*4)*4;oval(g,x,y+b,20,20,'#d9a75a',OL,3);oval(g,x,y-1+b,17,17,c);for(let i=0;i<7;i++){g.save();g.translate(x+Math.cos(i*.9)*11,y+b+Math.sin(i*.9)*11);g.rotate(i);g.fillStyle=['#fff','#5ad1ff','#ffd23f','#7cff6b'][i%4];g.fillRect(-3,-1.3,6,2.6);g.restore()}oval(g,x,y+b,6,6,'#33302b',OL,2.5)},
 vending(g,x,y,s=1,o={}){g.save();g.translate(x,y);g.scale(s,s);oval(g,0,0,56,8,'rgba(0,0,0,.28)');box(g,-48,-172,96,170,8,o.c||'#c8281e',OL,4);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(-46,-168,14,164);box(g,-38,-158,56,112,4,'#12302f',OL,3);const cs=['#5ad1ff','#f2c230','#7cc96b','#f28bb4'];for(let r=0;r<4;r++)for(let i=0;i<4;i++)box(g,-34+i*13,-152+r*27,9,17,2,cs[(r*3+i)%4]);g.fillStyle='rgba(255,255,255,.14)';poly(g,[[-38,-90],[4,-158],[18,-158],[-26,-46],[-38,-46]],'rgba(255,255,255,.12)');box(g,24,-150,17,26,2,'#0d1a19');box(g,24,-118,17,34,2,'#7d8f8b');box(g,-36,-36,54,20,3,'#0d1a19',OL,2);g.restore()},
 cart(g,x,y){oval(g,x,y,34,6,'rgba(0,0,0,.25)');box(g,x-30,y-64,60,54,5,'#c8281e',OL,3);for(let i=0;i<4;i++){box(g,x-25,y-59+i*12,50,9,2,'#e4574b');g.fillStyle='#f3f1e8';g.fillRect(x-7,y-56+i*12,14,3)}box(g,x-34,y-72,68,10,3,'#d9e4e2',OL,3);for(const o of[-22,22])oval(g,x+o,y-6,6,6,'#22262d',OL,2)}
};

/* ---------- a hospital corridor, scrolling ---------- */
const WING=[ // wall, lower tile, floor, trim
 {n:'ER',w:'#bfe0da',t:'#2f8d86',f:'#d8d2c0',x:'#17645f'},{n:'RADIOLOGY',w:'#c9d2ea',t:'#4f64a6',f:'#cfd2da',x:'#36477d'},{n:'CAFETERIA',w:'#f6dfab',t:'#d9743a',f:'#e2d2b8',x:'#a4501f'},{n:'ICU',w:'#cfe9ee',t:'#3b86a8',f:'#d2dadb',x:'#255f7a'},
 {n:'LAB',w:'#e6e2f2',t:'#7a5fa8',f:'#d8d3de',x:'#573f80'},{n:'MORGUE',w:'#7f949a',t:'#3f5359',f:'#8d999b',x:'#293a3f'},{n:'PHARMACY',w:'#dfeccb',t:'#5b9a4b',f:'#dcdcc8',x:'#3c6d31'},{n:'LABOR & DELIVERY',w:'#f9d9dc',t:'#cf6f86',f:'#e6d4d0',x:'#9c465c'}];
const NOTES=['WASH YOUR HANDS','NO RUNNING','VISITORS SIGN IN','QUIET PLEASE','MIND YOUR HEAD','PLEASE STOP FEEDING THE RACCOONS'];
function hall(g,cam,W,H,gy,th,o={}){ // gy = where wall meets floor
 const top=gy-330;
 g.fillStyle='#0a1a19';g.fillRect(0,0,W,H);
 g.fillStyle=th.w;g.fillRect(0,top,W,gy-top);g.fillStyle='rgba(255,255,255,.22)';g.fillRect(0,top,W,70);
 g.fillStyle=th.t;g.fillRect(0,gy-112,W,112);g.fillStyle='rgba(0,0,0,.09)';const tx=-((cam%44)+44)%44;for(let x=tx;x<W;x+=44)g.fillRect(x,gy-112,2,112);g.fillRect(0,gy-60,W,2);
 // things on the wall, one slot every 330px
 const a=Math.floor(cam/330)-1,b=Math.ceil((cam+W)/330)+1;
 for(let i=a;i<=b;i++){const x=i*330-cam+60,k=hash(i+(o.seed||0));
  if(k<.24){box(g,x,gy-262,150,118,4,'#152a4a',th.x,8);g.save();g.beginPath();g.rect(x+4,gy-258,142,110);g.clip();oval(g,x+112,gy-232,13,13,'#f6e9b8');poly(g,[[x,gy-172],[x+40,gy-200],[x+80,gy-178],[x+120,gy-206],[x+160,gy-176],[x+160,gy-140],[x,gy-140]],'#223d5f');for(let j=0;j<9;j++){g.fillStyle=j%3?'#f2c56a':'#ffe9b0';g.fillRect(x+8+j*15,gy-164+hash(i*9+j)*10,4,4)}
   g.strokeStyle='#0c1a2e';g.lineWidth=4;g.beginPath();g.moveTo(x+34,gy-148);g.lineTo(x+46,gy-184);g.lineTo(x+58,gy-148);g.moveTo(x+26,gy-176);g.lineTo(x+70,gy-192);g.lineTo(x+74,gy-180);g.stroke();g.restore();g.fillStyle=th.x;g.fillRect(x+72,gy-262,5,118)}
  else if(k<.46){box(g,x+10,gy-236,120,214,4,tint(th.t,-.3),th.x,7);box(g,x+20,gy-226,100,204,2,tint(th.w,-.12));box(g,x+44,gy-204,50,56,4,'#20484a',th.x,4);poly(g,[[x+48,gy-160],[x+76,gy-200],[x+90,gy-200],[x+56,gy-152],[x+48,gy-152]],'rgba(255,255,255,.25)');box(g,x+98,gy-124,12,20,3,'#d8dedd',OL,2);g.fillStyle='#fff';box(g,x+138,gy-196,34,26,3,'#f3f1e8',th.x,2);g.fillStyle='#141414';g.font='15px "Archivo Black",Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(100+((i%40)+40)%40,x+155,gy-182)}
  else if(k<.66){const t=NOTES[Math.floor(hash(i*3.3)*NOTES.length)];box(g,x+20,gy-240,112,86,3,'#fffdf2','rgba(0,0,0,.35)',2);g.fillStyle=th.x;g.fillRect(x+20,gy-240,112,14);g.fillStyle='#141414';g.font='900 15px Nunito,sans-serif';g.textAlign='center';g.textBaseline='middle';const ws=t.split(' ');let ln='',ls=[];for(const q of ws){if((ln+q).length>11){ls.push(ln);ln=''}ln+=q+' '}ls.push(ln);ls.forEach((q,j)=>g.fillText(q.trim(),x+76,gy-190+(j-(ls.length-1)/2)*17))}
  else if(k<.82){box(g,x+30,gy-216,74,92,5,'#e9eeec',th.x,3);oval(g,x+67,gy-184,18,18,'#c8281e');g.fillStyle='#fff';g.fillRect(x+63,gy-196,8,24);g.fillRect(x+55,gy-188,24,8);g.fillStyle='#141414';g.font='900 14px Nunito,sans-serif';g.textAlign='center';g.fillText('AED',x+67,gy-142);box(g,x+150,gy-150,26,40,4,'#f3f1e8',th.x,2)}
  else{oval(g,x+76,gy-216,28,28,'#fffdf2',OL,4);g.strokeStyle=OL;g.lineWidth=4;g.beginPath();g.moveTo(x+76,gy-216);g.lineTo(x+76,gy-234);g.moveTo(x+76,gy-216);g.lineTo(x+90,gy-210);g.stroke();box(g,x+40,gy-44,46,44,5,'#b9643a',OL,3);for(let j=0;j<6;j++){g.save();g.translate(x+63,gy-42);g.rotate(-1.1+j*.44);oval(g,0,-34,9,34,j%2?'#3d8a4e':'#2f6e40',OL,2);g.restore()}}
 }
 box(g,-20,gy-124,W+40,13,6,'#e9dcc0','rgba(0,0,0,.35)',2);g.fillStyle=th.x;g.fillRect(0,gy-9,W,9);
 // ceiling
 g.fillStyle='#24403d';g.fillRect(0,top-26,W,26);g.fillStyle='#0a1a19';g.fillRect(0,0,W,Math.max(0,top-26));
 const lx=-((cam%420)+420)%420;for(let x=lx;x<W+200;x+=420){box(g,x+60,top-12,170,14,4,'#fffdf0',th.x,2);g.beginPath();g.moveTo(x+60,top+2);g.lineTo(x+230,top+2);g.lineTo(x+300,gy);g.lineTo(x-10,gy);g.closePath();g.fillStyle='rgba(255,253,230,.13)';g.fill()}
 // floor
 g.fillStyle=th.f;g.fillRect(0,gy,W,H-gy);const vx=W/2;g.strokeStyle='rgba(0,0,0,.1)';g.lineWidth=2;const fx=-((cam%96)+96)%96;g.beginPath();for(let x=fx-W;x<W*2;x+=96){g.moveTo(x,gy);g.lineTo(vx+(x-vx)*1.7,gy+(H-gy))}let yy=gy;for(let q=14;yy<H;q*=1.35){yy+=q;g.moveTo(0,yy);g.lineTo(W,yy)}g.stroke();g.fillStyle='rgba(0,0,0,.16)';g.fillRect(0,gy,W,8);
}
function hang(g,x,y,t,c='#17645f'){g.font='22px "Archivo Black",Impact,sans-serif';const w=g.measureText(t).width+36;g.strokeStyle='#22302e';g.lineWidth=4;g.beginPath();g.moveTo(x-w/3,y-30);g.lineTo(x-w/3,y);g.moveTo(x+w/3,y-30);g.lineTo(x+w/3,y);g.stroke();box(g,x-w/2,y,w,40,6,c,'#fffdf2',3);g.fillStyle='#fffdf2';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y+21)}

/* ---------- speech toast ---------- */
let sayT=0;const sayQ=[];
const FACE={};
const WHO={rook:'Bish-up',gurty:'Gurty',missile:'Missile',roberts:'Roberts',crystal:'Crystal Balls',angeles:'Angeles'};
function say(who,text,secs=3){if(sayT>0&&sayQ.length<1){sayQ.push([who,text,secs]);sayT=Math.min(sayT,1.2);return}if(sayT>0)return;show(who,text,secs)}
function show(who,text,secs){const el=$('say'),c=el.querySelector('canvas');c.width=c.height=104;const q=c.getContext('2d');if(FACE[who])FACE[who](q);else{q.translate(50,who==='crystal'?70:58);q.scale(who==='crystal'?1.35:1.8,who==='crystal'?1.35:1.8);head(q,LOOK[who],LOOK[who].mood)}el.querySelector('b').textContent=WHO[who]||who;el.querySelector('span').textContent=text;el.classList.add('on');sayT=secs;sfx.radio()}
function hush(){sayT=0;sayQ.length=0;$('say').classList.remove('on')}

/* ---------- loop ---------- */
let game=null,last=0,acc=0,time=0,paused=false;
function step(){const dt=1/60;time+=dt;if(sayT>0&&(sayT-=dt)<=0){if(sayQ.length)show(...sayQ.shift());else $('say').classList.remove('on')}game.update(dt);fx.update(dt);for(const k in edge)delete edge[k]}
function render(){g.setTransform(view.s,0,0,view.s,0,0);const s=shakeV;if(s>.1)g.translate(rnd(-s,s),rnd(-s,s));game.draw(g,view.W,view.H)}
function frame(t){requestAnimationFrame(frame);const d=Math.min(.1,(t-last)/1000||0);last=t;if(!paused){acc+=d;while(acc>=1/60){step();acc-=1/60}}render()}
function start(o){game=o;keymap=o.keys;requestAnimationFrame(frame)}
function pause(v){paused=v;if(v)for(const k in held)held[k]=false}
/* Pause button, Esc or P, and switching tabs. playing() says whether there is a run to pause. */
function pausable(playing){
 const b=$('pz'),o=$('pv'),set=v=>{if(v&&!playing())return;pause(v);o.hidden=!v;b.textContent=v?'Resume':'Pause';if(v)$('resume').focus();else if(document.activeElement)document.activeElement.blur()};
 b.addEventListener('click',()=>set(!paused));$('resume').addEventListener('click',()=>set(false));
 addEventListener('keydown',e=>{if((e.code==='Escape'||e.code==='KeyP')&&!e.repeat)set(!paused)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)set(true)})
}
return{TAU,OL,$,clamp,lerp,rnd,pick,hash,calm,store,view,held,edge,pad,press,release,audio,sfx,fx,box,oval,poly,tint,limb,guy,head,raccoon,rooster,prop,hall,hang,WING,LOOK,WHO,FACE,say,hush,start,pause,pausable,step,render,
 get time(){return time},get paused(){return paused},play(s){song=s;stepN=0}};
})();
