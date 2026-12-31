/* The band: electric piano, fretless bass, brushes and a tenor sax, all made in code. No recordings.
   Three original tunes, one per rule. Notes are MIDI numbers, times are 16ths of a bar with a swing feel.
   Form: 8 bars of melody, 8 bars with a harmony answer, 8 bars of piano solo, round again. */
const JAZZ=(()=>{
const f=n=>440*2**((n-69)/12);
/* ch: one entry per bar, each a list of [step, bass note, piano voicing]. mel: one entry per bar, each a list of [step, note, length]. */
const TUNES={
 run:{bpm:104,sw:.16,feel:'groove',scale:[63,65,67,70,72,75,77,79,82],ch:[
   [[0,41,[56,60,63,67]]],[[0,34,[56,60,62,67]]],[[0,39,[55,58,62,65]]],[[0,44,[55,58,60,63]]],[[0,38,[53,56,60,62]]],[[0,43,[53,59,63,68]]],[[0,36,[51,55,58,62]]],[[0,36,[51,55,58,62]],[8,34,[50,55,58,62]]]],
  mel:[[[4,72,2],[6,75,2],[8,79,6]],[[0,77,3],[3,75,1],[4,74,6],[12,72,2],[14,74,2]],[[0,70,11]],[[6,67,2],[8,70,2],[10,72,6]],[[4,72,2],[6,74,2],[8,77,6]],[[0,75,3],[3,74,1],[4,71,6],[12,68,2],[14,71,2]],[[0,72,3],[4,74,2],[6,75,9]],[]]},
 hold:{bpm:82,sw:.2,feel:'slow',scale:[65,68,70,72,75,77,80,82],ch:[
   [[0,37,[53,56,60,63]]],[[0,36,[52,58,63,68]]],[[0,41,[51,56,60,67]]],[[0,39,[54,58,61,65]],[8,44,[54,58,60,65]]],[[0,37,[53,56,60,63]]],[[0,36,[52,58,63,68]]],[[0,41,[51,56,60,67]]],[[0,41,[51,56,60,63]]]],
  mel:[[[2,72,2],[4,75,2],[6,77,7]],[[0,76,4],[4,75,2],[6,72,7]],[[0,68,3],[4,70,2],[6,72,9]],[[2,73,2],[4,77,3],[8,75,2],[10,72,5]],[[2,80,3],[6,77,2],[8,75,7]],[[0,76,3],[4,79,2],[6,76,7]],[[0,77,13]],[]]},
 fight:{bpm:112,sw:.12,feel:'funk',scale:[64,67,69,71,72,74,76,79,81],ch:[
   [[0,33,[55,59,60,64]]],[[0,38,[54,59,60,64]]],[[0,33,[55,59,60,64]]],[[0,38,[54,59,60,64]]],[[0,41,[52,55,57,60]]],[[0,40,[56,60,62,67]]],[[0,33,[55,59,60,64]]],[[0,33,[55,59,60,64]],[8,38,[54,59,60,64]]]],
  mel:[[[0,76,2],[3,76,1],[4,79,2],[6,76,3],[10,74,5]],[[0,72,2],[3,74,1],[4,76,6],[12,69,2],[14,72,2]],[[0,76,2],[3,76,1],[4,79,2],[6,81,8]],[[2,78,3],[6,76,2],[8,74,7]],[[0,76,3],[4,72,2],[6,69,8]],[[0,68,3],[4,71,2],[6,74,2],[8,77,6]],[[0,76,11]],[]]}};

function band(ac,out){ // builds the players on any audio context, so the same code can be rendered to a file and measured
 const G=(v,to)=>{const n=ac.createGain();n.gain.value=v;n.connect(to);return n};
 const comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;comp.connect(out);
 const dry=G(1,comp),rev=ac.createConvolver(),n=ac.sampleRate*1.9|0,ir=ac.createBuffer(2,n,ac.sampleRate);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<n;i++){lp+=.35*((Math.random()*2-1)-lp);d[i]=lp*Math.pow(1-i/n,3.2)}}
 rev.buffer=ir;rev.connect(G(.5,comp));const wet=v=>G(v,rev),pan=(p,v,w)=>{const q=ac.createStereoPanner();q.pan.value=p;q.connect(G(v,dry));q.connect(wet(w));return q};
 const bus={ep:pan(-.22,.9,.3),bass:pan(0,1,.03),sax:pan(.18,.85,.5),kit:pan(.05,.9,.12)};
 const nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
 const osc=(type,hz,t,e,to)=>{const o=ac.createOscillator();o.type=type;o.frequency.value=hz;o.connect(to);o.start(t);o.stop(e);return o};
 const env=(t,pts,to)=>{const a=ac.createGain();a.gain.setValueAtTime(0.0001,t);for(const[d,v,x]of pts)x?a.gain.exponentialRampToValueAtTime(Math.max(v,.0001),t+d):a.gain.linearRampToValueAtTime(v,t+d);a.connect(to);return a};
 const hiss=(t,d,v,hz,type,q=.7,a=.002)=>{const s=ac.createBufferSource(),fl=ac.createBiquadFilter();s.buffer=nb;s.loop=true;fl.type=type;fl.frequency.value=hz;fl.Q.value=q;s.connect(fl);fl.connect(env(t,[[a,v],[d,.0001,1]],bus.kit));s.start(t,Math.random()*.6);s.stop(t+d+.02)};
 return{
  ep(t,m,d,v){ // tine piano: a soft sine with a second sine bending it, plus a short bell on the attack
   const hz=f(m),e=t+d+.5,a=env(t,[[.006,v],[.35,v*.55,1],[d,v*.3,1],[d+.45,.0001,1]],bus.ep),c=osc('sine',hz,t,e,a),g=ac.createGain();g.gain.setValueAtTime(hz*(1+v*5),t);g.gain.exponentialRampToValueAtTime(hz*.12,t+.5);g.connect(c.frequency);osc('sine',hz,t,e,g);
   osc('sine',hz*7.01,t,t+.12,env(t,[[.002,v*.13],[.1,.0001,1]],bus.ep))},
  bass(t,m,d,v){const e=t+d+.1,a=env(t,[[.012,v],[d*.7,v*.6,1],[d+.08,.0001,1]],bus.bass),l=ac.createBiquadFilter();l.type='lowpass';l.frequency.setValueAtTime(900,t);l.frequency.exponentialRampToValueAtTime(320,t+.25);l.connect(a);
   const o=osc('triangle',f(m),t,e,l);o.frequency.setValueAtTime(f(m)*.975,t);o.frequency.linearRampToValueAtTime(f(m),t+.05);const h=ac.createGain();h.gain.value=.22;h.connect(l);osc('sawtooth',f(m)*2,t,e,h)},
  sax(t,m,d,v,from){ // scooped into, vibrato arriving late, breath behind it
   const hz=f(m),e=t+d+.14,a=env(t,[[.045,v*.8],[Math.min(.16,d*.5),v],[d*.85,v*.8],[d+.12,.0001,1]],bus.sax),l=ac.createBiquadFilter(),b=ac.createBiquadFilter();
   l.type='lowpass';l.Q.value=.8;l.frequency.setValueAtTime(700,t);l.frequency.linearRampToValueAtTime(hz*3+700,t+.09);l.frequency.linearRampToValueAtTime(hz*2+500,e);b.type='peaking';b.frequency.value=950;b.Q.value=1.1;b.gain.value=6;l.connect(b);b.connect(a);
   const v1=ac.createGain();v1.gain.setValueAtTime(0,t);v1.gain.setValueAtTime(0,t+Math.min(.22,d*.5));v1.gain.linearRampToValueAtTime(hz*.011,t+Math.max(.4,d*.8));osc('sine',5.1,t,e,v1);
   for(const[ty,dt,lv]of[['sawtooth',1,.55],['square',1.002,.2]]){const q=ac.createGain();q.gain.value=lv;q.connect(l);const o=osc(ty,hz*dt,t,e,q);o.frequency.setValueAtTime((from?f(from):hz*.955)*dt,t);o.frequency.exponentialRampToValueAtTime(hz*dt,t+.07);v1.connect(o.frequency)}
   const s=ac.createBufferSource(),bp=ac.createBiquadFilter(),bg=ac.createGain();s.buffer=nb;s.loop=true;bp.type='bandpass';bp.frequency.value=hz*2.5;bp.Q.value=1.5;bg.gain.value=.07;s.connect(bp);bp.connect(bg);bg.connect(a);s.start(t);s.stop(e)},
  kick(t,v){const o=osc('sine',95,t,t+.25,env(t,[[.004,v],[.2,.0001,1]],bus.kit));o.frequency.exponentialRampToValueAtTime(44,t+.09)},
  snap(t,v){hiss(t,.16,v,1900,'bandpass',.8);hiss(t,.05,v*.6,3800,'highpass')},rim(t,v){hiss(t,.045,v*1.4,1700,'bandpass',5);osc('triangle',820,t,t+.05,env(t,[[.001,v*.35],[.04,.0001,1]],bus.kit))},
  brush(t,d,v){hiss(t,d,v,2600,'bandpass',.5,d*.45)},hat(t,v,open){hiss(t,open?.2:.045,v,8200,'highpass')},ride(t,v){hiss(t,.32,v*.55,6800,'highpass',1.2);osc('square',3170,t,t+.2,env(t,[[.001,v*.05],[.18,.0001,1]],bus.kit))}}}

/* Everything the band plays in one 16th. p counts bars since the tune started. */
function step(B,T,t,sp,p,i,mem){
 const bar=p%8,part=(p/8|0)%3,C=T.ch[bar],at=t+(i%2?sp*T.sw*2:0),hum=()=>Math.random()*.008,V=(a,b)=>a+Math.random()*(b-a),fe=T.feel;
 let c=C[0];for(const q of C)if(i>=q[0])c=q;const next=T.ch[(bar+1)%8][0][1],root=c[1],own=C.length>1;
 // piano: long chord on the change, then a couple of soft answers
 const comp=fe==='funk'?[0,3,10]:fe==='slow'?[0,10]:[0,7,14];
 if(C.some(q=>q[0]===i)||comp.includes(i)&&!(own&&i>8))c[2].forEach((m,k)=>B.ep(at+hum()+k*(i===0?.012:.004),m,sp*(i===0?fe==='funk'?2.4:7:1.8),(i===0?.085:.055)*V(.85,1.1)));
 // bass
 const fifth=root+7,walk=next+(next>root?-1:1);
 const line=fe==='slow'?{0:[root,6],6:[fifth,1.5],8:[own?root:root+12>48?root:root+12,4.5],14:[walk,1.8]}:fe==='funk'?{0:[root,2],3:[root,.8],6:[root+12>50?fifth:root+12,1],8:[own?root:fifth,1.6],11:[root,1],14:[walk,1.6]}:{0:[root,4.5],6:[fifth,1.6],8:[own?root:root,2.6],12:[root+12>50?fifth:root+12,1.6],14:[walk,1.8]};
 if(line[i])B.bass(at,line[i][0],line[i][1]*sp,.34*V(.9,1.05));
 // drums
 if(fe==='slow'){if(i===0||i===10)B.kick(at,.34);if(i===4||i===12)B.rim(at,.16);if(i%4===0)B.brush(at,sp*3.6,.05);if(i%2===0)B.hat(at,V(.018,.03))}
 else if(fe==='funk'){if([0,3,8,10].includes(i))B.kick(at,i?.36:.44);if(i===4||i===12)B.snap(at,.24);else if(i===7||i===15)B.snap(at,.05);B.hat(at,i%4===2?.06:V(.02,.035),i===14&&bar%2)}
 else{if([0,7,8].includes(i))B.kick(at,i===7?.22:.38);if(i===4||i===12)B.snap(at,.17);if([0,4,6,8,12,14].includes(i))B.ride(at,V(.07,.1));if(i%4===2)B.hat(at,.035)}
 // melody, then answered in thirds by the piano, then the piano takes one
 if(part<2){for(const[s,m,l]of T.mel[bar])if(s===i){B.sax(at,m,l*sp*.96,.2*V(.92,1.05),mem.last&&Math.abs(mem.last-m)<4&&s?mem.last:0);mem.last=m;if(part===1&&l>5)[4,7].forEach((d,k)=>B.ep(at+sp*(2+k*2),c[2][k+1]+12,sp*3,.05))}
  if(part===1&&!T.mel[bar].length&&[4,6,7,10].includes(i)){const m=T.scale[[5,6,4,3][[4,6,7,10].indexOf(i)]];B.sax(at,m,sp*(i===10?5:1.7),.16);mem.last=m}}
 else if(Math.random()<(fe==='slow'?.34:.46)&&(i%2===0||Math.random()<.4)){mem.k=Math.max(0,Math.min(T.scale.length-1,(mem.k??4)+[-2,-1,-1,1,1,2][Math.random()*6|0]));let m=T.scale[mem.k];
  if(i%8===0)m=c[2].map(q=>q+12).reduce((a,q)=>Math.abs(q-m)<Math.abs(a-m)?q:a);B.ep(at,m,sp*(i%4===0?3:1.6),V(.1,.14))}}

/* Live playback. It has its own audio context so pausing the game pauses the band on the beat. */
let ac=null,mg=null,B=null,cur=null,n=0,nextT=0,mem={},fade=null;
const quiet=()=>K.paused||document.hidden||document.getElementById('snd').getAttribute('aria-pressed')==='false';
function play(k){
 if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 if(ac.state==='suspended'&&!quiet())ac.resume();if(cur===k&&B)return;const t=ac.currentTime;
 if(mg){const old=mg;old.gain.setTargetAtTime(0,t,.18);setTimeout(()=>old.disconnect(),1500)}
 mg=ac.createGain();mg.gain.value=1.35;mg.connect(ac.destination);B=band(ac,mg);cur=k;n=0;mem={};nextT=t+.35}
setInterval(()=>{if(!ac||!cur)return;if(quiet()){if(ac.state==='running')ac.suspend();return}if(ac.state==='suspended'){ac.resume();return}
 const T=TUNES[cur],sp=60/T.bpm/4;if(nextT<ac.currentTime-.3)nextT=ac.currentTime+.05;while(nextT<ac.currentTime+.22){step(B,T,nextT,sp,n/16|0,n%16,mem);nextT+=sp;n++}},40);
function stop(){if(cur&&ac){cur=null;B=null;mg.gain.setTargetAtTime(0,ac.currentTime,.15)}}
return{play,stop,TUNES,band,step,get state(){return[cur,ac&&ac.state,n]}};
})();
