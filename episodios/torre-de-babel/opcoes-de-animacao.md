# Torre de Babel (Gênesis 11:1-9): opções de tipo de animação

Episódio para o canal bíblico. Cada opção abaixo foi avaliada para a mesma cena: a torre de tijolos, a multidão que trabalha junta, a confusão de línguas e a dispersão dos povos.

Marcação de mudança de estilo:
- **Mantém o estilo atual** = 2D desenhado à moda antiga (contorno de tinta, cor chapada, 12 fps, tremor de traço).
- **Muda o estilo** = exige trocar o visual que o dono do canal já recusou ou não escolheu.

Os valores de custo e de tempo são **estimativas qualitativas**. Preços de ferramentas pagas mudam; confirme antes de contratar.

---

## Opção A (RECOMENDADA): 2D desenhado à moda antiga, motor próprio
**Mantém o estilo atual.** Traço de tinta, cor chapada, sombra simples, 12 fps com tremor.

| Critério | Avaliação |
|---|---|
| 2. Visual da cena | Torre em degraus com tijolos desenhados em camadas; multidão com silhuetas diferentes (cada grupo com roupa e cor próprias); na confusão, cada grupo ganha uma cor de balão e a fala se embaralha na legenda. |
| 3. Tempo e dinheiro | Tempo médio por episódio, pois o motor (`toon.py`, `engine2d.py`) já existe. Custo financeiro baixo: ferramentas grátis (Python). Novos cenários e adereços exigem desenho. |
| 4. Consistência do personagem | Alta. O elenco fica em `CAST` no `toon.py`; o desenho é sempre o mesmo. |
| 5. Política e respeito | Risco baixo. Arte própria reduz o risco de conteúdo repetitivo ou feito com IA. Tema tratado com a fidelidade do texto. |
| 6. Vertical e legendas | Nativo. Legenda no terço de cima (o motor sobe a legenda em 470 px). |
| 7. Nota | **5** |

## Opção B: 2D recortado com rig de ossos (Synfig ou Pencil2D)
**Mantém o estilo visual** (traço e cor chapada), mas muda a técnica: personagens e partes são recortados e animados por ossos.

| Critério | Avaliação |
|---|---|
| 2. Visual da cena | Mesma linguagem da Opção A. A multidão pode ser reaproveitada (um modelo, várias cores e roupas). |
| 3. Tempo e dinheiro | Tempo inicial alto para montar os recortes; depois, cenas mais rápidas. Grátis (Synfig, Pencil2D). |
| 4. Consistência | Alta, pois o mesmo recorte é usado em todas as cenas. |
| 5. Política e respeito | Risco baixo. Movimento de recorte pode parecer mais repetitivo se abusado. |
| 6. Vertical e legendas | Bom, desde que a composição seja pensada no quadro vertical. |
| 7. Nota | **4** |

## Opção C: Papel recortado (stop de camadas)
**Muda o estilo.** Cenas em camadas de papel, com textura e sombra suave.

| Critério | Avaliação |
|---|---|
| 2. Visual da cena | Torre de cartolina em camadas; multidão em recortes que se empilham; confusão de línguas com balões de papel de cores diferentes. Visual bonito para a história. |
| 3. Tempo e dinheiro | Tempo médio a alto (recortar, fotografar ou montar camadas). Custo baixo com materiais simples, ou grátis com ferramentas digitais. |
| 4. Consistência | Média. Cada recorte precisa ser refeito quando o personagem muda de pose. |
| 5. Política e respeito | Risco baixo. Visual artesanal se destaca. |
| 6. Vertical e legendas | Bom. |
| 7. Nota | **3** |

## Opção D: Massinha / stop-motion
**Muda o estilo.** Bonecos e cenário de argila, animados quadro a quadro com fotos.

| Critério | Avaliação |
|---|---|
| 2. Visual da cena | Torre de blocos de argila, multidão de bonecos pequenos, confusão de línguas com gestos e expressões exageradas. Tema com cara de "feito à mão". |
| 3. Tempo e dinheiro | **Tempo alto**: cada segundo de vídeo pede dezenas de fotos e de ajustes. Custo financeiro médio (argila, câmera, iluminação, cenário). |
| 4. Consistência | Média a baixa. Um boneco novo pode parecer diferente; exige a mesma argila e o mesmo molde. |
| 5. Política e respeito | Risco baixo. Feito à mão. |
| 6. Vertical e legendas | Bom, mas a produção vertical é trabalhosa. |
| 7. Nota | **3** |

## Opção E: 3D estilizado low-poly (Blender)
**Muda o estilo.** O usuário já testou 3D e não gostou; apresentada só como alternativa real.

| Critério | Avaliação |
|---|---|
| 2. Visual da cena | Torre geométrica, multidão de formas simples, confusão de línguas com cores fortes. |
| 3. Tempo e dinheiro | Tempo alto no aprendizado e na modelagem. Blender é grátis; ferramentas de imagem para 3D (Tripo, Meshy) têm planos pagos. |
| 4. Consistência | Alta depois do modelo pronto. |
| 5. Política e respeito | Risco baixo quanto à política; o problema é de gosto do dono do canal. |
| 6. Vertical e legendas | Bom, com render em 1080 x 1920. |
| 7. Nota | **2** (o usuário já recusou 3D) |

---

## Descartadas (fora da tabela)
- **Vídeo ou imagem gerada por IA (Kling, Veo e outros):** o usuário já testou e pediu para parar. Além disso, o rótulo de IA e o risco de conteúdo repetitivo pesam contra.

## Recomendação final
**Opção A: 2D desenhado à moda antiga, no motor próprio do canal.**

Justificativa:
1. É o único estilo que o dono do canal pediu e aprovou.
2. O motor já existe, então o episódio sai sem custo de ferramenta e sem aprendizado novo.
3. Mantém a consistência do elenco e a marca visual da série.
4. Tem o menor risco com YouTube e Instagram, pois a arte é própria e não parece conteúdo feito com template ou IA.
5. Para a confusão de línguas, a cor dos balões e a legenda embaralhada contam a história sem precisar de técnica nova.

Se o dono quiser mudar de estilo, a Opção B é a mais próxima do que ele já aprovou: mantém o traço e a cor chapada, muda só a técnica de animação.

## Próximos passos (se aprovada a Opção A)
1. Escrever ou revisar o roteiro (`roteiro-serie-biblica`) e conferir a fidelidade ao texto de Gênesis 11:1-9 (`biblia-fidelidade-e-direitos`).
2. Criar o cenário da torre e a multidão novos (pelo menos um `bg_*` e um adereço em `engine2d.py`).
3. Gerar a prévia (`run_part.py`), conferir e só depois o render final.
