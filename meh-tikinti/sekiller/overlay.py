"""MEH-İnşaat: AI şəklinin üstünə brend yazıları və real loqonu qoyur.

İstifadə: python overlay.py <giriş.jpg> <çıxış.jpg> "<NÖMRƏ>" "<BAŞLIQ>" "<alt sətir>"
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = Path(__file__).parent
LOGO = HERE.parent.parent / "output" / "meh-insaat-src" / "logo.png"
F_BOLD = str(HERE / "fonts" / "m2.ttf")   # Montserrat ExtraBold
F_MED = str(HERE / "fonts" / "m1.ttf")    # Montserrat Medium

W, H = 1080, 1920
GOLD = (214, 178, 94)
GOLD_LIGHT = (240, 214, 150)
NAVY = (12, 18, 48)
WHITE = (255, 255, 255)
PHONE = "+994 70 711 22 54"


def cover(img, w, h):
    s = max(w / img.width, h / img.height)
    img = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    x, y = (img.width - w) // 2, (img.height - h) // 2
    return img.crop((x, y, x + w, y + h))


def gradient(h, top_alpha, bottom_alpha):
    g = Image.new("L", (1, h))
    for y in range(h):
        t = y / (h - 1)
        g.putpixel((0, y), int(top_alpha + (bottom_alpha - top_alpha) * t))
    return g.resize((W, h))


def text_center(d, y, txt, font, fill, spacing=0):
    if spacing:
        widths = [d.textlength(c, font=font) for c in txt]
        total = sum(widths) + spacing * (len(txt) - 1)
        x = (W - total) / 2
        for c, cw in zip(txt, widths):
            d.text((x, y), c, font=font, fill=fill)
            x += cw + spacing
    else:
        x = (W - d.textlength(txt, font=font)) / 2
        d.text((x, y), txt, font=font, fill=fill)


def fit_font(d, txt, path, size, max_w, spacing=0):
    while size > 30:
        f = ImageFont.truetype(path, size)
        w = d.textlength(txt, font=f) + spacing * (len(txt) - 1)
        if w <= max_w:
            return f
        size -= 4
    return ImageFont.truetype(path, size)


def build(src, dst, num, title, subtitle):
    img = cover(Image.open(src).convert("RGB"), W, H).convert("RGBA")

    # yuxarı və aşağı tünd göy gradient (yazı oxunsun deyə)
    top = Image.new("RGBA", (W, 700), NAVY + (0,))
    top.putalpha(gradient(700, 235, 0))
    img.alpha_composite(top, (0, 0))
    bot = Image.new("RGBA", (W, 620), NAVY + (0,))
    bot.putalpha(gradient(620, 0, 245))
    img.alpha_composite(bot, (0, H - 620))

    d = ImageDraw.Draw(img)

    # loqo + brend adı
    logo = Image.open(LOGO).convert("RGBA").resize((150, 150), Image.LANCZOS)
    img.alpha_composite(logo, ((W - 150) // 2, 70))
    text_center(d, 238, "MEH-İNŞAAT", ImageFont.truetype(F_BOLD, 34), GOLD_LIGHT, spacing=8)

    # nömrə + nazik xətlər
    f_num = ImageFont.truetype(F_MED, 30)
    num_txt = f"— {num} —"
    text_center(d, 330, num_txt, f_num, GOLD)

    # başlıq (kölgəli)
    f_title = fit_font(d, title, F_BOLD, 112, W - 120, spacing=4)
    shadow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    text_center(sd, 378, title, f_title, (0, 0, 0, 200), spacing=4)
    img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(8)))
    d = ImageDraw.Draw(img)
    text_center(d, 372, title, f_title, GOLD, spacing=4)

    # alt sətir
    f_sub = fit_font(d, subtitle, F_MED, 40, W - 200)
    sy = 372 + f_title.size + 34
    sw = d.textlength(subtitle, font=f_sub)
    pill = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(pill).rounded_rectangle(
        [(W - sw) / 2 - 34, sy - 14, (W + sw) / 2 + 34, sy + f_sub.size + 22],
        radius=40, fill=NAVY + (200,), outline=GOLD + (255,), width=2)
    img.alpha_composite(pill)
    d = ImageDraw.Draw(img)
    text_center(d, sy, subtitle, f_sub, WHITE)

    # aşağı: qızılı xətt + telefon
    y0 = H - 230
    d.line([(W / 2 - 220, y0), (W / 2 + 220, y0)], fill=GOLD, width=3)
    text_center(d, y0 + 30, "Əlaqə və sifariş", ImageFont.truetype(F_MED, 36), WHITE)
    text_center(d, y0 + 85, PHONE, ImageFont.truetype(F_BOLD, 64), GOLD_LIGHT)

    img.convert("RGB").save(dst, quality=93)


if __name__ == "__main__":
    build(*sys.argv[1:6])
