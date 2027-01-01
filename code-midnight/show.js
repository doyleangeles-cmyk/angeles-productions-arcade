/* Code Midnight: the rules, the night, and the controls. */
const $=i=>document.getElementById(i),store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}};
const PIG=12,LEE=29,BOSS=31,NOW=()=>window.fakeNow?window.fakeNow():new Date(),YEAR=()=>{const d=NOW();return d.getMonth()>=6?d.getFullYear()+1:d.getFullYear();};
/* ten minutes, one rule at a time. life: seconds a shell waits. rate: shells a beat. bars: how long the set runs */
const SETS=[
 {t:'11:50',n:'Clocking in',d:'Drag through three or more of one color. Let go.',song:'clock',bars:12,col:2,life:7,rate:.75,mood:[.06,.07,.20]},
 {t:'11:51',n:'Third color',d:'Let go on the beat for half again the points.',song:'clock',bars:12,col:3,life:6.6,rate:.9,mood:[.03,.11,.20]},
 {t:'11:52',n:'Rainbow shells',d:'They join any color, so you can switch halfway.',song:'west',bars:12,col:3,life:6.4,rate:1,wild:.14,mood:[.17,.05,.17]},
 {t:'11:53',n:'Crew on the roof',d:'Link a guard. They help out.',song:'west',bars:14,col:3,life:6.2,rate:1.05,wild:.07,crew:.10,mood:[.20,.08,.05]},
 {t:'11:54',n:'Delta breeze',d:'Hold on to your hat. The shells drift.',song:'swing',bars:14,col:4,life:6,rate:1.15,wild:.10,crew:.06,wind:1,mood:[.03,.13,.14]},
 {t:'11:55',n:'Gull advisory',d:'It steals shells. Blow one up next to it.',song:'swing',bars:14,col:4,life:5.8,rate:1.2,wild:.10,crew:.06,gull:1,mood:[.08,.05,.22]},
 {t:'11:56',n:'Power’s out',d:'The town goes dark. Your fire is the only light.',song:'dark',bars:10,col:4,life:6.4,rate:1.5,wild:.12,crew:.07,dark:1,mood:[.015,.02,.07]},
 {t:'11:57',n:'Full moon',d:'Everybody’s wild tonight. Lots of rainbows.',song:'swing',bars:14,col:5,life:5.6,rate:1.35,wild:.24,crew:.06,gull:1,moon:1,mood:[.10,.10,.24]},
 {t:'11:58',n:'Double time',d:'Fast hands.',song:'rush',bars:18,col:4,life:4.9,rate:1.2,wild:.12,crew:.06,mood:[.24,.03,.10]},
 {t:'11:59',n:'Last minute of the year',d:'Everything they’ve got left. Make it to midnight.',song:'last',bars:22,col:5,life:4.9,rate:1.3,wild:.16,crew:.08,gull:1,wind:.5,mood:[.22,.06,.24]}];
const POWERS=[['Rescue','The crowd loves you again',()=>{G.hype=min(100,G.hype+35);}],['Double points','8 seconds',()=>{G.dbl=8;}],['Hold it right there','No shell burns out for 6 seconds',()=>{G.hold=6;}],['All one color','Go big',()=>{const c=G.shells.find(s=>s.k<5);if(c)for(const s of G.shells)if(s.k<5)s.k=c.k;}]);
const TYPES=['peony','mum','ring','saturn','palm','willow','cross','spiral','atom','heart','star'];
let sky,band_=null;
const G={st:'title',score:0,hype:70,shells:[],chain:[],ptr:null,q:[],set:-1,bar:0,mult:1,streak:0,best:0,lit:0,dbl:0,hold:0,time:0,beats:0,pos:0,gull:null,crewOn:[],hop:0,pause:0,faces:0,perfect:0,says:0};
const say=(a,b='',x=null,y=null,c='')=>{const e=document.createElement('div');e.className='pop '+c;const i=document.createElement('b');i.textContent=a;e.append(i);if(b){const s=document.createElement('span');s.textContent=b;e.append(s);}if(x!==null){const p=sky.toScreen(x,y);e.style.left=clamp(p.x,70,sky.cw-70)+'px';e.style.top=max(110,p.y)+'px';}$('pops').append(e);setTimeout(()=>e.remove(),c.includes('big')?2600:1300);while($('pops').children.length>7)$('pops').firstChild.remove();};
const quote=(i,t)=>{$('qn').textContent=CREW[i].n;$('qt').textContent=t||CREW[i].q;$('quote').classList.add('on');clearTimeout(G.qt);G.qt=setTimeout(()=>$('quote').classList.remove('on'),4200);};
const at=(s,f)=>G.q.push({t:G.time+s,f}),beatS=()=>(band?band.s16:.15)*4,snap=(d=1)=>{const p=G.pos/d;return(ceil(p+.02)-p)*d*beatS()/4;};
const fmt=n=>round(n).toLocaleString('en-US');
/* ---------- fireworks ---------- */
function fire(type,x,y,R,c,i=-1,o={}){const C=Array.isArray(c)?c:COL[c%5],z=(random()-.5)*2,b={s:type,x,y,z,R,c1:C[0],c2:C[1]};
 const v={peony:{tr:.12},small:{tr:.10,life:1.3},mum:{tr:.42,life:2.5,K:1.9,sz:.024},ring:{tr:.14,life:1.9},saturn:{tr:.10,life:2.2},atom:{tr:.16,life:2.1},palm:{tr:.65,life:2.7,K:1.7,G:1,sz:.036},willow:{tr:1.0,life:4,K:1.5,G:1.15,sz:.022,c1:GOLD,c2:WHITE,tw:.6},cross:{tr:.25,life:1.9,sp2:.55},spiral:{tr:.16,life:2.2},heart:{tr:.07,life:2.3,K:3,z:0},star:{tr:.07,life:2.3,K:3,z:0},burst:{tr:.1,life:.9}}[type]||{};
 sky.burst({...b,...v,...(random()<.35&&type!=='heart'&&type!=='small'?{tw:.9}:{}),...o});if(band&&G.st!=='title')band.boom(i,R/2,x,o.far);if(R>3)sky.shake=min(1.4,sky.shake+.35);sky.flash(C[0],min(.16,R*.025));}
function face(i,x,y,R=2.7){sky.burst({s:sky.face(i),x,y,z:0,R,K:5,G:.10,life:3.6,tr:0,sz:.0145,c1:[.8,.8,.8],c2:[.8,.8,.8],lum:.2,smoke:0});fire('hoop',x,y,R*1.45,[GOLD,WHITE],0,{life:1.3,lum:.5,tr:.14});G.faces++;}
function words(s,x,y,w,c,o={}){const n=sky.text(s);sky.burst({s:n,x,y,z:0,R:w/2,K:5,G:.05,life:3.4,tr:0,sz:.030,c1:c[0],c2:c[1],lum:.9,smoke:0,tw:.35,...o});}
/* ---------- shells ---------- */
const room=(x,y)=>G.shells.every(s=>hypot(s.x-x,s.y-y)>1.22);
function launch(k,o={}){const w=min(4.05,sky.W/2-.75),y0=2.9,y1=sky.top-min(3.2,sky.top*.24);let x,y,n=0;do{x=(random()*2-1)*w;y=y0+random()*(y1-y0);}while(!room(x,y)&&++n<40);if(n>=40)return;
 const S=SETS[G.set]||SETS[0],life=S.life*(k>=5?1.15:1);G.shells.push({k,x,y,x0:x*.35+(random()-.5),T:-1.05,life,L:life,ph:random()*6,f:o.f||0});if(band)band.rise(x);}
const live=s=>s.T>=-.35&&!s.lit,wild=s=>s.k>=5,fits=(a,b)=>!a||wild(a)||wild(b)||a.k===b.k;
function spawnBeat(){const S=SETS[G.set];if(G.shells.length>17)return;G.acc=(G.acc||0)+S.rate*(G.rem<1?1.3:1);while(G.acc>=1){G.acc--;let k;if(!G.run||G.run.n<=0)G.run={k:random()*S.col|0,n:2+random()*3|0};
  if(random()<(S.crew||0)&&!G.shells.some(s=>s.k===6)){let i;do i=random()*CREW.length|0;while(i===G.lastC);G.lastC=i;launch(6,{f:random()<.16?PIG:i});}else if(random()<(S.wild||0))launch(5);else{k=random()<.28?random()*S.col|0:(G.run.n--,G.run.k);launch(k);}}}
function touchAt(x,y){let b=null,bd=.78;for(const s of G.shells){if(!live(s))continue;const d=hypot(s.px-x,s.py-y);if(d<bd){bd=d;b=s;}}return b;}
function drag(x,y){const a=G.ptr||{x,y},n=max(1,ceil(hypot(x-a.x,y-a.y)/.35));for(let i=1;i<=n;i++){const s=touchAt(a.x+(x-a.x)*i/n,a.y+(y-a.y)*i/n),C=G.chain;if(!s)continue;if(C.length>1&&C[C.length-2]===s){C.pop().sel=0;continue;}if(s.sel||!fits(C[C.length-1],s))continue;s.sel=1;C.push(s);if(band)band.link(C.length-1,s.x);sky.beatK=1;if(navigator.vibrate&&C.length>2)navigator.vibrate(8);}
 G.ptr={x,y};}
function release(){const C=G.chain;G.chain=[];G.ptr=null;if(C.length<3){for(const s of C)s.sel=0;if(C.length){if(band)band.cancel();if(C.length===2)say('Need three','',C[1].x,C[1].y);}return;}
 const n=C.length,ph=(G.pos/2)%1,off=min(ph,1-ph)*beatS()/2,hit=off<.085;G.streak+=n>=5?2:1;G.mult=min(8,1+floor(G.streak/4));const pts=n*n*50*G.mult*(hit?1.5:1)*(G.dbl>0?2:1);G.score+=pts;G.best=max(G.best,n);G.lit+=n;G.hype=min(100,G.hype+n*(1.25-G.set*.035)+(hit?1.5:0)+max(0,n-5));if(hit){G.perfect++;if(band)band.perfect();}
 const last=C[n-1],step=n>8?.5:1,w=snap(1);C.forEach((s,i)=>{s.lit=1;at(w+i*step*beatS()/4,()=>ignite(s,i,n,i===n-1));});
 say(fmt(pts),(hit?'On the beat. ':'')+n+' shells'+(G.mult>1?' ×'+G.mult:''),last.x,last.y-.2,n>=7?'hot':'');if(n>=6){G.hop=1;sky.beatK=1;}if(n>=8)say(n>=12?'WHOLE SKY':n>=10?'THEY HEARD THAT IN DELANO':'BIG ONE','',null,null,'big');if(n>=7&&random()<.6)quote(pick(G.crewOn));}
function ignite(s,i,n,end){const j=G.shells.indexOf(s);if(j<0)return;G.shells.splice(j,1);const x=s.px,y=s.py;
 if(s.k===6){face(s.f,x,clamp(y,3.4,sky.top-3),2.3);if(band){band.boom(i,1.6,x);band.crew();}const p=POWERS[s.f%4];p[2]();if(band)band.power();say(CREW[s.f].n,p[0]+'. '+p[1],null,null,'big');quote(s.f);G.hop=1;if(!G.crewOn.includes(s.f)){const q=1+random()*(G.crewOn.length-1)|0;G.crewOn[G.crewOn[q]===PIG?q-1:q]=s.f;}}
 else{const c=s.k===5?random()*5|0:s.k;if(end&&n>=5)fire(n>=10?'willow':n>=8?pick(['heart','star','saturn','spiral']):pick(['mum','palm','cross','atom']),x,y,min(4.6,2.3+n*.2),c,i);else fire(i%3===2?'ring':'peony',x,y,1.5+min(1,n*.1),c,i);if(end&&n>=10)for(let q=0;q<3;q++)at(.25+q*.18,()=>fire(pick(TYPES),(random()*2-1)*3.5,5+random()*(sky.top-8),2.6,random()*5|0,q+3));}
 // neighbours catch fire
 const r=1.3+min(.6,n*.05);for(const o of G.shells)if(live(o)&&!o.sel&&hypot(o.px-x,o.py-y)<r){o.lit=1;at(beatS()/2,()=>{G.score+=150*G.mult;G.lit++;say('+'+150*G.mult,'chain reaction',o.px,o.py);ignite(o,min(9,i+1),3,false);});}
 if(G.gull&&hypot(G.gull.x-x,G.gull.y-y)<2.1&&!G.gull.hit){G.gull.hit=1;G.gull.vy=3;G.score+=5000;say('5,000','Gull dropped the sandwich',G.gull.x,G.gull.y,'hot');quote(PIG);if(band)band.gull();sky.burst({s:'burst',x:G.gull.x,y:G.gull.y,R:1,c1:WHITE,c2:WHITE,life:1.6,G:.8,tr:0,smoke:0});}}
/* ---------- the night ---------- */
function setUp(i){G.set=i;const S=SETS[i];G.bars0=0;G.setBeats=0;G.acc=0;G.run=null;sky.moodT=S.mood;G.gull=null;$('clock').textContent=S.t;$('bn').textContent=S.n;$('bt').textContent=S.t+' PM';$('bd').textContent=S.d;$('ban').classList.remove('on');void $('ban').offsetWidth;$('ban').classList.add('on');if(band&&i)band.set();
 const k=max(0,min(G.crewOn.length-1,round(G.crewOn.length/2)));if(i)for(let a=0;a<2;a++){const q=random()*G.crewOn.length|0,f=random()*CREW.length|0;if(G.crewOn[q]!==PIG&&!G.crewOn.includes(f))G.crewOn[q]=f;}}
function start(){audio();clearAll();Object.assign(G,{st:'play',score:0,hype:70,mult:1,streak:0,best:0,lit:0,dbl:0,hold:0,faces:0,perfect:0,dead:0,fin:0});ui('play');setUp(0);if(band)band.start();}
function clearAll(){G.shells=[];G.chain=[];G.q=[];G.ptr=null;G.gull=null;}
function freePlay(){audio();clearAll();G.st='free';G.mult=1;ui('free');sky.moodT=[.10,.06,.22];if(band)band.start();}
function midnight(){clearAll();sky.bursts.length=0;if(G.free0)$('score').textContent='';G.st='fin';G.fin=1;G.rk=-1;G.force=.3;ui('fin');$('clock').textContent='12:00';sky.moodT=[.26,.12,.20];if(band)band.midnight();sky.flash([1,.9,.7],1.2);sky.shake=1.5;const w=min(9.2,sky.W*.92),c=sky.top*.60;words(String(YEAR()),0,c,w,[GOLD,WHITE],{life:5.2});
 for(let i=0;i<9;i++)at(i*.13,()=>fire(pick(['mum','palm','peony','cross']),(i%2?1:-1)*(1+random()*3.4),4+random()*(sky.top-7),2.6,i%5,i,{far:1}));
 const o=[...Array(CREW.length).keys()].filter(i=>i!==PIG&&i!==LEE&&i!==BOSS).sort(()=>random()-.5);o.splice(13,0,LEE);G.order=[...o,BOSS,PIG];}
function finBeat(b){const H=sky.top,w=min(3.9,sky.W/2-1);if(b<8){if(b===3)words('HAPPY',0,H*.72,min(7.6,sky.W*.8),[COL[0][0],COL[0][1]]);if(b===5)words('NEW YEAR',0,H*.50,min(9,sky.W*.9),[COL[1][0],COL[1][1]]);fire(pick(['willow','mum','palm']),(random()*2-1)*w,4+random()*(H-7),3,random()*5|0,b%8,{far:1});return;}
 const k=b-8;if(k<G.order.length*1.5){const i=floor(k/1.5);if(i!==G.rk&&i<G.order.length){G.rk=i;const f=G.order[i],x=sky.W>14?((i%3)-1)*3.4:(i%2?1:-1)*min(1.5,w*.4);face(f,x,H*(.48+.20*((i>>1)%2)),f===PIG?3.5:2.5);if(band)band.crew&&i%4===0&&band.crew();$('rn').textContent=CREW[f].n;$('roll').classList.remove('on');void $('roll').offsetWidth;$('roll').classList.add('on');if(f===LEE)quote(LEE,CREW[LEE].q+' …It’s next year, Lee.');else if(f===PIG||f===BOSS)quote(f);G.hop=.6;}}
 if(k<G.order.length*1.5+6){if(k%2===0)fire(pick(TYPES),(random()<.5?-1:1)*(w*.6+random()*w*.4),3.6+random()*(H-6),1.9+random(),random()*5|0,k%8,{far:1});if(k%8===0)fire('willow',(random()*2-1)*w*.6,H*.62,3.6,2,0,{far:1});}
 else if(!G.ended){G.ended=1;for(let i=0;i<16;i++)at(i*.11,()=>fire(pick(['willow','mum','palm','cross']),(random()*2-1)*w,4+random()*(H-6.5),3+random(),random()*5|0,i%10,{far:i%2}));at(4.5,()=>over(true));}}
function over(w){if(G.free0){G.free0=0;G.ended=0;freePlay();return;}G.st='over';G.ended=0;clearAll();const b=+(store('cm-best')||0),rec=G.score>b;if(rec)store('cm-best',round(G.score));if(band)band.over(w);sky.moodT=[.10,.07,.22];ui('over');$('oh').textContent=w?'Happy New Year':'They cut the show at '+SETS[G.set].t;$('os').textContent=fmt(G.score);$('op').textContent=(rec?'New best. ':b?'Best so far: '+fmt(b)+'. ':'')+G.lit+' shells lit, longest chain '+G.best+', '+G.perfect+' on the beat.';}
function miss(s){if(G.hold>0)return;G.streak=max(0,G.streak-2);G.mult=min(8,1+floor(G.streak/4));G.hype-=s.k>=5?1:3.0+G.set*.34;if(band)band.fizz(s.x);if(G.hype<=0&&!G.dead){G.dead=1;G.hype=0;at(1,()=>over(false));}}
function onBeat(b){sky.beatK=1;if(G.st==='title'||G.st==='over'){if(b%2===0&&!G.pause)fire(pick(TYPES),(random()*2-1)*min(3.6,sky.W/2-1),sky.top*(.34+random()*.5),1.7+random()*1.6,random()*5|0,-1);if(b%16===9&&sky.faceD)face(pick(G.crewOn),(random()*2-1)*1.2,sky.top*.55,2.1);}
 if(G.st==='fin')finBeat(G.fb=(G.fb??-1)+1);
 if(G.st!=='play'||G.dead)return;const S=SETS[G.set],tot=S.bars*4;G.setBeats++;const left=tot-G.setBeats;G.rem=left/tot;
 if(G.set===9&&left<=20){if(left%2===0){const n=left/2;if(n>0){words(String(n),0,sky.top*.62,n===10?5:3.4,n<4?[COL[0][0],COL[0][1]]:[GOLD,WHITE],{life:1.5,sz:.04});if(band)band.tick2(n);$('clock').textContent='11:59:'+String(60-n).padStart(2,'0');sky.shake=.5;}}if(left>6)spawnBeat();}
 else if(left>3)spawnBeat();
 if(left<=0){for(const s of G.shells.slice())if(live(s)){s.lit=1;G.score+=100;ignite(s,random()*6|0,3,false);}G.shells=G.shells.filter(s=>s.lit);if(G.set===9){G.fb=-1;midnight();}else setUp(G.set+1);}
 if(S.gull&&!G.gull&&random()<.07){const d=random()<.5?1:-1;G.gull={x:-d*(sky.W/2+1),y:sky.top*(.4+random()*.3),d,vy:0,T:0,hit:0};if(band)band.gull();}}
/* ---------- a frame ---------- */
function update(dt){G.time+=dt;const mb=band&&!G.sim,p=mb?band.pos():0;if(mb&&p>0){if(p<G.pos-2)G.beatN=-1;G.pos=p;}else G.pos+=dt/.15;const b=floor(G.pos/4);if(b!==G.beatN){G.beatN=b;if(!G.pause)onBeat(b);}
 for(let i=0;i<G.q.length;i++)if(G.q[i].t<=G.time){const f=G.q.splice(i--,1)[0].f;f();}
 const S=SETS[G.set]||{},pl=G.st==='play';G.dbl=max(0,G.dbl-dt);G.hold=max(0,G.hold-dt);G.hop=max(0,G.hop-dt*.7);G.force=max(0,(G.force||0)-dt);sky.wind=pl?(S.wind||0)*sin(G.time*.5)*1.4:.2;sky.pow+=((pl&&S.dark?.03:1)-sky.pow)*min(1,dt*(pl&&S.dark?6:1.5));sky.moon+=((pl&&S.moon?1:0)-sky.moon)*min(1,dt*.7);sky.beatK=max(0,(sky.beatK||0)-dt*3.2);
 sky.orbs=[];sky.links=[];
 for(const s of G.shells){const o=s.T;s.T+=dt;if(s.T<0){const u=1+s.T/1.05,e=1-pow(1-u,2.2);s.px=s.x0+(s.x-s.x0)*e;s.py=s.y*e;const c=s.k<5?COL[s.k][0]:GOLD;sky.links.push({a:[s.px-(s.x-s.x0)*.10*(1-u*.8),max(0,s.py-1.5*(1.05-u)-.25),s.px,s.py],w:.13,c:[c[0]*.7+.5,c[1]*.7+.35,c[2]*.7+.2],md:1});}
  else{if(pl&&!s.lit&&!s.sel&&G.hold<=0)s.L-=dt;s.x=clamp(s.x+sky.wind*dt*(S.wind?.55:0),-sky.W/2+.7,sky.W/2-.7);s.px=s.x+sin(G.time*1.1+s.ph)*.08;s.py=s.y+sin(G.time*1.4+s.ph*2)*.10-max(0,1-s.L/s.life)*.35;if(o<0)sky.burst({s:'burst',x:s.px,y:s.py,R:.55,life:.5,tr:.05,c1:s.k<5?COL[s.k][0]:GOLD,c2:WHITE,smoke:0,lum:.3,sz:.02});}
  if(s.L<=0&&!s.lit){s.gone=1;miss(s);sky.burst({s:'burst',x:s.px,y:s.py,R:.7,G:1.6,life:.9,tr:.12,c1:[.5,.18,.06],c2:[.3,.1,.05],smoke:0,lum:.15,sz:.018});continue;}
  const gr=clamp((s.T+.5)*2.2),pu=1+.10*sky.beatK+(s.sel?.14:0);sky.orbs.push({x:s.px,y:s.py,r:(s.k===6?1.28:1.12)*pu*(.45+.55*gr),k:s.k,c:s.k<5?COL[s.k][0]:GOLD,life:s.T<0?1:s.L/s.life,sel:s.sel||s.lit,b:(.5+.5*gr)*(s.L<1.4&&!s.lit&&sin(G.time*22)>.3?.45:1)*(S.dark&&pl?.55+.6*sky.beatK:1),f:s.f});}
 G.shells=G.shells.filter(s=>!s.gone);if(G.chain.some(s=>s.gone))G.chain=G.chain.filter(s=>!s.gone);
 const C=G.chain;for(let i=0;i<C.length;i++){const a=C[i],q=C[i+1],c=(a.k<5?COL[a.k]:q&&q.k<5?COL[q.k]:[GOLD])[0];if(q)sky.links.push({a:[a.px,a.py,q.px,q.py],w:.34,c});else if(G.ptr)sky.links.push({a:[a.px,a.py,G.ptr.x,G.ptr.y],w:.24,c});}
 const B=G.gull;if(B){B.T+=dt;B.x+=B.d*(B.hit?5:2.0)*dt;B.y+=(B.hit?B.vy:sin(B.T*2)*.5)*dt;if(!B.hit)for(const s of G.shells)if(live(s)&&!s.sel&&hypot(s.px-B.x,s.py-B.y)<.7){s.gone=1;G.hype-=2;say('Hey!','Gull took one',s.px,s.py);if(band)band.steal();G.shells=G.shells.filter(q=>q!==s);break;}if(abs(B.x)>sky.W/2+1.5)G.gull=null;}
 if(pl){$('score').textContent=fmt(G.score);$('hf').style.transform='scaleX('+clamp(G.hype/100)+')';$('hy').classList.toggle('low',G.hype<28);$('mu').textContent=G.mult>1?'×'+G.mult:'';$('pw').textContent=G.dbl>0?'Double '+ceil(G.dbl):G.hold>0?'Hold '+ceil(G.hold):'';}
 if(G.st==='title'||G.st==='free'||G.st==='over'){const d=NOW();if(d.getMonth()===11&&d.getDate()===31){const s=(new Date(d.getFullYear()+1,0,1)-d)/1000|0;const t=[s/3600|0,(s/60|0)%60,s%60].map((v,i)=>i?String(v).padStart(2,'0'):v).join(':');if(t!==G.rt){G.rt=t;$('real').textContent='Real midnight in '+t;$('fr').textContent=t;}G.eve=1;}else if(G.eve&&d.getMonth()===0){G.eve=0;G.free0=1;G.fb=-1;midnight();}else{$('real').textContent='';$('fr').textContent='';}}
 if(band)band.tick({e:G.st==='title'?.5:G.st==='play'?clamp(.45+G.mult*.07+G.set*.03):.9,song:G.st==='play'?S.song:G.st==='fin'?'auld':G.st==='free'?FREE[G.fs||0]:'roof',pause:G.pause,moon:0,force:G.force>0});
 roof(dt);}
const FREE=['swing','west','last','clock','rush','dark'];
function roof(dt){const w=sky.cw,h=sky.ch,n=G.crewOn.length,z=min(w/(n*.66),h*.20,150),by=h*.078;sky.spr=[];const B=G.gull;if(B){const p=sky.toScreen(B.x,B.y),s=sky.S*1.5;sky.spr.push({t:sky.gullT,x:p.x,y:h-p.y,w:B.d*s,h:s*.95,piv:[.5,.5],uv:[(floor(G.time*9)%3)/3,0,1/3,1]});}
 G.crewOn.forEach((i,k)=>{const a=(k+.5)/n,x=w*.5+(a-.5)*w*(n>8?.94:1.02),bb=sky.beatK*((k+(G.beatN||0))%2?.045:.02)+abs(sin(G.time*9+k*1.3))*.20*min(1,G.hop*1.5);sky.spr.push({t:sky.faceT,x,y:by+z*bb+(i===PIG?z*.05:0),w:z*(i===PIG?1.1:1),h:z*(i===PIG?1.1:1),uv:[(i%8)/8+.001,(i>>3)/4+.002,.123,.246],rot:sin(G.time*1.7+k*2)*.035});});
 const rh=max(60,w*.2*(w>700?.5:1));sky.spr.push({t:sky.roof,x:w/2,y:-rh*.14,w:w>700?w*.62:w*1.02,h:rh});if(w>700)for(const s of[-1,1])sky.spr.push({t:sky.roof,x:w/2+s*w*.46,y:-rh*.14,w:w*.32,h:rh,uv:[0,0,.3,1]});}
function crewUp(){const n=sky.cw>700?13:7,a=[...Array(CREW.length).keys()].filter(i=>i!==PIG).sort(()=>random()-.5).slice(0,n-1);a.splice(n>>1,0,PIG);G.crewOn=a;}
/* ---------- screens ---------- */
function ui(s){document.body.dataset.s=s;if(s!=='fin')$('quote').classList.remove('on');$('ban').classList.remove('on');$('pops').textContent='';G.pause=0;$('pau').hidden=true;$('title').hidden=s!=='title';$('over').hidden=s!=='over';$('hud').hidden=s!=='play'&&s!=='fin';$('free').hidden=s!=='free';$('pb').hidden=s!=='play'&&s!=='free';$('roll').classList.remove('on');const b=+(store('cm-best')||0);$('bs').textContent=b?'Best: '+fmt(b):'';}
function pause(v){if(G.st!=='play'&&G.st!=='free')return;G.pause=v;$('pau').hidden=!v;if(v)release0();}
const release0=()=>{for(const s of G.chain)s.sel=0;G.chain=[];G.ptr=null;};
function freeFire(x,y,sm){y=max(1.6,y);const t=snap(1),c=random()*5|0,i=random()*8|0;if(sm){at(t,()=>fire('small',x,y,1,c,i));return;}const ty=pick(TYPES);if(band)band.rise(x);at(max(t,.05)+.0,()=>{fire(ty,x,y,1.9+random()*1.5,c,i);G.hop=max(G.hop,.3);});}
function boot(){try{sky=new Sky($('c'));}catch(e){console.error(e);$('title').hidden=false;$('tg').textContent='This game needs WebGL 2, which this browser doesn’t have turned on.';$('go').hidden=$('fp').hidden=true;return;}
 crewUp();ui('title');const cv=$('c'),W=e=>{const r=cv.getBoundingClientRect();return sky.toWorld(e.clientX-r.left,e.clientY-r.top);};let pid=null;const fp={};
 cv.addEventListener('pointerdown',e=>{e.preventDefault();audio();try{cv.setPointerCapture(e.pointerId)}catch(_){}const p=W(e);if(G.pause)return;if(G.st==='play'){if(pid!==null)return;pid=e.pointerId;G.ptr=null;drag(p.x,p.y);}else if(G.st==='free'||G.st==='fin'){fp[e.pointerId]=p;freeFire(p.x,p.y);}});
 cv.addEventListener('pointermove',e=>{const p=W(e);sky.lean=clamp(p.x/5,-1,1);if(G.pause)return;if(G.st==='play'&&pid===e.pointerId)drag(p.x,p.y);else if(fp[e.pointerId]&&(G.st==='free'||G.st==='fin')){const a=fp[e.pointerId];if(hypot(a.x-p.x,a.y-p.y)>.95){fp[e.pointerId]=p;freeFire(p.x,p.y,1);}}});
 const up=e=>{delete fp[e.pointerId];if(pid===e.pointerId){pid=null;if(G.st==='play')release();}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{delete fp[e.pointerId];if(pid===e.pointerId){pid=null;release0();}});
 for(const k of['touchend','pointerup','click'])document.addEventListener(k,()=>audio(),{passive:true,capture:true});
 $('go').onclick=$('ag').onclick=start;$('fp').onclick=$('af').onclick=freePlay;$('pb').onclick=()=>pause(1);$('re').onclick=()=>pause(0);$('qu').onclick=()=>{clearAll();G.st='title';ui('title');};
 $('snd').onclick=()=>{muted=!muted;if(band)band.out.gain.value=muted?0:.8;$('snd').textContent=muted?'Sound is off':'Sound is on';};$('chk').onclick=()=>soundCheck(t=>{$('chs').textContent=t;});
 $('f1').onclick=()=>{const i=pick(CREW.map((_,i)=>i));at(snap(4),()=>{face(i,(random()*2-1)*1.4,sky.top*.56,2.6);if(band)band.crew();quote(i);G.hop=1;});};$('f2').onclick=()=>{G.fs=((G.fs||0)+1)%FREE.length;G.force=.3;say(MIX[FREE[G.fs]].n.toLowerCase().replace(/^./,c=>c.toUpperCase()),'',null,null,'big');};$('f3').onclick=()=>{G.free0=1;G.fb=-1;midnight();};
 $('wf').onsubmit=e=>{e.preventDefault();const s=$('wd').value.trim().toUpperCase().slice(0,24);if(!s)return;$('wd').blur();const L=[];for(const w of s.split(/\s+/)){const k=L.length-1;if(k>=0&&(L[k]+' '+w).length<=9)L[k]+=' '+w;else L.push(w);}L.slice(0,4).forEach((l,i)=>at(snap(4)+i*beatS(),()=>{words(l,0,sky.top*.70-i*2.3,min(9.2,sky.W*.9,l.length*1.5+1),i%2?[COL[1][0],COL[1][1]]:[GOLD,WHITE],{life:4.2});if(band)band.boom(i*2,2,0);}));};
 addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.key==='Escape'||e.key==='p')pause(!G.pause);});addEventListener('resize',()=>{sky.resize();crewUp();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.st==='play')pause(1);if(ac&&G.st!=='free')ac.suspend().catch(()=>{});}else if(ac)wake();});
 let last=performance.now(),slow=0,man=0;const frame=dt=>{if(G.pause){if(band)band.tick({e:.4,song:band&&G.st==='play'?SETS[G.set].song:FREE[G.fs||0],pause:1});sky.draw(0);}else{update(dt);sky.draw(dt);}};
 const loop=t=>{if(!man){const raw=(t-last)/1000;last=t;if(raw<.25){slow+=((raw>.0235?1:0)-slow)*.03;if(slow>.6&&sky.q>.5){sky.q=max(.5,sky.q-.15);sky.resize();slow=0;}}frame(min(.05,raw));}requestAnimationFrame(loop);};requestAnimationFrame(loop);
 window.CM={G,sky,SETS,start,freePlay,midnight,drag,release,launch,setUp,pause,manual(){man=1;G.sim=1;},adv(n,dt=1/60,d=1){for(let i=0;i<n;i++){if(!G.pause)update(dt);if(i>=n-d)sky.draw(dt);else{for(const b of sky.bursts)b.T+=dt;sky.bursts=sky.bursts.filter(b=>b.T<b.life*1.2);}}}};}

/* ANGELES PRODUCTIONS gates: presents, then a one-time phone/computer chooser */
(function(){var D=null;try{D=localStorage.getItem('cm-device');}catch(e){}
function done(){var p=document.getElementById('presents'),c=document.getElementById('chooser');if(p)p.classList.remove('on');if(c)c.classList.remove('on');}
function pick(d){try{localStorage.setItem('cm-device',d);}catch(e){}document.body.dataset.device=d;done();}
var pr=document.getElementById('presents');
if(pr)pr.addEventListener('click',function(){if(D){document.body.dataset.device=D;done();}else{pr.classList.remove('on');document.getElementById('chooser').classList.add('on');}});
var dp=document.getElementById('devPhone'),dc=document.getElementById('devComp');
if(dp)dp.addEventListener('click',function(){pick('phone');});
if(dc)dc.addEventListener('click',function(){pick('computer');});
var sw=document.getElementById('devSwap');
if(sw)sw.addEventListener('click',function(){document.getElementById('chooser').classList.add('on');});
if(D)document.body.dataset.device=D;})();
