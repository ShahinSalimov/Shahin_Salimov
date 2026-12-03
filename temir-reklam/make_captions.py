# Səsin söz-söz vaxtlarından (whisper) ekran yazılarını yaradır -> src/captions.ts
import json
# (söz, başlanğıc, son) whisper vaxtları, mətn ssenaridən düzəldilib
P1=[("Hər",0.00),("ev",0.36),("bir",0.68),("*hekayə*",0.96),("ilə",1.44),("başlayır.",1.56,2.28),
 ("Bu",2.46),("evin",2.56),("hekayəsi",2.90),("*çılpaq*",3.62),("*divarlarla,*",4.16,4.96),
 ("*yarımçıq*",5.20),("döşəmə",5.66),("ilə",6.14),("və",6.42),("bir",6.62),("*sualla*",6.96),("başladı:",7.36,7.82),
 ("buradan",8.30),("nə",8.52),("*çıxacaq?*",8.80,9.66),
 ("Biz",9.78),("cavabı",10.00),("sözlə",10.44),("yox,",10.88),("*işlə*",11.42),("verdik.",11.74,12.24)]
P2=[("Hər",12.50),("şeyə",12.76),("*gözə*",13.10),("*görünməyən*",13.46),("hissədən",13.92),("başladıq.",14.34,15.06),
 ("*Divarların*",15.24),("içindən,",15.76,16.50),
 ("*tavanın*",16.72),("arxasından,",17.08,17.86),
 ("*döşəmənin*",18.14),("altından.",18.64,19.22),
 ("Çünki",19.54),("*yaxşı*",19.82),("*təmir*",20.20),("məhz",20.72),("orada",21.20),("başlayır.",21.54,22.34)]
P3=[("*İşıq.*",23.92,24.60),("*Rahatlıq.*",24.74,25.52),
 ("Hər",25.78),("küncü",25.92),("*düşünülmüş*",26.30),("bir",26.90),("ev.",27.14,27.42),
 ("Artıq",27.68),("bura",27.94),("sadəcə",28.24),("*divarlar*",28.70),("deyil,",29.20,29.58),
 ("*yaşamaq*",29.58),("istədiyiniz",30.42),("*yerdir.*",30.94,31.78)]
pages_idx={ 'P1':[6,11,18,21,27], 'P2':[6,8,10,12,18], 'P3':[2,7,12,15] }
off={'P1':0.4,'P2':15.0-12.39,'P3':28.5-22.44}
FPS=30; pages=[]
for name,words in (('P1',P1),('P2',P2),('P3',P3)):
    s=0
    for e in pages_idx[name]:
        ws=words[s:e]
        pages.append({'words':[{'w':w[0],'f':round((w[1]+off[name])*FPS)} for w in ws],
                      'end':round((ws[-1][2]+off[name])*FPS)})
        s=e
# növbəti səhifə başlayanda əvvəlki bitsin; tək səhifə isə sondan 0.5s sonra sönür
for p in pages: p['start']=p['words'][0]['f']-4
for i,p in enumerate(pages):
    nxt=pages[i+1]['start'] if i+1<len(pages) else 10**9
    p['out']=min(p['end']+15, nxt)
open('src/captions.ts','w').write('export const CAPTIONS = '+json.dumps(pages,ensure_ascii=False)+' as const;\n')
for p in pages: print(p['start'],p['out'],' '.join(w['w'] for w in p['words']))
