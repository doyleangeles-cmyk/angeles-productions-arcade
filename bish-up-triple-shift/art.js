/* Scenery and the odder characters, drawn on canvas */
const A=(()=>{
const{box,oval,poly}=K;
function mopbot(g,x,y,f,roll){g.save();g.translate(x,y);oval(g,0,0,40,8,'rgba(0,0,0,.28)');g.translate(0,-f.lift);g.rotate(roll);g.scale(f.d.sz*f.dir,f.d.sz);const sp=f.st==='act'?Math.sin((1-f.t/.5)*Math.PI*2)*1.1+1.2:f.st==='wind'?-.9:.25+Math.sin(f.ph)*.08;
 for(const o of[-20,20])oval(g,o,-8,9,9,'#22262d','#120a0d',3);poly(g,[[-32,-14],[32,-14],[25,-78],[-25,-78]],f.fl>0?'#fff':'#f2c230','#120a0d',3.5);poly(g,[[-32,-14],[-12,-14],[-9,-78],[-25,-78]],'rgba(0,0,0,.15)');box(g,-20,-60,40,22,4,'#141414');g.fillStyle='#f2c230';g.font='900 13px Nunito,sans-serif';g.textAlign='center';g.textBaseline='middle';g.save();if(f.dir<0)g.scale(-1,1);g.fillText('MOP-E',0,-48);g.restore();
 box(g,-22,-114,46,34,10,'#d9e4e2','#120a0d',3.5);const red=f.st==='wind'||f.st==='act';oval(g,4,-98,7,7,red?'#e0483c':'#2a9d9a','#120a0d',2.5);oval(g,17,-98,5,7,red?'#e0483c':'#2a9d9a','#120a0d',2.5);K.limb(g,[0,-114,-3,-128],3,'#8b979b',3);oval(g,-3,-131,5,5,'#e0483c','#120a0d',2);
 g.save();g.translate(18,-66);g.rotate(-sp+.9);K.limb(g,[0,0,0,88],7,'#b98a55');for(let i=-3;i<=3;i++)K.limb(g,[i*2.5,86,i*7,110+Math.abs(i)*-2],7,i%2?'#d9e4e2':'#b5c7c4',3);g.restore();g.restore()}
const pillow=(s=1)=>(g,x,y,a)=>{g.save();g.translate(x,y);g.rotate(-a);g.scale(s,s);g.beginPath();g.moveTo(-24,2);g.quadraticCurveTo(0,8,24,2);g.quadraticCurveTo(19,26,25,52);g.quadraticCurveTo(0,45,-25,52);g.quadraticCurveTo(-19,26,-24,2);g.closePath();g.fillStyle='#fffdf6';g.fill();g.strokeStyle='#120a0d';g.lineWidth=3;g.stroke();g.strokeStyle='#bfe0da';g.lineWidth=3;g.beginPath();g.moveTo(-15,12);g.quadraticCurveTo(0,17,15,12);g.moveTo(-15,40);g.quadraticCurveTo(0,36,15,40);g.stroke();g.restore()};
function chief(g,x,y,f){ // the Charge Nurse: same states as every other boss
 const s=Math.sin(f.ph),ko=f.st==='ko',gone=f.st==='act'&&f.mv==='vanish'&&!f.k2,P={phase:f.ph,stride:f.st==='walk'||f.st==='flee'||f.mv==='rush'&&f.st==='act'?.95:0,lean:.12,lift:ko?0:f.lift,arms:[[s*.7+.4,1],[-s*.8,1]],mood:'happy',hold:pillow(1.15)};
 if(f.st==='wind')Object.assign(P,{lean:-.15,arms:[[2.7,.3],[-.6,-.4]],mood:'grit'});if(f.st==='act')Object.assign(P,{lean:.35,arms:[[1.55,.05],[-1,-.3]],mood:'yell'});if(f.st==='hurt'||f.fl>0)Object.assign(P,{lean:-.25,mood:'ouch'});
 if(ko)Object.assign(P,{stride:0,crouch:.5,lean:0,arms:[[2.8,.1],[-2.8,-.1]],mood:'happy',hold:null});
 g.save();if(gone)g.globalAlpha=.25;K.guy(g,x,y,1.08,K.LOOK.chief,P,f.dir);g.restore()}
function roof(g,cam,W,H,gy,hx){ // night sky over Bakersfield, helipad
 const sky=g.createLinearGradient(0,0,0,gy);sky.addColorStop(0,'#13204a');sky.addColorStop(1,'#d9775f');g.fillStyle=sky;g.fillRect(0,0,W,gy);g.fillStyle='#fff3cf';for(let i=0;i<40;i++)g.fillRect(K.hash(i)*W,K.hash(i+90)*gy*.5,2.5,2.5);oval(g,W*.78,gy*.3,34,34,'#fbeec1');oval(g,W*.78-10,gy*.3-6,7,6,'#eadba6');
 for(const[c,p,h,b]of[['#7a4a68',.08,95,60],['#4c335a',.16,60,22]]){g.fillStyle=c;g.beginPath();g.moveTo(0,gy);for(let x=0;x<=W+40;x+=40){const q=(x+cam*p)/170;g.lineTo(x,gy-b-(Math.sin(q)*.5+.5)*h-(Math.sin(q*2.300)*.5+.5)*h*.3)}g.lineTo(W+40,gy);g.fill()}
 for(let i=Math.floor(cam*.3/70)-1;i<(cam*.3+W)/70+1;i++){const x=i*70-cam*.3,h=34+K.hash(i)*74;g.fillStyle='#241c3b';g.fillRect(x,gy-h,56,h);g.fillStyle='#f2c56a';for(let a=0;a<3;a++)for(let b=0;b<h/18-1;b++)if(K.hash(i*7+a*3+b)>.45)g.fillRect(x+8+a*16,gy-h+8+b*18,7,8)}
 g.fillStyle='#3a4358';g.fillRect(0,gy-44,W,46);g.fillStyle='#56617a';g.fillRect(0,gy-52,W,11);g.fillStyle='rgba(0,0,0,.2)';for(let x=-((cam%120)+120)%120;x<W;x+=120)g.fillRect(x,gy-41,4,42);
 for(let i=Math.floor(cam/520)-1;i<(cam+W)/520+1;i++){const x=i*520-cam+110;box(g,x,gy-118,116,96,5,'#7d8a99','#120a0d',4);box(g,x+10,gy-106,96,58,3,'#4b5666');g.strokeStyle='#2d3542';g.lineWidth=4;for(let j=0;j<5;j++){g.beginPath();g.moveTo(x+14,gy-98+j*11);g.lineTo(x+102,gy-98+j*11);g.stroke()}g.strokeStyle='#120a0d';g.lineWidth=5;g.beginPath();g.moveTo(x+250,gy-44);g.lineTo(x+250,gy-150);g.stroke();oval(g,x+250,gy-154,9,9,Math.sin(K.time*4)>0?'#ff5a4a':'#7c1f17','#120a0d',3)}
 g.fillStyle='#5c6577';g.fillRect(0,gy,W,H-gy);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,gy,W,9);const hy=(gy+H)/2+8;g.lineWidth=11;g.strokeStyle='#f2c230';g.beginPath();g.ellipse(hx,hy,330,66,0,0,7);g.stroke();g.fillStyle='#f3f1e8';poly(g,[[hx-74,hy-36],[hx-46,hy-36],[hx-48,hy-8],[hx+48,hy-8],[hx+46,hy-36],[hx+74,hy-36],[hx+88,hy+38],[hx+56,hy+38],[hx+53,hy+10],[hx-53,hy+10],[hx-56,hy+38],[hx-88,hy+38]],'#f3f1e8')}
function frameArt(g,q,gy,o,th,H,k,title){ // a doorframe seen side-on: far jamb, then the header he has to duck
 const low=gy-150*k*(title?1.13:1),wall=gy-26,t=22*k;
 poly(g,[[q+t*.2,wall-6],[q+t*1.3,wall-6],[q+t*1.3,-10],[q+t*.2,-10]],K.tint(th.x,-.25));
 if(o.smash){for(let i=0;i<5;i++)poly(g,[[q-t+i*9,-10],[q-t+i*9+12,-10],[q-t+i*9+5,low-120+K.hash(i+o.x)*70]],i%2?'#8f6437':'#b98a55','#120a0d',2);return}
 box(g,q-t,-20,t*2,low+20,4,'#c99a62','#120a0d',4);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(q-t+2,-20,t*.7,low+16);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(q+t-8,-20,4,low+14);
 g.save();g.beginPath();g.rect(q-t+2,low-30*k,t*2-4,28*k);g.clip();g.fillStyle='#f2c230';g.fillRect(q-t,low-30*k,t*2,30*k);g.fillStyle='#141414';for(let i=-2;i<4;i++)poly(g,[[q-t+i*22*k,low],[q-t+(i*22+11)*k,low],[q-t+(i*22+33)*k,low-32*k],[q-t+(i*22+22)*k,low-32*k]],'#141414');g.restore();
 if(o.hit){oval(g,q-t+3,low-34,9,15,'#6d4a27','#120a0d',2);g.strokeStyle='#4b3118';g.lineWidth=3;g.beginPath();g.moveTo(q-t+9,low-36);g.lineTo(q,low-60);g.lineTo(q+5,low-52);g.lineTo(q+12,low-80);g.stroke()}
}
function doorArt(g,q,gy,o,th){
 const wall=gy-26;poly(g,[[q+4,wall],[q+28,wall],[q+28,-10],[q+4,-10]],K.tint(th.x,-.25));box(g,q-20,-20,40,gy-218,4,'#c99a62','#120a0d',4);
 if(o.smash){for(let i=0;i<4;i++)poly(g,[[q-16+i*9,gy-238],[q-4+i*9,gy-238],[q-10+i*9,gy-190+K.hash(i)*20]],'#8f6437','#120a0d',2);return}
 if(o.push){poly(g,[[q+10,wall-206],[q+92,wall-190],[q+92,wall+2],[q+10,wall]],K.tint(th.t,-.1),'#120a0d',4);return}
 box(g,q-15,gy-236,30,244,3,K.tint(th.t,-.1),'#120a0d',4);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(q-13,gy-234,10,240);box(g,q-22,gy-112,9,26,4,'#d8dedd','#120a0d',2.5);box(g,q-6,gy-196,13,54,3,'#bfe3ea','#120a0d',2.5)}
function chopper(g,x,y,t){ // her ride, nose off the right edge
 oval(g,x-40,y+8,150,14,'rgba(0,0,0,.3)');K.limb(g,[x-120,y,x+40,y],7,'#8b979b');K.limb(g,[x-80,y,x-70,y-34],6,'#8b979b');K.limb(g,[x,y,x-6,y-34],6,'#8b979b');
 poly(g,[[x-150,y-150],[x-250,y-172],[x-262,y-206],[x-240,y-206],[x-226,y-184],[x-120,y-176]],'#c8281e','#120a0d',4);oval(g,x-20,y-104,130,74,'#e0483c','#120a0d',5);poly(g,[[x-108,y-86],[x+80,y-86],[x+70,y-70],[x-96,y-70]],'#f3f1e8');
 box(g,x-104,y-146,62,48,12,'#bfe3ea','#120a0d',4);g.fillStyle='#f3f1e8';g.fillRect(x-24,y-128,14,40);g.fillRect(x-37,y-115,40,14);K.limb(g,[x-20,y-178,x-20,y-206],8,'#5c6577');g.globalAlpha=.75;const w=190*Math.abs(Math.cos(t*22))+30;box(g,x-20-w,y-214,w*2,9,4,'#c9d3d6','#120a0d',2.5);g.globalAlpha=1}
return{mopbot,chief,pillow,roof,frameArt,doorArt,chopper};
})();
/* The staff. Nurses wear the cap, PCTs don't. */
K.WHO.chief='Charge Nurse';
Object.assign(K.LOOK,Object.fromEntries(Object.entries({
 ana:{h:.95,skin:'#b57a4c',hair:'pony',hc:'#2b1a12',shirt:'#2a9d9a',pants:'#1f7a74',ncap:1},bea:{h:.93,skin:'#e8b48f',hair:'bob',hc:'#3a2210',shirt:'#a8325a',pants:'#7a1f3a'},
 cici:{h:.96,skin:'#6b4430',hair:'puffs',hc:'#17100c',shirt:'#e07a9c',pants:'#b9557a',ncap:1},dee:{h:.98,skin:'#d6a682',hair:'bun',hc:'#17100c',shirt:'#7a5fa8',pants:'#573f80'},
 eve:{h:.94,skin:'#8a5636',hair:'braids',hc:'#17100c',shirt:'#4f8fd0',pants:'#36649a',ncap:1},fay:{h:.95,skin:'#f1c9a5',hair:'pony',hc:'#b5562a',shirt:'#d9743a',pants:'#a4501f',bow:'#4fc4bd'},
 chief:{h:1.06,skin:'#c98f63',hair:'bun',hc:'#17100c',shirt:'#c8281e',pants:'#8f1b14',ncap:1,badge:1}}).map(([k,v])=>[k,{w:.86,lash:1,cute:1,mood:'happy',...v}])));
/* The patients. Everybody in a dotted gown is a patient. */
Object.assign(K.LOOK,{gus:{h:1.04,w:.88,skin:'#8a5636',hair:'short',hc:'#17100c',gown:'#cfe6c4',mood:'happy'},walt:{h:.98,w:1,skin:'#e8b48f',hair:'short',hc:'#cfcfcf',gown:'#b9dbe6',mood:'calm'},
 otis:{h:1,w:1.05,skin:'#6b4430',hair:'bald',hc:'#17100c',gown:'#f0dcae',mood:'happy'},hank:{h:1.12,w:1.45,skin:'#dcae8a',hair:'mess',hc:'#5a3a20',gown:'#cfe6c4',belly:1,mood:'happy'}});
K.LOOK.nurse=K.LOOK.ana;K.LOOK.pct=K.LOOK.bea;
