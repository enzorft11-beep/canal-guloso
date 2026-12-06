"""Melhora o vídeo original da Torre de Babel (Parte 5) sem refazer a animação.

O que faz, com base na auditoria (episodios/torre-de-babel/auditoria-video-original.md):
  1. Corrige legendas com erro de fidelidade ou promessa sem entrega, apagando o texto
     antigo com uma área suavizada (boxblur) e escrevendo o novo texto por cima.
  2. Aumenta o cabeçalho "DA CRIAÇÃO À CRUZ · PARTE 5".
  3. Dá um leve deslocamento lento de câmera (movimento) em todo o vídeo.
  4. Normaliza o áudio para -14 LUFS e -1,5 dBTP (loudnorm). A voz Piper entra com
     volume 0,7 (-3 dB) para não encostar em 0 dBFS.

Uso: python3 melhorar_original.py ENTRADA.mp4 SAIDA.mp4 PASTA_DE_TRABALHO
Requer ffmpeg com drawtext (fonte DejaVu Sans Bold).
"""
import os
import subprocess
import sys

FONTE = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
DURACAO = 80.0

# Legendas a substituir: (início, fim, linhas do texto novo, tamanho da fonte)
# Os tempos vêm do OCR da legenda original. Cada janela cobre o texto antigo inteiro.
SUBSTITUICOES = [
    # Gênesis 11:1 (a revisão de fidelidade tirou o "dilúvio", que não está nesse versículo)
    (4.4, 9.6, ["Toda a terra tinha", "uma só língua."], 50),
    (35.9, 39.6, ["Mas a história ainda não terminou."], 44),
    # Gênesis 11:6 fala de impossibilidade, não de bloqueio
    (43.9, 48.4, ["Um só povo, uma só língua.", "Nada será impossível para eles."], 44),
    (53.9, 56.4, ["Ninguém entendia", "o que o outro dizia."], 52),
    (64.3, 71.1, ["Guarda isso: em Atos 2,", "cada um ouviu na sua própria língua.", "(Atos 2:4-11)"], 46),
    # Gênesis 12:2, com a referência na tela e paráfrase (não citação de tradução)
    (71.0, 77.0, ["Parte 6: Deus prometeu a Abrão", "um nome grande. (Gênesis 12:2)"], 44),
]

# Região do cabeçalho original (y≈270): área a suavizar antes de reescrever
CAB_X, CAB_Y, CAB_W, CAB_H = 0, 236, 1080, 70
# Região das legendas antigas (y≈1160 a 1390): área suavizada nas janelas acima
LEG_X, LEG_Y, LEG_W, LEG_H = 40, 1150, 1000, 250

# Título com erro de fidelidade: "A FAMÍLIA CRESCIA" (OCR: 5,0 a 11,5 s).
# Gênesis 11 não fala de crescimento; o novo título vem de Gênesis 11:1 ("uma só língua").
TITULO_ANTIGO = (4.9, 11.7, 90, 340, 1080, 240)  # início, fim, x, y, largura, altura
TITULO_NOVO = "UMA SÓ LÍNGUA"

# Narração Piper (arquivo gerado por montar_audio_legenda.py) é mixada por cima da música.
# A música abaixa quando a voz fala (sidechaincompress).


def escreve(pasta, nome, texto):
    caminho = os.path.join(pasta, nome)
    with open(caminho, "w", encoding="utf-8") as f:
        f.write(texto)
    return caminho


def monta_filtros(pasta, com_narracao=True):
    """Monta o filter_complex: suavização das áreas, textos novos, câmera e áudio."""
    ti, tf, tx, ty, tw, th = TITULO_ANTIGO
    janelas = [("cab", None, None, CAB_X, CAB_Y, CAB_W, CAB_H)]
    janelas.append(("titulo", ti, tf, tx, ty, tw, th))
    for i, (ini, fim, _, _) in enumerate(SUBSTITUICOES):
        janelas.append((f"leg{i}", ini, fim, LEG_X, LEG_Y, LEG_W, LEG_H))

    n = len(janelas)
    partes = [f"[0:v]split={n + 1}" + "".join(f"[s{k}]" for k in range(n + 1))]
    # cada janela: recorta a área, suaviza e sobrepõe no quadro
    for k, (nome, ini, fim, x, y, w, h) in enumerate(janelas, start=1):
        # o raio precisa ser menor que metade da altura da faixa:
        # cabeçalho (70 px) = leve; legendas (250 px) e título (240 px) = forte, para apagar o texto
        if nome == "cab":
            desfoque = "boxblur=10:2"
        elif nome == "titulo":
            desfoque = "boxblur=60:3"
        else:
            desfoque = "boxblur=28:3"
        partes.append(f"[s{k}]crop={w}:{h}:{x}:{y},{desfoque}[b{k}]")
    atual = "s0"
    for k, (nome, ini, fim, x, y, w, h) in enumerate(janelas, start=1):
        saida = f"o{k}"
        cond = "" if ini is None else f":enable='between(t,{ini},{fim})'"
        partes.append(f"[{atual}][b{k}]overlay={x}:{y}{cond}[{saida}]")
        atual = saida

    # textos novos: cabeçalho maior e as legendas corrigidas
    textos = []
    textos.append(
        f"drawtext=fontfile={FONTE}:textfile={escreve(pasta, 'cab.txt', 'DA CRIAÇÃO À CRUZ · PARTE 5')}"
        f":fontsize=40:fontcolor=white:borderw=3:bordercolor=black:x=(w-text_w)/2:y=262"
    )
    arq_titulo = escreve(pasta, "titulo_novo.txt", TITULO_NOVO)
    textos.append(
        f"drawtext=fontfile={FONTE}:textfile={arq_titulo}:fontsize=92:fontcolor=0xF2D16B"
        f":borderw=8:bordercolor=0x3B2410:x=(w-text_w)/2:y=430"
        f":enable='between(t,{ti},{tf})'"
    )
    for i, (ini, fim, linhas, tam) in enumerate(SUBSTITUICOES):
        for j, linha in enumerate(linhas):
            arq = escreve(pasta, f"leg{i}_{j}.txt", linha)
            # texto novo sobe para a área segura (fora dos 35% inferiores, onde ficam os botões do app)
            y = 1040 + j * (tam + 14)
            textos.append(
                f"drawtext=fontfile={FONTE}:textfile={arq}:fontsize={tam}:fontcolor=white"
                f":borderw=4:bordercolor=black:x=(w-text_w)/2:y={y}"
                f":enable='between(t,{ini},{fim})'"
            )
    partes.append(f"[{atual}]" + ",".join(textos) + "[t]")

    # movimento: escala 6% acima e desloca o recorte devagar ao longo de 80 s
    # zoom lento de 1,00 até 1,04 ao longo do vídeo (30 fps x 80,5 s = 2415 quadros)
    partes.append(
        "[t]zoompan=z='min(1+0.04*on/2415,1.04)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
        ":d=1:s=1080x1920:fps=30,format=yuv420p[v]"
    )
    if not com_narracao:
        # áudio original: só a trilha do vídeo enviado, normalizada para -14 LUFS
        partes.append("[0:a]loudnorm=I=-14:TP=-1.5:LRA=11[a]")
        return ";".join(partes)
    # áudio: música original (um pouco mais baixa) + narração Piper com ducking da música
    partes.append("[0:a]volume=0.8[mus]")
    # voz da Piper encosta em 0 dBFS na fonte: reduz 3 dB antes de mixar
    partes.append("[1:a]volume=0.7,asplit=2[nkey][nmix]")
    partes.append("[mus][nkey]sidechaincompress=threshold=0.03:ratio=8:attack=15:release=350[duck]")
    partes.append("[duck][nmix]amix=inputs=2:weights=1 1.2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]")
    return ";".join(partes)


def main():
    if len(sys.argv) != 5:
        print(__doc__)
        sys.exit(1)
    entrada, saida, pasta, narracao = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
    os.makedirs(pasta, exist_ok=True)
    # narracao "-" = sem voz: mantém só o áudio original do vídeo
    com_narracao = narracao != "-"
    filtros = monta_filtros(pasta, com_narracao)
    entradas = ["-i", entrada] + (["-i", narracao] if com_narracao else [])
    cmd = [
        "ffmpeg", "-v", "error", "-y", *entradas,
        "-filter_complex", filtros,
        "-map", "[v]", "-map", "[a]",
        "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-r", "30",
        "-c:a", "aac", "-b:a", "192k",
        "-movflags", "+faststart", saida,
    ]
    subprocess.run(cmd, check=True)
    print("ok:", saida)


if __name__ == "__main__":
    main()
