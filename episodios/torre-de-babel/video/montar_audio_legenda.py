"""Gera narração, trilha suave e legendas (SRT) do episódio Torre de Babel.

Uso: VOZ=piper MODELO_PIPER=/caminho/pt_BR-faber-medium.onnx python3 montar_audio_legenda.py PASTA_DE_SAIDA
  - VOZ=piper usa a voz neural Piper pt_BR (padrão: espeak-ng, mais mecânico).
Gera: narracao.wav, trilha.wav, mix.wav e legendas.srt dentro da pasta indicada.

Falas revisadas com a skill de técnicas de roteiro: cada fala tem uma imagem concreta,
um dado do texto de Gênesis 11 e, quando cabe, uma pergunta aberta que puxa a cena seguinte.
Nenhuma fala de Deus aparece entre aspas (paráfrase de narrador).
"""
import os
import subprocess
import sys
import wave

import numpy as np

SR = 44100
DURACAO = 80.5
SAIDA = sys.argv[1] if len(sys.argv) > 1 else "."
VOZ = os.environ.get("VOZ", "espeak")
MODELO_PIPER = os.environ.get("MODELO_PIPER", "pt_BR-faber-medium.onnx")

# (início s, fim s, narração ou None, legenda)
CENAS = [
    (0.0, 4.0,
     "Uma língua só. Tijolo por tijolo, rumo ao céu.",
     "Uma língua só.\nTijolo por tijolo, rumo ao céu."),
    (4.0, 8.5,
     "A terra inteira falava uma língua, com as mesmas palavras. Ninguém precisava de tradutor.",
     "A mesma língua,\nas mesmas palavras."),
    (8.5, 13.0,
     "Eles acharam uma planície em Sinear, e decidiram ficar ali.",
     "Planície de Sinear."),
    (13.0, 17.5,
     "Não havia pedra. Então fizeram tijolos, e usaram betume no lugar da argamassa.",
     "Tijolo no lugar da pedra."),
    (17.5, 22.5,
     "Então disseram: vamos construir uma cidade e uma torre cujo topo alcance o céu. Até onde chegaremos?",
     "Uma cidade e uma torre.\nAté onde chegaremos?"),
    (22.5, 27.0,
     "E havia um motivo: não querer ser espalhados sobre a face da terra.",
     "Não ser espalhados."),
    (27.0, 32.0,
     "A torre subia, tijolo sobre tijolo, enquanto o povo trabalhava sem parar.",
     "A torre sobe."),
    (32.0, 36.5,
     "O plano tinha um alvo: fazer um nome para si mesmos. Quem seria lembrado?",
     "Um nome para si.\nQuem seria lembrado?"),
    (36.5, 41.0,
     "Mas o Senhor desceu para ver a cidade e a torre que os homens estavam construindo.",
     "O Senhor desceu para ver."),
    (41.0, 45.5,
     "Ele viu um só povo, uma só língua. E entendeu que nada do que planejassem seria impossível para eles.",
     "Um povo só,\numa só língua."),
    (45.5, 50.5, None, "A língua deles foi confundida."),
    (50.5, 56.0, None, "Um não entendia a fala do outro."),
    (56.0, 61.0,
     "E o Senhor os espalhou por toda a terra. A obra parou.",
     "E o Senhor os espalhou.\nA obra parou."),
    (61.0, 66.0,
     "Por isso aquele lugar se chamou Babel. Confusão.",
     "Por isso, Babel.\nConfusão."),
    (66.0, 72.0,
     "Terá saiu de Ur com Abrão, rumo a Canaã. O caminho estava aberto, mas quem ia até o fim?",
     "Saíram rumo a Canaã."),
    (72.0, 75.5, None, "Mas ficaram em Harã."),
    (75.5, 80.5,
     "Continua na Parte 6. Deus mandou Abrão deixar a sua terra. Você deixaria?",
     "Continua...\nParte 6: Abraão\nVocê já precisou deixar o seu lugar para trás?"),
]


def tempo_srt(s):
    h, rest = divmod(s, 3600)
    m, rest = divmod(rest, 60)
    sec, ms = divmod(round(rest * 1000), 1000)
    return f"{int(h):02d}:{int(m):02d}:{int(sec):02d},{int(ms):03d}"


def sintetiza(fala, arq):
    if VOZ == "piper":
        subprocess.run(
            [sys.executable, "-m", "piper", "-m", MODELO_PIPER, "-f", arq, "--", fala],
            check=True,
        )
    else:
        subprocess.run(["espeak-ng", "-v", "pt-br", "-s", "140", "-w", arq, fala], check=True)


def gera_narracao():
    """Cria um WAV por fala e posiciona cada uma no tempo da sua cena."""
    trilha = np.zeros(int(DURACAO * SR), dtype=np.float32)
    for i, (ini, fim, fala, _) in enumerate(CENAS):
        if not fala:
            continue
        arq = os.path.join(SAIDA, f"fala_{i:02d}.wav")
        sintetiza(fala, arq)
        with wave.open(arq, "rb") as w:
            sr_fala = w.getframerate()
            dados = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
        if sr_fala != SR:
            x = np.linspace(0, len(dados) - 1, int(len(dados) * SR / sr_fala))
            dados = np.interp(x, np.arange(len(dados)), dados).astype(np.float32)
        inicio = int(ini * SR)
        fim_amostra = min(len(trilha), inicio + len(dados))
        trilha[inicio:fim_amostra] += dados[: fim_amostra - inicio] * 0.9
    return np.clip(trilha, -1, 1)


def gera_trilha():
    """Pad suave com acordes por cena: tons simples, sem música famosa."""
    t = np.arange(int(DURACAO * SR)) / SR
    acordes = {
        0.0: (146.8, 220.0, 293.7),
        13.0: (130.8, 196.0, 261.6),
        27.0: (164.8, 246.9, 329.6),
        45.5: (110.0, 164.8, 220.0),
        56.0: (98.0, 146.8, 196.0),
        66.0: (146.8, 220.0, 293.7),
        72.0: (0.0,),
    }
    onda = np.zeros_like(t)
    inicios = sorted(acordes)
    for k, ini in enumerate(inicios):
        fim = inicios[k + 1] if k + 1 < len(inicios) else DURACAO
        mask = (t >= ini) & (t < fim)
        for f in acordes[ini]:
            if f:
                onda[mask] += 0.18 * np.sin(2 * np.pi * f * t[mask])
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
    os.makedirs(SAIDA, exist_ok=True)
    narr = gera_narracao()
    tril = gera_trilha()
    grava_wav(os.path.join(SAIDA, "narracao.wav"), narr)
    grava_wav(os.path.join(SAIDA, "trilha.wav"), tril)
    mix = narr + tril * 0.6
    grava_wav(os.path.join(SAIDA, "mix.wav"), mix / max(1.0, np.max(np.abs(mix))))
    grava_srt(os.path.join(SAIDA, "legendas.srt"))
    palavras = sum(len((c[2] or "").split()) for c in CENAS)
    print(f"ok: {palavras} palavras faladas. Arquivos em {SAIDA}")
