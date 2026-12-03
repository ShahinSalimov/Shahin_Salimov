# Səsi 4 hissəyə bölüb səhnələrə yerləşdirir (out/voice_placed.wav) və söz-söz ekran yazılarını yaradır (src/captions.ts)
import numpy as np, subprocess, wave, json
SR=48000; FPS=30; TOTAL=1585/30
W=json.load(open('out/words.json'))
# hissələr: whisper söz indeksləri [başlanğıc, son) və videoda səsin başlayacağı an (san)
PARTS=[(0,19,0.3),(19,41,12.0),(41,51,24.9),(51,len(W),32.75)]
# ekran səhifələri: (göstərilən söz, neçə whisper sözü əhatə edir)
PAGES=[
 [('Hər',1),('*möhkəm*',1),('ev',1)], [('torpağın',1),('altından',1),('başlayır.',1)],
 [('*Bünövrəni*',1),('tələsmədən,',1)], [('düzgün',1),('hesabla',1),('qururuq.',1)],
 [('Çünki',1),('*illərlə*',1),('dayanacaq',1)], [('hər',1),('şey',1),('məhz',1),('burada',1),('*möhkəmlənir.*',1)],
 [('Sonra',1),('*divarlar*',1),('ucalır.',2)], [('*Daş-daş,*',2),('sıra-sıra,',2),('səliqə',1),('ilə.',1)],
 [('*Tavan*',1),('qurulur,',1)], [('*dam*',1),('yerinə',1),('oturur',1)], [('və',1),('ev',1),('yavaş-yavaş',2)], [('öz',1),('*formasını*',1),('alır.',1)],
 [('Və',1),('bu gün',1),('o',1),('ev',1)], [('artıq',1),('*dam*',1),('altındadır,',1)], [('*möhkəm*',1),('və',1),('*etibarlı.*',1)],
 [('Həyətdə',1),('isə',1)], [('gözə',1),('*görünməyən,*',1)], [('amma',1),('çox',1),('*vacib*',1),('bir',1),('iş',1),('də',1),('var.',1)],
 [('*Yeraltı*',1),('*su*',1),('*hovuzu.*',1)], [('Möhkəm',1),('*divarlarla,*',1)], [('*beton*',1),('örtüklə,',1)], [('illərlə',1),('*xidmət*',1),('etmək',1),('üçün.',1)],
]
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','out/voice.mp3','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout,dtype=np.float32)
dur=len(a)/SR
out=np.zeros(int(TOTAL*SR),dtype=np.float32); fade=int(.03*SR); off={}
for k,(i0,i1,tgt) in enumerate(PARTS):
    c0=max(W[i0][1]-0.12,0); c1=min(W[i1-1][2]+0.15,dur)
    seg=a[int(c0*SR):int(c1*SR)].copy(); seg[:fade]*=np.linspace(0,1,fade); seg[-fade:]*=np.linspace(1,0,fade)
    p=int((tgt-(W[i0][1]-c0))*SR); out[p:p+len(seg)]+=seg[:len(out)-p]
    for i in range(i0,i1): off[i]=tgt-W[i0][1]
    print('hissə',k+1,round(tgt,2),'->',round(tgt+W[i1-1][2]-W[i0][1],2))
w=wave.open('out/voice_placed.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out,-1,1)*32767).astype(np.int16).tobytes()); w.close()
pages=[]; i=0
for pg in PAGES:
    words=[]
    for txt,n in pg:
        words.append({'w':txt,'f':round((W[i][1]+off[i])*FPS)}); end=W[i+n-1][2]+off[i+n-1]; i+=n
    pages.append({'words':words,'end':round(end*FPS),'start':words[0]['f']-4})
assert i==len(W), (i,len(W))
for k,p in enumerate(pages):
    nxt=pages[k+1]['start'] if k+1<len(pages) else 10**9
    p['out']=min(p['end']+15,nxt)
open('src/captions.ts','w').write('export const CAPTIONS = '+json.dumps(pages,ensure_ascii=False)+' as const;\n')
for p in pages: print(round(p['start']/FPS,2),round(p['out']/FPS,2),' '.join(x['w'] for x in p['words']))
