# Parte 6, "Abrão": tratamento no estilo 1920s Silent Film

Série "Da Criação à Cruz", Parte 6 (Gênesis 12:1-10; Hebreus 11:8). Mesmo roteiro, mesmas 15 falas (`story.js`) e mesmos tempos das outras versões (80,0 s), para a narração do Felix entrar depois.

## Ideia
Um filme de uma bobina projetado numa sala de cinema: o quadro é uma gravura a nanquim com lavis de prata, impressa em cópia que oscila, risca e queima nas bordas, entre cortinas de veludo, com o **pianista de cinema na boca de cena** tocando a trilha. Ninguém fala: a ação conta, as **cartelas (intertítulos)** dizem as FALAS, com o título curto (TELAS) em versais no alto de cada cartela. Deus nunca aparece: só um **feixe de luz** (a luz do projetor vira a luz do chamado).

## Estrutura de planos (escolha: "um lugar, várias horas" como pano de fundo de cor + movimento nativo do cinema mudo)
| # | s | Plano | Movimento nativo |
|---|---|---|---|
| 0 | 5,45 | noite em Harã, Abrão sob o feixe | **abertura em íris** sobre o rosto, depois push-in |
| 1 | 5,45 | entardecer: Abrão e Sarai, poço, crianças de outra casa ao longe | travelling lateral com paralaxe |
| 2 | 8,07 | estrada até o horizonte; Abrão de costas, pequeno | **pull-out + grua subindo**, depois ele parte |
| 3 | 8,07 | céu: as estrelas acendem uma a uma (78) | grua descendo até o casal; **flash de quadro** |
| 4 | 4,14 | retrato de Abrão dentro de uma íris (75 anos, obedece) | íris fechando no fim |
| 5 | 7,19 | caravana em contraluz, silhuetas | travelling com rochas passando em primeiro plano |
| 6 | 3,71 | o sol cruza o céu 3 vezes, a caravana some na estrada | **undercranked** (18 fps, flicker mais rápido) |
| 7 | 7,19 | carvalho de Moré, cananeus à sombra, Abrão entra pela esquerda | plano fixo + push-in |
| 8 | 4,58 | Abrão e o feixe dourado: "à tua descendência darei esta terra" | push-in |
| 9 | 4,14 | mãos empilhando pedras; torre de Babel em **dupla exposição** que some | inserto |
| 10 | 5,89 | Betel, pôr do sol, silhuetas, pequeno brilho no altar (sem fogo) | push-in |
| 11 | 3,71 | rumo ao sul, terra mais pálida | travelling |
| 12 | 3,27 | o mesmo vale, **seco, queimado de branco**; a **cartela de grito** "MAS HOUVE FOME na terra." (filete grosso, tremida) | plano fixo; piano para antes (um compasso de silêncio) |
| 13 | 5,45 | encruzilhada ao crepúsculo; Abrão olha para os dois lados | push-in lento |
| 14 | 3,71 | a noite de novo, Abrão com a cabeça baixa, depois olha para a luz | **íris fecha no mesmo ponto onde a cena 0 abre**: loop |

## Paleta e tinta de época (cor-e-luz)
Monocromático prata; cada seção tem **uma tinta** como nos filmes tingidos: azul de noite (0, 3, 14), âmbar/dourado (1, 4, 5, 8, 9), azul-frio de madrugada (2), **verde** pastoral (7, suave), rosa-âmbar no poente (10), cinza-areia (11), **branco estourado e seco, mais dano e contraste** na fome (12), violeta de crepúsculo (13). Mais calor e limpeza quando a cena é terna, mais frio e dano quando algo dá errado. A única cor "viva" fora da cópia é o veludo/dourado da sala. `color_script.py` nos 15 quadros: saltos de brilho só em 3→4 (noite para a manhã da obediência), 4→5 e 12→13 (a cartela preta da fome), todos intencionais.

## Técnicas (Lemo-Opuscar, adaptado)
Pintura tonal em tons de cinza → passe **Redraw** (contorno por DoG, lavis em 5 passos, hachura a 45° refeita a cada 2 quadros) → **FilmPost** (prata/sépia + tinta de época que acrescentei ao shader, grão, flicker, weave, riscos, queima de borda, poeira) → quadro na sala. Movimento amostrado a 16 fps (18 na cena 6), flicker/grão a 24. Personagens no rig 2.5D da biblioteca com elenco próprio e silhueta fixa: **Abrão** (pano de cabeça com cordão escuro, barba branca longa, xale escuro em diagonal sobre túnica clara, cajado), **Sarai** (véu longo claro com friso escuro, faixa escura), **Ló** (cabeça nua com faixa clara, barba curta, túnica curta escura, canelas de fora). Servos e cananeus são silhuetas simples.

## Skills aplicadas (o que cada uma mudou)
- **lemo-opuscar**: estilo, motor, passes e vocabulário (íris, dupla exposição, undercrank, cartela de grito).
- **biblia-fidelidade-e-direitos**: cena a cena em Gn 12:1-10 (ordem 1; promessa 2-3; partida/Ló/servos 4-5; Canaã, Siquém, cananeus 5-6; promessa da terra 7; altar 7; Betel 8; fome 10). Deus só como feixe de luz; sem fogo no altar (só brilho); pele morena; sem tradução citada.
- **cor-e-luz**: color script por tinta e emoção (acima); corrigi a noite, que estava escura demais (hachura pesada), e a tinta verde, que saía menta.
- **linguagem-de-camera**: planos abertos de verticalidade (grua, pull-out), insertos (mãos), retrato em íris; direção da tela sempre esquerda→direita na viagem; regra dos 30° respeitada entre cenas vizinhas (enquadramentos e escalas sempre diferentes).
- **fundamentos-animacao**: antecipação (cabeça baixa antes de olhar para a luz), ação secundária (flutter do manto, pianista), pesos nos passos, arcos nos braços; atuação "deadpan" do estilo (rosto quase parado, corpo age).
- **design-de-personagem**: silhuetas e marcas fixas acima; paleta por valor (Abrão claro com xale escuro, Sarai média, Ló escuro com faixa clara).
- **historia-e-animatic / animacao-2d-avancada / retencao-e-estrutura / embalagem**: 1º quadro forte (íris abrindo sobre o feixe, com cartela do gancho já nos primeiros 0,5 s, legível sem som), mudança visual a cada 1,5-2 s (câmera, cartela, estrelas, íris), loop 14→0, cena 12 como fundo do poço com cartela de grito, capa com frase grande.
- **musica-e-som-seguro / pos-producao-e-som**: trilha original de piano (compositor à parte), sem foley, silêncio de um compasso antes da fome, master -14 LUFS, pico -1,5 dB.
- **originalidade-e-risco-ia**: nada de IA de imagem; estrutura de planos, mundo (sala de cinema, pianista, cartelas) e elenco próprios, diferentes das outras 8 versões.

## Desvios (honestos)
1. **Formato vertical 1080x1920**: o estilo é 4:3 entre cortinas. Aqui a cópia é **retrato 1080x1440** dentro de uma sala vertical (valância e cabeçalho em cima, fosso da orquestra com pianista embaixo). Nada importante nos 250 px de baixo.
2. **Cartelas sobrepostas**: no cinema mudo a cartela corta a imagem; como os tempos são fixos para a narração e cada fala precisa de tempo de leitura, as FALAS aparecem como **cartela sobreposta** (y≈1330) durante a ação. Só a fome (cena 12) tem cartela de tela cheia.
3. **Tintas de época** (azul, verde, rosa) em vez de só sépia: um uniform novo no shader (`engine/film.js`).
4. Poucas cartelas inteiras (1 em vez de 3-5) pelo mesmo motivo.
5. Tempo de leitura conferido com `readcheck.mjs --pad 0.6` (regra do STYLE.md: leitura + 0,6 s), não o padrão 1,5 s.
