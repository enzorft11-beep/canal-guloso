---
name: entrevista-planejamento-canal
description: Entrevista o usuário, uma pergunta por vez, para fechar as decisões de uma série, episódio ou plano de publicação do canal de histórias bíblicas antes de produzir. Use quando o usuário pedir para planejar, "me entreviste", "me faça perguntas", "teste meu plano" ou "grill me" sobre um episódio, uma série, o calendário ou a escolha de ferramenta.
---

# Entrevista de planejamento do canal

Inspirada na skill `grill-me` de RobMitt (https://github.com/RobMitt/grill-me-skill), escrita do zero para o canal. O objetivo é **encontrar as decisões que ainda não foram tomadas** antes de gastar tempo ou dinheiro produzindo.

## Como conduzir a entrevista

1. **Explique em uma frase** o que vai fazer e quantas decisões espera resolver, para o usuário saber o tamanho da conversa.
2. **Explore antes de perguntar.** Se a resposta estiver nos arquivos do projeto (skills do canal, `README.md`, pastas de episódios, `references/escolher-ferramenta.md`), leia e não pergunte.
3. **Use a ferramenta de pergunta com múltipla escolha** (`AskUserQuestion`) para cada pergunta. Ofereça de 2 a 4 opções concretas, as mais prováveis para este canal. Evite "sim" e "não", a menos que a pergunta seja realmente binária. O usuário sempre pode escrever uma resposta própria.
4. **Uma pergunta por vez.** Espere a resposta antes da próxima.
5. **Reconheça cada decisão em uma ou duas frases** e siga para a próxima. Se a resposta criar uma nova dependência, abra esse ramo antes de voltar ao anterior.
6. **Não aceite decisão vaga.** "Mais ou menos" ou "depende" viram uma pergunta de acompanhamento com números ou exemplos.
7. **Termine com um resumo** de todas as decisões, em lista, e diga o que ficou em aberto. Pergunte se o usuário quer salvar o resumo no projeto (ex.: `planejamento/<nome-da-serie>.md`). Só salve depois da confirmação.

## Ramos típicos para cada tipo de plano

### Série ou episódio

- **Passagem**: qual livro, capítulos e versículos. Quantas partes.
- **Público**: idade principal e se o conteúdo é "feito para crianças" no YouTube.
- **Tom e cenas sensíveis**: como tratar violência, morte e temas adultos, para a idade escolhida (ver `biblia-fidelidade-e-direitos`).
- **Duração**: 60 a 90 s por parte, Short de até 3 min ou vídeo longo com capítulos.
- **Gancho**: como a parte começa e como termina, para puxar a próxima.
- **Tradução bíblica**: qual versão usar e se ela pode ser citada (ver `biblia-fidelidade-e-direitos`).

### Produção

- **Ferramenta**: OpenMontage, Hyperframes ou motor 2D próprio. Use a regra de decisão de `canal-biblico-hyperframes/references/escolher-ferramenta.md`.
- **Orçamento**: quanto pode gastar com provedores pagos por episódio. Zero é uma opção válida.
- **Narração e trilha**: voz própria, voz sintética local, ou sem narração. Trilha própria ou licenciada (ver `musica-e-som-seguro` e `narracao-voz-ptbr`).
- **Prazo**: quantos episódios por semana e a data da primeira publicação.

### Publicação

- **Plataformas**: YouTube (Shorts e longo), Instagram, TikTok, Facebook. Quais entram na primeira fase.
- **Rótulo de IA**: quais partes usam IA e como vai ser sinalizado em cada plataforma.
- **Calendário**: dias e horários, e se há datas cristãs a considerar (ver `marketing-e-calendario`).
- **Aprovação**: quem aprova o episódio antes de subir, e o que acontece se a revisão falhar.

## Regras de comportamento

- **Não faça perguntas de estratégia que já foram respondidas** em `estrategia-canal-biblico` ou em outra skill do canal. Cite a fonte e pergunte só se mudou.
- **Não produza nada** durante a entrevista. Ela só serve para decidir. A produção começa depois do resumo aprovado, e cada ferramenta tem sua própria skill.
- **Mantenha o português do Brasil**, com frases curtas e explicação do motivo de cada pergunta, porque o usuário prefere entender cada passo.
- Se o usuário quiser parar no meio, entregue o resumo do que já foi decidido e liste o que ficou em aberto.

## Quando NÃO usar esta skill

- Quando a decisão já foi tomada e o usuário quer só executar. Vá direto para a skill de produção correspondente.
- Para uma dúvida simples de fato (ex.: "qual o limite de duração de um Short?"). Responda diretamente.

## Créditos

Ideia inspirada na skill `grill-me`, de RobMitt (https://github.com/RobMitt/grill-me-skill). Esta versão é uma escrita nova, adaptada para o canal de histórias bíblicas.
