/* Night Rounds bodies: replaces the shared kit's K.guy with jointed, tapered figures in proper uniforms.
   Feet plant on the floor (use K.pace for the walk phase), arms swing against the legs, everyone breathes and blinks.
   Clothes come from the look: guard (badge), scrubs (cute), gown, coat, or plain. */
(()=>{
const{TAU,OL,clamp,lerp,box,oval,poly,tint,LOOK}=K,head0=K.head;
const dk=(c,a)=>c[0]==='#'&&c.length===7?tint(c,a):c;
/* which way the body being drawn is facing right now: 'front' (down), 'up' (back), 'side' (profile).
   guy() sets it for the duration of one draw and restores it, so portraits/HUD heads stay front. */
let VIEW='front';
/* how much walk phase one pixel of travel is worth, so a planted foot stays put */
K.pace=(L,s=.6)=>Math.PI/(2*32*L.h*s);
/* a tapered limb with one clean outline */
function tube(g,pts,ws,c,o=2.7){for(const[e,col]of[[o,OL],[0,c]]){g.fillStyle=col;for(let i=0;i<pts.length;i++){const[x,y]=pts[i],r=ws[i]/2+e;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();if(i){const[a,b]=pts[i-1],q=ws[i-1]/2+e,d=Math.hypot(x-a,y-b)||1,nx=-(y-b)/d,ny=(x-a)/d;g.beginPath();g.moveTo(a+nx*q,b+ny*q);g.lineTo(x+nx*r,y+ny*r);g.lineTo(x-nx*r,y-ny*r);g.lineTo(a-nx*q,b-ny*q);g.fill()}}}}
function joint(x0,y0,x2,y2,a,b){const dx=x2-x0,dy=y2-y0,d=clamp(Math.hypot(dx,dy),1,a+b-.5),t=Math.atan2(dy,dx),c=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1));return[x0+Math.cos(t-c)*a,y0+Math.sin(t-c)*a]}
/* one step: half the cycle planted and sliding back with the floor, half swinging through */
function step(p,A,H){const t=((p+Math.PI/2)/Math.PI%2+2)%2;if(t<1){const u=t*t*(3-2*t);return[lerp(-A,A,u),-Math.sin(t*Math.PI)*H,lerp(.75,-.32,t)]}return[lerp(A,-A,t-1),0,t<1.15?-.32*(1.15-t)/.15:t>1.75?(t-1.75)*2.4:0]}
function shoe(g,x,y,a,L,k,far,front){g.save();g.translate(x,y-7);g.rotate(front?0:a);
 if(front){const c=L.bare?dk(L.skin,far?-.25:-.05):k==='gown'?(far?'#b8992c':'#e3bf3f'):L.shoe||(k==='scrubs'?'#f6f4ee':k==='guard'?'#15161a':'#5a4433'),f=far?dk(c,-.25):c;box(g,-11,-6,22,13,[4,4,7,7],f,OL,2.4);g.fillStyle=k==='scrubs'?'#b9b4a6':k==='guard'?'#3a3d45':'rgba(0,0,0,.35)';g.fillRect(-11,4,22,2.6);if(!L.bare&&k!=='gown'&&!far&&VIEW!=='up'){g.strokeStyle=k==='scrubs'?'#b9b4a6':'rgba(255,255,255,.28)';g.lineWidth=1.4;g.beginPath();g.moveTo(-5,-2);g.lineTo(5,-2);g.moveTo(-4,1);g.lineTo(4,1);g.stroke()}g.restore();return}
 if(k==='gown'||L.bare){box(g,-9,-5,25,12,[5,8,4,4],L.bare?dk(L.skin,far?-.25:-.05):far?'#b8992c':'#e3bf3f',OL,2.4)}
 else{const c=L.shoe||(k==='scrubs'?'#f6f4ee':k==='guard'?'#15161a':'#5a4433'),f=far?dk(c,-.25):c;box(g,-10,-9,17,13,3,f,OL,2.4);box(g,-11,-4,29,10,[4,9,2,2],f,OL,2.4);g.fillStyle=k==='scrubs'?L.pants||'#888':k==='guard'?'#3a3d45':'#2b1f16';g.fillRect(-10,4,27,2.6);
  if(!far){g.strokeStyle=k==='scrubs'?'#b9b4a6':'rgba(255,255,255,.28)';g.lineWidth=1.4;g.beginPath();g.moveTo(3,-6);g.lineTo(7,-3);g.moveTo(6,-4.5);g.lineTo(10,-2);g.stroke()}}
 g.restore()}
function guy(g,x,y,s,L,P={},dir=1){
 const h=L.h,w=L.w,cr=P.crouch||0,st=P.stride||0,p=P.phase||0,leg=60*h,tor=66*h,mood=P.mood||L.mood||'calm',fem=!!L.lash,k=L.gown?'gown':L.coat?'coat':L.cute?'scrubs':L.badge?'guard':'civ',view=P.face==='up'?'up':P.face==='side'?'side':'front',front=view!=='side',pv=VIEW;VIEW=view;
 const idle=st||P.air||cr>.3?0:Math.sin(K.time*2.1+h*17+w*5),ps=Math.sin(p),pc=Math.cos(p);
 g.save();g.translate(x,y);if(!P.noShadow)oval(g,0,0,(34+st*4)*w*s,8*s,'rgba(0,0,0,.27)');
 g.translate(0,-(P.lift||0));if(P.roll){g.translate(0,-90*h*s);g.rotate(P.roll);g.translate(0,90*h*s)}g.scale(s*dir,s);
 const hipY=-leg*(1-.5*cr)+st*(3-pc*pc*6)-(front?Math.abs(ps)*2.2*st:0),hipX=-14*cr,lean=(P.lean||0)+cr*.95,sway=st*ps*.035;
 const A=32*h,feet=[0,Math.PI].map((o,i)=>{if(P.air)return[i?-20*w:24*w,-(i?6:26),i?.7:-.1];const[a,b,c]=step(p+o,A,15*h+st*3),r=i?-12*w:12*w;if(front)return[r*(1+a/A*.14*st),(a*.34+b*.5)*st,0,a<0?1:0];if(view==='side')return[lerp(i?-4*w:6*w,a,st),b*st,c*st];return[lerp(r,a,st),b*st,c*st]});
 const shirt=L.gown||L.shirt||(k==='guard'?'#21232c':'#4a4f5c'),pants=L.gown?L.skin:L.pants||(k==='guard'?'#14151b':'#3a3f4a'),th=(k==='gown'?12:fem?17:18.5)*Math.sqrt(w)*(w>1?w**.5:1),ank=k==='gown'?8:k==='scrubs'||k==='coat'?th*.72:th*.62;
 const legD=i=>{const[fx,fy,fa,far]=feet[i],hx=hipX+(i?-8:8)*w*(fem?.85:1),ax=fx-1,ay=fy-13;let kx,ky;if(front){kx=(hx+ax)/2+(i?-3:3)*w;ky=(hipY+ay)/2+8}else[kx,ky]=joint(hx,hipY,ax,ay,(leg-12)*lerp(.508,.55,st),(leg-12)*lerp(.508,.55,st));const c=front?(far?dk(pants,-.3):pants):i?dk(pants,-.3):pants;shoe(g,fx+1,fy,fa,L,k,front?far:i,front);tube(g,[[hx,hipY],[kx,ky],[ax,ay]],[th*1.08,th*.86,ank],c);
  if(!i&&k!=='gown'){g.lineCap='round';g.lineWidth=2;g.strokeStyle=k==='guard'?'rgba(255,255,255,.13)':'rgba(0,0,0,.2)';g.beginPath();g.moveTo(hx+2,hipY+8);g.lineTo(kx+2,ky);g.lineTo(ax+1,ay-3);g.stroke();
   if(k==='coat'){box(g,kx-6,ky-5,12,10,2,dk(pants,.18),'rgba(0,0,0,.5)',1.4)}}};
 const auto=view==='side'?[[-.62*ps+.12,.55+.25*Math.max(0,-ps)],[.62*ps+.02,.55+.25*Math.max(0,ps)]]:[[.3*ps+.05,.5+.3*Math.max(0,ps)],[-.3*ps,.5+.3*Math.max(0,-ps)]],arms=P.arms||(st?auto:[[.12+idle*.02,.3],[-.1-idle*.02,.3]]);
 const long=k==='coat'||L.long;
 const arm=i=>{const a=arms[i][0],b=a+arms[i][1],sx=(view==='side'?(i?-4:5):(i?-21:22))*w*(fem?.84:1),sy=-tor+13-idle*.6,u=30*h,f=27*h,ex=sx+Math.sin(a)*u,ey=sy+Math.cos(a)*u,hx=ex+Math.sin(b)*f,hy=ey+Math.cos(b)*f,sh=i?-.25:0,sk=dk(L.skin,sh),aw=(fem?11:13)*w**.8,sc=dk(shirt,i?-.28:.04);
  if(long)tube(g,[[sx,sy],[ex,ey],[lerp(ex,hx,.86),lerp(ey,hy,.86)]],[aw*1.3,aw*1.2,aw*1.05],sc);
  else{tube(g,[[sx,sy],[ex,ey],[hx,hy]],[aw,aw*.95,aw*.72],sk);const q=L.bareArms?0:.7;if(q){const mx=lerp(sx,ex,q),my=lerp(sy,ey,q);tube(g,[[sx,sy],[mx,my]],[aw*1.28,aw*1.36],sc);g.save();g.translate(mx,my);g.rotate(-a);g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=1.6;g.beginPath();g.moveTo(-aw*.62,-1);g.lineTo(aw*.62,-1);g.stroke();if(!i&&k==='guard'){g.translate(1,-13*h);g.beginPath();g.moveTo(-5.5,-6);g.lineTo(5.5,-6);g.lineTo(5,2);g.quadraticCurveTo(3,6,0,8);g.quadraticCurveTo(-3,6,-5,2);g.closePath();g.fillStyle='#d9a531';g.fill();g.strokeStyle='#120a0d';g.lineWidth=1.3;g.stroke();g.fillStyle='#24469b';g.fillRect(-3,-4,6,5)}g.restore()}}
  if(!i&&P.hold)P.hold(g,hx,hy,b);const hc=L.glove||sk;oval(g,hx,hy,7.6*w**.7,8*w**.7,hc,OL,2.4);g.save();g.translate(hx,hy);g.rotate(-b);oval(g,5*w**.7,-1,3,5,hc,OL,1.7,-.3);g.restore();
  if(!i&&(k==='scrubs'||L.watch)){g.save();g.translate(lerp(ex,hx,.74),lerp(ey,hy,.74));g.rotate(-b);box(g,-aw*.45,-2.500,aw*.9,5,2,'#f3f1e8',OL,1.4);g.restore()}};
 const T=f=>{g.save();g.translate(hipX,hipY);g.rotate(lean+sway);f();g.restore()};
 const word=(t,x,y,f)=>{g.save();g.translate(x,y);if(dir<0)g.scale(-1,1);g.font=f;g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,0);g.restore()};
 T(()=>arm(1));if(front){const bk=feet[0][3]?0:1;legD(bk);legD(1-bk)}else{legD(1);legD(0)}
 T(()=>{const sw=(fem?25:29)*w,ww=(fem?17.5:23.5)*w,hw=(fem?22.5:23)*w,by=(L.belly||0)*13*w,B=idle*.7,ty=-tor-idle*.6,bot=k==='gown'?32:k==='coat'?26:8;
  const path=()=>{g.beginPath();g.moveTo(-sw,ty+14);g.quadraticCurveTo(-sw,ty+2,-sw+12*w,ty);g.lineTo(-7*w,ty-6);g.lineTo(11*w,ty-6);g.lineTo(sw-11*w,ty);g.quadraticCurveTo(sw,ty+2,sw,ty+14);g.bezierCurveTo(sw+by*.6+B,-tor*.62,ww+by*1.25+B,-tor*.42,ww+by,-tor*.2);g.quadraticCurveTo(hw+by*.7,-2,hw+by*.5+(bot>8?9:0),bot);g.quadraticCurveTo(0,bot+6,-hw-by*.25-(bot>8?7:0),bot);g.quadraticCurveTo(-hw-by*.2,-4,-ww-by*.15,-tor*.22);g.bezierCurveTo(-ww-by*.2,-tor*.45,-sw-B*.5,-tor*.6,-sw,ty+14);g.closePath()};
  if(view==='side'){g.save();g.scale(.68,1)}path();g.fillStyle=shirt;g.fill();g.save();g.clip();
  g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(-sw-4*w,-tor*.4,20*w,tor*.8,0,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.07)';g.beginPath();g.ellipse(6*w+by*.4,-tor*.62,16*w,tor*.3,0,0,TAU);g.fill();
  if(k==='gown'){for(let r=0;r<6;r++)for(let c=0;c<6;c++)oval(g,-38*w+c*15*w+(r%2)*7,ty+13+r*16,2.3,2.3,'#5f9db3');g.strokeStyle='#5f9db3';g.lineWidth=3;g.beginPath();g.moveTo(-7*w,ty-6);g.quadraticCurveTo(2*w,ty+7,11*w,ty-6);g.stroke()}
  if(k==='scrubs'&&view==='up'){g.fillStyle='rgba(0,0,0,.16)';g.fillRect(-2*w,ty-4,4,tor*.8)}
  else if(k==='scrubs'){poly(g,[[-8*w,ty-8],[12*w,ty-8],[3*w,ty+17]],L.skin);g.strokeStyle=dk(shirt,-.3);g.lineWidth=4;g.beginPath();g.moveTo(-8*w,ty-7);g.lineTo(3*w,ty+17);g.lineTo(12*w,ty-7);g.stroke();
   box(g,-19*w,-tor*.56,15*w,14,2,dk(shirt,-.12),dk(shirt,-.35),1.6);g.fillStyle='#fffdf2';g.fillRect(-15*w,-tor*.56-5,2.4,8);g.fillStyle='#e0483c';g.fillRect(-10.500*w,-tor*.56-4,2.4,7);
   for(const o of[-1,1])box(g,o<0?-20*w:3*w,-13,15*w,15,3,dk(shirt,-.1),dk(shirt,-.3),1.5);g.fillStyle=dk(shirt,-.28);g.fillRect(-60,4,120,2)}
  if(k==='guard'&&view==='up'){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(-1,ty,2,tor)}
  else if(k==='guard'){g.fillStyle=L.zip?'#c9d3d6':dk(shirt,-.4);g.fillRect(1.500*w,ty,L.zip?2.200:3,tor);if(!L.zip)g.fillStyle='#aab0ba';for(let i=0;i<4;i++)oval(g,3*w,ty+15+i*13*h,1.4,1.4,'#8d939e')}
  if(L.vest){const l=-sw+3*w,r=sw-2*w+by*.6,t=-tor*.86;g.fillStyle='#14161b';g.fillRect(l+4*w,ty-4,10*w,16);g.fillRect(10*w,ty-4,10*w,16);g.beginPath();g.roundRect(l,t,r-l,tor*.86-2,[9,9,6,6]);g.fillStyle='#22262e';g.fill();g.strokeStyle='#0c0d10';g.lineWidth=2;g.stroke();
   if(view==='up'){g.fillStyle='#f7f5ee';word('SECURITY',-8*w,-tor*.52,`900 ${8*w}px Nunito,sans-serif`)}
   else{box(g,l+4*w,-tor*.6,r-l-9*w,tor*.21,3,'#0d0e11','#3b414c',1.5);if(view==='front'){g.fillStyle='#f7f5ee';word('SECURITY',-5*w,-tor*.49,`900 ${8.6*w}px Nunito,sans-serif`)}}
   g.strokeStyle='#39404b';g.lineWidth=2;for(const yy of[.33,.27]){g.beginPath();g.moveTo(l+2,-tor*yy);g.lineTo(r-2,-tor*yy);g.stroke()}if(view!=='up')for(let i=0;i<3;i++){const px=l+(4+i*14.5)*w;box(g,px,-tor*.25,12*w,13*h,2.500,'#2d323c','#0c0d10',1.6);g.fillStyle='#434a57';g.fillRect(px,-tor*.25+3,12*w,2)}}
  if(k==='coat'&&view!=='up'){const inn=L.inner||'#8f8a7c';g.fillStyle=inn;g.beginPath();g.moveTo(-5*w,ty-8);g.lineTo(13*w,ty-8);g.lineTo(14*w+by*.5,40);g.lineTo(0,40);g.closePath();g.fill();g.strokeStyle=dk(shirt,-.4);g.lineWidth=3.5;g.stroke();g.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<4;i++)g.fillRect(-4*w,ty+16+i*15,20*w,3);box(g,-20*w,-tor*.35,13*w,14,2,dk(shirt,.2),'rgba(0,0,0,.45)',1.5);g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=1.4;for(let i=0;i<3;i++){g.beginPath();g.moveTo((-18+i*4)*w,-tor*.35-3);g.lineTo((-18+i*4)*w,-tor*.35+3);g.stroke()}}
  if(k==='civ'&&!L.bareArms){g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=2.500;g.beginPath();g.moveTo(-8*w,ty-6);g.quadraticCurveTo(3*w,ty+9,12*w,ty-6);g.stroke()}
  if(L.bareArms&&k==='civ'){g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=2;for(let i=0;i<3;i++){g.beginPath();g.moveTo(-15*w,-tor*.5+i*8);g.quadraticCurveTo(-6*w,-tor*.46+i*8,-1*w,-tor*.53+i*8);g.stroke()}}
  if(k==='guard'||k==='civ'){g.fillStyle=k==='guard'?'#0c0d10':dk(pants,-.35);g.fillRect(-70*w,-1,140*w,10)}g.restore();path();g.strokeStyle=OL;g.lineWidth=2.8;g.stroke();
  if(k==='guard'){box(g,0,-2,10*w,11,2,'#d9a531',OL,1.6);box(g,-hw+1,-4,9*w,16,2.500,'#1a1c22',OL,1.8);box(g,-hw+12*w,-2,8*w,12,2,'#24272f',OL,1.6);const sw2=Math.sin(K.time*3)*.05+ps*st*.35;g.save();g.translate(14*w,8);g.rotate(sw2);g.strokeStyle='#c9d3d6';g.lineWidth=1.8;g.beginPath();g.arc(0,4,4,0,TAU);g.stroke();g.beginPath();g.moveTo(-1,8);g.lineTo(-3,15);g.moveTo(1,8);g.lineTo(2,16);g.stroke();g.restore();
   if(view!=='up'){poly(g,[[-9*w,ty-8],[2*w,ty-3],[-6*w,ty+7]],dk(shirt,.13),OL,1.8);poly(g,[[13*w,ty-8],[3*w,ty-3],[10*w,ty+7]],dk(shirt,.13),OL,1.8)}
   if(view!=='up'){const bx=L.vest?-14*w:-3*w,byy=L.vest?-tor*.73:-tor*.69;g.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-1.57,r=(i%2?4.4:9)*(L.vest?.86:1);g.lineTo(bx+Math.cos(a)*r,byy+Math.sin(a)*r)}g.closePath();g.fillStyle='#f2c230';g.fill();g.strokeStyle='#5e430b';g.lineWidth=1.6;g.stroke();oval(g,bx,byy,2.4,2.4,'#fff2b8');
   if(!L.vest){box(g,-20*w,-tor*.56,14*w,5,1,'#d9dde2','#120a0d',1.2);g.fillStyle='#444';g.fillRect(-18*w,-tor*.56+2,10*w,1.2)}
   const rx=L.vest?6*w:-19*w,ry=L.vest?-tor*.8:-tor*.86;g.strokeStyle='#0c0d10';g.lineWidth=2.2;g.beginPath();g.moveTo(rx+2,ry+8);g.bezierCurveTo(rx-7,ry+22,rx+7,ry+34,-hw+5,0);g.globalAlpha=L.vest?0:.8;g.stroke();g.globalAlpha=1;box(g,rx-3.500,ry-5,9,13,2.500,'#17191e','#4a505c',1.5);g.fillStyle='#e0483c';g.fillRect(rx-1,ry-2.500,3,2.500)}}
  if(k==='scrubs'&&view!=='up'){if(L.ncap){g.lineCap='round';for(const[c,l]of[[OL,5],['#33383f',2.8]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(-10*w,ty-2);g.quadraticCurveTo(-13*w,ty+20,-4*w,ty+24);g.moveTo(14*w,ty-2);g.quadraticCurveTo(13*w,ty+16,9*w,ty+20);g.stroke()}oval(g,-3*w,ty+27,4.500,4.500,'#c9d3d6',OL,1.8)}
   g.strokeStyle='#f3f1e8';g.lineWidth=1.6;g.beginPath();g.moveTo(10*w,-tor*.5);g.lineTo(10*w,-tor*.4);g.stroke();box(g,5.500*w,-tor*.42,11*w,15,2,'#fffdf2',OL,1.6);oval(g,11*w,-tor*.42+5,2.600,2.900,L.skin);g.fillStyle='#4f8fd0';g.fillRect(7.500*w,-tor*.42+10,7*w,2);
   g.strokeStyle='#fffdf2';g.lineWidth=2;g.beginPath();g.moveTo(-1*w,5);g.quadraticCurveTo(-4*w,14,-3*w,17);g.moveTo(1*w,5);g.quadraticCurveTo(4*w,12,4*w,18);g.stroke()}
  if(L.chain&&view!=='up'){g.strokeStyle=OL;g.lineWidth=6;g.beginPath();g.arc(2,ty+3,17,.3,2.84);g.stroke();g.strokeStyle='#f2b632';g.lineWidth=3.500;g.stroke()}
  if(L.num&&view==='front'){g.fillStyle='#e9dfc8';word(L.num,-3*w,-tor*.5,'30px "Archivo Black",Impact,sans-serif')}
  if(view==='side')g.restore();
  const nw=(fem?9.500:13)*Math.min(w,1.3);tube(g,[[1,ty+1],[3,ty-12]],[nw*1.15,nw],dk(L.skin,-.18),2.2);
  g.save();g.translate(view==='side'?7:4,ty-21+pc*pc*st*1.2);g.rotate(-(lean+sway)*.85+(P.tilt||0)+ps*st*.025);K.head(g,L,mood);g.restore()});
 T(()=>arm(0));g.restore();VIEW=pv}
/* the back of the head: hair from behind, ears on both sides, never a face */
function headBack(g,L){
 const sk=L.skin,hc=L.hc,H=L.hair,B=L.beard,cap=(dy=0,ry=17)=>oval(g,0,-4+dy,21.5,ry,hc);
 oval(g,0,0,21,23,sk,OL,3);
 oval(g,-20,2,5,6.5,tint(sk,-.15),OL,2.5);oval(g,20,2,5,6.5,tint(sk,-.15),OL,2.5);
 if(H==='bald')oval(g,5,-14,6,3.5,'rgba(255,255,255,.4)');
 else if(H==='balding'){cap(2,15);oval(g,0,-13.5,11,7.5,sk);oval(g,-18,5,4.5,6,hc);oval(g,18,5,4.5,6,hc)}
 else if(H==='cap'){const c=L.capc||'#1a1a1d';g.beginPath();g.moveTo(-22,-4);g.quadraticCurveTo(-22,-29,0,-29);g.quadraticCurveTo(22,-29,22,-4);g.lineTo(12,-1);g.lineTo(-12,-1);g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=OL;g.lineWidth=2.8;g.stroke();box(g,-11,-1,22,6,2,tint(c,-.25),OL,2);oval(g,0,-28,3.5,3.5,tint(c,.25))}
 else if(H==='afro'){for(let i=0;i<12;i++)oval(g,Math.cos(i/12*TAU)*24,-8+Math.sin(i/12*TAU)*21,13,13,hc,OL,2);oval(g,0,-8,28,26,hc);box(g,15,-52,5,24,1,'#f2b632',OL,1.5);box(g,10,-57,15,8,2,'#f2b632',OL,1.5)}
 else if(H==='afro2'){for(let i=0;i<11;i++)oval(g,Math.cos(i/11*TAU)*22,-6+Math.sin(i/11*TAU)*20,11.5,11.5,hc);oval(g,0,-6,26,24,hc)}
 else if(H==='cornrows'){oval(g,0,-4,21.5,17.5,hc);g.save();g.beginPath();g.ellipse(0,-4,21.5,17.5,0,0,TAU);g.clip();g.lineCap='butt';const row=(x0,x1)=>{g.beginPath();g.moveTo(x0,-21);g.quadraticCurveTo(x0*.8,-4,x1,13);g.stroke()};g.strokeStyle=tint(hc,.14);g.lineWidth=2.8;g.setLineDash([1.5,1.7]);for(const x of[-13,-6.5,0,6.5,13])row(x,x*.9);g.setLineDash([]);g.strokeStyle=tint(sk,.28);g.lineWidth=1.4;for(const x of[-9.75,-3.25,3.25,9.75])row(x,x*.9);g.restore();g.beginPath();g.ellipse(0,-4,21.5,17.5,0,0,TAU);g.strokeStyle=OL;g.lineWidth=2;g.stroke()}
 else if(H==='bun'){cap(0,16);oval(g,0,-25,10.5,9.5,hc,OL,2.5)}
 else if(H==='pony'){cap(0,15);tube(g,[[0,-14],[1,2],[2,24]],[11,12,5.5],hc);if(L.bow)oval(g,0,-15,5.5,6.5,L.bow,OL,2)}
 else if(H==='braids'){cap(0,15);[-13,-4.5,4.5,13].forEach((x,i)=>tube(g,[[x,-6],[x+(x<0?-2:2),10],[x+(x<0?-3:3),25]],[5,4.6,3.6],i%2?tint(hc,.12):hc))}
 else if(H==='bob'){oval(g,0,1,22,22.5,hc);oval(g,0,19.5,8,5,sk)}
 else if(H==='puffs'){cap(-1,15);oval(g,-16,-23,12.5,12,hc,OL,2.5);oval(g,14,-25,11.5,11,hc,OL,2.5)}
 else if(H==='pomp'){oval(g,0,-7,20.5,16,hc);oval(g,0,-19,13,7.5,hc)}
 else if(H==='curtain'){cap(0,16.5);g.strokeStyle=tint(hc,.35);g.lineWidth=2;g.beginPath();g.moveTo(0,-21);g.lineTo(0,-8);g.stroke()}
 else if(H==='edgar'){cap(1,15.5);g.fillStyle=hc;g.fillRect(-20,-1,40,5)}
 else if(H==='curly'){cap(-1,16);for(let i=0;i<9;i++){const a=Math.PI*(1.02+i*.115);oval(g,Math.cos(a)*19,-5+Math.sin(a)*19,6.8,6.8,i%2?tint(hc,.1):hc,OL,1.5)}}
 else if(H==='mess'){cap(0,15);for(let i=0;i<9;i++)oval(g,-19+i*4.8,-19-((i*7)%4)*2,6.8,7.6,hc)}
 else if(H==='mullet'){oval(g,0,-8,20,14.5,hc);g.beginPath();g.moveTo(-15,-4);g.lineTo(14,-4);g.lineTo(11,24);g.quadraticCurveTo(0,28,-12,24);g.closePath();g.fillStyle=hc;g.fill();g.strokeStyle=OL;g.lineWidth=2.2;g.stroke()}
 else cap();
 if(L.pony2)tube(g,[[-6,-14],[-16,0],[-17,22]],[10,11,5],hc);
 if(L.ncap)box(g,-12,-33,24,12,3,'#fff',OL,2.5);
 if(L.beanie){g.beginPath();g.moveTo(-23,-7);g.bezierCurveTo(-25,-34,-8,-37,2,-36);g.bezierCurveTo(18,-35,24,-24,22,-9);g.closePath();g.fillStyle=L.beanie;g.fill();g.strokeStyle=OL;g.lineWidth=2.7;g.stroke();box(g,-25,-15,49,10,4,dk(L.beanie,-.2),OL,2.4);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1.5;for(let i=0;i<7;i++){g.beginPath();g.moveTo(-20+i*6.5,-14);g.lineTo(-20+i*6.5,-6);g.stroke()}if(L.pom)oval(g,0,-38,7,7,L.pom,OL,2.2)}
 if(L.foil)poly(g,[[-25,-8],[-19,-24],[-10,-29],[-3,-49],[6,-31],[17,-27],[25,-9],[12,-12],[0,-9],[-12,-13]],'#cfd8dd',OL,2.7);
 if(L.crown)poly(g,[[-23,-12],[-27,-38],[-13,-25],[-1,-43],[10,-25],[25,-38],[22,-12]],'#c9a24a',OL,2.8);
 if(B==='square'||B==='big'||B==='gray'){const c=B==='gray'?'#7d6c5c':hc;oval(g,-18.5,10,4,8,c);oval(g,18.5,10,4,8,c)}
}
/* the head in profile, facing +x (guy's dir flip aims it left): nose, one eye, hair mass on the back */
function headSide(g,L,mood='calm'){
 const sk=L.skin,hc=L.hc,H=L.hair,B=L.beard;
 g.beginPath();g.moveTo(-15,-13);g.quadraticCurveTo(-19,-2,-15,8);g.quadraticCurveTo(-12,17,-3,19);g.quadraticCurveTo(5,20,9,16);g.quadraticCurveTo(12,13,11,10);g.quadraticCurveTo(14,8,12,5);g.lineTo(16.5,.5);g.quadraticCurveTo(11,-1.5,11.5,-6);g.quadraticCurveTo(13,-13,7,-17.5);g.quadraticCurveTo(-4,-22,-15,-13);g.closePath();g.fillStyle=sk;g.fill();g.strokeStyle=OL;g.lineWidth=3;g.stroke();
 oval(g,-6.5,3,3.8,5,tint(sk,-.15),OL,2);
 const capS=()=>{g.beginPath();g.moveTo(11.5,-9);g.quadraticCurveTo(9,-19,-2,-20.5);g.quadraticCurveTo(-14,-20,-15.5,-6);g.quadraticCurveTo(-16,1,-13,3);g.quadraticCurveTo(-11,-8,-4,-11);g.quadraticCurveTo(3,-13.5,11.5,-9);g.closePath();g.fillStyle=hc;g.fill();g.strokeStyle=OL;g.lineWidth=2.2;g.stroke()};
 if(H==='bald')oval(g,-2,-13,5,2.6,'rgba(255,255,255,.35)');
 else if(H==='balding'){g.beginPath();g.moveTo(-15,-2);g.quadraticCurveTo(-16,-14,-7,-18);g.quadraticCurveTo(-13,-8,-11,4);g.quadraticCurveTo(-8,8,-6,3);g.quadraticCurveTo(-9,-4,-15,-2);g.closePath();g.fillStyle=hc;g.fill();oval(g,-13,8,4.5,6,hc)}
 else if(H==='afro'||H==='afro2'){capS();const n=H==='afro'?8:7;for(let i=0;i<n;i++){const a=Math.PI*(1.05+i*.115);oval(g,-2+Math.cos(a)*17,-6+Math.sin(a)*15,10.5,10.5,hc,OL,1.6)}}
 else if(H==='cornrows'){capS();g.lineCap='butt';g.strokeStyle=tint(hc,.15);g.lineWidth=2.6;g.setLineDash([1.5,1.7]);for(const[y0,y1,y2]of[[-8,-15,-3],[-11.5,-18,-6],[-14.5,-20.5,-9.5]]){g.beginPath();g.moveTo(10.5,y0);g.quadraticCurveTo(0,y1,-12.5,y2);g.stroke()}g.setLineDash([]);g.strokeStyle=tint(sk,.28);g.lineWidth=1.4;for(const[y0,y1,y2]of[[-9.5,-16.5,-4.5],[-13,-19.5,-8]]){g.beginPath();g.moveTo(10,y0);g.quadraticCurveTo(0,y1,-12.5,y2);g.stroke()}}
 else if(H==='cap'){const c=L.capc||'#1a1a1d';g.beginPath();g.moveTo(-16,-5);g.quadraticCurveTo(-16,-24,0,-25);g.quadraticCurveTo(13,-25,14,-9);g.lineTo(4,-6);g.quadraticCurveTo(-8,-9,-16,-5);g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=OL;g.lineWidth=2.6;g.stroke();box(g,5,-11,21,5.5,2.5,tint(c,-.2),OL,2.2)}
 else if(H==='bun'){capS();oval(g,-13,-15,9.5,9,hc,OL,2.4)}
 else if(H==='pony'){capS();tube(g,[[-12,-6],[-16,6],[-16,22]],[9.5,10.5,5],hc);if(L.bow)oval(g,-12,-7,5,5.8,L.bow,OL,2)}
 else if(H==='braids'){capS();tube(g,[[-11,-4],[-14,10],[-13,24]],[4.8,4.4,3.4],hc);tube(g,[[-5,-6],[-7,9],[-6,23]],[4.8,4.4,3.4],tint(hc,.12))}
 else if(H==='bob'){g.beginPath();g.moveTo(11,-9);g.quadraticCurveTo(8,-20,-3,-20.5);g.quadraticCurveTo(-16,-19,-15.5,-4);g.lineTo(-13.5,12);g.quadraticCurveTo(-4,15.5,5,12.5);g.quadraticCurveTo(1,4,5,-2);g.quadraticCurveTo(9,-5,11,-9);g.closePath();g.fillStyle=hc;g.fill();g.strokeStyle=OL;g.lineWidth=2.2;g.stroke()}
 else if(H==='puffs'){oval(g,1,-21,9.5,9,hc,OL,2.2);capS();oval(g,-10,-19,11,10.5,hc,OL,2.4)}
 else if(H==='pomp'){g.beginPath();g.moveTo(12,-6);g.quadraticCurveTo(14,-16,8,-21);g.quadraticCurveTo(2,-27,-6,-22);g.quadraticCurveTo(-15,-19,-14.5,-6);g.quadraticCurveTo(-14,0,-10,1);g.quadraticCurveTo(-6,-10,2,-12);g.quadraticCurveTo(9,-12,12,-6);g.closePath();g.fillStyle=hc;g.fill();g.strokeStyle=OL;g.lineWidth=2.4;g.stroke();g.strokeStyle=tint(hc,.35);g.lineWidth=1.8;g.beginPath();g.moveTo(-4,-19);g.quadraticCurveTo(4,-21,10,-14);g.stroke()}
 else if(H==='curtain'){capS();g.beginPath();g.moveTo(11,-10);g.quadraticCurveTo(14,-4,12.5,3);g.quadraticCurveTo(9,-2,8,-6);g.quadraticCurveTo(8,-10,11,-10);g.closePath();g.fillStyle=hc;g.fill()}
 else if(H==='edgar'){capS();box(g,1,-16.5,12.5,6.5,[3,3,1,1],hc,OL,2)}
 else if(H==='curly'){capS();for(let i=0;i<6;i++){const a=Math.PI*(1.05+i*.16);oval(g,Math.cos(a)*15,-4+Math.sin(a)*14,6.4,6.4,i%2?tint(hc,.1):hc,OL,1.4)}}
 else if(H==='mess'){capS();for(let i=0;i<6;i++)oval(g,-13+i*4.6,-18-((i*7)%3)*2.4,6.4,7.2,hc)}
 else if(H==='mullet'){g.beginPath();g.moveTo(11,-9);g.quadraticCurveTo(8,-19,-2,-20);g.quadraticCurveTo(-13,-19,-14,-8);g.lineTo(-12,20);g.quadraticCurveTo(-6,23,-3,19);g.quadraticCurveTo(-6,4,-7,-4);g.quadraticCurveTo(2,-12,11,-9);g.closePath();g.fillStyle=hc;g.fill();g.strokeStyle=OL;g.lineWidth=2.2;g.stroke()}
 else capS();
 if(L.mask){box(g,3,-7,13.5,11,3.5,L.mask,OL,2);g.strokeStyle=OL;g.lineWidth=1.6;g.beginPath();g.moveTo(4,-4);g.lineTo(-3,-2);g.stroke()}
 if(mood==='ouch'){g.strokeStyle='#fff';g.lineWidth=2.6;g.beginPath();g.moveTo(3,-7);g.lineTo(9,-1);g.moveTo(9,-7);g.lineTo(3,-1);g.stroke()}
 else if(L.cute){oval(g,6,-2.5,4.6,5.6,'#fff',OL,1.5);oval(g,7,-2,2.8,3.8,'#2a150d');oval(g,7.8,-3.6,1.2,1.4,'#fff');oval(g,10.5,6,3.4,2.2,'rgba(240,90,110,.45)')}
 else{oval(g,6,-3,4,3.2,'#fff',OL,1.3);oval(g,7.2,-2.8,2,2.4,'#140d0a')}
 g.strokeStyle=H==='bald'?tint(sk,-.4):'#120c0a';g.lineWidth=2.8;g.beginPath();if(mood==='grit'||mood==='yell'){g.moveTo(1,-9.5);g.lineTo(10,-8)}else{g.moveTo(1,-9);g.lineTo(10,-9.5)}g.stroke();
 if(L.lash){g.lineWidth=1.6;g.beginPath();g.moveTo(9,-5.5);g.lineTo(12,-8);g.stroke()}
 if(mood==='yell')oval(g,10.5,10,3.6,4.2,'#3a0f0c',OL,1.8);
 else if(mood==='happy'){g.strokeStyle=OL;g.lineWidth=2.2;g.beginPath();g.moveTo(6,9);g.quadraticCurveTo(10,13,13,9.5);g.stroke()}
 else if(mood!=='ouch'){g.strokeStyle='#2a120c';g.lineWidth=2.4;g.beginPath();g.moveTo(6,10.5);g.quadraticCurveTo(9.5,12.5,12.5,10);g.stroke()}
 if(B==='square'||B==='big'||B==='gray'){const c=B==='gray'?'#7d6c5c':hc;g.beginPath();g.moveTo(-6,8);g.quadraticCurveTo(2,15,8,13);g.quadraticCurveTo(12,11,11.5,6);g.quadraticCurveTo(6,10,-1,10);g.quadraticCurveTo(-6,10,-6,8);g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=OL;g.lineWidth=2;g.stroke()}
 if(B==='stache'){g.save();g.translate(9.5,5.5);g.rotate(.25);box(g,-5,-2.5,11,5,2.5,hc);g.restore()}
 if(L.shades){box(g,-1,-8.5,17,9.5,3.5,'#0a0a0c',OL,2);g.strokeStyle='#0a0a0c';g.lineWidth=2.4;g.beginPath();g.moveTo(0,-5);g.lineTo(-5,-4);g.stroke();g.strokeStyle='#cfe3ff';g.lineWidth=1.4;g.beginPath();g.moveTo(3,-5.5);g.lineTo(9,-5.5);g.stroke()}
 if(L.specs){g.strokeStyle='#0d0d0d';g.lineWidth=2.2;g.strokeRect(1,-8,10.5,9.5);g.beginPath();g.moveTo(1,-4);g.lineTo(-4,-3.4);g.stroke();g.fillStyle='#c0262b';g.fillRect(-8,-6,3.6,2.8)}
 if(L.ncap){box(g,-7,-31,21,11,3,'#fff',OL,2.4);g.fillStyle='#e0483c';g.fillRect(9,-29,3,8)}
 if(L.beanie){g.beginPath();g.moveTo(-16,-6);g.bezierCurveTo(-18,-26,-6,-29,3,-28);g.bezierCurveTo(13,-27,15,-18,13,-7);g.closePath();g.fillStyle=L.beanie;g.fill();g.strokeStyle=OL;g.lineWidth=2.5;g.stroke();box(g,-18,-13,34,9,3.5,dk(L.beanie,-.2),OL,2.2);if(L.pom)oval(g,-2,-29,6.4,6.4,L.pom,OL,2)}
 if(L.foil)poly(g,[[-17,-6],[-13,-19],[-6,-23],[-2,-36],[3,-21],[11,-17],[13,-6],[3,-9],[-7,-8],[-13,-10]],'#cfd8dd',OL,2.5);
 if(L.crown)poly(g,[[-13,-11],[-15,-30],[-6,-18],[0,-31],[6,-18],[13,-27],[11,-10]],'#c9a24a',OL,2.6);
 if(L.pony2)tube(g,[[-11,-4],[-15,8],[-14,20]],[9,10,4.5],hc);
}
/* everything the shared head can't draw: blinking, hats, tired eyes */
function head(g,L,mood='calm'){
 if(VIEW==='up')return headBack(g,L);
 if(VIEW==='side')return headSide(g,L,mood);
 if(L.pony2){tube(g,[[-14,-16],[-31,-8],[-34,18]],[12,13,6],L.hc)}
 head0(g,L,mood);const cu=L.cute,ex=cu?[-2,12]:[-1,13],ey=cu?-2:-3,sk=L.skin;
 if(L.stub){g.fillStyle='rgba(40,28,20,.34)';g.beginPath();g.moveTo(-17,4);g.quadraticCurveTo(-13,20,3,22);g.quadraticCurveTo(17,21,19,5);g.quadraticCurveTo(8,9,-17,4);g.fill();g.strokeStyle='#3a1a12';g.lineWidth=2.4;g.beginPath();g.moveTo(1,13);g.quadraticCurveTo(7,mood==='happy'?18:14,14,11);g.stroke()}
 if(L.wired&&mood!=='ouch')for(const x of ex){oval(g,x,ey,7,7.500,'#fff',OL,1.8);g.strokeStyle='#e58a80';g.lineWidth=1;g.beginPath();g.moveTo(x-6,ey+1);g.lineTo(x-3,ey);g.moveTo(x+6,ey-2);g.lineTo(x+3.500,ey-1);g.stroke();oval(g,x+1+Math.sin(K.time*19+x)*1.2,ey+Math.cos(K.time*13)*.8,1.700,1.700,'#111')}
 if(L.sleepy&&mood!=='ouch')for(const x of ex){oval(g,x,ey+1,5.500,5,'#fbe6e2',OL,1.5);oval(g,x+1,ey+3,2.300,2.200,'#111');g.fillStyle=dk(sk,-.12);g.beginPath();g.ellipse(x,ey+1,5.500,5,0,Math.PI,TAU);g.fill();g.strokeStyle=OL;g.lineWidth=2;g.beginPath();g.moveTo(x-6,ey+1);g.lineTo(x+6,ey+1);g.stroke()}
 const sd=(L.h*977+L.w*331)%4;if(!L.wired&&!L.sleepy&&!L.shades&&!L.mask&&mood!=='ouch'&&mood!=='yell'&&(K.time+sd)%3.900<.12)for(const x of ex){oval(g,x,ey,cu?6.200:5.400,cu?7.200:5.400,dk(sk,-.06));g.strokeStyle=OL;g.lineWidth=2.200;g.beginPath();g.arc(x,ey-1,4.800,.35,2.800);g.stroke()}
 if(L.beanie){g.beginPath();g.moveTo(-23,-7);g.bezierCurveTo(-25,-34,-8,-37,2,-36);g.bezierCurveTo(18,-35,24,-24,22,-9);g.closePath();g.fillStyle=L.beanie;g.fill();g.strokeStyle=OL;g.lineWidth=2.700;g.stroke();box(g,-25,-15,49,10,4,dk(L.beanie,-.2),OL,2.400);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1.500;for(let i=0;i<7;i++){g.beginPath();g.moveTo(-20+i*6.500,-14);g.lineTo(-20+i*6.500,-6);g.stroke()}if(L.pom)oval(g,0,-38,7,7,L.pom,OL,2.200)}
 if(L.foil){poly(g,[[-25,-8],[-19,-24],[-10,-29],[-3,-49],[6,-31],[17,-27],[25,-9],[12,-12],[0,-9],[-12,-13]],'#cfd8dd',OL,2.700);g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(-14,-20);g.lineTo(-3,-41);g.moveTo(4,-26);g.lineTo(16,-20);g.stroke();g.strokeStyle='#7d8c94';g.beginPath();g.moveTo(-8,-14);g.lineTo(-1,-30);g.lineTo(7,-15);g.stroke()}
 if(L.crown){poly(g,[[-23,-12],[-27,-38],[-13,-25],[-1,-43],[10,-25],[25,-38],[22,-12]],'#c9a24a',OL,2.800);for(const[x,c]of[[-14,'#e0483c'],[0,'#8fe3ff'],[14,'#7cc96b']])oval(g,x,-18,3.500,3.500,c,OL,1.500)}
}
LOOK.angeles.zip=LOOK.angeles.long=1;LOOK.skeeter.bareArms=1;
K.guy=guy;K.head=head;K.tube=tube;
})();
