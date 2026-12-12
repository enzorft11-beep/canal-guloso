"""Sincroniza um episódio com uma narração gravada (ou gerada por IA).

Como funciona:
- acha as pausas da voz com o ffmpeg (silencedetect);
- as N-1 pausas mais longas separam as N cenas (cada linha do roteiro = 1 cena);
- dentro de cada cena, as legendas aparecem conforme a fala avança
  (proporcional às letras, contando só o tempo em que há voz).
"""
import re
import subprocess

import numpy as np

ATRASO = 0.25      # a voz começa 0,25 s depois do vídeo
ANTECIPA = 0.30    # o corte da cena vem 0,30 s antes da fala da cena
CAUDA = 2.5        # segundos de música depois da última palavra


def silencios(caminho, ruido="-35dB", minimo=0.3):
    saida = subprocess.run(
        ["ffmpeg", "-i", caminho, "-af", f"silencedetect=noise={ruido}:d={minimo}", "-f", "null", "-"],
        capture_output=True, text=True).stderr
    ini = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", saida)]
    fim = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", saida)]
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                "-of", "csv=p=0", caminho], capture_output=True, text=True).stdout)
    return list(zip(ini, fim)), dur


def carregar(caminho, sr):
    """Decodifica a voz em mono float32 na taxa sr."""
    bruto = subprocess.run(["ffmpeg", "-v", "error", "-i", caminho, "-ac", "1", "-ar", str(sr),
                            "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(bruto, np.float32).copy()


def alinhar(caminho, n_cenas):
    """Devolve (inícios das cenas no vídeo, duração total, trechos de fala por cena).

    trechos de fala: lista por cena de [(ini, fim), ...] em tempo de VÍDEO."""
    sil, dur = silencios(caminho)
    if len(sil) < n_cenas - 1:
        raise ValueError(f"a voz tem só {len(sil)} pausas, preciso de {n_cenas - 1}")
    longas = sorted(sorted(sil, key=lambda s: s[1] - s[0])[-(n_cenas - 1):])
    # fim da fala: começo do último silêncio se ele vai até o fim do arquivo
    fim_fala = sil[-1][0] if sil and sil[-1][1] >= dur - 0.05 else dur
    limites = [0.0] + [s[1] for s in longas]           # início da fala de cada cena
    finais = [s[0] for s in longas] + [fim_fala]       # fim da fala de cada cena

    trechos = []
    for a, b in zip(limites, finais):
        dentro = [s for s in sil if a < s[0] and s[1] < b]
        pontos = [a] + [x for s in dentro for x in s] + [b]
        trechos.append([(ATRASO + pontos[k], ATRASO + pontos[k + 1]) for k in range(0, len(pontos), 2)])

    inicios = [0.0] + [ATRASO + x - ANTECIPA for x in limites[1:]]
    total = ATRASO + fim_fala + CAUDA
    return inicios, total, trechos


def momento(trechos, fracao):
    """Converte uma fração (0..1) do tempo de fala no instante real do vídeo."""
    duracoes = [b - a for a, b in trechos]
    alvo = fracao * sum(duracoes)
    for (a, b), d in zip(trechos, duracoes):
        if alvo <= d + 1e-9:
            return a + alvo
        alvo -= d
    return trechos[-1][1]


def _grupos(palavras, sinais):
    grupos, atual = [], []
    for k, p in enumerate(palavras):
        atual.append(k)
        if p[-1] in sinais:
            grupos.append(atual)
            atual = []
    if atual:
        grupos.append(atual)
    return grupos


def inicios_legenda(fala, partes, trechos):
    """Instante em que cada pedaço de legenda deve aparecer.

    Se o número de frases (ou de frases + vírgulas) bate com o número de
    trechos de fala, cada frase fica presa ao seu trecho. Se não bate,
    distribui pelas letras ao longo do tempo de fala."""
    palavras = fala.replace("\"", "").split()
    letras = [len(p) + 1 for p in palavras]
    unidades = None
    for sinais in (".?!:", ".?!:,"):
        g = _grupos(palavras, sinais)
        if len(g) == len(trechos):
            unidades = list(zip(g, trechos))
            break

    resultado, w = [], 0
    for parte in partes:
        if unidades:
            for idx, (a, b) in unidades:
                if w in idx:
                    feito = sum(letras[k] for k in idx if k < w)
                    resultado.append(a + (b - a) * feito / sum(letras[k] for k in idx))
                    break
        else:
            resultado.append(momento(trechos, sum(letras[:w]) / sum(letras)))
        w += len(parte.split())
    return resultado
