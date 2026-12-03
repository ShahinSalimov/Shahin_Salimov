# ASMR səs effektləri: keçidlərdə yumşaq whoosh, sözlərdə yumşaq tap, sonda logo səsi
import numpy as np, wave, re, subprocess
SR=48000; FPS=30
src=open('src/TaxtaIsleri.tsx',encoding='utf8').read()
S=[]
for m in re.finditer(r"\{kind: '(\w+)'.*?dur: (\d+), enter: '(\w+)'.*?text: '([^']*)'",src):
    S.append((int(m.group(2)),m.group(3),m.group(1),m.group(4)))
OV={'fade':14,'wipe':24,'none':0}
st=[0]
for i in range(1,len(S)): st.append(st[-1]+S[i-1][0]-OV[S[i][1]])
total=st[-1]+S[-1][0]; N=int(total/FPS*SR); out=np.zeros(N+SR)
rng=np.random.default_rng(7)
def add(t,sig):
    i=max(0,int(t*SR)); out[i:i+len(sig)]+=sig[:len(out)-i]
def whoosh(d,amp):
    n=int(d*SR); x=np.cumsum(rng.standard_normal(n)); x-=np.convolve(x,np.ones(400)/400,'same')
    x/=np.abs(x).max(); return x*np.sin(np.linspace(0,np.pi,n))**2*amp
def tap(amp,f=900):
    n=int(.09*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*f*t)*.6+rng.standard_normal(n)*.25)*np.exp(-t*55)*amp
logo_t=None
for i,(d,en,k,txt) in enumerate(S):
    t0=st[i]/FPS
    if en=='wipe': add(t0-.05,whoosh(1.0,.35))
    elif en=='fade': add(t0-.1,whoosh(.7,.18))
    if k=='logo': logo_t=t0
    if not txt: continue
    stag=10 if k=='title' else 8
    delay=10 if k=='title' else (20 if en=='wipe' else 12)
    for j,w in enumerate(txt.split(' ')):
        ft=(st[i]+delay+j*stag)/FPS
        add(ft,tap(.10,700+rng.integers(0,200)))
        if '*' in w: add(ft+8/FPS,tap(.22,1100))
out=out[:N]; out=out/np.abs(out).max()*0.6
out=np.convolve(out,np.ones(6)/6,'same')
# logo animasiyasının öz səsi
raw=subprocess.run(['ffmpeg','-v','error','-i','public/img/logo_anim.mp4','-vn','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
la=np.frombuffer(raw,dtype=np.float32).astype(float)
i=int(logo_t*SR); la=la[:N-i]; out[i:i+len(la)]+=la*0.9
out=np.clip(out,-1,1)
w=wave.open('out/asmr.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
print(len(S),total)
