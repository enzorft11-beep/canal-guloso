# Torre de Babel (Gênesis 11:1-9), Parte 5 de "Da Criação à Cruz"
## Plano de cor, som e produção (vertical 1080x1920)

Aviso de ambiente: o motor do projeto (parts.py, toon.py, engine2d.py, run_part.py) não está neste ambiente. O repositório só tem `episodios/davi-e-golias/`. Os únicos scripts encontrados são `color_script.py` e `narrar.py`, dentro das pastas das skills. Não rodei nada: os comandos abaixo são os documentados nas skills e precisam ser confirmados no computador onde está o motor.

---

## 1. Color script (6 momentos)

| # | Momento | Emoção | Paleta (hex sugerido) | Luz | Termos de prompt |
|---|---|---|---|---|---|
| 1 | Unidade (todos falam a mesma língua, Gn 11:1) | união, calma, alegria | `#F6E7C8` fundo, `#E8C46A` ouro, `#C9783F` terracota, `#6B8F71` verde-oliva | alta e suave, quente | warm golden hour light, soft harmony palette |
| 2 | Construção (tijolo e betume, Gn 11:3-4) | orgulho crescendo, esforço | `#B5653A` tijolo, `#D9A441` ocre, `#5C6B73` pedra, `#8C7355` terra | lateral, quente, poeira no ar | dusty warm light, brick and clay tones |
| 3 | Sol sobre a cidade (torre que "chega ao céu", Gn 11:4) | grandeza e ameaça | `#FFF1B8` luz alta, `#F2B138` dourado, `#3B2F4A` sombra roxa, contorno dourado | contra-luz forte (rim), sombra longa | backlit sun, long violet shadows, golden rim light |
| 4 | Confusão (línguas se misturam, Gn 11:7) | caos, medo | `#2E6E7E` teal, `#C4392B` vermelho, `#1E1E2A` quase preto | luz dura de lado, contraste alto | harsh side light, teal and red clash, high contrast |
| 5 | Dispersão (cada um vai para um lado, Gn 11:8-9) | tristeza, separação | `#6E7F8D` cinza-azulado, `#A9B8C4` azul pálido, `#3F4A57` | baixa, difusa, pouca saturação | muted desaturated blues, soft overcast light |
| 6 | Esperança (a cidade fica para trás, o povo segue com vida) | recomeço, consolo | `#F9D8B4` amanhecer, `#B9A7D6` lavanda, `#FFF6E0` luz branca, `#8FB8A8` verde-água | amanhecer suave, brilho leve | dawn pastel light, lavender haze, gentle bloom |

Regras de continuidade:
- A virada mais forte de cor é entre o 3 (dourado) e o 4 (teal e vermelho). É ali que a história muda de direção.
- Use `color_script.py` (skill `cor-e-luz`) com as cenas na ordem para checar salto de brilho e de temperatura entre vizinhas.
- Cores fixas dos personagens: definir em `CAST` (toon.py) antes da prévia. Não foi possível confirmar se `CAST` existe no motor.

---

## 2. Plano de trilha (trilha própria do motor, sem música famosa)

Blocos sugeridos pela estrutura de 6 momentos. Confira os tempos no roteiro final.

| Bloco | Momento | Clima | Observação |
|---|---|---|---|
| A | Unidade | calm → joy | pulso leve, sem melodia marcante |
| B | Construção | tension (baixa) | ritmo de trabalho, percussão seca |
| C | Sol sobre a cidade | epic (curto, 3 a 4 s) | pico só aqui; depois corte para silêncio |
| D | Confusão | dark → tension | dissonância, sons que se sobrepõem |
| E | Dispersão | sad | cordas ou tom grave, sem letra |
| F | Esperança | dream | fecha com a trilha mais suave da parte |

Regras:
- Gere a trilha pelo motor (`engine2d.make_audio`; o skill cita também `jaudio.py`, não confirmado aqui). Não use louvor nem hino: nem trecho, nem arranjo parecido.
- Silêncio de 0,3 s antes da revelação do sol (momento 3) e antes da frase final de suspense.
- Efeitos: vento leve (1), martelos e pedra (2), porta ou passo para dispersar (5). Os efeitos do motor são gerados por ele, sem licença de terceiros.

---

## 3. Plano de narração

Vale a pena narrar? Sim. Gênesis 11 é quase todo narrativo (o texto explica o motivo da confusão), e o público de Shorts de 82 s perde o fio sem voz.

- Ordem de preferência: (1) sua própria voz, gravada no celular; (2) Piper pt_BR.
- Voz Piper recomendada: `pt_BR-faber-medium.onnx`. Alternativa: `edresson` (low), que tem licença CC BY 4.0 e exige crédito na descrição ("Voz: Piper / edresson, CC BY 4.0"). Antes de monetizar, confira o MODEL_CARD da voz escolhida.
- Não use edge-tts para vídeo monetizado.
- Ritmo: 2 a 2,5 palavras por segundo. Uma linha por cena no arquivo de falas.
- Trilha abaixa nas falas: `narrar.py --mix` faz ducking com `sidechaincompress`. A música deve ficar 12 a 18 dB abaixo da voz.
- Se uma fala for maior que a cena, aumente `dur` no roteiro e renderize só aquela parte. Não acelere a voz.
- Comandos (da skill, não verificados aqui): `python narrar.py --texto falas.txt --voz pt_BR-faber-medium.onnx --saida voz.wav` e `python narrar.py --mix --video episodio.mp4 --voz voz.wav --saida final.mp4`.

---

## 4. Plano de masterização

- Alvo: -14 LUFS integrado, pico real (true peak) -1 dBTP.
- Medir antes de publicar (ffmpeg, se instalado): `ffmpeg -i final.mp4 -af loudnorm=I=-14:TP=-1:LRA=11:print_format=summary -f null -`
- Checar:
  - LUFS integrado perto de -14 (aceite -14 ± 1);
  - true peak em -1 dBTP ou abaixo;
  - voz inteligível sobre a trilha, sem estourar no "p";
  - nenhum clipping nos efeitos de impacto;
  - o primeiro quadro já tem som;
  - ouvir no celular, com e sem fone.

---

## 5. Checklist de produção (em ordem)

1. **Roteiro:** escrever as falas e as cenas a partir de Gênesis 11:1-9 (texto e fidelidade: skill `biblia-fidelidade-e-direitos`, não carregada nesta sessão). Marcar a emoção de cada cena.
2. **Paleta e trilha:** aplicar a tabela do item 1 e os blocos do item 2 nos prompts e no `parts.py` (quando existir).
3. **Prévia:** `python run_part.py 5 prev` (documentado na skill `producao-2d-biblica`; não verificado aqui). Olhar a imagem antes do render: rostos inteiros, legenda fora do rosto, nada flutuando.
4. **Render:** `python run_part.py 5`. Se só uma cena falhar: `python run_part.py 5 full N`.
5. **Quadros de conferência:** tirar 4 a 6 quadros com ffmpeg (`-ss`), incluindo o momento 3 (sol) e o 4 (confusão). Checar cor contra o color script.
6. **Áudio:** gerar a voz (`narrar.py`), mixar com ducking e medir -14 LUFS / -1 dBTP.
7. **Upload no YouTube:** como Short (até 3 min; esta parte tem cerca de 82 s). Título no padrão: "Torre de Babel | Da Criação à Cruz Parte 5". Ligar o "Vídeo relacionado" ao filme completo, quando existir.
8. **Público ("Não é para crianças"):** a skill `youtube-shorts-e-longos` diz que a série principal é "Não é conteúdo para crianças" por padrão, e que linha infantil vai em "Feito para crianças". Babel não tem violência, mas a decisão final é sua: confirme com a classificação da série antes de subir.
9. **Rótulo de IA:** marcar "Sim" só se houver cena ou voz realista feita com IA. Desenho 2D não precisa. A voz Piper é sintética: decida se isso conta como voz realista antes de subir.
10. **Legenda e descrição:** 2 linhas com "Torre de Babel animada", o versículo (Gênesis 11:1-9), capítulos se for o filme completo, e a playlist da série.
11. **Crédito:** se usar edresson, incluir "Voz: Piper / edresson, CC BY 4.0". Com trilha própria do motor, não há crédito de terceiros.

---

## Pontos em aberto (não verificados)
- O motor (parts.py, toon.py, engine2d.py, run_part.py, `CAST`, `make_audio`, `jaudio.py`) precisa ser conferido no computador onde ele está. Nada foi executado aqui.
- Classificação "Não é para crianças" e rótulo de IA da voz Piper: decisão do dono do canal.
- Licença da voz escolhida (MODEL_CARD) antes de monetizar.
