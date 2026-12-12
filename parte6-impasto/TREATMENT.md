# Parte 6, "Abrão": tratamento no estilo Impasto Oil Painting (油画厚涂)

Gênesis 12:1-10, 80 s, 1080x1920, 24 fps. Mesmas 15 cenas, mesmos tempos e mesmas falas das outras versões (`story.js`); muda a imagem, a estrutura de planos e a trilha.

## Estrutura escolhida
Três candidatas:
1. **Retrato em camadas**: um rosto pintado grosso para fino enquanto a voz conta a vida. Belo, mas Gênesis 12 é estrada, não rosto.
2. **A mesma tela repintada**: um só quadro (um vale) que muda de hora e de cor. Perto demais da ideia "um lugar, várias horas" já usada em outras versões.
3. **A cor como obediência (escolhida)**: o mundo começa **cinza** (Harã, sem filhos). A promessa chega como **a única coisa colorida** (uma fita de tinta dourada). Quando Abrão obedece, a **faca repinta o mundo em cor**, da estrada até o horizonte. No fim, a **fome raspa** o vale e o repinta branco e seco, e a noite volta com a mesma fita dourada começando a cair (loop).

Movimentos nativos usados: "a cor repintada pela faca" (cena 2), "a única coisa colorida" (cena 1: Abrão fica colorido quando a fita o toca), "luz rasante" (cena 10: a luz cai a um ângulo rasante no pico), "sobrepintura" (cenas 9 e 12: o céu da torre é raspado; o vale verde é coberto pelo vale seco) e "som feito visível" (a fita dourada é a voz, sem Deus como personagem).

Logline: um homem de 75 anos, sem filhos, ouve uma ordem de luz, sai sem saber para onde, vê o mundo ganhar cor e chega a uma terra que seca.

## Diferenças em relação ao demo da biblioteca (e às outras versões)
Abertura (close extremo dos olhos, não a tela nua nem o cello), final (a noite e a fita que cai, em loop), caminho de câmera (pull-back, grua, travelling, push, panorâmica em corte duro, grua para baixo), estrutura de planos (retrato, paisagem, caravana, inserto de mãos) e trilha: todos diferentes.

## Lista de planos
| # | s | Plano / câmera | Cor e luz | Por quê |
|---|---|---|---|---|
| 0 | 5,45 | close dos olhos, **pull-back** até o busto; a fita dourada cruza e brilha no olho | noite cobalto + ouro | gancho em 1 s, sem som: a ordem é luz |
| 1 | 5,45 | Harã em **cinza**, truck para a esquerda + push; berço vazio; fita dourada toca Abrão e ele ganha cor | cinza frio, 1 mancha de cor | "sem filhos" e a única coisa colorida |
| 2 | 8,07 | grande plano geral, **grua subindo** na estrada; a cor é repintada da frente ao horizonte | cinza → pêssego/sálvia | "uma terra que não se vê"; o movimento nativo |
| 3 | 8,07 | céu noturno, **grua descendo** até dois vultos; estrelas acendem uma a uma; fita da bênção | índigo + ouro | pico visual da promessa |
| 4 | 4,14 | busto, push lento; olhos fecham, cajado sobe (antecipação: desce 40 px antes) | aurora rosada | decisão: "partiu sem saber" |
| 5 | 7,19 | travelling lateral, caravana em contraluz rumo ao sol | laranja/rosa, silhuetas com contorno quente | partida coletiva sem rostos |
| 6 | 3,71 | 3 cortes duros (aurora, meio-dia, entardecer; espelhado) | muda de hora | o tempo da viagem |
| 7 | 7,19 | plano fixo largo + aproximação; Abrão chega, cananeus à sombra do carvalho | verde, luz do meio-dia | "mas já havia gente" |
| 8 | 4,58 | rosto espelhado, contra-plongée inclinada, olha para cima; fita dourada atrás do rosto | violeta + ouro | segunda promessa |
| 9 | 4,14 | inserto de mãos empilhando 5 pedras + pull-back; o zigurate no céu é raspado | terra quente | "torre não, altar" |
| 10 | 5,89 | contra-plongée, tilt up: Abrão de braços erguidos ao lado do altar; pequeno brilho (sem fogo); luz rasante | pôr do sol magenta/ouro | adoração; o pico da luz |
| 11 | 3,71 | estrada espelhada rumo ao sul, saturação cai | ocre dessaturado | a descida |
| 12 | 3,27 | o vale da cena 7, mesmo quadro, **repintado seco** com varredura da faca | branco-osso | a fome (silêncio na trilha antes) |
| 13 | 5,45 | encruzilhada ao entardecer, push-in em dois vultos de costas | violeta/ocre | gancho: para onde? |
| 14 | 3,71 | noite, tilt up até as estrelas; a fita dourada começa a cair | cobalto | loop com a cena 0 |

## Paleta e personagens
- Céu pós-chuva da biblioteca trocado por: cobalto `#16226a` e ouro `#f6c349` (noite/promessa), pêssego `#f4b890` (aurora), verde carvalho `#3e8446`, magenta `#e0607a` (Betel), osso `#efe6cf` (fome).
- Abrão: manto ferrugem `#a8512f`, faixa azul `#2c4f86`, pano de cabeça e barba brancos, cajado. Sarai: véu verde-azulado `#2f7480`, manto ocre. Ló: manto oliva `#6a8442`. Cananeus: listras vermelha, turquesa e mostarda. Pele morena. Silhuetas testadas em preto (contraluz da cena 5).
- Deus: só luz (a fita dourada e o brilho). Altar: só um pequeno brilho; sem fogo.

## Som
Trilha original em código, sem efeitos sonoros e sem voz; 80,0 s, com o silêncio antes da cena 12 (compositor separado: `musica-estilos/impasto/`). Mix em -14 LUFS.

## Legendas e títulos
Legenda em Cormorant Garamond 700, 54 px, y ≈ 1296, sobre um plano escuro calmo. Títulos de cena **pintados com a faca** (varredura de ~1 s) em Cormorant Garamond itálico sobre faixa escura. Cabeçalho "DA CRIAÇÃO À CRUZ · PARTE 6" no topo. Tempos de leitura conferidos com `readcheck.mjs`.

## O que cada skill mudou
- **lemo-opuscar**: estilo e motor de faca; adaptação ao vertical; lazy build de placas.
- **biblia-fidelidade-e-direitos**: Deus só como luz; altar sem fogo; paráfrase própria; falas de Deus só como legenda (Gn 12:1-3,7).
- **cor-e-luz**: color script (cinza → cor → seco → noite) e luz rasante no pico; conferido com `color_script.py`.
- **linguagem-de-camera**: 15 enquadramentos diferentes, 8 movimentos (pull-back, grua, travelling, push, tilt, panorâmica, espelhamento, contra-plongée).
- **fundamentos-animacao**: antecipação (cajado desce antes de subir; pedras descrevem arco), peso (balanço do manto), arcos, ação secundária (pano e cajado).
- **design-de-personagem**: silhueta e paleta fixas de Abrão, Sarai e Ló.
- **historia-e-animatic / animacao-2d-avancada / retencao-e-estrutura / embalagem**: espinha "promessa, caminho, falta"; mudança visual a cada 1,5 a 2 s; primeiro quadro forte e legível sem som; loop 14 → 0; capa com frase de aplicação enorme.
- **musica-e-som-seguro / pos-producao-e-som**: trilha própria, sem foley, -14 LUFS.
- **originalidade-e-risco-ia**: cenas, desenho e planos próprios, nada de IA de imagem; claramente diferente das outras versões.

## Desvios (honestos)
- Vertical 1080x1920 em vez de 16:9 (exigência da plataforma). Quadro mais "gráfico" que o demo: plano chapado a faca, sem o detalhe de cidade.
- As figuras de corpo inteiro são simples (manto em painéis, sem rosto detalhado); rostos só nos 3 closes de Abrão (cenas 0, 4, 8). Sarai e Ló não têm close.
- O cinza da cena 1 usa `grey` do motor; a "cor repintada" na estrada usa varredura por posição.
- Renderizado com supersampling 1,5x (não 2x) porque a máquina só tem GPU por software.
- Sem sons de foley (regra do projeto), então o estilo "faca raspando" não tem som.
