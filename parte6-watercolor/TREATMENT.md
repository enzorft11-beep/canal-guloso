# Parte 6, "Abrão": tratamento no estilo Watercolor Brush (diário de viagem pintado)

Série "Da Criação à Cruz", Parte 6 (Gênesis 12:1-10; Hebreus 11:8). Mesmas 15 cenas e tempos de `story.js` (80,0 s, 24 fps, 1080x1920), para a voz do Felix entrar depois.

## Ideia
Uma **página de diário de viagem** que se pinta sozinha, em papel de algodão quente. Cada cena é uma aquarela com borda irregular (a lavagem que parou antes da borda do papel), e a **luz é papel sem tinta**: o feixe da ordem (cena 0), o sol branco da fome (cena 12) e o brilho do altar são o papel aparecendo. Deus nunca é desenhado: só esse papel iluminado, com um toque do dourado (`#d9902f`), que é o **único acento recorrente** do filme (feixe, estrelas da promessa, sol, brilho do altar, marcador da rota).
Faixa de diário embaixo da legenda: uma **rota pintada** (Harã, Siquém, Betel, o sul) cujo ponto dourado anda conforme a história. É o "mapa no tempo" do estilo, fora da zona de risco (y 1500-1620; nada nos 250 px de baixo).

## Três estruturas consideradas
1. **Um rolo horizontal contínuo** (a longa panorâmica pintada do estilo): bom para a viagem, mas apaga os momentos parados (a ordem, o altar) e se parece com o demo.
2. **Anatomia de um objeto** (o altar de pedras dissecado): bonito, mas troca a história por um estudo.
3. **Um diário, uma página por cena** (escolhida): 15 aquarelas com enquadramentos diferentes, a mesma luz-papel ligando tudo, e a rota na margem. Por que: o arco "chamado, caminho, falta" vira cor e papel (noite índigo, dourado, verde que seca, branco da fome) e a transição natural do estilo (névoa que apaga para papel) funciona como "tempo passando".

## Paleta e color script (skill cor-e-luz)
| Cenas | Emoção | Cor e luz |
|---|---|---|
| 0, 3, 14 | mistério, promessa | índigo `#141a48`-`#4b4584`, estrelas e feixe dourado (frio com um ponto quente) |
| 1 | falta, calma | entardecer ocre-rosa `#d79a9a`/`#f2c58c` |
| 2 | chamado, peso | madrugada lilás e névoa, caminho de pontos dourados |
| 4 | decisão (**virada**) | azul frio `#9fb0d4` troca para dourado-rosa `#f0c98a` enquanto ele abre os olhos |
| 5 | partida | contraluz dourado, sol baixo à frente |
| 6 | tempo | três céus (rosa, azul-claro, violeta-vermelho) em 3 s |
| 7 | tensão leve | verde-azulado fresco de Canaã |
| 8 | revelação (**virada**) | o verde esquenta para dourado quando a luz atravessa o vale |
| 9 | contraste Babel x altar | terra `#e0c79a`, Babel cinza-azulada que a névoa apaga |
| 10 | oração | pôr do sol vermelhão-laranja-violeta, rim de luz |
| 11 | queda | o verde escorre para palha ao longo do mundo (paleta como dado) |
| 12 | fome | bege e sol de papel; o mesmo vale **repintado** seco |
| 13 | gancho | crepúsculo violeta, caminho em dois |
`color_script.py` rodado nos quadros; saltos sem motivo corrigidos (ver "Revisão").

## Câmera (skill linguagem-de-camera)
0 close com leve push-in e inclinação (olhar para a luz) · 1 plano geral, aproximação até o casal ao lado do poço · 2 plano médio, depois **tilt para cima** pelo caminho que some na névoa · 3 contra-picada: tilt pelo céu (multidão, uma estrela, bênção) e volta · 4 close extremo, picada leve, push-in · 5 **travelling lateral** com paralaxe (esq. para dir., direção fixa: tudo que parte vai para a direita) · 6 plano aberto fixo, sol em arco · 7 plano geral + aproximação · 8 plano fechado em contraluz · 9 **inserto/macro** (mãos) · 10 **afastamento** (de Abrão ao morro inteiro) · 11 travelling lateral baixo (mesma direção da 5) · 12 plano fixo igual ao 7 (comparação) · 13 aproximação lenta, personagens de costas (linha do olhar para o horizonte) · 14 tilt para cima, loop. Regra dos 30 graus: cenas vizinhas sempre mudam o tamanho do plano.

## Personagens (skill design-de-personagem)
Silhuetas e cores fixas, todas pintadas por pinceladas: **Abrão** alto, curvado, barba e cabelo brancos (papel + cinza-azul), manto índigo sobre túnica areia, cajado; **Sarai** esguia, véu terracota alto, vestido rosa, faixa ocre; **Ló** menor, túnica verde-azulada, turbante creme, trouxa nas costas; servos em tons de terra; cananeus em tendas escuras. Pele morena (`#a9744c`). Contraluz/silhueta nas cenas 3, 8, 13, 14 (resolve o "de costas" sem redesenhar).

## Movimento (skills fundamentos-animacao e animacao-2d-avancada)
Animação limitada de verdade: poses seguradas, só cabeça, véu e manto mexem. Ação secundária: cabeça de Sarai gira para as crianças e se abaixa (cena 1); Abrão hesita e olha em volta (7); mãos com **antecipação** (sobem, param, descem) e pedra que "assenta" com poeira (9); braços e brilho do altar respirando (10). Ritmo: pintura entrando a cada cena, mudança visual a cada 1,5-2 s (pinceladas, título, legenda, câmera). 1º quadro já forte: o rosto pintado sob o feixe.

## Gancho, retenção e capa (skills retencao-e-estrutura, embalagem-titulo-capa-gancho)
Gancho (0-3 s) sem som: rosto iluminado no escuro + legenda "75 anos, nenhum filho." Reganchos: promessa (3), torre x altar (9), fome (12). Gancho final "para onde ele iria?" com "?" pintado grande na encruzilhada. Loop: o último quadro desfaz-se (fusão de 0,7 s) no primeiro. Capa: "ABRÃO / SEM SABER PARA ONDE IR. / GÊNESIS 12" com a frase de aplicação enorme.

## Fidelidade bíblica (skill biblia-fidelidade-e-direitos)
Gn 12:1 ordem (0, 2) · 12:2-3 nação, nome, bênção (3) · 12:4 75 anos, obedeceu (4) · 12:5 Sarai, Ló, os que viviam com eles (5) · 12:5-6 Canaã, Siquém, carvalho de Moré, cananeus na terra (6, 7) · 12:7 promessa e altar (8, 9) · 12:8 Betel, invoca o nome do Senhor (10) · 12:9 vai para o sul (11) · 12:10 fome (12). Altar **sem fogo** (só um brilho suave). Dramatização sem falas inventadas de Deus; "tendas de várias cores" na cena 3 é símbolo da multidão, não do texto.

## Som (skills musica-e-som-seguro, pos-producao-e-som)
Sem foley, sem voz. Trilha original em código por um compositor do projeto (`musica-estilos/watercolor/`), silêncio de ~1 batida antes de "Houve fome" (a tela fica em papel branco nesse trecho: pincel levantado), final que emenda no começo. Mix a -14 LUFS, pico máximo -1,5 dB (`master.sh`, dois passes de loudnorm).

## Originalidade (skill originalidade-e-risco-ia)
Nada de IA de imagem; só código. Autoria visível: papel gerado, pinceladas com cerdas, lavagens de 3 passadas, mãos e rostos próprios. Diferente das outras versões em desenho e em plano: página/diário com borda, luz como papel, rota na margem, ordem de planos própria.

## Desvios (honestidade)
- Quadro vertical 1080x1920 (o estilo é 16:9, 60 fps): borda do papel e margens viram a "janela" de aquarela; 24 fps (exigência do projeto).
- Sem segunda língua na legenda; legenda em serifa itálica sobre papel (y 1330-1430), não sobre a pintura.
- Rostos de Sarai, Ló e servos são mínimos (lavagem lisa, sem traços); só Abrão tem rosto desenhado em close. Pintar rostos finos em vetor de pincel é o limite do estilo.
- "Foley de papel/pincel" do STYLE.md não usado (regra do projeto: só música).
- Mãos (cena 9) são estilizadas, com dedos curtos.
