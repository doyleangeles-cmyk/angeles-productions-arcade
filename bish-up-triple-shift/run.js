/* RUN: get down the hall. Late never ends the shift, it makes the next call worse. */
{
const{clamp,lerp,rnd,pick,held,edge,fx,sfx,prop,box,LOOK,WING,say}=K,{S}=G;
const PX=()=>K.view.W*.2,HALF={frame:16,door:26,gurney:74,wet:46,vend:58,nurse:70,coffee:34,donut:34,loose:52};
const wood=['#b98a55','#8f6437','#e2bd86','#6d4a27'],metal=['#c9d3d6','#8b979b','#e9f2f2','#2a9d9a'];
let sc,n,x,v,y,vy,crouch,sh,cd,stun,slip,boost,plow,buf,ph,mood,obs,len,clock,arrived,rt;
const top=()=>450+n*20+(boost>0?120:0)+(plow>0?90:0);
function layout(){
 obs=[];len=sc.len;let at=900;const add=(k,dx=0,o={})=>obs.push({k,x:at+dx,...o});
 const pats=[['frame',5],['gurney',3],['wet',3],['door',n>0?2.5:1.5],['frame+gurney',n>1?3:0],['wet+frame',n>2?3:0],['frame+frame',n>1?2:0],['nurse',n>0?1.6:0],['vend',n>2?1.2:0],['gurney+frame+door',n>3?2.5:0],['roll',n>0?2.4:1.2],['door+gurney',n>0?2:0],['wet+door',n>1?2:0],['gurney+wet',n>1?1.6:0],['frame+door+gurney',n>2?2.2:0],['wet+frame+gurney',n>4?2.2:0],['frame+vend',n>3?1.4:0]],sum=pats.reduce((a,p)=>a+p[1],0);let last='';
 if(n===0)for(const k of['frame','gurney','door','wet']){add(k);at+=700}
 while(at<len-650){let r=rnd(sum),p;for(p of pats)if((r-=p[1])<0)break;if(p[0]===last)continue;last=p[0];const gap=405+n*10,ks=p[0].split('+');if(p[0]==='roll'){at+=170;add('gurney',0,{roll:1})}else ks.forEach((k,i)=>add(k,i*gap));at+=(ks.length-1)*gap+rnd(415,575)-n*6;
  if(Math.random()<.2)add('coffee',-200,{hi:Math.random()<.5});else if(Math.random()<.2)add('donut',-200,{hi:true,c:pick(['#f28bb4','#5a3a22','#e8c07a','#c94f6d'])})}
 obs=obs.filter(o=>!/coffee|donut/.test(o.k)||!obs.some(q=>q!==o&&!/coffee|donut/.test(q.k)&&Math.abs(q.x-o.x)<170));
 for(const o of obs)if(o.k==='nurse')o.l=Math.random()<.6?'nurse':'pct';
 // whoever got past him at the last door is in this hallway
 S.out.forEach((k,i)=>obs.push({k:'loose',who:k,x:1100+(i+.5)*(len-1900)/S.out.length,ph:rnd(6)}))}
const good=(o,t)=>{if(o.ok)return;o.ok=1;G.gain(7);fx.word(PX()+20,K.view.H-300,t,'#9ff0b5',24)};
function hitOb(o,gy){
 const px=PX(),k=o.k;
 if(k==='loose'){if(y>70)return;o.hit=o.gone=1;S.out.splice(S.out.indexOf(o.who),1);S.caught++;G.gain(14);sfx.hit();sfx.coin();fx.word(px+70,gy-240,'GOT YOU','#9ff0b5',42);return}
 if(k==='coffee'||k==='donut'){if(Math.abs(y+80-(o.hi?150:40))<(crouch>.5?70:105)){o.hit=o.gone=1;sfx.coin();if(k==='coffee'){boost=2.4;fx.word(px+40,gy-210,'COFFEE!','#ffd86b')}else{G.heal(90);fx.word(px+40,gy-210,'+HEALTH','#9ff0b5')}}return}
 if(plow>0){o.hit=1;if(k==='nurse')return;o.smash=1;sfx.smash();fx.shake(6);fx.burst(px+150,gy-80,16,k==='gurney'?metal:wood,{v:420,vx:300,floor:gy+12});return}
 if(k==='nurse'){if(sh>0){o.hit=o.fly=1;G.charge('nurse',px+70,gy-190);sfx.bad();v*=.6;fx.burst(px+80,gy-130,14,['#fff','#f3f1e8','#d9e4e2'],{v:300,up:260,r:9,floor:gy+12});fx.word(px+90,gy-235,'SORRY!','#fff',36)}return}
 if(k==='wet'){if(y<6){o.hit=1;slip=.85;sfx.slip();fx.word(px+30,gy-220,'WHOOPS','#8fe3ff')}else good(o,'DRY SOCKS');return}
 if(k==='gurney'&&y>50){good(o,'NICE');return}
 if(k==='frame'&&(o.ok||held.down&&y<4&&slip<=0)){good(o,'CLEAN');return}
 o.hit=1;
 if(sh>0){o.smash=1;G.charge(k,px+90,gy-230);sfx.smash();fx.shake(k==='vend'?16:11);if(k==='vend')fx.burst(px+70,gy-90,34,['#c8281e','#5ad1ff','#f2c230','#7cc96b','#f28bb4'],{v:520,vx:260,floor:gy+12});else fx.burst(px+60,gy-(k==='gurney'?50:170),24,k==='gurney'?metal:wood,{v:430,vx:300,floor:gy+12});return}
 if(k==='frame'){stun=.55;v*=.12;G.charge('dent',px+70,gy-250);sfx.bonk();fx.shake(9);fx.word(px+10,gy-275,pick(['BONK','DONK','CLONK']),'#fff',56);fx.burst(px+20,gy-190,8,wood,{v:200,floor:gy+12});G.hurt(100);if(Math.random()<.4)say('rook','Mind your heads. Actually, mind MY head, I keep hitting the door frame.',3);return}
 if(k==='gurney'){stun=.4;v*=.25;o.push=1;sfx.hit();fx.shake(6);fx.word(px+20,gy-220,'OOF','#fff',44);G.hurt(80);return}
 stun=.7;v=0;o.push=1;sfx.bonk();fx.shake(8);fx.word(px+20,gy-240,k==='vend'?'CLUNK':'SPLAT','#fff',50);G.hurt(80)}
G.MODES.run={
 enter(s){sc=s;n=s.lv;x=0;v=80;y=vy=crouch=sh=cd=stun=slip=boost=plow=buf=ph=rt=0;mood='calm';arrived=false;layout();clock=len/((450+n*20)*.86)+2.2},
 chip:()=>clock>0?['Clock',clock.toFixed(1),clock<5]:['Late',Math.abs(clock).toFixed(1),true],
 crew(){if(arrived)return false;plow=4;sfx.charge();say('gurty','Faster than a speeding gurney.',2);return true},
 update(dt){
  const gy=K.view.H-86;
  if(G.st==='down'){v*=.9;x+=v*dt;return}
  if(arrived){v=Math.max(0,v-900*dt);x+=v*dt;ph+=v*dt*.026;crouch*=.8;y=Math.max(0,y-400*dt);return}
  rt+=dt;clock-=dt;cd-=dt;boost-=dt;plow-=dt;buf-=dt;if(edge.up||edge.b)buf=.13;mood='calm';
  if(stun>0){stun-=dt;mood='ouch'}else{v+=(top()-v)*.95*dt;if(plow>0)v+=(top()-v)*2*dt;if(v>top()*.88)mood='grit'}
  if(slip>0){slip-=dt;mood='yell'}if(sh>0){sh-=dt;mood='yell'}
  if(y<=0&&buf>0&&stun<=0&&slip<=0){vy=690;y=1;buf=0;sfx.jump()}
  if(y>0){vy-=(held.down?4200:1900)*dt;y+=vy*dt;if(y<=0){y=vy=0;sfx.land();fx.shake(3)}}
  if(edge.a&&cd<=0&&stun<=0&&slip<=0){sh=.5;cd=1.35;v=Math.max(v,260);sfx.charge()}
  crouch=lerp(crouch,held.down&&y<=0&&slip<=0?1:0,.32);
  const go=v*(sh>0?1.22:1),p0=ph;x+=go*dt;ph+=go*dt*.026;if(y<=0&&slip<=0&&Math.floor(p0/Math.PI)!==Math.floor(ph/Math.PI))sfx.step();
  for(const o of obs){const d=o.x-x;if(o.roll&&!o.hit&&!o.ok&&d<760&&d>-40){o.x-=(105+n*8)*dt;if(!o.w){o.w=1;sfx.slip()}}if(o.push&&o.k==='gurney'&&d<HALF.gurney+40)o.x+=go*dt*1.6;if(o.k==='nurse'&&d<330&&d>-200)o.t=(o.t||0)+dt;if(o.k==='loose'&&!o.hit&&d<620&&d>-60){o.x+=170*dt;o.ph+=dt*11}
   if(!o.hit&&Math.abs(d)<HALF[o.k]+(o.k==='frame'?10:18)+(plow>0&&!/loose|coffee|donut/.test(o.k)?130:0))hitOb(o,gy);if(G.st!=='play')return}
  if(x>=len){arrived=true;S.seen+=CROWD.spots(0,len,{seed:n*3+sc.w+1,gap:215}).length;G.done(2.2);if(clock>0){S.early=Math.min(30,Math.round(clock*2));fx.word(K.view.W/2,gy-290,'ON TIME','#9ff0b5',58)}else{S.late=true;fx.word(K.view.W/2,gy-290,'LATE','#ff9a8d',58)}}
 },
 draw(g,W,H){
  const gy=H-86,wall=gy-26,cam=x-W*.2,th=WING[sc.w],X=q=>q-cam;K.hall(g,cam,W,H,wall,th,{seed:n*50+sc.w});
  const ex=X(len+190);if(ex<W+300){K.hang(g,ex-40,wall-284,sc.to,th.x);const o={};A.doorArt(g,ex+40,gy,o,th)}
  const S0=G.st==='card'?0:rt;if(sc.chase||S0<3.2&&!arrived)A.chief(g,sc.chase?W*.8+Math.sin(rt*2)*W*.05+(arrived?400:0):PX()+300+S0*S0*110,gy,{ph:K.time*16,st:'walk',lift:0,fl:0,k2:0,t:1,dir:1});
  CROWD.draw(g,cam,W,wall+9,{seed:n*3+sc.w+1,gap:215,see:PX(),skip:q=>q>len+60||obs.some(o=>!o.gone&&/frame|door|vend/.test(o.k)&&Math.abs(o.x-q)<62)});
  const back=obs.filter(o=>X(o.x)>-260&&X(o.x)<W+260);
  for(const o of back)if(o.k==='wet'){prop.wet(g,X(o.x),gy+4,100);prop.sign(g,X(o.x)-(o.hit?-90:62),gy-(o.hit?2:4),o.hit?1.4:0)}
  for(const o of back){const q=X(o.x);
   if(o.k==='gurney'){prop.gurney(g,q+(o.smash?200:0),gy+4);if(o.roll&&!o.hit&&!o.ok&&q<W+40){g.strokeStyle='rgba(20,20,20,.45)';g.lineWidth=4;g.lineCap='round';for(let i=0;i<3;i++){const z=(K.time*300+i*30)%50;g.beginPath();g.moveTo(q+76+z,gy-14-i*22);g.lineTo(q+104+z,gy-14-i*22);g.stroke()}label(g,q,gy-112,'RUNAWAY')}}
   if(o.k==='nurse'){const t=o.t||0,dod=clamp(t*3,0,1);if(o.fly)K.guy(g,q,gy-20,.93,LOOK[o.l],{lift:Math.abs(Math.sin(K.time*12))*14,mood:'yell',arms:[[2.6,.2],[-2.6,-.2]]},-1);else K.guy(g,q,gy+lerp(2,-20,dod),lerp(1,.93,dod),LOOK[o.l],{phase:t*10,stride:dod<1&&t>0?.8:0,arms:dod>.5?[[2.4,.5],[-2.4,-.5]]:[[.8,1.2],[.6,1.3]],mood:dod>.5?'yell':'calm'},-1)}
   if(!o.gone&&o.k==='coffee')prop.coffee(g,q,gy-(o.hi?140:20),K.time);if(!o.gone&&o.k==='donut')prop.donut(g,q,gy-150,K.time,o.c);
   if(o.k==='loose'&&!o.gone){{const s=Math.sin(o.ph);K.guy(g,q,gy,1,LOOK[o.who]||LOOK.gown,{phase:o.ph,stride:.9,lean:.15,arms:[[s+.2,1],[-s+.2,1]],mood:'happy'})}label(g,q,gy-222,'CATCH')}
   if(o.k==='frame')A.frameArt(g,q,gy,o,th,H,1,false);if(o.k==='door')A.doorArt(g,q,gy,o,th);if(o.k==='vend'&&!o.smash)prop.vending(g,q,gy+6,1.12,{});
   if(n===0&&!o.hit&&q>W*.24){const need={frame:'DUCK',gurney:'JUMP',wet:'JUMP',door:'SHOULDER'}[o.k];if(need&&obs.find(z=>z.k===o.k&&z.x>x-10)===o)label(g,q,gy-(o.k==='frame'?112:o.k==='door'?205:118),need)}}
  const run=clamp(v/260,0,1)*(y>0?0:1),s=Math.sin(ph),P={phase:ph,stride:run,crouch,lift:y,air:y>0,lean:.05+clamp(v/500,0,1)*.13,mood,arms:[[-.95*s*run+.2,.9],[.95*s*run-.1,.9]]};
  if(sh>0)Object.assign(P,{lean:.42,arms:[[1.25,-.6],[-1,.9]],tilt:.1});if(y>0)P.arms=[[1.7,.6],[-1.5,-.4]];
  if(slip>0)Object.assign(P,{lean:-.35+Math.sin(slip*16)*.2,stride:.7,phase:slip*26,arms:[[2.5+Math.sin(slip*30)*.5,.2],[-2.4+Math.cos(slip*28)*.5,-.2]]});
  if(stun>0)Object.assign(P,{lean:-.22,stride:0,arms:[[2.3,1.4],[-.3,.4]],tilt:-.25});if(arrived)Object.assign(P,{stride:clamp(v/200,0,1),arms:v<40?[[2.7,.2],[-.2,.4]]:P.arms,mood:'happy'});
  if(G.st==='down')Object.assign(P,{crouch:.95,lean:-.2,stride:0,arms:[[.6,.3],[-.5,-.3]],mood:'ouch'});
  if(!arrived&&(v>top()*.9&&y<=0||sh>0)){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=4;g.lineCap='round';for(let i=0;i<5;i++){const q=(K.time*900+i*137)%260;g.beginPath();g.moveTo(PX()-50-q,gy-30-i*34);g.lineTo(PX()-110-q,gy-30-i*34);g.stroke()}}
  if(plow>0){K.guy(g,PX()+118,gy+6,1,LOOK.gurty,{phase:ph,stride:1,lean:.3,arms:[[1.3,.1],[1.1,.2]]});prop.gurney(g,PX()+222,gy+8)}
  K.guy(g,PX(),gy+6,1,LOOK.rook,P);
  if(sh>0){g.strokeStyle='#fff';g.lineWidth=7;g.globalAlpha=.75;g.beginPath();g.arc(PX()-10,gy-92,104,-.85,.75);g.stroke();g.globalAlpha=1}
  fx.draw(g)},
 get dbg(){return{x,v,y,obs,len,clock,sh,cd,slip,stun,plow}}
};
function label(g,q,yy,t){g.font='24px "Archivo Black",Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';const w=g.measureText(t).width+26;box(g,q-w/2,yy-20,w,40,10,'#141414','#e7b94a',3);g.fillStyle='#fff';g.fillText(t,q,yy+1)}
}
