/* Code Midnight: everything you see. Raw WebGL2.
   World units: x across (0 in the middle), y up from the river's waterline, z toward you. Every firework is a formula of its age, so the
   phone never has to move particles around: it only asks "where is each spark now, and where was it a moment ago?" */
const {sin,cos,abs,min,max,PI,hypot,floor,ceil,sqrt,random,exp,pow,sign,round,atan2}=Math,TAU2=PI*2;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);},pick=a=>a[random()*a.length|0],CX=0;
const hex=(h,k=1)=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255].map(v=>pow(v/255,2.2)*k);};
const COL=[['#ff2a4d','#ffd0a0'],['#22b8ff','#e0f6ff'],['#ffb31a','#fff3c4'],['#3dff7a','#f0ffd0'],['#c04dff','#ffc0f4']].map(c=>c.map(h=>hex(h)));
const GOLD=hex('#ffb040'),WHITE=[1,.96,.9];
class Sky{
 constructor(cv){this.cv=cv;const g=this.g=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!g)throw Error('no webgl2');
  this.hf=g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float');g.getExtension('OES_texture_float_linear');
  this.q=1;this.bursts=[];this.smoke=[];this.sway=0;this.t=0;this.pow=1;this.mood=[.10,.07,.22];this.moodT=[.10,.07,.22];this.moon=0;this.flashA=0;this.flashC=[1,1,1];this.shake=0;this.beat=0;this.shapes={};this.orbs=[];this.links=[];this.spr=[];
  const H='#version 300 es\nprecision highp float;precision highp int;\n',V=H+'out vec2 v;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;v=p;gl_Position=vec4(p*2.-1.,0.,1.);}';
  const P=(vs,fs)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o)+s.split('\n').map((l,i)=>i+1+' '+l).slice(0,70).join('\n'));g.attachShader(p,o);}['aD','aR','aC'].forEach((n,i)=>g.bindAttribLocation(p,i,n));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));const u={};for(let i=0;i<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i++){const n=g.getActiveUniform(p,i).name.replace('[0]','');u[n]=g.getUniformLocation(p,n);}return{p,u};};
  const NO='float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s;}\n';
  const PROJ='uniform vec4 cam;uniform float sway;vec4 proj(vec3 p){p.x+=p.z*sway;float k=16./(16.-p.z);return vec4(p.x*k/(cam.x*.5),p.y*k/(cam.y*.5)-1.+2.*cam.z,0.,1.);}\n';
  const LI='uniform vec3 lp[6];uniform vec3 lc[6];';
  // air: sky colour, haze, and smoke lit from inside by the bursts. Drawn small.
  this.pAir=P(V,H+NO+LI+`in vec2 v;out vec4 o;uniform vec4 cam;uniform float t;uniform vec3 mood;uniform vec4 sk[12];uniform float pw;
void main(){vec2 w=vec2((v.x-.5)*cam.x,(v.y-cam.z)*cam.y);float h=clamp(w.y/(cam.y*.8),0.,1.);
 vec3 c=mix(mood*.34+vec3(.006,.002,.003)*pw,mood*.04,pow(h,.5));c+=vec3(.050,.016,.006)*exp(-max(w.y,0.)*.9)*pw;
 float cl=fb(w*vec2(.22,.5)+vec2(t*.02,3.));float veil=smoothstep(.45,.85,cl)*.5*exp(-h*1.5);
 float d=0.;vec2 q=w*.62+vec2(-t*.05,t*.03);float n=fb(q+fb(q*1.7)*.9);for(int i=0;i<12;i++){vec2 e=w-sk[i].xy;d+=sk[i].w*exp(-dot(e,e)/(sk[i].z*sk[i].z));}
 d=clamp(d,0.,1.6)*smoothstep(.22,.72,n)*1.25+veil*.35;vec3 L=vec3(0.);for(int i=0;i<6;i++){vec2 e=w-lp[i].xy;L+=lc[i]*(1./(1.+dot(e,e)*.6));}
 c+=L*(.0025+.085*d)+mood*d*.05+vec3(.012,.006,.005)*d*exp(-h*2.)*pw;o=vec4(c,1.);}`);
  this.pBack=P(V,H+NO+LI+`in vec2 v;out vec4 o;uniform vec4 cam;uniform float t,pw,moon;uniform sampler2D air,town;uniform vec3 mood;
void main(){vec2 w=vec2((v.x-.5)*cam.x,(v.y-cam.z)*cam.y);vec3 c=texture(air,v).rgb;if(w.y<-.4){o=vec4(0.);return;}
 // stars
 float up=smoothstep(1.5,7.,w.y);for(int k=0;k<2;k++){float s=k==0?3.4:6.5;vec2 g=w*s+float(k)*31.,i=floor(g),f=fract(g)-.5;float r=h1(i);vec2 j=vec2(h1(i+7.),h1(i+13.))*.7-.35;float b=smoothstep(.80,1.,r)*exp(-dot(f-j,f-j)*(k==0?260.:130.));c+=b*up*(.5+.5*sin(t*(1.+r*4.)+r*90.))*mix(vec3(.7,.85,1.),vec3(1.,.8,.6),h1(i+3.))*(k==0?1.3:.55);}
 // moon
 {vec2 m=w-vec2(cam.x*.27,cam.y*.52);float R=.62+.75*moon,d=length(m);float di=smoothstep(R,R-.05,d);float cr=fb(m*2.6/R+4.);c=mix(c,vec3(1.,.90,.72)*(.55+.55*cr)*(.34+.4*moon),di);c+=vec3(.9,.75,.5)*(.012+.05*moon)*exp(-max(d-R,0.)*1.1);}
 // hills, far then near
 vec3 L=vec3(0.);for(int i=0;i<6;i++){vec2 e=w-lp[i].xy;L+=lc[i]/(2.5+dot(e,e)*.16);}
 float a=1.25+.8*fb(vec2(w.x*.42+3.,1.))+.25*fb(vec2(w.x*1.7,2.));if(w.y<a)c=mood*.06+vec3(.010,.0035,.004)*pw+L*.016*(.4+fb(w*3.))+smoothstep(.16,0.,a-w.y)*L*.02;
 a=.55+.55*fb(vec2(w.x*.7+9.,5.));if(w.y<a)c=mood*.025+vec3(.004,.0015,.002)*pw+L*.010*(.3+fb(w*5.))+smoothstep(.1,0.,a-w.y)*L*.03;
 // the town
 vec2 u=vec2(w.x/max(14.,min(cam.x,22.))+.5,1.-w.y/3.);if(u.y>0.&&u.y<1.&&u.x>0.&&u.x<1.){vec4 s=texture(town,u);vec3 e=pow(s.rgb/max(s.a,.01),vec3(2.2));float em=max(e.r,max(e.g,e.b));vec3 b=e*(em>.02?1.5*pw*(.86+.14*sin(t*3.+floor(w.x*9.)*2.1+floor(w.y*9.))):1.)+L*.022*(.5+.5*smoothstep(0.,2.,w.y));c=mix(c,b,s.a);}
 o=vec4(c,1.);}`);
  const BU=`uniform vec3 O;uniform float T,R,K,G,life,tr,tw,sz,sp2,px,gl;uniform vec3 c1,c2;uniform float wind;
in vec3 aD;in vec4 aR;in vec3 aC;
vec3 at(float t){float e=(1.-exp(-K*t));vec3 p=O+aD*R*e;p.y-=G*(t-e/K)/K;p.x+=wind*t*.25;if(sp2>0.&&t>sp2){float u=t-sp2,a=floor(aR.z*4.)*1.5708+aR.w*.4;p+=vec3(cos(a),sin(a),aR.w-.5)*R*.42*(1.-exp(-3.*u));}return p;}
float fade(float tl){float f=1.-smoothstep(.42,1.,T/tl);return f*(1.+1.6*exp(-T*8.));}
float wink(float tl){if(tw<=0.)return 1.;float k=smoothstep(.25,.6,T/tl),h=fract(sin(floor(T*26.+aR.x*60.)*12.99+aR.y*78.2)*43758.5);return mix(1.,h>.62?3.2:.12,k*tw);}
vec3 tint(float tl){vec3 c=mix(c1,c2,smoothstep(.35,.9,T/tl)*.55);if(dot(aD,aD)<.28)c=c2;return c*aC;}
`;
  this.pRib=P(H+PROJ+BU+`out vec2 v;out vec3 c;void main(){float tl=life*(.62+.55*aR.x);const float N=8.;float j=float(gl_VertexID>>1),s=float(gl_VertexID&1)*2.-1.,L=tr*(.55+.8*aR.y)*min(1.,T*2.5);
 float a=max(0.,T-L*j/(N-1.)),b=max(0.,a-.02);vec4 p=proj(at(a)),q=proj(at(b));vec2 d=(p.xy-q.xy)*cam.xy;float l=length(d);d=l>1e-5?d/l:vec2(0.,1.);vec2 n=vec2(-d.y,d.x)/cam.xy;
 float f=fade(tl)*wink(tl);float w=sz*(1.-.75*j/(N-1.));p.xy+=n*s*w*2.;gl_Position=T>tl?vec4(2.,2.,2.,1.):p;v=vec2(s,j/(N-1.));c=tint(tl)*f;}`,
   H+'in vec2 v;in vec3 c;out vec4 o;void main(){float a=exp(-v.x*v.x*3.5)*pow(1.-v.y,1.6);o=vec4(c*a*.62,1.);}');
  this.pDot=P(H+PROJ+BU+`out vec3 c;void main(){float tl=life*(.62+.55*aR.x);vec4 p=proj(at(T));gl_Position=T>tl?vec4(2.,2.,2.,1.):p;float f=fade(tl)*wink(tl);gl_PointSize=clamp(sz*px*5.5*(.7+.6*aR.y),2.,64.);c=mix(tint(tl),vec3(1.)*dot(aC,vec3(.34)),.13)*f;}`,
   H+'in vec3 c;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);o=vec4(c*(exp(-d*9.)*1.7+exp(-d*3.)*.16)*step(d,1.)*.95,1.);}');
  // shells waiting to be lit: each colour also has its own shape
  this.pOrb=P(H+PROJ+`uniform vec4 a,b;out vec2 v;void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;v=k;vec4 p=proj(vec3(a.xy,0.));p.xy+=k*a.z*2./cam.xy;gl_Position=p;}`,
   H+`in vec2 v;out vec4 o;uniform vec4 a,b;uniform vec3 c;uniform float t;uniform sampler2D face;
float ng(vec2 p,float n,float r){float a=atan(p.x,p.y),k=6.28318/n;return cos(floor(.5+a/k)*k-a)*length(p)-r;}
void main(){vec2 p=v*2.35;float d=length(p),k=a.w,s;int i=int(k+.5);vec2 q=p;
 if(i==0)s=d-.62;else if(i==1)s=max(abs(p.x),abs(p.y))-.55;else if(i==2){float an=atan(p.x,p.y);float m=mod(an,1.25664)-.62832;s=d*(cos(abs(m)-.62832)+.95*sin(.62832-abs(m))*.8)-.60+.0*an;}else if(i==3)s=ng(p+vec2(0.,.06),3.,.40);else if(i==4)s=(abs(p.x)*1.15+abs(p.y)*.85)-.66;else s=d-.62;
 float fl=.5+.5*sin(t*9.+a.x*7.);vec3 g=c*(exp(-max(s,0.)*3.4)*.34+exp(-max(s,0.)*14.)*.5);float in1=smoothstep(.03,-.03,s);
 vec3 r=g+in1*mix(mix(vec3(1.25),c*1.25,smoothstep(-.03,-.09,s)),c*.55+vec3(.75),smoothstep(-.22,-.42,s)*.8);
 if(i==5){vec3 h=.5+.5*cos(6.283*(atan(p.y,p.x)/6.283+t*.6+vec3(0.,.33,.67)));r=h*h*(exp(-max(s,0.)*3.2)*.8)+in1*mix(vec3(1.3),h*1.3,smoothstep(-.05,-.2,s)*(1.-smoothstep(-.3,-.5,s)));}
 if(i==6){r=c*exp(-max(d-1.,0.)*3.)*.55*step(.98,d);r+=c*2.5*smoothstep(.10,.0,abs(d-1.02));if(d<.98){int n=int(b.w+.5);vec2 uv=(vec2(p.x,-p.y)*.5/.98+.5);uv=(vec2(float(n%8),float(n/8))+clamp(vec2(.06,.02)+uv*vec2(.88,.94),.01,.99))/vec2(8.,4.);vec4 f=texture(face,uv);r+=mix(c*.10,pow(f.rgb,vec3(2.))*1.15,f.a);}}
 float R=i==6?1.22:1.02,an=atan(p.x,p.y)/6.28318+.5;if(b.x<1.&&b.y<.5)r+=mix(vec3(2.4,.25,.12),c*1.1+.12,smoothstep(.1,.45,b.x))*smoothstep(.055,.0,abs(d-R))*step(an,b.x);
 if(b.y>.5){r+=(c*.8+1.1)*smoothstep(.07,0.,abs(d-R-.08*fl))*1.5+c*.35*exp(-abs(d-R)*3.);}
 o=vec4(r*b.z*smoothstep(2.35,1.5,d),1.);}`);
  this.pSeg=P(H+PROJ+`uniform vec4 a;uniform float wd;out vec2 v;out float l;void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);vec4 p=proj(vec3(a.xy,0.)),q=proj(vec3(a.zw,0.));vec2 d=(q.xy-p.xy)*cam.xy;l=length(d)*.5;d=l>1e-4?d/(2.*l):vec2(1.,0.);vec2 n=vec2(-d.y,d.x);float s=k.y*2.-1.;vec4 r=mix(p,q,k.x);r.xy+=(n*s*wd+d*(k.x*2.-1.)*wd*.3)*2./cam.xy;gl_Position=r;v=vec2(k.x,s);}`,
   H+NO+`in vec2 v;in float l;out vec4 o;uniform vec3 c;uniform float t,md;void main(){float y=v.y;if(md<.5){float w=(ns(vec2(v.x*l*3.-t*9.,t*7.))-.5)*.5*sin(v.x*3.1416);float a=exp(-abs(y-w)*9.)*1.4+exp(-abs(y+w*.7)*14.)*.8+exp(-y*y*6.)*.22;o=vec4(mix(c,vec3(1.),.35*exp(-abs(y-w)*16.))*a*1.7,1.);}
 else{float a=pow(v.x,2.2);float sp=h1(floor(vec2(v.x*l*26.,y*5.))+floor(t*30.));o=vec4(c*a*(exp(-y*y*26.)*1.3+step(.93,sp)*1.6*exp(-y*y*3.)),1.);}}`);
  this.pDown=P(V,H+'in vec2 v;out vec4 o;uniform sampler2D s;uniform vec2 d;uniform float k;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture(s,v+d*(vec2(i&1,i>>1)*2.-1.)).rgb,vec3(24.));c*=.25;if(k>0.){float m=max(c.r,max(c.g,c.b));c*=smoothstep(.12,1.1,m);}o=vec4(c,1.);}');
  this.pUp=P(V,H+'in vec2 v;out vec4 o;uniform sampler2D s;uniform vec2 d;uniform float k;void main(){vec3 c=texture(s,v).rgb*4.;for(int i=0;i<4;i++){vec2 e=vec2(i&1,i>>1)*2.-1.;c+=texture(s,v+d*e).rgb*2.;c+=texture(s,v+d*(i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1))*1.4).rgb;}o=vec4(c/16.*k,1.);}');
  // river, glow, film
  this.pFin=P(V,H+NO+`in vec2 v;out vec4 o;uniform sampler2D s,b;uniform vec4 cam;uniform float t,fl;uniform vec3 fc,mood;uniform vec2 rs;
vec3 get(vec2 u){return min(texture(s,u).rgb,vec3(40.))+min(texture(b,u).rgb,vec3(40.))*.55;}
void main(){vec2 u=v;vec3 c;float y=(v.y-cam.z)*cam.y;if(y<0.){float dp=-y,z=1./(.25+dp);float rx=(ns(vec2(v.x*cam.x*2.2*z+t*.3,z*26.-t*1.1))-.5)+(ns(vec2(v.x*cam.x*6.*z-t*.5,z*60.-t*2.2))-.5)*.5;vec2 r=vec2(v.x+rx*.016*(1.+dp*1.6),cam.z+(cam.z-v.y)*2.6+abs(rx)*.03);
  c=vec3(0.);for(int i=0;i<5;i++)c+=get(vec2(r.x+rx*.004*float(i),min(r.y+float(i)*.022*(.4+dp),.995)));c*=.2;float fr=mix(.85,.50,clamp(dp/2.4,0.,1.));c=c*fr*vec3(.82,.92,1.08)+mood*.018;c*=1.+rx*.9;c+=smoothstep(.06,0.,dp)*.006;}
 else c=get(u);
 c+=fc*fl*.16*(.4+.6*v.y);float vg=1.-.55*pow(length((v-.5)*vec2(1.05,1.)),2.4)*1.3;c*=vg;c*=1.05;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h1(v*rs+fract(t)*91.)-.5)*.022;o=vec4(c,1.);}`);
  this.pSpr=P(H+`uniform vec4 a,uvr;uniform float rot;uniform vec2 piv;uniform vec2 rs;out vec2 v;out vec2 w;void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);v=uvr.xy+vec2(k.x,1.-k.y)*uvr.zw;vec2 p=(k-piv)*a.zw;float c=cos(rot),s=sin(rot);p=mat2(c,s,-s,c)*p+a.xy;w=k;gl_Position=vec4(p/rs*2.-1.,0.,1.);}`,
   H+`in vec2 v,w;out vec4 o;uniform sampler2D s;uniform vec3 amb,top;uniform float em;void main(){vec4 c=texture(s,v);if(c.a<.02)discard;vec3 l=pow(c.rgb/c.a,vec3(2.2));l=mix(l*(amb+top*(.25+1.1*w.y*w.y)),l,em);l=(l*(2.51*l+.03))/(l*(2.43*l+.59)+.14);o=vec4(pow(l,vec3(1./2.2)),1.)*c.a;}`);
  this.vao0=g.createVertexArray();this.noC=null;this.town=this.tex(this.paintTown());this.roof=this.tex(this.paintRoof());this.gullT=this.tex(this.paintGull());this.mkShapes();
  this.faceI=new Image();this.faceT=this.tex(document.createElement('canvas'));this.faceReady=new Promise(ok=>{this.faceI.onload=()=>{const c=document.createElement('canvas');c.width=this.faceI.width;c.height=this.faceI.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(this.faceI,0,0);const d=x.getImageData(0,0,c.width,c.height);for(let i=3;i<d.data.length;i+=4)d.data[i]=d.data[i]<150?0:min(255,(d.data[i]-150)*2.5);x.putImageData(d,0,0);this.faceD=d;this.faceT=this.tex(c);ok();};this.faceI.onerror=()=>ok();});this.faceI.src='faces.webp';
  this.resize();}
 tex(src,mip=1){const g=this.g,t=g.createTexture();if(!src.width){src.width=src.height=1;}g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);for(const k of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);return t;}
 fbo(w,h){const g=this.g,t=g.createTexture(),f=g.createFramebuffer();w=max(2,w|0);h=max(2,h|0);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,this.hf?g.RGBA16F:g.RGBA8,w,h,0,g.RGBA,this.hf?g.HALF_FLOAT:g.UNSIGNED_BYTE,null);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f,w,h};}
 resize(){const g=this.g,w=this.cv.clientWidth||innerWidth,h=this.cv.clientHeight||innerHeight,d=min(devicePixelRatio||1,2)*this.q;this.cw=w;this.ch=h;this.cv.width=w*d;this.cv.height=h*d;this.wl=w>h?.20:.225;
  this.S=min(w/10,h*(1-this.wl)/11.5);this.W=w/this.S;this.H=h/this.S;this.top=this.H*(1-this.wl);
  for(const f of this.all||[]){g.deleteTexture(f.t);g.deleteFramebuffer(f.f);}const W=this.cv.width,H=this.cv.height;this.sc=this.fbo(W,H);this.air=this.fbo(W/5/this.q*min(1,this.q+.2),H/5);this.bl=[];for(let i=1;i<=6;i++)this.bl.push(this.fbo(W>>i,H>>i));this.all=[this.sc,this.air,...this.bl];}
 toWorld(x,y){return{x:(x-this.cw/2)/this.S,y:(this.ch*(1-this.wl)-y)/this.S};}
 toScreen(x,y){return{x:x*this.S+this.cw/2,y:this.ch*(1-this.wl)-y*this.S};}
 // ---- shapes: unit-size clouds of directions
 shape(n,pts){const g=this.g,N=pts.length,D=new Float32Array(N*3),Q=new Float32Array(N*4),C=new Float32Array(N*3).fill(1);pts.forEach((p,i)=>{D.set(p.slice(0,3),i*3);Q.set([random(),random(),random(),random()],i*4);if(p.length>3)C.set(p.slice(3,6),i*3);});
  const mk=dv=>{const a=g.createVertexArray();g.bindVertexArray(a);[[D,3],[Q,4],[C,3]].forEach(([d,k],i)=>{g.bindBuffer(g.ARRAY_BUFFER,bufs[i]);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,k,g.FLOAT,false,0,0);g.vertexAttribDivisor(i,dv);});return a;};
  const bufs=[D,Q,C].map(d=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,d,g.STATIC_DRAW);return b;});return this.shapes[n]={N,rib:mk(1),dot:mk(0)};}
 mkShapes(){const sph=(n,r,j=.05,o=[])=>{for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.39996+random()*.2,q=sqrt(1-y*y),k=r*(1+(random()-.5)*j*2);o.push([q*cos(a)*k,y*k,q*sin(a)*k]);}return o;},T=(o,a,b)=>o.map(([x,y,z])=>{const c=cos(a),s=sin(a),C=cos(b),S=sin(b);const X=x,Y=y*c-z*s,Z=y*s+z*c;return[X*C-Y*S,X*S+Y*C,Z];});
  this.shape('peony',sph(110,.45,.1,sph(360,1)));this.shape('small',sph(40,.4,.1,sph(130,1,.08)));this.shape('mum',sph(300,1,.16));this.shape('willow',sph(230,1,.35).map(p=>[p[0],p[1]*.9+.18,p[2]]));this.shape('cross',sph(44,1,.05).flatMap(p=>[p,p,p,p]));
  const ring=(n,r)=>Array.from({length:n},(_,i)=>[cos(i/n*TAU2)*r,0,sin(i/n*TAU2)*r]);this.shape('hoop',T(ring(130,1),1.05,.3));this.shape('ring',T(ring(110,1),.95,.35).concat(sph(70,.4,.15)));this.shape('saturn',T(ring(120,1.25),1.1,-.4).concat(sph(260,.62,.05)));this.shape('atom',[...T(ring(80,1),.35,0),...T(ring(80,1),.35,1.05),...T(ring(80,1),.35,-1.05),...sph(40,.25)]);
  this.shape('palm',Array.from({length:17},(_,i)=>{const a=i*2.4,y=.05+.95*((i*7)%17)/17,q=sqrt(1-y*y*.8);return Array.from({length:11},()=>{const k=.55+random()*.45;return[cos(a)*q*k+(random()-.5)*.07,y*k+.1+(random()-.5)*.07,sin(a)*q*k+(random()-.5)*.07];});}).flat());
  this.shape('heart',Array.from({length:230},(_,i)=>{const a=i/230*TAU2,k=i%5?1:.55;return[pow(sin(a),3)*1.0*k,(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/16*k+.08,(random()-.5)*.12];}));
  this.shape('star',Array.from({length:230},(_,i)=>{const u=i/230*10,j=floor(u),f=u-j,P=k=>{const a=k*PI/5+PI/2,r=k%2?.42:1.05;return[cos(a)*r,sin(a)*r];},a=P(j),b=P(j+1);return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,(random()-.5)*.12];}));
  this.shape('spiral',Array.from({length:360},(_,i)=>{const u=i/360,a=u*TAU2*2.2+(i%3)*TAU2/3,r=.12+u*.95;return[cos(a)*r,sin(a)*r*.8,(random()-.5)*.25+sin(a)*r*.5];}));
  this.shape('burst',sph(90,1,.5));}
 // text and faces become fireworks too
 dots(n,cv,w,h,num,wide,keep){if(this.shapes[n])return n;const x=cv.getContext('2d',{willReadFrequently:true}),d=x.getImageData(0,0,w,h).data,o=[];let sum=0;const wt=new Float32Array(w*h);for(let i=0;i<w*h;i++){const a=d[i*4+3]/255;if(a<.5)continue;wt[i]=keep?keep(d,i,w):a;sum+=wt[i];}
  let acc=random()*sum/num;const st=sum/num;let c=0;for(let y=0;y<h;y++)for(let q=0;q<w;q++){const X=y%2?w-1-q:q,i=y*w+X;c+=wt[i];while(c>acc){acc+=st;const L=max(d[i*4],d[i*4+1],d[i*4+2],30)/255;o.push([((X+random())/w-.5)*2*wide,(.5-(y+random())/h)*2*wide*h/w,(random()-.5)*.08,...(keep?[0,1,2].map(k=>pow(d[i*4+k]/255,2.6)*.95+.012):[1,1,1])]);}}
  this.shape(n,o);return n;}
 text(s){const n='t:'+s;if(this.shapes[n])return n;const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});const F='400 90px "Bowlby One",Impact,sans-serif';x.font=F;const w=ceil(x.measureText(s).width)+10;c.width=w;c.height=110;x.font=F;x.fillStyle='#fff';x.textBaseline='middle';x.fillText(s,5,58);this.dots(n,c,w,110,min(1500,300+s.length*190),1);this.shapes[n].asp=110/w;return n;}
 face(i){const n='f:'+i;if(this.shapes[n])return n;if(!this.faceD)return'heart';const c=document.createElement('canvas');c.width=c.height=144;const x=c.getContext('2d',{willReadFrequently:true});x.putImageData(this.faceD,-(i%8)*144,-(i>>3)*144);
  return this.dots(n,c,144,144,5600,1,(d,i,w)=>{const L=k=>d[k*4]*.3+d[k*4+1]*.6+d[k*4+2]*.1,e=abs(L(i)-(L(i+1)||0))+abs(L(i)-(L(i+w)||0));const y=i/w|0;return(L(i)<42?.25:.8+min(.7,e/60))*(y>122?.35:1);});}
 // ---- fire
 burst(o){const s=this.shapes[o.s]||this.shapes.peony;const b={T:0,z:0,R:2,K:2.2,G:.55,life:2,tr:.16,tw:0,sz:.03,sp2:0,c1:COL[0][0],c2:COL[0][1],x:0,y:6,lum:1,...o,s};this.bursts.push(b);let n=0;const wt=q=>q.tr>0?q.s.N:q.s.N*.25;for(const q of this.bursts)n+=wt(q);while((n>7500*this.q+1500||this.bursts.length>46)&&this.bursts.length>1)n-=wt(this.bursts.shift());
  if(b.smoke!==0){this.smoke.push({x:b.x,y:b.y,r:b.R*.55,T:0,a:min(.8,.16+b.R*.12)});if(this.smoke.length>12)this.smoke.shift();}return b;}
 flash(c,a){this.flashC=c;this.flashA=max(this.flashA,a);}
 // ---- paint
 paintTown(){const c=document.createElement('canvas');c.width=2048;c.height=440;const g=c.getContext('2d'),Y=y=>440-y*146.3,X=x=>(x+7)*146.3;let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const win=(x,y,w,h,cs=['#ffd58a','#ffe9b8','#ffb95a','#bfe2ff'],p=.45,sx=9,sy=12)=>{for(let j=y+6;j<y+h-6;j+=sy)for(let i=x+5;i<x+w-6;i+=sx)if(rn()<p){g.fillStyle=cs[rn()*cs.length|0];g.globalAlpha=.35+rn()*.65;g.fillRect(i,j,4,5);}g.globalAlpha=1;};
  const bd=(x,w,h,o={})=>{const a=X(x),b=w*146.3,t=Y(h);g.fillStyle=o.f||'#0b0b16';g.fillRect(a,t,b,440-t);g.fillStyle='#14142a';g.fillRect(a,t,3,440-t);win(a,t,b,440-t,o.c,o.p);if(o.top){g.fillStyle='#0b0b16';g.fillRect(a+b*.3,t-12,b*.4,12);}if(o.red){g.fillStyle='#ff3020';g.beginPath();g.arc(a+b/2,t-16,3.4,0,7);g.fill();g.fillStyle='#0b0b16';g.fillRect(a+b/2-1,t-14,2,14);}};
  for(let x=-7;x<7;x+=.34+rn()*.3)bd(x,.3+rn()*.35,.22+rn()*.32,{p:.32});
  bd(-4.9,.62,1.02,{top:1});bd(-4.1,.5,1.42,{red:1});bd(-3.5,.8,.84);bd(-2.3,.46,1.2,{top:1,c:['#bfe2ff','#9fd0ff','#ffe9b8']});bd(1.9,.7,1.06,{top:1});bd(2.75,.48,1.58,{red:1,c:['#ffe9b8','#ffd58a']});bd(3.4,.9,.78);bd(4.6,.55,1.22,{top:1});bd(5.4,.7,.9);
  // the blue neon arch over the road
  {const a=X(-1.95),b=X(1.95),t=Y(1.06);g.fillStyle='#101026';g.fillRect(a,t+18,22,440-t);g.fillRect(b-22,t+18,22,440-t);g.fillStyle='#0a1236';g.strokeStyle='#3aa0ff';g.lineWidth=5;g.beginPath();g.moveTo(a,t+50);g.quadraticCurveTo((a+b)/2,t-58,b,t+50);g.lineTo(b,t+104);g.quadraticCurveTo((a+b)/2,t-4,a,t+104);g.closePath();g.fill();g.stroke();
   const s='BAKERSFIELD';g.font='900 58px Archivo Black,Arial Black,Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';[...s].forEach((h,i)=>{const u=(i+.5)/s.length*.9+.05,x=a+(b-a)*u,y=(1-u)*(1-u)*(t+50)+2*u*(1-u)*(t-58)+u*u*(t+50)+27,k=atan2(2*(1-u)*-108+2*u*108,(b-a));g.save();g.translate(x,y);g.rotate(k);g.fillStyle='#e8f6ff';g.fillText(h,0,0);g.restore();});}
  // water tower
  {const a=X(-5.9),t=Y(1.25);g.strokeStyle='#0c0c18';g.lineWidth=5;for(const k of[-26,0,26]){g.beginPath();g.moveTo(a+k*.7,t+50);g.lineTo(a+k*1.3,440);g.stroke();}g.fillStyle='#15152a';g.beginPath();g.ellipse(a,t+34,44,26,0,0,7);g.fill();g.beginPath();g.moveTo(a-40,t+24);g.lineTo(a,t-8);g.lineTo(a+40,t+24);g.fill();g.font='900 19px Arial Black';g.fillStyle='#8a9ac8';g.fillText('KERN',a,t+36);g.fillStyle='#ff3020';g.beginPath();g.arc(a,t-12,3,0,7);g.fill();}
  // palms and street lamps along the bank
  for(let i=0;i<26;i++){const x=X(-6.9+i*.55+rn()*.3),h=46+rn()*64,y=440-h,l=(rn()-.5)*14;g.strokeStyle='#050509';g.lineWidth=5;g.beginPath();g.moveTo(x,440);g.quadraticCurveTo(x,y+h*.4,x+l,y);g.stroke();g.lineWidth=4;for(let k=0;k<9;k++){const a=-PI*1.08+k/8*PI*1.16,r=20+rn()*8;g.beginPath();g.moveTo(x+l,y);g.quadraticCurveTo(x+l+cos(a)*r*.7,y+sin(a)*r*.9,x+l+cos(a)*r,y+sin(a)*r*.35+9);g.stroke();}}
  for(let i=0;i<30;i++){const x=X(-6.9+i*.48);g.fillStyle=i%5?'#ffc070':'#ff6a3a';g.beginPath();g.arc(x,428,3.4,0,7);g.fill();}
  return c;}
 paintRoof(){const c=document.createElement('canvas');c.width=1024;c.height=200;const g=c.getContext('2d');g.fillStyle='#1b1d2c';g.fillRect(0,40,1024,160);g.fillStyle='#3a3d54';g.fillRect(0,40,1024,16);g.fillStyle='#555a78';g.fillRect(0,40,1024,4);g.fillStyle='#12131f';for(let i=0;i<9;i++)g.fillRect(i*128-2,60,3,140);
  g.fillStyle='#0d0e18';g.fillRect(330,74,364,82);g.strokeStyle='#e7b94a';g.lineWidth=4;g.strokeRect(330,74,364,82);g.fillStyle='#e7b94a';g.font='900 44px Archivo Black,Arial Black,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('KM SECURITY',512,117,330);return c;}
 paintGull(){const c=document.createElement('canvas');c.width=512;c.height=160;const g=c.getContext('2d');[0,1,2].forEach(k=>{g.save();g.translate(85+k*171,92);const u=[-52,-8,34][k];for(const s of[1,-1]){g.fillStyle=s>0?'#c6ccda':'#eef2fa';g.beginPath();g.moveTo(-14,-4);g.quadraticCurveTo(s*16-6,u*.9,s*30-30*(s<0),u);g.quadraticCurveTo(s*10+12,u*.35,22,2);g.fill();g.fillStyle='#22242e';g.beginPath();g.arc(s*30-30*(s<0),u,5,0,7);g.fill();}
   g.fillStyle='#fff';g.beginPath();g.ellipse(0,0,36,14,0,0,7);g.fill();g.beginPath();g.arc(32,-10,13,0,7);g.fill();g.fillStyle='#ffa21a';g.beginPath();g.moveTo(42,-12);g.lineTo(62,-5);g.lineTo(42,-3);g.fill();g.fillStyle='#111';g.beginPath();g.arc(36,-13,3,0,7);g.fill();g.fillStyle='#d8deea';g.beginPath();g.moveTo(-28,-4);g.lineTo(-54,-2);g.lineTo(-52,10);g.lineTo(-26,8);g.fill();g.fillStyle='#e6b060';g.beginPath();g.moveTo(48,2);g.lineTo(76,0);g.lineTo(60,16);g.fill();g.fillStyle='#5dbb4a';g.fillRect(51,3,20,3);g.restore();});return c;}
 // ---- a frame
 draw(dt){const g=this.g;this.t+=dt;this.sway+=(sin(this.t*.23)*.05+(this.lean||0)*.05-this.sway)*min(1,dt*2);this.shake=max(0,this.shake-dt*3);this.flashA*=exp(-dt*6);for(let i=0;i<3;i++)this.mood[i]+=(this.moodT[i]-this.mood[i])*min(1,dt*.8);
  const L=[];for(const b of this.bursts){b.T+=dt;const k=b.lum*(1.6*exp(-b.T*2.6)+.35*max(0,1-b.T/b.life))*(.5+b.R*.45);L.push([k,b]);}this.bursts=this.bursts.filter(b=>b.T<b.life*1.2);for(const s of this.smoke){s.T+=dt;s.x+=(.12+(this.wind||0)*.25)*dt;s.y+=.10*dt;}this.smoke=this.smoke.filter(s=>s.T<11);
  L.sort((a,b)=>b[0]-a[0]);const lp=new Float32Array(18),lc=new Float32Array(18);this.sum=[0,0,0];L.slice(0,6).forEach(([k,b],i)=>{lp.set([b.x,b.y-b.T*.3,b.z],i*3);const c=b.c1;lc.set(c.map(v=>(v+.03)*k*2.2),i*3);});L.forEach(([k,b])=>b.c1.forEach((v,i)=>this.sum[i]+=(v+.04)*k));
  const sk=new Float32Array(48);this.smoke.forEach((s,i)=>sk.set([s.x,s.y,s.r*(1+s.T*.16),s.a*min(1,s.T*2)*exp(-s.T*.28)],i*4));
  const cam=[this.W,this.H,this.wl+(random()-.5)*this.shake*.006,0],sway=this.sway;
  const use=(p,u={})=>{g.useProgram(p.p);let un=0;for(const k in u){const l=p.u[k];if(l===undefined)continue;const v=u[k];if(v&&v.t!==undefined||v instanceof WebGLTexture){g.activeTexture(g.TEXTURE0+un);g.bindTexture(g.TEXTURE_2D,v.t||v);g.uniform1i(l,un++);}else if(typeof v==='number')g.uniform1f(l,v);else if(v.a3)g.uniform3fv(l,v.a3);else if(v.a4)g.uniform4fv(l,v.a4);else g['uniform'+v.length+'fv'](l,v);}};
  const to=f=>{g.bindFramebuffer(g.FRAMEBUFFER,f?f.f:null);g.viewport(0,0,f?f.w:this.cv.width,f?f.h:this.cv.height);},tri=()=>{g.bindVertexArray(this.vao0);g.drawArrays(g.TRIANGLES,0,3);},quad=()=>{g.bindVertexArray(this.vao0);g.drawArrays(g.TRIANGLE_STRIP,0,4);};
  const C={cam,t:this.t,mood:this.mood,lp:{a3:lp},lc:{a3:lc},pw:this.pow,sway,moon:this.moon};g.disable(g.DEPTH_TEST);g.disable(g.BLEND);
  to(this.air);use(this.pAir,{...C,sk:{a4:sk}});tri();to(this.sc);use(this.pBack,{...C,air:this.air,town:this.town});tri();
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);
  for(const b of this.bursts){if(b.T<0)continue;const u={cam,sway,O:[b.x,b.y,b.z],T:b.T,R:b.R,K:b.K,G:b.G,life:b.life,tr:b.tr,tw:b.tw,gl:0,sz:b.sz,sp2:b.sp2,c1:b.c1,c2:b.c2,wind:this.wind||0,px:this.S*this.cv.width/this.cw};
   if(b.tr>0){use(this.pRib,u);g.bindVertexArray(b.s.rib);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,16,b.s.N);}use(this.pDot,u);g.bindVertexArray(b.s.dot);g.drawArrays(g.POINTS,0,b.s.N);}
  for(const l of this.links){use(this.pSeg,{cam,sway:0,t:this.t,a:l.a,wd:l.w||.3,c:l.c,md:l.md||0});quad();}
  for(const o of this.orbs){use(this.pOrb,{cam,sway:0,t:this.t,a:[o.x,o.y,o.r,o.k],b:[o.life,o.sel?1:0,o.b,o.f||0],c:o.c,face:this.faceT});quad();}
  g.disable(g.BLEND);let src=this.sc;for(const d of this.bl){to(d);use(this.pDown,{k:src===this.sc?1:0,s:src,d:[1/src.w,1/src.h]});tri();src=d;}
  g.enable(g.BLEND);for(let i=this.bl.length-1;i>0;i--){to(this.bl[i-1]);use(this.pUp,{s:this.bl[i],d:[1/this.bl[i].w,1/this.bl[i].h],k:.62});tri();}
  g.disable(g.BLEND);to(null);use(this.pFin,{...C,s:this.sc,b:this.bl[0],fl:this.flashA,fc:this.flashC,rs:[this.cv.width,this.cv.height]});tri();
  // the roof and everyone on it, lit by whatever just went off
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);const d=this.cv.width/this.cw,amb=[.16+this.mood[0]*.5,.15+this.mood[1]*.5,.22+this.mood[2]*.5],top=this.sum.map(v=>min(2.6,v*.34));
  for(const s of this.spr){use(this.pSpr,{s:s.t,a:[s.x*d,s.y*d,s.w*d,s.h*d],uvr:s.uv||[0,0,1,1],rot:s.rot||0,piv:s.piv||[.5,0],rs:[this.cv.width,this.cv.height],amb:s.amb||amb,top,em:s.em||0});quad();}}
}
