---
name: ferramentas-externas-canal
description: Catálogo de skills externas (skills.sh) pesquisadas para o canal bíblico animado, cobrindo edição de vídeo, ffmpeg, legendas, thumbnails, geração de imagem, SEO de YouTube, voz/narração e automação de postagem, com contagem de instalações, recomendações e riscos. Use quando o usuário perguntar "existe skill para X", quiser ampliar o pipeline de produção, ou antes de instalar qualquer skill externa com `npx skills add`.
---

# Ferramentas externas para o canal bíblico

Resultado de uma pesquisa feita em 2026-12-10 com `npx skills find` (catálogo https://skills.sh/).
Os números de instalações vêm direto da busca. **Estrelas no GitHub e o conteúdo das skills NÃO foram verificados.**

## Regras antes de instalar qualquer skill externa

1. Uma skill é um conjunto de instruções que o Claude passa a seguir. Trate como código de terceiros.
2. Leia o conteúdo da skill antes de instalar e procure comandos estranhos, pedidos de chaves ou envio de dados para fora.
3. Prefira fonte oficial (ex.: `elevenlabs`, `heygen-com`, `remotion-dev`, `anthropics`, `vercel-labs`).
4. Instalações altas indicam popularidade, não segurança. Abaixo de 100 instalações: desconfiar.
5. Só instale com a aprovação explícita do usuário: `npx skills add <owner/repo@skill>`.
6. Antes de buscar fora, veja se uma skill que o usuário já tem resolve (tabela "Já coberto" abaixo).

## Resultados por necessidade

### Edição de vídeo
| Skill | Instalações |
|---|---|
| `affaan-m/ecc@video-editing` | 22,3 mil |
| `curiositech/some_claude_skills@video-processing-editing` | 1,6 mil |
| `ecliptic-ai/skills@beat-sync-video-editing` | 1,6 mil (cortes no ritmo da música) |

### ffmpeg
| Skill | Instalações |
|---|---|
| `digitalsamba/agent-video-toolkit@ffmpeg` | 21 mil |
| `kajisho5/ffmpeg-skill@ffmpeg-skill` | 4,7 mil |
| `n0an/ffmpeg-skill@ffmpeg` | 530 |

### Legendas
| Skill | Instalações |
|---|---|
| `zeropointrepo/youtube-skills@subtitles` | 963 |
| `josiahsiegel/claude-plugin-marketplace@ffmpeg-captions-subtitles` | 913 (queima legenda com ffmpeg) |

Nenhuma passa de 1 mil instalações: confiança baixa.

### Thumbnails e capas
| Skill | Instalações | Observação |
|---|---|---|
| `higgsfield-ai/skills@higgsfield-youtube-thumbnail` | 172,7 mil | Serviço pago (Higgsfield) |
| `samuraigpt/generative-media-skills@muapi-youtube-thumbnail` | 3 mil | |
| `charlie947/social-media-skills@youtube-thumbnail` | 2,8 mil | |

### Geração de imagem
| Skill | Instalações | Observação |
|---|---|---|
| `gencraft-labs/skills@ai-image-generation` | 915,8 mil | Depende de serviço externo |
| `prime-skills/runcomfy-agent-skills@ai-image-generation` | 401,9 mil | Depende de serviço externo |

Resultados com o mesmo nome e 12 a 14 instalações são cópias: ignorar.

### SEO de YouTube
| Skill | Instalações |
|---|---|
| `kostja94/marketing-skills@youtube-seo` | 4,9 mil |
| `illyism/seo-skills@youtube-seo` | 1,1 mil |

### Voz e narração
| Skill | Instalações | Observação |
|---|---|---|
| `elevenlabs/skills@text-to-speech` | 29,1 mil | Fonte oficial, API paga |
| `elevenlabs/skills@speech-to-text` | 20,9 mil | Transcrição, útil para legendas |
| `openmontageinc/openmontage@text-to-speech` | 2,3 mil | |

### Automação de postagem
| Skill | Instalações |
|---|---|
| `claude-office-skills/skills@social-publisher` | 6 mil |
| `lijingpan/video-uploader@video-uploader` | 298 |

### Animação em Python
A busca só trouxe skills de Blender/3D (ex.: `roble3/cc-blender-skill@blender-animation`, 4 mil). Elas **não servem** para o motor 2D do projeto (`toon.py`, `engine2d.py`). Use as skills locais abaixo.

## Já coberto por skills que o usuário tem

| Necessidade | Skill local |
|---|---|
| Animação 2D | `producao-2d-biblica`, `animacao-2d-avancada` |
| Narração grátis em português | `narracao-voz-ptbr` |
| Capas e título | `capa-reels`, `embalagem-titulo-capa-gancho` |
| Publicação | `youtube-shorts-e-longos`, `distribuicao-instagram-tiktok-facebook` |
| Trilha sonora segura | `musica-e-som-seguro` |

## Recomendação (ordem de prioridade)

1. `digitalsamba/agent-video-toolkit@ffmpeg`: o pipeline provavelmente já monta vídeo com ffmpeg.
2. `affaan-m/ecc@video-editing`: edição, boa adoção.
3. `kostja94/marketing-skills@youtube-seo`: SEO de YouTube não está coberto pelas skills locais.
4. `elevenlabs/skills@text-to-speech`: só se o usuário aceitar pagar por voz.

Não recomendado por enquanto: skills de thumbnail e geração de imagem de 170 mil+ instalações, porque dependem de serviços pagos e já existem `capa-reels` e `embalagem-titulo-capa-gancho`.

## Como usar esta skill

- Pedido novo ("tem skill para X?"): rode `npx skills find <termo>` e compare com a tabela acima.
- Antes de recomendar: confira instalações, fonte e estrelas do repositório, e leia o conteúdo.
- Pesquisa com mais de alguns meses: refaça as buscas, pois as contagens mudam.
