---
name: openhiggsfield
description: >
  Guia para o OpenHiggsfield Story Studio: estúdio independente e self-hosted que transforma uma
  ideia em um filme de 60 segundos com personagem, narração e cenas geradas por IA, usando as
  próprias credenciais de provedores (fal, Higgsfield). Use quando o usuário quiser rodar, testar,
  configurar, entender o fluxo de produção, estimar custo, escrever roteiro por cenas ou adaptar o
  estúdio para o canal bíblico. Não é oficial da Higgsfield.ai.
---

# OpenHiggsfield Story Studio (skill do projeto)

Projeto de referência clonado em `/home/user/thehiggsfieldai/openhiggsfield` (licença MIT,
commit `a950796`). Esta skill resume como ele funciona e como usá-lo com segurança.

## O que é

- Um estúdio de **filmes curtos a partir de personagens**: o usuário escolhe um dos 50 personagens
  (ou envia o próprio), escreve uma história, revisa **seis cenas** com estimativa de custo e
  gera o vídeo com a narração.
- Roda **na máquina de quem hospeda** (self-hosted), com contas, rascunhos privados e isolamento por workspace.
- **Não é afiliado, nem operado, nem endossado pela Higgsfield.ai.** Ao falar do projeto, diga isso
  quando for relevante. Marcas e nomes de provedores pertencem aos donos.

## Partes do código

| Caminho | O que tem |
|---|---|
| `apps/story-studio/` | interface (Vite, TypeScript) |
| `deploy/studio/` | servidor, autenticação, provedores de mídia (`server.mjs`, `auth.mjs`, `provider-media.mjs`) |
| `deploy/story/` | domínio e produção: `domain.mjs` (esquema da história), `production.mjs` (plano em etapas), `director.mjs` (roteiro e continuidade), `films.mjs` (filmes e referências), `film-export.mjs` (montagem do MP4), `catalogue.mjs` (estilos e personagens) |
| `deploy/beta/` | recursos em teste: roteamento de modelos, cofre de chaves, geração de imagens, recibos |
| `scripts/` | servidor de desenvolvimento e testes |
| `.env.example` | variáveis de configuração |

## Fluxo de produção (como o estúdio pensa)

O plano de produção (`productionPlan` em `deploy/story/production.mjs`) é um grafo de etapas com dependências:

1. **script**: roteiro gerado pelo "diretor" (um modelo de linguagem), com título, personagem, cenas e final.
2. **continuity**: checagem de continuidade entre cenas.
3. **character** e **portrait**: ficha e retrato do personagem, para manter a aparência igual.
4. **voice:cena** e **frame:cena**: narração de cada cena e o quadro de cada cena.
5. **review**: revisão humana antes de gastar com vídeo.
6. **shot:cena**: o clipe de cada cena.
7. **ending**, **mix** (mixagem), **export** (MP4) e **verify**.

Regras importantes do código:

- Cada plano é um **snapshot imutável**. Se o rascunho muda, é preciso um plano novo e nova aprovação.
- Cada etapa tem **orçamento reservado** antes de chamar o provedor. Se o total passar do orçamento da produção (máximo de US$ 10.000), a etapa é recusada.
- Se o provedor não responder com clareza, a etapa vai para `needs-reconciliation`. **Não reenviar automaticamente**: primeiro conferir o recibo com o ID da requisição, para não cobrar duas vezes.
- Os endpoints e as credenciais ficam **só no servidor**. O navegador nunca recebe chaves.
- A narração precisa ser medida antes da animação. Fala maior que a cena é recusada.

## Como rodar (para testar)

Pré-requisitos: Node.js 24 ou mais novo, e FFmpeg no PATH (ou `FFMPEG_PATH`).

```bash
cd /home/user/thehiggsfieldai/openhiggsfield
npm ci
npm ci --prefix apps/story-studio
npm run dev                      # servidor em http://127.0.0.1:5193 (terminal 1)
npm --prefix apps/story-studio run dev   # interface (terminal 2)
```

Com Docker: `cp .env.example .env`, preencher as variáveis e rodar `docker compose up --build -d`.
A aplicação abre em `http://localhost:3000`.

Variáveis principais (todas em `.env`, nunca no chat):

- `BETTER_AUTH_SECRET`: segredo de autenticação. Gere com `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`.
- `PUBLIC_ORIGIN`, `RESEND_API_KEY`, `EMAIL_FROM`: login por link no e-mail (obrigatório em produção pública).
- `ALLOW_SIGNUP` e `SIGNUP_EMAILS`: quem pode criar conta.
- `DATA_DIR`: onde ficam os dados. Faça backup, incluindo a chave de criptografia das credenciais.

As chaves dos provedores (fal e Higgsfield) são colocadas **dentro da própria interface**, na área de
Connections, depois do login. Não coloque chave no código-fonte do frontend.

## Testes (não gastam créditos)

```bash
npm test                                 # autenticação, cofre e mídia de provedores
node scripts/test-story-studio.mjs
node scripts/test-story-films.mjs --fal --recommended
```

Os testes de provedor usam requisições simuladas. **Gerar um filme de verdade cobra do provedor escolhido**,
então só faça isso com a aprovação explícita do usuário e depois de conferir a estimativa.

## Custo

- Cada filme tem uma **estimativa** (`filmEstimate`) com base em tabela de preços do provedor.
- A estimativa **não é fatura final**. Confira o preço real no painel do provedor antes de gerar.
- O modelo de vídeo padrão no código é `bytedance/seedance-2.0/reference-to-video`.

## Limites e privacidade

- Rascunhos, uploads e renders são dados privados do workspace. A geração envia para o provedor escolhido só os dados necessários.
- Credenciais guardadas são criptografadas em repouso, mas não são de ponta a ponta.
- Apagar um rascunho não apaga filmes já concluídos.
- Antes de operar um serviço público, o responsável precisa adaptar os textos legais e definir política de privacidade, contato e retenção.
- Direitos de personagens, marcas e semelhanças de terceiros não são cobertos pela licença de código.

## Adaptar para o canal bíblico

Ao sugerir adaptações, lembre:

- Use as outras skills do projeto para a parte de conteúdo: `estudio-biblico:roteiro-serie-biblica` (roteiro em partes), `estudio-biblico:biblia-fidelidade-e-direitos` (fidelidade ao texto e direitos da tradução), `estudio-biblico:narracao-voz-ptbr` (voz em português) e `estudio-biblico:musica-e-som-seguro` (trilha).
- Personagens e estilos do catálogo (`deploy/story/catalogue.mjs`) são de terceiros. Para uma série própria, crie personagens originais e registre a identidade visual.
- A narração deve estar em português. Confira se o modelo de voz escolhido suporta pt-BR antes de gerar.
- Antes de gerar qualquer cena, passe pela etapa de **review** e confira custo e continuidade do personagem.

## Regras para o agente

- Não coloque credenciais no chat, no código nem em commits.
- Não gere vídeo, áudio ou imagem com provedor pago sem o usuário pedir e aprovar o custo.
- Em caso de dúvida sobre uma etapa que falhou, leia o recibo e não reenvie automaticamente.
- Diga sempre que o projeto não é oficial da Higgsfield.ai.
