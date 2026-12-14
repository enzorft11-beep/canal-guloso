"""Capa do Especial Os 7 Dias da Criação (1080x1920).

Todo o texto fica dentro da faixa que a grade do perfil mostra (y 240 a 1680).
Gera também a prévia de como a capa aparece na grade (recorte 3:4).
"""
import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

import criacao

W, H = 1080, 1920
AQUI = os.path.dirname(os.path.abspath(__file__))
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
INTER = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
DOURADO = (232, 198, 122)
CREME = (250, 244, 228)


def texto(img, y, txt, fonte, tam, cor, esp=0, max_w=940, sombra=True):
    d = ImageDraw.Draw(img)
    while True:
        f = ImageFont.truetype(fonte, tam)
        larg = sum(d.textlength(c, font=f) for c in txt) + esp * (len(txt) - 1)
        if larg <= max_w or tam < 30:
            break
        tam -= 4
    camada = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dc = ImageDraw.Draw(camada)
    x = (W - larg) / 2
    for c in txt:
        dc.text((x, y), c, font=f, fill=cor + (255,), stroke_width=4, stroke_fill=(0, 0, 0, 255))
        x += d.textlength(c, font=f) + esp
    if sombra:
        s = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        s.putalpha(camada.getchannel("A").filter(ImageFilter.GaussianBlur(14)).point(lambda v: int(v * 0.85)))
        img.alpha_composite(s, (0, 10))
    img.alpha_composite(camada)
    return f.getbbox(txt)[3] - f.getbbox(txt)[1]


def main(saida):
    os.makedirs(saida, exist_ok=True)
    # planeta pronto, na luz dourada do 7º dia (mesmo visual do fim do vídeo)
    img = criacao.render_planeta(5.0, 12.0, aves=False, dourado=1.0).convert("RGBA")
    # escurece topo e base para o texto aparecer
    grad = Image.new("L", (1, H))
    for y in range(H):
        topo = max(0.0, 1 - abs(y - 480) / 330)
        base = max(0.0, 1 - abs(y - 1420) / 300)
        grad.putpixel((0, y), int(170 * max(topo, base)))
    img.alpha_composite(Image.merge("RGBA", (*[Image.new("L", (W, H), 0)] * 3, grad.resize((W, H)))))

    # selo da série
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(INTER, 34)
    selo = "DA CRIAÇÃO À CRUZ"
    tw = sum(d.textlength(c, font=f) for c in selo) + 8 * (len(selo) - 1)
    d.rounded_rectangle(((W - tw) / 2 - 34, 300, (W + tw) / 2 + 34, 366), radius=33, fill=DOURADO)
    x = (W - tw) / 2
    for c in selo:
        d.text((x, 312), c, font=f, fill=(11, 20, 36))
        x += d.textlength(c, font=f) + 8

    texto(img, 405, "OS 7 DIAS", SERIF, 150, CREME, esp=6)
    texto(img, 575, "DA CRIAÇÃO", SERIF, 120, DOURADO, esp=4)
    texto(img, 1330, "COMO O MUNDO", INTER, 92, CREME, esp=2)
    texto(img, 1440, "FOI FEITO", INTER, 92, CREME, esp=2)
    texto(img, 1570, "DIA POR DIA", INTER, 44, DOURADO, esp=12, sombra=False)

    capa = img.convert("RGB")
    caminho = os.path.join(saida, "capa_especial_os_7_dias_da_criacao.png")
    capa.save(caminho, optimize=True)
    capa.crop((0, 240, W, 1680)).resize((540, 720)).save(os.path.join(saida, "previa_na_grade.png"))
    print(caminho)


if __name__ == "__main__":
    main(os.path.join(AQUI, "capas"))
