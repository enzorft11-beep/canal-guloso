"""Gera narração (espeak-ng pt-br), trilha suave e legendas (SRT) do episódio Torre de Babel.

Uso: python3 montar_audio_legenda.py PASTA_DE_SAIDA
Gera: narracao.wav, trilha.wav, mix.wav e legendas.srt dentro da pasta indicada.
"""
import os
import subprocess
import sys
import wave

import numpy as np

SR = 44100
DURACAO = 80.5
SAIDA = sys.argv[1] if len(sys.argv) > 1 else "."
# VOZ=piper usa a Piper; padrão é o espeak-ng. MODELO_PIPER aponta para o arquivo .onnx da voz.
VOZ = os.environ.get("VOZ", "espeak")
MODELO_PIPER = os.environ.get("MODELO_PIPER", "pt_BR-faber-medium.onnx")
os.makedirs(SAIDA, exist_ok=True)

# (início em s, fim em s, texto da narração, texto da legenda)
# Narração: silêncio nas cenas 11 e 12 (45,5 a 56 s) e na tela preta (72 a 75,5 s), como no roteiro.
CENAS = [
    (0.0, 4.0, "Uma língua só. Tijolo por tijolo, rumo ao céu.", "Uma língua só.\nTijolo por tijolo, rumo ao céu."),
    (4.0, 8.5, "Depois do dilúvio, todos falavam a mesma língua.", "Depois do dilúvio, a mesma língua."),
    (8.5, 13.0, "Chegaram a uma planície chamada Sinear.", "Planície de Sinear."),
    (13.0, 17.5, "Tijolo no lugar da pedra. Betume no lugar da argamassa.", "Tijolo no lugar da pedra."),
    (17.5, 22.5, "Vamos construir uma cidade e uma torre até o céu.", "Uma cidade e uma torre."),
    (22.5, 27.0, "Queriam não se espalhar pela terra.", "Não se espalhar."),
    (27.0, 32.0, "A torre subia, e o povo trabalhava.", "A torre sobe."),
    (32.0, 36.5, "E queriam fazer um nome para si.", "Um nome para si."),
    (36.5, 41.0, "O Senhor desceu para ver a cidade e a torre.", "O Senhor desceu para ver."),
    (41.0, 45.5, "Um povo só, uma só língua. Nada seria impossível para eles.", "Um povo só, uma só língua."),
    (45.5, 50.5, None, "A língua deles foi confundida."),
    (50.5, 56.0, None, "Um não entendia a fala do outro."),
    (56.0, 61.0, "E o Senhor os espalhou pela terra.", "E o Senhor os espalhou."),
    (61.0, 66.0, "Por isso o lugar se chamou Babel: confusão.", "Por isso, Babel.\nConfusão."),
    (66.0, 72.0, "Terá saiu de Ur com Abrão e os seus, rumo a Canaã.", "Saíram rumo a Canaã."),
    (72.0, 75.5, None, "Mas ficaram em Harã."),
    (75.5, 80.5, "Continua na Parte 6: Abraão.", "Continua...\nParte 6: Abraão\nVocê já precisou deixar o seu lugar para trás?"),
]


def tempo_srt(s):
    h, rest = divmod(s, 3600)
    m, rest = divmod(rest, 60)
    sec, ms = divmod(round(rest * 1000), 1000)
    return f"{int(h):02d}:{int(m):02d}:{int(sec):02d},{int(ms):03d}"


def gera_narracao():
    """Cria um WAV por fala, depois mistura tudo na linha do tempo."""
    trilha = np.zeros(int(DURACAO * SR), dtype=np.float32)
    for i, (ini, fim, fala, _) in enumerate(CENAS):
        if not fala:
            continue
        arq = os.path.join(SAIDA, f"fala_{i:02d}.wav")
        if VOZ == "piper":
            # Piper pt_BR (modelo faber, medium): voz neural local e gratuita
            subprocess.run(
                [sys.executable, "-m", "piper", "-m", MODELO_PIPER, "-f", arq, "--", fala],
                check=True,
            )
        else:
            subprocess.run(["espeak-ng", "-v", "pt-br", "-s", "140", "-w", arq, fala], check=True)
        with wave.open(arq, "rb") as w:
            n = w.getnframes()
            sr_fala = w.getframerate()
            dados = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768.0
        if sr_fala != SR:
            x = np.linspace(0, len(dados) - 1, int(len(dados) * SR / sr_fala))
            dados = np.interp(x, np.arange(len(dados)), dados).astype(np.float32)
        inicio = int(ini * SR)
        fim_amostra = min(len(trilha), inicio + len(dados))
        trilha[inicio:fim_amostra] += dados[: fim_amostra - inicio] * 0.9
    return np.clip(trilha, -1, 1)


def gera_trilha():
    """Pad suave com acordes por cena: um tom simples, sem música famosa."""
    t = np.arange(int(DURACAO * SR)) / SR
    acordes = {  # (início, frequências em Hz)
        0.0: (146.8, 220.0, 293.7),     # ré
        13.0: (130.8, 196.0, 261.6),    # dó
        27.0: (164.8, 246.9, 329.6),    # mi
        45.5: (110.0, 164.8, 220.0),    # lá grave, tenso
        56.0: (98.0, 146.8, 196.0),     # sol grave, triste
        66.0: (146.8, 220.0, 293.7),    # ré, esperança
        72.0: (0.0,),                   # silêncio
    }
    onda = np.zeros_like(t)
    inicios = sorted(acordes)
    for k, ini in enumerate(inicios):
        fim = inicios[k + 1] if k + 1 < len(inicios) else DURACAO
        freqs = acordes[ini]
        mask = (t >= ini) & (t < fim)
        for f in freqs:
            if f:
                onda[mask] += 0.18 * np.sin(2 * np.pi * f * t[mask])
    # envelope suave para não estalar nas trocas de acorde
    env = np.ones_like(t)
    fade = int(0.4 * SR)
    env[:fade] = np.linspace(0, 1, fade)
    env[-fade:] = np.linspace(1, 0, fade)
    return (onda * env * 0.35).astype(np.float32)


def grava_wav(caminho, amostras):
    pcm = (np.clip(amostras, -1, 1) * 32767).astype(np.int16)
    with wave.open(caminho, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def grava_srt(caminho):
    with open(caminho, "w", encoding="utf-8") as f:
        for i, (ini, fim, _, legenda) in enumerate(CENAS, start=1):
            f.write(f"{i}\n{tempo_srt(ini)} --> {tempo_srt(fim - 0.05)}\n{legenda}\n\n")


if __name__ == "__main__":
    narr = gera_narracao()
    tril = gera_trilha()
    grava_wav(os.path.join(SAIDA, "narracao.wav"), narr)
    grava_wav(os.path.join(SAIDA, "trilha.wav"), tril)
    mix = narr + tril * 0.6
    grava_wav(os.path.join(SAIDA, "mix.wav"), mix / max(1.0, np.max(np.abs(mix))))
    grava_srt(os.path.join(SAIDA, "legendas.srt"))
    print("ok: narracao.wav, trilha.wav, mix.wav, legendas.srt em", SAIDA)
