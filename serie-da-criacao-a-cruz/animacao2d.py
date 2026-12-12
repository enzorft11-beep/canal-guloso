"""Animação 2D plana da Parte 2 (Adão e Eva).

Estilo: flat 2D illustration, cores chapadas e mates, formas limpas, sem degradê
(a luz vem de faixas e círculos sobrepostos). Tudo desenhado com PIL, sem imagens.

Personagens (linguagem de formas):
  Adão: quadrado (forte, estável)   Eva: círculo (gentil)   Serpente: triângulo (perigosa)

Princípios aplicados: antecipação (o corpo recua antes de agir), sobreposição
(cabelo e folhas continuam balançando), ação secundária (piscar, respirar),
aceleração/desaceleração (ease) e exagero nas expressões.

render(i, p, t) devolve um quadro 1080x1920 da cena i (p = progresso 0..1, t = tempo).
"""
import math

from PIL import Image, ImageDraw

W, H = 1080, 1920
VW, VH = 540, 960          # coordenadas virtuais
RS = 1.5                   # desenha em 810x1440 e amplia
CW, CH = int(VW * RS), int(VH * RS)


def ease(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def seg(p, a, b):
    """progresso local de p entre a e b (0..1)."""
    return min(max((p - a) / (b - a), 0.0), 1.0)


def hexc(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mix(a, b, k):
    a, b = hexc(a) if isinstance(a, str) else a, hexc(b) if isinstance(b, str) else b
    return tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3))


PELE_ADAO, CAB_ADAO = "#C98A5B", "#3B2416"
PELE_EVA, CAB_EVA = "#D9996A", "#7A3B1E"
FOLHA, FOLHA2 = "#3E8E4A", "#2F7240"
PELE_ROUPA = "#8B5E3C"
VERDE_COBRA, OURO = "#2E7D4F", "#E0B85C"

MOODS = {
    "dia":     dict(ceu=["#9AD6EE", "#8ACDEA", "#7BC3E6", "#6CB8E0"], sol="#FFE9A0", sx=410, sy=130,
                    col1="#7FBF7B", col2="#5FA66A", chao="#3F8A4E", chao2="#357A44", tronco="#6B4A2B", folha="#2F8F4A"),
    "tarde":   dict(ceu=["#F9C07A", "#F5A86B", "#EE9060", "#D9775A"], sol="#FFE08A", sx=120, sy=300,
                    col1="#C98A5E", col2="#A66B4F", chao="#5E7A3E", chao2="#4F6A34", tronco="#4E3420", folha="#4B7F3A"),
    "frio":    dict(ceu=["#8FA3C4", "#7F94B8", "#7186AC", "#6578A0"], sol="#DDE6F5", sx=420, sy=140,
                    col1="#6C86A0", col2="#58718C", chao="#3C5A56", chao2="#324E4A", tronco="#3B3A46", folha="#2E5E5A"),
    "cinza":   dict(ceu=["#8D9199", "#82868F", "#777B84", "#6C7079"], sol="#B8BBC2", sx=400, sy=150,
                    col1="#6B6E75", col2="#5C5F66", chao="#4A4C52", chao2="#404247", tronco="#35363B", folha="#4B4E54"),
    "dourado": dict(ceu=["#FFE6A8", "#FBD98A", "#F6CB72", "#EFBC5C"], sol="#FFF6D0", sx=270, sy=260,
                    col1="#E2B96A", col2="#C99A55", chao="#8E7A3C", chao2="#7D6B34", tronco="#5E4026", folha="#7C8F3C"),
}


class Tela:
    """Desenha em coordenadas virtuais 540x960. zoom(k, ax, ay) amplia o que vier a seguir."""

    def __init__(self, fundo=(0, 0, 0)):
        self.img = Image.new("RGB", (CW, CH), fundo)
        self.d = ImageDraw.Draw(self.img, "RGBA")
        self.k, self.ax, self.ay = 1.0, 0.0, 0.0

    def zoom(self, k=1.0, ax=0.0, ay=0.0):
        self.k, self.ax, self.ay = k, ax, ay

    def T(self, x, y):
        return ((self.ax + (x - self.ax) * self.k) * RS, (self.ay + (y - self.ay) * self.k) * RS)

    def P(self, pts):
        return [self.T(x, y) for x, y in pts]

    def poly(self, pts, fill):
        self.d.polygon(self.P(pts), fill=fill)

    def circ(self, x, y, r, fill):
        self.elip(x, y, r, r, fill)

    def elip(self, x, y, rx, ry, fill):
        (X, Y), k = self.T(x, y), self.k * RS
        self.d.ellipse((X - rx * k, Y - ry * k, X + rx * k, Y + ry * k), fill=fill)

    def rect(self, x0, y0, x1, y1, fill):
        (X0, Y0), (X1, Y1) = self.T(x0, y0), self.T(x1, y1)
        self.d.rectangle((X0, Y0, X1, Y1), fill=fill)

    def linha(self, pts, w, fill):
        P = self.P(pts)
        w = max(1, int(w * RS * self.k))
        self.d.line(P, fill=fill, width=w, joint="curve")
        r = w / 2
        for x, y in (P[0], P[-1]):
            self.d.ellipse((x - r, y - r, x + r, y + r), fill=fill)

    def saida(self):
        return self.img.resize((W, H), Image.BICUBIC)


# ------------------------------------------------------------------ cenário
def ceu_e_colinas(c, M, t, horizonte=470, lua=False):
    n = len(M["ceu"])
    faixa = horizonte / n
    for k, cor in enumerate(M["ceu"]):
        c.rect(0, k * faixa, VW, (k + 1) * faixa + 1, cor)
    # sol com anéis chapados
    sx, sy = M["sx"], M["sy"]
    base = M["ceu"][-1]
    for r, k in ((70, 0.25), (52, 0.45), (36, 0.7)):
        c.circ(sx, sy, r, mix(base, M["sol"], k))
    c.circ(sx, sy, 26, M["sol"])
    # nuvens lentas
    for k, (cx, cy, s) in enumerate(((90, 190, 1.0), (360, 250, 0.8), (230, 120, 0.6))):
        x = (cx + t * (4 + k * 2)) % (VW + 200) - 100
        nuv = mix(M["ceu"][0], "#FFFFFF", 0.55)
        for dx, dy, r in ((0, 0, 20), (22, -8, 26), (46, 0, 20), (22, 8, 18)):
            c.circ(x + dx * s, cy + dy * s, r * s, nuv)
    # colinas
    for cor, amp, f, y0, v in ((M["col1"], 26, 0.012, horizonte - 40, 0.0),
                               (M["col2"], 20, 0.02, horizonte - 10, 0.5)):
        pts = [(0, horizonte + 30)]
        for x in range(0, VW + 10, 10):
            pts.append((x, y0 + amp * math.sin(x * f + v + 1.3)))
        pts.append((VW, horizonte + 30))
        c.poly(pts, cor)


def chao(c, M, topo=470):
    c.rect(0, topo, VW, VH, M["chao"])
    c.rect(0, topo + 70, VW, VH, M["chao2"])
    c.rect(0, topo + 150, VW, VH, mix(M["chao2"], "#000000", 0.18))


def arvore(c, M, x, yb, h, t=0.0, fase=0.0, folha=None):
    folha = folha or M["folha"]
    balanco = math.sin(t * 1.1 + fase) * 2.0
    c.rect(x - h * 0.06, yb - h * 0.55, x + h * 0.06, yb, M["tronco"])
    topo = yb - h * 0.62
    for dx, dy, r in ((-0.22, 0.05, 0.22), (0.22, 0.05, 0.22), (0, -0.14, 0.28), (-0.1, 0.12, 0.2), (0.12, 0.14, 0.2)):
        c.circ(x + dx * h + balanco * (1 - dy), topo + dy * h, r * h, folha)
    for dx, dy, r in ((-0.1, -0.12, 0.09), (0.14, 0.0, 0.07)):
        c.circ(x + dx * h + balanco, topo + dy * h, r * h, mix(folha, "#FFFFFF", 0.12))


def fruta(c, x, y, r, brilho, t):
    """fruta com anéis de luz pulsando (brilho 0..1)."""
    pulso = 0.5 + 0.5 * math.sin(t * 4)
    if brilho > 0:
        for k, a in ((3.2, 30), (2.3, 50), (1.6, 80)):
            rr = r * (k + 0.25 * pulso)
            c.d.ellipse(((x - rr) * RS, (y - rr) * RS, (x + rr) * RS, (y + rr) * RS),
                        fill=(255, 214, 110, int(a * brilho)))
    c.circ(x, y, r, "#D9392F")
    c.circ(x - r * 0.3, y - r * 0.3, r * 0.3, "#F26B5B")
    c.rect(x - 1, y - r - 5, x + 1, y - r + 1, "#4A3220")
    c.poly([(x, y - r - 3), (x + r * 0.8, y - r - 7), (x + r * 0.5, y - r + 1)], FOLHA)


def arvore_do_bem_e_mal(c, M, x, yb, h, t, brilho=1.0, frutos=True, colhida=None):
    arvore(c, M, x, yb, h, t, 0.7, folha=mix(M["folha"], "#1F5C34", 0.3))
    if frutos:
        pos = [(-0.16, -0.50), (0.12, -0.60), (0.22, -0.40), (-0.04, -0.34), (0.0, -0.74)]
        for k, (dx, dy) in enumerate(pos):
            if colhida is not None and k == 0 and colhida:
                continue
            fruta(c, x + dx * h, yb + dy * h, h * 0.045, brilho, t + k)


# ------------------------------------------------------------------ criaturas
def cobra(c, pts, larg=9.0, brilho=1.0):
    """pts: lista de pontos do corpo (da cauda para a cabeça). Cabeça triangular."""
    n = len(pts)
    for k in range(n - 1):
        w = larg * (0.35 + 0.65 * k / (n - 1))
        c.linha([pts[k], pts[k + 1]], w, VERDE_COBRA)
        if k % 3 == 1:
            x, y = pts[k]
            c.poly([(x, y - w * 0.4), (x + w * 0.35, y), (x, y + w * 0.4), (x - w * 0.35, y)], OURO)
    hx, hy = pts[-1]
    ang = math.atan2(pts[-1][1] - pts[-2][1], pts[-1][0] - pts[-2][0])
    L, B = larg * 1.5, larg * 0.95
    ponta = (hx + math.cos(ang) * L, hy + math.sin(ang) * L)
    a1 = (hx + math.cos(ang + 1.57) * B, hy + math.sin(ang + 1.57) * B)
    a2 = (hx + math.cos(ang - 1.57) * B, hy + math.sin(ang - 1.57) * B)
    c.poly([ponta, a1, a2], VERDE_COBRA)
    # olho de fenda
    ex, ey = hx + math.cos(ang) * L * 0.1 + math.cos(ang + 1.57) * B * 0.4, hy + math.sin(ang) * L * 0.1 + math.sin(ang + 1.57) * B * 0.4
    c.circ(ex, ey, larg * 0.3, "#F2D14B")
    c.elip(ex, ey, larg * 0.08, larg * 0.24, "#111111")
    return ponta, ang


def lingua(c, ponta, ang, t, larg=9.0):
    ext = max(0.0, math.sin(t * 5)) * larg * 1.6
    if ext > 1:
        x0, y0 = ponta
        x1, y1 = x0 + math.cos(ang) * ext, y0 + math.sin(ang) * ext
        c.linha([(x0, y0), (x1, y1)], 1.4, "#D9392F")
        for s in (-0.5, 0.5):
            c.linha([(x1, y1), (x1 + math.cos(ang + s) * 4, y1 + math.sin(ang + s) * 4)], 1.2, "#D9392F")


def bicho(c, x, y, s, tipo, fase, face=1):
    """leão, veado, ovelha: formas simples, pernas alternando."""
    bal = math.sin(fase * 6) * 4 * s
    if tipo == "leao":
        cor, juba = "#D9A441", "#8E5A25"
        for dx, sg in ((-18, 1), (-8, -1), (10, 1), (20, -1)):
            c.linha([(x + dx * s * face, y - 22 * s), (x + (dx + sg * bal / s) * s * face, y)], 6 * s, mix(cor, "#000000", 0.2))
        c.elip(x, y - 32 * s, 30 * s, 17 * s, cor)
        c.linha([(x - 30 * s * face, y - 36 * s), (x - 44 * s * face, y - 24 * s + bal * 0.4)], 5 * s, cor)
        c.circ(x + 30 * s * face, y - 44 * s, 19 * s, juba)
        c.circ(x + 33 * s * face, y - 42 * s, 12 * s, cor)
        c.circ(x + 37 * s * face, y - 45 * s, 1.8 * s, "#2A1A0C")
    elif tipo == "veado":
        cor = "#B98550"
        for dx, sg in ((-14, 1), (-6, -1), (8, 1), (16, -1)):
            c.linha([(x + dx * s * face, y - 30 * s), (x + (dx + sg * bal / s) * s * face, y)], 3.5 * s, "#8A5E33")
        c.elip(x, y - 40 * s, 26 * s, 13 * s, cor)
        c.linha([(x + 18 * s * face, y - 46 * s), (x + 30 * s * face, y - 72 * s)], 7 * s, cor)
        c.circ(x + 33 * s * face, y - 76 * s, 8 * s, cor)
        for sg in (-1, 1):
            c.linha([(x + 32 * s * face, y - 82 * s), (x + (32 + sg * 8) * s * face, y - 98 * s),
                     (x + (32 + sg * 14) * s * face, y - 96 * s)], 2 * s, "#5E3F22")
    else:  # ovelha
        for dx, sg in ((-12, 1), (-4, -1), (6, 1), (14, -1)):
            c.linha([(x + dx * s * face, y - 14 * s), (x + (dx + sg * bal / s * 0.6) * s * face, y)], 3 * s, "#3A3A3A")
        for dx, dy in ((-14, 0), (0, -3), (14, 0), (-6, -10), (8, -10)):
            c.circ(x + dx * s, y - 26 * s + dy * s, 12 * s, "#F2EFE6")
        c.circ(x + 24 * s * face, y - 26 * s, 8 * s, "#3A3A3A")


def passaro(c, x, y, s, t, cor="#2B2B33"):
    asa = math.sin(t * 9) * 8 * s
    c.linha([(x - 14 * s, y - asa), (x, y), (x + 14 * s, y - asa)], 3 * s, cor)


# ------------------------------------------------------------------ pessoas
def rosto(c, x, y, r, expr, olhar=(0, 0), piscar=False, pele=PELE_ADAO):
    ox, oy = olhar
    for sg in (-1, 1):
        ex = x + sg * r * 0.38 + ox * r * 0.12
        ey = y - r * 0.05 + oy * r * 0.12
        if piscar or expr == "dorme":
            c.linha([(ex - r * 0.14, ey), (ex + r * 0.14, ey)], 1.5, "#2A1A12")
        else:
            c.circ(ex, ey, r * 0.19, "#FFFFFF")
            c.circ(ex + ox * r * 0.05, ey + oy * r * 0.05, r * 0.11, "#2A1A12")
    # sobrancelhas
    for sg in (-1, 1):
        bx, by = x + sg * r * 0.38, y - r * 0.38
        if expr == "raiva":   # sobrancelhas franzidas: ponta de dentro desce
            c.linha([(bx - sg * r * 0.2, by + r * 0.16), (bx + sg * r * 0.2, by - r * 0.1)], 2.2, "#2A1A12")
            continue
        if expr == "duvida":
            dy = -r * 0.14 if sg > 0 else r * 0.02
        elif expr in ("espanto", "vergonha"):
            dy = -r * 0.2
        elif expr == "triste":
            dy = -r * 0.1 * (-sg)
        else:
            dy = 0
        c.linha([(bx - r * 0.18, by + dy * 0.6), (bx + r * 0.18, by + dy)], 1.6, "#2A1A12")
    # boca
    if expr in ("espanto",):
        c.elip(x, y + r * 0.45, r * 0.12, r * 0.17, "#7A2A22")
    elif expr in ("triste", "vergonha", "duvida"):
        c.linha([(x - r * 0.2, y + r * 0.5), (x, y + r * 0.42), (x + r * 0.2, y + r * 0.5)] if expr != "duvida"
                else [(x - r * 0.2, y + r * 0.48), (x + r * 0.2, y + r * 0.42)], 1.6, "#7A2A22")
    elif expr == "dorme":
        c.linha([(x - r * 0.12, y + r * 0.45), (x + r * 0.12, y + r * 0.45)], 1.4, "#7A2A22")
    elif expr == "raiva":
        c.linha([(x - r * 0.24, y + r * 0.52), (x - r * 0.05, y + r * 0.44), (x + r * 0.24, y + r * 0.5)], 2.2, "#7A2A22")
    else:
        c.linha([(x - r * 0.2, y + r * 0.4), (x, y + r * 0.52), (x + r * 0.2, y + r * 0.4)], 1.6, "#7A2A22")


def pessoa(c, x, y, s, quem, t=0.0, caminhar=0.0, bracos=(8, 8), expr="calma", olhar=(0, 0),
           inclina=0.0, veste="pequena", pele=None, cabeca_baixa=0.0, costas=False, fase=0.0,
           cabelo=None, roupa=None):
    """x,y = pés. s=1 -> ~190 de altura. bracos: ângulos (esq, dir) 0=pendurado, 90=aberto, 180=para cima."""
    s *= 1.15
    adao = quem in ("adao", "caim", "abel")   # caim e abel usam o corpo masculino
    pele = pele or (PELE_ADAO if adao else PELE_EVA)
    cab = cabelo or (CAB_ADAO if adao else CAB_EVA)
    resp = math.sin(t * 2.2 + fase) * 1.2 * s            # respiração: ação secundária
    ombro_l = 34 if adao else 22                          # quadrado vs círculo
    quadril = 20 if adao else 25
    corpo_y = y - 70 * s
    sh_y = y - 143 * s + resp
    cx = x + inclina * 40 * s

    # pernas (caminhar: fase da passada)
    sw = math.sin(caminhar) * 14 * s
    for sg, off in ((-1, 1), (1, -1)):
        px = x + sg * 12 * s
        c.linha([(px + sg * 2 * s, corpo_y), (px + sg * 3 * s + off * sw * 0.6, y - 4 * s * (1 + max(0, off * math.sin(caminhar)) * 1.5))],
                13 * s if adao else 11 * s, pele)
        c.elip(px + sg * 3 * s + off * sw * 0.6, y - 2 * s, 8 * s, 4 * s, mix(pele, "#000000", 0.15))

    # cabelo longo de Eva (atrás do corpo, sobreposto: balança com atraso)
    cabeca_y = sh_y - 27 * s + cabeca_baixa * 9 * s
    if not adao:
        bal = math.sin(t * 2.0 + fase - 0.6) * 4 * s + inclina * -10 * s
        c.poly([(cx - 24 * s, cabeca_y), (cx + 24 * s, cabeca_y), (cx + 30 * s + bal, sh_y + 62 * s),
                (cx + 10 * s + bal, sh_y + 72 * s), (cx - 10 * s + bal, sh_y + 72 * s), (cx - 30 * s + bal, sh_y + 62 * s)], cab)

    # tronco
    c.poly([(cx - ombro_l * s, sh_y), (cx + ombro_l * s, sh_y),
            (x + quadril * s, corpo_y + 4 * s), (x - quadril * s, corpo_y + 4 * s)], pele)
    # pescoço
    c.rect(cx - 6 * s, sh_y - 12 * s, cx + 6 * s, sh_y + 2 * s, mix(pele, "#000000", 0.08))

    # braços
    larg_b = 12 * s if adao else 9.5 * s
    for sg, ang in ((-1, bracos[0]), (1, bracos[1])):
        a = math.radians(ang)
        sx0, sy0 = cx + sg * (ombro_l - 3) * s, sh_y + 6 * s
        ex = sx0 + sg * math.sin(a) * 36 * s
        ey = sy0 + math.cos(a) * 36 * s
        ang2 = a + math.sin(t * 2 + fase + sg) * 0.06 + 0.25
        hx = ex + sg * math.sin(ang2) * 32 * s
        hy = ey + math.cos(ang2) * 32 * s
        c.linha([(sx0, sy0), (ex, ey), (hx, hy)], larg_b, pele)
        c.circ(hx, hy, larg_b * 0.6, mix(pele, "#000000", 0.1))

    # roupa: folhas (antes pequenas; depois grandes) ou túnica de pele
    if veste == "pele":
        cor_roupa = roupa or PELE_ROUPA
        c.poly([(cx - ombro_l * s, sh_y + 2 * s), (cx + ombro_l * s, sh_y + 2 * s),
                (x + (quadril + 9) * s, y - 20 * s), (x - (quadril + 9) * s, y - 20 * s)], cor_roupa)
        for k in range(5):
            c.circ(x - 18 * s + k * 9 * s, y - 20 * s, 4.5 * s, cor_roupa)
    else:
        n = 6 if veste == "pequena" else 9
        alt = 24 * s if veste == "pequena" else 40 * s
        for k in range(n):
            u = k / (n - 1) - 0.5
            px = x + u * (quadril * 2 + 8) * s
            bal = math.sin(t * 3 + k + fase) * 1.5 * s
            c.poly([(px - 6 * s, corpo_y - 4 * s), (px + 6 * s, corpo_y - 4 * s),
                    (px + 5 * s + bal, corpo_y - 4 * s + alt), (px + bal, corpo_y + alt + 6 * s), (px - 5 * s + bal, corpo_y - 4 * s + alt)],
                   FOLHA if k % 2 else FOLHA2)
        if not adao and veste == "pequena":   # folhas e cipó cobrindo o peito
            for sg in (-1, 1):
                lx, ly = cx + sg * 10 * s, sh_y + 17 * s
                bal = math.sin(t * 2.5 + fase + sg) * 1.2 * s
                c.poly([(lx - 9 * s, ly - 9 * s), (lx + 9 * s, ly - 9 * s), (lx + 7 * s + bal, ly + 6 * s),
                        (lx + bal, ly + 13 * s), (lx - 7 * s + bal, ly + 6 * s)], FOLHA if sg > 0 else FOLHA2)
                c.linha([(lx, ly - 8 * s), (lx, ly + 10 * s)], 1.0 * s, mix(FOLHA, "#000000", 0.35))
            c.linha([(cx - 22 * s, sh_y + 4 * s), (cx - 10 * s, sh_y + 9 * s), (cx + 10 * s, sh_y + 9 * s), (cx + 22 * s, sh_y + 4 * s)],
                    1.6 * s, mix(FOLHA, "#000000", 0.3))
        if veste == "grande":
            for k in range(5):
                px = cx + (k - 2) * 11 * s
                c.poly([(px - 7 * s, sh_y + 14 * s), (px + 7 * s, sh_y + 14 * s), (px, sh_y + 40 * s)], FOLHA2 if k % 2 else FOLHA)

    # mechas de Eva caindo na frente dos ombros (ficam sempre visíveis, mesmo com túnica)
    if not adao and not costas:
        bal = math.sin(t * 2.0 + fase - 0.6) * 3 * s
        for sg in (-1, 1):
            c.poly([(cx + sg * 17 * s, cabeca_y + 6 * s), (cx + sg * 27 * s, cabeca_y + 8 * s),
                    (cx + sg * 30 * s + bal, sh_y + 52 * s), (cx + sg * 22 * s + bal, sh_y + 60 * s),
                    (cx + sg * 15 * s + bal, sh_y + 50 * s)], cab)
    # cabeça
    r = 22 * s
    c.circ(cx, cabeca_y, r, pele)
    if costas:
        c.circ(cx, cabeca_y - 1 * s, r * 1.03, cab)
    else:
        if adao:
            c.poly([(cx - r, cabeca_y + 2 * s), (cx - r * 0.95, cabeca_y - r * 0.6), (cx - r * 0.3, cabeca_y - r * 1.12),
                    (cx + r * 0.5, cabeca_y - r * 1.1), (cx + r * 0.98, cabeca_y - r * 0.5), (cx + r, cabeca_y + 2 * s),
                    (cx + r * 0.7, cabeca_y - r * 0.55), (cx - r * 0.7, cabeca_y - r * 0.55)], cab)
        else:
            c.elip(cx, cabeca_y - r * 0.55, r * 1.08, r * 0.62, cab)
            c.rect(cx - r * 1.08, cabeca_y - r * 0.5, cx - r * 0.8, cabeca_y + r * 0.9, cab)
            c.rect(cx + r * 0.8, cabeca_y - r * 0.5, cx + r * 1.08, cabeca_y + r * 0.9, cab)
        piscar = (t * 0.9 + fase) % 3.4 < 0.12
        rosto(c, cx, cabeca_y + 2 * s, r, expr, olhar, piscar)
    return cx, cabeca_y, sh_y


# ------------------------------------------------------------------ cenas
def cena_0(p, t):   # fruta brilhando, câmera aproxima, serpente no galho
    M = MOODS["dia"]
    c = Tela(); ceu_e_colinas(c, M, t); chao(c, M)
    z = 1 + 0.55 * ease(p)
    c.d  # ponto de zoom: fruta
    arvore_do_bem_e_mal(c, M, 270, 560, 300 * z, t, 1.0)
    # sombra da serpente no galho
    gx = 270 + (-0.04 + 0.0) * 300
    ox = (t * 18) % 120
    cob = [(150 + k * 12 + math.sin(k * 0.8 + t * 3) * 4, 330 + math.sin(k * 0.5 + t * 2) * 5) for k in range(10)]
    if p > 0.3:
        cobra(c, [(x, y) for x, y in cob], 6.5)
    return c.saida()


def cena_1(p, t):   # barro vira Adão, sopro dourado
    M = MOODS["dia"]
    c = Tela(); ceu_e_colinas(c, M, t); chao(c, M)
    arvore(c, M, 90, 480, 170, t, 0.2); arvore(c, M, 460, 490, 190, t, 1.4)
    # raios da luz de Deus vindo do alto
    for k in range(-3, 4):
        a = k * 0.13
        c.poly([(270, -20), (270 + math.tan(a - 0.05) * 560, 540), (270 + math.tan(a + 0.05) * 560, 540)],
               (255, 236, 160, int(40 + 25 * math.sin(t * 2 + k))))
    barro = mix(PELE_ADAO, "#6E4A33", 1 - ease(seg(p, 0.35, 0.65)))
    erguer = ease(seg(p, 0.0, 0.4))
    # montinho de barro
    c.elip(270, 546, 70 - 20 * erguer, 14, mix("#6E4A33", "#000000", 0.1))
    if erguer > 0.02:
        s = 0.95 * erguer
        sq = 1 + 0.1 * math.sin(erguer * 12) * (1 - erguer)
        pessoa(c, 270, 546, s, "adao", t, bracos=(10 + 8 * math.sin(t * 2), 10), expr="dorme" if p < 0.7 else "espanto",
               olhar=(0, 0), pele=barro, veste="pequena")
    # sopro dourado: partículas em espiral até o nariz
    if 0.35 < p < 0.75:
        k = seg(p, 0.35, 0.7)
        for n in range(14):
            u = (n / 14 + t * 0.6) % 1
            ang = u * 9 + n
            rr = (1 - u) * 90
            c.circ(270 + math.cos(ang) * rr * 0.9, 380 + (1 - u) * -40 + math.sin(ang) * rr * 0.4, 3.5, (255, 226, 130, int(230 * k)))
    return c.saida()


def cena_2(p, t):   # animais passam, Adão dá nome
    M = MOODS["dia"]
    c = Tela(); ceu_e_colinas(c, M, t); chao(c, M, 470)
    arvore(c, M, 60, 480, 200, t, 0.5); arvore(c, M, 490, 470, 160, t, 2.0)
    # animais passam da direita para a esquerda, em fila
    tipos = ["veado", "leao", "ovelha"]
    for k, tp in enumerate(tipos):
        x = 640 - ((p * 1.5 + k * 0.38) % 1.4) * 740
        bicho(c, x, 560 + (k % 2) * 4, 1.15, tp, t + k, face=-1)
    for k in range(4):
        passaro(c, (130 + k * 90 + t * 20) % 600 - 30, 250 + math.sin(t * 2 + k) * 14 + k * 12, 1.0, t + k)
    # Adão estica a mão ao animal que passa (antecipação: recua antes)
    ant = math.sin(min(1, (p * 3) % 1) * math.pi)
    pessoa(c, 150, 580, 1.0, "adao", t, bracos=(10, 40 + 70 * ant), expr="calma", olhar=(1, 0))
    return c.saida()


def cena_3(p, t):   # Adão dorme profundamente, Deus tira a costela, Eva surge da luz
    M = MOODS["tarde"]
    c = Tela(); ceu_e_colinas(c, M, t); chao(c, M)
    arvore(c, M, 70, 480, 200, t, 0.1); arvore(c, M, 470, 485, 180, t, 1.7)
    resp = math.sin(t * 1.8) * 1.6          # respiração lenta de quem dorme
    chao_y = 566
    c.zoom(1.55, 275, chao_y)           # Adão grande, em primeiro plano
    # sombra e "cama" de grama e flores
    c.elip(205, chao_y + 4, 125, 9, (0, 0, 0, 70))
    c.elip(205, chao_y - 3, 112, 9, mix(M["chao"], "#8FBF5A", 0.5))
    for k in range(7):
        fx = 110 + k * 28
        c.linha([(fx, chao_y - 4), (fx + 2, chao_y - 14 - (k % 3) * 3)], 1.3, "#3E8E4A")
        c.circ(fx + 2, chao_y - 15 - (k % 3) * 3, 2.6, ("#F5E6C8", "#F2B6C8", "#FFD36B")[k % 3])
    # pernas (deitado de costas, cabeça à direita): coxa e canela levemente dobradas
    c.linha([(150, chao_y - 12), (196, chao_y - 15)], 15, PELE_ADAO)
    c.linha([(122, chao_y - 10), (152, chao_y - 12)], 12, PELE_ADAO)
    c.elip(114, chao_y - 9, 9, 5, mix(PELE_ADAO, "#000000", 0.15))
    # tronco (sobe e desce ao respirar) e braço ao lado
    c.poly([(190, chao_y - 4), (190, chao_y - 30 - resp), (268, chao_y - 34 - resp), (268, chao_y - 4)], PELE_ADAO)
    c.linha([(262, chao_y - 18), (216, chao_y - 12), (190, chao_y - 10)], 10, mix(PELE_ADAO, "#000000", 0.08))
    c.circ(188, chao_y - 10, 6, mix(PELE_ADAO, "#000000", 0.12))
    # folhas na cintura
    for k in range(5):
        c.poly([(196 + k * 9, chao_y - 32 - resp), (206 + k * 9, chao_y - 30 - resp), (203 + k * 9, chao_y - 10)],
               FOLHA if k % 2 else FOLHA2)
    # pescoço e cabeça (de lado, olhando para cima), cabelo e rosto adormecido
    c.rect(266, chao_y - 30 - resp, 280, chao_y - 10, mix(PELE_ADAO, "#000000", 0.08))
    hx, hy = 298, chao_y - 20 - resp * 0.5
    c.circ(hx, hy, 21, PELE_ADAO)
    c.poly([(hx - 20, hy - 4), (hx - 14, hy - 20), (hx + 6, hy - 22), (hx + 20, hy - 8), (hx + 8, hy - 12), (hx - 8, hy - 10)], CAB_ADAO)
    c.linha([(hx + 2, hy - 2), (hx + 12, hy - 4)], 1.6, "#2A1A12")        # olho fechado
    c.linha([(hx + 4, hy - 9), (hx + 14, hy - 10)], 1.4, "#2A1A12")
    c.linha([(hx + 8, hy + 10), (hx + 15, hy + 10)], 1.4, "#7A2A22")
    # "z z z" subindo
    for k in range(3):
        u = (t * 0.35 + k / 3) % 1
        zx, zy = hx + 18 + u * 14, hy - 30 - u * 50
        sz = 7 + k * 2
        for dd in (0, 1.2):
            c.linha([(zx - sz * 0.5, zy - sz * 0.5 + dd), (zx + sz * 0.5, zy - sz * 0.5 + dd),
                     (zx - sz * 0.5, zy + sz * 0.5 + dd), (zx + sz * 0.5, zy + sz * 0.5 + dd)], 1.4,
                    (255, 255, 255, int(220 * (1 - u))))
    # Deus tira a costela: luz dourada no lado do Adão e a costela sobe em arco
    k = seg(p, 0.08, 0.38)
    if 0 < k < 1:
        for r, a in ((26, 60), (16, 110)):
            c.circ(232, chao_y - 20, r * (0.6 + k), (255, 226, 130, int(a * math.sin(k * math.pi))))
        rx = 232 + 110 * ease(k)
        ry = chao_y - 34 - 130 * math.sin(k * math.pi * 0.9) - 40 * ease(k)
        c.linha([(rx - 7, ry + 8), (rx - 8, ry), (rx, ry - 6), (rx + 8, ry)], 3.2, (255, 244, 200, 255))
    c.zoom(1.0)
    # coluna de luz e Eva surgindo com um "pop" (escala passa um pouco do tamanho final)
    e = ease(seg(p, 0.35, 0.8))
    for w, a in ((62, 70), (44, 90), (28, 120)):
        c.poly([(448 - w * 0.4, 260), (448 + w * 0.4, 260), (448 + w, 565), (448 - w, 565)], (255, 236, 160, int(a * min(1, e * 2))))
    if e > 0.02:
        over = 1 + 0.12 * math.sin(min(1, e) * math.pi)
        pessoa(c, 448, 568, 0.95 * e * over, "eva", t, bracos=(12 + 28 * e, 12 + 28 * e),
               expr="espanto" if e < 0.9 else "calma", olhar=(-1, 0), fase=0.6)
    # no fim, Adão acorda sorrindo: coração de luz sobe
    if p > 0.85:
        u = seg(p, 0.85, 1.0)
        c.circ(300, chao_y - 70 - 30 * u, 6 + 2 * math.sin(t * 6), (255, 120, 150, int(230 * (1 - u * 0.6))))
    return c.saida()


def cena_4(p, t):   # os dois caminham de costas ao pôr do sol
    M = MOODS["tarde"]
    c = Tela(); ceu_e_colinas(c, M, t); chao(c, M)
    for k, x in enumerate((60, 190, 380, 480)):
        arvore(c, M, x, 480 + (k % 2) * 6, 130 + (k % 3) * 40, t, k)
    # folhas caindo
    for k in range(12):
        fx = (k * 47 + t * 15 * (1 + k % 3 * 0.2)) % 600 - 30
        fy = (k * 83 + t * 40) % 560 + 140
        c.circ(fx, fy, 3, mix("#F5C26B", FOLHA, (k % 3) / 3))
    avanco = p * 10
    pessoa(c, 205, 560, 0.85, "adao", t, caminhar=t * 4, bracos=(12, 20), costas=True, inclina=0.0)
    pessoa(c, 330, 565, 0.8, "eva", t, caminhar=t * 4 + 1.2, bracos=(10, 14), costas=True, fase=1.4)
    return c.saida()


def cena_5(p, t):   # a árvore proibida, luz fria
    M = MOODS["frio"]
    c = Tela(); ceu_e_colinas(c, M, t); chao(c, M)
    arvore(c, M, 60, 490, 170, t, 0.3); arvore(c, M, 490, 490, 160, t, 1.2)
    arvore_do_bem_e_mal(c, M, 270, 565, 320, t, 1.0)
    # placa de luz: raio frio apontando para a árvore
    for k in range(-2, 3):
        a = k * 0.16
        c.poly([(270, -20), (270 + math.tan(a - 0.03) * 600, 570), (270 + math.tan(a + 0.03) * 600, 570)], (200, 220, 255, 35))
    pessoa(c, 110, 575, 0.7, "adao", t, bracos=(10, 100), expr="calma", olhar=(1, 0))
    pessoa(c, 430, 578, 0.68, "eva", t, bracos=(10, 12), expr="duvida", olhar=(-1, 0), fase=2.0)
    return c.saida()


def cena_6(p, t):   # serpente desliza pelo galho até o rosto de Eva
    M = MOODS["frio"]
    c = Tela(); ceu_e_colinas(c, M, t); chao(c, M)
    arvore(c, M, 90, 490, 180, t, 0.3)
    arvore_do_bem_e_mal(c, M, 150, 580, 330, t, 0.6)
    # Eva grande à direita
    pessoa(c, 410, 590, 1.02, "eva", t, bracos=(14, 16), expr="duvida", olhar=(-1, 0), fase=1.0)
    k = ease(seg(p, 0.05, 0.85))
    alvo = (338, 360)
    pts = []
    for n in range(26):
        u = n / 25
        x = 90 + (alvo[0] - 90) * u * k + math.sin(u * 9 + t * 4) * 9 * (1 - 0.3 * u)
        y = 300 + (alvo[1] - 300) * u * k + math.sin(u * 7 + t * 3) * 7
        pts.append((x, y))
    # cauda presa no galho
    c.linha([(90, 300), (330, 300)], 7, M["tronco"])
    pt, ang = cobra(c, pts, 10.0)
    lingua(c, pt, ang, t, 10.0)
    return c.saida()


def cena_7(p, t):   # close de Eva em dúvida, fruta refletida nos olhos
    M = MOODS["frio"]
    c = Tela(); c.rect(0, 0, VW, VH, mix(M["ceu"][2], "#000000", 0.25))
    for r, a in ((340, 40), (260, 60), (180, 90)):
        c.circ(270, 430, r, mix(M["ceu"][2], "#000000", 0.25 - a * 0.002) if False else (255, 230, 150, int(a * 0.25)))
    ap = 1.9 + 0.2 * ease(p)
    cx, cy = 270, 440
    r = 22 * ap * 3.0
    # cabelo atrás
    c.elip(cx, cy - r * 0.1, r * 1.2, r * 1.35, CAB_EVA)
    c.circ(cx, cy, r, PELE_EVA)
    c.elip(cx, cy - r * 0.55, r * 1.1, r * 0.62, CAB_EVA)
    c.rect(cx - r * 1.1, cy - r * 0.5, cx - r * 0.82, cy + r * 1.2, CAB_EVA)
    c.rect(cx + r * 0.82, cy - r * 0.5, cx + r * 1.1, cy + r * 1.2, CAB_EVA)
    olhar_x = -1 + 2 * ease(seg(math.sin(t * 1.3) * 0.5 + 0.5, 0.0, 1.0)) * 0.0
    for sg in (-1, 1):
        ex, ey = cx + sg * r * 0.38, cy - r * 0.03
        c.elip(ex, ey, r * 0.2, r * 0.22 * (0.15 if (t * 0.9) % 3.4 < 0.12 else 1), "#FFFFFF")
        c.circ(ex - r * 0.04, ey, r * 0.12, "#4A2A18")
        c.circ(ex - r * 0.04, ey, r * 0.07, "#1A0E08")
        # reflexo da fruta, aparece junto com o desejo
        a = int(255 * ease(seg(p, 0.3, 0.6)))
        c.circ(ex - r * 0.08, ey - r * 0.03, r * 0.065, (217, 57, 47, a))
        c.circ(ex + r * 0.04, ey - r * 0.08, r * 0.025, (255, 255, 255, 220))
        by = cy - r * 0.42 + (-r * 0.14 if sg > 0 else 0) * ease(seg(p, 0, 0.3))
        c.linha([(ex - r * 0.2, by + r * 0.03), (ex + r * 0.2, by - r * 0.03)], 4, "#4A2A18")
    c.linha([(cx - r * 0.18, cy + r * 0.52), (cx + r * 0.2, cy + r * 0.44)], 3.2, "#7A2A22")
    # sombra da serpente cruzando o rosto
    sx = -60 + (p * 1.6 % 1.0) * 660
    c.d.polygon(c.P([(sx - 18, 0), (sx + 18, 0), (sx + 48, VH), (sx + 12, VH)]), fill=(0, 0, 0, 40))
    return c.saida()


def cena_8(p, t):   # Eva pega a fruta, Adão morde
    M = MOODS["frio"]
    c = Tela(); ceu_e_colinas(c, M, t); chao(c, M)
    arvore(c, M, 60, 490, 170, t, 0.3)
    colhida = p > 0.3
    arvore_do_bem_e_mal(c, M, 270, 570, 330, t, 0.8, colhida=colhida)
    k1 = ease(seg(p, 0.05, 0.3))   # antecipação: mão recua um pouco, depois estica
    recuo = -10 * math.sin(k1 * math.pi * 1.0) * (1 if k1 < 1 else 0)
    ang_eva = 20 + 140 * k1 + recuo
    if p < 0.55:
        pessoa(c, 410, 590, 0.95, "eva", t, bracos=(12, ang_eva), expr="duvida", olhar=(-1, -0.3), fase=1.0)
    else:
        pessoa(c, 410, 590, 0.95, "eva", t, bracos=(12, 70), expr="calma", olhar=(-1, 0), fase=1.0)
    k2 = ease(seg(p, 0.55, 0.9))
    pessoa(c, 130, 590, 0.95, "adao", t, bracos=(10, 40 + 100 * k2 * (1 - k2 * 0.4)), expr="calma" if p < 0.8 else "espanto", olhar=(1, 0))
    # fruta em trânsito da árvore ao Adão
    if p > 0.3:
        u = ease(seg(p, 0.3, 0.7))
        fx = 360 + (190 - 360) * u
        fy = 400 - 90 * math.sin(u * math.pi) + 90 * u
        fruta(c, fx, fy, 11, 1.0 - u, t)
    return c.saida()


def cena_9(p, t):   # luz cinza, os dois se escondem
    M0, M1 = MOODS["frio"], MOODS["cinza"]
    k = ease(seg(p, 0.0, 0.5))
    M = {key: (mix(M0[key], M1[key], k) if isinstance(M0[key], str) else [mix(a, b, k) for a, b in zip(M0[key], M1[key])])
         if key not in ("sx", "sy") else M1[key] for key in M0}
    c = Tela(); ceu_e_colinas(c, M, t); chao(c, M)
    for x, h in ((70, 220), (210, 260), (350, 240), (480, 230)):
        arvore(c, M, x, 540, h, t, x)
    # eles se encolhem atrás das árvores: vão para trás de troncos
    k2 = ease(seg(p, 0.35, 0.9))
    x_a = 190 - 60 * k2
    pessoa(c, x_a, 580, 0.78, "adao", t, bracos=(60 - 40 * k2, 60 - 40 * k2), expr="vergonha", veste="grande", cabeca_baixa=k2, olhar=(0, 1))
    pessoa(c, 330 + 50 * k2, 585, 0.74, "eva", t, bracos=(70 - 40 * k2, 70 - 40 * k2), expr="vergonha", veste="grande", cabeca_baixa=k2, olhar=(0, 1), fase=1.1)
    # troncos grossos na frente para esconder
    c.rect(150 - 28 * k2 * 0, 330, 150, 600, M["tronco"]) if False else None
    c.rect(94, 360, 124 + 26 * k2, 590, M["tronco"])
    c.rect(390 - 26 * k2, 360, 430, 590, M["tronco"])
    return c.saida()


def cena_10(p, t):   # Adão aponta Eva, Eva aponta a serpente
    M = MOODS["cinza"]
    c = Tela(); ceu_e_colinas(c, M, t); chao(c, M)
    arvore(c, M, 60, 490, 200, t, 0.3); arvore(c, M, 490, 485, 180, t, 1.6)
    k1 = ease(seg(p, 0.1, 0.35))
    k2 = ease(seg(p, 0.5, 0.75))
    # sombras longas no chão
    c.elip(150, 590, 60, 8, (0, 0, 0, 60)); c.elip(330, 595, 60, 8, (0, 0, 0, 60))
    pessoa(c, 150, 580, 0.95, "adao", t, bracos=(10, 12 + 78 * k1 - 0 * k2), expr="triste", olhar=(1, 0), veste="grande", inclina=0.0)
    pessoa(c, 330, 585, 0.92, "eva", t, bracos=(10 + 80 * k2, 12), expr="triste", olhar=(1, 0), veste="grande", fase=1.0)
    # serpente à direita, rastejando e recuando (a "culpada")
    pts = [(505 - k * 14 + math.sin(k * 0.9 + t * 3) * 3, 592 - 6 * math.sin(k * 0.8 + t * 3)) for k in range(14, -1, -1)]
    pts = pts[::-1][::-1]
    pt, ang = cobra(c, [(x, y) for x, y in sorted(pts, key=lambda q: q[0], reverse=True)][::-1][::-1], 11.0)
    lingua(c, pt, ang, t, 11.0)
    return c.saida()


def cena_11(p, t):   # pé esmaga a cabeça da serpente, em silhueta contra a luz
    M = MOODS["dourado"]
    c = Tela(); c.rect(0, 0, VW, VH, M["ceu"][1])
    for r, a in ((380, 0.18), (290, 0.28), (210, 0.4), (140, 0.6), (90, 1.0)):
        c.circ(270, 330, r, mix(M["ceu"][1], "#FFFFFF", a * 0.8))
    for k in range(18):  # raios
        ang = k / 18 * 6.28 + t * 0.1
        c.poly([(270, 330), (270 + math.cos(ang - 0.03) * 700, 330 + math.sin(ang - 0.03) * 700),
                (270 + math.cos(ang + 0.03) * 700, 330 + math.sin(ang + 0.03) * 700)], (255, 255, 255, 40))
    sil = "#1A1420"
    c.rect(0, 540, VW, VH, sil)
    # serpente em silhueta, ondulando; cabeça no chão
    cob = [(60 + k * 22, 535 - math.sin(k * 0.8 + t * 2.5) * 6 * (1 - ease(seg(p, 0.5, 0.7)))) for k in range(14)]
    c.d  # silhueta: desenha como cobra com cor sil
    for k in range(13):
        w = 6 + k * 0.7
        c.linha([cob[k], cob[k + 1]], w, sil)
    c.poly([(cob[-1][0] + 18, cob[-1][1]), (cob[-1][0] - 4, cob[-1][1] - 10), (cob[-1][0] - 4, cob[-1][1] + 10)], sil)
    # pé desce (antecipação: sobe um pouco antes de pisar)
    k = seg(p, 0.15, 0.7)
    desc = ease(k) if k < 1 else 1
    sub = -22 * math.sin(min(1, k * 2) * math.pi) * (1 if k < 0.5 else 0)
    px, py = 345, 120 + 360 * desc + sub
    c.poly([(px - 22, -10), (px + 22, -10), (px + 17, py - 40), (px + 20, py - 14), (px + 44, py + 8),
            (px + 46, py + 18), (px - 30, py + 18), (px - 26, py - 14), (px - 17, py - 40)], sil)
    for d in (1, 2, 3, 4):
        c.circ(px + 28 + d * 5, py + 14, 3.2, sil)
    if k >= 1:  # impacto: anel de luz
        q = seg(p, 0.7, 1.0)
        c.d.ellipse((( px - 60 * q) * RS, (538 - 18 * q) * RS, (px + 60 * q) * RS, (538 + 18 * q) * RS), outline=(255, 240, 200, int(220 * (1 - q))), width=int(4 * RS))
    return c.saida()


def cena_12(p, t):   # roupas de pele, portão, querubim e espada de fogo
    M = MOODS["tarde"]
    c = Tela(); ceu_e_colinas(c, M, t); chao(c, M)
    # portão do jardim à direita, com folhas
    for x in (330, 480):
        arvore(c, M, x, 500, 200, t, x)
    esq = ease(seg(p, 0.1, 0.55))
    # portão: dois batentes
    c.rect(360, 330, 380, 580, "#5B4A3A"); c.rect(430, 330, 450, 580, "#5B4A3A")
    c.poly([(360, 330), (405, 290), (450, 330)], "#6E5A46")
    for y in range(350, 580, 22):
        c.rect(380, y, 430, y + 6, "#5B4A3A")
    # espada de fogo girando + querubim (triângulo = perigo)
    ang = t * 5
    for k in range(8):
        a = ang + k * 0.12
        r = 60 - k * 5
        c.poly([(405 + math.cos(a) * 14, 420 + math.sin(a) * 14), (405 + math.cos(a) * r, 420 + math.sin(a) * r),
                (405 + math.cos(a + 0.25) * (r - 10), 420 + math.sin(a + 0.25) * (r - 10))], (255, 140 + k * 12, 40, 230 - k * 20))
    c.circ(405, 420, 8, "#FFD36B")
    asa = math.sin(t * 3) * 4
    c.poly([(405, 370), (360, 350 + asa), (380, 395)], "#F5E6C8"); c.poly([(405, 370), (450, 350 + asa), (430, 395)], "#F5E6C8")
    c.circ(405, 380, 10, "#D9A441")
    # casal de túnica de pele caminhando para a esquerda, de costas para o portão (olham para frente)
    x = 250 - 110 * esq
    pessoa(c, x, 570, 0.88, "adao", t, caminhar=t * 3.5, bracos=(10, 12), expr="triste", veste="pele", cabeca_baixa=0.6, olhar=(-1, 1), inclina=-0.1)
    pessoa(c, x + 105, 575, 0.82, "eva", t, caminhar=t * 3.5 + 1.0, bracos=(10, 12), expr="triste", veste="pele", cabeca_baixa=0.6, olhar=(-1, 1), inclina=-0.1, fase=1.2)
    return c.saida()


def cena_13(p, t):   # dois irmãos, altar, um olha para trás
    M = MOODS["frio"]
    M = MOODS["tarde"]
    c = Tela(); ceu_e_colinas(c, M, t); chao(c, M)
    arvore(c, M, 60, 485, 150, t, 0.3)
    # altar de pedras, com fumaça
    for dx, dy, w in ((0, 0, 60), (6, -16, 44), (14, -30, 28)):
        c.rect(260 + dx - w / 2, 570 + dy - 16, 260 + dx + w / 2, 570 + dy, "#8A8478")
    for k in range(6):
        u = (t * 0.5 + k / 6) % 1
        c.circ(274 + math.sin(u * 8 + k) * 8, 525 - u * 130, 6 + 5 * u, (240, 240, 240, int(150 * (1 - u))))
    pessoa(c, 130, 580, 0.88, "adao", t, bracos=(10, 12), expr="calma", olhar=(1, 0), veste="pele", pele="#C98A5B")
    # o irmão de cabelo escuro, olhar para trás por cima do ombro
    pessoa(c, 410, 580, 0.88, "adao", t, bracos=(14, 10), expr="triste", olhar=(-1, 0), veste="pele", pele="#B97A4B", fase=0.8)
    return c.saida()


def cena_14(p, t):   # volta à fruta brilhando
    return cena_0(0.0, t)


CENAS = [cena_0, cena_1, cena_2, cena_3, cena_4, cena_5, cena_6, cena_7, cena_8, cena_9,
         cena_10, cena_11, cena_12, cena_13, cena_14]


def render(i, p, t, ep="parte2"):
    if ep == "parte6":
        import animacao2d_p6
        return animacao2d_p6.CENAS[i](min(max(p, 0.0), 1.0), t)
    if ep == "parte5":
        import animacao2d_p5
        return animacao2d_p5.CENAS[i](min(max(p, 0.0), 1.0), t)
    if ep == "parte4":
        import animacao2d_p4
        return animacao2d_p4.CENAS[i](min(max(p, 0.0), 1.0), t)
    if ep == "parte3":
        import animacao2d_p3
        return animacao2d_p3.CENAS[i](min(max(p, 0.0), 1.0), t)
    return CENAS[i](min(max(p, 0.0), 1.0), t)


if __name__ == "__main__":
    import sys
    os = __import__("os")
    out = sys.argv[1] if len(sys.argv) > 1 else "/tmp/prev2d"
    os.makedirs(out, exist_ok=True)
    for i in range(len(CENAS)):
        render(i, 0.7, 5.0 + i).resize((270, 480)).save(f"{out}/c{i:02d}.png")
    folha = Image.new("RGB", (270 * 5, 480 * 3))
    for i in range(15):
        folha.paste(Image.open(f"{out}/c{i:02d}.png"), ((i % 5) * 270, (i // 5) * 480))
    folha.save(f"{out}/folha.png")
