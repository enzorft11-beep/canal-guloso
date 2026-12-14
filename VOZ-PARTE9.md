# Parte 9: O resgate de Ló e Melquisedeque (Gênesis 14), texto para a voz (Speechma, voz Felix)

Cole só o texto do bloco abaixo, com **uma linha em branco entre cada trecho**. São 15 trechos, um por cena do vídeo, 141 palavras. Estilo visual: xilogravura.

```
Como 318 homens venceram 4 reis? Tudo por causa de Ló.

Reis em guerra venceram Sodoma e levaram Ló.

Um fugitivo avisou Abrão. Ele reuniu 318 homens treinados da sua casa e saiu atrás dos reis.

À noite, Abrão dividiu os homens e chegou de surpresa. Foi atrás dos reis até Damasco.

Ló e tudo o que era dele voltaram.

Na volta, o rei de Sodoma veio ao encontro de Abrão.

Mas outro rei chegou primeiro.

Melquisedeque, rei de Salém, trouxe pão e vinho. Era sacerdote do Deus Altíssimo.

Ele abençoou Abrão em nome de Deus.

Abrão deu a décima parte de tudo.

O rei de Sodoma ofereceu os bens. Abrão disse: não quero nada.

Nem um fio de linha.

Ninguém diria: eu enriqueci Abrão.

Parte 10: de noite, Deus mandou Abrão contar as estrelas.

Contra quatro reis, só 318 homens.
```

## Como usar
1. No Speechma, voz **Felix**, cole o bloco, gere e baixe o mp3.
2. Salve como `serie-da-criacao-a-cruz/vozes/parte9.mp3`.
3. Rode o mixador (ele abaixa a trilha quando a voz fala e alinha cada trecho ao início da sua cena):
```
python3 parte9-woodcut/mix_voz.py serie-da-criacao-a-cruz/vozes/parte9.mp3 musica-estilos/woodcut9/mix.wav parte9-woodcut/out/mix_voz.wav
```
4. Troque o áudio do vídeo pela mixagem: `sh parte9-woodcut/master.sh parte9-woodcut/out/video.mp4 parte9-woodcut/out/mix_voz.wav parte9-woodcut/parte9_woodcut_com_voz.mp4`.

Dica: cada trecho cabe na duração da sua cena (as cenas são as mesmas em todas as partes). Se um trecho sair mais longo que a cena, regere só ele com pausa menor.
