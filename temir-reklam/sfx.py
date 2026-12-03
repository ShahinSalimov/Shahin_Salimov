# ASMR səs effektləri: keçidlərdə yumşaq whoosh, rəngli sözlərdə yumşaq tap
import numpy as np, wave
SR=48000; FPS=30
S=[(110,'none','photo','Bu ev *sıfırdan* başladı...'),(105,'fade','photo','Nəmli *divarlar,* köhnə *qapı*'),(105,'wipe','photo','Yeni *giriş qapısı*'),
(105,'fade','photo','Açıq *kabellər,* kobud *döşəmə*'),(105,'wipe','photo','*Mərmər* döşəmə, ağ *qapılar*'),(95,'fade','photo','*Elektrik* xətləri yenidən çəkildi'),
(95,'fade','photo','Tavan *profil* üzərində qurulur'),(95,'fade','photo','Döşəmə *tam düz* tökülür'),(95,'fade','photo','*Santexnika* xətləri hazırlanır'),
(95,'fade','photo','*Kafel* işləri — xətt-xətt'),(65,'fade','title','Və *nəticə...*'),(95,'wipe','photo','Spot *işıqlı* asma tavan'),(105,'fade','photo','Müasir *mətbəx*'),
(95,'fade','photo','*Qızılı* detallı hamam'),(80,'fade','photo','Yağış *duşu*'),(85,'fade','photo','Hər *detal* düşünülüb'),(150,'fade','cta','Açarı təhvil *təmir*'),(184,'fade','logo','')]
OV={'fade':14,'wipe':24,'none':0}
st=[0]
for i in range(1,len(S)): st.append(st[-1]+S[i-1][0]-OV[S[i][1]])
total=st[-1]+S[-1][0]; out=np.zeros(int(total/FPS*SR)+SR)
rng=np.random.default_rng(7)
def add(t,sig):
    i=int(t*SR); out[i:i+len(sig)]+=sig[:len(out)-i]
def whoosh(d,amp):
    n=int(d*SR); x=rng.standard_normal(n); x=np.cumsum(x); x-=np.convolve(x,np.ones(400)/400,'same')  # brown-ish band
    x/=np.abs(x).max(); env=np.sin(np.linspace(0,np.pi,n))**2; return x*env*amp
def tap(amp,f=900):
    n=int(.09*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*f*t)*.6+rng.standard_normal(n)*.25)*np.exp(-t*55)*amp
for i,(d,en,k,txt) in enumerate(S):
    t0=st[i]/FPS
    if en=='wipe': add(t0-.05,whoosh(1.0,.35))
    elif en=='fade': add(t0-.1,whoosh(.7,.18))
    stag=12 if k=='title' else 10 if k=='cta' else 8
    delay=10 if k=='title' else 8 if k=='cta' else (20 if en=='wipe' else 12)
    if not txt: continue
    for j,w in enumerate(txt.split(' ')):
        ft=(st[i]+delay+j*stag)/FPS
        add(ft,tap(.10,700+rng.integers(0,200)))
        if '*' in w: add(ft+8/FPS,tap(.22,1100))
out=out[:int(total/FPS*SR)]; out=out/np.abs(out).max()*0.6
# yumşaq lowpass
k=np.ones(6)/6; out=np.convolve(out,k,'same')
w=wave.open('out/asmr.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
print(total)
