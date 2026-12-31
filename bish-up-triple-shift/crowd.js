/* Nurses and PCTs in the background. They stand along the wall, never in the way, and react to Bish-up. */
const CROWD=(()=>{
const{hash,guy,LOOK,box}=K;
Object.assign(LOOK,Object.fromEntries(Object.entries({
 gia:{h:.97,skin:'#c98f63',hair:'bob',hc:'#17100c',shirt:'#c23b6b',pants:'#8f2850',ncap:1},hana:{h:.92,skin:'#f0cba8',hair:'pony',hc:'#17100c',shirt:'#5aa9a0',pants:'#3b7a73',bow:'#f2c230'},
 ivy:{h:.96,skin:'#f3cfb3',hair:'curly',hc:'#e0b35a',shirt:'#6f86d6',pants:'#4a5ea6',curl:1},joy:{h:.98,skin:'#5a3726',hair:'afro2',hc:'#17100c',shirt:'#e9a13b',pants:'#b06f1c'},
 kiki:{h:.94,skin:'#7a4a2c',hair:'braids',hc:'#2a1710',shirt:'#d65f8f',pants:'#9c3f66',ncap:1},lena:{h:.99,skin:'#e8b48f',hair:'curtain',hc:'#8a4a24',shirt:'#3f8f5a',pants:'#2b653f'},
 mari:{h:.93,skin:'#b57a4c',hair:'bun',hc:'#17100c',shirt:'#8a62c4',pants:'#61438f',ncap:1},nia:{h:.97,skin:'#4a2c1d',hair:'puffs',hc:'#120c0a',shirt:'#36a3c4',pants:'#23738c'}
}).map(([k,v])=>[k,{w:.86,lash:1,cute:1,mood:'happy',...v}])));
const WHO=['gia','hana','ana','ivy','joy','bea','kiki','lena','cici','mari','nia','dee','fay','eve'];
const HI=['Hey, Bish-up!','Go, Bish-up!','Looking good!','Watch your head!','Mmm. That vest.','Slow down, handsome!','He’s so tall.','Call me!','You got this, big man!','Is that jazz?','My hero!','Save me a donut!'];
const clip=(g,x,y)=>{box(g,x-3,y-22,20,27,3,'#b98a55','#120a0d',2.500);box(g,x,y-18,14,20,1,'#fffdf2')};
const cup=(g,x,y)=>{box(g,x-5,y-15,12,17,2,'#fffdf6','#120a0d',2);box(g,x-6,y-18,14,5,2,'#7a4a2c','#120a0d',1.500)};
/* One group every `gap` px of hallway: one to three women. at(i) is worked out from the slot number, so nobody jumps about. */
function spots(a,b,o){const gap=o.gap||250,L=[];for(let i=Math.floor(a/gap)-1;i<=b/gap+1;i++){const s=i*7.3+o.seed*13.7,c=hash(s),num=c<.3?1:c<.72?2:3,x=i*gap+gap*(.3+hash(s+1)*.4);for(let j=0;j<num;j++)L.push({x:x+(j-(num-1)/2)*52,i,j,num,s:s+j*2.9,w:WHO[(((i*3+j*5+o.seed*4)%WHO.length)+WHO.length)%WHO.length]})}return L.filter(q=>q.x>=a&&q.x<=b)}
/* cam: how far the hall has scrolled. y: where their feet go. see: Bish-up's x on screen. */
function draw(g,cam,W,y,o){
 const t=K.time,sc=o.s||.84,talk=[];
 for(const q of spots(cam-60,cam+W+60,o)){
  if(o.skip&&o.skip(q.x))continue;
  const x=q.x-cam,d=x-o.see,near=Math.abs(d)<270,m=Math.floor(hash(q.s+4)*6),b=Math.sin(t*5.2+q.s);let dir=near||q.num===1?(d>0?-1:1):q.j<q.num/2?1:-1,P={lift:0,arms:[[.12,.3],[-.15,.3]]};
  if(m===0)P={arms:[[2.5+Math.sin(t*9+q.s)*.35,.25],[-.3,1.2]]};              // waves
  else if(m===1)P={arms:[[.5,1.15],[-.2,.35]],hold:clip};                       // clipboard
  else if(m===2)P={arms:[[.55,1.35+Math.sin(t*1.3+q.s)*.1],[-.55,1.5]],hold:cup}; // coffee, hand on hip
  else if(m===3)P={lean:b*.09,tilt:b*.12,arms:[[.9+b*.35,1.1],[-.7+b*.35,-1]],lift:Math.abs(b)*3};// dancing to the band
  else if(m===4)P={lean:-.06,arms:[[.75,1.7],[.55,1.9]]};                      // arms folded, watching
  else P={tilt:.12,arms:[[-.55,1.5],[-.6,1.3]]};
  if(near&&m!==1&&m!==2&&hash(q.s+8)>.45)P={lift:Math.abs(Math.sin(t*8+q.s))*7,arms:[[2.7,.15+Math.sin(t*12)*.2],[-2.7,-.15]],mood:'happy'};
  guy(g,x,y,sc,LOOK[q.w],{mood:near?'happy':'calm',...P},dir);
  if(d>70&&d<430&&q.j===0&&hash(q.s+6)<(o.chat??.42))talk.push([x,HI[Math.floor(hash(q.s+7)*HI.length)]])}
 for(const[x,s]of talk.slice(0,2)){g.font='900 16px Nunito,sans-serif';const w=g.measureText(s).width+20,yy=y-222*sc-14;box(g,x-w/2,yy-14,w,28,13,'#fffdf6','#120a0d',2.500);g.fillStyle='#141414';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,yy+1)}}
return{draw,spots,WHO};
})();
