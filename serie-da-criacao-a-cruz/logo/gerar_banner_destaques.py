#!/usr/bin/env python3
"""Gera o banner do YouTube e as capas dos destaques. Rode depois de gerar_logo.py.
Saídas: banner_youtube.png (2560x1440), destaque_*.png (1080x1920)."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
OURO, CREME = (230, 196, 120), (250, 244, 228)
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
INTER = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
rng = np.random.default_rng(11)


def fundo(w, h, cx, cy, raio):
    y, x = np.mgrid[0:h, 0:w]
    d = np.sqrt((x - cx) ** 2 + (y - cy) ** 2) / raio
    a = np.clip(1 - d, 0, 1) ** 2
    img = np.zeros((h, w, 3)) + np.array((14, 10, 6.0))
    img += a[..., None] * np.array((150, 105, 40.0)) * 0.95
    im = Image.fromarray(np.clip(img, 0, 255).astype("uint8"))
    dr = ImageDraw.Draw(im)
    for _ in range(int(w * h / 9000)):
        px, py = int(rng.integers(0, w)), int(rng.integers(0, h))
        c = int(rng.integers(110, 255))
        dr.ellipse((px, py, px + 2, py + 2), fill=(c, c, int(c * .85)))
    return im


def centro(d, w, y, txt, fonte, cor, esp=0):
    ws = [d.textlength(c, font=fonte) for c in txt]
    x = (w - (sum(ws) + esp * (len(txt) - 1))) / 2
    for c, wd in zip(txt, ws):
        d.text((x, y), c, font=fonte, fill=cor)
        x += wd + esp


def banner():
    W, H = 2560, 1440
    img = fundo(W, H, W / 2, H / 2, 1500)
    icone = Image.open(os.path.join(AQUI, "logo.png")).convert("RGB").crop((250, 250, 830, 830)).resize((380, 380))
    m = Image.new("L", (380, 380), 0)
    ImageDraw.Draw(m).ellipse((0, 0, 379, 379), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(2))
    # tudo dentro da área segura de 1546x423, centrada (x 507..2053, y 508..931)
    img.paste(icone, (560, 530), m)
    d = ImageDraw.Draw(img)
    d.text((1000, 560), "DA CRIAÇÃO À CRUZ", font=ImageFont.truetype(SERIF, 112), fill=CREME)
    d.text((1004, 715), "A BÍBLIA CONTADA EM ORDEM", font=ImageFont.truetype(INTER, 54), fill=OURO)
    d.text((1004, 800), "VÍDEOS CURTOS  ·  GÊNESIS AO CALVÁRIO", font=ImageFont.truetype(INTER, 36), fill=(200, 175, 120))
    img.save(os.path.join(AQUI, "banner_youtube.png"), optimize=True)


def glifo(d, tipo, cx, cy):
    t = 10
    if tipo == "comeca":  # seta de play
        d.polygon([(cx - 90, cy - 140), (cx - 90, cy + 140), (cx + 140, cy)], fill=OURO)
    elif tipo == "criacao":  # planeta simples com anel de luz
        d.ellipse((cx - 150, cy - 150, cx + 150, cy + 150), outline=OURO, width=14)
        d.ellipse((cx - 105, cy - 105, cx + 105, cy + 105), fill=(70, 130, 190))
        d.ellipse((cx - 40, cy - 90, cx + 70, cy + 20), fill=(100, 165, 80))
    elif tipo == "serie":  # número 7
        d.text((cx, cy), "7", font=ImageFont.truetype(SERIF, 380), fill=OURO, anchor="mm")
    elif tipo == "sobre":  # cruz
        d.rectangle((cx - 24, cy - 170, cx + 24, cy + 170), fill=OURO)
        d.rectangle((cx - 120, cy - 90, cx + 120, cy - 42), fill=OURO)


def destaques():
    W, H = 1080, 1920
    itens = [("comeca", "COMEÇA AQUI"), ("criacao", "CRIAÇÃO"), ("serie", "SÉRIE"), ("sobre", "SOBRE")]
    for tipo, nome in itens:
        img = fundo(W, H, W / 2, H / 2, 900)
        d = ImageDraw.Draw(img)
        glifo(d, tipo, W // 2, H // 2 - 40)  # centro da faixa visível (círculo)
        centro(d, W, H // 2 + 250, nome, ImageFont.truetype(INTER, 78), CREME, esp=6)
        img.save(os.path.join(AQUI, f"destaque_{tipo}.png"), optimize=True)
    # prévia em círculos
    pv = Image.new("RGB", (4 * 270, 270), (255, 255, 255))
    for i, (tipo, _) in enumerate(itens):
        im = Image.open(os.path.join(AQUI, f"destaque_{tipo}.png")).crop((0, 420, 1080, 1500)).resize((260, 260))
        m = Image.new("L", (260, 260), 0)
        ImageDraw.Draw(m).ellipse((0, 0, 259, 259), fill=255)
        pv.paste(im, (i * 270 + 5, 5), m)
    pv.save(os.path.join(AQUI, "previa_destaques.png"))


if __name__ == "__main__":
    banner()
    destaques()
