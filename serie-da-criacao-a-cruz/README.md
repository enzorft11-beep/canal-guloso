# Da Criação à Cruz: série viral em 7 episódios

**Formato:** Reels / Shorts / TikTok, vertical 9:16 (1080x1920), **1min20s por episódio**.
**Tom:** épico, emocionante, narrado em voz grave e calma, com música cinematográfica.
**Ideia central (logline):** 7 histórias da Bíblia que parecem separadas, mas são uma só: uma promessa feita no jardim que só se cumpre na cruz.

## Por que a série é amarrada assim

O Instagram e o TikTok entregam um vídeo para mais gente quando as pessoas **assistem até o fim**, **mandam por DM** e **voltam pra ver mais**. Por isso:

1. **Cada episódio abre com um gancho forte nos 2 primeiros segundos** (número, contradição ou mistério). Sem "oi, gente".
2. **Cada episódio termina apresentando o próximo** ("Parte 3: um homem de 75 anos...") e cortando antes da resposta.
3. **Existem "easter eggs" que ligam tudo**, e é isso que gera comentário e compartilhamento:
   - A promessa do Ep. 1 (o descendente que esmaga a serpente) volta no Ep. 6 e no Ep. 7.
   - Isaque carregando a lenha morro acima (Ep. 3) volta com Jesus carregando a cruz (Ep. 7).
   - José vendido por 20 moedas (Ep. 4) volta com Jesus vendido por 30 (Ep. 7).
   - O cordeiro que salva no Egito (Ep. 5) volta como "o Cordeiro de Deus" (Ep. 7).
4. **A última frase repete o gancho**, então o vídeo "emenda" no replay e conta mais tempo assistido.

## Os 7 episódios

| Ep. | Título | História | Gancho de abertura |
|---|---|---|---|
| 1 | Uma Pergunta | Criação e Queda (Gn 1 a 3) | "A humanidade perdeu o paraíso por causa de uma única pergunta." |
| 2 | A Porta | Noé e o Dilúvio (Gn 6 a 9) | "Deus mandou um homem construir um barco de 135 metros." |
| 3 | O Cordeiro | Abraão e Isaque (Gn 12 a 22) | "Deus pediu pra um pai sacrificar o filho que ele esperou 25 anos." |
| 4 | 20 Moedas | José do Egito (Gn 37 a 46) | "Vendido pelos próprios irmãos por 20 moedas de prata." |
| 5 | O Cesto | Moisés e o Êxodo (Êx 1 a 14) | "O Faraó mandou jogar no rio todos os meninos hebreus." |
| 6 | 1 Pedra | Davi e Golias (1Sm 16 e 17) | "Um gigante de quase 3 metros. Um adolescente com 5 pedras." |
| 7 | 3 Dias | Jesus: cruz e ressurreição (Evangelhos) | "Tudo que você viu nessa série apontava pra 3 dias em Jerusalém." |

## O que tem nesta pasta

| Arquivo | O que é |
|---|---|
| `ROTEIROS.md` | Os 7 roteiros completos: fala para gravar, tabela de cenas com tempo, texto na tela e legenda pronta do post. |
| `videos/` | Os 7 vídeos MP4 prontos (1080x1920, 80 s, com trilha) + o especial `especial_os_7_dias_da_criacao.mp4`, 80 s só do mundo se formando. Gere de novo com `python3 gerar_videos.py especial`. |
| `episodios.py` | A fonte de tudo. Mude um texto aqui. |
| `gerar_videos.py` | Recria os vídeos: `python3 gerar_videos.py` (todos) ou `python3 gerar_videos.py 3` (só o 3). Precisa de Python 3, Pillow, NumPy e ffmpeg. |
| `gerar_roteiros.py` | Recria o `ROTEIROS.md`. |
| `criacao.py` | Animações da criação no Ep. 1: o oceano escuro onde a luz explode quando Deus fala, e o planeta se formando nos 6 dias (luz, céu, terra e plantas, sol/lua/estrelas, aves, mergulho no planeta). |

**Sobre os vídeos:** estão no formato "história em legenda" (texto grande do momento + legenda da narração, fundo cinematográfico animado, barra de progresso, trilha épica). Dá para postar assim, porque muita gente assiste Reels sem som. Para a versão mais forte, use o vídeo como **guia de tempo**: grave a voz lendo o `ROTEIROS.md`, troque os fundos por imagens ou cenas de IA (coluna "o que aparece") e monte no CapCut por cima.

## Ritmo da narração

- 1min20s = 80 segundos. Os roteiros têm **211 a 236 palavras**, ou seja, **2,6 a 2,9 palavras por segundo**: é o ritmo de narrador de curiosidades nos Reels (ágil, sem correr). Se a sua leitura ficar mais lenta, corte as frases de recapitulação do começo de cada episódio.
- Pausa curta (meio segundo) depois do gancho e antes da revelação final. É a pausa que dá o arrepio.
- **Cada cena dura 4 a 6 segundos.** Na edição, divida cenas longas em 2 cortes (plano aberto + close) para a imagem mudar a cada 2 a 3 segundos, que é o que segura o olho.

## Bíblia visual (para manter tudo com a mesma cara)

Use **o mesmo estilo nos 7 episódios**. Sugestão:

> Pintura cinematográfica épica, luz dourada dramática, estilo de pintura a óleo digital, sombras profundas, partículas de poeira no ar, paleta quente (dourado, ocre, azul noturno), vertical 9:16.

Modelo de prompt em inglês para gerar as imagens/cenas em IA (Kling, Veo, Midjourney, Leonardo, Canva):

```
[descrição da cena], epic biblical cinematic digital oil painting, dramatic golden rim light,
deep shadows, dust particles, warm ochre and night-blue palette, vertical 9:16, highly detailed
Negativo: text, watermark, modern clothing, cartoon, photo-realistic faces, extra fingers
```

Personagens recorrentes não existem entre episódios (cada um tem o seu herói), então a consistência vem do **estilo e da paleta**, não do rosto. Evite mostrar o rosto de Deus: use luz, voz, nuvem, fogo.

## Som

- **Voz:** grave, pausada, masculina ou feminina, sempre a mesma nos 7. Pode ser sua voz gravada no celular (melhor para originalidade) ou voz de IA (ElevenLabs, CapCut). Se usar IA, marque o rótulo "Criado com IA" no Instagram.
- **Música:** trilha épica sem letra, baixa (-18 a -22 dB sob a voz). Use a biblioteca de áudio do próprio Instagram/TikTok/CapCut para não ser mutado.
- **Efeitos:** trovão (Ep. 2), vento e fogo (Ep. 5), impacto seco na pedra (Ep. 6), pedra rolando (Ep. 7).

## Plano de postagem

- **1 episódio por dia, sempre no mesmo horário** (ex.: 19h ou 20h30). Não poste tudo de uma vez: quem termina a Parte 1 tende a receber a Parte 2 quando ela sai.
- **Fixe o Episódio 1 no perfil** e, se a opção aparecer para sua conta, vincule os Reels em sequência.
- Em cada post, **fixe seu próprio comentário**: "Parte [N+1] sai amanhã às [hora]. Comenta 🙏 que eu te marco."
- Poste os mesmos vídeos no TikTok e no YouTube Shorts, mas **exporte sem a marca d'água de um no outro**.

## Depois de postar

Anote de cada episódio: visualizações, tempo médio assistido, % que assistiu até o fim, envios e comentários. Compare **quantas pessoas da Parte 1 foram para a Parte 2**. Se cair muito de um episódio para o outro, o problema está no **final do episódio anterior** (o gancho para o próximo), não no começo do seguinte. Me manda esses números que eu ajusto os roteiros.

## Notas de fidelidade

- **135 metros (Ep. 2):** 300 côvados. O côvado varia entre ~45 e ~52 cm, então a arca teria entre 135 e 155 m. Usei o valor menor.
- **Quase 3 metros (Ep. 6):** o texto hebraico tradicional diz "6 côvados e um palmo" (~2,9 m). Alguns manuscritos antigos (a Septuaginta e um dos Manuscritos do Mar Morto) dizem 4 côvados (~2 m). Se alguém comentar isso, é verdade, e é ótimo para engajamento.
- **Moisés com 40 anos (Ep. 5):** essa idade vem de Atos 7:23 e 7:30, não de Êxodo.
- **"Deus transformou em bem" (Ep. 4):** a frase é de Gênesis 50:20, dita por José anos depois da revelação de Gênesis 45. O roteiro junta os dois momentos e deixa isso claro com "anos depois".
