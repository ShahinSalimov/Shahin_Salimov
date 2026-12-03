# Səsi ifadə-ifadə səhnələrin başlanğıcına yerləşdirir (out/voice_placed.wav) və söz-söz altyazıları yaradır (src/captions.ts)
import numpy as np, subprocess, wave, json, re
SR=48000; FPS=30
src=open('src/TaxtaIsleri.tsx',encoding='utf8').read()
S=[(int(m.group(2)),m.group(3)) for m in re.finditer(r"\{kind: '(\w+)'.*?dur: (\d+), enter: '(\w+)'",src)]
OV={'fade':14,'wipe':24,'none':0}; st=[0]
for i in range(1,len(S)): st.append(st[-1]+S[i-1][0]-OV[S[i][1]])
TOTAL=(st[-1]+S[-1][0])/FPS
W=json.load(open('out/words.json'))
# (whisper söz indeksi başlanğıc, son), səhnə indeksi, səhnə daxilində gecikmə (san)
PARTS=[(0,16,0,.3),(16,19,4,.45),(19,21,5,.35),(21,23,6,.35),(23,26,7,.35),(26,28,8,.35),(28,29,10,.35),
       (29,32,11,.35),(32,35,12,.35),(35,40,13,.5),(40,46,14,.5),(46,52,14,3.2)]
# altyazı səhifələri; None = ekranda yazı göstərmə (başlıq/CTA özü yazır)
PAGES=[
 [('Əvvəl',1),('sadə',1),('*metal*',1),('karkas',1),('idi...',1)],
 [('*İzolyasiya,*',1),('sonra',1),('taxta',1),('üzlük.',1)],
 [('Və',1),('*nəticə:*',1)], [('təbii',1),('*taxtadan*',1),('isti,',1)], [('*tağlı*',1),('tavan.',1)],
 (None,3),
 [('Taxta',1),('*tavanlar,*',1)], [('*kərpic*',1),('günbəzlər,',1)], [('əl işi',1),('*naxışlı*',1),('çərçivələr,',1)],
 [('*hörmə*',1),('tavanlar,',1)], [('*çardaqlar,*',1)], [('*antik*',1),('taxta',1),('üzlük,',1)],
 [('hər',1),('küncdə',1),('*dəqiqlik*',1)], [('və',1),('*yolka*',1),('naxışlı',1)], [('taxta',1),('*döşəmə.*',1)],
 [('Taxta',1),('işləriniz',1),('üçün',1)], [('bizə',1),('*müraciət*',1),('edin.',1)],
 (None,6),
]
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','out/voice.mp3','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout,dtype=np.float32)
dur=len(a)/SR
out=np.zeros(int(TOTAL*SR),dtype=np.float32); fade=int(.025*SR); off={}
for k,(i0,i1,sc,d) in enumerate(PARTS):
    c0=max(W[i0][1]-0.12, W[i0-1][2] if i0 else 0); c1=min(W[i1-1][2]+0.15, W[i1][1] if i1<len(W) else dur)
    tgt=st[sc]/FPS+d
    seg=a[int(c0*SR):int(c1*SR)].copy(); seg[:fade]*=np.linspace(0,1,fade); seg[-fade:]*=np.linspace(1,0,fade)
    p=int((tgt-(W[i0][1]-c0))*SR); out[p:p+len(seg)]+=seg[:len(out)-p]
    for i in range(i0,i1): off[i]=tgt-W[i0][1]
    print('hissə',k+1,round(tgt,2),'->',round(tgt+W[i1-1][2]-W[i0][1],2))
w=wave.open('out/voice_placed.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out,-1,1)*32767).astype(np.int16).tobytes()); w.close()
pages=[]; i=0
for pg in PAGES:
    if isinstance(pg,tuple): i+=pg[1]; continue
    words=[]
    for txt,n in pg:
        words.append({'w':txt,'f':round((W[i][1]+off[i])*FPS)}); end=W[i+n-1][2]+off[i+n-1]; i+=n
    pages.append({'words':words,'end':round(end*FPS),'start':words[0]['f']-4})
assert i==len(W),(i,len(W))
for k,p in enumerate(pages):
    nxt=pages[k+1]['start'] if k+1<len(pages) else 10**9
    p['out']=min(p['end']+15,nxt)
open('src/captions.ts','w').write('export const CAPTIONS = '+json.dumps(pages,ensure_ascii=False)+' as const;\n')
for p in pages: print(round(p['start']/FPS,2),round(p['out']/FPS,2),' '.join(x['w'] for x in p['words']))
print('total',TOTAL)
