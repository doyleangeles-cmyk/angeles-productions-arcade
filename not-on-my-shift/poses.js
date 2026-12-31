/* Body language shared with Killer Shift: poses, wind-ups and which limb lands the blow. */
const P=o=>{const r=[0,0,0,0,0,.1,.12,.25,.1,.12,.25,0,0,0,0,0,0],K=['le','tw','hd','hx','nod','ra','ro','re','la','lo','lE','rl','rk','ll','lk','roll','lift'];for(const k in o)r[K.indexOf(k)]=o[k];return r};
const GD={ra:.75,ro:.15,re:1.75,la:1.2,lo:.1,lE:1.45,tw:.35,rl:-.42,rk:.35,ll:.55,lk:.55,hd:.14,le:.12};
const gp=o=>P({...GD,...o});
const PO={
 idle:t=>gp({hd:.14+Math.sin(t*5)*.035,ra:.75+Math.sin(t*5+1)*.07,la:1.2+Math.sin(t*5)*.07,nod:Math.sin(t*5)*.03}),
 walk:(t,d)=>{const s=Math.sin(t*10*d);return gp({rl:-.1+s*.6,rk:.25+Math.max(0,Math.cos(t*10*d))*.6,ll:.1-s*.6,lk:.25+Math.max(0,-Math.cos(t*10*d))*.6,le:.12+.08*d,hd:.08+Math.abs(s)*.06})},
 crouch:gp({hd:.72,rl:.95,rk:2.05,ll:1.35,lk:2.1,le:.35}),up:gp({rl:.9,rk:1.5,ll:1.3,lk:1.6,hd:0,le:.2}),down:gp({rl:.2,rk:.7,ll:.7,lk:.7,le:.25,ra:1.4,la:1.6}),
 block:gp({ra:1.65,re:1.7,la:1.75,lE:1.6,tw:0,le:-.12,hd:.22}),cblock:gp({ra:1.65,re:1.7,la:1.75,lE:1.6,tw:0,hd:.72,rl:.95,rk:2.05,ll:1.35,lk:2.1,le:.2}),
 hit:gp({le:-.45,nod:-.5,ra:-.4,re:.7,la:-.2,lE:.8,ro:.6,lo:.6,tw:-.3}),gut:gp({le:.75,nod:.5,ra:.7,re:1.5,la:.8,lE:1.6,hd:.3,hx:-.2}),
 air:P({roll:1.15,le:-.35,ra:1.8,la:2.2,ro:.5,lo:.5,rl:.6,ll:.3,rk:.6,lk:.4,lift:.4,nod:-.4}),floor:P({roll:1.5,lift:.55,ra:2.4,la:.6,ro:.9,lo:1,rl:.15,ll:.4,lk:.7,nod:-.2}),getup:P({hd:.65,rl:.4,rk:1.9,ll:1.4,lk:1.7,le:.6,ra:.5}),
 dizzy:t=>P({le:Math.sin(t*4)*.18-.05,nod:Math.cos(t*4)*.3,ra:Math.sin(t*3)*.3,la:-Math.sin(t*3)*.3,ro:.35,lo:.35,rl:-.25,ll:.25,hd:.08,roll:Math.sin(t*2.6)*.06}),
 win:[t=>P({ra:2.9,ro:.35,re:.2+Math.sin(t*9)*.2,la:2.9,lo:.35,lE:.2-Math.sin(t*9)*.2,hd:Math.abs(Math.sin(t*7))*.12}),t=>P({ra:1.25,re:2.3,ro:.7,la:1.25,lE:2.3,lo:.7,le:-.12,tw:Math.sin(t*2)*.3}),t=>P({ra:.3,re:1.9,ro:.9,la:2.5+Math.sin(t*8)*.25,lE:.7,lo:.4,hd:.05}),t=>P({ra:1.6,re:.1,la:.4,lE:1.6,lo:.8,le:.1,nod:Math.sin(t*6)*.15}),t=>P({tw:Math.sin(t*6)*.5,ra:1.2+Math.sin(t*6),re:1.4,la:1.2-Math.sin(t*6),lE:1.4,rl:Math.sin(t*6)*.25,ll:-Math.sin(t*6)*.25,hd:.15+Math.abs(Math.cos(t*6))*.1})],
 stun:gp({ra:.2,la:.2,ro:.7,lo:.7,re:.3,lE:.3,nod:-.25,tw:0})};
const KEY={jab:[gp({ra:.55,re:2.25,tw:.12,hx:-.08,le:.04}),gp({ra:1.6,re:.04,ro:0,tw:.7,le:.1,hx:.06,la:1.35,lE:2.1,rl:.42,rk:.45,ll:-.45,lk:.15})],cross:[gp({la:.35,lE:2.35,tw:.95,le:-.06,hx:-.24,hd:.24,rl:-.5,rk:.7,ll:.5,lk:.7}),gp({la:1.62,lE:0,lo:0,tw:-.72,le:.2,hx:.16,hd:.2,ra:1.3,re:2.2,rl:.75,rk:.75,ll:-.8,lk:.35})],hook:[gp({ra:.35,ro:.9,re:1.6,tw:-.35,le:0,hx:-.12,hd:.2}),gp({ra:1.55,ro:.55,re:.7,tw:.9,le:.12,hx:.08,la:1.3,lE:2.1,ll:-.4,rl:.4})],
 lk:[gp({rl:.7,rk:1.6}),gp({rl:1.15,rk:.05,le:-.18,tw:-.15,ll:-.1,lk:.15})],hk:[gp({rl:.3,rk:1.7,tw:.6,hx:-.1}),gp({rl:1.85,rk:0,le:-.55,tw:-.5,ll:-.25,lk:.1,ra:-.3,la:.2,hd:0})],
 cjab:[{...0},0],over:[gp({ra:2.7,re:.9,la:2.7,lE:.9,le:-.35,lift:.2}),gp({ra:.9,re:.2,la:.9,lE:.2,le:.75,hx:.3})],
 upper:[gp({hd:.6,rl:.9,rk:1.8,ll:1.1,lk:1.8,ra:-.35,re:1.9,le:.45,tw:-.45}),P({ra:2.6,re:.1,la:1.1,lE:2.0,tw:.8,le:-.16,rl:.9,rk:1.6,ll:-.1,lk:.2})],knee:[gp({hd:.6,rl:.9,rk:1.8,ll:1.1,lk:1.8}),P({rl:2.1,rk:.4,ll:-.3,lk:.2,le:-.4,ra:.4,la:.6,re:1.2,lE:1.2})],
 shoulder:[gp({le:-.15,hd:.3,tw:.2}),P({le:.75,tw:-.9,ra:.9,re:1.9,la:-.7,lE:1.2,rl:1,rk:.7,ll:-.8,lk:.4,hd:.2,hx:.2})],slide:[gp({hd:.5}),P({hd:1,le:-1.0,rl:1.5,rk:0,ll:1.1,lk:1.4,ra:-.5,la:-.4,nod:.5})],
 grab:[gp({ra:1.2,la:1.2,re:.8,lE:.8}),P({ra:1.6,la:1.6,ro:.05,lo:.05,re:.35,lE:.35,le:.3,rl:-.4,ll:.6,lk:.4,hd:.15})],cast:[gp({ra:.2,re:1.9,la:.2,lE:1.9,tw:.5,hd:.3}),gp({ra:1.6,re:.05,la:1.55,lE:.05,tw:0,le:.28,hx:.2})],
 stomp:[gp({rl:1.5,rk:1.4,le:-.25,ra:2,la:2}),gp({rl:.4,rk:.3,hd:.35,le:.5,ra:.3,la:.3})],drop:[gp({hd:.5}),gp({hd:.6,rl:.9,rk:1.9,ll:1.2,lk:1.9,ra:.9,re:.2,le:.6})],jp:[gp({ra:2.3,re:1.5,tw:-.2}),gp({ra:1.1,re:0,tw:.8,rl:1,rk:1.6,ll:.6,lk:1.4,le:.45})],jk:[gp({rl:1,rk:1.6,ll:1,lk:1.6}),gp({rl:.95,rk:0,ll:.9,lk:1.9,le:-.1})]};
/* which limb lands the blow, and where: arm or leg, right or left, height on the other fighter (1 = face) */
const BLOW={jab:['aR',1],cross:['aL',.97],hook:['aR',1],upper:['aR',.86],cjab:['aR',.42],jp:['aR',.9],lk:['lR',.5],hk:['lR',.88],ck:['lR',.16],sweep:['lR',.06],jk:['lR',.72],knee:['lR',.55]};
const mixp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),CROUCH={hd:.72,rl:.95,rk:2.05,ll:1.35,lk:2.1};
KEY.cjab=[gp({...CROUCH,ra:.5,re:2.2,le:.3,tw:.05}),gp({...CROUCH,ra:1.45,re:0,le:.42,tw:.9,la:1.3,lE:2.1})];KEY.ck=[gp({...CROUCH,le:.1}),gp({...CROUCH,rl:1.5,rk:.05,le:-.1})];KEY.sweep=[gp({...CROUCH,tw:.6}),P({hd:.9,rl:1.52,rk:0,ll:1.4,lk:2.4,le:-.35,tw:-.5,ra:-.5,la:.8,lE:1})];
