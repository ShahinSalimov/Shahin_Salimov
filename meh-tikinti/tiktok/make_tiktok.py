# MEH-İnşaat: TikTok avatar (1080x1080) və 9:16 brend fonu (1080x1920)
import sys, math
sys.argv = [sys.argv[0], '.', '']  # make_covers import-u üçün
sys.path.insert(0, '../highlights')
import importlib.util
spec = importlib.util.spec_from_file_location('mc', '../highlights/make_covers.py')
src = open('../highlights/make_covers.py').read().split('out = sys.argv[1]')[0]
mc = {}; exec(src, mc)
from PIL import Image, ImageDraw, ImageFont, ImageFilter
GOLD, GOLD2, SS, polyline, ICONS = mc['GOLD'], mc['GOLD2'], mc['SS'], mc['polyline'], mc['ICONS']
INK = (36, 38, 45)
ROOT = '/home/user/Shahin_Salimov'
logo = Image.open(f'{ROOT}/output/meh-insaat-src/logo.png').convert('RGBA')
F5 = f'{ROOT}/meh-xidmetler-animasiya/assets/fonts/Montserrat-500.ttf'
F8 = f'{ROOT}/meh-xidmetler-animasiya/assets/fonts/Montserrat-800.ttf'

# ---- avatar: loqo dairəni doldurur, kənarda ağ boşluq qalmır
av = Image.new('RGB', (1080, 1080), 'white')
L = logo.resize((1060, 1060), Image.LANCZOS); av.paste(L, (10, 10), L)
av.save('avatar_1080.jpg', quality=95)

# ---- 9:16 fon
W, H = 1080, 1920
def bg():
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    for y in range(H):
        k = y / H; d.line([(0, y), (W, y)], fill=tuple(int(a + (b - a) * k) for a, b in zip((251, 248, 242), (239, 232, 218))))
    g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
    for x in range(0, W, 90): gd.line([(x, 0), (x, H)], fill=GOLD + (30,), width=2)
    for y in range(0, H, 90): gd.line([(0, y), (W, y)], fill=GOLD + (30,), width=2)
    return Image.alpha_composite(im.convert('RGBA'), g)

def ctext(d, s, y, font, fill):
    w = d.textlength(s, font=font); d.text(((W - w) / 2, y), s, font=font, fill=fill)

def icon_row(im, keys, y, size, gap):
    big = Image.new('RGBA', (W * SS, 260 * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(big)
    n = len(keys); total = n * size + (n - 1) * gap; x0 = (W - total) / 2 + size / 2
    for i, k in enumerate(keys):
        cx, cy = (x0 + i * (size + gap)) * SS, 130 * SS; R = size / 2 * SS
        d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=(255, 255, 255, 255), outline=GOLD, width=3 * SS)
        s = size * 0.33 * SS
        for p in ICONS[k]: polyline(d, [(cx + a * s, cy + b * s) for a, b in p], 4 * SS, GOLD)
    sm = big.resize((W, 260), Image.LANCZOS); im.alpha_composite(sm, (0, y - 130))
    return x0

keys = ['tikinti', 'temir', 'havalandirma', 'kondisioner', 'elektrik', 'taxta', 'isiq']
names = ['Tikinti', 'Təmir', 'Havalandırma', 'Kondisioner', 'Elektrik', 'Taxta işləri', 'İşıq dirəkləri']

# A) tam brend posteri (Photo Mode / Story / pin video üçün cover)
im = bg(); d = ImageDraw.Draw(im)
L = logo.resize((420, 420), Image.LANCZOS)
sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse([330, 330, 750, 750], fill=(90, 70, 20, 90))
im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(28)), (0, 14)); im.alpha_composite(L, (330, 320))
ctext(d, 'MEH-İNŞAAT MMC', 790, ImageFont.truetype(F8, 84), GOLD2)
d.rectangle([W / 2 - 130, 905, W / 2 + 130, 909], fill=GOLD)
ctext(d, 'Tikinti, təmir və mühəndis xidmətləri', 945, ImageFont.truetype(F5, 40), INK)
ctext(d, 'Layihədən açar təhvilə qədər', 1000, ImageFont.truetype(F5, 40), INK)
# xidmətlər: 4 + 3, ikon + ad
f = ImageFont.truetype(F5, 27)
for row, (ks, ns, y) in enumerate([(keys[:4], names[:4], 1200), (keys[4:], names[4:], 1430)]):
    x0 = icon_row(im, ks, y, 150, 85); d = ImageDraw.Draw(im)
    for i, n in enumerate(ns):
        cx = x0 + i * 235; w = d.textlength(n, font=f); d.text((cx - w / 2, y + 92), n, font=f, fill=INK)
# telefon qutusu
d.rounded_rectangle([170, 1640, 910, 1760], radius=60, fill=INK)
ctext(d, '+994 70 711 22 54', 1668, ImageFont.truetype(F8, 56), (232, 205, 140))
im.convert('RGB').save('tiktok_fon_poster.jpg', quality=95)

# B) təmiz fon: yuxarıda loqo, aşağıda nömrə, orta hissə mətn/şəkil üçün boş
im = bg(); d = ImageDraw.Draw(im)
L = logo.resize((150, 150), Image.LANCZOS); im.alpha_composite(L, (465, 230))
ctext(d, 'MEH-İNŞAAT MMC', 395, ImageFont.truetype(F8, 40), GOLD2)
d.rectangle([W / 2 - 80, 452, W / 2 + 80, 455], fill=GOLD)
d.rectangle([W / 2 - 80, 1555, W / 2 + 80, 1558], fill=GOLD)
ctext(d, '+994 70 711 22 54', 1580, ImageFont.truetype(F8, 44), INK)
im.convert('RGB').save('tiktok_fon_bos.jpg', quality=95)
