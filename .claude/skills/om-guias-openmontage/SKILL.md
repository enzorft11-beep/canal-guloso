---
name: om-guias-openmontage
description: Índice das guias de produção do OpenMontage (pipelines, estilos criativos, ferramentas core e protocolos meta) copiadas para este repositório. Use quando precisar consultar como uma etapa de produção de vídeo do OpenMontage deve ser feita, qual guia cobre um formato, ou quais regras de revisão e checkpoint valem para um episódio.
---

# Guias do OpenMontage (índice)

As guias completas estão em `.claude/vendor/openmontage/skills/` deste repositório. Esta skill só diz **onde procurar**. Antes de ler uma guia, abra o arquivo do caminho indicado abaixo.

Os caminhos são relativos à raiz do repositório. Licença: AGPLv3 (ver `.claude/vendor/openmontage/LICENSE`).

## Como usar

1. Identifique a etapa ou o formato que você precisa (roteiro, cena, animação, legenda, cor, revisão).
2. Leia a guia correspondente nas tabelas abaixo.
3. Se a guia for de pipeline (`pipelines/<nome>/`), leia também o diretor da etapa atual, porque ele define o que entregar e quando pedir aprovação.
4. Para o canal bíblico, combine com as skills `canal-biblico-openmontage` e `canal-biblico-hyperframes`.

## Ferramentas core (`core/`)

| Guia | Quando usar |
|---|---|
| `core/ffmpeg.md` | Conversões, cortes e montagem com FFmpeg |
| `core/remotion.md` | Composição com Remotion |
| `core/hyperframes.md` | Composição com Hyperframes |
| `core/whisperx.md` | Transcrição com timestamps |
| `core/subtitle-sync.md` | Sincronizar legendas com o áudio |
| `core/color-grading.md` | Correção e gradação de cor |

## Estilos e técnicas criativas (`creative/`)

Destaques: `storytelling.md`, `short-form.md`, `long-form.md`, `cinematic.md`, `animation-pipeline.md`, `video-editing.md`, `typography.md`, `sound-design.md`, `broll-planning.md`, `video-gen-prompting.md`, `image-gen-usage.md`, `music-gen-usage.md`, `lip-sync-usage.md`, `talking-head-gen-usage.md`, `upscale-usage.md`, `face-restore-usage.md`, `bg-remove-usage.md`, `scene-detect-usage.md`, `stock-sourcing-usage.md`, `screen-recording.md`, `data-visualization.md`, `diagram-gen-usage.md`, `manim-usage.md`, `ink-theater.md`, `enhancement-strategy.md`.

Também há a pasta `creative/prompting/` com guias de prompt.

## Protocolos meta (`meta/`)

- `meta/reviewer.md`: como revisar uma entrega antes de apresentar.
- `meta/checkpoint-protocol.md`: quando parar e pedir aprovação.
- `meta/creative-intake.md`: como coletar o briefing criativo.
- `meta/taste-direction.md`: direção de gosto e estilo.
- `meta/skill-creator.md`: como criar novas guias.
- `meta/onboarding.md`, `meta/capability-extension.md`, `meta/bespoke-composition.md`, `meta/video-reference-analyst.md`, `meta/voice-performance-director.md`, `meta/animation-runtime-selector.md`.

## Pipelines (`pipelines/`)

Cada pipeline tem uma pasta com diretores por etapa (roteiro, cena, assets, edição, composição, publicação):

- `pipelines/animation/` (usado para animação 2D explicativa, com aprovação antes de gerar assets)
- `pipelines/animated-explainer` e `pipelines/explainer/`
- `pipelines/cinematic/`
- `pipelines/character-animation/`
- `pipelines/talking-head/`
- `pipelines/avatar-spokesperson/`
- `pipelines/clip-factory/`
- `pipelines/documentary-montage/`
- `pipelines/hybrid/`
- `pipelines/localization-dub/`
- `pipelines/podcast-repurpose/`
- `pipelines/screen-demo/`

Os nomes exatos das pastas estão em `.claude/vendor/openmontage/skills/pipelines/`. Se a pasta de um pipeline não existir, consulte o índice `INDEX.md` antes de procurar em outro lugar.

## Regra de uso

Estas guias descrevem o OpenMontage. Elas só funcionam completas se o OpenMontage estiver instalado (neste ambiente, em `/home/user/tools/OpenMontage`). Não copie trechos de código delas para o repositório sem checar a licença AGPLv3.
