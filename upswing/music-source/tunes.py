from band import *
SAX=['as1','as2','ts1','ts2','bs']; TP=['tp1','tp2','tp3','tp4']; TB=['tb1','tb2','tb3','tb4','tba']
def chk(txt,bb):
    for i,b in enumerate(txt.split('|')):
        s=sum(float(''.join(c for c in x.split(':')[1] if c in '0123456789.').rstrip('.')) if not x.split(':')[1].rstrip('>~^v').endswith('.') else float(x.split(':')[1].rstrip('>~^v.')) for x in b.split())
        if abs(s-bb)>.01: print('BAR',i+1,s,b)
def strings(t,mel,vel=84,oct=0):
    for b,p,d,a in mel:
        t.add('vn1',b,p+oct,d,vel,a); t.add('vn2',b,p+oct-(12 if p+oct>79 else 0),d,vel-6,a)
        v=block(t.at(b),p+oct,4); t.add('va',b,v[2]-(12 if v[2]>74 else 0),d,vel-10,a)
        t.add('vc',b,near([t.at(b)['r']],48,38,57) if d>=1 else v[1]-12,d,vel-6,a)
def guide(t,a,b,vel=70,hi=76):
    """slow guide-tone lines: strings and horns gliding between thirds and sevenths"""
    pv=hi; ph=60
    for s,l,c in t.ch:
        if a<=s<b:
            g=color(c); x=near(g[:3],pv,67,86); pv=x; t.add('vn1',s,x,l,vel,'v'); t.add('vn2',s,near(g,x-5,60,x-2),l,vel-4,'v'); t.add('va',s,near(g,x-10,54,x-6),l,vel-4); t.add('vc',s,near([c['b']],46,38,54),l,vel)
            y=near(g[:2],ph,52,67); ph=y; t.add('hn',s,y,l,vel-6); t.add('hn2',s,near(g,y-5,48,y-2),l,vel-8)
def run(t,end,c,top=88,n=8,step=.25,vel=88,who=('vn1','vn2','fl')):
    p=top; pts=[]
    S=scale(c)
    while len(pts)<n:
        if p%12 in S: pts.append(p)
        p-=1
    for i,x in enumerate(reversed(pts)):
        for w in who: t.add(w,end-(n-i)*step,x-(12 if w=='vn2' else 0),step,vel-20+int(24*i/n))
def gliss(t,end,c,lo=50,hi=93,span=1.5):
    ps=[p for p in range(lo,hi) if p%12 in scale(c)]
    for i,p in enumerate(ps): t.add('harp',end-span+span*i/len(ps),p,1.2,58+int(34*i/len(ps)))
def timp(t,b,p,roll=0,v=96):
    k=int(roll/.125)
    for i in range(k): t.add('timp',b-roll+i*.125,p,.2,30+int(60*i/k))
    t.add('timp',b,p,1.5,v)
meta={}
def one():
    t=Tune('blue',144,4,'''Fmaj7 D7|Gm7 C7|Am7 D7|Gm7 C7|F7|Bb7 Bdim7|F6/C D7|Gm7 C7|
    Fmaj7 D7|Gm7 C7|Am7 D7|Gm7 C7|F7|Bb7 Bdim7|F6/C C7|F6|
    Cm7|F7|Bbmaj7|Bb6|Dm7|G7|Gm7|C7|
    Fmaj7 D7|Gm7 C7|Am7 D7|Gm7 C7|F7|Bb7 Bdim7|F6/C D7|Gm7 C7''',.645)
    walk(t); comp(t); freddie(t)
    A='''r:.5 A4:.5 C5:.5 D5:.5 F5:1^ r:.5 D5:.5|C5:.5 D5:.5 r:.5 Bb4:.5 G4:1~ r:1|r:.5 A4:.5 C5:.5 E5:.5 F#5:1^ r:.5 D5:.5|F5:.5 D5:.5. r:.5 Bb4:.5 C5:.5 E5:.5. r:1|
    Eb5:1.5^v C5:.5 r:1 A4:.5 C5:.5|D5:.5 F5:.5. r:.5 Ab5:1> F5:.5. r:1|A5:1 F5:.5 C5:.5 r:.5 F#5:.5 A5:1|'''
    A1=A+'G5:.5 E5:.5 C5:.5. r:.5 r:2'; A2=A.rsplit('A5:1 F5',1)[0]+'A5:1 F5:.5 C5:.5 r:.5 E5:.5 G5:1|F5:.5. r:.5 C5:.5 D5:.5. r:.5 F5:1~ r:.5'
    B='''G5:3v F5:1|Eb5:2 D5:1 C5:1|D5:3v r:.5 F5:.5|A5:2 F5:2|A5:3v G5:1|F5:2 D5:1 B4:1|Bb4:1 D5:1 F5:1 A5:1|G5:2v r:.5 E5:.5 C5:.5. r:.5'''
    for x in (A1,A2,B): chk(x,4)
    for x,b in ((A1,0),(A2,32),(A1,96)): section(t,SAX,melody(x,b)[0],92,dbl=True)
    # sax pads under the bridge
    for s,l,c in t.ch:
        if 64<=s<96: section(t,SAX,[(s+.5,near(color(c),67,62,72),1.2,'.'),(s+2,near(color(c),67,62,72),1.8,'')],74,drop2=True)
    # brass answers
    ans=[(7,.5,'.>'),(7.5,.45,'.')],[(15,.5,'.'),(15.5,1.4,'>')],[(18.5,.5,'.>')],[(23,.5,'.'),(23.5,.45,'.>')],[(29.5,.4,'.'),(30.5,1.2,'>~')]
    hits=[]
    for base,lift in ((0,0),(32,2),(96,5)):
        for g in ans:
            for b,d,a in g:
                if base==32 and b>28: continue
                hits.append((base+b,d,a,lift))
    hits+=[(61.5,.4,'.',4),(62.5,1.3,'>',5)]
    for b,d,a,l in hits:
        c=t.at(b); section(t,TP,[(b,near(tones(c)+[(c['r']+2)%12] if c['q'][0]!='d' else tones(c),75+l,72,84),d,a)],100+l)
        bones(t,TB,[(b,d,a)],98)
    # bridge: trombone cushion, off-beat trumpets in mutes, last-A shout
    pv=74
    for s,l,c in t.ch:
        if 64<=s<96:
            bones(t,TB[:4],[(s,l*.96,'')],72)
            for o in (1.5,3.5): 
                x=near(color(c),pv,70,79); section(t,['mute','tp2','tp3'],[(s+o,x,.4,'.')],84,n=3)
    sh='''r:1.5 C6:.5> r:.5 A5:.5. r:1|r:3 D6:.5. C6:.5.|r:1.5 C6:.5> r:.5 A5:.5. r:1|r:3 E6:1>|Eb6:1.5>v C6:.5 A5:.5. r:1.5|r:1.5 Ab5:1> F5:.5 r:.5 Ab5:.5|C6:1 A5:.5 F5:.5 r:.5 A5:.5 C6:1|D6:1.5~ r:2.5'''
    chk(sh,4); t.parts={k:[e for e in v if not (k in TP+TB and 96<=e[0]<124)] for k,v in t.parts.items()}
    m=melody(sh,96)[0]; section(t,TP,m,112); bones(t,TB,[(b,d,a) for b,p,d,a in m],104)
    # orchestra
    guide(t,0,32,66); strings(t,melody(B,64)[0],92,12)
    guide(t,32,60,74,81); guide(t,96,124,84,84)
    for b in (32,64,96,128): c=t.at(b-.5); run(t,b-.0,c,top=89 if b!=64 else 86); gliss(t,b,c)
    timp(t,64,41,2); timp(t,96,41,2,110); timp(t,0,41)
    swingdrums(t,hits=[b for b,d,a,l in hits if '>' in a]+[97.5,101.5+2,107],crash=(0,32,64,96))
    solo(t,'lts',50,77,62,98)
    return finish(t)
def two():
    t=Tune('mambo',184,4,'''Cm6|Cm6|Fm7|Fm7|Dm7b5|G7b9|Cm6|G7b9|Cm6|Cm6|Fm7|Fm7|Dm7b5|G7b9|Cm6|Cm6|
    Fm7|Bb7|Ebmaj7|Abmaj7|Dm7b5|G7b9|Cm7|C7b9|Cm6|G7b9|G7b9|Cm6|Cm6|G7b9|G7b9|Cm6''',.5,11)
    R=t.R
    for b in range(32):   # tumbao bass and montuno
        c=t.at(b*4);n=t.at(b*4+4); r=near([c['b']],36,29,43); f=near([(c['r']+ (6 if c['q']=='m7b5' else 7))%12],r+6,31,48)
        if b%8==0: t.add('bass',b*4,r,1.2,108)
        t.add('bass',b*4+1.5,f,1.4,100); t.add('bass',b*4+3,near([n['b']],36,29,43),1.9 if (b+1)%8 else .9,108)
        T=[near([q],67,60,74) for q in (color(c)[:3]+[c['r']] if c['q']!='m7b5' else tones(c))]; T=sorted(set(T))
        pat=[(0,0),(1,-1),(1.5,1),(2.5,-1),(3.5,2)] if b%2==0 else [(.5,0),(1.5,-1),(2.5,1),(3.5,-1)]
        for o,k in pat:
            x=T[k%len(T)]; t.add('piano',b*4+o,x,.42,84+R.randint(-6,6)); t.add('piano',b*4+o,x+12,.42,86+R.randint(-6,6))
            if k!=-1: t.add('piano',b*4+o,T[(k+2)%len(T)],.4,66)
    for b in range(32):
        s=b*4; D=lambda q,n,v,part='perc':t.add(part,s+q,n,.2,max(10,int(v+R.gauss(0,4))))
        for q,n,v in ((0,62,58),(.5,62,40),(1,62,92),(1.5,62,44),(2,62,60),(2.5,62,42),(3,63,98),(3.5,63,92)): D(q,n,v)
        if b%2: D(1.5,64,84); D(2,64,80)
        for q in ((0,1.5,3) if b%2==0 else (1,2)): D(q,75,88)
        for q in range(8): D(q/2,70,62 if q%2==0 else 40)
        for q in range(4): D(q,56,84 if q%2==0 else 58) if b>=16 else D(q,73 if q%2 else 74,38)
        for q in (0,.5,1,1.5,2,2.5,3,3.5): D(q,60 if q in(1,3) else 61,46)
        D(0,36,70,'drums');D(1.5,36,84,'drums');D(3,36,88,'drums')
        for q in (0,1,2,3): D(q+(.5 if q%2 else 0),51 if b<24 else 53,50,'drums')
        if b%8==7:
            for i,q in enumerate((1.5,2,2.25,2.5,3,3.25,3.5,3.75)): D(q,65 if i%3 else 66,78+i*5)
        if b%8==0: D(0,49,108,'drums')
    A='''G4:.5 C5:1> Eb5:.5. r:.5 D5:.5 C5:1|r:.5 Eb5:.5 F5:.5 F#5:.5 G5:1.5> r:.5|Ab5:.5 G5:1> F5:.5. r:.5 Eb5:.5 C5:1|r:.5 F5:.5 G5:.5 Ab5:.5 C6:1>~ r:1|C6:.5 Ab5:1 F5:.5. r:.5 D5:.5 F5:1|Ab5:.5 F5:.5 D5:.5 B4:.5. r:.5 D5:.5 G5:1|Eb5:.5 D5:.5 C5:1> r:.5 G4:.5 C5:1|r:4'''
    B='''Ab5:3v G5:1|F5:2 D5:2|G5:3v F5:1|Eb5:2 C5:2|F5:3v Eb5:1|D5:1 Eb5:1 F5:1 B4:1|C5:3v r:1|E5:1 G5:1 Bb5:1 Db6:1'''
    C1='''r:.5 C5:.5. r:.5 C5:.5 Eb5:.5 C5:.5. r:1|r:.5 B4:.5. r:.5 B4:.5 D5:.5 B4:.5. r:1|r:.5 B4:.5. r:.5 D5:.5 F5:.5 D5:.5. r:1|r:.5 C5:.5. r:.5 Eb5:.5 G5:.5 Eb5:.5. r:1'''
    for x in(A,B,C1): chk(x,4)
    for b in(0,32): section(t,SAX,melody(A,b)[0],98,dbl=True)
    for b in(96,112): section(t,SAX,melody(C1,b)[0],100,drop2=True)
    for s,l,c in t.ch:
        if 64<=s<96: 
            for o in (.5,1.5,3): section(t,SAX,[(s+o,near(color(c),68,63,73),.4,'.')],82,drop2=True)
    H=[(6.5,.4,'.'),(7,.4,'.>'),(7.5,.4,'.'),(14.5,.4,'.'),(15,.9,'>~'),(18.5,.4,'.'),(22.5,.4,'.'),(28,.4,'.>'),(28.5,.4,'.'),(29.5,.4,'.'),(30.5,.4,'.>'),(31,.9,'>~')]
    def br(b,d,a,ctr,v):
        c=t.at(b); section(t,TP,[(b,near(tones(c),ctr,72,86),d,a)],v); bones(t,TB,[(b,d,a)],v-4)
    for base,up in ((0,0),(32,4)):
        for b,d,a in H: br(base+b,d,a,77+up,104)
    pv=60
    for s,l,c in t.ch:
        if 64<=s<96: bones(t,TB[:4],[(s,3.8,'')],78)
    M='''Eb6:1.5> D6:.5 C6:.5. G5:.5. r:1|D6:1.5> C6:.5 B5:.5. G5:.5. r:1|F6:1.5> Eb6:.5 D6:.5. B5:.5. r:1|Eb6:.5. C6:.5. r:.5 G5:.5 C6:1>~ r:1'''
    M2='''G6:1.5> F6:.5 Eb6:.5. C6:.5. r:1|F6:1.5> Eb6:.5 D6:.5. B5:.5. r:1|Ab6:1.5>v F6:.5 D6:.5. B5:.5. r:1|C6:.5.> C6:.5.> r:.5 Eb6:.5 G6:1.5>~ r:.5'''
    for x,b in((M,96),(M2,112)): chk(x,4); m=melody(x,b)[0]; section(t,TP,[(q,p if p<=86 else p-12,d,a) for q,p,d,a in m],112); bones(t,TB,[(q,d,a) for q,p,d,a in m],106)
    guide(t,0,28,70); guide(t,32,60,78,81); strings(t,melody(B,64)[0],98,12); guide(t,96,124,88,84)
    for b in(32,64,96,128): c=t.at(b-.5); run(t,b,c,top=91,n=8,step=.5); gliss(t,b,c,span=2)
    for b in range(24,32): timp(t,b*4+(0 if b%2==0 else 1.5),43 if t.at(b*4)['r']==7 else 48,0,92)
    timp(t,64,41,3);timp(t,96,48,3,112)
    solo(t,'ltp',58,80,70,100,density=.8)
    return finish(t,{'perc':1.5})
def three():
    t=Tune('waltz',150,3,'''Dmaj7|Bm7|Em7|A7|F#m7|Bm7|Em7|A7|Dmaj7|D7|Gmaj7|Gm6|F#m7|B7|Em7|A7|
    Gmaj7|C#m7b5|F#7|Bm7|E7|E7|Em7|A7|Dmaj7|D7|Gmaj7|Gm6|F#m7|B7|Em7 A7|D6''',.64,5)
    R=t.R; p=38
    for b in range(32):
        c=t.at(b*3); r=near([c['b']],38,30,46); f=near([(c['r']+(6 if 'b5' in c['q'] else 7))%12],r+5,33,50)
        t.add('bass',b*3,r,1.9 if b%2==0 else .95,104); 
        if b%2: t.add('bass',b*3+1,near([tones(c)[1]],r+4,30,50),.95,90)
        t.add('bass',b*3+2,f if b%4!=3 else near([t.at(b*3+3)['b']],r,30,50)+1,.95,92)
        s=b*3; D=lambda q,n,v:t.add('drums',s+q,n,.2,max(10,int(v+R.gauss(0,4))))
        for q,v in((0,92),(1,72),(1.5,54),(2,80),(2.5,50)): D(q,51,v)
        D(1,44,70); D(0,36,56)
        if R.random()<.4: D(1.5,38,36)
        if R.random()<.5: D(2.5,36,60)
        if b%8==7: D(1,48,78);D(1.5,47,76);D(2,45,86);D(2.5,43,92)
        if b%8==0: D(0,49,92)
    comp(t,vel=60,pats=[[(0,1.4),(1.5,1)],[(1,.4),(2.5,.4)],[(.5,1.8)],[(0,.4),(1.5,1.2)]])
    for s,l,c in t.ch:  # vibes and celesta arpeggios over the comping
        v=sorted(near([q],74,67,84) for q in color(c)); 
        for i,o in enumerate((0,.5,1,1.5,2,2.5)):
            if o<l and R.random()<.7: t.add('piano',s+o,v[[0,2,1,3,2,1][i]%len(v)]+(12 if R.random()<.2 else 0),.9,46+R.randint(0,10))
    M='''A5:2v F#5:1|D5:2 C#5:.5 D5:.5|G5:2v F#5:1|E5:3v|C#6:2v A5:1|F#5:2 E5:.5 F#5:.5|B5:2v A5:1|G5:1 E5:1 C#5:1|
    A5:2v F#5:1|A5:1 C6:1 A5:1|B5:3v|Bb5:2 D6:1|A5:2v C#6:1|B5:1 A5:1 D#5:1|G5:1.5 F#5:.5 E5:1|C#5:1 E5:1 G5:1|
    F#5:1 B5:1 D6:1|C#6:2v B5:1|A#5:2 C#6:1|B5:3v|G#5:1 B5:1 D6:1|C#6:1.5 B5:.5 G#5:1|G5:1 B5:1 D6:1|E6:2v C#6:1|
    D6:2v A5:1|C6:2v A5:1|B5:1 D6:1 F#6:1|E6:2v Bb5:1|A5:2 C#6:1|D#6:1 C#6:1 B5:1|G5:1 B5:1 C#6:1|D6:2v r:1'''
    chk(M,3); m=melody(M)[0]
    section(t,SAX,[(b,p-12 if p>79 else p,d,a) for b,p,d,a in m if b<72 or b>=0],86,dbl=False,drop2=True)
    for b,p,d,a in m:
        t.add('fl',b,p+(0 if p>76 else 12) if b>=24 else p,d,86,a)
    strings(t,[(b,p,d,a) for b,p,d,a in m],90,0)
    for b,p,d,a in m:
        if b>=72: t.add('vn1',b,p+12 if p<79 else p,d,96,a)
    ph=62
    for s,l,c in t.ch:
        y=near(color(c)[:2],ph,55,69);ph=y; t.add('hn',s,y,l,80);t.add('hn2',s,near(color(c),y-5,50,y-2),l,76)
        ar=sorted(near([q],60+12*k,48,90) for q in tones(c) for k in(0,1))
        for i in range(int(l*2)): t.add('harp',s+i*.5,ar[i%len(ar)],1.5,64+(12 if i==0 else 0))
        if s>=48: t.add('cel',s+1,near(color(c),86,79,96),1,62); t.add('cel',s+2,near(color(c),90,79,98),1,56)
        hi=s>=72
        bones(t,TB[:4]+(['tba'] if hi else []),[(s,l*.95,'')],92 if hi else 70)
        if not hi and int(s/3)%2: section(t,['mute','tp2','tp3'],[(s+1.5,near(color(c),76,71,81),.9,'')],78,n=3)
    section(t,TP,[(b,p if p<=85 else p-12,d,a) for b,p,d,a in m if b>=72],108)
    section(t,TP,[(b,p,d,a) for b,p,d,a in m if 60<=b<72 and p>=74],84)
    for b in(24,48,72,96): gliss(t,b,t.at(b-.5),span=1.5); 
    run(t,72,t.at(71),top=93,n=6,step=.5); timp(t,48,43,1.5,90); timp(t,72,38,3,118); timp(t,84,43,0,100)
    solo(t,'lts',54,81,66,92,density=.8)
    return finish(t,{'strings':3,'orch':3,'saxes':-1.5})
def four():
    t=Tune('shout',208,4,'|'.join(['Bb7|Eb7|Bb7|Bb7|Eb7|Edim7|Bb7|G7b9|Cm7|F7|Bb7 G7|Cm7 F7']*3),.61,21)
    walk(t); comp(t,vel=70); freddie(t)
    C1='''r:.5 F4:.5 G4:.5 Bb4:.5 D5:1^ r:.5 Bb4:.5|Db5:.5 Bb4:.5. r:.5 G4:.5 r:2|r:.5 F4:.5 G4:.5 Bb4:.5 D5:1^ r:.5 Bb4:.5|F5:.5 D5:.5. r:.5 Bb4:.5~ r:2|r:.5 G4:.5 Bb4:.5 C5:.5 Db5:1^ r:.5 Bb4:.5|E5:.5 Db5:.5. r:.5 Bb4:.5 r:2|r:.5 F4:.5 G4:.5 Bb4:.5 D5:1^ r:.5 F5:.5|F5:.5 D5:.5. r:.5 B4:.5 Ab4:.5 G4:.5. r:1|G5:1> Eb5:.5 C5:.5. r:.5 Bb4:.5 D5:.5 Eb5:.5|F5:.5 Eb5:.5 C5:.5 A4:.5. r:.5 C5:.5. r:1|D5:.5 Bb4:.5. r:.5 G4:.5 B4:.5 D5:.5 F5:1|Eb5:.5 C5:.5. r:.5 A4:.5. r:2'''
    chk(C1,4)
    section(t,SAX,melody(C1,0)[0],98,dbl=True); section(t,SAX,melody(C1,48)[0],104,dbl=True)
    # sax soli in the last chorus: running eighths harmonised under the shout
    solo(t,'zz',66,82,72,96,density=.95); z=[e for e in t.parts.pop('zz') if 96<=e[0]<142]
    section(t,SAX,[(b,p,d,a) for b,p,d,v,a in z],92,drop2=True)
    def br(b,d,a,ctr,v): c=t.at(b); section(t,TP,[(b,near(tones(c),ctr,72,87),d,a)],v); bones(t,TB,[(b,d,a)],v-4)
    hits=[]
    for ch,up in((0,0),(48,5)):
        for bar in(1,3,5):
            hits+=[(ch+bar*4+2.5,.4,'.>',up),(ch+bar*4+3.5 if up else ch+bar*4+3,.4,'.>',up)]
        hits+=[(ch+31,.4,'.',up),(ch+31.5,.4,'.>',up),(ch+39,.9,'>~',up),(ch+46,.4,'.',up),(ch+46.5,1.3,'>',up)]
    for b,d,a,u in hits: br(b,d,a,77+u,108+u)
    C3='''r:1 D6:.5.> r:.5 D6:1> Bb5:.5. r:.5|r:.5 Db6:1.5>~ r:2|r:1 D6:.5.> r:.5 D6:1> F6:.5. r:.5|D6:.5 Bb5:.5. r:3|r:.5 Db6:.5. r:.5 Db6:.5. Bb5:.5 Db6:.5. r:1|E6:2>v~ r:2|r:.5 D6:.5. r:.5 D6:.5. F6:1.5> r:.5|D6:.5 B5:.5. r:.5 G5:.5. r:2|Eb6:3>v D6:.5 C6:.5|C6:.5. Eb6:1> A5:.5. r:2|Bb5:.5 D6:.5. r:.5 F6:1.5> r:1|r:.5 Eb6:.5. r:.5 C6:.5 A5:.5 C6:.5. r:1'''
    chk(C3,4); m=melody(C3,96)[0]; section(t,TP,m,118); bones(t,TB,[(b,d,a) for b,p,d,a in m],112)
    guide(t,0,48,72,76); guide(t,48,96,82,81); strings(t,[(b,p,d,a) for b,p,d,a in m if d>=1],104,0); guide(t,96,144,92,86)
    for b in(48,96,144): c=t.at(b-.5); run(t,b,c,top=91,n=8,step=.5,vel=98); gliss(t,b,c,span=2)
    timp(t,48,46,3,104); timp(t,96,46,4,124); 
    for b in(108,112,116,128,136): timp(t,b,{10:46,3:39,4:40,7:43,0:48,5:41}[t.at(b)['r']],0,104)
    swingdrums(t,hits=[b for b,d,a,u in hits if '>' in a]+[q for q,p,d,a in m if '>' in a],crash=(0,48,96,112),fast=True)
    solo(t,'ltp',62,84,74,104,density=.95)
    return finish(t)
def ending():
    t=Tune('end',120,4,'Bb7|Eb7 Edim7|Bb6|Bbmaj7|Bbmaj7',.62,3)
    m,_=melody('F5:.5 G5:.5 Bb5:.5 D6:.5.> r:.5 Bb5:.5 D6:1>|Db6:.5. Db6:.5. r:.5 E6:1.5> r:1|D6:.5.> r:.5 F6:7>v')
    section(t,TP,m,120);bones(t,TB,[(b,d,a) for b,p,d,a in m],116);section(t,SAX,[(b,p-12,d,a) for b,p,d,a in m],112,dbl=True)
    strings(t,m,112); 
    for b,p,d,a in m: t.add('hn',b,p-12,d,112);t.add('hn2',b,p-17 if d<2 else 62,d,108)
    t.add('bass',0,34,1,110);t.add('bass',1,38,1,106);t.add('bass',2,41,1,106);t.add('bass',3,44,.9,106);t.add('bass',4,39,1.9,110);t.add('bass',6,40,1.9,110);t.add('bass',8,34,.5,115);t.add('bass',9,34,8,118)
    for x in(46,53,58,62,65,69,74): t.add('piano',9,x,8,100)
    gliss(t,9,t.at(12),40,98,1.5); gliss(t,14,t.at(12),40,98,3); timp(t,9,46,1,124); 
    for i in range(56): t.add('timp',9.2+i*.125,46,.2,int(50+60*i/56))
    timp(t,16.4,46,0,127)
    for b,n,v in((0,49,110),(0,36,110),(1.5,38,100),(3,38,110),(3,36,110),(4,38,105),(4.5,38,105),(5.5,49,115),(5.5,36,112),(7,38,90),(7.33,48,96),(7.66,43,104),(8,49,115),(8,36,115),(9,49,127),(9,57,124),(9,36,124),(16.4,49,127),(16.4,57,127),(16.4,36,127)): t.add('drums',b,n,1,v)
    for i in range(50): t.add('drums',9.5+i*.135,51 if i%2 else 59,.2,int(50+i))
    w=0
    for bs in ['drums','bass','piano','saxes','tpts','bones','strings','orch']:
        x=render(t,WHO[bs],1,4,bs); w=w+level(fx(level(x,-20),BUS[bs][1]),BUS[bs][0]+(3 if bs in('strings','orch') else 0))
    w=fx(w*1.1,[Limiter(-1,150)]); n=int(12.2*SR); w=w[:n]; w[-SR*2:]*=np.linspace(1,0,SR*2)[:,None]**1.5; mp3(w,'ending',128)
def shots():
    """one-shot sprite for notes the player triggers"""
    t=Tune('shots',60,4,'Bb7',.5); seq=[];w=[];pos=0
    def grab(name,part,ps,d,vel,bus,db,art='',ln=1.6):
        nonlocal pos
        for p in ps:
            q=Tune('s',60,4,'Bb7',.5); names=[part] if isinstance(part,str) else part
            for k,nm in enumerate(names): q.add(nm,0,p if len(names)==1 else p,d,vel,art)
            x=fx(render(q,names,1,3,'sh'),BUS[bus][1])[:int(ln*SR)]; x=x/ (np.abs(x).max()+1e-6)*10**(db/20); x[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR))[:,None]
            seq.append([name,p,round(pos,4),ln]); w.append(x); w.append(np.zeros((int(.1*SR),2),np.float32)); pos+=len(x)/SR+.1
    grab('vib','vib',[65,72,79,86],1.2,96,'orch',-8,ln=1.5)
    grab('tp',['tp1','tp3'],[60,65,70,75,80],.42,112,'tpts',-5,'^',ln=1.3)
    grab('sax',['as1','as2'],[60,66,72,78],.42,108,'saxes',-6,'^',ln=1.3)
    grab('harp','harp',[60,67,74,81],1.4,90,'orch',-8,ln=1.6)
    grab('crash','drums',[49],1.5,118,'drums',-6,ln=2.6); grab('splash','drums',[55],1,110,'drums',-8,ln=1.4)
    grab('timp','timp',[41],1.5,118,'orch',-5,ln=2); grab('choke','drums',[52],1,110,'drums',-8,ln=1.6)
    q=Tune('s',60,4,'Bb7',.5)
    for i,p in enumerate([x for x in range(48,98) if x%12 in(0,2,4,7,9)]): q.add('harp',i*.035,p,1.5,70+i)
    x=fx(render(q,['harp'],1,4,'g'),BUS['orch'][1])[:int(2.4*SR)]; x=x/np.abs(x).max()*.42; seq.append(['gliss',60,round(pos,4),2.4]); w.append(x); pos+=len(x)/SR
    q=Tune('s',60,4,'Bb7',.5)  # brass fall for mistakes
    for nm,p in zip(['tb1','tb2','tb3','tp4'],[62,58,53,65]): q.add(nm,0,p,.7,100,'~')
    x=fx(render(q,['tb1','tb2','tb3','tp4'],1,3,'f'),BUS['bones'][1])[:int(1.6*SR)]; x=x/np.abs(x).max()*.5; seq.append(['fall',60,round(pos,4),1.6]); w.append(x); pos+=len(x)/SR
    mp3(np.concatenate(w),'shots',112); return seq
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor as X
    with X(5) as ex:
        f={k:ex.submit(g) for k,g in dict(blue=one,mambo=two,waltz=three,shout=four,_e=ending,shots=shots).items()}
        out={k:v.result() for k,v in f.items()}
    out.pop('_e'); open(HERE+'/../js/score.js','w').write('const SCORE = '+json.dumps(out)+';\n'); os.system(f'ls -la {OUT}')
