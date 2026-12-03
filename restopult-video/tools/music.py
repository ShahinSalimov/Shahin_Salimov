# Synthesizes a 35s 120bpm minimal tech-house bed + SFX for the Restopult ad.
import numpy as np, wave, sys, os
SR=44100; BPM=120; BEAT=60/BPM; DUR=35.0; N=int(SR*DUR)
rng=np.random.default_rng(7)
def env(n,a,d):
    t=np.arange(n)/SR; e=np.exp(-t/d); k=int(a*SR)
    if k>0: e[:k]*=np.linspace(0,1,k)
    return e
def onepole(x,c):  # simple lowpass via exponential smoothing (vectorised by blocks)
    y=np.empty_like(x); s=0.0
    for i in range(len(x)): s+= c*(x[i]-s); y[i]=s
    return y
def hp(x): return x-onepole(x,0.25)
def add(buf,sig,t,g=1.0):
    i=int(t*SR); j=min(len(buf),i+len(sig))
    if i<len(buf): buf[i:j]+=sig[:j-i]*g
def mtof(m): return 440*2**((m-69)/12)
# one-shots
tk=np.arange(int(.35*SR))/SR
kick=np.sin(2*np.pi*(45*tk+ (120/18)*(1-np.exp(-tk*18))))*np.exp(-tk/0.16)
kick+=0.3*np.sin(2*np.pi*180*tk)*np.exp(-tk/0.01)
nz=rng.standard_normal(int(.25*SR))
clap=hp(nz)*(env(len(nz),0.001,0.06)+0.5*np.roll(env(len(nz),0.001,0.01),int(.012*SR)))
hat=hp(hp(rng.standard_normal(int(.06*SR))))*env(int(.06*SR),0.0005,0.012)
def marimba(m,dur=.5):
    n=int(dur*SR); t=np.arange(n)/SR; f=mtof(m)
    return (np.sin(2*np.pi*f*t)*np.exp(-t/0.28)+0.35*np.sin(2*np.pi*f*4*t)*np.exp(-t/0.04)+0.15*np.sin(2*np.pi*f*10*t)*np.exp(-t/0.01))
def bass(m,dur):
    n=int(dur*SR); t=np.arange(n)/SR; f=mtof(m)
    s=sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,6))
    return s*env(n,0.004,dur*0.55)
def pad(ms,dur):
    n=int(dur*SR); t=np.arange(n)/SR; s=np.zeros(n)
    for m in ms:
        for det in (-0.08,0.08):
            f=mtof(m+det); s+=np.sign(np.sin(2*np.pi*f*t))*0.5+np.sin(2*np.pi*f*t)
    a=np.minimum(1,t/0.4)*np.minimum(1,(dur-t)/0.3)
    return s*a/len(ms)
drums=np.zeros(N); bas=np.zeros(N); mar=np.zeros(N); pd=np.zeros(N)
chords=[[53,57,60,64],[55,59,62,67],[52,55,59,62],[57,60,64,67]]  # Fmaj7 G Em7 Am7
roots=[41,43,40,45]
arp=[0,2,1,3,2,1,3,2, 0,3,1,2,3,1,2,0]
END=31.0  # final hit (logo)
nbars=int(np.ceil(DUR/(4*BEAT)))
for bar in range(nbars):
    t0=bar*4*BEAT; ci=bar%4; ch=chords[ci]
    if t0>=END: break
    full = t0>=4.0
    for b in range(4):
        tb=t0+b*BEAT
        if tb>=END: break
        if full or b==0: add(drums,kick,tb,0.9 if full else 0.5)
        if full and b in (1,3): add(drums,clap,tb,0.45)
        for h in range(2):
            th=tb+h*BEAT/2
            if th<END: add(drums,hat,th+ (0.02 if h else 0),0.18 if h else 0.08)
        if full:
            add(bas,bass(roots[ci]+12*0,BEAT*0.45),tb+BEAT/2,0.55)
    for s16 in range(16):
        ts=t0+s16*BEAT/4
        if ts>=END: break
        if s16 in (0,3,6,8,10,13,14):
            m=ch[arp[s16]]+12
            add(mar,marimba(m),ts,0.33)
    add(pd,pad([x+12 for x in ch],4*BEAT),t0,0.06)
# final hit + tail
add(drums,kick,END,1.0); add(drums,clap,END,0.6)
for m in [53+12,57+12,60+12,64+12,72+5]: add(mar,marimba(m,3.0),END,0.3)
add(pd,pad([65,69,72,76],3.8),END,0.08)
# riser before end (noise sweep 29-31)
n=int(2.0*SR); t=np.arange(n)/SR; r=rng.standard_normal(n); r=r-onepole(r,0.05+0.4*0)
add(drums, r*(t/2.0)**2*0.25, END-2.0)
# filtered intro: lowpass marimba in first 4 s
k=int(4.0*SR); mar[:k]=onepole(mar[:k],0.18)*1.6
pd=onepole(pd,0.08)
mix=drums+bas*0.8+mar+pd
mix/=np.max(np.abs(mix))*1.05
def wav(path,x):
    x=np.clip(x,-1,1); d=(x*32767).astype(np.int16)
    with wave.open(path,'w') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
out=sys.argv[1]
wav(os.path.join(out,'music_raw.wav'),mix)
# SFX
tc=np.arange(int(.08*SR))/SR
click=(np.sin(2*np.pi*2400*tc)*np.exp(-tc/0.006)+0.6*hp(rng.standard_normal(len(tc)))*np.exp(-tc/0.004))
wav(os.path.join(out,'click.wav'),click*0.8)
tp=np.arange(int(.18*SR))/SR
pop=np.sin(2*np.pi*(300*tp+900*tp**2/0.18*0.5))*np.exp(-tp/0.05)
wav(os.path.join(out,'pop.wav'),pop*0.8)
n=int(.5*SR); t=np.arange(n)/SR; w=rng.standard_normal(n)
wh=onepole(w,0.12)*np.sin(np.pi*t/0.5)**2
wav(os.path.join(out,'whoosh.wav'),wh/np.max(np.abs(wh))*0.7)
print('ok')
