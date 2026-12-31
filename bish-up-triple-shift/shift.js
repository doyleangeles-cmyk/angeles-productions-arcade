/* The shift: the list of calls, everything that carries over between them, and the rule card.
   Each rule lives in its own file and registers itself in G.MODES with enter, update, draw and chip. */
const G=(()=>{
const{$,clamp,held,edge,fx,sfx,say,store,box}=K,MODES={},FULL=1200;
const RULE={
 run:{n:'RUN',c:'#e7b94a',ink:'#1a1405',a:'Shoulder',b:'Jump',crew:'Gurty',
  keys:[['↓','Duck under doorframes'],['K or ↑','Jump gurneys and wet floors. Some gurneys roll at you.'],['J or Space','Shoulder through anything. Goes on the bill.'],['L','Backup: Gurty clears the hall']],
  touch:'Stick down to duck doorframes. Jump gurneys and wet floors. Shoulder goes through anything, and onto the bill. Gurty clears the hall when backup is full.'},
 hold:{n:'HOLD',c:'#4fc4bd',ink:'#08211f',a:'Shove',b:'Brace',crew:'Missile',
  keys:[['Gowns ✕','Patients. Stop every one.'],['Scrubs ✓','Nurses and PCTs. Get out of their lane and let them by.'],['↑ ↓','Change lanes'],['J or Space','Shove a patient. Tough ones need a few.'],['Hold K','Brace: blocks the lanes beside you, nurses too'],['L','Backup: Missile talks the patients down']],
  touch:'Stop the patients (gowns, red ✕). Move out of the way for nurses and PCTs (scrubs, green ✓). Stick up or down changes lanes. Shove patients back. Brace blocks the lanes beside you, nurses too.'},
 fight:{n:'FIGHT',c:'#ff6a5e',ink:'#2a0705',a:'Swing',b:'Charge',crew:'Riot Line',
  keys:[['Arrows','Move'],['J or Space','Swing. The third in a row is a body slam.'],['K','Shield Charge. Goes right through attacks.'],['L','Backup: Riot Line, all three guards at once']],
  touch:'Move with the stick. Three swings in a row end in a body slam. Charge goes right through attacks. Riot Line hits everything when backup is full.'}};
/* w = wing (colours), lv = how hard. Rules never repeat back to back. */
const SCENES=[
 {r:'run',at:'3:00 PM',w:0,lv:0,len:6000,to:'ER',g:'Get to the ER. The Charge Nurse just unlocked it.',say:['chief','Shift change! Everybody clock out early!'],end:'Every doorframe in this building fears me.'},
 {r:'hold',at:'3:20 PM',w:0,lv:0,pool:'gown,gown,gus',n:8,staff:'fay,ana',m:5,gap:1.6,sign:'EMERGENCY',end:'Nurses first. Always.',g:'Keep the nurses safe. Let them out, keep the patients in.',say:['crystal','Bay 6 is empty, baby. So are Bays 1 through 5.']},
 {r:'fight',at:'4:00 PM',w:0,lv:0,rooms:['rrr','rrcr'],boss:'vend',g:'Pillow fight in the waiting room. The vending machine started it.',say:['crystal','That vending machine has eaten nine hundred dollars and it’s still hungry.']},
 {r:'run',at:'5:00 PM',w:2,lv:2,len:7600,to:'CAFETERIA',g:'She has the cafeteria keys now. Go.',say:['chief','You can’t catch me! I walk twelve miles a shift!'],end:'Smells like nachos. And trouble.'},
 {r:'hold',at:'5:30 PM',w:2,lv:2,pool:'gown,gus,walt,gus',n:13,staff:'ana,bea,eve,fay',m:8,gap:1.2,sign:'CAFETERIA',end:'Enjoy your lunch, ladies. I got the door.',g:'Nurses are going to lunch. Patients are not.',say:['crystal','Watch the ones who switch lanes, baby. They do it whenever they feel like it.']},
 {r:'fight',at:'6:15 PM',w:2,lv:1,rooms:['ccrm'],boss:'bird',g:'Pillow fight in the cafeteria. And Crystal Balls is up to something.',say:['crystal','There is nothing in my pocket, baby. Why would you ask me that?']},
 {r:'run',at:'7:15 PM',w:5,lv:4,len:8400,to:'MORGUE',g:'She cut through the morgue. Nobody else will go.',say:['chief','Shortcut! Nobody down here is going to tell on me!'],end:'It was Roberts’s radio. He dropped it.'},
 {r:'hold',at:'8:00 PM',w:3,lv:4,pool:'otis,gus,walt,hank,gown',n:12,staff:'cici,dee,eve,fay',m:7,gap:1.2,last:'sixteen',sign:'ICU',end:'Everybody get to their cars safe.',g:'Let the staff by. Stop the patients. She unlocked Room 16, too.',say:['angeles','It looks nice and calm today, want a donut?']},
 {r:'run',at:'8:40 PM',w:7,lv:5,len:8000,to:'ROOF ACCESS',g:'The helicopter is warming up. Get upstairs.',say:['chief','My ride is here! Somebody chart that!'],end:'I’m closer to the ceiling up here.'},
 {r:'fight',at:'9:15 PM',roof:1,lv:2,rooms:['rrcm'],boss:'chief',until:.5,g:'Corner her on the helipad.',say:['crystal','They call her the Charge Nurse, baby. Guess what she does.']},
 {r:'run',at:'9:45 PM',w:6,lv:6,len:7200,chase:1,to:'HELIPAD',g:'She went back inside! Stay on her tail.',say:['chief','Can’t stay! I have a call light!'],end:'End of the hall, boss.'},
 {r:'hold',at:'10:10 PM',roof:1,lv:5,pool:'gown,gus,walt',n:9,staff:'ana,bea,fay',m:6,gap:1,last:'chief',sign:'',g:'Nurses can board, patients can’t. And neither can she: she has the keys.',say:['chief','Out of my way! I’m off the clock!']},
 {r:'fight',at:'10:30 PM',roof:1,lv:2,rooms:[],boss:'chief',from:.5,g:'She’s out of doors. Get the keys back.',say:['crystal','No more doors, boss. Just the big man.']}];
const COST={frame:['Doorframe, removed by shoulder',850],door:['Door, closed at the time',420],gurney:['Gurney, now two gurneys',300],vend:['Vending machine, plus snacks',2400],dent:['Forehead-shaped dent',95],nurse:['Apology flowers for a nurse',45],cart:['Crash cart, crashed',180],care:['Ice pack and a lie-down',500],paper:['Paperwork for a patient who got away',300]};
const money=t=>'$'+t.toLocaleString('en-US');
const best=store.get('kmcTripleShift',{low:null,reach:0});
/* S is what carries over from call to call */
const S={i:0,hp:FULL,radio:0,bill:{},total:0,out:[],late:false,early:0,turned:0,waved:0,kos:0,caught:0,downs:0,time:0,seen:0,cont:false};
let st='title',mode=null,sc=null,snap=null,cardT=0,wait=false,doneT=0,door=0,known={},tt=0;

const gain=n=>{const was=S.radio;S.radio=Math.min(100,S.radio+n*.7);if(was<100&&S.radio>=100){sfx.coin();fx.word(K.view.W/2,K.view.H*.3,'BACKUP READY','#ffd86b',34)}};
function charge(k,x,y){const c=COST[k];S.bill[k]=(S.bill[k]||0)+1;S.total+=c[1];if(x!==undefined){fx.word(x,y,'−'+money(c[1]),'#ffd86b',28);sfx.cash()}}
let tries=0;const ease=()=>1-Math.min(.5,tries*.1); // every retry of a call hurts a little less
function hurt(n){if(st!=='play')return;S.hp-=n*ease();if(S.hp<=0)down()}
function heal(n){S.hp=Math.min(FULL,S.hp+n)}
function down(){if(st!=='play')return;S.hp=0;st='down';doneT=1.5;S.downs++;sfx.stomp();fx.shake(12)}
function done(t=1.9){if(st!=='play')return;st='done';doneT=t;sfx.win();K.hush();if(sc.end)say('rook',sc.end,2.2)}

function go(i,again){
 S.i=i;sc=SCENES[i];mode=MODES[sc.r];
 if(!again){tries=0;if(i)heal(60);snap=JSON.stringify({hp:S.hp,radio:S.radio,bill:S.bill,total:S.total,out:S.out,late:S.late,early:S.early})}
 if(!S.cont){best.reach=Math.max(best.reach,i);store.set('kmcTripleShift',best)}
 // what the last call did to this one
 const n=S.out.length,note=sc.r==='run'?(n?`${n===1?'One patient':n+' patients'} got out. Catch ${n===1?'them':'them all'} on the way.`:''):S.late?'You got here late, so there are more of them.':S.early?`You got here early. Backup +${S.early}.`:'';
 if(S.early){S.radio=Math.min(100,S.radio+S.early);S.early=0}
 fx.clear();K.hush();$('boss').hidden=true;mode.enter(sc,S.late);S.late=false;
 const R=RULE[sc.r],c=$('card'),q=s=>c.querySelector(s);for(const el of[c,$('hR')]){el.style.setProperty('--rc',R.c);el.style.setProperty('--ri',R.ink)}
 wait=!known[sc.r];known[sc.r]=1;
 q('.t').textContent=`${sc.at} · Call ${i+1} of ${SCENES.length}`;q('.r').textContent=R.n;q('.g').textContent=sc.g;q('.n').textContent=note;
 q('.k').innerHTML=R.keys.map(k=>`<i>${k[0]}</i><span>${k[1]}</span>`).join('');q('.touch').textContent=R.touch;q('.k').hidden=q('.touch').hidden=!wait;
 q('.p').innerHTML=wait?'<span class="kb">Press Space when ready</span><span class="touch">Tap when ready</span>':'';q('.p').hidden=!wait;
 $('hR').lastChild.textContent=R.n;$('hBl').textContent='Backup: '+R.crew;if($('pad-a')){$('pad-a').textContent=R.a;$('pad-b').textContent=R.b;$('pad-c').textContent=R.crew}
 c.hidden=false;st='card';cardT=0;SONGS.play(sc.r);hud()}
function ready(){if(st!=='card'||cardT<.35)return;$('card').hidden=true;st='play';for(const k in edge)delete edge[k];say(...sc.say,3)}
function hud(){const[l,v,hot]=mode.chip();$('hM').firstChild.textContent=l;$('hM').lastChild.textContent=v;$('hM').className=hot?'hot':'';$('hH').firstChild.style.width=Math.max(0,S.hp/FULL*100)+'%';$('hH').className='bar '+(S.hp<FULL*.28?'bad':'hp');$('hB').style.width=S.radio+'%';$('hD').lastChild.textContent=money(S.total);const p=$('pad-c');if(p)p.classList.toggle('off',S.radio<100)}
function begin(i=0){K.audio();Object.assign(S,{i:0,hp:FULL,radio:20,bill:{},total:0,out:[],late:false,early:0,turned:0,waved:0,kos:0,caught:0,downs:0,time:0,seen:0,cont:i>0});known={};door=0;$('title').hidden=$('end').hidden=true;$('hud').hidden=false;if(document.activeElement)document.activeElement.blur();go(i)}
function retry(){K.audio();tries++;const downs=S.downs;Object.assign(S,JSON.parse(snap));S.downs=downs;S.hp=Math.max(S.hp,FULL*.75);S.radio=Math.max(S.radio,60);charge('care');$('end').hidden=true;$('hud').hidden=false;if(document.activeElement)document.activeElement.blur();const keep=JSON.parse(snap);keep.bill=S.bill;keep.total=S.total;snap=JSON.stringify(keep);go(S.i,true)}
function over(win){
 st='over';K.hush();SONGS.play('title');$('hud').hidden=$('boss').hidden=true;$('card').hidden=true;
 if(win){for(let n=S.out.length;n--;)charge('paper');sfx.win()}else sfx.bad();
 const mins=Math.floor(S.time/60)+':'+String(Math.floor(S.time%60)).padStart(2,'0');let rec='';
 if(win&&!S.cont&&(best.low===null||S.total<best.low)){best.low=S.total;rec='New lowest bill. ';}if(win)best.reach=0;store.set('kmcTripleShift',best);
 $('eP').textContent=win?'11:00 PM. Shift complete':`${sc.at} · Call ${S.i+1} of ${SCENES.length}`;
 $('eH').textContent=win?(S.total<4000?'Code 4, boss':S.total<14000?'We need to talk':'Building condemned'):'Bish-up needs a minute';
 $('eT').textContent=win?`Keys recovered in ${mins}. ${S.turned} turned back, ${S.waved} nurses and PCTs safely out, ${S.kos} sent on break, ${S.out.length?S.out.length+' still out there':'nobody got away'}${S.downs?`, and ${S.downs} ice pack${S.downs>1?'s':''}`:''}. Bish-up says he ran past ${S.seen} pretty women in the halls. The count is exact. The Charge Nurse says good game.`:'He’s on a gurney with an ice pack. The gurney is not happy about it. You can pick this call back up from the start.';
 $('eBill').hidden=!win;const L=Object.keys(S.bill);$('eB').innerHTML=(L.length?L.map(k=>`<dt>${COST[k][0]} × ${S.bill[k]}</dt><dd>${money(S.bill[k]*COST[k][1])}</dd>`).join(''):'<dt>Nothing. Angeles is suspicious.</dt><dd>$0</dd>')+`<dt class="tot">Total</dt><dd class="tot">${money(S.total)}</dd>`;
 $('retry').hidden=win;$('eR').textContent=rec+records();
 const hsCalls=win?SCENES.length:S.i;hsNow=(!S.cont&&hsQualifies(hsCalls,S.total))?{c:hsCalls,b:S.total}:null;$('hsentry').hidden=!hsNow;if(hsNow)$('hsname').value='';hsDraw();
 $('end').hidden=false;$('end').scrollTop=0;(win?$('again'):$('retry')).focus({preventScroll:true})}
const records=()=>best.low!==null?`Lowest bill for a full shift: ${money(best.low)}.`:'';
/* house pass: one shared top-10 of finished shifts (not namespaced by player) —
   most calls completed first, the lower repair bill wins a tie. Like the game's
   own records, an entry only counts for a full shift started at call 1. */
const HSKEY='kmcTripleShiftScores';
const hsLoad=()=>store.get(HSKEY,[]);
const hsDraw=()=>{$('hslist').innerHTML=hsLoad().map(r=>`<li>${r.n}<b>${r.c} of ${SCENES.length} · ${money(r.b)}</b></li>`).join('')};
const hsQualifies=(c,b)=>{if(c<=0)return false;const sc=hsLoad();if(sc.length<10)return true;const l=sc[sc.length-1];return c>l.c||(c===l.c&&b<l.b)};
let hsNow=null;

const O={
 keys:{ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyJ:'a',Space:'a',KeyX:'a',KeyK:'b',KeyZ:'b',ShiftLeft:'b',ShiftRight:'b',KeyL:'c',KeyC:'c',Enter:'c'},
 update(dt){
  tt+=dt;if(st==='title'||st==='over')return;
  if(st==='card'){cardT+=dt;door=Math.max(0,door-dt*3.2);if(edge.a||edge.c||!wait&&cardT>2.1)ready();return}
  if(st==='doors'){door+=dt*3.2;if(door>=1||K.calm){door=K.calm?0:1;if(S.i+1>=SCENES.length){door=0;over(true)}else go(S.i+1)}return}
  if(st==='play'){S.time+=dt;if(edge.c&&!mode.ownCrew){if(S.radio>=100){if(mode.crew())S.radio=0}else fx.word(K.view.W/2,K.view.H*.32,'BACKUP NOT READY','#a9c2bd',24)}}
  mode.update(dt);
  if(st==='done'&&(doneT-=dt)<=0)st='doors';
  if(st==='down'&&(doneT-=dt)<=0)return over(false);
  hud()},
 draw(g,W,H){
  if(st==='title'||st==='over'||!mode)titleArt(g,W,H);else mode.draw(g,W,H);
  if(door>0){const w=W/2*door;for(const s of[-1,1]){const x=s<0?w-W/2:W-w;g.fillStyle='#1f7a74';g.fillRect(x,0,W/2,H);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x,H*.72,W/2,H*.28);g.strokeStyle='#120a0d';g.lineWidth=7;g.strokeRect(x,-10,W/2,H+20);const cx=x+W/4;box(g,cx-58,H*.2,116,H*.3,10,'#bfe3ea','#120a0d',6);box(g,s<0?x+W/2-46:x+18,H*.52,28,H*.16,6,'#d8dedd','#120a0d',4)}}}
};
function titleArt(g,W,H){ // all three rules in one picture: a doorframe, a runner held back, a pillow fight
 const gy=H-60,wide=W>H*1.15,s=Math.min(1.5,(H-120)/215,W*(wide?.46:.9)/330),x=wide?W*.745:W*.48,L=K.LOOK;K.hall(g,tt*24,W,H,gy-26,K.WING[0],{seed:3});
 A.frameArt(g,x+190*s,gy+10,{},K.WING[0],H,1.25*s,true);K.guy(g,x-128*s,gy+14,s*.92,L.gown,{phase:tt*11,stride:.9,lean:.32,arms:[[1.5,.1],[1.3,.2]],mood:'grit'},1);
 K.guy(g,x+142*s,gy+14,s*.92,L.cici,{phase:tt*9,stride:.5,lean:.1,arms:[[2.1+Math.sin(tt*5)*.4,.3],[-.5,.4]],mood:'happy',hold:A.pillow(1.1)},-1);K.guy(g,x,gy+20,s,L.rook,{lean:.05,arms:[[1.45,.1+Math.sin(tt*3)*.08],[-1.5,-.05]],mood:'happy'});K.fx.draw(g)}
function boot(){
 K.pad('auto minmax(0,1fr) minmax(0,1fr)',[{stick:1,css:'grid-row:span 2;align-self:center'},{k:'a',t:'Shoulder',css:'grid-row:span 2;min-height:128px'},{k:'b',t:'Jump',c:'alt'},{k:'c',t:'Backup',c:'red'}]);
 $('card').addEventListener('click',ready);$('tap').onclick=()=>{$('tap').hidden=true;K.audio();SONGS.play('title');$('go').focus({preventScroll:true})};SONGS.play('title').then(ok=>{if(ok)$('tap').hidden=true});
 $('again').onclick=()=>begin(0);$('retry').onclick=retry;
 const c=$('cont');if(best.reach>0){c.hidden=false;c.textContent=`Continue at call ${best.reach+1}`;c.onclick=()=>{if(devChoice)begin(best.reach);else openChooser(()=>begin(best.reach))}}$('rec').textContent=records();
 /* house pass: presents card first, then the one-time phone/computer chooser.
    The pick is kept in kmcDevice, drives the kb/touch hints and the pad through
    the body class, and Controls on the title reopens the chooser. */
 let devChoice=store.get('kmcDevice',''),afterChooser=null;
 const applyDev=()=>{document.body.classList.toggle('dev-phone',devChoice==='phone');document.body.classList.toggle('dev-computer',devChoice==='computer');$('devSwap').textContent='Controls: '+(devChoice==='phone'?'Phone':devChoice==='computer'?'Computer':'Choose')};
 const openChooser=cb=>{afterChooser=cb||null;$('chooser').hidden=false};
 const pickDev=d=>{devChoice=d;store.set('kmcDevice',d);applyDev();$('chooser').hidden=true;const cb=afterChooser;afterChooser=null;if(cb)cb()};
 $('devPhone').onclick=()=>pickDev('phone');$('devComp').onclick=()=>pickDev('computer');
 $('devSwap').onclick=()=>openChooser(null);
 $('go').onclick=()=>{if(devChoice)begin(0);else openChooser(()=>begin(0))};
 applyDev();
 {const pv=$('presents'),gone=()=>{if(pv.hidden)return;pv.hidden=true;clearTimeout(pt);if(!devChoice)openChooser(null)},pt=setTimeout(gone,2600);pv.addEventListener('pointerdown',gone);addEventListener('keydown',gone)}
 /* house pass: initials entry for the shared top-10. Typing must not reach the
    kit's key map, so the input swallows its own keydowns (Enter saves). */
 $('hssave').onclick=()=>{if(!hsNow)return;const n=($('hsname').value||'ACE').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3)||'ACE';const sc=hsLoad();sc.push({n,c:hsNow.c,b:hsNow.b});sc.sort((a,b)=>b.c-a.c||a.b-b.b);store.set(HSKEY,sc.slice(0,10));hsNow=null;$('hsentry').hidden=true;hsDraw()};
 $('hsname').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('hssave').click()});
 K.pausable(()=>st!=='title'&&st!=='over');K.start(O)}
return{MODES,SCENES,S,FULL,gain,charge,ease,hurt,heal,down,done,boot,begin,retry,go,ready,over,get st(){return st},get sc(){return sc},get mode(){return mode}};
})();
