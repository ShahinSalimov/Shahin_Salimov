import numpy as np,wave
sr=44100;D=31.0;N=int(sr*D);o=np.zeros(N);rng=np.random.default_rng(1)
def add(sig,t,g=1):
    i=int(t*sr);j=min(N,i+len(sig));o[i:j]+=sig[:j-i]*g
bpm=120;b=60/bpm
def kick():
    t=np.arange(int(.35*sr))/sr;f=45+90*np.exp(-t*30);return np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*9)
def hat():
    t=np.arange(int(.05*sr))/sr;n=rng.standard_normal(len(t));n=np.diff(n,prepend=0);return n*np.exp(-t*90)*.25
def clap():
    t=np.arange(int(.2*sr))/sr;n=rng.standard_normal(len(t));return n*np.exp(-t*25)*.3
def tick():
    t=np.arange(int(.04*sr))/sr;return np.sin(2*np.pi*2400*t)*np.exp(-t*120)*.35
def whoosh(d=.5):
    t=np.arange(int(d*sr))/sr;n=rng.standard_normal(len(t));
    env=np.sin(np.pi*t/d)**2;y=np.zeros_like(n);a=0
    for k in range(len(n)):
        c=.02+.25*(t[k]/d);a+=c*(n[k]-a);y[k]=a
    return y*env*1.2
def boom():
    t=np.arange(int(2.5*sr))/sr;f=38+60*np.exp(-t*6);return np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*1.6)
# pad chords
def pad(freqs,t0,dur,g=.06):
    t=np.arange(int(dur*sr))/sr;s=sum(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.003*t) for f in freqs)
    env=np.minimum(1,t/.4)*np.minimum(1,(dur-t)/.4);add(s*env,t0,g)
ch=[[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7],[164.8,207.7,246.9]]
for k,tt in enumerate(np.arange(0,27.4,2*b*2)): pad(ch[k%4],tt,4*b,.045)
bass=[55,43.65,49,41.2]
for k,tt in enumerate(np.arange(0,27.4,b/2)):
    f=bass[int(tt//(4*b))%4];t=np.arange(int(b/2*sr*.9))/sr;add(np.sin(2*np.pi*f*t)*np.exp(-t*4)*(1 if tt>=5 else .4),tt,.35)
for tt in np.arange(0,27.4,b):
    add(kick(),tt,.9 if tt>=2.5 else .5)
    if int(round(tt/b))%2==1 and tt>=7: add(clap(),tt,.8)
for tt in np.arange(b/2,27.4,b/2):
    if tt>=5: add(hat(),tt,.8 if int(round(tt/(b/2)))%2 else .4)
for tt in [2.25,4.75,6.8,11.35,14.8,19.7,23.35,27.1]: add(whoosh(.6),tt-.15,.8)
for k in range(7): add(tick(),7.15+k*.62,1)
for k in range(5): add(tick(),15.25+k*.9,1)
for k in range(len('MEH-İnşaat')): add(tick(),27.4+k*.07,.6)
add(boom(),28.4,1.0)
# shimmer on logo
t=np.arange(int(2.5*sr))/sr;add(sum(np.sin(2*np.pi*f*t) for f in [880,1318.5,1760])*np.exp(-t*1.5)*.05,28.4)
pad([220,277.2,329.6,440],28.4,2.6,.05)
o[-int(.5*sr):]*=np.linspace(1,0,int(.5*sr))
o=o/np.max(np.abs(o))*.89
st=np.stack([o,o],1);w=wave.open('music.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((st*32767).astype(np.int16).tobytes());w.close()
