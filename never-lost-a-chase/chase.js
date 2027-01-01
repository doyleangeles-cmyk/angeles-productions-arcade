/* Never Lost a Chase: the flying, the rules and the screens. */
const $=i=>document.getElementById(i),store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}};
const fmt=n=>round(n).toLocaleString('en-US'),END=LR*6+560;
/* house pass: per-player progress rides the shared arcade profile; the top-10 is one shared table */
const PLAYER=(()=>{try{return (localStorage.getItem('angeles_player')||'').trim();}catch(e){return '';}})();
const pk=k=>PLAYER?'p.'+PLAYER+'.'+k:k;
const getTop=()=>{try{const t=JSON.parse(store('nlc-top')||'[]');return Array.isArray(t)?t.filter(r=>r&&r.n&&isFinite(r.s)):[];}catch(e){return[];}};
const drawTop=()=>{const el=$('hslist');if(el)el.innerHTML=getTop().map(r=>`<li>${r.n}<b>${fmt(r.s)}</b></li>`).join('');};
let W,C;
const G={st:'title',s:0,x:0,y:30,v:36,yaw:0,pit:0,bank:0,tx:0,ty:0,fl:0,flap:0,wing:3,hun:100,score:0,mult:1,chain:0,ct:0,got:[],time:0,low:0,skim:0,tum:0,spin:0,inv:0,roll:0,D:[],dS:0,tr:0,g:{s:120},reg:-1,pause:0,near:0,best:0,donuts:0,force:0,free:0};
/* ---------- where the gull goes, the donuts go ---------- */
const WID=[16,15,8,26,26,24,20],ALT=[16,9,8,7,15,10,7];
function path(s){const[i,j,f]=regAt(s),w=mix(WID[i],WID[j],f),al=mix(ALT[i],ALT[j],f),x=route(s)+w*(.72*sin(s*.0127+2)+.38*sin(s*.0291));const h=max(H(x,s-8),H(x,s),H(x,s+8),H(x,s+18),.3);return{x,y:h+2.6+al*(.5+.5*sin(s*.0183+1))*(.75+.25*sin(s*.041))};}
function lay(to){while(G.dS<to){const s0=G.dS,n=9+(random()*5|0),id=++G.tr;if(G.free||s0<LR*6+250)for(let k=0;k<n;k++){const s=s0+k*6.5,p=path(s);G.D.push({s,x:p.x,y:p.y,i:id*5+(k>>2),id,n,z0:1,got:0});}G.dS+=n*6.5+38+random()*34;}}
const say=(a,b='',c='')=>{const e=document.createElement('div');e.className='pop '+c;const i=document.createElement('b');i.textContent=a;e.append(i);if(b){const s=document.createElement('span');s.textContent=b;e.append(s);}$('pops').append(e);setTimeout(()=>e.remove(),c?2400:1250);while($('pops').children.length>3)$('pops').firstChild.remove();};
const quote=(i,t)=>{$('qn').textContent=CREW[i].name;$('qt').textContent=t||CREW[i].q;$('quote').classList.add('on');clearTimeout(G.qt);G.qt=setTimeout(()=>$('quote').classList.remove('on'),4300);};
const add=(n,w=1)=>{const p=n*G.mult;G.score+=p;G.chain+=w;G.ct=3.6;G.mult=min(8,1+floor(G.chain/9));return p;};
function region(i,ban=1){G.reg=i;const R=REG[i%NR];G.caught=false;if(ban){$('bt').textContent=R.t;$('bn').textContent=R.n;$('ban').classList.remove('on');void $('ban').offsetWidth;$('ban').classList.add('on');}if(band&&i)band.place();
 if(!G.free){const g=G.g;g.on=i<NR;g.s=max(g.s,G.s+(i?105:80));C.parts.forEach((m,k)=>{if(m.parent===C.g.bag)m.visible=k===i;});g.pan=0;}
 // two balloons a region, never the same pair twice in a row
 for(let k=0;k<2;k++){const b=C.bal[(i*2+k)%5],s=i*LR+420+k*760,sd=(i+k)%2?1:-1;b.s=s;b.x=route(s)+sd*(i===2?7:17);b.y=max(H(b.x,s),0)+(i===2?30:20)+k*6;b.hi=0;b.o.visible=i<NR&&!(i===6&&k);const a=[...Array(32).keys()].filter(q=>q!==PIG&&!(G.seen||[]).includes(q));if(a.length<2)G.seen=[];const p=a.splice(random()*a.length|0,1)[0]??BOSS,q=a.splice(random()*a.length|0,1)[0]??1;(G.seen=G.seen||[]).push(p,q);C.crewFaces(b,p,q);}}
function start(free,at=0){audio();for(const m of C.parts){C.g.bag.add(m);m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.setScalar(.62);m.visible=false;}Object.assign(G,{st:'fly',free:!!free,s:at*LR+2,v:30,yaw:0,pit:-.12,bank:0,tx:0,ty:0,wing:3,hun:100,score:0,mult:1,chain:0,ct:0,got:[],D:[],dS:at*LR+60,tum:0,spin:0,inv:2,near:0,donuts:0,force:.4,seen:[],skim:0,lowT:0,hold:0,hw1:0,hw2:0,slow:0});G.x=route(G.s);G.y=at?max(H(G.x,G.s),1)+22:C.roofY+2.6;W.loop=!!free;W.chunk=-99;W.ch=null;G.g={s:at*LR+80,on:!free,pan:0,x:0,y:40};C.g.root.visible=!free;region(at,1);ui('fly');slots();if(band)band.start();if(!free&&!at){if(!G.hinted){G.hinted=1;setTimeout(()=>{if(G.st==='fly'&&G.s<300)say('Drag down to dive','Diving builds speed');},1300);}setTimeout(()=>{if(G.st==='fly'&&G.s<400)quote(PIG);},3900);}}
function flap(){if(G.st!=='fly'||G.tum>0)return;if(G.wing<1){if(band)band.low();return;}G.wing-=1;G.flap=1;G.v=min(74,G.v+6.5);G.pit=min(.62,G.pit+.26);if(band)band.flap();buzz(10);}
const buzz=n=>{if(navigator.vibrate)navigator.vibrate(n);};
function crash(k,hard){if(G.inv>0)return;G.tum=hard?.9:.35;G.inv=hard?1.6:.9;G.v*=hard?.5:.78;G.chain=hard?0:floor(G.chain*.5);G.mult=min(8,1+floor(G.chain/9));if(!G.free)G.hun-=hard?9:3;if(band)band.hit(hard?1:.5);buzz(hard?[40,30,40]:20);G.shake=hard?1:.5;}
function burst(x,y,z,n,c,sp,up=2,g=3){for(let i=0;i<n;i++)W.puff(x+(random()-.5)*1.2,y+(random()-.3)*.8,z+(random()-.5)*1.2,typeof c==='function'?c(i):c,(random()-.5)*sp,random()*sp*.6+up*random(),(random()-.5)*sp,.7+random()*1.1,g);}
/* ---------- a step of flying ---------- */
function fly(dt){const g=G;g.inv=max(0,g.inv-dt);g.tum=max(0,g.tum-dt);g.flap=max(0,g.flap-dt*2.2);const ctl=g.tum>0?.25:1,ty=g.ty*ctl,tx=g.tx*ctl;
 g.bank+=(tx-g.bank)*min(1,dt*5.5);const want=ty>0?ty*.60:ty*.82;g.pit+=((abs(ty)<.04?-.035:want)-g.pit)*min(1,dt*3.4);
 // trade height for speed and back again
 const cr=37;g.v+=(-sin(g.pit)*30-(g.v-cr)*(g.v>cr?.13:.5))*dt;if(g.v<20)g.pit=mix(g.pit,-.3,min(1,dt*3));g.v=clamp(g.v,14,76);
 const ra=Math.atan(routeD(g.s));g.yaw=ra+g.bank*.74;const cp=cos(g.pit),vs=g.v*cp*cos(g.yaw),vx=g.v*cp*sin(g.yaw);g.s+=vs*dt;g.x+=vx*dt;g.y+=(g.v*sin(g.pit)+g.flap*5)*dt;
 const d=g.x-route(g.s),lim=regAt(g.s)[0]===2&&regAt(g.s)[2]<.5?27:72;if(abs(d)>lim)g.x-=(d-sign(d)*lim)*min(1,dt*3);const hg=H(g.x,g.s),wet=hg<.05,fl=max(hg,0),top=fl+74;if(g.y>top)g.y+=(top-g.y)*min(1,dt*2);
 const al=g.y-fl;g.al=al;g.low=sm(6.5,1.6,al);
 if(al<1.15){const ah=max(H(g.x+vx*.12,g.s+vs*.12),0),sl=(ah-fl)/max(.1,vs*.12),into=sl-Math.tan(g.pit);g.y=fl+1.15;if(into>.72&&g.inv<=0){crash('ground',1);g.pit=.35;burst(g.x,g.y-.6,-g.s,46,cols(g.s,wet),11,5);if(wet&&band)band.splash();}else{g.pit=max(g.pit,Math.atan(sl)+.07);}}
 // skimming: the closer you are, the faster it pays
 if(al<4.2&&g.tum<=0){g.skim+=dt;g.v=min(74,g.v+5.5*dt);g.sa=(g.sa||0)+dt*(al<2.4?2:1);if(g.sa>.25){g.sa=0;g.score+=25*g.mult;g.ct=max(g.ct,1.6);g.chain+=.28;}const n=al<2.6?3:1.3;for(let i=0;i<n;i++)if(random()<.8){const c=cols(g.s,wet)(random()*9|0),sd=random()<.5?-1:1;W.puff(g.x+sd*(.5+random()*1.6),fl+.35,-g.s+1+random()*2,c,sd*(2+random()*4),1.5+random()*4,-g.v*.35*random(),1+random(),wet?7:2.2);}if(g.skim>1.1&&!g.sk2){g.sk2=1;say('Skimming','+speed');}}else{if(g.skim>2.4)say(fmt(add(g.skim*260,2)),(wet?'Water':'Ground')+' skim, '+g.skim.toFixed(1)+' s');g.skim=0;g.sk2=0;}
 g.wing=min(3,g.wing+dt*(al<4.2?.75:.34));g.ct-=dt;if(g.ct<0&&g.chain>0){g.chain=max(0,g.chain-dt*14);g.mult=min(8,1+floor(g.chain/9));}
 // donuts
 lay(g.s+330);for(const q of g.D){if(q.got)continue;const ds=q.s-g.s;if(ds<9&&ds>-4){const r=hypot(q.x-g.x,q.y-g.y,ds);if(r<4.6){q.x+=(g.x-q.x)*min(1,dt*9);q.y+=(g.y-q.y)*min(1,dt*9);}if(r<2.5){q.got=1;const t=g.run&&g.run.id===q.id?g.run:g.run={id:q.id,n:0};t.n++;g.donuts++;add(50);g.v=min(74,g.v+.75);if(!g.free)g.hun=min(100,g.hun+1.9);if(band)band.donut(t.n-1,(q.x-route(g.s))/6);burst(q.x,q.y,-q.s,5,lc(DONUTS[q.i%12],1.3),5,2);if(t.n===q.n){const p=add(600,4);say(fmt(p),'Every donut');if(band)band.trail();g.v=min(74,g.v+7);W.flash('#ffe2a0',.10);}}}}
 g.D=g.D.filter(q=>!q.got&&q.s>g.s-14);
 // things that are in the way
 for(const o of W.list){const ds=o.s-g.s;if(abs(ds)>7)continue;if(o.hit==='none')continue;const dx=o.x-g.x,r=hypot(dx,ds);
  if(o.hit==='fan'&&abs(ds)<2.2&&g.y>o.y+13*o.sx&&abs(dx)<15*o.sx&&!o.near){const ry=g.y-(o.y+30.4*o.sy);if(hypot(dx,ry)<15*o.sx){o.near=1;const a=W.t*(1.5+.4*sin(o.x*.37-o.s*.21))+o.x*.37-o.s*.21,b=atan2(-dx,ry),u=(((b+a)%(TAU2/3))+TAU2/3)%(TAU2/3);if(min(u,TAU2/3-u)<.10&&hypot(dx,ry)>2)crash('fan',1);else{say(fmt(add(2500,6)),'Through the blades','hot');if(band)band.trail();W.flash('#ffffff',.14);}continue;}}
  if(g.y<o.top&&r<o.r+(o.hit==='soft'?.1:.7)&&g.y>o.y-1){if(g.inv<=0){if(o.hit==='soft'){crash('tree',0);burst(g.x,g.y,-g.s,34,i=>lc(o.n==='almond'?(i%3?'#ffd6e4':'#ffffff'):o.n==='joshua'?'#8a9a50':'#5a8a3a'),9,3,2);}else{crash(o.n,1);g.x-=sign(dx||1)*2.5;burst(g.x,g.y,-g.s,24,lc('#d8c8b0'),9,3);}o.near=1;}}
  else if(!o.near&&g.y<o.top+1&&r<o.r+2.6&&abs(ds)<1.6){o.near=1;g.nr=(g.nr||0)+1;const p=add(120,1);if(g.nr%4===0||o.hit==='hard')say(fmt(p),'Close one');if(band)band.near(dx<0?-3:3);}}
 for(const b of C.bal){if(!b.o.visible||b.hi)continue;const ds=b.s-g.s;if(abs(ds)<10){const r=hypot(b.x-g.x,ds,(b.y+4-g.y)*.55);if(r<8.6&&hypot(b.x-g.x,ds)<7&&g.y>b.y+3&&g.inv<=0){b.hi=1;g.pit=.4;crash('balloon',0);say('Boing');}else if(ds<2&&r<21){b.hi=1;const w=pick(b.who);say(fmt(add(1500,5)),'Waved at '+CREW[b.who[0]].name+' and '+CREW[b.who[1]].name,'hot');quote(w);if(band)band.hey();if(!g.free)g.hun=min(100,g.hun+8);}}}
 // the thief
 const q=g.g;if(q.on&&!g.free){const gap=q.s-g.s;let v=39+2.5*sin(g.time*.6)+g.reg*.35;if(gap>150)v=33;if(gap<26&&q.pan<=0&&q.rest<=0){q.pan=1.7;q.rest=5.5;if(band)band.gull();say('It sees you');}q.pan-=dt;q.rest=(q.rest||0)-dt;if(q.pan>0)v+=12;q.s+=v*dt;const p=path(q.s),sw=q.pan>0?sin(g.time*7)*3:0;q.x=mix(q.x||p.x,p.x+sw,min(1,dt*6));q.y=mix(q.y||p.y,p.y+1.2,min(1,dt*5));
  if(gap<4&&hypot(q.x-g.x,q.y-g.y,gap)<4.6||gap<-3){const k=g.reg;q.on=0;q.away=1.6;g.got.push(k);g.score+=5000*g.mult;g.hun=min(100,g.hun+34);g.caught=true;say(LUNCH[k][0],'Got it back! +'+fmt(5000*g.mult),'big');slots(k);if(band)band.caught();W.flash('#fff0c0',.22);burst(q.x,q.y,-q.s,60,i=>lc(i%4?'#ffffff':LUNCH[k][1]),13,5,2);C.parts[k].visible=false;g.v=min(74,g.v+8);g.slow=.55;g.shake=max(g.shake||0,.7);buzz([20,30,60]);if(k===3)quote(PIG);}}
 if(q.away>0){q.away-=dt;q.s+=75*dt;q.y+=26*dt;q.x+=9*dt;}
 if(!g.free){g.hun-=dt*(1.75+.24*g.reg);if(g.hun<45&&!g.hw1){g.hw1=1;say('Getting hungry','Donuts fill the bar');}if(g.hun<20&&!g.hw2){g.hw2=1;say('Starving!','Eat something — quick','hot');}if(g.hun<22&&floor(g.time*1.6)!==g.lb){g.lb=floor(g.time*1.6);if(band)band.low();}if(g.hun<=0){g.hun=0;done(false);return;}}
 const R=floor(g.s/LR);if(R!==g.reg){if(!g.free&&R<NR&&!g.caught&&g.reg<NR)say(LUNCH[g.reg][0]+' got away','','hot');if(g.free||R<NR)region(g.free?R:R);}
 if(!g.free&&g.s>END)done(true);}
const cols=(s,wet)=>{const[i,j,f]=regAt(s),R=REG[f>.5?j:i];return wet?()=>lc('#eaf6ff',1.1):i=>i%3===0?lc(R.g2,1.2):lc(i%2?R.f1:R.f2,1.1);};
function done(win){const g=G;g.st=win?'sunset':'fall';g.et=0;ui('end');const n=g.got.length;$('roll').classList.remove('on');if(win){C.g.root.visible=false;g.score+=n*3000;let y=0;for(const k of[0,1,2,3,4,5,6]){const m=C.parts[k];W.sc.add(m);m.visible=g.got.includes(k);m.scale.setScalar(.8);m.userData.y=y;if(m.visible)y+=[.36,.20,.17,.13,.14,.22,0][k]*.8+.03;}}
 const b=+(store(pk('nlc-best'))||0),rec=g.score>b;if(rec)store(pk('nlc-best'),round(g.score));
 $('eh').textContent=win?(n===7?'The whole sandwich':n>4?'Most of a sandwich':n>1?'Some of a sandwich':n?'It’s just '+LUNCH[g.got[0]][0].toLowerCase():'An air sandwich'):'Too hungry to fly';$('es').textContent=fmt(g.score);$('ep').textContent=(rec?'New best. ':b?'Best so far: '+fmt(b)+'. ':'')+(win?'Lunch, 5:04 PM. ':'He landed in '+REG[min(6,g.reg)].n.replace('The ','the ')+'. ')+n+' of 7 pieces, '+g.donuts+' donuts.';if(win&&n===7)quote(PIG,'Pé-jôn has never lost a chase.');else if(win)quote(PIG,'Pé-jôn has lost a lot of sandwiches.');if(band)band.over(win);
 const t=getTop();$('hsentry').hidden=!(g.score>0&&(t.length<10||g.score>t[t.length-1].s));drawTop();}
function slots(k=-1){$('sl').innerHTML=LUNCH.map((l,i)=>`<i style="--c:${l[1]}" class="${G.got.includes(i)?'on':''}${i===k?' new':''}"></i>`).join('');$('sl').setAttribute('aria-label',G.got.length+' of 7 sandwich pieces');}
/* ---------- a frame ---------- */
const cp=V(),ct=V(),up=V();
function update(dt){const g=G;if(g.slow>0){g.slow-=dt;dt*=.45;}g.time+=dt;g.force=max(0,g.force-dt);g.shake=max(0,(g.shake||0)-dt*2.2);const U=W.U,cam=W.cam;let k=1;
 if(g.st==='fly')fly(dt);
 if(g.st==='title'){ // he waits on the roof at dawn
  const a=g.time*.10+2.5;g.s=2;g.x=route(2);const ry=C.roofY+1.05;C.hero(g.x,ry+.55+.1*sin(g.time*2),-g.s,0,1.22,0,g.time*3,.30,0,0,0);cp.set(g.x+sin(a*.9)*2.2+.4,ry+2.5+.4*sin(g.time*.2),-g.s+10.5);ct.set(g.x,ry+(W.cw<W.ch0?-.3:1.2),-g.s-8);cam.fov=W.cw<W.ch0?62:50;g.v=36;cam.position.copy(cp);cam.up.set(0,1,0);cam.lookAt(ct);}
 else if(g.st==='fly'){const dive=sm(.1,.6,-g.pit),am=max(g.flap*1.15,(1-dive)*(.16+.30*sm(.05,.5,g.pit)));g.fl+=dt*(g.flap>0?17:5.5+6*sm(.05,.5,g.pit));g.spin=g.tum>0?g.spin+dt*(g.tum>.4?9:4):g.spin*exp(-dt*6);if(abs(g.spin)>PI)g.spin-=TAU2*sign(g.spin);C.hero(g.x,g.y,-g.s,g.yaw,g.pit*.9,g.bank*.95,g.fl,am,dive*.9+g.low*0,g.time,g.spin);
  const por=W.cw<W.ch0,bk=por?10.4:9.2,ra=Math.atan(routeD(g.s+14)),lk=mix(ra,g.yaw,.45);up.set(g.x-sin(lk)*bk*cos(g.pit*.5)+0,g.y+(por?3.9:3.4)-sin(g.pit)*bk*.55,-g.s+cos(lk)*bk);const fl=max(H(up.x,-up.z),0)+1.3;if(up.y<fl)up.y=fl;cp.x=g.hold?mix(cp.x,up.x,min(1,dt*9)):up.x;cp.y=g.hold?mix(cp.y,up.y,min(1,dt*7)):up.y;cp.z=up.z;g.hold=1;
  ct.set(g.x+sin(lk)*26,g.y+(por?1.6:2.4)+sin(g.pit)*15,-g.s-cos(lk)*26);const sh=g.shake*.35;cam.position.set(cp.x+(random()-.5)*sh,cp.y+(random()-.5)*sh,cp.z);cam.fov+=((por?72:60)+(g.v-37)*.42-cam.fov)*min(1,dt*4);const r=g.bank*.16;cam.up.set(sin(r+lk*0),cos(r),0);cam.lookAt(ct);}
 else{ // the end: hover and turn
  g.et+=dt;const w=g.st==='sunset',e=sm(0,2.2,g.et);if(w){g.s+=(g.v*(1-e))*dt;g.y=mix(g.y,6.2,min(1,dt*1.5));}else{g.s+=g.v*(1-e)*dt;g.y=mix(g.y,max(H(g.x,g.s),0)+1.5,min(1,dt*1.5));}g.fl+=dt*(w?6:2);const yw=w?-e*2.55:0;C.hero(g.x,g.y,-g.s,yw,w?.95*e:mix(g.pit,0,e),0,g.fl,w?.5:.1*(1-e),0,g.time,g.spin*=exp(-dt*4));
  const por=W.cw<W.ch0,a=w?.12*sin(g.et*.3)-.1:g.et*.12,R=por?12.5:10;cam.position.lerp(V(g.x+sin(a)*R,g.y+(w?1.9:3),-g.s+cos(a)*R),min(1,dt*2.2));if(cam.position.y<2)cam.position.y=2;ct.lerp(V(g.x+(por?0:-3.5),g.y+(por?(w?-1.3:-2):.4),-g.s-4),min(1,dt*2.5));cam.up.set(0,1,0);cam.fov+=((por?62:50)-cam.fov)*min(1,dt*2);cam.lookAt(ct);
  if(w)for(const m of C.parts)if(m.visible){const i=C.parts.indexOf(m),q=sm(.8+i*.22,1.5+i*.22,g.et);m.position.set(g.x+(por?-.1:1.5),g.y+(por?-2.9:.7)+m.userData.y*1.25+(1-q)*14+.1*sin(g.time*2),-g.s+2.3);m.rotation.y=g.time*.8;m.visible=true;}}
 cam.updateProjectionMatrix();
 const q=g.g;if(C.g.root.visible){const on=q.on||q.away>0;if(on){const p=path(q.s+4);C.gull(q.x,q.y,-q.s,Math.atan(routeD(q.s)),clamp((p.y+1.2-q.y)*.08,-.4,.5),clamp((p.x-q.x)*.12,-.6,.6),g.time*(q.pan>0?20:10),q.pan>0);}else C.g.root.position.y=-500;}
 if(g.st==='title'){const a=g.time*.5;C.g.root.visible=true;C.parts.forEach((m,i)=>m.visible=i===6&&m.parent===C.g.bag);C.gull(g.x+sin(a)*6,C.roofY+3.9+sin(a*1.7)*.8,-g.s-9,-cos(a)*1.1,0,-cos(a)*.3,g.time*9,0);}
 for(const d of g.D)d.k=clamp(1+(d.s-g.s+1)/3,.001,1);C.setDonuts(g.D,g.time);for(const b of C.bal)if(b.o.visible){b.o.position.set(b.x+sin(g.time*.3+b.s)*1.2,b.y+sin(g.time*.5+b.s)*.9,-b.s);b.m.rotation.y=atan2(cam.position.x-b.x,cam.position.z+b.s);if(b.s<g.s-40||b.s>g.s+1100)b.o.scale.setScalar(.001);else b.o.scale.setScalar(1);}
 C.roof.position.set(route(0),H(route(0),0)-1,2);C.roof.visible=g.s<60;{const s=g.s+34+14*sin(g.time*.23),x=route(s)+30,y=H(x,s);const i=regAt(s);const ok=i[0]!==2&&!(i[1]===2&&i[2]>0)&&s<LR*6&&g.st!=='title';C.car.visible=ok;C.car.position.set(x,y+.1,-s);C.car.rotation.set(Math.atan((H(x,s+2)-y)/2),-Math.atan(routeD(s)),0,'YXZ');}
 U.ply.value.set(g.x,g.y,-g.s);U.low.value=g.st==='fly'?g.low:0;U.spd.value=g.st==='fly'?sm(46,74,g.v)*1.1:0;
 if(g.st==='fly'){$('score').textContent=fmt(g.score);$('mu').textContent=g.mult>1?'×'+g.mult:'';$('hf').style.transform='scaleX('+clamp(g.hun/100)+')';$('hy').classList.toggle('low',g.hun<22);let gpT=g.free?REG[g.reg%NR].n:q.on?'Gull: '+max(0,round(q.s-g.s))+' m':g.caught?'Got it!':'';if(q.on&&!g.free){let brg=atan2(q.x-g.x,q.s-g.s)-g.yaw;while(brg>PI)brg-=TAU2;while(brg<-PI)brg+=TAU2;gpT+=(abs(brg)>2.6?' ↩':brg>.55?' ▶':brg<-.55?' ◀':'');}$('gp').textContent=gpT;[...$('fe').children].forEach((e,i)=>e.style.opacity=clamp(g.wing-i,.18,1));}
 if(band){band.tick({e:g.st==='title'||g.st==='fall'?.5:g.st==='fly'?clamp(.5+g.mult*.06+(g.skim>0?.1:0)):.9,song:g.st==='title'?'sun0':g.st==='fall'?'sun0':REG[regAt(g.s+40)[regAt(g.s)[2]>.5?1:0]].song,pause:g.pause,moon:0,force:g.force>0});band.wind(g.st==='fly'?sm(20,76,g.v):.05,g.low);}
 W.draw(dt,g.s);}
function ui(s){document.body.dataset.s=s;G.pause=0;$('pau').hidden=true;$('title').hidden=s!=='title';$('end').hidden=s!=='end';$('hud').hidden=s!=='fly';$('pb').hidden=s!=='fly';$('nx').hidden=!(s==='fly'&&G.free);document.body.classList.toggle('free',!!G.free);$('ban').classList.toggle('on',s==='fly'&&$('ban').classList.contains('on'));if(s==='title'){$('pops').textContent='';$('quote').classList.remove('on');const b=+(store(pk('nlc-best'))||0);$('bs').textContent=b?'Best: '+fmt(b):'';}}
function pause(v){if(G.st!=='fly')return;G.pause=v;$('pau').hidden=!v;G.tx=G.ty=0;}
function boot(){try{W=new World($('c'));C=new Cast(W);}catch(e){console.error(e);$('tg').textContent='This game needs WebGL 2, which this browser doesn’t have turned on.';$('go').hidden=$('fp').hidden=true;return;}
 ui('title');const cv=$('c');let id=null,ox=0,oy=0,t0=0,mv=0;const R=()=>min(95,innerWidth*.22);
 cv.addEventListener('pointerdown',e=>{e.preventDefault();audio();if(G.pause)return;if(id!==null){flap();return;}id=e.pointerId;ox=e.clientX;oy=e.clientY;t0=performance.now();mv=0;try{cv.setPointerCapture(id)}catch(_){}});
 cv.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;let dx=e.clientX-ox,dy=e.clientY-oy;mv=max(mv,hypot(dx,dy));const r=R(),l=hypot(dx,dy);if(l>r){ox+=dx*(1-r/l);oy+=dy*(1-r/l);dx*=r/l;dy*=r/l;}const c=v=>sign(v)*pow(abs(v),1.25);G.tx=clamp(c(dx/r),-1,1);G.ty=clamp(-c(dy/r),-1,1);});
 const end=e=>{if(e.pointerId!==id)return;id=null;G.tx=G.ty=0;if(e.type==='pointerup'&&performance.now()-t0<230&&mv<14)flap();};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
 for(const k of['touchend','pointerup','click'])document.addEventListener(k,()=>audio(),{passive:true,capture:true});
 const K={},key=()=>{G.tx=(K.ArrowRight||K.d?1:0)-(K.ArrowLeft||K.a?1:0);G.ty=(K.ArrowUp||K.w?1:0)-(K.ArrowDown||K.s?1:0);};addEventListener('keydown',e=>{if(e.target&&e.target.tagName==='INPUT')return;const k=e.key.length===1?e.key.toLowerCase():e.key;if(k.startsWith('Arrow')||k===' ')e.preventDefault();if(e.repeat)return;if(k===' ')flap();else if(k==='Escape'||k==='p')pause(!G.pause);else{K[k]=1;key();}});addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(K[k]){K[k]=0;key();}});
 $('go').onclick=$('ag').onclick=()=>start(0);$('fp').onclick=$('af').onclick=()=>start(1);$('pb').onclick=()=>pause(1);$('re').onclick=()=>pause(0);$('qu').onclick=()=>{G.st='title';G.free=0;G.D=[];ui('title');};$('nx').onclick=()=>start(1,(floor(G.s/LR)+1)%NR);
 $('snd').onclick=()=>{muted=!muted;if(band)band.out.gain.value=muted?0:.8;$('snd').textContent=muted?'Sound is off':'Sound is on';};$('chk').onclick=()=>soundCheck(t=>{$('chs').textContent=t;});
 addEventListener('resize',()=>W.resize());document.addEventListener('visibilitychange',()=>{if(document.hidden){pause(1);if(ac)ac.suspend().catch(()=>{});}else if(ac)wake();});
 let last=performance.now(),slow=0,man=0;const loop=t=>{if(!man){const raw=(t-last)/1000;last=t;if(raw<.25){slow+=((raw>.0235?1:0)-slow)*.03;if(slow>.6&&W.q>.45){W.q=max(.45,W.q-.15);W.resize();W.grass.geometry.instanceCount=min(W.grass.geometry.instanceCount,round(15000*W.q));W.flow.geometry.instanceCount=min(W.flow.geometry.instanceCount,round(13000*W.q));slow=0;}}if(G.pause){if(band)band.tick({e:.5,song:REG[regAt(G.s)[0]].song,pause:1});}else update(min(.045,raw));}requestAnimationFrame(loop);};requestAnimationFrame(loop);
 window.NLC={G,W,C,start,pause,flap,manual(){man=1;},adv(n,dt=1/60,dr=1){const d=W.draw;for(let i=0;i<n;i++){W.draw=dr&&i===n-1?d:(q,s)=>{W.t+=q;W.scenery(s);for(let k=0;k<W.PN;k++)if(W.pv[k].l>0)W.pv[k].l-=q;};W.draw=W.draw.bind(W);update(dt);}delete W.draw;}};}

/* ANGELES PRODUCTIONS gates: presents, then a one-time phone/computer chooser */
(function(){var D=null;try{D=localStorage.getItem('nlc-device');}catch(e){}
function gatesDone(){var p=document.getElementById('presents'),c=document.getElementById('chooser');if(p)p.classList.remove('on');if(c)c.classList.remove('on');}
function toChooser(){var p=document.getElementById('presents');if(p)p.classList.remove('on');if(D){document.body.dataset.device=D;gatesDone();}else document.getElementById('chooser').classList.add('on');}
function pick(d){try{localStorage.setItem('nlc-device',d);}catch(e){}D=d;document.body.dataset.device=d;gatesDone();}
var pr=document.getElementById('presents');
if(pr){pr.addEventListener('click',toChooser);setTimeout(function(){if(pr.classList.contains('on'))toChooser();},2600);}
var dp=document.getElementById('devPhone'),dc=document.getElementById('devComp');
if(dp)dp.addEventListener('click',function(){pick('phone');});
if(dc)dc.addEventListener('click',function(){pick('computer');});
var sw=document.getElementById('devSwap');
if(sw)sw.addEventListener('click',function(){document.getElementById('chooser').classList.add('on');});
if(D)document.body.dataset.device=D;
/* shared top-10: initials entry on the end screen */
var sv=document.getElementById('hssave'),nm=document.getElementById('hsname');
if(nm)nm.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Enter'&&sv)sv.click();});
if(sv)sv.addEventListener('click',function(){var n=((nm&&nm.value)||'ACE').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3)||'ACE';var t=getTop();t.push({n:n,s:round(G.score)});t.sort(function(a,b){return b.s-a.s;});store('nlc-top',JSON.stringify(t.slice(0,10)));var en=document.getElementById('hsentry');if(en)en.hidden=true;drawTop();});
drawTop();})();
