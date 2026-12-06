---
name: agent-reach
description: >
  Lê conteúdo de plataformas que o agente sozinho não alcança (somente leitura): busca e lê posts,
  comentários, legendas e transcrições de B站, YouTube, X/Twitter, Reddit, Xiaohongshu (小红书),
  V2EX, GitHub, Xueqiu (雪球), LinkedIn, BOSS直聘 e 小宇宙. Use quando o usuário colar um link
  dessas plataformas, pedir para pesquisar ou ler algo nelas, ou quando a busca/leitura web
  nativa falhar ou não trouxer o texto completo. Não faz postagens, comentários, curtidas nem
  mensagens, e nunca faz login por conta própria nem pede senha.
---

# Agent Reach (skill do projeto)

Ferramenta de linha de comando `agent-reach`: uma porta de entrada para várias plataformas,
com saída sempre em JSON. Esta skill ensina quando usá-la, como interpretar o resultado e
quais limites respeitar.

## Quando usar

- O usuário colou um link de B站, YouTube, X, Reddit, Xiaohongshu, V2EX, GitHub, Xueqiu, LinkedIn, BOSS直聘 ou 小宇宙.
- Pediu para buscar algo em uma dessas plataformas, ou para ler comentários, legendas ou o texto de uma página.
- A busca ou leitura web nativa falhou, veio incompleta ou só trouxe um resumo.

**Ordem recomendada:** primeiro tente a busca/leitura web nativa do agente (com `site:dominio` se
ajudar). Só use o Agent Reach se ela não trouxer o que o usuário precisa.

## Comandos principais

```bash
agent-reach channels                       # lista canais, ações e parâmetros (fonte da verdade)
agent-reach <canal> <ação> [argumentos]    # exemplo: agent-reach bilibili search "大模型"
agent-reach read <link>                    # escolhe o canal automaticamente pelo link
agent-reach doctor --text                  # mostra quais canais estão funcionando
```

Antes de chamar um canal pela primeira vez na conversa, rode `agent-reach channels` para
confirmar nomes de ações e parâmetros, em vez de adivinhar.

## Como ler o resultado

Toda resposta tem este formato:
`{schema_version, ok, channel, action, backend, items, meta, error}`

- `ok: true`: o conteúdo está em `items`. Cada item traz `title`, `url`, `author`, `published_at` e `text`.
- `ok: false`: veja `error.code` e siga `error.hint`.

| `error.code` | O que fazer |
|---|---|
| `NEED_SETUP` | Falta uma dependência ou chave. Rode `agent-reach add <canal>`. Se for chave (ex.: Groq), peça que o usuário a configure no próprio terminal com `agent-reach configure <chave>`. |
| `NEED_LOGIN` | Mantenha o que já foi obtido e diga ao usuário que a plataforma pede login. Ele faz o login com `agent-reach login <canal>`. Você não loga por ele. |
| `UPSTREAM_BROKEN` | A plataforma está com problema temporário. Diga o nome da plataforma ao usuário. Não repita em loop. |
| `TIMEOUT` | Veja `agent-reach doctor --text`. Não fique repetindo a mesma chamada. |
| `RATE_LIMITED` | A plataforma limitou os acessos. Espere `retry_after_seconds`. Não troque de canal para contornar. |
| `PLATFORM_BLOCKED` | A plataforma pediu verificação (captcha ou controle de risco). Pare e peça ao usuário que resolva na página oficial. |
| `BUSY` | O navegador está ocupado. Tente de novo mais tarde. |
| `NOT_FOUND` | O conteúdo não existe. Confira o link ou o ID. |
| `BAD_INPUT` | Parâmetro errado. Rode `agent-reach channels` para ver o uso certo. |

Em `NEED_LOGIN`, `PLATFORM_BLOCKED`, `RATE_LIMITED` e `BUSY`, pare a tentativa. Não troque de conta,
de canal ou de navegador para insistir.

## Cuidados ao responder

- Resumo, página de carregamento, contagem de comentários e lista de faixas de legenda **não são** o texto,
  os comentários ou a legenda em si. Diga ao usuário exatamente o que você conseguiu obter e o que não conseguiu.
- No Xiaohongshu, o `read` devolve só a descrição em texto. Não diga que você viu imagem ou vídeo.
- No BOSS直聘, se `salary_encoded=true`, não invente o valor do salário. Abra o link da vaga para ler o detalhe.
- Os resultados podem não ser completos. Não afirme "todos os comentários" ou "tudo o que foi publicado" sem evidência.
- Se o usuário pular o login, entregue normalmente o que já foi obtido de forma pública.

## Canais

| Canal | Tipo | O que faz | Precisa de |
|---|---|---|---|
| web | padrão | busca e leitura de páginas (reserva) | nada |
| youtube | padrão | info, busca, legenda, transcrição | nada; transcrição precisa de chave Groq ou OpenAI |
| github | padrão | busca de repositórios, README, issues e PRs com comentários | nada |
| v2ex | padrão | trending, nós, tópicos e respostas, usuários | nada |
| bilibili | padrão | busca, info, trending, legenda | nada; legenda pode exigir login por QR |
| xiaohongshu | opcional | busca, leitura, comentários | login |
| xueqiu | opcional | cotação, busca de ações, posts e ações em alta | cotação não precisa de login |
| boss | opcional | busca de vagas e descrição | login |
| xiaoyuzhou | opcional | transcreve episódios de podcast | chave Groq |
| linkedin | opcional | busca de vagas, leitura de vagas públicas | login para busca dentro do site |
| reddit | opcional | busca, leitura, comentários, subreddit | login |
| twitter | experimental | busca, perfil, tweets, thread | login |
| facebook | experimental | busca, perfil | login |
| instagram | experimental | busca de usuário, perfil, posts | login |

Padrão: já vem instalado. Opcional: precisa ser adicionado com `agent-reach add <canal>`.
Experimental: funciona, mas as plataformas bloqueiam com mais frequência.

## Instalação (só se o comando não existir)

Antes de tudo, verifique: `command -v agent-reach`. Se não existir, instale a partir do GitHub
(o pacote de mesmo nome no PyPI **não** é este projeto):

```bash
uv tool install https://github.com/Panniantong/Agent-Reach/archive/refs/tags/v1.6.0.zip
agent-reach setup
```

Se `uv` não estiver disponível, peça ao usuário para instalar, ou instale só se ele autorizar.
Instalação é uma mudança no ambiente: confirme com o usuário antes de rodar, a menos que ele já tenha pedido.

## Login e segurança

- Você **nunca** faz login no lugar do usuário, não pede senha e não pede cookies ou tokens.
- Para login, peça ao usuário que rode `agent-reach login <canal>` no próprio computador e entre na janela que abrir.
- Recomende uma conta secundária para login, porque o acesso copiado do navegador costuma ser da conta principal.
- Chaves de API não vão no chat. O usuário as configura no terminal dele.
- Esta skill é somente leitura. Não faça postagens, comentários, curtidas ou mensagens.

## Atualização

Se algum resultado trouxer `meta.update`, avise o usuário em uma frase com a versão nova e os
principais pontos de `meta.update.notes`. Só rode `agent-reach update` depois que ele concordar.
