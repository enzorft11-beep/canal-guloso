"""Animações procedurais da criação (Episódio 1).

render_luz:     oceano escuro; no momento "Aí Deus falou" a luz explode no céu.
render_planeta: o planeta se forma em 6 dias (Gênesis 1).
Ambas desenham em meia resolução com NumPy e ampliam para 1080x1920.
"""
import math

import numpy as np
from PIL import Image, ImageDraw

W, H = 1080, 1920
LW, LH = 540, 960  # resolução interna
_YY, _XX = np.mgrid[0:LH, 0:LW].astype(np.float32)


def _ease(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def _final(arr):
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    return img.resize((W, H), Image.BICUBIC)


# --------------------------------------------------------------- cena 2: luz
def render_luz(p, t, luz_em):
    """p: progresso 0..1 da cena; t: tempo absoluto; luz_em: fração em que a luz nasce."""
    hor = 560.0
    L = _ease((p - luz_em) / 0.18) if p >= luz_em else 0.0
    flash = max(0.0, 1 - abs(p - luz_em - 0.02) / 0.05) if p >= luz_em else 0.0
    lx, ly = 270.0, 330.0

    img = np.zeros((LH, LW, 3), np.float32)
    dx, dy = _XX - lx, _YY - ly
    d = np.sqrt(dx * dx + dy * dy)

    # céu: preto absoluto que vira dourado/azul profundo
    ceu_noite = np.array([3, 4, 8], np.float32)
    ceu_luz = np.array([40, 52, 90], np.float32)
    grad = (1 - _YY / hor).clip(0, 1)[..., None]
    img += ceu_noite + (ceu_luz * grad + np.array([90, 60, 20]) * (1 - grad)) * L * 0.7

    # névoa pairando sobre as águas (antes da luz)
    nevoa = (np.sin(_XX * 0.018 + t * 0.4) * np.sin(_YY * 0.03 - t * 0.25) * 0.5 + 0.5)
    nevoa *= np.exp(-((_YY - hor) / 70) ** 2)
    img += nevoa[..., None] * np.array([18, 22, 30]) * (1 - L * 0.5)

    # fonte de luz + raios
    if L > 0:
        ang = np.arctan2(dy, dx)
        raios = (np.sin(ang * 14 + t * 0.6) * 0.5 + 0.5) ** 4 + (np.sin(ang * 23 - t * 0.4) * 0.5 + 0.5) ** 6
        raio_alc = 60 + 420 * L
        brilho = np.exp(-d / (18 + 70 * L)) * 1.3 + raios * np.exp(-d / raio_alc) * 0.6
        img += brilho[..., None] * np.array([255, 225, 160]) * L

    # águas (abaixo do horizonte)
    agua = _YY > hor
    prof = ((_YY - hor) / (LH - hor)).clip(0, 1)
    freq = 0.06 / (0.15 + prof)
    ondas = np.sin(_XX * freq * 0.35 + t * 1.3 + _YY * 0.9) * np.sin(_XX * freq * 0.13 - t * 0.7)
    brilho_ondas = (ondas.clip(0, 1) ** 6)
    base_agua = np.array([4, 7, 13], np.float32) + np.array([20, 40, 70]) * L * (1 - prof[..., None] * 0.5)
    coluna = np.exp(-np.abs(_XX - lx) / (12 + (_YY - hor).clip(0) * 0.55)) * L
    reflexo = brilho_ondas * (0.08 + coluna * 3.0)
    cor_agua = base_agua + reflexo[..., None] * np.array([255, 215, 150])
    img = np.where(agua[..., None], cor_agua, img)
    # linha do horizonte iluminada
    img += (np.exp(-((_YY - hor) / 2.5) ** 2) * (0.04 + L * 0.8))[..., None] * np.array([255, 210, 150])

    img += flash * 255 * 0.7
    return _final(img)


# ----------------------------------------------------------- cena 3: planeta
_rng = np.random.default_rng(7)
_DIR_TERRA = _rng.normal(size=(16, 3)).astype(np.float32)
_DIR_TERRA /= np.linalg.norm(_DIR_TERRA, axis=1, keepdims=True)
_FREQ_TERRA = np.concatenate([_rng.uniform(2.2, 3.8, 6), _rng.uniform(6, 10, 6), _rng.uniform(14, 22, 4)]).astype(np.float32)
_AMP_TERRA = np.concatenate([np.full(6, 1.0), np.full(6, 0.4), np.full(4, 0.2)]).astype(np.float32)
_FASE_TERRA = _rng.uniform(0, 6.28, 16).astype(np.float32)
_DIR_NUVEM = _rng.normal(size=(10, 3)).astype(np.float32)
_DIR_NUVEM /= np.linalg.norm(_DIR_NUVEM, axis=1, keepdims=True)
_FREQ_NUVEM = _rng.uniform(6, 16, 10).astype(np.float32)
_FASE_NUVEM = _rng.uniform(0, 6.28, 10).astype(np.float32)

_estrelas = np.zeros((LH, LW), np.float32)
_ix = _rng.integers(0, LW, 900)
_iy = _rng.integers(0, LH, 900)
_estrelas[_iy, _ix] = _rng.uniform(0.25, 1.0, 900) ** 2

DIAS = ["DIA 1: LUZ", "DIA 2: CÉU E ÁGUAS", "DIA 3: TERRA E PLANTAS",
        "DIA 4: SOL, LUA E ESTRELAS", "DIA 5: PEIXES E AVES", "DIA 6: ANIMAIS E O HOMEM"]


def _campo(px, py, pz, dirs, freqs, fases, amps=None):
    total = np.zeros_like(px)
    for i in range(len(freqs)):
        a = 1.0 if amps is None else amps[i]
        total += a * np.sin((px * dirs[i, 0] + py * dirs[i, 1] + pz * dirs[i, 2]) * freqs[i] + fases[i])
    return total


def render_planeta(s, t, aves=True, dourado=0.0):
    """s: estágio contínuo 0..6 (um por dia de Gênesis 1).
    aves: mostra o bando no dia 5. dourado: 0..1, luz quente do 7º dia."""
    d1, d2, d3 = _ease(s), _ease(s - 1), _ease((s - 2) / 0.9)
    d4, d5, d6 = _ease((s - 3) / 0.7), _ease(s - 4), _ease((s - 5) / 1.0)

    # câmera: no dia 6 mergulha no planeta
    zoom = 1 + 1.6 * d6 ** 1.6
    R = 140 * zoom
    cx, cy = 270.0, 445.0 + 200 * d6 ** 1.5

    img = np.zeros((LH, LW, 3), np.float32)
    # estrelas (dia 4) e sol / lua
    tw = 0.6 + 0.4 * np.sin(t * 3 + _XX * 0.7)
    img += (_estrelas * tw * d4 * 255)[..., None]
    sx, sy = 40.0, 170.0
    ds = np.sqrt((_XX - sx) ** 2 + (_YY - sy) ** 2)
    sol = (np.exp(-ds / 26) * 2.2 + np.exp(-ds / 140) * 0.6) * d4
    img += sol[..., None] * np.array([255, 220, 150])
    mx, my, mr = 470.0, 820.0, 26.0
    dm = np.sqrt((_XX - mx) ** 2 + (_YY - my) ** 2)
    lua = (dm < mr) * d4 * (1 - d6)
    sombra_lua = ((_XX - mx + 8) / mr).clip(0, 1)
    cor_lua = np.array([200, 200, 210], np.float32) * (1 - 0.55 * sombra_lua)[..., None]
    img = img * (1 - lua[..., None]) + lua[..., None] * cor_lua

    # esfera
    x = (_XX - cx) / R
    y = (_YY - cy) / R
    r2 = x * x + y * y
    dentro = r2 < 1
    z = np.sqrt(np.clip(1 - r2, 0, 1))
    rot = t * 0.18
    c, sn = math.cos(rot), math.sin(rot)
    px, py, pz = x * c + z * sn, y, -x * sn + z * c

    relevo = _campo(px, py, pz, _DIR_TERRA, _FREQ_TERRA, _FASE_TERRA, _AMP_TERRA) / 3.2
    limiar = 1.6 - 1.52 * d3  # terra emerge no dia 3
    terra = relevo > limiar
    altura = (relevo - limiar).clip(0, 1)

    oceano_escuro = np.array([6, 10, 22], np.float32)
    oceano = np.array([18, 62, 130], np.float32)
    cor = oceano_escuro + (oceano - oceano_escuro) * d2
    # águas rasas turquesa perto da costa (vida no mar, dia 5)
    costa = np.exp(-((relevo - limiar) / 0.08) ** 2) * (~terra)
    cor = cor + (costa * d5)[..., None] * np.array([30, 110, 100])
    marrom = np.array([110, 84, 52], np.float32)
    verde = np.array([46, 118, 52], np.float32)
    cor_terra = marrom + (verde - marrom) * _ease((s - 2.4) / 0.6)
    cor_terra = np.minimum(cor_terra + altura[..., None] * np.array([28, 30, 14]), 200)
    cor = np.where(terra[..., None], cor_terra, cor)

    # nuvens (dia 2 em diante)
    nuv = _campo(px * c - pz * sn * 0.2, py, pz, _DIR_NUVEM, _FREQ_NUVEM, _FASE_NUVEM + t * 0.05) / 4
    nuv = np.clip((nuv - 0.32) * 2.6, 0, 0.9) * d2
    cor = cor * (1 - nuv[..., None]) + nuv[..., None] * 235

    # iluminação: luz difusa (dia 1) que vira sol direcional (dia 4)
    Ldir = np.array([-0.75, -0.35, 0.56], np.float32)
    Ldir /= np.linalg.norm(Ldir)
    difusa = (x * Ldir[0] + y * Ldir[1] + z * Ldir[2]).clip(0, 1)
    plano = 0.25 + 0.6 * z
    ilum = (plano * (1 - d4) + (0.18 + 1.05 * difusa) * d4) * (0.15 + 0.85 * d1)
    # brilho especular no oceano
    spec = (difusa ** 30) * (~terra) * d4 * 1.2
    cor = cor * ilum[..., None] + spec[..., None] * 255
    # borda mais clara (atmosfera vista de dentro)
    cor += (np.exp(-z / 0.18) * d2)[..., None] * np.array([60, 120, 220]) * 0.6
    img = np.where(dentro[..., None], cor, img)

    # halo da atmosfera
    dist = np.sqrt(r2) * R - R
    halo = np.exp(-np.clip(dist, 0, None) / (10 * zoom)) * (~dentro) * d2
    img += halo[..., None] * np.array([80, 150, 255]) * 0.9
    # brilho geral do "haja luz" no dia 1
    img += (np.exp(-np.abs(np.sqrt(r2) - 1) * 8) * d1 * (1 - d2) * 0.7)[..., None] * np.array([255, 230, 170])

    if dourado > 0:
        dc = np.sqrt((_XX - cx) ** 2 + (_YY - cy) ** 2) / R
        aura = np.exp(-np.abs(dc - 1) * 3.5) * dourado
        img = img * (1 + 0.25 * dourado) + aura[..., None] * np.array([255, 200, 110]) * 0.8
        img += dourado * np.array([30, 20, 5])
    quadro = _final(img)

    # aves no dia 5 (bando em V atravessando a tela)
    if aves and 0 < d5 and d6 < 0.9:
        dr = ImageDraw.Draw(quadro)
        prog = (s - 4) / 1.05
        for k in range(11):
            lado = (k % 2) * 2 - 1
            fila = (k + 1) // 2
            bx = -150 + prog * (W + 300) - fila * 42
            by = 1150 - prog * 260 + lado * fila * 30
            asa = 14 * math.sin(t * 9 + k)
            dr.line([(bx - 22, by - asa), (bx, by), (bx + 22, by - asa)],
                    fill=(15, 15, 20), width=5)
    return quadro
