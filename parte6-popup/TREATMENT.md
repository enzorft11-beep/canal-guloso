# Abrão, Parte 6 (Gênesis 12:1-10) · Paper Pop-up Book (livro pop-up de papel)

Vertical 1080x1920, 80,0 s, 24 fps. Mesmos tempos das outras versões (15 cenas, `story.js`), para a narração do Felix entrar depois. Tudo desenhado em código (Canvas 2D + three.js); nenhuma IA de imagem.

## Ideia
A história é um **livro sanfonado de papel** sobre uma mesa de nogueira: a câmera percorre as páginas e cada cenário "levanta" (pop-up) quando a cena chega. Abrão é um recorte de papel articulado (frente, lado e costas), pequeno e frágil num mundo de cartolina. Deus é só luz: raios de papel dourado e luz que desce do alto (cenas 0, 8, 14), nunca um personagem. Altar: pilha de pedrinhas de papel com um pequeno brilho (sem fogo).

## Planos (todos diferentes)
0 close de Abrão em papel, olhos para o alto, raio de luz · 1 página de Harã, Abrão e Sarai, lamparina · 2 estrada de papel que se desdobra, câmera recua · 3 céu de estrelas penduradas em fios (nação, nome, bênção) · 4 retrato, 75 anos · 5 grupo andando (Sarai, Ló, servos, animais) · 6 plongée na estrada rumo a Canaã · 7 Siquém, carvalho de Moré, cananeus já na página · 8 recuo: coluna de luz sobre a terra · 9 mãos empilhando pedras (altar, torre não) · 10 Betel, sol num palito, altar ao pôr do sol · 11 rumo ao sul, placas de direção · 12 vale seco e cinza (silêncio da trilha antes) · 13 placas de direção na estrada, "para onde?" · 14 volta à noite da cena 0 (loop).

## Cor (color script, `cor-e-luz`)
Cada spread tem uma família de cor própria e nunca muda dentro de um plano: noite azul-índigo (0,1,14) → ouro de papel (2,3,4,8,9) → verde-oliva do caminho (5,6,7) → laranja do pôr do sol (10) → bege seco (11) → cinza-ferrugem da fome (12,13).

## Técnicas (Lemo-Opuscar `paper-popup`)
Recortes com borda branca de tesoura, verso de papel liso, sombra da silhueta, profundidade de campo (DOF) de lente macro, luz de abajur, HDRI de sala, poeira em suspensão, grão de papel, folhas que sobem ao entrar na cena (back-ease), personagens articulados por vistas (lado/frente/costas), ciclos de caminhada, legenda como cartela de papel, placas penduradas por fios para os títulos.

## O que cada skill mudou
- **lemo-opuscar**: gramática do estilo, motor three.js, regras do pop-up.
- **biblia-fidelidade-e-direitos**: Deus só como luz; altar sem fogo grande; paráfrase própria; cananeus como gente comum; referência "Gênesis 12".
- **cor-e-luz / linguagem-de-camera / fundamentos-animacao / design-de-personagem**: color script por spread, um movimento de câmera com motivo por cena, antecipação e pouso nas pedras, silhuetas fixas (Abrão de barba branca com cajado; Sarai de véu; Ló jovem).
- **animacao-2d-avancada / retencao-e-estrutura / embalagem**: quadro 1 forte, título nos primeiros segundos, mudança visual a cada ≤2 s, loop 14→0, gancho "Parte 7" na cena 13, capa com a frase enorme.
- **musica-e-som-seguro / pos-producao-e-som**: trilha própria sintetizada, sem foley, -14 LUFS, pico -1,5 dB, silêncio de 0,75 s antes da cena 12.
- **originalidade-e-risco-ia**: desenho e estrutura de planos exclusivos desta versão (3D de papel); o código-fonte é a prova de autoria.

## Desvios
- Renderização WebGL por software (SwiftShader), por isso lenta: o render completo leva dezenas de minutos.
- Os planos foram revisados por folha de contato do filme final; a lista de planos acima segue o código (`main.js`).
- Voz do Felix não incluída; trilha vem de `../musica-estilos/popup/mix.wav`.
