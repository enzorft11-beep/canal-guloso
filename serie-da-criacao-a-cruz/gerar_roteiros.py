"""Gera ROTEIROS.md a partir de episodios.py."""
import os

from episodios import EPISODIOS, ESPECIAIS, palavras, tempos

linhas = ["# Roteiros: Da Criação à Cruz", "",
          "Gerado a partir de `episodios.py`. Para mudar um texto, edite lá e rode "
          "`python3 gerar_roteiros.py` e `python3 gerar_videos.py N`.", ""]

for ep in EPISODIOS + ESPECIAIS:
    durs = tempos(ep)
    total_p = sum(palavras(f) for _, f, _ in ep["cenas"])
    cab = f"Episódio {ep['n']}: {ep['titulo']}" if ep["n"] else f"Especial: {ep['titulo']}"
    linhas += [f"## {cab}", "",
               f"**Base bíblica:** {ep['ref']}  ",
               f"**Duração:** 1min20s · {len(ep['cenas'])} cenas · {total_p} palavras", "",
               f"**Gancho (0 a 2 s):** {ep['cenas'][0][1]}", "",
               "### Roteiro falado (para gravar a voz)", ""]
    for _, fala, _ in ep["cenas"]:
        linhas.append(fala + "  ")
    linhas += ["", "### Tabela de cenas", "",
               "| # | tempo | o que aparece | fala | texto na tela |",
               "|---|---|---|---|---|"]
    t = 0.0
    for i, ((visual, fala, tela), d) in enumerate(zip(ep["cenas"], durs), 1):
        ini, fim = t, t + d
        linhas.append(f"| {i} | {int(ini)//60}:{int(ini)%60:02d} a {int(fim)//60}:{int(fim)%60:02d} "
                      f"| {visual} | {fala} | {tela.replace('|', '/')} |")
        t = fim
    linhas += ["", "### Legenda do post", "", "```"] + [
        ep["legenda"][0], "", ep["legenda"][1], "", ep["legenda"][2], "", ep["legenda"][3],
    ] + ["```", "", "---", ""]

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ROTEIROS.md"), "w") as f:
    f.write("\n".join(linhas))
print("ROTEIROS.md gerado")

# ---------------------------------------------------------------------------
# Versão "copia e cola": cada bloco é texto puro dentro de uma caixa de código,
# que no GitHub e no app do Claude ganha um botão de copiar.
copiar = ["# Roteiros para copiar e colar", "",
          "Cada caixa abaixo é texto puro. Toque/clique no botão de copiar da caixa "
          "(ou selecione tudo dentro dela) e cole onde quiser.", ""]

for ep in EPISODIOS + ESPECIAIS:
    durs = tempos(ep)
    cab = f"Episódio {ep['n']}: {ep['titulo']}" if ep["n"] else f"Especial: {ep['titulo']}"
    copiar += [f"## {cab}", "", "### 1. Narração (texto para a voz)", "", "```"]
    copiar += [fala for _, fala, _ in ep["cenas"]]
    copiar += ["```", "", "### 2. Cena por cena", "", "```"]
    t = 0.0
    for i, ((visual, fala, tela), d) in enumerate(zip(ep["cenas"], durs), 1):
        ini, fim = t, t + d
        copiar += [f"CENA {i} ({int(ini)//60}:{int(ini)%60:02d} a {int(fim)//60}:{int(fim)%60:02d})",
                   f"Imagem: {visual}",
                   f"Fala: {fala}",
                   f"Texto na tela: {tela.replace('/', ' / ')}", ""]
        t = fim
    copiar[-1:] = ["```", "", "### 3. Legenda do post", "", "```",
                   ep["legenda"][0], "", ep["legenda"][1], "", ep["legenda"][2], "", ep["legenda"][3],
                   "```", "", "---", ""]

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ROTEIROS_COPIAR.md"), "w") as f:
    f.write("\n".join(copiar))
print("ROTEIROS_COPIAR.md gerado")
