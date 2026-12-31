/* FIGHT: the camera locks until the room is clear. Broken carts drop food and go on the bill. */
{
const{$,clamp,lerp,rnd,pick,held,edge,fx,sfx,prop,box,oval,poly,LOOK,WING}=K,{S}=G;
const FOE={r:{hp:70,v:175,dmg:70,rng:70,wind:.4,sz:1.15},c:{hp:92,v:145,dmg:85,rng:135,wind:.5,sz:1.1},m:{hp:200,v:76,dmg:120,rng:112,wind:.7,sz:1.1},
 vend:{hp:1050,v:64,dmg:150,rng:0,boss:1,sz:1.25,name:'VEND-O 5000'},bird:{hp:1350,v:95,dmg:130,rng:0,boss:1,sz:2.2,name:'BIG CLUCK'},chief:{hp:2500,v:118,dmg:150,rng:0,boss:1,sz:1,name:'CHARGE NURSE'}};
const DEEP=122;let sc,cam=0,room=0,lock=null,foes=[],shots=[],props=[],R={},t=0,hitF=0,go=0,len=2000,total=1,late=false;
const base=()=>K.view.H-34,fy=z=>base()-DEEP+z,W=()=>K.view.W;
const STAFF={r:['ana','cici','eve'],c:['bea','dee','fay']},feathers=['#fff','#fffdf6','#e6efed'];let cut=null,metCrystal=false;
function add(k,x,z,o={}){const d=FOE[k];foes.push({k,d,look:STAFF[k]&&pick(STAFF[k]),x,z:z??rnd(DEEP),hp:d.hp,dir:-1,st:'in',t:rnd(.2,.8),ph:rnd(6),lift:0,vx:0,vz:0,atk:0,rage:0,...o});return foes.at(-1)}
function hurt(f,n,kx,down){
 if(f.st==='ko'||f.st==='in'&&f.d.boss&&f.t>0)return;f.hp-=n;f.fl=.12;G.gain(f.d.boss?1.1:2.2);fx.burst(f.x-cam,fy(f.z)-(f.d.boss?120:50),6,f.k==='bird'?['#fff','#d98c2b','#f4efe6']:f.k==='m'||f.k==='vend'?['#c9d3d6','#5ad1ff','#ffd86b',...feathers]:feathers,{v:300,r:8,sq:false});
 if(sc.until&&f.k==='chief'&&f.hp<=f.d.hp*sc.until){flee(f);return}
 if(f.hp<=0){f.st='ko';f.t=f.d.boss?1.9:.9;f.vx=kx*1.3;f.vz=0;f.vy=f.look||f.k==='chief'?0:f.d.boss?260:430;S.kos++;if(f.look)f.vx=(Math.sign(kx)||1)*330;fx.word(f.x-cam,fy(f.z)-(f.d.boss?240:f.look?215:110),f.k==='chief'?'“OKAY, TAKE THE KEYS!”':f.d.boss?'DOWN!':f.look?'BREAK TIME!':'OUT','#ffd86b',f.d.boss?48:26);if(f.d.boss){sfx.smash();fx.shake(18);shots=[];for(const o of foes)if(o!==f&&o.st!=='ko'){o.hp=0;o.st='ko';o.t=.9;o.vx=rnd(-200,200);o.vy=400}}else if(f.k==='m')sfx.smash();else sfx.coin();return}
 if(f.d.boss){f.poise=(f.poise||0)+n;if(f.poise>330&&f.st==='walk'){f.poise=0;f.st='hurt';f.t=.6}return}
 f.st=down?'down':'hurt';f.t=down?1:.34;f.vx=kx;f.vy=down?330:0;f.atk=0}
function area(x,z,rx,rz,n,k,down){let h=0;for(const f of foes)if(f.st!=='ko'&&Math.abs(f.x-x)<rx+(f.d.boss?46:14)&&Math.abs(f.z-z)<rz+(f.d.boss?18:0)){hurt(f,n,k*(Math.sign(f.x-R.x)||1),down);h++}
 for(const p of props)if(p.hp>0&&Math.abs(p.x-x)<rx+20&&Math.abs(p.z-z)<rz+26){p.hp-=down?2:1;h++;sfx.hit();if(p.hp<=0){G.charge('cart',p.x-cam,fy(p.z)-90);sfx.smash();fx.burst(p.x-cam,fy(p.z)-40,16,['#c8281e','#d9e4e2','#f3f1e8'],{v:320});props.push({k:p.loot,x:p.x,z:p.z+8,t:0,item:1})}}
 if(h){sfx.hit();fx.shake(down?7:3);hitF=down?.07:.035}return h}
function ouch(n,from,down){if(R.inv>0||G.st!=='play')return;const arm=R.atk==='charge'||R.atk==='super';if(R.atk==='super')return;n*=G.ease();S.hp-=n*(arm?.35:1);G.gain(3);sfx.hit();fx.shake(6);fx.word(R.x-cam,fy(R.z)-225,arm?'ARMOR':'−'+Math.round(n),arm?'#8fe3ff':'#ff9a8d',26);if(!arm){R.stun=down?.55:.22;R.atk=null;R.kx=Math.sign(R.x-from)*(down?340:150);R.inv=down?1.1:.55}
 if(S.hp<=0){R.atk=null;G.down()}}
function start(a){R.atk=a;R.at=0;R.done=new Set();}
function rook(dt){
 R.inv-=dt;R.cd-=dt;R.ct-=dt;R.fast-=dt;if(R.stun>0){R.stun-=dt;R.x+=(R.kx||0)*dt;R.kx*=.9;clampR();return}
 const mx=(held.right?1:0)-(held.left?1:0),mz=(held.down?1:0)-(held.up?1:0);R.mv=0;
 if(edge.c&&S.radio<100)fx.word(R.x-cam,fy(R.z)-225,'BACKUP NOT READY','#a9c2bd',22);
 if(edge.c&&S.radio>=100&&!R.atk){start('super');S.radio=0;fx.word(W()/2,K.view.H*.3,'RIOT LINE!','#ffd86b',72);sfx.charge();sfx.stomp()}
 else if(edge.b&&(!R.atk||R.atk==='hit'&&R.at>.12)&&R.cd<=0){if(mx)R.dir=mx;start('charge');R.cd=1.5;sfx.charge()}
 else if(edge.a){if(!R.atk){R.combo=R.ct>0?R.combo%3+1:1;start(R.combo===3?'slam':'hit');if(mx)R.dir=mx}else R.queue=.22}
 if(!R.atk){if(mx||mz){const q=1/Math.hypot(mx,mz),v=(R.fast>0?310:215);R.x+=mx*q*v*dt;R.z+=mz*q*v*.62*dt;if(mx)R.dir=mx;R.mv=1;const p=R.ph;R.ph+=v*dt*.05;if(Math.floor(p/Math.PI)!==Math.floor(R.ph/Math.PI))sfx.step()}
  if(R.queue>0){R.combo=R.ct>0?R.combo%3+1:1;start(R.combo===3?'slam':'hit');R.queue=0}}
 else{const a=R.at;R.at+=dt;R.queue-=dt;const on=q=>a<q&&R.at>=q;
  if(R.atk==='hit'){R.x+=R.dir*50*dt;if(on(.07)&&!area(R.x+R.dir*62,R.z,62,34,24,170,false))sfx.whiff();if(R.at>.25){R.atk=null;R.ct=.45}}
  if(R.atk==='slam'){R.x+=R.dir*(a<.24?170:0)*dt;if(on(.24)){sfx.stomp();fx.ring(R.x+R.dir*60-cam,fy(R.z),110);area(R.x+R.dir*62,R.z,92,46,58,330,true)}if(R.at>.52){R.atk=null;R.ct=0}}
  if(R.atk==='charge'){R.x+=R.dir*620*dt;R.ph+=dt*22;for(const f of foes)if(!R.done.has(f)&&f.st!=='ko'&&Math.abs(f.x-R.x-R.dir*30)<66&&Math.abs(f.z-R.z)<40){R.done.add(f);hurt(f,f.d.boss?46:38,430,true);sfx.hit();fx.shake(6);hitF=.04}if(on(.1)||on(.3))for(const p of props)if(p.hp>0&&Math.abs(p.x-R.x)<90&&Math.abs(p.z-R.z)<44)area(p.x,p.z,4,4,0,0,true);if(R.at>.44)R.atk=null}
  if(R.atk==='stomp'){if(on(.3)){sfx.stomp();fx.shake(14);fx.ring(R.x-cam,fy(R.z),230);fx.ring(R.x-cam,fy(R.z),150,'#fff');area(R.x,R.z,215,130,52,300,true)}if(R.at>.62)R.atk=null}
  if(R.atk==='super'){R.x+=R.dir*150*dt;R.ph+=dt*16;for(let i=0;i<6;i++)if(on(.22+i*.2)){sfx.stomp();fx.shake(12);fx.ring(R.x+R.dir*90-cam,fy(R.z),260);area(R.x+R.dir*80,R.z,250,150,i===5?90:42,i===5?520:90,i===5)}if(R.at>1.5)R.atk=null}}
 clampR();
 for(const p of props)if(p.item&&!p.got&&Math.abs(p.x-R.x)<46&&Math.abs(p.z-R.z)<30){p.got=1;sfx.coin();const y=fy(R.z)-225;if(p.k==='coffee'){R.fast=8;G.gain(20);fx.word(R.x-cam,y,'COFFEE! FASTER','#ffd86b',28)}else{const h=p.k==='donut'?240:400;G.heal(h);fx.word(R.x-cam,y,'+'+h+' HEALTH','#9ff0b5',28)}}
}
function clampR(){for(const f of foes)if(f.d.boss&&f.st!=='ko'&&f.lift<40&&!(f.st==='act'&&f.mv!=='cans'&&f.mv!=='pills')&&Math.abs(f.z-R.z)<34){const gap=92,d=R.x-f.x;if(Math.abs(d)<gap)R.x=f.x+(d<0?-gap:gap)}
 const a=lock===null?Math.max(40,cam+36):lock+36,b=lock===null?len-60:lock+W()-36;R.x=clamp(R.x,a,b);R.z=clamp(R.z,0,DEEP)}

function foeAI(f,dt){
 f.t-=dt;f.fl-=dt;const dx=R.x-f.x,dz=R.z-f.z,ad=Math.abs(dx);
 if(f.st==='ko'&&f.look){f.x+=f.vx*dt;f.ph+=dt*13;f.lift=0;return}
 if(f.st==='ko'||f.st==='down'){f.x+=f.vx*dt;f.vx*=.97;f.vy-=1300*dt;f.lift+=f.vy*dt;if(f.lift<=0){f.lift=0;if(f.vy<-160)fx.shake(2);f.vy=0;f.vx*=.7}if(f.st==='down'&&f.t<=0){f.st='walk';f.t=.3}return}
 if(f.st==='hurt'){f.x+=f.vx*dt;f.vx*=.88;if(f.t<=0){f.st='walk';f.t=rnd(.2,.5)}return}
 if(f.d.boss)return bossAI(f,dt,dx,dz,ad);
 f.ph+=dt*9;
 if(f.st==='in'){f.x+=Math.sign(dx)*f.d.v*1.3*dt;f.dir=Math.sign(dx)||1;const edgeIn=lock!==null&&f.x>lock+50&&f.x<lock+W()-50;if(edgeIn)f.st='walk';return}
 if(f.st==='walk'){f.dir=Math.sign(dx)||1;const busy=foes.filter(o=>o.st==='wind'||o.st==='act').length,can=busy<2+(sc.lv>0?1:0),want=can?f.d.rng*.8:190;
  const vx=ad>want+14?Math.sign(dx):ad<want-30?-Math.sign(dx):0;f.x+=vx*f.d.v*(can?1:.7)*dt;f.z+=clamp(dz,-1,1)*(Math.abs(dz)>8?f.d.v*.5:0)*dt;for(const o of foes)if(o!==f&&!o.d.boss&&Math.abs(o.x-f.x)<44&&Math.abs(o.z-f.z)<18){f.x+=Math.sign(f.x-o.x||1)*50*dt;f.z+=Math.sign(f.z-o.z||rnd(-1,1))*40*dt}
  if(can&&f.t<=0&&ad<f.d.rng&&Math.abs(dz)<20&&R.stun<=0){f.st='wind';f.t=f.d.wind}}
 else if(f.st==='wind'){if(f.t<=0){f.st='act';f.t=f.k==='m'?.5:.42;f.hit=0;sfx.whiff()}}
 else if(f.st==='act'){if(f.k==='r'){f.x+=f.dir*330*dt;f.lift=Math.sin((1-f.t/.42)*Math.PI)*42}if(f.k==='c'){f.x+=f.dir*380*dt;f.lift=Math.sin((1-f.t/.42)*Math.PI)*92}
  const reach=f.k==='m'?118:48;if(!f.hit&&Math.abs(R.x-f.x)<reach&&Math.abs(R.z-f.z)<(f.k==='m'?34:24)){f.hit=1;ouch(f.d.dmg,f.x,f.k==='m')}if(f.t<=0){f.lift=0;f.st='walk';f.t=rnd(.9,1.9)-sc.lv*.15}}
 f.z=clamp(f.z,0,DEEP);
}
function bossAI(f,dt,dx,dz,ad){
 f.ph+=dt*7;const mad=f.hp<f.d.hp*.5,L=lock??cam,Rr=L+W();
 if(f.st==='in'){f.dir=-1;if(f.t<=0){f.st='walk';f.t=1}return}
 if(f.st==='walk'){f.dir=Math.sign(dx)||-1;if(ad>150)f.x+=f.dir*f.d.v*(mad?1.35:1)*dt;f.z+=clamp(dz/20,-1,1)*f.d.v*.5*dt;if(f.t<=0){f.n=(f.n||0)+1;const M={vend:['cans','slam','cans'],bird:['rush','eggs','rush','rush'],chief:['pills','rush','swoop','pills','rush','vanish']}[f.k];f.mv=M[f.n%M.length];f.st='wind';f.t=mad?.6:.85;f.tx=clamp(R.x,L+90,Rr-90);f.tz=R.z;if(f.k==='chief'&&Math.random()<.6)fx.word(f.x-cam,fy(f.z)-235,pick(['“You’re on my assignment now!”','“This won’t hurt a bit!”','“I’ve been up since four!”','“Somebody chart this!”']),'#fff',22)}}
 else if(f.st==='wind'){f.dir=Math.sign(dx)||f.dir;if(f.mv==='slam'){f.tx=lerp(f.tx,clamp(R.x,L+90,Rr-90),.04);f.tz=lerp(f.tz,R.z,.04)}if(f.t<=0){f.st='act';f.hit=0;f.x0=f.x;f.z0=f.z;f.k2=0;f.t=f.T={cans:1.1,slam:.75,rush:1.05,eggs:1,pills:1,swoop:.9,vanish:.7}[f.mv];if(f.k==='bird')sfx.cluck();if(f.mv==='rush')sfx.charge()}}
 else if(f.st==='act'){const p=1-f.t/f.T;
  if(f.mv==='cans'||f.mv==='pills'||f.mv==='eggs'){const N=mad?5:3,i=Math.floor(p*N);if(i>=f.k2&&f.k2<N){f.k2++;sfx.whiff();const s=(f.k2-(N+1)/2)*(f.mv==='pills'?70:46);shots.push({x:f.x+f.dir*50,z:f.z,y:90,vx:f.dir*(f.mv==='pills'?330:390),vz:clamp(R.z-f.z,-70,70)*.5+s*.6,t:0,k:f.mv,c:pick(['#5ad1ff','#f2c230','#7cc96b','#f28bb4']),d:f.mv==='pills'?48:f.mv==='eggs'?40:55})}}
  if(f.mv==='slam'){f.x=lerp(f.x0,f.tx,Math.min(1,p*1.25));f.z=lerp(f.z0,f.tz,Math.min(1,p*1.25));f.lift=Math.sin(Math.min(1,p)*Math.PI)*230;if(f.t<=0){f.lift=0;sfx.stomp();fx.shake(18);fx.ring(f.x-cam,fy(f.z),180,'#ff9a8d');if(Math.abs(R.x-f.x)<125&&Math.abs(R.z-f.z)<56)ouch(f.d.dmg,f.x,true)}}
  if(f.mv==='rush'){f.x+=f.dir*(mad?820:680)*dt;if(!f.hit&&Math.abs(R.x-f.x)<80&&Math.abs(R.z-f.z)<36){f.hit=1;ouch(f.d.dmg,f.x,true)}if(f.x<L+80||f.x>Rr-80){f.x=clamp(f.x,L+80,Rr-80);f.t=Math.min(f.t,.02);fx.shake(9);sfx.bonk()}}
  if(f.mv==='swoop'){f.x=lerp(f.x0,f.x0+(f.tx-f.x0)*1.7,p);f.z=lerp(f.z0,f.tz,Math.min(1,p*2));f.x=clamp(f.x,L+50,Rr-50);f.lift=Math.pow(2*p-1,2)*150-20;f.lift=Math.max(0,f.lift);if(!f.hit&&f.lift<70&&Math.abs(R.x-f.x)<66&&Math.abs(R.z-f.z)<34){f.hit=1;ouch(f.d.dmg,f.x,true)}}
  if(f.mv==='vanish'){if(p>.5&&!f.k2){f.k2=1;f.x=clamp(R.x-R.dir*130,L+60,Rr-60);f.z=R.z;fx.burst(f.x-cam,fy(f.z)-80,16,['#fff','#d9e4e2'],{sq:false,r:16,v:180})}}
  if(f.t<=0){f.lift=0;f.st='walk';f.t=mad?.8:1.35}}
 f.x=clamp(f.x,L+60,Rr-60);f.z=clamp(f.z,0,DEEP);
}

function bossIn(k,o={}){const b=add(k,lock+W()-150,60,{t:1.6,...o});if(sc.from)b.hp=b.d.hp*sc.from;$('boss').hidden=false;$('boss').firstChild.textContent=b.d.name;$('boss').querySelector('i').style.width=b.hp/b.d.hp*100+'%';if(k!=='bird')sfx.smash();fx.shake(10)}
/* Crystal Balls jumps out, pulls Big Cluck out of his pocket, and leaves Bish-up to deal with it */
function scene(dt){const a=cut.t,on=q=>a<q&&cut.t>=q,x=cut.x-cam,y=fy(55);cut.t+=dt;const gx=lock+W()*.24;R.mv=Math.abs(R.x-gx)>8?1:0;if(R.mv){R.x+=Math.sign(gx-R.x)*170*dt;R.ph+=dt*8}R.z=lerp(R.z,60,.05);
 if(on(.02)){sfx.jump();fx.word(x-20,y-250,'SURPRISE, BABY!','#c79bff',44)}
 if(on(.6)){sfx.stomp();fx.shake(8);fx.ring(x,y,120,'#c79bff')}
 if(on(1))K.say('crystal','Don’t be mad, baby. He followed me home.',2.6);
 for(const q of[1.5,1.9,2.3])if(on(q)){sfx.cluck();fx.shake(4);fx.burst(x-26,y-84,6,['#fff','#c8281e','#fbf8f0'],{v:220,sq:false});fx.word(x-90,y-120-(q-1.5)*70,'*tug*','#fff',26)}
 if(on(2.7)){sfx.slip();fx.word(x-70,y-210,'POP!','#ffd86b',56)}
 if(on(3.4)){sfx.stomp();sfx.cluck();fx.shake(20);fx.ring(x-150,y,230,'#ff9a8d');fx.word(x-150,y-270,'BIG CLUCK','#ff9a8d',54)}
 if(on(3.8)){K.hush();K.say('crystal','He was NOT that big in my pocket! Good luck, baby!',2.6);sfx.squawk()}
 if(on(5.3)||cut.skip&&cut.t>.4&&edge.a){cut=null;R.mv=0;K.hush();bossIn('bird',{x:lock+W()-300,z:55,st:'walk',t:.9});return}}
function drawScene(g){const T=cut.t,x=cut.x-cam,y=fy(55),run=T>3.9,j=clamp(T/.6,0,1),cx=run?x+(T-3.9)*(T-3.9)*260+(T-3.9)*150:lerp(x+280,x,j),tug=T>1.3&&T<2.7,s=Math.sin(T*22);
 const P=run?{phase:T*20,stride:1,lean:.3,arms:[[2.5+s*.4,.3],[-2.3-s*.4,-.3]],mood:'yell'}:T<.6?{air:1,lift:Math.sin(j*Math.PI)*190,lean:.1,arms:[[2.6,.2],[-2.6,-.2]],mood:'happy'}:tug?{lean:-.12+s*.05,crouch:.12,arms:[[.55+s*.12,-.9],[-.5,-.5]],mood:'grit'}:T>=2.7&&T<3.4?{lean:-.15,arms:[[2.4,.2],[-.6,-.3]],mood:'happy'}:T>=3.4?{lean:-.25,arms:[[2.2,.9],[-2.2,-.9]],mood:'yell'}:{arms:[[.9,1.2],[-.3,.5]],mood:'happy'};
 K.guy(g,cx,y,1.08,LOOK.crystal,P,run?1:-1);
 if(tug){const q=(T-1.3)/1.4;g.save();g.beginPath();g.rect(x-140,y-420,280,420-66);g.clip();K.rooster(g,x-24+s*3,y-66+(1-q)*46,.5+q*.12,{phase:T*20,flap:1,stride:.3,roll:s*.12},-1,'#fbf8f0','#c8281e');g.restore();oval(g,x-24,y-66,20,6,'#2b1446','#120a0d',3)}
 if(T>=2.7){const q=clamp((T-2.7)/.7,0,1);K.rooster(g,lerp(x-24,x-150,q),lerp(y-60,y,q),lerp(.62,2.2,q),{phase:T*(q<1?20:5),lift:Math.sin(q*Math.PI)*120,flap:q<1,stride:q<1?1:.15},-1,'#fbf8f0','#c8281e')}}
function flee(f){f.hp=f.d.hp*sc.until;f.st='flee';f.t=9;f.fl=.2;shots=[];for(const o of foes)if(o!==f){o.hp=0;o.st='ko';o.t=.9;o.vx=rnd(-200,200);o.vy=400}$('boss').hidden=true;sfx.slip();fx.word(f.x-cam,fy(f.z)-240,'“CALL LIGHT!”','#fff',36);G.done(2.2)}
G.MODES.fight={ownCrew:true,
 enter(s,l){sc=s;late=l;cam=room=hitF=go=t=0;cut=null;lock=null;foes=[];shots=[];props=[];total=s.rooms.length+(s.boss?1:0);len=760*(total-1)+1380;R={x:170,z:70,dir:1,atk:null,at:0,combo:0,ct:0,cd:0,inv:0,stun:0,ph:0,mv:0,fast:0,done:null};
  for(let k=0;k<total;k++)props.push({k:'cart',x:640+k*760+rnd(-50,50),z:rnd(8,40),hp:2,loot:pick(k%2?['donut','sandwich']:['coffee','donut'])});if(!s.rooms.length)props.push({k:'cart',x:330,z:12,hp:2,loot:'sandwich'})},
 chip:()=>['Rooms',Math.min(room+1,total)+' of '+total],
 update(dt){
  t+=dt;if(hitF>0){hitF-=dt;return}
  if(G.st==='down'){R.stun=1;return}
  const F=f=>{if(f.st==='flee'){f.dir=1;f.ph+=dt*20;f.x+=430*dt;f.lift=Math.abs(Math.sin(f.ph*.6))*22;return true}foeAI(f,dt);return!(f.st==='ko'&&f.t<=0&&f.lift<=0)};
  if(G.st==='done'){R.atk=null;R.mv=0;foes=foes.filter(F);return}
  if(cut){scene(dt);return}
  rook(dt);
  if(lock===null){cam=clamp(Math.max(cam,R.x-W()*.42),0,Math.max(0,len-W()));if(room<total&&R.x>400+room*760||total===1&&!sc.rooms.length&&room===0){lock=cam;
   if(room<sc.rooms.length)[...sc.rooms[room]+(late&&room===0?'rr':'')].forEach((k,i)=>add(k,i%3===2?lock-70-i*30:lock+W()+60+i*55));
   else if(sc.boss==='bird'){cut={t:0,x:lock+W()-150,skip:metCrystal};metCrystal=true;shots=[];R.atk=null;R.mv=0;R.stun=0;R.dir=1;K.hush()}else bossIn(sc.boss)}}
  foes=foes.filter(F);if(G.st!=='play')return;
  const boss=foes.find(f=>f.d.boss);if(boss)$('boss').querySelector('i').style.width=Math.max(0,boss.hp/boss.d.hp*100)+'%';
  if(boss&&boss.st==='ko'){boss.t=2;$('boss').hidden=true;fx.word(W()/2,K.view.H*.34,sc.from?'KEYS RECOVERED':'ROOM CLEAR','#9ff0b5',58);G.done(2.4);return}
  if(lock!==null&&!foes.length&&room<sc.rooms.length){lock=null;room++;if(room>=total){fx.word(W()/2,K.view.H*.34,'ROOM CLEAR','#9ff0b5',58);G.done();return}go=3;sfx.coin()}go-=dt;
  for(const s of shots){s.t+=dt;s.x+=s.vx*dt;s.z+=s.vz*dt;if(s.z<0||s.z>DEEP)s.vz*=-1;if(!s.hit&&Math.abs(s.x-R.x)<34&&Math.abs(s.z-R.z)<24){s.hit=1;if(R.atk==='charge')fx.word(s.x-cam,fy(s.z)-150,'BLOCKED','#8fe3ff',24);else ouch(s.d,s.x-s.vx,false)}}
  shots=shots.filter(s=>!s.hit&&s.t<3.4&&s.x>cam-60&&s.x<cam+W()+60);for(const p of props)if(p.item)p.t+=dt;props=props.filter(p=>!p.got&&(p.item||p.hp>0));
  const b=$('pad-b');if(b)b.classList.toggle('off',R.cd>0)},
 draw(g,Wd,H){
  const wall=H-34-DEEP-26;sc.roof?A.roof(g,cam,Wd,H,wall,len-600-cam):K.hall(g,cam,Wd,H,wall,WING[sc.w],{seed:sc.w*31+7});
  CROWD.draw(g,cam,Wd,wall+8,{seed:sc.w+sc.lv*2+9,gap:260,s:.78,see:R.x-cam,chat:.3});
  for(const f of foes)if(f.st==='wind'&&f.d.boss){g.fillStyle=`rgba(224,72,60,${.35+.25*Math.sin(t*22)})`;if(f.mv==='slam')oval(g,f.tx-cam,fy(f.tz),125,34,g.fillStyle);if(f.mv==='rush'){const a=f.x-cam,b=f.dir>0?Wd:0;g.fillRect(Math.min(a,b),fy(f.z)-24,Math.abs(b-a),46)}if(f.mv==='swoop')oval(g,f.tx-cam,fy(f.tz),70,22,g.fillStyle)}
  const L=[...foes.map(f=>({z:f.z,d:()=>drawFoe(g,f)})),...props.map(p=>({z:p.z-1,d:()=>{const x=p.x-cam,y=fy(p.z);if(x<-80||x>Wd+80)return;p.item?item(g,p,x,y):prop.cart(g,x,y)}})),...shots.map(s=>({z:s.z,d:()=>{const x=s.x-cam,y=fy(s.z);oval(g,x,y,14,4,'rgba(0,0,0,.25)');g.save();g.translate(x,y-78);g.rotate(s.t*14);if(s.k==='pills')A.pillow(.8)(g,0,-20,0);else if(s.k==='eggs')oval(g,0,0,14,18,'#fffdf2','#120a0d',3);else{box(g,-10,-17,20,34,4,s.c,'#120a0d',3);box(g,-9,-6,18,10,1,'#fff')}g.restore()}})),{z:R.z+.1,d:()=>drawRook(g)}];
  if(cut)L.push({z:55,d:()=>drawScene(g)});L.sort((a,b)=>a.z-b.z).forEach(o=>o.d());fx.draw(g);
  if(go>0&&lock===null&&Math.sin(t*9)>-.4){const x=Wd-88,y=H*.45;poly(g,[[x-56,y-20],[x,y-20],[x,y-46],[x+56,y],[x,y+46],[x,y+20],[x-56,y+20]],'#e7b94a','#120a0d',5);g.fillStyle='#141414';g.font='26px "Archivo Black",Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('GO',x-14,y+1)}},
 get dbg(){return{R,foes,shots,lock,room,cam}}
};
function item(g,p,x,y){oval(g,x,y,18,5,'rgba(0,0,0,.25)');if(p.k==='coffee')prop.coffee(g,x,y-8,t);else if(p.k==='donut')prop.donut(g,x,y-28,t);else{const b=Math.sin(t*4)*3;box(g,x-26,y-42+b,52,15,[14,14,3,3],'#d9a75a','#120a0d',3);box(g,x-28,y-28+b,56,7,3,'#7ab648');box(g,x-26,y-22+b,52,6,1,'#e0483c');box(g,x-26,y-17+b,52,11,[3,3,9,9],'#d9a75a','#120a0d',3)}}
function drawRook(g){
 if(R.inv>0&&R.stun<=0&&Math.sin(t*50)>.3)return;const a=R.at,s=Math.sin(R.ph),x=R.x-cam,y=fy(R.z);let P={phase:R.ph,stride:R.mv?.9:0,lean:R.mv?.1:.03,arms:R.mv?[[-.8*s+.3,1],[.8*s+.1,1]]:[[.6+Math.sin(t*4)*.05,1.5],[.3,1.6]],mood:'calm'};
 if(R.atk==='hit'){const k=a<.07?0:a<.17?1:.4,f=R.combo===2;P={...P,stride:0,lean:.1+k*.14,mood:'grit',arms:f?[[.3,1.7],[lerp(-.5,1.6,k),.05]]:[[lerp(-.4,1.58,k),.02],[.4,1.7]]}}
 if(R.atk==='slam'){const u=a<.24;P={...P,stride:0,air:u,lift:u?Math.sin(a/.24*Math.PI)*78:0,lean:u?-.15:.85,crouch:u?0:.7,arms:u?[[2.8,.2],[2.6,.2]]:[[1.5,-.2],[1.3,-.1]],mood:'yell'}}
 if(R.atk==='charge')P={...P,stride:1,lean:.45,arms:[[1.2,-.5],[-1,.9]],mood:'yell'};
 if(R.atk==='stomp'){const u=a<.3;P={...P,stride:0,air:u,lift:u?Math.sin(a/.3*Math.PI)*95:0,crouch:u?0:.4,arms:[[u?2.6:1.2,.2],[u?-2.6:-1.2,-.2]],mood:'yell'}}
 if(R.atk==='super'){const k=Math.sin(a*31);P={...P,stride:.7,lean:.25,arms:[[1.5+k*.35,.05],[1.5-k*.35,.05]],mood:'yell'}}
 if(R.stun>0)P={...P,stride:0,lean:-.3,arms:[[1.9,.9],[-.8,-.3]],mood:'ouch'};if(G.st==='down')P={...P,crouch:.95,lean:-.2,arms:[[.6,.3],[-.5,-.3]],mood:'ouch'};if(G.st==='done')P={...P,stride:0,lean:0,arms:[[2.7,.15],[-.2,.4]],mood:'happy'};
 if(R.atk==='super'||R.atk==='charge'){g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=6;g.lineCap='round';for(let i=0;i<6;i++){const q=(t*700+i*47)%70;g.beginPath();g.moveTo(x-R.dir*(58+q),y-24-i*31);g.lineTo(x-R.dir*(130+q),y-24-i*31);g.stroke()}}
 if(R.atk==='super'){K.guy(g,x-R.dir*70,y-26,.95,LOOK.gurty,P,R.dir);K.guy(g,x-R.dir*64,y+22,1.02,LOOK.roberts,P,R.dir)}
 K.guy(g,x,y,1,LOOK.rook,{...P,hold:G.st==='down'?null:A.pillow(1.25)},R.dir);
 if(R.atk==='charge'||R.atk==='super'){g.strokeStyle='#ffd86b';g.lineWidth=8;g.globalAlpha=.85;g.beginPath();g.ellipse(x+R.dir*12,y-96,86,108,0,R.dir>0?-1:Math.PI-1,R.dir>0?1:Math.PI+1);g.stroke();g.globalAlpha=1}
}
function drawFoe(g,f){
 const x=f.x-cam,y=fy(f.z),wd=f.st==='wind',sh=wd?Math.sin(t*60)*2.5:0,ko=f.st==='ko',dn=f.st==='down',roll=ko||dn?clamp((f.lift/60)+(dn&&f.lift<=0?1.4:ko&&f.lift<=0?1.55:.5),0,1.6)*-f.dir:0;if(ko&&f.t<.35&&!f.d.boss&&Math.sin(t*60)>0)return;
 const P={phase:f.ph,lift:f.lift+(dn||ko?f.d.sz*18:0),roll};
 if(f.look){const w=Math.sin(f.ph*1.3),Q={phase:f.ph*1.3,stride:f.st==='walk'||f.st==='in'?.8:0,lean:.1,lift:f.lift,arms:[[w*.5+.5,1],[-w*.7,.9]],mood:'happy',hold:A.pillow()};let dir=f.dir;
  if(wd)Object.assign(Q,{lean:-.15,arms:[[2.8,.3],[-.5,.4]],mood:'grit'});if(f.st==='act')Object.assign(Q,{air:f.lift>12,lean:.3,arms:[[1.5,.1],[-.9,-.3]],mood:'yell'});if(f.st==='hurt')Object.assign(Q,{lean:-.3,arms:[[1.9,.8],[-.8,-.3]],mood:'ouch'});if(dn)Object.assign(Q,{crouch:.95,lean:-.25,arms:[[.8,.5],[-.7,-.4]],mood:'ouch'});
  if(ko){dir=Math.sign(f.vx)||1;Object.assign(Q,{stride:.95,lean:.12,arms:[[2.7+w*.2,.2],[-.5,.6]],mood:'happy',hold:null,lift:0})}K.guy(g,x+sh,y,.96,LOOK[f.look],Q,dir)}
 if(f.k==='bird'){const big=f.k==='bird';K.rooster(g,x+sh,y,f.d.sz*(f.st==='act'&&f.mv==='rush'?1.05:1),{...P,flap:f.st==='act'||wd,stride:f.st==='walk'||f.st==='act'?1:.1,phase:f.mv==='rush'&&f.st==='act'?f.ph*3:f.ph},f.dir,big?'#fbf8f0':'#d98c2b',big?'#c8281e':'#1d3b2a')}
 if(f.k==='m')A.mopbot(g,x+sh,y,f,roll);
 if(f.k==='vend'){g.save();g.translate(x+sh,y);oval(g,0,0,70,10,'rgba(0,0,0,.3)');g.translate(0,-f.lift);g.rotate(ko?Math.min(1.45,(1.9-f.t)*2)*-f.dir:Math.sin(f.ph)*(f.st==='walk'?.06:.01));prop.vending(g,0,0,f.d.sz,{c:f.fl>0?'#ff8a7d':'#c8281e'});const m=f.hp<f.d.hp*.5;for(const o of[-26,8]){poly(g,[[o-14,-178],[o+16,-168-(o>0?14:-4)],[o+12,-142],[o-12,-142]],'#fff','#120a0d',4);oval(g,o+f.dir*5,-154,5,6,m?'#e0483c':'#141414')}g.beginPath();g.moveTo(-42,-48);for(let i=0;i<=6;i++)g.lineTo(-42+i*10.5,-48+(i%2?13:0));g.strokeStyle='#fff';g.lineWidth=5;g.stroke();for(const s of[-1,1])K.limb(g,[s*60,-120,s*88,-96+Math.sin(f.ph*2+s)*12,s*(f.st==='act'?104:76),f.st==='act'?-150:-58],11,'#8b979b');g.restore()}
 if(f.k==='chief')A.chief(g,x+sh,y,f);
 if(f.fl>0&&!f.d.boss){oval(g,x,y-(f.look?110:46)-f.lift,26,26,'rgba(255,255,255,.55)')}
 if(wd){g.font='38px "Archivo Black",Impact,sans-serif';g.textAlign='center';g.lineWidth=8;g.strokeStyle='#120a0d';const yy=y-({r:215,c:215,m:150,vend:255,bird:245,chief:240}[f.k]);g.strokeText('!',x,yy);g.fillStyle='#ffd86b';g.fillText('!',x,yy)}
}

}
