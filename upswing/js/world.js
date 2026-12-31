// Upswing: the city. Every building is an instrument, and it plays when its section does.
const V3 = THREE.Vector3, WRAP = 760;
const lin = h => { const c = new THREE.Color(h).convertSRGBToLinear(); return new V3(c.r, c.g, c.b); };
const SKIES = {
  blue:  { zen: '#0a3340', mid: '#2b8a8c', hor: '#ffbf94', sun: '#ffe6c2', cl: '#ffd2b4', cs: '#1f6a74', dir: [.56, .215, -1], stars: .75, aur: 0, win: 1, lamp: '#ffd27a' },
  mambo: { zen: '#3c0713', mid: '#b3221f', hor: '#ffac45', sun: '#ffdf9a', cl: '#ff8f58', cs: '#5e0f1f', dir: [.6, .2, -1], stars: .35, aur: 0, win: 1.05, lamp: '#ffe08a' },
  waltz: { zen: '#02110f', mid: '#07343a', hor: '#3f9a8c', sun: '#eafff4', cl: '#79c2b2', cs: '#07272d', dir: [.52, .25, -1], stars: 1.3, aur: 1, win: .95, lamp: '#fff0c4' },
  shout: { zen: '#12609f', mid: '#4fa3c4', hor: '#ffd08a', sun: '#ffedb8', cl: '#ffdcae', cs: '#b4604f', dir: [.62, .17, -1], stars: 0, aur: 0, win: .55, lamp: '#ff8a4a' } };
const COMMON = `
uniform vec3 uZen,uMid,uHor,uSunC,uCl,uCs,uSunD,uCam,uLampC; uniform float uT,uBeat,uPh,uWin; uniform float uLv[5];
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}
vec3 sky(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uMid,smoothstep(0.,.21,h));c=mix(c,uZen,smoothstep(.13,.6,h));float s=max(dot(d,uSunD),0.);return c+uSunC*(pow(s,9.)*.12+pow(s,60.)*.2);}
`;
// ---- geometry kit: merges shapes, tagging each with a material ----
// 0 brass 1 wood 2 windows 3 ivory 4 lacquer 5 light 6 red shell 7 cloth white 8 cloth red 9 skin 10 pendulum brass
class Kit {
  constructor() { this.p = []; this.n = []; this.m = []; this.c = []; }
  add(g, mat, x, y, z, rx, ry, rz, sx, sy, sz) {
    g = g.index ? g.toNonIndexed() : g; if (!g.attributes.normal) g.computeVertexNormals();
    const M = new THREE.Matrix4().compose(new V3(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new V3(sx || 1, sy || sx || 1, sz || sx || 1));
    g.applyMatrix4(M); const a = g.attributes.position.array, b = g.attributes.normal.array;
    for (let i = 0; i < a.length; i++) { this.p.push(a[i]); this.n.push(b[i]); } for (let i = 0; i < a.length / 3; i++) this.m.push(typeof mat === 'string' ? 11 : mat);
    if (typeof mat === 'string' || this.c.length) { const q = typeof mat === 'string' ? lin(mat) : new V3(); while (this.c.length < this.p.length - a.length) this.c.push(0); for (let i = 0; i < a.length / 3; i++) this.c.push(q.x, q.y, q.z); } return this;
  }
  box(m, w, h, d, x, y, z, ry, rz) { return this.add(new THREE.BoxGeometry(w, h, d), m, x, y, z, 0, ry, rz); }
  cyl(m, r1, r2, h, x, y, z, seg, rx, rz) { return this.add(new THREE.CylinderGeometry(r1, r2, h, seg || 20), m, x, y, z, rx, 0, rz); }
  ball(m, r, x, y, z, sx, sy, sz) { return this.add(new THREE.SphereGeometry(r, 18, 12), m, x, y, z, 0, 0, 0, sx || 1, sy || 1, sz || 1); }
  ring(m, r, t, x, y, z, rx, ry) { return this.add(new THREE.TorusGeometry(r, t, 8, 36), m, x, y, z, rx == null ? Math.PI / 2 : rx, ry); }
  lathe(m, pts, x, y, z, rx, rz, seg) { return this.add(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), seg || 32), m, x, y, z, rx, 0, rz); }
  sweep(m, pts, rad, seg, rs) {
    const c = new THREE.CatmullRomCurve3(pts.map(q => new V3(q[0], q[1], q[2] || 0))), F = c.computeFrenetFrames(seg, false), P = [], I = [];
    for (let i = 0; i <= seg; i++) { const o = c.getPointAt(i / seg), r = rad(i / seg); for (let j = 0; j <= rs; j++) { const a = j / rs * 6.28318; const v = o.clone().addScaledVector(F.normals[i], Math.cos(a) * r).addScaledVector(F.binormals[i], Math.sin(a) * r); P.push(v.x, v.y, v.z); } }
    for (let i = 0; i < seg; i++) for (let j = 0; j < rs; j++) { const a = i * (rs + 1) + j, b = a + rs + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return this.add(g, m);
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('mat', new THREE.Float32BufferAttribute(this.m, 1)); if (this.c.length) g.setAttribute('col', new THREE.Float32BufferAttribute(this.c, 3)); return g; }
}
const BELL = (r, h, b) => Array.from({ length: 22 }, (_, i) => { const k = i / 21; return [b + (r - b) * Math.pow(k, 4.2) + (r * .12) * k * k, h * k]; });
const MODELS = {
  tower() { const k = new Kit(); k.box(2, 9, 26, 9, 0, 13, 0).box(2, 7, 12, 7, 0, 32, 0).box(2, 5, 9, 5, 0, 42.5, 0).box(2, 11.5, 14, 5, 0, 7, 0).box(2, 5, 14, 11.5, 0, 7, 0);
    for (const [w, y] of [[9.5, 26], [7.5, 38], [5.5, 47]]) k.box(0, w, .6, w, 0, y, 0); for (let i = -1; i < 2; i++) for (const s of [-1, 1]) { k.box(3, .5, 27, .5, i * 3, 13.5, s * 4.6); k.box(3, .5, 27, .5, s * 4.6, 13.5, i * 3); k.box(3, .4, 12, .4, i * 2.3, 32, s * 3.6); }
    k.lathe(0, [[2.2, 0], [2, 1], [1.4, 2.5], [.7, 4.5], [.35, 7], [.1, 13]], 0, 47, 0).ball(5, .6, 0, 60, 0); return k.geo(); },
  metro() { const k = new Kit(); k.add(new THREE.CylinderGeometry(2.6, 8, 34, 4), 1, 0, 17, 0, 0, Math.PI / 4).add(new THREE.CylinderGeometry(1.9, 5.4, 26, 4), 2, 0, 18, 1.7, 0, Math.PI / 4).box(0, 12.6, 1.4, 12.6, 0, .7, 0).box(0, 5, 1, 5, 0, 34.4, 0).lathe(0, [[2, 0], [1.4, 1.2], [.3, 2.4], [.1, 5]], 0, 35, 0);
    k.box(10, .45, 32, .3, 0, 19, 7).cyl(10, 1.6, 2, 2.4, 0, 27, 7, 6).ball(10, 1.4, 0, 4, 7); return k.geo(); },
  bass() { const k = new Kit(), s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(9, 0, 11, 8, 8.5, 12.5); s.bezierCurveTo(6, 16, 5.4, 17, 6, 20); s.bezierCurveTo(8, 26, 4.5, 29.5, 1.4, 31); s.lineTo(-1.4, 31); s.bezierCurveTo(-4.5, 29.5, -8, 26, -6, 20); s.bezierCurveTo(-5.4, 17, -6, 16, -8.5, 12.5); s.bezierCurveTo(-11, 8, -9, 0, 0, 0);
    k.add(new THREE.ExtrudeGeometry(s, { depth: 5, bevelEnabled: true, bevelSize: .7, bevelThickness: .7, bevelSegments: 3, curveSegments: 14 }), 1, 0, 0, -2.5); k.box(4, 1.7, 40, .9, 0, 38, 3.8).box(1, 2, 26, 1.6, 0, 42, 2.4).ball(1, 1.7, 0, 56.5, 2.2, 1, 1, .7).box(3, 5, 1, 1.2, 0, 12, 4.2);
    for (const i of [-1, 1]) { k.sweep(5, [[i * 4.3, 16.5, 3.4], [i * 3.4, 16, 3.4], [i * 3.7, 13, 3.4], [i * 4.6, 10, 3.4], [i * 4, 8.8, 3.4]], () => .27, 16, 6); for (const y of [50, 53]) k.cyl(0, .4, .4, 3.4, i * 2.2, y, 2.2, 8, 0, Math.PI / 2); } for (let i = 0; i < 4; i++) k.box(0, .12, 46, .12, -.6 + i * .4, 33, 4.6); return k.geo(); },
  drum() { const k = new Kit(); let y = 0; for (const [r, h, m] of [[9.5, 11, 6], [7.4, 8, 3], [6, 6.5, 6], [4.4, 5, 3]]) { k.cyl(m, r, r, h, 0, y + h / 2, 0, 40).ring(0, r + .15, .42, 0, y + .5, 0).ring(0, r + .15, .42, 0, y + h - .4, 0).cyl(3, r - .2, r - .2, .3, 0, y + h, 0, 40); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; k.box(0, .45, h * .6, .45, Math.cos(a) * (r + .3), y + h / 2, Math.sin(a) * (r + .3), -a); } y += h + .35; }
    k.cyl(0, .22, .22, 9, 0, y + 4, 0, 8).lathe(0, [[0, .9], [.9, .8], [1.4, .3], [8.5, -.5], [8.6, -.6], [1.4, .15], [0, .5]], 0, y + 7.4, 0, .16, .1, 40); return k.geo(); },
  sax() { const k = new Kit(); k.sweep(0, [[-6.5, 33.5], [-4.6, 35.4], [-2, 35.2], [-.6, 32.6], [0, 26], [.6, 15], [1.2, 7], [2.8, 2.2], [6, 1.2], [8.6, 3.6], [9.4, 9], [10.2, 15], [11.4, 20]], t => t < .22 ? .45 + t : .7 + 1.5 * t + 4.6 * Math.pow(Math.max(0, (t - .72) / .28), 3.4), 90, 26);
    k.cyl(4, .55, .4, 3, -7.4, 32.4, 0, 10, 0, -.9); for (let i = 0; i < 9; i++) { k.cyl(3, .85, .85, .5, .2 + i * .1, 28 - i * 2.4, 1.6 + i * .09, 16, Math.PI / 2).cyl(0, 1.05, 1.05, .3, .2 + i * .1, 28 - i * 2.4, 1.35 + i * .09, 16, Math.PI / 2); } k.box(0, .3, 24, .3, 1.5, 18, 1.7).cyl(5, 4.3, 4.3, .3, 11.1, 18.6, 0, 26, 0, -.18).box(2, 10, 6, 10, 3, -2, 0); return k.geo(); },
  clar() { const k = new Kit(); k.lathe(4, [[4.2, 0], [3, 2], [2, 6], [1.7, 14], [1.6, 44], [1.3, 46], [.9, 50], [.5, 52]], 0, 0, 0).ring(0, 4.2, .3, 0, .4, 0).ring(0, 1.85, .28, 0, 15, 0).ring(0, 1.8, .28, 0, 30, 0).ring(0, 1.75, .28, 0, 44, 0); for (let i = 0; i < 11; i++) for (const a of [.4, 1.9]) k.cyl(i % 3 ? 0 : 5, .6, .6, .5, Math.cos(a) * 1.9, 8 + i * 3.2, Math.sin(a) * 1.9, 12, Math.PI / 2); k.box(0, .25, 32, .25, 1.4, 24, 1.6); return k.geo(); },
  horn() { const k = new Kit(); k.lathe(0, BELL(7.5, 19, .75), 0, 25, 0).lathe(0, BELL(7.3, 18.8, .6).map(q => [q[0] - .12, q[1]]), 0, 25.1, 0).cyl(5, 3.4, .8, .4, 0, 40.5, 0, 24); k.sweep(0, [[0, 25.5], [0, 14], [0, 5], [2.6, 1.6], [5.2, 5], [5.2, 16], [5.2, 24], [3.4, 27.5], [1.6, 24]], () => .75, 60, 14);
    for (let i = 0; i < 3; i++) k.cyl(0, 1.15, 1.15, 13, -2 - i * .02, 11, -2.6 + i * 2.6, 18).cyl(3, .8, .8, 1.6, -2, 18.6, -2.6 + i * 2.6, 14).ring(0, 1.2, .2, -2, 16, -2.6 + i * 2.6).ring(0, 1.2, .2, -2, 6, -2.6 + i * 2.6); k.box(2, 9, 5, 9, .8, -.5, 0); return k.geo(); },
  harp() { const k = new Kit(); k.cyl(0, .9, 1.2, 44, -9, 22, 0, 16).lathe(0, [[1.2, 0], [2, .8], [1.1, 2], [1.8, 3.4], [.2, 4.6]], -9, 43, 0).sweep(0, [[-9, 43], [-5, 45.5], [0, 41], [5, 37.5], [9.5, 40], [11, 37]], t => 1 - t * .25, 40, 12).sweep(1, [[11, 38, 0], [8, 26, 0], [2, 10, 0], [-4, 2, 0], [-9, .5, 0]], t => .7 + t * 1.5, 40, 14);
    for (let i = 0; i < 20; i++) { const t = i / 19, x = -7.6 + t * 16.6, top = 44.5 - 7 * t - Math.sin(t * 3.14) * 1.6, bot = 2 + Math.pow(t, 1.35) * 27; k.box(5, .13, top - bot, .13, x, (top + bot) / 2, 0); } k.box(2, 14, 4, 7, -5, -1, 0); return k.geo(); } };
const VERT = inst => COMMON + `
attribute float mat; ${inst ? 'attribute vec4 iA; attribute vec4 iB; uniform float uRise,uIdx;' : 'uniform float uSwing; attribute vec3 col; varying vec3 vC;'}
varying vec3 vN,vP,vO; varying float vM,vS,vI;
void main(){ vec3 p=position,n=normal; vM=mat; vO=p; ${inst ? `
 float s=iA.w; vS=iB.y; vI=uIdx;
 if(mat>9.5){ float a=sin(uPh*3.14159+iB.y*3.)*.3; float c=cos(a),z=sin(a); p.y-=4.; p.xy=mat2(c,-z,z,c)*p.xy; p.y+=4.; }
 p*=vec3(s,s*iB.z,s); vO*=vec3(s,s*iB.z,s); float c=cos(iB.x),z=sin(iB.x); mat2 R=mat2(c,-z,z,c); p.xz=R*p.xz; n.xz=R*n.xz;
 float r=clamp(uRise*1.7-iB.y*.7,0.,1.); r=1.-pow(1.-r,3.); 
 p.y=p.y*(1.+uBeat*.012*uLv[int(uIdx)])-(1.-r)*75.*s+iA.y; p.x+=mod(iA.x-uCam.x+${WRAP / 2}.,${WRAP}.)-${WRAP / 2}.+uCam.x; p.z+=iA.z;
 vP=p; vN=n; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);` : `
 vC=col; vS=.5; vI=0.; vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; vN=mat3(modelMatrix)*n; gl_Position=projectionMatrix*viewMatrix*w;`} }`;
const FRAG = COMMON + `
uniform float uGlow,uFog; varying vec3 vN,vP,vO; varying float vM,vS,vI;
#ifdef HERO
varying vec3 vC;
#endif
void main(){ vec3 n=normalize(vN), v=normalize(uCam-vP); if(dot(n,v)<0.) n=-n; vec3 L=uSunD; float d=length(uCam-vP);
 float lit=max(dot(n,L),0.), back=pow(1.-max(dot(n,v),0.),3.); vec3 amb=mix(uCs*.55,uMid*.75+uZen*.4,n.y*.5+.5); vec3 key=uSunC*1.25; vec3 e=vec3(0.),c; float lv=uLv[int(vI)]; int m=int(vM+.5);
 vec3 r=reflect(-v,n);
 if(m==0||m==10){ vec3 b=vec3(1.,.60,.21); vec3 env=sky(vec3(r.x,abs(r.y),r.z)); float band=smoothstep(.35,.5,ns(r.xy*3.5+r.z*2.)); c=b*(env*(.55+.75*band)+key*pow(max(dot(r,L),0.),14.)*1.8+amb*.3); e=b*lv*uBeat*.25; }
 else if(m==1){ float g=fb(vec2(vO.x*1.1,vO.y*.13+vS*9.)); vec3 b=mix(vec3(.36,.075,.02),vec3(.72,.22,.05),g); c=b*(amb+key*lit)+key*pow(max(dot(r,L),0.),24.)*.35; }
 else if(m==2){ vec3 b=mix(vec3(.05,.12,.14),uCs*.5,.45); c=b*(amb*1.2+key*lit*.8); float u=abs(n.x)>.6?vO.z:vO.x; vec2 q=vec2(u/1.25,vO.y/1.75),i=floor(q),f=fract(q); if(abs(n.y)<.6){ float on=h1(i+vS*71.); float w=smoothstep(.16,.22,f.x)*smoothstep(.84,.78,f.x)*smoothstep(.14,.2,f.y)*smoothstep(.86,.8,f.y); float tw=step(.52,on); vec3 wc=mix(vec3(1.,.52,.17),vec3(1.,.83,.5),fract(on*7.)); e=wc*w*tw*uWin*(.75+.5*lv+uBeat*.5*step(.82,on)); c*=1.-w*.5; } }
 else if(m==3){ c=vec3(.88,.80,.66)*(amb+key*lit*.8); }
 else if(m==4){ c=vec3(.012,.012,.014)*(amb+key*lit)+sky(vec3(r.x,abs(r.y),r.z))*.22+key*pow(max(dot(r,L),0.),40.); }
 else if(m==5){ c=vec3(0.); e=mix(vec3(1.,.72,.34),uLampC,.5)*(.8+1.1*lv+.5*uBeat*lv+uGlow*2.2); }
 else if(m==6){ float sp=pow(h1(floor(vO.xy*9.)+floor(vO.z*9.)),18.); c=vec3(.55,.02,.025)*(amb*1.3+key*lit)+key*pow(max(dot(r,L),0.),18.)*.5+sp*uSunC*.5; }
 else if(m==7){ c=vec3(1.,.95,.86)*(amb*.55+key*lit*.6+vec3(.46,.40,.32)); }
 else if(m==8){ c=vec3(.86,.03,.035)*(amb*.9+key*lit*.7+.3); }
#ifdef HERO
 else if(m==11){ c=vC*(amb*.5+key*lit*.75+vec3(.62,.56,.48))+key*pow(max(dot(r,L),0.),22.)*.06; }
#endif
 else { c=vec3(.34,.14,.07)*(amb+key*lit+.15); }
 c+=back*mix(uHor,uSunC,.4)*(m>=7?.55:.28);
 vec3 fd=-v; vec3 fc=mix(sky(normalize(vec3(fd.x,max(fd.y,.0)*.55+.05,fd.z))),uMid,.38)*.9; float f=(1.-exp(-pow(d*.0044,1.6)))*min(1.,uFog*2.); float low=smoothstep(12.,-5.,vP.y+fb(vP.xz*.05+uT*.03)*9.)*uFog;
 c=mix(c+e,fc+e*.25,f); c=mix(c,mix(uCs,uCl,.45)*(.85+.15*n.y),low*.93); gl_FragColor=vec4(c,1.); }`;
class World {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); r.setClearColor(0); r.autoClear = false;
    this.gl2 = r.capabilities.isWebGL2; this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(48, 1, .5, 1400); this.time = 0; this.q = 1;
    const v = () => ({ value: new V3() }), f = x => ({ value: x }); const S = SKIES.blue;
    this.U = { uZen: v(), uMid: v(), uHor: v(), uSunC: v(), uCl: v(), uCs: v(), uSunD: v(), uCam: v(), uLampC: v(), uT: f(0), uBeat: f(0), uPh: f(0), uWin: f(1), uStars: f(1), uAur: f(0), uLv: { value: [0, 0, 0, 0, 0] } };
    this.skyKey = null; this.setSky('blue', 1); this.rise = [1, 0, 0, 0]; this.riseWant = [1, 0, 0, 0]; this.camP = new V3(); this.look = new V3(); this.yaw = .3; this.kick = 0; this.sway = 0;
    this.sky(); this.city(); this.clouds(); this.props(); this.hero(); this.sparks(); this.post(); this.resize();
  }
  mat(vs, fs, u, o) { return new THREE.ShaderMaterial(Object.assign({ vertexShader: vs, fragmentShader: fs, uniforms: Object.assign({}, this.U, u) }, o)); }
  setSky(k, a) { const S = SKIES[k], U = this.U; this.skyTo = S; const m = (u, h) => U[u].value.lerp(lin(h), a); m('uZen', S.zen); m('uMid', S.mid); m('uHor', S.hor); m('uSunC', S.sun); m('uCl', S.cl); m('uCs', S.cs); m('uLampC', S.lamp); U.uSunD.value.lerp(new V3(...S.dir).normalize(), a).normalize(); for (const [u, x] of [['uStars', S.stars], ['uAur', S.aur], ['uWin', S.win]]) U[u].value += (x - U[u].value) * a; }
  sky() {
    const m = this.mat(`varying vec3 vD; void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`, COMMON + `uniform float uStars,uAur; varying vec3 vD;
    void main(){ vec3 d=normalize(vD),c=sky(d); vec3 z=uSunD,x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x); vec2 q=vec2(dot(d,x),dot(d,y)); float R=.205,l=length(q)/R; float a=atan(q.y,q.x);
     float ray=smoothstep(.44,.5,abs(fract(a*28./6.28318+uT*.012)-.5)*1.02); float front=step(0.,dot(d,z)); c+=uSunC*ray*.10*front*(1.+uLv[2]*1.2)*smoothstep(1.,1.35,l)*exp(-(l-1.)*.42);
     vec2 sp=vec2(atan(d.x,-d.z)*60.,d.y*70.); float st=h1(floor(sp)); vec2 fr=fract(sp)-.5; c+=step(.965,st)*smoothstep(.16,0.,length(fr))*uStars*smoothstep(.1,.45,d.y)*(1.2+.8*sin(uT*2.+st*90.))*vec3(1.,.93,.8);
     if(uAur>.01){ float ax=d.x/(d.y+.25),n=fb(vec2(ax*2.2+uT*.05,uT*.03)); float b=exp(-pow((d.y-.24-n*.38)*7.,2.))+.6*exp(-pow((d.y-.42-n*.25)*8.,2.)); c+=uAur*b*(.35+.65*ns(vec2(ax*26.,uT*.4)))*mix(vec3(.12,.85,.55),vec3(.75,.95,.55),n)*(.4+.5*uLv[3]); }
     if(l<1.&&front>.5){ float gr=.5+.5*sin(l*88.); float hammer=ns(q*150.); float an=pow(abs(cos(a-.7)),5.)*.55+pow(abs(cos(a+.95)),12.)*.35; vec3 b=uSunC*mix(.78,1.08,gr*.35+hammer*.3)+uSunC*an*.5*smoothstep(.1,.5,l); float bell=smoothstep(.27,.24,l); b=mix(b,uSunC*(1.02+.35*dot(normalize(q+1e-5),vec2(.6,.6))),bell*.8); b*=1.-.3*smoothstep(.02,.0,abs(l-.27)); b+=uSunC*uBeat*uLv[2]*.35; b=mix(uSunC*.55,b,smoothstep(.018,.03,l)); c=mix(c,b,smoothstep(1.,.985,l)*.96); }
     else c+=uSunC*front*exp(-(l-1.)*2.6)*.32;
     vec2 cp=d.xz/(d.y+.16); float cl=fb(cp*vec2(.9,2.2)+vec2(uT*.012,0.)); cl=smoothstep(.52,.8,cl)*smoothstep(.03,.16,d.y)*smoothstep(.75,.3,d.y); c=mix(c,mix(uMid,uCl,.62)*(1.+.3*pow(max(dot(d,uSunD),0.),6.)),cl*.55); gl_FragColor=vec4(c,1.); }`, {}, { side: THREE.BackSide, depthWrite: false, depthTest: false });
    const s = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), m); s.frustumCulled = false; s.renderOrder = -10; this.scene.add(s);
  }
  place(geo, list, idx, rise) {
    const g = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'mat']) g.setAttribute(k, geo.attributes[k]); const A = [], B = []; for (const o of list) { A.push(o.x, o.y || 0, o.z, o.s); B.push(o.r, o.k, o.h || 1, 0); }
    g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(new Float32Array(B), 4)); g.instanceCount = list.length;
    const u = { uRise: { value: rise }, uIdx: { value: idx }, uGlow: { value: 0 }, uFog: { value: 1 } }, m = new THREE.Mesh(g, this.mat(VERT(true), FRAG, u, { side: THREE.DoubleSide })); m.frustumCulled = false; this.scene.add(m); this.sets.push({ u, idx }); return m;
  }
  city() {
    this.sets = []; const R = rng(42), row = (n, z0, z1, s0, s1, rot, h) => Array.from({ length: n }, (_, i) => ({ x: (i + R() * .7) * WRAP / n, z: z0 + (z1 - z0) * R(), s: s0 + (s1 - s0) * R(), r: rot == null ? R() * 6.28 : rot + (R() - .5) * .7, k: R(), h: h ? h[0] + (h[1] - h[0]) * R() : 1 }));
    const T = MODELS; const C = this.place.bind(this);
    C(T.tower(), row(9, -105, -150, .7, 1, null, [.6, .95]).concat(row(22, -190, -270, .9, 1.3, null, [.6, 1]), row(40, -300, -430, 1.2, 1.9, null, [.45, .95])), 0, 1);
    C(T.metro(), row(5, -80, -150, .8, 1.2, .2), 0, 1); C(T.bass(), row(3, -78, -110, .75, .9, .1), 0, 1); C(T.drum(), row(6, -62, -130, .7, 1.1), 0, 1);
    C(T.sax(), row(4, -64, -84, .85, 1.05, .2).concat(row(5, -130, -190, 1.3, 1.8, .2)), 1, 0); C(T.clar(), row(7, -70, -150, .6, .9), 1, 0);
    C(T.horn(), row(5, -62, -92, .8, 1, .3).concat(row(6, -130, -210, 1.3, 1.8, .3)), 2, 0);
    C(T.harp(), row(4, -70, -96, .8, 1, .25).concat(row(4, -140, -200, 1.3, 1.7, .25)), 3, 0); C(T.bass(), row(4, -130, -200, 1, 1.3, -.2), 3, 0);
    // searchlights from the trumpet bells
    const L = row(12, -92, -200, 1, 1.6), g = new THREE.InstancedBufferGeometry(), b = new THREE.CylinderGeometry(15, 1.6, 190, 20, 1, true); b.translate(0, 95, 0); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv); g.setAttribute('normal', b.attributes.normal); g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(o => [o.x, 18, o.z, o.k])), 4)); g.instanceCount = 12;
    this.beamU = { uOn: { value: 0 } }; const m = new THREE.Mesh(g, this.mat(COMMON + `attribute vec4 iA; varying vec2 vU; varying vec3 vN,vP; varying float vK; void main(){ vec3 p=position; float a=sin(uT*.5+iA.w*20.)*.42,c=cos(a),s=sin(a); p.xy=mat2(c,-s,s,c)*p.xy; float b=sin(uT*.37+iA.w*9.)*.25; p.yz=mat2(cos(b),-sin(b),sin(b),cos(b))*p.yz; p.x+=mod(iA.x-uCam.x+${WRAP / 2}.,${WRAP}.)-${WRAP / 2}.+uCam.x; p.y+=iA.y; p.z+=iA.z; vU=uv; vP=p; vN=normal; vK=iA.w; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`, COMMON + `uniform float uOn; varying vec2 vU; varying vec3 vN,vP; varying float vK; void main(){ float e=pow(abs(dot(normalize(vN),normalize(uCam-vP))),2.2); float a=e*pow(1.-vU.y,1.6)*uOn*(.16+.3*uLv[2]); gl_FragColor=vec4(mix(uSunC,vec3(1.,.8,.5),.4)*a,1.); }`, this.beamU, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = 5; this.scene.add(m);
    // the piano-key viaduct
    const kw = 2.375, N = 320, W = new Kit().box(3, 2.2, 1.3, 15, 0, 0, 0).geo(), Bk = new Kit().box(4, 1.35, 1.6, 9, 0, 1.2, -3).geo(), wh = [], bl = []; for (let i = 0; i < N; i++) { wh.push(i * kw, 0); if ([0, 1, 3, 4, 5].includes(i % 7)) bl.push(i * kw + kw / 2, 1); }
    this.keyU = { uGlow: { value: 0 }, uFog: { value: .45 }, uPx: { value: 0 }, uHit: { value: 0 }, uHx: { value: 0 } };
    const kv = COMMON + `attribute float mat; attribute vec2 iK; uniform float uPx,uHit,uHx; varying vec3 vN,vP,vO; varying float vM,vS,vI; void main(){ vec3 p=position; float x=mod(iK.x-uCam.x+${WRAP / 2}.,${WRAP}.)-${WRAP / 2}.+uCam.x; float dn=exp(-pow((x-uPx)/2.6,2.))+uHit*exp(-pow((abs(x-uHx)-(1.-uHit)*46.)/4.,2.)); float a=-dn*.11; float zz=p.z+7.5; p.y+=zz*a; p.x+=x; p.y+=6.4+sin(x*.012)*2.; p.z=p.z-31.; vM=mat; if(dn>.35&&mat<3.5) vM=5.; vO=p; vS=.5; vI=0.; vP=p; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
    for (const [geo, l] of [[W, wh], [Bk, bl]]) { const g = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'mat']) g.setAttribute(k, geo.attributes[k]); g.setAttribute('iK', new THREE.InstancedBufferAttribute(new Float32Array(l), 2)); g.instanceCount = l.length / 2; const m = new THREE.Mesh(g, this.mat(kv, FRAG, this.keyU)); m.frustumCulled = false; this.scene.add(m); }
    const arch = new Kit(), s = new THREE.Shape(); s.moveTo(-19, 0); s.lineTo(19, 0); s.lineTo(19, -26); s.lineTo(16.8, -26); s.lineTo(16.8, -18); s.absarc(0, -18.6, 16.8, 0, Math.PI, false); s.lineTo(-16.5, -26); s.lineTo(-19, -26); arch.add(new THREE.ExtrudeGeometry(s, { depth: 11, bevelEnabled: false, curveSegments: 20 }), 4, 0, 5.2, -36.5).box(0, 38, .7, .6, 0, 4.2, -25.2);
    this.place(arch.geo(), Array.from({ length: 20 }, (_, i) => ({ x: i * 38, z: 0, s: 1, r: 0, k: 0 })), 0, 1);
  }
  clouds() {
    const g = new THREE.PlaneGeometry(1500, 640, 150, 80); g.rotateX(-Math.PI / 2); g.translate(0, 0, -240);
    const m = new THREE.Mesh(g, this.mat(COMMON + `varying vec3 vP; varying float vH; void main(){ vec3 p=position; p.x+=floor(uCam.x/10.)*10.; vec2 q=p.xz*.028; float h=fb(q+vec2(uT*.02,0.)); vH=h; p.y=(h-.55)*15.+sin(p.x*.02+uT*.3)*.7; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`, COMMON + `varying vec3 vP; varying float vH; void main(){ vec2 q=vP.xz*.028+vec2(uT*.02,0.); float e=.09; float h=fb(q*1.)+.35*fb(q*4.1),hx=fb((q+vec2(e,0.)))+.35*fb((q+vec2(e,0.))*4.1),hz=fb((q+vec2(0.,e)))+.35*fb((q+vec2(0.,e))*4.1); vec3 n=normalize(vec3(h-hx,.17,h-hz)); float l=clamp(dot(n,normalize(uSunD+vec3(0.,.12,0.)))*.9+.28,0.,1.); vec3 c=mix(uCs,uCl,smoothstep(.12,.95,l*.75+(vH-.35)*.7)); vec3 v=normalize(vP-uCam); c+=uSunC*pow(max(dot(normalize(vec3(v.x,0.02,v.z)),normalize(vec3(uSunD.x,0.,uSunD.z))),0.),22.)*.45*l; float w=0.; c+=vec3(1.,.55,.2)*.10*uWin*smoothstep(.62,.4,vH)*(1.+uBeat*uLv[0]); float d=length(vP-uCam); c=mix(c,sky(normalize(vec3(v.x,.015,v.z))),1.-exp(-pow(d*.0044,1.6))); gl_FragColor=vec4(c,1.); }`)); m.frustumCulled = false; this.scene.add(m);
  }
  pool(geo, n, o) { const m = new THREE.InstancedMesh(geo, this.mat(COMMON + `attribute float mat; varying vec3 vN,vP,vO; varying float vM,vS,vI; void main(){ vec4 w=instanceMatrix*vec4(position,1.); vP=w.xyz; vN=mat3(instanceMatrix)*normal; vO=position; vM=mat; vS=.5; vI=0.; gl_Position=projectionMatrix*viewMatrix*w; }`, FRAG, { uGlow: { value: o || 0 }, uFog: { value: 0 } }), n); m.frustumCulled = false; m.count = 0; this.scene.add(m); return m; }
  props() {
    const P = Math.PI; let k = new Kit(); k.ball(5, 1.05, 0, 0, 0).cyl(0, .5, .85, .5, 0, 1.05, 0, 16).cyl(0, .12, .12, 1.2, 0, 1.8, 0, 8).ring(0, 1.12, .07, 0, 0, 0).ring(0, 1.12, .07, 0, 0, 0, 0, 0).ring(0, 1.12, .07, 0, 0, 0, 0, P / 2).lathe(0, [[.5, 0], [.3, -.3], [.05, -.9]], 0, -1, 0).box(0, .05, 90, .05, 0, 47, 0);
    this.pLamp = this.pool(k.geo(), 40, .35);
    k = new Kit(); k.ball(5, .42, -.12, 0, 0, 1.25, .85, .7).box(0, .13, 1.5, .13, .32, .72, 0).box(0, .5, .16, .13, .52, 1.35, 0, 0, -.45); this.pNote = this.pool(k.geo(), 260, .02);
    k = new Kit(); k.lathe(0, [[0, .75], [.8, .62], [1.1, .22], [4.2, -.3], [4.25, -.4], [1.1, .1], [0, .4]], 0, 0, 0, 0, 0, 44).cyl(0, .13, .13, 16, 0, -8, 0, 8).ball(8, .3, 0, .95, 0); this.pCym = this.pool(k.geo(), 24);
    k = new Kit(); k.lathe(0, BELL(3.6, 9, .4), 0, -8.4, 0, 0, 0).cyl(5, 1.5, .4, .3, 0, -1.8, 0, 20).ring(0, 3.95, .16, 0, .6, 0); k.sweep(0, [[0, -8], [0, -13], [1.6, -15.5], [3.2, -13], [3.2, -8]], () => .4, 30, 10); this.pHorn = this.pool(k.geo(), 8);
    k = new Kit(); k.ball(4, .85, 0, 0, 0); const R = rng(3); for (let i = 0; i < 22; i++) { const y = 1 - 2 * (i + .5) / 22, a = i * 2.4, r = Math.sqrt(1 - y * y), d = new V3(Math.cos(a) * r, y, Math.sin(a) * r), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d)), g = new THREE.ConeGeometry(.24, 1.3 + R() * .6, 5); k.add(g, i % 3 ? 4 : 8, d.x * 1.3, d.y * 1.3, d.z * 1.3, e.x, e.y, e.z); } this.pSour = this.pool(k.geo(), 14, 0);
    k = new Kit(); k.lathe(0, [[13, 0], [13.4, 1.6], [15, 3.4], [19, 4.8], [19.3, 4.6], [15.6, 2.6], [14.2, 1], [14, -3], [13, -3], [13, 0]], 0, 0, 0, 0, -P / 2, 72); for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * P; k.ball(5, .5, 3, Math.cos(a) * 16, Math.sin(a) * 16); } this.pGate = this.pool(k.geo(), 3, .2);
    const q = new THREE.PlaneGeometry(1, 1); this.ringU = { uR: { value: 0 }, uA: { value: 0 }, uC: { value: new V3(1, .85, .5) } };
    this.ring = new THREE.Mesh(q, this.mat(`varying vec2 vU; void main(){ vU=uv*2.-1.; vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.); p.xy+=position.xy*11.; gl_Position=projectionMatrix*p; }`, `uniform float uR,uA; uniform vec3 uC; varying vec2 vU; void main(){ float l=length(vU)*5.5; float a=smoothstep(.13,.04,abs(l-1.75)); float R=1.75+(1.-uR)*3.4; a+=smoothstep(.1,.03,abs(l-R))*smoothstep(0.,.5,uR); gl_FragColor=vec4(uC*a*uA*1.7,1.); }`, this.ringU, { transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false })); this.ring.renderOrder = 20; this.scene.add(this.ring);
  }
  strip(n, u, fs, o) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3).setUsage(THREE.DynamicDrawUsage)); const uv = new Float32Array(n * 4), I = []; for (let i = 0; i < n; i++) { uv.set([i / (n - 1), 0, i / (n - 1), 1], i * 4); if (i < n - 1) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(I); const m = new THREE.Mesh(g, this.mat(`varying vec2 vU; varying vec3 vP; void main(){ vU=uv; vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`, COMMON + `varying vec2 vU; varying vec3 vP; ${fs}`, u || {}, Object.assign({ side: THREE.DoubleSide }, o))); m.frustumCulled = false; m.n = n; this.scene.add(m); return m; }
  setStrip(m, pts, wid) { const a = m.geometry.attributes.position.array, n = m.n; for (let i = 0; i < n; i++) { const p = pts[Math.min(i, pts.length - 1)], q = pts[Math.min(i + 1, pts.length - 1)], o = pts[Math.max(0, Math.min(i - 1, pts.length - 1))]; let dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, w = wid(i / (n - 1)); a.set([p[0] - dy / l * w, p[1] + dx / l * w, p[2] || 0, p[0] + dy / l * w, p[1] - dx / l * w, p[2] || 0], i * 6); } m.geometry.attributes.position.needsUpdate = true; }
  hero() {
    this.heroG = new THREE.Group(); this.body = new THREE.Group(); this.twist = new THREE.Group(); this.twist.rotation.y = -.55; this.heroG.add(this.body); this.body.add(this.twist); this.scene.add(this.heroG); this.setGuard(CREW[0]);
    this.rope = this.strip(18, {}, `void main(){ gl_FragColor=vec4(mix(vec3(1.,.06,.05),vec3(1.,.5,.3),.35+.65*pow(sin(vU.x*22.-uT*12.)*.5+.5,3.))*(.8+.6*uBeat),1.); }`);
    this.scarf = this.strip(18, {}, `void main(){ vec3 c=vec3(.95,.035,.03)*(.55+.75*vU.y); c*=1.+.25*sin(vU.x*24.); if(vU.x>.9) c=vec3(1.,.78,.4); gl_FragColor=vec4(c,1.); }`); this.sc = Array.from({ length: 18 }, () => [0, 0, 0, 0]);
    this.trU = { uA: { value: 0 }, uGold: { value: 0 } }; this.trail = this.strip(60, this.trU, `uniform float uA,uGold; void main(){ float e=1.-abs(vU.y*2.-1.); vec3 c=mix(uSunC*.7,vec3(1.,.62,.16)*1.6,uGold); float st=.5+.5*sin(vU.y*30.); gl_FragColor=vec4(c*pow(1.-vU.x,1.5)*e*mix(1.,st,uGold*.7)*uA,1.); }`, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); this.tr = []; this.spin = 0; this.lean = 0;
  }
  setGuard(G) { // swaps in a different member of the crew
    const old = []; this.twist.traverse(o => { if (o.geometry) old.push(o); }); for (const o of old) { o.geometry.dispose(); o.material.dispose(); } while (this.twist.children.length) this.twist.remove(this.twist.children[0]);
    const make = k => { const g = k.geo(); if (!g.attributes.col) g.setAttribute('col', new THREE.Float32BufferAttribute(new Float32Array(k.p.length), 3)); const m = new THREE.Mesh(g, this.mat(VERT(false), FRAG, { uSwing: { value: 0 }, uGlow: { value: 0 }, uFog: { value: 0 } }, { side: THREE.DoubleSide, defines: { HERO: 1 } })); m.frustumCulled = false; return m; };
    const duo = (G.ex || '').includes('duo'), who = duo ? CREW.find(c => c.id === 'belbo') : G, b = buildGuard(who, make), HS = 1.32; Object.assign(this, { torso: b.torso, head: b.head, armA: b.armA, armB: b.armB, legA: b.legA, legB: b.legB }); this.guard = G; this.hs = b.scale;
    b.head.position.y = .84; b.head.rotation.y = -.72; b.head.scale.setScalar(HS); b.armA.position.set(0, .47, -b.armZ); b.armB.position.set(0, .47, b.armZ); b.legA.position.set(0, -.68, b.legZ); b.legB.position.set(0, -.68, -b.legZ); this.twist.add(b.torso, b.head, b.armA, b.armB, b.legA, b.legB);
    if (duo) { // Ballstrum always rides on Monteztrum's shoulders
      const r = buildGuard(CREW.find(c => c.id === 'ballstrum'), make), g = this.rider = new THREE.Group(); g.position.set(-.34, 2.1, 0); g.scale.setScalar(.8); r.head.position.y = .84; r.head.rotation.y = -.72; r.head.scale.setScalar(HS); r.armA.position.set(0, .47, r.armZ); r.armA.rotation.set(-.6, 0, 2.9); r.armB.position.set(0, .47, -r.armZ); r.armB.rotation.set(.5, 0, 2.3); r.legA.position.set(0, -.66, .42); r.legB.position.set(0, -.66, -.42); r.legA.rotation.z = r.legB.rotation.z = .75; g.add(r.torso, r.head, r.armA, r.armB, r.legA, r.legB); this.twist.add(g);
    } else this.rider = null; this.heroG.scale.setScalar(this.hs);
  }
  sparks() {
    const N = this.N = 900, g = new THREE.BufferGeometry(); this.sp = { p: new Float32Array(N * 3), v: new Float32Array(N * 3), c: new Float32Array(N * 3), l: new Float32Array(N), i: 0, g: new Float32Array(N) }; for (const [k, a, n] of [['position', this.sp.p, 3], ['col', this.sp.c, 3], ['life', this.sp.l, 1]]) g.setAttribute(k, new THREE.BufferAttribute(a, n).setUsage(THREE.DynamicDrawUsage));
    this.spU = { uS: { value: 800 } }; const m = this.spark = new THREE.Points(g, this.mat(`attribute vec3 col; attribute float life; uniform float uS; varying vec3 vC; varying float vL; void main(){ vC=col; vL=life; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=life<=0.?0.:min(60.,uS*.42*min(1.,life*1.6)/-p.z); }`, `varying vec3 vC; varying float vL; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=length(q); float a=smoothstep(1.,0.,d); a=a*a+.8*max(0.,1.-abs(q.x*q.y)*40.)*max(0.,1.-d); gl_FragColor=vec4(vC*a*min(1.,vL*2.),1.); }`, this.spU, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 15; this.scene.add(m);
  }
  burst(x, y, n, sp, col, grav, z) { const S = this.sp, c = Array.isArray(col) ? col : [1, .7, .3]; for (let k = 0; k < n; k++) { const i = S.i = (S.i + 1) % this.N, a = Math.random() * 6.283, u = Math.random() * 2 - 1, r = Math.sqrt(1 - u * u), s = sp * (.3 + Math.random() * .9); S.p.set([x, y, z || 0], i * 3); S.v.set([Math.cos(a) * r * s, Math.sin(a) * r * s, u * s * .7], i * 3); const b = .6 + Math.random() * .9; S.c.set(c.map(q => q * b), i * 3); S.l[i] = .5 + Math.random() * .8; S.g[i] = grav == null ? 14 : grav; } }
  post() {
    const o = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType, format: THREE.RGBAFormat }; this.r.getContext().getExtension(this.gl2 ? 'EXT_color_buffer_float' : 'EXT_color_buffer_half_float');
    const RT = (d, ms) => { const C = ms && this.gl2 ? THREE.WebGLMultisampleRenderTarget : THREE.WebGLRenderTarget, t = new C(4, 4, Object.assign({ depthBuffer: !!d }, o)); if (ms && this.gl2) t.samples = 4; return t; };
    this.rt = RT(true, true); this.b = [RT(), RT(), RT(), RT()]; this.qs = new THREE.Scene(); this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.qs.add(this.quad);
    const vs = `varying vec2 vU; void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`, S = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 vU; uniform sampler2D tA,tB,tC; uniform vec2 uP; ' + fs, uniforms: Object.assign({ tA: { value: null }, tB: { value: null }, tC: { value: null }, uP: { value: new THREE.Vector2() } }, u), depthTest: false, depthWrite: false });
    this.mBright = S(`void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.); c+=min(texture2D(tA,vU+o*uP).rgb,vec3(6.)); } c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.82,1.7,l),1.); }`);
    this.mBlur = S(`void main(){ vec3 c=texture2D(tA,vU).rgb*.227; c+=(texture2D(tA,vU+uP*1.385).rgb+texture2D(tA,vU-uP*1.385).rgb)*.316; c+=(texture2D(tA,vU+uP*3.231).rgb+texture2D(tA,vU-uP*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }`);
    this.cU = { uB: { value: .7 }, uSpd: { value: 0 }, uT: { value: 0 }, uGold: { value: 0 }, uFade: { value: 0 }, uC: { value: new THREE.Vector2(.5, .5) } };
    this.mComp = S(`uniform float uB,uSpd,uT,uGold,uFade; uniform vec2 uC; float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);} void main(){ vec2 d=vU-uC; vec3 c=vec3(0.); float k=uSpd*.018*smoothstep(.12,.8,length(d)); for(int i=0;i<5;i++){ c+=texture2D(tA,vU-d*k*float(i)*.25).rgb; } c*=.2; vec3 b=texture2D(tB,vU).rgb*.55+texture2D(tC,vU).rgb*.75; c+=b*uB; float v=dot(vU-.5,vU-.5); c*=1.-v*.62; c+=uGold*vec3(.9,.42,.08)*smoothstep(.16,.62,v)*.55; c=1.-exp(-c*1.3); c=mix(c,c*c*(3.-2.*c),.55); float g=dot(c,vec3(.3,.6,.1)); c=mix(vec3(g),c,1.22); c=pow(max(c,0.),vec3(1./2.2)); c+=(h(vU*vec2(913.,517.)+fract(uT))-.5)*.028; c=mix(c,vec3(1.,.97,.9),uFade); gl_FragColor=vec4(c,1.); }`, this.cU);
  }
  pass(m, a, rt, x, y) { this.quad.material = m; m.uniforms.tA.value = a; m.uniforms.uP.value.set(x || 0, y || 0); this.r.setRenderTarget(rt); this.r.render(this.qs, this.qc); }
  resize() {
    const w = innerWidth || 800, h = innerHeight || 600, pr = Math.min(devicePixelRatio || 1, 2) * this.q; this.r.setPixelRatio(pr); this.r.setSize(w, h, false); const W = this.W = Math.max(2, Math.floor(w * pr)), H = this.H = Math.max(2, Math.floor(h * pr)); this.rt.setSize(W, H); this.b[0].setSize(W >> 2, H >> 2); this.b[1].setSize(W >> 2, H >> 2); this.b[2].setSize(W >> 4, H >> 4); this.b[3].setSize(W >> 4, H >> 4); this.cam.aspect = w / h; this.dist = Math.max(33, 37 / (.89 * this.cam.aspect)); this.cam.updateProjectionMatrix(); this.spU.uS.value = H;
  }
  fill(pool, list, f) { const D = this._d || (this._d = new THREE.Object3D()); let n = 0; const cx = this.camP.x; for (const o of list) { if (Math.abs(o.x - cx) > 110 || n >= pool.instanceMatrix.count) continue; D.position.set(o.x, o.y, 0); D.rotation.set(0, 0, 0); D.scale.setScalar(1); if (f && f(o, D) === false) continue; D.updateMatrix(); pool.setMatrixAt(n++, D.matrix); } pool.count = n; pool.instanceMatrix.needsUpdate = true; }
  draw(sim, dt, A) { // A: {beat, levels, tier, solo, title, target, calm}
    const U = this.U, p = sim.p, v = sim.v; this.time += dt; const T = this.time; U.uT.value = T; const fb = A.beat % 1; U.uBeat.value = Math.pow(1 - fb, 2.2); U.uPh.value = A.beat; for (let i = 0; i < 5; i++) U.uLv.value[i] = A.levels[i];
    this.setSky(MOVES[sim.move].key, 1 - Math.exp(-dt * .85));
    for (let i = 0; i < 4; i++) { const w = i <= A.tier ? 1 : 0; this.rise[i] += Math.max(-dt / 5, Math.min(dt / 3.2, w - this.rise[i])); } for (const s of this.sets) s.u.uRise.value = this.rise[s.idx]; this.beamU.uOn.value += ((this.rise[2]) * (sim.move === 3 ? .35 : 1) - this.beamU.uOn.value) * Math.min(1, dt * 2);
    // camera
    const big = sim.state === 'gate' || sim.state === 'finale', port = this.cam.aspect < 1, sp = Math.hypot(v.x, v.y); let yaw = big ? 1.12 : A.solo ? .62 : .33, dist = this.dist * (big ? 1.12 : A.solo ? .95 : 1), up = big ? 9 : 3.5; if (A.title) { yaw = .5; dist *= .84; } if (A.calm) yaw = .3; if (sim.state === 'finale') { yaw = 1.12 - Math.min(.55, sim.tm * .06); dist *= 1.1; }
    this.yaw += (yaw - this.yaw) * Math.min(1, dt * 1.1); this.dd = this.dd || dist; this.dd += (dist - this.dd) * Math.min(1, dt * 1.3); this.kick *= Math.exp(-dt * 5);
    const lx = p.x + (A.title ? (port ? 3 : -4) : port ? 4 : 9 + Math.min(5, v.x * .12)), ly = A.title && port ? p.y * .72 - 12 : Math.max(15, p.y * .72 + 7); const c = this.camP; if (!this.init || Math.abs(c.x - lx) > 90) { this.init = 1; this.lookX = lx; this.lookY = ly; } this.lookX += (lx - this.lookX) * Math.min(1, dt * 5.5); this.lookY += (ly - this.lookY) * Math.min(1, dt * 3.2);
    c.set(this.lookX - Math.sin(this.yaw) * this.dd, this.lookY + up + Math.sin(T * .3) * .6, Math.cos(this.yaw) * this.dd); if (!A.calm) { c.x += (Math.random() - .5) * this.kick; c.y += (Math.random() - .5) * this.kick; }
    this.cam.position.copy(c); this.look.set(this.lookX, this.lookY, 0); this.cam.up.set(A.calm ? 0 : -v.x * .0008 + (sim.w || 0) * .006, 1, 0); this.cam.lookAt(this.look); this.cam.fov += (48 + (A.calm ? 0 : Math.max(0, sp - 18) * .35) - this.cam.fov) * Math.min(1, dt * 3); this.cam.updateProjectionMatrix(); U.uCam.value.copy(c);
    // props
    const tg = A.target; this.fill(this.pLamp, sim.lamps, (o, D) => { const h = sim.lamp === o; D.scale.setScalar(o === tg || h ? 1.18 + U.uBeat.value * .14 : 1); D.rotation.y = T + o.ph; D.rotation.z = h ? -sim.th * .25 : Math.sin(T + o.ph) * .05; });
    this.fill(this.pNote, sim.notes, (o, D) => { if (o.got) { const k = (sim.t - o.got) * 4; if (k > 1) return false; D.position.y += k * 4; D.scale.setScalar(1.3 * (1 - k)); } else { D.position.y += Math.sin(T * 3 + o.x * .5) * .25; D.scale.setScalar(o.gold ? 1.35 : 1.05); } D.rotation.y = T * 2.2 + o.x * .2; });
    this.fill(this.pCym, sim.cyms, (o, D) => { o.hit *= Math.exp(-dt * 2.5); D.rotation.z = Math.sin(T * 26) * o.hit * .3 + .06; }); this.fill(this.pHorn, sim.horns, (o, D) => { D.rotation.z = -.42; D.scale.setScalar(1 + U.uBeat.value * .06); });
    this.fill(this.pSour, sim.sours, (o, D) => { if (o.hit) return false; D.position.y += Math.sin(sim.t * 1.6 + o.ph) * 1.6; D.rotation.set(T * .8, T, 0); D.scale.setScalar(.95 + .1 * Math.sin(T * 17)); }); this.fill(this.pGate, sim.gates, (o, D) => { D.position.y = 24 + Math.sin(T) * .5; D.rotation.x = T * .3; });
    this.ring.visible = !!tg && !A.title; if (tg) { this.ring.position.set(tg.x, tg.y, 0); this.ringU.uR.value = fb; this.ringU.uA.value += (1 - this.ringU.uA.value) * Math.min(1, dt * 10); } else this.ringU.uA.value = 0;
    this.keyU.uPx.value = p.x; this.keyU.uHit.value *= Math.exp(-dt * 1.7);
    // hero pose
    const sw = sim.state === 'swing' || sim.state === 'carry', want = sw && sim.lamp ? sim.th * .85 : 0; const H = this.heroG; H.position.set(p.x, p.y - 1.1, 0);
    if (sw) { this.spin *= Math.exp(-dt * 10); this.lean += (want - this.lean) * Math.min(1, dt * 16); } else { this.lean += (Math.max(-1.1, Math.min(.5, -.75 + v.y * .018)) - this.lean) * Math.min(1, dt * 5); if (sim.flip) { this.spin = this.spin || .01; this.spin += dt * 11; if (this.spin > 6.283) { this.spin = 0; sim.flip = 0; } } else this.spin *= Math.exp(-dt * 6); }
    this.body.rotation.z = this.lean - this.spin; const tuck = this.spin > .2 ? 1 : 0, Z = (m, a, k) => { m.rotation.z += (a - m.rotation.z) * Math.min(1, dt * (k || 12)); }; const kick = Math.max(-1, Math.min(1, (sim.w || 0) * .45)), wv = Math.sin(T * 5) * .12;
    if (sw) { Z(this.armA, 3.05); Z(this.armB, 1.2 + wv - kick * .8); Z(this.legA, .25 + kick * .9 + wv); Z(this.legB, -.35 + kick * .55); Z(this.head, -.25 * kick); } else { Z(this.armA, tuck ? 1.6 : 2.5 + wv); Z(this.armB, tuck ? 1.7 : -1.5 - wv); Z(this.legA, tuck ? 1.9 : .5 + wv); Z(this.legB, tuck ? 1.7 : -.75 - wv); Z(this.head, .3); }
    this.head.scale.y = 1.32 * (1 + U.uBeat.value * .05); if (this.rider) this.rider.rotation.z = Math.sin(T * 5) * .07 - (sim.w || 0) * .06;
    // ribbon, scarf, trail
    this.rope.visible = (sw || sim.state === 'carry') && !!sim.lamp; if (this.rope.visible) { const l = sim.lamp, up = [-Math.sin(this.lean), Math.cos(this.lean)], hx = p.x + up[0] * 1.5 * this.hs, hy = p.y - 1.1 + up[1] * 1.5 * this.hs, R = []; for (let i = 0; i < 18; i++) { const k = i / 17, dx = l.x - hx, dy = l.y - 1 - hy, w = Math.sin(k * 9 - T * 9) * .16 * Math.sin(k * 3.14); R.push([hx + dx * k + w, hy + dy * k, .45 * (1 - k)]); } this.setStrip(this.rope, R, k => .1 + .05 * Math.sin(k * 20 - T * 8)); }
    const S = this.sc, nx = p.x - Math.sin(this.body.rotation.z) * .72 * this.hs, ny = p.y - 1.1 + Math.cos(this.body.rotation.z) * .78 * this.hs; if (Math.abs(S[0][0] - nx) > 20) S.forEach(q => { q[0] = nx; q[1] = ny; q[2] = q[3] = 0; }); S[0][0] = nx; S[0][1] = ny; for (let i = 1; i < 18; i++) { const q = S[i], o = S[i - 1]; q[2] += (-v.x * .35 - q[2]) * Math.min(1, dt * 4); q[3] += (-3 + Math.sin(T * 8 - i * .7) * 9 - q[3]) * Math.min(1, dt * 5); q[0] += q[2] * dt; q[1] += q[3] * dt; const dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1, L = .33; if (d > L) { q[0] = o[0] + dx / d * L; q[1] = o[1] + dy / d * L; } } this.setStrip(this.scarf, S.map((q, i) => [q[0], q[1], -.1 + Math.sin(i * .6 - T * 6) * .12]), k => .24 + .12 * k);
    this.tr.unshift([p.x, p.y - .6, -.4]); if (this.tr.length > 60) this.tr.pop(); if (this.tr.length > 1 && Math.abs(this.tr[0][0] - this.tr[1][0]) > 20) this.tr = [this.tr[0], this.tr[0]]; this.setStrip(this.trail, this.tr, k => (A.solo ? 1.5 : .75) * (1 - k * .5)); this.trU.uGold.value += ((A.solo ? 1 : 0) - this.trU.uGold.value) * Math.min(1, dt * 4); this.trU.uA.value += (Math.min(1, .12 + A.tier * .2) - this.trU.uA.value) * Math.min(1, dt * 3);
    if ((A.solo || big) && Math.random() < dt * 60) this.burst(p.x - v.x * .02, p.y, 2, 5, [1, .55, .15], 5);
    const Q = this.sp; for (let i = 0; i < this.N; i++) if (Q.l[i] > 0) { Q.l[i] -= dt; Q.v[i * 3 + 1] -= Q.g[i] * dt; for (let k = 0; k < 3; k++) Q.p[i * 3 + k] += Q.v[i * 3 + k] * dt; } for (const k of ['position', 'col', 'life']) this.spark.geometry.attributes[k].needsUpdate = true;
    // render
    const r = this.r; r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, this.cam); const b = this.b, w = this.W, h = this.H;
    this.pass(this.mBright, this.rt.texture, b[0], 1 / w, 1 / h); this.pass(this.mBlur, b[0].texture, b[1], 4 / w, 0); this.pass(this.mBlur, b[1].texture, b[0], 0, 4 / h); this.pass(this.mBlur, b[0].texture, b[2], 8 / w, 0); this.pass(this.mBlur, b[2].texture, b[3], 0, 16 / h); this.pass(this.mBlur, b[3].texture, b[2], 32 / w, 0);
    const C = this.cU; C.uT.value = T; C.uSpd.value += ((A.calm ? 0 : Math.max(0, Math.min(1, (sp - 22) / 16)) * (big ? .5 : 1)) - C.uSpd.value) * Math.min(1, dt * 4); C.uGold.value += ((A.solo ? .5 + .5 * U.uBeat.value : 0) - C.uGold.value) * Math.min(1, dt * 8); C.uFade.value *= Math.exp(-dt * 2.2); const s = this.screen(p.x, p.y); C.uC.value.set(s[0], 1 - s[1]); this.mComp.uniforms.tB.value = b[0].texture; this.mComp.uniforms.tC.value = b[2].texture; this.pass(this.mComp, this.rt.texture, null);
  }
  screen(x, y) { const q = new V3(x, y, 0).project(this.cam); return [q.x * .5 + .5, .5 - q.y * .5]; }
}
