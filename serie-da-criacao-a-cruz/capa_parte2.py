"""Capa da Parte 2 (Adão e Eva), 1080x1920, texto dentro da faixa y 240 a 1680."""
import os

from PIL import Image, ImageDraw, ImageFont

import capa_especial as ce
import gerar_videos as gv

W, H = 1080, 1920
AQUI = os.path.dirname(os.path.abspath(__file__))


def main():
    img = gv.fundo(("#14221a", "#e0b85c"), 1202).resize((W, H)).convert("RGBA")
    grad = Image.new("L", (1, H))
    for y in range(H):
        topo = max(0.0, 1 - abs(y - 480) / 330)
        base = max(0.0, 1 - abs(y - 1420) / 300)
        grad.putpixel((0, y), int(170 * max(topo, base)))
    img.alpha_composite(Image.merge("RGBA", (*[Image.new("L", (W, H), 0)] * 3, grad.resize((W, H)))))
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(ce.INTER, 34)
    selo = "DA CRIAÇÃO À CRUZ  ·  PARTE 2"
    tw = sum(d.textlength(c, font=f) for c in selo) + 6 * (len(selo) - 1)
    d.rounded_rectangle(((W - tw) / 2 - 34, 300, (W + tw) / 2 + 34, 366), radius=33, fill=ce.DOURADO)
    x = (W - tw) / 2
    for c in selo:
        d.text((x, 312), c, font=f, fill=(20, 34, 26))
        x += d.textlength(c, font=f) + 6
    ce.texto(img, 405, "ADÃO", ce.SERIF, 160, ce.CREME, esp=6)
    ce.texto(img, 585, "E EVA", ce.SERIF, 160, ce.DOURADO, esp=6)
    ce.texto(img, 1330, "DEUS DEU TUDO.", ce.INTER, 84, ce.CREME, esp=2)
    ce.texto(img, 1440, "SÓ PEDIU 1 COISA.", ce.INTER, 84, ce.CREME, esp=2)
    ce.texto(img, 1570, "GÊNESIS 2 E 3", ce.INTER, 44, ce.DOURADO, esp=12, sombra=False)
    out = os.path.join(AQUI, "capas")
    img.convert("RGB").save(os.path.join(out, "capa_parte2_adao_e_eva.png"), optimize=True)
    img.convert("RGB").crop((0, 240, W, 1680)).resize((540, 720)).save(os.path.join(out, "previa_parte2_na_grade.png"))


main()
