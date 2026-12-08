# TikTok profil background (banner), 1920x1080; vacib hissələr ortadakı zolaqda
src = open('../highlights/make_covers.py').read().split('out = sys.argv[1]')[0]
mc = {}; exec(src, mc)
from PIL import Image, ImageDraw, ImageFont
GOLD, GOLD2, SS, polyline, ICONS = mc['GOLD'], mc['GOLD2'], mc['SS'], mc['polyline'], mc['ICONS']
INK = (36, 38, 45)
F5 = '/home/user/Shahin_Salimov/meh-xidmetler-animasiya/assets/fonts/Montserrat-500.ttf'
F8 = '/home/user/Shahin_Salimov/meh-xidmetler-animasiya/assets/fonts/Montserrat-800.ttf'
W, H = 1920, 1080
big = Image.new('RGBA', (W*SS, H*SS)); d = ImageDraw.Draw(big)
for y in range(0, H*SS, SS):
    k = y/(H*SS); d.rectangle([0, y, W*SS, y+SS], fill=tuple(int(a+(b-a)*k) for a, b in zip((251,248,242),(236,228,212))))
for x in range(0, W*SS, 90*SS): d.line([(x,0),(x,H*SS)], fill=(236,226,203), width=2*SS)
for y in range(0, H*SS, 90*SS): d.line([(0,y),(W*SS,y)], fill=(236,226,203), width=2*SS)
# solda və sağda qızılı skyline (loqonun ruhunda)
for cx in (215, 1705):
    for p in ICONS['tikinti']:
        polyline(d, [((cx + a*175)*SS, (600 + b*175)*SS) for a, b in p], 7*SS, (205,180,120))
# ortada başlıq + xidmət ikonları
def ctext(s, y, font, fill):
    w = d.textlength(s, font=font); d.text(((W*SS - w)/2, y*SS), s, font=font, fill=fill)
ctext('MEH-İNŞAAT MMC', 250, ImageFont.truetype(F8, 96*SS), GOLD2)
d.rectangle([(W/2-150)*SS, 375*SS, (W/2+150)*SS, 381*SS], fill=GOLD)
ctext('Tikinti · Təmir · Mühəndis xidmətləri', 405, ImageFont.truetype(F5, 48*SS), INK)
keys = ['tikinti','temir','havalandirma','kondisioner','elektrik','taxta','isiq']
size, gap = 110, 36; total = 7*size + 6*gap; x0 = (W-total)/2 + size/2
for i, k in enumerate(keys):
    cx, cy, R = (x0 + i*(size+gap))*SS, 560*SS, size/2*SS
    d.ellipse([cx-R, cy-R, cx+R, cy+R], fill=(255,255,255), outline=GOLD, width=3*SS)
    for p in ICONS[k]: polyline(d, [(cx + a*size*0.33*SS, cy + b*size*0.33*SS) for a, b in p], 4*SS, GOLD)
big.resize((W, H), Image.LANCZOS).convert('RGB').save('tiktok_background.jpg', quality=95)
