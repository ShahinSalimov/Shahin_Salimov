# MEH-İnşaat: Instagram highlight cover-ləri (1080x1920), animasiyadakı qızılı xətli ikonlarla
import math, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

GOLD = (184, 145, 63); GOLD2 = (154, 118, 41)
W, H, SS = 1080, 1920, 3
CX, CY = W // 2, H // 2

def circ(cx, cy, r, n=48):
    return [(cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n)) for i in range(n + 1)]
def wave(x0, n, ph):
    return [(x0 + 0.06 * math.sin(i + ph), 0.1 + i * 0.06) for i in range(n)]

ICONS = {
  'tikinti': [[(-.8,.85),(.85,.85)],[(-.6,.85),(-.6,-.1),(-.15,-.1),(-.15,.85)],[(-.15,.85),(-.15,-.45),(.35,-.45),(.35,.85)],
    [(.55,.85),(.55,-.9)],[(.2,-.75),(.95,-.75)],[(.85,-.75),(.85,-.35)],[(-.45,.1),(-.3,.1)],[(-.45,.35),(-.3,.35)],[(0,-.25),(.2,-.25)],[(0,.05),(.2,.05)],[(0,.35),(.2,.35)]],
  'temir': [[(-.75,-.75),(.55,-.75),(.55,-.3),(-.75,-.3),(-.75,-.75)],[(.55,-.52),(.8,-.52),(.8,.05),(0,.05),(0,.35)],[(-.08,.35),(.08,.35),(.08,.9),(-.08,.9),(-.08,.35)]],
  'havalandirma': [circ(0,0,.85),circ(0,0,.12),
    [(0,-.12),(-.2,-.5),(0,-.72),(.15,-.45),(0,-.12)],[(.12,0),(.5,-.2),(.72,0),(.45,.15),(.12,0)],[(0,.12),(.2,.5),(0,.72),(-.15,.45),(0,.12)],[(-.12,0),(-.5,.2),(-.72,0),(-.45,-.15),(-.12,0)]],
  'kondisioner': [[(-.9,-.7),(.9,-.7),(.9,-.05),(-.9,-.05),(-.9,-.7)],[(-.7,-.25),(.7,-.25)],[(.55,-.52),(.7,-.52)],wave(-.5,13,0),wave(0,13,1),wave(.5,13,2)],
  'elektrik': [circ(0,0,.88),[(.12,-.65),(-.32,.08),(.02,.08),(-.12,.65),(.34,-.1),(0,-.1),(.12,-.65)]],
  'taxta': [[(-.9,-.1),(.9,-.55),(.9,.05),(-.9,.5),(-.9,-.1)],[(-.6,.1),(.2,-.12)],[(-.3,.25),(.6,0)],circ(.35,-.22,.07,16),[(-.2,.95),(.55,.35),(.75,.6),(.05,.95)]],
  'isiq': [[(-.1,.95),(-.1,-.7)],[(-.4,.95),(.2,.95)],[(-.1,-.7),(.15,-.85),(.55,-.85)],[(.4,-.85),(.7,-.85),(.75,-.72),(.35,-.72),(.4,-.85)],[(.38,-.62),(.15,.1)],[(.72,-.62),(.95,.1)]],
  # əlaqə: telefon + siqnal qövsləri
  'elaqe': [[(-.5,-.85),(.2,-.85),(.2,.85),(-.5,.85),(-.5,-.85)],[(-.28,-.68),(-.02,-.68)],circ(-.15,.66,.07,16),[(-.5,.45),(.2,.45)],
    [(.42+.22*math.cos(a), -.45+.22*math.sin(a)) for a in [(-0.9+1.8*i/12) for i in range(13)]],
    [(.42+.42*math.cos(a), -.45+.42*math.sin(a)) for a in [(-0.9+1.8*i/12) for i in range(13)]]],
}
COVERS = [('01_tikinti','tikinti'),('02_temir','temir'),('03_havalandirma','havalandirma'),('04_kondisioner','kondisioner'),
          ('05_elektrik','elektrik'),('06_taxta','taxta'),('07_isiq_direkleri','isiq'),('08_elaqe','elaqe')]

def background():
    im = Image.new('RGB', (W*SS, H*SS))
    d = ImageDraw.Draw(im)
    for y in range(0, H*SS, SS):
        k = y / (H*SS); c = tuple(int(a + (b-a)*k) for a, b in zip((251,248,242), (239,232,218)))
        d.rectangle([0, y, W*SS, y+SS], fill=c)
    step = 90*SS
    grid = Image.new('RGBA', im.size, (0,0,0,0)); g = ImageDraw.Draw(grid)
    for x in range(CX*SS % step, W*SS, step): g.line([(x,0),(x,H*SS)], fill=GOLD+(34,), width=2*SS)
    for y in range(CY*SS % step, H*SS, step): g.line([(0,y),(W*SS,y)], fill=GOLD+(34,), width=2*SS)
    return Image.alpha_composite(im.convert('RGBA'), grid)

def polyline(d, pts, w, col):
    d.line(pts, fill=col, width=w, joint='curve')
    r = w / 2
    for p in (pts[0], pts[-1]): d.ellipse([p[0]-r, p[1]-r, p[0]+r, p[1]+r], fill=col)

LABELS = {'tikinti':'TİKİNTİ','temir':'TƏMİR','havalandirma':'HAVALANDIRMA','kondisioner':'KONDİSİONER','elektrik':'ELEKTRİK','taxta':'TAXTA İŞLƏRİ','isiq':'İŞIQ DİRƏKLƏRİ','elaqe':'ƏLAQƏ'}
FONT8 = '/home/user/Shahin_Salimov/meh-xidmetler-animasiya/assets/fonts/Montserrat-800.ttf'

def cover(key):
    im = background()
    # medallion shadow
    sh = Image.new('RGBA', im.size, (0,0,0,0)); sd = ImageDraw.Draw(sh)
    R = 495*SS
    sd.ellipse([CX*SS-R, CY*SS-R+18*SS, CX*SS+R, CY*SS+R+18*SS], fill=(120,90,30,60))
    im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(30*SS)))
    d = ImageDraw.Draw(im)
    d.ellipse([CX*SS-R, CY*SS-R, CX*SS+R, CY*SS+R], fill=(255,255,255), outline=GOLD, width=8*SS)
    R2 = R + 24*SS
    d.ellipse([CX*SS-R2, CY*SS-R2, CX*SS+R2, CY*SS+R2], outline=GOLD+(110,), width=3*SS)
    s = 235*SS; lw = 19*SS; oy = -110*SS
    dx = 0.11 if key == 'elaqe' else 0
    lab = LABELS[key]; size = 120
    while True:
        f = ImageFont.truetype(FONT8, size*SS)
        if d.textlength(lab, font=f) <= 790*SS or size <= 50: break
        size -= 2
    tw = d.textlength(lab, font=f)
    d.text((CX*SS - tw/2, CY*SS + 200*SS), lab, font=f, fill=(36,38,45))
    d.rectangle([CX*SS-60*SS, CY*SS+170*SS, CX*SS+60*SS, CY*SS+176*SS], fill=GOLD)
    for path in ICONS[key]:
        pts = [(CX*SS + (x+dx)*s, CY*SS + oy + y*s) for x, y in path]
        polyline(d, pts, lw, GOLD)
    return im.resize((W, H), Image.LANCZOS).convert('RGB')

out = sys.argv[1]
imgs = []
for name, key in COVERS:
    c = cover(key); c.save(f'{out}/{name}.jpg', quality=95); imgs.append(c)

# preview: profildə necə görünəcək (dairəvi kəsim + ad)
labels = ['Tikinti','Təmir','Havalandırma','Kondisioner','Elektrik','Taxta işləri','İşıq dirəkləri','Əlaqə']
font = ImageFont.truetype(sys.argv[2], 34)
cell, pad = 230, 30
pv = Image.new('RGB', (4*cell + pad, 2*(cell+70) + pad), 'white'); pd = ImageDraw.Draw(pv)
for i, (c, lab) in enumerate(zip(imgs, labels)):
    sq = c.crop((0, (H-W)//2, W, (H+W)//2)).resize((180,180), Image.LANCZOS)
    m = Image.new('L', (180*4,180*4), 0); ImageDraw.Draw(m).ellipse([0,0,180*4-1,180*4-1], fill=255); m = m.resize((180,180), Image.LANCZOS)
    x = pad + (i%4)*cell; y = pad + (i//4)*(cell+70)
    pd.ellipse([x-6,y-6,x+186,y+186], outline=(200,200,200), width=3)
    pv.paste(sq, (x,y), m)
    tw = pd.textlength(lab, font=font); pd.text((x+90-tw/2, y+200), lab, font=font, fill=(30,30,30))
pv.save(f'{out}/onbaxis.png')
