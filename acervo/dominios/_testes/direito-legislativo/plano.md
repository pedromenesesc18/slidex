# Plano da esteira · Como uma lei ordinária nasce (teste)

> **Material fictício (teste da esteira).** Nenhum fato deste roteiro é de aula real.

Gerado por `node acervo/ferramentas/esteira.mjs plano acervo/dominios/_testes/direito-legislativo/pedidos.json` em 2026-12-06. Domínio: **direito-legislativo**. O autor aprova este plano antes de qualquer gasto; até cada objeto passar nos portões, o deck usa a alternativa 2D.

## Resumo

- 4 pedidos: 2 2D · 1 objeto novo + primitiva · 1 recusar
- Dossiê: direito-legislativo existe (pesquisado)
- Estimativa: **120–280 min de agente** (~US$ 30–70). Base: 40–100 min de agente por objeto novo do acervo (famílias de nov/2026); custo ~US$ 0,25/min (overdrive: US$ 10–13 por 40–55 min). É ordem de grandeza, não orçamento.

| # | Slide | O que ver | Natureza | Verbos | Classificação | Caminho | min |
|---|---|---|---|---|---|---|---|
| 1 | 1 | o fluxo da tramitação, uma etapa por clique | estrutura | seguir, ordenar | **2D** | no próprio deck: SVG por estado / tipografia / gráfico (skills/slidex-design) (a natureza pede diagrama, não objeto) | 10–30 |
| 2 | 2 | um projeto real percorrendo as etapas no tempo, cada parada com a data | dado, historia | seguir, comparar | **objeto novo + primitiva** | primitiva que falta: linha do tempo 3D (eventos ancorados num trilho de tempo) → acervo/geradores/linha-do-tempo.js; depois o objeto fino com a fonte | 100–220 |
| 3 | 3 | o veto voltando ao Congresso e a votação que pode derrubá-lo | estrutura | decidir, seguir | **2D** | no próprio deck: SVG por estado / tipografia / gráfico (skills/slidex-design) (a natureza pede diagrama, não objeto) | 10–30 |
| 4 | 4 | a foto do plenário com os deputados votando | pessoa, lugar | aproximar | **recusar** | pessoa (rosto, corpo, voz identificáveis) sem licença/autorização registrada | 0–0 |

## Por pedido

### 1. s1-caminho — 2D

- **Ver:** o fluxo da tramitação, uma etapa por clique · **prioridade:** alta · **papel:** explica
- **Fonte de verdade:** norma — Constituição Federal de 1988, arts. 61 a 69 (Planalto)
- **Caminho:** no próprio deck: SVG por estado / tipografia / gráfico (skills/slidex-design) (a natureza pede diagrama, não objeto) · **estimativa:** 10–30 min (US$ 3–8)
- **Portões:** referência/fonte antes · estrutura: cada nó e aresta tem origem citada; nada a mais; contagens e ordem iguais às da fonte · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de direito-legislativo
- **Enquanto isso (2D):** fluxograma SVG por estado

### 2. s2-projeto — objeto novo + primitiva

- **Ver:** um projeto real percorrendo as etapas no tempo, cada parada com a data · **prioridade:** alta · **papel:** explica
- **Fonte de verdade:** base-publica — API de Dados Abertos da Câmara (/proposicoes/{id}/tramitacoes) e do Senado · licença: dados abertos governamentais (citar a Câmara dos Deputados)
- **Primitiva:** linha do tempo 3D (eventos ancorados num trilho de tempo) — **falta** (construir em acervo/geradores/) (por natureza + verbos; alternativas: serie-temporal, grafo)
- **Caminho:** primitiva que falta: linha do tempo 3D (eventos ancorados num trilho de tempo) → acervo/geradores/linha-do-tempo.js; depois o objeto fino com a fonte · **estimativa:** 100–220 min (US$ 25–55)
- **Portões:** referência/fonte antes · dado: malha → dado (ler de volta), total/média × outro arquivo da mesma fonte, lacunas e mudanças de método marcadas · historia: cada data e evento com citação; escala de tempo proporcional; reconstrução marcada como reconstrução · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de direito-legislativo
- **Enquanto isso (2D):** linha do tempo SVG com as datas da API

### 3. s3-veto — 2D

- **Ver:** o veto voltando ao Congresso e a votação que pode derrubá-lo · **prioridade:** media · **papel:** explica
- **Fonte de verdade:** norma — CF/88 art. 66 §§ 1º a 6º
- **Caminho:** no próprio deck: SVG por estado / tipografia / gráfico (skills/slidex-design) (a natureza pede diagrama, não objeto) · **estimativa:** 10–30 min (US$ 3–8)
- **Portões:** referência/fonte antes · estrutura: cada nó e aresta tem origem citada; nada a mais; contagens e ordem iguais às da fonte · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de direito-legislativo
- **Enquanto isso (2D):** o mesmo fluxograma com o ramo do veto

### 4. s4-plenario — recusar

- **Ver:** a foto do plenário com os deputados votando · **prioridade:** baixa · **papel:** explica
- **Fonte de verdade:** licenca — banco de imagens da Agência Câmara (foto a escolher) · licença: não verificada
- **Caminho:** pessoa (rosto, corpo, voz identificáveis) sem licença/autorização registrada · **estimativa:** 0–0 min (US$ 0–0)
- **Portões:** nenhum objeto: licença/autorização registrada ANTES de qualquer coisa; a alternativa 2D entra no deck
- **Enquanto isso (2D):** desenho do plenário sem pessoas (planta), ou só o título
- Nota: o resto do pedido (lugar) pode seguir sem a parte restrita: reescreva o pedido sem pessoa se o autor quiser
- **Pendências:** autorização de uso de imagem da pessoa (ou foto que o autor tem direito de usar); sem ela: silhueta genérica, texto ou a pergunta fica com o autor

## O que falta do autor

1. autorização de uso de imagem da pessoa (ou foto que o autor tem direito de usar); sem ela: silhueta genérica, texto ou a pergunta fica com o autor — pedido 4, slide 4

## Ordem sugerida

1. Pedido 2 (s2-projeto, alta): objeto novo + primitiva, 100–220 min.

Recusados e 2D entram no deck já, pela alternativa 2D; cada objeto entra no lugar dela quando passar nos portões (nível piloto) e o autor aprovar.
