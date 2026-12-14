# Parte 10 · Livro pop-up: tratamento

**Ideia visual:** um livro de papel com personagens recortados, montado em 3D (three.js). A imagem central é o céu azul-noite com estrelas de papel penduradas por fios (cena 6).

- **Reaproveitamento (honesto):** os 15 quadros usam o **mesmo palco da Parte 6**, remapeado por cena (`MAP`, `OFF` em `story.js`); `main.js` apaga os personagens infantis que não existem nesta história (`crian`, `crian2`) e, na cena 11, deita Abrão para dormir.
- **Pontos fracos conhecidos:** cena 5 (vista de mesa em macro, Abrão minúsculo) e cena 11 (Abrão pequeno no canto). Dá para refazer só essas duas.
- **Capa:** placa "ESTRELAS" com a frase "CONTA SE / VOCÊ PUDER." e "GÊNESIS 15".
- **Deus:** só luz e estrelas. A tocha da aliança é luz; os animais da aliança (Gn 15:9-10) foram cortados de propósito.
- **Trilha:** `musica-estilos/popup10/mix_popup10.py` (caixa de música, silêncio antes de "Abrão dormia", ninar esparso na cena 11).
- **Render lento:** WebGL por software (~30+ min). Com GPU, bem mais rápido.
- **Refazer:** `sh build.sh`.
