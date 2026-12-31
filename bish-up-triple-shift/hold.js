/* HOLD: three lanes, one door. Staff (scrubs) get waved through, patients (gowns) get stopped.
   A patient who gets past costs health and turns up in the next RUN. */
{
const{clamp,lerp,rnd,pick,held,edge,fx,sfx,prop,box,oval,poly,LOOK,WING,say}=K,{S}=G;
/* v = speed, grit = shoves needed, w = how hard they push on his legs */
const KIND={gown:{v:135,grit:1,w:1},gus:{v:205,grit:1,w:.7,zig:1,say:'I feel great!'},walt:{v:120,grit:2,w:1,pole:1,say:'Just stretching my legs!'},otis:{v:150,grit:3,w:1.5,scoot:1,say:'Beep beep!'},hank:{v:88,grit:4,w:2,say:'I smell nachos!'},
 ana:{staff:1,v:215},bea:{staff:1,v:180},fay:{staff:1,v:200,say:'My coffee’s getting cold!'},eve:{staff:1,v:160,say:'I’m on break!'},cici:{staff:1,v:140,scoot:1,say:'Beep beep!'},dee:{staff:1,v:110,cart:1,say:'Med cart, coming through!'},sixteen:{v:70,grit:14,w:4,boss:1,name:'ROOM 16'},chief:{v:105,grit:16,w:3,boss:1,zig:1,name:'CHARGE NURSE'}};
const LANE=[-128,-64,0],SC=[.84,.92,1];
let sc,q,qT,runners,lane,ly,legs,winded,shT,shCd,brace,calmT,ph,hitF,swap;
const base=()=>K.view.H-48,RX=()=>K.view.W-200,mix=(A,l)=>lerp(A[Math.floor(l)],A[Math.ceil(l)],l-Math.floor(l)),laneY=l=>base()+mix(LANE,l),laneS=l=>mix(SC,l);
function spawn(k){const d=KIND[k],r={k,d,lane:d.boss?1:Math.random()*3|0,x:Math.max(RX()-1000,Math.min(RX()-840,-50)),grit:d.grit,max:d.grit,st:'run',t:0,ph:rnd(6),z:rnd(1,2),vx:0};r.y=r.lane;runners.push(r);if(d.say&&Math.random()<.4)fx.word(Math.max(150,r.x+130),laneY(r.lane)-190,`“${d.say}”`,'#fff',22);if(d.boss){sfx.stomp();fx.shake(8);fx.word(K.view.W*.4,K.view.H*.36,d.name,'#ffd86b',52)}}
function turn(r){r.st='back';r.t=0;S.turned++;G.gain(r.d.boss?20:6);fx.word(r.x,laneY(r.y)-195*laneS(r.y),r.k==='chief'?'“I’M TELLING HR!”':r.d.boss?'BACK TO 16!':pick(['Okay, okay!','Fine!','I’m going!','My bad','Is it pudding day?','Worth a try']),r.d.boss?'#ffd86b':'#fff',r.d.boss?44:24);if(r.d.boss)sfx.win()}
function shove(){
 const wide=brace>.5;if(shCd>0||winded>0)return;legs-=wide?15:4;shCd=wide?.55:.3;shT=.22;let hit=0;
 const near=runners.filter(r=>/run|push|stun|wait/.test(r.st)&&Math.abs(r.y-lane)<(wide?1.3:.55)&&r.x>RX()-175&&r.x<RX()+70),pts=near.filter(r=>!r.d.staff);
 // he never shoves a nurse: with no patient to aim at, he pulls the swing and owes her flowers
 if(!pts.length&&near.length){const r=near.sort((a,b)=>b.x-a.x)[0];r.st='stun';r.t=.7;r.vx=0;r.wt=0;G.charge('nurse',r.x,laneY(r.y)-235);S.radio=Math.max(0,S.radio-8);sfx.bad();fx.word(r.x,laneY(r.y)-195,'“Sorry, ma’am!”','#fff',32);return}
 for(const r of pts){r.grit--;r.t=.5;r.vx=r.d.boss?-240:-520;r.st='stun';if(r.grit<=0)turn(r);hit++;fx.burst(r.x+20,laneY(r.y)-100,6,['#fff','#ffd86b'],{v:260,r:6,sq:false})}
 if(hit){sfx.hit();fx.shake(hit>1?9:5);if(hit>2)fx.word(RX()-120,laneY(lane)-230,'TRIPLE!','#ffd86b',48);hitF=.08}else sfx.whiff();if(wide)fx.ring(RX()-60,base()-60,190)}
G.MODES.hold={
 enter(s,late){sc=s;runners=[];lane=ly=1;legs=100;winded=shT=shCd=brace=calmT=ph=hitF=swap=0;const pool=s.pool.split(','),crew=s.staff.split(','),n=s.n+(late?4:0);q=[];for(let i=0;i<n+s.m;i++)q.push({k:pick(i<n?pool:crew),d:s.gap*.78*rnd(.6,1.35)});for(let i=q.length;--i>0;){const j=Math.random()*(i+1)|0;[q[i],q[j]]=[q[j],q[i]]}if(s.last)q.splice(Math.floor(q.length*.6),0,{k:s.last,d:1.8});qT=.7},
 chip:()=>['Patients left',q.filter(o=>!KIND[o.k].staff).length+runners.filter(r=>!r.d.staff&&r.st!=='back'&&r.st!=='out').length],
 crew(){calmT=6;say('missile','Baby, let’s talk about it before anybody gets hurt.',2.8);for(const r of runners)if(!r.d.staff&&r.st!=='back'&&r.st!=='out'){r.grit-=r.d.boss?4:2;if(r.grit<=0)turn(r)}return true},
 update(dt){
  ph+=dt;if(hitF>0){hitF-=dt;return}const on=G.st==='play',X=RX();
  if(on){if(edge.up&&lane>0){lane--;swap=.2;sfx.step()}if(edge.down&&lane<2){lane++;swap=.2;sfx.step()}if(edge.a)shove()}
  ly=lerp(ly,lane,.28);swap-=dt;shT-=dt;shCd-=dt;calmT-=dt;brace=lerp(brace,on&&held.b&&winded<=0?1:0,.3);
  if(on){if(q.length){qT-=dt;if(qT<=0){spawn(q.shift().k);qT=q.length?q[0].d:0}}else if(!runners.some(r=>r.st!=='back'&&r.st!=='out')){fx.word(K.view.W*.42,K.view.H*.36,'DOOR HELD','#9ff0b5',58);G.done()}}
  let push=0;const busy=runners.some(r=>r.st==='push');
  for(const r of runners){const d=r.d;r.ph+=dt*(/run|back|out/.test(r.st)?d.v*.055+2:3);r.t-=dt;r.y=lerp(r.y,r.lane,.1);const slow=(calmT>0&&!d.staff?.42:1)*(1.1+sc.lv*.06),reach=Math.abs(r.y-ly)<(brace>.5?1.3:.5)&&winded<=0&&G.st!=='down';
   if(r.st==='run'){r.x+=d.v*slow*dt;if(d.zig&&(r.z-=dt)<0&&r.x<X-170){r.z=rnd(.9,1.8);r.lane=clamp(r.lane+pick([-1,1]),0,2)}if(r.x>X-62&&r.x<X+20&&reach&&!r.sq){r.st=d.staff?'wait':'push';r.x=X-62;if(d.staff){r.wt=0;fx.word(r.x-30,laneY(r.y)-205,'“Excuse me!”','#fff',24)}}}
   else if(r.st==='wait'){if(!reach)r.st='run';else if(!busy&&(r.wt+=dt)>1.5){r.sq=1;r.st='run';S.radio=Math.max(0,S.radio-12);sfx.bad();fx.word(r.x,laneY(r.y)-205,'“MOVE, big man!”','#ff9a8d',30)}}
   else if(r.st==='push'){if(reach){push+=d.w;r.x=X-62+Math.sin(r.ph*3)*4}else{r.st='run';r.x+=26}}
   else if(r.st==='stun'){r.x+=r.vx*dt;r.vx*=.9;if(r.t<=0)r.st='run'}else if(r.st==='back')r.x-=170*dt;else r.x+=260*dt;
   if(d.staff&&r.x>X+90&&r.st==='run'){r.st='out';if(on&&!r.sq){S.waved++;G.gain(6);G.heal(18);sfx.coin();fx.word(X+10,laneY(r.y)-210,pick(['“Thanks, hon!”','“Night, Bish-up!”','“You’re the best!”']),'#9ff0b5',26)}}
   if(r.x>X+118&&r.st==='run'&&on){r.st='out';if(!d.boss)S.out.push(r.k);sfx.bad();fx.shake(9);fx.word(X+10,laneY(r.y)-210,'CODE GREEN','#8dff9e',44);if(d.boss){r.st='run';r.x=-60;r.lane=pick([0,2]);G.hurt(260)}else G.hurt(150)}}
  runners=runners.filter(r=>!(r.st==='back'&&r.x<-120)&&!(r.st==='out'&&r.x>K.view.W+160));
  legs+=(push?-push*(brace>.5?6:19):brace>.5?-5:26)*dt;if(winded>0){winded-=dt;legs=Math.max(legs,8)}
  if(legs<=0&&winded<=0){winded=1.5;legs=0;sfx.bonk();fx.word(X,laneY(ly)-230,'WINDED!','#ff9a8d',40)}legs=Math.min(100,legs)},
 draw(g,W,H){
  const b=H-48,wall=b-165,X=RX();
  if(sc.roof){A.roof(g,300,W,H,wall,W*.36);A.chopper(g,W-6,wall+96,K.time)}
  else{const th=WING[sc.w];K.hall(g,60,W,H,wall,th,{seed:3+sc.w});K.hang(g,W*.38,wall-236,sc.sign,th.x);for(let i=0;i<4;i++){const q=W*.1+i*62;box(g,q,wall-62,50,44,7,'#e08a3c','#120a0d',3);box(g,q-2,wall-22,54,13,5,'#c8701f','#120a0d',3);g.fillStyle='#4a5553';g.fillRect(q+5,wall-9,5,20);g.fillRect(q+40,wall-9,5,20)}}
  CROWD.draw(g,60,sc.roof?W-330:X+20,wall+(sc.roof?4:6),{seed:sc.lv+5,gap:sc.roof?200:170,s:.76,see:X,chat:.25});
  [0,1,2].forEach(l=>{const y=laneY(l);poly(g,[[0,y-17],[X+(sc.roof?70:110),y-17],[X+(sc.roof?78:118),y+11],[0,y+11]],l===lane?'rgba(231,185,74,.36)':sc.roof?'rgba(255,255,255,.1)':'rgba(47,141,134,.13)')});
  if(!sc.roof){poly(g,[[X+92,wall-190],[W+10,wall-215],[W+10,H+5],[X+150,H+5],[X+92,wall+8]],'#16294a','#120a0d',5);oval(g,W-34,wall-130,15,15,'#f6e9b8');poly(g,[[X+94,wall-40],[W+10,wall-66],[W+10,H+5],[X+150,H+5],[X+94,wall+8]],'#2b3550');g.fillStyle='#f2c56a';for(let i=0;i<7;i++)g.fillRect(X+112+i*17,wall-54-(i%3)*7,5,5);
   poly(g,[[X+92,wall-190],[X+62,wall-176],[X+62,wall-2],[X+92,wall+8]],'#d9e4e2','#120a0d',4);poly(g,[[X+86,wall-160],[X+69,wall-152],[X+69,wall-84],[X+86,wall-82]],'#8ec3d6','#120a0d',2.5);box(g,X+62,wall-236,92,38,6,'#c8281e','#120a0d',4);g.fillStyle='#fff';g.font='25px "Archivo Black",Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('EXIT',X+108,wall-216)}
  [...runners.map(r=>({y:r.y,f:()=>drawRunner(g,r)})),{y:ly+.02,f:()=>drawMan(g,X)}].sort((a,c)=>a.y-c.y).forEach(o=>o.f());
  if(calmT>0){g.fillStyle=`rgba(255,196,214,${Math.min(.2,calmT*.1)})`;g.fillRect(0,0,W,H);K.guy(g,W*.3,wall+22,.86,LOOK.missile,{arms:[[1.2+Math.sin(ph*4)*.12,.5],[-1.1,-.4]],mood:'happy'})}
  fx.draw(g)},
 get dbg(){return{runners,lane,legs,winded,q,RX:RX()}}
};
function drawRunner(g,r){
 const y=laneY(r.y),s=laneS(r.y),back=r.st==='back',dir=back?-1:1,run=/run|out/.test(r.st)||back,w=Math.sin(r.ph);if(r.x<-150)return;
 if(r.k==='chief')A.chief(g,r.x,y,{ph:r.ph*1.3,st:r.st==='push'?'act':'walk',mv:'push',lift:0,fl:r.st==='stun'?.1:0,k2:0,t:1,dir});
 else{const L=LOOK[r.k],wait=r.st==='wait';
  if(r.d.scoot){oval(g,r.x,y,46*s,7*s,'rgba(0,0,0,.25)');g.save();g.translate(r.x,y);g.scale(s*dir,s);K.limb(g,[36,-14,46,-62,34,-74],6,'#8b979b');g.restore();K.guy(g,r.x-6*dir,y-18*s,s,L,{noShadow:1,crouch:.62,lean:-.5,arms:[[1.1,.5],[1,.5]],mood:r.st==='stun'?'ouch':back?'calm':'grit'},dir);g.save();g.translate(r.x,y);g.scale(s*dir,s);box(g,-36,-34,74,20,8,r.d.staff?'#c8281e':'#3f6f9a','#120a0d',3);box(g,-42,-64,14,40,5,'#22262d','#120a0d',3);for(const o of[-26,28]){oval(g,o,-10,11,11,'#22262d','#120a0d',3);oval(g,o,-10,4,4,'#c9d3d6')}g.restore()}
  else{const P={phase:r.ph,stride:run?.85:0,lean:back?.02:.16,arms:[[w*.9+.2,1],[-w*.9+.2,1]],mood:back?'calm':r.d.boss?'grit':L.mood};if(r.st==='stun'&&r.d.staff)Object.assign(P,{lean:-.08,stride:0,arms:[[2.3,.6],[-2.3,-.6]],mood:'yell'});else if(r.st==='stun')Object.assign(P,{lean:-.35,arms:[[2.2,.5],[-2,-.4]],mood:'ouch',stride:.3});if(r.st==='push')Object.assign(P,{lean:.36,stride:.7,phase:ph*11+r.z,arms:[[1.5,.1],[1.3,.2]],mood:'grit'});if(wait)Object.assign(P,{lean:0,stride:0,arms:[[2.3+Math.sin(ph*9)*.25,.3],[-.4,1.4]],mood:'calm'});if(r.st==='out')P.mood='happy',P.arms=[[2.8,.1],[-2.8,-.1]];K.guy(g,r.x,y,s,L,P,dir);if(r.d.cart){g.save();g.translate(r.x+52*s*dir,y+3);g.scale(s,s);prop.cart(g,0,0);g.restore()}
   if(r.d.pole){g.save();g.translate(r.x+36*s*dir,y);g.scale(s*dir,s);for(const o of[-13,13]){K.limb(g,[0,-12,o,-5],5,'#8b979b');oval(g,o,-3,4,4,'#22262d')}K.limb(g,[0,-10,0,-176],5,'#b8c4c8');K.limb(g,[-13,-176,13,-176],4,'#b8c4c8');box(g,3,-172,20,32,6,'#d8f0f6','#120a0d',2.5);g.fillStyle='#7cc3dc';g.fillRect(6,-157,14,13);g.restore()}}}
 if(!back&&r.st!=='out')tag(g,r.x,y-(r.k==='sixteen'?312:r.d.scoot?202:r.k==='chief'?250:240)*s,r.d.staff)
 if(!r.d.staff&&r.max>1&&!back&&r.st!=='out'){const w=Math.max(44,r.max*7),yy=y-(r.k==='sixteen'?285:r.d.scoot?172:212)*s;box(g,r.x-w/2,yy,w,9,4,'#141414');box(g,r.x-w/2+1.5,yy+1.5,(w-3)*Math.max(0,r.grit/r.max),6,3,'#e0483c')}}
// green tick: let by. Red cross: stop.
function tag(g,x,y,ok){oval(g,x,y,15,15,ok?'#2f9e5b':'#d8362a','#120a0d',3);g.strokeStyle='#fff';g.lineWidth=4.5;g.lineCap='round';g.lineJoin='round';g.beginPath();if(ok){g.moveTo(x-7,y);g.lineTo(x-2,y+6);g.lineTo(x+7,y-6)}else{g.moveTo(x-5.5,y-5.5);g.lineTo(x+5.5,y+5.5);g.moveTo(x+5.5,y-5.5);g.lineTo(x-5.5,y+5.5)}g.stroke()}
function drawMan(g,X){const y=laneY(ly),s=laneS(ly)*1.04,P={arms:[[.5,.9],[.2,1]],lean:.05,mood:'calm',phase:ph*14,stride:swap>0?.6:0};
 if(brace>.5)Object.assign(P,{crouch:.16,lean:-.02,arms:[[1.55,.05],[-1.55,-.05]],mood:'grit'});if(shT>0)Object.assign(P,{lean:.4,arms:[[1.55,0],brace>.5?[-1.6,0]:[1.4,.1]],mood:'yell'});if(winded>0)Object.assign(P,{lean:.5,crouch:.3,arms:[[.5,-.2],[.3,-.2]],mood:'ouch'});if(G.st==='done')Object.assign(P,{lean:0,arms:[[2.7,.15],[-.2,.4]],mood:'happy'});if(G.st==='down')Object.assign(P,{crouch:.95,lean:-.2,arms:[[.6,.3],[-.5,-.3]],mood:'ouch'});
 if(brace>.5)for(const l of[lane-1,lane,lane+1])if(l>=0&&l<3)oval(g,X-54,laneY(l)-3,30,9,'rgba(231,185,74,.55)','#e7b94a',3);
 K.guy(g,X,y,s,LOOK.rook,P,-1);
 // legs: how long he can keep pushing back
 box(g,X-42,y+13,84,13,6,'#141414');box(g,X-40,y+15,80*Math.max(.02,legs/100),9,4,legs<30?'#e0483c':'#5fc27e')}
}
