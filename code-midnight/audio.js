/* Code Midnight: the sound. Instruments are built by code (shipped ready-made in booms.mp3); the songs are original 80s and 90s style
   hip hop and pop, plus the old public-domain tune everybody hums at midnight. Every firework is a note of the chord that is playing. */
async function luthier(emit){
 const postMessage=emit||((m,t)=>self.postMessage(m,t)),rest=()=>new Promise(r=>setTimeout(r,emit?12:0));
 const SR=32000,TAU=Math.PI*2,out={},send=(name,f,chs,peak=.8)=>{let m=0;for(const c of chs)for(let i=0;i<c.length;i++)m=Math.max(m,Math.abs(c[i]));for(const c of chs)for(let i=0;i<c.length;i++)c[i]*=peak/(m||1);postMessage({name,f,chs,SR},chs.map(c=>c.buffer));};
 const st=s=>[new Float32Array(s*SR|0),new Float32Array(s*SR|0)],rnd=()=>Math.random()*2-1;
 // a chorus of slightly imperfect players sharing one waveform
 const ensemble=(name,f,sec,spec,voices,det,vib,breath)=>{const N=4096,t=new Float32Array(N+1);for(let k=1;k*f<11000;k++){const a=spec(k*f,k),ph=Math.random()*TAU;if(a>1e-4)for(let i=0;i<=N;i++)t[i]+=a*Math.sin(TAU*k*i/N+ph);}
  const o=st(sec);for(let v=0;v<voices;v++){let p=Math.random()*N;const d=det*(v/(voices-1)*2-1)+rnd()*.5,r=4.6+Math.random()*1.3,q=Math.random()*9,pan=voices>1?(v*0.618%1):.5,L=Math.cos(pan*1.57),R=Math.sin(pan*1.57),w=.11+Math.random()*.2;
   for(let i=0;i<o[0].length;i++){const T=i/SR,dr=1+(d+vib*Math.sin(TAU*r*T+q)*Math.min(1,T*.7)+1.5*Math.sin(TAU*w*T+q))*.000578;p+=f*dr*N/SR;if(p>=N)p-=N;const j=p|0,s=(t[j]+(t[j+1]-t[j])*(p-j))*(.85+.15*Math.sin(TAU*w*1.7*T+q*2));o[0][i]+=s*L;o[1][i]+=s*R;}}
  if(breath){let m=0;for(const c of o)for(let i=0;i<c.length;i++)m=Math.max(m,Math.abs(c[i]));for(const c of o){let a=0,b=0;for(let i=0;i<c.length;i++){a+=(rnd()-a)*.35;b+=(a-b)*.08;c[i]+=(a-b)*breath*m;}}}
  send(name,f,o);};
 const form=(F)=>(h,k)=>{let s=0;for(const [c,w,a] of F)s+=a*Math.exp(-(((h-c)/w)**2));return(s+.015)/Math.pow(k,.55);};
 const bell=(name,f,sec,P)=>{const o=st(sec);for(const [r,a,d] of P){if(f*r>14000)continue;for(let c=0;c<2;c++){const ph=Math.random()*TAU,w=TAU*f*r*(1+(c?1:-1)*.00035)/SR,k=Math.exp(-1/(d*SR));let e=a;for(let i=0;i<o[c].length;i++){o[c][i]+=e*Math.sin(w*i+ph*0)*(1+.12*Math.sin(TAU*(1.1+r*.3)*i/SR+c*2));e*=k;}}}
  for(const c of o){for(let i=0;i<60;i++)c[i]*=i/60;const n=c.length;for(let i=0;i<4000;i++)c[n-1-i]*=i/4000;}send(name,f,o);};
 const pluck=(name,f,sec,bright,damp)=>{const o=st(sec);for(let c=0;c<2;c++){const D=SR/(f*(1+(c?.0004:-.0004)))-damp/(1-damp),n=Math.ceil(D)-1,fr=n+1-D,b=new Float32Array(n+2);let l=0;for(let i=0;i<b.length;i++){l+=(rnd()-l)*bright;b[i]=l;}
   const pk=n*.18|0,b2=b.slice();for(let i=0;i<b.length;i++)b[i]-=b2[(i+pk)%b.length]*.85;
   let p=0,y=0;const N=b.length;for(let i=0;i<o[c].length;i++){const a=b[p],q=b[(p+1)%N],s=a*(1-fr)+q*fr;o[c][i]=s;y=s*(1-damp)+y*damp;b[(p+n+1)%N]=y*.9985;p=(p+1)%N;}
   const m=o[c].length;for(let i=0;i<24;i++)o[c][i]*=i/24;for(let i=0;i<6000;i++)o[c][m-1-i]*=i/6000;}send(name,f,o);};
 const loop=(name,sec,fn)=>{const x=1.5,o=st(sec),g=fn(sec+x);for(let c=0;c<2;c++)for(let i=0;i<o[c].length;i++){const k=Math.min(1,i/(x*SR));o[c][i]=g[c][i]*Math.sqrt(k)+(k<1?g[c][o[c].length+i]*Math.sqrt(1-k):0);}send(name,name==='eel'?37:1,o);};
 const GL=[[1,1,1.5],[2.003,.32,1.0],[3.01,.20,.6],[4.18,.13,.42],[5.43,.08,.25],[8.9,.05,.08]];
 
 for(const f of[294,587,1175]){bell('glass',f,4.2,GL);await rest();}
 {const o=st(2.4);let p=0;for(let i=0;i<o[0].length;i++){const t=i/SR;p+=TAU*(41+62*Math.exp(-t*17))/SR;const s=Math.tanh(1.4*Math.sin(p))*Math.exp(-t*2.6)*Math.min(1,t*300);o[0][i]=s;o[1][i]=s;}send('drum',41,o);}
 {const o=st(3.2);for(let c=0;c<2;c++){let a=0,b=0,q=0;for(let i=0;i<o[c].length;i++){const t=i/SR,e=Math.min(1,t/.35)*Math.exp(-Math.max(0,t-.35)*1.7),k=.015+.24*e;a+=(rnd()-a)*k;b+=(a-b)*k;q+=(b-q)*.012;o[c][i]=(b-q)*e/Math.sqrt(k+.02);}}send('bloom',1,o);}
 for(const f of[41.2,82.4]){pluck('upright',f,3,.42,.30);await rest();}
 // warm electric piano: a round tone that barks a little when struck, no bell tine
 for(const f of[131,262,523]){const o=st(4);for(let i=0;i<o[0].length;i++){const t=i/SR,w=TAU*f*t,m=(1.25*Math.exp(-t*5)+.28)*Math.min(1,300/f+.35),e=Math.min(1,t/.004)*(Math.exp(-t*1.15)*.8+.2*Math.exp(-t*6))*Math.min(1,(4-t)/.5),x=Math.sin(w+m*Math.sin(w))+.22*Math.sin(2*w+.5*Math.sin(w))*Math.exp(-t*3),tr=.22*Math.sin(TAU*4.6*t);o[0][i]=x*e*(1+tr);o[1][i]=x*e*(1-tr);}send('keys',f,o);await rest();}
 // horns: brightness follows the breath, vibrato arrives late, notes are scooped from a half step below
 const horn=(name,f,sec,F,tilt,air,scoop,vib,odd=0)=>{const o=st(sec);let p=0,a=0,b=0;for(let i=0;i<o[0].length;i++){const t=i/SR,at=Math.min(1,t/.045),v=Math.min(1,Math.max(0,t-.35)*1.6),B=(.45+.55*at)*(1+.25*Math.exp(-t*7))+.08*v*Math.sin(TAU*5.1*t),q=f*Math.pow(2,(-scoop*Math.exp(-t*22)+vib*v*Math.sin(TAU*5.1*t))/12);p+=TAU*q/SR;if(p>TAU*32)p-=TAU*32;let x=0;
   for(let k=1;k<=22;k++){const h=q*k;if(h>9000)break;let g=Math.exp(-k*tilt/B)*.7*(odd&&k%2===0?.10:1);for(const [c,w,m] of F)g+=m*B*Math.exp(-(((h-c)/w)**2))/Math.sqrt(k);x+=g*Math.sin(p*k+k*k*.13);}
   a+=(rnd()-a)*.45;b+=(a-b)*.16;x+=(a-b)*air*(1+2.5*Math.exp(-t*18));x=Math.tanh(x*.75)*at*Math.min(1,(sec-t)/.5);o[0][i]=x;o[1][i]=x;}send(name,f,o);};
 for(const f of[196,392]){await rest();horn('brass',f,2.6,[[1150,420,.75],[2300,600,.35]],.22,.12,.35,.10);}
 // ---- the beat machine ----
 const mono=(name,f,sec,fn,pk=.8)=>{const o=st(sec);for(let i=0;i<o[0].length;i++)o[0][i]=fn(i/SR,i)*Math.min(1,(sec-i/SR)*120);o[1].set(o[0]);send(name,f,o,pk);};
 {let p=0;mono('k808',41.2,2.2,t=>{p+=TAU*41.2*(1+3.2*Math.exp(-t*48))/SR;return Math.tanh(2.1*Math.sin(p)*Math.exp(-t*1.7))*Math.min(1,t*500)*Math.min(1,(2.2-t)*3)+rnd()*.25*Math.exp(-t*420);});}
 {let p=0,a=0;mono('kick',41.2,.5,t=>{p+=TAU*(41.2+175*Math.exp(-t*34))/SR;a+=(rnd()-a)*.3;return Math.tanh(2.6*Math.sin(p)*Math.exp(-t*8.5)+a*1.6*Math.exp(-t*160));});}
 {let p=0;mono('tom',98,.8,t=>{p+=TAU*98*(1+.55*Math.exp(-t*16))/SR;return Math.tanh(1.5*Math.sin(p)*Math.exp(-t*5.5));});}
 // a dusty sampled snare: twelve bits and a low sampling rate
 {let a=0,b=0,h=0;mono('bsnare',1,.34,(t,i)=>{const n=rnd();a+=(n-a)*.7;b+=(a-b)*.10;if(i%2===0)h=Math.round(Math.tanh(1.5*((a-b)*.95*Math.exp(-t*17)+.9*Math.sin(TAU*(188+110*Math.exp(-t*70))*t)*Math.exp(-t*24)))*40)/40;return h;});}
 {const o=st(.5);for(let c=0;c<2;c++){let a=0,b=0;for(let i=0;i<o[c].length;i++){const t=i/SR;let e=.55*Math.exp(-Math.max(0,t-.03)*13)*(t>.03);for(const d of[0,.011,.021])if(t>=d)e+=Math.exp(-(t-d)*260);a+=(rnd()-a)*.42;b+=(a-b)*.13;o[c][i]=(a-b)*e;}}send('clap',1,o);}
 {let a=0,b=0;mono('snap',1,.22,t=>{a+=(rnd()-a)*.5;b+=(a-b)*.3;return (a-b)*(Math.exp(-t*90)+.18*Math.exp(-t*20))+.5*Math.sin(TAU*1850*t)*Math.exp(-t*95);});}
 {let y=0,x0=0;const Q=[205,304,370,523,540,800].map(f=>f*7.1);mono('ohat',1,.42,t=>{let x=0;for(const f of Q)x+=Math.sin(TAU*f*t)>0?1:-1;x=x*.12+rnd()*.7;y=.72*(y+x-x0);x0=x;return y*Math.exp(-t*8)*Math.min(1,t*700);});}
 {let y=0,x0=0;mono('cow',540,.45,t=>{const x=(Math.sin(TAU*540*t)>0?1:-1)+.8*(Math.sin(TAU*810*t)>0?1:-1);y=.86*(y+x-x0);x0=x;return y*(Math.exp(-t*9)*.5+.5*Math.exp(-t*45));});}
 {const o=st(4);for(let c=0;c<2;c++){let a=0;for(let i=0;i<o[c].length;i++){a+=(rnd()-a)*.25;o[c][i]+=a*.035;}for(let n=0;n<46;n++){let i=Math.random()*(o[c].length-200)|0,v=(.15+Math.random()**4)*(Math.random()<.5?-1:1);for(let k=0;k<90;k++)o[c][i+k]+=v*Math.exp(-k/9)*Math.cos(k*.9);}}send('dust',1,o,.5);}
 // the orchestra, hit once, sampled badly, used on everything
 for(const f of[131,262]){const o=st(1.1);for(let c=0;c<2;c++)for(const [r,a] of[[.5,.7],[1,1],[2,.55],[4,.16]])for(let v=0;v<3;v++){const q=f*r*(1+(v-1)*.004+(c?.0012:-.0012)),K=Math.min(24,7500/q|0),ph=Math.random()*6;for(let k=1;k<=K;k++){const w=TAU*q*k/SR,am=a/Math.pow(k,.95)*Math.exp(-q*k/5200);let x=Math.sin(ph*k),y=Math.cos(ph*k);const C=Math.cos(w),Z=Math.sin(w);for(let i=0;i<o[c].length;i++){const t=x*C+y*Z;y=y*C-x*Z;x=t;o[c][i]+=am*x;}}}
  for(let c=0;c<2;c++){let n=0;for(let i=0;i<o[c].length;i++){const t=i/SR;n+=(rnd()-n)*.35;o[c][i]=Math.tanh((o[c][i]*.5+n*2.2*Math.exp(-t*45))*(Math.exp(-t*3.4)*.75+.5*Math.exp(-t*18)))*Math.min(1,t*260)*Math.min(1,(1.1-t)*5);}}send('hit',f,o);await rest();}
 // a shell going off overhead: a drop, a slap, and the echo off the buildings
 {const o=st(2.6);for(let c=0;c<2;c++){let p=0,a=0,b=0,e2=0;for(let i=0;i<o[c].length;i++){const t=i/SR;p+=TAU*41.2*(1+1.9*Math.exp(-t*13))/SR;const n=rnd();a+=(n-a)*(.05+.5*Math.exp(-t*22));b+=(a-b)*.02;const ec=(x,g)=>t>x?g*Math.exp(-(t-x)*6)*(1-Math.exp(-(t-x)*90)):0,en=1.5*Math.exp(-t*9)+ec(.31+c*.03,.32)+ec(.58-c*.04,.2)+ec(.95,.11);o[c][i]=Math.tanh(1.9*Math.sin(p)*Math.exp(-t*3.1)+(a-b)*3.2*en)*Math.min(1,t*700)*Math.min(1,(2.6-t)*2);}}send('boomb',41.2,o);}
 {const o=st(1.5);for(let n=0;n<330;n++){const u=Math.random(),i=(u*1.35*SR)|0,c=Math.random(),v=(.25+Math.random()**3)*(1-u)**.7,f=.5+Math.random()*1.4,L=40+Math.random()*90|0;for(let k=0;k<L;k++){const x=v*Math.exp(-k/(L*.22))*Math.sin(k*f+1)*(k<2?.5:1);o[0][i+k]+=x*Math.cos(c*1.57);o[1][i+k]+=x*Math.sin(c*1.57);}}send('crk',1,o);}
 // the west coast whistle: nearly a sine, sliding, with late vibrato
 for(const f of[392,784]){let p=0;mono('whine',f,3.2,t=>{const v=Math.min(1,Math.max(0,t-.28)*2.2);p+=TAU*f*Math.pow(2,.24*v*Math.sin(TAU*5.6*t)/12)/SR;let x=Math.sin(p)+.34*Math.sin(2*p+.4)+.22*Math.sin(3*p)+.12*Math.sin(4*p)+.07*Math.sin(5*p);return x*Math.min(1,t*60)*Math.min(1,(3.2-t)*3);});await rest();}
 // a talk box: one buzzing note shaped by a mouth saying "yeah"
 for(const f of[147,294]){const K=Math.min(30,5200/f|0);mono('talk',f,2.4,t=>{const m=Math.min(1,Math.max(0,t-.03)*5.5),m2=.5-.5*Math.cos(TAU*Math.min(1,Math.max(0,t-.5)*.8)),F1=290+430*m-180*m2,F2=2250-1050*m+350*m2,w=TAU*f*(1+.004*Math.sin(TAU*5.2*t)*Math.min(1,t*2))*t;let x=0;for(let k=1;k<=K;k++){const h=f*k;x+=(Math.exp(-(((h-F1)/170)**2))+.7*Math.exp(-(((h-F2)/260)**2))+.2*Math.exp(-(((h-3100)/400)**2))+.02)*Math.sin(w*k+k*k*.2)/Math.pow(k,.25);}return Math.tanh(x*1.1)*Math.min(1,t*70)*Math.min(1,(2.4-t)*4);});await rest();}
 // house piano, and a short rubbery synth pluck
 for(const f of[131,262,523]){const o=st(2.6),K=Math.min(18,8500/f|0);for(let c=0;c<2;c++){for(let k=1;k<=K;k++){const q=f*k*Math.sqrt(1+.0004*k*k)*(1+(c?.0005:-.0005)),d=Math.exp(-(1.1+k*.42)/SR),w=TAU*q/SR,C=Math.cos(w),Z=Math.sin(w);let e=Math.abs(Math.sin(k*.39))/Math.pow(k,.72),x=0,y=1;for(let i=0;i<o[c].length;i++){const t=x*C+y*Z;y=y*C-x*Z;x=t;o[c][i]+=x*e;e*=d;}}for(let i=0;i<o[c].length;i++){const t=i/SR;o[c][i]=(o[c][i]+rnd()*.25*Math.exp(-t*190))*Math.min(1,t*900)*Math.min(1,(2.6-t)*3);}}send('piano',f,o);await rest();}
 for(const f of[131,262,523]){const K=Math.min(26,8000/f|0);mono('pluk',f,.9,t=>{let x=0;const B=300+5200*Math.exp(-t*15);for(let k=1;k<=K;k++)x+=Math.sin(TAU*f*k*t)/k/(1+Math.pow(f*k/B,3));return x*Math.exp(-t*5)*Math.min(1,t*900);});await rest();}
 // a fat one-finger bass
 for(const f of[41.2,82.4]){const K=Math.min(40,3600/f|0);mono('moog',f,2,t=>{let x=0;const B=230+1500*Math.exp(-t*7);for(let k=1;k<=K;k++){const g=1/(1+Math.pow(f*k/B,4)),pk=1+1.3*Math.exp(-(((f*k-B)/(B*.25))**2));x+=Math.sin(TAU*f*k*t+.3*Math.sin(k))/k*g*pk*(k%2?1:.55);}return Math.tanh(x*1.5)*Math.min(1,t*260)*Math.min(1,(2-t)*4);});await rest();}
 // six of the guys at the back of the room
 {const o=st(.55);for(let v=0;v<7;v++){const f=196*(1+(v-3)*.006)*(v%3===2?.5:1),L=.4+.6*(v%2),d=v*.004;let p=0;for(let i=0;i<o[0].length;i++){const t=i/SR-d;if(t<0)continue;const m=Math.min(1,t*6),F1=560-220*m,F2=1750+450*m;p+=TAU*f*(1-.25*Math.max(0,t-.26))/SR;let x=0;for(let k=1;k<=(3600/f|0);k++){const h=f*k;x+=(Math.exp(-(((h-F1)/150)**2))+.6*Math.exp(-(((h-F2)/240)**2))+.25*Math.exp(-(((h-2900)/350)**2)))*Math.sin(p*k+k*v);}x=(x+rnd()*.5*Math.exp(-t*30))*Math.min(1,t*50)*Math.exp(-Math.max(0,t-.2)*13);o[0][i]+=x*L;o[1][i]+=x*(1.4-L);}}send('hey',196,o);await rest();}
 // a hand on a record: the sound is "ahh", played forward and back
 {const N=SR,V=new Float32Array(N);for(let i=0;i<N;i++){let x=0;for(let k=1;k<24;k++){const h=165*k;x+=(Math.exp(-(((h-700)/190)**2))+.6*Math.exp(-(((h-1300)/260)**2))+.05)*Math.sin(TAU*h*i/SR+k*k);}V[i]=x*.8+rnd()*.35;}
  const scr=(name,sec,pos,fade)=>{let y=0,x0=0;mono(name,1,sec,t=>{const q=(pos(t)%1+1)*N%(N-1),j=q|0,x=(V[j]+(V[j+1]-V[j])*(q-j))*fade(t),sp=Math.abs(pos(t+.001)-pos(t))*1000;y+=(x-y)*.9;const r=y-x0*.9;x0=y;return r*Math.min(1,sp*1.6);});};
  scr('scr1',.5,t=>.3+.16*Math.sin(TAU*4*t-1.57),()=>1);scr('scr2',.85,t=>.2+.30*Math.sin(TAU*2.35*t-1.57)+.04*Math.sin(TAU*9*t),t=>(t*18%1)<.62?1:.03);await rest();}
 // the synths: a wide saw stack, a filtered bass, and a snare in a big gated room
 for(const f of[165,330,660]){await rest();ensemble('saw',f,4,(h,k)=>Math.exp(-h/5200)/k,7,13,2,0);}
 for(const f of[41.2,82.4]){await rest();ensemble('sbass',f,2.5,(h,k)=>Math.exp(-h/900)/k,3,3,0,0);}
 // an engine that climbs an octave
 {const o=st(1.7);let p=0,a=0;for(let i=0;i<o[0].length;i++){const t=i/SR,u=Math.min(1,t/1.1),q=55*Math.pow(2,u*u*(3-2*u));p+=TAU*q/SR;let x=0;for(let k=1;k<13;k++)x+=Math.sin(p*k+k*k*.4)*(k%2?1:.7)/Math.pow(k,.8);a+=(rnd()-a)*(.1+.3*u);x=Math.tanh(x*.9+a*1.6*(.6+.4*Math.sin(p*.5)))*Math.min(1,t*30)*Math.min(1,(1.7-t)*3.4)*(.55+.45*u);o[0][i]=x;o[1][i]=x;}send('rev',55,o);await rest();}
 // cymbals, and the machinery of the table
 const hiss=(name,sec,lo,hi,env,extra)=>{const o=st(sec);for(let c=0;c<2;c++){let a=0,b=0;for(let i=0;i<o[c].length;i++){const t=i/SR,n=rnd();a+=(n-a)*hi;b+=(a-b)*lo;o[c][i]=(a-b)*env(t)+(extra?extra(t,c):0);}}send(name,1,o);};
 const P=Array.from({length:34},()=>[2300+Math.random()**1.4*9500,Math.random()*6,.6+Math.random()*2.6]);
 hiss('ride',2.2,.55,.95,t=>.30*Math.exp(-t*2.6)+.5*Math.exp(-t*70),(t,c)=>{let x=0;for(const [f,q,d] of P)x+=Math.sin(TAU*f*t+q+c*q)*Math.exp(-t*d*1.3);return x*.035*Math.min(1,(2.2-t)/.4);});await rest();
 hiss('gsnare',.46,.07,.72,t=>(t<.27?.62:.62*Math.exp(-(t-.27)*60))*Math.min(1,t*900)+.6*Math.exp(-t*30),t=>.9*Math.sin(TAU*(182+80*Math.exp(-t*60))*t)*Math.exp(-t*20));
 hiss('bov',.8,.3,.8,t=>(t<.09?1:(Math.sin(TAU*(25*t-9*t*t))>-.1?1:.05)*Math.exp(-(t-.09)*4.6))*Math.min(1,t*300));
 hiss('tape',1.1,.3,.75,t=>.35*Math.min(1,t*20)*Math.min(1,(1.1-t)*8)*(.6+.4*Math.sin(TAU*(18*t+26*t*t))));
 hiss('modem',1.3,.35,.8,t=>.5*Math.min(1,t*9)*Math.min(1,(1.3-t)*6)*(.55+.45*Math.sin(TAU*31*t)));
 hiss('clack',.09,.12,.5,t=>.5*Math.exp(-t*90),t=>(Math.sin(TAU*210*t)+.5*Math.sin(TAU*930*t))*Math.exp(-t*75));
 hiss('hat',.16,.6,1,t=>Math.exp(-t*48)*Math.min(1,t*900));
 hiss('snare',.34,.12,.8,t=>Math.exp(-t*21)*Math.min(1,t*900),t=>.8*Math.sin(TAU*(185+60*Math.exp(-t*50))*t)*Math.exp(-t*26));
 hiss('rim',.12,.3,.9,t=>.4*Math.exp(-t*160),t=>(Math.sin(TAU*830*t)+.6*Math.sin(TAU*1720*t))*Math.exp(-t*62));
 hiss('swell',3,.5,.9,t=>Math.min(1,t/1.4)**2*Math.exp(-Math.max(0,t-1.4)*1.8)*Math.min(1,(3-t)*2));await rest();
 for(const f of[98,196,392]){await rest();ensemble('strings',f,9,(h,k)=>Math.pow(k,-1.15)*Math.exp(-h/2600)*(1+.5*Math.exp(-(((h-480)/200)**2))),9,5.5,4,.0);}
 for(const f of[330]){await rest();ensemble('choir',f,9,form([[620,170,1],[1080,200,.45],[2750,350,.10],[3400,400,.05]]),10,8,13,.035);}
 postMessage({done:1});
}

const BANK={};
/* The instruments ship ready-made in booms.mp3. Building them on a phone took most of a minute, in silence. The old way is only a fallback. */
const PACK=[["keys",262,8000,128000],["keys",523,137600,128000],["keys",131,267200,128000],["glass",294,396800,134400],["glass",587,532800,134400],["glass",1175,668800,134400],["brass",196,804800,83200],["brass",392,889600,83200],["drum",41,974400,76800],["bloom",1,1052800,102400],["upright",41.2,1156800,96000],["upright",82.4,1254400,96000],["k808",41.2,1352000,70400],["kick",41.2,1424000,16000],["tom",98,1441600,25600],["bsnare",1,1468800,10880],["clap",1,1481280,16000],["snap",1,1498880,7040],["ohat",1,1507520,13440],["cow",540,1522560,14400],["dust",1,1538560,128000],["hit",131,1668160,35200],["hit",262,1704960,35200],["boomb",41.2,1741760,83200],["crk",1,1826560,48000],["whine",392,1876160,102400],["whine",784,1980160,102400],["talk",147,2084160,76800],["talk",294,2162560,76800],["piano",131,2240960,83200],["piano",262,2325760,83200],["piano",523,2410560,83200],["pluk",131,2495360,28800],["pluk",262,2525760,28800],["pluk",523,2556160,28800],["moog",41.2,2586560,64000],["moog",82.4,2652160,64000],["hey",196,2717760,17600],["scr1",1,2736960,16000],["scr2",1,2754560,27200],["saw",165,2783360,128000],["saw",330,2912960,128000],["saw",660,3042560,128000],["sbass",41.2,3172160,80000],["sbass",82.4,3253760,80000],["rev",55,3335360,54400],["ride",1,3391360,70400],["gsnare",1,3463360,14720],["bov",1,3479680,25600],["tape",1,3506880,35200],["modem",1,3543680,41600],["clack",1,3586880,2880],["hat",1,3591360,5120],["snare",1,3598080,10880],["rim",1,3610560,3840],["swell",1,3616000,96000],["strings",98,3713600,288000],["strings",196,4003200,288000],["strings",392,4292800,288000],["choir",330,4582400,288000]];
function buildBank(){return new Promise(ok=>{let w,mode=0,seen=0;
 const got=d=>{if(d.done){ok();return;}const L=d.chs[0].length,b=mkBuf(L);d.chs.forEach((c,i)=>b.getChannelData(i).set(c));(BANK[d.name]=BANK[d.name]||[]).push({f:d.f,b});};
 const here=()=>{if(mode||seen&&BANK.choir)return;mode=1;try{w&&w.terminate()}catch(e){}for(const k in BANK)delete BANK[k];luthier(got).catch(e=>{console.error(e);ok();});};
 try{w=new Worker(URL.createObjectURL(new Blob([`(${luthier})()`],{type:'text/javascript'})));w.onmessage=e=>{if(!mode){seen=1;got(e.data);}};w.onerror=here;setTimeout(()=>{if(!seen)here();},2500);}catch(e){here();}});}
const OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;let bench=null;const mkBuf=n=>(bench=bench||new OAC(2,1,32000)).createBuffer(2,n,32000);
async function loadBank(){try{
  const r=await fetch('booms.mp3');if(!r.ok)throw Error('sounds '+r.status);const raw=await r.arrayBuffer();
  const x=await new Promise((ok,no)=>{const o=new OAC(2,1,32000),q=o.decodeAudioData(raw,ok,no);if(q&&q.catch)q.catch(no);});
  const ch=[x.getChannelData(0),x.getChannelData(x.numberOfChannels>1?1:0)],sr=x.sampleRate/32000;let z=0,pk=0;for(let i=0;i<13000*sr;i++){const v=abs(ch[0][i]);if(v>pk){pk=v;z=i;}}if(pk<.1)throw Error('no marker');
  for(const[n,f,at,len]of PACK){const L=len*sr|0,s=max(0,z+at*sr|0),b=(bench=bench||new OAC(2,1,32000)).createBuffer(2,L,x.sampleRate);for(let c=0;c<2;c++)b.getChannelData(c).set(ch[c].subarray(s,s+L));(BANK[n]=BANK[n]||[]).push({f,b});}
 }catch(e){console.warn('sound file:',e&&e.message);for(const k in BANK)delete BANK[k];await buildBank();}}
const KIND={M:[0,2,4,5,7,9,11],Y:[0,2,4,6,7,9,11],m:[0,2,3,5,7,9,10],D:[0,2,4,5,7,9,10],B:[0,1,4,5,7,8,10],h:[0,2,3,5,6,8,10],a:[0,2,3,5,7,8,10]};
const CHT=t=>t.split(' ').map(x=>[parseInt(x),x.slice(-1)]);
/* The mixtape. Drums are rows of sixteenths over two bars: X hard, x normal, o soft. b: bass [sixteenth, scale step, length] over two bars.
   hook: one row per bar, [sixteenth, length, scale step]. Steps always count up from the chord of the moment. */
const MIX={
 roof:{n:'ROOF ACCESS',bpm:88,sw:0.3,key:39,st:'shop',ch:CHT('0m 5D 3M 8Y 0m 5D 2h 7B'),dr:{kick:'X..o...x..X..... X.x....x..X...o.',bsnare:'....X..o....X... ....X..o.o..X..o',hat:'x.o.x.o.x.oox.o. x.o.x.o.x.o.x.oo'},bi:'upright',bv:.66,b:[[0,0,3],[7,4,1.5],[10,0,2.5],[14,6,1.5],[16,0,2],[19,2,1],[23,4,2],[26,7,2],[30,4,1.5]],
  hook:[[[0,3,6],[3,3,4],[6,6,8]],[[4,2,6],[6,2,7],[8,6,4]],[],[[0,4,8],[4,3,6],[8,6,2]]],hi:'keys'},
 clock:{n:'CLOCKED IN',bpm:100,sw:0.18,key:43,st:'gold',ch:CHT('0M 7D 9a 5Y 0M 7D 5Y 7D'),dr:{kick:'X.x...o..xx..... X.x...x..xx...o.',bsnare:'....X..o.o..X... ....X..o.o..X.oo',hat:'x.x.x.x.x.x.x.x. x.x.x.x.x.x.x.x.',ohat:'..........x..... ..........x.....'},bi:'moog',bv:.50,b:[[0,0,1.6],[2,0,1],[6,4,1.4],[9,7,.9],[10,7,1.4],[13,4,1],[14,2,1.4],[16,0,1.6],[18,0,1],[22,4,1.4],[25,0,.9],[26,2,1.4],[29,4,1],[30,6,1.4]],
  hook:[[[0,4,4],[4,2,2],[6,4,4],[10,4,7]],[[0,3,6],[3,3,4],[6,6,2]],[[0,2,4],[2,2,6],[4,4,7],[8,2,6],[10,4,4]],[[0,4,2],[4,2,4],[6,2,6],[8,6,7]]],hi:'whine'},
 west:{n:'COFFEE ON THE ROOF',bpm:94,sw:0.14,key:40,st:'funk',ch:CHT('0m 0m 5D 5D 3M 3M 8Y 7B'),dr:{kick:'X..x....X.x..... X..x...xX.x...o.',clap:'....X.......X... ....X.......X...',bsnare:'....x.......x... ....x.......x..o',hat:'x.x.x.x.x.x.x.x. x.x.x.x.x.x.x.xo',ohat:'..............o. ......o.........'},bi:'moog',bv:.56,b:[[0,0,2.6],[3,0,1],[6,7,1],[7,6,1],[8,4,1.6],[11,6,1],[14,7,1.6],[16,0,2.6],[19,0,1],[22,2,1],[24,4,2],[27,2,1],[29,1,1],[30,-1,1.6]],
  hook:[[[0,4,9],[4,2,7],[6,6,8]],[[2,2,7],[4,4,9],[8,2,11],[10,5,9]],[[0,6,11],[6,2,9],[8,3,8],[11,4,7]],[[0,8,9]]],hi:'whine'},
 swing:{n:'SWING SHIFT',bpm:110,sw:0.34,key:42,st:'jack',ch:CHT('8Y 10D 0a 0a 8Y 10D 3M 7B'),dr:{kick:'X..x..X...x..x.. X..x..X..xX.....',gsnare:'....X.......X... ....X.......X...',bsnare:'.......o.o...... .......o.o.....x',hat:'xoxoxoxoxoxoxoxo xoxoxoxoxoxoxoxo',ohat:'..x............. ..x.......x.....'},bi:'sbass',bv:.52,b:[[0,0,1.4],[3,0,.9],[5,7,.8],[6,6,1.2],[10,0,.9],[13,4,.9],[14,6,1.2],[16,0,1.4],[19,0,.9],[22,7,1.2],[25,6,.8],[26,4,1],[29,2,.8],[30,4,1.2]],
  hook:[[[0,2,4],[2,1,4],[3,2,6],[6,3,7],[10,2,6],[12,2,4]],[[0,2,4],[2,1,4],[3,2,6],[6,3,9],[10,4,7]],[[0,2,11],[3,2,9],[6,2,7],[8,2,6],[11,3,7]],[[0,3,9],[3,3,7],[6,3,6],[10,5,4]]],hi:'pluk'},
 dark:{n:"POWER'S OUT",bpm:80,sw:0.1,key:38,st:'moon',ch:CHT('8Y 7B 0a 3M 8Y 7B 0a 0a'),dr:{k808:'X......x..X..... X......x..X...x.',snap:'....X.......X... ....X.......X...',hat:'x.o.x.o.x.o.x.oo x.o.x.ooo.o.x.o.'},bi:null,
  hook:[[[0,4,8],[4,2,6],[6,8,4]],[[8,3,6],[11,4,9]],[[0,3,11],[3,3,9],[6,8,7]],[]],hi:'whine'},
 rush:{n:'DOUBLE TIME',bpm:128,sw:0,key:41,st:'bass',ch:CHT('0a 0a 10D 10D 8Y 8Y 7B 7B'),dr:{k808:'X..x..X...x..... X..x..X...x.xx..',clap:'....X.......X... ....X.......X.x.',hat:'x.xxx.xxx.xxx.xx x.xxx.xxx.xxxxxx',ohat:'..o...o...o...o. ..o...o...o...o.'},bi:null,cow:'x.x..x.x..x..... x.x..x.x..x.x...',
  hook:[[[0,1,7],[1,1,7],[3,2,7],[6,2,9],[8,2,7],[11,3,6]],[[0,1,4],[1,1,4],[3,2,6],[6,2,7],[8,5,4]],[[0,1,7],[1,1,7],[3,2,9],[6,2,11],[8,2,9],[11,3,7]],[[0,2,9],[2,2,8],[4,2,7],[6,2,6],[8,6,4]]],hi:'talk'},
 last:{n:'LAST MINUTE OF THE YEAR',bpm:132,sw:0,key:43,st:'hot',ch:CHT('0a 3M 10D 8Y 0a 3M 8Y 7B'),dr:{kick:'X...X...X...X... X...X...X...X.x.',clap:'....X.......X... ....X.......X...',bsnare:'.......o.o.....o .......o.o..x.xx',hat:'xoxoxoxoxoxoxoxo xoxoxoxoxoxoxoxo',ohat:'..X...X...X...X. ..X...X...X...X.'},bi:'sbass',bv:.46,b:[[2,0,1],[3,0,.8],[6,7,1],[7,0,.8],[10,0,1],[11,0,.8],[14,7,1],[15,6,.8],[18,0,1],[19,0,.8],[22,7,1],[23,0,.8],[26,0,1],[27,4,.8],[30,6,1],[31,7,.8]],
  hook:[[[0,3,7],[3,3,9],[6,2,7],[8,3,6],[11,3,4]],[[0,3,4],[3,3,6],[6,2,7],[8,6,9]],[[0,3,11],[3,3,9],[6,2,7],[8,3,9],[11,3,6]],[[0,2,7],[2,2,9],[4,2,11],[6,2,9],[8,6,7]]],hi:'saw'},
 auld:{n:'AULD LANG SYNE (ROOF MIX)',bpm:92,sw:0.18,key:41,st:'gold',ch:CHT('0M 7D 0M 5Y 0M 7D 5Y 0M 0M 7D 0M 5Y 0M 7D 5Y 0M'),dr:{kick:'X.x...o..xx..... X.x...x..xx...o.',bsnare:'....X..o.o..X... ....X..o.o..X.oo',hat:'x.x.x.x.x.x.x.x. x.x.x.x.x.x.x.x.',ohat:'..........x..... ..........x.....'},bi:'moog',bv:.50,b:[[0,0,1.6],[2,0,1],[6,4,1.4],[9,7,.9],[10,7,1.4],[13,4,1],[14,2,1.4],[16,0,1.6],[18,0,1],[22,4,1.4],[25,0,.9],[26,2,1.4],[29,4,1],[30,6,1.4]],
  hook:[[],[],[],[]],hi:'whine'}};
/* The midnight tune, in steps of the home major scale: [sixteenth, length, step]. Written down in the 1700s, so it belongs to everyone. */
MIX.auld.mel=[[[0,6,0],[6,2,0],[8,4,0],[12,4,2]],[[0,6,1],[6,2,0],[8,4,1],[12,4,2]],[[0,6,0],[6,2,0],[8,4,2],[12,4,4]],[[0,12,5],[12,4,5]],[[0,6,4],[6,2,2],[8,4,2],[12,4,0]],[[0,6,1],[6,2,0],[8,4,1],[12,4,2]],[[0,6,0],[6,2,-2],[8,4,-2],[12,4,-3]],[[0,12,0],[12,4,5]],[[0,6,4],[6,2,2],[8,4,2],[12,4,0]],[[0,6,1],[6,2,0],[8,4,1],[12,4,5]],[[0,6,4],[6,2,2],[8,4,2],[12,4,4]],[[0,12,5],[12,4,7]],[[0,6,4],[6,2,2],[8,4,2],[12,4,0]],[[0,6,1],[6,2,0],[8,4,1],[12,4,2]],[[0,6,0],[6,2,-2],[8,4,-2],[12,4,-3]],[[0,14,0]]];
function Score(ac){
 const G=(v,to)=>{const g=ac.createGain();g.gain.value=v;if(to)g.connect(to);return g;};
 const lim=ac.createDynamicsCompressor();lim.threshold.value=-8;lim.ratio.value=4;lim.knee.value=8;lim.attack.value=.012;lim.release.value=.2;const out=G(.8,ac.destination);lim.connect(out);
 const mus=ac.createBiquadFilter();mus.type='lowpass';mus.frequency.value=16000;const mg=G(.62,lim);const air=ac.createBiquadFilter(),sub=ac.createBiquadFilter();air.type='highshelf';air.frequency.value=2800;air.gain.value=4.5;sub.type='lowshelf';sub.frequency.value=110;sub.gain.value=-3.5;mus.connect(air);air.connect(sub);sub.connect(mg);const duck=G(1,mus),DR=new Set(['kick','k808','bsnare','gsnare','clap','snap','hat','ohat','cow','tom','scr1','scr2','ride']);const sfx=G(.95,lim);
 const len=ac.sampleRate*1.7|0,ir=ac.createBuffer(2,len,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let a=0;for(let i=0;i<len;i++){const u=i/ac.sampleRate;a+=((random()*2-1)-a)*(.25+.6*exp(-u*4));d[i]=a*exp(-u*3.6)*min(1,u*300);}}
 const hall=ac.createConvolver();hall.buffer=ir;const wet=G(1,hall);hall.connect(G(.55,lim));
 const hz=m=>440*2**((m-69)/12),S0=1;let KEY=40,H=[0,'m'],step=0,nextT=0,t0=0,vK=null,solo=67,dir=1,lad=0,ladT=0,E=.5,log=null,s16=60/91/4,sid='roof',tr=MIX.roof,bar0=0;
 const deg=d=>KEY+H[0]+KIND[H[1]][((d%7)+7)%7]+12*floor(d/7),inR=(m,lo)=>{while(m<lo)m+=12;while(m>=lo+12)m-=12;return m;},now=()=>ac.currentTime;
 function play(n,f,t,v,o={}){const B=BANK[n];if(!B||v<.003||window.SOLO&&!window.SOLO.includes(n))return;let q=B[0];for(const b of B)if(abs(Math.log(b.f/f))<abs(Math.log(q.f/f)))q=b;if(log&&q.f!==1)log.push([n,f,KEY+H[0],H[1]]);
  const s=ac.createBufferSource(),g=ac.createGain(),a=o.a||.003,d=o.d;s.buffer=q.b;t=max(t,now());if(o.gl){s.playbackRate.setValueAtTime(o.gl/q.f,t);s.playbackRate.exponentialRampToValueAtTime(f/q.f,t+(o.gt||.07));}else s.playbackRate.value=f/q.f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);if(d){g.gain.setValueAtTime(v,t+max(a,d));g.gain.setTargetAtTime(0,t+max(a,d),(o.r||.06)/3);}
  s.connect(g);let x=g;if(o.lp){const l=ac.createBiquadFilter();l.type=o.bp?'bandpass':'lowpass';l.Q.value=o.bp||.5;l.frequency.setValueAtTime(o.lp,t);if(o.sweep)l.frequency.exponentialRampToValueAtTime(o.sweep,t+(o.st||.18));x.connect(l);x=l;}
  if(o.pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=clamp(o.pan,-1,1);x.connect(p);x=p;}x.connect(o.m?DR.has(n)?mus:duck:sfx);if(o.m&&(n==='kick'||n==='k808')){const k=duck.gain;k.setTargetAtTime(.5,t,.006);k.setTargetAtTime(1,t+.07,.06);}if(o.wet)x.connect(G(o.wet,wet));s.start(t);if(d)s.stop(t+max(a,d)+(o.r||.06)*2);}
 const lead=(ks,lo,hi)=>{const v=[];let p=lo-1;for(const k of ks){let m=inR(deg(k),p+2);v.push(m>hi?m-12:m);p=max(p,m);}return v.sort((a,b)=>a-b);};
 const hsh=(a,b)=>{const x=sin(a*12.9898+b*78.233)*43758.5453;return x-floor(x);};
 function tick(S2){const T1=now();E+=(S2.e-E)*.02;mus.frequency.setTargetAtTime(S2.pause?500:S2.moon?7000:17000,T1,.2);mg.gain.setTargetAtTime(S2.pause?.25:.62,T1,.2);
  const want=S2.song;
  // songs change on a bar line, with a scratch, so the beat never trips
  if(want!==sid&&((step&15)===0||S2.force)){sid=want;tr=MIX[sid];step=0;const w=60/tr.bpm/4;s16=w;t0=nextT;play('scr2',1,max(nextT-.3,T1),.34,{m:1,pan:.25,wet:.15});}
  if(nextT<T1-.3){nextT=T1+.08;t0=nextT-step*s16;}while(nextT<T1+.2){six(nextT,step,S2);step++;nextT+=s16;if((step&15)===0)break;}}
 const LV={X:1,x:.72,o:.34};let gl=0;
 function six(t1,n,S2){const q=n&15,b=n>>4,bb=b&1,t=t1+(q%2?s16*tr.sw:0),m=1,e=tr.st==='shop'?.62:max(.5,E),T=tr,chorus=b%16>=8||e>.8||!!T.mel;KEY=T.key;H=T.ch[b%T.ch.length];
  const root=inR(deg(0),28),ch=lead([2,6,H[1]==='B'||H[1]==='D'?8:8,4],55,79),brk=b%16===15&&q>=8&&tr.st!=='moon';
  // drums
  for(const k in T.dr){const c=T.dr[k][bb*17+q],v=LV[c];if(!v||brk&&k!=='hat')continue;const W={kick:.86,k808:.80,bsnare:.80,gsnare:.64,clap:.78,snap:.80,hat:.36,ohat:.30}[k]*v*(.94+random()*.12);if(k==='kick'||k==='k808')play(k,hz(root),t,W,{m,...(k==='k808'?{d:s16*(tr.st==='moon'?6:2.6),r:.14}:{})});else play(k,1,t,W,{m,pan:k==='hat'?.25:k==='ohat'?-.25:0,wet:k==='hat'||k==='ohat'?0:k==='snap'?.4:.10});}
  if(T.cow&&LV[T.cow[bb*17+q]]&&chorus)play('cow',hz(inR(deg(q%8===5?4:0),67)),t,.12,{m,pan:-.35});
  // bass: an 808 that plays the tune, or a bass player
  if(T.bi)for(const [p,d,l] of T.b)if(p===bb*16+q)play(T.bi,hz(root+deg(d)-deg(0)),t,T.bv,{m,d:l*s16*.92,r:.05});
  // fills: toms, scratches, the crowd
  if(brk){if(q===8||q===11)play('scr1',1,t,.36,{m,pan:.2});if(q>=12)play('tom',hz(inR(deg([7,4,2,0][q-12]),q<14?48:36)),t,.5,{m,pan:(q-13.5)*.35});}
  if(b%4===3&&q===12&&!brk&&tr.st!=='moon'&&tr.st!=='hot')play(b%8===3?'scr1':'scr2',1,t,.24,{m,pan:.35});
  if(chorus&&(tr.st==='jack'||tr.st==='hot'||tr.st==='gold')&&bb&&(q===4||q===12))play('hey',hz(inR(deg(0),48)),t,.20,{m,wet:.2,pan:-.2});
  const chord=(I,v,l,o={})=>ch.forEach((x,i)=>play(I,hz(x),t+i*.003,v,{m,d:l*s16,r:.08,pan:(i-1.5)*.3,...o}));
  // what makes each song itself
  if(tr.st==='shop'){if(q===0&&b%4===0)play('dust',1,t,.20,{m});if([0,6,11].includes(q)&&!(bb&&q===11))chord('keys',.15,q===0?4:2.4,{wet:.2});if(bb&&q===14)chord('keys',.09,1.2,{wet:.2});}
  if(tr.st==='funk'){if([2,6,10,14].includes(q))chord('keys',.12,.8,{wet:.1});if(q===0)chord('strings',.040,14,{a:.15,wet:.3});if(!chorus&&b%4===1&&q===0)[[0,4],[4,6],[7,7]].forEach(([p,d])=>play('talk',hz(inR(deg(0),50)+deg(d)-deg(0)),t+p*s16,.20,{m,d:s16*3,r:.1,pan:-.3,wet:.2}));}
  if(tr.st==='jack'){if(!bb&&(q===0||q===3)&&b%4===0||chorus&&b%4===2&&(q===0||q===6))chord('hit',.13,3,{wet:.25});if([2,5,8,13].includes(q))chord('piano',.145,1.1,{wet:.1});if(q===0)chord('saw',.030,13,{a:.08,lp:2200,wet:.3});}
  if(tr.st==='bass'){const a=[0,1,2,3,2,1,3,2][q%8];if(q%2===0||chorus)play('pluk',hz(ch[a]+(q>7?12:0)),t,.095,{m,d:s16*.8,r:.08,pan:sin(q*1.7)*.6,wet:.3});if(q===0&&b%4===2)chord('hit',.13,4,{wet:.3});if(q===0)chord('strings',.085,14,{a:.1,wet:.3});}
  if(tr.st==='gold'){if([0,3,6,10].includes(q))chord('piano',q===0?.18:.14,q===0?2.4:1.3,{wet:.15});if(chorus&&b%4===3&&[8,11,14].includes(q))chord('brass',.07,1.3,{a:.01,wet:.2});if(q===0&&chorus)chord('strings',.040,14,{a:.1,wet:.3});}
  if(tr.st==='hot'){if([0,3,6,10,12].includes(q))chord('piano',.13,1.4,{wet:.2});if(q===0&&!bb)chord('hit',.12,3,{wet:.25});if([2,6,10,14].includes(q))chord('saw',.040,1.1,{lp:4200,wet:.2});if(q===0&&b%4===0)play('ride',.8,t,.22,{m,wet:.3});}
  if(tr.st==='moon'){if(q===0)chord('strings',.055,15,{a:.5,wet:.4});if([0,3,6,9,12].includes(q)&&hsh(n,2)<.8)play('keys',hz(ch[(q/3|0)%4]+(q===9?12:0)),t,.20,{m,d:s16*4,r:.4,wet:.45,pan:sin(n)*.5});if(q===0&&b%4===0)chord('choir',.030,15,{a:.4,wet:.5});}
  if(T.mel)for(const [x,l,d] of T.mel[b%16])if(x===q){const f=hz(KEY+24+KIND.M[((d%7)+7)%7]+12*floor(d/7));play('whine',f,t,.17,{m,a:.008,d:l*s16*.92,r:.12,wet:.35,...(gl?{gl,gt:.06}:{})});gl=f;play('brass',f,t,.10,{m,d:l*s16*.85,r:.1,pan:-.25,wet:.3});play('choir',f,t,.07,{m,a:.06,d:l*s16*.9,r:.25,pan:.25,wet:.5});}
  // the hook: verse leaves room, chorus sings it
  if(chorus||tr.st==='moon'||tr.st==='shop'||e>.7)for(const [x,l,d] of T.hook[b%4])if(x===q){const I=T.hi,lo={whine:65,talk:48,pluk:60,saw:62,keys:62}[I],f=hz(inR(deg(0),lo)+deg(d)-deg(0)-(d>8?12:0)),v={whine:.13,talk:.26,pluk:.28,saw:.30,keys:.22}[I];
    play(I,f,t,v,{m,a:.006,d:l*s16*.9,r:.09,pan:.1,wet:I==='whine'||I==='keys'?.35:.2,...(I==='whine'&&gl?{gl,gt:.085}:{}),...(I==='saw'?{lp:5000}:{})});if(I==='whine')gl=f;if(I==='pluk'||I==='saw')play('brass',f/2,t,.07,{m,d:l*s16*.8,r:.06,pan:-.25,wet:.2});}
 }
 const run=(I,ds,lo,v,gap,o={})=>{const t=now()+.01;ds.forEach((d,i)=>play(I,hz(inR(deg(0),lo)+deg(d)-deg(0)),t+i*gap,v,{d:gap*(i===ds.length-1?3.5:.95),r:.1,wet:.2,...o}));};
 const stab=(v=.2,lo=58)=>lead([2,6,8,4],lo,lo+26).forEach((m,i)=>play('hit',hz(m),now()+.005,v*.8,{d:s16*3,r:.12,pan:i*.3-.45,wet:.3}));
 const up=[0,2,4,7,9,11,14,16,18,21],note=(d,lo)=>hz(inR(deg(0),lo)+deg(d)-deg(0)),P=x=>clamp(x/5,-.8,.8);
 return{ac,out,tick,get song(){return tr.n},trace(){return log=[]},
  // sixteenths since the song began, so the show can land on the beat
  pos(){return nextT?step-(nextT-now())/s16:0;},get s16(){return s16},start(){play('scr2',1,now(),.5,{pan:-.2});stab(.26,58);},
  rise(x){const f=note(pick([7,9,11]),62);play('whine',f,now(),.018,{d:.7,r:.3,gl:f*.5,gt:.8,pan:P(x),wet:.5});play('kick',hz(inR(deg(0),40)),now(),.16,{pan:P(x),lp:500});},
  link(i,x){play('pluk',note(up[min(9,i)],55),now(),.34,{d:.3,r:.15,pan:P(x),wet:.3});play('keys',note(up[min(9,i)],55),now(),.16,{d:.25,r:.3,pan:P(x),wet:.4});},
  cancel(){run('pluk',[4,2],50,.22,.07);},fizz(x){play('hat',1,now(),.10,{pan:P(x),lp:3000});play('pluk',note(0,46),now(),.14,{d:.1,r:.1,lp:700,pan:P(x)});},
  boom(i,size,x,far){const t=now(),v=(.20+.13*size)*(far?.6:1);play('boomb',hz(inR(deg(0),28)),t,v,{pan:P(x)*.7,wet:.35});if(i>=0){const d=up[min(9,i)];play('piano',note(d,54),t,.26,{d:.5,r:.5,pan:P(x),wet:.45});play('saw',note(d,54),t,.05,{d:.2,r:.35,pan:P(x),wet:.5,lp:4200});}if(size>1.2)play('crk',1,t+.28,.16+.06*size,{pan:P(x),wet:.3});},
  perfect(){stab(.16,62);},crew(){play('hey',hz(inR(deg(0),48)),now(),.45,{wet:.35});run('hit',[0,4,7],50,.2,s16);},power(){run('saw',[0,2,4,7,9,11,14],55,.18,.05,{lp:4200});},
  gull(){const f=note(11,76);for(let i=0;i<3;i++)play('whine',f*.84,now()+i*.17,.10,{d:.08,r:.06,gl:f,gt:.1,wet:.3});},steal(){run('hit',[4,2,1],46,.22,s16);},
  set(){play('scr1',1,now(),.4,{pan:.3});stab(.2,60);},tick2(n){play('cow',hz(inR(deg(n===1?4:0),67)),now(),.5,{wet:.2});play('kick',hz(inR(deg(0),28)),now(),.8);},
  midnight(){for(let i=0;i<6;i++)play('boomb',hz(inR(deg(0),28)),now()+i*s16*1.5,.6-.05*i,{pan:(i%3-1)*.6,wet:.5});play('ride',.7,now(),.6,{wet:.5});play('hey',hz(inR(deg(0),48)),now(),.6,{wet:.5});play('hey',hz(inR(deg(4),48)),now()+s16*2,.5,{wet:.5});stab(.35,60);},
  over(w){run(w?'saw':'hit',w?[0,2,4,7,9,11,14]:[4,2,0],50,w?.22:.24,s16*(w?1:2),{lp:w?4200:1400,wet:.35});},tap(){run('pluk',[4,7],60,.3,.06);},called(){stab(.3,60);}};
}
/* Phones: iPhones mute web audio with the ring switch, only start it from a finished tap, and stop it after calls and app switches. */
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1);
let quiet=null;function unmutePhone(){if(!IOS)return;try{if(!quiet){const n=4000,u=new Uint8Array(44+n).fill(128),v=new DataView(u.buffer),t=(o,x)=>[...x].forEach((c,i)=>u[o+i]=c.charCodeAt(0));t(0,'RIFF');v.setUint32(4,36+n,true);t(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);t(36,'data');v.setUint32(40,n,true);quiet=new Audio(URL.createObjectURL(new Blob([u],{type:'audio/wav'})));quiet.loop=true;quiet.setAttribute('playsinline','');}
 if(quiet.paused){const q=quiet.play();if(q)q.catch(()=>{});}}catch(e){}}
let ac=null,band=null,muted=false,ear=null,sndErr='',checking=0;const bankReady=OAC?loadBank().catch(e=>{sndErr=e.message;}):Promise.resolve();
function wake(){if(ac&&ac.state!=='running')try{const q=ac.resume();if(q&&q.catch)q.catch(()=>{});}catch(e){}}
function audio(){unmutePhone();if(ac&&ac.state!=='closed'){wake();return;}try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch(e){}
 const A=window.AudioContext||window.webkitAudioContext;if(!A){sndErr='This browser has no game audio.';return;}
 try{ac=new A();}catch(e){sndErr=e.message;return;}wake();
 bankReady.then(()=>{if(band)return;try{band=Score(ac);band.out.gain.value=muted?0:.8;ear=ac.createAnalyser();ear.fftSize=2048;band.out.connect(ear);}catch(e){sndErr=e.message;console.error(e);}});}
/* the honest answer to "is it making sound?": listens to the game's own output */
const heard=()=>{if(!ear)return 0;const d=new Uint8Array(ear.fftSize);ear.getByteTimeDomainData(d);let m=0;for(const v of d)m=max(m,abs(v-128));return m/128;};
function soundCheck(say){audio();const id=++checking,t0=performance.now();let hit=0,honk=0;say('Loading the horn…');const go=()=>{if(id!==checking)return;const s=(performance.now()-t0)/1000;
  if(band&&ac.state==='running'){if(!honk){honk=s||.01;band.start();setTimeout(()=>band.called&&band.called(),450);}hit=max(hit,heard());}
  if(honk&&s-honk>1.6){say(hit>.02?'The game is playing sound right now. Can’t hear it? Turn up the media volume, flip the ring switch, and check Bluetooth.':'The game is running but its sound is coming out empty. Tell me you saw this line.');return;}
  if(!honk&&s>12){say(sndErr?'Sound failed: '+sndErr:!ac||ac.state!=='running'?'Your phone is blocking the sound ('+(ac?ac.state:'none')+'). Tap this again, or open the game in your browser.':'Sound is still loading. Give it a moment.');return;}
  if(!honk&&ac&&ac.state!=='running'&&s>1.5)say('Waiting on your phone. Tap this again.');setTimeout(go,60);};go();}
const snd=(k,...a)=>{if(band&&ac.state==='running'&&band[k])band[k](...a);};
window.BEAT=()=>band&&ac.state==='running'?band.beat():pow(1-(T*104/60)%1,2);
