"""MEH-İnşaat: AI şəklinin üstünə brend yazıları və real loqonu qoyur.

İstifadə: python overlay.py <giriş.jpg> <çıxış.jpg> "<BAŞLIQ>" "<alt sətir>"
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


def build(src, dst, title, subtitle):
    img = cover(Image.open(src).convert("RGBA"), W, H)

    # yüngül gradientlər: yalnız yazının arxası tündləşir
    top = Image.new("RGBA", (W, 620), NAVY + (0,))
    top.putalpha(gradient(620, 175, 0))
    img.alpha_composite(top, (0, 0))
    bot = Image.new("RGBA", (W, 300), NAVY + (0,))
    bot.putalpha(gradient(300, 0, 190))
    img.alpha_composite(bot, (0, H - 300))

    # loqo + brend adı (kiçik)
    logo = Image.open(LOGO).convert("RGBA").resize((104, 104), Image.LANCZOS)
    img.alpha_composite(logo, ((W - 104) // 2, 64))

    # bütün yazılar yumşaq kölgə ilə
    shadow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    txt = Image.new("RGBA", img.size, (0, 0, 0, 0))
    sd, td = ImageDraw.Draw(shadow), ImageDraw.Draw(txt)

    def put(y, s, font, fill, spacing=0):
        text_center(sd, y + 3, s, font, (0, 0, 0, 210), spacing)
        text_center(td, y, s, font, fill, spacing)

    put(186, "MEH-İNŞAAT", ImageFont.truetype(F_BOLD, 26), GOLD_LIGHT, spacing=7)
    f_title = fit_font(td, title, F_BOLD, 92, W - 160, spacing=3)
    put(258, title, f_title, GOLD, spacing=3)
    f_sub = fit_font(td, subtitle, F_MED, 38, W - 180)
    put(258 + f_title.size + 26, subtitle, f_sub, WHITE)
    put(H - 108, PHONE, ImageFont.truetype(F_BOLD, 46), GOLD_LIGHT)

    img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(7)))
    img.alpha_composite(txt)
    img.convert("RGB").save(dst, quality=93)


if __name__ == "__main__":
    build(*sys.argv[1:5])
