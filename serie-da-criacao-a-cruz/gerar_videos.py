"""Gera os vídeos da série "Da Criação à Cruz" (9:16, 1080x1920, 80 s).

Uso:
    python3 gerar_videos.py            # todos os episódios
    python3 gerar_videos.py 1 3        # só os episódios 1 e 3

Formato "história em legenda": texto do momento + legenda da narração,
fundos cinematográficos animados e trilha sintetizada. Serve para postar
direto ou como animatic (troque os fundos por imagens de IA e grave a voz).
"""
import math
import os
import subprocess
import sys
import wave
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw, ImageFont

import animacao2d
import criacao
import sfx
import voz
from episodios import EPISODIOS, ESPECIAIS, tempos

W, H, FPS = 1080, 1920, 30
ESCALA = 1.12  # margem para o zoom lento
BW, BH = int(W * ESCALA), int(H * ESCALA)
SR = 44100
AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(AQUI, "videos")

FONTE_TITULO = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
FONTE_LEGENDA = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
FONTE_PEQUENA = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"

# zona segura do Reels: evita topo (~220 px), base (~420 px) e botões da direita
MARGEM_X = 110
Y_TITULO = 640
Y_LEGENDA = 1180


def hex_rgb(h):
    h = h.lstrip("#")
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)


# ---------------------------------------------------------------- fundos
def fundo(paleta, semente):
    rng = np.random.default_rng(semente)
    escuro, luz = hex_rgb(paleta[0]), hex_rgb(paleta[1])
    y, x = np.mgrid[0:BH, 0:BW].astype(np.float32)
    nx, ny = x / BW, y / BH

    # fonte de luz em posição diferente a cada cena
    lx, ly = rng.uniform(0.2, 0.8), rng.uniform(-0.1, 0.35)
    dx, dy = nx - lx, (ny - ly) * (BH / BW)
    dist = np.sqrt(dx * dx + dy * dy)
    ang = np.arctan2(dy, dx)

    brilho = np.exp(-dist * rng.uniform(2.2, 3.2))
    raios = np.zeros_like(ang)
    for _ in range(4):
        raios += np.sin(ang * rng.integers(9, 26) + rng.uniform(0, 6.28)) * 0.5 + 0.5
    raios = (raios / 4) ** 3 * np.exp(-dist * 1.6)

    # névoa suave em camadas (ruído de baixa frequência)
    nevoa = np.zeros((BH, BW), np.float32)
    for esc in (6, 12, 24):
        peq = rng.random((esc * 2, esc)).astype(np.float32)
        img = Image.fromarray((peq * 255).astype(np.uint8)).resize((BW, BH), Image.BICUBIC)
        nevoa += np.asarray(img, np.float32) / 255 / esc * 6
    nevoa /= nevoa.max()

    gradiente = 0.35 + 0.65 * (1 - ny)  # mais claro em cima
    intensidade = 0.55 * brilho + 0.45 * raios + 0.12 * nevoa * gradiente
    intensidade = np.clip(intensidade, 0, 1)[..., None]

    cor = escuro * (0.55 + 0.45 * gradiente[..., None]) * 0.8 + luz * intensidade * 0.95
    # vinheta
    vx, vy = nx - 0.5, ny - 0.5
    vinheta = 1 - np.clip((vx * vx + vy * vy) * 1.9, 0, 0.85)
    cor *= vinheta[..., None]
    # grão de filme
    cor += rng.normal(0, 4, cor.shape[:2])[..., None]
    # escurece a faixa da legenda para leitura
    faixa = np.exp(-((ny - (Y_LEGENDA + 80) / H) ** 2) / 0.012) * 0.35
    cor *= (1 - faixa)[..., None]
    return Image.fromarray(np.clip(cor, 0, 255).astype(np.uint8))


# ---------------------------------------------------------------- texto
def quebrar(draw, texto, fonte, largura):
    linhas, atual = [], ""
    for p in texto.split():
        teste = (atual + " " + p).strip()
        if draw.textlength(teste, font=fonte) <= largura or not atual:
            atual = teste
        else:
            linhas.append(atual)
            atual = p
    if atual:
        linhas.append(atual)
    return linhas


def sprite_texto(texto, caminho_fonte, tamanho, cor, contorno, largura=W - 2 * MARGEM_X,
                 espaco=1.18, sombra=True):
    fonte = ImageFont.truetype(caminho_fonte, tamanho)
    tmp = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    linhas = quebrar(tmp, texto, fonte, largura)
    alt_linha = int(tamanho * espaco)
    pad = contorno + 24
    img = Image.new("RGBA", (W, alt_linha * len(linhas) + 2 * pad), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for i, linha in enumerate(linhas):
        lx = (W - d.textlength(linha, font=fonte)) / 2
        ly = pad + i * alt_linha
        if sombra:
            d.text((lx + 4, ly + 6), linha, font=fonte, fill=(0, 0, 0, 150),
                   stroke_width=contorno, stroke_fill=(0, 0, 0, 150))
        d.text((lx, ly), linha, font=fonte, fill=cor,
               stroke_width=contorno, stroke_fill=(0, 0, 0, 255))
    return img


def pedacos(fala, max_palavras=5):
    """Divide a fala em pedaços curtos, respeitando a pontuação."""
    frases, atual = [], []
    for p in fala.replace("\"", "").split():
        atual.append(p)
        fim = p[-1] in ".?!:"
        if fim or len(atual) >= max_palavras:
            frases.append(" ".join(atual))
            atual = []
    if atual:
        frases.append(" ".join(atual))
    # junta pedaços de 1 palavra ao anterior quando cabem
    juntos = []
    for f in frases:
        if juntos and len(f.split()) == 1 and len(juntos[-1].split()) < max_palavras + 1 \
                and not juntos[-1].endswith((".", "?", "!", ":")):
            juntos[-1] += " " + f
        else:
            juntos.append(f)
    return juntos


# ---------------------------------------------------------------- áudio
NOTAS = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
TONS = ["D", "E", "A", "C", "G", "B", "D"]  # tom de cada episódio


def freq(semitom_de_a4):
    return 440.0 * 2 ** (semitom_de_a4 / 12)


def trilha(ep, inicios, total, so_musica=False):
    """so_musica=True gera só os acordes: sem impactos, sopros de transição nem efeitos sonoros."""
    n = int(total * SR)
    t = np.arange(n) / SR
    raiz = NOTAS[ep.get("tom") or TONS[(ep["n"] - 1) % len(TONS)]] - 9 - 12  # semitons relativos ao A4, oitava 3
    # progressão menor i - VI - III - VII
    progressao = [(0, 3, 7), (-4, 0, 3), (3, 7, 10), (-2, 2, 5)]
    dur_acorde = 5.0
    musica = np.zeros(n, np.float32)
    for k in range(int(total / dur_acorde) + 1):
        a, b = int(k * dur_acorde * SR), min(n, int((k + 1) * dur_acorde * SR + 1.5 * SR))
        if a >= n:
            break
        tt = t[a:b] - t[a]
        env = np.minimum(tt / 1.6, 1) * np.exp(-np.maximum(tt - dur_acorde, 0) * 2.5)
        for intervalo in progressao[k % 4]:
            f = freq(raiz + intervalo)
            for det in (-0.25, 0.25):
                for harm, amp in ((1, 1), (2, 0.35), (3, 0.15), (4, 0.06)):
                    musica[a:b] += (np.sin(2 * np.pi * (f * harm + det) * tt) * amp * env * 0.05)
        # baixo
        fb = freq(raiz + progressao[k % 4][0] - 12)
        musica[a:b] += np.sin(2 * np.pi * fb * tt) * env * 0.16
    # leve tremolo de cordas
    musica *= 0.85 + 0.15 * np.sin(2 * np.pi * 0.25 * t)
    # crescendo ao longo do episódio
    musica *= 0.6 + 0.4 * (t / total)

    # impactos e "whoosh" nas trocas de cena
    rng = np.random.default_rng(ep["n"])
    for i, ini in enumerate([] if so_musica else inicios):
        a = int(ini * SR)
        L = int(1.8 * SR)
        if a + L > n:
            L = n - a
        tt = np.arange(L) / SR
        forte = 1.0 if i in (0, len(inicios) - 1) or i == len(inicios) - 2 else 0.45
        f_sweep = 70 * np.exp(-tt * 1.5) + 38
        boom = np.sin(2 * np.pi * np.cumsum(f_sweep) / SR) * np.exp(-tt * 3.2) * 0.55 * forte
        musica[a:a + L] += boom
        if i > 0:
            w0 = max(0, a - int(0.35 * SR))
            Lw = a - w0
            ruido = rng.normal(0, 1, Lw)
            ruido = np.convolve(ruido, np.ones(40) / 40, mode="same")
            env = np.linspace(0, 1, Lw) ** 2
            musica[w0:a] += ruido * env * 0.5
    if not so_musica:
        musica[:int(total * SR)] += sfx.camada(ep, inicios, total, len(musica))[:len(musica)]
    # fade in/out
    fade = int(0.04 * SR)
    musica[:fade] *= np.linspace(0, 1, fade)
    fo = int(1.2 * SR)
    musica[-fo:] *= np.linspace(1, 0, fo)
    musica = np.tanh(musica * 1.4)
    musica /= np.max(np.abs(musica)) / 0.85
    estereo = np.stack([musica, np.roll(musica, int(0.012 * SR))], axis=1)
    return (estereo * 32767).astype(np.int16)


def salvar_wav(caminho, dados):
    with wave.open(caminho, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(dados.tobytes())


def mixar(musica, arquivo_voz):
    """Põe a narração por cima da trilha e abaixa a música enquanto a voz fala."""
    if not arquivo_voz:
        return musica
    v = voz.carregar(arquivo_voz, SR)
    v = v / (np.max(np.abs(v)) + 1e-9) * 0.95
    fala = np.zeros(len(musica), np.float32)
    a = int(voz.ATRASO * SR)
    fala[a:a + len(v)] = v[:len(musica) - a]
    # envelope da voz (suavizado ~0,4 s) controla o "ducking" da música
    env = np.abs(fala)
    janela = int(0.4 * SR)
    env = np.convolve(env, np.ones(janela) / janela, mode="same")
    env = np.clip(env / (np.percentile(env[env > 0], 90) + 1e-9), 0, 1)
    ganho_musica = 0.55 - 0.33 * env      # 0,55 sem voz, ~0,22 com voz
    m = musica.astype(np.float32) / 32767 * ganho_musica[:, None]
    mix = m + fala[:, None] * 0.9
    mix /= max(1.0, np.max(np.abs(mix)) / 0.97)
    return (mix * 32767).astype(np.int16)


# ---------------------------------------------------------------- vídeo
def ease(x):
    return x * x * (3 - 2 * x)


def gerar(ep):
    os.makedirs(SAIDA, exist_ok=True)
    arquivo_voz = os.path.join(AQUI, ep["voz"]) if ep.get("voz") else None
    if arquivo_voz:
        # cenas e legendas seguem a narração gravada
        inicios, total, trechos = voz.alinhar(arquivo_voz, len(ep["cenas"]))
        durs = [b - a for a, b in zip(inicios, inicios[1:] + [total])]
    else:
        durs = tempos(ep)
        inicios = list(np.cumsum([0] + durs[:-1]))
        total = sum(durs)
        trechos = None
    nome = ep.get("arquivo") or f"ep{ep['n']:02d}_{ep['titulo'].lower().replace(' ', '_')}"
    wav = os.path.join(SAIDA, nome + ".wav")
    salvar_wav(wav, mixar(trilha(ep, inicios, total, so_musica=ep.get("so_musica", False)), arquivo_voz))

    luz = tuple(int(c) for c in hex_rgb(ep["paleta"][1]))
    titulo_cor = tuple(min(255, int(c * 0.6 + 255 * 0.4)) for c in luz) + (255,)

    cenas = []
    for i, ((_, fala, tela), d, ini) in enumerate(zip(ep["cenas"], durs, inicios)):
        tam = 96 if i == 0 else 88
        partes = pedacos(fala)
        if trechos:
            tempos_leg = voz.inicios_legenda(fala, partes, trechos[i])
            tempos_leg[0] = ini  # a primeira legenda entra junto com a cena
        else:
            pesos = [len(p.split()) + 0.8 for p in partes]
            tempos_leg = [ini + d * sum(pesos[:k]) / sum(pesos) for k in range(len(partes))]
        leg = [(tl, sprite_texto(p, FONTE_LEGENDA, 66, (255, 255, 255, 255), 7))
               for tl, p in zip(tempos_leg, partes)]
        # títulos em sequência (separados por "|") e marcos da animação
        anim = ep.get("animacoes", {}).get(i)
        textos = tela.split("|")
        marco = 0.0  # fração da cena em que a animação "acontece"
        if isinstance(anim, tuple):
            # ("luz", chave ou None) | ("planeta", dia_inicial, dia_final, opções)
            if anim[0] == "luz":
                marco = 2.0 if anim[1] is None else next(
                    (li - ini) / d for li, pt in zip([x[0] for x in leg], partes)
                    if pt.startswith(anim[1]))
            inicios_tit = [ini + d * k / len(textos) for k in range(len(textos))]
            if anim[0] == "luz" and len(textos) == 2 and marco < 1:
                inicios_tit = [ini, ini + marco * d]  # 2º título entra junto com a luz
        elif anim == "luz":
            marco = next((li - ini) / d for li, (pt) in zip([x[0] for x in leg], partes)
                         if pt.startswith("Aí"))
            inicios_tit = [ini, ini + marco * d]
        elif anim == "planeta":
            # cada dia começa quando a legenda dele aparece
            chaves = ["A luz", "O céu", "A terra", "O sol", "Peixes", "Os animais"]
            marco = [next((li - ini) / d for li, pt in zip([x[0] for x in leg], partes)
                          if pt.startswith(k)) for k in chaves] + [1.0]
            inicios_tit = [ini] + [ini + m * d for m in marco[1:6]]
        else:
            inicios_tit = [ini + d * k / len(textos) for k in range(len(textos))]
        planeta = anim == "planeta" or (isinstance(anim, tuple) and anim[0] == "planeta")
        if planeta or len(textos) > 1:
            tam = 72
        titulos = [(ti, sprite_texto(tx.upper(), FONTE_TITULO, tam,
                                     titulo_cor, 5))
                   for ti, tx in zip(inicios_tit, textos)]
        cenas.append({
            "anim": anim, "marco": marco, "titulos": titulos,
            "ini": ini, "dur": d, "legendas": leg,
            "i": i, "ep": ep.get("id"), "estilo2d": ep.get("estilo") == "2d",
            "fundo": None if ep.get("estilo") == "2d" else fundo(ep["paleta"], ep["n"] * 100 + i),
            "zoom_in": i % 2 == 0,
            "dx": (-1) ** i,
        })

    selo = sprite_texto("DA CRIAÇÃO À CRUZ  ·  " + ep.get("selo", f"EP {ep['n']}/7"), FONTE_PEQUENA, 34,
                        (255, 255, 255, 200), 2, sombra=False)
    ref = sprite_texto(ep["ref"], FONTE_PEQUENA, 30, (255, 255, 255, 170), 2, sombra=False)

    rng = np.random.default_rng(ep["n"] + 7)
    particulas = rng.random((70, 4))  # x, y, velocidade, tamanho

    mp4 = os.path.join(SAIDA, nome + ".mp4")
    cmd = ["ffmpeg", "-y", "-loglevel", "error",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", wav,
           "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", mp4]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

    def quadro_fundo(c, t):
        p = np.clip((t - c["ini"]) / c["dur"], 0, 1)
        if c["estilo2d"]:
            return animacao2d.render(c["i"], float(p), t, c["ep"] or "parte2")
        if isinstance(c["anim"], tuple):
            a = c["anim"]
            if a[0] == "luz":
                return criacao.render_luz(p, t, c["marco"])
            s0, s1 = a[1], a[2]
            opc = a[3] if len(a) > 3 else {}
            return criacao.render_planeta(s0 + (s1 - s0) * float(p), t, **opc)
        if c["anim"] == "luz":
            return criacao.render_luz(p, t, c["marco"])
        if c["anim"] == "planeta":
            m = c["marco"]  # 7 marcos: início de cada dia + fim da cena
            estagio = float(np.interp(p, m, range(7), left=0.0, right=6.0))
            return criacao.render_planeta(estagio, t)
        z = 1.0 + 0.10 * (ease(p) if c["zoom_in"] else 1 - ease(p))
        cw, ch = BW / z, BH / z
        cx = BW / 2 + c["dx"] * (BW - cw) / 2 * (p - 0.5)
        cy = BH / 2
        x0 = min(max(cx - cw / 2, 0), BW - cw)
        y0 = min(max(cy - ch / 2, 0), BH - ch)
        caixa = (x0, y0, x0 + cw, y0 + ch)
        return c["fundo"].resize((W, H), Image.BILINEAR, box=caixa)

    transicao = 0.35
    n_quadros = int(round(total * FPS))
    for f in range(n_quadros):
        t = f / FPS
        idx = max(i for i, c in enumerate(cenas) if c["ini"] <= t + 1e-6)
        c = cenas[idx]
        quadro = quadro_fundo(c, t)
        local = t - c["ini"]
        if idx > 0 and local < transicao:
            anterior = quadro_fundo(cenas[idx - 1], t)
            quadro = Image.blend(anterior, quadro, ease(local / transicao))
        # flash de luz no gancho
        if f < 6:
            quadro = Image.blend(quadro, Image.new("RGB", (W, H), luz), (6 - f) / 6 * 0.6)

        quadro = quadro.convert("RGBA")
        d = ImageDraw.Draw(quadro)
        # partículas de poeira dourada
        for x0, y0, v, s in particulas:
            px = (x0 * W + math.sin(t * 0.6 + y0 * 9) * 25) % W
            py = (y0 * H - t * (12 + v * 30)) % H
            r = 1.5 + s * 3
            a = int(60 + 110 * (0.5 + 0.5 * math.sin(t * 2 + x0 * 20)))
            d.ellipse((px - r, py - r, px + r, py + r), fill=luz + (a,))

        # título da cena, entra com fade e sobe levemente
        ini_tit, tit = [x for x in c["titulos"] if x[0] <= t + 1e-6][-1]
        a_tit = ease(min(1, (t - ini_tit) / 0.45))
        if a_tit < 1:
            tit = tit.copy()
            tit.putalpha(tit.getchannel("A").point(lambda v: int(v * a_tit)))
        no_planeta = c["anim"] == "planeta" or (isinstance(c["anim"], tuple) and c["anim"][0] == "planeta")
        y_tit = 455 if (no_planeta or c["estilo2d"]) else Y_TITULO
        quadro.alpha_composite(tit, (0, int(y_tit - tit.height / 2 + 18 * (1 - a_tit))))

        # legenda atual
        atual = None
        for ini, spr in c["legendas"]:
            if ini <= t:
                atual = (ini, spr)
        if atual:
            ini, spr = atual
            pop = min(1, (t - ini) / 0.12)
            dy = int(10 * (1 - pop))
            quadro.alpha_composite(spr, (0, ep.get("y_legenda", Y_LEGENDA) + dy))

        # selo, referência e barra de progresso
        quadro.alpha_composite(selo, (0, 228))
        if t < 6:
            quadro.alpha_composite(ref, (0, 280))
        prog = t / total
        d.rectangle((0, 0, W, 10), fill=(0, 0, 0, 140))
        d.rectangle((0, 0, int(W * prog), 10), fill=luz + (255,))

        proc.stdin.write(quadro.convert("RGB").tobytes())

    proc.stdin.close()
    proc.wait()
    os.remove(wav)
    return mp4


if __name__ == "__main__":
    todos = EPISODIOS + ESPECIAIS
    escolhidos = sys.argv[1:] or [str(e["n"]) for e in EPISODIOS]
    eps = [e for e in todos if str(e["n"]) in escolhidos or e.get("id") in escolhidos]
    with Pool(min(len(eps), max(1, (os.cpu_count() or 2)))) as pool:
        for caminho in pool.imap_unordered(gerar, eps):
            print("pronto:", caminho, flush=True)
