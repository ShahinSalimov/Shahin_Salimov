# Yumşaq ambient fon musiqisi (70 BPM): pad + felt piano arpeggio + reverb, 28.2s-də yüksəliş
import numpy as np, wave
SR=44100; T=53.2; N=int(T*SR); rng=np.random.default_rng(3)
t=np.arange(N)/SR
def hz(m): return 440*2**((m-69)/12)
beat=60/70; bar=4*beat
prog=[[48,55,64,71],[45,52,60,67],[41,48,57,64],[43,50,59,62]]  # Cmaj7, Am7, Fmaj7, G
pad=np.zeros(N); pno=np.zeros(N); bass=np.zeros(N)
def lp(x,a):  # bir-qütblü lowpass
    y=np.empty_like(x); s=0.0
    for i in range(0,len(x),1024):
        c=x[i:i+1024]; 
        from scipy.signal import lfilter
        out,zf=lfilter([a],[1,-(1-a)],c,zi=[s*(1-a)]); y[i:i+1024]=out; s=out[-1]
    return y
nb=int(np.ceil(T/bar))
for b in range(nb):
    ch=prog[b%4]; s0=int(b*bar*SR); s1=min(N,int((b+1)*bar*SR+SR*1.5))
    tt=np.arange(s1-s0)/SR; env=np.minimum(1,tt/1.2)*np.exp(-np.maximum(0,tt-bar)*2.5)
    for m in ch:
        for d in (-0.06,0.06):
            pad[s0:s1]+=np.sin(2*np.pi*hz(m+12)*(1+d/100)*tt)*env*0.05
            pad[s0:s1]+=np.sin(2*np.pi*hz(m+12)*2*(1+d/100)*tt)*env*0.012
    bass[s0:s1]+=np.sin(2*np.pi*hz(ch[0]-12)*tt)*env*0.12
    # arpeggio: hər beat-də 2 not
    arp=[ch[1]+12,ch[2]+12,ch[3]+12,ch[2]+12,ch[1]+24,ch[3]+12,ch[2]+12,ch[0]+24]
    for k,m in enumerate(arp):
        st=int((b*bar+k*beat/2)*SR); L=int(2.5*SR); e=min(N,st+L)
        if st>=N: break
        tt2=np.arange(e-st)/SR; f=hz(m)
        v=0.55+0.25*rng.random()
        note=(np.sin(2*np.pi*f*tt2)+0.35*np.sin(2*np.pi*2*f*tt2)*np.exp(-tt2*4)+0.1*np.sin(2*np.pi*3*f*tt2)*np.exp(-tt2*8))
        note*=np.exp(-tt2*1.8)*np.minimum(1,tt2/0.008)*v*0.09
        pno[st:e]+=note
# dinamika: əvvəl sakit, 28.2s-dən sonra daha dolğun
lift=np.clip((t-27.5)/1.5,0,1)
pno*=0.55+0.45*lift; bass*=0.2+0.8*lift; pad*=0.8+0.4*lift
mix=pad+pno+bass
# reverb: eksponensial sönən səs-küy IR
L=int(2.8*SR); ir=rng.standard_normal(L)*np.exp(-np.arange(L)/SR*2.2); ir[0]=0; ir/=np.abs(ir).sum()/6
from scipy.signal import fftconvolve
wet=fftconvolve(mix,ir)[:N]
mix=0.75*mix+0.45*wet
mix=lp(mix,0.35)
# giriş/çıxış fade (logo səsinə yer)
mix*=np.clip(t/2.0,0,1)*np.clip((47.6-t)/1.6,0,1)
mix/=np.abs(mix).max(); mix*=0.9
st=np.stack([mix,np.roll(mix,int(0.012*SR))],1)
w=wave.open('out/music_synth.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes()); w.close()
