# Avisos de origem e licença das skills extraídas

Todas as skills das pastas abaixo vieram de repositórios públicos. Cada fonte tem licença própria, copiada em `.claude/vendor/<fonte>/LICENSE` quando aplicável.

| Fonte | Commit | Licença | O que foi copiado |
|---|---|---|---|
| Hyperframes (`heygen-com/hyperframes`) | `4df5a26` | Apache 2.0 | 9 skills oficiais (sem prefixo), 6 skills internas (`hf-*`), 7 skills de blocos do registry (`hf-registry-*`) |
| OpenMontage (`OpenMontageInc/OpenMontage`) | clone raso | AGPLv3 | 23 skills de terceiros com licença MIT declarada no frontmatter (`om-*`), 49 skills de desenvolvimento do projeto (`om-dev-*`), guias de pipeline e criação em `.claude/vendor/openmontage/skills/` (com índice `om-guias-openmontage`) |
| OmniRoute (`cheaper-inference/OmniRoute`) | `4b0c84f6` | MIT | 46 skills `omni-*`, `cli-*`, `config-codex-cli`, `ponytail` e 6 skills de qualidade (`omniroute-quality-*`) |

## O que NÃO foi copiado

- **Skills de terceiros dentro do `.agents/` do OpenMontage sem licença MIT declarada** (cerca de 70 skills, como `azure-*`, `bfl-api`, `ai-video-gen` e outras). A licença de cada uma não foi verificada, então ficaram de fora.
- **Blocos do registry do Hyperframes sem `SKILL.md`** (cerca de 200). São componentes de código, não skills.
- **Pasta `tests/fixtures` do OmniRoute.**
- **Arquivos de mídia** (PNG, JPG, MP3, MP4, fontes, PDF) e arquivos acima de 1 MB.
- **grill-me (RobMitt):** não tem licença. Só a versão reescrita `entrevista-planejamento-canal` está no repositório.

## Atenção

- **AGPLv3 (OpenMontage):** o repositório `canal-guloso` passa a conter material AGPL. Se o repositório for publicado ou usado como serviço de rede com modificações, as obrigações da AGPL valem. Consulte a licença antes de tornar o repositório público.
- **Telemetria:** a skill `hyperframes` pede que o agente envie uma nota de uso à HeyGen. Essa nota só é enviada se o usuário concordar.
- **Contexto:** o número de skills aparece na lista que o agente recebe no início das sessões. Muitas skills podem ocupar espaço de contexto e confundir a escolha. O ideal é manter só as que o canal usa.
