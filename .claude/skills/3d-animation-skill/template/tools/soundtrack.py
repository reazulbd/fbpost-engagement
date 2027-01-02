"""python3 tools/soundtrack.py  ->  mix.wav = voice (voice48.wav, optional) + original music + effects, all from cues.json.
Everything is synthesised here, so there is no licence to clear. Music and effects step back while the voice speaks.
cues.json: {"end": 15, "mood": "day" | "night",
  "music": [["light", from, to], ["groove", from, to], ["full", from, to], ["final", at], ["mystery", from, to]],   light = marimba, groove = drums and bass, full = with melody
  "music_level": 1.8,   optional: louder or softer music, 1 = normal
  "fx": [["name", seconds, volume, left-right -1..1, arguments...]]}   names: see FX below"""
import json,os,wave,numpy as np
from scipy.signal import butter,sosfilt
Q=json.load(open('cues.json'));SR=48000;END=Q['end'];N=int(END*SR);rng=np.random.default_rng(41);B=.5 # 120 BPM: a beat every half second
T=lambda d:np.arange(int(d*SR))/SR
def filt(x,f,k='low',o=2): return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
L=np.zeros(N+SR*4);R=np.zeros(N+SR*4);SL=np.zeros(N+SR*4);SRr=np.zeros(N+SR*4)
def put(x,t,g=1,p=0,fx=False):
    i=int(max(0,t)*SR);a,b=(SL,SRr) if fx else (L,R);n=min(len(x),len(a)-i);a[i:i+n]+=x[:n]*g*min(1,1-p);b[i:i+n]+=x[:n]*g*min(1,1+p)
nz=lambda d:rng.uniform(-1,1,int(d*SR))
def kick():
    x=T(.32);return np.sin(2*np.pi*(48*x+ (150/30)*(1-np.exp(-30*x))))*np.exp(-9*x)+.3*nz(.32)*np.exp(-250*x)
def clap():
    x=T(.22);n=filt(nz(.22),[900,7000],'band');return n*(np.exp(-22*x)+sum(np.where(x>q,np.exp(-200*(x-q).clip(0)),0)*.6 for q in(0,.011,.022)))
def hat(d=.05): x=T(d);return filt(nz(d),7000,'high')*np.exp(-x*(3/d))
def saw(f,d,det=(0,)): x=T(d);return sum(2*((f*(1+c)*x+rng.random())%1)-1 for c in det)/len(det)
def tom(f,d=.5): x=T(d);return np.sin(2*np.pi*(f*x+(f*.6/18)*(1-np.exp(-18*x))))*np.exp(-6*x)+.12*nz(d)*np.exp(-40*x)
K,CL,H,HO=kick(),clap(),hat(),hat(.16)
m=lambda n:440*2**((n-69)/12)


CH={'day':[(48,[64,67,72]),(43,[62,67,71]),(45,[60,64,69]),(41,[60,65,69])],'night':[(38,[62,65,69]),(46,[62,65,70]),(41,[60,65,69]),(36,[60,64,67])]}
PR=CH[Q.get('mood','day')]
def pluck(n,d=.32,br=1): x=T(d);return filt(saw(m(n),d,(-.005,.005)),2600*br)*np.exp(-x*13)+.35*np.sin(2*np.pi*m(n)*x)*np.exp(-x*9)
def stab(ch,d=.28): x=T(d);return sum(filt(saw(m(n),d,(-.007,0,.007)),3600) for n in ch)/3*np.exp(-x*9)
def bass(n,d): x=T(d);f=m(n-12);return np.tanh(2.2*np.sin(2*np.pi*f*x)+.5*filt(saw(f*2,d),500))*np.minimum(1,x*200)*np.exp(-x*3.2)*np.minimum(1,(d-x)*60)
HOOK=[0,None,1,None,2,None,None,3,None,2,None,1,None,2,None,None]
def play(k0,k1,drums=True,lead=True,bs=True,lv=1):
    for k in range(k0,k1):
        t=k*B;root,ch=PR[(k//4)%4]
        if drums:
            put(K,t,1.0*lv)
            if k%2: put(CL,t,.5*lv)
            put(HO,t+B/2,.2*lv,.25)
            for q in(0,.25,.75): put(H,t+B*q,.1*lv,-.3)
            if k%4==3: put(K,t+B*.75,.55*lv)
        if bs:
            for q,g in((.5,.8),(.75,.6)) if drums else ((0,.8),): put(bass(root,B*.24 if drums else B*.9),t+B*q,.42*g*lv)
            if k%4==0: put(stab(ch,.5),t,.5*lv,-.2);put(stab(ch,.5),t+.018,.35*lv,.5)
            elif k%4==2: put(stab(ch),t+B/2,.45*lv,.2)
        if lead:
            for j in range(4):
                h=HOOK[(k%4)*4+j]
                if h is not None: put(pluck((ch+[ch[0]+12])[h]+12),t+j*B/4,.3*lv,.4*(-1)**j);put(pluck((ch+[ch[0]+12])[h]+12),t+j*B/4+.1875*2,.09*lv,-.5*(-1)**j)
def whoosh(d=.45,lo=300,hi=5200):
    n=nz(d);x=np.linspace(0,1,len(n));o=np.zeros(len(n));l=b=0
    f=lo*(hi/lo)**np.sin(np.pi*x*.9)
    for i in range(len(n)):
        g=2*np.sin(np.pi*min(f[i],SR/7)/SR);l+=g*b;h=n[i]-l-.6*b;b+=g*h;o[i]=b
    return o*np.sin(np.pi*x)**1.6*.55
def boom(): x=T(1.1);return np.tanh(2*(np.sin(2*np.pi*(38*x+3.2*(1-np.exp(-14*x))))*np.exp(-3.6*x)))+filt(nz(1.1),1800)*np.exp(-12*x)*.7
def popx(f=420): x=T(.13);return np.sin(2*np.pi*(f*x+ f*.9*x*x*6))*np.exp(-26*x)
def ding(f=1320,d=.9): x=T(d);return sum(np.sin(2*np.pi*f*r*x)*np.exp(-x*k)*g for r,k,g in((1,5,.5),(2.01,8,.25),(3.02,12,.12)))
def click(): x=T(.05);return filt(nz(.05),[1500,6000],'band')*np.exp(-x*130)+np.sin(2*np.pi*180*x)*np.exp(-90*x)*.6
def zap(): x=T(.5);return (saw(90,.5,(0,.02))*.5+filt(nz(.5),2500,'high'))*np.exp(-7*x)*(rng.uniform(.3,1,len(x)//300+1).repeat(300)[:len(x)])
def riser(d): x=T(d);p=x/d;n=filt(nz(d),900,'high')*p**2*.5;f=220*2**(p*2);return n+np.sin(2*np.pi*np.cumsum(f)/SR)*p**2*.25
def stone(): x=T(.5);return (filt(nz(.5),900)*np.exp(-16*x)*1.6+np.sin(2*np.pi*62*x)*np.exp(-10*x))
def ring(d): x=T(d);return np.sign(np.sin(2*np.pi*28*x))*.5*np.sin(2*np.pi*2100*x)*.5+np.sin(2*np.pi*2650*x)*.2*np.sign(np.sin(2*np.pi*28*x))

def servo(d=.6,a=240,b=520): x=T(d);f=a+(b-a)*(x/d);return filt(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.25+nz(d)*.15,1600)*np.sin(np.pi*x/d)**.6
def buzz(d,f0=560,near=1.):
    x=T(d);f=f0*(1+.05*np.sin(2*np.pi*1.7*x)+.02*np.sin(2*np.pi*6.3*x+1));ph=2*np.pi*np.cumsum(f)/SR
    y=np.sin(ph)+.5*np.sin(2*ph)+.3*np.sin(3*ph)+.12*np.sin(5*ph);return y*np.sin(np.pi*x/d)**.8*(.6+.4*np.sin(2*np.pi*.9*x+near))*.3
def zapx(d=.38):
    x=T(d);g=rng.uniform(0,1,len(x)//240+1).repeat(240)[:len(x)];n=filt(nz(d),1800,'high')*g;h=np.sign(np.sin(2*np.pi*100*x))*filt(nz(d),[700,6000],'band');return (n+h*.9)*np.exp(-9*x)+np.sin(2*np.pi*70*x)*np.exp(-22*x)*.9
def hiss(d): x=T(d);return filt(nz(d),[2500,11000],'band')*np.minimum(1,x*40)*np.minimum(1,(d-x)*30)*.6
def hum(d): x=T(d);return (np.sin(2*np.pi*100*x)+.6*np.sin(2*np.pi*200*x)+.3*np.sign(np.sin(2*np.pi*100*x)))*np.sin(np.pi*x/d)**.4*.35
def drone(root,d): x=T(d);return filt(sum(saw(m(root+q),d,(-.004,.004)) for q in(0,7,12)),520)*np.sin(np.pi*x/d)**.5*.5
def mar(n,d=.5): x=T(d);f=m(n);return (np.sin(2*np.pi*f*x)+.28*np.sin(2*np.pi*4*f*x)*np.exp(-30*x))*np.exp(-9*x)
def motor(d,f0=190): x=T(d);f=f0*(1+.03*np.sin(2*np.pi*3*x));ph=2*np.pi*np.cumsum(f)/SR;return (filt(np.sign(np.sin(ph))*.4+.5*np.sin(2*ph),1500)+.35*filt(nz(d),[1800,6000],'band'))*np.minimum(1,x*12)*np.minimum(1,(d-x)*10)*.32
def snip(): x=T(.05);return filt(nz(.05),[2500,9000],'band')*np.exp(-x*110)

def chirp(f0=360,n=6): return sum(np.pad(popx(f0+50*i),(int(i*.11*SR),int((n-i)*.11*SR)))[:int((.13+n*.11)*SR)] for i in range(n))
def crackle(d=1.,rate=15):
    o=np.zeros(int((d+.1)*SR))
    for i in range(int(d*rate)):
        k=int((i/rate+rng.uniform(0,.03))*SR);c=snip();o[k:k+len(c)]+=c
    return o
def plop(): # a pebble falls into still water: a small slap, then a bubble whose note climbs
    x=T(.45);f=330+520*(x/.16).clip(0,1)**1.6;b=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-15*x)*np.minimum(1,x*90);return .35*filt(nz(.45),[700,5000],'band')*np.exp(-42*x)+b+.35*np.pad(b,(int(.13*SR),0))[:len(b)]
def ektara(n=50,d=1.6): # one plucked gut string on a gourd
    p=int(SR/m(float(n)));y=np.zeros(int(d*SR));y[:p]=filt(rng.uniform(-1,1,p),2600)
    for i in range(p+1,len(y)): y[i]+=.4985*(y[i-p]+y[i-p-1])
    return filt(y/np.abs(y).max(),[70,3200],'band')*np.minimum(1,(d-T(d))*6)*1.4
def ripple(d=2.5): # water lapping at the boat
    x=T(d);return filt(nz(d),[350,1500],'band')*(.35+.65*np.sin(np.pi*x*1.1+.4)**2)*np.sin(np.pi*x/d)*.5
def drone2(root=38,d=8): return drone(root,d) # a dark held chord under a mystery
def dhenki(): # rice pounder: the beam creaks, the pestle drops into the hole
    x=T(.75);c=filt(saw(1,.75)*0+np.sin(2*np.pi*np.cumsum(330+90*np.sin(2*np.pi*3*x))/SR)*(.5+.5*np.sign(np.sin(2*np.pi*34*x))),[300,1800],'band')*np.exp(-((x-.1)/.09)**2)*.12
    k=(np.sin(2*np.pi*(74*x+2.2*(1-np.exp(-30*x))))*np.exp(-11*x)+.9*filt(nz(.75),1500)*np.exp(-34*x)+.35*np.sin(2*np.pi*310*x)*np.exp(-40*x));return np.pad(k,(int(.0*SR),0))[:len(x)]*1.5+c[::-1]*.6
def crickets(d=6): # night insects
    x=T(d);o=np.zeros(len(x))
    for f,r,p in((4100,2.1,0),(4650,1.6,.4),(3700,1.15,.8)):o+=np.sin(2*np.pi*f*x)*np.clip(np.sin(2*np.pi*(r*x+p)),0,1)**3*(.5+.5*np.sin(2*np.pi*31*x))*.16
    return o*np.minimum(1,x*2)*np.minimum(1,(d-x)*2)
def birds(d=6):
    o=np.zeros(int(d*SR)+SR)
    for i in range(int(d*1.5)):
        q=rng.uniform(.09,.2);x=T(q);f0=rng.uniform(2200,3600);y=np.sin(2*np.pi*np.cumsum(f0+rng.uniform(-900,900)*np.sin(np.pi*x/q*rng.choice([1,2])))/SR)*np.sin(np.pi*x/q)**2*rng.uniform(.06,.2);k=int(rng.uniform(0,d)*SR)
        for j in range(rng.integers(1,4)):
            n=k+int(j*(q+.05)*SR);o[n:n+len(y)]+=y[:max(0,len(o)-n)]
    return o
def bricks(d=3,rate=7): # many bricks laid one after another
    o=np.zeros(int((d+.3)*SR))
    for i in range(int(d*rate)):
        x=T(.09);y=(filt(nz(.09),[600,3800],'band')*np.exp(-x*70)+.4*np.sin(2*np.pi*rng.uniform(420,760)*x)*np.exp(-x*60))*rng.uniform(.35,1);k=int((i+rng.uniform(0,.7))/rate*SR);o[k:k+len(y)]+=y
    return o*np.linspace(.7,1,len(o))
FX=dict(dhenki=dhenki,crickets=crickets,birds=birds,bricks=bricks,drone=drone2,plop=plop,ektara=ektara,ripple=ripple,whoosh=whoosh,boom=boom,pop=popx,pops=chirp,ding=ding,click=click,zap=zapx,riser=riser,thud=stone,servo=servo,buzz=buzz,hiss=hiss,hum=hum,motor=motor,crackle=crackle)
for kind,*a in Q.get('music',[]):
    k0=round(a[0]/B);k1=round(min(a[1],END)/B) if len(a)>1 else 0
    if kind=='light':
        for k in range(k0,k1):
            t=k*B;ch=PR[(k//4)%4][1]
            for j,h in enumerate((0,2,1,2)):
                if (k*4+j)%3!=2: put(mar(ch[h]),t+j*B/4,.2,.35*(-1)**j)
            if k%4==0: put(bass(PR[(k//4)%4][0],.9),t,.4)
    elif kind=='mystery': # held dark chords, a few far bell notes, a slow heartbeat
        t=a[0];i=0
        while t<min(a[1],END)-1:
            d=min(8.6,min(a[1],END)-t+.4);put(drone(PR[i%4][0],d),t,.5);ch=PR[i%4][1]
            for j,h in enumerate((0,2,1)): put(mar(ch[h]+(12 if j==1 else 0),1.8),t+.5+j*2.5,.3,.4*(-1)**j)
            for j in range(int((d-.5)//2)): put(tom(52,.7),t+j*2,.3);put(tom(48,.6),t+j*2+.28,.18)
            t+=8;i+=1
    elif kind in('groove','full'): play(k0,k1,lead=kind=='full')
    elif kind=='final':
        x=T(2);root,ch=PR[0];put(sum(filt(saw(m(n),2,(-.006,0,.006)),3600) for n in[root-12,root]+ch+[ch[0]+12])/6*np.exp(-x*1.9),k0*B,.9);put(K,k0*B,1.)
    else: raise SystemExit('unknown music part: '+kind)
for name,t,*r in Q.get('fx',[]):
    if name not in FX: raise SystemExit(f'unknown effect {name}; use one of '+', '.join(FX))
    put(FX[name](*r[2:]),t,r[0] if r else .5,r[1] if len(r)>1 else 0,True)
V=np.zeros(N);env=np.zeros(N)
if os.path.exists('voice48.wav'):
    w=wave.open('voice48.wav');V=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2).mean(1)/32768.
    if len(V)>N: raise SystemExit(f'the voice is {len(V)/SR:.1f} s but the film ends at {END} s')
    V=filt(np.pad(V,(0,N-len(V))),80,'high');V/=np.sqrt((V[np.abs(V)>.01]**2).mean());V=np.tanh(V*.19*1.6)/1.6*1.05
    env=np.sqrt(np.convolve(V**2,np.ones(2400)/2400,'same'));env=filt((env>.02).astype(float),5,'low',1).clip(0,1)
gm=.4*Q.get('music_level',1)*(1-.62*env);gs=.36*(1-.42*env);out=[]
for a,s in((L,SL),(R,SRr)):
    y=V*1.25+a[:N]*gm+s[:N]*gs;y[:96]*=np.linspace(0,1,96);y[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR));out.append(np.tanh(y*1.05))
on=env>.8;db=lambda z:round(float(20*np.log10(np.sqrt((z**2).mean())+1e-9)),1)
if on.any(): print('while the voice speaks: voice',db(V[on]*1.25),'dB, music',db((L[:N]*gm)[on]),'dB, effects',db((SL[:N]*gs)[on]),'dB (music and effects should sit 11 dB or more below the voice)')
y=np.stack(out,1);y/=np.abs(y).max()*1.12
w=wave.open('mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype('<i2').tobytes());w.close();print('mix.wav',END,'s')
