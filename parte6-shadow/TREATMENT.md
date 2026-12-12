# Parte 6, "Abrão": tratamento no estilo Shadow Puppetry (teatro de sombras)

Série "Da Criação à Cruz", Parte 6 (Gênesis 12:1-10; Hebreus 11:8). Mesmas 15 falas e tempos das outras versões (`story.js`), 1080x1920, 24 fps, 80,0 s. Muda a imagem; a trilha é a do compositor (`../musica-estilos/shadow/mix.wav`).

## Ideia: o buraco de luz e a lâmpada
A história de Abrão é uma ordem que chega como **luz** e uma estrada sem destino. No teatro de sombras a luz *é* o mundo: cor só existe porque a lâmpada atravessa o couro tingido. Por isso a estrutura nasce do estilo:
- **Abertura "um buraco de luz"** (variação §11 do STYLE.md): a tela inteira é uma placa de couro escuro rendada; só uma janela em arco brilha e mostra o rosto de Abrão olhando para cima, com um feixe de luz (uma abertura em forma de cone cortada no couro escuro, só luz; Deus nunca aparece). A placa se aproxima da lâmpada, cresce, desfoca e sai de cena ("fora da tela = grande e borrado"), revelando a noite.
- **O mesmo gesto no fim**: a cena 14 devolve a placa, a janela se fecha em torno do rosto e o último quadro é igual ao primeiro: loop sem corte.
- **A luz conta a viagem**: noite fria (poucas lâmpadas, dentes de couro azul-índigo) → dourado da estrada (lâmpada/sol atravessa o pano três vezes na cena 6, os "três dias") → verde de Siquém → laranja do altar → **três lâmpadas empilhadas branqueiam o pano na fome** (o mesmo carvalho de Siquém, agora repintado seco e sem folhas) → entardecer no cruzamento.
- Movimentos nativos usados: *the light is the world* (nº de lâmpadas), *off the screen = big and blurry* (placa; a **torre de tijolos** sobe, cresce e desfoca enquanto as pedras do altar são empilhadas: "Torre não. Altar."), *carved and translucent* (sobreposições escurecem sozinhas; rostos de corte aberto em tinta morena), *hand-held* (tremor, mantos e véu em pêndulo), *piece swap* (cenário seco substitui o verde; rachaduras em 4 níveis).
- Títulos = **placas de couro com letras vazadas** (brilham), levadas por varetas e "coladas" ao pano com desfoque; legendas = **tabuleta do contador de histórias** (laca escura, fio dourado, selo com estrela).

## Paleta (corantes transmitidos pela luz)
Índigo `#243f78`, azul-petróleo `#22647e`, ocre/areia `#d9b46c`, dourado `#c98a26`, laranja `#d9541c`, carmesim `#8e1813`, jade `#2f8a5c`, couro cru `#e2bd80` e tinta `#1a100a`. Pele morena `#b9763f` (corante marrom, ver desvios). Abrão: cabelo/barba/turbante brancos (couro claro), manto areia com treliça, mangas laranja, cajado marrom, cinto ferrugem. Sarai: véu índigo com coroa dourada, vestido azul-petróleo com escamas. Ló: turbante vermelho, barba de tinta, túnica oliva com moedas. Cananeus: chapéu cônico, carmesim e índigo (paleta quente-fria diferente dos viajantes para ler como "outra gente").

## Plano a plano (15 cenas, nenhum enquadramento repete)
| # | s | Plano | Câmera |
|---|---|---|---|
| 0 | 5,45 | janela em arco com o rosto de Abrão e o feixe; a placa cresce e sai | close → plano geral, a placa vira a câmera |
| 1 | 5,45 | Harã ao entardecer; Sarai e Abrão **longe um do outro**, crianças minúsculas no monte | panorâmica lateral; o vazio entre os dois é a falta |
| 2 | 8,07 | a casa do pai embaixo; estrada em zigue-zague até as nuvens; Abrão encolhe | **tilt** de baixo para cima seguindo o boneco |
| 3 | 8,07 | estrelas viram furos de luz, uma a uma (acelerando); o pano esquenta | tilt do céu até o casal; flash de luz no corte |
| 4 | 4,14 | Abrão em plano médio, cabeça baixa que se levanta ("obedeceu") | **crash zoom** de 5 quadros na batida |
| 5 | 7,19 | caravana (Abrão, Sarai, Ló, servos, jumento, ovelhas) | pano lateral que recua |
| 6 | 3,71 | a mesma caravana pequena, o sol-lâmpada cruza 3 vezes | seguindo, com paralaxe |
| 7 | 7,19 | carvalho de Moré e cananeus; Abrão chega | plano fixo e depois push no vazio entre eles |
| 8 | 4,58 | Deus aparece só como luz: lâmpada acende no alto com overshoot, cone de luz | push lento, flash |
| 9 | 4,14 | mãos empilham pedras; torre desfoca ao fundo | inserto agachado |
| 10 | 5,89 | Betel ao pôr do sol, braços erguidos, pequeno brilho no altar (sem fogo) | pull back |
| 11 | 3,71 | caravana desce a encosta; a terra perde a cor | pan diagonal |
| 12 | 3,27 | a fome: mesmo carvalho seco, 3 lâmpadas, chão rachando | plano fixo largo; corte seco |
| 13 | 5,45 | cruzamento ao entardecer, duas estradas, lâmpada que apaga | push lento |
| 14 | 3,71 | noite; a placa volta e fecha a janela | zoom + placa (loop) |

## Técnicas
Renderização `imagem = tonemap(lâmpada × transmissão do couro × pano)`; peças em `multiply` (furos ficam brancos, sobreposições escurecem); textura de couro, contorno de tinta, rebites nas juntas; bonecos de ~11 peças (robe, manto, cabeça, véu, 2 braços em 2 ossos com IK, pés, cajado) com tremor e pêndulos; passo cíclico; rodas de lâmpada com cintilação de ~7 Hz; bloom quente e vinheta marrom; grão leve no ffmpeg; "dip" de lâmpadas entre as cenas (o titereiro troca o cenário), flash branco-quente na promessa e na aparição, corte seco na fome.

## O que cada skill mudou
- **lemo-opuscar**: escolha do estilo e do vocabulário (placa, janela de luz, lâmpada como mundo), abertura "buraco de luz", pipeline `render(t)`/`still`/`video`.
- **biblia-fidelidade-e-direitos**: Deus só como luz (cone cortado no couro, lâmpada que acende); sem Jesus nem violência; altar sem fogo (só pequeno brilho); pele morena e roupas da época; texto parafraseado, sem tradução citada. Ló como sobrinho, servos, cananeus "já na terra" (v. 6).
- **cor-e-luz**: color script noite fria → dourado → verde → laranja → branco seco → entardecer; a virada de temperatura (frio→quente) marca a promessa e a ordem; fome = palheta quase monocromática bleached.
- **linguagem-de-camera**: tilt para "uma terra que não se vê", crash zoom na obediência, push no vazio entre Abrão e os cananeus, pull-back no altar; sem cruzar o eixo (todos olham/andam para a direita; só Abrão no cena 1 e os cananeus olham para a esquerda, de frente para ele).
- **fundamentos-animacao**: antecipação na cabeça de Abrão (baixa antes de erguer), continuidade (véu e manto em pêndulo), tempo (pausa na batida), ação secundária (cajado, pesos), arcos nas pedras que caem.
- **design-de-personagem**: silhueta distinta (turbante branco/barba; véu longo; turbante vermelho; chapéu cônico), paleta fixa por personagem, cabeça ~1,2x.
- **historia-e-animatic**: espinha "ordem → obediência → chegada → fome", tempos idênticos às outras versões; revisão por folhas de contato.
- **animacao-2d-avancada**: poses seguradas, câmera trabalha por você, mudança visual a cada ~2 s (placas de título, lâmpada, câmera).
- **retencao-e-estrutura / embalagem**: 1º quadro forte e legível sem som (janela acesa + rosto), título curto nos primeiros 2 s, gancho "para onde ele iria?" e loop; capa com frase grande.
- **musica-e-som-seguro / pos-producao-e-som**: trilha própria sem foley, -14 LUFS, pico -1,5 dB, silêncio antes de "Houve fome".
- **originalidade-e-risco-ia**: estrutura própria (placa/janela, lâmpada como sol, torre que sai) bem diferente das outras versões; nada de IA de imagem; arquivo de prova = este repositório.

## Desvios (honestos)
- **Formato vertical**: o estilo é feito para 16:9 e palco com moldura/plateia; aqui o pano é um "banner" vertical e foi omitida a moldura lacada e as cabeças da plateia (não cabem sem perder o personagem). A tabuleta e as placas ficaram.
- **Rostos**: o estilo pede rostos "vazados" (sem preenchimento); a regra do projeto pede pele morena, então os rostos foram preenchidos com corante marrom translúcido e só olho, orelha e pontos são vazados.
- **Percussão/voz do estilo**: a trilha é do compositor do projeto; sem foley (regra do projeto), então não há sons de lâmpada, vareta, couro.
- **Mundo ao vivo vs. fixo**: "cena atrás do pano" (backstage) não foi usada; o pano nunca é mostrado do avesso.
- **Altar**: sem chama, só uma lâmpada pequena atrás (brilho morno), por fidelidade ao texto.
