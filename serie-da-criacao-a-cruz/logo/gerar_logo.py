#!/usr/bin/env python3
"""Gera a logo do canal: planeta dourado com cruz de luz. Requer Pillow e numpy.
Saídas: logo.png (ícone, 1080x1080) e logo_com_nome.png."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

S = 1080
AQUI = os.path.dirname(os.path.abspath(__file__))
OURO = (230, 196, 120)
CREME = (250, 244, 228)
rng = np.random.default_rng(7)


def radial(cx, cy, r, cor, forca):
    y, x = np.mgrid[0:S, 0:S]
    d = np.sqrt((x - cx) ** 2 + (y - cy) ** 2) / r
    a = np.clip(1 - d, 0, 1) ** 2 * forca
    return a[..., None] * np.array(cor, float)


def fundo():
    base = np.zeros((S, S, 3), float) + np.array((14, 10, 6), float)
    base += radial(S / 2, S / 2, 640, (150, 105, 40), 0.95)
    base += radial(S / 2, S / 2, 330, (255, 215, 140), 0.55)
    img = Image.fromarray(np.clip(base, 0, 255).astype("uint8"))
    d = ImageDraw.Draw(img)
    for _ in range(140):  # estrelas
        x, y = rng.integers(0, S, 2)
        if (x - S / 2) ** 2 + (y - S / 2) ** 2 > 250 ** 2:
            c = int(rng.integers(120, 255))
            d.ellipse((x, y, x + 2, y + 2), fill=(c, c, int(c * 0.85)))
    return img


def cruz(img):
    """Cruz de luz atrás do planeta: raios dourados vertical e horizontal."""
    luz = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(luz)
    cx = cy = S // 2
    d.rectangle((cx - 16, cy - 440, cx + 16, cy + 440), fill=OURO + (255,))
    d.rectangle((cx - 300, cy - 150 - 16, cx + 300, cy - 150 + 16), fill=OURO + (255,))
    brilho = luz.filter(ImageFilter.GaussianBlur(34))
    img.paste(brilho, (0, 0), brilho)
    nitido = luz.filter(ImageFilter.GaussianBlur(3))
    nitido.putalpha(nitido.getchannel("A").point(lambda v: int(v * 0.85)))
    img.paste(nitido, (0, 0), nitido)
    return img


def planeta(img, cx, cy, r):
    y, x = np.mgrid[0:S, 0:S]
    nx, ny = (x - cx) / r, (y - cy) / r
    d2 = nx ** 2 + ny ** 2
    dentro = d2 <= 1
    nz = np.sqrt(np.clip(1 - d2, 0, 1))
    # continentes: ruído suave
    ruido = rng.random((24, 24))
    ruido = np.array(Image.fromarray((ruido * 255).astype("uint8")).resize((S, S), Image.BICUBIC), float) / 255
    ruido = np.array(Image.fromarray((ruido * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(18)), float) / 255
    terra = (ruido > np.percentile(ruido, 58)).astype(float)
    mar = np.array((38, 92, 170), float)
    verde = np.array((88, 160, 70), float)
    cor = mar * (1 - terra[..., None]) + verde * terra[..., None]
    luzdir = np.clip(-0.55 * nx - 0.55 * ny + 0.62 * nz, 0, 1)
    cor = cor * (0.25 + 0.95 * luzdir[..., None]) + 70 * luzdir[..., None] ** 6
    borda = np.clip((d2 - 0.55) / 0.45, 0, 1)[..., None] * np.array((240, 200, 120), float) * 0.55
    cor = cor + borda * dentro[..., None]
    prop = Image.fromarray(np.clip(cor, 0, 255).astype("uint8"))
    mask = Image.fromarray((dentro * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(1.2))
    halo = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(halo).ellipse((cx - r - 14, cy - r - 14, cx + r + 14, cy + r + 14), fill=(255, 220, 150, 200))
    halo = halo.filter(ImageFilter.GaussianBlur(26))
    img.paste(halo, (0, 0), halo)
    img.paste(prop, (0, 0), mask)
    return img


def texto_centro(d, y, txt, fonte, cor, esp=0):
    ws = [d.textlength(c, font=fonte) for c in txt]
    x = (S - (sum(ws) + esp * (len(txt) - 1))) / 2
    for c, w in zip(txt, ws):
        d.text((x, y), c, font=fonte, fill=cor)
        x += w + esp


def main():
    img = planeta(cruz(fundo()), S // 2, S // 2 + 10, 215).convert("RGB")
    img.save(os.path.join(AQUI, "logo.png"), optimize=True)
    com = img.copy()
    sombra = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(sombra).rectangle((0, 790, S, S), fill=(10, 7, 4, 235))
    sombra = sombra.filter(ImageFilter.GaussianBlur(40))
    com.paste(sombra, (0, 0), sombra)
    d = ImageDraw.Draw(com)
    serif = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
    inter = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
    texto_centro(d, 815, "DA CRIAÇÃO À CRUZ", ImageFont.truetype(serif, 62), CREME)
    texto_centro(d, 905, "HISTÓRIAS DA BÍBLIA", ImageFont.truetype(inter, 34), OURO, esp=8)
    com.save(os.path.join(AQUI, "logo_com_nome.png"), optimize=True)
    # prévia da foto redonda do perfil
    p = Image.new("RGB", (S, S), (255, 255, 255))
    m = Image.new("L", (S, S), 0)
    ImageDraw.Draw(m).ellipse((0, 0, S - 1, S - 1), fill=255)
    p.paste(img, (0, 0), m)
    p.resize((360, 360)).save(os.path.join(AQUI, "previa_redonda.png"))


if __name__ == "__main__":
    main()
