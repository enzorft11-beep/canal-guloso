---
name: canal-biblico-freellmapi
description: Usa o FreeLLMAPI (gateway local que junta planos gratuitos de vários provedores de IA atrás de uma API compatível com a da OpenAI) para tarefas de texto do canal de histórias bíblicas, como rascunhos de roteiro, legendas, títulos, descrições e variações de copy. Use quando o usuário quiser instalar ou configurar o FreeLLMAPI, chamar a API `/v1` a partir de scripts do canal, ou reduzir custo de geração de texto.
---

# Canal Bíblico + FreeLLMAPI

Esta skill explica como usar o **FreeLLMAPI** (https://github.com/tashfeenahmed/freellmapi, licença MIT) como um ponto único de acesso a modelos de linguagem para o canal. Ele roda **na sua máquina**, recebe pedidos numa API compatível com a da OpenAI e escolhe um provedor gratuito disponível para cada pedido.

## Para que serve no canal (e para que NÃO serve)

**Bom para:**
- Rascunhos de roteiro e de falas, que depois passam por revisão humana.
- Variações de título, miniatura, legenda e descrição para testar.
- Resumos de passagens bíblicas para pesquisa inicial (sempre conferir no texto).
- Tarefas repetitivas de texto em lote, como gerar 10 ganchos a partir de um roteiro.

**Não use para:**
- **Texto bíblico final ou citações.** Sempre confira versículos na tradução escolhida (ver `biblia-fidelidade-e-direitos`). Modelos inventam referências.
- **Decisões de conteúdo sensível** para o público infantil, sem revisão humana.
- **Entrega final sem revisão.** O próprio projeto avisa que não há SLA, a qualidade varia e os modelos mais fortes esgotam a cota diária ao longo do dia.

## Limites que você precisa conhecer

Pelo README do projeto:
- Não há modelos de ponta. A qualidade é menor que a de um plano pago.
- A latência varia e não há garantia de disponibilidade.
- Os limites diários seguem regras de cada provedor (alguns reiniciam à meia-noite do Pacífico, outros em janelas de 24 horas).
- Os números de "tokens grátis por mês" e de "provedores" vêm do próprio projeto e não foram verificados aqui.

## Instalação local

Pré-requisito: **Docker**. A forma mais simples está no README oficial:

```bash
curl -fsSL https://freellmapi.co/install.sh | bash
```

Antes de rodar um script de instalação baixado da internet, **leia o conteúdo**. Se preferir, siga a alternativa descrita em `docs/en/install/01-install.md` do repositório.

Depois da instalação:
1. Abra `http://localhost:3001` no navegador da mesma máquina e crie a conta do painel.
2. Na página **Keys**, adicione as chaves dos provedores que você tem. As chaves ficam criptografadas no banco de dados local.
3. Copie a **chave unificada** mostrada no cabeçalho da página **Keys**. É ela que os scripts do canal vão usar.
4. Por padrão, a porta fica presa em `127.0.0.1`, ou seja, só a própria máquina acessa. **Não exponha** a porta à internet.

A chave de criptografia é gerada automaticamente se não existir. Não a copie para o repositório.

## Como chamar a API

A base URL é `http://localhost:3001/v1` e a chave é a unificada. Exemplo em Python:

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:3001/v1",
    api_key="SUA_CHAVE_UNIFICADA",  # use variável de ambiente, nunca escreva no código
)

resposta = client.chat.completions.with_raw_response.create(
    model="auto",  # o roteador escolhe; também aceita "auto:fast", "auto:smart" ou um id de modelo
    messages=[{"role": "user", "content": "Escreva um gancho de 5 segundos para um Short sobre Davi e Golias."}],
)
resultado = resposta.parse()
print(resultado.choices[0].message.content)
print("Atendido por:", resposta.headers.get("x-routed-via"))
```

Pontos importantes:
- O cabeçalho **`X-Routed-Via`** mostra qual provedor e modelo realmente respondeu. Registre esse valor junto com o texto gerado, porque a qualidade depende do modelo.
- Use `auto:smart` para tarefas que exigem mais qualidade e `auto:fast` para lotes simples.
- Streaming, chamadas de ferramentas e embeddings estão em `docs/en/api/01-rest-api.md` no repositório.

## Chave de API: regras

- **Nunca** coloque a chave unificada nem as chaves dos provedores em arquivos versionados, em mensagens de commit ou no chat.
- Guarde a chave em uma **variável de ambiente** no seu computador (por exemplo, `FREELLMAPI_KEY`) e leia com `os.environ`.
- Se uma chave vazar, gere outra no painel e revogue a antiga.
- Se o usuário colar uma chave no chat, avise que ela deve ser trocada, porque ficou registrada na conversa.

## Como integrar com o fluxo do canal

1. **Briefing e fidelidade primeiro.** Antes de pedir qualquer texto, consulte `biblia-fidelidade-e-direitos` e `roteiro-serie-biblica`.
2. **Gere rascunhos** com o FreeLLMAPI, usando o pedido com contexto completo (passagem, público, duração, tom).
3. **Revise tudo.** Confira fidelidade ao texto, tom para a idade declarada e a ausência de conteúdo impróprio.
4. **Registre a origem.** Anote o modelo que respondeu (`X-Routed-Via`) no arquivo do episódio, para saber de onde veio cada rascunho.
5. **Publicação.** Quando um texto gerado por IA for publicado, siga as regras de rótulo de IA de `distribuicao-instagram-tiktok-facebook` e `youtube-shorts-e-longos`.

## Quando NÃO usar esta skill

- Para geração de imagem, voz ou vídeo. Use `canal-biblico-openmontage`, `canal-biblico-hyperframes` ou `narracao-voz-ptbr`.
- Para planejamento estratégico. Use `entrevista-planejamento-canal` e `estrategia-canal-biblico`.

## Entrega de uma tarefa com o FreeLLMAPI

- Texto gerado, com a indicação do modelo que respondeu (`X-Routed-Via`).
- Quais partes precisam de revisão humana.
- Pendências, como provedores sem cota e chaves a configurar.
