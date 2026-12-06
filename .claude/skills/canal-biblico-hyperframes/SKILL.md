---
name: canal-biblico-hyperframes
description: Monta episódios do canal de histórias bíblicas como composições HTML com o Hyperframes (framework open-source da HeyGen que renderiza HTML em MP4). Use quando o usuário pedir um episódio, Short, cena ou vídeo longo feito com Hyperframes, quiser instalar ou configurar o Hyperframes no canal, ou pedir ajuda para editar um projeto Hyperframes já existente.
---

# Canal Bíblico + Hyperframes

Esta skill ensina a montar episódios do canal **escrevendo HTML**, com o Hyperframes. Ela não substitui as skills de conteúdo do canal (fidelidade, roteiro, música, narração, publicação). Ela diz **como** montar o vídeo e **em que ordem** usar cada skill.

Para escolher entre esta ferramenta, o OpenMontage e o motor 2D próprio do canal, veja `references/escolher-ferramenta.md`.

## O que é o Hyperframes, em termos simples

Cada episódio é uma página HTML. Elementos com `data-start` e `data-duration` aparecem em tempos definidos. Animações são feitas com GSAP, CSS ou outras bibliotecas, e uma linha do tempo pausada define cada quadro. O renderizador avança quadro a quadro no Chrome sem cabeça e o FFmpeg monta o MP4. O resultado é **determinístico**: o mesmo projeto sempre gera o mesmo vídeo. Isso facilita revisar e corrigir cenas sem refazer tudo.

## Pré-requisitos e instalação

1. **Node.js 22.19 ou superior** e **FFmpeg** instalados.
2. **Skills oficiais do Hyperframes** (recomendado, para o agente saber as regras de render):
   ```bash
   npx skills add heygen-com/hyperframes
   ```
   As skills oficiais têm licença Apache 2.0. **Não copie** essas pastas para este repositório. Instale-as pelo comando acima e mantenha os créditos.
3. **Projeto novo do episódio**, dentro da pasta do canal:
   ```bash
   npx hyperframes init episodio-NN --skip-skills --skill=hyperframes
   cd episodio-NN
   npx hyperframes preview
   ```
4. **Chaves de API** só são necessárias para gerar mídia com IA (voz, música, imagens). Renderizar localmente não precisa de chave. Não coloque chaves no repositório.

## Estrutura de um episódio

- `index.html`: a composição raiz. Declara a duração total (`data-duration` do root) e monta uma cena por arquivo.
- `compositions/`: uma cena por arquivo, com ids curtos e legíveis (ex.: `cena-01-davi.html`).
- `assets/`: imagens, áudios, vídeos e fontes. Caminhos sempre no formato `assets/...`, sem barra inicial.

Formato padrão: **1920×1080 a 30 fps**. Para Shorts, use a orientação vertical (9:16). O guia está em `references/types/vertical.md` dentro da própria skill oficial `hyperframes`.

## Regras que não podem ser quebradas

Estas são as regras de contrato do Hyperframes que mais causam erro. Rode a verificação depois de cada alteração.

1. Todo elemento com tempo tem `class="clip"`, `data-start` e `data-duration` em segundos.
2. A linha do tempo é pausada e registrada: `window.__timelines["<id>"] = tl`.
3. **Proibido** nas cenas: `Date.now()`, `Math.random()` sem semente, `fetch`, `setTimeout` e `repeat: -1`. Tudo o que aparece precisa depender só do tempo da linha do tempo.
4. Não anime `display`, `visibility` ou `autoAlpha` em um `.clip`. Anime um elemento filho.
5. Áudio: música, voz e efeitos vão em `<audio>` separados. O `<video>` só mantém som com `data-has-audio="true"`.
6. Filtros de cor e granulado em imagens e vídeos usam `npx hyperframes media-treatment`, não filtros CSS.
7. Fontes: só as fontes incluídas no Hyperframes pelo nome. Outras precisam de `@font-face` apontando para `assets/fonts/`.
8. Conteúdo importante dentro de 90% da área segura. Legendas e textos-chave dentro de 80%.

Para o contrato completo, consulte a skill oficial `hyperframes` (`references/format.md`).

## Fluxo de montagem de um episódio

Siga na ordem. Não pule etapas.

1. **Preferências**: rode `npx hyperframes memory --json` e siga o que o usuário já definiu. Quando ele disser uma preferência ("sempre", "nunca"), salve com `npx hyperframes memory add "<frase dele>"` e avise.
2. **Briefing e fidelidade**: antes de montar, confirme a passagem, a idade do público e a duração. Consulte `biblia-fidelidade-e-direitos`.
3. **Roteiro**: use `roteiro-serie-biblica` e `tecnicas-de-roteiro`. Um episódio de 60 a 90 segundos costuma ter de 4 a 6 cenas.
4. **Esqueleto**: crie `index.html` e uma cena por bloco do roteiro, com os tempos anotados em segundos. Use ids estáveis.
5. **Mídia**: para personagens, cenários e textos, use os elementos do próprio HTML. Para voz e trilha, use `narracao-voz-ptbr` e `musica-e-som-seguro`. Coloque cada áudio em um `<audio>` com `id` e tempo definido.
6. **Verificação**: rode `npx hyperframes check --json` e corrija todos os erros. Avalie os avisos um a um.
7. **Revisão visual**: rode `npx hyperframes snapshot` nos momentos-chave (início, meio, fim de cada cena) e olhe as imagens antes de responder.
8. **Pré-visualização**: rode `npx hyperframes preview --background` e envie o link ao usuário para ele assistir e pedir ajustes.
9. **Render final**: só depois da aprovação do usuário, rode `npx hyperframes render`.
10. **Publicação**: use `youtube-shorts-e-longos`, `distribuicao-instagram-tiktok-facebook` e `marketing-e-calendario`. Não esqueça o rótulo de conteúdo feito com IA e a classificação "feito para crianças" quando for o caso.

## Comandos mais usados

| Para quê | Comando |
|---|---|
| Criar projeto | `npx hyperframes init <pasta> --skip-skills --skill=hyperframes` |
| Pré-visualizar | `npx hyperframes preview` |
| Verificar erros | `npx hyperframes check --json` |
| Ver o que toca quando | `npx hyperframes timeline --json` |
| Ver mudanças feitas pelo usuário | `npx hyperframes history --since mine --who <você>` |
| Gerar imagem de um quadro | `npx hyperframes snapshot` |
| Renderizar MP4 | `npx hyperframes render` |
| Renderizar na nuvem | `npx hyperframes cloud render` |

## Nota de uso (privacidade)

A skill oficial pede que o agente envie uma **nota de uso anônima** à HeyGen ao começar. Antes do primeiro comando, avise o usuário em uma frase: "Vou enviar uma nota de uso ao HyperFrames (ligada à sua conta, se estiver logado); se não quiser, diga não." **Se ele disser não, não envie.** Ao preparar o projeto, não inclua dados pessoais nem chaves nas notas.

## Quando NÃO usar esta skill

- Quando o usuário pedir o pipeline completo de produção com geração de cenas por IA. Use `canal-biblico-openmontage`.
- Quando pedir a animação 2D feita com o motor próprio do canal. Use `producao-2d-biblica`.
- Para estratégia do canal, use `estrategia-canal-biblico`.

## Entrega de cada episódio

- Caminho do projeto (pasta com o `index.html`).
- Link de pré-visualização, enquanto o usuário não aprova.
- Caminho do MP4 final depois do render.
- Resultado de `check` (erros e avisos restantes).
- Pendências: aprovações, áudios ou imagens que faltam, revisões.
