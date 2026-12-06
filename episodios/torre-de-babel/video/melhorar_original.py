"""Melhora o vídeo original da Torre de Babel (Parte 5) sem refazer a animação.

O que faz, com base na auditoria (episodios/torre-de-babel/auditoria-video-original.md):
  1. Corrige legendas com erro de fidelidade ou promessa sem entrega, apagando o texto
     antigo com uma área suavizada (boxblur) e escrevendo o novo texto por cima.
  2. Aumenta o cabeçalho "DA CRIAÇÃO À CRUZ · PARTE 5".
  3. Dá um leve deslocamento lento de câmera (movimento) em todo o vídeo.
  4. Normaliza o áudio para -14 LUFS e -1 dBTP (loudnorm).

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
    (4.4, 9.6, ["Depois do dilúvio, a terra inteira", "tinha uma só língua."], 50),
    (35.9, 39.6, ["Mas a história ainda não terminou."], 44),
    (53.9, 56.4, ["Ninguém entendia", "o que o outro dizia."], 52),
    (64.3, 71.1, ["Guarda isso: em Atos 2,", "cada um ouviu na sua própria língua.", "(Atos 2:4-11)"], 46),
]

# Região do cabeçalho original (y≈270): área a suavizar antes de reescrever
CAB_X, CAB_Y, CAB_W, CAB_H = 0, 236, 1080, 70
# Região das legendas antigas (y≈1160 a 1390): área suavizada nas janelas acima
LEG_X, LEG_Y, LEG_W, LEG_H = 40, 1150, 1000, 250


def escreve(pasta, nome, texto):
    caminho = os.path.join(pasta, nome)
    with open(caminho, "w", encoding="utf-8") as f:
        f.write(texto)
    return caminho


def monta_filtros(pasta):
    """Monta o filter_complex: suavização das áreas, textos novos, câmera e áudio."""
    janelas = [("cab", None, None, CAB_X, CAB_Y, CAB_W, CAB_H)]
    for i, (ini, fim, _, _) in enumerate(SUBSTITUICOES):
        janelas.append((f"leg{i}", ini, fim, LEG_X, LEG_Y, LEG_W, LEG_H))

    n = len(janelas)
    partes = [f"[0:v]split={n + 1}" + "".join(f"[s{k}]" for k in range(n + 1))]
    # cada janela: recorta a área, suaviza e sobrepõe no quadro
    for k, (nome, ini, fim, x, y, w, h) in enumerate(janelas, start=1):
        # raio menor que metade da altura da faixa (o cabeçalho tem só 70 px)
        partes.append(f"[s{k}]crop={w}:{h}:{x}:{y},boxblur=10:2[b{k}]")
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
    for i, (ini, fim, linhas, tam) in enumerate(SUBSTITUICOES):
        for j, linha in enumerate(linhas):
            arq = escreve(pasta, f"leg{i}_{j}.txt", linha)
            y = 1190 + j * (tam + 14)
            textos.append(
                f"drawtext=fontfile={FONTE}:textfile={arq}:fontsize={tam}:fontcolor=white"
                f":borderw=4:bordercolor=black:x=(w-text_w)/2:y={y}"
                f":enable='between(t,{ini},{fim})'"
            )
    partes.append(f"[{atual}]" + ",".join(textos) + "[t]")

    # movimento: escala 6% acima e desloca o recorte devagar ao longo de 80 s
    partes.append(
        "[t]scale=1146:2036,"
        f"crop=1080:1920:'(in_w-1080)*t/{DURACAO}':'(in_h-1920)/2',"
        "format=yuv420p[v]"
    )
    # áudio: loudnorm para -14 LUFS e -1 dBTP
    partes.append("[0:a]loudnorm=I=-14:TP=-1:LRA=11[a]")
    return ";".join(partes)


def main():
    if len(sys.argv) != 4:
        print(__doc__)
        sys.exit(1)
    entrada, saida, pasta = sys.argv[1], sys.argv[2], sys.argv[3]
    os.makedirs(pasta, exist_ok=True)
    filtros = monta_filtros(pasta)
    cmd = [
        "ffmpeg", "-v", "error", "-y", "-i", entrada,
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
