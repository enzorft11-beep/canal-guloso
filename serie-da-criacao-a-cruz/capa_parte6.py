"""Capa da Parte 6 (Abrão), 1080x1920, texto dentro da faixa y 240 a 1680 (recorte 3:4 da grade do perfil).

Fundo: a cena do caminho de pontos de luz que some na névoa (cena 3 da animação) com Abrão em primeiro plano.
Frase de aplicação em letras grandes (padrão que mais funciona no nicho), no céu, longe do rosto dos personagens.
A capa não repete o título do post: o título tem "75 anos, sem filhos e uma ordem"; a capa mostra "sem saber para onde".
"""
import os

from PIL import Image, ImageDraw, ImageFont

import animacao2d_p6
import capa_especial as ce

W, H = 1080, 1920
AQUI = os.path.dirname(os.path.abspath(__file__))


def main():
    img = animacao2d_p6.cena_2(0.92, 6.2).convert("RGBA")
    grad = Image.new("L", (1, H))
    for y in range(H):
        topo = max(0.0, 1 - abs(y - 560) / 420)
        base = max(0.0, 1 - abs(y - 1700) / 260)
        grad.putpixel((0, y), int(175 * max(topo, base)))
    img.alpha_composite(Image.merge("RGBA", (*[Image.new("L", (W, H), 0)] * 3, grad.resize((W, H)))))
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(ce.INTER, 34)
    selo = "DA CRIAÇÃO À CRUZ  ·  PARTE 6"
    tw = sum(d.textlength(c, font=f) for c in selo) + 6 * (len(selo) - 1)
    d.rounded_rectangle(((W - tw) / 2 - 34, 300, (W + tw) / 2 + 34, 366), radius=33, fill=ce.DOURADO)
    x = (W - tw) / 2
    for c in selo:
        d.text((x, 312), c, font=f, fill=(28, 18, 20))
        x += d.textlength(c, font=f) + 6
    ce.texto(img, 425, "ABRÃO", ce.SERIF, 170, ce.CREME, esp=6)
    ce.texto(img, 620, "SEM SABER", ce.INTER, 112, ce.CREME, esp=2)
    ce.texto(img, 752, "PARA ONDE IR.", ce.INTER, 86, ce.DOURADO, esp=2)
    ce.texto(img, 880, "GÊNESIS 12", ce.INTER, 44, ce.DOURADO, esp=12, sombra=False)
    out = os.path.join(AQUI, "capas")
    img.convert("RGB").save(os.path.join(out, "capa_parte6_abrao_sai_de_hara.png"), optimize=True)
    img.convert("RGB").crop((0, 240, W, 1680)).resize((540, 720)).save(os.path.join(out, "previa_parte6_na_grade.png"))


main()
