# Yeni hekayə səsini 4 hissəyə bölüb videoda yerləşdirir (musiqisiz)
import numpy as np, subprocess, wave
SR=48000
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','out/voice2.mp3','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout,dtype=np.float32)
cuts=[0,12.15,22.25,31.55,len(a)/SR]
onset=[0.0,12.39,22.44,31.77]
target=[0.4,15.0,28.5,42.8]
total=1596/30; out=np.zeros(int(total*SR)+SR,dtype=np.float32); fade=int(.03*SR)
for i in range(4):
    seg=a[int(cuts[i]*SR):int(cuts[i+1]*SR)].copy(); seg[:fade]*=np.linspace(0,1,fade); seg[-fade:]*=np.linspace(1,0,fade)
    p=int(max(target[i]-(onset[i]-cuts[i]),0)*SR); out[p:p+len(seg)]+=seg[:len(out)-p]
    print(i, round(target[i],2), '->', round(target[i]+cuts[i+1]-onset[i],2))
out=out[:int(total*SR)]
w=wave.open('out/voice2_placed.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out,-1,1)*32767).astype(np.int16).tobytes()); w.close()
