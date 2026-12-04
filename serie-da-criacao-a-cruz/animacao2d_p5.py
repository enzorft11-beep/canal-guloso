"""Animação 2D plana da Parte 5 (Torre de Babel, Gênesis 11:1-9), mesmo estilo das Partes 2 a 4.

Color script (a cor acompanha a emoção):
  azul-roxo (a torre, igual ao fim da Parte 4) -> dia claro (a família cresce) -> laranja de fim de tarde
  (a viagem) -> brasa e barro (os tijolos) -> dourado do trabalho (a torre sobe) -> azul-noite com luz
  dourada (Deus desce) -> cinza frio (a obra para) -> areia vista de cima (espalhados) -> amanhecer
  dourado (Atos 2) -> noite de estrelas (a promessa a Abrão) -> volta ao azul-roxo (loop).

Linguagem de formas: o povo é o quadrado/retângulo (tijolo, torre, ordem); a luz é sempre redonda e suave.
Deus nunca aparece como personagem: só luz (um feixe que desce até a torre).
Sem violência na tela. Nada do que está aqui afirma o que Gênesis 11 não diz: a Bíblia não diz quem mandou
construir, nem que a torre caiu. Diz que pararam de construir (Gn 11:8).

render(i, p, t) vem de animacao2d.render(..., ep="parte5").
"""
import math

from animacao2d import (MOODS, PELE_ADAO, VH, VW, Tela, bicho, ceu_e_colinas, chao, ease, mix, pessoa, seg)
from animacao2d_p3 import brilho, feixe, lerp_mood, sil_pessoa
from animacao2d_p4 import arca, casa_barro, ceu_faixas, fogueira, nuvens_pesadas

OURO = "#E0B85C"
TIJOLO, TIJOLO2 = "#B8774A", "#8E5535"
BARRO = "#C9A15E"

MOODS["sinar"] = dict(ceu=["#F2B56E", "#F0A064", "#E98B5C", "#D4705A"], sol="#FFE08A", sx=440, sy=330,
                      col1="#C99A66", col2="#B5835A", chao="#C9A468", chao2="#B88F54",
                      tronco="#4E3420", folha="#6B7A3A")
MOODS["dia_claro"] = dict(ceu=["#A8DCF0", "#96D2EC", "#84C8E6", "#74BCE0"], sol="#FFF1B8", sx=430, sy=120,
                          col1="#8CC27E", col2="#6DAA6E", chao="#5C9A55", chao2="#4F8A4A",
                          tronco="#6B4A2B", folha="#2F8F4A")

# povo: mesmos corpos do elenco; só mudam roupa e cabelo. A cor da pele varia entre as pessoas.
POVO = [
    dict(quem="adao", veste="pele", roupa="#B5654A", cabelo="#2A1A10", pele=PELE_ADAO),
    dict(quem="adao", veste="pele", roupa="#4F7A8A", cabelo="#1E1410", pele="#B97A4B"),
    dict(quem="eva", veste="pele", roupa="#9A5A7A", cabelo="#2A1810", pele="#D9996A"),
    dict(quem="adao", veste="pele", roupa="#C9A23E", cabelo="#4A3A2A", pele="#C98A5B"),
    dict(quem="eva", veste="pele", roupa="#5E8A5A", cabelo="#3A2418", pele="#B97A4B"),
    dict(quem="adao", veste="pele", roupa="#7A5A9A", cabelo="#1A120C", pele="#8E5A3C"),
]
ABRAO = dict(quem="adao", veste="pele", roupa="#E6DCC4", cabelo="#E8E8E8", pele=PELE_ADAO)


# ------------------------------------------------------------------ adereços novos
def torre(c, cx, yb, w=200, n=6.0, h=46, cor=TIJOLO, rampa=True, t=0.0):
    """Torre em degraus de tijolo. n = quantidade de andares (pode ser fracionária: o último ainda está subindo).
    Devolve o y do topo."""
    y = yb
    degraus = []
    for i in range(int(math.ceil(n))):
        frac = min(1.0, n - i)
        ww = w * (1 - i * 0.115)
        hh = h * frac
        tom = mix(cor, "#000000", 0.07 * i)
        c.rect(cx - ww / 2, y - hh, cx + ww / 2, y, tom)
        c.rect(cx - ww / 2, y - hh, cx + ww / 2, y - hh + 3, mix(tom, "#FFFFFF", 0.14))
        c.rect(cx + ww / 2 - 10, y - hh, cx + ww / 2, y, mix(tom, "#000000", 0.16))
        for k in range(1, int(hh // 11) + 1):
            yy = y - k * 11
            c.linha([(cx - ww / 2, yy), (cx + ww / 2, yy)], 1.0, (0, 0, 0, 38))
            off = 9 if k % 2 else 0
            xx = cx - ww / 2 + off
            while xx < cx + ww / 2:
                c.linha([(xx, yy), (xx, yy + 11)], 0.8, (0, 0, 0, 26))
                xx += 18
        degraus.append((ww, y, y - hh))
        y -= hh
    if rampa:   # escadaria em zigue-zague subindo os andares
        for i, (ww, yb_i, yt_i) in enumerate(degraus):
            a = cx - ww / 2 + 8
            b = cx + ww / 2 - 14
            if i % 2 == 0:
                c.linha([(a, yb_i - 2), (b, yt_i + 2)], 7, "#5E3E26")
            else:
                c.linha([(b, yb_i - 2), (a, yt_i + 2)], 7, "#5E3E26")
    return y


def andaime(c, x0, x1, ybase, ytopo):
    """Andaime de madeira: postes e travessas."""
    cor = "#6B4527"
    k = max(2, int((x1 - x0) // 30))
    for i in range(k + 1):
        x = x0 + (x1 - x0) * i / k
        c.linha([(x, ybase), (x, ytopo)], 2.2, cor)
    nivel = ybase
    while nivel > ytopo + 6:
        c.linha([(x0, nivel), (x1, nivel)], 2.0, cor)
        for i in range(k):
            xa = x0 + (x1 - x0) * i / k
            xb = x0 + (x1 - x0) * (i + 1) / k
            c.linha([(xa, nivel), (xb, nivel - 26)], 1.4, cor)
        nivel -= 26


def tenda(c, x, yb, w, h, cor, luz=0.0):
    c.poly([(x - w / 2, yb), (x, yb - h), (x + w / 2, yb)], cor)
    c.poly([(x, yb - h), (x + w / 2, yb), (x + w * 0.1, yb)], mix(cor, "#000000", 0.18))
    entrada = mix("#2A1810", "#F0A04A", luz) if luz > 0 else "#1C120C"
    c.poly([(x - w * 0.11, yb), (x, yb - h * 0.55), (x + w * 0.11, yb)], entrada)
    c.linha([(x, yb - h), (x, yb - h - 9)], 2, "#4A2F1A")


def tijolo(c, x, y, w=16, h=8, cor=TIJOLO):
    c.rect(x, y - h, x + w, y, cor)
    c.rect(x, y - h, x + w, y - h + 2, mix(cor, "#FFFFFF", 0.2))
    c.rect(x, y - 2, x + w, y, mix(cor, "#000000", 0.25))


def pilha_tijolos(c, x, yb, cols, rows, w=16, h=8):
    for r in range(rows):
        for k in range(cols - (r % 2)):
            tijolo(c, x + k * (w + 1) + (r % 2) * (w / 2), yb - r * (h + 1), w, h,
                   TIJOLO if (k + r) % 3 else TIJOLO2)


def forno(c, x, yb, s=1.0, t=0.0, fogo=1.0):
    """Forno de tijolos de barro: domo, boca acesa e chaminé soltando fumaça escura."""
    pts = [(x + 74 * s * math.cos(a), yb - 66 * s * math.sin(a)) for a in [i * math.pi / 28 for i in range(29)]]
    c.poly(pts, "#9A6A48")
    for k in range(1, 5):
        r = 1 - k * 0.2
        c.linha([(x + 74 * s * r * math.cos(a), yb - 66 * s * r * math.sin(a))
                 for a in [i * math.pi / 20 for i in range(21)]], 1.2 * s, (0, 0, 0, 40))
    c.rect(x + 40 * s, yb - 98 * s, x + 62 * s, yb - 40 * s, "#8A5A3C")        # chaminé
    c.rect(x + 36 * s, yb - 104 * s, x + 66 * s, yb - 96 * s, "#6E4630")
    boca = [(x + 26 * s * math.cos(a), yb - 30 * s * math.sin(a)) for a in [i * math.pi / 14 for i in range(15)]]
    c.poly(boca, "#1A0E0A")
    brilho(c, x, yb - 14 * s, 60 * s * fogo, (255, 150, 60), int(90 * fogo), 3)
    for k in range(3):
        f = 0.75 + 0.3 * math.sin(t * 10 + k * 2)
        c.poly([(x + (k - 1) * 10 * s - 6 * s, yb), (x + (k - 1) * 10 * s + 6 * s, yb),
                (x + (k - 1) * 8 * s, yb - 24 * f * s * fogo)], (255, 170 - 40 * k, 60, 240))
    for k in range(8):   # fumaça escura
        u = (t * 0.18 + k / 8) % 1
        c.elip(x + 51 * s + math.sin(u * 6 + k) * 8 * s + u * 26 * s, yb - 108 * s - u * 190 * s,
               (9 + 22 * u) * s, (7 + 15 * u) * s, (28, 24, 28, int(170 * (1 - u))))


def caldeirao(c, x, yb, s=1.0, t=0.0):
    """Caldeirão de betume fervendo (preto, com bolhas)."""
    for sg in (-1, 1):
        c.linha([(x + sg * 22 * s, yb - 14 * s), (x + sg * 30 * s, yb)], 4 * s, "#1E1A1C")
    c.elip(x, yb - 26 * s, 38 * s, 26 * s, "#25211F")
    c.elip(x, yb - 40 * s, 38 * s, 10 * s, "#0E0C0D")
    c.elip(x, yb - 40 * s, 32 * s, 7 * s, "#17141A")
    for k in range(4):
        u = (t * 0.8 + k * 0.27) % 1
        c.circ(x + (k - 1.5) * 12 * s, yb - 40 * s - u * 5 * s, (1 + 2.5 * math.sin(u * math.pi)) * s, (70, 66, 72, 230))
    for k in range(5):
        u = (t * 0.25 + k / 5) % 1
        c.elip(x + math.sin(u * 5 + k) * 10 * s, yb - 48 * s - u * 70 * s, (4 + 9 * u) * s, (3 + 6 * u) * s,
               (50, 46, 50, int(150 * (1 - u))))


def estandarte(c, x, yb, h, subida, t, cor="#B03A3A"):
    """Mastro com bandeira (sol dourado). subida 0..1: a bandeira sobe até o alto."""
    c.linha([(x, yb), (x, yb - h)], 3, "#4A2F1A")
    c.circ(x, yb - h - 3, 4, OURO)
    y = yb - 40 - (h - 90) * subida
    pts_t, pts_b = [], []
    for k in range(9):
        u = k / 8
        dy = math.sin(t * 4 + u * 5) * 4 * u
        pts_t.append((x + u * 58, y + dy))
        pts_b.append((x + u * 58, y + 44 + dy))
    c.poly(pts_t + pts_b[::-1], cor)
    cx, cy = x + 28, y + 22 + math.sin(t * 4 + 2.2) * 2
    c.circ(cx, cy, 9, OURO)
    for k in range(8):
        a = k * math.pi / 4
        c.linha([(cx + 12 * math.cos(a), cy + 12 * math.sin(a)), (cx + 17 * math.cos(a), cy + 17 * math.sin(a))], 1.6, OURO)


def _glifo(c, x, y, tipo, s, cor):
    if tipo == "tri":
        c.linha([(x - 9 * s, y + 7 * s), (x, y - 9 * s), (x + 9 * s, y + 7 * s), (x - 9 * s, y + 7 * s)], 2.2 * s, cor)
    elif tipo == "circ":
        c.linha([(x + 9 * s * math.cos(a), y + 9 * s * math.sin(a)) for a in [i * math.pi / 8 for i in range(17)]], 2.2 * s, cor)
    elif tipo == "quad":
        c.linha([(x - 8 * s, y - 8 * s), (x + 8 * s, y - 8 * s), (x + 8 * s, y + 8 * s), (x - 8 * s, y + 8 * s), (x - 8 * s, y - 8 * s)], 2.2 * s, cor)
    elif tipo == "ondas":
        c.linha([(x - 11 * s + k * 2.75 * s, y + math.sin(k * 1.4) * 5 * s) for k in range(9)], 2.4 * s, cor)
    elif tipo == "pontos":
        for dx, dy in ((-6, -5), (6, -5), (0, 6)):
            c.circ(x + dx * s, y + dy * s, 2.6 * s, cor)
    elif tipo == "cruzes":
        c.linha([(x - 8 * s, y - 8 * s), (x + 8 * s, y + 8 * s)], 2.2 * s, cor)
        c.linha([(x + 8 * s, y - 8 * s), (x - 8 * s, y + 8 * s)], 2.2 * s, cor)
    elif tipo == "chama":
        c.poly([(x - 6 * s, y + 8 * s), (x, y - 10 * s), (x + 6 * s, y + 8 * s)], cor)
    elif tipo == "interroga":
        pts = [(x + 6 * s * math.cos(a), y - 4 * s + 6 * s * math.sin(a)) for a in [math.pi + i * math.pi * 1.35 / 8 for i in range(9)]]
        c.linha(pts + [(x, y + 3 * s)], 2.2 * s, cor)
        c.circ(x, y + 9 * s, 1.8 * s, cor)


def balao(c, x, y, glifo, s=1.0, lado=1, fundo=(255, 255, 255, 245), tinta="#2A1A12"):
    """Balão de fala com um símbolo dentro (cada símbolo é uma 'língua')."""
    c.poly([(x - 8 * s * lado, y + 20 * s), (x + 10 * s * lado, y + 20 * s), (x - 16 * s * lado, y + 42 * s)], fundo)
    c.elip(x, y, 36 * s, 27 * s, fundo)
    _glifo(c, x, y, glifo, s, tinta)


def chama(c, x, y, s, t, a=255, fase=0.0):
    f = 1 + 0.12 * math.sin(t * 9 + fase)
    brilho(c, x, y - 8 * s, 30 * s, (255, 190, 90), int(70 * a / 255), 3)
    c.poly([(x - 8 * s, y), (x - 6 * s, y - 14 * s * f), (x, y - 30 * s * f), (x + 6 * s, y - 14 * s * f), (x + 8 * s, y)],
           (240, 120, 40, a))
    c.poly([(x - 4 * s, y), (x, y - 18 * s * f), (x + 4 * s, y)], (255, 215, 90, a))


def estrelas(c, t, n=70, ymax=560, minimo=0.35):
    for k in range(n):
        x = (k * 97.3) % VW
        y = (k * 53.7 + 31) % ymax
        piscar = 0.55 + 0.45 * math.sin(t * (1.2 + (k % 5) * 0.4) + k)
        r = 0.9 + (k % 4) * 0.45
        c.circ(x, y, r, (255, 244, 214, int(255 * (minimo + (1 - minimo) * piscar))))


# ------------------------------------------------------------------ cenas
def cena_0(p, t):   # gancho: a torre ao entardecer azul-roxo (igual ao fim da Parte 4); uma luz desce até o topo
    M = dict(ceu=["#3B3F7A", "#5A4F8E", "#7A5E9A", "#A07BA6"], sol="#F4CF9A", sx=100, sy=300)
    c = Tela()
    c.zoom(1 + 0.22 * ease(p), 270, 470)
    ceu_faixas(c, M, 0, 560)
    c.circ(M["sx"], M["sy"], 34, M["sol"])
    c.rect(0, 560, VW, VH, "#8C7A5A")
    c.rect(0, 640, VW, VH, "#7A6A4E")
    nuvens_pesadas(c, t, 6, 40, (70, 60, 110, 200))
    topo = torre(c, 270, 640, 300, 6, 56, "#B58A5A", rampa=True, t=t)
    # operários minúsculos subindo e descendo a rampa
    for k in range(7):
        u = (t * 0.07 + k / 7) % 1
        sil_pessoa(c, 150 + u * 150, 636 - u * 150, 0.07, t=t + k, cor="#1A1020")
    # a luz desce do alto: o feixe chega ao topo da torre
    k = ease(seg(p, 0.08, 0.85))
    ponta = topo + (0 - topo) * (1 - k) - 2
    c.poly([(262, ponta - 520), (278, ponta - 520), (330, ponta), (210, ponta)], (255, 236, 180, int(78 * k + 20)))
    c.poly([(268, ponta - 520), (272, ponta - 520), (292, ponta), (248, ponta)], (255, 248, 220, int(120 * k)))
    brilho(c, 270, ponta, 64 * (0.4 + 0.6 * k), (255, 232, 170), int(110 * k), 4)
    for i in range(10):
        u = (t * 0.22 + i / 10) % 1
        c.circ(270 + math.sin(u * 7 + i) * 38 * (0.3 + u), ponta + 10 - u * 260 * k, 1.8, (255, 236, 180, int(200 * (1 - u) * k)))
    return c.saida()


def cena_1(p, t):   # recapitulação: depois do dilúvio, a família de Noé só crescia (o acampamento enche de gente)
    M = MOODS["dia_claro"]
    c = Tela()
    c.zoom(1 + 0.08 * ease(p), 270, 560)
    ceu_e_colinas(c, M, t)
    chao(c, M)
    # a arca pousada no monte, lá no fundo, pequena
    c.poly([(0, 520), (70, 470), (160, 440), (250, 480), (300, 520)], mix(M["col2"], "#000000", 0.18))
    arca(c, 140, 458, 120, 44, 1.0, porta=1.0)
    # tendas aparecem aos poucos (a família cresce)
    tendas = [(70, 620, 70, 54, "#C9A27A"), (190, 640, 76, 58, "#B88A5C"), (330, 624, 70, 54, "#D4B48A"),
              (450, 646, 80, 60, "#A97D52"), (120, 700, 86, 64, "#C79B6C"), (270, 712, 92, 68, "#B58A5C"),
              (410, 726, 96, 72, "#CDA878")]
    for k, (x, yb, w, h, cor) in enumerate(tendas):
        a = seg(p, 0.05 + k * 0.1, 0.18 + k * 0.1)
        if a > 0:
            tenda(c, x, yb, w * (0.6 + 0.4 * ease(a)), h * (0.6 + 0.4 * ease(a)), cor, luz=0.0)
    fogueira(c, 235, 770, t, 0.7)
    grupos = [(40, 800, 0.5, 0), (330, 790, 0.52, 1), (470, 806, 0.5, 2), (150, 820, 0.56, 3), (410, 836, 0.58, 4),
              (260, 840, 0.6, 5), (90, 760, 0.44, 1), (500, 760, 0.44, 3)]
    for k, (x, y, s, q) in enumerate(grupos):
        a = seg(p, 0.12 + k * 0.09, 0.3 + k * 0.09)
        if a > 0:
            pessoa(c, x, y, s * (0.5 + 0.5 * ease(a)), t=t, bracos=(8, 12 + (k % 3) * 20), expr="calma",
                   fase=k, olhar=(1 if k % 2 else -1, 0), **POVO[q])
    return c.saida()


def cena_2(p, t):   # a caravana chega a uma planície em Sinar e fica ali (para e finca uma estaca)
    M = MOODS["sinar"]
    c = Tela()
    c.zoom(1 + 0.1 * ease(p), 150 + 240 * p, 600)
    ceu_e_colinas(c, M, t, horizonte=520)
    chao(c, M, 520)
    for k in range(10):   # linhas de poeira no horizonte reto
        c.linha([(k * 58, 560 + (k % 3) * 40), (k * 58 + 36, 560 + (k % 3) * 40)], 1.4, (255, 235, 190, 60))
    parou = ease(seg(p, 0.72, 0.9))
    for k in range(10):
        base = -60 + (p * 1.1 + 0.55) * 560 - k * 52
        x = min(base, 60 + k * 44) if p > 0.7 else base
        if x < -60 or x > VW + 60:
            continue
        y = 700 + (k % 3) * 26
        anda = (1 - parou)
        if k % 3 == 1:
            bicho(c, x, y - 4, 0.8, "ovelha", t * 1.2 + k, 1)
        else:
            pessoa(c, x, y, 0.6, t=t, caminhar=t * 4.5 * anda + k, bracos=(8, 8), expr="calma",
                   fase=k, olhar=(1, 0), **POVO[k % 6])
            c.rect(x - 17, y - 98, x + 10, y - 74, "#8B6A3C")     # trouxa nas costas
    # no fim: uma estaca com pano é fincada no chão, marcando o lugar
    k2 = ease(seg(p, 0.78, 0.98))
    if k2 > 0:
        c.linha([(400, 760), (400, 760 - 90 * k2)], 3, "#4A2F1A")
        c.poly([(400, 672), (400 + 30 * k2, 680), (400, 692)], "#B03A3A")
    return c.saida()


def cena_3(p, t):   # tijolos queimados no forno; betume no lugar da argamassa
    M = lerp_mood("sinar", "tarde", 0.5)
    c = Tela()
    z = 1 + 0.8 * ease(seg(p, 0.5, 0.95))
    c.zoom(z, 150 + 250 * ease(seg(p, 0.5, 0.95)), 700)
    ceu_e_colinas(c, M, t, horizonte=500)
    chao(c, M, 500)
    # tijolos secando em fileiras
    for r in range(3):
        for k in range(9):
            tijolo(c, 250 + k * 28 + r * 6, 640 + r * 22, 22, 10, TIJOLO if (k + r) % 2 else TIJOLO2)
    forno(c, 110, 660, 1.15, t, fogo=0.7 + 0.3 * ease(seg(p, 0, 0.3)))
    # operário moldando um tijolo e outro carregando para o forno
    bate = abs(math.sin(t * 4))
    pessoa(c, 330, 800, 0.62, t=t, bracos=(30, 100 + 30 * bate), expr="calma", olhar=(-1, 0.5), **POVO[0])
    c.rect(300, 720, 346, 732, "#6B4527")                 # forma de madeira
    tijolo(c, 308, 719 - 6 * bate, 28, 12, TIJOLO)
    u = (t * 0.25) % 1
    pessoa(c, 250 - 120 * u + 100, 842, 0.5, t=t, caminhar=t * 4, bracos=(60, 60), expr="calma", olhar=(-1, 0), **POVO[1])
    for k in range(3):
        tijolo(c, 218 - 120 * u + 100 + k * 6, 762 - k * 6, 18, 8, TIJOLO2)
    pilha_tijolos(c, 400, 770, 5, 4, 20, 10)
    caldeirao(c, 470, 800, 1.1, t)
    return c.saida()


def cena_4(p, t):   # reunião em volta do desenho da torre no chão: "vamos construir uma cidade e uma torre"
    M = MOODS["sinar"]
    c = Tela()
    c.zoom(1 + 0.12 * ease(p), 270, 640)
    ceu_e_colinas(c, M, t, horizonte=500)
    chao(c, M, 500)
    # a planta da torre riscada na terra
    for k in range(5):
        w = 190 - k * 34
        c.linha([(270 - w / 2, 800 - k * 7), (270 + w / 2, 800 - k * 7), (270 + w / 2 - 6, 770 - k * 7),
                 (270 - w / 2 + 6, 770 - k * 7), (270 - w / 2, 800 - k * 7)], 2.0, "#6E4A2A")
    sobe = ease(seg(p, 0.35, 0.8))
    posicoes = [(70, 760, 0.62, 0), (170, 736, 0.6, 1), (370, 736, 0.6, 2), (470, 760, 0.62, 3)]
    for k, (x, y, s, q) in enumerate(posicoes):
        ang = 30 + 125 * sobe if k in (1, 3) else 12 + 30 * sobe
        pessoa(c, x, y, s, t=t, bracos=(12, ang), expr="calma", fase=k, olhar=(1 if x < 270 else -1, -0.5), **POVO[q])
    # o líder, no centro de trás, aponta para o alto
    pessoa(c, 270, 700, 0.6, t=t, bracos=(10, 40 + 140 * sobe), expr="calma", olhar=(0, -1), **POVO[3])
    c.linha([(240, 690), (214, 724)], 3, "#4A2F1A")
    # no ar, o desenho da torre "sobe" em luz: a ideia
    a = int(150 * sobe)
    topo_i = 480
    for k in range(6):
        w = 120 - k * 16
        c.rect(270 - w / 2, topo_i - k * 18 + 6, 270 + w / 2, topo_i - k * 18 + 22, (255, 232, 170, a))
    return c.saida()


def cena_5(p, t):   # "fazer um nome" e "ficar juntos": multidão de mãos dadas, o estandarte sobe
    M = lerp_mood("sinar", "dourado", 0.5)
    c = Tela()
    c.zoom(1 + 0.08 * ease(p), 270, 600)
    ceu_e_colinas(c, M, t, horizonte=480)
    chao(c, M, 480)
    torre(c, 270, 600, 210, 4.2, 54, "#B58A5A", rampa=False)
    estandarte(c, 330, 600, 330, ease(seg(p, 0.15, 0.85)), t)
    # filas de gente de mãos dadas
    for fila, (y, s, cor) in enumerate(((690, 0.34, "#3A2A2A"), (740, 0.44, "#2A1E24"), (800, 0.56, "#1A1218"))):
        n = 11 - fila * 2
        for k in range(n):
            x = 20 + k * (VW - 40) / (n - 1)
            sil_pessoa(c, x, y + math.sin(t * 1.5 + k) * 1.5, s, braco=150 if k % 4 == 0 else 20, t=t + k + fila, cor=cor)
        # as mãos se dão: linha ligando um ao outro na altura da cintura
        c.linha([(20, y - 84 * s), (VW - 20, y - 84 * s)], 2.2, cor)
    return c.saida()


def cena_6(p, t):   # a torre vai subindo, andar por andar; todo mundo trabalhando
    M = MOODS["dourado"]
    c = Tela()
    z = 1.6 - 0.6 * ease(p)
    c.zoom(z, 270, 660)
    ceu_e_colinas(c, M, t, horizonte=520)
    chao(c, M, 520)
    n = 3.0 + 4.5 * ease(p)
    topo = torre(c, 270, 660, 250, n, 54, "#B58A5A", rampa=True, t=t)
    andaime(c, 360, 420, 660, max(topo, 300))
    # roldana puxando um cesto de tijolos
    mx = 150
    c.linha([(mx, 660), (mx, topo - 30)], 4, "#4A2F1A")
    c.linha([(mx, topo - 30), (mx + 70, topo - 8)], 3, "#4A2F1A")
    cy = 640 - (640 - topo) * ((t * 0.1) % 1)
    c.linha([(mx + 70, topo - 8), (mx + 70, cy)], 1.4, "#2A1A10")
    c.rect(mx + 56, cy, mx + 84, cy + 18, "#8B6A3C")
    for dx in (60, 70, 78):
        tijolo(c, mx + dx - 4, cy, 12, 6, TIJOLO)
    # fila de operários subindo pela rampa
    for k in range(10):
        u = (t * 0.06 + k / 10) % 1
        sil_pessoa(c, 150 + u * 150, 654 - u * (654 - topo - 10) * 0.95, 0.08, braco=60, t=t + k, cor="#2A1A14")
    # povo no chão
    for k in range(8):
        sil_pessoa(c, 30 + k * 66, 790 + (k % 2) * 30, 0.42, braco=(80 + 60 * abs(math.sin(t * 3 + k))) if k % 2 else 20,
                   t=t + k, cor="#241A18")
    return c.saida()


def cena_7(p, t):   # Deus desce para ver: luz imensa, torre minúscula; os operários param e olham
    M = dict(ceu=["#10142A", "#1C2442", "#33406A", "#6A6E92"], sol="#F4E0B0", sx=270, sy=60)
    c = Tela()
    c.zoom(1.0 + 0.35 * ease(p), 270, 640)
    ceu_faixas(c, M, 0, 640)
    # nuvens se abrindo ao redor da luz
    ab = ease(seg(p, 0.05, 0.6))
    for k in range(10):
        lado = -1 if k % 2 == 0 else 1
        x = 270 + lado * (70 + 36 * (k // 2) + 110 * ab)
        c.elip(x, 90 + (k // 2) * 50, 90, 32, (28, 34, 60, 235))
    # a luz: um cone enorme vindo do alto até a torre
    k = ease(seg(p, 0.1, 0.8))
    c.poly([(240, 0), (300, 0), (400, 600), (140, 600)], (255, 236, 180, int(60 + 50 * k)))
    c.poly([(255, 0), (285, 0), (330, 600), (210, 600)], (255, 246, 214, int(60 + 70 * k)))
    brilho(c, 270, 560 - 60 * (1 - k), 120, (255, 240, 190), int(70 * k), 4)
    c.rect(0, 640, VW, VH, "#2A2630")
    c.rect(0, 720, VW, VH, "#1E1B24")
    topo = torre(c, 270, 700, 180, 6.5, 40, mix("#B58A5A", "#2A1A30", 0.4), rampa=False)
    brilho(c, 270, topo, 70, (255, 236, 180), int(60 + 50 * k), 3)
    # os operários param e olham para cima
    for k2 in range(9):
        x = 30 + k2 * 60
        sil_pessoa(c, x, 840 + (k2 % 2) * 26, 0.4, braco=(150 if k2 in (2, 6) else 10), t=t + k2, cor="#0C0A10")
    return c.saida()


def cena_8(p, t):   # um só povo, uma só língua: corrente humana passando tijolos, tudo no mesmo ritmo
    M = MOODS["dourado"]
    c = Tela()
    c.zoom(1 + 0.1 * ease(p), 270, 600)
    ceu_e_colinas(c, M, t, horizonte=470)
    chao(c, M, 470)
    torre(c, 370, 600, 180, 5, 46, "#B58A5A", rampa=False)
    # rampa diagonal com a corrente de pessoas
    c.poly([(0, 860), (0, 880), (420, 560), (440, 580)], "#6B4527")
    ciclo = (t * 1.1) % 1
    n = 8
    for k in range(n):
        x = 40 + k * 52
        y = 846 - k * 36
        s = 0.42 + 0.0 * k
        passa = math.sin(ciclo * 2 * math.pi)
        pessoa(c, x, y, s, t=t, bracos=(60 + 40 * passa, 100 - 40 * passa), expr="calma", fase=0,
               olhar=(1, -0.3), **POVO[k % 6])
    # tijolos viajando de mão em mão (todos no mesmo compasso)
    for j in range(5):
        u = ((t * 0.55) + j / 5) % 1
        px = 56 + u * (n - 1) * 52
        py = 846 - u * (n - 1) * 36 - 78
        tijolo(c, px - 8, py, 16, 8, TIJOLO)
    return c.saida()


def cena_9(p, t):   # confusão: no começo se entendem; a luz estala; depois cada fala vira um símbolo diferente
    M = lerp_mood("dourado", "frio", ease(seg(p, 0.3, 0.6)))
    c = Tela()
    c.zoom(1.0, 270, 560)
    ceu_e_colinas(c, M, t, horizonte=470)
    chao(c, M, 470)
    torre(c, 270, 560, 170, 4, 44, mix("#B58A5A", "#505868", ease(seg(p, 0.3, 0.6)) * 0.5), rampa=False)
    antes = p < 0.38
    expr_a = "calma" if antes else "duvida"
    expr_b = "calma" if antes else "espanto"
    mudou = ease(seg(p, 0.36, 0.5))
    mexe = 0 if antes else 14 * math.sin(t * 7)
    pessoa(c, 140, 770, 1.0, t=t, bracos=(14, 70 + 40 * mudou + mexe * 0.3), expr=expr_a, olhar=(1, 0), **POVO[0])
    pessoa(c, 400, 770, 1.0, t=t, bracos=(70 + 30 * mudou, 14), expr=expr_b, olhar=(-1, 0), fase=1.5, **POVO[1])
    if antes:
        balao(c, 150, 480, "tri", 1.15, 1)
        balao(c, 390, 480, "tri", 1.15, -1)
    else:
        a = ease(seg(p, 0.5, 0.62))
        balao(c, 140, 480, "ondas", 1.15 * (0.5 + 0.5 * a), 1)
        balao(c, 400, 480, "pontos", 1.15 * (0.5 + 0.5 * a), -1)
        if p > 0.68:
            balao(c, 270, 400, "interroga", 0.9, 1, fundo=(255, 255, 255, 220))
    # estalo de luz quando a língua muda
    f = seg(p, 0.36, 0.5)
    if 0 < f < 1:
        c.rect(0, 0, VW, VH, (255, 245, 210, int(150 * (1 - f))))
    return c.saida()


def cena_10(p, t):   # a obra parou: andaimes vazios, cestos caídos, silêncio, vento, um vulto indo embora
    M = dict(ceu=["#5C6068", "#6C7078", "#80848C", "#989CA4"], sol="#C8CCD2", sx=420, sy=170,
             col1="#6B6E75", col2="#5C5F66", chao="#6E6A62", chao2="#5E5A54", tronco="#35363B", folha="#4B4E54")
    c = Tela()
    c.zoom(1.25 - 0.25 * ease(p), 270, 640)
    ceu_faixas(c, M, 0, 560)
    nuvens_pesadas(c, t, 6, 70, (84, 88, 96, 230))
    c.rect(0, 560, VW, VH, M["chao"])
    c.rect(0, 660, VW, VH, M["chao2"])
    topo = torre(c, 270, 640, 270, 6.4, 54, mix("#B58A5A", "#6A6A70", 0.55), rampa=True)
    andaime(c, 330, 400, 640, topo + 4)
    # roldana parada, cesto pendurado balançando devagar com o vento
    c.linha([(150, 640), (150, topo - 20)], 4, "#4A3A2A")
    c.linha([(150, topo - 20), (220, topo)], 3, "#4A3A2A")
    bal = math.sin(t * 1.2) * 4
    c.linha([(220, topo), (220 + bal, topo + 160)], 1.4, "#2A1A10")
    c.rect(206 + bal, topo + 160, 234 + bal, topo + 178, "#8B6A3C")
    # tijolos e cesto caídos
    for k in range(7):
        tijolo(c, 60 + (k * 53) % 400, 700 + (k * 37) % 80, 18, 9, mix(TIJOLO, "#444444", 0.4))
    c.poly([(380, 760), (430, 748), (440, 780), (390, 790)], "#6A5A3C")
    # vento levantando poeira
    for k in range(18):
        u = (t * 0.5 + k / 18) % 1
        c.linha([(u * (VW + 80) - 40, 600 + (k * 43) % 220), (u * (VW + 80) - 4, 604 + (k * 43) % 220)], 1.5, (210, 205, 190, 90))
    # um vulto sozinho se afastando
    u = ease(seg(p, 0.1, 1.0))
    sil_pessoa(c, 330 - 250 * u, 790, 0.3 * (1 - 0.35 * u), braco=15, t=t * 1.4, cor="#1A1A20")
    return c.saida()


def cena_11(p, t):   # espalhados: a torre vista de cima e estradas saindo em todas as direções
    c = Tela()
    z = 1.5 - 0.4 * ease(p)          # nunca abaixo de 1.1, para a areia cobrir a tela inteira
    c.zoom(z, 270, 480)
    c.rect(-60, -60, VW + 60, VH + 60, "#C9A468")
    for k in range(12):
        c.circ((k * 131) % VW, (k * 211) % VH, 40 + (k % 3) * 20, (185, 148, 90, 60))
    cx, cy = 270, 480
    dirs = 8
    cores = ["#B03A3A", "#4F7A8A", "#9A5A7A", "#C9A23E", "#5E8A5A", "#7A5A9A", "#E08A3E", "#3A6A9A"]
    for k in range(dirs):
        a = k * 2 * math.pi / dirs + 0.3
        ex, ey = cx + math.cos(a) * 330, cy + math.sin(a) * 470
        c.linha([(cx, cy), (ex, ey)], 8, (140, 100, 60, 190))
        # grupo caminhando para fora (cada grupo uma cor), mais longe conforme p
        for j in range(6):
            u = ease(seg(p, 0.05 + 0.02 * k, 1.0)) * 0.92 - j * 0.035
            if u <= 0.1:
                continue
            gx = cx + (ex - cx) * u + math.sin(j * 3 + k) * 7
            gy = cy + (ey - cy) * u + math.cos(j * 2 + k) * 7
            c.circ(gx, gy + 3, 9, (0, 0, 0, 50))
            c.circ(gx, gy, 8, cores[k])
            c.circ(gx - 2, gy - 2, 3.6, mix(cores[k], "#FFFFFF", 0.45))
    # a torre de cima: quadrados concêntricos (abandonada, no centro)
    for i, (w, cor) in enumerate(((150, "#8E5535"), (124, "#A06540"), (98, "#B8774A"), (72, "#C98A58"), (46, "#D49C6A"))):
        c.rect(cx - w / 2, cy - w / 2, cx + w / 2, cy + w / 2, cor)
        c.linha([(cx - w / 2, cy - w / 2), (cx + w / 2, cy - w / 2), (cx + w / 2, cy + w / 2),
                 (cx - w / 2, cy + w / 2), (cx - w / 2, cy - w / 2)], 1.0, (0, 0, 0, 50))
    return c.saida()


def cena_12(p, t):   # Atos 2 (leitura tradicional): chamas sobre cada um, línguas diferentes, mesma mensagem
    M = lerp_mood("frio", "dourado", ease(seg(p, 0, 0.45)))
    c = Tela()
    c.zoom(1 + 0.08 * ease(p), 270, 620)
    ceu_e_colinas(c, M, t, horizonte=480)
    chao(c, M, 480)
    k = ease(seg(p, 0.1, 0.5))
    feixe(c, 235, 305, 640, 120, 420, int(70 * k), (255, 232, 170))
    brilho(c, 270, 560, 140 * k, (255, 232, 170), int(50 * k), 4)
    glifos = ["tri", "ondas", "pontos", "quad", "circ", "cruzes", "tri"]
    pos = [(70, 780, 0.5), (160, 740, 0.52), (250, 790, 0.54), (350, 740, 0.52), (440, 790, 0.52), (110, 700, 0.4), (410, 700, 0.4)]
    for i, (x, y, s) in enumerate(pos):
        pessoa(c, x, y, s, t=t, bracos=(30 + 60 * k, 30 + 60 * k), expr="espanto" if i % 3 == 0 else "calma",
               fase=i, olhar=(0, -1), **POVO[i % 6])
        a = seg(p, 0.3 + i * 0.07, 0.45 + i * 0.07)
        if a > 0:
            topo_y = y - 158 * 1.15 * s - 14
            chama(c, x, topo_y, 0.9 * s * 1.6, t, int(255 * a), i)
            # a mensagem de cada um aparece na língua dele (símbolo diferente), mas todas em dourado
            balao(c, x, topo_y - 66 * s * 1.6, glifos[i], 0.8 * (0.6 + 0.4 * a), 1,
                  fundo=(255, 236, 180, int(235 * a)), tinta="#8A5A1A")
    return c.saida()


def cena_13(p, t):   # gancho da Parte 6: um homem sem filhos, noite de estrelas e uma luz sobre ele
    M = MOODS["noite"] if "noite" in MOODS else dict(ceu=["#141A2B", "#1B2338", "#242E48", "#2F3B5A"])
    c = Tela()
    c.zoom(1 + 0.18 * ease(p), 270, 520)
    ceu_faixas(c, M, 0, 640)
    estrelas(c, t, 90, 560)
    c.rect(0, 640, VW, VH, "#10151F")
    c.poly([(0, 700), (120, 640), (270, 620), (420, 650), (540, 690), (540, 960), (0, 960)], "#0C1019")
    a = ease(seg(p, 0.1, 0.6))
    feixe(c, 240, 300, 740, 200, 340, int(60 * a), (255, 232, 170))
    brilho(c, 270, 700, 110 * a, (255, 232, 170), int(55 * a), 3)
    # tenda pequena ao fundo, acesa por dentro
    tenda(c, 90, 700, 92, 60, "#3A3040", luz=0.7)
    # o homem, de cabelo branco, com o cajado, olhando para o alto
    pessoa(c, 270, 760, 0.95, t=t, bracos=(10, 22), expr="calma", olhar=(0, -1), **ABRAO)
    c.linha([(318, 760), (322, 560)], 3.4, "#5A3E24")
    return c.saida()


def cena_14(p, t):   # loop: volta à torre e à luz que desce
    return cena_0(0.85, t)


CENAS = [cena_0, cena_1, cena_2, cena_3, cena_4, cena_5, cena_6, cena_7, cena_8, cena_9, cena_10, cena_11,
         cena_12, cena_13, cena_14]


if __name__ == "__main__":
    import os
    import sys

    from PIL import Image
    out = sys.argv[1] if len(sys.argv) > 1 else "/tmp/prev5"
    pp = float(sys.argv[2]) if len(sys.argv) > 2 else 0.8
    os.makedirs(out, exist_ok=True)
    cols = 8
    folha = Image.new("RGB", (270 * cols, 480 * 2))
    for i, f in enumerate(CENAS):
        im = f(pp, 5.0 + i).resize((270, 480))
        folha.paste(im, ((i % cols) * 270, (i // cols) * 480))
    folha.save(f"{out}/folha_p{int(pp * 100):02d}.png")
