"""Amostras v2 (mock-ups) da cena 'confusão de línguas', em 4 direções.

Não é o motor do projeto: é uma imitação, para comparar o clima de cada direção.
Reusa as funções de desenho de gerar_amostras.py e aplica um tratamento de
imagem diferente em cada direção.

Uso: python3 gerar_amostras_v2.py  -> cria D_vetor_referencia.png,
E_aquarela.png, F_livro_ilustrado.png, G_noite_dramatica.png e comparacao_v2.png
"""
import os
import random

from PIL import Image, ImageDraw, ImageFilter, ImageChops

import gerar_amostras as base

W, H = base.W, base.H
OUT = os.path.dirname(os.path.abspath(__file__))


def cena_base(sky_top, sky_bottom, ground_color, sun_color, robe_shift=0):
    """Cena comum às 4 direções: céu em faixas, torre de tijolos, multidão e balões."""
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    # céu em faixas, como na referência
    bands = 9
    for i in range(bands):
        t0 = i / bands
        c = tuple(int(sky_top[k] + (sky_bottom[k] - sky_top[k]) * t0) for k in range(3))
        d.rectangle([0, int(H * 0.72 * t0), W, int(H * 0.72 * (i + 1) / bands) + 1], fill=c)
    d.ellipse([W * 0.5 - 70, H * 0.12, W * 0.5 + 70, H * 0.12 + 140], fill=sun_color)
    d.rectangle([0, int(H * 0.72), W, H], fill=ground_color)
    base.tower(d, outline=(70, 46, 26), fill=(176, 126, 74), shade=(136, 92, 52), steps=7, outline_w=3)
    base.crowd(d, outline=(70, 46, 26))
    for x, y, s in [(110, 700, "?"), (420, 690, "~"), (250, 640, "#"), (470, 720, "%")]:
        base.balloon(d, x, y, s, base.font(26))
    base.caption(img, "Ninguém se entendia|Um não entendia mais o outro", int(H * 0.16))
    return img


def poeira(img, n=160, seed=5, color=(255, 236, 170)):
    d = ImageDraw.Draw(img)
    rnd = random.Random(seed)
    for _ in range(n):
        x, y = rnd.randint(0, W), rnd.randint(0, H)
        r = rnd.randint(1, 3)
        d.ellipse([x, y, x + r, y + r], fill=color)
    return img


def ruido_papel(img, amount=18, seed=9):
    rnd = random.Random(seed)
    noise = Image.new("L", (W, H))
    px = noise.load()
    for y in range(H):
        for x in range(W):
            px[x, y] = 128 + rnd.randint(-amount, amount)
    grain = Image.merge("RGB", (noise, noise, noise))
    return ImageChops.overlay(img, grain)


# ---------- D: vetor plano, mais próximo da referência ----------
def direcao_d():
    img = cena_base((255, 224, 150), (236, 170, 90), (150, 120, 60), (255, 240, 170))
    img = poeira(img, n=220)
    base.label(img, "D · vetor plano")
    return img


# ---------- E: aquarela (manchas suaves, bordas difusas, grão de papel) ----------
def direcao_e():
    img = cena_base((246, 214, 170), (226, 160, 120), (176, 150, 96), (250, 230, 180))
    soft = img.filter(ImageFilter.GaussianBlur(2.2))
    img = Image.blend(img, soft, 0.55)
    img = ruido_papel(img, amount=14)
    base.label(img, "E · aquarela")
    return img


# ---------- F: ilustração de livro bíblico (gouache, cores quentes e chapadas) ----------
def direcao_f():
    img = cena_base((242, 200, 140), (214, 130, 84), (168, 124, 72), (255, 214, 120))
    # menos cores: cada canal em 6 níveis, dá aspecto de gouache/tinta
    img = img.quantize(colors=40, method=Image.Quantize.MEDIANCUT).convert("RGB")
    img = img.filter(ImageFilter.SMOOTH_MORE)
    base.label(img, "F · livro ilustrado")
    return img


# ---------- G: noite dramática (luz de lua, torre em contraluz) ----------
def direcao_g():
    img = cena_base((38, 46, 96), (92, 66, 110), (40, 34, 52), (230, 230, 210))
    # escurece o conjunto e recria a luz só sobre a torre
    dark = Image.new("RGB", (W, H), (10, 14, 40))
    img = Image.blend(img, dark, 0.45)
    glow = Image.new("RGB", (W, H), (0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.polygon([(W / 2 - 70, 0), (W / 2 + 70, 0), (W / 2 + 220, H * 0.72), (W / 2 - 220, H * 0.72)], fill=(60, 50, 30))
    glow = glow.filter(ImageFilter.GaussianBlur(40))
    img = ImageChops.add(img, glow)
    img = poeira(img, n=120, seed=11, color=(210, 200, 255))
    base.label(img, "G · noite dramática")
    return img


def main():
    imgs = [direcao_d(), direcao_e(), direcao_f(), direcao_g()]
    names = ["D_vetor_referencia.png", "E_aquarela.png", "F_livro_ilustrado.png", "G_noite_dramatica.png"]
    for im, n in zip(imgs, names):
        im.save(os.path.join(OUT, n))
    comp = Image.new("RGB", (W * 4 + 60, H), (30, 30, 30))
    for i, im in enumerate(imgs):
        comp.paste(im, (i * (W + 20), 0))
    comp.save(os.path.join(OUT, "comparacao_v2.png"))
    print("ok:", ", ".join(names + ["comparacao_v2.png"]))


if __name__ == "__main__":
    main()
