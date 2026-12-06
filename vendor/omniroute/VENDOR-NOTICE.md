# Origem do conteúdo OmniRoute

Esta pasta é uma cópia do repositório https://github.com/cheaper-inference/OmniRoute (commit `4b0c84f6`, clone raso, versão 3.8.56), sob licença MIT. O texto completo da licença e o aviso de copyright estão em `LICENSE` nesta pasta.

## O que NÃO foi copiado

- `.git/`: o histórico do repositório original.
- `docs/i18n/`: cerca de 657 MB de traduções da documentação. Estão no repositório original.
- `.i18n-state.json`: estado de sincronização das traduções, usado só junto com `docs/i18n/`.
- Dependências (`node_modules`) e builds: não existiam no clone.
- `tests/fixtures/devin-bridge/e2e-workspace/.claude/`: uma fixture de teste com `settings.json`. Foi removida para que nenhuma configuração do Claude Code de dentro do vendor seja carregada por engano. Testes que dependem dela vão falhar nesta cópia.

## Por que está dentro de `vendor/`

Os arquivos de automação do projeto original (`.github/`, `.husky/`, `.gitleaks.toml`, etc.) ficam dentro de `vendor/omniroute/`. Como o GitHub e o git só leem essas configurações na raiz do repositório, elas não rodam automaticamente neste projeto.

Para usar o OmniRoute, siga o README original e não rode scripts a partir desta cópia sem revisão.
