# Escolher a ferramenta de produção do canal

O canal pode produzir episódios com três caminhos. Este guia diz quando usar cada um. A decisão final é sempre do usuário. O agente recomenda e explica o motivo.

## Os três caminhos

| | **OpenMontage** (`canal-biblico-openmontage`) | **Hyperframes** (`canal-biblico-hyperframes`) | **Motor 2D próprio** (`producao-2d-biblica`) |
|---|---|---|---|
| **O que é** | Sistema de produção de ponta a ponta com agentes: roteiro, assets, narração, edição e publicação | Framework que transforma HTML em vídeo, com determinismo quadro a quadro | Motor de animação 2D próprio do projeto |
| **Quem faz o trabalho** | O agente segue pipelines e gera assets, com aprovações nos checkpoints | Você (ou o agente) escreve o HTML das cenas | Scripts do próprio repositório |
| **Controle fino** | Médio: você aprova etapas, mas o resultado depende dos provedores | Alto: cada elemento, tempo e transição é código editável | Alto, dentro do que o motor já faz |
| **Custo** | Pode ser alto se usar provedores pagos de vídeo e imagem. Há opções gratuitas com stock | Render local grátis. Chaves só para mídia com IA | Baixo, sem provedores externos |
| **Chaves de API** | Necessárias para a maior parte da geração com IA | Não, para o básico | Não |
| **Melhor para** | Testar uma ideia rápido, formatos longos com muitas cenas, quando o usuário quer delegar mais | Episódios com texto, ilustrações simples, legendas, gráficos e ritmo controlado | Personagens e cenários no estilo 2D próprio do canal |
| **Ponto fraco** | Menos previsível; resultados variam de um provedor para outro | Exige montar cada cena; o trabalho manual é maior | Escopo limitado ao que o motor já faz |

## Regra de decisão rápida

Pergunte nesta ordem:

1. **O episódio precisa do estilo 2D próprio do canal (personagens e cenários fixos)?**
   - Sim → motor 2D próprio. Se faltar algo, use Hyperframes para a montagem e a legenda.
2. **O usuário quer delegar a produção inteira e aceita pagar por geração de IA?**
   - Sim → OpenMontage, pipeline `animation` (ou `explainer` para formato mais simples).
3. **O usuário quer controle total, custo baixo e edição direta do HTML?**
   - Sim → Hyperframes.
4. **Ainda não sabe?** Comece com Hyperframes para um episódio de teste de 60 segundos. Ele é o mais barato para descobrir o que o canal precisa.

## Como combinar

As ferramentas não se excluem. Combinações comuns:

- **OpenMontage + Hyperframes**: o OpenMontage cuida do roteiro e dos assets, e o Hyperframes faz a montagem final. O OpenMontage usa o Hyperframes como um dos runtimes de composição, então essa combinação é nativa.
- **Motor 2D + Hyperframes**: o motor 2D gera os personagens animados como vídeo ou imagens, e o Hyperframes monta cenas, legendas, títulos e a versão vertical para Shorts.
- **Hyperframes sozinho**: para episódios com textos, ilustrações e narração, sem personagens animados complexos.

## O que não mudar

- As regras de **fidelidade ao texto bíblico** valem para qualquer caminho (`biblia-fidelidade-e-direitos`).
- A **trilha sonora** segue `musica-e-som-seguro`, independente da ferramenta.
- A **publicação** segue `youtube-shorts-e-longos` e `distribuicao-instagram-tiktok-facebook`.
- Todo caminho termina com **aprovação do usuário antes do render final**.

## Como registrar a escolha

Ao começar um episódio, o agente anota no início do projeto (em `README.md` da pasta do episódio) qual caminho foi escolhido e por quê. Se a escolha mudar no meio do caminho, anote a mudança e o motivo.
