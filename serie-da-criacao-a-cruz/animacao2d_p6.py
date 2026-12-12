"""Animação 2D plana da Parte 6 (Abrão, Gênesis 12:1-10), mesmo estilo das Partes 2 a 5.

Color script (a cor acompanha a emoção):
  azul-noite com ouro (a promessa, igual ao fim da Parte 5) -> ocre pastel de Harã (o dia a dia, a falta de filhos)
  -> madrugada fria com luz dourada (a ordem) -> violeta e ouro (as três promessas) -> alvorecer rosa e dourado
  (a partida) -> dia claro e verde de Canaã (o carvalho de Siquém) -> dourado quente (a promessa da terra, a virada)
  -> cinza-ocre sem cor (a fome) -> crepúsculo azul-roxo (a pergunta da Parte 7) -> volta à noite de estrelas (loop).

Linguagem de formas: Babel era o quadrado (tijolo igual, torre, ordem). Aqui é a pedra irregular, o altar, o caminho
que não se vê inteiro. A luz de Deus continua redonda e suave. Deus nunca aparece como personagem: só luz.

O que NÃO está na Bíblia e foi feito como imagem (Gn 12): a aparência de Harã, o poço, as crianças ao longe, o formato
do altar (o texto só diz "altar"), a névoa no fim do caminho, a luz sobre a terra, a terra seca e rachada (o texto só
diz "houve fome na terra"). Nada de fogo no altar: o texto não fala de sacrifício em Gn 12:7-8.

Rostos sempre abaixo da faixa da legenda (y virtual 565 a 660), ou acima dela.

render(i, p, t) vem de animacao2d.render(..., ep="parte6").
"""
import math

from animacao2d import (MOODS, PELE_ADAO, VH, VW, Tela, bicho, ceu_e_colinas, chao, ease, mix, passaro,
                        pessoa, seg)
from animacao2d_p3 import brilho, cajado, feixe, lerp_mood, sil_pessoa
from animacao2d_p4 import casa_barro, ceu_faixas, fogueira, nuvens_pesadas
from animacao2d_p5 import (ABRAO, OURO, POVO, anel, aves, estrelas, faiscas, gente, poeira, raios, sil_cor,
                           sombra, sombra_nuvem, tenda, torre)

# ------------------------------------------------------------------ cores e personagens
MOODS["hara"] = dict(ceu=["#F6DDB0", "#F2CF9C", "#EDBE8C", "#E5AD80"], sol="#FFF0C0", sx=410, sy=150,
                     col1="#D2A878", col2="#BE9264", chao="#C9A468", chao2="#B88F54",
                     tronco="#5A3E24", folha="#7A8A4A")
MOODS["madrugada"] = dict(ceu=["#5A6A9A", "#7A7FA8", "#A98FA8", "#E3A98C"], sol="#FFD9A0", sx=130, sy=440,
                          col1="#6A6A92", col2="#55587F", chao="#7A6E58", chao2="#6A5F4C",
                          tronco="#3A2A1C", folha="#4A5A3A")
MOODS["canaa"] = dict(ceu=["#BFE3EE", "#A8D8E8", "#92CCE2", "#7EC0DC"], sol="#FFF3C0", sx=420, sy=110,
                      col1="#7FB27A", col2="#5E9A68", chao="#6DA05A", chao2="#5C8E4C",
                      tronco="#5A3E24", folha="#3F8A4A")
MOODS["seca"] = dict(ceu=["#F3E7C8", "#EEDDB4", "#E8D3A4", "#E0C894"], sol="#FFFFFF", sx=300, sy=150,
                     col1="#C9B27E", col2="#B59E6C", chao="#C2A870", chao2="#B09660",
                     tronco="#4A3A2A", folha="#8A8A5A")
if "noite" not in MOODS:   # a Parte 3 registra a "noite"; garante caso este arquivo rode sozinho
    import animacao2d_p3  # noqa: F401
if "crepusculo" not in MOODS:
    import animacao2d_p4  # noqa: F401

SARAI = dict(quem="eva", veste="pele", roupa="#7A4E6E", cabelo="#2A1810")
LO = dict(quem="adao", veste="pele", roupa="#6E8A52", cabelo="#2A1A10", pele="#B97A4B")
PEDRAS = ["#8A8478", "#7A756A", "#9A9486", "#6F6A60", "#847C6E"]


# ------------------------------------------------------------------ adereços novos
def pedra(c, x, y, w, h, seed, luz=0.0):
    """Pedra irregular (nada de forma igual: o contrário do tijolo de Babel). luz 0..1 acende o topo em dourado."""
    pts = []
    for i in range(9):
        a = 2 * math.pi * i / 9
        r = 1 + 0.16 * math.sin(seed * 3.1 + i * 2.3)
        pts.append((x + math.cos(a) * w / 2 * r, y + math.sin(a) * h / 2 * r))
    cor = PEDRAS[int(seed) % len(PEDRAS)]
    c.poly(pts, cor)
    c.poly([(px, py) for (px, py) in pts[5:9]] + [(x, y - h * 0.1)], mix(cor, "#FFFFFF", 0.14))
    c.poly(pts[0:4] + [(x, y + h * 0.15)], mix(cor, "#000000", 0.2))
    if luz > 0:
        c.poly(pts[5:9] + [(x, y - h * 0.1)], (255, 226, 150, int(110 * luz)))


POS_PEDRAS = [(-60, 0, 46, 26), (-20, 0, 48, 28), (20, 0, 46, 27), (60, 0, 44, 26),
              (-40, -24, 44, 25), (0, -25, 46, 26), (40, -24, 42, 24),
              (-20, -47, 40, 23), (20, -47, 38, 22), (0, -69, 36, 21)]


def altar_pedras(c, x, yb, s=1.0, n=10.0, luz=0.0):
    """Altar de pedras empilhadas. n = quantas pedras já estão no lugar (pode ser fracionária: a última ainda cai)."""
    c.elip(x, yb + 3 * s, 86 * s, 9 * s, (0, 0, 0, 70))
    for i, (dx, dy, w, h) in enumerate(POS_PEDRAS):
        if n >= i + 1:
            pedra(c, x + dx * s, yb - 12 * s + dy * s, w * s, h * s, i + 1, luz)
        elif n > i:
            u = ease(n - i)
            pedra(c, x + dx * s, yb - 12 * s + dy * s - (1 - u) * 110 * s, w * s, h * s, i + 1, luz)


def carvalho(c, x, yb, h, t, copa="#3F7A3A"):
    """Carvalho grande e antigo (o carvalho de Moré): tronco grosso, galhos abertos e copa de muitas folhas."""
    bal = math.sin(t * 0.9) * 2.0
    c.poly([(x - h * 0.10, yb), (x - h * 0.05, yb - h * 0.45), (x + h * 0.05, yb - h * 0.45), (x + h * 0.11, yb)],
           "#4A3322")
    c.poly([(x + h * 0.02, yb), (x + h * 0.05, yb - h * 0.45), (x + h * 0.11, yb)], "#3A281A")
    topo = yb - h * 0.5
    for sg, ang in ((-1, 0.9), (1, 0.8), (-1, 0.4), (1, 0.35)):
        c.linha([(x, topo + h * 0.04), (x + sg * h * ang * 0.32, topo - h * 0.12)], h * 0.04, "#4A3322")
    folhas = [(-0.30, 0.02, 0.19), (0.30, 0.02, 0.19), (0.0, -0.16, 0.25), (-0.16, -0.05, 0.2), (0.16, -0.05, 0.2),
              (-0.38, 0.12, 0.13), (0.38, 0.12, 0.13), (0.0, 0.08, 0.2)]
    for dx, dy, r in folhas:
        c.circ(x + dx * h + bal * (1 - dy), topo + dy * h, r * h, copa)
    for dx, dy, r in ((-0.18, -0.16, 0.08), (0.12, -0.08, 0.07), (0.28, 0.0, 0.06), (-0.3, 0.0, 0.06)):
        c.circ(x + dx * h + bal, topo + dy * h, r * h, mix(copa, "#FFFFFF", 0.16))
    return topo


def trouxa(c, x, yb, w, h, cor="#8B6A3C"):
    c.elip(x, yb + 1, w * 0.6, 4, (0, 0, 0, 60))
    c.poly([(x - w / 2, yb), (x - w * 0.42, yb - h * 0.8), (x - w * 0.1, yb - h), (x + w * 0.3, yb - h * 0.9),
            (x + w / 2, yb)], cor)
    c.poly([(x + w * 0.1, yb), (x + w * 0.3, yb - h * 0.9), (x + w / 2, yb)], mix(cor, "#000000", 0.2))
    c.linha([(x - w * 0.4, yb - h * 0.45), (x + w * 0.45, yb - h * 0.4)], 1.4, mix(cor, "#000000", 0.4))


def casinhas(c, y_base, x0=0, x1=VW, passo=40, cor="#C9A878", luz=0.0, fase=0.0):
    """Fileira de casas de barro com teto plano (a cidade ao longe)."""
    k = 0
    x = x0
    while x < x1:
        w = 26 + (k * 7) % 18
        h = 22 + (k * 11) % 20
        tom = mix(cor, "#000000", 0.06 * (k % 3))
        casa_barro(c, x, y_base, w, h, tom, luz=luz if k % 3 == 0 else 0.0)
        x += w + 6 + (k * 3) % 8
        k += 1


def vento_poeira(c, t, y0=700, y1=900, a=70, vel=60.0, n=22):
    for k in range(n):
        u = (t * vel / 400 + k / n) % 1
        x = (u * (VW + 60) - 30)
        y = y0 + (y1 - y0) * ((k * 37) % 100) / 100
        c.linha([(x, y), (x + 22, y - 2)], 1.2, (255, 235, 195, int(a * (0.4 + 0.6 * math.sin(u * math.pi)))))


# ------------------------------------------------------------------ cenas
def cena_0(p, t):   # gancho: noite de estrelas (continua o fim da Parte 5); a torre apagada ao longe; a luz desce sobre Abrão
    M = MOODS["noite"]
    c = Tela()
    c.zoom(1 + 0.2 * ease(p), 270, 720)
    ceu_faixas(c, M, 0, 640)
    estrelas(c, t, 100, 560)
    c.poly([(0, 640), (0, 604), (90, 580), (200, 612), (330, 590), (450, 616), (540, 594), (540, 640)], "#1B2338")
    torre(c, 74, 628, 62, 5, 12, "#2B2D45", rampa=False)       # Babel, pequena e fria, lá no fundo
    c.rect(0, 640, VW, VH, "#10151F")
    c.poly([(0, 700), (120, 650), (270, 632), (420, 660), (540, 700), (540, 960), (0, 960)], "#0C1019")
    a = ease(seg(p, 0.05, 0.7))
    feixe(c, 238, 302, 880, 190, 350, int(34 + 40 * a), (255, 232, 170))
    brilho(c, 270, 800, 120 * (0.5 + 0.5 * a), (255, 232, 170), int(60 * a + 10), 3)
    tenda(c, 92, 770, 94, 62, "#3A3040", luz=0.7)
    for k in range(6):
        v = (t * 0.2 + k / 6) % 1
        c.circ(100 + math.sin(v * 5 + k) * 6, 706 - v * 92, 3 + 7 * v, (180, 180, 195, int(110 * (1 - v))))
    gente(c, 150, 884, 0.74, t=t, bracos=(8, 10), expr="calma", fase=2, olhar=(1, -0.2), **SARAI)
    gente(c, 270, 872, 0.95, t=t, bracos=(10, 22), expr="calma", olhar=(0, -1), **ABRAO)
    c.linha([(318, 872), (322, 668)], 3.4, "#5A3E24")
    for k in range(14):
        x = 40 + (k * 83) % 460 + math.sin(t * 0.8 + k) * 14
        y = 700 + (k * 47) % 200 + math.cos(t * 0.6 + k * 1.3) * 10
        c.circ(x, y, 1.8, (255, 240, 150, int(100 + 140 * (0.5 + 0.5 * math.sin(t * 2.4 + k)))))
    return c.saida()


def cena_1(p, t):   # Harã: o dia a dia; Sarai olha ao longe as crianças dos outros; Abrão ao lado
    M = MOODS["hara"]
    c = Tela()
    c.zoom(1 + 0.14 * ease(p), 310, 800)
    ceu_e_colinas(c, M, t, horizonte=500)
    aves(c, t, 3, 150, "#6A4A3A", 0.8, vel=10, fase=0.4)
    chao(c, M, 500)
    # a cidade de barro, a muralha e as ameias
    c.rect(0, 468, VW, 508, "#C4A072")
    for x in range(0, VW, 26):
        c.rect(x, 459, x + 15, 468, "#C4A072")
    c.rect(0, 500, VW, 508, "#A88458")
    casinhas(c, 468, 6, VW, 40, "#D2B084", luz=0.5)
    for k in range(4):   # fumaça fina das casas
        for j in range(4):
            u = (t * 0.14 + j / 4 + k * 0.23) % 1
            c.circ(60 + k * 130 + math.sin(u * 5 + k) * 5, 450 - u * 70, 3 + 6 * u, (210, 205, 200, int(95 * (1 - u))))
    # o poço, no primeiro plano à direita
    c.elip(440, 812, 44, 10, (0, 0, 0, 60))
    c.rect(402, 778, 478, 812, "#9A8A70")
    c.elip(440, 778, 38, 10, "#6A5C48")
    c.elip(440, 778, 30, 7, "#2A241C")
    for sg in (-1, 1):
        c.linha([(440 + sg * 34, 780), (440 + sg * 34, 726)], 3.2, "#5A3E24")
    c.linha([(406, 728), (474, 728)], 3.2, "#5A3E24")
    c.linha([(440, 728), (440, 760 + math.sin(t * 1.4) * 3)], 1.2, "#3A2A1A")
    c.poly([(434, 760 + math.sin(t * 1.4) * 3), (446, 760 + math.sin(t * 1.4) * 3), (443, 772), (437, 772)], "#6A4A2A")
    # as ovelhas passam
    for k in range(3):
        x = (t * 18 + k * 64) % (VW + 80) - 40
        bicho(c, x, 635 + (k % 2) * 16, 0.5, "ovelha", t * 1.1 + k, 1)
    # crianças ao longe, brincando (de outras famílias): a ausência dos filhos de Sarai pesa
    for k in range(3):
        sil_cor(c, 330 + k * 34 + math.sin(t * 2.6 + k) * 10, 596 + k * 6, 0.17, 0.35, braco=60 + 50 * math.sin(t * 4 + k),
                t=t + k, nevoa=(230, 190, 140))
    # Abrão e Sarai, lado a lado; Sarai olha as crianças e abaixa os olhos
    gente(c, 195, 868, 0.9, t=t, bracos=(8, 12), expr="calma", fase=0, olhar=(1, 0.2), **ABRAO)
    gente(c, 318, 874, 0.86, t=t, bracos=(8, 14), expr="triste", fase=1.4,
          olhar=(1, -0.3 + 0.6 * ease(seg(p, 0.5, 0.9))), cabeca_baixa=0.5 * ease(seg(p, 0.5, 0.9)), **SARAI)
    poeira(c, t, 16, 560, 900, (255, 235, 190), 70, 0.12)
    return c.saida()


def cena_2(p, t):   # a ordem completa: luz do alto sobre Abrão na madrugada; o caminho de pontos some numa névoa
    M = lerp_mood("madrugada", "dourado", 0.45 * ease(seg(p, 0.45, 1.0)))
    c = Tela()
    c.zoom(1 + 0.4 * ease(p), 270, 840)
    ceu_e_colinas(c, M, t, horizonte=520)
    chao(c, M, 520)
    for k in range(9):   # névoa onde o caminho termina: o destino não aparece (manchas baixas e suaves)
        c.elip(330 + k * 14 + math.sin(t * 0.4 + k) * 6, 520 + (k % 3) * 7, 70 - (k % 3) * 12, 9 + (k % 2) * 4,
               (255, 236, 218, 34))
    n = int(30 * ease(seg(p, 0.18, 0.88)))
    for i in range(n):
        u = i / 30
        x = 270 + 128 * u ** 1.25 + math.sin(u * 7) * 6 * u
        y = 905 - 380 * u
        c.circ(x, y, 4.2 * (1 - u) + 1.1, (255, 226, 150, int(220 * (1 - 0.65 * u))))
    a = ease(seg(p, 0.04, 0.4))
    feixe(c, 238, 302, 900, 190, 350, int(54 * a), (255, 232, 170))
    brilho(c, 270, 800, 110 * a, (255, 232, 170), int(48 * a), 3)
    gente(c, 270, 886, 0.98, t=t, bracos=(10, 12 + 38 * ease(seg(p, 0.55, 1.0))), expr="duvida" if p < 0.55 else "calma",
          olhar=(0.8, -0.3), **ABRAO)
    cajado(c, 318, 888, 0.04, 150)
    for k in range(10):
        u = (t * 0.22 + k / 10) % 1
        c.circ(270 + math.sin(u * 7 + k) * 40 * (0.3 + u), 860 - u * 520 * a, 1.8, (255, 236, 180, int(200 * (1 - u) * a)))
    return c.saida()


def cena_3(p, t):   # as três promessas aparecem no céu: uma nação, um nome, bênção para todas as famílias
    M = lerp_mood("noite", "crepusculo", 0.55)
    c = Tela()
    c.zoom(1 + 0.1 * ease(p), 270, 700)
    ceu_faixas(c, M, 0, 600)
    estrelas(c, t, 55, 330, 0.3)
    c.rect(0, 600, VW, VH, "#121828")
    c.poly([(0, 640), (150, 610), (320, 600), (480, 622), (540, 640), (540, 960), (0, 960)], "#0E1320")
    # 1) uma grande nação: uma pirâmide de pessoas de luz que cresce
    a1 = ease(seg(p, 0.06, 0.34))
    for r in range(4):
        for k in range(r + 1):
            sil_pessoa(c, 105 + (k - r / 2) * 34, 316 + r * 40, 0.14 * (0.4 + 0.6 * a1), t=t + k + r,
                       cor=(255, 226, 150, int(225 * a1)))
    # 2) um nome grande: uma estrela imensa no centro do céu
    a2 = ease(seg(p, 0.34, 0.62))
    if a2 > 0:
        brilho(c, 280, 390, 120 * a2, (255, 236, 180), int(70 * a2), 4)
        for k in range(8):
            ang = k * math.pi / 4 + t * 0.15
            L = (74 if k % 2 == 0 else 46) * a2
            c.poly([(280 + 7 * math.cos(ang + 1.57), 390 + 7 * math.sin(ang + 1.57)),
                    (280 + L * math.cos(ang), 390 + L * math.sin(ang)),
                    (280 + 7 * math.cos(ang - 1.57), 390 + 7 * math.sin(ang - 1.57))], (255, 240, 200, int(240 * a2)))
        c.circ(280, 390, 12 * a2, (255, 250, 225, int(255 * a2)))
    # 3) bênção para todas as famílias: chuva de luz sobre as tendas de várias cores
    a3 = ease(seg(p, 0.62, 0.92))
    for k, (x, cor) in enumerate(((410, "#B88A5C"), (448, "#9A6A8A"), (486, "#6A8AA8"), (426, "#C79B6C"), (468, "#8A9A5A"))):
        tenda(c, x, 596 + (k % 2) * 14, 36, 28, cor, luz=0.4 * a3)
    for k in range(34):
        u = (t * 0.35 + k / 34) % 1
        x = 392 + (k * 23) % 120 + math.sin(u * 6 + k) * 4
        c.circ(x, 400 + u * 190, 1.8, (255, 232, 160, int(220 * a3 * (1 - u * 0.5))))
    # Abrão e Sarai embaixo, olhando para o alto
    gente(c, 222, 884, 0.92, t=t, bracos=(10, 16 + 20 * a2), expr="espanto" if a2 > 0.3 else "calma", olhar=(0, -1), **ABRAO)
    gente(c, 326, 890, 0.85, t=t, bracos=(8, 12), expr="duvida", fase=1, olhar=(0, -1), **SARAI)
    for k in range(10):
        x = 40 + (k * 83) % 460 + math.sin(t * 0.8 + k) * 14
        y = 720 + (k * 47) % 180 + math.cos(t * 0.6 + k * 1.3) * 10
        c.circ(x, y, 1.7, (255, 240, 150, int(90 + 130 * (0.5 + 0.5 * math.sin(t * 2.4 + k)))))
    return c.saida()


def cena_4(p, t):   # a partida: a tenda é desmontada ao amanhecer; Abrão pega o cajado e olha o horizonte
    M = MOODS["madrugada"]
    c = Tela()
    c.zoom(1 + 0.28 * ease(p), 320, 840)
    ceu_e_colinas(c, M, t, horizonte=500)
    brilho(c, M["sx"], 480, 100, (255, 220, 170), 56, 4)
    chao(c, M, 500)
    k = ease(seg(p, 0.08, 0.62))     # a tenda murcha e cai
    sombra(c, 120, 826, 1.9, 60)
    if k < 0.98:
        tenda(c, 120, 824, 130 * (1 - 0.6 * k), 104 * (1 - 0.88 * k), "#C9A27A", luz=0.0)
    c.poly([(70, 826), (120, 826 - 12 * (1 - k)), (170, 826), (150, 832), (90, 832)], mix("#C9A27A", "#000000", 0.12))
    for dx in (-52, 52):    # estacas que ficaram no chão
        c.linha([(120 + dx, 826), (120 + dx, 812)], 2.6, "#4A2F1A")
    trouxa(c, 215, 862, 40, 34)
    trouxa(c, 250, 868, 32, 26, "#7A5A32")
    trouxa(c, 182, 870, 30, 24, "#9A7A4A")
    gente(c, 335, 872, 0.96, t=t, bracos=(8, 8 + 30 * ease(seg(p, 0.55, 0.9))), expr="calma",
          olhar=(1, -0.1), caminhar=0.0, **ABRAO)
    cajado(c, 386, 874, 0.05, 152)
    gente(c, 440, 880, 0.84, t=t, bracos=(8, 10), expr="calma", fase=1.6, olhar=(1, 0), **SARAI)
    trouxa(c, 480, 884, 30, 30, "#8A6A3E")
    aves(c, t, 4, 190, "#4A3A4A", 0.8, vel=14)
    poeira(c, t, 18, 600, 900, (255, 225, 190), 80, 0.2)
    return c.saida()


def cena_5(p, t):   # a caravana sai de Harã ao nascer do sol: Abrão, Sarai, Ló e todos; a cidade fica para trás
    M = lerp_mood("madrugada", "canaa", 0.7 * ease(p))
    c = Tela()
    c.zoom(1.32 - 0.32 * ease(p), 300, 760)
    ceu_e_colinas(c, M, t, horizonte=500)
    brilho(c, 410, 470, 100 + 30 * p, (255, 224, 170), 60, 4)
    raios(c, 410, 470, 380, 9, t, 28)
    chao(c, M, 500)
    # Harã atrás, à esquerda, pequena
    c.rect(0, 470, 200, 502, "#B8956A")
    for x in range(0, 200, 22):
        c.rect(x, 462, x + 13, 470, "#B8956A")
    casinhas(c, 470, 4, 200, 36, "#C4A072", luz=0.6)
    sombra_nuvem(c, t, 700, 18)
    # o povo e os rebanhos, em silhueta de contraluz, andando para o sol
    for k in range(13):
        base = -30 + (p * 0.85 + 0.2) * 520 - k * 38
        if base < -50 or base > VW + 60:
            continue
        y = 640 + (k % 4) * 30
        if k % 4 == 2:
            sombra(c, base, y, 0.5)
            bicho(c, base, y - 2, 0.55, "ovelha", t * 1.3 + k, 1)
        else:
            sil_cor(c, base, y, 0.36 + 0.02 * (k % 3), 0.45, braco=20 + 30 * math.sin(t * 3 + k), t=t + k,
                    nevoa=(255, 200, 150), luz=(255, 226, 170, 210), esc=0.15)
    # os três da frente, de costas
    for j, (dx, dado, y, s) in enumerate(((0, ABRAO, 858, 0.74), (-64, SARAI, 866, 0.68), (-116, LO, 864, 0.66))):
        x = 150 + (p * 0.85 + 0.2) * 220 + dx
        gente(c, x, y, s, t=t, caminhar=t * 4.2 + j, bracos=(10, 10), costas=True, fase=j, **dado)
        for q in range(3):
            c.elip(x - 30 - q * 11, y - 2 - q * 2, 5 + q * 2, 3 + q, (230, 205, 150, 80 - 22 * q))
    poeira(c, t, 22, 560, 900, (255, 225, 170), 90, 0.25)
    return c.saida()


def cena_6(p, t):   # estrada: o sol cruza o céu várias vezes (o tempo passa, sem contar dias); a caravana marcha
    u = (p * 4.0) % 1.0
    stops = ["madrugada", "canaa", "tarde", "noite"]
    q = u * 3.0
    i = min(int(q), 2)
    M = lerp_mood(stops[i], stops[i + 1], q - i)
    M["sx"] = 30 + 480 * u
    M["sy"] = 440 - 330 * math.sin(math.pi * u)
    c = Tela()
    c.zoom(1 + 0.1 * ease(p), 270, 700)
    ceu_e_colinas(c, M, t, horizonte=520)
    if u > 0.8 or u < 0.06:
        estrelas(c, t, 40, 380, 0.25)
    # colinas em três camadas, andando para trás (o chão corre)
    for camada, (cor, amp, f, y0, v) in enumerate(((mix(M["col1"], "#000000", 0.05), 22, 0.016, 520, 0.7),
                                                   (M["col2"], 30, 0.012, 548, 0.0),
                                                   (mix(M["chao"], "#000000", 0.12), 16, 0.03, 580, 1.9))):
        pts = [(0, 700)]
        for x in range(0, VW + 10, 10):
            pts.append((x, y0 + amp * math.sin((x + p * 700 * (camada + 1)) * f + v)))
        pts.append((VW, 700))
        c.poly(pts, cor)
    chao(c, M, 640)
    c.rect(0, 640, VW, 650, mix(M["chao"], "#000000", 0.1))
    for k in range(10):   # faixas de poeira correndo
        x = (k * 61 - p * 900) % (VW + 60) - 30
        c.linha([(x, 700 + (k % 4) * 46), (x + 34, 700 + (k % 4) * 46)], 1.4, (255, 235, 190, 60))
    esc = 0.55 if (u > 0.85 or u < 0.05) else 0.1
    for k in range(12):   # a caravana, marchando sem sair do lugar
        x = 70 + k * 32
        y = 790 + (k % 3) * 24
        if k % 4 == 2:
            sombra(c, x, y, 0.55)
            bicho(c, x, y - 2, 0.6, "ovelha", t * 1.5 + k, 1)
        else:
            sombra(c, x, y, 0.44, 90)
            sil_cor(c, x, y, 0.4, 0.3, braco=15 + 30 * math.sin(t * 3 + k), t=t * 1.3 + k, esc=esc)
    poeira(c, t, 20, 600, 900, (255, 225, 170), 80, 0.3)
    return c.saida()


def cena_7(p, t):   # Siquém: o carvalho de Moré; os cananeus já estão lá; Abrão e a caravana chegam e hesitam
    M = MOODS["canaa"]
    c = Tela()
    c.zoom(1 + 0.12 * ease(p), 230, 700)
    ceu_e_colinas(c, M, t, horizonte=480)
    aves(c, t, 3, 130, "#3A4A5A", 0.8, vel=12, fase=0.2)
    chao(c, M, 480)
    # os moradores da terra, ao fundo à direita: tendas e casas de barro, fogueira, gente
    for x, w, h, cor in ((380, 70, 54, "#A8825A"), (452, 66, 50, "#B68E62"), (410, 80, 58, "#9A744E")):
        tenda(c, x, 560 + (x % 3) * 8, w, h, cor, luz=0.3)
    casinhas(c, 556, 340, 540, 46, "#B89A70")
    fogueira(c, 440, 600, t, 0.55)
    for k in range(4):
        u = (t * 0.16 + k / 4) % 1
        c.circ(440 + math.sin(u * 5 + k) * 6, 584 - u * 66, 3 + 6 * u, (200, 196, 196, int(110 * (1 - u))))
    for k, (x, y) in enumerate(((365, 612), (405, 620), (470, 618))):
        gente(c, x, y, 0.3, t=t, bracos=(8, 12), expr="calma", fase=k, olhar=(-1, 0), **POVO[(k + 2) % 6])
    # o carvalho grande, no meio
    carvalho(c, 190, 700, 430, t)
    # a caravana chega pela esquerda e para
    chega = ease(seg(p, 0.05, 0.6))
    for k in range(5):
        x = -80 + chega * (140 + k * 28) - 30 * k
        y = 860 + (k % 2) * 20
        if k % 3 == 2:
            sombra(c, x, y, 0.5)
            bicho(c, x, y - 2, 0.6, "ovelha", t * 1.2 + k, 1)
        else:
            sil_cor(c, x, y, 0.5, 0.2, braco=10 + 20 * math.sin(t * 2.5 + k), t=t + k, nevoa=(160, 200, 190))
    gente(c, 120 + 100 * chega, 880, 0.9, t=t, caminhar=t * 3.4 * (1 - seg(p, 0.55, 0.65)), bracos=(8, 8),
          expr="duvida", olhar=(1, 0), **ABRAO)
    poeira(c, t, 16, 560, 900, (255, 250, 220), 70, 0.12)
    return c.saida()


def cena_8(p, t):   # a promessa da terra: uma luz dourada atravessa o vale e a cor volta ao mundo
    k = ease(seg(p, 0.1, 0.7))
    M = lerp_mood("canaa", "dourado", 0.55 * k)
    c = Tela()
    c.zoom(1 + 0.16 * ease(p), 270, 780)
    ceu_e_colinas(c, M, t, horizonte=490)
    chao(c, M, 490)
    # a onda de luz que atravessa a terra do horizonte até Abrão
    raios(c, 270, 470, 620, 12, t, int(46 * k))
    brilho(c, 270, 500, 170 * k, (255, 236, 180), int(60 * k), 4)
    for j in range(6):
        yy = 500 + j * 62
        w = (VW + 200) * seg(k, j * 0.06, 0.6 + j * 0.06)
        if w > 0:
            c.elip(270, yy, w / 2, 14 + j * 5, (255, 226, 150, int(60 * (1 - j * 0.1))))
    # o carvalho ao longe, o vale
    carvalho(c, 90, 600, 240, t)
    c.poly([(0, 540), (110, 500), (250, 520), (420, 496), (540, 530), (540, 600), (0, 600)], mix(M["col2"], "#FFFFFF", 0.1))
    # Abrão e Sarai de frente para a luz
    gente(c, 250, 880, 0.96, t=t, bracos=(14, 18 + 36 * k), expr="espanto" if k > 0.3 else "duvida",
          olhar=(0.2, -0.6), **ABRAO)
    gente(c, 370, 888, 0.84, t=t, bracos=(8, 14), expr="calma", fase=1.2, olhar=(-0.4, -0.5), **SARAI)
    for j in range(22):
        u = (t * 0.2 + j / 22) % 1
        c.circ((j * 83) % VW + math.sin(u * 5 + j) * 12, 800 - u * 380 * k, 1.9, (255, 238, 170, int(210 * (1 - u) * k)))
    return c.saida()


def cena_9(p, t):   # detalhe: as mãos empilham as pedras, uma por uma. Nada de tijolo igual: pedra torta.
    c = Tela((22, 18, 16))
    fim = ease(seg(p, 0.0, 1.0))
    c.zoom(1.5 + 0.35 * fim, 270, 790)
    c.rect(0, 0, VW, VH, "#2A241E")
    # fundo desfocado: o carvalho e a luz dourada
    brilho(c, 270, 560, 360, (255, 214, 140), 34, 5)
    carvalho(c, 120, 640, 300, t, copa="#2A3A28")
    c.rect(0, 800, VW, VH, "#3A3126")
    c.rect(0, 850, VW, VH, "#2E271E")
    for j in range(7):
        c.elip(60 + j * 72, 806 + (j % 3) * 6, 26, 5, (0, 0, 0, 50))
    n = 10 * seg(p, 0.04, 0.9)
    altar_pedras(c, 270, 880, 1.45, n, luz=0.5 * seg(p, 0.5, 1.0))
    # a mão que traz a próxima pedra
    i = int(n)
    if i < 10:
        dx, dy, w, h = POS_PEDRAS[i]
        u = n - i
        px, py = 270 + dx * 1.45, 880 - 12 * 1.45 + dy * 1.45 - (1 - ease(u)) * 160
        c.linha([(px + 150, py - 260), (px + 70, py - 90)], 40, "#E6DCC4")                 # a manga da túnica
        c.linha([(px + 70, py - 90), (px + 34, py - 24)], 22, PELE_ADAO)                  # o antebraço
        c.circ(px + 26, py - 14, 15, mix(PELE_ADAO, "#000000", 0.08))                     # a mão
        for fd in (-9, -3, 3, 9):                                                         # os dedos sobre a pedra
            c.linha([(px + 26 + fd * 0.6, py - 20), (px + 24 + fd, py - 4)], 4.2, mix(PELE_ADAO, "#000000", 0.12))
    for k in range(14):
        v = (t * 0.2 + k / 14) % 1
        c.circ(150 + (k * 47) % 260 + math.sin(v * 6 + k) * 8, 860 - v * 300, 1.8, (255, 226, 160, int(190 * (1 - v))))
    poeira(c, t, 18, 700, 900, (255, 226, 170), 80, 0.2)
    return c.saida()


def cena_10(p, t):   # Betel: o segundo altar, no alto da colina ao entardecer; Abrão ora de braços abertos
    M = MOODS["tarde"]
    c = Tela()
    c.zoom(1.25 - 0.25 * ease(p), 270, 700)
    ceu_e_colinas(c, M, t, horizonte=480)
    brilho(c, M["sx"], M["sy"], 120, (255, 200, 130), 60, 4)
    raios(c, M["sx"], M["sy"], 420, 9, t, 26, (255, 214, 150))
    chao(c, M, 480)
    c.poly([(0, 640), (80, 580), (200, 540), (300, 530), (400, 556), (540, 600), (540, 960), (0, 960)],
           mix(M["chao"], "#000000", 0.12))     # a colina de Betel
    c.poly([(0, 760), (140, 700), (330, 690), (540, 740), (540, 960), (0, 960)], mix(M["chao2"], "#000000", 0.2))
    # a tenda e as ovelhas lá embaixo, pequenas
    tenda(c, 90, 770, 74, 56, "#C9A27A", luz=0.5)
    for k in range(3):
        bicho(c, 170 + k * 34, 786 + (k % 2) * 8, 0.42, "ovelha", t + k, 1)
    fogueira(c, 140, 790, t, 0.5)
    # o altar, no alto
    altar_pedras(c, 330, 732, 0.8, 10, luz=0.5)
    gente(c, 262, 744, 0.62, t=t, bracos=(150, 150), expr="calma", olhar=(1, -0.6), **ABRAO)
    aves(c, t, 5, 200, "#4A2A2A", 0.8, vel=12)
    sombra_nuvem(c, t, 800, 20)
    poeira(c, t, 18, 560, 900, (255, 220, 170), 80, 0.2)
    return c.saida()


def cena_11(p, t):   # sempre rumo ao sul: a caravana anda e a terra vai perdendo a cor
    M = lerp_mood("canaa", "seca", ease(seg(p, 0.1, 1.0)))
    c = Tela()
    c.zoom(1.0, 270, 700)
    ceu_e_colinas(c, M, t, horizonte=500)
    for camada, (cor, amp, f, y0, v) in enumerate(((mix(M["col1"], "#000000", 0.05), 20, 0.014, 505, 0.4),
                                                   (M["col2"], 28, 0.011, 540, 1.3))):
        pts = [(0, 700)]
        for x in range(0, VW + 10, 10):
            pts.append((x, y0 + amp * math.sin((x + p * 420 * (camada + 1)) * f + v)))
        pts.append((VW, 700))
        c.poly(pts, cor)
    chao(c, M, 620)
    verde = 1 - ease(seg(p, 0.1, 1.0))
    for k in range(14):   # tufos de capim que vão secando
        x = (k * 47 - p * 640) % (VW + 40) - 20
        y = 650 + (k * 31) % 90
        cor = mix("#7FB27A", "#B09660", 1 - verde)
        c.linha([(x, y), (x - 3, y - 14)], 1.6, cor)
        c.linha([(x, y), (x + 4, y - 12)], 1.6, cor)
    for j in range(8):   # rastro de pó no chão
        c.linha([(((j * 71) - p * 760) % (VW + 60) - 30, 730 + (j % 3) * 50),
                 (((j * 71) - p * 760) % (VW + 60) + 6, 730 + (j % 3) * 50)], 1.4, (255, 235, 190, 60))
    # a caravana de lado, andando para a direita (sul), maior e mais perto
    for j, (x, dado, y, s) in enumerate(((330, ABRAO, 850, 0.8), (260, SARAI, 858, 0.74), (200, LO, 856, 0.72))):
        gente(c, x, y, s, t=t, caminhar=t * 4.4 + j, bracos=(12 + 10 * math.sin(t * 4.4 + j), 12), expr="calma",
              fase=j, olhar=(1, 0), **dado)
        for q in range(3):
            c.elip(x - 30 - q * 11, y - 2 - q * 2, 5 + q * 2, 3 + q, (230, 205, 150, 80 - 22 * q))
    for j in range(4):
        bicho(c, 110 + j * 34 - 6 * j, 868 + (j % 2) * 10, 0.6, "ovelha", t * 1.4 + j, 1)
    poeira(c, t, 22, 560, 900, (255, 225, 170), 100, 0.35)
    return c.saida()


def cena_12(p, t):   # houve fome na terra: chão rachado, árvore seca, sol branco, silêncio
    M = MOODS["seca"]
    c = Tela()
    c.zoom(1.18 - 0.18 * ease(p), 270, 760)
    ceu_e_colinas(c, M, t, horizonte=470)
    c.circ(M["sx"], M["sy"], 52, (255, 255, 255, 200))
    c.circ(M["sx"], M["sy"], 78, (255, 255, 240, 70))
    chao(c, M, 470)
    # o chão rachado: rachaduras que se abrem com o tempo
    k = ease(seg(p, 0.05, 0.9))
    fendas = [((40, 560), (110, 590), (150, 640), (140, 710)), ((260, 520), (240, 580), (290, 650), (270, 740)),
              ((470, 540), (410, 590), (430, 660), (380, 750)), ((100, 780), (190, 800), (250, 850), (340, 860)),
              ((520, 700), (440, 740), (460, 800), (400, 880)), ((20, 860), (90, 880), (170, 920), (260, 940))]
    for fe in fendas:
        n = max(2, int(len(fe) * k) + 1)
        pts = list(fe[:n])
        c.linha(pts, 2.4, (70, 48, 28, 235))
        c.linha([(x + 2, y + 2) for x, y in pts], 1.0, (255, 235, 195, 90))
    # a árvore seca, sem folha
    c.linha([(98, 640), (100, 560), (96, 500)], 6, "#3A2C20")
    for (x0, y0, x1, y1) in ((100, 560, 60, 520), (100, 540, 140, 500), (97, 520, 70, 480), (98, 510, 128, 470),
                             (60, 520, 40, 510), (140, 500, 160, 504)):
        c.linha([(x0, y0), (x1, y1)], 3.2, "#3A2C20")
    # trigo seco e curvado
    for j in range(16):
        x = 330 + j * 12
        yb = 706 + (j % 3) * 6
        c.linha([(x, yb), (x + 4, yb - 20), (x + 14, yb - 26)], 1.7, "#A8884A")
    # o povo, parado olhando a terra
    gente(c, 230, 880, 0.9, t=t, bracos=(8, 12), expr="triste", olhar=(0.4, 0.9), cabeca_baixa=0.8, **ABRAO)
    gente(c, 340, 886, 0.82, t=t, bracos=(8, 10), expr="triste", fase=1, olhar=(0, 0.8), cabeca_baixa=0.6, **SARAI)
    for j in range(3):
        bicho(c, 400 + j * 34, 872 + (j % 2) * 10, 0.55, "ovelha", 0.3, 1)
    for j in range(5):   # ar tremendo de calor
        c.linha([(60 + j * 96 + math.sin(t * 3 + j) * 5, 700 - (t * 18 + j * 13) % 40),
                 (68 + j * 96 + math.sin(t * 3 + j + 1) * 5, 680 - (t * 18 + j * 13) % 40)], 1.2, (255, 250, 230, 60))
    vento_poeira(c, t, 620, 900, 90, 50)
    return c.saida()


def cena_13(p, t):   # gancho da Parte 7: o caminho se divide ao crepúsculo; Abrão no alto, olhando para o sul
    M = lerp_mood("crepusculo", "noite", 0.25)
    c = Tela()
    c.zoom(1 + 0.05 * ease(p), 270, 780 - 80 * ease(p))
    ceu_faixas(c, M, 0, 560)
    c.circ(M["sx"] + 250, 330, 30, (242, 194, 122, 230))
    estrelas(c, t, 36, 280, 0.2)
    c.poly([(0, 560), (140, 520), (300, 540), (440, 510), (540, 540), (540, 960), (0, 960)], "#1E2236")
    c.rect(0, 640, VW, VH, "#161A2B")
    # o caminho que se divide em dois
    # o tronco do caminho sobe pela direita e se divide em dois, bem acima das cabeças (nada sai de trás de Abrão)
    c.poly([(350, 960), (450, 960), (312, 690), (300, 690)], (170, 150, 120, 215))
    c.poly([(300, 694), (312, 694), (176, 580), (150, 552), (140, 556)], (170, 150, 120, 190))
    c.poly([(300, 694), (312, 694), (420, 590), (446, 556), (456, 560)], (170, 150, 120, 190))
    a = ease(seg(p, 0.15, 0.8))
    for i in range(14):   # os dois caminhos acendem em pontos de luz, mas o destino fica na neblina
        u = i / 14
        c.circ(300 - 150 * u, 686 - 128 * u, 2.6 * (1 - u * 0.5), (255, 226, 150, int(220 * a * (1 - 0.6 * u))))
        c.circ(312 + 138 * u, 686 - 128 * u, 2.6 * (1 - u * 0.5), (255, 226, 150, int(220 * a * (1 - 0.6 * u))))
    for k in range(6):
        c.elip(140 + k * 46, 556 + math.sin(t * 0.5 + k) * 3, 70, 12, (200, 190, 220, 40))
    gente(c, 150, 872, 0.9, t=t, bracos=(8, 10), expr="duvida", olhar=(0.6, -0.4), **ABRAO)
    cajado(c, 200, 874, 0.04, 150)
    gente(c, 238, 884, 0.78, t=t, bracos=(8, 10), expr="triste", fase=1.5, olhar=(0.3, -0.2), **SARAI)
    for k in range(10):
        x = 40 + (k * 83) % 460 + math.sin(t * 0.8 + k) * 14
        y = 700 + (k * 47) % 200 + math.cos(t * 0.6 + k * 1.3) * 10
        c.circ(x, y, 1.7, (255, 240, 150, int(80 + 130 * (0.5 + 0.5 * math.sin(t * 2.4 + k)))))
    return c.saida()


def cena_14(p, t):   # loop: volta à noite de estrelas e à luz sobre Abrão
    return cena_0(0.85, t)


CENAS = [cena_0, cena_1, cena_2, cena_3, cena_4, cena_5, cena_6, cena_7, cena_8, cena_9, cena_10, cena_11,
         cena_12, cena_13, cena_14]


if __name__ == "__main__":
    import os
    import sys

    from PIL import Image
    out = sys.argv[1] if len(sys.argv) > 1 else "/tmp/prev6"
    pp = float(sys.argv[2]) if len(sys.argv) > 2 else 0.8
    os.makedirs(out, exist_ok=True)
    cols = 8
    folha = Image.new("RGB", (270 * cols, 480 * 2))
    for i, f in enumerate(CENAS):
        im = f(pp, 5.0 + i).resize((270, 480))
        folha.paste(im, ((i % cols) * 270, (i // cols) * 480))
    folha.save(f"{out}/folha_p{int(pp * 100):02d}.png")
