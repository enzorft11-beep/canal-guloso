"""Animação 2D plana da Parte 5 (Torre de Babel, Gênesis 11:1-9), mesmo estilo das Partes 2 a 4.

Color script (a cor acompanha a emoção):
  azul-roxo (a torre, igual ao fim da Parte 4) -> dia claro (a família cresce) -> laranja de fim de tarde
  (a viagem) -> brasa e barro (os tijolos) -> dourado do trabalho, o dia correndo até a noite (a torre sobe)
  -> azul-noite com luz dourada (Deus desce) -> cinza frio (a obra para) -> areia vista de cima (espalhados)
  -> amanhecer dourado (Atos 2) -> noite de estrelas (a promessa a Abrão) -> volta ao azul-roxo (loop).

Linguagem de formas: o povo é o quadrado/retângulo (tijolo, torre, ordem); a luz é sempre redonda e suave.
Deus nunca aparece como personagem: só luz (um feixe que desce até a torre).
Sem violência na tela. Nada do que está aqui afirma o que Gênesis 11 não diz: a Bíblia não diz quem mandou
construir, nem que a torre caiu. Diz que pararam de construir (Gn 11:8).

Camadas de vida (para a imagem nunca ficar parada): pássaros, poeira, faíscas, sombra sob cada pessoa,
sombra de nuvem, vento, raios de luz girando, anéis de luz, planos de detalhe dentro das cenas longas.

Rostos sempre abaixo da faixa da legenda (y virtual 580 a 660), ou acima dela.

render(i, p, t) vem de animacao2d.render(..., ep="parte5").
"""
import math

from animacao2d import (MOODS, PELE_ADAO, VH, VW, Tela, bicho, ceu_e_colinas, chao, ease, mix, passaro,
                        pessoa, seg)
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


# ------------------------------------------------------------------ camadas de vida
def sombra(c, x, y, s, a=70):
    """Sombra no chão sob a pessoa: dá peso e profundidade."""
    c.elip(x, y + 1, 30 * s * 1.15, 6 * s * 1.15, (0, 0, 0, a))


def gente(c, x, y, s, **kw):
    sombra(c, x, y, s)
    return pessoa(c, x, y, s, **kw)


def poeira(c, t, n=24, y0=520, y1=900, cor=(255, 235, 190), a=90, vel=0.2):
    for k in range(n):
        u = (t * vel + k / n) % 1
        x = (k * 73.3 + u * 60) % VW
        y = y0 + (y1 - y0) * ((k * 37) % 100) / 100 - u * 30
        c.circ(x, y, 1.2 + (k % 3) * 0.6, cor + (int(a * (1 - u)),))


def aves(c, t, n, y, cor="#2B2B33", s=0.9, vel=18.0, fase=0.0):
    """Bando de pássaros cruzando o céu."""
    for k in range(n):
        x = ((t * vel + k * 70 + fase * 100) % (VW + 160)) - 80
        passaro(c, x, y + 14 * math.sin(t * 1.3 + k * 1.7) + k * 10, s * (0.8 + 0.1 * (k % 3)), t * 3 + k, cor)


def raios(c, x, y, r, n, t, a, cor=(255, 236, 180)):
    """Raios de luz que giram devagar a partir de um ponto."""
    for k in range(n):
        ang = t * 0.15 + k * 2 * math.pi / n
        w = 0.07
        c.poly([(x, y), (x + r * math.cos(ang - w), y + r * math.sin(ang - w)),
                (x + r * math.cos(ang + w), y + r * math.sin(ang + w))],
               cor + (max(0, int(a * (0.6 + 0.4 * math.sin(t * 1.7 + k)))),))


def anel(c, x, y, r, a, larg=3.0, cor=(255, 240, 200)):
    """Anel de luz que se expande (onda de choque)."""
    if a <= 0 or r <= 0:
        return
    c.linha([(x + r * math.cos(i * math.pi / 20), y + r * math.sin(i * math.pi / 20)) for i in range(41)],
            larg, cor + (int(min(255, a)),))


def faiscas(c, x, y, t, n=10, alt=120.0, cor=(255, 190, 80), vel=0.7):
    for k in range(n):
        u = (t * vel + k / n) % 1
        c.circ(x + math.sin(k * 5.1 + u * 6) * 20 * u, y - u * alt, 1.8 * (1 - u) + 0.6, cor + (int(230 * (1 - u)),))


def sombra_nuvem(c, t, y=800, a=22):
    for k in range(3):
        c.elip((t * (10 + 4 * k) + k * 260) % (VW + 360) - 120, y + k * 46, 150, 22, (0, 0, 0, a))


def _tom(cor, alvo, k, a=255):
    """mistura uma cor #hex com um alvo (r,g,b) e devolve (r,g,b,a)."""
    h = cor.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    return (int(r + (alvo[0] - r) * k), int(g + (alvo[1] - g) * k), int(b + (alvo[2] - b) * k), a)


def sil_cor(c, x, y, s, k, braco=0.0, t=0.0, nevoa=(200, 150, 100), luz=None, esc=0.0):
    """Gente de costas, de longe: roupa e pele de verdade, tingidas pela névoa (k) e escurecidas pela noite (esc);
    luz = cor da luz de contorno que desenha um fio claro nos ombros e na cabeça."""
    pv = POVO[int(abs(x * 0.07 + y * 0.13)) % len(POVO)]
    roupa = _tom(pv["roupa"], nevoa, k)
    roupa = tuple(int(v * (1 - esc)) for v in roupa[:3]) + (255,)
    pele = _tom(pv["pele"], nevoa, k)
    pele = tuple(int(v * (1 - esc)) for v in pele[:3]) + (255,)
    cab = _tom(pv["cabelo"], nevoa, k * 0.8)
    cab = tuple(int(v * (1 - esc * 0.8)) for v in cab[:3]) + (255,)
    resp = math.sin(t * 2) * 1.0 * s
    # pernas
    for sg in (-1, 1):
        c.linha([(x + sg * 10 * s, y - 70 * s), (x + sg * 12 * s, y - 3 * s)], 13 * s, pele)
    # corpo (roupa) e braço parado
    c.poly([(x - 32 * s, y - 138 * s + resp), (x + 32 * s, y - 138 * s + resp),
            (x + 26 * s, y - 62 * s), (x - 26 * s, y - 62 * s)], roupa)
    c.linha([(x - 30 * s, y - 132 * s), (x - 36 * s, y - 80 * s)], 12 * s, pele)
    # braço levantado
    a = math.radians(braco)
    ox, oy = x + 30 * s, y - 132 * s + resp
    ex, ey = ox + math.sin(a) * 40 * s, oy + math.cos(a) * 40 * s
    hx, hy = ex + math.sin(a) * 36 * s, ey + math.cos(a) * 36 * s
    c.linha([(ox, oy), (ex, ey), (hx, hy)], 12 * s, pele)
    # cabeça (cabelo por cima, de costas)
    c.circ(x, y - 158 * s + resp, 20 * s, pele)
    c.circ(x, y - 161 * s + resp, 20 * s, cab)
    if luz:
        c.linha([(x - 32 * s, y - 138 * s + resp), (x + 32 * s, y - 138 * s + resp)], 2.2 * s, luz)
        c.linha([(x - 17 * s, y - 174 * s + resp), (x + 17 * s, y - 174 * s + resp)], 2.2 * s, luz)
    return hx, hy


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
    brilho(c, x, yb - 14 * s, (60 + 6 * math.sin(t * 13)) * s * fogo, (255, 150, 60), int(90 * fogo), 3)
    for k in range(3):
        f = 0.75 + 0.3 * math.sin(t * 10 + k * 2)
        c.poly([(x + (k - 1) * 10 * s - 6 * s, yb), (x + (k - 1) * 10 * s + 6 * s, yb),
                (x + (k - 1) * 8 * s, yb - 24 * f * s * fogo)], (255, 170 - 40 * k, 60, 240))
    for k in range(8):   # fumaça escura
        u = (t * 0.18 + k / 8) % 1
        c.elip(x + 51 * s + math.sin(u * 6 + k) * 8 * s + u * 26 * s, yb - 108 * s - u * 190 * s,
               (9 + 22 * u) * s, (7 + 15 * u) * s, (28, 24, 28, int(170 * (1 - u))))
    faiscas(c, x + 51 * s, yb - 104 * s, t, 9, 150 * s, (255, 170, 70), 0.55)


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
    aves(c, t, 5, 150, "#241A38", 0.8, vel=16)
    sombra_nuvem(c, t, 700, 20)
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
    raios(c, 270, ponta, 260, 9, t, int(46 * k))
    brilho(c, 270, ponta, 64 * (0.4 + 0.6 * k), (255, 232, 170), int(110 * k), 4)
    for i in range(10):
        u = (t * 0.22 + i / 10) % 1
        c.circ(270 + math.sin(u * 7 + i) * 38 * (0.3 + u), ponta + 10 - u * 260 * k, 1.8, (255, 236, 180, int(200 * (1 - u) * k)))
    # pulso de luz quando a luz toca o topo
    onda = seg(p, 0.82, 1.0)
    if 0 < onda < 1:
        anel(c, 270, topo, 20 + 150 * onda, 190 * (1 - onda), 3.5)
    poeira(c, t, 18, 560, 880, (230, 210, 255), 60, 0.12)
    return c.saida()


def cena_1(p, t):   # recapitulação: depois do dilúvio, a família de Noé só crescia (o acampamento enche de gente)
    M = MOODS["dia_claro"]
    c = Tela()
    c.zoom(1 + 0.08 * ease(p), 270, 560)
    ceu_e_colinas(c, M, t)
    aves(c, t, 4, 120, "#3A4A5A", 0.8, vel=13, fase=0.3)
    chao(c, M)
    # a arca pousada no monte, lá no fundo, pequena
    c.poly([(0, 520), (70, 470), (160, 440), (250, 480), (300, 520)], mix(M["col2"], "#000000", 0.18))
    arca(c, 140, 458, 120, 44, 1.0, porta=1.0)
    for k in range(5):    # fumaça de fogueira ao longe
        u = (t * 0.16 + k / 5) % 1
        c.elip(235 + math.sin(u * 5) * 6 + u * 14, 740 - u * 90, 4 + 8 * u, 3 + 5 * u, (200, 200, 205, int(120 * (1 - u))))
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
            gente(c, x, y, s * (0.5 + 0.5 * ease(a)), t=t, bracos=(8, 12 + (k % 3) * 20), expr="calma",
                  fase=k, olhar=(1 if k % 2 else -1, 0), **POVO[q])
    # criança correndo de um lado ao outro: a vida do acampamento
    cx_ = (t * 60) % (VW + 80) - 40
    gente(c, cx_, 870, 0.34, t=t, caminhar=t * 9, bracos=(40, 40), expr="calma", olhar=(1, 0), **POVO[2])
    poeira(c, t, 16, 600, 900, (255, 255, 220), 80, 0.15)
    return c.saida()


def cena_2(p, t):   # a caravana chega a uma planície em Sinar e fica ali; plano de detalhe na estaca
    M = MOODS["sinar"]
    c = Tela()
    fim = ease(seg(p, 0.76, 0.97))                       # plano de detalhe: a câmera vai até a estaca
    zx = 150 + 240 * p
    ax, ay = zx + (410 - zx) * fim, 600 + (820 - 600) * fim
    c.zoom(1 + 0.1 * ease(p) + 1.1 * fim, ax, ay)
    ceu_e_colinas(c, M, t, horizonte=520)
    aves(c, t, 3, 140, "#5A2E2E", 0.8, vel=11, fase=0.6)
    chao(c, M, 520)
    for k in range(10):   # linhas de poeira no horizonte reto
        c.linha([(k * 58, 560 + (k % 3) * 40), (k * 58 + 36, 560 + (k % 3) * 40)], 1.4, (255, 235, 190, 60))
    sombra_nuvem(c, t, 640, 20)
    parou = ease(seg(p, 0.72, 0.9))
    for k in range(10):
        base = -60 + (p * 1.1 + 0.55) * 560 - k * 52
        x = min(base, 60 + k * 44) if p > 0.7 else base
        if x < -60 or x > VW + 60:
            continue
        y = 795 + (k % 3) * 22      # rostos logo abaixo da faixa da legenda (y 580 a 660)
        anda = (1 - parou)
        if anda > 0.3:               # poeira levantada pelos pés
            for j in range(3):
                c.elip(x - 12 - j * 11, y - 2 - j * 2, 5 + j * 2, 3 + j, (230, 205, 150, 80 - 22 * j))
        if k % 3 == 1:
            sombra(c, x, y, 0.9)
            bicho(c, x, y - 4, 0.8, "ovelha", t * 1.2 + k, 1)
        else:
            gente(c, x, y, 0.6, t=t, caminhar=t * 4.5 * anda + k, bracos=(8, 8), expr="calma",
                  fase=k, olhar=(1, 0), **POVO[k % 6])
            c.rect(x - 17, y - 98, x + 10, y - 74, "#8B6A3C")     # trouxa nas costas
    # no fim: uma estaca com pano é fincada no chão, marcando o lugar
    k2 = ease(seg(p, 0.78, 0.98))
    if k2 > 0:
        c.elip(410, 852, 16, 4, (0, 0, 0, 80))
        c.linha([(410, 850), (410, 850 - 110 * k2)], 3, "#4A2F1A")
        c.poly([(410, 742), (410 + 34 * k2, 750 + math.sin(t * 5) * 2), (410, 764)], "#B03A3A")
        brilho(c, 410, 760, 26 * k2, (255, 225, 150), int(60 * k2), 3)
    poeira(c, t, 20, 540, 900, (255, 225, 170), 90, 0.25)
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
    # ar tremendo de calor sobre o forno
    for k in range(5):
        c.linha([(60 + k * 22 + math.sin(t * 5 + k) * 3, 590 - (t * 20 + k * 11) % 60),
                 (66 + k * 22 + math.sin(t * 5 + k + 1) * 3, 570 - (t * 20 + k * 11) % 60)], 1.2, (255, 220, 170, 50))
    # operário moldando um tijolo e outro carregando para o forno
    bate = abs(math.sin(t * 4))
    gente(c, 330, 800, 0.62, t=t, bracos=(30, 100 + 30 * bate), expr="calma", olhar=(-1, 0.5), **POVO[0])
    c.rect(300, 720, 346, 732, "#6B4527")                 # forma de madeira
    tijolo(c, 308, 719 - 6 * bate, 28, 12, TIJOLO)
    if bate < 0.12:                                       # lasca de barro quando o tijolo bate na forma
        for k in range(4):
            c.circ(318 + k * 8, 712 - k % 2 * 5, 1.6, (140, 100, 60, 200))
    u = (t * 0.25) % 1
    gente(c, 250 - 120 * u + 100, 842, 0.5, t=t, caminhar=t * 4, bracos=(60, 60), expr="calma", olhar=(-1, 0), **POVO[1])
    for k in range(3):
        tijolo(c, 218 - 120 * u + 100 + k * 6, 762 - k * 6, 18, 8, TIJOLO2)
    pilha_tijolos(c, 400, 770, 5, 4, 20, 10)
    caldeirao(c, 470, 800, 1.1, t)
    # luz do forno avermelhando quem está perto
    brilho(c, 150, 770, 200, (255, 170, 80), 9, 3)
    poeira(c, t, 16, 600, 900, (255, 200, 140), 100, 0.3)
    return c.saida()


def cena_4(p, t):   # reunião em volta do desenho da torre no chão: "vamos construir uma cidade e uma torre"
    M = MOODS["sinar"]
    c = Tela()
    c.zoom(1 + 0.12 * ease(p), 270, 640)
    ceu_e_colinas(c, M, t, horizonte=500)
    aves(c, t, 3, 130, "#5A2E2E", 0.8, vel=12)
    chao(c, M, 500)
    # a planta da torre riscada na terra
    for k in range(5):
        w = 190 - k * 34
        c.linha([(270 - w / 2, 850 - k * 7), (270 + w / 2, 850 - k * 7), (270 + w / 2 - 6, 820 - k * 7),
                 (270 - w / 2 + 6, 820 - k * 7), (270 - w / 2, 850 - k * 7)], 2.0, "#6E4A2A")
    sobe = ease(seg(p, 0.35, 0.8))
    posicoes = [(70, 815, 0.62, 0), (170, 790, 0.6, 1), (370, 790, 0.6, 2), (470, 815, 0.62, 3)]
    for k, (x, y, s, q) in enumerate(posicoes):
        ang = 30 + 125 * sobe if k in (1, 3) else 12 + 30 * sobe
        gente(c, x, y, s, t=t, bracos=(12, ang), expr="calma", fase=k, olhar=(1 if x < 270 else -1, -0.5), **POVO[q])
    # no ar, o desenho da torre "sobe" em luz: a ideia; poeira dourada sobe até ele
    a = int(150 * sobe)
    topo_i = 480
    for k in range(6):
        w = 120 - k * 16
        c.rect(270 - w / 2, topo_i - k * 18 + 6, 270 + w / 2, topo_i - k * 18 + 22, (255, 232, 170, a))
    if sobe > 0.05:
        faiscas(c, 270, 830, t, 14, 330, (255, 225, 150), 0.5)
        brilho(c, 270, topo_i - 40, 90 * sobe, (255, 232, 170), int(50 * sobe), 3)
        onda = seg(p, 0.7, 0.95)
        if 0 < onda < 1:
            anel(c, 270, topo_i - 40, 30 + 120 * onda, 150 * (1 - onda), 3)
    poeira(c, t, 18, 560, 900, (255, 225, 170), 90, 0.2)
    return c.saida()


def cena_5(p, t):   # "fazer um nome" e "ficar juntos": multidão de mãos dadas, o estandarte sobe
    M = lerp_mood("sinar", "dourado", 0.5)
    c = Tela()
    c.zoom(1 + 0.08 * ease(p), 270, 600)
    ceu_e_colinas(c, M, t, horizonte=480)
    aves(c, t, 4, 120, "#6A3E2A", 0.8, vel=14, fase=0.5)
    chao(c, M, 480)
    torre(c, 270, 600, 210, 4.2, 54, "#B58A5A", rampa=False)
    sub = ease(seg(p, 0.15, 0.85))
    estandarte(c, 330, 600, 330, sub, t)
    # quando a bandeira chega ao alto, explode uma chuva de brilho dourado
    final = seg(p, 0.85, 1.0)
    if final > 0:
        for k in range(30):
            ang = k * 2 * math.pi / 30 + 0.3
            r = 20 + 130 * final * (0.5 + 0.5 * ((k * 37) % 10) / 10)
            c.circ(360 + r * math.cos(ang), 316 + r * math.sin(ang) + 30 * final * final, 2.2 * (1 - final) + 0.6,
                   (255, 225, 150, int(240 * (1 - final))))
        anel(c, 360, 316, 30 + 110 * final, 180 * (1 - final), 3)
    # filas de gente de mãos dadas (de costas), vibrando e erguendo os braços em onda; quanto mais longe, mais névoa
    for fila, (y, s, k, esc) in enumerate(((690, 0.34, 0.55, 0.0), (740, 0.44, 0.3, 0.05), (800, 0.56, 0.0, 0.12))):
        n = 11 - fila * 2
        for q in range(n):
            x = 20 + q * (VW - 40) / (n - 1)
            braco = 20 + 140 * max(0.0, math.sin(t * 3.5 + q * 0.7 - fila)) * (0.35 + 0.65 * sub)
            sil_cor(c, x, y + math.sin(t * 1.5 + q) * 1.5, s, k, braco=braco, t=t + q + fila,
                    nevoa=(214, 150, 96), luz=(255, 228, 160, 200), esc=esc)
        c.linha([(20, y - 84 * s), (VW - 20, y - 84 * s)], 2.2, (120, 76, 52, 200))
    poeira(c, t, 16, 560, 900, (255, 225, 170), 90, 0.2)
    return c.saida()


def cena_6(p, t):   # a torre vai subindo andar por andar; o dia corre do amanhecer à noite (tempo passando)
    pr = ease(p)
    M = dict(lerp_mood("sinar", "dourado", min(1, pr * 1.6)))
    M["sx"], M["sy"] = 40 + 460 * pr, 330 - 240 * math.sin(math.pi * pr)
    c = Tela()
    z = 1.6 - 0.6 * ease(p)
    c.zoom(z, 270, 660)
    ceu_e_colinas(c, M, t, horizonte=520)
    aves(c, t, 3, 110, "#4A3A2A", 0.8, vel=12, fase=0.2)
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
        sil_cor(c, 30 + k * 66, 790 + (k % 2) * 30, 0.42, 0.1, braco=(80 + 60 * abs(math.sin(t * 3 + k))) if k % 2 else 20,
                t=t + k, nevoa=(214, 150, 96), luz=(255, 228, 160, 190), esc=0.1 + 0.45 * seg(p, 0.55, 1.0))
    # fim do dia: o céu vai escurecendo e as primeiras estrelas aparecem
    noite = seg(p, 0.72, 1.0)
    if noite > 0:
        c.rect(0, 0, VW, VH, (20, 24, 60, int(120 * noite)))
        estrelas(c, t, 36, 380, 0.2)
        for k in range(5):   # tochas acesas nos andaimes
            brilho(c, 372 + (k % 2) * 40, 600 - k * 52, 22, (255, 170, 70), int(90 * noite), 2)
    return c.saida()


def cena_7(p, t):   # Deus desce para ver: luz imensa, torre minúscula; os operários param e olham
    M = dict(ceu=["#10142A", "#1C2442", "#33406A", "#6A6E92"], sol="#F4E0B0", sx=270, sy=60)
    c = Tela()
    c.zoom(1.0 + 0.35 * ease(p), 270, 640)
    ceu_faixas(c, M, 0, 640)
    estrelas(c, t, 50, 400, 0.25)
    # nuvens se abrindo ao redor da luz
    ab = ease(seg(p, 0.05, 0.6))
    for k in range(10):
        lado = -1 if k % 2 == 0 else 1
        x = 270 + lado * (70 + 36 * (k // 2) + 110 * ab)
        c.elip(x, 90 + (k // 2) * 50, 90, 32, (28, 34, 60, 235))
    # a luz: um cone enorme vindo do alto até a torre, com raios girando
    k = ease(seg(p, 0.1, 0.8))
    raios(c, 270, 10, 700, 12, t, int(34 * k))
    c.poly([(222, 0), (318, 0), (440, 600), (100, 600)], (255, 214, 130, int(26 + 24 * k)))
    c.poly([(240, 0), (300, 0), (400, 600), (140, 600)], (255, 222, 150, int(44 + 40 * k)))
    c.poly([(255, 0), (285, 0), (330, 600), (210, 600)], (255, 240, 200, int(50 + 70 * k)))
    # poeira de luz subindo dentro do cone
    for m in range(34):
        u = (t * 0.07 + m * 0.0291) % 1
        xm = 270 + (((m * 53) % 100) - 50) * (0.4 + 2.4 * u) * 0.9
        ym = 600 - 560 * u
        c.circ(xm, ym, 1.6 + (m % 3) * 0.7, (255, 236, 170, int(150 * k * min(1, u * 6) * (1 - u * 0.7))))
    brilho(c, 270, 560 - 60 * (1 - k), 120, (255, 240, 190), int(70 * k), 4)
    c.rect(0, 640, VW, VH, "#2A2630")
    c.rect(0, 720, VW, VH, "#1E1B24")
    topo = torre(c, 270, 700, 180, 6.5, 40, mix("#B58A5A", "#2A1A30", 0.4), rampa=False)
    brilho(c, 270, topo, 70, (255, 236, 180), int(60 + 50 * k), 3)
    # onda de luz quando Deus chega
    onda = seg(p, 0.45, 0.8)
    if 0 < onda < 1:
        anel(c, 270, topo + 10, 20 + 330 * onda, 210 * (1 - onda), 4)
        anel(c, 270, topo + 10, 10 + 230 * onda, 150 * (1 - onda), 2.4)
    # pássaros assustados saem voando para o alto e para fora
    for i in range(7):
        u = seg(p, 0.42 + i * 0.012, 1.0)
        if u > 0:
            passaro(c, 200 + i * 20 + (i - 3) * 80 * u, 600 - 420 * u - i * 6, 0.8, t * 5 + i, "#06060C")
    # os operários param e olham para cima
    for k2 in range(9):
        x = 30 + k2 * 60
        sil_cor(c, x, 840 + (k2 % 2) * 26, 0.4, 0.15, braco=(150 if k2 in (2, 6) else 10), t=t + k2,
                nevoa=(40, 40, 80), luz=(255, 226, 150, 150 + int(80 * k)), esc=0.55)
    return c.saida()


def cena_8(p, t):   # um só povo, uma só língua: corrente humana passando tijolos, a torre sobe tijolo a tijolo
    M = MOODS["dourado"]
    c = Tela()
    c.zoom(1 + 0.1 * ease(p), 270, 600)
    ceu_e_colinas(c, M, t, horizonte=470)
    aves(c, t, 4, 130, "#4A3A2A", 0.8, vel=14, fase=0.7)
    chao(c, M, 470)
    topo = torre(c, 400, 740, 190, 4.3 + 1.1 * ease(p), 46, "#B58A5A", rampa=False)
    faiscas(c, 400, topo, t, 8, 50, (255, 225, 150), 0.8)
    brilho(c, 400, topo, 40, (255, 232, 170), 40, 3)
    # rampa baixa com a corrente de pessoas (rostos abaixo da faixa da legenda, y 580 a 660)
    c.poly([(0, 880), (0, 900), (440, 812), (440, 792)], "#6B4527")
    ciclo = (t * 1.1) % 1
    n = 8
    for k in range(n):
        x = 40 + k * 52
        y = 880 - 0.2 * x - 4
        passa = math.sin(ciclo * 2 * math.pi)
        gente(c, x, y, 0.42, t=t, bracos=(60 + 40 * passa, 100 - 40 * passa), expr="calma", fase=0,
              olhar=(1, -0.3), **POVO[k % 6])
    # tijolos viajando de mão em mão (todos no mesmo compasso)
    for j in range(5):
        u = ((t * 0.55) + j / 5) % 1
        px = 56 + u * (n - 1) * 52
        py = 880 - 0.2 * px - 4 - 78
        brilho(c, px, py - 4, 14, (255, 225, 150), 38, 2)
        tijolo(c, px - 8, py, 16, 8, TIJOLO)
    poeira(c, t, 16, 560, 900, (255, 230, 170), 90, 0.25)
    return c.saida()


def cena_9(p, t):   # confusão: no começo se entendem; a luz estala; as palavras viram símbolos que se chocam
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
    tremor = 0.0 if antes else 0.035 * math.sin(t * 11)
    gente(c, 140, 855, 0.85, t=t, bracos=(14, 70 + 40 * mudou + mexe * 0.3), expr=expr_a, olhar=(1, 0),
          inclina=tremor, **POVO[0])
    gente(c, 400, 855, 0.85, t=t, bracos=(70 + 30 * mudou, 14), expr=expr_b, olhar=(-1, 0), fase=1.5,
          inclina=-tremor, **POVO[1])
    if antes:
        pulso = 1 + 0.05 * math.sin(t * 6)
        balao(c, 150, 495, "tri", 1.15 * pulso, 1)
        balao(c, 390, 495, "tri", 1.15 * pulso, -1)
        # no começo as palavras se encontram no meio e combinam (brilho dourado)
        for k in range(5):
            u = (t * 0.6 + k / 5) % 1
            c.circ(150 + 120 * u, 540 + 8 * math.sin(u * 9 + k), 3.2, (255, 225, 150, int(220 * math.sin(u * math.pi))))
            c.circ(390 - 120 * u, 540 + 8 * math.sin(u * 9 + k + 2), 3.2, (255, 225, 150, int(220 * math.sin(u * math.pi))))
    else:
        a = ease(seg(p, 0.5, 0.62))
        balao(c, 140, 495, "ondas", 1.15 * (0.5 + 0.5 * a), 1)
        balao(c, 400, 495, "pontos", 1.15 * (0.5 + 0.5 * a), -1)
        if p > 0.68:
            balao(c, 270, 405, "interroga", 0.9, 1, fundo=(255, 255, 255, 220))
        # símbolos que saem de cada boca, se encontram no meio e se chocam (a língua não casa)
        tipos_e = ["ondas", "tri", "quad", "ondas", "cruzes"]
        tipos_d = ["pontos", "circ", "pontos", "cruzes", "circ"]
        for k in range(5):
            u = (t * 0.7 + k / 5) % 1
            alfa = int(255 * min(1, u * 5) * (1 - max(0, (u - 0.8) / 0.2)))
            y = 520 + 10 * math.sin(u * 8 + k)
            if u < 0.82:
                _glifo(c, 160 + 100 * u, y, tipos_e[k], 1.1, (255, 240, 200, alfa))
                _glifo(c, 380 - 100 * u, y + 14, tipos_d[k], 1.1, (255, 240, 200, alfa))
            else:   # choque: faíscas vermelhas no ponto do encontro
                v = (u - 0.82) / 0.18
                for j in range(6):
                    ang = j * math.pi / 3 + k
                    c.circ(270 + 28 * v * math.cos(ang), y + 28 * v * math.sin(ang), 2.4 * (1 - v) + 0.5,
                           (230, 70, 60, int(230 * (1 - v))))
    # estalo de luz quando a língua muda
    f = seg(p, 0.36, 0.5)
    if 0 < f < 1:
        c.rect(0, 0, VW, VH, (255, 245, 210, int(150 * (1 - f))))
        anel(c, 270, 560, 20 + 300 * f, 220 * (1 - f), 4)
    return c.saida()


def cena_10(p, t):   # a obra parou: andaimes vazios, cestos caídos, silêncio, vento, um corvo, um vulto indo embora
    M = dict(ceu=["#5C6068", "#6C7078", "#80848C", "#989CA4"], sol="#C8CCD2", sx=420, sy=170,
             col1="#6B6E75", col2="#5C5F66", chao="#6E6A62", chao2="#5E5A54", tronco="#35363B", folha="#4B4E54")
    c = Tela()
    c.zoom(1.25 - 0.25 * ease(p), 270, 640)
    ceu_faixas(c, M, 0, 560)
    nuvens_pesadas(c, t, 6, 70, (84, 88, 96, 230))
    c.rect(0, 560, VW, VH, M["chao"])
    c.rect(0, 660, VW, VH, M["chao2"])
    sombra_nuvem(c, t, 700, 26)
    topo = torre(c, 270, 640, 270, 6.4, 54, mix("#B58A5A", "#6A6A70", 0.55), rampa=True)
    andaime(c, 330, 400, 640, topo + 4)
    # um corvo pousado no alto do andaime, olhando a obra parada
    passaro(c, 396, topo + 2, 1.0, 0.0, "#101014")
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
    # vento levantando poeira, e um redemoinho de pó
    for k in range(18):
        u = (t * 0.5 + k / 18) % 1
        c.linha([(u * (VW + 80) - 40, 600 + (k * 43) % 220), (u * (VW + 80) - 4, 604 + (k * 43) % 220)], 1.5, (210, 205, 190, 90))
    for k in range(26):
        ang = t * 5 + k * 0.5
        r = 4 + k * 1.7
        c.circ(150 + r * math.cos(ang) + 12 * math.sin(t * 0.7), 810 - k * 6, 1.6, (200, 190, 170, 120))
    # um vulto sozinho se afastando
    u = ease(seg(p, 0.1, 1.0))
    sil_pessoa(c, 330 - 250 * u, 790, 0.3 * (1 - 0.35 * u), braco=15, t=t * 1.4, cor="#1A1A20")
    return c.saida()


def cena_11(p, t):   # espalhados: a torre vista de cima girando devagar e estradas saindo em todas as direções
    c = Tela()
    z = 1.5 - 0.4 * ease(p)          # nunca abaixo de 1.1, para a areia cobrir a tela inteira
    c.zoom(z, 270, 480)
    c.rect(-60, -60, VW + 60, VH + 60, "#C9A468")
    for k in range(12):
        c.circ((k * 131) % VW, (k * 211) % VH, 40 + (k % 3) * 20, (185, 148, 90, 60))
    cx, cy = 270, 480
    ang0 = 0.5 * ease(p)
    ca, sa = math.cos(ang0), math.sin(ang0)

    def R(x, y):
        dx, dy = x - cx, y - cy
        return (cx + dx * ca - dy * sa, cy + dx * sa + dy * ca)

    dirs = 8
    cores = ["#B03A3A", "#4F7A8A", "#9A5A7A", "#C9A23E", "#5E8A5A", "#7A5A9A", "#E08A3E", "#3A6A9A"]
    for k in range(dirs):
        a = k * 2 * math.pi / dirs + 0.3
        ex, ey = cx + math.cos(a) * 330, cy + math.sin(a) * 470
        c.linha([R(cx, cy), R(ex, ey)], 8, (140, 100, 60, 190))
        # grupo caminhando para fora (cada grupo uma cor), mais longe conforme p, deixando poeira atrás
        for j in range(6):
            u = ease(seg(p, 0.05 + 0.02 * k, 1.0)) * 0.92 - j * 0.035
            if u <= 0.1:
                continue
            gx, gy = R(cx + (ex - cx) * u + math.sin(j * 3 + k) * 7, cy + (ey - cy) * u + math.cos(j * 2 + k) * 7)
            rx, ry = R(cx + (ex - cx) * (u - 0.05), cy + (ey - cy) * (u - 0.05))
            c.circ(rx, ry, 6 + j, (200, 160, 110, 50))
            c.circ(gx, gy + 3, 9, (0, 0, 0, 50))
            c.circ(gx, gy, 8, cores[k])
            c.circ(gx - 2, gy - 2, 3.6, mix(cores[k], "#FFFFFF", 0.45))
    # a torre de cima: quadrados concêntricos (abandonada, no centro), girando junto
    for i, (w, cor) in enumerate(((150, "#8E5535"), (124, "#A06540"), (98, "#B8774A"), (72, "#C98A58"), (46, "#D49C6A"))):
        h2 = w / 2
        quad = [R(cx - h2, cy - h2), R(cx + h2, cy - h2), R(cx + h2, cy + h2), R(cx - h2, cy + h2)]
        c.poly(quad, cor)
        c.linha(quad + [quad[0]], 1.0, (0, 0, 0, 50))
    return c.saida()


def cena_12(p, t):   # Atos 2 (leitura tradicional): chamas sobre cada um, línguas diferentes, mesma mensagem
    M = lerp_mood("frio", "dourado", ease(seg(p, 0, 0.45)))
    c = Tela()
    c.zoom(1 + 0.08 * ease(p), 270, 620)
    ceu_e_colinas(c, M, t, horizonte=480)
    chao(c, M, 480)
    k = ease(seg(p, 0.1, 0.5))
    raios(c, 270, 460, 560, 12, t, int(38 * k))
    feixe(c, 235, 305, 640, 120, 420, int(70 * k), (255, 232, 170))
    brilho(c, 270, 560, 140 * k, (255, 232, 170), int(50 * k), 4)
    glifos = ["tri", "ondas", "pontos", "quad", "circ"]
    # rostos, chamas e balões ficam abaixo da faixa da legenda (y 580 a 660)
    pos = [(70, 885, 0.54), (165, 855, 0.54), (270, 890, 0.56), (375, 855, 0.54), (470, 885, 0.54)]
    for i, (x, y, s) in enumerate(pos):
        gente(c, x, y, s, t=t, bracos=(30 + 60 * k, 30 + 60 * k), expr="espanto" if i % 3 == 0 else "calma",
              fase=i, olhar=(0, -1), **POVO[i % 6])
        ini = 0.3 + i * 0.07
        a = seg(p, ini, ini + 0.15)
        if a > 0:
            topo_y = y - 158 * 1.15 * s - 14
            chama(c, x, topo_y, 0.9 * s * 1.6, t, int(255 * a), i)
            # anel de luz quando a chama acende sobre a pessoa
            acende = seg(p, ini, ini + 0.12)
            if 0 < acende < 1:
                anel(c, x, topo_y - 8, 10 + 60 * acende, 200 * (1 - acende), 2.6)
            by = topo_y - 66 * s * 1.6
            # fio de luz ligando cada língua à mesma mensagem, no centro
            c.linha([(x, by - 8), (270 + (x - 270) * 0.25, 520)], 1.6, (255, 226, 150, int(110 * a)))
            pulso = 1 + 0.07 * math.sin(t * 4 + i)
            balao(c, x, by, glifos[i], 0.8 * (0.6 + 0.4 * a) * pulso, 1,
                  fundo=(255, 236, 180, int(235 * a)), tinta="#8A5A1A")
    brilho(c, 270, 520, 36 * k, (255, 240, 190), int(90 * k), 3)
    poeira(c, t, 20, 560, 900, (255, 235, 180), 110, 0.3)
    return c.saida()


def cena_13(p, t):   # gancho da Parte 6: um homem sem filhos, noite de estrelas, uma estrela cadente e uma luz sobre ele
    M = MOODS["noite"] if "noite" in MOODS else dict(ceu=["#141A2B", "#1B2338", "#242E48", "#2F3B5A"])
    c = Tela()
    c.zoom(1 + 0.18 * ease(p), 270, 520)
    ceu_faixas(c, M, 0, 640)
    estrelas(c, t, 90, 560)
    # estrela cadente atravessando o céu
    u = seg(p, 0.42, 0.62)
    if 0 < u < 1:
        hx, hy = 40 + 330 * u, 60 + 170 * u
        for j in range(8):
            c.circ(hx - j * 11, hy - j * 5.1, 3.2 - j * 0.35, (255, 244, 214, int(230 * (1 - j / 8) * (1 - 0.5 * u))))
    c.rect(0, 640, VW, VH, "#10151F")
    c.poly([(0, 700), (120, 640), (270, 620), (420, 650), (540, 690), (540, 960), (0, 960)], "#0C1019")
    a = ease(seg(p, 0.1, 0.6))
    feixe(c, 240, 300, 870, 200, 340, int(60 * a), (255, 232, 170))
    brilho(c, 270, 800, 110 * a, (255, 232, 170), int(55 * a), 3)
    # tenda pequena ao fundo, acesa por dentro, com fumaça fina
    tenda(c, 90, 760, 92, 60, "#3A3040", luz=0.7)
    for k in range(6):
        v = (t * 0.2 + k / 6) % 1
        c.circ(96 + math.sin(v * 5 + k) * 6, 700 - v * 90, 3 + 7 * v, (180, 180, 195, int(110 * (1 - v))))
    # o homem, de cabelo branco, com o cajado, olhando para o alto (rosto abaixo da legenda)
    gente(c, 270, 860, 0.9, t=t, bracos=(10, 22), expr="calma", olhar=(0, -1), **ABRAO)
    c.linha([(314, 860), (318, 660)], 3.4, "#5A3E24")
    # vaga-lumes
    for k in range(14):
        x = 40 + (k * 83) % 460 + math.sin(t * 0.8 + k) * 14
        y = 700 + (k * 47) % 200 + math.cos(t * 0.6 + k * 1.3) * 10
        c.circ(x, y, 1.8, (255, 240, 150, int(100 + 140 * (0.5 + 0.5 * math.sin(t * 2.4 + k)))))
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
