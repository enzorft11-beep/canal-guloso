# Parte 8 · Gravura em cobre: tratamento

**Ideia visual:** cada cena é uma "chapa" gravada (linhas finas de buril) com aquarela por baixo, numerada em algarismos romanos, como em um livro antigo de estampas. A escolha de Ló vira uma pergunta de página: duas estradas, dois lados, e um vale verde cercado de linhas.

- **Motor:** `engine/` (Plate, burin, wash) da biblioteca Lemo-Opuscar, o mesmo da Parte 6; cenas novas em `scenes.js`.
- **Câmera:** `track([...])` entre quadros-chave; a cena 7 é uma panorâmica larga (chapa de 2700 px) acompanhando a caravana de Ló.
- **Paleta:** papel creme, tinta sépia/ferro-gálico, aquarela só onde a história pede (o vale verde, o céu de Hebrom).
- **Cenas-chave:** 4 (esquerda/direita), 6 (o vale como jardim), 10 (leques de linhas NORTE/SUL/LESTE/OESTE saindo de Abrão), 12 (pó como estrelas).
- **Deus:** só luz (busto de Abrão + feixe). Nunca figura.
- **Violência:** a cena 14 é só poeira e quatro estandartes.
- **Trilha:** `musica-estilos/engraving8/mix_engraving8.py` (cravo e cordas, silêncio antes de "Foi então que Deus falou").
- **Refazer:** `sh build.sh` (apague `out/video.mp4` para renderizar de novo).
