import numpy as np, wave
SR=44100; DUR=60.0; B=0.5
N=int(SR*DUR); rng=np.random.default_rng(11)
L=np.zeros(N); R=np.zeros(N)       # drums / fx / leads (not ducked)
Lb=np.zeros(N); Rb=np.zeros(N)     # bass + pads (ducked)
def put(bufL,bufR,sig,t,pan=0.0,g=1.0):
    i=int(t*SR)
    if i<0 or i>=N: return
    s=sig[:N-i]*g
    bufL[i:i+len(s)]+=s*(1-max(pan,0)); bufR[i:i+len(s)]+=s*(1+min(pan,0))
def tt(d): n=int(d*SR); return np.arange(n)/SR
def kick():
    t=tt(.38); f=48+120*np.exp(-t*26); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*8.5)
def clap():
    t=tt(.24); x=np.diff(rng.standard_normal(len(t)),prepend=0); return x*np.exp(-t*22)*.33
def hat(o=False):
    t=tt(.3 if o else .05); x=np.diff(rng.standard_normal(len(t)),prepend=[0,0],n=2); return x*np.exp(-t*(14 if o else 90))*(.14 if o else .17)
def tick(f0=1900): t=tt(.05); return np.sin(2*np.pi*f0*t)*np.exp(-t*90)*.5
def pop(f0): t=tt(.18); f=f0*(1+.6*np.exp(-t*30)); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*22)*.5
def bass(fr,d): t=tt(d); ph=2*np.pi*fr*t; s=(2*((fr*t)%1)-1)*.6+np.sin(ph)*.7; return s*np.minimum(t/.004,1)*np.exp(-t/(d*.9))*.5
def pluck(fr): t=tt(.32); s=sum(np.sin(2*np.pi*fr*k*t)/k for k in (1,2,3,4)); return s*np.minimum(t/.003,1)*np.exp(-t/.11)*.2
def pad(fr,d): t=tt(d); s=sum(np.sin(2*np.pi*fr*(1+x)*t) for x in(-.005,0,.005)); return s*np.minimum(t/.5,1)*np.clip((d-t)/.7,0,1)*.06
def whoosh(d=.8):
    t=tt(d); x=rng.standard_normal(len(t)); y=np.cumsum(x); y=y-np.concatenate([np.zeros(300),y[:-300]]); y/=np.abs(y).max()
    return y*np.sin(np.pi*np.clip(t/d,0,1))**1.4*.55
def boom(): t=tt(1.5); return np.sin(2*np.pi*np.cumsum(36+34*np.exp(-t*7))/SR)*np.exp(-t*2.8)*1.0
def riser(d,hi=True):
    t=tt(d); x=rng.standard_normal(len(t)); k=np.convolve(x,np.ones(6)/6,'same'); return k*(t/d)**2*.4
def snare(): t=tt(.18); x=rng.standard_normal(len(t)); return (x*.5+np.sin(2*np.pi*190*t))*np.exp(-t*28)*.4
mid=lambda m:440*2**((m-69)/12)
prog=[(38,[50,53,57]),(34,[46,50,53]),(41,[53,57,60]),(36,[48,52,55])]
kicks=[]
def groove(t): return (3<=t<8.5) or (10<=t<46) or (55<=t<57.5)
# intro ticks
for s in (0,1,2): put(L,R,tick(2000),s,g=1.0)
for s in (.5,1.5,2.5): put(L,R,tick(1300),s,g=.45)
put(L,R,riser(1.5),1.5)
put(L,R,boom(),3.0,g=.9)
nbeats=int(DUR/B)
for b in range(nbeats):
    t=b*B; ci=((b-6)//8)%4 if b>=6 else 0
    root,tri=prog[ci]
    if t>=3 and t<58.5 and b%8==6 or (t>=3 and b==6):
        pass
    if t>=3 and (b-6)%8==0 and t<58:
        for m in tri: put(Lb,Rb,pad(mid(m),4.0),t,pan=.25*((m%3)-1))
    on=groove(t)
    if on:
        put(L,R,kick(),t,g=.95); kicks.append(t)
        if b%2==1: put(L,R,clap(),t)
        put(L,R,hat(),t+B/2,pan=.3)
        put(L,R,hat(True),t+B/2,pan=-.3,g=.5) if b%4==3 else None
        put(Lb,Rb,bass(mid(root),B*.45),t+B/2,g=1.0)
        put(Lb,Rb,bass(mid(root),B*.4),t,g=.0)
    elif 46<=t<52.9 or 3<=t<8.5:
        put(L,R,hat(),t+B/2,pan=.3,g=.8)
        if t>=46: put(Lb,Rb,bass(mid(root),B*.45),t+B/2,g=.7)
    if 3<=t<57.5 and not (8.5<=t<10):
        arp=[tri[0]+12,tri[1]+12,tri[2]+12,tri[1]+24]
        for k in range(2):
            put(L,R,pluck(mid(arp[(b*2+k)%4])),t+k*B/2,pan=((b+k)%2-.5)*.8,g=.8 if 10<=t<46 or t>=55 else .5)
# pre-drop snare roll 8.5-10 and 52.9-55
def roll(t0,t1):
    t=t0; step=.25
    while t<t1-.01:
        put(L,R,snare(),t,g=.5+.5*(t-t0)/(t1-t0)); step=max(.06,step*.93); t+=step
roll(8.5,10.0); roll(52.9,55.0)
put(L,R,riser(1.5),8.5,g=.8); put(L,R,riser(2.1),52.9,g=.9)
put(L,R,boom(),10.0); put(L,R,boom(),55.0,g=.9)
for c in (5,13,22,34,46,55): put(L,R,whoosh(),c-.4,g=.9)
# versus / slider / chat accents
put(L,R,boom(),23.0,g=.6)
for i in range(4): put(L,R,pop(900+i*150),22+(110+40*i)/30,pan=.3)
put(L,R,boom(),31.5,g=.5)
put(L,R,riser(3.3),35.67,g=.35)
for k,(at,hi) in enumerate([(20,0),(75,1),(135,0),(190,1)]): put(L,R,pop(520 if not hi else 780),46+at/30,pan=-.3 if not hi else .3,g=1.1)
put(L,R,boom(),53.73,g=.5)
# final chord + end tick
for m in [50,53,57,62]: put(Lb,Rb,pad(mid(m),4.2),55.0,g=1.6)
put(L,R,tick(1500),59.0,g=.8)
# sidechain
duck=np.ones(N)
for kt in kicks:
    i=int(kt*SR); n=int(.22*SR); e=np.arange(n)/SR
    duck[i:i+n]=np.minimum(duck[i:i+n],(1-.75*np.exp(-e*14)))
L+=Lb*duck; R+=Rb*duck
pk=max(abs(L).max(),abs(R).max()); fade=np.clip((DUR-np.arange(N)/SR)/1.5,0,1)
st=np.stack([L/pk*.89*fade,R/pk*.89*fade],1)
with wave.open('public/music.wav','wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype('<i2').tobytes())
