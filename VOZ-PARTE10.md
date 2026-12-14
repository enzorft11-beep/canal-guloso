# Parte 10: As estrelas e a aliança (Gênesis 15), texto para a voz (Speechma, voz Felix)

Cole só o texto do bloco abaixo, com **uma linha em branco entre cada trecho**. São 15 trechos, um por cena do vídeo, 144 palavras. Estilo visual: livro pop-up.

```
Por que Deus mandou Abrão contar as estrelas? Ele não tinha nem um filho.

Deus disse: não tenha medo, eu sou o seu escudo.

Abrão respondeu: o que adianta tudo isso? Não tenho filho. Meu herdeiro será um servo da minha casa.

Mas Deus disse: não será ele. O seu herdeiro será um filho seu, nascido de você.

Então Deus o levou para fora.

Olha para o céu e conta as estrelas, se puder. Assim será a sua descendência.

E Abrão acreditou em Deus.

Deus viu essa confiança e a contou como justiça.

Mas ele perguntou: como vou ter certeza?

Deus fez uma aliança com ele.

Abrão dormia. Uma tocha de fogo passou entre os dois lados.

Deus prometeu a terra a ele.

Do Egito até o Eufrates.

Parte 11: Sarai cansou de esperar. E tomou uma decisão.

Contar não dava. Mas ele confiou.
```

## Como usar
1. No Speechma, voz **Felix**, cole o bloco, gere e baixe o mp3.
2. Salve como `serie-da-criacao-a-cruz/vozes/parte10.mp3`.
3. Rode o mixador (ele abaixa a trilha quando a voz fala e alinha cada trecho ao início da sua cena):
```
python3 parte10-popup/mix_voz.py serie-da-criacao-a-cruz/vozes/parte10.mp3 musica-estilos/popup10/mix.wav parte10-popup/out/mix_voz.wav
```
4. Troque o áudio do vídeo pela mixagem: `sh parte10-popup/master.sh parte10-popup/out/video.mp4 parte10-popup/out/mix_voz.wav parte10-popup/parte10_popup_com_voz.mp4`.

Dica: cada trecho cabe na duração da sua cena (as cenas são as mesmas em todas as partes). Se um trecho sair mais longo que a cena, regere só ele com pausa menor.
