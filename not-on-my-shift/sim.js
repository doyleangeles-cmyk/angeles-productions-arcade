/* Not On My Shift: the rules. One step = 1/60 second. x runs left (hallway) to right (ambulance bay); the door is x = 0. */
const EDGE=16.5,ARENA=13.2,ESC=5;
const S={on:false,E:[],G:[],F:[],I:[],shots:[],me:null,bu:null,wave:0,fr:0,stop:0,shake:0};
/* z is depth: up on the stick walks to the wall, down walks to the camera */
const ZT=-3.7,ZB=4.6,near=(a,b)=>Math.abs(a.x-b.x),deep=(a,b)=>Math.abs((a.z||0)-(b.z||0));
const EV={};/* hooks filled in by view and menus */
const ev=(k,...a)=>EV[k]&&EV[k](...a);
const every={};const line=(k,gap=240)=>{if((every.cb||0)>S.fr)return;every.cb=S.fr+gap;ev('cast',pick(CB[k]))};

class Guard{
 constructor(id,x,ai){const R=ROSTER[id];this.id=id;this.def=byId[id];this.name=this.def.name;this.max=this.hp=Math.round(R.hp/10);this.sp=R.sp;this.pw=R.pw;this.rch=(R.reach||1)*(.8+.2*this.def.h);this.x=x;this.z=.3;this.y=0;this.vy=0;this.vx=0;this.f=1;this.st='idle';this.t=0;this.seq='';this.win=0;this.q=[];this.inv=0;this.ai=ai;this.guard=1;this.life=ai?60*15:1e9;this.up={};this.pans=0;this.ph=0}
 has(k){return(this.up[k]||0)>0}
 start(k,dn){let key;if(dn){key=k;this.seq=''}else{this.seq=(this.seq.length>=3?'':this.seq)+k;key=this.seq}const m=this.mv=MV[key];this.mk=key;this.st='atk';this.t=0;this.hit=new Set();this.spin=0;this.fired=0;
  /* swing at whoever is closest, even if he snuck behind you */
  let best=null,bd=6;for(const e of S.E){if(e.st==='flee'||e.st==='gone')continue;const d=near(e,this)+deep(e,this)*1.3+(Math.sign(e.x-this.x)===this.f?0:.9)+(e.st==='down'?3:0);if(d<bd){bd=d;best=e}}if(Math.abs(this.ix)>.35&&!(best&&bd<3&&Math.abs(this.iz)>Math.abs(this.ix)))this.f=Math.sign(this.ix);else if(best&&near(best,this)>.3)this.f=Math.sign(best.x-this.x);this.tg=best;/* slide into his lane so close calls connect */this.zt=best&&near(best,this)<m.rng+1.2&&deep(best,this)<2.7?best.z:null;
  if(m.hop)this.vy=m.key==='upper'?9:8;SFX.whoosh(m.big?1.5:.8);if(m.key==='slide')SFX.squeak()}
 /* every tap waits its turn, so mashing three buttons gives a three-hit combo */
 push(i){if(i.P||i.K){/* both buttons together */if(this.st==='atk'&&this.seq.length===1&&this.t<4&&!this.q.length&&this.mk!==(i.P?'P':'K')){this.start(Math.abs(this.ix)>.4?'DK':'DP',1);return}this.q.push({k:i.P?'P':'K',t:34,d:i.d});if(this.q.length>2)this.q.shift()}}
 step(i){this.ph+=1/60;for(const k in this.up)if(this.up[k]>0){this.up[k]-=1/60;if(this.up[k]<=0)ev('upEnd',k)}if(this.inv>0)this.inv--;this.life--;
  const hs=this.has('coffee')?1.45:1;this.ix=i.x;this.iz=i.z||0;this.push(i);for(const b of this.q)b.t--;while(this.q.length&&this.q[0].t<0)this.q.shift();
  if(this.has('burrito')&&S.fr%46===0)this.fart();
  if(this.y>0||this.vy>0){this.y+=this.vy/60;this.vy-=.7*1.05;if(this.y<=0){this.y=0;this.vy=0}}
  this.x+=this.vx/60;this.vx*=.86;
  if(this.st==='hit'){if(--this.t<=0)this.st='idle'}
  else if(this.st==='ko'){this.t++}
  else if(this.st==='atk'){const m=this.mv,rate=hs*(.72+.28*this.sp);this.t+=rate;const t=this.t;if(m.dash&&t>m.s-3&&t<m.s+m.a)this.x+=this.f*m.dash/60*rate;if(this.zt!=null)this.z+=clamp((this.zt-this.z)*.2,-.24,.24);if(m.spin&&t>m.s-6)this.spin=Math.min(1,(t-m.s+6)/(m.a+10));
   if(t>=m.s&&t<m.s+m.a+rate)this.strike(m);
   if(t>=m.s+m.a+1&&this.q.length&&!m.big&&this.seq.length<3&&this.seq){const b=this.q.shift();this.start(b.k,b.d)}
   else if(t>=m.s+m.a+m.r){this.st='idle';this.spin=0;this.win=this.seq.length<3?30:0;if(!this.win)this.seq=''}}
  if(this.st==='idle'||this.st==='walk'||this.st==='duck'){if(this.win>0&&--this.win===0)this.seq='';
   if(this.q.length){const b=this.q.shift();this.start(b.k,b.d)}
   else if(i.x||i.z){this.st='walk';if(Math.abs(i.x)>.2)this.f=Math.sign(i.x);const v=8.6*(.62+.38*this.sp)*hs/60;this.x+=i.x*v;this.z+=(i.z||0)*v*.78}else this.st='idle'}
  this.x=clamp(this.x,-ARENA,ARENA);this.z=clamp(this.z,ZT,ZB)}
 strike(m){S.fz=this.z;const zr=m.quake?4.6:m.wave?3.2:m.both?2.6:m.big?2.1:1.65;const pw=this.pw*(this.has('rage')?2:1)*(this.ai?.8:1),rng=m.rng*this.rch*(this.has('rage')?1.15:1);if(!this.fired){this.fired=1;
   if(m.quake){ev('quake',this.x+this.f*1.5,m.c);S.shake=1;SFX.boom()}if(m.wave)ev('shock',this.x+this.f*2,this.f,m.c);
   if(this.pans>0&&this.mk.at(-1)==='P'){this.pans--;S.shots.push({z:this.z,x:this.x+this.f*1.5,y:4.2,vx:this.f*21,vy:5,by:this,h:new Set()});SFX.splat();if(!this.pans)ev('upEnd','bedpan')}}
  const L=S.E.filter(e=>!this.hit.has(e)&&e.st!=='flee'&&e.st!=='gone'&&!(e.st==='down'&&!m.quake)&&e.y<(m.vy>12||e.st==='fly'?7.5:5)).filter(e=>{const d=(e.x-this.x)*this.f;if(deep(e,this)>zr+(e.D.boss?.6:0))return false;return Math.abs(d)<(m.both?rng*.9:0)||d>-.7&&d<rng+(e.D.boss?.6:0)}).sort((a,b)=>near(a,this)-near(b,this));
  const n=m.big||m.both||m.wave?99:2;for(const e of L.slice(0,n)){if(this.hit.size>=n)break;this.hit.add(e);this.land(e,m,pw)}
  /* wild swings can clip the good guys: paperwork */
  if(!this.ai&&!this.hit.size&&this.t>m.s+m.a-1&&!this.hrd){const q=S.F.find(q=>!q.held&&q.k!=='gurney'&&deep(q,this)<1&&!(q.oops>0)&&(q.x-this.x)*this.f>-.4&&(q.x-this.x)*this.f<rng*.62);if(q){this.hrd=1;q.oops=150;q.vx=this.f*3;S.hr++;S.cash=Math.max(0,S.cash-100);SFX.bad();ev('word',q.x,6.6,'HR WRITE-UP −$100','#ff8a7a',26);ev('bub',q,pick(['EXCUSE ME?!','I do your SCHEDULE!','That’s an incident report!']));line('hr',60)}}if(this.t>m.s+m.a)this.hrd=0}
 land(e,m,pw){let d=m.d*pw*rnd(.92,1.08),kb=m.kb,vy=m.vy||0;const c={x:(e.x*.6+this.x*.4),y:({jab:4.4,cross:4.4,hook:4.4,upper:4.6,lk:2.4,hk:4.2,knee:2.9,sweep:.6,slide:.8,cast:3.4,over:3,jk:3.4}[m.key]||3.4)+e.y*.7};
  const front=Math.sign(this.x-e.x)===e.f;if(e.sh>0&&front&&!m.wave&&!m.quake){const kick=this.mk.at(-1)==='K';e.sh-=kick?(m.big?3:1):(m.big?2:0);if(e.sh>0){SFX.block();ev('spark',c.x,c.y,'block');S.stop=3;e.x+=this.f*(kick?.7:.15);if(!kick)ev('word',e.x,6.8,'TRY KICKING IT','#d5dde0',22);return}e.sh=0;SFX.smash();ev('shield',e);ev('word',e.x,6.8,'SHIELD BUSTED','#ffd257',32);d+=6;m={...m,dz:80}}
  S.combo++;S.comboT=95;if(S.combo>S.best)S.best=S.combo;if(!this.ai)S.meter=Math.min(100,S.meter+(m.big?6:2.2));
  const boss=e.D.boss;if(boss){kb*=.35;vy*=m.big?.45:0;if(!m.big&&e.st==='atk')e.arm=1}else if(e.D.ice&&!m.big&&e.st==='atk'&&e.t>FOEC[e.c].h[e.i].s-15)e.arm=1;
  hurt(e,d,{kb:kb*Math.sign(m.both&&!m.dash?(e.x-this.x)||this.f:this.f),vy,dz:m.dz,big:m.big,src:this,at:c,arm:e.arm&&!m.big});e.arm=0;
  S.stop=Math.max(S.stop,m.big?8:m.d>8?4:2);S.shake=Math.max(S.shake,m.big?.75:.2);(m.big?SFX.heavy():SFX.hit(.7+m.d/16));if(m.dz||m.key==='knee'&&m.big)SFX.squeal();ev('spark',c.x,c.y,m.big?'big':'hit',m.c);
  if(m.big&&this.hit.size===1){ev('combo',this.mk,m,this);if(Math.random()<.35)line(S.combo>7?'combo':'big')}else if(!m.big&&this.seq.length===2)ev('small',this.mk,m,this);
  if(this.has('zap')&&!m.zz){const o=S.E.filter(q=>q!==e&&near(q,e)+deep(q,e)<8&&!/flee|gone|down/.test(q.st)).sort((a,b)=>near(a,e)-near(b,e)).slice(0,2);let p=e;for(const q of o){ev('bolt',p.x,3.2+p.y,q.x,3.2+q.y);hurt(q,9*pw,{kb:3*this.f,dz:40,src:this,at:{x:q.x,y:3}});p=q}SFX.zap()}}
 fart(){SFX.fart();S.fz=this.z;ev('fart',this.x-this.f*1.1,this.f);line('fart',900);for(const e of S.E)if(Math.hypot(near(e,this),deep(e,this))<5.6&&!/flee|gone|fly|down/.test(e.st))hurt(e,5,{kb:4*Math.sign(e.x-this.x||1),dz:70,src:this,at:{x:e.x,y:4},gas:1})}
 take(d,o={}){if(this.inv>0||this.st==='ko'||!S.on)return false;if(this.has('rage'))d*=.6;if(this.ai){d*=.5}S.fz=this.z;if(!this.ai)S.hurtBy=(S.hurtBy||0)+d;this.hp-=d;ev('num',this.x,5.6,d,'#ff6a5a');this.st='hit';this.t=o.stun||13;this.q=[];this.seq='';this.spin=0;this.vx=o.kb||0;this.inv=o.stun?o.stun+36:46;SFX.hit(1.1);S.shake=Math.max(S.shake,.45);if(!this.ai){S.combo=0;ev('ouch')}if(this.hp<=0){this.hp=0;this.st='ko';this.t=0;ev('down',this)}return true}
}
function hurt(e,d,o){if(/flee|gone/.test(e.st))return;const was=e.st;S.fz=e.z;e.hp-=d;e.fl=1;ev('num',o.at.x+rnd(-.4,.4),o.at.y+1.4,d,o.big?'#ffd257':'#fff',o.big);
 if(e.grab){const q=e.grab;q.held=null;e.grab=null;q.safe=200;S.saves++;S.cash+=150;S.meter=Math.min(100,S.meter+12);ev('word',q.x,7.4,'RESCUED +$150','#7dffb0',32);ev('bub',q,pick(['My HERO! Oh my god!','I have a SHIFT, you ding-dong!','That man owes me a scrunchie!']));line('save',60);SFX.level()}
 if(e.hp<=0){const f=o.kb||(e.x>o.src.x?6:-6);e.vx=clamp(f*1.1,-26,26)||6;if(Math.abs(e.vx)<5)e.vx=5*Math.sign(e.vx);e.vy=Math.max(o.vy||0,8);e.st='fly';e.t=0;e.y=Math.max(e.y,.1);if(!e.dead){e.dead=1;score(e)}else{S.cash+=25;ev('word',e.x,e.y+5.5,'JUGGLE +$25','#c08cff',24)}return}
 if(was==='fly'||o.vy>3){e.vx=o.kb;e.vy=was==='fly'?Math.max(o.vy||0,8):o.vy;e.st='fly';e.t=0;e.y=Math.max(e.y,.1);return}
 if(o.arm)return;e.vx=(o.kb||0)*1.6;if(o.dz){e.st='dizzy';e.t=o.dz}else if(!(was==='dizzy'&&e.t>30)){e.st='hit';e.t=e.D.boss?12:e.D.c?23:30}}
function score(e){S.cash+=e.D.cash;S.kos++;if(e.D.ice)S.ice++;S.meter=Math.min(100,S.meter+(e.D.boss?50:6));ev('word',e.x,7.2+e.y*.4,'+$'+e.D.cash,'#ffd257',26);if(e.D.boss){SFX.level();ev('bossdown',e);S.shake=1.2}if(Math.random()<(e.D.ice?.2:.12)||e.D.boss)drop(e.x)}
function drop(x,k){if(S.I.length>=3)return;if(!k){const L=[];for(const q in ITEMS)for(let i=0;i<ITEMS[q].w+(q==='donut'&&S.me.hp<S.me.max*.4?4:0);i++)L.push(q);k=pick(L)}S.I.push({k,x:clamp(x,-ARENA+1,ARENA-1),z:rnd(-2,3.4),y:6,vy:3,t:0})}
function take(i){const g=S.me,D=ITEMS[i.k];S.cash+=20;SFX.coin();ev('item',i.k);if(i.k==='donut')g.hp=Math.min(g.max,g.hp+g.max*.38);else if(i.k==='bedpan')g.pans=8;else if(i.k==='prune'){SFX.fart(2);SFX.boom();S.shake=1;ev('brown');for(const e of S.E)if(!/flee|gone/.test(e.st))hurt(e,e.D.boss?26:18,{kb:rnd(-7,7),vy:rnd(7,11),src:g,at:{x:e.x,y:2},big:1})}else{g.up[i.k]=D.t;if(i.k==='burrito')g.fart()}}

/* ---------- people ---------- */
let uid=0;
function spawn(k,x){const D=FOE[k],L=D.from==='L',w=S.wave,ot=Math.max(0,w-7),hp=D.hp*(1+w*.035+ot*.12);const e={u:++uid,k,D,x:x??(L?-20:20),y:0,z:D.boss?.4:rnd(-3.1,3.9)*Math.min(1,.55+S.wave*.12),vx:0,vy:0,f:L?1:-1,go:L?1:-1,hp,mhp:hp,st:'go',t:0,ph:rnd(0,6),life:0,cool:rnd(6,34),pass:0,think:0,def:D.defs&&pick(D.defs),sh:D.wp==='shield'?3:0,fl:0,sp:D.s*rnd(.9,1.1)*(1+ot*.04)};S.E.push(e);
 if(D.boss){ev('boss',e);SFX.boom()}if(Math.random()<(D.boss?1:.62))e.talk=rnd(24,70)|0;return e}
const NURSES=['nurseA','nurseB','nurseC'],DOCS=['docA','docB'];
function friend(k){const g=k==='gurney';S.F.push({u:++uid,k,x:g?21:-21,z:g?pick([-2.7,-2.7,2.2]):rnd(-3,3),f:g?-1:1,go:g?-1:1,sp:g?5:rnd(3.4,4.1),def:g?'emt':pick(k==='doc'?DOCS:NURSES),ph:rnd(0,6),talk:rnd(60,130)|0,oops:0,vx:0,safe:0});if(g)SFX.squawk()}
function strikeOut(e,word,ln){S.strikes++;SFX.bad();S.shake=1;S.combo=0;ev('strike',S.strikes,word);line(ln,30);if(S.strikes>=ESC)end(false,word)}
function stepFoe(e){e.ph+=1/60;e.life++;if(e.fl>0)e.fl-=.14;if(e.cool>0)e.cool--;if(e.pass>0)e.pass--;const D=e.D;
 if(e.talk&&--e.talk===0)ev('bub',e,pick(D.ice&&!D.boss&&Math.random()<.7?ICESAY:D.say));
 e.x+=e.vx/60;e.vx*=e.y>0?.992:.84;
 if(e.st==='fly'){e.t++;e.y+=e.vy/60;e.vy-=.62;
  if(Math.abs(e.vx)>12)for(const o of S.E)if(o!==e&&!/fly|down|flee|gone/.test(o.st)&&near(o,e)<1.5&&deep(o,e)<1.7&&e.y<4){hurt(o,8,{kb:e.vx*.5,vy:6,src:S.me,at:{x:o.x,y:3}});e.vx*=.7;S.combo++;S.comboT=95;SFX.hit(1.3);ev('word',o.x,6,'STRIKE!','#7ad7ff',26)}
  if(e.y<=0){e.y=0;SFX.thud();ev('dust',e.x);if(e.vy<-13&&!e.bn){e.bn=1;e.vy=5;e.y=.1}else{e.st='down';e.bn=0;e.t=e.dead?34:D.boss?18:26;e.vx*=.4}}if(Math.abs(e.x)>21)e.st='gone';return}
 if(e.st==='down'){if(--e.t<=0){if(e.dead){e.st='flee';e.f=-e.go;const o=D.ice&&!D.boss?ICEOUT:D.out;if(Math.random()<.65)ev('bub',e,pick(o));if(D.run&&e.k==='gown'&&Math.random()<.4)SFX.fart()}else{e.st='go';e.cool=18}}return}
 if(e.st==='flee'){e.x-=e.go*9.5/60;if(Math.abs(e.x)>21)e.st='gone';return}
 if(e.st==='hit'||e.st==='dizzy'){if(--e.t<=0){e.st='go';e.cool=Math.max(e.cool,D.ice?3:12)}return}
 if(e.st==='cheer')return;
 const me=target(e),dx=me?me.x-e.x:99,ad=Math.abs(dx),dz=me?me.z-e.z:99,az=Math.abs(dz);e.z=clamp(e.z,ZT,ZB);S.fz=e.z;for(const o of S.E)if(o.u<e.u&&!o.dead&&near(o,e)<1.3&&deep(o,e)<1)e.z+=(e.z>=o.z?1:-1)*.02;
 /* got through */
 if(e.x*e.go>EDGE){e.st='gone';if(e.grab){S.F=S.F.filter(q=>q!==e.grab);S.taken++;strikeOut(e,'TAKEN','took');return}strikeOut(e,e.go>0?'CODE GREEN':D.ice?'ICE GOT IN':'HE GOT IN',e.go>0?'out':D.ice?'icein':'in');return}
 if(e.grab){const q=e.grab;e.f=1;e.x+=2.5/60;q.x=e.x-1.7;q.z+=(e.z-q.z)*.15;if(e.x>EDGE){S.F=S.F.filter(z=>z!==q);S.taken++;e.st='gone';strikeOut(e,'TAKEN','took')}return}
 if(e.st==='atk'){const c=FOEC[e.c],h=c.h[e.i];e.t+=1+Math.min(.4,S.wave*.035);e.t=Math.abs(e.t-h.s)<.7&&!e.sw?h.s:e.t;if(e.t<h.s-9&&me){e.f=Math.sign(dx)||e.f;e.z+=clamp(dz,-1,1)*2.2/60}if(!e.ey&&e.t>=h.s-12&&D.ice){e.ey=1;ev('eyes',e)}if(e.t>=h.s-5&&e.t<h.s+2&&ad>1.6)e.x+=e.f*7/60;
  if(e.t>=h.s&&!e.sw){e.sw=1;swing(e,h)}if(e.t>=h.s+(h.big?20:9)){if(e.i<c.h.length-1){e.i++;e.t=0;e.sw=e.ey=0}else{e.st='go';e.cool=c.rest*.6+rnd(0,26)-Math.min(18,S.wave*2)}}return}
 if(e.st==='push'){e.t--;e.x=clamp(e.x,-99,99);if(!me||ad>2.6||az>1.7){e.st='go';return}if(e.t<=0){e.st='go';e.pass=70;ev('word',e.x,6.6,'JUKED YOU','#fff',22);SFX.squeak()}return}
 /* the cart does not stop for anything */
 if(D.ram){e.f=e.go;e.x+=e.go*e.sp/60;if(me&&ad<1.7&&az<1.35&&!e.hitme&&me.st!=='ko'){if(me.take(13,{kb:e.go*11,stun:24})){e.hitme=1;SFX.smash();ev('word',me.x,7,'BEEP BEEP','#ff8a3a',34)}}return}
 if(D.run){e.f=e.go;/* they see you coming and drift out of your lane */if(me&&!e.pass&&dx*e.go>1&&ad<6.5&&az<2)e.z-=(Math.sign(dz)||(e.u%2?1:-1))*(D.coon?2:.55+Math.min(.6,S.wave*.1))/60;if(me&&!e.pass&&me.st!=='ko'&&ad<1.7&&az<1.6&&dx*e.go>0){if(!D.coon){e.st='push';e.t=52;return}}e.x+=e.go*e.sp*(e.pass?1.25:1)/60;return}
 /* ICE goes for anybody in scrubs or on a gurney */
 if(D.ice&&!D.boss){const q=S.F.find(q=>!q.held&&!q.safe&&Math.abs(q.x-e.x)<7&&Math.abs(q.x)<13&&(!q.want||q.want===e));if(q&&!(me&&ad<2&&az<1.6&&e.cool<=0)&&(e.u%3||e.life>300)){q.want=e;const d=q.x-e.x;e.f=Math.sign(d)||e.f;e.z+=clamp(q.z-e.z,-1,1)*e.sp*.8/60;if(Math.abs(d)<1.6&&deep(q,e)<1){e.grab=q;q.held=e;q.want=null;ev('bub',e,pick(['YOU’RE UNDER VIBES!','GOT ONE! WHAT’S YOUR NAME? “OW”?','THIS ONE LOOKS EMPLOYED!']));ev('word',q.x,7.6,'HE GRABBED '+(q.k==='gurney'?'THE PATIENT':q.k==='doc'?'THE DOCTOR':'THE NURSE'),'#ff4a3a',32);SFX.alarm()}else e.x+=Math.sign(d)*e.sp*1.1/60;return}}
 /* everybody else fights, then keeps walking */
 const pushy=e.life>60*(D.boss?28:11);if(me&&ad<8&&!(pushy&&dx*e.go<0)){e.f=Math.sign(dx)||e.f;const R=(D.boss?3.7:2.9)+(D.wp==='baton'?.7:0)+(D.wp==='spray'?1.4:0),busy=S.E.filter(o=>o!==e&&o.st==='atk').length>=(S.wave>5?3:S.wave>1?2:1)+(D.boss?1:0);
  const zt=me.z+(ad>R+.5?((e.u%3)-1)*1.1:0)-e.z;if(!(busy&&ad<4.6))e.z+=clamp(zt,-1,1)*e.sp*.75/60;
  if(ad>R||az>1.15&&ad>1.2){if(busy&&ad<4.6){e.x+=Math.sin(e.ph*1.4+e.u)*.018}else if(ad>1.6)e.x+=Math.sign(dx)*e.sp/60}else if(az<1.2&&e.cool<=0&&!busy&&me.st!=='ko'){e.c=pick(D.c);e.i=0;e.t=0;e.sw=e.ey=0;e.st='atk'}else if(ad<1.8)e.x-=Math.sign(dx)*1.6/60;return}
 e.f=e.go;e.x+=e.go*e.sp/60}
function target(e){let b=null,d=99;for(const g of S.G)if(g.st!=='ko'){const q=near(g,e);if(q<d){d=q;b=g}}return b}
function swing(e,h){const D=e.D,wp=D.wp,R=(h.big?3.9:3.3)+(D.boss?1:0)+(wp==='baton'?.7:0)+(wp==='spray'&&h.key!=='ck'?2.2:0);SFX.whoosh(h.big?1.5:1);if(h.quake){ev('quake',e.x+e.f*2,'#c8a06a');SFX.boom();S.shake=1}if(wp==='spray'&&h.key!=='ck'){ev('mist',e.x+e.f*1.6,e.f);SFX.hiss()}
 for(const g of S.G){const d=(g.x-e.x)*e.f;if(d<-.6||d>R||g.st==='ko')continue;const zd=deep(g,e);if(zd>3.4&&!h.quake)continue;if(zd>(h.quake?3.6:1.5)+(D.boss?.4:0)||h.low&&g.y>1||g.st==='atk'&&!h.low&&/sweep|slide/.test(g.mv.key)){if(!g.ai){ev('word',g.x,6.4,'DODGED','#7dffb0',24);S.cash+=10}continue}
  const o={kb:e.f*(h.big?13:5)};let dm=h.d*(1+S.wave*.02);if(wp==='baton')dm*=1.25;if(wp==='taser'&&h.key!=='ck'){o.stun=30;dm*=.85}if(g.take(dm,o)){ev('spark',(g.x+e.x)/2,h.low?1.2:4.2,'foe');if(wp==='taser'&&h.key!=='ck'){SFX.zap();ev('bolt',e.x+e.f,4,g.x,3.6)}if(wp==='spray'&&h.key!=='ck'&&!g.ai)ev('spicy');if(wp==='ram'&&h.big)SFX.smash()}}}
function stepFriend(q){q.ph+=1/60;if(q.oops>0)q.oops--;if(q.safe>0)q.safe--;q.x+=q.vx/60;q.vx*=.85;S.fz=q.z;if(q.want&&(q.want.st!=='go'||q.want.dead))q.want=null;if(q.talk&&--q.talk===0)ev('bub',q,pick(GOODSAY[q.k]));if(q.held){if(!S.E.includes(q.held)||q.held.dead)q.held=null;return}if(q.oops>110)return;q.x+=q.go*q.sp*(q.safe?1.5:1)/60;
 if(q.x*q.go>EDGE+(q.k==='gurney'?2:0)){q.gone=1;const c=q.k==='gurney'?200:100;S.good++;S.cash+=c;S.meter=Math.min(100,S.meter+9);SFX.ding();ev('word',clamp(q.x,-12,12),6.6,(q.k==='gurney'?'PATIENT IN +$':'CLOCKED OUT +$')+c,'#7dffb0',26);if(q.k==='gurney')drop(rnd(-6,6))}}
/* ---------- your backup fights on his own ---------- */
function brain(g){const i={x:0,z:0,d:false,P:0,K:0};if(g.life<=0){i.x=-1;return i}const L=S.E.filter(e=>!/flee|gone|down/.test(e.st)&&Math.abs(e.x)<15).sort((a,b)=>(near(a,g)+deep(a,g)-(a.grab?9:0))-(near(b,g)+deep(b,g)-(b.grab?9:0))),e=L[0];if(!e){const h=S.me.x>0?-4:4;if(Math.abs(g.x-h)>1)i.x=Math.sign(h-g.x)*.7;return i}const d=e.x-g.x,dz=e.z-g.z;if(Math.abs(dz)>1)i.z=Math.sign(dz);if(Math.abs(d)>2.7)i.x=Math.sign(d);else if(Math.abs(dz)<1.7&&S.fr%11===0){g.f=Math.sign(d)||1;Math.random()<.52?i.P=1:i.K=1}return i}
function callBackup(){if(!S.on||S.bu||S.meter<100||S.spare===false)return;S.meter=0;const g=S.bu=new Guard(S.buId,-ARENA,1);g.hp=g.max=999;S.G.push(g);SFX.squawk();SFX.level();ev('backup',g);S.calls++}
/* ---------- the shift ---------- */
function begin(id,bu,wave=0){Object.assign(S,{on:true,over:false,E:[],F:[],I:[],shots:[],wave:0,fr:0,stop:0,shake:0,strikes:0,cash:0,kos:0,ice:0,good:0,hr:0,saves:0,taken:0,calls:0,combo:0,comboT:0,best:0,meter:35,buId:bu,spare:true,bu:null,Q:[],brk:0});every.cb=0;S.me=new Guard(id,0);S.G=[S.me];ev('begin');setWave(wave)}
function setWave(w){S.wave=w;const W=w<8?SHIFT[w]:otWave(w),L=[],bosses=[];for(const k in W.who)for(let i=0;i<W.who[k];i++)(FOE[k]&&FOE[k].boss?bosses:L).push(k);L.sort(()=>Math.random()-.5);/* never two gurneys at once, first arrival is something to hit */const f=L.findIndex(k=>FOE[k]);if(f>0)[L[0],L[f]]=[L[f],L[0]];bosses.forEach((b,i)=>L.splice(Math.floor(L.length*(.35+.3*i)),0,b));S.Q=L;S.qT=150;S.gap=W.gap*60;S.wt=0;S.item=60*rnd(9,14);ev('wave',w,W);if(w){S.me.hp=Math.min(S.me.max,S.me.hp+S.me.max*.3)}}
function otWave(w){const n=w-7,who={baton:1+(n>>1),taser:1+(n>>2),spray:1+(n>>2),shield:1+(n>>1),gown:4+n,red:1+(n>>1),grub:2,cart:1+(n>>1),wiz:1,coon:2,nurse:2,doc:1,gurney:2};who[n%2?'sixteen':'ram']=1+(n>3);return{t:'Mando '+n,gap:Math.max(.95,1.6-n*.08),who,tip:['Mandatory overtime.','Nobody’s coming to relieve you.']}}
function end(win,why){S.on=false;S.over=true;S.won=win;ev('end',win,why)}
function step(inp){if(!S.on&&!S.over)return;S.fr++;if(S.stop>0){S.stop--;S.me.push(inp);return}
 if(S.comboT>0&&--S.comboT===0)S.combo=0;const live=S.on;
 for(const g of S.G)g.step(!live?{x:0}:g.ai?brain(g):inp);
 if(S.bu&&(S.bu.life<0&&S.bu.x<=-ARENA+.1||S.bu.life<-400)){S.G=S.G.filter(g=>g!==S.bu);S.bu=null;ev('buOut')}
 if(live&&S.me.st==='ko'&&S.me.t>75){if(S.spare!==false){S.spare=false;S.G=S.G.filter(g=>g!==S.me&&g!==S.bu);S.bu=null;const g=S.me=new Guard(S.buId,-2);g.inv=150;S.G.push(g);S.meter=0;ev('tag',g);SFX.level();for(const e of S.E)if(!e.D.boss&&!/flee|gone/.test(e.st)&&near(e,g)<7)hurt(e,8,{kb:12*Math.sign(e.x-g.x||1),vy:7,src:g,at:{x:e.x,y:3}})}else return end(false,'KO')}
 for(const e of S.E){if(live||/fly|down|flee/.test(e.st))stepFoe(e);if(!S.on&&live)break}S.E=S.E.filter(e=>e.st!=='gone');if(!live)return;for(const q of S.F)stepFriend(q);S.F=S.F.filter(q=>!q.gone);
 for(const s of S.shots){s.x+=s.vx/60;s.y+=s.vy/60;s.vy-=.42;S.fz=s.z;for(const e of S.E)if(!s.dead&&!s.h.has(e)&&near(s,e)<1.5&&deep(s,e)<1.7&&!/flee|gone|down/.test(e.st)){s.dead=1;hurt(e,17,{kb:8*Math.sign(s.vx),dz:60,src:s.by,at:{x:e.x,y:4}});ev('splat',e.x,4);SFX.splat();S.stop=3}if(s.y<0||Math.abs(s.x)>20){s.dead=1;ev('splat',s.x,.3)}}S.shots=S.shots.filter(s=>!s.dead);
 for(const i of S.I){i.t++;i.y+=i.vy/60;i.vy-=.5;if(i.y<1.1){i.y=1.1;i.vy=0}if(i.y<3&&near(i,S.me)<1.5&&deep(i,S.me)<1.5&&S.me.st!=='ko'){i.dead=1;take(i)}if(i.t>60*14)i.dead=1}S.I=S.I.filter(i=>!i.dead);
 if(--S.item<=0){S.item=60*rnd(13,20);drop(rnd(-9,9))}
 /* arrivals */
 const foes=S.E.filter(e=>!e.dead).length;if(S.Q.length){if(--S.qT<=0||!foes&&!S.F.length&&S.qT<S.gap-40&&S.wt){const k=S.Q[0];if(foes>=(COARSE?6:7)&&FOE[k])S.qT=20;else if(k==='gurney'&&S.F.some(q=>q.k==='gurney'))S.Q.push(S.Q.shift());else{S.Q.shift();S.wt=1;FOE[k]?spawn(k):friend(k);S.qT=S.gap*rnd(.7,1.25)}}}
 else if(!S.E.some(e=>!e.dead)&&!S.F.length){if(++S.brk>70){S.brk=0;if(S.wave===7)return end(true);SFX.level();setWave(S.wave+1)}}}
/* new noises for this one */
Object.assign(SFX,{fart(p=1){const f=rnd(70,120),d=rnd(.35,.7)*p;for(let i=0;i<d*24;i++)Snd.tone(f*(1+Math.sin(i*1.3)*.2)*(1-i/60),f*.6,.055,{v:.5,type:'sawtooth',at:i*.042});Snd.noise(d,320,{v:.22,type:'lowpass',to:120})},splat(){Snd.noise(.16,900,{v:.5,to:160});Snd.tone(300,60,.14,{v:.35})},squeak(){Snd.tone(900,1700,.09,{v:.12,type:'triangle'});Snd.tone(1500,1000,.08,{v:.1,type:'triangle',at:.08})},squeal(){Snd.tone(500,1250,.16,{v:.18,type:'triangle'});Snd.tone(1250,700,.3,{v:.16,type:'triangle',at:.15})},smash(){Snd.noise(.4,3200,{v:.5,to:700,q:.4});SFX.heavy()},thud(){Snd.tone(110,38,.16,{v:.5});Snd.noise(.09,300,{v:.3,type:'lowpass'})},hiss(){Snd.noise(.4,5200,{v:.28,q:.6})},alarm(){for(let i=0;i<3;i++){Snd.tone(880,880,.09,{v:.16,type:'square',at:i*.2});Snd.tone(660,660,.09,{v:.16,type:'square',at:i*.2+.1})}}});
