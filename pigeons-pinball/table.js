/* Pigeon's Pinball: the table, the physics and the rules. No drawing in here.
   x runs right, z runs toward the player, one unit is about two inches. */
const CX=-.35,R=.27,G=20,VMAX=33,UP=-14; 
const MAXB=6; // most balls on the table
// UP: how far the top of the table moved when it grew a second level
const {sin,cos,abs,min,max,PI,hypot,floor,sqrt,random,exp,pow,sign,round,atan2}=Math;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,pick=a=>a[random()*a.length|0],sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const segs=[],posts=[],walls=[];
/* wall: a run of points. o.c neon colour, o.e bounce */
function wall(pts,o={}){walls.push({pts,...o});for(let i=0;i<pts.length-1;i++)segs.push({a:pts[i],b:pts[i+1],e:o.e??.45,w:o.w??.07,k:o.k||0,id:o.id});}
const u=(x,z)=>[CX+x,z],mirror=f=>{f(1);f(-1)};
{ // outside walls, the big arch, the plunger lane
 const arch=[];for(let i=0;i<=40;i++){const a=i/40*PI;arch.push([5*cos(a),UP-5-5*sin(a)]);}
 wall([[5,10.4],[5,UP-5]],{c:'gold'});wall(arch,{c:'gold'});wall([[-5,UP-5],[-5,8.1],[-1.62,10.6]],{c:'gold'});
 wall([[4.3,UP-4.7],[4.3,8.1]],{c:'gold'});wall([[4.3,8.1],[.92,10.6]],{c:'gold'});
 mirror(s=>{
  wall([u(3.85*s,4.3),u(3.85*s,6.55),u(1.98*s,7.62)],{c:'teal',e:.3});             // inlane guide
  const cap=[];for(let i=0;i<=8;i++){const a=i/8*PI;cap.push(u((2.15+.8*cos(a))*s,-2.6-.8*sin(a)));}
  wall([u(1.35*s,-.95),...cap.reverse(),u(2.95*s,-.95)],{c:s>0?'orange':'pink'});   // ramp housing
  // upstairs: the shelf that feeds the top flippers, with a lane outside it for boosted balls
  wall([u(3.2*s,-12.6),u(3.2*s,-12.2),u(1.98*s,-10.95)],{c:'teal',e:.25});wall([u(3.2*s,-12.6),u(3.2*s,-9.7),u(1.98*s,-10.35)],{c:s>0?'orange':'pink',e:.3});
  // slingshot: two dead sides and one live one
  wall([u(3.05*s,3.95),u(3.05*s,5.85),u(1.98*s,6.5)],{c:'pink',e:.35});
  wall([u(3.05*s,3.95),u(1.98*s,6.5)],{c:'pink',k:11,id:s>0?'slR':'slL',e:.5,sling:1});
 });
}
{ // half-pipe housing, the lane posts under the Civic, the back of the arcade hole
 const c=[];for(let i=0;i<=8;i++){const a=PI-i/8*PI;c.push(u(-.35+.72*cos(a),-15.1-.72*sin(a)));}wall([u(-1.07,-13.7),...c,u(.37,-13.7)],{c:'teal'});
 for(const x of[-2.25,-.75,.75,2.25])wall([u(x+.13,-19.24),u(x,-18.35)],{c:'gold',e:.3}); // tops lean a hair, so a ball can't balance on a post
 const k=[];for(let i=0;i<=6;i++){const a=PI*1.02-i/6*PI*.86;k.push(u(-2.95+.66*cos(a),-15.3-.66*sin(a)));}wall(k,{c:'pink',e:.1});
}
const bumpers=[{x:CX-2.5,z:-6.9,r:.72},{x:CX-1.3,z:-7.9,r:.72},{x:CX-1.45,z:-5.6,r:.72},{x:CX+1.2,z:-16.0,r:.66},{x:CX+2.62,z:-15.7,r:.66},{x:CX+1.95,z:-14.3,r:.66}].map((b,i)=>({...b,i,hit:0,k:13}));
/* the unholy Civic, parked nose first at the top of the table */
const statue={x:CX,z:UP-7.75,r:.95,hit:0},CAR=[-9.0,-8.3,-7.5].map(z=>({x:CX,z:UP+z,r:.72}));
const targets=[['V',-1,.7],['T',-1,2.1],['E',1,.7],['C',1,2.1]].map(([ch,s,z],i)=>({ch,s,z,i,lit:0,hit:0,x:CX+4.62*s}));
/* upstairs banks: three sixes on the left, the millennium on the right */
const drops=[['6',-1,-16.7],["6",-1,-15.5],["6",-1,-14.3],['Y',1,-16.7],["2",1,-15.5],["K",1,-14.3]].map(([ch,s,z],i)=>({ch,s,z,i,bank:s<0?'six':'y2k',lit:0,hit:0,x:CX+4.62*s})),allT=[...targets,...drops];
const disc={x:CX+1.95,z:-6.6,r:1.12,a:0,w:5,on:0},brake={x:CX,z:2.55,f:0};
const lanes=['N','O','S'].map((ch,i)=>({ch,i,x:CX+(i-1)*1.5,z:-18.75,lit:0,hit:0}));
for(const t of allT)segs.push({a:[t.x,t.z-.5],b:[t.x,t.z+.5],e:.3,w:.06,tg:t,k:0});
const saucer={id:'sc',x:CX,z:-1.35,r:.42,ball:null,t:0,cool:0},arcade={id:'ar',x:CX-2.95,z:-15.3,r:.42,ball:null,t:0,cool:0},holes=[saucer,arcade];
const flips=[[-1,7.75],[1,7.75],[-1,-10.6],[1,-10.6]].map(([s,z])=>({s,x:CX+1.9*s,z,len:1.52,a:.5,rest:.5,up:-.5,w:0,on:0,r:.17}));
/* wireform rails: fast balls leave the table and ride one of these */
function rail(id,pts){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(CX+p[0],p[2],p[1])),false,'catmullrom',.5),n=160,L=c.getLength(),P=[];for(let i=0;i<=n;i++){const q=c.getPointAt(i/n);P.push([q.x,q.y,q.z]);}return{id,mx:pts[0][0],mz:pts[0][1],curve:c,L,P,n,at(s){const f=clamp(s/L)*n,i=min(n-1,floor(f)),t=f-i,a=P[i],b=P[i+1];return[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t),(b[1]-a[1])*n/L,(b[2]-a[2])*n/L];}};}
const rails={
 hp:rail('hp',[[-.35,-13.6,.27],[-.35,-15.0,.95],[-.5,-16.8,2.0],[-1.7,-18.0,2.55],[-3.2,-17.5,2.6],[-3.95,-15.9,2.2],[-3.55,-14.2,1.4],[-2.9,-13.0,.65],[-2.72,-12.5,.27]]),
 lr:rail('lr',[[-2.15,-1.1,.27],[-2.15,-2.6,.95],[-2.5,-4.9,2.0],[-3.0,-6.7,2.6],[-3.75,-7.35,2.75],[-4.4,-6.5,2.65],[-4.55,-3.6,2.2],[-4.4,0,1.65],[-4.05,3,1.05],[-3.5,4.7,.55],[-3.45,5.35,.27]]),
 rr:rail('rr',[[2.15,-1.1,.27],[2.15,-2.6,.95],[2.45,-4.9,2.1],[2.85,-6.9,3.0],[3.55,-7.85,3.25],[4.35,-7.3,3.2],[4.4,-6.2,3.05],[3.6,-5.6,2.85],[2.95,-6.3,2.7],[3.35,-7.3,2.55],[4.25,-7.0,2.45],[4.6,-5.4,2.3],[4.55,-3.6,2.1],[4.4,0,1.65],[4.05,3,1.05],[3.5,4.7,.55],[3.45,5.35,.27]])};
const SHOT={lo:{n:'DRIVE-THRU',x:-3.85,z:.05,c:'#3a8bff'},lr:{n:'THE 99',x:-2.15,z:.3,c:'#ff2fa0'},sc:{n:'GARAGE',x:0,z:.05,c:'#ffd257'},rr:{n:'THE 178',x:2.15,z:.3,c:'#ff4a1c'},ro:{n:'DRAG STRIP',x:3.85,z:.05,c:'#5dff5a'}};
const SID=Object.keys(SHOT);SHOT.hp={n:'HALF-PIPE',x:-.35,z:-12.2,c:'#2ad8ff'};SHOT.ar={n:'THE ARCADE',x:-2.1,z:-13.5,c:'#5dff5a'};

/* ---------- events go out to the drawing, the dots and the band ---------- */
const listeners=[];const emit=(k,...a)=>{for(const f of listeners)f(k,...a)};
let balls=[],donuts=[],runner=null,T=0;
const newBall=(x=4.65,z=8.9,vx=0,vz=0)=>({x,z,y:R,vx,vz,lane:x>4.3&&z>UP-5,rail:null,wd:0,wx:x,wz:z,wn:0,fx:x,fz:z,spin:[0,0],gold:0});
const inLane=()=>balls.find(b=>b.lane&&b.z>7.6&&hypot(b.vx,b.vz)<1.2);

/* ---------- physics ---------- */
function bounce(b,nx,nz,e,k){const vn=b.vx*nx+b.vz*nz;if(vn>=0)return 0;b.vx-=(1+e)*vn*nx;b.vz-=(1+e)*vn*nz;if(k&&vn<-1.6){b.vx+=nx*k;b.vz+=nz*k;}return -vn;}
function hitSeg(b,s,h){const[ax,az]=s.a,[bx,bz]=s.b,dx=bx-ax,dz=bz-az,t=clamp(((b.x-ax)*dx+(b.z-az)*dz)/(dx*dx+dz*dz)),px=ax+dx*t,pz=az+dz*t,qx=b.x-px,qz=b.z-pz,d=hypot(qx,qz),r=R+s.w;if(d>=r||d<1e-6)return;
 const nx=qx/d,nz=qz/d;b.x=px+nx*r;b.z=pz+nz*r;const v=bounce(b,nx,nz,s.e,s.k);if(v>1.6){if(s.id)emit('sling',s.id,b);else if(s.tg){s.tg.hit=1;onTarget(s.tg,b);}else if(v>4)emit('wall',v,b);}}
function hitCirc(b,c,e,k){const qx=b.x-c.x,qz=b.z-c.z,d=hypot(qx,qz),r=R+c.r;if(d>=r)return 0;const nx=d?qx/d:0,nz=d?qz/d:1;b.x=c.x+nx*r;b.z=c.z+nz*r;return bounce(b,nx,nz,e,k);}
function hitFlip(b,f){const dx=-f.s*cos(f.a),dz=sin(f.a),t=clamp((b.x-f.x)*dx+(b.z-f.z)*dz,0,f.len),px=f.x+dx*t,pz=f.z+dz*t,qx=b.x-px,qz=b.z-pz,d=hypot(qx,qz),r=R+mix(.2,.13,t/f.len);if(d>=r||d<1e-6)return;
 const nx=qx/d,nz=qz/d;b.x=px+nx*r;b.z=pz+nz*r;const sx=f.s*sin(f.a)*t*f.w,sz=cos(f.a)*t*f.w;b.vx-=sx;b.vz-=sz;bounce(b,nx,nz,abs(f.w)>1?.38:.28,0);b.vx+=sx;b.vz+=sz;}
function gateSeg(b){if(b.lane)return;hitSeg(b,GATE)}
const GATE={a:[4.3,UP-4.75],b:[5,UP-5.35],e:.3,w:.05,k:0};
function moveBall(b,h){
 if(b.mag>0){b.mag-=h;const q=b.mg;b.x+=(q.x-b.x)*h*14;b.z+=(q.z-b.z)*h*14;b.y=q.y;if(b.mag<=0){b.hold=0;b.y=R;b.vx=q.vx;b.vz=q.vz;b.x=q.x;b.z=q.z;emit('magoff',b,q.k);}return;}
 if(b.hold)return;
 if(b.rail){const r=b.rail,q=r.p.at(r.s);r.v+=(G*.5*q[4]-6.5*q[3]-r.v*.05)*h;if(r.s>r.p.L*.5)r.v=max(r.v,7);r.s+=r.v*h;const n=r.p.at(r.s);b.x=n[0];b.y=n[1];b.z=n[2];b.vx=0;b.vz=r.v*n[4];
  if(!r.done&&r.s>r.p.L*.42){r.done=1;onShot(r.p.id,b);}
  if(r.s<=0){b.rail=null;b.y=R;b.z=r.p.mz+.15;b.vz=max(3,-r.v*.8);b.vx=0;b.cool=.35;}
  if(r.s>=r.p.L){b.rail=null;b.y=R;b.vz=6;b.vx=0;emit('drop',b);}return;}
 b.vz+=G*h;const dr=1-.06*h;b.vx*=dr;b.vz*=dr;const sp=hypot(b.vx,b.vz);if(sp>VMAX&&!b.lane){b.vx*=VMAX/sp;b.vz*=VMAX/sp;}
 if(b.nos){if(b.z<-13.4||b.vz>-4)b.nos=0;else{b.vx=0;b.x+=(CX+b.nos-b.x)*h*14;}}
 const oz=b.z;b.x+=b.vx*h;b.z+=b.vz*h;b.cool=max(0,(b.cool||0)-h);
 if(b.lane&&b.z<UP-5.7)b.lane=false;if(b.lane&&b.z>8.9){b.z=8.9;if(b.vz>0)b.vz*=-.25;if(abs(b.vz)<1)b.vz=0;}
 for(const s of segs){const X=b.x,Z=b.z;if(X<min(s.a[0],s.b[0])-.5||X>max(s.a[0],s.b[0])+.5||Z<min(s.a[1],s.b[1])-.5||Z>max(s.a[1],s.b[1])+.5)continue;hitSeg(b,s,h);}
 gateSeg(b);for(const f of flips)if(abs(b.z-f.z)<2.4)hitFlip(b,f);
 for(const c of bumpers){const v=hitCirc(b,c,.55,c.k);if(v>.8){c.hit=1;onBumper(c,b);}}
 for(const c of CAR){const v=hitCirc(b,c,.6,4);if(v>1&&statue.hit<.7){statue.hit=1;onStatue(b);}}
 if(runner&&runner.up){const v=hitCirc(b,runner,.5,5);if(v>.5)onRunner(b);}
 for(let i=donuts.length;i--;){const d=donuts[i];if(hypot(b.x-d.x,b.z-d.z)<.62){donuts.splice(i,1);onDonut(d,b);}}
 // ramp mouths
 const ux=b.x-CX;if(!b.cool&&b.vz<-3)for(const id in rails){const q=rails[id];if(abs(ux-q.mx)<.72&&b.z<q.mz-.05&&b.z>q.mz-1.2){if(id==='hp'&&b.low)b.needle=1;b.rail={p:rails[id],s:.05,v:min(26,-b.vz*1.0)};emit('ramp',id,b);break;}}
 if(b.z>5)b.low=1;else if(b.z<-9.5&&b.vz>0)b.low=0;
 // orbits
 if(oz>=-2.4&&b.z<-2.4&&b.vz<-4){if(ux<-3.05)onShot('lo',b);else if(ux>3.05&&!b.lane&&b.x<4.3)onShot('ro',b);}
 if(abs(ux)>3.05&&b.x<4.3&&(oz>-3)!==(b.z>-3))emit('spin',abs(b.vz),b,ux<0?0:1);
 // nitrous: an orbit shot gets fired up to the second level
 if(abs(ux)>2.9&&b.x<4.3&&oz>-4.5&&b.z<=-4.5&&b.vz<-2){b.vz=-32;b.vx=0;b.nos=ux<0?-4.0:3.9;emit('nos',b,ux<0?0:1);if(S.state==='play')add(2000,b);}
 // the compact disc drags the ball round with it
 {const dx=b.x-disc.x,dz=b.z-disc.z,d=hypot(dx,dz);if(d<disc.r){const k=h*5;b.vx+=(-dz*disc.w*1.5-b.vx)*k;b.vz+=(dx*disc.w*1.5-b.vz)*k-G*h*.5;if(!b.cd){b.cd=1;onDisc(b);}}else if(d>disc.r+.5)b.cd=0;}
 // handbrake: a magnet in the dash, one catch per charge. airbag: kicks a ball back out of the left outlane
 if(S.state==='play'&&oz<2.3&&b.z>=2.3&&b.vz>9&&abs(ux)<.62&&S.brake){S.brake=0;const d=random()<.5?-1:1;grab(b,'brake',1,CX,2.5,.3,d*3.1,3);say('HANDBRAKE!','THE DASH CAUGHT IT',{t:1.5});}
 if(S.state==='play'&&oz<7&&b.z>=7&&ux<-3.7&&S.bag){S.bag=0;b.vz=-31;b.nos=-4.28;emit('bag',b);say('AIRBAG!','BACK IN THE GAME',{t:1.5});}
 // letters under the Civic
 if((oz<-18.75)!==(b.z<-18.75))for(const l of lanes)if(abs(b.x-l.x)<.72)onLane(l,b);
 for(const c of holes)if(!c.ball&&c.cool<=0&&hypot(b.x-c.x,b.z-c.z)<(c===arcade?.56:.38)&&hypot(b.vx,b.vz)<(c===arcade?22:b.vz>0?27:15)){c.ball=b;c.t=.9;b.hold=1;b.x=c.x;b.z=c.z;b.y=.06;b.vx=b.vz=0;onShot(c.id,b);break;}
}
const grab=(b,k,t,x,z,y,vx,vz)=>{b.hold=1;b.mag=t;b.mg={k,x,z,y,vx,vz};b.vx=b.vz=0;b.nos=0;emit('mag',b,k);};
/* ---------- ball search: a real table hunts for a lost ball, so does this one ----------
   A ball counts as lost when it stays within a ball's width of one spot (jitter included).
   Not lost: waiting in the plunger lane, held by a hole or the magnet, or cradled on a
   raised flipper. Stage one pops the coils and jolts it, stage two shakes harder (a ball
   stuck on a wireform gets backed out the way it came in), stage three calls it lost and
   serves a fresh ball to the plunger lane — never a drain, score and ball count untouched. */
function ballSearch(dt){
 if(S.state!=='play')return;
 for(let i=balls.length-1;i>=0;i--){const b=balls[i];
  const cradled=!b.rail&&flips.some(f=>f.on&&hypot(b.x-f.x,b.z-f.z)<2);
  if(b.lane||b.hold||cradled){b.wd=0;b.wn=0;b.wx=b.x;b.wz=b.z;continue;}
  if(b.wn&&hypot(b.x-b.fx,b.z-b.fz)>2.2){b.wn=0;b.wd=0;} // knocked well clear of the spot: back in play, stand down
  if(hypot(b.x-b.wx,b.z-b.wz)>.45){b.wx=b.x;b.wz=b.z;b.wd=0;continue;} // moved on: re-anchor, but the stage stands — a slow creep can't shake the search off
  b.wd+=dt;if(b.wd<(b.wn?2.5:3))continue;
  b.wd=0;b.wn++;if(b.wn===1){b.fx=b.x;b.fz=b.z;}
  if(b.wn===1){
   say('BALL SEARCH','POPPING THE COILS',{t:1.8});emit('nudge');
   for(const c of bumpers)if(hypot(b.x-c.x,b.z-c.z)<2.6)emit('bumper',c,b);
   emit('sling',b.x<CX?'slL':'slR',b);
   if(b.rail)b.rail.v=max(b.rail.v,9);
   else{b.vx+=(random()-.5)*6;b.vz-=5.5+random()*3;}
  }else if(b.wn===2){
   say('BALL SEARCH','STILL LOOKING',{t:1.8});emit('nudge');
   if(b.rail)b.rail.v=-11;
   else{b.vx+=(random()<.5?-1:1)*7;b.vz-=10;}
  }else{
   say('BALL SEARCH','FRESH BALL. ON THE HOUSE',{t:2.2});emit('nudge');
   balls.splice(i,1);
   if(!balls.length){balls.push(newBall());emit('serve');}
  }
 }
}
let acc=0;const H=1/480;
function physics(dt){
 acc+=min(dt,.05);while(acc>=H){acc-=H;
  for(const f of flips){const to=f.on?f.up:f.rest,sp=f.on?20:11,o=f.a;f.a=f.on?max(to,f.a-sp*H):min(to,f.a+sp*H);f.w=(f.a-o)/H;}
  for(const c of holes){if(c.cool>0)c.cool-=H;if(c.ball&&(c.t-=H)<=0){const b=c.ball;c.ball=null;c.cool=.8;b.hold=0;b.y=R;if(c===arcade){b.vx=1.3+random()*.8;b.vz=7;}else{b.vx=(random()<.5?-1:1)*2.4;b.vz=8;}emit('kick',b);}}
  disc.a+=disc.w*H;for(const b of balls)moveBall(b,H);
  for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){const a=balls[i],b=balls[j];if(a.rail||b.rail||a.hold||b.hold)continue;const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz);if(d<2*R&&d>1e-6){const nx=dx/d,nz=dz/d,o=(2*R-d)/2;a.x-=nx*o;a.z-=nz*o;b.x+=nx*o;b.z+=nz*o;const v=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;if(v<0){const J=v*.95;a.vx+=J*nx;a.vz+=J*nz;b.vx-=J*nx;b.vz-=J*nz;if(v<-3)emit('click',b);}}}
  if(runner){runner.t+=H;runner.stun=max(0,runner.stun-H);runner.up=runner.stun<=0;if(runner.up){runner.ph+=H*1.05;const ox=runner.x;runner.x=CX+2.35*sin(runner.ph);runner.dir=sign(runner.x-ox)||1;}}
 }
 for(let i=balls.length;i--;)if(balls[i].z>10.4&&!balls[i].lane){const b=balls[i];balls.splice(i,1);onDrain(b);}
 for(const b of balls)if(!(abs(b.x)<6&&b.z>UP-11)){Object.assign(b,newBall(0,-7));b.lane=false;}
 ballSearch(dt);
}

/* ---------- rules ---------- */
const CODES=[
 {id:'green',name:'SEAGULL HEIST',say:'HE TOOK YOUR SANDWICH. GET HIM!',c:'#ffe14a',time:40,goal:3,go(){runner={x:CX,z:1.35,r:.46,t:0,ph:0,stun:0,up:1,dir:1};},end(){runner=null;}},
 {id:'brown',name:'EXORCIVIC',say:'SHOOT THE FREEWAYS. CAST IT OUT!',c:'#ff3a1c',time:45,goal:3,shots:['lr','rr']},
 {id:'blue',name:'BE KIND REWIND',say:'BUMPERS REWIND THE TAPE!',c:'#4ad8ff',time:40,goal:18},
 {id:'moon',name:'MIDNIGHT RUN',say:'LIGHTS OFF. CHASE THE LIT LANE!',c:'#b06aff',time:50,goal:4,shots:['lo','lr','sc','rr','ro']},
 {id:'donut',name:'LUNCH BREAK',say:'CODE 7! GRAB 8 SANDWICHES!',c:'#ffb04a',time:50,goal:8,go(){for(let i=0;i<8;i++){const a=i/8*PI*2;donuts.push({x:CX+2.15*cos(a),z:2.4+1.75*sin(a),k:i});}},end(){donuts=[];}},
 {id:'gray',name:'DIAL-UP',say:'HIT V-T-E-C BEFORE MOM PICKS UP!',c:'#5dff5a',time:50,goal:4,go(){for(const t of targets)t.lit=0;}}];
const DONUTS=['PB AND J','THE BLT','TURKEY CLUB','GAS STATION TUNA','GRILLED CHEESE','THE BOLOGNA','MEATBALL SUB','MYSTERY MEAT'];
const COMBO=['','','RAD!','TUBULAR!','GNARLY!','DA BOMB!','ALL THAT AND A BAG OF CHIPS!'];
/* routes: hit these shots back to back. [name, shots, points] */
const ROUTES=[['THE 900',['hp','hp','hp'],120000],['GRAND THEFT CIVIC',['lr','rr','sc'],100000],['FIGURE EIGHT',['lr','rr','lr'],90000],['MALL RATS',['lo','hp','ar'],120000],['KICKFLIP',['hp','hp'],40000],['ROAD TRIP',['lr','rr'],30000],['RUSH HOUR',['rr','lr'],30000],['MISSED THE EXIT',['lr','lr'],25000],['CRUISE CONTROL',['rr','rr'],25000],['DROP IN',['lo','hp'],35000],['EXTREME SPORTS',['ro','hp'],35000],['SKIPPED SCHOOL',['lo','ar'],35000],['LAST QUARTER',['hp','ar'],40000],['FULL LAP',['lo','ro'],30000],['PARALLEL PARK',['lr','sc'],30000],['VALET',['rr','sc'],30000]].map(([n,s,v],i)=>({n,s,v,i}));
/* the gearbox: points open the next gear, ramming the Civic drops the clutch. [score, balls in play] */
const GEARS=[[0,1],[200000,2],[750000,3],[2000000,3],[4500000,4],[9000000,6]],ORD=['','FIRST','SECOND','THIRD','FOURTH','FIFTH','SIXTH'];
const gearAt=g=>g<GEARS.length?GEARS[g][0]:GEARS[5][0]+(g-5)*9000000; // score that opens gear g+1
const boost=()=>S.shift?1:clamp((S.score-gearAt(S.gear-1))/(gearAt(S.gear)-gearAt(S.gear-1)));
const WIN=7; // seconds to link the next shot
const ARCADE=[['INSERT QUARTER',10000],['CONTINUE SCREEN',12000],['BLEW IN THE SLOT',15000],['TICKETS FOR AN ERASER',9000],['ATE YOUR TOKEN',6660],['MASHED BOTH BUTTONS',14000]];
const LOOT=[['BLEW ON THE CARTRIDGE',8000],['NO LATE FEES',5000],['FRESH MIXTAPE',10000],['SLAP BRACELET',4000],['Y2K COMPLIANT',19990],['POCKET FULL OF TOKENS',12000],['SIDE PONYTAIL',7000],['FOOD COURT FRIES',6000],['PARACHUTE PANTS',9000],['GLOVEBOX CD BINDER',11000],['GLOW STARS ON THE CEILING',8800],['PAGER SAYS 07734',7734],['VIRTUAL PET SURVIVED',15000],['TAPED IT OFF THE RADIO',9500]];
const OUCH=['PSYCH!','AS IF!','TALK TO THE HAND','WIPEOUT!','TOTAL BUMMER','NOT!','GAG ME WITH A SPOON'];
const S={state:'attract',score:0,ball:1,save:0,mult:1,called:0,calledAll:0,streak:0,proph:null,ready:false,code:null,done:{},bump:0,next:null,combo:0,comboT:0,extra:0,multi:0,jack:0,tilt:0,wizard:0,got:[],cheat:0,gear:1,shift:0,trail:[],routes:[],coins:0,six:0,y2k:0,skill:0,balls:3,brake:0,bag:0};
let crew=[],best=0;try{crew=JSON.parse(localStorage.getItem('cbp-crew')||'[]').filter(i=>i>=0&&i<CREW.length);best=+localStorage.getItem('cbp-best')||0;}catch(e){}
const keep=()=>{try{localStorage.setItem('cbp-crew',JSON.stringify(crew));localStorage.setItem('cbp-best',best);}catch(e){}};
const say=(...a)=>emit('say',...a);
function add(n,b,big){n=round(n*S.mult*(S.code&&S.code.id==='moon'?3:1)*(S.wizard?3:1)*(S.y2k>0?2:1)/10)*10;S.score+=n;emit('score',n,b,big);if(S.state==='play'&&!S.shift&&S.score>=gearAt(S.gear)){S.shift=1;emit('shift');say(S.gear<6?ORD[S.gear+1]+' GEAR':'REDLINE','RAM THE CIVIC FOR MULTIBALL',{face:12,t:3,fx:'rays'});}return n;}
const cast=['PAGER SAYS...','DISPATCH: GO TO...','911 PAGE:','MIXTAPE SIDE B:','NEXT EXIT:'];
function predict(){let id;do id=pick(SID);while(id==='sc'||S.proph&&id===S.proph.id);S.proph={id,t:30};emit('predict',id);say(pick(cast),SHOT[id].n,{face:12,t:2.4});}
function nextGuard(){const left=CREW.map((_,i)=>i).filter(i=>!crew.includes(i));S.next=left.length?pick(left):random()*32|0;}
function start(){Object.assign(S,{state:'play',score:0,ball:1,mult:1,called:0,calledAll:0,streak:0,proph:null,ready:false,code:null,done:{},bump:0,combo:0,comboT:0,extra:0,multi:0,jack:0,tilt:0,wizard:0,got:[],gear:1,shift:0,trail:[],routes:[],coins:0,six:0,y2k:0,skill:0});for(const t of allT)t.lit=0;for(const l of lanes)l.lit=0;emit('heads');runner=null;donuts=[];balls=[];for(const c of holes)c.ball=null;nextGuard();serve();emit('start');if(S.cheat){S.balls=4;say('EXTRA LIFE','CHEATERS NEVER WIN. PSYCH!',{t:2.4,fx:'burst'});}else S.balls=3;}
function serve(){S.brake=S.bag=1;disc.w=5;S.save=18;S.tilt=0;S.skill=1;S.sk=random()*3|0;balls.push(newBall());emit('serve');if(!S.proph)predict();}
function plunge(p){const b=balls.find(b=>b.lane&&b.z>7.6);if(!b)return;b.vz=-(38.5+6*clamp(p));b.z-=.05;emit('plunge',p);}
function onShot(id,b){
 if(S.state!=='play')return;if(S.comboT<=0)S.trail=[];S.combo=S.comboT>0?min(6,S.combo+(S.trail[S.trail.length-1]===id?0:1)):1;S.comboT=WIN;const c=S.combo;S.trail.push(id);
 let n=add(id==='sc'?3000:rails[id]?5000*c:2500*c,b,1);emit('shot',id,b,c);
 if(S.wizard||S.multi){if(id!=='sc'){S.jack++;const su=id==='hp'||id==='ar',j=add(25000*(S.wizard?2:1)*(su?3:1),b,1);say(su?'SUPER JACKPOT!':pick(['JACKPOT!','HIGH SCORE!','COWABUNGA!','BOO-YAH!']),j,{fx:'burst',t:1.5});emit('jackpot',b);}}
 else if(S.proph&&S.proph.id===id){S.streak++;S.called++;S.calledAll++;b.gold=2.5;const v=add(20000*S.streak,b,1);emit('called',b,id);
  if(S.called>=2&&!S.code&&!S.ready){S.ready=true;S.called=0;say('SENT IT!','PULL INTO THE GARAGE',{face:12,t:2.6,fx:'rays'});}else say('SENT IT!',v,{face:12,t:1.8,fx:'rays'});S.proph=null;S.pt=2.4;}
 else if(c>1&&!ROUTES.some(r=>fits(r)))say(COMBO[min(6,c)],n,{t:1.2});
 if(id==='hp'&&b.needle){b.needle=0;b.low=0;say('THREADED THE NEEDLE',add(150000,b,1),{face:12,t:2.4,fx:'rays'});emit('route',null,b,1);}
 route(b);
 if(S.code){const k=S.code;if(k.shots&&k.shots.includes(id)&&k.id!=='moon')progress(b);if(k.id==='moon'&&S.moon===id){progress(b);S.moon=pick(SID.filter(x=>x!==id));}}
 if(id==='sc'){saucer.t=1.0;if(!S.code&&S.ready&&!S.multi){saucer.t=2.6;S.ready=false;beginCode();}else if(!S.code&&!S.multi){const m=pick(LOOT);say(m[0],add(m[1],b),{face:12,t:1.8});}}
 if(id==='ar'){arcade.t=1.1;S.coins++;if(S.coins>=3&&!S.multi&&!S.wizard){S.coins=0;arcade.t=1.8;multi(3,'PLAYER 2 HAS ENTERED','ARCADE MULTIBALL',b);}else if(!S.multi){const m=pick(ARCADE);add(m[1],b);say(m[0],S.coins<3?'TOKEN '+S.coins+' OF 3':'ARCADE MULTIBALL IS WAITING',{t:1.8});}}
}
const fits=r=>{const t=S.trail,k=r.s.length;return t.length>=k&&r.s.every((x,i)=>x===t[t.length-k+i]);};
/* named routes pay more, and every fourth new one is an extra life */
function route(b){const r=ROUTES.find(fits);if(!r)return;const fresh=!S.routes.includes(r.i);if(fresh)S.routes.push(r.i);if(r.s.length>2)S.trail=[S.trail.pop()];const v=add(r.v*(fresh?2:.3),b,1),n=S.routes.length;emit('route',r,b,fresh);say(r.n,v,{t:2,fx:'burst'});
 if(fresh&&n===ROUTES.length)say('EVERY COMBO FOUND',add(1000000,b,1),{face:12,t:3,fx:'rays'});else if(fresh&&n%4===0){S.balls++;emit('life',b);say('EXTRA LIFE',n+' OF '+ROUTES.length+' COMBOS',{face:12,t:2.4,fx:'rays'});}}
const SCR=['WICKA WICKA','SKIPS LIKE 1996','TRACK 666','BURNED YOU A COPY'];
function onDisc(b){if(S.state!=='play')return;disc.w=-disc.w;add(3000,b);emit('disc',b);if(random()<.35)say(pick(SCR),null,{t:1.1});}
/* from the top of the stairs, straight through the gap and up the ramp */
function onLane(l,b){if(S.state!=='play')return;l.hit=1;if(S.skill){S.skill=0;if(l.i===S.sk)say('SKILL SHOT',add(40000,b,1),{t:1.8,fx:'burst'});}
 add(1000,b);emit('lane',l,b);if(!l.lit){l.lit=1;if(lanes.every(l=>l.lit)){for(const q of lanes)q.lit=0;S.mult=min(8,S.mult+1);add(15000,b,1);const re=!S.bag;S.bag=1;emit('nosfull',b);say(re?'NEW AIRBAG':'N-O-S','ALL SCORES X'+S.mult,{t:2,fx:'burst'});}}}
/* pressing a flipper moves the lit letters over, like it always did */
function shiftLanes(d){const a=lanes.map(l=>l.lit);lanes.forEach((l,i)=>l.lit=a[(i-d+3)%3]);if(S.skill)S.sk=(S.sk+d+3)%3;}
function onDrop(t,b){add(2000,b);emit('target',t,b);if(t.lit)return;t.lit=1;const B=drops.filter(q=>q.bank===t.bank);if(!B.every(q=>q.lit))return;for(const q of B)q.lit=0;S.brake=1;
 if(t.bank==='six'){S.six=22;emit('six',b);say('SPEAK OF THE DEVIL','THE CIVIC PAYS 66,600 A HIT',{t:2.8,fx:'siren',c:'#ff3a1c'});}else{S.y2k=22;emit('y2k',b);say('Y2K BUG','EVERYTHING SCORES DOUBLE',{t:2.8,fx:'siren',c:'#5dff5a'});}}
/* fill the table up to n balls, out from under the Civic */
function multi(n,a,sub,b){S.multi=1;S.save=max(S.save,15);const k=clamp(n-balls.length,1,MAXB-balls.length);for(let i=0;i<k;i++)setTimeout(()=>{if(S.state==='play'&&balls.length<MAXB){const q=newBall(CX+(i%2?1.5:-1.5),UP-6.3,0,2);q.lane=false;balls.push(q);}},500+i*650);emit('multi',b);say(a,sub,{t:3,fx:'siren'});}
function dropClutch(b){S.shift=0;S.gear++;const g=S.gear,n=GEARS[min(5,g-1)][1];multi(n,g<=6?ORD[g]+' GEAR':'REDLINE',n+' BALLS. EVERY SHOT IS A JACKPOT',b);emit('gear',g);}
function beginCode(){const left=CODES.filter(c=>!S.done[c.id]);if(!left.length){wizard();return;}const k={...pick(left),n:0};k.left=k.time;S.code=k;S.moon=pick(SID);k.go&&k.go();S.save=max(S.save,7);emit('code',k);say(k.name,k.say,{t:3,fx:'siren',c:k.c});}
function progress(b){const k=S.code;k.n++;add(10000,b,1);emit('prog',k,b);if(k.n>=k.goal){S.done[k.id]=1;S.code=null;k.end&&k.end();const v=add(75000+25000*Object.keys(S.done).length,b,1);S.mult=min(6,S.mult+1);emit('codewin',k,b);say(k.name,'CLEARED!  '+fmt(v),{t:2.8,fx:'burst'});S.pt=3;if(Object.keys(S.done).length>=CODES.length){S.ready=true;say('THE CIVIC IS AWAKE','PULL INTO THE GARAGE',{face:12,t:3,fx:'rays'});}}else say(k.goal-k.n+' TO GO',k.name,{t:1.1});}
function failCode(){const k=S.code;S.code=null;k.end&&k.end();emit('codefail',k);say(pick(OUCH),'YOU SNOOZE, YOU LOSE',{t:2});S.pt=2.5;}
function wizard(){S.wizard=1;S.done={};S.save=20;for(let i=0;i<3;i++)setTimeout(()=>{if(S.state==='play'&&balls.length<MAXB)balls.push(newBall(CX+(i-1)*1.5,UP-6.3,(i-1)*2,2)),balls[balls.length-1].lane=false;},700+i*600);emit('wizard');say('UNHOLY CIVIC','666 HORSEPOWER. ALL JACKPOTS X3',{face:12,t:4,fx:'rays'});}
function multiball(b){multi(3,'VTEC KICKED IN','EVERY SHOT IS A JACKPOT',b);}
function onTarget(t,b){if(S.state!=='play')return;if(t.bank){onDrop(t,b);return;}add(1500,b);emit('target',t,b);if(S.code&&S.code.id==='gray'){if(!t.lit){t.lit=1;progress(b);}if(!S.code)for(const q of targets)q.lit=0;return;}
 if(!t.lit){t.lit=1;if(targets.every(t=>t.lit)){for(const q of targets)q.lit=0;if(S.multi||S.wizard)say('VTEC AGAIN, YO',add(50000,b,1),{t:1.6,fx:'burst'});else multiball(b);}}}
function onBumper(c,b){if(S.state!=='play')return;S.bump++;add(500,b);emit('bumper',c,b);if(S.code&&S.code.id==='blue')progressQuiet(b);
 if(S.bump%9===0){const g=S.next,isNew=!crew.includes(g);if(isNew){crew.push(g);keep();}S.got.push(g);const v=add(isNew?15000:7500,b,1);emit('guard',g,isNew,b);say(CREW[g].name,crew.length>=32&&isNew?'FULL CREW ON DUTY!':isNew?'CLOCKED IN '+crew.length+'/32':'BACK ON DUTY',{face:g,t:2.4,quote:CREW[g].q});nextGuard();}}
function progressQuiet(b){const k=S.code;if(k.n+1>=k.goal)progress(b);else{k.n++;add(1500,b);emit('prog',k,b);}}
function onStatue(b){if(S.state!=='play')return;emit('statue',b);if(S.shift&&!S.multi&&!S.wizard){dropClutch(b);return;}if(S.six>0){say('666',add(66600,b,1),{t:1.1,fx:'burst'});return;}add(1000,b);if(!b.mag&&random()<.34){grab(b,'bite',1.1,CX,UP-6.0,.75,(random()<.5?-1:1)*(3+random()*5),7);say(pick(['IT BIT THE BALL','POSSESSED!','NOM NOM NOM']),null,{face:12,t:1.3});return;}if(random()<.3)say(pick(['WATCH THE PAINT!','THAT WILL BUFF OUT','CHECK ENGINE','IT ONLY BURNS SOULS','NOT THE BODY KIT!','LOWERED INTO HELL','STILL GETS 40 MPG','LEGIT']),null,{face:12,t:1.3});}
function onRunner(b){runner.stun=1.6;emit('runner',b);progress(b);}
function onDonut(d,b){emit('donut',d,b);say(DONUTS[d.k],'PIGEON GOT HIS LUNCH BACK',{face:12,t:1.1});if(S.code&&S.code.id==='donut')progress(b);}
function onDrain(b){if(S.state!=='play')return;
 if(balls.length){if(S.save>0){relaunch();return;}if(balls.length===1&&(S.multi||S.wizard)){S.multi=0;S.wizard=0;emit('multiend');say('VTEC KICKED OUT',null,{t:1.4});S.pt=1.5;}return;}
 if(S.save>0){say('CONTINUE?','INSERT COIN... JUST KIDDING',{t:1.6});emit('saved');relaunch();return;}
 emit('drain');S.multi=S.wizard=0;S.streak=0;if(S.code)failCode();S.state='between';S.bt=3.1;const bonus=(S.bump*300+S.calledAll*2500+S.got.length*4000+S.routes.length*10000)*S.mult;S.score+=bonus;S.y2k=S.six=0;S.trail=[];S.comboT=0;say(pick(OUCH),'BONUS '+fmt(bonus),{t:3});}
function relaunch(){const n=newBall();balls.push(n);setTimeout(()=>{if(n.lane)plungeBall(n);},700);emit('serve');}
const plungeBall=n=>{if(balls.includes(n)&&n.lane){n.vz=-(39+random()*5);emit('plunge',.5);}};
const fmt=n=>round(n).toString().replace(/\B(?=(\d{3})+$)/g,',');
function nudge(){if(S.state!=='play')return;S.tilt+=1;if(S.tilt>4){say('NO TILTING','THIS IS A LEASE',{t:1.4});S.tilt=4;return;}for(const b of balls)if(!b.lane&&!b.rail&&!b.hold){b.vx+=(random()<.5?-1:1)*2.2;b.vz-=3;}emit('nudge');}
function rules(dt){T+=dt;S.comboT=max(0,S.comboT-dt);S.six=max(0,S.six-dt);if(S.y2k>0&&(S.y2k-=dt)<=0)emit('y2kend');for(const l of lanes)l.hit=max(0,l.hit-dt*3);S.tilt=max(0,S.tilt-dt*.4);for(const b of bumpers)b.hit=max(0,b.hit-dt*4);statue.hit=max(0,statue.hit-dt*2.4);for(const t of allT)t.hit=max(0,t.hit-dt*5);for(const b of balls)b.gold=max(0,b.gold-dt);
 if(S.state==='between'&&(S.bt-=dt)<=0){if(S.ball>=S.balls)over();else{S.ball++;S.mult=1+Object.keys(S.done).length;S.state='play';serve();say('BALL '+S.ball,null,{t:1.2});}}
 if(S.state!=='play')return;const live=balls.some(b=>!b.lane);if(live)S.save=max(0,S.save-dt);
 if(S.code){if(live&&!saucer.ball&&!arcade.ball){S.code.left-=dt;if(S.code.left<=0)failCode();}}
 else if(S.proph){if(live)S.proph.t-=dt;if(S.proph.t<=0){S.proph=null;S.streak=0;S.pt=1.2;}}
 else if(!S.multi&&!S.wizard&&!S.ready){S.pt=(S.pt||0)-dt;if(S.pt<=0&&live)predict();}}
function over(){S.state='over';const rec=S.score>best;if(rec)best=S.score;keep();emit('over',rec);}
