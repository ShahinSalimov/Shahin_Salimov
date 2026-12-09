import numpy as np, wave
SR=44100; DUR=60.0; BPM=120; B=60/BPM
N=int(SR*DUR); L=np.zeros(N); R=np.zeros(N)
rng=np.random.default_rng(7)
def add(sig,t,pan=0.0,g=1.0):
    i=int(t*SR)
    if i>=N: return
    s=sig[:N-i]*g
    L[i:i+len(s)]+=s*(1-max(pan,0)); R[i:i+len(s)]+=s*(1+min(pan,0))
def env(n,a,d): 
    t=np.arange(n)/SR; return np.minimum(t/a,1)*np.exp(-t/d)
def kick():
    n=int(.35*SR);t=np.arange(n)/SR
    f=45+110*np.exp(-t*28); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t*9)*1.0
def clap():
    n=int(.22*SR);t=np.arange(n)/SR
    x=rng.standard_normal(n); x=np.diff(x,prepend=0)
    return x*np.exp(-t*24)*0.35
def hat():
    n=int(.06*SR);t=np.arange(n)/SR
    x=np.diff(rng.standard_normal(n),prepend=[0,0],n=2)
    return x*np.exp(-t*80)*0.18
def note(freq,dur,kind):
    n=int(dur*SR);t=np.arange(n)/SR
    if kind=='bass':
        s=np.sin(2*np.pi*freq*t)+0.4*np.sin(4*np.pi*freq*t)
        return s*env(n,.005,dur*.5)*0.55
    if kind=='pluck':
        s=sum(np.sin(2*np.pi*freq*k*t)/k for k in (1,2,3))
        return s*env(n,.003,.18)*0.22
    if kind=='pad':
        s=sum(np.sin(2*np.pi*freq*(1+d)*t) for d in (-.004,0,.004))
        return s*np.minimum(t/.6,1)*np.minimum((dur-t)/.8,1).clip(0)*0.07
def whoosh(dur=.9,up=True):
    n=int(dur*SR);t=np.arange(n)/SR
    x=rng.standard_normal(n)
    # sweep via moving average length shrink
    y=np.cumsum(x); y=y-np.concatenate([np.zeros(200),y[:-200]])
    y/=np.max(np.abs(y)); e=(t/dur)**2*np.exp(-((t-dur)/(dur*.35))**2*0)
    e=np.sin(np.pi*np.clip(t/dur,0,1))**1.5
    return np.diff(y,prepend=0)*0+y*e*0.5
def boom():
    n=int(1.4*SR);t=np.arange(n)/SR
    return np.sin(2*np.pi*(38+30*np.exp(-t*6))*t)*np.exp(-t*3)*1.1
mid=lambda m:440*2**((m-69)/12)
prog=[(57,[57,60,64]),(53,[53,57,60]),(48,[48,52,55]),(55,[55,59,62])]  # Am F C G
CUTS=[5,12,24,36,48,55]
total_beats=int(DUR/B)
for beat in range(total_beats):
    t=beat*B; sec=t
    chord_i=(beat//8)%4
    root,tri=prog[chord_i]
    energy = 0 if sec<5 else (1 if sec<55 else 0.5)
    if beat%8==0:
        for m in tri: add(note(mid(m),8*B,'pad'),t,pan=0.2*(m%3-1))
    if sec>=5 and sec<57:
        add(kick(),t,g=0.9 if sec<55 else 0.7)
        if beat%2==1: add(clap(),t,g=1)
        add(hat(),t+B/2,pan=0.3)
        # offbeat bass
        add(note(mid(root-12),B*.45,'bass'),t+B/2,g=0.9)
    # arpeggio plucks 8ths
    if sec>=1.5 and sec<57:
        arp=[tri[0],tri[1],tri[2],tri[1]+12]
        for k in range(2):
            m=arp[(beat*2+k)%4]+12
            add(note(mid(m),.3,'pluck'),t+k*B/2,pan=((beat+k)%2-.5)*.8,g=0.8 if sec>=12 else 0.5)
    # riser pre-drop
    if 2.5<=sec<5 and beat%1==0: add(hat(),t,g=1.5)
for c in CUTS: add(whoosh(),c-0.8-0.0,g=0.9)
add(boom(),5.0,g=1.0); add(boom(),55.0,g=0.8)
# master
pk=max(np.abs(L).max(),np.abs(R).max())
fade=np.clip((DUR-np.arange(N)/SR)/2.0,0,1)
L=L/pk*0.89*fade; R=R/pk*0.89*fade
st=np.stack([L,R],1)
with wave.open('public/music.wav','wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st*32767).astype('<i2').tobytes())
