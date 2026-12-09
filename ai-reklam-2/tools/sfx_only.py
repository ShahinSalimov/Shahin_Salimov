import numpy as np, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100; DUR=60.0; B=0.5; N=int(SR*DUR)
rng=np.random.default_rng(21)
def bus(): return [np.zeros(N),np.zeros(N)]
D,Dr,Bs,Pd,Pl,Ld,Fx,Sx=bus(),bus(),bus(),bus(),bus(),bus(),bus(),bus()
def put(b,sig,t,pan=0.0,g=1.0):
    i=int(t*SR)
    if i<0 or i>=N: return
    s=sig[:N-i]*g
    b[0][i:i+len(s)]+=s*(1-max(pan,0)); b[1][i:i+len(s)]+=s*(1+min(pan,0))
def tt(d): return np.arange(int(d*SR))/SR
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def mid(m): return 440*2**((m-69)/12)
def saw(f,t,nh=None):
    nh=nh or max(1,min(40,int(12000/f))); y=np.zeros(len(t))
    for k in range(1,nh+1): y+=np.sin(2*np.pi*f*k*t)/k
    return y*(2/np.pi)
# ---- instruments
def kick(g=1.0):
    t=tt(.45); f=42+140*np.exp(-t*30); body=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*7.5)
    click=hp(rng.standard_normal(len(t)),2500)*np.exp(-t*300)*.25
    return np.tanh((body+click)*1.6)*g
def snare(g=1.0):
    t=tt(.3); n=bp(rng.standard_normal(len(t)),1200,9000)*np.exp(-t*20)
    tone=np.sin(2*np.pi*(190+60*np.exp(-t*40))*t)*np.exp(-t*30)
    return (n*.7+tone*.6)*g
def clap(g=1.0):
    t=tt(.35); x=bp(rng.standard_normal(len(t)),900,5000)
    e=np.zeros(len(t))
    for k,d in enumerate((0,.011,.022)): 
        i=int(d*SR); e[i:]+=np.exp(-(t[:len(t)-i])*140)*.5
    e+=np.exp(-t*18)*.6*(t>.03)
    return x*e*g
def hat(o=False,g=1.0):
    t=tt(.28 if o else .06); x=hp(rng.standard_normal(len(t)),7000); return x*np.exp(-t*(16 if o else 110))*(.22 if o else .2)*g
def crash(d=2.2,g=1.0):
    t=tt(d); x=hp(rng.standard_normal(len(t)),4500); return x*np.exp(-t*2.2)*.5*g
def tick(f0=2000):
    t=tt(.06); return np.sin(2*np.pi*f0*t)*np.exp(-t*80)*.55
def pop(f0):
    t=tt(.2); f=f0*(1+.7*np.exp(-t*35)); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*20)*.5
def bass(m,d,g=1.0):
    t=tt(d); f=mid(m); s=lp(saw(f,t,10),700)*.7+np.sin(2*np.pi*f*t)*.8
    return np.tanh(s*1.4)*np.minimum(t/.004,1)*np.clip((d-t)/.03,0,1)*.45*g
def pad_note(m,d):
    t=tt(d); y=np.zeros(len(t))
    for dt in (-.008,-.003,.003,.008): y+=saw(mid(m)*(1+dt),t,9)
    return lp(y,3200)*np.minimum(t/.9,1)*np.clip((d-t)/.9,0,1)*.07
def pluck_note(m,g=1.0):
    t=tt(.5); f=mid(m); y=np.zeros(len(t))
    for k in range(1,9): y+=np.sin(2*np.pi*f*k*t)/k*np.exp(-t*(7+k*7))
    return y*np.minimum(t/.002,1)*.38*g
def lead_note(m,d,g=1.0):
    t=tt(d); f=mid(m); vib=1+.0035*np.sin(2*np.pi*5.2*t)*np.minimum(t/.35,1); y=np.zeros(len(t))
    for dt in (-.012,-.007,-.003,0,.003,.007,.012): y+=saw(f*dt+f,t*vib,14)
    y=lp(y,6500)/7
    env=np.minimum(t/.01,1)*np.clip((d-t)/.08,0,1)
    return y*env*.7*g
def whoosh(d=.9):
    t=tt(d); x=rng.standard_normal(len(t)); f=np.linspace(300,9000,len(t))**1  # sweep via mixing of bands
    y=sum(bp(x,a,a*1.8)*np.sin(np.pi*np.clip((t-i*.04)/(d-.3),0,1))**2 for i,a in enumerate((400,900,1800,3600,7200)))
    return y/np.abs(y).max()*.55
def riser(d,g=1.0):
    t=tt(d); x=rng.standard_normal(len(t)); y=hp(x,1500)*(t/d)**2.2
    tone=np.sin(2*np.pi*np.cumsum(200+1800*(t/d)**2)/SR)*(t/d)**2*.15
    return (y*.45+tone)*g
def rev_riser(d):  # reversed crash
    return crash(d,1.0)[::-1]*.7
def boom(d=1.6,g=1.0):
    t=tt(d); return np.sin(2*np.pi*np.cumsum(34+40*np.exp(-t*6))/SR)*np.exp(-t*2.6)*g
# ---- arrangement
bt=lambda b:b*B
def chord_idx(b): 
    return 0 if b>=110 else ((b-20)//8)%4
PROG=[(38,[50,53,57,60]),(34,[46,50,53,57]),(41,[53,57,60,64]),(36,[48,52,55,59])]  # Dm Bb F C
HOOK={0:[(0,81,1.5),(1.5,77,.5),(2,74,1),(3,77,1),(4,81,1.5),(5.5,84,.5),(6,81,1),(7,77,1)],
      1:[(0,82,1.5),(1.5,79,.5),(2,77,1),(3,74,1),(4,77,1.5),(5.5,79,.5),(6,82,1),(7,86,1)],
      2:[(0,84,1.5),(1.5,81,.5),(2,77,1),(3,81,1),(4,84,1.5),(5.5,86,.5),(6,84,1),(7,81,1)],
      3:[(0,79,1.5),(1.5,76,.5),(2,79,1),(3,84,1),(4,83,1.5),(5.5,81,.5),(6,79,1),(7,76,1)]}
def kick_on(b): return 6<=b<17 or 20<=b<92 or 110<=b<118
kicks=[]
# intro
for s in (0,1,2): put(Sx,tick(2000),s,g=1.3)
for s in (.5,1.5,2.5): put(Sx,tick(1300),s,g=.6)
put(Fx,riser(3.0),0.0,g=.8); put(Fx,boom(),3.0,g=1.0); put(Fx,crash(),3.0,g=.9)
for b in range(int(DUR/B)):
    t=bt(b)
    if t>=59.5: break
    ci=chord_idx(b); root,tri=PROG[ci]
    main = 20<=b<92 or 110<=b<118
    pre = 6<=b<17
    chat = 92<=b<106
    # pads: change on 8-beat blocks anchored at 20 (and at 110, 6)
    if (b-20)%8==0 and b>=20 and b<118 or b in (6,12,110):
        blk=8 if b>=20 else (6 if b==6 else 8)
        end=min(bt(b+blk),59.8)
        if b==110: end=59.7
        for i,m in enumerate(tri[:3]+[tri[3]-12 if main else tri[0]]): 
            put(Pd,pad_note(m,end-t),t,pan=(i-1.5)*.25)
    if kick_on(b):
        put(D,kick(),t,g=.8 if pre else 1.0); kicks.append(t)
        if b%2==1: put(D,clap(),t); put(Dr,clap(),t,g=.5)
        for k,vel in enumerate((0,.55,.85,.55)) if main else ((0,1.0),):
            pass
    if main or pre:
        for k,vel in enumerate((0,.5,1.0,.5)):
            if vel>0: put(D,hat(g=vel*(1 if main else .7)),t+k*B/4,pan=.25*(-1)**k)
        if b%4==3: put(D,hat(True),t+B/2,pan=-.3,g=.6)
    if main:
        # syncopated bass, 16-step bar pattern
        if b%4==0:
            pat=[(0,0),(3,0),(6,12),(10,0),(12,7),(14,12)]
            for st,off in pat: put(Bs,bass(root+off,.17),t+st*B/4,g=1.0)
    elif pre and b%2==0:
        put(Bs,bass(root,B*.9),t,g=.7)
    if chat:
        put(D,hat(g=.6),t+B/2,pan=.3)
        if b%2==0: put(D,tick(1500),t,g=.5)
        if b%4==0: put(Bs,bass(root,1.2),t,g=.55)
    # plucks (8th-note arp, 16ths in main)
    if 3<=t<17*B or 20<=b<106 or 110<=b<118:
        arp=[tri[0]+12,tri[1]+12,tri[2]+12,tri[3]+12,tri[2]+12,tri[1]+12,tri[0]+24,tri[1]+12]
        n=4 if main else 2; stp=B/n
        for k in range(n):
            idx=(b*n+k)%8
            put(Pl,pluck_note(arp[idx],g=(.9 if main else .55 if not chat else .6)),t+k*stp,pan=((b*n+k)%2-.5)*.9)
    # lead hook
    if (20<=b<92 or 110<=b<118) and (b-20)%8==0 or b==110:
        g=(1.0 if b<68 or b>=110 else .6)
        for off,m,du in HOOK[ci]:
            put(Ld,lead_note(m if g==1.0 else m-12,du*B*.95,g=g),t+off*B,pan=.1)
# fills, risers, sections
def roll(t0,t1):
    t=t0; step=.25; 
    while t<t1-.02: put(D,snare(),t,g=.45+.55*(t-t0)/(t1-t0)); put(Dr,snare(),t,g=.3); t+=step; step=max(.055,step*.92)
roll(8.5,10.0); roll(53.0,55.0)
put(Fx,rev_riser(1.5),8.5,g=.8); put(Fx,rev_riser(2.0),53.0,g=.9)
put(Fx,riser(1.5),8.5,g=.6); put(Fx,riser(2.0),53.0,g=.7)
for tm,gg in ((10.0,1.0),(55.0,1.0)): put(Fx,boom(g=gg),tm); put(Fx,crash(g=gg),tm)
for c in (5,13,22,34,46,55): put(Sx,whoosh(),c-.4,g=1.4)
put(Sx,boom(g=.9),23.0)
for i in range(4): put(Sx,pop(900+i*150),22+(110+40*i)/30,pan=.3,g=1.5)
put(Sx,boom(g=.8),31.5); put(Sx,riser(3.3,g=.5),35.67)
for at,hi in [(20,0),(75,1),(135,0),(190,1)]: put(Sx,pop(780 if hi else 520),46+at/30,pan=.3 if hi else -.3,g=1.7)
put(Sx,boom(g=.9),53.73)
put(Sx,tick(1500),59.0,g=1.0)
# extra UI-style accents synced to visuals
def sparkle(f0):
    t=tt(.25); return np.sin(2*np.pi*f0*2*t)*np.exp(-t*26)*.22
for f0 in (22+10/30,22+18/30): put(Sx,pop(420),f0,g=1.3)
for i in range(4): put(Sx,whoosh(.35),13+(60+i*22)/30-.1,pan=-.3,g=.8)
for i in range(3): put(Sx,pop(700+i*120),34+(195+i*12)/30,pan=-.2+i*.2,g=1.3)
put(Sx,pop(980),55+46/30,g=1.6); put(Sx,sparkle(980),55+46/30,g=1.0)
put(Sx,pop(1200),46+215/30,g=1.2); put(Sx,sparkle(900),46+232/30,g=1.0)
put(Sx,pop(640),10.0+.01,g=1.2)
# ---- sends: reverb + ping-pong delay
def ir(d=1.8,seed=0):
    r=np.random.default_rng(seed); t=tt(d); x=r.standard_normal(len(t))*np.exp(-t/.5); return lp(x,6500)*(1-np.exp(-t*60))
IRL,IRR=ir(seed=1),ir(seed=2)
def reverb(src):
    mono=(src[0]+src[1])*.5; return [fftconvolve(mono,IRL)[:N]*.03,fftconvolve(mono,IRR)[:N]*.03]
def delay(src,d=.375,fb=.38,taps=4):
    out=[np.zeros(N),np.zeros(N)]; sh=int(d*SR)
    for k in range(1,taps+1):
        s=k*sh; g=fb**k; ch=k%2
        out[ch][s:]+=src[0][:N-s]*g*.7+src[1][:N-s]*g*.3
        out[1-ch][s:]+=src[1][:N-s]*g*.7+src[0][:N-s]*g*.3
    return out
duck=np.ones(N)
for kt in kicks:
    i=int(kt*SR); n=int(.3*SR); e=np.arange(n)/SR; c=1-.85*np.exp(-e*11)
    duck[i:i+n]=np.minimum(duck[i:i+n],c)
dk=lambda p:1-(1-duck)*p
sendR=[Pd[c]*.5+Pl[c]*.25+Ld[c]*.35+Dr[c]*.5+Fx[c]*.25 for c in (0,1)]
rv=reverb(sendR)
dl=delay([Pl[0]*.4+Ld[0]*.5,Pl[1]*.4+Ld[1]*.5])
import wave as _w
from scipy.io import wavfile
def _rms(path):
    w=_w.open(path); d=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float); return np.sqrt((d**2).mean())
def build(MG,SG,sfx_only=False):
    out=[]
    for c in (0,1):
        if sfx_only:
            out.append(hp(Fx[c]*.9*MG+SG*Sx[c],28)); continue
        m=MG*(D[c]*.95+Bs[c]*dk(.95)+Pd[c]*dk(.9)+Pl[c]*dk(.45)+Ld[c]*dk(.3)*.9+Fx[c]*.9+rv[c]*dk(.5)+dl[c]*dk(.4))+SG*Sx[c]
        out.append(hp(m,28))
    return np.tanh(np.stack(out,1)*1.1)/1.1
fade=np.clip((DUR-np.arange(N)/SR)/1.2,0,1)[:,None]
old=build(1.0,0.0)
# reproduce the level of the previously approved music (peak-normalised .9, then loudnorm gain)
SCALE=0.9/np.abs(old).max()*(_rms('/tmp/m3.wav')/_rms('public/music3.wav'))
MG=0.5; SG=1.0
x=build(1.0,SG,True)*SCALE*fade
print('scale',SCALE,'peak',np.abs(x).max())
wavfile.write('/tmp/sfx_float.wav',SR,x.astype('float32'))
print('ok')
