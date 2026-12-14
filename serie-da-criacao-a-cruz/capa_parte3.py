"""Capa da Parte 3 (Caim e Abel), 1080x1920, texto dentro da faixa y 240 a 1680."""
import os

from PIL import Image, ImageDraw, ImageFont

import animacao2d_p3
import capa_especial as ce

W, H = 1080, 1920
AQUI = os.path.dirname(os.path.abspath(__file__))


def main():
    # fundo: Caim com raiva, a porta escura e a sombra do pecado à espreita (cena 5 da animação)
    img = animacao2d_p3.cena_5(0.95, 6.2).convert("RGBA")
    grad = Image.new("L", (1, H))
    for y in range(H):
        topo = max(0.0, 1 - abs(y - 480) / 330)
        base = max(0.0, 1 - abs(y - 1420) / 300)
        grad.putpixel((0, y), int(185 * max(topo, base)))
    img.alpha_composite(Image.merge("RGBA", (*[Image.new("L", (W, H), 0)] * 3, grad.resize((W, H)))))
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(ce.INTER, 34)
    selo = "DA CRIAÇÃO À CRUZ  ·  PARTE 3"
    tw = sum(d.textlength(c, font=f) for c in selo) + 6 * (len(selo) - 1)
    d.rounded_rectangle(((W - tw) / 2 - 34, 300, (W + tw) / 2 + 34, 366), radius=33, fill=ce.DOURADO)
    x = (W - tw) / 2
    for c in selo:
        d.text((x, 312), c, font=f, fill=(28, 18, 20))
        x += d.textlength(c, font=f) + 6
    ce.texto(img, 405, "CAIM", ce.SERIF, 160, ce.CREME, esp=6)
    ce.texto(img, 585, "E ABEL", ce.SERIF, 160, ce.DOURADO, esp=6)
    ce.texto(img, 1330, "2 IRMÃOS.", ce.INTER, 96, ce.CREME, esp=2)
    ce.texto(img, 1450, "SÓ 1 VOLTOU.", ce.INTER, 96, ce.CREME, esp=2)
    ce.texto(img, 1590, "GÊNESIS 4", ce.INTER, 44, ce.DOURADO, esp=12, sombra=False)
    out = os.path.join(AQUI, "capas")
    img.convert("RGB").save(os.path.join(out, "capa_parte3_caim_e_abel.png"), optimize=True)
    img.convert("RGB").crop((0, 240, W, 1680)).resize((540, 720)).save(os.path.join(out, "previa_parte3_na_grade.png"))


main()
