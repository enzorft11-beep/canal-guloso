# Revisão de som e pós-produção: Torre de Babel v3

Arquivo medido: `/tmp/claude-0/s/254296746327/scratchpad/babel/v3.mp4` (1080x1920, 80,5 s, H.264 + AAC 96 kHz estéreo).
Voz medida: `/tmp/claude-0/s/254296746327/scratchpad/babel/audio_piper_v2/narracao.wav` (mono, 44,1 kHz, 16 bits).

## 1. Loudness

| Medida | Valor | Alvo | Situação |
|---|---|---|---|
| Integrada (LUFS) | -13,8 | -14 | 0,2 LU acima |
| True peak (dBTP) | -0,9 | -1 | 0,1 dB acima |
| LRA | 3,8 LU | - | variação pequena, esperada para narração contínua |
| Pico de amostra | -0,9 dBFS | - | sem clipping |

Ajuste recomendado (só volume, sem recodificar o vídeo):

```
ffmpeg -i v3.mp4 -c:v copy -af "volume=-0.2dB" -c:a aac -b:a 192k -ar 48000 v4.mp4
```

Resultado esperado: cerca de -14,0 LUFS e -1,1 dBTP. A troca para 48 kHz deixa o áudio no padrão de vídeo (o 96 kHz é desnecessário).

## 2. Ducking (a música abaixa com a voz?)

Medição pelo vídeo final (estimativa por subtração de energia, porque não há stems separados da v3):

- Música sem voz: -16,7 dBFS RMS.
- Música durante a fala (energia total menos a voz): cerca de -32,7 dBFS.
- Redução estimada da música: **cerca de 16 dB** durante a fala.
- Voz sobre a música durante a fala: cerca de 16,6 dB acima.

Conclusão: o ducking está funcionando na v3. A margem de erro da estimativa é de alguns dB.

Atenção: o arquivo `audio_piper_v2/mix.wav` não tem ducking (o ganho da trilha é -4,7 dB com e sem fala). Ele não é o áudio da v3. Também não confere o `trilha.wav` com a música da v3 (a música da v3 está cerca de 6 dB mais alta que o `trilha.wav`). Confirme qual mix foi exportado para a v3 antes de reexportar.

## 3. Clipping e distorção

- Pico final de -0,9 dBFS, sem amostras em 0 dBFS no vídeo: sem clipping na v3.
- Risco na fonte: o `narracao.wav` do Piper encosta em 0 dBFS (pico -0,0 dBFS). Ao mixar, a voz ficou em -0,8 dB, então não houve estouro. Para futuras versões, normalize a voz para -3 dBFS antes do mix.
- Sem sinal de "flat factor" nem de distorção evidente pelas medidas.

## 4. Inteligibilidade da voz

- Voz durante a fala: cerca de -16 dBFS RMS, 16 dB acima da música.
- Medição objetiva de inteligibilidade (STOI) **não foi feita**. A avaliação de clareza precisa de escuta: ouça no celular, com e sem fone, e confira se as frases de suspense (antes da tela preta) se entendem.
- O volume da voz em relação à música está adequado pelos números.

## 5. Rótulo de conteúdo com IA

- **YouTube:** a regra de divulgação vale para conteúdo sintético que **pareça realista** (pessoa real dizendo ou fazendo algo que não fez, evento ou lugar real alterado, cena realista que nunca aconteceu, música por IA como foco). Animação não realista está fora dessa exigência, segundo a página de ajuda do YouTube consultada. A voz sintética de um narrador fictício, sem imitar pessoa real, não se enquadra na regra.
- **Instagram e TikTok:** não verifiquei as regras atuais de cada um nesta revisão. Confira antes de postar.
- **Recomendado (não obrigatório):** escreva na descrição "Narração sintética (Piper)". Custa nada e evita problema se a regra mudar ou se um revisor entender de outro jeito.
- Não clone a voz de uma pessoa real sem autorização por escrito.

## 6. Licença e risco de bloqueio

- **Piper (código):** licença MIT.
- **Voz pt_BR-faber-medium:** o `faber.onnx.json` local não traz campo de licença nem de dataset. Não existe MODEL_CARD na pasta local. Na página do repositório `rhasspy/piper-voices` (Hugging Face), a pasta da voz lista um arquivo `MODEL_CARD` (456 bytes) e o repositório mostra "License: mit". Não consegui ler o texto do MODEL_CARD pela ferramenta de busca, então não sei se a licença da voz é a mesma do repositório nem qual é o dataset de treino.
- **O que você precisa verificar antes de monetizar:** abra `https://huggingface.co/rhasspy/piper-voices/blob/main/pt/pt_BR/faber/medium/MODEL_CARD`, leia a licença e a origem dos dados, e guarde uma captura de tela com a data. Se a licença não permitir uso comercial, troque a voz (por exemplo, a edresson, que é CC BY 4.0 e exige crédito na descrição) ou use a sua própria voz.
- **Trilha:** o `trilha.wav` existe na pasta, mas não encontrei registro de origem. O padrão do projeto é trilha gerada por script (sem sample de terceiros). Confirme que foi gerada pelo motor do projeto, e não copiada de uma biblioteca.
- **Risco de bloqueio por Content ID:** baixo. A trilha é sintetizada e a voz não é música comercial. O risco que resta está na licença da voz, não em reivindicação.

## Resumo

| Item | Situação |
|---|---|
| Loudness | -13,8 LUFS / -0,9 dBTP: ajuste de -0,2 dB para o alvo |
| Ducking | Presente, cerca de 16 dB (estimativa) |
| Clipping | Não há na v3 |
| Voz | Clara pelos números; precisa de escuta |
| Rótulo IA | Não obrigatório pela regra do YouTube para animação; recomendado escrever na descrição |
| Licença voz | MIT no repositório; faber sem confirmação no MODEL_CARD, verificar antes de monetizar |
