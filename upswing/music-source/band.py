"""A small big-band arranger: writes parts for every player, renders each section, mixes stems."""
import random, subprocess, os, json, sys
import numpy as np, mido
from scipy.io import wavfile
from pedalboard import Pedalboard, Reverb, Compressor, HighpassFilter, LowpassFilter, HighShelfFilter, LowShelfFilter, PeakFilter, Gain, Limiter
SR=44100
HERE=os.path.dirname(os.path.abspath(__file__))
GU=os.environ.get('GU_SF2',HERE+'/GeneralUser-GS.sf2'); FR=os.environ.get('FLUID_SF2','/usr/share/sounds/sf2/FluidR3_GM.sf2')
if not os.path.exists(FR): FR=GU
TMP=HERE+'/tmp'; OUT=HERE+'/../audio'
os.makedirs(TMP,exist_ok=True); os.makedirs(OUT,exist_ok=True)
PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def pc(s):
    v=PC[s[0]]
    for c in s[1:]: v+= 1 if c=='#' else -1
    return v%12
def note(s):
    i=1
    while s[i] in '#b': i+=1
    return pc(s[:i]) + 12*(int(s[i:])+1) + (12 if s[:2]=='Cb' else 0)
# quality: chord tones(for voicing), scale, shell
Q={'maj7':([0,4,7,9,11],[0,2,4,6,7,9,11]),'6':([0,4,7,9],[0,2,4,5,7,9,11]),
 '7':([0,4,7,10],[0,2,4,5,7,9,10]),'m7':([0,3,7,10],[0,2,3,5,7,9,10]),'m6':([0,3,7,9],[0,2,3,5,7,9,11]),
 'dim7':([0,3,6,9],[0,2,3,5,6,8,9,11]),'m7b5':([0,3,6,10],[0,1,3,5,6,8,10]),'7b9':([0,4,7,10],[0,1,4,5,7,8,10]),'7s':([0,5,7,10],[0,2,4,5,7,9,10])}
def chord(s):
    b=None
    if '/' in s: s,b=s.split('/')
    i=1
    while i<len(s) and s[i] in '#b': i+=1
    r=pc(s[:i]); return dict(r=r,q=s[i:] or '6',b=pc(b) if b else r,name=s)
def tones(c): return [(c['r']+x)%12 for x in Q[c['q']][0]]
def scale(c): return [(c['r']+x)%12 for x in Q[c['q']][1]]
def color(c):  # rich voicing: 3 5/13 7 9
    q=c['q']; m={'maj7':[4,7,11,2],'6':[4,7,9,2],'7':[4,9,10,2],'m7':[3,7,10,2],'m6':[3,7,9,2],'dim7':[0,3,6,9],'m7b5':[3,6,10,0],'7b9':[4,7,10,1],'7s':[5,7,10,2]}[q]
    return [(c['r']+x)%12 for x in m]

class Tune:
    def __init__(s,key,bpm,beats,chords,swing,seed=7):
        s.key,s.bpm,s.bb,s.sw=key,bpm,beats,swing; s.R=random.Random(seed)
        s.ch=[]  # (start,len,chord)
        bars=[b.strip() for b in chords.replace('\n',' ').split('|') if b.strip()]
        for i,b in enumerate(bars):
            cs=b.split()
            for j,c in enumerate(cs): s.ch.append((i*beats+j*beats/len(cs),beats/len(cs),chord(c)))
        s.bars=len(bars); s.L=s.bars*beats; s.parts={}
    def at(s,t):
        t%=s.L
        for a,l,c in s.ch:
            if a<=t<a+l-1e-6: return c
        return s.ch[-1][2]
    def sec(s,b):
        i=int(b//1); f=b-i
        f= f*2*s.sw if f<.5 else s.sw+(f-.5)*2*(1-s.sw)
        return (i+f)*60/s.bpm
    def add(s,part,t,p,d,v,art=''): s.parts.setdefault(part,[]).append((t,p,d,v,art))
def melody(txt,start=0):
    """tokens  C5:1.5>~  ; r:1 rest ; bars separated by | for checking"""
    out=[];t=start
    for tok in txt.replace('|',' ').split():
        n,d=tok.split(':'); art=''
        while d[-1] in '>~^.v': art+=d[-1]; d=d[:-1]
        d=float(d)
        if n!='r': out.append((t,note(n),d,art))
        t+=d
    return out,t
def block(c,lead,n=4):
    """n voices downward from lead in close position"""
    T=tones(c)
    if lead%12 not in T and lead%12 in color(c): T=color(c)
    elif lead%12 not in T: # passing note: diminished block
        T=[(lead-3*k)%12 for k in range(4)]
    v=[lead];p=lead-2
    while len(v)<n:
        if p%12 in T: v.append(p); p-=2 if p%12 else 2
        p-=1
        if p<30: break
    return v
def near(pcs,p,lo=0,hi=127):
    return min((x for x in range(max(lo,p-12),min(hi,p+12)+1) if x%12 in pcs),key=lambda x:abs(x-p))
def section(t,names,mel,vel,drop2=False,dbl=False,n=4):
    for (b,p,d,art) in mel:
        v=block(t.at(b),p,n)
        if drop2 and len(v)>2: v=[v[0]]+v[2:]+[v[1]-12]
        if dbl: v=v+[v[0]-12]
        for nm,x in zip(names,v): t.add(nm,b,x,d,vel,art)
def bones(t,names,hits,vel,center=58):
    prev=None
    for (b,d,art) in hits:
        c=t.at(b); v=[near([q],center,48,69) for q in color(c)]
        v=sorted(set(v))
        for nm,x in zip(names,v): t.add(nm,b,x,d,vel,art)
        t.add(names[-1],b,near([c['r']],42,34,52),d,vel,art) if len(names)>4 else None

# ---------- rhythm section ----------
def walk(t,name='bass'):
    R=t.R; p=36+t.ch[0][2]['b']; p=p if p<44 else p-12
    seq=t.ch
    for i,(a,l,c) in enumerate(seq):
        nx=seq[(i+1)%len(seq)][2]; n=int(round(l))
        root=near([c['b']],p,28,50); tgt=near([nx['b']],root,28,50)
        line=[root]
        for k in range(1,n):
            if k==n-1: x=tgt+R.choice([-1,1,1,2 if (tgt+2)%12 in scale(c) else -1])
            else:
                d=1 if tgt>=line[-1] else -1
                if R.random()<.3 or line[-1]>47: d=-1 if line[-1]>40 else 1
                pool=tones(c) if k%2==0 or R.random()<.5 else scale(c)
                x=line[-1]+d*2
                for s in range(8):
                    if x%12 in pool and x!=line[-1]: break
                    x+=d
            line.append(max(28,min(52,x)))
        for k,x in enumerate(line):
            t.add(name,a+k,x,.93,96+R.randint(-5,7)+(5 if (a+k)%2==1 else 0))
            if R.random()<.09: t.add(name,a+k+.5,x,.3,62)
        p=line[-1]
def pianovoice(c,prev=60):
    v=sorted(near([q],prev,50,72) for q in color(c)); return sorted(set(v))
COMP=[[(0,.4),(1.5,.9)],[(.5,.4),(2.5,.8)],[(1.5,.4),(3.5,.9)],[(0,1.4),(2.5,.4)],[(1,.3),(2.5,.4),(3.5,.4)],[(1.5,1.6)]]
def comp(t,name='piano',vel=62,pats=COMP,octave=0):
    for b in range(t.bars):
        for (o,d) in t.R.choice(pats):
            if o>=t.bb: continue
            c=t.at(b*t.bb+o+(.5 if o%1 else 0))
            for x in pianovoice(c): t.add(name,b*t.bb+o,x+octave,d,vel+t.R.randint(-8,8))
def freddie(t):
    for b in range(int(t.L)):
        c=t.at(b); v=pianovoice(c)[:3]
        for k,x in enumerate(v): t.add('gtr',b+k*.012,x,.42,58+(12 if b%2 else 0)+t.R.randint(-4,4))
def swingdrums(t,hits=(),crash=(0,),fast=False):
    R=t.R;A=lambda b,n,v,d=.2:t.add('drums',b,n,d,max(12,min(124,int(v+R.gauss(0,4)))))
    for bar in range(t.bars):
        s=bar*4
        fill=(bar%8==7)
        for q,v in ((0,82),(1,96),(1.5,60),(2,80),(3,98),(3.5,62)):
            if fill and q>=2: continue
            A(s+q,51,v)
        for q in (1,3): A(s+q,44,72)
        if not fast or bar%2==0:
            for q in range(4): A(s+q,36,38)
        for q in (.5,1.5,2.5,3.5,2,.0):
            if R.random()<.13: A(s+q,38,R.choice([26,32,40]))
        A(s+3,37,46) if bar%2 and not fill else None
        if fill:
            F=R.choice([[(2,38,84),(2.33,38,60),(2.66,48,84),(3,47,92),(3.33,45,88),(3.66,43,104)],
              [(1.5,38,80),(2,48,92),(2.5,47,88),(3,38,98),(3.25,38,72),(3.5,43,108)],
              [(2,38,100),(2.5,36,96),(3,38,104),(3.33,38,80),(3.66,38,112)]])
            for q,n,v in F: A(s+q,n,v)
    for b in crash: A(b,49,104,1.5);A(b,36,100)
    for b in hits: A(b,38,86);A(b,36,92);A(b,57,58,.8) if R.random()<.5 else None

# ---------- soloist ----------
def solo(t,name,lo=58,hi=82,start=70,vel=96,density=.86,step=.5):
    R=t.R;b=0.5;p=start;d=1
    while b<t.L-1:
        n=R.choice([5,7,8,10,12,14,17]);
        for k in range(n):
            if b>=t.L-.5: break
            c=t.at(b); strong=abs(b-round(b))<.01
            pool=tones(c) if strong else scale(c)
            if p>hi-4: d=-1
            if p<lo+4: d=1
            if R.random()<.17: d=-d
            leap=R.random()<.16
            x=p+d*(R.choice([4,5,7]) if leap else 1)
            for _ in range(12):
                if x%12 in pool and x!=p: break
                x+=d
            # chromatic approach to the next chord tone
            if not strong and R.random()<.24:
                c2=t.at(b+.5); y=near(tones(c2),p+2*d,lo,hi); x=y-d if y-d!=p else x
            x=max(lo,min(hi,x)); last=k==n-1
            dur=R.choice([1.0,1.5,2]) if last else step*.96
            art='^v' if last and R.random()<.7 else ('^' if leap and R.random()<.4 else '')
            if last and R.random()<.25: art='~'
            t.add(name,b,x,dur,vel+(10 if not strong and R.random()<.5 else -4)+R.randint(-6,6)+(8 if last else 0),art)
            p=x; b+=dur if last else step
            b=round(b*2)/2
        b+=R.choice([.5,1,1,1.5,2.5]) if R.random()>density-.5 else .5
        b=round(b*2)/2

# ---------- players ----------
# name: (sf, preset, pan, detune cents, gain, transpose, isdrum)
P={'drums':(GU,32,64,0,1.0,0,1),'perc':(GU,0,64,0,1,0,1),
 'bass':(GU,32,60,0,1,0,0),'piano':(GU,0,44,0,1,0,0),'gtr':(GU,26,88,0,1,0,0),
 'as1':(GU,65,50,3,1,0,0),'as2':(FR,65,38,-5,1,0,0),'ts1':(GU,66,66,-3,1,0,0),'ts2':(FR,66,30,6,1,0,0),'bs':(GU,67,78,-2,1,0,0),
 'tp1':(FR,56,70,2,1,0,0),'tp2':(GU,56,82,-6,1,0,0),'tp3':(FR,56,92,7,1,0,0),'tp4':(GU,56,60,-3,1,0,0),
 'tb1':(GU,57,80,3,1,0,0),'tb2':(FR,57,92,-5,1,0,0),'tb3':(GU,57,100,5,1,0,0),'tb4':(FR,57,70,-4,1,0,0),'tba':(FR,58,84,0,1,0,0),
 'vn1':(FR,48,28,3,1,0,0),'vn2':(GU,48,44,-5,1,0,0),'va':(FR,48,76,5,1,0,0),'vc':(GU,48,96,-3,1,0,0),'hn':(FR,60,36,0,1,0,0),'hn2':(GU,60,28,6,1,0,0),
 'solo1':(GU,40,40,0,1,0,0),'harp':(GU,46,20,0,1,0,0),'timp':(GU,47,72,0,1,0,0),'fl':(GU,73,58,0,1,0,0),'cl':(GU,71,48,0,1,0,0),'vib':(GU,11,82,0,1,0,0),'cel':(GU,8,86,0,1,0,0),
 'ltp':(FR,56,64,0,1,0,0),'lts':(GU,66,64,0,1,0,0),'mute':(GU,59,60,0,1,0,0)}
WIND={'as','ts','bs','tp','tb','ltp','lts','mu','hn','fl','cl'}
def render(t,names,passes=2,tail=3,tag='x'):
    """render players (each on its own channel) to a stereo buffer"""
    tot=None; TT=t.L*60/t.bpm
    for sfp in (GU,FR):
        nm=[n for n in names if n in t.parts and P[n][0]==sfp]
        for chunk in [nm[i:i+14] for i in range(0,len(nm),14)]:
            mf=mido.MidiFile(ticks_per_beat=960); tr=mido.MidiTrack(); mf.tracks.append(tr); ev=[]
            chs=[c for c in range(16) if c!=9]
            for n in chunk:
                _,prog,pan,det,g,tp,dr=P[n]; ch=9 if dr else chs.pop(0); R=random.Random(n+t.key)
                E=lambda s,m:ev.append((max(0,s),m)); M=mido.Message
                E(0,M('program_change',channel=ch,program=prog)); E(0,M('control_change',channel=ch,control=10,value=pan))
                for cc,v in ((101,0),(100,0),(6,12),(38,0)): E(0.001,M('control_change',channel=ch,control=cc,value=v))
                base=int(det/1200*8192); bend=lambda st:max(-8192,min(8191,int(st/12*8192)+base))
                E(.002,M('pitchwheel',channel=ch,pitch=base)); E(.002,M('control_change',channel=ch,control=91,value=0)); E(.002,M('control_change',channel=ch,control=93,value=0))
                wind=any(n.startswith(w) for w in WIND); stg=n in('vn1','vn2','va','vc','solo1')
                lag=0 if dr or n=='bass' else R.uniform(.002,.012)
                evs=sorted(t.parts[n])
                for ps in range(passes):
                    for i,(b,p,d,v,art) in enumerate(evs):
                        s0=t.sec(b)+ps*TT+lag+(R.gauss(0,.0035) if not dr else R.gauss(0,.002))+.05
                        e0=t.sec(b+d)+ps*TT+.05
                        if '.' in art: e0=s0+min(.13,(e0-s0)*.55)
                        elif wind: e0-=.018
                        L=max(.05,e0-s0); v=int(max(8,min(127,v+(12 if '>' in art else 0)+R.gauss(0,3))))
                        if wind or stg:
                            E(s0-.004,M('control_change',channel=ch,control=1,value=0))
                            if '^' in art:
                                for k in range(8): E(s0-.003+k*.011,M('pitchwheel',channel=ch,pitch=bend(-1.6*(1-k/7)**1.5)))
                            else: E(s0-.003,M('pitchwheel',channel=ch,pitch=base))
                            if L>.42:
                                if stg: shape=[(0,72),(.25,96),(.6,112),(.85,104),(1,88)]
                                else: shape=[(0,118),(.18,92),(.35,88),(.75,112),(1,122)]
                                for k in range(13):
                                    x=k/12; y=np.interp(x,[q[0] for q in shape],[q[1] for q in shape]); E(s0+x*L*.98,M('control_change',channel=ch,control=11,value=int(y)))
                                for k in range(6): E(s0+.18+k*.05,M('control_change',channel=ch,control=1,value=int((k+1)*(9 if not 'v' in art else 13))))
                            else: E(s0-.003,M('control_change',channel=ch,control=11,value=112))
                            if '~' in art:
                                F=min(.3,.12+L*.4); e0=max(e0,s0+.12)+F*.7
                                for k in range(12): E(e0-F+k*F/12,M('pitchwheel',channel=ch,pitch=bend(-7*(k/11)**1.6))); E(e0-F+k*F/12,M('control_change',channel=ch,control=11,value=int(112*(1-k/12)+8)))
                        E(s0,M('note_on',channel=ch,note=int(p),velocity=v)); E(max(s0+.04,e0),M('note_off',channel=ch,note=int(p),velocity=40))
            ev.sort(key=lambda e:(e[0],0 if e[1].type=='note_off' else 1 if e[1].type!='note_on' else 2)); last=0
            for s,m in ev:
                k=int(round(s*1920)); tr.append(m.copy(time=k-last)); last=k
            tr.append(mido.MetaMessage('end_of_track',time=1920*tail))
            f=f'{TMP}/{t.key}_{tag}_{os.path.basename(sfp)[:3]}{chunk[0]}'; mf.save(f+'.mid')
            subprocess.run(['fluidsynth','-ni','-q','-R','0','-C','0','-g','0.5','-r',str(SR),'-o','synth.polyphony=512','-F',f+'.wav',sfp,f+'.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
            _,w=wavfile.read(f+'.wav'); w=w.astype(np.float32)/32768
            n=int((passes*TT+tail)*SR)
            w=np.pad(w,((0,max(0,n-len(w))),(0,0)))[:n]; tot=w if tot is None else tot+w
    return tot[int(.05*SR):]
def fx(w,chain): return Pedalboard(chain)(w.T.copy(),SR).T
def level(w,db):
    a=np.abs(w).max(1); act=w[a>a.max()*.02]; r=np.sqrt((act**2).mean())+1e-9; return w*(10**(db/20)/r)
ROOM=lambda wet,size=.62:Reverb(room_size=size,damping=.45,wet_level=wet,dry_level=1-wet*.4,width=1)
BUS={'drums':(-23.5,[HighShelfFilter(5500,6),Compressor(-20,2.5,8,90),ROOM(.1,.45)]),'perc':(-27,[ROOM(.1,.4)]),
 'bass':(-22,[HighpassFilter(38),PeakFilter(900,3,1),Compressor(-22,3.5,12,120),ROOM(.04,.3)]),
 'piano':(-27,[HighpassFilter(110),HighShelfFilter(5000,2),Compressor(-20,2,10,120),ROOM(.14)]),'gtr':(-33,[HighpassFilter(200),ROOM(.1)]),
 'saxes':(-22,[HighpassFilter(90),PeakFilter(2600,-2,1.2),HighShelfFilter(8000,-2),Compressor(-20,2,12,140),ROOM(.2,.66)]),
 'tpts':(-22.5,[HighpassFilter(160),PeakFilter(3200,1.5,1),Compressor(-18,2,6,120),ROOM(.24,.7)]),
 'bones':(-23,[HighpassFilter(60),PeakFilter(1500,1.5,1),Compressor(-18,2,10,120),ROOM(.22,.7)]),
 'strings':(-24,[HighpassFilter(120),HighShelfFilter(6000,-1.5),ROOM(.36,.82)]),'orch':(-27,[HighpassFilter(50),ROOM(.34,.82)]),
 'lead':(-20.5,[HighpassFilter(120),PeakFilter(2800,-1.5,1),Compressor(-18,2.4,8,120),ROOM(.2,.68)])}
WHO={'saxes':['as1','as2','ts1','ts2','bs'],'tpts':['tp1','tp2','tp3','tp4'],'bones':['tb1','tb2','tb3','tb4','tba'],'strings':['vn1','vn2','va','vc'],
 'orch':['hn','hn2','harp','timp','fl','cl','vib','cel','solo1'],'lead':['ltp','lts','mute'],'drums':['drums'],'perc':['perc'],'bass':['bass'],'piano':['piano'],'gtr':['gtr']}
STEMS={'rhythm':['drums','perc','bass','piano','gtr'],'reeds':['saxes'],'brass':['tpts','bones'],'strings':['strings','orch'],'lead':['lead']}
def mp3(w,name,kb=112,mono=False):
    f=f'{TMP}/{name}.wav'; wavfile.write(f,SR,(np.clip(w,-1,1)*32767).astype(np.int16))
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f]+(['-ac','1'] if mono else [])+['-c:a','libmp3lame','-b:a',f'{kb}k',f'{OUT}/{name}.mp3'],check=True)
def seam(w,pad,TT):
    n=int(.02*SR); a=int(round(pad*SR)); b=int(round((pad+TT)*SR)); f=np.linspace(0,1,n)[:,None]
    w[b-n:b]=w[b-n:b]*np.cos(f*np.pi/2)+w[a-n:a]*np.sin(f*np.pi/2); w[b:b+int(.2*SR)]=w[a:a+int(.2*SR)]; return w
def finish(t,trim={}):
    TT=t.L*60/t.bpm; pad=.1; res={}
    for st,buses in STEMS.items():
        mix=0
        for b in buses:
            if not any(n in t.parts for n in WHO[b]): continue
            w=render(t,WHO[b],tag=b); w=level(fx(level(w,-20),BUS[b][1]),BUS[b][0]+trim.get(b,0)); mix=mix+w
        a=int(round((TT-pad)*SR)); res[st]=seam(mix[a:a+int(round((TT+pad+.4)*SR))].copy(),pad,TT)
    tot=sum(res.values()); pk=np.abs(tot).max(); g=min(1.35,1.25/pk)
    for st,w in res.items(): 
        w=w*g; w=fx(w,[Limiter(-1.0,80)]) if np.abs(w).max()>.9 else w
        mp3(w,f'{t.key}_{st}',104 if st in('rhythm','brass','strings') else 88,mono=st=='lead')
    m=fx(sum(res.values())*g,[Limiter(-1,100)]); wavfile.write(f'{TMP}/{t.key}_mix.wav',SR,(m*32767).astype(np.int16))
    print(t.key,'len',round(TT,2),'peak',round(float(pk),2),{k:round(float(20*np.log10(np.sqrt((v**2).mean())+1e-9)),1) for k,v in res.items()},flush=True)
    return dict(bpm=t.bpm,beats=t.bb,bars=t.bars,len=TT,pad=pad,swing=t.sw,chords=[[a,l,tones(c),scale(c)] for a,l,c in t.ch])
