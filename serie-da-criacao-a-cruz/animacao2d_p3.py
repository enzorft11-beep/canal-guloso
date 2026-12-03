"""Animação 2D plana da Parte 3 (Caim e Abel), mesmo estilo da Parte 2.

Linguagem de formas:
  Abel: círculo (gentil, ovelhas, túnica clara)   Caim: quadrado (forte, teimoso, túnica vinho)
  O pecado: triângulo (sombra à espreita na porta)

Cor conta a história (color script): dourado e quente (família) -> luz de Deus sobre
Abel -> frio e escuro (raiva) -> vermelho (crime) -> cinza (a pergunta) -> dourado de
novo (a marca de misericórdia e a cruz ao longe).

Sem sangue na tela: o crime é mostrado em silhueta e pelo cajado que cai.

render(i, p, t) vem de animacao2d.render(..., ep="parte3").
"""
import math

from animacao2d import (MOODS, PELE_ADAO, RS, VH, VW, Tela, arvore, bicho, ceu_e_colinas, chao, ease, mix,
                        pessoa, seg)

# ------------------------------------------------------------------ cores e personagens
MOODS["vermelho"] = dict(ceu=["#4A1A24", "#6E2429", "#923431", "#B8503A"], sol="#FF8A5A", sx=270, sy=400,
                         col1="#4A1E26", col2="#3A161D", chao="#2E1418", chao2="#26101A",
                         tronco="#2A1A1E", folha="#3A2428")
MOODS["noite"] = dict(ceu=["#141A2B", "#1B2338", "#242E48", "#2F3B5A"], sol="#8D9AB8", sx=420, sy=160,
                      col1="#161C2C", col2="#10151F", chao="#0F131C", chao2="#0B0F16",
                      tronco="#14141C", folha="#1B2230")

# irmãos: mesmo tom de pele do pai (Adão). A diferença é só roupa e cabelo, nunca a cor da pele.
CAIM = dict(quem="caim", veste="pele", roupa="#8E3B2E", cabelo="#1E1410", pele=PELE_ADAO)
ABEL = dict(quem="abel", veste="pele", roupa="#EADFC6", cabelo="#6A4328", pele=PELE_ADAO)
OURO = "#E0B85C"
SIL = "#12070B"


def lerp_mood(a, b, k):
    A, B = MOODS[a], MOODS[b]
    k = min(max(k, 0.0), 1.0)
    out = {}
    for key, va in A.items():
        vb = B[key]
        if key == "ceu":
            out[key] = [mix(x, y, k) for x, y in zip(va, vb)]
        elif key in ("sx", "sy"):
            out[key] = va + (vb - va) * k
        else:
            out[key] = mix(va, vb, k)
    return out


def brilho(c, x, y, r, cor=(255, 235, 170), a=60, aneis=3):
    for k in range(aneis, 0, -1):
        c.elip(x, y, r * k / aneis, r * k / aneis, cor + (int(a * (1 - 0.55 * k / aneis)),))


def feixe(c, x0, x1, y1, xb0, xb1, a=50, cor=(255, 240, 200)):
    c.poly([(x0, 0), (x1, 0), (xb1, y1), (xb0, y1)], cor + (a,))


# ------------------------------------------------------------------ cenário
def trigo(c, x, yb, h, t, fase=0.0, cor="#D9B24A"):
    bal = math.sin(t * 1.6 + fase + x * 0.05) * 3
    c.linha([(x, yb), (x + bal * 0.5, yb - h * 0.5), (x + bal, yb - h)], 1.7, mix(cor, "#000000", 0.25))
    for k in range(4):
        c.elip(x + bal + (3 if k % 2 else -3), yb - h + 9 - k * 6.5, 2.6, 5.2, cor)
    c.elip(x + bal, yb - h - 18, 2.4, 5, cor)


def campo(c, t, y0, y1, x0=0, x1=VW, linhas=6, cor="#D9B24A", escuro=0.0):
    """Fileiras de trigo de trás (pequenas) para frente (grandes)."""
    for r in range(linhas):
        u = r / max(1, linhas - 1)
        yb = y0 + (y1 - y0) * u
        h = 34 + 46 * u
        cor_r = mix(cor, "#000000", escuro + (1 - u) * 0.15)
        passo = 15 + 8 * u
        x = x0 + (r % 2) * passo / 2
        while x < x1:
            trigo(c, x, yb, h, t, r * 1.7, cor_r)
            x += passo


def altar(c, x, y, t, fogo=0.0):
    for dx, dy, w in ((0, 0, 74), (4, -18, 54), (10, -34, 34)):
        c.rect(x + dx - w / 2, y + dy - 18, x + dx + w / 2, y + dy, "#8A8478")
        c.rect(x + dx - w / 2, y + dy - 4, x + dx + w / 2, y + dy, "#6F6A60")
    if fogo > 0:
        yb = y - 52
        brilho(c, x + 10, yb - 18 * fogo, 52 * fogo, (255, 190, 90), 70)
        bal = math.sin(t * 9) * 3
        c.poly([(x - 2, yb), (x + 1 + bal, yb - 30 * fogo), (x + 10, yb - 46 * fogo),
                (x + 18 - bal, yb - 28 * fogo), (x + 22, yb)], (240, 120, 40, 235))
        c.poly([(x + 4, yb), (x + 10 + bal * 0.5, yb - 26 * fogo), (x + 16, yb)], (255, 215, 90, 245))


def cordeiro_no_altar(c, x, y):
    bicho(c, x + 8, y - 50, 0.42, "ovelha", 0.0)


def cesto_no_altar(c, x, y):
    c.poly([(x - 20, y - 54), (x + 36, y - 54), (x + 30, y - 76), (x - 14, y - 76)], "#8B5E3C")
    for k, (dx, dy) in enumerate(((-8, 0), (4, -3), (16, 0), (26, -2))):
        c.circ(x + dx, y - 80 + dy, 6, "#C94B3A" if k % 2 else "#D9B24A")
    for dx in (-4, 10, 24):
        c.linha([(x + dx, y - 78), (x + dx + 2, y - 100)], 1.5, "#D9B24A")
        c.elip(x + dx + 2, y - 102, 2.4, 5, "#D9B24A")


def cajado(c, x, base_y, theta, L=150, cor="#6B4A2B"):
    """theta=0: em pé; theta ~ 1.5: deitado."""
    tx, ty = x + L * math.sin(theta), base_y - L * math.cos(theta)
    c.linha([(x, base_y), (tx, ty)], 3.6, cor)
    gx, gy = tx - 12 * math.cos(theta) * 0.9, ty - 12 * math.sin(theta) * 0.9
    c.linha([(tx, ty), (gx, gy)], 3.0, cor)
    return tx, ty


def sil_pessoa(c, x, y, s, braco=0.0, t=0.0, cor=SIL):
    """silhueta de pessoa; braco: ângulo do braço direito (0 pendurado, 180 para cima)."""
    resp = math.sin(t * 2) * 1.0 * s
    c.circ(x, y - 158 * s + resp, 20 * s, cor)
    c.poly([(x - 32 * s, y - 138 * s + resp), (x + 32 * s, y - 138 * s + resp),
            (x + 26 * s, y - 62 * s), (x - 26 * s, y - 62 * s)], cor)
    for sg in (-1, 1):
        c.linha([(x + sg * 10 * s, y - 70 * s), (x + sg * 12 * s, y - 3 * s)], 13 * s, cor)
    c.linha([(x - 30 * s, y - 132 * s), (x - 36 * s, y - 80 * s)], 12 * s, cor)
    a = math.radians(braco)
    ox, oy = x + 30 * s, y - 132 * s + resp
    ex, ey = ox + math.sin(a) * 40 * s, oy + math.cos(a) * 40 * s
    hx, hy = ex + math.sin(a) * 36 * s, ey + math.cos(a) * 36 * s
    c.linha([(ox, oy), (ex, ey), (hx, hy)], 12 * s, cor)
    return hx, hy


# ------------------------------------------------------------------ cenas
def cena_0(p, t):   # hook: dois irmãos no trigal; Abel some na luz, Caim fica sozinho
    M = MOODS["tarde"]
    c = Tela()
    c.zoom(1 + 0.12 * ease(p), 270, 470)
    ceu_e_colinas(c, M, t)
    chao(c, M)
    campo(c, t, 505, 585, linhas=3)
    sumiu = ease(seg(p, 0.5, 0.75))
    triste = p > 0.55
    pessoa(c, 330, 592, 0.95, t=t, expr="triste" if triste else "calma", olhar=(-1, 0) if not triste else (0, 1),
           cabeca_baixa=0.9 * sumiu, bracos=(10, 12), **CAIM)
    if p < 0.62:
        pessoa(c, 200, 592, 0.82, t=t, expr="calma", olhar=(1, 0), bracos=(10, 12), fase=1.2, **ABEL)
    if p > 0.5:
        q = seg(p, 0.5, 1.0)
        brilho(c, 200, 470, 30 + 110 * q, (255, 244, 205), int(150 * (1 - q) + 20), 4)
    campo(c, t, 612, 640, linhas=1)
    return c.saida()


def cena_1(p, t):   # Eva com o primeiro filho; raios dourados sobre ele, depois se apagam
    M = MOODS["dourado"]
    c = Tela()
    c.zoom(1 + 0.10 * ease(p), 270, 430)
    ceu_e_colinas(c, M, t)
    chao(c, M)
    arvore(c, M, 470, 500, 170, t, 0.9)
    luz = 1 - ease(seg(p, 0.45, 0.95))
    duvida = p > 0.6
    cx, cab_y, sh_y = pessoa(c, 210, 590, 0.9, "eva", t, expr="duvida" if duvida else "calma",
                             olhar=(0, -1) if not duvida else (0, 0), veste="pele", bracos=(30, 30), fase=0.4)
    bx, by = cx + 6, sh_y + 38
    c.elip(bx, by, 17, 22, "#EADFC6")
    c.circ(bx, by - 26, 11, "#D9996A")
    c.elip(bx, by - 33, 11, 6, "#3B2416")
    # a promessa: raios sobre o menino
    for k in range(11):
        ang = -math.pi / 2 + (k - 5) * 0.16 + math.sin(t * 0.8 + k) * 0.02
        c.poly([(bx, by - 30), (bx + math.cos(ang - 0.035) * 520, by - 30 + math.sin(ang - 0.035) * 520),
                (bx + math.cos(ang + 0.035) * 520, by - 30 + math.sin(ang + 0.035) * 520)], (255, 238, 170, int(46 * luz)))
    brilho(c, bx, by - 36, 54, (255, 232, 150), int(95 * luz), 3)
    pessoa(c, 370, 596, 0.9, "adao", t, expr="calma", veste="pele", olhar=(-1, 0), fase=0.7)
    return c.saida()


def cena_2(p, t):   # Abel com ovelhas, Caim no trigal, separados por uma cerca
    M = MOODS["dia"]
    c = Tela()
    c.zoom(1 + 0.08 * ease(p), 270, 450)
    ceu_e_colinas(c, M, t)
    chao(c, M)
    # cerca
    for x in (262, 282):
        c.rect(x, 500, x + 5, 640, "#6B4A2B")
    for y in (520, 560, 600):
        c.rect(262, y, 287, y + 5, "#7A5A38")
    # lado de Abel: ovelhas
    for k, (ox, oy, s, face) in enumerate(((60, 640, 0.9, 1), (200, 625, 0.8, -1), (110, 700, 1.0, 1))):
        bicho(c, ox + math.sin(t * 0.7 + k) * 6, oy, s, "ovelha", t * 0.6 + k, face)
    cajado(c, 178, 592, 0.05 * math.sin(t), 150)
    pessoa(c, 150, 592, 0.82, t=t, expr="calma", olhar=(0, 0), bracos=(10, 12), fase=0.3, **ABEL)
    # lado de Caim: trigal e enxada
    campo(c, t, 500, 580, x0=300, x1=VW, linhas=3)
    pessoa(c, 410, 592, 0.95, t=t, expr="calma", olhar=(0, 1), bracos=(10, 12), fase=1.4, **CAIM)
    a = 1.15 + 0.5 * math.sin(t * 2.4)
    px, py = 444, 510
    ex, ey = px + math.cos(a) * 82, py + math.sin(a) * 82
    c.linha([(px, py), (ex, ey)], 3.4, "#6B4A2B")
    c.linha([(ex - 9, ey - 3), (ex + 9, ey + 3)], 4.5, "#7C7C86")
    campo(c, t, 610, 650, x0=300, x1=VW, linhas=1)
    return c.saida()


def cena_3(p, t):   # duas ofertas: cordeiro (Abel) e frutos da colheita (Caim)
    M = MOODS["tarde"]
    c = Tela()
    c.zoom(1 + 0.08 * ease(p), 270, 470)
    ceu_e_colinas(c, M, t)
    chao(c, M)
    arvore(c, M, 40, 500, 150, t, 0.4)
    k = ease(seg(p, 0.15, 0.75))
    k2 = ease(seg(p, 0.3, 0.9))
    pessoa(c, 80, 562, 0.82, t=t, expr="calma", olhar=(1, 0), bracos=(8, 8 + 42 * k), fase=0.3, **ABEL)
    pessoa(c, 462, 562, 0.95, t=t, expr="calma", olhar=(-1, 0), bracos=(8 + 42 * k2, 8), fase=1.1, **CAIM)
    altar(c, 165, 596, t)
    cordeiro_no_altar(c, 165, 596)
    altar(c, 372, 596, t)
    cesto_no_altar(c, 372, 596)
    return c.saida()


def cena_4(p, t):   # Deus aceita a oferta de Abel; a de Caim não; Caim fecha o rosto
    luz = ease(seg(p, 0.05, 0.4))
    M = lerp_mood("tarde", "frio", 0.35 * ease(seg(p, 0.3, 0.8)))
    foco = ease(seg(p, 0.55, 1.0))
    c = Tela()
    c.zoom(1 + 0.65 * foco, 400, 430)
    ceu_e_colinas(c, M, t)
    chao(c, M)
    arvore(c, M, 40, 500, 150, t, 0.4)
    feixe(c, 135, 195, 596, 80, 250, int(70 * luz))
    raiva = p > 0.4
    f = ease(seg(p, 0.35, 0.6))
    pessoa(c, 80, 562, 0.82, t=t, expr="calma", olhar=(0, -1), bracos=(8, 50), fase=0.3, **ABEL)
    pessoa(c, 462, 562, 0.95, t=t, expr="raiva" if raiva else "calma", olhar=(-1, 0) if not raiva else (0, 1),
           bracos=(50 - 38 * f, 8 + 6 * f), fase=1.1, cabeca_baixa=0.5 * ease(seg(p, 0.4, 0.7)), **CAIM)
    altar(c, 165, 596, t, fogo=luz)
    cordeiro_no_altar(c, 165, 596)
    altar(c, 372, 596, t)
    cesto_no_altar(c, 372, 596)
    return c.saida()


def cena_5(p, t):   # Deus avisa: o pecado está na porta (sombra triangular), luz suave sobre Caim
    c = Tela()
    c.zoom(1 + 0.14 * ease(p), 230, 480)
    c.rect(0, 0, VW, VH, "#1E1D29")
    for k in range(5):
        c.rect(0, 120 + k * 120, VW, 130 + k * 120, mix("#1E1D29", "#2A2A3A", 0.25 * (k % 2)))
    c.rect(0, 700, VW, VH, "#12121A")
    # porta de pedra
    c.rect(300, 330, 440, 700, "#3A3946")
    c.elip(370, 330, 70, 60, "#3A3946")
    c.rect(312, 340, 428, 700, "#0C0B12")
    c.elip(370, 340, 58, 50, "#0C0B12")
    # o pecado: triângulo à espreita, sobe e estica
    q = ease(seg(p, 0.05, 0.9))
    topo = 690 - 170 * q
    ond = math.sin(t * 2.2) * 5
    c.poly([(318, 700), (422, 700), (370 + ond, topo)], "#241D36")
    c.poly([(338, 700), (402, 700), (370 + ond, topo + 24)], "#16111F")
    pulso = 0.6 + 0.4 * math.sin(t * 4)
    for sg in (-1, 1):
        c.elip(370 + ond + sg * 11, topo + 52, 5, 3.2, (255, 214, 90, int(255 * pulso)))
    # braço do pecado alcançando Caim
    c.linha([(326, 660), (300 - 26 * q, 640), (278 - 30 * q, 628 - 8 * q)], 8, "#241D36")
    feixe(c, 130, 250, 700, 70, 310, int(46 + 20 * math.sin(t * 1.5)))
    pessoa(c, 190, 720, 1.32, t=t, expr="raiva", olhar=(1, 0), bracos=(14, 14), cabeca_baixa=0.3,
           fase=0.2, **CAIM)
    return c.saida()


def cena_6(p, t):   # a luz se apaga; Caim abraça Abel pelo ombro e os dois entram no trigal
    M = lerp_mood("frio", "vermelho", ease(seg(p, 0.1, 0.9)))
    c = Tela()
    ceu_e_colinas(c, M, t, lua=False)
    chao(c, M)
    campo(c, t, 500, 590, linhas=4, cor="#C9A044", escuro=0.2 + 0.3 * ease(p))
    luz = 1 - ease(seg(p, 0.0, 0.35))
    feixe(c, 150, 260, 700, 90, 330, int(50 * luz))
    anda = ease(seg(p, 0.45, 1.0))
    s = 0.95 - 0.38 * anda
    y = 600 - 62 * anda
    x = 250 + 25 * anda
    costas = p > 0.45
    pessoa(c, x - 48 * s, y, s, t=t, costas=costas, expr="raiva" if not costas else "calma", olhar=(1, 0),
           bracos=(10, 12), caminhar=t * 3.4 * anda, fase=0.2, **CAIM)
    pessoa(c, x + 18 * s, y + 3, s * 0.86, t=t, costas=costas, expr="calma", olhar=(-1, 0),
           bracos=(10, 12), caminhar=t * 3.4 * anda + 1.0, fase=1.0, **ABEL)
    # mão de Caim no ombro de Abel
    c.circ(x - 14 * s, y - 120 * s, 6 * s, mix(PELE_ADAO, "#000000", 0.1))
    campo(c, t, 628, 660, linhas=1, escuro=0.3)
    return c.saida()


def cena_7(p, t):   # silhuetas contra o céu vermelho; Caim levanta o braço; Abel some; o cajado cai
    M = MOODS["vermelho"]
    c = Tela()
    c.rect(0, 0, VW, VH, M["ceu"][0])
    for k, cor in enumerate(M["ceu"]):
        c.rect(0, k * 150, VW, k * 150 + 151, cor)
    for r, a in ((260, 70), (190, 100), (130, 140), (80, 190)):
        c.elip(270, 480, r, r, (255, 120, 80, a))
    c.circ(270, 480, 46, "#FF9A62")
    c.rect(0, 560, VW, VH, SIL)
    sacode = 0.0
    # antecipação: o braço recua antes de descer
    if p < 0.3:
        braco = 12 * ease(seg(p, 0.0, 0.3))
    elif p < 0.52:
        braco = 12 + 160 * ease(seg(p, 0.3, 0.52))
    else:
        braco = 172 - 150 * ease(seg(p, 0.52, 0.6))
    sil_pessoa(c, 390, 585, 0.98, braco=braco, t=t)
    some = ease(seg(p, 0.55, 0.72))
    if p < 0.6:
        sil_pessoa(c, 190, 585, 0.84, braco=8, t=t + 1)
    # cajado de Abel: em pé até ele sumir; depois cai
    teta = -1.5 * ease(seg(p, 0.6, 0.92))
    cajado(c, 232, 585, teta, 150, "#3A2A22")
    if p > 0.55:
        q = seg(p, 0.55, 1.0)
        c.elip(190, 450, 40 + 90 * q, 60 + 120 * q, (255, 220, 190, int(120 * (1 - q))))
    # flash do golpe
    f = seg(p, 0.55, 0.66)
    if 0 < f < 1:
        c.rect(0, 0, VW, VH, (255, 200, 170, int(150 * (1 - f))))
    for x in range(0, VW, 22):   # trigo em silhueta à frente
        h = 40 + 30 * ((x // 22) % 3)
        bal = math.sin(t * 1.6 + x) * 3
        c.linha([(x, 640), (x + bal, 640 - h)], 2, SIL)
    return c.saida()


def cena_8(p, t):   # Deus pergunta: Caim sozinho sob um cone de luz, dá de ombros e desvia o olhar
    M = MOODS["cinza"]
    c = Tela()
    c.zoom(1 + 0.16 * ease(p), 270, 480)
    ceu_e_colinas(c, M, t)
    chao(c, M)
    campo(c, t, 520, 590, linhas=3, cor="#8C7A4A", escuro=0.35)
    feixe(c, 215, 325, 700, 110, 430, int(60 + 15 * math.sin(t * 1.3)))
    brilho(c, 270, 680, 150, (255, 240, 200), 28, 3)
    c.elip(270, 600, 64, 9, (0, 0, 0, 70))
    e = ease(seg(p, 0.25, 0.5))
    pessoa(c, 270, 592, 1.05, t=t, expr="duvida" if p < 0.7 else "raiva", olhar=(-1, 0) if p > 0.5 else (0, -1),
           bracos=(10 + 70 * e, 12 + 70 * e), cabeca_baixa=0.2, fase=0.6, **CAIM)
    campo(c, t, 622, 650, linhas=1, cor="#8C7A4A", escuro=0.4)
    return c.saida()


def cena_9(p, t):   # o cajado no chão; ondas de luz vermelha sobem da terra
    M = lerp_mood("vermelho", "noite", 0.55)
    c = Tela()
    ceu_e_colinas(c, M, t)
    chao(c, M)
    campo(c, t, 520, 600, linhas=3, cor="#7A6A3E", escuro=0.45)
    feixe(c, 230, 310, 640, 200, 340, 34)
    cajado(c, 400, 640, -1.45, 190, "#B58A55")
    # ondas de som subindo (o sangue "grita")
    for k in range(6):
        u = (t * 0.42 + k / 6) % 1
        rx = 36 + u * 230
        cy = 610 - u * 380
        a = int(210 * (1 - u) ** 1.2)
        box = ((270 - rx) * RS, (cy - rx * 0.26) * RS, (270 + rx) * RS, (cy + rx * 0.26) * RS)
        c.d.ellipse(box, outline=(255, 96, 84, a), width=int(3.5 * RS))
    brilho(c, 270, 618, 70, (255, 90, 80), 60, 3)
    return c.saida()


def cena_10(p, t):   # Caim caminha para longe; um anel de luz dourada o protege
    M = lerp_mood("noite", "dourado", ease(seg(p, 0.1, 0.8)))
    c = Tela()
    ceu_e_colinas(c, M, t)
    chao(c, M)
    # trilha
    c.poly([(150, 700), (200, 700), (300, 500), (280, 500)], mix(M["chao"], "#E8D9A8", 0.25))
    a = ease(p)
    s = 0.78 - 0.4 * a
    x = 185 + 120 * a
    y = 690 - 190 * a
    cx, cab_y, sh_y = pessoa(c, x, y, s, t=t, costas=True, bracos=(10, 12), caminhar=t * 3.0, expr="calma",
                             cabeca_baixa=0.5, fase=0.5, **CAIM)
    halo = ease(seg(p, 0.3, 0.7))
    r = 34 * s * 1.6
    for k, (rr, al) in enumerate(((r * 1.9, 40), (r * 1.4, 70), (r, 110))):
        c.elip(cx, cab_y, rr * halo, rr * halo, (255, 224, 140, int(al * halo)))
    c.circ(cx, cab_y - 36 * s * 1.1, 4 * halo + 0.01, (255, 244, 205))
    return c.saida()


def cena_11(p, t):   # amanhecer: o altar de Abel e, ao longe, uma cruz de luz sobre a colina
    M = MOODS["dourado"]
    c = Tela()
    ceu_e_colinas(c, M, t)
    chao(c, M)
    # colina com a cruz
    c.poly([(210, 560), (300, 430), (390, 400), (480, 440), (560, 520), (560, 560)], mix(M["col2"], "#000000", 0.2))
    a = ease(seg(p, 0.3, 0.8))
    cx, cy = 395, 400
    brilho(c, cx, cy - 40, 120 * a + 1, (255, 240, 190), int(110 * a), 4)
    for k in range(9):
        ang = -math.pi / 2 + (k - 4) * 0.28
        c.poly([(cx, cy - 40), (cx + math.cos(ang - 0.03) * 520, cy - 40 + math.sin(ang - 0.03) * 520),
                (cx + math.cos(ang + 0.03) * 520, cy - 40 + math.sin(ang + 0.03) * 520)], (255, 244, 205, int(38 * a)))
    cor_cruz = (59, 42, 28, int(255 * a))
    c.rect(cx - 4, cy - 62, cx + 4, cy + 4, cor_cruz)
    c.rect(cx - 20, cy - 46, cx + 20, cy - 38, cor_cruz)
    # altar de Abel em primeiro plano, com brasa fraca e o cajado encostado
    altar(c, 140, 640, t, fogo=0.25 + 0.1 * math.sin(t * 3))
    cajado(c, 205, 640, -0.12, 150, "#6B4A2B")
    for k in range(5):
        u = (t * 0.2 + k / 5) % 1
        c.circ(150 + math.sin(u * 7 + k) * 10, 590 - u * 200, 2.2, (255, 235, 170, int(200 * (1 - u))))
    return c.saida()


def cena_12(p, t):   # tempestade; silhueta de um barco gigante; chuva e relâmpago
    M = MOODS["noite"]
    c = Tela()
    c.zoom(1 + 0.06 * ease(p), 270, 480)
    for k, cor in enumerate(M["ceu"]):
        c.rect(0, k * 125, VW, k * 125 + 126, cor)
    c.rect(0, 500, VW, VH, "#0C1019")
    for k in range(7):  # nuvens pesadas
        x = (k * 110 + t * (10 + k * 3)) % (VW + 240) - 120
        c.elip(x, 90 + (k % 3) * 58, 120, 34, (12, 16, 26, 235))
    # colina e barco
    c.poly([(0, 600), (120, 520), (300, 480), (460, 520), (540, 580), (540, 700), (0, 700)], "#0A0D14")
    c.poly([(150, 470), (400, 470), (360, 560), (190, 560)], "#05070C")     # casco
    c.poly([(150, 470), (128, 448), (150, 460)], "#05070C")
    c.poly([(400, 470), (424, 446), (400, 460)], "#05070C")
    c.rect(200, 410, 350, 470, "#05070C")                                    # cabine
    c.poly([(190, 412), (275, 372), (360, 412)], "#05070C")                  # telhado
    # chuva
    dens = ease(seg(p, 0.15, 0.7))
    for k in range(int(70 * dens)):
        x = (k * 47 + t * 120) % (VW + 60) - 30
        y = (k * 91 + t * 520) % (VH + 80) - 40
        c.linha([(x, y), (x - 9, y + 26)], 1.2, (190, 205, 230, 120))
    # relâmpago perto do fim
    f = seg(p, 0.72, 0.9)
    if 0 < f < 1:
        c.linha([(150, 0), (170, 90), (140, 130), (190, 250), (160, 280), (220, 400)], 3.2, (255, 255, 235, int(255 * (1 - f))))
        c.rect(0, 0, VW, VH, (230, 235, 255, int(120 * (1 - f))))
    return c.saida()


def cena_13(p, t):   # volta ao trigal do começo
    return cena_0(0.0, t)


CENAS = [cena_0, cena_1, cena_2, cena_3, cena_4, cena_5, cena_6, cena_7, cena_8, cena_9,
         cena_10, cena_11, cena_12, cena_13]


if __name__ == "__main__":
    import os
    import sys

    from PIL import Image
    out = sys.argv[1] if len(sys.argv) > 1 else "/tmp/prev3"
    pp = float(sys.argv[2]) if len(sys.argv) > 2 else 0.8
    os.makedirs(out, exist_ok=True)
    cols = 7
    folha = Image.new("RGB", (270 * cols, 480 * 2))
    for i, f in enumerate(CENAS):
        im = f(pp, 5.0 + i).resize((270, 480))
        folha.paste(im, ((i % cols) * 270, (i // cols) * 480))
    folha.save(f"{out}/folha_p{int(pp * 100):02d}.png")
