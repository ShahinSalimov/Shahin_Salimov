# Voiceover-i cümlələrə bölüb hər birini öz səhnəsinin başlanğıcına yerləşdirir
import numpy as np, subprocess, wave
SR=48000
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','out/voice.mp3','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout,dtype=np.float32)
cuts=[0,1.75,4.15,5.54,7.91,10.40,12.48,14.43,16.33,18.42,20.36,21.65,23.53,24.85,26.54,27.58,29.11,30.92,32.32,len(a)/SR]
onset=[0.0,2.00,4.40,5.78,8.14,10.51,12.69,14.68,16.54,18.62,20.64,21.83,23.71,25.11,26.75,27.78,29.35,31.18,32.51]  # nitqin başladığı an
# səhnə başlanğıcları (kadr) + yazının çıxma gecikməsi
sc=[0+12,96+12,177+20,268+12,349+20,440+12,521+12,602+12,683+12,764+12,845+10,886+20,967+12,1058+12,1139+12,1205+12,1276+8,1276+70,1412+30]
total=1596/30; out=np.zeros(int(total*SR)+SR,dtype=np.float32)
fade=int(.02*SR)
for i in range(len(cuts)-1):
    seg=a[int(cuts[i]*SR):int(cuts[i+1]*SR)].copy()
    seg[:fade]*=np.linspace(0,1,fade); seg[-fade:]*=np.linspace(1,0,fade)
    lead=onset[i]-cuts[i]
    t=sc[i]/30-lead
    p=int(max(t,0)*SR); out[p:p+len(seg)]+=seg[:len(out)-p]
    print(f'{i:2d} nitq {sc[i]/30:6.2f}s -> {sc[i]/30+cuts[i+1]-onset[i]:6.2f}s')
out=out[:int(total*SR)]
w=wave.open('out/voice_placed.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out,-1,1)*32767).astype(np.int16).tobytes()); w.close()
