"""Renderiza os quadros do episódio 'Torre de Babel' em 3D low-poly (Blender, Workbench).

Uso (no terminal):
    blender -b -P render_babel.py -- SAIDA_DIR [LIMITE_QUADROS]

Estilo: formas simples, cor chapada por material, contorno preto (cartoon low-poly).
Câmera, torre e fundo são calculados quadro a quadro a partir da linha do tempo do roteiro.
"""
import math
import os
import sys

import bpy
from mathutils import Vector

FPS = 24
DURACAO = 80.5  # segundos, vai até a cartela

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
SAIDA = argv[0] if argv else "/tmp/babel_frames"
LIMITE = int(argv[1]) if len(argv) > 1 else None
os.makedirs(SAIDA, exist_ok=True)

# ---------- cena limpa ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "BLENDER_WORKBENCH"
scene.render.resolution_x = 720
scene.render.resolution_y = 1280
scene.render.resolution_percentage = 100
scene.render.fps = FPS
scene.render.image_settings.file_format = "PNG"

sh = scene.display.shading
sh.light = "FLAT"  # cor chapada, sem sombra de estúdio: cores puras, visual de cartoon
sh.color_type = "MATERIAL"
sh.show_specular_highlight = False
sh.show_object_outline = True
sh.object_outline_color = (0.05, 0.04, 0.04)
sh.background_type = "WORLD"

scene.world = bpy.data.worlds.new("Mundo")
scene.world.use_nodes = False


def material(nome, cor):
    m = bpy.data.materials.new(nome)
    m.diffuse_color = (*cor, 1.0)
    return m


def objeto(obj, mat):
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return obj


MAT = {
    "chao": material("chao", (0.72, 0.52, 0.30)),
    "tijolo": material("tijolo", (0.70, 0.46, 0.26)),
    "robe_a": material("robe_a", (0.80, 0.22, 0.18)),
    "robe_b": material("robe_b", (0.20, 0.42, 0.66)),
    "robe_c": material("robe_c", (0.92, 0.72, 0.22)),
    "robe_d": material("robe_d", (0.48, 0.26, 0.62)),
    "pele": material("pele", (0.58, 0.38, 0.24)),
    "sol": material("sol", (1.0, 0.90, 0.50)),
    "luz": material("luz", (1.0, 0.95, 0.70)),
    "preto": material("preto", (0.02, 0.02, 0.02)),
}

# ---------- chão e sol ----------
bpy.ops.mesh.primitive_plane_add(size=120, location=(0, 0, 0))
chao = objeto(bpy.context.active_object, MAT["chao"])
bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=6, radius=3.0, location=(10, 40, 22))
sol = objeto(bpy.context.active_object, MAT["sol"])

# ---------- torre: 30 camadas de tijolo, cada uma aparece em sequência ----------
NIVEIS = 30
ALTURA_NIVEL = 0.5
torre = []
for k in range(NIVEIS):
    tam = 3.0 - 0.06 * k
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, ALTURA_NIVEL * k + ALTURA_NIVEL / 2))
    b = objeto(bpy.context.active_object, MAT["tijolo"])
    b.scale = (tam, tam, ALTURA_NIVEL)
    torre.append(b)
INICIO_TORRE = 17.5
DURA_CAMADA = 0.45

# ---------- construtores: figuras de baixo poly ----------
CORES_ROBE = ["robe_a", "robe_b", "robe_c", "robe_d"]
construtores = []
for i in range(7):
    x = -6 + i * 2.0
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.55, depth=1.8, location=(x, 0, 0.9))
    corpo = objeto(bpy.context.active_object, MAT[CORES_ROBE[i % 4]])
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.42, location=(x, 0, 2.2))
    cabeca = objeto(bpy.context.active_object, MAT["pele"])
    construtores.append((corpo, cabeca, x))

# ---------- feixe de luz (cena 9) ----------
bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=1.4, depth=32, location=(0, 0, 16))
feixe = objeto(bpy.context.active_object, MAT["luz"])


# ---------- câmera ----------
bpy.ops.object.camera_add()
cam = bpy.context.active_object
scene.camera = cam
cam.data.lens = 30

# (tempo, posição, alvo) de cada ponto de controle da câmera
KEYS = [
    (0.0, (-2, -22, 3), (0, 0, 3)),
    (4.0, (-8, -20, 2), (-2, 0, 2)),
    (8.5, (6, -20, 2), (2, 0, 2)),
    (13.0, (-3, -12, 1.5), (0, -4, 1.5)),
    (17.5, (-1, -8, 2), (0, 0, 3)),
    (22.5, (2, -9, 1.5), (0, 0, 2)),
    (27.0, (0, -14, 0), (0, 0, 8)),
    (32.0, (0, -14, 10), (0, 0, 16)),
    (36.5, (-4, -12, 12), (0, 0, 14)),
    (41.0, (0, -16, 20), (0, 0, 14)),
    (45.5, (-5, -9, 2), (0, -1, 2)),
    (50.5, (5, -9, 2), (0, -1, 2)),
    (56.0, (-18, -18, 6), (-4, 0, 4)),
    (61.0, (0, -30, 10), (0, 0, 8)),
    (66.0, (-14, -26, 4), (0, 0, 8)),
    (72.0, (-10, -30, 3), (0, 0, 4)),
    (80.5, (-10, -30, 3), (0, 0, 4)),
]

# cor do fundo por trecho (cena): (tempo, cor)
FUNDO = [
    (0.0, (0.98, 0.82, 0.50)),   # manhã, planície
    (13.0, (0.99, 0.80, 0.46)),
    (27.0, (0.98, 0.72, 0.40)),  # sol sobre a torre
    (36.5, (0.22, 0.22, 0.38)),  # cena de Deus: azul-noite
    (45.5, (0.18, 0.16, 0.30)),  # confusão: escuro
    (56.0, (0.60, 0.45, 0.30)),  # dispersão
    (66.0, (0.95, 0.55, 0.32)),  # estrada, pôr do sol
    (72.0, (0.0, 0.0, 0.0)),     # tela preta
]


def suave(t):
    return t * t * (3 - 2 * t)


def interpola(chaves, t, indice):
    """Interpola posição (indice=1) ou alvo (indice=2) entre pontos de controle, com suavização.

    Cada ponto é (tempo, posição, alvo). Para cada par de pontos vizinhos, faz lerp suavizado.
    """
    if t <= chaves[0][0]:
        return Vector(chaves[0][indice])
    for p0, p1 in zip(chaves, chaves[1:]):
        t0, t1 = p0[0], p1[0]
        if t0 <= t <= t1:
            u = suave((t - t0) / (t1 - t0))
            return Vector(p0[indice]).lerp(Vector(p1[indice]), u)
    return Vector(chaves[-1][indice])


def cor_fundo(t):
    if t <= FUNDO[0][0]:
        return FUNDO[0][1]
    for (t0, c0), (t1, c1) in zip(FUNDO, FUNDO[1:]):
        if t0 <= t <= t1:
            u = suave((t - t0) / (t1 - t0))
            return tuple(c0[k] + (c1[k] - c0[k]) * u for k in range(3))
    return FUNDO[-1][1]


def aplica_quadro(t):
    # câmera
    pos = interpola(KEYS, t, 1)
    alvo = interpola(KEYS, t, 2)
    cam.location = pos
    direcao = (alvo - pos).normalized()
    cam.rotation_euler = direcao.to_track_quat("-Z", "Y").to_euler()

    # fundo
    scene.world.color = cor_fundo(t)

    # tela preta e cartela: esconde o cenário
    mostra_cena = t < 72.0
    for ob in [chao, sol, feixe] + torre + [c for par in construtores for c in par[:2]]:
        ob.hide_render = not mostra_cena
    chao.hide_render = t >= 72.0

    # torre: cada camada cresce quando chega a sua vez
    for k, b in enumerate(torre):
        tam = 3.0 - 0.06 * k
        chegada = INICIO_TORRE + k * DURA_CAMADA
        if t < chegada:
            b.hide_render = True
            continue
        b.hide_render = not mostra_cena
        fase = min(1.0, (t - chegada) / 0.4)
        escala = suave(fase)
        b.scale = (tam * escala, tam * escala, ALTURA_NIVEL * escala)

    # construtores: balanço de trabalho (sobe e desce) e saída de cena no espalhamento
    for i, (corpo, cabeca, x) in enumerate(construtores):
        bob = 0.08 * math.sin(t * 6 + i)
        saida = 0.0
        if 56.0 <= t < 61.0:
            saida = suave((t - 56.0) / 5.0) * (10 + i * 2)
        corpo.location = (x - saida * 0.6, 0 - saida, 0.9 + bob)
        cabeca.location = (x - saida * 0.6, 0 - saida, 2.2 + bob)
        if t >= 61.0:
            corpo.hide_render = True
            cabeca.hide_render = True
        else:
            corpo.hide_render = not mostra_cena
            cabeca.hide_render = not mostra_cena

    # feixe de luz só na cena de Deus (36,5 a 41 s)
    feixe.hide_render = not (36.5 <= t <= 41.0)


total = int(round(DURACAO * FPS))
INICIO = int(os.environ.get("START_FRAME", "0"))  # para testar um quadro específico
if LIMITE:
    total = min(total, INICIO + LIMITE)

for f in range(INICIO, total):
    t = f / FPS
    aplica_quadro(t)
    scene.render.filepath = os.path.join(SAIDA, f"f{f:05d}.png")
    bpy.ops.render.render(write_still=True)
    if f % 120 == 0:
        print(f"quadro {f}/{total} (t={t:.1f}s)", flush=True)

print("concluido", total, "quadros em", SAIDA)
