/* Pigeon's Pinball: dot display, controls and the loop. */
const $=i=>document.getElementById(i);
/* 5 by 7 dot font, one byte per column */
const FONT={};{const s='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?.,\'-:+/%$() ',d='7E1111117E 7F49494936 3E41414122 7F4141221C 7F49494941 7F09090901 3E41495932 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F020C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E 7F09192946 4649494931 01017F0101 3F4040403F 1F2040201F 3F4038403F 6314081463 0708700807 6151494543 3E5149453E 00427F4000 4261514946 2141454B31 1814127F10 2745454539 3C4A494930 0171090503 3649494936 064949291E 00005F0000 0201510906 0060600000 0080703000 0000070000 0808080808 0036360000 08083E0808 2010080402 2313086462 242A7F2A12 001C224100 0041221C00 0000000000'.split(' ');[...s].forEach((c,i)=>FONT[c]=d[i].match(/../g).map(h=>parseInt(h,16)));}
const px=new Uint8Array(4096),dot=(x,y,v)=>{x|=0;y|=0;if(x>=0&&x<128&&y>=0&&y<32){const i=y*128+x;if(v>px[i])px[i]=v;}};
const cleanT=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u2018\u2019]/g,"'").toUpperCase(),tw=(s,k=1)=>cleanT(s).length*6*k-k;
function text(s,x,y,k=1,v=255){for(const c of cleanT(s)){const f=FONT[c]||FONT[' '];for(let i=0;i<5;i++)for(let j=0;j<7;j++)if(f[i]>>j&1)for(let a=0;a<k;a++)for(let b=0;b<k;b++)dot(x+i*k+a,y+j*k+b,v);x+=6*k;}}
const mid=(s,y,k=1,v=255,l=0,r=128)=>text(s,l+((r-l-tw(s,k))>>1),y,k,v);
const fit=(s,y,v,l,r)=>{const w=r-l;if(tw(s,2)<=w)mid(s,y,2,v,l,r);else if(tw(s)<=w)mid(s,y+4,1,v,l,r);else scroll(s,y+4,v,l,r);};
const scroll=(s,y,v,l,r,sp=34)=>{const w=tw(s)+26,o=(dT*sp)%w,b=px.slice();text(s,l-o+8,y,1,v);text(s,l-o+8+w,y,1,v);for(let j=y;j<y+7;j++)for(let i=0;i<128;i++)if(i<l||i>=r)px[j*128+i]=b[j*128+i];};
/* guard portraits, turned into dots */
const fc=document.createElement('canvas');fc.width=fc.height=32;const fg=fc.getContext('2d',{willReadFrequently:true}),faceC={};
function face(i,x){let d=faceC[i];if(!d){const im=view.faces;if(!im.complete||!im.naturalWidth)return;fg.fillStyle='#000';fg.fillRect(0,0,32,32);fg.imageSmoothingQuality='high';fg.drawImage(im,(i%8)*144+20,(i>>3)*144+14,112,118,0,0,32,32);const p=fg.getImageData(0,0,32,32).data;d=new Uint8Array(1024);for(let k=0;k<1024;k++){const l=(p[k*4]*.5+p[k*4+1]*.38+p[k*4+2]*.12)/255;d[k]=l<.02?0:clamp(pow(l,.75)*1.05)*255&~15;}faceC[i]=d;}for(let j=0;j<32;j++)for(let k=0;k<32;k++)if(x+k>=0)px[j*128+x+k]=d[j*32+k];}
let msg=null,msgs=[],dT=0,atT=0;const HUES={amber:[1,.34,.05]};
function dmd(dt){dT+=dt;px.fill(0);let hue=HUES.amber;
 if(msg&&(msg.t-=dt)<=0)msg=null;if(!msg&&msgs.length){msg=msgs.shift();msg.T=0;dT=0;}
 const code=S.code;if(code){const c=lc(code.c);hue=[c.r*1.0+.02,c.g*.9+.02,c.b*.9+.02];}
 if(msg){msg.T+=dt;const l=msg.face!=null?34:0,on=msg.T<.35?(msg.T*20|0)%2:1;if(msg.c){const c=lc(msg.c);hue=[c.r,c.g*.9,c.b*.9];}
  if(msg.fx==='rays')for(let y=0;y<32;y++)for(let x=l;x<128;x++){const a=atan2(y-16,x-(l+64-l/2))/PI*9+dT*3;if((floor(a)&1)===0)dot(x,y,26+((x*7+y*13)%3)*8);}
  if(msg.fx==='siren'){const k=(dT*6|0)%2;for(let y=0;y<32;y++)for(let x=0;x<7;x++)if((x+y+(dT*24|0))%6<3){dot(x,y,150);dot(127-x,y,150);}}
  if(msg.fx==='burst'){const q=(msg.T*1.6)%1*76;for(let i=0;i<70;i++){const a=i/70*TAU2;dot(64+cos(a)*q,16+sin(a)*q*.7,150*(1-q/76));dot(64+cos(a)*q*.6,16+sin(a)*q*.45,110);}}
  if(msg.face!=null)face(msg.face,msg.T<.18?(-32+msg.T/.18*32)|0:0);
  const b=msg.b==null?null:typeof msg.b==='number'?fmt(msg.b):msg.b,pad=msg.fx==='siren'?8:1;if(on){if(b){if(typeof msg.b==='number'){fit(msg.a,1,190,l+pad,128-pad);fit(b,17,255,l+pad,128-pad);}else{fit(msg.a,1,255,l+pad,128-pad);tw(b)<=128-l-pad*2?mid(b,21,1,190,l,128):scroll(b,21,190,l+pad,128-pad);}}else fit(msg.a,9,255,l+pad,128-pad);}
 }else if(S.state==='attract'||S.state==='over'){atT+=dt;const sc=floor(atT/4.2)%4;dT%=600;
  if(S.state==='over'&&sc%2===0){mid('FINAL SCORE',2,1,170);fit(fmt(S.score),14,255,0,128);}
  else if(sc===0){face(12,0);fit("PIGEON'S",2,255,33,128);fit('PINBALL',17,255,33,128);}
  else if(sc===1){const i=floor(atT/4.2*7)%CREW.length;face(i,0);fit(CREW[i].name,3,255,34,128);mid(crew.includes(i)?'ON DUTY':'NOT CLOCKED IN',21,1,150,33,128);}
  else if(sc===2){mid('HIGH SCORE',2,1,170);fit(fmt(best),14,255,0,128);}
  else{mid('CREW ON DUTY',2,1,170);mid(crew.length+' / '+CREW.length,14,2,255);}
 }else{const s=fmt(S.score),k=tw(s,2)<=126?2:1;text(s,126-tw(s,k),k===2?2:6,k,255);let l='BALL '+S.ball+(S.mult>1?'  X'+S.mult:'');
  if(saucer.ball)l='IN THE GARAGE';else if(arcade.ball)l='IN THE ARCADE  TOKEN '+S.coins+' OF 3';else if(S.shift&&!S.multi&&!S.wizard)l='RAM THE CIVIC FOR MULTIBALL';else if(S.six>0&&!S.multi)l='CIVIC PAYS 66,600  '+Math.ceil(S.six);else if(S.y2k>0&&!S.multi)l='Y2K BUG X2  '+Math.ceil(S.y2k);else if(saucer.ball)l='IN THE GARAGE';else if(S.wizard)l='UNHOLY CIVIC! ALL SHOTS';else if(S.multi)l='JACKPOTS LIT  '+S.jack;else if(code)l=code.name+' '+(code.goal-code.n)+' LEFT  '+Math.ceil(code.left);else if(S.ready)l='PULL INTO THE GARAGE';else if(S.proph)l='GO: '+SHOT[S.proph.id].n+' '+Math.ceil(S.proph.t);if(S.save>0&&!code&&(dT*2|0)%3===2)l='BALL SAVE ON';if(inLane())l=S.ball>1||T%6<3?'HOLD THE GAS. LET GO.':'SKILL SHOT: FLASHING LETTER';
  if(tw(l)<=126)mid(l,22,1,175);else scroll(l,22,175,0,128);if(code)for(let x=0;x<128*code.left/code.time;x++)dot(x,31,200);else if(S.proph)for(let x=0;x<128*S.proph.t/30;x++)dot(x,31,90);}
 view.dmd(px,hue);}

/* ---------- controls ---------- */
let charge=0,charging=false,paused=false;const keys={},ptr=new Map();
function sides(){let L=!!(keys.L),Rr=!!(keys.R);for(const p of ptr.values())p<0?L=true:Rr=true;const set=(f,on)=>{if(f.on!==on){f.on=on;snd('flip',on,f.s);}};const ok=S.state==='play'&&!paused;if(ok&&L&&!flips[0].on)shiftLanes(-1);if(ok&&Rr&&!flips[1].on)shiftLanes(1);set(flips[0],ok&&L);set(flips[1],ok&&Rr);flips[2].on=flips[0].on;flips[3].on=flips[1].on;}
const cv=$('c');cv.addEventListener('pointerdown',e=>{audio();if(paused||S.state!=='play')return;ptr.set(e.pointerId,e.clientX<innerWidth/2?-1:1);if(inLane())charging=true;sides();try{cv.setPointerCapture(e.pointerId)}catch(_){}});
const pup=e=>{if(!ptr.delete(e.pointerId))return;sides();if(charging&&!ptr.size)release();};cv.addEventListener('pointerup',pup);cv.addEventListener('pointercancel',pup);
function release(){charging=false;plunge(charge);charge=0;}
const KEY=e=>({ArrowLeft:'L',z:'L',a:'L',ArrowRight:'R','/':'R',l:'R',m:'M',' ':'P',ArrowDown:'P',Enter:'P',ArrowUp:'N',n:'N',p:'E',Escape:'E'})[e.key.length===1?e.key.toLowerCase():e.key];
addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('button')&&(e.key==='Enter'||e.key===' '))return;const k=KEY(e);if(!k)return;audio();if(/Arrow| /.test(e.key))e.preventDefault();if(e.repeat)return;keys[k]=1;if(k==='L'||k==='R')cheat(k);if(k==='M')mute();if(k==='E')pause(!paused);if(S.state!=='play'||paused)return;if(k==='N')nudge();if(k==='P'&&inLane())charging=true;sides();});
addEventListener('keyup',e=>{const k=KEY(e);if(!k)return;keys[k]=0;sides();if(k==='P'&&charging)release();});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;ptr.clear();sides();});
const show=id=>{for(const s of['menu','pau','res'])$(s).classList.toggle('on',s===id);document.body.classList.toggle('play',!id);};
function pause(v){if(S.state!=='play'&&S.state!=='between')return;paused=v;ptr.clear();sides();charging=false;charge=0;if(v){roll('pr');$('rl').innerHTML=ROUTES.map(r=>`<li class="${S.routes.includes(r.i)?'on':''}"><b>${r.n}</b> ${r.s.map(x=>SHOT[x].n.toLowerCase()).join(', ')}</li>`).join('');}show(v?'pau':null);if(v)$('go2').focus({preventScroll:true});}
function mute(){muted=!muted;$('snd').textContent=muted?'Sound off':'Sound on';if(band)band.out.gain.setTargetAtTime(muted?0:.8,ac.currentTime,.03);}
function roll(id){$(id).innerHTML=CREW.map((g,i)=>`<i class="${crew.includes(i)?'on':''}" style="background-position:${(i%8)/7*100}% ${(i>>3)/3*100}%" title="${g.name.replace(/"/g,'')}"></i>`).join('');}
const play=()=>{audio();msgs=[];msg=null;show(null);start();document.activeElement&&document.activeElement.blur();};
$('go').onclick=$('again').onclick=play;$('pb').onclick=()=>pause(true);$('go2').onclick=()=>{audio();pause(false);$('go2').blur();};$('quit').onclick=()=>{paused=false;S.state='attract';balls=[];runner=null;donuts=[];S.code=null;show('menu');};$('chk').onclick=()=>soundCheck(t=>{$('chs').textContent=t;});$('skp').onclick=()=>{trk++;$('skp').textContent='Next: '+MIX[ROAD[trk%4]].n.toLowerCase();};$('snd').onclick=()=>{audio();mute();};
for(const k of['touchend','pointerup','click'])document.addEventListener(k,()=>audio(),{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause(true);if(ac)ac.suspend();if(quiet)quiet.pause();}else if(ac){ac.resume();unmutePhone();}});

/* an old code, for people who remember it: works on the title screen, by key or by tapping the sides */
const CODE='LLRRLRLR';let typed='';function cheat(k){if(S.state==='play'||S.state==='between')return;typed=(typed+k).slice(-8);if(typed===CODE){S.cheat=S.cheat?0:1;view.big=S.cheat;snd('cheat');view.flash('#5dff5a',1.6);view.cheer=1.5;$('best').textContent=S.cheat?'Big head mode. Extra life. You remembered.':'Cheats off. Respect.';msg={a:S.cheat?'BIG HEAD MODE':'CHEATS OFF',b:S.cheat?'+1 LIFE':'RESPECT',t:3,T:0,fx:'burst'};dT=0;}}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('button'))cheat(e.clientX<innerWidth/2?'L':'R');});
/* ---------- the table talks, the show answers ---------- */
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
listeners.push((k,a,b,c,d)=>{const V=view;switch(k){
 case'say':{const o=c||{};msgs=msgs.slice(-2);const m={a,b,t:o.t||1.8,T:0,...o};m.t=o.t||1.8;if(!msg||msg.T>.7||(o.t||0)>=2){if(msg&&msg.T<.5)msgs.unshift(msg);msg=m;dT=0;}else msgs.push(m);break;}
 case'bumper':{const o=V.bm[a.i];o.hitT=T;snd('bumper',a);V.lamp(a.x,a.z,o.c,5,.35);V.spark(b.x,.5,b.z,o.c,12,5);V.shake=max(V.shake,.55);buzz(8);break;}
 case'sling':{for(const w of walls)if(w.id===a)w.f=1;snd('sling',b);V.lamp(b.x,b.z,'#ff2fa0',3.5,.25);V.spark(b.x,.4,b.z,'#ff8ad0',7,4);buzz(6);break;}
 case'wall':snd('wall',a,b);break;case'click':snd('click',a);V.spark(a.x,.4,a.z,'#ffffff',6,4);break;
 case'target':snd('target',a);V.lamp(a.x-a.s*.4,a.z,'#ffe14a',4,.4);V.spark(b.x,.5,b.z,'#ffe14a',14,5);break;
 case'ramp':snd('ramp');rails[a].f=1;break;case'drop':snd('wall',12,a);break;case'spin':snd('spin',a);V.spv[c]=a*2.6;if(S.state==='play')add(100*round(a),b);break;
 case'shot':{if(rails[a])rails[a].f=1.4;if(a==='sc')snd('sc');else snd('shot',c);V.lamp(b.x,b.z,SHOT[a].c,4,.5);V.spark(b.x,b.y+.2,b.z,SHOT[a].c,18,5);break;}
 case'called':snd('called');V.flash('#ffe14a',1.4);V.shake=1;V.spark(a.x,a.y+.3,a.z,'#ffe14a',50,8);V.cheer=1;for(const r in rails)rails[r].f=1;buzz([15,30,15]);break;
 case'jackpot':snd('called');V.flash('#ff2fa0',1.2);V.shake=1.1;V.spark(a.x,a.y+.3,a.z,'#ff8ad0',50,8);V.cheer=1;buzz(25);break;
 case'code':snd('code');V.flash(a.c,1.3);V.carHop=1;if(a.id==='brown')snd('hell');if(a.id==='blue')snd('tape');if(a.id==='gray')snd('modem');break;case'predict':snd('page');break;case'prog':snd('target',{x:b.x});V.flash(a.c,.5);V.spark(b.x,.6,b.z,a.c,16,6);break;
 case'codewin':snd('win');V.flash(a.c,1.8);V.shake=1.3;V.cheer=1.6;for(let i=0;i<5;i++)V.spark(CX+(random()-.5)*6,.6,(random()-.5)*12,a.c,24,8);break;
 case'codefail':snd('fail');break;case'guard':{snd('guard');const o=V.bm.reduce((m,o)=>o.hitT>m.hitT?o:m);if(a===12)V.carHop=1;else V.putGuard(o,a);if(b)V.nut(a);V.lamp(CX,2.5,'#ffe14a',4,1);V.cheer=.8;break;}
 case'nos':snd('nos');V.nosF[b]=1;V.lamp(a.x,a.z,'#2ad8ff',6,.6);V.spark(a.x,.4,a.z,'#8af0ff',30,7);V.shake=max(V.shake,.6);a.gold=max(a.gold,1);buzz(15);break;
 case'disc':snd('scratch');V.lamp(a.x,a.z,'#ff8af0',4,.5);V.spark(a.x,.3,a.z,'#c8f0ff',18,5);break;
 case'mag':if(b==='bite'){snd('hell');V.carHop=1.2;V.flash('#ff2410',.8);}else{snd('saved');V.flash('#b06aff',.9);}buzz(30);break;
 case'magoff':snd('statue');V.spark(a.x,.6,a.z,b==='bite'?'#ff5a1c':'#b06aff',40,8);V.shake=max(V.shake,1);if(b==='bite')V.carHop=1;break;
 case'bag':snd('kick',a);V.flash('#5dff5a',.9);V.spark(a.x,.4,a.z,'#ffffff',40,7);V.shake=1;buzz(25);break;
 case'route':snd('route',c);V.flash(c?'#ffe14a':'#2ad8ff',1);V.spark(b.x,b.y+.3,b.z,'#ffe14a',40,7);V.cheer=.8;buzz([10,20,10]);break;
 case'life':snd('win');V.flash('#5dff5a',1.6);V.cheer=1.5;break;case'lane':snd('target',{x:a.x});V.lamp(a.x,a.z,'#2ad8ff',4,.4);break;
 case'nosfull':snd('win');V.flash('#2ad8ff',1.2);break;case'six':snd('hell');V.flash('#ff2410',1.8);V.carHop=1.4;break;case'y2k':snd('modem');V.flash('#5dff5a',1.6);break;case'y2kend':snd('fail');break;
 case'shift':snd('win');V.flash('#ffe14a',1.5);V.carHop=1;buzz([20,40,20]);break;case'gear':V.shake=1.4;break;case'heads':V.heads();break;
 case'statue':snd('statue');V.carHop=1;V.spark(statue.x+(random()-.5)*2,1.6,statue.z+1.4,'#ff5a1c',34,7);V.lamp(statue.x,statue.z+1,'#ff3a1c',6,.5);V.shake=max(V.shake,.8);break;
 case'runner':snd('runner');V.shake=1;V.spark(a.x,.9,a.z,'#ffffff',34,6);break;case'donut':snd('donut',a.k);V.spark(a.x,.4,a.z,'#ff9ac8',26,6);V.lamp(a.x,a.z,'#ff9ac8',4,.5);break;
 case'drain':snd('drain');break;case'multi':case'wizard':snd('multi');V.carHop=1.5;if(k==='wizard')snd('hell');V.flash('#ff2fa0',2);V.cheer=2;break;case'kick':snd('kick',a);V.spark(a.x,.4,a.z,'#ffe14a',18,6);V.shake=max(V.shake,.7);break;
 case'plunge':snd('plunge',a);break;case'serve':snd('serve');if(S.skill)trk++;break;case'start':snd('start');V.flash('#ffe14a',1.2);V.cheer=1;break;case'saved':snd('saved');break;case'nudge':V.shake=1.1;snd('wall',20,{x:0});buzz(20);break;
 case'over':snd('over',a);roll('rr');$('rs').textContent=fmt(S.score);$('rh').textContent=a?'New high score':'Game over, dude';$('rt').textContent=`You answered ${S.calledAll} ${S.calledAll===1?'page':'pages'}, found ${S.routes.length} of ${ROUTES.length} combos and reached ${ORD[min(6,S.gear)].toLowerCase()} gear. ${crew.length} of ${CREW.length} guards on duty.`;setTimeout(()=>{if(S.state==='over')show('res');},900);if(a)V.cheer=2;break;}});

/* ---------- loop ---------- */
let trk=random()*4|0,onAir='LATE FEES',view=null,last=0,slow=0,cnt=0,manual=false;
function tickAll(dt){if(charging&&S.state==='play')charge=min(1,charge+dt*1.1);if(!paused){if(S.state==='play')physics(dt);rules(dt);}dmd(paused?0:dt);}
function frame(t){if(!manual)requestAnimationFrame(frame);if(!last){last=t;return;}const raw=(t-last)/1000;last=t;if(document.hidden)return;const dt=min(raw,.05);tickAll(dt);view.frame(dt,charge);
 if(band&&ac.state==='running')band.tick({e:S.state==='play'?(S.multi||S.wizard?1:S.code?.85:.5+.12*min(3,S.streak)+(S.comboT>0?.1:0)):.42,pause:paused,moon:!!(S.code&&S.code.id==='moon'),hot:!!(S.multi||S.wizard),shop:S.state!=='play'&&S.state!=='between',trk});
 if(band&&band.song!==onAir){onAir=band.song;if(S.state==='play'&&!S.multi&&!S.wizard&&!inLane())msgs.push({a:'NOW PLAYING',b:onAir,t:2.2,T:0});}
 slow+=raw;if(++cnt===45){const a=slow/45;if(a>.0225&&a<.4&&view.q>.5){view.q*=.84;view.resize();}slow=cnt=0;}}
function boot(){try{view=new View(cv);}catch(e){console.error(e);$('load').textContent='This game needs WebGL, which this browser has turned off.';return;}
 view.calm=matchMedia('(prefers-reduced-motion:reduce)').matches;$('load').hidden=true;$('go').hidden=false;$('best').textContent=best?'High score '+fmt(best):'Three lives. No late fees.';roll('mr');let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>view.resize(),120);});
 document.fonts&&Promise.all(['400 40px Bungee','400 40px "Permanent Marker"'].map(f=>document.fonts.load(f))).then(()=>view.paint()).catch(()=>{});document.fonts&&document.fonts.load('400 60px "Faster One"').then(()=>view.paint()).catch(()=>{});requestAnimationFrame(frame);
 window.PIN={S,view,cheat,flips,get balls(){return balls},get band(){return band},Score,bankReady,manual(){manual=true},adv(n,dt=1/60,d=1){for(let i=0;i<n;i++){tickAll(dt);if(i>=n-d)view.frame(dt,charge);}},plunge,beginCode,multiball,wizard,sides,get runner(){return runner},CODES,progress,onShot,get msg(){return msg},saucer,rails,arcade,lanes,drops,ROUTES,boost,multi};}

/* house gates: presents, then a one-time phone/computer chooser (remembered) */
let savedDevice=null;try{savedDevice=localStorage.getItem('cbp-device');}catch(e){}
function setDevice(d){document.body.dataset.device=d;try{localStorage.setItem('cbp-device',d);}catch(e){}}
if(savedDevice)document.body.dataset.device=savedDevice;
const pickDevice=d=>{setDevice(d);$('chooser').classList.remove('on');};
$('presents').addEventListener('click',()=>{$('presents').classList.remove('on');if(!savedDevice)$('chooser').classList.add('on');});
$('devPhone').addEventListener('click',()=>pickDevice('phone'));
$('devComp').addEventListener('click',()=>pickDevice('computer'));
$('devSwap').addEventListener('click',()=>$('chooser').classList.add('on'));
