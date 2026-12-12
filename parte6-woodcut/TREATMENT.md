# Abrão, Parte 6 (Gênesis 12:1-10) · Woodcut Print (xilogravura)

Vertical 1080x1920, 80,0 s, 24 fps. Mesmos tempos das outras versões (15 cenas, `story.js`), para a narração do Felix entrar depois. Tudo desenhado em código; nenhuma IA de imagem.

## Ideia
Cada cena é **uma chapa impressa** num caderno sem palavras (Masereel/Lynd Ward): a luz só existe onde a faca cortou. Abrão é quase sempre visto **de costas**, pequeno diante do mundo, como alguém que obedece sem ver o destino. Deus é só luz: raios talhados em u-gouge saindo do alto (cenas 0, 8, 14). Uma "rota" gravada na margem inferior (Harã, Siquém, Betel, Neguebe) com a marca do grupo mostra o caminho de Gn 12:4-9 sem tirar nada da chapa.

## Três estruturas candidatas
1. **Livro de horas**: 15 chapas travadas, câmera parada. Fiel ao estilo, mas fraco para Reels (sem movimento a cada 2 s).
2. **A mesma chapa regravada**: um único bloco, cada cena corta mais fundo. Bonito, porém a viagem (lugares diferentes) some.
3. **Chapas em sequência com câmera de faca (ESCOLHIDA)**: 15 impressões, cada uma com enquadramento e movimento próprios, cor de chapa trocada por cena (color script), loop noite→noite (a cena 14 *re-entinta* os raios da cena 0 até o primeiro quadro).

## Planos (todos diferentes)
0 raios cortados do alto, push-in de baixo para o homem · 1 dois vultos sentados de costas no terraço, travelling lateral, lamparina · 2 faca traça a estrada em macro e a câmera recua 3,3x até o mundo (casas de Harã) · 3 tilt de Abrão às estrelas (nação), um grande sol cortado (nome), telhados iluminados (bênção) · 4 retrato, push lento, piscada, olhar à direita · 5 travelling lateral com paralaxe que ultrapassa o grupo (ovelhas, servos, jumento, Ló, Sarai, Abrão à frente) · 6 plongée sobre campos em colcha, grua subindo · 7 tilt do carvalho de Moré para o grupo; cananeus e fumaça à direita (pan) · 8 snap de recuo: coluna de luz talhada ("a tua descendência") · 9 macro das mãos empilhando pedras, antecipação, pouso, pequeno brilho · 10 Betel, sol baixo gigante, braços erguidos, brilho pequeno no altar · 11 de costas, estrada em perspectiva rumo ao sul, dolly · 12 vale seco, snap zoom sobre o chão rachando (silêncio da trilha antes) · 13 três estradas, grua subindo das costas de Abrão ("para onde?") · 14 = cena 0 em sentido inverso (loop).

## Cor (color script, `cor-e-luz`)
Tinta preta `#111` + papel `#EFE8D8` fixos. **Uma cor de chapa por impressão** (sempre só onde a madeira foi cortada): azul-da-prússia `#4A82B2` noite/chamado (0,1,14) → ouro `#E0AE4E` aurora e promessa (2,3,4,8,9) → verde-oliva `#8FA24C` caminho e pasto (5,6,7) → laranja `#E08A33` pôr do sol em Betel (10) → ocre seco `#C7A24A` (11) → ferrugem `#C2562B` fome e dúvida (12,13). Saltos de temperatura caem sempre num corte, nunca dentro de um plano.

## Técnicas (Lemo-Opuscar `woodcut`)
Halo branco de faca em volta de silhuetas, hachura que segue a forma (`shape`, `hatch`), pele cortada em branco com traços pretos, barba/cabelo como massa preta com cortes brancos, céu como cortes largos que quase se fundem, raios (`rays`), estrelas e grama como cortes de ponta (`flecks`), revelação por corte (a imagem nasce talhada, nada faz fade), corte duro = nova impressão (2 quadros de registro deslocado), personagens em 12 fps, câmera e luz em 24 fps, legendas em tipografia móvel na margem de papel, títulos talhados em placa preta (revelados por varredura da faca).

## O que cada skill mudou
- **lemo-opuscar**: gramática do estilo, motor de impressão, regra de "legenda na margem".
- **biblia-fidelidade-e-direitos**: Deus só como luz; sem fogo grande no altar (só um pequeno ponto de luz); paráfrase própria sem tradução protegida; pele morena = rosto em tinta clara, roupas simples; cananeus como gente comum, sem violência; referência "Gênesis 12:1–10" na margem.
- **cor-e-luz**: cor por emoção acima; `color_script.py` rodado nos quadros.
- **linguagem-de-camera**: um movimento com motivo por cena; plongée (6), contra-plongée/tilt (3), snap (8, 12), grua (13), sem personagens trocando de lado (marcha sempre para a direita: 2, 5, 11).
- **fundamentos-animacao**: antecipação e pouso da pedra (9, ~0,6 s de recuo antes da descida, tremor no pouso), ação secundária (manto balança, chama da lamparina, fumaça), ciclo de caminhada com ossilação e passos alternados.
- **design-de-personagem**: silhuetas fixas: Abrão (barba/cabelo brancos, manto largo, cajado), Sarai (véu), Ló (jovem, cabelo curto, cinto), servos; paleta única tinta/papel.
- **historia-e-animatic / animacao-2d-avancada / retencao-e-estrutura / embalagem**: quadro 1 forte (raios + homem), título talhado em 0,3 s, mudança visual ≤ 2 s, loop 14→0, gancho "Parte 7" na cena 13, capa com a frase enorme.
- **musica-e-som-seguro / pos-producao-e-som**: trilha própria (compositor separado), sem foley, -14 LUFS, pico -1,5 dB, silêncio antes da cena 12.
- **originalidade-e-risco-ia**: desenho e estrutura de planos exclusivos desta versão (chapas e câmeras próprias, rota gravada, retrato em corte); arquivo de prova = código-fonte.

## Desvios (honestidade com o estilo)
- A faixa de baixo (rota + referência) e o cabeçalho são tipografia na margem de papel; a margem não se move.
- Cor de chapa muda a cada cena (o estilo prevê no máximo UMA chapa de cor por impressão; aqui cada impressão tem a sua, exigência do color script do brief).
- Sem a transição "peel" (descolar a folha): todas as passagens são corte duro com registro deslocado (mais barato; coerente com o estilo).
- Sem o bloco de madeira visível nem título espelhado.
- Rostos de corpo inteiro são pequenos; personagens de costas na maior parte (escolha de enquadramento, não erro).
- Voz do Felix não incluída; trilha vem de `../musica-estilos/woodcut/mix.wav`.

## Revisão (revisao-de-animacao)
Preenchida no relatório final (ver resposta).
