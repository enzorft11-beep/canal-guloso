# Parte 6, "Abrão": tratamento no estilo 80s Cel Anime

Série "Da Criação à Cruz", Parte 6 (Gênesis 12:1-10; Hebreus 11:8).
Mesmo roteiro, mesmas 15 falas e mesma conferência bíblica da versão 2D (`ROTEIRO-PARTE6.md`). Muda só a imagem e a trilha.

## Briefing (padrões decididos)
- **Formato:** vertical 1080x1920 a 24 fps, ~80 s. A série é publicada em Reels, Shorts, TikTok e Kwai. O STYLE.md pede 16:9; aqui o quadro é vertical por exigência da plataforma, e todo o resto do estilo fica (cel chapado, cenário aerografado, luz por trás, fita de vídeo em TV de tubo).
- **Idioma:** português, só uma linha de legenda (sem a linha em japonês ou chinês do demo).
- **Voz:** a narração Felix (Speechma) ainda não foi gravada. Este corte usa os **tempos da versão 2D** (os mesmos de `tempos()`), então a voz entra depois sem mudar as cenas. Até lá, a fala aparece como legenda.
- **Som:** só música, **sem efeitos sonoros** (decisão do usuário na Parte 5). Por isso a tabela de som não tem foley. A trilha é sintetizada em numpy, sem direitos de terceiros.
- **Deus nunca aparece como personagem**: só luz por trás (o "透過光" do estilo), que é exatamente a ferramenta nativa do estilo.
- **Personagens:** pele morena, roupas da época. Abrão tem 75 anos: barba e cabelo brancos, rosto comprido de anime dos anos 80, sem olhos "moe". Cor de destaque dele: **a faixa dourada** (o dourado da marca da série), que aparece em todas as luzes.

## Três estruturas possíveis
1. **Viagem lateral contínua** (travelling com parallax do começo ao fim): a caravana anda da esquerda para a direita, e o mundo muda de cor por baixo dela. Bom para ritmo, mas apaga os momentos parados (a ordem, o altar) e fica parecido demais com o "corredor" do demo.
2. **Abertura de anime falsa** (cada personagem apresentado com pose e cartela de nome): divertido, mas troca a história por um catálogo; Gênesis 12 é uma obediência, não um elenco.
3. **Um lugar, várias horas, e uma estrada** (escolhida): três "modelos de cor" fixos marcam a história. **Noite azul** (a ordem e a promessa), **dourado** (a estrada e Canaã) e **branco seco** (a fome). O mesmo vale do Canaã aparece **repintado** na fome (o movimento nativo "uma composição antiga repintada"). Por que: o arco da parte é exatamente "promessa → caminho → falta", e a cor conta isso sem palavras.

**Abertura:** em vez de mostrar onde estamos, abrimos já no **close extremo dos olhos de Abrão** com a luz descendo e passando por eles: a ordem já está acontecendo.
**Final:** pan lento subindo até o céu estrelado (a mesma noite do começo), e o loop emenda no primeiro quadro.
**Movimento nativo no pico:** a **luz de fundo** (透過光). Na promessa (cena 3) as estrelas "acendem" uma a uma através do quadro e viram a constelação de uma multidão. É a imagem que as pessoas vão lembrar.

## Logline e arco
Um homem de 75 anos, sem filhos, ouve uma ordem para deixar tudo, obedece sem saber para onde vai, chega à terra prometida e a encontra com fome.
- **Início:** a noite da ordem (cenas 0 a 3)
- **Virada:** a partida e a estrada (cenas 4 a 8)
- **Pico:** o altar em vez da torre (cenas 9 e 10)
- **Queda e gancho:** a fome e a encruzilhada (cenas 11 a 13), e o loop (14)

## Referência (benchmark)
- **Aprender:** OVAs e séries de TV dos anos 80 em geral: cenário pintado com aerógrafo contra personagem chapado, luz atravessando o quadro, desenhos segurados com só cabelo e roupa se mexendo, "harmony" (quadro pintado) no clímax. A escala "personagem pequeno num mundo enorme" das grandes paisagens de fantasia da época.
- **Não pegar:** nenhum personagem, design, cena famosa, logotipo ou melodia de obra existente. Nada do demo da biblioteca (moto, cidade neon, chuva, entrega de fita).

## Lista de planos
| # | s | Plano | Câmera | Por quê |
|---|---|---|---|---|
| 0 | 5,45 | close extremo dos olhos de Abrão, depois corte para meio corpo dele e Sarai sob o feixe | luz descendo pelo rosto; corte seco | o gancho entra no rosto, e a ordem é luz, não figura |
| 1 | 5,45 | Harã ao entardecer: muro, casas de barro, poço; Sarai de perfil na porta | travelling lateral lento, 3 camadas | situar o lugar e a falta (ela olha crianças ao longe) |
| 2 | 8,07 | grande plano geral da madrugada: estrada que some na névoa; Abrão minúsculo | grua subindo sobre o cenário alto | homem pequeno num mundo enorme: "uma terra que não se vê" |
| 3 | 8,07 | céu noturno; estrelas acendem e formam a multidão | grua descendo do céu até Abrão e Sarai de costas | o pico visual: a promessa como luz |
| 4 | 4,14 | meio corpo de Abrão fechando os olhos e erguendo o cajado | busto segurado com faixas de luz | decisão: "partiu sem saber" |
| 5 | 7,19 | caravana em contraluz saindo de Harã (silhuetas com borda quente) | travelling lateral | partida coletiva, sem precisar desenhar rostos de frente |
| 6 | 3,71 | estrada; o sol cruza o céu 3 vezes | panorâmica rápida, cortes de luz | o tempo da viagem em 3 segundos |
| 7 | 7,19 | o carvalho de Moré; cananeus à sombra, Abrão chega pela esquerda | plano fixo largo, depois aproximação | "mas já havia gente" |
| 8 | 4,58 | close de Abrão olhando para cima; luz dourada passa | busto segurado com faixa de luz dourada | a segunda promessa |
| 9 | 4,14 | inserto: mãos empilhando pedras; a torre de Babel ao longe se apaga | inserto com bokeh e brilho deslizando | o contraste com a Parte 5 |
| 10 | 5,89 | Betel ao pôr do sol: Abrão de braços erguidos diante do altar, chama fina | quadro pintado (harmony) com pan lento | o momento de adoração segurado |
| 11 | 3,71 | caravana para o sul, a terra perdendo cor | travelling lateral, parallax | a descida |
| 12 | 3,27 | o mesmo vale da cena 7 **repintado** seco: árvore sem folhas, sol branco | plano fixo, 1 batida de silêncio | o fundo do poço: o que mudou |
| 13 | 5,45 | encruzilhada ao anoitecer, Abrão e Sarai de costas | aproximação lenta | gancho: para onde ir? |
| 14 | 3,71 | pan subindo até o céu estrelado da cena 0 | pan vertical | loop com a abertura |

## Folha de batidas
0,0 olhos / 1,8 corte para o feixe / 5,45 Harã / 10,9 madrugada / 19,0 céu da promessa / 27,1 obediência / 31,2 caravana / 38,4 estrada / 42,1 Siquém / 49,3 2ª promessa / 53,9 altar / 58,0 Betel / 63,9 sul / 67,6 fome (silêncio) / 70,9 encruzilhada / 76,3 loop / 80,0 fim.

## Mapa de música (tempo 84 bpm; 1 compasso = 2,857 s)
| Trecho | Cenas | Instrumentos | Estado |
|---|---|---|---|
| Noite | 0 a 3 | pad de cordas, sino FM, piano elétrico FM em acordes maj7/9 | calmo, aberto; batida de metais no título da cena 0 |
| Estrada | 4 a 8 | entra o arpejo analógico e o baixo slap suave, bateria eletrônica leve | movimento |
| Altar | 9 e 10 | metais sintéticos em acorde longo, sino | o ápice, mais alto |
| Queda | 11 a 13 | só pad, arpejo some; **1 batida de silêncio total** antes de "Houve fome" | vazio |
| Loop | 14 | o pad da abertura volta | emenda |

## Tabela de som
| Trecho | Ambiente | Foley | Música |
|---|---|---|---|
| todos | nenhum | nenhum (pedido do usuário) | como no mapa acima |

## Legendas e títulos
- **Legenda:** Barlow Semi Condensed 600, ~54 px, creme-amarelo com contorno escuro grosso e sombra, desenhada **dentro** da passada de fita/CRT. Fica em y ≈ 1300 (fora da área dos botões do Reels, abaixo dos rostos), não 96 px acima da borda.
- **Títulos de cena** (o texto "tela"): itálico pesado (Kanit Black Italic) em **gradiente cromado** (céu → linha branca → violeta → rosa → dourado), contorno escuro e neon, acendendo em 12 fps com um brilho de estrela. Sem linha em japonês.
- Cabeçalho pequeno "DA CRIAÇÃO À CRUZ · PARTE 6" no topo, como nas outras partes.
