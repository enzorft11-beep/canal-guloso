"""Efeitos sonoros sintetizados (sem direitos autorais) para as cenas de um episódio.

Cada episódio pode ter um campo "sfx": {indice_da_cena: [(tipo, inicio, duracao, volume, extra), ...]}.
inicio e duracao são frações da duração da cena (0 a 1). O campo "extra" depende do tipo
(por exemplo, o intervalo em segundos entre as batidas do martelo).

Tipos: tok (martelo/batida), estalo (virada seca de luz), sopro (whoosh), vento, coro (pad de luz),
brilho (shimmer subindo), pings (sinos), crepitar (fogo), passos, balbucio (muita gente falando
sem se entender).
"""
import numpy as np

SR = 44100


def _ruido(n, rng):
    return rng.normal(0, 1, n).astype(np.float32)


def _passa_baixa(x, k):
    return np.convolve(x, np.ones(k, np.float32) / k, mode="same")


def tok(rng, f=170.0, dur=0.16):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.exp(-t * 38)
    corpo = np.sin(2 * np.pi * f * np.exp(-t * 6) * t)
    madeira = _passa_baixa(_ruido(n, rng), 10) * 3.0
    return ((corpo * 0.8 + madeira * 0.5) * env).astype(np.float32)


def estalo(rng, dur=0.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    freq = 1400 * np.exp(-t * 7) + 80
    fase = 2 * np.pi * np.cumsum(freq) / SR
    return ((0.6 * np.sin(fase) + 0.5 * _ruido(n, rng) * np.exp(-t * 28)) * np.exp(-t * 8)).astype(np.float32)


def sopro(rng, dur, k=60):
    n = int(dur * SR)
    t = np.arange(n) / SR
    ruido = _passa_baixa(_ruido(n, rng), k) * 5.0
    return (ruido * np.sin(np.pi * t / dur) ** 2).astype(np.float32)


def vento(rng, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    ruido = _passa_baixa(_ruido(n, rng), 160) * 9.0
    mod = 0.6 + 0.4 * np.sin(2 * np.pi * 0.3 * t + rng.uniform(0, 6))
    borda = np.minimum(np.minimum(t / 0.6, 1), np.minimum((dur - t) / 0.6, 1))
    return (ruido * mod * borda).astype(np.float32)


def coro(dur, f0=146.83):
    n = int(dur * SR)
    t = np.arange(n) / SR
    saida = np.zeros(n, np.float32)
    for mult, amp in ((1, 1.0), (1.5, 0.7), (2, 0.55), (2.5, 0.35), (3, 0.3), (4, 0.15)):
        for det in (-0.4, 0.4):
            vib = 1 + 0.003 * np.sin(2 * np.pi * 5.2 * t + mult)
            saida += (np.sin(2 * np.pi * (f0 * mult + det) * vib * t) * amp * 0.06).astype(np.float32)
    borda = np.minimum(np.minimum(t / 1.4, 1), np.minimum((dur - t) / 1.4, 1))
    return (saida * np.clip(borda, 0, 1)).astype(np.float32)


def brilho(dur=1.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    saida = np.zeros(n, np.float32)
    for i, f in enumerate((1568, 2093, 2637, 3136)):
        saida += (np.sin(2 * np.pi * f * t) * (0.5 + 0.5 * np.sin(2 * np.pi * (4 + i) * t)) * 0.08).astype(np.float32)
    env = (t / dur) ** 2 * np.exp(-np.maximum(t - dur * 0.8, 0) * 9)
    return (saida * env).astype(np.float32)


def pings(dur=2.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    saida = np.zeros(n, np.float32)
    for k, f in enumerate((1568, 1976, 2349, 2637)):
        a = int(k * 0.22 * SR)
        if a >= n:
            break
        tt = t[: n - a]
        saida[a:] += (np.sin(2 * np.pi * f * tt) * np.exp(-tt * 3.2) * 0.1).astype(np.float32)
    return saida


def crepitar(rng, dur):
    n = int(dur * SR)
    x = np.zeros(n, np.float32)
    idx = rng.integers(0, n, int(dur * 38))
    x[idx] = rng.uniform(0.3, 1.0, len(idx))
    kernel = np.exp(-np.arange(120) / 14.0).astype(np.float32)
    x = np.convolve(x, kernel, mode="same")
    return (x * 0.8 + _passa_baixa(_ruido(n, rng), 90) * 1.2).astype(np.float32)


def balbucio(rng, dur):
    """Muita gente falando ao mesmo tempo, sem palavra nenhuma que se entenda."""
    n = int(dur * SR)
    saida = np.zeros(n, np.float32)
    pos = 0.0
    while pos < dur:
        d = rng.uniform(0.05, 0.12)
        a = int(pos * SR)
        m = int(d * SR)
        if a + m >= n:
            break
        tt = np.arange(m) / SR
        f = rng.uniform(260, 820)
        voz = np.sin(2 * np.pi * f * tt * (1 + 0.04 * np.sin(2 * np.pi * 7 * tt))) + 0.4 * np.sin(2 * np.pi * 2 * f * tt)
        saida[a:a + m] += (voz * np.sin(np.pi * tt / d) * rng.uniform(0.04, 0.1)).astype(np.float32)
        pos += rng.uniform(0.03, 0.09)
    return saida


def passos(rng, dur, passo=0.48):
    n = int(dur * SR)
    saida = np.zeros(n, np.float32)
    t0 = 0.0
    while t0 < dur:
        batida = tok(rng, f=70, dur=0.14) * 0.8
        a = int(t0 * SR)
        m = min(len(batida), n - a)
        if m > 0:
            saida[a:a + m] += batida[:m]
        t0 += passo + rng.uniform(-0.04, 0.04)
    return saida


def camada(ep, inicios, total, n):
    """Soma todos os efeitos do episódio num vetor mono de n amostras."""
    saida = np.zeros(n, np.float32)
    plano = ep.get("sfx")
    if not plano:
        return saida
    rng = np.random.default_rng(ep["n"] * 13 + 5)
    durs = [b - a for a, b in zip(inicios, list(inicios[1:]) + [total])]
    for idx, itens in plano.items():
        if idx >= len(inicios):
            continue
        for item in itens:
            tipo, ini, frac, vol = item[:4]
            extra = item[4] if len(item) > 4 else None
            dcena = durs[idx]
            t0 = inicios[idx] + ini * dcena
            dur = max(0.2, frac * dcena)
            if tipo in ("tok", "estalo", "pings", "brilho"):
                if tipo == "tok" and extra:   # série de batidas a cada "extra" segundos
                    t = t0
                    while t < t0 + dur:
                        _somar(saida, tok(rng, f=rng.uniform(150, 210)), t, vol)
                        t += extra
                    continue
                som = {"tok": lambda: tok(rng), "estalo": lambda: estalo(rng),
                       "pings": lambda: pings(dur), "brilho": lambda: brilho(dur)}[tipo]()
            elif tipo == "sopro":
                som = sopro(rng, dur)
            elif tipo == "vento":
                som = vento(rng, dur)
            elif tipo == "coro":
                som = coro(dur)
            elif tipo == "crepitar":
                som = crepitar(rng, dur)
            elif tipo == "passos":
                som = passos(rng, dur, extra or 0.48)
            elif tipo == "balbucio":
                som = balbucio(rng, dur)
            else:
                continue
            _somar(saida, som, t0, vol)
    return saida


def _somar(saida, som, t0, vol):
    a = int(t0 * SR)
    if a < 0 or a >= len(saida):
        return
    m = min(len(som), len(saida) - a)
    saida[a:a + m] += som[:m] * vol
