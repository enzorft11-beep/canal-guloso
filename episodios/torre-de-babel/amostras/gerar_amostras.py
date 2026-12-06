"""Gera amostras visuais (mock-ups) da cena 'confusão de línguas' em 3 estilos.

Não é o motor do projeto: é uma imitação simples, feita para comparar o
visual de cada estilo lado a lado antes de escolher.

Uso: python3 gerar_amostras.py  -> cria A_2d_moda_antiga.png, B_2d_rig.png,
C_papel_recortado.png e comparacao.png nesta mesma pasta.
"""
import math
import os
import random

from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 540, 960  # metade da resolução final (1080x1920), para ser rápido
OUT = os.path.dirname(os.path.abspath(__file__))
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"

SKIN = [(150, 96, 60), (120, 74, 46), (182, 124, 80), (96, 58, 36)]
ROBE = [(196, 74, 52), (58, 110, 150), (222, 176, 60), (120, 70, 150), (70, 140, 100)]


def font(size, serif=False):
    return ImageFont.truetype(FONT_SERIF if serif else FONT, size)


def sky(d, top, bottom):
    for y in range(H):
        t = y / H
        c = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
        d.line([(0, y), (W, y)], fill=c)


def ground(d, color):
    d.rectangle([0, int(H * 0.72), W, H], fill=color)


def tower(d, outline, fill, shade, steps=7, outline_w=0):
    """Torre em degraus, de baixo para cima."""
    base_y = int(H * 0.72)
    top_y = int(H * 0.18)
    h = (base_y - top_y) / steps
    for i in range(steps):
        w = 260 - i * 28
        y1 = base_y - i * h
        y0 = y1 - h + 6
        x0, x1 = W / 2 - w / 2, W / 2 + w / 2
        if outline_w:
            d.rectangle([x0 - outline_w, y0 - outline_w, x1 + outline_w, y1 + outline_w], fill=outline)
        d.rectangle([x0, y0, x1, y1], fill=fill)
        d.rectangle([x0 + w * 0.6, y0, x1, y1], fill=shade)  # lado sombreado
        # tijolos
        for k in range(1, 4):
            yy = y0 + k * (y1 - y0) / 4
            d.line([(x0, yy), (x1, yy)], fill=shade, width=2)
    # topo (pinhaculo)
    d.polygon([(W / 2 - 14, top_y), (W / 2 + 14, top_y), (W / 2, top_y - 60)], fill=fill, outline=outline)


def figure(d, cx, base_y, robe, skin, scale, outline=None, pose_arm=0):
    """Pessoa simples: cabeça, corpo, braços. pose_arm varia o gesto."""
    s = scale
    head_r = 20 * s
    d.ellipse([cx - head_r, base_y - 150 * s, cx + head_r, base_y - 150 * s + 2 * head_r], fill=skin, outline=outline, width=2 if outline else 0)
    body = [(cx - 28 * s, base_y - 118 * s), (cx + 28 * s, base_y - 118 * s), (cx + 36 * s, base_y - 30 * s), (cx - 36 * s, base_y - 30 * s)]
    d.polygon(body, fill=robe, outline=outline)
    arm_y = base_y - 100 * s
    d.line([(cx - 28 * s, arm_y), (cx - 52 * s, arm_y - 30 * s * pose_arm - 10 * s)], fill=skin, width=int(8 * s))
    d.line([(cx + 28 * s, arm_y), (cx + 52 * s, arm_y - 30 * s * pose_arm - 10 * s)], fill=skin, width=int(8 * s))
    d.line([(cx - 14 * s, base_y - 30 * s), (cx - 14 * s, base_y)], fill=skin, width=int(9 * s))
    d.line([(cx + 14 * s, base_y - 30 * s), (cx + 14 * s, base_y)], fill=skin, width=int(9 * s))


def crowd(d, outline=None, shade=False):
    rnd = random.Random(7)
    for row, (y, s) in enumerate([(H * 0.93, 0.9), (H * 0.87, 0.75)]):
        for i in range(9 if row == 0 else 7):
            cx = 40 + i * (W - 80) / 8 + rnd.randint(-10, 10)
            robe = ROBE[(i + row) % len(ROBE)]
            skin = SKIN[(i * 3 + row) % len(SKIN)]
            figure(d, cx, y, robe, skin, s, outline=outline, pose_arm=rnd.choice([0, 1, 2]))


def balloon(d, x, y, sym, font_):
    d.ellipse([x - 30, y - 22, x + 30, y + 22], fill=(255, 255, 255), outline=(30, 30, 30), width=3)
    d.polygon([(x - 8, y + 18), (x + 4, y + 30), (x + 6, y + 14)], fill=(255, 255, 255), outline=(30, 30, 30))
    d.text((x, y), sym, fill=(30, 30, 30), font=font_, anchor="mm")


def caption(img, text, y):
    d = ImageDraw.Draw(img)
    f = font(26)
    lines = text.split("|")
    for i, line in enumerate(lines):
        yy = y + i * 34
        d.text((W / 2, yy), line, font=f, anchor="mm", fill=(255, 255, 255), stroke_width=4, stroke_fill=(20, 20, 20))


def label(img, text):
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 54], fill=(20, 20, 20))
    d.text((W / 2, 27), text, font=font(24), anchor="mm", fill=(255, 220, 90))


# ---------- A: 2D à moda antiga (contorno de tinta, cor chapada, sombra simples) ----------
def estilo_a():
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    sky(d, (250, 196, 120), (240, 150, 90))
    d.ellipse([W * 0.62, H * 0.08, W * 0.62 + 90, H * 0.08 + 90], fill=(255, 226, 120), outline=(150, 90, 30), width=3)
    ground(d, (196, 150, 90))
    tower(d, outline=(40, 28, 20), fill=(170, 120, 70), shade=(132, 88, 48), steps=7, outline_w=3)
    crowd(d, outline=(40, 28, 20))
    for x, y, s in [(110, 700, "?"), (420, 640, "~"), (250, 560, "#"), (470, 740, "%")]:
        balloon(d, x, y, s, font(26))
    caption(img, "Ninguém se entendia|Um não entendia mais o outro", int(H * 0.16) + 0)
    label(img, "A · 2D à moda antiga (recomendada)")
    return img


# ---------- B: 2D com rig de ossos (mesmo traço, partes separadas e articuladas) ----------
def estilo_b():
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    sky(d, (244, 186, 110), (236, 140, 84))
    d.ellipse([W * 0.62, H * 0.08, W * 0.62 + 90, H * 0.08 + 90], fill=(255, 226, 120), outline=(150, 90, 30), width=3)
    ground(d, (190, 144, 86))
    tower(d, outline=(40, 28, 20), fill=(170, 120, 70), shade=(132, 88, 48), steps=7, outline_w=3)
    # personagens: partes separadas (cabeça, tronco, braços) com leve deslocamento, como em rig
    rnd = random.Random(7)
    for row, (y, s) in enumerate([(H * 0.93, 0.9), (H * 0.87, 0.75)]):
        for i in range(9 if row == 0 else 7):
            cx = 40 + i * (W - 80) / 8 + rnd.randint(-10, 10)
            robe = ROBE[(i + row) % len(ROBE)]
            skin = SKIN[(i * 3 + row) % len(SKIN)]
            ang = rnd.choice([-8, 0, 10])  # articulação: tronco inclinado
            figure(d, cx + ang * 0.3, y, robe, skin, s, outline=(40, 28, 20), pose_arm=rnd.choice([0, 1, 2]))
    for x, y, s in [(110, 700, "?"), (420, 640, "~"), (250, 560, "#"), (470, 740, "%")]:
        balloon(d, x, y, s, font(26))
    caption(img, "Ninguém se entendia|Um não entendia mais o outro", int(H * 0.16) + 0)
    label(img, "B · 2D com rig de ossos")
    return img


# ---------- C: papel recortado (camadas, bordas irregulares, sombra projetada) ----------
def estilo_c():
    img = Image.new("RGB", (W, H), (236, 214, 170))
    # fundo com textura de papel
    rnd = random.Random(3)
    d = ImageDraw.Draw(img)
    sky_layer = Image.new("RGB", (W, H))
    sd = ImageDraw.Draw(sky_layer)
    sky(sd, (238, 170, 110), (232, 128, 88))
    img.paste(sky_layer)
    d = ImageDraw.Draw(img)
    d.ellipse([W * 0.62, H * 0.08, W * 0.62 + 90, H * 0.08 + 90], fill=(255, 210, 110))
    ground_c = (176, 128, 80)
    d.rectangle([0, int(H * 0.72), W, H], fill=ground_c)
    # textura: pequenas manchas de papel
    for _ in range(900):
        x, y = rnd.randint(0, W), rnd.randint(0, H)
        r = rnd.randint(1, 3)
        c = rnd.choice([(255, 255, 255), (120, 80, 40)])
        d.ellipse([x, y, x + r, y + r], fill=c)
    # sombra projetada da torre
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd2 = ImageDraw.Draw(shadow)
    tower(sd2, outline=(0, 0, 0, 90), fill=(0, 0, 0, 90), shade=(0, 0, 0, 90), steps=7, outline_w=0)
    shadow = shadow.filter(ImageFilter.GaussianBlur(10))
    img.paste(shadow, (10, 14), shadow)
    d = ImageDraw.Draw(img)
    tower(d, outline=(90, 60, 30), fill=(200, 150, 96), shade=(160, 112, 66), steps=7, outline_w=0)
    # figuras de papel: silhueta sem contorno de tinta, com sombra
    for row, (y, s) in enumerate([(H * 0.93, 0.9), (H * 0.87, 0.75)]):
        for i in range(9 if row == 0 else 7):
            cx = 40 + i * (W - 80) / 8 + rnd.randint(-10, 10)
            robe = ROBE[(i + row) % len(ROBE)]
            skin = SKIN[(i * 3 + row) % len(SKIN)]
            figure(d, cx + 4, y + 6, (60, 40, 30), (60, 40, 30), s, outline=None, pose_arm=0)  # sombra
            figure(d, cx, y, robe, skin, s, outline=None, pose_arm=rnd.choice([0, 1, 2]))
    for x, y, s in [(110, 700, "?"), (420, 640, "~"), (250, 560, "#"), (470, 740, "%")]:
        balloon(d, x, y, s, font(26))
    caption(img, "Ninguém se entendia|Um não entendia mais o outro", int(H * 0.16) + 0)
    label(img, "C · papel recortado (camadas)")
    return img


def main():
    imgs = [estilo_a(), estilo_b(), estilo_c()]
    names = ["A_2d_moda_antiga.png", "B_2d_rig.png", "C_papel_recortado.png"]
    for im, n in zip(imgs, names):
        im.save(os.path.join(OUT, n))
    comp = Image.new("RGB", (W * 3 + 40, H), (30, 30, 30))
    for i, im in enumerate(imgs):
        comp.paste(im, (i * (W + 20), 0))
    comp.save(os.path.join(OUT, "comparacao.png"))
    print("ok:", ", ".join(names + ["comparacao.png"]))


if __name__ == "__main__":
    main()
