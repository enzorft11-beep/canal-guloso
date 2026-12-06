# Revisão visual: Torre de Babel, versão 3 (540x960)

Base: seis quadros estáticos (q_5s, q_20s, q_40s, q_55s, q_67s, q_76s). Com quadros soltos não dá para medir movimento de câmera nem ver ritmo; a avaliação de movimento abaixo é uma hipótese a confirmar com dois quadros separados por 0,5 s.

## 1. Legibilidade

- **Títulos:** legíveis em todos os quadros. O "UMA SÓ LÍNGUA" (q_5s) e o "A OBRA PARAU" (q_55s) estão bem contrastados. O "DEUS DESCEU PARA VER" (q_40s) cruza o feixe de luz claro, mas continua legível.
- **Legendas:** legíveis. Em q_40s a legenda quebra com "ver" sozinho na segunda linha; ajustar a quebra para "Então Deus desceu / para ver".
- **Cobertura:** em q_5s a legenda (y≈600–660) fica sobre o horizonte, sem tapar personagem. Em q_55s e q_67s a legenda fica acima dos personagens. Nenhum texto cobre rosto.

## 2. Acabamento das áreas desfocadas

- As faixas aparecem como retângulos com bordas retas visíveis: em q_5s (atrás do título, y≈185–285, e atrás da legenda, y≈585–640) e em q_55s (atrás do título, y≈180–240). O corte no céu e no chão fica evidente. Ou seja, **sim, estão evidentes demais**.
- Opções:
  - **A. Cobrir com a cor do fundo.** Custo baixo (15–30 min). Funciona só em áreas lisas (céu e gramado). Em gradiente (q_20s, q_40s) aparece uma mancha.
  - **B. Máscara com borda suave (gradiente de alfa de 40–60 px) e clonagem leve.** Custo médio (30–60 min, script ffmpeg/Python). Some a borda reta, mas pode ficar um fantasma se o fundo tiver padrão.
  - **C. Refazer a camada de fundo sem o texto.** Custo mais alto (horas se for arte à mão). Se o cenário sair do engine2d, é só renderizar o fundo sem a camada de texto. É a solução limpa e a recomendada se o engine permitir.

## 3. Composição vertical (área segura Reels/Shorts)

- **Topo:** o cabeçalho "DA CRIAÇÃO À CRUZ · PARTE 5" (y≈115–130) fica perto da faixa do topo que o Instagram cobre com nome e barra. Mover para y≥150.
- **Base:** a legenda (y≈600–660) e os personagens da base (y≈760–900, por exemplo q_5s e q_20s) ficam na faixa de 35% inferior, onde entram legenda do app, botões laterais e nome da conta. Subir a legenda para y≈480–560 e manter os personagens acima de y≈720.
- **Lateral direita:** os botões (curtir, comentar) cobrem x≈490–540. Nenhum texto importante está nessa faixa, mas em q_20s a fábrica da direita (x≈440–540, y≈640–800) cairia ali. Tirar importância daquele canto.

## 4. Movimento

- Pelos quadros, a cena mostra fundo estático, personagens estáticos e partículas. Não dá para afirmar que existe deslocamento de câmera sem comparar dois instantes.
- Trechos que parecem parados: q_5s (barco e fogueira), q_40s (escadaria e feixe), q_76s (tenda e personagem). Esses são os mais prováveis de ficar sem vida no vídeo.
- **Baixo custo para resolver:** zoom lento de 1,00 para 1,04 ao longo da cena (ffmpeg `zoompan` ou escala no editor), e paralaxe: camadas do céu e das colinas deslocando mais devagar que o primeiro plano. Também funciona um "respiro" leve do fogo e do brilho do sol (escala de 0,97 a 1,03 em 2 s).
- Checar: extrair dois quadros de cada cena com 0,5 s de intervalo e medir o deslocamento. Se for menor que 4 px, o movimento não é percebido.

## 5. Fidelidade visual a Gênesis 11

- **q_5s:** a estrutura no alto à esquerda tem casco de barco e torre. Lembra a arca de Noé, que é do capítulo anterior. Sugestão: tirar o casco e deixar uma torre escalonada sobre base de tijolo, para não confundir com o dilúvio que a legenda acabou de citar.
- **q_20s:** tijolos, forno e betume (cauldron) estão corretos para "tijolo lhes serviu de pedra, e o betume de argamassa" (Gn 11:3). Nada contradiz.
- **q_40s:** a torre aparece como degraus com uma luz no topo, e Deus não é mostrado como figura. Correto. A torre poderia ficar mais alta, para "cujo cume chegue aos céus" (Gn 11:4).
- **q_55s:** há um único personagem isolado, e a legenda fala de pessoas que não se entendem (Gn 11:7). Falta mostrar mais de uma pessoa ou grupos separados. Além disso, o andaime metálico e a grua são anacrônicos para Babel; trocar por madeira e cordas.
- **q_67s:** Atos 2 está fora de Gênesis 11. O símbolo de triângulo na bolha (x≈40, y≈735) não é explicado; remover ou explicar.
- **q_76s:** a fala "Engrandecerei o teu nome" é de Gênesis 12:2 (chamado de Abrão). Citar a referência na legenda, como já foi feito com Atos 2:4-11.

## 6. Três melhorias priorizadas

1. **Subir a legenda e descer o cabeçalho para a área segura.** Impacto alto, custo baixo (ajuste de posição em todos os quadros, cerca de 20 min). Maior ganho em retenção nos Reels.
2. **Câmera com zoom lento e paralaxe em todas as cenas.** Impacto alto, custo baixo a médio (script de zoompan ou mudança de camada, cerca de 1 h). Resolve o "parece estático".
3. **Refazer as faixas com máscara suave ou camada de fundo sem texto (opção C, se possível; senão B).** Impacto médio a alto, custo médio (30 min a 2 h). Tira o acabamento grosseiro. Junto com isso, corrigir q_55s (mais personagens, sem grua) e q_5s (sem casco de barco).

## Resumo do que não foi possível confirmar

- Movimento de câmera e ritmo: só com dois quadros por cena.
- Qualidade das faixas em resolução cheia: os JPG são de 540x960 e podem esconder detalhe de borda.
