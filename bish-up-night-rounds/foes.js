/* Enemies and bosses. Everything winds up with a "!" before it can hurt anybody.
   W is the live world from night.js: {R, foes, shots, pools, RW, RH, f (floor), ouch, add, shot}. */
const FOES=(()=>{
const{clamp,lerp,rnd,pick,fx,sfx,box,oval,poly,limb,OL}=K;
const D={ // r = body size, c = cost when filling a room
 r:{n:'a raccoon',hp:30,v:135,dmg:10,r:20,c:1},p:{n:'a pill bottle',hp:28,v:80,dmg:9,r:20,c:1.6},j:{n:'expired jello',hp:42,v:90,dmg:9,r:24,c:1.6},jj:{n:'a smaller jello',hp:14,v:120,dmg:6,r:15,c:1},g:{n:'a runaway gurney',hp:52,v:70,dmg:15,r:30,c:2.2},m:{n:'a mop-bot',hp:80,v:58,dmg:15,r:26,c:2.6},
 d:{n:'a pharmacy drone',hp:32,v:105,dmg:13,r:20,c:1.8},s:{n:'an angry flu shot',hp:26,v:105,dmg:12,r:18,c:1.5},
 /* people: p=1. They never get knocked out, they get tired, sit down and ask for pudding. */
 b:{n:'a man with a shopping cart',p:1,hp:56,v:74,dmg:15,r:28,c:2.2,say:['BEEP BEEP! WIDE LOAD!','This cart has the RIGHT OF WAY!','You’ll never take my recycling!','I have a PERMIT for this cart!']},
 w:{n:'a man who has not slept since Tuesday',p:1,hp:34,v:150,dmg:9,r:18,c:1.6,say:['I’VE BEEN AWAKE SINCE TUESDAY!','I took your elevator apart! You’re WELCOME!','Do you hear that? It’s PURPLE!','I can see your SKELETON, bro!','I alphabetized the parking lot!']},
 o:{n:'an extremely relaxed man',p:1,hp:62,v:58,dmg:11,r:22,c:1.8,say:['Bring it in, big guy…','Is this the DMV?','Dude. Your vest is breathing.','I love you, man. Hold still.','Are you the big spoon?']},
 t:{n:'a man in a foil hat',p:1,hp:36,v:78,dmg:9,r:20,c:1.8,say:['The pudding is LISTENING!','That’s not a mop. That’s a CAMERA!','Get out of my brain! There’s no parking!','You work for Big Jello!']},
 u:{n:'a lady with an umbrella',p:1,hp:60,v:88,dmg:13,r:22,c:2,say:['I was in LINE!','That’s MY chair!','Respect the umbrella!','I’ve been here longer than the BUILDING!']},
 vend:{n:'VEND-O 5000',hp:430,v:60,dmg:16,r:42,boss:1,mv:['spray','slam','ring','slam'],t:{spray:1,slam:.8,ring:.5}},
 mop:{n:'MOPZILLA',hp:470,v:64,dmg:13,r:44,boss:1,mv:['spin','soap','spill','spin'],t:{spin:2.2,soap:1.8,spill:.6}},
 king:{n:'THE KING OF THE CAFETERIA',p:1,hp:720,v:88,dmg:16,r:44,boss:1,mv:['rush','spray','rush','ring','call'],t:{rush:1,spray:1,ring:.5,call:.6},say:['KNEEL BEFORE THE CART!','I DECLARE THIS TABLE MINE!','GUARDS! Not you. The OTHER guards!','WHO TOUCHED THE ROYAL PUDDING?']},
 sixteen:{n:'ROOM 16',hp:820,v:80,dmg:17,r:44,boss:1,mv:['slam','rush','spray','slam','ring'],t:{slam:.85,rush:1,spray:1,ring:.5}},
 duck:{n:'DR. QUACK',hp:900,v:100,dmg:17,r:34,boss:1,mv:['fan','swoop','vanish','spiral','swoop'],t:{fan:.9,swoop:.75,vanish:.8,spiral:2}}};
const ring=(W,e,n,v,k,off=0)=>{for(let i=0;i<n;i++){const a=off+i/n*K.TAU;W.shot(e,a,v,k)}};
const TIRED=['Okay. Is there pudding?','Fine. I want the good blanket.','Can I get a sandwich?','That was fun. Same time tomorrow?','You hug too hard, man.','I’m gonna sit for a sec.'];
const speak=(e,W,t,n=1.700)=>{if(!W.foes.some(o=>o.sayT>.4&&o!==e)){e.say=t;e.sayT=n}};
function ai(e,dt,W){
 const R=W.R,d=e.d,dx=R.x-e.x,dy=R.y-e.y,dist=Math.hypot(dx,dy)||1,ux=dx/dist,uy=dy/dist,slow=(e.calm>0?.4:1)*(e.fast||1)*(e.slow||1);
 e.t-=dt;e.fl-=dt;e.calm-=dt;e.ph+=dt*slow*(d.p&&!d.boss?(e.st==='act'?(e.k==='w'?420:e.k==='b'?430:200):d.v)*.082:8);
 if(e.st==='stun'){if(e.t<=0){e.st='walk';e.t=rnd(.2,.6)}return}
 if(d.boss)return boss(e,dt,W,dx,dy,dist,ux,uy,slow);
 if(e.st==='walk'){e.dir=Math.sign(dx)||1;let mx=ux,my=uy;
  if(e.k==='p'){const w=dist<200?-1:dist>300?1:0;mx=ux*w-uy*.7*e.side;my=uy*w+ux*.7*e.side;if(Math.random()<dt*.4)e.side*=-1}
  if(e.k==='d'){const w=dist<150?-1:dist>240?1:0;mx=ux*w-uy*e.side*.8;my=uy*w+ux*e.side*.8;e.lift=46+Math.sin(e.ph*.5)*6;if(Math.random()<dt*.5)e.side*=-1}
  if(e.k==='s'){const w=dist<210?-.9:dist>300?1:0;mx=ux*w-uy*e.side*.5;my=uy*w+ux*e.side*.5;e.lift=8+Math.sin(e.ph)*4}
  if(e.k==='w'){const q=Math.sin(K.time*5+e.side*2+e.x*.01);mx=ux-uy*q*1.300;my=uy+ux*q*1.300}
  if(e.k==='o'){const q=Math.sin(K.time*1.300+e.side);mx=ux*.8-uy*q*.9;my=uy*.8+ux*q*.9}
  if(e.k==='t'){const w=dist<190?-1:dist>300?1:0;mx=ux*w-uy*.6*e.side;my=uy*w+ux*.6*e.side;if(Math.random()<dt*.5)e.side*=-1}
  if(e.k==='g'||e.k==='b'){mx=Math.abs(dy)>14?ux*.2:0;my=Math.sign(dy)}
  if(e.k==='r'&&dist<150&&e.t>.3){mx=-uy*e.side;my=ux*e.side}
  const hop=e.k==='j'||e.k==='jj'?Math.max(0,Math.sin(e.ph*.9))*1.7:1;if(hop!==1)e.lift=Math.max(0,Math.sin(e.ph*.9))*22;
  e.x+=mx*d.v*slow*hop*dt;e.y+=my*d.v*slow*hop*dt;
  if((e.k==='j'||e.k==='jj')&&dist<d.r+22&&e.t<=0){e.t=.9;W.ouch(d.dmg,e)}
  const rng={r:105,c:230,p:420,g:900,m:92,d:360,s:380,b:900,w:230,o:165,t:430,u:98}[e.k];
  if(rng&&e.calm<=0&&e.t<=0&&dist<rng&&(e.k!=='g'&&e.k!=='b'||Math.abs(dy)<26)&&W.foes.filter(o=>o.st==='wind'&&!o.d.boss).length<3){e.st='wind';e.t={r:.42,c:.5,p:.5,g:.65,m:.6,d:.8,s:.62,b:.7,w:.4,o:.7,t:.62,u:.52}[e.k]/(e.fast||1);if(d.say&&Math.random()<.34)speak(e,W,pick(d.say));e.tx=R.x;e.ty=R.y;e.dir=Math.sign(dx)||1}}
 else if(e.st==='wind'){if(e.t<=0){e.st='act';e.hit=0;const lock='dswo'.includes(e.k);e.a=lock?Math.atan2(e.ty-e.y,e.tx-e.x):Math.atan2(dy,dx);e.x0=e.x;e.y0=e.y;if(!lock){e.tx=R.x;e.ty=R.y}e.T=e.t={r:.32,c:.55,p:.2,g:1.6,m:.55,d:.4,s:.46,b:1.700,w:.32,o:.6,t:.3,u:.5}[e.k];
   if(e.k==='g'||e.k==='b')sfx.charge();else sfx.whiff();
   if(e.k==='t')for(let i=-2;i<=2;i++)if(W.f>1||i%2===0)W.shot(e,e.a+i*.24,205,'zap');
   if(e.k==='p')for(let i=-1;i<=1;i++)if(W.f>0||!i)W.shot(e,e.a+i*.28,250,'pill')}}
 else if(e.st==='act'){const p=1-e.t/e.T;
  if(e.k==='r'){e.x+=Math.cos(e.a)*430*dt;e.y+=Math.sin(e.a)*430*dt;e.lift=Math.sin(p*Math.PI)*18;if(!e.hit&&dist<44){e.hit=1;W.ouch(d.dmg,e)}}
  if(e.k==='w'){e.x+=Math.cos(e.a)*620*dt;e.y+=Math.sin(e.a)*620*dt;if(!e.hit&&dist<38){e.hit=1;W.ouch(d.dmg,e)}if(e.t<=0&&(e.n=(e.n||0)+1)%3){e.st='wind';e.t=.3;e.tx=R.x;e.ty=R.y;e.dir=Math.sign(dx)||1;return}}
  if(e.k==='o'){e.x+=Math.cos(e.a)*300*dt;e.y+=Math.sin(e.a)*300*dt;if(!e.hit&&dist<46){e.hit=1;if(R.inv<=0){R.slowT=1.400;fx.word(...W.at(R.x,R.y-165),'HUGGED','#f28bb4',26)}W.ouch(d.dmg,e)}}
  if(e.k==='u'&&!e.hit&&p>.2&&dist<98){e.hit=1;W.ouch(d.dmg,e)}
  if(e.k==='g'||e.k==='b'){e.x+=e.dir*(e.k==='b'?500:560)*dt;if(!e.hit&&Math.abs(dx)<58&&Math.abs(dy)<32){e.hit=1;W.ouch(d.dmg,e)}if(e.x<40||e.x>W.RW-40||e.bump){e.bump=0;e.st='stun';e.t=1.1;sfx.bonk();fx.shake(5);return}}
  if(e.k==='d'&&e.t<=0){fx.ring(...W.at(e.tx,e.ty),78,'#ff9a8d');fx.burst(...W.at(e.tx,e.ty-10),10,['#fff','#e8862e'],{v:260});sfx.stomp();if(Math.hypot(R.x-e.tx,(R.y-e.ty)*1.3)<66)W.ouch(d.dmg,e)}
  if(e.k==='s'){e.x+=Math.cos(e.a)*860*dt;e.y+=Math.sin(e.a)*860*dt;if(!e.hit&&dist<36){e.hit=1;W.ouch(d.dmg,e)}}
  if(e.k==='m'&&!e.hit&&p>.25&&dist<96){e.hit=1;W.ouch(d.dmg,e)}
  if(e.t<=0){if(e.k==='m')W.pools.push({x:e.x,y:e.y,r:52,t:6});e.lift=0;e.st='walk';e.t=rnd(.9,1.8)/(1+W.f*.1)}}
}
function boss(e,dt,W,dx,dy,dist,ux,uy,slow){
 const R=W.R,d=e.d,mad=e.hp<e.max*.5;if(mad&&!e.mad){e.mad=1;fx.shake(14);sfx.squawk();fx.word(...W.at(e.x,e.y-190),d.p?'NOW HE’S MAD':'NOW IT’S MAD','#ff9a8d',30)}
 if(e.st==='walk'){e.dir=Math.sign(dx)||1;if(dist>110){e.x+=ux*d.v*slow*(mad?1.3:1)*dt;e.y+=uy*d.v*slow*(mad?1.3:1)*dt}
  if(e.t<=0&&e.calm<=0){e.n=(e.n||0)+1;e.mv=d.mv[e.n%d.mv.length];e.st='wind';e.t=mad?.5:.72;e.tx=R.x;e.ty=R.y;if(d.say&&Math.random()<.5)speak(e,W,pick(d.say),2);if(e.k==='duck'&&Math.random()<.4)fx.word(...W.at(e.x,e.y-150),pick(['“Next patient!”','“This won’t hurt a bill!”','“I went to medical pond!”']),'#fff',20)}}
 else if(e.st==='wind'){e.dir=Math.sign(dx)||e.dir;if(e.mv==='slam'||e.mv==='swoop'){e.tx=lerp(e.tx,R.x,.06);e.ty=lerp(e.ty,R.y,.06)}else{e.tx=R.x;e.ty=R.y}
  if(e.t<=0){e.st='act';e.hit=0;e.k2=0;e.x0=e.x;e.y0=e.y;e.a=Math.atan2(e.ty-e.y,e.tx-e.x);e.T=e.t=d.t[e.mv];e.k==='duck'?sfx.quack():sfx.charge()}}
 else if(e.st==='act'){const p=1-e.t/e.T,every=(n,fn)=>{while(e.k2<n&&p*n>=e.k2){fn(e.k2);e.k2++}};
  const kind={vend:'can',sixteen:'can',mop:'soap',king:'pud',duck:'pill'}[e.k];
  if(e.mv==='spray')every(mad?9:6,i=>{W.shot(e,Math.atan2(dy,dx)+rnd(-.22,.22),310,kind);sfx.whiff()});
  if(e.mv==='ring')every(mad?2:1,i=>{ring(W,e,mad?14:11,220,kind,i*.22+rnd(.3));sfx.stomp()});
  if(e.mv==='fan')every(mad?3:2,i=>{for(let j=-2;j<=2;j++)W.shot(e,Math.atan2(dy,dx)+j*.24,290,kind);sfx.quack()});
  if(e.mv==='soap'||e.mv==='spiral')every(mad?26:18,i=>{const a=i*.62+e.a;W.shot(e,a,215,kind);if(mad)W.shot(e,a+Math.PI,215,kind)});
  if(e.mv==='slam'||e.mv==='swoop'){const q=Math.min(1,p*1.15);e.x=lerp(e.x0,e.tx,q);e.y=lerp(e.y0,e.ty,q);e.lift=Math.sin(q*Math.PI)*(e.mv==='slam'?170:80);if(q>=1&&!e.hit){e.hit=1;e.lift=0;sfx.stomp();fx.shake(14);fx.ring(...W.at(e.x,e.y),125,'#ff9a8d');if(Math.hypot(R.x-e.x,(R.y-e.y)*1.3)<100)W.ouch(d.dmg,e);if(mad&&e.k==='vend')ring(W,e,8,200,kind)}}
  if(e.mv==='spin'){e.x+=ux*(mad?205:170)*slow*dt;e.y+=uy*(mad?205:170)*slow*dt;if((e.ht=(e.ht||0)-dt)<0&&dist<104){e.ht=.7;W.ouch(d.dmg,e)}}
  if(e.mv==='spill')every(mad?7:5,()=>W.pools.push({x:clamp(R.x+rnd(-190,190),40,W.RW-40),y:clamp(R.y+rnd(-130,130),20,W.RH-20),r:58,t:7}));
  if(e.mv==='rush'){e.x+=Math.cos(e.a)*(mad?820:690)*dt;e.y+=Math.sin(e.a)*(mad?820:690)*dt;e.dir=Math.sign(Math.cos(e.a))||1;if(!e.hit&&dist<72){e.hit=1;W.ouch(d.dmg,e)}if(e.x<50||e.x>W.RW-50||e.y<24||e.y>W.RH-14){e.t=0;fx.shake(8);sfx.bonk()}}
  if(e.mv==='call')every(1,()=>{for(let i=0;i<(mad?3:2)&&W.foes.length<6;i++)W.add(pick(['w','u','t']),e.x+rnd(-70,70),e.y+rnd(-50,50),{t:.8})});
  if(e.mv==='vanish')every(2,i=>{if(i){e.x=clamp(R.x-(R.dir||1)*150,60,W.RW-60);e.y=R.y;fx.burst(...W.at(e.x,e.y-50),16,['#fff','#d9e4e2'],{sq:false,r:14,v:180});ring(W,e,mad?12:9,210,kind)}});
  if(e.t<=0){e.lift=0;e.st='walk';e.t=(mad?.55:1)+(e.mv==='rush'&&mad&&Math.random()<.5?-.4:0)}}
}
function bang(g,x,y){g.font='28px "Archivo Black",Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=7;g.strokeStyle=OL;g.strokeText('!',x,y);g.fillStyle='#ffd86b';g.fillText('!',x,y)}
function warn(g,e,W){ // floor markings under a wind-up
 const c=`rgba(224,72,60,${.3+.22*Math.sin(K.time*22)})`,[x,y]=W.at(e.x,e.y);
 if(e.k==='d'&&(e.st==='wind'||e.st==='act')){const[a,b]=W.at(e.tx,e.ty);oval(g,a,b,66,40,c)}
 if(e.st!=='wind')return;
 if(e.k==='s'){const a=Math.atan2(e.ty-e.y,e.tx-e.x);g.save();g.translate(x,y-8);g.rotate(a);g.fillStyle=c;g.fillRect(0,-9,395,18);g.restore()}
 if(e.k==='w'||e.k==='o'){const a=Math.atan2(e.ty-e.y,e.tx-e.x);g.save();g.translate(x,y-8);g.rotate(a);g.fillStyle=c;g.fillRect(0,-11,e.k==='w'?200:180,22);g.restore()}
 if(e.k==='u')oval(g,x,y,96,48,c);
 if(e.k==='g'||e.k==='b')g.fillStyle=c,g.fillRect(e.dir>0?x:W.at(0,0)[0],y-20,e.dir>0?W.at(W.RW,0)[0]-x:x-W.at(0,0)[0],30);
 if(e.k==='m')oval(g,x,y,92,46,c);if(e.mv==='spin')oval(g,x,y,104,58,c);
 if(e.mv==='slam'||e.mv==='swoop'){const[a,b]=W.at(e.tx,e.ty);oval(g,a,b,96,60,c)}
 if(e.mv==='rush'){const a=Math.atan2(e.ty-e.y,e.tx-e.x);g.save();g.beginPath();g.rect(...W.at(0,0),W.RW,W.RH);g.clip();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.fillRect(0,-36,1100,72);g.restore()}}
/* who they are: several looks each, so no two waiting rooms match */
const LK=K.LOOK,V={
 b:[{h:1.03,w:1.15,skin:'#e1b08a',hair:'mess',hc:'#8d8578',beard:'big',coat:1,shirt:'#5b6b46',inner:'#a8542f',pants:'#4b4a52',beanie:'#a33b2c'},{h:1,w:1.05,skin:'#8a5636',hair:'mess',hc:'#4a4644',beard:'big',coat:1,shirt:'#6a4f3a',inner:'#8f9aa3',pants:'#39424f',beanie:'#3f6f8f',pom:'#e7b94a'}],
 w:[{h:1.06,w:.8,skin:'#f0cdb0',hair:'mess',hc:'#b58a4a',bareArms:1,shirt:'#f0cdb0',pants:'#4c6a94',wired:1,stub:1,bare:1},{h:1,w:.78,skin:'#c08a5e',hair:'mess',hc:'#241a14',bareArms:1,shirt:'#e9e4d6',pants:'#7a4a5c',wired:1,stub:1},{h:.98,w:.82,skin:'#e8b48f',hair:'mullet',hc:'#6b3f22',bareArms:1,shirt:'#d8dd4a',pants:'#4a4a52',wired:1,stub:1}],
 o:[{h:1.05,w:1.1,skin:'#d6a682',hair:'mess',hc:'#7a5a34',long:1,shirt:'#7a5fa8',pants:'#8f7a55',sleepy:1,belly:.6,beard:'stache',mood:'happy'},{h:1.08,w:1,skin:'#f1c9a5',hair:'mullet',hc:'#c9a25a',long:1,shirt:'#3f8f7c',pants:'#6b5b7a',sleepy:1,belly:.3,mood:'happy',beanie:'#d9743a'}],
 t:[{h:.98,w:.95,skin:'#f1c9a5',hair:'mess',hc:'#6b6b6b',coat:1,shirt:'#8b7a55',inner:'#d9d2bd',pants:'#4a4f5c',foil:1,eyes:'wide',stub:1},{h:1.04,w:1,skin:'#b57a4c',hair:'mess',hc:'#241a14',coat:1,shirt:'#4f5f78',inner:'#c9a25a',pants:'#3a352e',foil:1,eyes:'wide',beard:'square'}],
 u:[{h:.92,w:1.02,skin:'#e8c39a',hair:'mess',hc:'#cfcfcf',lash:1,coat:1,shirt:'#7a3f5c',inner:'#d9b45a',pants:'#5a5668',beanie:'#5b8a6b',pom:'#f3e3c0'},{h:.95,w:1,skin:'#6b4430',hair:'mess',hc:'#8d8d8d',lash:1,coat:1,shirt:'#2f6f73',inner:'#e07a9c',pants:'#4a3f55',beanie:'#d9a531'}]};
LK.king={h:1.16,w:1.42,skin:'#dcae8a',hair:'mess',hc:'#a39a8a',beard:'big',coat:1,shirt:'#7c2436',inner:'#e9dfc8',pants:'#4a3a2c',belly:.9,crown:1};
for(const k in V)LK[k+'0']=V[k][0];
function trolley(g,x,y,ph){oval(g,x,y,36,7,'rgba(0,0,0,.25)');const S='#aeb9bf';limb(g,[x-30,y-52,x-42,y-62],4,'#c8281e',3);for(const[a,b,c]of[[-16,-38,'#2f3b46'],[4,-42,'#e8862e'],[20,-37,'#4fc4bd']])oval(g,x+a,y+b-12,13,14,c,OL,2.500);box(g,x-4,y-70,9,18,2,'#f3f1e8',OL,2);
 poly(g,[[x-32,y-52],[x+34,y-48],[x+26,y-20],[x-24,y-20]],'rgba(190,203,209,.55)',OL,3);g.strokeStyle='#6f7d85';g.lineWidth=1.600;for(let i=1;i<6;i++){g.beginPath();g.moveTo(x-32+i*11,y-51);g.lineTo(x-24+i*8.300,y-21);g.stroke()}for(const q of[-41,-31]){g.beginPath();g.moveTo(x-29,y+q);g.lineTo(x+31,y+q);g.stroke()}
 limb(g,[x-22,y-19,x-26,y-9,x+26,y-9],3,S,3);for(const o of[-22,24]){oval(g,x+o,y-5,5.500,5.500,'#22262d',OL,2);g.strokeStyle='#aeb9bf';g.lineWidth=1.500;g.beginPath();g.moveTo(x+o-Math.cos(ph)*4,y-5-Math.sin(ph)*4);g.lineTo(x+o+Math.cos(ph)*4,y-5+Math.sin(ph)*4);g.stroke()}}
function brolly(g,x,y,b,open){g.save();g.translate(x,y);g.rotate(-b);limb(g,[0,-8,0,46],3.500,'#8a5a33',3);if(open)poly(g,[[0,64],[-22,30],[-8,35],[0,28],[8,35],[22,30]],'#e0483c',OL,2.500);else poly(g,[[-6,12],[6,12],[2,50],[-2,50]],'#e0483c',OL,2.500);g.restore()}
function person(g,e,lift,ko){const k=e.k,L=V[k][(e.vr||0)%V[k].length],wd=e.st==='wind',act=e.st==='act',go=e.st==='walk'||act&&'wbo'.includes(k),mood=e.fl>0||e.st==='stun'?'ouch':act||wd?'yell':L.mood||'grit',P={phase:e.ph,stride:go?(k==='o'?.6:.95):0,lean:.08,lift,mood,face:e.face||undefined};
 if(ko){K.guy(g,0,0,.6,L,{crouch:.95,lean:-.55,mood:'happy',arms:[[1,1.300],[.7,1.400]],hold:(g,x,y)=>{box(g,x-9,y-18,18,14,3,'#f3e3c0',OL,2);box(g,x-7,y-23,14,6,3,'#6d3f22',OL,1.800)}},e.dir);return}
 if(k==='b'){P.arms=[[1.350,.1],[1.150,.15]];P.lean=act?.42:.2;if(wd)P.lean=-.12;K.guy(g,-22*e.dir,0,.6,L,P,e.dir);g.save();g.scale(e.dir,1);if(wd)g.rotate(-.1);trolley(g,42,2-lift,e.ph);g.restore();return}
 if(k==='w'){const j=Math.sin(K.time*24)*.08;P.arms=act?[[1.700,-.1],[-1.500,-.3]]:wd?[[2.300+j,.9],[2.100-j,.9]]:[[.9+j+Math.sin(e.ph)*-.5,1.500],[.8-j+Math.sin(e.ph)*.5,1.500]];P.lean=act?.5:.16+j*.4;P.tilt=j}
 if(k==='o'){const q=Math.sin(K.time*1.700+e.side);P.arms=wd||act?[[1.650,-.25],[1.250,-.15]]:[[.25+q*.2,.35],[-.1-q*.2,.35]];P.lean=q*.12+(act?.3:0);P.tilt=q*.12}
 if(k==='t')P.arms=wd?[[2.500,.8],[2.300,.8]]:act?[[1.700,0],[1.500,0]]:undefined;
 if(k==='u'){const sp=act?K.time*30:0;P.arms=wd?[[-1.200,-.5],[.5,.8]]:act?[[1.570+Math.sin(sp)*.5,0],[-.6,.4]]:[[.5,.9],[-.2-Math.sin(e.ph)*.3,.5]];P.hold=(g,x,y,b)=>brolly(g,x,y,b,act)}
 K.guy(g,0,0,.6,L,P,e.dir);
 if(k==='t'&&(wd||act)){g.strokeStyle='#c88be0';g.lineWidth=3;for(let i=0;i<3;i++){g.beginPath();g.arc(0,-112-lift,14+i*9+(K.time*30)%9,-2.400,-.7);g.stroke()}}
 if(k==='o'&&!act)for(let i=0;i<2;i++){const q=(K.time*.5+i*.5)%1;g.globalAlpha=1-q;oval(g,14+Math.sin(q*6+i)*8,-128-q*26,4+q*3,4+q*3,'#d8c8f0');g.globalAlpha=1}}
function draw(g,e,x,y){
 const sh=e.st==='wind'?Math.sin(K.time*60)*2:0,ko=e.st==='ko',roll=ko&&!e.d.p?clamp(1.5-(e.t-.2)*3,0,1.5)*-e.dir:0,big=e.big?1.28:1;x+=sh;
 if(ko&&e.t<.25&&Math.sin(K.time*60)>0)return;
 if(e.fast>1&&!ko){oval(g,x,y,e.d.r*1.5,e.d.r*.6,'rgba(255,216,107,.55)','#ffd86b',2)}
 g.save();g.translate(x,y);g.scale(big,big);const lift=e.lift+(ko&&!e.d.p?8:0),st=e.st==='walk'||e.st==='act'?1:0;
 if(e.k==='r')K.raccoon(g,0,0,.85,{phase:e.ph*1.6,lift,roll},e.dir);
 if(V[e.k])person(g,e,lift,ko);
 if(e.k==='king'){const act=e.st==='act',wd=e.st==='wind',q=Math.sin(e.ph*.7);g.save();g.rotate((wd&&e.mv==='rush'?-.12:Math.sin(e.ph*2)*.012)*e.dir);K.guy(g,-6*e.dir,-26,.84,LK.king,{noShadow:1,face:e.face||undefined,lean:ko?.5:act?.3:.05,mood:e.fl>0?'ouch':ko?'happy':act||wd?'yell':'grit',arms:ko?[[.6,.6],[.3,.6]]:wd?[[2.700,.1],[2.400,.3]]:act?[[1.700,-.1],[-.8,.5]]:[[.9+q*.15,1.200],[.2-q*.2,.8]],hold:(g,x,y,b)=>{g.save();g.translate(x,y);g.rotate(-b+2.900);limb(g,[0,-14,0,40],5,'#b98a55',3);poly(g,[[-13,58],[-9,40],[9,40],[13,58]],'#c8281e',OL,3);g.restore()}},e.dir);g.scale(1.55*e.dir,1.55);trolley(g,2,2,e.ph*(e.mv==='rush'&&act?3:1));g.restore()}
 if(e.k==='m'||e.k==='mop'){const s=e.k==='mop'?1.25:.66,spin=e.k==='mop'&&e.st==='act'&&e.mv==='spin';A.mopbot(g,0,0,{lift,d:{sz:s},dir:spin?(Math.sin(K.time*26)>0?1:-1):e.dir,st:e.st,t:e.k==='mop'?.25:e.t*.9,ph:e.ph,fl:e.fl},roll)}
 if(e.k==='duck'){g.save();g.scale(.72,.72);A.duck(g,0,0,{ph:e.ph,st:e.st,lift:lift*1.4,fl:e.fl,k2:e.k2>1?1:0,mv:e.mv,t:e.t,dir:e.dir},roll);g.restore()}
 if(e.k==='vend'){g.translate(0,-lift);oval(g,0,lift,44,9,'rgba(0,0,0,.28)');g.rotate(ko?roll:Math.sin(e.ph)*.05);K.prop.vending(g,0,0,.82,{c:e.fl>0?'#ff8a7d':'#c8281e'});for(const o of[-17,6]){oval(g,o,-104,9,10,'#fff',OL,3);oval(g,o+e.dir*3,-103,3.5,4,e.mad?'#e0483c':'#141414')}g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();for(let i=0;i<=6;i++)g.lineTo(-28+i*7,-32+(i%2?9:0));g.stroke();for(const s of[-1,1])limb(g,[s*39,-78,s*58,-62+Math.sin(e.ph*2+s)*8,s*(e.st==='act'?68:50),e.st==='act'?-98:-38],8,'#8b979b')}
 if(e.k==='sixteen'){const q=Math.sin(e.ph*1.4),act=e.st==='act',P={phase:e.ph*(act&&e.mv==='rush'?2.4:1.2),stride:e.st==='walk'||act&&e.mv==='rush'?.8:0,lean:act?.35:.1,lift,face:e.face||undefined,arms:e.st==='wind'?[[2.7,.2],[2.4,.2]]:act?[[1.5,.1],[1.3,.1]]:undefined,mood:e.fl>0?'ouch':act?'yell':'grit'};if(ko)Object.assign(P,{stride:0,crouch:.9,arms:[[.5,.3],[-.5,-.3]],mood:'calm',lift:0});K.guy(g,0,0,.92,LK.sixteen,P,e.dir)}
 if(e.k==='d'){oval(g,0,0,20,6,'rgba(0,0,0,.25)');g.translate(0,-lift);g.rotate(roll+Math.sin(e.ph)*.06);for(const o of[-24,24]){limb(g,[0,-26,o,-32],4,'#8b979b',3);const w=16*Math.abs(Math.sin(K.time*40+o))+4;box(g,o-w,-37,w*2,4,2,'#c9d3d6',OL,1.5)}box(g,-17,-38,34,22,8,e.fl>0?'#fff':'#5b9a4b',OL,3);for(const o of[-6,6]){oval(g,o+e.dir*2,-28,4.5,5,'#fff',OL,1.5);oval(g,o+e.dir*3.5,-27,2,2.4,'#e0483c')}if(e.st!=='act')box(g,-10,-15,20,15,3,'#f3f1e8',OL,2.5),box(g,-10,-10,20,5,0,'#e0483c')}
 if(e.k==='s'){oval(g,0,0,17,5,'rgba(0,0,0,.25)');g.translate(0,-24-lift);g.scale(e.dir,1);g.rotate(roll*e.dir+(e.st==='act'||e.st==='wind'?1.45:.35+Math.sin(e.ph*.7)*.12));limb(g,[0,-24,0,-44],2,'#c9d3d6',2);box(g,-9,-24,18,38,4,e.fl>0?'#fff':'#bfe3ea',OL,3);box(g,-9,-6,18,20,[0,0,4,4],'#c88be0');box(g,-14,13,28,5,2,'#f3f1e8',OL,2);limb(g,[0,18,0,27],4,'#8b979b',3);box(g,-9,26,18,5,2,'#f3f1e8',OL,2);for(const o of[-4,5]){oval(g,o,-12,3.5,4,'#fff',OL,1.5);oval(g,o+1,-11,1.6,2,'#111')}g.strokeStyle=OL;g.lineWidth=2;g.beginPath();g.moveTo(-8,-18);g.lineTo(-2,-15);g.moveTo(9,-18);g.lineTo(3,-15);g.stroke()}
 if(e.k==='g'){g.rotate(roll*.5);g.scale(.8*e.dir,.8);K.prop.gurney(g,0,-lift,e.fl>0?'#ffd9d4':'#e9f2f2');for(const o of[26,42]){oval(g,o,-52,6,7,'#fff',OL,2.5);oval(g,o+2,-51,2.5,3,'#e0483c')}g.strokeStyle=OL;g.lineWidth=4;g.beginPath();g.moveTo(18,-64);g.lineTo(32,-59);g.moveTo(50,-64);g.lineTo(37,-59);g.stroke()}
 if(e.k==='p'){oval(g,0,0,20,6,'rgba(0,0,0,.25)');g.translate(0,-Math.abs(Math.sin(e.ph))*5-lift);g.rotate(roll+Math.sin(e.ph)*.08);for(const o of[-8,8])limb(g,[o,-12,o+Math.sin(e.ph+o)*4,-2],5,'#22262d',3);box(g,-18,-58,36,48,7,e.fl>0?'#fff':'#e8862e',OL,3);box(g,-18,-46,36,22,1,'#fffdf2');box(g,-21,-72,42,15,4,'#f3f1e8',OL,3);for(const o of[-5,7]){oval(g,o+e.dir*3,-38,4,4.5,'#fff',OL,1.5);oval(g,o+e.dir*4,-37,2,2,'#111')}g.strokeStyle=OL;g.lineWidth=2.5;g.beginPath();g.moveTo(-6+e.dir*3,-45);g.lineTo(0+e.dir*3,-43);g.moveTo(12+e.dir*3,-45);g.lineTo(5+e.dir*3,-43);g.stroke()}
 if(e.k==='j'||e.k==='jj'){const s=e.k==='j'?1:.62,q=1+Math.sin(e.ph*.9)*.13;oval(g,0,0,26*s,7*s,'rgba(0,0,0,.25)');g.translate(0,-lift);g.rotate(roll*.3);g.scale(s/q,s*q);g.globalAlpha=.9;poly(g,[[-19,-40],[19,-40],[27,0],[-27,0]],e.fl>0?'#e9ffe0':'#6cc24f',OL,3.5);g.globalAlpha=1;poly(g,[[-13,-34],[-6,-34],[-10,-8],[-18,-8]],'rgba(255,255,255,.4)');for(const o of[-4,10]){oval(g,o,-24,4.5,5,'#fff',OL,1.5);oval(g,o+e.dir*1.5,-23,2,2.4,'#111')}g.strokeStyle=OL;g.lineWidth=2.5;g.beginPath();g.arc(3,-11,5,Math.PI,0);g.stroke()}
 g.restore();const top={r:62,b:132,w:140,o:140,t:146,u:132,king:262,p:92,j:66,jj:48,g:78,m:104,d:104,s:82,sixteen:255,vend:170,mop:185,duck:138}[e.k]*big;
 if(e.burn>0&&!ko)for(let i=0;i<3;i++)oval(g,x+Math.sin(K.time*6+i*2)*16,y-20-((K.time*50+i*22)%50),4,4,'#8fe3ff');
 if(e.st==='stun')for(let i=0;i<3;i++){const a=K.time*7+i*2.1;oval(g,x+Math.cos(a)*22,y-top+Math.sin(a)*7,4.5,4.5,'#ffd86b',OL,2)}
 if(e.calm>0&&!ko){g.fillStyle='#f28bb4';g.font='900 16px Nunito,sans-serif';g.textAlign='center';g.fillText('okay…',x,y-top)}
 if(e.st==='wind'&&!(e.sayT>0))bang(g,x,y-top);
 if(!e.d.boss&&!ko&&e.hp<e.max){box(g,x-20,y+9,40,7,3,'#141414');box(g,x-19,y+10,38*Math.max(.03,e.hp/e.max),5,2,'#e0483c')}}
return{D,ai,draw,warn,tired:(e,W)=>speak(e,W,pick(TIRED),1.300)};
})();
