# Parte 8: Ló escolhe primeiro (Gênesis 13), texto para a voz (Speechma, voz Felix)

Cole só o texto do bloco abaixo, com **uma linha em branco entre cada trecho**. São 15 trechos, um por cena do vídeo, 147 palavras. Estilo visual: gravura em cobre.

```
Como assim Abrão deixou Ló pegar a melhor terra?

Os rebanhos cresceram tanto que a terra não cabia os dois.

Os pastores começaram a brigar. Então Abrão disse a Ló: não haja briga entre nós, somos parentes.

Escolha a terra que quiser. Se for para a esquerda, eu vou para a direita. Você decide primeiro.

Ló olhou o vale do Jordão.

Era verde, cheio de água, como um jardim. Ló pensou: esse é o melhor.

Ló escolheu e foi embora.

Armou as tendas perto de Sodoma. Mas aquela gente era muito má.

Abrão ficou sozinho, com o que sobrou.

Foi então que Deus falou com ele.

Levanta os olhos. Tudo o que você vê, eu darei a você.

Como o pó da terra.

Abrão se mudou. E levantou um altar.

Parte 9: Ló morava perto de Sodoma. Até que a guerra chegou.

O melhor, mas para quem?
```

## Como usar
1. No Speechma, voz **Felix**, cole o bloco, gere e baixe o mp3.
2. Salve como `serie-da-criacao-a-cruz/vozes/parte8.mp3`.
3. Rode o mixador (ele abaixa a trilha quando a voz fala e alinha cada trecho ao início da sua cena):
```
python3 parte8-engraving/mix_voz.py serie-da-criacao-a-cruz/vozes/parte8.mp3 musica-estilos/engraving8/mix.wav parte8-engraving/out/mix_voz.wav
```
4. Troque o áudio do vídeo pela mixagem: `sh parte8-engraving/master.sh parte8-engraving/out/video.mp4 parte8-engraving/out/mix_voz.wav parte8-engraving/parte8_engraving_com_voz.mp4`.

Dica: cada trecho cabe na duração da sua cena (as cenas são as mesmas em todas as partes). Se um trecho sair mais longo que a cena, regere só ele com pausa menor.
