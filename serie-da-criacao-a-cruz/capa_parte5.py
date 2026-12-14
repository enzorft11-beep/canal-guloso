"""Capa da Parte 5 (A Torre de Babel), 1080x1920, texto dentro da faixa y 240 a 1680."""
import os

from PIL import Image, ImageDraw, ImageFont

import animacao2d_p5
import capa_especial as ce

W, H = 1080, 1920
AQUI = os.path.dirname(os.path.abspath(__file__))


def main():
    # fundo: a torre ao entardecer com a luz descendo até o topo (cena 1 da animação)
    img = animacao2d_p5.cena_0(0.7, 6.2).convert("RGBA")
    grad = Image.new("L", (1, H))
    for y in range(H):
        topo = max(0.0, 1 - abs(y - 480) / 330)
        base = max(0.0, 1 - abs(y - 1420) / 300)
        grad.putpixel((0, y), int(185 * max(topo, base)))
    img.alpha_composite(Image.merge("RGBA", (*[Image.new("L", (W, H), 0)] * 3, grad.resize((W, H)))))
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(ce.INTER, 34)
    selo = "DA CRIAÇÃO À CRUZ  ·  PARTE 5"
    tw = sum(d.textlength(c, font=f) for c in selo) + 6 * (len(selo) - 1)
    d.rounded_rectangle(((W - tw) / 2 - 34, 300, (W + tw) / 2 + 34, 366), radius=33, fill=ce.DOURADO)
    x = (W - tw) / 2
    for c in selo:
        d.text((x, 312), c, font=f, fill=(28, 18, 20))
        x += d.textlength(c, font=f) + 6
    ce.texto(img, 405, "A TORRE", ce.SERIF, 150, ce.CREME, esp=6)
    ce.texto(img, 585, "DE BABEL", ce.SERIF, 128, ce.DOURADO, esp=6)
    ce.texto(img, 1330, "ATÉ O CÉU.", ce.INTER, 96, ce.CREME, esp=2)
    ce.texto(img, 1450, "DEUS DESCEU PARA VER.", ce.INTER, 66, ce.CREME, esp=2)
    ce.texto(img, 1590, "GÊNESIS 11", ce.INTER, 44, ce.DOURADO, esp=12, sombra=False)
    out = os.path.join(AQUI, "capas")
    img.convert("RGB").save(os.path.join(out, "capa_parte5_torre_de_babel.png"), optimize=True)
    img.convert("RGB").crop((0, 240, W, 1680)).resize((540, 720)).save(os.path.join(out, "previa_parte5_na_grade.png"))


main()
