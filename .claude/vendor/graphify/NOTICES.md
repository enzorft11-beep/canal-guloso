# Origem: skill Graphify

A skill `.claude/skills/graphify/` (SKILL.md e pasta `references/`) é uma cópia sem alterações de `skills/graphify/` do repositório https://github.com/Graphify-Labs/graphify (commit `da1245e`).

Licença dupla: Apache 2.0 (`LICENSE`) ou MIT (`LICENSE-MIT`), como declarado no repositório. Aviso em `NOTICE`.

Não foram copiados `hooks/`, o plugin de Claude Code, Codex, Gemini e outros manifestos de integração, nem o código Python (pacote `graphifyy`). Para a skill funcionar, instale o CLI separadamente com `pip install graphifyy` (Python 3.11.5 a 3.14).

## Observação de teste (CLI `graphifyy` 0.9.127 do PyPI)

- Código: `graphify <pasta> --code-only` gerou o grafo sem nenhuma chave. Testado.
- Documentos, papers e imagens: o CLI exige uma chave (`GEMINI_API_KEY`, `ANTHROPIC_API_KEY`, `OPENAI_API_KEY` e outras) ou `--backend`. Isso contradiz a skill, que diz que o Graphify não lê chaves de outros provedores. A skill foi copiada sem alteração; a diferença está entre a versão da skill e a do pacote.
