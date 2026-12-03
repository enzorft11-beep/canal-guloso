"""Animação 2D plana da Parte 4 (Noé e o dilúvio), mesmo estilo das Partes 2 e 3.

Color script: azul-noite com luz dourada na porta (gancho) -> cinza (mundo ruim) -> dourado
sobre Noé -> laranja do trabalho -> dourado dos animais -> escuro e frio (porta fecha) ->
azul-escuro e cinza (dilúvio) -> cinza calmo (flutuando) -> clareia (pomba) -> arco-íris ->
amanhecer dourado com a cruz -> azul-roxo (torre) -> volta ao azul-noite (loop).

render(i, p, t) vem de animacao2d.render(..., ep="parte4").
"""
import math

from animacao2d import (MOODS, PELE_ADAO, RS, VH, VW, Tela, bicho, ceu_e_colinas, chao, ease, mix, pessoa, seg)
from animacao2d_p3 import SIL, brilho, campo, feixe, lerp_mood, sil_pessoa  # noqa: F401 (registra MOODS noite)

OURO = "#E0B85C"
MADEIRA, MADEIRA2, MADEIRA3 = "#8B5E3C", "#6B4527", "#4A2F1A"

MOODS["crepusculo"] = dict(ceu=["#1B2340", "#2A3560", "#44497A", "#7A5E86"], sol="#F2C27A", sx=90, sy=330,
                           col1="#2A3050", col2="#1F243E", chao="#1B2236", chao2="#151A2B",
                           tronco="#14141C", folha="#1B2230")
MOODS["mar"] = dict(ceu=["#6F7A88", "#7C8794", "#8995A2", "#98A4B0"], sol="#D5DCE4", sx=400, sy=170,
                    col1="#5E6B78", col2="#4E5A66", chao="#3D5566", chao2="#34495A",
                    tronco="#2B2B33", folha="#3D5566")

NOE = dict(quem="adao", veste="pele", roupa="#B7A27C", cabelo="#9A9A9A", pele=PELE_ADAO)
FILHO = dict(quem="adao", veste="pele", roupa="#7A8A5A", cabelo="#2A1A10")
MULHER = dict(quem="eva", veste="pele", roupa="#9A5A4A", cabelo="#4A2A18")


def arca(c, cx, yb, w=300, h=96, feito=1.0, porta=0.0, luz=0.0):
    """Arca de lado. feito: 0..1 (casco sobe). porta: 0 aberta .. 1 fechada. luz: brilho dourado na porta aberta."""
    hh = h * feito
    x0, x1 = cx - w / 2, cx + w / 2
    # casco
    c.poly([(x0 + 26, yb), (x1 - 26, yb), (x1 + 8, yb - hh), (x0 - 8, yb - hh)], MADEIRA)
    c.poly([(x0 + 26, yb), (x1 - 26, yb), (x1 - 20, yb - hh * 0.22), (x0 + 20, yb - hh * 0.22)], MADEIRA2)
    for k in range(1, 5):
        y = yb - hh * k / 5
        c.linha([(x0 + 26 - 8 * k / 5 * 3.4 + 22, y), (x1 - 26 + 8 * k / 5 * 3.4 - 22, y)], 1.4, (0, 0, 0, 55))
    if feito < 0.99:   # costelas à mostra
        for k in range(9):
            x = x0 + 20 + k * (w - 40) / 8
            c.linha([(x, yb), (x, yb - h * 1.05)], 3, MADEIRA3)
        return None
    # 2 andares da casa
    c.rect(cx - w * 0.36, yb - hh - 46, cx + w * 0.36, yb - hh + 2, MADEIRA2)
    c.rect(cx - w * 0.28, yb - hh - 84, cx + w * 0.28, yb - hh - 44, MADEIRA)
    for k in range(1, 4):
        c.linha([(cx - w * 0.36, yb - hh - 46 + k * 12), (cx + w * 0.36, yb - hh - 46 + k * 12)], 1.2, (0, 0, 0, 55))
    c.poly([(cx - w * 0.33, yb - hh - 82), (cx, yb - hh - 118), (cx + w * 0.33, yb - hh - 82)], MADEIRA3)
    for k in range(5):
        c.rect(cx - w * 0.24 + k * w * 0.105, yb - hh - 74, cx - w * 0.24 + k * w * 0.105 + 10, yb - hh - 62, "#1A120A")
    # porta lateral
    px0, px1, py0, py1 = cx - w * 0.06, cx + w * 0.07, yb - hh * 0.84, yb - 8
    c.rect(px0 - 4, py0 - 4, px1 + 4, py1, MADEIRA3)
    interior = "#120A0A" if luz < 0.05 else mix("#2B1A0E", "#F6D27A", luz)
    c.rect(px0, py0, px1, py1, interior)
    if luz > 0.05:
        brilho(c, (px0 + px1) / 2, (py0 + py1) / 2, 110 * luz, (255, 220, 130), 70)
    fecha = ease(porta)
    if fecha > 0:
        c.rect(px0, py0, px0 + (px1 - px0) * fecha, py1, MADEIRA)
        for k in range(1, 6):
            y = py0 + (py1 - py0) * k / 6
            c.linha([(px0, y), (px0 + (px1 - px0) * fecha, y)], 1.2, (0, 0, 0, 70))
    return (px0, py0, px1, py1)


def nuvens_pesadas(c, t, n=7, y=90, cor=(12, 16, 26, 235)):
    for k in range(n):
        x = (k * 110 + t * (10 + k * 3)) % (VW + 240) - 120
        c.elip(x, y + (k % 3) * 58, 120, 34, cor)


def chuva(c, t, dens, ang=9, cor=(190, 205, 230, 120)):
    for k in range(int(80 * dens)):
        x = (k * 47 + t * 120) % (VW + 60) - 30
        y = (k * 91 + t * 520) % (VH + 80) - 40
        c.linha([(x, y), (x - ang, y + 26)], 1.2, cor)


def ceu_faixas(c, M, topo=0, base=500):
    n = len(M["ceu"])
    f = (base - topo) / n
    for k, cor in enumerate(M["ceu"]):
        c.rect(0, topo + k * f, VW, topo + (k + 1) * f + 1, cor)


# ------------------------------------------------------------------ cenas
def cena_0(p, t):   # gancho: a porta da arca se fecha sozinha numa luz dourada, Noé dentro olhando
    M = MOODS["crepusculo"]
    c = Tela()
    c.zoom(1 + 0.30 * ease(p), 215, 560)
    ceu_e_colinas(c, M, t)
    chao(c, M)
    c.poly([(0, 640), (150, 560), (330, 540), (540, 600), (540, 960), (0, 960)], "#161B2E")
    k = 1 - ease(seg(p, 0.15, 0.7))
    arca(c, 270, 600, 330, 112, 1.0, porta=1 - k, luz=0.3 + 0.7 * k)
    if k > 0.2:  # Noé dentro, em silhueta contra a luz
        sil_pessoa(c, 270 + 10, 590, 0.32 * k + 0.05, t=t, cor=(18, 10, 8))
    for i in range(6):
        u = (t * 0.25 + i / 6) % 1
        c.circ(240 + math.sin(u * 6 + i) * 18, 560 - u * 150, 2, (255, 225, 150, int(190 * (1 - u))))
    return c.saida()


def cena_1(p, t):   # o mundo piorou: cidade em silhuetas, céu cinza, fenda de luz triste
    M = MOODS["cinza"]
    c = Tela()
    c.zoom(1 + 0.04 * ease(p), 270, 480)
    ceu_faixas(c, M, 0, 560)
    nuvens_pesadas(c, t, 8, 70, (60, 62, 70, 230))
    c.poly([(255, 0), (285, 0), (300, 140), (240, 140)], (255, 235, 190, int(55 * (1 - 0.5 * ease(p)))))
    c.rect(0, 560, VW, VH, "#2A2B31")
    alturas = [90, 150, 110, 190, 130, 170, 100, 160, 120, 180, 95, 140]
    for k, h in enumerate(alturas):
        x = k * 46 - 10
        c.rect(x, 560 - h, x + 44, 560, "#17181D")
        for j in range(int(h // 34)):
            if (k + j) % 3:
                c.rect(x + 8, 560 - h + 12 + j * 34, x + 16, 560 - h + 24 + j * 34, "#6A2D2D")
    for k in range(10):   # fumaça subindo
        u = (t * 0.18 + k / 10) % 1
        c.elip(30 + k * 54 + math.sin(u * 5 + k) * 8, 540 - u * 260, 10 + 12 * u, 8 + 9 * u, (40, 40, 46, int(130 * (1 - u))))
    for k in range(7):   # figuras pequenas no chão
        sil_pessoa(c, 40 + k * 78 + math.sin(t + k) * 4, 770 + (k % 2) * 40, 0.42, braco=70 * (k % 2), t=t + k, cor="#101015")
    return c.saida()


def cena_2(p, t):   # Noé sozinho, um feixe de luz dourada cai só sobre ele
    M = lerp_mood("frio", "dourado", ease(seg(p, 0.05, 0.6)))
    c = Tela()
    c.zoom(1 + 0.18 * ease(p), 270, 560)
    ceu_e_colinas(c, M, t)
    chao(c, M)
    campo(c, t, 560, 700, linhas=4, cor="#B89A4A", escuro=0.2)
    a = int(80 * ease(seg(p, 0.1, 0.55)))
    feixe(c, 215, 335, 760, 150, 390, a, (255, 230, 160))
    brilho(c, 270, 740, 130 * ease(seg(p, 0.1, 0.55)), (255, 225, 150), 60)
    pessoa(c, 270, 700, 1.05, t=t, bracos=(10 + 30 * ease(seg(p, 0.3, 0.9)), 12 + 30 * ease(seg(p, 0.3, 0.9))),
           expr="calma", olhar=(0, -1), **NOE)
    return c.saida()


def cena_3(p, t):   # Noé e os filhos montam a arca: martelos, o casco cresce
    M = MOODS["tarde"]
    c = Tela()
    c.zoom(1 + 0.10 * ease(p), 270, 560)
    ceu_e_colinas(c, M, t)
    chao(c, M)
    feito = 0.35 + 0.65 * ease(seg(p, 0.1, 0.95))
    arca(c, 270, 640, 340, 112, feito if feito < 0.99 else 1.0)
    for k, (x, ph) in enumerate(((90, 0.0), (450, 1.6))):
        bat = abs(math.sin(t * 5 + ph))
        pessoa(c, x, 790, 0.62, t=t, bracos=(10, 120 + 40 * bat), expr="calma", fase=ph, olhar=(1 if x < 270 else -1, 0), **FILHO)
        c.linha([(x + (28 if x < 270 else -28), 700 - 20 * bat), (x + (62 if x < 270 else -62), 650 - 16 * bat)], 4, "#4A2F1A")
    pessoa(c, 270, 800, 0.78, t=t, bracos=(10, 100 + 30 * abs(math.sin(t * 4.2))), expr="calma", olhar=(0, -1), **NOE)
    for i in range(5):  # serragem dourada
        u = (t * 0.5 + i / 5) % 1
        c.circ(150 + i * 60, 700 - u * 70, 1.8, (230, 200, 130, int(200 * (1 - u))))
    return c.saida()


def cena_4(p, t):   # animais sobem a rampa em pares
    M = MOODS["dourado"]
    c = Tela()
    c.zoom(1.0, 270, 560)
    ceu_e_colinas(c, M, t)
    chao(c, M)
    arca(c, 360, 560, 330, 112, 1.0, porta=0.0, luz=0.2)
    c.poly([(30, 700), (310, 520), (330, 552), (60, 730)], "#6B4A2B")
    tipos = ["ovelha", "leao", "veado"]
    for par in range(3):
        for j in range(2):
            u = (p * 1.1 + 0.18 - par * 0.30 - j * 0.07)
            if not (0.0 < u < 1.0):
                continue
            x = 40 + 270 * u
            y = 712 - 185 * u
            bicho(c, x, y, 1.15 - 0.35 * u, tipos[par], t * 0.9 + par + j, 1)
    return c.saida()


def cena_5(p, t):   # a família sobe: Noé, a mulher, 3 filhos e 3 noras; contagem de 8 luzes
    M = MOODS["tarde"]
    c = Tela()
    c.zoom(1.0, 270, 560)
    ceu_e_colinas(c, M, t)
    chao(c, M)
    arca(c, 360, 560, 330, 112, 1.0, porta=0.0, luz=0.35)
    c.poly([(30, 700), (310, 520), (330, 552), (60, 730)], "#6B4A2B")
    familia = [NOE, MULHER, FILHO, MULHER, FILHO, MULHER, FILHO, MULHER]
    entraram = 0
    for k, f in enumerate(familia):
        u = p * 1.25 + 0.12 - k * 0.12
        if u >= 1.0:
            entraram += 1
            continue
        if u <= 0.0:
            continue
        x = 40 + 270 * u
        y = 712 - 185 * u
        pessoa(c, x, y, 0.5, t=t, caminhar=t * 3 + k, bracos=(8, 8), expr="calma", fase=k, olhar=(1, 0), **f)
    for k in range(8):
        on = k < entraram
        c.circ(135 + k * 38, 150, 11, OURO if on else (255, 255, 255, 50))
        if on:
            brilho(c, 135 + k * 38, 150, 22, (255, 225, 140), 50, 2)
    return c.saida()


def cena_6(p, t):   # a porta se fecha (Deus, por fora): luz de cima, a mão de luz empurra
    M = MOODS["crepusculo"]
    c = Tela()
    c.zoom(1.5 + 0.2 * ease(p), 290, 520)
    ceu_e_colinas(c, M, t)
    chao(c, M)
    k = ease(seg(p, 0.2, 0.75))
    arca(c, 270, 600, 330, 112, 1.0, porta=k, luz=0.85 * (1 - k))
    # mão de luz: feixe vindo do alto e uma "palma" brilhando sobre a porta
    a = int(110 * ease(seg(p, 0.05, 0.3)) * (1 - 0.6 * seg(p, 0.8, 1.0)))
    feixe(c, 250, 330, 560, 262, 320, int(a * 0.7), (255, 235, 170))
    px = 262 + 22 * k
    brilho(c, px, 530, 38, (255, 235, 170), a, 3)
    c.elip(px, 530, 14, 20, (255, 244, 205, min(255, a * 2)))
    for dx in (-10, -4, 2, 8):
        c.elip(px + dx, 512, 3.5, 11, (255, 244, 205, min(255, a * 2)))
    return c.saida()


def cena_7(p, t):   # dilúvio: chuva forte, a água sobe sobre as colinas, relâmpago
    M = MOODS["noite"]
    c = Tela()
    c.zoom(1 + 0.05 * ease(p), 270, 480)
    ceu_faixas(c, M, 0, 500)
    nuvens_pesadas(c, t, 8, 80)
    c.rect(0, 500, VW, VH, "#0C1019")
    c.poly([(0, 560), (120, 470), (300, 440), (440, 480), (540, 540), (540, 700), (0, 700)], "#0A0D14")
    nivel = 800 - 420 * ease(p)
    pts = [(0, VH), (0, nivel)]
    for x in range(0, VW + 20, 20):
        pts.append((x, nivel + 6 * math.sin(x * 0.04 + t * 3)))
    pts += [(VW, VH)]
    c.poly(pts, (30, 55, 85, 235))
    c.poly([(0, nivel + 12)] + [(x, nivel + 12 + 5 * math.sin(x * 0.05 + t * 2.5)) for x in range(0, VW + 20, 20)] + [(VW, VH), (0, VH)],
           (20, 40, 65, 255))
    chuva(c, t, 0.4 + 0.6 * ease(seg(p, 0, 0.3)), 12)
    f = seg(p, 0.3, 0.42)
    f2 = seg(p, 0.75, 0.87)
    for ff, x in ((f, 150), (f2, 380)):
        if 0 < ff < 1:
            c.linha([(x, 0), (x + 20, 90), (x - 10, 130), (x + 40, 250), (x + 10, 280), (x + 70, 400)], 3.2, (255, 255, 235, int(255 * (1 - ff))))
            c.rect(0, 0, VW, VH, (230, 235, 255, int(110 * (1 - ff))))
    return c.saida()


def cena_8(p, t):   # arca flutuando num mar sem fim; o sol cruza o céu várias vezes (dias passando)
    M = MOODS["mar"]
    c = Tela()
    c.zoom(1 + 0.05 * ease(p), 270, 560)
    ceu_faixas(c, M, 0, 560)
    ciclo = (p * 3.0) % 1.0
    sx = 40 + 460 * ciclo
    sy = 330 - 230 * math.sin(math.pi * ciclo)
    for r, a in ((80, 25), (56, 45), (34, 90)):
        c.circ(sx, sy, r, (255, 240, 200, a))
    c.circ(sx, sy, 22, "#FFF1C4")
    nuvens_pesadas(c, t, 5, 120, (150, 160, 172, 170))
    c.rect(0, 560, VW, VH, "#3B5566")
    for k in range(7):
        y = 580 + k * 52
        for x in range(-20, VW + 40, 60):
            c.linha([(x + (k % 2) * 30 + math.sin(t * 1.5 + k) * 8, y), (x + 30 + (k % 2) * 30 + math.sin(t * 1.5 + k) * 8, y - 6)], 2, (255, 255, 255, 40))
    bob = math.sin(t * 1.3) * 6
    arca(c, 270, 650 + bob, 330, 112, 1.0, porta=1.0)
    ond = [(x, 690 + bob * 0.5 + 5 * math.sin(x * 0.05 + t * 2)) for x in range(0, VW + 20, 20)]
    c.poly(ond + [(VW, VH), (0, VH)], (45, 78, 100, 225))
    return c.saida()


def pomba(c, x, y, s, t, ramo=False):
    asa = math.sin(t * 11) * 14 * s
    c.poly([(x - 6 * s, y), (x - 22 * s, y - asa - 8 * s), (x + 4 * s, y - 4 * s)], "#F2F2EE")
    c.elip(x, y, 16 * s, 8 * s, "#FFFFFF")
    c.circ(x + 15 * s, y - 4 * s, 6 * s, "#FFFFFF")
    c.poly([(x + 20 * s, y - 4 * s), (x + 27 * s, y - 2 * s), (x + 20 * s, y - 1 * s)], "#E0A040")
    c.poly([(x - 6 * s, y), (x + 8 * s, y - asa * 0.6 - 4 * s), (x + 12 * s, y)], "#E6E6E0")
    if ramo:
        c.linha([(x + 26 * s, y - 2 * s), (x + 48 * s, y + 6 * s)], 2, "#4B7F3A")
        for dx, dy in ((34, 0), (40, 6), (46, 2), (50, 8)):
            c.elip(x + dx * s, y + dy * s - 3 * s, 4 * s, 2.4 * s, "#5E9B45")


def cena_9(p, t):   # Noé solta a pomba; ela volta com o ramo de oliveira
    M = lerp_mood("mar", "dourado", ease(seg(p, 0.4, 0.9)))
    c = Tela()
    ceu_faixas(c, M, 0, 560)
    c.rect(0, 560, VW, VH, mix("#3B5566", "#6E8E8A", ease(seg(p, 0.4, 1.0))))
    c.poly([(330, 560), (440, 500), (540, 520), (540, 600), (330, 600)], "#5B6A4E")
    arca(c, 150, 650, 300, 100, 1.0, porta=1.0)
    janela_x, janela_y = 150, 490
    c.rect(janela_x - 14, janela_y - 12, janela_x + 14, janela_y + 12, "#1A120A")
    pessoa(c, 150, 574, 0.34, t=t, bracos=(10, 120 if p < 0.12 else 60), expr="calma", olhar=(1, -1), **NOE)
    if p < 0.5:
        u = ease(seg(p, 0.08, 0.5))
        pomba(c, janela_x + 20 + 320 * u, janela_y - 90 * math.sin(math.pi * u) - 20 * u, 1.2, t)
    else:
        u = ease(seg(p, 0.5, 0.95))
        pomba(c, janela_x + 340 - 320 * u, janela_y - 70 * math.sin(math.pi * u) - 20 * (1 - u), 1.2, t, ramo=True)
    return c.saida()


def cena_10(p, t):   # céu limpo, o arco-íris se abre sobre a arca pousada
    M = lerp_mood("mar", "dia", ease(seg(p, 0, 0.5)))
    c = Tela()
    c.zoom(1 + 0.05 * ease(p), 270, 540)
    ceu_faixas(c, M, 0, 560)
    c.circ(430, 140, 36, "#FFF6D0")
    c.rect(0, 560, VW, VH, "#5E8A5A")
    c.poly([(0, 620), (160, 520), (330, 500), (540, 580), (540, 960), (0, 960)], "#4A7650")
    arca(c, 300, 590, 260, 90, 1.0, porta=0.0, luz=0.0)
    cores = ["#D94B4B", "#E8894A", "#EFD24F", "#5DB35E", "#4A9BD9", "#4A5FC9", "#8A55B8"]
    ab = ease(seg(p, 0.1, 0.8))
    for k, cor in enumerate(cores):
        r = 300 - k * 17
        pts = []
        n = 40
        for i in range(int(n * ab) + 1):
            ang = math.pi + math.pi * i / n
            pts.append((270 + r * math.cos(ang), 600 + r * 0.95 * math.sin(ang)))
        if len(pts) > 1:
            c.linha(pts, 15, cor)
    return c.saida()


def cena_11(p, t):   # a porta aberta ao amanhecer; luz sai dela; uma cruz de luz aparece ao fundo
    M = lerp_mood("frio", "dourado", ease(seg(p, 0, 0.5)))
    c = Tela()
    ceu_e_colinas(c, M, t)
    chao(c, M)
    c.poly([(330, 540), (440, 470), (540, 500), (540, 600), (330, 600)], mix(M["col1"], "#000000", 0.2))
    ap = ease(seg(p, 0.35, 0.95))
    cx, cy = 430, 360
    brilho(c, cx, cy + 20, 120 * ap, (255, 235, 170), int(70 * ap), 4)
    c.rect(cx - 8, cy - 70 * ap, cx + 8, cy + 90 * ap, (255, 240, 190, int(255 * ap)))
    c.rect(cx - 44 * ap, cy - 22, cx + 44 * ap, cy - 6, (255, 240, 190, int(255 * ap)))
    arca(c, 170, 640, 300, 110, 1.0, porta=0.0, luz=0.9)
    feixe(c, 150, 190, 900, 60, 300, int(60 * seg(p, 0, 0.3)), (255, 230, 160))
    for i in range(6):
        u = (t * 0.25 + i / 6) % 1
        c.circ(150 + math.sin(u * 6 + i) * 20, 600 - u * 160, 2, (255, 225, 150, int(190 * (1 - u))))
    return c.saida()


def cena_12(p, t):   # torre inacabada ao longe, céu azul-roxo
    M = dict(ceu=["#3B3F7A", "#5A4F8E", "#7A5E9A", "#A07BA6"], sol="#F4CF9A", sx=120, sy=300,
             col1="#5A4A7E", col2="#463A68", chao="#8C7A5A", chao2="#7A6A4E", tronco="#3A2A1A", folha="#6B5A3E")
    c = Tela()
    c.zoom(1 + 0.12 * ease(p), 270, 560)
    ceu_faixas(c, M, 0, 560)
    c.circ(M["sx"], M["sy"], 34, M["sol"])
    c.rect(0, 560, VW, VH, M["chao"])
    c.rect(0, 640, VW, VH, M["chao2"])
    tiers = [(300, 80), (250, 70), (200, 62), (150, 54), (104, 46), (62, 38)]
    y = 600
    for i, (w, h) in enumerate(tiers):
        c.rect(270 - w / 2, y - h, 270 + w / 2, y, mix("#B58A5A", "#000000", 0.12 * i))
        for k in range(1, 4):
            c.linha([(270 - w / 2, y - h * k / 4), (270 + w / 2, y - h * k / 4)], 1.2, (0, 0, 0, 50))
        y -= h
    c.rect(268, y - 36, 272, y, "#3A2A1A")   # guindaste
    c.linha([(270, y - 36), (330, y - 18)], 3, "#3A2A1A")
    for i in range(14):
        u = (t * 0.06 + i / 14) % 1
        c.circ(60 + i * 32, 700 + (i % 3) * 40, 3, "#2A1A14")
    return c.saida()


def cena_13(p, t):   # loop: volta à porta se fechando, como na cena 1
    return cena_0(0.0, t)


CENAS = [cena_0, cena_1, cena_2, cena_3, cena_4, cena_5, cena_6, cena_7, cena_8, cena_9, cena_10, cena_11, cena_12, cena_13]


if __name__ == "__main__":
    import os
    import sys

    from PIL import Image
    out = sys.argv[1] if len(sys.argv) > 1 else "/tmp/prev4"
    pp = float(sys.argv[2]) if len(sys.argv) > 2 else 0.8
    os.makedirs(out, exist_ok=True)
    cols = 7
    folha = Image.new("RGB", (270 * cols, 480 * 2))
    for i, f in enumerate(CENAS):
        im = f(pp, 5.0 + i).resize((270, 480))
        folha.paste(im, ((i % cols) * 270, (i // cols) * 480))
    folha.save(f"{out}/folha_p{int(pp * 100):02d}.png")
