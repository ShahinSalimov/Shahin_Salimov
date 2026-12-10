# Ustaya kaska və iş jileti çəkir (yalnız işçinin pikselləri dəyişir, bina olduğu kimi qalır)
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
im=Image.open('src/1_tikinti.jpg').convert('RGB'); a=np.asarray(im).astype(float)
lum=a.mean(2)
# --- vest: dark shirt pixels on the torso, arm (left strip) excluded
yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]
torso=(xx>=578)&(xx<=604)&(yy>=739)&(yy<=786)&(lum<75)
m=Image.fromarray((torso*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7))
m=np.asarray(m).astype(float)/255
shade=np.clip(.62+(lum-35)/70,.35,1.05)
vest=np.zeros_like(a); vest[...,0]=245; vest[...,1]=112; vest[...,2]=24
stripe=((yy>=761)&(yy<=764))|((yy>=775)&(yy<=778))
vest[stripe]=[214,214,206]
# shoulders straps highlight + side shading (light from left)
side=np.clip(1.08-(xx-578)/26*.35,.7,1.1)
vest=vest*(shade*side)[...,None]
out=a*(1-m[...,None])+vest*m[...,None]
img=Image.fromarray(np.clip(out,0,255).astype(np.uint8))
# --- hard hat, drawn at 8x then scaled down
S=8; X0,Y0=560,704; w,h=40,34
hat=Image.new('RGBA',(w*S,h*S),(0,0,0,0)); d=ImageDraw.Draw(hat)
cx,cy=(578-X0)*S,(729-Y0)*S
d.ellipse([cx-11*S,cy-16*S,cx+11*S,cy+5*S],fill=(238,238,232,255))          # dome
d.rectangle([cx-12*S,cy-1*S,cx+12*S,cy+5*S],fill=(0,0,0,0))
d.ellipse([cx-13.5*S,cy-2.5*S,cx+13.5*S,cy+2*S],fill=(226,226,220,255))     # brim
d.rectangle([cx-1*S,cy-16*S,cx+1*S,cy-2*S],fill=(214,214,206,255))           # ridge
sh=Image.new('RGBA',hat.size,(0,0,0,0)); sd=ImageDraw.Draw(sh)
sd.ellipse([cx-2*S,cy-15*S,cx+13*S,cy+3*S],fill=(80,80,90,70))               # shadow on right side
hat=Image.alpha_composite(hat,Image.composite(sh,Image.new('RGBA',hat.size,(0,0,0,0)),hat.split()[3]))
hl=Image.new('RGBA',hat.size,(0,0,0,0)); ImageDraw.Draw(hl).ellipse([cx-9*S,cy-14*S,cx-3*S,cy-7*S],fill=(255,255,255,120))
hat=Image.alpha_composite(hat,hl.filter(ImageFilter.GaussianBlur(S)))
hat=hat.resize((w,h),Image.LANCZOS).filter(ImageFilter.GaussianBlur(.35))
img.paste(hat,(X0,Y0),hat)
img.save('src/1_edit.jpg',quality=96)
img.crop((540,690,640,830)).resize((500,700),Image.LANCZOS).save('worker_after.png')
