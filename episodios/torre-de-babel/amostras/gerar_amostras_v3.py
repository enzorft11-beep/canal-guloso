"""Amostras v3 (mock-ups) da Torre de Babel, em 4 tipos de desenho diferentes.

Não é o motor do projeto: é uma imitação, para comparar o tipo de desenho.
Cada tipo é desenhado do zero, com regras próprias (não é filtro).

Uso: python3 gerar_amostras_v3.py -> cria 1_cartoon.png, 2_silhueta.png,
3_pintura_biblica.png, 4_vitral.png e comparacao_v3.png
"""
import math
import os
import random

from PIL import Image, ImageDraw, ImageFilter

W, H = 540, 960
OUT = os.path.dirname(os.path.abspath(__file__))
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
CAP_FONT = ImageDraw.ImageDraw  # placeholder para manter o nome claro


def f(size, serif=False):
    from PIL import ImageFont
    return ImageFont.truetype(FONT_SERIF if serif else FONT, size)


def torre_pontos(base_y=int(H * 0.72), top_y=int(H * 0.2), steps=7):
    """Retângulos da torre, de baixo para cima."""
    h = (base_y - top_y) / steps
    out = []
    for i in range(steps):
        w = 240 - i * 26
        y1 = base_y - i * h
        y0 = y1 - h + 6
        out.append((W / 2 - w / 2, y0, W / 2 + w / 2, y1))
    return out


def legenda(img, linhas, y):
    d = ImageDraw.Draw(img)
    for i, t in enumerate(linhas):
        d.text((W / 2, y + i * 34), t, font=f(26), anchor="mm", fill=(255, 255, 255), stroke_width=4, stroke_fill=(20, 20, 20))


def rotulo(img, texto):
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 54], fill=(20, 20, 20))
    d.text((W / 2, 27), texto, font=f(24), anchor="mm", fill=(255, 220, 90))


# ---------- 1. Cartoon de traço grosso ----------
def cartoon():
    img = Image.new("RGB", (W, H), (255, 214, 140))
    d = ImageDraw.Draw(img)
    d.ellipse([W * 0.58, H * 0.07, W * 0.58 + 110, H * 0.07 + 110], fill=(255, 236, 130), outline=(40, 30, 20), width=6)
    d.rectangle([0, int(H * 0.72), W, H], fill=(190, 140, 80), outline=(40, 30, 20), width=6)
    for x0, y0, x1, y1 in torre_pontos():
        d.rectangle([x0, y0, x1, y1], fill=(190, 130, 70), outline=(40, 30, 20), width=6)
        for k in range(1, 3):
            yy = y0 + k * (y1 - y0) / 3
            d.line([(x0 + 10, yy), (x1 - 10, yy)], fill=(40, 30, 20), width=3)
    rnd = random.Random(4)
    cores = [(220, 80, 60), (60, 120, 180), (240, 190, 60), (130, 80, 170), (80, 160, 110)]
    for i in range(7):
        cx = 60 + i * (W - 120) / 6
        y = H * 0.9
        s = 1.0 + rnd.uniform(-0.1, 0.1)
        # cabeça grande (estilo cartoon)
        d.ellipse([cx - 38 * s, y - 210 * s, cx + 38 * s, y - 134 * s], fill=(160, 100, 60), outline=(40, 30, 20), width=6)
        d.ellipse([cx - 16 * s, y - 180 * s, cx - 6 * s, y - 166 * s], fill=(40, 30, 20))
        d.ellipse([cx + 6 * s, y - 180 * s, cx + 16 * s, y - 166 * s], fill=(40, 30, 20))
        d.arc([cx - 14 * s, y - 165 * s, cx + 14 * s, y - 150 * s], 20, 160, fill=(40, 30, 20), width=4)
        d.rounded_rectangle([cx - 44 * s, y - 130 * s, cx + 44 * s, y - 30 * s], radius=18, fill=cores[i % 5], outline=(40, 30, 20), width=6)
        d.line([(cx - 44 * s, y - 110 * s), (cx - 70 * s, y - 70 * s)], fill=(160, 100, 60), width=12)
        d.line([(cx + 44 * s, y - 110 * s), (cx + 70 * s, y - 70 * s)], fill=(160, 100, 60), width=12)
    legenda(img, ["Ninguém se entendia", "Um não entendia mais o outro"], int(H * 0.14))
    rotulo(img, "1 · CARTOON de traço grosso")
    return img


# ---------- 2. Silhueta com contraluz ----------
def silhueta():
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=(int(250 - 120 * t), int(150 - 80 * t), int(90 - 40 * t)))
    d.ellipse([W * 0.5 - 90, H * 0.24, W * 0.5 + 90, H * 0.24 + 180], fill=(255, 226, 150))
    d.rectangle([0, int(H * 0.8), W, H], fill=(30, 12, 12))
    for x0, y0, x1, y1 in torre_pontos(base_y=int(H * 0.8)):
        d.rectangle([x0, y0, x1, y1], fill=(30, 12, 12))
    rnd = random.Random(2)
    for i in range(7):
        cx = 50 + i * (W - 100) / 6
        y = H * 0.86
        s = 0.9 + rnd.uniform(-0.1, 0.1)
        d.ellipse([cx - 20 * s, y - 130 * s, cx + 20 * s, y - 90 * s], fill=(20, 8, 8))
        d.polygon([(cx - 26 * s, y - 88 * s), (cx + 26 * s, y - 88 * s), (cx + 32 * s, y), (cx - 32 * s, y)], fill=(20, 8, 8))
        d.line([(cx - 26 * s, y - 80 * s), (cx - 58 * s, y - 40 * s)], fill=(20, 8, 8), width=int(10 * s))
        d.line([(cx + 26 * s, y - 80 * s), (cx + 58 * s, y - 40 * s)], fill=(20, 8, 8), width=int(10 * s))
    legenda(img, ["Ninguém se entendia", "Um não entendia mais o outro"], int(H * 0.14))
    rotulo(img, "2 · SILHUETA com contraluz")
    return img


# ---------- 3. Pintura de livro bíblico ----------
def pintura():
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=(int(236 - 40 * t), int(200 - 70 * t), int(150 - 60 * t)))
    d.ellipse([W * 0.55 - 60, H * 0.1, W * 0.55 + 60, H * 0.1 + 120], fill=(255, 240, 200))
    for y in range(int(H * 0.72), H):
        t = (y - H * 0.72) / (H * 0.28)
        d.line([(0, y), (W, y)], fill=(int(160 - 50 * t), int(118 - 40 * t), int(74 - 30 * t)))
    for x0, y0, x1, y1 in torre_pontos():
        for y in range(int(y0), int(y1)):
            t = (y - y0) / max(1, (y1 - y0))
            d.line([(x0, y), (x1, y)], fill=(int(184 - 30 * t), int(132 - 24 * t), int(84 - 18 * t)))
        d.line([(x0, y0), (x0, y1)], fill=(110, 70, 40), width=2)
        d.line([(x1, y0), (x1, y1)], fill=(110, 70, 40), width=2)
    rnd = random.Random(6)
    vestes = [(178, 52, 40), (40, 80, 140), (210, 160, 50), (110, 60, 130), (60, 120, 90)]
    for i in range(7):
        cx = 60 + i * (W - 120) / 6
        y = H * 0.9
        s = 0.95 + rnd.uniform(-0.08, 0.08)
        d.polygon([(cx - 28 * s, y - 100 * s), (cx + 28 * s, y - 100 * s), (cx + 44 * s, y), (cx - 44 * s, y)], fill=vestes[i % 5])
        d.polygon([(cx - 10 * s, y - 100 * s), (cx + 10 * s, y - 100 * s), (cx, y - 60 * s)], fill=(240, 220, 170))
        d.ellipse([cx - 22 * s, y - 150 * s, cx + 22 * s, y - 100 * s], fill=(150, 96, 56))
        d.arc([cx - 22 * s, y - 165 * s, cx + 22 * s, y - 120 * s], 180, 360, fill=(40, 26, 18), width=7)
        d.ellipse([cx - 10 * s, y - 132 * s, cx - 6 * s, y - 128 * s], fill=(40, 26, 18))
        d.ellipse([cx + 6 * s, y - 132 * s, cx + 10 * s, y - 128 * s], fill=(40, 26, 18))
    img = img.filter(ImageFilter.SMOOTH)
    legenda(img, ["Ninguém se entendia", "Um não entendia mais o outro"], int(H * 0.14))
    rotulo(img, "3 · PINTURA de livro bíblico")
    return img


# ---------- 4. Mosaico / vitral ----------
def vitral():
    img = Image.new("RGB", (W, H), (40, 30, 30))
    d = ImageDraw.Draw(img)
    rnd = random.Random(12)
    cores = [(246, 196, 80), (232, 120, 70), (120, 170, 210), (180, 90, 150), (90, 170, 120), (250, 230, 170), (200, 110, 60)]
    tam = 54
    for gy in range(0, H, tam):
        for gx in range(0, W, tam):
            c = rnd.choice(cores)
            d.rectangle([gx + 3, gy + 3, gx + tam - 3, gy + tam - 3], fill=c, outline=(30, 24, 24), width=4)
    # torre como bloco escuro com chumbo
    for x0, y0, x1, y1 in torre_pontos():
        d.rectangle([x0, y0, x1, y1], fill=(120, 60, 40), outline=(30, 24, 24), width=5)
    legenda(img, ["Ninguém se entendia", "Um não entendia mais o outro"], int(H * 0.14))
    rotulo(img, "4 · MOSAICO / vitral")
    return img


def main():
    imgs = [cartoon(), silhueta(), pintura(), vitral()]
    nomes = ["1_cartoon.png", "2_silhueta.png", "3_pintura_biblica.png", "4_vitral.png"]
    for im, n in zip(imgs, nomes):
        im.save(os.path.join(OUT, n))
    comp = Image.new("RGB", (W * 4 + 60, H), (30, 30, 30))
    for i, im in enumerate(imgs):
        comp.paste(im, (i * (W + 20), 0))
    comp.save(os.path.join(OUT, "comparacao_v3.png"))
    print("ok:", ", ".join(nomes + ["comparacao_v3.png"]))


if __name__ == "__main__":
    main()
