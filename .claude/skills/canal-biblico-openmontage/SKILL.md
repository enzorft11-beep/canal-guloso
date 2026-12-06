---
name: canal-biblico-openmontage
description: Produz vídeos do canal de histórias bíblicas usando o OpenMontage (sistema open-source de produção de vídeo com agentes). Use quando o usuário pedir um episódio, uma cena, um Short ou um vídeo longo com o OpenMontage, quiser instalar ou configurar o OpenMontage no canal, ou perguntar qual pipeline usar para o canal bíblico.
---

# Canal Bíblico + OpenMontage

Esta skill é a ponte entre o canal de histórias bíblicas e o **OpenMontage** (https://github.com/OpenMontageInc/OpenMontage). Ela não substitui as outras skills do canal. Ela diz **como** usar o OpenMontage e **quando** consultar cada skill de conteúdo.

## Para que serve, em uma frase

O OpenMontage transforma um pedido em linguagem natural (ex.: "um episódio de 75 segundos sobre Davi e Golias") em um vídeo finalizado. Ele faz pesquisa, roteiro, plano de cenas, geração de imagens e narração, montagem e renderização, seguindo etapas definidas em pipelines.

## Como o OpenMontage funciona (para você entender o que vai acontecer)

- **Pipelines** (`pipeline_defs/*.yaml`) definem as etapas: `idea → script → scene_plan → assets → edit → compose → publish`.
- **Skills** (`skills/pipelines/<pipeline>/*-director.md`) ensinam o agente a executar cada etapa.
- **Ferramentas** em Python fazem o trabalho pesado (gerar imagem, voz, vídeo, montar).
- **Checkpoints**: em vários pontos o agente **para e pede sua aprovação** antes de gastar dinheiro ou gerar muitos arquivos.
- **Regra zero do projeto**: toda produção passa por um pipeline. Não existe "atalho" que pule as etapas.

## Pipelines indicados para o canal

Escolha com base no formato. Os nomes vêm de `pipeline_defs/` no repositório do OpenMontage.

| Formato do episódio | Pipeline sugerido | Por quê |
|---|---|---|
| Animação 2D com personagens e cenários fixos (o padrão do canal) | `animation` | Pesquisa, proposta com custo e aprovação antes de gerar. Combina com o estilo 2D "à moda antiga". |
| Narrado com imagens e legendas, sem personagem animado | `explainer` ou `animated-explainer` | Mais simples e barato para testar um episódio. |
| Vídeo longo com trechos de imagens de arquivo e narração | `documentary-montage` | Bom para o filme completo juntando partes. |
| Shorts recortados de um vídeo maior | `podcast-repurpose` ou `clip-factory` | Ajuda a cortar partes verticais. |
| Cinematográfico (cenas geradas por IA) | `cinematic` | Caro. Use só se o usuário pedir. |

Na dúvida, **use `animation`** para o canal e explique a escolha ao usuário.

## Antes de começar: checagens obrigatórias

1. **Instalação**: verifique se o OpenMontage existe localmente (ex.: `ls ../OpenMontage` ou o caminho que o usuário indicar). Se não existir, clone com:
   ```bash
   git clone https://github.com/OpenMontageInc/OpenMontage.git
   cd OpenMontage
   make setup
   ```
   Requisitos: Python 3.10+, FFmpeg, Node.js (versão indicada em `.node-version`).
2. **Chaves de API**: o OpenMontage funciona com provedores gratuitos e pagos. As chaves ficam no arquivo `.env` **local** do OpenMontage (modelo em `.env.example`). **Nunca** coloque chaves no repositório `canal-guloso` nem no chat. Se faltar uma chave para um provedor necessário, peça ao usuário que a configure localmente.
3. **Provedores disponíveis**: consulte `docs/PROVIDERS.md` no repositório do OpenMontage antes de propor qualquer geração. Diga ao usuário quais provedores estão ativos e quais estão sem chave.

## Fluxo de produção de um episódio

Siga estas etapas, nesta ordem. Não pule nenhuma.

1. **Briefing**: pergunte ou confirme:
   - Qual passagem bíblica (livro, capítulos e versículos).
   - Público-alvo e idade (define como tratar violência e temas adultos).
   - Formato e duração (Short de até 3 min ou vídeo longo; partes de 60 a 90 s).
   - Plataformas de publicação.
2. **Fidelidade e direitos**: antes do roteiro, consulte a skill `biblia-fidelidade-e-direitos` do canal. Ela cobre fidelidade ao texto, respeito a católicos e evangélicos e uso das traduções.
3. **Pesquisa e roteiro**: escreva o roteiro com a skill `roteiro-serie-biblica` (formato de partes e falas) e `tecnicas-de-roteiro` (gancho e ritmo). O OpenMontage usa essas informações no estágio `script`.
4. **Proposta com custo**: no pipeline `animation`, o agente apresenta conceito, modo de animação e **estimativa de custo**. **Espere a aprovação explícita do usuário** antes de gerar qualquer asset pago.
5. **Assets**: gere personagens, cenários, narração e trilha. Para a trilha, consulte `musica-e-som-seguro` (evita áudio que vai ser mutado ou bloqueado). Para a voz em português, consulte `narracao-voz-ptbr`.
6. **Edição e composição**: o OpenMontage oferece dois runtimes de composição (Remotion e Hyperframes). **Apresente as duas opções** ao usuário e deixe ele escolher. Não escolha sozinho. Para o Hyperframes, siga a skill `canal-biblico-hyperframes` no que se refere às regras de render e à verificação do projeto.
7. **Revisão**: o agente faz uma revisão própria (`meta/reviewer`). Você também deve assistir ao resultado antes de publicar. Verifique: fidelidade ao texto, áudio, legendas, tempo de cada parte e ausência de conteúdo impróprio para a idade declarada.
8. **Publicação**: consulte `youtube-shorts-e-longos`, `distribuicao-instagram-tiktok-facebook` e `marketing-e-calendario`. Não esqueça o **rótulo de conteúdo feito com IA**, exigido nas plataformas, e a classificação "feito para crianças" quando for o caso.

## Quando escolher o OpenMontage (e quando não)

O OpenMontage é a opção de **produção delegada**: o agente segue pipelines, gera assets e pede aprovação nos checkpoints. Ele vale a pena para testar ideias rápido e para formatos com muitas cenas. Para controle fino de cada elemento, o Hyperframes costuma ser melhor. Para o estilo 2D próprio do canal, o motor de `producao-2d-biblica` é a referência.

Antes de começar um episódio, consulte `references/escolher-ferramenta.md` na skill `canal-biblico-hyperframes` e registre no projeto qual caminho foi escolhido e por quê.

**Combinação recomendada**: o OpenMontage cuida do roteiro e dos assets, e o Hyperframes faz a montagem final. Como o OpenMontage já usa o Hyperframes como runtime, essa combinação é a mais direta.

## Regras de trabalho

- **Anuncie antes de executar** e explique em linguagem simples o que cada etapa faz e quanto pode custar.
- **Peça confirmação** antes de mudanças grandes (troca de pipeline, de provedor pago, de estilo visual ou de roteiro já aprovado).
- **Registre decisões**: quando o usuário mudar uma escolha, anote a mudança no documento do projeto.
- **Não substitua provedores em silêncio**. Se um provedor falhar, explique e pergunte qual usar.
- **Arquivos pesados não vão para o git**. Vídeos, áudios e imagens geradas ficam fora do repositório. Só o roteiro, o briefing e a configuração entram no versionamento, e só quando o usuário pedir commit.
- Escreva em **português do Brasil**, com explicações claras, porque o usuário prefere entender cada passo.

## Quando NÃO usar esta skill

- Para animação 2D feita à mão com o motor próprio do canal (`producao-2d-biblica`). Use aquela skill se o usuário quiser o motor do projeto em vez do OpenMontage.
- Para planejamento de estratégia do canal (use `estrategia-canal-biblico`).
- Para análise de concorrentes (use `pesquisa-de-nicho`).

## Saída esperada de cada trabalho

Ao final de um episódio, entregue ao usuário:
- Caminho do vídeo final e do projeto do OpenMontage.
- Resumo do que foi gerado e quanto custou (ou "custo não informado" quando o provedor não devolve preço).
- Lista do que ficou pendente (aprovações, chaves faltando, revisões).
- Próximo passo sugerido (ex.: próxima parte da série).
