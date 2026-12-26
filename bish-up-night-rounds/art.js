/* Scenery and the odder characters, drawn on canvas */
const A=(()=>{
const{box,oval,poly}=K;
function mopbot(g,x,y,f,roll){g.save();g.translate(x,y);oval(g,0,0,40,8,'rgba(0,0,0,.28)');g.translate(0,-f.lift);g.rotate(roll);g.scale(f.d.sz*f.dir,f.d.sz);const sp=f.st==='act'?Math.sin((1-f.t/.5)*Math.PI*2)*1.1+1.2:f.st==='wind'?-.9:.25+Math.sin(f.ph)*.08;
 for(const o of[-20,20])oval(g,o,-8,9,9,'#22262d','#120a0d',3);poly(g,[[-32,-14],[32,-14],[25,-78],[-25,-78]],f.fl>0?'#fff':'#f2c230','#120a0d',3.5);poly(g,[[-32,-14],[-12,-14],[-9,-78],[-25,-78]],'rgba(0,0,0,.15)');box(g,-20,-60,40,22,4,'#141414');g.fillStyle='#f2c230';g.font='900 13px Nunito,sans-serif';g.textAlign='center';g.textBaseline='middle';g.save();if(f.dir<0)g.scale(-1,1);g.fillText('MOP-E',0,-48);g.restore();
 box(g,-22,-114,46,34,10,'#d9e4e2','#120a0d',3.5);const red=f.st==='wind'||f.st==='act';oval(g,4,-98,7,7,red?'#e0483c':'#2a9d9a','#120a0d',2.5);oval(g,17,-98,5,7,red?'#e0483c':'#2a9d9a','#120a0d',2.5);K.limb(g,[0,-114,-3,-128],3,'#8b979b',3);oval(g,-3,-131,5,5,'#e0483c','#120a0d',2);
 g.save();g.translate(18,-66);g.rotate(-sp+.9);K.limb(g,[0,0,0,88],7,'#b98a55');for(let i=-3;i<=3;i++)K.limb(g,[i*2.5,86,i*7,110+Math.abs(i)*-2],7,i%2?'#d9e4e2':'#b5c7c4',3);g.restore();g.restore()}
function duck(g,x,y,f,roll){const v=f.st==='act'&&f.mv==='vanish'&&!f.k2;g.save();g.translate(x,y);oval(g,0,0,46,9,'rgba(0,0,0,.28)');g.globalAlpha=v?.25:1;g.translate(0,-f.lift);g.rotate(roll+(f.mv==='swoop'&&f.st==='act'?.35*f.dir:0));g.scale(1.3*f.dir,1.3);const s=Math.sin(f.ph),w=f.st==='act'?Math.sin(f.ph*4):0;
 for(const o of[-12,13]){K.limb(g,[o,-28,o+s*(o>0?6:-6),-6],6,'#e0852c',4);poly(g,[[o-6,-2],[o+18,-2],[o+8,-11]],'#e0852c','#120a0d',3)}
 poly(g,[[-26,-62],[-56,-80],[-46,-50],[-28,-40]],'#5b8f4e','#120a0d',3);oval(g,0,-58,34,36,'#6fa85f','#120a0d',3.5);
 g.beginPath();g.moveTo(-27,-86);g.quadraticCurveTo(-46,-48,-36,-18);g.lineTo(30,-18);g.quadraticCurveTo(36,-54,23,-86);g.closePath();g.fillStyle=f.fl>0?'#ffd9d4':'#fbfaf4';g.fill();g.strokeStyle='#120a0d';g.lineWidth=3.5;g.stroke();poly(g,[[4,-88],[20,-86],[13,-50]],'#6fa85f','#120a0d',2.5);g.strokeStyle='#33414a';g.lineWidth=4;g.beginPath();g.moveTo(-6,-90);g.quadraticCurveTo(-6,-54,10,-52);g.stroke();oval(g,12,-50,6,6,'#c9d3d6','#120a0d',2.5);box(g,-22,-52,17,14,2,'#fff','#120a0d',2);g.fillStyle='#e0483c';g.fillRect(-15,-50,3,10);g.fillRect(-19,-46.5,11,3);
 g.save();g.translate(-10,-76);g.rotate(f.st==='act'?-1.4+w*.6:f.st==='wind'?-2:.2);oval(g,-4,22,11,26,'#fbfaf4','#120a0d',3);oval(g,-4,46,8,8,'#6fa85f','#120a0d',2.5);g.restore();
 g.translate(8,-112);oval(g,0,0,23,22,'#3f7f5a','#120a0d',3.5);g.fillStyle='#fff';g.fillRect(-14,18,27,5);poly(g,[[14,-3],[46,2],[44,9],[14,6]],'#f0a63c','#120a0d',3);if(f.st==='act'||f.st==='wind')poly(g,[[14,7],[40,16],[14,14]],'#d98a24','#120a0d',3);oval(g,5,-6,6.5,7,'#fff','#120a0d',2.5);oval(g,7.5,-5,2.800,3.200,'#111');g.strokeStyle='#120a0d';g.lineWidth=4;g.beginPath();g.moveTo(-3,-16);g.lineTo(14,-11);g.stroke();
 g.strokeStyle='#33414a';g.lineWidth=5;g.beginPath();g.arc(0,-1,22,3.5,5.6);g.stroke();oval(g,9,-21,9,9,'#d9e4e2','#120a0d',3);oval(g,9,-21,3,3,'#33414a');g.restore();g.globalAlpha=1}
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
function chopper(g,x,y,t){ // Dr. Quack's ride, nose off the right edge
 oval(g,x-40,y+8,150,14,'rgba(0,0,0,.3)');K.limb(g,[x-120,y,x+40,y],7,'#8b979b');K.limb(g,[x-80,y,x-70,y-34],6,'#8b979b');K.limb(g,[x,y,x-6,y-34],6,'#8b979b');
 poly(g,[[x-150,y-150],[x-250,y-172],[x-262,y-206],[x-240,y-206],[x-226,y-184],[x-120,y-176]],'#c8281e','#120a0d',4);oval(g,x-20,y-104,130,74,'#e0483c','#120a0d',5);poly(g,[[x-108,y-86],[x+80,y-86],[x+70,y-70],[x-96,y-70]],'#f3f1e8');
 box(g,x-104,y-146,62,48,12,'#bfe3ea','#120a0d',4);g.fillStyle='#f3f1e8';g.fillRect(x-24,y-128,14,40);g.fillRect(x-37,y-115,40,14);K.limb(g,[x-20,y-178,x-20,y-206],8,'#5c6577');g.globalAlpha=.75;const w=190*Math.abs(Math.cos(t*22))+30;box(g,x-20-w,y-214,w*2,9,4,'#c9d3d6','#120a0d',2.5);g.globalAlpha=1}
return{mopbot,duck,roof,frameArt,doorArt,chopper};
})();
K.WHO.duck='Dr. Quack';K.FACE.duck=q=>{q.setTransform(1,0,0,1,38,190);q.scale(1.05,1.05);A.duck(q,0,0,{ph:0,st:'walk',lift:0,k2:0,t:1,dir:1},0)};